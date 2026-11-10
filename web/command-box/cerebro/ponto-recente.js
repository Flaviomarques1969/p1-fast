// ============================================================================
// PONTO IDEAL FORA DE DIA DE PISTA — 10/11/2026, pedido do Flávio: «clicou lá em ponto ideal, se não está em dia de
// corrida, você pega as 5 melhores passagens e as 5 últimas passagens, se não tiver tudo isso, é o que tiver».
// (Ficha da obra, 10/11 manhã, item d: «ao entrar, dia de pista = ao vivo; fora = dados mais recentes; escolher dia só
// se ele marcar».)
//
// Peça ÚNICA da regra, usada pela TV do navegador (mockup, visão Ponto ideal) e pelo app da Apple TV (motor do arquivo,
// ios/p1fast-tv/tools/entrada-cerebro.js). A tela só pergunta «qual é o ponto ideal mais recente?» e desenha.
//  - Ao vivo com conta (o carro fechou volta medida hoje) = a tela usa o ao vivo; esta peça nem é consultada.
//  - Sem isso: a sessão gravada MAIS RECENTE que dá conta — da mais nova para a mais antiga (dia mais novo primeiro,
//    dentro do dia a hora mais tarde primeiro), até PONTO_RECENTE_MAX_SESSOES tentativas. A conta é a da SESSÃO
//    INTEIRA (a mesma do replay: cerebro-replay.js sessaoInteiraDoIndice + criarPontoIdealDaSessao), então os botões
//    Calor | 5 melhores | 5 últimas mostram o que a sessão tiver (com menos de 5 passagens, as que existem).
//  - Refaz a procura a cada PONTO_RECENTE_VALIDADE_MS (a TV fica ligada dias; sessão nova subida aparece sozinha). Até a
//    procura nova terminar, segue mostrando a de antes.
// Módulo sem DOM e sem rede: quem chama passa `dias` (lista já em sessoesPorData) e `sessaoInteira(id)`.
// Catraca: tests/node-smoke-tv-ponto-ideal.mjs (seção 14).
// ============================================================================

import { quandoDaSessao } from './catalogo-replay.js';

export const PONTO_RECENTE_MAX_SESSOES = 4;
export const PONTO_RECENTE_VALIDADE_MS = 10 * 60 * 1000;
export const PONTO_RECENTE_ERRO_MS = 30 * 1000;

/** dias (sessoesPorData: dia mais novo primeiro, sessões do dia em ordem de hora) → ids da mais nova para a mais antiga,
 *  sem as gravações de DEV, no máximo `max`. */
export function ordemDoPontoRecente(dias, max = PONTO_RECENTE_MAX_SESSOES) {
  const ids = [];
  for (const d of dias || []) {
    const ss = (d && d.sessoes) || [];
    for (let k = ss.length - 1; k >= 0; k--) if (ss[k] && ss[k].id && !ss[k].dev) ids.push(ss[k].id);
  }
  return ids.slice(0, Math.max(0, max));
}

/** «31/10 · 13h35» (hora de Brasília, do nome da sessão) — o selo que diz à tela de onde veio a conta. */
export function rotuloDoPontoRecente(id) {
  const q = quandoDaSessao(id);
  return q ? q.diaRotulo + (/^\d/.test(q.hora) ? ' · ' + q.hora : '') : String(id || '');
}

const temConta = (P) => !!(P && P.ok && Array.isArray(P.trechos) && P.trechos.length);

/**
 * @param {object}   o
 * @param {Function} o.dias          () => dias | Promise<dias>  (sessoesPorData da lista da nuvem)
 * @param {Function} o.sessaoInteira (id) => { cerebro, snap } | null | Promise<…>  (sessão baixada e processada inteira)
 * @param {Function} o.criarCasa     () => casa com ler(cerebro, snap) → pacote do Ponto ideal (criarPontoIdealDaSessao)
 * @param {Function} [o.relogio]     () => ms (a validade da procura)
 * @param {number}   [o.max]         quantas sessões tentar
 * @param {number}   [o.validadeMs]  depois disto, pedir() procura de novo
 * @returns {{ pedir: () => Promise<void>, ler: (versaoVista?: number|null) => object, estado: () => object }}
 */
export function criarPontoRecente({ dias, sessaoInteira, criarCasa, relogio = () => Date.now(),
  max = PONTO_RECENTE_MAX_SESSOES, validadeMs = PONTO_RECENTE_VALIDADE_MS } = {}) {
  // fase: 'parado' (nunca pedido) | 'procurando' | 'pronto' | 'nada' (nenhuma sessão deu conta) | 'erro'
  let e = { versao: 0, fase: 'parado', pacote: null, sessao: null, rotulo: null, motivo: null };
  let emCurso = null, quando = -Infinity;
  const trocar = (novo) => { e = { ...e, ...novo, versao: e.versao + 1 }; };

  function procurar() {
    quando = relogio();
    // a procura nova não apaga o que está na tela: só a fase muda (e só se ainda não havia conta)
    if (!e.pacote) trocar({ fase: 'procurando', motivo: null });
    const tentadas = [];
    emCurso = Promise.resolve()
      .then(() => dias())
      .then((ds) => {
        const ids = ordemDoPontoRecente(ds, max);
        if (!ids.length) return null;
        return ids.reduce((p, id) => p.then((achou) => {
          if (achou) return achou;
          tentadas.push(id);
          return Promise.resolve().then(() => sessaoInteira(id)).catch(() => null).then((si) => {
            if (!si || !si.cerebro) return null;
            const P = criarCasa().ler(si.cerebro, si.snap);
            return temConta(P) ? { id, P } : null;
          });
        }), Promise.resolve(null));
      })
      .then((achou) => {
        if (achou) {
          if (achou.id !== e.sessao || achou.P !== e.pacote) trocar({ fase: 'pronto', pacote: achou.P, sessao: achou.id, rotulo: rotuloDoPontoRecente(achou.id), motivo: null });
        } else if (!e.pacote) {
          trocar({ fase: 'nada', motivo: tentadas.length ? 'nenhuma das ' + tentadas.length + ' sessões gravadas mais recentes tem volta medida' : 'nenhuma sessão gravada na nuvem' });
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
      const base = { versao: e.versao, fase: e.fase, rotulo: e.rotulo, sessao: e.sessao, motivo: e.motivo };
      return versaoVista === e.versao ? base : { ...base, pacote: e.pacote };
    },
    estado: () => e,
  };
}

export default { ordemDoPontoRecente, rotuloDoPontoRecente, criarPontoRecente, PONTO_RECENTE_MAX_SESSOES, PONTO_RECENTE_VALIDADE_MS };
