// replay-do-app.js — REPLAY POR DATA no app da Apple TV (obra 09/11/2026, pedido do Flávio: «migrar para o apple tv o
// gerenciador de replay»). É a MESMA janela «REPLAY · ESCOLHER» e a MESMA barra do replay da TV do navegador
// (web/command-box/replay-escolha.js e replay-tv.js, publicadas em 08/11), só que sem DOM: o JavaScriptCore da Apple TV
// não tem navegador, então esta peça guarda o estado da janela e devolve uma VISTA pronta (textos já formatados) que o
// Swift só pinta.
//
// Nenhuma regra nasce aqui. Lista, download, relógio do GPS, índice, stints, trechos, regra da comparação, melhor volta,
// rótulos e o próprio replay vêm das casas puras da web:
//   arquivo-sessoes.js (listarSessoes, baixarSessao) · replay-tv.js (carregarSessaoReplay, fmtRel, PULO_REMOTO_MS,
//   BARRA_SOME_MS) · replay-escolha.js (fmtTempo, fmtDuracao, mesesComSessao, calendarioDoMes, rotuloDoPrincipal,
//   LIMITE_SESSOES) · catalogo-replay.js · cerebro-replay.js (indexarSessao, criarReplay, PULO_MS) ·
//   comparacao-replay.js (voltaDaGravacao, prepararComparacao, comComparacao).
// O estado S e as ações são cópia fiel da cola de abrirEscolhaReplay (replay-escolha.js); a barra é o pintar() de
// ligarReplayTv (replay-tv.js) em texto. Se a web mudar a cola, esta cópia tem de mudar junto (catraca
// tests/node-smoke-tv-app-replay.mjs).
//
// Onde roda: no MOTOR DE FUNDO do app (2º JSContext, fila serial fora da tela — Cerebro.swift). Indexar uma sessão e
// achar a volta de comparação custam ~4 s cada sem JIT (medido 09/11, FICHA da obra); no motor da tela isso travaria o
// foco da Apple TV. O motor da tela continua só com o ao vivo.

import { listarSessoes, baixarSessao } from '../../../web/cockpit/arquivo-sessoes.js';
import { carregarSessaoReplay, fmtRel, PULO_REMOTO_MS, BARRA_SOME_MS } from '../../../web/command-box/replay-tv.js';
import { LIMITE_SESSOES, fmtTempo, fmtDuracao, mesesComSessao, calendarioDoMes, rotuloDoPrincipal }
  from '../../../web/command-box/replay-escolha.js';
import { sessoesPorData, stintsDaSessao, trechosDaVolta, tipoDaComparacao, comparacaoAceita, linhasDaComparacao,
  ajustarComparacao, melhorVoltaDoIndice, rotuloDaVolta, quandoDaSessao, SESSOES_DEV }
  from '../../../web/command-box/cerebro/catalogo-replay.js';
import { indexarSessao, criarReplay, PULO_MS, sessaoInteiraDoIndice } from '../../../web/command-box/cerebro/cerebro-replay.js';
import { voltaDaGravacao, prepararComparacao, comComparacao } from '../../../web/command-box/cerebro/comparacao-replay.js';

export const MAX_SESSOES_EM_CACHE = 6;   // sessões baixadas e indexadas guardadas (pontos + índice); as em uso nunca saem
export const SEMANA = ['D', 'S', 'T', 'Q', 'Q', 'S', 'S'];
const STATUS_LISTA = 'buscando as sessões gravadas na nuvem…';

/** Selo do canto da tela no replay: o MESMO texto da TV do navegador (rotuloCurtoDoReplay do mockup, ~9620),
 *  pela casa quandoDaSessao: «REPLAY 31/10 · 11h19»; gravação de DEV «REPLAY 21/06»; fora do padrão «REPLAY». */
export function rotuloCurtoDoReplay(id) {
  const q = quandoDaSessao(id);
  if (!q) return 'REPLAY';
  if (SESSOES_DEV[id]) return 'REPLAY ' + q.diaRotulo;
  return 'REPLAY ' + q.diaRotulo + ' · ' + q.hora;
}

const pedaco = (t, cor = null, negrito = false) => ({ t: String(t), cor, negrito });

