// node-smoke-tv-curva-inteira.mjs — CATRACA do componente «Curva inteira» da aba Ponto ideal (10/11/2026).
// Conta: web/command-box/cerebro/cerebro-curva-inteira.js (analisarCurvaInteira) · desenho: web/command-box/curva-inteira-tela.js
// Gravação REAL de 31/10 11h19 pelo MESMO caminho da tela do replay: carregarSessaoReplay → indexarSessao → sessão inteira
// (relógio do próprio GPS). Offline.
//
// A RÉGUA SAI DA FONTE, não do pacote sob prova:
//   · quais curvas, qual a referência e quais passagens valem = o pacote do Ponto ideal (outra conta, outro arquivo);
//   · os limites das pernas = soltou/retomada da passagem de referência no pacote da Frenagem;
//   · o tempo de cada perna = refeito aqui por outro caminho (varredura linear do perfil da volta);
//   · a soma das 3 pernas tem de dar a diferença de custo que o Ponto ideal mostra (deltaS).
// CONTROLES (a régua tem de REPROVAR): limite da freada trocado; referência dentro das comparadas; ruído virando elo.
// Casos montados: melhor sem retomada = curva fora com motivo; passagens iguais à melhor = sem elo; 30 passagens = só as
// 5 últimas contam e vira regra.
import { readFileSync, writeFileSync, unlinkSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import { criarFrenagemDaSessao, criarPontoIdealDaSessao } from '../web/command-box/cerebro/cerebro-tv-visoes.js';
import { criarCerebroGpsTv } from '../web/command-box/cerebro/cerebro-gps-tv.js';
import { carregarSessaoReplay } from '../web/command-box/replay-tv.js';
import { indexarSessao } from '../web/command-box/cerebro/cerebro-replay.js';
import { analisarFrenagemPorTrecho, IGUAL_S, MIN_TENDENCIA } from '../web/command-box/cerebro/cerebro-frenagem-trecho.js';
import { analisarPontoIdeal, MELHORES_NA_TELA } from '../web/command-box/cerebro/cerebro-frenagem-custo.js';
import { analisarCurvaInteira, curvaInteiraDoPacote, PERNAS, TOP } from '../web/command-box/cerebro/cerebro-curva-inteira.js';
import { htmlCurvaInteira } from '../web/command-box/curva-inteira-tela.js';
import { multiplicarParaTeste } from './apoio-ponto-ideal-sintetico.mjs';

let ok = 0, fail = 0;
const t = (nome, cond, extra) => { if (cond) { ok++; console.log('  ok ', nome); } else { fail++; console.log('  FAIL', nome, extra !== undefined ? JSON.stringify(extra) : ''); } };

const DIR = new URL('../web/command-box/cerebro/', import.meta.url);
const fonteConta = readFileSync(new URL('cerebro-curva-inteira.js', DIR), 'utf8');
async function contaMutada(trocas) {
  let s = fonteConta;
  for (const [de, para] of trocas) { if (!s.includes(de)) throw new Error('mutação não achou: ' + de); s = s.replace(de, para); }
  const arq = new URL('.mut-curva-inteira-' + process.pid + '-' + Math.random().toString(36).slice(2) + '.js', DIR);
  writeFileSync(arq, s);
  try { return await import(arq.href); } finally { unlinkSync(arq); }
}

// ── a gravação de 31/10 pelo caminho da tela do replay ──
const partes = JSON.parse(gunzipSync(readFileSync(new URL('../web/command-box/fixtures/volta-sozinha-2026-10-31/sessao-2026-10-31T14-19-34-408.json.gz', import.meta.url))).toString('utf8'));
const linhas = [];
for (const r of [...partes].sort((a, b) => a.parte - b.parte)) {
  if (!r || r.parte === 0) continue;
  const a = typeof r.amostras === 'string' ? JSON.parse(r.amostras) : r.amostras;
  if (Array.isArray(a)) linhas.push(...a);
}
const { pontos } = await carregarSessaoReplay('sessao-2026-10-31T14-19-34-408', { baixarSessao: async () => linhas });
const si = indexarSessao(pontos, () => criarCerebroGpsTv({ guardarVoltas: true, guardarPontos: true })).sessaoInteira;
const casaF = criarFrenagemDaSessao(), casaP = criarPontoIdealDaSessao(casaF);
const P = casaP.ler(si.cerebro, si.snap), FR = casaF.ler(si.cerebro, si.snap), pagina = casaF.pagina();

// ── RÉGUA PRÓPRIA (outro caminho: varredura linear, sem busca binária, sem arredondar) ──
const TOL = 0.0015;        // cada perna do pacote vem arredondada a 0,001 s
const TOL_SOMA = 0.0025;   // soma de 3 valores arredondados
const TOL_PI = 0.006;      // o Ponto ideal mede a janela sem arredondar os limites a 0,1 m
function em(perfil, d, campo) {
  for (let k = 1; k < perfil.length; k++) {
    const a = perfil[k - 1], b = perfil[k];
    if (d >= a.d && d <= b.d) { if (a[campo] == null || b[campo] == null) return null; return b.d > a.d ? a[campo] + (b[campo] - a[campo]) * (d - a.d) / (b.d - a.d) : a[campo]; }
  }
  return null;
}
const primeiro = (perfil, alvo, de = 0) => { for (let k = de; k < perfil.length; k++) if (perfil[k].p >= alvo) return k; return -1; };
const mediana = (xs) => { const a = xs.slice().sort((x, y) => x - y), k = a.length >> 1; return a.length % 2 ? a[k] : (a[k - 1] + a[k]) / 2; };
/** as 3 pernas de UMA volta numa curva, com os limites da referência (m da linha de entrada) → { freada, meio, saida, total } | null */
function pernasPelaRegua(pg, tp, seg, volta, mSoltou, mRet) {
  const lista = pg.trechos.lista, tr = lista[tp.i], prox = seg ? lista[seg.i] : null;
  const v = pg.voltas.find(q => q.n === volta); if (!v || !Array.isArray(v.perfil)) return null;
  const iEnt = primeiro(v.perfil, tr.de); if (iEnt < 0) return null;
  const iSai = primeiro(v.perfil, tr.ate, iEnt); if (iSai < 0) return null;
  const dEnt = v.perfil[iEnt].d;
  let dFim;
  if (prox) { const iP = primeiro(v.perfil, prox.de, iSai); if (iP < 0) return null; dFim = v.perfil[iP].d + (tp.janela.fimProxM || 0); }
  else dFim = v.perfil[v.perfil.length - 1].d;
  const a = em(v.perfil, dEnt + (tp.janela.iniM || 0), 't'), b = em(v.perfil, dEnt + mSoltou, 't'), c = em(v.perfil, dEnt + mRet, 't'), d = em(v.perfil, dFim, 't');
  if (a == null || b == null || c == null || d == null) return null;
  return { freada: b - a, meio: c - b, saida: d - c, total: d - a };
}
/** a régua inteira de um pacote: por curva, a perda de cada passagem válida, as comparadas, a típica e o elo */
function regua(pg, fr, pi) {
  const out = [];
  pi.trechos.forEach((tp, k) => {
    const seg = pi.trechos[k + 1] || null, tf = fr.trechos.find(x => x.i === tp.i);
    const pfRef = tp.melhor && tf ? tf.passagens.find(p => p.volta === tp.melhor.volta) : null;
    if (!pfRef || !pfRef.soltou || !pfRef.retomada || pfRef.soltou.m == null || pfRef.retomada.m == null) { out.push({ i: tp.i, ok: false }); return; }
    const mS = pfRef.soltou.m, mR = Math.max(pfRef.retomada.m, mS);
    const ref = pernasPelaRegua(pg, tp, seg, tp.melhor.volta, mS, mR);
    if (!ref) { out.push({ i: tp.i, ok: false }); return; }
    const pass = [];
    for (const p of tp.passagens) {
      if (!p.valida || p.totalS == null) continue;
      const x = pernasPelaRegua(pg, tp, seg, p.volta, mS, mR); if (!x) continue;
      pass.push({ volta: p.volta, ref: p.volta === tp.melhor.volta, deltaPI: p.deltaS, perda: Object.fromEntries([...PERNAS, 'total'].map(q => [q, x[q] - ref[q]])) });
    }
    const comp = pass.filter(p => !p.ref).sort((a, b) => a.volta - b.volta).slice(-MELHORES_NA_TELA);
    const tip = comp.length ? Object.fromEntries([...PERNAS, 'total'].map(q => [q, mediana(comp.map(p => p.perda[q]))])) : null;
    let elo = null;
    if (tip) { const m = PERNAS.map(q => [q, tip[q]]).sort((a, b) => b[1] - a[1])[0]; if (m[1] > IGUAL_S + 0.0005) elo = { perna: m[0], s: m[1] }; }
    out.push({ i: tp.i, ok: true, refVolta: tp.melhor.volta, mS, mR, pass, comp: comp.map(p => p.volta), tip, elo });
  });
  return out;
}
/** compara um pacote da conta com a régua → lista de divergências (vazia = bate) */
function divergencias(C, R) {
  const erros = [];
  for (const r of R) {
    const c = C.trechos.find(x => x.i === r.i);
    if (!c) { erros.push('curva ' + r.i + ' faltou no pacote'); continue; }
    if (!r.ok) { if (c.ok) erros.push('curva ' + r.i + ': a régua não mede e o pacote diz ok'); continue; }
    if (!c.ok) { erros.push('curva ' + r.i + ': a régua mede e o pacote diz fora (' + c.motivo + ')'); continue; }
    if (c.refVolta !== r.refVolta) erros.push('curva ' + r.i + ': referência V' + c.refVolta + ' ≠ V' + r.refVolta + ' do Ponto ideal');
    if (c.passagens.length !== r.pass.length) erros.push('curva ' + r.i + ': ' + c.passagens.length + ' passagens ≠ ' + r.pass.length + ' válidas do Ponto ideal');
    for (const rp of r.pass) {
      const cp = c.passagens.find(p => p.volta === rp.volta);
      if (!cp) { erros.push('curva ' + r.i + ' V' + rp.volta + ' faltou'); continue; }
      for (const q of [...PERNAS, 'total']) if (Math.abs(cp.perda[q] - rp.perda[q]) > TOL) erros.push('curva ' + r.i + ' V' + rp.volta + ' ' + q + ': ' + cp.perda[q] + ' ≠ régua ' + rp.perda[q].toFixed(4));
    }
    if (c.comparadas.join(',') !== r.comp.join(',')) erros.push('curva ' + r.i + ': comparadas ' + c.comparadas.join(',') + ' ≠ ' + r.comp.join(','));
    if (r.tip) for (const q of [...PERNAS, 'total']) if (!c.tipica || Math.abs(c.tipica[q] - r.tip[q]) > TOL) erros.push('curva ' + r.i + ' típica ' + q + ': ' + (c.tipica && c.tipica[q]) + ' ≠ régua ' + r.tip[q].toFixed(4));
    if ((c.elo ? c.elo.perna : null) !== (r.elo ? r.elo.perna : null)) erros.push('curva ' + r.i + ': elo ' + (c.elo ? c.elo.perna : 'nenhum') + ' ≠ régua ' + (r.elo ? r.elo.perna : 'nenhum'));
  }
  return erros;
}

// ── 1. a gravação real ──
console.log('1. gravação de 31/10 11h19 (caminho da tela do replay)');
const C = analisarCurvaInteira(pagina, FR, P), R = regua(pagina, FR, P);
t('o Ponto ideal e a Frenagem têm pacote (senão a prova não mede nada)', P.ok && FR.ok && P.trechos.length >= 3, { p: P.ok, fr: FR.ok, n: P.trechos.length });
t('uma linha por curva do Ponto ideal, na mesma ordem', C.trechos.map(x => x.i).join(',') === P.trechos.map(x => x.i).join(','), C.trechos.map(x => x.i));
t('a régua mede todas as curvas (controle da régua: nenhuma ficou de fora por cegueira)', R.every(r => r.ok) && R.reduce((s, r) => s + r.pass.length, 0) >= P.trechos.length * 2, R.map(r => r.ok ? r.pass.length : 'fora'));
const dv = divergencias(C, R);
t('referência, passagens, pernas, comparadas, típica e elo = a régua refeita por outro caminho', dv.length === 0, dv.slice(0, 6));
let piorSoma = 0, piorPI = 0, nPass = 0;
for (const c of C.trechos) for (const p of c.passagens) {
  nPass++;
  piorSoma = Math.max(piorSoma, Math.abs(p.perda.freada + p.perda.meio + p.perda.saida - p.perda.total));
  const pi = P.trechos.find(x => x.i === c.i).passagens.find(q => q.volta === p.volta);
  piorPI = Math.max(piorPI, Math.abs(p.perda.total - pi.deltaS));
}
t('freada + meio + saída = total, em toda passagem (' + nPass + ')', nPass > 0 && piorSoma <= TOL_SOMA, piorSoma);
t('o total de cada passagem = a diferença de custo que o Ponto ideal mostra (deltaS)', nPass > 0 && piorPI <= TOL_PI, piorPI);
t('a passagem de referência perde zero nas 3 pernas', C.trechos.every(c => { const r = c.passagens.find(p => p.ref); return r && PERNAS.every(q => r.perda[q] === 0); }));
t('volta descartada no Ponto ideal não entra', C.trechos.every(c => c.passagens.every(p => { const pi = P.trechos.find(x => x.i === c.i).passagens.find(q => q.volta === p.volta); return pi && pi.valida; })));
t('limites em ordem na pista: início ≤ soltou ≤ retomada < fim', C.trechos.every(c => c.limites.iniM <= c.limites.soltouM && c.limites.soltouM <= c.limites.retomadaM && c.limites.retomadaM < c.limites.fimM), C.trechos.map(c => c.limites));
const somaR = Object.fromEntries([...PERNAS, 'total'].map(q => [q, R.reduce((s, r) => s + r.tip[q], 0)]));
t('soma da volta = soma das típicas da régua', C.soma && C.soma.n === R.length && [...PERNAS, 'total'].every(q => Math.abs(C.soma[q] - somaR[q]) <= TOL * R.length), { pacote: C.soma, regua: somaR });
const topR = R.filter(r => r.elo).sort((a, b) => b.elo.s - a.elo.s || a.i - b.i).slice(0, TOP).map(r => r.i + ':' + r.elo.perna);
t('as ' + TOP + ' maiores perdas = as da régua, da maior para a menor', C.top.length === topR.length && C.top.map(x => x.i + ':' + x.perna).join(' ') === topR.join(' ') && C.top.every((x, k) => !k || C.top[k - 1].s >= x.s), { pacote: C.top.map(x => x.i + ':' + x.perna), regua: topR });
t('toda perda do top tem leitura de ação escrita', C.top.every(x => typeof x.acao === 'string' && x.acao.length > 8));
t('observação × regra: menos de ' + MIN_TENDENCIA + ' passagens = observação, com quantas faltam', C.trechos.every(c => c.regra === (c.validas >= MIN_TENDENCIA) && c.faltam === Math.max(0, MIN_TENDENCIA - c.validas)) && C.trechos.some(c => !c.regra));
t('série do gráfico: a referência fica em zero e cada comparada FECHA na perda total dela', C.trechos.every(c => c.series.every(sr => {
  const u = sr.pts.filter(p => p.dS != null).pop(), p = c.passagens.find(q => q.volta === sr.volta);
  return u && p && (sr.ref ? sr.pts.every(q => q.dS == null || Math.abs(q.dS) < 1e-9) : Math.abs(u.dS - p.perda.total) <= TOL);
})));
t('mapa: as 3 pernas de cada curva têm traçado e emendam (o fim de uma é o começo da outra)', C.trechos.every(c => {
  const m = c.mapa.pernas, perto = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]) < 0.2;
  return m.freada.length >= 2 && m.meio.length >= 1 && m.saida.length >= 2 && perto(m.freada[m.freada.length - 1], m.meio[0]) && perto(m.meio[m.meio.length - 1], m.saida[0]);
}));
t('a tela não refaz a conta a cada repintura: mesmo pacote de entrada → o MESMO objeto', curvaInteiraDoPacote(pagina, FR, P) === curvaInteiraDoPacote(pagina, FR, P));
t('sem pacote do Ponto ideal ou da Frenagem: diz o motivo, não inventa', analisarCurvaInteira(pagina, FR, { ok: false, motivo: 'nenhuma volta fechada' }).motivo === 'nenhuma volta fechada'
  && analisarCurvaInteira(pagina, { ok: false, motivo: 'x' }, P).ok === false && analisarCurvaInteira(null, null, null).ok === false);

