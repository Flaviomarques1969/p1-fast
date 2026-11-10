// ============================================================================
// curva-inteira-tela.js — SÓ DESENHO do componente «Curva inteira» da aba Ponto ideal (TV do navegador), 10/11/2026.
// A conta mora em cerebro/cerebro-curva-inteira.js (analisarCurvaInteira); aqui nenhuma conta de pista: só escala de
// gráfico e texto. Devolve o HTML que ocupa o lugar da grade da aba (mesmas classes .pix-* da casa).
//   htmlCurvaInteira(C, iSel, ctx)   ctx = { mapa: { d, transform, vb, aplicar(x, y) → [gx, gy] } | null }
// Cores da casa: verde #3FE08C = a passagem de menor custo (referência); laranja #FF8C42 = as passagens comparadas e
// o tempo perdido; dourado = seleção. Sem emoji, sem vermelho.
// ============================================================================

const VERDE = '#3FE08C', LARANJA = '#FF8C42', OURO = '#D4AF37', T1 = '#F5F0E0', T2 = 'rgba(245,240,224,.62)', T3 = 'rgba(245,240,224,.38)';
const FUNDO_PERNA = { freada: 'rgba(245,240,224,.045)', meio: 'rgba(212,175,55,.075)', saida: 'rgba(56,188,255,.06)' };
const ROTULO = { freada: 'FREADA', meio: 'MEIO', saida: 'SAÍDA + RETA' };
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

/** degraus «bonitos» do eixo */
function passo(faixa, alvo) {
  const bruto = faixa / Math.max(1, alvo), p10 = Math.pow(10, Math.floor(Math.log10(bruto))), r = bruto / p10;
  return (r <= 1 ? 1 : r <= 2 ? 2 : r <= 5 ? 5 : 10) * p10;
}

function faixasDasPernas(t, X, yTopo, alt, eloPerna) {
  const L = t.limites, lim = { freada: [L.iniM, L.soltouM], meio: [L.soltouM, L.retomadaM], saida: [L.retomadaM, L.fimM] };
  let s = '';
  for (const q of PERNAS) {
    const x0 = X(lim[q][0]), x1 = X(lim[q][1]), w = Math.max(0, x1 - x0);
    s += '<rect x="' + f1(x0) + '" y="' + yTopo + '" width="' + f1(w) + '" height="' + alt + '" fill="' + FUNDO_PERNA[q] + '"' +
      (q === eloPerna ? ' stroke="' + LARANJA + '" stroke-opacity=".55" stroke-width="1"' : '') + '/>';
    if (w >= 34) s += '<text x="' + f1(x0 + w / 2) + '" y="' + (yTopo + 12) + '" text-anchor="middle" font-size="10.5" letter-spacing=".12em" fill="' + (q === eloPerna ? LARANJA : T3) + '" font-weight="600">' + (w >= 78 ? ROTULO[q] : q === 'saida' ? 'SAÍDA' : ROTULO[q]) + '</text>';
  }
  return s;
}

