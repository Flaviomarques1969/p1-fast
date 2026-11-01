// ═══════════════════════════════════════════════════════════
// OndePerdeu — leitura do "onde perdeu tempo" que a NUVEM calculou
// ═══════════════════════════════════════════════════════════
// 31/10/2026 (item 1 do plano, 2ª etapa). A conta mora no cérebro da nuvem
// (`web/command-box/cerebro/volta-sozinha.js`, versão volta-sozinha/2) e chega
// pronta em `voltas.tempos_por_parcial`:
//   { fonte: "volta-sozinha", versao, gravacao, n, setoresS, trechosS,
//     ondePerdeu:   { perdaS, melhor, perdas: [{ i, nome, difS }] } | null,
//     sessaoResumo: { versao, idealS, melhorS, ganhoIdealS, melhor, nVoltas,
//                     nValem, perdasDaMelhor: [{ i, nome, difS }] } }
// O app só LÊ e EXIBE (docs/CONTRATO_DADOS.md: tela não refaz conta que já
// tem casa). Texto que não veio da volta sozinha (volta gravada pelo celular,
// com `{"cp1": 12.3}`) volta nil — a tela fica como sempre foi.

import Foundation

/// Valor JSON qualquer (objeto, lista, texto, número, sim/não, nulo).
/// Serve para guardar como TEXTO o objeto que a nuvem manda numa coluna jsonb.
public indirect enum ValorJSON: Codable, Equatable {
    case objeto([String: ValorJSON])
    case lista([ValorJSON])
    case texto(String)
    case numero(Double)
    case simNao(Bool)
    case nulo

    public init(from decoder: Decoder) throws {
        let c = try decoder.singleValueContainer()
        if c.decodeNil() { self = .nulo; return }
        if let v = try? c.decode(Bool.self) { self = .simNao(v); return }
        if let v = try? c.decode(Double.self) { self = .numero(v); return }
        if let v = try? c.decode(String.self) { self = .texto(v); return }
        if let v = try? c.decode([ValorJSON].self) { self = .lista(v); return }
        if let v = try? c.decode([String: ValorJSON].self) { self = .objeto(v); return }
        throw DecodingError.typeMismatch(ValorJSON.self,
            DecodingError.Context(codingPath: decoder.codingPath, debugDescription: "valor JSON não reconhecido"))
    }

    public func encode(to encoder: Encoder) throws {
        var c = encoder.singleValueContainer()
        switch self {
        case .objeto(let v): try c.encode(v)
        case .lista(let v): try c.encode(v)
        case .texto(let v): try c.encode(v)
        case .numero(let v):
            // Inteiro exato sai sem ".0" (n: 3, i: 1) — o texto fica igual ao da nuvem.
            if v.rounded() == v, abs(v) < 1e15 { try c.encode(Int64(v)) } else { try c.encode(v) }
        case .simNao(let v): try c.encode(v)
        case .nulo: try c.encodeNil()
        }
    }

    /// Texto JSON (chaves em ordem alfabética — sempre o mesmo texto para o mesmo valor).
    public var textoJSON: String? {
        let enc = JSONEncoder()
        enc.outputFormatting = [.sortedKeys, .withoutEscapingSlashes]
        guard let d = try? enc.encode(self) else { return nil }
        return String(data: d, encoding: .utf8)
    }
}

/// Objeto ou lista JSON que chegou da nuvem numa coluna jsonb, já em texto.
/// O pull só grava isto nas colunas de `PullTabelas.jsonQueChegaComoObjeto`.
public struct JSONAninhado: Equatable {
    public let texto: String
    public init(texto: String) { self.texto = texto }
}

public struct OndePerdeu: Equatable {
    public struct Trecho: Decodable, Equatable {
        public let i: Int
        public let nome: String
        public let difS: Double
    }

    /// Onde ESTA volta perdeu para a volta ideal da sessão.
    public struct DaVolta: Decodable, Equatable {
        public let perdaS: Double
        public let melhor: Bool
        public let perdas: [Trecho]
    }

    /// Resumo da sessão (stint) que a nuvem grava em todas as voltas dela.
    public struct DaSessao: Decodable, Equatable {
        public let versao: String?
        public let idealS: Double?
        public let melhorS: Double?
        public let ganhoIdealS: Double?
        public let nVoltas: Int?
        public let nValem: Int?
        public let perdasDaMelhor: [Trecho]

        enum CodingKeys: String, CodingKey { case versao, idealS, melhorS, ganhoIdealS, nVoltas, nValem, perdasDaMelhor }
        public init(from decoder: Decoder) throws {
            let c = try decoder.container(keyedBy: CodingKeys.self)
            versao = try c.decodeIfPresent(String.self, forKey: .versao)
            idealS = try c.decodeIfPresent(Double.self, forKey: .idealS)
            melhorS = try c.decodeIfPresent(Double.self, forKey: .melhorS)
            ganhoIdealS = try c.decodeIfPresent(Double.self, forKey: .ganhoIdealS)
            nVoltas = try c.decodeIfPresent(Int.self, forKey: .nVoltas)
            nValem = try c.decodeIfPresent(Int.self, forKey: .nValem)
            perdasDaMelhor = try c.decodeIfPresent([Trecho].self, forKey: .perdasDaMelhor) ?? []
        }
    }

    public static let fonte = "volta-sozinha"

    /// nil = a volta não leva onde perdeu (não vale: box, incompleta).
    public let daVolta: DaVolta?
    /// nil = volta da versão 1 (antes do onde perdeu).
    public let daSessao: DaSessao?

    private struct Bruto: Decodable {
        let fonte: String?
        let ondePerdeu: DaVolta?
        let sessaoResumo: DaSessao?
    }

    /// Lê `voltas.tempos_por_parcial`. nil quando o texto não é da volta sozinha.
    public static func ler(_ texto: String?) -> OndePerdeu? {
        guard let texto, let d = texto.data(using: .utf8),
              let b = try? JSONDecoder().decode(Bruto.self, from: d), b.fonte == fonte else { return nil }
        return OndePerdeu(daVolta: b.ondePerdeu, daSessao: b.sessaoResumo)
    }

    /// Resumo da sessão a mostrar: o que veio com MAIS voltas (todas as voltas levam o mesmo resumo; enquanto o celular
    /// ainda não recebeu a reescrita de alguma, vale o mais completo). Escolhe entre o que a nuvem mandou, não recalcula.
    public static func resumoDaSessao(_ textos: [String?]) -> DaSessao? {
        var escolhido: DaSessao?
        for t in textos {
            guard let s = ler(t)?.daSessao, s.idealS != nil else { continue }
            if escolhido == nil || (s.nVoltas ?? 0) > (escolhido?.nVoltas ?? 0) { escolhido = s }
        }
        return escolhido
    }

    /// A volta veio da nuvem (fonte volta-sozinha)? Lê só o campo `fonte`.
    public static func eDaNuvem(_ texto: String?) -> Bool {
        guard let texto, let d = texto.data(using: .utf8),
              let o = try? JSONSerialization.jsonObject(with: d) as? [String: Any] else { return false }
        return (o["fonte"] as? String) == fonte
    }
}
