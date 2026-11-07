import { readFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
const W = '/Users/imac/Projetos/p1fast-worktrees/tv-box-aovivo/';
const { montarPaginaVolta } = await import(W + 'web/command-box/cerebro/cerebro-pagina-volta.js');
const { analisarFreadas } = await import(W + 'web/command-box/cerebro/cerebro-freadas.js');
const partes = JSON.parse(gunzipSync(readFileSync(process.argv[2])).toString());
const linhas = partes.filter(p => p.parte > 0).sort((a, b) => a.parte - b.parte).flatMap(p => p.amostras);
const t0 = Date.now();
const pv = montarPaginaVolta(linhas);
const t1 = Date.now();
const F = analisarFreadas(pv);
const t2 = Date.now();
console.log('linhas', linhas.length, 'voltas', pv.voltas.length, 'temG', pv.sessao.temG, 'ms montar', t1 - t0, 'ms freadas', t2 - t1);
console.log('voltas', pv.voltas.map(v => v.n + ':' + v.tempoS + (v.descarte ? '(' + v.descarte + ')' : '')).join(' '));
console.log('ordem trechos', pv.trechos.lista.map(t => t.tipo[0] + ':' + t.nome).join(' | '));
for (const c of F.curvas) {
  const ps = c.passagens.map(p => p.volta + ':' + (p.freou ? (p.inicio.m + 'm/sol' + p.fim.m + '/min' + (p.minima ? p.minima.m : '-')) : (p.ok ? 'nao-freou' : p.motivo)));
  console.log(c.nome, '| faixa', c.consistencia.faixaM, '|', ps.join('  '));
}
// janela do trecho no relógio x pisada
const v = pv.voltas.find(x => !x.descarte && x.trechos);
if (v) {
  pv.trechos.lista.forEach((tr, i) => { if (tr.tipo === 'curva') { const t = v.trechos[i]; console.log('V' + v.n, tr.nome, 'trecho dura', t.tempoS, 's', 'kmhEnt', t.kmhEntrada, 'min', t.kmhMin, 'sai', t.kmhSaida, 'apiceM', t.apiceM); } });
}
