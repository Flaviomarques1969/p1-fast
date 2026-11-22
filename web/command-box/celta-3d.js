// ============================================================================
// CELTA 3D — o desenho do carro da equipe (Bolinha = Bubi = Celta 3 portas) para a visão EQUIPAMENTOS da TV.
// Peça de DESENHO, sem dado: recebe a biblioteca THREE (r128) e devolve o carro montado por código a partir das medidas.
//  - Medidas: entre-eixos 2,443 m e largura 1,608 m (ficha do Celta, a mesma régua do carro da faixa da Apple TV);
//    roda 15" com pneu semi-slick (Ø ≈ 0,58 m). O resto (perfil, vidros, peças por dentro) é DESENHO aproximado.
//  - Pintura tirada da foto do carro (_design-reference/bubi.jpg): lateral verde, frente e teto amarelo-limão, faixa
//    branca na diagonal, número 80 e AUTDOOR na porta. Traseira verde com CDAI (carro-traseira-origem.png).
//  - Perfil (21/11, «faça um desenho da silhueta mais adequado à imagem do carro»): medido na foto de lado do carro
//    (WhatsApp 20/05/2026, ~/Downloads/«WhatsApp Image 2026-05-20 at 20.15.27 2.JPG»), escala pelas duas rodas
//    (entre-eixos 2,443 m = 450,5 px): teto 1,345 m, janela de 0,81 a 1,27 m, capô 0,85→0,70 m, balanços 0,56 m atrás e 0,73 m na frente.
//  - Eixos: x para a FRENTE, y para CIMA, z para a DIREITA do carro; metros; origem no chão, no meio do entre-eixos.
// Funciona fora do navegador (sem documento, sem textura de pintura) para quem só precisa da forma.
// ============================================================================

export const MEDIDAS = Object.freeze({
  entreEixos: 2.443, meiaLargura: 0.804, frenteX: 1.955, trasX: -1.78,
  rodaR: 0.288, pneuL: 0.195, bitolaMeia: 0.70, aroR: 0.19,
});

/** Interpolação cúbica monótona (Fritsch–Carlson) por pontos [x, y] em ordem de x. */
export function curva(pts) {
  const n = pts.length, xs = pts.map((p) => p[0]), ys = pts.map((p) => p[1]);
  const d = [], m = new Array(n).fill(0);
  for (let i = 0; i < n - 1; i++) d.push((ys[i + 1] - ys[i]) / (xs[i + 1] - xs[i]));
  m[0] = d[0]; m[n - 1] = d[n - 2];
  for (let i = 1; i < n - 1; i++) m[i] = d[i - 1] * d[i] <= 0 ? 0 : (d[i - 1] + d[i]) / 2;
  for (let i = 0; i < n - 1; i++) {
    if (d[i] === 0) { m[i] = 0; m[i + 1] = 0; continue; }
    const a = m[i] / d[i], b = m[i + 1] / d[i], s = a * a + b * b;
    if (s > 9) { const t = 3 / Math.sqrt(s); m[i] = t * a * d[i]; m[i + 1] = t * b * d[i]; }
  }
  return (x) => {
    if (x <= xs[0]) return ys[0];
    if (x >= xs[n - 1]) return ys[n - 1];
    let i = 0; while (x > xs[i + 1]) i++;
    const h = xs[i + 1] - xs[i], t = (x - xs[i]) / h, t2 = t * t, t3 = t2 * t;
    return (2 * t3 - 3 * t2 + 1) * ys[i] + (t3 - 2 * t2 + t) * h * m[i] + (-2 * t3 + 3 * t2) * ys[i + 1] + (t3 - t2) * h * m[i + 1];
  };
}

const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const lerp = (a, b, t) => a + (b - a) * t;
const bump = (x, c, w) => { const d = Math.abs(x - c); return d >= w ? 0 : Math.pow(Math.cos((Math.PI * d) / (2 * w)), 2); };

// ── perfis da carroceria (desenho) ──
const XF = MEDIDAS.frenteX, XR = MEDIDAS.trasX, EIXO = MEDIDAS.entreEixos / 2;
const RODAS_X = [EIXO, -EIXO];
// caixa de roda: o carro é rebaixado — a borda do para-lama fica rente ao alto do pneu (foto: 0,26–0,27 m acima do cubo)
const ARCO_R = 0.315, RODA_Y = MEDIDAS.rodaR, ARCO_Y = RODA_Y - 0.03;
// perfil de cima: traseira (tampa inclinada), teto, para-brisa, capô e frente — pontos medidos na foto de lado
const yTopo = curva([[-1.78, 0.50], [-1.772, 0.62], [-1.758, 0.75], [-1.742, 0.86], [-1.72, 0.98], [-1.685, 1.09], [-1.635, 1.18],
  [-1.57, 1.24], [-1.47, 1.28], [-1.32, 1.30], [-0.89, 1.32], [-0.30, 1.343], [-0.05, 1.33], [0.10, 1.30], [0.20, 1.265],
  [0.44, 1.105], [0.70, 0.93], [0.83, 0.865], [0.99, 0.848], [1.26, 0.81], [1.53, 0.775], [1.72, 0.743], [1.83, 0.704],
  [1.89, 0.672], [1.93, 0.59], [1.945, 0.50], [1.955, 0.40]]);
// linha de cintura (pé das janelas): quase reta a 0,81–0,83 m; na frente vira o alto do para-lama, rente ao capô
const yCintura0 = curva([[-1.78, 0.46], [-1.76, 0.78], [-1.70, 0.875], [-1.50, 0.852], [-1.00, 0.836], [-0.55, 0.826], [0.00, 0.815],
  [0.53, 0.809], [1.00, 0.812], [1.26, 0.792], [1.53, 0.758], [1.72, 0.728], [1.83, 0.69], [1.93, 0.58], [1.955, 0.38]]);
const yCintura = (x) => Math.min(yCintura0(x), yTopo(x) - 0.035);
const yBaixo = curva([[-1.78, 0.33], [-1.765, 0.25], [-1.73, 0.19], [-1.65, 0.15], [1.75, 0.14], [1.88, 0.18], [1.94, 0.24], [1.955, 0.30]]);
const ySoleira = curva([[-1.78, 0.35], [-1.765, 0.28], [-1.73, 0.22], [-1.65, 0.18], [1.75, 0.17], [1.88, 0.215], [1.94, 0.27], [1.955, 0.32]]);
const largura0 = curva([[-1.78, 0.60], [-1.765, 0.71], [-1.72, 0.772], [-1.60, 0.796], [-1.0, 0.804], [1.0, 0.804],
  [1.58, 0.79], [1.80, 0.735], [1.90, 0.655], [1.955, 0.53]]);
const alargador = (x) => 0.022 * bump(x, EIXO, 0.55) + 0.026 * bump(x, -EIXO, 0.55);
const meiaL = (x) => largura0(x) + alargador(x);
/** altura da boca da caixa de roda na estação x (null = fora da roda) */
function arcoY(x) {
  for (const cx of RODAS_X) {
    const d = x - cx;
    if (Math.abs(d) < ARCO_R) return ARCO_Y + Math.sqrt(ARCO_R * ARCO_R - d * d);
  }
  return null;
}
// janelas (foto de lado): para-brisa, vidro traseiro, porta e vigia lateral; coluna A da porta de 0,665 (pé) a 0,235 (alto)
const PB_BASE = 0.83, PB_TOPO = 0.17, VT_TOPO = -1.50, VT_BASE = -1.70, B_COL = [-0.52, -0.43];
const COL_A = [0.665, 0.235];   // (21/11) a coluna C (−1,36 → −1,16) só limitava a vigia, que virou pintura (DECALQUE)

/** Pontos-chave do lado direito de uma estação (de baixo no meio até o topo no meio). */
function chaves(x) {
  const W = meiaL(x), yt = yTopo(x), yc = yCintura(x), yb = yBaixo(x), ys = ySoleira(x);
  const gh = clamp((yt - yc - 0.06) / 0.32, 0, 1);
  const ar = arcoY(x);
  const k = [[0, yb]];
  if (ar == null) {
    k.push([W - 0.12, yb + 0.004], [W - 0.016, ys + 0.03], [W + 0.006, ys + 0.16]);
  } else {
    k.push([W - 0.30, yb], [W - 0.30, ar - 0.03], [W + 0.004, ar + 0.006]);
  }
  const yMeio = Math.max((ys + yc) / 2, (ar || 0) + 0.07);
  k.push([W + 0.012, Math.min(yMeio, yc - 0.06)]);
  k.push([W - 0.006, yc]);
  const yAresta = yt - 0.03 - 0.03 * gh;
  k.push([W - 0.022 - 0.10 * gh, lerp(yc, yAresta, 0.82)]);
  k.push([W - 0.045 - 0.13 * gh, yAresta]);
  k.push([0.5 * (W - 0.16), yt - 0.012]);
  k.push([0, yt]);
  return k; // 10 pontos: índices 0..9
}

