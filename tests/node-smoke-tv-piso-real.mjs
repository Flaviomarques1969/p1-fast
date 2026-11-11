// node-smoke-tv-piso-real.mjs — CATRACA do piso da faixa de posição na Apple TV (Flávio 08/11: «deixe o tamanho da pista
// proporcional ao tamanho do carro» e «faça o movimento ser na velocidade do real, alinhado com os dados de gps»).
//
// 1. Compila a EsteiraDoPiso DE VERDADE (a classe é recortada do TelaGeral.swift que vai no app) junto com o SeguidorSuave.swift
//    e roda nela as sessões gravadas em 31/10 (web/command-box/fixtures/volta-sozinha-2026-10-31, as mesmas que o emissor
//    repete no canal de teste), do jeito que a TV recebe: lote de 5 pontos a cada 0,2 s (25 Hz), o app lê o quadro a cada
//    0,1 s (ModeloTV.atualizar) e o km/h do quadro é o do último ponto (entrada-cerebro.js, quadro().kmh, 1 casa).
//    Cobra: metros que o piso andou × distância medida pelas posições do GPS (< 1%); atraso do chão em relação ao km/h do
//    GPS (≤ 0,4 s). Controles: km/h × 0,3 tem de reprovar a distância; km/h 2,5 s atrasado tem de reprovar o atraso.
// 2. Confere no fonte a régua em metros: pista = PISTA_LARGURA_M do cérebro, carro = largura real do Celta, carro e
//    fantasma na mesma régua, piso movido pelo km/h do quadro, e que a régua antiga (escala 0,22 · profundidadePorK) não volta.
import { readFileSync, readdirSync, writeFileSync, mkdtempSync, rmSync } from 'node:fs';
import { execFileSync, spawnSync } from 'node:child_process';
import { gunzipSync } from 'node:zlib';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { PISTA_LARGURA_M } from '../web/command-box/cerebro/cerebro-tv-blocos-gps.js';
import { KM_KMH_MIN } from '../web/command-box/cerebro/cerebro-gps-tv.js';

let ok = 0, falha = 0;
const t = (nome, cond, extra) => { if (cond) { ok++; console.log('  ok  ', nome); } else { falha++; console.log('  FALHA', nome, extra ?? ''); } };
const arq = (rel) => fileURLToPath(new URL(rel, import.meta.url));
const TELA = readFileSync(arq('../ios/p1fast-tv/Sources/TelaGeral.swift'), 'utf8');
const SEGUIDOR = readFileSync(arq('../ios/p1fast-tv/Sources/SeguidorSuave.swift'), 'utf8');
const PASTA = arq('../web/command-box/fixtures/volta-sozinha-2026-10-31');

const LOTE = 5;            // pontos por mensagem do canal (25 Hz → uma mensagem a cada 0,2 s)
const QUADRO_S = 0.1;      // o app lê o quadro do cérebro a cada 0,1 s
const FPS = 60;
const TOL_DIST = 0.01;     // 1% da distância da sessão
const TOL_ATRASO_S = 0.4;

// ── 0. A classe que vai no app, recortada do fonte (sem ela não há o que medir: reprova) ─────────────────────────────
const recorte = TELA.match(/\nfinal class EsteiraDoPiso \{[\s\S]*?\n\}\n/);
t('a EsteiraDoPiso existe no TelaGeral.swift e foi recortada', !!recorte);

// ── 1. As sessões de 31/10, do jeito que a TV recebe ─────────────────────────────────────────────────────────────
const raio = 6371008.8, rad = Math.PI / 180;
const metrosEntre = (a, b) => {
  const dLat = (b.lat - a.lat) * rad, dLon = (b.lon - a.lon) * rad;
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(a.lat * rad) * Math.cos(b.lat * rad) * Math.sin(dLon / 2) ** 2;
  return 2 * raio * Math.asin(Math.sqrt(h));
};
const r1 = (x) => Math.round(x * 10) / 10;
function lerSessao(caminho) {
  const j = JSON.parse(gunzipSync(readFileSync(caminho)).toString());
  const pts = Object.values(j).flatMap((p) => p.amostras || []).filter((a) => a.Tipo === 'gps' && a.Dados && a.Dados.fix >= 3)
    .sort((a, b) => a.Seq - b.Seq);
  // o relógio do GPS (iTOW, ms) vem no pacote bruto do RaceBox: 4 bytes depois do cabeçalho de 6
  const itow = (a) => Buffer.from(a.RawHex, 'hex').readUInt32LE(6);
  const t0 = itow(pts[0]);
  return pts.map((a) => ({ t: (itow(a) - t0) / 1000, kmh: a.Dados.kmh, lat: a.Dados.lat, lon: a.Dados.lon }));
}
/** km/h que o quadro mostra a cada 0,1 s: o último ponto do último lote que já chegou */
function alvosDoQuadro(pts, { vezes = 1, atrasoS = 0 } = {}) {
  const fim = pts.at(-1).t;
  const chegadas = [];
  for (let i = LOTE - 1; i < pts.length; i += LOTE) chegadas.push({ t: pts[i].t + atrasoS, kmh: r1(pts[i].kmh * vezes) });
  const out = [];
  let j = -1;
  for (let k = 0; k * QUADRO_S <= fim; k++) {
    const agora = k * QUADRO_S;
    while (j + 1 < chegadas.length && chegadas[j + 1].t <= agora + 1e-9) j++;
    out.push(j < 0 ? 0 : chegadas[j].kmh);
  }
  return out;
}

