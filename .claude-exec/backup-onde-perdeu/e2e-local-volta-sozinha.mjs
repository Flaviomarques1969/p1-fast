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
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { criarOrquestra } from '../supabase/functions/volta-sozinha/orquestra.mjs';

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
const voltasDaSessao = () => get(`voltas?sessao_id=eq.${SESSAO_APP}&select=id,numero,tempo_ms,valida,motivo_invalidacao,inicio_at,origem,time_id,tempos_por_parcial&order=numero`);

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

// ── 3) reprocessar não duplica nem renumera ──
const idsAntes = v1.map(v => v.id).join();
const r2 = await O.processarUma(G_MANHA, { forcar: true });
const v2 = await voltasDaSessao();
t('reprocessar a manhã (forçado): 4 atualizadas, 0 novas, 0 apagadas', r2.status === 'pronta' && r2.atualizadas === 4 && r2.inseridas === 0 && r2.apagadas === 0, JSON.stringify(r2));
t('depois do reprocesso: mesmas 5 voltas, mesmos ids, números 1..5', v2.length === 5 && v2.map(v => v.id).join() === idsAntes && v2.map(v => v.numero).join() === '1,2,3,4,5', JSON.stringify(v2.map(v => v.numero)));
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

console.log(`\nRESULTADO: ${ok}/${total} — ${ok === total ? 'APROVADO' : 'REPROVADO'}`);
process.exit(ok === total ? 0 : 1);
