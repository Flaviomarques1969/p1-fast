// ============================================================================
// cerebro-curva-inteira.js — «CURVA INTEIRA» da aba Ponto ideal (Flávio, 10/11/2026 ~14h: «uma ideia incrível relacionada
// ao ponto ideal da pista [...] para que o piloto possa bater o olho e ver onde ele pode evoluir além do que já está
// vendo nessa tela»; depois: «me mostra o componente com os dados do dia 31»).
//
// PERGUNTA que responde: «nesta curva, em que PEDAÇO eu perco tempo para a minha melhor passagem?». A aba Ponto ideal
// olha só a PISADA no freio; a Frenagem já mede também onde o carro SOLTOU o freio, onde ficou mais lento (MÍNIMA) e
// onde voltou a acelerar (RETOMADA). Esta conta usa esses marcos — nenhuma régua de freada nova — e reparte o CUSTO
// da janela do Ponto ideal (linha de entrada → 1ª pisada da curva seguinte, a MESMA janela de cerebro-frenagem-custo.js)
// em 3 PERNAS, com limites FIXOS NA PISTA tirados da passagem de MENOR CUSTO (a referência verde da aba):
//     FREADA = começo da janela → onde a referência soltou o freio
//     MEIO   = onde a referência soltou → onde a referência voltou a acelerar
//     SAÍDA  = onde a referência voltou a acelerar → fim da janela (a reta até a pisada da curva seguinte)
// Para cada passagem válida: tempo em cada perna (relógio do GPS da própria volta) − tempo da referência na mesma perna.
// A soma das 3 pernas É a diferença de custo do Ponto ideal (catraca tests/node-smoke-tv-curva-inteira.mjs confere).
//
// TÍPICA = mediana das COMPARADAS: as MELHORES_NA_TELA (5) últimas passagens válidas medidas, sem a referência — «como
//   ele está andando agora» contra «o melhor que ele já fez nesta sessão».
// ELO = a perna de maior perda típica; perda até IGUAL_S (0,04 s, uma leitura do RaceBox) = dentro do ruído, sem elo.
// AÇÃO = LEITURA (não medida) tirada dos marcos típicos contra os da referência; os segundos são medidos.
// REGRA × OBSERVAÇÃO: mesma régua da casa — com menos de MIN_TENDENCIA passagens o pacote diz «observação».
// Só esta sessão (pneu, temperatura e pista mudam entre sessões). Módulo PURO: a tela só desenha.
//
// FORMATO DA FREADA (Flávio 10/11 15h1x: «não deveríamos ver bem grande o formato da frenagem realizada em gráfico
// (pressão - força) aplicadas e o ideal para aquela curva?»): cada curva leva `freada` — a FORÇA DE FREADA (o G
// longitudinal do RaceBox com o sinal trocado: para cima = mais freio) a cada 2 m, da referência (a MELHOR = a
// passagem de MENOR CUSTO dele naquela curva, uma passagem real — NÃO é o «ideal»: Flávio 10/11 15h48, «ponto ideal é
// um ponto teórico», não «o melhor ponto já passado pelo piloto») e das comparadas, com os marcos pisou · pico · soltou
// e as medidas (ataque, pico, força média, tempo no freio). Tudo vem do pacote da Frenagem (tf.series e tf.passagens:
// a MESMA série e os MESMOS marcos da aba Frenagem) — nenhuma régua de freada nova. PRESSÃO DE PEDAL não entra: a
// gravação só traz o RaceBox.
// FORMA ALISADA (10/11 ~17h, depois de o Flávio reprovar a barra serrilhada: «nossa que gráfico horrível [...] faça algo
// premium»): a leitura do sensor ondula a cada ~12 m (medido em 31/10: 0,33 ↔ 0,66 G dentro da mesma freada) e a barra
// desenhada ponto a ponto ficava com cara de serra. Cada ponto leva também `fs` = a MÉDIA da força medida nos pontos a
// até ALISA_M (6 m) de cada lado — 12 m, 7 leituras — e cada marco leva `fsLinha`. `fs` é só a FORMA do desenho: os
// números (pico, força média, metros, tempos) continuam os MEDIDOS da Frenagem; a tela diz que a forma é alisada.
// FORMA = MEDIANA DE 5 LEITURAS (11/11, proposta aprovada pelo Flávio às 11h2x): a média de 12 m achatava o pico e borrava
// a pisada; `fs` passa a ser a força na série `gf` da Frenagem (mediana de 5 leituras no tempo, 0,2 s — a MESMA do pico),
// sem conta nova aqui. A média de 12 m (ALISA_M, função alisar) está no git deste arquivo antes de 11/11.
// LINHA DO TEMPO (11/11): cada passagem leva `tempo` — REPASSE do `tempo` da Frenagem (força em décimos de segundo e os
// marcos TIROU O PÉ · TOQUE · PISOU · PICO · SOLTOU em segundos contados do «tirou o pé»); nenhuma conta aqui.
// IDEAL TEÓRICO (10/11, painel p1fast-ponto-ideal-teorico-1551 = A; conta do Ponto ideal, `gIdeal`): um PONTO calculado
// por curva — o G lateral no miolo e a saída do topo da curva G × saída, com no mínimo 5 voltas válidas — e não uma
// passagem real nem uma curva de força. Cada curva leva `ideal`, que é só REPASSE desse campo (nenhuma conta aqui).
// O teórico antigo (o melhor de cada pedaço real: pisada, pico, tempo no freio) saiu do Ponto ideal e daqui — o Flávio
// disse em 10/11 15h48 que aquilo não é o ponto teórico; o repasse antigo está nos commits c16aa437f e 0957c5ece.
// ROLAGEM (Flávio 10/11 ~16h55: «Resgata também o painel de rolagem»): com a Curva inteira ligada a grade do Ponto ideal
// sai da tela e o painel «Rolagem · onde focar» do mapa dela ia junto. O pacote leva `rolagem`, que é só REPASSE do
// `rolagem` do Ponto ideal (o ranking da Frenagem, rankingRolagem) — o MESMO objeto, nenhuma conta aqui.
// ============================================================================

