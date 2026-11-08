// ============================================================================
// DELTA DO TRECHO × MELHOR DE TODOS OS TEMPOS — casa única do número em cima da Força G da TV do box
// (pedido do Flávio, 07/11/2026 ~18h5x: os números do painel da Força G viram SÓ o delta do trecho mostrado contra a
// melhor passagem de TODOS os tempos daquele trecho, na regulagem atual do carro).
//
// Módulo PURO: entra o snapshot do cérebro GPS da TV (cerebro-gps-tv.js com guardarVoltas) e o histórico lido da nuvem
// (web/cockpit/historico-velocidades.js, campo `pacotes`); sai o delta pronto — a tela só escreve.
//
// Qual trecho: a ÚLTIMA CURVA que o carro FECHOU (saiu dela) — da volta em curso, se já fechou alguma curva nela; senão
// a última curva da última volta fechada. Dentro de uma curva, o número segue sendo o da curva anterior (o tempo da
// curva só existe quando o carro sai dela); na reta, o da curva que acabou de passar.
//
// Melhor de todos os tempos (o menor tempo válido daquela curva), SEM contar a própria passagem mostrada:
//   - histórico: as voltas gravadas na nuvem desde que a regulagem vigente começou a valer, pela MESMA regra da nuvem
//     (resumoDoDia de volta-sozinha.js: volta descartada fora; volta que entrou no box só com os trechos de antes do
//     box). O trecho casa pelo NOME (pacote.trechosNomes), nunca pela posição. Volta da nuvem que começou a menos de
//     MESMA_VOLTA_MS da passagem mostrada é ela mesma (já subiu) e sai da conta.
//   - sessão: as voltas fechadas desta sessão, pela regra do cérebro (trechoVale), menos a volta da passagem mostrada.
// Δ = tempo da passagem − melhor. Negativo = recorde novo (ganhou); positivo = perdeu.
// Rótulo honesto (`base`): 'regulagem' | 'carro' (histórico lido sem regulagem) | 'sessao' (histórico não lido).
// ============================================================================

import { resumoDoDia, MESMA_VOLTA_MS } from './volta-sozinha.js';
import { trechoVale } from './cerebro-gps-tv.js';

const r3 = (x) => Math.round(x * 1000) / 1000;
const num = (v) => (typeof v === 'number' && isFinite(v) ? v : null);

/** A última curva fechada: {i (índice na lista), n (volta), tempoS, inicioT|null, daVoltaEmCurso} ou null. */
export function ultimaCurvaFechada(s) {
  const lista = (s && s.trechos && s.trechos.lista) || [];
  if (!lista.length) return null;
  const at = s.voltaAtual;
  const feitos = (at && Array.isArray(at.trechos)) ? at.trechos : [];
  for (let i = Math.min(feitos.length, lista.length) - 1; i >= 0; i--) {
    if (lista[i].tipo === 'curva' && num(feitos[i] && feitos[i].tempoS) != null) {
      return { i, n: at.n, tempoS: feitos[i].tempoS, inicioT: null, daVoltaEmCurso: true };
    }
  }
  const voltas = Array.isArray(s.voltas) ? s.voltas : [];
  for (let k = voltas.length - 1; k >= 0; k--) {
    const v = voltas[k];
    if (!Array.isArray(v.trechos)) continue;
    for (let i = Math.min(v.trechos.length, lista.length) - 1; i >= 0; i--) {
      if (lista[i].tipo === 'curva' && num(v.trechos[i] && v.trechos[i].tempoS) != null) {
        return { i, n: v.n, tempoS: v.trechos[i].tempoS, inicioT: num(v.inicioT), daVoltaEmCurso: false };
      }
    }
  }
  return null;
}

/** Menor tempo válido da curva `nome` no histórico da nuvem, sem a volta que começou em `inicioT` (±MESMA_VOLTA_MS). */
export function melhorNoHistorico(historico, nome, inicioT) {
  const pacotes = historico && Array.isArray(historico.pacotes) ? historico.pacotes : null;
  if (!pacotes) return null;
  const limpos = pacotes.map((p) => ({ ...p, voltas: (p.voltas || []).filter((v) =>
    !(inicioT != null && num(v.inicioT) != null && Math.abs(v.inicioT - inicioT) < MESMA_VOLTA_MS)) }));
  // resumoDoDia lê os nomes da 1ª gravação que tem nomes: junta só as gravações com a MESMA lista de trechos, por nome
  let melhor = null;
  const grupos = new Map();
  for (const p of limpos) {
    const chave = JSON.stringify(p.trechosNomes || []);
    if (!grupos.has(chave)) grupos.set(chave, []);
    grupos.get(chave).push(p);
  }
  for (const grupo of grupos.values()) {
    const r = resumoDoDia(grupo);
    const t = (r.melhorTrecho || []).find((m) => m.nome === nome);
    if (t && num(t.tempoS) != null && (melhor == null || t.tempoS < melhor.tempoS)) {
      melhor = { tempoS: t.tempoS, n: t.n ?? null, gravacao: t.gravacao ?? null };
    }
  }
  return melhor;
}

/** Menor tempo válido da curva i nas voltas fechadas da sessão, sem a volta `semN` (a da passagem mostrada). */
export function melhorNaSessao(s, i, semN) {
  let m = null;
  for (const v of (Array.isArray(s && s.voltas) ? s.voltas : [])) {
    if (v.n === semN || !trechoVale(v, i)) continue;
    const x = num(v.trechos[i] && v.trechos[i].tempoS);
    if (x != null && (m == null || x < m.tempoS)) m = { tempoS: x, n: v.n };
  }
  return m;
}

/**
 * Snapshot do cérebro + histórico → delta do trecho.
 * @returns {{ok:boolean, motivo:string|null, curva:{i,nome}|null, volta:number|null, tempoS:number|null,
 *   melhorS:number|null, deltaS:number|null, melhorDe:'historico'|'sessao'|null, base:'regulagem'|'carro'|'sessao'}}
 */
export function deltaDoTrecho(s, historico) {
  const lido = !!(historico && Array.isArray(historico.pacotes));
  const base = !lido ? 'sessao' : historico.regulagem ? 'regulagem' : 'carro';
  const vazio = (motivo, extra = {}) => ({ ok: false, motivo, curva: null, volta: null, tempoS: null, melhorS: null,
    deltaS: null, melhorDe: null, base, ...extra });
  if (!s) return vazio('aguardando o cérebro');
  const lista = (s.trechos && s.trechos.lista) || [];
  if (!lista.some((t) => t.tipo === 'curva')) return vazio('pista sem curvas cadastradas');
  const p = ultimaCurvaFechada(s);
  if (!p) return vazio('nenhuma curva fechada ainda');
  const tr = lista[p.i];
  const curva = { i: tr.i, nome: tr.nome };
  const h = melhorNoHistorico(historico, tr.nome, p.inicioT);
  const se = melhorNaSessao(s, p.i, p.daVoltaEmCurso ? null : p.n);
  const melhor = h && (!se || h.tempoS <= se.tempoS) ? { ...h, de: 'historico' } : se ? { ...se, de: 'sessao' } : null;
  const comum = { curva, volta: p.n, tempoS: p.tempoS };
  if (!melhor) return vazio('primeira passagem válida desta curva', comum);
  return { ok: true, motivo: null, ...comum, melhorS: melhor.tempoS, deltaS: r3(p.tempoS - melhor.tempoS),
    melhorDe: melhor.de, base };
}

export default { deltaDoTrecho, ultimaCurvaFechada, melhorNoHistorico, melhorNaSessao };
