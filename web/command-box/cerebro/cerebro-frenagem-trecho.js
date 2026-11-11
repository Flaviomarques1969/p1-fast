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
//   - DURAÇÃO da freada em segundos e metros (pisou → soltou), separada em PRESSÃO e TRAIL;
//   - INTENSIDADE = G médio da fase de PRESSÃO (da pisada até o G subir acima de 70% do pico: o trail não dilui) e
//     QUADRATURA = esse G médio ÷ pico (≥ 0,75 firme e sustentada; < 0,60 hesitante);
//   - ATAQUE = segundos da pisada até 80% do pico (≤ 0,25 s bom; > 0,40 s pisada tímida);
//   - INÍCIO DA AÇÃO = voltando da pisada até o último cruzamento de −0,12 G (marcador de apoio; o oficial é a pisada);
//   - ROLAGEM = o carro rolando sem freio e sem acelerar: do soltou até a retomada (> +0,08 G), em s e m
//     (≤ 0,30 s troca de pedal normal; 0,30–0,60 s atenção; > 0,60 s ou > 15 m perda).
//     ROLAGEM PONDERADA PELA FORÇA LATERAL (Flávio 11/11 ~10h45: «a rolagem [...] é feita de propósito por conta do
//     deslocamento lateral do carro [...] ao invés de usar o freio, ele deixa a rolagem para apontar o carro», curva do
//     Placar): o pneu tem uma aderência só, para frear OU virar. Cada instante rolando pesa pelo quanto do pneu está
//     LIVRE: uso = G total (√(longitudinal² + lateral²), mediana de 5 leituras) ÷ a maior G total que o carro fez
//     naquela curva na sessão (passagens válidas). peso = 1 − uso ÷ USO_DO_PNEU_CHEIO (0,85), entre 0 e 1: pneu a
//     85% ou mais = o carro está apontando na força lateral, rolagem de propósito, custo zero; pneu folgado (reta, sem
//     força lateral) = rolagem morta, custo cheio; no meio, proporcional. A rolagem que CUSTA (s e m) é a soma
//     ponderada; o resto é «apontando» (rolagemApontandoS). Medido em 31/10: toda rolagem das 21 passagens tinha
//     |G lateral| ≥ 0,5 G (média 0,7–1,1 G). Antes valia o corte seco «≥ 85% do maior G lateral» (o resto contava
//     cheio, inclusive a entrada da curva com o carro já de lado) — versão anterior no git deste arquivo;
//   - TEMPO DO TRECHO POR FASE (chegando, pressão, trail, rolagem, acelerando) — onde o tempo foi gasto;
//   - os dois DESFECHOS do trecho: a volta de MELHOR SAÍDA (maior km/h de saída) e a de MELHOR TEMPO de passagem
//     (menor tempo no trecho) — podem ser voltas diferentes; cada passagem diz a diferença para as duas;
//     A melhor saída só vale se o tempo do trecho dela ficar dentro de +3% do melhor tempo (senão foi comprada com
//     entrada lenta e vai com aviso). Diferença dentro do ruído (±0,5 km/h, ±0,04 s) = «igual»; na PISADA a régua é a
//     única da casa, FREOU_NO_PONTO_M = 5 m (erro 10, 07/11): o pacote leva foraDoPonto pronto e a tela só pinta.
//   - TENDÊNCIA ponto de freada × saída e × tempo só com MIN_TENDENCIA passagens válidas; abaixo disso a tela diz
//     «observação, não tendência» (sem número de exemplo, regra de honestidade da casa).
// LEITURA DOS 2 GRÁFICOS DE PONTO DE FRENAGEM (painel p1fast-frenagem-graficos-2105, Flávio 09/11 21h, ordem dele):
//   1 VEREDITO do trecho numa frase (abaixo de MIN_TENDENCIA = «observação, não regra»); 2 FAIXA-ALVO = pisada da melhor
//   saída e do melhor tempo ± FREOU_NO_PONTO_M (régua única); 3 COMPARAÇÃO pronta de cada volta com a referência
//   («V2 × V3: freou 13 m antes · −2,0 km/h · +0,28 s»); 4 FORÇA da pisada 0–1 (|intensidade| ÷ 0,8 G, a mesma escala da
//   barra de fases) e a PIOR ROLAGEM do trecho (só quando passa da troca de pedal normal); 5 «faltam N voltas» e a FAIXA DE
//   CONFIANÇA (95%) da reta quando há tendência; 7 a ÚLTIMA volta do trecho (a bolinha nova ao vivo).
// LINHA DO TEMPO DA FREADA (Flávio 11/11 11h2x, «sim» à proposta): cada passagem que freou leva `tempo` — a força de
//   freada em DÉCIMOS DE SEGUNDO (f = −média das leituras cruas de G longitudinal daquele décimo; décimo sem leitura = null)
//   de TEMPO_ANTES_S antes do «tirou o pé» até TEMPO_DEPOIS_S depois do «soltou», e os marcos em segundos contados do
//   «tirou o pé» (e o metro de cada um): TIROU O PÉ (INFERIDO: o carro não grava pedal — voltando do toque, o último
//   instante com o G filtrado ainda ≥ TIROU_PE_G, até TIROU_PE_MAX_S para trás) · TOQUE (o início da ação, −0,12 G) ·
//   PISOU (−0,25 G, a régua da casa) · PICO · SOLTOU. A tela alinha melhor e feita no «tirou o pé».
// FORMA = MEDIANA DE 5 LEITURAS (0,2 s), 11/11: a série densa leva também `gf` (a mesma mediana do pico, sobre as leituras
//   no tempo), que substitui a média de 12 m da Curva inteira (a média achatava o pico e borrava a pisada).
// ROLAGEM PERDENDO VELOCIDADE (11/11, mesma proposta): rolando, o carro apontando na força lateral perde velocidade —
//   PERDA = (km/h no soltou − km/h na retomada) ÷ tempo rolando, em G. Base = a menor perda das passagens válidas da curva.
//   Passou da base mais PERDENDO_FOLGA_G, a parte «apontando» volta a custar, cheia a partir de +PERDENDO_FOLGA_G +
//   PERDENDO_CHEIO_G (proporcional no meio): o carro não estava só apontando, estava esfregando o pneu (derrapando).
//   Rolagem até ROLAGEM_NORMAL_S não entra (ruído do GPS em 0,3 s passa de 0,05 G). Campo: rolagemPerdendoS e perdaRolG.
// Velocidade × distância e G × distância densas (um ponto a cada PASSO_SERIE_M) para o gráfico grande.
// Metros = da LINHA DE ENTRADA do trecho (negativo = antes), a mesma régua da pista única (regra 07/11).
// ============================================================================

