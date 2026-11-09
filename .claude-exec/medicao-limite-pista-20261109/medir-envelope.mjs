import { readFileSync, readdirSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
const R = process.argv[2], NB = +(process.argv[3] || 200), KMIN = +(process.argv[4] || 3);
const { ladoNaPista, MAPA_U_POR_M, ESCAPE_MEIA_U } = await import(R + '/web/command-box/cerebro/cerebro-tv-blocos-gps.js');
const { geoParaCommandBox } = await import(R + '/web/cockpit/pista-brasilia-commandbox.js');
const { fracDe, COMPRIMENTO } = await import(R + '/web/command-box/pista-cb-polyline.js');
const PASTA = R + '/web/command-box/fixtures/volta-sozinha-2026-10-31';
const pts = [];
for (const n of readdirSync(PASTA).filter((n) => /^sessao-.*\.json\.gz$/.test(n)).sort()) {
  const j = JSON.parse(gunzipSync(readFileSync(PASTA + '/' + n)).toString());
  for (const a of Object.values(j).flatMap((p) => p.amostras || [])) {
    if (a.Tipo !== 'gps' || !a.Dados || a.Dados.fix < 3 || !(a.Dados.kmh > KMIN)) continue;
    const { x, y } = geoParaCommandBox(a.Dados.lat, a.Dados.lon); const u = ladoNaPista(x, y);
    if (u == null || Math.abs(u) > ESCAPE_MEIA_U) continue;
    pts.push({ m: u / MAPA_U_POR_M, f: fracDe(x, y), kmh: a.Dados.kmh });
  }
}
console.log('volta do mapa =', (COMPRIMENTO / MAPA_U_POR_M).toFixed(0), 'm; casa =', (COMPRIMENTO / MAPA_U_POR_M / NB).toFixed(1), 'm; pontos', pts.length, 'km/h >', KMIN);
const casas = Array.from({ length: NB }, () => []);
for (const p of pts) casas[Math.min(NB - 1, Math.floor(p.f * NB))].push(p.m);
const q = (s, p) => s[Math.floor(p * (s.length - 1))];
const larg = [], desloc = [], resid = [];
casas.forEach((v, i) => { if (v.length < 20) return; const s = [...v].sort((a, b) => a - b);
  const lo = q(s, .01), hi = q(s, .99); larg.push({ i, w: hi - lo, lo, hi, n: v.length, c: (lo + hi) / 2 }); desloc.push((lo + hi) / 2);
  for (const m of v) resid.push(Math.abs(m - (lo + hi) / 2)); });
const ws = larg.map((l) => l.w).sort((a, b) => a - b), ds = desloc.map(Math.abs).sort((a, b) => a - b), rs = resid.sort((a, b) => a - b);
console.log('LARGURA usada por casa (p1..p99): p50', q(ws, .5).toFixed(1), 'p90', q(ws, .9).toFixed(1), 'max', ws.at(-1).toFixed(1), 'm');
console.log('MEIO do que o carro usou × linha do mapa: |desvio| p50', q(ds, .5).toFixed(1), 'p90', q(ds, .9).toFixed(1), 'max', ds.at(-1).toFixed(1), 'm');
console.log('lado medido do MEIO real: p50', q(rs, .5).toFixed(1), 'p99', q(rs, .99).toFixed(1), 'p99.9', q(rs, .999).toFixed(1), 'max', rs.at(-1).toFixed(1), 'm; > 6 m:', rs.filter((r) => r > 6).length, 'de', rs.length);
console.log('casas mais largas:'); larg.sort((a, b) => b.w - a.w).slice(0, 12).forEach((l) => console.log(`  casa ${l.i} (${(l.i / NB * 100).toFixed(1)}%) n ${l.n} de ${l.lo.toFixed(1)} a ${l.hi.toFixed(1)} = ${l.w.toFixed(1)} m`));
