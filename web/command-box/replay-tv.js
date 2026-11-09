// ═══════════════════════════════════════════════════════════
// replay-tv.js — TELA do replay da TV do box (obra 30/10/2026)
// ═══════════════════════════════════════════════════════════
// Pedido do Flávio: "replay completo de um stint ou de uma volta com o vídeo, pista e dados da volta na tv box
// todos sincronizados com pausa, retorno e avanço ou criação de loop em um trecho".
//
// Esta peça SÓ aperta botão e aplica: o relógio, os pulos, os loops e o casamento vídeo × GPS moram em
// web/command-box/cerebro/cerebro-replay.js; a conta da volta continua no cerebro-gps-tv.js (a TV desenha o
// cérebro que o replay devolve, como no ao vivo). Aqui: barra de controles no pé, vídeo gravado no bloco
// [data-block-id="video"] e o controle remoto do Fire TV.
//
// Controle remoto: Play/Pause = tocar/pausar · Rewind/FastForward = −10 s/+10 s · ←/→ = escolhe o botão ·
// OK = aperta · ↑/↓ = velocidade. No teclado (DEV): espaço/K, J/L = ±10 s, [ / ] = sincronia do vídeo ±100 ms.
// Nada aqui vai ao vivo: o vídeo ao vivo (video-tv.js) e a ponte não são ligados por esta peça.

import { criarReplay, listaDeVideos, listaDeGravacoesNuvem, PULO_MS } from './cerebro/cerebro-replay.js';
import { pontosDaGravacao, conferirKmh } from './cerebro/cerebro-pagina-volta.js';
import { relogioDaGravacao, doNotebookParaGps } from './cerebro/hora-do-gps.js';
import { lerEscolha, rotuloDaVolta } from './cerebro/catalogo-replay.js';
import { voltaDaGravacao, prepararComparacao, comComparacao } from './cerebro/comparacao-replay.js';

export const FIXTURES_DEV = { '21-06': '/web/command-box/fixtures/replay-hoje-2026-06-21.json' };
export const PULO_REMOTO_MS = 10000;
export const BARRA_SOME_MS = 5000;        // tocando sem mexer no controle: a barra sai da frente
export const ESPERA_VIDEO_MAX_MS = 4000;  // vídeo que não carrega não segura o replay para sempre

/**
 * Pontos da sessão gravada, prontos para o replay (mesma leitura da página da volta: pontosDaGravacao +
 * conferirKmh, que acha o leitor antigo de 3,6× pela distância andada).
 * id '21-06' (DEV) = gravação de 21/06 do repositório; outro id = arquivo da nuvem (sessao_dumps, só leitura).
 */
export async function carregarSessaoReplay(id, { fetchFn = globalThis.fetch, baixarSessao } = {}) {
  let linhas;
  if (FIXTURES_DEV[id]) {
    const j = await (await fetchFn(FIXTURES_DEV[id])).json();
    linhas = (j && j.amostras) || [];
  } else {
    const baixar = baixarSessao || (await import('../cockpit/arquivo-sessoes.js')).baixarSessao;
    linhas = await baixar(id);
  }
  const relogio = relogioDaGravacao(linhas);     // item 3 (06/11): pontos na hora do PRÓPRIO GPS
  const pts = pontosDaGravacao(linhas, relogio);
  const k = conferirKmh(pts);
  return { pontos: k.fator === 1 ? pts : pts.map(p => ({ ...p, kmh: p.kmh == null ? null : p.kmh * k.fator })), aviso: k.aviso, relogio };
}

/**
 * Vídeos do notebook (nome …-t<ms>.webm, relógio do NOTEBOOK) → mesma hora dos pontos (relógio do GPS):
 * soma a diferença notebook→GPS da gravação (hora-do-gps.js). Sem diferença conhecida, fica como está.
 */
export function videosNaHoraDoGps(videos, relogio) {
  return (videos || []).map(v => ({ ...v, inicioT: doNotebookParaGps(v.inicioT, relogio) }));
}

/** Lista de vídeos: base '' = o próprio site (DEV: servidor-replay.mjs); senão o servidor do notebook. */
export async function carregarVideosReplay(base, { fetchFn = globalThis.fetch } = {}) {
  const r = await fetchFn(base + '/api/gravar', { cache: 'no-store' });
  if (!r.ok) throw new Error('lista de vídeos respondeu ' + r.status);
  return listaDeVideos(await r.json());
}

