// prova-erro1-box.mjs — ERRO 1 da TV (voltas de entrada/saída do box contadas como válidas), 07/11/2026.
// Passa 2 repetições do emissor do canal de TESTE pelo MESMO caminho da TV (pontosDoGps → filtro de repetidos → cérebro)
// e imprime as voltas com o descarte. CONTRAPROVA = repetição sem o box (como o emissor era até 07/11);
// PROVA = com os 30 s parado no box entre as repetições (emissor de 07/11). Saída 1 se a prova não marcar o box.
import { execFileSync } from 'node:child_process';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const raiz = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../../..');
const { criarCerebroGpsTv } = await import(raiz + '/web/command-box/cerebro/cerebro-gps-tv.js');
const { pontosDoGps, criarFiltroRepetidos } = await import(raiz + '/web/cockpit/gps-fonte-unica.js');
const E = raiz + '/.claude-exec/obra-appletv-20261102/emissor-canal-teste.mjs';
const G = raiz + '/web/command-box/fixtures/volta-sozinha-2026-10-31/sessao-2026-10-31T14-19-34-408.json.gz';
const ler = (...a) => execFileSync('node', [E, G, '--so-converter', ...a], { maxBuffer: 1 << 28 }).toString().trim().split('\n').map(l => JSON.parse(l));
const semBox = ler('--uma-vez'), comBox = ler();
function duasRodadas(rodada) {
  // a 2ª repetição começa 200 ms depois da última mensagem da 1ª (como o laço do emissor: base = agora)
  const t0 = rodada[0].tWall, desloc = rodada.at(-1).tWall + 200 - t0;
  const r2 = rodada.map(m => ({ ...m, tWall: m.tWall + desloc, lote: (m.lote || []).map(p => ({ ...p, tWall: p.tWall + desloc })) }));
  return [...rodada, ...r2];
}
function rodar(msgs) {
  const c = criarCerebroGpsTv({ guardarVoltas: true }), novo = criarFiltroRepetidos();
  for (const m of msgs) for (const p of pontosDoGps(m)) if (novo(p)) c.feedGps(p);
  return c.snapshot(msgs.at(-1).tWall);
}
const linha = (s) => s.voltas.map(v => `v${v.n} ${v.tempoS.toFixed(1)} s${v.descarte ? ' [' + v.descarte + ']' : ''}`).join(' · ');
const a = rodar(duasRodadas(semBox)), b = rodar(duasRodadas(comBox));
const t1 = (s) => { const m = s.trechos.validas.melhoresS[0], u = s.trechos.melhoresS[0]; return `melhor 1º trecho: todas ${u} s · só válidas ${m} s`; };
console.log('CONTRAPROVA (sem box, emissor até 07/11):', linha(a)); console.log('   ', t1(a));
console.log('PROVA (30 s parado no box):              ', linha(b)); console.log('   ', t1(b));
const descB = b.voltas.filter(v => v.descarte).map(v => v.descarte);
const ok = a.voltas.every(v => !v.descarte) && descB.includes('resfriamento') && descB.includes('parada') && descB.includes('aquecimento');
console.log(ok ? 'RESULTADO: APROVADO (sem box nada é descartado; com box: resfriamento + parada + aquecimento)' : 'RESULTADO: REPROVADO');
process.exit(ok ? 0 : 1);
