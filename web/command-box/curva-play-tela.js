// ============================================================================
// curva-play-tela.js — SÓ DESENHO do PLAY da aba Ponto ideal (TV do navegador), 11/11/2026.
// A conta mora em cerebro/cerebro-curva-play.js (playDoTrecho, ondeNoSegundo); aqui nenhuma conta de pista: só relógio,
// escala de desenho e texto.
//
// Pedido do Flávio (11/11 ~11h27): um botão só, PLAY ↔ PAUSE, velocidade real (sem acelerar nem desacelerar).
//   PARADO (abre assim) = a tela inteira, «full», como sempre foi;
//   PLAY  = no lugar do palco do «Formato da freada» a curva escolhida RODA, no relógio real do GPS, de 50 m antes da
//           linha de entrada até 50 m depois da linha de saída: a MELHOR (verde) e a FEITA (laranja, a volta escolhida
//           nos botões V.. da caixa) largam juntas no começo da janela e cada uma anda no PRÓPRIO relógio; o sólido de
//           cada uma cresce até onde ela chegou (largura = força de freada daquela leitura, sem alisar), e os marcos
//           PISOU · PICO · SOLTOU acendem quando a passagem chega a eles. Em cima, o relógio e a diferença da feita para
//           a melhor NO MESMO METRO (quanto ela está atrás ou à frente agora);
//   PAUSE = congela onde está (o botão volta a ser PLAY; outro PLAY continua dali);
//   fim   = quando as duas passam do fim da janela, a tela volta a ficar inteira e o botão volta a PLAY.
//   Trocar de curva, de volta FEITA ou para a vista «Tempo» da caixa volta à tela inteira; PLAY com a vista «Tempo»
//   escolhida volta para a «Forma» e toca.
// Como a TV refaz o HTML da aba quando o dado muda (a cada 500 ms, só se mudou), o botão tem HTML FIXO (o estado vai por
// classe, no quadro) e o desenho do play é uma camada própria por cima do palco, refeita a cada quadro — sobrevive à
// repintura sem piscar a tela.
// Cores da casa: verde #3FE08C = a melhor · laranja #FF8C42 = a feita · dourado = seleção. Sem emoji.
// ============================================================================

import { playDoTrecho, ondeNoSegundo, segundoNoMetroDa } from './cerebro/cerebro-curva-play.js';

const VERDE = '#3FE08C', LARANJA = '#FF8C42', OURO = '#D4AF37', T1 = '#F5F0E0', T2 = 'rgba(245,240,224,.62)', T3 = 'rgba(245,240,224,.38)';
const MONO = "'JetBrains Mono','SF Mono',Menlo,monospace";
const MEIA = 0.47;          // a mesma meia largura do sólido do palco: o tubo inteiro (94%) = o topo da escala
const FIM_SEGURA_S = 0.8;
const FINO = 0.012;         // força (G) abaixo da qual o sólido não tem corpo (a mesma régua do palco)   // depois que as duas chegam, o último quadro fica 0,8 s antes de a tela voltar inteira
const n = (v, casas) => Math.abs(v).toFixed(casas).replace('.', ',');
const sg = (v, casas) => (v < 0 ? '−' : '+') + n(v, casas);
const mt = (m) => (m < 0 ? '−' : '') + n(m, 0);
const esc = (t) => String(t == null ? '' : t).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

// ── estado do play (um só na tela) ──
const estado = { tocando: false, decorridoS: 0, inicioMs: null, chave: null };
let atual = null;            // { pagina, C, i } que a aba registrou na última pintura

/** o relógio do play agora (segundos desde o começo da janela) */
function agoraS(ms) { return estado.tocando && estado.inicioMs != null ? (ms - estado.inicioMs) / 1000 : estado.decorridoS; }
function parar() { estado.tocando = false; estado.decorridoS = 0; estado.inicioMs = null; }
export function playAtivo() { return estado.tocando || estado.decorridoS > 0; }
export function playTocando() { return estado.tocando; }

/** liga/pausa (o que o clique no botão faz) */
export function alternarPlay(ms = (typeof performance !== 'undefined' ? performance.now() : Date.now())) {
  if (estado.tocando) { estado.decorridoS = agoraS(ms); estado.tocando = false; estado.inicioMs = null; }
  else { estado.tocando = true; estado.inicioMs = ms - estado.decorridoS * 1000; }
  return estado.tocando;
}

