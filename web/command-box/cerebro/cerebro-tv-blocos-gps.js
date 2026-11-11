// cerebro-tv-blocos-gps.js — CASA ÚNICA dos blocos da TV do box que saem do GPS (E2b da obra "TV do box
// ao vivo", Flávio 27/10/2026: "trail braking, freio, aceleração, tempo de volta, quantidade de voltas,
// comparativos de gráfico de frenagem e aceleração, etc. tudo dá para ver no tv box a partir do gps").
//
// Entra: o snapshot do cerebro-gps-tv criado com { guardarVoltas: true } (voltas fechadas com perfil ponto a
// ponto {t,p,d,kmh,x,y,gl,ga,z}). Sai: um pacote pronto por bloco — a TV só pinta.
//   stint       volta atual, voltas feitas, tempo de cada uma, melhor, média (das válidas), decorrido
//   deltaAcum   Δ de cada volta e Δ acumulado (só das válidas) contra a MELHOR VOLTA VÁLIDA (recorde histórico não sai do GPS)
//   curva       a curva da vez (a atual; numa reta, a próxima) com:
//     passagem  entrada / mínima / saída em km/h da ÚLTIMA volta × a passagem mais rápida do trecho, Δ s
//     frenagem  G longitudinal MEDIDO pelo RaceBox: onde começou a frear (m antes da entrada), pico,
//               freio que sobra na mínima (trail braking), soltou progressivo ou de uma vez, retomada e pico
//               de aceleração na saída; série de G × distância (última × referência) para o gráfico
//     vmin      km/h × distância até a saída (última × referência) e a mínima
//   coach       onde a última volta mais perdeu e por quê (freada, mínima ou saída), só com o que foi medido
//   faixa       a volta INTEIRA numa linha (pedido Flávio 28/10: "gráfico em linha da volta inteira, acelera e
//               freia, volta atual × melhor volta, cursor andando no trecho"; refeita no mesmo dia — o G tirado da
//               velocidade saía serrilhado, "freando e acelerando ao mesmo tempo"): VELOCIDADE do GPS do RaceBox
//               por posição na volta (fração desde a chegada, FAIXA_BINS casas), da volta em curso até o carro e
//               da melhor volta válida inteira, com as FREADAS de cada uma (zonasDeFreada: só onde a velocidade
//               cai de verdade); Δ de tempo por posição (onde ganha ou perde para a melhor).
//   quadro      quadro de curvas (Flávio 28/10, a tela «comparativo por trecho» de 27/10 levada à TV): por curva, na
//               ordem da volta, MELHOR (a melhor passagem VÁLIDA da curva — 07/11, referência única) × ÚLTIMA (a mais recente, já desta volta quando o
//               carro saiu da curva) — entrada, freada (só com G medido), mínima, saída, tempo — e a diferença; na
//               curva em curso, progresso e trilha acelera/freia (G da faixa) e a passagem AO VIVO (entrada e mínima até
//               agora); soma das diferenças (= quanto falta para a ideal) e ideal pelos trechos; a curva em que a última volta válida mais perdeu
//               para a melhor e o motivo medido (perda)
//   plano       o plano do stint aprovado no celular (envelopes_seguranca_stint, lido pela porta de
//               web/cockpit/treino-stint.js) × o que o carro fez: voltas planejadas, feitas, faltam, próxima
//               parada. Plano de outro dia não vale para o stint de hoje: sai só como "último plano, de <dia>".
//   faixa.anteriores  (Flávio 06/11: "deixando as marcações em cores diferentes, em linha sólida [...] a constância
//               das últimas três voltas") as ANTERIORES_N últimas voltas fechadas, a mais nova primeiro, com a velocidade
//               por posição (as mesmas casas da faixa) e se a volta vale (descarte de aquecimento/resfriamento/parada)
//   tempoG      (Flávio 06/11: quadro «glass cockpit» do tempo acelerando e do tempo freando) tempo da volta em curso,
//               da última válida e da melhor válida em cada fase do G longitudinal MEDIDO: FREANDO pela régua do rastro
//               do mapa (G_FREIO de cerebro-gps-tv.js), ACELERANDO = o carro ganhando velocidade (G ≥ TEMPO_ACEL_G = 0) —
//               NÃO o +0,10 do mapa: na gravação de 31/10, acima de 120 km/h a mediana do G é +0,065 (o carro já não ganha
//               0,10 G com o pé embaixo) e a faixa de 0 a +0,10 é 36% da melhor volta, com o km/h do GPS subindo em 54 dos
//               68 s do meio; a parte ≥ +0,10 (o verde do mapa) sai em forteS. Entre os dois = aliviando. Não há sensor
//               de pedal no canal: é "pela força G", não "pé no fundo" (isso só com a injeção FuelTech).
//               Sem o zero do box o tempo vai para semG.
//   nuvemG      (Flávio 06/11: "sobre o vídeo um mapa acumulativo de força G"; refeita 07/11 ~09h20, pedido dele pela janela
//               imac-78) G lateral × G longitudinal (casas de NUVEM_G_PASSO até ±NUVEM_G_LIMITE, só com o zero do box) SÓ DO
//               TRECHO EM CURSO: as passagens dele que valem (trechoVale — a de box/aquecimento/parada/sinal falhou não entra: o carro
//               parado no box enchia a casa do zero e apagava o resto) + a volta em curso desde que entrou no trecho; trocou de
//               trecho, a nuvem recomeça. Ponto ao vivo do círculo de G (o rastro branco saiu) e o FANTASMA = o G da melhor
//               passagem VÁLIDA do trecho (s.referencia.trechos[i]) no MESMO ponto da pista (fração p do carro agora).
//               rotulo «Curva 01 · N passagens» pronto (TV e app escrevem o mesmo texto).
//   posicao     (Flávio 07/11 01h06, corrigindo o conceito de 06/11: "como se tirasse uma faixa na perpendicular da pista onde
//               o carro está [...] um zoom da pista, mas só na faixinha [...] ele está ligado com o mapa da pista") a posição
//               do carro na LARGURA REAL DO ASFALTO (12 m; até 07/11 ~19h era a largura DESENHADA no mapa, ~35 m — painel
//               p1fast-grossura-pista-1815 item 1 = A), no corte perpendicular onde ele está: o ponto do carro
//               (x, y do mapa — a mesma conta que desenha o carro no mapa) projetado na linha central oficial (#track =
//               pista-cb-polyline.js) → lado com sinal (negativo = à esquerda de quem anda) ÷ meia largura do asfalto
//               real (ASFALTO_MEIA_U, 6 m em unidades do mapa) = carro.frac, de −1 (borda esquerda) a +1 (borda direita). Fantasma = a MELHOR
//               PASSAGEM do trecho em curso (a volta válida com o menor tempo naquele trecho; sem trechos, a melhor volta
//               válida) no MESMO corte da pista. verde = o trecho que o carro acabou de fechar foi melhor que a melhor
//               passagem dele (por VERDE_S). Fase do G pela régua do tempoG (bolinha vermelha freando / azul acelerando).
//               Vale o quanto o desenho do mapa casa com o GPS: o projeto não tem as bordas reais (1 unidade do mapa
//               ≈ 1,59 m; o asfalto desenhado tem ~35 m de largura — .claude-exec/obra-plano-tvbox-app-20261106/
//               medicoes-tela/pista-do-mapa, 07/11). posicao(s) refaz só este bloco (a TV o pinta no compasso do GPS).
// Referência de curva, coach, fantasma, faixa e quadro = a REFERÊNCIA ÚNICA do cérebro do GPS (s.referencia, 07/11 erro 2):
// a melhor volta VÁLIDA (faixa, cabeçalho do quadro, tempoG) e a melhor passagem VÁLIDA de cada trecho (curva, coach,
// fantasma, linha MELHOR do quadro) — aqui ninguém procura a melhor sozinho, só acha a volta pelo número. Válida = sem
// v.descarte (aquecimento, resfriamento, parada — Flávio 28/10, item 6 de p1fast-mapa-tv-2045); a de resfriamento vale
// só nos trechos de antes do box (v.trechosValem). Sem volta válida fechada, não há referência nem diferença. A lista do
// stint continua com todas as voltas (é o histórico; cada volta leva o seu descarte); média, total, ideal e Δ acumulado
// só das válidas.
// Sem o zero do box (zeroOk) o G não vale: a frenagem sai null com o motivo, o resto continua.
// Cada volta fechada é medida UMA vez (cache pelo número da volta).

import { G_FREIO, G_ACEL, PARADO_KMH, trechoVale, faseDe } from './cerebro-gps-tv.js';
import { POLILINHA, COMPRIMENTO } from '../pista-cb-polyline.js';
import { geoParaCommandBox } from '../../cockpit/pista-brasilia-commandbox.js';
import { kmhParaMs } from '../../../src/domain/velocidade.js';
import { FREIO_G, SOLTOU_G } from './freadas-mapa.js';
import { velocidadesExtremas } from './velocidades-extremas.js';
import { deltaDoTrecho } from './delta-trecho-historico.js';
import { recordeDoTrecho, OURO_S } from './trecho-dourado.js';

const r1 = (x) => Math.round(x * 10) / 10;
const r2 = (x) => Math.round(x * 100) / 100;
const r3 = (x) => Math.round(x * 1000) / 1000;
const virg = (x) => String(x).replace('.', ',');   // número na frase da TV em pt-BR