import { IGUAL_S, IGUAL_KMH, MIN_TENDENCIA, FREOU_NO_PONTO_M, FREIO_G, SOLTOU_G, FILTRO_LEITURAS, ACAO_G, TIROU_PE_G } from './cerebro-frenagem-trecho.js';
import { MELHORES_NA_TELA } from './cerebro-frenagem-custo.js';

export const PERNAS = Object.freeze(['freada', 'meio', 'saida']);
export const NOME_DA_PERNA = Object.freeze({ freada: 'FREADA', meio: 'MEIO DA CURVA', saida: 'SAÍDA + RETA' });
export const PASSO_SERIE_M = 4;          // série do detalhe: um ponto a cada 4 m da janela
export const PASSO_MAPA_M = 8;           // traçado das pernas no mapa: um ponto a cada 8 m
export const MINIMA_CONTA_KMH = 1;       // mínima só entra na leitura quando difere 1 km/h ou mais (2× o ruído de 0,5)
export const TOP = 3;                    // as 3 maiores perdas da volta (o que cabe na cabeça do piloto para o próximo stint)
export const FREADA_ANTES_M = 30;        // o gráfico da freada começa 30 m antes da pisada mais cedo das desenhadas
export const FREADA_DEPOIS_M = 30;       // e termina 30 m depois da última volta ao acelerador (ou do último «soltou»)
export { IGUAL_S, MIN_TENDENCIA, FILTRO_LEITURAS };

const r1 = (x) => Math.round(x * 10) / 10;
const r2 = (x) => Math.round(x * 100) / 100;
const r3 = (x) => Math.round(x * 1000) / 1000;
const num = (v) => (typeof v === 'number' && Number.isFinite(v) ? v : null);
const mediana = (xs) => { const a = xs.filter(x => x != null).sort((x, y) => x - y); if (!a.length) return null; const k = a.length >> 1; return a.length % 2 ? a[k] : (a[k - 1] + a[k]) / 2; };
const fmt = (v, casas) => Math.abs(v).toFixed(casas).replace('.', ',');

function idxP(perfil, alvo, de = 0) { for (let k = Math.max(0, de); k < perfil.length; k++) if (perfil[k].p >= alvo) return k; return -1; }

