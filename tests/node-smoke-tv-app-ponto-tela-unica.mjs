// node-smoke-tv-app-ponto-tela-unica.mjs — CATRACA do Ponto ideal do APP da Apple TV (ios/p1fast-tv) = a TELA ÚNICA da web.
// Pedido do Flávio, 11/11/2026 ~10h, ao ver a TV do box: «mas na tv box está uma versão antiga totalmente desatualizada».
// O app desenha em SwiftUI (TelaPontoIdeal.swift) o ESPELHO de web/command-box/curva-inteira-tela.js (tela única de 10/11 18h15
// + botões «5 melhores» | «5 últimas» de 10/11 ~21h45 + rolagem ponderada de 11/11). Esta régua cobra que o espelho não se
// afaste da fonte web. Tudo sai da FONTE (o arquivo web, o Swift do app e a gravação real de 31/10), nada de lista à mão:
//   1. COMPORTAMENTO, compilado de verdade (swiftc, só no Mac): ModoVoltas (abrir, alternar), voltasDaPisada, papelDe e
//      papeis — tirados do TelaPontoIdeal.swift sem «private» — e a decodificação da Curva inteira (CurvaInteira.swift +
//      struct PontoIdeal do Cerebro.swift), contra as MESMAS funções da web (importadas ou fatiadas do arquivo), com o
//      pacote real de 31/10 e o de 60 passagens sintéticas (tests/apoio-ponto-ideal-sintetico.mjs). Os controles são
//      variantes erradas compiladas no MESMO binário (alterna sem a trava, frente sempre as 5, abre só «5 melhores»,
//      sem a FEITA, feita sempre a última, chave «trechos» trocada) e cada uma tem de reprovar a régua dela.
//   2. DESENHO lido da fonte: cores, tintas, nomes, rótulos dos botões, eixo do quadro B, campos da rolagem.
//   3. TEXTOS VISÍVEIS: a tela web é desenhada de verdade (todas as curvas × os 3 modos + telas vazias) e cada palavra que
//      a TV mostra tem de existir num texto do app. O que o CSS esconde na TV (regras @container pela largura de cada caixa,
//      a mesma largura do app) fica de fora — triagem de 11/11: 3 «régua errada» (escondidos na TV) + 2 «app atrás».
//   4. Sem as camadas antigas (Calor, mapa da pista) e a visão do app recebe a Curva inteira.
//   5. O texto do dia gravado mora numa linha acima do título, cedendo o canto do selo da TV.
//   6. (11/11, linha do tempo da freada + PLAY ↔ PAUSE) o relógio do play compilado (onde no segundo, segundo no metro,
//      PLAY/PAUSE/continuar) × as funções da web com o play real de 31/10; os textos da vista TEMPO e do PLAY desenhados de
//      verdade (o módulo da web rodando com um DOM de mentira); o botão dourado; as ligações FORMA|TEMPO × PLAY.
// Uso: node tests/node-smoke-tv-app-ponto-tela-unica.mjs
import { readFileSync, writeFileSync, mkdtempSync, rmSync } from 'node:fs';
import { execFileSync, spawnSync } from 'node:child_process';
import { gunzipSync } from 'node:zlib';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { criarCerebroGpsTv } from '../web/command-box/cerebro/cerebro-gps-tv.js';
import { criarPaginaAoVivo } from '../web/command-box/cerebro/cerebro-pagina-volta.js';
import { analisarFrenagemPorTrecho } from '../web/command-box/cerebro/cerebro-frenagem-trecho.js';
import { analisarPontoIdeal } from '../web/command-box/cerebro/cerebro-frenagem-custo.js';
import { curvaInteiraDoPacote } from '../web/command-box/cerebro/cerebro-curva-inteira.js';
import { carregarSessaoReplay } from '../web/command-box/replay-tv.js';
import { htmlCurvaInteira, htmlPontoIdealGrade, htmlFrenagemPecas, botoesDasVoltas, alternarModo, MODO_PADRAO, vistaDaFreada } from '../web/command-box/curva-inteira-tela.js';
import { playDoTrecho, ondeNoSegundo, segundoNoMetroDa } from '../web/command-box/cerebro/cerebro-curva-play.js';
import { multiplicarParaTeste } from './apoio-ponto-ideal-sintetico.mjs';

let ok = 0, falha = 0;
const t = (nome, cond, extra) => { if (cond) { ok++; console.log('  ok  ', nome); } else { falha++; console.log('  FALHA', nome, extra !== undefined ? JSON.stringify(extra).slice(0, 600) : ''); } };
const ler = (p) => readFileSync(new URL('../' + p, import.meta.url), 'utf8');
const TELA = ler('ios/p1fast-tv/Sources/TelaPontoIdeal.swift');
// TROCA DE QUADROS (Flávio 11/11 ~23h): o formato da freada (com o PLAY), a rolagem e as passagens moram na aba Frenagem
const FREN = ler('ios/p1fast-tv/Sources/TelaFrenagem.swift');
const MOCK = ler('_design-reference/mockup-command-box-vista-piloto.html');
const CI_SW = ler('ios/p1fast-tv/Sources/CurvaInteira.swift');
const CEREBRO = ler('ios/p1fast-tv/Sources/Cerebro.swift');
const VISOES = ler('ios/p1fast-tv/Sources/TelaVisoes.swift');
const WEB = ler('web/command-box/curva-inteira-tela.js');
const PLAY_WEB = ler('web/command-box/curva-play-tela.js');

// ── os dados: a gravação de 31/10 pelo caminho do replay (o mesmo da catraca do Ponto ideal) + 60 passagens sintéticas ──
const partes = JSON.parse(gunzipSync(readFileSync(new URL('../web/command-box/fixtures/volta-sozinha-2026-10-31/sessao-2026-10-31T14-19-34-408.json.gz', import.meta.url))).toString('utf8'));
const linhas = [];
for (const r of [...partes].sort((a, b) => a.parte - b.parte)) {
  if (!r || r.parte === 0) continue;
  const a = typeof r.amostras === 'string' ? JSON.parse(r.amostras) : r.amostras;
  if (Array.isArray(a)) linhas.push(...a);
}
const { pontos } = await carregarSessaoReplay('sessao-2026-10-31T14-19-34-408', { baixarSessao: async () => linhas });
const cg = criarCerebroGpsTv({ guardarVoltas: true, guardarPontos: true });
for (const p of pontos) cg.feedGps(p);
const pagina = criarPaginaAoVivo().ler(cg, { transmissaoAcabou: true });
const fr = analisarFrenagemPorTrecho(pagina);
const P = analisarPontoIdeal(pagina, fr);
const C = curvaInteiraDoPacote(pagina, fr, P);
const m60 = multiplicarParaTeste(pagina, fr, 60), P60 = analisarPontoIdeal(m60.pagina, m60.fr), C60 = curvaInteiraDoPacote(m60.pagina, m60.fr, P60);
t('dados: 31/10 e 60 sintéticas dão Ponto ideal e Curva inteira com curvas', P.ok && C.ok && P60.ok && C60.ok && C.trechos.length > 0 && P.trechos.length > 0,
  [P.ok, C.ok, P60.ok, C60.ok, C.trechos?.length]);
// o PLAY de cada curva (a MESMA conta que o cérebro do app manda ao lado da Curva inteira)
const PLAY = C.trechos.map((tr) => playDoTrecho(pagina, tr));
t('dados: o play de 31/10 tem curvas que tocam (' + PLAY.filter((x) => x.ok).length + ' de ' + PLAY.length + ') e curva que não toca', PLAY.some((x) => x.ok && x.passagens.length > 1),
  PLAY.map((x) => [x.ok, x.motivo]));

// ── as funções da web: as exportadas por import; as internas fatiadas do arquivo (de onde moram, sem cópia) ──
const fatia = (de, ate) => { const i = WEB.indexOf(de), j = i < 0 ? -1 : WEB.indexOf(ate, i); return i < 0 || j < 0 ? null : WEB.slice(i, j + ate.length); };
const fontesWeb = { modoDe: fatia('const modoDe = (m) => {', '\n};'), voltasDaPisada: fatia('function voltasDaPisada(', '\n}'),
  papelDe: fatia('const papelDe = ', '\n'), papeis: fatia('function papeis(t, feitaPedida) {', '\n}') };
const faltaWeb = Object.entries(fontesWeb).filter(([, s]) => !s).map(([k]) => k);
t('web: achei modoDe, voltasDaPisada, papelDe e papeis no arquivo da tela', faltaWeb.length === 0, faltaWeb);
const W = faltaWeb.length ? null : new Function(Object.values(fontesWeb).join('\n') + '\nreturn { modoDe, voltasDaPisada, papelDe, papeis };')();

// ════════════════════════════════════════════════════════════════════════════════════════════════════════════════════
// 1. COMPORTAMENTO — o Swift do app compilado de verdade
// ════════════════════════════════════════════════════════════════════════════════════════════════════════════════════
const bloco = (src, de) => { const i = src.indexOf(de), j = i < 0 ? -1 : src.indexOf('\n}\n', i); return i < 0 || j < 0 ? null : src.slice(i, j + 3); };
const linhaDe = (src, de) => { const i = src.indexOf(de), j = i < 0 ? -1 : src.indexOf('\n', i); return i < 0 || j < 0 ? null : src.slice(i, j + 1); };
const swPecas = {
  ModoVoltas: bloco(TELA, 'struct ModoVoltas: Equatable {'),
  VoltasPisada: linhaDe(TELA, 'private struct VoltasPisada {'),
  voltasDaPisada: bloco(TELA, 'private func voltasDaPisada('),
  papelDe: bloco(TELA, 'private func papelDe('),
  Papeis: bloco(TELA, 'struct Papeis {'),   // sem private desde a troca de quadros (a Frenagem usa)
  papeis: bloco(TELA, 'func papeis('),
  PontoIdeal: bloco(CEREBRO, 'struct PontoIdeal: Decodable {'),
  reservaDoSelo: bloco(TELA, 'func reservaDoSelo('),
  EstadoPlay: bloco(TELA, 'struct EstadoPlay: Equatable {'),
  // o laço do PLAY (6f0325b87: passou do fim + 0,8 s, recomeça do 0 tocando; só o PAUSE para)
  FIM_SEGURA_S: linhaDe(TELA, 'private let FIM_SEGURA_S = '),
  segundoDoPlay: bloco(TELA, 'func segundoDoPlay('),
  // a força ao lado de cada anel (a75766e3b): a do começo do décimo, nunca negativa
  forcaNoDecimo: bloco(TELA, 'func forcaNoDecimo('),
};
// os métodos do relógio do play (CurvaInteira.swift, extension PlayCurva.Passagem): para as variantes erradas
const metodo = (src, de) => { const i = src.indexOf(de), j = i < 0 ? -1 : src.indexOf('\n    }\n', i); return i < 0 || j < 0 ? null : src.slice(i, j + 7); };
const swOnde = metodo(CI_SW, '    func onde(noSegundo s: Double) -> OndeNoPlay {'), swSegundo = metodo(CI_SW, '    func segundo(noMetro m: Double?) -> Double? {');
const MARCA_PLAY = CI_SW.indexOf('// MARK: - PLAY da curva');
t('app: achei o relógio do play no CurvaInteira.swift (onde no segundo, segundo no metro, a seção do PLAY)', !!swOnde && !!swSegundo && MARCA_PLAY > 0);
const faltaSw = Object.entries(swPecas).filter(([, s]) => !s).map(([k]) => k);
t('app: achei ModoVoltas, VoltasPisada, voltasDaPisada, papelDe, Papeis, papeis, reservaDoSelo, EstadoPlay, FIM_SEGURA_S, segundoDoPlay, forcaNoDecimo (TelaPontoIdeal.swift) e PontoIdeal (Cerebro.swift)', faltaSw.length === 0, faltaSw);
const semPrivate = (s) => s.replace(/^private /gm, '');
// variantes ERRADAS (controles), cada troca tem de achar o trecho exato
const trocas = [];
const trocar = (nome, s, de, para) => { const ok1 = s.includes(de); trocas.push([nome, ok1]); return ok1 ? s.split(de).join(para) : s; };
const sw = semPrivate(Object.values(swPecas).join('\n'));
let variantes = '';
if (!faltaSw.length) {
  const mv = swPecas.ModoVoltas;
  variantes += trocar('alterna sem a trava', mv.replace(/ModoVoltas/g, 'ModoVoltasSemTrava'), 'return nv.cinco || nv.ultimas ? nv : self', 'return nv') + '\n';
  variantes += trocar('abre só «5 melhores»', mv.replace(/ModoVoltas/g, 'ModoVoltasAbreCinco'), ': ModoVoltasAbreCinco()\n', ': ModoVoltasAbreCinco(cinco: true, ultimas: false)\n') + '\n';
  variantes += semPrivate(trocar('frente sempre as 5', swPecas.voltasDaPisada.replace('func voltasDaPisada(', 'func voltasDaPisadaFrenteCinco('),
    'let frente = M.cinco ? cinco : (mel.map { [$0] } ?? [])', 'let frente = cinco; _ = mel')) + '\n';
  variantes += semPrivate(trocar('sem a FEITA', swPecas.papelDe.replace('func papelDe(', 'func papelDeSemFeita('), ' p.volta == feitaV ? "feita" :', '')) + '\n';
  variantes += semPrivate(trocar('feita sempre a última', swPecas.papeis.replace('func papeis(', 'func papeisUltimaSempre('),
    'let feita = comps.first { $0.volta == feitaPedida } ?? comps.first { $0.volta == fr.feita } ?? comps.last', 'let feita = comps.last; _ = feitaPedida')) + '\n';
  // só a Curva inteira (até a seção do PLAY): o PlayCurva e o relógio vêm do CurvaInteira.swift de verdade, sem duplicar
  variantes += trocar('chave «trechos» trocada', CI_SW.slice(0, MARCA_PLAY > 0 ? MARCA_PLAY : undefined).replace(/^import Foundation$/m, '').replace(/CurvaInteira/g, 'CurvaInteiraChaveTrocada'),
    'case ok, motivo, igualS, minimo, nComparadas, trechos,', 'case ok, motivo, igualS, minimo, nComparadas, trechos = "trechos_x",') + '\n';
  const rs = swPecas.reservaDoSelo;
  variantes += trocar('topo sem reserva para o selo', rs.replace('func reservaDoSelo(', 'func reservaDoSeloSemReserva('),
    'return max(0, canto + vao - max(0, (tela - desenho) / 2))', 'return 0') + '\n';
  variantes += trocar('reserva sem descontar a sobra do desenho', rs.replace('func reservaDoSelo(', 'func reservaDoSeloSemSobra('),
    'return max(0, canto + vao - max(0, (tela - desenho) / 2))', 'return canto + vao') + '\n';
  // o relógio do PLAY (11/11)
  if (swOnde) variantes += 'extension PlayCurva.Passagem {\n' + trocar('play: onde sem interpolar entre as leituras', swOnde.replace('func onde(noSegundo', 'func ondeSemInterpolar(noSegundo'),
    'fr = b.s > a.s ? (s - a.s) / (b.s - a.s) : 0', 'fr = 0.0') + '}\n';
  if (swSegundo) variantes += 'extension PlayCurva.Passagem {\n' + trocar('play: segundo da leitura de antes (sem interpolar o metro)', swSegundo.replace('func segundo(noMetro', 'func segundoDeAntes(noMetro'),
    'return r2js(b.m > a.m ? a.s + (b.s - a.s) * (m - a.m) / (b.m - a.m) : a.s)', 'return a.s') + '}\n';
  const ep = swPecas.EstadoPlay;
  variantes += trocar('play: o PAUSE zera o relógio', ep.replace(/EstadoPlay/g, 'EstadoPlayPausaZera'),
    'if tocando { decorridoS = agoraS(t); tocando = false; inicio = nil }', 'if tocando { decorridoS = 0; tocando = false; inicio = nil }') + '\n';
  variantes += trocar('play: outro PLAY recomeça do zero', ep.replace(/EstadoPlay/g, 'EstadoPlayRecomeca'),
    'else { tocando = true; inicio = t - decorridoS }', 'else { tocando = true; inicio = t }') + '\n';
  const sp = swPecas.segundoDoPlay;
  variantes += trocar('play: para no fim (sem o laço)', sp.replace('func segundoDoPlay(', 'func segundoDoPlayParaNoFim('),
    'return min(bruto.truncatingRemainder(dividingBy: ciclo), fimS)', 'return min(bruto, fimS)') + '\n';
  variantes += trocar('play: recomeça sem segurar 0,8 s no fim', sp.replace('func segundoDoPlay(', 'func segundoDoPlaySemFolga('),
    'let ciclo = fimS + FIM_SEGURA_S', 'let ciclo = fimS') + '\n';
  const fd = swPecas.forcaNoDecimo;
  variantes += trocar('força: a do instante (sem o décimo)', fd.replace('func forcaNoDecimo(', 'func forcaNoInstante('),
    'p.onde(noSegundo: (s * 10 + 1e-9).rounded(.down) / 10)', 'p.onde(noSegundo: s)') + '\n';
  variantes += trocar('força: negativa (sem o zero)', fd.replace('func forcaNoDecimo(', 'func forcaNegativa('),
    'return a.f.map { max(0, $0) }', 'return a.f') + '\n';
}
t('controles: as 16 variantes erradas acharam o trecho exato no código do app', trocas.length === 16 && trocas.every(([, b]) => b), trocas.filter(([, b]) => !b).map(([n]) => n));

