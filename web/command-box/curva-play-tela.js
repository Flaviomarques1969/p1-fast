// ============================================================================
// curva-play-tela.js — SÓ DESENHO do PLAY da aba Ponto ideal (TV do navegador), 11/11/2026.
// A conta mora em cerebro/cerebro-curva-play.js (playDoTrecho, ondeNoSegundo); aqui nenhuma conta de pista: só relógio,
// escala de desenho e texto.
//
// Pedido do Flávio (11/11 ~11h27): um botão só, PLAY ↔ PAUSE, velocidade real (sem acelerar nem desacelerar).
//   PARADO (abre assim) = a tela inteira, «full», como sempre foi;
//   PLAY  = o PRÓPRIO sólido 3D do «Formato da freada» (o mesmo palco, mesma qualidade e mesmo tamanho — 11/11 12h15 ele
//           reprovou o desenho chapado próprio: «mantém a qualidade, o tamanho do elemento anterior») vai NASCENDO de baixo
//           para cima no relógio real do GPS, de 50 m antes da linha de entrada até 50 m depois da linha de saída: a MELHOR
//           (casca verde) e a FEITA (sólido laranja, a volta escolhida nos botões V.. da caixa) largam juntas no começo da
//           janela e cada uma anda no PRÓPRIO relógio; cada carro é um anel de luz em volta do tubo na altura onde ele está,
//           com uma pílula logo acima (km/h e G de freio daquela leitura — a melhor na metade esquerda, a feita na direita);
//           os marcos PISOU · PICO · SOLTOU de cada uma aparecem quando ela chega a eles. No lugar da escala, o relógio e a
//           diferença da feita para a melhor NO MESMO METRO (quanto ela está atrás ou à frente agora);
//   PAUSE = congela onde está (o botão volta a ser PLAY; outro PLAY continua dali);
//   fim   = quando as duas passam do fim da janela, segura 0,8 s e RECOMEÇA do início, tocando, até ele apertar PAUSE
//           (ordem 11/11 12h2x: «deu play continua até apertar de novo o pause»).
//   Trocar de curva, de volta FEITA ou para a vista «Tempo» da caixa volta à tela inteira; PLAY com a vista «Tempo»
//   escolhida volta para a «Forma» e toca.
// Como a TV refaz o HTML da aba quando o dado muda (a cada 500 ms, só se mudou), o botão tem HTML FIXO (o estado vai por
// classe, no quadro) e o play não tem HTML próprio: a cada quadro ele RECORTA o palco que estiver na tela (embrulha o
// sólido num recorte que sobe com o carro) — se a TV repintou, o quadro seguinte embrulha o palco novo, sem piscar.
// Cores da casa: verde #3FE08C = a melhor · laranja #FF8C42 = a feita · dourado = seleção. Sem emoji.
// ============================================================================

import { playDoTrecho, ondeNoSegundo, segundoNoMetroDa } from './cerebro/cerebro-curva-play.js';

const VERDE = '#3FE08C', LARANJA = '#FF8C42', OURO = '#D4AF37', T1 = '#F5F0E0', T2 = 'rgba(245,240,224,.62)', T3 = 'rgba(245,240,224,.38)';
const MONO = "'JetBrains Mono','SF Mono',Menlo,monospace";
const FIM_SEGURA_S = 0.8;   // depois que as duas chegam, o último quadro fica 0,8 s antes de o play recomeçar do início
const n = (v, casas) => Math.abs(v).toFixed(casas).replace('.', ',');
const sg = (v, casas) => (v < 0 ? '−' : '+') + n(v, casas);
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
  // marco que a passagem ainda não alcançou: some (acende quando ela chega)
  ".cp-esc{opacity:0!important}.cp-on [data-ci='ci-barra'] [data-ci-marco],.cp-on [data-ci='ci-barra'] .cif-fio,.cp-on [data-ci='ci-barra'] .cif-anel,.cp-on [data-ci='ci-barra'] .cif-pt,.cp-on [data-ci='ci-barra'] [data-ci-risco]{transition:opacity .3s}" +
  // o carro: anel de luz em volta do tubo (a mesma elipse da boca do tubo) na altura onde ele está
  ".cp-carro{position:absolute;left:50%;width:106%;aspect-ratio:100/17;transform:translate(-50%,-50%);border-radius:50%;border:2px solid var(--c);pointer-events:none;z-index:4;" +
    "box-shadow:0 0 16px var(--c),inset 0 0 12px color-mix(in srgb,var(--c) 55%,transparent)}" +
  // a pílula do carro: DENTRO do tubo, logo acima do anel (acima ainda está vazio) — melhor à esquerda, feita à direita
  ".cp-pil{position:absolute;width:44%;transform:translateY(calc(-100% - 12px));z-index:5;pointer-events:none;text-align:center;white-space:nowrap;" +
    "padding:4px 0 5px;border-radius:9px;background:rgba(8,8,10,.80);border:1px solid var(--c);box-shadow:0 0 10px color-mix(in srgb,var(--c) 40%,transparent);" +
    "font:700 clamp(13px,1.5cqw,16px) " + MONO + ";line-height:1.15;color:" + T1 + "}" +
  ".cp-pil.e{left:4%}.cp-pil.d{right:4%}.cp-pil.so{left:28%}" +
  ".cp-pil i{font-style:normal;font-size:.68em;font-weight:500;color:" + T2 + ";margin-left:.3em}.cp-pil span{display:block;font-size:.82em;color:var(--c)}.cp-pil span.zero{color:" + T3 + "}" +
  // o relógio no lugar da escala (a escala volta quando o play desliga)
  ".cp-on [data-ci='barra-escala']{position:relative}.cp-on [data-ci='barra-escala']>:not(.cp-rel){visibility:hidden}" +
  ".cp-rel{position:absolute;left:50%;bottom:0;transform:translateX(-50%);text-align:center;white-space:nowrap;font:700 16px " + MONO + ";line-height:1.2;color:" + T1 + "}" +
  ".cp-rel em{display:block;font-style:normal;font-size:12.5px;font-weight:600}" +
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