function emD(perfil, d, campo) {
  if (!perfil.length || d < perfil[0].d - 0.5 || d > perfil[perfil.length - 1].d + 0.5) return null;
  let lo = 0, hi = perfil.length - 1;
  while (hi - lo > 1) { const m = (lo + hi) >> 1; if (perfil[m].d <= d) lo = m; else hi = m; }
  const a = perfil[lo], b = perfil[hi];
  if (a[campo] == null || b[campo] == null) return null;
  const f = b.d > a.d ? Math.min(1, Math.max(0, (d - a.d) / (b.d - a.d))) : 0;
  return a[campo] + (b[campo] - a[campo]) * f;
}

/** A janela do Ponto ideal desta volta nesta curva: { perfil, dEnt, iniM, fimM } (m da linha de entrada) ou null. */
function janelaDaVolta(v, tr, prox, iniM, fimProxM) {
  const perfil = v && Array.isArray(v.perfil) ? v.perfil : null;
  if (!perfil || perfil.length < 3) return null;
  const iEnt = idxP(perfil, tr.de); if (iEnt < 0) return null;
  const dEnt = perfil[iEnt].d;
  const iSai = idxP(perfil, tr.ate, iEnt); if (iSai < 0) return null;
  let dFim;
  if (prox) { const iEntP = idxP(perfil, prox.de, iSai); if (iEntP < 0) return null; dFim = perfil[iEntP].d + (fimProxM || 0); }
  else dFim = perfil[perfil.length - 1].d;
  if (!(dFim > dEnt + iniM)) return null;
  return { perfil, dEnt, iniM, fimM: dFim - dEnt };
}

/** tempo (s) de cada perna de uma janela, com os limites fixos mSoltou e mRet (m da linha de entrada) */
function pernasDe(j, mSoltou, mRet) {
  const T = (m) => emD(j.perfil, j.dEnt + m, 't');
  const a = T(j.iniM), b = T(mSoltou), c = T(mRet), d = T(j.fimM);
  if (a == null || b == null || c == null || d == null) return null;
  return { freada: b - a, meio: c - b, saida: d - c, total: d - a };
}

/** LEITURA da perna que mais custa (texto curto de ação) a partir dos marcos típicos × referência. */
function lerAcao(perna, dm) {
  const minBaixa = dm.minimaKmh != null && dm.minimaKmh <= -MINIMA_CONTA_KMH;
  if (perna === 'freada') {
    if (dm.pisouM != null && dm.pisouM <= -FREOU_NO_PONTO_M) return 'frear ' + fmt(dm.pisouM, 0) + ' m mais tarde';
    if (dm.kmhFimFreada != null && dm.kmhFimFreada <= -MINIMA_CONTA_KMH) return 'frear menos: ' + fmt(dm.kmhFimFreada, 1) + ' km/h mais lento ao fim da freada';
    return 'freada mais lenta sem causa clara nos marcos';
  }
  if (perna === 'meio') {
    if (minBaixa) return 'mais velocidade no meio: mínima ' + fmt(dm.minimaKmh, 1) + ' km/h abaixo';
    return 'encurtar o trecho sem freio e sem acelerador';
  }
  if (minBaixa) return 'mais velocidade na curva: mínima ' + fmt(dm.minimaKmh, 1) + ' km/h abaixo';
  if (dm.retomadaM != null && dm.retomadaM >= FREOU_NO_PONTO_M) return 'voltar a acelerar ' + fmt(dm.retomadaM, 0) + ' m antes';
  if (dm.kmhSaida != null && dm.kmhSaida <= -IGUAL_KMH) return 'acelerar mais cheio: saída ' + fmt(dm.kmhSaida, 1) + ' km/h abaixo (mínima igual)';
  return 'perda na reta sem causa clara na curva';
}

/** valor de `campo` na série da Frenagem (pts a cada 2 m, em m da linha de entrada) no metro m — null fora dela. */
function naSerie(pts, m, campo) {
  if (m == null) return null;
  for (let k = 1; k < pts.length; k++) {
    const a = pts[k - 1], b = pts[k];
    if (m >= a.m && m <= b.m) { if (a[campo] == null || b[campo] == null) return null; return b.m > a.m ? a[campo] + (b[campo] - a[campo]) * (m - a.m) / (b.m - a.m) : a[campo]; }
  }
  return null;
}
const forca = (g) => (g == null ? null : r2(-g) + 0);    // força de freada = G longitudinal com o sinal trocado (+0: sem «−0»)