const PRINCIPAL = String.raw`
import Foundation
func nul<T>(_ v: T?) -> Any { if let v { return v }; return NSNull() }
func emJSON(_ o: Any) -> String { String(data: try! JSONSerialization.data(withJSONObject: o, options: [.fragmentsAllowed]), encoding: .utf8)! }
let a = CommandLine.arguments
if a.count > 1 && a[1] == "selo" {
    // casos [tela, desenho, canto, vao] → a reserva do topo (a certa e as 2 variantes erradas)
    let cs = try! JSONSerialization.jsonObject(with: Data(a[2].utf8)) as! [[Double]]
    func r(_ f: (CGFloat, CGFloat, CGFloat, CGFloat) -> CGFloat) -> [Double] { cs.map { Double(f(CGFloat($0[0]), CGFloat($0[1]), CGFloat($0[2]), CGFloat($0[3]))) } }
    print(emJSON(["certo": r { reservaDoSelo(tela: $0, desenho: $1, canto: $2, vao: $3) },
                  "semReserva": r { reservaDoSeloSemReserva(tela: $0, desenho: $1, canto: $2, vao: $3) },
                  "semSobra": r { reservaDoSeloSemSobra(tela: $0, desenho: $1, canto: $2, vao: $3) }])); exit(0)
}
// o relógio do PLAY: eventos [[ação, t]] → depois de cada um: tocando, ativo, agoraS(t) — o certo e as 2 variantes erradas
protocol Relogio { init(); var tocando: Bool { get }; var ativo: Bool { get }; func agoraS(_ t: Double) -> Double; mutating func parar(); mutating func alternar(_ t: Double) }
extension EstadoPlay: Relogio {}
extension EstadoPlayPausaZera: Relogio {}
extension EstadoPlayRecomeca: Relogio {}
func roda<R: Relogio>(_ tipo: R.Type, _ ev: [[Any]]) -> [[Any]] {
    var e = R()
    var fora: [[Any]] = []
    for x in ev {
        let acao = x[0] as! String, t = (x[1] as! NSNumber).doubleValue
        if acao == "alternar" { e.alternar(t) } else if acao == "parar" { e.parar() }
        fora.append([e.tocando, e.ativo, e.agoraS(t)])
    }
    return fora
}
if a.count > 1 && a[1] == "relogio" {
    let ev = try! JSONSerialization.jsonObject(with: Data(a[2].utf8)) as! [[Any]]
    print(emJSON(["certo": roda(EstadoPlay.self, ev), "pausaZera": roda(EstadoPlayPausaZera.self, ev), "recomeca": roda(EstadoPlayRecomeca.self, ev)])); exit(0)
}
// o laço do PLAY: quadros [[bruto, fimS]] → o segundo a desenhar (o certo e as 2 variantes erradas)
if a.count > 1 && a[1] == "laco" {
    let q = try! JSONSerialization.jsonObject(with: Data(a[2].utf8)) as! [[Double]]
    print(emJSON(["certo": q.map { segundoDoPlay($0[0], fimS: $0[1]) }, "paraNoFim": q.map { segundoDoPlayParaNoFim($0[0], fimS: $0[1]) },
                  "semFolga": q.map { segundoDoPlaySemFolga($0[0], fimS: $0[1]) }])); exit(0)
}
// o play decodificado ([PlayCurva], como o cérebro manda) e o relógio de cada passagem nos segundos e metros pedidos
if a.count > 1 && a[1] == "play" {
    let r = try! JSONSerialization.jsonObject(with: try! Data(contentsOf: URL(fileURLWithPath: a[2]))) as! [String: Any]
    let lista: [PlayCurva]
    do { lista = try JSONDecoder().decode([PlayCurva].self, from: JSONSerialization.data(withJSONObject: r["play"]!)) }
    catch { print(emJSON(["erro": "play: " + String(describing: error)])); exit(0) }
    func o(_ x: OndeNoPlay) -> [String: Any] { ["s": x.s, "m": x.m, "kmh": nul(x.kmh), "f": nul(x.f), "k": x.k, "chegou": x.chegou] }
    let casos = (r["casos"] as! [[String: Any]]).map { c -> [String: Any] in
        let p = lista[c["c"] as! Int].passagens[c["p"] as! Int]
        let ss = (c["s"] as! [NSNumber]).map(\.doubleValue), ms = (c["m"] as! [Any]).map { ($0 as? NSNumber)?.doubleValue }
        let sf = (c["sf"] as! [NSNumber]).map(\.doubleValue)
        return ["onde": ss.map { o(p.onde(noSegundo: $0)) }, "ondeSemInterpolar": ss.map { o(p.ondeSemInterpolar(noSegundo: $0)) },
                "segundo": ms.map { nul(p.segundo(noMetro: $0)) }, "segundoDeAntes": ms.map { nul(p.segundoDeAntes(noMetro: $0)) },
                "forca": sf.map { nul(forcaNoDecimo(p, $0)) }, "forcaInstante": sf.map { nul(forcaNoInstante(p, $0)) },
                "forcaNegativa": sf.map { nul(forcaNegativa(p, $0)) }]
    }
    let resumo = lista.map { x -> [String: Any] in
        ["ok": x.ok, "i": nul(x.i), "deM": nul(x.deM), "ateM": nul(x.ateM), "saidaM": nul(x.saidaM), "fMax": nul(x.fMax),
         "voltas": x.passagens.map(\.volta), "ref": x.passagens.map(\.ref), "duracao": x.passagens.map(\.duracaoS), "nPts": x.passagens.map { $0.pts.count },
         "pisouS": x.passagens.map { nul($0.marcos.pisou?.s) }, "minimaKmh": x.passagens.map { nul($0.marcos.minima?.kmh) }] }
    print(emJSON(["casos": casos, "resumo": resumo])); exit(0)
}
if a.count > 1 && a[1] == "inicial" {
    let p = ModoVoltas.inicial(), c = ModoVoltasAbreCinco.inicial()
    print(emJSON(["padrao": ["cinco": p.cinco, "ultimas": p.ultimas], "abreCinco": ["cinco": c.cinco, "ultimas": c.ultimas]])); exit(0)
}
let raiz = try! JSONSerialization.jsonObject(with: try! Data(contentsOf: URL(fileURLWithPath: a[1]))) as! [String: Any]
func parte<T: Decodable>(_ k: String, _ tipo: T.Type) -> T? {
    do { return try JSONDecoder().decode(T.self, from: JSONSerialization.data(withJSONObject: raiz[k]!, options: [.fragmentsAllowed])) }
    catch { print(emJSON(["erro": k + ": " + String(describing: error)])); exit(2) }
}
let PP = ["P": parte("P", PontoIdeal.self)!, "P60": parte("P60", PontoIdeal.self)!]
let CC = ["C": parte("C", CurvaInteira.self)!, "C60": parte("C60", CurvaInteira.self)!]
let trocada = parte("C", CurvaInteiraChaveTrocada.self)!
var saida: [String: Any] = [:]
// ModoVoltas.alternando (e a variante sem a trava) em todos os estados possíveis
var alt: [[String: Any]] = []
for (c, u) in [(true, true), (true, false), (false, true)] {
    for q in ["cinco", "ultimas", "outro"] {
        let n = ModoVoltas(cinco: c, ultimas: u).alternando(q), s = ModoVoltasSemTrava(cinco: c, ultimas: u).alternando(q)
        alt.append(["de": ["cinco": c, "ultimas": u], "qual": q, "nv": ["cinco": n.cinco, "ultimas": n.ultimas], "semTrava": ["cinco": s.cinco, "ultimas": s.ultimas]])
    }
}
saida["alternar"] = alt
// voltasDaPisada + papelDe, caso a caso
func pis(_ Q: VoltasPisada, _ tp: PontoIdeal.Trecho, _ f: Int?, _ papel: (PontoIdeal.Passagem, VoltasPisada, Int?) -> String) -> [String: Any] {
    ["ordem": Q.ordem, "extra": nul(Q.extra), "papeis": tp.passagens.map { [$0.volta, papel($0, Q, f)] as [Any] }]
}
saida["pisada"] = (raiz["casos"] as! [[String: Any]]).map { c -> [String: Any] in
    let tp = PP[c["p"] as! String]!.trechos[c["t"] as! Int], f = c["feita"] as? Int
    let M = ModoVoltas(cinco: c["cinco"] as! Bool, ultimas: c["ultimas"] as! Bool)
    return ["certo": pis(voltasDaPisada(tp, f, M), tp, f, papelDe), "frenteCinco": pis(voltasDaPisadaFrenteCinco(tp, f, M), tp, f, papelDe),
            "semFeita": pis(voltasDaPisada(tp, f, M), tp, f, papelDeSemFeita)]
}
// papeis da Curva inteira (quem é a melhor, as comparadas e a feita)
func pap(_ R: Papeis?) -> Any { R.map { ["melhor": $0.melhor.volta, "comps": $0.comps.map(\.volta), "feita": nul($0.feita?.volta)] as [String: Any] } ?? NSNull() }
saida["papeis"] = (raiz["casosPapel"] as! [[String: Any]]).map { c -> [String: Any] in
    let tr = CC[c["c"] as! String]!.trechos[c["t"] as! Int], f = c["feita"] as? Int
    return ["certo": pap(papeis(tr, f)), "ultimaSempre": pap(papeisUltimaSempre(tr, f))]
}
// a decodificação da Curva inteira: o que a tela usa
func resumo(_ C: CurvaInteira) -> [String: Any] {
    ["ok": C.ok, "igualS": nul(C.igualS), "n": C.trechos.count,
     "trechos": C.trechos.map { t -> [String: Any] in
        let f = t.freada
        return ["i": t.i, "nome": t.nome, "ok": t.ok, "feita": nul(f?.feita), "deM": nul(f?.deM), "ateM": nul(f?.ateM), "igualS": nul(f?.igual.s),
                "voltas": f?.passagens.map(\.volta) ?? [], "ref": nul(f?.passagens.first(where: { $0.ref })?.volta),
                "pisou": f?.passagens.map(\.marcos.pisou.m) ?? [], "pico": f?.passagens.map { nul($0.medidas.picoF) } ?? [],
                "nPts": f?.passagens.map { $0.pts.count } ?? [], "elo": nul(t.elo?.perna), "ideal": nul(t.ideal?.vale),
                "tipica": t.tipica.map { [$0.freada, $0.meio, $0.saida] as Any } ?? NSNull()]
     },
     "top": (C.top ?? []).map { ["i": $0.i, "perna": $0.perna, "s": $0.s] as [String: Any] },
     "somaTotal": nul(C.soma?.total),
     "rolagem": C.rolagem.map { r -> Any in
        ["ok": r.ok, "somaS": nul(r.somaS), "somaTotalS": nul(r.somaTotalS), "ponderada": nul(r.ponderada), "metaS": r.metaS, "perdaS": r.perdaS,
         "porCurva": r.porCurva.map { c -> [String: Any] in ["i": c.i, "nome": c.nome, "medianaS": nul(c.medianaS), "medianaTotalS": nul(c.medianaTotalS),
                                                              "nivel": nul(c.nivel), "ult": nul(c.ultima?.s)] }]
     } ?? NSNull()]
}
saida["decod"] = resumo(CC["C"]!)
saida["trocadaN"] = trocada.trechos.count
print(emJSON(saida))
`;

// os casos, montados da fonte: cada curva × os 3 modos × as feitas que importam
const MODOS = [MODO_PADRAO, alternarModo(MODO_PADRAO, 'ultimas'), alternarModo(MODO_PADRAO, 'cinco')];
const casos = [], cobre = { melhor: 0, ultimaFora: 0, validaFora: 0, invalida: 0 };
for (const [pk, PK] of [['P', P], ['P60', P60]]) {
  PK.trechos.forEach((tp, ti) => {
    const cinco = tp.cinco || [], ult = tp.ultimas || [], ps = tp.passagens || [];
    const fe = { nada: null, nove: 9999, melhor: tp.melhor ? tp.melhor.volta : null, ultimaFora: [...ult].reverse().find((v) => !cinco.includes(v)) ?? null,
      validaFora: (ps.find((p) => p.valida && !cinco.includes(p.volta) && !ult.includes(p.volta)) || {}).volta ?? null,
      invalida: (ps.find((p) => !p.valida) || {}).volta ?? null };
    for (const k of Object.keys(cobre)) if (fe[k] != null) cobre[k]++;
    const feitas = [...new Set(Object.values(fe))];
    for (const M of MODOS) for (const f of feitas) casos.push({ p: pk, t: ti, feita: f, cinco: M.cinco, ultimas: M.ultimas });
  });
}
t('casos cobrem a melhor, uma última fora das 5, uma válida fora das duas listas e uma inválida', Object.values(cobre).every((n) => n > 0), cobre);
// papéis do formato da freada: só na gravação real (a de 60 sintéticas não traz a freada passagem a passagem — o gerador
// multiplica só o que o Ponto ideal usa; triagem 11/11). Pedidas: nenhuma, inexistente, a da conta, cada passagem (inclusive a melhor).
const casosPapel = [];
C.trechos.forEach((tr, ti) => {
  if (!tr.ok || !tr.freada || !tr.freada.passagens.some((p) => p.ref)) return;
  for (const f of [...new Set([null, 9999, tr.freada.feita ?? null, ...tr.freada.passagens.map((p) => p.volta)])]) casosPapel.push({ c: 'C', t: ti, feita: f });
});
const pedeOutra = casosPapel.some((c) => { const fr0 = C.trechos[c.t].freada; return c.feita != null && c.feita !== fr0.feita && fr0.passagens.some((p) => !p.ref && p.volta === c.feita); });
t('casos dos papéis (31/10): ' + casosPapel.length + ' casos, com FEITA pedida diferente da que a conta manda', casosPapel.length > 0 && pedeOutra);

// números com no máximo 9 casas (o Swift imprime o Double inteiro) e chaves em ordem (o dicionário do Swift não guarda ordem)
const norm = (o) => JSON.stringify(o, (k, v) => (typeof v === 'number' ? Math.round(v * 1e9) / 1e9 : v === undefined ? null
  : v && typeof v === 'object' && !Array.isArray(v) ? Object.fromEntries(Object.keys(v).sort().map((c) => [c, v[c]])) : v));
