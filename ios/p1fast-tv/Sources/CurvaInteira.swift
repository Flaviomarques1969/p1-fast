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
    /// série da força: m da linha de entrada e a forma `fs` (G; desde 11/11 a mediana de 5 leituras, antes a média de 12 m)
    struct Pt: Decodable { let m: Double; let fs: Double? }
    /// LINHA DO TEMPO da freada (11/11, repasse do `tempo` da Frenagem): a força em décimos de segundo e os marcos TIROU O PÉ
    /// (inferido) · TOQUE · PISOU · PICO · SOLTOU em segundos contados do «tirou o pé» (s) e o metro de cada um (m)
    struct Tempo: Decodable {
        /// kmh: só o TIROU O PÉ traz (11/11, 62a800f4a: a velocidade da MESMA leitura, pelo GPS/RaceBox; depois virá da FT470)
        struct Marco: Decodable { let s: Double; let m: Double?; let kmh: Double? }
        struct Marcos: Decodable { let tirouPe: Marco?; let toque: Marco?; let pisou: Marco?; let pico: Marco?; let soltou: Marco? }
        /// um décimo: s = começo do décimo, f = força média daquele décimo (nil = décimo sem leitura), m = metro médio
        struct Decimo: Decodable { let s: Double; let f: Double?; let m: Double? }
        let marcos: Marcos; let linha: [Decimo]; let deS: Double; let ateS: Double; let decimoS: Double?
        /// 11/11: metros do TIROU O PÉ ao PISOU (conta do cérebro, cerebro-frenagem-trecho.js); nil = sem um dos dois
        let peFreioM: Double?
    }
    struct Passagem: Decodable {
        let volta: Int; let ref: Bool; let marcos: Marcos; let medidas: Medidas; let pts: [Pt]; let vsRef: VsRef?
        /// 11/11: a linha do tempo (nil em pacote antigo, ou se a Frenagem não achou os instantes)
        let tempo: Tempo?
        enum Chave: String, CodingKey { case volta, ref, marcos, medidas, pts, vsRef, tempo }
        init(from decoder: Decoder) throws {
            let c = try decoder.container(keyedBy: Chave.self)
            volta = try c.decode(Int.self, forKey: .volta)
            ref = try c.decode(Bool.self, forKey: .ref)
            marcos = try c.decode(Marcos.self, forKey: .marcos)
            medidas = try c.decode(Medidas.self, forKey: .medidas)
            pts = try c.decode([Pt].self, forKey: .pts)
            vsRef = try c.decodeIfPresent(VsRef.self, forKey: .vsRef)
            // a linha do tempo nunca derruba a passagem: sem ela, a vista Tempo diz que não tem
            tempo = try? c.decodeIfPresent(Tempo.self, forKey: .tempo)
        }
    }
    struct Igual: Decodable { let m: Double; let s: Double; let kmh: Double }
    /// guias da Frenagem: PISOU (freioF) · SOLTOU (soltouF) · 11/11: TOQUE (toqueF) · TIROU O PÉ (tirouF) · a forma = mediana de
    /// `filtroLeituras` leituras (alisaM = a média de 12 m de antes de 11/11, só em pacote antigo)
    struct Guias: Decodable { let freioF: Double; let soltouF: Double; let alisaM: Double?; let toqueF: Double?; let tirouF: Double?; let filtroLeituras: Int? }
    struct Freada: Decodable {
        let deM: Double; let ateM: Double; let fMax: Double?
        let guias: Guias; let igual: Igual; let feita: Int?; let passagens: [Passagem]
    }
    struct Trecho: Decodable {
        let i: Int; let nome: String; let ok: Bool; let motivo: String?
        let tipica: Pernas?; let elo: Elo?; let comparadas: [Int]?; let regra: Bool?; let validas: Int?
        let freada: Freada?; let ideal: Ideal?
        /// a volta de referência da curva (a MELHOR do formato da freada; 12/11: a linha MELHOR das voltas da rolagem)
        let refVolta: Int?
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
        /// as voltas da curva (11/11, painel p1fast-juntar-rolagem-fases-1950 = A): as MESMAS passagens válidas da mediana, em ordem de
        /// volta, com o tempo do trecho por fase e «custou X de Y s» (custaS = rolagem que custa, totalS = rolagem toda). Opcional:
        /// pacote de antes não traz e o painel segue sem o bloco.
        /// o tempo do trecho por fase (o mesmo `fases` da passagem da Frenagem; tipo próprio para este arquivo não depender do Cerebro.swift)
        struct Fases: Decodable { let chegando: Double?; let pressao: Double?; let trail: Double?; let rolagem: Double?; let acelerando: Double? }
        struct Volta: Decodable { let volta: Int; let custaS: Double?; let totalS: Double?; let nivel: String?; let intensidadeG: Double?; let fases: Fases?; let ultima: Bool? }
        struct Curva: Decodable { let i: Int; let nome: String; let medianaS: Double?; let medianaTotalS: Double?; let nivel: String?; let ultima: Ult?; let voltas: [Volta]? }
        let ok: Bool; let porCurva: [Curva]; let somaS: Double?; let somaTotalS: Double?; let ponderada: Bool?; let metaS: Double; let perdaS: Double
    }

    /// PLAY (11/11): o play de cada curva, na ordem de `trechos` (playDoTrecho da TV do navegador). Não vem dentro do pacote da
    /// Curva inteira: o cérebro manda ao lado (`play` na resposta do ponto), e a decodificação da resposta o guarda aqui — a
    /// Curva inteira e o play da MESMA versão andam juntos até a tela.
    var play: [PlayCurva]? = nil
    /// o play da curva `i` (o índice do trecho na pista), se ele existe e toca
    func playDa(_ i: Int) -> PlayCurva? { play?.first { $0.i == i && $0.ok } }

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

