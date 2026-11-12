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
// SÓLIDO EM PÉ (seção 7; Flávio 10/11 16h05: «na vertical e como uma barra que engrossa e emagrece conforme a pressão»;
//   ~16h55: «em 3D ultra premium»): UMA forma cheia (a feita) + o contorno da melhor no MESMO eixo e na MESMA escala; os
//   vértices da forma no desenho × os pontos {m, fs} do pacote — espessura = a força alisada em cada metro, entrada
//   embaixo, risco e anel no metro do marco. CONTROLES: largura fixa; feita em outra escala; feita com a força de outra
//   volta; força bruta no lugar da alisada; melhor fora do eixo; de cabeça para baixo; cortada antes do «soltou»; borda
//   inchando entre dois pontos; risco fora do metro.
// FORMA (seção 5; 11/11 a média de 12 m virou MEDIANA DE 5 LEITURAS): `fs` de cada ponto = −gf da série INTEIRA da Frenagem
//   (a mediana em si é provada por outro caminho, das leituras cruas, em tests/node-smoke-tv-frenagem-trecho.mjs seção 10);
//   CONTROLES: força crua no lugar da mediana; a média de 12 m de antes.
// LINHA DO TEMPO (seção 11, 11/11): cada passagem repassa o `tempo` da Frenagem sem mexer; a tela tem os botões Forma |
//   Tempo, as duas vistas no HTML, e na vista Tempo cada linha e cada marco no segundo do pacote, alinhados no «tirou o
//   pé». CONTROLES: marcos da melhor e da feita trocados; linha deslocada 0,1 s; a vista do tempo sem o palco.
// ROLAGEM (seção 8; ~16h55: «Resgata também o painel de rolagem»): o pacote leva o MESMO objeto do Ponto ideal; a tela
//   mostra a mediana de cada curva na ordem do pacote, a última volta e a meta. CONTROLES: última no lugar da mediana
//   (barra e número); ordem trocada; pacote com a ordem mexida.
// TELA ÚNICA FORA DE DIA DE PISTA (seção 9; 10/11 18h15): com a TV em repouso a tela mostra a Curva inteira do ÚLTIMO DIA
//   gravado (sessões juntas), feita sobre a página e a Frenagem daquele dia, que a casa devolve (fontesDoPontoDoDia).
//   CONTROLES: pacote que não é do dia → sem origem; página de uma sessão só com o pacote do dia; ligação antiga na TV.
// COLUNA DO MEIO (seção 10; painel p1fast-ponto-tela-unica-1832 = B e ~19h15 «no mesmo padrão gráfico do formato da
//   freada»): «Onde freou × quanto custou», «Curva rápida × saída forte» e a faixa das passagens = REPASSE do pacote do
//   Ponto ideal — as voltas (5 melhores ∪ 5 últimas ∪ a FEITA do sólido), o lugar de cada ponto pela escala que o quadro
//   declara, o sentido dos eixos, as cores pela legenda e os números da faixa; a FEITA aparece SEMPRE nas 3 peças, também
//   a que não é das 5 melhores nem das 5 últimas, e a escala do gráfico B abre até ela com folga (caso montado: cópia do
//   pacote com a saída 6 km/h abaixo, ou a curva 0,5 s mais lenta, que o enquadramento). NOMES DAS VOLTAS: régua em nó
//   da caixa de cada nome, ponto e texto fixo em 20 tamanhos de quadro (os que a tela promete + os medidos no Chrome).
//   CONTROLES: eixo trocado (A e B); volta de fora; valor de outra volta (ponto e faixa); melhor sem verde; feita de fora
//   que não entra; escala que não abre (as duas, só a saída, só a curva) e que abre sem folga; `rotular` sem olhar os
//   pontos e sem olhar os nomes; nome do ideal em lugar fixo.
//   FAIXA DAS PASSAGENS NA TV 16:9 (auditoria 10/11): em dia de pista o rótulo da linha vai sem a unidade, todo número
//   cabe na própria casa e fica a pelo menos 0,8 de uma letra do vizinho — largura de cada casa refeita pelo que a tela
//   emite (colunas, letra e respiro do estilo, texto) e por larguras medidas no Chrome sem janela. CONTROLES: a unidade
//   de volta no rótulo (a tela de antes do acerto); letra de 12 px.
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
import { analisarCurvaInteira, curvaInteiraDoPacote, PERNAS, TOP, FREADA_ANTES_M, FREADA_DEPOIS_M, FILTRO_LEITURAS } from '../web/command-box/cerebro/cerebro-curva-inteira.js';
import { htmlCurvaInteira, htmlPontoIdealGrade, htmlFrenagemPecas, botoesDasVoltas, alternarModo, MODO_PADRAO, vistaDaFreada } from '../web/command-box/curva-inteira-tela.js';
import { multiplicarParaTeste } from './apoio-ponto-ideal-sintetico.mjs';
import { telaUnicaDoPonto, plantarNaVisaoPonto } from './apoio-ponto-tela-unica.mjs';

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

// ── apoio das seções de desenho: a tela com um trecho trocado de propósito (controles) e os leitores de texto ──
const fonteTela = readFileSync(new URL('../web/command-box/curva-inteira-tela.js', import.meta.url), 'utf8');
async function telaMutada(trocas) {
  let s = fonteTela;
  for (const [de, para] of trocas) { if (!s.includes(de)) throw new Error('mutação da tela não achou: ' + de); s = s.replace(de, para); }
  const arq = new URL('../web/command-box/.mut-curva-inteira-tela-' + process.pid + '-' + Math.random().toString(36).slice(2) + '.js', import.meta.url);
  writeFileSync(arq, s);
  try { return await import(arq.href); } finally { unlinkSync(arq); }
}
const nn = (v, casas) => Math.abs(v).toFixed(casas).replace('.', ',');
const sn = (v, casas) => (v < 0 ? '−' : '+') + nn(v, casas);
const curtoT = (nome) => String(nome || '').replace(/^CURVA\s+(DA\s+|DO\s+)?/i, '');
const escT = (x) => String(x).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const ETIQUETAS = ['div', 'svg', 'span', 'b', 'i', 'small', 'button', 'g', 'p', 'em', 'strong', 'u', 'style', 'defs', 'clipPath', 'linearGradient', 'filter'];
/** as etiquetas que abrem e não fecham (ou o contrário) numa tela */
const abreFecha = (h) => ETIQUETAS.filter(tag => (h.match(new RegExp('<' + tag + '\\b', 'g')) || []).length !== (h.match(new RegExp('</' + tag + '>', 'g')) || []).length);
const ROTULO_PERNA = { freada: 'FREADA', meio: 'MEIO', saida: 'SAÍDA' }, NOME_PERNA_T = { freada: 'freada', meio: 'meio', saida: 'saída + reta' };

/** lê a caixa «Onde o tempo vaza» de uma tela: a soma, as 3 pernas, as linhas de foco e o bloco da curva escolhida */
function lerVaza(h) {
  const um = (re) => { const m = h.match(re); return m ? m.slice(1) : null; };
  return {
    soma: (um(/data-ci="soma">([^<]*)<i>s<\/i>/) || [null])[0],
    pernas: PERNAS.map(q => (um(new RegExp('data-ci-perna-soma="' + q + '"><i [^>]*></i>([^<]*)<b>([^<]*)</b></span>')) || []).join('|')),
    focos: [...h.matchAll(/<div class="cif-foco( sel)?" data-curva="(-?\d+)" data-ci="foco"><span>(\d+)<\/span><b>([^<]*)<\/b><em>([^<]*)<\/em><strong>([^<]*)<i>s<\/i><\/strong><p data-ci="foco-leitura">([^<]*)<\/p><\/div>/g)]
      .map(m => [m[1] ? 'sel' : '', m[2], m[3], m[4], m[5], m[6], m[7]].join('|')),
    nFocos: (h.match(/data-ci="foco"/g) || []).length,
    escolhida: (um(/<div class="cif-esc" data-curva="(-?\d+)" data-ci="escolhida"><div class="cif-esc-t"><span class="cif-rot">Curva escolhida<\/span><b>([^<]*)<\/b><\/div>/) || []).join('|'),
    pernasEsc: PERNAS.map(q => { const m = um(new RegExp('<span( class="elo")? data-ci-perna="' + q + '">([^<]*)<b>([^<]*)</b></span>')); return m ? [m[0] ? 'elo' : '', m[1], m[2]].join('|') : null; }),
    elo: (um(/<p data-ci="elo" data-ci-elo="([^"]*)">([^<]*)<\/p>/) || []).join('|'),
    ressalva: (um(/<small data-ci="ressalva">([^<]*)<\/small>/) || [null])[0],
  };
}
/** o que a caixa «Onde o tempo vaza» TEM de mostrar com a curva de índice i escolhida, pelo pacote (que a seção 1 prova contra a régua) */
function vazaEsperada(Cx, i) {
  const c = Cx.trechos[i], nC = c.ok && c.tipica ? c.comparadas.length : 0;
  return {
    soma: sn(Cx.soma.total, 2),
    pernas: PERNAS.map(q => NOME_PERNA_T[q] + '|' + sn(Cx.soma[q], 2)),
    focos: Cx.top.map((x, k) => [x.i === c.i ? 'sel' : '', Cx.trechos.findIndex(q => q.i === x.i), k + 1, escT(curtoT(x.nome)), ROTULO_PERNA[x.perna], sn(x.s, 2), escT(x.acao)].join('|')),
    nFocos: Cx.top.length,
    escolhida: i + '|' + escT(curtoT(c.nome)),
    pernasEsc: c.ok && c.tipica ? PERNAS.map(q => [c.elo && c.elo.perna === q ? 'elo' : '', NOME_PERNA_T[q] + ' ', sn(c.tipica[q], 2)].join('|')) : PERNAS.map(() => null),
    elo: c.ok && c.tipica ? (c.elo ? c.elo.perna + '|' + escT(c.elo.acao) + '.' : '|No ritmo da melhor: nenhum pedaço perde mais de ' + nn(Cx.igualS, 2) + ' s (ruído do GPS).') : '|' + escT(c.motivo || 'sem passagem para comparar') + '.',
    ressalva: c.ok && c.tipica ? (c.regra ? 'Regra: ' + c.validas + ' passagens válidas.' : 'Observação, não regra: ' + nC + ' passag' + (nC === 1 ? 'em' : 'ens') + ' (regra com ' + Cx.minimo + ').') : null,
  };
}
/** todas as curvas de um pacote, cada uma como a escolhida → as divergências da caixa «Onde o tempo vaza» */
function divVaza(Cx, desenhar) {
  const erros = [];
  Cx.trechos.forEach((c, i) => {
    const li = lerVaza(desenhar(Cx, i, {})), es = vazaEsperada(Cx, i);
    for (const campo of Object.keys(es)) if (JSON.stringify(li[campo]) !== JSON.stringify(es[campo])) erros.push('curva ' + c.i + ' ' + campo + ': tela ' + JSON.stringify(li[campo]) + ' ≠ pacote ' + JSON.stringify(es[campo]));
  });
  return erros;
}

// ── 4. o desenho: a caixa «Onde o tempo vaza» e a ligação na TV web ──
console.log('4. desenho (curva-inteira-tela.js): «Onde o tempo vaza» e ligação na TV web');
{
  let limpo = true; const abertas = new Set();
  C.trechos.forEach((c, i) => {
    const h = htmlCurvaInteira(C, i, {});
    if (/NaN|undefined|Infinity/.test(h)) limpo = false;
    for (const tag of abreFecha(h)) abertas.add(tag);
  });
  t('desenho: nenhuma curva sai com NaN/undefined', limpo);
  t('desenho: toda etiqueta abre e fecha em todas as curvas (' + ETIQUETAS.join(', ') + ')', abertas.size === 0, [...abertas]);
  t('CONTROLE das etiquetas: uma tela com um <div> a mais é acusada', abreFecha(htmlCurvaInteira(C, 0, {}) + '<div>').join() === 'div');
  const dV = divVaza(C, htmlCurvaInteira), noTop = C.trechos.filter(c => C.top.some(x => x.i === c.i)).length;
  t('vaza: a soma da volta e as 3 pernas na tela são as do pacote (' + sn(C.soma.total, 2) + ' s = ' + PERNAS.map(q => sn(C.soma[q], 2)).join(' ') + ')', !dV.some(e => / (soma|pernas): /.test(e)), dV.filter(e => / (soma|pernas): /.test(e)).slice(0, 3));
  t('vaza: uma linha de foco por perda do top, na ordem do pacote, com o pedaço, o tempo e a leitura; a curva escolhida fica marcada', C.top.length === TOP && !dV.some(e => / (focos|nFocos): /.test(e)), dV.filter(e => / (focos|nFocos): /.test(e)).slice(0, 3));
  t('vaza: o bloco «curva escolhida» traz as 3 pernas típicas dela, o pedaço que mais custa, a leitura e a ressalva — em curva dentro do top (' + noTop + ') e fora (' + (C.trechos.length - noTop) + ')',
    noTop >= 1 && C.trechos.length - noTop >= 1 && !dV.some(e => / (escolhida|pernasEsc|elo|ressalva): /.test(e)), dV.filter(e => / (escolhida|pernasEsc|elo|ressalva): /.test(e)).slice(0, 3));
  t('vaza: com 3 voltas a ressalva diz «observação, não regra» em toda curva', C.trechos.every((c, i) => /data-ci="ressalva">Observação, não regra: \d+ passag/.test(htmlCurvaInteira(C, i, {}))));
  {
    // 30 passagens (sintéticas): a ressalva vira «Regra» e a caixa segue igual ao pacote
    const m4 = multiplicarParaTeste(pagina, FR, 30), C4 = analisarCurvaInteira(m4.pagina, m4.fr, analisarPontoIdeal(m4.pagina, m4.fr)), d4 = divVaza(C4, htmlCurvaInteira);
    t('vaza: com 30 passagens a ressalva vira «Regra: n passagens válidas» e a caixa = o pacote', C4.ok && C4.trechos.every(c => c.regra) && d4.length === 0 && /data-ci="ressalva">Regra: \d+ passagens válidas\./.test(htmlCurvaInteira(C4, 0, {})), d4.slice(0, 3));
  }
  const mV1 = await telaMutada([["sg(sel.tipica[q], 2)", "sg(S[q], 2)"]]);
  t('CONTROLE: «curva escolhida» mostrando a soma da volta no lugar das pernas da curva → a régua reprova', divVaza(C, mV1.htmlCurvaInteira).some(e => / pernasEsc: /.test(e)));
  const mV2 = await telaMutada([['C.top.forEach((x, k) => {', 'C.top.slice().reverse().forEach((x, k) => {']]);
  t('CONTROLE: linhas de foco fora da ordem do pacote → a régua reprova', divVaza(C, mV2.htmlCurvaInteira).some(e => / focos: /.test(e)));
  t('desenho: sem pacote → aviso, não tela quebrada', /curva-inteira-vazio/.test(htmlCurvaInteira(null, 0, null)) && /Ainda sem conta: nenhuma volta fechada/.test(htmlCurvaInteira({ ok: false, motivo: 'nenhuma volta fechada' }, 0, null)));
  const h0 = htmlCurvaInteira(C, 0, {});
  t('desenho: o mapa que a TV ainda manda (ctx.mapa) não muda a tela, e o estilo da caixa nasce uma vez só', htmlCurvaInteira(C, 0, { mapa: { d: 'M0 0L1 1', transform: 'matrix(1 0 0 1 0 0)', vb: '0 0 1 1', aplicar: (x, y) => [x, y] } }) === h0
    && (h0.match(/<style data-ci="estilo">/g) || []).length === 1);
  t('desenho: as 3 caixas da tela estão lá (formato da freada · onde o tempo vaza · rolagem)', ['freada', 'vaza', 'rolagem'].every(q => (h0.match(new RegExp('data-ci="' + q + '"', 'g')) || []).length === 1));
  t('a tela só desenha: o módulo do desenho não importa conta nenhuma', !/^\s*import\s/m.test(fonteTela));
  const tvWeb = readFileSync(new URL('../_design-reference/mockup-command-box-vista-piloto.html', import.meta.url), 'utf8');
  t('TV web: conta e desenho importados pelo endereço por extenso (o montador do p1box só leva o que acha assim)',
    tvWeb.includes("from '/web/command-box/cerebro/cerebro-curva-inteira.js';") && tvWeb.includes("from '/web/command-box/curva-inteira-tela.js';"));
  // TELA ÚNICA (Flávio 10/11 18h15: «a função de calor não faz sentido como está nem o mapa da pista. pede excluir desta
  // visão ponto ideal de freada. o que vc chama hoje de curva inteira. criando uma tela única.»): a visão Ponto ideal da TV
  // web é só esta tela — sem camadas, sem mapa, sem botão para alternar, sem ?curva=. Régua única: apoio-ponto-tela-unica.mjs
  const furosTU = telaUnicaDoPonto(tvWeb);
  t('TV web: TELA ÚNICA — a visão Ponto ideal é só a Curva inteira (sem camadas/Calor, sem mapa da pista, sem botão para alternar, sem ?curva=)', furosTU.length === 0, furosTU);
  const plantado = (trecho) => { const x = plantarNaVisaoPonto(tvWeb, trecho); return x == null ? null : telaUnicaDoPonto(x); };   // null = o ponto de plantio sumiu: o controle reprova
  const acusa = (trecho, re) => { const r = plantado(trecho); return !!r && r.length === 1 && re.test(r[0]); };
  t('CONTROLE: a lista de camadas (Calor…) de volta na visão → a régua reprova', acusa("      h += '<button type=\"button\" data-pi-modo=\"calor\">Calor</button>';", /camadas/));
  t('CONTROLE: o mapa da pista de volta na visão → a régua reprova', acusa("      h += piMapa(P, i, piModo);", /mapa da pista/));
  t('CONTROLE: o botão «Curva inteira» de volta na visão → a régua reprova', acusa("      h += '<button type=\"button\" data-pi-curva>Curva inteira</button>';", /botão/));
  t('CONTROLE: ?curva= de volta no endereço → a régua reprova', acusa("      var curvaNaUrl = new URLSearchParams(location.search).get('curva');", /curva= no endereço/));
  t('CONTROLE: um segundo caminho para a Curva inteira (tela com modo) → a régua reprova', acusa("      if(piModo.calor) return h + htmlPontoIdealGrade(null, i, {}) + '</div>';", /caminho só/));
  t('CONTROLE: as mesmas palavras só em comentário NÃO reprovam (a régua lê código)', (plantado("      // data-pi-modo · piMapa(P, i, piModo) · data-pi-curva") || ['x']).length === 0);
  // 10/11 ~21h45: os botões «5 melhores» e «5 últimas» voltaram (desenho e regra em curva-inteira-tela.js, medidos na seção 10)
  const semBotao = (de, para) => { if (!tvWeb.includes(de)) return null; const r = telaUnicaDoPonto(tvWeb.replace(de, para)); return r.length === 1 && /5 melhores/.test(r[0]); };
  t('CONTROLE: a visão sem os botões «5 melhores» | «5 últimas» → a régua reprova', semBotao("h += '</div>' + botoesDasVoltas(ciModo) + (origem && !escolhaPonto ?", "h += '</div>' + (origem && !escolhaPonto ?") === true);
  t('CONTROLE: os botões na visão mas o estado deles não chega à tela (sem modo: ciModo) → a régua reprova', semBotao('i, { ponto: P, modo: ciModo, pontosHtml: pontosHtml })', 'i, { ponto: P, pontosHtml: pontosHtml })') === true);
  t('TV web: o clique nos 2 botões passa pela regra da tela (alternarModo) e repinta; o estado abre com os dois ligados (MODO_PADRAO)',
    /var bci = ev\.target\.closest\('\[data-ci-modo\]'\);\s*if\(bci\)\{ ciModo = alternarModo\(ciModo, bci\.getAttribute\('data-ci-modo'\)\); pintar\(true\); return; \}/.test(tvWeb)
    && /ciModo = Object\.assign\(\{\}, MODO_PADRAO\)/.test(tvWeb) && tvWeb.indexOf("closest('[data-ci-modo]')") < tvWeb.indexOf("var bv = ev.target.closest('[data-volta]');"));
  t('TV web: a conta chega pela casa (curvaInteiraDoPacote) com a página e o pacote da Frenagem — a tela não calcula', // 11/11: com o PLAY (janela «P1FAST - play da curva») a página e o pacote viram variáveis — PGci e CI —, o MESMO
    // pacote vai ao play e à tela
    tvWeb.includes('var PGci = FRci ? (origem ? FD.pagina : frenagem.pagina()) : null, CI = FRci ? curvaInteiraDoPacote(PGci, FRci, P) : null;')
    && tvWeb.includes('htmlPontoIdealGrade(CI, i, { ponto: P, modo: ciModo, pontosHtml: pontosHtml })'));   // 11/11 ~23h: a grade nova do Ponto ideal
}