const ICONE_PLAY = '<svg viewBox="0 0 12 12" width="12" height="12" aria-hidden="true" data-cp-ic="play"><path d="M3 1.6v8.8l7.2-4.4z" fill="currentColor" stroke="currentColor" stroke-width="1.2" stroke-linejoin="round"/></svg>';
const ICONE_PAUSE = '<svg viewBox="0 0 12 12" width="12" height="12" aria-hidden="true" data-cp-ic="pause"><path d="M3.6 1.8v8.4M8.4 1.8v8.4" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>';
const ESTILO = '<style data-cp="estilo">' +
  // o botão PLAY tem de saltar aos olhos (Flávio 11/11, na 1ª versão: «Não encontrei o play aqui na tela» — ele saía cinza,
  // com a cara de um nome de curva não escolhido, porque `.frx-trechos button` (all:unset) vencia o seletor de atributo).
  // Seletor com a classe da barra para vencer o estilo da casa; dourado cheio = a ação principal da tela
  ".frx-trechos button[data-cp-play]{display:inline-flex;align-items:center;gap:8px;padding:5px 16px 5px 13px;border-radius:999px;cursor:pointer;" +
    "font-size:13px;font-weight:700;letter-spacing:.16em;color:#14110A;background:linear-gradient(180deg,#E8C766," + OURO + ");border:1px solid " + OURO + ";" +
    "box-shadow:0 0 0 1px rgba(212,175,55,.25),0 0 18px rgba(212,175,55,.28)}" +
  ".frx-trechos button[data-cp-play]:hover{filter:brightness(1.08)}" +
  ".frx-trechos button[data-cp-play].cp-toca{color:#E8C766;background:rgba(212,175,55,.12);box-shadow:inset 0 0 0 1px " + OURO + "}" +
  "[data-cp-play] [data-cp-ic='pause'],[data-cp-play] .cp-rp{display:none}[data-cp-play].cp-toca [data-cp-ic='pause'],[data-cp-play].cp-toca .cp-rp{display:inline}" +
  "[data-cp-play].cp-toca [data-cp-ic='play'],[data-cp-play].cp-toca .cp-rl{display:none}" +
  ".cp-on [data-ci='ci-barra']{visibility:hidden}" +
  ".cp-palco{position:absolute;z-index:3;pointer-events:none;font-family:'Inter','Helvetica Neue',sans-serif;font-variant-numeric:tabular-nums;color:" + T1 + "}" +
  ".cp-palco canvas{position:absolute;left:0;top:0;width:100%;height:100%}" +
  ".cp-lado{position:absolute;top:0;bottom:0;display:flex;flex-direction:column;gap:2px;white-space:nowrap;overflow:hidden}" +
  ".cp-lado.e{align-items:flex-end;text-align:right}.cp-lado.d{align-items:flex-start;text-align:left}" +
  ".cp-quem{font-size:11.5px;font-weight:700;letter-spacing:.2em;color:var(--c)}.cp-quem b{font:600 12.5px " + MONO + ";letter-spacing:0;color:" + T1 + ";margin-left:8px}" +
  ".cp-kmh{font-size:clamp(30px,4.6cqw,52px);line-height:1.04;font-weight:700;letter-spacing:-.03em}.cp-kmh i,.cp-g i{font-style:normal;font-size:.4em;font-weight:500;letter-spacing:0;color:" + T2 + ";margin-left:.25em}" +
  ".cp-g{font-size:clamp(18px,2.5cqw,28px);line-height:1.1;font-weight:700;color:var(--c)}.cp-g.zero{color:" + T3 + "}" +
  ".cp-onde{font:500 12px " + MONO + ";color:" + T2 + ";margin-bottom:8px}" +
  ".cp-mk{font-size:12px;line-height:1.35;color:" + T2 + ";opacity:.16;transition:opacity .25s}.cp-mk.ja{opacity:1}.cp-mk small{font-size:10.5px;font-weight:700;letter-spacing:.2em;color:var(--c);margin:0 .5em}" +
  ".cp-mk b{font-weight:700;color:" + T1 + "}" +
  ".cp-relogio{position:absolute;left:0;right:0;top:-4px;text-align:center;font:700 15px " + MONO + ";color:" + T1 + ";text-shadow:0 1px 6px #000}" +
  ".cp-relogio em{display:block;font-style:normal;font-size:12.5px;font-weight:600}" +
  '</style>';