const PRINCIPAL = `
import Foundation
let entrada = try! JSONSerialization.jsonObject(with: try! Data(contentsOf: URL(fileURLWithPath: CommandLine.arguments[1]))) as! [[Double]]
let t0 = Date(timeIntervalSince1970: 1000)
var saida: [[String: Any]] = []
for alvos in entrada {
    let e = EsteiraDoPiso()
    var metros: [Double] = [], kmh: [Double] = []
    let quadros = Int(Double(alvos.count) * ${QUADRO_S} * ${FPS})
    for f in 0..<quadros {
        let s = Double(f) / ${FPS}
        let alvo = alvos[min(alvos.count - 1, Int((s / ${QUADRO_S}).rounded(.down)))]
        _ = e.andar(ate: t0.addingTimeInterval(s), alvo: alvo)
        if f % ${Math.round(QUADRO_S * FPS)} == 0 { metros.append(e.metros); kmh.append(e.kmh) }
    }
    saida.append(["metros": metros, "kmh": kmh, "final": e.metros])
}
print(String(data: try! JSONSerialization.data(withJSONObject: saida), encoding: .utf8)!)
`;

const sessoes = readdirSync(PASTA).filter((n) => /^sessao-.*\.json\.gz$/.test(n)).sort();
t('as 3 sessões gravadas de 31/10 estão na pasta (a régua não roda no vazio)', sessoes.length >= 3, sessoes);