// ── o play no PRÓPRIO palco, refeito a cada quadro ──
const SVGNS = 'http://www.w3.org/2000/svg';

function lerPapeis(box, X) {
  const vm = Number(box.getAttribute('data-ci-melhor')), vfa = box.getAttribute('data-ci-feita-volta'), vf = vfa ? Number(vfa) : null;
  const melhor = X.passagens.find((p) => p.volta === vm) || X.passagens.find((p) => p.ref);
  const feita = vf == null ? null : X.passagens.find((p) => p.volta === vf && p !== melhor) || null;
  return { melhor, feita };
}

/** a escala vertical do palco (metros embaixo e em cima), lida do próprio palco — a mesma do desenho dele */
function escalaDoPalco(palco) {
  const j = String(palco.getAttribute('data-ci-janela') || '').split(' ').map(Number);
  if (j.length !== 2 || !j.every(Number.isFinite) || !(j[1] > j[0])) return null;
  return (m) => 1 - (m - j[0]) / (j[1] - j[0]);
}

/**
 * Embrulha `pecas` (filhos de um svg do palco) num grupo recortado por um retângulo que revela de baixo até a altura do
 * carro. Uma vez por palco: se a TV repintou a aba, o palco é outro e o embrulho é refeito. Devolve o retângulo.
 */
function recorte(svg, id, pecas) {
  const ja = svg.querySelector('clipPath[id="' + id + '"] rect');
  if (ja) return ja;
  if (!pecas.length) return null;
  let defs = svg.querySelector(':scope > defs');
  if (!defs) { defs = document.createElementNS(SVGNS, 'defs'); svg.insertBefore(defs, svg.firstChild); }
  const cp = document.createElementNS(SVGNS, 'clipPath');
  cp.setAttribute('id', id); cp.setAttribute('clipPathUnits', 'userSpaceOnUse');
  const r = document.createElementNS(SVGNS, 'rect');
  r.setAttribute('x', '-100'); r.setAttribute('width', '1200'); r.setAttribute('y', '-100'); r.setAttribute('height', '1300');
  cp.appendChild(r); defs.appendChild(cp);
  const g = document.createElementNS(SVGNS, 'g');
  g.setAttribute('clip-path', 'url(#' + id + ')'); g.setAttribute('data-cp-corte', id);
  svg.insertBefore(g, pecas[0]);
  for (const el of pecas) g.appendChild(el);
  return r;
}
/** o retângulo revela do chão até a altura y (fração do palco, 0 = topo) */
function revelar(r, y) {
  if (!r) return;
  const topo = Math.max(-100, Math.min(1100, y * 1000));
  r.setAttribute('y', topo.toFixed(1)); r.setAttribute('height', (1200 - topo).toFixed(1));
}

/** as peças do sólido no svg do palco: a CHEIA (pele, luz, arcos, contorno) e a casca da MELHOR (só quando há feita) */
function pecasDoSolido(svg) {
  const filhos = Array.from(svg.children).filter((el) => el.tagName.toLowerCase() !== 'defs');
  const iIni = filhos.findIndex((el) => el.hasAttribute('data-ci-linha'));
  if (iIni < 0) return null;
  let iFim = filhos.findIndex((el, k) => k > iIni && el.hasAttribute('data-ci-risco'));
  if (iFim < 0) iFim = filhos.length;
  const iVulto = filhos.findIndex((el) => el.getAttribute('data-ci-vulto') === 'melhor');
  const fimCheia = iVulto > iIni ? iVulto : iFim;
  return { cheia: filhos.slice(iIni, fimCheia), melhor: iVulto > iIni ? filhos.slice(iVulto, iFim) : [] };
}

