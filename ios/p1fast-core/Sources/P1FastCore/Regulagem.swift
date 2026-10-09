// ═══════════════════════════════════════════════════════════
// Regulagem — versões de regulagem do carro + desempenho (07/10/2026)
// ═══════════════════════════════════════════════════════════
// Pedido do Flávio 07/10/2026: registrar as regulagens de suspensão
// (cáster, cambagem, convergência/divergência por roda, altura, molas,
// amortecedor, barra, pressões), ver a situação atual, o histórico de
// versões (cada ajuste = versão nova) e o desempenho de cada versão
// (tempo de volta + percepção do piloto em curva/reta/frenagem/aceleração,
// pneu usado e temperatura dos pneus).
//
// FONTE ÚNICA: a versão É uma linha de `configuracoes` — a mesma tabela do
// "Setup base" e de `sessoes.configuracao_id`. Os valores vivem no JSON
// `overrides`, com as MESMAS chaves do CarroSetupOverrides (cadastro) mais
// as chaves novas por roda. O "Setup base" (linha mais antiga, sem
// `regulagem_versao`) continua sendo do Cadastro: aparece no histórico como
// ponto de partida (versão 0) e esta função NUNCA regrava ele.
//
// NUVEM (Flávio 09/10/2026: "esses dados ficam na nuvem, não é no telefone;
// o telefone pode ser dois, três"): versões E desempenho sobem e descem da
// nuvem — qualquer celular da equipe vê o mesmo. Desempenho = tabela
// `regulagem_avaliacoes` (local v40 + nuvem 0054), na fila de envio e na
// leitura da nuvem como as outras tabelas do time. Os dados de 07/10 do
// Bolinha entram NA NUVEM pela migration 0054 (não pela abertura da tela).
//
// Convenção de sinal (igual à alinhadora): cambagem/cáster em graus com
// sinal; convergência POSITIVA = fechada (toe-in), NEGATIVA = aberta
// (divergência).

import Foundation
import GRDB

// MARK: - Ângulo (graus e minutos, como na folha da alinhadora)

public enum Angulo {
    /// Lê o que o mecânico digita. Aceita "-1°42'", "-1 42", "−1°42",
    /// "+0°09'", "-0°09'", "-1,7", "-1.7", "-5". Devolve graus decimais.
    /// Vazio ou ilegível → nil (nunca inventa valor).
    public static func parse(_ texto: String) -> Double? {
        var s = texto.trimmingCharacters(in: .whitespacesAndNewlines)
        if s.isEmpty { return nil }
        s = s.replacingOccurrences(of: "−", with: "-")
             .replacingOccurrences(of: "–", with: "-")
             .replacingOccurrences(of: "’", with: "'")
             .replacingOccurrences(of: "′", with: "'")
             .replacingOccurrences(of: "º", with: "°")
        var negativo = false
        if s.hasPrefix("-") { negativo = true; s.removeFirst() }
        else if s.hasPrefix("+") { s.removeFirst() }
        s = s.trimmingCharacters(in: .whitespaces)
        if s.isEmpty { return nil }

        let temGrauMinuto = s.contains("°") || s.contains("'") || s.contains(" ")
        let valor: Double
        if temGrauMinuto {
            let partes = s
                .replacingOccurrences(of: "°", with: " ")
                .replacingOccurrences(of: "'", with: " ")
                .split(separator: " ", omittingEmptySubsequences: true)
            guard partes.count >= 1, partes.count <= 2,
                  let graus = Int(partes[0]) else { return nil }
            var minutos = 0
            if partes.count == 2 {
                guard let m = Int(partes[1]), m >= 0, m < 60 else { return nil }
                minutos = m
            }
            valor = Double(graus) + Double(minutos) / 60.0
        } else {
            guard let d = Double(s.replacingOccurrences(of: ",", with: ".")) else { return nil }
            valor = d
        }
        guard valor.isFinite, valor < 90 else { return nil }
        return negativo ? -valor : valor
    }

    /// -1.7 → "-1°42'"; 0.15 → "0°09'"; com `sinalPositivo` → "+0°09'".
    public static func formatar(_ graus: Double?, sinalPositivo: Bool = false) -> String {
        guard let g = graus, g.isFinite else { return "—" }
        let totalMin = Int((abs(g) * 60).rounded())
        let sinal: String
        if totalMin == 0 { sinal = "" }
        else if g < 0 { sinal = "-" }
        else { sinal = sinalPositivo ? "+" : "" }
        return "\(sinal)\(totalMin / 60)°\(String(format: "%02d", totalMin % 60))'"
    }

    /// Texto pro campo de edição (mesmo formato da folha).
    public static func textoEdicao(_ graus: Double?) -> String {
        guard graus != nil else { return "" }
        return formatar(graus)
    }
}

// MARK: - Tempo de volta