const igualJ = (a, b) => norm(a) === norm(b);
const semSwift = spawnSync('which', ['swiftc']).status !== 0;
if (semSwift || !W || faltaSw.length || !trocas.every(([, b]) => b)) {
  if (semSwift && process.platform !== 'darwin') console.log('  PULADO comportamento: sem compilador Swift nesta máquina (só no Mac)');
  else t('compilar a prova do app', false, semSwift ? 'swiftc ausente no Mac' : 'peças faltando (acima)');
} else {
  const dir = mkdtempSync(join(tmpdir(), 'ponto-tela-unica-'));
  try {
    writeFileSync(join(dir, 'main.swift'), PRINCIPAL);
    writeFileSync(join(dir, 'CurvaInteira.swift'), CI_SW);
    writeFileSync(join(dir, 'Pecas.swift'), 'import Foundation\n' + sw + '\n' + variantes);
    writeFileSync(join(dir, 'entrada.json'), JSON.stringify({ P, P60, C, C60, casos, casosPapel }));
    const comp = spawnSync('swiftc', ['-Onone', '-o', join(dir, 'prova'), join(dir, 'main.swift'), join(dir, 'CurvaInteira.swift'), join(dir, 'Pecas.swift')], { encoding: 'utf8' });
    t('app: as peças do TelaPontoIdeal.swift compilam fora do app, com o CurvaInteira.swift e o PontoIdeal do Cerebro.swift', comp.status === 0, (comp.stderr || '').split('\n').filter((l) => /error/.test(l)).slice(0, 6));
    if (comp.status === 0) {
      const rodar = (...args) => JSON.parse(execFileSync(join(dir, 'prova'), args, { maxBuffer: 1 << 28 }).toString());
      // ── abrir: os dois ligados; -ponto-modo liga só aquele (só para a prova no simulador) ──
      const i0 = rodar('inicial'), iC = rodar('inicial', '-ponto-modo', 'cinco'), iU = rodar('inicial', '-ponto-modo', 'ultimas');
      t('abre como a web: os dois botões ligados (MODO_PADRAO)', igualJ(i0.padrao, MODO_PADRAO), i0.padrao);
      t('-ponto-modo cinco = só «5 melhores»; -ponto-modo ultimas = só «5 últimas» (os estados da web)',
        igualJ(iC.padrao, alternarModo(MODO_PADRAO, 'ultimas')) && igualJ(iU.padrao, alternarModo(MODO_PADRAO, 'cinco')), [iC.padrao, iU.padrao]);
      t('controle: o app que abre só com «5 melhores» reprova', !igualJ(i0.abreCinco, MODO_PADRAO));
      const R = rodar(join(dir, 'entrada.json'));
      t('app: a prova rodou sem erro de decodificação', !R.erro, R.erro);
      if (!R.erro) {
        // ── alternar ──
        const altBate = (campo) => R.alternar.every((x) => igualJ(x[campo], alternarModo(x.de, x.qual)));
        t('alternar = alternarModo da web nos 3 estados × 3 botões (o único ligado não desliga)', R.alternar.length === 9 && altBate('nv'), R.alternar.filter((x) => !igualJ(x.nv, alternarModo(x.de, x.qual))));
        t('controle: alternar sem a trava (deixa os dois desligados) reprova', !altBate('semTrava'));
        // ── voltasDaPisada + papelDe ──
        const webPis = (c) => { const tp = (c.p === 'P' ? P : P60).trechos[c.t], M = { cinco: c.cinco, ultimas: c.ultimas }, Q = W.voltasDaPisada(tp, c.feita, M);
          return { ordem: Q.ordem, extra: Q.extra, papeis: (tp.passagens || []).map((p) => [p.volta, W.papelDe(p, Q, c.feita)]) }; };
        const pisBate = (campo) => casos.every((c, k) => igualJ(R.pisada[k][campo], webPis(c)));
        const difs = casos.map((c, k) => [c, R.pisada[k].certo, webPis(c)]).filter(([, a, b]) => !igualJ(a, b)).slice(0, 2);
        t('voltas e papéis das 3 peças do meio = web (' + casos.length + ' casos: 31/10 e 60 sintéticas, 3 modos, 6 tipos de FEITA)', R.pisada.length === casos.length && pisBate('certo'), difs);
        t('controle: a frente sempre com as 5 melhores (ignora «só 5 últimas») reprova', !pisBate('frenteCinco'));
        t('controle: o papel sem a FEITA (laranja) reprova', !pisBate('semFeita'));
        // ── papeis da Curva inteira ──
        const webPap = (c) => { const tr = (c.c === 'C' ? C : C60).trechos[c.t], r = W.papeis(tr, c.feita);
          return r && r.melhor ? { melhor: r.melhor.volta, comps: r.comps.map((p) => p.volta), feita: r.feita ? r.feita.volta : null } : null; };
        const papBate = (campo) => casosPapel.every((c, k) => igualJ(R.papeis[k][campo], webPap(c)));
        t('papéis do formato da freada (melhor, comparadas, FEITA pedida) = web', R.papeis.length === casosPapel.length && papBate('certo'),
          casosPapel.map((c, k) => [c, R.papeis[k].certo, webPap(c)]).filter(([, a, b]) => !igualJ(a, b)).slice(0, 2));
        t('controle: a FEITA sempre a última comparada (ignora o botão) reprova', !papBate('ultimaSempre'));
        // ── decodificação ──
        const nul = (v) => (v === undefined ? null : v);
        const jsResumo = {
          ok: C.ok, igualS: nul(C.igualS), n: C.trechos.length,
          trechos: C.trechos.map((t) => { const f = t.freada;
            return { i: t.i, nome: t.nome, ok: t.ok, feita: nul(f && f.feita), deM: nul(f && f.deM), ateM: nul(f && f.ateM), igualS: nul(f && f.igual && f.igual.s),
              voltas: f ? f.passagens.map((p) => p.volta) : [], ref: f ? nul((f.passagens.find((p) => p.ref) || {}).volta) : null,
              pisou: f ? f.passagens.map((p) => p.marcos.pisou.m) : [], pico: f ? f.passagens.map((p) => nul(p.medidas.picoF)) : [],
              nPts: f ? f.passagens.map((p) => p.pts.length) : [], elo: nul(t.elo && t.elo.perna), ideal: nul(t.ideal && t.ideal.vale),
              tipica: t.tipica ? [t.tipica.freada, t.tipica.meio, t.tipica.saida] : null }; }),
          top: (C.top || []).map((x) => ({ i: x.i, perna: x.perna, s: x.s })),
          somaTotal: nul(C.soma && C.soma.total),
          rolagem: C.rolagem ? { ok: C.rolagem.ok, somaS: nul(C.rolagem.somaS), somaTotalS: nul(C.rolagem.somaTotalS), ponderada: nul(C.rolagem.ponderada),
            metaS: C.rolagem.metaS, perdaS: C.rolagem.perdaS,
            porCurva: C.rolagem.porCurva.map((c) => ({ i: c.i, nome: c.nome, medianaS: nul(c.medianaS), medianaTotalS: nul(c.medianaTotalS), nivel: nul(c.nivel), ult: nul(c.ultima && c.ultima.s) })) } : null,
        };
        const chaves = (o) => Object.keys(o).sort().join();
        t('decodificação da Curva inteira real (31/10) = o pacote do cérebro: curvas, passagens, marcos, top, soma e rolagem ponderada',
          igualJ(R.decod, jsResumo) && R.decod.n > 0 && R.decod.rolagem && R.decod.rolagem.ponderada === true,
          [chaves(R.decod) === chaves(jsResumo), JSON.stringify(R.decod).slice(0, 200), JSON.stringify(jsResumo).slice(0, 200)]);
        t('controle: a chave «trechos» trocada decodifica sem curvas e reprova', R.trocadaN !== jsResumo.n, R.trocadaN);
      }
      // ── o canto do selo (11/11, foto do simulador: «AGUARDANDO O CARRO» cobria «· sem carro na pista») ──
      // geometria da FONTE: o quadro da TelaRaiz (largura × altura, margem do lado) numa TV 1920×1080 e numa tela mais larga
      // que o desenho (sobra dos lados); selos de 200, 345 (o da foto) e 480 pontos + a folga de 18 da direita
      const nQ = (re) => Number((VISOES.match(re) || [])[1]);
      const QL = nQ(/static let largura: CGFloat = ([\d.]+), altura/), QA = nQ(/altura: CGFloat = ([\d.]+), faixa/), QF = nQ(/faixa: CGFloat = ([\d.]+)/), ML = nQ(/static let margemLado: CGFloat = ([\d.]+)/);
      const LARG = Number((TELA.match(/static let largura: CGFloat = ([\d.]+)/) || [])[1]);
      t('selo: medidas do quadro lidas da fonte (TelaRaiz ' + QL + '×' + QA + ' + ' + QF + ', margem ' + ML + '; desenho do Ponto ideal ' + LARG + ')', [QL, QA, QF, ML, LARG].every((v) => v > 0));
      const quadros = [];
      { const g = 1920 * (1 - 2 * ML), e = Math.min(g / QL, 1080 / (QA + QF)); quadros.push([QL * e, QA * e]); }
      quadros.push([2000, 720], [1389, 720]);
      const casosSelo = [];
      for (const [W, H] of quadros) for (const s of [0, 200, 345, 480]) { const k = Math.min(W / LARG, H / 720); casosSelo.push([W, LARG * k, s ? s + 18 : 0, 18 * k]); }
      const RS = rodar('selo', JSON.stringify(casosSelo));
      // o topo vai até a borda direita do desenho (o filete de ponta a ponta); tem de acabar um vão antes do selo, sem ceder a mais
      const seloBate = (res) => casosSelo.every(([W, D, c, v], j) => { const sobra = Math.max(0, (W - D) / 2), fim = sobra + D - res[j];
        return c === 0 ? res[j] === 0 : fim <= W - c - v + 1e-6 && (res[j] === 0 || Math.abs(fim - (W - c - v)) < 1e-6); });
      t('selo: o topo do Ponto ideal acaba um vão antes do selo em todas as telas e larguras de selo (' + casosSelo.length + ' casos), sem ceder a mais',
        seloBate(RS.certo), casosSelo.map((c, j) => [c, RS.certo[j]]).slice(0, 4));
      t('controle: o topo sem reserva (o defeito da foto) reprova', !seloBate(RS.semReserva));
      t('controle: a reserva sem descontar a sobra do desenho reprova', !seloBate(RS.semSobra));

      // ── o relógio do PLAY (11/11): o EstadoPlay do app × estado/agoraS/parar/alternarPlay da web (fatiados do arquivo) ──
      const fatiaP = (de, ate) => { const i = PLAY_WEB.indexOf(de), j = i < 0 ? -1 : PLAY_WEB.indexOf(ate, i); return i < 0 || j < 0 ? null : PLAY_WEB.slice(i, j + ate.length); };
      const relW = { estado: fatiaP('const estado = {', ';\n'), agoraS: fatiaP('function agoraS(ms)', '\n'), parar: fatiaP('function parar()', '\n'),
        playAtivo: fatiaP('export function playAtivo()', '\n'), alternarPlay: fatiaP('export function alternarPlay(', '\n}') };
      const faltaRel = Object.entries(relW).filter(([, v]) => !v).map(([k]) => k);
      t('web: achei estado, agoraS, parar, playAtivo e alternarPlay no curva-play-tela.js', faltaRel.length === 0, faltaRel);
      if (!faltaRel.length) {
        // PLAY → pausa no meio → continua → para → PLAY de novo → pausa → continua (segundos; a web conta em ms)
        const EV = [['ver', 0], ['alternar', 0.5], ['ver', 1.2], ['alternar', 2], ['ver', 3], ['alternar', 4], ['ver', 4.7], ['parar', 5], ['ver', 5.5],
          ['alternar', 6], ['ver', 6.25], ['alternar', 7.5], ['alternar', 8], ['ver', 9]];
        const RW = new Function(Object.values(relW).map((x) => x.replace(/^export /, '')).join('\n') + '\nreturn { estado, agoraS, parar, playAtivo, alternarPlay };')();
        const web = EV.map(([acao, s0]) => { const ms = s0 * 1000; if (acao === 'alternar') RW.alternarPlay(ms); else if (acao === 'parar') RW.parar(); return [RW.estado.tocando, RW.playAtivo(), RW.agoraS(ms)]; });
        const RR = rodar('relogio', JSON.stringify(EV));
        t('play: PLAY, PAUSE (guarda onde estava), continuar, parar e o relógio = a web (' + EV.length + ' eventos)', igualJ(RR.certo, web) && web.some((x) => !x[0] && x[1]), [RR.certo, web]);
        t('controle: o PAUSE que zera o relógio reprova', !igualJ(RR.pausaZera, web));
        t('controle: o PLAY que recomeça do zero depois da pausa reprova', !igualJ(RR.recomeca, web));
        // ── o laço (6f0325b87): passou do fim + 0,8 s, recomeça do 0 tocando; só o PAUSE para. A web zera o relógio no 1º quadro
        //    depois do fim + 0,8 s; o app tira o mesmo laço do relógio bruto (resto da divisão). Nos 2 primeiros ciclos a
        //    diferença é no máximo 1 quadro (1/30 s): quadros de 1/30 s, com o fim real de cada curva que toca (31/10) ──
        const segW = fatiaP('export function segundoDoPlay(', '\n}'), fimW = fatiaP('const FIM_SEGURA_S = ', ';');
        t('web: achei segundoDoPlay e FIM_SEGURA_S no curva-play-tela.js', !!segW && !!fimW);
        const fins = PLAY.filter((x) => x.ok).slice(0, 3).map((x) => Math.max(...x.passagens.map((p) => p.duracaoS)));
        if (segW && fimW && fins.length) {
          const FS = Number(fimW.match(/= ([\d.]+)/)[1]);
          const quadros = [], webL = [];
          for (const fimS of fins) {
            const RL = new Function(fimW + ';\n' + Object.values(relW).map((x) => x.replace(/^export /, '')).join('\n') + '\n' + segW.replace(/^export /, '') +
              '\nreturn { alternarPlay, segundoDoPlay };')();
            RL.alternarPlay(0);
            for (let f = 0; f / 30 < 2 * (fimS + FS); f++) { quadros.push([f / 30, fimS]); webL.push(RL.segundoDoPlay(f * 1000 / 30, fimS)); }
          }
          const RLc = rodar('laco', JSON.stringify(quadros));
          const lacoBate = (res) => res.length === webL.length && res.every((v, j) => Math.abs(v - webL[j]) <= 1 / 30 + 1e-9);
          const segurou = quadros.filter(([, f], j) => webL[j] === f).length, recomecou = quadros.filter(([b, f], j) => b > f + FS && webL[j] < 0.5).length;
          t('play: o laço = segundoDoPlay da web, quadro a quadro de 1/30 s nos 2 primeiros ciclos (' + quadros.length + ' quadros, ' + fins.length + ' curvas; segura o fim ' + segurou + ' quadros, recomeça do 0 em ' + recomecou + ')',
            lacoBate(RLc.certo) && segurou > 0 && recomecou > 0, quadros.map((q, j) => [q, RLc.certo[j], webL[j]]).filter(([, a, b]) => Math.abs(a - b) > 1 / 30 + 1e-9).slice(0, 3));
          t('controle: o play que para no fim (sem o laço) reprova', !lacoBate(RLc.paraNoFim));
          t('controle: o laço sem segurar 0,8 s no fim reprova', !lacoBate(RLc.semFolga));
        }
      }

      // ── o relógio de cada passagem: onde ela está em cada segundo e em que segundo passou por cada metro (play real 31/10) ──
      const casosPlay = [];
      PLAY.forEach((X, c) => { if (!X.ok) return; X.passagens.forEach((p, pi) => {
        const ss = [-0.5, 0], ms = [null, p.pts[0].m - 5];
        p.pts.forEach((q, k) => { ss.push(q.s); ms.push(q.m); const b = p.pts[k + 1]; if (b) { ss.push((q.s + b.s) / 2, q.s + (b.s - q.s) * 0.3); ms.push((q.m + b.m) / 2); } });
        ss.push(p.duracaoS - 0.001, p.duracaoS, p.duracaoS + 1); ms.push(p.pts[p.pts.length - 1].m + 5);
        // a força ao lado do anel: um quadro a cada 1/30 s, do começo até depois do fim
        const sf = []; for (let f = 0; f / 30 <= p.duracaoS + 0.3; f++) sf.push(f / 30);
        casosPlay.push({ c, p: pi, s: ss, m: ms, sf });
      }); });
      const nAvaliados = casosPlay.reduce((a, x) => a + x.s.length + x.m.length, 0);
      writeFileSync(join(dir, 'play.json'), JSON.stringify({ play: PLAY, casos: casosPlay }));
      const RP = rodar('play', join(dir, 'play.json'));
      t('play: o app decodifica o play real de 31/10 (as ' + PLAY.length + ' curvas, as que tocam e as que não)', !RP.erro, RP.erro);
      if (!RP.erro) {
        const nul = (v) => (v === undefined ? null : v);
        const resumoJs = PLAY.map((x) => ({ ok: x.ok, i: nul(x.i), deM: nul(x.deM), ateM: nul(x.ateM), saidaM: nul(x.saidaM), fMax: nul(x.fMax),
          voltas: x.passagens.map((p) => p.volta), ref: x.passagens.map((p) => p.ref), duracao: x.passagens.map((p) => p.duracaoS), nPts: x.passagens.map((p) => p.pts.length),
          pisouS: x.passagens.map((p) => nul(p.marcos.pisou && p.marcos.pisou.s)), minimaKmh: x.passagens.map((p) => nul(p.marcos.minima && p.marcos.minima.kmh)) }));
        t('play: a decodificação = o pacote (curvas, passagens, duração, leituras, marcos)', igualJ(RP.resumo, resumoJs), [JSON.stringify(RP.resumo).slice(0, 200), JSON.stringify(resumoJs).slice(0, 200)]);
        const oJs = (x) => ({ s: x.s, m: x.m, kmh: nul(x.kmh), f: nul(x.f), k: x.k, chegou: x.chegou });
        const ondeBate = (campo) => casosPlay.every((c, j) => { const p = PLAY[c.c].passagens[c.p]; return igualJ(RP.casos[j][campo], c.s.map((s0) => oJs(ondeNoSegundo(p, s0)))); });
        const segBate = (campo) => casosPlay.every((c, j) => { const p = PLAY[c.c].passagens[c.p]; return igualJ(RP.casos[j][campo], c.m.map((m0) => nul(segundoNoMetroDa(p, m0)))); });
        const difOnde = casosPlay.map((c, j) => { const p = PLAY[c.c].passagens[c.p]; const w = c.s.map((s0) => oJs(ondeNoSegundo(p, s0)));
          const k = w.findIndex((x, q) => !igualJ(x, RP.casos[j].onde[q])); return k < 0 ? null : [c.c, c.p, c.s[k], RP.casos[j].onde[k], w[k]]; }).filter(Boolean).slice(0, 2);
        t('play: onde cada passagem está em cada segundo = ondeNoSegundo da web (' + casosPlay.length + ' passagens, ' + nAvaliados + ' pontos, antes do começo e depois do fim)', casosPlay.length > 0 && ondeBate('onde'), difOnde);
        t('play: o segundo em que passou por cada metro = segundoNoMetroDa da web (inclusive fora da janela = sem)', casosPlay.length > 0 && segBate('segundo'));
        t('controle: o play sem interpolar entre as leituras reprova', !ondeBate('ondeSemInterpolar'));
        t('controle: o segundo da leitura de antes (sem interpolar o metro) reprova', !segBate('segundoDeAntes'));
        // ── a força ao lado de cada anel (a75766e3b): o app = forcaNoDecimo da web, quadro a quadro de 1/30 s ──
        const fdW = fatiaP('export function forcaNoDecimo(', '\n}');
        t('web: achei forcaNoDecimo no curva-play-tela.js', !!fdW);
        if (fdW) {
          const FW = new Function('ondeNoSegundo', fdW.replace(/^export /, '') + '\nreturn forcaNoDecimo;')(ondeNoSegundo);
          const forcaBate = (campo) => casosPlay.every((c, j) => { const p = PLAY[c.c].passagens[c.p]; return igualJ(RP.casos[j][campo], c.sf.map((s0) => nul(FW(p, s0)))); });
          const nF = casosPlay.reduce((a, c) => a + c.sf.length, 0);
          const negativas = casosPlay.reduce((a, c) => { const p = PLAY[c.c].passagens[c.p]; return a + c.sf.filter((s0) => { const f = ondeNoSegundo(p, Math.floor(s0 * 10 + 1e-9) / 10).f; return f != null && f < 0; }).length; }, 0);
          const trocas10 = casosPlay.reduce((a, c, j) => a + RP.casos[j].forca.filter((v, q) => q > 0 && v !== RP.casos[j].forca[q - 1]).length, 0);
          const difF = casosPlay.map((c, j) => { const p = PLAY[c.c].passagens[c.p]; const k = c.sf.findIndex((s0, q) => !igualJ(RP.casos[j].forca[q], nul(FW(p, s0))));
            return k < 0 ? null : [c.c, c.p, c.sf[k], RP.casos[j].forca[k], FW(p, c.sf[k])]; }).filter(Boolean).slice(0, 2);
          t('play: a força ao lado de cada anel = forcaNoDecimo da web (' + nF + ' quadros de 1/30 s; troca de número ' + trocas10 + ' vezes, só na virada do décimo)', nF > 0 && forcaBate('forca'), difF);
          t('régua viva: o play de 31/10 tem décimos com força negativa (acelerando: ' + negativas + ' quadros) — o zero tem o que cortar', negativas > 0);
          t('controle: a força do instante (sem o décimo) reprova', !forcaBate('forcaInstante'));
          t('controle: a força negativa (sem o zero) reprova', !forcaBate('forcaNegativa'));
        }
      }
    }
  } finally { rmSync(dir, { recursive: true, force: true }); }
}