/** cada marco do palco (PISOU · PICO · SOLTOU de cada passagem) com TODAS as peças dele: número, fios, risco, anel e ponto */
function pecasDosMarcos(palco) {
  const por = new Map();
  const pega = (k) => { if (!por.has(k)) por.set(k, []); return por.get(k); };
  for (const el of palco.querySelectorAll('[data-ci-marco]')) {
    const lista = pega(el.getAttribute('data-ci-marco'));
    lista.push(el);
    for (let a = el.previousElementSibling; a && a.classList.contains('cif-fio'); a = a.previousElementSibling) lista.push(a);
  }
  for (const at of ['data-ci-anel', 'data-ci-ponto', 'data-ci-risco']) for (const el of palco.querySelectorAll('[' + at + ']')) pega(el.getAttribute(at)).push(el);
  // a metade de trás dos anéis não leva nome: vem na MESMA ordem da metade da frente
  const frente = Array.from(palco.querySelectorAll('.cif-anel.f')), tras = Array.from(palco.querySelectorAll('.cif-anel.t'));
  tras.forEach((el, k) => { const f = frente[k]; if (f && f.hasAttribute('data-ci-anel')) pega(f.getAttribute('data-ci-anel')).push(el); });
  return por;
}

function pilula(aqui) {
  const g = aqui.f == null ? null : Math.max(0, aqui.f);
  return (aqui.kmh == null ? '—' : n(aqui.kmh, 0)) + '<i>km/h</i><span' + (g != null && g > 0.05 ? '' : ' class="zero"') + '>' + (g == null ? '—' : n(g, 2)) + ' G</span>';
}

/** o anel de luz do carro e a pílula dele, na área do tubo (top = a mesma fração que o palco usa) */
function carro(area, quem, cor, y, lado, html) {
  let anel = area.querySelector(':scope > [data-cp-carro="' + quem + '"]'), pil = area.querySelector(':scope > [data-cp-pilula="' + quem + '"]');
  if (!anel) {
    anel = document.createElement('i'); anel.className = 'cp-carro'; anel.setAttribute('data-cp-carro', quem); area.appendChild(anel);
    pil = document.createElement('div'); pil.setAttribute('data-cp-pilula', quem); area.appendChild(pil);
  }
  pil.className = 'cp-pil ' + lado;
  const fora = !(y >= -0.01 && y <= 1.01);
  anel.style.cssText = '--c:' + cor + ';top:' + (y * 100).toFixed(2) + '%' + (fora ? ';display:none' : '');
  pil.style.cssText = '--c:' + cor + ';top:' + (y * 100).toFixed(2) + '%' + (fora ? ';display:none' : '');
  if (pil.innerHTML !== html) pil.innerHTML = html;
}

/**
 * o relógio do play no segundo `ms`: anda no relógio real; quando as duas já chegaram e passou a folga de 0,8 s,
 * RECOMEÇA do zero tocando (só o PAUSE para). Devolve o segundo a desenhar (nunca passa do fim).
 */
export function segundoDoPlay(ms, fimS) {
  if (estado.tocando && agoraS(ms) >= fimS + FIM_SEGURA_S) estado.inicioMs = ms;
  return Math.max(0, Math.min(agoraS(ms), fimS));
}

