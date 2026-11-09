import { readFileSync, readdirSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
const R = process.argv[2], NB = 200;
const { ladoNaPista, MAPA_U_POR_M, ESCAPE_MEIA_U } = await import(R + '/web/command-box/cerebro/cerebro-tv-blocos-gps.js');
const { geoParaCommandBox } = await import(R + '/web/cockpit/pista-brasilia-commandbox.js');
const { fracDe } = await import(R + '/web/command-box/pista-cb-polyline.js');
const PASTA = R + '/web/command-box/fixtures/volta-sozinha-2026-10-31';
const voltas = [];   // cada volta: casas -> média do lado; corta quando a fração volta de >0,9 para <0,1
for (const n of readdirSync(PASTA).filter((n) => /^sessao-.*\.json\.gz$/.test(n)).sort()) {
  const j = JSON.parse(gunzipSync(readFileSync(PASTA + '/' + n)).toString());
  const am = Object.values(j).flatMap((p) => p.amostras || []).filter((a) => a.Tipo === 'gps' && a.Dados && a.Dados.fix >= 3).sort((a, b) => a.Seq - b.Seq);
  let v = null, fAnt = null;
  for (const a of am) {
    if (!(a.Dados.kmh > 60)) continue;
    const { x, y } = geoParaCommandBox(a.Dados.lat, a.Dados.lon); const u = ladoNaPista(x, y);
    if (u == null || Math.abs(u) > ESCAPE_MEIA_U) continue;
    const f = fracDe(x, y);
    if (!v || (fAnt > 0.9 && f < 0.1)) { v = { s: n.slice(18, 26), casas: Array.from({ length: NB }, () => []), hacc: [] }; voltas.push(v); }
    fAnt = f; v.casas[Math.min(NB - 1, Math.floor(f * NB))].push(u / MAPA_U_POR_M); v.hacc.push(a.Dados.hAcc ?? a.Dados.hacc ?? null);
  }
}
const med = (a) => { const s = [...a].sort((x, y) => x - y); return s[Math.floor(s.length / 2)]; };
const cheias = voltas.filter((v) => v.casas.filter((c) => c.length).length > NB * 0.9);
console.log('voltas', voltas.length, 'voltas cheias (>90% das casas)', cheias.length, cheias.map((v) => v.s).join(' '));
const chaves = Object.keys(JSON.parse(gunzipSync(readFileSync(PASTA + '/' + readdirSync(PASTA).find((n) => n.endsWith('.gz')))).toString())).slice(0, 1);
// por casa: média de cada volta; espalhamento entre voltas da MESMA sessão e entre sessões
const porSessao = {};
for (const v of cheias) (porSessao[v.s] ||= []).push(v);
const sessoes = Object.keys(porSessao);
let dentro = [], entre = [];
for (let i = 0; i < NB; i++) {
  const meiosSessao = [];
  for (const s of sessoes) {
    const ms = porSessao[s].map((v) => v.casas[i].length ? v.casas[i].reduce((a, b) => a + b, 0) / v.casas[i].length : null).filter((x) => x != null);
    if (ms.length >= 2) { const md = med(ms); for (const m of ms) dentro.push(Math.abs(m - md)); meiosSessao.push(md); }
  }
  if (meiosSessao.length >= 2) entre.push(Math.max(...meiosSessao) - Math.min(...meiosSessao));
}
const q = (a, p) => { const s = [...a].sort((x, y) => x - y); return s[Math.floor(p * (s.length - 1))].toFixed(1); };
console.log('volta × mediana da MESMA sessão, |dif| m: p50', q(dentro, .5), 'p90', q(dentro, .9), 'p99', q(dentro, .99));
console.log('ENTRE sessões (maior − menor mediana na mesma casa) m: p50', q(entre, .5), 'p90', q(entre, .9), 'max', q(entre, 1));
for (const s of sessoes) console.log('  sessão', s, 'voltas cheias', porSessao[s].length);