public enum TempoVolta {
    /// "1:42.350" / "1:42,35" / "102.35" / "1.42.350" → milissegundos.
    public static func parse(_ texto: String) -> Int64? {
        let s = texto.trimmingCharacters(in: .whitespacesAndNewlines)
            .replacingOccurrences(of: ",", with: ".")
        if s.isEmpty { return nil }
        var minutos = 0.0
        var resto = s
        if let i = s.firstIndex(of: ":") {
            guard let m = Double(s[..<i]) else { return nil }
            minutos = m
            resto = String(s[s.index(after: i)...])
        } else {
            let pontos = s.split(separator: ".", omittingEmptySubsequences: false)
            if pontos.count == 3 {
                guard let m = Double(pontos[0]) else { return nil }
                minutos = m
                resto = "\(pontos[1]).\(pontos[2])"
            }
        }
        guard let seg = Double(resto), seg >= 0, minutos >= 0 else { return nil }
        if minutos > 0 && seg >= 60 { return nil }
        let ms = ((minutos * 60) + seg) * 1000
        guard ms > 0, ms.isFinite else { return nil }
        return Int64(ms.rounded())
    }

    /// 102350 → "1:42.350".
    public static func formatar(_ ms: Int64?) -> String {
        guard let ms, ms > 0 else { return "—" }
        let min = ms / 60_000
        let seg = (ms % 60_000) / 1000
        let mil = ms % 1000
        return "\(min):\(String(format: "%02d", seg)).\(String(format: "%03d", mil))"
    }
}

// MARK: - Valores de uma versão (JSON `configuracoes.overrides`)

public struct RegulagemValores: Codable, Equatable {
    // ALINHAMENTO por roda — graus decimais.
    public var casterDE: Double?
    public var casterDD: Double?
    public var cambagemDE: Double?
    public var cambagemDD: Double?
    public var cambagemTE: Double?
    public var cambagemTD: Double?
    /// + = convergência (fechada) · − = divergência (aberta).
    public var convergenciaDE: Double?
    public var convergenciaDD: Double?
    public var convergenciaTE: Double?
    public var convergenciaTD: Double?

    // SUSPENSÃO.
    public var alturaDianteira: Double?   // mm (mesma chave do cadastro)
    public var alturaTraseira: Double?    // mm
    public var molaDianteira: Double?     // mesma chave do cadastro
    public var molaTraseira: Double?      // mesma chave do cadastro
    public var amortCompD: Int?           // cliques
    public var amortRetD: Int?
    public var amortCompT: Int?
    public var amortRetT: Int?
    public var barraDianteira: String?
    public var barraTraseira: String?

    // PNEUS — pressão fria (saída do box), mesmas chaves do cadastro.
    public var pressaoDE: Double?
    public var pressaoDD: Double?
    public var pressaoTE: Double?
    public var pressaoTD: Double?
    public var pneuId: String?

    // FREIO.
    public var biasFreioDianteiro: Double?

    // META da versão.
    public var regulagemVersao: Int?
    public var oQueMudou: String?
    public var reguladoPor: String?
    /// "medido" (máquina) · "informado" (de boca) · "misto".
    public var origem: String?

    // Campos do CADASTRO que esta função não edita mas não pode perder ao
    // copiar o setup base (médias antigas + motor/transmissão).
    public var cambagemDianteira: Double?
    public var cambagemTraseira: Double?
    public var convergenciaTraseira: Double?
    public var combustivel: String?
    public var mapaInjecao: String?
    public var diferencial: String?

    enum CodingKeys: String, CodingKey {
        case casterDE = "caster_de"
        case casterDD = "caster_dd"
        case cambagemDE = "cambagem_de"
        case cambagemDD = "cambagem_dd"
        case cambagemTE = "cambagem_te"
        case cambagemTD = "cambagem_td"
        case convergenciaDE = "convergencia_de"
        case convergenciaDD = "convergencia_dd"
        case convergenciaTE = "convergencia_te"
        case convergenciaTD = "convergencia_td"
        case alturaDianteira = "altura_dianteira"
        case alturaTraseira = "altura_traseira"
        case molaDianteira = "mola_dianteira"
        case molaTraseira = "mola_traseira"
        case amortCompD = "amort_comp_d"
        case amortRetD = "amort_ret_d"
        case amortCompT = "amort_comp_t"
        case amortRetT = "amort_ret_t"
        case barraDianteira = "barra_dianteira"
        case barraTraseira = "barra_traseira"
        case pressaoDE = "pressao_de"
        case pressaoDD = "pressao_dd"
        case pressaoTE = "pressao_te"
        case pressaoTD = "pressao_td"
        case pneuId = "pneu_id"
        case biasFreioDianteiro = "bias_freio_dianteiro"
        case regulagemVersao = "regulagem_versao"
        case oQueMudou = "o_que_mudou"
        case reguladoPor = "regulado_por"
        case origem
        case cambagemDianteira = "cambagem_dianteira"
        case cambagemTraseira = "cambagem_traseira"
        case convergenciaTraseira = "convergencia_traseira"
        case combustivel
        case mapaInjecao = "mapa_injecao"
        case diferencial
    }

