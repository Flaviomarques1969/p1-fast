// Mede, nas 3 gravações reais de 31/10, o erro do instante de cruzamento de cada portão de trecho (entrada/saída):
// FATO = trajeto do carro cruza o segmento do portão (a–b, GPS), hora interpolada.
// LINHA = método do cérebro: meio do portão projetado na linha × ponto do carro projetado na linha (fração), hora interpolada.
// Compara a linha ANTERIOR (commit 9fae5224f) com a NOVA (desenho aprovado). Uso: node medir-portoes.mjs <raiz do projeto>
import { readFileSync, readdirSync } from 'node:fs'; import { gunzipSync } from 'node:zlib'; import { execSync } from 'node:child_process';
const R = process.argv[2];
const { amostrasDasPartes } = await import(R + '/web/command-box/cerebro/volta-sozinha.js');
const { geoParaCommandBox: G } = await import(R + '/web/cockpit/pista-brasilia-commandbox.js');
const { TRECHOS_BRASILIA } = await import(R + '/web/command-box/trechos-brasilia.js');
const { POLILINHA: NOVA } = await import(R + '/web/command-box/pista-cb-polyline.js');
const s = execSync('git -C ' + R + ' show 9fae5224f:web/command-box/pista-cb-polyline.js').toString();
const ANTIGA = JSON.parse(/export const POLILINHA = (\[.*?\]);/s.exec(s)[1]);
function fracador(P) { const cum = [0]; for (let i = 1; i < P.length; i++) cum.push(cum[i - 1] + Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]));
  const T = cum[cum.length - 1]; return (x, y) => { let m = Infinity, b = 0; for (let i = 1; i < P.length; i++) { const a = P[i - 1], c = P[i], vx = c[0] - a[0], vy = c[1] - a[1], sq = vx * vx + vy * vy || 1;
    let t = ((x - a[0]) * vx + (y - a[1]) * vy) / sq; t = t < 0 ? 0 : t > 1 ? 1 : t; const dx = a[0] + t * vx - x, dy = a[1] + t * vy - y, d = dx * dx + dy * dy; if (d < m) { m = d; b = cum[i - 1] + t * Math.hypot(vx, vy); } } return b / T; }; }
const FR = { anterior: fracador(ANTIGA), nova: fracador(NOVA) };
const portoes = []; for (const tr of TRECHOS_BRASILIA) for (const [k, l] of [['entrada', tr.entrada_line_gps], ['saída', tr.saida_line_gps]]) {
  const a = G(l.a.lat, l.a.lng), b = G(l.b.lat, l.b.lng), m = G((l.a.lat + l.b.lat) / 2, (l.a.lng + l.b.lng) / 2);
  portoes.push({ nome: tr.nome + ' ' + k, a: [a.x, a.y], b: [b.x, b.y], meio: [m.x, m.y], f: { anterior: FR.anterior(m.x, m.y), nova: FR.nova(m.x, m.y) } }); }
function cruza(p, q, a, b) { const d = (q[0] - p[0]) * (b[1] - a[1]) - (q[1] - p[1]) * (b[0] - a[0]); if (!d) return null;
  const u = ((a[0] - p[0]) * (b[1] - a[1]) - (a[1] - p[1]) * (b[0] - a[0])) / d, v = ((a[0] - p[0]) * (q[1] - p[1]) - (a[1] - p[1]) * (q[0] - p[0])) / d;
  return u >= 0 && u <= 1 && v >= -0.5 && v <= 1.5 ? u : null; }   // portão alargado 50% de cada lado (carro pode passar rente)
const DIR = R + '/web/command-box/fixtures/volta-sozinha-2026-10-31', res = {};
for (const f of readdirSync(DIR).filter((x) => x.endsWith('.json.gz'))) {
  const pts = amostrasDasPartes(JSON.parse(gunzipSync(readFileSync(DIR + '/' + f)).toString())).filter((x) => x.Tipo === 'gps' && x.Dados && x.Dados.kmh > 25 && Number.isFinite(x.TWall))
    .map((x) => { const q = G(x.Dados.lat, x.Dados.lon); return { t: x.TWall, xy: [q.x, q.y], f: { anterior: FR.anterior(q.x, q.y), nova: FR.nova(q.x, q.y) } }; });
  for (const P of portoes) { (res[P.nome] ||= { anterior: [], nova: [] });
    for (let i = 1; i < pts.length; i++) { const p = pts[i - 1], q = pts[i]; if (q.t - p.t > 500) continue; const u = cruza(p.xy, q.xy, P.a, P.b); if (u == null) continue;
      const tFato = p.t + u * (q.t - p.t);
      for (const L of ['anterior', 'nova']) { // cruzamento pela fração mais perto do fato (±3 s)
        let melhor = null; for (let j = Math.max(1, i - 80); j < Math.min(pts.length, i + 80); j++) { const a = pts[j - 1].f[L], b = pts[j].f[L], g = P.f[L], passo = b - a;
          if (a < g && b >= g && passo > 0 && passo < 0.05) { const tl = pts[j - 1].t + (g - a) / passo * (pts[j].t - pts[j - 1].t); if (!melhor || Math.abs(tl - tFato) < Math.abs(melhor)) melhor = tl - tFato; } }
        if (melhor != null && Math.abs(melhor) < 3000) res[P.nome][L].push(melhor / 1000); else res[P.nome][L].push(NaN); } } }
}
const est = (v) => { const ok = v.filter(Number.isFinite); return { n: v.length, semCruz: v.length - ok.length, med: ok.reduce((s, x) => s + x, 0) / (ok.length || 1), max: Math.max(...ok.map(Math.abs)) }; };
let piorA = 0, piorN = 0, somaA = 0, somaN = 0, nn = 0;
console.log('portão | passagens | erro médio anterior (s) | erro médio nova (s) | pior anterior | pior nova');
for (const [nome, r] of Object.entries(res)) { const a = est(r.anterior), n = est(r.nova); piorA = Math.max(piorA, a.max); piorN = Math.max(piorN, n.max); somaA += Math.abs(a.med); somaN += Math.abs(n.med); nn++;
  console.log(`${nome} | ${a.n} | ${a.med.toFixed(3)} | ${n.med.toFixed(3)} | ${a.max.toFixed(3)} | ${n.max.toFixed(3)}${a.semCruz || n.semCruz ? ` | sem cruzamento: ant ${a.semCruz}, nova ${n.semCruz}` : ''}`); }
console.log(`RESUMO ${nn} portões: |erro médio| somado anterior ${somaA.toFixed(3)} s × nova ${somaN.toFixed(3)} s; pior passagem anterior ${piorA.toFixed(3)} s × nova ${piorN.toFixed(3)} s`);