if (!recorte) {
  console.log('  PULADO comportamento: sem a EsteiraDoPiso no fonte');
} else if (spawnSync('which', ['swiftc']).status !== 0 && process.platform !== 'darwin') {
  console.log('  PULADO comportamento: sem compilador Swift nesta máquina (só no Mac)');
} else {
  const dir = mkdtempSync(join(tmpdir(), 'piso-real-'));
  try {
    writeFileSync(join(dir, 'main.swift'), PRINCIPAL);
    writeFileSync(join(dir, 'SeguidorSuave.swift'), SEGUIDOR);
    writeFileSync(join(dir, 'EsteiraDoPiso.swift'), 'import Foundation\n' + recorte[0]);
    execFileSync('swiftc', ['-O', '-o', join(dir, 'prova'), join(dir, 'main.swift'), join(dir, 'SeguidorSuave.swift'), join(dir, 'EsteiraDoPiso.swift')], { stdio: 'pipe' });

    // ruído do GPS parado (até 1,34 km/h medido em 31/10) não move o chão; 3,5 km/h (andando devagar no box) move
    {
      const entrada = join(dir, 'entrada.json');
      writeFileSync(entrada, JSON.stringify([Array(100).fill(1.34), Array(100).fill(KM_KMH_MIN + 0.5)]));
      const [ruido, devagar] = JSON.parse(execFileSync(join(dir, 'prova'), [entrada]).toString());
      t('ruído do GPS parado (1,34 km/h por 10 s): o chão não anda e fica parado', ruido.final === 0 && ruido.kmh.every((v) => v === 0), [ruido.final, ruido.kmh.at(-1)]);
      const esperado = (KM_KMH_MIN + 0.5) / 3.6 * 10;
      t('controle: andando devagar (3,5 km/h por 10 s) o chão anda os metros da velocidade', Math.abs(devagar.final - esperado) / esperado < 0.05, [devagar.final, esperado]);
    }

    for (const nome of sessoes) {
      const pts = lerSessao(join(PASTA, nome));
      // a verdade: distância pelas POSIÇÕES do GPS (não pelo km/h), com o carro andando (parado, o ruído da posição não é pista)
      const dPos = [0];
      for (let i = 1; i < pts.length; i++) dPos.push(dPos[i - 1] + (pts[i].kmh >= 3 ? metrosEntre(pts[i - 1], pts[i]) : 0));
      const series = [alvosDoQuadro(pts), alvosDoQuadro(pts, { vezes: 0.3 }), alvosDoQuadro(pts, { atrasoS: 2.5 })];
      const entrada = join(dir, 'entrada.json');
      writeFileSync(entrada, JSON.stringify(series));
      const [normal, lento, atrasado] = JSON.parse(execFileSync(join(dir, 'prova'), [entrada], { maxBuffer: 256 << 20 }).toString());

      const total = dPos.at(-1);
      const erro = (r) => Math.abs(r.final - total) / total;
      // atraso: o deslocamento no tempo que melhor encaixa o km/h do chão no km/h ponto a ponto do GPS
      const kmhGps = (s) => {
        if (s <= 0) return pts[0].kmh;
        let a = 0, b = pts.length - 1;
        if (s >= pts[b].t) return pts[b].kmh;
        while (b - a > 1) { const m = (a + b) >> 1; if (pts[m].t <= s) a = m; else b = m; }
        const f = (s - pts[a].t) / (pts[b].t - pts[a].t);
        return pts[a].kmh + f * (pts[b].kmh - pts[a].kmh);
      };
      const atraso = (r) => {
        let melhor = { L: null, e: Infinity };
        for (let L = 0; L <= 4 + 1e-9; L += 0.02) {
          let soma = 0, n = 0;
          for (let k = 50; k < r.kmh.length; k++) { soma += Math.abs(r.kmh[k] - kmhGps(k * QUADRO_S - L)); n++; }
          if (soma / n < melhor.e) melhor = { L: Math.round(L * 100) / 100, e: soma / n };
        }
        return melhor;
      };
      const an = atraso(normal), aa = atraso(atrasado);
      const rot = nome.replace(/^sessao-2026-10-31T|\.json\.gz$/g, '');
      console.log(`        ${rot}: ${pts.length} pontos, ${pts.at(-1).t.toFixed(1)} s · posições ${total.toFixed(0)} m × piso ${normal.final.toFixed(0)} m · atraso ${an.L} s (erro médio ${an.e.toFixed(2)} km/h)`);
      t(`${rot}: o piso anda os metros do GPS (diferença < 1%)`, erro(normal) < TOL_DIST, `${(erro(normal) * 100).toFixed(2)}%`);
      t(`${rot}: o chão anda junto com o km/h do GPS (atraso ≤ ${TOL_ATRASO_S} s)`, an.L != null && an.L <= TOL_ATRASO_S, an);
      t(`${rot}: controle — km/h × 0,3 a régua reprova a distância`, erro(lento) >= TOL_DIST, `${(erro(lento) * 100).toFixed(1)}%`);
      t(`${rot}: controle — km/h 2,5 s atrasado a régua reprova o atraso`, aa.L > TOL_ATRASO_S, aa);
      const ultimoAlvo = series[0].at(-1);
      t(`${rot}: carro parado no fim (GPS ${ultimoAlvo} km/h, abaixo de ${KM_KMH_MIN}): o piso para`, ultimoAlvo >= KM_KMH_MIN || normal.kmh.at(-1) === 0, normal.kmh.at(-1));
    }
  } finally { rmSync(dir, { recursive: true, force: true }); }
}

// ── 2. A régua em metros, no fonte ───────────────────────────────────────────────────────────────────────────────
const num = (src, re) => { const m = src.match(re); return m ? Number(m[1]) : null; };
const larguraPista = num(TELA, /static let larguraPistaM: CGFloat = ([\d.]+)/);
t('largura do asfalto = PISTA_LARGURA_M do cérebro (a mesma régua da posição do carro)', larguraPista === PISTA_LARGURA_M, [larguraPista, PISTA_LARGURA_M]);
t('controle: a régua enxerga se a largura do asfalto deixar de bater', num(TELA.replace(/larguraPistaM: CGFloat = [\d.]+/, 'larguraPistaM: CGFloat = 9'), /static let larguraPistaM: CGFloat = ([\d.]+)/) !== PISTA_LARGURA_M);
const larguraCarro = num(TELA, /static let larguraM: CGFloat = ([\d.]+)/);
t('carro = largura real do Celta 1.4 (1,608 m)', larguraCarro === 1.608, larguraCarro);
const reguaCarro = (src) => /static let pontosPorMetroNasRodas: CGFloat = CarroTraseira\.largura \/ CarroTraseira\.larguraM/.test(src);
t('a régua de pontos por metro sai do carro desenhado ÷ a largura real', reguaCarro(TELA));
t('controle: a régua enxerga se os pontos por metro virarem número solto', !reguaCarro(TELA.replace(/pontosPorMetroNasRodas: CGFloat = [^\n]+/, 'pontosPorMetroNasRodas: CGFloat = 30')));
const meiaPista = (src) => /static let meiaPistaNasRodas: CGFloat = larguraPistaM \/ 2 \* pontosPorMetroNasRodas/.test(src);
t('meia pista nas rodas = 6 m na régua do carro', meiaPista(TELA));
const xNaRegua = (src) => /func x\(_ frac: Double, _ largura: CGFloat\) -> CGFloat \{ largura \/ 2 \+ CGFloat\(frac\) \* PisoCorrendo\.meiaCaminhoDoCarro \* k \}/.test(src)
  && /static let meiaCaminhoDoCarro: CGFloat = \(larguraPistaM - CarroTraseira\.larguraM\) \/ 2 \* pontosPorMetroNasRodas/.test(src);