/**
 * Textos da barra do replay — o pintar() de ligarReplayTv (replay-tv.js) sem DOM.
 * → { some, tocando, velocidade:'2×', loop:'trecho'|'volta'|'ab'|null, abMarcado, cursor, loopFaixa:{a,b}|null, marcaA,
 *     info:[[{t,cor,negrito}]…] }  (frações 0…1 da linha do tempo; cor: 'ouro' | 'comp' | 'fraco' | null)
 */
export function barraDoReplay(replay, e, { rotuloComp = null, mexeuEm = -Infinity, agora = 0 } = {}) {
  const idx = replay.indice, T0 = idx.t0, DUR = Math.max(1, idx.tFim - idx.t0);
  const fr = x => Math.min(1, Math.max(0, (x - T0) / DUR));
  const vel = String(e.velocidade).replace('.', ',') + '×';
  const info = [];
  info.push([pedaco('REPLAY', 'ouro', true), pedaco(' ' + (e.tocando ? vel : 'pausado'))]);
  info.push(e.volta ? [pedaco('Volta '), pedaco(e.volta.n, null, true), pedaco(' · '), pedaco(fmtRel(e.volta.decorridoS), null, true)]
    : [pedaco('fora de volta', 'fraco')]);
  if (e.trecho) info.push([pedaco(e.trecho.nome)]);
  if (rotuloComp) info.push([pedaco('COMPARANDO COM ' + rotuloComp, 'comp')]);
  if (e.loop) info.push([pedaco('LOOP · ' + e.loop.rotulo, 'ouro')]);
  else if (e.marcaA != null) info.push([pedaco('A marcado · aperte A–B no fim do trecho', 'ouro')]);
  if (e.reconstruindo != null) info.push([pedaco('preparando ' + Math.round(e.reconstruindo * 100) + '%', 'fraco')]);
  info.push([pedaco(fmtRel((e.t - T0) / 1000) + ' / ' + fmtRel(DUR / 1000)
    + (e.ajusteMs ? ' · sinc. ' + (e.ajusteMs > 0 ? '+' : '') + e.ajusteMs + ' ms' : ''), 'fraco')]);
  const tipo = e.loop && e.loop.tipo;
  return {
    some: e.tocando && e.reconstruindo == null && e.marcaA == null && agora - mexeuEm > BARRA_SOME_MS,
    tocando: !!e.tocando, velocidade: vel,
    loop: tipo || null, abMarcado: tipo === 'ab' || e.marcaA != null,
    cursor: fr(e.t), loopFaixa: e.loop ? { a: fr(e.loop.a), b: fr(e.loop.b) } : null,
    marcaA: e.marcaA != null ? fr(e.marcaA) : null,
    info,
  };
}

/** Marcas das voltas na linha do tempo (fixas por replay): [{ n, x, descarte }]. */
export function marcasDoReplay(replay) {
  const idx = replay.indice, T0 = idx.t0, DUR = Math.max(1, idx.tFim - idx.t0);
  return idx.voltas.map(v => ({ n: v.n, x: Math.min(1, Math.max(0, (v.inicioT - T0) / DUR)), descarte: !!v.descarte }));
}

/**
 * @param {object}   o
 * @param {Function} o.criarCerebro   () => o MESMO cérebro do ao vivo (criarCerebroGpsTv({ guardarVoltas, guardarPontos }))
 * @param {number}   [o.orcamentoMs]  CPU por passo do replay (motor de fundo: pode mais que a tela)
 * @param {Function} [o.relogio]      ms do app (barra some após BARRA_SOME_MS sem mexer); padrão Date.now
 * @param {boolean}  [o.incluirDev]   mostra a gravação de DEV do repositório (a Apple TV não tem: padrão false)
 */