/** gráfico 1: velocidade na janela — referência verde por cima das comparadas laranja, com os 3 marcos de cada uma */
function graficoVelocidade(t) {
  const W = 617, H = 318, ML = 40, MR = 12, MT = 8, MB = 26;
  const L = t.limites, x0 = L.iniM, x1 = L.fimM;
  const X = (m) => ML + (m - x0) / (x1 - x0) * (W - ML - MR);
  const todos = t.series.flatMap(s => s.pts.map(p => p.kmh)).filter(v => v != null);
  if (!todos.length) return '<div class="pix-nota">Sem velocidade nesta janela.</div>';
  const pk = passo(Math.max(...todos) - Math.min(...todos), 5);
  const k0 = Math.floor((Math.min(...todos) - 2) / pk) * pk, k1 = Math.ceil((Math.max(...todos) + 2) / pk) * pk;
  const Y = (k) => MT + (k1 - k) / (k1 - k0) * (H - MT - MB);
  let s = '<svg class="pix-svg" viewBox="0 0 ' + W + ' ' + H + '" preserveAspectRatio="xMidYMid meet" data-pix="ci-velocidade">';
  s += faixasDasPernas(t, X, MT, H - MT - MB, t.elo ? t.elo.perna : null);
  for (let k = k0; k <= k1 + 1e-9; k += pk) s += '<line x1="' + ML + '" x2="' + (W - MR) + '" y1="' + f1(Y(k)) + '" y2="' + f1(Y(k)) + '" stroke="rgba(245,240,224,.07)"/>' +
    '<text x="' + (ML - 6) + '" y="' + f1(Y(k) + 3.5) + '" text-anchor="end" font-size="11" fill="' + T3 + '">' + Math.round(k) + '</text>';
  const pm = passo(x1 - x0, 7);
  for (let m = Math.ceil(x0 / pm) * pm; m <= x1; m += pm) s += '<text x="' + f1(X(m)) + '" y="' + (H - 9) + '" text-anchor="middle" font-size="11" fill="' + T3 + '">' + (m === 0 ? 'entrada' : Math.round(m) + ' m') + '</text>';
  const linha = (pts) => pts.filter(p => p.kmh != null).map((p, i) => (i ? 'L' : 'M') + f1(X(p.m)) + ' ' + f1(Y(p.kmh))).join('');
  const kmhEm = (sr, m) => { let b = null; for (const p of sr.pts) if (p.kmh != null && (b == null || Math.abs(p.m - m) < Math.abs(b.m - m))) b = p; return b ? b.kmh : null; };
  const marcos = (sr, mk, cor, r) => {
    let g = '';
    const pt = (m, forma) => {
      if (m == null || m < x0 || m > x1) return; const k = kmhEm(sr, m); if (k == null) return; const x = X(m), y = Y(k);
      g += forma === 'pisou' ? '<circle cx="' + f1(x) + '" cy="' + f1(y) + '" r="' + r + '" fill="#02030A" stroke="' + cor + '" stroke-width="1.8"/>'
        : forma === 'minima' ? '<rect x="' + f1(x - r) + '" y="' + f1(y - r) + '" width="' + 2 * r + '" height="' + 2 * r + '" transform="rotate(45 ' + f1(x) + ' ' + f1(y) + ')" fill="' + cor + '"/>'
        : '<path d="M' + f1(x - r - 1) + ' ' + f1(y + r) + 'L' + f1(x + r + 1) + ' ' + f1(y + r) + 'L' + f1(x) + ' ' + f1(y - r - 1.5) + 'Z" fill="' + cor + '"/>';
    };
    pt(mk.pisouM, 'pisou'); pt(mk.minimaM, 'minima'); pt(mk.retomadaM, 'retomada');
    return g;
  };
  const ref = t.series.find(q => q.ref), comps = t.series.filter(q => !q.ref);
  for (const sr of comps) {
    const p = t.passagens.find(q => q.volta === sr.volta);
    s += '<path d="' + linha(sr.pts) + '" fill="none" stroke="' + LARANJA + '" stroke-width="1.5" stroke-opacity=".85"/>' + (p ? marcos(sr, p.marcos, LARANJA, 3) : '');
  }
  if (ref) s += '<path d="' + linha(ref.pts) + '" fill="none" stroke="' + VERDE + '" stroke-width="2.2"/>' + marcos(ref, t.marcosRef, VERDE, 4);
  // legenda dos marcos (canto de baixo à direita, por cima da reta)
  const lx = W - MR - 256, ly = H - MB - 14;
  s += '<g font-size="11" fill="' + T2 + '"><circle cx="' + lx + '" cy="' + ly + '" r="3.4" fill="#02030A" stroke="' + T1 + '" stroke-width="1.6"/><text x="' + (lx + 8) + '" y="' + (ly + 3.8) + '">pisou</text>' +
    '<rect x="' + (lx + 54) + '" y="' + (ly - 3) + '" width="6" height="6" transform="rotate(45 ' + (lx + 57) + ' ' + ly + ')" fill="' + T1 + '"/><text x="' + (lx + 66) + '" y="' + (ly + 3.8) + '">mais lento</text>' +
    '<path d="M' + (lx + 134) + ' ' + (ly + 3.5) + 'L' + (lx + 142) + ' ' + (ly + 3.5) + 'L' + (lx + 138) + ' ' + (ly - 4.5) + 'Z" fill="' + T1 + '"/><text x="' + (lx + 148) + '" y="' + (ly + 3.8) + '">voltou a acelerar</text></g>';
  return s + '</svg>';
}