import { recorte, medirFrenagem, ANTES_DA_ENTRADA_M, FREOU_NO_PONTO_M, freouForaDoPonto, RETOMADA_G } from './cerebro-tv-blocos-gps.js';
import { FREIO_G, SOLTOU_G } from './freadas-mapa.js';
import { kmhParaMs } from '../../../src/domain/velocidade.js';   // conversão única km/h → m/s (trava de arquitetura)

export const PASSO_SERIE_M = 2;           // um ponto da série a cada 2 m (RaceBox 25/s ≈ 1,2 m entre leituras a 110 km/h)
export const ANTES_DO_PISOU_M = 40;       // o gráfico começa 40 m antes da pisada mais cedo do trecho
export const DEPOIS_DA_SAIDA_M = 10;      // e termina 10 m depois da saída
export const ATAQUE_FRAC = 0.8;           // ataque = da pisada até 80% do pico (comissão 09/11)
export const ATAQUE_BOM_S = 0.25, ATAQUE_TIMIDO_S = 0.4;
export const PRESSAO_FIM_FRAC = 0.7;      // a fase de pressão acaba quando o G sobe acima de 70% do pico (começa a liberar)
export const QUADRATURA_FIRME = 0.75, QUADRATURA_HESITANTE = 0.6;
export const ACAO_G = -0.12;              // início da ação: último cruzamento deste G antes da pisada
export const MIN_TENDENCIA = 25;          // passagens válidas para virar regra (Flávio 09/11 23h4x: «mude a criação da regra para depois de 25 voltas válidas»; era 8)
export const ROLAGEM_NORMAL_S = 0.3, ROLAGEM_PERDA_S = 0.6, ROLAGEM_PERDA_M = 15;
export const MEIO_DE_CURVA_FRAC = 0.85;   // |G lateral| ≥ 85% do maior do trecho = meio de curva (G no miolo do ideal teórico)
export const USO_DO_PNEU_CHEIO = 0.85;    // rolando com o pneu a ≥ 85% da maior G total da curva = apontando, custo zero (11/11)
export const SAIDA_VALE_FRAC = 0.03;      // melhor saída só vale com o tempo do trecho até +3% do melhor tempo
export const IGUAL_M = FREOU_NO_PONTO_M, IGUAL_KMH = 0.5, IGUAL_S = 0.04;   // ruído: dentro disso = igual (metros = régua única de 5 m)
export const G0 = 9.80665;
export const FORCA_CHEIA_G = 0.8;         // força da pisada 0–1 = |intensidade| ÷ 0,8 G (mesma escala da altura do vermelho nas fases)
export const PONTOS_DA_BANDA = 13;        // faixa de confiança da reta: 13 pontos de ponta a ponta das pisadas
export const FILTRO_LEITURAS = 5;         // mediana de 5 leituras (0,2 s no RaceBox a 25/s): pico, G total e a forma da freada
export const TIROU_PE_G = -0.03;          // «tirou o pé» (inferido): voltando do toque, o último G filtrado ainda ≥ −0,03
export const TIROU_PE_MAX_S = 3;          // e no máximo 3 s antes do toque (sem achar = o próprio toque)
export const DECIMO_S = 0.1, TEMPO_ANTES_S = 0.5, TEMPO_DEPOIS_S = 0.3;   // linha do tempo: décimos, 0,5 s antes do tirou-o-pé, 0,3 s depois do soltou
export const PERDENDO_FOLGA_G = 0.02, PERDENDO_CHEIO_G = 0.05;           // rolagem perdendo velocidade além da base da curva
export { FREIO_G, SOLTOU_G, RETOMADA_G, FREOU_NO_PONTO_M };

const r1 = (x) => Math.round(x * 10) / 10;
const r2 = (x) => Math.round(x * 100) / 100;
const r3 = (x) => Math.round(x * 1000) / 1000;
const num = (v) => (typeof v === 'number' && Number.isFinite(v) ? v : null);

/** mediana móvel de FILTRO_LEITURAS leituras (centrada; nas pontas, as que existem) — o tranco de 1–2 leituras some. */
export function medianaMovel(xs) {
  const h = FILTRO_LEITURAS >> 1;
  return xs.map((_, k) => { const j = xs.slice(Math.max(0, k - h), k + h + 1).sort((a, b) => a - b); return j[Math.floor(j.length / 2)]; });
}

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
  // forma (11/11): mediana de 5 leituras no tempo, só sobre as leituras com o zero do box (as que valem)
  const comZ = pts.filter(q => q.gl != null && q.z === true), fz = medianaMovel(comZ.map(q => q.gl)), gfDe = new Map(comZ.map((q, k) => [q, fz[k]]));
  let j = 0;
  for (let m = Math.ceil(deM / PASSO_SERIE_M) * PASSO_SERIE_M; m <= ateM + 1e-9; m += PASSO_SERIE_M) {
    const d = dEnt + m;
    while (j < pts.length - 2 && pts[j + 1].d < d) j++;
    const a = pts[j], b = pts[j + 1];
    if (!a || !b || d < a.d - 0.5 || d > b.d + 0.5) continue;      // fora da passagem: não inventa ponto
    const f = b.d > a.d ? Math.min(1, Math.max(0, (d - a.d) / (b.d - a.d))) : 0;
    const kmh = a.kmh != null && b.kmh != null ? r1(a.kmh + (b.kmh - a.kmh) * f) : null;
    // 09/11 (Flávio: «a força G negativa é maior do que a positiva?»): sem o zero do box o G sai deslocado (31/10 13h35: −0,5 G
    // em reta acelerando) — a medida já recusa (medirFrenagem); o gráfico também não desenha G que não vale.
    const g = a.gl != null && b.gl != null && a.z === true && b.z === true ? r2(a.gl + (b.gl - a.gl) * f) : null;
    const gf = gfDe.has(a) && gfDe.has(b) ? r3(gfDe.get(a) + (gfDe.get(b) - gfDe.get(a)) * f) : null;
    out.push({ m, kmh, g, gf });
  }
  return out;
}

