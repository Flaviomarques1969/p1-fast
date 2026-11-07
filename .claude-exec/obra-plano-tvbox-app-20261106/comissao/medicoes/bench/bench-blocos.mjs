// Bancada: custo do pacote de blocos (quadro de curvas + faixa) que o app ainda NÃO usa. Só leitura do projeto.
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { gunzipSync } from 'node:zlib';
import { performance } from 'node:perf_hooks';
const RAIZ = process.argv[2];
const { criarCerebroGpsTv } = await import(join(RAIZ, 'web/command-box/cerebro/cerebro-gps-tv.js'));
const { criarCerebroTvBlocosGps } = await import(join(RAIZ, 'web/command-box/cerebro/cerebro-tv-blocos-gps.js'));
const partes = JSON.parse(gunzipSync(readFileSync(join(RAIZ, 'web/command-box/fixtures/volta-sozinha-2026-10-31/sessao-2026-10-31T14-19-34-408.json.gz'))).toString('utf8'));
const linhas = []; for (const r of [...partes].sort((a, b) => a.parte - b.parte)) { if (!r || r.parte === 0) continue; const a = typeof r.amostras === 'string' ? JSON.parse(r.amostras) : r.amostras; if (Array.isArray(a)) linhas.push(...a); }
const pts = linhas.filter((l) => (l.Tipo ?? l.tipo) === 'gps' && l.Dados).map((l) => ({ lat: l.Dados.lat, lng: l.Dados.lon ?? l.Dados.lng, kmh: l.Dados.kmh, fix: l.Dados.fix, accM: l.Dados.hacc, tWall: l.TWall, source: 'racebox', gLong: l.Dados.gLong, gLat: l.Dados.gLat, zeroOk: l.Dados.zeroOk === true })).filter((p) => Number.isFinite(p.lat) && Number.isFinite(p.tWall)).sort((a, b) => a.tWall - b.tWall);
const c = criarCerebroGpsTv({ guardarVoltas: true }), b = criarCerebroTvBlocosGps();
const ts = [], tam = [];
for (let i = 0; i < pts.length; i++) {
  c.feedGps(pts[i]);
  if (i % 10 === 9) { const a = performance.now(); const p = b.pacote(c.snapshot(pts[i].tWall + 300)); ts.push(performance.now() - a); if (i % 500 === 499) tam.push(JSON.stringify(p).length); }
}
const q = (arr, x) => { const s = [...arr].sort((m, n) => m - n); return Math.round(s[Math.min(s.length - 1, Math.floor(x * s.length))] * 100) / 100; };
console.log(JSON.stringify({ modo: process.execArgv.includes('--jitless') ? 'V8 SEM JIT' : 'V8 com JIT', chamadas: ts.length, pacoteMs: { mediana: q(ts, .5), p95: q(ts, .95), p99: q(ts, .99), max: Math.round(Math.max(...ts)) }, pacoteKB: { mediana: Math.round(q(tam, .5) / 1024), max: Math.round(Math.max(...tam) / 1024) } }));