/** Catmull-Rom centrípeta fechada: S amostras por trecho. */
function laco(pontos, S) {
  const n = pontos.length, out = [];
  const dist = (a, b) => Math.max(Math.pow(Math.hypot(b[0] - a[0], b[1] - a[1]), 0.5), 1e-4);
  for (let i = 0; i < n; i++) {
    const p0 = pontos[(i - 1 + n) % n], p1 = pontos[i], p2 = pontos[(i + 1) % n], p3 = pontos[(i + 2) % n];
    const t0 = 0, t1 = t0 + dist(p0, p1), t2 = t1 + dist(p1, p2), t3 = t2 + dist(p2, p3);
    for (let s = 0; s < S; s++) {
      const t = t1 + ((t2 - t1) * s) / S;
      const pt = [];
      for (let c = 0; c < 2; c++) {
        const a1 = ((t1 - t) / (t1 - t0)) * p0[c] + ((t - t0) / (t1 - t0)) * p1[c];
        const a2 = ((t2 - t) / (t2 - t1)) * p1[c] + ((t - t1) / (t2 - t1)) * p2[c];
        const a3 = ((t3 - t) / (t3 - t2)) * p2[c] + ((t - t2) / (t3 - t2)) * p3[c];
        const b1 = ((t2 - t) / (t2 - t0)) * a1 + ((t - t0) / (t2 - t0)) * a2;
        const b2 = ((t3 - t) / (t3 - t1)) * a2 + ((t - t1) / (t3 - t1)) * a3;
        pt.push(((t2 - t) / (t2 - t1)) * b1 + ((t - t1) / (t2 - t1)) * b2);
      }
      out.push(pt);
    }
  }
  return out;
}

const S = 5;                 // amostras por trecho do laço
const NCH = 10;              // pontos-chave de um lado
const NL = 2 * NCH - 2;      // laço fechado: K0..K9 + K8'..K1'
const NV = NL * S;           // vértices por estação

function estacoes() {
  const xs = new Set();
  for (let x = XR; x <= XF + 1e-9; x += 0.022) xs.add(+x.toFixed(4));
  for (const e of [XR, XF]) for (let i = 0; i <= 10; i++) xs.add(+(e + (e < 0 ? 1 : -1) * i * 0.005).toFixed(4));
  for (const cx of RODAS_X) for (const d of [-ARCO_R - 0.004, -ARCO_R + 0.003, ARCO_R - 0.003, ARCO_R + 0.004]) xs.add(+(cx + d).toFixed(4));
  for (const v of [PB_BASE, PB_TOPO, VT_TOPO, VT_BASE, B_COL[0], B_COL[1]]) xs.add(+v.toFixed(4));
  return [...xs].filter((x) => x >= XR - 1e-9 && x <= XF + 1e-9).sort((a, b) => a - b);
}

