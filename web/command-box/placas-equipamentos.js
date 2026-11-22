// ============================================================================
// PLACAS DA VISÃO «EQUIPAMENTOS» — onde cada placa fica na tela (Flávio, 22/11/2026: «no 3D, tente organizar as placas para
// em qualquer visão elas não atrapalharem»).
// Função PURA, sem DOM nem Three.js: recebe o tamanho do palco, o retângulo do carro na tela, o que não pode ser coberto
// (barras de botões, cartão, força G, nó do canal) e os alvos de cada placa já projetados; devolve onde cada placa fica.
// A TV do navegador (web/command-box/equipamentos-3d.js) e o app da Apple TV (pelo cérebro empacotado, P1TV.arrumarPlacas)
// usam ESTA conta — a placa cai no mesmo lugar nos dois.
// Regra:
//  - as placas ficam FORA do carro, em volta dele: coluna à esquerda e à direita (encostadas no carro), fileira em cima e
//    embaixo; cada placa vai para o lado mais perto do seu alvo, até encher;
//  - dentro de cada lado, na ordem do alvo (de cima para baixo nas colunas, da esquerda para a direita nas fileiras): as
//    linhas não se cruzam;
//  - nenhuma placa encosta em outra, nem sai do palco, nem cobre o que está em `evitar`;
//  - carro grande demais para caber todas em volta (Cabine, Motor, foco num equipamento): o que sobrou vai para colunas nas
//    BORDAS do palco, na altura do carro (por cima da ponta dele, nunca de outra placa); nada coube = tudo nas bordas;
//  - `anterior` (o lado de cada placa no quadro passado) segura a placa no mesmo lado enquanto a câmera gira: ela só troca
//    de lado quando o outro fica bem mais perto (sem pisca-pisca).
// Catraca: tests/node-smoke-tv-equipamentos.mjs (seção 8: as 7 visões, com controle).
// ============================================================================

export const LADOS = Object.freeze(['esq', 'dir', 'cima', 'baixo']);
/** Folgas em pixels do palco (o app multiplica pela escala dele). */
export const FOLGAS = Object.freeze({ margem: 14, folga: 22, vao: 6, apego: 40 });
/** No máximo 2 fileiras em cima e 2 embaixo: torre de placas sobre o carro esconde as linhas; o resto vai para as colunas. */
export const MAX_FILEIRAS = 2;

const area = (r) => Math.max(0, r.x1 - r.x0) * Math.max(0, r.y1 - r.y0);
const cruza = (a, b) => a.x0 < b.x1 && b.x0 < a.x1 && a.y0 < b.y1 && b.y0 < a.y1;

/** Encolhe a zona `z` para não encostar no obstáculo `o`, guardando o maior pedaço que sobra (corta por cima, por baixo,
 *  pela esquerda ou pela direita). */
function cortar(z, o) {
  if (!cruza(z, o)) return z;
  const op = [
    { x0: z.x0, y0: Math.max(z.y0, o.y1), x1: z.x1, y1: z.y1 },
    { x0: z.x0, y0: z.y0, x1: z.x1, y1: Math.min(z.y1, o.y0) },
    { x0: Math.max(z.x0, o.x1), y0: z.y0, x1: z.x1, y1: z.y1 },
    { x0: z.x0, y0: z.y0, x1: Math.min(z.x1, o.x0), y1: z.y1 },
  ];
  return op.reduce((m, r) => (area(r) > area(m) ? r : m));
}

/** Põe `tam.length` peças numa linha de `ini` a `fim`, cada uma o mais perto possível do começo desejado (`des`, já na
 *  ordem), sem encostar (`vao` entre elas). Sem espaço para todas: enfileira a partir de `ini`. */