// FREIO_G (pisou: 2 pontos seguidos abaixo) e SOLTOU_G (tirou o pé) moram em freadas-mapa.js — a MESMA régua desenha a
// freada na pista (07/11); FREIO_G segue exportado daqui para quem já importava.
export { FREIO_G } from './freadas-mapa.js';
export const TRAIL_G = -0.08;          // freio que sobra na mínima: abaixo disso = entrou freando (trail)
export const RETOMADA_G = 0.08;        // acima disso depois da mínima = acelerando
export const ANTES_DA_ENTRADA_M = 150; // a freada da curva começa na reta antes da linha de entrada
export const PONTOS_SERIE = 24;
export const SOLTOU_PROGRESSIVO_S = 0.4;   // do pico até soltar (> −0,1 G) em mais que isso = progressivo
export const FAIXA_BINS = 200;             // casas da volta inteira na faixa
export const G_VEL_JANELA_S = 0.4;         // G pela velocidade: diferença centrada em ±0,4 s (alisa o ruído do km/h)
export const FAIXA_PONTA_M = 300;          // perto da chegada a fração "vira": ponto do outro lado da linha não conta
export const FREADA_VOLTA_KMH = 2;         // a queda só acaba quando a velocidade volta a subir isso (ruído do GPS não corta)
export const FREADA_QUEDA_KMH = 8;         // queda menor que isso é tirar o pé, não freada
export const FREADA_BORDA_G = -0.12;       // a freada vai do 1º ao último ponto da queda desacelerando mais que isso
// LINHA FINA da faixa (Flávio 09/11: «a frenagem é muito estável, ela desce sempre reta [...] coloca ela mostrando a
// realidade»). Medido na gravação de 31/10: o RaceBox grava 85–113 pontos em cada freada (25/s), mas as FAIXA_BINS casas
// de ~27 m juntavam a freada em 4–7 pontos ligados por reta, e a força não aparecia. A linha da melhor e da atual passa a
// ter FAIXA_FINA casas (~5 m em Brasília, ~3 pontos do RaceBox por casa) com a força G longitudinal média de cada casa
// (acelerômetro com o zero do box; sem o zero, G pela velocidade). Δ, cursor, freadas e quadro seguem nas FAIXA_BINS.
export const FAIXA_FINA = 1000;
export const FAIXA_FINA_BURACO = 3;
// FASE POR CASA da linha fina (Flávio 09/11 ~20h3x: «volta com o gráfico de barrinha, pode colocar freada, aceleração e
// rolagem»): a barrinha da melhor e a da atual pintam cada casa (~5 m) pela fase — F freada, A aceleração, R rolagem,
// '.' sem leitura. Régua ÚNICA: faseDe de cerebro-gps-tv.js (freio = G ≤ G_FREIO; acel = G ≥ G_ACEL; na faixa do meio,
// rolagem só se a velocidade cai mais que EMBALO_KMH_S — reta de pé embaixo em alta acelera pouco e NÃO é rolagem).
// A variação da velocidade sai das próprias casas: (km/h 2 casas à frente − 2 atrás) ÷ (tempo médio delas); nas pontas, o lado que há.
// Pedaço de fase mais curto que FASE_MIN_CASAS (~15 m, ~0,4 s a 140 km/h) é ruído do G médio e fica com a fase de antes.
export const FASE_MIN_CASAS = 3;
const LETRA_FASE = { freio: 'F', acel: 'A', embalo: 'R' };
export function fasesDaLinha(g, ate, kmh = null, tm = null) {
  const N = g.length, f = new Array(N).fill('.');
  for (let k = 0; k <= ate && k < N; k++) {
    const v = g[k];
    if (v == null || !Number.isFinite(v)) continue;
    let dv = null;
    const a = Math.max(0, k - 2), b = Math.min(N - 1, k + 2);   // nas pontas da volta, só o lado que existe
    if (kmh && tm && a < b && kmh[a] != null && kmh[b] != null && tm[a] != null && tm[b] != null && tm[b] > tm[a])
      dv = (kmh[b] - kmh[a]) / (tm[b] - tm[a]);
    f[k] = LETRA_FASE[faseDe(v, dv)] || '.';
  }
  for (let i = 0; i < N;) {
    let j = i;
    while (j + 1 < N && f[j + 1] === f[i]) j++;
    if (f[i] !== '.' && j - i + 1 < FASE_MIN_CASAS && i > 0 && f[i - 1] !== '.') for (let k = i; k <= j; k++) f[k] = f[i - 1];
    i = j + 1;
  }
  return f.join('');
}
export const FAIXA_G_CHEIO = 1.2;        // |G| que dá a largura TODA ao traço da atual (o mesmo gCheio da barra da freada do app)      // casas vazias seguidas (sem ponto do GPS) que a linha atravessa por reta
export const ANTERIORES_N = 3;             // faixa: as últimas voltas fechadas em linha sólida (Flávio 06/11)
export const FREOU_NO_PONTO_M = 5;         // erro 10 (07/11): régua ÚNICA do «freou no ponto» — até 5 m da referência = no ponto
                                            // (3 m era ruído: a 25 Hz e ~110 km/h há ~1,2 m entre leituras). Motivo da perda,
                                            // Frenagem da TV e do app leem daqui (freouForaDoPonto); a tela só pinta.
export const TEMPO_G_TETO_S = 0.5;         // tempo por fase: buraco maior que isso entre 2 pontos conta só isso
export const TEMPO_ACEL_G = 0;             // acelerando = ganhando velocidade (o porquê no cabeçalho: medido em 31/10)
export const NUVEM_G_PASSO = 0.05;         // nuvem de G: casa de 0,05 G
export const NUVEM_G_LIMITE = 1.5;         // ±1,5 G (acima disso entra na casa da borda)
// Escala do mapa (unidades do Command Box por metro): a MESMA régua do editor do desenho (web/editor-pista/desenho.html, PXM),
// dois passos de 0,001° perto da reta (107,127 m de longitude e 110,540 m de latitude em −15,775°) → ~0,633 u/m.
const _o = geoParaCommandBox(-15.775, -47.899), _ax = geoParaCommandBox(-15.775, -47.898), _ay = geoParaCommandBox(-15.774, -47.899);
export const MAPA_U_POR_M = (Math.hypot(_ax.x - _o.x, _ax.y - _o.y) / 107.127 + Math.hypot(_ay.x - _o.x, _ay.y - _o.y) / 110.540) / 2;
export const PISTA_LARGURA_M = 12;         // largura REAL do asfalto (a do desenho adotado, painel p1fast-desenho-pista-1727 = A)
// posição: meia largura REAL do asfalto em unidades do mapa (6 m ≈ 3,8 u). Flávio 07/11 ~19h, painel p1fast-grossura-pista-1815
// item 1 = A: a bolinha mede contra os 12 m reais, não contra o traço desenhado (22 u ≈ 35 m), que ficou só visual (item 2 = A).
export const ASFALTO_MEIA_U = PISTA_LARGURA_M / 2 * MAPA_U_POR_M;
// 09/11 (Flávio: «o carro nunca saiu da pista na realidade, então a marcação do limite está errada»): a BORDA DA POSIÇÃO sai
// dos dados, não do desenho. Medido nas 3 voltas limpas das gravações de 31/10 (fecham na chegada, cobrem a volta toda, sempre
// ≥ 80 km/h): 14h19 chega a 7,45 e 7,67 m da linha do meio; 16h35 (GPS menos preciso naquela tarde) a 11,17 m. Com a borda em
// 6 m o carro «saía» em 14–29% dos pontos de toda volta limpa. frac ±1 = 11,5 m (o maior medido, arredondado para cima em
// 0,5 m); na TV, frac ±1 = roda de fora na borda do asfalto (PisoCorrendo.meiaCaminhoDoCarro). Catraca:
// tests/node-smoke-tv-limite-pista.mjs (as voltas saem da pasta de gravações, não de lista).
export const POSICAO_LIMITE_M = 11.5;
export const POSICAO_LIMITE_U = POSICAO_LIMITE_M * MAPA_U_POR_M;
export const ESCAPE_MEIA_U = 15;           // meia largura da zebra/escape desenhada (stroke-width 30): além disso = fora da pista
                                            // (box, saída). Entre 3,8 u e 15 u o carro ainda conta na pista: a bolinha encosta na
                                            // borda (alem = true) — a linha desenhada e o GPS erram alguns metros (07/11 ~19h).
export const POSICAO_CENTRO_FRAC = 0.05;   // até 5% da meia largura de lado = no centro
export const FANTASMA_JANELA_FRAC = 0.005; // fantasma: buraco no GPS da volta maior que isso (~27 m) no corte = não inventa o ponto
export const VERDE_S = 4;                  // o anel verde pisca por isso depois que o carro fecha um trecho melhor que o melhor
const G0 = 9.80665;

/** Pontos do perfil de uma volta entre duas frações (com folga em metros antes do início). */
export function recorte(perfil, de, ate, antesM) {
  if (!perfil || !perfil.length) return null;
  const iEnt = perfil.findIndex(q => q.p >= de);
  if (iEnt < 0) return null;
  const dEnt = perfil[iEnt].d;
  const pts = perfil.filter(q => q.d >= dEnt - antesM && (q.p < ate || q.d < dEnt) && q.d <= dEnt + 2000);
  // só os pontos até a saída (o filtro por p falha na volta da chegada; corta pelo 1º ponto depois de "ate")
  const iSai = pts.findIndex(q => q.d > dEnt && q.p >= ate);
  const fim = iSai < 0 ? pts : pts.slice(0, iSai + 1);
  return fim.length >= 3 ? { pts: fim, dEnt } : null;
}

/** Medidas de freada e aceleração de UMA passagem (G medido). null sem zero do box. */
export function medirFrenagem(pts, dEnt) {
  const comG = pts.filter(q => q.gl != null);
  if (comG.length < 3) return { ok: false, motivo: 'sem G do RaceBox' };
  if (!comG.every(q => q.z === true)) return { ok: false, motivo: 'sem o zero do box (G não vale)' };
  let iMin = 0;
  comG.forEach((q, i) => { if (q.kmh != null && (comG[iMin].kmh == null || q.kmh < comG[iMin].kmh)) iMin = i; });
  let iIni = -1;
  for (let i = 0; i < iMin; i++) if (comG[i].gl < FREIO_G && comG[i + 1] && comG[i + 1].gl < FREIO_G) { iIni = i; break; }
  let iPico = -1;
  for (let i = 0; i <= iMin; i++) if (iPico < 0 || comG[i].gl < comG[iPico].gl) iPico = i;
  const freou = iIni >= 0;
  let soltouS = null, iSoltou = -1;
  if (freou) {
    // do FIM do patamar de pico (último ponto a 90% do pico) até soltar (> −0,1 G) ou chegar na mínima;
    // medir do 1º ponto do pico contaria a freada inteira e toda freada longa sairia "progressiva"
    let iFimPico = iPico;
    for (let i = iPico; i <= iMin; i++) if (comG[i].gl <= comG[iPico].gl * 0.9) iFimPico = i;
    let iSolta = iMin;
    for (let i = iFimPico; i <= iMin; i++) if (comG[i].gl > SOLTOU_G) { iSolta = i; break; }
    soltouS = r2(comG[iSolta].t - comG[iFimPico].t);
    iSoltou = iSolta;
  }
  let iRet = -1;
  for (let i = iMin; i < comG.length; i++) if (comG[i].gl > RETOMADA_G) { iRet = i; break; }
  let pAcel = null;
  for (let i = iMin; i < comG.length; i++) if (pAcel == null || comG[i].gl > pAcel) pAcel = comG[i].gl;
  const gMin = comG[iMin].gl;
  return {
    ok: true,
    freou,
    inicioFreadaM: freou ? r1(comG[iIni].d - dEnt) : null,      // negativo = antes da linha de entrada
    picoFreioG: freou ? r2(comG[iPico].gl) : null,
    freioNaMinimaG: r2(gMin),
    trail: freou && gMin < TRAIL_G,
    soltou: soltouS == null ? null : (soltouS >= SOLTOU_PROGRESSIVO_S ? 'progressivo' : 'de uma vez'),
    soltouS,
    soltouM: iSoltou >= 0 ? r1(comG[iSoltou].d - dEnt) : null,  // onde tirou o pé do freio (> −0,1 G) ou a mínima
    kmhMin: comG[iMin].kmh,
    minimaM: r1(comG[iMin].d - dEnt),
    retomadaM: iRet >= 0 ? r1(comG[iRet].d - dEnt) : null,      // onde voltou a acelerar
    picoAcelG: pAcel != null ? r2(pAcel) : null,
  };
}

