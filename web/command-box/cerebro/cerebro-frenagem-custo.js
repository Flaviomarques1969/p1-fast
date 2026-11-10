// ============================================================================
// cerebro-frenagem-custo.js — VISÃO «PONTO IDEAL» (Flávio, 09/11/2026 ~22h30, painel p1fast-frenagem-grafico-unico-2232
// = C alterada: «faça uma aba para ela. grande bem feita. premium [...] coloque os dois em gráficos incríveis. monte um
// gráfico de tendências por trecho. mostrando no mapa da pista no mesmo tamanho da pista da visão geral»).
//
// PERGUNTA que a visão responde: «onde eu freio nesta curva para a VOLTA ficar mais rápida?». Os 2 gráficos de ponto da
// Frenagem (ponto × saída e ponto × tempo no trecho) podem apontar voltas diferentes; esta conta junta os dois numa
// unidade só, SEGUNDOS, com a física do tempo de volta (soma de distância ÷ velocidade):
//
//   CUSTO DA FREADA = tempo da JANELA da curva, medido no relógio do próprio GPS (perfil da volta), de
//     INÍCIO  = linha de entrada da curva (ou a pisada mais cedo de todas, se alguma volta frear antes da linha)
//     FIM     = ponto da curva SEGUINTE onde a volta que freou MAIS CEDO pisou no freio (fixo na pista: até ali todas as
//               voltas ainda aceleram; a decisão de freada da curva seguinte não entra nesta conta).
//               Última curva da volta: a linha de chegada.
//   A janela se divide em CURVA (entrada → saída) e RETA (saída → fim): a velocidade de saída só vale o que ela rende na
//   reta seguinte, e é a própria reta medida que diz quanto. Pergunta dele (09/11 22h4x): «reta curta e outra curva fechada
//   logo depois → priorizar o tempo, retardar a frenada, mesmo comprometendo a saída» — sai sozinho: reta curta = peso
//   pequeno da saída. Estudo de 31/10 11h19: a diferença de saída CHEGA VIVA ao fim da reta (Curva 2: +3,4 km/h na saída,
//   +3,7 no fim) — por isso a janela vai até a pisada mais cedo da seguinte, e não só até a linha de entrada dela.
//
//   PESO DA SAÍDA (s por km/h) = tempo da reta ÷ velocidade média da reta (km/h): quanto 1 km/h a mais de saída devolve na
//     reta se a diferença durar até o fim (a física; o estudo mostra que dura). Mede-se em toda volta, não precisa de
//     MIN_TENDENCIA passagens. PRIORIDADE = comparação com a MEDIANA das curvas desta pista, com folga de PRIORIDADE_FOLGA (15%):
//     acima = «a saída manda», abaixo = «o tempo na curva manda», dentro = equilíbrio (terços puros rotulavam diferente
//     curvas de peso 0,0982 e 0,0983 — 1ª versão, 09/11, triagem minha).
//   ISÓCRONAS (gráfico B, mapa de compromisso): linhas de CUSTO IGUAL no plano tempo na curva × saída — inclinação =
//     1 ÷ peso (km/h que pagam 1 s); o melhor fica no canto de cima à esquerda.
//   TENDÊNCIA (gráfico A) só com MIN_TENDENCIA (25 desde 09/11; era 8) passagens válidas DESTA sessão (regra da casa; outras sessões não
//     entram — pneu, temperatura e pista mudam): parábola custo × pisada; vértice dentro das pisadas = PONTO IDEAL, e a
//     FAIXA IDEAL = onde a parábola fica até IGUAL_S do mínimo. Abaixo disso: «observação, não regra», faixa = pisada da
//     volta de menor custo ± FREOU_NO_PONTO_M (régua única).
//   EMPATE: diferença de custo até IGUAL_S (0,04 s = uma leitura do RaceBox a 25/s) é empate.
//   DEIXOU NA PISTA: custo da última volta válida − menor custo do trecho (somado nas curvas = quanto a última volta
//     deixou só em ponto de freada; a soma dos melhores é teórica, como a volta ideal).
//   IDEAL TEÓRICO (Flávio 10/11 ~15h, painel p1fast-ponto-ideal-camadas-1456 item 1 = C alterada: «é o ideal teórico.
//     observando os dados da frenagem, tempo de frenagem, velocidade no ponto de entrada, força g, e velocidade no ponto de
//     saída»): uma passagem que ninguém fez ainda, juntando o MELHOR de cada pedaço entre as passagens válidas da curva, cada
//     pedaço com a volta de onde veio — PISADA = a mais tarde entre as que empataram com a melhor (até IGUAL_S); ENTRADA = a
//     maior velocidade na linha de entrada; FRENAGEM = o menor tempo de pé no freio; G = o pico de freio mais forte;
//     CURVA = o menor tempo entrada→saída; SAÍDA = a maior velocidade de saída. GANHO (ESTIMATIVA, pelo mesmo modelo das
//     isócronas do gráfico B): (curva da melhor − curva mais rápida) + peso × (maior saída − saída da melhor).
//
// Módulo PURO: entra a PÁGINA da volta (criarPaginaAoVivo) e o PACOTE DA FRENAGEM (analisarFrenagemPorTrecho — pisadas,
// saídas, validade: nenhuma régua de freada nova aqui); sai o PacotePontoIdeal que a TV do navegador e o app da Apple TV
// só DESENHAM. Coordenadas x,y = as mesmas do mapa da Visão geral (perfil da volta).
// ============================================================================

