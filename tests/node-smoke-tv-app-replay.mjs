// node-smoke-tv-app-replay.mjs — CATRACA do REPLAY POR DATA no app da Apple TV (obra 09/11/2026, pedido do Flávio:
// «migrar para o apple tv o gerenciador de replay»).
//   node tests/node-smoke-tv-app-replay.mjs        (também dentro de `npm run smoke:tv-app`)
// Abre o PACOTE do app (ios/p1fast-tv/Resources/cerebro-tv.js) num contexto JavaScript PELADO, como o JavaScriptCore da
// Apple TV (sem window/document/setTimeout/console/fetch), e faz o papel do Swift: o `pedir` falso responde por
// P1TV.respostaPlano servindo três sessões REAIS de 31/10 no formato da nuvem (sessao_dumps: parte 0 = metadados,
// 1…N = blocos). Caminho: lista → dia → sessão → índice → stint/trecho/volta → comparação → Replay → tocar → comandos → sair.
// A RÉGUA NASCE DA FONTE: o que o app deve mostrar é calculado aqui pelas casas puras da TV do navegador (listarSessoes,
// sessoesPorData, carregarSessaoReplay, indexarSessao, linhasDaComparacao, voltaDaGravacao, criarReplay sem índice com o
// cérebro da comparação — exatamente como iniciarReplayTvDaUrl faz), nunca de número digitado.
// Cada regra tem o CONTROLE que deve reprovar (mesma volta, Replay sem escolha, erro da nuvem, comando desconhecido…).
import { readFileSync, writeFileSync, mkdtempSync, rmSync } from 'node:fs';
import { execFileSync, spawnSync } from 'node:child_process';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import vm from 'node:vm';
import { SUPABASE_ANON_KEY } from '../web/cockpit/supabase-config.js';
import { listarSessoes, baixarSessao, PARTES_POR_PEDIDO } from '../web/cockpit/arquivo-sessoes.js';
import { carregarSessaoReplay } from '../web/command-box/replay-tv.js';
import { LIMITE_SESSOES, fmtTempo, fmtDuracao, calendarioDoMes, rotuloDoPrincipal } from '../web/command-box/replay-escolha.js';
import { sessoesPorData, stintsDaSessao, trechosDaVolta, linhasDaComparacao, melhorVoltaDoIndice, rotuloDaVolta }
  from '../web/command-box/cerebro/catalogo-replay.js';
import { indexarSessao, criarReplay } from '../web/command-box/cerebro/cerebro-replay.js';
import { voltaDaGravacao, prepararComparacao, comComparacao } from '../web/command-box/cerebro/comparacao-replay.js';
import { criarCerebroGpsTv } from '../web/command-box/cerebro/cerebro-gps-tv.js';
import { criarFrenagemDaSessao } from '../web/command-box/cerebro/cerebro-tv-visoes.js';
import { rotuloCurtoDoReplay, barraDoReplay, marcasDoReplay } from '../ios/p1fast-tv/tools/replay-do-app.js';

let ok = 0, fail = 0;
const t = (nome, cond, extra) => {
  if (cond) { ok++; console.log('  ok  ', nome); }
  else { fail++; console.log('  FALHA', nome, extra !== undefined ? JSON.stringify(extra).slice(0, 400) : ''); }
};
const igual = (a, b) => JSON.stringify(a) === JSON.stringify(b);
// seção 11 (09/11): o TEXTO EXATO de cada porta, para o Swift do app ler (ida e volta JS → Swift)
const amostras = {};
// P1TV_PACOTE_CONTROLE=<caminho> roda a régua contra outro pacote (controle: o pacote de antes do conserto TEM de reprovar)
const PACOTE = readFileSync(process.env.P1TV_PACOTE_CONTROLE || new URL('../ios/p1fast-tv/Resources/cerebro-tv.js', import.meta.url), 'utf8');

// ── a «nuvem» falsa: três sessões reais de 31/10 guardadas no repositório (formato sessao_dumps) ──────────────────
const FONTE = new URL('../.claude-exec/voltas-bubi-20261031/fonte/', import.meta.url);
const IDS = ['sessao-2026-10-31T14-11-22-032', 'sessao-2026-10-31T14-19-34-408', 'sessao-2026-10-31T16-35-20-358'];
const NUVEM = new Map(IDS.map(id => [id, JSON.parse(readFileSync(new URL(id + '.json', FONTE), 'utf8'))]));
const [S_CURTA, S_MANHA, S_TARDE] = IDS;   // 11h11 (vai falhar de propósito), 11h19 (a que toca), 13h35 (a da comparação)
const falhar = new Set();                  // sessões cujos blocos respondem 500
let listaFalha = false;
function servir(url) {
  const u = new URL(url);
  const q = u.searchParams, partes = q.getAll('parte'), sid = (q.get('sessao_id') || '').replace(/^eq\./, '');
  if (!u.pathname.endsWith('/rest/v1/sessao_dumps')) return { status: 404, corpo: [] };
  if (!sid && partes.join() === 'eq.0') {
    if (listaFalha) return { status: 500, corpo: { message: 'falha de teste' } };
    const linhas = Array.from(NUVEM.entries()).map(([id, j]) => {
      const p0 = j.find(x => x.parte === 0);
      return { sessao_id: id, criado_em: new Date(p0.sessao_meta.t_fim_wall).toISOString(), total: p0.total, sessao_meta: p0.sessao_meta };
    }).sort((a, b) => (a.criado_em < b.criado_em ? 1 : -1));
    return { status: 200, corpo: linhas.slice(0, +(q.get('limit') || 60)) };
  }
  const j = NUVEM.get(decodeURIComponent(sid));
  if (partes.join() === 'eq.0') return { status: 200, corpo: j ? [{ total: j.find(x => x.parte === 0).total }] : [] };
  if (falhar.has(sid)) return { status: 500, corpo: { message: 'falha de teste' } };
  const de = +(partes.find(p => p.startsWith('gte.')) || 'gte.0').slice(4), ate = +(partes.find(p => p.startsWith('lte.')) || 'lte.0').slice(4);
  return { status: 200, corpo: (j || []).filter(x => x.parte >= de && x.parte <= ate).sort((a, b) => a.parte - b.parte)
    .map(x => ({ parte: x.parte, amostras: x.amostras })) };
}
// o fetch da régua (contexto do Node, as casas da web)
const fetchRegua = async (url) => { const r = servir(url); return { ok: r.status >= 200 && r.status < 300, status: r.status, json: async () => r.corpo }; };

// ── o «Swift» falso: abre o pacote pelado e responde os GETs por respostaPlano, depois de um tique (como a URLSession) ──
function abrirApp() {
  const ctx = vm.createContext({});
  vm.runInContext('delete globalThis.console', ctx);   // o V8 põe console em todo contexto; o JavaScriptCore do app não tem
  vm.runInContext(PACOTE, ctx, { filename: 'cerebro-tv.js' });
  const app = { P1TV: ctx.P1TV, pedidos: [], ctx };
  app.pedir = (id, url, cab) => {
    app.pedidos.push({ url, cab: JSON.parse(cab) });
    setImmediate(() => { const r = servir(url); app.P1TV.respostaPlano(id, r.status, JSON.stringify(r.corpo)); });
  };
  app.vista = () => JSON.parse(app.P1TV.escolhaVista());
  return app;
}
const tique = () => new Promise(r => setImmediate(r));
async function esperar(cond, ms = 60000) {
  const fim = Date.now() + ms;
  while (Date.now() < fim) { if (cond()) return true; await tique(); }
  return cond();
}

// ── a RÉGUA, calculada pelas casas da web ───────────────────────────────────────────────────────────────────────
const criar = () => criarCerebroGpsTv({ guardarVoltas: true, guardarPontos: true });
const diasRegua = sessoesPorData(await listarSessoes({ limite: LIMITE_SESSOES, fetch: fetchRegua }));
const pontosDe = async id => (await carregarSessaoReplay(id, { fetchFn: fetchRegua, baixarSessao: sid => baixarSessao(sid, { fetch: fetchRegua }) })).pontos;
const ptsManha = await pontosDe(S_MANHA), ptsTarde = await pontosDe(S_TARDE);
const ixManha = indexarSessao(ptsManha, criar), ixTarde = indexarSessao(ptsTarde, criar);
const N = melhorVoltaDoIndice(ixManha) != null ? melhorVoltaDoIndice(ixManha) : ixManha.voltas[0] && ixManha.voltas[0].n;
t('régua: a sessão das 11h19 tem voltas fechadas e uma volta para tocar', ixManha.voltas.length > 0 && N != null, ixManha.voltas.length);
t('régua: a sessão das 13h35 tem voltas fechadas', ixTarde.voltas.length > 0, ixTarde.voltas.length);

