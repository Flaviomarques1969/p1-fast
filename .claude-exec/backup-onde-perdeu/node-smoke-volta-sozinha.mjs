// node-smoke-volta-sozinha.mjs — CATRACA do item 1 do plano de 31/10/2026 (painel p1fast-ideias-positivas-1840):
// a volta é calculada sozinha na nuvem depois de cada saída.
// Casa da conta: web/command-box/cerebro/volta-sozinha.js. Offline, sem rede.
// RÉGUA DA FONTE: o esperado sai da análise de 31/10 (numeros.json) e das gravações reais (sessao_dumps) — nada
// digitado à mão. Padrão: a cópia compacta no git (web/command-box/fixtures/volta-sozinha-2026-10-31, gerada por
// tools/gerar-fixture-volta-sozinha.mjs, que só grava se o resultado for idêntico ao da gravação inteira).
// P1_VOLTAS_31_10=<pasta da análise> roda sobre as gravações inteiras. Sem nenhuma das duas a prova REPROVA.
// Cada regra tem um CONTROLE que tem de dar o resultado oposto.
import { readFileSync, existsSync, readdirSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import { createHash } from 'node:crypto';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import {
  conferirPartes, amostrasDasPartes, escolherSessaoDoApp, processarGravacao, resumoDoDia, linhasDeVoltas,
  diaDe, PISTA_BRASILIA_ID, VERSAO,
} from '../web/command-box/cerebro/volta-sozinha.js';
import { montarPaginaVolta } from '../web/command-box/cerebro/cerebro-pagina-volta.js';

let ok = 0, fail = 0;
const t = (nome, cond, extra) => { if (cond) { ok++; console.log('  ok ', nome); } else { fail++; console.log('  FAIL', nome, extra ?? ''); } };
const perto = (a, b, tol) => a != null && b != null && Math.abs(a - b) <= tol;

// gravações: P1_VOLTAS_31_10 (pasta da análise, gravações inteiras em fonte/*.json) ou a cópia compacta do git (*.json.gz)
const AQUI = dirname(fileURLToPath(import.meta.url));
const FIXTURE = join(AQUI, '../web/command-box/fixtures/volta-sozinha-2026-10-31');
const PASTA = process.env.P1_VOLTAS_31_10 || FIXTURE;
const DIR_GRAV = existsSync(join(PASTA, 'fonte')) ? join(PASTA, 'fonte') : PASTA;
const EXT = DIR_GRAV === PASTA ? '.json.gz' : '.json';
const arquivos = existsSync(DIR_GRAV) ? readdirSync(DIR_GRAV).filter(f => f.endsWith(EXT)).sort() : [];
if (!existsSync(join(PASTA, 'numeros.json')) || arquivos.length !== 3) {
  console.log(`  FAIL gravações reais de 31/10 não encontradas (${PASTA}: numeros.json + 3 gravações ${EXT}; achei ${arquivos.length})`);
  console.log('\nRESULTADO: 0/1 — REPROVADO');
  process.exit(1);
}
console.log(`  (gravações: ${EXT === '.json.gz' ? 'cópia compacta do git' : 'inteiras'} — ${DIR_GRAV})`);
const N = JSON.parse(readFileSync(join(PASTA, 'numeros.json'), 'utf8'));
const ler = f => { const b = readFileSync(join(DIR_GRAV, f)); return JSON.parse(EXT === '.json.gz' ? gunzipSync(b).toString('utf8') : b.toString('utf8')); };
const gravacoes = arquivos.map(f => ({ id: f.slice(0, -EXT.length), linhas: ler(f) }));
// rótulo da análise (manha-N / tarde-N) → gravação + número da volta, pela HORA de início (numeros.json traz HH:MM:SS)
const hora = ms => new Intl.DateTimeFormat('pt-BR', { timeZone: 'America/Sao_Paulo', hour: '2-digit', minute: '2-digit', second: '2-digit' }).format(new Date(ms));

// ── 1) partes ──
const g2 = gravacoes[1];
const cp = conferirPartes(g2.linhas);
t('partes: gravação real completa (total = partes recebidas, parte 0 com metadados)', cp.completa && cp.recebidas === cp.total && cp.meta, JSON.stringify(cp).slice(0, 200));
t('CONTROLE partes: tirar a parte 7 = incompleta, falta a 7', (() => { const c = conferirPartes(g2.linhas.filter(r => r.parte !== 7)); return !c.completa && c.faltando.join() === '7'; })());
t('CONTROLE partes: sem a parte 0 = incompleta', !conferirPartes(g2.linhas.filter(r => r.parte !== 0)).completa);
t('CONTROLE partes: parte repetida não conta duas vezes', (() => { const c = conferirPartes([...g2.linhas, g2.linhas[3]]); return c.completa && c.recebidas === c.total; })());
t('partes: amostras na ordem do notebook (Seq crescente) e todas presentes',
  (() => { const a = amostrasDasPartes([...g2.linhas].reverse()); return a.length === cp.meta.n_amostras && a.every((x, i) => i === 0 || x.Seq > a[i - 1].Seq); })());

// ── 2) cada gravação = a MESMA conta da página da volta ──
const res = gravacoes.map(g => processarGravacao(g.id, g.linhas));
t('as 3 gravações processam (status pronta, versão carimbada)', res.every(r => r.status === 'pronta' && r.pacote.versao === VERSAO), res.map(r => r.status).join());
for (let k = 0; k < gravacoes.length; k++) {
  const pv = montarPaginaVolta(amostrasDasPartes(gravacoes[k].linhas));
  t(`gravação ${k + 1}: voltas e tempos IGUAIS aos da página da volta`, JSON.stringify(res[k].pacote.voltas.map(v => v.tempoS)) === JSON.stringify(pv.voltas.map(v => v.tempoS)));
}
const todas = res.flatMap(r => r.pacote.voltas.map(v => ({ g: r.gravacao, ...v })));
t('CONTROLE: a 1ª gravação (11h11, saiu e voltou) não fecha volta nenhuma', res[0].pacote.voltas.length === 0, res[0].pacote.voltas.length);
t('dia de pista em Brasília = 2026-10-31', res.every(r => r.dia === '2026-10-31' && r.pacote.dia === '2026-10-31'));

// tempos de cada volta = análise (numeros.json), casados pela hora de início
t(`voltas do dia = ${N.voltas.length} da análise`, todas.length === N.voltas.length, todas.length);
const porRotulo = {};
for (const [rotulo, hhmmss, tempo, , , box] of N.voltas) {
  const v = todas.find(x => hora(x.inicioT) === hhmmss);
  porRotulo[rotulo] = v;
  t(`${rotulo} (${hhmmss}): ${tempo} s`, v && perto(v.tempoS, tempo, 0.002), v ? v.tempoS : 'não achada');
  t(`${rotulo}: ${box ? 'TERMINOU no box' : 'não terminou no box'} (régua da análise)`, v && v.entradaBox === !!box, v && v.entradaBox);
}

// ── 3) resumo do dia ──
const dia = resumoDoDia(res.map(r => r.pacote));
const [melhorRot, , melhorT] = N.melhor;
t(`melhor volta do dia = ${melhorRot} ${melhorT}`, dia.melhor && dia.melhor.tempoS === melhorT && porRotulo[melhorRot] && dia.melhor.inicioT === porRotulo[melhorRot].inicioT, JSON.stringify(dia.melhor));
t(`volta ideal do dia = ${N.ideal} (sem os trechos da volta que entrou no box)`, perto(dia.idealS, N.ideal, 0.002), dia.idealS);
t(`ganho da ideal = ${N.ganhoIdeal}`, perto(dia.ganhoIdealS, N.ganhoIdeal, 0.002), dia.ganhoIdealS);
t('trechos fora da ideal = os 3 últimos da volta do box', dia.foraDaIdeal.length === 1 && dia.foraDaIdeal[0].nomes.length === 3
  && dia.foraDaIdeal[0].deTrecho === dia.melhorTrecho.length - 2, JSON.stringify(dia.foraDaIdeal));
for (const [nome, rot, tempo] of N.melhorTrecho) {
  const m = dia.melhorTrecho.find(x => x.nome === nome);
  t(`melhor ${nome}: ${tempo} (${rot})`, m && perto(m.tempoS, tempo, 0.002) && porRotulo[rot] && m.inicioT === porRotulo[rot].inicioT, m && (m.tempoS + ' ' + hora(m.inicioT)));
}
const top3 = N.perdasDaMelhor.filter(p => p[1] > 0).sort((a, b) => b[1] - a[1]).slice(0, 3);
t('onde a melhor perdeu = 3 maiores perdas da análise, na ordem', dia.perdasDaMelhor.length === 3
  && top3.every(([nome, dif], i) => dia.perdasDaMelhor[i].nome === nome && perto(dia.perdasDaMelhor[i].difS, dif, 0.002)),
  JSON.stringify(dia.perdasDaMelhor.map(p => [p.nome, p.difS])));
t('a volta do box não vale para a melhor (motivo "entrou no box")', dia.voltas.filter(v => v.motivo === 'entrou no box').length === 1 && dia.nValem === N.voltas.length - 1);
// CONTROLE da régua do box: sem a regra, a ideal cai para o valor errado
const semRegra = resumoDoDia(res.map(r => ({ ...r.pacote, voltas: r.pacote.voltas.map(v => ({ ...v, entradaBox: false })) })));
t('CONTROLE: sem a regra do box a ideal sai errada (mais baixa que a da análise)', semRegra.idealS != null && semRegra.idealS < N.ideal - 0.5, semRegra.idealS);
// CONTROLE: volta do box sozinha (sem outras para comparar) sai inteira da ideal
const soBox = resumoDoDia([{ ...res[1].pacote, voltas: res[1].pacote.voltas.filter(v => v.entradaBox) }]);
t('CONTROLE: volta do box sem outras voltas para comparar = fora da ideal inteira (ideal vazia)', soBox.idealS == null && soBox.foraDaIdeal[0].deTrecho === 1);
// a saída da tarde sozinha: 1 volta, ideal = ela mesma
t('saída da tarde sozinha: 1 volta, melhor = ideal = 159,367', res[2].saida.nVoltas === 1 && res[2].saida.melhor.tempoS === 159.367 && perto(res[2].saida.idealS, 159.367, 0.002), JSON.stringify(res[2].saida.melhor));

// ── 4) sessão do app ──
const meta = res[1];
const TIME = 'c027a716-0000-4000-8000-000000000000', OUTRO = 'ffffffff-0000-4000-8000-000000000000';
const iso = ms => new Date(ms).toISOString();
const sApp = { id: 'sessao-app', time_id: TIME, carro_id: null, data_inicio: iso(meta.inicioMs - 23 * 60e3), data_fim: null };
const alvo = { inicioMs: meta.inicioMs, carroId: meta.carroId, timeId: TIME };
t('sessão do app sem carro, do time, aberta, 23 min antes = casa', escolherSessaoDoApp(alvo, [sApp])?.id === 'sessao-app');
t('CONTROLE sessão: de OUTRO time não casa', escolherSessaoDoApp(alvo, [{ ...sApp, time_id: OUTRO }]) == null);
t('CONTROLE sessão: de OUTRO carro não casa', escolherSessaoDoApp(alvo, [{ ...sApp, carro_id: 'outro-carro' }]) == null);
t('CONTROLE sessão: criada DEPOIS do início da gravação não casa', escolherSessaoDoApp(alvo, [{ ...sApp, data_inicio: iso(meta.inicioMs + 60e3) }]) == null);
t('CONTROLE sessão: de 13 h antes não casa', escolherSessaoDoApp(alvo, [{ ...sApp, data_inicio: iso(meta.inicioMs - 13 * 3600e3) }]) == null);
t('CONTROLE sessão: fechada antes da gravação não casa', escolherSessaoDoApp(alvo, [{ ...sApp, data_fim: iso(meta.inicioMs - 60e3) }]) == null);
t('sessão: com o MESMO carro ganha da sem carro', escolherSessaoDoApp(alvo, [sApp, { ...sApp, id: 'com-carro', carro_id: meta.carroId, data_inicio: iso(meta.inicioMs - 90 * 60e3) }])?.id === 'com-carro');

// ── 5) linhas da tabela voltas ──
const sessao = { id: 'sessao-app', time_id: TIME };
const l1 = linhasDeVoltas({ gravacao: res[1].gravacao, pacote: res[1].pacote, sessao, existentes: [] });
t('linhas: 4 voltas da manhã, números 1..4, origem painel-ao-vivo, tempo em ms', l1.inserir.length === 4 && l1.inserir.map(l => l.numero).join() === '1,2,3,4'
  && l1.inserir.every(l => l.origem === 'painel-ao-vivo' && l.time_id === TIME && l.sessao_id === 'sessao-app') && l1.inserir[2].tempo_ms === Math.round(porRotulo['manha-3'].tempoS * 1000));
t('linhas: volta do box = valida falso com motivo; as outras valem', l1.inserir.filter(l => !l.valida).length === 1 && l1.inserir[3].motivo_invalidacao === 'entrou no box');
t('linhas: início da volta em hora real (manhã-1 = ' + N.voltas[0][1] + ')', hora(Date.parse(l1.inserir[0].inicio_at)) === N.voltas[0][1]);
// idempotente: reprocessar a mesma gravação apaga as dela e regrava com os mesmos números
const ex1 = l1.inserir.map((l, i) => ({ id: 'v' + i, numero: l.numero, inicio_at: l.inicio_at, tempos_por_parcial: l.tempos_por_parcial }));
const l1b = linhasDeVoltas({ gravacao: res[1].gravacao, pacote: res[1].pacote, sessao, existentes: ex1 });
t('reprocessar: apaga as 4 dela e regrava 1..4 (não duplica)', l1b.apagar.length === 4 && l1b.inserir.map(l => l.numero).join() === '1,2,3,4');
const l3 = linhasDeVoltas({ gravacao: res[2].gravacao, pacote: res[2].pacote, sessao, existentes: ex1 });
t('a gravação da tarde continua a numeração (5) e não apaga as da manhã', l3.apagar.length === 0 && l3.inserir.length === 1 && l3.inserir[0].numero === 5);
// reprocessar a MANHÃ depois que a tarde já entrou: cada volta guarda o número que tinha (achado da prova local 31/10:
// antes virava 6..9 e a volta 1 sumia da sessão)
const ex3 = [...ex1, ...l3.inserir.map((l, i) => ({ id: 't' + i, numero: l.numero, inicio_at: l.inicio_at, tempos_por_parcial: l.tempos_por_parcial }))];
const l1c = linhasDeVoltas({ gravacao: res[1].gravacao, pacote: res[1].pacote, sessao, existentes: ex3 });
t('reprocessar a manhã depois da tarde: voltas seguem 1..4 (não viram 6..9)', l1c.inserir.map(l => l.numero).join() === '1,2,3,4' && l1c.apagar.length === 4);
// volta NOVA numa gravação reprocessada continua depois do maior número da sessão (não repete número de ninguém)
const ex3menos1 = ex3.filter(e => e.id !== 'v3');
const l1d = linhasDeVoltas({ gravacao: res[1].gravacao, pacote: res[1].pacote, sessao, existentes: ex3menos1 });
t('volta que não estava gravada entra com número novo (6), as outras mantêm 1..3', l1d.inserir.map(l => l.numero).join() === '1,2,3,6');
// CONTROLE: volta que o painel ao vivo já gravou (mesmo início, 1 s de diferença) não se duplica
const aoVivo = [{ id: 'ao-vivo', numero: 7, inicio_at: iso(porRotulo['tarde-1'].inicioT + 1000), tempos_por_parcial: null }];
const l3b = linhasDeVoltas({ gravacao: res[2].gravacao, pacote: res[2].pacote, sessao, existentes: aoVivo });
t('CONTROLE: volta que o painel ao vivo já gravou não entra de novo (e não é apagada)', l3b.inserir.length === 0 && l3b.jaGravadas === 1 && l3b.apagar.length === 0);

// ── 6) pista sem cadastro e gravação incompleta ──
const outraPista = g2.linhas.map(r => (r.parte === 0 ? { ...r, sessao_meta: { ...r.sessao_meta, track_id: 'outra-pista' } } : r));
t('CONTROLE: pista sem cadastro não calcula (status pista-sem-cadastro)', processarGravacao('x', outraPista).status === 'pista-sem-cadastro');
t('CONTROLE: gravação incompleta não calcula (status incompleta)', processarGravacao('x', g2.linhas.slice(0, 10)).status === 'incompleta');
t('pista de Brasília = a das gravações', meta.trackId === PISTA_BRASILIA_ID);
t('dia em Brasília: 23h30 de Brasília (02h30 UTC do dia seguinte) é o mesmo dia', diaDe(Date.parse('2026-11-01T02:30:00Z')) === '2026-10-31');

// ── 7) função da nuvem: o pacote do cálculo é a MESMA conta, e não fica velho ──
const RAIZ = join(AQUI, '..');
const BUNDLE = join(RAIZ, 'supabase/functions/volta-sozinha/cerebro.bundle.mjs');
const cab = existsSync(BUNDLE) ? readFileSync(BUNDLE, 'utf8').split('\n').filter(l => l.startsWith('// fonte: ')) : [];
const carimbos = cab.map(l => /^\/\/ fonte: (\S+) sha256=([0-9a-f]{64})$/.exec(l)).filter(Boolean);
t('pacote da função existe e carimba as fontes (a casa da conta entre elas)', carimbos.length >= 2 && carimbos.length === cab.length
  && carimbos.some(m => m[1] === 'web/command-box/cerebro/volta-sozinha.js'), cab.length);
const velhas = carimbos.filter(([, p, h]) => !existsSync(join(RAIZ, p)) || createHash('sha256').update(readFileSync(join(RAIZ, p))).digest('hex') !== h).map(m => m[1]);
t('pacote da função em dia com as fontes (senão: node tools/gerar-bundle-volta-sozinha.mjs)', carimbos.length > 0 && velhas.length === 0, velhas.join(', '));
// CONTROLE da régua do carimbo: uma fonte com 1 byte a mais tem de dar outro sha
t('CONTROLE carimbo: fonte alterada muda o sha', carimbos.length > 0 && createHash('sha256').update(readFileSync(join(RAIZ, carimbos[0][1])) + ' ').digest('hex') !== carimbos[0][2]);
const VSB = (await import(BUNDLE)).default;
t('pacote da função dá o MESMO resultado da casa da conta nas 3 gravações', gravacoes.every((g, k) => JSON.stringify(VSB.processarGravacao(g.id, g.linhas)) === JSON.stringify(res[k])));

// ── 8) encanamento da função (orquestra.mjs) com banco simulado: caminho feliz e os infelizes ──
const { criarOrquestra } = await import(join(RAIZ, 'supabase/functions/volta-sozinha/orquestra.mjs'));
function bancoFalso({ meu = true, candidatas, falharPartes = false, pacotesDoDia = [] } = {}) {
  const chamadas = [], gravados = [];
  const f = async (url, init) => {
    const nome = url.split('/rpc/')[1], args = JSON.parse(init.body);
    chamadas.push(nome);
    if (init.headers.Authorization !== 'Bearer chave-servico') return new Response('sem chave', { status: 401 });
    let corpo;
    if (nome === 'volta_sozinha_pendentes') corpo = [{ gravacao: g2.id, partes: g2.linhas.length }];
    else if (nome === 'volta_sozinha_reivindicar') corpo = meu;
    else if (nome === 'volta_sozinha_partes') { if (falharPartes) return new Response('{"message":"tempo esgotado"}', { status: 500 }); corpo = g2.linhas; }
    else if (nome === 'volta_sozinha_contexto') corpo = { carro: { id: meta.carroId, time_id: TIME }, candidatas: candidatas ?? [sApp], voltas: [], pacotesDoDia };
    else if (nome === 'volta_sozinha_gravar') { gravados.push(args); corpo = { atualizadas: 0, inseridas: args.p_resultado.voltas.length, apagadas: 0 }; }
    else if (nome === 'volta_sozinha_falhou') { gravados.push({ falhou: args }); corpo = true; }
    else return new Response('rpc desconhecida ' + nome, { status: 404 });
    return new Response(JSON.stringify(corpo), { status: 200 });
  };
  return { f, chamadas, gravados };
}
{
  const b = bancoFalso();
  const r = await criarOrquestra({ rest: 'http://banco/rest/v1', chave: 'chave-servico', fetch: b.f }).processarPendentes();
  const gr = b.gravados[0] && b.gravados[0].p_resultado;
  t('função: pendente → reivindica → partes → contexto → grava (nessa ordem)', b.chamadas.join() === 'volta_sozinha_pendentes,volta_sozinha_reivindicar,volta_sozinha_partes,volta_sozinha_contexto,volta_sozinha_gravar', b.chamadas.join());
  t('função: grava 4 voltas na sessão do app, time REAL do carro, marcadas como desta gravação', gr && gr.status === 'pronta' && gr.sessao_app_id === 'sessao-app'
    && gr.voltas.length === 4 && gr.voltas.every(v => v.time_id === TIME && v.tempos_por_parcial.fonte === 'volta-sozinha' && v.tempos_por_parcial.gravacao === g2.id), gr && JSON.stringify({ s: gr.status, n: gr.voltas.length }));
  t('função: melhor e ideal da saída em ms (157,341 e a ideal da manhã)', gr && gr.melhor_ms === Math.round(N.melhor[2] * 1000) && gr.ideal_ms === Math.round(res[1].saida.idealS * 1000), gr && [gr.melhor_ms, gr.ideal_ms].join());
  t('função: resposta resume a gravação', r.pendentes === 1 && r.resultados[0].status === 'pronta' && r.resultados[0].voltas === 4, JSON.stringify(r).slice(0, 200));
}
{
  const b = bancoFalso({ pacotesDoDia: [res[2].pacote] });
  await criarOrquestra({ rest: 'http://banco/rest/v1', chave: 'chave-servico', fetch: b.f }).processarUma(g2.id);
  t('função: resumo do dia junta os pacotes já guardados do mesmo carro/dia (ideal do dia ' + N.ideal + ')', perto(b.gravados[0]?.p_resultado?.resumo_dia?.idealS, N.ideal, 0.002), b.gravados[0]?.p_resultado?.resumo_dia?.idealS);
}
{
  const b = bancoFalso({ meu: false });
  const r = await criarOrquestra({ rest: 'http://banco/rest/v1', chave: 'chave-servico', fetch: b.f }).processarUma(g2.id);
  t('CONTROLE função: gravação já com outra chamada = não baixa nem grava nada', r.status === 'ocupada' && b.chamadas.join() === 'volta_sozinha_reivindicar' && !b.gravados.length, b.chamadas.join());
}
{
  const b = bancoFalso({ candidatas: [] });
  await criarOrquestra({ rest: 'http://banco/rest/v1', chave: 'chave-servico', fetch: b.f }).processarUma(g2.id);
  const gr = b.gravados[0] && b.gravados[0].p_resultado;
  t('CONTROLE função: sem sessão do app = sem-sessao, calcula e guarda, NENHUMA volta', gr && gr.status === 'sem-sessao' && gr.voltas.length === 0 && gr.n_voltas === 4 && gr.sessao_app_id == null, gr && gr.status);
}
{
  const b = bancoFalso({ falharPartes: true });
  const r = await criarOrquestra({ rest: 'http://banco/rest/v1', chave: 'chave-servico', fetch: b.f }).processarUma(g2.id);
  t('CONTROLE função: banco falha no meio = status erro registrado (relógio tenta de novo), nada gravado', r.status === 'erro' && b.gravados.length === 1 && b.gravados[0].falhou
    && /tempo esgotado/.test(b.gravados[0].falhou.p_erro) && !b.chamadas.includes('volta_sozinha_gravar'), b.chamadas.join());
}
{
  const b = bancoFalso();
  const r = await criarOrquestra({ rest: 'http://banco/rest/v1', chave: 'chave-errada', fetch: b.f }).processarPendentes().catch(e => ({ erro: e.message }));
  t('CONTROLE função: sem a chave de serviço o banco recusa e a função não segue', /401/.test(r.erro || '') && b.chamadas.join() === 'volta_sozinha_pendentes', r.erro);
}

// ── 9) migration 0055: o que a função chama existe nela, e nada fica aberto ao público ──
const MIG = join(RAIZ, 'supabase/migrations/0055_volta_sozinha.sql');
const sql = existsSync(MIG) ? readFileSync(MIG, 'utf8') : '';
const usadas = [...new Set([...readFileSync(join(RAIZ, 'supabase/functions/volta-sozinha/orquestra.mjs'), 'utf8').matchAll(/rpc\('(\w+)'/g)].map(m => m[1]))];
t('migration 0055 cria cada função que a nuvem chama (' + usadas.length + ')', usadas.length >= 6 && usadas.every(n => new RegExp(`create or replace function public\\.${n}\\(`).test(sql)), usadas.join());
t('migration 0055: cada uma fecha para o público e abre só para a chave de serviço', usadas.every(n => new RegExp(`revoke all on function public\\.${n}\\([^)]*\\) from public, anon, authenticated`).test(sql) && new RegExp(`grant execute on function public\\.${n}\\([^)]*\\) to service_role`).test(sql)));
t('CONTROLE migration: o disparo do relógio NÃO fica com a chave de serviço nem com o público', /revoke all on function public\.volta_sozinha_disparar\(text\) from public, anon, authenticated, service_role/.test(sql) && !/grant execute on function public\.volta_sozinha_disparar/.test(sql));

console.log(`\nRESULTADO: ${ok}/${ok + fail} — ${fail ? 'REPROVADO' : 'APROVADO'}`);
process.exit(fail ? 1 : 0);