    public init() {}

    public static func decode(from json: String?) -> RegulagemValores {
        guard let json, let data = json.data(using: .utf8) else { return RegulagemValores() }
        return (try? JSONDecoder().decode(RegulagemValores.self, from: data)) ?? RegulagemValores()
    }

    public func encodedJSON() -> String {
        let enc = JSONEncoder()
        enc.outputFormatting = [.sortedKeys]
        guard let data = try? enc.encode(self) else { return "{}" }
        return String(data: data, encoding: .utf8) ?? "{}"
    }

    /// Cópia para começar uma versão NOVA a partir desta: leva os valores de
    /// regulagem e limpa o que é da versão (número, o que mudou, quem, origem).
    /// As médias antigas do cadastro NÃO vão (a versão fala por roda).
    public func copiaParaNovaVersao() -> RegulagemValores {
        var v = self
        v.regulagemVersao = nil
        v.oQueMudou = nil
        v.reguladoPor = nil
        v.origem = nil
        v.cambagemDianteira = nil
        v.cambagemTraseira = nil
        v.convergenciaTraseira = nil
        return v
    }

    // ─── Contas derivadas (nunca gravadas — saem dos valores por roda) ───

    private static func soma(_ a: Double?, _ b: Double?) -> Double? {
        guard let a, let b else { return nil }
        return a + b
    }
    private static func dif(_ a: Double?, _ b: Double?) -> Double? {
        guard let a, let b else { return nil }
        return abs(a - b)
    }

    public var convergenciaTotalDianteira: Double? { Self.soma(convergenciaDE, convergenciaDD) }
    public var convergenciaTotalTraseira: Double? { Self.soma(convergenciaTE, convergenciaTD) }
    /// Ângulo de impulso = metade da diferença das convergências traseiras
    /// (o que a alinhadora imprime no centro do eixo traseiro). Só a grandeza.
    public var anguloImpulso: Double? {
        guard let e = convergenciaTE, let d = convergenciaTD else { return nil }
        return abs(d - e) / 2
    }
    public var diferencaCaster: Double? { Self.dif(casterDE, casterDD) }
    public var diferencaCambagemDianteira: Double? { Self.dif(cambagemDE, cambagemDD) }
    public var diferencaCambagemTraseira: Double? { Self.dif(cambagemTE, cambagemTD) }

    /// Tem pelo menos um valor de alinhamento por roda?
    public var temAlinhamentoPorRoda: Bool {
        [casterDE, casterDD, cambagemDE, cambagemDD, cambagemTE, cambagemTD,
         convergenciaDE, convergenciaDD, convergenciaTE, convergenciaTD].contains { $0 != nil }
    }
}

// MARK: - Catálogo de campos (rótulo + formato) — usado na diferença e na tela

public struct CampoRegulagem: Identifiable {
    public enum Tipo { case angulo, numero(String), inteiro(String), texto }
    public let id: String
    public let grupo: String
    public let rotulo: String
    public let tipo: Tipo
    let ler: (RegulagemValores) -> Any?

    public func texto(_ v: RegulagemValores) -> String? {
        switch tipo {
        case .angulo:
            guard let d = ler(v) as? Double else { return nil }
            return Angulo.formatar(d)
        case .numero(let unidade):
            guard let d = ler(v) as? Double else { return nil }
            let n = d == d.rounded() ? String(Int(d)) : String(format: "%.1f", d).replacingOccurrences(of: ".", with: ",")
            return unidade.isEmpty ? n : "\(n) \(unidade)"
        case .inteiro(let unidade):
            guard let i = ler(v) as? Int else { return nil }
            return unidade.isEmpty ? "\(i)" : "\(i) \(unidade)"
        case .texto:
            guard let s = (ler(v) as? String)?.trimmingCharacters(in: .whitespacesAndNewlines),
                  !s.isEmpty else { return nil }
            return s
        }
    }

