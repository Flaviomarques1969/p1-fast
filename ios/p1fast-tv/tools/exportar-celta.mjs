// exportar-celta.mjs — gera o Celta 3D do app da Apple TV a partir da FONTE da TV do navegador (Flávio, 21/11/2026:
// visão «Equipamentos», «um 3D ultra avançado com o desenho do celta»; regra dele de 11/11: mudança da TV vale no navegador
// E no app). O app não tem navegador nem Three.js: este roteiro monta o carro com o MESMO web/command-box/celta-3d.js
// (Three.js r128 de vendor/three, fora do navegador) e grava a malha pronta para o SceneKit:
//   Resources/celta/celta-3d.json — índice: partes, materiais, rodas, câmeras (VISTAS), cores dos estados, medidas
//   Resources/celta/celta-3d.bin  — números (Float32: posição, normal, uv, cor; depois Uint32: índices)
// A pintura da TV web é um shader (lateral projetada + teto limão + traseira verde + CDAI). No app ela vira partes com
// textura (laterais e traseira, com as artes PNG que gravar-texturas-celta.mjs tira do MESMO celta-3d.js) e uma parte com
// cor por vértice (teto, frente) — as regras saem de PINTURA, a casa única em celta-3d.js.
// Uso:   node ios/p1fast-tv/tools/exportar-celta.mjs            (grava)
//        node ios/p1fast-tv/tools/exportar-celta.mjs --conferir (não grava; sai 1 se o gravado está velho)
// Catraca: tests/node-smoke-tv-equipamentos.mjs (seção 6) e tools/provar-cerebro.mjs não mudam por isto.
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { dirname, join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const AQUI = dirname(fileURLToPath(import.meta.url));
const RAIZ = join(AQUI, '..', '..', '..');
const SAIDA = join(AQUI, '..', 'Resources', 'celta');
const FONTE_CELTA = 'web/command-box/celta-3d.js';
const FONTE_DESENHO = 'web/command-box/equipamentos-3d.js';

/** Three.js r128 do projeto, fora do navegador. */
export function carregarThree() {
  const codigo = readFileSync(join(RAIZ, 'vendor/three/three.min.js'), 'utf8');
  const mod = { exports: {} };
  new Function('exports', 'module', codigo)(mod.exports, mod);   // arquivo do próprio repositório (vendor/three)
  return mod.exports;
}

const sha256 = (rel) => createHash('sha256').update(readFileSync(join(RAIZ, rel))).digest('hex');
const hex = (n) => [(n >> 16) & 255, (n >> 8) & 255, n & 255].map((v) => +(v / 255).toFixed(4));
const r4 = (v) => Math.round(v * 1e4) / 1e4;
const sstep = (a, b, x) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
const paraLinear = (c) => (c <= 0.04045 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4));
const corCss = (s) => { const h = s.replace('#', ''); return [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16) / 255); };