/** Série reamostrada por distância (do começo do recorte até a saída), n pontos, valor de `campo`. */
export function serieDistancia(pts, dEnt, campo, n = PONTOS_SERIE) {
  const v = pts.filter(q => q[campo] != null);
  if (v.length < 2) return null;
  const d0 = v[0].d, d1 = v[v.length - 1].d;
  if (!(d1 > d0)) return null;
  const out = [];
  let j = 0;
  for (let k = 0; k < n; k++) {
    const d = d0 + (d1 - d0) * k / (n - 1);
    while (j < v.length - 2 && v[j + 1].d < d) j++;
    const a = v[j], b = v[j + 1];
    const f = b.d > a.d ? Math.min(1, Math.max(0, (d - a.d) / (b.d - a.d))) : 0;
    out.push({ m: r1(d - dEnt), v: r2(a[campo] + (b[campo] - a[campo]) * f) });
  }
  return out;
}

/** Medidas de uma volta fechada em todos os trechos de CURVA (cache por volta). */
function medirVolta(v, lista) {
  return lista.map((tr) => {
    if (tr.tipo !== 'curva' || !v.perfil) return null;
    const rc = recorte(v.perfil, tr.de, tr.ate, ANTES_DA_ENTRADA_M);
    if (!rc) return null;
    return {
      frenagem: medirFrenagem(rc.pts, rc.dEnt),
      serieG: serieDistancia(rc.pts, rc.dEnt, 'gl'),
      serieKmh: serieDistancia(rc.pts.filter(q => q.d >= rc.dEnt), rc.dEnt, 'kmh'),
    };
  });
}

/** G longitudinal de cada ponto pela variação da velocidade do GPS (diferença centrada). */
function gPelaVelocidade(perfil) {
  const out = new Array(perfil.length).fill(null);
  let a = 0, b = 0;
  for (let i = 0; i < perfil.length; i++) {
    if (perfil[i].kmh == null) continue;
    while (a < i && perfil[i].t - perfil[a + 1].t >= G_VEL_JANELA_S) a++;
    if (b < i) b = i;
    while (b < perfil.length - 1 && perfil[b].t - perfil[i].t < G_VEL_JANELA_S) b++;
    const pa = perfil[a], pb = perfil[b], dt = pb.t - pa.t;
    if (pa.kmh == null || pb.kmh == null || !(dt >= G_VEL_JANELA_S)) continue;
    out[i] = kmhParaMs(pb.kmh - pa.kmh) / dt / G0;
  }
  return out;
}

/** Pontos do perfil que valem na faixa: com posição e do lado certo da linha de chegada. */
function naVolta(perfil, fechada) {
  const dFim = perfil.length ? perfil[perfil.length - 1].d : 0;
  return (q) => q.p != null && !(q.d < FAIXA_PONTA_M && q.p > 0.5)        // ainda antes da linha
    && !(fechada && q.d > dFim - FAIXA_PONTA_M && q.p < 0.5);             // já depois da linha
}

/** Freadas de uma volta, só pela velocidade do GPS: cada queda de pico a vale (a queda só acaba quando a velocidade
 *  volta a subir FREADA_VOLTA_KMH — o ruído não abre um "V") que perdeu ≥ FREADA_QUEDA_KMH e chegou a desacelerar
 *  mais que FREIO_G; a freada vai do 1º ao último ponto da queda abaixo de FREADA_BORDA_G (o tirar o pé antes fica de
 *  fora). Na volta em curso, a queda ainda aberta no carro sai com aberta: true. */
export function zonasDeFreada(perfil, fechada) {
  if (!perfil || !perfil.length) return [];
  const g = gPelaVelocidade(perfil), vale = naVolta(perfil, fechada), out = [];
  const fechar = (iMx, iMn, aberta) => {
    const queda = perfil[iMx].kmh - perfil[iMn].kmh;
    if (queda < FREADA_QUEDA_KMH) return;
    let a = -1, b = -1, pico = 0;
    for (let i = iMx; i <= iMn; i++) {
      if (g[i] == null || !vale(perfil[i]) || g[i] > FREADA_BORDA_G) continue;
      if (a < 0) a = i;
      b = i; pico = Math.min(pico, g[i]);
    }
    if (a < 0 || pico > FREIO_G) return;
    out.push({ de: r3(perfil[a].p), ate: r3(perfil[b].p), kmhDe: r1(perfil[a].kmh), kmhAte: r1(perfil[b].kmh),
      quedaKmh: r1(queda), aberta });
  };
  let iMx = -1, iMn = -1, caindo = false;
  for (let i = 0; i < perfil.length; i++) {
    const q = perfil[i];
    if (q.kmh == null || !vale(q)) continue;
    if (iMx < 0) { iMx = i; continue; }
    if (!caindo) {
      if (q.kmh >= perfil[iMx].kmh) iMx = i;
      else if (q.kmh < perfil[iMx].kmh - FREADA_VOLTA_KMH) { caindo = true; iMn = i; }
    } else if (q.kmh < perfil[iMn].kmh) iMn = i;
    else if (q.kmh > perfil[iMn].kmh + FREADA_VOLTA_KMH) { fechar(iMx, iMn, false); caindo = false; iMx = i; }
  }
  if (caindo) fechar(iMx, iMn, !fechada);
  return out;
}

/** Buraco curto (≤ FAIXA_FINA_BURACO casas, com valor dos dois lados e antes de `ate`) vira reta entre os vizinhos. */
function taparBuracos(arr, ate, arred) {
  let ult = -1;
  for (let k = 0; k <= ate && k < arr.length; k++) {
    if (arr[k] == null) continue;
    const vao = k - ult - 1;
    if (ult >= 0 && vao > 0 && vao <= FAIXA_FINA_BURACO) {
      for (let j = ult + 1; j < k; j++) arr[j] = arred(arr[ult] + (arr[k] - arr[ult]) * (j - ult) / (k - ult));
    }
    ult = k;
  }
  return arr;
}

/** Linha fina da faixa: FAIXA_FINA casas de km/h médio e de G longitudinal médio (− freia, + acelera). Com o zero do box
 *  o G é o do acelerômetro do RaceBox (a mesma régua da barra e do mapa da freada); sem ele, o G pela velocidade do GPS. */
export function linhaFina(perfil, fechada) {
  const N = FAIXA_FINA, sk = new Array(N).fill(0), nk = new Array(N).fill(0), sg = new Array(N).fill(0), ng = new Array(N).fill(0), st = new Array(N).fill(0), nt = new Array(N).fill(0);
  if (!perfil || !perfil.length) return { kmh: new Array(N).fill(null), g: new Array(N).fill(null), ate: -1, gFonte: null, fase: '.'.repeat(N) };
  const vale = naVolta(perfil, fechada);
  const temZero = perfil.some(q => q.z === true && typeof q.gl === 'number');
  const gv = temZero ? null : gPelaVelocidade(perfil);
  let ate = -1;
  for (let i = 0; i < perfil.length; i++) {
    const q = perfil[i];
    if (!vale(q)) continue;
    const k = Math.min(N - 1, Math.floor(q.p * N));
    if (q.kmh != null) { sk[k] += q.kmh; nk[k]++; }
    if (typeof q.t === 'number') { st[k] += q.t; nt[k]++; }
    const g = temZero ? (q.z === true && typeof q.gl === 'number' ? q.gl : null) : gv[i];
    if (g != null && Number.isFinite(g)) { sg[k] += g; ng[k]++; }
    if (k > ate) ate = k;
  }
  const kmh = taparBuracos(sk.map((x, k) => (nk[k] ? r1(x / nk[k]) : null)), ate, r1);
  const g = taparBuracos(sg.map((x, k) => (ng[k] ? r2(x / ng[k]) : null)), ate, r2);
  return { kmh, g, ate, gFonte: temZero ? 'acelerometro' : 'velocidade', fase: fasesDaLinha(g, ate, kmh, st.map((x, k) => (nt[k] ? x / nt[k] : null))) };
}

/** Perfil da volta → casas por posição: km/h médio, o instante em que o carro chegou à casa e as freadas. */
function casasDaVolta(perfil, fechada) {
  const soma = new Array(FAIXA_BINS).fill(0), n = new Array(FAIXA_BINS).fill(0), tChegou = new Array(FAIXA_BINS).fill(null);
  const vale = naVolta(perfil, fechada);
  let ate = -1;
  for (const q of perfil) {
    if (!vale(q)) continue;
    const k = Math.min(FAIXA_BINS - 1, Math.floor(q.p * FAIXA_BINS));
    if (tChegou[k] == null) tChegou[k] = q.t;
    if (q.kmh != null) { soma[k] += q.kmh; n[k]++; }
    if (k > ate) ate = k;
  }
  return { kmh: soma.map((x, k) => (n[k] ? r1(x / n[k]) : null)), t: tChegou, ate, freadas: zonasDeFreada(perfil, fechada),
    fina: linhaFina(perfil, fechada) };
}

