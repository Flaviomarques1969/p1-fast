// ============================================================================
// CÉREBRO GPS DA TV — item 5 da ordem do GPS aprovada pelo Flávio em 27/10/2026
// (painel p1fast-gps-funcoes-0850): "TV do box: mapa ao vivo com velocidade e G,
// círculo de G e tempos de volta e setores".
//
// Casa ÚNICA destas contas (docs/CONTRATO_DADOS.md §2). Módulo PURO: ponto de GPS do
// canal entra (feedGps), PacoteTv sai (snapshot). Não fala com Supabase, não toca DOM —
// a TV só desenha o pacote. Roda igual no navegador (hoje) e na nuvem (definitivo).
//
// De onde vem cada coisa:
//  - posição, km/h e carimbo: evento 'gps' do RaceBox (fonte única, item 2);
//  - G do carro: chaves gLong/gLat/zeroOk que o NOTEBOOK publica (item 5), calculadas pela
//    peça AceleracaoCarro (zero do box + eixos provados) — aqui NÃO se recalcula G; só o LADO do gLat é conferido
//    pelo rumo do GPS (lado-do-g.js, 08/11: em 31/10 o RaceBox estava de cabeça para baixo e a TV trocava esquerda/direita);
//  - cor do rastro (freio / aceleração / embalo): pelo G nas pontas (≤ −0,10 freio, ≥ +0,10 aceleração, com zero do
//    box); na faixa do meio, pela VELOCIDADE DO GPS (item 4 da fila da arquitetura, 06/11): embalo só caindo ≥ 1 km/h
//    por s, derivada centrada ±0,5 s;
//  - volta: cruzamento da linha de chegada pela MESMA geometria do chegada-gps.js;
//  - setores: frações do traçado do Command Box a partir da chegada (geoParaCommandBox +
//    fracDe, as peças do nuvem-posicao.mjs). Padrão = 3 setores de 1/3 da volta cada
//    (ADR-006: "3 setores macro"); a posição exata das linhas é configurável (setoresFrac).
//  - trechos (metodologia P1, painel p1fast-gps-setores-1228): cada curva de freada do cadastro aprovado
//    (o MESMO BARRAS do carro) e a reta entre elas, cortados pela casa trechos-volta.js. Por volta: tempo,
//    km/h ao cruzar a entrada, menor km/h (com o lugar), km/h ao cruzar a saída e a distância ao ÁPICE (Flávio
//    28/10: "distância do carro ao ápice no mapa") = menor distância de um ponto do GPS da curva ao ápice do
//    cadastro, com a MESMA conta do carro (distMeters do TrechoDetector); na curva em curso, a menor até agora
//    (voltaAtual.apiceAgoraM) e, ao vivo, a entrada e a menor km/h até agora (voltaAtual.trechoAgora). A freada medida fica no carro (TrechoDetector) — aqui não se refaz essa conta.
//  - pancadas (item 7): chave gVert que o notebook publica (gz − zero de gz da parada, mesma
//    peça AceleracaoCarro). Pancada = |gVert| passa de PANCADA_G (borda de subida); o grupo
//    acaba quando volta abaixo; vale o pico do grupo, no lugar e na volta do pico.
//  - consistência (item 7): só números das voltas fechadas (média, desvio, amplitude, desvio
//    por setor, volta mais longe da média). Sem regra de corte (nada de "107%"): quem julga é a equipe.
//  - troca de marcha (item 8): buraco curto no G longitudinal durante aceleração, pela casa
//    troca-marcha-g.js (só com o zero do box valendo). Tudo "provável" até a régua da pista; a troca
//    sai ~1 s depois (o critério olha à frente) e conta na volta onde o G caiu.
//  - traseira saiu (item 9): chave giroZ que o notebook publica (giro cru do RaceBox, °/s) contra
//    o giro que a curva explica (gLat ÷ velocidade), pela casa traseira-giro.js. Só com zero do box;
//    "provável" e "a conferir" (offset do giro ainda não conferido em gravação). Saída de frente NÃO.
//  - voltas descartadas da linha do trecho e de "a última perdeu" (Flávio 28/10, painel p1fast-mapa-tv-2045:
//    "descartar a primeira volta que é de aquecimento e a última volta que é de resfriamento"). Quem marca é a
//    PARADA (box), não o tempo — continua sem regra de corte: parada = km/h abaixo de PARADO_KMH por PARADA_S
//    seguidos. 'aquecimento' = 1ª volta fechada depois de uma parada; 'parada' = volta que tem a parada dentro
//    (entrada + box + saída); 'resfriamento' = volta fechada logo antes de uma parada que começou antes de
//    RESFRIA_FRAC da volta seguinte (box depois da linha). A parada também conta quando a TRANSMISSÃO ACABA com o
//    carro parado (snapshot(nowMs) com o último ponto mais velho que SEM_DADO_MS — 07/11, erro 6: em 31/10 a gravação
//    acabou 10 s depois de o carro parar no box e a volta de entrada ficava valendo).
//  - validade POR TRECHO (07/11, erro 1 — a MESMA regra do resumoDoDia do volta-sozinha.js): volta sem descarte vale
//    inteira; a de 'resfriamento' (entrou no box) vale do início até o trecho em que o carro ainda andava igual às
//    outras — varre do ÚLTIMO trecho para trás e tira o que foge mais que DESVIO_TRECHO_BOX da mediana das voltas
//    válidas, parando no 1º que não foge (sem volta válida para comparar, nenhum trecho vale); aquecimento e parada:
//    nenhum trecho vale. Fica em volta.trechosValem (nº de trechos do início que valem).
//  - REFERÊNCIA ÚNICA (07/11, erro 2): snapshot.referencia = a melhor volta VÁLIDA, a ideal (pelos trechos; sem
//    trechos, pelos setores) e a melhor passagem válida de cada trecho (trechos[i].n = a volta). Melhor volta, Δ,
//    melhores setores, ideal, perdas, média e consistência saem TODOS só das válidas — uma conta, um número; os
//    blocos da TV (curva, coach, fantasma, quadro, faixa) leem esta referência em vez de procurar a melhor sozinhos.
//  - SINAL FALHOU NA LINHA (07/11, erro 3): o detector carimba a volta com o 1º ponto DEPOIS da linha; se entre o
//    ponto de antes e o de depois passou mais que BURACO_LINHA_MS, a hora do cruzamento é incerta nesse tanto — a volta
//    que fecha ali pode ganhar tempo e a que abre pode perder (falsa «nova melhor»). As DUAS saem da referência com
//    descarte MOTIVO_SINAL e o tamanho do buraco (v.buracoFimS / v.buracoIniS, em s); a que fecha no buraco ainda vale
//    até o penúltimo trecho e a que abre vale do 2º trecho em diante (v.trechosDesde). Trecho que vale: trechoVale(v, i).
// ============================================================================

import { criarDetectorChegada } from './chegada-gps.js';
import { geoParaCommandBox } from '../../cockpit/pista-brasilia-commandbox.js';
import { fracDe } from '../pista-cb-polyline.js';
import { pontoGpsAceito } from '../../cockpit/gps-fonte-unica.js';
import { criarDetectorTrocaMarcha } from './troca-marcha-g.js';
import { criarDetectorTraseira } from './traseira-giro.js';
import { criarLadoDoG } from './lado-do-g.js';
import { montarTrechosDaVolta } from './trechos-volta.js';
import { TRECHOS_BRASILIA } from '../trechos-brasilia.js';
import { M_POR_GRAU_LAT, mPorGrauLng } from '../../../src/domain/geo.js';
import { TIPO_POR_CURVA } from '../tipos-curva-brasilia.js';
import { distMeters } from '../../cockpit/trecho-detector.js';
import { criarFreadasDoMapa } from './freadas-mapa.js';

