// Conferente da comissão TV Box — medição independente sobre a gravação real de 31/10 (só leitura, sem nuvem).
// Uso: node medir-3110.mjs <raiz-da-worktree>
import { readFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import { pathToFileURL } from 'node:url';
import path from 'node:path';

const RAIZ = process.argv[2];
const imp = (rel) => import(pathToFileURL(path.join(RAIZ, rel)).href);
const { montarPaginaVolta, pontosDaGravacao } = await imp('web/command-box/cerebro/cerebro-pagina-volta.js');
const { analisarFreadas } = await imp('web/command-box/cerebro/cerebro-freadas.js');
const { criarCerebroGpsTv } = await imp('web/command-box/cerebro/cerebro-gps-tv.js');
const { criarCerebroTvBlocosGps } = await imp('web/command-box/cerebro/cerebro-tv-blocos-gps.js');
const { indexarSessao } = await imp('web/command-box/cerebro/cerebro-replay.js');

const arq = path.join(RAIZ, 'web/command-box/fixtures/volta-sozinha-2026-10-31/sessao-2026-10-31T14-19-34-408.json.gz');
const bruto = gunzipSync(readFileSync(arq));
const partes = JSON.parse(bruto.toString('utf8'));
const meta = partes[0].sessao_meta;
const linhas = partes.flatMap(p => p.amostras || []);
console.log('== FIXTURE');
console.log('bytes texto', bruto.length, '| partes', partes.length, '| total declarado', partes[0].total);
console.log('linhas', linhas.length, '| n_gps meta', meta.n_gps, '| duração min', ((meta.t_fim_wall - meta.t_ini_wall) / 60000).toFixed(2));
const comGV = linhas.filter(l => l.Dados && typeof l.Dados.gVert === 'number').length;
const comGZ = linhas.filter(l => l.Dados && typeof l.Dados.giroZ === 'number').length;
const comZero = linhas.filter(l => l.Dados && l.Dados.zeroOk === true).length;
console.log('com gVert', comGV, '| com giroZ', comGZ, '| zeroOk true', comZero);
const kmhs = linhas.map(l => l.Dados && l.Dados.kmh).filter(v => typeof v === 'number');
console.log('kmh min/max gravado', Math.min(...kmhs).toFixed(1), Math.max(...kmhs).toFixed(1));

// pontosDaGravacao: campos que saem
const pts = pontosDaGravacao(linhas);
console.log('== pontosDaGravacao: chaves do 1º ponto =', Object.keys(pts[0]).join(','));
console.log('pontos com gVert depois de pontosDaGravacao', pts.filter(p => 'gVert' in p).length, '| com giroZ', pts.filter(p => 'giroZ' in p).length);

// montarPaginaVolta
let t0 = performance.now();
const pac = montarPaginaVolta(linhas);
const msMontar = performance.now() - t0;
console.log('== montarPaginaVolta ms (com JIT)', msMontar.toFixed(0), '| kmhFator', pac.sessao.kmhFator, '| temG', pac.sessao.temG);
for (const v of pac.voltas) {
  console.log(`volta ${v.n}: tempo ${v.tempoS} s | descarte ${v.descarte} | distM ${v.distM} | kmh min ${v.kmhMin} max ${v.kmhMax} | melhor(todas) ${v.melhor}`);
}
console.log('melhorVolta (todas)', JSON.stringify(pac.melhorVolta));
const validas = pac.voltas.filter(v => !v.descarte);
const melhorV = validas.reduce((m, v) => (m == null || v.tempoS < m.tempoS ? v : m), null);
console.log('melhor válida', melhorV && melhorV.n, melhorV && melhorV.tempoS);
console.log('ideal trechos (todas)', pac.trechos.voltaIdealS, '| ideal trechos (válidas)', pac.trechos.validas.voltaIdealS, '| ideal setores', pac.voltaIdealS);
console.log('descartadas', JSON.stringify(pac.trechos.validas.descartadas));

// ordem dos trechos
const lista = pac.trechos.lista;
console.log('== ordem dos trechos:', lista.map(t => `${t.i}:${t.tipo === 'curva' ? t.nome : '(reta)'}`).join(' | '));

// melhor passagem por curva × passagem da melhor volta
console.log('== melhor passagem por curva (entre as 4 voltas) × passagem da melhor volta', pac.melhorVolta.n);
let fora = 0;
for (const tr of lista) {
  if (tr.tipo !== 'curva') continue;
  const i = tr.i - 1;
  const ps = pac.voltas.map(v => ({ n: v.n, t: v.trechos ? v.trechos[i].tempoS : null })).filter(x => x.t != null);
  const best = ps.reduce((m, x) => (m == null || x.t < m.t ? x : m), null);
  const naMelhor = ps.find(x => x.n === pac.melhorVolta.n);
  const dif = naMelhor ? (naMelhor.t - best.t).toFixed(3) : null;
  if (best.n !== pac.melhorVolta.n) fora++;
  console.log(`${tr.nome}: tempos ${ps.map(x => `v${x.n}=${x.t}`).join(' ')} | melhor passagem v${best.n} | na melhor volta perde ${dif} s`);
}
console.log('curvas em que a melhor passagem NÃO está na melhor volta:', fora, 'de', lista.filter(t => t.tipo === 'curva').length);
// quantas vezes a volta 4 é a melhor passagem
let v4 = 0;
for (const tr of lista) {
  if (tr.tipo !== 'curva') continue;
  const i = tr.i - 1;
  const ps = pac.voltas.map(v => ({ n: v.n, t: v.trechos[i].tempoS }));
  const best = ps.reduce((m, x) => (m == null || x.t < m.t ? x : m), null);
  if (best.n === 4) v4++;
}
console.log('curvas cuja melhor passagem é da volta 4:', v4);

// ápice da curva 01 na volta 1
const c01 = lista.find(t => t.nome === 'CURVA 01');
console.log('apiceM CURVA 01 por volta:', pac.voltas.map(v => `v${v.n}=${v.trechos[c01.i - 1].apiceM}`).join(' '));

// freadas: onde pisou (m da linha de entrada) e faixa
const F = analisarFreadas(pac);
console.log('== analisarFreadas: ref', JSON.stringify(F.ref), '| temG', F.temG);
let minP = Infinity, maxP = -Infinity, nP = 0, nFreou = 0;
for (const c of F.curvas) {
  const ms = c.passagens.map(p => (p.freou ? p.inicio.m : null));
  for (const m of ms) if (m != null) { nFreou++; if (m < minP) minP = m; if (m > maxP) maxP = m; }
  nP += c.passagens.length;
  console.log(`${c.nome}: pisou m ${ms.join(' ')} | faixa ${c.consistencia.faixaM} (${c.consistencia.voltas} voltas)`);
}
console.log(`pisadas: ${nFreou}/${nP} | mais perto da linha ${maxP} m | mais longe ${minP} m | todas antes da linha? ${maxP < 0}`);

// volta 4 entrou no box? tempo abaixo de 5 km/h por volta
console.log('== tempo abaixo de 5 km/h por volta (perfil):');
for (const v of pac.voltas) {
  let s = 0, maxSeg = 0, seg = 0;
  for (let k = 1; k < v.perfil.length; k++) {
    const a = v.perfil[k - 1], b = v.perfil[k];
    if (a.kmh != null && a.kmh < 5) { s += b.t - a.t; seg += b.t - a.t; if (seg > maxSeg) maxSeg = seg; } else seg = 0;
  }
  console.log(`volta ${v.n}: total < 5 km/h ${s.toFixed(1)} s | maior trecho seguido ${maxSeg.toFixed(1)} s`);
}

// faixa de velocidade dos pontos do rastro (cor do app TelaTV.swift:23-29)
const rastro = pac.voltas.flatMap(v => v.rastro || []);
const ks = rastro.map(p => p.kmh).filter(k => k != null);
const f = (lo, hi) => ks.filter(k => k >= lo && k < hi).length;
console.log('== rastro (4 voltas):', ks.length, 'pontos | <60:', f(0, 60), '| 60-100:', f(60, 100), '| 100-130:', f(100, 130), '| >=130:', f(130, 999));

// blocos: coach × quadro no fim da sessão; e as três referências
const cb = criarCerebroGpsTv({ guardarVoltas: true });
for (const p of pts) cb.feedGps({ ...p, tWall: p.t });
const snap = cb.snapshot(null);
const B = criarCerebroTvBlocosGps().pacote(snap);
console.log('== blocos no fim: quadro.perda', B.quadro.perda && B.quadro.perda.frase, '| coach', B.coach && B.coach.frase, '| coach.refVolta', B.coach && B.coach.refVolta, '| quadro.refVolta', B.quadro.refVolta);
console.log('stint.mediaS (todas)', B.stint.mediaS, '| média só válidas', (validas.reduce((a, v) => a + v.tempoS, 0) / validas.length).toFixed(3));
console.log('consistencia.nVoltas', snap.consistencia && snap.consistencia.nVoltas, '| descartadas no snapshot', JSON.stringify(snap.trechos.validas.descartadas));
// distância média por casa da faixa
const dist = pac.voltas.map(v => v.distM);
console.log('== distM por volta', dist.join(' '), '| m por casa (200) na melhor', (pac.voltas.find(v => v.n === pac.melhorVolta.n).distM / 200).toFixed(1));

// loop do trecho: inicioT da curva = cruzamento da linha de entrada?
const idx = indexarSessao(pts.map(p => ({ ...p, tWall: p.t })), () => criarCerebroGpsTv({ guardarVoltas: true }));
const v2 = idx.voltas[1];
const trCurva = v2.trechos.find(t => t.nome === 'CURVA DA JUNÇÃO');
console.log('== índice do replay: voltas', idx.voltas.length, '| JUNÇÃO v2 inicioT-fimT s', ((trCurva.fimT - trCurva.inicioT) / 1000).toFixed(2));
