// node-smoke-tv-curva-pista.mjs — CATRACA da pista que curva na faixa de posição da Apple TV (Flávio 09/11/2026: «cria um
// efeito gradual [...] curva suave, média ou fechada para a esquerda e para a direita [...] dentro da mesma sincronia com o
// mapa. A curva 2 é fechada à direita [...] a curva da Junção é fechada, longa, à direita: você vai mantendo até que saia»).
//
// Nada digitado à mão: o traçado e o cadastro das curvas saem do PACOTE do cérebro que vai no app (P1TV.pista / P1TV.mapa),
// as posições do carro saem das gravações de 31/10, e a conta é o CurvaDaPista.swift DE VERDADE, compilado aqui.
//   1. Pedido dele: Curva 2 = fechada à direita; Junção = fechada à direita e MANTIDA do auge até a saída.
//   2. Régua independente: o lado de CADA curva do cadastro (entrada → ápice → saída, produto vetorial) = o lado da faixa no ápice.
//   3. Gradual: nenhum salto maior que 0,12 por 2 m de pista; reta da largada = pista reta.
//   4. Carro real (31/10): a posição na volta anda sem pulo e a faixa acende fechada à direita ao passar pela Curva 2.
//   5. Controles: círculo de 60 m = fechada; 120 m = média; 250 m = suave; círculo ao contrário = outro lado; sem a rampa
//      (rampaM 0,5) o teste de gradual TEM de reprovar.
//   7. SINCRONIA com o mapa (Flávio 09/11 tarde: «os dois têm que estar totalmente sincronizados, tanto da entrada, como na
//      passagem, como na saída»): meia curva exatamente na entrada e na saída de cada curva, reta 17 m antes e 17 m depois, o
//      mesmo tempo de seguidor da bolinha do mapa, e — com o carro real de 31/10 andando no tempo, tela a 60 quadros/s — a faixa
//      cruza meia curva a no máximo 0,2 s (um lote do GPS) do instante em que a BOLINHA do mapa cruza a entrada e a saída.
//      Controle: a versão de antes (rampa fora da curva + seguidor 0,6 s) TEM de reprovar.
//   6. Fonte: a tela liga o traçado do mapa e o carro do quadro, e o chão é desenhado com o desvio da curva.
import { readFileSync, readdirSync, writeFileSync, mkdtempSync, rmSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { gunzipSync } from 'node:zlib';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import vm from 'node:vm';
import { geoParaCommandBox } from '../web/cockpit/pista-brasilia-commandbox.js';

let ok = 0, falha = 0;
const t = (nome, cond, extra) => { if (cond) { ok++; console.log('  ok  ', nome); } else { falha++; console.log('  FALHA', nome, extra ?? ''); } };
const arq = (rel) => fileURLToPath(new URL(rel, import.meta.url));
const CURVA = readFileSync(arq('../ios/p1fast-tv/Sources/CurvaDaPista.swift'), 'utf8');
const SEGUIDOR = readFileSync(arq('../ios/p1fast-tv/Sources/SeguidorSuave.swift'), 'utf8');
const TELA = readFileSync(arq('../ios/p1fast-tv/Sources/TelaGeral.swift'), 'utf8');
const PACOTE = readFileSync(arq('../ios/p1fast-tv/Resources/cerebro-tv.js'), 'utf8');
const RAMPA = Number(/static let rampaM = ([\d.]+)/.exec(CURVA)[1]);
const PASTA = arq('../web/command-box/fixtures/volta-sozinha-2026-10-31');

// ── traçado e cadastro, do pacote que vai no app ────────────────────────────────────────────────────────────────
const ctx = vm.createContext({});
vm.runInContext('delete globalThis.console', ctx);
vm.runInContext(PACOTE, ctx, { filename: 'cerebro-tv.js' });
const P1TV = vm.runInContext('P1TV', ctx);
const pontos = JSON.parse(P1TV.pista()).pontos;
const cadastro = JSON.parse(P1TV.mapa(Date.now())).curvas.filter((c) => c.entrada && c.saida && c.apice);
t('traçado e cadastro lidos do pacote (centenas de pontos, curvas com entrada/ápice/saída)', pontos.length > 500 && cadastro.length >= 5,
  `${pontos.length} pontos, ${cadastro.length} curvas`);

// ── posições reais de 31/10, no espaço do desenho (a mesma conversão do mapa) ───────────────────────────────────
function posicoes(caminho) {
  const j = JSON.parse(gunzipSync(readFileSync(caminho)).toString());
  return Object.values(j).flatMap((p) => p.amostras || []).filter((a) => a.Tipo === 'gps' && a.Dados && a.Dados.fix >= 3)
    .sort((a, b) => a.Seq - b.Seq)
    .filter((_, i) => i % 5 === 4)   // um ponto por lote (o quadro anda a cada lote)
    .map((a) => { const p = geoParaCommandBox(a.Dados.lat, a.Dados.lon); return [p.x, p.y, a.Dados.kmh]; });
}
const sessoes = readdirSync(PASTA).filter((f) => f.endsWith('.json.gz')).sort();
const carro = posicoes(join(PASTA, sessoes[0]));
const outras = sessoes.slice(1).map((f) => posicoes(join(PASTA, f)));   // as demais gravações do dia, para a sincronia no tempo
t('gravação de 31/10 lida (pontos do GPS)', carro.length > 1000, carro.length);

const circulo = (r, sentido = 1) => Array.from({ length: 400 }, (_, i) => {
  const a = sentido * i / 400 * 2 * Math.PI; const u = r / 1.58;
  return [400 + u * Math.cos(a), 400 + u * Math.sin(a)];
});

// ── compila a peça do app e roda ─────────────────────────────────────────────────────────────────────────────────
const PRINCIPAL = `
import Foundation
let e = try! JSONSerialization.jsonObject(with: try! Data(contentsOf: URL(fileURLWithPath: CommandLine.arguments[1]))) as! [String: Any]
func roda(_ pontos: [[Double]], _ pedidos: [[Double]], _ carro: [[Double]]) -> [String: Any] {
    guard let c = CurvaDaPista(pontos: pontos) else { return ["erro": "sem curva"] }
    let curvas = c.curvas.map { ["de": $0.de, "ate": $0.ate, "lado": $0.lado, "tipo": $0.tipo.rawValue, "raio": $0.raioMinM, "giro": $0.giroGraus] as [String: Any] }
    var volta: [Double] = []
    var m = 0.0
    while m < c.voltaM { volta.append(c.curvaEm(m)); m += 2 }
    let noPonto = pedidos.map { p -> [Double] in let mm = CurvaDaPista(pontos: pontos)!.metros(x: p[0], y: p[1]); return [mm, c.curvaEm(mm)] }
    let anda = CurvaDaPista(pontos: pontos)!
    let doCarro = carro.map { p -> [Double] in let mm = anda.metros(x: p[0], y: p[1]); return [mm, anda.curvaEm(mm)] }
    return ["voltaM": c.voltaM, "curvas": curvas, "volta": volta, "noPonto": noPonto, "carro": doCarro, "tempo": noTempo(pontos, c, carro)]
}
/// O carro real andando no tempo (um dado a cada 0,2 s, tela a 60 quadros/s): para cada passagem por cada curva, quanto a
/// faixa (LeitorDaCurva: mesmo alvo e mesmo seguidor do app) cruza MEIA curva depois (+) ou antes (−) de a BOLINHA do mapa
/// (posição seguida pelo SeguidorSuave padrão, como no mapa) cruzar a entrada e a saída; e quando a faixa fica reta (< 0,05).
func noTempo(_ pontos: [[Double]], _ c: CurvaDaPista, _ carro: [[Double]]) -> [[Double]] {
    guard carro.count > 10, carro[0].count >= 3 else { return [] }
    let leitor = LeitorDaCurva(), bolinha = CurvaDaPista(pontos: pontos)!
    let sx = SeguidorSuave(), sy = SeguidorSuave()
    let t0 = Date(timeIntervalSince1970: 0)
    var t: [Double] = [], m: [Double] = [], v: [Double] = [], kmh: [Double] = []
    for (i, p) in carro.enumerated() {
        let alvo = p[2] < 3 ? 0 : leitor.alvo(pontos: pontos, x: p[0], y: p[1])
        for f in 0..<12 {
            let tt = Double(i) * 0.2 + Double(f) / 60, d = t0.addingTimeInterval(tt)
            t.append(tt); v.append(leitor.andar(ate: d, alvo: alvo)); kmh.append(p[2])
            m.append(bolinha.metros(x: sx.andar(ate: d, alvo: p[0]), y: sy.andar(ate: d, alvo: p[1])))
        }
    }
    var saida: [[Double]] = []
    let janela = 2.5
    for (ci, cv) in c.curvas.enumerated() {
        let meio = 0.5 * CurvaDaPista.nivel(cv.tipo)
        let ate = cv.ate.truncatingRemainder(dividingBy: c.voltaM)
        var i = 1
        while i < t.count {
            defer { i += 1 }
            guard m[i - 1] < cv.de, m[i] >= cv.de, m[i] - m[i - 1] < 20, kmh[i] > 30 else { continue }
            let tE = t[i]
            var j = i; while j > 0 && t[j] > tE - janela { j -= 1 }
            // o cruzamento de meia curva (subindo) MAIS PERTO da entrada: curva vizinha do mesmo lado não conta como esta
            var tMeio: Double? = nil
            while j < t.count && t[j] < tE + janela {
                if j > 0, v[j - 1] * cv.lado < meio, v[j] * cv.lado >= meio, tMeio == nil || abs(t[j] - tE) < abs(tMeio! - tE) { tMeio = t[j] }
                j += 1
            }
            var q = i; var tS: Double? = nil
            while q < t.count && t[q] < tE + 60 { if m[q] >= ate && m[q] < ate + 40 { tS = t[q]; break }; q += 1 }
            guard let tM = tMeio, let tS else { continue }
            var u = q; while u > 0 && t[u] > tS - janela { u -= 1 }
            var tCai: Double? = nil, tReta: Double? = nil
            while u < t.count && t[u] < tS + janela {
                // idem na saída: o cruzamento (descendo) mais perto dela; reta = o primeiro instante abaixo de 0,05 depois disso
                if u > 0, v[u - 1] * cv.lado >= meio, v[u] * cv.lado < meio, tCai == nil || abs(t[u] - tS) < abs(tCai! - tS) { tCai = t[u]; tReta = nil }
                if tCai != nil, tReta == nil, v[u] * cv.lado < 0.05 { tReta = t[u] }
                u += 1
            }
            if let tC = tCai, let tR = tReta { saida.append([Double(ci), tM - tE, tC - tS, tR - tS]) }
            i = q
        }
    }
    return saida
}
let casos = e["casos"] as! [[String: Any]]
let saida = casos.map { roda($0["pontos"] as! [[Double]], ($0["pedidos"] as? [[Double]]) ?? [], ($0["carro"] as? [[Double]]) ?? []) }
FileHandle.standardOutput.write(try! JSONSerialization.data(withJSONObject: saida))
`;
const pasta = mkdtempSync(join(tmpdir(), 'curva-pista-'));
function rodar(fonteCurva, casos) {
  writeFileSync(join(pasta, 'CurvaDaPista.swift'), fonteCurva);
  writeFileSync(join(pasta, 'SeguidorSuave.swift'), SEGUIDOR);
  writeFileSync(join(pasta, 'main.swift'), PRINCIPAL);
  writeFileSync(join(pasta, 'e.json'), JSON.stringify({ casos }));
  execFileSync('swiftc', ['-O', '-o', join(pasta, 'p'), join(pasta, 'CurvaDaPista.swift'), join(pasta, 'SeguidorSuave.swift'), join(pasta, 'main.swift')],
    { stdio: ['ignore', 'ignore', 'inherit'] });
  return JSON.parse(execFileSync(join(pasta, 'p'), [join(pasta, 'e.json')], { maxBuffer: 1 << 28 }).toString());
}
const pedidos = cadastro.flatMap((c) => [[c.entrada.x, c.entrada.y], [c.apice.x, c.apice.y], [c.saida.x, c.saida.y]]);
let r;
try {
  r = rodar(CURVA, [
    { pontos, pedidos, carro },
    { pontos: circulo(60) }, { pontos: circulo(120) }, { pontos: circulo(250) }, { pontos: circulo(60, -1) },
  ]);
} catch (e) { t('CurvaDaPista.swift compila e roda', false, String(e).slice(0, 400)); }

if (r) {
  const [b, c60, c120, c250, c60inv] = r;
  console.log('   curvas achadas no traçado:', b.curvas.map((c) => `${Math.round(c.de)}–${Math.round(c.ate)} m ${c.lado > 0 ? 'D' : 'E'} ${c.tipo} R${Math.round(c.raio)}`).join(' · '));
  const porNome = (re) => cadastro.findIndex((c) => re.test(c.nome));
  const ponto = (i, q) => b.noPonto[i * 3 + q];   // q: 0 entrada, 1 ápice, 2 saída

  // 1. o pedido dele
  const i2 = porNome(/^CURVA 2$/), iJ = porNome(/JUN/);
  t('Curva 2 está no cadastro', i2 >= 0);
  t('Curva 2: no ápice a faixa curva FECHADA à DIREITA (+1)', i2 >= 0 && ponto(i2, 1)[1] > 0.99, i2 >= 0 && ponto(i2, 1));
  t('Junção está no cadastro', iJ >= 0);
  if (iJ >= 0) {
    const [mA, vA] = ponto(iJ, 1), [mS] = ponto(iJ, 2), [mE] = ponto(iJ, 0);
    t('Junção: no ápice FECHADA à DIREITA (+1)', vA > 0.99, vA);
    // mantém: do primeiro ponto em que chegou a +1 até a saída do cadastro, sem cair
    const passo = 2, de = Math.round(mE / passo), ate = Math.round(mS / passo);
    const trecho = b.volta.slice(de, ate + 1);
    const cheio = trecho.findIndex((v) => v > 0.99);
    // 09/11 tarde (sincronia com o mapa, pedido dele): a rampa é centrada na saída DA CURVA DO DESENHO (que acaba ~18 m antes
    // da linha de saída do cadastro). A faixa mantém fechada até a rampa começar (meia rampa antes do fim da curva) e na linha
    // do cadastro, já depois da curva, está reta. Régua tirada da própria curva achada, não de metro digitado.
    const cj = b.curvas.find((x) => x.de <= mA && x.ate >= mA);
    const fimCheio = cj ? Math.floor((cj.ate - RAMPA / 2) / passo) : -1;
    const depois = cheio < 0 || !cj ? [] : b.volta.slice(de + cheio, fimCheio + 1);
    t('Junção: chega a fechada ANTES do ápice e MANTÉM até a rampa da saída (curva longa não cai no meio)',
      cheio >= 0 && de + cheio <= Math.round(mA / passo) && depois.length > 50 && Math.min(...depois) > 0.99,
      `cheio em ${(de + cheio) * passo} m, ápice ${mA} m, mínimo ${depois.length ? Math.min(...depois).toFixed(2) : '–'} em ${depois.length} pontos`);
    t('Junção: no fim da curva do desenho a faixa está em MEIA curva e na linha de saída do cadastro (depois da curva) já está reta',
      cj && Math.abs(b.volta[Math.round(cj.ate / passo)] - 0.5) < 0.08 && (mS < cj.ate + RAMPA / 2 || Math.abs(b.volta[ate]) < 0.02),
      cj && `${b.volta[Math.round(cj.ate / passo)].toFixed(2)} no fim da curva, ${b.volta[ate].toFixed(2)} na linha do cadastro`);
  }

  // 2. régua independente: lado de cada curva do cadastro pelo desenho de entrada/ápice/saída
  for (const [i, c] of cadastro.entries()) {
    const ux = c.apice.x - c.entrada.x, uy = c.apice.y - c.entrada.y, vx = c.saida.x - c.apice.x, vy = c.saida.y - c.apice.y;
    const lado = Math.sign(ux * vy - uy * vx);   // y para baixo: + = horário na tela = direita
    const v = ponto(i, 1)[1];
    t(`${c.nome}: lado no ápice (${v > 0 ? 'direita' : v < 0 ? 'esquerda' : 'reta'} ${v.toFixed(2)}) = lado do cadastro (${lado > 0 ? 'direita' : 'esquerda'})`,
      Math.sign(v) === lado && Math.abs(v) >= 0.3);
  }

  // 3. gradual e reta
  const saltoMax = (vs) => Math.max(...vs.map((v, i) => Math.abs(v - vs[(i + 1) % vs.length])));
  // uma rampa sozinha anda no máximo 3/rampa por 2 m (0,10 com 30 m); no «S» (fechada à direita colada na média à esquerda, 14 m
  // entre elas) as duas rampas se somam: teto teórico 0,10 × (1 + 0,6) = 0,16. Triagem 09/11 tarde: o 0,127 medido é o «S», não degrau.
  t('gradual: nenhum salto maior que 0,16 por 2 m de pista na volta toda (0,10 de uma rampa; 0,16 no «S»)', saltoMax(b.volta) <= 0.16, saltoMax(b.volta).toFixed(3));
  const longeDeVizinha = (c) => b.curvas.every((o) => o === c || Math.min(Math.abs(o.de - c.ate), Math.abs(c.de - o.ate), Math.abs(o.de + b.voltaM - c.ate), Math.abs(c.de + b.voltaM - o.ate)) > 2 * RAMPA);
  const sos = b.curvas.filter(longeDeVizinha);
  const saltoDe = (c) => { let mx = 0; for (let m = c.de - RAMPA; m < c.ate + RAMPA; m += 2) { const i = ((Math.round(m / 2) % b.volta.length) + b.volta.length) % b.volta.length; mx = Math.max(mx, Math.abs(b.volta[i] - b.volta[(i + 1) % b.volta.length])); } return mx; };
  t('gradual: curva sem vizinha colada nunca salta mais que 0,12 por 2 m', sos.length >= 5 && sos.every((c) => saltoDe(c) <= 0.12), `${sos.length} curvas, maior ${Math.max(...sos.map(saltoDe)).toFixed(3)}`);
  const largada = b.volta.slice(0, Math.round(120 / 2));
  t('reta da largada (0–120 m) = pista reta', Math.max(...largada.map(Math.abs)) < 0.01, Math.max(...largada.map(Math.abs)));
  const tipos = new Set(b.curvas.map((c) => c.tipo));
  t('os três padrões aparecem em Brasília (suave, média, fechada)', ['suave', 'media', 'fechada'].every((x) => tipos.has(x)), [...tipos].join());

  // 4. carro real
  const pulos = b.carro.slice(1).map((p, i) => {
    let d = p[0] - b.carro[i][0]; if (d < -b.voltaM / 2) d += b.voltaM; return d;
  });
  const parado = (i) => carro[i + 1][2] < 3 && carro[i][2] < 3;
  const pulosGrandes = pulos.filter((d, i) => !parado(i) && (d < -4 || d > 30)).length;
  t('carro de 31/10: a posição na volta anda para a frente sem pulo (≤ 1% dos quadros fora de −4…30 m)',
    pulosGrandes <= pulos.length * 0.01, `${pulosGrandes} de ${pulos.length}`);
  if (i2 >= 0) {
    const [mA] = ponto(i2, 1);
    const naCurva2 = b.carro.filter((p) => Math.abs(p[0] - mA) < 10);
    t('carro de 31/10 passando pelo ápice da Curva 2: faixa fechada à direita', naCurva2.length > 0 && naCurva2.every((p) => p[1] > 0.99),
      `${naCurva2.length} quadros`);
  }

  // 5. controles
  const tipoUnico = (x) => x.curvas.length === 1 ? x.curvas[0].tipo : `${x.curvas.length} curvas`;
  t('controle: círculo de 60 m = fechada', tipoUnico(c60) === 'fechada', tipoUnico(c60));
  t('controle: círculo de 120 m = média', tipoUnico(c120) === 'media', tipoUnico(c120));
  t('controle: círculo de 250 m = suave', tipoUnico(c250) === 'suave', tipoUnico(c250));
  t('controle: o mesmo círculo no outro sentido vira para o OUTRO lado',
    c60.curvas.length === 1 && c60inv.curvas.length === 1 && c60.curvas[0].lado === -c60inv.curvas[0].lado);
  const semRampa = CURVA.replace(/static let rampaM = [\d.]+/, 'static let rampaM = 0.5');
  t('controle: a troca da rampa foi aplicada no fonte do controle', semRampa !== CURVA);
  const rs = rodar(semRampa, [{ pontos }]);
  t('controle: sem a rampa (0,5 m) o teste de gradual REPROVA', saltoMax(rs[0].volta) > 0.16, saltoMax(rs[0].volta).toFixed(3));

  // 7. sincronia com o mapa
  const nivel = { suave: 0.3, media: 0.6, fechada: 1 };
  const em = (x, m) => x.volta[((Math.round(m / 2) % x.volta.length) + x.volta.length) % x.volta.length];
  const pontas = (x) => {
    const cs = x.curvas.filter((c) => x.curvas.every((o) => o === c || Math.min(Math.abs(o.de - c.ate), Math.abs(c.de - o.ate), Math.abs(o.de + x.voltaM - c.ate), Math.abs(c.de + x.voltaM - o.ate)) > 2 * RAMPA));
    const ruins = [];
    for (const c of cs) {
      const meio = 0.5 * nivel[c.tipo];
      const lido = { entrada: em(x, c.de) * c.lado, saida: em(x, c.ate) * c.lado, antes: em(x, c.de - RAMPA / 2 - 2) * c.lado, depois: em(x, c.ate + RAMPA / 2 + 2) * c.lado };
      if (Math.abs(lido.entrada - meio) > 0.08 * nivel[c.tipo] + 0.02 || Math.abs(lido.saida - meio) > 0.08 * nivel[c.tipo] + 0.02 || Math.abs(lido.antes) > 0.02 || Math.abs(lido.depois) > 0.02)
        ruins.push(`${Math.round(c.de)} m: entrada ${lido.entrada.toFixed(2)} saída ${lido.saida.toFixed(2)} (meio ${meio}), antes ${lido.antes.toFixed(2)}, depois ${lido.depois.toFixed(2)}`);
    }
    return { n: cs.length, ruins };
  };
  const pb = pontas(b);
  t('sincronia: em cada curva sem vizinha colada, MEIA curva exatamente na entrada e na saída; reta 17 m antes e 17 m depois',
    pb.n >= 5 && pb.ruins.length === 0, `${pb.n} curvas; ${pb.ruins.join(' | ')}`);
  t('sincronia: a faixa segue o carro com o MESMO tempo da bolinha do mapa (SeguidorSuave.tempoPadrao)',
    /static let tempoS = SeguidorSuave\.tempoPadrao/.test(CURVA));
  const mediana = (a) => { const o = [...a].sort((p, q) => p - q); return o.length ? o[Math.floor(o.length / 2)] : NaN; };
  const resumo = (x) => ({ n: x.tempo.length, entrada: mediana(x.tempo.map((p) => p[1])), saida: mediana(x.tempo.map((p) => p[2])), reta: mediana(x.tempo.map((p) => p[3])),
    piorCurva: Math.max(...[...new Set(x.tempo.map((p) => p[0]))].map((ci) => Math.max(Math.abs(mediana(x.tempo.filter((p) => p[0] === ci).map((p) => p[1]))), Math.abs(mediana(x.tempo.filter((p) => p[0] === ci).map((p) => p[2])))))) });
  const texto = (q) => `${q.n} passagens: entrada ${q.entrada.toFixed(2)} s, saída ${q.saida.toFixed(2)} s, reta ${q.reta.toFixed(2)} s depois da saída; pior curva ${q.piorCurva.toFixed(2)} s`;
  const outrasAgora = rodar(CURVA, outras.map((c) => ({ pontos, carro: c })));
  const agora = resumo({ tempo: [b, ...outrasAgora].flatMap((x) => x.tempo) });
  console.log('   carro real × bolinha do mapa (mediana; + = faixa atrasada):', texto(agora));
  t('sincronia no tempo (carro de 31/10): há passagens medidas por curva (todas as gravações do dia)', agora.n >= 60, agora.n);
  t('sincronia no tempo: a faixa cruza meia curva a no máximo 0,2 s (um lote do GPS) da bolinha, na ENTRADA e na SAÍDA', Math.abs(agora.entrada) <= 0.2 && Math.abs(agora.saida) <= 0.2, texto(agora));
  t('sincronia no tempo: em NENHUMA curva a mediana passa de 0,35 s, na entrada ou na saída', agora.piorCurva <= 0.35, texto(agora));
  t('sincronia no tempo: a faixa está reta a no máximo 0,6 s da saída da bolinha', agora.reta <= 0.6, texto(agora));
  // controle: a versão de antes (rampa inteira fora da curva + seguidor 0,6 s) tem de reprovar
  const linhaNova = /let r = min\(Self\.suave\(0\.5 \+ \(mm - c\.de\) \/ Self\.rampaM\), Self\.suave\(0\.5 \+ \(c\.ate - mm\) \/ Self\.rampaM\)\)/;
  const antiga = CURVA.replace(linhaNova, 'let r = (mm >= c.de && mm <= c.ate) ? 1.0 : (mm < c.de ? Self.suave(1 - (c.de - mm) / Self.rampaM) : Self.suave(1 - (mm - c.ate) / Self.rampaM))')
    .replace('static let tempoS = SeguidorSuave.tempoPadrao', 'static let tempoS = 0.6');
  t('controle: a troca para a versão de antes foi aplicada no fonte do controle', antiga !== CURVA && !linhaNova.test(antiga) && /tempoS = 0\.6/.test(antiga));
  const ras = rodar(antiga, [carro, ...outras].map((c) => ({ pontos, carro: c })));
  const ra = ras[0];
  const antes = resumo({ tempo: ras.flatMap((x) => x.tempo) });
  console.log('   controle, versão de antes:', texto(antes));
  t('controle: a versão de antes REPROVA na saída (faixa mais de 0,2 s atrasada) e nas pontas', antes.saida > 0.2 && pontas(ra).ruins.length > 0, texto(antes));
}
rmSync(pasta, { recursive: true, force: true });

// 6. a tela usa a peça
t('tela: a faixa recebe o traçado do mapa e o carro do quadro', /tracado: modelo\.pista\?\.pontos, carroXY: modelo\.quadro\?\.carro/.test(TELA));
t('tela: o piso recebe a curva do leitor (parado = reta)', /curvaAlvo: parado \? 0 : leitorCurva\.alvo\(/.test(TELA));
t('tela: o chão é desenhado com o desvio da curva (chão, grãos e emendas)', (TELA.match(/desvio\(/g) || []).length >= 4);

console.log(`\nRESULTADO: ${ok} ok, ${falha} falha`);
process.exit(falha ? 1 : 0);