/**
 * O botão PLAY/PAUSE (HTML fixo: o estado vai por classe) e o registro da curva que ele toca.
 * @param {object} pagina  a MESMA página que gerou o pacote da Curva inteira
 * @param {object} C       o pacote da Curva inteira (curvaInteiraDoPacote) — null = sem botão
 * @param {number} iSel    a curva escolhida (índice em C.trechos)
 */
export function botaoPlay(pagina, C, iSel) {
  const t = C && C.trechos ? C.trechos[iSel] : null;
  atual = t && t.ok ? { pagina, C, i: iSel } : null;
  if (!atual) { parar(); return ''; }
  return ESTILO + '<div class="frx-trechos pix-modo" data-pix="play"><button type="button" data-cp-play aria-label="Play">' + ICONE_PLAY + ICONE_PAUSE +
    '<span class="cp-rl">PLAY</span><span class="cp-rp">PAUSE</span></button></div>';
}

if (typeof document !== 'undefined' && document.addEventListener) {
  document.addEventListener('click', (ev) => {
    const b = ev.target && ev.target.closest ? ev.target.closest('[data-cp-play]') : null;
    if (!b) return;
    ev.stopPropagation();
    // o play anda sobre o palco da FORMA: com a vista «Tempo» escolhida, o PLAY volta para a Forma (o botão dela) e toca
    const box = document.querySelector('[data-ci="freada"]');
    if (!estado.tocando && box && box.getAttribute('data-ci-vendo') === 'tempo') {
      const forma = box.querySelector('[data-ci-vista="forma"]'); if (forma) forma.click();
    }
    alternarPlay();
    quadro(performance.now());
  }, true);
}

// ── a camada do play, refeita a cada quadro ──
function lerPapeis(box, X) {
  const vm = Number(box.getAttribute('data-ci-melhor')), vfa = box.getAttribute('data-ci-feita-volta'), vf = vfa ? Number(vfa) : null;
  const melhor = X.passagens.find((p) => p.volta === vm) || X.passagens.find((p) => p.ref);
  const feita = vf == null ? null : X.passagens.find((p) => p.volta === vf && p !== melhor) || null;
  return { melhor, feita };
}

function montarCamada(box) {
  let c = box.querySelector(':scope > .cp-palco');
  if (c) return c;
  c = document.createElement('div');
  c.className = 'cp-palco';
  c.setAttribute('data-cp', 'palco');
  c.innerHTML = '<canvas></canvas><div class="cp-lado e" data-cp-lado="melhor"></div><div class="cp-lado d" data-cp-lado="feita"></div><div class="cp-relogio" data-cp="relogio"></div>';
  box.appendChild(c);
  return c;
}

