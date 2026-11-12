// ============================================================================
// ponto-escolhido.js — BUSCA POR DATA e botão TODAS da visão Ponto ideal (Flávio, 11/11/2026 ~23h: «pode incluir na tela de
// ponto ideal uma pesquisa lá em cima por data, para colocar todas as voltas daquela data, ou um botão todas, tudo que tem
// no histórico você inclui»).
//
// Peça ÚNICA da regra, usada pela TV do navegador (mockup, visão Ponto ideal) e pelo app da Apple TV (motor do arquivo,
// ios/p1fast-tv/tools/entrada-cerebro.js). A tela só diz QUAL escolha ele apertou e desenha o pacote que volta.
//   escolha 'dia:AAAA-MM-DD' = todas as sessões gravadas daquela data (sem as de DEV), em ordem de hora;
//   escolha 'todas'          = todas as sessões do arquivo, da mais antiga para a mais nova (as TODAS_MAX_SESSOES mais
//                              recentes, se passar disso — o texto da tela diz quantas entraram).
// A conta é a MESMA do «último dia gravado» (ponto-recente.js → pontoIdealDoDia): cada sessão baixada e processada inteira
// (cerebro-replay.js sessaoInteiraDoIndice) vira a página da volta NA HORA (paginaDaSessao — o cérebro dela é solto, só a
// página fica), as páginas viram UMA (juntarPaginasDoDia: voltas renumeradas V1…Vn em ordem de hora; sessão de outra pista
// fica de fora) e saem a Frenagem e o Ponto ideal de sempre (pontoIdealDasPaginas). Nenhuma régua nova nasce aqui.
// Aviso de regra (o mesmo do dia): com sessões juntas, a tendência das MIN_TENDENCIA voltas conta voltas de sessões
// diferentes — só nesta escolha; ao vivo e no replay segue uma sessão.
// Cada escolha feita fica guardada (voltar a ela é na hora). Módulo sem DOM e sem rede: quem chama passa `dias` (lista já
// em sessoesPorData), `sessaoInteira(id)`, `paginaDe(si)` e `pacoteDasPaginas(paginas)`.
// Catraca: tests/node-smoke-tv-ponto-escolhido.mjs.
// ============================================================================
import { quandoDaSessao } from './catalogo-replay.js';

export const TODAS_MAX_SESSOES = 60;   // o mesmo limite da lista do arquivo que a TV pede (listarSessoes limite 60)

/** As datas que a busca oferece: dias (sessoesPorData, mais novo primeiro) → [{ dia, diaRotulo, n }] sem as gravações de DEV. */
export function opcoesDeData(dias) {
  const out = [];
  for (const d of dias || []) {
    const n = ((d && d.sessoes) || []).filter(s => s && s.id && !s.dev).length;
    if (n) out.push({ dia: d.dia, diaRotulo: d.diaRotulo, n });
  }
  return out;
}

/** As sessões de uma escolha, em ordem de hora (a mais antiga primeiro). [] = escolha sem sessão. */
export function sessoesDaEscolha(dias, escolha, max = TODAS_MAX_SESSOES) {
  const ids = (d) => ((d && d.sessoes) || []).filter(s => s && s.id && !s.dev).map(s => s.id);
  if (escolha === 'todas') {
    const todas = [];
    for (const d of (dias || []).slice().reverse()) todas.push(...ids(d));
    return todas.slice(-Math.max(1, max));
  }
  const m = /^dia:(.+)$/.exec(String(escolha || ''));
  if (!m) return [];
  const d = (dias || []).find(x => x && x.dia === m[1]);
  return d ? ids(d) : [];
}

/** O selo: «DIA 31/10 · 2 sessões» · «SESSÃO 31/10 · 13h35» · «TODAS · 9 sessões em 5 dias». */
export function rotuloDaEscolha(escolha, ids) {
  const lista = (ids || []).filter(Boolean);
  if (!lista.length) return '';
  const qs = lista.map(quandoDaSessao).filter(Boolean);
  if (escolha === 'todas') {
    const nd = new Set(qs.map(q => q.dia)).size;
    return 'TODAS · ' + lista.length + (lista.length === 1 ? ' sessão' : ' sessões') + ' em ' + nd + (nd === 1 ? ' dia' : ' dias');
  }
  const q = quandoDaSessao(lista[lista.length - 1]);
  if (!q) return String(lista[lista.length - 1]);
  return lista.length > 1 ? 'DIA ' + q.diaRotulo + ' · ' + lista.length + ' sessões' : 'SESSÃO ' + q.diaRotulo + (/^\d/.test(q.hora) ? ' · ' + q.hora : '');
}

const temConta = (P) => !!(P && P.ok && Array.isArray(P.trechos) && P.trechos.length);

/**
 * @param {object}   o
 * @param {Function} o.dias             () => dias | Promise<dias>  (sessoesPorData da lista da nuvem)
 * @param {Function} o.sessaoInteira    (id) => { cerebro, snap } | null | Promise<…>
 * @param {Function} o.paginaDe         (si) => página da volta (cerebro-tv-visoes.js paginaDaSessao)
 * @param {Function} o.pacoteDasPaginas (páginas em ordem de hora) => PacotePontoIdeal (pontoIdealDasPaginas, com guardarFontes)
 * @param {number}   [o.max]            teto do TODAS
 * @param {Function} [o.aoMudar]        chamada a cada sessão lida e no fim (a tela repinta)
 * @returns {{ pedirDatas, pedir, ler, estado }}
 */
