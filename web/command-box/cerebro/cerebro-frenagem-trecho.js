// ============================================================================
// cerebro-frenagem-trecho.js — VISÃO FRENAGEM refeita do zero (Flávio, 09/11/2026 ~18h, ditado:
// «monte uma comissão de consultores ultra especialistas em pilotagem de carros turismo, especializados na disciplina do
// freio [...] comece do zero [...] quero analisar por trecho o ponto de frenagem comparado com a melhor velocidade de saída
// e o tempo de passagem naquele trecho [...] graficamente para cada trecho, num gráfico grande, detalhado, como foi o perfil
// da frenagem, em que ponto foi freado [...] um indicador de intensidade e duração associando com a velocidade e a rolagem
// apontada pelo GPS»).
//
// Módulo PURO: entra o PacoteVolta (cerebro-pagina-volta.js: montarPaginaVolta ou criarPaginaAoVivo), sai o
// PacoteFrenagem que a TV do navegador e o app da Apple TV só DESENHAM. Não refaz corte de volta nem de trecho e não
// inventa outra régua de freada: pisou / pico / soltou / mínima / retomada são a MESMA conta da TV (medirFrenagem e
// recorte de cerebro-tv-blocos-gps.js); o tempo e os km/h de cada trecho vêm de v.trechos (a peça da TV já mediu).
// O que este módulo acrescenta (método da comissão de frenagem, 09/11):
//   - DURAÇÃO da freada em segundos e metros (pisou → soltou);
//   - INTENSIDADE = G médio da freada (pisou → soltou) e quanto do pico ele sustentou (G médio ÷ pico);
//   - ATAQUE = segundos da pisada até chegar a 90% do pico (pisada firme × pisada que «vai apertando»);
//   - ROLAGEM = o carro rolando sem freio e sem acelerar: do soltou até a retomada (> +0,08 G), em s, m e km/h perdidos;
//   - os dois DESFECHOS do trecho: a volta de MELHOR SAÍDA (maior km/h de saída) e a de MELHOR TEMPO de passagem
//     (menor tempo no trecho) — podem ser voltas diferentes; cada passagem diz a diferença para as duas;
//   - TENDÊNCIA ponto de freada × saída e × tempo só com passagens suficientes (MIN_TENDENCIA); abaixo disso, a tela
//     diz que ainda não dá para concluir (sem número de exemplo, regra de honestidade da casa).
// Velocidade × distância e G × distância densas (um ponto a cada PASSO_SERIE_M) para o gráfico grande.
// Metros = da LINHA DE ENTRADA do trecho (negativo = antes), a mesma régua da pista única (regra 07/11).
// ============================================================================

import { recorte, medirFrenagem, ANTES_DA_ENTRADA_M, FREOU_NO_PONTO_M, RETOMADA_G } from './cerebro-tv-blocos-gps.js';
import { FREIO_G, SOLTOU_G } from './freadas-mapa.js';

export const PASSO_SERIE_M = 2;           // um ponto da série a cada 2 m (RaceBox 25/s ≈ 1,2 m entre leituras a 110 km/h)
export const ANTES_DO_PISOU_M = 40;       // o gráfico começa 40 m antes da pisada mais cedo do trecho
export const DEPOIS_DA_SAIDA_M = 10;      // e termina 10 m depois da saída
export const ATAQUE_FRAC = 0.9;           // ataque = da pisada até 90% do pico
export const MIN_TENDENCIA = 4;           // passagens válidas que freiam para mostrar tendência (com 3 a reta sempre «encaixa»)
export const ROLAGEM_LONGA_S = 0.5;       // rolando mais que isso entre soltar e acelerar = tempo parado na curva (comissão)
export const G0 = 9.80665;
export { FREIO_G, SOLTOU_G, RETOMADA_G, FREOU_NO_PONTO_M };

const r1 = (x) => Math.round(x * 10) / 10;
const r2 = (x) => Math.round(x * 100) / 100;
const r3 = (x) => Math.round(x * 1000) / 1000;
const num = (v) => (typeof v === 'number' && Number.isFinite(v) ? v : null);

/** valor de `campo` interpolado na distância m (m da linha de entrada) — null fora dos pontos. */
function emM(pts, dEnt, m, campo) {
  if (m == null) return null;
  const d = dEnt + m;
  for (let i = 0; i < pts.length - 1; i++) {
    const a = pts[i], b = pts[i + 1];
    if (a.d <= d && b.d >= d && a[campo] != null && b[campo] != null) {
      const f = b.d > a.d ? (d - a.d) / (b.d - a.d) : 0;
      return a[campo] + (b[campo] - a[campo]) * f;
    }
  }
  return null;
}

