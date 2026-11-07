import { readFileSync } from 'node:fs';
const raiz = process.argv[2];
const { POLILINHA } = await import(raiz + '/web/command-box/pista-cb-polyline.js');
const txt = readFileSync(process.argv[3], 'utf8');
const nums = txt.match(/-?\d+(\.\d+)?/g).map(Number);
const P = []; for (let i = 0; i + 1 < nums.length; i += 2) P.push([nums[i], nums[i + 1]]);
function dist(pt, line) { let m = Infinity; for (let i = 1; i < line.length; i++) { const a = line[i-1], b = line[i]; const vx=b[0]-a[0], vy=b[1]-a[1], sq=vx*vx+vy*vy||1; let t=((pt[0]-a[0])*vx+(pt[1]-a[1])*vy)/sq; t=t<0?0:t>1?1:t; const d=Math.hypot(pt[0]-a[0]-t*vx, pt[1]-a[1]-t*vy); if (d<m) m=d; } return m; }
const q = (a, f) => { const s=[...a].sort((x,y)=>x-y); return s[Math.min(s.length-1, Math.floor(f*s.length))]; };
const d1 = P.map(p => dist(p, POLILINHA)), d2 = POLILINHA.map(p => dist(p, P.concat([P[0]])));
console.log('pontos 17/05:', P.length, '· POLILINHA:', POLILINHA.length);
console.log('17/05 -> #track: med', q(d1,.5).toFixed(2), 'p95', q(d1,.95).toFixed(2), 'max', Math.max(...d1).toFixed(2));
console.log('#track -> 17/05: med', q(d2,.5).toFixed(2), 'p95', q(d2,.95).toFixed(2), 'max', Math.max(...d2).toFixed(2));
// controle: deslocar 17/05 em 5 u
const Pd = P.map(p => [p[0]+5, p[1]]); const d3 = Pd.map(p => dist(p, POLILINHA));
console.log('controle +5u em x: med', q(d3,.5).toFixed(2));