/** Gravações da transmissão guardadas na nuvem (api/video/gravacoes.js): base '' = o próprio app. */
export async function carregarGravacoesNuvem(base, { eventId, dateISO, fetchFn = globalThis.fetch } = {}) {
  const r = await fetchFn(base + '/api/video/gravacoes', { method: 'POST', cache: 'no-store', headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ eventId: eventId || '', dateISO: dateISO || '', acao: 'listar' }) });
  if (!r.ok) throw new Error('gravações da nuvem responderam ' + r.status);
  return listaDeGravacoesNuvem(await r.json());
}

const ICONE = {   // traço, sem emoji (padrão da casa)
  anterior: '<path d="M6 5v14M18 6l-9 6 9 6z"/>',
  menos: '<path d="M11 7l-6 5 6 5M19 7l-6 5 6 5"/>',
  tocar: '<path d="M8 5l11 7-11 7z"/>',
  pausar: '<path d="M8 5v14M16 5v14"/>',
  mais: '<path d="M13 7l6 5-6 5M5 7l6 5-6 5"/>',
  lento: '<path d="M5 12h14"/>',
  rapido: '<path d="M5 12h14M12 5v14"/>',
  escolher: '<path d="M4 6h16M4 12h10M4 18h6M17 15l3 3-3 3"/>',
  proxima: '<path d="M18 5v14M6 6l9 6-9 6z"/>',
};
const svg = d => '<svg viewBox="0 0 24 24" width="1em" height="1em" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" stroke-linecap="round">' + d + '</svg>';

const ESTILO = `
.tvr-video{position:absolute;inset:0;z-index:2;background:#000;}
.tvr-video video{position:absolute;inset:0;width:100%;height:100%;object-fit:contain;background:#000;}
.tvr-video[data-tvr-video="sem-video"] video{opacity:0;}
.tvr-video .tvr-vselo{position:absolute;left:10px;bottom:10px;z-index:3;padding:5px 10px;border-radius:999px;background:rgba(8,10,14,.82);
  border:1px solid #262a33;color:#c9ced6;font:700 11px/1.3 'JetBrains Mono','SF Mono',Menlo,monospace;letter-spacing:.08em;text-transform:uppercase;}
.tvr-barra{position:fixed;left:0;right:0;bottom:0;z-index:60;box-sizing:border-box;padding:1.2vh 2vw 1.6vh;
  background:linear-gradient(180deg,rgba(8,10,14,0),rgba(8,10,14,.92) 28%);color:#F5F0E0;
  font:600 clamp(11px,1.9vh,22px)/1.25 'JetBrains Mono','SF Mono',Menlo,monospace;font-variant-numeric:tabular-nums;
  transition:opacity .35s;display:flex;flex-direction:column;gap:1vh;}
.tvr-barra.tvr-some{opacity:0;pointer-events:none;}
.tvr-linha{position:relative;height:3.2vh;min-height:16px;cursor:pointer;}
.tvr-trilho{position:absolute;left:0;right:0;top:45%;height:4px;margin-top:-2px;background:#2a2f3a;border-radius:2px;}
.tvr-vid{position:absolute;top:45%;height:4px;margin-top:-2px;background:#4b5a72;border-radius:2px;}
.tvr-feito{position:absolute;left:0;top:45%;height:4px;margin-top:-2px;background:#D4AF37;border-radius:2px;}
.tvr-loop{position:absolute;top:8%;bottom:8%;background:rgba(212,175,55,.18);border-left:2px solid #D4AF37;border-right:2px solid #D4AF37;}
.tvr-marca{position:absolute;top:0;bottom:0;width:1px;background:rgba(255,255,255,.35);}
.tvr-marca b{position:absolute;top:-.2em;left:3px;font-size:.62em;font-weight:700;color:rgba(255,255,255,.55);letter-spacing:.06em;}
.tvr-marca.tvr-descarte b{color:rgba(255,255,255,.28);}
.tvr-a{position:absolute;top:0;bottom:0;width:2px;background:#D4AF37;}
.tvr-cursor{position:absolute;top:10%;bottom:10%;width:3px;margin-left:-1px;background:#fff;border-radius:2px;}
.tvr-linha2{display:flex;align-items:center;gap:1.4vw;flex-wrap:wrap;}
.tvr-bts{display:flex;gap:.5vw;align-items:center;}
.tvr-bts button{font:inherit;color:#F5F0E0;background:#141821;border:1px solid #2a2f3a;border-radius:8px;padding:.6vh .9vw;
  min-width:3.2em;display:flex;align-items:center;justify-content:center;gap:.4em;cursor:pointer;}
.tvr-bts button svg{font-size:1.25em;}
.tvr-bts button:focus{outline:3px solid #D4AF37;outline-offset:2px;}
.tvr-bts button[aria-pressed="true"]{border-color:#D4AF37;color:#D4AF37;}
.tvr-info{display:flex;gap:1.2vw;flex-wrap:wrap;align-items:baseline;color:#c9ced6;}
.tvr-info b{color:#F5F0E0;} .tvr-info .tvr-ouro{color:#D4AF37;} .tvr-info .tvr-fraco{color:#7d828c;}
.tvr-info .tvr-comp{color:#86c9a2;}
.tvr-bts button[data-tvr="velocidade"]{min-width:3.6em;}
`;