/** Série densa (um ponto a cada PASSO_SERIE_M) de km/h e G longitudinal, de deM a ateM (m da linha de entrada). */
function serieDensa(pts, dEnt, deM, ateM) {
  const out = [];
  let j = 0;
  for (let m = Math.ceil(deM / PASSO_SERIE_M) * PASSO_SERIE_M; m <= ateM + 1e-9; m += PASSO_SERIE_M) {
    const d = dEnt + m;
    while (j < pts.length - 2 && pts[j + 1].d < d) j++;
    const a = pts[j], b = pts[j + 1];
    if (!a || !b || d < a.d - 0.5 || d > b.d + 0.5) continue;      // fora da passagem: não inventa ponto
    const f = b.d > a.d ? Math.min(1, Math.max(0, (d - a.d) / (b.d - a.d))) : 0;
    const kmh = a.kmh != null && b.kmh != null ? r1(a.kmh + (b.kmh - a.kmh) * f) : null;
    const g = a.gl != null && b.gl != null ? r2(a.gl + (b.gl - a.gl) * f) : null;
    out.push({ m, kmh, g });
  }
  return out;
}

/** Uma passagem da volta v pelo trecho tr (índice i na lista). */
function medirPassagem(v, tr, i) {
  const tv = Array.isArray(v.trechos) ? v.trechos[i] : null;
  const base = { volta: v.n, valida: !v.descarte && Number.isFinite(v.tempoS),
    tempoS: num(tv && tv.tempoS), kmhEntrada: num(tv && tv.kmhEntrada), kmhMin: num(tv && tv.kmhMin), kmhSaida: num(tv && tv.kmhSaida) };
  const rc = v.perfil ? recorte(v.perfil, tr.de, tr.ate, ANTES_DA_ENTRADA_M) : null;
  if (!rc) return { ...base, ok: false, motivo: 'volta sem pontos neste trecho', rc: null };
  const saidaM = r1(rc.pts[rc.pts.length - 1].d - rc.dEnt);
  const f = medirFrenagem(rc.pts, rc.dEnt);
  if (!f.ok) return { ...base, ok: false, motivo: f.motivo, rc, saidaM };
  const comG = rc.pts.filter(q => q.gl != null);
  const t = (m) => emM(comG, rc.dEnt, m, 't');
  const kmh = (m) => { const k = emM(comG, rc.dEnt, m, 'kmh'); return k == null ? null : r1(k); };
  const minima = { m: f.minimaM, kmh: num(f.kmhMin) };
  const retomada = f.retomadaM == null ? null : { m: f.retomadaM, kmh: kmh(f.retomadaM) };
  if (!f.freou) {
    return { ...base, ok: true, freou: false, rc, saidaM, pisou: null, pico: null, soltou: null, minima, retomada,
      duracaoS: null, duracaoM: null, intensidadeG: null, sustentou: null, ataqueS: null, perdeuKmh: null,
      rolagemS: null, rolagemM: null, rolagemKmh: null, trail: false };
  }
  const pisouM = f.inicioFreadaM, soltouM = f.soltouM != null ? f.soltouM : f.minimaM;
  const naFreada = comG.filter(q => q.d - rc.dEnt >= pisouM - 0.05 && q.d - rc.dEnt <= soltouM + 0.05);
  const picoQ = naFreada.reduce((a, q) => (a == null || q.gl < a.gl ? q : a), null);
  const intensidadeG = naFreada.length ? r2(naFreada.reduce((s, q) => s + q.gl, 0) / naFreada.length) : null;
  const picoG = picoQ ? r2(picoQ.gl) : num(f.picoFreioG);
  // ataque: da pisada até o 1º ponto que chega a 90% do pico
  const alvo = picoG != null ? picoG * ATAQUE_FRAC : null;
  const qAtaque = alvo != null ? naFreada.find(q => q.gl <= alvo) : null;
  const tPisou = t(pisouM), tSoltou = t(soltouM);
  const duracaoS = tPisou != null && tSoltou != null ? r2(tSoltou - tPisou) : null;
  const pisouKmh = kmh(pisouM), soltouKmh = kmh(soltouM);
  // rolagem: do soltou até voltar a acelerar (> RETOMADA_G); sem retomada medida no trecho = até a saída
  const fimRolM = retomada ? retomada.m : null;
  const tRet = fimRolM != null ? t(fimRolM) : null;
  const rolagemS = fimRolM != null && tSoltou != null && tRet != null ? r2(Math.max(0, tRet - tSoltou)) : null;
  const rolagemM = fimRolM != null ? r1(Math.max(0, fimRolM - soltouM)) : null;
  const rolagemKmh = fimRolM != null && soltouKmh != null && retomada.kmh != null ? r1(soltouKmh - Math.min(soltouKmh, minima.kmh ?? soltouKmh)) : null;
  return { ...base, ok: true, freou: true, rc, saidaM,
    pisou: { m: pisouM, kmh: pisouKmh }, pico: picoQ ? { m: r1(picoQ.d - rc.dEnt), g: picoG } : null,
    soltou: { m: soltouM, kmh: soltouKmh }, minima, retomada,
    duracaoS, duracaoM: r1(soltouM - pisouM), intensidadeG, picoG,
    sustentou: intensidadeG != null && picoG ? r2(intensidadeG / picoG) : null,
    ataqueS: qAtaque && tPisou != null ? r2(Math.max(0, qAtaque.t - tPisou)) : null,
    perdeuKmh: pisouKmh != null && soltouKmh != null ? r1(pisouKmh - soltouKmh) : null,
    rolagemS, rolagemM, rolagemKmh, trail: !!f.trail };
}

