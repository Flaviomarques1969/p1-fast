// medir-lado.mjs — quão longe (e de que lado) o carro real passa da linha cinza da TV (POLILINHA = #track), 07/11/2026.
// Só leitura. Fontes: web/command-box/pista-cb-polyline.js, web/editor-pista/rastro-editor.js, web/command-box/trechos-brasilia.js.
// Sinal: d > 0 = carro à ESQUERDA da linha cinza no sentido do carro; d < 0 = à DIREITA. Metros.
import { writeFileSync } from 'node:fs';
const R = process.cwd();
const { POLILINHA } = await import(R + '/web/command-box/pista-cb-polyline.js');
const { RASTRO } = await import(R + '/web/editor-pista/rastro-editor.js');
const { TRECHOS_BRASILIA } = await import(R + '/web/command-box/trechos-brasilia.js');
const { geoParaCommandBox: G } = await import(R + '/web/cockpit/pista-brasilia-commandbox.js');
const o = G(-15.775, -47.899), ax = G(-15.775, -47.898), ay = G(-15.774, -47.899);
const pxPorM_lng = Math.hypot(ax.x - o.x, ax.y - o.y) / 107.127, pxPorM_lat = Math.hypot(ay.x - o.x, ay.y - o.y) / 110.540;
const PXM = (pxPorM_lng + pxPorM_lat) / 2;
const P = POLILINHA; const n = P.length;
const fecha = Math.hypot(P[0][0] - P[n - 1][0], P[0][1] - P[n - 1][1]);
const S = [0]; for (let i = 1; i < n; i++) S.push(S[i - 1] + Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]));
const L = S[n - 1];
function projetar(x, y) {
  let mel = null;
  for (let i = 0; i < n - 1; i++) {
    const [x1, y1] = P[i], [x2, y2] = P[i + 1], dx = x2 - x1, dy = y2 - y1, l2 = dx * dx + dy * dy || 1e-9;
    let t = ((x - x1) * dx + (y - y1) * dy) / l2; t = Math.max(0, Math.min(1, t));
    const px = x1 + t * dx, py = y1 + t * dy, dd = (x - px) ** 2 + (y - py) ** 2;
    if (!mel || dd < mel.dd) { const l = Math.sqrt(l2); mel = { dd, s: S[i] + t * l, i, nx: dy / l, ny: -dx / l, ex: x - px, ey: y - py }; }
  }
  return { s: mel.s, d: (mel.ex * mel.nx + mel.ey * mel.ny), i: mel.i };  // d em px, + = esquerda da ordem da polilinha
}
// sentido do carro × ordem da polilinha
let soma = 0, ant = null; const proj = [];
for (const g of RASTRO) for (const t of g.trechos) { ant = null; for (const p of t) { const q = projetar(p[0], p[1]); q.kmh = p[2]; q.g = g.gravacao; proj.push(q);
  if (ant && p[2] > 50) { let ds = q.s - ant.s; if (ds > L / 2) ds -= L; if (ds < -L / 2) ds += L; soma += ds; } ant = q; } }