/** Carroceria em BufferGeometry com 3 grupos: 0 pintura · 1 vidro · 2 plástico escuro (assoalho e caixas de roda). */
export function geometriaCarroceria(THREE) {
  const xs = estacoes();
  const pos = [], secs = [];
  for (const x of xs) {
    const k = chaves(x);
    const loop = [...k, ...k.slice(1, NCH - 1).reverse().map(([z, y]) => [-z, y])];
    const pts = laco(loop, S);
    secs.push({ x, arco: arcoY(x) != null, yc: yCintura(x), yt: yTopo(x) });
    for (const [z, y] of pts) pos.push(x, y, z);
  }
  const base = pos.length / 3;
  // tampas das pontas (leque até o centro da última estação)
  const centros = [0, xs.length - 1].map((i) => {
    let sy = 0, sz = 0;
    for (let j = 0; j < NV; j++) { sy += pos[(i * NV + j) * 3 + 1]; sz += pos[(i * NV + j) * 3 + 2]; }
    pos.push(xs[i], sy / NV, sz / NV);
    return null;
  });
  void centros;
  const grupos = [[], [], []];
  const yPilarA = (x) => {
    // frente da janela da porta acompanha o para-brisa (coluna A), recuada 7 cm
    const t = clamp((PB_BASE - x) / (PB_BASE - PB_TOPO), 0, 1);
    return t;
  };
  for (let i = 0; i < xs.length - 1; i++) {
    const xm = (xs[i] + xs[i + 1]) / 2, sa = secs[i], sb = secs[i + 1];
    const arco = sa.arco && sb.arco;
    const yc = (sa.yc + sb.yc) / 2, yt = (sa.yt + sb.yt) / 2;
    for (let j = 0; j < NV; j++) {
      const jn = (j + 1) % NV, seg = Math.floor(j / S), sub = j % S;
      const a = i * NV + j, b = i * NV + jn, c = (i + 1) * NV + jn, d = (i + 1) * NV + j;
      let mat = 0;
      const lado = seg <= NCH - 2 ? seg : NL - 1 - seg; // espelha o índice do trecho para o lado esquerdo
      if (seg === 0 || seg === NL - 1) mat = 2;                       // assoalho
      else if (arco && (lado === 1 || lado === 2)) mat = 2;            // caixa de roda
      else if (lado === 5 || lado === 6) {                              // lateral da estufa (cintura → teto)
        const yq = (pos[a * 3 + 1] + pos[c * 3 + 1]) / 2;
        const h = clamp((yq - yc) / Math.max(yt - yc, 0.01), 0, 1);
        const xA = lerp(COL_A[0], COL_A[1], h);                         // coluna A (frente do vidro da porta)
        const porta = xm < xA && xm > B_COL[1];
        const dentro = (lado === 5 && sub >= 1) || (lado === 6 && sub <= 3);
        // (21/11) a vigia lateral é PINTURA: no carro ela é coberta pelo adesivo do personagem (DECALQUE)
        if (dentro && h > 0.04 && h < 0.87 && porta) mat = 1;
        else if (xm <= B_COL[1] && xm >= B_COL[0] && h > 0.05 && h < 0.95) mat = 2; // coluna B preta
      } else if (lado >= 7) {                                           // teto e o meio
        const pilar = (seg === 7 && sub === 0) || (seg === NL - 8 && sub === S - 1);
        const pb = xm > PB_TOPO + 0.03 && xm < PB_BASE - 0.025;
        const vt = xm < VT_TOPO - 0.01 && xm > VT_BASE + 0.012;
        if (!pilar && (pb || vt)) mat = 1;
      }
      grupos[mat].push(a, d, b, b, d, c);   // faces para FORA (21/11: com a ordem antiga a lataria só aparecia por dentro)
    }
  }
  void yPilarA;
  // tampas
  const ultima = xs.length - 1;
  for (let j = 0; j < NV; j++) {
    const jn = (j + 1) % NV;
    grupos[0].push(base, j, jn);
    grupos[0].push(base + 1, ultima * NV + jn, ultima * NV + j);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  const idx = [];
  let ini = 0;
  grupos.forEach((lista, m) => { g.addGroup(ini, lista.length, m); ini += lista.length; idx.push(...lista); });
  g.setIndex(idx);
  g.computeVertexNormals();
  return g;
}

// ── pintura (textura da lateral desenhada no próprio navegador) ──
export const COR = Object.freeze({ verde: '#2f9e3b', limao: '#c9db1c', branco: '#f4f6f2', numero: '#1d3c9c', escuro: 'rgba(8,12,10,0.55)' });
const LIV = { W: 2048, H: 788, x0: -1.95, x1: 1.95, y1: 1.5 };
/** O desenho da lateral, medido na foto de lado (metros, x para a frente, y para cima): faixa branca (centro), contorno da
 *  roda dianteira por onde ela desce, porta (onde o verde de trás sobe até o teto), nome (x de, x até, y do meio) e placa 80. */
export const LISTRA = Object.freeze({
  faixa: [[-1.10, 0.86], [-0.77, 0.80], [-0.01, 0.73], [0.80, 0.675], [1.13, 0.60]],
  arco: [[1.36, 0.53], [1.50, 0.42], [1.56, 0.27], [1.57, 0.12]],
  porta: -0.42,
  nome: 'AUTDOR', texto: [-0.58, 0.86, 0.50],
  placa: [0.99, 0.70, 0.30, 0.22],
});
/** DECALQUE — o personagem da lateral de trás (21/11, «fazer o desenho agora com o corpo [...] nem parece o carro»), tirado
 *  da PRÓPRIA foto de lado (celta-lado-foto.jpg = a do WhatsApp de 20/05/2026, a mesma do perfil). A foto é encaixada no
 *  desenho pelas duas rodas: centro do cubo em px na foto ↔ (∓entre-eixos/2, rodaR) em metros (a mesma conta do perfil).
 *  Pinta só a caixa x/y (borda esfumada de `borda` m, e nunca acima do teto), sem a roda de trás (círculo de raio `roda`
 *  vazado). À frente de `mao[0]` só vale abaixo de `mao[1]` (a mão do personagem passa por baixo do nome, sem trazer as
 *  letras da foto). Cor por CHAVE DE VERDE: o verde da foto (escuro, fim de tarde: ~31,71,39) vira o COR.verde da pintura — o
 *  pixel é verde quando G passa de max(R, B) por `chave[0]`, inteiro a partir de `chave[0] + chave[1]` —, e o resto
 *  (personagem, faixa, vidro escuro) só clareia pela curva `gama`. A vigia lateral virou pintura: no carro ela é coberta
 *  pelo adesivo (a cabeça do personagem). */
export const DECALQUE = Object.freeze({
  foto: 'celta-lado-foto.jpg', larguraFoto: 1161, alturaFoto: 1280,
  rodas: Object.freeze({ tras: Object.freeze([376, 903.5]), frente: Object.freeze([826.5, 910]) }),
  x: Object.freeze([-1.62, -0.42]), y: Object.freeze([0.19, 1.27]), borda: 0.05,
  roda: 0.335, mao: Object.freeze([-0.62, 0.37]),
  chave: Object.freeze([1.10, 0.25]), gama: 0.72,
});
/** Foto (px) → metros (x, y) e volta, pelas duas rodas (semelhança: escala, giro e deslocamento). */
export function encaixeDaFoto(D = DECALQUE) {
  const E = MEDIDAS.entreEixos / 2, R = MEDIDAS.rodaR;
  const [uR, vR] = D.rodas.tras, [uF, vF] = D.rodas.frente;
  // complexos: w = u − i·v (v da foto cresce para baixo); z = x + i·y; w = a·z + b
  const ar = (uF - uR) / (2 * E), ai = (-vF + vR) / (2 * E);
  const br = uR - (ar * -E - ai * R), bi = -vR - (ar * R + ai * -E);
  const paraFoto = (x, y) => [ar * x - ai * y + br, -(ai * x + ar * y + bi)];
  const d = ar * ar + ai * ai;
  const paraMetros = (u, v) => { const wr = u - br, wi = -v - bi; return [(wr * ar + wi * ai) / d, (wi * ar - wr * ai) / d]; };
  return { paraFoto, paraMetros, pxPorMetro: Math.sqrt(d) };
}
/** Matriz do canvas (a, b, c, d, e, f) que leva o pixel da foto ao pixel do desenho da lateral (px(x), py(y)). */
export function matrizFotoNaLateral(px, py, D = DECALQUE) {
  const { paraFoto } = encaixeDaFoto(D);
  const [p1, p2, p3] = [[0, 0], [1, 0], [0, 1]].map(([x, y]) => paraFoto(x, y));
  const [q1, q2, q3] = [[0, 0], [1, 0], [0, 1]].map(([x, y]) => [px(x), py(y)]);
  const P = [[p2[0] - p1[0], p3[0] - p1[0]], [p2[1] - p1[1], p3[1] - p1[1]]];
  const Q = [[q2[0] - q1[0], q3[0] - q1[0]], [q2[1] - q1[1], q3[1] - q1[1]]];
  const det = P[0][0] * P[1][1] - P[0][1] * P[1][0];
  const Pi = [[P[1][1] / det, -P[0][1] / det], [-P[1][0] / det, P[0][0] / det]];
  const L = [[Q[0][0] * Pi[0][0] + Q[0][1] * Pi[1][0], Q[0][0] * Pi[0][1] + Q[0][1] * Pi[1][1]],
    [Q[1][0] * Pi[0][0] + Q[1][1] * Pi[1][0], Q[1][0] * Pi[0][1] + Q[1][1] * Pi[1][1]]];
  const e = q1[0] - (L[0][0] * p1[0] + L[0][1] * p1[1]), f = q1[1] - (L[1][0] * p1[0] + L[1][1] * p1[1]);
  return [L[0][0], L[1][0], L[0][1], L[1][1], e, f];
}
let decalqueCarregando = null;
/** Carrega a foto do decalque (uma vez). Sem navegador (ou se a foto não abrir) devolve null: o carro sai sem o personagem. */
export function carregarDecalque(doc = globalThis.document) {
  const Img = doc && doc.defaultView && doc.defaultView.Image;
  if (!Img) return Promise.resolve(null);
  if (!decalqueCarregando) {
    decalqueCarregando = new Promise((ok) => {
      const im = new Img();
      im.onload = () => ok(im); im.onerror = () => ok(null);
      im.src = new URL(DECALQUE.foto, import.meta.url).href;
    });
  }
  return decalqueCarregando;
}
/** Regras da pintura — casa ÚNICA: o shader da TV do navegador (materialPintura) e o exportador do app da Apple TV
 *  (ios/p1fast-tv/tools/exportar-celta.mjs) leem daqui. Lateral: u = (x − x0)/larg, v = y/alt (y para cima).
 *  ladoMistura: |normal.z| onde a lateral começa a valer e onde vale inteira. tras: a traseira é verde atrás de x e abaixo
 *  de y (o teto segue limão). tampa: CDAI na tampa traseira, u = 0.5 − z·sinal/zLarg, v = (y − y0)/alt, só na face de trás. */
export const PINTURA = Object.freeze({
  lado: Object.freeze({ x0: LIV.x0, larg: LIV.x1 - LIV.x0, alt: LIV.y1 }),
  ladoMistura: Object.freeze([0.34, 0.66]),
  tras: Object.freeze({ x: Object.freeze([-1.52, -1.66]), y: Object.freeze([1.24, 1.32]) }),
  // sinal −1 (21/11): olhando de trás, a direita de quem vê é +z — com +1 o CDAI saía espelhado
  tampa: Object.freeze({ zLarg: 1.0, sinal: -1, y0: 0.60, alt: 0.40, face: Object.freeze([-0.55, -0.85]) }),
});
const fl = (n) => (Number.isInteger(n) ? n.toFixed(1) : String(n));   // número do JS escrito como float do GLSL

/** RAIO-X — o carro SEMPRE assim (Flávio 21/11: «não coloque o desenho sem raio-x [...] vamos usar somente com o raio x.
 *  melhore o resultado»). Casa ÚNICA: a TV do navegador (criarCelta) e o app da Apple TV (pelo índice do exportador) leem daqui.
 *  casca = a lataria vira só CONTORNO: brilho que cresce na borda (quanto mais de lado a superfície, mais acende —
 *  a = (base + borda·(1 − |n·v|)^expoente)), somado à cena; cor fria e neutra para o verde/laranja do status saltarem.
 *  pintura/vidro/escuro/luzes = quanto ainda se vê da pintura e das peças da lataria por baixo do contorno. */
export const RAIOX = Object.freeze({
  casca: '#a9c8ff', base: 0.010, borda: 0.30, expoente: 3.4,
  // 21/11 noite («fazer o desenho agora com o corpo [...] nem parece o carro»): o corpo pintado aparece (40%), ainda vazado
  pintura: 0.40, vidro: 0.15, escuro: 0.30, luzes: 0.70,
});

/** O personagem da foto pintado na lateral (DECALQUE), por cima do verde e da faixa e por baixo do nome e do número. */
function pintarDecalque(c, doc, foto, px, py) {
  const D = DECALQUE, W = LIV.W, H = LIV.H;
  const tmp = doc.createElement('canvas'); tmp.width = W; tmp.height = H;
  const t = tmp.getContext('2d', { willReadFrequently: true });
  t.imageSmoothingEnabled = true; t.imageSmoothingQuality = 'high';
  t.setTransform(...matrizFotoNaLateral(px, py)); t.drawImage(foto, 0, 0); t.setTransform(1, 0, 0, 1, 0, 0);
  const caixa = (x0, x1, y0, y1) => {
    const a = Math.floor(Math.min(px(x0), px(x1))), b = Math.ceil(Math.max(px(x0), px(x1)));
    const cTopo = Math.floor(py(y1)), cBase = Math.ceil(py(y0));
    return [a, cTopo, b - a, cBase - cTopo];
  };
  const alvo = [1, 3, 5].map((k) => parseInt(COR.verde.slice(k, k + 2), 16));
  const curvaGama = Array.from({ length: 256 }, (_, v) => 255 * Math.pow(v / 255, D.gama));
  const [X0, Y0, w, h] = caixa(D.x[0], D.x[1], D.y[0], D.y[1]);
  let img;
  try { img = t.getImageData(X0, Y0, w, h); } catch { return false; }   // foto de outra origem (canvas travado): sem decalque
  const d = img.data;
  const xDe = (X) => D.x[0] + ((X - px(D.x[0])) / (px(D.x[1]) - px(D.x[0]))) * (D.x[1] - D.x[0]);
  const yDe = (Y) => ((H - Y) / H) * LIV.y1;
  const suave = (s) => { const k = Math.min(1, Math.max(0, s)); return k * k * (3 - 2 * k); };
  const E = MEDIDAS.entreEixos / 2, R = MEDIDAS.rodaR;
  for (let j = 0; j < h; j++) {
    const y = yDe(Y0 + j + 0.5);
    for (let i = 0; i < w; i++) {
      const x = xDe(X0 + i + 0.5), k = (j * w + i) * 4;
      const fy = suave(Math.min(y - D.y[0], Math.min(D.y[1], yTopo(x) - 0.03) - y) / D.borda);
      const fx = suave(Math.min(x - D.x[0], D.x[1] - x) / D.borda)
        * (1 - suave((x - D.mao[0]) / 0.04) * suave((y - D.mao[1]) / 0.03));
      const fr = suave((Math.hypot(x + E, y - R) - D.roda) / 0.03);
      const r = d[k], g = d[k + 1], b = d[k + 2];
      const verde = suave((g / Math.max(r, b, 1) - D.chave[0]) / D.chave[1]);
      for (let q = 0; q < 3; q++) d[k + q] = Math.round(curvaGama[d[k + q]] * (1 - verde) + alvo[q] * verde);
      d[k + 3] = Math.round(d[k + 3] * fx * fy * fr);
    }
  }
  t.putImageData(img, X0, Y0);
  c.drawImage(tmp, X0, Y0, w, h, X0, Y0, w, h);
  return true;
}

function desenharLateral(doc, frenteADireita, foto = null, cv = doc.createElement('canvas')) {
  cv.width = LIV.W; cv.height = LIV.H;
  const c = cv.getContext('2d');
  const px = (x) => (frenteADireita ? (x - LIV.x0) : (LIV.x1 - x)) / (LIV.x1 - LIV.x0) * LIV.W;
  const py = (y) => LIV.H - (y / LIV.y1) * LIV.H;
  const poli = (pts, cor) => { c.beginPath(); pts.forEach(([x, y], i) => (i ? c.lineTo(px(x), py(y)) : c.moveTo(px(x), py(y)))); c.closePath(); c.fillStyle = cor; c.fill(); };
  c.fillStyle = COR.limao; c.fillRect(0, 0, LIV.W, LIV.H);
  // (21/11) medido na foto de lado: a lateral de trás é verde até o teto (coluna C e vigia); a porta é limão acima da
  // faixa branca; a faixa desce da coluna B (0,80 m) até a frente da porta (0,68 m), passa por cima da roda dianteira e
  // desce pela frente da caixa de roda; atrás/abaixo dela, verde; o para-lama da frente e o capô, limão.
  const FX = LISTRA.faixa, AR = LISTRA.arco;
  const caminho = [...FX, ...AR];
  const k = FX.findIndex((p) => p[0] > LISTRA.porta), A = FX[k - 1], B = FX[k];
  const yPorta = A[1] + ((B[1] - A[1]) * (LISTRA.porta - A[0])) / (B[0] - A[0]);
  poli([[-2.2, -0.1], [-2.2, 1.6], [LISTRA.porta, 1.6], [LISTRA.porta, yPorta], ...caminho.slice(k), [AR[AR.length - 1][0], -0.1]], COR.verde);
  // faixa branca (largura 0,08 m), com o filete limão por cima
  const desloc = (pts, d) => pts.map((p, i) => {
    const a = pts[Math.max(0, i - 1)], b = pts[Math.min(pts.length - 1, i + 1)];
    const nx = -(b[1] - a[1]), ny = b[0] - a[0], nl = Math.hypot(nx, ny) || 1;
    return [p[0] + (nx / nl) * d, p[1] + (ny / nl) * d];
  });
  const cima = desloc(caminho, 0.04), baixo = desloc(caminho, -0.04);
  poli([...cima, ...baixo.reverse()], COR.branco);
  c.strokeStyle = 'rgba(201,219,28,0.9)'; c.lineWidth = 3;
  c.beginPath(); desloc(caminho, 0.055).forEach(([x, y], i) => (i ? c.lineTo(px(x), py(y)) : c.moveTo(px(x), py(y)))); c.stroke();
  // o personagem da foto na lateral de trás (DECALQUE), quando a foto já carregou
  if (foto) pintarDecalque(c, doc, foto, px, py);
  // AUTDOR (como está escrito no carro), letras brancas sobre o verde, de −0,58 a 0,86 m
  c.save();
  c.fillStyle = COR.branco; c.textBaseline = 'middle'; c.textAlign = 'center';
  c.font = '600 ' + Math.round(0.23 / LIV.y1 * LIV.H) + 'px "Helvetica Neue", Helvetica, Arial, sans-serif';
  const larguraTexto = c.measureText(LISTRA.nome).width, alvo = Math.abs(px(LISTRA.texto[1]) - px(LISTRA.texto[0]));
  c.translate((px(LISTRA.texto[0]) + px(LISTRA.texto[1])) / 2, py(LISTRA.texto[2]));
  c.scale(alvo / larguraTexto, 1);
  c.shadowColor = 'rgba(0,0,0,0.25)'; c.shadowBlur = 6;
  c.fillText(LISTRA.nome, 0, 0);
  c.restore();
  // placa do número 80 (logo à frente da porta, em cima da faixa)
  const [nx, ny, nw, nh] = LISTRA.placa;
  const x0 = Math.min(px(nx - nw / 2), px(nx + nw / 2)), y0 = py(ny + nh / 2), ww = Math.abs(px(nx + nw / 2) - px(nx - nw / 2)), hh = py(ny - nh / 2) - y0;
  c.fillStyle = COR.branco; c.beginPath();
  const r = 16; c.moveTo(x0 + r, y0); c.arcTo(x0 + ww, y0, x0 + ww, y0 + hh, r); c.arcTo(x0 + ww, y0 + hh, x0, y0 + hh, r);
  c.arcTo(x0, y0 + hh, x0, y0, r); c.arcTo(x0, y0, x0 + ww, y0, r); c.fill();
  c.fillStyle = COR.numero; c.textAlign = 'center'; c.textBaseline = 'middle';
  c.font = 'italic 800 ' + Math.round(hh * 0.86) + 'px "Helvetica Neue", Helvetica, Arial, sans-serif';
  c.fillText('80', x0 + ww / 2, y0 + hh * 0.54);
  // vincos da porta (frente 0,84 m, trás −0,42 m) e maçaneta (−0,32 m, 0,69 m)
  c.strokeStyle = COR.escuro; c.lineWidth = 2.2;
  [[[0.84, 0.15], [0.84, 0.80]], [[-0.41, 0.15], [-0.42, 0.83]]].forEach(([a, b]) => { c.beginPath(); c.moveTo(px(a[0]), py(a[1])); c.lineTo(px(b[0]), py(b[1])); c.stroke(); });
  c.beginPath(); c.moveTo(px(-0.41), py(0.16)); c.lineTo(px(0.84), py(0.16)); c.stroke();
  c.fillStyle = 'rgba(10,14,12,0.6)';
  const mx = Math.min(px(-0.39), px(-0.26)); c.fillRect(mx, py(0.70), Math.abs(px(-0.26) - px(-0.39)), py(0.675) - py(0.70));
  return cv;
}

function desenharTampaTraseira(doc) {
  const cv = doc.createElement('canvas'); cv.width = 512; cv.height = 256;
  const c = cv.getContext('2d');
  c.clearRect(0, 0, 512, 256);
  c.fillStyle = COR.branco; c.textAlign = 'center'; c.textBaseline = 'middle';
  c.font = '700 150px "Helvetica Neue", Helvetica, Arial, sans-serif';
  c.fillText('CDAI', 256, 132);
  return cv;
}

function desenharTela(doc) {
  const cv = doc.createElement('canvas'); cv.width = 512; cv.height = 300;
  const c = cv.getContext('2d');
  const g = c.createLinearGradient(0, 0, 0, 300); g.addColorStop(0, '#05070d'); g.addColorStop(1, '#0b1020');
  c.fillStyle = g; c.fillRect(0, 0, 512, 300);
  c.strokeStyle = 'rgba(212,175,55,0.55)'; c.lineWidth = 3; c.strokeRect(10, 10, 492, 280);
  c.fillStyle = '#D4AF37'; c.font = '600 54px "Helvetica Neue", Helvetica, Arial, sans-serif'; c.textAlign = 'center';
  c.fillText('P1 FAST', 256, 140);
  c.fillStyle = 'rgba(245,240,224,0.55)'; c.font = '400 26px "Helvetica Neue", Helvetica, Arial, sans-serif';
  c.fillText('cockpit do piloto', 256, 190);
  return cv;
}

/** Região da tampa traseira que a textura «traseira» do app da Apple TV cobre: u = 0.5 + z/zLarg, v = (y − y0)/alt. */
export const TRASEIRA_APP = Object.freeze({ zLarg: 1.8, y0: 0.15, alt: 1.35 });

/** Traseira do app: fundo verde (limão acima da linha do teto, regra PINTURA.tras.y) com o CDAI no MESMO lugar da TV web. */
function desenharTraseiraApp(doc) {
  const W = 512, H = 384, cv = doc.createElement('canvas'); cv.width = W; cv.height = H;
  const c = cv.getContext('2d');
  const py = (y) => (1 - (y - TRASEIRA_APP.y0) / TRASEIRA_APP.alt) * H, pu = (z) => (0.5 + z / TRASEIRA_APP.zLarg) * W;
  const g = c.createLinearGradient(0, py(PINTURA.tras.y[1]), 0, py(PINTURA.tras.y[0]));
  g.addColorStop(0, COR.limao); g.addColorStop(1, COR.verde);
  c.fillStyle = g; c.fillRect(0, 0, W, H);
  const zA = -PINTURA.tampa.zLarg / 2, zB = PINTURA.tampa.zLarg / 2;   // a caixa do CDAI da TV web (u de 0 a 1)
  const x0 = pu(PINTURA.tampa.sinal < 0 ? zA : zB), x1 = pu(PINTURA.tampa.sinal < 0 ? zB : zA);
  c.drawImage(desenharTampaTraseira(doc), x0, py(PINTURA.tampa.y0 + PINTURA.tampa.alt), x1 - x0, py(PINTURA.tampa.y0) - py(PINTURA.tampa.y0 + PINTURA.tampa.alt));
  return cv;
}

/** As artes da pintura em canvas (as MESMAS da TV web) — o app da Apple TV as grava em PNG pelo exportador.
 *  `foto` = a do decalque já carregada (carregarDecalque); sem ela a lateral sai sem o personagem. */
export function texturasDaPintura(doc = globalThis.document, foto = null) {
  return { ladoD: desenharLateral(doc, true, foto), ladoE: desenharLateral(doc, false, foto), traseira: desenharTraseiraApp(doc), tela: desenharTela(doc) };
}

/** Pintura com a lateral projetada (z > 0 = lado direito; z < 0 = esquerdo) e topo/frente limão, traseira verde. */
function materialPintura(THREE, doc) {
  const m = new THREE.MeshPhysicalMaterial({ color: 0xffffff, metalness: 0.18, roughness: 0.34, clearcoat: 1, clearcoatRoughness: 0.07, envMapIntensity: 1.15 });
  const cLimao = new THREE.Color(COR.limao).convertSRGBToLinear(), cVerde = new THREE.Color(COR.verde).convertSRGBToLinear();
  if (!doc) { m.color.copy(cVerde); return m; }
  const tD = new THREE.CanvasTexture(desenharLateral(doc, true)), tE = new THREE.CanvasTexture(desenharLateral(doc, false));
  const tT = new THREE.CanvasTexture(desenharTampaTraseira(doc));
  [tD, tE, tT].forEach((t) => { t.anisotropy = 8; t.wrapS = t.wrapT = THREE.ClampToEdgeWrapping; });
  // o personagem entra assim que a foto carrega: redesenha as duas laterais no MESMO canvas da textura
  carregarDecalque(doc).then((foto) => {
    if (!foto) return;
    desenharLateral(doc, true, foto, tD.image); desenharLateral(doc, false, foto, tE.image);
    tD.needsUpdate = true; tE.needsUpdate = true;
  });
  m.onBeforeCompile = (sh) => {
    sh.uniforms.ladoD = { value: tD }; sh.uniforms.ladoE = { value: tE }; sh.uniforms.tampaT = { value: tT };
    sh.uniforms.corTopo = { value: cLimao }; sh.uniforms.corTras = { value: cVerde };
    sh.vertexShader = 'varying vec3 vPosCarro;\nvarying vec3 vNorCarro;\n' + sh.vertexShader.replace('#include <begin_vertex>',
      '#include <begin_vertex>\nvPosCarro = position;\nvNorCarro = normal;');
    sh.fragmentShader = 'uniform sampler2D ladoD;\nuniform sampler2D ladoE;\nuniform sampler2D tampaT;\nuniform vec3 corTopo;\nuniform vec3 corTras;\nvarying vec3 vPosCarro;\nvarying vec3 vNorCarro;\n' +
      sh.fragmentShader.replace('#include <color_fragment>', [
        '#include <color_fragment>',
        'vec3 nC = normalize(vNorCarro);',
        'float lado = smoothstep(' + fl(PINTURA.ladoMistura[0]) + ', ' + fl(PINTURA.ladoMistura[1]) + ', abs(nC.z));',
        'vec2 uvL = vec2((vPosCarro.x - (' + fl(PINTURA.lado.x0) + ')) / ' + fl(PINTURA.lado.larg) + ', vPosCarro.y / ' + fl(PINTURA.lado.alt) + ');',
        'vec3 cLado = vPosCarro.z > 0.0 ? texture2D(ladoD, uvL).rgb : texture2D(ladoE, vec2(1.0 - uvL.x, uvL.y)).rgb;',
        'cLado = pow(cLado, vec3(2.2));',
        'float tras = smoothstep(' + fl(PINTURA.tras.x[0]) + ', ' + fl(PINTURA.tras.x[1]) + ', vPosCarro.x) * (1.0 - smoothstep(' + fl(PINTURA.tras.y[0]) + ', ' + fl(PINTURA.tras.y[1]) + ', vPosCarro.y));',
        'vec3 cTopo = mix(corTopo, corTras, tras);',
        // CDAI na tampa traseira (só na face de trás)
        'float face = smoothstep(' + fl(PINTURA.tampa.face[0]) + ', ' + fl(PINTURA.tampa.face[1]) + ', nC.x);',
        'vec2 uvT = vec2(0.5 - ' + fl(PINTURA.tampa.sinal) + ' * vPosCarro.z / ' + fl(PINTURA.tampa.zLarg) + ', (vPosCarro.y - ' + fl(PINTURA.tampa.y0) + ') / ' + fl(PINTURA.tampa.alt) + ');',
        'if (uvT.x > 0.0 && uvT.x < 1.0 && uvT.y > 0.0 && uvT.y < 1.0) { vec4 tc = texture2D(tampaT, uvT); cTopo = mix(cTopo, pow(tc.rgb, vec3(2.2)), tc.a * face); }',
        'diffuseColor.rgb = mix(cTopo, cLado, lado);',
      ].join('\n'));
  };
  m.customProgramCacheKey = () => 'celta-pintura-v2';
  return m;
}

function tubo(THREE, pts, r, mat, seg) {
  const c = new THREE.CatmullRomCurve3(pts.map((p) => new THREE.Vector3(p[0], p[1], p[2])), false, 'centripetal');
  return new THREE.Mesh(new THREE.TubeGeometry(c, seg || Math.max(16, pts.length * 14), r, 10, false), mat);
}
function caixa(THREE, w, h, d, x, y, z, mat) {
  const o = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat); o.position.set(x, y, z); return o;
}
function cil(THREE, r, h, mat, seg) { return new THREE.Mesh(new THREE.CylinderGeometry(r, r, h, seg || 24), mat); }