/** FORMA da força de uma série da Frenagem: a força na série `gf` (mediana de 5 leituras no tempo); sem leitura = null. */
function forma(pts) {
  return pts.map((p) => (p.gf == null ? null : r3(-p.gf) + 0));
}

/** A freada de UMA passagem pronta para desenhar: marcos e medidas da Frenagem (pf) + onde cada marco cai na série (se). */
function freadaDaPassagem(pf, se, ehRef) {
  if (!pf || !pf.freou || !pf.pisou || !pf.soltou || !se || !Array.isArray(se.pts)) return null;
  const naLinha = (m) => forca(naSerie(se.pts, m, 'g'));
  const fs = forma(se.pts), lisa = se.pts.map((q, k) => ({ m: q.m, fs: fs[k] }));
  const naForma = (m) => { const v = naSerie(lisa, m, 'fs'); return v == null ? null : r3(v) + 0; };
  return { volta: pf.volta, ref: !!ehRef,
    marcos: {
      pisou: { m: num(pf.pisou.m), kmh: num(pf.pisou.kmh), fLinha: naLinha(pf.pisou.m), fsLinha: naForma(pf.pisou.m) },
      pico: pf.pico ? { m: num(pf.pico.m), f: forca(pf.pico.g), fLinha: naLinha(pf.pico.m), fsLinha: naForma(pf.pico.m) } : null,
      soltou: { m: num(pf.soltou.m), kmh: num(pf.soltou.kmh), fLinha: naLinha(pf.soltou.m), fsLinha: naForma(pf.soltou.m) },
      minima: pf.minima && pf.minima.m != null ? { m: num(pf.minima.m), kmh: num(pf.minima.kmh) } : null,
      retomada: pf.retomada && pf.retomada.m != null ? { m: num(pf.retomada.m), kmh: num(pf.retomada.kmh) } : null,
    },
    medidas: { picoF: forca(pf.picoG), mediaF: forca(pf.intensidadeG), freioS: num(pf.duracaoS), freioM: num(pf.duracaoM),
      pressaoS: num(pf.pressaoS), trailS: num(pf.trailS), ataqueS: num(pf.ataqueS), nivelAtaque: pf.nivelAtaque || null,
      nivelPisada: pf.nivelPisada || null, perdeuKmh: num(pf.perdeuKmh) },
    tempo: pf.tempo || null,
    _pts: se.pts, _fs: fs };
}

/**
 * IDEAL TEÓRICO da curva: REPASSE do `gIdeal` do Ponto ideal (cerebro-frenagem-custo.js, gIdealDoTrecho) — só os campos
 * que a tela escreve. vale = já há voltas para o ponto; senão motivo 'aprendendo' (menos de `minimo` voltas válidas com
 * G) ou 'sem topo' (as voltas ainda não formam um topo). Pacote do Ponto ideal sem o campo = null.
 */
function idealDoTrecho(g) {
  if (!g || typeof g !== 'object') return null;
  const u = g.ultima && typeof g.ultima === 'object' ? g.ultima : null, fx = Array.isArray(g.faixa) && g.faixa.length === 2 ? g.faixa : null;
  return { vale: g.vale === true, n: num(g.n), minimo: num(g.minimo), faltam: num(g.faltam), motivo: g.motivo || null,
    gTopo: num(g.gTopo), kmhTopo: num(g.kmhTopo), faixa: fx && num(fx[0]) != null && num(fx[1]) != null ? [fx[0], fx[1]] : null,
    ultima: u && num(u.volta) != null ? { volta: u.volta, g: num(u.g), kmh: num(u.kmh), onde: u.onde || null, ganhoKmh: num(u.ganhoKmh) } : null };
}

/**
 * O pacote `freada` de uma curva: a janela do gráfico, a referência + as comparadas que frearam (série e marcos) e a
 * diferença de cada comparada para a referência.
 * FEITA = a comparada mais recente (a tela deixa escolher outra entre as comparadas).
 */
