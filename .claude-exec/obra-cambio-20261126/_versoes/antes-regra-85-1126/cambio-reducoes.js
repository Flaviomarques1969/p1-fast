// ============================================================================
// CÂMBIO · REDUÇÕES — casa ÚNICA (docs/CONTRATO_DADOS.md §2) da conta de cada redução de marcha: quando a marcha cai, o pico de
// rotação logo depois (o motor levado pela roda), quanto isso é do limite do motor e a cor do envelope. Também a rotação de cada
// troca para cima e a marcha na mínima de cada curva, volta a volta. Aba «Câmbio» da TV do box (navegador e Apple TV) e, depois,
// o sinal da redução no monitor do piloto.
//
// Pedido do Flávio, 26/11/2026 ~21h38 (palavras dele): «vamos criar uma aba câmbio, para a gente poder analisar o comportamento do
// câmbio ao longo das voltas no autódromo [...] depois [...] para mostrar como foi a redução que ele fez, se foi dentro do envelope
// aceitável, se chegou muito próximo, se passou muito perto do inaceitável, se foi muito inaceitável vermelho» e «verde dentro do
// envelope, amarelo mais ou menos 10% do limite, ultrapassando o limite, e vermelho acima desses 10% do limite».
// ENVELOPE (decisão dele): limite = a rotação máxima do motor = o LIMITE do conta-giros em motor-faixas.js (casa única; número de
// referência até o dinamômetro, o preparador confirma lá). Verde: pico abaixo de 90% do limite · amarelo: de 90% a 110% (chegou
// perto ou passou até 10%) · vermelho: acima de 110%.
//
// Por que o pico DEPOIS da redução: ao soltar a embreagem na marcha de baixo, quem gira o motor é a roda (rotação = velocidade ×
// relação da marcha × diferencial ÷ circunferência do pneu) — o corte de giro da central não segura isso.
//
// DE ONDE VEM: a amostra 'sample' do canal (FuelTech FT470 lida pelo notebook): `rpm` e `marcha` (pacotes 0x602 e 0x601 da FTCAN,
// 100 por segundo na central; o canal ao vivo leva 5 por segundo — LivePublisher.cs, PublishHz = 5). Sem a marcha da central a
// redução não é medida (a tela diz). Onde (volta e trecho) e a velocidade saem do snapshot do cérebro do GPS da TV no instante da
// amostra (contextoDoSnap) — a mesma posição que a Visão geral mostra; nenhuma conta de pista aqui.
// LIMITE CONHECIDO: com 5 leituras por segundo a 1ª leitura na marcha nova pode chegar até 0,2 s depois do pico — o pico real pode
// ter sido maior do que o lido. O estado leva a cadência MEDIDA e o pacote diz isso na tela.
//
// Regras do detector (cada uma com o porquê):
//  - a redução abre na 1ª leitura de uma marcha engatada MENOR que a última engatada (neutro no meio não conta: 4 → N → 3 = 4ª→3ª);
//  - o pico é a maior rotação lida NA MARCHA NOVA até JANELA_PICO_MS depois — leitura em neutro (embreagem apertada, o «punta-tacco»
//    no vazio) não entra, porque aí é a borboleta que gira o motor e o corte de giro protege;
//  - a janela fecha antes se ele voltar a acelerar (borboleta ≥ TPS_RETOMADA, ou a rotação caiu QUEDA_RETOMADA do pico e subiu de
//    novo), se a marcha mudar ou se a embreagem voltar (neutro) — senão a retomada da saída de curva entraria como «pico»;
//  - abaixo de KMH_MIN_REDUCAO (pit, manobra) não conta: na velocidade baixa a marcha calculada pela central oscila.
// Módulo PURO: amostras entram, estado sai. Não fala com rede, não desenha.
// ============================================================================

import { FAIXAS_MOTOR } from './motor-faixas.js';

/** O envelope do Flávio (26/11): frações do limite. */
export const ENVELOPE_REDUCAO = Object.freeze({ verdeAbaixoDe: 0.90, amareloAte: 1.10 });
/** O limite do motor = o do conta-giros (motor-faixas.js, casa única das faixas do motor). */
export const LIMITE_RPM = FAIXAS_MOTOR.rpm.limite.valor;
/** O pico conta até este tanto depois da 1ª leitura na marcha nova. */
export const JANELA_PICO_MS = 800;
/** Borboleta a partir disto (%) depois da 1ª leitura = voltou a acelerar: o pico da redução acabou. */
export const TPS_RETOMADA = 30;
/** Caiu este tanto do pico e subiu de novo (sem borboleta no canal) = voltou a acelerar. */
export const QUEDA_RETOMADA = 0.03;
/** Abaixo disto (km/h) a redução não conta (pit, manobra). */
export const KMH_MIN_REDUCAO = 20;
/** A rotação da troca para cima = a ÚLTIMA lida na marcha de antes, se for deste tanto antes da troca (a maior da janela pegava
 *  leitura velha com o giro caindo — 26/11, gravação de 31/10: 7.011 no lugar de 6.854). */
