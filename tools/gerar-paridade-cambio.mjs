// gerar-paridade-cambio.mjs — a fixture da PARIDADE entre a conta da redução da TV (web/command-box/cerebro/cambio-reducoes.js,
// casa única) e o port do notebook (windows/cockpit/P1Fast.Cockpit.Domain/ReducaoCambio.cs, sinal no monitor do piloto — pedido do
// Flávio 26/11/2026). Mesma sequência de leituras → as reduções que a CASA acha. O teste C# ReducaoCambioParidadeTests passa as
// mesmas leituras pelo DetectorReducao e exige o mesmo resultado, campo a campo.
//
// Casos (a régua nasce da fonte: leituras da gravação REAL do RaceBox de 31/10 com o motor do emissor de teste, nada digitado):
//  1) 100 leituras por segundo (como a FT470 no notebook), 4 minutos a partir do 1º instante andando;
//  2) a gravação inteira a 5 leituras por segundo (como o canal ao vivo);
//  3) os casos de borda da catraca da TV (neutro no meio, borboleta, caiu e subiu, outra marcha, abaixo de 20 km/h, janela
//     vencida pelo relógio e por leitura atrasada, redução sem rotação) e as 4 bordas do envelope (6.119/6.120/7.200/7.201).
//
// Uso: node tools/gerar-paridade-cambio.mjs             grava a fixture (gzip)
//      node tools/gerar-paridade-cambio.mjs --conferir  não grava; sai 1 se a fixture gravada estiver atrás da casa
import { readFileSync, writeFileSync } from 'node:fs';
import { gzipSync, gunzipSync } from 'node:zlib';
import { createHash } from 'node:crypto';
import { pontosDaGravacao31, simularMotor } from './emissor-cambio-teste.mjs';

export const FIXTURE = new URL('../windows/cockpit/P1Fast.Cockpit.Domain.Tests/fixtures/paridade-cambio.json.gz', import.meta.url);
const CASA = new URL('../web/command-box/cerebro/cambio-reducoes.js', import.meta.url);
const KMH_BORDA = 120;

/** Roda a casa (ou uma cópia dela, para os controles) sobre as leituras [t, rpm, marcha, tps, kmh] e fecha pelo relógio em fimMs. */
export function reducoesDaCasa(casa, amostras, fimMs) {
  const L = casa.criarLeitorCambio();
  for (const [t, rpm, marcha, tps, kmh] of amostras) L.amostra({ rpm, marcha, tpsPct: tps, speedKmh: kmh }, t, undefined);
  return L.estado(fimMs).reducoes.map((r) => ({ seq: r.seq, t: r.t, de: r.de, para: r.para, kmh: r.kmh, pico: r.pico,
    leituras: r.leituras, pct: r.pct, cor: r.cor }));
}

const linha = (a) => [a.t, a.rpm ?? null, a.marcha ?? null, a.tpsPct ?? null, a.speedKmh ?? null];

/** Casos de borda: [ms, marcha, rpm, tps?, kmh?] a partir de t0. */
function borda(nome, seq, extraFimMs = 5000) {
  const t0 = 1_000_000;
  const amostras = seq.map(([ms, g, rpm, tps, kmh]) => [t0 + ms, rpm, g, tps ?? null, kmh ?? KMH_BORDA]);
  return { nome, amostras, fimMs: amostras[amostras.length - 1][0] + extraFimMs };
}