    public static let todos: [CampoRegulagem] = [
        .init(id: "caster_de", grupo: "Alinhamento", rotulo: "Cáster diant. esq.", tipo: .angulo, ler: { $0.casterDE }),
        .init(id: "caster_dd", grupo: "Alinhamento", rotulo: "Cáster diant. dir.", tipo: .angulo, ler: { $0.casterDD }),
        .init(id: "cambagem_de", grupo: "Alinhamento", rotulo: "Cambagem diant. esq.", tipo: .angulo, ler: { $0.cambagemDE }),
        .init(id: "cambagem_dd", grupo: "Alinhamento", rotulo: "Cambagem diant. dir.", tipo: .angulo, ler: { $0.cambagemDD }),
        .init(id: "cambagem_te", grupo: "Alinhamento", rotulo: "Cambagem tras. esq.", tipo: .angulo, ler: { $0.cambagemTE }),
        .init(id: "cambagem_td", grupo: "Alinhamento", rotulo: "Cambagem tras. dir.", tipo: .angulo, ler: { $0.cambagemTD }),
        .init(id: "convergencia_de", grupo: "Alinhamento", rotulo: "Convergência diant. esq.", tipo: .angulo, ler: { $0.convergenciaDE }),
        .init(id: "convergencia_dd", grupo: "Alinhamento", rotulo: "Convergência diant. dir.", tipo: .angulo, ler: { $0.convergenciaDD }),
        .init(id: "convergencia_te", grupo: "Alinhamento", rotulo: "Convergência tras. esq.", tipo: .angulo, ler: { $0.convergenciaTE }),
        .init(id: "convergencia_td", grupo: "Alinhamento", rotulo: "Convergência tras. dir.", tipo: .angulo, ler: { $0.convergenciaTD }),
        .init(id: "altura_dianteira", grupo: "Suspensão", rotulo: "Altura dianteira", tipo: .numero("mm"), ler: { $0.alturaDianteira }),
        .init(id: "altura_traseira", grupo: "Suspensão", rotulo: "Altura traseira", tipo: .numero("mm"), ler: { $0.alturaTraseira }),
        .init(id: "mola_dianteira", grupo: "Suspensão", rotulo: "Mola dianteira", tipo: .numero("kg/mm"), ler: { $0.molaDianteira }),
        .init(id: "mola_traseira", grupo: "Suspensão", rotulo: "Mola traseira", tipo: .numero("kg/mm"), ler: { $0.molaTraseira }),
        .init(id: "amort_comp_d", grupo: "Suspensão", rotulo: "Amortecedor diant. compressão", tipo: .inteiro("cliques"), ler: { $0.amortCompD }),
        .init(id: "amort_ret_d", grupo: "Suspensão", rotulo: "Amortecedor diant. retorno", tipo: .inteiro("cliques"), ler: { $0.amortRetD }),
        .init(id: "amort_comp_t", grupo: "Suspensão", rotulo: "Amortecedor tras. compressão", tipo: .inteiro("cliques"), ler: { $0.amortCompT }),
        .init(id: "amort_ret_t", grupo: "Suspensão", rotulo: "Amortecedor tras. retorno", tipo: .inteiro("cliques"), ler: { $0.amortRetT }),
        .init(id: "barra_dianteira", grupo: "Suspensão", rotulo: "Barra estabilizadora diant.", tipo: .texto, ler: { $0.barraDianteira }),
        .init(id: "barra_traseira", grupo: "Suspensão", rotulo: "Barra estabilizadora tras.", tipo: .texto, ler: { $0.barraTraseira }),
        .init(id: "pressao_de", grupo: "Pneus", rotulo: "Pressão fria diant. esq.", tipo: .numero("psi"), ler: { $0.pressaoDE }),
        .init(id: "pressao_dd", grupo: "Pneus", rotulo: "Pressão fria diant. dir.", tipo: .numero("psi"), ler: { $0.pressaoDD }),
        .init(id: "pressao_te", grupo: "Pneus", rotulo: "Pressão fria tras. esq.", tipo: .numero("psi"), ler: { $0.pressaoTE }),
        .init(id: "pressao_td", grupo: "Pneus", rotulo: "Pressão fria tras. dir.", tipo: .numero("psi"), ler: { $0.pressaoTD }),
        .init(id: "bias_freio_dianteiro", grupo: "Freio", rotulo: "Balanço de freio (diant.)", tipo: .numero("%"), ler: { $0.biasFreioDianteiro }),
    ]
}

// MARK: - Diferença entre duas versões

public struct DiferencaRegulagem: Equatable {
    public struct Item: Equatable {
        public let campoId: String
        public let rotulo: String
        public let antes: String?
        public let depois: String?
    }
    /// Valor existia nas duas e mudou.
    public var mudou: [Item] = []
    /// Não tinha valor antes e passou a ter (medido/definido agora).
    public var novo: [Item] = []
    /// Tinha valor antes e esta versão não registrou (não medido agora).
    public var naoMedido: [Item] = []
    /// O pneu da versão mudou (ids).
    public var pneuMudou: Bool = false

    public var vazia: Bool { mudou.isEmpty && novo.isEmpty && naoMedido.isEmpty && !pneuMudou }

