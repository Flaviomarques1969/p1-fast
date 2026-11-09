// ============================================================================
// CÉREBRO DO REPLAY DA TV — obra 30/10/2026, pedido do Flávio: "replay completo de um stint ou de uma volta com
// o vídeo, pista e dados da volta na tv box todos sincronizados com pausa, retorno e avanço ou criação de loop
// em um trecho".
//
// Casa ÚNICA do replay (docs/CONTRATO_DADOS.md §2). Módulo PURO: não toca DOM, não fala com rede, não lê relógio
// sozinho (o tempo entra por passo(dtMs) e o orçamento de CPU por relogioCpu). A tela (web/command-box/replay-tv.js)
// só aperta os botões e aplica o que estado() devolve.
//
// Como funciona:
//  - A CONTA da volta continua no cerebro-gps-tv.js: o replay só ALIMENTA um cérebro igual ao do ao vivo com os
//    pontos gravados, na ordem, até o instante t. A tela desenha cerebro().snapshot(tCerebro()) como sempre.
//  - Índice da sessão: uma passada inteira pelo cérebro (≈300 ms no Mac, medido 30/10) dá as voltas e os trechos
//    com carimbo absoluto (inicioT/fimT, no relógio do tWall) — é deles que saem os pulos de volta e os loops.
//  - Voltar no tempo = cérebro novo desde o começo (o cérebro não anda para trás). Reconstrói EM PEDAÇOS
//    (orcamentoMs por passo) com o cérebro anterior ainda na tela; o relógio segura até ficar pronto.
//  - Loop: um cérebro RESERVA vai sendo montado até o ponto A enquanto o trecho toca; no fim do trecho ele
//    assume na hora e outra reserva começa.
//  - Vídeo: o notebook grava video-AAAA-MM-DD_HH-MM-SS-t<ms>.webm, <ms> = MESMO relógio do tWall do GPS
//    (web/teste-aparelhos/gravador-video.js). Arquivo e segundo do vídeo saem do t; quando o vídeo está tocando,
//    ele é o relógio-mestre (o dado espera o vídeo, nunca o contrário). ajusteMs corrige o atraso do vídeo.
// ============================================================================

import { SEM_DADO_MS } from './cerebro-gps-tv.js';
import { stintsDaSessao } from './catalogo-replay.js';

export const VELOCIDADES = [0.25, 0.5, 1, 2, 4, 8];
export const PULO_MS = 5000;              // botões −5 s / +5 s (controle remoto: ±10 s)
export const VOLTA_DO_INICIO_MS = 2000;   // "volta anterior" com mais que isto andado = volta ao começo desta
export const SEGUE_VIDEO_MS = 1500;       // vídeo até 1,5 s longe do relógio manda; mais longe = está buscando
export const MOVIMENTO_KMH = 10;          // o replay abre um pouco antes do carro andar
export const ANTES_DO_MOVIMENTO_MS = 5000;

/** Nome do vídeo do notebook → { nome, inicioT } (inicioT = -t<ms> do nome) ou null. */
export function arquivoDoVideo(nome) {
  const m = /-t(\d{10,})\.webm$/i.exec(String(nome || ''));
  return m ? { nome: String(nome), inicioT: +m[1] } : null;
}

/** Lista do GET /api/gravar ({arquivos:[{nome, bytes}]} ou array de nomes) → vídeos em ordem de início. */
export function listaDeVideos(lista) {
  const itens = Array.isArray(lista) ? lista : (lista && lista.arquivos) || [];
  return itens.map(x => { const v = arquivoDoVideo(typeof x === 'string' ? x : x && x.nome); if (v && x && x.bytes != null) v.bytes = x.bytes; return v; })
    .filter(Boolean).sort((a, b) => a.inicioT - b.inicioT);
}

/**
 * Resposta do GET /api/video/gravacoes (transmissão gravada na nuvem pela Daily, decisão do Flávio 30/10/2026)
 * → vídeos no mesmo formato do notebook: { nome, inicioT, url, duracaoS }. inicioT = início da gravação (ms).
 */
