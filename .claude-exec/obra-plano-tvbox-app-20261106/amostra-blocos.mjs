// Gera amostra real de P1TV.blocos/mapa/posicao/quadro do pacote do app, na gravação de 31/10 (só leitura).
import { readFileSync, writeFileSync } from 'node:fs';
import vm from 'node:vm';
import { gunzipSync } from 'node:zlib';
const W = '/Users/imac/Projetos/p1fast-worktrees/tv-box-aovivo';
const codigo = readFileSync(W + '/ios/p1fast-tv/Resources/cerebro-tv.js', 'utf8');
const ctx = vm.createContext({}); vm.runInContext('delete globalThis.console', ctx); vm.runInContext(codigo, ctx);
const P = ctx.P1TV;
const partes = JSON.parse(gunzipSync(readFileSync(W + '/web/command-box/fixtures/volta-sozinha-2026-10-31/sessao-2026-10-31T14-19-34-408.json.gz')).toString('utf8'));
const linhas = [];
for (const r of [...partes].sort((a, b) => a.parte - b.parte)) { if (!r || r.parte === 0) continue; const a = typeof r.amostras === 'string' ? JSON.parse(r.amostras) : r.amostras; if (Array.isArray(a)) linhas.push(...a); }
linhas.sort((a, b) => a.Seq - b.Seq);
const comG = linhas.filter((l) => (l.Tipo ?? l.tipo) === 'gps' && l.Dados).map((l) => ({ lat: l.Dados.lat, lng: l.Dados.lon ?? l.Dados.lng, kmh: l.Dados.kmh, fix: l.Dados.fix, accM: l.Dados.hacc, tWall: l.TWall, source: 'racebox', gLong: l.Dados.gLong, gLat: l.Dados.gLat, zeroOk: l.Dados.zeroOk === true, ...(Number.isFinite(l.Dados.gVert) ? { gVert: l.Dados.gVert } : {}), ...(Number.isFinite(l.Dados.giroZ) ? { giroZ: l.Dados.giroZ } : {}), })).filter((p) => Number.isFinite(p.lat) && Number.isFinite(p.lng) && Number.isFinite(p.tWall)).sort((a, b) => a.tWall - b.tWall);
P.reiniciar(); P.conexao('online');
let n = 0, fim = 0; const corte = Number(process.argv[2] || 2500);
for (let i = 0; i < comG.length; i += 5) { const bl = comG.slice(i, i + 5), topo = bl[bl.length - 1]; fim = topo.tWall + 300; n++; P.gps(JSON.stringify({ ...topo, lote: bl.slice(0, -1) }), fim); if (n === corte) break; }
const out = { msg: n, blocos: JSON.parse(P.blocos(fim)), mapa: JSON.parse(P.mapa(fim)), posicao: JSON.parse(P.posicao(fim)), quadro: JSON.parse(P.quadro(fim)), pista: JSON.parse(P.pista()) };
out.quadro.rastro = out.quadro.rastro.length + ' pontos, ex ' + JSON.stringify(out.quadro.rastro.slice(0, 2));
out.pista.pontos = out.pista.pontos.length + ' pontos';
writeFileSync(process.argv[3], JSON.stringify(out, null, 1));
console.log('msg', n, 'bytes blocos', P.blocos(fim).length, 'mapa', P.mapa(fim).length);
