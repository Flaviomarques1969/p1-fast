// ============================================================================
// curva-play-tela.js — SÓ DESENHO do PLAY da aba Ponto ideal (TV do navegador), 11/11/2026.
// A conta mora em cerebro/cerebro-curva-play.js (playDoTrecho, ondeNoSegundo); aqui nenhuma conta de pista: só relógio,
// escala de desenho e texto.
//
// Pedido do Flávio (11/11 ~11h27): um botão só, PLAY ↔ PAUSE, velocidade real (sem acelerar nem desacelerar).
//   PARADO (abre assim) = a tela inteira, «full», como sempre foi;
//   PLAY  = a IMAGEM DO PALCO NÃO MUDA NADA (11/11 13h, Flávio: «mantenha exatamente a mesma imagem que você criou para
//           mim, não pode ter mudança, está lá em 3D» — o sólido inteiro, os textos dos marcos, a escala, tudo como
//           parado; tamanho e letra idênticos). Por cima dela só passam os CARROS: um anel de luz em volta do tubo na
//           altura onde cada passagem está, no relógio real do GPS, de 50 m antes da linha de entrada até 50 m depois da
//           linha de saída (a MELHOR verde e a FEITA laranja — a volta escolhida nos botões V.. da caixa — largam juntas
//           e cada uma anda no PRÓPRIO relógio). Colada no tubo, na altura de cada anel, a FORÇA DE FREADA daquele
//           instante em G (11/11 ~13h: «o anel verde [...] do lado esquerdo, perto do tubo, qual é a força [...] de
//           frenagem, traduzindo isso na força G [...] do lado direito [...] da passagem atual [...] o número vai subindo
//           junto com o anel [...] décimo de segundo») — a melhor à esquerda, a feita à direita, o número troca a cada
//           décimo de segundo (forcaNoDecimo); quando o carro tiver a pressão do freio, ela entra no lugar do G.
//           Os números do instante (relógio, km/h e G de freio de cada uma e a
//           diferença da feita para a melhor NO MESMO METRO) ficam FORA da imagem, na faixa LIVRE ACIMA DO TÍTULO da aba,
//           começando na beirada do título (11/11 13h4x: ao lado do botão eles passavam da borda da TV de 1920 — a feita
//           cortada, a diferença sumida — e caíam por cima de «DIA … · sem carro na pista»; o app da Apple TV já os põe
//           na linha de cima do título);
//   PAUSE = congela onde está (o botão volta a ser PLAY; outro PLAY continua dali);
//   fim   = quando as duas passam do fim da janela, segura 0,8 s e RECOMEÇA do início, tocando, até ele apertar PAUSE
//           (ordem 11/11 12h2x: «deu play continua até apertar de novo o pause»).
//   Trocar de curva, de volta FEITA ou para a vista «Tempo» da caixa volta à tela inteira; PLAY com a vista «Tempo»
//   escolhida volta para a «Forma» e toca.
// Como a TV refaz o HTML da aba quando o dado muda (a cada 500 ms, só se mudou), o botão tem HTML FIXO (o estado vai por
// classe, no quadro) e o play não tem HTML próprio: a cada quadro ele só põe/move os anéis dos carros no tubo do palco que
// estiver na tela e escreve os números na barra — se a TV repintou, o quadro seguinte põe de novo, sem piscar.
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
  // o carro: anel de luz em volta do tubo (a mesma elipse da boca do tubo) na altura onde ele está — a única coisa que passa
  // por cima da imagem
  ".cp-carro{position:absolute;left:50%;width:106%;aspect-ratio:100/17;transform:translate(-50%,-50%);border-radius:50%;border:2px solid var(--c);pointer-events:none;z-index:4;" +
    "box-shadow:0 0 16px var(--c),inset 0 0 12px color-mix(in srgb,var(--c) 55%,transparent)}" +
  // a força ao vivo, colada no tubo na altura do anel (fora do tubo: o anel é 106% dele, o número começa logo depois)
  ".cp-forca{position:absolute;transform:translateY(-50%);white-space:nowrap;pointer-events:none;z-index:5;font:700 clamp(22px,min(3cqw,7cqh),32px) 'Inter','Helvetica Neue',sans-serif;" +
    "letter-spacing:-.025em;line-height:1;color:var(--c);text-shadow:0 0 14px rgba(0,0,0,.95),0 0 4px rgba(0,0,0,.9)}" +
  ".cp-forca.e{right:calc(103% + 10px)}.cp-forca.d{left:calc(103% + 10px)}.cp-forca i{font-style:normal;font-size:.5em;font-weight:500;letter-spacing:0;color:" + T2 + ";margin-left:.22em}" +
  // os números do instante, na barra, ao lado do botão (fora da imagem); largura fixa por número = nada pula
  // FLUTUAM (absolutos) ao lado do botão: não ocupam lugar na barra — se ocupassem, a barra quebrava linha e empurrava a
  // tela inteira 33 px para baixo (a prova pixel a pixel pegou, 11/11)
  // âncora = a LINHA do título (o pai do botão), não o botão: os números ficam na faixa livre acima dela, a partir da
  // beirada esquerda do título (ao lado do botão passavam da borda da TV e cobriam o «sem carro na pista», 11/11)
  ":has(> [data-pix='play']){position:relative}" +
  "[data-cp='numeros']{position:absolute;left:0;bottom:100%;margin-bottom:3px;line-height:1;display:inline-flex;align-items:baseline;gap:12px;white-space:nowrap;pointer-events:none;font-variant-numeric:tabular-nums;font-size:13px;color:" + T2 + "}" +
  "[data-cp='numeros'] b{font:700 15px " + MONO + ";color:" + T1 + ";display:inline-block;min-width:3.4em;text-align:right}" +
  "[data-cp='numeros'] .q{font-size:11px;font-weight:700;letter-spacing:.18em;color:var(--c)}[data-cp='numeros'] .q::before{content:'';display:inline-block;width:7px;height:7px;border-radius:50%;background:var(--c);margin-right:6px;vertical-align:1px}" +
  "[data-cp='numeros'] .v{font:600 13px " + MONO + ";color:" + T1 + ";display:inline-block;min-width:2.3em;text-align:right}[data-cp='numeros'] .g{min-width:2.9em}" +
  "[data-cp='numeros'] .d{font:600 13px " + MONO + ";display:inline-block;min-width:10.5em}" +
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