/** Uma roda completa (pneu, aro preto, disco e pinça). Eixo da roda = z; face externa para +z. */
function criarRoda(THREE, M) {
  const g = new THREE.Group(), gira = new THREE.Group();
  g.add(gira);
  const R = MEDIDAS.rodaR, L = MEDIDAS.pneuL / 2, AR = MEDIDAS.aroR;
  const perfil = [[AR, -L * 0.92], [0.236, -L], [0.268, -L * 0.98], [0.282, -L * 0.86], [R, -L * 0.55], [R, L * 0.55],
    [0.282, L * 0.86], [0.268, L * 0.98], [0.236, L], [AR, L * 0.92]].map(([r, y]) => new THREE.Vector2(r, y));
  const pneu = new THREE.Mesh(new THREE.LatheGeometry(perfil, 72), M.borracha);
  pneu.rotation.x = Math.PI / 2; gira.add(pneu);
  // ombro do pneu com sulcos (anel fino mais claro na lateral)
  const faixa = new THREE.Mesh(new THREE.TorusGeometry(0.255, 0.003, 6, 72), M.borrachaClara);
  faixa.position.z = L * 0.99; gira.add(faixa);
  // aro
  const barril = new THREE.Mesh(new THREE.CylinderGeometry(AR, AR, L * 1.7, 48, 1, true), M.aro);
  barril.rotation.x = Math.PI / 2; gira.add(barril);
  const borda = new THREE.Mesh(new THREE.TorusGeometry(AR - 0.004, 0.007, 10, 64), M.aroBorda);
  borda.position.z = L * 0.78; gira.add(borda);
  const fundo = new THREE.Mesh(new THREE.CircleGeometry(AR - 0.01, 48), M.aroFundo);
  fundo.position.z = -0.01; gira.add(fundo);
  for (let i = 0; i < 10; i++) {
    const raio = new THREE.Mesh(new THREE.BoxGeometry(0.15, 0.024, 0.018), M.aro);
    const a = (i / 10) * Math.PI * 2;
    raio.position.set(Math.cos(a) * 0.105, Math.sin(a) * 0.105, L * 0.55 - 0.01 * Math.abs(Math.cos(a * 2)));
    raio.rotation.z = a; gira.add(raio);
  }
  const cubo = cil(THREE, 0.048, 0.05, M.aro, 32); cubo.rotation.x = Math.PI / 2; cubo.position.z = L * 0.55; gira.add(cubo);
  for (let i = 0; i < 4; i++) {
    const a = (i / 4) * Math.PI * 2 + Math.PI / 4, p = cil(THREE, 0.008, 0.03, M.cromo, 12);
    p.rotation.x = Math.PI / 2; p.position.set(Math.cos(a) * 0.032, Math.sin(a) * 0.032, L * 0.55 + 0.02); gira.add(p);
  }
  // disco e pinça (o disco gira, a pinça não)
  const disco = cil(THREE, 0.13, 0.022, M.disco, 48); disco.rotation.x = Math.PI / 2; disco.position.z = -0.03; gira.add(disco);
  const pinca = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.12, 0.06), M.pinca);
  pinca.position.set(-0.11, 0.05, -0.03); pinca.rotation.z = 0.5; g.add(pinca);
  return { g, gira };
}

