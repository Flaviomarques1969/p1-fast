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

// ── O PALCO DA FREADA (Flávio 10/11 16h05: «na vertical e como uma barra que engrossa e emagrece conforme a pressão,
// igual aos jogos de corrida de videogame»; 10/11 ~17h, ao ver a 1ª versão: «nossa que gráfico horrível. esqueça o padrão
// da tela gráfico que vc escolheu... faça algo premium») — só escala de desenho e texto, nenhuma conta de pista ──
const FOLGA_DEPOIS_M = 20;   // a barra acaba 20 m depois do «soltou» mais tardio das passagens da curva (o resto da janela é curva, não freada)
const MEIA = 0.47;           // meia largura da barra no topo da escala, em fração da largura do trilho: o trilho inteiro (94%) = o topo da escala (G)
const FINO = 0.012;          // força (G) abaixo da qual a barra não tem corpo (menos de 1 px): ali ela fecha em ponta
const AFASTA = 0.2;          // folga mínima entre dois números de marco do mesmo lado (fração da altura do palco)
const AREA_TOPO = 12, AREA_PE = 24;   // px: folga do trilho acima e abaixo da área medida (a mesma nas 3 colunas do palco)

// O estilo da caixa viaja com ela (a caixa larga as classes .pix-* da casa por ordem dele). Tamanhos em cqw: a letra e o
// trilho acompanham a largura da própria caixa (TV 16:9 do box ≈ 650 px; janela larga ≈ 980 px).
const ESTILO = '<style data-ci="estilo">' +
  ".cif{container-type:inline-size;position:relative;min-width:0;min-height:0;display:flex;flex-direction:column;padding:14px 20px 11px;border-radius:14px;overflow:hidden;" +
    "background:radial-gradient(70% 60% at 50% 42%,rgba(255,140,66,.055),rgba(255,140,66,0) 72%),linear-gradient(180deg,#0D0F15 0%,#06070B 100%);" +
    "border:1px solid rgba(245,240,224,.075);box-shadow:inset 0 1px 0 rgba(255,255,255,.055);font-family:'Inter','Helvetica Neue',sans-serif;font-variant-numeric:tabular-nums;color:" + T1 + "}" +
  ".cif[data-ci-feita-volta='']{background:radial-gradient(70% 60% at 50% 42%,rgba(63,224,140,.05),rgba(63,224,140,0) 72%),linear-gradient(180deg,#0D0F15 0%,#06070B 100%)}" +
  ".cif-topo{display:flex;align-items:baseline;justify-content:space-between;gap:16px;margin-bottom:9px}" +
  ".cif-tit{font-size:11.5px;font-weight:600;letter-spacing:.2em;text-transform:uppercase;color:" + T2 + ";white-space:nowrap}" +
  ".cif-tit b{font-weight:700;color:" + T1 + ";margin-left:12px;letter-spacing:.12em}" +
  ".cif-nota{font-size:11.5px;color:" + T3 + ";white-space:nowrap}" +
  ".cif-grade{display:grid;grid-template-columns:minmax(0,1fr) clamp(168px,29cqw,240px) minmax(0,1fr);--vao:clamp(24px,6cqw,72px)}" +
  ".cif-quem{align-items:center;margin-bottom:4px;min-height:26px}" +
  ".cif-lado{display:flex;align-items:center;gap:8px;white-space:nowrap}.cif-lado.e{justify-content:flex-end;padding-right:calc(var(--vao) + 8px)}.cif-lado.d{padding-left:calc(var(--vao) + 8px)}" +
  ".cif-id{display:inline-flex;align-items:center;gap:8px;font-size:12.5px;font-weight:700;letter-spacing:.2em;color:var(--c)}" +
  ".cif-id i{width:9px;height:9px;border-radius:50%;background:var(--c);box-shadow:0 0 10px var(--c)}" +
  ".cif-id b{font:600 13px " + MONO + ";letter-spacing:0;color:" + T1 + "}" +
  ".cif-v{font:600 12.5px " + MONO + ";padding:3px 11px;border-radius:999px;cursor:pointer;border:1px solid rgba(245,240,224,.15);background:transparent;color:" + T2 + "}" +
  ".cif-v.sel{border-color:rgba(255,140,66,.6);background:rgba(255,140,66,.15);color:#FFB886}" +
  ".cif-escala{display:flex;align-items:center;gap:8px;padding:0 3%;font:500 11.5px " + MONO + ";color:" + T2 + ";white-space:nowrap}" +
  ".cif-escala i{flex:1;height:7px;border-bottom:1px solid rgba(245,240,224,.22)}.cif-escala i:first-child{border-left:1px solid rgba(245,240,224,.22)}.cif-escala i:last-child{border-right:1px solid rgba(245,240,224,.22)}" +
  ".cif-palco{flex:1 1 0;min-height:0}" +
  ".cif-col,.cif-trilho{position:relative;min-width:0;min-height:0}" +
  ".cif-area{position:absolute;left:0;right:0;top:" + AREA_TOPO + "px;bottom:" + AREA_PE + "px}" +
  ".cif-capsula{position:absolute;left:0;right:0;top:-" + AREA_TOPO + "px;bottom:-10px;border-radius:18px;border:1px solid rgba(245,240,224,.085);" +
    "background:linear-gradient(180deg,rgba(245,240,224,.055),rgba(245,240,224,.02) 28%,rgba(245,240,224,.012));box-shadow:inset 0 1px 0 rgba(255,255,255,.07),inset 0 0 34px rgba(0,0,0,.6)}" +
  ".cif-svg{position:absolute;left:0;top:0;width:100%;height:100%;overflow:visible}" +
  ".cif-brilho{filter:blur(16px);opacity:.5}" +
  ".cif-pt{position:absolute;width:9px;height:9px;margin:-4.5px 0 0 -4.5px;border-radius:50%;background:" + FUNDO + ";border:2px solid var(--c);box-shadow:0 0 8px var(--c)}" +
  ".cif-ent{position:absolute;left:0;right:0;margin-top:5px;text-align:center;font-size:10.5px;font-weight:600;letter-spacing:.24em;color:" + T3 + "}" +
  ".cif-fio{position:absolute;background:var(--c);opacity:.5}.cif-fio.h{height:1px;width:var(--vao)}.cif-fio.v{width:1px}" +
  ".cif-col.e .cif-fio.h{right:0}.cif-col.e .cif-fio.v{right:var(--vao)}.cif-col.d .cif-fio.h{left:0}.cif-col.d .cif-fio.v{left:var(--vao)}" +
  ".cif-m{position:absolute;transform:translateY(-50%);white-space:nowrap}.cif-col.e .cif-m{right:calc(var(--vao) + 10px);text-align:right}.cif-col.d .cif-m{left:calc(var(--vao) + 10px);text-align:left}" +
  ".cif-m small{display:block;font-size:clamp(10.5px,1.2cqw,12.5px);font-weight:700;letter-spacing:.22em;color:var(--c)}" +
  ".cif-m b{display:block;font-size:clamp(25px,3.7cqw,40px);line-height:1.08;font-weight:700;letter-spacing:-.025em;color:" + T1 + "}" +
  ".cif-m.pico b{font-size:clamp(33px,5cqw,56px);line-height:1.02}" +
  ".cif-m b i{font-style:normal;font-size:.42em;font-weight:500;letter-spacing:0;color:" + T2 + ";margin-left:.28em}" +
  ".cif-m em{display:block;font-style:normal;font-size:clamp(12px,1.4cqw,14.5px);color:" + T2 + "}" +
  ".cif-so{position:absolute;left:calc(var(--vao) + 10px);right:0;top:42%;font-size:12.5px;line-height:1.4;color:" + T3 + "}" +
  ".cif-dif{margin-top:8px}" +
  ".cif-dif-t{font-size:11px;font-weight:600;letter-spacing:.2em;text-transform:uppercase;color:" + T3 + ";white-space:nowrap;margin-bottom:5px}.cif-dif-t b{font:700 12px " + MONO + ";letter-spacing:0}" +
  ".cif-dif-g{display:grid;grid-template-columns:repeat(5,minmax(0,1fr));border-top:1px solid rgba(245,240,224,.085)}" +
  ".cif-n{padding:7px 0 0 clamp(10px,1.5cqw,16px);border-left:1px solid rgba(245,240,224,.085);white-space:nowrap;min-width:0}.cif-n:first-child{border-left:0;padding-left:0}" +
  ".cif-n small{display:block;font-size:clamp(10.5px,1.15cqw,11.5px);font-weight:600;letter-spacing:.2em;color:" + T2 + "}" +
  ".cif-n b{display:block;font-size:clamp(21px,2.75cqw,29px);line-height:1.18;font-weight:700;letter-spacing:-.02em;color:" + T1 + "}" +
  ".cif-n b i{font-style:normal;font-size:.5em;font-weight:500;letter-spacing:0;color:" + T2 + ";margin-left:.3em}" +
  ".cif-n b.q{font-weight:500;color:" + T2 + ";letter-spacing:0;font-size:clamp(17px,2.1cqw,22px);line-height:1.5}" +
  ".cif-n em{display:block;font:500 12px " + MONO + ";font-style:normal;color:" + T3 + "}.cif-n em u{text-decoration:none}" +
  ".cif-ideal{display:flex;flex-wrap:wrap;align-items:baseline;gap:1px 16px;margin-top:8px;padding-top:6px;border-top:1px solid rgba(245,240,224,.085);font-size:12.5px;color:" + T2 + "}" +
  ".cif-ideal>b{font-size:11px;font-weight:700;letter-spacing:.2em;color:" + OURO + ";white-space:nowrap}.cif-ideal span{white-space:nowrap}.cif-ideal span b{font:700 13px " + MONO + ";color:" + T1 + "}" +
  ".cif-pe{margin-top:5px;font-size:11px;line-height:1.35;color:" + T3 + "}" +
  '</style>';

