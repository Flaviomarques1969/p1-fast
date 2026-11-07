// Cerebro.swift — liga o app da Apple TV ao MESMO cérebro da TV web, rodando no JavaScriptCore.
//
// O pacote Resources/cerebro-tv.js é gerado da fonte (web/command-box/cerebro/*, web/cockpit/*) por
// tools/empacotar-cerebro.mjs; tools/provar-cerebro.mjs reprova pacote fora de dia. Aqui NÃO nasce conta:
// o Swift só entrega a mensagem 'gps' do canal e lê o quadro pronto (volta, tempos, selo, carro, rastro).
// JSContext não é seguro entre threads: tudo aqui roda na thread principal (@MainActor).

import Foundation
import JavaScriptCore

/// O que a tela desenha agora — espelho do quadro() de tools/entrada-cerebro.js.
struct Quadro: Decodable {
    struct Selo: Decodable { let codigo: String; let texto: String; let sats: Double? }
    struct Carro: Decodable { let x: Double; let y: Double; let kmh: Double? }
    struct Volta: Decodable { let n: Int; let decorridoS: Double? }
    struct Tempo: Decodable { let n: Int; let tempoS: Double? }
    let selo: Selo
    let fresco: Bool
    let carro: Carro?
    let kmh: Double?
    let volta: Volta?
    let ultima: Tempo?
    let melhor: Tempo?
    let deltaUltimaS: Double?
    let nVoltas: Int
    let kmSessao: Double?
    /// [x, y, kmh] — kmh = -1 quando o ponto não tem velocidade
    let rastro: [[Double]]
}

/// Traçado da pista no espaço do viewBox do Command Box ("130 110 580 660").
/// `giro` = o mesmo giro do grupo .track-transformed da TV web (matriz CSS + origem), vindo do pacote.
/// Obrigatório: pacote sem giro não decodifica (a tela mostra a falha em vez de desenhar a pista de lado).
struct Pista: Decodable {
    let viewBox: [Double]
    let pontos: [[Double]]
    let giro: Giro

    struct Giro: Decodable {
        let matriz: [Double]   // a, b, c, d, e, f
        let origem: [Double]   // x, y

        /// ponto na tela (espaço do viewBox) = origem + [a c; b d]·(p − origem) + [e f]
        func aplicar(_ x: Double, _ y: Double) -> (Double, Double) {
            guard matriz.count == 6, origem.count == 2 else { return (x, y) }
            let ux = x - origem[0], uy = y - origem[1]
            return (origem[0] + matriz[0] * ux + matriz[2] * uy + matriz[4],
                    origem[1] + matriz[1] * ux + matriz[3] * uy + matriz[5])
        }
    }
}

/// Freadas curva × volta — espelho do freadasEnxuto() de tools/entrada-cerebro.js (conta = cerebro-freadas.js,
/// a mesma da tela do computador web/volta/freadas.html). Metros = da LINHA DE ENTRADA da curva (negativo = antes).
struct Freadas: Decodable {
    struct Ref: Decodable { let n: Int; let tempoS: Double? }
    struct Volta: Decodable { let n: Int; let tempoS: Double?; let valida: Bool; let deltaMelhorS: Double?; let somaCurvasS: Double? }
    struct XY: Decodable { let x: Double; let y: Double }
    struct Ponto: Decodable { let m: Double?; let x: Double?; let y: Double?; let kmh: Double? }
    struct Passagem: Decodable {
        let volta: Int; let ok: Bool; let motivo: String?; let freou: Bool
        let pisou: Ponto?; let soltou: Ponto?; let minima: Ponto?
        let distM: Double?; let perdeuKmh: Double?; let picoG: Double?; let gMedio: Double?
        let tempoS: Double?; let deltaS: Double?; let vsRefM: Double?
    }
    struct Curva: Decodable {
        let nome: String; let entrada: XY?; let apice: XY?; let saida: XY?
        let faixaM: Double?
        let passagens: [Passagem]
    }
    let ok: Bool
    let motivo: String?
    let temG: Bool
    let ref: Ref?
    let voltas: [Volta]
    let curvas: [Curva]
}

/// Endereço da nuvem + chave pública (anon), lidos do pacote (fonte: web/cockpit/supabase-config.js).
struct Nuvem: Decodable {
    let url: String
    let chave: String
}

enum ErroCerebro: Error, CustomStringConvertible {
    case semPacote, semMotor, semPorta(String?)
    var description: String {
        switch self {
        case .semPacote: return "cerebro-tv.js não está dentro do app"
        case .semMotor: return "não abriu o JavaScriptCore"
        case .semPorta(let e): return "o pacote não expôs P1TV" + (e.map { " (\($0))" } ?? "")
        }
    }
}

@MainActor
final class Cerebro {
    private let ctx: JSContext
    private let p1tv: JSValue
    private let decoder = JSONDecoder()
    /// Última exceção do JS (fica visível no rodapé da tela em teste, nunca derruba o app).
    private(set) var ultimoErroJS: String?

    init() throws {
        guard let url = Bundle.main.url(forResource: "cerebro-tv", withExtension: "js"),
              let codigo = try? String(contentsOf: url, encoding: .utf8) else { throw ErroCerebro.semPacote }
        guard let ctx = JSContext() else { throw ErroCerebro.semMotor }
        ctx.name = "P1 Fast TV — cérebro"
        let caixa = CaixaErro()
        ctx.exceptionHandler = { _, excecao in caixa.texto = excecao?.toString() }
        ctx.evaluateScript(codigo, withSourceURL: url)
        guard let porta = ctx.objectForKeyedSubscript("P1TV"), porta.isObject,
              porta.objectForKeyedSubscript("quadro")?.isUndefined == false else {
            throw ErroCerebro.semPorta(caixa.texto)
        }
        self.ctx = ctx
        self.p1tv = porta
        ctx.exceptionHandler = { [weak self] _, excecao in
            let t = excecao?.toString()
            MainActor.assumeIsolated { self?.ultimoErroJS = t }
        }
    }

    /// Mensagem 'gps' do canal (payload em JSON). Devolve quantos pontos o cérebro aceitou.
    @discardableResult
    func gps(_ payloadJson: String, agoraMs: Double) -> Int {
        Int(p1tv.invokeMethod("gps", withArguments: [payloadJson, agoraMs])?.toInt32() ?? 0)
    }

    /// Estado do canal: "connecting" | "online" | "error" | "off" — o selo honesto usa.
    func conexao(_ estado: String) {
        p1tv.invokeMethod("conexao", withArguments: [estado])
    }

    func quadro(agoraMs: Double) -> Quadro? {
        decodificar(Quadro.self, p1tv.invokeMethod("quadro", withArguments: [agoraMs]))
    }

    /// Freadas da sessão até agora (o JS só refaz a conta quando fecha volta nova).
    func freadas(agoraMs: Double) -> Freadas? {
        decodificar(Freadas.self, p1tv.invokeMethod("freadas", withArguments: [agoraMs]))
    }

    func pista() -> Pista? { decodificar(Pista.self, p1tv.invokeMethod("pista", withArguments: [])) }

    func nuvem() -> Nuvem? { decodificar(Nuvem.self, p1tv.invokeMethod("nuvem", withArguments: [])) }

    private func decodificar<T: Decodable>(_ tipo: T.Type, _ v: JSValue?) -> T? {
        guard let v, v.isString, let s = v.toString(), let d = s.data(using: .utf8) else { return nil }
        return try? decoder.decode(tipo, from: d)
    }
}

private final class CaixaErro { var texto: String? }
