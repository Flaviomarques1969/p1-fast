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
// FORMATO DA FREADA (seções 5 e 6, 10/11 16h): a força de cada passagem desenhada = −G da série da Frenagem na janela
//   (varredura própria); marcos e medidas = os da Frenagem; a MELHOR (linha verde) = a passagem de menor custo do Ponto
//   ideal — uma passagem real, que a tela NÃO chama de «ideal» (Flávio 10/11 15h48: «ponto ideal é um ponto teórico»);
//   feita = a comparada mais recente; ideal teórico = REPASSE do gIdeal do Ponto ideal (um ponto por curva: G no miolo +
//   saída; «aprendendo» com menos de 5 voltas válidas), numa linha dourada própria. CONTROLES: sinal não trocado; a melhor entrando como feita; pico no metro da
//   pisada; gráfico sem os 30 m de antes.
// BARRA EM PÉ (seção 7, 10/11 16h05, pedido do Flávio: «na vertical e como uma barra que engrossa e emagrece conforme a
//   pressão»): os vértices da fita no desenho × os pontos {m, f} do pacote — largura = força em cada metro, mesma escala
//   nas duas barras, entrada embaixo, riscos no metro do marco. CONTROLES: largura fixa; feita em outra escala; feita com
//   a força de outra volta; de cabeça para baixo; cortada antes do «soltou»; borda inchando entre dois pontos.
// Casos montados: melhor sem retomada = curva fora com motivo; passagens iguais à melhor = sem elo; 30 passagens = só as
// 5 últimas contam e vira regra.
import { readFileSync, writeFileSync, unlinkSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import { criarFrenagemDaSessao, criarPontoIdealDaSessao } from '../web/command-box/cerebro/cerebro-tv-visoes.js';
import { criarCerebroGpsTv } from '../web/command-box/cerebro/cerebro-gps-tv.js';
import { carregarSessaoReplay } from '../web/command-box/replay-tv.js';
import { indexarSessao } from '../web/command-box/cerebro/cerebro-replay.js';
import { analisarFrenagemPorTrecho, IGUAL_S, MIN_TENDENCIA, FREOU_NO_PONTO_M, FREIO_G, SOLTOU_G } from '../web/command-box/cerebro/cerebro-frenagem-trecho.js';
import { analisarPontoIdeal, MELHORES_NA_TELA } from '../web/command-box/cerebro/cerebro-frenagem-custo.js';
import { analisarCurvaInteira, curvaInteiraDoPacote, PERNAS, TOP, FREADA_ANTES_M, FREADA_DEPOIS_M } from '../web/command-box/cerebro/cerebro-curva-inteira.js';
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
  t('desenho: uma linha de foco por perda do top, com a leitura', (h0.match(/data-ci="foco"/g) || []).length === C.top.length && C.top.every(x => h0.includes(x.acao.replace(/&/g, '&amp;'))));
  t('desenho: a ressalva (observação × regra) aparece junto do número', /data-ci="ressalva">Observação, não regra: \d+ passag/.test(h0));
  t('desenho: sem pacote → aviso, não tela quebrada', /curva-inteira-vazio/.test(htmlCurvaInteira(null, 0, null)) && /Ainda sem conta: nenhuma volta fechada/.test(htmlCurvaInteira({ ok: false, motivo: 'nenhuma volta fechada' }, 0, null)));
  t('desenho: sem mapa → diz que o mapa não está disponível e segue com os gráficos', /Mapa da pista indisponível/.test(htmlCurvaInteira(C, 0, { mapa: null })) && /data-pix="ci-barra"/.test(htmlCurvaInteira(C, 0, { mapa: null })) && /data-pix="ci-perda"/.test(htmlCurvaInteira(C, 0, { mapa: null })));
  const fonteTela = readFileSync(new URL('../web/command-box/curva-inteira-tela.js', import.meta.url), 'utf8');
  t('a tela só desenha: o módulo do desenho não importa conta nenhuma', !/^\s*import\s/m.test(fonteTela));
  const tvWeb = readFileSync(new URL('../_design-reference/mockup-command-box-vista-piloto.html', import.meta.url), 'utf8');
  t('TV web: conta e desenho importados pelo endereço por extenso (o montador do p1box só leva o que acha assim)',
    tvWeb.includes("from '/web/command-box/cerebro/cerebro-curva-inteira.js';") && tvWeb.includes("from '/web/command-box/curva-inteira-tela.js';"));
  t('TV web: o botão «Curva inteira» só nasce com ?curva= no endereço (não aprovado para o ar)', tvWeb.includes("if(curvaNaUrl != null) h += '</div><div class=\"frx-trechos pix-modo\" data-pix=\"curva-botao\"><button type=\"button\" data-pi-curva")
    && tvWeb.includes("curvaNaUrl = new URLSearchParams(location.search).get('curva'), curvaLigada = curvaNaUrl === '1';"));
  t('TV web: a conta chega pela casa (curvaInteiraDoPacote) com a página e o pacote da Frenagem — a tela não calcula', tvWeb.includes('htmlCurvaInteira(FRci ? curvaInteiraDoPacote(frenagem.pagina(), FRci, P) : null, i,'));
}

// ── 5. o formato da freada (o gráfico grande): força de freada da melhor passagem × a feita ──
console.log('5. formato da freada (força = G longitudinal com o sinal trocado; série e marcos do pacote da Frenagem)');
const TOL_F = 0.0051, TOL_M = 0.051;
const neg = (v) => (v == null ? null : -v);
const perto = (a, b, tol) => (a == null || b == null ? a == null && b == null : Math.abs(a - b) <= tol);
/** o G da série da Frenagem no metro m, por varredura (outro caminho que o da conta) */
function gNaSerie(pts, m) {
  let antes = null;
  for (const q of pts) {
    if (q.m === m) return q.g;
    if (q.m > m) return !antes || antes.g == null || q.g == null ? null : antes.g + (q.g - antes.g) * (m - antes.m) / (q.m - antes.m);
    antes = q;
  }
  return null;
}
/**
 * RÉGUA do formato da freada, pela FONTE: quem é a melhor = a de menor custo do Ponto ideal; as comparadas = a régua das pernas
 * (seção 1); a série de força, os marcos e as medidas = o pacote da Frenagem; o ideal teórico = o gIdeal do Ponto ideal.
 * → { erros, nPass, nPts }
 */