/** Monta tudo em memória. Devolve { indice, bin }. */
export async function montarCelta() {
  const THREE = carregarThree();
  const C = await import(pathToFileURL(join(RAIZ, FONTE_CELTA)).href);
  const D = await import(pathToFileURL(join(RAIZ, FONTE_DESENHO)).href);
  const { PINTURA, TRASEIRA_APP, COR } = C;
  const carro = C.criarCelta(THREE, { doc: null });
  carro.grupo.updateMatrixWorld(true);
  const M = carro.materiais;
  const nomeDe = new Map(Object.entries(M).map(([k, m]) => [m, k]));
  const limao = corCss(COR.limao).map(paraLinear), verde = corCss(COR.verde).map(paraLinear);
  const corTopo = (x, y) => {
    const tras = sstep(PINTURA.tras.x[0], PINTURA.tras.x[1], x) * (1 - sstep(PINTURA.tras.y[0], PINTURA.tras.y[1], y));
    // LINEAR, como o corTopo/corTras da web (convertSRGBToLinear): o SceneKit toma a cor de vértice como linear — gravada em sRGB
    // (até 21/11) o capô e a frente saíam creme na foto do simulador.
    return limao.map((l, i) => r4(l + (verde[i] - l) * tras));
  };
  const L = PINTURA.lado;
  const uvLado = (x, y, direita) => { const u = (x - L.x0) / L.larg; return [r4(direita ? u : 1 - u), r4(1 - y / L.alt)]; };
  const uvTras = (y, z) => [r4(0.5 + z / TRASEIRA_APP.zLarg), r4(1 - (y - TRASEIRA_APP.y0) / TRASEIRA_APP.alt)];

  // ── coletor: partes por (grupo, material), vértices já no espaço do grupo ──
  const partes = new Map();
  const parte = (grupo, material, camada, tipo) => {
    const k = grupo + '|' + material + '|' + camada;
    if (!partes.has(k)) partes.set(k, { grupo, material, camada, tipo: tipo || null, pos: [], nor: [], uv: [], cor: [], idx: [] });
    return partes.get(k);
  };
  const tmp = new THREE.Vector3(), tmpN = new THREE.Vector3();
  /** Copia os triângulos [ini, fim) do índice da geometria g (matriz mat) para a parte p; extra(v, n, tri) = uv/cor por vértice. */
  function copiar(p, g, mat, ini, fim, extra, mapaFora) {
    const P = g.attributes.position, N = g.attributes.normal;
    const nm = new THREE.Matrix3().getNormalMatrix(mat);
    const ix = g.index ? g.index.array : null;
    const mapa = mapaFora || new Map();   // a lataria passa o mapa da parte: vértice repetido entre triângulos não duplica
    for (let k = ini; k < fim; k++) {
      const vi = ix ? ix[k] : k;
      let novo = mapa.get(vi);
      if (novo == null) {
        tmp.fromBufferAttribute(P, vi).applyMatrix4(mat);
        tmpN.fromBufferAttribute(N, vi).applyMatrix3(nm).normalize();
        novo = p.pos.length / 3;
        p.pos.push(r4(tmp.x), r4(tmp.y), r4(tmp.z)); p.nor.push(r4(tmpN.x), r4(tmpN.y), r4(tmpN.z));
        if (extra) { const e = extra(tmp, tmpN); if (e.uv) p.uv.push(...e.uv); if (e.cor) p.cor.push(...e.cor); }
        mapa.set(vi, novo);
      }
      p.idx.push(novo);
    }
  }
  const camadaDe = (o) => {
    for (let q = o; q; q = q.parent) for (const [nome, g] of Object.entries(carro.pecas)) if (g === q) return nome;
    return 'externas';
  };

  // lataria: o grupo 0 (pintura) se divide pela normal de cada triângulo — lateral direita/esquerda, traseira, resto (cor)
  let lataria = null;
  carro.corpo.traverse((o) => { if (o.isMesh && Array.isArray(o.material) && o.material[0] === M.pintura) lataria = o; });
  {
    const g = lataria.geometry, mat = lataria.matrixWorld, ix = g.index.array, P = g.attributes.position;
    const a = new THREE.Vector3(), b = new THREE.Vector3(), c = new THREE.Vector3(), n = new THREE.Vector3();
    const meio = (PINTURA.ladoMistura[0] + PINTURA.ladoMistura[1]) / 2, faceTras = (PINTURA.tampa.face[0] + PINTURA.tampa.face[1]) / 2;
    for (const gr of g.groups) {
      const nomeMat = ['pintura', 'vidro', 'escuro'][gr.materialIndex];
      if (nomeMat !== 'pintura') { copiar(parte('corpo', nomeMat, 'lataria'), g, mat, gr.start, gr.start + gr.count); continue; }
      for (let k = gr.start; k < gr.start + gr.count; k += 3) {
        a.fromBufferAttribute(P, ix[k]); b.fromBufferAttribute(P, ix[k + 1]); c.fromBufferAttribute(P, ix[k + 2]);
        n.subVectors(b, a).cross(new THREE.Vector3().subVectors(c, a)).normalize();
        let alvo, extra;
        if (n.z > meio) { alvo = parte('corpo', 'pinturaD', 'lataria', 'ladoD'); extra = (v) => ({ uv: uvLado(v.x, v.y, true) }); }
        else if (n.z < -meio) { alvo = parte('corpo', 'pinturaE', 'lataria', 'ladoE'); extra = (v) => ({ uv: uvLado(v.x, v.y, false) }); }
        else if (n.x < faceTras) { alvo = parte('corpo', 'pinturaTras', 'lataria', 'traseira'); extra = (v) => ({ uv: uvTras(v.y, v.z) }); }
        else { alvo = parte('corpo', 'pinturaTopo', 'lataria', 'cor'); extra = (v) => ({ cor: corTopo(v.x, v.y) }); }
        copiar(alvo, g, mat, k, k + 3, extra, alvo.mapa || (alvo.mapa = new Map()));
      }
    }
  }
  // o resto do corpo (inclina com a força G): uma parte por material e camada
  carro.corpo.traverse((o) => {
    if (!o.isMesh || o === lataria || o.material === M.casca) return;   // a casca do raio-X o app monta da própria lataria (índice: raioX)
    const nome = nomeDe.get(o.material);
    if (nome === 'pintura') copiar(parte('corpo', 'pinturaTopo', camadaDe(o), 'cor'), o.geometry, o.matrixWorld, 0, (o.geometry.index || o.geometry.attributes.position).count, (v) => ({ cor: corTopo(v.x, v.y) }));
    else copiar(parte('corpo', nome, camadaDe(o)), o.geometry, o.matrixWorld, 0, (o.geometry.index || o.geometry.attributes.position).count);
  });
  // roda modelo (a do lado direito, sem giro em y): o que gira e o que fica (pinça), no espaço da própria roda
  const modelo = carro.rodas.find((r) => r.lado > 0);
  const invRoda = new THREE.Matrix4().copy(modelo.g.matrixWorld).invert();
  modelo.g.traverse((o) => {
    if (!o.isMesh) return;
    let gira = false; for (let q = o; q; q = q.parent) if (q === modelo.gira) gira = true;
    const m = new THREE.Matrix4().multiplyMatrices(invRoda, o.matrixWorld);
    copiar(parte(gira ? 'rodaGira' : 'rodaFixa', nomeDe.get(o.material), 'roda'), o.geometry, m, 0, (o.geometry.index || o.geometry.attributes.position).count);
  });

  // ── materiais (os mesmos números da TV web) ──
  const materiais = {};
  for (const [k, m] of Object.entries(M)) {
    if (k === 'pintura' || k === 'casca') continue;
    materiais[k] = {
      cor: hex(m.color.getHex()), metal: r4(m.metalness ?? 0), rugosidade: r4(m.roughness ?? 1),
      emissiva: m.emissive ? hex(m.emissive.getHex()) : [0, 0, 0], intensidade: r4(m.emissiveIntensity ?? 1),
      opacidade: r4(m.transparent ? m.opacity : 1), verniz: r4(m.clearcoat || 0),
      ...(k === 'tela' ? { textura: 'tela.png', texturaEmissiva: true } : {}),
    };
  }
  const p = M.pintura;
  const base = { cor: [1, 1, 1], metal: r4(p.metalness), rugosidade: r4(p.roughness), emissiva: [0, 0, 0], intensidade: 1, opacidade: 1, verniz: r4(p.clearcoat || 0), pintura: true };
  materiais.pinturaD = { ...base, textura: 'lado-direito.png' };
  materiais.pinturaE = { ...base, textura: 'lado-esquerdo.png' };
  materiais.pinturaTras = { ...base, textura: 'traseira.png' };
  materiais.pinturaTopo = { ...base, corPorVertice: true };

  // ── binário ──
  const lista = [...partes.values()].filter((q) => q.idx.length);
  let nF = 0, nI = 0;
  for (const q of lista) { nF += q.pos.length + q.nor.length + q.uv.length + q.cor.length; nI += q.idx.length; }
  const F = new Float32Array(nF), I = new Uint32Array(nI);
  let f = 0, i = 0;
  const saidaPartes = lista.map((q) => {
    const o = { grupo: q.grupo, material: q.material, camada: q.camada, vertices: q.pos.length / 3, triangulos: q.idx.length / 3,
      pos: f, nor: 0, uv: null, cor: null, idx: i };
    F.set(q.pos, f); f += q.pos.length;
    o.nor = f; F.set(q.nor, f); f += q.nor.length;
    if (q.uv.length) { o.uv = f; F.set(q.uv, f); f += q.uv.length; }
    if (q.cor.length) { o.cor = f; F.set(q.cor, f); f += q.cor.length; }
    I.set(q.idx, i); i += q.idx.length;
    return o;
  });
  const bin = Buffer.concat([Buffer.from(F.buffer), Buffer.from(I.buffer)]);
  const indice = {
    versao: 1,
    gerado: 'ios/p1fast-tv/tools/exportar-celta.mjs — não editar à mão',
    fonte: { [FONTE_CELTA]: sha256(FONTE_CELTA), [FONTE_DESENHO]: sha256(FONTE_DESENHO), 'vendor/three/three.min.js': sha256('vendor/three/three.min.js') },
    eixos: 'x para a frente, y para cima, z para a direita do carro; metros; origem no chão, no meio do entre-eixos',
    binario: { arquivo: 'celta-3d.bin', floats: nF, indices: nI, bytes: bin.length, sha256: createHash('sha256').update(bin).digest('hex') },
    partes: saidaPartes,
    materiais,
    rodas: carro.rodas.map((r) => ({ x: r4(r.g.position.x), y: r4(r.g.position.y), z: r4(r.g.position.z), lado: r.lado })),
    medidas: C.MEDIDAS,
    vistas: D.VISTAS, camadas: D.CAMADAS, cores: Object.fromEntries(Object.entries(D.CORES).map(([k, v]) => [k, hex(v)])),
    nomeEstado: D.NOME_ESTADO, desenho: D.DESENHO, raioX: C.RAIOX,
    // 22/11: os pontos de FORA do carro (celta.contorno, espaço do grupo) — projetados, dão o retângulo do carro na tela que as
    // placas não cobrem (a MESMA conta da web: placas-equipamentos.js, pela porta P1TV.arrumarPlacas)
    contorno: carro.contorno,
    texturas: ['lado-direito.png', 'lado-esquerdo.png', 'traseira.png', 'tela.png'],
    contagem: { partes: saidaPartes.length, vertices: saidaPartes.reduce((s, q) => s + q.vertices, 0), triangulos: saidaPartes.reduce((s, q) => s + q.triangulos, 0) },
  };
  return { indice, bin };
}

if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  const { indice, bin } = await montarCelta();
  const texto = JSON.stringify(indice, null, 1) + '\n';
  if (process.argv.includes('--conferir')) {
    let gravado = null; try { gravado = readFileSync(join(SAIDA, 'celta-3d.json'), 'utf8'); } catch { /* sem arquivo */ }
    const igual = gravado === texto;
    console.log(igual ? 'celta-3d.json em dia com a fonte' : 'celta-3d.json VELHO — rode: node ios/p1fast-tv/tools/exportar-celta.mjs');
    process.exit(igual ? 0 : 1);
  }
  mkdirSync(SAIDA, { recursive: true });
  writeFileSync(join(SAIDA, 'celta-3d.json'), texto);
  writeFileSync(join(SAIDA, 'celta-3d.bin'), bin);
  console.log('gravado: ' + indice.contagem.partes + ' partes, ' + indice.contagem.vertices + ' vértices, ' + indice.contagem.triangulos + ' triângulos, ' + (bin.length / 1024).toFixed(0) + ' KB');
}
