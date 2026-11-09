// ============================================================================
// CATÁLOGO DO REPLAY DA TV — obra 08/11/2026, pedido do Flávio (janela «P1BOX - replay por data na TV web»):
// «crie uma função clicando em ao vivo para abrir uma janela com pesquisa por data onde a gente possa clicar em um
// stint, em uma volta, ou um trecho e fazer o replay dela no visão geral. permita também escolher outra volta, outro
// stint ou um trecho (para stint ou volta sempre será uma volta para comparação com o stint completo ou com alguma
// outra volta somente. Se for um trecho, sempre será o mesmo tipo de trecho em alguma volta de algum stint.»
//
// Módulo PURO (sem DOM, sem rede, sem relógio). A janela (web/command-box/replay-escolha.js) só desenha o que sai daqui.
//  - sessoesPorData: lista da nuvem (cockpit/arquivo-sessoes.js listarSessoes) → dias de Brasília → sessões do dia.
//    Só entra sessão com nome sessao-AAAA-MM-DDTHH-MM… (o resto é lixo de teste) e com pelo menos SESSAO_MIN_S de
//    gravação (sessão de 0–1 min não tem volta). Nome em UTC → Brasília UTC−3 fixo (sem horário de verão desde 2019).
//  - stintsDaSessao: índice do replay (cerebro-replay.js indexarSessao) → stints = voltas entre paradas no box. A volta
//    com a parada dentro ('parada') fecha o stint; a próxima abre outro. Volta de 'aquecimento' depois de uma parada
//    que não virou volta 'parada' também abre stint novo. Sessão sem parada = 1 stint.
//  - Regras da comparação (literal do pedido): principal STINT ou VOLTA ⇒ a comparação é UMA volta (de qualquer stint,
//    de qualquer dia); principal TRECHO ⇒ a comparação é o MESMO trecho (mesmo número e nome) em outra volta.
//  - montarBusca / lerEscolha: a escolha vira endereço (?replay-tv=…&volta=…&trecho=…&stint=…&comparar=…), que é o
//    que a TV já sabe tocar (replay-tv.js iniciarReplayTvDaUrl). Catraca: tests/node-smoke-tv-replay-escolha.mjs.
// ============================================================================

export const SESSAO_MIN_S = 120;
export const ID_SESSAO = /^sessao-(\d{4})-(\d{2})-(\d{2})T(\d{2})-(\d{2})/;
export const BRASILIA_MS = -3 * 3600 * 1000;
/** gravações que moram no repositório (DEV): id → dia */
export const SESSOES_DEV = { '21-06': { dia: '2026-06-21', hora: 'gravação de DEV' } };

const dd = n => (n < 10 ? '0' : '') + n;
const r3 = x => Math.round(x * 1000) / 1000;

/** id da sessão → { dia:'AAAA-MM-DD', diaRotulo:'dd/mm', hora:'HHhMM' } na hora de Brasília, ou null. */
export function quandoDaSessao(id) {
  if (SESSOES_DEV[id]) { const d = SESSOES_DEV[id].dia; return { dia: d, diaRotulo: d.slice(8, 10) + '/' + d.slice(5, 7), hora: SESSOES_DEV[id].hora }; }
  const m = ID_SESSAO.exec(String(id || ''));
  if (!m) return null;
  const d = new Date(Date.UTC(+m[1], +m[2] - 1, +m[3], +m[4], +m[5]) + BRASILIA_MS);
  const dia = d.getUTCFullYear() + '-' + dd(d.getUTCMonth() + 1) + '-' + dd(d.getUTCDate());
  return { dia, diaRotulo: dd(d.getUTCDate()) + '/' + dd(d.getUTCMonth() + 1), hora: dd(d.getUTCHours()) + 'h' + dd(d.getUTCMinutes()) };
}

/** Rótulo curto de uma volta para a tela: «V3 · 31/10 11h19». */
export function rotuloDaVolta(id, n, trechoNome) {
  const q = quandoDaSessao(id);
  return (trechoNome ? trechoNome + ' · ' : '') + 'V' + n + (q ? ' · ' + q.diaRotulo + (/^\d/.test(q.hora) ? ' ' + q.hora : '') : '');
}

/**
 * Lista da nuvem ({sessaoId, inicioT, fimT, nGps}) → [{ dia, diaRotulo, sessoes:[{ id, hora, duracaoS, nGps }] }],
 * dia mais novo primeiro, sessões do dia em ordem de hora. Sem nome de sessão ou curta demais = fora.
 */