export function montarCasos(casa) {
  const pontos = pontosDaGravacao31();
  const a100 = simularMotor(pontos, { passoMs: 10 }).amostras;
  const i0 = a100.findIndex((a) => (a.speedKmh ?? 0) >= 20);
  const t0 = a100[i0].t;
  const trecho = a100.slice(i0).filter((a) => a.t - t0 <= 240_000).map(linha);
  const a5 = simularMotor(pontos).amostras.map(linha);
  const casos = [
    { nome: '31/10 · 100 leituras/s · 4 min andando', amostras: trecho, fimMs: trecho[trecho.length - 1][0] + 5000 },
    { nome: '31/10 · 5 leituras/s · gravação inteira', amostras: a5, fimMs: a5[a5.length - 1][0] + 5000 },
    borda('4ª→3ª: pico = maior leitura na marcha nova', [[0, 4, 6000], [200, 4, 6100], [400, 3, 6900], [600, 3, 6700], [800, 3, 6500]]),
    borda('neutro no meio não entra no pico', [[0, 4, 6000], [200, 0, 7900], [400, 3, 6300], [600, 3, 6100]]),
    // rotação sobe sem cair 3% (6200 → 6300 → 6800): só a borboleta fecha — o controle PRC_06 do C# depende disso
    borda('borboleta aberta de novo fecha o pico', [[0, 4, 6000], [200, 3, 6200, 0], [400, 3, 6300, 0], [600, 3, 6800, 80]]),
    borda('caiu e subiu de novo = retomada', [[0, 4, 6000], [200, 3, 6400], [400, 3, 6100], [600, 3, 6300]]),
    borda('outra redução no meio da janela', [[0, 4, 6000], [200, 3, 6500], [300, 2, 7000], [500, 2, 7100]]),
    borda('abaixo de 20 km/h não conta', [[0, 4, 3000, null, 15], [200, 3, 3500, null, 15], [400, 3, 3400, null, 15]]),
    borda('janela vencida pelo relógio', [[0, 4, 6000], [200, 3, 7000]], 900),
    borda('janela vencida por leitura atrasada', [[0, 4, 6000], [200, 3, 7000], [1100, 3, 7500]]),
    borda('redução sem rotação na 1ª leitura', [[0, 4, null], [200, 3, null], [400, 3, 6000]]),
    borda('embreagem de volta fecha', [[0, 4, 6000], [200, 3, 6600], [300, 0, 7800], [500, 3, 6900]]),
    // bordas da regra de 26/11 ~22h55: 6.119 amarelo · 6.120 verde (85%) · 7.200 verde (o limite) · 7.201 vermelho
    borda('bordas do envelope 6.119 · 6.120 · 7.200 · 7.201', [[0, 5, 5000], [100, 4, 6119], [1200, 3, 6120], [2400, 2, 7200],
      [3600, 1, 7201]]),
    borda('marcha com vírgula arredonda como a casa (2,5 → 3)', [[0, 4, 6000], [200, 2.5, 6800], [400, 3, 6700]]),
  ];
  return casos.map((c) => ({ ...c, reducoes: reducoesDaCasa(casa, c.amostras, c.fimMs) }));
}

export async function gerar() {
  const casa = await import(CASA.href);
  const casos = montarCasos(casa);
  const sha1 = createHash('sha1').update(readFileSync(CASA)).digest('hex');
  return { versao: 1, geradoDe: { casa: 'web/command-box/cerebro/cambio-reducoes.js', sha1, limite: casa.LIMITE_RPM }, casos };
}

/** A fixture gravada (sem o sha1, que só informa). */
export function lerFixture() {
  return JSON.parse(gunzipSync(readFileSync(FIXTURE)).toString('utf8'));
}

const direto = process.argv[1] && new URL(import.meta.url).pathname === process.argv[1];
if (direto) {
  const novo = await gerar();
  const nRed = novo.casos.map((c) => c.reducoes.length);
  if (nRed[0] < 10 || nRed[1] < 30) { console.error('FALHA: poucas reduções nos casos da gravação (' + nRed.slice(0, 2) + ')'); process.exit(1); }
  if (process.argv.includes('--conferir')) {
    let gravado;
    try { gravado = lerFixture(); } catch (e) { console.error('FALHA: fixture não lida — ' + e.message); process.exit(1); }
    const igual = JSON.stringify(gravado.casos) === JSON.stringify(novo.casos) && gravado.geradoDe.limite === novo.geradoDe.limite;
    console.log(igual ? 'EM DIA: a fixture bate com a casa' : 'ATRÁS: a casa mudou — rode node tools/gerar-paridade-cambio.mjs e o teste C#');
    process.exit(igual ? 0 : 1);
  }
  writeFileSync(FIXTURE, gzipSync(JSON.stringify(novo)));
  console.log('fixture gravada: ' + novo.casos.length + ' casos · leituras ' + novo.casos.map((c) => c.amostras.length).join('/') +
    ' · reduções ' + nRed.join('/') + ' · ' + Math.round(readFileSync(FIXTURE).length / 1024) + ' KB');
}
