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
const FOLGA_REDUCAO_KMH = 5;    // folga para o ruído do GPS numa arrancada

/** Máx/mín de uma volta fechada do cérebro (perfil), arredondadas como a nuvem grava (1 casa). */
export function faixaDaVolta(v, memo) {
  if (!v || !Array.isArray(v.perfil) || !v.perfil.length) return null;
  const { vMax, vMin } = faixaKmh(v.perfil, memo);
  return vMax == null ? null : { max: r1(vMax), min: r1(vMin) };
}

/**
 * Máx/mín do que o carro já andou numa volta ainda não validada (Flávio 08/11: "anotados já na 1ª volta, subindo conforme o
 * carro anda"). Máxima = qualquer ponto. Mínima = só ponto dentro de uma CURVA: a entrada do box fica dentro da margem da
 * pista (medido em 31/10: u≈10, p>0,95, ~50 km/h), então «na pista» não separa o box; a curva separa.
 * Na saída do box o carro arranca devagar sobre um trecho que o mapa projeta dentro de curva (31/10 14-19-34: 15,3 km/h, contra
 * 79,9 da mínima real): só vale como mínima o ponto em que o carro veio mais rápido e reduziu (FOLGA_REDUCAO_KMH abaixo do pico
 * até ali). Arrancada só sobe, então nunca conta — sem número de velocidade fixo, que dependeria da pista.
 * min fica null até o carro entrar na 1ª curva (nunca 0 inventado).
 */
export function faixaEmCurso(perfil, curvas) {
  if (!Array.isArray(perfil) || !perfil.length || !Array.isArray(curvas) || !curvas.length) return null;
  let max = null, min = null, pico = null;
  for (const q of perfil) {
    const k = num(q && q.kmh);
    if (k == null) continue;
    if (max == null || k > max) max = k;
    if (pico == null || k > pico) pico = k;
    const p = num(q.p);
    if (k > pico - FOLGA_REDUCAO_KMH || p == null || !curvas.some(c => p >= c.de && p <= c.ate)) continue;
    if (min == null || k < min) min = k;
  }
  return max == null ? null : { max, min };
}

/**
 * Volta que terminou entrando no box (Flávio 08/11, painel p1fast-tv-coluna-3-decisoes-1651, item 2 = B: sai INTEIRA do máx/mín).
 * O descarte 'resfriamento' do cérebro só chega depois que o carro fica parado (PARADA_S) e não chega se a gravação acaba antes;
 * aqui ela sai na hora em que fecha. Numa volta normal o ponto mais lento é uma curva; na do box é a reta depois da última curva
 * (31/10 14-19-34: V4 a 28,3 km/h, as outras 79,9–82,4 em curva). Sem número de velocidade fixo, que dependeria da pista.
 */
export function entrouNoBox(v, curvas) {
  if (!v || !Array.isArray(v.perfil) || !Array.isArray(curvas) || !curvas.length) return false;
  const fim = Math.max(...curvas.map(c => c.ate));
  let lento = null;
  for (const q of v.perfil) {
    const k = num(q && q.kmh);
    if (k != null && (lento == null || k < lento.k)) lento = { k, p: num(q.p) };
  }
  return !!lento && lento.p != null && lento.p > fim;
}

/**
 * voltas: s.voltas do cérebro (guardarVoltas: true); melhor: s.melhorVolta (válida);
 * historico: undefined/null (não lido) | { regulagem: { id, nome, desde } | null, voltas: [{ kmhMax, kmhMin }] }.
 * memo: WeakMap opcional (perfil de volta fechada nunca muda).
 * emCurso + curvas (08/11): s.perfilAtual e as curvas da pista — o que o carro já andou entra na conta na hora. Sem `curvas`,
 * nada muda (a conta antiga). nVoltas continua contando só volta válida fechada ou gravada.
 * antesDaLinha (08/11): s.perfilAntesDaLinha, a saída do box até a 1ª chegada; só soma enquanto não há volta válida.
 */
export function velocidadesExtremas({ voltas = [], melhor = null, historico, memo, emCurso = null, antesDaLinha = null, curvas = null } = {}) {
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
  const foraDaConta = (v) => !!v.descarte || entrouNoBox(v, curvas);
  for (const v of voltas) {
    if (foraDaConta(v)) continue;
    const f = faixaDaVolta(v, memo);
    if (f) somar(f.max, f.min);
  }
  // o que ainda não é volta válida: soma só no número, sem contar volta
  let parcial = false;
  const somarParcial = (f) => {
    if (!f) return;
    parcial = true;
    if (max == null || f.max > max) max = f.max;
    if (f.min != null && (min == null || f.min < min)) min = f.min;
  };
  if (Array.isArray(curvas) && curvas.length) {
    // sem nenhuma volta válida ainda: as fechadas descartadas passam pelo MESMO filtro, senão o número da 1ª volta (aquecimento)
    // sumiria na hora em que ela fecha
    if (!n) {
      somarParcial(faixaEmCurso(antesDaLinha, curvas));
      for (const v of voltas) if (foraDaConta(v)) somarParcial(faixaEmCurso(v.perfil, curvas));
    }
    somarParcial(faixaEmCurso(emCurso, curvas));
  }
  const reg = lido && historico.regulagem ? historico.regulagem : null;
  const fm = melhor ? faixaDaVolta(melhor, memo) : null;
  return {
    todas: n || parcial ? { max: r1(max), min: min == null ? null : r1(min), nVoltas: n } : null,
    base: !lido ? 'sessao' : reg ? 'regulagem' : 'carro',
    regulagem: reg ? { nome: reg.nome || null, desde: reg.desde || null } : null,
    melhor: fm ? { n: melhor.n, max: fm.max, min: fm.min } : null,
  };
}

export default { faixaDaVolta, faixaEmCurso, entrouNoBox, velocidadesExtremas };
