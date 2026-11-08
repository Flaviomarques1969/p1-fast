// ============================================================================
// LADO DO G LATERAL, CONFERIDO PELO GPS — pedido do Flávio em 08/11/2026 olhando a TV do box:
// «me parece que a força G no TV box está com a esquerda e a direita invertida».
//
// Casa ÚNICA desta conta (docs/CONTRATO_DADOS.md §2). Módulo PURO: posição, km/h e o gLat publicado entram; o
// gLat no lado do contrato sai. Convenção do contrato: gLat POSITIVO = curva à DIREITA (o carro acelera para a
// direita), a mesma da prova dos eixos de 27/10 (.claude-exec/analise-gps-20261027/eixos.txt, gLat = −gy).
//
// Por que existe: o notebook (AceleracaoCarro.cs) tem o sinal dos eixos FIXO, provado com o RaceBox de pé em 27/10
// (gz parado +1,01). Em 31/10 o aparelho foi montado de cabeça para baixo (gz parado −0,86): gy e gz viraram, gx não.
// Medido nas 3 sessões de 31/10 (sessao_dumps): gLat publicado × curva pelo GPS = −0,99 (lado trocado em toda curva
// forte: 5.907 leituras à direita com gLat < 0, nenhuma > 0); gLong × variação da velocidade = +0,92 a +0,95 (certo).
// Resultado na TV: curva à direita aparecia à esquerda na nuvem de força G.
//
// Como: o cérebro APRENDE o lado nas curvas, como já aprende o sinal do giro (traseira-giro.js). Curva medida pelo
// GPS = velocidade × giro do rumo (rumo pela posição, dois trechos de JANELA_MS) contra o gLat do ponto do meio.
// Concordância ≥ CONCORDANCIA_MIN depois de APRENDER_MIN leituras de curva firme = sinal decidido (+1 veio certo,
// −1 veio trocado). Idempotente: quando o notebook publicar o lado certo, o aprendido é +1 e nada muda. Antes de
// aprender (primeiros segundos da 1ª curva firme da sessão) passa como veio — sem dado não se inventa lado.
// NÃO recalcula G a partir de gx/gy/gz: só decide o LADO de um número que o notebook já calculou.
// ============================================================================

import { M_POR_GRAU_LAT, mPorGrauLng } from '../../../src/domain/geo.js';
import { kmhParaMs } from '../../../src/domain/velocidade.js';

export const KMH_MIN = 30;              // abaixo disso o rumo pela posição treme
export const LAT_GPS_MIN = 0.25;        // G lateral pelo GPS que conta como curva firme
// 08/11 (triagem do smoke gps-tv): o SENSOR também tem de mostrar força lateral — leitura quase zero numa curva firme não
// diz de que lado o aparelho está e, somada no começo da sessão, decidia o lado errado por alguns segundos
export const G_SENSOR_MIN = 0.15;
export const APRENDER_MIN = 25;         // leituras de curva firme (~1 s a 25 Hz) antes de decidir
export const CONCORDANCIA_MIN = 0.6;    // |Σ gLat×curva| ÷ Σ |gLat×curva| — 1 = sempre do mesmo lado
export const JANELA_MS = 480;           // cada um dos dois trechos que dão o rumo (a prova de 27/10 usou ±0,48 s)
const FOLGA_MS = 120;                   // buraco maior que isso perto das pontas = não mede
const PASSO_MIN_M = 3;                  // trecho mais curto que isso não dá rumo
const G_MS2 = 9.80665;

/**
 * Em fluxo, na ordem do tempo: `ler({ t, lat, lng, kmh, gLat, zeroOk })` a cada ponto aceito; `corrigir(gLat)` devolve
 * o gLat no lado do contrato; `sinal()` = +1 (veio certo), −1 (veio trocado) ou 0 (ainda não aprendeu); `estado()` para
 * o pacote (diagnóstico honesto: quantas leituras e a concordância).
 */
export function criarLadoDoG() {
  const hist = [];                       // { t, e, n, kmh, gLat } — e/n em metros a partir do 1º ponto
  let lat0 = null, lng0 = null, mLng = null;
  let soma = 0, somaAbs = 0, leituras = 0;

  const concordancia = () => (somaAbs > 0 ? Math.abs(soma) / somaAbs : 0);
  const sinal = () => (leituras >= APRENDER_MIN && concordancia() >= CONCORDANCIA_MIN ? Math.sign(soma) : 0);

  /** Ponto do histórico mais perto do instante alvo, ou null se o mais perto estiver longe demais. */
  function perto(alvo) {
    let m = null, dm = Infinity;
    for (let i = hist.length - 1; i >= 0; i--) {
      const d = Math.abs(hist[i].t - alvo);
      if (d < dm) { dm = d; m = hist[i]; } else if (hist[i].t < alvo) break;
    }
    return dm <= FOLGA_MS ? m : null;
  }

  function ler({ t, lat, lng, kmh, gLat, zeroOk }) {
    if (typeof t !== 'number' || !Number.isFinite(t) || typeof lat !== 'number' || typeof lng !== 'number') return;
    if (lat0 == null) { lat0 = lat; lng0 = lng; mLng = mPorGrauLng(lat); }
    const g = zeroOk === true && typeof gLat === 'number' && Number.isFinite(gLat) ? gLat : null;
    hist.push({ t, e: (lng - lng0) * mLng, n: (lat - lat0) * M_POR_GRAU_LAT, kmh: typeof kmh === 'number' ? kmh : null, gLat: g });
    while (hist.length && hist[0].t < t - 2 * JANELA_MS - 2 * FOLGA_MS) hist.shift();
    const c = hist[hist.length - 1], m = perto(t - JANELA_MS), a = perto(t - 2 * JANELA_MS);
    if (!m || !a || m === c || a === m || m.gLat == null || m.kmh == null || m.kmh < KMH_MIN) return;
    const e1 = m.e - a.e, n1 = m.n - a.n, e2 = c.e - m.e, n2 = c.n - m.n;
    if (Math.hypot(e1, n1) < PASSO_MIN_M || Math.hypot(e2, n2) < PASSO_MIN_M) return;
    // leste-norte é destro (z para cima): produto vetorial positivo = virou à ESQUERDA → o giro à direita é o oposto
    const giroDir = -Math.atan2(e1 * n2 - n1 * e2, e1 * e2 + n1 * n2);
    const dtS = (c.t - a.t) / 2000;
    if (!(dtS > 0)) return;
    const latGps = kmhParaMs(m.kmh) * (giroDir / dtS) / G_MS2;   // + = curva à direita
    if (Math.abs(latGps) < LAT_GPS_MIN || Math.abs(m.gLat) < G_SENSOR_MIN) return;
    soma += m.gLat * latGps; somaAbs += Math.abs(m.gLat * latGps); leituras++;
  }

  /** gLat no lado do contrato (+ = curva à direita). Sem lado aprendido, passa como veio. */
  function corrigir(gLat) {
    if (typeof gLat !== 'number') return gLat;
    return sinal() < 0 ? -gLat : gLat;
  }

  function estado() {
    const s = sinal();
    return { sinal: s, invertido: s < 0, leituras, concordancia: Math.round(concordancia() * 1000) / 1000 };
  }

  return { ler, corrigir, sinal, estado };
}