/** Uma passagem da volta v pelo trecho tr (índice i na lista). */
/**
 * G NO MIOLO da curva (ideal teórico, painel p1fast-ponto-ideal-teorico-1551 = A, 10/11; ideia do Flávio de 28/10):
 * média do |G lateral| nos pontos da linha de entrada até a saída que estão no MEIO DE CURVA — a MESMA régua da
 * rolagem (|G lateral| ≥ MEIO_DE_CURVA_FRAC do maior do trecho). null = sem G lateral medido.
 */
export function gMioloDaCurva(pts, dEnt, saidaM) {
  const naCurva = pts.filter(q => q.ga != null && q.d - dEnt >= 0 && q.d - dEnt <= saidaM);
  const maior = Math.max(0, ...naCurva.map(q => Math.abs(q.ga)));
  if (!(maior > 0)) return null;
  const miolo = naCurva.filter(q => Math.abs(q.ga) >= maior * MEIO_DE_CURVA_FRAC);
  return r2(miolo.reduce((s, q) => s + Math.abs(q.ga), 0) / miolo.length);
}

/**
 * LINHA DO TEMPO da freada (11/11): { marcos: { tirouPe, toque, pisou, pico, soltou } cada um { s, m } (s contado do
 * «tirou o pé»; o tirouPe leva também o kmh da leitura — o Formato da freada mostra «TIROU O PÉ … a X km/h», 11/11;
 * por enquanto só pelo GPS/RaceBox, depois virá da FT470)
 * «tirou o pé», m da linha de entrada), linha: [{ s, f, m }] um ponto por DECIMO_S (s = começo do décimo, f = −média das
 * leituras cruas daquele décimo, m = metro médio; décimo sem leitura = f null), deS, ateS }. null sem os instantes.
 */
function linhaDoTempo(comG, glF, iPis, acaoM, mDe, tPisou, picoQ, tSoltou, pisouM, soltouM) {
  if (iPis < 0 || tPisou == null || tSoltou == null) return null;
  // toque = o ponto do início da ação (o último acima de −0,12 G antes da pisada); sem ele, a própria pisada
  let kToque = iPis;
  for (let k = iPis; k >= 0; k--) if (comG[k].gl > ACAO_G) { kToque = k; break; }
  const tToque = comG[kToque].t;
  // tirou o pé (inferido): voltando do toque, o último instante com o G filtrado ainda ≥ TIROU_PE_G (o fim da aceleração)
  let kTirou = kToque;
  for (let k = kToque; k >= 0 && tToque - comG[k].t <= TIROU_PE_MAX_S + 1e-9; k--) { if (glF[k] >= TIROU_PE_G) { kTirou = k; break; } }
  const t0 = comG[kTirou].t;
  const s = (t) => r2(t - t0) + 0;
  const marcos = {
    tirouPe: { s: 0, m: r1(mDe(comG[kTirou])), kmh: comG[kTirou].kmh == null ? null : r1(comG[kTirou].kmh) }, toque: { s: s(tToque), m: acaoM },
    pisou: { s: s(tPisou), m: pisouM }, pico: picoQ ? { s: s(picoQ.t), m: r1(mDe(picoQ)) } : null, soltou: { s: s(tSoltou), m: soltouM },
  };
  const deS = -TEMPO_ANTES_S, ateS = r1(tSoltou - t0 + TEMPO_DEPOIS_S);
  const nD = Math.round((ateS - deS) / DECIMO_S), linha = [];
  for (let k = 0; k < nD; k++) {
    const a = t0 + deS + k * DECIMO_S, b = a + DECIMO_S;
    const no = comG.filter(q => q.t >= a - 1e-9 && q.t < b - 1e-9);
    linha.push({ s: r1(deS + k * DECIMO_S) + 0, f: no.length ? r3(-no.reduce((x, q) => x + q.gl, 0) / no.length) + 0 : null,
      m: no.length ? r1(no.reduce((x, q) => x + mDe(q), 0) / no.length) : null });
  }
  // VÃO PÉ → FREIO (Flávio 11/11 ~18h3x: «a diferença de metros que ele levou entre tirar o pé do acelerador e pisar no
  // freio [...] tirou o pé em 21 e pisou no freio em 35»): metros do TIROU O PÉ ao PISOU. Casa única — telas só pintam.
  const peFreioM = pisouM == null || marcos.tirouPe.m == null ? null : r1(pisouM - marcos.tirouPe.m) + 0;
  return { marcos, linha, deS, ateS, decimoS: DECIMO_S, peFreioM };
}

