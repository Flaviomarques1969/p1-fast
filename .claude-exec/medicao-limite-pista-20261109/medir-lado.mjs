import { readFileSync, readdirSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
const R = process.argv[2];
const { ladoNaPista, MAPA_U_POR_M, ESCAPE_MEIA_U, PISTA_LARGURA_M } = await import(R + '/web/command-box/cerebro/cerebro-tv-blocos-gps.js');
const { geoParaCommandBox } = await import(R + '/web/cockpit/pista-brasilia-commandbox.js');
const { fracDe } = await import(R + '/web/command-box/pista-cb-polyline.js');
const PASTA = R + '/web/command-box/fixtures/volta-sozinha-2026-10-31';
const todos = [];
for (const n of readdirSync(PASTA).filter((n) => /^sessao-.*\.json\.gz$/.test(n)).sort()) {
  const j = JSON.parse(gunzipSync(readFileSync(PASTA + '/' + n)).toString());
  const pts = Object.values(j).flatMap((p) => p.amostras || []).filter((a) => a.Tipo === 'gps' && a.Dados && a.Dados.fix >= 3);
  let tot = 0, dentro = 0, foraEsc = 0; const ms = [];
  for (const a of pts) {
    if (!(a.Dados.kmh > 3)) continue; tot++;
    const { x, y } = geoParaCommandBox(a.Dados.lat, a.Dados.lon);
    const u = ladoNaPista(x, y);
    if (u == null || Math.abs(u) > ESCAPE_MEIA_U) { foraEsc++; continue; }
    dentro++; const m = u / MAPA_U_POR_M; ms.push(m); todos.push({ m, f: fracDe(x, y), kmh: a.Dados.kmh, s: n.slice(17, 25) });
  }
  const abs = ms.map(Math.abs).sort((a, b) => a - b), q = (p) => abs[Math.floor(p * (abs.length - 1))];
  console.log(n.slice(7, 26), 'andando', tot, 'na pista do mapa', dentro, 'fora do escape (box)', foraEsc,
    '| |lado| m: p50', q(.5).toFixed(1), 'p95', q(.95).toFixed(1), 'p99', q(.99).toFixed(1), 'max', q(1).toFixed(1),
    '| > 6 m:', abs.filter((v) => v > PISTA_LARGURA_M / 2).length, `(${(100 * abs.filter((v) => v > 6).length / abs.length).toFixed(0)}%)`);
}
const abs = todos.map((t) => Math.abs(t.m)).sort((a, b) => a - b), q = (p) => abs[Math.floor(p * (abs.length - 1))];
console.log('TUDO n', abs.length, 'p50', q(.5).toFixed(1), 'p90', q(.9).toFixed(1), 'p95', q(.95).toFixed(1), 'p99', q(.99).toFixed(1), 'p99.9', q(.999).toFixed(1), 'max', q(1).toFixed(1));
console.log('esq (neg) min', Math.min(...todos.map((t) => t.m)).toFixed(1), 'dir max', Math.max(...todos.map((t) => t.m)).toFixed(1), 'media', (todos.reduce((s, t) => s + t.m, 0) / todos.length).toFixed(2));
// por 5% da volta
const casas = {};
for (const t of todos) { const c = Math.floor(t.f * 20); (casas[c] ||= []).push(t.m); }
for (const c of Object.keys(casas).sort((a, b) => a - b)) { const v = casas[c]; const mn = Math.min(...v), mx = Math.max(...v);
  console.log(`  ${String(c * 5).padStart(3)}–${c * 5 + 5}%  n ${String(v.length).padStart(5)}  min ${mn.toFixed(1).padStart(6)}  max ${mx.toFixed(1).padStart(6)}  media ${(v.reduce((s, x) => s + x, 0) / v.length).toFixed(1).padStart(5)}`); }
console.log('MAPA_U_POR_M', MAPA_U_POR_M.toFixed(4), 'ESCAPE_MEIA_U', ESCAPE_MEIA_U, '=', (ESCAPE_MEIA_U / MAPA_U_POR_M).toFixed(1), 'm');