console.log('1) rótulo do selo = o do mockup da TV do navegador (texto do mockup avaliado, sem cópia)');
{
  const html = readFileSync(new URL('../_design-reference/mockup-command-box-vista-piloto.html', import.meta.url), 'utf8');
  const m = html.match(/var rotuloCurtoDoReplay = (function\(id\)\{[\s\S]*?\n    \});/);
  t('a função do selo curto existe no mockup', !!m);
  if (m) {
    const doMockup = (0, eval)('(' + m[1] + ')');
    const casos = [...IDS, 'sessao-2026-11-01T01-10-00-000', '21-06', 'qualquer-coisa', ''];
    const dif = casos.filter(id => rotuloCurtoDoReplay(id) !== doMockup(id));
    t('rotuloCurtoDoReplay do app = o do mockup em ' + casos.length + ' casos (3 sessões, virada do dia, 21-06, lixo, vazio)', dif.length === 0,
      dif.map(id => [id, rotuloCurtoDoReplay(id), doMockup(id)]));
    t('11h19 de 31/10 → «REPLAY 31/10 · 11h19»', rotuloCurtoDoReplay(S_MANHA) === doMockup(S_MANHA) && /^REPLAY 31\/10 · 11h19$/.test(doMockup(S_MANHA)));
  }
}

console.log('2) portas do replay no pacote e GET só pelo Swift');
const app = abrirApp();
const P = app.P1TV;
{
  const portas = ['arquivoLigar', 'escolhaAbrir', 'escolhaAcao', 'escolhaVista', 'escolhaFechar', 'escolhaReplay', 'replayAtual',
    'replayTique', 'replayComando', 'replayMarcas', 'replaySair', 'usarPlano'];
  const faltam = portas.filter(k => typeof P[k] !== 'function');
  t('P1TV expõe as ' + portas.length + ' portas do replay', faltam.length === 0, faltam);
  t('contexto pelado: sem fetch, setTimeout, console nem window', vm.runInContext('[typeof fetch, typeof setTimeout, typeof console, typeof window].join()', app.ctx)
    === 'undefined,undefined,undefined,undefined');
  let erro = null; try { P.escolhaAbrir(); } catch (e) { erro = String(e && e.message); }
  t('controle: abrir a janela sem ligar o GET falha (não finge lista vazia)', /sem GET/.test(erro || ''), erro);
  t('controle: arquivoLigar sem função recusa', P.arquivoLigar('x') === false);
  t('arquivoLigar(pedir) liga', P.arquivoLigar(app.pedir) === true);
  t('janela fechada: escolhaVista = "null"; sem replay: replayTique = "null"', P.escolhaVista() === 'null' && P.replayTique(100, 'quadro') === 'null');
  t('usarPlano aceita "null" e texto quebrado sem cair', P.usarPlano('null', 'null') === true && P.usarPlano('{quebrado', 'x') === true);
}

console.log('3) janela: lista da nuvem → calendário → sessões do dia');
{
  const v0txt = P.escolhaAbrir(); amostras.vistaAbrindo = v0txt;
  const v0 = JSON.parse(v0txt);
  t('abrindo: título «REPLAY · ESCOLHER», «buscando…» e coluna Data «carregando…»', v0.titulo === 'REPLAY · ESCOLHER'
    && /buscando as sessões/.test(v0.status) && v0.data.aviso === 'carregando…', v0);
  t('nada sai ainda dentro da própria chamada (o GET vai no fim da vez do motor, como no JavaScriptCore)', app.pedidos.length === 0, app.pedidos.length);
  await tique();
  t('o 1º GET é a lista (parte 0, limite ' + LIMITE_SESSOES + ') com a chave pública', app.pedidos.length === 1
    && /parte=eq\.0/.test(app.pedidos[0].url) && app.pedidos[0].url.includes('limit=' + LIMITE_SESSOES)
    && app.pedidos[0].cab.apikey === SUPABASE_ANON_KEY, app.pedidos[0]);
  await esperar(() => app.vista().data.sessoes.length > 0 || app.vista().erro);
  const v = app.vista();
  const dia = diasRegua[0];
  t('régua: 1 dia (31/10) com as 3 sessões', diasRegua.length === 1 && dia.diaRotulo === '31/10' && dia.sessoes.length === 3, diasRegua);
  t('mês do calendário = calendarioDoMes da web', v.data.mes && v.data.mes.rotulo === calendarioDoMes(dia.dia.slice(0, 7), diasRegua).rotulo, v.data.mes);
  const celula = v.data.semanas.flat().find(c => c && c.dia === dia.dia);
  t('dia 31 dourado (3 sessões) e já marcado', celula && celula.qtd === 3 && celula.marcado, celula);
  t('sessões do dia = as da régua (hora e duração da web)', igual(v.data.sessoes.map(s => [s.id, s.hora, s.sub]),
    dia.sessoes.map(s => [s.id, s.hora, fmtDuracao(s.duracaoS)])), v.data.sessoes);
  t('3 sessões no dia: nenhuma escolhida sozinha; coluna Tocar pede a escolha', v.data.sessoes.every(s => !s.marcado)
    && v.tocar.aviso === 'escolha a data e a sessão', v.tocar);
  t('status limpo depois da lista', v.status === '' && !v.erro, v.status);
  amostras.vistaLista = P.escolhaVista();
}

console.log('4) erro da nuvem numa sessão (caminho infeliz)');
{
  falhar.add(S_CURTA);
  const v1 = JSON.parse(P.escolhaAcao('sessao', S_CURTA));
  t('baixando: «baixando a sessão 31/10 11h11…»', /baixando a sessão 31\/10 11h11/.test(v1.status), v1.status);
  await esperar(() => app.vista().erro);
  const v = app.vista();
  t('falha 500 vira aviso honesto na janela e na coluna Tocar', v.erro && /não deu para abrir a sessão: arquivo da nuvem respondeu 500/.test(v.status)
    && /^sessão indisponível: arquivo da nuvem respondeu 500/.test(v.tocar.aviso), [v.status, v.tocar.aviso]);
  amostras.vistaErroSessao = P.escolhaVista();
  falhar.delete(S_CURTA);
}

console.log('5) sessão das 11h19: download em blocos, índice = o da web, stints/voltas/trechos');
let vTocar;
{
  const antes = app.pedidos.length;
  P.escolhaAcao('sessao', S_MANHA);
  await esperar(() => app.vista().tocar.stints.length > 0 || /indisponível/.test(app.vista().tocar.aviso || ''));
  const v = app.vista();
  const meus = app.pedidos.slice(antes).map(p => p.url);
  const total = NUVEM.get(S_MANHA).find(x => x.parte === 0).total;
  const blocos = Math.ceil((total - 1) / PARTES_POR_PEDIDO);
  t('GETs da sessão: 1 de total + ' + blocos + ' blocos de ' + PARTES_POR_PEDIDO + ' partes (' + (total - 1) + ' partes)',
    meus.length === 1 + blocos && /parte=eq\.0&select=total/.test(meus[0]) && meus.slice(1).every(u => /parte=gte\.\d+&parte=lte\.\d+/.test(u)), meus);
  const stR = stintsDaSessao(ixManha);
  t('stints do app = stintsDaSessao da web (' + stR.length + ')', igual(v.tocar.stints.map(s => [s.k, s.voltas.map(x => x.n)]),
    stR.map(s => [s.k, s.voltas])), v.tocar.stints.map(s => [s.k, s.voltas.map(x => x.n)]));
  const todas = v.tocar.stints.flatMap(s => s.voltas);
  t('tempo de cada volta = fmtTempo do índice da web (o pacote indexou igual)', igual(todas.map(x => [x.n, x.tempo]),
    stR.flatMap(s => s.voltas).map(n => [n, fmtTempo(ixManha.voltas.find(x => x.n === n).tempoS)])), todas);
  const melhor = melhorVoltaDoIndice(ixManha);
  t('marca «melhor» só na melhor volta válida da web', melhor == null || igual(todas.filter(x => x.marca && x.marca.t === 'melhor').map(x => x.n), [melhor]), todas);
  t('a comparação já aponta o dia e a sessão que toca (como a web)', v.comp.tipo === null, v.comp);
  const r = JSON.parse(P.escolhaReplay());
  t('controle: Replay sem stint/volta/trecho escolhido é recusado', r.ok === false && /escolha um stint/.test(r.motivo) && P.replayAtual() === 'null', r);
  amostras.resultadoRecusado = P.escolhaReplay();
  amostras.vistaTocar = P.escolhaVista();
  vTocar = v;
}