import { IGUAL_S, MIN_TENDENCIA, FREOU_NO_PONTO_M, rankingRolagem } from './cerebro-frenagem-trecho.js';
import { msParaKmh } from '../../../src/domain/velocidade.js';   // conversão única m/s → km/h (trava de arquitetura)

export { IGUAL_S, MIN_TENDENCIA };
export const PONTOS_DA_PARABOLA = 25;
// 5 MELHORES (Flávio 10/11 ~00h: «com 30, 40, 50, 100 voltas vira bagunça [...] dois recursos: tudo como mapa de calor, ou os
// pontos [...] das cinco melhores passagens sempre»): a tela de pontos mostra só as MELHORES_NA_TELA passagens de menor custo
// do trecho; o mapa de calor mostra todas. A lista sai daqui (a tela não escolhe).
export const MELHORES_NA_TELA = 5;
export const PRIORIDADE_FOLGA = 0.15;   // ±15% da mediana do peso da saída das curvas desta pista   // curva de tendência desenhada com 25 pontos de ponta a ponta das pisadas

const r1 = (x) => Math.round(x * 10) / 10;
const r2 = (x) => Math.round(x * 100) / 100;
const r3 = (x) => Math.round(x * 1000) / 1000;
const r4 = (x) => Math.round(x * 10000) / 10000;
const num = (v) => (typeof v === 'number' && Number.isFinite(v) ? v : null);

/** índice do 1º ponto do perfil com p ≥ alvo a partir de `de` (a mesma regra do recorte da Frenagem) */
function idxP(perfil, alvo, de = 0) {
  for (let k = de; k < perfil.length; k++) if (perfil[k].p >= alvo) return k;
  return -1;
}

/** campo interpolado na distância d (m da volta) — null fora do perfil */
function emD(perfil, d, campo) {
  if (!perfil.length || d < perfil[0].d - 0.5 || d > perfil[perfil.length - 1].d + 0.5) return null;
  let lo = 0, hi = perfil.length - 1;
  while (hi - lo > 1) { const m = (lo + hi) >> 1; if (perfil[m].d <= d) lo = m; else hi = m; }
  const a = perfil[lo], b = perfil[hi];
  if (a[campo] == null || b[campo] == null) return null;
  const f = b.d > a.d ? Math.min(1, Math.max(0, (d - a.d) / (b.d - a.d))) : 0;
  return a[campo] + (b[campo] - a[campo]) * f;
}

