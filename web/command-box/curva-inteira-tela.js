// ============================================================================
// curva-inteira-tela.js — SÓ DESENHO do componente «Curva inteira» da aba Ponto ideal (TV do navegador), 10/11/2026.
// A conta mora em cerebro/cerebro-curva-inteira.js (analisarCurvaInteira); aqui nenhuma conta de pista: só escala de
// gráfico e texto. Devolve o HTML que ocupa o lugar da grade da aba (mesmas classes .pix-* da casa).
//   htmlCurvaInteira(C, iSel, ctx)   ctx = { mapa: { d, transform, vb, aplicar(x, y) → [gx, gy] } | null, feita?: volta }
//
// ARRANJO (Flávio 10/11 15h1x: «não deveríamos ver bem grande o formato da frenagem realizada em gráfico (pressão -
// força) aplicadas e o ideal para aquela curva?»):
//   ESQUERDA (a coluna larga) = FORMATO DA FREADA da curva escolhida, grande: força de freada (G do RaceBox, para cima =
//     mais freio) × metros da linha de entrada — a MELHOR (a passagem dele de menor custo, verde) e a FEITA (laranja, a
//     comparada mais recente; os botões trocam), com pisou · pico · soltou de cada uma; a velocidade no MESMO eixo por
//     baixo; e a tabela melhor × feita × diferença (e o teórico, quando o Ponto ideal o traz).
//   NOME (Flávio 10/11 15h48, na janela do Ponto ideal: «ponto ideal é um ponto teórico», não «o melhor ponto já passado
//     pelo piloto»): a linha verde é uma passagem REAL dele e por isso se chama MELHOR — nunca «ideal». De onde sai o
//     ideal teórico é decisão dele (painel da janela do Ponto ideal). Enquanto ele não define, a linha TEÓRICO e os
//     losangos dourados ficam DESLIGADOS (o campo `teorico` de hoje é «o melhor de cada pedaço real», que ele disse não
//     ser o ponto teórico): só aparecem com ctx.teorico = true. A conta segue repassando o campo, sem mudança.
//   DIREITA = o que já existia, menor: soma da volta + onde focar + mapa das pernas; embaixo o tempo perdido acumulado
//     e o cartão do pedaço que mais custa.
// Os gráficos ENCHEM a caixa em qualquer proporção de tela (TV 16:9, janela larga): linhas num SVG esticado (traço que
// não engrossa), textos e marcos em HTML por cima, posicionados em %.
// Cores da casa: verde #3FE08C = a passagem de menor custo (a melhor dele); laranja #FF8C42 = as passagens comparadas e o
// tempo perdido; dourado = seleção e o teórico do Ponto ideal. Sem emoji, sem vermelho.
// ============================================================================

const VERDE = '#3FE08C', LARANJA = '#FF8C42', OURO = '#D4AF37', T1 = '#F5F0E0', T2 = 'rgba(245,240,224,.62)', T3 = 'rgba(245,240,224,.38)', FUNDO = '#02030A';
const MONO = "'JetBrains Mono','SF Mono',Menlo,monospace";
const FUNDO_PERNA = { freada: 'rgba(245,240,224,.045)', meio: 'rgba(212,175,55,.075)', saida: 'rgba(56,188,255,.06)' };
const ROTULO = { freada: 'FREADA', meio: 'MEIO', saida: 'SAÍDA + RETA' };
const ROTULO_CURTO = { freada: 'FREADA', meio: 'MEIO', saida: 'SAÍDA' };
const PERNAS = ['freada', 'meio', 'saida'];
// direções que a etiqueta do mapa prova, em graus a partir de «para fora da pista»: primeiro reto, depois abrindo para os lados
const GIROS = [0, 28, -28, 56, -56, 84, -84, 115, -115, 150, -150, 180].map((g) => g * Math.PI / 180);

const esc = (t) => String(t == null ? '' : t).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const n = (v, casas) => Math.abs(v).toFixed(casas).replace('.', ',');
/** +0,70 / −0,09 (sinal sempre; menos tipográfico) */
const sg = (v, casas) => (v < 0 ? '−' : '+') + n(v, casas);
const curto = (nome) => String(nome || '').replace(/^CURVA\s+(DA\s+|DO\s+)?/i, '');
const f1 = (x) => (Math.round(x * 10) / 10).toString();
const corDaPerda = (s, igualS) => (s > igualS ? LARANJA : s < -igualS ? VERDE : T2);

// A volta escolhida nos botões «FEITA» (null = a comparada mais recente, que é o que a conta manda). O botão leva também
// data-volta, que a TV já entende (guarda a volta e repinta na hora); aqui só se anota qual foi, antes de a TV repintar.
let feitaEscolhida = null;
if (typeof document !== 'undefined' && document.addEventListener) {
  document.addEventListener('click', (ev) => {
    const b = ev.target && ev.target.closest ? ev.target.closest('[data-ci-feita]') : null;
    if (b) feitaEscolhida = Number(b.getAttribute('data-ci-feita'));
  }, true);
}

/** degraus «bonitos» do eixo */
function passo(faixa, alvo) {
  const bruto = faixa / Math.max(1, alvo), p10 = Math.pow(10, Math.floor(Math.log10(bruto))), r = bruto / p10;
  return (r <= 1 ? 1 : r <= 2 ? 2 : r <= 5 ? 5 : 10) * p10;
}