console.log('6) stint, trecho e volta; comparação: mesma volta recusada, volta de outra sessão aceita');
let M = null;
{
  const k = vTocar.tocar.stints[0].k;
  let v = JSON.parse(P.escolhaAcao('stint', null, k));
  t('stint: «Tocar: ' + rotuloDoPrincipal({ tipo: 'stint', sessao: S_MANHA, stint: k }) + '» e compara com volta inteira',
    v.pe.tocar === rotuloDoPrincipal({ tipo: 'stint', sessao: S_MANHA, stint: k }) && v.comp.tipo === 'volta', v.pe);
  const vN = ixManha.voltas.find(x => x.n === N), trs = trechosDaVolta(vN);
  if (trs.length) {
    v = JSON.parse(P.escolhaAcao('trecho', null, N, trs[0].i));
    t('trecho: «' + rotuloDaVolta(S_MANHA, N, trs[0].nome) + '», comparação de trecho', v.pe.tocar === rotuloDaVolta(S_MANHA, N, trs[0].nome)
      && v.comp.tipo === 'trecho' && v.tocar.trechos.voltaN === N, [v.pe.tocar, v.comp.tipo]);
  } else t('régua: a volta ' + N + ' tem trechos marcados', false);
  v = JSON.parse(P.escolhaAcao('volta', null, N));
  t('volta: «Tocar: ' + rotuloDaVolta(S_MANHA, N) + '», pode Replay sem comparação', v.pe.tocar === rotuloDaVolta(S_MANHA, N)
    && v.pe.podeReplay && v.pe.comparar === null, v.pe);
  // a 1ª sessão clicada foi a 11h11 (falhou) e, como na web (replay-escolha.js escolherSessao), a comparação ficou nela:
  // aponta a própria sessão para o controle da mesma volta
  P.escolhaAcao('comp-sessao', S_MANHA);
  await esperar(() => app.vista().comp.voltas.length > 0 || /indisponível/.test(app.vista().comp.aviso || ''));
  v = app.vista();
  const mesma = v.comp.voltas.find(x => x.n === N);
  t('controle: na própria sessão, a MESMA volta aparece recusada («é a mesma volta»)', mesma && mesma.ok === false && mesma.motivo === 'é a mesma volta', mesma);
  v = JSON.parse(P.escolhaAcao('comp-volta', null, N));
  t('controle: clicar na mesma volta não vira comparação', v.pe.comparar === null && v.comp.semComp, v.pe);
  // sessão da tarde
  v = JSON.parse(P.escolhaAcao('comp-sessao', S_TARDE));
  t('comparar: 3 sessões no dia → chips de sessão; a das 13h35 marcada', v.comp.sessoes.length === 3 && v.comp.sessoes.find(s => s.id === S_TARDE).marcado, v.comp.sessoes);
  await esperar(() => app.vista().comp.voltas.length > 0 || /indisponível/.test(app.vista().comp.aviso || ''));
  v = app.vista();
  const linhas = linhasDaComparacao({ tipo: 'volta', sessao: S_MANHA, volta: N }, S_TARDE, ixTarde);
  t('voltas da comparação = linhasDaComparacao da web (n, tempo, aceita)', igual(v.comp.voltas.map(l => [l.n, l.tempo, l.ok]),
    linhas.map(l => [l.n, fmtTempo(l.tempoS), l.ok])), v.comp.voltas);
  const escolhida = linhas.find(l => l.ok && l.melhor) || linhas.find(l => l.ok);
  M = escolhida && escolhida.n;
  v = JSON.parse(P.escolhaAcao('comp-volta', null, M));
  t('comparar com V' + M + ' das 13h35: «' + rotuloDaVolta(S_TARDE, M) + '», Replay liberado', v.pe.comparar === rotuloDaVolta(S_TARDE, M)
    && v.pe.podeReplay && !v.pe.motivo, v.pe);
  amostras.vistaComp = P.escolhaVista();
}

