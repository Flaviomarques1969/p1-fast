// velocidades-extremas.js — maior e menor velocidade: de TODAS as voltas na regulagem atual do carro e da MELHOR volta.
//
// Pedido do Flávio (07/11/2026, TV do box, quadro de curvas): "qual a maior velocidade em todas as voltas daquela
// configuração [...] e qual a menor velocidade [...] de todos os tempos naquela configuração de carro e aí a mesma
// informação mas da melhor volta, na melhor volta qual foi a maior velocidade e a menor velocidade".
//
// Casa ÚNICA desta conta (docs/CONTRATO_DADOS.md: a tela só exibe). A velocidade máxima e mínima de UMA volta é a mesma
// conta que a nuvem grava em volta_sozinha.pacote.voltas[] (faixaKmh, cerebro-pagina-volta.js) — aqui só se junta:
//   - TODAS: as voltas VÁLIDAS (sem descarte) gravadas na nuvem desde que a regulagem vigente começou a valer
//            (porta web/cockpit/historico-velocidades.js) + as voltas válidas fechadas desta sessão (cérebro ao vivo).
//   - MELHOR: a melhor volta VÁLIDA da sessão (a referência única da TV, s.melhorVolta — a mesma do «nº N» do quadro).
// Volta que não vale (aquecimento, resfriamento, parada) não entra: a mínima de uma volta de box seria a do pit.
//
// Rótulo honesto (`base`): 'regulagem' = histórico lido e regulagem conhecida; 'carro' = histórico lido sem saber a
// regulagem (todas as gravações do carro); 'sessao' = histórico ainda não lido (só esta sessão).

import { faixaKmh } from './cerebro-pagina-volta.js';

const r1 = (x) => Math.round(x * 10) / 10;
const num = (v) => (typeof v === 'number' && isFinite(v) ? v : null);

/** Máx/mín de uma volta fechada do cérebro (perfil), arredondadas como a nuvem grava (1 casa). */
export function faixaDaVolta(v, memo) {
  if (!v || !Array.isArray(v.perfil) || !v.perfil.length) return null;
  const { vMax, vMin } = faixaKmh(v.perfil, memo);
  return vMax == null ? null : { max: r1(vMax), min: r1(vMin) };
}

/**
 * voltas: s.voltas do cérebro (guardarVoltas: true); melhor: s.melhorVolta (válida);
 * historico: undefined/null (não lido) | { regulagem: { id, nome, desde } | null, voltas: [{ kmhMax, kmhMin }] }.
 * memo: WeakMap opcional (perfil de volta fechada nunca muda).
 */
export function velocidadesExtremas({ voltas = [], melhor = null, historico, memo } = {}) {
  let max = null, min = null, n = 0;
  const somar = (a, b) => {
    a = num(a); b = num(b);
    if (a == null || b == null) return;
    n++;
    if (max == null || a > max) max = a;
    if (min == null || b < min) min = b;
  };
  const lido = !!(historico && Array.isArray(historico.voltas));
  if (lido) for (const v of historico.voltas) if (!v.descarte) somar(v.kmhMax, v.kmhMin);
  for (const v of voltas) {
    if (v.descarte) continue;
    const f = faixaDaVolta(v, memo);
    if (f) somar(f.max, f.min);
  }
  const reg = lido && historico.regulagem ? historico.regulagem : null;
  const fm = melhor ? faixaDaVolta(melhor, memo) : null;
  return {
    todas: n ? { max: r1(max), min: r1(min), nVoltas: n } : null,
    base: !lido ? 'sessao' : reg ? 'regulagem' : 'carro',
    regulagem: reg ? { nome: reg.nome || null, desde: reg.desde || null } : null,
    melhor: fm ? { n: melhor.n, max: fm.max, min: fm.min } : null,
  };
}

export default { faixaDaVolta, velocidadesExtremas };