// ── 2. controles: a régua tem de REPROVAR uma conta errada ──
console.log('2. controles (conta errada de propósito → a régua reprova)');
{
  const m1 = await contaMutada([['const mSoltou = pfRef.soltou.m,', 'const mSoltou = pfRef.pisou.m,']]);
  const d1 = divergencias(m1.analisarCurvaInteira(pagina, FR, P), R);
  t('CONTROLE limite da freada trocado (pisada no lugar de «soltou»): reprova nas pernas', d1.some(e => / (freada|meio): /.test(e)), d1.slice(0, 2));
  const m2 = await contaMutada([['const comparadas = passagens.filter(p => !p.ref)', 'const comparadas = passagens.filter(p => p)']]);
  const d2 = divergencias(m2.analisarCurvaInteira(pagina, FR, P), R);
  t('CONTROLE referência contada entre as comparadas: reprova', d2.some(e => /comparadas/.test(e)), d2.slice(0, 2));
  const m3 = await contaMutada([["saida: r3(x.saida - ref.saida), total: r3(x.total - ref.total)", "saida: r3(x.saida - ref.saida + 0.05), total: r3(x.total - ref.total)"]]);
  const C3 = m3.analisarCurvaInteira(pagina, FR, P);
  const fura = C3.trechos.some(c => c.passagens.some(p => Math.abs(p.perda.freada + p.perda.meio + p.perda.saida - p.perda.total) > TOL_SOMA));
  t('CONTROLE perna inflada em 0,05 s: a soma das pernas deixa de dar o total', fura);
}