/** Linha de chegada oficial de Brasília (tabela marcos, migração 0031 — a mesma da Vista Piloto). */
export const MARCO_CHEGADA_BRASILIA = {
  a_gps: { lat: -15.7728816, lng: -47.9000707 },
  b_gps: { lat: -15.7725493, lng: -47.9001926 },
};
/** Linhas de setor em fração da volta, contada da chegada ao longo do traçado (3 setores iguais). */
export const SETORES_FRAC_PADRAO = [1 / 3, 2 / 3];
/** Sentido do traçado na pista: a fração CRESCE andando (medido na sessão real 21/06: +2,39 em 2,4 voltas). */
export const SENTIDO_BRASILIA = +1;

/** Faixas de G longitudinal que colorem o rastro (mesmo −0,10 G do "freio firme" dos itens 3 e 4). */
export const G_FREIO = -0.10;
export const G_ACEL = +0.10;
/** Acelerar × rolar (item 4 da fila da arquitetura, 06/11/2026): na faixa do meio do G (entre −0,10 e +0,10) a fase
 * do rastro vem da VELOCIDADE DO GPS — a 100–135 km/h o carro ganha velocidade com menos de 0,1 G e a regra só do G
 * pintava isso de «embalo» (31/10 11h19: 74% do «embalo» com a velocidade subindo). Rolar = a velocidade CAI pelo menos
 * isto por segundo (km/h/s, ≈ −0,03 G); subindo ou segurando (fim de reta no giro) = aceleração. As pontas continuam
 * pelo G: freio ≤ −0,10 e aceleração ≥ +0,10 (31/10: «acel» pelo G = 97% com a velocidade subindo; na transição a janela
 * de 1 s da velocidade ainda vê a queda de antes e pintaria embalo — triagem 06/11, 15 pontos na 11h19). */
export const EMBALO_KMH_S = -1.0;
/** Derivada CENTRADA da velocidade: ±JANELA_FASE_MS em volta do ponto. O ponto nasce com a janela para trás (a única
 * que existe ao vivo) e é acertado quando chegam os 0,5 s seguintes (janela para trás atrasa a troca em ~0,5 s). */
export const JANELA_FASE_MS = 500;
/** Rastro do mapa: um ponto a cada 4 m (o RaceBox manda ~1 m entre leituras a 100 km/h). */
export const PASSO_RASTRO_M = 4;
/** Círculo de G: rastro curto ao vivo (s) e nuvem da volta (um ponto a cada 100 ms). */
export const RASTRO_G_S = 3;
export const PASSO_G_MS = 100;
/** Sem ponto novo há mais que isto (ms) = TV mostra "aguardando o carro". */
export const SEM_DADO_MS = 2500;
/** Pancada vertical (zebra, buraco): |gVert| acima disto. Mesmo 0,15 G da análise de 27/10 (capacidade.py: 19 na gravação). */
export const PANCADA_G = 0.15;
/** Duas pancadas de voltas diferentes a até estes METROS ao longo da volta = mesmo lugar. Erro 7 (07/11): era a fração
 *  fixa 0,006 com o comentário «±13 m em 2,1 km», mas a pista de Brasília tem 5.476 m (traçado oficial medido em
 *  ios/p1fast-tv/tools/provar-cerebro.mjs) → valia ±33 m. Agora a régua é em metros e vira fração pela distância MEDIDA
 *  das voltas fechadas (mediana, a mesma conta de distância da página da volta), sem número de pista escrito à mão. */
export const LUGAR_M = 13;

export const PARADO_KMH = 5;      // abaixo disto o carro está parado
export const PARADA_S = 20;
// km rodados na sessão (o odômetro do velocímetro da TV; a conta morava na tela até 28/10): só com o carro
// andando, sem buraco grande entre pontos, precisão boa e sem salto de posição
export const KM_KMH_MIN = 3, KM_BURACO_MS = 2000, KM_PRECISAO_M = 10, KM_SALTO_M = 60;       // parado tanto tempo seguido = parada (box)
export const RESFRIA_FRAC = 0.25; // parou antes de andar 1/4 da volta seguinte = a volta que acabou de fechar foi a de entrada
/** Volta que terminou no box: trecho do fim que foge mais que isto da mediana das voltas válidas não vale (= volta-sozinha.js). */
export const DESVIO_TRECHO_BOX = 0.08;
/** Erro 3: buraco entre os 2 pontos que cercam a linha de chegada acima disto (ms) = tempo da volta não confiável.
 *  Medido em 07/11 nas gravações reais: os 8 cruzamentos tiveram 10 a 52 ms entre os pontos; na sessão inteira, intervalo
 *  acima de 250 ms aconteceu 39 vezes em 20.697 pontos (31/10) e 13 em 26.780 (21/06), máximo 673 e 920 ms. */
export const BURACO_LINHA_MS = 250;

/** Fuso do dia da pista (Brasília). Casa ÚNICA do «dia da pista»: volta-sozinha.js (diaDe) usa esta conta. */
export const FUSO_PISTA = 'America/Sao_Paulo';
const fmtDiaPista = new Intl.DateTimeFormat('en-CA', { timeZone: FUSO_PISTA, year: 'numeric', month: '2-digit', day: '2-digit' });
/** Dia da pista (AAAA-MM-DD, fuso de Brasília) de um instante em ms; null sem instante. Conferido no JavaScriptCore do
 *  Mac (o motor do app da Apple TV) em 07/11: 23h30 de Brasília = 02h30 UTC do dia seguinte ainda é o mesmo dia. */
export function diaDaPista(ms) {
  if (typeof ms !== 'number' || !Number.isFinite(ms)) return null;
  return fmtDiaPista.format(new Date(ms));
}

/**
 * SESSÃO NOVA (erro 5, 07/11/2026). A TV fica ligada (P1FastTVApp.swift) e o app nunca recomeçava o cérebro: ligada de
 * ontem, mediria hoje contra a melhor de ontem. Regra ÚNICA, aqui no cérebro; o app da Apple TV (entrada-cerebro.js) e
 * a TV do navegador (mockup) perguntam a ESTE vigia antes de dar o ponto ao cérebro e, quando ele diz «sessão nova»,
 * recomeçam tudo (cérebro, blocos, freadas, motor) e esse ponto já entra na sessão nova.
 *  - Sessão nova = o ponto é de um DIA DA PISTA diferente do último ponto visto (relógio do próprio ponto, tWall).
 *  - Buraco longo sem dado NO MESMO DIA (almoço, troca de piloto) NÃO recomeça: a TV mede contra a MELHOR VOLTA DO
 *    DIA (decisão do Flávio 07/11, painel p1fast-tvbox-visoes-2307) — recomeçar no almoço apagaria a melhor da manhã.
 *  - O 1º ponto (nada visto antes) não é «sessão nova»: o cérebro já nasce vazio.
 *  - Ponto sem tWall não muda o dia visto (não decide nada).
 */
export function criarVigiaSessao() {
  let dia = null, n = 0;
  return {
    /** true = este ponto abre uma sessão nova (recomeçar antes de dar o ponto ao cérebro). */
    ponto(p) {
      const d = diaDaPista(p && p.tWall);
      if (d == null) return false;
      const nova = dia != null && d !== dia;
      dia = d;
      if (nova) n += 1;
      return nova;
    },
    /** Dia da sessão em curso (null antes do 1º ponto) e quantas vezes a sessão recomeçou desde que a tela abriu. */
    estado() { return { dia, recomecos: n }; },
  };
}
export const MOTIVO_SINAL = 'sinal falhou';
/** O trecho i da volta v vale para a referência? (validade por trecho: erros 1 e 3) */
export function trechoVale(v, i) {
  return !!v && Number.isInteger(i) && i >= (v.trechosDesde || 0) && i < (v.trechosValem || 0);
}
const PRECISAO_MAX_M = 50;    // mesmo gate do cerebro-vivo / filtro do notebook (hacc < 50)
const SALTO_FRAC_MAX = 0.05;   // passo maior que isto entre 2 pontos = projeção pulou: não vale como cruzamento
const TETO_PONTOS_VOLTA = 6000;
const TETO_PERFIL_VOLTA = 20000;   // perfil da volta (opção guardarVoltas): 25 Hz × 13 min