const sentido = soma > 0 ? 1 : -1;   // 1 = carro anda na ordem da polilinha
const BIN = 5 * PXM, nb = Math.ceil(L / BIN), bins = Array.from({ length: nb }, () => []);
let usados = 0;
for (const q of proj) { const dm = sentido * q.d / PXM; if (q.kmh > 50 && Math.abs(dm) < 60) { bins[Math.min(nb - 1, Math.floor(q.s / BIN))].push(dm); usados++; } }
const med = (a) => { const b = [...a].sort((x, y) => x - y); return b.length ? b[Math.floor(b.length / 2)] : null; };
const pct = (a, f) => { const b = [...a].sort((x, y) => x - y); return b.length ? b[Math.floor(f * (b.length - 1))] : null; };
const perfil = bins.map((b, k) => ({ m: +((k + .5) * BIN / PXM).toFixed(1), n: b.length, d: b.length ? +med(b).toFixed(2) : null, p10: b.length ? +pct(b, .1).toFixed(2) : null, p90: b.length ? +pct(b, .9).toFixed(2) : null }));
const sm = (lat, lng) => { const c = G(lat, lng); return projetar(c.x, c.y); };
const metros = (s) => s / PXM;
const linhas = [];
linhas.push(`linha cinza: ${n} pts, ${(L / PXM).toFixed(0)} m de comprimento (fecha a ${(fecha / PXM).toFixed(1)} m), ${PXM.toFixed(3)} px/m; carro anda ${sentido > 0 ? 'NA' : 'CONTRA a'} ordem da linha; ${usados} pontos usados (>50 km/h, <60 m da linha)`);
const cv = TRECHOS_BRASILIA.map((c) => {
  const mid = (Lg) => ({ lat: (Lg.a.lat + Lg.b.lat) / 2, lng: (Lg.a.lng + Lg.b.lng) / 2 });
  const e = sm(mid(c.entrada_line_gps).lat, mid(c.entrada_line_gps).lng), s = sm(mid(c.saida_line_gps).lat, mid(c.saida_line_gps).lng);
  const aps = (c.apices_gps?.length ? c.apices_gps : [c.apice_gps]).map((a) => { const q = sm(a.lat, a.lng); return { m: metros(q.s), lado: sentido * q.d / PXM }; });
  // direção da curva: giro da linha cinza da entrada à saída no sentido do carro
  const ang = (i) => Math.atan2(P[i + 1][1] - P[i][1], P[i + 1][0] - P[i][0]);
  let giro = 0; const i0 = sentido > 0 ? e.i : s.i, i1 = sentido > 0 ? s.i : e.i;
  for (let i = i0; i !== i1; i = (i + 1) % (n - 1)) { let da = ang((i + 1) % (n - 1)) - ang(i); while (da > Math.PI) da -= 2 * Math.PI; while (da < -Math.PI) da += 2 * Math.PI; giro += da; }
  giro *= sentido; // SVG y para baixo: giro > 0 = horário = curva para a DIREITA
  return { nome: c.nome, entrada_m: metros(e.s), saida_m: metros(s.s), apices: aps, giro_graus: giro * 180 / Math.PI, lado: giro > 0 ? 'DIREITA' : 'ESQUERDA' };
}).sort((a, b) => a.entrada_m - b.entrada_m);
const faixa = (a, b) => perfil.filter((p) => p.d != null && (a <= b ? p.m >= a && p.m <= b : p.m >= a || p.m <= b));
linhas.push('');
linhas.push('curva | gira | ápice: lado do carro×cinza no ápice (m) | antes da entrada (40 m) | no ápice (±10 m) | na saída (±10 m) | pior ponto na curva');
for (const c of cv) {
  const antes = faixa(c.entrada_m - 40, c.entrada_m), dentro = faixa(c.entrada_m, c.saida_m);
  const noAp = c.apices.map((a) => faixa(a.m - 10, a.m + 10)).flat(), saida = faixa(c.saida_m - 10, c.saida_m + 10);
  const m2 = (a) => a.length ? med(a.map((p) => p.d)).toFixed(1) : '-';
  const pior = dentro.concat(antes).reduce((x, p) => (!x || Math.abs(p.d) > Math.abs(x.d) ? p : x), null);
  linhas.push(`${c.nome} | ${c.lado} ${c.giro_graus.toFixed(0)}° | ápice marcado a ${c.apices.map((a) => a.lado.toFixed(1)).join(', ')} m | ${m2(antes)} | ${m2(noAp)} | ${m2(saida)} | ${pior ? pior.d.toFixed(1) + ' m em ' + pior.m.toFixed(0) + ' m' : '-'}`);
}
linhas.push('');
linhas.push('trechos da volta onde o carro passa a mais de 7 m da linha cinza (mediana das passagens; 7 m ≈ meia pista de 14 m, ESTIMATIVA):');
let ini = null;
for (let k = 0; k <= perfil.length; k++) { const p = perfil[k]; const fora = p && p.d != null && Math.abs(p.d) > 7;
  if (fora && ini == null) ini = k; if (!fora && ini != null) { const tr = perfil.slice(ini, k); const pior = tr.reduce((x, q) => Math.abs(q.d) > Math.abs(x.d) ? q : x);
    const perto = cv.filter((c) => tr[0].m <= c.saida_m + 40 && tr.at(-1).m >= c.entrada_m - 60).map((c) => c.nome).join(', ');
    linhas.push(`  ${tr[0].m.toFixed(0)}–${tr.at(-1).m.toFixed(0)} m (${(tr.length * 5)} m): pior ${pior.d.toFixed(1)} m (${pior.d > 0 ? 'carro à esquerda' : 'carro à direita'}) ${perto ? '· perto de ' + perto : ''}`); ini = null; } }
const comD = perfil.filter((p) => p.d != null).map((p) => Math.abs(p.d));
linhas.push(`\nvolta inteira: distância carro×cinza mediana ${med(comD).toFixed(1)} m, p90 ${pct(comD, .9).toFixed(1)} m, máx ${Math.max(...comD).toFixed(1)} m; ${comD.filter((x) => x > 7).length * 5} de ${comD.length * 5} m acima de 7 m`);
console.log(linhas.join('\n'));
writeFileSync(new URL('./medicao-lado.txt', import.meta.url), linhas.join('\n') + '\n');
writeFileSync(new URL('./medicao-lado.json', import.meta.url), JSON.stringify({ PXM, sentido, L_m: L / PXM, curvas: cv, perfil }, null, 1));