export function sessoesPorData(lista, { minS = SESSAO_MIN_S, incluirDev = false } = {}) {
  const porDia = new Map();
  const itens = (lista || []).slice();
  if (incluirDev) for (const id of Object.keys(SESSOES_DEV)) itens.push({ sessaoId: id, dev: true });
  for (const l of itens) {
    const id = l && l.sessaoId, q = quandoDaSessao(id);
    if (!q) continue;
    const duracaoS = Number.isFinite(l.inicioT) && Number.isFinite(l.fimT) ? Math.round((l.fimT - l.inicioT) / 1000) : null;
    if (!l.dev && (duracaoS == null || duracaoS < minS)) continue;
    if (!porDia.has(q.dia)) porDia.set(q.dia, { dia: q.dia, diaRotulo: q.diaRotulo, sessoes: [] });
    porDia.get(q.dia).sessoes.push({ id, hora: q.hora, duracaoS, nGps: l.nGps != null ? l.nGps : null, dev: !!l.dev });
  }
  const dias = Array.from(porDia.values()).sort((a, b) => (a.dia < b.dia ? 1 : -1));
  for (const d of dias) d.sessoes.sort((a, b) => (a.id < b.id ? -1 : 1));
  return dias;
}

/**
 * Índice do replay → stints. [{ k, inicioT, fimT, voltas:[n…], validas, tempoS, temParada }]
 * tempoS = soma das voltas do stint (todas, inclusive descartadas).
 */
export function stintsDaSessao(indice) {
  const voltas = (indice && indice.voltas) || [];
  const stints = [];
  let cur = null;
  voltas.forEach((v, j) => {
    const ant = j > 0 ? voltas[j - 1] : null;
    // parada na linha (box entre duas voltas, sem volta 'parada'): a de 'aquecimento' que vem depois abre o stint
    const abre = !cur || (ant && ant.descarte === 'parada') || (v.descarte === 'aquecimento' && cur.voltas.length > 0);
    if (abre) { cur = { k: stints.length + 1, inicioT: v.inicioT, fimT: v.fimT, voltas: [], validas: 0, tempoS: 0, temParada: false }; stints.push(cur); }
    cur.voltas.push(v.n);
    cur.fimT = v.fimT;
    if (!v.descarte) cur.validas++;
    if (v.descarte === 'parada') cur.temParada = true;
    if (v.tempoS != null) cur.tempoS = r3(cur.tempoS + v.tempoS);
  });
  return stints;
}

/** Trechos de uma volta do índice, com o tempo: [{ i, nome, tempoS }]. */
export function trechosDaVolta(volta) {
  return ((volta && volta.trechos) || []).map(tr => ({ i: tr.i, nome: tr.nome,
    tempoS: Number.isFinite(tr.inicioT) && Number.isFinite(tr.fimT) ? r3((tr.fimT - tr.inicioT) / 1000) : null }));
}

/** O que a comparação aceita, pelo tipo do principal: 'volta' | 'trecho' | null. */
export function tipoDaComparacao(principal) {
  if (!principal) return null;
  if (principal.tipo === 'stint' || principal.tipo === 'volta') return 'volta';
  if (principal.tipo === 'trecho') return 'trecho';
  return null;
}

/**
 * Confere uma comparação contra a regra do pedido. principal = { tipo, sessao, stint?, volta?, trecho?, trechoNome? };
 * comp = { sessao, volta, trecho?, trechoNome? }. → { ok, motivo }.
 */
export function comparacaoAceita(principal, comp) {
  const tipo = tipoDaComparacao(principal);
  if (!tipo) return { ok: false, motivo: 'escolha primeiro o que vai tocar' };
  if (!comp || !comp.sessao || !Number.isFinite(comp.volta)) return { ok: false, motivo: 'escolha uma volta para comparar' };
  if (tipo === 'volta') {
    if (comp.trecho != null) return { ok: false, motivo: 'stint ou volta se comparam com uma volta inteira' };
    if (principal.tipo === 'volta' && comp.sessao === principal.sessao && comp.volta === principal.volta) return { ok: false, motivo: 'é a mesma volta' };
    return { ok: true, motivo: null };
  }
  if (comp.trecho == null) return { ok: false, motivo: 'trecho se compara com o mesmo trecho de outra volta' };
  if (comp.trecho !== principal.trecho || (principal.trechoNome && comp.trechoNome && comp.trechoNome !== principal.trechoNome))
    return { ok: false, motivo: 'tem que ser o mesmo trecho (' + (principal.trechoNome || 'trecho ' + principal.trecho) + ')' };
  if (comp.sessao === principal.sessao && comp.volta === principal.volta) return { ok: false, motivo: 'é a mesma passagem' };
  return { ok: true, motivo: null };
}

/** Melhor volta VÁLIDA (sem descarte) do índice: o número, ou null. */
export function melhorVoltaDoIndice(indice) {
  let melhor = null;
  for (const v of (indice && indice.voltas) || []) if (!v.descarte && v.tempoS != null && (!melhor || v.tempoS < melhor.tempoS)) melhor = v;
  return melhor ? melhor.n : null;
}

/**
 * Linhas da coluna «Comparar com» da janela: cada volta da sessão de comparação, já julgada pela regra.
 * principal trecho ⇒ cada linha traz o MESMO trecho daquela volta (tempo do trecho); volta sem esse trecho = recusada.
 * → [{ n, tempoS, descarte, trecho:{i,nome,tempoS}|null, comp, ok, motivo, melhor }]
 */