function medirPassagem(v, tr, i) {
  const tv = Array.isArray(v.trechos) ? v.trechos[i] : null;
  const base = { volta: v.n, valida: !v.descarte && Number.isFinite(v.tempoS),
    tempoS: num(tv && tv.tempoS), kmhEntrada: num(tv && tv.kmhEntrada), kmhMin: num(tv && tv.kmhMin), kmhSaida: num(tv && tv.kmhSaida),
    gMiolo: null };
  const rc = v.perfil ? recorte(v.perfil, tr.de, tr.ate, ANTES_DA_ENTRADA_M) : null;
  if (!rc) return { ...base, ok: false, motivo: 'volta sem pontos neste trecho', rc: null };
  const saidaM = r1(rc.pts[rc.pts.length - 1].d - rc.dEnt);
  base.gMiolo = gMioloDaCurva(rc.pts, rc.dEnt, saidaM);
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
      rolagemS: null, rolagemM: null, rolagemCustaS: null, nivelRolagem: null, trail: false, fases: null, tempo: null };
  }
  const pisouM = f.inicioFreadaM, soltouM = f.soltouM != null ? f.soltouM : f.minimaM;
  const mDe = (q) => q.d - rc.dEnt;
  // G FILTRADO (mediana de 5 leituras ≈ 0,2 s): o tranco de 1 leitura (redução de marcha, zebra) não vira «pico».
  // Triagem 09/11 (2ª, leituras cruas) na gravação de 31/10: lá NÃO há tranco isolado — nas 27 freadas o filtro só
  // apara 0,03 a 0,14 G do pico cru; a V2 da Curva 2 (−0,83 cru → −0,78) é um pulso real de 5 leituras. O filtro
  // fica pelo tranco de 1–2 leituras (provado com tranco injetado em tests/node-smoke-tv-frenagem-trecho.mjs).
  const glF = medianaMovel(comG.map(q => q.gl));
  const fG = new Map(comG.map((q, k) => [q, glF[k]]));
  const naFreada = comG.filter(q => mDe(q) >= pisouM - 0.05 && mDe(q) <= soltouM + 0.05);
  const picoQ = naFreada.reduce((a, q) => (a == null || fG.get(q) < fG.get(a) ? q : a), null);
  const picoG = picoQ ? r2(fG.get(picoQ)) : num(f.picoFreioG);
  const trancoG = naFreada.length ? r2(Math.min(...naFreada.map(q => q.gl))) : null;   // a leitura crua mais forte (com tranco)
  // fase de PRESSÃO: da pisada até, depois do pico, o G subir acima de 70% do pico
  let fimPressaoQ = null;
  if (picoQ) { for (const q of naFreada) if (q.d > picoQ.d && fG.get(q) > picoG * PRESSAO_FIM_FRAC) { fimPressaoQ = q; break; } }
  const fimPressaoM = fimPressaoQ ? r1(mDe(fimPressaoQ)) : soltouM;
  const naPressao = naFreada.filter(q => mDe(q) <= fimPressaoM + 0.05);
  const intensidadeG = naPressao.length ? r2(naPressao.reduce((s, q) => s + q.gl, 0) / naPressao.length) : null;
  const alvo = picoG != null ? picoG * ATAQUE_FRAC : null;
  const qAtaque = alvo != null ? naFreada.find(q => fG.get(q) <= alvo) : null;
  // início da ação: voltando da pisada, o último ponto ainda acima de −0,12 G
  const iPis = comG.findIndex(q => mDe(q) >= pisouM - 0.05);
  let acaoM = pisouM;
  for (let k = iPis; k >= 0; k--) { if (comG[k].gl > ACAO_G) { acaoM = r1(mDe(comG[k])); break; } }
  const tPisou = t(pisouM), tSoltou = t(soltouM), tFimP = t(fimPressaoM);
  const duracaoS = tPisou != null && tSoltou != null ? r2(tSoltou - tPisou) : null;
  const pressaoS = tPisou != null && tFimP != null ? r2(Math.max(0, tFimP - tPisou)) : null;
  const trailS = duracaoS != null && pressaoS != null ? r2(Math.max(0, duracaoS - pressaoS)) : null;
  const pisouKmh = kmh(pisouM), soltouKmh = kmh(soltouM);
  // rolagem: do soltou até voltar a acelerar (> RETOMADA_G); sem retomada no trecho = sem medida
  const fimRolM = retomada ? retomada.m : null;
  const tRet = fimRolM != null ? t(fimRolM) : null;
  const rolagemS = fimRolM != null && tSoltou != null && tRet != null ? r2(Math.max(0, tRet - tSoltou)) : null;
  const rolagemM = fimRolM != null ? r1(Math.max(0, fimRolM - soltouM)) : null;
  // G TOTAL filtrado (mediana de 5, a mesma do pico): quanto do pneu está em uso, frear + virar. Sem G lateral medido,
  // só o longitudinal (rolando ≈ 0 = pneu livre = custo cheio, a conta antiga sem desconto).
  const gTot = comG.map(q => Math.hypot(q.gl, q.ga != null ? q.ga : 0));
  const gTotF = medianaMovel(gTot);
  const gTotMax = gTotF.length ? Math.max(...gTotF) : null;
  // amostras da rolagem (dt, dd, G total): o peso sai em ponderarRolagem, com a maior G total da CURVA (todas as passagens)
  const amostrasRol = [];
  if (rolagemS != null) {
    for (let k = 0; k < comG.length - 1; k++) {
      const m = mDe(comG[k]);
      if (m < soltouM || m > fimRolM) continue;
      amostrasRol.push([Math.min(0.5, comG[k + 1].t - comG[k].t), Math.max(0, comG[k + 1].d - comG[k].d), gTotF[k]]);
    }
  }
  // perda de velocidade rolando (G): só com rolagem acima da troca de pedal normal (abaixo disso o GPS não separa)
  const kRet = fimRolM != null ? kmh(fimRolM) : null;
  const perdaRolG = rolagemS != null && rolagemS > ROLAGEM_NORMAL_S && soltouKmh != null && kRet != null ? r3(kmhParaMs(soltouKmh - kRet) / rolagemS / G0) : null;
  const tempo = linhaDoTempo(comG, glF, iPis, acaoM, mDe, tPisou, picoQ, tSoltou, pisouM, soltouM);
  const sustentou = intensidadeG != null && picoG ? r2(intensidadeG / picoG) : null;
  const ataqueS = qAtaque && tPisou != null ? r2(Math.max(0, qAtaque.t - tPisou)) : null;
  // tempo do trecho por fase: da linha de entrada (m 0) até a saída
  const tEnt = t(0), tSai = t(saidaM);
  const corta = (a, b) => (a != null && b != null ? r2(Math.max(0, b - a)) : null);
  const clamp = (x) => (x == null || tEnt == null ? x : Math.max(tEnt, tSai != null ? Math.min(tSai, x) : x));
  const fases = tEnt != null && tSai != null ? {
    chegando: corta(tEnt, clamp(tPisou)), pressao: corta(clamp(tPisou), clamp(tFimP)), trail: corta(clamp(tFimP), clamp(tSoltou)),
    rolagem: corta(clamp(tSoltou), clamp(tRet != null ? tRet : tSai)), acelerando: tRet != null ? corta(clamp(tRet), tSai) : 0,
  } : null;
  return { ...base, ok: true, freou: true, rc, saidaM,
    acao: { m: acaoM, kmh: kmh(acaoM) }, pisou: { m: pisouM, kmh: pisouKmh },
    pico: picoQ ? { m: r1(mDe(picoQ)), g: picoG } : null, fimPressao: { m: fimPressaoM },
    soltou: { m: soltouM, kmh: soltouKmh }, minima, retomada,
    duracaoS, duracaoM: r1(soltouM - pisouM), pressaoS, trailS, intensidadeG, picoG, trancoG, sustentou,
    nivelPisada: sustentou == null ? null : sustentou >= QUADRATURA_FIRME ? 'firme' : sustentou < QUADRATURA_HESITANTE ? 'hesitante' : 'media',
    ataqueS, nivelAtaque: ataqueS == null ? null : ataqueS <= ATAQUE_BOM_S ? 'bom' : ataqueS > ATAQUE_TIMIDO_S ? 'timido' : 'medio',
    perdeuKmh: pisouKmh != null && soltouKmh != null ? r1(pisouKmh - soltouKmh) : null,
    rolagemS, rolagemM, rolagemCustaS: null, rolagemCustaM: null, rolagemApontandoS: null, rolagemPerdendoS: null, perdaRolG, nivelRolagem: null,
    trail: !!f.trail, fases, tempo, _rol: amostrasRol, _gTotMax: gTotMax };
}