function ladoHtml(quem, p, cor, aqui, s) {
  if (!p) return '';
  const mk = p.marcos, ja = (x) => (x && x.s != null && s >= x.s ? ' ja' : '');
  const linha = (x, rot, txt) => (x ? '<div class="cp-mk' + ja(x) + '" data-cp-mk="' + quem + '-' + rot.toLowerCase() + '"><small>' + rot + '</small>' + txt + '</div>' : '');
  return '<div class="cp-quem">' + (quem === 'melhor' ? 'MELHOR' : 'FEITA') + '<b>V' + p.volta + '</b></div>' +
    '<div class="cp-kmh" data-cp-kmh="' + quem + '">' + (aqui.kmh == null ? '—' : n(aqui.kmh, 0)) + '<i>km/h</i></div>' +
    '<div class="cp-g' + (aqui.f != null && aqui.f > 0.05 ? '' : ' zero') + '" data-cp-g="' + quem + '">' + (aqui.f == null ? '—' : n(Math.max(0, aqui.f), 2)) + '<i>G freio</i></div>' +
    '<div class="cp-onde" data-cp-m="' + quem + '">' + mt(aqui.m) + ' m</div>' +
    linha(mk.pisou, 'PISOU', '<b>' + (mk.pisou ? mt(mk.pisou.m) : '') + ' m</b>' + (mk.pisou && mk.pisou.kmh != null ? ' a ' + n(mk.pisou.kmh, 0) + ' km/h' : '')) +
    linha(mk.pico, 'PICO', mk.pico && mk.pico.f != null ? '<b>' + n(mk.pico.f, 2) + ' G</b> aos ' + mt(mk.pico.m) + ' m' : '') +
    linha(mk.soltou, 'SOLTOU', '<b>' + (mk.soltou ? mt(mk.soltou.m) : '') + ' m</b>' + (mk.soltou && mk.soltou.kmh != null ? ' a ' + n(mk.soltou.kmh, 0) + ' km/h' : '')) +
    linha(mk.minima, 'MÍNIMA', mk.minima && mk.minima.kmh != null ? '<b>' + n(mk.minima.kmh, 0) + ' km/h</b> aos ' + mt(mk.minima.m) + ' m' : '');
}

/** desenha o tubo, os dois sólidos até onde cada passagem chegou e os carros */
function desenhar(cv, geo, X, P, s) {
  const dpr = (typeof devicePixelRatio === 'number' && devicePixelRatio) || 1;
  const W = Math.max(1, Math.round(geo.w * dpr)), H = Math.max(1, Math.round(geo.h * dpr));
  if (cv.width !== W || cv.height !== H) { cv.width = W; cv.height = H; }
  const g = cv.getContext('2d'); if (!g) return;
  g.setTransform(dpr, 0, 0, dpr, 0, 0); g.clearRect(0, 0, geo.w, geo.h);
  const { x0, x1, y0, y1 } = geo, cx = (x0 + x1) / 2, larg = x1 - x0;
  const Y = (m) => y1 - (m - X.deM) / (X.ateM - X.deM) * (y1 - y0);
  const topo = Math.max(1, Math.ceil(((X.fMax == null ? 0.8 : X.fMax) + 0.05) * 5) / 5);
  const meia = (f) => MEIA * larg * Math.max(0, Math.min(topo, f == null ? 0 : f)) / topo;
  // o tubo
  g.fillStyle = 'rgba(245,240,224,.03)'; g.strokeStyle = 'rgba(245,240,224,.12)'; g.lineWidth = 1;
  g.beginPath(); g.roundRect ? g.roundRect(x0, y0 - 6, larg, y1 - y0 + 12, 10) : g.rect(x0, y0 - 6, larg, y1 - y0 + 12); g.fill(); g.stroke();
  for (let m = Math.ceil(X.deM / 10) * 10; m <= X.ateM + 1e-9; m += 10) {
    const y = Y(m), forte = m % 50 === 0, w = forte ? 14 : 7;
    g.strokeStyle = 'rgba(245,240,224,' + (forte ? '.28' : '.13') + ')';
    g.beginPath(); g.moveTo(x0, y); g.lineTo(x0 + w, y); g.moveTo(x1 - w, y); g.lineTo(x1, y); g.stroke();
  }
  // linhas de ENTRADA e SAÍDA da curva (as da pista única)
  g.font = '600 10px Inter, Helvetica Neue, sans-serif'; g.textAlign = 'center';
  for (const [m, rot] of [[X.entradaM, 'ENTRADA'], [X.saidaM, 'SAÍDA']]) {
    if (m < X.deM || m > X.ateM) continue;
    const y = Y(m);
    g.strokeStyle = 'rgba(245,240,224,.45)'; g.setLineDash([5, 4]);
    g.beginPath(); g.moveTo(x0 - 6, y); g.lineTo(x1 + 6, y); g.stroke(); g.setLineDash([]);
    g.fillStyle = T3; g.fillText(rot, cx, y + 13);
  }
  // o sólido de uma passagem: das leituras do começo até onde ela está agora (a última ponta interpolada)
  // só tem corpo onde a força passa de FINO (como o sólido do palco): cada trecho com força vira uma forma fechada, que
  // começa e acaba em ponta no vizinho — onde ele não freia não sobra risco no eixo
  const forma = (p, aqui) => {
    const pts = p.pts.slice(0, aqui.k + 1).concat([{ m: aqui.m, f: aqui.f }]);
    g.beginPath();
    let run = null;
    const fecha = () => {
      if (run && run.length > 1) {
        run.forEach((q, k) => { const x = cx - meia(q.f), y = Y(q.m); if (k) g.lineTo(x, y); else g.moveTo(x, y); });
        for (let k = run.length - 1; k >= 0; k--) g.lineTo(cx + meia(run[k].f), Y(run[k].m));
        g.closePath();
      }
      run = null;
    };
    for (let k = 0; k < pts.length; k++) {
      const q = pts[k];
      if (q.f != null && q.f > FINO) { if (!run) { run = []; if (k) run.push({ m: pts[k - 1].m, f: 0 }); } run.push(q); }
      else if (run) { run.push({ m: q.m, f: 0 }); fecha(); }
    }
    fecha();
  };
  const cheia = P.feita || P.melhor, cheiaCor = P.feita ? LARANJA : VERDE;
  const aquiC = ondeNoSegundo(cheia, s);
  forma(cheia, aquiC);
  const grad = g.createLinearGradient(x0, 0, x1, 0);
  grad.addColorStop(0, P.feita ? '#B4501A' : '#1B9656'); grad.addColorStop(0.35, cheiaCor); grad.addColorStop(1, P.feita ? '#4A1F08' : '#0A4629');
  g.fillStyle = grad; g.fill();
  if (P.feita) {
    const aquiM = ondeNoSegundo(P.melhor, s);
    forma(P.melhor, aquiM);
    g.fillStyle = 'rgba(63,224,140,.10)'; g.fill();
    g.strokeStyle = VERDE; g.lineWidth = 1.6; g.stroke();
  }
  // os carros: um risco de luz atravessando o tubo no metro onde cada passagem está
  const carro = (aqui, cor, lado) => {
    const y = Y(aqui.m);
    g.save(); g.shadowColor = cor; g.shadowBlur = 14; g.strokeStyle = cor; g.lineWidth = 3;
    g.beginPath(); g.moveTo(x0 + 2, y); g.lineTo(x1 - 2, y); g.stroke(); g.restore();
    g.fillStyle = cor; g.beginPath(); g.arc(lado < 0 ? x0 : x1, y, 5, 0, Math.PI * 2); g.fill();
  };
  if (P.feita) carro(ondeNoSegundo(P.melhor, s), VERDE, -1);
  carro(aquiC, cheiaCor, P.feita ? 1 : -1);
}