// ════════════════════════════════════════════════════════════════════════════════════════════════════════════════════
// 2. DESENHO lido da fonte
// ════════════════════════════════════════════════════════════════════════════════════════════════════════════════════
const hex = (s) => s.replace('#', '').toUpperCase();
const rgbSw = (args) => args.split(',').slice(0, 3).map((x) => x.trim()).map((x) => (x.startsWith('0x') ? parseInt(x, 16) : +x).toString(16).padStart(2, '0')).join('').toUpperCase();
const WEB_COR = {};
for (const m of WEB.matchAll(/\b(VERDE|LARANJA|OURO|IDEAL|T1|FUNDO|CEU) = '(#[0-9A-Fa-f]{6})'/g)) WEB_COR[m[1]] = hex(m[2]);
const SW_COR = {};
for (const m of TELA.matchAll(/\b(\w+) = rgb\(([^)]*)\)/g)) SW_COR[m[1]] = rgbSw(m[2]);
const PAR_COR = { VERDE: 'verde', LARANJA: 'laranja', OURO: 'ouro', IDEAL: 'teorico', T1: 't1', FUNDO: 'fundo', CEU: 'ceu' };
const coresBatem = (sw) => Object.keys(PAR_COR).every((k) => WEB_COR[k] && sw[PAR_COR[k]] === WEB_COR[k]);
t('cores: verde, laranja, ouro, vermelho do ideal, texto, fundo e azul-céu = as da web', Object.keys(WEB_COR).length === 7 && coresBatem(SW_COR),
  Object.keys(PAR_COR).map((k) => [k, WEB_COR[k], SW_COR[PAR_COR[k]]]));
t('controle: o ideal teórico em laranja (a cor antiga) reprova', !coresBatem({ ...SW_COR, teorico: WEB_COR.LARANJA }));
// níveis da rolagem
const nivelWeb = Object.fromEntries([...(WEB.match(/const NIVEL = \{([^}]*)\}/) || ['', ''])[1].matchAll(/(\w+): '(#[0-9A-Fa-f]{6})'/g)].map((m) => [m[1], hex(m[2])]));
const corSw = (x) => (x.startsWith('rgb(') ? rgbSw(x.slice(4, -1)) : SW_COR[x]);
const nivelSw = Object.fromEntries([...(TELA.match(/static func nivel\(_ n: String\?\) -> Color \{([^\n]*)\}/) || ['', ''])[1].matchAll(/n == "(\w+)" \? (rgb\([^)]*\)|\w+)/g)].map((m) => [m[1], corSw(m[2])]));
t('cores dos níveis da rolagem (troca de pedal, atenção, perda) = web', Object.keys(nivelWeb).length === 3 && igualJ(nivelSw, nivelWeb), [nivelWeb, nivelSw]);
// tintas do sólido
const tintaWeb = (q) => Object.fromEntries([...(WEB.match(new RegExp(q + ": \\{([^}]*)\\}")) || ['', ''])[1].matchAll(/(\w+): '(#[0-9A-Fa-f]{6})'/g)].map((m) => [m[1], hex(m[2])]));
const tintaSw = (q) => Object.fromEntries([...(TELA.match(new RegExp('let TINTA_' + q + ' = Tinta\\(([^\\n]*)\\)\\n')) || ['', ''])[1].matchAll(/(\w+): rgb\(([^)]*)\)/g)].map((m) => [m[1], rgbSw(m[2])]));
t('tintas do sólido (FEITA laranja e MELHOR verde, da sombra à luz) = web', ['feita', 'melhor'].every((q) => Object.keys(tintaWeb(q)).length === 5 && igualJ(tintaSw(q.toUpperCase()), tintaWeb(q))),
  [tintaWeb('feita'), tintaSw('FEITA')]);
// cor de cada papel nas 3 peças do meio
const papelWeb = Object.fromEntries([...(WEB.match(/const COR_PAPEL = \{([^}]*)\}/) || ['', ''])[1].matchAll(/(\w+): (\w+)/g)].map((m) => [m[1], WEB_COR[m[2]]]));
const papelSw = Object.fromEntries([...(TELA.match(/let COR_PAPEL: \[String: Color\] = \[([^\]]*)\]/) || ['', ''])[1].matchAll(/"(\w+)": CI\.(\w+)/g)].map((m) => [m[1], SW_COR[m[2]]]));
t('cor de cada papel (melhor verde, FEITA laranja, 5 melhores claro, últimas azul-céu) = web', Object.keys(papelWeb).length === 4 && igualJ(papelSw, papelWeb), [papelWeb, papelSw]);
// nomes
const dicWeb = (nome) => Object.fromEntries([...(WEB.match(new RegExp('const ' + nome + ' = \\{([^}]*)\\}')) || ['', ''])[1].matchAll(/(\w+): '([^']*)'/g)].map((m) => [m[1], m[2]]));
const dicSw = (re) => Object.fromEntries([...(TELA.match(re) || ['', ''])[1].matchAll(/"(\w+)": "([^"]*)"/g)].map((m) => [m[1], m[2]]));
const nomes = [['NIVEL_NOME', /static let nivelNome = \[([^\]]*)\]/], ['ROTULO_CURTO', /let ROTULO_CURTO = \[([^\]]*)\]/], ['NOME_PERNA', /let NOME_PERNA = \[([^\]]*)\]/]];
t('nomes (níveis, FREADA/MEIO/SAÍDA, freada/meio/saída + reta) = web', nomes.every(([w, re]) => Object.keys(dicWeb(w)).length === 3 && igualJ(dicSw(re), dicWeb(w))),
  nomes.map(([w, re]) => [w, dicWeb(w), dicSw(re)]));
// os 2 botões
const botWeb = [...botoesDasVoltas(MODO_PADRAO).matchAll(/data-ci-modo="(\w+)"[^>]*>([^<]+)</g)].map((m) => [m[1], m[2]]);
const botSw = [...(TELA.match(/ForEach\(\[(\("\w+", "[^"]+"\)(?:, \("\w+", "[^"]+"\))*)\], id: \\\.0\)/) || ['', ''])[1].matchAll(/\("(\w+)", "([^"]+)"\)/g)].map((m) => [m[1], m[2]]);
t('botões «5 melhores» | «5 últimas»: mesmas chaves, mesmos rótulos e mesma ordem da web', botWeb.length === 2 && igualJ(botSw, botWeb), [botWeb, botSw]);
t('botão aceso = o estado do modo e o toque chama alternando (a regra provada acima)',
  /m\.0 == "cinco" \? modo\.cinco : modo\.ultimas/.test(TELA) && /\{ modo = modo\.alternando\(m\.0\) \}/.test(TELA));
// eixo do quadro B (curva mais rápida à direita, saída mais forte em cima)
const eixoWeb = (WEB.match(/const X = \(v\) => (\(e\.sAte - v\) \/ \(e\.sAte - e\.sDe\)), Y = \(k\) => (\(e\.kAte - k\) \/ \(e\.kAte - e\.kDe\))/) || []).slice(1);
const eixoBate = (src) => eixoWeb.length === 2 && src.includes('{ ' + eixoWeb[0].replace('- v)', '- $0)') + ' }') && src.includes('{ ' + eixoWeb[1].replace('- k)', '- $0)') + ' }');
t('quadro B: o eixo é o da web (X = (sAte − v)/(sAte − sDe), Y = (kAte − k)/(kAte − kDe))', eixoBate(TELA), eixoWeb);
t('controle: o eixo antigo (curva rápida à esquerda) reprova', !eixoBate(TELA.replace('{ (e.sAte - $0) / (e.sAte - e.sDe) }', '{ ($0 - e.sDe) / (e.sAte - e.sDe) }')));
// campos que a rolagem da web lê existem no pacote do app
const fRol = fatia('function painelRolagem(', '\n}') || '';
const lidosRL = [...new Set([...fRol.matchAll(/\bRL\.(\w+)/g)].map((m) => m[1]))];
const lidosC = [...new Set([...fRol.matchAll(/\bc\.(\w+)/g)].map((m) => m[1]))];
const lidosUlt = [...new Set([...fRol.matchAll(/\bc\.ultima\.(\w+)/g)].map((m) => m[1]))];
const campos = (src, de) => { const l = linhaDe(src, de) || ''; return new Set([...l.matchAll(/let (\w+):/g)].map((m) => m[1])); };
const rolSw = (() => { const b = CI_SW.slice(CI_SW.indexOf('struct Rolagem: Decodable {')); return new Set([...(b.match(/\n {8}let ok: Bool;[^\n]*/) || [''])[0].matchAll(/let (\w+):/g)].map((m) => m[1])); })();
const curSw = campos(CI_SW, 'struct Curva: Decodable {'), ultSw = campos(CI_SW, 'struct Ult: Decodable {');
const camposBatem = (rs) => lidosRL.length > 3 && lidosRL.every((k) => rs.has(k)) && lidosC.every((k) => curSw.has(k)) && lidosUlt.every((k) => ultSw.has(k));
t('rolagem: todo campo que a web lê (' + [...lidosRL.map((k) => 'RL.' + k), ...lidosC.map((k) => 'c.' + k)].join(', ') + ') existe no pacote do app',
  camposBatem(rolSw), [lidosRL.filter((k) => !rolSw.has(k)), lidosC.filter((k) => !curSw.has(k)), lidosUlt.filter((k) => !ultSw.has(k))]);
