// curva-pela-linha.js — em qual curva o carro está, pelas LINHAS da casa única da pista (PISTA ÚNICA, Flávio 07/11/2026:
// "ponto de entrada, ponto de saída, ápice, tudo tem que estar num componente só, que todas as telas consultam").
// Casa: _design-reference/BARRAS-BRASILIA-FLAVIO-APROVADO-2026-05-27.json (entrada_line_gps, saida_line_gps, apice_gps).
// Entrou = cruzou a linha de ENTRADA da curva (25 m antes da freada mais cedo medida); saiu = cruzou a linha de SAÍDA.
// O cruzamento é o MESMO do detector do carro (caminhoCruzaLinha). Antes de 07/11 os cockpits decidiam por conta própria
// "entrou = chegou a 40 m do ápice; saiu = passou de 60 m" — uma segunda definição de entrada fora da casa.
// Pura (sem DOM). Catraca: tests/node-smoke-cockpit-curva-pela-linha.mjs.
import { caminhoCruzaLinha } from './trecho-detector.js';

// Rede de segurança: se a linha de saída não for vista (GPS falhou bem na hora), a passagem fecha quando o carro
// estiver a mais disso do ápice — longe o bastante para nunca cortar uma curva de verdade. Passagem fechada pela rede
// NÃO VALE (valida:false): a tela não grava tempo nem compara. Caso medido (gravação 24/05, ponto 65): saindo do box a
// ~25 km/h o carro cruza o prolongamento da entrada da CURVA 01, passa a 99 m do ápice e nunca cruza a saída.
export const SAIR_SEGURANCA_M = 400;

// Salto do GPS (ao ligar, o receptor pula 100–230 m com o mesmo relógio): um passo de mais de SALTO_M em menos de
// SALTO_DT_MS é impossível para o carro (seria 360 km/h) e NÃO pode cruzar linha nenhuma. A régua é a distância,
// não a velocidade: o relógio do GPS às vezes marca 1 ms entre dois pontos de corrida a ~30 m um do outro (gravação
// 24/05, ponto 343 = a SAÍDA da Reta Oposta) — uma régua de m/s descartaria esse passo de verdade.
export const SALTO_M = 100;
export const SALTO_DT_MS = 1000;

/** prev → pos é salto do GPS? Sem relógio (t) nos dois pontos, vale só a distância. */
export function ehSaltoGps(prev, pos, metros) {
  if (!prev) return false;
  if (metros(prev, pos) <= SALTO_M) return false;
  if (!Number.isFinite(prev.t) || !Number.isFinite(pos.t)) return true;
  return pos.t - prev.t < SALTO_DT_MS;
}

/** Converte os trechos da casa (formato do JSON) no formato que as telas usam. */
export function curvasDaCasa(trechos) {
  return trechos.map(c => ({
    id: c.id, nome: c.nome || c.id,
    apice: { lat: c.apice_gps.lat, lng: c.apice_gps.lng },
    entrada: c.entrada_line_gps, saida: c.saida_line_gps,
  }));
}

/**
 * Um passo do GPS. ativa = curva em que o carro está (ou null); prev/pos = posição anterior e atual ({lat,lng});
 * metros(a,b) = distância da tela; t (ms) na posição liga o filtro de salto. Devolve { saiu, entrou }: saiu = fechar a passagem da ativa; entrou = curva nova
 * (pode acontecer no mesmo passo em que saiu, quando saída e entrada seguinte ficam a menos de um passo de GPS);
 * valida = a passagem que fechou cruzou a linha de saída (false = fechou pela rede dos SAIR_SEGURANCA_M: descartar).
 */
export function passoCurva(ativa, prev, pos, curvas, metros) {
  if (ehSaltoGps(prev, pos, metros)) return { saiu: false, entrou: null, salto: true };
  let saiu = false, valida = false;
  if (ativa) {
    valida = !!(prev && caminhoCruzaLinha(prev, pos, ativa.saida.a, ativa.saida.b));
    saiu = valida || metros(pos, ativa.apice) > SAIR_SEGURANCA_M;
    if (!saiu) return { saiu: false, entrou: null, valida: false };
  }
  if (!prev) return { saiu, entrou: null, valida };
  const entrou = curvas.find(c => c !== ativa && caminhoCruzaLinha(prev, pos, c.entrada.a, c.entrada.b)) || null;
  return { saiu, entrou, valida };
}