/** mínimos quadrados de grau 2: y = a + b·x + c·x² (null se a matriz é singular) */
function parabola(xs, ys) {
  const n = xs.length; if (n < 3) return null;
  let s1 = 0, s2 = 0, s3 = 0, s4 = 0, t0 = 0, t1 = 0, t2 = 0;
  for (let k = 0; k < n; k++) { const x = xs[k], y = ys[k], x2 = x * x; s1 += x; s2 += x2; s3 += x2 * x; s4 += x2 * x2; t0 += y; t1 += x * y; t2 += x2 * y; }
  const M = [[n, s1, s2, t0], [s1, s2, s3, t1], [s2, s3, s4, t2]];
  for (let c = 0; c < 3; c++) {
    let p = c; for (let r = c + 1; r < 3; r++) if (Math.abs(M[r][c]) > Math.abs(M[p][c])) p = r;
    if (Math.abs(M[p][c]) < 1e-12) return null;
    [M[c], M[p]] = [M[p], M[c]];
    for (let r = 0; r < 3; r++) if (r !== c) { const f = M[r][c] / M[c][c]; for (let k = c; k < 4; k++) M[r][k] -= f * M[c][k]; }
  }
  return { a: M[0][3] / M[0][0], b: M[1][3] / M[1][1], c: M[2][3] / M[2][2] };
}

/** reta y = a + b·x (null sem variação em x) */
function reta(xs, ys) {
  const n = xs.length; if (n < 2) return null;
  const mx = xs.reduce((s, x) => s + x, 0) / n, my = ys.reduce((s, y) => s + y, 0) / n;
  let sxx = 0, sxy = 0; for (let k = 0; k < n; k++) { sxx += (xs[k] - mx) ** 2; sxy += (xs[k] - mx) * (ys[k] - my); }
  if (sxx < 1e-9) return null;
  const b = sxy / sxx; return { a: my - b * mx, b };
}

/** As janelas de cada curva numa volta: tempos e km/h medidos no relógio do GPS. */
function medirJanela(v, tr, prox, iniM, fimProxM) {
  const perfil = Array.isArray(v.perfil) ? v.perfil : null;
  if (!perfil || perfil.length < 3) return null;
  const iEnt = idxP(perfil, tr.de); if (iEnt < 0) return null;
  const dEnt = perfil[iEnt].d;
  const iSai = idxP(perfil, tr.ate, iEnt); if (iSai < 0) return null;
  const dSai = perfil[iSai].d;
  let dFim;
  if (prox) {
    const iEntP = idxP(perfil, prox.de, iSai); if (iEntP < 0) return null;
    dFim = perfil[iEntP].d + fimProxM;
  } else dFim = perfil[perfil.length - 1].d;                          // última curva: até a linha de chegada
  const dIni = dEnt + iniM;
  if (!(dFim > dSai && dSai > dIni)) return null;
  const tIni = emD(perfil, dIni, 't'), tSai = emD(perfil, dSai, 't'), tFim = emD(perfil, dFim, 't');
  if (tIni == null || tSai == null || tFim == null) return null;
  const kmhSai = emD(perfil, dSai, 'kmh'), kmhFim = emD(perfil, dFim, 'kmh');
  const retaS = tFim - tSai, retaM = dFim - dSai;
  return { curvaS: tSai - tIni, retaS, totalS: tFim - tIni, retaM, kmhSaida: kmhSai, kmhFim,
    kmhMediaReta: retaS > 0 ? msParaKmh(retaM / retaS) : null, dEnt, perfil };
}

/** ponto x,y no mapa a m metros da linha de entrada (perfil da volta) */
function noMapa(perfil, dEnt, m) {
  const d = dEnt + m, x = emD(perfil, d, 'x'), y = emD(perfil, d, 'y');
  return x == null || y == null ? null : { x: r1(x), y: r1(y) };
}

/**
 * @param {object} pagina  PacoteVolta (criarPaginaAoVivo / montarPaginaVolta)
 * @param {object} frenagem PacoteFrenagem (analisarFrenagemPorTrecho da MESMA página)
 */