// ── peças do gráfico que enche a caixa: fração 0–1 → SVG (0–1000) ou HTML (%) ──
const sx = (f) => (f * 1000).toFixed(1);
const pc = (f) => (f * 100).toFixed(2) + '%';
const NS = ' vector-effect="non-scaling-stroke"';
const linhaH = (fy, cor, extra) => '<line x1="0" x2="1000" y1="' + sx(fy) + '" y2="' + sx(fy) + '" stroke="' + cor + '"' + NS + (extra || '') + '/>';
const linhaV = (fx, cor, extra) => '<line y1="0" y2="1000" x1="' + sx(fx) + '" x2="' + sx(fx) + '" stroke="' + cor + '"' + NS + (extra || '') + '/>';
/** caminho de uma série {m, [campo]}; buraco na série = a linha levanta */
function caminho(pts, X, Y, campo) {
  let d = '', novo = true;
  for (const p of pts) { const v = p[campo]; if (v == null) { novo = true; continue; } d += (novo ? 'M' : 'L') + sx(X(p.m)) + ' ' + sx(Y(v)); novo = false; }
  return d;
}
/** a mesma série fechada na linha de base (a área embaixo da curva) */
function area(pts, X, Y, campo, base) {
  let d = '', ini = null, ult = null;
  const fecha = () => { if (ini != null) d += 'L' + sx(X(ult)) + ' ' + sx(Y(base)) + 'L' + sx(X(ini)) + ' ' + sx(Y(base)) + 'Z'; ini = null; };
  for (const p of pts) { const v = p[campo]; if (v == null) { fecha(); continue; } d += (ini == null ? 'M' : 'L') + sx(X(p.m)) + ' ' + sx(Y(v)); if (ini == null) ini = p.m; ult = p.m; }
  fecha();
  return d;
}
function quadro(o) {
  return '<div style="position:relative;min-height:0;min-width:0;' + o.caixa + '" data-ci="' + o.nome + '">' +
    '<div style="position:absolute;left:' + o.mL + 'px;right:' + o.mR + 'px;top:' + o.mT + 'px;bottom:' + o.mB + 'px">' +
    '<svg viewBox="0 0 1000 1000" preserveAspectRatio="none" style="position:absolute;left:0;top:0;width:100%;height:100%;overflow:visible" data-pix="' + o.nome + '">' + o.svg + '</svg>' +
    o.html + '</div></div>';
}
const rotuloY = (fy, txt) => '<span style="position:absolute;right:100%;top:' + pc(fy) + ';transform:translateY(-50%);margin-right:7px;font:11px ' + MONO + ';color:' + T3 + ';white-space:nowrap">' + txt + '</span>';
const rotuloX = (fx, txt) => '<span style="position:absolute;left:' + pc(fx) + ';top:100%;transform:translateX(-50%);margin-top:4px;font:11px ' + MONO + ';color:' + T3 + ';white-space:nowrap">' + txt + '</span>';
const riscoV = (fx, cor, topoPx, op) => '<i style="position:absolute;left:' + pc(fx) + ';top:' + topoPx + 'px;bottom:0;width:0;border-left:1px dashed ' + cor + ';opacity:' + op + '"></i>';
/** marco redondo/losango/triângulo em HTML (não deforma quando o gráfico estica) */
function marca(fx, fy, forma, cor, attr) {
  const em = 'position:absolute;left:' + pc(fx) + ';top:' + pc(fy) + ';box-sizing:border-box;', a = attr ? ' ' + attr : '';
  if (forma === 'pisou') return '<i' + a + ' style="' + em + 'width:12px;height:12px;margin:-6px 0 0 -6px;border-radius:50%;background:' + FUNDO + ';border:2.5px solid ' + cor + '"></i>';
  if (forma === 'pico') return '<i' + a + ' style="' + em + 'width:12px;height:12px;margin:-6px 0 0 -6px;border-radius:50%;background:' + cor + ';border:2px solid ' + FUNDO + '"></i>';
  if (forma === 'soltou') return '<i' + a + ' style="' + em + 'width:10px;height:10px;margin:-5px 0 0 -5px;transform:rotate(45deg);background:' + FUNDO + ';border:2.5px solid ' + cor + '"></i>';
  if (forma === 'minima') return '<i' + a + ' style="' + em + 'width:9px;height:9px;margin:-4.5px 0 0 -4.5px;transform:rotate(45deg);background:' + cor + ';border:1.5px solid ' + FUNDO + '"></i>';
  return '<i' + a + ' style="' + em + 'width:0;height:0;margin:-5px 0 0 -6px;border-left:6px solid transparent;border-right:6px solid transparent;border-bottom:10px solid ' + cor + '"></i>';
}

/** quem é a melhor (a passagem de menor custo), quem é a feita e quais ficam ao fundo nesta curva */
function papeis(t, feitaPedida, comTeorico) {
  const fr = t.freada, melhor = fr.passagens.find(p => p.ref), comps = fr.passagens.filter(p => !p.ref);
  const feita = comps.find(p => p.volta === feitaPedida) || comps.find(p => p.volta === fr.feita) || comps[comps.length - 1] || null;
  return { fr, melhor, comps, feita, fundo: comps.filter(p => p !== feita), teorico: comTeorico ? fr.teorico : null };
}

/**
 * O GRÁFICO GRANDE: força de freada (G) × metros da linha de entrada. Verde = a melhor passagem dele (menor custo), laranja
 * = a feita; as outras comparadas ficam finas ao fundo. Em cima, duas réguas de marcos (verde e laranja): PISOU · PICO ·
 * SOLTOU, cada um ligado ao seu ponto na curva.
 */
