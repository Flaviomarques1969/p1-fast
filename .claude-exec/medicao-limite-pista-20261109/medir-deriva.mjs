// Para cada volta: acha o deslocamento constante (dx, dy em metros, norte/leste) que, somado a TODOS os pontos da volta,
// mais aproxima o carro da linha do meio. Se depois disso a volta cabe nos 6 m, o «fora» era o GPS escorregado, não o carro.
import { readFileSync, readdirSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
const R = process.argv[2];
const { ladoNaPista, MAPA_U_POR_M } = await import(R + '/web/command-box/cerebro/cerebro-tv-blocos-gps.js');
const { geoParaCommandBox } = await import(R + '/web/cockpit/pista-brasilia-commandbox.js');
const { fracDe } = await import(R + '/web/command-box/pista-cb-polyline.js');
const PASTA = R + '/web/command-box/fixtures/volta-sozinha-2026-10-31';
const mLat = 1 / 110540, mLon = 1 / 107127;   // graus por metro perto da pista (a mesma régua do MAPA_U_POR_M)
const estat = (pts, dn, de) => { const a = pts.map((p) => { const { x, y } = geoParaCommandBox(p.lat + dn * mLat, p.lon + de * mLon); const u = ladoNaPista(x, y); return Math.abs(u / MAPA_U_POR_M); }).sort((a, b) => a - b);
  return { p50: a[Math.floor(a.length * .5)], p99: a[Math.floor(a.length * .99)], max: a.at(-1), fora: a.filter((v) => v > 6).length / a.length, soma: a.reduce((s, v) => s + v * v, 0) }; };
for (const n of readdirSync(PASTA).filter((n) => /^sessao-.*\.json\.gz$/.test(n)).sort()) {
  const j = JSON.parse(gunzipSync(readFileSync(PASTA + '/' + n)).toString());
  const am = Object.values(j).flatMap((p) => p.amostras || []).filter((a) => a.Tipo === 'gps' && a.Dados && a.Dados.fix >= 3).sort((a, b) => a.Seq - b.Seq);
  let v = null, fAnt = null; const voltas = [];
  for (const a of am) { const { x, y } = geoParaCommandBox(a.Dados.lat, a.Dados.lon); const f = fracDe(x, y);
    if (fAnt != null && fAnt > 0.9 && f < 0.1 && a.Dados.kmh > 30) v = null; if (!v) { v = []; voltas.push(v); } fAnt = f;
    if (a.Dados.kmh > 60) { const u = ladoNaPista(x, y); if (u != null && Math.abs(u / MAPA_U_POR_M) <= 23.7) v.push({ lat: a.Dados.lat, lon: a.Dados.lon }); } }
  voltas.forEach((pts0, k) => { if (pts0.length < 2000) return; const pts = pts0.filter((_, i) => i % 4 === 0);
    const antes = estat(pts, 0, 0); let mel = { dn: 0, de: 0, s: antes };
    for (let passo of [4, 1, 0.25]) for (let it = 0; it < 12; it++) { let mudou = false;
      for (const [a, b] of [[passo, 0], [-passo, 0], [0, passo], [0, -passo]]) { const s = estat(pts, mel.dn + a, mel.de + b); if (s.soma < mel.s.soma) { mel = { dn: mel.dn + a, de: mel.de + b, s }; mudou = true; } }
      if (!mudou) break; }
    const f = (s) => `p50 ${s.p50.toFixed(1)} p99 ${s.p99.toFixed(1)} max ${s.max.toFixed(1)} >6m ${(100 * s.fora).toFixed(0)}%`;
    console.log(`${n.slice(18, 26)} v${k} (${pts0.length} pts)  como veio: ${f(antes)}  ||  GPS desviado ${Math.hypot(mel.dn, mel.de).toFixed(1)} m (N ${mel.dn} L ${mel.de}) → ${f(mel.s)}`); });
}