    public static func entre(_ a: RegulagemValores, _ b: RegulagemValores) -> DiferencaRegulagem {
        var d = DiferencaRegulagem()
        for c in CampoRegulagem.todos {
            let x = c.texto(a), y = c.texto(b)
            switch (x, y) {
            case let (x?, y?) where x != y: d.mudou.append(.init(campoId: c.id, rotulo: c.rotulo, antes: x, depois: y))
            case (nil, let y?): d.novo.append(.init(campoId: c.id, rotulo: c.rotulo, antes: nil, depois: y))
            case (let x?, nil): d.naoMedido.append(.init(campoId: c.id, rotulo: c.rotulo, antes: x, depois: nil))
            default: break
            }
        }
        d.pneuMudou = (a.pneuId ?? "") != (b.pneuId ?? "")
        return d
    }
}

// MARK: - Versão (leitura de `configuracoes`)

public struct RegulagemVersao: Identifiable, Equatable {
    public let id: String
    /// 0 = Setup base do cadastro; 1, 2, 3… = versões desta função.
    public let numero: Int
    public let nome: String
    public let dataMs: Int64
    public let valores: RegulagemValores
    public var ehSetupBase: Bool { numero == 0 }
    public var rotuloNumero: String { ehSetupBase ? "Base" : "V\(numero)" }
}

// MARK: - Desempenho de uma versão (tabela `regulagem_avaliacoes`, local + nuvem)

public enum EquilibrioCurva: String, CaseIterable, Codable {
    case frente, neutro, traseira
    public var rotulo: String {
        switch self {
        case .frente: return "Sai de frente"
        case .neutro: return "Neutro"
        case .traseira: return "Sai de traseira"
        }
    }
}

public struct TemperaturaRoda: Codable, Equatable {
    public var interna: Double?
    public var meio: Double?
    public var externa: Double?
    public var psiQuente: Double?
    enum CodingKeys: String, CodingKey {
        case interna = "int", meio, externa = "ext", psiQuente = "psi_quente"
    }
    public init(interna: Double? = nil, meio: Double? = nil, externa: Double? = nil, psiQuente: Double? = nil) {
        self.interna = interna; self.meio = meio; self.externa = externa; self.psiQuente = psiQuente
    }
    /// Dentro menos fora (°C). Só a conta — a leitura é do engenheiro.
    public var dentroMenosFora: Double? {
        guard let i = interna, let e = externa else { return nil }
        return i - e
    }
    public var vazia: Bool { interna == nil && meio == nil && externa == nil && psiQuente == nil }
}

public struct TemperaturasPneu: Codable, Equatable {
    public var de = TemperaturaRoda()
    public var dd = TemperaturaRoda()
    public var te = TemperaturaRoda()
    public var td = TemperaturaRoda()
    public init() {}
    public var vazia: Bool { de.vazia && dd.vazia && te.vazia && td.vazia }

    public static func decode(_ json: String?) -> TemperaturasPneu {
        guard let json, let data = json.data(using: .utf8) else { return TemperaturasPneu() }
        return (try? JSONDecoder().decode(TemperaturasPneu.self, from: data)) ?? TemperaturasPneu()
    }
    public func encodedJSON() -> String? {
        if vazia { return nil }
        let enc = JSONEncoder()
        enc.outputFormatting = [.sortedKeys]
        guard let data = try? enc.encode(self) else { return nil }
        return String(data: data, encoding: .utf8)
    }
}

public struct RegulagemAvaliacao: Codable, FetchableRecord, PersistableRecord, Identifiable, Equatable {
    public var id: String
    public var timeId: String
    public var carroId: String
    public var configuracaoId: String
    public var data: Int64
    public var pista: String?
    public var eventoId: String?
    /// Stint real (sessoes.id) de onde sai o melhor tempo medido, se ligado.
    public var sessaoId: String?
    public var pneuId: String?
    public var piloto: String?
    /// Tempo digitado (cronômetro/transponder). Vence o do stint ligado.
    public var melhorVoltaMs: Int64?
    public var mediaVoltaMs: Int64?
    public var voltas: Int?
    /// Notas 1…5 (1 = muito ruim · 5 = muito bom).
    public var notaCurva: Int?
    public var notaReta: Int?
    public var notaFrenagem: Int?
    public var notaAceleracao: Int?
    public var textoCurva: String?
    public var textoReta: String?
    public var textoFrenagem: String?
    public var textoAceleracao: String?
    public var equilibrioEntrada: String?
    public var equilibrioMeio: String?
    public var equilibrioSaida: String?
    public var temperaturasPneu: String?
    public var observacao: String?
    public var registradoPor: String?
    public var createdAt: Int64
    public var updatedAt: Int64
    public var syncedAt: Int64?