export function criarArquivoReplay({ criarCerebro, orcamentoMs = 60, relogio = () => Date.now(), incluirDev = false } = {}) {
  let fetchFn = null;
  let listar = null, carregar = null;
  let versao = 0;
  let ultimaLista = null;                 // a lista da nuvem do último abrir (reabrir mostra na hora e atualiza por baixo)
  const indices = new Map();             // sessão → 'carregando' | { erro } | { indice, stints, melhor, pontos }
  let S = null;                           // estado da janela aberta (null = fechada)
  let rp = null;                          // replay tocando: { replay, principal, comp, rotuloComp, rotuloCurto, geracao }
  let geracao = 0, mexeuEm = -Infinity;
  const mudou = () => { versao++; };

  /** Liga o GET: fetch(url, {headers}) → Promise<{ok,status,json()}> (no app: o `pedir` do Swift). */
  function ligar(f) {
    fetchFn = f;
    listar = () => listarSessoes({ limite: LIMITE_SESSOES, fetch: fetchFn });
    carregar = id => carregarSessaoReplay(id, { fetchFn, baixarSessao: sid => baixarSessao(sid, { fetch: fetchFn }) });
  }

  const emUso = () => new Set([S && S.sessao, S && S.compSessao, S && S.comp && S.comp.sessao,
    rp && rp.principal.sessao, rp && rp.comp && rp.comp.sessao].filter(Boolean));
  function caberNoCache() {
    const uso = emUso();
    for (const id of Array.from(indices.keys())) {
      if (indices.size <= MAX_SESSOES_EM_CACHE) break;
      if (!uso.has(id) && indices.get(id) !== 'carregando') indices.delete(id);
    }
  }
  const indiceDe = id => { const x = indices.get(id); return x && x !== 'carregando' && !x.erro ? x : null; };

  // ── estado da janela: cópia fiel de abrirEscolhaReplay (replay-escolha.js) ──────────────────────────────────────
  const statusBaixando = id => { const q = quandoDaSessao(id); return 'baixando a sessão ' + (q ? q.diaRotulo + ' ' + q.hora : id) + '…'; };
  function pedirIndice(id) {
    if (!id || !S) return;
    // já vindo pelo pré-carregamento: só diz na janela que está chegando
    if (indices.get(id) === 'carregando') { S.status = statusBaixando(id); S.erro = false; mudou(); return; }
    if (indices.has(id)) return;
    buscarIndice(id);
  }
  // 10/11: quem pede uma sessão que JÁ está chegando (pré-carregamento) recebe a MESMA promessa e espera ela ficar
  // pronta. Antes devolvia na hora, ainda «carregando»: o Ponto ideal fora de dia de pista lia «sem sessão» e pulava a
  // 13h35 de 31/10 (a mais nova) para a 11h19, enquanto a TV web abria na 13h35.
  const chegando = new Map();             // sessão → promessa da busca em curso
  /** Baixa e indexa UMA sessão para o cache (com ou sem a janela aberta). Devolve a promessa (o pré-carregamento encadeia). */
  function buscarIndice(id) {
    if (id && chegando.has(id)) return chegando.get(id);
    if (!id || indices.has(id)) return Promise.resolve();
    indices.set(id, 'carregando');
    caberNoCache();
    if (S) { S.status = statusBaixando(id); S.erro = false; }
    mudou();
    const busca = Promise.resolve().then(() => carregar(id)).then(r => {
      const pontos = (r && r.pontos) || [];
      if (!pontos.length) throw new Error('sessão sem pontos de GPS');
      const indice = indexarSessao(pontos, criarCerebro);
      indices.set(id, { indice, stints: stintsDaSessao(indice), melhor: melhorVoltaDoIndice(indice), pontos });
      caberNoCache();
      if (S) {
        S.status = ''; S.erro = false;
        if (S.comp && S.comp.sessao === id) S.comp = ajustarComparacao(S.principal, S.comp, indice) || S.comp;
        if (S.principal && S.principal.sessao === id && S.principal.tipo === 'trecho' && !S.principal.trechoNome) {
          const v = indice.voltas.find(x => x.n === S.principal.volta), tr = v && trechosDaVolta(v).find(x => x.i === S.principal.trecho);
          if (tr) S.principal = { ...S.principal, trechoNome: tr.nome };
        }
      }
      mudou();
    }).catch(e => {
      indices.set(id, { erro: String((e && e.message) || e) });
      if (S && (S.sessao === id || S.compSessao === id)) { S.status = 'não deu para abrir a sessão: ' + String((e && e.message) || e); S.erro = true; }
      mudou();
    }).then(() => { chegando.delete(id); });
    chegando.set(id, busca);
    return busca;
  }

  /**
   * 09/11 (Flávio: «enquanto eu escolho, já carrega os stints; clicou no stint, mostra na hora»). Chamado ANTES da
   * janela — no arranque do motor do arquivo: lê a lista e baixa+indexa as sessões do dia mais recente (a mais nova
   * primeiro, até MAX_SESSOES_EM_CACHE − 2, uma por vez). Indexar trava a fila do motor (~8 s por sessão na Apple TV);
   * com a janela fechada ninguém espera. Na janela, essas sessões abrem do cache: os stints aparecem na hora.
   * → Promise<quantas sessões ficaram prontas>
   */
  function preCarregar() {
    if (!listar) return Promise.resolve(0);
    return Promise.resolve()
      .then(() => ultimaLista || listar().then(l => (ultimaLista = sessoesPorData(l, { incluirDev }))))
      .then(dias => {
        const d = dias && dias[0];
        const ids = d ? d.sessoes.filter(s => !s.dev).map(s => s.id).reverse().slice(0, MAX_SESSOES_EM_CACHE - 2) : [];
        return ids.reduce((p, id) => p.then(() => buscarIndice(id)), Promise.resolve())
          .then(() => ids.filter(id => indiceDe(id)).length);
      })
      .catch(() => 0);
  }

  function escolherDia(dia) {
    S.dia = dia; S.mes = dia.slice(0, 7);
    const d = S.dias.find(x => x.dia === dia);
    if (d && d.sessoes.length === 1) escolherSessao(d.sessoes[0].id);
    else if (d && !d.sessoes.some(s => s.id === S.sessao)) { S.sessao = null; }
  }
  function escolherSessao(id) {
    if (S.sessao !== id) { S.sessao = id; S.principal = null; S.voltaFoco = null; S.comp = null; }
    const q = quandoDaSessao(id);
    if (q) { S.dia = q.dia; S.mes = q.dia.slice(0, 7); }
    if (!S.compSessao) { S.compSessao = id; S.compDia = q ? q.dia : null; }
    pedirIndice(id);
  }
  function mudarPrincipal(p) {
    S.principal = p;
    const ic = indiceDe(S.compSessao);
    S.comp = ajustarComparacao(p, S.comp, ic && ic.indice);
  }

  /** Abre a janela. Com replay tocando, ela começa do que está tocando (como a web abre pela URL do replay). */
  function abrir() {
    if (!listar) throw new Error('arquivo sem GET: chame ligar(fetch) antes');
    for (const [id, x] of Array.from(indices)) if (x && x.erro) indices.delete(id);   // erro de antes pode tentar de novo
    S = {
      dias: [], mes: null, dia: null, sessao: null, principal: null, voltaFoco: null,
      compDia: null, compSessao: null, comp: null,
      status: STATUS_LISTA, erro: false, emReplay: !!rp,
    };
    if (rp) {
      const p = rp.principal;
      S.sessao = p.sessao; S.principal = { ...p }; S.voltaFoco = p.volta != null ? p.volta : null;
      const q = quandoDaSessao(p.sessao); if (q) { S.dia = q.dia; S.mes = q.dia.slice(0, 7); }
      S.comp = rp.comp ? { ...rp.comp } : null; S.compSessao = rp.comp ? rp.comp.sessao : p.sessao;
      const qc = quandoDaSessao(S.compSessao); S.compDia = qc ? qc.dia : null;
      pedirIndice(S.sessao); pedirIndice(S.compSessao);
    }
    if (ultimaLista) { S.dias = ultimaLista; S.status = ''; if (!S.dia && S.dias.length) escolherDia(S.dias[0].dia); }
    const meu = S;
    mudou();
    return Promise.resolve().then(() => listar()).then(lista => {
      if (S !== meu) return;
      S.dias = ultimaLista = sessoesPorData(lista, { incluirDev });
      if (!S.dia && S.dias.length) escolherDia(S.dias[0].dia);
      if (S.status === STATUS_LISTA) S.status = '';
      if (!S.dias.length) { S.status = 'nenhuma sessão gravada na nuvem'; S.erro = true; }
    }).catch(e => {
      if (S !== meu) return;
      if (!ultimaLista) {
        S.dias = sessoesPorData([], { incluirDev });
        if (!S.dia && S.dias.length) escolherDia(S.dias[0].dia);
      }
      S.status = 'não deu para ler a lista da nuvem: ' + String((e && e.message) || e); S.erro = true;
    }).then(() => { mudou(); return true; });
  }

  function fechar() { S = null; mudou(); }

  /** Um clique da janela — as MESMAS ações do ouvinte de clique de abrirEscolhaReplay. n = volta (ou k do stint). */
  function acao(a, v, n, i) {
    if (!S) return false;
    if (a === 'mes' && v) S.mes = v;
    else if (a === 'dia') escolherDia(v);
    else if (a === 'sessao') escolherSessao(v);
    else if (a === 'stint') { mudarPrincipal({ tipo: 'stint', sessao: S.sessao, stint: +n }); S.voltaFoco = null; }
    else if (a === 'volta') { mudarPrincipal({ tipo: 'volta', sessao: S.sessao, volta: +n }); S.voltaFoco = +n; }
    else if (a === 'trecho') {
      const ix = indiceDe(S.sessao), vv = ix && ix.indice.voltas.find(x => x.n === +n);
      const tr = vv && trechosDaVolta(vv).find(x => x.i === +i);
      mudarPrincipal({ tipo: 'trecho', sessao: S.sessao, volta: +n, trecho: +i, trechoNome: tr ? tr.nome : null });
    } else if (a === 'sem-comp') S.comp = null;
    else if (a === 'comp-dia') {
      S.compDia = v;
      const d = S.dias.find(x => x.dia === v);
      if (d && !d.sessoes.some(s => s.id === S.compSessao)) S.compSessao = d.sessoes.length === 1 ? d.sessoes[0].id : null;
      pedirIndice(S.compSessao);
    } else if (a === 'comp-sessao') { S.compSessao = v; pedirIndice(v); }
    else if (a === 'comp-volta') {
      const ic = indiceDe(S.compSessao), l = ic && linhasDaComparacao(S.principal, S.compSessao, ic.indice).find(x => x.n === +n);
      if (l && l.ok) S.comp = l.comp;
    } else return false;
    mudou();
    return true;
  }

  // ── a VISTA: o que pintarData/pintarTocar/pintarComp/pintarPe escrevem, em dado ─────────────────────────────────
  function marcaDaVolta(v, melhor) {
    return v.descarte ? { t: v.descarte, cor: 'fraco' } : v.n === melhor ? { t: 'melhor', cor: 'ouro' } : null;
  }
  function vistaData() {
    const col = { titulo: '1 · Data', aviso: null, mes: null, semana: SEMANA, semanas: [], sessoesDe: null, avisoSessoes: null, sessoes: [] };
    if (!S.dias.length) { col.aviso = S.erro ? 'sem lista de sessões' : 'carregando…'; return col; }
    const meses = mesesComSessao(S.dias);
    if (!S.mes) S.mes = meses[0];
    const i = meses.indexOf(S.mes), cal = calendarioDoMes(S.mes, S.dias);
    col.mes = { rotulo: cal.rotulo, anterior: meses[i + 1] || null, proximo: i > 0 ? meses[i - 1] : null };
    col.semanas = cal.semanas.map(sem => sem.map(c => (c ? { n: c.n, dia: c.dia, qtd: c.qtd, marcado: c.dia === S.dia } : null)));
    const d = S.dias.find(x => x.dia === S.dia);
    col.sessoesDe = d ? d.diaRotulo : null;
    if (!d) col.avisoSessoes = 'clique num dia dourado do calendário';
    else col.sessoes = d.sessoes.map(s => ({ id: s.id, hora: s.hora, sub: s.dev ? 'repositório' : fmtDuracao(s.duracaoS), marcado: s.id === S.sessao }));
    return col;
  }
  function vistaTocar() {
    const col = { titulo: '2 · Tocar', aviso: null, dica: null, stints: [], semVoltas: false, trechos: null };
    const ix = indiceDe(S.sessao), est = indices.get(S.sessao);
    if (!S.sessao) { col.aviso = 'escolha a data e a sessão'; return col; }
    if (!ix) { col.aviso = est && est.erro ? 'sessão indisponível: ' + est.erro : 'baixando e lendo a sessão…'; return col; }
    const p = S.principal, voltaSel = p && (p.tipo === 'volta' || p.tipo === 'trecho') ? p.volta : null;
    const foco = S.voltaFoco != null ? S.voltaFoco : voltaSel;
    col.dica = 'clique num stint, numa volta ou, embaixo, num trecho da volta';
    col.semVoltas = !ix.stints.length;
    col.stints = ix.stints.map(st => ({
      k: st.k, titulo: 'Stint ' + st.k,
      sub: st.voltas.length + (st.voltas.length > 1 ? ' voltas' : ' volta') + ' · ' + st.validas + (st.validas === 1 ? ' válida' : ' válidas')
        + ' · ' + fmtTempo(st.tempoS, 1) + (st.temParada ? ' · com parada' : ''),
      marcado: !!p && p.tipo === 'stint' && p.stint === st.k,
      voltas: st.voltas.map(n => ix.indice.voltas.find(x => x.n === n)).filter(Boolean)
        .map(v => ({ n: v.n, tempo: fmtTempo(v.tempoS), marca: marcaDaVolta(v, ix.melhor), marcado: !!p && p.tipo === 'volta' && p.volta === v.n })),
    }));
    const vf = foco != null ? ix.indice.voltas.find(x => x.n === foco) : null;
    col.trechos = { voltaN: vf ? vf.n : null, aviso: null, itens: [] };
    if (!vf) col.trechos.aviso = 'escolha uma volta para ver os trechos dela';
    else {
      const trs = trechosDaVolta(vf);
      if (!trs.length) col.trechos.aviso = 'esta volta não tem trechos marcados';
      col.trechos.itens = trs.map(tr => ({ i: tr.i, nome: tr.nome, tempo: fmtTempo(tr.tempoS, 2),
        marcado: !!p && p.tipo === 'trecho' && p.volta === vf.n && p.trecho === tr.i }));
    }
    return col;
  }
  function vistaComp() {
    const p = S.principal, tipo = tipoDaComparacao(p);
    const col = { titulo: '3 · Comparar com', tipo, regra: null, semComp: !S.comp, dias: [], sessoes: [], aviso: null, voltas: [] };
    col.regra = !tipo ? [pedaco('escolha primeiro o que vai tocar')]
      : tipo === 'volta' ? [pedaco((p.tipo === 'stint' ? 'o stint inteiro' : 'a volta') + ' se compara com '), pedaco('uma volta inteira', 'comp', true), pedaco(', de qualquer dia')]
      : [pedaco('o trecho se compara com '), pedaco('o mesmo trecho' + (p.trechoNome ? ' (' + p.trechoNome + ')' : ''), 'comp', true), pedaco(' em outra volta')];
    if (!tipo) return col;
    col.dias = S.dias.map(d => ({ dia: d.dia, rotulo: d.diaRotulo, marcado: d.dia === S.compDia }));
    const d = S.dias.find(x => x.dia === S.compDia);
    if (d && d.sessoes.length > 1) col.sessoes = d.sessoes.map(s => ({ id: s.id, hora: s.hora, marcado: s.id === S.compSessao }));
    const ic = indiceDe(S.compSessao), est = indices.get(S.compSessao);
    if (!S.compSessao || (d && !d.sessoes.some(s => s.id === S.compSessao))) col.aviso = 'escolha a sessão da comparação';
    else if (!ic) col.aviso = est && est.erro ? 'sessão indisponível' : 'baixando e lendo a sessão…';
    else col.voltas = linhasDaComparacao(p, S.compSessao, ic.indice).map(l => ({
      n: l.n, tempo: tipo === 'trecho' ? fmtTempo(l.trecho && l.trecho.tempoS, 2) : fmtTempo(l.tempoS),
      marca: l.descarte ? { t: l.descarte, cor: 'fraco' } : l.melhor ? { t: 'melhor', cor: 'ouro' } : null,
      marcado: !!S.comp && S.comp.sessao === S.compSessao && S.comp.volta === l.n, ok: l.ok, motivo: l.motivo,
    }));
    return col;
  }
  function vistaPe() {
    const p = S.principal, c = S.comp;
    let motivo = null;
    if (!p) motivo = 'escolha um stint, uma volta ou um trecho';
    else if (c) { const j = comparacaoAceita(p, c); if (!j.ok) motivo = j.motivo; }
    return {
      tocar: rotuloDoPrincipal(p),
      comparar: c ? rotuloDaVolta(c.sessao, c.volta, c.trecho != null ? (c.trechoNome || 'trecho ' + c.trecho) : null) : null,
      motivo, podeReplay: !!p && !motivo, aoVivo: S.emReplay,
    };
  }
  /** Vista da janela (null = fechada). versao muda a cada mudança de estado (o Swift só repinta quando muda). */
  function vista() {
    if (!S) return null;
    return { versao, titulo: 'REPLAY · ESCOLHER', status: S.status || '', erro: !!S.erro,
      data: vistaData(), tocar: vistaTocar(), comp: vistaComp(), pe: vistaPe() };
  }

  /**
   * Botão «Replay» da janela: o que iniciarReplayTvDaUrl (replay-tv.js) faz com a URL, sem URL. Usa pontos e índice
   * do cache (não baixa nem indexa de novo). → { ok, motivo, aviso }
   */
  function iniciar() {
    if (!S || !S.principal) return { ok: false, motivo: 'escolha um stint, uma volta ou um trecho', aviso: null };
    const p = { ...S.principal }, pedido = S.comp ? { ...S.comp } : null;
    if (pedido) { const j = comparacaoAceita(p, pedido); if (!j.ok) return { ok: false, motivo: j.motivo, aviso: null }; }
    const ix = indiceDe(p.sessao);
    if (!ix) return { ok: false, motivo: 'a sessão ainda está baixando', aviso: null };
    let comparacao = null, aviso = null;
    if (pedido) {
      const ic = indiceDe(pedido.sessao);
      if (!ic) return { ok: false, motivo: 'a sessão da comparação ainda está baixando', aviso: null };
      try {
        const mesma = pedido.sessao === p.sessao;
        const v = voltaDaGravacao(ic.pontos, criarCerebro, pedido.volta);
        // o nome da curva vem do índice do que vai tocar (a web troca 'trecho N' pelo nome depois de criar o replay)
        let nomeTrecho = pedido.trecho != null ? 'trecho ' + pedido.trecho : null;
        if (pedido.trecho != null) {
          const tr = ix.indice.voltas.map(x => x.trechos.find(y => y.i === pedido.trecho)).find(Boolean);
          if (tr && tr.nome) nomeTrecho = tr.nome;
        }
        if (v) comparacao = prepararComparacao({ volta: v, trecho: pedido.trecho, sessao: pedido.sessao, mesmaSessao: mesma,
          rotulo: rotuloDaVolta(pedido.sessao, pedido.volta, nomeTrecho) });
        else aviso = 'comparação: a volta ' + pedido.volta + ' não existe nesta sessão';
      } catch (e) { aviso = 'comparação indisponível: ' + String((e && e.message) || e); }
    }
    const criarDaTela = comparacao ? () => comComparacao(criarCerebro(), comparacao) : criarCerebro;
    const volta = p.volta != null ? p.volta : undefined;          // as 3 linhas de iniciarReplayTvDaUrl
    const trecho = p.trecho != null ? p.trecho : undefined;
    const stint = p.stint != null ? p.stint : undefined;
    const replay = criarReplay({ pontos: ix.pontos, criarCerebro: criarDaTela, indice: ix.indice, orcamentoMs, volta, trecho, stint });
    // 09/11 (Flávio: «dê o play lá, já entra executando; se quiser configurar, clica no botão»): no APP o replay nasce
    // TOCANDO (a TV do navegador segue nascendo pausada). Seguro antes de preparar: o passo() só anda o relógio depois que
    // o cérebro da tela está em dia (!construindo && emDia).
    replay.tocar();
    // 09/11 (Flávio: «quando está entrando o replay, entra acelerado, depois vem normal»): o cérebro da tela nasce vazio e
    // precisa comer a gravação até o início do que vai tocar; quadro a quadro, a tela mostrava o carro CORRENDO por esses
    // minutos (medido: 256 s + 233 s de pista em 2 quadros de 100 ms, volta 3 de 31/10 11h19). Põe em dia AQUI, ainda com
    // o aviso «montando o replay… aguarde» na tela; passo(0) não anda o relógio. Teto: 2000 passos × orcamentoMs.
    for (let k = 0; k < 2000 && replay.passo(0).reconstruindo != null; k++) { /* alcançando o início */ }
    rp = { replay, principal: p, comp: comparacao ? pedido : null, rotuloComp: comparacao ? comparacao.rotulo : null,
      rotuloCurto: rotuloCurtoDoReplay(p.sessao), geracao: ++geracao };
    mexeuEm = relogio();
    S = null; mudou();
    return { ok: true, motivo: null, aviso };
  }

  /** Um quadro do replay: avança o relógio e devolve { estado, barra } (null = sem replay). */
  function tique(dtMs) {
    if (!rp) return null;
    const e = rp.replay.passo(Math.min(250, Math.max(0, +dtMs || 0)));
    return { estado: e, barra: barraDoReplay(rp.replay, e, { rotuloComp: rp.rotuloComp, mexeuEm, agora: relogio() }) };
  }

  /** Botões da barra (os de apertar() de ligarReplayTv) + controle remoto: 'alternar', 'remoto-menos', 'remoto-mais'. */
  function comando(a) {
    if (!rp) return false;
    const r = rp.replay;
    mexeuEm = relogio();
    if (a === 'anterior') r.voltaAnterior();
    else if (a === 'menos') r.pular(-PULO_MS);
    else if (a === 'tocar' || a === 'alternar') r.alternar();
    else if (a === 'mais') r.pular(PULO_MS);
    else if (a === 'proxima') r.proximaVolta();
    else if (a === 'velocidade') { const antes = r.estado().velocidade; if (r.mudarVelocidade(+1) === antes) r.mudarVelocidade(-99); }   // 8× → 0,25×
    else if (a === 'vel-menos') r.mudarVelocidade(-1);
    else if (a === 'vel-mais') r.mudarVelocidade(+1);
    else if (a === 'loop-trecho') r.loopTrecho();
    else if (a === 'loop-volta') r.loopVolta();
    else if (a === 'ab') r.marcarAB();
    else if (a === 'remoto-menos') r.pular(-PULO_REMOTO_MS);
    else if (a === 'remoto-mais') r.pular(PULO_REMOTO_MS);
    else if (a === 'mexeu') { /* só acorda a barra */ }
    else return false;
    return true;
  }

  /** Sair do replay (Ao vivo): a tela volta ao motor do ao vivo. */
  function sair() { rp = null; mudou(); }

  /** 10/11 (Ponto ideal fora de dia de pista, cerebro/ponto-recente.js): a lista em dias (a do último abrir, ou lida agora). */
  function dias() {
    if (ultimaLista) return Promise.resolve(ultimaLista);
    if (!listar) return Promise.reject(new Error('arquivo sem GET: chame ligar(fetch) antes'));
    return listar().then(l => (ultimaLista = sessoesPorData(l, { incluirDev })));
  }
  /** 10/11: a sessão baixada e processada INTEIRA ({ cerebro, snap }, a mesma do replay), pelo cache da janela. */
  function sessaoInteira(id) {
    return buscarIndice(id).then(() => {
      const ix = indiceDe(id);
      return ix ? sessaoInteiraDoIndice(ix.indice, ix.pontos, criarCerebro) : null;
    });
  }

  return {
    ligar, abrir, fechar, acao, vista, iniciar, tique, comando, sair, preCarregar, dias, sessaoInteira,
    /** O replay tocando agora (ou null): { replay, principal, comp, rotuloComp, rotuloCurto, geracao }. */
    atual: () => rp,
    marcas: () => (rp ? marcasDoReplay(rp.replay) : []),
    versao: () => versao,
    /** Para a prova: o que está no cache (id → 'carregando' | 'erro' | 'pronto'). */
    cache: () => Object.fromEntries(Array.from(indices, ([id, x]) => [id, x === 'carregando' ? x : x.erro ? 'erro' : 'pronto'])),
  };
}