const esc = x => String(x).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
export function fmtRel(s) {
  if (s == null || !isFinite(s)) return '—';
  const m = Math.floor(s / 60), r = s - m * 60;
  return m + ':' + (r < 10 ? '0' : '') + r.toFixed(1).replace('.', ',');
}

/**
 * Liga a barra e o vídeo gravado. replay = criarReplay(...) já pronto.
 * @param {object} o
 * @param {object} o.replay
 * @param {Element} [o.bloco]      bloco do vídeo da TV ([data-block-id="video"])
 * @param {string}  [o.baseVideo]  '' = mesmo site; ou http://<notebook>:<porta>
 * @param {Function}[o.aoPasso]    (estado, replay) => a camada TV-GPS pega o cérebro do replay a cada quadro
 * @param {object[]}[o.faixasVideo] [{a, b}] trechos da gravação que têm vídeo (linha do tempo)
 * @param {string}  [o.rotuloComparacao] «V3 · 31/10 11h19»: a TV está comparando com esta volta (08/11)
 * @param {Function}[o.aoEscolher] botão «Escolher»: abre a pesquisa por data (replay-escolha.js, 08/11)
 */
export function ligarReplayTv({ replay, bloco, baseVideo = '', aoPasso, faixasVideo = [], rotuloComparacao = null, aoEscolher = null, win = globalThis.window } = {}) {
  const doc = win.document;
  if (!doc.getElementById('tvr-estilo')) {
    const st = doc.createElement('style'); st.id = 'tvr-estilo'; st.textContent = ESTILO; doc.head.appendChild(st);
  }
  // ── vídeo gravado no bloco da TV (classe .tvv: a camada RaceBox não cobre bloco com fonte própria) ──
  let video = null, vselo = null, caixa = null;
  if (bloco) {
    const falso = bloco.querySelector('.video-frame'); if (falso) falso.style.display = 'none';
    caixa = doc.createElement('div'); caixa.className = 'tvv tvr-video';
    video = doc.createElement('video');
    video.muted = true; video.playsInline = true; video.preload = 'auto';
    video.setAttribute('muted', ''); video.setAttribute('playsinline', '');
    vselo = doc.createElement('div'); vselo.className = 'tvr-vselo';
    caixa.appendChild(video); caixa.appendChild(vselo); bloco.appendChild(caixa);
    bloco.classList.remove('tv-nao-racebox');
  }

  // ── barra ──
  const barra = doc.createElement('div'); barra.className = 'tvr-barra'; barra.setAttribute('data-tvr-barra', '');
  barra.innerHTML = '<div class="tvr-linha" data-tvr-linha><div class="tvr-trilho"></div><div data-tvr-vids></div><div class="tvr-feito" data-tvr-feito></div>'
    + '<div data-tvr-marcas></div><div class="tvr-loop" data-tvr-loop hidden></div><div class="tvr-a" data-tvr-a hidden></div><div class="tvr-cursor" data-tvr-cursor></div></div>'
    + '<div class="tvr-linha2"><div class="tvr-bts">'
    + '<button data-tvr="anterior" title="volta anterior">' + svg(ICONE.anterior) + '</button>'
    + '<button data-tvr="menos" title="voltar 5 s">' + svg(ICONE.menos) + '<span>5 s</span></button>'
    + '<button data-tvr="tocar" title="tocar / pausar">' + svg(ICONE.tocar) + '</button>'
    + '<button data-tvr="mais" title="avançar 5 s"><span>5 s</span>' + svg(ICONE.mais) + '</button>'
    + '<button data-tvr="proxima" title="próxima volta">' + svg(ICONE.proxima) + '</button>'
    + '<button data-tvr="vel-menos" title="mais devagar">' + svg(ICONE.lento) + '</button>'
    + '<button data-tvr="velocidade" title="velocidade (toque: a próxima)">2×</button>'
    + '<button data-tvr="vel-mais" title="mais rápido">' + svg(ICONE.rapido) + '</button>'
    + '<button data-tvr="loop-trecho" aria-pressed="false" title="repetir o trecho (curva ou reta) em que o carro está">Loop curva</button>'
    + '<button data-tvr="loop-volta" aria-pressed="false" title="repetir a volta inteira">Loop volta</button>'
    + '<button data-tvr="ab" aria-pressed="false" title="marcar o começo e o fim de um trecho para repetir">A–B</button>'
    + (aoEscolher ? '<button data-tvr="escolher" title="pesquisar outra data, stint, volta ou trecho e a comparação">' + svg(ICONE.escolher) + '<span>Escolher</span></button>' : '')
    + '</div><div class="tvr-info" data-tvr-info></div></div>';
  doc.body.appendChild(barra);
  const $ = s => barra.querySelector(s);
  const bts = Array.from(barra.querySelectorAll('button[data-tvr]'));

  const idx = replay.indice, T0 = idx.t0, DUR = Math.max(1, idx.tFim - idx.t0);
  const pct = x => ((x - T0) / DUR * 100).toFixed(3) + '%';
  $('[data-tvr-marcas]').innerHTML = idx.voltas.map(v => '<div class="tvr-marca' + (v.descarte ? ' tvr-descarte' : '') + '" style="left:' + pct(v.inicioT)
    + '"><b>V' + v.n + '</b></div>').join('');
  $('[data-tvr-vids]').innerHTML = faixasVideo.map(v => '<div class="tvr-vid" style="left:' + pct(v.a) + ';width:'
    + ((v.b - v.a) / DUR * 100).toFixed(3) + '%"></div>').join('');

  let mexeuEm = win.performance.now();
  function mexeu() { mexeuEm = win.performance.now(); }
  function apertar(acao) {
    mexeu();
    if (acao === 'anterior') replay.voltaAnterior();
    else if (acao === 'menos') replay.pular(-PULO_MS);
    else if (acao === 'tocar') replay.alternar();
    else if (acao === 'mais') replay.pular(PULO_MS);
    else if (acao === 'proxima') replay.proximaVolta();
    else if (acao === 'velocidade') { const antes = replay.estado().velocidade; if (replay.mudarVelocidade(+1) === antes) replay.mudarVelocidade(-99); }   // 8× → 0,25×
    else if (acao === 'vel-menos') replay.mudarVelocidade(-1);
    else if (acao === 'vel-mais') replay.mudarVelocidade(+1);
    else if (acao === 'escolher' && aoEscolher) aoEscolher();
    else if (acao === 'loop-trecho') replay.loopTrecho();
    else if (acao === 'loop-volta') replay.loopVolta();
    else if (acao === 'ab') replay.marcarAB();
  }
  bts.forEach(b => b.addEventListener('click', () => apertar(b.getAttribute('data-tvr'))));
  $('[data-tvr-linha]').addEventListener('click', ev => {
    const r = ev.currentTarget.getBoundingClientRect();
    mexeu(); replay.irPara(T0 + (ev.clientX - r.left) / r.width * DUR);
  });
  win.addEventListener('keydown', ev => {
    const k = ev.key, foco = bts.indexOf(doc.activeElement);
    let usado = true;
    if (k === 'MediaPlayPause' || k === ' ' || k === 'k' || k === 'K' || ev.keyCode === 179) replay.alternar();
    else if (k === 'MediaRewind' || k === 'j' || k === 'J' || ev.keyCode === 227) replay.pular(-PULO_REMOTO_MS);
    else if (k === 'MediaFastForward' || k === 'l' || k === 'L' || ev.keyCode === 228) replay.pular(PULO_REMOTO_MS);
    else if (k === 'ArrowRight' || k === 'ArrowLeft') {
      const n = foco < 0 ? bts.findIndex(b => b.getAttribute('data-tvr') === 'tocar') : (foco + (k === 'ArrowRight' ? 1 : bts.length - 1)) % bts.length;
      bts[n].focus();
    } else if (k === 'Enter') { if (foco < 0) { bts[2].focus(); } else { ev.preventDefault(); apertar(bts[foco].getAttribute('data-tvr')); } }
    else if (k === 'ArrowUp') replay.mudarVelocidade(+1);
    else if (k === 'ArrowDown') replay.mudarVelocidade(-1);
    else if (k === '[') replay.ajustarSincronia(-100);
    else if (k === ']') replay.ajustarSincronia(+100);
    else usado = false;
    if (usado) { mexeu(); if (k !== 'Enter') ev.preventDefault(); }
  });

  // ── vídeo: casa o arquivo e o segundo que o cérebro do replay pede ──
  const falhou = new Set();
  let atual = null, esperaDesde = null, ultimoSeekAlvo = null, med = { erroMs: null, arquivo: null, segundos: null, alvo: null };
  if (video) {
    video.addEventListener('loadedmetadata', () => { if (isFinite(video.duration)) replay.informarDuracaoVideo(atual, video.duration); });
    video.addEventListener('ended', () => { if (atual) replay.informarDuracaoVideo(atual, video.currentTime); });
    video.addEventListener('error', () => { if (atual) falhou.add(atual); });
  }
  function medirVideo(e) {
    if (!video || !e.video || atual !== e.video.nome || falhou.has(atual)) return { videoT: null, esperando: false };
    const pronto = !video.seeking && video.readyState >= 3;
    if (pronto) esperaDesde = null; else if (esperaDesde == null) esperaDesde = win.performance.now();
    const cansou = esperaDesde != null && win.performance.now() - esperaDesde > ESPERA_VIDEO_MAX_MS;
    return { videoT: pronto && !video.paused ? replay.tDoVideo(atual, video.currentTime) : null, esperando: !pronto && !cansou };
  }
  function aplicarVideo(e) {
    if (!video) return;
    let fase;
    if (!e.video || falhou.has(e.video.nome)) {
      if (!video.paused) video.pause();
      fase = !e.temVideo ? 'sem-video' : e.video ? 'falhou' : 'sem-video';
      med = { erroMs: null, arquivo: null, segundos: null, alvo: null };
    } else {
      const alvo = e.video.segundos;
      if (atual !== e.video.nome) {
        atual = e.video.nome; esperaDesde = win.performance.now();
        video.src = e.video.url || (baseVideo + '/api/gravar/' + encodeURIComponent(atual));   // nuvem traz o endereço pronto
        ultimoSeekAlvo = alvo; video.currentTime = alvo;
      } else if (!video.seeking && video.readyState >= 1) {
        // parado = busca EXATA (o quadro parado é o que o engenheiro lê; 60 ms de folga deixava o vídeo 1–2 quadros à frente do dado)
        const erro = video.currentTime - alvo, tol = !e.tocando ? 0.001 : !e.reconstruindo ? 0.35 : 0.06;
        if (Math.abs(erro) > tol && ultimoSeekAlvo !== alvo) { ultimoSeekAlvo = alvo; video.currentTime = alvo; }
      }
      try { if (video.playbackRate !== e.velocidade) video.playbackRate = e.velocidade; } catch (er) { /* taxa fora do que o aparelho aceita */ }
      const deveTocar = e.tocando && e.reconstruindo == null;
      if (deveTocar && video.paused) { const p = video.play(); if (p && p.catch) p.catch(() => {}); }
      else if (!deveTocar && !video.paused) video.pause();
      med = { erroMs: video.readyState >= 2 ? Math.round((video.currentTime - alvo) * 1000) : null, arquivo: atual, segundos: video.currentTime, alvo };
      fase = video.readyState >= 2 && !video.seeking ? 'gravado' : 'carregando';
    }
    if (caixa && caixa.getAttribute('data-tvr-video') !== fase) {
      caixa.setAttribute('data-tvr-video', fase);
      vselo.textContent = { gravado: 'REPLAY · vídeo gravado', carregando: 'REPLAY · carregando o vídeo', 'sem-video': e.temVideo ? 'sem vídeo neste trecho' : 'replay sem vídeo', falhou: 'vídeo deste trecho não abriu' }[fase];
    }
  }

  // ── pintura da barra ──
  let infoHtml = '';
  function pintar(e) {
    const agora = win.performance.now();
    barra.classList.toggle('tvr-some', e.tocando && e.reconstruindo == null && e.marcaA == null && agora - mexeuEm > BARRA_SOME_MS);
    $('[data-tvr-cursor]').style.left = pct(e.t);
    $('[data-tvr-feito]').style.width = pct(e.t);
    const lp = $('[data-tvr-loop]');
    if (e.loop) { lp.hidden = false; lp.style.left = pct(e.loop.a); lp.style.width = ((e.loop.b - e.loop.a) / DUR * 100).toFixed(3) + '%'; } else lp.hidden = true;
    const a = $('[data-tvr-a]');
    if (e.marcaA != null) { a.hidden = false; a.style.left = pct(e.marcaA); } else a.hidden = true;
    const tocar = barra.querySelector('[data-tvr="tocar"]'), icone = e.tocando ? 'pausar' : 'tocar';
    if (tocar.getAttribute('data-icone') !== icone) { tocar.setAttribute('data-icone', icone); tocar.innerHTML = svg(ICONE[icone]); }
    const vel = barra.querySelector('[data-tvr="velocidade"]'), vt = String(e.velocidade).replace('.', ',') + '×';
    if (vel.textContent !== vt) vel.textContent = vt;
    const tipo = e.loop && e.loop.tipo;
    barra.querySelector('[data-tvr="loop-trecho"]').setAttribute('aria-pressed', String(tipo === 'trecho'));
    barra.querySelector('[data-tvr="loop-volta"]').setAttribute('aria-pressed', String(tipo === 'volta'));
    barra.querySelector('[data-tvr="ab"]').setAttribute('aria-pressed', String(tipo === 'ab' || e.marcaA != null));
    const h = '<span><b class="tvr-ouro">REPLAY</b> ' + (e.tocando ? String(e.velocidade).replace('.', ',') + '×' : 'pausado') + '</span>'
      + '<span>' + (e.volta ? 'Volta <b>' + e.volta.n + '</b> · <b>' + fmtRel(e.volta.decorridoS) + '</b>' : '<span class="tvr-fraco">fora de volta</span>') + '</span>'
      + (e.trecho ? '<span>' + esc(e.trecho.nome) + '</span>' : '')
      + (rotuloComparacao ? '<span class="tvr-comp">COMPARANDO COM ' + esc(rotuloComparacao) + '</span>' : '')
      + (e.loop ? '<span class="tvr-ouro">LOOP · ' + esc(e.loop.rotulo) + '</span>' : e.marcaA != null ? '<span class="tvr-ouro">A marcado · aperte A–B no fim do trecho</span>' : '')
      + (e.reconstruindo != null ? '<span class="tvr-fraco">preparando ' + Math.round(e.reconstruindo * 100) + '%</span>' : '')
      + '<span class="tvr-fraco">' + fmtRel((e.t - T0) / 1000) + ' / ' + fmtRel(DUR / 1000) + (e.ajusteMs ? ' · sinc. ' + (e.ajusteMs > 0 ? '+' : '') + e.ajusteMs + ' ms' : '') + '</span>';
    if (h !== infoHtml) { $('[data-tvr-info]').innerHTML = h; infoHtml = h; }
  }

  let ult = win.performance.now();
  function quadro() {
    const agora = win.performance.now(), dt = Math.min(250, agora - ult); ult = agora;
    const m = medirVideo(replay.estado());
    const e = replay.passo(dt, { videoT: m.videoT, videoEsperando: m.esperando });
    if (aoPasso) try { aoPasso(e, replay); } catch (er) { console.warn('[REPLAY TV] camada da TV:', er); }
    aplicarVideo(e);
    pintar(e);
    win.requestAnimationFrame(quadro);
  }
  win.requestAnimationFrame(quadro);

  const api = { replay, barra, video, medir: () => ({ ...med, estado: replay.estado() }), apertar };
  win.__tvReplay = api;
  return api;
}

