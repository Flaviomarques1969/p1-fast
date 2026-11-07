// Crítico 06/11: ideal pelos trechos da gravação 31/10 com e sem a volta 4 (entrou no box), pelo próprio cérebro.
import { readFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
const W = '/Users/imac/Projetos/p1fast-worktrees/tv-box-aovivo/';
const { montarPaginaVolta } = await import(W + 'web/command-box/cerebro/cerebro-pagina-volta.js');
const partes = JSON.parse(gunzipSync(readFileSync(process.argv[2])).toString());
const linhas = partes.filter(p => p.parte > 0).sort((a, b) => a.parte - b.parte).flatMap(p => p.amostras);
const pv = montarPaginaVolta(linhas);
const lista = pv.trechos.lista;
function ideal(voltas) {
  const best = lista.map((_, i) => Math.min(...voltas.map(v => v.trechos[i].tempoS)));
  return { soma: best.reduce((a, b) => a + b, 0), best };
}
const todas = pv.voltas.filter(v => v.trechos);
const semV4 = todas.filter(v => v.n !== 4);
const a = ideal(todas), b = ideal(semV4);
const melhor = Math.min(...todas.map(v => v.tempoS));
console.log('voltas', todas.map(v => v.n + ':' + v.tempoS + ':' + (v.descarte || '-')).join(' '));
console.log('melhor volta', melhor);
console.log('ideal com V4', a.soma.toFixed(3), 'tempo escondido', (melhor - a.soma).toFixed(3));
console.log('ideal sem V4', b.soma.toFixed(3), 'tempo escondido', (melhor - b.soma).toFixed(3));
lista.forEach((tr, i) => { if (Math.abs(a.best[i] - b.best[i]) > 0.0005) console.log('  trecho', tr.nome, 'com V4', a.best[i], 'sem V4', b.best[i], 'dif', (b.best[i] - a.best[i]).toFixed(3)); });
console.log('snapshot ideal válidas (cérebro)', pv.trechos.validas && pv.trechos.validas.voltaIdealS, '· ideal todas', pv.trechos.voltaIdealS);
