// ============================================================================
// PONTO IDEAL FORA DE DIA DE PISTA — 10/11/2026, pedido do Flávio: «clicou lá em ponto ideal, se não está em dia de
// corrida, você pega as 5 melhores passagens e as 5 últimas passagens, se não tiver tudo isso, é o que tiver».
// (Ficha da obra, 10/11 manhã, item d: «ao entrar, dia de pista = ao vivo; fora = dados mais recentes; escolher dia só
// se ele marcar».)
//
// Peça ÚNICA da regra, usada pela TV do navegador (mockup, visão Ponto ideal) e pelo app da Apple TV (motor do arquivo,
// ios/p1fast-tv/tools/entrada-cerebro.js). A tela só pergunta «qual é o ponto ideal mais recente?» e desenha.
//  - Ao vivo com conta (o carro fechou volta medida hoje) = a tela usa o ao vivo; esta peça nem é consultada.
//  - Sem isso: o último DIA de pista que dá conta, com TODAS as sessões dele juntas (10/11 ~15h, painel
//    p1fast-ponto-ideal-camadas-1456 item 3 = A: «juntar todas as sessões do último dia de pista»; antes era só a sessão
//    mais recente — 31/10 13h35 tinha 1 passagem por curva). Dia mais novo primeiro, até PONTO_RECENTE_MAX_DIAS dias; de
//    cada dia as PONTO_RECENTE_MAX_SESSOES mais recentes, em ordem de hora. A conta é a da SESSÃO INTEIRA de cada uma
//    (a mesma do replay: cerebro-replay.js sessaoInteiraDoIndice) juntada em UMA página (cerebro-tv-visoes.js
//    pontoIdealDoDia), então as camadas mostram o que o dia tiver (com menos de 5 passagens, as que existem).
//  - Refaz a procura a cada PONTO_RECENTE_VALIDADE_MS (a TV fica ligada dias; sessão nova subida aparece sozinha). Até a
//    procura nova terminar, segue mostrando a de antes.
// Módulo sem DOM e sem rede: quem chama passa `dias` (lista já em sessoesPorData) e `sessaoInteira(id)`.
// Catraca: tests/node-smoke-tv-ponto-ideal.mjs (seção 14).
// ============================================================================

import { quandoDaSessao } from './catalogo-replay.js';

export const PONTO_RECENTE_MAX_SESSOES = 8;   // por dia
export const PONTO_RECENTE_MAX_DIAS = 3;
export const PONTO_RECENTE_VALIDADE_MS = 10 * 60 * 1000;
export const PONTO_RECENTE_ERRO_MS = 30 * 1000;

/** dias (sessoesPorData: dia mais novo primeiro, sessões do dia em ordem de hora) → [{ dia, diaRotulo, ids }] do mais novo
 *  para o mais antigo, sem as gravações de DEV; ids em ordem de hora (as `maxSessoes` mais recentes do dia). */
export function diasDoPontoRecente(dias, maxDias = PONTO_RECENTE_MAX_DIAS, maxSessoes = PONTO_RECENTE_MAX_SESSOES) {
  const out = [];
  for (const d of dias || []) {
    const ids = ((d && d.sessoes) || []).filter(s => s && s.id && !s.dev).map(s => s.id);
    if (ids.length) out.push({ dia: d.dia, diaRotulo: d.diaRotulo, ids: ids.slice(-Math.max(1, maxSessoes)) });
    if (out.length >= maxDias) break;
  }
  return out;
}

/** selo de onde veio a conta: «DIA 31/10 · 2 sessões» (ou «SESSÃO 31/10 · 13h35» quando o dia só tem uma que conta). */
export function rotuloDoPontoRecente(ids) {
  const lista = Array.isArray(ids) ? ids : [ids];
  const q = quandoDaSessao(lista[lista.length - 1]);
  if (!q) return String(lista[lista.length - 1] || '');
  return lista.length > 1 ? 'DIA ' + q.diaRotulo + ' · ' + lista.length + ' sessões'
    : 'SESSÃO ' + q.diaRotulo + (/^\d/.test(q.hora) ? ' · ' + q.hora : '');
}

const temConta = (P) => !!(P && P.ok && Array.isArray(P.trechos) && P.trechos.length);

