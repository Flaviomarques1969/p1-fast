import { readFileSync, readdirSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import { join } from 'node:path';
const R = process.argv[2];
const { amostrasDasPartes } = await import(R + '/web/command-box/cerebro/volta-sozinha.js');
const { pontosDaGravacao } = await import(R + '/web/command-box/cerebro/cerebro-pagina-volta.js');
const { TRECHOS_BRASILIA } = await import(R + '/web/command-box/trechos-brasilia.js');
const FIX = join(R, 'web/command-box/fixtures/volta-sozinha-2026-10-31');
const arqs = readdirSync(FIX).filter(f => f.endsWith('.json.gz')).sort();
const M = 111320, cosL = Math.cos(-15.772 * Math.PI / 180);
const xy = (p) => [p.lng * M * cosL, p.lat * M];
for (const arq of arqs) {
  const pts = pontosDaGravacao(amostrasDasPartes(JSON.parse(gunzipSync(readFileSync(join(FIX, arq))).toString('utf8')))).filter(p => p.lat != null && p.kmh > 30);
  const P = pts.map(xy);
  console.log('\n' + arq.slice(0, 40));
  for (const t of TRECHOS_BRASILIA) {
    const A = xy(t.apice_gps);
    // passagens: mínimos locais de distância < 40 m
    const res = [];
    for (let i = 25; i < P.length - 25; i++) {
      const d = Math.hypot(P[i][0]-A[0], P[i][1]-A[1]);
      if (d > 40) continue;
      let ehMin = true; for (let j = i - 25; j <= i + 25; j++) if (Math.hypot(P[j][0]-A[0], P[j][1]-A[1]) < d) { ehMin = false; break; }
      if (!ehMin) continue;
      const a = P[i-25], b = P[i], c = P[i+25]; // ~1 s antes e depois
      const vira = (b[0]-a[0])*(c[1]-b[1]) - (b[1]-a[1])*(c[0]-b[0]);
      const lado = (b[0]-a[0])*(A[1]-b[1]) - (b[1]-a[1])*(A[0]-b[0]);
      res.push(d.toFixed(0) + 'm ' + (Math.sign(vira) === Math.sign(lado) ? 'dentro' : 'FORA'));
    }
    console.log('  ' + t.nome.padEnd(22), res.join(' · '));
  }
}