// ── o play: a imagem do palco intacta; só os anéis dos carros por cima e os números na barra ──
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
 * a força de freada (G) que o número ao lado do anel mostra no segundo `s`: a do começo do DÉCIMO de segundo em que o
 * play está (o número troca a cada 0,1 s, ordem dele); null sem G zerado. Só lê a passagem pronta (ondeNoSegundo).
 */
export function forcaNoDecimo(passagem, s) {
  const a = ondeNoSegundo(passagem, Math.floor(s * 10 + 1e-9) / 10);
  return a.f == null ? null : Math.max(0, a.f);
}

/** o anel de luz do carro e a força ao lado dele, na área do tubo (top = a mesma fração que o palco usa para os marcos) */
function carro(area, quem, cor, y, lado, g) {
  let anel = area.querySelector(':scope > [data-cp-carro="' + quem + '"]'), num = area.querySelector(':scope > [data-cp-forca="' + quem + '"]');
  if (!anel) { anel = document.createElement('i'); anel.className = 'cp-carro'; anel.setAttribute('data-cp-carro', quem); area.appendChild(anel); }
  if (!num) { num = document.createElement('b'); num.setAttribute('data-cp-forca', quem); area.appendChild(num); }
  const fora = !(y >= -0.01 && y <= 1.01);
  const css = '--c:' + cor + ';top:' + (y * 100).toFixed(2) + '%' + (fora ? ';display:none' : '');
  if (anel.style.cssText !== css) anel.style.cssText = css;
  if (num.style.cssText !== css) num.style.cssText = css;
  if (num.className !== 'cp-forca ' + lado) num.className = 'cp-forca ' + lado;
  const h = (g == null ? '—' : n(g, 2)) + '<i>G</i>';
  if (num.innerHTML !== h) num.innerHTML = h;
}