// ── 3. casos montados ──
console.log('3. casos montados');
{
  // 3a. a passagem de referência de uma curva sem «retomada» medida → a curva sai com motivo, as outras não mudam
  const alvo = P.trechos[1], frSem = { ...FR, trechos: FR.trechos.map(tf => tf.i !== alvo.i ? tf : { ...tf, passagens: tf.passagens.map(p => p.volta === alvo.melhor.volta ? { ...p, retomada: null } : p) }) };
  const Ca = analisarCurvaInteira(pagina, frSem, P), fora = Ca.trechos.find(c => c.i === alvo.i);
  t('melhor sem retomada: a curva fica fora e diz por quê', fora && fora.ok === false && /não tem soltou\/retomada/.test(fora.motivo || ''), fora && fora.motivo);
  t('melhor sem retomada: as outras curvas seguem iguais e a soma conta uma curva a menos', Ca.soma.n === C.soma.n - 1
    && Ca.trechos.filter(c => c.i !== alvo.i).every(c => JSON.stringify(c.tipica) === JSON.stringify(C.trechos.find(x => x.i === c.i).tipica)) && Ca.top.every(x => x.i !== alvo.i));
  t('melhor sem retomada: a régua concorda (não mede a curva)', divergencias(Ca, regua(pagina, frSem, P)).length === 0);

  // 3b. todas as voltas válidas iguais à melhor → nenhuma perna perde, nenhum elo, nada no top
  const validas = new Set(); for (const tp of P.trechos) for (const p of tp.passagens) if (p.valida) validas.add(p.volta);
  const molde = pagina.voltas.find(v => v.n === P.trechos[0].melhor.volta);
  const pgIgual = { ...pagina, voltas: pagina.voltas.map(v => validas.has(v.n) ? { ...molde, n: v.n } : v) };
  const frIgual = analisarFrenagemPorTrecho(pgIgual), piIgual = analisarPontoIdeal(pgIgual, frIgual), Cb = analisarCurvaInteira(pgIgual, frIgual, piIgual);
  const medidas = Cb.trechos.filter(c => c.ok && c.tipica);
  t('passagens iguais à melhor: a prova mede (pacote ok, com comparadas)', Cb.ok && medidas.length >= 3 && medidas.every(c => c.comparadas.length >= 1), { ok: Cb.ok, n: medidas.length, motivo: Cb.motivo });
  t('passagens iguais à melhor: nenhuma perna perde, nenhum elo, top vazio', medidas.every(c => !c.elo && PERNAS.every(q => Math.abs(c.tipica[q]) <= IGUAL_S)) && Cb.top.length === 0 && Math.abs(Cb.soma.total) <= IGUAL_S);
  const m4 = await contaMutada([['if (maior.s > IGUAL_S + 1e-9) elo =', 'if (maior.s > -1) elo =']]);
  t('CONTROLE ruído virando elo: com o limite do ruído desligado, as mesmas passagens iguais ganham elo', m4.analisarCurvaInteira(pgIgual, frIgual, piIgual).trechos.some(c => c.elo));
  const hIgual = htmlCurvaInteira(Cb, 0, { mapa: null });
  t('passagens iguais: a tela diz «no ritmo da melhor» e não aponta foco', /No ritmo da melhor/.test(hIgual) && /Nenhuma curva perde mais que o ruído do GPS/.test(hIgual));

  // 3c. 30 passagens por curva (sintéticas, só para a prova): só as 5 últimas contam e vira regra
  const mult = multiplicarParaTeste(pagina, FR, 30), piM = analisarPontoIdeal(mult.pagina, mult.fr), Cc = analisarCurvaInteira(mult.pagina, mult.fr, piM), Rc = regua(mult.pagina, mult.fr, piM);
  t('30 passagens: a prova mede (todas as curvas, 25 ou mais válidas)', Cc.ok && Cc.trechos.every(c => c.ok && c.validas >= MIN_TENDENCIA), Cc.trechos.map(c => c.validas));
  t('30 passagens: comparadas = as ' + MELHORES_NA_TELA + ' últimas válidas sem a referência; vira regra', Cc.trechos.every(c => c.comparadas.length === MELHORES_NA_TELA && c.regra && c.faltam === 0 && !c.comparadas.includes(c.refVolta)));
  t('30 passagens: pernas, típica e elo = a régua', divergencias(Cc, Rc).length === 0, divergencias(Cc, Rc).slice(0, 4));
  t('30 passagens: o gráfico leva só a referência + as comparadas (não vira bagunça)', Cc.trechos.every(c => c.series.length === MELHORES_NA_TELA + 1));
}