export function analisarPontoIdeal(pagina, frenagem) {
  const lista = pagina && pagina.trechos && Array.isArray(pagina.trechos.lista) ? pagina.trechos.lista : [];
  const voltasIn = pagina && Array.isArray(pagina.voltas) ? pagina.voltas : [];
  const vazio = (motivo) => ({ ok: false, motivo, minimo: MIN_TENDENCIA, igualS: IGUAL_S, trechos: [], resumo: null });
  if (!frenagem || !frenagem.ok) return vazio(frenagem && frenagem.motivo ? frenagem.motivo : 'a Frenagem ainda não tem pacote');
  if (!voltasIn.length) return vazio('nenhuma volta fechada');
  const curvas = frenagem.trechos;
  // pisada mais cedo de cada curva (voltas válidas que frearam): início da janela dela e fim da janela da anterior
  const maisCedo = new Map(curvas.map(tf => {
    const ps = tf.passagens.filter(p => p.valida && p.freou && p.pisou).map(p => p.pisou.m);
    return [tf.i, ps.length ? Math.min(...ps) : null];
  }));
  const trechos = [];
  for (let k = 0; k < curvas.length; k++) {
    const tf = curvas[k], tr = lista[tf.i];
    if (!tr) continue;
    const seguinte = curvas[k + 1] || null;                      // próxima curva DA MESMA volta (a última vai até a chegada)
    const prox = seguinte ? lista[seguinte.i] : null;
    const cedoAqui = maisCedo.get(tf.i), cedoProx = seguinte ? maisCedo.get(seguinte.i) : null;
    const iniM = cedoAqui != null && cedoAqui < 0 ? cedoAqui : 0;
    const fimProxM = cedoProx != null ? cedoProx : 0;           // seguinte sem freada medida: até a linha de entrada dela
    const passagens = [];
    for (const pf of tf.passagens) {
      const v = voltasIn.find(q => q.n === pf.volta);
      const j = v ? medirJanela(v, tr, prox, iniM, fimProxM) : null;
      passagens.push({
        volta: pf.volta, valida: !!pf.valida, freou: !!pf.freou, pisouM: pf.freou && pf.pisou ? r1(pf.pisou.m) : null,
        // ideal teórico (10/11): velocidade na linha de entrada e na pisada, tempo de pé no freio e pico de G (da Frenagem)
        kmhEntrada: num(pf.kmhEntrada), pisouKmh: pf.freou && pf.pisou ? num(pf.pisou.kmh) : null,
        freioS: pf.freou ? num(pf.duracaoS) : null, picoG: pf.freou ? num(pf.picoG) : null,
        kmhSaida: num(pf.kmhSaida) != null ? num(pf.kmhSaida) : (j && j.kmhSaida != null ? r1(j.kmhSaida) : null),   // a MESMA saída da Frenagem
        kmhFim: j && j.kmhFim != null ? r1(j.kmhFim) : null,
        curvaS: j ? r3(j.curvaS) : null, retaS: j ? r3(j.retaS) : null, totalS: j ? r3(j.totalS) : null,
        _j: j,
      });
    }
    const ok = passagens.filter(p => p.valida && p.totalS != null);
    const melhor = ok.reduce((a, p) => (a == null || p.totalS < a.totalS ? p : a), null);
    // peso da saída: mediana das voltas válidas (tempo da reta ÷ km/h média da reta)
    const pesos = ok.map(p => p._j && p._j.kmhMediaReta ? p._j.retaS / p._j.kmhMediaReta : null).filter(x => x != null).sort((a, b) => a - b);
    const peso = pesos.length ? pesos[Math.floor(pesos.length / 2)] : null;
    const retaM = ok.length ? ok.map(p => p._j.retaM).sort((a, b) => a - b)[Math.floor(ok.length / 2)] : null;
    for (const p of passagens) {
      p.deltaS = melhor && p.totalS != null ? r3(p.totalS - melhor.totalS) : null;
      p.empate = p.deltaS != null && p !== melhor && p.valida && p.deltaS <= IGUAL_S + 1e-9;
      p.melhor = p === melhor;
    }
    // tendência (A): parábola custo × pisada, só com MIN_TENDENCIA passagens válidas que frearam
    const amostra = ok.filter(p => p.freou && p.pisouM != null);
    const xs = amostra.map(p => p.pisouM), ys = amostra.map(p => p.totalS);
    const vale = amostra.length >= MIN_TENDENCIA;
    let tendencia = { n: amostra.length, minimo: MIN_TENDENCIA, vale, faltam: Math.max(0, MIN_TENDENCIA - amostra.length),
      forma: null, idealM: null, faixa: null, curva: null };
    if (vale) {
      const lo = Math.min(...xs), hi = Math.max(...xs);
      const pb = parabola(xs, ys);
      const f = pb ? (x) => pb.a + pb.b * x + pb.c * x * x : null;
      if (f && hi > lo) {
        const curva = [];
        for (let q = 0; q < PONTOS_DA_PARABOLA; q++) { const x = lo + (hi - lo) * q / (PONTOS_DA_PARABOLA - 1); curva.push({ m: r1(x), s: r3(f(x)) }); }
        const minPt = curva.reduce((a, c) => (c.s < a.s ? c : a));
        const dentro = curva.filter(c => c.s <= minPt.s + IGUAL_S);
        const verticeDentro = pb.c > 0 && -pb.b / (2 * pb.c) > lo && -pb.b / (2 * pb.c) < hi;
        tendencia = { ...tendencia, forma: verticeDentro ? 'vale' : (minPt.m >= hi - 1e-9 ? 'mais-tarde' : minPt.m <= lo + 1e-9 ? 'mais-cedo' : 'plana'),
          idealM: r1(minPt.m), faixa: { deM: r1(Math.min(...dentro.map(c => c.m))), ateM: r1(Math.max(...dentro.map(c => c.m))) }, curva };
      }
    }
    const faixaObs = melhor && melhor.pisouM != null ? { deM: r1(melhor.pisouM - FREOU_NO_PONTO_M), ateM: r1(melhor.pisouM + FREOU_NO_PONTO_M) } : null;
    // DEIXOU NA PISTA: última volta válida − menor custo
    const ultima = ok.reduce((a, p) => (a == null || p.volta > a.volta ? p : a), null);
    const deixouS = ultima && melhor ? r3(ultima.totalS - melhor.totalS) : null;
    // as 5 melhores do trecho (menor custo; empate de custo → a volta mais antiga), da melhor para a 5ª
    const cinco = ok.slice().sort((a, b) => a.totalS - b.totalS || a.volta - b.volta).slice(0, MELHORES_NA_TELA).map(p => p.volta);
    // as 5 ÚLTIMAS válidas medidas (Flávio 10/11 manhã: «as cinco melhores passagens e as cinco últimas passagens»), da mais
    // antiga para a mais recente — a tela compara com a melhor (custo acima dela)
    const ultimas = ok.slice().sort((a, b) => a.volta - b.volta).slice(-MELHORES_NA_TELA).map(p => p.volta);
    // B: isócronas — custo igual: curvaS − peso·kmhSaida = constante (custo total ≈ curva + reta, reta cai peso por km/h)
    const comp = ok.filter(p => p.curvaS != null && p.kmhSaida != null);
    let compromisso = null;
    if (comp.length && peso) {
      const cs = comp.map(p => p.curvaS), ks = comp.map(p => p.kmhSaida);
      const pad = (a, b, m) => [a - Math.max(m, (b - a) * 0.25), b + Math.max(m, (b - a) * 0.25)];
      const [sDe, sAte] = pad(Math.min(...cs), Math.max(...cs), 0.1);
      const [kDe, kAte] = pad(Math.min(...ks), Math.max(...ks), 1);
      // enquadramento só das 5 melhores (a tela de pontos): sem ele, com 100 passagens as 5 ficariam espremidas num canto
      const c5 = comp.filter(p => cinco.includes(p.volta));
      const [s5De, s5Ate] = pad(Math.min(...c5.map(p => p.curvaS)), Math.max(...c5.map(p => p.curvaS)), 0.1);
      const [k5De, k5Ate] = pad(Math.min(...c5.map(p => p.kmhSaida)), Math.max(...c5.map(p => p.kmhSaida)), 1);
      // enquadramento das 5 últimas + a melhor (a referência verde que a tela mantém junto delas)
      const u5 = comp.filter(p => ultimas.includes(p.volta) || (melhor && p.volta === melhor.volta));
      const caixaDe = (xs) => { const [sD, sA] = pad(Math.min(...xs.map(p => p.curvaS)), Math.max(...xs.map(p => p.curvaS)), 0.1);
        const [kD, kA] = pad(Math.min(...xs.map(p => p.kmhSaida)), Math.max(...xs.map(p => p.kmhSaida)), 1); return { sDe: r2(sD), sAte: r2(sA), kDe: r1(kD), kAte: r1(kA) }; };
      // linhas de custo igual a cada 0,1 s, passando pela melhor volta
      const base = melhor && melhor.curvaS != null && melhor.kmhSaida != null ? melhor.curvaS - peso * melhor.kmhSaida : cs[0] - peso * ks[0];
      const linhas = [];
      for (let q = -6; q <= 6; q++) linhas.push({ deltaS: r1(q * 0.1), c: r4(base + q * 0.1) });   // curvaS = c + peso·kmh
      compromisso = { sDe: r2(sDe), sAte: r2(sAte), kDe: r1(kDe), kAte: r1(kAte), kmhPorS: r1(1 / peso), linhas,
        cinco: c5.length ? { sDe: r2(s5De), sAte: r2(s5Ate), kDe: r1(k5De), kAte: r1(k5Ate) } : null, ultimas: u5.length ? caixaDe(u5) : null };
    }
    // mapa: ponto ideal no traçado (pisada da volta de menor custo, ou o ponto ideal da tendência quando ela vale)
    const mIdeal = tendencia.idealM != null ? tendencia.idealM : (melhor && melhor.pisouM != null ? melhor.pisouM : null);
    const jRef = melhor && melhor._j ? melhor._j : null;
    const mapa = {
      entrada: tr.entrada ? { x: tr.entrada.x, y: tr.entrada.y } : null,
      apice: tr.apice ? { x: tr.apice.x, y: tr.apice.y } : null,
      ideal: jRef && mIdeal != null ? noMapa(jRef.perfil, jRef.dEnt, mIdeal) : null,
      faixa: jRef && (tendencia.faixa || faixaObs) ? [noMapa(jRef.perfil, jRef.dEnt, (tendencia.faixa || faixaObs).deM), noMapa(jRef.perfil, jRef.dEnt, (tendencia.faixa || faixaObs).ateM)] : null,
    };
    const teorico = teoricoDoTrecho(ok, melhor, peso);
    if (teorico && teorico.pisada && jRef) mapa.teorico = noMapa(jRef.perfil, jRef.dEnt, teorico.pisada.m);
    if (teorico && compromisso && teorico.curva && teorico.saida && melhor && melhor.curvaS != null && melhor.kmhSaida != null) {
      // enquadramento do ponto teórico + a melhor (a tela junta as caixas das camadas ligadas)
      const xs = [teorico.curva.s, melhor.curvaS], ks = [teorico.saida.kmh, melhor.kmhSaida];
      const pad = (a, b, m) => [a - Math.max(m, (b - a) * 0.25), b + Math.max(m, (b - a) * 0.25)];
      const [sD, sA] = pad(Math.min(...xs), Math.max(...xs), 0.1), [kD, kA] = pad(Math.min(...ks), Math.max(...ks), 1);
      compromisso.teorico = { sDe: r2(sD), sAte: r2(sA), kDe: r1(kD), kAte: r1(kA) };
    }
    trechos.push({
      i: tf.i, nome: tf.nome, ateNome: prox ? prox.nome : 'CHEGADA', teorico,
      janela: { iniM: r1(iniM), fimProxM: prox ? r1(fimProxM) : null, retaM: retaM != null ? Math.round(retaM) : null },
      peso: peso != null ? r4(peso) : null, pesoRel: null, prioridade: null,
      melhor: melhor ? { volta: melhor.volta, pisouM: melhor.pisouM, totalS: melhor.totalS, kmhSaida: melhor.kmhSaida, curvaS: melhor.curvaS, retaS: melhor.retaS } : null,
      ultima: ultima ? { volta: ultima.volta, totalS: ultima.totalS, deixouS } : null,
      faixa: tendencia.faixa || faixaObs, tendencia, compromisso, mapa, cinco, ultimas, validas: ok.length,
      passagens: passagens.map(({ _j, ...p }) => p),
      tendenciaVoltas: ok.slice().sort((a, b) => a.volta - b.volta).map(p => ({ volta: p.volta, totalS: p.totalS, deltaS: p.deltaS })),
    });
  }
  // prioridade: peso da saída comparado com a MEDIANA das curvas desta pista, folga ±PRIORIDADE_FOLGA
  const comPeso = trechos.filter(t => t.peso != null).sort((a, b) => a.peso - b.peso);
  const med = comPeso.length ? (comPeso.length % 2 ? comPeso[(comPeso.length - 1) / 2].peso
    : (comPeso[comPeso.length / 2 - 1].peso + comPeso[comPeso.length / 2].peso) / 2) : null;
  for (const t of comPeso) {
    t.prioridade = comPeso.length < 3 ? 'equilibrio' : t.peso >= med * (1 + PRIORIDADE_FOLGA) ? 'saida'
      : t.peso <= med * (1 - PRIORIDADE_FOLGA) ? 'tempo' : 'equilibrio';
    t.pesoRel = r2(t.peso / med);
  }
  for (const t of trechos) t.veredito = vereditoDoTrecho(t);
  const somados = trechos.filter(t => t.ultima && t.ultima.deixouS != null);
  const resumo = {
    deixouS: somados.length ? r2(somados.reduce((s, t) => s + t.ultima.deixouS, 0)) : null,
    ultimaVolta: somados.length ? Math.max(...somados.map(t => t.ultima.volta)) : null,
    pesoMediano: med != null ? r4(med) : null,
    maiorPeso: comPeso.length ? { nome: comPeso[comPeso.length - 1].nome, peso: comPeso[comPeso.length - 1].peso } : null,
    menorPeso: comPeso.length ? { nome: comPeso[0].nome, peso: comPeso[0].peso } : null,
  };
  // ranking da rolagem (painel no mapa, 10/11): a conta mora na Frenagem (rankingRolagem); aqui só entra no pacote
  return { ok: trechos.length > 0, motivo: trechos.length ? null : 'nenhuma curva medida', minimo: MIN_TENDENCIA, igualS: IGUAL_S, trechos, resumo,
    rolagem: rankingRolagem(frenagem) };
}