export const SUBIDA_JANELA_MS = 600;
/** Quanto da sessão fica guardado (reduções e subidas) — o resto sai pelo começo. */
export const MAX_GUARDADAS = 400;
/** A barra do envelope vai de 50% a 125% do limite. */
export const ESCALA_ENVELOPE = Object.freeze([0.5, 1.25]);

const num = (v) => (typeof v === 'number' && Number.isFinite(v) ? v : null);
const r1 = (v) => Math.round(v * 10) / 10;

/** As três faixas do envelope em rpm para um limite. */
export function envelopeRpm(limite = LIMITE_RPM) {
  return { limite, verdeAte: Math.round(limite * ENVELOPE_REDUCAO.verdeAbaixoDe), amareloAte: Math.round(limite * ENVELOPE_REDUCAO.amareloAte) };
}

/** 'verde' | 'amarelo' | 'vermelho' — pela regra exata do Flávio sobre o pico; null sem pico ou sem limite. */
export function corDaReducao(picoRpm, limite = LIMITE_RPM) {
  const p = num(picoRpm), L = num(limite);
  if (p == null || L == null || L <= 0) return null;
  const f = p / L;
  if (f < ENVELOPE_REDUCAO.verdeAbaixoDe) return 'verde';
  if (f <= ENVELOPE_REDUCAO.amareloAte) return 'amarelo';
  return 'vermelho';
}

/**
 * % do limite em número inteiro que CONCORDA com a cor: 89,6% é verde e aparece «89%»; 110,4% é vermelho e aparece «111%» —
 * arredondar sozinho escreveria «90%» num verde e «110%» num vermelho.
 */
export function pctNaTela(picoRpm, limite = LIMITE_RPM) {
  const cor = corDaReducao(picoRpm, limite);
  if (!cor) return null;
  const r = Math.round((100 * picoRpm) / limite);
  const v = Math.round(100 * ENVELOPE_REDUCAO.verdeAbaixoDe), a = Math.round(100 * ENVELOPE_REDUCAO.amareloAte);
  return cor === 'verde' ? Math.min(v - 1, r) : cor === 'amarelo' ? Math.max(v, Math.min(a, r)) : Math.max(a + 1, r);
}

/** Onde o carro está no snapshot do cérebro do GPS da TV: volta em curso, trecho (nome e tipo) e km/h (só com GPS fresco). */
export function contextoDoSnap(snap) {
  const vazio = { volta: null, trechoI: null, trecho: null, tipo: null, kmh: null };
  if (!snap || typeof snap !== 'object') return vazio;
  const va = snap.voltaAtual, lista = snap.trechos && Array.isArray(snap.trechos.lista) ? snap.trechos.lista : [];
  const i = va && Number.isInteger(va.trechoAtual) ? va.trechoAtual : null;
  const tr = i != null && i >= 1 && i <= lista.length ? lista[i - 1] : null;
  return {
    volta: va && Number.isInteger(va.n) ? va.n : null,
    trechoI: tr ? i : null, trecho: tr ? tr.nome || null : null, tipo: tr ? tr.tipo || null : null,
    kmh: snap.fresco && snap.agora && num(snap.agora.kmh) != null ? snap.agora.kmh : null,
  };
}

/**
 * Leitor do câmbio da sessão. amostra(s, agoraMs, snap): s = payload 'sample' do canal; agoraMs = relógio da tela; snap = o último
 * snapshot do cérebro do GPS que a tela já tem (para volta, trecho e km/h). estado(agoraMs) fecha a janela vencida e devolve tudo.
 */
