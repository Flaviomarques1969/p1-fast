import { readFileSync, readdirSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
const R = process.argv[2];
const { ladoNaPista, MAPA_U_POR_M, ESCAPE_MEIA_U } = await import(R + '/web/command-box/cerebro/cerebro-tv-blocos-gps.js');
const { geoParaCommandBox } = await import(R + '/web/cockpit/pista-brasilia-commandbox.js');
const { fracDe } = await import(R + '/web/command-box/pista-cb-polyline.js');
const PASTA = R + '/web/command-box/fixtures/volta-sozinha-2026-10-31';
for (const n of readdirSync(PASTA).filter((n) => /^sessao-.*\.json\.gz$/.test(n)).sort()) {
  const j = JSON.parse(gunzipSync(readFileSync(PASTA + '/' + n)).toString());
  const am = Object.values(j).flatMap((p) => p.amostras || []).filter((a) => a.Tipo === 'gps' && a.Dados && a.Dados.fix >= 3).sort((a, b) => a.Seq - b.Seq);
  let v = null, fAnt = null; const voltas = [];
  for (const a of am) {
    const { x, y } = geoParaCommandBox(a.Dados.lat, a.Dados.lon); const u = ladoNaPista(x, y); const f = fracDe(x, y);
    if (fAnt != null && fAnt > 0.9 && f < 0.1 && a.Dados.kmh > 30) v = null;
    if (!v) { v = { pts: [] }; voltas.push(v); }
    fAnt = f; v.pts.push({ m: u == null ? null : u / MAPA_U_POR_M, f, kmh: a.Dados.kmh, hacc: a.Dados.hacc });
  }
  voltas.forEach((v, k) => {
    const nd = v.pts.filter((p) => p.kmh > 3 && p.m != null);
    const fora = nd.filter((p) => Math.abs(p.m) > 6), box = nd.filter((p) => Math.abs(p.m) > 23.7);
    const abs = nd.map((p) => Math.abs(p.m)).sort((a, b) => a - b);
    const cob = new Set(nd.filter((p) => Math.abs(p.m) <= 23.7).map((p) => Math.floor(p.f * 100))).size;
    const kmin = Math.min(...nd.map((p) => p.kmh)); const hacc = nd.map((p) => p.hacc).filter((h) => h != null).sort((a, b) => a - b);
    // onde ficam os pontos > 6 m (faixas de 5% da volta)
    const onde = {}; for (const p of fora) { const c = Math.floor(p.f * 20) * 5; onde[c] = (onde[c] || 0) + 1; }
    console.log(`${n.slice(18, 26)} v${k} pts ${nd.length} cobre ${cob}% km/h min ${kmin.toFixed(0)} | |lado| p50 ${abs[Math.floor(abs.length / 2)]?.toFixed(1)} p99 ${abs[Math.floor(abs.length * .99)]?.toFixed(1)} | >6m ${fora.length} (${(100 * fora.length / nd.length).toFixed(0)}%) >23,7m(box) ${box.length} | hAcc p50 ${hacc[Math.floor(hacc.length / 2)]?.toFixed(1)} m | onde>6m: ${Object.entries(onde).map(([c, q]) => c + '%:' + q).join(' ')}`);
  });
}