/** Reta de mínimos quadrados y = a + b·x; r = correlação. null com menos de 2 pontos ou x sem variação. */
function reta(xs, ys) {
  const n = xs.length;
  if (n < 2) return null;
  const mx = xs.reduce((s, x) => s + x, 0) / n, my = ys.reduce((s, y) => s + y, 0) / n;
  let sxx = 0, sxy = 0, syy = 0;
  for (let k = 0; k < n; k++) { sxx += (xs[k] - mx) ** 2; sxy += (xs[k] - mx) * (ys[k] - my); syy += (ys[k] - my) ** 2; }
  if (sxx < 1e-9) return null;
  const b = sxy / sxx;
  return { a: my - b * mx, b, r: syy > 1e-12 ? sxy / Math.sqrt(sxx * syy) : 0 };
}

/**
 * PacoteVolta → PacoteFrenagem.
 * @returns {{ ok, motivo, temG, ref, voltas[], trechos[] }}
 *   trechos[]: { i, nome, de, ate, eixo {deM, ateM, kmhMin, kmhMax, gMin, gMax}, melhorSaida {volta, kmh},
 *     melhorTempo {volta, s}, mesmaVolta, passagens[], series[{volta, pts[{m, kmh, g}]}], tendencia }
 */
export function analisarFrenagemPorTrecho(pacote) {
  const voltasIn = pacote && Array.isArray(pacote.voltas) ? pacote.voltas : [];
  const lista = pacote && pacote.trechos && Array.isArray(pacote.trechos.lista) ? pacote.trechos.lista : [];
  const temG = !!(pacote && pacote.sessao && pacote.sessao.temG);
  const validas = voltasIn.filter(v => !v.descarte && Number.isFinite(v.tempoS));
  const ref = validas.reduce((a, v) => (a == null || v.tempoS < a.tempoS ? v : a), null);
  const voltas = voltasIn.map(v => ({ n: v.n, tempoS: num(v.tempoS), valida: !v.descarte && Number.isFinite(v.tempoS),
    descarte: v.descarte || null, deltaMelhorS: ref && Number.isFinite(v.tempoS) ? r3(v.tempoS - ref.tempoS) : null }));
  const vazio = (motivo) => ({ ok: false, motivo, temG, ref: ref ? { n: ref.n, tempoS: ref.tempoS } : null, voltas, trechos: [] });
  if (!voltasIn.length) return vazio('nenhuma volta fechada');
  if (!lista.some(t => t.tipo === 'curva')) return vazio('pista sem curvas cadastradas (trechos da metodologia)');

  const trechos = [];
  lista.forEach((tr, i) => {
    if (tr.tipo !== 'curva') return;
    const medidas = voltasIn.map(v => medirPassagem(v, tr, i));
    // desfechos do trecho: só passagens de volta VÁLIDA (volta de descarte não vira «melhor»)
    const comSaida = medidas.filter(p => p.valida && p.kmhSaida != null);
    const comTempo = medidas.filter(p => p.valida && p.tempoS != null);
    const mSaida = comSaida.reduce((a, p) => (a == null || p.kmhSaida > a.kmhSaida ? p : a), null);
    const mTempo = comTempo.reduce((a, p) => (a == null || p.tempoS < a.tempoS ? p : a), null);
    const pSaida = mSaida && mSaida.freou ? mSaida : null, pTempo = mTempo && mTempo.freou ? mTempo : null;
    // eixo do gráfico: 40 m antes da pisada mais cedo até 10 m depois da saída
    const pisadas = medidas.filter(p => p.freou).map(p => p.pisou.m);
    const deM = Math.max(-ANTES_DA_ENTRADA_M, Math.floor(((pisadas.length ? Math.min(...pisadas) : -60) - ANTES_DO_PISOU_M) / 10) * 10);
    const saidas = medidas.filter(p => p.saidaM != null).map(p => p.saidaM);
    const ateM = Math.ceil(((saidas.length ? Math.max(...saidas) : 150) + DEPOIS_DA_SAIDA_M) / 10) * 10;
    const series = [];
    let kmhMin = Infinity, kmhMax = -Infinity, gMin = Infinity, gMax = -Infinity;
    for (const p of medidas) {
      if (!p.rc) continue;
      const pts = serieDensa(p.rc.pts, p.rc.dEnt, deM, ateM);
      for (const q of pts) {
        if (q.kmh != null) { kmhMin = Math.min(kmhMin, q.kmh); kmhMax = Math.max(kmhMax, q.kmh); }
        if (q.g != null) { gMin = Math.min(gMin, q.g); gMax = Math.max(gMax, q.g); }
      }
      series.push({ volta: p.volta, pts });
    }
    const passagens = medidas.map(({ rc, ...p }) => ({
      ...p,
      vsSaida: pSaida && p.freou ? { pisouM: r1(p.pisou.m - pSaida.pisou.m), kmhSaida: p.kmhSaida != null ? r1(p.kmhSaida - pSaida.kmhSaida) : null,
        intensidadeG: p.intensidadeG != null && pSaida.intensidadeG != null ? r2(p.intensidadeG - pSaida.intensidadeG) : null,
        duracaoS: p.duracaoS != null && pSaida.duracaoS != null ? r2(p.duracaoS - pSaida.duracaoS) : null } : null,
      vsTempo: pTempo && p.freou ? { pisouM: r1(p.pisou.m - pTempo.pisou.m), tempoS: p.tempoS != null ? r3(p.tempoS - pTempo.tempoS) : null,
        intensidadeG: p.intensidadeG != null && pTempo.intensidadeG != null ? r2(p.intensidadeG - pTempo.intensidadeG) : null,
        duracaoS: p.duracaoS != null && pTempo.duracaoS != null ? r2(p.duracaoS - pTempo.duracaoS) : null } : null,
      rolagemLonga: p.rolagemS != null && p.rolagemS > ROLAGEM_LONGA_S,
    }));
    // tendência: ponto de freada × saída e × tempo, só passagens válidas que frearam
    const amostra = passagens.filter(p => p.valida && p.freou && p.kmhSaida != null && p.tempoS != null);
    const xs = amostra.map(p => p.pisou.m);
    const rs = reta(xs, amostra.map(p => p.kmhSaida)), rt = reta(xs, amostra.map(p => p.tempoS));
    const tendencia = {
      n: amostra.length, minimo: MIN_TENDENCIA, vale: amostra.length >= MIN_TENDENCIA,
      // por 10 m mais TARDE (+10 m na pisada): quanto muda a saída (km/h) e o tempo (s)
      saidaPor10m: amostra.length >= MIN_TENDENCIA && rs ? r1(rs.b * 10) : null, rSaida: amostra.length >= MIN_TENDENCIA && rs ? r2(rs.r) : null,
      tempoPor10m: amostra.length >= MIN_TENDENCIA && rt ? r3(rt.b * 10) : null, rTempo: amostra.length >= MIN_TENDENCIA && rt ? r2(rt.r) : null,
    };
    trechos.push({ i, nome: tr.nome, de: tr.de, ate: tr.ate,
      eixo: { deM, ateM, kmhMin: Number.isFinite(kmhMin) ? kmhMin : null, kmhMax: Number.isFinite(kmhMax) ? kmhMax : null,
        gMin: Number.isFinite(gMin) ? gMin : null, gMax: Number.isFinite(gMax) ? gMax : null },
      melhorSaida: mSaida ? { volta: mSaida.volta, kmh: mSaida.kmhSaida, freou: !!mSaida.freou } : null,
      melhorTempo: mTempo ? { volta: mTempo.volta, s: mTempo.tempoS, freou: !!mTempo.freou } : null,
      mesmaVolta: !!(mSaida && mTempo && mSaida.volta === mTempo.volta),
      passagens, series, tendencia });
  });
  return { ok: true, motivo: null, temG, ref: ref ? { n: ref.n, tempoS: ref.tempoS } : null, voltas, trechos };
}

export default { analisarFrenagemPorTrecho };
