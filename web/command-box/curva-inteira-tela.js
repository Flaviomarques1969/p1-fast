// ============================================================================
// curva-inteira-tela.js — SÓ DESENHO do componente «Curva inteira» da aba Ponto ideal (TV do navegador), 10/11/2026.
// A conta mora em cerebro/cerebro-curva-inteira.js (analisarCurvaInteira); aqui nenhuma conta de pista: só escala de
// gráfico e texto. Devolve o HTML que ocupa o lugar da grade da aba (mesmas classes .pix-* da casa).
//   htmlCurvaInteira(C, iSel, ctx)   ctx = { mapa: { d, transform, vb, aplicar(x, y) → [gx, gy] } | null, feita?: volta }
//
// ARRANJO (Flávio 10/11 15h1x: «não deveríamos ver bem grande o formato da frenagem realizada em gráfico (pressão -
// força) aplicadas e o ideal para aquela curva?»; 10/11 16h05: «formato da freada é melhor ver na vertical e como uma
// barra que engrossa e emagrece conforme a pressão. igual aos jogos de corrida de videogame.»):
//   ESQUERDA (a coluna larga) = FORMATO DA FREADA da curva escolhida: duas BARRAS EM PÉ na mesma escala — o carro sobe a
//     tela (linha de entrada embaixo) e a LARGURA da barra em cada metro é a força de freada (G do RaceBox; pressão de
//     pedal não vem na gravação). Verde = a MELHOR (a passagem dele de menor custo); laranja = a FEITA (a comparada
//     mais recente; os botões trocam), com o contorno tracejado da melhor por cima. PISOU · PICO · SOLTOU são riscos
//     que cortam a barra, com o metro, a força e a velocidade ao lado. Embaixo: o IDEAL TEÓRICO da curva e a tabela
//     melhor × feita × diferença.
//     O gráfico deitado (força × metros, com a velocidade no mesmo eixo e as outras comparadas ao fundo) que esta
//     barra substituiu está nos commits c16aa437f e 0957c5ece.
//   NOME (Flávio 10/11 15h48, na janela do Ponto ideal: «ponto ideal é um ponto teórico», não «o melhor ponto já passado
//     pelo piloto»): a barra verde é uma passagem REAL dele e por isso se chama MELHOR — nunca «ideal». O IDEAL TEÓRICO
//     (painel p1fast-ponto-ideal-teorico-1551 = A) é um PONTO calculado pelo Ponto ideal — G lateral no miolo + saída
//     do topo da curva G × saída, com no mínimo 5 voltas válidas — e aparece numa linha dourada própria (`t.ideal`):
//     os números quando já vale; «aprendendo: n de 5» ou «ainda não formam um topo» quando não.
//   DIREITA = o que já existia, menor: soma da volta + onde focar + mapa das pernas; embaixo o tempo perdido acumulado
//     e o cartão do pedaço que mais custa.
// Os gráficos ENCHEM a caixa em qualquer proporção de tela (TV 16:9, janela larga): linhas num SVG esticado (traço que
// não engrossa), textos e marcos em HTML por cima, posicionados em %.
// Cores da casa: verde #3FE08C = a passagem de menor custo (a melhor dele); laranja #FF8C42 = as passagens comparadas e o
// tempo perdido; dourado = seleção e o ideal teórico do Ponto ideal. Sem emoji, sem vermelho.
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
function quadro(o) {
  return '<div style="position:relative;min-height:0;min-width:0;' + o.caixa + '" data-ci="' + o.nome + '"' + (o.attr ? ' ' + o.attr : '') + '>' +
    '<div style="position:absolute;left:' + o.mL + 'px;right:' + o.mR + 'px;top:' + o.mT + 'px;bottom:' + o.mB + 'px">' +
    '<svg viewBox="0 0 1000 1000" preserveAspectRatio="none" style="position:absolute;left:0;top:0;width:100%;height:100%;overflow:visible" data-pix="' + o.nome + '">' + o.svg + '</svg>' +
    o.html + '</div></div>';
}
const rotuloY = (fy, txt) => '<span style="position:absolute;right:100%;top:' + pc(fy) + ';transform:translateY(-50%);margin-right:7px;font:11px ' + MONO + ';color:' + T3 + ';white-space:nowrap">' + txt + '</span>';
const rotuloX = (fx, txt) => '<span style="position:absolute;left:' + pc(fx) + ';top:100%;transform:translateX(-50%);margin-top:4px;font:11px ' + MONO + ';color:' + T3 + ';white-space:nowrap">' + txt + '</span>';