/**
 * Monta o Celta. doc = documento do navegador (para a pintura); sem ele o carro sai verde liso.
 * Devolve { grupo, corpo, materiais, rodas, pecas, raioX(f), inclinar(rolagem, arfagem), girarRodas(rad) }.
 */
export function criarCelta(THREE, { doc = globalThis.document } = {}) {
  const M = {
    pintura: materialPintura(THREE, doc),
    vidro: new THREE.MeshPhysicalMaterial({ color: 0x0a1016, metalness: 0, roughness: 0.04, transparent: true, opacity: 0.5, envMapIntensity: 1.6, clearcoat: 1, clearcoatRoughness: 0.02, depthWrite: false }),
    escuro: new THREE.MeshStandardMaterial({ color: 0x0b0c0e, roughness: 0.82, metalness: 0.05 }),
    borracha: new THREE.MeshStandardMaterial({ color: 0x121314, roughness: 0.9, metalness: 0 }),
    borrachaClara: new THREE.MeshStandardMaterial({ color: 0x2a2c2f, roughness: 0.8 }),
    aro: new THREE.MeshStandardMaterial({ color: 0x15171a, roughness: 0.32, metalness: 0.85 }),
    aroBorda: new THREE.MeshStandardMaterial({ color: 0x5b5f66, roughness: 0.22, metalness: 1 }),
    aroFundo: new THREE.MeshStandardMaterial({ color: 0x050506, roughness: 1 }),
    cromo: new THREE.MeshStandardMaterial({ color: 0xc9ccd1, roughness: 0.15, metalness: 1 }),
    disco: new THREE.MeshStandardMaterial({ color: 0x8d9198, roughness: 0.38, metalness: 0.9 }),
    pinca: new THREE.MeshStandardMaterial({ color: 0xb3261e, roughness: 0.35, metalness: 0.3 }),
    farol: new THREE.MeshPhysicalMaterial({ color: 0x1a1d22, roughness: 0.05, metalness: 0.4, clearcoat: 1, envMapIntensity: 2 }),
    farolLuz: new THREE.MeshStandardMaterial({ color: 0xe8f1ff, emissive: 0xcfe2ff, emissiveIntensity: 1.6, roughness: 0.2 }),
    lanterna: new THREE.MeshPhysicalMaterial({ color: 0x8a0d12, emissive: 0x5a0508, emissiveIntensity: 0.6, roughness: 0.1, clearcoat: 1 }),
    lanternaClara: new THREE.MeshPhysicalMaterial({ color: 0xbfc3c8, roughness: 0.08, metalness: 0.3, clearcoat: 1 }),
    gaiola: new THREE.MeshStandardMaterial({ color: 0xb9bcc0, roughness: 0.35, metalness: 0.9 }),
    banco: new THREE.MeshStandardMaterial({ color: 0x17191c, roughness: 0.7 }),
    painel: new THREE.MeshStandardMaterial({ color: 0x101114, roughness: 0.75 }),
    motor: new THREE.MeshStandardMaterial({ color: 0x3a3d42, roughness: 0.45, metalness: 0.7 }),
    tampaMotor: new THREE.MeshStandardMaterial({ color: 0x9e1b1b, roughness: 0.35, metalness: 0.5 }),
    escape: new THREE.MeshStandardMaterial({ color: 0x8c7b6a, roughness: 0.4, metalness: 0.9 }),
    aluminio: new THREE.MeshStandardMaterial({ color: 0xa7abb0, roughness: 0.3, metalness: 0.95 }),
    mola: new THREE.MeshStandardMaterial({ color: 0xc9a227, roughness: 0.35, metalness: 0.6 }),
    laranja: new THREE.MeshStandardMaterial({ color: 0xff6a13, roughness: 0.6 }),
    caixaPreta: new THREE.MeshStandardMaterial({ color: 0x1b1d21, roughness: 0.5, metalness: 0.3 }),
    radiador: new THREE.MeshStandardMaterial({ color: 0x2b2f35, roughness: 0.6, metalness: 0.6 }),
  };
  if (doc) {
    const tela = new THREE.CanvasTexture(desenharTela(doc));
    M.tela = new THREE.MeshStandardMaterial({ color: 0x000000, emissive: 0xffffff, emissiveMap: tela, emissiveIntensity: 0.9, roughness: 0.3 });
  } else M.tela = new THREE.MeshStandardMaterial({ color: 0x0b1020, emissive: 0x0b1020 });

  const grupo = new THREE.Group();        // o carro inteiro (fica no chão)
  const corpo = new THREE.Group();        // o que inclina com a força G (carroceria e tudo preso nela)
  grupo.add(corpo);

  // ── carroceria ──
  const geo = geometriaCarroceria(THREE);
  const lataria = new THREE.Mesh(geo, [M.pintura, M.vidro, M.escuro]);
  lataria.castShadow = true; lataria.receiveShadow = false; lataria.renderOrder = 2;
  corpo.add(lataria);
  // casca do raio-X: a MESMA lataria, só o contorno aceso (RAIOX)
  const fantasma = new THREE.ShaderMaterial({
    uniforms: { cor: { value: new THREE.Color(RAIOX.casca) }, base: { value: RAIOX.base }, borda: { value: RAIOX.borda }, expoente: { value: RAIOX.expoente }, f: { value: 0 } },
    vertexShader: 'varying vec3 vN; varying vec3 vV;\nvoid main(){ vec4 mv = modelViewMatrix * vec4(position, 1.0); vN = normalize(normalMatrix * normal); vV = normalize(-mv.xyz); gl_Position = projectionMatrix * mv; }',
    fragmentShader: 'uniform vec3 cor; uniform float base; uniform float borda; uniform float expoente; uniform float f; varying vec3 vN; varying vec3 vV;\n' +
      'void main(){ float r = pow(1.0 - abs(dot(normalize(vN), normalize(vV))), expoente); gl_FragColor = vec4(cor, (base + borda * r) * f); }',
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
  });
  const casca = new THREE.Mesh(geo, fantasma);
  casca.renderOrder = 3; casca.visible = false; casca.castShadow = false;
  corpo.add(casca);
  M.casca = fantasma;

  const pecas = {};
  const ext = new THREE.Group(); corpo.add(ext); pecas.externas = ext;
  // faróis (Celta 2ª geração: grandes, puxados para o para-lama)
  for (const s of [-1, 1]) {
    const f = new THREE.Mesh(new THREE.SphereGeometry(1, 32, 18), M.farol);
    f.scale.set(0.09, 0.045, 0.21); f.position.set(1.79, 0.64, s * 0.52); f.rotation.y = s * 0.55; ext.add(f);
    const luz = new THREE.Mesh(new THREE.SphereGeometry(1, 20, 12), M.farolLuz);
    luz.scale.set(0.026, 0.02, 0.045); luz.position.set(1.865, 0.635, s * 0.46); ext.add(luz);
    // lanternas traseiras verticais
    const l = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.25, 0.15), M.lanterna);
    l.position.set(-1.69, 0.84, s * 0.66); l.rotation.y = -s * 0.45; ext.add(l);
    const lc = new THREE.Mesh(new THREE.BoxGeometry(0.071, 0.07, 0.151), M.lanternaClara);
    lc.position.set(-1.70, 0.70, s * 0.66); lc.rotation.y = -s * 0.45; ext.add(lc);
    // retrovisores (verdes na foto), no pé da coluna A, rente à cintura
    const haste = caixa(THREE, 0.06, 0.03, 0.08, 0.54, 0.84, s * 0.80, M.pintura); ext.add(haste);
    const capa = new THREE.Mesh(new THREE.SphereGeometry(1, 20, 14), M.pintura);
    capa.scale.set(0.075, 0.05, 0.10); capa.position.set(0.47, 0.87, s * 0.87); ext.add(capa);
    const espelho = new THREE.Mesh(new THREE.PlaneGeometry(0.13, 0.08), M.cromo);
    espelho.position.set(0.40, 0.87, s * 0.875); espelho.rotation.y = -Math.PI / 2; ext.add(espelho);
  }
  // grade de cima, grade do para-choque (colmeia escura), gancho de reboque laranja
  ext.add(caixa(THREE, 0.04, 0.05, 0.50, 1.915, 0.60, 0, M.escuro));
  ext.add(caixa(THREE, 0.06, 0.17, 0.86, 1.915, 0.44, 0, M.escuro));
  for (let i = -3; i <= 3; i++) ext.add(caixa(THREE, 0.062, 0.008, 0.84, 1.917, 0.44 + i * 0.022, 0, M.caixaPreta));
  const reboque = caixa(THREE, 0.16, 0.025, 0.035, 1.95, 0.27, 0.30, M.laranja); reboque.rotation.z = -0.5; ext.add(reboque);
  const reboqueT = caixa(THREE, 0.025, 0.13, 0.035, -1.77, 0.25, 0.38, M.laranja); ext.add(reboqueT);
  // aerofólio no alto da tampa traseira (foto: de −1,55 a −1,40 m, a 1,22–1,27 m)
  const aero = new THREE.Mesh(new THREE.BoxGeometry(0.20, 0.025, 1.20), M.escuro);
  aero.position.set(-1.48, 1.268, 0); aero.rotation.z = -0.30; ext.add(aero);
  // antena/câmera no teto não desenhada (não confirmada)

  // ── por dentro: gaiola, banco, volante, painel, câmbio, pedais ──
  const dentro = new THREE.Group(); corpo.add(dentro); pecas.interior = dentro;
  for (const s of [-1, 1]) {
    dentro.add(tubo(THREE, [[-0.42, 0.24, s * 0.62], [-0.42, 0.9, s * 0.63], [-0.42, 1.20, s * 0.55], [-0.42, 1.25, s * 0.3], [-0.42, 1.26, 0]], 0.019, M.gaiola));
    dentro.add(tubo(THREE, [[-0.42, 1.23, s * 0.52], [0.0, 1.24, s * 0.55], [0.35, 1.05, s * 0.60], [0.62, 0.86, s * 0.64], [0.82, 0.72, s * 0.66], [0.92, 0.30, s * 0.64]], 0.017, M.gaiola));
    dentro.add(tubo(THREE, [[-0.42, 1.21, s * 0.50], [-1.0, 0.92, s * 0.55], [-1.45, 0.40, s * 0.58]], 0.016, M.gaiola));
  }
  dentro.add(tubo(THREE, [[-0.42, 0.32, -0.66], [0.25, 0.55, -0.70], [0.88, 0.35, -0.68]], 0.016, M.gaiola));
  dentro.add(tubo(THREE, [[-0.42, 0.72, -0.66], [0.25, 0.50, -0.70], [0.88, 0.70, -0.68]], 0.016, M.gaiola));
  dentro.add(tubo(THREE, [[-0.42, 1.25, -0.30], [-0.42, 0.60, 0.40]], 0.016, M.gaiola));
  // banco concha do piloto (lado esquerdo do carro = z negativo)
  const assento = caixa(THREE, 0.46, 0.09, 0.44, -0.12, 0.34, -0.36, M.banco); dentro.add(assento);
  const encosto = caixa(THREE, 0.09, 0.66, 0.46, -0.37, 0.70, -0.36, M.banco); encosto.rotation.z = 0.18; dentro.add(encosto);
  for (const s of [-1, 1]) { const ab = caixa(THREE, 0.30, 0.55, 0.05, -0.30, 0.68, -0.36 + s * 0.22, M.banco); ab.rotation.z = 0.18; dentro.add(ab); }
  // painel e tela do piloto
  const painelM = caixa(THREE, 0.26, 0.20, 1.30, 0.62, 0.76, 0, M.painel); dentro.add(painelM);
  const tela = new THREE.Mesh(new THREE.PlaneGeometry(0.235, 0.15), M.tela);
  tela.position.set(0.475, 0.93, -0.22); tela.rotation.y = -Math.PI / 2; tela.rotation.x = 0; tela.rotateX(-0.25); dentro.add(tela);
  const telaCx = caixa(THREE, 0.02, 0.165, 0.25, 0.485, 0.93, -0.22, M.caixaPreta); telaCx.rotation.z = -0.25; dentro.add(telaCx);
  // volante (aro + 3 raios + coluna)
  const vol = new THREE.Group(); vol.position.set(0.36, 0.86, -0.36); vol.rotation.z = 0.35; dentro.add(vol);
  const aroV = new THREE.Mesh(new THREE.TorusGeometry(0.165, 0.017, 12, 48), M.banco); aroV.rotation.y = Math.PI / 2; vol.add(aroV);
  for (const a of [0, 2.2, 4.08]) { const r = caixa(THREE, 0.012, 0.16, 0.03, 0, Math.sin(a) * 0.08, Math.cos(a) * 0.08, M.caixaPreta); r.rotation.x = -a; vol.add(r); }
  const colV = cil(THREE, 0.025, 0.36, M.caixaPreta, 16); colV.rotation.z = Math.PI / 2 + 0.35; colV.position.set(0.51, 0.80, -0.36); dentro.add(colV);
  pecas.volante = vol;
  // câmbio (alavanca + bola)
  const alav = cil(THREE, 0.008, 0.22, M.cromo, 10); alav.position.set(0.18, 0.47, 0); alav.rotation.z = 0.15; dentro.add(alav);
  const bola = new THREE.Mesh(new THREE.SphereGeometry(0.028, 18, 12), M.banco); bola.position.set(0.164, 0.58, 0); dentro.add(bola);
  dentro.add(caixa(THREE, 0.30, 0.10, 0.18, 0.18, 0.30, 0, M.painel));
  // pedais
  [-0.47, -0.38, -0.29].forEach((z) => { const p = caixa(THREE, 0.02, 0.09, 0.06, 0.86, 0.32, z, M.aluminio); p.rotation.z = 0.35; dentro.add(p); });
  // extintor
  const ext2 = cil(THREE, 0.04, 0.32, M.pinca, 18); ext2.rotation.x = Math.PI / 2; ext2.position.set(0.05, 0.27, 0.24); dentro.add(ext2);

  // ── equipamentos (peças de desenho onde os pontos de status ficam) ──
  const eq = new THREE.Group(); corpo.add(eq); pecas.equipamentos = eq;
  const ft = caixa(THREE, 0.20, 0.14, 0.06, 0.42, 0.62, 0.38, M.caixaPreta); ft.rotation.y = -0.4; eq.add(ft);
  const ftTela = new THREE.Mesh(new THREE.PlaneGeometry(0.15, 0.09), M.tela); ftTela.position.set(0.42, 0.62, 0.35); ftTela.rotation.y = Math.PI - 0.4; eq.add(ftTela);
  eq.add(caixa(THREE, 0.08, 0.05, 0.05, 0.56, 0.48, 0.46, M.caixaPreta));                 // Nano
  // RaceBox e câmera (22/11, pela pista do arrasto dele): RaceBox em cima do arco da gaiola, atrás da cabeça do piloto;
  // câmera no alto do para-brisa, do lado do piloto, olhando para a frente
  eq.add(caixa(THREE, 0.09, 0.025, 0.06, -0.42, 1.292, 0.0, M.caixaPreta));               // RaceBox (no arco da gaiola)
  const cam = caixa(THREE, 0.05, 0.045, 0.06, 0.20, 1.20, -0.25, M.caixaPreta); eq.add(cam); // câmera (alto do para-brisa)
  const lente = cil(THREE, 0.016, 0.02, M.vidro, 16); lente.rotation.z = Math.PI / 2; lente.position.set(0.23, 1.20, -0.25); eq.add(lente);
  const tanque = caixa(THREE, 0.40, 0.24, 0.56, -1.38, 0.40, 0, M.aluminio); eq.add(tanque);   // tanque no porta-malas
  eq.add(cil(THREE, 0.04, 0.05, M.caixaPreta, 16).translateX(-1.30).translateY(0.54));

  // ── motor e cofre ──
  const cofre = new THREE.Group(); corpo.add(cofre); pecas.motor = cofre;
  cofre.add(caixa(THREE, 0.34, 0.34, 0.56, 1.36, 0.52, -0.04, M.motor));                    // bloco (transversal)
  cofre.add(caixa(THREE, 0.20, 0.07, 0.50, 1.36, 0.73, -0.04, M.tampaMotor));               // tampa de válvulas
  cofre.add(caixa(THREE, 0.06, 0.40, 1.00, 1.76, 0.48, 0, M.radiador));                      // radiador
  const borb = cil(THREE, 0.04, 0.09, M.aluminio, 24); borb.rotation.x = Math.PI / 2; borb.position.set(1.30, 0.70, 0.12); cofre.add(borb);
  for (let i = 0; i < 4; i++) cofre.add(tubo(THREE, [[1.30, 0.70, 0.08], [1.26, 0.76, -0.04 + i * 0.0], [1.24, 0.66, -0.24 + i * 0.13]], 0.016, M.aluminio, 20));
  const escape = tubo(THREE, [[1.48, 0.50, -0.26], [1.60, 0.36, -0.05], [1.36, 0.24, 0.12], [1.02, 0.25, 0.18], [0.0, 0.19, 0.24], [-1.2, 0.21, 0.36], [-1.76, 0.25, 0.42]], 0.026, M.escape, 160);
  cofre.add(escape);
  const cremalheira = cil(THREE, 0.025, 0.90, M.aluminio, 16); cremalheira.rotation.x = Math.PI / 2; cremalheira.position.set(1.06, 0.38, 0); cofre.add(cremalheira);
  const regua = cil(THREE, 0.012, 0.30, M.cromo, 12); regua.rotation.x = Math.PI / 2; regua.position.set(1.06, 0.43, 0.26); cofre.add(regua);
  const mestre = cil(THREE, 0.035, 0.16, M.aluminio, 18); mestre.rotation.z = Math.PI / 2; mestre.position.set(1.00, 0.70, -0.42); cofre.add(mestre);
  const servo = cil(THREE, 0.10, 0.07, M.caixaPreta, 32); servo.rotation.z = Math.PI / 2; servo.position.set(0.93, 0.70, -0.42); cofre.add(servo);
  const sensRot = cil(THREE, 0.018, 0.05, M.caixaPreta, 12); sensRot.position.set(1.52, 0.42, -0.18); cofre.add(sensRot);

  // ── suspensão (amortecedor + mola em cada canto) ──
  const susp = new THREE.Group(); corpo.add(susp); pecas.suspensao = susp;
  for (const cx of RODAS_X) for (const s of [-1, 1]) {
    const base = [cx, 0.36, s * 0.58], topo = [cx, 0.80, s * 0.50];
    susp.add(tubo(THREE, [base, topo], 0.018, M.cromo, 4));
    const pts = [];
    for (let i = 0; i <= 120; i++) {
      const t = i / 120, a = t * Math.PI * 2 * 7;
      const y = lerp(0.42, 0.72, t), z = lerp(base[2], topo[2], (y - 0.36) / 0.44);
      pts.push([cx + Math.cos(a) * 0.05, y, z + Math.sin(a) * 0.05]);
    }
    susp.add(tubo(THREE, pts, 0.007, M.mola, 600));
  }

  // ── rodas (não inclinam com a carroceria) ──
  const rodas = [];
  for (const cx of RODAS_X) for (const s of [-1, 1]) {
    const r = criarRoda(THREE, M);
    r.g.position.set(cx, MEDIDAS.rodaR, s * MEDIDAS.bitolaMeia);
    if (s < 0) r.g.rotation.y = Math.PI;
    r.g.traverse((o) => { if (o.isMesh) { o.castShadow = true; } });
    grupo.add(r.g); rodas.push(Object.assign(r, { lado: s }));
  }
  // sombras: tudo do carro projeta sombra
  corpo.traverse((o) => { if (o.isMesh) o.castShadow = true; });

  let fracaoRaioX = 0;
  return {
    grupo, corpo, materiais: M, rodas, pecas,
    /** Pontos do lado de FORA do carro (lataria, peças de fora e rodas), em metros no espaço do grupo: projetados na tela,
     *  dão o retângulo do carro que as placas da visão Equipamentos não podem cobrir (22/11). O app da Apple TV leva os
     *  MESMOS pontos no índice exportado (ios/p1fast-tv/tools/exportar-celta.mjs). */
    contorno: contornoDoCarro(THREE, grupo, [pecas.interior, pecas.equipamentos, pecas.motor, pecas.suspensao, casca]),
    /** 0 = carro normal; 1 = raio-X (lataria só contorno, RAIOX; vê-se motor, cabine e sensores). A TV usa sempre 1. */
    raioX(f) {
      fracaoRaioX = clamp(f, 0, 1);
      const p = M.pintura;
      p.transparent = fracaoRaioX > 0.001; p.opacity = lerp(1, RAIOX.pintura, fracaoRaioX); p.depthWrite = fracaoRaioX < 0.5;
      M.vidro.opacity = lerp(0.5, RAIOX.vidro, fracaoRaioX);
      M.escuro.transparent = fracaoRaioX > 0.001; M.escuro.opacity = lerp(1, RAIOX.escuro, fracaoRaioX);
      for (const m of [M.farol, M.lanterna, M.lanternaClara]) { m.transparent = fracaoRaioX > 0.001; m.opacity = lerp(1, RAIOX.luzes, fracaoRaioX); }
      lataria.castShadow = fracaoRaioX < 0.5;
      casca.visible = fracaoRaioX > 0.001; casca.castShadow = false; M.casca.uniforms.f.value = fracaoRaioX;
      p.needsUpdate = true; M.escuro.needsUpdate = true;
    },
    raioXAtual: () => fracaoRaioX,
    /** Inclina a carroceria (radianos): rolagem em torno de x, arfagem em torno de z. As rodas ficam no chão. */
    inclinar(rolagem, arfagem) { corpo.rotation.x = rolagem; corpo.rotation.z = arfagem; },
    /** Gira as rodas (radianos acumulados). */
    girarRodas(ang) { for (const r of rodas) r.gira.rotation.z = -ang * r.lado; },
  };
}

