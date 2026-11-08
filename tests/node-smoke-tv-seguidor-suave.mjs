// node-smoke-tv-seguidor-suave.mjs — CATRACA do movimento do carro na Apple TV (Flávio 08/11: «ser fiel ao GPS e ao mesmo
// tempo ser smooth»). Compila o SeguidorSuave.swift DE VERDADE (o mesmo arquivo que vai no app) e cobra o comportamento;
// depois confere, no TelaGeral.swift, que o carro da faixa, o fantasma e a bolinha do mapa andam por ele.
import { readFileSync, writeFileSync, mkdtempSync, rmSync } from 'node:fs';
import { execFileSync, spawnSync } from 'node:child_process';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

let ok = 0, falha = 0;
const t = (nome, cond, extra) => { if (cond) { ok++; console.log('  ok  ', nome); } else { falha++; console.log('  FALHA', nome, extra ?? ''); } };
const FONTE = new URL('../ios/p1fast-tv/Sources/SeguidorSuave.swift', import.meta.url);
const TELA = readFileSync(new URL('../ios/p1fast-tv/Sources/TelaGeral.swift', import.meta.url), 'utf8');

// ── 1. O comportamento, no arquivo real, compilado ────────────────────────────────────────────────────────────────
const PRINCIPAL = `
import Foundation
let t0 = Date(timeIntervalSince1970: 1000)
func emS(_ s: Double) -> Date { t0.addingTimeInterval(s) }
var saida: [String: Any] = [:]
let h = 1.0 / 60
do { // degrau: de 0 a 1
    let s = SeguidorSuave(); _ = s.andar(ate: emS(0), alvo: 0)
    var serie: [Double] = []
    for i in 1...180 { serie.append(s.andar(ate: emS(Double(i) * h), alvo: 1)) }
    saida["degrau"] = serie
    saida["degrauAssentou"] = s.assentou(em: 1)
    saida["degrauNaoEmOutro"] = s.assentou(em: 0.5)
}
do { // o alvo vira de lado com o carro embalado
    let s = SeguidorSuave(); _ = s.andar(ate: emS(0), alvo: 0)
    var i = 1, passou = false
    for _ in 0..<12 { _ = s.andar(ate: emS(Double(i) * h), alvo: 1); i += 1 }
    let alvo = s.valor! + 0.01
    for _ in 0..<60 { let x = s.andar(ate: emS(Double(i) * h), alvo: alvo); if x > alvo + 1e-9 { passou = true }; i += 1 }
    saida["virouPassou"] = passou
    saida["virouFinal"] = s.valor! - alvo
}
do { // 1º valor e buraco sem desenhar
    let s = SeguidorSuave()
    saida["primeiro"] = s.andar(ate: emS(0), alvo: 0.7)
    saida["depoisDoBuraco"] = s.andar(ate: emS(1.5), alvo: -0.4)
    let c = SeguidorSuave(); _ = c.andar(ate: emS(0), alvo: 0.7)
    saida["semBuraco"] = c.andar(ate: emS(0.5), alvo: -0.4)
}
do { // sem dado novo: mesmo instante não anda; alvo parado assenta
    let s = SeguidorSuave(); _ = s.andar(ate: emS(0), alvo: 0); _ = s.andar(ate: emS(h), alvo: 1)
    let a = s.valor!; saida["mesmoInstante"] = s.andar(ate: emS(h), alvo: 1) - a
}
do { // escada do GPS, 5 Hz: o valor acompanha sem passar da faixa dos alvos
    let s = SeguidorSuave(); _ = s.andar(ate: emS(0), alvo: 0)
    var serie: [Double] = [], alvos: [Double] = []
    for i in 1...600 { let tt = Double(i) * h; let a = sin(Double(Int(tt * 5)) / 5 * 2); alvos.append(a); serie.append(s.andar(ate: emS(tt), alvo: a)) }
    saida["escada"] = serie; saida["alvos"] = alvos
}
print(String(data: try! JSONSerialization.data(withJSONObject: saida), encoding: .utf8)!)
`;
if (spawnSync('which', ['swiftc']).status !== 0 && process.platform !== 'darwin') {
  console.log('  PULADO comportamento: sem compilador Swift nesta máquina (só no Mac)');
} else {
  const dir = mkdtempSync(join(tmpdir(), 'seguidor-'));
  try {
    writeFileSync(join(dir, 'main.swift'), PRINCIPAL);
    writeFileSync(join(dir, 'SeguidorSuave.swift'), readFileSync(FONTE));
    execFileSync('swiftc', ['-O', '-o', join(dir, 'prova'), join(dir, 'main.swift'), join(dir, 'SeguidorSuave.swift')], { stdio: 'pipe' });
    const r = JSON.parse(execFileSync(join(dir, 'prova')).toString());
    const d = r.degrau;
    t('degrau: nunca passa do alvo', d.every(v => v <= 1 + 1e-9), Math.max(...d));
    t('degrau: só anda para a frente', d.every((v, i) => i === 0 || v >= d[i - 1] - 1e-12));
    const dif = d.map((v, i) => v - (i ? d[i - 1] : 0));
    t('degrau: a velocidade cresce aos poucos (1º quadro é menos de 1/3 do pico; a linear sai no pico)', dif[0] < Math.max(...dif) / 3, [dif[0], Math.max(...dif)]);
    t('degrau: resposta em tempo curto (metade entre 0,1 e 0,3 s; 95% antes de 0,6 s)', (i => i >= 6 && i <= 18)(d.findIndex(v => v >= 0.5)) && d.findIndex(v => v >= 0.95) < 36, [d.findIndex(v => v >= 0.5), d.findIndex(v => v >= 0.95)]);
    t('degrau: chega no dado e para (fiel ao GPS)', Math.abs(d.at(-1) - 1) < 0.001 && r.degrauAssentou === true, d.at(-1));
    t('controle: longe do alvo não conta como assentado', r.degrauNaoEmOutro === false);
    t('alvo virou com o carro embalado: não passa dele', r.virouPassou === false && Math.abs(r.virouFinal) < 0.001, r.virouFinal);
    t('primeiro dado: o carro já nasce no lugar', r.primeiro === 0.7);
    t('buraco de mais de 1 s sem desenhar: vai direto ao dado', r.depoisDoBuraco === -0.4);
    t('controle: sem buraco ele desliza, não salta', r.semBuraco !== -0.4 && r.semBuraco > -0.4 && r.semBuraco < 0.7, r.semBuraco);
    t('mesmo instante: não anda', r.mesmoInstante === 0);
    const min = Math.min(...r.alvos), max = Math.max(...r.alvos);
    t('escada do GPS: nunca sai da faixa dos dados que chegaram', r.escada.every(v => v >= min - 1e-9 && v <= max + 1e-9), [min, max]);
    // o atraso combinado é de ~0,2 s: a régua compara com o dado de 12 quadros antes (média; o pico do degrau não diz nada)
    const atrasados = r.escada.slice(60).map((v, i) => Math.abs(v - r.alvos[i + 48]));
    const erroMedio = atrasados.reduce((a, b) => a + b, 0) / atrasados.length;
    t('escada do GPS: acompanha o dado com o atraso combinado (erro médio < 0,12)', erroMedio < 0.12, erroMedio);
    const aoVivo = r.escada.slice(60).map((v, i) => Math.abs(v - r.alvos[i + 60]));
    t('controle: sem descontar o atraso o erro é maior (a régua enxerga o atraso)', aoVivo.reduce((a, b) => a + b, 0) / aoVivo.length > erroMedio);
  } finally { rmSync(dir, { recursive: true, force: true }); }
}