/**
 * ROLAGEM PONDERADA (11/11): com as passagens da curva medidas, a aderência de referência = a maior G total que o carro
 * fez nesta curva nas voltas válidas (sem válida, em qualquer uma). Cada instante rolando custa (1 − uso ÷ 0,85),
 * entre 0 e 1. Escreve rolagemCustaS/M, rolagemApontandoS e nivelRolagem em cada passagem; devolve a referência (G).
 */
export function ponderarRolagem(medidas) {
  const comMax = medidas.filter(p => p._gTotMax != null);
  const base = comMax.some(p => p.valida) ? comMax.filter(p => p.valida) : comMax;
  const refG = base.length ? Math.max(...base.map(p => p._gTotMax)) : null;
  // base da perda de velocidade rolando: a menor perda das passagens válidas da curva (sem válida, de qualquer uma)
  const comPerda = medidas.filter(p => p.freou && p.perdaRolG != null);
  const basePerda = comPerda.some(p => p.valida) ? comPerda.filter(p => p.valida) : comPerda;
  const perdaBase = basePerda.length ? Math.min(...basePerda.map(p => p.perdaRolG)) : null;
  for (const p of medidas) {
    if (!p.freou || p.rolagemS == null || !Array.isArray(p._rol)) continue;
    let s = 0, m = 0;
    for (const [dt, dd, g] of p._rol) {
      const peso = refG > 0 ? 1 - Math.min(1, g / (refG * USO_DO_PNEU_CHEIO)) : 1;
      s += dt * peso; m += dd * peso;
    }
    let custaS = Math.min(p.rolagemS, s), custaM = Math.min(p.rolagemM, m);
    // PERDENDO VELOCIDADE: a parte «apontando» volta a custar na proporção do excesso de perda sobre a base da curva
    const fator = p.perdaRolG != null && perdaBase != null ? Math.max(0, Math.min(1, (p.perdaRolG - perdaBase - PERDENDO_FOLGA_G) / PERDENDO_CHEIO_G)) : 0;
    const perdendoS = (p.rolagemS - custaS) * fator, perdendoM = (p.rolagemM - custaM) * fator;
    custaS += perdendoS; custaM += perdendoM;
    p.rolagemPerdendoS = r2(perdendoS);
    p.perdaRolAcimaG = p.perdaRolG != null && perdaBase != null ? r3(p.perdaRolG - perdaBase) : null;
    p.rolagemCustaS = r2(Math.min(p.rolagemS, custaS));
    p.rolagemCustaM = r1(Math.min(p.rolagemM, custaM));
    p.rolagemApontandoS = r2(Math.max(0, p.rolagemS - p.rolagemCustaS));
    p.nivelRolagem = (p.rolagemCustaS > ROLAGEM_PERDA_S || p.rolagemCustaM > ROLAGEM_PERDA_M) ? 'perda'
      : p.rolagemCustaS > ROLAGEM_NORMAL_S ? 'atencao' : 'normal';
  }
  return refG == null ? null : r2(refG);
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
  const sse = Math.max(0, syy - b * sxy);
  return { a: my - b * mx, b, r: syy > 1e-12 ? sxy / Math.sqrt(sxx * syy) : 0, n, mx, sxx, s: n > 2 ? Math.sqrt(sse / (n - 2)) : null };
}

/** t de Student bicaudal 95% para gl graus de liberdade (tabela; ≥ 30 → 1,96). */
export function t95(gl) {
  const T = [null, 12.706, 4.303, 3.182, 2.776, 2.571, 2.447, 2.365, 2.306, 2.262, 2.228, 2.201, 2.179, 2.16, 2.145, 2.131,
    2.12, 2.11, 2.101, 2.093, 2.086, 2.08, 2.074, 2.069, 2.064, 2.06, 2.056, 2.052, 2.048, 2.045, 2.042];
  return gl >= 1 && gl < T.length ? T[gl] : 1.96;
}

/** Faixa de confiança (95%) da reta entre de e ate: [{ m, y, lo, hi }] — a média que a reta promete, não a volta seguinte. */
function bandaDaReta(rt, de, ate, casas) {
  if (!rt || rt.s == null || !(ate > de)) return null;
  const tq = t95(rt.n - 2), out = [];
  const arred = casas === 1 ? r1 : casas === 2 ? r2 : r3;
  for (let k = 0; k < PONTOS_DA_BANDA; k++) {
    const m = de + (ate - de) * k / (PONTOS_DA_BANDA - 1);
    const y = rt.a + rt.b * m, e = tq * rt.s * Math.sqrt(1 / rt.n + (m - rt.mx) ** 2 / rt.sxx);
    out.push({ m: r1(m), y: arred(y), lo: arred(y - e), hi: arred(y + e) });
  }
  return out;
}