export function listaDeGravacoesNuvem(resposta) {
  const itens = (resposta && Array.isArray(resposta.gravacoes)) ? resposta.gravacoes : [];
  return itens.filter(g => g && g.url && Number.isFinite(+g.inicioMs))
    .map(g => ({ nome: 'nuvem-' + g.id, inicioT: +g.inicioMs, url: String(g.url), duracaoS: Number.isFinite(+g.duracaoS) && +g.duracaoS > 0 ? +g.duracaoS : null }))
    .sort((a, b) => a.inicioT - b.inicioT);
}

function tDe(p) { return typeof p.tWall === 'number' ? p.tWall : (typeof p.t === 'number' ? p.t : null); }

/**
 * Índice da sessão: uma passada inteira pelo cérebro. pontos = gps em ordem de tWall.
 * → { t0, tFim, tMovimento, voltas:[{ n, inicioT, fimT, tempoS, descarte, trechos:[{ i, nome, inicioT, fimT }] }] }
 */
export function indexarSessao(pontos, criarCerebro) {
  const c = criarCerebro();
  let tMov = null;
  for (const p of pontos) {
    c.feedGps(p);
    if (tMov == null && typeof p.kmh === 'number' && p.kmh >= MOVIMENTO_KMH) tMov = tDe(p);
  }
  const t0 = pontos.length ? tDe(pontos[0]) : null, tFim = pontos.length ? tDe(pontos[pontos.length - 1]) : null;
  // a gravação acabou = a transmissão acabou: o relógio passa do SEM_DADO_MS e o cérebro conta a parada em curso (erro 6)
  const s = tFim != null ? c.snapshot(tFim + SEM_DADO_MS + 1) : null;
  const lista = (s && s.trechos && s.trechos.lista) || [];
  const voltas = ((s && s.voltas) || []).filter(v => v.inicioT != null && v.fimT != null).map(v => ({
    n: v.n, inicioT: v.inicioT, fimT: v.fimT, tempoS: v.tempoS, descarte: v.descarte || null,
    trechos: (v.trechos || []).map((tr, i) => ({ i: i + 1, nome: lista[i] ? lista[i].nome : 'trecho ' + (i + 1), inicioT: tr.inicioT, fimT: tr.fimT })),
  }));
  const ix = { t0, tFim, tMovimento: tMov, voltas };
  // SESSÃO INTEIRA (09/11, Flávio: «não faz sentido rodar a volta como se fosse real quando estou vendo coisa passada;
  // jogou na nuvem, processa e já deixa o dado disponível»): o cérebro que acabou de comer a gravação inteira e o
  // snapshot do fim ficam no índice para as análises do replay (Frenagem por trecho) lerem a sessão JÁ PROCESSADA, na
  // hora, nunca o relógio do replay. NÃO-enumeráveis: o índice continua o mesmo para quem copia/compara/serializa.
  Object.defineProperty(ix, 'sessaoInteira', { value: s ? { cerebro: c, snap: s } : null, enumerable: false });
  return ix;
}

/** Sessão inteira já processada de um índice: { cerebro, snap } (snap = o fim da gravação, transmissão acabada) ou null. */
export function sessaoInteiraDoIndice(indice, pontos, criarCerebro) {
  if (indice && indice.sessaoInteira) return indice.sessaoInteira;
  if (!pontos || !pontos.length || !criarCerebro) return null;
  // índice que veio sem o cérebro (feito fora daqui): uma passada só, guardada no próprio índice
  const novo = indexarSessao(pontos, criarCerebro).sessaoInteira;
  if (indice && Object.isExtensible(indice)) Object.defineProperty(indice, 'sessaoInteira', { value: novo, enumerable: false });
  return novo;
}

