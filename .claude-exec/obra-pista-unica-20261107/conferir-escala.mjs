import { readFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
const W = process.argv[2], GRAV = process.argv[3];
const { criarCerebroGpsTv } = await import(W + '/web/command-box/cerebro/cerebro-gps-tv.js');
const { fracDe, COMPRIMENTO } = await import(W + '/web/command-box/pista-cb-polyline.js');
const partes = JSON.parse(gunzipSync(readFileSync(GRAV)).toString('utf8'));
const linhas = []; for (const r of [...partes].sort((a, b) => a.parte - b.parte)) { if (!r || r.parte === 0) continue; const a = typeof r.amostras === 'string' ? JSON.parse(r.amostras) : r.amostras; if (Array.isArray(a)) linhas.push(...a); }
const canal = linhas.filter(l => (l.Tipo ?? l.tipo) === 'gps' && l.Dados).map(l => ({ lat: l.Dados.lat, lng: l.Dados.lon ?? l.Dados.lng, kmh: l.Dados.kmh, fix: l.Dados.fix, accM: l.Dados.hacc, tWall: l.TWall, source: 'racebox', gLong: l.Dados.gLong, gLat: l.Dados.gLat, zeroOk: l.Dados.zeroOk === true })).filter(p => Number.isFinite(p.lat) && Number.isFinite(p.lng) && Number.isFinite(p.tWall)).sort((a, b) => a.tWall - b.tWall);
const c = criarCerebroGpsTv({ guardarVoltas: true }); for (const p of canal) c.feedGps(p);
const S = c.snapshot();
for (const v of S.voltas) { const P = v.perfil; const a = P[0], z = P[P.length - 1]; console.log(`v${v.n}: perfil d ${a.d.toFixed(0)}→${z.d.toFixed(0)} = ${(z.d - a.d).toFixed(0)} m rodados · p ${a.p.toFixed(4)}→${z.p.toFixed(4)} · fracDe início ${fracDe(a.x, a.y).toFixed(4)} fim ${fracDe(z.x, z.y).toFixed(4)}`); }
// p do perfil × fracDe(x,y) ao longo da v3, a cada 10% da volta
const P = S.voltas[2].perfil, d0 = P[0].d;
for (let k = 0; k < P.length; k += Math.floor(P.length / 10)) { const q = P[k]; console.log(`  v3 d=${(q.d - d0).toFixed(0)} m  p=${q.p.toFixed(4)}  fracDe=${fracDe(q.x, q.y).toFixed(4)}  p×m rodados=${(q.p * (P[P.length - 1].d - d0)).toFixed(0)}`); }
console.log('COMPRIMENTO da POLILINHA (unidade do desenho):', COMPRIMENTO.toFixed(1));
