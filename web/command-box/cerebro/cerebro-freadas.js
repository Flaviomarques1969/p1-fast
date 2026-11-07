// cerebro-freadas.js — CASA ÚNICA da comparação de FREADAS volta a volta (Flávio, 04/11/2026, ditado:
// "compare o ponto de frenagem com a força G, o ponto de frenagem da pista, como se o carro está na pista, onde ele está
// freando, e a distância que ele percorreu do ponto de frenagem de cada volta, comparando isso, para a gente poder ver
// como que ficou o comportamento do carro e o resultado disso na volta").
//
// Módulo PURO: entra o PacoteVolta de cerebro-pagina-volta.js (montarPaginaVolta ou, na TV, criarPaginaAoVivo), sai o PacoteFreadas — a tela do
// computador (web/volta/freadas.html) e a TV do box só desenham. Não refaz G nem corte de volta/trecho: a freada de
// cada passagem é a MESMA conta da TV (medirFrenagem / recorte / serieDistancia de cerebro-tv-blocos-gps.js); o tempo e
// os km/h de cada curva vêm dos trechos que a peça da TV já mediu (v.trechos, alinhado com trechos.lista).
//
// PacoteFreadas:
//   voltas[]   n, tempoS, descarte, valida, deltaMelhorS, somaCurvasS (soma das diferenças de tempo nas curvas × a
//              referência) — "o resultado disso na volta"
//   ref        a volta de referência = a MAIS RÁPIDA sem descarte (regra 28/10: só volta válida é referência)
//   curvas[]   por curva da pista, na ordem da volta:
//     nome, i, entrada/apice/saida {x,y}
//     passagens[] uma por volta: freou, inicio {m, x, y, kmh} (onde pisou: m = metros da LINHA DE ENTRADA,
//                 negativo = antes, regra 27/05), fim {m, x, y, kmh} (onde soltou o freio, > −0,1 G — soltouM da
//                 conta da TV), minima {m, x, y, kmh}, distanciaFrenagemM (da pisada até soltar), ateMinimaM (da
//                 pisada até a mínima), perdeuKmh (km/h da pisada − km/h ao soltar), picoG, gMedio (G médio entre a
//                 pisada e soltar), trilha [{x,y,g}] (o caminho da freada no mapa), trail, soltou, retomadaM,
//                 tempoS / kmhEntrada / kmhSaida do trecho, deltaS × referência; sem G medido: ok false + motivo
//     consistencia {voltas, cedoM, tardeM, faixaM} do ponto de freada entre as voltas válidas que frearam
//     serie[] por volta: G e km/h por distância (m da linha de entrada), mesma régua para sobrepor as voltas
//   mapa       traçado da volta de referência {x,y} reduzido (desenho da pista)
// Sem G do RaceBox ou sem o zero do box a freada sai com o motivo — os km/h e o tempo da curva continuam.

import { recorte, medirFrenagem, serieDistancia, ANTES_DA_ENTRADA_M } from './cerebro-tv-blocos-gps.js';

export const PONTOS_SERIE_FREADAS = 80;   // pontos de cada linha do gráfico G × distância e km/h × distância
export const PONTOS_MAPA = 600;           // pontos do desenho da pista
export const PONTOS_TRILHA = 40;          // pontos do caminho da freada no mapa (da pisada até soltar)

const r1 = (x) => Math.round(x * 10) / 10;
const r2 = (x) => Math.round(x * 100) / 100;
const r3 = (x) => Math.round(x * 1000) / 1000;

/** Ponto do recorte mais perto de uma distância (m da linha de entrada). */
function pontoEm(pts, dEnt, m) {
  if (m == null) return null;
  let best = null;
  for (const q of pts) if (best == null || Math.abs(q.d - dEnt - m) < Math.abs(best.d - dEnt - m)) best = q;
  return best;
}

