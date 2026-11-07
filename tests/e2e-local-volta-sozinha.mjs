// e2e-local-volta-sozinha.mjs — PROVA DE PONTA A PONTA da volta sozinha (mig 0055 + supabase/functions/volta-sozinha)
// contra um Postgres + PostgREST LOCAIS (montados por tools/prova-local-volta-sozinha.sh). NUNCA aponta para o ar:
// recusa qualquer endereço que não seja desta máquina / da rede docker da prova.
//
// Régua da FONTE: o esperado sai de web/command-box/fixtures/volta-sozinha-2026-10-31/numeros.json (análise de 31/10)
// — os mesmos números que a página da volta mostrou; nada digitado aqui além dos ids da sessão do app copiada do ar.
//
// Uso: VS_REST=http://127.0.0.1:3055 VS_CHAVE=<jwt service_role local> node tests/e2e-local-volta-sozinha.mjs
//      (banco no ponto de partida: 3 gravações de 31/10 carregadas, tabela volta_sozinha vazia, sessão sem voltas)
import { readFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { criarOrquestra } from '../supabase/functions/volta-sozinha/orquestra.mjs';
import VS_DO_PACOTE from '../supabase/functions/volta-sozinha/cerebro.bundle.mjs';   // versão carimbada = a do pacote servido

const RAIZ = join(dirname(fileURLToPath(import.meta.url)), '..');
const N = JSON.parse(readFileSync(join(RAIZ, 'web/command-box/fixtures/volta-sozinha-2026-10-31/numeros.json'), 'utf8'));
const SESSAO_APP = '462866a8-d6c3-47b5-982d-dc6212fc9908';
const TIME_REAL = 'c027a716-dc05-4d3c-9b8f-59f288d5e12c';
const [G_CURTA, G_MANHA, G_TARDE] = N.sessoes.map(s => s[0]);

const base = process.env.VS_REST || '';
const chave = process.env.VS_CHAVE || '';
let host = '';
try { host = new URL(base).hostname; } catch { /* vazio */ }
if (!/^(127\.0\.0\.1|localhost|vs-[a-z-]+)$/.test(host) || !chave) {
  console.log(`  FAIL recusado: VS_REST tem de ser local (127.0.0.1 / localhost / vs-*) e VS_CHAVE preenchida (veio "${base}")`);
  console.log('\nRESULTADO: 0/1 — REPROVADO');
  process.exit(1);
}

let ok = 0, total = 0;
const t = (nome, cond, extra = '') => { total++; if (cond) ok++; console.log(`  ${cond ? 'ok  ' : 'FAIL'} ${nome}${cond ? '' : ' ' + extra}`); };
const H = { apikey: chave, Authorization: `Bearer ${chave}`, 'Content-Type': 'application/json' };
const get = async caminho => { const r = await fetch(`${base}/${caminho}`, { headers: H }); if (!r.ok) throw new Error(`${caminho} ${r.status} ${await r.text()}`); return r.json(); };
const horaBR = iso => new Date(Date.parse(iso) - 3 * 3600e3).toISOString().slice(11, 19);
const voltasDaSessao = () => get(`voltas?sessao_id=eq.${SESSAO_APP}&select=id,numero,tempo_ms,valida,motivo_invalidacao,inicio_at,origem,time_id,tempos_por_parcial,updated_at&order=numero`);
// ONDE PERDEU (mig 0056 + volta-sozinha/2) — régua da fonte: numeros.json (perdasDaMelhor e tardeMenosMelhorPorTrecho)
const top3 = l => l.filter(p => p[1] > 0).sort((a, b) => b[1] - a[1]).slice(0, 3);
const reguaMelhor = top3(N.perdasDaMelhor);
const reguaTarde = top3(N.tardeMenosMelhorPorTrecho.map(([nome, d]) => [nome, Math.round((d + N.perdasDaMelhor.find(p => p[0] === nome)[1]) * 1000) / 1000]));
const confere = (perdas, regua) => Array.isArray(perdas) && perdas.length === regua.length && regua.every(([nome, dif], i) => perdas[i].nome === nome && Math.abs(perdas[i].difS - dif) < 0.0025);
const iMelhor = N.voltas.findIndex(v => v[0] === N.melhor[0]), iTarde = N.voltas.findIndex(v => v[0] === 'tarde-1'), iBox = N.voltas.findIndex(v => v[5]);
function conferirOndePerdeu(v, prefixo) {
  t(`${prefixo}: as 5 voltas levam a ideal da SESSÃO ${N.ideal} s (as da manhã reescritas quando a tarde chegou)`, v.length === 5
    && v.every(x => Math.abs((x.tempos_por_parcial?.sessaoResumo?.idealS ?? 0) - N.ideal) < 0.0005 && x.tempos_por_parcial.sessaoResumo.versao === VS_DO_PACOTE.VERSAO && VS_DO_PACOTE.VERSAO === 'volta-sozinha/4'),
    JSON.stringify(v.map(x => x.tempos_por_parcial?.sessaoResumo?.idealS)));
  t(`${prefixo}: melhor volta (${N.melhor[0]}) = onde perdeu da análise, marcada melhor`, v[iMelhor]?.tempos_por_parcial?.ondePerdeu?.melhor === true
    && confere(v[iMelhor].tempos_por_parcial.ondePerdeu.perdas, reguaMelhor), JSON.stringify(v[iMelhor]?.tempos_por_parcial?.ondePerdeu));
  t(`${prefixo}: volta da tarde = (tarde − melhor) + (melhor − melhor trecho) da análise`, confere(v[iTarde]?.tempos_por_parcial?.ondePerdeu?.perdas, reguaTarde),
    JSON.stringify(v[iTarde]?.tempos_por_parcial?.ondePerdeu));
  t(`${prefixo}: CONTROLE volta do box sem onde perdeu`, !!(v[iBox] && v[iBox].tempos_por_parcial.ondePerdeu === null && v[iBox].tempos_por_parcial.sessaoResumo));
}

const O = criarOrquestra({ rest: base, chave });

// ── MODO RELÓGIO (VS_MODO=relogio): ninguém chamou a orquestra; o pg_cron local + pg_net + a função servida pelo
// edge-runtime já processaram. Aqui só se confere o banco, com a mesma régua. ──
if (process.env.VS_MODO === 'relogio') {
  const tab = await get('volta_sozinha?select=gravacao,status,sessao_app_id,time_id,resumo_dia,melhor_ms&order=gravacao');
  const v = await voltasDaSessao();
  const fila = await O.rpc('volta_sozinha_pendentes', { p_limite: 10 });
  t('relógio: as 3 gravações prontas na sessão do app, time real', tab.length === 3 && tab.every(l => l.status === 'pronta' && l.sessao_app_id === SESSAO_APP && l.time_id === TIME_REAL), JSON.stringify(tab.map(l => [l.gravacao, l.status])));
  t('relógio: fila vazia', fila.length === 0);
  t('relógio: 5 voltas, números 1..5, tempos = análise', v.length === 5 && v.map(x => x.numero).join() === '1,2,3,4,5' && v.map(x => x.tempo_ms).join() === N.voltas.map(x => Math.round(x[2] * 1000)).join(), JSON.stringify(v.map(x => [x.numero, x.tempo_ms])));
  t(`relógio: melhor da manhã ${N.melhor[2]} s e ideal do dia ${N.ideal} s`, tab.find(l => l.gravacao === G_MANHA)?.melhor_ms === Math.round(N.melhor[2] * 1000)
    && Math.abs((tab.find(l => l.gravacao === G_TARDE)?.resumo_dia?.idealS ?? 0) - N.ideal) < 0.0005);
  conferirOndePerdeu(v, 'relógio');
  console.log(`\nRESULTADO: ${ok}/${total} — ${ok === total ? 'APROVADO' : 'REPROVADO'}`);
  process.exit(ok === total ? 0 : 1);
}

// ── 0) ponto de partida ──
const pend0 = await O.rpc('volta_sozinha_pendentes', { p_limite: 10 });
const tab0 = await get('volta_sozinha?select=gravacao');
const v0 = await voltasDaSessao();
if (pend0.length !== 3 || tab0.length !== 0 || v0.length !== 0) {
  t('banco local no ponto de partida (3 pendentes, tabela vazia, sessão sem voltas)', false, `pendentes ${pend0.length}, tabela ${tab0.length}, voltas ${v0.length}`);
  console.log(`\nRESULTADO: ${ok}/${total} — REPROVADO`); process.exit(1);
}
t('ponto de partida: 3 gravações pendentes, na ordem da hora', pend0.map(p => p.gravacao).join() === [G_CURTA, G_MANHA, G_TARDE].join());

// ── 1) o relógio processa as pendentes (o que a função da nuvem faz a cada chamada) ──
const r1 = await O.processarPendentes({ limite: 10 });
const porG = Object.fromEntries(r1.resultados.map(r => [r.gravacao, r]));
t('processou as 3, todas prontas na sessão do app', r1.resultados.length === 3 && r1.resultados.every(r => r.status === 'pronta' && r.sessao === SESSAO_APP), JSON.stringify(r1.resultados.map(r => [r.gravacao, r.status, r.erro])));
t('CONTROLE: gravação curta das 11h11 (sem volta fechada) = 0 voltas', porG[G_CURTA]?.voltas === 0 && porG[G_CURTA]?.inseridas === 0);
t('manhã = 4 voltas inseridas; tarde = 1', porG[G_MANHA]?.inseridas === 4 && porG[G_TARDE]?.inseridas === 1);
t(`melhor da manhã = ${N.melhor[2]} s (análise)`, porG[G_MANHA]?.melhorMs === Math.round(N.melhor[2] * 1000), String(porG[G_MANHA]?.melhorMs));
t(`ideal do dia (depois da tarde) = ${N.ideal} s (análise)`, Math.abs((porG[G_TARDE]?.idealDiaS ?? 0) - N.ideal) < 0.0005, String(porG[G_TARDE]?.idealDiaS));
const pend1 = await O.rpc('volta_sozinha_pendentes', { p_limite: 10 });
t('fila vazia depois de processar (o relógio não chama mais nada)', pend1.length === 0, JSON.stringify(pend1));

// ── 2) o que ficou gravado no banco ──
const v1 = await voltasDaSessao();
t('sessão do app tem 5 voltas, números 1..5', v1.length === 5 && v1.map(v => v.numero).join() === '1,2,3,4,5', JSON.stringify(v1.map(v => v.numero)));
t('tempo de cada volta = análise (ms)', v1.map(v => v.tempo_ms).join() === N.voltas.map(v => Math.round(v[2] * 1000)).join(), JSON.stringify(v1.map(v => v.tempo_ms)));
t('hora de início de cada volta = análise (Brasília)', v1.map(v => horaBR(v.inicio_at)).join() === N.voltas.map(v => v[1]).join(), JSON.stringify(v1.map(v => horaBR(v.inicio_at))));
const box = N.voltas.map(v => v[5]);
t('volta do box = inválida "entrou no box"; as outras valem', v1.every((v, i) => v.valida === !box[i]) && v1[box.indexOf(true)].motivo_invalidacao === 'entrou no box');
t('voltas no time REAL do carro (não no padrão do envio), origem painel-ao-vivo, marcadas volta-sozinha', v1.every(v => v.time_id === TIME_REAL && v.origem === 'painel-ao-vivo' && v.tempos_por_parcial?.fonte === 'volta-sozinha'));
const tab1 = await get('volta_sozinha?select=gravacao,status,sessao_app_id,n_voltas,n_voltas_gravadas,melhor_ms,ideal_ms,resumo_dia,time_id&order=gravacao');
t('tabela de controle: 3 linhas prontas, sessão do app, time real', tab1.length === 3 && tab1.every(l => l.status === 'pronta' && l.sessao_app_id === SESSAO_APP && l.time_id === TIME_REAL));
t(`resumo do dia gravado na tarde: ideal ${N.ideal} s, melhor ${N.melhor[2]} s`, (() => { const rd = tab1.find(l => l.gravacao === G_TARDE)?.resumo_dia; return rd && Math.abs(rd.idealS - N.ideal) < 0.0005 && Math.abs(rd.melhor?.tempoS - N.melhor[2]) < 0.0005; })());
conferirOndePerdeu(v1, 'onde perdeu');
t('a tarde reescreveu as 4 voltas da manhã; a manhã não tinha o que reescrever (a curta não tem volta)', porG[G_TARDE]?.reescritas === 4 && porG[G_MANHA]?.reescritas === 0,
  JSON.stringify([porG[G_MANHA]?.reescritas, porG[G_TARDE]?.reescritas]));

// ── 3) reprocessar não duplica nem renumera ──
const idsAntes = v1.map(v => v.id).join();
const r2 = await O.processarUma(G_MANHA, { forcar: true });
const v2 = await voltasDaSessao();
t('reprocessar a manhã (forçado): 4 atualizadas, 0 novas, 0 apagadas', r2.status === 'pronta' && r2.atualizadas === 4 && r2.inseridas === 0 && r2.apagadas === 0, JSON.stringify(r2));
t('depois do reprocesso: mesmas 5 voltas, mesmos ids, números 1..5', v2.length === 5 && v2.map(v => v.id).join() === idsAntes && v2.map(v => v.numero).join() === '1,2,3,4,5', JSON.stringify(v2.map(v => v.numero)));
t('CONTROLE: reprocessar sem mudança não reescreve a volta da tarde (não acorda o celular à toa)', r2.reescritas === 0 && v2[iTarde].updated_at === v1[iTarde].updated_at,
  JSON.stringify([r2.reescritas, v1[iTarde].updated_at, v2[iTarde].updated_at]));
conferirOndePerdeu(v2, 'depois do reprocesso');
// CONTROLE no banco: reescrita fora da regra = erro e NADA gravado (nem as voltas da própria gravação)
const casos = [
  ['mudando o n da volta', () => [{ id: v2[iMelhor].id, tempos_por_parcial: { ...v2[iMelhor].tempos_por_parcial, n: 99 } }]],
  ['apontando para outra gravação', () => [{ id: v2[iMelhor].id, tempos_por_parcial: { ...v2[iMelhor].tempos_por_parcial, gravacao: 'outra' } }]],
  ['de volta da PRÓPRIA gravação (essas vão por voltas, não por reescrever)', () => [{ id: v2[iTarde].id, tempos_por_parcial: v2[iTarde].tempos_por_parcial }]],
];
for (const [rotulo, reescrever] of casos) {
  await O.rpc('volta_sozinha_reivindicar', { p_gravacao: G_TARDE, p_forcar: true });
  let erro = '';
  try {
    await O.rpc('volta_sozinha_gravar', { p_gravacao: G_TARDE, p_resultado: { status: 'pronta', sessao_app_id: SESSAO_APP, voltas: [], reescrever: reescrever() } });
  } catch (e) { erro = String(e.message); }
  const vx = await voltasDaSessao();
  t(`CONTROLE banco: reescrita ${rotulo} = recusada, nada gravado (5 voltas iguais)`, /a reescrever fora da sess/.test(erro) && vx.length === 5
    && JSON.stringify(vx.map(x => [x.id, x.tempos_por_parcial])) === JSON.stringify(v2.map(x => [x.id, x.tempos_por_parcial])), erro.slice(0, 160));
}
const rVolta = await O.processarUma(G_TARDE, { forcar: true });
const vFim = await voltasDaSessao();
t('depois dos controles: a tarde reprocessada volta a ficar pronta, 5 voltas, mesmos ids', rVolta.status === 'pronta' && vFim.map(v => v.id).join() === idsAntes, JSON.stringify(rVolta).slice(0, 200));
const r3 = await O.processarUma(G_TARDE);
t('CONTROLE: sem forçar, gravação já pronta não é reprocessada (ocupada)', r3.status === 'ocupada');

// ── 4) duas chamadas ao mesmo tempo na mesma gravação ──
const [ca, cb] = await Promise.all([O.processarUma(G_TARDE, { forcar: true }), O.processarUma(G_TARDE, { forcar: true })]);
const v3 = await voltasDaSessao();
const tab3 = await get(`volta_sozinha?gravacao=eq.${G_TARDE}&select=status`);
t('duas chamadas juntas: pelo menos uma grava, nenhuma duplica (5 voltas), linha segue pronta',
  [ca, cb].some(r => r.status === 'pronta') && v3.length === 5 && v3.map(v => v.numero).join() === '1,2,3,4,5' && tab3[0]?.status === 'pronta',
  JSON.stringify([ca.status, cb.status, ca.erro, cb.erro, v3.length, tab3]));

// ── 5) CONTROLE: gravação incompleta não entra na fila ──
const GI = 'prova-local-incompleta';
const ins = await fetch(`${base}/sessao_dumps`, { method: 'POST', headers: { ...H, Prefer: 'return=minimal' },
  body: JSON.stringify([{ sessao_id: GI, parte: 0, total: 3, sessao_meta: { carro_id: '641a81e7-3192-4e68-8183-b8401f105574' }, amostras: null },
    { sessao_id: GI, parte: 1, total: 3, sessao_meta: null, amostras: [] }]) });   // a API pede os mesmos campos em todas as linhas
const pend5 = await O.rpc('volta_sozinha_pendentes', { p_limite: 10 });
t('CONTROLE: gravação com 2 de 3 partes NÃO entra na fila', ins.ok && !pend5.some(p => p.gravacao === GI), `insert ${ins.status}; fila ${JSON.stringify(pend5)}`);
await fetch(`${base}/sessao_dumps?sessao_id=eq.${GI}`, { method: 'DELETE', headers: H });

// ── 6) item 3 (mig 0057): notebook 5 d 4 h atrás, gravação COM o quadro do GPS (como chegou da pista em 05/11) ──
// Cópia da manhã com TWall e meta 5 d 4 h atrás; o quadro (RawHex) traz a hora do GPS. As 3 de cima entram SEM o quadro
// (régua de 31/10, relógio do notebook — tools/carregar-prova-local-volta-sozinha.mjs). Esperado: o BANCO casa a cópia
// com a sessão do app de 31/10 e o dia 31/10, e as 4 voltas caem na hora das que já estão na sessão (± 2 s, nenhuma nova).
const GA = 'prova-local-relogio-atras';
const ATRAS = (5 * 24 + 4) * 3600e3;
const bruta = JSON.parse(gunzipSync(readFileSync(join(RAIZ, 'web/command-box/fixtures/volta-sozinha-2026-10-31', `${G_MANHA}.json.gz`))).toString('utf8'));
const atrasada = bruta.map(r => {
  if (r.parte === 0 && r.sessao_meta) { const m = { ...r.sessao_meta }; for (const k of ['t_ini_wall', 't_fim_wall', 'started_at']) if (typeof m[k] === 'number') m[k] -= ATRAS; return { ...r, sessao_meta: m }; }
  return Array.isArray(r.amostras) ? { ...r, amostras: r.amostras.map(a => (a && typeof a.TWall === 'number' ? { ...a, TWall: a.TWall - ATRAS } : a)) } : r;
});
let insA = '';
for (const p of atrasada) {
  const r = await fetch(`${base}/sessao_dumps`, { method: 'POST', headers: { ...H, Prefer: 'return=minimal' }, body: JSON.stringify({ sessao_id: GA, parte: p.parte, total: p.total,
    origem: 'prova-local', envio: 'prova-local', sessao_meta: p.sessao_meta ?? null, amostras: p.amostras ?? null }) });
  if (!r.ok) { insA = `parte ${p.parte}: ${r.status} ${(await r.text()).slice(0, 160)}`; break; }
}
const VSB = (await import('../supabase/functions/volta-sozinha/cerebro.bundle.mjs')).default;
const contaA = VSB.processarGravacao(GA, atrasada);
const diaSP = ms => new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Sao_Paulo' }).format(new Date(ms));
t('cópia 5 d 4 h atrás carregada COM o quadro do GPS; meta do notebook em 26/10, conta na hora do GPS em 31/10', !insA
  && atrasada.some(r => Array.isArray(r.amostras) && r.amostras.some(a => a && typeof a.RawHex === 'string'))
  && diaSP(atrasada.find(r => r.parte === 0).sessao_meta.t_ini_wall) === '2026-10-26' && contaA.status === 'pronta' && contaA.dia === '2026-10-31' && contaA.relogio === 'gps',
  insA || JSON.stringify([contaA.status, contaA.dia, contaA.relogio]));
const ctxMeta = await O.rpc('volta_sozinha_contexto', { p_gravacao: GA });
const ctxGps = await O.rpc('volta_sozinha_contexto', { p_gravacao: GA, p_inicio_ms: contaA.inicioMs });
t('CONTROLE banco: contexto SEM o início do GPS (meta do notebook, regra da 0056) = nenhuma sessão candidata e nenhum pacote do dia',
  ctxMeta && ctxMeta.candidatas.length === 0 && ctxMeta.pacotesDoDia.length === 0, JSON.stringify([ctxMeta?.candidatas?.length, ctxMeta?.pacotesDoDia?.length]));
t('banco: contexto COM o início do GPS = a sessão do app de 31/10 e os pacotes das 3 gravações de 31/10',
  ctxGps && ctxGps.candidatas.some(c => c.id === SESSAO_APP) && ctxGps.pacotesDoDia.length === 3, JSON.stringify([ctxGps?.candidatas?.map(c => c.id), ctxGps?.pacotesDoDia?.length]));
const rA = await O.processarUma(GA);
const linhaA = (await get(`volta_sozinha?gravacao=eq.${GA}&select=status,sessao_app_id,dia,inicio_at,time_id`))[0];
const linhaM = (await get(`volta_sozinha?gravacao=eq.${G_MANHA}&select=inicio_at`))[0];
t('notebook 5 d 4 h atrás: pronta na sessão do app de 31/10, time real, dia 31/10, início = o da manhã (± 2 s)', rA.status === 'pronta' && rA.sessao === SESSAO_APP
  && linhaA?.dia === '2026-10-31' && linhaA?.time_id === TIME_REAL && Math.abs(Date.parse(linhaA?.inicio_at) - Date.parse(linhaM?.inicio_at)) < 2000,
  JSON.stringify([rA.status, rA.erro, linhaA, linhaM]).slice(0, 300));
const vA = await voltasDaSessao();
t('as 4 voltas da cópia caem na hora das que já estão na sessão: reconhecidas, nenhuma nova (5 voltas na sessão)', rA.jaGravadasAoVivo === 4 && rA.inseridas === 0 && vA.length === 5,
  JSON.stringify([rA.jaGravadasAoVivo, rA.inseridas, vA.length]));
await fetch(`${base}/sessao_dumps?sessao_id=eq.${GA}`, { method: 'DELETE', headers: H });
const sobraA = await get(`sessao_dumps?sessao_id=eq.${GA}&select=parte`);
t('cópia apagada no fim (a etapa do relógio espera só as 3 gravações)', sobraA.length === 0, String(sobraA.length));

console.log(`\nRESULTADO: ${ok}/${total} — ${ok === total ? 'APROVADO' : 'REPROVADO'}`);
process.exit(ok === total ? 0 : 1);