function freadaDoTrecho(tf, pfRef, voltasComparadas) {
  const de = (volta, ehRef) => freadaDaPassagem(tf.passagens.find(q => q.volta === volta), (tf.series || []).find(q => q.volta === volta), ehRef);
  const ref = de(pfRef.volta, true);
  if (!ref) return null;
  const comps = voltasComparadas.map(v => de(v, false)).filter(Boolean);
  const todas = [ref, ...comps];
  const fimDe = (x) => (x.marcos.retomada ? Math.max(x.marcos.retomada.m, x.marcos.soltou.m) : x.marcos.soltou.m);
  const eixo = tf.eixo || {};
  let deM = Math.floor((Math.min(...todas.map(x => x.marcos.pisou.m)) - FREADA_ANTES_M) / 10) * 10;
  let ateM = Math.ceil((Math.max(...todas.map(fimDe)) + FREADA_DEPOIS_M) / 10) * 10;
  if (num(eixo.deM) != null) deM = Math.max(deM, eixo.deM);
  if (num(eixo.ateM) != null) ateM = Math.min(ateM, eixo.ateM);
  let fMax = null, fMin = null, kmhMin = null, kmhMax = null;
  for (const x of todas) {
    // `fs` (a forma: mediana de 5 leituras) vem da série INTEIRA da Frenagem, antes do corte da janela: a borda da janela não muda a forma
    x.pts = x._pts.map((q, k) => ({ m: q.m, f: forca(q.g), fs: x._fs[k], kmh: q.kmh == null ? null : q.kmh })).filter(q => q.m >= deM - 1e-9 && q.m <= ateM + 1e-9);
    delete x._pts; delete x._fs;
    for (const q of x.pts) {
      if (q.f != null) { fMax = fMax == null ? q.f : Math.max(fMax, q.f); fMin = fMin == null ? q.f : Math.min(fMin, q.f); }
      if (q.kmh != null) { kmhMin = kmhMin == null ? q.kmh : Math.min(kmhMin, q.kmh); kmhMax = kmhMax == null ? q.kmh : Math.max(kmhMax, q.kmh); }
    }
    const d = (a, b, r) => (a == null || b == null ? null : r(a - b) + 0);
    x.vsRef = x.ref ? null : {
      pisouM: d(x.marcos.pisou.m, ref.marcos.pisou.m, r1), foraDoPonto: Math.abs(x.marcos.pisou.m - ref.marcos.pisou.m) > FREOU_NO_PONTO_M,
      soltouM: d(x.marcos.soltou.m, ref.marcos.soltou.m, r1), picoF: d(x.medidas.picoF, ref.medidas.picoF, r2), mediaF: d(x.medidas.mediaF, ref.medidas.mediaF, r2),
      freioS: d(x.medidas.freioS, ref.medidas.freioS, r2), ataqueS: d(x.medidas.ataqueS, ref.medidas.ataqueS, r2),
      minimaKmh: d(x.marcos.minima ? x.marcos.minima.kmh : null, ref.marcos.minima ? ref.marcos.minima.kmh : null, r1) };
  }
  return { deM, ateM, fMax, fMin, kmhMin, kmhMax, guias: { freioF: forca(FREIO_G), soltouF: forca(SOLTOU_G), toqueF: forca(ACAO_G), tirouF: forca(TIROU_PE_G), filtroLeituras: FILTRO_LEITURAS }, igual: { m: FREOU_NO_PONTO_M, s: IGUAL_S, kmh: IGUAL_KMH },
    feita: comps.length ? comps[comps.length - 1].volta : null, passagens: todas };
}

/**
 * @param {object} pagina   PacoteVolta (a MESMA página da Frenagem: criarFrenagemDaSessao().pagina())
 * @param {object} frenagem PacoteFrenagem (analisarFrenagemPorTrecho)
 * @param {object} ponto    PacotePontoIdeal (analisarPontoIdeal) da MESMA página
 */