export function empacotar(des, tam, ini, fim, vao) {
  const n = des.length, p = new Array(n);
  let c = ini;
  for (let i = 0; i < n; i++) { p[i] = Math.max(des[i], c); c = p[i] + tam[i] + vao; }
  let lim = fim;
  for (let i = n - 1; i >= 0; i--) { if (p[i] + tam[i] > lim) p[i] = lim - tam[i]; lim = p[i] - vao; }
  if (n && p[0] < ini) { let d = ini; for (let i = 0; i < n; i++) { p[i] = d; d += tam[i] + vao; } }
  return p;
}

/** Distância do ponto `a` ao retângulo `r` (0 dentro). */
function distancia(a, r) {
  const dx = a.x < r.x0 ? r.x0 - a.x : a.x > r.x1 ? a.x - r.x1 : 0;
  const dy = a.y < r.y0 ? r.y0 - a.y : a.y > r.y1 ? a.y - r.y1 : 0;
  return Math.hypot(dx, dy);
}

/**
 * Arruma as placas.
 * @param {object} e
 * @param {number} e.W, e.H        tamanho do palco (pixels)
 * @param {{x0,y0,x1,y1}} e.carro  o carro na tela (retângulo do contorno projetado)
 * @param {Array<{x0,y0,x1,y1}>} [e.evitar]  o que a placa não pode cobrir
 * @param {Array<{id, alvos:Array<{x,y}|null>, w, h}>} e.itens  uma placa por item; alvos = pontos do sensor na tela
 * @param {Object<string,string>} [e.anterior]  lado de cada placa no quadro passado
 * @param {number} [e.escala]  multiplica as folgas (o app da Apple TV desenha em escala)
 * @returns {{ modo: 'lados'|'misto'|'bordas', placas: Object<string,{x,y,w,h,lado}>, lados: Object<string,string> }}
 *   lados = fora do carro; misto = o que não coube em volta foi para colunas nas bordas (na altura do carro); bordas = tudo
 *   em duas colunas nas bordas. Só as placas de lado 'borda-esq'/'borda-dir' podem cobrir o carro.
 */
