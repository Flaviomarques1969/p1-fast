// CATRACA da BUSCA POR DATA e do botão TODAS do Ponto ideal (Flávio, 11/11/2026 ~23h: «pode incluir na tela de ponto ideal uma
// pesquisa lá em cima por data, para colocar todas as voltas daquela data, ou um botão todas, tudo que tem no histórico você
// inclui»). Peça: web/command-box/cerebro/ponto-escolhido.js (a MESMA da TV do navegador e do app da Apple TV).
// Régua própria (sai da FONTE): cada gravação real de 31/10 passa SOZINHA pela conta (analisarPontoIdeal); a escolha tem de
// ter, por curva, a SOMA das passagens válidas das sessões que entraram, e baixar SÓ as sessões da escolha. Um dia FICTÍCIO
// mais antigo (24/10, os pontos da 14h19) prova a data separada e a ordem do TODAS (mais antiga primeiro).
// Controles (mutação numa cópia ao lado da peça, apagada no fim): TODAS sem inverter a ordem dos dias → a 1ª sessão do pacote
// deixa de ser a mais antiga e a régua reprova; data que pega o dia vizinho → baixa sessão de fora e a régua reprova.
// Uso: node tests/node-smoke-tv-ponto-escolhido.mjs
import { readFileSync, writeFileSync, unlinkSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import { criarCerebroGpsTv } from '../web/command-box/cerebro/cerebro-gps-tv.js';
import { criarPaginaAoVivo } from '../web/command-box/cerebro/cerebro-pagina-volta.js';
import { analisarFrenagemPorTrecho } from '../web/command-box/cerebro/cerebro-frenagem-trecho.js';
import { analisarPontoIdeal } from '../web/command-box/cerebro/cerebro-frenagem-custo.js';
import { paginaDaSessao, pontoIdealDasPaginas, pontoIdealDoDia, fontesDoPontoDoDia } from '../web/command-box/cerebro/cerebro-tv-visoes.js';
import { carregarSessaoReplay } from '../web/command-box/replay-tv.js';
import { sessoesPorData } from '../web/command-box/cerebro/catalogo-replay.js';
import { indexarSessao } from '../web/command-box/cerebro/cerebro-replay.js';
import * as PE from '../web/command-box/cerebro/ponto-escolhido.js';

let ok = 0, fail = 0;
const t = (nome, cond, extra) => { if (cond) { ok++; console.log('  ok ', nome); } else { fail++; console.log('  FAIL', nome, extra !== undefined ? JSON.stringify(extra) : ''); } };
const DIR = new URL('../web/command-box/cerebro/', import.meta.url);

const FIX = new URL('../web/command-box/fixtures/volta-sozinha-2026-10-31/', import.meta.url);
const ids = ['sessao-2026-10-31T14-11-22-032', 'sessao-2026-10-31T14-19-34-408', 'sessao-2026-10-31T16-35-20-358'];
const ANTIGA = 'sessao-2026-10-24T14-19-34-408';
const pontosDe = new Map();
for (const id of ids) {
  const pp = JSON.parse(gunzipSync(readFileSync(new URL(id + '.json.gz', FIX))).toString('utf8'));
  const ls = [];
  for (const r of [...pp].sort((a, b) => a.parte - b.parte)) {
    if (!r || r.parte === 0) continue;
    const a = typeof r.amostras === 'string' ? JSON.parse(r.amostras) : r.amostras;
    if (Array.isArray(a)) ls.push(...a);
  }
  pontosDe.set(id, (await carregarSessaoReplay(id, { baixarSessao: async () => ls })).pontos);
}
pontosDe.set(ANTIGA, pontosDe.get(ids[1]));
const criarC = () => criarCerebroGpsTv({ guardarVoltas: true, guardarPontos: true });
const sozinha = new Map([...ids, ANTIGA].map((id) => {
  const cc = criarC(); for (const q of pontosDe.get(id)) cc.feedGps(q);
  const pg = criarPaginaAoVivo().ler(cc, { transmissaoAcabou: true });
  return [id, { voltas: (pg.voltas || []).length, Q: analisarPontoIdeal(pg, analisarFrenagemPorTrecho(pg)) }];
}));
const validas = (lista, nome) => lista.reduce((s, id) => { const tr = (sozinha.get(id).Q.trechos || []).find((x) => x.nome === nome); return s + (tr ? tr.validas : 0); }, 0);
const dias = sessoesPorData([...ids, ANTIGA].map((id) => ({ sessaoId: id, inicioT: 0, fimT: 600000 })));
let baixadas = [];
const sessaoInteira = (id) => { baixadas.push(id); const px = pontosDe.get(id); return px ? indexarSessao(px, criarC).sessaoInteira : null; };
const novo = (mod = PE, o = {}) => mod.criarPontoEscolhido({ dias: o.dias || (() => dias), sessaoInteira: o.sessaoInteira || sessaoInteira,
  paginaDe: paginaDaSessao, pacoteDasPaginas: (pgs) => pontoIdealDasPaginas(pgs, { guardarFontes: true }), max: o.max });

console.log('\n1. as datas que a busca oferece');
t('régua: 31/10 tem sessão com volta e 24/10 (fictício) também', ids.some((id) => sozinha.get(id).voltas > 0) && sozinha.get(ANTIGA).voltas > 0);
const ops = PE.opcoesDeData(dias);
t('datas: 31/10 (3 sessões) e 24/10 (1), a mais nova primeiro', ops.map((d) => d.dia + ':' + d.n).join() === '2026-10-31:3,2026-10-24:1', ops);
t('sem as gravações de DEV', PE.opcoesDeData(sessoesPorData([], { incluirDev: true })).length === 0);

console.log('\n2. escolha de UMA data');
const comVolta31 = ids.filter((id) => sozinha.get(id).voltas > 0);
let r = novo(); baixadas = [];
await r.pedirDatas();
t('as datas chegam na leitura (a tela desenha os botões)', (r.ler(null).datas || []).length === 2);
await r.pedir('dia:2026-10-31');
let e = r.ler(null);
t('fase pronta com o selo do dia (régua: ' + comVolta31.length + ' sessões com volta)', e.fase === 'pronto' && e.rotulo === (comVolta31.length > 1 ? 'DIA 31/10 · ' + comVolta31.length + ' sessões' : PE.rotuloDaEscolha('dia:2026-10-31', comVolta31)), e.rotulo);
t('baixa SÓ as sessões da data (nenhuma do 24/10)', baixadas.length === ids.length && !baixadas.includes(ANTIGA), baixadas);
const porCurva = e.pacote ? e.pacote.trechos.map((tr) => [tr.nome, tr.validas, validas(comVolta31, tr.nome)]) : [];
t('cada curva tem a SOMA das passagens válidas das sessões da data', porCurva.length > 0 && porCurva.every(([, a, b]) => a === b), porCurva);
t('o pacote guarda a página e a Frenagem que o geraram (a tela faz a Curva inteira e os gráficos de ponto com elas)', !!fontesDoPontoDoDia(e.pacote) && !!fontesDoPontoDoDia(e.pacote).frenagem.ok);
t('mesma conta do «último dia gravado» (pontoIdealDoDia com as mesmas sessões)', (() => {
  const P2 = pontoIdealDoDia(ids.map((id) => indexarSessao(pontosDe.get(id), criarC).sessaoInteira));
  return JSON.stringify(P2.trechos.map((x) => [x.nome, x.validas, x.passagens.map((p) => p.volta)])) === JSON.stringify(e.pacote.trechos.map((x) => [x.nome, x.validas, x.passagens.map((p) => p.volta)]));
})());
baixadas = [];
await r.pedir('dia:2026-10-31');
t('a mesma escolha de novo não baixa nada', baixadas.length === 0);
t('versão: lida com a mesma versão não traz o pacote de novo', !('pacote' in r.ler(r.ler(null).versao)) && 'pacote' in r.ler(null));

console.log('\n3. TODAS (todo o histórico)');
baixadas = [];
await r.pedir('todas');
e = r.ler(null);
const todasComVolta = [ANTIGA, ...ids].filter((id) => sozinha.get(id).voltas > 0);
const somaV = todasComVolta.reduce((s, id) => s + sozinha.get(id).voltas, 0);
t('baixa as 4 sessões (o 24/10 primeiro: a mais antiga abre a fila)', baixadas.length === 4 && baixadas[0] === ANTIGA, baixadas);
t('selo «TODAS · ' + todasComVolta.length + ' sessões em 2 dias»', e.fase === 'pronto' && e.rotulo === 'TODAS · ' + todasComVolta.length + ' sessões em 2 dias', e.rotulo);
t('junta as voltas de todas as sessões (régua: ' + somaV + ')', !!e.pacote && e.pacote.dia && e.pacote.dia.voltas === somaV, e.pacote && e.pacote.dia);
t('a 1ª sessão do pacote é a mais antiga (V1 vem do 24/10)', !!e.pacote && e.pacote.dia.de[0] === 0);
const porCurvaT = e.pacote ? e.pacote.trechos.map((tr) => [tr.nome, tr.validas, validas(todasComVolta, tr.nome)]) : [];
t('cada curva tem a SOMA das passagens válidas de todas as sessões', porCurvaT.length > 0 && porCurvaT.every(([, a, b]) => a === b), porCurvaT);
baixadas = [];
await r.pedir('dia:2026-10-31');
t('voltar a uma escolha já feita é na hora (nada baixado)', baixadas.length === 0 && r.ler(null).fase === 'pronto' && r.ler(null).escolha === 'dia:2026-10-31');
await r.pedir(null);
t('«Esta sessão» (escolha vazia) volta ao padrão da tela: sem pacote, fase parada', r.ler(null).fase === 'parado' && !r.ler(null).pacote && r.ler(null).escolha === null);
const curto = novo(PE, { max: 2 }); baixadas = [];
await curto.pedir('todas');
t('teto do TODAS: só as mais recentes, e o selo diz', baixadas.length === 2 && baixadas.join() === ids.slice(1).join() && /as 2 mais recentes/.test(curto.ler(null).rotulo || ''), [baixadas, curto.ler(null).rotulo]);

console.log('\n4. caminho infeliz');
const vazio = novo(); await vazio.pedir('dia:2026-01-01');
t('data sem sessão: «nada» com o motivo', vazio.ler(null).fase === 'nada' && /nesta data/.test(vazio.ler(null).motivo || ''), vazio.ler(null));
const semRede = novo(PE, { dias: () => Promise.reject(new Error('rede')) }); await semRede.pedir('todas');
t('lista do arquivo fora: «erro» com o motivo (e pedir de novo tenta outra vez)', semRede.ler(null).fase === 'erro' && /rede/.test(semRede.ler(null).motivo || ''));
const umaFalha = novo(PE, { sessaoInteira: (id) => (id === ids[2] ? Promise.reject(new Error('rede')) : sessaoInteira(id)) });
await umaFalha.pedir('dia:2026-10-31');
const restam = comVolta31.filter((id) => id !== ids[2]);
t('uma sessão falha no download: a data abre com as outras', umaFalha.ler(null).fase === 'pronto' && umaFalha.ler(null).rotulo === PE.rotuloDaEscolha('dia:2026-10-31', restam), umaFalha.ler(null).rotulo);
const nada = novo(PE, { sessaoInteira: () => null }); await nada.pedir('todas');
t('nenhuma sessão abre: «nada», sem travar', nada.ler(null).fase === 'nada');
const corrida = novo(); const p1 = corrida.pedir('dia:2026-10-31'); const p2 = corrida.pedir('dia:2026-10-24'); await Promise.all([p1, p2]);
t('apertou outra data no meio: vale a ÚLTIMA (a anterior não passa por cima)', corrida.ler(null).escolha === 'dia:2026-10-24' && corrida.ler(null).rotulo === 'SESSÃO 24/10 · 11h19', corrida.ler(null).rotulo);
const lendo = PE.textoDaEscolha({ escolha: 'todas', fase: 'procurando', feitas: 1, total: 4 });
t('texto ao lado das datas enquanto lê: «lendo 2 de 4 sessões…»', lendo === 'lendo 2 de 4 sessões…', lendo);

console.log('\n5. controles (a régua tem de reprovar a peça errada)');
const fonte = readFileSync(new URL('ponto-escolhido.js', DIR), 'utf8');
async function mutante(de, para) {
  if (!fonte.includes(de)) throw new Error('mutação não achou: ' + de);
  const arq = new URL('.mut-ponto-escolhido-' + process.pid + '-' + Math.random().toString(36).slice(2) + '.js', DIR);
  writeFileSync(arq, fonte.replace(de, para));
  try { return await import(arq.href); } finally { unlinkSync(arq); }
}
{
  const M = await mutante('for (const d of (dias || []).slice().reverse())', 'for (const d of (dias || []))');
  const x = novo(M); baixadas = []; await x.pedir('todas');
  t('CONTROLE: TODAS sem inverter os dias → a 1ª sessão baixada deixa de ser a mais antiga (régua reprova)', baixadas[0] !== ANTIGA, baixadas[0]);
}
{
  const M = await mutante("const d = (dias || []).find(x => x && x.dia === m[1]);", "const d = (dias || [])[0];");
  const x = novo(M); baixadas = []; await x.pedir('dia:2026-10-24');
  t('CONTROLE: data que pega o dia vizinho → baixa sessão de fora (régua reprova)', baixadas.some((id) => id !== ANTIGA), baixadas);
}

console.log('\nponto-escolhido: ' + ok + '/' + (ok + fail) + (fail ? ' — FALHOU' : ' — APROVADO'));
process.exit(fail ? 1 : 0);