function emFaixaBrasilia(lat, lng) { return lat < -15.7 && lat > -15.8 && lng < -47.8 && lng > -48.0; }
function distM(a, b) {
  const kLat = M_POR_GRAU_LAT, kLng = mPorGrauLng(a.lat);
  return Math.hypot((b.lat - a.lat) * kLat, (b.lng - a.lng) * kLng);
}
function mod1(v) { return ((v % 1) + 1) % 1; }
/** Fase do rastro. gLong = G do carro com zero do box; dvKmhS = variação da velocidade do GPS (km/h por s) ou null. */
export function faseDe(gLong, dvKmhS = null) {
  if (typeof gLong !== 'number') return null;
  if (gLong <= G_FREIO) return 'freio';
  if (gLong >= G_ACEL) return 'acel';
  if (typeof dvKmhS === 'number' && Number.isFinite(dvKmhS)) return dvKmhS <= EMBALO_KMH_S ? 'embalo' : 'acel';
  return 'embalo';   // faixa do meio sem velocidade do GPS: regra antiga
}
function r1(v) { return Math.round(v * 10) / 10; }
function r3(v) { return Math.round(v * 1000) / 1000; }
function media(xs) { return xs.reduce((s, v) => s + v, 0) / xs.length; }
function desvio(xs) { const m = media(xs); return Math.sqrt(media(xs.map(v => (v - m) * (v - m)))); }
function mediana(xs) {
  const s = xs.filter(x => x != null).sort((a, b) => a - b);
  if (!s.length) return null;
  const m = s.length >> 1;
  return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2;
}

/** Lugares onde há pancada em 2+ voltas diferentes (até LUGAR_M ao longo da volta, com a volta da chegada).
 *  voltaM = metros de uma volta (mediana das voltas fechadas); sem volta medida não há como comparar → nenhum lugar. */
function lugaresRepetidos(pancadas, voltaM) {
  if (!(voltaM > 0)) return [];
  const tolFrac = LUGAR_M / voltaM;
  const ps = pancadas.filter(p => p.n >= 1 && p.p != null).slice().sort((a, b) => a.p - b.p);
  const grupos = [];
  for (const p of ps) {
    const g = grupos.find(gr => Math.min(Math.abs(p.p - gr.p), 1 - Math.abs(p.p - gr.p)) <= tolFrac);
    if (g) { g.itens.push(p); g.p = media(g.itens.map(i => i.p)); } else grupos.push({ p: p.p, itens: [p] });
  }
  return grupos
    .map(g => {
      const voltasN = [...new Set(g.itens.map(i => i.n))].sort((a, b) => a - b);
      const pico = g.itens.reduce((m, i) => (Math.abs(i.g) > Math.abs(m.g) ? i : m));
      return { frac: Math.round(g.p * 1e4) / 1e4, x: pico.x, y: pico.y, voltas: voltasN, n: g.itens.length, maxG: pico.g };
    })
    .filter(l => l.voltas.length >= 2)
    .sort((a, b) => b.voltas.length - a.voltas.length || a.frac - b.frac);
}

/** Consistência das voltas fechadas: só números, sem regra de corte. null com menos de 2 voltas. */
function consistenciaDe(voltas, nSetores) {
  if (voltas.length < 2) return null;
  const ts = voltas.map(v => v.tempoS);
  const m = media(ts);
  const fora = voltas.reduce((a, v) => (Math.abs(v.tempoS - m) > Math.abs(a.tempoS - m) ? v : a));
  const desvioSetoresS = [];
  for (let i = 0; i < nSetores; i++) {
    const xs = voltas.filter(v => v.setoresS).map(v => v.setoresS[i]);
    desvioSetoresS.push(xs.length >= 2 ? r3(desvio(xs)) : null);
  }
  return { nVoltas: voltas.length, mediaS: r3(m), desvioS: r3(desvio(ts)),
    amplitudeS: r3(Math.max(...ts) - Math.min(...ts)), desvioSetoresS,
    voltaMaisFora: { n: fora.n, difS: r3(fora.tempoS - m) } };
}

function novosPicos() { return { freioMax: null, acelMax: null, latMax: null, combinadoMax: null, n: 0 }; }
function somarPico(p, gl, gt) {
  p.n++;
  if (gl < 0 && (p.freioMax == null || gl < p.freioMax)) p.freioMax = gl;
  if (gl > 0 && (p.acelMax == null || gl > p.acelMax)) p.acelMax = gl;
  if (p.latMax == null || Math.abs(gt) > Math.abs(p.latMax)) p.latMax = gt;
  const c = Math.hypot(gl, gt);
  if (p.combinadoMax == null || c > p.combinadoMax) p.combinadoMax = c;
}

/**
 * @param {object} [opts]
 * @param {{a_gps,b_gps}} [opts.marcoChegada]  linha de chegada (padrão: Brasília)
 * @param {number[]} [opts.setoresFrac]         linhas de setor (fração da volta desde a chegada)
 * @param {number} [opts.sentido]               +1 se a fração do traçado cresce andando
 * @param {(lat:number,lng:number)=>{x:number,y:number,frac:number}|null} [opts.projetar]
 * @param {boolean} [opts.guardarVoltas]       item 6 (página da volta): cada volta fechada leva o
 *   perfil ponto a ponto {t s desde a chegada, p fração da volta, d m andados, kmh, x, y, gl, ga, z}
 *   e o rastro do mapa. Desligado na TV (pacote leve); a conta de volta/setor é a MESMA.
 * @param {boolean} [opts.guardarPontos]      visões da TV (07/11): guarda cada ponto do canal que o cérebro ACEITOU,
 *   na ordem, para as contas que refazem a sessão inteira (freadas curva × volta: montarPaginaVolta → analisarFreadas).
 *   Lido por pontosAceitos(). Desligado = nada guardado (a conta de volta/setor é a MESMA).
 * @param {object[]|null} [opts.trechos]        cadastro de trechos da pista (formato BARRAS). Padrão: os de
 *   Brasília quando a projeção é a de Brasília; com projeção própria, nenhum (até a pista ter cadastro).
 * @param {Object<string,string>} [opts.tipoPorCurva]  nome da curva → tipo (SF = pé embaixo = reta)
 */