    public static let databaseTableName = "regulagem_avaliacoes"
    enum CodingKeys: String, CodingKey {
        case id
        case timeId = "time_id"
        case carroId = "carro_id"
        case configuracaoId = "configuracao_id"
        case data
        case pista
        case eventoId = "evento_id"
        case sessaoId = "sessao_id"
        case pneuId = "pneu_id"
        case piloto
        case melhorVoltaMs = "melhor_volta_ms"
        case mediaVoltaMs = "media_volta_ms"
        case voltas
        case notaCurva = "nota_curva"
        case notaReta = "nota_reta"
        case notaFrenagem = "nota_frenagem"
        case notaAceleracao = "nota_aceleracao"
        case textoCurva = "texto_curva"
        case textoReta = "texto_reta"
        case textoFrenagem = "texto_frenagem"
        case textoAceleracao = "texto_aceleracao"
        case equilibrioEntrada = "equilibrio_entrada"
        case equilibrioMeio = "equilibrio_meio"
        case equilibrioSaida = "equilibrio_saida"
        case temperaturasPneu = "temperaturas_pneu"
        case observacao
        case registradoPor = "registrado_por"
        case createdAt = "created_at"
        case updatedAt = "updated_at"
        case syncedAt = "synced_at"
    }

    public init(id: String = UUID().uuidString.lowercased(), timeId: String, carroId: String,
                configuracaoId: String, data: Int64 = DB.nowMs(),
                createdAt: Int64 = DB.nowMs(), updatedAt: Int64 = DB.nowMs()) {
        self.id = id; self.timeId = timeId; self.carroId = carroId
        self.configuracaoId = configuracaoId; self.data = data
        self.createdAt = createdAt; self.updatedAt = updatedAt
    }

    public var temperaturas: TemperaturasPneu { TemperaturasPneu.decode(temperaturasPneu) }
}

/// Stint real do carro (para ligar o desempenho ao tempo medido).
public struct StintDoCarro: Identifiable, Equatable {
    public let id: String
    public let dataMs: Int64
    public let voltas: Int
    public let melhorVoltaMs: Int64?
}

/// Avaliação + melhor tempo do stint ligado (quando houver).
public struct AvaliacaoComTempo: Identifiable, Equatable {
    public let avaliacao: RegulagemAvaliacao
    public let melhorDoStintMs: Int64?
    public var id: String { avaliacao.id }
    /// O digitado vence; sem ele, vale o medido no stint ligado.
    public var melhorVoltaMs: Int64? { avaliacao.melhorVoltaMs ?? melhorDoStintMs }
}

// MARK: - Banco

public enum RegulagemDB {
    /// Todas as versões do carro, da base (0) até a mais nova.
    public static func versoes(_ db: Database, carroId: String) throws -> [RegulagemVersao] {
        let linhas = try Configuracao
            .filter(Column("carro_id") == carroId)
            .order(Column("created_at").asc)
            .fetchAll(db)
        var out: [RegulagemVersao] = []
        for c in linhas {
            let v = RegulagemValores.decode(from: c.overrides)
            // Sem número de versão = configuração do CADASTRO (Setup base) →
            // número 0. Se houver mais de uma (ex.: cópia vinda de outro
            // aparelho), todas ficam como "Base" e nunca roubam o número de
            // uma versão desta função.
            let numero = v.regulagemVersao ?? 0
            out.append(RegulagemVersao(
                id: c.id, numero: numero,
                nome: c.nome?.trimmingCharacters(in: .whitespaces).isEmpty == false ? c.nome! : (numero == 0 ? "Setup base" : "V\(numero)"),
                dataMs: c.dataAplicacao ?? c.createdAt, valores: v))
        }
        return out.sorted { ($0.numero, $0.dataMs) < ($1.numero, $1.dataMs) }
    }

    public static func proximoNumero(_ db: Database, carroId: String) throws -> Int {
        (try versoes(db, carroId: carroId).map(\.numero).max() ?? 0) + 1
    }

    /// Cria a versão NOVA (linha nova em `configuracoes`) e enfileira pra
    /// nuvem como qualquer configuração. Nunca mexe nas versões anteriores.
    @discardableResult
    public static func criarVersao(_ db: Database, id: String = UUID().uuidString.lowercased(),
                                   timeId: String, carroId: String, nome: String?,
                                   dataMs: Int64, valores: RegulagemValores,
                                   numero: Int? = nil) throws -> RegulagemVersao {
        let n = try numero ?? proximoNumero(db, carroId: carroId)
        var v = valores
        v.regulagemVersao = n
        let nomeFinal = nome?.trimmingCharacters(in: .whitespacesAndNewlines).nilSeVazio ?? "V\(n)"
        let agora = DB.nowMs()
        let conf = Configuracao(id: id, timeId: timeId, carroId: carroId, nome: nomeFinal,
                                dataAplicacao: dataMs, overrides: v.encodedJSON(),
                                temperaturaIdealRange: nil, createdAt: agora, updatedAt: agora, syncedAt: nil)
        try conf.insert(db)
        try SyncQueue.enqueueRecord(db, tableName: "configuracoes", rowId: id, op: .insert, record: conf)
        return RegulagemVersao(id: id, numero: n, nome: nomeFinal, dataMs: dataMs, valores: v)
    }