/** Uma passagem da volta v pela curva tr (índice i na lista de trechos). */
function medirPassagem(v, tr, i) {
  const tv = Array.isArray(v.trechos) ? v.trechos[i] : null;
  const base = { volta: v.n, tempoS: tv ? tv.tempoS : null, kmhEntrada: tv ? tv.kmhEntrada : null,
    kmhMin: tv ? tv.kmhMin : null, kmhSaida: tv ? tv.kmhSaida : null };
  const rc = v.perfil ? recorte(v.perfil, tr.de, tr.ate, ANTES_DA_ENTRADA_M) : null;
  if (!rc) return { passagem: { ...base, ok: false, motivo: 'volta sem pontos nesta curva' }, serie: null };
  const f = medirFrenagem(rc.pts, rc.dEnt);
  const serie = {
    volta: v.n,
    g: serieDistancia(rc.pts, rc.dEnt, 'gl', PONTOS_SERIE_FREADAS),
    kmh: serieDistancia(rc.pts, rc.dEnt, 'kmh', PONTOS_SERIE_FREADAS),
  };
  if (!f.ok) return { passagem: { ...base, ok: false, motivo: f.motivo }, serie };
  const qMin = pontoEm(rc.pts, rc.dEnt, f.minimaM);
  const minima = qMin ? { m: f.minimaM, x: qMin.x, y: qMin.y, kmh: f.kmhMin } : null;
  if (!f.freou) {
    return { passagem: { ...base, ok: true, freou: false, inicio: null, fim: null, minima, distanciaFrenagemM: null,
      ateMinimaM: null, perdeuKmh: null, trilha: null, picoG: null, gMedio: null, trail: false, soltou: null, retomadaM: f.retomadaM }, serie };
  }
  const qIni = pontoEm(rc.pts, rc.dEnt, f.inicioFreadaM);
  const fimM = f.soltouM != null ? f.soltouM : f.minimaM;
  const qFim = pontoEm(rc.pts, rc.dEnt, fimM);
  // G médio na freada: pontos com G medido da pisada até soltar o freio
  // (folga de 5 cm: os metros vêm arredondados a 0,1 m e o ponto exato da pisada/soltura não pode ficar de fora)
  const naFreada = rc.pts.filter(q => q.gl != null && q.d - rc.dEnt >= f.inicioFreadaM - 0.05 && q.d - rc.dEnt <= fimM + 0.05);
  const gMedio = naFreada.length ? r2(naFreada.reduce((s, q) => s + q.gl, 0) / naFreada.length) : null;
  const comXY = naFreada.filter(q => q.x != null && q.y != null);
  const passo = Math.max(1, Math.ceil(comXY.length / PONTOS_TRILHA));
  const trilha = comXY.filter((q, k) => k % passo === 0 || k === comXY.length - 1).map(q => ({ x: q.x, y: q.y, g: r2(q.gl) }));
  return {
    passagem: { ...base, ok: true, freou: true,
      inicio: { m: f.inicioFreadaM, x: qIni ? qIni.x : null, y: qIni ? qIni.y : null, kmh: qIni ? qIni.kmh : null },
      fim: { m: fimM, x: qFim ? qFim.x : null, y: qFim ? qFim.y : null, kmh: qFim ? qFim.kmh : null },
      minima,
      distanciaFrenagemM: r1(fimM - f.inicioFreadaM),
      ateMinimaM: r1(f.minimaM - f.inicioFreadaM),
      perdeuKmh: qIni && qFim && qIni.kmh != null && qFim.kmh != null ? r1(qIni.kmh - qFim.kmh) : null,
      trilha, picoG: f.picoFreioG, gMedio, trail: f.trail, soltou: f.soltou, retomadaM: f.retomadaM },
    serie,
  };
}

/** Traçado reduzido de uma volta para desenhar a pista. */
function tracado(v) {
  const pts = (v && v.perfil ? v.perfil : []).filter(q => q.x != null && q.y != null);
  if (!pts.length) return [];
  const passo = Math.max(1, Math.floor(pts.length / PONTOS_MAPA));
  const out = [];
  for (let i = 0; i < pts.length; i += passo) out.push({ x: pts[i].x, y: pts[i].y });
  return out;
}

/**
 * medirPassagem guardada (erro 4, 07/11/2026: a TV refaz as freadas a cada volta fechada). A passagem de uma volta
 * FECHADA não muda: o perfil, os trechos e o n da volta ficam como estão desde o fechamento (cerebro-gps-tv.js
 * fecharVolta) e o trecho é o do cadastro do cérebro. memo: WeakMap perfil → Map(i → medida). Sai CÓPIA rasa da
 * passagem, porque analisarFreadas escreve deltaS/vsRef nela (a referência pode mudar a cada volta).
 */
function medirPassagemGuardada(v, tr, i, memo) {
  if (!memo || !Array.isArray(v.perfil)) return medirPassagem(v, tr, i);
  let porTrecho = memo.get(v.perfil);
  if (!porTrecho) { porTrecho = new Map(); memo.set(v.perfil, porTrecho); }
  let g = porTrecho.get(i);
  if (!g || g.tr !== tr || g.trechos !== v.trechos || g.n !== v.n) {
    const r = medirPassagem(v, tr, i);
    g = { tr, trechos: v.trechos, n: v.n, passagem: r.passagem, serie: r.serie };
    porTrecho.set(i, g);
  }
  return { passagem: { ...g.passagem }, serie: g.serie };
}

