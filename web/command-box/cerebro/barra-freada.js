// ============================================================================
// BARRA DA FREADA — casa única da barra vertical ao lado esquerdo do mapa da TV do box (app da Apple TV)
// (pedido do Flávio, 07/11/2026, ditado: «do lado esquerdo do mapa da pista, de cima até embaixo, coloque uma faixa
// [...] três vezes mais larga do que o cinza da pista [...] representando a intensidade da frenagem, a hora que começa a
// frear e a hora que ele termina essa frenagem, e [...] um comparativo com a melhor passagem naquele trecho: do ponto do
// ápice, quantos metros foi aquela frenada, e em qual velocidade o carro estava — faz isso só no mapa»).
//
// Módulo PURO: entra o snapshot do cérebro GPS da TV (cerebro-gps-tv.js com guardarVoltas), sai a barra pronta — a
// tela só desenha. Nenhuma régua nova de freada: pisou/soltou/pico são o medirFrenagem + recorte de
// cerebro-tv-blocos-gps.js (a MESMA conta do quadro, da visão FRENAGEM e do mapa); a «melhor passagem» de cada curva é a
// casa única snapshot.referencia.trechos[i] (melhor passagem VÁLIDA do trecho, 07/11 — nunca s.melhorVolta).
//
// Eixo da barra: metros ANTES DO ÁPICE da curva (0 = ápice, embaixo; ESCALA_BARRA_M no alto, fixo — «marcou, fica
// naquele lugar», regra da TV de 28/10). O ápice é o do cadastro (lista[i].apice), achado no traçado da própria volta
// (ponto do recorte mais perto dele); volta em curso que ainda não chegou ao ápice usa o da melhor passagem (os metros
// contam da linha de entrada, que é fixa — pista única de 07/11).
//
// Qual curva: a do trecho em curso; na reta, a última curva por onde o carro passou (o resultado fica na tela até a
// próxima curva começar). Antes da 1ª curva da volta, a última curva da volta anterior.
// ============================================================================

import { recorte, medirFrenagem, ANTES_DA_ENTRADA_M } from './cerebro-tv-blocos-gps.js';
import { FREIO_G, SOLTOU_G } from './freadas-mapa.js';

export const ESCALA_BARRA_M = 300;     // alto da barra = 300 m antes do ápice (31/10 manhã: a freada mais cedo pisou a
                                       // 277,5 m do ápice, CURVA DA JUNÇÃO v3; a mais tarde a 114 m, CURVA "S")
export const PONTOS_TRILHA_BARRA = 40; // intensidade: até 40 pedaços da freada (do pisou ao soltou)
export const APICE_PERTO_U = 10;       // ponto do traçado a até 10 unidades do desenho (~16 m; 31/10: 1 un = 1,58 m) = passou
export const APICE_PASSOU_M = 10;      // pelo ápice — e só depois de andar 10 m além do ponto mais perto (ao vivo, o ponto
                                       // mais perto ainda muda enquanto o carro chega)

const r1 = (x) => Math.round(x * 10) / 10;
const r2 = (x) => Math.round(x * 100) / 100;

/** Metros da linha de entrada até o ápice, no traçado desta passagem; null se ela ainda não chegou perto dele. */
function apiceDaPassagem(pts, dEnt, apice) {
  if (!apice || typeof apice.x !== 'number') return null;
  let best = null, bestD2 = Infinity;
  for (const q of pts) {
    if (q.x == null || q.y == null) continue;
    const d2 = (q.x - apice.x) ** 2 + (q.y - apice.y) ** 2;
    if (d2 < bestD2) { bestD2 = d2; best = q; }
  }
  if (!best || Math.sqrt(bestD2) > APICE_PERTO_U) return null;
  const ultimo = pts[pts.length - 1];
  return ultimo.d - best.d >= APICE_PASSOU_M ? r1(best.d - dEnt) : null;
}

/**
 * Uma passagem (perfil de uma volta) pela curva tr. apiceReserva = metros da entrada até o ápice de outra passagem,
 * usado quando esta ainda não chegou ao ápice (volta em curso).
 */