function graficoForca(t, R) {
  const fr = R.fr, x0 = fr.deM, x1 = fr.ateM;
  const X = (m) => (m - x0) / (x1 - x0);
  const topo = Math.max(1, Math.ceil(((fr.fMax == null ? 0.8 : fr.fMax) + 0.05) * 5) / 5), base = -0.3;
  const Y = (f) => (topo - Math.max(base, Math.min(topo, f))) / (topo - base);
  let s = '<rect x="0" y="' + sx(Y(0)) + '" width="1000" height="' + sx(1 - Y(0)) + '" fill="rgba(56,188,255,.045)"/>', h = '';
  for (let f = -0.2; f <= topo + 1e-9; f += 0.2) {
    const z = Math.abs(f) < 1e-9;
    s += linhaH(Y(f), 'rgba(245,240,224,' + (z ? '.30' : '.07') + ')');
    h += rotuloY(Y(f), z ? '0' : (f < 0 ? '−' : '') + n(f, 1));
  }
  const pm = passo(x1 - x0, 6);
  for (let m = Math.ceil(x0 / pm) * pm; m <= x1 + 1e-9; m += pm) s += linhaV(X(m), 'rgba(245,240,224,' + (Math.abs(m) < 1e-9 ? '.22' : '.05') + ')', Math.abs(m) < 1e-9 ? ' stroke-dasharray="2 4"' : '');
  // guias da casa: a pisada conta a partir de 0,25 G e o «soltou» abaixo de 0,10 G
  for (const g of [[fr.guias.freioF, 'pisou a partir de ' + n(fr.guias.freioF, 2) + ' G'], [fr.guias.soltouF, 'soltou abaixo de ' + n(fr.guias.soltouF, 2) + ' G']]) {
    s += linhaH(Y(g[0]), 'rgba(245,240,224,.20)', ' stroke-dasharray="3 5"');
    h += '<span style="position:absolute;right:5px;top:' + pc(Y(g[0])) + ';transform:translateY(-105%);font-size:10px;color:' + T3 + ';white-space:nowrap">' + g[1] + '</span>';
  }
  h += '<span style="position:absolute;left:8px;top:5px;font-size:10px;letter-spacing:.14em;font-weight:600;color:' + T2 + '">FORÇA DE FREADA (G)</span>' +
    '<span style="position:absolute;left:8px;bottom:4px;font-size:9.5px;letter-spacing:.14em;color:rgba(56,188,255,.6)">ACELERANDO</span>';
  // linhas: fundo → feita → a melhor por cima (ela é a régua: nunca fica tampada)
  for (const p of R.fundo) s += '<path d="' + caminho(p.pts, X, Y, 'f') + '" fill="none" stroke="' + LARANJA + '" stroke-opacity=".32" stroke-width="1.2"' + NS + ' data-ci-linha="fundo"/>';
  if (R.feita) s += '<path d="' + area(R.feita.pts, X, Y, 'f', 0) + '" fill="' + LARANJA + '" fill-opacity=".11"/>';
  s += '<path d="' + area(R.melhor.pts, X, Y, 'f', 0) + '" fill="' + VERDE + '" fill-opacity=".13"/>';
  if (R.feita) s += '<path d="' + caminho(R.feita.pts, X, Y, 'f') + '" fill="none" stroke="' + LARANJA + '" stroke-width="2.6" stroke-linejoin="round"' + NS + ' data-ci-linha="feita" data-ci-volta="' + R.feita.volta + '"/>';
  s += '<path d="' + caminho(R.melhor.pts, X, Y, 'f') + '" fill="none" stroke="' + VERDE + '" stroke-width="2.8" stroke-linejoin="round"' + NS + ' data-ci-linha="melhor" data-ci-volta="' + R.melhor.volta + '"/>';
  // marcos: a régua de cima (verde na 1ª linha, laranja na 2ª) e o ponto na curva
  const regua = (p, cor, linha, quem) => {
    const mk = p.marcos, topoPx = linha ? -19 : -38;
    const et = (m, ancora, txt, qual) => '<span data-ci-marco="' + quem + '-' + qual + '" style="position:absolute;left:' + pc(X(m)) + ';top:' + topoPx + 'px;transform:translateX(' + (ancora === 'fim' ? '-100%' : ancora === 'meio' ? '-50%' : '0') +
      ');padding:0 6px;font:700 11.5px/17px \'Helvetica Neue\',sans-serif;letter-spacing:.04em;white-space:nowrap;color:' + cor + ';background:' + FUNDO + ';z-index:2">' + txt + '</span>';
    let g = riscoV(X(mk.pisou.m), cor, topoPx + 8, '.55') + riscoV(X(mk.soltou.m), cor, topoPx + 8, '.55');
    g += et(mk.pisou.m, 'fim', 'PISOU ' + n(mk.pisou.m, 0) + ' m', 'pisou') + et(mk.soltou.m, 'ini', 'SOLTOU ' + n(mk.soltou.m, 0) + ' m', 'soltou');
    if (mk.pisou.fLinha != null) g += marca(X(mk.pisou.m), Y(mk.pisou.fLinha), 'pisou', cor);
    if (mk.soltou.fLinha != null) g += marca(X(mk.soltou.m), Y(mk.soltou.fLinha), 'soltou', cor);
    if (mk.pico && mk.pico.f != null) {
      g += et(mk.pico.m, 'meio', 'PICO ' + n(mk.pico.f, 2) + ' G', 'pico');
      if (mk.pico.fLinha != null) g += marca(X(mk.pico.m), Y(mk.pico.fLinha), 'pico', cor);
    }
    return g;
  };
  if (R.feita) h += regua(R.feita, LARANJA, 1, 'feita');
  h += regua(R.melhor, VERDE, 0, 'melhor');
  // teórico do Ponto ideal (losango dourado): só o pedaço que vem de OUTRA volta que não a da melhor — a pisada no pé do gráfico, o
  // pico na borda esquerda
  const T = R.teorico;
  if (T && T.pisada && T.pisada.volta !== R.melhor.volta && T.pisada.m >= x0 && T.pisada.m <= x1) h += '<i data-ci="teorico-pisada" title="pisada do teórico do Ponto ideal (V' + T.pisada.volta + ')" style="position:absolute;left:' + pc(X(T.pisada.m)) +
    ';bottom:-5px;width:10px;height:10px;margin-left:-5px;transform:rotate(45deg);background:' + OURO + ';border:1.5px solid ' + FUNDO + ';box-sizing:border-box"></i>';
  if (T && T.pico && T.pico.volta !== R.melhor.volta) h += '<i data-ci="teorico-pico" title="pico do teórico do Ponto ideal (V' + T.pico.volta + ')" style="position:absolute;left:-5px;top:' + pc(Y(T.pico.f)) +
    ';width:10px;height:10px;margin-top:-5px;transform:rotate(45deg);background:' + OURO + ';border:1.5px solid ' + FUNDO + ';box-sizing:border-box"></i>';
  return quadro({ nome: 'ci-forca', caixa: 'flex:2.2 1 0', mL: 46, mR: 16, mT: 42, mB: 4, svg: s, html: h });
}