    /// Corrige uma versão desta função (erro de digitação). O Setup base é
    /// do Cadastro: aqui ele é recusado.
    public static func corrigirVersao(_ db: Database, id: String, nome: String?, dataMs: Int64,
                                      valores: RegulagemValores) throws {
        guard var conf = try Configuracao.fetchOne(db, key: id) else { return }
        let atual = RegulagemValores.decode(from: conf.overrides)
        guard let n = atual.regulagemVersao else { throw ErroRegulagem.setupBaseEhDoCadastro }
        var v = valores
        v.regulagemVersao = n
        conf.nome = nome?.trimmingCharacters(in: .whitespacesAndNewlines).nilSeVazio ?? "V\(n)"
        conf.dataAplicacao = dataMs
        conf.overrides = v.encodedJSON()
        conf.updatedAt = DB.nowMs()
        conf.syncedAt = nil
        try conf.update(db)
        try SyncQueue.enqueueRecord(db, tableName: "configuracoes", rowId: id, op: .update, record: conf)
    }

    public enum ErroRegulagem: Error, LocalizedError {
        case setupBaseEhDoCadastro
        public var errorDescription: String? {
            "O Setup base se edita no Cadastro do carro. Aqui, crie uma versão nova."
        }
    }

    /// Último valor CONHECIDO de um campo até a versão `ate` (inclusive),
    /// e em qual versão ele foi registrado — pra mostrar "não medido nesta
    /// versão · última leitura V1: -0°30'" sem inventar valor.
    public static func ultimoConhecido(_ versoes: [RegulagemVersao], campo: CampoRegulagem,
                                       ate numero: Int) -> (versao: RegulagemVersao, texto: String)? {
        for v in versoes.filter({ $0.numero <= numero }).sorted(by: { $0.numero > $1.numero }) {
            if let t = campo.texto(v.valores) { return (v, t) }
        }
        return nil
    }

    // ─── Desempenho ───

    public static func salvarAvaliacao(_ db: Database, _ a: RegulagemAvaliacao) throws {
        var c = a
        c.updatedAt = DB.nowMs()
        c.syncedAt = nil
        let jaExistia = try RegulagemAvaliacao.exists(db, key: c.id)
        try c.save(db)
        // Sobe pra nuvem como qualquer dado do time (outros celulares leem).
        try SyncQueue.enqueueRecord(db, tableName: RegulagemAvaliacao.databaseTableName, rowId: c.id,
                                    op: jaExistia ? .update : .insert, record: c)
    }

    public static func avaliacoes(_ db: Database, carroId: String) throws -> [AvaliacaoComTempo] {
        let lista = try RegulagemAvaliacao
            .filter(Column("carro_id") == carroId)
            .order(Column("data").desc)
            .fetchAll(db)
        return try lista.map { a in
            AvaliacaoComTempo(avaliacao: a, melhorDoStintMs: try a.sessaoId.flatMap { try melhorVoltaDoStint(db, sessaoId: $0) })
        }
    }

    public static func melhorVoltaDoStint(_ db: Database, sessaoId: String) throws -> Int64? {
        try Int64.fetchOne(db, sql: """
            SELECT MIN(tempo_ms) FROM voltas
            WHERE sessao_id = ? AND valida = 1 AND tempo_ms IS NOT NULL AND tempo_ms > 0
            """, arguments: [sessaoId])
    }

    public static func stintsDoCarro(_ db: Database, carroId: String, limite: Int = 40) throws -> [StintDoCarro] {
        let rows = try Row.fetchAll(db, sql: """
            SELECT s.id AS id,
                   COALESCE(s.data_inicio, s.created_at) AS d,
                   (SELECT COUNT(*) FROM voltas v WHERE v.sessao_id = s.id) AS n,
                   (SELECT MIN(tempo_ms) FROM voltas v
                     WHERE v.sessao_id = s.id AND v.valida = 1 AND v.tempo_ms IS NOT NULL AND v.tempo_ms > 0) AS melhor
            FROM sessoes s
            WHERE s.carro_id = ?
            ORDER BY d DESC
            LIMIT ?
            """, arguments: [carroId, limite])
        return rows.map { r in
            StintDoCarro(id: r["id"], dataMs: r["d"], voltas: r["n"], melhorVoltaMs: r["melhor"])
        }
    }
}

// MARK: - Dados reais de 07/10/2026 do carro Bolinha (Celta de corrida)

/// Registro do alinhamento de 07/10/2026 (pedido do Flávio no chat, com as
/// fotos da alinhadora). Só entra o que FOI medido ou informado — o resto
/// fica vazio ("não medido"). Ids fixos: rodar de novo não duplica.
public enum RegulagemImportacao {
    public static let idAntes = "b6f1c2a4-0710-4a1e-9c51-0a1b2c3d1634"
    public static let idDepois = "b6f1c2a4-0710-4a1e-9c51-0a1b2c3d1705"