function divFreada(Cx, frx, pix, Rx) {
  const erros = []; let nPass = 0, nPts = 0;
  for (const c of Cx.trechos) {
    if (!c.ok) continue;
    const tp = pix.trechos.find(x => x.i === c.i), tf = frx.trechos.find(x => x.i === c.i), r = Rx.find(x => x.i === c.i), f = c.freada, onde = 'curva ' + c.i;
    const pfDe = (v) => tf.passagens.find(p => p.volta === v), seDe = (v) => (tf.series || []).find(s => s.volta === v);
    const desenha = (v) => { const pf = pfDe(v), se = seDe(v); return !!(pf && pf.freou && pf.pisou && pf.soltou && se && Array.isArray(se.pts)); };
    if (!desenha(tp.melhor.volta)) { if (f) erros.push(onde + ': a melhor não tem freada ou série e o pacote desenha assim mesmo'); continue; }
    if (!f) { erros.push(onde + ': a melhor tem freada e série e o pacote não traz o formato'); continue; }
    const esperadas = [tp.melhor.volta, ...r.comp.filter(desenha)];
    if (f.passagens.map(p => p.volta).join(',') !== esperadas.join(',')) erros.push(onde + ': desenhadas ' + f.passagens.map(p => p.volta).join(',') + ' ≠ ' + esperadas.join(',') + ' (a melhor do Ponto ideal + as comparadas que frearam)');
    if (f.passagens.filter(p => p.ref).length !== 1 || !f.passagens[0].ref || f.passagens[0].volta !== tp.melhor.volta) erros.push(onde + ': a melhor não é (só) a passagem de menor custo do Ponto ideal, V' + tp.melhor.volta);
    const feitaEsp = esperadas.length > 1 ? Math.max(...esperadas.slice(1)) : null;
    if (f.feita !== feitaEsp) erros.push(onde + ': feita V' + f.feita + ' ≠ V' + feitaEsp + ' (a comparada mais recente)');
    // janela: da pisada mais cedo − 30 m ao último «voltou a acelerar» + 30 m, arredondada para fora em 10 m, sem sair da série
    const pfs = esperadas.map(pfDe), eixo = tf.eixo || {};
    const minPis = Math.min(...pfs.map(p => p.pisou.m)), maxFim = Math.max(...pfs.map(p => Math.max(p.retomada && p.retomada.m != null ? p.retomada.m : p.soltou.m, p.soltou.m)));
    if (!((f.deM <= minPis - FREADA_ANTES_M + 1e-9 && f.deM > minPis - FREADA_ANTES_M - 10 - 1e-9) || f.deM === eixo.deM)) erros.push(onde + ': janela começa em ' + f.deM + ' m; a pisada mais cedo é ' + minPis + ' m');
    if (!((f.ateM >= maxFim + FREADA_DEPOIS_M - 1e-9 && f.ateM < maxFim + FREADA_DEPOIS_M + 10 + 1e-9) || f.ateM === eixo.ateM)) erros.push(onde + ': janela termina em ' + f.ateM + ' m; a última volta ao acelerador é ' + maxFim + ' m');
    if (!perto(f.guias.freioF, -FREIO_G, 1e-9) || !perto(f.guias.soltouF, -SOLTOU_G, 1e-9)) erros.push(onde + ': guias ' + JSON.stringify(f.guias) + ' ≠ as da Frenagem');
    const pfRef = pfDe(tp.melhor.volta);
    let fMax = null, fMin = null;
    for (const x of f.passagens) {
      const pf = pfDe(x.volta), se = seDe(x.volta);
      if (!pf || !se) continue;   // já acusada acima (desenhadas ≠ esperadas)
      nPass++;
      const esp = []; for (const q of se.pts) if (q.m >= f.deM && q.m <= f.ateM) esp.push(q);
      if (x.pts.length !== esp.length) erros.push(onde + ' V' + x.volta + ': ' + x.pts.length + ' pontos ≠ ' + esp.length + ' da série da Frenagem na janela');
      else for (let k = 0; k < esp.length; k++) {
        const a = x.pts[k], b = esp[k]; nPts++;
        if (a.m !== b.m || !perto(a.f, neg(b.g), TOL_F) || !perto(a.kmh, b.kmh, 1e-9)) { erros.push(onde + ' V' + x.volta + ' em ' + b.m + ' m: força ' + a.f + ' ≠ −(' + b.g + ') da série da Frenagem'); break; }
        if (b.g != null) { fMax = fMax == null ? -b.g : Math.max(fMax, -b.g); fMin = fMin == null ? -b.g : Math.min(fMin, -b.g); }
      }
      const mk = x.marcos;
      if (!perto(mk.pisou.m, pf.pisou.m, 1e-9) || !perto(mk.soltou.m, pf.soltou.m, 1e-9)) erros.push(onde + ' V' + x.volta + ': pisou/soltou ' + mk.pisou.m + '/' + mk.soltou.m + ' ≠ ' + pf.pisou.m + '/' + pf.soltou.m + ' da Frenagem');
      if (pf.pico ? !mk.pico || !perto(mk.pico.m, pf.pico.m, 1e-9) || !perto(mk.pico.f, neg(pf.pico.g), TOL_F) : !!mk.pico) erros.push(onde + ' V' + x.volta + ': pico ' + JSON.stringify(mk.pico) + ' ≠ o da Frenagem ' + JSON.stringify(pf.pico));
      for (const [nome, m] of [['pisou', pf.pisou.m], ['soltou', pf.soltou.m], ...(pf.pico && mk.pico ? [['pico', pf.pico.m]] : [])]) {
        if (!perto(mk[nome].fLinha, neg(gNaSerie(se.pts, m)), TOL_F)) erros.push(onde + ' V' + x.volta + ': o marco «' + nome + '» cai em ' + mk[nome].fLinha + ' G na linha ≠ ' + neg(gNaSerie(se.pts, m)));
      }
      const md = x.medidas;
      if (!perto(md.picoF, neg(pf.picoG), TOL_F) || !perto(md.mediaF, neg(pf.intensidadeG), TOL_F) || !perto(md.freioS, pf.duracaoS, 1e-9) || !perto(md.ataqueS, pf.ataqueS, 1e-9)) erros.push(onde + ' V' + x.volta + ': medidas ' + JSON.stringify(md) + ' ≠ as da Frenagem');
      if (x.ref) { if (x.vsRef !== null) erros.push(onde + ': a melhor traz diferença para ela mesma'); continue; }
      const d = x.vsRef, dif = (a, b) => (a == null || b == null ? null : a - b);
      const espD = { pisouM: [dif(pf.pisou.m, pfRef.pisou.m), TOL_M], soltouM: [dif(pf.soltou.m, pfRef.soltou.m), TOL_M], picoF: [dif(neg(pf.picoG), neg(pfRef.picoG)), TOL_F], mediaF: [dif(neg(pf.intensidadeG), neg(pfRef.intensidadeG)), TOL_F],
        freioS: [dif(pf.duracaoS, pfRef.duracaoS), TOL_F], ataqueS: [dif(pf.ataqueS, pfRef.ataqueS), TOL_F], minimaKmh: [dif(pf.minima ? pf.minima.kmh : null, pfRef.minima ? pfRef.minima.kmh : null), TOL_M] };
      if (!d) { erros.push(onde + ' V' + x.volta + ': sem a diferença para a melhor'); continue; }
      for (const [campo, [v, tol]] of Object.entries(espD)) if (!perto(d[campo], v, tol)) erros.push(onde + ' V' + x.volta + ' diferença ' + campo + ': ' + d[campo] + ' ≠ ' + v);
      if (d.foraDoPonto !== (Math.abs(pf.pisou.m - pfRef.pisou.m) > FREOU_NO_PONTO_M)) erros.push(onde + ' V' + x.volta + ': «fora do ponto» ' + d.foraDoPonto + ' com ' + (pf.pisou.m - pfRef.pisou.m).toFixed(1) + ' m de diferença');
    }
    if (!perto(f.fMax, fMax, TOL_F) || !perto(f.fMin, fMin, TOL_F)) erros.push(onde + ': topo/fundo da força ' + f.fMin + '…' + f.fMax + ' ≠ ' + fMin + '…' + fMax + ' da série');
    // ideal teórico: só repassado do Ponto ideal (gIdeal: um ponto por curva — G no miolo + saída — ou quanto falta)
    const G = tp.gIdeal, a = c.ideal;
    if (!G) { if (a) erros.push(onde + ' ideal: o Ponto ideal não traz o ideal teórico e o pacote traz'); }
    else if (!a) erros.push(onde + ' ideal: o Ponto ideal traz o ideal teórico e o pacote não repassa');
    else {
      for (const campo of ['vale', 'n', 'minimo', 'faltam', 'motivo', 'gTopo', 'kmhTopo']) if (a[campo] !== G[campo]) erros.push(onde + ' ideal ' + campo + ': ' + JSON.stringify(a[campo]) + ' ≠ ' + JSON.stringify(G[campo]) + ' do Ponto ideal');
      if (JSON.stringify(a.faixa) !== JSON.stringify(G.faixa)) erros.push(onde + ' ideal faixa: ' + JSON.stringify(a.faixa) + ' ≠ ' + JSON.stringify(G.faixa));
      const u = G.ultima, b = a.ultima;
      if (u ? !b || ['volta', 'g', 'kmh', 'onde', 'ganhoKmh'].some(q => b[q] !== u[q]) : !!b) erros.push(onde + ' ideal última: ' + JSON.stringify(b) + ' ≠ ' + JSON.stringify(u));
    }
    if (f.teorico !== undefined) erros.push(onde + ' ideal: o teórico antigo (pedaços de passagens reais) voltou ao pacote da freada');
  }
  return { erros, nPass, nPts };
}
{
  const dF = divFreada(C, FR, P, R);
  t('formato da freada: a régua mede (toda curva com a melhor e ao menos 1 comparada; ' + dF.nPass + ' passagens, ' + dF.nPts + ' pontos de força)',
    C.trechos.every(c => c.freada && c.freada.passagens.length >= 2) && dF.nPass >= C.trechos.length * 2 && dF.nPts >= dF.nPass * 50, { nPass: dF.nPass, nPts: dF.nPts });
  t('formato da freada: melhor, feita, janela, série de força, marcos, medidas e diferença = a fonte (Frenagem e Ponto ideal)', dF.erros.filter(e => !/ ideal/.test(e)).length === 0, dF.erros.filter(e => !/ ideal/.test(e)).slice(0, 6));
  t('ideal teórico: toda curva repassa o ponto do Ponto ideal sem mexer (na gravação de 31/10: ' + C.trechos.map(c => c.ideal ? c.ideal.n + '/' + c.ideal.minimo : '—').join(' ') + ' voltas válidas = aprendendo)',
    dF.erros.filter(e => / ideal/.test(e)).length === 0 && C.trechos.every(c => c.ideal && P.trechos.find(x => x.i === c.i).gIdeal && c.ideal.vale === false && c.ideal.motivo === 'aprendendo' && c.ideal.n < c.ideal.minimo && c.ideal.gTopo === null), dF.erros.filter(e => / ideal/.test(e)).slice(0, 4));
  t('força para cima = freio: o pico de toda passagem desenhada é positivo e passa da guia da pisada; guias 0 < soltou < pisou',
    C.trechos.every(c => c.freada.guias.soltouF > 0 && c.freada.guias.freioF > c.freada.guias.soltouF && c.freada.passagens.every(p => p.medidas.picoF > c.freada.guias.freioF && p.marcos.pico.f > 0)));
  // controles: a régua da freada tem de REPROVAR
  const mF1 = await contaMutada([['(g == null ? null : r2(-g) + 0)', '(g == null ? null : r2(g) + 0)']]);
  const e1 = divFreada(mF1.analisarCurvaInteira(pagina, FR, P), FR, P, R).erros;
  t('CONTROLE sinal da força não trocado (freio para baixo): reprova na série', e1.some(e => /força .* da série da Frenagem/.test(e)), e1.slice(0, 2));
  const mF2 = await contaMutada([['const comps = voltasComparadas.map(v => de(v, false)).filter(Boolean);', 'const comps = [...voltasComparadas, pfRef.volta].map(v => de(v, false)).filter(Boolean);']]);
  const e2 = divFreada(mF2.analisarCurvaInteira(pagina, FR, P), FR, P, R).erros;
  t('CONTROLE a melhor entrando como feita: reprova (desenhadas e feita)', e2.some(e => /desenhadas/.test(e)) && e2.some(e => /feita V/.test(e)), e2.slice(0, 2));
  const mF3 = await contaMutada([['pico: pf.pico ? { m: num(pf.pico.m),', 'pico: pf.pico ? { m: num(pf.pisou.m),']]);
  const e3 = divFreada(mF3.analisarCurvaInteira(pagina, FR, P), FR, P, R).erros;
  t('CONTROLE marco do pico posto no metro da pisada: reprova no pico', e3.some(e => /: pico /.test(e)), e3.slice(0, 2));
  const mF4 = await contaMutada([['export const FREADA_ANTES_M = 30;', 'export const FREADA_ANTES_M = 0;']]);
  const e4 = divFreada(mF4.analisarCurvaInteira(pagina, FR, P), FR, P, R).erros;
  t('CONTROLE gráfico começando em cima da pisada (sem os 30 m de antes): reprova na janela', e4.some(e => /janela começa/.test(e)), e4.slice(0, 2));
  const mF5 = await contaMutada([['vale: g.vale === true,', 'vale: true,']]);
  const e5 = divFreada(mF5.analisarCurvaInteira(pagina, FR, P), FR, P, R).erros;
  t('CONTROLE ideal teórico dado como valendo com menos de 5 voltas: reprova no repasse', e5.some(e => / ideal vale/.test(e)), e5.slice(0, 2));

  // casos montados
  const alvo = C.trechos[0], vSem = alvo.freada.feita, resto = alvo.freada.passagens.filter(p => !p.ref && p.volta !== vSem).map(p => p.volta);
  const frSemFreio = { ...FR, trechos: FR.trechos.map(tf => tf.i !== alvo.i ? tf : { ...tf, passagens: tf.passagens.map(p => p.volta === vSem ? { ...p, freou: false } : p) }) };
  const Cf = analisarCurvaInteira(pagina, frSemFreio, P), ff = Cf.trechos.find(c => c.i === alvo.i).freada;
  t('comparada sem freada medida: sai do gráfico e a feita passa a ser a comparada anterior', resto.length >= 1 && ff && !ff.passagens.some(p => p.volta === vSem) && ff.feita === Math.max(...resto)
    && divFreada(Cf, frSemFreio, P, regua(pagina, frSemFreio, P)).erros.length === 0, ff && { feita: ff.feita, desenhadas: ff.passagens.map(p => p.volta) });
  const frSemSerie = { ...FR, trechos: FR.trechos.map(tf => tf.i !== alvo.i ? tf : { ...tf, series: [] }) };
  const Cs = analisarCurvaInteira(pagina, frSemSerie, P), cs = Cs.trechos.find(c => c.i === alvo.i), hs = htmlCurvaInteira(Cs, Cs.trechos.indexOf(cs), { mapa: null });
  t('sem a série de força de uma curva: as pernas seguem medidas, o formato diz que não tem o que desenhar e a tela não quebra', cs.ok && cs.freada === null && cs.tipica
    && /Sem a série de força desta curva para desenhar/.test(hs) && !/NaN|undefined|Infinity/.test(hs) && /data-pix="ci-perda"/.test(hs) && divFreada(Cs, frSemSerie, P, regua(pagina, frSemSerie, P)).erros.length === 0);
  // 30 passagens: o apoio sintético copia as passagens mas NÃO a série de força; por isso a Frenagem é refeita em cima da
  // página multiplicada (o caminho da casa: a série nasce para toda volta medida) — senão a régua não teria o que medir
  const mult = multiplicarParaTeste(pagina, FR, 30), frM = analisarFrenagemPorTrecho(mult.pagina), piM = analisarPontoIdeal(mult.pagina, frM);
  const Cm = analisarCurvaInteira(mult.pagina, frM, piM), dM = divFreada(Cm, frM, piM, regua(mult.pagina, frM, piM)), medM = Cm.trechos.filter(c => c.ok && c.freada);
  t('30 passagens: a prova da freada mede (' + medM.length + ' curvas com formato, ' + dM.nPass + ' passagens conferidas)', Cm.ok && medM.length >= 3 && dM.nPass >= medM.length * 2 && medM.some(c => c.validas >= MIN_TENDENCIA), { curvas: medM.length, nPass: dM.nPass, validas: Cm.trechos.map(c => c.validas) });
  t('30 passagens: o formato da freada = a fonte e leva no máximo a melhor + ' + MELHORES_NA_TELA + ' comparadas (o gráfico não vira bagunça)',
    dM.erros.filter(e => !/ ideal/.test(e)).length === 0 && medM.every(c => c.freada.passagens.length <= MELHORES_NA_TELA + 1) && medM.some(c => c.freada.passagens.length === MELHORES_NA_TELA + 1), dM.erros.slice(0, 4));
  const valeM = Cm.trechos.filter(c => c.ideal && c.ideal.vale), semTopoM = Cm.trechos.filter(c => c.ideal && !c.ideal.vale && c.ideal.motivo === 'sem topo');
  t('30 passagens: o ideal teórico passa a valer (' + valeM.length + ' curvas com G e saída do topo; ' + semTopoM.length + ' ainda «sem topo») e o pacote = o do Ponto ideal',
    dM.erros.filter(e => / ideal/.test(e)).length === 0 && valeM.length >= 1 && semTopoM.length >= 1 && valeM.every(c => c.ideal.gTopo > 0 && c.ideal.kmhTopo > 0 && c.ideal.faixa && c.ideal.faixa[0] < c.ideal.gTopo && c.ideal.gTopo < c.ideal.faixa[1]),
    { vale: valeM.length, semTopo: semTopoM.length, erros: dM.erros.filter(e => / ideal/.test(e)).slice(0, 3) });
  const hM = medM.length ? htmlCurvaInteira(Cm, Cm.trechos.indexOf(medM[0]), { mapa: null }) : '';
  t('30 passagens: o desenho leva UMA barra da melhor e UMA da feita (as outras comparadas ficam nos botões, um por comparada), sem NaN', medM.length > 0 && !/NaN|undefined|Infinity/.test(hM)
    && (hM.match(/data-ci-linha="melhor"/g) || []).length === 1 && (hM.match(/data-ci-linha="feita"/g) || []).length === 1 && !/data-ci-linha="fundo"/.test(hM)
    && (hM.match(/data-ci-feita="/g) || []).length === medM[0].freada.passagens.length - 1);
}

// ── 6. o desenho do formato da freada ──
console.log('6. desenho do formato da freada (barras em pé, botões da feita, tabela)');
{
  const nn = (v, casas) => Math.abs(v).toFixed(casas).replace('.', ',');
  const sn = (v, casas) => (v < 0 ? '−' : '+') + nn(v, casas);
  const cel = (h, quem, k) => { const m = h.match(new RegExp('data-ci-cel="' + quem + '-' + k + '" style="[^"]*">(?:<span[^>]*>)?([^<]*)')); return m ? m[1] : null; };
  const marco = (h, quem, qual) => { const m = h.match(new RegExp('data-ci-marco="' + quem + '-' + qual + '"[^>]*>([^<]*)<')); return m ? m[1] : null; };
  const errosD = []; let nIdeal = 0;
  C.trechos.forEach((c, i) => {
    const h = htmlCurvaInteira(C, i, { mapa: null }), f = c.freada, I = f.passagens.find(p => p.ref), F = f.passagens.find(p => p.volta === f.feita), d = F.vsRef, onde = 'curva ' + c.i + ': ';
    if (!h.includes('data-ci="freada" data-ci-melhor="' + I.volta + '" data-ci-feita-volta="' + F.volta + '"')) errosD.push(onde + 'a caixa não diz melhor V' + I.volta + ' / feita V' + F.volta);
    if (!h.includes('data-ci-linha="melhor" data-ci-volta="' + I.volta + '"') || !h.includes('data-ci-linha="feita" data-ci-volta="' + F.volta + '"')) errosD.push(onde + 'falta a linha da melhor ou da feita');
    if (/data-ci-linha="fundo"/.test(h) || (h.match(/data-ci-linha="melhor"/g) || []).length !== 1 || (h.match(/data-ci-linha="feita"/g) || []).length !== 1) errosD.push(onde + 'barras ≠ uma da melhor + uma da feita');
    if (!h.includes('data-ci-linha="melhor-contorno" data-ci-volta="' + I.volta + '"')) errosD.push(onde + 'barras: falta o contorno da melhor por cima da feita');
    const bot = [...h.matchAll(/data-ci-feita="(\d+)" data-volta="(\d+)"/g)].map(m => m[1] + '=' + m[2]).join(',');
    if (bot !== f.passagens.filter(p => !p.ref).map(p => p.volta + '=' + p.volta).join(',')) errosD.push(onde + 'botões da feita ' + bot);
    const esp = { 'melhor-pisou': 'PISOU ' + nn(I.marcos.pisou.m, 0) + ' m', 'melhor-pico': 'PICO ' + nn(I.marcos.pico.f, 2) + ' G', 'melhor-soltou': 'SOLTOU ' + nn(I.marcos.soltou.m, 0) + ' m',
      'feita-pisou': 'PISOU ' + nn(F.marcos.pisou.m, 0) + ' m', 'feita-pico': 'PICO ' + nn(F.marcos.pico.f, 2) + ' G', 'feita-soltou': 'SOLTOU ' + nn(F.marcos.soltou.m, 0) + ' m' };
    for (const [q, txt] of Object.entries(esp)) { const [quem, qual] = q.split('-'); if (marco(h, quem, qual) !== txt) errosD.push(onde + 'marco ' + q + ' «' + marco(h, quem, qual) + '» ≠ «' + txt + '»'); }
    if ((h.match(/data-ci-marco="/g) || []).length !== 6) errosD.push(onde + 'marcos na régua ≠ 6');
    const tab = { 'melhor-0': nn(I.marcos.pisou.m, 0), 'melhor-1': nn(I.medidas.ataqueS, 2), 'melhor-2': nn(I.medidas.picoF, 2), 'melhor-3': nn(I.medidas.mediaF, 2), 'melhor-4': nn(I.medidas.freioS, 2), 'melhor-5': nn(I.marcos.soltou.m, 0),
      'feita-0': nn(F.marcos.pisou.m, 0), 'feita-1': nn(F.medidas.ataqueS, 2), 'feita-2': nn(F.medidas.picoF, 2), 'feita-3': nn(F.medidas.mediaF, 2), 'feita-4': nn(F.medidas.freioS, 2), 'feita-5': nn(F.marcos.soltou.m, 0),
      'dif-0': d.foraDoPonto ? nn(d.pisouM, 0) : 'no ponto', 'dif-2': Math.abs(d.picoF) <= 0.004 ? 'igual' : sn(d.picoF, 2), 'dif-4': Math.abs(d.freioS) <= IGUAL_S ? 'igual' : sn(d.freioS, 2) };
    for (const [q, txt] of Object.entries(tab)) { const [quem, k] = q.split('-'); if (cel(h, quem, k) !== txt) errosD.push(onde + 'tabela ' + q + ' «' + cel(h, quem, k) + '» ≠ «' + txt + '» do pacote'); }
    // a linha do IDEAL TEÓRICO (um ponto calculado pelo Ponto ideal): na gravação de 31/10 = «aprendendo: n de 5»
    const li = h.match(/<div data-ci="ideal-teorico" data-ci-ideal="([^"]*)"[^>]*>(.*?)<\/div>/), liTxt = li ? li[2].replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim() : null;
    if (!li || li[1] !== 'aprendendo' || !liTxt.startsWith('IDEAL TEÓRICO DA CURVA') || !liTxt.includes('aprendendo: ' + c.ideal.n + ' de ' + c.ideal.minimo + ' voltas válidas')) errosD.push(onde + 'IDEAL TEÓRICO: «' + liTxt + '» ≠ aprendendo ' + c.ideal.n + ' de ' + c.ideal.minimo);
    if (/data-ci-cel="teorico-|data-ci="teorico-/.test(h)) errosD.push(onde + 'IDEAL TEÓRICO: a linha antiga (pedaços de passagens reais) voltou à tabela');
    nIdeal++;
    for (const tag of ['div', 'svg', 'span', 'b', 'i', 'small', 'button', 'g', 'text']) {
      const a = (h.match(new RegExp('<' + tag + '\\b', 'g')) || []).length, b = (h.match(new RegExp('</' + tag + '>', 'g')) || []).length;
      if (a !== b) errosD.push(onde + '<' + tag + '> abre ' + a + ' e fecha ' + b);
    }
    if (/NaN|undefined|Infinity/.test(h)) errosD.push(onde + 'NaN/undefined no desenho');
  });
  t('desenho da freada: em toda curva há uma barra da melhor (verde) e uma da feita (laranja), o contorno da melhor por cima da feita e um botão por comparada', !errosD.some(e => /caixa|linha da|barras|botões/.test(e)), errosD.filter(e => /caixa|linha da|barras|botões/.test(e)).slice(0, 4));
  t('desenho da freada: PISOU · PICO · SOLTOU da melhor e da feita na régua = os do pacote', !errosD.some(e => /marco/.test(e)), errosD.filter(e => /marco/.test(e)).slice(0, 4));
  t('desenho da freada: a tabela melhor × feita × diferença mostra os números do pacote', !errosD.some(e => /tabela/.test(e)), errosD.filter(e => /tabela/.test(e)).slice(0, 4));
  t('desenho da freada: toda curva traz a linha IDEAL TEÓRICO DA CURVA com o estado do pacote («aprendendo: n de 5» nas ' + nIdeal + ' curvas de 31/10) e a linha antiga não volta', nIdeal === C.trechos.length && !errosD.some(e => /IDEAL TEÓRICO/.test(e)), errosD.filter(e => /IDEAL TEÓRICO/.test(e)).slice(0, 3));
  {
    // com 30 passagens (o ideal vale em algumas curvas): os números da linha = os do pacote; «sem topo» diz que não formou topo
    const mult6 = multiplicarParaTeste(pagina, FR, 30), fr6 = analisarFrenagemPorTrecho(mult6.pagina), pi6 = analisarPontoIdeal(mult6.pagina, fr6), C6 = analisarCurvaInteira(mult6.pagina, fr6, pi6);
    const linhaDe = (Cx, i) => { const m = htmlCurvaInteira(Cx, i, { mapa: null }).match(/<div data-ci="ideal-teorico" data-ci-ideal="([^"]*)"[^>]*>(.*?)<\/div>/); return m ? [m[1], m[2].replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim()] : [null, '']; };
    const ONDE = { faltou: 'faltou G', ponto: 'no ponto', passou: 'passou do ponto' }, e6 = []; let nV = 0, nS = 0;
    C6.trechos.forEach((c, i) => {
      if (!c.ok || !c.ideal) return;
      const [est, txt] = linhaDe(C6, i), I6 = c.ideal;
      if (I6.vale) {
        nV++;
        const partes = ['G no miolo ' + nn(I6.gTopo, 2), 'saída ' + nn(I6.kmhTopo, 1) + ' km/h', 'faixa ' + nn(I6.faixa[0], 2) + '–' + nn(I6.faixa[1], 2) + ' G'];
        if (I6.ultima) partes.push('V' + I6.ultima.volta + ' fez ' + nn(I6.ultima.g, 2) + ' G: ' + ONDE[I6.ultima.onde] + (I6.ultima.ganhoKmh > 0 ? ' (+' + nn(I6.ultima.ganhoKmh, 1) + ' km/h, estimativa)' : ''));
        if (est !== 'vale' || partes.some(x => !txt.includes(x))) e6.push('curva ' + c.i + ': «' + txt + '» ≠ ' + partes.join(' · '));
      } else if (I6.motivo === 'sem topo') { nS++; if (est !== 'sem-topo' || !txt.includes('as ' + I6.n + ' voltas válidas ainda não formam um topo')) e6.push('curva ' + c.i + ' sem topo: «' + txt + '»'); }
    });
    t('desenho da freada: com o ideal valendo, a linha mostra o G no miolo, a saída, a faixa e onde a última volta ficou = o pacote (' + nV + ' curvas); sem topo, diz que não formou (' + nS + ')', nV >= 1 && nS >= 1 && e6.length === 0, e6.slice(0, 3));
    // CONTROLE: desenho que troca o G pela saída → a régua da linha reprova
    const fonteTela6 = readFileSync(new URL('../web/command-box/curva-inteira-tela.js', import.meta.url), 'utf8'), de6 = "it('G no miolo ' + forte(n(I.gTopo, 2)))";
    const arq6 = new URL('../web/command-box/.mut-curva-inteira-tela6-' + process.pid + '.js', import.meta.url);
    let ruim6 = 0;
    if (fonteTela6.includes(de6)) {
      writeFileSync(arq6, fonteTela6.replace(de6, "it('G no miolo ' + forte(n(I.kmhTopo, 2)))"));
      try {
        const M6 = await import(arq6.href);
        C6.trechos.forEach((c, i) => { if (c.ok && c.ideal && c.ideal.vale) { const m = M6.htmlCurvaInteira(C6, i, { mapa: null }).match(/<div data-ci="ideal-teorico"[^>]*>(.*?)<\/div>/); if (!m || !m[1].replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').includes('G no miolo ' + nn(c.ideal.gTopo, 2))) ruim6++; } });
      } finally { unlinkSync(arq6); }
    }
    t('CONTROLE: linha do ideal mostrando a saída no lugar do G → a régua reprova', ruim6 >= 1, ruim6);
  }
  t('desenho da freada: toda etiqueta abre e fecha (div, svg, span, b, i, small, button, g, text) e não há NaN', !errosD.some(e => /abre|NaN/.test(e)), errosD.filter(e => /abre|NaN/.test(e)).slice(0, 4));
  const c0 = C.trechos[0], outra = c0.freada.passagens.find(p => !p.ref && p.volta !== c0.freada.feita);
  const hO = outra ? htmlCurvaInteira(C, 0, { mapa: null, feita: outra.volta }) : '';
  t('desenho da freada: escolher outra volta (ctx.feita) troca a feita no gráfico, na tabela e no botão marcado', !!outra && hO.includes('data-ci-feita-volta="' + outra.volta + '"')
    && hO.includes('data-ci-linha="feita" data-ci-volta="' + outra.volta + '"') && hO.includes('FEITA V' + outra.volta) && cel(hO, 'feita', 0) === nn(outra.marcos.pisou.m, 0)
    && hO.includes('data-ci-linha="melhor" data-ci-volta="' + c0.refVolta + '"'));
  t('desenho da freada: pedir como feita a própria melhor ou uma volta que não existe cai na feita do pacote', [c0.refVolta, 99].every(v => htmlCurvaInteira(C, 0, { mapa: null, feita: v }).includes('data-ci-feita-volta="' + c0.freada.feita + '"')));
  // o NOME (Flávio 10/11 15h48: «ponto ideal é um ponto teórico», não «o melhor ponto já passado pelo piloto»): a passagem
  // real de menor custo aparece como MELHOR; a palavra «ideal» só pode aparecer no nome da aba/pacote «Ponto ideal» e
  // na linha dourada IDEAL TEÓRICO DA CURVA (o ponto calculado, que é o que ele chama de ideal)
  const textoDe = (h) => h.replace(/<div data-ci="ideal-teorico".*?<\/div>/g, ' ').replace(/<[^>]*>/g, ' ');   // a linha do ponto teórico pode dizer «ideal»
  const comIdeal = C.trechos.map((c, i) => textoDe(htmlCurvaInteira(C, i, { mapa: null })).replace(/Ponto ideal/g, '')).filter(x => /ideal/i.test(x)).length;
  t('nome: em nenhuma curva a tela chama a melhor passagem (real) de «ideal»; ela aparece como MELHOR V<n>', comIdeal === 0
    && C.trechos.every((c, i) => { const x = textoDe(htmlCurvaInteira(C, i, { mapa: null })); return x.includes('MELHOR · V' + c.refVolta) && x.includes('MELHOR V' + c.refVolta); }), comIdeal);
  t('CONTROLE do nome: a régua acusa quando a palavra volta numa passagem real (texto «IDEAL V3» de exemplo) e aceita o nome da aba e a linha do ponto teórico', /ideal/i.test(textoDe('<b>IDEAL V3</b>').replace(/Ponto ideal/g, ''))
    && !/ideal/i.test(textoDe('<small>conta do Ponto ideal</small>').replace(/Ponto ideal/g, '')) && !/ideal/i.test(textoDe('<div data-ci="ideal-teorico" data-ci-ideal="vale"><b>IDEAL TEÓRICO DA CURVA</b></div>')));
  const h0 = htmlCurvaInteira(C, 0, { mapa: null });
  t('desenho da freada: diz de onde vem a força e que a pressão de pedal não vem na gravação', /força medida pelo RaceBox \(G\)/.test(h0) && /pressão de pedal não vem na gravação/.test(h0));
}

// ── 7. a barra em pé (Flávio 10/11 16h05: «na vertical e como uma barra que engrossa e emagrece conforme a pressão») ──
// RÉGUA PELA FONTE: os pontos {m, f} de cada passagem no pacote × os vértices da fita no desenho. A largura em cada metro
// tem de ser a força daquele metro, na mesma escala nas duas barras; a entrada fica embaixo (mais metros = mais alto).
console.log('7. barra da freada em pé: largura = força do pacote em cada metro, mesma escala, entrada embaixo');
{
  const fonteTela = readFileSync(new URL('../web/command-box/curva-inteira-tela.js', import.meta.url), 'utf8');
  async function telaMutada(trocas) {
    let s = fonteTela;
    for (const [de, para] of trocas) { if (!s.includes(de)) throw new Error('mutação não achou: ' + de); s = s.replace(de, para); }
    const arq = new URL('../web/command-box/.mut-curva-inteira-tela-' + process.pid + '-' + Math.random().toString(36).slice(2) + '.js', import.meta.url);
    writeFileSync(arq, s);
    try { return await import(arq.href); } finally { unlinkSync(arq); }
  }
  const TOL_LARG = 0.25, TOL_EIXO = 0.15, TOL_Y = 0.11;   // o desenho arredonda cada coordenada a 0,1 (de 1000)
  /** lê uma fita: por trecho fechado (Z), os vértices na ordem dos pontos {xe, xd, y} + se a curva entre dois pontos passa da largura deles */
  const lerFita = (d) => {
    const V = []; let passa = 0;
    for (const seg of d.split('Z')) {
      if (!seg.trim()) continue;
      const pts = []; let ant = null;
      for (const m of seg.matchAll(/([MLC])([^MLCZ]*)/g)) {
        const v = m[2].trim().split(/[\s,]+/).map(Number), fim = [v[v.length - 2], v[v.length - 1]];
        if (v.some(x => !Number.isFinite(x))) return null;
        if (m[1] === 'C' && ant) { const lo = Math.min(ant[0], fim[0]) - 0.051, hi = Math.max(ant[0], fim[0]) + 0.051; if (v[0] < lo || v[0] > hi || v[2] < lo || v[2] > hi) passa++; }
        pts.push(fim); ant = fim;
      }
      if (pts.length % 2) return null;
      const nP = pts.length / 2;
      for (let k = 0; k < nP; k++) V.push({ xe: pts[k][0], y: pts[k][1], xd: pts[2 * nP - 1 - k][0], yd: pts[2 * nP - 1 - k][1] });
    }
    return { V, passa };
  };
  const caminhoDe = (h, quem) => { const m = h.match(new RegExp('<path d="([^"]*)"[^>]*data-ci-linha="' + quem + '"')); return m ? m[1] : null; };
  const pistaDe = (h, quem) => { const m = h.match(new RegExp('<rect x="(-?[\\d.]+)" y="0" width="([\\d.]+)" height="1000"[^>]*data-ci-pista="' + quem + '"')); return m ? { cx: Number(m[1]) + Number(m[2]) / 2, meia: Number(m[2]) / 2 } : null; };
  /** mede UMA tela (uma curva, uma feita) contra o pacote: devolve os erros e quantos pontos conferiu */
  const medirBarra = (h, c, feitaVolta) => {
    const f = c.freada, I = f.passagens.find(p => p.ref), F = f.passagens.find(p => p.volta === feitaVolta), e = []; let nPts = 0;
    const jan = h.match(/data-ci="ci-barra" data-ci-janela="(-?[\d.]+) (-?[\d.]+)" data-ci-topo="([\d.]+)"/);
    if (!jan) return { e: ['janela: o desenho não tem a barra'], nPts };
    const y0 = Number(jan[1]), y1 = Number(jan[2]), topo = Number(jan[3]);
    const Yesp = (m) => 1000 * (1 - (m - y0) / (y1 - y0));
    for (const p of f.passagens) if (p.marcos.pisou.m < y0 || p.marcos.soltou.m > y1) e.push('janela: a freada da V' + p.volta + ' (' + p.marcos.pisou.m + ' → ' + p.marcos.soltou.m + ' m) não cabe em ' + y0 + ' → ' + y1);
    if (!(y1 > y0) || y0 < f.deM - 1e-9 || y1 > f.ateM + 1e-9) e.push('janela: ' + y0 + ' → ' + y1 + ' fora da janela da conta ' + f.deM + ' → ' + f.ateM);
    if (topo < f.fMax) e.push('escala: o topo (' + topo + ' G) é menor que a maior força da curva (' + f.fMax + ' G)');
    const leg = h.match(/largura da barra = força de freada · de borda a borda = ([\d,]+) G/);
    if (!leg || leg[1] !== topo.toFixed(1).replace('.', ',')) e.push('escala: a legenda não diz que de borda a borda são ' + topo + ' G');
    const pM = pistaDe(h, 'melhor'), pF = pistaDe(h, 'feita');
    if (!pM || !pF) return { e: e.concat(['escala: falta a pista da melhor ou da feita']), nPts };
    if (Math.abs(pM.meia - pF.meia) > 1e-6) e.push('escala: as duas pistas têm larguras diferentes (' + pM.meia + ' × ' + pF.meia + ')');
    for (const [quem, p, pista] of [['melhor', I, pM], ['feita', F, pF], ['melhor-contorno', I, pF]]) {
      const d = caminhoDe(h, quem), L = d ? lerFita(d) : null;
      if (!L) { e.push('largura: ' + quem + ' sem barra legível'); continue; }
      const esp = []; let run = [];
      for (const q of p.pts.filter(q => q.m >= y0 - 1e-9 && q.m <= y1 + 1e-9)) { if (q.f == null) { if (run.length > 1) esp.push(...run); run = []; } else run.push(q); }
      if (run.length > 1) esp.push(...run);
      if (L.V.length !== esp.length || !esp.length) { e.push('largura: ' + quem + ' tem ' + L.V.length + ' pontos na barra ≠ ' + esp.length + ' do pacote na janela'); continue; }
      if (L.passa) e.push('suave: ' + quem + ' — em ' + L.passa + ' trechos a curva passa da largura dos dois pontos medidos');
      let ruim = 0, ex = null;
      esp.forEach((q, k) => {
        const v = L.V[k], meiaEsp = pista.meia * Math.max(0, Math.min(topo, q.f)) / topo;
        const okL = Math.abs((v.xd - v.xe) - 2 * meiaEsp) <= TOL_LARG, okE = Math.abs((v.xd + v.xe) / 2 - pista.cx) <= TOL_EIXO, okY = Math.abs(v.y - Yesp(q.m)) <= TOL_Y && Math.abs(v.yd - v.y) <= 1e-6;
        if (!okL || !okE || !okY) { ruim++; if (!ex) ex = (!okY ? 'metro' : !okL ? 'largura' : 'eixo') + ' em ' + q.m + ' m (força ' + q.f + ' G): barra ' + (v.xd - v.xe).toFixed(1) + ' × esperado ' + (2 * meiaEsp).toFixed(1) + ', altura ' + v.y + ' × ' + Yesp(q.m).toFixed(1); }
        nPts++;
      });
      if (ruim) e.push('largura: ' + quem + ' V' + p.volta + ' — ' + ruim + ' de ' + esp.length + ' pontos não seguem a força do pacote; ' + ex);
    }
    for (const [quem, p] of [['melhor', I], ['feita', F]]) for (const qual of ['pisou', 'pico', 'soltou']) {
      const m = h.match(new RegExp('<path d="([^"]*)"[^>]*data-ci-risco="' + quem + '-' + qual + '"')), v = m ? m[1].split(/[ML\s]+/).filter(Boolean).map(Number) : null;
      if (!v || v.length !== 6) { e.push('risco: falta o risco ' + quem + '-' + qual); continue; }
      const yE = Math.max(0, Math.min(1000, Yesp(p.marcos[qual].m)));
      if (Math.abs(v[3] - yE) > TOL_Y || Math.abs(v[5] - yE) > TOL_Y) e.push('risco: ' + quem + '-' + qual + ' na altura ' + v[5] + ' × ' + yE.toFixed(1) + ' do metro ' + p.marcos[qual].m);
    }
    return { e, nPts };
  };
  /** todas as curvas × todas as comparadas como feita, com o desenho dado */
  const medirTudo = (desenhar) => {
    const erros = []; let nPts = 0, telas = 0;
    C.trechos.forEach((c, i) => {
      if (!c.ok || !c.freada) return;
      for (const p of c.freada.passagens.filter(p => !p.ref)) {
        const r = medirBarra(desenhar(C, i, { mapa: null, feita: p.volta }), c, p.volta);
        erros.push(...r.e.map(x => 'curva ' + c.i + ' feita V' + p.volta + ' · ' + x)); nPts += r.nPts; telas++;
      }
    });
    return { erros, nPts, telas };
  };
  const B = medirTudo(htmlCurvaInteira), de = (re) => B.erros.filter(x => re.test(x));
  const minPts = C.trechos.filter(c => c.ok && c.freada).reduce((a, c) => a + c.freada.passagens.filter(p => !p.ref).length * 3 * 20, 0);
  t('barra: a largura em cada metro = a força do pacote, na melhor, na feita e no contorno da melhor (' + B.nPts + ' pontos em ' + B.telas + ' telas: 7 curvas × cada comparada como feita)',
    B.telas >= 7 && B.nPts >= minPts && de(/largura:|suave:/).length === 0, { nPts: B.nPts, minPts, erros: de(/largura:|suave:/).slice(0, 3) });
  t('barra: a janela em pé contém a freada de todas as passagens da curva e as duas barras usam a mesma escala, que a legenda diz', de(/janela:|escala:/).length === 0, de(/janela:|escala:/).slice(0, 3));
  t('barra: os riscos PISOU · PICO · SOLTOU ficam na altura do metro de cada marco do pacote', de(/risco:/).length === 0, de(/risco:/).slice(0, 3));
  // CONTROLES: o desenho errado de propósito → a régua tem de reprovar
  const reprova = async (trocas, re) => { const M = await telaMutada(trocas); return medirTudo(M.htmlCurvaInteira).erros.filter(x => re.test(x)).length; };
  const MEIA_CERTA = 'MEIA_PISTA * Math.max(0, Math.min(topo, f)) / topo', FITA_CERTA = 'fita(naJanela(L.p), L.cx, meia, Y)';
  const c1 = await reprova([[MEIA_CERTA, 'MEIA_PISTA * 0.5']], /largura:/);
  t('CONTROLE: barra de largura fixa (não acompanha a força) → a régua reprova', c1 > 0, c1);
  const c2 = await reprova([[FITA_CERTA, "fita(naJanela(L.p), L.cx, L.quem === 'feita' ? (f) => meia(f) * 1.3 : meia, Y)"]], /largura: feita/);
  t('CONTROLE: a feita desenhada 30% mais larga que a melhor (escalas diferentes) → a régua reprova', c2 > 0, c2);
  const c3 = await reprova([[FITA_CERTA, 'fita(naJanela(R.melhor), L.cx, meia, Y)']], /largura: feita/);
  t('CONTROLE: a barra da feita desenhada com a força de outra volta → a régua reprova', c3 > 0, c3);
  const c4 = await reprova([['const Y = (m) => 1 - (m - y0) / (y1 - y0);', 'const Y = (m) => (m - y0) / (y1 - y0);']], /largura:|risco:/);
  t('CONTROLE: barra de cabeça para baixo (entrada em cima) → a régua reprova', c4 > 0, c4);
  const c5 = await reprova([['const FOLGA_DEPOIS_M = 20;', 'const FOLGA_DEPOIS_M = -60;']], /janela:/);
  t('CONTROLE: barra cortada antes de ele soltar o freio → a régua reprova', c5 > 0, c5);
  const c6 = await reprova([['const lo = Math.min(a[0], b[0]), hi = Math.max(a[0], b[0]), pr = (v) => Math.max(lo, Math.min(hi, v));', 'const pr = (v) => v + 6;']], /suave:/);
  t('CONTROLE: curva da borda inchando entre dois pontos medidos → a régua reprova', c6 > 0, c6);
}

console.log('\n' + ok + ' ok, ' + fail + ' falha' + (fail === 1 ? '' : 's'));
process.exit(fail ? 1 : 0);
