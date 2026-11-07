// gerar-proposta-desenho-pista.mjs — PROPOSTA de linha cinza (meio da pista) reconstruída das passagens reais (Flávio, 07/11/2026 ~17h15).
// NÃO mexe na linha oficial (#track / pista-cb-polyline.js / pista-oficial-brasilia.js «NÃO SUAVIZAR»): só gera uma CAMADA para a tela
// web/editor-pista/desenho.html, para ele comparar e decidir.
// Regra dele (ditado 07/11): antes da curva o carro anda pelo lado de FORA; no ápice que ele marcou o carro está na borda de DENTRO
// (CURVA 01 = canto direito; BRUXA = lado esquerdo). Usamos também a saída pelo lado de fora («use toda a largura da pista na saída»).
// Conta: (1) caminho real do carro = mediana, a cada 5 m da linha atual, de onde as passagens >50 km/h cruzam (3 gravações de 31/10);
// (2) em cada ponto-chave, o meio da pista fica a meia largura do carro (entrada/saída: para dentro da curva) ou do ápice marcado
// (para fora da curva); (3) entre pontos-chave, o afastamento meio×carro vai de um valor ao outro em linha reta; (4) meio = carro + afastamento.
// Largura NÃO é conhecida (não achei a oficial) → sai uma linha para cada largura de LARGURAS.
// Fail-closed: curva sem entrada/saída/ápice no traçado, faixa sem dado maior que 60 m, linha nova que volta para trás ou carro fora da
// pista nova = saída 1.
import { writeFileSync } from 'node:fs';
const R = process.cwd();
const { POLILINHA } = await import(R + '/web/command-box/pista-cb-polyline.js');
const { RASTRO } = await import(R + '/web/editor-pista/rastro-editor.js');
const { TRECHOS_BRASILIA } = await import(R + '/web/command-box/trechos-brasilia.js');
const { geoParaCommandBox: G } = await import(R + '/web/cockpit/pista-brasilia-commandbox.js');
const LARGURAS = [10, 12, 14, 16];
const erros = [];
const o0 = G(-15.775, -47.899), ax = G(-15.775, -47.898), ay = G(-15.774, -47.899);
const PXM = (Math.hypot(ax.x - o0.x, ax.y - o0.y) / 107.127 + Math.hypot(ay.x - o0.x, ay.y - o0.y) / 110.540) / 2;
const P = POLILINHA, n = P.length;
const S = [0]; for (let i = 1; i < n; i++) S.push(S[i - 1] + Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]));
const L = S[n - 1];
function projetar(x, y) {
  let mel = null;
  for (let i = 0; i < n - 1; i++) {
    const [x1, y1] = P[i], [x2, y2] = P[i + 1], dx = x2 - x1, dy = y2 - y1, l2 = dx * dx + dy * dy || 1e-9;
    let t = ((x - x1) * dx + (y - y1) * dy) / l2; t = Math.max(0, Math.min(1, t));
    const px = x1 + t * dx, py = y1 + t * dy, dd = (x - px) ** 2 + (y - py) ** 2;
    if (!mel || dd < mel.dd) { const l = Math.sqrt(l2); mel = { dd, s: S[i] + t * l, d: ((x - px) * dy / l + (y - py) * -dx / l) }; }
  }
  return mel;  // d em px; + = esquerda no sentido da polilinha (= sentido do carro, conferido em medir-lado.mjs)
}
function noPonto(s) {  // ponto e normal-esquerda da linha atual na posição s (px)
  s = ((s % L) + L) % L; let i = 0; while (i < n - 2 && S[i + 1] < s) i++;
  const [x1, y1] = P[i], [x2, y2] = P[i + 1], l = Math.hypot(x2 - x1, y2 - y1) || 1e-9, t = (s - S[i]) / l;
  return { x: x1 + t * (x2 - x1), y: y1 + t * (y2 - y1), nx: (y2 - y1) / l, ny: -(x2 - x1) / l };
}
// (1) caminho real
const BIN = 5 * PXM, nb = Math.floor(L / BIN), bins = Array.from({ length: nb }, () => []);
for (const g of RASTRO) for (const t of g.trechos) for (const p of t) {
  if (p[2] <= 50) continue; const q = projetar(p[0], p[1]); const dm = q.d / PXM; if (Math.abs(dm) < 60) bins[Math.min(nb - 1, Math.floor(q.s / BIN))].push(dm);
}
const med = (a) => { const b = [...a].sort((x, y) => x - y); return b[Math.floor(b.length / 2)]; };
let d = bins.map((b) => (b.length >= 3 ? med(b) : null));
// buracos: preencher em linha reta entre vizinhos (volta fechada); buraco > 60 m reprova
const tem = d.map((x, k) => (x != null ? k : -1)).filter((k) => k >= 0);
if (!tem.length) erros.push('nenhum dado do carro');
for (let j = 0; j < tem.length; j++) {
  const a = tem[j], b = tem[(j + 1) % tem.length], gap = ((b - a + nb) % nb) || nb;
  if (gap > 1) { if (gap * 5 > 60) erros.push(`faixa sem carro de ${(gap - 1) * 5} m a partir de ${(a * 5)} m`);
    for (let k = 1; k < gap; k++) d[(a + k) % nb] = d[a] + (d[b] - d[a]) * k / gap; }
}
// (2) pontos-chave
const meio = (Lg) => ({ lat: (Lg.a.lat + Lg.b.lat) / 2, lng: (Lg.a.lng + Lg.b.lng) / 2 });
const sDe = (g) => { const c = G(g.lat, g.lng); return projetar(c.x, c.y); };
const dEm = (s) => { const k = ((s / BIN) % nb + nb) % nb, k0 = Math.floor(k) % nb, k1 = (k0 + 1) % nb, f = k - Math.floor(k); return d[k0] * (1 - f) + d[k1] * f; };
const curvas = TRECHOS_BRASILIA.map((c) => {
  const e = sDe(meio(c.entrada_line_gps)), s = sDe(meio(c.saida_line_gps));
  const aps = (c.apices_gps?.length ? c.apices_gps : [c.apice_gps]).map(sDe);
  // lado da curva = giro da linha atual da entrada à saída (SVG: y para baixo, giro > 0 = DIREITA)
  let giro = 0, sa = e.s, ang0 = null;
  const passo = 2 * PXM, fim = s.s >= e.s ? s.s : s.s + L;
  for (let x = e.s; x < fim; x += passo) { const p = noPonto(x), a = Math.atan2(-p.nx, p.ny); if (ang0 != null) { let da = a - ang0; while (da > Math.PI) da -= 2 * Math.PI; while (da < -Math.PI) da += 2 * Math.PI; giro += da; } ang0 = a; }
  return { nome: c.nome, sgn: giro > 0 ? 1 : -1, giro: +(giro * 180 / Math.PI).toFixed(0), e: e.s, s: s.s, aps: aps.map((a) => ({ s: a.s, a: a.d / PXM })) };
});
// (3) afastamento meio×carro em cada ponto-chave, por largura
function linhaPara(W) {
  const h = W / 2, chaves = [];
  for (const c of curvas) {
    chaves.push({ s: c.e, o: -c.sgn * h, tipo: 'entrada', curva: c.nome });
    for (const a of c.aps) chaves.push({ s: a.s, o: a.a - dEm(a.s) + c.sgn * h, tipo: 'ápice', curva: c.nome });
    chaves.push({ s: c.s, o: -c.sgn * h, tipo: 'saída', curva: c.nome });
  }
  chaves.sort((x, y) => x.s - y.s);
  const oEm = (s) => {
    let j = chaves.findIndex((k) => k.s > s); if (j < 0) j = 0;
    const b = chaves[j], a = chaves[(j - 1 + chaves.length) % chaves.length];
    const span = ((b.s - a.s) % L + L) % L || L, f = (((s - a.s) % L + L) % L) / span;
    return a.o + (b.o - a.o) * f;
  };
  const pts = [], fora = [];
  for (let k = 0; k < nb; k++) {
    const s = (k + .5) * BIN, p = noPonto(s), o = oEm(s), c = d[k] + o;
    pts.push([+(p.x + c * PXM * p.nx).toFixed(2), +(p.y + c * PXM * p.ny).toFixed(2)]);
    if (Math.abs(o) > h + 0.01) fora.push(`${(s / PXM).toFixed(0)} m (${o.toFixed(1)})`);
  }
  // linha nova não pode voltar para trás (laço na curva fechada)
  let volta = 0; for (let k = 1; k < pts.length - 1; k++) { const a = [pts[k][0] - pts[k - 1][0], pts[k][1] - pts[k - 1][1]], b = [pts[k + 1][0] - pts[k][0], pts[k + 1][1] - pts[k][1]]; if (a[0] * b[0] + a[1] * b[1] < 0) volta++; }
  if (fora.length) erros.push(`W=${W}: carro fora da pista nova em ${fora.slice(0, 5).join(', ')}`);
  if (volta) erros.push(`W=${W}: linha nova volta para trás em ${volta} pontos`);
  let comp = 0; for (let k = 1; k <= pts.length; k++) { const a = pts[k - 1], b = pts[k % pts.length]; comp += Math.hypot(b[0] - a[0], b[1] - a[1]); }
  // quanto a linha nova anda em relação à atual, por curva (do 40 m antes da entrada até a saída)
  const porCurva = curvas.map((c) => { let max = 0; const fim = c.s >= c.e ? c.s : c.s + L;
    for (let s = c.e - 40 * PXM; s <= fim; s += BIN) { const k = Math.floor((((s % L) + L) % L) / BIN) % nb; max = Math.max(max, Math.abs(d[k] + oEm(s))); } return { nome: c.nome, max_m: +max.toFixed(1) }; });
  const desl = d.map((x, k) => Math.abs(x + oEm((k + .5) * BIN)));
  return { largura_m: W, pontos: pts, comprimento_m: +(comp / PXM).toFixed(0), deslocamento_mediano_m: +med(desl).toFixed(1), deslocamento_max_m: +Math.max(...desl).toFixed(1), porCurva, chaves: chaves.map((k) => ({ m: +(k.s / PXM).toFixed(0), tipo: k.tipo, curva: k.curva, afastamento_m: +k.o.toFixed(1) })) };
}
const caminho = d.map((x, k) => { const p = noPonto((k + .5) * BIN); return [+(p.x + x * PXM * p.nx).toFixed(2), +(p.y + x * PXM * p.ny).toFixed(2)]; });
const linhas = LARGURAS.map(linhaPara);
if (erros.length) { console.error('REPROVADO:\n  ' + erros.join('\n  ')); process.exit(1); }
const saida = `// proposta-desenho.js — GERADO por tools/gerar-proposta-desenho-pista.mjs. NÃO editar à mão. PROPOSTA (a linha oficial não muda).
// Fonte: rastro das 3 gravações de 31/10 (web/editor-pista/rastro-editor.js) + ápices da casa (trechos-brasilia.js) + regra do Flávio (07/11).
export const LINHA_ATUAL_M = ${(L / PXM).toFixed(0)};
export const CURVAS = ${JSON.stringify(curvas.map((c) => ({ nome: c.nome, lado: c.sgn > 0 ? 'DIREITA' : 'ESQUERDA', giro_graus: c.giro })))};
export const CAMINHO_DO_CARRO = ${JSON.stringify(caminho)};
export const PROPOSTAS = ${JSON.stringify(linhas)};
`;
writeFileSync(R + '/web/editor-pista/proposta-desenho.js', saida);
console.log(`linha atual ${(L / PXM).toFixed(0)} m · oficial 5476 m`);
for (const c of curvas) console.log(`  ${c.nome}: ${c.sgn > 0 ? 'DIREITA' : 'ESQUERDA'} ${c.giro}°, ${c.aps.length} ápice(s)`);
for (const l of linhas) console.log(`W=${l.largura_m} m: comprimento ${l.comprimento_m} m · anda mediana ${l.deslocamento_mediano_m} m, máx ${l.deslocamento_max_m} m · ` + l.porCurva.map((c) => `${c.nome} ${c.max_m}`).join(' | '));
let comp = 0; for (let k = 1; k <= caminho.length; k++) { const a = caminho[k - 1], b = caminho[k % caminho.length]; comp += Math.hypot(b[0] - a[0], b[1] - a[1]); }
console.log(`caminho do carro (mediana): ${(comp / PXM).toFixed(0)} m\nOK — web/editor-pista/proposta-desenho.js`);