console.log('7) Replay: o MESMO replay da TV do navegador (índice, tempo, carro, comparação, barra)');
// a web: criarReplay SEM índice, com o cérebro da comparação (iniciarReplayTvDaUrl); o app reaproveita o índice do cache
const compVolta = voltaDaGravacao(ptsTarde, criar, M);
const compWeb = prepararComparacao({ volta: compVolta, trecho: null, sessao: S_TARDE, mesmaSessao: false, rotulo: rotuloDaVolta(S_TARDE, M, null) });
const repWeb = criarReplay({ pontos: ptsManha, criarCerebro: () => comComparacao(criar(), compWeb), volta: N, orcamentoMs: 1e9 });
t('índice com o cérebro da comparação = índice sem (o app pode reaproveitar o do cache)', igual(repWeb.indice, ixManha));
const QUAIS = 'quadro,posicao,blocos,mapa,freadas,motor,suspensao';
const preparando = x => !!x && x.barra.info.some(l => /^preparando/.test(l[0].t));
let ult = null;
const tq = (dt, quais = QUAIS) => {
  const s = P.replayTique(dt, quais); ult = s === 'null' ? null : JSON.parse(s);
  if (ult && !amostras.tiquePreparando && quais === QUAIS && /preparando/.test(s)) amostras.tiquePreparando = s;
  return ult;
};
{
  const rtxt = P.escolhaReplay(); amostras.resultadoOk = rtxt;
  const r = JSON.parse(rtxt);
  t('Replay: ok, sem aviso; a janela fecha', r.ok === true && r.aviso === null && P.escolhaVista() === 'null', r);
  amostras.atual = P.replayAtual(); amostras.marcas = P.replayMarcas();
  const a = JSON.parse(amostras.atual);
  t('replayAtual: selo «' + rotuloCurtoDoReplay(S_MANHA) + '», comparando com «' + compWeb.rotulo + '»',
    a && a.rotuloCurto === rotuloCurtoDoReplay(S_MANHA) && a.rotuloComp === compWeb.rotulo && a.principal.volta === N && a.comp.volta === M, a);
  t('marcas das voltas na linha do tempo = as da web', igual(JSON.parse(P.replayMarcas()), marcasDoReplay(repWeb)));
  // 09/11 (Flávio: «quando está entrando o replay, entra acelerado, depois vem normal»): o Replay já devolve o cérebro EM
  // DIA no início do que toca — o 1º quadro que a tela recebe já é o carro parado no começo, e daí anda só vel × dt.
  // Antes: 256 s + 233 s de pista em 2 quadros (o carro correndo até alcançar a volta). Controle: o pacote antigo reprova.
  const primeiro = tq(0);
  t('entra pronto: o 1º quadro já tem o carro e nada de «preparando»', primeiro && primeiro.quadro && !preparando(primeiro), primeiro && primeiro.barra.info);
  let antesT = primeiro.tCerebro, maiorSalto = 0;
  for (let i = 0; i < 20; i++) { tq(100); maiorSalto = Math.max(maiorSalto, ult.tCerebro - antesT); antesT = ult.tCerebro; }
  t('entra sem acelerar: 20 quadros de 100 ms a 2× andam no máximo 200 ms cada (maior: ' + Math.round(maiorSalto) + ' ms)', maiorSalto <= 200.5, maiorSalto);
  repWeb.tocar(); repWeb.passo(0);   // 09/11: no app o replay nasce tocando (a web, pausada) — a web toca junto
  for (let i = 0; i < 20; i++) repWeb.passo(100);
  t('preparou (sem «preparando») e abre TOCANDO em 2× com o loop da volta', ult && ult.barra.tocando && ult.barra.velocidade === '2×'
    && ult.barra.loop === 'volta', ult && ult.barra);
  t('tempo do cérebro = o da web', ult && ult.tCerebro === repWeb.tCerebro(), [ult && ult.tCerebro, repWeb.tCerebro()]);
  const q = ult.quadro;
  t('quadro: selo {codigo:"replay", texto:"' + rotuloCurtoDoReplay(S_MANHA) + '"}', q.selo.codigo === 'replay' && q.selo.texto === rotuloCurtoDoReplay(S_MANHA), q.selo);
  t('quadro: comparando com volta de outra sessão → melhor = tempo da V' + M + ' das 13h35, sem número (externa)',
    q.melhor && q.melhor.n === null && q.melhor.tempoS === compVolta.tempoS, [q.melhor, compVolta.tempoS]);
  const vivo = JSON.parse(P.quadro(Date.now()));
  t('quadro do replay tem os MESMOS campos do quadro do ao vivo', igual(Object.keys(q).sort(), Object.keys(vivo).sort()), [Object.keys(q), Object.keys(vivo)]);
  t('controle: o ao vivo segue no motor dele (selo não é replay)', vivo.selo.codigo !== 'replay', vivo.selo);
  t('mapa do replay tem os MESMOS campos do mapa do ao vivo', igual(Object.keys(ult.mapa).sort(), Object.keys(JSON.parse(P.mapa(Date.now()))).sort()));
  t('posicao, blocos, freadas, motor e suspensao vêm no mesmo tique', ['posicao', 'blocos', 'freadas', 'motor', 'suspensao'].every(k => ult[k] !== undefined && ult[k] !== null),
    ['posicao', 'blocos', 'freadas', 'motor', 'suspensao'].filter(k => ult[k] == null));
  t('só o que foi pedido vem (quais = "quadro")', (() => { const x = tq(0, 'quadro'); return x.quadro && x.mapa === undefined && x.blocos === undefined; })());
  // FRENAGEM POR TRECHO (09/11): 'frenagem=<versão>' no mesmo tique; régua = a casa da TV do navegador sobre a SESSÃO INTEIRA
  // já processada do replay da web (09/11 19h33, Flávio: «jogou na nuvem, processa e já deixa o dado disponível» — no replay
  // a análise nunca espera a volta fechar no relógio); o pacote só vem quando a versão que o Swift tem é outra
  {
    const siWeb = repWeb.sessaoInteira();
    const frWeb = criarFrenagemDaSessao().ler(siWeb.cerebro, siWeb.snap);
    const frInstante = criarFrenagemDaSessao().ler(repWeb.cerebro(), repWeb.cerebro().snapshot(repWeb.tCerebro()));
    const a = tq(0, 'frenagem').frenagem;
    t('frenagem do replay = casa da TV do navegador sobre a sessão inteira do replay da web (' + frWeb.voltas.length + ' voltas)',
      a && a.pacote && igual(a.pacote, frWeb) && frWeb.voltas.length === ixManha.voltas.length,
      a && a.pacote && [a.pacote.ok, a.pacote.voltas.length, frWeb.voltas.length, ixManha.voltas.length]);
    t('controle: a régua separa — a conta do INSTANTE do replay (só voltas já fechadas) tem menos voltas que a sessão inteira',
      frInstante.voltas.length < frWeb.voltas.length, [frInstante.voltas.length, frWeb.voltas.length]);
    const b = tq(0, 'frenagem=' + a.versao).frenagem;
    t('frenagem com a versão que o Swift já tem → sem pacote', b && b.versao === a.versao && b.pacote === undefined, b);
    t('controle: sem pedir frenagem, ela não vem', tq(0, 'quadro').frenagem === undefined);
  }
  // tocar: os dois andam junto
  // 09/11: já toca sozinho — ninguém aperta Play (o Play/Pause do controle pausa, seção 8)
  for (let i = 0; i < 10; i++) { tq(200); repWeb.passo(200); }
  const eW = repWeb.estado(), sW = repWeb.cerebro().snapshot(repWeb.tCerebro());
  t('tocando 2 s a 2×: o tempo andou 4 s, igual à web', ult.barra.tocando && ult.tCerebro === repWeb.tCerebro(), [ult.tCerebro, repWeb.tCerebro()]);
  t('carro no mesmo lugar e na mesma velocidade da web', ult.quadro.carro && sW.agora && ult.quadro.carro.x === sW.agora.x && ult.quadro.carro.y === sW.agora.y
    && ult.quadro.carro.kmh === sW.agora.kmh, [ult.quadro.carro, sW.agora && [sW.agora.x, sW.agora.y, sW.agora.kmh]]);
  t('barra do app = barraDoReplay sobre o replay da web (REPLAY 2× · Volta · COMPARANDO COM · LOOP · tempo)',
    igual(ult.barra.info, barraDoReplay(repWeb, eW, { rotuloComp: compWeb.rotulo }).info), [ult.barra.info, barraDoReplay(repWeb, eW, { rotuloComp: compWeb.rotulo }).info]);
  amostras.tiqueTocando = P.replayTique(0, QUAIS);   // dt 0: não anda o tempo
  t('barra diz «COMPARANDO COM ' + compWeb.rotulo + '»', ult.barra.info.some(l => l[0].t === 'COMPARANDO COM ' + compWeb.rotulo && l[0].cor === 'comp'));
}

console.log('8) comandos da barra e do controle');
{
  const vel = [];
  for (let i = 0; i < 4; i++) { P.replayComando('velocidade'); vel.push(tq(0).barra.velocidade); }
  t('velocidade (toque): 2× → 4× → 8× → 0,25× → 0,5×', igual(vel, ['4×', '8×', '0,25×', '0,5×']), vel);
  P.replayComando('vel-mais'); P.replayComando('vel-mais');
  t('mais rápido ×2: 0,5× → 1× → 2×', tq(0).barra.velocidade === '2×', ult.barra.velocidade);
  P.replayComando('vel-menos');
  t('mais devagar: 2× → 1×', tq(0).barra.velocidade === '1×', ult.barra.velocidade);
  const c0 = tq(0).barra.cursor;
  P.replayComando('menos'); const c1 = tq(0).barra.cursor;
  t('−5 s: o cursor volta na linha do tempo', c1 < c0, [c0, c1]);
  P.replayComando('remoto-mais'); const c2 = tq(0).barra.cursor;
  t('controle remoto +10 s: o cursor anda (dentro do loop da volta)', c2 !== c1, [c1, c2]);
  P.replayComando('loop-volta');
  t('Loop volta de novo = desliga o loop', tq(0).barra.loop === null && !ult.barra.info.some(l => /^LOOP/.test(l[0].t)), ult.barra);
  P.replayComando('loop-volta');
  t('Loop volta = liga «LOOP · volta N»', tq(0).barra.loop === 'volta' && ult.barra.info.some(l => /^LOOP · volta \d+/.test(l[0].t)), ult.barra.info);
  P.replayComando('alternar');
  t('Play/Pause do controle = pausa', tq(0).barra.tocando === false && ult.barra.info[0][1].t === ' pausado', ult.barra.info[0]);
  t('controle: comando desconhecido é recusado', P.replayComando('apagar-tudo') === false);
}

console.log('8b) pulo para frente com a CPU lenta da Apple TV: a tela segura o último quadro (09/11)');
{
  // CPU lenta de mentira, só dentro do pacote: cada consulta ao relógio = 1 s, então o cérebro come só ~200 pontos por
  // quadro e a «próxima volta» leva vários quadros para alcançar — o caso da Apple TV.
  let relogioFalso = 0;
  app.ctx.performance = { now: () => (relogioFalso += 1000) };
  P.replayComando('proxima');
  let comPreparando = 0, preparandoComQuadro = 0, n = 0;
  while (n++ < 500 && preparando(tq(100))) { comPreparando++; if (ult.quadro || ult.posicao || ult.mapa || ult.blocos) preparandoComQuadro++; }
  delete app.ctx.performance;
  t('régua ligada: a próxima volta levou ' + comPreparando + ' quadros «preparando» (≥ 2)', comPreparando >= 2, comPreparando);
  t('enquanto prepara, só a barra vem (o carro não corre pela pista até o ponto)', preparandoComQuadro === 0, preparandoComQuadro);
  t('alcançou: o quadro volta junto com a barra', ult && ult.quadro && !preparando(ult), ult && ult.barra.info);
}