/** gráfico 2: tempo perdido acumulado contra a referência (a linha sobe onde o tempo vaza) */
function graficoPerda(t, igualS) {
  const W = 320, H = 318, ML = 40, MR = 64, MT = 8, MB = 26;
  const L = t.limites, x0 = L.iniM, x1 = L.fimM;
  const X = (m) => ML + (m - x0) / (x1 - x0) * (W - ML - MR);
  const comps = t.series.filter(q => !q.ref);
  const todos = comps.flatMap(s => s.pts.map(p => p.dS)).filter(v => v != null);
  if (!todos.length) return '<div class="pix-nota">Sem passagem para comparar com a melhor.</div>';
  const lo = Math.min(0, ...todos), hi = Math.max(igualS * 2, ...todos), ps = passo(hi - lo, 5);
  const s0 = Math.floor(lo / ps) * ps, s1 = Math.ceil(hi / ps) * ps;
  const Y = (v) => MT + (s1 - v) / (s1 - s0) * (H - MT - MB);
  let s = '<svg class="pix-svg" viewBox="0 0 ' + W + ' ' + H + '" preserveAspectRatio="xMidYMid meet" data-pix="ci-perda">';
  s += faixasDasPernas(t, X, MT, H - MT - MB, t.elo ? t.elo.perna : null);
  for (let v = s0; v <= s1 + 1e-9; v += ps) s += '<line x1="' + ML + '" x2="' + (W - MR) + '" y1="' + f1(Y(v)) + '" y2="' + f1(Y(v)) + '" stroke="rgba(245,240,224,.07)"/>' +
    '<text x="' + (ML - 6) + '" y="' + f1(Y(v) + 3.5) + '" text-anchor="end" font-size="11" fill="' + T3 + '">' + (Math.abs(v) < 1e-9 ? '0' : sg(v, ps < 0.1 ? 2 : 1)) + '</text>';
  s += '<line x1="' + ML + '" x2="' + (W - MR) + '" y1="' + f1(Y(0)) + '" y2="' + f1(Y(0)) + '" stroke="' + VERDE + '" stroke-width="1.6"/>';
  const ref = t.series.find(q => q.ref);
  const pm = passo(x1 - x0, 4);
  for (let m = Math.ceil(x0 / pm) * pm; m <= x1; m += pm) s += '<text x="' + f1(X(m)) + '" y="' + (H - 9) + '" text-anchor="middle" font-size="11" fill="' + T3 + '">' + (m === 0 ? 'entrada' : Math.round(m) + ' m') + '</text>';
  // rótulos do fim sem encavalar: do maior para o menor, com 12 de folga
  const fins = comps.map(sr => { const u = sr.pts.filter(p => p.dS != null).pop(); return u ? { sr, u, y: Y(u.dS) } : null; }).filter(Boolean).concat([{ zero: true, y: Y(0) }]).sort((a, b) => a.y - b.y);
  for (let k = 1; k < fins.length; k++) if (fins[k].y - fins[k - 1].y < 13) fins[k].y = fins[k - 1].y + 13;
  for (const sr of comps) s += '<path d="' + sr.pts.filter(p => p.dS != null).map((p, i) => (i ? 'L' : 'M') + f1(X(p.m)) + ' ' + f1(Y(p.dS))).join('') + '" fill="none" stroke="' + LARANJA + '" stroke-width="1.8" stroke-opacity=".9"/>';
  for (const f of fins) s += '<text x="' + (W - MR + 4) + '" y="' + f1(f.y + 3.8) + '" font-size="11" fill="' + (f.zero ? VERDE : LARANJA) + '" font-weight="600">' + (f.zero ? 'V' + (ref ? ref.volta : t.refVolta) : 'V' + f.sr.volta + ' ' + sg(f.u.dS, 2)) + '</text>';
  return s + '</svg>';
}

