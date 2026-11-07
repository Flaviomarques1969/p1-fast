// Bancada de DESEMPENHO do cérebro da TV (só leitura do projeto; nada é escrito no repo).
// Uso: node [--jitless] bench-cerebro.mjs <raiz-worktree> [repeticoes]
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { gunzipSync } from 'node:zlib';
import vm from 'node:vm';
import { performance } from 'node:perf_hooks';

const RAIZ = process.argv[2];
const REP = +(process.argv[3] || 1);
const PACOTE = readFileSync(join(RAIZ, 'ios/p1fast-tv/Resources/cerebro-tv.js'), 'utf8');
const ARQ = join(RAIZ, 'web/command-box/fixtures/volta-sozinha-2026-10-31/sessao-2026-10-31T14-19-34-408.json.gz');
const partes = JSON.parse(gunzipSync(readFileSync(ARQ)).toString('utf8'));
const linhas = [];
for (const r of [...partes].sort((a, b) => a.parte - b.parte)) {
  if (!r || r.parte === 0) continue;
  const a = typeof r.amostras === 'string' ? JSON.parse(r.amostras) : r.amostras;
  if (Array.isArray(a)) linhas.push(...a);
}
if (linhas.every((x) => x && Number.isFinite(x.Seq))) linhas.sort((a, b) => a.Seq - b.Seq);
const base = linhas.filter((l) => (l.Tipo ?? l.tipo) === 'gps' && l.Dados).map((l) => ({
  lat: l.Dados.lat, lng: l.Dados.lon ?? l.Dados.lng, kmh: l.Dados.kmh, fix: l.Dados.fix, accM: l.Dados.hacc,
  tWall: l.TWall, source: 'racebox', gLong: l.Dados.gLong, gLat: l.Dados.gLat, zeroOk: l.Dados.zeroOk === true,
})).filter((p) => Number.isFinite(p.lat) && Number.isFinite(p.lng) && Number.isFinite(p.tWall)).sort((a, b) => a.tWall - b.tWall);
const dur = (base[base.length - 1].tWall - base[0].tWall);
// REP > 1: a MESMA gravação repetida em sequência, deslocada no tempo (só para medir crescimento; não é dado de tela)
const canal = [];
for (let k = 0; k < REP; k++) for (const p of base) canal.push({ ...p, tWall: p.tWall + k * (dur + 1000) });

const ctx = vm.createContext({});
vm.runInContext('delete globalThis.console', ctx);
let t0 = performance.now();
vm.runInContext(PACOTE, ctx, { filename: 'cerebro-tv.js' });
const tCarga = performance.now() - t0;
const P = ctx.P1TV;
P.reiniciar(); P.conexao('online');

const tGps = [], tQuadro = [], tamQuadro = [], tFreadas = [];
let ultimo = 0, nVoltasAnt = 0;
globalThis.gc && gc(); const heap0 = process.memoryUsage().heapUsed;
for (let i = 0; i < canal.length; i += 5) {
  const bl = canal.slice(i, i + 5), topo = bl[bl.length - 1];
  ultimo = topo.tWall + 300;
  const msg = JSON.stringify({ ...topo, lote: bl.slice(0, -1) });
  let a = performance.now(); P.gps(msg, ultimo); tGps.push(performance.now() - a);
  // a cada 2 mensagens (= 10 Hz de quadro, como o ModeloTV) pede o quadro
  if ((i / 5) % 2 === 0) {
    a = performance.now(); const q = P.quadro(ultimo); tQuadro.push(performance.now() - a); tamQuadro.push(q.length);
    const n = JSON.parse(q).nVoltas;
    if (n !== nVoltasAnt) { nVoltasAnt = n; a = performance.now(); const f = P.freadas(ultimo); tFreadas.push({ voltas: n, ms: performance.now() - a, kb: Math.round(f.length / 1024) }); }
  }
}
globalThis.gc && gc(); const heap1 = process.memoryUsage().heapUsed;
const q = (arr, p) => { const s = [...arr].sort((x, y) => x - y); return s[Math.min(s.length - 1, Math.floor(p * s.length))]; };
const r2 = (x) => Math.round(x * 100) / 100;
console.log(JSON.stringify({
  modo: process.execArgv.includes('--jitless') ? 'V8 SEM JIT (aproxima JavaScriptCore sem JIT)' : 'V8 com JIT',
  repeticoes: REP, pontosGps: canal.length, duracaoGravacaoMin: r2(dur / 60000 * REP), mensagens: tGps.length,
  cargaPacoteMs: r2(tCarga), pacoteKB: Math.round(PACOTE.length / 1024),
  gpsMs: { mediana: r2(q(tGps, 0.5)), p99: r2(q(tGps, 0.99)), max: r2(Math.max(...tGps)) },
  quadroMs: { mediana: r2(q(tQuadro, 0.5)), p99: r2(q(tQuadro, 0.99)), max: r2(Math.max(...tQuadro)) },
  quadroKB: { mediana: r2(q(tamQuadro, 0.5) / 1024), max: r2(Math.max(...tamQuadro) / 1024) },
  freadas: tFreadas.map((f) => ({ ...f, ms: r2(f.ms) })),
  heapCresceuMB: r2((heap1 - heap0) / 1048576),
}, null, 1));