export function analisarCurvaInteira(pagina, frenagem, ponto) {
  const vazio = (motivo) => ({ ok: false, motivo, igualS: IGUAL_S, minimo: MIN_TENDENCIA, comparadasMax: MELHORES_NA_TELA, trechos: [], top: [], soma: null, rolagem: null });
  if (!ponto || !ponto.ok) return vazio(ponto && ponto.motivo ? ponto.motivo : 'o Ponto ideal ainda não tem pacote');
  if (!frenagem || !frenagem.ok) return vazio(frenagem && frenagem.motivo ? frenagem.motivo : 'a Frenagem ainda não tem pacote');
  const lista = pagina && pagina.trechos && Array.isArray(pagina.trechos.lista) ? pagina.trechos.lista : [];
  const voltas = pagina && Array.isArray(pagina.voltas) ? pagina.voltas : [];
  const trechos = [];
  for (let k = 0; k < ponto.trechos.length; k++) {
    const t = ponto.trechos[k], tf = frenagem.trechos.find(x => x.i === t.i), tr = lista[t.i];
    const seg = ponto.trechos[k + 1] || null, prox = seg ? lista[seg.i] : null;
    const base = { i: t.i, nome: t.nome, ateNome: t.ateNome, prioridade: t.prioridade || null };
    const fora = (motivo) => { trechos.push({ ...base, ok: false, motivo }); };
    if (!t.melhor || !tf || !tr) { fora('sem volta válida medida neste trecho'); continue; }
    const pfRef = tf.passagens.find(p => p.volta === t.melhor.volta);
    if (!pfRef || !pfRef.freou || !pfRef.soltou || !pfRef.retomada || pfRef.soltou.m == null || pfRef.retomada.m == null) {
      fora('a passagem de menor custo (V' + t.melhor.volta + ') não tem soltou/retomada medidos'); continue;
    }
    const iniM = t.janela.iniM || 0, fimProxM = t.janela.fimProxM || 0;
    const jan = (volta) => janelaDaVolta(voltas.find(q => q.n === volta), tr, prox, iniM, fimProxM);
    const jRef = jan(t.melhor.volta);
    const mSoltou = pfRef.soltou.m, mRet = Math.max(pfRef.retomada.m, mSoltou);
    const ref = jRef ? pernasDe(jRef, mSoltou, mRet) : null;
    if (!ref || !(jRef.fimM > mRet)) { fora('sem o relógio da passagem de menor custo nesta janela'); continue; }
    const marcosDe = (pf, j) => ({
      pisouM: pf && pf.freou && pf.pisou ? num(pf.pisou.m) : null,
      soltouM: pf && pf.freou && pf.soltou ? num(pf.soltou.m) : null,
      minimaM: pf && pf.minima ? num(pf.minima.m) : null, minimaKmh: pf && pf.minima ? num(pf.minima.kmh) : null,
      retomadaM: pf && pf.retomada ? num(pf.retomada.m) : null, kmhSaida: pf ? num(pf.kmhSaida) : null,
      kmhFimFreada: j ? (() => { const q = emD(j.perfil, j.dEnt + mSoltou, 'kmh'); return q == null ? null : r1(q); })() : null,
    });
    const marcosRef = marcosDe(pfRef, jRef);
    const passagens = [];
    for (const p of t.passagens) {
      if (!p.valida || p.totalS == null) continue;
      const j = jan(p.volta), x = j ? pernasDe(j, mSoltou, mRet) : null;
      if (!x) continue;
      const pf = tf.passagens.find(q => q.volta === p.volta);
      passagens.push({ volta: p.volta, ref: p.volta === t.melhor.volta, totalS: r3(x.total),
        perda: { freada: r3(x.freada - ref.freada), meio: r3(x.meio - ref.meio), saida: r3(x.saida - ref.saida), total: r3(x.total - ref.total) },
        marcos: marcosDe(pf, j), _j: j });
    }
    const comparadas = passagens.filter(p => !p.ref).sort((a, b) => a.volta - b.volta).slice(-MELHORES_NA_TELA);
    const tipica = comparadas.length ? Object.fromEntries([...PERNAS, 'total'].map(q => [q, r3(mediana(comparadas.map(p => p.perda[q])))])) : null;
    // marcos típicos × referência (mediana das diferenças de cada comparada)
    const dif = (campo) => { const m = mediana(comparadas.map(p => (p.marcos[campo] != null && marcosRef[campo] != null ? p.marcos[campo] - marcosRef[campo] : null))); return m == null ? null : r1(m); };
    const dm = { pisouM: dif('pisouM'), minimaM: dif('minimaM'), minimaKmh: dif('minimaKmh'), retomadaM: dif('retomadaM'), kmhSaida: dif('kmhSaida'), kmhFimFreada: dif('kmhFimFreada') };
    let elo = null;
    if (tipica) {
      const maior = PERNAS.map(q => ({ perna: q, s: tipica[q] })).sort((a, b) => b.s - a.s)[0];
      if (maior.s > IGUAL_S + 1e-9) elo = { perna: maior.perna, nome: NOME_DA_PERNA[maior.perna], s: maior.s, acao: lerAcao(maior.perna, dm) };
    }
    // mapa: os 3 marcos da referência e os típicos, todos sobre o traçado da referência (x,y do mapa da Visão geral)
    const xy = (m) => { if (m == null) return null; const x = emD(jRef.perfil, jRef.dEnt + m, 'x'), y = emD(jRef.perfil, jRef.dEnt + m, 'y'); return x == null || y == null ? null : { x: r1(x), y: r1(y) }; };
    const tip = (campo) => (dm[campo] != null && marcosRef[campo] != null ? r1(marcosRef[campo] + dm[campo]) : null);
    // o traçado de cada perna (um ponto a cada PASSO_MAPA_M do caminho da referência): a tela pinta a pista por perna
    const linha = (deM, ateM) => { const out = []; for (let m = deM; ; m = Math.min(ateM, m + PASSO_MAPA_M)) { const q = xy(m); if (q) out.push([q.x, q.y]); if (m >= ateM) break; } return out; };
    const mapa = {
      pernas: { freada: linha(iniM, mSoltou), meio: linha(mSoltou, mRet), saida: linha(mRet, jRef.fimM) },
      ancora: t.mapa && (t.mapa.apice || t.mapa.entrada) ? { ...(t.mapa.apice || t.mapa.entrada) } : xy(marcosRef.minimaM),
      ref: { pisou: xy(marcosRef.pisouM), minima: xy(marcosRef.minimaM), retomada: xy(marcosRef.retomadaM) },
      tipica: { pisou: xy(tip('pisouM')), minima: xy(tip('minimaM')), retomada: xy(tip('retomadaM')) },
    };
    // série do detalhe (referência + comparadas): km/h e perda acumulada a cada PASSO_SERIE_M da janela. Na perna da
    // saída a posição da comparada acompanha a da referência em proporção (as duas janelas terminam na MESMA pisada da
    // curva seguinte, com alguns metros de diferença de caminho) — a curva acumulada fecha exatamente na perda total.
    const serieDe = (p) => {
      const j = p._j, pts = [], tRef0 = emD(jRef.perfil, jRef.dEnt + iniM, 't'), t0 = emD(j.perfil, j.dEnt + iniM, 't');
      const kS = (j.fimM - mRet) / (jRef.fimM - mRet);
      for (let m = iniM; m <= jRef.fimM + 1e-9; m = Math.min(jRef.fimM, m + PASSO_SERIE_M)) {
        const mP = m <= mRet ? m : mRet + (m - mRet) * kS;
        const kmh = emD(j.perfil, j.dEnt + mP, 'kmh'), tp = emD(j.perfil, j.dEnt + mP, 't'), trf = emD(jRef.perfil, jRef.dEnt + m, 't');
        pts.push({ m: r1(m), kmh: kmh == null ? null : r1(kmh), dS: tp == null || trf == null || t0 == null || tRef0 == null ? null : r3((tp - t0) - (trf - tRef0)) });
        if (m >= jRef.fimM) break;
      }
      return { volta: p.volta, ref: p.ref, pts };
    };
    const refP = passagens.find(p => p.ref);
    const series = [refP, ...comparadas].filter(Boolean).map(serieDe);
    const novo = { ...base, ok: true, motivo: null,
      refVolta: t.melhor.volta, refTotalS: r3(ref.total), refPernasS: { freada: r3(ref.freada), meio: r3(ref.meio), saida: r3(ref.saida) },
      limites: { iniM: r1(iniM), soltouM: r1(mSoltou), retomadaM: r1(mRet), fimM: r1(jRef.fimM) },
      marcosRef, difMarcos: dm, validas: passagens.length, comparadas: comparadas.map(p => p.volta),
      regra: passagens.length >= MIN_TENDENCIA, faltam: Math.max(0, MIN_TENDENCIA - passagens.length),
      tipica, elo, mapa, series, freada: freadaDoTrecho(tf, pfRef, comparadas.map(p => p.volta)), ideal: idealDoTrecho(t.gIdeal),
      passagens: passagens.map(({ _j, ...p }) => p) };
    // STINT LONGO (Flávio 12/11, painel p1fast-50-voltas-0219): a freada compara só as MELHORES_NA_TELA últimas; a volta
    // analisada mais antiga que elas entra sob pedido (curvaComVolta), sem levar as 50 no pacote (medido: ~6,4 KB por volta e
    // curva). Propriedade escondida: não vai no JSON nem na cópia {...t}.
    const validasAqui = new Set(passagens.filter(p => !p.ref).map(p => p.volta)), comps = comparadas.map(p => p.volta);
    Object.defineProperty(novo, '_validas', { enumerable: false, value: validasAqui });
    Object.defineProperty(novo, '_comVolta', { enumerable: false, value: (volta) => (validasAqui.has(volta)
      ? freadaDoTrecho(tf, pfRef, [...new Set([...comps, volta])].sort((a, b) => a - b)) : null) });
    trechos.push(novo);
  }
  const bons = trechos.filter(t => t.ok && t.tipica);
  const soma = bons.length ? { n: bons.length, ...Object.fromEntries([...PERNAS, 'total'].map(q => [q, r3(bons.reduce((s, t) => s + t.tipica[q], 0))])) } : null;
  const top = bons.filter(t => t.elo).sort((a, b) => b.elo.s - a.elo.s || a.i - b.i).slice(0, TOP)
    .map(t => ({ i: t.i, nome: t.nome, perna: t.elo.perna, pernaNome: t.elo.nome, s: t.elo.s, acao: t.elo.acao }));
  const nComp = bons.length ? Math.max(...bons.map(t => t.comparadas.length)) : 0;
  return { ok: bons.length > 0, motivo: bons.length ? null : (trechos[0] && trechos[0].motivo) || 'nenhuma curva com passagem para comparar',
    igualS: IGUAL_S, minimo: MIN_TENDENCIA, comparadasMax: MELHORES_NA_TELA, nComparadas: nComp, trechos, top, soma,
    rolagem: ponto.rolagem || null };
}