/** mapa: a pista pintada por perna (largura = segundos perdidos) + a etiqueta do pedaço que mais custa em cada curva */
function mapaDaCurva(C, iSel, mp) {
  if (!mp || !mp.d || !mp.aplicar) return '<div class="pix-nota">Mapa da pista indisponível nesta tela.</div>';
  const vb = String(mp.vb).split(' ').map(Number), MX = 120, MY = 44;
  const VB = [vb[0] - MX, vb[1] - MY, vb[2] + 2 * MX, vb[3] + 2 * MY];
  let s = '<svg class="pix-svg" viewBox="' + VB.join(' ') + '" preserveAspectRatio="xMidYMid meet" data-pix="ci-mapa">' +
    '<path d="' + mp.d + '" transform="' + mp.transform + '" fill="none" stroke="rgba(245,240,224,.06)" stroke-width="26" stroke-linejoin="round"/>' +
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
        '" stroke-opacity="' + (perde ? '.88' : ganha ? '.7' : '1') + '" stroke-width="' + f1(perde ? 3 + 15 * v / maior : ganha ? 2.6 : 1.6) + '" stroke-linecap="butt" stroke-linejoin="round" data-ci-perna="' + q + '"/>';
    }
    const R = t.mapa.ref;
    const m = (p, forma) => {
      if (!p) return ''; const g = mp.aplicar(p.x, p.y), x = g[0], y = g[1];
      return forma === 'pisou' ? '<circle cx="' + f1(x) + '" cy="' + f1(y) + '" r="3.6" fill="#02030A" stroke="' + VERDE + '" stroke-width="1.6"/>'
        : forma === 'minima' ? '<rect x="' + f1(x - 3.2) + '" y="' + f1(y - 3.2) + '" width="6.4" height="6.4" transform="rotate(45 ' + f1(x) + ' ' + f1(y) + ')" fill="' + VERDE + '" stroke="#02030A" stroke-width=".8"/>'
        : '<circle cx="' + f1(x) + '" cy="' + f1(y) + '" r="2.4" fill="' + VERDE + '" stroke="#02030A" stroke-width=".8"/>';
    };
    marcas += m(R.pisou, 'pisou') + m(R.retomada, 'retomada') + m(R.minima, 'minima');
    // etiqueta: para fora do miolo da pista, a partir da âncora da curva; afasta até não encavalar (o jeito do mapa da pisada)
    const a = t.mapa.ancora ? mp.aplicar(t.mapa.ancora.x, t.mapa.ancora.y) : G((t.mapa.pernas.meio || t.mapa.pernas.freada)[0]);
    const dx = a[0] - cx, dy = a[1] - cy, dn = Math.hypot(dx, dy) || 1, EW = 256, EH = 62;
    const livre = (x, y) => x >= VB[0] + 4 && x + EW <= VB[0] + VB[2] - 4 && y >= VB[1] + 4 && y + EH <= VB[1] + VB[3] - 4 &&
      !ocup.some(o => x < o[0] + o[2] + 8 && x + EW + 8 > o[0] && y < o[1] + o[3] + 8 && y + EH + 8 > o[1]);
    const ang0 = Math.atan2(dy, dx);
    let ex = null, ey = null;
    busca: for (let afasta = 0; afasta < 420; afasta += 28) {
      for (const g of GIROS) {
        const x = a[0] + Math.cos(ang0 + g) * (136 + afasta) - EW / 2, y = a[1] + Math.sin(ang0 + g) * (80 + afasta) - EH / 2;
        if (livre(x, y)) { ex = x; ey = y; break busca; }
      }
    }
    if (ex == null) {   // sem lugar livre (não acontece com 7 curvas): fica para fora, preso na borda
      ex = Math.max(VB[0] + 4, Math.min(VB[0] + VB[2] - EW - 4, a[0] + dx / dn * 136 - EW / 2));
      ey = Math.max(VB[1] + 4, Math.min(VB[1] + VB[3] - EH - 4, a[1] + dy / dn * 80 - EH / 2));
    }
    ocup.push([ex, ey, EW, EH]);
    const sel = j === iSel, cor = t.elo ? LARANJA : VERDE, MONO = ' font-family="JetBrains Mono, SF Mono, Menlo, monospace"';
    const px = Math.max(ex, Math.min(ex + EW, a[0])), py = Math.max(ey, Math.min(ey + EH, a[1]));
    etiquetas += '<g data-curva="' + j + '" style="cursor:pointer" data-ci="etiqueta">' +
      '<line x1="' + f1(a[0]) + '" y1="' + f1(a[1]) + '" x2="' + f1(px) + '" y2="' + f1(py) + '" stroke="rgba(245,240,224,.22)" stroke-width="1.2"/>' +
      '<rect x="' + f1(ex) + '" y="' + f1(ey) + '" width="' + EW + '" height="' + EH + '" rx="8" fill="rgba(2,3,10,.9)" stroke="' + (sel ? OURO : 'rgba(245,240,224,.16)') + '" stroke-width="' + (sel ? 2.4 : 1.2) + '"/>' +
      '<text x="' + f1(ex + 11) + '" y="' + f1(ey + 24) + '" font-size="19" font-weight="600" fill="' + (sel ? '#E8C766' : T1) + '">' + esc(curto(t.nome)) + '</text>' +
      (t.elo
        ? '<text x="' + f1(ex + EW - 11) + '" y="' + f1(ey + 24) + '" text-anchor="end" font-size="12.5" fill="' + T3 + '"' + MONO + '>total ' + sg(t.tipica.total, 2) + '</text>' +
          '<text x="' + f1(ex + 11) + '" y="' + f1(ey + 49) + '" font-size="16.5" font-weight="700" fill="' + cor + '">' + ROTULO[t.elo.perna] + '</text>' +
          '<text x="' + f1(ex + EW - 11) + '" y="' + f1(ey + 49) + '" text-anchor="end" font-size="16.5" font-weight="700" fill="' + cor + '"' + MONO + '>' + sg(t.elo.s, 2) + ' s</text>'
        : '<text x="' + f1(ex + 11) + '" y="' + f1(ey + 49) + '" font-size="15" fill="' + VERDE + '">no ritmo da melhor</text>') + '</g>';
  });
  return s + fitas + marcas + etiquetas + '</svg>';
}