/** os números de uma passagem no instante: km/h e G de freio daquela leitura */
function numerosDe(quem, rot, cor, p, a) {
  const g = a.f == null ? null : Math.max(0, a.f);
  return '<span class="q" style="--c:' + cor + '">' + rot + ' V' + p.volta + '</span>' +
    '<span class="v" data-cp-kmh="' + quem + '">' + (a.kmh == null ? '—' : n(a.kmh, 0)) + '</span> km/h' +
    '<span class="v g" data-cp-g="' + quem + '"' + (g != null && g > 0.05 ? '' : ' style="color:' + T3 + '"') + '>' + (g == null ? '—' : n(g, 2)) + '</span> G';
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
  if (!box || !palco || !X || !X.ok) { desligar(); if (playAtivo()) parar(); return; }
  // trocou para a vista «Tempo» no meio do play: o palco da Forma some, então a tela volta inteira
  if (box.getAttribute('data-ci-vendo') === 'tempo') { desligar(); if (playAtivo()) parar(); return; }
  const P = lerPapeis(box, X);
  if (!P.melhor) { desligar(); parar(); return; }
  const chave = X.i + '|' + P.melhor.volta + '|' + (P.feita ? P.feita.volta : '');
  if (estado.chave !== chave) { if (estado.chave != null) parar(); estado.chave = chave; }
  if (!playAtivo()) { desligar(); return; }
  const Y = escalaDoPalco(palco), area = palco.querySelector('.cif-trilho .cif-area');
  if (!Y || !area) { desligar(); return; }
  const fimS = Math.max(P.melhor.duracaoS, P.feita ? P.feita.duracaoS : 0);
  const s = segundoDoPlay(ms, fimS);
  const aM = ondeNoSegundo(P.melhor, s), aF = P.feita ? ondeNoSegundo(P.feita, s) : null;
  // os carros: anel de luz em volta do tubo, na altura de cada um (chegou ao fim da janela = some)
  carro(area, 'melhor', VERDE, aM.chegou ? 2 : Y(aM.m), 'e', forcaNoDecimo(P.melhor, s));
  if (aF) carro(area, 'feita', LARANJA, aF.chegou ? 2 : Y(aF.m), 'd', forcaNoDecimo(P.feita, s));
  else for (const el of area.querySelectorAll(':scope > [data-cp-carro="feita"],:scope > [data-cp-forca="feita"]')) el.remove();
  // os números do instante, na barra ao lado do botão (fora da imagem)
  let dif = '';
  if (aF) {
    const tM = aF.chegou ? P.melhor.duracaoS : segundoNoMetroDa(P.melhor, aF.m), sF = aF.chegou ? P.feita.duracaoS : s;
    if (tM != null) { const d = sF - tM; dif = '<span class="d" style="color:' + (d > 0.02 ? LARANJA : d < -0.02 ? VERDE : T2) + '" data-cp="diferenca">V' + P.feita.volta + ' ' + (Math.abs(d) <= 0.02 ? 'igual à melhor' : sg(d, 2) + ' s ' + (d > 0 ? 'atrás' : 'à frente')) + '</span>'; }
  }
  const barra = botao ? botao.parentElement : null;
  if (barra) {
    let nu = barra.querySelector(':scope > [data-cp="numeros"]');
    if (!nu) { nu = document.createElement('span'); nu.setAttribute('data-cp', 'numeros'); barra.appendChild(nu); }
    const h = '<b data-cp="relogio">' + esc(n(s, 1)) + ' s</b>' + numerosDe('melhor', 'MELHOR', VERDE, P.melhor, aM) + (aF ? numerosDe('feita', 'FEITA', LARANJA, P.feita, aF) : '') + dif;
    if (nu.innerHTML !== h) nu.innerHTML = h;
  }
}

/** parado: tira os anéis e os números (a imagem nunca foi tocada) */
function desligar() {
  if (typeof document === 'undefined') return;
  for (const el of document.querySelectorAll('[data-cp-carro],[data-cp-forca],[data-cp="numeros"]')) el.remove();
}

if (typeof requestAnimationFrame === 'function') {
  const laco = (ms) => { try { quadro(ms); } catch (e) { if (typeof console !== 'undefined') console.warn('[PLAY DA CURVA]', e); } requestAnimationFrame(laco); };
  requestAnimationFrame(laco);
}

export default { botaoPlay, alternarPlay, playAtivo, playTocando };