export function criarLeitorCambio({ limite = LIMITE_RPM } = {}) {
  let n, nRpm, nMarcha, ultimaT, fonte, marcha, marchaAgora, rpmAgora, hist, aberta, reducoes, subidas, curvas, tempos, seq;
  function zerar() {
    n = 0; nRpm = 0; nMarcha = 0; ultimaT = null; fonte = null;
    marcha = null; marchaAgora = null; rpmAgora = null;
    hist = []; aberta = null; reducoes = []; subidas = []; curvas = new Map(); tempos = []; seq = 0;
  }
  zerar();

  function fechar() {
    if (!aberta) return;
    const r = aberta;
    aberta = null;
    const cor = corDaReducao(r.pico, limite);
    reducoes.push({ seq: r.seq, t: r.t, de: r.de, para: r.para, kmh: r.kmh == null ? null : r1(r.kmh), pico: r.pico, leituras: r.leituras,
      pct: r.pico == null ? null : Math.round((1000 * r.pico) / limite) / 1000, cor, volta: r.volta, trechoI: r.trechoI, trecho: r.trecho, tipo: r.tipo });
    if (reducoes.length > MAX_GUARDADAS) reducoes.shift();
  }

  return {
    amostra(s, agoraMs, snap) {
      if (!s || typeof s !== 'object') return false;
      const t = num(agoraMs);
      if (t == null) return false;
      const rpm = num(s.rpm), gl = num(s.marcha), g = gl == null ? null : Math.round(gl);
      if (rpm == null && g == null) return false;
      n++; ultimaT = t; fonte = typeof s.source === 'string' ? s.source : null;
      tempos.push(t);
      while (tempos.length > 2 && t - tempos[0] > 5000) tempos.shift();
      if (rpm != null) { nRpm++; rpmAgora = rpm; }
      if (g != null) { marchaAgora = g; if (g >= 1) nMarcha++; }
      const ctx = contextoDoSnap(snap);
      const kmh = ctx.kmh != null ? ctx.kmh : num(s.speedKmh);
      const tps = num(s.tpsPct);

      // 1) a janela do pico aberta: esta leitura ainda é da redução?
      if (aberta) {
        const venceu = t - aberta.tMarcha > JANELA_PICO_MS;
        const embreagem = g != null && g < 1;                         // neutro de novo: a roda não leva mais o motor
        const outra = g != null && g >= 1 && g !== aberta.para;
        const acelerou = tps != null && tps >= TPS_RETOMADA;
        const subiuDeNovo = rpm != null && aberta.pico != null && aberta.minDepois != null
          && aberta.minDepois < aberta.pico * (1 - QUEDA_RETOMADA) && rpm > aberta.minDepois * 1.01;
        if (venceu || embreagem || outra || acelerou || subiuDeNovo) fechar();
        else if (rpm != null) {
          aberta.leituras++;
          if (aberta.pico == null || rpm > aberta.pico) { aberta.pico = rpm; aberta.minDepois = null; }
          else aberta.minDepois = aberta.minDepois == null ? rpm : Math.min(aberta.minDepois, rpm);
        }
      }

      // 2) troca de marcha (só marcha engatada; neutro e ré não mudam a última engatada)
      if (g != null && g >= 1) {
        if (marcha != null && g < marcha) {
          if (aberta) fechar();
          if (kmh == null || kmh >= KMH_MIN_REDUCAO) {
            aberta = { seq: ++seq, t, tMarcha: t, de: marcha, para: g, pico: rpm, minDepois: null, leituras: rpm != null ? 1 : 0,
              kmh, volta: ctx.volta, trechoI: ctx.trechoI, trecho: ctx.trecho, tipo: ctx.tipo };
          }
        } else if (marcha != null && g > marcha) {
          let rpmTroca = null;
          for (let k = hist.length - 1; k >= 0; k--) {
            const h = hist[k];
            if (t - h.t > SUBIDA_JANELA_MS) break;
            if (h.g === marcha && h.rpm != null) { rpmTroca = h.rpm; break; }
          }
          subidas.push({ t, de: marcha, para: g, rpm: rpmTroca, volta: ctx.volta, kmh: kmh == null ? null : r1(kmh) });
          if (subidas.length > MAX_GUARDADAS) subidas.shift();
        }
        marcha = g;
      }

      // 3) a marcha na MÍNIMA de cada curva, por volta (a leitura de menor km/h dentro da curva)
      if (ctx.tipo === 'curva' && ctx.volta != null && kmh != null && g != null && g >= 1) {
        const k = ctx.volta + '|' + ctx.trechoI, c = curvas.get(k);
        if (!c || kmh < c.kmh) curvas.set(k, { volta: ctx.volta, i: ctx.trechoI, nome: ctx.trecho, kmh: r1(kmh), marcha: g, rpm });
        if (curvas.size > 200) {   // só as últimas voltas importam para a tela
          const corte = ctx.volta - 12;
          for (const [kk, v] of curvas) if (v.volta < corte) curvas.delete(kk);
        }
      }

      hist.push({ t, rpm, g });
      while (hist.length && t - hist[0].t > 1000) hist.shift();
      return true;
    },
    /** Tudo o que o leitor sabe (cópia). Fecha antes a janela que já venceu pelo relógio (a transmissão pode ter parado nela). */
    estado(agoraMs) {
      const t = num(agoraMs);
      if (aberta && t != null && t - aberta.tMarcha > JANELA_PICO_MS) fechar();
      const dt = tempos.length >= 2 ? (tempos[tempos.length - 1] - tempos[0]) / 1000 : 0;
      return {
        n, nRpm, nMarcha, ultimaT, fonte, limite,
        marcha: marcha, marchaAgora, rpmAgora,
        cadenciaHz: dt > 0 ? r1((tempos.length - 1) / dt) : null,
        medindo: aberta ? { de: aberta.de, para: aberta.para, pico: aberta.pico, desde: aberta.tMarcha } : null,
        reducoes: reducoes.map((r) => ({ ...r })),
        subidas: subidas.map((x) => ({ ...x })),
        curvas: [...curvas.values()].map((c) => ({ ...c })),
      };
    },
    reiniciar() { zerar(); },
  };
}

export default { ENVELOPE_REDUCAO, LIMITE_RPM, JANELA_PICO_MS, TPS_RETOMADA, QUEDA_RETOMADA, KMH_MIN_REDUCAO, SUBIDA_JANELA_MS,
  MAX_GUARDADAS, ESCALA_ENVELOPE, envelopeRpm, corDaReducao, pctNaTela, contextoDoSnap, criarLeitorCambio };