/** quem é a melhor (a passagem de menor custo) e quem é a feita nesta curva */
function papeis(t, feitaPedida) {
  const fr = t.freada, melhor = fr.passagens.find(p => p.ref), comps = fr.passagens.filter(p => !p.ref);
  const feita = comps.find(p => p.volta === feitaPedida) || comps.find(p => p.volta === fr.feita) || comps[comps.length - 1] || null;
  return { fr, melhor, comps, feita };
}

// ── A BARRA DA FREADA (Flávio 10/11 16h05: «na vertical e como uma barra que engrossa e emagrece conforme a pressão,
// igual aos jogos de corrida de videogame») — só escala de desenho, nenhuma conta de pista ──
const FOLGA_DEPOIS_M = 20;   // a barra acaba 20 m depois do «soltou» mais tardio das passagens da curva (o resto da janela é curva, não freada)
const MEIA_PISTA = 0.14;     // meia largura da pista de cada barra, em fração da largura do quadro: de borda a borda = o topo da escala (G)
const CENTRO = { melhor: 0.33, feita: 0.67, sozinha: 0.5 };
const AFASTA = 0.078;        // folga mínima entre dois rótulos de marco da mesma barra (fração da altura do quadro)

/**
 * fita simétrica em volta do eixo cx: sobe pela borda esquerda e desce pela direita; buraco na série = a fita fecha e
 * recomeça. A borda é uma curva suave que PASSA por todos os pontos medidos (um ponto a cada 2 m; Catmull-Rom → Bézier),
 * com os pontos de controle presos entre os dois vizinhos: entre duas medidas a barra nunca fica mais larga nem mais
 * fina que elas.
 */
function fita(pts, cx, meia, Y) {
  let d = '', seg = [];
  const borda = (P) => {
    let o = '';
    for (let k = 1; k < P.length; k++) {
      const a = P[k - 1], b = P[k], a0 = P[k - 2] || a, b1 = P[k + 1] || b;
      const lo = Math.min(a[0], b[0]), hi = Math.max(a[0], b[0]), pr = (v) => Math.max(lo, Math.min(hi, v));
      o += 'C' + sx(pr(a[0] + (b[0] - a0[0]) / 6)) + ' ' + sx(a[1] + (b[1] - a0[1]) / 6) + ' ' + sx(pr(b[0] - (b1[0] - a[0]) / 6)) + ' ' + sx(b[1] - (b1[1] - a[1]) / 6) +
        ' ' + sx(b[0]) + ' ' + sx(b[1]);
    }
    return o;
  };
  const fecha = () => {
    if (seg.length > 1) {
      const E = seg.map((p) => [cx - meia(p.f), Y(p.m)]), D = seg.slice().reverse().map((p) => [cx + meia(p.f), Y(p.m)]);
      d += 'M' + sx(E[0][0]) + ' ' + sx(E[0][1]) + borda(E) + 'L' + sx(D[0][0]) + ' ' + sx(D[0][1]) + borda(D) + 'Z';
    }
    seg = [];
  };
  for (const p of pts) { if (p.f == null) fecha(); else seg.push(p); }
  fecha();
  return d;
}

/**
 * O DESENHO GRANDE: uma barra em pé por passagem, na MESMA escala — o carro sobe a tela (linha de entrada embaixo, metros
 * para cima) e a LARGURA da barra em cada metro é a força de freada (G do RaceBox): engrossa quando ele aperta, emagrece
 * quando solta. Verde = a MELHOR (a passagem dele de menor custo); laranja = a FEITA, com o contorno tracejado da melhor por
 * cima para comparar no mesmo metro. PISOU · PICO · SOLTOU são riscos que cortam a barra, com o número ao lado (e a
 * velocidade em que ele pisou e soltou).
 */