function cartao(t, C) {
  const ig = C.igualS, nC = t.comparadas.length;
  const maior = Math.max(ig, ...PERNAS.map(q => Math.abs(t.tipica[q])));
  let h = '<div class="pix-rot">O pedaço que mais custa<small>' + esc(curto(t.nome)) + '</small></div>';
  h += t.elo
    ? '<div style="font-size:24px;font-weight:700;line-height:1.05;color:' + LARANJA + '" data-ci="elo">' + ROTULO[t.elo.perna] + '<span style="float:right">' + sg(t.elo.s, 2) + ' s</span></div>' +
      '<div class="pix-ver" style="font-size:12.5px"><span style="color:' + T3 + '">Leitura:</span> ' + esc(t.elo.acao) + '.</div>'
    : '<div style="font-size:18px;font-weight:700;color:' + VERDE + '" data-ci="elo">No ritmo da melhor</div><div class="pix-ver" style="font-size:12.5px">Nenhum pedaço perde mais de ' + n(ig, 2) + ' s (ruído do GPS).</div>';
  h += '<div class="pix-nota" style="margin-top:-4px" data-ci="ressalva">' + (t.regra ? 'Regra: ' + t.validas + ' passagens válidas.' : 'Observação, não regra: ' + nC + ' passag' + (nC === 1 ? 'em' : 'ens') + ' (regra com ' + C.minimo + ').') + '</div>';
  h += '<div style="display:grid;grid-template-columns:88px 1fr 50px;gap:3px 8px;align-items:center;font-size:11.5px">';
  for (const q of PERNAS) {
    const v = t.tipica[q], cor = corDaPerda(v, ig), eh = t.elo && t.elo.perna === q;
    h += '<span style="color:' + (eh ? LARANJA : T2) + ';letter-spacing:.06em;font-weight:' + (eh ? 700 : 500) + '">' + ROTULO[q] + '</span>' +
      '<span style="height:7px;border-radius:2px;background:rgba(245,240,224,.06);overflow:hidden"><i style="display:block;height:100%;width:' + Math.round(Math.min(1, Math.abs(v) / maior) * 100) + '%;background:' + cor + '"></i></span>' +
      '<b style="text-align:right;font:600 12px \'JetBrains Mono\',\'SF Mono\',Menlo,monospace;color:' + cor + '">' + sg(v, 2) + '</b>';
  }
  h += '</div>';
  const d = t.difMarcos, linhas = [];
  const dist = (v, antes, depois) => (Math.abs(v) < 0.5 ? 'no mesmo ponto' : n(v, 0) + ' m ' + (v < 0 ? antes : depois));
  const vel = (v) => (Math.abs(v) < 0.05 ? 'igual' : n(v, 1) + ' km/h ' + (v < 0 ? 'abaixo' : 'acima'));
  if (d.pisouM != null) linhas.push(['pisou', dist(d.pisouM, 'antes', 'depois')]);
  if (d.minimaKmh != null) linhas.push(['mais lento', vel(d.minimaKmh)]);
  if (d.retomadaM != null) linhas.push(['acelerou', dist(d.retomadaM, 'antes', 'depois')]);
  if (d.kmhSaida != null) linhas.push(['saída', vel(d.kmhSaida)]);
  if (linhas.length) h += '<div style="font-size:11.5px;line-height:1.5;color:' + T2 + '"><span style="color:' + T3 + ';letter-spacing:.1em;font-size:10px">COMPARADAS × MELHOR (V' + t.refVolta + ')</span><br>' +
    linhas.map(l => '<span style="display:inline-block;width:74px;color:' + T3 + '">' + l[0] + '</span>' + esc(l[1])).join('<br>') + '</div>';
  return h;
}