/** Fase do G longitudinal do quadro de tempo e da bolinha: freio pela régua do mapa (≤ G_FREIO), acel = ganhando
 *  velocidade (≥ TEMPO_ACEL_G), entre os dois = alivio. null sem G valendo (sem o zero do box). */
export function faseG(q) {
  if (!q || typeof q.gl !== 'number' || q.z !== true) return null;
  return q.gl <= G_FREIO ? 'freio' : (q.gl >= TEMPO_ACEL_G ? 'acel' : 'alivio');
}

/** Tempo em cada fase do G ao longo do perfil (soma o dt até o ponto, com teto). `acc` continua de onde parou. */
export function somarTempoG(perfil, acc) {
  const a = acc || { acelS: 0, forteS: 0, freioS: 0, alivioS: 0, semGS: 0, i: 1 };
  for (let i = Math.max(1, a.i); i < perfil.length; i++) {
    const dt = perfil[i].t - perfil[i - 1].t;
    if (!(dt > 0)) continue;
    const d = Math.min(dt, TEMPO_G_TETO_S), f = faseG(perfil[i]);
    if (f === 'freio') a.freioS += d; else if (f === 'alivio') a.alivioS += d; else if (f === 'acel') {
      a.acelS += d;
      if (perfil[i].gl >= G_ACEL) a.forteS += d;   // o verde do rastro do mapa
    } else a.semGS += d;
  }
  a.i = Math.max(1, perfil.length);
  return a;
}

/** Soma por fase → o que a tela mostra (segundos com 1 casa e % do tempo medido). */
function tempoGDe(n, a) {
  const medido = a.acelS + a.freioS + a.alivioS;
  if (!(medido > 0)) return { n, ok: false, motivo: a.semGS > 0 ? 'sem o zero do box (G não vale)' : 'sem pontos' };
  const pct = (x) => Math.round((x / medido) * 100);
  return { n, ok: true, acelS: r1(a.acelS), forteS: r1(a.forteS), freioS: r1(a.freioS), alivioS: r1(a.alivioS),
    semGS: r1(a.semGS), medidoS: r1(medido), acelPct: pct(a.acelS), fortePct: pct(a.forteS), freioPct: pct(a.freioS),
    alivioPct: pct(a.alivioS) };
}

const NUVEM_L = Math.round(NUVEM_G_LIMITE / NUVEM_G_PASSO);   // casas de cada lado do zero
/** Conta os pontos do perfil (só com o zero do box) nas casas da nuvem de G. `acc` continua de onde parou. Com desdeS/ateS
 *  (segundos desde a largada da volta, o q.t do perfil) só conta os pontos do trecho: desdeS ≤ q.t < ateS. Carro parado
 *  (km/h abaixo de PARADO_KMH — box, rodada) não conta: não é passagem, e enchia a casa do zero. */
export function somarNuvemG(perfil, acc, desdeS, ateS) {
  const a = acc || { casas: new Map(), total: 0, i: 0 };
  const c = (g) => Math.max(-NUVEM_L, Math.min(NUVEM_L, Math.round(g / NUVEM_G_PASSO)));
  for (let i = a.i; i < perfil.length; i++) {
    const q = perfil[i];
    if (q.z !== true || typeof q.gl !== 'number' || typeof q.ga !== 'number') continue;
    if ((desdeS != null && !(q.t >= desdeS)) || (ateS != null && !(q.t < ateS))) continue;
    if (typeof q.kmh === 'number' && q.kmh < PARADO_KMH) continue;
    const k = c(q.gl) * 1000 + c(q.ga);
    a.casas.set(k, (a.casas.get(k) || 0) + 1);
    a.total++;
  }
  a.i = perfil.length;
  return a;
}

/** Linha de uma volta fechada para medir de lado: pontos com posição do lado certo da chegada + metros por unidade do
 *  traçado (comprimento andado pelo GPS ÷ comprimento do desenho da mesma volta). */
function linhaDaVolta(v) {
  if (!v || !v.perfil || v.perfil.length < 10 || !(v.distM > 0)) return null;
  const vale = naVolta(v.perfil, true);
  const pts = v.perfil.filter(q => vale(q) && q.x != null && q.y != null);
  let xy = 0;
  for (let i = 1; i < pts.length; i++) xy += Math.hypot(pts[i].x - pts[i - 1].x, pts[i].y - pts[i - 1].y);
  return xy > 0 ? { n: v.n, pts, mPorXy: v.distM / xy } : null;
}

/** Lado do ponto (x, y do mapa) contra a linha central OFICIAL da pista (#track): unidades do mapa, com sinal — negativo =
 *  à ESQUERDA de quem anda (o traçado corre no sentido da volta e o y do Command Box é para baixo: produto vetorial
 *  negativo = esquerda). O segmento mais perto é o mesmo que dá a fração da volta (fracDe), então é o corte perpendicular
 *  onde o carro está desenhado no mapa. */
export function ladoNaPista(x, y) {
  if (x == null || y == null) return null;
  let m = Infinity, cruz = 0;
  for (let i = 1; i < POLILINHA.length; i++) {
    const a = POLILINHA[i - 1], b = POLILINHA[i];
    const vx = b[0] - a[0], vy = b[1] - a[1], sq = vx * vx + vy * vy;
    if (!sq) continue;
    let t = ((x - a[0]) * vx + (y - a[1]) * vy) / sq;
    t = t < 0 ? 0 : t > 1 ? 1 : t;
    const px = a[0] + t * vx, py = a[1] + t * vy, d2 = (x - px) * (x - px) + (y - py) * (y - py);
    if (d2 < m) { m = d2; cruz = vx * (y - py) - vy * (x - px); }
  }
  if (m === Infinity) return null;
  const d = Math.sqrt(m);
  return cruz < 0 ? -d : d;
}

/** Onde uma volta fechada passou no corte p da pista (fração desde a chegada): x, y do mapa interpolados entre os dois
 *  pontos do GPS daquela volta em volta de p. Buraco maior que FANTASMA_JANELA_FRAC = null (não inventa). */
export function pontoNoCorte(linha, p) {
  if (!linha || p == null || !linha.pts.length) return null;
  const pts = linha.pts;
  let lo = 0, hi = pts.length - 1;
  if (p <= pts[lo].p || p >= pts[hi].p) {
    const k = p <= pts[lo].p ? lo : hi;
    return Math.abs(pts[k].p - p) <= FANTASMA_JANELA_FRAC ? { x: pts[k].x, y: pts[k].y } : null;
  }
  while (hi - lo > 1) { const mid = (lo + hi) >> 1; if (pts[mid].p <= p) lo = mid; else hi = mid; }
  const a = pts[lo], b = pts[hi], dp = b.p - a.p;
  if (dp > FANTASMA_JANELA_FRAC) return null;
  const t = dp > 0 ? (p - a.p) / dp : 0;
  return { x: a.x + t * (b.x - a.x), y: a.y + t * (b.y - a.y) };
}

/** Pontos de uma volta FECHADA com G medido (zero do box) do lado certo da chegada, para achar o G num ponto da pista. */
export function linhaGDaVolta(v) {
  if (!v || !v.perfil || v.perfil.length < 10) return null;
  const vale = naVolta(v.perfil, true);
  const pts = v.perfil.filter(q => vale(q) && q.z === true && typeof q.gl === 'number' && typeof q.ga === 'number');
  return pts.length ? { n: v.n, pts } : null;
}
/** O G (l = longitudinal, a = lateral) que a volta tinha no ponto p da pista: interpola entre os 2 pontos com G em volta de
 *  p. Buraco maior que FANTASMA_JANELA_FRAC = null (não inventa). Mesma busca do pontoNoCorte. */
export function gNoCorte(linha, p) {
  if (!linha || p == null || !linha.pts.length) return null;
  const pts = linha.pts;
  let lo = 0, hi = pts.length - 1;
  if (p <= pts[lo].p || p >= pts[hi].p) {
    const k = p <= pts[lo].p ? lo : hi;
    return Math.abs(pts[k].p - p) <= FANTASMA_JANELA_FRAC ? { l: pts[k].gl, a: pts[k].ga } : null;
  }
  while (hi - lo > 1) { const mid = (lo + hi) >> 1; if (pts[mid].p <= p) lo = mid; else hi = mid; }
  const a = pts[lo], b = pts[hi], dp = b.p - a.p;
  if (dp > FANTASMA_JANELA_FRAC) return null;
  const t = dp > 0 ? (p - a.p) / dp : 0;
  return { l: r3(a.gl + t * (b.gl - a.gl)), a: r3(a.ga + t * (b.ga - a.ga)) };
}
/** Janela do trecho i numa volta fechada, em segundos desde a largada (o q.t do perfil): [desdeS, ateS). */
function janelaDoTrecho(v, i) {
  const tr = v && v.trechos ? v.trechos[i] : null;
  if (!tr || tr.inicioT == null || tr.fimT == null) return null;
  const t0 = v.trechos[0].inicioT;
  const ultimo = i === v.trechos.length - 1;
  return { desdeS: (tr.inicioT - t0) / 1000, ateS: ultimo ? Infinity : (tr.fimT - t0) / 1000 };
}

/** Ponto da freada contra a referência (dM = metros, − = pisou mais cedo): true = fora do ponto (mais de FREOU_NO_PONTO_M),
 *  false = no ponto, null = sem medida. Casa única: motivosDaPerda e o pacote da Frenagem (cerebro-tv-visoes.js). */
export function freouForaDoPonto(dM) {
  return typeof dM === 'number' && Number.isFinite(dM) ? Math.abs(dM) > FREOU_NO_PONTO_M : null;
}

function tom(difS) { return difS == null ? null : difS <= 0 ? 'ganhou' : difS < 0.1 ? 'perto' : 'perdeu'; }