// ── 2. A tela usa o seguidor nos três lugares ─────────────────────────────────────────────────────────────────────
const usa = (src, nome, alvo) => new RegExp(`${nome}\\.andar\\(ate: t\\.date, alvo: ${alvo}\\)`).test(src);
t('carro da faixa anda pelo seguidor', usa(TELA, 'seguidorCarro', 'c\\.frac'));
t('fantasma anda pelo seguidor dele', usa(TELA, 'seguidorFantasma', 'gh\\.frac'));
t('bolinha do mapa anda pelo seguidor (x e y)', usa(TELA, 'carroX', 'c\\.x') && usa(TELA, 'carroY', 'c\\.y'));
const semLinear = (src) => !/\.animation\(\.linear\(duration: 0\.2\), value: (c|gh)\.frac\)/.test(src);
t('saiu a animação linear em degraus', semLinear(TELA));
t('controle: a régua enxerga a animação linear se ela voltar', !semLinear(TELA + '\n.animation(.linear(duration: 0.2), value: c.frac)'));
t('controle: a régua enxerga se o carro deixar de usar o seguidor', !usa(TELA.replace(/seguidorCarro\.andar\(ate: t\.date, alvo: c\.frac\)/g, 'c.frac'), 'seguidorCarro', 'c\\.frac'));
t('a bolinha saiu do Canvas pesado da pista (camada própria)', !/if let c = quadro\?\.carro \{\s*let centro = p\(c\.x, c\.y\)/.test(TELA) && TELA.includes('desenharCarro(ctx, tam, pista, x, y)'));

console.log(`\nSEGUIDOR SUAVE: ${ok} ok, ${falha} falha`);
process.exit(falha ? 1 : 0);