/**
 * IDEAL TEÓRICO da curva (10/11): o melhor de cada pedaço entre as passagens válidas medidas, cada um com a volta de origem.
 * `ok` = passagens válidas com custo (já com deltaS/empate); `peso` = s por km/h de saída (null = sem reta medida).
 * → { pisada {volta, m, kmh}, entrada {volta, kmh}, freio {volta, s}, g {volta, g}, curva {volta, s}, saida {volta, kmh},
 *     ganhoCurvaS, ganhoSaidaS, deltaS (ESTIMATIVA: custo do teórico − custo da melhor, ≤ 0), voltas: [voltas que entraram] }
 */
export function teoricoDoTrecho(ok, melhor, peso) {
  if (!melhor || !ok || !ok.length) return null;
  const maior = (arr, f) => arr.reduce((a, p) => (f(p) == null ? a : a == null || f(p) > f(a) ? p : a), null);
  const menor = (arr, f) => arr.reduce((a, p) => (f(p) == null ? a : a == null || f(p) < f(a) ? p : a), null);
  const freou = ok.filter(p => p.freou && p.pisouM != null);
  const naMelhor = freou.filter(p => p.deltaS != null && p.deltaS <= IGUAL_S + 1e-9);
  const pPis = maior(naMelhor, p => p.pisouM), pEnt = maior(ok, p => p.kmhEntrada), pFre = menor(freou, p => p.freioS);
  const pG = menor(freou, p => p.picoG), pCur = menor(ok, p => p.curvaS), pSai = maior(ok, p => p.kmhSaida);
  const ganhoCurvaS = pCur && melhor.curvaS != null ? Math.max(0, melhor.curvaS - pCur.curvaS) : 0;
  const ganhoSaidaS = pSai && peso && melhor.kmhSaida != null ? Math.max(0, peso * (pSai.kmhSaida - melhor.kmhSaida)) : 0;
  const pecas = [pPis, pEnt, pFre, pG, pCur, pSai].filter(Boolean);
  return {
    pisada: pPis ? { volta: pPis.volta, m: pPis.pisouM, kmh: pPis.pisouKmh } : null,
    entrada: pEnt ? { volta: pEnt.volta, kmh: r1(pEnt.kmhEntrada) } : null,
    freio: pFre ? { volta: pFre.volta, s: r2(pFre.freioS) } : null,
    g: pG ? { volta: pG.volta, g: r2(pG.picoG) } : null,
    curva: pCur ? { volta: pCur.volta, s: r3(pCur.curvaS) } : null,
    saida: pSai ? { volta: pSai.volta, kmh: r1(pSai.kmhSaida) } : null,
    ganhoCurvaS: r3(ganhoCurvaS), ganhoSaidaS: r3(ganhoSaidaS), deltaS: r3(-(ganhoCurvaS + ganhoSaidaS)),
    voltas: [...new Set(pecas.map(p => p.volta))].sort((a, b) => a - b),
  };
}