/**
 * Monta tudo a partir da URL (?replay-tv=<sessão>&video=local|<base>&volta=N&ajuste=ms&speed=N).
 * criarCerebro = o MESMO cérebro da camada TV-GPS. Devolve { replay, tela, aviso }.
 */
export async function iniciarReplayTvDaUrl({ busca, criarCerebro, bloco, aoPasso, aoEscolher, win = globalThis.window, fetchFn, baixarSessao }) {
  const q = new URLSearchParams(busca);
  const id = q.get('replay-tv');
  const { pontos, aviso, relogio } = await carregarSessaoReplay(id, { fetchFn: fetchFn || ((u, o) => win.fetch(u, o)), baixarSessao });
  if (!pontos.length) throw new Error('gravação sem pontos de GPS');
  // comparação (08/11): &comparar=<sessão>:<volta>[:<trecho>] — a volta escolhida vira a referência da TV inteira
  const { principal, comp: pedido } = lerEscolha(busca);
  let comparacao = null;
  if (pedido) {
    try {
      const mesma = pedido.sessao === id;
      const ptsComp = mesma ? pontos : (await carregarSessaoReplay(pedido.sessao, { fetchFn: fetchFn || ((u, o) => win.fetch(u, o)), baixarSessao })).pontos;
      const v = voltaDaGravacao(ptsComp, criarCerebro, pedido.volta);
      const nomeTrecho = pedido.trecho != null ? 'trecho ' + pedido.trecho : null;   // o nome da curva entra depois, pelo índice do replay
      if (v) comparacao = prepararComparacao({ volta: v, trecho: pedido.trecho, sessao: pedido.sessao, mesmaSessao: mesma,
        rotulo: rotuloDaVolta(pedido.sessao, pedido.volta, nomeTrecho) });
      else console.warn('[REPLAY TV] comparação: a volta', pedido.volta, 'não existe em', pedido.sessao);
    } catch (e) { console.warn('[REPLAY TV] comparação indisponível:', e); }
  }
  const criarDaTela = comparacao ? () => comComparacao(criarCerebro(), comparacao) : criarCerebro;
  let videos = [], base = null;
  if (q.has('video')) {
    const nuvem = q.get('video') === 'nuvem';   // &video=nuvem&evento=<id>&dia=AAAA-MM-DD: transmissão gravada na nuvem
    base = nuvem || q.get('video') === 'local' || q.get('video') === '' ? '' : q.get('video').replace(/\/+$/, '');
    const f = fetchFn || ((u, o) => win.fetch(u, o));
    // vídeo do notebook nasce no relógio do notebook → hora do GPS; o da nuvem (Daily) já vem na hora real
    try { videos = nuvem ? await carregarGravacoesNuvem(base, { eventId: q.get('evento'), dateISO: q.get('dia'), fetchFn: f }) : videosNaHoraDoGps(await carregarVideosReplay(base, { fetchFn: f }), relogio); }
    catch (e) { console.warn('[REPLAY TV] lista de vídeos indisponível:', e); }
  }
  const volta = principal && principal.volta != null ? principal.volta : undefined;
  const trecho = principal && principal.trecho != null ? principal.trecho : undefined;
  const stint = principal && principal.stint != null ? principal.stint : undefined;
  const replay = criarReplay({ pontos, criarCerebro: criarDaTela, videos, volta, trecho, stint, ajusteMs: +(q.get('ajuste') || 0) });
  // nome da curva da comparação de trecho: a lista de trechos é a da pista (a mesma nas duas sessões) — sai do índice
  if (comparacao && pedido && pedido.trecho != null) {
    const tr = replay.indice.voltas.map(v => v.trechos.find(x => x.i === pedido.trecho)).find(Boolean);
    if (tr && tr.nome) comparacao.rotulo = rotuloDaVolta(pedido.sessao, pedido.volta, tr.nome);
  }
  const sp = q.get('speed'); if (sp) { const alvo = +sp; for (let i = 0; i < 8 && replay.estado().velocidade < alvo; i++) replay.mudarVelocidade(+1); for (let i = 0; i < 8 && replay.estado().velocidade > alvo; i++) replay.mudarVelocidade(-1); }
  // faixas com vídeo na linha do tempo: de um arquivo ao começo do próximo (o último: estimativa pelo tamanho,
  // 2,5 Mbps do gravador; a duração real entra quando o arquivo toca até o fim)
  const faixasVideo = videos.map((v, i) => ({ a: v.inicioT, b: v.duracaoS ? v.inicioT + v.duracaoS * 1000 : i + 1 < videos.length ? videos[i + 1].inicioT
    : Math.min(replay.indice.tFim, v.inicioT + (v.bytes ? v.bytes * 8 / 2.5e6 * 1000 : 10 * 60 * 1000)) }));
  const tela = ligarReplayTv({ replay, bloco, baseVideo: base || '', aoPasso, faixasVideo, win, aoEscolher,
    rotuloComparacao: comparacao ? comparacao.rotulo : null });
  return { replay, tela, aviso, videos, comparacao };
}
