// node-smoke-tv-limite-pista.mjs — CATRACA do limite da pista na faixa de posição da Apple TV (Flávio 09/11: «o carro nunca
// saiu da pista na realidade, então a marcação do limite está errada»).
//
// A régua nasce da FONTE: as voltas limpas saem das gravações de 31/10 (web/command-box/fixtures/volta-sozinha-2026-10-31),
// não de lista à mão. Volta limpa = entre duas passagens pela chegada, cobre ≥ 99% das 100 casas da volta e nunca abaixo de
// 80 km/h (sem box, sem volta de saída/entrada). Em cada ponto: x,y do mapa (a mesma conta do cérebro) → lado na pista.
// Cobra: (1) há ≥ 3 voltas limpas (fail-closed: sem dado, reprova); (2) NENHUM ponto delas passa de POSICAO_LIMITE_M (o carro
// nunca aparece além da borda numa volta limpa); (3) o cérebro mede frac e alem contra POSICAO_LIMITE_U; (4) na TV, frac ±1 =
// roda de fora na borda do asfalto (centro do carro a meia pista − meio Celta), nunca na zebra.
// Controles: com a borda antiga (6 m) a mesma régua TEM de achar pontos além (≥ 10%); limite 1 m abaixo do medido TEM de achar
// ponto além; frac voltando para ASFALTO_MEIA_U e x voltando para meiaPistaNasRodas TÊM de reprovar.
import { readFileSync, readdirSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import { fileURLToPath } from 'node:url';
import { ladoNaPista, MAPA_U_POR_M, POSICAO_LIMITE_M, POSICAO_LIMITE_U, PISTA_LARGURA_M } from '../web/command-box/cerebro/cerebro-tv-blocos-gps.js';
import { geoParaCommandBox } from '../web/cockpit/pista-brasilia-commandbox.js';
import { fracDe } from '../web/command-box/pista-cb-polyline.js';

let ok = 0, falha = 0;
const t = (nome, cond, extra) => { if (cond) { ok++; console.log('  ok  ', nome); } else { falha++; console.log('  FALHA', nome, extra ?? ''); } };
const arq = (rel) => fileURLToPath(new URL(rel, import.meta.url));
const PASTA = arq('../web/command-box/fixtures/volta-sozinha-2026-10-31');
const CEREBRO = readFileSync(arq('../web/command-box/cerebro/cerebro-tv-blocos-gps.js'), 'utf8');
const TELA = readFileSync(arq('../ios/p1fast-tv/Sources/TelaGeral.swift'), 'utf8');

// ── 1. voltas limpas, da fonte ─────────────────────────────────────────────────────────────────────────────────────
const limpas = [];
for (const n of readdirSync(PASTA).filter((n) => /^sessao-.*\.json\.gz$/.test(n)).sort()) {
  const j = JSON.parse(gunzipSync(readFileSync(`${PASTA}/${n}`)).toString());
  const am = Object.values(j).flatMap((p) => p.amostras || []).filter((a) => a.Tipo === 'gps' && a.Dados && a.Dados.fix >= 3)
    .sort((a, b) => a.Seq - b.Seq);
  let v = null, fAnt = null; const voltas = [];
  for (const a of am) {
    const { x, y } = geoParaCommandBox(a.Dados.lat, a.Dados.lon), f = fracDe(x, y);
    if (fAnt != null && fAnt > 0.9 && f < 0.1 && a.Dados.kmh > 30) { v = { n, pts: [], fechou: true }; voltas.push(v); }
    fAnt = f;
    if (v) v.pts.push({ u: ladoNaPista(x, y), f, kmh: a.Dados.kmh });
  }
  // a última «volta» não fechou (a gravação acaba no meio): só conta volta com chegada no começo E no fim
  for (const vv of voltas.slice(0, -1)) {
    const casas = new Set(vv.pts.map((p) => Math.floor(p.f * 100))).size, kmin = Math.min(...vv.pts.map((p) => p.kmh));
    if (casas >= 99 && kmin >= 80) limpas.push(vv);
  }
}
const pontos = limpas.flatMap((v) => v.pts);
t('há ≥ 3 voltas limpas nas gravações de 31/10 (a régua não roda no vazio)', limpas.length >= 3, limpas.map((v) => v.n.slice(18, 26)));
const maxM = Math.max(...pontos.map((p) => Math.abs(p.u))) / MAPA_U_POR_M;
console.log(`  (medida) ${limpas.length} voltas limpas, ${pontos.length} pontos; maior afastamento da linha do meio ${maxM.toFixed(2)} m; limite ${POSICAO_LIMITE_M} m`);
const alem = (limU) => pontos.filter((p) => Math.abs(p.u) > limU).length;
t(`nenhum ponto de volta limpa passa do limite da posição (${POSICAO_LIMITE_M} m) — o carro não «sai» da pista na TV`, pontos.length > 0 && alem(POSICAO_LIMITE_U) === 0, alem(POSICAO_LIMITE_U));
t('controle: com a borda antiga (6 m = meia pista desenhada) a régua acha ≥ 10% dos pontos além', alem(PISTA_LARGURA_M / 2 * MAPA_U_POR_M) >= 0.1 * pontos.length,
  `${alem(PISTA_LARGURA_M / 2 * MAPA_U_POR_M)} de ${pontos.length}`);
t('controle: limite 1 m abaixo do medido → a régua acha ponto além', alem((maxM - 1) * MAPA_U_POR_M) > 0);
t('o limite não é folgado à toa (≤ 1 m acima do maior afastamento medido)', POSICAO_LIMITE_M - maxM <= 1, (POSICAO_LIMITE_M - maxM).toFixed(2));

// ── 2. o cérebro mede contra o limite ──────────────────────────────────────────────────────────────────────────────
const usaLimite = (src) => /frac: r3\(Math\.max\(-1, Math\.min\(1, w \/ POSICAO_LIMITE_U\)\)\)/.test(src) && /alem: Math\.abs\(w\) > POSICAO_LIMITE_U/.test(src);
t('cérebro: frac e alem medidos contra POSICAO_LIMITE_U', usaLimite(CEREBRO));
t('controle: a régua enxerga se o frac voltar para a meia pista desenhada', !usaLimite(CEREBRO.replace('w / POSICAO_LIMITE_U', 'w / ASFALTO_MEIA_U')));
t('POSICAO_LIMITE_U = POSICAO_LIMITE_M na régua do mapa', Math.abs(POSICAO_LIMITE_U - POSICAO_LIMITE_M * MAPA_U_POR_M) < 1e-9);

// ── 3. na TV, frac ±1 = roda na borda ──────────────────────────────────────────────────────────────────────────────
const xNoCaminho = (src) => /func x\(_ frac: Double, _ largura: CGFloat\) -> CGFloat \{ largura \/ 2 \+ CGFloat\(frac\) \* PisoCorrendo\.meiaCaminhoDoCarro \* k \}/.test(src)
  && /static let meiaCaminhoDoCarro: CGFloat = \(larguraPistaM - CarroTraseira\.larguraM\) \/ 2 \* pontosPorMetroNasRodas/.test(src);
t('TV: o carro anda de lado até meia pista − meio Celta (frac ±1 = roda de fora na borda do asfalto)', xNoCaminho(TELA));
t('controle: a régua enxerga se o x voltar a pôr o centro do carro na borda (meia roda na zebra)',
  !xNoCaminho(TELA.replace('PisoCorrendo.meiaCaminhoDoCarro * k }', 'PisoCorrendo.meiaPistaNasRodas * k }')));
const num = (src, re) => { const m = src.match(re); return m ? +m[1] : null; };
const larguraPistaM = num(TELA, /static let larguraPistaM: CGFloat = ([\d.]+)/), carroM = num(TELA, /static let larguraM: CGFloat = ([\d.]+)/);
t('conta: centro em frac 1 + meio carro = meia pista (roda exatamente na borda)', larguraPistaM != null && carroM != null
  && Math.abs((larguraPistaM - carroM) / 2 + carroM / 2 - larguraPistaM / 2) < 1e-9 && carroM > 1 && carroM < 2.5, [larguraPistaM, carroM]);

console.log(`\nLIMITE DA PISTA: ${ok} ok, ${falha} falha`);
process.exit(falha ? 1 : 0);