/**
 * a FORMA da barra: simétrica em volta do eixo cx, sobe pela borda esquerda e desce pela direita. Só tem corpo onde a
 * força passa de FINO; cada trecho com corpo começa e acaba em ponta (no ponto vizinho, de largura ~0), e um buraco na
 * série fecha o trecho. A borda é uma curva suave que PASSA por todos os pontos (um a cada 2 m; Catmull-Rom → Bézier),
 * com os pontos de controle presos entre os dois vizinhos: entre dois pontos a barra nunca fica mais larga nem mais fina
 * que eles.
 */
function fita(pts, campo, cx, meia, Y) {
  let d = '', seg = null;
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
    if (seg && seg.length > 1) {
      const E = seg.map((p) => [cx - meia(p[campo]), Y(p.m)]), D = seg.slice().reverse().map((p) => [cx + meia(p[campo]), Y(p.m)]);
      d += 'M' + sx(E[0][0]) + ' ' + sx(E[0][1]) + borda(E) + 'L' + sx(D[0][0]) + ' ' + sx(D[0][1]) + borda(D) + 'Z';
    }
    seg = null;
  };
  for (let k = 0; k < pts.length; k++) {
    const p = pts[k], v = p[campo];
    if (v != null && v > FINO) {
      if (!seg) { seg = []; const antes = pts[k - 1]; if (antes && antes[campo] != null) seg.push(antes); }
      seg.push(p);
    } else if (seg) { if (v != null) seg.push(p); fecha(); }
  }
  fecha();
  return d;
}