console.log('9) reabrir a janela durante o replay; Ao vivo');
{
  const v = JSON.parse(P.escolhaAbrir());
  t('reabrir no replay: já mostra a lista (sem esperar a nuvem) e começa do que toca, com «Voltar ao vivo»', v.data.sessoes.length === 3
    && v.pe.aoVivo === true && v.pe.tocar === rotuloDaVolta(S_MANHA, N) && v.pe.comparar === rotuloDaVolta(S_TARDE, M), v.pe);
  await esperar(() => app.pedidos.length > 0 && app.vista().status === '');
  const antes = app.pedidos.length;
  P.escolhaAcao('sessao', S_CURTA);
  await esperar(() => app.vista().tocar.stints.length > 0 || /indisponível/.test(app.vista().tocar.aviso || '') || app.vista().tocar.semVoltas);
  t('sessão que falhou antes tenta de novo ao reabrir (novos GETs, sem erro)', app.pedidos.length > antes && !/indisponível/.test(app.vista().tocar.aviso || ''),
    [app.pedidos.length - antes, app.vista().tocar.aviso]);
  P.escolhaFechar();
  t('fechar a janela não para o replay', P.escolhaVista() === 'null' && tq(100) !== null);
  t('Ao vivo: replaySair', P.replaySair() === true);
  t('sem replay: replayTique "null", replayAtual "null", marcas []', P.replayTique(100, 'quadro') === 'null' && P.replayAtual() === 'null' && P.replayMarcas() === '[]');
  t('o ao vivo continua com o selo dele', JSON.parse(P.quadro(Date.now())).selo.codigo !== 'replay');
}

console.log('10) lista da nuvem fora do ar (caminho infeliz)');
{
  listaFalha = true;
  const a2 = abrirApp();
  a2.P1TV.arquivoLigar(a2.pedir);
  a2.P1TV.escolhaAbrir();
  await esperar(() => a2.vista().erro);
  const v = a2.vista();
  amostras.vistaSemLista = a2.P1TV.escolhaVista();
  t('sem lista: erro honesto «não deu para ler a lista da nuvem…» e coluna Data «sem lista de sessões»',
    v.erro && /não deu para ler a lista da nuvem: arquivo da nuvem respondeu 500/.test(v.status) && v.data.aviso === 'sem lista de sessões', [v.status, v.data.aviso]);
  t('controle: sem lista, Replay recusado', JSON.parse(a2.P1TV.escolhaReplay()).ok === false);
  listaFalha = false;
}

console.log('12) stint rápido (09/11): o motor já baixa e indexa as sessões do dia mais recente ANTES da janela abrir');
{
  // régua da fonte: dia mais recente da lista da web, a mais nova primeiro, até MAX_SESSOES_EM_CACHE − 2 (= 4)
  const esperadas = diasRegua[0].sessoes.filter(s => !s.dev).map(s => s.id).reverse().slice(0, 4);
  const getsDe = (pedidos, id) => pedidos.filter(p => decodeURIComponent(p.url).includes('sessao_id=eq.' + id));
  const blocosDe = id => Math.ceil((NUVEM.get(id).find(x => x.parte === 0).total - 1) / PARTES_POR_PEDIDO);
  t('régua: a pré-carga cobre as 3 sessões de 31/10, a das 16h35 (13h35 local) primeiro', esperadas.length === 3 && esperadas[0] === S_TARDE, esperadas);

  const a3 = abrirApp(), Q = a3.P1TV;
  t('o pacote expõe arquivoPreCarregar', typeof Q.arquivoPreCarregar === 'function');
  Q.arquivoLigar(a3.pedir);
  t('arquivoPreCarregar responde na hora (não segura a fila)', Q.arquivoPreCarregar() === true);
  const totalGets = 1 + esperadas.reduce((n, id) => n + 1 + blocosDe(id), 0);
  await esperar(() => a3.pedidos.length >= totalGets);
  for (let i = 0; i < 50; i++) await tique();
  t('janela fechada o tempo todo: escolhaVista = "null"', Q.escolhaVista() === 'null');
  t('GETs da pré-carga: 1 lista + total e blocos de cada sessão (' + totalGets + ')', a3.pedidos.length === totalGets, a3.pedidos.length);
  const ordem = esperadas.map(id => a3.pedidos.findIndex(p => getsDe([p], id).length));
  t('ordem: a mais nova baixa primeiro, uma sessão por vez', ordem.every((x, i) => x > 0 && (i === 0 || x > ordem[i - 1])), ordem);

  Q.escolhaAbrir();
  await esperar(() => a3.vista().data.sessoes.length > 0 || a3.vista().erro);
  const antes = a3.pedidos.length;
  const v = JSON.parse(Q.escolhaAcao('sessao', S_TARDE));
  const stR = stintsDaSessao(ixTarde);
  t('clicou na sessão pré-carregada: stints NA HORA, na própria resposta do clique (= stintsDaSessao da web)',
    stR.length > 0 && igual(v.tocar.stints.map(s => [s.k, s.voltas.map(x => x.n)]), stR.map(s => [s.k, s.voltas])) && !/baixando/.test(v.status),
    [v.status, v.tocar.aviso, v.tocar.stints.length]);
  for (let i = 0; i < 20; i++) await tique();
  t('nenhum GET novo da sessão depois do clique', getsDe(a3.pedidos.slice(antes), S_TARDE).length === 0, a3.pedidos.slice(antes).map(p => p.url));
  const k = v.tocar.stints[0] && v.tocar.stints[0].k;
  const r = JSON.parse(Q.escolhaAcao('stint', null, k));
  t('stint escolhido na hora: Replay liberado sem comparação', r.pe.podeReplay && !r.pe.motivo, r.pe);
  Q.escolhaFechar();

  // caminho infeliz: abre a janela e clica na sessão ENQUANTO a pré-carga ainda baixa → aviso «baixando», sem GET em dobro
  const a4 = abrirApp(), Z = a4.P1TV;
  Z.arquivoLigar(a4.pedir); Z.arquivoPreCarregar();
  await esperar(() => getsDe(a4.pedidos, S_TARDE).length >= 1);
  Z.escolhaAbrir();
  await esperar(() => a4.vista().data.sessoes.length > 0 || a4.vista().erro);
  const vz = JSON.parse(Z.escolhaAcao('sessao', S_TARDE));
  t('clique no meio da pré-carga: «baixando a sessão…» honesto, sem stints inventados', /baixando a sessão/.test(vz.status) && vz.tocar.stints.length === 0, [vz.status, vz.tocar.stints.length]);
  await esperar(() => a4.vista().tocar.stints.length > 0 || a4.vista().erro);
  for (let i = 0; i < 50; i++) await tique();
  t('… e os stints chegam sozinhos quando a pré-carga termina', a4.vista().tocar.stints.length === stR.length && !a4.vista().status, a4.vista().status);
  t('a sessão baixou UMA vez só (1 total + ' + blocosDe(S_TARDE) + ' blocos)', getsDe(a4.pedidos, S_TARDE).length === 1 + blocosDe(S_TARDE), getsDe(a4.pedidos, S_TARDE).length);
  Z.escolhaFechar();

  // controle: sem pré-carregar, o mesmo clique NÃO tem stints na hora e vai à nuvem
  const a5 = abrirApp(), C = a5.P1TV;
  C.arquivoLigar(a5.pedir);
  C.escolhaAbrir();
  await esperar(() => a5.vista().data.sessoes.length > 0 || a5.vista().erro);
  const vc = JSON.parse(C.escolhaAcao('sessao', S_TARDE));
  t('controle: sem pré-carregar, o clique mostra «baixando» e nenhum stint', /baixando a sessão/.test(vc.status) && vc.tocar.stints.length === 0, vc.status);
  await tique();
  t('controle: sem pré-carregar, o clique faz GET da sessão', getsDe(a5.pedidos, S_TARDE).length >= 1, a5.pedidos.length);
}