/**
 * @param {object}   o
 * @param {object[]} o.pontos         pontos 'gps' da gravação, em ordem de tWall (km/h já corrigido)
 * @param {Function} o.criarCerebro   () => cérebro igual ao do ao vivo (criarCerebroGpsTv({ guardarVoltas: true }))
 * @param {object[]} [o.videos]       listaDeVideos(...) — vazio = replay só de dados
 * @param {number}   [o.ajusteMs=0]   + = o vídeo mostra o instante mais tarde (atrasa o vídeo em relação ao dado)
 * @param {number}   [o.volta]        abre nesta volta, com o loop da volta ligado
 * @param {number}   [o.trecho]       com o.volta: abre neste trecho (1…N) da volta, com o loop do trecho (08/11)
 * @param {number}   [o.stint]        abre neste stint (1…N, catalogo-replay.js stintsDaSessao), com o loop do stint (08/11)
 * @param {number}   [o.orcamentoMs=12] CPU por passo para alimentar cérebros (o resto fica para a tela)
 * @param {Function} [o.relogioCpu]   mede o orçamento (performance.now no navegador)
 * @param {object}   [o.indice]       índice já pronto (a prova reaproveita)
 */
export function criarReplay(o) {
  const pts = o.pontos || [];
  const criar = o.criarCerebro;
  const relogioCpu = o.relogioCpu || (() => (globalThis.performance ? globalThis.performance.now() : Date.now()));
  const orcamentoMs = o.orcamentoMs != null ? o.orcamentoMs : 12;
  const indice = o.indice || indexarSessao(pts, criar);
  const videos = (o.videos || []).slice().sort((a, b) => a.inicioT - b.inicioT);
  const duracaoVideo = new Map();   // nome → segundos (a tela informa quando o arquivo carrega)
  for (const v of videos) if (v.duracaoS) duracaoVideo.set(v.nome, v.duracaoS);   // a nuvem já diz a duração
  const T0 = indice.t0, TFIM = indice.tFim;

  const novo = () => ({ c: criar(), i: 0, tFed: -Infinity });
  let exibido = novo(), construindo = null, reserva = null;
  const tInicio = T0 != null ? Math.max(T0, (indice.tMovimento != null ? indice.tMovimento : T0) - ANTES_DO_MOVIMENTO_MS) : null;
  let t = tInicio, tExibido = T0, emDia = false;   // emDia = o cérebro da tela já comeu tudo até t
  let tocando = false, vel = 2, fim = false, ajusteMs = o.ajusteMs || 0;
  let loop = null, marcaA = null;

  const clamp = x => Math.min(TFIM, Math.max(T0, x));
  function idxDepois(x) {   // 1º ponto com tWall > x (busca binária)
    let lo = 0, hi = pts.length;
    while (lo < hi) { const m = (lo + hi) >> 1; if (tDe(pts[m]) <= x) lo = m + 1; else hi = m; }
    return lo;
  }
  // alimenta um cérebro até o instante alvo, dentro do prazo de CPU; devolve true se chegou
  function alimentar(b, alvo, prazo) {
    let n = 0;
    while (b.i < pts.length && tDe(pts[b.i]) <= alvo) {
      const p = pts[b.i++];
      b.c.feedGps(p); b.tFed = tDe(p);
      if (++n % 200 === 0 && relogioCpu() > prazo) break;
    }
    // comeu a gravação inteira = a transmissão acabou: UMA vez, o mesmo fim do índice (conta a parada em curso, erro 6).
    // A tela segue pedindo snapshot(tCerebro()) = TFIM, então continua "fresca" no fim.
    if (b.i >= pts.length && !b.fimVisto && TFIM != null) { b.fimVisto = true; b.c.snapshot(TFIM + SEM_DADO_MS + 1); }
    return b.i >= pts.length || tDe(pts[b.i]) > alvo;
  }

  function voltaEm(x) { return indice.voltas.find(v => x >= v.inicioT && x < v.fimT) || null; }
  function trechoEm(x) {
    const v = voltaEm(x);
    return v ? v.trechos.find(tr => x >= tr.inicioT && x < tr.fimT) || null : null;
  }

  function irPara(alvo) {
    if (t == null) return;
    alvo = clamp(alvo);
    fim = false;
    if (construindo && construindo.tFed <= alvo) { t = alvo; return; }        // a obra em curso serve
    if (alvo >= exibido.tFed) { construindo = null; t = alvo; emDia = false; return; }   // para frente: o mesmo cérebro anda
    if (reserva && reserva.tFed <= alvo) { construindo = reserva; reserva = null; }
    else construindo = novo();
    t = alvo;
  }

  // pedido de quem assiste (linha do tempo, volta anterior/próxima): ir para FORA do trecho em loop desliga o loop —
  // senão o carro seria puxado de volta para o trecho no quadro seguinte. ±5 s e a virada do loop não passam por aqui.
  function irParaPedido(alvo) {
    if (loop && t != null && (clamp(alvo) < loop.a || clamp(alvo) >= loop.b)) { loop = null; reserva = null; }
    irPara(alvo);
  }

  function videoEm(x) {
    let f = null;
    for (const v of videos) { if (v.inicioT <= x + ajusteMs) f = v; else break; }
    if (!f) return null;
    const seg = (x + ajusteMs - f.inicioT) / 1000;
    const dur = duracaoVideo.get(f.nome);
    if (dur != null && seg > dur) return null;   // buraco entre arquivos (notebook parou de gravar)
    return { nome: f.nome, segundos: Math.round(seg * 1000) / 1000, url: f.url || null };
  }

  function definirLoop(a, b, tipo, rotulo) {
    loop = { a, b, tipo, rotulo };
    marcaA = null;
    reserva = null;   // a reserva antiga era de outro ponto A
    if (t < a || t >= b) irPara(a);
  }

  const api = {
    indice,
    cerebro: () => exibido.c,
    /** A sessão INTEIRA já processada ({ cerebro, snap }), independente do instante do replay — para as análises
     *  (Frenagem por trecho) que olham a sessão toda e não devem esperar a volta fechar no relógio do replay (09/11). */
    sessaoInteira: () => sessaoInteiraDoIndice(indice, pts, criar),
    /** "agora" para cerebro().snapshot(): t quando a tela está em dia; durante a reconstrução, o quadro anterior. */
    tCerebro: () => tExibido,

    estado() {
      const v = voltaEm(t), tr = trechoEm(t);
      return {
        t, t0: T0, tFim: TFIM, tocando, velocidade: vel, fim,
        // fração já alimentada do cérebro que está alcançando t (null = em dia)
        reconstruindo: construindo ? Math.min(0.99, construindo.i / Math.max(1, idxDepois(t)))
          : !emDia ? Math.min(0.99, exibido.i / Math.max(1, idxDepois(t))) : null,
        volta: v ? { n: v.n, decorridoS: Math.round((t - v.inicioT) / 10) / 100, tempoS: v.tempoS } : null,
        trecho: tr ? { i: tr.i, nome: tr.nome } : null,
        loop: loop ? { ...loop } : null, marcaA,
        video: videoEm(t), temVideo: videos.length > 0, ajusteMs,
      };
    },

    /**
     * Um quadro. dtMs = tempo real desde o passo anterior. opts.videoT = instante (tWall) que o vídeo mostra AGORA
     * (tDoVideo), ou null; opts.videoEsperando = há vídeo neste instante mas ele ainda está carregando/buscando.
     */
    passo(dtMs, opts = {}) {
      if (t == null) return api.estado();
      if (tocando && !construindo && emDia && !opts.videoEsperando) {
        const vt = opts.videoT;
        if (vt != null && Math.abs(vt - t) < SEGUE_VIDEO_MS) { if (vt > t) t = vt; }   // o vídeo manda; atrasado = o dado espera
        else t += Math.max(0, dtMs) * vel;
        if (loop && t >= loop.b) irPara(loop.a);
        else if (t >= TFIM) { t = TFIM; tocando = false; fim = true; }
      }
      const prazo = relogioCpu() + orcamentoMs;
      if (construindo) {
        if (alimentar(construindo, t, prazo)) { exibido = construindo; construindo = null; emDia = true; tExibido = t; }
      } else { emDia = alimentar(exibido, t, prazo); tExibido = emDia ? t : Math.max(T0, exibido.tFed); }
      if (loop && !construindo && relogioCpu() < prazo) {
        if (!reserva) reserva = novo();
        if (reserva.tFed <= loop.a) alimentar(reserva, loop.a, prazo);
      }
      return api.estado();
    },

    tocar() { if (fim) irPara(loop ? loop.a : tInicio); tocando = true; },
    pausar() { tocando = false; },
    alternar() { if (tocando) api.pausar(); else api.tocar(); return tocando; },
    pular(deltaMs) { irPara(loop && t + deltaMs >= loop.b ? loop.a : t + deltaMs); },   // com loop: passou do fim = começo do trecho
    irPara: irParaPedido,

    irParaVolta(n) { const v = indice.voltas.find(x => x.n === n); if (v) irParaPedido(v.inicioT); return !!v; },
    proximaVolta() {
      const v = indice.voltas.find(x => x.inicioT > t + 1);
      if (v) irParaPedido(v.inicioT); return !!v;
    },
    voltaAnterior() {
      const v = voltaEm(t);
      if (v && t - v.inicioT > VOLTA_DO_INICIO_MS) { irParaPedido(v.inicioT); return true; }
      const antes = indice.voltas.filter(x => x.inicioT < (v ? v.inicioT : t) - 1);
      if (antes.length) { irParaPedido(antes[antes.length - 1].inicioT); return true; }
      return false;
    },

    mudarVelocidade(passos) {
      const i = VELOCIDADES.indexOf(vel);
      vel = VELOCIDADES[Math.max(0, Math.min(VELOCIDADES.length - 1, (i < 0 ? 2 : i) + passos))];
      return vel;
    },

    /** Loop da volta em que o carro está (de novo = desliga). */
    loopVolta() {
      if (loop && loop.tipo === 'volta') { loop = null; reserva = null; return false; }
      const v = voltaEm(t); if (!v) return false;
      definirLoop(v.inicioT, v.fimT, 'volta', 'volta ' + v.n); return true;
    },
    /** Loop do trecho (curva ou reta da metodologia) em que o carro está (de novo = desliga). */
    loopTrecho() {
      if (loop && loop.tipo === 'trecho') { loop = null; reserva = null; return false; }
      const v = voltaEm(t), tr = trechoEm(t); if (!tr) return false;
      definirLoop(tr.inicioT, tr.fimT, 'trecho', tr.nome + ' · volta ' + v.n); return true;
    },
    /** A–B: 1º toque marca A, 2º marca B e liga, 3º desliga. Devolve 'A' | 'AB' | null. */
    marcarAB() {
      if (loop && loop.tipo === 'ab') { loop = null; reserva = null; return null; }
      if (marcaA == null || t <= marcaA + 1000) { if (loop) { loop = null; reserva = null; } marcaA = t; return 'A'; }
      definirLoop(marcaA, t, 'ab', 'trecho marcado'); return 'AB';
    },
    tirarLoop() { loop = null; marcaA = null; reserva = null; },
    /** Loop de um trecho (1…N) de uma volta escolhida na janela da pesquisa (08/11). */
    loopTrechoDaVolta(n, i) {
      const v = indice.voltas.find(x => x.n === n), tr = v && v.trechos.find(x => x.i === i);
      if (!tr) return false;
      definirLoop(tr.inicioT, tr.fimT, 'trecho', tr.nome + ' · volta ' + n); return true;
    },
    /** Loop de um stint inteiro (as voltas entre paradas no box, 08/11). */
    loopStint(k) {
      const st = stintsDaSessao(indice).find(x => x.k === k);
      if (!st) return false;
      definirLoop(st.inicioT, st.fimT, 'stint', 'stint ' + k + ' · ' + st.voltas.length + (st.voltas.length === 1 ? ' volta' : ' voltas')); return true;
    },

    ajustarSincronia(deltaMs) { ajusteMs += deltaMs; return ajusteMs; },
    informarDuracaoVideo(nome, segundos) { if (isFinite(segundos) && segundos > 0) duracaoVideo.set(nome, segundos); },
    /** Instante (tWall) que o vídeo mostra no segundo s do arquivo nome. */
    tDoVideo(nome, s) {
      const f = videos.find(v => v.nome === nome);
      return f ? f.inicioT + s * 1000 - ajusteMs : null;
    },
  };

  if (o.volta != null && o.trecho != null && api.loopTrechoDaVolta(o.volta, o.trecho)) { /* abriu no trecho */ }
  else if (o.volta != null && api.irParaVolta(o.volta)) api.loopVolta();
  else if (o.stint != null && api.loopStint(o.stint)) { /* abriu no stint */ }
  else if (t != null) irPara(t);
  return api;
}