/** metros com sinal (antes da linha de entrada = negativo) */
const mt = (m) => (m < 0 ? '−' : '') + n(m, 0);

/**
 * O PALCO: UMA barra em pé no centro, dentro de um trilho — o carro sobe a tela (linha de entrada embaixo) e a LARGURA
 * da barra em cada metro é a força de freada (G do RaceBox, na forma alisada `fs` do pacote): engrossa quando ele aperta,
 * emagrece quando solta. A barra cheia é a FEITA (laranja); a MELHOR é o contorno verde por cima, no mesmo eixo e na
 * mesma escala — onde o verde sobra para fora, a melhor freou mais forte naquele metro. Sem feita para comparar, a barra
 * cheia é a própria MELHOR (verde). PISOU · PICO · SOLTOU: um ponto na borda da barra e um fio até o número grande — os
 * da melhor à esquerda, os da feita à direita. Os números são os MEDIDOS (a forma alisada é só a largura desenhada).
 */
function palcoFreada(t, R) {
  const fr = R.fr, y0 = fr.deM;
  const y1 = Math.max(y0 + 10, Math.min(fr.ateM, Math.ceil((Math.max(...fr.passagens.map((p) => p.marcos.soltou.m)) + FOLGA_DEPOIS_M) / 10) * 10));
  const Y = (m) => 1 - (m - y0) / (y1 - y0);                       // entrada embaixo: mais metros = mais alto
  const topo = Math.max(1, Math.ceil(((fr.fMax == null ? 0.8 : fr.fMax) + 0.05) * 5) / 5);
  const meia = (f) => MEIA * Math.max(0, Math.min(topo, f == null ? 0 : f)) / topo;
  const naJanela = (p) => p.pts.filter((q) => q.m >= y0 - 1e-9 && q.m <= y1 + 1e-9);
  const lados = [{ quem: 'melhor', p: R.melhor, cor: VERDE, lado: -1 }].concat(R.feita ? [{ quem: 'feita', p: R.feita, cor: LARANJA, lado: 1 }] : []);
  const cheia = R.feita ? lados[1] : lados[0];
  // o trilho: marcas de 10 m nas duas bordas (mais compridas a cada 50 m), eixo no meio e a linha de entrada
  let chao = '<line x1="500" x2="500" y1="0" y2="1000" stroke="rgba(245,240,224,.10)"' + NS + '/>';
  for (let m = Math.ceil(y0 / 10) * 10; m <= y1 + 1e-9; m += 10) {
    const c = m % 50 === 0 ? 46 : 20, y = sx(Y(m));
    chao += '<path d="M0 ' + y + 'H' + c + 'M' + (1000 - c) + ' ' + y + 'H1000" stroke="rgba(245,240,224,' + (m % 50 === 0 ? '.26' : '.13') + ')" fill="none"' + NS + ' data-ci-marca="' + m + '"/>';
  }
  const temEntrada = y0 <= 0 && y1 >= 0;
  if (temEntrada) chao += '<line x1="0" x2="1000" y1="' + sx(Y(0)) + '" y2="' + sx(Y(0)) + '" stroke="rgba(245,240,224,.34)"' + NS + ' data-ci="barra-entrada"/>';
  // a barra cheia (com brilho por baixo) e, com a feita na tela, o contorno da melhor por cima
  const dCheia = fita(naJanela(cheia.p), 'fs', 0.5, meia, Y), claro = cheia.quem === 'feita' ? '#FFD0A6' : '#B9F7D5';
  const grad = '<defs><linearGradient id="cif-g" x1="0" x2="1" y1="0" y2="0"><stop offset="0" stop-color="' + cheia.cor + '" stop-opacity=".58"/><stop offset=".5" stop-color="' + claro + '" stop-opacity=".97"/>' +
    '<stop offset="1" stop-color="' + cheia.cor + '" stop-opacity=".58"/></linearGradient></defs>';
  let formas = '<path d="' + dCheia + '" fill="url(#cif-g)" stroke="' + cheia.cor + '" stroke-width="1.4" stroke-linejoin="round"' + NS + ' data-ci-linha="' + cheia.quem + '" data-ci-volta="' + cheia.p.volta + '"/>';
  let brilho = '<path d="' + dCheia + '" fill="' + cheia.cor + '"/>';
  if (R.feita) {
    const dM = fita(naJanela(R.melhor), 'fs', 0.5, meia, Y);
    formas = '<path d="' + dM + '" fill="' + VERDE + '" fill-opacity=".10" data-ci-vulto="melhor"/>' + formas +
      '<path d="' + dM + '" fill="none" stroke="' + FUNDO + '" stroke-opacity=".55" stroke-width="4" stroke-linejoin="round"' + NS + '/>' +
      '<path d="' + dM + '" fill="none" stroke="' + VERDE + '" stroke-width="2" stroke-linejoin="round"' + NS + ' data-ci-linha="melhor" data-ci-volta="' + R.melhor.volta + '"/>';
  }
  // marcos: ponto na borda da barra, fio até fora do trilho e o número grande ao lado (afastados para não encavalar)
  let fios = '', pontos = '';
  const col = { melhor: '', feita: '' };
  for (const L of lados) {
    const mk = L.p.marcos, lista = [];
    lista.push({ qual: 'pisou', m: mk.pisou.m, rot: 'PISOU', num: mt(mk.pisou.m), un: 'm', sub: mk.pisou.kmh == null ? '' : 'a ' + n(mk.pisou.kmh, 0) + ' km/h', fL: mk.pisou.fsLinha });
    if (mk.pico && mk.pico.f != null) lista.push({ qual: 'pico', m: mk.pico.m, rot: 'PICO', num: n(mk.pico.f, 2), un: 'G', sub: 'aos ' + mt(mk.pico.m) + ' m', fL: mk.pico.fsLinha });
    lista.push({ qual: 'soltou', m: mk.soltou.m, rot: 'SOLTOU', num: mt(mk.soltou.m), un: 'm', sub: mk.soltou.kmh == null ? '' : 'a ' + n(mk.soltou.kmh, 0) + ' km/h', fL: mk.soltou.fsLinha });
    const it = lista.map((x) => ({ ...x, y: Math.max(0, Math.min(1, Y(x.m))) })).sort((a, b) => a.y - b.y);
    it.forEach((x, k) => { x.yr = Math.max(x.y, k ? it[k - 1].yr + AFASTA : 0.1); });
    for (let k = it.length - 1; k >= 0; k--) { const teto = k === it.length - 1 ? 0.9 : it[k + 1].yr - AFASTA; if (it[k].yr > teto) it[k].yr = teto; }
    for (const x of it) {
      const bx = 0.5 + L.lado * meia(x.fL);                    // a borda da forma na altura do marco
      fios += '<line x1="' + sx(L.lado < 0 ? 0 : 1) + '" x2="' + sx(bx) + '" y1="' + sx(x.y) + '" y2="' + sx(x.y) + '" stroke="' + L.cor + '" stroke-opacity=".5"' + NS + ' data-ci-risco="' + L.quem + '-' + x.qual + '"/>';
      pontos += '<i class="cif-pt" style="--c:' + L.cor + ';left:' + pc(bx) + ';top:' + pc(x.y) + '" data-ci-ponto="' + L.quem + '-' + x.qual + '"></i>';
      col[L.quem] += '<i class="cif-fio h" style="--c:' + L.cor + ';top:' + pc(x.y) + '"></i>' +
        (Math.abs(x.yr - x.y) > 0.004 ? '<i class="cif-fio v" style="--c:' + L.cor + ';top:' + pc(Math.min(x.y, x.yr)) + ';height:' + pc(Math.abs(x.yr - x.y)) + '"></i>' : '') +
        '<div class="cif-m' + (x.qual === 'pico' ? ' pico' : '') + '" style="--c:' + L.cor + ';top:' + pc(x.yr) + '" data-ci-marco="' + L.quem + '-' + x.qual + '"><small>' + x.rot + '</small><b>' + x.num + '<i>' + x.un + '</i></b>' +
        (x.sub ? '<em>' + x.sub + '</em>' : '') + '</div>';
    }
  }
  const svg = (cls, miolo, attr) => '<svg class="cif-svg' + (cls ? ' ' + cls : '') + '" viewBox="0 0 1000 1000" preserveAspectRatio="none"' + (attr || '') + '>' + miolo + '</svg>';
  return '<div class="cif-grade cif-palco" data-ci="ci-barra" data-ci-janela="' + y0 + ' ' + y1 + '" data-ci-topo="' + topo + '" data-ci-meia="' + MEIA + '">' +
    '<div class="cif-col e"><div class="cif-area">' + col.melhor + '</div></div>' +
    '<div class="cif-trilho"><div class="cif-area"><div class="cif-capsula"></div>' + svg('cif-brilho', brilho, ' aria-hidden="true"') + svg('', grad + chao + formas + fios, ' data-pix="ci-barra"') + pontos +
      (temEntrada ? '<span class="cif-ent" style="top:' + pc(Y(0)) + '" data-ci="barra-entrada-nome">ENTRADA</span>' : '') + '</div></div>' +
    '<div class="cif-col d"><div class="cif-area">' + (R.feita ? col.feita : '<div class="cif-so" data-ci="sem-feita">Sem outra passagem com freada medida para comparar.</div>') + '</div></div>' +
    '</div>';
}

