// CurvaInteira.swift — o pacote da «Curva inteira», a TELA ÚNICA da visão Ponto ideal (11/11/2026).
// Espelho do analisarCurvaInteira() de web/command-box/cerebro/cerebro-curva-inteira.js, que o cérebro do app manda em
// `curva` junto do pacote do Ponto ideal (tools/entrada-cerebro.js: curvaInteiraDoPacote sobre a mesma página e a mesma
// Frenagem — o mesmo que a TV do navegador faz em htmlPontoIdeal). Só o que a tela desenha; o resto do pacote (séries de
// velocidade, mapa das pernas) é ignorado na decodificação. A CONTA não mora aqui.
// Arquivo à parte (sem SwiftUI nem JavaScriptCore) para a prova de decodificação rodar fora do app, com o pacote real.

import Foundation

struct CurvaInteira: Decodable {
    struct Soma: Decodable { let n: Int; let freada: Double; let meio: Double; let saida: Double; let total: Double }
    /// uma das 3 maiores perdas da volta (onde focar no próximo stint)
    struct Foco: Decodable { let i: Int; let nome: String; let perna: String; let s: Double; let acao: String }
    struct Pernas: Decodable { let freada: Double; let meio: Double; let saida: Double }
    /// o pedaço que mais custa na curva escolhida, com a leitura
    struct Elo: Decodable { let perna: String; let acao: String }
    /// IDEAL TEÓRICO da curva: repasse do gIdeal do Ponto ideal (vale | aprendendo | sem topo)
    struct Ideal: Decodable {
        struct Ultima: Decodable { let volta: Int; let g: Double?; let onde: String?; let ganhoKmh: Double? }
        let vale: Bool; let n: Int?; let minimo: Int?; let motivo: String?
        let gTopo: Double?; let kmhTopo: Double?; let faixa: [Double]?; let ultima: Ultima?
    }
    struct Marco: Decodable { let m: Double; let kmh: Double?; let f: Double?; let fsLinha: Double? }
    struct Marcos: Decodable { let pisou: Marco; let pico: Marco?; let soltou: Marco; let minima: Marco? }
    struct Medidas: Decodable { let picoF: Double?; let freioS: Double?; let ataqueS: Double? }
    /// a passagem contra a melhor (diferenças); só nas comparadas
    struct VsRef: Decodable { let pisouM: Double?; let foraDoPonto: Bool?; let picoF: Double?; let freioS: Double?; let ataqueS: Double?; let minimaKmh: Double? }
    /// série da força: m da linha de entrada e a forma alisada `fs` (G)
    struct Pt: Decodable { let m: Double; let fs: Double? }
    struct Passagem: Decodable { let volta: Int; let ref: Bool; let marcos: Marcos; let medidas: Medidas; let pts: [Pt]; let vsRef: VsRef? }
    struct Igual: Decodable { let m: Double; let s: Double; let kmh: Double }
    struct Guias: Decodable { let freioF: Double; let soltouF: Double; let alisaM: Double? }
    struct Freada: Decodable {
        let deM: Double; let ateM: Double; let fMax: Double?
        let guias: Guias; let igual: Igual; let feita: Int?; let passagens: [Passagem]
    }
    struct Trecho: Decodable {
        let i: Int; let nome: String; let ok: Bool; let motivo: String?
        let tipica: Pernas?; let elo: Elo?; let comparadas: [Int]?; let regra: Bool?; let validas: Int?
        let freada: Freada?; let ideal: Ideal?
    }
    let ok: Bool
    let motivo: String?
    let igualS: Double?
    let minimo: Int?
    let nComparadas: Int?
    let trechos: [Trecho]
    let top: [Foco]?
    let soma: Soma?
    /// ROLAGEM · onde focar: o MESMO ranking que o Ponto ideal repassa (PontoIdeal.Rolagem).
    /// 11/11 (rolagem PONDERADA pela força lateral, cerebro-frenagem-trecho.js): medianaS / somaS = só a rolagem que CUSTA;
    /// medianaTotalS / somaTotalS = a rolagem toda (a diferença é o carro apontando na força lateral, sem custo); ponderada = true.
    let rolagem: Rolagem?
    struct Rolagem: Decodable {
        struct Ult: Decodable { let volta: Int; let s: Double? }
        struct Curva: Decodable { let i: Int; let nome: String; let medianaS: Double?; let medianaTotalS: Double?; let nivel: String?; let ultima: Ult? }
        let ok: Bool; let porCurva: [Curva]; let somaS: Double?; let somaTotalS: Double?; let ponderada: Bool?; let metaS: Double; let perdaS: Double
    }

    enum Chave: String, CodingKey { case ok, motivo, igualS, minimo, nComparadas, trechos, top, soma, rolagem }
    init(from decoder: Decoder) throws {
        let c = try decoder.container(keyedBy: Chave.self)
        ok = try c.decode(Bool.self, forKey: .ok)
        motivo = try c.decodeIfPresent(String.self, forKey: .motivo)
        igualS = try c.decodeIfPresent(Double.self, forKey: .igualS)
        minimo = try c.decodeIfPresent(Int.self, forKey: .minimo)
        nComparadas = try c.decodeIfPresent(Int.self, forKey: .nComparadas)
        trechos = try c.decodeIfPresent([Trecho].self, forKey: .trechos) ?? []
        top = try c.decodeIfPresent([Foco].self, forKey: .top)
        soma = try c.decodeIfPresent(Soma.self, forKey: .soma)
        rolagem = try? c.decodeIfPresent(Rolagem.self, forKey: .rolagem)
    }
}