// o porquê de uma passagem ter perdido para a referência, só com o que foi medido: mínima, saída e (com G medido nas
// duas) onde começou a frear. u/r = passagens {kmhMin, kmhSaida}; fu/fr = frenagens (medirFrenagem) ou null.
// Casa única do motivo — coach e quadro de curvas dizem a mesma coisa.
export function motivosDaPerda(u, r, fu, fr) {   // exportada para a catraca do erro 10 (tv-visoes seção 7)
  const motivos = [];
  if (!u || !r) return motivos;
  if (u.kmhMin != null && r.kmhMin != null && u.kmhMin < r.kmhMin - 1) motivos.push({ tipo: 'minima', texto: `mínima ${virg(r1(r.kmhMin - u.kmhMin))} km/h abaixo da sua melhor` });
  if (u.kmhSaida != null && r.kmhSaida != null && u.kmhSaida < r.kmhSaida - 1) motivos.push({ tipo: 'saida', texto: `saída ${virg(r1(r.kmhSaida - u.kmhSaida))} km/h mais lenta` });
  if (fu && fr && fu.ok && fr.ok && fu.inicioFreadaM != null && fr.inicioFreadaM != null) {
    const cedo = r1(fr.inicioFreadaM - fu.inicioFreadaM);
    if (cedo > 0 && freouForaDoPonto(cedo)) motivos.push({ tipo: 'freada', texto: `freou ${virg(cedo)} m mais cedo` });
  }
  return motivos;
}

/**
 * Plano do stint × o que o carro fez. `lido` = o que a porta de leitura devolveu:
 *   undefined → ainda não leu; null → nenhum plano gravado; { plano, dia, deHoje } → o último plano do carro.
 */
export function planoDoStint(lido, stint) {
  if (lido === undefined) return null;
  if (!lido || !lido.plano) return { tem: false };
  const pl = lido.plano;
  const paradas = (Array.isArray(pl.paradas) ? pl.paradas : []).filter(p => Number.isFinite(p && p.volta))
    .map(p => ({ volta: p.volta, motivo: p.motivo || 'box' })).sort((a, b) => a.volta - b.volta);
  const base = { tem: true, deHoje: !!lido.deHoje, dia: lido.dia || null, proposito: pl.proposito || null,
    foco: pl.foco || null, voltas: Number.isFinite(pl.voltas) ? pl.voltas : null, paradas,
    pneu: pl.tipoPneu && pl.tipoPneu !== 'desconhecido' ? pl.tipoPneu : null };
  if (!base.deHoje) return base;   // plano de outro dia: não se compara com o stint de hoje
  const feitas = stint ? stint.feitas : 0;
  const prox = paradas.find(p => p.volta > feitas) || null;
  return { ...base, feitas, faltam: base.voltas != null ? Math.max(0, base.voltas - feitas) : null,
    proximaParada: prox ? { ...prox, emVoltas: prox.volta - feitas } : null };
}

/**
 * REPLAY (11/11): o «hoje» do plano do stint é o DIA DA GRAVAÇÃO — o plano daquele dia vale para a reprise (a última volta
 * do plano vira RESFRIAMENTO como ao vivo). `dia` = 'AAAA-MM-DD' de Brasília (quandoDaSessao(id).dia, catalogo-replay.js);
 * sem dia (ao vivo) devolve a leitura como veio. TV do navegador e app chamam esta mesma.
 */
export function planoNoDia(lido, dia) {
  if (!dia || !lido || !lido.plano) return lido;
  return { ...lido, deHoje: !!lido.dia && lido.dia === dia };
}

/**
 * Cartão da VOLTA da TV (Flávio 11/11 17h11: «onde está escrito volta 1, você coloca box; e quando ele sai do box para
 * entrar na pista [...] aquecimento com aquela chuva vermelha [...]; e quando ele sai para a última volta, conforme o
 * planejamento do stint, você bota a chuva azul que é resfriando»). Casa única da decisão — navegador e app só pintam.
 *   'box'          carro parado no box (parada CONTADA pelo cérebro do GPS: abaixo de PARADO_KMH por PARADA_S)
 *   'aquecimento'  saiu do box e ainda não fechou a 1ª volta depois da parada (s.saidaDoBox); ou, antes da 1ª passagem
 *                  pela linha, o carro andando (a gravação de 31/10 começa com ele saindo do box a 15 km/h)
 *   'resfriamento' a volta em curso é a ÚLTIMA antes do box no plano de HOJE (próxima parada; sem parada, o total)
 *   'volta'        o resto (número da volta em curso)
 * @returns {{modo:'box'|'aquecimento'|'resfriamento'|'volta', n:number|null}}
 */
export function cartaoDaVolta(s, plano) {
  const n = s && s.voltaAtual && s.voltaAtual.n != null ? s.voltaAtual.n : null;
  if (!s) return { modo: 'volta', n };
  if (s.parado && s.parado.contada) return { modo: 'box', n };
  if (s.saidaDoBox) return { modo: 'aquecimento', n };
  if (n == null && s.fresco && s.agora && typeof s.agora.kmh === 'number') {   // antes da 1ª linha: saindo do box ou nele
    return { modo: s.agora.kmh >= PARADO_KMH ? 'aquecimento' : 'box', n };
  }
  if (n != null && plano && plano.tem && plano.deHoje) {
    const ultima = plano.proximaParada ? plano.proximaParada.volta : plano.voltas;
    if (Number.isFinite(ultima) && n === ultima) return { modo: 'resfriamento', n };
  }
  return { modo: 'volta', n };
}

/** Quantas linhas a coluna VOLTAS mostra de uma vez (o que cabe na altura dela na TV). */
export const COLUNA_VOLTAS_LINHAS = 12;
/** Quantas voltas ainda por fazer ficam à vista depois da volta em curso, quando o stint programado não cabe inteiro. */
export const COLUNA_VOLTAS_A_FRENTE = 3;

/**
 * Coluna VOLTAS da TV (Flávio 08/11): com stint programado PARA HOJE, as voltas já nascem numeradas de 1 até o total do plano
 * e vão sendo preenchidas conforme o carro fecha cada uma; sem plano de hoje, o modelo de sempre (só as voltas feitas, as
 * últimas 12). Plano de outro dia não conta, como em planoDoStint. Volta além do programado continua entrando na lista.
 * @returns {{programado:boolean, total:number|null, linhas:Array<{n:number, feita:boolean}>}} linha feita leva também os campos da volta do stint
 */
export function colunaDasVoltas(stint, plano) {
  const feitas = stint && Array.isArray(stint.voltas) ? stint.voltas : [];
  const prog = plano && plano.tem && plano.deHoje && Number.isFinite(plano.voltas) && plano.voltas > 0 ? plano.voltas : 0;
  if (!prog) return { programado: false, total: null, linhas: feitas.slice(-COLUNA_VOLTAS_LINHAS).map(v => ({ ...v, feita: true })) };
  const porN = new Map(feitas.map(v => [v.n, v]));
  const ultimaN = feitas.length ? feitas[feitas.length - 1].n : 0;
  const total = Math.max(prog, ultimaN);
  const fim = Math.min(total, Math.max(COLUNA_VOLTAS_LINHAS, ultimaN + 1 + COLUNA_VOLTAS_A_FRENTE));
  const linhas = [];
  for (let n = Math.max(1, fim - COLUNA_VOLTAS_LINHAS + 1); n <= fim; n++) {
    const v = porN.get(n);
    linhas.push(v ? { ...v, feita: true } : { n, feita: false });
  }
  return { programado: true, total, linhas };
}