/** a velocidade no MESMO eixo de metros, por baixo: onde ficou mais lento (losango) e onde voltou a acelerar (triângulo) */
function faixaVelocidade(t, R) {
  const fr = R.fr, x0 = fr.deM, x1 = fr.ateM;
  const X = (m) => (m - x0) / (x1 - x0);
  if (fr.kmhMin == null || fr.kmhMax == null) return '<div class="pix-nota">Sem velocidade nesta janela.</div>';
  const pk = passo(fr.kmhMax - fr.kmhMin, 3), k0 = Math.floor((fr.kmhMin - 1) / 10) * 10, k1 = Math.ceil((fr.kmhMax + 1) / 10) * 10;
  const Y = (k) => (k1 - k) / (k1 - k0);
  let s = '', h = '';
  for (let k = Math.ceil(k0 / pk) * pk; k <= k1 + 1e-9; k += pk) { s += linhaH(Y(k), 'rgba(245,240,224,.07)'); h += rotuloY(Y(k), String(Math.round(k))); }
  const pm = passo(x1 - x0, 6);
  for (let m = Math.ceil(x0 / pm) * pm; m <= x1 + 1e-9; m += pm) {
    const z = Math.abs(m) < 1e-9;
    s += linhaV(X(m), 'rgba(245,240,224,' + (z ? '.22' : '.05') + ')', z ? ' stroke-dasharray="2 4"' : '');
    h += rotuloX(X(m), z ? 'entrada' : (m < 0 ? '−' : '') + n(m, 0) + ' m');
  }
  h += '<span style="position:absolute;right:8px;top:4px;font-size:10px;letter-spacing:.14em;font-weight:600;color:' + T2 + '">VELOCIDADE (KM/H)</span>';
  for (const p of R.fundo) s += '<path d="' + caminho(p.pts, X, Y, 'kmh') + '" fill="none" stroke="' + LARANJA + '" stroke-opacity=".32" stroke-width="1.2"' + NS + '/>';
  const uma = (p, cor, larg) => {
    const mk = p.marcos;
    s += '<path d="' + caminho(p.pts, X, Y, 'kmh') + '" fill="none" stroke="' + cor + '" stroke-width="' + larg + '" stroke-linejoin="round"' + NS + '/>';
    h += riscoV(X(mk.pisou.m), cor, 0, '.30') + riscoV(X(mk.soltou.m), cor, 0, '.30');
    if (mk.pisou.kmh != null) h += marca(X(mk.pisou.m), Y(mk.pisou.kmh), 'pisou', cor);
    if (mk.soltou.kmh != null) h += marca(X(mk.soltou.m), Y(mk.soltou.kmh), 'soltou', cor);
    if (mk.retomada && mk.retomada.kmh != null && mk.retomada.m <= x1) h += marca(X(mk.retomada.m), Y(mk.retomada.kmh), 'retomada', cor);
    if (mk.minima && mk.minima.kmh != null && mk.minima.m <= x1) h += marca(X(mk.minima.m), Y(mk.minima.kmh), 'minima', cor);
  };
  if (R.feita) uma(R.feita, LARANJA, 2.2);
  uma(R.melhor, VERDE, 2.4);
  return quadro({ nome: 'ci-velocidade', caixa: 'flex:1 1 0', mL: 46, mR: 16, mT: 6, mB: 22, svg: s, html: h });
}

/** os números da freada: melhor × feita × diferença (e o teórico do Ponto ideal quando algum pedaço dele vem de outra volta) */
function tabelaFreada(t, R) {
  const fr = R.fr, I = R.melhor, F = R.feita, ig = fr.igual, d = F ? F.vsRef : null, T = R.teorico;
  const val = (v, casas, un) => (v == null ? '<span style="color:' + T3 + '">—</span>' : n(v, casas) + '<small style="font:400 10.5px \'Helvetica Neue\',sans-serif;color:' + T3 + ';margin-left:3px">' + un + '</small>');
  const sinal = (v, casas, un, ruido) => (v == null ? '<span style="color:' + T3 + '">—</span>' : Math.abs(v) <= ruido ? '<span style="color:' + T3 + ';font-weight:400">igual</span>' : sg(v, casas) + '<small style="font:400 10.5px \'Helvetica Neue\',sans-serif;color:' + T3 + ';margin-left:3px">' + un + '</small>');
  const metros = (v, fora) => (v == null ? '<span style="color:' + T3 + '">—</span>' : fora === false || Math.abs(v) <= ig.m ? '<span style="color:' + T3 + ';font-weight:400">no ponto</span>'
    : n(v, 0) + '<small style="font:400 10.5px \'Helvetica Neue\',sans-serif;color:' + T2 + ';margin-left:3px">m ' + (v < 0 ? 'antes' : 'depois') + '</small>');
  const col = [
    ['PISOU', 'da entrada', (p) => val(p.marcos.pisou.m, 0, 'm'), () => metros(d.pisouM, d.foraDoPonto), T && T.pisada ? { v: val(T.pisada.m, 0, 'm'), de: T.pisada.volta } : null],
    ['ATAQUE', 'até 80% do pico', (p) => val(p.medidas.ataqueS, 2, 's'), () => sinal(d.ataqueS, 2, 's', ig.s), null],
    ['PICO', 'força máxima', (p) => val(p.medidas.picoF, 2, 'G'), () => sinal(d.picoF, 2, 'G', 0.004), T && T.pico ? { v: val(T.pico.f, 2, 'G'), de: T.pico.volta } : null],
    ['FORÇA MÉDIA', 'na pressão', (p) => val(p.medidas.mediaF, 2, 'G'), () => sinal(d.mediaF, 2, 'G', 0.004), null],
    ['NO FREIO', 'pisou → soltou', (p) => val(p.medidas.freioS, 2, 's'), () => sinal(d.freioS, 2, 's', ig.s), T && T.freio ? { v: val(T.freio.s, 2, 's'), de: T.freio.volta } : null],
    ['SOLTOU', 'da entrada', (p) => val(p.marcos.soltou.m, 0, 'm'), () => metros(d.soltouM, null), null],
    ['MAIS LENTO', 'mínima', (p) => val(p.marcos.minima ? p.marcos.minima.kmh : null, 1, 'km/h'), () => sinal(d.minimaKmh, 1, 'km/h', ig.kmh), null],
  ];
  const teoricoVale = !!(T && col.some(c => c[4] && c[4].de !== I.volta));
  const cel = 'padding:2px 0 2px 10px;border-left:1px solid rgba(245,240,224,.06);white-space:nowrap;overflow:hidden;text-overflow:ellipsis;';
  const num = 'font:700 15px ' + MONO + ';';
  let h = '<div data-ci="tabela-freada" style="display:grid;grid-template-columns:112px repeat(' + col.length + ',minmax(0,1fr));align-items:baseline;row-gap:1px;padding-top:6px;border-top:1px solid rgba(245,240,224,.06)">';
  // cabeçalho em 2 linhas (nome em cima, o que é embaixo): na TV 16:9 do box cada coluna tem ~80 px e os dois lado a lado cortavam
  h += '<span></span>' + col.map((c, k) => '<span data-ci-cab="' + k + '" style="' + cel + 'font-size:10px;line-height:1.25;letter-spacing:.07em;font-weight:600;color:' + T2 + '">' + c[0] +
    '<small style="display:block;font-size:9.5px;font-weight:400;letter-spacing:0;color:' + T3 + '">' + c[1] + '</small></span>').join('');
  const linha = (rot, cor, quem, celulas) => '<b style="font-size:11px;letter-spacing:.1em;color:' + cor + ';white-space:nowrap">' + rot + '</b>' + celulas.map((c, k) => '<span data-ci-cel="' + quem + '-' + k + '" style="' + cel + num + 'color:' + cor + '">' + c + '</span>').join('');
  h += linha('MELHOR V' + I.volta, VERDE, 'melhor', col.map(c => c[2](I)));
  if (F) {
    h += linha('FEITA V' + F.volta, LARANJA, 'feita', col.map(c => c[2](F)));
    h += linha('DIFERENÇA', T1, 'dif', col.map(c => c[3]()));
  }
  if (teoricoVale) h += linha('TEÓRICO', OURO, 'teorico', col.map(c => (!c[4] ? '<span style="color:' + T3 + '">—</span>' : c[4].de === I.volta ? '<span style="color:' + T3 + ';font-weight:400">= melhor</span>'
    : c[4].v + '<small style="font:400 10.5px \'Helvetica Neue\',sans-serif;color:' + T3 + ';margin-left:4px">V' + c[4].de + '</small>')));
  return h + '</div>';
}