/** os números-chave da freada: a diferença da feita para a melhor em destaque e, embaixo, melhor → feita */
function numerosFreada(t, R) {
  const fr = R.fr, I = R.melhor, F = R.feita, ig = fr.igual, d = F ? F.vsRef : null;
  const vazio = '<b class="q">—</b>';
  const val = (v, casas, un) => (v == null ? vazio : '<b>' + n(v, casas) + '<i>' + un + '</i></b>');
  const sinal = (v, casas, un, ruido) => (v == null ? vazio : Math.abs(v) <= ruido ? '<b class="q">igual</b>' : '<b>' + sg(v, casas) + '<i>' + un + '</i></b>');
  const metros = (v, fora) => (v == null ? vazio : fora === false || Math.abs(v) <= ig.m ? '<b class="q">no ponto</b>' : '<b>' + n(v, 0) + '<i>m ' + (v < 0 ? 'antes' : 'depois') + '</i></b>');
  const par = (a, b, casas, un) => (a == null || b == null ? '' : '<em><u style="color:' + VERDE + '">' + a + '</u> → <u style="color:' + LARANJA + '">' + b + '</u>' + (un ? ' ' + un : '') + '</em>');
  const min = (p) => (p.marcos.minima ? p.marcos.minima.kmh : null), tx = (v, casas) => (v == null ? null : n(v, casas));
  const col = [
    ['pisou', 'PISOU', (p) => p.marcos.pisou.m, 0, 'm', () => metros(d.pisouM, d.foraDoPonto)],
    ['ataque', 'ATAQUE', (p) => p.medidas.ataqueS, 2, 's', () => sinal(d.ataqueS, 2, 's', ig.s)],
    ['pico', 'PICO', (p) => p.medidas.picoF, 2, 'G', () => sinal(d.picoF, 2, 'G', 0.004)],
    ['freio', 'NO FREIO', (p) => p.medidas.freioS, 2, 's', () => sinal(d.freioS, 2, 's', ig.s)],
    ['minima', 'VEL. MÍNIMA', min, 1, 'km/h', () => sinal(d.minimaKmh, 1, 'km/h', ig.kmh)],
  ];
  let h = '<div class="cif-dif" data-ci="numeros-freada"><div class="cif-dif-t" data-ci="numeros-titulo">' +
    (F ? 'A feita <b style="color:' + LARANJA + '">V' + F.volta + '</b> contra a melhor <b style="color:' + VERDE + '">V' + I.volta + '</b>' : 'A melhor <b style="color:' + VERDE + '">V' + I.volta + '</b>') + '</div><div class="cif-dif-g">';
  for (const c of col) {
    const a = c[2](I), b = F ? c[2](F) : null;
    h += '<div class="cif-n" data-ci-num="' + c[0] + '"><small>' + c[1] + '</small>' + (F ? c[5]() + par(tx(a, c[3]), tx(b, c[3]), c[3], c[0] === 'minima' ? '' : c[4]) : val(a, c[3], c[4])) + '</div>';
  }
  return h + '</div></div>';
}