// a tela pede a cada repintura; a conta só roda quando o pacote do Ponto ideal é outro (o da casa é o mesmo objeto
// enquanto nada mudou)
const memo = new WeakMap();
export function curvaInteiraDoPacote(pagina, frenagem, ponto) {
  if (!ponto || typeof ponto !== 'object') return analisarCurvaInteira(pagina, frenagem, ponto);
  const visto = memo.get(ponto);
  if (visto && visto.fr === frenagem) return visto.pacote;
  const pacote = analisarCurvaInteira(pagina, frenagem, ponto);
  memo.set(ponto, { fr: frenagem, pacote });
  return pacote;
}

/**
 * A Curva inteira com a VOLTA ANALISADA dentro da freada de cada curva (Flávio 12/11, painel p1fast-50-voltas-0219: o stint
 * pode ter até 50 voltas). A freada traz só as MELHORES_NA_TELA últimas passagens; volta analisada mais antiga fazia a FEITA
 * cair na última sem avisar. Aqui ela entra (junto com as últimas, em ordem de volta) em cada curva onde é passagem válida.
 * Devolve o MESMO pacote quando nada muda (volta já comparada, de referência, descartada ou sem pacote); senão uma cópia,
 * guardada por pacote e volta (a tela pede a cada repintura).
 */
const memoVolta = new WeakMap();
export function curvaComVolta(C, volta) {
  if (!C || !C.ok || !Array.isArray(C.trechos) || volta == null) return C;
  const falta = (t) => t.ok && t.freada && t._validas instanceof Set && t._validas.has(volta) && !t.freada.passagens.some(p => p.volta === volta);
  let porVolta = memoVolta.get(C);
  if (porVolta && porVolta.has(volta)) return porVolta.get(volta);
  const precisa = C.trechos.some(falta);
  const out = precisa ? { ...C, trechos: C.trechos.map(t => { if (!falta(t)) return t; const fr = t._comVolta(volta); return fr ? { ...t, freada: fr } : t; }) } : C;
  if (!porVolta) { porVolta = new Map(); memoVolta.set(C, porVolta); }
  porVolta.set(volta, out);
  return out;
}

export default { analisarCurvaInteira, curvaInteiraDoPacote, curvaComVolta, PERNAS, NOME_DA_PERNA, TOP, PASSO_SERIE_M, FREADA_ANTES_M, FREADA_DEPOIS_M, FILTRO_LEITURAS };