export function criarCerebroGpsTv(opts = {}) {
  const marco = opts.marcoChegada || MARCO_CHEGADA_BRASILIA;
  const setoresFrac = (opts.setoresFrac || SETORES_FRAC_PADRAO).slice().sort((a, b) => a - b);
  const nSetores = setoresFrac.length + 1;
  const sentido = opts.sentido === -1 ? -1 : SENTIDO_BRASILIA;
  const guardarVoltas = opts.guardarVoltas === true;
  const guardarPontos = opts.guardarPontos === true;
  const aceitos = [];             // opção guardarPontos: pontos aceitos, na ordem (o mesmo objeto que entrou)
  let viuGVert = false;           // o canal já trouxe gVert (sem ele, «nenhuma pancada» não quer dizer pista lisa)
  // leituras de gVert com o carro andando e quantas passam de PANCADA_G (07/11: na gravação de 31/10 são 15,5% — vibração,
  // não pancada; a visão Suspensão mostra a porcentagem para a equipe julgar o limite, sem regra nova aqui)
  let gVertLeituras = 0, gVertAcima = 0;
  const projetar = opts.projetar || ((lat, lng) => {
    if (!emFaixaBrasilia(lat, lng)) return null;
    const p = geoParaCommandBox(lat, lng);
    return { x: p.x, y: p.y, frac: fracDe(p.x, p.y) };
  });
  const meio = { lat: (marco.a_gps.lat + marco.b_gps.lat) / 2, lng: (marco.a_gps.lng + marco.b_gps.lng) / 2 };
  const pChegada = projetar(meio.lat, meio.lng);
  const fracChegada = pChegada ? pChegada.frac : 0;
  const cadastroTrechos = opts.trechos !== undefined ? opts.trechos : (opts.projetar ? null : TRECHOS_BRASILIA);
  const cortes = montarTrechosDaVolta(cadastroTrechos, {
    tipoPorCurva: opts.tipoPorCurva || (cadastroTrechos === TRECHOS_BRASILIA ? TIPO_POR_CURVA : {}),
    ondeNaVolta: (lat, lng) => {
      const p = projetar(lat, lng);
      return p ? { x: p.x, y: p.y, p: mod1(sentido * (p.frac - fracChegada)) } : null;
    },
  });
  const trechos = cortes.lista;
  const linhasTrecho = trechos.slice(1).map(tr => tr.de);   // fronteiras dentro da volta (a 1ª é a chegada)

  // ── estado ──
  let agora = null;               // último ponto aceito
  let ultimoT = null;
  let voltaN = 0;                 // 0 = ainda não cruzou a chegada (volta de saída do box)
  let inicioVoltaT = null;
  let cruzSetorT = [];            // carimbos dos cruzamentos de setor da volta corrente
  let progAnterior = null;
  const voltas = [];              // voltas fechadas
  let rastroVolta = [];           // mapa: pontos da volta corrente
  let rastroUltima = [];          // mapa: pontos da última volta fechada
  const freadasMapa = criarFreadasDoMapa({ distM });   // mapa: freadas desenhadas (pisou, força, soltou — 07/11)
  let ultimoRastroGeo = null;
  let gRastro = [];               // círculo: últimos RASTRO_G_S segundos
  let gVolta = [];                // círculo: nuvem da volta corrente
  let gUltima = [];               // círculo: nuvem da última volta fechada
  let ultimoGT = null;
  let picosVolta = novosPicos();
  let picosUltima = null;
  let perfilVolta = [];           // opção guardarVoltas: pontos da volta corrente
  // opção guardarVoltas: o ponto do carro AGORA, no mesmo formato do perfil, desde o 1º ponto — sem esperar a chegada.
  // A linha de posição da TV usa este ponto antes de a 1ª volta abrir (página aberta no meio da sessão esperava 51–71 s
  // pela chegada, medido ao vivo em 07/11). Objeto ÚNICO, mudado no lugar: a TV pinta a bolinha a cada 40 ms sobre o
  // snapshot do último quadro, igual ao perfil (mesmo array que segue enchendo).
  const pontoAgora = { p: null, kmh: null, x: null, y: null, gl: null, ga: null, z: false };
  let temPontoAgora = false;
  // 08/11 (Flávio: máx/mín «já na 1ª volta»): {p, kmh} do que o carro andou ANTES de cruzar a chegada pela 1ª vez (saída do box
  // até a linha: 170 s e 149 km/h na gravação de 31/10 14-19-34). Só existe até a 1ª chegada; a conta é de velocidades-extremas.js.
  const perfilAntes = [];
  let distVolta = 0, ultimoGeoVolta = null;
  // erro 7: metros de cada volta fechada, SEMPRE (com ou sem guardarVoltas, sem o teto do perfil) — é a régua que
  // converte LUGAR_M em fração. Mesma soma de distM entre pontos com posição no mapa que o perfil usa.
  let metrosVolta = 0, ultimoGeoMetros = null, voltaMedidaM = null;
  const metrosDasVoltas = [];
  let kmSessaoM = 0, ultimoGeoKm = null;   // odômetro da sessão
  const pancadas = [];            // item 7: {n volta da borda de subida, p fração, x, y, g pico (com sinal), t}
  let grupoPancada = null;        // pancada em curso (|gVert| ainda acima do limite)
  // erro 4b (07/11): os lugares repetidos eram refeitos do zero a cada quadro (10×/s) sobre todas as pancadas da sessão
  // — 0,08 ms no começo e 9,15 ms no fim da gravação de 31/10 (medicoes-tela/erro4b/antes.saida.txt). Só muda quando
  // nasce uma pancada ou o pico da que está em curso sobe; fora disso o quadro devolve a MESMA lista (resultado idêntico).
  // A chave olha o CONTEÚDO da última pancada (a única que ainda pode mudar), não se ela está em curso: terminar uma
  // pancada não muda nada e não refaz a conta.
  let lugaresGuardados = null, lugaresChave = null;
  function lugaresDaSessao() {
    const u = pancadas[pancadas.length - 1];
    const chave = pancadas.length + '|' + (u ? u.g + '|' + u.p : '-') + '|' + voltaMedidaM;   // volta medida nova = régua nova
    if (chave !== lugaresChave) { lugaresGuardados = lugaresRepetidos(pancadas, voltaMedidaM); lugaresChave = chave; }
    return lugaresGuardados;
  }
  const trocas = [];              // item 8: {n volta da queda, x, y, t, kmh, gAntes, buracoS, provavel}
  const detTroca = criarDetectorTrocaMarcha();
  const traseiras = [];           // item 9: {n volta do início, x, y, t, duracaoMs, excessoDps, provavel}
  const detTraseira = criarDetectorTraseira();
  const ladoG = criarLadoDoG();   // 08/11: lado do gLat conferido pelo GPS (31/10 = RaceBox de cabeça para baixo)
  let viuGiro = false;
  let cruzTrechoT = [];           // carimbos dos cruzamentos das fronteiras de trecho da volta corrente
  let trechoMedidas = [];         // por trecho da volta corrente: {kmhEntrada, kmhMin, minX, minY, kmhSaida, apiceM}
  let kmhPonto = null;            // km/h do ponto em curso (a chegada fecha a volta antes de o ponto somar)
  let paradoDesdeT = null, paradoProg = null, paradoVoltaN = null, paradaContada = false;   // parada em curso
  let aquecerProxima = false;     // a próxima volta a fechar é a 1ª depois de uma parada
  let voltaTeveParada = false;    // a volta corrente tem uma parada dentro
  let buracoIniVolta = null;      // erro 3: a volta corrente abriu num buraco de sinal na linha (s) — null = abriu limpa
  let histKmh = [];               // item 4: {t, kmh} dos últimos ~3 s (derivada da velocidade do GPS)
  let faseAcertar = [];           // item 4: pontos do rastro esperando a janela da frente {p, t, gLong}

  // item 4: km/h por segundo entre a última leitura até tA e a 1ª a partir de tB; null se faltar leitura ou se o
  // intervalo real fugir de 0,9–1,5× o pedido (buraco no GPS não vira derivada)
  function dvEntre(tA, tB) {
    let a = null, b = null;
    for (let i = histKmh.length - 1; i >= 0; i--) if (histKmh[i].t <= tA) { a = histKmh[i]; break; }
    for (const h of histKmh) if (h.t >= tB) { b = h; break; }
    if (!a || !b) return null;
    const dt = b.t - a.t, pedido = tB - tA;
    if (dt < 0.9 * pedido || dt > 1.5 * pedido) return null;
    return (b.kmh - a.kmh) / (dt / 1000);
  }

  function novaMedida(kmhEntrada) { return { kmhEntrada, kmhMin: null, minX: null, minY: null, kmhSaida: null, apiceM: null }; }
  // ápice: o ponto chega mais perto do ápice cadastrado da curva i do que os anteriores? (mesma conta do carro)
  // Curva com mais de um ápice (07/11): vale o mais perto de todos.
  function medirApice(i, m, lat, lng) {
    const tr = trechos[i];
    if (!tr || tr.tipo !== 'curva' || !tr.apiceGps) return;
    const alvos = tr.apicesGps && tr.apicesGps.length ? tr.apicesGps : [tr.apiceGps];
    const d = Math.min(...alvos.map(g => distMeters({ lat, lng }, g)));
    if (m.apiceM == null || d < m.apiceM) m.apiceM = d;
  }

  function contarTrocas(v) {
    const da = trocas.filter(tr => tr.n === v.n);
    v.trocas = da.length;
    v.trocaBuracoMedioS = da.length ? r3(media(da.map(tr => tr.buracoS))) : null;
  }
  function contarTraseiras(v) {
    const da = traseiras.filter(e => e.n === v.n);
    v.traseira = da.length;
    v.traseiraMaxDps = da.length ? Math.max(...da.map(e => e.excessoDps)) : null;
  }

  function fecharVolta(t, buracoFimS) {
    const tempoS = (t - inicioVoltaT) / 1000;
    let setoresS = null;
    if (cruzSetorT.length === nSetores - 1) {
      setoresS = [];
      let antes = inicioVoltaT;
      for (const c of cruzSetorT) { setoresS.push((c - antes) / 1000); antes = c; }
      // último setor fecha na soma exata da volta (mesmo carimbo da chegada)
      setoresS.push(tempoS - setoresS.reduce((s, v) => s + v, 0));
      setoresS = setoresS.map(r3);
    }
    const daVolta = pancadas.filter(p => p.n === voltaN);
    // inicioT/fimT: carimbos da chegada no MESMO relógio do tWall — o replay da TV (cerebro-replay.js) pula para a
    // volta e casa o vídeo gravado (-t<ms>) por eles, sem refazer a conta da chegada.
    const v = { n: voltaN, inicioT: inicioVoltaT, fimT: t, tempoS: r3(tempoS), setoresS, picosG: picosVolta.n ? picosVolta : null,
      pancadas: daVolta.length,
      pancadaMaxG: daVolta.length ? daVolta.reduce((m, p) => (Math.abs(p.g) > Math.abs(m) ? p.g : m), 0) : null };
    // erro 3: buraco de sinal na linha de abertura e/ou na de fechamento (s); o tempo da volta não é confiável
    v.buracoIniS = buracoIniVolta;
    v.buracoFimS = buracoFimS != null ? buracoFimS : null;
    v.descarte = voltaTeveParada ? 'parada' : (aquecerProxima ? 'aquecimento'
      : (v.buracoIniS != null || v.buracoFimS != null ? MOTIVO_SINAL : null));
    if (!voltaTeveParada) aquecerProxima = false;
    v.trechos = null;
    if (trechos.length && cruzTrechoT.length === linhasTrecho.length && trechoMedidas.length === trechos.length) {
      const fim = trechoMedidas[trechoMedidas.length - 1];
      if (fim.kmhSaida == null) fim.kmhSaida = kmhPonto;
      let antes = inicioVoltaT;
      const tempos = cruzTrechoT.map(c => { const d = (c - antes) / 1000; antes = c; return d; });
      tempos.push(tempoS - tempos.reduce((s, x) => s + x, 0));   // o último fecha na soma exata da volta
      const marcos = [inicioVoltaT, ...cruzTrechoT, t];   // trecho i vai de marcos[i] a marcos[i+1] (loop da curva)
      v.trechos = tempos.map((d, i) => {
        const m = trechoMedidas[i];
        return { inicioT: marcos[i], fimT: marcos[i + 1], tempoS: r3(d), kmhEntrada: m.kmhEntrada != null ? r1(m.kmhEntrada) : null,
          kmhMin: m.kmhMin != null ? r1(m.kmhMin) : null, minX: m.minX, minY: m.minY,
          kmhSaida: m.kmhSaida != null ? r1(m.kmhSaida) : null, apiceM: m.apiceM != null ? r1(m.apiceM) : null };
      });
    }
    contarTrocas(v);
    contarTraseiras(v);
    if (guardarVoltas) { v.perfil = perfilVolta; v.rastro = rastroVolta; v.distM = Math.round(distVolta); }
    if (metrosVolta > 0) { metrosDasVoltas.push(metrosVolta); voltaMedidaM = Math.round(mediana(metrosDasVoltas)); }
    voltas.push(v);
    rastroUltima = rastroVolta; gUltima = gVolta; picosUltima = picosVolta.n ? picosVolta : null;
  }

  const detector = criarDetectorChegada(marco, ({ t }) => {
    if (t == null) return;
    // erro 3: `agora` ainda é o ponto ANTES da linha (o detector roda antes de o ponto em curso virar `agora`)
    const buracoS = agora && t - agora.t > BURACO_LINHA_MS ? r3((t - agora.t) / 1000) : null;
    if (inicioVoltaT != null) fecharVolta(t, buracoS);
    buracoIniVolta = buracoS;
    voltaN++;
    inicioVoltaT = t;
    cruzSetorT = [];
    cruzTrechoT = [];
    trechoMedidas = trechos.length ? [novaMedida(kmhPonto)] : [];
    rastroVolta = []; gVolta = []; picosVolta = novosPicos();
    freadasMapa.novaVolta();
    perfilVolta = []; distVolta = 0; ultimoGeoVolta = null;
    metrosVolta = 0; ultimoGeoMetros = null;
    voltaTeveParada = false;
  });

  // parada (box): marca as voltas que saem da referência (melhor volta, ideal, "a última perdeu")
  function marcarParada() {
    paradaContada = true;
    aquecerProxima = true;
    if (inicioVoltaT == null || paradoVoltaN !== voltaN) return;
    voltaTeveParada = true;
    const ant = voltas[voltas.length - 1];
    // 'sinal falhou' vira 'resfriamento' (o box pesa mais); o buraco segue guardado em ant.buracoIniS/buracoFimS
    if (ant && ant.n === voltaN - 1 && (!ant.descarte || ant.descarte === MOTIVO_SINAL) && paradoProg != null
      && paradoProg < RESFRIA_FRAC) ant.descarte = 'resfriamento';
  }
  function verParada(t, kmh, prog) {
    if (kmh == null) return;
    if (kmh >= PARADO_KMH) { paradoDesdeT = null; paradaContada = false; return; }
    if (paradoDesdeT == null) { paradoDesdeT = t; paradoProg = prog; paradoVoltaN = voltaN; }
    if (paradaContada || t - paradoDesdeT < PARADA_S * 1000) return;
    marcarParada();
  }

  // validade por trecho (cabeçalho, erro 1): recalculada a cada snapshot — o descarte de uma volta pode chegar depois
  // (o 'resfriamento' só se sabe quando o carro para na volta seguinte)
  function marcarValidade(validas) {
    const nT = trechos.length;
    const comTodos = v => nT > 0 && Array.isArray(v.trechos) && v.trechos.length === nT;
    const refs = validas.filter(comTodos);
    for (const v of voltas) {
      // erro 3: abriu num buraco de sinal na linha → o 1º trecho (que começa na linha) não vale
      v.trechosDesde = v.buracoIniS != null ? 1 : 0;
      if (!comTodos(v)) { v.trechosValem = 0; continue; }
      let ate = nT;                       // trechos trechosDesde..ate-1 valem
      if (!v.descarte || v.descarte === MOTIVO_SINAL) ate = nT;
      else if (v.descarte !== 'resfriamento' || !refs.length) ate = 0;
      else {
        for (let i = nT - 1; i >= 0; i--) {
          const med = mediana(refs.map(r => r.trechos[i].tempoS));
          if (med == null || Math.abs(v.trechos[i].tempoS / med - 1) > DESVIO_TRECHO_BOX) ate = i; else break;
        }
      }
      // erro 3: fechou num buraco de sinal na linha → o último trecho (que acaba na linha) não vale
      if (v.buracoFimS != null) ate = Math.min(ate, nT - 1);
      v.trechosValem = ate;
    }
  }

  /** Ponto do evento 'gps' do canal (RaceBox). Devolve true se entrou. */
  function feedGps(g) {
    if (!g || typeof g.lat !== 'number') return false;
    const lng = typeof g.lng === 'number' ? g.lng : g.lon;
    if (typeof lng !== 'number') return false;
    if (!pontoGpsAceito(g)) return false;   // fonte única = RaceBox (item 2)
    if (g.fix != null && g.fix < 3) return false;
    const prec = g.accM != null ? g.accM : g.hacc;
    if (prec != null && !(prec < PRECISAO_MAX_M)) return false;
    const t = typeof g.tWall === 'number' ? g.tWall : (typeof g.t === 'number' ? g.t : null);
    if (t == null) return false;
    if (ultimoT != null && t <= ultimoT) return false;   // fora de ordem/repetido (fila reenviada)
    ultimoT = t;
    const kmh = typeof g.kmh === 'number' ? g.kmh : null;
    kmhPonto = kmh;

    // 0) buraco na transmissão (> SEM_DADO_MS) com o carro parado no último ponto = a parada conta, igual ao vivo
    //    (snapshot com relógio), ao replay e à página da volta — senão a mesma gravação dava descartes diferentes
    //    conforme quem lê (erro 6, 07/11)
    if (agora && t - agora.t > SEM_DADO_MS && paradoDesdeT != null && !paradaContada) marcarParada();
    // 0) item 4: velocidade do GPS guardada para a fase do rastro; pontos com a janela da frente completa são
    // acertados pela derivada CENTRADA (o objeto do ponto é o mesmo da volta, mesmo que ela já tenha fechado)
    if (kmh != null && Number.isFinite(kmh)) {
      histKmh.push({ t, kmh });
      while (histKmh.length && histKmh[0].t < t - 3000) histKmh.shift();
    }
    while (faseAcertar.length && t >= faseAcertar[0].t + JANELA_FASE_MS) {
      const q = faseAcertar.shift();
      const dv = dvEntre(q.t - JANELA_FASE_MS, q.t + JANELA_FASE_MS);
      if (dv != null) q.p.fase = faseDe(q.gLong, dv);
    }

    // 1) chegada — pode fechar a volta e zerar o estado da volta ANTES de somar este ponto
    detector.ingestGps({ lat: g.lat, lng, t });

    const pos = projetar(g.lat, lng);
    const temG = typeof g.gLong === 'number' && typeof g.gLat === 'number';
    // lado do G (08/11, lado-do-g.js): o cérebro confere pelo rumo do GPS se o gLat veio com + = curva à direita e
    // desvira quando o aparelho está montado ao contrário — tudo abaixo (nuvem, fantasma, círculo, traseira) já usa o certo
    ladoG.ler({ t, lat: g.lat, lng, kmh, gLat: temG ? g.gLat : null, zeroOk: g.zeroOk });
    const gLong = temG ? g.gLong : null, gLat = temG ? ladoG.corrigir(g.gLat) : null;
    const zeroOk = temG && g.zeroOk === true;

    const gVert = typeof g.gVert === 'number' && Number.isFinite(g.gVert) ? g.gVert : null;
    if (gVert != null) {
      viuGVert = true;
      if (kmh != null && kmh >= PARADO_KMH) { gVertLeituras++; if (Math.abs(gVert) > PANCADA_G) gVertAcima++; }
    }
    const progAqui = pos ? mod1(sentido * (pos.frac - fracChegada)) : null;
    verParada(t, kmh, progAqui);

    // 1b) km rodados na sessão
    const aquiKm = { lat: g.lat, lng, t };
    if (ultimoGeoKm && t - ultimoGeoKm.t < KM_BURACO_MS && (kmh || 0) >= KM_KMH_MIN && !(prec > KM_PRECISAO_M)) {
      const d = distM(ultimoGeoKm, aquiKm);
      if (d < KM_SALTO_M) kmSessaoM += d;
    }
    ultimoGeoKm = aquiKm;

    // 2) setores — pela fração do traçado contada da chegada
    if (pos) {
      const prog = progAqui;
      if (inicioVoltaT != null && progAnterior != null && cruzSetorT.length < nSetores - 1) {
        const linha = setoresFrac[cruzSetorT.length];
        const passo = prog - progAnterior;
        if (progAnterior < linha && prog >= linha && passo > 0 && passo < SALTO_FRAC_MAX) cruzSetorT.push(t);
      }
      // 2a) trechos da metodologia — mesma regra de cruzamento dos setores; o ponto que cruza é a saída de um
      // trecho e a entrada do seguinte
      if (inicioVoltaT != null && trechoMedidas.length) {
        const passo = progAnterior != null ? prog - progAnterior : null;
        while (passo != null && cruzTrechoT.length < linhasTrecho.length) {
          const linha = linhasTrecho[cruzTrechoT.length];
          if (!(progAnterior < linha && prog >= linha && passo > 0 && passo < SALTO_FRAC_MAX)) break;
          cruzTrechoT.push(t);
          const sai = trechoMedidas[trechoMedidas.length - 1];
          sai.kmhSaida = kmh;   // o ponto da fronteira vale para os dois trechos (inclusive no menor km/h)
          if (kmh != null && (sai.kmhMin == null || kmh < sai.kmhMin)) { sai.kmhMin = kmh; sai.minX = r1(pos.x); sai.minY = r1(pos.y); }
          medirApice(trechoMedidas.length - 1, sai, g.lat, lng);
          trechoMedidas.push(novaMedida(kmh));
        }
        const m = trechoMedidas[trechoMedidas.length - 1];
        if (kmh != null && (m.kmhMin == null || kmh < m.kmhMin)) { m.kmhMin = kmh; m.minX = r1(pos.x); m.minY = r1(pos.y); }
        medirApice(trechoMedidas.length - 1, m, g.lat, lng);
      }
      progAnterior = prog;
      if (inicioVoltaT != null) {   // erro 7: metros da volta, sempre
        const aquiM = { lat: g.lat, lng };
        if (ultimoGeoMetros) metrosVolta += distM(ultimoGeoMetros, aquiM);
        ultimoGeoMetros = aquiM;
      }
      if (guardarVoltas) {
        pontoAgora.p = Math.round(prog * 1e5) / 1e5; pontoAgora.kmh = kmh != null ? r1(kmh) : null;
        pontoAgora.x = r1(pos.x); pontoAgora.y = r1(pos.y);
        pontoAgora.gl = temG ? r3(gLong) : null; pontoAgora.ga = temG ? r3(gLat) : null; pontoAgora.z = zeroOk;
        temPontoAgora = true;
      }
      if (guardarVoltas && inicioVoltaT == null && kmh != null && perfilAntes.length < TETO_PERFIL_VOLTA) {
        perfilAntes.push({ p: Math.round(prog * 1e5) / 1e5, kmh: r1(kmh) });
      }
      if (guardarVoltas && inicioVoltaT != null && perfilVolta.length < TETO_PERFIL_VOLTA) {
        const aqui = { lat: g.lat, lng };
        if (ultimoGeoVolta) distVolta += distM(ultimoGeoVolta, aqui);
        ultimoGeoVolta = aqui;
        perfilVolta.push({ t: r3((t - inicioVoltaT) / 1000), p: Math.round(prog * 1e5) / 1e5, d: r1(distVolta),
          kmh: kmh != null ? r1(kmh) : null, x: r1(pos.x), y: r1(pos.y),
          gl: temG ? r3(gLong) : null, ga: temG ? r3(gLat) : null, z: zeroOk });
      }
    } else if (guardarVoltas && temPontoAgora) {
      // ponto fora do mapa de Brasília: o carro de agora não tem lugar no mapa (não fica preso no último ponto que tinha)
      pontoAgora.p = null; pontoAgora.x = null; pontoAgora.y = null;
    }

    // 2b) pancadas (item 7): borda de subida de |gVert| > PANCADA_G abre o grupo; vale o pico.
    // A volta do grupo é a da borda de subida (uma pancada nunca conta em duas voltas).
    if (gVert != null) {
      if (Math.abs(gVert) > PANCADA_G) {
        if (!grupoPancada) {
          grupoPancada = { n: voltaN, p: null, x: null, y: null, g: 0, t };
          pancadas.push(grupoPancada);
        }
        if (Math.abs(gVert) > Math.abs(grupoPancada.g)) {
          grupoPancada.g = r3(gVert); grupoPancada.t = t;
          grupoPancada.p = progAqui != null ? Math.round(progAqui * 1e5) / 1e5 : null;
          grupoPancada.x = pos ? r1(pos.x) : null; grupoPancada.y = pos ? r1(pos.y) : null;
        }
      } else grupoPancada = null;
    }

    // 2c) troca de marcha (item 8): só G com zero do box; sem ele o detector zera (não se inventa troca)
    const achadas = detTroca.ler(zeroOk
      ? { t, gLong, kmh: kmh != null ? kmh : 0, n: voltaN, x: pos ? r1(pos.x) : null, y: pos ? r1(pos.y) : null }
      : { t, gLong: null });
    for (const tr of achadas) {
      trocas.push(tr);
      const fechada = voltas.find(v => v.n === tr.n);   // chegou depois de a volta da queda fechar
      if (fechada) contarTrocas(fechada);
    }

    // 2d) traseira saiu (item 9): giro do carro × giro que a curva explica (só com zero do box)
    const giroZ = typeof g.giroZ === 'number' && Number.isFinite(g.giroZ) ? g.giroZ : null;
    if (giroZ != null) viuGiro = true;
    const saidas = detTraseira.ler(zeroOk && giroZ != null
      ? { t, giroZ, gLat, kmh: kmh != null ? kmh : 0, n: voltaN, x: pos ? r1(pos.x) : null, y: pos ? r1(pos.y) : null }
      : { t });
    for (const e of saidas) {
      traseiras.push(e);
      const fechada = voltas.find(v => v.n === e.n);
      if (fechada) contarTraseiras(fechada);
    }

    // 3) mapa: rastro da volta com velocidade e fase (freio pelo G; acelerar × rolar pela velocidade do GPS, item 4)
    if (pos && (!ultimoRastroGeo || distM(ultimoRastroGeo, { lat: g.lat, lng }) >= PASSO_RASTRO_M)) {
      ultimoRastroGeo = { lat: g.lat, lng };
      if (rastroVolta.length < TETO_PONTOS_VOLTA) {
        const dvAtras = zeroOk && kmh != null ? dvEntre(t - 2 * JANELA_FASE_MS, t) : null;
        const ponto = { x: r1(pos.x), y: r1(pos.y), kmh: kmh != null ? Math.round(kmh) : null,
          fase: zeroOk ? faseDe(gLong, dvAtras) : null };
        rastroVolta.push(ponto);
        if (ponto.fase != null && gLong > G_FREIO && gLong < G_ACEL && kmh != null) faseAcertar.push({ p: ponto, t, gLong });
      }
    }

    // 3b) mapa: freada desenhada — CADA ponto aceito (não o rastro de 4 m), posição medida, G só com o zero do box
    freadasMapa.ponto({ t, x: pos ? pos.x : null, y: pos ? pos.y : null, kmh, g: zeroOk ? gLong : null, geo: { lat: g.lat, lng } });

    // 4) círculo de G (só com G que o notebook mandou; picos só com zero do box valendo)
    if (temG) {
      gRastro.push({ t, l: gLong, a: gLat });
      while (gRastro.length && t - gRastro[0].t > RASTRO_G_S * 1000) gRastro.shift();
      if (zeroOk) {
        somarPico(picosVolta, gLong, gLat);
        if ((ultimoGT == null || t - ultimoGT >= PASSO_G_MS) && gVolta.length < TETO_PONTOS_VOLTA) {
          gVolta.push({ l: r3(gLong), a: r3(gLat) });
          // cadência ancorada (10 Hz de verdade a 25 Hz de entrada, não "a cada 3 leituras")
          ultimoGT = ultimoGT == null || t - ultimoGT >= 2 * PASSO_G_MS ? t : ultimoGT + PASSO_G_MS;
        }
      }
    }

    agora = { t, lat: g.lat, lng, kmh, gLong, gLat, zeroOk, gVert,
      gTotal: temG ? r3(Math.hypot(gLong, gLat)) : null,
      x: pos ? r1(pos.x) : null, y: pos ? r1(pos.y) : null, frac: pos ? pos.frac : null };
    if (guardarPontos) aceitos.push(g);
    return true;
  }

  function melhor(lista, f) {
    let m = null;
    for (const v of lista) { const x = f(v); if (x != null && (m == null || x < m)) m = x; }
    return m;
  }

  /** PacoteTv pronto para a tela (só exibir). nowMs = relógio do mesmo tipo do tWall. */
  function snapshot(nowMs) {
    const fresco = agora != null && (nowMs == null || nowMs - agora.t <= SEM_DADO_MS);
    // erro 6: a transmissão acabou (último ponto mais velho que SEM_DADO_MS) com o carro parado = a parada conta agora,
    // sem esperar os PARADA_S (a gravação de 31/10 acabou 10 s depois de o carro parar no box). Uma vez só.
    if (nowMs != null && agora && nowMs - agora.t > SEM_DADO_MS && paradoDesdeT != null && !paradaContada) marcarParada();
    const ultima = voltas.length ? voltas[voltas.length - 1] : null;
    // REFERÊNCIA ÚNICA (erro 2): tudo que compara sai só das voltas que valem
    const validas = voltas.filter(v => !v.descarte), ultimaValida = validas.length ? validas[validas.length - 1] : null;
    marcarValidade(validas);
    const melhorVolta = validas.reduce((m, v) => (m == null || v.tempoS < m.tempoS ? v : m), null);
    const melhoresSetores = [];
    for (let i = 0; i < nSetores; i++) melhoresSetores.push(melhor(validas, v => v.setoresS ? v.setoresS[i] : null));
    const idealSetores = melhoresSetores.every(s => s != null) ? r3(melhoresSetores.reduce((s, v) => s + v, 0)) : null;
    // melhor passagem VÁLIDA de cada trecho (a de resfriamento entra só nos trechos de antes do box); empate = a 1ª
    const refTrechos = trechos.map((_, i) => {
      let m = null;
      for (const v of voltas) {
        if (!trechoVale(v, i)) continue;
        const x = v.trechos[i].tempoS;
        if (x != null && (m == null || x < m.tempoS)) m = { n: v.n, tempoS: x };
      }
      return m;
    });
    const melhoresValidos = refTrechos.map(r => (r ? r.tempoS : null));
    // "ideal pelos trechos" (rodapé do quadro de curvas): soma da melhor passagem válida de cada trecho
    const idealValidas = trechos.length && refTrechos.every(r => r)
      ? r3(melhoresValidos.reduce((s, v) => s + v, 0)) : null;
    const idealS = idealValidas != null ? idealValidas : idealSetores;
    const referencia = {
      n: melhorVolta ? melhorVolta.n : null,
      tempoS: melhorVolta ? melhorVolta.tempoS : null,
      nome: melhorVolta ? 'melhor volta válida · V' + melhorVolta.n : null,
      idealS,
      idealComo: idealValidas != null ? 'trechos' : (idealSetores != null ? 'setores' : null),
      trechos: refTrechos,
      // buracoS: o maior buraco de sinal na linha (s), quando a volta tem um (erro 3) — o tempo dela não é confiável
      fora: voltas.filter(v => v.descarte).map(v => ({ n: v.n, motivo: v.descarte, trechosValem: v.trechosValem,
        trechosDesde: v.trechosDesde || 0,
        buracoS: v.buracoIniS != null || v.buracoFimS != null ? Math.max(v.buracoIniS || 0, v.buracoFimS || 0) : null })),
    };
    let atual = null;
    if (inicioVoltaT != null && agora) {
      const parciais = [];
      let antes = inicioVoltaT;
      for (const c of cruzSetorT) { parciais.push(r3((c - antes) / 1000)); antes = c; }
      // trechos que a volta em curso JÁ fechou (mesmo formato de volta.trechos): o quadro de curvas da TV mostra a
      // passagem desta volta assim que o carro sai da curva, sem esperar a chegada
      let ini = inicioVoltaT;
      const trechosFeitos = trechos.length ? cruzTrechoT.map((c, i) => {
        const m = trechoMedidas[i] || {}, d = (c - ini) / 1000;
        ini = c;
        return { tempoS: r3(d), kmhEntrada: m.kmhEntrada != null ? r1(m.kmhEntrada) : null,
          kmhMin: m.kmhMin != null ? r1(m.kmhMin) : null, minX: m.minX, minY: m.minY,
          kmhSaida: m.kmhSaida != null ? r1(m.kmhSaida) : null, apiceM: m.apiceM != null ? r1(m.apiceM) : null };
      }) : null;
      const mAgora = trechos.length ? trechoMedidas[cruzTrechoT.length] : null;
      atual = { n: voltaN, decorridoS: r3((agora.t - inicioVoltaT) / 1000), setoresS: parciais,
        setorAtual: parciais.length + 1, trechoAtual: trechos.length ? cruzTrechoT.length + 1 : null, trechos: trechosFeitos,
        apiceAgoraM: mAgora && mAgora.apiceM != null ? r1(mAgora.apiceM) : null,
        // passagem do trecho em curso, ao vivo (Flávio 28/10, item 3 de p1fast-tv-quadro-melhorias-1425): km/h ao cruzar
        // a entrada e a menor até agora — as MESMAS medidas que viram volta.trechos[i] quando o carro sai
        trechoAgora: mAgora ? { kmhEntrada: mAgora.kmhEntrada != null ? r1(mAgora.kmhEntrada) : null,
          kmhMin: mAgora.kmhMin != null ? r1(mAgora.kmhMin) : null } : null };
    }
    // onde a última volta VÁLIDA perdeu para a melhor passagem válida de cada trecho (os 3 maiores), para a TV ler de relance
    const perdasValida = ultimaValida && ultimaValida.trechos
      ? ultimaValida.trechos.map((m, i) => ({ i: i + 1, nome: trechos[i].nome, difS: r3(m.tempoS - melhoresValidos[i]) }))
        .filter(x => x.difS > 0).sort((a, b) => b.difS - a.difS).slice(0, 3)
      : [];
    return {
      fresco,
      agora,
      // parada em curso (box): desde quando, há quantos segundos (até o último ponto) e se já contou
      parado: paradoDesdeT != null && agora
        ? { desdeT: paradoDesdeT, s: r1((agora.t - paradoDesdeT) / 1000), contada: paradaContada } : null,
      // 11/11 (Flávio: «quando ele sai do box para entrar na pista, você bota aquecimento»): depois de uma parada contada,
      // até fechar a 1ª volta sem parada dentro — a MESMA marca que carimba a volta 'aquecimento' (aquecerProxima)
      saidaDoBox: aquecerProxima,
      kmSessao: r3(kmSessaoM / 1000),
      nSetores,
      // opção guardarVoltas: o perfil da volta em curso (a faixa da volta inteira na TV compara com a melhor)
      perfilAtual: guardarVoltas && inicioVoltaT != null ? perfilVolta : null,
      perfilAntesDaLinha: guardarVoltas ? perfilAntes : null,
      // opção guardarVoltas: o ponto do carro agora (formato do perfil), já antes da 1ª chegada — por referência, ver pontoAgora
      pontoAgora: guardarVoltas && temPontoAgora ? pontoAgora : null,
      voltas: voltas.slice(),
      ultimaVolta: ultima,
      // só voltas válidas (referência única): a melhor, a última que vale e o Δ dela contra a melhor
      melhorVolta: melhorVolta ? { n: melhorVolta.n, tempoS: melhorVolta.tempoS } : null,
      ultimaValidaN: ultimaValida ? ultimaValida.n : null,
      deltaUltimaS: ultimaValida && melhorVolta ? r3(ultimaValida.tempoS - melhorVolta.tempoS) : null,
      melhoresSetores,
      voltaIdealS: idealS,
      referencia,
      voltaAtual: atual,
      trechos: { lista: trechos, erro: cortes.erro, melhoresS: melhoresValidos, voltaIdealS: idealValidas, perdasUltima: perdasValida,
        validas: { melhoresS: melhoresValidos, voltaIdealS: idealValidas, ultimaN: ultimaValida ? ultimaValida.n : null,
          ultimaTrechos: ultimaValida ? ultimaValida.trechos : null, perdasUltima: perdasValida,
          descartadas: voltas.filter(v => v.descarte).map(v => ({ n: v.n, motivo: v.descarte })) } },
      mapa: { volta: rastroVolta, ultima: rastroUltima, freadas: freadasMapa.snapshot() },
      circuloG: {
        vivo: agora && agora.gLong != null ? { l: agora.gLong, a: agora.gLat, zeroOk: agora.zeroOk } : null,
        rastro: gRastro.map(p => ({ l: p.l, a: p.a })),
        volta: gVolta, ultima: gUltima,
        picosVolta: picosVolta.n ? { ...picosVolta } : null, picosUltima,
        lado: ladoG.estado(),   // 08/11: { sinal +1 certo / −1 veio trocado / 0 aprendendo, leituras, concordancia }
      },
      pancadas: {
        temGVert: viuGVert,
        leituras: gVertLeituras, leiturasAcima: gVertAcima,
        total: pancadas.length,
        volta: pancadas.filter(p => p.n === voltaN && p.x != null).map(p => ({ x: p.x, y: p.y, g: p.g })),
        ultima: ultima ? pancadas.filter(p => p.n === ultima.n && p.x != null).map(p => ({ x: p.x, y: p.y, g: p.g })) : [],
        lugaresRepetidos: lugaresDaSessao(),
        lugarM: LUGAR_M, voltaMedidaM,   // erro 7: a régua do «mesmo lugar» e a volta medida que a converte
      },
      consistencia: consistenciaDe(validas, nSetores),
      trocas: {
        provavel: true,
        total: trocas.length,
        volta: trocas.filter(tr => tr.n === voltaN && tr.x != null).map(tr => ({ x: tr.x, y: tr.y, kmh: tr.kmh, buracoS: tr.buracoS })),
        ultima: ultima ? trocas.filter(tr => tr.n === ultima.n && tr.x != null).map(tr => ({ x: tr.x, y: tr.y, kmh: tr.kmh, buracoS: tr.buracoS })) : [],
      },
      traseira: {
        provavel: true,
        aConferir: true,          // offset do giro no pacote ainda não conferido em gravação
        temGiro: viuGiro,
        sinalAprendido: detTraseira.sinal() !== 0,
        total: traseiras.length,
        volta: traseiras.filter(e => e.n === voltaN && e.x != null).map(e => ({ x: e.x, y: e.y, excessoDps: e.excessoDps })),
        ultima: ultima ? traseiras.filter(e => e.n === ultima.n && e.x != null).map(e => ({ x: e.x, y: e.y, excessoDps: e.excessoDps })) : [],
      },
    };
  }

  /** Opção guardarPontos: os pontos aceitos até agora (array vivo, só leitura). Sem a opção: []. */
  function pontosAceitos() { return aceitos; }

  return { feedGps, snapshot, pontosAceitos, _fracChegada: fracChegada };
}

export default { criarCerebroGpsTv };
