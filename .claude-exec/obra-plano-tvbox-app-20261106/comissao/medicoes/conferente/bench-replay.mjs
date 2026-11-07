// Conferente — refaz as linhas de replay, blocos e memória da tabela A1 do arquiteto.
// Uso: node [--jitless] --expose-gc bench-replay.mjs <raiz>
import { readFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import { pathToFileURL } from 'node:url';
import path from 'node:path';
import vm from 'node:vm';
const RAIZ = process.argv[2];
const imp = (rel) => import(pathToFileURL(path.join(RAIZ, rel)).href);
const { pontosDaGravacao } = await imp('web/command-box/cerebro/cerebro-pagina-volta.js');
const { criarCerebroGpsTv } = await imp('web/command-box/cerebro/cerebro-gps-tv.js');
const { criarCerebroTvBlocosGps } = await imp('web/command-box/cerebro/cerebro-tv-blocos-gps.js');
const { indexarSessao, criarReplay } = await imp('web/command-box/cerebro/cerebro-replay.js');
const partes = JSON.parse(gunzipSync(readFileSync(path.join(RAIZ,
  'web/command-box/fixtures/volta-sozinha-2026-10-31/sessao-2026-10-31T14-19-34-408.json.gz'))).toString('utf8'));
const linhas = partes.flatMap(p => p.amostras || []);
const pts = pontosDaGravacao(linhas).map(p => ({ ...p, tWall: p.t }));
const jit = process.execArgv.includes('--jitless') ? 'SEM JIT' : 'COM JIT';
const criar = () => criarCerebroGpsTv({ guardarVoltas: true });

let a = performance.now();
const idx = indexarSessao(pts, criar);
const msIdx = performance.now() - a;

// replay: alimenta até o fim, depois volta ao início da última volta (refaz do zero); orçamento sem limite
const r = criarReplay({ pontos: pts, criarCerebro: criar, indice: idx, orcamentoMs: 1e9 });
r.irPara(idx.tFim); r.passo(0);
a = performance.now();
r.irParaVolta(idx.voltas[idx.voltas.length - 1].n);
let passos = 0;
do { r.passo(0); passos++; } while (r.estado().reconstruindo != null && passos < 1000);
const msVoltar = performance.now() - a;

// blocos: pacote pedido a cada 10 pontos (≈ 2 mensagens), como a TV web pede o quadro
const c = criar(), B = criarCerebroTvBlocosGps();
const tB = [];
for (let i = 0; i < pts.length; i++) {
  c.feedGps(pts[i]);
  if (i % 10 === 0) { const s = c.snapshot(pts[i].t); const t0 = performance.now(); B.pacote(s); tB.push(performance.now() - t0); }
}
const pct = (xs, p) => { const s = xs.slice().sort((x, y) => x - y); return s[Math.min(s.length - 1, Math.floor(s.length * p))]; };

// memória retida pelo PACOTE do app depois de 14 min (com e sem gVert/giroZ no ponto)
function memoria(comGVert) {
  const codigo = readFileSync(path.join(RAIZ, 'ios/p1fast-tv/Resources/cerebro-tv.js'), 'utf8');
  const ctx = vm.createContext({}); vm.runInContext('delete globalThis.console', ctx); vm.runInContext(codigo, ctx);
  const P = ctx.P1TV; P.reiniciar(); P.conexao('online');
  globalThis.gc && gc(); const m0 = process.memoryUsage().heapUsed;
  const crus = linhas.map(l => ({ lat: l.Dados.lat, lng: l.Dados.lon, kmh: l.Dados.kmh, fix: l.Dados.fix, accM: l.Dados.hacc,
    tWall: l.TWall, source: 'racebox', gLong: l.Dados.gLong, gLat: l.Dados.gLat, zeroOk: l.Dados.zeroOk === true,
    ...(comGVert ? { gVert: l.Dados.gVert, giroZ: l.Dados.giroZ } : {}) })).sort((x, y) => x.tWall - y.tWall);
  for (let i = 0; i < crus.length; i += 5) { const bl = crus.slice(i, i + 5), topo = bl[bl.length - 1]; P.gps(JSON.stringify({ ...topo, lote: bl.slice(0, -1) }), topo.tWall + 300); }
  P.freadas(crus[crus.length - 1].tWall + 300);
  globalThis.gc && gc();
  return ((process.memoryUsage().heapUsed - m0) / 1e6).toFixed(1);
}
console.log(`== ${jit}`);
console.log(`índice do replay (indexarSessao): ${msIdx.toFixed(0)} ms · voltas ${idx.voltas.length}`);
console.log(`voltar do fim para o início da última volta (refaz do zero): ${msVoltar.toFixed(0)} ms em ${passos} passo(s)`);
console.log(`pacote de blocos: ${tB.length} pedidos · mediana ${pct(tB, 0.5).toFixed(2)} ms · p99 ${pct(tB, 0.99).toFixed(2)} ms`);
if (globalThis.gc) console.log(`memória retida pelo pacote do app em 14 min: sem gVert ${memoria(false)} MB · com gVert/giroZ ${memoria(true)} MB`);
