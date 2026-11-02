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
struct Pista: Decodable {
    let viewBox: [Double]
    let pontos: [[Double]]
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

    func pista() -> Pista? { decodificar(Pista.self, p1tv.invokeMethod("pista", withArguments: [])) }

    func nuvem() -> Nuvem? { decodificar(Nuvem.self, p1tv.invokeMethod("nuvem", withArguments: [])) }

    private func decodificar<T: Decodable>(_ tipo: T.Type, _ v: JSValue?) -> T? {
        guard let v, v.isString, let s = v.toString(), let d = s.data(using: .utf8) else { return nil }
        return try? decoder.decode(tipo, from: d)
    }
}

private final class CaixaErro { var texto: String? }