export function linhasDaComparacao(principal, sessaoComp, indiceComp) {
  const tipo = tipoDaComparacao(principal);
  const linhas = ((indiceComp && indiceComp.voltas) || []).map(v => {
    let trecho = null, comp = { sessao: sessaoComp, volta: v.n, trecho: null };
    if (tipo === 'trecho') {
      trecho = trechosDaVolta(v).find(x => x.i === principal.trecho) || null;
      comp = { sessao: sessaoComp, volta: v.n, trecho: principal.trecho, trechoNome: trecho ? trecho.nome : null };
    }
    const j = tipo === 'trecho' && !trecho ? { ok: false, motivo: 'esta volta não tem o trecho' } : comparacaoAceita(principal, comp);
    return { n: v.n, tempoS: v.tempoS, descarte: v.descarte || null, trecho, comp, ok: j.ok, motivo: j.motivo, melhor: false };
  });
  // a melhor entre as aceitas (volta: tempo da volta válida; trecho: tempo do trecho em volta válida)
  let m = null;
  for (const l of linhas) {
    const x = tipo === 'trecho' ? (l.trecho && l.trecho.tempoS) : l.tempoS;
    if (l.ok && !l.descarte && x != null && (!m || x < m.x)) m = { l, x };
  }
  if (m) m.l.melhor = true;
  return linhas;
}

/**
 * O principal mudou: a comparação que já estava escolhida segue a regra nova sem o Flávio refazer.
 * volta/stint ⇒ tira o trecho; trecho ⇒ põe o MESMO trecho na volta da comparação (se ela tiver). Recusada = null.
 */
export function ajustarComparacao(principal, comp, indiceComp) {
  if (!comp || !tipoDaComparacao(principal)) return null;
  let c;
  if (tipoDaComparacao(principal) === 'volta') c = { sessao: comp.sessao, volta: comp.volta, trecho: null };
  else {
    const v = ((indiceComp && indiceComp.voltas) || []).find(x => x.n === comp.volta);
    const tr = v ? trechosDaVolta(v).find(x => x.i === principal.trecho) : null;
    if (!tr) return null;
    c = { sessao: comp.sessao, volta: comp.volta, trecho: principal.trecho, trechoNome: tr.nome };
  }
  return comparacaoAceita(principal, c).ok ? c : null;
}

const CHAVES_DA_ESCOLHA = ['replay-tv', 'volta', 'trecho', 'stint', 'comparar'];
const CHAVES_SO_DO_REPLAY = ['video', 'evento', 'dia', 'ajuste'];

/**
 * Escolha → busca da URL. Mantém o resto (tv=1, canal, video, speed…). principal null = voltar ao vivo (tira também
 * as chaves que só o replay usa). comp só entra se a regra aceitar.
 */
export function montarBusca(buscaAtual, principal, comp) {
  const q = new URLSearchParams(buscaAtual || '');
  for (const k of CHAVES_DA_ESCOLHA) q.delete(k);
  if (!principal) { for (const k of CHAVES_SO_DO_REPLAY) q.delete(k); const s = q.toString(); return s ? '?' + s : ''; }
  q.set('replay-tv', principal.sessao);
  if (principal.tipo === 'stint') q.set('stint', String(principal.stint));
  if (principal.tipo === 'volta' || principal.tipo === 'trecho') q.set('volta', String(principal.volta));
  if (principal.tipo === 'trecho') q.set('trecho', String(principal.trecho));
  if (comp && comparacaoAceita(principal, comp).ok) q.set('comparar', comp.sessao + ':' + comp.volta + (comp.trecho != null ? ':' + comp.trecho : ''));
  return '?' + q.toString();
}

/** Busca da URL → { principal, comp } (o inverso de montarBusca). Sem replay-tv = { principal: null, comp: null }. */
export function lerEscolha(busca) {
  const q = new URLSearchParams(busca || '');
  const sessao = q.get('replay-tv');
  if (!sessao) return { principal: null, comp: null };
  const num = k => (q.get(k) != null && /^\d+$/.test(q.get(k)) ? +q.get(k) : null);
  const stint = num('stint'), volta = num('volta'), trecho = num('trecho');
  const principal = trecho != null && volta != null ? { tipo: 'trecho', sessao, volta, trecho }
    : volta != null ? { tipo: 'volta', sessao, volta }
    : stint != null ? { tipo: 'stint', sessao, stint }
    : { tipo: 'sessao', sessao };
  let comp = null;
  const m = /^([\w-]+):(\d+)(?::(\d+))?$/.exec(q.get('comparar') || '');
  if (m) {
    comp = { sessao: m[1], volta: +m[2], trecho: m[3] != null ? +m[3] : null };
    if (!comparacaoAceita(principal, comp).ok) comp = null;
  }
  return { principal, comp };
}