let ultimoLado = { melhor: '', feita: '', relogio: '' };
function quadro(ms) {
  const box = document.querySelector('[data-ci="freada"]');
  const botao = document.querySelector('[data-cp-play]');
  if (botao) { botao.classList.toggle('cp-toca', estado.tocando); botao.setAttribute('aria-label', estado.tocando ? 'Pause' : 'Play'); botao.setAttribute('aria-pressed', estado.tocando ? 'true' : 'false'); }
  const t = atual && atual.C && atual.C.trechos ? atual.C.trechos[atual.i] : null;
  const X = t ? playDoTrecho(atual.pagina, t) : null;
  const palco = box ? box.querySelector('[data-ci="ci-barra"]') : null;
  if (!box || !palco || !X || !X.ok) { if (box) desligarCamada(box); if (playAtivo()) parar(); return; }
  // trocou para a vista «Tempo» no meio do play: o palco da Forma some, então a tela volta inteira
  if (box.getAttribute('data-ci-vendo') === 'tempo') { desligarCamada(box); if (playAtivo()) parar(); return; }
  const P = lerPapeis(box, X);
  if (!P.melhor) { desligarCamada(box); parar(); return; }
  const chave = X.i + '|' + P.melhor.volta + '|' + (P.feita ? P.feita.volta : '');
  if (estado.chave !== chave) { if (estado.chave != null) parar(); estado.chave = chave; }
  if (!playAtivo()) { desligarCamada(box); return; }
  let s = agoraS(ms);
  const fimS = Math.max(P.melhor.duracaoS, P.feita ? P.feita.duracaoS : 0);
  if (s >= fimS + FIM_SEGURA_S) { parar(); desligarCamada(box); if (botao) botao.classList.remove('cp-toca'); return; }
  s = Math.min(s, fimS);
  box.classList.add('cp-on');
  const camada = montarCamada(box);
  // a camada cobre o palco; o tubo fica no mesmo lugar do tubo do palco
  const rb = box.getBoundingClientRect(), rp = palco.getBoundingClientRect();
  const tr = palco.querySelector('.cif-trilho .cif-area') || palco.querySelector('.cif-trilho') || palco;
  const rt = tr.getBoundingClientRect();
  Object.assign(camada.style, { left: (rp.left - rb.left) + 'px', top: (rp.top - rb.top) + 'px', width: rp.width + 'px', height: rp.height + 'px' });
  const geo = { w: rp.width, h: rp.height, x0: rt.left - rp.left, x1: rt.right - rp.left, y0: Math.max(14, rt.top - rp.top), y1: Math.min(rp.height - 4, rt.bottom - rp.top + 14) };
  desenhar(camada.querySelector('canvas'), geo, X, P, s);
  const vao = 18;
  const le = camada.querySelector('[data-cp-lado="melhor"]'), ld = camada.querySelector('[data-cp-lado="feita"]');
  Object.assign(le.style, { left: '0px', width: Math.max(0, geo.x0 - vao) + 'px', top: geo.y0 + 'px' });
  Object.assign(ld.style, { left: (geo.x1 + vao) + 'px', width: Math.max(0, geo.w - geo.x1 - vao) + 'px', top: geo.y0 + 'px' });
  le.style.setProperty('--c', VERDE); ld.style.setProperty('--c', LARANJA);
  const aM = ondeNoSegundo(P.melhor, s), aF = P.feita ? ondeNoSegundo(P.feita, s) : null;
  const hm = ladoHtml('melhor', P.melhor, VERDE, aM, s), hf = P.feita ? ladoHtml('feita', P.feita, LARANJA, aF, s) : '';
  if (hm !== ultimoLado.melhor || !le.innerHTML) { le.innerHTML = hm; ultimoLado.melhor = hm; }
  if (hf !== ultimoLado.feita || (hf && !ld.innerHTML)) { ld.innerHTML = hf; ultimoLado.feita = hf; }
  // o relógio e a diferença da feita para a melhor no MESMO metro (o segundo em que a melhor passou onde a feita está)
  let dif = '';
  if (aF) {
    const tM = aF.chegou ? P.melhor.duracaoS : segundoNoMetroDa(P.melhor, aF.m), sF = aF.chegou ? P.feita.duracaoS : s;
    if (tM != null) { const d = sF - tM; dif = '<em style="color:' + (d > 0.02 ? LARANJA : d < -0.02 ? VERDE : T2) + '" data-cp="diferenca">V' + P.feita.volta + ' ' + (Math.abs(d) <= 0.02 ? 'igual à melhor' : sg(d, 2) + ' s ' + (d > 0 ? 'atrás' : 'à frente')) + '</em>'; }
  }
  const rel = esc(n(s, 1)) + ' s' + dif;
  const rr = camada.querySelector('[data-cp="relogio"]');
  Object.assign(rr.style, { left: geo.x0 - 60 + 'px', right: 'auto', width: (geo.x1 - geo.x0 + 120) + 'px', top: Math.max(0, geo.y0 - 40) + 'px' });
  if (rel !== ultimoLado.relogio || !rr.innerHTML) { rr.innerHTML = rel; ultimoLado.relogio = rel; }
}
function desligarCamada(box) {
  box.classList.remove('cp-on');
  const c = box.querySelector(':scope > .cp-palco'); if (c) c.remove();
  ultimoLado = { melhor: '', feita: '', relogio: '' };
}

if (typeof requestAnimationFrame === 'function') {
  const laco = (ms) => { try { quadro(ms); } catch (e) { if (typeof console !== 'undefined') console.warn('[PLAY DA CURVA]', e); } requestAnimationFrame(laco); };
  requestAnimationFrame(laco);
}

export default { botaoPlay, alternarPlay, playAtivo, playTocando };