// ── 5. o formato da freada (o gráfico grande): força de freada da melhor passagem × a feita ──
console.log('5. formato da freada (força = G longitudinal com o sinal trocado; série e marcos do pacote da Frenagem)');
const TOL_F = 0.0051, TOL_M = 0.051, TOL_FS = 0.00051;   // a forma alisada vem arredondada a 0,001 G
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
  const erros = []; let nPass = 0, nPts = 0, nForma = 0;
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
      // FORMA (`fs`, a espessura desenhada): −gf da série INTEIRA da Frenagem (antes do corte da janela), a mediana de 5
      // leituras; ponto sem leitura fica sem forma
      const formaEm = (m) => { const q = se.pts.find(x => x.m === m); return q && q.gf != null ? -q.gf : null; };
      if (x.pts.length === esp.length) for (let k = 0; k < esp.length; k++) {
        const e = esp[k].g == null ? null : formaEm(esp[k].m); nForma++;
        if (!perto(x.pts[k].fs, e, TOL_FS)) { erros.push(onde + ' V' + x.volta + ' em ' + esp[k].m + ' m: forma alisada ' + x.pts[k].fs + ' ≠ ' + (e == null ? e : e.toFixed(4)) + ' (−gf da série inteira da Frenagem)'); break; }
      }
      const formaNoMetro = (m) => { let a = null; for (const q of se.pts) { if (q.m >= m) { if (q.m === m && q.g != null && (!a || a.g != null)) return formaEm(q.m); if (!a || a.g == null || q.g == null) return null; const fa = formaEm(a.m), fb = formaEm(q.m); return fa + (fb - fa) * (m - a.m) / (q.m - a.m); } a = q; } return null; };
      const mk = x.marcos;
      for (const [nome, m] of [['pisou', pf.pisou.m], ['soltou', pf.soltou.m], ...(pf.pico && mk.pico ? [['pico', pf.pico.m]] : [])]) {
        if (!perto(mk[nome].fsLinha, formaNoMetro(m), 2 * TOL_FS)) erros.push(onde + ' V' + x.volta + ': forma alisada no marco «' + nome + '» ' + mk[nome].fsLinha + ' ≠ ' + formaNoMetro(m));
      }
      if (JSON.stringify(x.tempo) !== JSON.stringify(pf.tempo || null)) erros.push(onde + ' V' + x.volta + ': linha do tempo ≠ o tempo da Frenagem');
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
  return { erros, nPass, nPts, nForma };
}
{
  const dF = divFreada(C, FR, P, R);
  t('forma (a espessura do sólido): em todo ponto desenhado = a mediana de ' + FILTRO_LEITURAS + ' leituras da Frenagem (−gf), sobre a série inteira, e nos marcos também (' + dF.nForma + ' pontos)',
    dF.nForma === dF.nPts && dF.nForma >= dF.nPass * 50 && dF.erros.filter(e => /forma alisada/.test(e)).length === 0, dF.erros.filter(e => /forma alisada/.test(e)).slice(0, 3));
  const mA1 = await contaMutada([['p.gf == null ? null : r3(-p.gf) + 0', 'p.g == null ? null : r3(-p.g) + 0']]);
  const eA1 = divFreada(mA1.analisarCurvaInteira(pagina, FR, P), FR, P, R).erros;
  t('CONTROLE forma com a força crua no lugar da mediana: reprova', eA1.some(e => /forma alisada/.test(e)), eA1.slice(0, 2));
  const mA2 = await contaMutada([['p.gf == null ? null : r3(-p.gf) + 0', '(() => { if (p.g == null) return null; let s = 0, n = 0; for (const q of pts) if (q.g != null && Math.abs(q.m - p.m) <= 6 + 1e-9) { s -= q.g; n++; } return r3(s / n) + 0; })()'],
    ['return pts.map((p) => (', 'return pts.map((p) => (']]);
  const eA2 = divFreada(mA2.analisarCurvaInteira(pagina, FR, P), FR, P, R).erros;
  t('CONTROLE a média de 12 m de antes (o que a mediana substituiu): reprova', eA2.some(e => /forma alisada/.test(e)), eA2.slice(0, 2));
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
    && /Sem a série de força desta curva para desenhar/.test(hs) && !/NaN|undefined|Infinity/.test(hs) && /data-ci="escolhida"/.test(hs) && /data-ci="rolagem" data-ci-rol="ok"/.test(hs) && divFreada(Cs, frSemSerie, P, regua(pagina, frSemSerie, P)).erros.length === 0);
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
  // BOTÕES DA FEITA NÃO SAEM DA CAIXA (10/11 ~18h50): em dia de pista são 5 comparadas e os 5 botões não cabem numa linha na TV
  // 16:9 — medido no Chrome sem janela ANTES do acerto: 3 botões 110 px fora da caixa. O nome FEITA e os botões correm no mesmo
  // fluxo, que quebra em linhas equilibradas (medido DEPOIS: FEITA + 2 / 3, 0 fora da caixa, e com 2 voltas 0 px de diferença).
  // O nó não mede tela: prova (a) que o caso de 5 botões existe no desenho e (b) a REGRA DE ESTILO que deixa a linha quebrar,
  // lida do estilo que a tela realmente emite — contra a regra antiga (controle).
  const ladoFeita = (hM.match(/<div class="cif-lado d">(.*?)<\/div>/) || [])[1] || '';
  t('30 passagens: o nome FEITA e os ' + MELHORES_NA_TELA + ' botões das comparadas são irmãos no mesmo bloco (um fluxo só, sem caixa no meio)',
    new RegExp('^<span class="cif-id"[^>]*><i></i>FEITA</span>(<button type="button" class="cif-v( sel)?"[^>]*>V\\d+</button>){' + MELHORES_NA_TELA + '}$').test(ladoFeita), ladoFeita.slice(0, 200));
  const quebraFeita = (html) => { const css = (html.match(/<style data-ci="estilo">([\s\S]*?)<\/style>/) || [])[1] || '';
    const d = (css.match(/\.cif-lado\.d\{[^}]*\}/g) || []).join(''), todos = (css.match(/\.cif-lado\{[^}]*\}/g) || []).join('');
    return /white-space:nowrap/.test(todos) && /display:block/.test(d) && /white-space:normal/.test(d) && /text-wrap:balance/.test(d) && !/white-space:nowrap/.test(d); };
  t('estilo: a linha da FEITA quebra em linhas equilibradas (o lado esquerdo segue numa linha só)', quebraFeita(hM));
  const estiloVelho = hM.replace('.cif-lado.d{display:block;white-space:normal;text-wrap:balance;', '.cif-lado.d{');
  t('CONTROLE: a regra antiga (FEITA numa linha só, sem quebra) → a régua reprova', estiloVelho !== hM && !quebraFeita(estiloVelho));
}