/** a caixa grande da esquerda: cabeçalho, quem é quem (e os botões da feita), o gráfico da força, a velocidade e a tabela */
function caixaFreada(t, feitaPedida, comTeorico) {
  const cab = '<div class="pix-rot">Formato da freada · ' + esc(curto(t.nome)) + '<small>força medida pelo RaceBox (G) · pressão de pedal não vem na gravação</small></div>';
  if (!t.freada) return '<div class="pix-caixa" data-ci="freada">' + cab + '<div class="pix-nota" style="padding:14px">Sem a série de força desta curva para desenhar.</div></div>';
  const R = papeis(t, feitaPedida, comTeorico);
  const barra = (cor, op) => '<i style="display:inline-block;width:22px;height:4px;border-radius:2px;background:' + cor + ';opacity:' + (op || 1) + ';vertical-align:middle;margin-right:7px"></i>';
  const simb = 'display:inline-block;box-sizing:border-box;vertical-align:middle;margin:0 5px 0 12px;';
  let leg = '<div data-ci="quem" style="display:flex;align-items:center;flex-wrap:wrap;gap:4px 18px;font-size:12.5px;color:' + T2 + ';padding:2px 0 0">' +
    '<span>' + barra(VERDE) + '<b style="color:' + VERDE + ';letter-spacing:.06em">MELHOR · V' + R.melhor.volta + '</b> a passagem dele de menor custo nesta curva</span>';
  if (R.feita) {
    leg += '<span style="display:inline-flex;align-items:center;gap:6px">' + barra(LARANJA) + '<b style="color:' + LARANJA + ';letter-spacing:.06em">FEITA</b>' + R.comps.map(p =>
      '<button type="button" data-ci-feita="' + p.volta + '" data-volta="' + p.volta + '" style="font:600 12px ' + MONO + ';padding:2px 9px;border-radius:5px;cursor:pointer;border:1px solid ' +
      (p === R.feita ? LARANJA : 'rgba(245,240,224,.16)') + ';background:' + (p === R.feita ? 'rgba(255,140,66,.16)' : 'transparent') + ';color:' + (p === R.feita ? '#FFB27A' : T2) + '">V' + p.volta + '</button>').join('') + '</span>';
    if (R.fundo.length) leg += '<span>' + barra(LARANJA, .35) + 'as outras comparadas</span>';
  } else leg += '<span style="color:' + T3 + '">Sem outra passagem com freada medida para comparar.</span>';
  leg += '<span style="margin-left:auto;white-space:nowrap;font-size:11.5px;color:' + T3 + '">' +
    '<i style="' + simb + 'margin-left:0;width:10px;height:10px;border-radius:50%;border:2px solid ' + T1 + '"></i>pisou' +
    '<i style="' + simb + 'width:10px;height:10px;border-radius:50%;background:' + T1 + '"></i>pico' +
    '<i style="' + simb + 'width:8px;height:8px;transform:rotate(45deg);border:2px solid ' + T1 + '"></i>soltou' +
    '<i style="' + simb + 'width:8px;height:8px;transform:rotate(45deg);background:' + T1 + '"></i>mais lento' +
    '<i style="' + simb + 'width:0;height:0;border-left:5px solid transparent;border-right:5px solid transparent;border-bottom:9px solid ' + T1 + '"></i>voltou a acelerar</span></div>';
  return '<div class="pix-caixa" data-ci="freada" data-ci-melhor="' + R.melhor.volta + '" data-ci-feita-volta="' + (R.feita ? R.feita.volta : '') + '">' + cab + leg +
    graficoForca(t, R) + faixaVelocidade(t, R) + tabelaFreada(t, R) + '</div>';
}