export function arrumarPlacas(e) {
  const W = +e.W, H = +e.H, k = e.escala > 0 ? +e.escala : 1;
  const M = FOLGAS.margem * k, F = FOLGAS.folga * k, V = FOLGAS.vao * k, APEGO = FOLGAS.apego * k;
  const evitar = (e.evitar || []).filter((o) => o && [o.x0, o.y0, o.x1, o.y1].every(Number.isFinite));
  const anterior = e.anterior || {};
  const saida = { modo: 'lados', placas: {}, lados: {} };
  // âncora de cada placa: o meio dos alvos que estão no palco (nenhum no palco = sem placa)
  const itens = [];
  for (const it of e.itens || []) {
    const vis = (it.alvos || []).filter((a) => a && Number.isFinite(a.x) && Number.isFinite(a.y) && a.x > -20 && a.y > -20 && a.x < W + 20 && a.y < H + 20);
    if (!vis.length || !(it.w > 0) || !(it.h > 0)) continue;
    itens.push({ id: it.id, w: +it.w, h: +it.h, a: { x: vis.reduce((s, q) => s + q.x, 0) / vis.length, y: vis.reduce((s, q) => s + q.y, 0) / vis.length } });
  }
  if (!itens.length || !(W > 0) || !(H > 0)) return saida;
  const wMax = Math.max(...itens.map((i) => i.w)), hMax = Math.max(...itens.map((i) => i.h));
  const c = e.carro && [e.carro.x0, e.carro.y0, e.carro.x1, e.carro.y1].every(Number.isFinite)
    ? e.carro : { x0: W * 0.35, y0: H * 0.35, x1: W * 0.65, y1: H * 0.65 };
  const limpa = (z) => evitar.reduce(cortar, z);
  const cabeColuna = (z) => z.x1 - z.x0 >= wMax && z.y1 - z.y0 >= hMax;
  const cabeFileira = (z) => z.y1 - z.y0 >= hMax && z.x1 - z.x0 >= wMax;

  // ── as quatro zonas em volta do carro ──
  const zonas = {};
  const esq = limpa({ x0: M, y0: M, x1: c.x0 - F, y1: H - M });
  const dir = limpa({ x0: c.x1 + F, y0: M, x1: W - M, y1: H - M });
  if (cabeColuna(esq)) zonas.esq = esq;
  if (cabeColuna(dir)) zonas.dir = dir;
  // as fileiras ficam entre as colunas (o canto é da coluna)
  const fx0 = zonas.esq ? zonas.esq.x1 + V : M, fx1 = zonas.dir ? zonas.dir.x0 - V : W - M;
  const cima = limpa({ x0: fx0, y0: M, x1: fx1, y1: c.y0 - F });
  const baixo = limpa({ x0: fx0, y0: c.y1 + F, x1: fx1, y1: H - M });
  if (cabeFileira(cima)) zonas.cima = cima;
  if (cabeFileira(baixo)) zonas.baixo = baixo;
  const porFileira = (z) => Math.floor((z.x1 - z.x0 + V) / (wMax + V));
  const fileiras = (z) => Math.min(MAX_FILEIRAS, Math.floor((z.y1 - z.y0 + V) / (hMax + V)));
  // 1ª rodada: colunas cheias e UMA fileira em cima e embaixo; a 2ª fileira só recebe o que sobrou (a linha da fileira de
  // fora passa entre as placas da de dentro)
  const cap = {};
  for (const l of Object.keys(zonas)) {
    const z = zonas[l];
    cap[l] = l === 'esq' || l === 'dir' ? Math.floor((z.y1 - z.y0 + V) / (hMax + V)) : porFileira(z) * Math.min(1, fileiras(z));
  }

  // ── cada placa no lado mais perto do alvo, até o lado encher ──
  const pares = [];
  for (const it of itens) for (const l of Object.keys(zonas)) {
    pares.push({ it, l, d: distancia(it.a, zonas[l]) - (anterior[it.id] === l ? APEGO : 0) });
  }
  pares.sort((p, q) => p.d - q.d || LADOS.indexOf(p.l) - LADOS.indexOf(q.l) || (p.it.id < q.it.id ? -1 : 1));
  const lado = {}, usado = {};
  const distribuir = () => {
    for (const p of pares) {
      if (lado[p.it.id] || (usado[p.l] || 0) >= cap[p.l]) continue;
      lado[p.it.id] = p.l; usado[p.l] = (usado[p.l] || 0) + 1;
    }
  };
  distribuir();
  if (itens.some((it) => !lado[it.id])) {
    for (const l of ['cima', 'baixo']) if (zonas[l]) cap[l] = porFileira(zonas[l]) * fileiras(zonas[l]);
    distribuir();
  }
  // 3ª rodada (carro largo: Cabine, Motor, foco): o que ainda sobrou vai para colunas nas BORDAS do palco, só nos lados sem
  // coluna e só na altura do carro (entre as fileiras de cima e de baixo) — por cima da ponta do carro, nunca da placa
  if (itens.some((it) => !lado[it.id])) {
    const yTopo = usado.cima ? c.y0 - F + V : M, yFundo = usado.baixo ? c.y1 + F - V : H - M;
    if (!zonas.esq) { const z = limpa({ x0: M, y0: yTopo, x1: M + wMax, y1: yFundo }); if (cabeColuna(z)) { zonas['borda-esq'] = z; cap['borda-esq'] = Math.floor((z.y1 - z.y0 + V) / (hMax + V)); } }
    if (!zonas.dir) { const z = limpa({ x0: W - M - wMax, y0: yTopo, x1: W - M, y1: yFundo }); if (cabeColuna(z)) { zonas['borda-dir'] = z; cap['borda-dir'] = Math.floor((z.y1 - z.y0 + V) / (hMax + V)); } }
    pares.length = 0;
    for (const it of itens) if (!lado[it.id]) for (const l of ['borda-esq', 'borda-dir']) if (zonas[l]) {
      pares.push({ it, l, d: distancia(it.a, zonas[l]) - (anterior[it.id] === l ? APEGO : 0) });
    }
    pares.sort((p, q) => p.d - q.d || (p.l < q.l ? -1 : p.l > q.l ? 1 : 0) || (p.it.id < q.it.id ? -1 : 1));
    distribuir();
    if (usado['borda-esq'] || usado['borda-dir']) saida.modo = 'misto';
  }
  let bordas = itens.some((it) => !lado[it.id]);

  const por = (l) => itens.filter((it) => lado[it.id] === l);
  const coluna = (lista, z, l, encostaDireita) => {
    lista.sort((p, q) => p.a.y - q.a.y || p.a.x - q.a.x);
    const ys = empacotar(lista.map((it) => it.a.y - it.h / 2), lista.map((it) => it.h), z.y0, z.y1, V);
    lista.forEach((it, i) => { saida.placas[it.id] = { x: encostaDireita ? z.x1 - it.w : z.x0, y: ys[i], w: it.w, h: it.h, lado: l }; saida.lados[it.id] = l; });
  };
  const fileira = (lista, z, l) => {
    lista.sort((p, q) => p.a.x - q.a.x || p.a.y - q.a.y);
    const n = Math.max(1, Math.ceil(lista.length / Math.max(1, porFileira(z))));
    for (let f = 0; f < n; f++) {
      const linha = lista.filter((_, i) => i % n === f);
      const xs = empacotar(linha.map((it) => it.a.x - it.w / 2), linha.map((it) => it.w), z.x0, z.x1, V);
      // a fileira 0 encosta no carro; as outras se afastam dele
      const y = l === 'cima' ? z.y1 - hMax - f * (hMax + V) : z.y0 + f * (hMax + V);
      linha.forEach((it, i) => { saida.placas[it.id] = { x: xs[i], y: l === 'cima' ? y + hMax - it.h : y, w: it.w, h: it.h, lado: l }; saida.lados[it.id] = l; });
    }
  };

  if (!bordas) {
    if (zonas.esq) coluna(por('esq'), zonas.esq, 'esq', true);
    if (zonas.dir) coluna(por('dir'), zonas.dir, 'dir', false);
    if (zonas.cima) fileira(por('cima'), zonas.cima, 'cima');
    if (zonas.baixo) fileira(por('baixo'), zonas.baixo, 'baixo');
    if (zonas['borda-esq']) coluna(por('borda-esq'), zonas['borda-esq'], 'borda-esq', false);
    if (zonas['borda-dir']) coluna(por('borda-dir'), zonas['borda-dir'], 'borda-dir', true);
    return saida;
  }

  // ── sem espaço em volta do carro: duas colunas nas bordas do palco ──
  saida.modo = 'bordas'; saida.placas = {}; saida.lados = {};
  const bE = limpa({ x0: M, y0: M, x1: M + wMax, y1: H - M }), bD = limpa({ x0: W - M - wMax, y0: M, x1: W - M, y1: H - M });
  const capE = Math.max(0, Math.floor((bE.y1 - bE.y0 + V) / (hMax + V))), capD = Math.max(0, Math.floor((bD.y1 - bD.y0 + V) / (hMax + V)));
  const ordem = itens.slice().sort((p, q) => p.a.x - q.a.x || p.a.y - q.a.y);
  // metade esquerda do palco → coluna da esquerda (o lado do quadro passado vale o apego); o que não couber vai para a outra
  const querE = (it) => (it.a.x - (anterior[it.id] === 'borda-esq' ? APEGO : anterior[it.id] === 'borda-dir' ? -APEGO : 0)) < W / 2;
  let le = ordem.filter(querE), ld = ordem.filter((it) => !querE(it));
  while (le.length > capE && ld.length < capD) ld.unshift(le.pop());
  while (ld.length > capD && le.length < capE) le.push(ld.shift());
  coluna(le, bE, 'borda-esq', false);
  coluna(ld, bD, 'borda-dir', true);
  return saida;
}

export default { LADOS, FOLGAS, MAX_FILEIRAS, empacotar, arrumarPlacas };