// ── 6. o desenho do formato da freada ──
console.log('6. desenho do formato da freada (sólido da feita + contorno da melhor, botões, marcos, 5 números, ideal teórico)');
{
  const mtT = (m) => (m < 0 ? '−' : '') + nn(m, 0);
  const tagDe = (h, quem) => (h.match(new RegExp('<path [^>]*data-ci-linha="' + quem + '"[^>]*>')) || [null])[0];
  const marcoDe = (h, quem, qual) => { const m = h.match(new RegExp('data-ci-marco="' + quem + '-' + qual + '"><small>([^<]*)</small><b>([^<]*)<i>([^<]*)</i></b>(?:<em>([^<]*)</em>)?</div>')); return m ? m[1] + ' ' + m[2] + ' ' + m[3] + (m[4] ? ' · ' + m[4] : '') : null; };
  const marcoEsp = (p, qual) => { if (qual === 'tirou') { const k = p.tempo.marcos.tirouPe; return 'TIROU O PÉ ' + mtT(k.m) + ' m' + (k.kmh == null ? '' : ' · a ' + nn(k.kmh, 0) + ' km/h'); } const k = p.marcos[qual]; return qual === 'pico' ? 'PICO ' + nn(k.f, 2) + ' G · aos ' + mtT(k.m) + ' m' : (qual === 'pisou' ? 'PISOU ' : 'SOLTOU ') + mtT(k.m) + ' m' + (k.kmh == null ? '' : ' · a ' + nn(k.kmh, 0) + ' km/h'); };
  const numDe = (h, k) => { const m = h.match(new RegExp('data-ci-num="' + k + '"><small>([^<]*)</small><b( class="q")?>([^<]*)(?:<i>([^<]*)</i>)?</b>(?:<em><u [^>]*>([^<]*)</u> → <u [^>]*>([^<]*)</u>([^<]*)</em>)?</div>'));
    return m ? [m[1], m[2] ? 'q' : '', m[3], m[4] || '', m[5] == null ? '' : m[5] + '→' + m[6] + m[7]].join('|') : null; };
  /** os 5 números-chave que a tela TEM de mostrar, pelo pacote: a diferença da feita para a melhor em cima e melhor → feita embaixo */
  const numerosEsp = (f, I, F) => {
    const d = F.vsRef, ig = f.igual, min = (p) => (p.marcos.minima ? p.marcos.minima.kmh : null);
    const sinal = (v, casas, un, ruido) => (v == null ? 'q|—|' : Math.abs(v) <= ruido ? 'q|igual|' : '|' + sn(v, casas) + '|' + un);
    const par = (a, b, casas, un) => (a == null || b == null ? '' : nn(a, casas) + '→' + nn(b, casas) + un);
    return {
      pisou: 'PISOU|' + (d.pisouM == null ? 'q|—|' : d.foraDoPonto === false || Math.abs(d.pisouM) <= ig.m ? 'q|no ponto|' : '|' + nn(d.pisouM, 0) + '|m ' + (d.pisouM < 0 ? 'antes' : 'depois')) + '|' + par(I.marcos.pisou.m, F.marcos.pisou.m, 0, ' m'),
      ataque: 'ATAQUE|' + sinal(d.ataqueS, 2, 's', ig.s) + '|' + par(I.medidas.ataqueS, F.medidas.ataqueS, 2, ' s'),
      pico: 'PICO|' + sinal(d.picoF, 2, 'G', 0.004) + '|' + par(I.medidas.picoF, F.medidas.picoF, 2, ' G'),
      freio: 'NO FREIO|' + sinal(d.freioS, 2, 's', ig.s) + '|' + par(I.medidas.freioS, F.medidas.freioS, 2, ' s'),
      minima: 'VEL. MÍNIMA|' + sinal(d.minimaKmh, 1, 'km/h', ig.kmh) + '|' + par(min(I), min(F), 1, ''),
    };
  };
  const corDoIdeal = (h) => (h.match(/\.cif-ideal>b\{[^}]*color:(#[0-9A-Fa-f]{6})/) || [null, null])[1];
  const limpa = (x) => x.replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim();
  /** todas as curvas de um pacote → as divergências do desenho da freada (cada erro começa pelo assunto) */
  const divDesenho = (Cx, desenhar) => {
    const errosD = []; let nIdeal = 0, nDif = 0;
    Cx.trechos.forEach((c, i) => {
      const f = c.freada; if (!c.ok || !f || f.feita == null) return;
      const h = desenhar(Cx, i, {}), I = f.passagens.find(p => p.ref), F = f.passagens.find(p => p.volta === f.feita), onde = 'curva ' + c.i + ': ';
      if (!h.includes('data-ci="freada" data-ci-melhor="' + I.volta + '" data-ci-feita-volta="' + F.volta + '"')) errosD.push(onde + 'caixa: não diz melhor V' + I.volta + ' / feita V' + F.volta);
      const tF = tagDe(h, 'feita'), tM = tagDe(h, 'melhor');
      if ((h.match(/data-ci-linha="feita"/g) || []).length !== 1 || (h.match(/data-ci-linha="melhor"/g) || []).length !== 1 || /data-ci-linha="(?!feita"|melhor")/.test(h)) errosD.push(onde + 'formas: ≠ uma da feita + uma da melhor');
      else {
        if (!tF.includes('data-ci-volta="' + F.volta + '"') || !tF.includes('fill="url(#cif-pele)"')) errosD.push(onde + 'formas: a forma cheia não é a feita V' + F.volta);
        if (!tM.includes('data-ci-volta="' + I.volta + '"') || !tM.includes('fill="none"') || !tM.includes('stroke="#3FE08C"')) errosD.push(onde + 'formas: o contorno verde não é a melhor V' + I.volta);
      }
      if ((h.match(/data-ci-vulto="melhor"/g) || []).length !== 1) errosD.push(onde + 'formas: falta a casca de vidro da melhor');
      const bot = [...h.matchAll(/class="cif-v( sel)?" data-ci-feita="(\d+)" data-volta="(\d+)">V(\d+)<\/button>/g)].map(m => m[2] + '=' + m[3] + '=' + m[4] + (m[1] ? '*' : '')).join(',');
      if (bot !== f.passagens.filter(p => !p.ref).map(p => p.volta + '=' + p.volta + '=' + p.volta + (p === F ? '*' : '')).join(',')) errosD.push(onde + 'botões: ' + bot);
      for (const [quem, p] of [['melhor', I], ['feita', F]]) for (const qual of ['tirou', 'pisou', 'pico', 'soltou']) {
        if (marcoDe(h, quem, qual) !== marcoEsp(p, qual)) errosD.push(onde + 'marco ' + quem + '-' + qual + ' «' + marcoDe(h, quem, qual) + '» ≠ «' + marcoEsp(p, qual) + '»');
      }
      if ((h.match(/data-ci-marco="/g) || []).length !== 8) errosD.push(onde + 'marco: na tela ≠ 8 (TIROU O PÉ · PISOU · PICO · SOLTOU de cada uma)');
      const esp = numerosEsp(f, I, F);
      for (const [k, txt] of Object.entries(esp)) { if (numDe(h, k) !== txt) errosD.push(onde + 'número ' + k + ' «' + numDe(h, k) + '» ≠ «' + txt + '» do pacote'); if (!/\|q\|/.test(txt)) nDif++; }
      if ((h.match(/data-ci-num="/g) || []).length !== 5) errosD.push(onde + 'número: na tela ≠ 5');
      const tit = h.match(/data-ci="numeros-titulo">(.*?)<\/div>/);
      if (!tit || limpa(tit[1]) !== 'A feita V' + F.volta + ' contra a melhor V' + I.volta) errosD.push(onde + 'número: título «' + (tit && limpa(tit[1])) + '»');
      // a linha do IDEAL TEÓRICO (um ponto calculado pelo Ponto ideal): na gravação de 31/10 = «aprendendo: n de 5»
      const li = h.match(/<div data-ci="ideal-teorico" data-ci-ideal="([^"]*)"[^>]*>(.*?)<\/div>/), liTxt = li ? limpa(li[2]) : null;
      if (!li || li[1] !== 'aprendendo' || !liTxt.startsWith('IDEAL TEÓRICO DA CURVA') || !liTxt.includes('aprendendo: ' + c.ideal.n + ' de ' + c.ideal.minimo + ' voltas válidas')) errosD.push(onde + 'IDEAL TEÓRICO: «' + liTxt + '» ≠ aprendendo ' + c.ideal.n + ' de ' + c.ideal.minimo);
      if (corDoIdeal(h) !== '#FF5A4E') errosD.push(onde + 'IDEAL TEÓRICO: rótulo na cor ' + corDoIdeal(h) + ' ≠ #FF5A4E (vermelho, ordem dele de 10/11)');
      if (/data-ci-cel="teorico-|data-ci="teorico-/.test(h)) errosD.push(onde + 'IDEAL TEÓRICO: a linha antiga (pedaços de passagens reais) voltou');
      nIdeal++;
      const nota = (h.match(/data-ci="nota-forma">([^<]*)</) || [null, null])[1];
      if (nota !== 'espessura = força de freada (G) · forma: mediana de ' + FILTRO_LEITURAS + ' leituras (0,2 s)' || f.guias.filtroLeituras !== FILTRO_LEITURAS) errosD.push(onde + 'legenda: «' + nota + '» ≠ espessura = força (G), forma: mediana de ' + FILTRO_LEITURAS + ' leituras');
      const pe = (h.match(/data-ci="quem-regua">([^<]*)</) || [null, ''])[1];
      if (!pe.includes('PISOU = força acima de ' + nn(f.guias.freioF, 2) + ' G') || !pe.includes('SOLTOU = abaixo de ' + nn(f.guias.soltouF, 2) + ' G') || !pe.includes('o carro não grava pressão de pedal')) errosD.push(onde + 'legenda: o rodapé não diz as guias da Frenagem nem que não há pressão de pedal');
    });
    return { errosD, nIdeal, nDif };
  };
  const D = divDesenho(C, htmlCurvaInteira), de = (re) => D.errosD.filter(e => re.test(e));
  t('desenho da freada: em toda curva a forma cheia é a FEITA, o contorno verde e a casca de vidro são a MELHOR, e há um botão por comparada com a feita marcada', D.nIdeal === C.trechos.length && de(/caixa:|formas:|botões:/).length === 0, de(/caixa:|formas:|botões:/).slice(0, 4));
  t('desenho da freada: TIROU O PÉ · PISOU · PICO · SOLTOU da melhor e da feita (metro, força e velocidade) = os medidos do pacote', de(/marco/).length === 0, de(/marco/).slice(0, 4));
  t('desenho da freada: os 5 números (pisou · ataque · pico · no freio · vel. mínima) mostram a diferença e melhor → feita do pacote (' + D.nDif + ' diferenças com número)', D.nDif >= C.trechos.length && de(/número/).length === 0, de(/número/).slice(0, 4));
  t('desenho da freada: toda curva traz a linha IDEAL TEÓRICO DA CURVA em vermelho #FF5A4E com o estado do pacote («aprendendo: n de 5» nas ' + D.nIdeal + ' curvas de 31/10) e a linha antiga não volta', de(/IDEAL TEÓRICO/).length === 0, de(/IDEAL TEÓRICO/).slice(0, 3));
  t('desenho da freada: diz que a espessura é a força (G), na forma da mediana de ' + FILTRO_LEITURAS + ' leituras, as guias de PISOU e SOLTOU e que o carro não grava pressão de pedal', de(/legenda:/).length === 0, de(/legenda:/).slice(0, 3));
  // CONTROLES do desenho: a tela errada de propósito → a régua reprova
  const mD1 = await telaMutada([["IDEAL = '#FF5A4E'", "IDEAL = '#D4AF37'"]]);
  t('CONTROLE: rótulo do ideal teórico em dourado (a cor antiga) → a régua reprova', divDesenho(C, mD1.htmlCurvaInteira).errosD.some(e => /IDEAL TEÓRICO: rótulo/.test(e)));
  const mD2 = await telaMutada([["num: mt(mk.soltou.m), un: 'm'", "num: mt(mk.pisou.m), un: 'm'"]]);
  t('CONTROLE: o número do SOLTOU mostrando o metro da pisada → a régua reprova no marco', divDesenho(C, mD2.htmlCurvaInteira).errosD.some(e => /marco (melhor|feita)-soltou/.test(e)));
  const mD4 = await telaMutada([["if (tp && tp.m != null) lista.push(", "if (false) lista.push("]]);
  t('CONTROLE: sólido sem o marco TIROU O PÉ → a régua reprova', divDesenho(C, mD4.htmlCurvaInteira).errosD.some(e => /marco (melhor|feita)-tirou/.test(e)));
  const mD5 = await telaMutada([["rot: 'TIROU O PÉ', num: mt(tp.m)", "rot: 'TIROU O PÉ', num: mt(L.p.marcos.pisou.m)"]]);
  t('CONTROLE: TIROU O PÉ mostrando o metro da pisada → a régua reprova no marco', divDesenho(C, mD5.htmlCurvaInteira).errosD.some(e => /marco (melhor|feita)-tirou/.test(e)));
  const mD3 = await telaMutada([["['ataque', 'ATAQUE', (p) => p.medidas.ataqueS, 2, 's', () => sinal(d.ataqueS, 2, 's', ig.s)]", "['ataque', 'ATAQUE', (p) => p.medidas.ataqueS, 2, 's', () => sinal(d.freioS, 2, 's', ig.s)]"]]);
  t('CONTROLE: o ATAQUE mostrando a diferença do tempo no freio → a régua reprova no número', divDesenho(C, mD3.htmlCurvaInteira).errosD.some(e => /número ataque/.test(e)));
  {
    // com 30 passagens (o ideal vale em algumas curvas): os números da linha = os do pacote; «sem topo» diz que não formou topo
    const mult6 = multiplicarParaTeste(pagina, FR, 30), fr6 = analisarFrenagemPorTrecho(mult6.pagina), pi6 = analisarPontoIdeal(mult6.pagina, fr6), C6 = analisarCurvaInteira(mult6.pagina, fr6, pi6);
    const linhaDe = (Cx, i, desenhar) => { const m = (desenhar || htmlCurvaInteira)(Cx, i, {}).match(/<div data-ci="ideal-teorico" data-ci-ideal="([^"]*)"[^>]*>(.*?)<\/div>/); return m ? [m[1], limpa(m[2])] : [null, '']; };
    const ONDE = { faltou: 'faltou G', ponto: 'no ponto', passou: 'passou do ponto' };
    const divIdeal = (desenhar) => { const e6 = []; let nV = 0, nS = 0;
      C6.trechos.forEach((c, i) => {
        if (!c.ok || !c.ideal) return;
        const [est, txt] = linhaDe(C6, i, desenhar), I6 = c.ideal;
        if (I6.vale) {
          nV++;
          const partes = ['G no miolo ' + nn(I6.gTopo, 2), 'saída ' + nn(I6.kmhTopo, 1) + ' km/h', 'faixa ' + nn(I6.faixa[0], 2) + '–' + nn(I6.faixa[1], 2) + ' G'];
          if (I6.ultima) partes.push('V' + I6.ultima.volta + ' fez ' + nn(I6.ultima.g, 2) + ' G: ' + ONDE[I6.ultima.onde] + (I6.ultima.ganhoKmh > 0 ? ' (+' + nn(I6.ultima.ganhoKmh, 1) + ' km/h, estimativa)' : ''));
          if (est !== 'vale' || partes.some(x => !txt.includes(x))) e6.push('curva ' + c.i + ': «' + txt + '» ≠ ' + partes.join(' · '));
        } else if (I6.motivo === 'sem topo') { nS++; if (est !== 'sem-topo' || !txt.includes('as ' + I6.n + ' voltas válidas ainda não formam um topo')) e6.push('curva ' + c.i + ' sem topo: «' + txt + '»'); }
      });
      return { e6, nV, nS }; };
    const r6 = divIdeal(null);
    t('desenho da freada: com o ideal valendo, a linha mostra o G no miolo, a saída, a faixa e onde a última volta ficou = o pacote (' + r6.nV + ' curvas); sem topo, diz que não formou (' + r6.nS + ')', r6.nV >= 1 && r6.nS >= 1 && r6.e6.length === 0, r6.e6.slice(0, 3));
    const M6 = await telaMutada([["it('G no miolo ' + forte(n(I.gTopo, 2)))", "it('G no miolo ' + forte(n(I.kmhTopo, 2)))"]]);
    t('CONTROLE: linha do ideal mostrando a saída no lugar do G → a régua reprova', divIdeal(M6.htmlCurvaInteira).e6.length >= 1);
  }
  const c0 = C.trechos[0], outra = c0.freada.passagens.find(p => !p.ref && p.volta !== c0.freada.feita);
  const hO = outra ? htmlCurvaInteira(C, 0, { feita: outra.volta }) : '';
  t('desenho da freada: escolher outra volta (ctx.feita) troca a feita na forma, nos marcos, nos números e no botão marcado; a melhor não muda', !!outra && hO.includes('data-ci-feita-volta="' + outra.volta + '"')
    && (tagDe(hO, 'feita') || '').includes('data-ci-volta="' + outra.volta + '"') && hO.includes('class="cif-v sel" data-ci-feita="' + outra.volta + '"') && marcoDe(hO, 'feita', 'pisou') === marcoEsp(outra, 'pisou')
    && numDe(hO, 'pisou') === numerosEsp(c0.freada, c0.freada.passagens.find(p => p.ref), outra).pisou && (tagDe(hO, 'melhor') || '').includes('data-ci-volta="' + c0.refVolta + '"') && marcoDe(hO, 'melhor', 'pisou') === marcoEsp(c0.freada.passagens.find(p => p.ref), 'pisou'));
  t('desenho da freada: pedir como feita a própria melhor ou uma volta que não existe cai na feita do pacote', [c0.refVolta, 99].every(v => htmlCurvaInteira(C, 0, { feita: v }).includes('data-ci-feita-volta="' + c0.freada.feita + '"')));
  {
    // curva em que só a melhor freou (as comparadas sem freada medida): o sólido cheio é a própria MELHOR, sem botão de feita
    const frSo = { ...FR, trechos: FR.trechos.map(tf => tf.i !== c0.i ? tf : { ...tf, passagens: tf.passagens.map(p => p.volta === c0.refVolta ? p : { ...p, freou: false }) }) };
    const Cso = analisarCurvaInteira(pagina, frSo, P), cso = Cso.trechos.find(c => c.i === c0.i), hSo = htmlCurvaInteira(Cso, Cso.trechos.indexOf(cso), {}), tSo = tagDe(hSo, 'melhor') || '';
    t('sem outra passagem com freada: o sólido cheio é a MELHOR (verde), sem forma nem botão de feita, 4 marcos (TIROU O PÉ · PISOU · PICO · SOLTOU), e a tela diz que não há com quem comparar', cso.freada && cso.freada.feita === null && cso.freada.passagens.length === 1
      && tSo.includes('fill="url(#cif-pele)"') && tSo.includes('data-ci-volta="' + c0.refVolta + '"') && !/data-ci-linha="feita"/.test(hSo) && !/data-ci-feita="/.test(hSo) && (hSo.match(/data-ci-marco="/g) || []).length === 4
      && /data-ci="sem-feita">Sem outra passagem com freada medida para comparar\./.test(hSo) && hSo.includes('data-ci-feita-volta=""') && !/NaN|undefined|Infinity/.test(hSo) && abreFecha(hSo).length === 0, { feita: cso.freada && cso.freada.feita });
  }
  // o NOME (Flávio 10/11 15h48: «ponto ideal é um ponto teórico», não «o melhor ponto já passado pelo piloto»): a passagem
  // real de menor custo aparece como MELHOR; a palavra «ideal» só pode aparecer no nome da aba/pacote «Ponto ideal» e
  // na linha IDEAL TEÓRICO DA CURVA (o ponto calculado, que é o que ele chama de ideal)
  const textoDe = (h) => limpa(h.replace(/<style\b.*?<\/style>/g, ' ').replace(/<div data-ci="ideal-teorico".*?<\/div>/g, ' '));   // o estilo não é texto de tela; a linha do ponto teórico pode dizer «ideal»
  const comIdeal = C.trechos.map((c, i) => textoDe(htmlCurvaInteira(C, i, {})).replace(/Ponto ideal/g, '')).filter(x => /ideal/i.test(x)).length;
  t('nome: em nenhuma curva a tela chama a melhor passagem (real) de «ideal»; ela aparece como MELHOR V<n>', comIdeal === 0
    && C.trechos.every((c, i) => { const x = textoDe(htmlCurvaInteira(C, i, {})); return x.includes('MELHOR V' + c.refVolta) && x.includes('contra a melhor V' + c.refVolta) && x.includes('MELHOR = a passagem dele de menor custo nesta curva'); }), comIdeal);
  t('CONTROLE do nome: a régua acusa quando a palavra volta numa passagem real (texto «IDEAL V3» de exemplo) e aceita o nome da aba e a linha do ponto teórico', /ideal/i.test(textoDe('<b>IDEAL V3</b>').replace(/Ponto ideal/g, ''))
    && !/ideal/i.test(textoDe('<small>conta do Ponto ideal</small>').replace(/Ponto ideal/g, '')) && !/ideal/i.test(textoDe('<div data-ci="ideal-teorico" data-ci-ideal="vale"><b>IDEAL TEÓRICO DA CURVA</b></div>')));
}

// ── 7. o sólido em pé (Flávio 10/11 16h05: «na vertical e como uma barra que engrossa e emagrece conforme a pressão»;
// ~16h55: «em 3D ultra premium») ──
// RÉGUA PELA FONTE: os pontos {m, fs} de cada passagem no pacote (a forma alisada, provada na seção 5 contra a série da
// Frenagem) × os vértices da forma no desenho. A espessura em cada metro tem de ser a força daquele metro; a feita (cheia)
// e a melhor (contorno) no MESMO eixo e na MESMA escala; a entrada fica embaixo (mais metros = mais alto).
console.log('7. sólido da freada em pé: espessura = força alisada do pacote em cada metro, mesmo eixo e escala, entrada embaixo');
{
  const constDaTela = (nome) => { const m = fonteTela.match(new RegExp('const ' + nome + ' = (-?[\\d.]+);')); return m ? Number(m[1]) : NaN; };
  const FINO_T = constDaTela('FINO'), ANEL_T = constDaTela('ANEL_FOLGA'), MEIA_T = constDaTela('MEIA');
  t('a régua leu da tela as 3 medidas de desenho de que precisa (corpo mínimo ' + FINO_T + ' G, folga do anel ' + ANEL_T + ', meia largura ' + MEIA_T + ')', [FINO_T, ANEL_T, MEIA_T].every(v => Number.isFinite(v) && v > 0));
  const CX = 500, TOL_LARG = 0.25, TOL_EIXO = 0.15, TOL_Y = 0.11, TOL_PC = 0.011;   // o desenho arredonda cada coordenada a 0,1 (de 1000) e cada % a 0,01
  /** lê uma forma: por trecho fechado (Z), os vértices na ordem dos pontos {xe, xd, y} + se a curva entre dois pontos passa da largura deles */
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
  /** mede UMA tela (uma curva, uma feita) contra o pacote: devolve os erros e quantos pontos conferiu */
  const medirSolido = (h, c, feitaVolta) => {
    const f = c.freada, I = f.passagens.find(p => p.ref), F = f.passagens.find(p => p.volta === feitaVolta), e = []; let nPts = 0;
    const jan = h.match(/data-ci="ci-barra" data-ci-janela="(-?[\d.]+) (-?[\d.]+)" data-ci-topo="([\d.]+)" data-ci-meia="([\d.]+)"/);
    if (!jan) return { e: ['janela: o desenho não tem o sólido'], nPts };
    const y0 = Number(jan[1]), y1 = Number(jan[2]), topo = Number(jan[3]), meiaD = Number(jan[4]) * 1000;
    const Yesp = (m) => 1000 * (1 - (m - y0) / (y1 - y0)), meiaEsp = (v) => meiaD * Math.max(0, Math.min(topo, v == null ? 0 : v)) / topo;
    for (const p of f.passagens) if (p.marcos.pisou.m < y0 || p.marcos.soltou.m > y1) e.push('janela: a freada da V' + p.volta + ' (' + p.marcos.pisou.m + ' → ' + p.marcos.soltou.m + ' m) não cabe em ' + y0 + ' → ' + y1);
    if (!(y1 > y0) || y0 < f.deM - 1e-9 || y1 > f.ateM + 1e-9) e.push('janela: ' + y0 + ' → ' + y1 + ' fora da janela da conta ' + f.deM + ' → ' + f.ateM);
    if (topo < f.fMax) e.push('escala: o topo (' + topo + ' G) é menor que a maior força da curva (' + f.fMax + ' G)');
    if (Math.abs(meiaD - MEIA_T * 1000) > 1e-6) e.push('escala: a meia largura do desenho (' + meiaD + ') não é a da tela (' + MEIA_T * 1000 + ')');
    const leg = h.match(/data-ci="barra-escala"><i><\/i><span>([^<]*)<\/span>/);
    if (!leg || leg[1] !== topo.toFixed(1).replace('.', ',') + ' G') e.push('escala: a régua em cima do tubo não diz que a largura toda são ' + topo + ' G («' + (leg && leg[1]) + '»)');
    for (const [quem, p] of [['feita', F], ['melhor', I]]) {
      const d = caminhoDe(h, quem), L = d ? lerFita(d) : null;
      if (!L) { e.push('largura: ' + quem + ' sem forma legível'); continue; }
      // por outro caminho: quem tem corpo (forma acima do mínimo) + o vizinho medido de cada ponta do trecho, na ordem da pista
      const W = p.pts.filter(q => q.m >= y0 - 1e-9 && q.m <= y1 + 1e-9), tem = W.map(q => q.fs != null && q.fs > FINO_T), esp = [];
      for (let k = 0; k < W.length; k++) {
        if (!tem[k] || (k && tem[k - 1])) continue;
        let b = k; while (b + 1 < W.length && tem[b + 1]) b++;
        const seg = W.slice(k, b + 1);
        if (k > 0 && W[k - 1].fs != null) seg.unshift(W[k - 1]);
        if (b + 1 < W.length && W[b + 1].fs != null) seg.push(W[b + 1]);
        if (seg.length > 1) esp.push(...seg);
      }
      if (L.V.length !== esp.length || !esp.length) { e.push('largura: ' + quem + ' tem ' + L.V.length + ' pontos na forma ≠ ' + esp.length + ' do pacote na janela'); continue; }
      if (L.passa) e.push('suave: ' + quem + ' — em ' + L.passa + ' trechos a curva passa da largura dos dois pontos medidos');
      let ruim = 0, ex = null;
      esp.forEach((q, k) => {
        const v = L.V[k], larg = 2 * meiaEsp(q.fs);
        const okL = Math.abs((v.xd - v.xe) - larg) <= TOL_LARG, okE = Math.abs((v.xd + v.xe) / 2 - CX) <= TOL_EIXO, okY = Math.abs(v.y - Yesp(q.m)) <= TOL_Y && Math.abs(v.yd - v.y) <= 1e-6;
        if (!okL || !okE || !okY) { ruim++; if (!ex) ex = (!okY ? 'metro' : !okL ? 'largura' : 'eixo') + ' em ' + q.m + ' m (forma ' + q.fs + ' G): desenho ' + (v.xd - v.xe).toFixed(1) + ' × esperado ' + larg.toFixed(1) + ', centro ' + ((v.xd + v.xe) / 2).toFixed(1) + ', altura ' + v.y + ' × ' + Yesp(q.m).toFixed(1); }
        nPts++;
      });
      if (ruim) e.push('largura: ' + quem + ' V' + p.volta + ' — ' + ruim + ' de ' + esp.length + ' pontos não seguem a força do pacote; ' + ex);
    }
    for (const [quem, p, lado] of [['melhor', I, -1], ['feita', F, 1]]) for (const qual of ['tirou', 'pisou', 'pico', 'soltou']) {
      const mk = qual === 'tirou' ? { m: p.tempo.marcos.tirouPe.m, fsLinha: 0 } : p.marcos[qual], yE = Math.max(0, Math.min(1000, Yesp(mk.m))), r = Math.min(500, meiaEsp(mk.fsLinha) + ANEL_T * 1000);
      const m = h.match(new RegExp('<line x1="(-?[\\d.]+)" x2="(-?[\\d.]+)" y1="(-?[\\d.]+)" y2="(-?[\\d.]+)"[^>]*data-ci-risco="' + quem + '-' + qual + '"')), v = m ? m.slice(1).map(Number) : null;
      if (!v) { e.push('risco: falta o risco ' + quem + '-' + qual); continue; }
      if (Math.abs(v[2] - yE) > TOL_Y || Math.abs(v[3] - yE) > TOL_Y) e.push('risco: ' + quem + '-' + qual + ' na altura ' + v[3] + ' × ' + yE.toFixed(1) + ' do metro ' + mk.m);
      if (v[0] !== (lado < 0 ? 0 : 1000) || Math.abs(v[1] - (CX + lado * r)) > TOL_EIXO) e.push('risco: ' + quem + '-' + qual + ' vai de ' + v[0] + ' a ' + v[1] + ' × ' + (lado < 0 ? 0 : 1000) + ' a ' + (CX + lado * r).toFixed(1) + ' (a borda do anel)');
      const a = h.match(new RegExp('<i class="cif-anel f" style="--c:[^;]*;top:(-?[\\d.]+)%;width:(-?[\\d.]+)%" data-ci-anel="' + quem + '-' + qual + '"'));
      if (!a) { e.push('anel: falta o anel ' + quem + '-' + qual); continue; }
      if (Math.abs(Number(a[1]) - yE / 10) > TOL_PC || Math.abs(Number(a[2]) - 2 * r / 10) > TOL_PC) e.push('anel: ' + quem + '-' + qual + ' em ' + a[1] + '% com ' + a[2] + '% de largura × ' + (yE / 10).toFixed(2) + '% e ' + (2 * r / 10).toFixed(2) + '%');
    }
    return { e, nPts };
  };
  /** todas as curvas × todas as comparadas como feita, com o desenho dado */
  const medirTudo = (desenhar) => {
    const erros = []; let nPts = 0, telas = 0;
    C.trechos.forEach((c, i) => {
      if (!c.ok || !c.freada) return;
      for (const p of c.freada.passagens.filter(p => !p.ref)) {
        const r = medirSolido(desenhar(C, i, { feita: p.volta }), c, p.volta);
        erros.push(...r.e.map(x => 'curva ' + c.i + ' feita V' + p.volta + ' · ' + x)); nPts += r.nPts; telas++;
      }
    });
    return { erros, nPts, telas };
  };
  const B = medirTudo(htmlCurvaInteira), de = (re) => B.erros.filter(x => re.test(x));
  const minPts = C.trechos.filter(c => c.ok && c.freada).reduce((a, c) => a + c.freada.passagens.filter(p => !p.ref).length * 2 * 20, 0);
  t('sólido: a espessura em cada metro = a força alisada do pacote, na feita (cheia) e na melhor (contorno), as duas no eixo do tubo (' + B.nPts + ' pontos em ' + B.telas + ' telas: 7 curvas × cada comparada como feita)',
    B.telas >= 7 && B.nPts >= minPts && de(/largura:|suave:/).length === 0, { nPts: B.nPts, minPts, erros: de(/largura:|suave:/).slice(0, 3) });
  t('sólido: a janela em pé contém a freada de todas as passagens da curva e a régua em cima do tubo diz a escala usada nas duas formas', de(/janela:|escala:/).length === 0, de(/janela:|escala:/).slice(0, 3));
  t('sólido: o risco e o anel de TIROU O PÉ · PISOU · PICO · SOLTOU ficam na altura do metro de cada marco e o anel passa por fora da forma ali', de(/risco:|anel:/).length === 0, de(/risco:|anel:/).slice(0, 3));
  // CONTROLES: o desenho errado de propósito → a régua tem de reprovar
  const reprova = async (trocas, re) => { const M = await telaMutada(trocas); return medirTudo(M.htmlCurvaInteira).erros.filter(x => re.test(x)).length; };
  const FITA_CHEIA = "fita(ptsC, 'fs', 0.5, meia, Y)";
  const c1 = await reprova([['MEIA * Math.max(0, Math.min(topo, f == null ? 0 : f)) / topo', 'MEIA * 0.5']], /largura:/);
  t('CONTROLE: sólido de espessura fixa (não acompanha a força) → a régua reprova', c1 > 0, c1);
  const c2 = await reprova([[FITA_CHEIA, "fita(ptsC, 'fs', 0.5, (f) => meia(f) * 1.3, Y)"]], /largura: feita/);
  t('CONTROLE: a feita desenhada 30% mais grossa que a melhor (escalas diferentes) → a régua reprova', c2 > 0, c2);
  const c3 = await reprova([['ptsC = naJanela(cheia.p)', 'ptsC = naJanela(R.melhor)']], /largura: feita/);
  t('CONTROLE: o sólido da feita desenhado com a força de outra volta → a régua reprova', c3 > 0, c3);
  const c7 = await reprova([[FITA_CHEIA, "fita(ptsC, 'f', 0.5, meia, Y)"]], /largura: feita/);
  t('CONTROLE: sólido desenhado com a força bruta (serrilhada) no lugar da alisada → a régua reprova', c7 > 0, c7);
  const c8 = await reprova([["dM = fita(ptsM, 'fs', 0.5, meia, Y)", "dM = fita(ptsM, 'fs', 0.3, meia, Y)"]], /largura: melhor/);
  t('CONTROLE: contorno da melhor fora do eixo do tubo → a régua reprova', c8 > 0, c8);
  const cTirou = await reprova([["if (tp && tp.m != null) lista.push({ qual: 'tirou', m: tp.m,", "if (tp && tp.m != null) lista.push({ qual: 'tirou', m: tp.m + 15,"]], /risco: (melhor|feita)-tirou|anel: (melhor|feita)-tirou/);
  t('CONTROLE: anel e risco do TIROU O PÉ 15 m fora do metro dele → a régua reprova', cTirou > 0, cTirou);
  const c4 = await reprova([['const Y = (m) => 1 - (m - y0) / (y1 - y0);', 'const Y = (m) => (m - y0) / (y1 - y0);']], /largura:|risco:/);
  t('CONTROLE: sólido de cabeça para baixo (entrada em cima) → a régua reprova', c4 > 0, c4);
  const c5 = await reprova([['const FOLGA_DEPOIS_M = 20;', 'const FOLGA_DEPOIS_M = -60;']], /janela:/);
  t('CONTROLE: sólido cortado antes de ele soltar o freio → a régua reprova', c5 > 0, c5);
  const c6 = await reprova([['const lo = Math.min(a[0], b[0]), hi = Math.max(a[0], b[0]), pr = (v) => Math.max(lo, Math.min(hi, v));', 'const pr = (v) => v + 6;']], /suave:/);
  t('CONTROLE: curva da borda inchando entre dois pontos medidos → a régua reprova', c6 > 0, c6);
  const c9 = await reprova([['y: Math.max(0, Math.min(1, Y(x.m)))', 'y: Math.max(0, Math.min(1, Y(x.m) + 0.05))']], /risco:|anel:/);
  t('CONTROLE: risco e anel 5% abaixo do metro do marco → a régua reprova', c9 > 0, c9);
}

// ── 8. ROLAGEM · onde focar (Flávio 10/11 ~16h55: «Resgata também o painel de rolagem») ──
// RÉGUA PELA FONTE: por curva, a mediana da rolagem que custa das voltas válidas que frearam e a da última volta, lidas
// direto das passagens da Frenagem (outro caminho que o ranking); a tela tem de mostrar isso, na ordem da maior para a menor.
console.log('8. rolagem · onde focar: o pacote é o MESMO do Ponto ideal e a tela mostra a mediana de cada curva, a última volta e a meta');
{
  const r2T = (v) => Math.round(v * 100) / 100;
  const fonteRol = FR.trechos.map(tf => { const ps = tf.passagens.filter(p => p.valida && p.freou && p.rolagemCustaS != null);
    return { i: tf.i, nome: tf.nome, med: ps.length ? r2T(mediana(ps.map(p => p.rolagemCustaS))) : null,
      tot: ps.length ? r2T(mediana(ps.map(p => p.rolagemS))) : null, ult: ps.length ? ps.reduce((a, p) => (p.volta > a.volta ? p : a)).rolagemCustaS : null }; })
    .sort((a, b) => (b.med == null ? -1 : b.med) - (a.med == null ? -1 : a.med) || a.i - b.i);
  /** lê o painel da rolagem de uma tela */
  const lerRol = (h) => {
    const esc = h.match(/data-ci="rol-linhas" data-ci-rol-escala="([\d.]+)"/), meta = h.match(/data-ci="rol-meta" data-ci-rol-meta="([\d.]+)"><i style="left:([\d.]+)%;bottom:17px"><\/i><em style="left:([\d.]+)%">([^<]*)<\/em>/);
    const linhas = [...h.matchAll(/<div class="cif-rol-l( sel)?" data-curva="(-?\d+)" data-ci-rol-curva="(\d+)" data-ci-rol-nivel="([^"]*)" style="--c:[^"]*">(.*?)<\/div>/g)].map(m => {
      const mi = m[5], tot = mi.match(/<b style="width:([\d.]+)%" data-ci-rol-total="([\d.]+)"><\/b>/), barra = mi.match(/<i style="width:([\d.]+)%" data-ci-rol-barra="([\d.]+)"><\/i>/), ult = mi.match(/<u style="left:([\d.]+)%" data-ci-rol-ultima="([\d.]+)"><\/u>/);
      return { sel: !!m[1], curva: Number(m[2]), i: Number(m[3]), nivel: m[4], k: (mi.match(/<span class="cif-rol-k" style="[^"]*">(\d+)<\/span>/) || [])[1], nome: (mi.match(/<b class="cif-rol-n" style="[^"]*">([^<]*)<\/b>/) || [])[1],
        barraPc: barra ? Number(barra[1]) : null, barraV: barra ? Number(barra[2]) : null, ultPc: ult ? Number(ult[1]) : null, ultV: ult ? Number(ult[2]) : null,
        valor: (mi.match(/data-ci-rol-valor="\d+">([^<]*)/) || [])[1], comS: /data-ci-rol-valor="\d+">[^<]*<i>s<\/i>(<small[^>]*>[^<]*<\/small>)?<\/span>/.test(mi),
        totPc: tot ? Number(tot[1]) : null, totV: tot ? Number(tot[2]) : null, de: (mi.match(/data-ci-rol-de="[\d.]+">([^<]*)<\/small>/) || [])[1] || null };
    });
    return { estado: (h.match(/data-ci="rolagem" data-ci-rol="([^"]*)"/) || [])[1], escala: esc ? Number(esc[1]) : null, linhas,
      meta: meta ? { v: Number(meta[1]), pc: Number(meta[2]), pcNome: Number(meta[3]), nome: meta[4] } : null, soma: (h.match(/data-ci="rol-soma">volta típica<b>([^<]*)<i>s<\/i><\/b>/) || [])[1] };
  };
  /** uma tela (curva de índice iSel escolhida) contra a FONTE (as passagens da Frenagem) e o pacote → erros */
  const divRol = (h, Cx, iSel) => {
    const L = lerRol(h), RL = Cx.rolagem, e = [], PC = 0.006;
    if (L.estado !== 'ok' || !L.escala || !L.meta) return ['painel: sem as linhas, a escala ou a meta (' + L.estado + ')'];
    if (L.linhas.map(l => l.i).join(',') !== fonteRol.map(x => x.i).join(',')) e.push('ordem: tela ' + L.linhas.map(l => l.i).join(',') + ' ≠ fonte ' + fonteRol.map(x => x.i).join(',') + ' (maior rolagem primeiro)');
    else L.linhas.forEach((l, k) => {
      const x = fonteRol[k], c = RL.porCurva.find(q => q.i === l.i), onde = 'curva ' + l.i + ': ';
      if (Number(l.k) !== k + 1 || l.nome !== escT(curtoT(x.nome)) || l.curva !== Cx.trechos.findIndex(q => q.i === l.i)) e.push(onde + 'linha: posição ' + l.k + ', nome «' + l.nome + '», clique na curva ' + l.curva);
      if (l.sel !== (l.i === Cx.trechos[iSel].i)) e.push(onde + 'linha: marcada como escolhida ' + l.sel + ' com a curva ' + Cx.trechos[iSel].i + ' escolhida');
      if (x.med == null) { if (l.barraV != null || l.valor !== 'sem medida') e.push(onde + 'barra: sem medida na fonte e a tela mostra ' + l.valor); return; }
      if (l.barraV !== x.med || l.valor !== nn(x.med, 2) || !l.comS) e.push(onde + 'número: tela ' + l.valor + ' (barra ' + l.barraV + ') ≠ mediana da fonte ' + x.med);
      if (Math.abs(l.barraPc - 100 * Math.min(1, x.med / L.escala)) > PC) e.push(onde + 'barra: ' + l.barraPc + '% ≠ ' + (100 * x.med / L.escala).toFixed(2) + '% (mediana ÷ escala)');
      // 11/11 rolagem ponderada: faixa clara até a rolagem TOTAL (mediana de rolagemS) e «de X» ao lado do número
      if (x.tot > x.med && (l.totV !== x.tot || Math.abs(l.totPc - 100 * Math.min(1, x.tot / L.escala)) > PC || l.de !== 'de ' + nn(x.tot, 1)))
        e.push(onde + 'total: faixa ' + l.totV + ' (' + l.totPc + '%, «' + l.de + '») ≠ rolagem total da fonte ' + x.tot);
      if (l.ultV !== x.ult || Math.abs(l.ultPc - 100 * Math.min(1, x.ult / L.escala)) > PC) e.push(onde + 'última: traço em ' + l.ultPc + '% (' + l.ultV + ' s) ≠ ' + (100 * x.ult / L.escala).toFixed(2) + '% (' + x.ult + ' s da última volta)');
      if (l.nivel !== (c && c.nivel || '')) e.push(onde + 'nível: ' + l.nivel + ' ≠ ' + (c && c.nivel) + ' do pacote');
    });
    const maior = Math.max(RL.metaS, ...fonteRol.flatMap(x => [x.med || 0, x.tot || 0, x.ult || 0]));
    if (L.escala < maior - 1e-9) e.push('escala: ' + L.escala + ' s corta a maior rolagem da tela (' + maior + ' s)');
    if (L.meta.v !== RL.metaS || Math.abs(L.meta.pc - 100 * RL.metaS / L.escala) > PC || L.meta.pcNome !== L.meta.pc || L.meta.nome !== 'meta ' + nn(RL.metaS, 2) + ' s') e.push('meta: ' + JSON.stringify(L.meta) + ' ≠ ' + RL.metaS + ' s do pacote');
    if (L.soma !== nn(fonteRol.reduce((s, x) => s + (x.med || 0), 0), 1)) e.push('soma: «' + L.soma + '» ≠ a soma das medianas da fonte (' + fonteRol.reduce((s, x) => s + (x.med || 0), 0).toFixed(2) + ' s)');
    return e;
  };
  const tudoRol = (desenhar, Cx) => { const e = []; Cx.trechos.forEach((c, i) => e.push(...divRol(desenhar(Cx, i, {}), Cx, i).map(x => 'escolhida ' + c.i + ' · ' + x))); return e; };
  t('rolagem: o pacote da Curva inteira leva o MESMO objeto que o Ponto ideal (repasse, nenhuma conta aqui)', C.rolagem === P.rolagem && !!P.rolagem && P.rolagem.ok === true);
  t('rolagem: a fonte mede (' + fonteRol.filter(x => x.med != null).length + ' curvas com rolagem; em ' + fonteRol.filter(x => x.med != null && x.ult !== x.med).length + ' a última volta difere da mediana — senão o controle «última no lugar da mediana» seria cego)',
    fonteRol.filter(x => x.med != null).length >= 3 && fonteRol.filter(x => x.med != null && x.ult !== x.med).length >= 1);
  const eR = tudoRol(htmlCurvaInteira, C), deR = (re) => eR.filter(x => re.test(x));
  t('rolagem: uma linha por curva, da maior rolagem para a menor, com o nome, o clique na curva certa e só a curva escolhida marcada', deR(/painel:|ordem:|linha:/).length === 0, deR(/painel:|ordem:|linha:/).slice(0, 3));
  t('rolagem: o número e o líquido do tubo = a MEDIANA das voltas válidas da fonte; o traço branco = a última volta; a cor = o nível do pacote', deR(/número:|barra:|última:|nível:/).length === 0, deR(/número:|barra:|última:|nível:/).slice(0, 3));
  t('rolagem ponderada (11/11): faixa clara até a rolagem TOTAL da fonte e «de X s» ao lado do número (apontando na força lateral)',
    deR(/total:/).length === 0 && fonteRol.some(x => x.tot > x.med), deR(/total:/).slice(0, 3));
  t('rolagem: a meta (' + nn(P.rolagem.metaS, 2) + ' s) no lugar certo da escala, a escala não corta nenhuma curva e a «volta típica» = a soma das medianas (' + nn(P.rolagem.somaS, 1) + ' s)', deR(/escala:|meta:|soma:/).length === 0, deR(/escala:|meta:|soma:/).slice(0, 3));
  // CONTROLES
  const mR1 = await telaMutada([["'<i style=\"width:' + X(c.medianaS) + '\"", "'<i style=\"width:' + X(c.ultima.s) + '\""]]);
  t('CONTROLE: o líquido do tubo com a última volta no lugar da mediana → a régua reprova', tudoRol(mR1.htmlCurvaInteira, C).some(x => /barra:/.test(x)));
  const mR2 = await telaMutada([["n(c.medianaS, 2) + '<i>s</i>' +", "n(c.ultima.s, 2) + '<i>s</i>' +"]]);
  t('CONTROLE: o número da linha com a última volta no lugar da mediana → a régua reprova', tudoRol(mR2.htmlCurvaInteira, C).some(x => /número:/.test(x)));
  const mRt = await telaMutada([["'<b style=\"width:' + X(c.medianaTotalS) + '\"", "'<b style=\"width:' + X(c.medianaS) + '\""]]);
  t('CONTROLE: faixa da rolagem total desenhada no tamanho da que custa → a régua reprova', tudoRol(mRt.htmlCurvaInteira, C).some(x => /total:/.test(x)));
  const mR3 = await telaMutada([['RL.porCurva.forEach((c, k) => {', 'RL.porCurva.slice().reverse().forEach((c, k) => {']]);
  t('CONTROLE: linhas da menor rolagem para a maior → a régua reprova na ordem', tudoRol(mR3.htmlCurvaInteira, C).some(x => /ordem:/.test(x)));
  const mR4 = await contaMutada([['rolagem: ponto.rolagem || null };', 'rolagem: ponto.rolagem ? { ...ponto.rolagem, porCurva: ponto.rolagem.porCurva.slice().reverse() } : null };']]);
  const C4r = mR4.analisarCurvaInteira(pagina, FR, P);
  t('CONTROLE: conta que mexe na ordem do ranking em vez de repassar → deixa de ser o mesmo objeto e a tela reprova na ordem', C4r.rolagem !== P.rolagem && tudoRol(htmlCurvaInteira, C4r).some(x => /ordem:/.test(x)));
  // sem pacote de rolagem: o painel diz que não tem medida e o resto da tela segue
  const hSem = [null, { ok: false, porCurva: [], somaS: null, metaS: 0.3, perdaS: 0.6, perdaM: 15 }].map(r => htmlCurvaInteira({ ...C, rolagem: r }, 0, {}));
  t('rolagem: sem pacote (ou pacote sem medida) o painel diz «Sem rolagem medida ainda» e a freada e o resumo seguem na tela', hSem.every(h => /data-ci="rolagem" data-ci-rol="vazio"/.test(h) && /data-ci="rol-vazio">Sem rolagem medida ainda\./.test(h)
    && !/data-ci-rol-curva=/.test(h) && /data-ci="freada"/.test(h) && /data-ci="escolhida"/.test(h) && !/NaN|undefined|Infinity/.test(h) && abreFecha(h).length === 0));
}

// ── 9. TELA ÚNICA fora de dia de pista: a Curva inteira do ÚLTIMO DIA gravado (sessões juntas) ──
// Flávio 10/11: «clicou lá em ponto ideal, se não está em dia de corrida, você pega [...] o que tiver» + 18h15 «criando uma tela
// única». Com a TV em repouso a visão abre o último dia (ponto-recente.js + pontoIdealDoDia); a tela única precisa da página e da
// Frenagem DAQUELE dia — medido antes do acerto: a tela mostrava só «Esta origem não traz a página da volta».
// A casa guarda a origem do pacote do dia (fontesDoPontoDoDia) e a tela faz a Curva inteira em cima dela.
// RÉGUA: (a) a página e a Frenagem guardadas = as refeitas aqui por outro caminho (cada sessão → página → juntar → Frenagem);
// (b) a Curva inteira do dia passa pela MESMA régua independente da seção 1 (varredura linear do perfil).
console.log('9. tela única fora de dia de pista: a Curva inteira do último dia gravado (31/10, sessões juntas)');
{
  const { pontoIdealDoDia, fontesDoPontoDoDia, juntarPaginasDoDia } = await import('../web/command-box/cerebro/cerebro-tv-visoes.js');
  const { criarPaginaAoVivo } = await import('../web/command-box/cerebro/cerebro-pagina-volta.js');
  const FIX = new URL('../web/command-box/fixtures/volta-sozinha-2026-10-31/', import.meta.url);
  const idsDia = ['sessao-2026-10-31T14-11-22-032', 'sessao-2026-10-31T14-19-34-408', 'sessao-2026-10-31T16-35-20-358'];
  const criarC = () => criarCerebroGpsTv({ guardarVoltas: true, guardarPontos: true });
  const sis = [];
  for (const id of idsDia) {
    const pp = JSON.parse(gunzipSync(readFileSync(new URL(id + '.json.gz', FIX))).toString('utf8')), ls = [];
    for (const r of [...pp].sort((a, b) => a.parte - b.parte)) { if (!r || r.parte === 0) continue; const a = typeof r.amostras === 'string' ? JSON.parse(r.amostras) : r.amostras; if (Array.isArray(a)) ls.push(...a); }
    const px = (await carregarSessaoReplay(id, { baixarSessao: async () => ls })).pontos;
    sis.push(px.length ? indexarSessao(px, criarC).sessaoInteira : null);
  }
  const PD = pontoIdealDoDia(sis, { guardarFontes: true }), FD = fontesDoPontoDoDia(PD);
  // (a) régua: a página e a Frenagem do dia refeitas por outro caminho (sem passar por pontoIdealDoDia)
  const pgR = juntarPaginasDoDia(sis.map(x => x && x.cerebro && x.snap ? criarPaginaAoVivo().ler(x.cerebro, { transmissaoAcabou: true }) : null));
  const frR = pgR ? analisarFrenagemPorTrecho(pgR) : null;
  t('o dia 31/10 dá conta com mais de uma sessão junta (senão a prova não mede o caso do dia)', PD.ok && PD.dia && PD.dia.sessoes >= 2 && PD.trechos.length >= 3, PD.dia);
  t('a casa devolve a origem do pacote do dia: a página (com as voltas do dia) e a Frenagem que o geraram',
    !!FD && !!pgR && FD.pagina.voltas.length === pgR.voltas.length && FD.pagina.voltas.length === PD.dia.voltas && FD.pagina.voltas.length > pagina.voltas.length
    && JSON.stringify(FD.pagina.voltas.map(v => [v.n, v.nNaSessao, v.sessaoDoDia])) === JSON.stringify(pgR.voltas.map(v => [v.n, v.nNaSessao, v.sessaoDoDia]))
    && JSON.stringify(FD.frenagem) === JSON.stringify(frR), FD ? { voltas: FD.pagina.voltas.length, dia: PD.dia } : 'sem origem');
  t('o pacote que o app da Apple TV recebe não mudou: a origem fica de fora dele (mesmo JSON de Ponto ideal + dia)',
    !!pgR && JSON.stringify(PD) === JSON.stringify({ ...analisarPontoIdeal(pgR, frR), dia: pgR.dia }) && !('pagina' in PD) && !('frenagem' in PD));
  t('CONTROLE: cópia do pacote do dia e pacote de sessão (não é do dia) → sem origem (a tela avisa em vez de usar página errada)',
    fontesDoPontoDoDia({ ...PD }) === null && fontesDoPontoDoDia(P) === null && fontesDoPontoDoDia(null) === null);
  const PDapp = pontoIdealDoDia(sis);   // o caminho do app da Apple TV: não pede as fontes
  t('sem pedir (caminho do app da Apple TV), a página do dia NÃO fica guardada na memória e o pacote é o mesmo',
    fontesDoPontoDoDia(PDapp) === null && JSON.stringify(PDapp) === JSON.stringify(PD));
  // (b) a Curva inteira do dia pela mesma régua independente da seção 1
  const CD = FD ? curvaInteiraDoPacote(FD.pagina, FD.frenagem, PD) : null, RD = FD ? regua(FD.pagina, FD.frenagem, PD) : [];
  const dvD = CD ? divergencias(CD, RD) : ['sem pacote'];
  // o dia mede de verdade (não é verde por cegueira): nas curvas com conta, o dia tem MAIS passagens que a sessão 11h19 sozinha
  // (entra a volta da sessão das 13h35). Curva em que a melhor passagem do dia veio de sessão sem força G medida (13h35, sem o
  // zero do box: não há soltou/retomada) fica de fora COM O MOTIVO escrito — 31/10: Reta Oposta e Placar (triagem 10/11).
  const medD = CD ? CD.trechos.filter(c => c.ok) : [], foraD = CD ? CD.trechos.filter(c => !c.ok) : [];
  const nPassD = RD.reduce((n, r) => n + (r.ok ? r.pass.length : 0), 0);
  t('Curva inteira do DIA: referência, passagens, pernas, comparadas, típica e elo = a régua refeita por outro caminho (' + medD.length + ' curvas, ' + nPassD + ' passagens)',
    !!CD && CD.ok && medD.length >= 3 && nPassD >= medD.length * 2 && dvD.length === 0, dvD.slice(0, 6));
  t('Curva inteira do DIA: em toda curva medida o dia tem mais passagens que a sessão 11h19 sozinha (as sessões entraram juntas)',
    medD.length > 0 && medD.every(c => { const s1 = C.trechos.find(x => x.i === c.i); return s1 && s1.ok && c.passagens.length > s1.passagens.length; }), medD.map(c => c.passagens.length));
  t('Curva inteira do DIA: curva sem conta sai com o motivo escrito, nunca em silêncio (' + foraD.length + ' de ' + (CD ? CD.trechos.length : 0) + ' em 31/10)',
    foraD.every(c => typeof c.motivo === 'string' && c.motivo.length > 10) && medD.length + foraD.length === PD.trechos.length, foraD.map(c => c.nome + ': ' + c.motivo));
  const CDerrada = FD ? analisarCurvaInteira(pagina, FR, PD) : null;   // a página da SESSÃO 11h19 com o pacote do DIA
  t('CONTROLE: a página de uma sessão só com o pacote do dia → a régua do dia reprova (a tela tem de usar a página do DIA)',
    !!CDerrada && (CDerrada.ok === false || divergencias(CDerrada, RD).length > 0));
  const hD = CD ? htmlCurvaInteira(CD, 0, {}) : '';
  t('desenho do dia: as 3 caixas (freada · onde o tempo vaza · rolagem) sem NaN', ['freada', 'vaza', 'rolagem'].every(q => (hD.match(new RegExp('data-ci="' + q + '"', 'g')) || []).length === 1) && !/NaN|undefined|Infinity/.test(hD));
  // a ligação na TV web: com origem (último dia), a tela pede a origem à casa e mostra o selo do dia
  const tvWeb9 = readFileSync(new URL('../_design-reference/mockup-command-box-vista-piloto.html', import.meta.url), 'utf8');
  const ligaDia = (src) => src.includes('pacoteDoDia: function(s){ return pontoIdealDoDia(s, { guardarFontes: true }); },') && src.includes('var FD = origem ? fontesDoPontoDoDia(P) : null;') && src.includes('var FRci = origem ? (FD ? FD.frenagem : null) :')
    && src.includes('PGci = FRci ? (origem ? FD.pagina : frenagem.pagina()) : null, CI = FRci ? curvaInteiraDoPacote(PGci, FRci, P)') && src.includes("(origem && !escolhaPonto ? '<b data-pix=\"origem\"") && src.includes("esc(origem) + ' · sem carro na pista</b>'");
  t('TV web: fora de dia de pista a tela única usa a página e a Frenagem do dia (pela casa) e mostra o selo «DIA … · sem carro na pista»', ligaDia(tvWeb9));
  t('CONTROLE: a ligação antiga (sem a Frenagem do dia: só um aviso na tela) → a régua reprova',
    !ligaDia(tvWeb9.replace('var FRci = origem ? (FD ? FD.frenagem : null) :', 'var FRci = origem ? null :')) && tvWeb9.includes('var FRci = origem ? (FD ? FD.frenagem : null) :'));
}

// ── 10. A COLUNA DO MEIO da tela única: onde freou × quanto custou · curva rápida × saída forte · as passagens ──
// Flávio 10/11: painel p1fast-ponto-tela-unica-1832 = B («os dois gráficos da pisada e a tabela das passagens ENTRAM na tela
// única») e, ~19h15, «coloque os dois objetos onde freou e curva rápida x saída forte.. no mesmo padrão gráfico do formato da
// freada». As 3 peças são REPASSE do pacote do Ponto ideal (`ctx.ponto`; a conta é de cerebro-frenagem-custo.js e tem catraca
// própria): a régua sai DELE e do pacote da Curva inteira (qual é a FEITA do sólido), nunca do desenho —
//   · quais voltas = refeito aqui: as 5 de menor custo ∪ as 5 mais recentes (válidas com custo) ∪ a FEITA do sólido;
//   · onde está cada ponto = o valor da passagem pela escala que o quadro declara, no sentido certo (frear mais tarde à
//     direita, custar menos em cima; curva mais rápida à direita, saída mais forte em cima), sem ponto preso na borda;
//   · os números da faixa = os da passagem, lidos de volta como número; as cores = a legenda da própria faixa;
//   · a laranja = a FEITA do sólido, a mesma nas 3 peças — também a comparada que não é das 5 melhores nem das 5 últimas
//     (achado de 10/11 no dia de pista de 30 passagens: 4 de 7 curvas tinham um botão da FEITA sem ponto nem coluna).
// NOMES DAS VOLTAS em dia de pista: o nó não mede tela; a régua refaz a caixa de cada nome, ponto e texto fixo pelos estilos
// que a tela emite (posição em %, deslocamento em px, letra), nos tamanhos de quadro que a tela promete e nos MEDIDOS no
// Chrome sem janela em 10/11 (346 × 146/148 na TV 16:9 · 375 × 146/148 na média · 461 × 146/148/162 e, com a barra do
// replay mais alta e o palco mais largo, 499 × 146/148/156/162/171 na larga): nenhum nome
// sai do quadro nem cruza ponto de outra volta, outro nome, o selo ou o nome do ideal; a melhor e a feita sempre têm nome;
// o nome do ideal não fica com ponto por baixo.
// OS BOTÕES «5 melhores» e «5 últimas» (Flávio 10/11 ~21h45: «ficou faltando o botão dos últimos 5 passagens e as 5 melhores
// passagens com a possibilidade de aplicar os dois. sendo que nos último 5 sempre fica a referência da melhor passagem.»):
// tudo acima vale em CADA combinação — os dois ligados (as 5 melhores ∪ as 5 últimas), só «5 melhores», só «5 últimas» (as 5
// últimas ∪ a MELHOR, sempre, 1ª coluna da faixa) —, sempre ∪ a FEITA do sólido; o quadro B enquadra pela caixa que a conta
// dá para as voltas ligadas (c.cinco · c.ultimas, que já leva a melhor · as duas); nunca os dois desligados.
// CONTROLES: eixo trocado (A e B); volta de fora; valor de outra volta (ponto e faixa); melhor sem verde; feita de fora que
// não entra; feita de fora LONGE da caixa presa na borda (escala que não abre: as duas, só a saída, só a curva) ou cortada
// pela borda (abre sem folga); `rotular` sem olhar os pontos e sem olhar os nomes; nome do ideal em lugar fixo; botões:
// a melhor some de «5 últimas»; botão que não filtra; os dois desligados; o quadro B sempre na escala das duas listas.
console.log('10. coluna do meio da tela única: os 2 gráficos da pisada e a faixa das passagens = o pacote do Ponto ideal');
{
  const mult = multiplicarParaTeste(pagina, FR, 30), frM = analisarFrenagemPorTrecho(mult.pagina), piM = analisarPontoIdeal(mult.pagina, frM), Cm = analisarCurvaInteira(mult.pagina, frM, piM);
  const num = (s) => (s === '—' ? null : Number(String(s).replace('−', '-').replace('+', '').replace(',', '.')));
  /** lê a coluna do meio de uma tela: escala e pontos dos 2 quadros, nomes postos, a faixa das passagens, a legenda e a feita do sólido */
  const lerMeio = (h) => {
    const quadro = (q) => {
      const m = h.match(new RegExp('data-ci="' + q + '-quadro" data-ci-' + q + 'x="([^"]*)" data-ci-' + q + 'y="([^"]*)"'));
      if (!m) return null;
      return { ex: m[1].split(' ').map(Number), ey: m[2].split(' ').map(Number),
        pts: [...h.matchAll(new RegExp('<i class="cif-pp (\\w+)" style="--c:([^;]+);left:(-?[\\d.]+)%;top:(-?[\\d.]+)%" data-ci-p' + q + '="(-?\\d+)" data-ci-papel="(\\w+)"></i>', 'g'))]
          .map(x => ({ classe: x[1], cor: x[2], x: +x[3] / 100, y: +x[4] / 100, volta: +x[5], papel: x[6] })),
        nomes: [...h.matchAll(new RegExp('<span class="cif-pv (\\w+)" style="--c:[^;]+;left:(-?[\\d.]+)%;top:(-?[\\d.]+)%;--dx:(-?[\\d.]+)px;--dy:(-?[\\d.]+)px" data-ci-n' + q + '="(-?\\d+)">([^<]*)</span>', 'g'))]
          .map(x => ({ papel: x[1], x: +x[2] / 100, y: +x[3] / 100, dx: +x[4], dy: +x[5], volta: +x[6], txt: x[7] })) };
    };
    const kt = h.indexOf('data-ci="pisada-tab"'), tab = kt < 0 ? '' : h.slice(kt, h.indexOf('data-ci="vaza"', kt));
    const cel = (qual) => new Map([...tab.matchAll(new RegExp('<span class="[^"]*" data-ci-t' + qual + '="(-?\\d+)">([^<]*)</span>', 'g'))].map(x => [+x[1], x[2]]));
    return { colunas: (h.match(/data-ci-colunas="(\d)"/) || [])[1], a: quadro('a'), b: quadro('b'),
      cab: [...tab.matchAll(/<span class="cif-tv (\w+)" style="--c:([^"]+)" data-ci-tvolta="(-?\d+)" data-ci-papel="(\w+)"[^>]*>V(-?\d+)<\/span>/g)].map(x => ({ classe: x[1], cor: x[2], volta: +x[3], papel: x[4], txt: +x[5] })),
      freou: cel('freou'), saida: cel('saida'), custo: cel('custo'),
      leg: { melhor: (tab.match(/<span><i style="background:([^;"]+)"><\/i>melhor<\/span>/) || [])[1] || null, feita: (tab.match(/<span><i style="background:([^;"]+)"><\/i>feita<\/span>/) || [])[1] || null,
        ultima: (tab.match(/box-shadow:inset 0 0 0 1\.5px ([^;"]+)"><\/i>(?:só nas últimas|fora das 5 melhores)<\/span>/) || [])[1] || null },
      legAzul: (tab.match(/box-shadow:inset 0 0 0 1\.5px [^;"]+"><\/i>([^<]*)<\/span>/) || [])[1] || null,
      vendo: (h.match(/data-ci="pisada" data-ci-vendo="([^"]*)"/) || [])[1] || null, sub: (tab.match(/<span class="cif-tit">Passagens<b>([^<]*)<\/b>/) || [])[1] || null,
      solido: (h.match(/data-ci-feita-volta="(-?\d*)"/) || [])[1] };
  };
  /** o que a coluna do meio TEM de mostrar numa curva: pelo pacote do Ponto ideal (voltas, valores) e pelo da Curva inteira (a feita do sólido) */
  const MODOS = [{ cinco: true, ultimas: true }, { cinco: true, ultimas: false }, { cinco: false, ultimas: true }];
  const nomeModo = (m) => (!m || (m.cinco && m.ultimas) ? 'os dois' : m.cinco ? 'só 5 melhores' : 'só 5 últimas');
  /** a caixa que a conta dá para as voltas ligadas (o quadro B enquadra por ela, aberta pela linha do ideal) */
  const caixaDoModo = (tp, M) => {
    const cq = tp.compromisso; if (!cq) return null;
    const cx = [...(M.cinco ? [cq.cinco || cq] : []), ...(M.ultimas ? [cq.ultimas || cq] : [])];
    let s0 = Math.min(...cx.map(q => q.sDe)), s1 = Math.max(...cx.map(q => q.sAte)), k0 = Math.min(...cx.map(q => q.kDe)), k1 = Math.max(...cx.map(q => q.kAte));
    const TE = tp.gIdeal && tp.gIdeal.vale && tp.gIdeal.kmhTopo != null ? tp.gIdeal : null;
    if (TE) { k0 = Math.min(k0, TE.kmhTopo - 1); k1 = Math.max(k1, TE.kmhTopo + 1); }
    if (s1 - s0 < 1e-6) { s0 -= 0.05; s1 += 0.05; }
    if (k1 - k0 < 1e-6) { k0 -= 1; k1 += 1; }
    return { s0, s1, k0, k1 };
  };
  const esperado = (Cx, Px, i, pedida, modo) => {
    const M = modo || MODOS[0];
    const c = Cx.trechos[i], tp = Px.trechos.find(x => x.i === c.i);
    const okP = tp.passagens.filter(p => p.valida && p.totalS != null);
    const cinco = okP.slice().sort((a, b) => a.totalS - b.totalS || a.volta - b.volta).slice(0, MELHORES_NA_TELA).map(p => p.volta);
    const ult = okP.slice().sort((a, b) => b.volta - a.volta).slice(0, MELHORES_NA_TELA).map(p => p.volta);
    const comps = c.ok && c.freada ? c.freada.passagens.filter(p => !p.ref).map(p => p.volta) : [];
    const feita = comps.includes(pedida) ? pedida : c.ok && c.freada && comps.includes(c.freada.feita) ? c.freada.feita : null;
    const melhor = cinco.length ? cinco[0] : null;
    // na frente: as 5 melhores; só com «5 últimas», a melhor sozinha (a referência); depois as últimas (se ligadas)
    const frente = M.cinco ? cinco : melhor != null ? [melhor] : [], base = [...new Set([...frente, ...(M.ultimas ? ult : [])])];
    return { c, tp, cinco, ult, comps, feita, melhor, modo: M, frente, base, conj: [...new Set([...base, ...(feita != null ? [feita] : [])])],
      fora: feita != null && !base.includes(feita),
      pass: (v) => tp.passagens.find(p => p.volta === v) || null,
      papel: (v) => (v === melhor ? 'melhor' : v === feita ? 'feita' : cinco.includes(v) ? 'cinco' : 'ultima') };
  };
  /** as divergências de UMA tela contra o esperado (lista vazia = bate) */
  const divMeio = (h, E) => {
    const e = [], M = lerMeio(h), pos = (v, ex) => (v - ex[0]) / (ex[1] - ex[0]), lista = (vs) => vs.slice().sort((x, y) => x - y).join(',');
    if (M.colunas !== '3' || !M.a || !M.b || !M.cab.length) return ['a coluna do meio não nasceu inteira (colunas ' + M.colunas + ', A ' + !!M.a + ', B ' + !!M.b + ', faixa ' + M.cab.length + ')'];
    if (String(E.feita == null ? '' : E.feita) !== M.solido) e.push('o sólido mostra a feita «' + M.solido + '» ≠ V' + E.feita);
    const espA = E.conj.filter(v => { const p = E.pass(v); return p && p.valida && p.freou && p.pisouM != null && p.deltaS != null; });
    const espB = E.conj.filter(v => { const p = E.pass(v); return p && p.valida && p.curvaS != null && p.kmhSaida != null; });
    if (lista(M.a.pts.map(p => p.volta)) !== lista(espA)) e.push('A: voltas ' + lista(M.a.pts.map(p => p.volta)) + ' ≠ ' + lista(espA) + ' (' + nomeModo(E.modo) + ' ∪ feita)');
    if (lista(M.b.pts.map(p => p.volta)) !== lista(espB)) e.push('B: voltas ' + lista(M.b.pts.map(p => p.volta)) + ' ≠ ' + lista(espB) + ' (' + nomeModo(E.modo) + ' ∪ feita)');
    // a faixa: na frente as 5 melhores (da melhor para a 5ª) — ou a melhor sozinha, só com «5 últimas» — e, depois, as outras pela ordem das voltas
    const ordemEsp = [...E.frente, ...E.conj.filter(v => !E.frente.includes(v)).sort((x, y) => x - y)];
    const vendoEsp = (E.modo.cinco ? 'cinco' : '') + (E.modo.cinco && E.modo.ultimas ? '+' : '') + (E.modo.ultimas ? 'ultimas' : '');
    if (M.vendo !== vendoEsp) e.push('a coluna do meio diz mostrar «' + M.vendo + '» com os botões em «' + nomeModo(E.modo) + '»');
    if (E.tp.validas > 5 && M.sub != null) {
      const s = M.sub, temM = /5 melhores/.test(s), temU = /últimas/.test(s);
      if (E.modo.cinco && E.modo.ultimas ? !(temM && temU) : E.modo.cinco ? !(temM && !temU) : !(temU && !temM && /melhor/.test(s))) e.push('faixa: o título «' + s + '» não diz «' + nomeModo(E.modo) + '»');
    }
    if (M.legAzul != null && M.legAzul !== (E.modo.cinco ? 'só nas últimas' : 'fora das 5 melhores')) e.push('faixa: legenda azul «' + M.legAzul + '» em «' + nomeModo(E.modo) + '»');
    const cxB = E.fora ? null : caixaDoModo(E.tp, E.modo);
    if (cxB && !(M.b.ex[0] === cxB.s1 && M.b.ex[1] === cxB.s0 && M.b.ey[0] === cxB.k1 && M.b.ey[1] === cxB.k0))
      e.push('B: o quadro enquadra ' + M.b.ex.join('–') + ' s × ' + M.b.ey.join('–') + ' km/h ≠ a caixa da conta para «' + nomeModo(E.modo) + '» (' + cxB.s1 + '–' + cxB.s0 + ' × ' + cxB.k1 + '–' + cxB.k0 + ')');
    if (M.cab.map(c => c.volta).join(',') !== ordemEsp.join(',')) e.push('faixa: colunas ' + M.cab.map(c => c.volta).join(',') + ' ≠ ' + ordemEsp.join(','));
    if (!(M.a.ex[0] < M.a.ex[1])) e.push('A: frear mais tarde não fica à direita');
    if (!(M.a.ey[0] < M.a.ey[1])) e.push('A: custar menos não fica em cima');
    if (!(M.b.ex[0] > M.b.ex[1])) e.push('B: curva mais rápida não fica à direita');
    if (!(M.b.ey[0] > M.b.ey[1])) e.push('B: saída mais forte não fica em cima');
    const cores = { melhor: M.leg.melhor, feita: M.leg.feita, ultima: M.leg.ultima };
    if (!cores.melhor || !cores.feita || cores.melhor === cores.feita) e.push('a legenda da faixa não traz as cores da melhor e da feita');
    const papelECor = (onde, it) => {
      const esp = E.papel(it.volta);
      if (it.papel !== esp || it.classe !== esp) e.push(onde + ' V' + it.volta + ': papel ' + it.papel + ' ≠ ' + esp);
      else if (esp === 'cinco' ? Object.values(cores).includes(it.cor) : it.cor !== cores[esp]) e.push(onde + ' V' + it.volta + ' (' + esp + '): cor ' + it.cor + ' ≠ a da legenda');
    };
    for (const [onde, Q, vx, vy] of [['A', M.a, p => p.pisouM, p => p.deltaS], ['B', M.b, p => p.curvaS, p => p.kmhSaida]]) for (const pt of Q.pts) {
      const p = E.pass(pt.volta); if (!p) { e.push(onde + ' V' + pt.volta + ': volta fora do pacote'); continue; }
      const x = pos(vx(p), Q.ex), y = pos(vy(p), Q.ey);
      if (!(x >= 0 && x <= 1 && y >= 0 && y <= 1)) e.push(onde + ' V' + pt.volta + ': o valor cai fora da escala declarada (o ponto fica preso na borda)');
      else if (Math.abs(pt.x - x) > 0.00006 || Math.abs(pt.y - y) > 0.00006) e.push(onde + ' V' + pt.volta + ': ponto em ' + pt.x.toFixed(4) + ' · ' + pt.y.toFixed(4) + ' ≠ ' + x.toFixed(4) + ' · ' + y.toFixed(4) + ' do pacote');
      papelECor(onde, pt);
    }
    const denso = M.cab.length > 6, perto = (lido, vale, tol) => (vale == null ? lido === null : lido !== null && Math.abs(lido - vale) <= tol + 1e-9);
    for (const cb of M.cab) {
      const p = E.pass(cb.volta); if (!p) { e.push('faixa V' + cb.volta + ': volta fora do pacote'); continue; }
      if (cb.txt !== cb.volta) e.push('faixa: a coluna da V' + cb.volta + ' diz V' + cb.txt);
      papelECor('faixa', cb);
      if (!perto(num(M.freou.get(cb.volta)), p.pisouM, denso ? 0.5 : 0.05)) e.push('faixa V' + cb.volta + ' FREOU «' + M.freou.get(cb.volta) + '» ≠ ' + p.pisouM);
      if (!perto(num(M.saida.get(cb.volta)), p.kmhSaida, 0.05)) e.push('faixa V' + cb.volta + ' SAÍDA «' + M.saida.get(cb.volta) + '» ≠ ' + p.kmhSaida);
      if (!perto(num(M.custo.get(cb.volta)), cb.volta === E.melhor ? 0 : p.deltaS, 0.005)) e.push('faixa V' + cb.volta + ' CUSTO «' + M.custo.get(cb.volta) + '» ≠ ' + p.deltaS);
    }
    return e;
  };
  /** todas as curvas de um pacote × a feita padrão e cada botão da FEITA → divergências e o que foi medido */
  const telasDe = (Cx) => { const l = []; Cx.trechos.forEach((c, i) => { const cs = c.ok && c.freada ? c.freada.passagens.filter(p => !p.ref).map(p => p.volta) : []; for (const f of [undefined, ...cs]) l.push([i, f]); }); return l; };
  const correr = (Cx, Px, desenhar, modos = MODOS) => {
    const erros = []; let telas = 0, pontos = 0, fora = 0, maxCol = 0, refFora = 0, filtrou = 0, escalaMuda = 0; const col = {};
    for (const modo of modos) for (const [i, f] of telasDe(Cx)) {
      const E = esperado(Cx, Px, i, f, modo), h = desenhar(Cx, i, { ponto: Px, feita: f, modo }), M = lerMeio(h), nm = nomeModo(modo);
      telas++; pontos += (M.a ? M.a.pts.length : 0) + (M.b ? M.b.pts.length : 0); if (E.fora) fora++; maxCol = Math.max(maxCol, M.cab.length);
      col[nm] = [Math.min(col[nm] ? col[nm][0] : 99, M.cab.length), Math.max(col[nm] ? col[nm][1] : 0, M.cab.length)];
      if (!modo.cinco && E.melhor != null && !E.ult.includes(E.melhor)) refFora++;                       // a melhor entra só como referência
      if (!(modo.cinco && modo.ultimas) && E.conj.length < esperado(Cx, Px, i, f).conj.length) filtrou++;   // o botão tirou voltas da tela
      const c1 = caixaDoModo(E.tp, modo), c2 = caixaDoModo(E.tp, MODOS[0]);
      if (c1 && c2 && !E.fora && (c1.s0 !== c2.s0 || c1.s1 !== c2.s1 || c1.k0 !== c2.k0 || c1.k1 !== c2.k1)) escalaMuda++;
      for (const x of divMeio(h, E)) erros.push(Cx.trechos[i].nome + ' · ' + nm + (f == null ? '' : ' · feita V' + f) + ' · ' + x);
    }
    return { erros, telas, pontos, fora, maxCol, refFora, filtrou, escalaMuda, col };
  };

  const h3 = C.trechos.map((c, i) => htmlCurvaInteira(C, i, { ponto: P })), h2 = C.trechos.map((c, i) => htmlCurvaInteira(C, i, {}));
  const pecas = ['pisada-a', 'pisada-b', 'pisada-tab'], conta = (h, q) => (h.match(new RegExp('data-ci="' + q + '"', 'g')) || []).length, onde = (h, q) => h.indexOf('data-ci="' + q + '"');
  t('com o pacote do Ponto ideal a tela nasce em 3 colunas com as 3 peças, nesta ordem, entre a freada e «Onde o tempo vaza»; sem ele, nas 2 colunas de antes',
    h3.every(h => /data-ci-colunas="3"/.test(h) && conta(h, 'pisada') === 1 && pecas.every(q => conta(h, q) === 1) && ['freada', 'pisada', ...pecas, 'vaza'].every((q, k, a) => !k || onde(h, a[k - 1]) < onde(h, q))
      && !/NaN|undefined|Infinity/.test(h) && abreFecha(h).length === 0)
    && h2.every(h => /data-ci-colunas="2"/.test(h) && conta(h, 'pisada') === 0 && pecas.every(q => conta(h, q) === 0)));
  t('a melhor da régua (menor custo; empate → a volta mais antiga) = a melhor do pacote do Ponto ideal, nas 7 curvas da gravação e nas do dia de pista',
    [[C, P], [Cm, piM]].every(([Cx, Px]) => Cx.trechos.every((c, i) => { const E = esperado(Cx, Px, i); return E.tp.melhor && E.melhor === E.tp.melhor.volta; })));
  const rR = correr(C, P, htmlCurvaInteira), rM = correr(Cm, piM, htmlCurvaInteira);
  t('gravação 31/10, nos 3 jeitos dos botões: voltas, lugar de cada ponto, sentido dos eixos, cores e números da faixa = o pacote do Ponto ideal (' + rR.telas + ' telas, ' + rR.pontos + ' pontos)',
    rR.telas >= C.trechos.length * 2 * MODOS.length && rR.pontos >= rR.telas * 4 && rR.erros.length === 0, rR.erros.slice(0, 5));
  t('30 passagens, nos 3 jeitos dos botões: o mesmo em dia de pista (' + rM.telas + ' telas, ' + rM.pontos + ' pontos, até ' + rM.maxCol + ' colunas na faixa; colunas por jeito ' + JSON.stringify(rM.col) + ')',
    rM.telas >= Cm.trechos.length * 3 * MODOS.length && rM.maxCol >= 9 && rM.maxCol <= 2 * MELHORES_NA_TELA && rM.erros.length === 0, rM.erros.slice(0, 5));
  t('30 passagens: os botões filtram de verdade — só um ligado tira voltas da tela (' + rM.filtrou + ' telas), «só 5 melhores» fica em 5 ou 6 colunas (as 5 + a feita de fora), «só 5 últimas» em 5 a 7 (as 5 + a melhor + a feita de fora)',
    rM.filtrou >= Cm.trechos.length && rM.col['só 5 melhores'] && rM.col['só 5 melhores'][0] >= 5 && rM.col['só 5 melhores'][1] <= 6 && rM.col['só 5 últimas'] && rM.col['só 5 últimas'][0] >= 5 && rM.col['só 5 últimas'][1] <= 7);
  t('30 passagens: «só 5 últimas» com a melhor FORA das 5 últimas existe (' + rM.refFora + ' telas) e nelas a melhor entra como referência, em verde, na 1ª coluna (a régua cobra em toda tela)', rM.refFora >= 1 && rM.erros.length === 0);
  t('30 passagens: com um botão só, o quadro B troca para a caixa daquelas voltas (' + rM.escalaMuda + ' telas em que ela difere da das duas listas)', rM.escalaMuda >= 1 && rM.erros.length === 0);
  const acusa = async (trocas, Cx, Px) => correr(Cx, Px, (await telaMutada(trocas)).htmlCurvaInteira).erros;
  // a regra dos botões: os 3 jeitos possíveis, nunca os dois desligados; abre com os dois ligados
  const regraBotoes = (alternar, botoes) => {
    const e = [], chave = (m) => (m.cinco ? 'c' : '') + (m.ultimas ? 'u' : '');
    for (const m of MODOS) for (const q of ['cinco', 'ultimas']) {
      const r = alternar(m, q);
      if (!r || !(r.cinco || r.ultimas)) e.push('de «' + nomeModo(m) + '», clicar «' + q + '» desliga os dois');
      else if (!MODOS.some(x => chave(x) === chave(r))) e.push('de «' + nomeModo(m) + '», clicar «' + q + '» leva a um jeito que não existe');
      const unico = m[q] && !m[q === 'cinco' ? 'ultimas' : 'cinco'];
      if (r && (unico ? chave(r) !== chave(m) : r[q] === m[q])) e.push('de «' + nomeModo(m) + '», clicar «' + q + '» ' + (unico ? 'mudou o único ligado' : 'não trocou o botão'));
    }
    for (const m of MODOS) {
      const h = botoes(m), bs = [...h.matchAll(/<button type="button" data-ci-modo="(\w+)" aria-pressed="(true|false)" class="(sel|)">([^<]+)<\/button>/g)].map(x => ({ q: x[1], liga: x[2] === 'true', sel: x[3] === 'sel', rot: x[4] }));
      if (bs.map(b => b.q + '=' + b.rot).join(' · ') !== 'cinco=5 melhores · ultimas=5 últimas') e.push('os botões não são «5 melhores» e «5 últimas», nessa ordem: ' + bs.map(b => b.rot).join(' · '));
      for (const b of bs) if (b.liga !== !!m[b.q] || b.sel !== !!m[b.q]) e.push('em «' + nomeModo(m) + '» o botão «' + b.rot + '» aparece ' + (b.sel ? 'ligado' : 'desligado'));
      if (!/class="frx-trechos pix-modo"/.test(h)) e.push('os botões não usam o chrome dos botões das curvas (frx-trechos, depois do filete pix-modo)');
    }
    return e;
  };
  const eB = regraBotoes(alternarModo, botoesDasVoltas);
  t('botões: de qualquer jeito, cada clique troca o botão; o único ligado não desliga; os dois aparecem com o estado certo, no chrome dos botões das curvas', eB.length === 0, eB);
  t('a tela abre com os dois ligados: sem `modo` = MODO_PADRAO = a tela aprovada (o mesmo HTML)', MODO_PADRAO.cinco === true && MODO_PADRAO.ultimas === true
    && C.trechos.every((c, i) => htmlCurvaInteira(C, i, { ponto: P }) === htmlCurvaInteira(C, i, { ponto: P, modo: { cinco: true, ultimas: true } }))
    && Cm.trechos.every((c, i) => htmlCurvaInteira(Cm, i, { ponto: piM }) === htmlCurvaInteira(Cm, i, { ponto: piM, modo: { cinco: true, ultimas: true } })));
  const mDois = await telaMutada([['  return nv.cinco || nv.ultimas ? nv : m;', '  return nv;']]);
  t('CONTROLE: os dois desligados permitidos → a régua dos botões reprova', regraBotoes(mDois.alternarModo, mDois.botoesDasVoltas).some(x => /desliga os dois/.test(x)));
  t('CONTROLE: «só 5 últimas» sem a melhor de referência → reprova (faixa sem a 1ª coluna verde)',
    (await acusa([['const frente = M.cinco ? cinco.slice() : mel != null ? [mel] : [];', 'const frente = M.cinco ? cinco.slice() : [];']], Cm, piM)).some(x => /só 5 últimas · .*faixa: colunas/.test(x)));
  t('CONTROLE: botão que não filtra (a tela ignora o modo) → reprova',
    (await acusa([['const modo = modoDe(ctx && ctx.modo);', 'const modo = modoDe(null);']], Cm, piM)).some(x => /só 5 melhores · .*: voltas /.test(x)));
  t('CONTROLE: o quadro B sempre na escala das duas listas → reprova',
    (await acusa([['const cx = [...(Q.modo.cinco ? [c.cinco || c] : []), ...(Q.modo.ultimas ? [c.ultimas || c] : [])];', 'const cx = [c.cinco || c, c.ultimas || c];']], Cm, piM)).some(x => /B: o quadro enquadra/.test(x)));
  t('30 passagens: a FEITA que não é das 5 melhores nem das 5 últimas entra nas 3 peças, em laranja, no lugar dela (' + rM.fora + ' telas com esse caso)', rM.fora >= 1 && rM.erros.length === 0);
  t('CONTROLE: gráfico B com o eixo trocado (curva mais rápida à esquerda) → a régua reprova',
    (await acusa([['(e.sAte - v) / (e.sAte - e.sDe)', '(v - e.sDe) / (e.sAte - e.sDe)']], C, P)).some(x => /B V\d+: ponto em/.test(x)));
  t('CONTROLE: gráfico A de cabeça para baixo (custar menos embaixo) → reprova',
    (await acusa([['Y = (v) => (v - b0) / (b1 - b0);', 'Y = (v) => (b1 - v) / (b1 - b0);']], C, P)).some(x => /A V\d+: ponto em/.test(x)));
  t('CONTROLE: gráfico A com TODAS as voltas (volta de fora das 5 melhores e das 5 últimas) → reprova',
    (await acusa([['p.pisouM != null && p.deltaS != null && (p.melhor || Q.ordem.includes(p.volta)));', 'p.pisouM != null && p.deltaS != null);']], Cm, piM)).some(x => /A: voltas/.test(x)));
  t('CONTROLE: ponto do gráfico B com a saída de outra volta → reprova',
    (await acusa([['y: lim(Y(p.kmhSaida)), txt', 'y: lim(Y(ps[0].kmhSaida)), txt']], C, P)).some(x => /B V\d+: ponto em/.test(x)));
  t('CONTROLE: faixa das passagens com a saída de outra volta → reprova',
    (await acusa([["cel('saida', p, p.kmhSaida == null ? '—' : n(p.kmhSaida, 1))", "cel('saida', p, ps[0].kmhSaida == null ? '—' : n(ps[0].kmhSaida, 1))"]], C, P)).some(x => /faixa V\d+ SAÍDA/.test(x)));
  t('CONTROLE: a melhor sem o verde da legenda → reprova',
    (await acusa([['const COR_PAPEL = { melhor: VERDE,', 'const COR_PAPEL = { melhor: T1,']], C, P)).some(x => /\(melhor\): cor/.test(x)));
  t('CONTROLE: a FEITA de fora das duas listas sem entrar nas peças (a tela de antes do acerto) → reprova',
    (await acusa([['  if (extra != null) resto.push(extra);\n', '']], Cm, piM)).some(x => /: voltas |faixa: colunas/.test(x)));
  // ── a FEITA de fora LONGE da caixa ──
  // No dia sintético a feita de fora cai DENTRO do enquadramento das 5 melhores e das 5 últimas, e o controle «sem a escala
  // abrir» ficava sem caso (medido 10/11: não acusava). O caso sai da fonte: cópia do pacote do Ponto ideal em que só a
  // passagem dessa feita muda — a saída 6 km/h abaixo do enquadramento do pacote, ou a curva 0,5 s mais lenta que ele; o
  // enquadramento (`compromisso`), as 5 melhores e as 5 últimas ficam como estavam.
  const alvo = telasDe(Cm).map(([i, f]) => ({ i, f, E: esperado(Cm, piM, i, f) }))
    .find(x => x.E.fora && x.E.tp.compromisso && x.E.pass(x.E.feita) && x.E.pass(x.E.feita).kmhSaida != null && x.E.pass(x.E.feita).curvaS != null);
  const longe = (muda) => {
    const Px = JSON.parse(JSON.stringify(piM)), tpx = Px.trechos.find(x => x.i === alvo.E.c.i), cq = [tpx.compromisso.cinco || tpx.compromisso, tpx.compromisso.ultimas || tpx.compromisso];
    muda(tpx.passagens.find(p => p.volta === alvo.E.feita), cq, tpx); return Px;
  };
  const piK = alvo ? longe((p, cq, tpx) => { p.kmhSaida = Math.round((Math.min(...cq.map(q => q.kDe), tpx.gIdeal && tpx.gIdeal.vale && tpx.gIdeal.kmhTopo != null ? tpx.gIdeal.kmhTopo - 1 : Infinity) - 6) * 10) / 10; }) : null;
  const piS = alvo ? longe((p, cq) => { p.curvaS = Math.round((Math.max(...cq.map(q => q.sAte)) + 0.5) * 100) / 100; }) : null;
  /** a tela do caso (a curva e a feita de fora) com um pacote: as divergências e a que distância da borda ficou o ponto da feita no gráfico B */
  const telaLonge = (desenhar, Px) => {
    const E = esperado(Cm, Px, alvo.i, alvo.f), h = desenhar(Cm, alvo.i, { ponto: Px, feita: alvo.f }), M = lerMeio(h), pt = M.b ? M.b.pts.find(p => p.volta === E.feita) : null;
    return { erros: divMeio(h, E), fora: E.fora, borda: pt ? Math.min(pt.x, 1 - pt.x, pt.y, 1 - pt.y) : null };
  };
  const FOLGA = 0.05;   // a tela promete «uns 15% da borda»; a régua cobra pelo menos 5% (o ponto inteiro dentro do quadro, com lugar para o nome)
  const tK = alvo ? telaLonge(htmlCurvaInteira, piK) : null, tS = alvo ? telaLonge(htmlCurvaInteira, piS) : null;
  t('o caso existe: no pacote de antes a feita de fora cabe no enquadramento antigo; na cópia, a saída (ou a curva) dela fica FORA dele' + (alvo ? ' (' + alvo.E.c.nome + ', V' + alvo.E.feita + ')' : ''),
    !!alvo && tK.fora && tS.fora && (() => { const tp0 = alvo.E.tp, cq = [tp0.compromisso.cinco || tp0.compromisso, tp0.compromisso.ultimas || tp0.compromisso], p0 = alvo.E.pass(alvo.E.feita);
      const pK = piK.trechos.find(x => x.i === alvo.E.c.i).passagens.find(p => p.volta === alvo.E.feita), pS = piS.trechos.find(x => x.i === alvo.E.c.i).passagens.find(p => p.volta === alvo.E.feita);
      return p0.kmhSaida >= Math.min(...cq.map(q => q.kDe)) && p0.curvaS <= Math.max(...cq.map(q => q.sAte)) && pK.kmhSaida < Math.min(...cq.map(q => q.kDe)) - 5 && pS.curvaS > Math.max(...cq.map(q => q.sAte)) + 0.4; })());
  const rK = alvo ? correr(Cm, piK, htmlCurvaInteira) : { erros: ['sem caso'] }, rS = alvo ? correr(Cm, piS, htmlCurvaInteira) : { erros: ['sem caso'] };
  t('a FEITA de fora LONGE da caixa: a escala do gráfico B abre até ela, o ponto fica no lugar dela e com folga da borda (saída 6 km/h abaixo: a ' + (tK && tK.borda != null ? Math.round(tK.borda * 100) : '?')
    + '% da borda · curva 0,5 s mais lenta: a ' + (tS && tS.borda != null ? Math.round(tS.borda * 100) : '?') + '%)',
    !!alvo && rK.erros.length === 0 && rS.erros.length === 0 && tK.erros.length === 0 && tS.erros.length === 0 && tK.borda >= FOLGA && tS.borda >= FOLGA, [...rK.erros, ...rS.erros].slice(0, 5));
  const semAbrir = [['const fe = Q.extra == null ? null : ps.find((p) => p.volta === Q.extra);', 'const fe = null;']];
  t('CONTROLE: a FEITA de fora sem a escala abrir até ela (ponto preso na borda) → reprova, na saída e no tempo de curva',
    !!alvo && (await acusa(semAbrir, Cm, piK)).some(x => /preso na borda/.test(x)) && (await acusa(semAbrir, Cm, piS)).some(x => /preso na borda/.test(x)));
  t('CONTROLE: a escala abre no tempo de curva e não na saída → reprova',
    !!alvo && (await acusa([['[kDe, kAte] = abre(e.kDe, e.kAte, fe.kmhSaida, 1, 10);', '[kDe, kAte] = [e.kDe, e.kAte];']], Cm, piK)).some(x => /preso na borda/.test(x)));
  t('CONTROLE: a escala abre na saída e não no tempo de curva → reprova',
    !!alvo && (await acusa([['const [sDe, sAte] = abre(e.sDe, e.sAte, fe.curvaS, 0.1, 100),', 'const [sDe, sAte] = [e.sDe, e.sAte],']], Cm, piS)).some(x => /preso na borda/.test(x)));
  const semFolga = alvo ? await telaMutada([['return [Math.min(lo, r(v - Math.max(pad, 0.18 * (hi - v)))), Math.max(hi, r(v + Math.max(pad, 0.18 * (v - lo))))]; };', 'return [Math.min(lo, r(v)), Math.max(hi, r(v))]; };']]) : null;
  t('CONTROLE: a escala abre só até encostar na feita, sem folga (ponto cortado pela borda do quadro) → reprova',
    !!alvo && [piK, piS].every(Px => { const x = telaLonge(semFolga.htmlCurvaInteira, Px); return x.borda != null && x.borda < FOLGA; }));

  // ── os nomes das voltas: caixas refeitas pelos estilos que a tela emite, nos tamanhos de quadro ──
  const AVANCO = 0.6024;     // largura de uma letra ÷ tamanho da letra na fonte dos números — MEDIDO no Chrome sem janela em 10/11: «V28» a 11,5 px = 20,78 px; as 26 letras do nome do ideal a 11 px = 172,2 px
  const SELO_LARG = 69.9;    // «MELHOR ↗» a 10 px com espaçamento .18em — medido idem (a régua confere que o estilo ainda é esse)
  const MEDIDOS = [[346, 146], [346, 148], [375, 146], [375, 148], [461, 146], [461, 148], [461, 162],   // os quadros medidos nas 3 proporções (TV 16:9 · média · larga)
    [499, 146], [499, 148], [499, 156], [499, 162], [499, 171]];   // a larga da medição 6 (barra do replay mais alta → palco mais largo)
  const mq = fonteTela.match(/const QUADRO_W = \[([\d, ]+)\], QUADRO_H = \[([\d, ]+)\];/);
  const QW = mq ? mq[1].split(',').map(Number) : [], QH = mq ? mq[2].split(',').map(Number) : [];
  const TAMANHOS = [...QW.flatMap(W => QH.map(H => [W, H])), ...MEDIDOS];
  const regra = (css, sel) => { const k = css.indexOf(sel + '{'); return k < 0 ? '' : css.slice(k + sel.length + 1, css.indexOf('}', k)); };
  const medidas = (css) => {
    const g = (sel, re) => { const m = regra(css, sel).match(re); return m ? +m[1] : NaN; };
    return { pvF: g('.cif-pv', /font:\d+ ([\d.]+)px/), pvH: g('.cif-pv', /line-height:([\d.]+)px/), pp: g('.cif-pp', /width:([\d.]+)px/), ppG: g('.cif-pp.melhor,.cif-pp.feita', /width:([\d.]+)px/),
      cR: g('.cif-canto', /right:([\d.]+)px/), cT: g('.cif-canto', /top:([\d.]+)px/), cH: g('.cif-canto', /line-height:([\d.]+)px/),
      iB: g('.cif-iso', /bottom:([\d.]+)px/), iM: g('.cif-iso', /margin-left:([\d.]+)px/), iF: g('.cif-iso', /font:\d+ ([\d.]+)px/), iH: g('.cif-iso', /line-height:([\d.]+)px/),
      dR: g('.cif-idl', /right:([\d.]+)px/), dL: g('.cif-idl.e', /left:([\d.]+)px/), dF: g('.cif-idl', /font:\d+ ([\d.]+)px/), dH: g('.cif-idl', /line-height:([\d.]+)px/) };
  };
  /** os problemas de colocação dos nomes de UMA tela, em todos os tamanhos de quadro (lista vazia = nenhum) */
  const divNomes = (h) => {
    const e = [], M = lerMeio(h), css = (h.match(/<style data-ci="estilo">([\s\S]*?)<\/style>/) || [])[1] || '', m = medidas(css);
    if (!M.a || !M.b) return ['a coluna do meio não nasceu inteira'];
    if (Object.values(m).some(v => !(v > 0))) return ['o estilo não traz as medidas de nome, ponto e texto fixo que a régua usa: ' + JSON.stringify(m)];
    if (!regra(css, '.cif-pv').includes('translate(calc(-50% + var(--dx)),calc(-50% + var(--dy)))')) return ['o nome não está mais centrado no ponto + deslocamento: refazer a régua'];
    if (!/font-size:10px/.test(regra(css, '.cif-canto')) || !/letter-spacing:\.18em/.test(regra(css, '.cif-canto'))) return ['a letra do selo MELHOR mudou: medir a largura dele de novo'];
    const cruza = (a, b) => Math.min(a[0] + a[2], b[0] + b[2]) - Math.max(a[0], b[0]) > 1.5 && Math.min(a[1] + a[3], b[1] + b[3]) - Math.max(a[1], b[1]) > 1.5;
    const sai = (r, W, H) => r[0] < -1 || r[1] < -1 || r[0] + r[2] > W + 1 || r[1] + r[3] > H + 1;
    const kb = h.indexOf('data-ci="b-quadro"'), bq = kb < 0 ? '' : h.slice(kb, h.indexOf('data-ci="b-nota-pe"', kb));
    const isos = [...bq.matchAll(/<span class="cif-iso" style="left:(-?[\d.]+)%">([^<]*)<\/span>/g)].map(x => ({ x: +x[1] / 100, n: x[2].length }));
    const idl = bq.match(/<span class="cif-idl( e)?" style="top:(-?[\d.]+)%;--dy:(-?[\d.]+)px" data-ci="b-ideal-nome" data-ci-ideal-lugar="[^"]*">([^<]*)<\/span>/);
    for (const [W, H] of TAMANHOS) for (const [qual, Q] of [['A', M.a], ['B', M.b]]) {
      const cxN = (n) => { const w = n.txt.length * AVANCO * m.pvF; return [n.x * W + n.dx - w / 2, n.y * H + n.dy - m.pvH / 2, w, m.pvH]; };
      const cxP = (p) => { const s = p.papel === 'melhor' || p.papel === 'feita' ? m.ppG : m.pp; return [p.x * W - s / 2, p.y * H - s / 2, s, s]; };
      const ideal = qual === 'B' && idl ? (() => { const w = idl[4].length * AVANCO * m.dF; return [idl[1] ? m.dL : W - m.dR - w, +idl[2] / 100 * H + +idl[3] - m.dH / 2, w, m.dH]; })() : null;
      const fixos = qual !== 'B' ? [] : [...(bq.includes('<b class="cif-canto">') ? [['o selo MELHOR', [W - m.cR - SELO_LARG, m.cT, SELO_LARG, m.cH]]] : []),
        ...isos.map(s => ['o texto de custo igual', [s.x * W + m.iM, H - m.iB - m.iH, s.n * AVANCO * m.iF, m.iH]]), ...(ideal ? [['o nome do ideal', ideal]] : [])];
      const em = ' no quadro ' + qual + ' de ' + W + '×' + H;
      Q.nomes.forEach((n, k) => {
        const r = cxN(n);
        if (sai(r, W, H)) e.push('nome V' + n.volta + ' sai' + em);
        for (const p of Q.pts) if (p.volta !== n.volta && cruza(r, cxP(p))) e.push('nome V' + n.volta + ' em cima do ponto V' + p.volta + em);
        Q.nomes.forEach((o, j) => { if (j > k && cruza(r, cxN(o))) e.push('nome V' + n.volta + ' em cima do nome V' + o.volta + em); });
        for (const [nomeF, f] of fixos) if (cruza(r, f)) e.push('nome V' + n.volta + ' em cima d' + nomeF + em);
      });
      if (ideal) { if (sai(ideal, W, H)) e.push('o nome do ideal sai' + em); for (const p of Q.pts) if (cruza(ideal, cxP(p))) e.push('ponto V' + p.volta + ' por baixo do nome do ideal' + em); }
    }
    for (const [qual, Q] of [['A', M.a], ['B', M.b]]) for (const p of Q.pts) if ((p.papel === 'melhor' || p.papel === 'feita') && !Q.nomes.some(n => n.volta === p.volta)) e.push('a ' + p.papel + ' (V' + p.volta + ') ficou sem nome no quadro ' + qual);
    return e;
  };
  const nomesDe = (desenhar, Cx, Px, modos = MODOS) => {
    const erros = []; let nomes = 0, pontos = 0, comIdeal = 0, telas = 0;
    for (const modo of modos) for (const [i, f] of telasDe(Cx)) {
      const h = desenhar(Cx, i, { ponto: Px, feita: f, modo }), M = lerMeio(h); telas++;
      nomes += (M.a ? M.a.nomes.length : 0) + (M.b ? M.b.nomes.length : 0); pontos += (M.a ? M.a.pts.length : 0) + (M.b ? M.b.pts.length : 0); if (/data-ci="b-ideal-nome"/.test(h)) comIdeal++;
      for (const x of divNomes(h)) erros.push(Cx.trechos[i].nome + ' · ' + nomeModo(modo) + (f == null ? '' : ' · feita V' + f) + ' · ' + x);
    }
    return { erros, nomes, pontos, comIdeal, telas };
  };
  t('régua dos nomes: os quadros medidos na tela (TV 16:9, média, larga) estão dentro da faixa de tamanhos que a tela promete (' + QW.join('–') + ' × ' + QH.join('–') + ')',
    QW.length >= 2 && QH.length >= 2 && MEDIDOS.every(([W, H]) => W >= Math.min(...QW) && W <= Math.max(...QW) && H >= Math.min(...QH) && H <= Math.max(...QH)));
  const nR = nomesDe(htmlCurvaInteira, C, P), nM = nomesDe(htmlCurvaInteira, Cm, piM);
  t('gravação 31/10, nos 3 jeitos dos botões: com poucas voltas TODO ponto tem o nome ao lado, sem sair do quadro nem cruzar nada (' + nR.nomes + ' nomes para ' + nR.pontos + ' pontos)',
    nR.pontos >= 30 && nR.nomes === nR.pontos && nR.erros.length === 0, nR.erros.slice(0, 6));
  t('30 passagens, nos 3 jeitos dos botões: nenhum nome sai do quadro nem cruza ponto de outra volta, outro nome, o selo ou o nome do ideal; a melhor e a feita sempre com nome; o nome do ideal sem ponto por baixo ('
    + nM.nomes + ' nomes para ' + nM.pontos + ' pontos, ' + nM.comIdeal + ' telas com ideal, ' + TAMANHOS.length + ' tamanhos de quadro)',
    nM.pontos > nM.nomes && nM.nomes >= nM.telas * 8 && nM.comIdeal >= 1 && nM.erros.length === 0, nM.erros.slice(0, 6));
  const semPontos = await telaMutada([['      if (pts.some((q, j) => j !== k && cruza(r, [q.x * W - 8, q.y * H - 8, 16, 16]))) return false;\n', '']]);
  t('CONTROLE: `rotular` sem olhar os pontos vizinhos → a régua dos nomes reprova (nome em cima do ponto de outra volta)', nomesDe(semPontos.htmlCurvaInteira, Cm, piM).erros.some(x => /em cima do ponto/.test(x)));
  const semNomes = await telaMutada([['      if (postos.some((o) => cruza(r, caixa(W, H, pts[o.k], o)))) return false;\n', '']]);
  t('CONTROLE: `rotular` sem olhar os nomes já postos → reprova (nome em cima de nome)', nomesDe(semNomes.htmlCurvaInteira, Cm, piM).erros.some(x => /em cima do nome/.test(x)));
  const idealFixo = await telaMutada([['const L = lugares.find(livre) || lugares[0];', 'const L = lugares[0];']]);
  t('CONTROLE: nome do ideal em lugar fixo, sem procurar o lado livre (a tela de antes do acerto) → reprova (ponto por baixo do nome)', nomesDe(idealFixo.htmlCurvaInteira, Cm, piM).erros.some(x => /por baixo do nome do ideal/.test(x)));

  // ── a faixa das passagens: folga entre os números vizinhos na TV 16:9 ──
  // AUDITORIA 10/11 (foto + medição no Chrome sem janela): na TV com 10 voltas cada número tinha 33,5 px; as saídas de 5
  // letras («101,6») ficavam a 3,4 px uma da outra (0,56 de uma letra) e passavam 0,6 px da própria casa, porque o rótulo
  // «SAÍDA km/h» mandava na largura da 1ª coluna (61,3 px). Em dia de pista (mais de 6 voltas) o rótulo vai sem a unidade
  // (40,3 px): a casa passa a 35,6 px e a folga a 5,5 px (0,9 de uma letra). A régua refaz a largura de cada casa pelo
  // que a tela emite — nº de colunas, letra e respiro do estilo, texto de cada casa — e por larguras MEDIDAS na tela.
  const GRADE_TV = 396;                      // largura da grade da faixa na TV 16:9 (caixa de 430 px) — medido 10/11
  const ROTULO = { sem: 40.3, com: 61.3 };   // a 1ª coluna em dia de pista, sem a unidade e com «km/h» — medido 10/11, depois e antes do acerto
  const ROTULO_CHEIO = 70.5;                 // a 1ª coluna FORA do dia de pista (até 6 voltas: letra cheia, espaçamento largo, com a unidade) — medido 10/11 na TV (folga-faixa-depois-2.json, gravação)
  const FOLGA_MIN = 0.8;                     // de uma letra; abaixo disso os números vizinhos se leem colados
  const faixaDe = (h) => {
    const kt = h.indexOf('data-ci="pisada-tab"'), tab = kt < 0 ? '' : h.slice(kt, h.indexOf('data-ci="vaza"', kt)), css = (h.match(/<style data-ci="estilo">([\s\S]*?)<\/style>/) || [])[1] || '';
    const rot = [...tab.matchAll(/<span class="cif-tr">([^<]*)(?:<i>([^<]*)<\/i>)?<\/span>/g)].filter(x => x[1]).map(x => ({ nome: x[1], un: x[2] || '' }));
    const linhas = ['volta', 'freou', 'saida', 'custo'].map(q => [...tab.matchAll(new RegExp('data-ci-t' + q + '="-?\\d+"[^>]*>([^<]*)</span>', 'g'))].map(x => x[1]));
    const px = (s, re) => { const m = s.match(re); return m ? +m[1] : NaN; };
    return { denso: /class="cif-tg denso"/.test(tab), rot, linhas, letra: px(regra(css, '.cif-tg.denso'), /font-size:([\d.]+)px/), letraCheia: px(regra(css, '.cif-tg'), /font:\d+ ([\d.]+)px/), respiro: px(regra(css, '.cif-tg>*'), /padding:[\d.]+px 0 [\d.]+px ([\d.]+)px/) };
  };
  const rotulosDe = (F) => F.rot.map(r => r.nome + (r.un ? ' ' + r.un : '')).join(' · ');
  /** os problemas da faixa em dia de pista, na largura da TV 16:9, em todas as telas de um pacote (lista vazia = nenhum) */
  const folgaDaFaixa = (desenhar, Cx, Px, modos = MODOS) => {
    const erros = []; let telas = 0, menor = Infinity, maxCol = 0, cheias = 0, menorCheia = Infinity;
    for (const modo of modos) for (const [i, f] of telasDe(Cx)) {
      const F = faixaDe(desenhar(Cx, i, { ponto: Px, feita: f, modo })), n = F.linhas[0].length, onde = Cx.trechos[i].nome + ' · ' + nomeModo(modo) + (f == null ? '' : ' · feita V' + f);
      if (!n) continue;
      if (!F.denso) {
        // até 6 voltas (com um botão só, o dia de pista cai aqui): números cheios e rótulo com a unidade, na largura da TV
        cheias++;
        if (!(F.letraCheia > 0) || !(F.respiro >= 0)) { erros.push(onde + ': o estilo da faixa não diz a letra cheia nem o respiro'); continue; }
        if (F.rot.length !== 3 || F.rot.some(r => !r.un)) erros.push(onde + ': até 6 voltas o rótulo leva a unidade (' + rotulosDe(F) + ')');
        const casa = (GRADE_TV - ROTULO_CHEIO) / n, letra = AVANCO * F.letraCheia;
        for (const L of F.linhas) for (let k = 0; k < L.length; k++) {
          const larg = L[k].length * letra;
          if (larg + F.respiro > casa + 0.05) erros.push(onde + ': «' + L[k] + '» não cabe na casa de ' + casa.toFixed(1) + ' px');
          if (k) { const folga = casa - larg; menorCheia = Math.min(menorCheia, folga / letra); if (folga < FOLGA_MIN * letra) erros.push(onde + ': «' + L[k - 1] + '» e «' + L[k] + '» a ' + folga.toFixed(1) + ' px (' + (folga / letra).toFixed(2) + ' de uma letra)'); }
        }
        continue;
      }
      telas++; maxCol = Math.max(maxCol, n);
      if (!(F.letra > 0) || !(F.respiro >= 0)) { erros.push(onde + ': o estilo da faixa não diz a letra nem o respiro'); continue; }
      if (F.rot.length !== 3 || F.linhas.some(L => L.length !== n)) { erros.push(onde + ': a faixa não tem os 3 rótulos ou as 4 linhas com ' + n + ' casas'); continue; }
      const comUn = F.rot.some(r => r.un), casa = (GRADE_TV - (comUn ? ROTULO.com : ROTULO.sem)) / n, letra = AVANCO * F.letra;
      if (comUn) erros.push(onde + ': rótulo com unidade em dia de pista (' + rotulosDe(F) + ')');
      for (const L of F.linhas) for (let k = 0; k < L.length; k++) {
        const larg = L[k].length * letra;
        if (larg + F.respiro > casa + 0.05) erros.push(onde + ': «' + L[k] + '» não cabe na casa de ' + casa.toFixed(1) + ' px');
        if (k) { const folga = casa - larg; menor = Math.min(menor, folga / letra); if (folga < FOLGA_MIN * letra) erros.push(onde + ': «' + L[k - 1] + '» e «' + L[k] + '» a ' + folga.toFixed(1) + ' px (' + (folga / letra).toFixed(2) + ' de uma letra)'); }
      }
    }
    return { erros, telas, menor, maxCol, cheias, menorCheia };
  };
  const rotR = C.trechos.map((c, i) => faixaDe(htmlCurvaInteira(C, i, { ponto: P }))).filter(F => F.linhas[0].length);
  t('gravação 31/10 (até 6 voltas): os rótulos da faixa levam a unidade (FREOU m · SAÍDA km/h · CUSTO s)',
    rotR.length >= 1 && rotR.every(F => !F.denso && rotulosDe(F) === 'FREOU m · SAÍDA km/h · CUSTO s'), rotR.map(rotulosDe).slice(0, 3));
  const fM = folgaDaFaixa(htmlCurvaInteira, Cm, piM);
  t('30 passagens na TV 16:9, nos 3 jeitos dos botões: mais de 6 voltas = rótulo sem unidade; até 6 = rótulo com unidade e números cheios; todo número cabe na casa e fica a pelo menos ' + FOLGA_MIN + ' de uma letra do vizinho ('
    + fM.telas + ' telas densas, até ' + fM.maxCol + ' colunas, menor folga ' + fM.menor.toFixed(2) + ' de uma letra · ' + fM.cheias + ' telas de até 6 voltas, menor folga ' + fM.menorCheia.toFixed(2) + ')',
    fM.telas >= Cm.trechos.length * 3 && fM.maxCol === 2 * MELHORES_NA_TELA && fM.cheias >= Cm.trechos.length && fM.erros.length === 0, fM.erros.slice(0, 5));
  const comUnidade = await telaMutada([["(un && !denso ? '<i>' + un + '</i>' : '')", "(un ? '<i>' + un + '</i>' : '')"]]);
  const fU = folgaDaFaixa(comUnidade.htmlCurvaInteira, Cm, piM);
  t('CONTROLE: a unidade de volta no rótulo em dia de pista (a tela de antes do acerto) → reprova (rótulo, casa e folga)',
    fU.erros.some(x => /rótulo com unidade/.test(x)) && fU.erros.some(x => /não cabe na casa/.test(x)) && fU.erros.some(x => /de uma letra\)/.test(x)), fU.erros.slice(0, 3));
  const letraGrande = await telaMutada([['.cif-tg.denso{font-size:10px}', '.cif-tg.denso{font-size:12px}']]);
  t('CONTROLE: letra de 12 px na faixa de dia de pista → reprova (não cabe na casa)', folgaDaFaixa(letraGrande.htmlCurvaInteira, Cm, piM).erros.some(x => /não cabe na casa/.test(x)));
  const cheiaGrande = await telaMutada([[".cif-tg{display:grid;align-items:center;font:500 13px", ".cif-tg{display:grid;align-items:center;font:500 19px"]]);
  t('CONTROLE: letra de 19 px na faixa de até 6 voltas (o caso novo dos botões) → reprova (não cabe na casa)', folgaDaFaixa(cheiaGrande.htmlCurvaInteira, Cm, piM).erros.some(x => /só 5 .*não cabe na casa/.test(x)));
}

console.log('11. linha do tempo da freada (Forma | Tempo): repasse do `tempo` da Frenagem e o desenho no segundo do pacote');
{
  // régua da vista TEMPO, lida do HTML: botões, as duas vistas, cada marco (risco e segundo) e cada ponto da linha no lugar
  // que a escala declarada pelo quadro manda (x0/x1 em segundos, topo/base em G)
  const lerTempo = (H, CC) => {
    const erros = [];
    CC.trechos.forEach((c, i) => {
      if (!c.ok || !c.freada) return;
      const h = H(CC, i, {}), onde = c.nome;
      if (!/data-ci-vista="forma"/.test(h) || !/data-ci-vista="tempo"/.test(h)) erros.push(onde + ': sem os botões Forma | Tempo');
      if (!h.includes('data-ci="ci-barra"') || !h.includes('data-ci="ci-tempo"')) { erros.push(onde + ': as duas vistas não estão no HTML'); return; }
      const q = h.match(/data-ci="ci-tempo" data-ci-tx0="([^"]+)" data-ci-tx1="([^"]+)" data-ci-ttopo="([^"]+)" data-ci-tbase="([^"]+)"/);
      if (!q) { erros.push(onde + ': o quadro do tempo não declara a escala'); return; }
      const [x0, x1, topo, base] = q.slice(1).map(Number), X = (t) => (t - x0) / (x1 - x0) * 1000, Y = (f) => (1 - (f - base) / (topo - base)) * 1000;
      const ps = c.freada.passagens, melhor = ps.find(p => p.ref), feitaV = c.freada.feita, feita = ps.find(p => p.volta === feitaV);
      for (const [quem, p] of [['melhor', melhor], ['feita', feita]]) {
        if (!p) continue;
        if (!p.tempo) { erros.push(onde + ' ' + quem + ': sem tempo no pacote'); continue; }
        for (const [k, mk] of Object.entries(p.tempo.marcos)) {
          if (!mk) continue;
          const r = h.match(new RegExp('<path d="M([0-9.]+) 0V1000"[^>]*data-ci-tmarco="' + quem + '-' + k + '" data-ci-ts="([^"]+)"'));
          if (!r) { erros.push(onde + ' ' + quem + ': sem o risco do marco ' + k); continue; }
          if (Number(r[2]) !== mk.s || Math.abs(Number(r[1]) - X(mk.s)) > 0.11) erros.push(onde + ' ' + quem + ' ' + k + ': risco em ' + r[1] + ' (' + r[2] + ' s) ≠ ' + X(mk.s).toFixed(1) + ' (' + mk.s + ' s)');
        }
        const lm = h.match(new RegExp('<path d="([^"]*)" fill="none" stroke="[^"]+" stroke-width="[^"]+" stroke-linejoin="round" vector-effect="non-scaling-stroke" data-ci-tlinha="' + quem + '" data-ci-volta="' + p.volta + '"'));
        if (!lm) { erros.push(onde + ' ' + quem + ': sem a linha V' + p.volta); continue; }
        const pts = (lm[1].match(/[0-9.]+ [0-9.]+/g) || []).map(z => z.split(' ').map(Number));
        const esp = p.tempo.linha.filter(z => z.f != null).map(z => [X(z.s + p.tempo.decimoS / 2), Y(z.f)]);
        if (pts.length !== esp.length) { erros.push(onde + ' ' + quem + ': ' + pts.length + ' pontos na linha ≠ ' + esp.length + ' décimos medidos'); continue; }
        const ruim = pts.findIndex((z, k) => Math.abs(z[0] - esp[k][0]) > 0.11 || Math.abs(z[1] - esp[k][1]) > 0.11);
        if (ruim >= 0) erros.push(onde + ' ' + quem + ': ponto ' + ruim + ' em ' + pts[ruim] + ' ≠ ' + esp[ruim].map(v => v.toFixed(1)));
        if (p.tempo.marcos.tirouPe.s !== 0) erros.push(onde + ' ' + quem + ': as linhas não estão alinhadas no «tirou o pé» (0 s)');
      }
    });
    return erros;
  };
  const eT = lerTempo(htmlCurvaInteira, C);
  const nT = C.trechos.filter(c => c.ok && c.freada).length;
  t('vista Tempo: em toda curva (' + nT + ') os botões, as duas vistas, os 5 marcos e a linha de melhor e feita no segundo do pacote', nT >= 5 && eT.length === 0, eT.slice(0, 4));
  t('pacote: toda passagem desenhada leva o tempo da Frenagem com os 5 marcos em ordem (tirou o pé = 0 s ≤ toque ≤ pisou ≤ pico ≤ soltou)',
    C.trechos.every(c => !c.freada || c.freada.passagens.every(p => p.tempo && p.tempo.marcos.tirouPe.s === 0 && ['toque', 'pisou', 'pico', 'soltou'].reduce((a, k) => (a != null && p.tempo.marcos[k] && p.tempo.marcos[k].s >= a ? p.tempo.marcos[k].s : null), 0) != null)));
  const h0 = htmlCurvaInteira(C, 0, {});
  t('abre na vista Forma (o sólido aprovado), com o botão Forma aceso', /data-ci="freada"[^>]* data-ci-vendo="forma"/.test(h0) && /data-ci-vista="forma" aria-pressed="true" class="sel"/.test(h0));
  vistaDaFreada('tempo'); const hT = htmlCurvaInteira(C, 0, {}); vistaDaFreada('forma');
  t('escolhida a vista Tempo, a repintura abre nela (botão Tempo aceso)', /data-ci="freada"[^>]* data-ci-vendo="tempo"/.test(hT) && /data-ci-vista="tempo" aria-pressed="true" class="sel"/.test(hT));
  t('o estilo esconde a vista que não está escolhida', fonteTela.includes("[data-ci-vendo='tempo'] [data-ci='ci-barra']") && fonteTela.includes("[data-ci-vendo='forma'] [data-ci='ci-tempo']"));
  t('o palco da Forma continua com o mesmo atributo dentro da caixa da freada (o play da outra janela encaixa nele)', /data-ci="freada"[\s\S]*data-ci="ci-barra"/.test(h0));
  const mT1 = await telaMutada([['const mk = L.p.tempo.marcos,', 'const mk = (L.quem === \'melhor\' && R.feita ? R.feita : R.melhor).tempo.marcos,']]);
  t('CONTROLE marcos da melhor e da feita trocados → reprova', lerTempo(mT1.htmlCurvaInteira, C).some(e => /risco em/.test(e)));
  const mT2 = await telaMutada([['seg0.push([X(q.s + d / 2), Y(q.f)])', 'seg0.push([X(q.s + d / 2 + 0.1), Y(q.f)])']]);
  t('CONTROLE linha deslocada 0,1 s → reprova', lerTempo(mT2.htmlCurvaInteira, C).some(e => /ponto \d+ em/.test(e)));
  const mT3 = await telaMutada([['palcoFreada(t, R) + palcoTempo(R) +', 'palcoFreada(t, R) +']]);
  t('CONTROLE caixa sem a vista Tempo → reprova', lerTempo(mT3.htmlCurvaInteira, C).some(e => /duas vistas/.test(e)));
  const mT4 = await contaMutada([['tempo: pf.tempo || null,', 'tempo: null,']]);
  t('CONTROLE pacote sem repassar o tempo → a régua do repasse reprova', divFreada(mT4.analisarCurvaInteira(pagina, FR, P), FR, P, R).erros.some(e => /linha do tempo/.test(e)));
}

// ── os números dos marcos nas BEIRADAS da caixa (Flávio 11/11 ~13h: «alinhados [...] um na esquerda e outro na direita»):
// os da melhor encostados na esquerda (texto à esquerda), os da feita na direita (texto à direita), e o traço que leva o
// número até o fio; o espaço colado no tubo fica livre para a força ao vivo do play
{
  console.log('\nmarcos nas beiradas da caixa');
  const beiradas = (src) => src.includes('.cif-col.e .cif-m{left:0;right:var(--vao);text-align:left;') && src.includes('.cif-col.d .cif-m{right:0;left:var(--vao);text-align:right;')
    && /\.cif-m::after\{content:'';[^}]*height:1px;background:var\(--c\)/.test(src) && src.includes('.cif-col.e .cif-m::after{grid-column:2;') && src.includes('.cif-col.d .cif-m::after{grid-column:1;');
  t('marcos da melhor encostados na esquerda e da feita na direita, com o traço até o fio', beiradas(fonteTela));
  t('CONTROLE marcos colados no tubo (a regra antiga, right:calc(var(--vao) + 10px)) → reprova',
    !beiradas(fonteTela.replace('.cif-col.e .cif-m{left:0;right:var(--vao);text-align:left;', '.cif-col.e .cif-m{right:calc(var(--vao) + 10px);text-align:right;')));
  t('CONTROLE sem o traço até o fio → reprova', !beiradas(fonteTela.replace(".cif-m::after{content:'';", '.cif-m::after{')));
}

// ── 12. TROCA DE QUADROS (Flávio 11/11 ~23h): o Ponto ideal fica com ONDE FREOU, CURVA RÁPIDA, os 2 gráficos de ponto e ONDE
// O TEMPO VAZA; a Frenagem recebe o FORMATO DA FREADA (com o PLAY), a ROLAGEM com as voltas e as PASSAGENS. Mesmo pacote,
// só muda onde cada caixa mora: as peças da Frenagem são as MESMAS da Curva inteira (byte a byte), o Ponto ideal não tem
// mais formato nem rolagem, e a FEITA do formato na Frenagem é a volta analisada.
{
  console.log('\n12. troca de quadros: Ponto ideal (onde freou · curva rápida · pontos · vaza) × Frenagem (formato · rolagem · passagens)');
  const conta = (h, q) => (h.match(new RegExp('data-ci="' + q + '"', 'g')) || []).length;
  const base = htmlCurvaInteira(C, 0, { ponto: P });
  const casca = (h, q) => { const m = h.indexOf('data-ci="' + q + '"'); return m < 0 ? null : h.slice(h.lastIndexOf('<div', m), h.indexOf('data-ci=', m) + 40); };
  const G = C.trechos.map((c, i) => htmlPontoIdealGrade(C, i, { ponto: P, pontosHtml: '<i data-teste="pontos"></i>' }));
  t('Ponto ideal: em cada curva, onde freou + curva rápida (pisada), os pontos e o vaza — sem formato da freada e sem rolagem',
    G.every(h => conta(h, 'vaza') === 1 && (conta(h, 'pisada') === 1 || conta(h, 'pisada-vazia') === 1) && conta(h, 'pontos') === 1 && /data-teste="pontos"/.test(h)
      && conta(h, 'freada') === 0 && conta(h, 'rolagem') === 0), G.map(h => ['vaza', 'pisada', 'pontos', 'freada', 'rolagem'].map(q => q + ':' + conta(h, q)).join(' ')));
  const pecas = C.trechos.map((c, i) => htmlFrenagemPecas(C, i, { ponto: P }));
  t('Frenagem: as 3 peças (formato · rolagem · passagens) existem em toda curva medida',
    pecas.every((x, i) => !C.trechos[i].ok || (conta(x.freada, 'freada') === 1 && conta(x.rolagem, 'rolagem') === 1 && x.passagens.length > 0)));
  t('Frenagem: o formato e a rolagem são os MESMOS da Curva inteira (o conteúdo da caixa, byte a byte)',
    C.trechos.every((c, i) => { if (!c.ok) return true; const h = htmlCurvaInteira(C, i, { ponto: P }), x = htmlFrenagemPecas(C, i, { ponto: P }); return h.includes(x.freada) && h.includes(x.rolagem); }));
  const c0 = C.trechos.findIndex(c => c.ok && c.freada && c.passagens && c.passagens.length >= 2);
  const outra = c0 >= 0 ? C.trechos[c0].passagens.map(p => p.volta).find(v => v !== C.trechos[c0].refVolta) : null;
  const feitaDe = (x) => { const m = /data-ci-feita-volta="(\d*)"/.exec(x.freada); return m ? m[1] : null; };
  t('Frenagem: a FEITA do formato é a volta analisada (ctx.feita)', outra != null && feitaDe(htmlFrenagemPecas(C, c0, { ponto: P, feita: outra })) === String(outra), [c0, outra]);
  t('CONTROLE: formato que ignora a volta analisada → a régua reprova', outra != null && feitaDe({ freada: htmlCurvaInteira(C, c0, { ponto: P }).replace(/[\s\S]*?(<div[^>]*data-ci="freada"[^>]*>)[\s\S]*/, '$1') }) !== String(outra)
    || feitaDe(htmlFrenagemPecas(C, c0, { ponto: P })) !== String(outra));
  t('CONTROLE: a tela antiga (Curva inteira inteira no Ponto ideal) → a régua do Ponto ideal reprova', conta(base, 'freada') !== 0 || conta(base, 'rolagem') !== 0);
  const tvW = readFileSync(new URL('../_design-reference/mockup-command-box-vista-piloto.html', import.meta.url), 'utf8');
  const frx = (src) => src.includes("'<div class=\"frx-c1\">' + (pecas.freada ||") && src.includes("'<div class=\"frx-c2\">' + (pecas.rolagem || '') + '</div>'")
    && src.includes("(pecas.passagens || '')") && src.includes('var pecas = htmlFrenagemPecas(iC >= 0 ? CIf : null, iC, { ponto: Pf, modo: ciModo, feita: sel });');
  t('TV web: a Frenagem arruma as 3 peças (formato | rolagem | cartão + passagens; o gráfico do trecho saiu em 12/11) com a FEITA = volta analisada (sel)', frx(tvW));
  t('CONTROLE: Frenagem sem a rolagem na coluna do meio → reprova', !frx(tvW.replace("'<div class=\"frx-c2\">' + (pecas.rolagem || '') + '</div>'", "'<div class=\"frx-c2\">' + '</div>'")));
}

console.log('\n' + ok + ' ok, ' + fail + ' falha' + (fail === 1 ? '' : 's'));
process.exit(fail ? 1 : 0);