/** tempo perdido acumulado contra a referência na janela inteira da curva (a linha sobe onde o tempo vaza) */
function graficoPerda(t, igualS, feitaVolta) {
  const L = t.limites, x0 = L.iniM, x1 = L.fimM;
  const X = (m) => (m - x0) / (x1 - x0);
  const comps = t.series.filter(q => !q.ref);
  const todos = comps.flatMap(s => s.pts.map(p => p.dS)).filter(v => v != null);
  if (!todos.length) return '<div class="pix-nota">Sem passagem para comparar com a melhor.</div>';
  const lo = Math.min(0, ...todos), hi = Math.max(igualS * 2, ...todos), ps = passo(hi - lo, 4);
  const s0 = Math.floor(lo / ps) * ps, s1 = Math.ceil(hi / ps) * ps;
  const Y = (v) => (s1 - v) / (s1 - s0);
  let s = '', h = '';
  const lim = { freada: [L.iniM, L.soltouM], meio: [L.soltouM, L.retomadaM], saida: [L.retomadaM, L.fimM] }, elo = t.elo ? t.elo.perna : null;
  for (const q of PERNAS) {
    const a = X(lim[q][0]), b = X(lim[q][1]);
    s += '<rect x="' + sx(a) + '" y="0" width="' + sx(Math.max(0, b - a)) + '" height="1000" fill="' + FUNDO_PERNA[q] + '"' + (q === elo ? ' stroke="' + LARANJA + '" stroke-opacity=".55"' + NS : '') + '/>';
    if (b - a >= ROTULO_CURTO[q].length * 0.055) h += '<span style="position:absolute;left:' + pc(a) + ';width:' + pc(b - a) + ';top:2px;text-align:center;overflow:hidden;white-space:nowrap;font-size:9.5px;letter-spacing:.1em;font-weight:600;color:' + (q === elo ? LARANJA : T3) + '">' + ROTULO_CURTO[q] + '</span>';
  }
  for (let v = s0; v <= s1 + 1e-9; v += ps) { s += linhaH(Y(v), 'rgba(245,240,224,.07)'); h += rotuloY(Y(v), Math.abs(v) < 1e-9 ? '0' : sg(v, ps < 0.1 ? 2 : 1)); }
  s += linhaH(Y(0), VERDE, ' stroke-width="1.6"');
  const pm = passo(x1 - x0, 3);
  for (let m = Math.ceil(x0 / pm) * pm; m <= x1; m += pm) h += rotuloX(X(m), m === 0 ? 'entrada' : Math.round(m) + ' m');
  const ref = t.series.find(q => q.ref);
  // rótulos do fim sem encavalar: do maior para o menor, com 11% da altura de folga
  const fins = comps.map(sr => { const u = sr.pts.filter(p => p.dS != null).pop(); return u ? { sr, u, y: Y(u.dS) } : null; }).filter(Boolean).concat([{ zero: true, y: Y(0) }]).sort((a, b) => a.y - b.y);
  for (let k = 1; k < fins.length; k++) if (fins[k].y - fins[k - 1].y < 0.11) fins[k].y = fins[k - 1].y + 0.11;
  for (const sr of comps) {
    const eh = sr.volta === feitaVolta;
    s += '<path d="' + caminho(sr.pts, X, Y, 'dS') + '" fill="none" stroke="' + LARANJA + '" stroke-width="' + (eh ? 2.2 : 1.3) + '" stroke-opacity="' + (eh ? 1 : .5) + '"' + NS + '/>';
  }
  for (const f of fins) h += '<span style="position:absolute;left:100%;margin-left:5px;top:' + pc(f.y) + ';transform:translateY(-50%);white-space:nowrap;font:600 11px ' + MONO + ';color:' + (f.zero ? VERDE : LARANJA) +
    (f.zero || f.sr.volta === feitaVolta ? '' : ';opacity:.6') + '">' + (f.zero ? 'V' + (ref ? ref.volta : t.refVolta) : 'V' + f.sr.volta + ' ' + sg(f.u.dS, 2)) + '</span>';
  return quadro({ nome: 'ci-perda', caixa: 'flex:1 1 0', mL: 40, mR: 68, mT: 2, mB: 20, svg: s, html: h });
}

/** mapa pequeno: a pista pintada por perna (largura = segundos perdidos) + a etiqueta do pedaço que mais custa em cada curva */
function mapaDaCurva(C, iSel, mp) {
  if (!mp || !mp.d || !mp.aplicar) return '<div class="pix-nota">Mapa da pista indisponível nesta tela.</div>';
  // margem lateral larga: a caixa do mapa é ~2,5× mais larga que alta, então a pista (limitada pela altura) não encolhe e
  // as etiquetas ganham os lados para crescer (letra 38: legível na TV do box)
  const vb = String(mp.vb).split(' ').map(Number), MX = 380, MY = 56;
  const VB = [vb[0] - MX, vb[1] - MY, vb[2] + 2 * MX, vb[3] + 2 * MY];
  let s = '<svg class="pix-svg" viewBox="' + VB.join(' ') + '" preserveAspectRatio="xMidYMid meet" data-pix="ci-mapa">' +
    '<path d="' + mp.d + '" transform="' + mp.transform + '" fill="none" stroke="rgba(245,240,224,.06)" stroke-width="30" stroke-linejoin="round"/>' +
    '<path d="' + mp.d + '" transform="' + mp.transform + '" fill="none" stroke="rgba(245,240,224,.22)" stroke-width="1.2" vector-effect="non-scaling-stroke"/>';
  const bons = C.trechos.filter(t => t.ok && t.tipica);
  const maior = Math.max(C.igualS, ...bons.flatMap(t => PERNAS.map(q => t.tipica[q])));
  const G = (p) => mp.aplicar(p[0], p[1]);
  const ancs = bons.map(t => (t.mapa.ancora ? mp.aplicar(t.mapa.ancora.x, t.mapa.ancora.y) : null)).filter(Boolean);
  const cx = ancs.reduce((a, g) => a + g[0], 0) / (ancs.length || 1), cy = ancs.reduce((a, g) => a + g[1], 0) / (ancs.length || 1);
  let fitas = '', marcas = '', etiquetas = '';
  const ocup = [];
  C.trechos.forEach((t, j) => {
    if (!t.ok || !t.tipica) return;
    for (const q of PERNAS) {
      const pts = (t.mapa.pernas[q] || []).map(G); if (pts.length < 2) continue;
      const v = t.tipica[q], perde = v > C.igualS, ganha = v < -C.igualS;
      fitas += '<path d="' + pts.map((g, i) => (i ? 'L' : 'M') + f1(g[0]) + ' ' + f1(g[1])).join('') + '" fill="none" stroke="' + (perde ? LARANJA : ganha ? VERDE : 'rgba(245,240,224,.30)') +
        '" stroke-opacity="' + (perde ? '.88' : ganha ? '.7' : '1') + '" stroke-width="' + f1(perde ? 5 + 24 * v / maior : ganha ? 4.5 : 2.6) + '" stroke-linecap="butt" stroke-linejoin="round" data-ci-perna="' + q + '"/>';
    }
    const R = t.mapa.ref;
    const m = (p, forma) => {
      if (!p) return ''; const g = mp.aplicar(p.x, p.y), x = g[0], y = g[1];
      return forma === 'pisou' ? '<circle cx="' + f1(x) + '" cy="' + f1(y) + '" r="6" fill="#02030A" stroke="' + VERDE + '" stroke-width="2.6"/>'
        : forma === 'minima' ? '<rect x="' + f1(x - 5.2) + '" y="' + f1(y - 5.2) + '" width="10.4" height="10.4" transform="rotate(45 ' + f1(x) + ' ' + f1(y) + ')" fill="' + VERDE + '" stroke="#02030A" stroke-width="1.2"/>'
        : '<circle cx="' + f1(x) + '" cy="' + f1(y) + '" r="4" fill="' + VERDE + '" stroke="#02030A" stroke-width="1.2"/>';
    };
    marcas += m(R.pisou, 'pisou') + m(R.retomada, 'retomada') + m(R.minima, 'minima');
    // etiqueta: para fora do miolo da pista, a partir da âncora da curva; afasta até não encavalar (o jeito do mapa da pisada)
    const a = t.mapa.ancora ? mp.aplicar(t.mapa.ancora.x, t.mapa.ancora.y) : G((t.mapa.pernas.meio || t.mapa.pernas.freada)[0]);
    const nomeC = curto(t.nome), valor = t.elo ? sg(t.elo.s, 2) : 'ok';
    const dx = a[0] - cx, dy = a[1] - cy, dn = Math.hypot(dx, dy) || 1, EW = Math.round(48 + nomeC.length * 27.5 + valor.length * 24), EH = 60;
    const livre = (x, y) => x >= VB[0] + 4 && x + EW <= VB[0] + VB[2] - 4 && y >= VB[1] + 4 && y + EH <= VB[1] + VB[3] - 4 &&
      !ocup.some(o => x < o[0] + o[2] + 8 && x + EW + 8 > o[0] && y < o[1] + o[3] + 8 && y + EH + 8 > o[1]);
    const ang0 = Math.atan2(dy, dx);
    let ex = null, ey = null;
    busca: for (let afasta = 0; afasta < 460; afasta += 28) {
      for (const g of GIROS) {
        const x = a[0] + Math.cos(ang0 + g) * (EW / 2 + 34 + afasta) - EW / 2, y = a[1] + Math.sin(ang0 + g) * (78 + afasta) - EH / 2;
        if (livre(x, y)) { ex = x; ey = y; break busca; }
      }
    }
    if (ex == null) {   // sem lugar livre (não acontece com 7 curvas): fica para fora, preso na borda
      ex = Math.max(VB[0] + 4, Math.min(VB[0] + VB[2] - EW - 4, a[0] + dx / dn * (EW / 2 + 34) - EW / 2));
      ey = Math.max(VB[1] + 4, Math.min(VB[1] + VB[3] - EH - 4, a[1] + dy / dn * 78 - EH / 2));
    }
    ocup.push([ex, ey, EW, EH]);
    const sel = j === iSel, cor = t.elo ? LARANJA : VERDE, FM = ' font-family="JetBrains Mono, SF Mono, Menlo, monospace"';
    const px = Math.max(ex, Math.min(ex + EW, a[0])), py = Math.max(ey, Math.min(ey + EH, a[1]));
    etiquetas += '<g data-curva="' + j + '" style="cursor:pointer" data-ci="etiqueta">' +
      '<line x1="' + f1(a[0]) + '" y1="' + f1(a[1]) + '" x2="' + f1(px) + '" y2="' + f1(py) + '" stroke="rgba(245,240,224,.22)" stroke-width="1.6"/>' +
      '<rect x="' + f1(ex) + '" y="' + f1(ey) + '" width="' + EW + '" height="' + EH + '" rx="10" fill="rgba(2,3,10,.9)" stroke="' + (sel ? OURO : 'rgba(245,240,224,.16)') + '" stroke-width="' + (sel ? 3.4 : 1.6) + '"/>' +
      '<text x="' + f1(ex + 14) + '" y="' + f1(ey + 43) + '" font-size="38" font-weight="600" fill="' + (sel ? '#E8C766' : T1) + '">' + esc(nomeC) + '</text>' +
      '<text x="' + f1(ex + EW - 14) + '" y="' + f1(ey + 43) + '" text-anchor="end" font-size="38" font-weight="700" fill="' + cor + '"' + FM + ' data-ci-elo="' + (t.elo ? t.elo.perna : '') + '">' + valor + '</text></g>';
  });
  return s + fitas + marcas + etiquetas + '</svg>';
}