function medir(perfil, tr, n, { aoVivo = false, apiceReserva = null } = {}) {
  const base = { volta: n, aoVivo };
  const rc = perfil ? recorte(perfil, tr.de, tr.ate, ANTES_DA_ENTRADA_M) : null;
  if (!rc) return { ...base, ok: false, motivo: aoVivo ? 'carro ainda não entrou na curva' : 'volta sem pontos nesta curva' };
  const f = medirFrenagem(rc.pts, rc.dEnt);
  if (!f.ok) return { ...base, ok: false, motivo: f.motivo };
  const proprio = apiceDaPassagem(rc.pts, rc.dEnt, tr.apice);
  const apiceM = proprio != null ? proprio : apiceReserva;
  const comG = rc.pts.filter((q) => q.gl != null);
  const ultimo = comG[comG.length - 1];
  if (!f.freou) {
    return { ...base, ok: true, freou: false, apiceM, apiceDaVolta: proprio != null,
      kmhMin: f.kmhMin != null ? Math.round(f.kmhMin) : null, freando: false };
  }
  const pisouM = f.inicioFreadaM;
  const soltouM = f.soltouM != null ? f.soltouM : f.minimaM;
  // ainda freando = volta em curso cujo último ponto continua abaixo do «soltou» (−0,1 G) depois da pisada
  const freando = aoVivo && ultimo && ultimo.gl <= SOLTOU_G && ultimo.d - rc.dEnt >= pisouM;
  const qIni = comG.find((q) => q.d - rc.dEnt >= pisouM - 0.05) || null;
  const naFreada = comG.filter((q) => q.d - rc.dEnt >= pisouM - 0.05 && q.d - rc.dEnt <= soltouM + 0.05);
  const passo = Math.max(1, Math.ceil(naFreada.length / PONTOS_TRILHA_BARRA));
  const antes = (m) => (apiceM != null ? r1(apiceM - m) : null);   // metros ANTES do ápice (negativo = depois)
  const trilha = apiceM == null ? [] : naFreada.filter((q, k) => k % passo === 0 || k === naFreada.length - 1)
    .map((q) => ({ a: r1(apiceM - (q.d - rc.dEnt)), g: r2(q.gl) }));
  return {
    ...base, ok: true, freou: true, freando, apiceM, apiceDaVolta: proprio != null,
    pisouAntesM: antes(pisouM),            // «freou a N m do ápice»
    soltouAntesM: antes(soltouM),          // onde tirou o pé (> −0,1 G); negativo = soltou depois do ápice
    distanciaM: r1(soltouM - pisouM),      // tamanho da freada
    kmhPisou: qIni && qIni.kmh != null ? Math.round(qIni.kmh) : null,   // velocidade quando pisou
    kmhMin: f.kmhMin != null ? Math.round(f.kmhMin) : null,
    picoG: f.picoFreioG,
    trilha,
  };
}

/** Índice (na lista de trechos) da curva que a barra mostra e de qual volta: {idx, fonte:'atual'|'ultima'} ou null. */
function curvaEmFoco(s, lista) {
  const at = s.voltaAtual;
  const iAgora = at && typeof at.trechoAtual === 'number' ? at.trechoAtual - 1 : null;
  if (iAgora != null && lista[iAgora]) {
    for (let i = iAgora; i >= 0; i--) if (lista[i].tipo === 'curva') return { idx: i, fonte: 'atual', emCurso: i === iAgora };
  }
  for (let i = lista.length - 1; i >= 0; i--) if (lista[i].tipo === 'curva') return { idx: i, fonte: 'ultima', emCurso: false };
  return null;
}

/**
 * Snapshot do cérebro GPS da TV → barra da freada.
 * @returns {{ok:boolean, motivo:string|null, escalaM:number, freioG:number, curva:{i,nome}|null,
 *   emCurso:boolean, agora:object|null, melhor:object|null, dif:object|null}}
 */
export function barraDaFreada(s) {
  const vazio = (motivo) => ({ ok: false, motivo, escalaM: ESCALA_BARRA_M, freioG: FREIO_G, curva: null, emCurso: false,
    agora: null, melhor: null, dif: null });
  if (!s) return vazio('aguardando o cérebro');
  const lista = (s.trechos && s.trechos.lista) || [];
  if (!lista.some((t) => t.tipo === 'curva')) return vazio('pista sem curvas cadastradas');
  const foco = curvaEmFoco(s, lista);
  if (!foco) return vazio('pista sem curvas cadastradas');
  const tr = lista[foco.idx];
  const voltas = Array.isArray(s.voltas) ? s.voltas : [];

  const ref = s.referencia && Array.isArray(s.referencia.trechos) ? s.referencia.trechos[foco.idx] : null;
  const vRef = ref ? voltas.find((v) => v.n === ref.n) : null;
  const melhor = vRef && vRef.perfil ? medir(vRef.perfil, tr, vRef.n) : null;
  if (melhor) melhor.tempoS = ref.tempoS;

  let agora = null;
  const apiceReserva = melhor && melhor.apiceM != null ? melhor.apiceM : null;
  if (foco.fonte === 'atual' && Array.isArray(s.perfilAtual)) {
    agora = medir(s.perfilAtual, tr, s.voltaAtual ? s.voltaAtual.n : null, { aoVivo: foco.emCurso, apiceReserva });
  } else if (voltas.length && voltas[voltas.length - 1].perfil) {
    const u = voltas[voltas.length - 1];
    agora = medir(u.perfil, tr, u.n, { apiceReserva });
  }

  const dif = agora && melhor && agora.freou && melhor.freou && agora.pisouAntesM != null && melhor.pisouAntesM != null
    ? { pisouM: r1(agora.pisouAntesM - melhor.pisouAntesM),           // > 0 = pisou mais cedo que na melhor
        distanciaM: agora.freando ? null : r1(agora.distanciaM - melhor.distanciaM),
        kmh: agora.kmhPisou != null && melhor.kmhPisou != null ? agora.kmhPisou - melhor.kmhPisou : null }
    : null;

  return {
    ok: true, motivo: null, escalaM: ESCALA_BARRA_M, freioG: FREIO_G,
    curva: { i: tr.i, nome: tr.nome }, emCurso: foco.emCurso,
    agora, melhor: melhor || null,
    semMelhor: melhor ? null : 'sem volta válida nesta curva ainda',
    dif,
  };
}

export default { barraDaFreada };