t('controle: sem somaTotalS no pacote do app reprova', !camposBatem(new Set([...rolSw].filter((k) => k !== 'somaTotalS'))));
// 11/11 · a linha do tempo: os marcos (ordem, chave e nome) e a folga entre os nomes = os da web
const marcosWeb = [...((WEB.match(/const MARCOS_TEMPO = \[(.*)\];/) || ['', ''])[1]).matchAll(/\['(\w+)', '([^']+)'\]/g)].map((m) => [m[1], m[2]]);
const marcosSw = (src) => [...((src.match(/let MARCOS_TEMPO: \[\(String, String\)\] = \[(.*)\]\n/) || ['', ''])[1]).matchAll(/\("(\w+)", "([^"]+)"\)/g)].map((m) => [m[1], m[2]]);
const numDe = (src, re) => Number((src.match(re) || [])[1]);
const afastaBate = (src) => numDe(src, /let AFASTA_TEMPO = ([\d.]+)/) === numDe(WEB, /const AFASTA_TEMPO = ([\d.]+)/) && numDe(WEB, /const AFASTA_TEMPO = ([\d.]+)/) > 0;
t('linha do tempo: os ' + marcosWeb.length + ' marcos (TIROU O PÉ · TOQUE · PISOU · PICO · SOLTOU) na ordem da web e a mesma folga entre os nomes',
  marcosWeb.length === 5 && igualJ(marcosSw(TELA), marcosWeb) && afastaBate(TELA), [marcosWeb, marcosSw(TELA)]);
t('controle: os marcos fora de ordem reprovam', !igualJ(marcosSw(TELA.replace('("toque", "TOQUE"), ("pisou", "PISOU")', '("pisou", "PISOU"), ("toque", "TOQUE")')), marcosWeb));
// o PLAY (6f0325b87): o fim que segura 0,8 s; o anel do carro (.cp-carro: 106% do tubo, elipse 100/17); os números do instante
// ([data-cp='numeros']: relógio 3,4em, km/h 2,3em, G 2,9em, diferença 10,5em, 12 entre os grupos) — lidos do CSS da web
const cssDe = (re) => { const m = PLAY_WEB.match(re); return m ? m.slice(1).map(Number) : []; };
const cpW = (() => {
  const [larg] = cssDe(/\.cp-carro\{[^}]*?width:([\d.]+)%/), [aw, ah] = cssDe(/\.cp-carro\{[^}]*?aspect-ratio:([\d.]+)\/([\d.]+)/);
  const [vao] = cssDe(/\[data-cp='numeros'\]\{[^}]*?gap:([\d.]+)px/), [rel] = cssDe(/\[data-cp='numeros'\] b\{[^}]*?min-width:([\d.]+)em/);
  const [kmh] = cssDe(/\[data-cp='numeros'\] \.v\{[^}]*?min-width:([\d.]+)em/), [g] = cssDe(/\[data-cp='numeros'\] \.g\{min-width:([\d.]+)em/);
  const [d] = cssDe(/\[data-cp='numeros'\] \.d\{[^}]*?min-width:([\d.]+)em/);
  // a força ao lado do anel (a75766e3b): .cp-forca.e{right:calc(103% + 10px)} = .cp-forca.d{left:…}; letra; o «G»
  const [foraE, vaoE] = cssDe(/\.cp-forca\.e\{right:calc\(([\d.]+)% \+ ([\d.]+)px\)\}/), [foraD, vaoD] = cssDe(/\.cp-forca\.d\{left:calc\(([\d.]+)% \+ ([\d.]+)px\)\}/);
  const [letra] = cssDe(/\.cp-forca\{[^}]*?font:700 clamp\(([\d.]+)px/), [gEm] = cssDe(/\.cp-forca i\{[^}]*?font-size:([\d.]+)em/), [gMg] = cssDe(/\.cp-forca i\{[^}]*?margin-left:([\d.]+)em/);
  const ladosIguais = foraE === foraD && vaoE === vaoD;
  return [['FIM_SEGURA_S', numDe(PLAY_WEB, /const FIM_SEGURA_S = ([\d.]+)/)], ['CARRO_LARG', larg / 100], ['CARRO_ACHATA', ah / aw],
    ['NUM_RELOGIO_EM', rel], ['NUM_KMH_EM', kmh], ['NUM_G_EM', g], ['NUM_DIF_EM', d], ['NUM_VAO', vao],
    ['FORCA_FORA', ladosIguais ? foraE / 100 : NaN], ['FORCA_VAO', ladosIguais ? vaoE : NaN], ['FORCA_LETRA', letra], ['FORCA_G_EM', gEm], ['FORCA_G_MARGEM_EM', gMg]];
})();
const constPlay = (src) => cpW.map(([k]) => [k, numDe(src, new RegExp('\\b' + k + ' = ([\\d.]+)'))]);
const cpBate = (src) => cpW.every(([, v]) => v > 0) && constPlay(src).every(([, v], j) => Math.abs(v - cpW[j][1]) < 1e-9);
t('play: o fim que segura, o anel do carro e as larguras dos números = os da web (' + cpW.map(([k, v]) => k + ' ' + v).join(', ') + ')',
  cpBate(TELA), [cpW, constPlay(TELA)]);
t('controle: o anel mais largo que o da web reprova', !cpBate(TELA.replace('CARRO_LARG = 1.06', 'CARRO_LARG = 1.2')));
t('controle: o relógio mais estreito que o da web reprova', !cpBate(TELA.replace('NUM_RELOGIO_EM = 3.4', 'NUM_RELOGIO_EM = 2.4')));
// o botão PLAY dourado (commit 875074ea2: «Não encontrei o play aqui na tela» — saía cinza): texto escuro sobre o degradê ouro claro → ouro
const ouroWeb = (PLAY_WEB.match(/\.frx-trechos button\[data-cp-play\]\{[^}]*color:(#[0-9A-Fa-f]{6});background:linear-gradient\(180deg,(#[0-9A-Fa-f]{6}),"/) || []).slice(1).map(hex);
const botaoPlaySw = (src) => bloco(src, 'struct BotaoPlay: View {') || '';   // a peça (11/11 ~23h: a Frenagem a usa)
const ouroSw = (src) => { const b = botaoPlaySw(src); const tx = (b.match(/\.foregroundColor\(toca \? CI\.ouroClaro : rgb\(([^)]*)\)\)/) || [])[1];
  const dg = (b.match(/LinearGradient\(colors: \[CI\.(\w+), CI\.(\w+)\], startPoint: \.top, endPoint: \.bottom\)/) || []).slice(1);
  return [tx ? rgbSw(tx) : null, dg[0] ? SW_COR[dg[0]] : null, dg[1] === 'ouro' && /Capsule\(\)\.stroke\(CI\.ouro/.test(b)]; };
t('botão PLAY: pílula dourada cheia com o texto escuro e o degradê da web (' + ouroWeb.join(' sobre ') + '), contorno em ouro', ouroWeb.length === 2 && igualJ(ouroSw(TELA), [ouroWeb[0], ouroWeb[1], true]), [ouroWeb, ouroSw(TELA)]);
t('controle: o botão cinza da 1ª versão (texto claro, sem o degradê) reprova',
  !igualJ(ouroSw(TELA.replace('.foregroundColor(toca ? CI.ouroClaro : rgb(0x14, 0x11, 0x0A))', '.foregroundColor(toca ? CI.ouroClaro : CI.t2)')), [ouroWeb[0], ouroWeb[1], true]));

// ════════════════════════════════════════════════════════════════════════════════════════════════════════════════════
// 3. TEXTOS VISÍVEIS — a tela web desenhada de verdade × os textos do app
// ════════════════════════════════════════════════════════════════════════════════════════════════════════════════════
// largura de cada coluna no app — TROCA DE QUADROS (11/11 ~23h): o Ponto ideal tem 2 colunas (ESQUERDA: ONDE FREOU | CURVA
// RÁPIDA em cima e os 2 gráficos de ponto embaixo · DIREITA: ONDE O TEMPO VAZA, grid da web minmax(0,1fr) minmax(360px,.4fr)) e a
// Frenagem 3 (FORMATO DA FREADA | ROLAGEM | cartão + PASSAGENS; o gráfico do trecho saiu em 12/11). Lidas do Swift; a direita do Ponto ideal = a conta
// do grid da web (lida do ESTILO_TROCA) na largura do app (1309)
const gradeP = bloco(TELA, '    private func grade(') || '';
const largP = [...gradeP.matchAll(/\.frame\(width: (\d+) \* k, height: ALTURA_GRADE \* k\)/g)].map((m) => +m[1]);
const colF = Object.fromEntries([...FREN.matchAll(/\b(COL_FREADA|COL_MEIO|COL_DIR): CGFloat = (\d+)/g)].map((m) => [m[1], +m[2]]));
const larg = [colF.COL_FREADA, colF.COL_MEIO, colF.COL_DIR];
const gridPi = (WEB.match(/\.cif-pi\{grid-template-columns:minmax\(0,1fr\) minmax\((\d+)px,([\d.]+)fr\)/) || []).slice(1).map(Number);
const dirPi = gridPi.length === 2 ? Math.max(gridPi[0], (1309 - 12) * gridPi[1] / (1 + gridPi[1])) : NaN;
t('app: Ponto ideal em 2 colunas (' + largP.join(' | ') + ', a direita = a do grid da web ' + Math.floor(dirPi) + ') e Frenagem em 3 (' + larg.join(' | ') + '), as duas de ponta a ponta (1309)',
  largP.length === 2 && largP[0] + 12 + largP[1] === 1309 && largP[1] === Math.floor(dirPi) && larg.every((x) => x > 0) && larg[0] + larg[1] + larg[2] + 24 === 1309, [largP, larg, dirPi]);
// 12/11 00h40 (Flávio, capturas do gráfico velocidade × metros + força G: «este quadro não precisa»): o gráfico do trecho SAIU
// da coluna do meio da Frenagem — web e app; a rolagem ocupa a coluna inteira (o desenho fica no código, sem chamada na tela)
const semGrafico = (mock, fren) => { const gFr = bloco(fren, '    private func grade(') || '', e = [];
  const htmlFr = (() => { const i = mock.indexOf('function htmlFrenagem('), j = i < 0 ? -1 : mock.indexOf('\n    function ', i + 10); return i < 0 ? '' : mock.slice(i, j); })();
  if (!htmlFr) e.push('não achei htmlFrenagem na web');
  if (/frGrafico\(/.test(htmlFr)) e.push('a web ainda desenha o gráfico na Frenagem');
  if (!htmlFr.includes("'<div class=\"frx-c2\">' + (pecas.rolagem || '') + '</div>'")) e.push('a coluna do meio da web não é só a rolagem');
  if (!/\.frx-c2\{grid-template-rows:minmax\(0,1fr\);\}/.test(mock)) e.push('a rolagem da web não ocupa a coluna inteira');
  if (!gFr) e.push('não achei grade() da Frenagem no app');
  if (/GraficoTrecho\(/.test(gFr)) e.push('o app ainda desenha o gráfico na Frenagem');
  if (!/PainelRolagem\(RL: C\.rolagem, iSel: t\.i, k: k[^)]*\)\.frame\(maxHeight: \.infinity\)/.test(gFr)) e.push('a rolagem do app não ocupa a coluna');
  return e; };
// 12/11 ~01h (Flávio): «bota o formato da freada com 60% do espaço e rolagem onde focar com 40% do espaço que os dois estão
// ocupando hoje» — web 3fr | 2fr (lido do CSS) e app COL_FREADA : COL_MEIO = 60 : 40 (tolerância de 1 ponto, arredondamento)
const divisao = (mock, cols) => { const m = mock.match(/\.frx-grade3\{[^}]*grid-template-columns:minmax\(0,(\d+)fr\) minmax\(0,(\d+)fr\) 320px/), e = [];
  if (!m || +m[1] * 2 !== +m[2] * 3) e.push('web: a grade da Frenagem não é 60% | 40% (' + (m ? m[1] + 'fr | ' + m[2] + 'fr' : 'não achei') + ')');
  const tot = cols[0] + cols[1]; if (!(Math.abs(cols[0] - tot * 0.6) <= 1 && Math.abs(cols[1] - tot * 0.4) <= 1)) e.push('app: ' + cols[0] + ' | ' + cols[1] + ' não é 60% | 40% de ' + tot);
  return e; };
t('Frenagem: formato da freada 60% e rolagem 40% do espaço dos dois (web ' + ((MOCK.match(/\.frx-grade3\{[^}]*grid-template-columns:([^;]*);/) || [])[1]) + ' · app ' + larg.slice(0, 2).join(' | ') + ')',
  divisao(MOCK, larg).length === 0, divisao(MOCK, larg));
t('controle: a divisão antiga (web 580px | 1fr, app 485 | 500) reprova', divisao(MOCK.replace('minmax(0,3fr) minmax(0,2fr) 320px', 'minmax(0,1fr) minmax(0,1fr) 320px'), [485, 500]).length === 2);
// 12/11 ~01h30 (Flávio): «aumente o espaço vertical do voltas da 2 em 35% [...] reduzindo no rolagem o equivalente» — na Frenagem
// a linha/barra das voltas da curva marcada = --rv-l/--rv-b da web (CSS .frx-c2 .cif), o app passa os MESMOS números à rolagem;
// a peça da web usa as variáveis (padrão 13/10 = a página Curva inteira não muda) e o app desenha com o que recebe
const voltasMaiores = (mock, web, fren, tela) => { const e = [], m = mock.match(/\.frx-c2 \.cif\{--rv-l:([\d.]+)px;--rv-b:([\d.]+)px;\}/);
  const a = fren.match(/PainelRolagem\(RL: C\.rolagem, iSel: t\.i, k: k, voltasLinha: ([\d.]+), voltasBarra: ([\d.]+)[,)]/);
  if (!m) e.push('web: a Frenagem não define --rv-l/--rv-b'); if (!a) e.push('app: a Frenagem não passa voltasLinha/voltasBarra');
  if (m && a && (m[1] !== a[1] || m[2] !== a[2])) e.push('web ' + m[1] + '/' + m[2] + ' × app ' + a[1] + '/' + a[2]);
  if (m && (+m[1] <= 13 || +m[2] <= 10)) e.push('as voltas não cresceram (' + m[1] + '/' + m[2] + ')');
  if (!/repeat\(' \+ linhas\.length \+ ',var\(--rv-l,13px\)\)/.test(web) || !/\.cif-rv-b\{display:flex;align-items:center;height:var\(--rv-b,10px\)\}/.test(web)) e.push('a peça da web não usa as variáveis com o padrão 13/10');
  if (!/\.frame\(height: barra \* k\)/.test(tela) || !/\.frame\(height: linha \* k\)/.test(tela)) e.push('o app não desenha com a linha/barra recebidas');
  return e; };
t('Rolagem da Frenagem: voltas da curva marcada maiores, os mesmos números na web e no app (linha/barra)', voltasMaiores(MOCK, WEB, FREN, TELA).length === 0, voltasMaiores(MOCK, WEB, FREN, TELA));
t('controle: o app com outro número que a web reprova', voltasMaiores(MOCK, WEB, FREN.replace('voltasLinha: 33.5', 'voltasLinha: 20'), TELA).length > 0);
t('Frenagem sem o gráfico do trecho (web e app): a coluna do meio é só a rolagem', semGrafico(MOCK, FREN).length === 0, semGrafico(MOCK, FREN));
t('controle: o gráfico de volta na web reprova', semGrafico(MOCK.replace("'<div class=\"frx-c2\">' + (pecas.rolagem", "'<div class=\"frx-c2\">' + frGrafico(t, F, sel) + (pecas.rolagem"), FREN).length > 0);
t('controle: o gráfico de volta no app reprova', semGrafico(MOCK, FREN.replace('                if let C = curvaEf, C.ok {\n                    PainelRolagem(', '                GraficoTrecho(t: t, sel: sel, W: COL_MEIO, H: 285)\n                if let C = curvaEf, C.ok {\n                    PainelRolagem(')).length > 0);
const colunaDe = (dataCi) => (dataCi === 'freada' ? larg[0] : dataCi === 'rolagem' ? larg[1] : dataCi === 'pisada-tab' ? larg[2]
  : dataCi === 'pisada-a' || dataCi === 'pisada-b' ? (largP[0] - 12) / 2 : dataCi === 'pontos' || dataCi === 'pisada-vazia' ? largP[0]
  : dataCi === 'vaza' ? largP[1] : null);
// o CSS da caixa (vem junto do HTML): padding das caixas e as regras que escondem
function lerCss(css) {
  const regras = []; let i = 0;
  const pegar = (txt, cond) => { for (const m of txt.matchAll(/([^{}]+)\{([^{}]*)\}/g)) regras.push({ sels: m[1].trim(), decl: m[2], max: cond }); };
  while (i < css.length) {
    const at = css.indexOf('@container', i);
    if (at < 0) { pegar(css.slice(i), null); break; }
    pegar(css.slice(i, at), null);
    const abre = css.indexOf('{', at), max = +((css.slice(at, abre).match(/max-width:\s*(\d+)px/) || [])[1] || NaN);
    let prof = 1, j = abre + 1; while (j < css.length && prof) { if (css[j] === '{') prof++; else if (css[j] === '}') prof--; j++; }
    pegar(css.slice(abre + 1, j - 1), max); i = j;
  }
  return regras;
}
const VAZIOS = new Set(['br', 'img', 'input', 'hr', 'meta', 'link', 'wbr']);
// seletor simples: compostos (tag, .classe, [attr='v']) com descendência ou «>»; pseudo-classe = não entendo (null)
function lerSeletor(s) {
  const partes = s.trim().replace(/\s*>\s*/g, ' > ').split(/\s+/), comp = [];
  let filho = false;
  for (const p of partes) {
    if (p === '>') { filho = true; continue; }
    if (/:/.test(p)) return null;
    const tag = (p.match(/^[a-z]+/) || [])[0] || null, cls = [...p.matchAll(/\.([\w-]+)/g)].map((m) => m[1]);
    const at = [...p.matchAll(/\[([\w-]+)='([^']*)'\]/g)].map((m) => [m[1], m[2]]);
    comp.push({ tag, cls, at, filho }); filho = false;
  }
  return comp;
}
const casa = (c, el) => (!c.tag || c.tag === el.tag) && c.cls.every((k) => el.cls.has(k)) && c.at.every(([k, v]) => el.attrs[k] === v);
function bateSel(comp, pilha, idx) { // pilha[idx] é o elemento; os ancestrais estão antes
  let k = comp.length - 1; if (!casa(comp[k], pilha[idx])) return false;
  const anda = (k, idx) => { if (k < 0) return true; const filho = comp[k + 1].filho;
    for (let a = idx - 1; a >= 0; a--) { if (casa(comp[k], pilha[a]) && anda(k - 1, a)) return true; if (filho) return false; } return false; };
  return anda(k - 1, idx);
}
function textosDaTela(html) {
  const css = (html.match(/<style data-ci="estilo">([\s\S]*?)<\/style>/) || ['', ''])[1];
  const regras = lerCss(css), erros = [];
  const esconde = [];
  for (const r of regras) {
    if (!/display:\s*none/.test(r.decl)) continue;
    for (const s of r.sels.split(',')) {
      const comp = lerSeletor(s);
      if (!comp) { if (!/\bbr$/.test(s.trim())) erros.push(s.trim()); continue; }
      if (comp.length && comp[comp.length - 1].tag && VAZIOS.has(comp[comp.length - 1].tag)) continue;
      esconde.push({ comp, max: r.max });
    }
  }
  const pad = regras.filter((r) => /^\.cif(\.cif-[bp])?$/.test(r.sels) && /(^|;)padding:/.test(r.decl))
    .map((r) => ({ cls: r.sels.split('.').filter(Boolean), lado: (() => { const v = r.decl.match(/(?:^|;)padding:([^;]*)/)[1].trim().split(/\s+/).map(parseFloat); return v.length > 1 ? v[1] : v[0]; })() }));
  const pilha = [], visiveis = [], escondidos = [];
  const largDe = (idx) => { // a caixa .cif mais próxima ACIMA do elemento: largura do conteúdo dela
    for (let a = idx - 1; a >= 0; a--) if (pilha[a].cls.has('cif')) {
      const w = colunaDe(pilha[a].attrs['data-ci'] || ''); if (w == null) { erros.push('caixa sem coluna conhecida: data-ci=' + pilha[a].attrs['data-ci']); return null; }
      let lado = 0; for (const p of pad) if (p.cls.every((c) => pilha[a].cls.has(c))) lado = p.lado; return w - 2 * lado; }
    return null;
  };
  const oculto = () => pilha.some((el, idx) => esconde.some((h) => { if (!bateSel(h.comp, pilha, idx)) return false; if (h.max == null) return true; const w = largDe(idx); return w != null && w <= h.max; }));
  const limpo = html.replace(/<style[\s\S]*?<\/style>/g, '');
  for (const m of limpo.matchAll(/<(\/?)([a-zA-Z][\w-]*)((?:[^>"']|"[^"]*"|'[^']*')*?)(\/?)>|([^<]+)/g)) {
    if (m[5] != null) { const txt = m[5].replace(/&nbsp;/g, ' ').replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').trim();
      if (txt) (oculto() ? escondidos : visiveis).push(txt); continue; }
    const tag = m[2].toLowerCase();
    if (m[1]) { const k = pilha.map((e) => e.tag).lastIndexOf(tag); if (k >= 0) pilha.length = k; continue; }
    if (m[4] || VAZIOS.has(tag)) continue;
    const attrs = Object.fromEntries([...m[3].matchAll(/([\w-]+)="([^"]*)"/g)].map((x) => [x[1], x[2]]));
    pilha.push({ tag, cls: new Set((attrs.class || '').split(/\s+/).filter(Boolean)), attrs });
  }
  return { visiveis, escondidos, erros, nEsconde: esconde.length };
}
// a tela desenhada em todas as curvas × 3 modos, e as telas vazias
const telas = [];
// (troca de quadros 11/11 ~23h: as 2 abas — htmlPontoIdealGrade + as 3 peças de htmlFrenagemPecas — numa página por curva × modo)
const telaDe = (CC, i, ctx) => { const pc = htmlFrenagemPecas(CC, i, ctx); return htmlPontoIdealGrade(CC, i, ctx) + '<div class="frx-grade3">' + pc.freada + pc.rolagem + pc.passagens + '</div>'; };
for (let i = 0; i < C.trechos.length; i++) for (const modo of MODOS) telas.push(telaDe(C, i, { ponto: P, modo }));
telas.push(telaDe(null, 0, {}), telaDe({ ok: false, motivo: 'x' }, 0, {}), telaDe({ ...C, rolagem: null }, 0, { ponto: P }));
// 11/11: a vista TEMPO da caixa do formato da freada (o botão Tempo), em todas as curvas — e uma curva sem a linha do tempo
const nForma = telas.length;
vistaDaFreada('tempo');
for (let i = 0; i < C.trechos.length; i++) telas.push(telaDe(C, i, { ponto: P, modo: MODO_PADRAO }));
const semTempo = { ...C, trechos: C.trechos.map((tr) => (tr.freada ? { ...tr, freada: { ...tr.freada, passagens: tr.freada.passagens.map((p) => ({ ...p, tempo: null })) } } : tr)) };
telas.push(telaDe(semTempo, 0, { ponto: P, modo: MODO_PADRAO }));
vistaDaFreada('forma');
const lidas = telas.map(textosDaTela);
const errosCss = [...new Set(lidas.flatMap((l) => l.erros))];
t('régua do CSS: entendeu toda regra que esconde texto (' + lidas[0].nEsconde + ' seletores) e toda caixa tem coluna', errosCss.length === 0 && lidas[0].nEsconde > 0, errosCss);
// palavras: só letras, 3 ou mais; as que vêm do pacote (nomes das curvas, leituras do cérebro) não contam
const palavras = (s) => (s.normalize('NFC').toLowerCase().match(/\p{L}{3,}/gu) || []);
const doPacote = new Set();
const juntar = (o) => { if (typeof o === 'string') palavras(o).forEach((w) => doPacote.add(w)); else if (o && typeof o === 'object') Object.values(o).forEach(juntar); };
juntar(C); juntar(P);
const literaisSw = (src) => src.split('\n').filter((l) => !/^\s*\/\//.test(l)).map((l) => l.replace(/\s\/\/\s.*$/, '')).join('\n').match(/"((?:[^"\\\n]|\\.)*)"/g) || [];
const palavrasDoApp = (src) => new Set(literaisSw(src).flatMap(palavras));
const visiveis = [...new Set(lidas.flatMap((l) => l.visiveis))], escondidos = [...new Set(lidas.flatMap((l) => l.escondidos))];
const faltando = (vis, app) => { const f = new Map(); for (const txt of vis) for (const w of palavras(txt)) if (!doPacote.has(w) && !app.has(w) && !f.has(w)) f.set(w, txt); return [...f]; };
const APP = palavrasDoApp(TELA + '\n' + FREN), faltam = faltando(visiveis, APP);
t('textos visíveis na TV: toda palavra da tela web existe num texto do app (' + visiveis.length + ' textos; ' + escondidos.length + ' escondidos pelo CSS na TV ficam de fora)',
  visiveis.length > 20 && faltam.length === 0, faltam.slice(0, 12));
// controles: palavra visível tirada do app reprova; texto novo visível na web reprova; texto novo escondido (.cif-x4) não conta
const umaVisivel = visiveis.flatMap(palavras).find((w) => !doPacote.has(w) && APP.has(w) && w.length > 5);
t('controle: tirar do app uma palavra visível («' + umaVisivel + '») reprova', !!umaVisivel && faltando(visiveis, new Set([...APP].filter((w) => w !== umaVisivel))).length > 0);
// 11/11: com a curva marcada o quadro ganha a classe com-voltas (as voltas dela embaixo do ranking) — a régua acha os dois
const plantar = (html, cls) => html.replace(/<div class="cif cif-b( com-voltas)?" data-ci="rolagem"/, (m) => m + '><span class="' + cls + '">palavraplantada</span');
const plantado = (cls) => textosDaTela(plantar(telas[0], cls));
// 12/11: o controle do escondido planta na caixa estreita «Onde o tempo vaza» (coluna direita do Ponto ideal); desde a divisão
// 60/40 da Frenagem (12/11 ~01h) a rolagem também ficou estreita (COL_MEIO − borda ≤ 430 px do @container) e esconde o .cif-x4
const plantarVaza = (html, cls) => html.replace('<div class="cif cif-b" data-ci="vaza"', (m) => m + '><span class="' + cls + '">palavraplantada</span');
const plantadoVaza = (cls) => textosDaTela(plantarVaza(telas[0], cls));
t('controle: texto novo VISÍVEL na rolagem da web reprova', faltando(plantado('cif-rol-nova').visiveis, APP).some(([w]) => w === 'palavraplantada'));
t('controle: texto novo dentro de .cif-x4 (escondido na TV pela largura da caixa) não é cobrado',
  plantadoVaza('cif-x4').escondidos.includes('palavraplantada') && !plantadoVaza('cif-x4').visiveis.includes('palavraplantada'));
t('controle: texto dentro de .cif-x4 na rolagem (40% da Frenagem, estreita) também fica escondido, não é cobrado',
  plantado('cif-x4').escondidos.includes('palavraplantada') && !plantado('cif-x4').visiveis.includes('palavraplantada'));
// a vista TEMPO entrou na conta: tem palavras visíveis que a vista FORMA não mostra (os marcos, as guias) e a linha do tempo
// da vista Forma é escondida pelo CSS (não é cobrada duas vezes)
// (11/11 12h3x, triagem: as palavras da linha do tempo — toque, pisou, tirou… — também aparecem VISÍVEIS no rodapé da vista
// Forma, então «só na Tempo» sobra 1 palavra; a conta certa é «visível na Tempo e escondida pelo CSS na Forma» = a linha do tempo)
const visForma = new Set(lidas.slice(0, nForma).flatMap((l) => l.visiveis).flatMap(palavras));
const escForma = new Set(lidas.slice(0, nForma).flatMap((l) => l.escondidos).flatMap(palavras));
const visTempo = [...new Set(lidas.slice(nForma).flatMap((l) => l.visiveis).flatMap(palavras))].filter((w) => !doPacote.has(w));
const daLinhaDoTempo = visTempo.filter((w) => escForma.has(w)), soTempo = visTempo.filter((w) => !visForma.has(w));
t('vista TEMPO: a régua lê a linha do tempo (' + daLinhaDoTempo.length + ' palavras visíveis só quando o botão Tempo está aceso: ' + daLinhaDoTempo.join(', ') + ') e o app tem todas, inclusive as que só ela mostra (' + soTempo.join(', ') + ')',
  ['tirou', 'toque', 'pisou', 'soltou'].every((w) => daLinhaDoTempo.includes(w)) && [...daLinhaDoTempo, ...soTempo].every((w) => APP.has(w)),
  [...daLinhaDoTempo, ...soTempo].filter((w) => !APP.has(w)));
t('controle: tirar do app uma palavra da linha do tempo («tirou») reprova', [...daLinhaDoTempo, ...soTempo].some((w) => !new Set([...APP].filter((x) => x !== 'tirou')).has(w)));
const plantarTempo = (html) => html.replace('<div class="cif-tp-q">', '<div class="cif-tp-q"><span>palavratempo</span>');
t('controle: texto novo na linha do tempo é cobrado na vista Tempo e escondido na vista Forma',
  textosDaTela(plantarTempo(telas[nForma])).visiveis.includes('palavratempo') && textosDaTela(plantarTempo(telas[0])).escondidos.includes('palavratempo'));

// ── o PLAY desenhado de verdade (6f0325b87): o módulo da web rodando com um DOM de mentira (só o que o quadro() usa): o botão,
//    os anéis dos carros na área do tubo e os números do instante na barra (relógio · MELHOR km/h G · FEITA km/h G · diferença
//    no mesmo metro) — de cada curva que toca, do começo ao fim. O palco de mentira só sabe dizer a janela e entregar a área
//    do tubo: se o play da web tentar mexer na imagem, o quadro quebra aqui (erro) ──
function textosDoPlay() {
  const corpo = PLAY_WEB.replace(/^import [^\n]*\n/m, '').replace(/^export default [^\n]*$/m, '').replace(/^export /gm, '');
  const htmls = [];
  const novo = (tag) => { const a = {}; const el = { tag, className: '', style: { cssText: '' }, innerHTML: '', setAttribute: (k, v) => { a[k] = v; }, getAttribute: (k) => a[k] ?? null,
    remove() { for (const pai of [area, barra]) { const k = pai.filhos.indexOf(el); if (k >= 0) pai.filhos.splice(k, 1); } } }; return el; };
  const filhoCom = (pai, k, v) => pai.filhos.find((el) => el.getAttribute(k) === v) || null;
  // a área do tubo guarda os anéis (data-cp-carro) e, desde a75766e3b, a força ao lado de cada um (data-cp-forca)
  const sel = (q) => q.split(',').map((x) => x.trim().match(/^:scope > \[data-cp-(carro|forca)="(\w+)"\]$/)).filter(Boolean);
  const area = { filhos: [], appendChild(el) { this.filhos.push(el); },
    querySelector: (q) => { const [m] = sel(q); return m ? filhoCom(area, 'data-cp-' + m[1], m[2]) : null; },
    querySelectorAll: (q) => area.filhos.filter((el) => sel(q).some((m) => el.getAttribute('data-cp-' + m[1]) === m[2])) };
  const barra = { filhos: [], appendChild(el) { this.filhos.push(el); }, querySelector: (q) => (q === ':scope > [data-cp="numeros"]' ? filhoCom(barra, 'data-cp', 'numeros') : null) };
  let attrs = {}, janela = '';
  const palco = { getAttribute: (k) => (k === 'data-ci-janela' ? janela : null), querySelector: (q) => (q === '.cif-trilho .cif-area' ? area : null) };
  const lista = { add() {}, remove() {}, toggle() {} };
  const box = { classList: lista, getAttribute: (k) => attrs[k] ?? null, querySelector: (q) => (q === '[data-ci="ci-barra"]' ? palco : null) };
  const botao = { classList: lista, setAttribute() {}, parentElement: barra };
  const doc = { querySelector: (q) => (q === '[data-ci="freada"]' ? box : q === '[data-cp-play]' ? botao : null), createElement: (tag) => novo(tag),
    querySelectorAll: () => [...area.filhos.filter((el) => el.getAttribute('data-cp-carro') || el.getAttribute('data-cp-forca')), ...barra.filhos.filter((el) => el.getAttribute('data-cp') === 'numeros')] };
  let M;
  try { M = new Function('playDoTrecho', 'ondeNoSegundo', 'segundoNoMetroDa', 'document', corpo + '\nreturn { botaoPlay, alternarPlay, playAtivo, quadro };')(playDoTrecho, ondeNoSegundo, segundoNoMetroDa, doc); }
  catch (e) { return { erro: String(e), textos: [], tocou: 0, aneis: 0, forcas: 0 }; }
  let tocou = 0, aneis = 0, forcas = 0;
  try {
    for (let i = 0; i < C.trechos.length; i++) {
      const X = PLAY[i], R = W ? W.papeis(C.trechos[i], null) : null;
      if (!X.ok || !R || !R.melhor) continue;
      attrs = { 'data-ci-melhor': String(R.melhor.volta), 'data-ci-feita-volta': R.feita ? String(R.feita.volta) : '', 'data-ci-vendo': 'forma' };
      janela = (htmlCurvaInteira(C, i, { ponto: P, modo: MODO_PADRAO }).match(/data-ci-janela="([^"]+)"/) || ['', ''])[1];
      htmls.push(M.botaoPlay(pagina, C, i).replace(/<style[\s\S]*?<\/style>/g, ''));
      M.quadro(0);
      if (M.playAtivo()) M.alternarPlay(0);
      M.alternarPlay(0);
      const fim = Math.max(...X.passagens.filter((p) => p.volta === R.melhor.volta || (R.feita && p.volta === R.feita.volta)).map((p) => p.duracaoS));
      for (const f of [0.02, 0.1, 0.25, 0.5, 0.75, 0.999, 1]) {
        M.quadro(fim * f * 1000);
        const nu = filhoCom(barra, 'data-cp', 'numeros');
        if (nu) { tocou++; htmls.push(nu.innerHTML); }
        aneis += area.filhos.filter((el) => el.getAttribute('data-cp-carro') && !/display:none/.test(el.style.cssText)).length;
        for (const el of area.filhos) if (el.getAttribute('data-cp-forca') && !/display:none/.test(el.style.cssText)) { forcas++; htmls.push(el.innerHTML); }
      }
      M.alternarPlay(fim * 1000 + 10); M.quadro(fim * 1000 + 20);   // PAUSE e sai da curva: a próxima começa do zero
      attrs = {}; M.quadro(fim * 1000 + 30);
    }
  } catch (e) { return { erro: String(e), textos: [], tocou, aneis, forcas }; }
  const textos = [...new Set(htmls.map((h) => h.replace(/<[^>]*>/g, ' ').replace(/&amp;/g, '&').replace(/\s+/g, ' ').trim()).filter(Boolean))];
  return { textos, tocou, aneis, forcas };
}
const TP = textosDoPlay();
const palavrasPlay = [...new Set(TP.textos.flatMap(palavras))].filter((w) => !doPacote.has(w));
const faltamPlay = faltando(TP.textos, APP);
t('PLAY: a web desenhada de verdade (' + TP.tocou + ' quadros com números, ' + TP.aneis + ' anéis e ' + TP.forcas + ' forças no tubo; palavras: ' + palavrasPlay.join(', ') + ') e toda palavra existe num texto do app',
  !TP.erro && TP.tocou >= 6 && TP.aneis > 0 && TP.forcas > 0 && ['play', 'pause', 'melhor', 'feita', 'atrás'].every((w) => palavrasPlay.includes(w)) && faltamPlay.length === 0,
  TP.erro || faltamPlay.slice(0, 12));
const umaDoPlay = palavrasPlay.find((w) => APP.has(w) && w.length > 4 && !visiveis.flatMap(palavras).includes(w));
t('controle: tirar do app uma palavra do PLAY («' + umaDoPlay + '») reprova', !!umaDoPlay && faltando(TP.textos, new Set([...APP].filter((w) => w !== umaDoPlay))).length > 0);

// ════════════════════════════════════════════════════════════════════════════════════════════════════════════════════
// 4. Sem as camadas antigas; a visão recebe a Curva inteira
// ════════════════════════════════════════════════════════════════════════════════════════════════════════════════════
const codigo = (src) => src.split('\n').filter((l) => !/^\s*\/\//.test(l)).map((l) => l.replace(/\s\/\/\s.*$/, '')).join('\n');
const antigas = (src) => { const c = codigo(src), e = [];
  if (/CamadasPonto/.test(c)) e.push('CamadasPonto');
  if (literaisSw(src).some((l) => /calor/i.test(l))) e.push('texto «Calor»');
  if (literaisSw(src).some((l) => l === '"Ideal teórico"')) e.push('botão «Ideal teórico»');
  // «pista» fora dos textos («sem carro na pista»): só a declaração que a TelaVisoes preenche; usar = desenhar o mapa
  if ((c.replace(/"(?:[^"\\\n]|\\.)*"/g, '""').match(/\bpista\b/g) || []).length > 1) e.push('a tela usa a pista (mapa)');
  return e; };
t('app: sem as camadas antigas (Calor, Ideal teórico como botão) e sem o mapa da pista', antigas(TELA).length === 0, antigas(TELA));
t('controle: a camada «Calor» de volta reprova', antigas(TELA + '\nlet x = "Calor"').length > 0);
t('controle: a tela desenhando com a pista (mapa) reprova', antigas(TELA + '\nlet mapa = pista?.pontos').length > 0);
const passaCurva = (src) => /TelaPontoIdeal\(ponto: modelo\.ponto, curva: modelo\.curva\b/.test(src);
t('TelaVisoes: a visão Ponto ideal recebe a Curva inteira do cérebro (curva: modelo.curva)', passaCurva(VISOES));
t('controle: sem passar a curva reprova', !passaCurva(VISOES.replace('TelaPontoIdeal(ponto: modelo.ponto, curva: modelo.curva', 'TelaPontoIdeal(ponto: modelo.ponto, curva: nil')));

// ════════════════════════════════════════════════════════════════════════════════════════════════════════════════════
// 5. O canto do selo ligado de ponta a ponta (11/11): a TelaRaiz MEDE o selo e passa às visões; o Ponto ideal cede o canto
//    no topo e o texto do dia gravado cabe (1 linha → 2 linhas → 2 encolhendo). A conta da reserva é provada compilada (1.).
// ════════════════════════════════════════════════════════════════════════════════════════════════════════════════════
const ligaSelo = (vis, tela, fren = FREN) => { const cv = codigo(vis), ct = codigo(tela), cf = codigo(fren), e = [];
  if (!/BotaoDoSelo\(modelo: modelo\)\s*\.background\(GeometryReader \{[^}]*LarguraDoSelo/.test(cv)) e.push('TelaRaiz não mede o selo');
  if (!/\.onPreferenceChange\(LarguraDoSelo\.self\)\s*\{[^}]*cantoDoSelo = /.test(cv)) e.push('TelaRaiz não guarda a medida');
  if (!/\.environment\(\\\.cantoDoSelo, cantoDoSelo\)/.test(cv)) e.push('as visões não recebem o canto');
  if (!/@Environment\(\\\.cantoDoSelo\)/.test(ct)) e.push('o Ponto ideal não lê o canto');
  if (!/reservaDoSelo\(tela: g\.size\.width, desenho: TelaPontoIdeal\.largura \* k, canto: cantoDoSelo/.test(ct)) e.push('a reserva não usa o canto medido');
  // 12/11: a tela «lendo» também tem esse bloco — a régua olha só o topo() (achar em qualquer lugar deixava o topo passar sem a reserva)
  if (!/\}\s*\.padding\(\.trailing, reserva\)\s*\.frame\(height: 27 \* k\)/.test(codigo(metodo(tela, '    private func topo(') || ''))) e.push('o topo não cede a reserva');
  // TROCA DE QUADROS (11/11 ~23h): o PLAY foi para o topo da Frenagem — ela também lê o canto e o topo dela cede a reserva
  if (!/@Environment\(\\\.cantoDoSelo\)/.test(cf) || !/reservaDoSelo\(tela: g\.size\.width, desenho: TelaFrenagem\.largura \* k, canto: cantoDoSelo/.test(cf)
    || !/\}\s*\.padding\(\.trailing, reserva\)\s*\.frame\(height: 30 \* k\)/.test(cf)) e.push('o topo da Frenagem (com o PLAY) não cede o canto do selo');
  // 11/11: o texto do dia mora numa linha fina ACIMA do título, que também cede o canto do selo e encolhe antes de passar por
  // baixo dele; o topo não tem o texto do dia. Com uma data/TODAS escolhida, quem diz a origem é a linha das datas (web: o
  // selo sai do topo com escolhaPonto)
  const topo = metodo(tela, '    private func topo(') || '', linhaO = metodo(tela, '    @ViewBuilder private func linhaDeCima(') || '';
  if (!topo) e.push('não achei o topo()');
  if (/\borigem\b/.test(codigo(topo))) e.push('o texto do dia voltou para o topo');
  if (!/\.overlay\(alignment: \.topLeading\) \{ linhaDeCima\(k, reserva\) \}/.test(ct) || !/if let o = origem, escolha == nil \{[\s\S]{0,160}?Text\(o \+ " · sem carro na pista"\)/.test(linhaO)) e.push('o texto do dia não está na linha acima do título');
  if (!/\.padding\(\.trailing, reserva\)/.test(linhaO) || !/\.lineLimit\(1\)\.minimumScaleFactor\(/.test(linhaO)) e.push('a linha do dia não cede o canto do selo nem encolhe');
  return e; };
t('selo: a TelaRaiz mede o selo e passa o canto; os topos (Ponto ideal e Frenagem) cedem o canto; o texto do dia mora na linha acima do título, também cedendo o canto', ligaSelo(VISOES, TELA).length === 0, ligaSelo(VISOES, TELA));
const FIM_MODOS = '            .overlay(alignment: .leading) { Rectangle().fill(Cor.filete).frame(width: max(1, k)) }\n            Spacer(minLength: 0)\n';
t('controle: o texto do dia de volta no topo (depois dos modos) reprova', TELA.includes(FIM_MODOS) && ligaSelo(VISOES, TELA.replace(FIM_MODOS, FIM_MODOS + '            if let o = origem { Text(o) }\n')).length > 0);
t('controle: a linha do dia sem ceder o canto do selo reprova', ligaSelo(VISOES, TELA.replace('.padding(.leading, 40 * k).padding(.trailing, reserva)', '.padding(.leading, 40 * k)')).length > 0);
t('controle: o topo sem «.padding(.trailing, reserva)» reprova', ligaSelo(VISOES, TELA.split('}\n        .padding(.trailing, reserva)\n        .frame(height: 27 * k)').join('}\n        .frame(height: 27 * k)')).length > 0);
t('controle: o topo da Frenagem sem ceder o canto reprova', ligaSelo(VISOES, TELA, FREN.replace('        .padding(.trailing, reserva)\n        .frame(height: 30 * k)', '        .frame(height: 30 * k)')).length > 0);
t('controle: a TelaRaiz sem passar o canto às visões reprova', ligaSelo(VISOES.replace('.environment(\\.cantoDoSelo, cantoDoSelo)', ''), TELA).length > 0);

// ════════════════════════════════════════════════════════════════════════════════════════════════════════════════════
// 6. FORMA | TEMPO e o PLAY ligados como na web (11/11, curva-inteira-tela.js + curva-play-tela.js) — desde a TROCA DE QUADROS
//    (11/11 ~23h) na aba FRENAGEM: o PLAY no topo dela depois das curvas (htmlFrenagem da web), a FEITA do formato = a volta
//    analisada (botões V da FEITA trocam a volta da tela), e o Ponto ideal sem PLAY. A caixa e o palco seguem no TelaPontoIdeal.swift.
// ════════════════════════════════════════════════════════════════════════════════════════════════════════════════════
const structDe = (src, de) => { const i = src.indexOf(de), j = i < 0 ? -1 : src.indexOf('\n}\n', i); return i < 0 || j < 0 ? '' : src.slice(i, j + 3); };
const ligaPlay = (tela, fren = FREN) => { const ct = codigo(tela), cf = codigo(fren), topo = codigo(metodo(fren, '    private func topo(') || ''), e = [];
  const tf = codigo(structDe(fren, 'struct TelaFrenagem: View {')), tp = codigo(structDe(tela, 'struct TelaPontoIdeal: View {'));
  const webTopo = (MOCK.match(/h \+= '<\/div>' \+ \(iC >= 0 \? botaoPlay\(PGf, CIf, iC\) : botaoPlay\(null, null, 0\)\)/) || [])[0];
  const iCurvas = topo.indexOf('botaoTrecho(j'), iPlay = topo.indexOf('BotaoPlay(');
  if (!webTopo || !(iCurvas > 0 && iPlay > iCurvas)) e.push('o PLAY não vem depois das curvas no topo da Frenagem');
  if (!/if let tc = trechoCI\(t\), tc\.ok \{\s*BotaoPlay\(/.test(topo)) e.push('o PLAY aparece sem a curva escolhida ter conta');
  if (!/BotaoPlay\(toca: play\.tocando, focado: foco == \.play, k: k\) \{ alternarPlay\(\) \}\s*\.focused\(\$foco, equals: \.play\)/.test(topo)) e.push('o botão não chama alternarPlay ou não recebe o foco do controle');
  if (!/Button\(action: acao\)/.test(codigo(bloco(tela, 'struct BotaoPlay: View {') || ''))) e.push('o BotaoPlay não chama a ação');
  if (!/if !play\.tocando && vista == "tempo" \{ vista = "forma" \}/.test(tf)) e.push('PLAY na vista Tempo não volta para a Forma');
  if (!/\.onChange\(of: vista\) \{ _, nova in if nova == "tempo" \{ play\.parar\(\) \} \}/.test(tf)) e.push('trocar para Tempo não para o play');
  if (!/\.onChange\(of: chaveDoPlay\(tocaAgora\)\) \{ _, _ in play\.parar\(\) \}/.test(tf)) e.push('trocar de curva/feita não para o play');
  // a FEITA = a volta analisada (htmlFrenagemPecas da web com ctx.feita = sel): o play, o formato e os botões V da FEITA
  if (!/return tocandoDa\(C, tc, feita: e\.sel\)/.test(tf) || !/papeis\(\$0, sel\)/.test(tf) || !/AnyView\(Button \{ voltaSel = volta \}/.test(tf)) e.push('a FEITA do formato não é a volta analisada');
  // o laço (6f0325b87): o quadro sai do segundoDoPlay (fim + 0,8 s → recomeça); nada de voltar à tela inteira sozinho
  if (!/s = segundoDoPlay\(bruto, fimS: fimS\)/.test(ct) || /fimDoPlay|playGeracao/.test(ct + cf)) e.push('o play não anda em laço até o PAUSE');
  if (!/if vista == "tempo" \{\s*PalcoTempo\(R: R, k: k\)/.test(ct)) e.push('a vista Tempo não troca o palco');
  // a IMAGEM NÃO MUDA (Flávio 11/11: «mantenha exatamente a mesma imagem»): o palco da forma é o mesmo de parado e o play só
  // entra nele para pôr os anéis dos carros
  const palco = codigo(bloco(tela, 'private struct PalcoFreada: View {') || '');
  if (!/PalcoFreada\(R: R, k: k, play: Q\)/.test(ct)) e.push('o play não anda sobre o palco da forma');
  if (/struct PalcoPlay\b/.test(ct + cf)) e.push('voltou um palco próprio do play');
  const usos = (palco.replace(/"(?:[^"\\\n]|\\.)*"/g, '""').match(/\bplay\b/g) || []).length;
  if (!palco || usos !== 2 || !/if let Q = play \{\s*carro\("melhor", Q\.aM, CI\.verde, Y,[^\n]*\n\s*if let aF = Q\.aF \{ carro\("feita", aF, CI\.laranja, Y,/.test(palco))
    e.push('o play mexe na imagem do palco (usa `play` ' + usos + ' vezes no PalcoFreada; o certo é só para os anéis)');
  if (/\bctx[CM]\b|\bcorte\(/.test(palco)) e.push('o sólido recortado no play (o desenho do 1955828c9)');
  // os números do instante fora da imagem, na linha de cima da Frenagem: relógio · MELHOR · FEITA · diferença, na ordem da web
  const linhaC = codigo(metodo(fren, '    @ViewBuilder private func linhaDeCima(') || ''), num = codigo(bloco(tela, 'struct NumerosDoPlay: View {') || '');
  if (!/if play\.ativo, let T = tocaAgora \{/.test(linhaC) || !/NumerosDoPlay\(Q: QuadroDoPlay\(T, bruto: play\.agoraS\(/.test(linhaC)
    || !/\.overlay\(alignment: \.topLeading\) \{ linhaDeCima\(k, reserva\) \}/.test(tf)) e.push('os números do play não estão na linha de cima');
  const ordem = ['Text(n(Q.s, 1) + " s")', 'lado("melhor", "MELHOR", CI.verde', 'lado("feita", "FEITA", CI.laranja', 'if let d = Q.dif'].map((x) => num.indexOf(x));
  if (!num || ordem.some((x) => x < 0) || ordem.some((x, j) => j > 0 && x < ordem[j - 1])) e.push('os números fora da ordem da web (relógio · MELHOR · FEITA · diferença): ' + ordem.join(','));
  // a curva se escolhe APERTANDO (11/11 12h3x): com o foco escolhendo, o foco atravessava as curvas até o PLAY e ele tocava sempre «S»
  const focoF = (tf.match(/\.onChange\(of: foco\) \{[\s\S]*?\n {8}\}/) || [''])[0];
  if (/\.trecho|curvaSel/.test(focoF) || /\.onChange\(of: foco\)/.test(tp)) e.push('o foco do controle escolhe a curva (o PLAY tocaria sempre a última)');
  if (!/vista: vista, botaoVista: \{ q in botaoVista\(q, k\) \},\s*play: play, tocando: play\.ativo \? tocaAgora : nil\)/.test(tf)) e.push('a caixa não recebe a vista e o play');
  if (!/botaoVista\("forma"\); botaoVista\("tempo"\)/.test(ct)) e.push('os botões FORMA | TEMPO não estão na caixa');
  // o Ponto ideal sem PLAY e sem o formato da freada (foram para a Frenagem)
  if (/BotaoPlay\(|\bplay\b|CaixaFreada\(/.test(tp.replace(/"(?:[^"\\\n]|\\.)*"/g, '""'))) e.push('o Ponto ideal ainda tem o PLAY ou o formato da freada');
  return e; };
t('PLAY e FORMA | TEMPO na Frenagem: o botão depois das curvas (só com conta), foco do controle, PLAY na vista Tempo volta para a Forma, trocar vista/curva/feita para, FEITA = volta analisada, laço até o PAUSE, a imagem do palco intacta (só os anéis por cima), números na linha de cima na ordem da web; o Ponto ideal sem PLAY',
  ligaPlay(TELA).length === 0, ligaPlay(TELA));
t('controle: o PLAY que não volta para a Forma reprova', ligaPlay(TELA, FREN.replace('if !play.tocando && vista == "tempo" { vista = "forma" }', '')).length > 0);
t('controle: o play que esmaece o palco (imagem mudando) reprova', ligaPlay(TELA.replace('            ZStack(alignment: .topLeading) {\n                // as colunas dos números', '            ZStack(alignment: .topLeading) {\n                let _ = play?.s\n                // as colunas dos números')).length > 0);
t('controle: o marco escondido até a passagem chegar (o 1955828c9) reprova', ligaPlay(TELA.replace('                    rotulo(x, cor, esq).frame(width: max(10, larg))\n',
  '                    rotulo(x, cor, esq).frame(width: max(10, larg))\n                        .opacity(play == nil ? 1 : 0)\n')).length > 0);
t('controle: o play que para no fim em vez do laço reprova', ligaPlay(TELA.replace('s = segundoDoPlay(bruto, fimS: fimS)', 's = min(bruto, fimS)')).length > 0);
t('controle: o foco escolhendo a curva de novo reprova', ligaPlay(TELA, FREN.replace('            if case .volta(let n) = novo { voltaSel = n }\n', '            if case .volta(let n) = novo { voltaSel = n }\n            if case .trecho(let j) = novo { curvaSel = j }\n')).length > 0);
t('controle: a diferença antes do relógio reprova', ligaPlay(TELA.replace('            Text(n(Q.s, 1) + " s").font(mono(15 * k, .bold))', '            if let d = Q.dif { Text(d.0) }\n            Text(n(Q.s, 1) + " s").font(mono(15 * k, .bold))')).length > 0);
t('controle: o PLAY antes das curvas reprova', ligaPlay(TELA, FREN.replace('            if let tc = trechoCI(t), tc.ok {\n                BotaoPlay(', '            if let tc = trechoCI(t), tc.ok {\n                EmptyView()\n            }\n            if true {\n                BotaoPlay(')
  .replace('                .fixedSize()\n            if !f.temG {', '                .fixedSize()\n            BotaoPlay(toca: false, focado: false, k: k) {}\n            if !f.temG {')).length > 0);
t('controle: a FEITA presa na comparada mais recente (não segue a volta analisada) reprova', ligaPlay(TELA, FREN.replace('return tocandoDa(C, tc, feita: e.sel)', 'return tocandoDa(C, tc, feita: nil)')).length > 0);
t('controle: o PLAY de volta no Ponto ideal reprova', ligaPlay(TELA.replace('            Spacer(minLength: 0)\n        }\n        .padding(.trailing, reserva)', '            BotaoPlay(toca: false, focado: false, k: k) {}\n            Spacer(minLength: 0)\n        }\n        .padding(.trailing, reserva)')).length > 0);

// ════════════════════════════════════════════════════════════════════════════════════════════════════════════════════
// 7. TROCA DE QUADROS no Ponto ideal (11/11 ~23h): os 2 gráficos de ponto com naTela (frDispersao da web: fora dos botões =
//    ponto de fundo r 2,6 a .30, sem nome), a linha das DATAS (linhaDatas da web: os textos dela existem no app) e a visão
//    passando a Frenagem que gerou o pacote, as datas e a escolha
// ════════════════════════════════════════════════════════════════════════════════════════════════════════════════════
const fundoWeb = (MOCK.match(/data-frx="fundo"[^\n]*r="([\d.]+)" fill="rgba\(245,240,224,([\d.]+)\)"/) || []).slice(1).map(Number);
const ligaPontos = (tela, fren, vis) => { const e = [];
  const fundo = (codigo(fren).match(/if let naTela, p\.volta != sel, !naTela\.contains\(p\.volta\) \{[\s\S]{0,300}?CGRect\(x: cx - ([\d.]+), y: cy - [\d.]+, width: ([\d.]+), height: [\d.]+\)\), with: \.color\(FR\.texto\(([\d.]+)\)\)\)\s*continue/) || []).slice(1).map(Number);
  if (fundoWeb.length !== 2 || fundo.length !== 3 || fundo[0] !== fundoWeb[0] || fundo[1] !== 2 * fundoWeb[0] || fundo[2] !== fundoWeb[1]) e.push('o ponto de fundo ≠ o da web: ' + JSON.stringify([fundoWeb, fundo]));
  if (!/naTela: tp\.map \{ voltasDaPisada\(\$0, feitaV, modo\)\.ordem \} \?\? \[\]/.test(codigo(tela))) e.push('o Ponto ideal não passa as voltas dos botões (naTela) aos gráficos');
  if (!/PontosTrecho\(t: trFR, sel: feitaV \?\? trFR\.ultimaVolta \?\? -1, aoVivo: aoVivo && origem == nil/.test(codigo(tela))) e.push('a volta acesa ≠ a da web (feita, senão a última)');
  if (!/frenagem: modelo\.frenagemDoPonto \?\? \(modelo\.pontoOrigem == nil \? modelo\.frenagem : nil\)/.test(vis)) e.push('a visão não passa a Frenagem que gerou o pacote');
  if (!/datas: modelo\.datasPonto, escolha: modelo\.escolhaPonto, textoEscolha: modelo\.textoEscolha/.test(vis) || !/escolher: \{ modelo\.escolherPonto\(\$0\) \}/.test(vis)) e.push('a visão não liga as datas e a escolha');
  if (!/TelaFrenagem\(frenagem: modelo\.frenagem, aoVivo: modelo\.replay == nil,\s*ponto: modelo\.pontoVivo, curva: modelo\.curvaViva[,)]/.test(vis)) e.push('a Frenagem não recebe o Ponto ideal e a Curva inteira da sessão');
  return e; };
t('Ponto ideal: os 2 gráficos de ponto com só as voltas dos botões nomeadas (fundo r ' + fundoWeb[0] + ' a ' + fundoWeb[1] + ' = a web) e a visão ligando Frenagem, datas e escolha; a Frenagem com o ponto e a curva da sessão',
  ligaPontos(TELA, FREN, VISOES).length === 0, ligaPontos(TELA, FREN, VISOES));
t('controle: o ponto de fundo maior que o da web reprova', ligaPontos(TELA, FREN.replace('CGRect(x: cx - 2.6, y: cy - 2.6, width: 5.2, height: 5.2)', 'CGRect(x: cx - 4, y: cy - 4, width: 8, height: 8)'), VISOES).length > 0);
t('controle: os gráficos sem naTela (todas com nome) reprova', ligaPontos(TELA.replace('naTela: tp.map { voltasDaPisada($0, feitaV, modo).ordem } ?? []', 'naTela: nil'), FREN, VISOES).length > 0);
t('controle: a Frenagem sem o ponto da sessão reprova', ligaPontos(TELA, FREN, VISOES.replace('ponto: modelo.pontoVivo, curva: modelo.curvaViva', 'ponto: nil, curva: nil')).length > 0);
// os textos da linha das datas e da tela «lendo» da web (literais da função linhaDatas e do ponto-escolha-lendo) existem no app
const datasWeb = (() => { const i = MOCK.indexOf('function linhaDatas('), j = i < 0 ? -1 : MOCK.indexOf('\n    }\n', i);
  const lendo = (MOCK.match(/[^\n]*data-tvv="ponto-escolha-lendo"[^\n]*/) || [''])[0]; // a linha inteira (o literal começa antes)
  if (i < 0) return [];
  // 12/11: cada literal '…' em ordem (sem parear aspas de literais diferentes); literal com HTML dá só o texto entre as tags
  const lits = [...(MOCK.slice(i, j) + '\n' + lendo).matchAll(/'((?:[^'\\\n]|\\.)*)'/g)].map((m) => m[1]);
  const textos = lits.flatMap((l) => (/[<>]/.test(l) ? [...('>' + l + '<').matchAll(/>([^<>]*)</g)].map((m) => m[1]) : [l])).map((x) => x.trim());
  return [...new Set(textos.filter((x) => /\p{L}{3,}/u.test(x) && !/^(dia:|todas$|sel$)/.test(x) && !/[=(+]/.test(x)))]; })();
const appDatas = palavrasDoApp(TELA + '\n' + VISOES), faltamDatas = faltando(datasWeb, appDatas);
t('linha das datas: os textos da web (' + datasWeb.join(' · ') + ') existem no app', datasWeb.length >= 5 && faltamDatas.length === 0, faltamDatas);
t('controle: tirar «Todas» do app reprova', faltando(datasWeb, new Set([...appDatas].filter((w) => w !== 'todas'))).length > 0);

// 11/11 (62a800f4a) · os marcos do palco da FORMA de cada lado — TIROU O PÉ (só pelo GPS por enquanto, Flávio) · PISOU · PICO ·
// SOLTOU: ordem, nome, unidade, «a X km/h» e o anel do TIROU O PÉ abraçando o eixo (fL 0) = os de palcoFreada da web; o TIROU O PÉ
// lido do `tempo` da Frenagem nos dois. A lista sai da FONTE (cada lista.push da web), não de nomes digitados aqui.
const palcoWeb = (() => { const i = WEB.indexOf('function palcoFreada('), j = i < 0 ? -1 : WEB.indexOf('\nfunction ', i + 10); return i < 0 ? '' : WEB.slice(i, j < 0 ? undefined : j); })();
const marcosDoPalco = (pedacos, q) => pedacos.map((l) => { const pega = (k) => (l.match(new RegExp(k + ': ' + q + '([^' + q + ']+)' + q)) || [])[1];
  return [pega('qual'), pega('rot'), pega('un'), (l.match(/fL: ([\w.]+)/) || [])[1] === '0' ? 'fL 0' : 'fL medido', /km\/h/.test(l) ? 'km/h' : '-']; });
const palcoW = marcosDoPalco(codigo(palcoWeb).split('\n').filter((l) => /lista\.push\(\{ qual:/.test(l)), "'");
const palcoSw = (src) => marcosDoPalco(codigo(metodo(src, '    private func posicionar(') || '').split(/(?=Marco\(quem:)/).filter((l) => /^Marco\(quem:/.test(l)), '"');
const tirouDoTempo = (src) => /if let tp = L\.p\.tempo\?\.marcos\.tirouPe, let tm = tp\.m \{/.test(codigo(metodo(src, '    private func posicionar(') || ''));
const palcoBate = (src) => palcoW.length === 4 && palcoW[0][0] === 'tirou' && /L\.p\.tempo\.marcos\.tirouPe/.test(palcoWeb) && igualJ(palcoSw(src), palcoW) && tirouDoTempo(src);
t('palco da Forma: os ' + palcoW.length + ' marcos de cada lado (' + palcoW.map((x) => x[1]).join(' · ') + ') na ordem da web, com unidade, km/h e o TIROU O PÉ (fL 0) lido do tempo',
  palcoBate(TELA), [palcoW, palcoSw(TELA)]);
t('controle: sem o TIROU O PÉ no palco reprova', !palcoBate(TELA.replace(/        if let tp = L\.p\.tempo\?\.marcos\.tirouPe, let tm = tp\.m \{\n[\s\S]*?\n        \}\n/, '')));
t('controle: o TIROU O PÉ com o anel medido (não abraça o eixo) reprova', !palcoBate(TELA.replace('?? "", fL: 0))', '?? "", fL: mk.pisou.fsLinha))')));
// e o pacote do app traz o km/h dele: o Tempo.Marco do Swift lê todo campo que a conta grava no tirouPe
const FRENAGEM = ler('web/command-box/cerebro/cerebro-frenagem-trecho.js');
const tirouConta = [...((FRENAGEM.match(/tirouPe: \{ ([^\n]*?) \}, toque:/) || ['', ''])[1]).matchAll(/(\w+): /g)].map((m) => m[1]);
const tempoMarcoSw = (src) => new Set([...((src.match(/struct Tempo: Decodable \{[\s\S]*?struct Marco: Decodable \{([^}]*)\}/) || ['', ''])[1]).matchAll(/let (\w+):/g)].map((m) => m[1]));
t('pacote: o tirouPe da conta (' + tirouConta.join(', ') + ') cabe inteiro no Tempo.Marco do app', tirouConta.includes('kmh') && tirouConta.every((k) => tempoMarcoSw(CI_SW).has(k)), [tirouConta, [...tempoMarcoSw(CI_SW)]]);
t('controle: o Tempo.Marco sem kmh reprova', !tirouConta.every((k) => tempoMarcoSw(CI_SW.replace('let m: Double?; let kmh: Double? }', 'let m: Double? }')).has(k)));

// 11/11 ~13h (a75766e3b) · os números dos marcos nas BEIRADAS da caixa e a força de freada ao lado de cada anel no PLAY, no
// lado certo — lidos do CSS (.cif-col.e/.d .cif-m e ::after) e do quadro() da web, não de nomes digitados aqui
const cssW = (re) => (WEB.match(re) || [])[1];
const beiradaW = { e: cssW(/\.cif-col\.e \.cif-m\{([^}]*)\}/), d: cssW(/\.cif-col\.d \.cif-m\{([^}]*)\}/),
  tracoE: cssW(/\.cif-col\.e \.cif-m::after\{([^}]*)\}/), tracoD: cssW(/\.cif-col\.d \.cif-m::after\{([^}]*)\}/) };
const tracoVaoW = Number(((beiradaW.tracoE || '').match(/margin-left:([\d.]+)px/) || [])[1]);
const webBeirada = /left:0;right:var\(--vao\);text-align:left/.test(beiradaW.e || '') && /right:0;left:var\(--vao\);text-align:right/.test(beiradaW.d || '')
  && /grid-column:2;margin-left:/.test(beiradaW.tracoE || '') && /grid-column:1;margin-right:([\d.]+)px/.test(beiradaW.tracoD || '')
  && Number((beiradaW.tracoD.match(/margin-right:([\d.]+)px/) || [])[1]) === tracoVaoW && tracoVaoW > 0;
const appBeirada = (src) => {
  const p = codigo(bloco(src, 'private struct PalcoFreada: View {') || ''), r = codigo(metodo(src, '    private func rotulo(') || ''), e = [];
  if (!/let larg = colW - vao\n/.test(p)) e.push('a coluna não vai da beirada até o fio (colW − vao)');
  if (!/\.position\(x: esq \? larg \/ 2 : colW \+ tw \+ vao \+ larg \/ 2, y: aTop \+ x\.yr \* aH\)/.test(p)) e.push('o número fora da beirada');
  if (!/VStack\(alignment: esq \? \.leading : \.trailing, spacing: 0\)/.test(r)) e.push('o texto não encosta na beirada (melhor à esquerda, feita à direita)');
  if (!/if esq \{ texto; traco\.padding\(\.leading, MARCO_TRACO_VAO \* k\) \}\s*else \{ traco\.padding\(\.trailing, MARCO_TRACO_VAO \* k\); texto \}/.test(r)) e.push('sem o traço do texto até o fio');
  if (!/Rectangle\(\)\.fill\(cor\.opacity\(0\.5\)\)/.test(r)) e.push('o traço não é da cor do lado com opacidade .5');
  if (numDe(src, /MARCO_TRACO_VAO: CGFloat = ([\d.]+)/) !== tracoVaoW) e.push('o vão do traço ≠ o da web (' + tracoVaoW + ')');
  return e; };
t('palco: os números dos marcos nas BEIRADAS da caixa (melhor encostada na esquerda, feita na direita) com o traço da cor até o fio, a ' + tracoVaoW + ' do texto, como o CSS da web',
  webBeirada && appBeirada(TELA).length === 0, [webBeirada, appBeirada(TELA)]);
t('controle: o número junto do tubo (o desenho de antes de a75766e3b) reprova', appBeirada(TELA.replace('VStack(alignment: esq ? .leading : .trailing, spacing: 0)', 'VStack(alignment: esq ? .trailing : .leading, spacing: 0)')).length > 0);
t('controle: sem o traço até o fio reprova', appBeirada(TELA.replace('if esq { texto; traco.padding(.leading, MARCO_TRACO_VAO * k) }', 'if esq { texto }')).length > 0);
const ladosW = /carro\(area, 'melhor', VERDE, [^\n]*?, 'e', forcaNoDecimo\(P\.melhor, s\)\)/.test(PLAY_WEB) && /carro\(area, 'feita', LARANJA, [^\n]*?, 'd', forcaNoDecimo\(P\.feita, s\)\)/.test(PLAY_WEB);
const appForca = (src) => {
  const p = codigo(bloco(src, 'private struct PalcoFreada: View {') || ''), e = [];
  if (!/carro\("melhor", Q\.aM, CI\.verde, Y,[^\n]*g: forcaNoDecimo\(Q\.melhor, Q\.s\)\)/.test(p)) e.push('a melhor sem a força do décimo');
  if (!/carro\("feita", aF, CI\.laranja, Y,[^\n]*g: Q\.feita\.flatMap \{ forcaNoDecimo\(\$0, Q\.s\) \}\)/.test(p)) e.push('a feita sem a força do décimo');
  if (!/esq = quem == "melhor"/.test(p) || !/let borda = esq \? colW \+ tw - CGFloat\(FORCA_FORA\) \* tw - CGFloat\(FORCA_VAO\) \* k : colW \+ CGFloat\(FORCA_FORA\) \* tw \+ CGFloat\(FORCA_VAO\) \* k/.test(p))
    e.push('a força fora do lugar (103% + 10 do lado do tubo: melhor à esquerda, feita à direita)');
  if (!/\.frame\(width: colW, alignment: esq \? \.trailing : \.leading\)/.test(p)) e.push('a força não encosta no tubo');
  if (!/\.accessibilityIdentifier\("ponto-play-forca-" \+ quem\)/.test(p)) e.push('a força sem nome para o teste do controle');
  return e; };
t('PLAY: a força de freada colada no tubo na altura de cada anel — a melhor à esquerda, a feita à direita (quadro() da web), a do décimo',
  ladosW && appForca(TELA).length === 0, [ladosW, appForca(TELA)]);
t('controle: as forças com os lados trocados reprovam', appForca(TELA.replace('let borda = esq ? colW + tw', 'let borda = !esq ? colW + tw')).length > 0);
t('controle: o anel sem a força reprova', appForca(TELA.replace('g: forcaNoDecimo(Q.melhor, Q.s))', 'g: nil)')).length > 0);

console.log(`\nAPP · PONTO IDEAL (TELA ÚNICA): ${ok} ok, ${falha} falha`);
process.exit(falha ? 1 : 0);