console.log('11) ida e volta: o Swift do app lê o texto EXATO de cada porta (Cerebro.swift + ArquivoReplay.swift)');
// 09/11: com comparação de OUTRA sessão o JS manda quadro.melhor.n = null (seção 7) e o Swift exigia Int — o quadro inteiro
// sumia no replay (bancada do Mac contra a nuvem: 19 ok / 4 falha). Esta seção compila os decodificadores DO APP e lê as amostras.
const LEITOR = String.raw`import Foundation
let amostras = try! JSONSerialization.jsonObject(with: Data(contentsOf: URL(fileURLWithPath: CommandLine.arguments[1]))) as! [String: String]
let dec = JSONDecoder()
func erro<T: Decodable>(_ tipo: T.Type, _ d: Data) -> String? {
    do { _ = try dec.decode(tipo, from: d); return nil } catch { return "\(error)" }
}
func erroDoPacote(_ k: String, _ v: Any) -> String {
    guard let d = try? JSONSerialization.data(withJSONObject: v, options: [.fragmentsAllowed]) else { return "não serializou" }
    let tipos: [String: (Data) -> String?] = [
        "quadro": { erro(Quadro.self, $0) }, "posicao": { erro(Blocos.Posicao.self, $0) }, "blocos": { erro(Blocos.self, $0) },
        "mapa": { erro(MapaExtra.self, $0) }, "freadas": { erro(Freadas.self, $0) }, "motor": { erro(Motor.self, $0) },
        "suspensao": { erro(Suspensao.self, $0) }, "frenagem": { erro(Frenagem.self, $0) }]
    return tipos[k]?(d) ?? "?"
}
// a frenagem vem embrulhada ({versao, pacote}): o que conta é o PACOTE ter chegado ao Swift
func brutoDe(_ bruto: [String: Any], _ k: String) -> Any? {
    let v = bruto[k]
    if k == "frenagem" { return (v as? [String: Any])?["pacote"] }
    return v
}
var saida: [String: String] = [:]
for (nome, txt) in amostras {
    let d = Data(txt.utf8)
    if nome.hasPrefix("vista") { saida[nome] = erro(VistaEscolha.self, d) ?? "ok" }
    else if nome.hasPrefix("resultado") { saida[nome] = erro(ResultadoReplay.self, d) ?? "ok" }
    else if nome.hasPrefix("atual") { saida[nome] = erro(ReplayAtual.self, d) ?? "ok" }
    else if nome.hasPrefix("marcas") { saida[nome] = erro([MarcaVoltaReplay].self, d) ?? "ok" }
    else if nome.hasPrefix("outras") {
        do { let o = try dec.decode(OutrasFrenagem.self, from: d); saida[nome] = "ok \((o.porTrecho ?? [:]).values.reduce(0) { $0 + $1.count })" }
        catch { saida[nome] = "\(error)" }
    }
    else if nome.hasPrefix("tique") {
        // TiqueReplay lê cada pacote sozinho (try?): pacote que veio no JSON e não chegou ao Swift = falha, com o erro dele
        do {
            let q = try dec.decode(TiqueReplay.self, from: d)
            let bruto = try JSONSerialization.jsonObject(with: d) as! [String: Any]
            let lidos: [String: Bool] = ["quadro": q.quadro != nil, "posicao": q.posicao != nil, "blocos": q.blocos != nil,
                "mapa": q.mapa != nil, "freadas": q.freadas != nil, "motor": q.motor != nil, "suspensao": q.suspensao != nil,
                "frenagem": q.frenagem?.pacote != nil]
            let faltou = lidos.filter { k, lido in !lido && brutoDe(bruto, k) != nil && !(brutoDe(bruto, k) is NSNull) }.map { $0.key }.sorted()
            saida[nome] = faltou.isEmpty ? "ok" : "não leu " + faltou.map { "\($0): " + erroDoPacote($0, brutoDe(bruto, $0)!) }.joined(separator: " | ")
        } catch { saida[nome] = "\(error)" }
    } else { saida[nome] = "amostra sem tipo" }
}
print(String(data: try! JSONSerialization.data(withJSONObject: saida), encoding: .utf8)!)
`;
if (spawnSync('which', ['swiftc']).status !== 0) {
  console.log('  PULADO ida e volta: sem compilador Swift nesta máquina (só no Mac)');
} else {
  const ESPERADAS = ['vistaAbrindo', 'vistaLista', 'vistaErroSessao', 'resultadoRecusado', 'vistaTocar', 'vistaComp', 'resultadoOk',
    'atual', 'marcas', 'tiquePreparando', 'tiqueTocando', 'vistaSemLista'];
  t('régua: as ' + ESPERADAS.length + ' amostras foram colhidas (cada porta que o Swift lê)', ESPERADAS.every(k => typeof amostras[k] === 'string' && amostras[k] !== 'null'),
    ESPERADAS.filter(k => typeof amostras[k] !== 'string' || amostras[k] === 'null'));
  // controles: o leitor TEM de reprovar estes dois (régua ligada)
  const semSelo = JSON.parse(amostras.tiqueTocando); delete semSelo.quadro.selo;
  const semVersao = JSON.parse(amostras.vistaComp); delete semVersao.versao;
  const lote = { ...amostras, tiqueControleSemSelo: JSON.stringify(semSelo), vistaControleSemVersao: JSON.stringify(semVersao) };
  try {
    const r = lerNoSwift(lote);
    for (const k of ESPERADAS) t('Swift lê ' + k, r[k] === 'ok', r[k]);
    t('quadro do replay comparando com outra sessão (melhor sem número) chega ao Swift', r.tiqueTocando === 'ok'
      && JSON.parse(amostras.tiqueTocando).quadro.melhor.n === null, r.tiqueTocando);
    t('controle: quadro sem selo NÃO é lido (o leitor acusa «não leu quadro»)', /^não leu quadro: /.test(r.tiqueControleSemSelo || ''), r.tiqueControleSemSelo);
    t('controle: janela sem «versao» NÃO é lida', r.vistaControleSemVersao && r.vistaControleSemVersao !== 'ok', r.vistaControleSemVersao);
  } catch (e) {
    t('compilar e rodar o leitor Swift', false, String(e.stderr || e.message).slice(0, 600));
  }
}
/** Compila os decodificadores DO APP (Cerebro.swift + ArquivoReplay.swift) com o LEITOR e lê o lote de amostras.
 *  `trocar(nome, texto)` permite montar um controle a partir da FONTE (ex.: voltar um campo a obrigatório). */
function lerNoSwift(lote, trocar = (nome, txt) => txt) {
  const dir = mkdtempSync(join(tmpdir(), 'replay-swift-'));
  try {
    const fontes = new URL('../ios/p1fast-tv/Sources/', import.meta.url);
    writeFileSync(join(dir, 'main.swift'), LEITOR);
    // 11/11: CurvaInteira.swift entra porque o Cerebro.swift decodifica a Curva inteira da tela única do Ponto ideal (RespostaPonto.curva)
    const arqs = ['Cerebro.swift', 'ArquivoReplay.swift', 'CurvaInteira.swift'];
    for (const f of arqs) writeFileSync(join(dir, f), trocar(f, readFileSync(new URL(f, fontes), 'utf8')));
    writeFileSync(join(dir, 'amostras.json'), JSON.stringify(lote));
    execFileSync('swiftc', ['-swift-version', '5', '-o', join(dir, 'leitor'), ...arqs.map((f) => join(dir, f)),
      join(dir, 'main.swift')], { stdio: 'pipe' });
    return JSON.parse(execFileSync(join(dir, 'leitor'), [join(dir, 'amostras.json')]).toString());
  } finally { rmSync(dir, { recursive: true, force: true }); }
}

// 09/11 ~18h (Flávio: «volta ao modelo anterior, quiser dar o play tem que ir embaixo e dar o play» — o stint pode ser comparado
// com uma volta, outro stint ou um trecho): apertar um STINT só MARCA; nada toca sozinho e a comparação não é apagada. Quem toca é
// o botão «Replay» do rodapé. Fica das 15h só o foco: escolher a SESSÃO leva o foco ao 1º stint. Cobrança permanente no fonte Swift,
// com controles que TÊM de reprovar (o «toca na hora» das 15h voltando = reprova).
{
  const fontes = new URL('../ios/p1fast-tv/Sources/', import.meta.url);
  const modeloSw = readFileSync(new URL('ModeloTV.swift', fontes), 'utf8');
  const telaSw = readFileSync(new URL('TelaReplay.swift', fontes), 'utf8');
  // quem chama iniciarReplay(): só o botão «Replay» da janela (e o roteiro de prova do simulador)
  const soMarca = (tela, modelo) => /acao: \{ acao\("stint", n: st\.k\) \}/.test(tela)
    && !/tocarStint/.test(tela) && !/func tocarStint/.test(modelo);
  const focoOk = src => /acao: \{ acao\("sessao", v: s\.id\); focarStint = true \}/.test(src)
    && /pedirFoco: [^\n]*focarStint && st\.k == t\.stints\.first\?\.k/.test(src)
    && /aoFocar: \{ if \$0 \{ focarStint = false \} \}/.test(src);
  const chamadasDoReplay = (telaSw.match(/modelo\.iniciarReplay\(\)/g) || []).length;
  t('stint só marca: o botão do stint chama acao("stint") e não existe mais tocarStint (TelaReplay.swift, ModeloTV.swift)', soMarca(telaSw, modeloSw));
  t('stint só marca: na janela, o replay só começa pelo botão «Replay» (uma única chamada de iniciarReplay na tela)', chamadasDoReplay === 1, chamadasDoReplay);
  t('foco: sessão liga focarStint; 1º stint pede o foco e apaga o pedido (TelaReplay.swift)', focoOk(telaSw));
  t('controle: botão do stint voltando a tocar na hora (tocarStint) reprova', !soMarca(telaSw.replace('acao: { acao("stint", n: st.k) }', 'acao: { modelo.tocarStint(st.k) }'), modeloSw));
  t('controle: tocarStint de volta no modelo reprova', !soMarca(telaSw, modeloSw + '\n    func tocarStint(_ k: Int) {}'));
  t('controle: sessão sem ligar focarStint reprova', !focoOk(telaSw.replace('; focarStint = true }', ' }')));
}