/** faixa de cima do mapa: quanto as últimas perdem para a melhor na volta e as 3 maiores perdas, já com a leitura */
function resumo(C) {
  const S = C.soma, ig = C.igualS;
  const pos = PERNAS.map(q => Math.max(0, S[q])), tot = pos.reduce((a, b) => a + b, 0) || 1;
  const cores = { freada: 'rgba(255,140,66,.45)', meio: 'rgba(255,140,66,.70)', saida: LARANJA };
  let h = '<div style="display:grid;grid-template-columns:300px 1fr;gap:18px;align-items:start;padding:4px 2px 2px" data-ci="resumo">';
  h += '<div><div style="font-size:11px;letter-spacing:.1em;color:' + T3 + '">PERDIDO PARA A MELHOR · ' + S.n + ' CURVAS</div>' +
    '<div style="font-size:30px;font-weight:700;line-height:1.1;color:' + corDaPerda(S.total, ig) + '" data-ci="soma">' + sg(S.total, 2) + ' s' +
      '<span style="font-size:11.5px;font-weight:400;margin-left:10px;color:' + T3 + '">típico de ' + C.nComparadas + ' passag' + (C.nComparadas === 1 ? 'em' : 'ens') + '</span></div>' +
    '<div style="display:flex;height:9px;border-radius:3px;overflow:hidden;margin:4px 0 5px;background:rgba(245,240,224,.06)">' +
    PERNAS.map((q, k) => '<i style="display:block;width:' + (pos[k] / tot * 100).toFixed(1) + '%;background:' + cores[q] + '"></i>').join('') + '</div>' +
    '<div style="font-size:11.5px;color:' + T2 + ';white-space:nowrap">' + PERNAS.map((q, k) => '<i style="display:inline-block;width:8px;height:8px;border-radius:2px;margin-right:4px;background:' + cores[q] + '"></i>' +
      (q === 'saida' ? 'saída + reta' : q) + ' <b style="color:' + T1 + '">' + sg(S[q], 2) + '</b>').join('<span style="margin:0 7px;color:' + T3 + '">·</span>') + '</div></div>';
  h += '<div><div style="font-size:11px;letter-spacing:.1em;color:' + T3 + ';margin-bottom:2px">ONDE FOCAR NO PRÓXIMO STINT</div>';
  if (!C.top.length) h += '<div style="font-size:13px;color:' + VERDE + '">Nenhuma curva perde mais que o ruído do GPS.</div>';
  C.top.forEach((x, k) => {
    const j = C.trechos.findIndex(t => t.i === x.i);
    h += '<div data-curva="' + j + '" style="display:grid;grid-template-columns:12px 100px 100px 60px 1fr;gap:6px;align-items:baseline;font-size:13px;padding:2px 0;cursor:pointer;border-top:1px solid rgba(245,240,224,.06)">' +
      '<span style="color:' + T3 + '">' + (k + 1) + '</span><b style="color:' + T1 + ';letter-spacing:.04em">' + esc(curto(x.nome)) + '</b>' +
      '<span style="color:' + LARANJA + ';font-weight:600;font-size:12px">' + ROTULO[x.perna] + '</span>' +
      '<b style="color:' + LARANJA + ';text-align:right;font:700 13px \'JetBrains Mono\',\'SF Mono\',Menlo,monospace">' + sg(x.s, 2) + ' s</b>' +
      '<span style="color:' + T2 + ';font-size:12px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">' + esc(x.acao) + '</span></div>';
  });
  return h + '</div></div>';
}

