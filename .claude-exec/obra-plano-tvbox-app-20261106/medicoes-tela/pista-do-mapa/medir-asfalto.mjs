// Mede, na gravação de 31/10, o lado do carro contra a LINHA CENTRAL do mapa (#track) em unidades do mapa
import { readFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
const raiz = process.argv[2];
const { criarCerebroGpsTv } = await import(raiz + '/web/command-box/cerebro/cerebro-gps-tv.js');
const { POLILINHA, COMPRIMENTO } = await import(raiz + '/web/command-box/pista-cb-polyline.js');
const partes = JSON.parse(gunzipSync(readFileSync(raiz + '/web/command-box/fixtures/volta-sozinha-2026-10-31/sessao-2026-10-31T14-19-34-408.json.gz')).toString('utf8'));
const linhas = [];
for (const r of [...partes].sort((a, b) => a.parte - b.parte)) { if (!r || r.parte === 0) continue;
  const a = typeof r.amostras === 'string' ? JSON.parse(r.amostras) : r.amostras; if (Array.isArray(a)) linhas.push(...a); }
const canal = linhas.filter(l => (l.Tipo ?? l.tipo) === 'gps' && l.Dados).map(l => ({ lat: l.Dados.lat, lng: l.Dados.lon ?? l.Dados.lng,
  kmh: l.Dados.kmh, fix: l.Dados.fix, accM: l.Dados.hacc, tWall: l.TWall, source: 'racebox', gLong: l.Dados.gLong, gLat: l.Dados.gLat,
  zeroOk: l.Dados.zeroOk === true })).filter(p => Number.isFinite(p.lat) && Number.isFinite(p.lng) && Number.isFinite(p.tWall)).sort((a, b) => a.tWall - b.tWall);
const c = criarCerebroGpsTv({ guardarVoltas: true });
for (const p of canal) c.feedGps(p);
const s = c.snapshot();
function lado(x, y) { let m = Infinity, best = null;
  for (let i = 1; i < POLILINHA.length; i++) { const a = POLILINHA[i-1], b = POLILINHA[i];
    const vx=b[0]-a[0], vy=b[1]-a[1], sq=vx*vx+vy*vy||1; let t=((x-a[0])*vx+(y-a[1])*vy)/sq; t=t<0?0:t>1?1:t;
    const px=a[0]+t*vx, py=a[1]+t*vy, d=Math.hypot(x-px,y-py); if (d<m){ m=d; best={ d, cruz: vx*(y-py)-vy*(x-px) }; } }
  return best.cruz < 0 ? -best.d : best.d; }
const q = (arr, f) => { const o = arr.slice().sort((a,b)=>a-b); return o[Math.min(o.length-1, Math.floor(f*o.length))]; };
console.log('COMPRIMENTO do #track (unidades):', COMPRIMENTO.toFixed(1));
for (const v of s.voltas) {
  const pts = v.perfil.filter(p => p.x != null);
  const L = pts.map(p => lado(p.x, p.y)), A = L.map(Math.abs);
  const uPorM = COMPRIMENTO / v.distM;
  const dentro = A.filter(a => a <= 11).length / A.length;
  console.log(`volta ${v.n} ${v.tempoS}s descarte=${v.descarte||'-'} distM=${v.distM?.toFixed(0)} u/m=${uPorM.toFixed(4)} m/u=${(1/uPorM).toFixed(3)}`
   + ` | |lado| u: med ${q(A,.5).toFixed(1)} p90 ${q(A,.9).toFixed(1)} max ${Math.max(...A).toFixed(1)} | dentro do asfalto (≤11u) ${(dentro*100).toFixed(0)}%`
   + ` | com sinal: p10 ${q(L,.1).toFixed(1)} med ${q(L,.5).toFixed(1)} p90 ${q(L,.9).toFixed(1)}`);
}
// por décimo da volta, na melhor volta: mediana com sinal (mostra se o desvio é do DESENHO — igual em toda volta — ou do carro)
const melhor = s.voltas.find(v => v.n === s.melhorVolta.n);
const porDec = (v) => { const b = Array.from({length: 20}, () => []); for (const p of v.perfil) if (p.x != null && p.p != null) b[Math.min(19, Math.floor(p.p*20))].push(lado(p.x,p.y)); return b.map(a => a.length ? q(a,.5) : null); };
console.log('mediana com sinal por 1/20 da volta (u):');
for (const v of s.voltas) console.log(' v'+v.n, porDec(v).map(x => x==null?'  - ':(x>=0?'+':'')+x.toFixed(0)).join(' '));