function quadro(ms) {
  const box = document.querySelector('[data-ci="freada"]');
  const botao = document.querySelector('[data-cp-play]');
  if (botao) { botao.classList.toggle('cp-toca', estado.tocando); botao.setAttribute('aria-label', estado.tocando ? 'Pause' : 'Play'); botao.setAttribute('aria-pressed', estado.tocando ? 'true' : 'false'); }
  const t = atual && atual.C && atual.C.trechos ? atual.C.trechos[atual.i] : null;
  const X = t ? playDoTrecho(atual.pagina, t) : null;
  const palco = box ? box.querySelector('[data-ci="ci-barra"]') : null;
  if (!box || !palco || !X || !X.ok) { if (box) desligar(box); if (playAtivo()) parar(); return; }
  // trocou para a vista «Tempo» no meio do play: o palco da Forma some, então a tela volta inteira
  if (box.getAttribute('data-ci-vendo') === 'tempo') { desligar(box); if (playAtivo()) parar(); return; }
  const P = lerPapeis(box, X);
  if (!P.melhor) { desligar(box); parar(); return; }
  const chave = X.i + '|' + P.melhor.volta + '|' + (P.feita ? P.feita.volta : '');
  if (estado.chave !== chave) { if (estado.chave != null) parar(); estado.chave = chave; }
  if (!playAtivo()) { desligar(box); return; }
  const Y = escalaDoPalco(palco);
  const svg = palco.querySelector('svg[data-pix="ci-barra"]'), brilho = palco.querySelector('svg.cif-brilho');
  const area = palco.querySelector('.cif-trilho .cif-area');
  // já embrulhado num quadro anterior (o mesmo palco): as peças estão dentro dos recortes, que só mudam de altura
  const pecas = !svg ? null : svg.querySelector('[data-cp-corte]') ? { cheia: [], melhor: [] } : pecasDoSolido(svg);
  if (!Y || !pecas || !area) { desligar(box); return; }
  const fimS = Math.max(P.melhor.duracaoS, P.feita ? P.feita.duracaoS : 0);
  const s = segundoDoPlay(ms, fimS);
  box.classList.add('cp-on');
  const aM = ondeNoSegundo(P.melhor, s), aF = P.feita ? ondeNoSegundo(P.feita, s) : null;
  const aC = aF || aM;
  // o sólido nasce de baixo até onde cada passagem chegou (chegou ao fim = inteiro)
  const yDe = (a) => (a.chegou ? -0.1 : Y(a.m));
  revelar(recorte(svg, 'cp-corte-cheia', pecas.cheia), yDe(aC));
  revelar(recorte(svg, 'cp-corte-melhor', pecas.melhor), yDe(aM));   // sem feita não há casca: recorte nulo, nada a fazer
  if (brilho) revelar(recorte(brilho, 'cp-corte-brilho', Array.from(brilho.children).filter((el) => el.tagName.toLowerCase() !== 'defs')), yDe(aC));
  // os marcos acendem quando a passagem deles chega ao metro do marco
  for (const [k, els] of pecasDosMarcos(palco)) {
    const [quem, qual] = k.split('-'), p = quem === 'melhor' ? P.melhor : quem === 'feita' ? P.feita : null, a = quem === 'melhor' ? aM : aF;
    const mk = p && p.marcos ? p.marcos[qual] : null;
    const chegou = !mk || !a || a.chegou || a.m >= mk.m - 1e-6;
    for (const el of els) el.classList.toggle('cp-esc', !chegou);
  }
  // os carros: anel de luz + pílula (km/h e G daquela leitura)
  carro(area, 'melhor', VERDE, Y(aM.m), P.feita ? 'e' : 'so', pilula(aM));
  if (aF) carro(area, 'feita', LARANJA, Y(aF.m), 'd', pilula(aF));
  else for (const el of area.querySelectorAll(':scope > [data-cp-carro="feita"],:scope > [data-cp-pilula="feita"]')) el.remove();
  // o relógio e a diferença da feita para a melhor no MESMO metro (o segundo em que a melhor passou onde a feita está)
  let dif = '';
  if (aF) {
    const tM = aF.chegou ? P.melhor.duracaoS : segundoNoMetroDa(P.melhor, aF.m), sF = aF.chegou ? P.feita.duracaoS : s;
    if (tM != null) { const d = sF - tM; dif = '<em style="color:' + (d > 0.02 ? LARANJA : d < -0.02 ? VERDE : T2) + '" data-cp="diferenca">V' + P.feita.volta + ' ' + (Math.abs(d) <= 0.02 ? 'igual à melhor' : sg(d, 2) + ' s ' + (d > 0 ? 'atrás' : 'à frente')) + '</em>'; }
  }
  const esc0 = box.querySelector('[data-ci="barra-escala"]');
  if (esc0) {
    let rr = esc0.querySelector(':scope > .cp-rel');
    if (!rr) { rr = document.createElement('div'); rr.className = 'cp-rel'; rr.setAttribute('data-cp', 'relogio'); esc0.appendChild(rr); }
    const rel = esc(n(s, 1)) + ' s' + dif;
    if (rr.innerHTML !== rel) rr.innerHTML = rel;
  }
}

/** a tela inteira de volta: o recorte abre todo, os marcos voltam, carros e relógio saem */
function desligar(box) {
  if (!box.classList.contains('cp-on')) return;
  box.classList.remove('cp-on');
  for (const r of box.querySelectorAll('clipPath[id^="cp-corte-"] rect')) revelar(r, -0.1);
  for (const el of box.querySelectorAll('.cp-esc')) el.classList.remove('cp-esc');
  for (const el of box.querySelectorAll('[data-cp-carro],[data-cp-pilula],.cp-rel')) el.remove();
}

if (typeof requestAnimationFrame === 'function') {
  const laco = (ms) => { try { quadro(ms); } catch (e) { if (typeof console !== 'undefined') console.warn('[PLAY DA CURVA]', e); } requestAnimationFrame(laco); };
  requestAnimationFrame(laco);
}

export default { botaoPlay, alternarPlay, playAtivo, playTocando };