// MARK: - PLAY da curva (11/11)
// Espelho do playDaCurva() de web/command-box/cerebro/cerebro-curva-play.js: a janela (50 m antes da linha de entrada até 50 m
// depois da de saída) e, para a MELHOR e as comparadas, a passagem LEITURA A LEITURA do GPS da própria volta (s = segundos desde
// o começo da janela, m = metros da linha de entrada, f = força de freada, mediana de 5 leituras). A CONTA não mora aqui: só o
// relógio do play — ondeNoSegundo e segundoNoMetroDa, a cópia fiel das duas funções da web que a tela chama a cada quadro
// (a régua tests/node-smoke-tv-app-ponto-tela-unica.mjs compila estas duas e compara com as da web).

struct PlayCurva: Decodable {
    struct Pt: Decodable { let s: Double; let m: Double; let kmh: Double?; let f: Double? }
    /// um marco da Frenagem (o MESMO do desenho) com o segundo em que a passagem chegou a ele (nil = fora da janela)
    struct Marco: Decodable { let m: Double; let s: Double?; let kmh: Double?; let f: Double? }
    struct Marcos: Decodable { let pisou: Marco?; let pico: Marco?; let soltou: Marco?; let minima: Marco? }
    struct Passagem: Decodable { let volta: Int; let ref: Bool; let duracaoS: Double; let pts: [Pt]; let marcos: Marcos }
    let ok: Bool; let motivo: String?; let i: Int?; let nome: String?
    let deM: Double?; let ateM: Double?; let entradaM: Double?; let saidaM: Double?
    let fMax: Double?; let kmhMin: Double?; let kmhMax: Double?
    let passagens: [Passagem]
}

/// onde a passagem está no segundo `s` do play (ondeNoSegundo da web): k = a leitura de antes; chegou = passou do fim da janela
struct OndeNoPlay: Equatable { let s: Double; let m: Double; let kmh: Double?; let f: Double?; let k: Int; let chegou: Bool }

/// Math.round do JavaScript (meio arredonda para cima, inclusive nos negativos)
private func r2js(_ v: Double) -> Double { (v * 100 + 0.5).rounded(.down) / 100 }