/** cartão da curva escolhida: o pedaço que mais custa, a leitura e as 3 pernas */
function cartao(t, C) {
  const ig = C.igualS, nC = t.comparadas.length;
  const maior = Math.max(ig, ...PERNAS.map(q => Math.abs(t.tipica[q])));
  let h = '<div class="pix-rot">O pedaço que mais custa<small>' + esc(curto(t.nome)) + '</small></div>';
  h += t.elo
    ? '<div style="font-size:22px;font-weight:700;line-height:1.05;color:' + LARANJA + '" data-ci="elo">' + ROTULO[t.elo.perna] + '<span style="float:right">' + sg(t.elo.s, 2) + ' s</span></div>' +
      '<div class="pix-ver" style="font-size:12.5px;line-height:1.3"><span style="color:' + T3 + '">Leitura:</span> ' + esc(t.elo.acao) + '.</div>'
    : '<div style="font-size:18px;font-weight:700;color:' + VERDE + '" data-ci="elo">No ritmo da melhor</div><div class="pix-ver" style="font-size:12.5px;line-height:1.3">Nenhum pedaço perde mais de ' + n(ig, 2) + ' s (ruído do GPS).</div>';
  h += '<div style="display:grid;grid-template-columns:88px 1fr 50px;gap:3px 8px;align-items:center;font-size:11.5px">';
  for (const q of PERNAS) {
    const v = t.tipica[q], cor = corDaPerda(v, ig), eh = t.elo && t.elo.perna === q;
    h += '<span style="color:' + (eh ? LARANJA : T2) + ';letter-spacing:.06em;font-weight:' + (eh ? 700 : 500) + '">' + ROTULO[q] + '</span>' +
      '<span style="height:7px;border-radius:2px;background:rgba(245,240,224,.06);overflow:hidden"><i style="display:block;height:100%;width:' + Math.round(Math.min(1, Math.abs(v) / maior) * 100) + '%;background:' + cor + '"></i></span>' +
      '<b style="text-align:right;font:600 12px ' + MONO + ';color:' + cor + '">' + sg(v, 2) + '</b>';
  }
  h += '</div>';
  h += '<div class="pix-nota" style="margin-top:0" data-ci="ressalva">' + (t.regra ? 'Regra: ' + t.validas + ' passagens válidas.' : 'Observação, não regra: ' + nC + ' passag' + (nC === 1 ? 'em' : 'ens') + ' (regra com ' + C.minimo + ').') + '</div>';
  return h;
}