function barraFreada(t, R) {
  const fr = R.fr, y0 = fr.deM;
  const y1 = Math.max(y0 + 10, Math.min(fr.ateM, Math.ceil((Math.max(...fr.passagens.map((p) => p.marcos.soltou.m)) + FOLGA_DEPOIS_M) / 10) * 10));
  const Y = (m) => 1 - (m - y0) / (y1 - y0);                       // entrada embaixo: mais metros = mais alto
  const topo = Math.max(1, Math.ceil(((fr.fMax == null ? 0.8 : fr.fMax) + 0.05) * 5) / 5);
  const meia = (f) => MEIA_PISTA * Math.max(0, Math.min(topo, f)) / topo;
  const naJanela = (p) => p.pts.filter((q) => q.m >= y0 - 1e-9 && q.m <= y1 + 1e-9);
  const pistas = R.feita
    ? [{ quem: 'melhor', nome: 'MELHOR', p: R.melhor, cor: VERDE, cx: CENTRO.melhor, lado: -1 }, { quem: 'feita', nome: 'FEITA', p: R.feita, cor: LARANJA, cx: CENTRO.feita, lado: 1 }]
    : [{ quem: 'melhor', nome: 'MELHOR', p: R.melhor, cor: VERDE, cx: CENTRO.sozinha, lado: -1 }];
  let chao = '', riscos = '', fitas = '', cortes = '', h = '';
  // grade de metros (vale para as duas barras): a linha de entrada marcada
  const pm = passo(y1 - y0, 6);
  for (let m = Math.ceil(y0 / pm) * pm; m <= y1 + 1e-9; m += pm) {
    const z = Math.abs(m) < 1e-9;
    chao += linhaH(Y(m), 'rgba(245,240,224,' + (z ? '.28' : '.06') + ')', z ? ' stroke-dasharray="2 4"' : '');
    h += rotuloY(Y(m), z ? 'entrada' : (m < 0 ? '−' : '') + n(m, 0) + ' m');
  }
  for (const L of pistas) {
    const fora = L.cx + L.lado * MEIA_PISTA, dentro = L.cx - L.lado * MEIA_PISTA, mk = L.p.marcos;
    // a pista: bordas = o topo da escala, tracejado = metade, eixo no meio
    chao += '<rect x="' + sx(L.cx - MEIA_PISTA) + '" y="0" width="' + sx(2 * MEIA_PISTA) + '" height="1000" fill="rgba(245,240,224,.024)" data-ci-pista="' + L.quem + '"/>' +
      linhaV(L.cx - MEIA_PISTA, 'rgba(245,240,224,.17)') + linhaV(L.cx + MEIA_PISTA, 'rgba(245,240,224,.17)') +
      linhaV(L.cx - MEIA_PISTA / 2, 'rgba(245,240,224,.08)', ' stroke-dasharray="2 6"') + linhaV(L.cx + MEIA_PISTA / 2, 'rgba(245,240,224,.08)', ' stroke-dasharray="2 6"') +
      linhaV(L.cx, 'rgba(245,240,224,.22)');
    h += '<b data-ci-cab-pista="' + L.quem + '" style="position:absolute;left:' + pc(L.cx) + ';bottom:100%;transform:translateX(-50%);margin-bottom:6px;font-size:12.5px;letter-spacing:.1em;white-space:nowrap;color:' + L.cor + '">' +
      L.nome + ' · V' + L.p.volta + '</b>';
    // a barra
    fitas += '<path d="' + fita(naJanela(L.p), L.cx, meia, Y) + '" fill="' + L.cor + '" fill-opacity=".84" stroke="' + L.cor + '" stroke-width="1.5" stroke-linejoin="round"' + NS +
      ' data-ci-linha="' + L.quem + '" data-ci-volta="' + L.p.volta + '"/>';
    if (L.quem === 'feita') {   // o contorno da melhor por cima da feita (traço escuro por baixo para aparecer sobre o laranja)
      const dM = fita(naJanela(R.melhor), L.cx, meia, Y);
      fitas += '<path d="' + dM + '" fill="none" stroke="' + FUNDO + '" stroke-opacity=".75" stroke-width="3.2" stroke-linejoin="round"' + NS + '/>' +
        '<path d="' + dM + '" fill="none" stroke="' + VERDE + '" stroke-width="1.5" stroke-dasharray="5 4" stroke-linejoin="round"' + NS + ' data-ci-linha="melhor-contorno" data-ci-volta="' + R.melhor.volta + '"/>';
    }
    // marcos: risco na altura do metro (corta a barra) e o rótulo do lado de fora; rótulos afastados para não encavalar
    const lista = [['pisou', mk.pisou.m, 'PISOU ' + n(mk.pisou.m, 0) + ' m', mk.pisou.kmh == null ? '' : n(mk.pisou.kmh, 0) + ' km/h', mk.pisou.fLinha]];
    if (mk.pico && mk.pico.f != null) lista.push(['pico', mk.pico.m, 'PICO ' + n(mk.pico.f, 2) + ' G', 'aos ' + n(mk.pico.m, 0) + ' m', mk.pico.fLinha == null ? mk.pico.f : mk.pico.fLinha]);
    lista.push(['soltou', mk.soltou.m, 'SOLTOU ' + n(mk.soltou.m, 0) + ' m', mk.soltou.kmh == null ? '' : n(mk.soltou.kmh, 0) + ' km/h', mk.soltou.fLinha]);
    const it = lista.map((x) => ({ qual: x[0], y: Math.max(0, Math.min(1, Y(x[1]))), txt: x[2], sub: x[3], fL: x[4] })).sort((a, b) => a.y - b.y);
    it.forEach((x, k) => { x.yr = Math.max(x.y, k ? it[k - 1].yr + AFASTA : 0.04); });
    for (let k = it.length - 1; k >= 0; k--) { const teto = k === it.length - 1 ? 0.96 : it[k + 1].yr - AFASTA; if (it[k].yr > teto) it[k].yr = teto; }
    for (const x of it) {
      riscos += '<path d="M' + sx(fora + L.lado * 0.012) + ' ' + sx(x.yr) + 'L' + sx(fora) + ' ' + sx(x.y) + 'L' + sx(dentro) + ' ' + sx(x.y) + '" fill="none" stroke="' + L.cor + '" stroke-opacity=".8" stroke-width="1.2"' +
        (x.qual === 'pico' ? '' : ' stroke-dasharray="3 3"') + NS + ' data-ci-risco="' + L.quem + '-' + x.qual + '"/>';
      const mf = x.fL == null ? 0 : meia(x.fL);
      if (mf > 0) cortes += '<line x1="' + sx(L.cx - mf) + '" x2="' + sx(L.cx + mf) + '" y1="' + sx(x.y) + '" y2="' + sx(x.y) + '" stroke="' + FUNDO + '" stroke-width="' + (x.qual === 'pico' ? 2.4 : 1.8) + '"' + NS + '/>';
      h += '<span data-ci-marco="' + L.quem + '-' + x.qual + '" style="position:absolute;top:' + pc(x.yr) + ';transform:translateY(-50%);' +
        (L.lado < 0 ? 'right:' + pc(1 - fora) + ';margin-right:14px;text-align:right;' : 'left:' + pc(fora) + ';margin-left:14px;text-align:left;') +
        'font:700 12px/15px \'Helvetica Neue\',sans-serif;letter-spacing:.04em;white-space:nowrap;color:' + L.cor + ';z-index:2">' + x.txt +
        (x.sub ? '<small style="display:block;font:400 11px/13px ' + MONO + ';letter-spacing:0;color:' + T2 + '">' + x.sub + '</small>' : '') + '</span>';
    }
  }
  // o que a largura quer dizer (e, com a feita na tela, de quem é o tracejado)
  h += '<span data-ci="barra-escala" style="position:absolute;left:0;top:100%;margin-top:5px;font-size:11px;color:' + T2 + ';white-space:nowrap">largura da barra = força de freada · de borda a borda = ' + n(topo, 1) + ' G</span>';
  if (R.feita) h += '<span data-ci="barra-contorno" style="position:absolute;right:0;top:100%;margin-top:5px;font-size:11px;color:' + T2 + ';white-space:nowrap">tracejado verde na feita = a melhor</span>';
  return quadro({ nome: 'ci-barra', caixa: 'flex:1 1 0', mL: 58, mR: 8, mT: 26, mB: 22, svg: chao + riscos + fitas + cortes, html: h,
    attr: 'data-ci-janela="' + y0 + ' ' + y1 + '" data-ci-topo="' + topo + '"' });
}