export function criarPontoEscolhido({ dias, sessaoInteira, paginaDe, pacoteDasPaginas, max = TODAS_MAX_SESSOES, aoMudar = () => {} } = {}) {
  // fase: 'parado' | 'procurando' | 'pronto' | 'nada' | 'erro'
  let e = { versao: 0, escolha: null, fase: 'parado', feitas: 0, total: 0, rotulo: null, motivo: null, pacote: null, datas: null };
  const guardadas = new Map();          // escolha → { P, rotulo }
  let ds = null, dsEmCurso = null, vez = 0;
  const trocar = (novo) => { e = { ...e, ...novo, versao: e.versao + 1 }; try { aoMudar(); } catch (_) { /* a tela não derruba a carga */ } };
  function lerDias() {
    if (ds) return Promise.resolve(ds);
    if (!dsEmCurso) {
      dsEmCurso = Promise.resolve().then(() => dias())
        .then((x) => { ds = x || []; dsEmCurso = null; trocar({ datas: opcoesDeData(ds) }); return ds; })
        .catch((err) => { dsEmCurso = null; throw err; });
    }
    return dsEmCurso;
  }
  function procurar(escolha) {
    const minha = ++vez;
    trocar({ escolha, fase: 'procurando', feitas: 0, total: 0, rotulo: null, motivo: null, pacote: null });
    return lerDias()
      .then((d) => {
        const ids = sessoesDaEscolha(d, escolha, max);
        if (minha !== vez) return;
        if (!ids.length) { trocar({ fase: 'nada', motivo: 'nenhuma sessão gravada ' + (escolha === 'todas' ? 'no arquivo' : 'nesta data') }); return; }
        trocar({ total: ids.length });
        const paginas = [];
        return ids.reduce((q, id) => q.then(() => {
          if (minha !== vez) return;
          return Promise.resolve().then(() => sessaoInteira(id)).catch(() => null)
            .then((si) => { paginas.push(si && si.cerebro ? paginaDe(si) : null); if (minha === vez) trocar({ feitas: paginas.length }); });
        }), Promise.resolve())
          .then(() => {
            if (minha !== vez) return;
            const P = pacoteDasPaginas(paginas);
            if (!temConta(P)) { trocar({ fase: 'nada', motivo: 'nenhuma volta medida ' + (escolha === 'todas' ? 'nas sessões do arquivo' : 'nas sessões desta data') }); return; }
            const usadas = P.dia && Array.isArray(P.dia.de) ? P.dia.de.map(k => ids[k]).filter(Boolean) : ids.filter((id, k) => !!paginas[k]);
            const rotulo = rotuloDaEscolha(escolha, usadas.length ? usadas : ids)
              + (escolha === 'todas' && ids.length >= max ? ' (as ' + max + ' mais recentes)' : '');
            guardadas.set(escolha, { P, rotulo });
            trocar({ fase: 'pronto', pacote: P, rotulo });
          });
      })
      .catch((err) => { if (minha === vez) trocar({ fase: 'erro', motivo: 'não deu para ler as sessões gravadas: ' + String((err && err.message) || err) }); });
  }
  return {
    /** Lê a lista de datas (uma vez). */
    pedirDatas() { return lerDias().catch(() => null); },
    /** escolha = 'dia:AAAA-MM-DD' | 'todas' | null (null = volta ao padrão da tela: ao vivo, replay ou o último dia). */
    pedir(escolha) {
      const q = escolha === 'todas' || /^dia:/.test(String(escolha || '')) ? escolha : null;
      if (q === e.escolha && e.fase !== 'erro') return Promise.resolve();
      if (!q) { vez++; trocar({ escolha: null, fase: 'parado', feitas: 0, total: 0, rotulo: null, motivo: null, pacote: null }); return Promise.resolve(); }
      const g = guardadas.get(q);
      if (g) { vez++; trocar({ escolha: q, fase: 'pronto', feitas: 0, total: 0, rotulo: g.rotulo, motivo: null, pacote: g.P }); return Promise.resolve(); }
      return procurar(q);
    },
    /** { versao, escolha, fase, feitas, total, rotulo, motivo, datas, pacote? } — o pacote só vem quando a versão é outra que `versaoVista`. */
    ler(versaoVista) {
      const base = { versao: e.versao, escolha: e.escolha, fase: e.fase, feitas: e.feitas, total: e.total, rotulo: e.rotulo, motivo: e.motivo, datas: e.datas };
      return versaoVista === e.versao ? base : { ...base, pacote: e.pacote };
    },
    estado: () => e,
  };
}

/** O que a tela escreve ao lado das datas (texto pronto). */
export function textoDaEscolha(L) {
  if (!L || !L.escolha) return '';
  if (L.fase === 'procurando') return L.total ? 'lendo ' + Math.min(L.feitas + 1, L.total) + ' de ' + L.total + (L.total === 1 ? ' sessão…' : ' sessões…') : 'procurando as sessões…';
  if (L.fase === 'pronto') return L.rotulo || '';
  return L.motivo || '';
}

export default { opcoesDeData, sessoesDaEscolha, rotuloDaEscolha, criarPontoEscolhido, textoDaEscolha, TODAS_MAX_SESSOES };
