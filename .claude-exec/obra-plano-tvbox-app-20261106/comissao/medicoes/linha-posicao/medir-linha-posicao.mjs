// Linha de posição na pista (ordem do Flávio 06/11 22h49) — dá para medir a posição LATERAL do carro?
// Mede, na gravação real de 31/10, só leitura:
//  (1) o erro horizontal que o próprio RaceBox declara (hacc, metros) — por volta;
//  (2) quanto o desenho oficial da pista (linha central, amarração GPS→desenho) se afasta do carro de lado;
//  (3) a dispersão lateral entre as voltas no MESMO ponto da pista, medida contra a trajetória da V3
//      (melhor volta) — é o que a bolinha e o anel mostrariam: linha real do piloto + erro do GPS somados;
//  (4) controles: um ponto da V3 contra a própria V3 TEM de dar 0; um ponto deslocado 5 m de lado TEM de dar ~5.
// Uso: node medir-linha-posicao.mjs <sessao.json.gz>
import { readFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
const W = '/Users/imac/Projetos/p1fast-worktrees/tv-box-aovivo/';
const { montarPaginaVolta, pontosDaGravacao } = await import(W + 'web/command-box/cerebro/cerebro-pagina-volta.js');
const PO = await import(W + 'ios/p1fast-ios/Resources/Cockpit/web/cockpit/pista-oficial-brasilia.js');

const partes = JSON.parse(gunzipSync(readFileSync(process.argv[2])).toString());
const linhas = partes.filter(p => p.parte > 0).sort((a, b) => a.parte - b.parte).flatMap(p => p.amostras);
const pv = montarPaginaVolta(linhas);
const crus = pontosDaGravacao(linhas);

// projeção local em metros (equiretangular, mesma origem da amarração oficial)
const LAT0 = -15.775052602468472, LNG0 = -47.89942302308552, K_LAT = 110540.0, K_LNG = 107127.29439406893;
const xy = p => ({ x: (p.lng - LNG0) * K_LNG, y: (p.lat - LAT0) * K_LAT });
const q = (arr, f) => { const s = [...arr].sort((a, b) => a - b); return s.length ? s[Math.min(s.length - 1, Math.floor(f * s.length))] : null; };
const med = a => q(a, 0.5), p95 = a => q(a, 0.95);
const f2 = v => (v == null ? '—' : v.toFixed(2));

const voltas = pv.voltas.map(v => ({ n: v.n, tempoS: v.tempoS, descarte: v.descarte,
  pts: crus.filter(p => p.t >= v.inicioT && p.t <= v.fimT && p.kmh != null && p.kmh > 30) }));
console.log('voltas', voltas.map(v => `V${v.n} ${v.tempoS}s ${v.pts.length} pts desc=${v.descarte || '-'}`).join(' | '));

// (1) hacc declarado
console.log('\n(1) ERRO HORIZONTAL DECLARADO PELO RACEBOX (hacc, m) — mediana · p95 · máx');
for (const v of voltas) {
  const h = v.pts.map(p => p.hacc).filter(x => x != null);
  console.log(`  V${v.n}: ${f2(med(h))} · ${f2(p95(h))} · ${f2(Math.max(...h))}  (${h.length} pts)`);
}
const hTodos = voltas.flatMap(v => v.pts.map(p => p.hacc)).filter(x => x != null);
console.log(`  todas: ${f2(med(hTodos))} · ${f2(p95(hTodos))}`);

// distância lateral COM SINAL de um ponto a uma polilinha (positivo = à esquerda do sentido da polilinha)
function lateral(P, poly, cum) {
  let best = { d: Infinity, s: 0, at: 0 };
  for (let i = 0; i < poly.length - 1; i++) {
    const A = poly[i], B = poly[i + 1], ux = B.x - A.x, uy = B.y - A.y, L2 = ux * ux + uy * uy;
    if (!L2) continue;
    let t = ((P.x - A.x) * ux + (P.y - A.y) * uy) / L2; t = Math.max(0, Math.min(1, t));
    const cx = A.x + t * ux, cy = A.y + t * uy, d = Math.hypot(P.x - cx, P.y - cy);
    if (d < best.d) best = { d, s: Math.sign(ux * (P.y - A.y) - uy * (P.x - A.x)) || 1, at: cum[i] + t * Math.sqrt(L2) };
  }
  return { off: best.s * best.d, abs: best.d, at: best.at };
}
const cumDe = poly => { const c = [0]; for (let i = 1; i < poly.length; i++) c.push(c[i - 1] + Math.hypot(poly[i].x - poly[i - 1].x, poly[i].y - poly[i - 1].y)); return c; };

// (2) desenho oficial (linha central) → metros: inverte a amarração (escala |T| px/m)
const ESC = Math.hypot(0.5907778659589077, -6.123065980062232e-05); // px por metro
const central = PO.PONTOS_DESENHO.map(([x, y]) => ({ x: x / ESC, y: y / ESC }));
central.push(central[0]);
const cumC = cumDe(central);
const emPx = p => { const d = PO.geoParaDesenho(p.lat, p.lng); return { x: d.x / ESC, y: d.y / ESC }; };
console.log(`\n(2) CARRO × LINHA CENTRAL DO DESENHO OFICIAL (m; escala ${ESC.toFixed(4)} px/m) — mediana · p95 da distância`);
for (const v of voltas) {
  const ds = v.pts.filter((_, i) => i % 5 === 0).map(p => lateral(emPx(p), central, cumC).abs);
  console.log(`  V${v.n}: ${f2(med(ds))} · ${f2(p95(ds))}`);
}

// (3) dispersão lateral entre voltas, contra a trajetória da V3
const ref = voltas.find(v => v.n === 3);
const refPoly = ref.pts.map(xy), cumR = cumDe(refPoly);
const BIN = 10; // metros ao longo da volta
const porBin = new Map(); // bin → {n: off}
for (const v of voltas) {
  for (let i = 0; i < v.pts.length; i += 2) {
    const r = lateral(xy(v.pts[i]), refPoly, cumR);
    if (r.at < 30 || r.at > cumR[cumR.length - 1] - 30) continue; // pontas perto da chegada
    const b = Math.floor(r.at / BIN);
    if (!porBin.has(b)) porBin.set(b, {});
    const o = porBin.get(b); (o[v.n] ||= []).push(r.off);
  }
}
const resumo = (quais) => {
  const faixas = [], desvioV3 = {};
  for (const [, o] of porBin) {
    const ms = quais.filter(n => o[n]).map(n => med(o[n]));
    if (ms.length === quais.length) faixas.push(Math.max(...ms) - Math.min(...ms));
    for (const n of quais) if (o[n]) (desvioV3[n] ||= []).push(Math.abs(med(o[n])));
  }
  return { faixas, desvioV3 };
};
const r123 = resumo([1, 2, 3]), r1234 = resumo([1, 2, 3, 4]);
console.log(`\n(3) LADO A LADO CONTRA A TRAJETÓRIA DA V3 (casas de ${BIN} m, ${porBin.size} casas)`);
for (const n of [1, 2, 4]) console.log(`  V${n} × V3, |distância lateral| mediana · p95 · máx: ${f2(med(r1234.desvioV3[n]))} · ${f2(p95(r1234.desvioV3[n]))} · ${f2(Math.max(...r1234.desvioV3[n]))}`);
console.log(`  largura do leque V1–V3 (máx−mín das 3 no mesmo ponto) mediana · p95 · máx: ${f2(med(r123.faixas))} · ${f2(p95(r123.faixas))} · ${f2(Math.max(...r123.faixas))}`);
console.log(`  largura do leque V1–V4: ${f2(med(r1234.faixas))} · ${f2(p95(r1234.faixas))} · ${f2(Math.max(...r1234.faixas))}`);

// (4) controles
const c0 = ref.pts.filter((_, i) => i % 50 === 0).map(p => lateral(xy(p), refPoly, cumR).abs);
const c5 = ref.pts.filter((_, i) => i % 50 === 10 && i + 1 < ref.pts.length).map((p, k) => {
  const i = ref.pts.indexOf(p), A = xy(p), B = xy(ref.pts[i + 1]); const L = Math.hypot(B.x - A.x, B.y - A.y) || 1;
  return lateral({ x: A.x - 5 * (B.y - A.y) / L, y: A.y + 5 * (B.x - A.x) / L }, refPoly, cumR).abs;
});
console.log(`\n(4) CONTROLES: V3 contra ela mesma (TEM de dar 0): máx ${f2(Math.max(...c0))} m · ponto da V3 empurrado 5 m de lado (TEM de dar ~5): mediana ${f2(med(c5))} m`);