/** Criar a casa (guarda o cache das voltas medidas). */
export function criarCerebroTvBlocosGps() {
  // chave dos caches: o número da volta; a volta de COMPARAÇÃO de outra sessão (replay, 08/11) traz chaveCache própria,
  // senão a V3 de outro dia herdaria as medidas da V3 desta sessão
  const kv = v => (v && v.chaveCache != null ? v.chaveCache : v.n);
  const cache = new Map();   // n da volta → medidas por trecho
  const casasMelhor = new Map();   // n da volta → casas da faixa (melhor volta e as anteriores)
  const tempoFechada = new Map();  // n da volta → tempo por fase do G
  const nuvemFechada = new Map();  // 'n:i' (volta:trecho) → nuvem de G daquela passagem
  const linhas = new Map();        // n da volta → linha para medir de lado
  const linhasG = new Map();       // n da volta → pontos com G (fantasma da nuvem)
  let nuvemTrecho = null;          // { chave: trecho + passagens somadas, casas, total } — refeita só quando muda
  let emCurso = null;              // { n, perfil, tempo } — a volta em curso, somada de onde parou
  let nuvemEmCurso = null;         // { n, perfil, i, desdeS, acc } — o trecho em curso da volta em curso

  function medidas(v, lista) {
    if (!cache.has(kv(v))) cache.set(kv(v), medirVolta(v, lista));
    return cache.get(kv(v));
  }
  function casasDe(v) {
    if (!casasMelhor.has(kv(v))) casasMelhor.set(kv(v), casasDaVolta(v.perfil, true));
    return casasMelhor.get(kv(v));
  }
  function linhaDe(v) {
    if (!linhas.has(kv(v))) linhas.set(kv(v), linhaDaVolta(v));
    return linhas.get(kv(v));
  }
  // a volta em curso: o perfil cresce no mesmo array; volta nova (ou array novo) recomeça a soma
  function somasEmCurso(s) {
    const pa = s.perfilAtual, n = s.voltaAtual ? s.voltaAtual.n : null;
    if (!pa || n == null) return null;
    if (!emCurso || emCurso.n !== n || emCurso.perfil !== pa || (emCurso.tempo && pa.length < emCurso.tempo.i)) {
      emCurso = { n, perfil: pa, tempo: null };
    }
    emCurso.tempo = somarTempoG(pa, emCurso.tempo);
    return emCurso;
  }

  function blocoTempoG(s, ultima, melhorV) {
    const ec = somasEmCurso(s);
    const daFechada = (v) => {
      if (!v || !v.perfil) return null;
      if (!tempoFechada.has(kv(v))) tempoFechada.set(kv(v), tempoGDe(v.n, somarTempoG(v.perfil)));
      return tempoFechada.get(kv(v));
    };
    const atual = ec ? tempoGDe(ec.n, ec.tempo) : null;
    if (!atual && !ultima && !melhorV) return null;
    return { regua: { freioG: G_FREIO, acelG: TEMPO_ACEL_G, forteG: G_ACEL }, fonte: 'G do RaceBox (sem sensor de pedal)',
      atual, ultima: daFechada(ultima), melhor: daFechada(melhorV) };
  }

  // nuvem de G do TRECHO EM CURSO (o porquê no cabeçalho, bloco nuvemG): as passagens que valem deste trecho + a volta em
  // curso desde que entrou nele; fantasma = o G da melhor passagem válida do trecho no ponto da pista onde o carro está
  function blocoNuvemG(s, voltas, refDoTrecho) {
    const cg = s.circuloG || {};
    const vivo = cg.vivo || null;
    const lista = (s.trechos && s.trechos.lista) || [];
    const va = s.voltaAtual || null, pa = s.perfilAtual;
    const i = va && va.trechoAtual != null && lista[va.trechoAtual - 1] ? va.trechoAtual - 1 : null;
    const base = { passo: NUVEM_G_PASSO, limiteG: NUVEM_G_LIMITE, vivo };
    if (i == null) {
      if (!vivo) return null;
      const motivo = !lista.length ? 'sem trechos cadastrados nesta pista' : 'aguardando o carro cruzar a chegada';
      return { ...base, trecho: null, rotulo: motivo, passagens: 0, total: 0, maxN: 0, celulas: [], ghost: null, semFantasma: null };
    }
    const tr = lista[i];
    // passagens fechadas que valem neste trecho (cada uma contada uma vez e guardada)
    const fechadas = voltas.filter(v => v.perfil && v.trechos && trechoVale(v, i));   // erros 1 e 3: validade por trecho
    const chave = i + '|' + fechadas.map(v => v.n).join(',');
    if (!nuvemTrecho || nuvemTrecho.chave !== chave) {
      const casas = new Map();
      let total = 0;
      for (const v of fechadas) {
        const k = v.n + ':' + i;
        if (!nuvemFechada.has(k)) {
          const j = janelaDoTrecho(v, i);
          nuvemFechada.set(k, j ? somarNuvemG(v.perfil, null, j.desdeS, j.ateS) : null);
        }
        const nv = nuvemFechada.get(k);
        if (!nv) continue;
        nv.casas.forEach((c, kk) => casas.set(kk, (casas.get(kk) || 0) + c));
        total += nv.total;
      }
      nuvemTrecho = { chave, casas, total };
    }
    // a volta em curso, só desde a entrada no trecho em curso (soma de onde parou; trecho novo recomeça)
    let ec = null;
    if (pa && va) {
      const desdeS = (va.trechos || []).reduce((a, x) => a + x.tempoS, 0);
      if (!nuvemEmCurso || nuvemEmCurso.n !== va.n || nuvemEmCurso.perfil !== pa || nuvemEmCurso.i !== i
        || pa.length < nuvemEmCurso.acc.i) {
        nuvemEmCurso = { n: va.n, perfil: pa, i, desdeS, acc: null };
      }
      nuvemEmCurso.acc = somarNuvemG(pa, nuvemEmCurso.acc, nuvemEmCurso.desdeS);
      ec = nuvemEmCurso.acc;
    }
    const casas = new Map(nuvemTrecho.casas);
    if (ec) ec.casas.forEach((c, k) => casas.set(k, (casas.get(k) || 0) + c));
    const total = nuvemTrecho.total + (ec ? ec.total : 0);
    const celulas = [];
    let maxN = 0;
    casas.forEach((c, k) => {
      const il = Math.round(k / 1000), ia = k - il * 1000;
      celulas.push([r2(il * NUVEM_G_PASSO), r2(ia * NUVEM_G_PASSO), c]);
      if (c > maxN) maxN = c;
    });
    // intensidade de exibição 0–1 = raiz(pontos ÷ casa mais cheia): a borda rala da nuvem aparece; a TV só pinta (catraca gps-tv
    // proíbe conta na camada da tela)
    for (const cl of celulas) cl.push(maxN ? r2(Math.sqrt(cl[2] / maxN)) : 0);
    const passagens = fechadas.filter(v => { const nv = nuvemFechada.get(v.n + ':' + i); return nv && nv.total > 0; }).length
      + (ec && ec.total > 0 ? 1 : 0);
    // fantasma: o G da melhor passagem válida deste trecho (referência única) no ponto da pista do carro agora
    let ghost = null, semFantasma = null;
    const ref = refDoTrecho(i);
    const q = pa && pa.length ? pa[pa.length - 1] : null;
    if (!ref) semFantasma = 'falta uma passagem válida fechada';
    else if (!q || q.p == null) semFantasma = 'sem ponto do carro na volta em curso';
    else {
      if (!linhasG.has(kv(ref))) linhasG.set(kv(ref), linhaGDaVolta(ref));
      const g = gNoCorte(linhasG.get(kv(ref)), q.p);
      if (g) ghost = { volta: ref.n, l: g.l, a: g.a };
      else semFantasma = 'a v' + ref.n + ' não registrou G neste ponto';
    }
    const nome = tr.nome || ('Trecho ' + (i + 1));
    return { ...base, trecho: { i: i + 1, nome }, rotulo: nome + ' · ' + passagens + (passagens === 1 ? ' passagem' : ' passagens'),
      passagens, total, maxN, voltas: passagens,
      celulas,   // [G longitudinal, G lateral, pontos, intensidade 0–1] — só com o zero do box, só deste trecho
      ghost, semFantasma };
  }

  // posição na pista (Flávio 07/11 01h06 — o porquê no cabeçalho, bloco posicao): o carro na largura do asfalto desenhado,
  // no corte da pista onde ele está; fantasma = a melhor passagem do trecho em curso no mesmo corte; verde = acabou de fechar
  // um trecho melhor que a melhor passagem. Com o carro fora da pista desenhada (box, saída) não se mede.
  // Antes de o carro cruzar a 1ª chegada (página aberta no meio da sessão) não há volta em curso: a bolinha sai do ponto de
  // agora do cérebro do GPS (s.pontoAgora), sem fantasma e sem verde — antes a TV ficava «aguardando o carro na pista» até a
  // chegada (51–71 s ao abrir, medido ao vivo em 07/11).
  function blocoPosicao(s, melhorV, refDoTrecho) {
    const pa = s.perfilAtual, va = s.voltaAtual || null;
    const q = va && pa && pa.length ? pa[pa.length - 1] : s.pontoAgora;
    if (!q) return null;
    const mPorU = melhorV && melhorV.distM > 0 ? melhorV.distM / COMPRIMENTO : null;   // metros por unidade do mapa
    const base = { base: 'pista do mapa', meiaU: ASFALTO_MEIA_U, meiaM: mPorU ? r1(ASFALTO_MEIA_U * mPorU) : null,
      limiteU: r2(POSICAO_LIMITE_U), limiteM: POSICAO_LIMITE_M,
      fresco: !!s.fresco, fase: faseG(q), p: q.p,
      gl: q.z === true && typeof q.gl === 'number' ? r2(q.gl) : null };   // força da fase: a luz sob o carro na TV (08/11)
    const u = ladoNaPista(q.x, q.y);
    if (u == null || Math.abs(u) > ESCAPE_MEIA_U) return { ...base, carro: null, ghost: null, verde: null, motivo: 'fora da pista do mapa (box ou saída)' };
    const ponto = (w) => ({ u: r1(w), frac: r3(Math.max(-1, Math.min(1, w / POSICAO_LIMITE_U))), m: mPorU ? r1(w * mPorU) : null,
      alem: Math.abs(w) > POSICAO_LIMITE_U });
    const carro = { ...ponto(u), lado: Math.abs(u) <= POSICAO_CENTRO_FRAC * POSICAO_LIMITE_U ? 'centro' : u < 0 ? 'esquerda' : 'direita' };
    const lista = (s.trechos && s.trechos.lista) || [];
    // sem volta em curso com volta válida guardada não acontece no cérebro do GPS (a 1ª chegada abre a volta antes de qualquer
    // volta fechar); se acontecer, o motivo diz a verdade em vez de «falta volta»
    let ghost = null, semFantasma = !melhorV ? 'falta uma volta válida fechada' : !va ? 'o carro ainda não cruzou a chegada nesta tela' : null;
    if (melhorV && va) {
      const i = va.trechoAtual != null ? va.trechoAtual - 1 : null;
      const ref = i != null && lista[i] ? refDoTrecho(i) : null;   // a melhor passagem válida do trecho (s.referencia)
      const como = ref ? 'melhor passagem do trecho' : 'melhor volta';
      const vg = ref || melhorV;
      const xy = pontoNoCorte(linhaDe(vg), q.p);
      const ug = xy ? ladoNaPista(xy.x, xy.y) : null;
      if (ug != null && Math.abs(ug) <= ESCAPE_MEIA_U) {
        ghost = { volta: vg.n, como, trecho: ref ? { i: i + 1, nome: lista[i].nome, tempoS: ref.trechos[i].tempoS } : null, ...ponto(ug) };
      } else {
        // há volta válida, mas a passagem dela neste corte não cabe na pista do mapa (ex.: a saída do box contando como válida)
        // ou ela não tem ponto aqui (buraco no GPS, ou a volta entrou no box antes deste ponto): diz isso, em vez de «falta volta»
        // (medido ao vivo em 07/11, aba do meu controle; «não tem GPS» saiu porque a v2 da gravação tinha GPS e ia para o box)
        semFantasma = xy ? 'a v' + vg.n + ' passou fora da pista do mapa neste ponto' : 'a v' + vg.n + ' não registrou passagem neste ponto';
      }
    }
    // verde: o último trecho que esta volta fechou × a melhor passagem dele entre as voltas válidas (s.trechos.validas.melhoresS)
    // — regra única em trecho-dourado.js (09/11). ouro = a MESMA regra por OURO_S (7 s): o trecho dourado do mapa da TV.
    const verde = recordeDoTrecho(s, VERDE_S);
    const r = recordeDoTrecho(s, OURO_S);
    const ouro = r ? { ...r, durS: OURO_S } : null;
    return { ...base, carro, ghost, semFantasma: ghost ? null : semFantasma, verde, ouro };
  }
  // REFERÊNCIA ÚNICA (07/11, erro 2): a melhor volta válida e a melhor passagem válida de cada trecho vêm prontas do
  // cérebro do GPS (s.referencia); aqui só se acha o objeto da volta (com perfil e trechos) pelo número.
  // Replay com comparação (08/11, cerebro/comparacao-replay.js): a referência pode ser uma volta de OUTRA sessão — ela
  // vem com o objeto pronto (ref.volta / ref.trechos[i].volta), porque não está em s.voltas.
  function referenciaDe(s) {
    const voltas = s.voltas || [], ref = s.referencia || null;
    const daVolta = (n) => (n == null ? null : voltas.find(v => v.n === n) || null);
    return { melhorV: ref ? ref.volta || daVolta(ref.n) : null,
      refDoTrecho: (i) => { const r = ref && ref.trechos ? ref.trechos[i] : null; return r ? r.volta || daVolta(r.n) : null; } };
  }
  /** Só o bloco de posição, para a TV pintar a bolinha no compasso do GPS: o perfil da volta em curso do snapshot é o
   *  mesmo array que o cérebro do GPS segue enchendo (e, antes da 1ª chegada, s.pontoAgora é o mesmo objeto que ele segue
   *  mudando), então o ponto lido é o do carro agora. */
  function posicao(s) {
    if (!s) return null;
    const { melhorV, refDoTrecho } = referenciaDe(s);
    return blocoPosicao(s, melhorV, refDoTrecho);
  }

  const memoFaixa = new WeakMap();   // máx/mín de km/h por perfil de volta fechada (não muda)
  /** s = snapshot do cerebro-gps-tv (guardarVoltas: true). */
  function pacote(s, opts = {}) {
    if (!s) return null;
    const voltas = s.voltas || [];
    const lista = (s.trechos && s.trechos.lista) || [];
    const melhor = s.melhorVolta;   // a melhor volta VÁLIDA (referência única do cérebro do GPS)
    const tempos = voltas.filter(v => !v.descarte).map(v => v.tempoS);   // média e total: só as voltas que valem
    const refS = s.referencia || null;
    const stint = {
      voltaAtual: s.voltaAtual ? s.voltaAtual.n : null,
      decorridoVoltaS: s.voltaAtual ? s.voltaAtual.decorridoS : null,
      feitas: voltas.length,
      nValidas: tempos.length,
      voltas: voltas.map((v, i) => ({ n: v.n, tempoS: v.tempoS, deltaS: melhor ? r3(v.tempoS - melhor.tempoS) : null,
        melhor: !!melhor && v.n === melhor.n, ultima: i === voltas.length - 1, descarte: v.descarte || null })),
      melhor: melhor ? { n: melhor.n, tempoS: melhor.tempoS } : null,
      ultimaS: voltas.length ? voltas[voltas.length - 1].tempoS : null,
      mediaS: tempos.length ? r3(tempos.reduce((a, b) => a + b, 0) / tempos.length) : null,
      totalS: tempos.length ? r3(tempos.reduce((a, b) => a + b, 0)) : null,
      consistencia: s.consistencia || null,   // repassa a conta do cérebro do GPS (a tela do stint só exibe)
      // a ideal ÚNICA do cérebro do GPS: pelos trechos (melhor passagem válida de cada um); sem trechos, pelos setores
      idealS: refS && refS.idealS != null ? refS.idealS : (s.voltaIdealS != null ? s.voltaIdealS : null),
      idealComo: refS ? refS.idealComo || null : null,
    };
    let acum = 0;
    const deltaAcum = {
      contra: 'melhor volta válida',
      // a volta que não vale fica na lista com o Δ dela, mas não soma no acumulado
      voltas: stint.voltas.map(v => { if (!v.descarte) acum += v.deltaS || 0; return { n: v.n, deltaS: v.deltaS, acumS: r3(acum), valida: !v.descarte }; }),
      ultimaDeltaS: s.deltaUltimaS != null ? s.deltaUltimaS : null,
      ultimaN: s.ultimaValidaN != null ? s.ultimaValidaN : null,
    };

    // a curva da vez: o trecho atual se for curva; numa reta, a curva seguinte
    let iCurva = -1;
    if (lista.length) {
      const atual = s.voltaAtual && s.voltaAtual.trechoAtual ? s.voltaAtual.trechoAtual - 1 : 0;
      for (let k = 0; k < lista.length; k++) {
        const i = (atual + k) % lista.length;
        if (lista[i].tipo === 'curva') { iCurva = i; break; }
      }
    }
    let curva = null;
    // referência e "última" só entre as voltas que VALEM (Flávio 28/10, item 6 do painel p1fast-mapa-tv-2045: descartar a
    // volta de aquecimento e a de resfriamento — o cérebro do GPS marca v.descarte; parada também não vale)
    const validas = voltas.filter(v => !v.descarte);
    const ultima = validas.length ? validas[validas.length - 1] : null;
    const { melhorV, refDoTrecho } = referenciaDe(s);
    if (iCurva >= 0) {
      const tr = lista[iCurva];
      curva = { i: iCurva + 1, nome: tr.nome, tipoCurva: tr.tipoCurva || null, passagem: null, frenagem: null, vmin: null };
      // referência = a melhor passagem VÁLIDA deste trecho (s.referencia.trechos)
      const ref = refDoTrecho(iCurva);
      if (ultima && ultima.trechos && ref) {
        const u = ultima.trechos[iCurva], r = ref.trechos[iCurva];
        const dif = (a, b) => (a != null && b != null ? r1(a - b) : null);
        const difS = r3(u.tempoS - r.tempoS);
        curva.passagem = {
          volta: ultima.n, refVolta: ref.n, ehRef: ref === ultima,   // o MESMO objeto (comparação de outra sessão pode ter o mesmo número)
          entrada: { kmh: u.kmhEntrada, ref: r.kmhEntrada, delta: dif(u.kmhEntrada, r.kmhEntrada) },
          minima: { kmh: u.kmhMin, ref: r.kmhMin, delta: dif(u.kmhMin, r.kmhMin) },
          saida: { kmh: u.kmhSaida, ref: r.kmhSaida, delta: dif(u.kmhSaida, r.kmhSaida) },
          tempoS: u.tempoS, refTempoS: r.tempoS, difS, tom: tom(difS),
        };
        const mu = medidas(ultima, lista)[iCurva], mr = medidas(ref, lista)[iCurva];
        if (mu) {
          const fu = mu.frenagem, fr = mr ? mr.frenagem : null;
          curva.frenagem = fu.ok ? {
            ...fu,
            ref: fr && fr.ok ? fr : null,
            freouAntesM: fr && fr.ok && fu.inicioFreadaM != null && fr.inicioFreadaM != null ? r1(fr.inicioFreadaM - fu.inicioFreadaM) : null,
            serie: mu.serieG, serieRef: mr ? mr.serieG : null,
          } : { ok: false, motivo: fu.motivo };
          curva.vmin = { kmh: u.kmhMin, ref: r.kmhMin, delta: dif(u.kmhMin, r.kmhMin),
            serie: mu.serieKmh, serieRef: mr ? mr.serieKmh : null };
        }
      }
    }

    // coach: a maior perda da última volta e o motivo medido
    let coach = null;
    const perdas = (s.trechos && s.trechos.validas && s.trechos.validas.perdasUltima) || [];
    const maior = perdas.find(p => lista[p.i - 1] && lista[p.i - 1].tipo === 'curva') || perdas[0] || null;
    if (maior && ultima && ultima.trechos) {
      const i = maior.i - 1;
      const ref = refDoTrecho(i);
      const u = ultima.trechos[i], r = ref ? ref.trechos[i] : null;
      const mu = r && lista[i].tipo === 'curva' ? medidas(ultima, lista)[i] : null;
      const mr = mu && ref ? medidas(ref, lista)[i] : null;
      const motivos = motivosDaPerda(u, r, mu && mu.frenagem, mr && mr.frenagem);
      coach = { trecho: maior.i, nome: maior.nome, perdeuS: maior.difS, volta: ultima.n, refVolta: ref ? ref.n : null,
        frase: `${maior.nome}: perdeu ${String(maior.difS.toFixed(2)).replace('.', ',')} s`, motivos };
    }

    // faixa: a volta inteira (atual × melhor)
    const vMelhor = melhorV;
    const perfilAtual = s.perfilAtual && s.perfilAtual.length ? s.perfilAtual : null;
    let faixa = null;
    // as últimas voltas fechadas, a mais nova primeiro (Flávio 06/11: constância das últimas três)
    const anteriores = voltas.filter(v => v.perfil).slice(-ANTERIORES_N).reverse()
      .map(v => ({ n: v.n, tempoS: v.tempoS, valida: !v.descarte, descarte: v.descarte || null, kmh: casasDe(v).kmh }));
    if (perfilAtual || (vMelhor && vMelhor.perfil) || anteriores.length) {
      const cm = vMelhor && vMelhor.perfil ? casasDe(vMelhor) : null;
      const ca = perfilAtual && s.voltaAtual ? casasDaVolta(perfilAtual, false) : null;
      let delta = null, deltaAgoraS = null;
      if (ca && cm && ca.ate >= 0) {
        delta = new Array(FAIXA_BINS).fill(null);
        for (let k = 0; k <= ca.ate; k++) if (ca.t[k] != null && cm.t[k] != null) { delta[k] = r3(ca.t[k] - cm.t[k]); deltaAgoraS = delta[k]; }
      }
      const ultP = perfilAtual ? perfilAtual[perfilAtual.length - 1].p : null;
      faixa = {
        casas: FAIXA_BINS,
        // erro 7 (07/11): tamanho de cada casa em metros, pela distância MEDIDA da melhor volta (a mesma de blocoPosicao).
        // Em Brasília ~27 m: a marca de freada da faixa é aproximada a esse tanto; o ponto de freada medido é a Frenagem.
        casaM: vMelhor && vMelhor.distM > 0 ? Math.round(vMelhor.distM / FAIXA_BINS) : null,
        fonte: 'gps',   // velocidade do GPS do RaceBox (Flávio 28/10: "só vamos usar o GPS do RaceBox")
        melhor: cm ? { n: vMelhor.n, tempoS: vMelhor.tempoS, kmh: cm.kmh, freadas: cm.freadas } : null,
        atual: ca ? { n: s.voltaAtual.n, kmh: ca.kmh, ate: ca.ate, freadas: ca.freadas } : null,
        anteriores,
        cursor: ca && ca.ate >= 0 && ultP != null ? ultP : null,
        delta, deltaAgoraS,
        curvas: lista.filter(tr => tr.tipo === 'curva').map(tr => ({ nome: tr.nome, de: tr.de, ate: tr.ate })),
        // linha fina (09/11): o desenho usa esta para a melhor e a atual; sem ela, as casas de cima
        // Traço da atual: vermelho quando o G está abaixo de freioG (SOLTOU_G, a régua do mapa da freada), azul fora;
        // largura = base + extra × min(1, |G| / gCheio) — engrossa no freio forte e afina ao soltar (trail braking).
        fina: (cm || ca) ? {
          casas: FAIXA_FINA, gCheio: FAIXA_G_CHEIO, freioG: SOLTOU_G,
          melhor: cm ? { kmh: cm.fina.kmh, g: cm.fina.g, gFonte: cm.fina.gFonte, fase: cm.fina.fase } : null,
          atual: ca ? { kmh: ca.fina.kmh, g: ca.fina.g, ate: ca.fina.ate, gFonte: ca.fina.gFonte, fase: ca.fina.fase } : null,
        } : null,
      };
    }

    const quadro = montarQuadro(s, lista, ultima, vMelhor, refDoTrecho, faixa, stint);
    // topo do quadro (Flávio 07/11): maior/menor velocidade de todas as voltas na regulagem atual e da melhor volta —
    // a conta é de velocidades-extremas.js; opts.historicoVel = a leitura de web/cockpit/historico-velocidades.js
    if (quadro) quadro.velocidades = velocidadesExtremas({ voltas, melhor: vMelhor, historico: opts.historicoVel, memo: memoFaixa,
      emCurso: s.perfilAtual, antesDaLinha: s.perfilAntesDaLinha, curvas: lista.filter(tr => tr.tipo === 'curva') });   // 08/11: já na 1ª volta, subindo conforme anda
    // painel da Força G (Flávio 07/11 ~18h5x): só o Δ da última curva fechada × a melhor passagem de TODOS os tempos dela
    // na regulagem atual — a conta é de delta-trecho-historico.js (mesmo histórico opts.historicoVel)
    if (quadro) quadro.deltaTrecho = deltaDoTrecho(s, opts.historicoVel);
    const plano = planoDoStint(opts.plano, stint);
    return { stint, deltaAcum, curva, coach, faixa, quadro,
      plano,
      colunaVoltas: colunaDasVoltas(stint, plano),
      cartaoVolta: cartaoDaVolta(s, plano),
      tempoG: blocoTempoG(s, ultima, vMelhor), nuvemG: blocoNuvemG(s, voltas, refDoTrecho),
      posicao: blocoPosicao(s, vMelhor, refDoTrecho) };
  }

  // quadro: uma linha por CURVA, na ordem da volta — MELHOR (a melhor passagem VÁLIDA da curva, s.referencia.trechos —
  // 07/11, referência única) × ÚLTIMA (a mais recente: desta volta se o carro já saiu da curva, senão da última volta
  // válida) e a diferença; na curva em que o carro está, o progresso e a trilha (onde freou e onde não, pelas freadas da
  // faixa da volta em curso). Soma das diferenças = quanto a ÚLTIMA falta para a ideal pelas curvas.
  function montarQuadro(s, lista, ultimaV, vMelhor, refDoTrecho, faixa, stint) {
    if (!lista.length) return null;
    const at = s.voltaAtual, feitos = (at && at.trechos) || [];
    const iAgora = at && at.trechoAtual ? at.trechoAtual - 1 : null;
    const passagem = (m, fr) => (m ? { entrada: m.kmhEntrada, freadaM: fr && fr.ok && fr.inicioFreadaM != null ? fr.inicioFreadaM : null,
      vmin: m.kmhMin, saida: m.kmhSaida, tempoS: m.tempoS } : null);
    let somaDeltaS = null;
    const curvas = [];
    lista.forEach((tr, i) => {
      if (tr.tipo !== 'curva') return;
      const agora = !!at && iAgora === i;
      let u = null, uN = null, uFr = null, aoVivo = false;
      if (feitos[i] || (agora && at.trechoAgora)) {
        // já feita nesta volta, ou AO VIVO (Flávio 28/10, item 3 de p1fast-tv-quadro-melhorias-1425: "a linha ÚLTIMA da
        // curva em que o carro está mostra a passagem atual — entrada assim que entra, mínima baixando em tempo real")
        aoVivo = !feitos[i];
        u = aoVivo ? { kmhEntrada: at.trechoAgora.kmhEntrada, kmhMin: at.trechoAgora.kmhMin, kmhSaida: null, tempoS: null } : feitos[i];
        uN = at.n;
        const rc = s.perfilAtual ? recorte(s.perfilAtual, tr.de, tr.ate, ANTES_DA_ENTRADA_M) : null;
        uFr = rc ? medirFrenagem(rc.pts, rc.dEnt) : null;
      } else if (ultimaV && ultimaV.trechos) {
        u = ultimaV.trechos[i]; uN = ultimaV.n;
        const mu = medidas(ultimaV, lista)[i]; uFr = mu ? mu.frenagem : null;
      }
      const ref = refDoTrecho(i);   // a melhor passagem válida desta curva
      const mr = ref ? medidas(ref, lista)[i] : null;
      const pu = passagem(u, uFr), pm = passagem(ref ? ref.trechos[i] : null, mr ? mr.frenagem : null);
      const ehRef = !!(pu && ref && uN === ref.n && (s.voltas || []).indexOf(ref) >= 0);   // comparação de outra sessão nunca é «a própria»
      let delta = null;
      if (pu && pm && !ehRef) {
        delta = {};
        // ao vivo só a entrada (e a freada) já são definitivas: a mínima ainda pode baixar, saída e tempo nem existem —
        // diferença de número que ainda vai mudar não se mostra
        for (const k of Object.keys(pu)) delta[k] = pu[k] != null && pm[k] != null && (!aoVivo || k === 'entrada' || k === 'freadaM')
          ? (k === 'tempoS' ? r3 : r1)(pu[k] - pm[k]) : null;
        if (delta.tempoS != null) somaDeltaS = r3((somaDeltaS || 0) + delta.tempoS);
      }
      let progresso = null, trilha = null;
      if (agora && faixa && faixa.cursor != null) {
        const vol = (a, b) => (b >= a ? b - a : b + 1 - a);   // curva que cruza a chegada
        const vao = vol(tr.de, tr.ate) || 1;
        progresso = Math.max(0, Math.min(1, vol(tr.de, faixa.cursor) / vao));
        // trilha: casas da faixa da volta em curso entre a entrada e o carro, juntando as seguidas de mesmo tom;
        // 'freia' = a casa está dentro de uma freada da volta em curso, senão 'acelera'
        if (faixa.atual) {
          const n = faixa.casas, kmh = faixa.atual.kmh, fr = faixa.atual.freadas;
          trilha = [];
          const k0 = Math.floor(tr.de * n), nk = Math.max(1, Math.round(progresso * vao * n));
          for (let j = 0; j < nk; j++) {
            const k = (k0 + j) % n;
            if (k > faixa.atual.ate || kmh[k] == null) continue;
            const freia = fr.some(z => k >= Math.floor(z.de * n) && k <= Math.floor(z.ate * n));
            const t = freia ? 'freia' : 'acelera', de = r3(Math.min(1, j / (vao * n)));   // fração da curva
            if (!trilha.length || trilha[trilha.length - 1].tom !== t) trilha.push({ de, tom: t });
          }
        }
      }
      curvas.push({ i: i + 1, nome: tr.nome, estado: agora ? 'agora' : u ? 'feita' : 'aguardando',
        ultimaVolta: uN, refVolta: ref ? ref.n : null, ehRef, aoVivo, maisPerdeu: false, melhor: pm, ultima: pu, delta, progresso, trilha });
    });
    // onde mais perdeu (Flávio 28/10, item 2 de p1fast-tv-quadro-melhorias-1425): a curva em que a ÚLTIMA VOLTA VÁLIDA
    // fechada mais perdeu para a MELHOR do quadro (a mesma referência da coluna MELHOR, por curva — o número bate com a
    // linha) e o motivo medido, no formato «<curva>: perdeu X s — mínima N km/h abaixo da sua melhor». Sem perda → nada.
    let perda = null;
    if (ultimaV && ultimaV.trechos) {
      lista.forEach((tr, i) => {
        const ref = refDoTrecho(i);
        if (tr.tipo !== 'curva' || !ref || ref === ultimaV || !ultimaV.trechos[i] || !ref.trechos[i]) return;
        const difS = r3(ultimaV.trechos[i].tempoS - ref.trechos[i].tempoS);
        if (difS > 0 && (perda == null || difS > perda.perdeuS)) perda = { i: i + 1, nome: tr.nome, perdeuS: difS, ref };
      });
      if (perda) {
        const ref = perda.ref, k = perda.i - 1, mu = medidas(ultimaV, lista)[k], mr = medidas(ref, lista)[k];
        const motivos = motivosDaPerda(ultimaV.trechos[k], ref.trechos[k], mu && mu.frenagem, mr && mr.frenagem);
        delete perda.ref;
        perda = { ...perda, volta: ultimaV.n, refVolta: ref.n, motivos,
          frase: `${perda.nome}: perdeu ${virg(perda.perdeuS.toFixed(2))} s` + (motivos.length ? ' — ' + motivos.map(m => m.texto).join(' · ') : '') };
        curvas.find(c => c.i === perda.i).maisPerdeu = true;
      }
    }
    return {
      perda,
      volta: at ? { n: at.n, decorridoS: at.decorridoS, deltaAgoraS: faixa ? faixa.deltaAgoraS : null } : null,
      kmh: s.fresco && s.agora && typeof s.agora.kmh === 'number' ? r1(s.agora.kmh) : null,
      ultimaS: stint.ultimaS, melhor: vMelhor ? { n: vMelhor.n, tempoS: vMelhor.tempoS } : null, refVolta: vMelhor ? vMelhor.n : null,
      voltasFechadas: stint.feitas,   // > 0 sem referência = só voltas descartadas até agora (a tela diz "sem volta válida")
      idealTrechosS: s.trechos && s.trechos.validas ? s.trechos.validas.voltaIdealS : null,
      somaDeltaS, curvas,
    };
  }

  return { pacote, posicao };
}

export default { criarCerebroTvBlocosGps, medirFrenagem, serieDistancia, planoDoStint, colunaDasVoltas, zonasDeFreada,
  faseG, somarTempoG, somarNuvemG, ladoNaPista, pontoNoCorte };