/** os números da freada: melhor × feita × diferença */
function tabelaFreada(t, R) {
  const fr = R.fr, I = R.melhor, F = R.feita, ig = fr.igual, d = F ? F.vsRef : null;
  const val = (v, casas, un) => (v == null ? '<span style="color:' + T3 + '">—</span>' : n(v, casas) + '<small style="font:400 10.5px \'Helvetica Neue\',sans-serif;color:' + T3 + ';margin-left:3px">' + un + '</small>');
  const sinal = (v, casas, un, ruido) => (v == null ? '<span style="color:' + T3 + '">—</span>' : Math.abs(v) <= ruido ? '<span style="color:' + T3 + ';font-weight:400">igual</span>' : sg(v, casas) + '<small style="font:400 10.5px \'Helvetica Neue\',sans-serif;color:' + T3 + ';margin-left:3px">' + un + '</small>');
  const metros = (v, fora) => (v == null ? '<span style="color:' + T3 + '">—</span>' : fora === false || Math.abs(v) <= ig.m ? '<span style="color:' + T3 + ';font-weight:400">no ponto</span>'
    : n(v, 0) + '<small style="font:400 10.5px \'Helvetica Neue\',sans-serif;color:' + T2 + ';margin-left:3px">m ' + (v < 0 ? 'antes' : 'depois') + '</small>');
  const col = [
    ['PISOU', 'da entrada', (p) => val(p.marcos.pisou.m, 0, 'm'), () => metros(d.pisouM, d.foraDoPonto)],
    ['ATAQUE', 'até 80% do pico', (p) => val(p.medidas.ataqueS, 2, 's'), () => sinal(d.ataqueS, 2, 's', ig.s)],
    ['PICO', 'força máxima', (p) => val(p.medidas.picoF, 2, 'G'), () => sinal(d.picoF, 2, 'G', 0.004)],
    ['FORÇA MÉDIA', 'na pressão', (p) => val(p.medidas.mediaF, 2, 'G'), () => sinal(d.mediaF, 2, 'G', 0.004)],
    ['NO FREIO', 'pisou → soltou', (p) => val(p.medidas.freioS, 2, 's'), () => sinal(d.freioS, 2, 's', ig.s)],
    ['SOLTOU', 'da entrada', (p) => val(p.marcos.soltou.m, 0, 'm'), () => metros(d.soltouM, null)],
    ['MAIS LENTO', 'mínima', (p) => val(p.marcos.minima ? p.marcos.minima.kmh : null, 1, 'km/h'), () => sinal(d.minimaKmh, 1, 'km/h', ig.kmh)],
  ];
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
  return h + '</div>';
}

