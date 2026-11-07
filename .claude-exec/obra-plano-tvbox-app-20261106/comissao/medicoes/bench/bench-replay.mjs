// Bancada do REPLAY (cerebro-replay.js + cerebro-gps-tv.js) com a gravação real de 31/10. Só leitura do projeto.
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { gunzipSync } from 'node:zlib';
import { performance } from 'node:perf_hooks';
const RAIZ = process.argv[2];
const { criarReplay, indexarSessao } = await import(join(RAIZ, 'web/command-box/cerebro/cerebro-replay.js'));
const { criarCerebroGpsTv } = await import(join(RAIZ, 'web/command-box/cerebro/cerebro-gps-tv.js'));
const partes = JSON.parse(gunzipSync(readFileSync(join(RAIZ, 'web/command-box/fixtures/volta-sozinha-2026-10-31/sessao-2026-10-31T14-19-34-408.json.gz'))).toString('utf8'));
const linhas = [];
for (const r of [...partes].sort((a, b) => a.parte - b.parte)) { if (!r || r.parte === 0) continue; const a = typeof r.amostras === 'string' ? JSON.parse(r.amostras) : r.amostras; if (Array.isArray(a)) linhas.push(...a); }
const pts = linhas.filter((l) => (l.Tipo ?? l.tipo) === 'gps' && l.Dados).map((l) => ({ lat: l.Dados.lat, lng: l.Dados.lon ?? l.Dados.lng, kmh: l.Dados.kmh, fix: l.Dados.fix, accM: l.Dados.hacc, tWall: l.TWall, source: 'racebox', gLong: l.Dados.gLong, gLat: l.Dados.gLat, zeroOk: l.Dados.zeroOk === true })).filter((p) => Number.isFinite(p.lat) && Number.isFinite(p.tWall)).sort((a, b) => a.tWall - b.tWall);
const criar = () => criarCerebroGpsTv({ guardarVoltas: true });
let a = performance.now(); const indice = indexarSessao(pts, criar); const tIdx = performance.now() - a;
const R = criarReplay({ pontos: pts, criarCerebro: criar, indice, orcamentoMs: 12, relogioCpu: () => performance.now() });
// vai para perto do fim (para frente: mesmo cérebro anda) e mede quantos passos de 12 ms até ficar em dia
const ate = (alvo) => { R.irPara(alvo); let n = 0; const t = performance.now(); while (R.estado().reconstruindo != null && n < 100000) { R.passo(16); n++; } return { passos: n, ms: Math.round(performance.now() - t) }; };
const fim = indice.tFim - 5000;
const frente = ate(fim);
const tras = ate(indice.voltas[indice.voltas.length - 1].inicioT); // para trás = cérebro novo desde o começo
let s = performance.now(); for (let i = 0; i < 200; i++) R.cerebro().snapshot(R.tCerebro()); const tSnap = (performance.now() - s) / 200;
console.log(JSON.stringify({ modo: process.execArgv.includes('--jitless') ? 'V8 SEM JIT' : 'V8 com JIT', pontos: pts.length, voltas: indice.voltas.length, indexarMs: Math.round(tIdx), irParaFrenteAteOFim: frente, voltarParaUltimaVolta: tras, snapshotMs: Math.round(tSnap * 100) / 100 }));