/** faixa de cima do mapa: quanto as últimas perdem para a melhor na volta e as 3 maiores perdas, já com a leitura */
function resumo(C) {
  const S = C.soma, ig = C.igualS;
  const pos = PERNAS.map(q => Math.max(0, S[q])), tot = pos.reduce((a, b) => a + b, 0) || 1;
  const cores = { freada: 'rgba(255,140,66,.45)', meio: 'rgba(255,140,66,.70)', saida: LARANJA };
  let h = '<div style="display:grid;grid-template-columns:minmax(0,236px) minmax(0,1fr);gap:16px;align-items:start;padding:2px 2px 0" data-ci="resumo">';
  h += '<div><div style="font-size:10.5px;letter-spacing:.1em;color:' + T3 + ';white-space:nowrap">PERDIDO PARA A MELHOR · ' + S.n + ' CURVAS</div>' +
    '<div style="font-size:27px;font-weight:700;line-height:1.1;color:' + corDaPerda(S.total, ig) + ';white-space:nowrap" data-ci="soma">' + sg(S.total, 2) + ' s' +
      '<span style="font-size:11px;font-weight:400;margin-left:8px;color:' + T3 + '">típico de ' + C.nComparadas + ' passag' + (C.nComparadas === 1 ? 'em' : 'ens') + '</span></div>' +
    '<div style="display:flex;height:8px;border-radius:3px;overflow:hidden;margin:4px 0 5px;background:rgba(245,240,224,.06)">' +
    PERNAS.map((q, k) => '<i style="display:block;width:' + (pos[k] / tot * 100).toFixed(1) + '%;background:' + cores[q] + '"></i>').join('') + '</div>' +
    '<div style="font-size:11.5px;line-height:1.5;color:' + T2 + '">' + PERNAS.map((q, k) => '<span style="white-space:nowrap;margin-right:10px"><i style="display:inline-block;width:8px;height:8px;border-radius:2px;margin-right:4px;background:' + cores[q] + '"></i>' +
      (q === 'saida' ? 'saída + reta' : q) + ' <b style="color:' + T1 + '">' + sg(S[q], 2) + '</b></span>').join('') + '</div></div>';
  h += '<div style="min-width:0"><div style="font-size:10.5px;letter-spacing:.1em;color:' + T3 + ';margin-bottom:2px;white-space:nowrap">ONDE FOCAR NO PRÓXIMO STINT</div>';
  if (!C.top.length) h += '<div style="font-size:13px;color:' + VERDE + '">Nenhuma curva perde mais que o ruído do GPS.</div>';
  C.top.forEach((x, k) => {
    const j = C.trechos.findIndex(t => t.i === x.i);
    h += '<div data-curva="' + j + '" data-ci="foco" style="display:grid;grid-template-columns:12px minmax(0,1fr) auto auto;gap:0 7px;align-items:baseline;padding:2px 0;cursor:pointer;border-top:1px solid rgba(245,240,224,.06)">' +
      '<span style="color:' + T3 + ';font-size:12px">' + (k + 1) + '</span><b style="color:' + T1 + ';font-size:12.5px;letter-spacing:.04em;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">' + esc(curto(x.nome)) + '</b>' +
      '<span style="color:' + LARANJA + ';font-weight:600;font-size:11px">' + ROTULO_CURTO[x.perna] + '</span>' +
      '<b style="color:' + LARANJA + ';text-align:right;font:700 12.5px ' + MONO + '">' + sg(x.s, 2) + ' s</b>' +
      // a leitura quebra em até 2 linhas (na TV 16:9 a coluna tem ~230 px e uma linha só cortava a frase)
      '<span></span><span data-ci="foco-leitura" style="grid-column:2 / 5;color:' + T2 + ';font-size:11.5px;line-height:1.25;display:-webkit-box;-webkit-box-orient:vertical;-webkit-line-clamp:2;overflow:hidden">' + esc(x.acao) + '</span></div>';
  });
  return h + '</div></div>';
}

/**
 * @param {object} C     pacote de analisarCurvaInteira (ou null)
 * @param {number} iSel  índice da curva escolhida (o mesmo dos botões de curva da aba)
 * @param {object} ctx   { mapa: { d, transform, vb, aplicar } | null, feita?: volta escolhida (senão vale o botão clicado
 *                       e, sem clique, a comparada mais recente), teorico?: true liga a linha TEÓRICO (desligada até o
 *                       Flávio definir de onde sai o ponto teórico) }
 */
export function htmlCurvaInteira(C, iSel, ctx) {
  if (!C || !C.ok) {
    return '<div class="tvv-vazio" data-pix="curva-inteira-vazio"><div class="tvv-tit">Curva inteira</div><div class="g">' +
      esc(C && C.motivo ? 'Ainda sem conta: ' + C.motivo + '.' : 'Esta origem não traz a página da volta: abra um dia gravado ou espere o carro fechar a volta.') + '</div></div>';
  }
  const i = Math.max(0, Math.min(C.trechos.length - 1, iSel || 0)), t = C.trechos[i];
  const semT = '<div class="pix-nota" style="padding:14px">' + esc(curto(t.nome)) + ': ' + esc(t.motivo || 'sem passagem para comparar') + '.</div>';
  const temT = t.ok && t.tipica;
  const feitaPedida = ctx && ctx.feita != null ? ctx.feita : feitaEscolhida;
  const feitaVolta = t.ok && t.freada ? (papeis(t, feitaPedida).feita || {}).volta : null;
  return '<div class="pix-grade" data-pix="curva-inteira" style="grid-template-columns:minmax(0,1.45fr) minmax(0,1fr)">' +
    (t.ok ? caixaFreada(t, feitaPedida, !!(ctx && ctx.teorico)) : '<div class="pix-caixa" data-ci="freada"><div class="pix-rot">Formato da freada · ' + esc(curto(t.nome)) + '</div>' + semT + '</div>') +
    '<div class="pix-dir" style="grid-template-rows:minmax(0,1fr) 204px">' +
      '<div class="pix-caixa pix-mapa"><div class="pix-rot">Onde o tempo vaza<small>faixa larga = perde mais · número = pedaço que mais custa (s)</small></div>' +
        resumo(C) + mapaDaCurva(C, i, ctx && ctx.mapa) + '</div>' +
      '<div class="pix-baixo" style="grid-template-columns:minmax(0,1fr) 250px">' +
        '<div class="pix-caixa"><div class="pix-rot">Tempo perdido (s)<small>acumulado até a freada de ' + esc(curto(t.ateNome)) + '</small></div>' + (temT ? graficoPerda(t, C.igualS, feitaVolta) : semT) + '</div>' +
        '<div class="pix-caixa pix-cartao" style="gap:6px">' + (temT ? cartao(t, C) : semT) + '</div></div>' +
    '</div></div>';
}

export default { htmlCurvaInteira };