    /// Carro que recebe os dados: o apelido "Bolinha" (Celta de corrida).
    public static func ehBolinha(_ apelido: String?) -> Bool {
        (apelido ?? "").trimmingCharacters(in: .whitespacesAndNewlines)
            .folding(options: [.caseInsensitive, .diacriticInsensitive], locale: Locale(identifier: "pt_BR"))
            == "bolinha"
    }

    static func ms(_ h: Int, _ m: Int, _ s: Int) -> Int64 {
        var cal = Calendar(identifier: .gregorian)
        cal.timeZone = TimeZone(identifier: "America/Sao_Paulo")!
        let d = cal.date(from: DateComponents(year: 2026, month: 10, day: 7, hour: h, minute: m, second: s))!
        return Int64(d.timeIntervalSince1970 * 1000)
    }

    public static var antes: RegulagemValores {
        var v = RegulagemValores()
        v.casterDE = Angulo.parse("-0°30'")
        v.casterDD = Angulo.parse("0°54'")
        v.cambagemDE = Angulo.parse("-5°48'")
        v.cambagemDD = Angulo.parse("-5°42'")
        v.convergenciaDE = Angulo.parse("-0°09'")
        v.convergenciaDD = Angulo.parse("-0°06'")
        v.origem = "medido"
        v.reguladoPor = "Alinhadora Visualiner Pro32 (tabela GM Celta 2014)"
        v.oQueMudou = "Medição ANTES do alinhamento de 07/10/2026 (tela da alinhadora, 16:34). Só a dianteira foi fotografada; a traseira de antes não foi registrada. Cáster esquerdo fora da faixa de fábrica (0°50' a 2°50')."
        return v
    }

    public static var depois: RegulagemValores {
        var v = RegulagemValores()
        v.cambagemDE = Angulo.parse("-5°00'")
        v.cambagemDD = Angulo.parse("-5°00'")
        v.cambagemTE = Angulo.parse("-1°42'")
        v.cambagemTD = Angulo.parse("-1°48'")
        v.convergenciaTE = Angulo.parse("0°09'")
        v.convergenciaTD = Angulo.parse("0°15'")
        v.origem = "misto"
        v.reguladoPor = "Alinhadora Visualiner Pro32 (tabela GM Celta 2014)"
        v.oQueMudou = "Alinhamento de 07/10/2026. Traseira medida na folha impressa (17:05): convergência total 0°24', ângulo de impulso 0°03'. Dianteira: cambagem de -5° informada (não veio na foto) — o kit atual não permite menos que -5°. Cáster e convergência dianteira depois do alinhamento: não informados."
        return v
    }

    /// As duas versões de 07/10 EXATAMENTE como a nuvem as guarda (migration
    /// 0054): o `overrides` sai deste código — a prova REG-NUVEM-01 confere
    /// que a migration traz o mesmo texto, letra por letra.
    public struct LinhaNuvem: Equatable {
        public let id: String
        public let nome: String
        public let dataMs: Int64
        public let overrides: String
    }

    public static var linhasNuvem: [LinhaNuvem] {
        var a = antes; a.regulagemVersao = 1
        var d = depois; d.regulagemVersao = 2
        return [
            LinhaNuvem(id: idAntes, nome: "Antes do alinhamento · 07/10", dataMs: ms(16, 34, 26), overrides: a.encodedJSON()),
            LinhaNuvem(id: idDepois, nome: "Alinhamento 07/10 · cambagem diant. -5°", dataMs: ms(17, 5, 40), overrides: d.encodedJSON()),
        ]
    }

    /// Insere as duas versões de 07/10 no carro, se ainda não estiverem lá.
    /// Só no modo de teste (simulador/provas): no app real elas vêm da nuvem.
    /// Devolve quantas inseriu (0 = já estavam).
    @discardableResult
    public static func bolinha20261007(_ db: Database, timeId: String, carroId: String) throws -> Int {
        var n = 0
        if try Configuracao.fetchOne(db, key: idAntes) == nil {
            try RegulagemDB.criarVersao(db, id: idAntes, timeId: timeId, carroId: carroId,
                                        nome: linhasNuvem[0].nome,
                                        dataMs: linhasNuvem[0].dataMs, valores: antes)
            n += 1
        }
        if try Configuracao.fetchOne(db, key: idDepois) == nil {
            try RegulagemDB.criarVersao(db, id: idDepois, timeId: timeId, carroId: carroId,
                                        nome: linhasNuvem[1].nome,
                                        dataMs: linhasNuvem[1].dataMs, valores: depois)
            n += 1
        }
        return n
    }
}

private extension String {
    var nilSeVazio: String? { isEmpty ? nil : self }
}
