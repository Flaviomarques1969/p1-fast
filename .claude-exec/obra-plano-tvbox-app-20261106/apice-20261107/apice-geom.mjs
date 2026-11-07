import { readFileSync, readdirSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import { join } from 'node:path';
const R = process.argv[2];
const { POLILINHA, COMPRIMENTO, fracDe } = await import(R + '/web/command-box/pista-cb-polyline.js');
const { geoParaCommandBox } = await import(R + '/web/cockpit/pista-brasilia-commandbox.js');
const { TRECHOS_BRASILIA } = await import(R + '/web/command-box/trechos-brasilia.js');
const { criarCerebroGpsTv } = await import(R + '/web/command-box/cerebro/cerebro-gps-tv.js');
const { amostrasDasPartes } = await import(R + '/web/command-box/cerebro/volta-sozinha.js');
const { pontosDaGravacao } = await import(R + '/web/command-box/cerebro/cerebro-pagina-volta.js');
const MU = 5384 / COMPRIMENTO; // metros por unidade (pista 5.384 m)
const cum = [0]; for (let i = 1; i < POLILINHA.length; i++) cum.push(cum[i-1] + Math.hypot(POLILINHA[i][0]-POLILINHA[i-1][0], POLILINHA[i][1]-POLILINHA[i-1][1]));
const ptEm = (f) => { f = ((f % 1) + 1) % 1; const s = f * COMPRIMENTO; let i = 1; while (i < cum.length - 1 && cum[i] < s) i++; const a = POLILINHA[i-1], b = POLILINHA[i], t = (s - cum[i-1]) / ((cum[i]-cum[i-1]) || 1); return [a[0]+t*(b[0]-a[0]), a[1]+t*(b[1]-a[1])]; };
const rumo = (f, d) => { const a = ptEm(f - d), b = ptEm(f + d); return Math.atan2(b[1]-a[1], b[0]-a[0]); };
const meio = (l) => ({ lat: (l.a.lat + l.b.lat) / 2, lng: (l.a.lng + l.b.lng) / 2 });
const fr = (g) => { const p = geoParaCommandBox(g.lat, g.lng); return { ...p, f: fracDe(p.x, p.y) }; };
// mais lento por curva (manhã 31/10, voltas 1-3), do cérebro
const FIX = join(R, 'web/command-box/fixtures/volta-sozinha-2026-10-31');
const arqs = readdirSync(FIX).filter(f => f.endsWith('.json.gz')).sort();
const pts = pontosDaGravacao(amostrasDasPartes(JSON.parse(gunzipSync(readFileSync(join(FIX, arqs[1]))).toString('utf8'))));
const c = criarCerebroGpsTv({}); for (const p of pts) c.feedGps({ ...p, tWall: p.t });
const s = c.snapshot();
const lista = s.trechos.lista;
const out = [];
for (const t of TRECHOS_BRASILIA) {
  const E = fr(meio(t.entrada_line_gps)), Sd = fr(meio(t.saida_line_gps)), A = fr(t.apice_gps);
  // percorre de E a Sd no sentido em que o trecho é curto (< 0,5)
  let d = Sd.f - E.f; if (d > 0.5) d -= 1; if (d < -0.5) d += 1;
  const sgn = Math.sign(d), N = 400; const w = 15 / MU / COMPRIMENTO; // janela ±15 m
  let best = null, bk = -1;
  for (let i = 1; i < N; i++) { const f = E.f + d * i / N; let dh = rumo(f + w, w) - rumo(f - w, w); while (dh > Math.PI) dh -= 2*Math.PI; while (dh < -Math.PI) dh += 2*Math.PI; const k = Math.abs(dh); if (k > bk) { bk = k; best = f; } }
  const ao = (f) => { let x = (f - E.f); if (x > 0.5) x -= 1; if (x < -0.5) x += 1; return x * sgn * COMPRIMENTO * MU; };
  const linhaA = ptEm(A.f);
  const lateral = Math.hypot(linhaA[0]-A.x, linhaA[1]-A.y) * MU;
  const idx = lista.findIndex(x => x.nome === t.nome);
  const lentos = idx < 0 ? [] : s.voltas.slice(0, 3).map(v => v.trechos && v.trechos[idx]).filter(m => m && m.minX != null).map(m => ao(fracDe(m.minX, m.minY)).toFixed(0));
  out.push({ nome: t.nome, compr: ao(Sd.f).toFixed(0), cruz: ao(A.f).toFixed(0), curva: ao(best).toFixed(0), difer: (ao(A.f) - ao(best)).toFixed(0), lateral: lateral.toFixed(0), lentos: lentos.join('/') || 'SF' , bestXY: ptEm(best).map(v => v.toFixed(1)).join(','), cruzXY: A.x.toFixed(1)+','+A.y.toFixed(1) });
}
console.log('metros/unidade', MU.toFixed(3));
console.table(out);
// lado: a cruz fica por DENTRO ou por FORA da curva?
console.log('\nlado da cruz (dentro = lado para onde a curva vira):');
for (const t of TRECHOS_BRASILIA) {
  const E = fr(meio(t.entrada_line_gps)), Sd = fr(meio(t.saida_line_gps)), A = fr(t.apice_gps);
  let d = Sd.f - E.f; if (d > 0.5) d -= 1; if (d < -0.5) d += 1; const sgn = Math.sign(d);
  const w = 20 / MU / COMPRIMENTO;
  const a = ptEm(A.f - sgn * w), b = ptEm(A.f), c2 = ptEm(A.f + sgn * w);
  const vira = (b[0]-a[0])*(c2[1]-b[1]) - (b[1]-a[1])*(c2[0]-b[0]); // sinal da virada
  const lado = (b[0]-a[0])*(A.y-b[1]) - (b[1]-a[1])*(A.x-b[0]);     // sinal do lado da cruz
  const L = Math.hypot(b[0]-A.x, b[1]-A.y) * MU;
  console.log(t.nome.padEnd(22), L.toFixed(0) + ' m da linha central,', Math.sign(vira) === Math.sign(lado) ? 'DENTRO' : 'FORA');
}
