import { readFileSync } from 'node:fs'; import { gunzipSync } from 'node:zlib';
const raiz = process.argv[2]; if (!raiz) { console.error("uso: node olhar-posicao.mjs <raiz da worktree>"); process.exit(2); }
const { criarCerebroGpsTv } = await import(raiz + '/web/command-box/cerebro/cerebro-gps-tv.js');
const { criarCerebroTvBlocosGps } = await import(raiz + '/web/command-box/cerebro/cerebro-tv-blocos-gps.js');
const partes = JSON.parse(gunzipSync(readFileSync(raiz + '/web/command-box/fixtures/volta-sozinha-2026-10-31/sessao-2026-10-31T14-19-34-408.json.gz')).toString('utf8'));
const linhas = []; for (const r of [...partes].sort((a, b) => a.parte - b.parte)) { if (!r || r.parte === 0) continue; const a = typeof r.amostras === 'string' ? JSON.parse(r.amostras) : r.amostras; if (Array.isArray(a)) linhas.push(...a); }
const canal = linhas.filter(l => (l.Tipo ?? l.tipo) === 'gps' && l.Dados).map(l => ({ lat: l.Dados.lat, lng: l.Dados.lon ?? l.Dados.lng, kmh: l.Dados.kmh, fix: l.Dados.fix, accM: l.Dados.hacc, tWall: l.TWall, source: 'racebox', gLong: l.Dados.gLong, gLat: l.Dados.gLat, zeroOk: l.Dados.zeroOk === true })).filter(p => Number.isFinite(p.lat) && Number.isFinite(p.lng) && Number.isFinite(p.tWall)).sort((a, b) => a.tWall - b.tWall);
const c = criarCerebroGpsTv({ guardarVoltas: true }), b = criarCerebroTvBlocosGps();
let k = 0; const am = []; let t0 = 0, nPos = 0;
for (const p of canal) { if (!c.feedGps(p)) continue; if (++k % 25) continue; const s = c.snapshot(p.tWall); const P = b.pacote(s).posicao;
  const T = performance.now(); b.posicao(s); t0 += performance.now() - T; nPos++;
  if (P) am.push({ n: s.voltaAtual.n, P }); }
const porVolta = {};
for (const a of am) { const o = porVolta[a.n] ||= { n: 0, carro: 0, ghost: 0, verde: 0, fora: 0, como: {}, difFrac: [] };
  o.n++; if (a.P.carro) o.carro++; else o.fora++; if (a.P.ghost) { o.ghost++; o.como[a.P.ghost.como] = (o.como[a.P.ghost.como]||0)+1; o.difFrac.push(Math.abs(a.P.carro.frac - a.P.ghost.frac)); } if (a.P.verde) o.verde++; }
for (const [n, o] of Object.entries(porVolta)) { const d = o.difFrac.sort((x,y)=>x-y); console.log('volta', n, JSON.stringify({ ...o, difFrac: undefined }), 'carro×fantasma |Δfrac| med', d.length ? d[d.length>>1].toFixed(3) : '-', 'p90', d.length ? d[Math.floor(d.length*.9)].toFixed(3) : '-'); }
console.log('exemplo', JSON.stringify(am.find(a => a.n === 4 && a.P.ghost)?.P));
console.log('verde exemplos', JSON.stringify(am.filter(a => a.P.verde).slice(0, 3).map(a => a.P.verde)));
console.log('tempo médio de posicao(s):', (t0 / nPos).toFixed(3), 'ms em', nPos, 'chamadas');