const ONDE_NO_IDEAL = { faltou: 'faltou G', ponto: 'no ponto', passou: 'passou do ponto' };
/**
 * O IDEAL TEÓRICO da curva, numa linha dourada: um PONTO calculado pelo Ponto ideal (G lateral no miolo + saída do topo
 * da curva G × saída) — não é passagem real nem curva de força, por isso não vira barra. Sem voltas bastantes, diz
 * quantas já tem; aqui é só texto do pacote (`t.ideal`).
 */
function linhaIdeal(t) {
  const I = t.ideal; if (!I) return '';
  const it = (txt) => '<span>' + txt + '</span>', forte = (txt) => '<b>' + txt + '</b>';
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
  return '<div data-ci="ideal-teorico" data-ci-ideal="' + estado + '" class="cif-ideal"><b>IDEAL TEÓRICO DA CURVA</b>' + corpo + '</div>';
}

/** a caixa grande da esquerda: título, quem é quem (e os botões da feita), o palco da barra, os números-chave, o ideal teórico e a nota */
function caixaFreada(t, feitaPedida) {
  const tit = '<span class="cif-tit">Formato da freada<b>' + esc(t.nome) + '</b></span>';
  if (!t.freada) return '<div class="cif" data-ci="freada" data-ci-feita-volta="">' + ESTILO + '<div class="cif-topo">' + tit + '</div><div class="cif-pe" style="padding:14px 0;font-size:13px">Sem a série de força desta curva para desenhar.</div></div>';
  const R = papeis(t, feitaPedida), g = R.fr.guias;
  const topo = '<div class="cif-topo">' + tit + '<span class="cif-nota" data-ci="barra-nota">largura da barra = força de freada (G)' + (g.alisaM ? ' · forma alisada em ' + n(g.alisaM, 0) + ' m' : '') + '</span></div>';
  const quem = '<div class="cif-grade cif-quem" data-ci="quem">' +
    '<div class="cif-lado e"><span class="cif-id" style="--c:' + VERDE + '"><i></i>MELHOR<b>V' + R.melhor.volta + '</b></span></div>' +
    '<div class="cif-escala" data-ci="barra-escala"><i></i><span>' + n(Math.max(1, Math.ceil(((R.fr.fMax == null ? 0.8 : R.fr.fMax) + 0.05) * 5) / 5), 1) + ' G</span><i></i></div>' +
    '<div class="cif-lado d">' + (R.feita ? '<span class="cif-id" style="--c:' + LARANJA + '"><i></i>FEITA</span>' + R.comps.map(p =>
      '<button type="button" class="cif-v' + (p === R.feita ? ' sel' : '') + '" data-ci-feita="' + p.volta + '" data-volta="' + p.volta + '">V' + p.volta + '</button>').join('') : '') + '</div></div>';
  const pe = '<div class="cif-pe" data-ci="quem-regua">MELHOR = a passagem dele de menor custo nesta curva · PISOU = força acima de ' + n(g.freioF, 2) + ' G · SOLTOU = abaixo de ' + n(g.soltouF, 2) +
    ' G · ATAQUE = tempo até 80% do pico · o carro não grava pressão de pedal</div>';
  return '<div class="cif" data-ci="freada" data-ci-melhor="' + R.melhor.volta + '" data-ci-feita-volta="' + (R.feita ? R.feita.volta : '') + '">' + ESTILO + topo + quem +
    palcoFreada(t, R) + numerosFreada(t, R) + linhaIdeal(t) + pe + '</div>';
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
    (t.ok ? caixaFreada(t, feitaPedida) : '<div class="cif" data-ci="freada" data-ci-feita-volta="">' + ESTILO + '<div class="cif-topo"><span class="cif-tit">Formato da freada<b>' + esc(t.nome) + '</b></span></div>' + semT + '</div>') +
    '<div class="pix-dir" style="grid-template-rows:minmax(0,1fr) 204px">' +
      '<div class="pix-caixa pix-mapa"><div class="pix-rot">Onde o tempo vaza<small>faixa larga = perde mais · número = pedaço que mais custa (s)</small></div>' +
        resumo(C) + mapaDaCurva(C, i, ctx && ctx.mapa) + '</div>' +
      '<div class="pix-baixo" style="grid-template-columns:minmax(0,1fr) 250px">' +
        '<div class="pix-caixa"><div class="pix-rot">Tempo perdido (s)<small>acumulado até a freada de ' + esc(curto(t.ateNome)) + '</small></div>' + (temT ? graficoPerda(t, C.igualS, feitaVolta) : semT) + '</div>' +
        '<div class="pix-caixa pix-cartao" style="gap:6px">' + (temT ? cartao(t, C) : semT) + '</div></div>' +
    '</div></div>';
}

export default { htmlCurvaInteira };