const fmtBR = (v, casas, sinal) => {
  const s = Math.abs(v).toFixed(casas).replace('.', ',');
  return (v < 0 ? '−' : sinal && v > 0 ? '+' : '') + s;
};

/** Comparação pronta da passagem p com a referência ref (outra passagem que freou): o texto que os 2 gráficos mostram. */
function compararCom(p, ref, rotulo) {
  if (!p || !p.freou || !ref || !ref.freou || p.volta === ref.volta) return null;
  const dm = r1(p.pisou.m - ref.pisou.m), fora = freouForaDoPonto(dm);
  const dk = p.kmhSaida != null && ref.kmhSaida != null ? r1(p.kmhSaida - ref.kmhSaida) : null;
  const ds = p.tempoS != null && ref.tempoS != null ? r2(p.tempoS - ref.tempoS) : null;
  const partes = [fora ? 'freou ' + fmtBR(Math.abs(dm), 0) + ' m ' + (dm < 0 ? 'antes' : 'depois') : 'freou no ponto'];
  if (dk != null) partes.push(Math.abs(dk) <= IGUAL_KMH ? 'saída igual' : fmtBR(dk, 1, true) + ' km/h');
  if (ds != null) partes.push(Math.abs(ds) <= IGUAL_S ? 'tempo igual' : fmtBR(ds, 2, true) + ' s');
  return { contra: ref.volta, rotulo, pisouM: dm, foraDoPonto: fora, kmhSaida: dk, tempoS: ds,
    texto: 'V' + p.volta + ' × V' + ref.volta + ': ' + partes.join(' · ') };
}

