// ============================================================================
// frenagem-outras-sessoes.js — o BOTÃO «todas as voltas» da visão Frenagem (item 8 do painel p1fast-frenagem-graficos-2105,
// Flávio 09/11: «vamos criando um mapa de calor com pontos, então deixa um botão lá para clicar»).
// Só roda quando o botão é apertado: lê a lista do arquivo da nuvem (listarSessoes), baixa e processa UMA sessão por vez,
// a mais nova primeiro, até OUTRAS_SESSOES_MAX; de cada uma guarda só o extrato pequeno dos pontos de frenagem
// (cerebro-frenagem-trecho.js extratoFrenagem). A conta é a MESMA da tela: indexarSessao (cerebro-replay.js, sessão inteira
// já processada) → criarFrenagemDaSessao (cerebro-tv-visoes.js) → analisarFrenagemPorTrecho. Nenhuma regra nasce aqui.
// A TV do navegador e o motor de fundo do app da Apple TV usam esta MESMA peça.
// ============================================================================
import { indexarSessao } from './cerebro-replay.js';
import { criarFrenagemDaSessao } from './cerebro-tv-visoes.js';
import { extratoFrenagem, juntarOutrasSessoes, OUTRAS_SESSOES_MAX } from './cerebro-frenagem-trecho.js';
import { quandoDaSessao, SESSOES_DEV } from './catalogo-replay.js';

/** «31/10 11h19» (ou o id quando fora do padrão). */
export function rotuloDaSessao(id) {
  const q = quandoDaSessao(id);
  return q ? q.diaRotulo + (/^\d/.test(q.hora) ? ' ' + q.hora : '') : String(id);
}

/** O que a tela escreve ao lado do botão (texto pronto; a tela não decide nada). */
export function textoDasOutras(e) {
  if (!e || !e.pedido) return '';
  if (e.erro && !e.juntas.voltas) return 'não deu para ler o arquivo: ' + e.erro;
  const j = e.juntas;
  const base = j.voltas ? 'mapa de calor: ' + j.voltas + (j.voltas === 1 ? ' passagem' : ' passagens') + ' de ' + j.nSessoes
    + (j.nSessoes === 1 ? ' sessão' : ' sessões')
    : 'nenhuma outra sessão do arquivo freou na pista' + (e.feitas ? ' (' + e.feitas + (e.feitas === 1 ? ' lida)' : ' lidas)') : '');
  return e.carregando ? base + ' · lendo ' + (e.feitas + 1) + ' de ' + e.total + '…' : base;
}

/**
 * @param {object}   o
 * @param {Function} o.listar        () => Promise<[{ sessaoId, nGps }]> (arquivo-sessoes.js listarSessoes, mais nova primeiro)
 * @param {Function} o.carregar      id => Promise<{ pontos }> (replay-tv.js carregarSessaoReplay)
 * @param {Function} o.criarCerebro  () => cérebro da TV COM guardarPontos (a frenagem precisa dos pontos)
 * @param {number}   [o.max]         quantas sessões no máximo (padrão OUTRAS_SESSOES_MAX)
 * @param {Function} [o.aoMudar]     chamada a cada sessão lida (a tela repinta)
 * @param {Function} [o.folga]       () => Promise que deixa a tela respirar entre uma sessão e outra
 */
export function criarOutrasSessoes({ listar, carregar, criarCerebro, max = OUTRAS_SESSOES_MAX, aoMudar = () => {},
  folga = () => new Promise(r => setTimeout(r, 0)) } = {}) {
  const extratos = new Map();              // id → extrato (fica para sempre; é pequeno)
  let pedido = false, carregando = false, feitas = 0, total = 0, erro = null, versao = 0, idAtual = null, juntas = null;
  const mudou = () => { versao++; juntas = null; try { aoMudar(); } catch (_) { /* a tela não derruba a carga */ } };

  async function rodar() {
    carregando = true; erro = null; mudou();
    let ids = [];
    try {
      const lista = await listar();
      ids = (lista || []).map(s => s.sessaoId || s.id).filter(id => id && !SESSOES_DEV[id]).slice(0, max);
    } catch (e) { erro = String((e && e.message) || e); carregando = false; mudou(); return; }
    total = ids.length; feitas = 0; mudou();
    for (const id of ids) {
      if (!extratos.has(id)) {
        try {
          const r = await carregar(id);
          const pontos = (r && r.pontos) || [];
          const si = pontos.length ? indexarSessao(pontos, criarCerebro).sessaoInteira : null;
          const pacote = si ? criarFrenagemDaSessao().ler(si.cerebro, si.snap) : null;
          extratos.set(id, pacote && pacote.ok ? extratoFrenagem(pacote) : {});
        } catch (e) { extratos.set(id, {}); erro = String((e && e.message) || e); }
      }
      feitas++; mudou();
      await folga();
    }
    carregando = false; mudou();
  }

  return {
    /** Botão apertado: começa a carga (uma vez; apertar de novo só mostra o que já veio). idAtual = sessão na tela. */
    pedir(atual) {
      if (atual !== undefined && atual !== idAtual) { idAtual = atual || null; mudou(); }
      if (!pedido) { pedido = true; rodar(); }
      return true;
    },
    /** Sessão que está na tela (ela não entra no mapa de calor). */
    usarAtual(atual) { if ((atual || null) !== idAtual) { idAtual = atual || null; mudou(); } },
    /** { versao, pedido, carregando, feitas, total, erro, juntas: juntarOutrasSessoes(...) } */
    estado() {
      if (!juntas) juntas = juntarOutrasSessoes(Array.from(extratos, ([id, extrato]) => ({ id, rotulo: rotuloDaSessao(id), extrato })), idAtual);
      return { versao, pedido, carregando, feitas, total, erro, juntas };
    },
  };
}