const ONDE_NO_IDEAL = { faltou: 'faltou G', ponto: 'no ponto', passou: 'passou do ponto' };
/**
 * O IDEAL TEÓRICO da curva, numa linha dourada: um PONTO calculado pelo Ponto ideal (G lateral no miolo + saída do topo
 * da curva G × saída) — não é passagem real nem curva de força, por isso não vira barra. Sem voltas bastantes, diz
 * quantas já tem; aqui é só texto do pacote (`t.ideal`).
 */
function linhaIdeal(t) {
  const I = t.ideal; if (!I) return '';
  const it = (txt) => '<span style="white-space:nowrap">' + txt + '</span>', forte = (txt) => '<b style="font:700 13px ' + MONO + ';color:' + T1 + '">' + txt + '</b>';
  let corpo, estado;
  if (I.vale && I.gTopo != null && I.kmhTopo != null) {
    estado = 'vale';
    const u = I.ultima;
    corpo = it('G no miolo ' + forte(n(I.gTopo, 2))) + it('saída ' + forte(n(I.kmhTopo, 1)) + ' km/h') + (I.faixa ? it('faixa ' + n(I.faixa[0], 2) + '–' + n(I.faixa[1], 2) + ' G') : '') +
      (u && u.g != null && ONDE_NO_IDEAL[u.onde] ? it('V' + u.volta + ' fez ' + n(u.g, 2) + ' G: ' + ONDE_NO_IDEAL[u.onde] + (u.ganhoKmh > 0 ? ' (+' + n(u.ganhoKmh, 1) + ' km/h, estimativa)' : '')) : '');
  } else if (I.motivo === 'sem topo') {
    estado = 'sem-topo';
    corpo = it('as ' + I.n + ' voltas válidas ainda não formam um topo na curva G × saída');
  } else {
    estado = 'aprendendo';
    corpo = it('aprendendo: ' + (I.n == null ? 0 : I.n) + ' de ' + (I.minimo == null ? 5 : I.minimo) + ' voltas válidas com G nesta curva');
  }
  return '<div data-ci="ideal-teorico" data-ci-ideal="' + estado + '" style="display:flex;flex-wrap:wrap;align-items:baseline;gap:1px 16px;padding:5px 0 2px;border-top:1px solid rgba(245,240,224,.06);font-size:12px;color:' + T2 + '">' +
    '<b style="font-size:11px;letter-spacing:.1em;color:' + OURO + ';white-space:nowrap">IDEAL TEÓRICO DA CURVA</b>' + corpo + '</div>';
}