/** Veredito do trecho numa frase (item 1 do painel): tendência só com MIN_TENDENCIA; abaixo disso, observação. */
function vereditoDoTrecho(td, pTempo, pSaida, faixa, nFrearam) {
  if (!nFrearam) return { tipo: 'sem', texto: 'Nenhuma volta freou neste trecho.' };
  const m = (p) => fmtBR(p.pisou.m, 0) + ' m';
  const faixaTxt = faixa ? ' Faixa-alvo: ' + fmtBR(faixa.deM, 0) + ' a ' + fmtBR(faixa.ateM, 0) + ' m.' : '';
  if (td.vale) {
    const igualK = Math.abs(td.saidaPor10m) <= IGUAL_KMH, igualS = Math.abs(td.tempoPor10m) <= IGUAL_S;
    const txt = igualK && igualS ? 'Tendência (' + td.n + ' voltas): o ponto de frenagem não mudou a saída nem o tempo do trecho.'
      : 'Tendência (' + td.n + ' voltas): frear 10 m mais tarde deu ' + (igualK ? 'a mesma saída' : fmtBR(td.saidaPor10m, 1, true) + ' km/h na saída') +
        ' e ' + (igualS ? 'o mesmo tempo' : fmtBR(td.tempoPor10m, 2, true) + ' s no trecho') + '.';
    return { tipo: 'tendencia', texto: txt + faixaTxt };
  }
  let ref = '';
  if (pTempo && pSaida && pTempo.volta === pSaida.volta) ref = ' A V' + pTempo.volta + ' fez o melhor tempo e a melhor saída pisando a ' + m(pTempo) + '.';
  else {
    if (pTempo) ref += ' Melhor tempo: V' + pTempo.volta + ', pisou a ' + m(pTempo) + '.';
    if (pSaida) ref += ' Melhor saída: V' + pSaida.volta + ', pisou a ' + m(pSaida) + '.';
  }
  return { tipo: 'observacao', texto: 'Observação, não regra (' + td.n + ' de ' + td.minimo + ' voltas).' + ref + faixaTxt };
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
    const aderenciaG = ponderarRolagem(medidas);   // rolagem ponderada pela força lateral (11/11)
    // desfechos do trecho: só passagens de volta VÁLIDA (volta de descarte não vira «melhor»)
    const comSaida = medidas.filter(p => p.valida && p.kmhSaida != null);
    const comTempo = medidas.filter(p => p.valida && p.tempoS != null);
    const mSaida = comSaida.reduce((a, p) => (a == null || p.kmhSaida > a.kmhSaida ? p : a), null);
    const mTempo = comTempo.reduce((a, p) => (a == null || p.tempoS < a.tempoS ? p : a), null);
    const pSaida = mSaida && mSaida.freou ? mSaida : null, pTempo = mTempo && mTempo.freou ? mTempo : null;
    // trava da comissão: melhor saída com tempo do trecho acima de +3% do melhor tempo = comprada com entrada lenta
    const saidaVale = !!(mSaida && mTempo && mSaida.tempoS != null && mSaida.tempoS <= mTempo.tempoS * (1 + SAIDA_VALE_FRAC));
    // ápice em metros da linha de entrada: ponto da volta de melhor tempo mais perto do ápice cadastrado
    let apiceM = null;
    const base = mTempo && mTempo.rc ? mTempo : medidas.find(p => p.rc);
    if (tr.apice && base && base.rc) {
      let best = null;
      for (const q of base.rc.pts) if (q.x != null) { const dd = Math.hypot(q.x - tr.apice.x, q.y - tr.apice.y); if (best == null || dd < best.dd) best = { dd, q }; }
      if (best) apiceM = r1(best.q.d - base.rc.dEnt);
    }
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
    const passagens = medidas.map(({ rc, _rol, _gTotMax, ...p }) => ({
      ...p,
      vsSaida: pSaida && p.freou ? { pisouM: r1(p.pisou.m - pSaida.pisou.m), foraDoPonto: freouForaDoPonto(p.pisou.m - pSaida.pisou.m), kmhSaida: p.kmhSaida != null ? r1(p.kmhSaida - pSaida.kmhSaida) : null,
        intensidadeG: p.intensidadeG != null && pSaida.intensidadeG != null ? r2(p.intensidadeG - pSaida.intensidadeG) : null,
        duracaoS: p.duracaoS != null && pSaida.duracaoS != null ? r2(p.duracaoS - pSaida.duracaoS) : null } : null,
      vsTempo: pTempo && p.freou ? { pisouM: r1(p.pisou.m - pTempo.pisou.m), foraDoPonto: freouForaDoPonto(p.pisou.m - pTempo.pisou.m), tempoS: p.tempoS != null ? r3(p.tempoS - pTempo.tempoS) : null,
        intensidadeG: p.intensidadeG != null && pTempo.intensidadeG != null ? r2(p.intensidadeG - pTempo.intensidadeG) : null,
        duracaoS: p.duracaoS != null && pTempo.duracaoS != null ? r2(p.duracaoS - pTempo.duracaoS) : null } : null,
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
      faltam: Math.max(0, MIN_TENDENCIA - amostra.length),
      bandaSaida: amostra.length >= MIN_TENDENCIA ? bandaDaReta(rs, Math.min(...xs), Math.max(...xs), 1) : null,
      bandaTempo: amostra.length >= MIN_TENDENCIA ? bandaDaReta(rt, Math.min(...xs), Math.max(...xs), 2) : null,
    };
    // faixa-alvo (item 2): pisada da melhor saída e do melhor tempo ± a régua única
    const refs = [pTempo, pSaida].filter(Boolean);
    const faixaAlvo = refs.length ? { deM: r1(Math.min(...refs.map(q => q.pisou.m)) - FREOU_NO_PONTO_M),
      ateM: r1(Math.max(...refs.map(q => q.pisou.m)) + FREOU_NO_PONTO_M), voltas: [...new Set(refs.map(q => q.volta))] } : null;
    const frearam = passagens.filter(p => p.freou);
    // pior rolagem (item 4): a que mais custou, só quando passa da troca de pedal normal (anel vermelho)
    const rolou = frearam.filter(p => p.nivelRolagem === 'atencao' || p.nivelRolagem === 'perda');
    const pior = rolou.reduce((a, p) => (a == null || (p.rolagemCustaS ?? 0) > (a.rolagemCustaS ?? 0)
      || ((p.rolagemCustaS ?? 0) === (a.rolagemCustaS ?? 0) && (p.rolagemCustaM ?? 0) > (a.rolagemCustaM ?? 0)) ? p : a), null);
    for (const p of passagens) {
      p.forca = p.freou && p.intensidadeG != null ? r2(Math.min(1, Math.abs(p.intensidadeG) / FORCA_CHEIA_G)) : null;
      p.naFaixa = faixaAlvo && p.freou ? p.pisou.m >= faixaAlvo.deM - 1e-9 && p.pisou.m <= faixaAlvo.ateM + 1e-9 : null;
      // comparação (item 3): com o melhor tempo; a própria volta do melhor tempo compara com a melhor saída
      p.comparacao = pTempo && p.volta !== pTempo.volta ? compararCom(p, pTempo, 'melhor tempo')
        : pSaida && p.volta !== pSaida.volta ? compararCom(p, pSaida, 'melhor saída') : null;
    }
    const leitura = {
      veredito: vereditoDoTrecho(tendencia, pTempo, pSaida, faixaAlvo, frearam.length),
      faixaAlvo,
      piorRolagem: pior ? { volta: pior.volta, s: pior.rolagemCustaS, m: pior.rolagemCustaM, nivel: pior.nivelRolagem,
        totalS: pior.rolagemS, apontandoS: pior.rolagemApontandoS, perdendoS: pior.rolagemPerdendoS } : null,
      ultimaVolta: frearam.length ? Math.max(...frearam.map(p => p.volta)) : null,
    };
    trechos.push({ i, nome: tr.nome, de: tr.de, ate: tr.ate, aderenciaG,
      eixo: { deM, ateM, kmhMin: Number.isFinite(kmhMin) ? kmhMin : null, kmhMax: Number.isFinite(kmhMax) ? kmhMax : null,
        gMin: Number.isFinite(gMin) ? gMin : null, gMax: Number.isFinite(gMax) ? gMax : null },
      apiceM, saidaM: base ? base.saidaM : null,
      melhorSaida: mSaida ? { volta: mSaida.volta, kmh: mSaida.kmhSaida, freou: !!mSaida.freou, vale: saidaVale,
        tempoS: mSaida.tempoS } : null,
      melhorTempo: mTempo ? { volta: mTempo.volta, s: mTempo.tempoS, freou: !!mTempo.freou } : null,
      mesmaVolta: !!(mSaida && mTempo && mSaida.volta === mTempo.volta),
      igual: { m: IGUAL_M, kmh: IGUAL_KMH, s: IGUAL_S },
      passagens, series, tendencia, ...leitura });
  });
  return { ok: true, motivo: null, temG, ref: ref ? { n: ref.n, tempoS: ref.tempoS } : null, voltas, trechos };
}

// ── OUTRAS SESSÕES = MAPA DE CALOR (item 8 do painel p1fast-frenagem-graficos-2105; orientação dele 09/11: «vamos criando
//    um mapa de calor com pontos, então deixa um botão lá para clicar [...] você quer ver todas as voltas»). As voltas das
//    outras sessões da MESMA pista entram só como DESENHO de fundo: NÃO entram na tendência, no veredito, na faixa-alvo nem
//    na «melhor» do trecho (pneu, temperatura e pista mudam entre sessões — aviso do painel). O trecho casa pelo NOME
//    cadastrado na pista única (regra 07/11). ──
export const OUTRAS_SESSOES_MAX = 20;     // as 20 sessões mais novas do arquivo (botão na tela; cada uma é baixada e processada)

/** Extrato pequeno de um PacoteFrenagem: { [nome do trecho]: [{ volta, m, kmhSaida, tempoS, valida }] } (só quem freou). */
export function extratoFrenagem(pacote) {
  const out = {};
  for (const t of (pacote && pacote.trechos) || []) {
    const ps = (t.passagens || []).filter(p => p.freou && p.pisou && Number.isFinite(p.pisou.m))
      .map(p => ({ volta: p.volta, m: p.pisou.m, kmhSaida: num(p.kmhSaida), tempoS: num(p.tempoS), valida: !!p.valida }));
    if (ps.length) out[t.nome] = ps;
  }
  return out;
}