const fmt = (v, casas) => (Math.round(v * 10 ** casas) / 10 ** casas).toFixed(casas).replace('.', ',');

/** frase do trecho (o selo de prioridade e o peso da saída vão à parte na tela) */
function vereditoDoTrecho(t) {
  const ok = t.passagens.filter(p => p.valida && p.totalS != null);
  if (!ok.length) return 'Sem volta válida medida neste trecho.';
  if (t.tendencia.vale && t.tendencia.idealM != null) {
    const f = t.tendencia.faixa;
    return t.tendencia.forma === 'mais-tarde' ? 'Ainda ganha freando mais tarde: o menor custo está nas pisadas mais tardias (' + fmt(f.deM, 0) + ' a ' + fmt(f.ateM, 0) + ' m).'
      : t.tendencia.forma === 'mais-cedo' ? 'Freando mais cedo custou menos: faixa ' + fmt(f.deM, 0) + ' a ' + fmt(f.ateM, 0) + ' m.'
      : 'Ponto ideal ' + fmt(t.tendencia.idealM, 0) + ' m da entrada (faixa ' + fmt(f.deM, 0) + ' a ' + fmt(f.ateM, 0) + ' m).';
  }
  const m = t.melhor;
  const emp = ok.filter(p => p.empate).map(p => 'V' + p.volta);
  return (m && m.pisouM != null ? 'Menor custo: V' + m.volta + ' freando a ' + fmt(m.pisouM, 1) + ' m da entrada' : 'Menor custo: V' + (m ? m.volta : '?'))
    + (emp.length ? ' (empate com ' + emp.join(', ') + ')' : '') + '. Observação, não regra: faltam ' + t.tendencia.faltam + ' voltas.';
}

export default { analisarPontoIdeal, teoricoDoTrecho, IGUAL_S, MIN_TENDENCIA, PONTOS_DA_PARABOLA, PRIORIDADE_FOLGA, MELHORES_NA_TELA };