/**
 * @param {object}   o
 * @param {Function} o.dias          () => dias | Promise<dias>  (sessoesPorData da lista da nuvem)
 * @param {Function} o.sessaoInteira (id) => { cerebro, snap } | null | Promise<…>  (sessão baixada e processada inteira)
 * @param {Function} o.pacoteDoDia   (sessões [{cerebro, snap}|null] em ordem de hora) => PacotePontoIdeal (pontoIdealDoDia)
 * @param {Function} [o.relogio]     () => ms (a validade da procura)
 * @param {number}   [o.maxDias]     quantos dias tentar
 * @param {number}   [o.maxSessoes]  quantas sessões por dia
 * @param {number}   [o.validadeMs]  depois disto, pedir() procura de novo
 * @returns {{ pedir: () => Promise<void>, ler: (versaoVista?: number|null) => object, estado: () => object }}
 */
export function criarPontoRecente({ dias, sessaoInteira, pacoteDoDia, relogio = () => Date.now(),
  maxDias = PONTO_RECENTE_MAX_DIAS, maxSessoes = PONTO_RECENTE_MAX_SESSOES, validadeMs = PONTO_RECENTE_VALIDADE_MS } = {}) {
  // fase: 'parado' (nunca pedido) | 'procurando' | 'pronto' | 'nada' (nenhum dia deu conta) | 'erro'
  let e = { versao: 0, fase: 'parado', pacote: null, sessao: null, sessoes: null, rotulo: null, motivo: null };
  let emCurso = null, quando = -Infinity;
  const trocar = (novo) => { e = { ...e, ...novo, versao: e.versao + 1 }; };

  function procurar() {
    quando = relogio();
    // a procura nova não apaga o que está na tela: só a fase muda (e só se ainda não havia conta)
    if (!e.pacote) trocar({ fase: 'procurando', motivo: null });
    const tentados = [];
    emCurso = Promise.resolve()
      .then(() => dias())
      .then((ds) => {
        const lista = diasDoPontoRecente(ds, maxDias, maxSessoes);
        if (!lista.length) return null;
        return lista.reduce((p, d) => p.then((achou) => {
          if (achou) return achou;
          tentados.push(d.dia);
          // as sessões do dia, uma por vez (o motor do app não aguenta várias juntas), em ordem de hora
          const sis = [];
          return d.ids.reduce((q, id) => q.then(() => Promise.resolve().then(() => sessaoInteira(id)).catch(() => null)
            .then((si) => { sis.push(si && si.cerebro ? si : null); })), Promise.resolve())
            .then(() => {
              const P = pacoteDoDia(sis);
              if (!temConta(P)) return null;
              const usadas = P.dia && Array.isArray(P.dia.de) ? P.dia.de.map(k => d.ids[k]).filter(Boolean) : d.ids.filter((id, k) => !!sis[k]);
              return { ids: usadas.length ? usadas : d.ids, P };
            });
        }), Promise.resolve(null));
      })
      .then((achou) => {
        if (achou) {
          if (achou.P !== e.pacote) trocar({ fase: 'pronto', pacote: achou.P, sessao: achou.ids[achou.ids.length - 1], sessoes: achou.ids,
            rotulo: rotuloDoPontoRecente(achou.ids), motivo: null });
        } else if (!e.pacote) {
          trocar({ fase: 'nada', motivo: tentados.length ? 'nenhum dos ' + tentados.length + ' dias gravados mais recentes tem volta medida' : 'nenhuma sessão gravada na nuvem' });
        }
      })
      .catch((err) => { if (!e.pacote) trocar({ fase: 'erro', motivo: 'não deu para ler as sessões gravadas: ' + String((err && err.message) || err) }); })
      .then(() => { emCurso = null; });
    return emCurso;
  }

  return {
    /** Começa (ou refaz, passada a validade) a procura. Chamar à vontade: só uma procura por vez. */
    pedir() {
      if (emCurso) return emCurso;
      // erro (rede, arquivo ainda não ligado) tenta de novo em 30 s; o resto, passada a validade
      const espera = e.fase === 'erro' ? Math.min(validadeMs, PONTO_RECENTE_ERRO_MS) : validadeMs;
      if (e.fase !== 'parado' && relogio() - quando < espera) return Promise.resolve();
      return procurar();
    },
    /** { versao, fase, rotulo, sessao, motivo, pacote? } — o pacote só vem quando a versão é outra que `versaoVista`. */
    ler(versaoVista) {
      const base = { versao: e.versao, fase: e.fase, rotulo: e.rotulo, sessao: e.sessao, sessoes: e.sessoes, motivo: e.motivo };
      return versaoVista === e.versao ? base : { ...base, pacote: e.pacote };
    },
    estado: () => e,
  };
}

export default { diasDoPontoRecente, rotuloDoPontoRecente, criarPontoRecente, PONTO_RECENTE_MAX_SESSOES, PONTO_RECENTE_MAX_DIAS, PONTO_RECENTE_VALIDADE_MS };