/** a caixa grande da esquerda: cabeçalho, quem é quem (e os botões da feita), as barras da freada, o ideal teórico e a tabela */
function caixaFreada(t, feitaPedida) {
  const cab = '<div class="pix-rot">Formato da freada · ' + esc(curto(t.nome)) + '<small>força medida pelo RaceBox (G) · pressão de pedal não vem na gravação</small></div>';
  if (!t.freada) return '<div class="pix-caixa" data-ci="freada">' + cab + '<div class="pix-nota" style="padding:14px">Sem a série de força desta curva para desenhar.</div></div>';
  const R = papeis(t, feitaPedida);
  const barra = (cor, op) => '<i style="display:inline-block;width:22px;height:4px;border-radius:2px;background:' + cor + ';opacity:' + (op || 1) + ';vertical-align:middle;margin-right:7px"></i>';
  let leg = '<div data-ci="quem" style="display:flex;align-items:center;flex-wrap:wrap;gap:4px 18px;font-size:12.5px;color:' + T2 + ';padding:2px 0 0">' +
    '<span>' + barra(VERDE) + '<b style="color:' + VERDE + ';letter-spacing:.06em">MELHOR · V' + R.melhor.volta + '</b> a passagem dele de menor custo nesta curva</span>';
  if (R.feita) {
    leg += '<span style="display:inline-flex;align-items:center;gap:6px">' + barra(LARANJA) + '<b style="color:' + LARANJA + ';letter-spacing:.06em">FEITA</b>' + R.comps.map(p =>
      '<button type="button" data-ci-feita="' + p.volta + '" data-volta="' + p.volta + '" style="font:600 12px ' + MONO + ';padding:2px 9px;border-radius:5px;cursor:pointer;border:1px solid ' +
      (p === R.feita ? LARANJA : 'rgba(245,240,224,.16)') + ';background:' + (p === R.feita ? 'rgba(255,140,66,.16)' : 'transparent') + ';color:' + (p === R.feita ? '#FFB27A' : T2) + '">V' + p.volta + '</button>').join('') + '</span>';
  } else leg += '<span style="color:' + T3 + '">Sem outra passagem com freada medida para comparar.</span>';
  leg += '<span data-ci="quem-regua" style="margin-left:auto;white-space:nowrap;font-size:11.5px;color:' + T3 + '">PISOU = força acima de ' + n(R.fr.guias.freioF, 2) + ' G · SOLTOU = abaixo de ' + n(R.fr.guias.soltouF, 2) + ' G</span></div>';
  return '<div class="pix-caixa" data-ci="freada" data-ci-melhor="' + R.melhor.volta + '" data-ci-feita-volta="' + (R.feita ? R.feita.volta : '') + '">' + cab + leg +
    barraFreada(t, R) + linhaIdeal(t) + tabelaFreada(t, R) + '</div>';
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
 *                       e, sem clique, a comparada mais recente) }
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
    (t.ok ? caixaFreada(t, feitaPedida) : '<div class="pix-caixa" data-ci="freada"><div class="pix-rot">Formato da freada · ' + esc(curto(t.nome)) + '</div>' + semT + '</div>') +
    '<div class="pix-dir" style="grid-template-rows:minmax(0,1fr) 204px">' +
      '<div class="pix-caixa pix-mapa"><div class="pix-rot">Onde o tempo vaza<small>faixa larga = perde mais · número = pedaço que mais custa (s)</small></div>' +
        resumo(C) + mapaDaCurva(C, i, ctx && ctx.mapa) + '</div>' +
      '<div class="pix-baixo" style="grid-template-columns:minmax(0,1fr) 250px">' +
        '<div class="pix-caixa"><div class="pix-rot">Tempo perdido (s)<small>acumulado até a freada de ' + esc(curto(t.ateNome)) + '</small></div>' + (temT ? graficoPerda(t, C.igualS, feitaVolta) : semT) + '</div>' +
        '<div class="pix-caixa pix-cartao" style="gap:6px">' + (temT ? cartao(t, C) : semT) + '</div></div>' +
    '</div></div>';
}

export default { htmlCurvaInteira };