/**
 * Junta os extratos das outras sessões (sem a sessão que está na tela).
 * lista = [{ id, rotulo, extrato }] → { sessoes: [{ id, rotulo, voltas }], porTrecho: { [nome]: [{ sessao, rotulo, volta, m,
 * kmhSaida, tempoS, valida }] }, voltas, nSessoes }   (voltas = passagens que freiaram, somadas em todos os trechos)
 */
export function juntarOutrasSessoes(lista, idAtual) {
  const sessoes = [], porTrecho = {};
  let voltas = 0;
  for (const x of lista || []) {
    if (!x || !x.extrato || (idAtual && x.id === idAtual)) continue;
    let n = 0;
    for (const [nome, ps] of Object.entries(x.extrato)) {
      const alvo = porTrecho[nome] || (porTrecho[nome] = []);
      for (const p of ps) { alvo.push({ sessao: x.id, rotulo: x.rotulo || x.id, ...p }); n++; }
    }
    if (n) { sessoes.push({ id: x.id, rotulo: x.rotulo || x.id, voltas: n }); voltas += n; }
  }
  return { sessoes, porTrecho, voltas, nSessoes: sessoes.length };
}

/**
 * RANKING DA ROLAGEM (Flávio 10/11: «gráfico de rolagem (nem acelerando e nem freando) no ranking onde focar para buscar
 * zerar»). Por curva, a MEDIANA da rolagem que custa (rolagemCustaS: do soltou até a retomada, sem o meio de curva no
 * limite) das voltas VÁLIDAS que frearam, e a da ÚLTIMA volta válida; ordem = maior rolagem primeiro (onde focar).
 * Meta = ROLAGEM_NORMAL_S (a troca do freio para o acelerador); acima de ROLAGEM_PERDA_S ou ROLAGEM_PERDA_M = perda.
 * somaS = soma das medianas = quanto a volta típica passa rolando nas curvas. Curva sem medida fica no fim, com n = 0.
 * Sem sensor de pedal (motor desligado): «rolagem» = carro sem frear e sem ganhar mais de +0,08 G; acelerador parcial
 * de manutenção também cai aqui.
 */
export function rankingRolagem(fr) {
  const vazio = { ok: false, porCurva: [], somaS: null, metaS: ROLAGEM_NORMAL_S, perdaS: ROLAGEM_PERDA_S, perdaM: ROLAGEM_PERDA_M };
  if (!fr || !fr.ok || !Array.isArray(fr.trechos)) return vazio;
  const med = (xs) => { if (!xs.length) return null; const a = xs.slice().sort((x, y) => x - y), k = a.length >> 1; return a.length % 2 ? a[k] : (a[k - 1] + a[k]) / 2; };
  const porCurva = fr.trechos.map(t => {
    const ps = t.passagens.filter(p => p.valida && p.freou && p.rolagemCustaS != null);
    const medianaS = ps.length ? r2(med(ps.map(p => p.rolagemCustaS))) : null;
    const medianaM = ps.length ? r1(med(ps.map(p => p.rolagemCustaM))) : null;
    // rolagem TOTAL (sem ponderar) e a parte APONTANDO na força lateral: a tela mostra as duas (11/11)
    const medianaTotalS = ps.length ? r2(med(ps.map(p => p.rolagemS))) : null;
    const medianaApontandoS = ps.length ? r2(med(ps.map(p => p.rolagemApontandoS))) : null;
    // a parte que voltou a custar por PERDER VELOCIDADE rolando (11/11): mediana das voltas válidas
    const medianaPerdendoS = ps.length ? r2(med(ps.map(p => p.rolagemPerdendoS || 0))) : null;
    const ult = ps.reduce((a, p) => (a == null || p.volta > a.volta ? p : a), null);
    const nivel = medianaS == null ? null : (medianaS > ROLAGEM_PERDA_S || medianaM > ROLAGEM_PERDA_M) ? 'perda' : medianaS > ROLAGEM_NORMAL_S ? 'atencao' : 'normal';
    // AS VOLTAS DA CURVA (Flávio 11/11 ~19h48, painel p1fast-juntar-rolagem-fases-1950 = A: «Rolagem · onde focar» e «Tempo do
    // trecho por fase» viram um quadro só; a curva MARCADA abre embaixo as voltas dela com a barra de fases e «custou X de Y s»).
    // São as MESMAS passagens que fazem a mediana acima (válidas que frearam, com rolagem medida), em ordem de volta — nenhuma
    // conta nova: repasse do que a Frenagem já mediu (fases = tempo do trecho por fase, da linha de entrada até a saída).
    const voltas = ps.slice().sort((a, b) => a.volta - b.volta).map(p => ({ volta: p.volta, custaS: p.rolagemCustaS, totalS: p.rolagemS,
      nivel: p.nivelRolagem, intensidadeG: p.intensidadeG ?? null, fases: p.fases || null, ultima: !!ult && p.volta === ult.volta }));
    return { i: t.i, nome: t.nome, n: ps.length, medianaS, medianaM, medianaTotalS, medianaApontandoS, medianaPerdendoS, aderenciaG: t.aderenciaG ?? null, nivel,
      ultima: ult ? { volta: ult.volta, s: ult.rolagemCustaS, m: ult.rolagemCustaM, totalS: ult.rolagemS, perdendoS: ult.rolagemPerdendoS } : null, voltas };
  });
  porCurva.sort((a, b) => (b.medianaS == null ? -1 : b.medianaS) - (a.medianaS == null ? -1 : a.medianaS) || a.i - b.i);
  const comM = porCurva.filter(c => c.medianaS != null);
  return { ok: comM.length > 0, porCurva, somaS: comM.length ? r2(comM.reduce((s, c) => s + c.medianaS, 0)) : null,
    somaTotalS: comM.length ? r2(comM.reduce((s, c) => s + (c.medianaTotalS || 0), 0)) : null, ponderada: true,
    metaS: ROLAGEM_NORMAL_S, perdaS: ROLAGEM_PERDA_S, perdaM: ROLAGEM_PERDA_M };
}

export default { analisarFrenagemPorTrecho, extratoFrenagem, juntarOutrasSessoes, rankingRolagem, ponderarRolagem };
