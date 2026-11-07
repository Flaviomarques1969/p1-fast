// Conferente — refaz a tabela A1 do arquiteto: o PACOTE do app (Resources/cerebro-tv.js) num contexto pelado,
// alimentado com a gravação real de 31/10 em mensagens de 5 pontos (topo + lote), como o canal.
// Uso: COM_GVERT=1 node [--jitless] medir-lugares.mjs <raiz> [pacote]  (cópia do bench-pacote-cresce do conferente, erro 4b 07/11)
import { readFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import { pathToFileURL } from 'node:url';
import path from 'node:path';
import vm from 'node:vm';

const RAIZ = process.argv[2];
const PACOTE = process.argv[3] || path.join(RAIZ, 'ios/p1fast-tv/Resources/cerebro-tv.js');
const codigo = readFileSync(PACOTE, 'utf8');
console.log('pacote', PACOTE, '·', (codigo.match(/impressao-da-fonte: ([0-9a-f]+)/) || [])[1]);
const ctx = vm.createContext({});
vm.runInContext('delete globalThis.console', ctx);
vm.runInContext(codigo, ctx, { filename: 'cerebro-tv.js' });
const P1TV = ctx.P1TV;

const partes = JSON.parse(gunzipSync(readFileSync(path.join(RAIZ,
  'web/command-box/fixtures/volta-sozinha-2026-10-31/sessao-2026-10-31T14-19-34-408.json.gz'))).toString('utf8'));
const linhas = partes.flatMap(p => p.amostras || []);
const pts = linhas.filter(l => l.Tipo === 'gps').map(l => ({
  lat: l.Dados.lat, lng: l.Dados.lon, kmh: l.Dados.kmh, fix: l.Dados.fix, accM: l.Dados.hacc,
  tWall: l.TWall, source: 'racebox', gLong: l.Dados.gLong, gLat: l.Dados.gLat, zeroOk: l.Dados.zeroOk === true,
  ...(process.env.COM_GVERT ? { gVert: l.Dados.gVert, giroZ: l.Dados.giroZ } : {}),
})).sort((a, b) => a.tWall - b.tWall);

const jit = process.execArgv.includes('--jitless') ? 'SEM JIT' : 'COM JIT';
P1TV.reiniciar(); P1TV.conexao('online');
const tGps = [], tQuadro = [], tFreadas = [];
let nVoltas = 0, ultimo = 0, nQuadros = 0, bytesQuadro = [];
const tudo0 = performance.now();
for (let i = 0; i < pts.length; i += 5) {
  const bl = pts.slice(i, i + 5), topo = bl[bl.length - 1];
  ultimo = topo.tWall;
  const msg = JSON.stringify({ ...topo, lote: bl.slice(0, -1) });
  let a = performance.now();
  P1TV.gps(msg, ultimo + 300);
  tGps.push(performance.now() - a);
  // a tela pede o quadro 10×/s ≈ a cada 2 mensagens
  if ((i / 5) % 2 === 0) {
    a = performance.now();
    const q = P1TV.quadro(ultimo + 300);
    tQuadro.push(performance.now() - a);
    bytesQuadro.push(q.length);
    const n = JSON.parse(q).nVoltas;
    if (n !== nVoltas) {
      nVoltas = n;
      a = performance.now();
      P1TV.freadas(ultimo + 300);
      tFreadas.push({ volta: n, ms: performance.now() - a });
    }
  }
}
const tudo = performance.now() - tudo0; { const ini = tQuadro.slice(0, 200), fim = tQuadro.slice(-200); const md = xs => xs.slice().sort((x, y) => x - y)[100]; console.log('quadro() mediana: 200 primeiros', md(ini).toFixed(2), 'ms · 200 últimos', md(fim).toFixed(2), 'ms'); }
const pct = (xs, p) => { const s = xs.slice().sort((x, y) => x - y); return s[Math.min(s.length - 1, Math.floor(s.length * p))]; };
console.log(`== ${jit} · ${pts.length} pontos · ${tGps.length} mensagens · total ${(tudo / 1000).toFixed(1)} s`);
console.log(`gps() por mensagem: mediana ${pct(tGps, 0.5).toFixed(2)} ms · p99 ${pct(tGps, 0.99).toFixed(2)} · pior ${Math.max(...tGps).toFixed(1)}`);
console.log(`quadro(): mediana ${pct(tQuadro, 0.5).toFixed(2)} ms · p99 ${pct(tQuadro, 0.99).toFixed(2)} · texto ${Math.min(...bytesQuadro)}–${Math.max(...bytesQuadro)} bytes`);
console.log('freadas() ao fechar volta: ' + tFreadas.map(f => `v${f.volta}=${f.ms.toFixed(0)} ms`).join(' · '));