extension PlayCurva.Passagem {
    /// ondeNoSegundo(passagem, s) da web
    func onde(noSegundo s: Double) -> OndeNoPlay {
        let p0 = pts[0], pn = pts[pts.count - 1]
        if s <= 0 { return OndeNoPlay(s: p0.s, m: p0.m, kmh: p0.kmh, f: p0.f, k: 0, chegou: false) }
        if s >= duracaoS { return OndeNoPlay(s: pn.s, m: pn.m, kmh: pn.kmh, f: pn.f, k: pts.count - 1, chegou: true) }
        var lo = 0, hi = pts.count - 1
        while hi - lo > 1 { let md = (lo + hi) >> 1; if pts[md].s <= s { lo = md } else { hi = md } }
        let a = pts[lo], b = pts[hi], fr = b.s > a.s ? (s - a.s) / (b.s - a.s) : 0
        func mix(_ x: Double?, _ y: Double?) -> Double? { guard let x, let y else { return fr < 0.5 ? x : y }; return x + (y - x) * fr }
        return OndeNoPlay(s: s, m: mix(a.m, b.m)!, kmh: mix(a.kmh, b.kmh), f: mix(a.f, b.f), k: lo, chegou: false)
    }
    /// segundoNoMetroDa(passagem, m) da web: o segundo em que a passagem passou pelo metro m (nil fora da janela)
    func segundo(noMetro m: Double?) -> Double? {
        guard let m, let p0 = pts.first, let pn = pts.last, m >= p0.m, m <= pn.m else { return nil }
        for k in 1..<max(1, pts.count) {
            let a = pts[k - 1], b = pts[k]
            if m >= a.m && m <= b.m { return r2js(b.m > a.m ? a.s + (b.s - a.s) * (m - a.m) / (b.m - a.m) : a.s) }
        }
        return nil
    }
}

// 22/11 item D (painel p1fast-desempenho-appletv-1241): os pacotes podem ser COMPARADOS («mudou ou não?») — o modelo só
// avisa as telas quando o valor muda e cada tela só se refaz quando o dado DELA muda (.equatable() em TelaVisoes.swift).
// Comparação gerada pelo Swift, campo a campo; declarada aqui no fim para não mexer nas declarações (as catracas as leem).
extension CurvaInteira: Equatable {}
extension CurvaInteira.Soma: Equatable {}
extension CurvaInteira.Foco: Equatable {}
extension CurvaInteira.Pernas: Equatable {}
extension CurvaInteira.Elo: Equatable {}
extension CurvaInteira.Ideal: Equatable {}
extension CurvaInteira.Ideal.Ultima: Equatable {}
extension CurvaInteira.Marco: Equatable {}
extension CurvaInteira.Marcos: Equatable {}
extension CurvaInteira.Medidas: Equatable {}
extension CurvaInteira.VsRef: Equatable {}
extension CurvaInteira.Pt: Equatable {}
extension CurvaInteira.Tempo: Equatable {}
extension CurvaInteira.Tempo.Marco: Equatable {}
extension CurvaInteira.Tempo.Marcos: Equatable {}
extension CurvaInteira.Tempo.Decimo: Equatable {}
extension CurvaInteira.Passagem: Equatable {}
extension CurvaInteira.Igual: Equatable {}
extension CurvaInteira.Guias: Equatable {}
extension CurvaInteira.Freada: Equatable {}
extension CurvaInteira.Trecho: Equatable {}
extension CurvaInteira.Rolagem: Equatable {}
extension CurvaInteira.Rolagem.Ult: Equatable {}
extension CurvaInteira.Rolagem.Fases: Equatable {}
extension CurvaInteira.Rolagem.Volta: Equatable {}
extension CurvaInteira.Rolagem.Curva: Equatable {}
extension PlayCurva: Equatable {}
extension PlayCurva.Pt: Equatable {}
extension PlayCurva.Marco: Equatable {}
extension PlayCurva.Marcos: Equatable {}
extension PlayCurva.Passagem: Equatable {}