/** Os pontos mais de fora do carro em 64 direções (esfera de Fibonacci): o maior alcance em cada direção entre os vértices
 *  das peças de FORA (o que está em `dentro` fica de fora da conta). Determinístico: mesma forma = mesmos pontos. */
export function contornoDoCarro(THREE, grupo, dentro) {
  grupo.updateMatrixWorld(true);
  const inv = new THREE.Matrix4().copy(grupo.matrixWorld).invert();
  const ignorar = new Set();
  for (const g of dentro) if (g) g.traverse((o) => ignorar.add(o));
  const vs = [], v = new THREE.Vector3(), m = new THREE.Matrix4();
  grupo.traverse((o) => {
    if (!o.isMesh || ignorar.has(o) || !o.geometry || !o.geometry.attributes.position) return;
    m.multiplyMatrices(inv, o.matrixWorld);
    const pos = o.geometry.attributes.position;
    for (let i = 0; i < pos.count; i++) { v.fromBufferAttribute(pos, i).applyMatrix4(m); vs.push(v.x, v.y, v.z); }
  });
  const N = 64, ouro = Math.PI * (3 - Math.sqrt(5)), achados = new Map(), dirs = [[1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0], [0, 0, 1], [0, 0, -1]];
  for (let k = 0; k < N; k++) {
    const y = 1 - (2 * (k + 0.5)) / N, r = Math.sqrt(1 - y * y), a = ouro * k;
    dirs.push([Math.cos(a) * r, y, Math.sin(a) * r]);
  }
  for (const [dx, y, dz] of dirs) {
    let melhor = -Infinity, j = -1;
    for (let i = 0; i < vs.length; i += 3) { const d = vs[i] * dx + vs[i + 1] * y + vs[i + 2] * dz; if (d > melhor) { melhor = d; j = i; } }
    if (j >= 0) { const q = [vs[j], vs[j + 1], vs[j + 2]].map((n) => Math.round(n * 1000) / 1000); achados.set(q.join(','), q); }
  }
  return [...achados.values()];
}

export default { MEDIDAS, curva, geometriaCarroceria, criarCelta, contornoDoCarro };