t('carro e fantasma andam de lado na mesma régua da pista (x usa meiaCaminhoDoCarro = meia pista − meio Celta, 09/11)', xNaRegua(TELA));
t('controle: a régua enxerga se o x voltar a sair da largura da faixa', !xNaRegua(TELA.replace(/PisoCorrendo\.meiaCaminhoDoCarro \* k \}/, '(largura / 2 - 9 * k) }')));
// 09/11: as chamadas ganharam os parâmetros da curva (tracado/carroXY, curvaAlvo) e quebraram linha — a régua aceita o que vem depois
// 11/11 (Flávio: replay pausado → a faixa para também): o km/h do quadro passa pela trava replayParado (0 com o replay pausado)
const kmhDoQuadro = (src) => /PosicaoNaPista\(k: k, p: modelo\.posicao, parado: parado, kmh: replayParado \? 0 : modelo\.quadro\?\.kmh[,)]/.test(src)
  && /let replayParado = modelo\.replay\?\.barra\?\.tocando == false/.test(src)
  && /PisoCorrendo\(k: k, alvo: parado \? 0 : max\(0, kmh \?\? 0\), esteira: esteira[,)]/.test(src);
t('o piso anda pelo km/h do quadro do cérebro (o mesmo do GPS), para com o dado parado e com o replay pausado', kmhDoQuadro(TELA));
t('controle: a régua enxerga se o piso deixar de receber o km/h', !kmhDoQuadro(TELA.replace(/kmh: replayParado \? 0 : modelo\.quadro\?\.kmh([,)])/, 'kmh: replayParado ? 0 : 80$1')));
t('controle: a régua enxerga se a trava do replay pausado sair', !kmhDoQuadro(TELA.replace(/kmh: replayParado \? 0 : modelo\.quadro\?\.kmh/, 'kmh: modelo.quadro?.kmh')));
const semReguaVelha = (src) => !/escala = 0\.22/.test(src) && !/profundidadePorK/.test(src);
t('a régua antiga do piso (escala 0,22 · profundidadePorK) não voltou', semReguaVelha(TELA));
t('controle: a régua enxerga a régua antiga se ela voltar', !semReguaVelha(TELA + '\n    static let profundidadePorK: CGFloat = 0.0223\n'));

const parado = num(TELA, /static let paradoKmh = ([\d.]+)/);
t('corte de carro parado = KM_KMH_MIN do cérebro (a mesma regra dos km da sessão)', parado === KM_KMH_MIN, [parado, KM_KMH_MIN]);
const pausa = (src) => /paused: alvo < EsteiraDoPiso\.paradoKmh && esteira\.parada\)/.test(src) && /let alvoReal = alvo < Self\.paradoKmh \? 0 : alvo/.test(src);
t('carro parado: o relógio do piso para (a tela deixa de redesenhar)', pausa(TELA));
t('controle: a régua enxerga se a pausa voltar a esperar km/h zero', !pausa(TELA.replace('paused: alvo < EsteiraDoPiso.paradoKmh', 'paused: alvo <= 0')));

// proporção na tela: asfalto = 7,5 carros e cabe na faixa (bloco da PosicaoNaPista menos as duas margens)
const aumento = num(TELA, /static let aumento: CGFloat = ([\d.]+)/);
const alturaBase = num(TELA, /static let altura: CGFloat = ([\d.]+) \* aumento/);
const larguraPx = alturaBase * aumento * 480 / 370;
const meiaPx = PISTA_LARGURA_M / 2 * larguraPx / larguraCarro;
const blocoW = num(TELA, /bloco\(k, [\d.]+, ([\d.]+), [\d.]+, [\d.]+\) \{\s*PosicaoNaPista/);
const margem = num(TELA, /static let margem: CGFloat = ([\d.]+)/);
t('o asfalto tem 7,5 carros de largura (12 m ÷ 1,608 m)', Math.abs(2 * meiaPx / larguraPx - 7.46) < 0.01, (2 * meiaPx / larguraPx).toFixed(2));
t('o asfalto, na altura das rodas, cabe na faixa (sem cortar a zebra do lado)', blocoW != null && margem != null && 2 * meiaPx <= blocoW - 2 * margem,
  { asfalto: (2 * meiaPx).toFixed(1), faixa: blocoW - 2 * margem });

console.log(`\nPISO REAL: ${ok} ok, ${falha} falha`);
process.exit(falha ? 1 : 0);