console.log('13) stint com UMA volta (31/10 13h35, queixa do Flávio 09/11): a Frenagem aparece já no 1º quadro do replay');
{
  const a5 = abrirApp(), Z = a5.P1TV;
  Z.arquivoLigar(a5.pedir);
  Z.escolhaAbrir();
  await esperar(() => a5.vista().data.sessoes.length > 0 || a5.vista().erro);
  Z.escolhaAcao('sessao', S_TARDE);
  await esperar(() => a5.vista().tocar.stints.length > 0 || /indisponível/.test(a5.vista().tocar.aviso || ''));
  const st = a5.vista().tocar.stints;
  t('régua: a sessão das 13h35 tem um stint de UMA volta (o caso da queixa)', st.length > 0 && st[0].voltas.length === 1, st.map(s => [s.k, s.voltas.length]));
  Z.escolhaAcao('stint', null, st[0].k);
  const r = JSON.parse(Z.escolhaReplay());
  t('Replay do stint: ok', r.ok === true, r);
  const q1 = JSON.parse(Z.replayTique(0, 'frenagem'));
  const fr = q1 && q1.frenagem && q1.frenagem.pacote;
  // régua da fonte: a casa da TV do navegador sobre a sessão INTEIRA (índice da web)
  const frRegua = criarFrenagemDaSessao().ler(ixTarde.sessaoInteira.cerebro, ixTarde.sessaoInteira.snap);
  t('1º quadro do replay: Frenagem ok, com a volta do stint e trechos (sem «nenhuma volta fechada»)',
    fr && fr.ok === true && fr.voltas.length >= 1 && fr.trechos.length > 0, fr && [fr.ok, fr.motivo, fr.voltas.length, fr.trechos.length]);
  t('1º quadro = a casa da TV do navegador sobre a sessão inteira (igual número a número)', fr && igual(fr, frRegua), fr && [fr.voltas.length, frRegua.voltas.length]);
  // 09/11 ~20h10 (Flávio: «a força G negativa é maior do que a positiva?»): sem o zero do box o G desta sessão sai deslocado
  // ~−0,5 G (reta acelerando marcava −0,45). A medida já recusava; o GRÁFICO também não pode desenhar esse G.
  const gsDe = f => f.trechos.flatMap(tr => tr.series.flatMap(se => se.pts.map(q => q.g)));
  t('sem o zero do box (13h35): o gráfico da Frenagem não leva linha de G (só km/h)', frRegua.trechos.length > 0 && gsDe(frRegua).every(g => g === null)
    && gsDe(frRegua).length > 0, gsDe(frRegua).filter(g => g !== null).length);
  { const siM = ixManha.sessaoInteira, frM = criarFrenagemDaSessao().ler(siM.cerebro, siM.snap), gM = gsDe(frM);
    t('controle: com o zero do box (11h19) o gráfico continua com a linha de G', gM.filter(g => g !== null).length > gM.length / 2, [gM.filter(g => g !== null).length, gM.length]); }
  // tocar até o fim do stint (o loop volta ao começo): a aba NUNCA apaga
  let apagou = 0, versao = q1.frenagem.versao, novos = 0;
  for (let i = 0; i < 1200; i++) {
    const x = JSON.parse(Z.replayTique(500, 'frenagem=' + versao));
    if (!x || !x.frenagem) continue;
    if (x.frenagem.pacote) { novos++; versao = x.frenagem.versao; if (!x.frenagem.pacote.ok) apagou++; }
  }
  t('tocando 10 min de replay (passa pelo loop do stint): a Frenagem nunca apaga e o pacote não é reenviado', apagou === 0 && novos === 0, [apagou, novos]);
  // controle: a conta antiga (o cérebro do INSTANTE do replay) no mesmo começo do stint fica vazia — a régua enxerga a queixa
  const repW = criarReplay({ pontos: ptsTarde, criarCerebro: criar, indice: ixTarde, stint: st[0].k, orcamentoMs: 1e9 });
  for (let k = 0; k < 2000 && repW.passo(0).reconstruindo != null; k++);
  const frVelho = criarFrenagemDaSessao().ler(repW.cerebro(), repW.cerebro().snapshot(repW.tCerebro()));
  t('controle: pelo instante do replay (conta antiga), o mesmo começo de stint dá «nenhuma volta fechada»', frVelho.ok === false && /nenhuma volta/.test(frVelho.motivo || ''), frVelho.motivo);
  t('controle: índice feito sem o cérebro (cópia JSON) ainda dá a sessão inteira pela passada de reserva',
    (() => { const ixCopia = JSON.parse(JSON.stringify(ixTarde)); const rc = criarReplay({ pontos: ptsTarde, criarCerebro: criar, indice: ixCopia, stint: st[0].k });
      const si = rc.sessaoInteira(); return !!si && igual(criarFrenagemDaSessao().ler(si.cerebro, si.snap), frRegua) && !('sessaoInteira' in JSON.parse(JSON.stringify(ixTarde))); })());
  // 09/11 ~20h (2º defeito, só no app): passagem que a conta NÃO mediu (ok:false, «sem o zero do box») vem SEM `freou`; o Swift
  // exigia o campo, descartava o pacote INTEIRO e a aba do app ficava em «Aguardando o cérebro» mesmo com a web certa.
  // Ida e volta pelo leitor do app sobre o tique REAL deste stint (frenagem + freadas), com controle montado da fonte.
  const tiqueReal = Z.replayTique(0, QUAIS + ',frenagem');
  const semFreou = o => !o || typeof o !== 'object' ? 0 : Array.isArray(o) ? o.reduce((s, x) => s + semFreou(x), 0)
    : (('volta' in o && 'ok' in o && !('freou' in o)) ? 1 : 0) + Object.values(o).reduce((s, x) => s + semFreou(x), 0);
  const tq = JSON.parse(tiqueReal);
  const nFr = semFreou(tq.frenagem && tq.frenagem.pacote);
  t('régua: o tique real das 13h35 traz passagem sem «freou» na frenagem (o caso do defeito)', nFr > 0, nFr);
  // freadas: o app recebe o pacote ENXUTO (cerebro-tv-visoes.js freadasEnxuto), que SEMPRE escreve `freou: !!p.freou` — a aba
  // Freadas do app nunca teve este defeito. Cobrança na fonte: se o enxuto deixar de mandar o campo, o Freadas.Passagem do Swift
  // (que exige `freou`) cai no mesmo buraco.
  const visoesSrc = readFileSync(new URL('../web/command-box/cerebro/cerebro-tv-visoes.js', import.meta.url), 'utf8');
  const enxutoFreou = src => /function freadasEnxuto[\s\S]*?passagens: c\.passagens\.map\(\(p\) => \(\{[^}]*freou: !!p\.freou/.test(src);
  t('freadas: o pacote enxuto do app sempre traz «freou» (cerebro-tv-visoes.js)', enxutoFreou(visoesSrc) && semFreou(tq.freadas) === 0, semFreou(tq.freadas));
  t('controle: enxuto sem «freou: !!p.freou» reprova', !enxutoFreou(visoesSrc.replace('freou: !!p.freou', 'freou: p.freou')));
  if (spawnSync('which', ['swiftc']).status !== 0) {
    console.log('  PULADO ida e volta da frenagem: sem compilador Swift nesta máquina (só no Mac)');
  } else {
    try {
      const lote13 = { tiqueFrenagem13h35: tiqueReal };
      const r13 = lerNoSwift(lote13);
      t('Swift do app lê o tique real das 13h35 inteiro (a Frenagem e as Freadas chegam à tela)', r13.tiqueFrenagem13h35 === 'ok', r13.tiqueFrenagem13h35);
      // controle: com `freou` obrigatório de novo (o Cerebro.swift de antes do conserto), o leitor TEM de acusar as duas abas
      const voltaObrigatorio = (f, txt) => f !== 'Cerebro.swift' ? txt : txt.replace(/let freou: Bool\?/g, 'let freou: Bool');
      const rc13 = lerNoSwift(lote13, voltaObrigatorio);
      const acFr = rc13.tiqueFrenagem13h35 || '';
      t('controle: com «freou» obrigatório (Swift antigo) o leitor acusa «não leu frenagem»', /^não leu .*frenagem: /.test(acFr), acFr.slice(0, 200));
    } catch (e) {
      t('compilar e rodar o leitor Swift (13h35)', false, String(e.stderr || e.message).slice(0, 600));
    }
  }
  Z.replaySair();
}


console.log('14) FRENAGEM «todas as voltas» no app (item 8 do painel 2105): o motor de fundo pinta o MESMO mapa de calor da TV web');
{
  const { criarOutrasSessoes, textoDasOutras } = await import('../web/command-box/cerebro/frenagem-outras-sessoes.js');
  // régua: a MESMA peça no Node, com o fetch da régua (cada caso = uma carga nova, a sessão da tela muda o resultado)
  async function regua(idAtual) {
    const o = criarOutrasSessoes({ listar: () => listarSessoes({ limite: 60, fetch: fetchRegua }), carregar: id => carregarSessaoReplay(id,
      { fetchFn: fetchRegua, baixarSessao: sid => baixarSessao(sid, { fetch: fetchRegua }) }), criarCerebro: criar });
    o.pedir(idAtual);
    await esperar(() => { const e = o.estado(); return e.pedido && !e.carregando && e.total > 0; });
    const e = o.estado();
    return { texto: textoDasOutras(e), porTrecho: e.juntas.porTrecho, voltas: e.juntas.voltas };
  }
  const a6 = abrirApp(), O = a6.P1TV;
  t('portas frenagemOutrasPedir e frenagemOutras no pacote', typeof O.frenagemOutrasPedir === 'function' && typeof O.frenagemOutras === 'function');
  t('antes de ligar o arquivo, o botão não faz nada (false)', O.frenagemOutrasPedir() === false);
  O.arquivoLigar(a6.pedir);
  t('botão nunca apertado: "null" (a tela não pinta calor)', O.frenagemOutras(-1) === 'null');
  const nPed = a6.pedidos.length;
  O.frenagemOutrasPedir();
  const ler = () => JSON.parse(O.frenagemOutras(-1));
  await esperar(() => { const x = ler(); return x && !/lendo/.test(x.texto || 'lendo'); }, 120000);
  const aoVivo = ler(), rV = await regua(null);
  t('ao vivo: o GET saiu pelo pedir do Swift (pacote pelado, sem fetch)', a6.pedidos.length > nPed, a6.pedidos.length - nPed);
  t('régua: ao vivo, o arquivo de teste tem freadas de outra sessão (o mapa não é vazio por cegueira)', rV.voltas > 0, rV.voltas);
  t('ao vivo: app = TV web (texto e pontos de cada trecho, número a número)', aoVivo.texto === rV.texto && igual(aoVivo.porTrecho, rV.porTrecho),
    [aoVivo.texto, rV.texto]);
  t('mesma versão de novo: só a versão (sem reenviar os pontos)', (() => { const y = JSON.parse(O.frenagemOutras(aoVivo.versao)); return Object.keys(y).join() === 'versao'; })());
  // replay da 11h19 na tela: ela sai do mapa (a sessão da tela nunca vira calor de si mesma)
  O.escolhaAbrir();
  await esperar(() => a6.vista().data.sessoes.length > 0 || a6.vista().erro);
  O.escolhaAcao('sessao', S_MANHA);
  await esperar(() => a6.vista().tocar.stints.length > 0 || /indisponível/.test(a6.vista().tocar.aviso || ''));
  O.escolhaAcao('stint', null, a6.vista().tocar.stints[0].k);
  const rr = JSON.parse(O.escolhaReplay());
  t('régua: replay da 11h19 montado', rr.ok === true, rr);
  const noReplay = ler(), rM = await regua(S_MANHA);
  const sessoesNoMapa = x => new Set(Object.values(x.porTrecho || {}).flat().map(q => q.sessao));
  t('replay da 11h19: app = TV web e a 11h19 não aparece no mapa', noReplay.texto === rM.texto && igual(noReplay.porTrecho, rM.porTrecho)
    && !sessoesNoMapa(noReplay).has(S_MANHA), [noReplay.texto, rM.texto]);
  t('controle: ao vivo a 11h19 ESTAVA no mapa (o filtro da sessão da tela é o que tira)', sessoesNoMapa(aoVivo).has(S_MANHA), [...sessoesNoMapa(aoVivo)]);
  O.replaySair();
  if (spawnSync('which', ['swiftc']).status !== 0) {
    console.log('  PULADO ida e volta do mapa de calor: sem compilador Swift nesta máquina (só no Mac)');
  } else {
    try {
      const nPts = Object.values(aoVivo.porTrecho).flat().length;
      const r14 = lerNoSwift({ outrasAoVivo: JSON.stringify(aoVivo), outrasSoVersao: JSON.stringify({ versao: aoVivo.versao }) });
      t('Swift do app lê o mapa de calor inteiro (' + nPts + ' pontos) e a resposta «só versão»', r14.outrasAoVivo === 'ok ' + nPts && r14.outrasSoVersao === 'ok 0', r14);
      const rc14 = lerNoSwift({ outrasAoVivo: JSON.stringify(aoVivo) }, (f, txt) => f !== 'Cerebro.swift' ? txt : txt.replace('let rotulo: String?; let volta: Int; let m: Double', 'let rotulo: String?; let volta: Int; let m: Double; let freou: Bool'));
      t('controle: campo obrigatório que o cérebro não manda (freou) faz o leitor acusar', !/^ok/.test(rc14.outrasAoVivo || ''), (rc14.outrasAoVivo || '').slice(0, 160));
    } catch (e) {
      t('compilar e rodar o leitor Swift (mapa de calor)', false, String(e.stderr || e.message).slice(0, 600));
    }
  }
  // o app desenha: botão focável na tela, bolhas atrás das bolinhas, polling só com a Frenagem aberta e o botão ligado
  const fontes = new URL('../ios/p1fast-tv/Sources/', import.meta.url);
  const telaFr = readFileSync(new URL('TelaFrenagem.swift', fontes), 'utf8'), modelo = readFileSync(new URL('ModeloTV.swift', fontes), 'utf8');
  // 12/11 (troca de quadros): o botão saiu da tela; fica a capacidade (bolhas .24 e eixos com o calor) e se cobra que nenhuma
  // das duas abas (Frenagem, Ponto ideal) liga o mapa
  const telaPI = readFileSync(new URL('TelaPontoIdeal.swift', fontes), 'utf8');
  const desenha = src => /for q in quente \{[\s\S]{0,200}0xFF, 0x8C, 0x42, 0\.24/.test(src) && /ys\.append\(vq\(q\)\)/.test(src);
  const foraDaTela = (fr, pi) => !/alternarOutras\(\)/.test(fr + pi) && !/equals: \.outras\b/.test(fr + pi);
  const pede = src => /visao == "frenagem" && outrasLigado && tiques % 10 == 0 \{ lerOutras\(\) \}/.test(src) && /arquivo\?\.frenagemOutrasPedir\(\)/.test(src);
  t('tela: bolhas laranja .24 e eixos com o calor seguem no gráfico (TelaFrenagem.swift)', desenha(telaFr));
  t('tela: o «todas as voltas» fora da tela nas abas Frenagem e Ponto ideal', foraDaTela(telaFr, telaPI));
  t('controle: o botão de volta no Ponto ideal reprova', !foraDaTela(telaFr, telaPI + '\nButton { alternarOutras() }'));
  t('modelo: lê o mapa 1×/s só com a Frenagem aberta e o botão ligado; o aperto pede a carga (ModeloTV.swift)', pede(modelo));
  t('controle: tela sem as bolhas reprova', !desenha(telaFr.replace('0xFF, 0x8C, 0x42, 0.24', '0xFF, 0x8C, 0x42, 0')));
  t('controle: modelo lendo o mapa em toda visão reprova', !pede(modelo.replace('visao == "frenagem" && outrasLigado', 'outrasLigado')));
}

console.log(`\nRESULTADO: ${ok} ok, ${fail} falha${fail === 1 ? '' : 's'} — ${fail ? 'REPROVADO' : 'APROVADO'}`);
process.exit(fail ? 1 : 0);