/**
 * PacoteVolta (montarPaginaVolta / criarPaginaAoVivo) → PacoteFreadas.
 * @param {object} [o]
 * @param {WeakMap} [o.memo]  guarda a medida de cada passagem entre chamadas (mesma sessão, cérebro ao vivo da TV);
 *   sem ele, tudo medido de novo. A referência, deltaS, vsRef, consistência e voltas se refazem sempre.
 */
export function analisarFreadas(pacote, o = {}) {
  const memo = o && o.memo instanceof WeakMap ? o.memo : null;
  const voltasIn = pacote && Array.isArray(pacote.voltas) ? pacote.voltas : [];
  const lista = pacote && pacote.trechos && Array.isArray(pacote.trechos.lista) ? pacote.trechos.lista : [];
  const validas = voltasIn.filter(v => !v.descarte && Number.isFinite(v.tempoS));
  const ref = validas.reduce((a, v) => (a == null || v.tempoS < a.tempoS ? v : a), null);
  if (!lista.some(t => t.tipo === 'curva')) {
    return { ok: false, motivo: 'pista sem curvas cadastradas (trechos da metodologia)', voltas: [], ref: null,
      curvas: [], mapa: tracado(ref || voltasIn[0]) };
  }
  if (!voltasIn.length) return { ok: false, motivo: 'nenhuma volta fechada', voltas: [], ref: null, curvas: [], mapa: [] };

  const curvas = [];
  lista.forEach((tr, i) => {
    if (tr.tipo !== 'curva') return;
    const passagens = [], series = [];
    for (const v of voltasIn) {
      const { passagem, serie } = medirPassagemGuardada(v, tr, i, memo);
      passagens.push(passagem);
      if (serie) series.push(serie);
    }
    const pRef = ref ? passagens.find(p => p.volta === ref.n) : null;
    for (const p of passagens) {
      p.deltaS = pRef && pRef.tempoS != null && p.tempoS != null ? r3(p.tempoS - pRef.tempoS) : null;
      if (pRef && pRef.freou && p.freou) {
        p.vsRef = {
          freouM: r1(p.inicio.m - pRef.inicio.m),               // < 0 = pisou mais cedo que na referência
          distanciaM: r1(p.distanciaFrenagemM - pRef.distanciaFrenagemM),
          picoG: r2(p.picoG - pRef.picoG),
          kmhMin: p.minima && pRef.minima ? r1(p.minima.kmh - pRef.minima.kmh) : null,
        };
      } else p.vsRef = null;
    }
    const nValidas = new Set(validas.map(v => v.n));
    const pontos = passagens.filter(p => nValidas.has(p.volta) && p.freou).map(p => p.inicio.m);
    const consistencia = pontos.length >= 2
      ? { voltas: pontos.length, cedoM: Math.min(...pontos), tardeM: Math.max(...pontos),
          faixaM: r1(Math.max(...pontos) - Math.min(...pontos)) }
      : { voltas: pontos.length, cedoM: null, tardeM: null, faixaM: null };
    curvas.push({ i, nome: tr.nome, tipoCurva: tr.tipoCurva || null, de: tr.de, ate: tr.ate,
      entrada: tr.entrada || null, apice: tr.apice || null, saida: tr.saida || null,
      passagens, consistencia, serie: series });
  });

  const voltas = voltasIn.map(v => {
    const deltas = curvas.map(c => (c.passagens.find(p => p.volta === v.n) || {}).deltaS).filter(d => d != null);
    return { n: v.n, tempoS: v.tempoS, descarte: v.descarte || null,
      valida: !v.descarte && Number.isFinite(v.tempoS),
      deltaMelhorS: ref && Number.isFinite(v.tempoS) ? r3(v.tempoS - ref.tempoS) : null,
      somaCurvasS: ref && deltas.length ? r3(deltas.reduce((s, d) => s + d, 0)) : null };
  });

  return { ok: true, motivo: null, temG: !!(pacote.sessao && pacote.sessao.temG),
    ref: ref ? { n: ref.n, tempoS: ref.tempoS } : null, voltas, curvas, mapa: tracado(ref || voltasIn[0]) };
}

export default { analisarFreadas };