// ── 4. o desenho ──
console.log('4. desenho (curva-inteira-tela.js) e ligação na TV web');
{
  const pts = C.trechos.flatMap(c => [...c.mapa.pernas.freada, ...c.mapa.pernas.meio, ...c.mapa.pernas.saida]);
  const x0 = Math.min(...pts.map(p => p[0])), x1 = Math.max(...pts.map(p => p[0])), y0 = Math.min(...pts.map(p => p[1])), y1 = Math.max(...pts.map(p => p[1]));
  const mapa = { d: 'M' + x0 + ' ' + y0 + 'L' + x1 + ' ' + y1, transform: 'matrix(1 0 0 1 0 0)', vb: [x0, y0, x1 - x0, y1 - y0].join(' '), aplicar: (x, y) => [x, y] };
  const n2 = (v) => (v < 0 ? '−' : '+') + Math.abs(v).toFixed(2).replace('.', ',');
  let limpo = true, fechado = true, etiquetasCertas = true, semEncavalar = true;
  C.trechos.forEach((c, i) => {
    const h = htmlCurvaInteira(C, i, { mapa });
    if (/NaN|undefined|Infinity/.test(h)) limpo = false;
    if ((h.match(/<div\b/g) || []).length !== (h.match(/<\/div>/g) || []).length || (h.match(/<svg\b/g) || []).length !== (h.match(/<\/svg>/g) || []).length) fechado = false;
    const et = [...h.matchAll(/<g data-curva="(\d+)" style="cursor:pointer" data-ci="etiqueta">.*?<rect x="([-\d.]+)" y="([-\d.]+)" width="([\d.]+)" height="([\d.]+)"/g)].map(m => m.slice(1).map(Number));
    if (et.length !== C.trechos.filter(q => q.ok && q.tipica).length) etiquetasCertas = false;
    for (let a = 0; a < et.length; a++) for (let b = a + 1; b < et.length; b++) {
      const A = et[a], B = et[b]; if (A[1] < B[1] + B[3] && A[1] + A[3] > B[1] && A[2] < B[2] + B[4] && A[2] + A[4] > B[2]) semEncavalar = false;
    }
  });
  t('desenho: nenhuma curva sai com NaN/undefined', limpo);
  t('desenho: div e svg fecham em todas as curvas', fechado);
  t('desenho: uma etiqueta no mapa por curva medida', etiquetasCertas);
  t('desenho: nenhuma etiqueta do mapa em cima de outra', semEncavalar);
  const h0 = htmlCurvaInteira(C, 0, { mapa });
  t('desenho: a soma e as 3 pernas na tela são as do pacote', h0.includes('data-ci="soma">' + n2(C.soma.total) + ' s') && PERNAS.every(q => h0.includes('<b style="color:#F5F0E0">' + n2(C.soma[q]) + '</b>')), n2(C.soma.total));
  t('desenho: uma linha de foco por perda do top, com a leitura', (h0.match(/border-top:1px solid rgba\(245,240,224,\.06\)/g) || []).length === C.top.length && C.top.every(x => h0.includes(x.acao.replace(/&/g, '&amp;'))));
  t('desenho: a ressalva (observação × regra) aparece junto do número', /data-ci="ressalva">Observação, não regra: \d+ passag/.test(h0));
  t('desenho: sem pacote → aviso, não tela quebrada', /curva-inteira-vazio/.test(htmlCurvaInteira(null, 0, null)) && /Ainda sem conta: nenhuma volta fechada/.test(htmlCurvaInteira({ ok: false, motivo: 'nenhuma volta fechada' }, 0, null)));
  t('desenho: sem mapa → diz que o mapa não está disponível e segue com os gráficos', /Mapa da pista indisponível/.test(htmlCurvaInteira(C, 0, { mapa: null })) && /data-pix="ci-velocidade"/.test(htmlCurvaInteira(C, 0, { mapa: null })));
  const fonteTela = readFileSync(new URL('../web/command-box/curva-inteira-tela.js', import.meta.url), 'utf8');
  t('a tela só desenha: o módulo do desenho não importa conta nenhuma', !/^\s*import\s/m.test(fonteTela));
  const tvWeb = readFileSync(new URL('../_design-reference/mockup-command-box-vista-piloto.html', import.meta.url), 'utf8');
  t('TV web: conta e desenho importados pelo endereço por extenso (o montador do p1box só leva o que acha assim)',
    tvWeb.includes("from '/web/command-box/cerebro/cerebro-curva-inteira.js';") && tvWeb.includes("from '/web/command-box/curva-inteira-tela.js';"));
  t('TV web: o botão «Curva inteira» só nasce com ?curva= no endereço (não aprovado para o ar)', tvWeb.includes("if(curvaNaUrl != null) h += '</div><div class=\"frx-trechos pix-modo\" data-pix=\"curva-botao\"><button type=\"button\" data-pi-curva")
    && tvWeb.includes("curvaNaUrl = new URLSearchParams(location.search).get('curva'), curvaLigada = curvaNaUrl === '1';"));
  t('TV web: a conta chega pela casa (curvaInteiraDoPacote) com a página e o pacote da Frenagem — a tela não calcula', tvWeb.includes('htmlCurvaInteira(FRci ? curvaInteiraDoPacote(frenagem.pagina(), FRci, P) : null, i,'));
}

console.log('\n' + ok + ' ok, ' + fail + ' falha' + (fail === 1 ? '' : 's'));
process.exit(fail ? 1 : 0);