/**
 * @param {object} C     pacote de analisarCurvaInteira (ou null)
 * @param {number} iSel  índice da curva escolhida (o mesmo dos botões de curva da aba)
 * @param {object} ctx   { mapa: { d, transform, vb, aplicar } | null }
 */
export function htmlCurvaInteira(C, iSel, ctx) {
  if (!C || !C.ok) {
    return '<div class="tvv-vazio" data-pix="curva-inteira-vazio"><div class="tvv-tit">Curva inteira</div><div class="g">' +
      esc(C && C.motivo ? 'Ainda sem conta: ' + C.motivo + '.' : 'Esta origem não traz a página da volta: abra um dia gravado ou espere o carro fechar a volta.') + '</div></div>';
  }
  const i = Math.max(0, Math.min(C.trechos.length - 1, iSel || 0)), t = C.trechos[i];
  const semT = '<div class="pix-nota" style="padding:14px">' + esc(curto(t.nome)) + ': ' + esc(t.motivo || 'sem passagem para comparar') + '.</div>';
  const temT = t.ok && t.tipica;
  return '<div class="pix-grade" data-pix="curva-inteira">' +
    '<div class="pix-caixa pix-mapa"><div class="pix-rot">Curva inteira · onde o tempo vaza<small>largura da faixa laranja = segundos perdidos · marcos verdes = a melhor passagem</small></div>' +
      resumo(C) + mapaDaCurva(C, i, ctx && ctx.mapa) + '</div>' +
    '<div class="pix-dir">' +
      '<div class="pix-caixa"><div class="pix-rot">Velocidade (km/h) · ' + esc(curto(t.nome)) + (temT ? '<small><b style="color:' + VERDE + '">V' + t.refVolta + ' menor custo</b> × <b style="color:' + LARANJA + '">' +
        t.comparadas.map(v => 'V' + v).join(' · ') + '</b> · até a freada de ' + esc(curto(t.ateNome)) + '</small>' : '') + '</div>' + (temT ? graficoVelocidade(t) : semT) + '</div>' +
      '<div class="pix-baixo"><div class="pix-caixa"><div class="pix-rot">Tempo perdido (s)<small>acumulado · sobe onde vaza</small></div>' + (temT ? graficoPerda(t, C.igualS) : semT) + '</div>' +
      '<div class="pix-caixa pix-cartao">' + (temT ? cartao(t, C) : semT) + '</div></div>' +
    '</div></div>';
}

export default { htmlCurvaInteira };
