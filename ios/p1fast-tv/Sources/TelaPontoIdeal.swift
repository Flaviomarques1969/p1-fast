// TelaPontoIdeal.swift — visão PONTO IDEAL de freada do app da Apple TV = a TELA ÚNICA (11/11/2026).
// Pedido dele (11/11 ~10h, ao ver a TV box): «mas na tv box está uma versão antiga totalmente desatualizada» — a visão da TV do
// navegador virou uma tela só em 10/11 18h15 («a função de calor não faz sentido como está nem o mapa da pista. pede excluir
// desta visão ponto ideal de freada. o que vc chama hoje de curva inteira. criando uma tela única.») e ganhou os botões
// «5 melhores» | «5 últimas» às ~21h45 («com a possibilidade de aplicar os dois. sendo que nos último 5 sempre fica a
// referência da melhor passagem.»; commit 192b9f20f).
// ESPELHO de web/command-box/curva-inteira-tela.js (htmlCurvaInteira, botoesDasVoltas, alternarModo): mesmo arranjo em 3
// colunas — ESQUERDA formato da freada (sólido em pé no tubo de vidro, melhor × feita, 5 números, ideal teórico); MEIO onde
// freou × quanto custou, curva rápida × saída forte e as passagens; DIREITA onde o tempo vaza e a rolagem —, mesmas cores,
// mesmos textos, mesmas regras de exibição. A CONTA não mora aqui: `curva` é o pacote de analisarCurvaInteira e `ponto` o do
// Ponto ideal, os dois prontos do cérebro (tools/entrada-cerebro.js, a MESMA conta da TV do navegador).
// A tela antiga (camadas Calor | 5 melhores | 5 últimas | Ideal teórico + mapa da pista) está em
// .claude-exec/obra-tvbox-ponto-20261111/_versoes/TelaPontoIdeal-camadas-antes-20261111.swift.
// No controle remoto: deslizar nos botões das curvas já escolhe (o foco é a escolha); «5 melhores», «5 últimas» e as voltas da
// FEITA trocam ao apertar. `-ponto-modo cinco|ultimas` na abertura (simctl launch) liga só aquele botão — só para a prova.

import SwiftUI

// MARK: - cores e letras (as da casa, curva-inteira-tela.js)

private func rgb(_ r: Double, _ g: Double, _ b: Double, _ a: Double = 1) -> Color {
    Color(red: r / 255, green: g / 255, blue: b / 255).opacity(a)
}
private enum CI {
    static let verde = rgb(0x3F, 0xE0, 0x8C)      // a passagem de menor custo (a melhor dele)
    static let laranja = rgb(0xFF, 0x8C, 0x42)    // as passagens comparadas e o tempo perdido
    static let ouro = rgb(0xD4, 0xAF, 0x37)       // seleção
    static let ouroClaro = rgb(0xE8, 0xC7, 0x66)
    static let teorico = rgb(0xFF, 0x5A, 0x4E)    // SÓ o ideal teórico (Flávio 10/11 ~17h: «a cor tem de ser vermelha»)
    static let ceu = rgb(0x7D, 0xD3, 0xFC)        // as voltas que só estão nas últimas
    static let fundo = rgb(0x02, 0x03, 0x0A)
    static let t1 = rgb(245, 240, 224), t2 = rgb(245, 240, 224, 0.62), t3 = rgb(245, 240, 224, 0.38)
    static func t(_ a: Double) -> Color { rgb(245, 240, 224, a) }
    static func nivel(_ n: String?) -> Color { n == "normal" ? verde : n == "atencao" ? ouro : n == "perda" ? rgb(0xFF, 0x8A, 0x7A) : t2 }
    static let nivelNome = ["normal": "troca de pedal", "atencao": "atenção", "perda": "perda"]
}
private struct Tinta { let sombra: Color; let base: Color; let meio: Color; let claro: Color; let luz: Color }
private let TINTA_FEITA = Tinta(sombra: rgb(0x4A, 0x1F, 0x08), base: rgb(0xB4, 0x50, 0x1A), meio: rgb(0xFF, 0x8C, 0x42), claro: rgb(0xFF, 0xB7, 0x81), luz: rgb(0xFF, 0xEB, 0xDA))
private let TINTA_MELHOR = Tinta(sombra: rgb(0x0A, 0x46, 0x29), base: rgb(0x1B, 0x96, 0x56), meio: rgb(0x3F, 0xE0, 0x8C), claro: rgb(0x93, 0xF2, 0xC1), luz: rgb(0xE8, 0xFF, 0xF3))
private let PERNAS = ["freada", "meio", "saida"]
private let ROTULO_CURTO = ["freada": "FREADA", "meio": "MEIO", "saida": "SAÍDA"]
private let NOME_PERNA = ["freada": "freada", "meio": "meio", "saida": "saída + reta"]

private func sans(_ s: CGFloat, _ w: Font.Weight = .regular) -> Font { .system(size: s, weight: w) }
private func mono(_ s: CGFloat, _ w: Font.Weight = .regular) -> Font { .system(size: s, weight: w, design: .monospaced).monospacedDigit() }
/// n() da web: o número sem sinal, com vírgula
private func n(_ v: Double, _ casas: Int) -> String { String(format: "%.\(casas)f", abs(v)).replacingOccurrences(of: ".", with: ",") }
/// sg() da web: +0,70 / −0,09 (sinal sempre; menos tipográfico)
private func sg(_ v: Double, _ casas: Int) -> String { (v < 0 ? "−" : "+") + n(v, casas) }
/// metros com sinal (antes da linha de entrada = negativo)
private func mt(_ m: Double) -> String { (m < 0 ? "−" : "") + n(m, 0) }
/// «CURVA DA BRUXA» → «BRUXA»
private func curto(_ nome: String) -> String {
    nome.replacingOccurrences(of: #"^CURVA\s+(DA\s+|DO\s+)?"#, with: "", options: [.regularExpression, .caseInsensitive])
}
private func corDaPerda(_ s: Double, _ ig: Double) -> Color { s > ig ? CI.laranja : s < -ig ? CI.verde : CI.t2 }
private func lim(_ v: Double) -> Double { max(0, min(1, v)) }

// MARK: - os botões «5 melhores» | «5 últimas» (alternarModo de curva-inteira-tela.js)

/// os dois ligados = a tela aprovada (abre assim); só «5 melhores»; só «5 últimas» (com a melhor como referência). Nunca os dois
/// desligados: apertar o único ligado não o desliga.
struct ModoVoltas: Equatable {
    var cinco = true, ultimas = true
    /// abre com os dois; `-ponto-modo cinco|ultimas` (simctl launch) liga só aquele — só para a prova
    static func inicial() -> ModoVoltas {
        let m = UserDefaults.standard.string(forKey: "ponto-modo") ?? ""
        return m == "cinco" ? ModoVoltas(cinco: true, ultimas: false) : m == "ultimas" ? ModoVoltas(cinco: false, ultimas: true) : ModoVoltas()
    }
    func alternando(_ qual: String) -> ModoVoltas {
        guard qual == "cinco" || qual == "ultimas" else { return self }
        var nv = self
        if qual == "cinco" { nv.cinco.toggle() } else { nv.ultimas.toggle() }
        return nv.cinco || nv.ultimas ? nv : self
    }
}

// MARK: - o relógio do PLAY (11/11, curva-play-tela.js: estado, agoraS, parar, alternarPlay)

/// Pedido dele (11/11 ~11h27): «não é replay, é um play [...] quando dá play, ele vira pause [...] quando você clica no pause,
/// ele pausa e o botão vira play de novo». Um play só na tela; o tempo é o relógio do aparelho, em segundos (a web usa ms).
struct EstadoPlay: Equatable {
    var tocando = false
    var decorridoS = 0.0
    var inicio: Double? = nil
    /// tocando, ou pausado no meio (playAtivo da web): a camada do play fica na tela
    var ativo: Bool { tocando || decorridoS > 0 }
    /// o relógio do play agora (segundos desde o começo da janela)
    func agoraS(_ t: Double) -> Double { if tocando, let i = inicio { return t - i }; return decorridoS }
    /// volta à tela inteira
    mutating func parar() { tocando = false; decorridoS = 0; inicio = nil }
    /// liga/pausa (o que o aperto no botão faz): pausar guarda onde estava; outro PLAY continua dali
    mutating func alternar(_ t: Double) {
        if tocando { decorridoS = agoraS(t); tocando = false; inicio = nil }
        else { tocando = true; inicio = t - decorridoS }
    }
}
/// depois que as duas chegam, o último quadro fica 0,8 s antes de o play RECOMEÇAR do início (FIM_SEGURA_S da web)
private let FIM_SEGURA_S = 0.8
/// o segundo a desenhar (segundoDoPlay da web, commit 1955828c9 — ordem 11/11 12h2x: «deu play continua até apertar de novo
/// o pause»): anda no relógio real; passou do fim + 0,8 s, RECOMEÇA do zero, tocando — só o PAUSE para. A web reinicia o
/// relógio no quadro em que passa do fim; aqui o mesmo laço sai do relógio bruto (o resto da divisão pelo ciclo), sem mexer
/// em estado no meio do desenho. Nunca passa do fim.
func segundoDoPlay(_ bruto: Double, fimS: Double) -> Double {
    let ciclo = fimS + FIM_SEGURA_S
    guard ciclo > 0, bruto > 0 else { return 0 }
    return min(bruto.truncatingRemainder(dividingBy: ciclo), fimS)
}
/// o carro no tubo (.cp-carro da web): anel de luz com a largura de 106% do tubo, elipse 100/17, borda de 2
private let CARRO_LARG = 1.06, CARRO_ACHATA = 0.17
/// a força de freada ao lado de cada anel (.cp-forca da web, a75766e3b): começa a 103% do tubo + 10 da borda dele (fora do
/// anel, que tem 106%), letra 22 em negrito; o «G» com metade da letra, peso médio, afastado .22 da letra dele
private let FORCA_FORA = 1.03, FORCA_VAO = 10.0, FORCA_LETRA = 22.0, FORCA_G_EM = 0.5, FORCA_G_MARGEM_EM = 0.22
/// a força (G) que o número ao lado do anel mostra no segundo `s` (forcaNoDecimo da web, a75766e3b — ordem dele 11/11 ~13h:
/// «o número vai subindo junto com o anel [...] décimo de segundo»): a do COMEÇO do décimo em que o play está, nunca
/// negativa; nil sem G. Só lê a passagem pronta (onde(noSegundo:)). Quando o carro tiver pressão de freio, ela entra aqui.
func forcaNoDecimo(_ p: PlayCurva.Passagem, _ s: Double) -> Double? {
    let a = p.onde(noSegundo: (s * 10 + 1e-9).rounded(.down) / 10)
    return a.f.map { max(0, $0) }
}
/// os números do instante ([data-cp='numeros'] da web, 6f0325b87): larguras fixas em «em» de cada letra (relógio 3,4 de 15;
/// km/h 2,3 de 13; G 2,9 de 13; diferença 10,5 de 13) e 12 entre os grupos — o número muda e nada pula
private let NUM_RELOGIO_EM = 3.4, NUM_KMH_EM = 2.3, NUM_G_EM = 2.9, NUM_DIF_EM = 10.5, NUM_VAO = 12.0
/// o play da curva escolhida e quem anda nele (a MELHOR verde e a FEITA laranja)
struct Tocando { let X: PlayCurva; let melhor: PlayCurva.Passagem; let feita: PlayCurva.Passagem? }

/// um quadro do PLAY (quadro() da web, 6f0325b87): onde cada passagem está no segundo `s` (os anéis dos carros) e a
/// diferença da feita para a melhor NO MESMO METRO. A imagem do palco não depende dele
struct QuadroDoPlay {
    let s: Double
    let melhor: PlayCurva.Passagem
    let feita: PlayCurva.Passagem?
    let aM: OndeNoPlay
    let aF: OndeNoPlay?
    init(_ T: Tocando, bruto: Double) {
        let fimS = max(T.melhor.duracaoS, T.feita?.duracaoS ?? 0)
        s = segundoDoPlay(bruto, fimS: fimS)
        melhor = T.melhor; feita = T.feita
        aM = T.melhor.onde(noSegundo: s); aF = T.feita?.onde(noSegundo: s)
    }
    /// «V2 +0,08 s atrás» (verde à frente, laranja atrás, «igual à melhor» até 0,02 s); nil sem feita
    var dif: (String, Color)? {
        guard let F = feita, let aF else { return nil }
        let tM = aF.chegou ? melhor.duracaoS : melhor.segundo(noMetro: aF.m), sF = aF.chegou ? F.duracaoS : s
        guard let tM else { return nil }
        let d = sF - tM
        return ("V\(F.volta) " + (abs(d) <= 0.02 ? "igual à melhor" : sg(d, 2) + " s " + (d > 0 ? "atrás" : "à frente")),
                d > 0.02 ? CI.laranja : d < -0.02 ? CI.verde : CI.t2)
    }
}

// MARK: - o PLAY como peça (TROCA DE QUADROS, 11/11 ~23h: o PLAY foi com o formato da freada para a aba Frenagem)

/// o que o PLAY toca na curva `t` da Curva inteira: o play dela e quem é a MELHOR e a FEITA nele — as mesmas do formato da
/// freada (lerPapeis da web); nil = sem play que toque
func tocandoDa(_ C: CurvaInteira, _ t: CurvaInteira.Trecho, feita: Int?) -> Tocando? {
    guard t.ok, let R = papeis(t, feita), let X = C.playDa(t.i) else { return nil }
    guard let mel = X.passagens.first(where: { $0.volta == R.melhor.volta }) ?? X.passagens.first(where: { $0.ref }) else { return nil }
    let fe = R.feita.flatMap { f in X.passagens.first { $0.volta == f.volta && $0.volta != mel.volta } }
    return Tocando(X: X, melhor: mel, feita: fe)
}
/// curva | melhor | feita: mudou = o play volta à tela inteira
func chaveDoPlay(_ T: Tocando?) -> String { T.map { "\($0.X.i ?? -1)|\($0.melhor.volta)|\($0.feita?.volta ?? -1)" } ?? "" }
func relogioDoPlay() -> Double { Date().timeIntervalSinceReferenceDate }

// MARK: - o canto do selo (11/11)

/// Quanto o topo cede à direita para não passar por baixo do selo do canto (BotaoDoSelo: tamanho fixo, por cima do quadro).
/// Foto do simulador, 11/11: «AGUARDANDO O CARRO» cobria «· sem carro na pista». `tela` = a largura que a visão recebe (a do
/// quadro); `desenho` = 1389·k, centrado nela (a sobra de cada lado já afasta o topo do selo); `canto` = o que o selo ocupa a
/// partir da borda direita do quadro (a TelaRaiz mede); `vao` = o espaço entre o fim do topo e o selo.
func reservaDoSelo(tela: CGFloat, desenho: CGFloat, canto: CGFloat, vao: CGFloat) -> CGFloat {
    guard canto > 0 else { return 0 }
    return max(0, canto + vao - max(0, (tela - desenho) / 2))
}

// MARK: - o botão PLAY ↔ PAUSE (peça: a aba Frenagem o usa desde a troca de quadros, 11/11 ~23h)

/// o botão PLAY ↔ PAUSE (.frx-trechos button[data-cp-play] da web, commit 875074ea2): a AÇÃO PRINCIPAL da barra — Flávio
/// 11/11, na 1ª versão cinza: «Não encontrei o play aqui na tela». Parado = pílula dourada CHEIA (degradê ouro claro → ouro,
/// texto escuro, triângulo cheio, brilho em volta); tocando = pílula VAZADA em dourado, duas barras, «PAUSE». O foco do
/// controle remoto ganha o anel claro dos outros botões. Quem usa liga o foco (`.focused`) do lado de fora.
struct BotaoPlay: View {
    let toca: Bool
    let focado: Bool
    let k: CGFloat
    let acao: () -> Void
    var body: some View {
        Button(action: acao) {
            HStack(spacing: 8 * k) {
                Group {
                    if toca {
                        IconePlay(pausa: true).stroke(style: StrokeStyle(lineWidth: 2 * k, lineCap: .round))
                    } else {
                        ZStack {
                            IconePlay(pausa: false).fill()
                            IconePlay(pausa: false).stroke(style: StrokeStyle(lineWidth: 1.2 * k, lineJoin: .round))
                        }
                    }
                }
                .frame(width: 12 * k, height: 12 * k)
                Text(toca ? "PAUSE" : "PLAY").font(sans(13 * k, .bold)).tracking(13 * 0.16 * k).lineLimit(1).fixedSize()
            }
            .foregroundColor(toca ? CI.ouroClaro : rgb(0x14, 0x11, 0x0A))
            .padding(.vertical, 5 * k).padding(.leading, 13 * k).padding(.trailing, 16 * k)
            .background(
                Capsule().fill(toca ? AnyShapeStyle(CI.ouro.opacity(0.12))
                                    : AnyShapeStyle(LinearGradient(colors: [CI.ouroClaro, CI.ouro], startPoint: .top, endPoint: .bottom)))
                    .shadow(color: toca ? .clear : CI.ouro.opacity(0.28), radius: 9 * k)
            )
            .overlay(Capsule().stroke(CI.ouro, lineWidth: max(1, k)))
            .overlay(Capsule().stroke(toca ? .clear : CI.ouro.opacity(0.25), lineWidth: max(1, k)).padding(-1 * k))
            .overlay(Capsule().stroke(focado ? CI.t(0.9) : .clear, lineWidth: 2 * k).padding(-3 * k))
        }
        .buttonStyle(EstiloSemPlaca())
        .accessibilityLabel(toca ? "Pause" : "Play")
    }
}

/// os botões FORMA | TEMPO da caixa do formato da freada (.cif-vis da web): pílulas pequenas, a escolhida em dourado
func rotuloVista(_ q: String, sel: Bool, focado: Bool, k: CGFloat) -> some View {
    let cor: Color = sel ? CI.ouro : (focado ? CI.t1 : CI.t2)
    let fundo: Color = sel ? CI.ouro.opacity(0.14) : (focado ? CI.t(0.06) : .clear)
    let borda: Color = focado ? CI.t(0.9) : (sel ? CI.ouro.opacity(0.6) : CI.t(0.15))
    let largura: CGFloat = (focado ? 2 : 1) * k
    let texto: Text = Text(q == "tempo" ? "TEMPO" : "FORMA").font(mono(11 * k, .semibold)).tracking(11 * 0.12 * k)
    return texto.foregroundColor(cor).lineLimit(1).fixedSize()
        .padding(.vertical, 2 * k).padding(.horizontal, 10 * k)
        .background(Capsule().fill(fundo))
        .overlay(Capsule().stroke(borda, lineWidth: largura))
}

/// botão de uma volta da FEITA (.cif-v), desenho: a laranja é a escolhida
func rotuloFeita(_ volta: Int, sel: Bool, focado: Bool, k: CGFloat) -> some View {
    let cor: Color = sel ? rgb(0xFF, 0xB8, 0x86) : (focado ? CI.t1 : CI.t2)
    let fundo: Color = sel ? CI.laranja.opacity(0.15) : (focado ? CI.t(0.06) : .clear)
    let borda: Color = focado ? CI.t(0.9) : (sel ? CI.laranja.opacity(0.6) : CI.t(0.15))
    let largura: CGFloat = (focado ? 2 : 1) * k
    let texto: Text = Text("V\(volta)").font(mono(12.5 * k, .semibold))
    return texto.foregroundColor(cor)
        .padding(.vertical, 3 * k).padding(.horizontal, 11 * k)
        .background(Capsule().fill(fundo))
        .overlay(Capsule().stroke(borda, lineWidth: largura))
}

// MARK: - a tela

/// altura da grade debaixo do topo e da linha das datas (720 − 24 em cima − topo 35 − 8 − datas 26 − 8 − 20 embaixo)
private let ALTURA_GRADE: CGFloat = 599

struct TelaPontoIdeal: View {
    static let largura: CGFloat = 1389
    let ponto: PontoIdeal?
    /// a Curva inteira (pacote de analisarCurvaInteira); nil = a origem não trouxe a página da volta
    let curva: CurvaInteira?
    let pista: Pista?
    /// 10/11 (fora de dia de pista): «DIA 31/10 · 2 sessões» = a conta veio do último dia gravado (ou da escolha); nil = ao vivo/replay
    var origem: String? = nil
    /// 10/11: o que a tela vazia diz enquanto procura a sessão gravada mais recente (nil = o aviso de sempre)
    var aviso: String? = nil
    /// TROCA DE QUADROS (Flávio 11/11 ~23h): a Frenagem que gerou o pacote (a do dia ou da escolha; ao vivo e no replay, a da
    /// sessão) — os 2 gráficos de ponto vieram da aba Frenagem para cá (frPontos da web, com naTela)
    var frenagem: Frenagem? = nil
    /// ao vivo de verdade (sem replay): a bolinha da última volta ganha o brilho; com dia gravado/escolha não (origem != nil)
    var aoVivo: Bool = false
    /// BUSCA POR DATA e TODAS (11/11 ~23h, linhaDatas da web): os botões, a escolha ('dia:AAAA-MM-DD' | 'todas' | nil), o texto
    /// ao lado, o nome do botão padrão («Este replay» | «Último dia gravado» | «Ao vivo») e quem troca a escolha (ModeloTV)
    var datas: [RespostaPontoEscolha.DataGravada] = []
    var escolha: String? = nil
    var textoEscolha: String? = nil
    var padrao: String = "Ao vivo"
    var escolher: (String?) -> Void = { _ in }
    @State private var curvaSel: Int?
    @State private var modo = ModoVoltas.inicial()
    @FocusState private var foco: Alvo?
    enum Alvo: Hashable { case curva(Int), modo(String), data(String) }
    /// 11/11: o canto de cima à direita que o selo da TV ocupa (TelaRaiz mede; 0 = sem selo)
    @Environment(\.cantoDoSelo) private var cantoDoSelo

    var body: some View {
        GeometryReader { g in
            let k = min(g.size.width / TelaPontoIdeal.largura, g.size.height / 720)
            let reserva = reservaDoSelo(tela: g.size.width, desenho: TelaPontoIdeal.largura * k, canto: cantoDoSelo, vao: 18 * k)
            ZStack(alignment: .topLeading) {
                if let p = ponto, p.ok, !p.trechos.isEmpty { conteudo(p, k, reserva) }
                else if escolha != nil { lendo(k, reserva) }
                else { vazio(k) }
            }
            .frame(width: TelaPontoIdeal.largura * k, height: 720 * k, alignment: .topLeading)
            .clipped()
            .frame(width: g.size.width, height: g.size.height)
        }
        .background(CI.fundo)
        .foregroundColor(CI.t1)
        // 11/11 12h3x: a curva se escolhe APERTANDO o botão dela (o clique da web), não só de passar o foco
    }

    private func vazio(_ k: CGFloat) -> some View {
        VStack(spacing: 12 * k) {
            Text("PONTO IDEAL DE FREADA").font(sans(15 * k, .semibold)).tracking(4.5 * k).foregroundColor(CI.ouro)
            Text(aviso ?? ponto?.motivo.map { "Ainda sem conta: \($0)." } ?? "Aguardando o cérebro.")
                .font(sans(24 * k, .light)).foregroundColor(CI.t2)
            Text(aviso != nil ? "Em dia de pista, a análise segue o carro ao vivo." : "A análise aparece quando o carro fecha a primeira volta.")
                .font(sans(16 * k)).foregroundColor(CI.t3)
        }
        .frame(width: TelaPontoIdeal.largura * k, height: 720 * k)
    }

    /// uma data ou TODAS escolhida e o pacote ainda não chegou (ponto-escolha-lendo da web): o título e a linha das datas
    /// ficam (para trocar), e o meio diz o que a peça está fazendo
    private func lendo(_ k: CGFloat, _ reserva: CGFloat) -> some View {
        VStack(alignment: .leading, spacing: 8 * k) {
            HStack {
                Text("PONTO IDEAL DE FREADA").font(sans(15 * k, .semibold)).tracking(4.5 * k).foregroundColor(CI.ouro).fixedSize()
                Spacer(minLength: 0)
            }
            .padding(.trailing, reserva)
            .frame(height: 27 * k)
            .padding(.bottom, 8 * k)
            .overlay(alignment: .bottom) { Rectangle().fill(Cor.filete).frame(height: max(1, k)) }
            linhaDatas(k)
            VStack(spacing: 12 * k) {
                Text(aviso ?? textoEscolha ?? "procurando as sessões…").font(sans(24 * k, .light)).foregroundColor(CI.t2)
                Text("Todas as voltas da escolha entram na conta, como num dia só.").font(sans(16 * k)).foregroundColor(CI.t3)
            }
            .frame(width: 1309 * k, height: ALTURA_GRADE * k)
            .accessibilityIdentifier("ponto-escolha-lendo")
        }
        .padding(.top, 24 * k).padding(.leading, 40 * k)
    }

    private func conteudo(_ p: PontoIdeal, _ k: CGFloat, _ reserva: CGFloat) -> some View {
        let i = min(curvaSel ?? 0, p.trechos.count - 1)
        return VStack(alignment: .leading, spacing: 8 * k) {
            topo(p, i, k, reserva)
            linhaDatas(k)
            Group {
                if let C = curva, C.ok, !C.trechos.isEmpty {
                    grade(C, p, i, k)
                } else {
                    VStack(alignment: .leading, spacing: 10 * k) {
                        Text("CURVA INTEIRA").font(sans(13 * k, .semibold)).tracking(3 * k).foregroundColor(CI.t2)
                        Text(curva?.motivo.map { "Ainda sem conta: \($0)." }
                             ?? "Esta origem não traz a página da volta: abra um dia gravado ou espere o carro fechar a volta.")
                            .font(sans(18 * k, .light)).foregroundColor(CI.t2)
                    }
                    .padding(24 * k)
                }
            }
            .frame(width: 1309 * k, height: ALTURA_GRADE * k, alignment: .topLeading)
            // 22/11 item A (painel p1fast-desempenho-appletv-1241): a grade (gráficos de ponto, pontos, vaza) NÃO tem botão —
            // sai da descrição para leitor de voz; o topo com as curvas/modos e a linha das datas (botões) ficam como estão
            .accessibilityHidden(true)
        }
        .padding(.top, 24 * k).padding(.leading, 40 * k)
        .overlay(alignment: .topLeading) { linhaDeCima(k, reserva) }
    }

    /// 11/11: a linha fina ACIMA do título com o selo do dia gravado («DIA 31/10 · 2 sessões · sem carro na pista»): na web
    /// ele vem no fim do topo; no app o canto de cima à direita é do selo da TV. Com uma data ou TODAS escolhida, quem diz a
    /// origem é o texto da linha das datas (a web também tira o selo do topo). Nunca passa por baixo do selo (`reserva`).
    @ViewBuilder private func linhaDeCima(_ k: CGFloat, _ reserva: CGFloat) -> some View {
        if let o = origem, escolha == nil {
            HStack(alignment: .firstTextBaseline, spacing: 26 * k) {
                Text(o + " · sem carro na pista").font(sans(11 * k, .bold)).tracking(0.66 * k).foregroundColor(CI.ouro)
                    .lineLimit(1).minimumScaleFactor(0.6)
                    .accessibilityIdentifier("ponto-origem")
            }
            .frame(height: 22 * k)
            .padding(.top, 2 * k).padding(.leading, 40 * k).padding(.trailing, reserva)
        }
    }

    /// a linha das DATAS embaixo do topo (linhaDatas da web, slot fixo): «VOLTAS DE» · o padrão · cada data gravada · «Todas» ·
    /// o texto da escolha em dourado («lendo 2 de 3 sessões…», «DIA 31/10 · 2 sessões», «nenhuma volta medida…»)
    private func linhaDatas(_ k: CGFloat) -> some View {
        let tx = escolha != nil ? (textoEscolha ?? "") : (datas.isEmpty ? "lendo as datas do arquivo…" : "")
        return HStack(alignment: .center, spacing: 10 * k) {
            Text("VOLTAS DE").font(sans(9.5 * k, .semibold)).tracking(1.71 * k).foregroundColor(CI.t3).fixedSize()
            HStack(spacing: 4 * k) {
                botaoTopo(.data(""), padrao, escolha == nil, k, tam: 12.5) { escolher(nil) }
                ForEach(datas, id: \.dia) { d in
                    let q = "dia:" + d.dia
                    botaoTopo(.data(q), d.diaRotulo, escolha == q, k, tam: 12.5) { escolher(q) }
                }
                botaoTopo(.data("todas"), "Todas", escolha == "todas", k, tam: 12.5) { escolher("todas") }
            }
            Text(tx).font(sans(12 * k)).foregroundColor(CI.ouro).lineLimit(1).truncationMode(.tail)
                .accessibilityIdentifier("ponto-datas-txt")
            Spacer(minLength: 0)
        }
        .frame(height: 26 * k)
        .accessibilityIdentifier("ponto-datas")
    }

    // grade (htmlPontoIdealGrade da web, 11/11 ~23h): ESQUERDA 927 = ONDE FREOU | CURVA RÁPIDA em cima e os 2 gráficos de ponto
    // embaixo · DIREITA 370 = ONDE O TEMPO VAZA (grid da web: minmax(0, 1fr) · minmax(360px, .4fr) com o vão de 12)
    private func grade(_ C: CurvaInteira, _ P: PontoIdeal, _ iSel: Int, _ k: CGFloat) -> some View {
        let i = max(0, min(C.trechos.count - 1, iSel)), t = C.trechos[i]
        let tp = P.trechos.first { $0.i == t.i }
        // a FEITA daqui é a comparada mais recente (feitaDaCurva da web, sem pedido): os botões dela foram com o formato da freada
        let feitaV = t.ok ? papeis(t, nil)?.feita?.volta : nil
        let trFR = frenagem.flatMap { F in F.ok ? (F.trechos.first { $0.i == t.i } ?? F.trechos.first { $0.nome == t.nome }) : nil }
        return HStack(alignment: .top, spacing: 12 * k) {
            VStack(spacing: 12 * k) {
                Group {
                    if let tp {
                        HStack(spacing: 12 * k) {
                            CaixaOndeFreou(tp: tp, igualS: P.igualS, feitaV: feitaV, modo: modo, k: k)
                            CaixaCompromisso(tp: tp, feitaV: feitaV, modo: modo, k: k)
                        }
                    } else {
                        Caixa(k: k) {
                            Text(curto(t.nome) + ": sem passagem medida para os gráficos de ponto.").font(sans(13 * k)).foregroundColor(CI.t2)
                        }
                    }
                }
                .frame(maxHeight: .infinity)
                Caixa(k: k, padTopo: 9, padLado: 16, padBaixo: 8) {
                    if let trFR {
                        PontosTrecho(t: trFR, sel: feitaV ?? trFR.ultimaVolta ?? -1, aoVivo: aoVivo && origem == nil, k: k,
                                     naTela: tp.map { voltasDaPisada($0, feitaV, modo).ordem } ?? [])
                    } else {
                        Text("Sem os pontos de frenagem desta curva.").font(sans(13 * k)).foregroundColor(CI.t2).padding(.vertical, 8 * k)
                    }
                }
                .fixedSize(horizontal: false, vertical: true)
                .accessibilityIdentifier("ponto-pontos")
            }
            .frame(width: 927 * k, height: ALTURA_GRADE * k)
            CaixaVaza(C: C, iSel: i, k: k)
                .frame(width: 370 * k, height: ALTURA_GRADE * k)
        }
    }

    // topo: título · botões das curvas · filete · «5 melhores» «5 últimas»; à direita, o canto do selo da TV fica livre
    // (`reserva`, 11/11) — o filete de baixo continua de ponta a ponta. O PLAY foi com o formato da freada para a Frenagem.
    private func topo(_ p: PontoIdeal, _ i: Int, _ k: CGFloat, _ reserva: CGFloat) -> some View {
        HStack(alignment: .center, spacing: 18 * k) {
            Text("PONTO IDEAL DE FREADA").font(sans(15 * k, .semibold)).tracking(4.5 * k).foregroundColor(CI.ouro).fixedSize()
            HStack(spacing: 4 * k) {
                ForEach(Array(p.trechos.enumerated()), id: \.offset) { j, tr in
                    botaoTopo(.curva(j), curto(tr.nome), j == i, k) { curvaSel = j }
                }
            }
            HStack(spacing: 4 * k) {
                ForEach([("cinco", "5 melhores"), ("ultimas", "5 últimas")], id: \.0) { m in
                    botaoTopo(.modo(m.0), m.1, m.0 == "cinco" ? modo.cinco : modo.ultimas, k) { modo = modo.alternando(m.0) }
                }
            }
            .padding(.leading, 14 * k)
            .overlay(alignment: .leading) { Rectangle().fill(Cor.filete).frame(width: max(1, k)) }
            Spacer(minLength: 0)
        }
        .padding(.trailing, reserva)
        .frame(height: 27 * k)
        .padding(.bottom, 8 * k)
        .overlay(alignment: .bottom) { Rectangle().fill(Cor.filete).frame(height: max(1, k)) }
    }

    private func botaoTopo(_ alvo: Alvo, _ nome: String, _ ativo: Bool, _ k: CGFloat, tam: CGFloat = 13, _ acao: @escaping () -> Void) -> some View {
        let focado = foco == alvo
        return Button(action: acao) {
            Text(nome).font(sans(tam * k, ativo ? .semibold : .regular))
                .foregroundColor(ativo ? rgb(0xF0, 0xDC, 0xA0) : (focado ? CI.t1 : CI.t2))
                .lineLimit(1).fixedSize()
                .padding(.vertical, (tam < 13 ? 3 : 4) * k).padding(.horizontal, (tam < 13 ? 9 : 10) * k)
                .background(RoundedRectangle(cornerRadius: 6 * k).fill(ativo ? Cor.ouro.opacity(0.14) : (focado ? CI.t(0.05) : .clear)))
                .overlay(RoundedRectangle(cornerRadius: 6 * k)
                    .stroke(focado ? CI.t(0.9) : (ativo ? Cor.ouro : .clear), lineWidth: (focado ? 2 : 1) * k))
        }
        .buttonStyle(EstiloSemPlaca())
        .focused($foco, equals: alvo)
    }
}

// MARK: - quem é a melhor e quem é a feita nesta curva (papeis da web)

struct Papeis {
    let fr: CurvaInteira.Freada
    let melhor: CurvaInteira.Passagem
    let comps: [CurvaInteira.Passagem]
    let feita: CurvaInteira.Passagem?
}
func papeis(_ t: CurvaInteira.Trecho, _ feitaPedida: Int?) -> Papeis? {
    guard let fr = t.freada, let melhor = fr.passagens.first(where: { $0.ref }) else { return nil }
    let comps = fr.passagens.filter { !$0.ref }
    let feita = comps.first { $0.volta == feitaPedida } ?? comps.first { $0.volta == fr.feita } ?? comps.last
    return Papeis(fr: fr, melhor: melhor, comps: comps, feita: feita)
}

// MARK: - a caixa (.cif): fundo de vidro escuro, filete, raio 14

private struct Caixa<C: View>: View {
    let k: CGFloat
    var padTopo: CGFloat = 12, padLado: CGFloat = 18, padBaixo: CGFloat = 10
    var brilho: Color? = nil
    @ViewBuilder let conteudo: () -> C
    var body: some View {
        conteudo()
            .padding(.top, padTopo * k).padding(.horizontal, padLado * k).padding(.bottom, padBaixo * k)
            .frame(maxWidth: .infinity, maxHeight: .infinity, alignment: .topLeading)
            .background(
                ZStack {
                    LinearGradient(colors: [rgb(0x0D, 0x0F, 0x15), rgb(0x06, 0x07, 0x0B)], startPoint: .top, endPoint: .bottom)
                    if let b = brilho {
                        RadialGradient(colors: [b.opacity(0.055), b.opacity(0)], center: UnitPoint(x: 0.5, y: 0.42), startRadius: 0, endRadius: 330 * k)
                    }
                }
                .clipShape(RoundedRectangle(cornerRadius: 14 * k))
            )
            .overlay(RoundedRectangle(cornerRadius: 14 * k).stroke(CI.t(0.075), lineWidth: max(1, k)))
    }
}
/// .cif-tit: «FORMATO DA FREADA» + o nome em negrito
private func titulo(_ a: String, _ b: String?, _ k: CGFloat) -> Text {
    var t = Text(a.uppercased()).font(sans(11.5 * k, .semibold)).tracking(2.3 * k).foregroundColor(CI.t2)
    if let b { t = t + Text("  " + b.uppercased()).font(sans(11.5 * k, .bold)).tracking(1.4 * k).foregroundColor(CI.t1) }
    return t
}
/// legenda de rodapé (.cif-rol-pe): itens com a marca colorida
private func legenda(_ itens: [(Color?, String)], _ k: CGFloat, comecaSeparado: Bool = false) -> Text {
    var t = Text("")
    for (j, it) in itens.enumerated() {
        if j > 0 || comecaSeparado { t = t + Text("   ") }
        if let c = it.0 { t = t + Text("■ ").foregroundColor(c) }
        t = t + Text(it.1).foregroundColor(CI.t3)
    }
    return t.font(sans(11 * k))
}

// MARK: - ESQUERDA: o formato da freada

private let FOLGA_DEPOIS_M = 20.0, MEIA = 0.47, FINO = 0.012, AFASTA = 0.25, MARCO_DE = 0.12, MARCO_ATE = 0.88
/// o vão entre o número do marco (na beirada) e o traço que segue até o fio (.cif-m::after da web: margin 14px, a75766e3b)
private let MARCO_TRACO_VAO: CGFloat = 14
private let ANEL_FOLGA = 0.03, ACHATA = 0.15

struct CaixaFreada: View {
    let t: CurvaInteira.Trecho
    let R: Papeis?
    let k: CGFloat
    let botaoFeita: (Int) -> AnyView
    /// 11/11: «forma» (o sólido no tubo) | «tempo» (a linha do tempo da freada) — o estado mora na tela, os botões também
    let vista: String
    let botaoVista: (String) -> AnyView
    /// 11/11: o relógio do PLAY e o que ele toca (nil = parado: o palco da forma inteiro, como sempre)
    let play: EstadoPlay
    let tocando: Tocando?

    var body: some View {
        Caixa(k: k, padTopo: 14, padLado: 20, padBaixo: 11, brilho: R?.feita == nil ? CI.verde : CI.laranja) {
            // tocando, a caixa redesenha 30 vezes por segundo (os anéis dos carros andam); parada ou pausada, não anda
            TimelineView(.animation(minimumInterval: 1.0 / 30, paused: !play.tocando)) { tl in
                corpo(tocando.map { QuadroDoPlay($0, bruto: play.agoraS(tl.date.timeIntervalSinceReferenceDate)) })
            }
        }
    }

    @ViewBuilder private func corpo(_ Q: QuadroDoPlay?) -> some View {
            VStack(alignment: .leading, spacing: 0) {
                cabeca.padding(.bottom, 9 * k)
                if let R {
                    quem(R).padding(.bottom, 4 * k)
                    Group {
                        if vista == "tempo" {
                            PalcoTempo(R: R, k: k).padding(.top, 2 * k).padding(.bottom, 4 * k)
                        } else {
                            // 11/11 (~12h40 na web): o PLAY não mexe na imagem — só os anéis dos carros passam por cima dela
                            PalcoFreada(R: R, k: k, play: Q)
                        }
                    }
                    .frame(maxHeight: .infinity)
                    // 22/11 item A (painel p1fast-desempenho-appletv-1241): o desenho e os números NÃO têm botão — saem da
                    // descrição para leitor de voz; o título com FORMA|TEMPO e as voltas FEITA (botões) ficam como estão
                    .accessibilityHidden(true)
                    numeros(R).padding(.top, 8 * k).accessibilityHidden(true)
                    if let I = t.ideal { linhaIdeal(I).padding(.top, 8 * k).accessibilityHidden(true) }
                    Text(regua(R.fr.guias))
                        .font(sans(11 * k)).foregroundColor(CI.t3).lineSpacing(1 * k).padding(.top, 5 * k)
                        .fixedSize(horizontal: false, vertical: true)
                        .accessibilityHidden(true)
                } else {
                    Text(t.ok ? "Sem a série de força desta curva para desenhar." : "\(curto(t.nome)): \(t.motivo ?? "sem passagem para comparar").")
                        .font(sans(13 * k)).foregroundColor(CI.t3).padding(.vertical, 14 * k)
                    Spacer(minLength: 0)
                }
            }
    }

    /// o título e, quando há freada desenhada, FORMA | TEMPO ao lado (.cif-vis, 14 depois do título); não cabendo numa linha,
    /// os botões descem para a de baixo (a caixa da web, estreita na TV, quebra a linha do mesmo jeito: flex-wrap). As notas
    /// «espessura = força…» e «força de freada (G) a cada 0,1 s…» são .cif-nota: na caixa estreita da TV a web as esconde.
    @ViewBuilder private var cabeca: some View {
        let tit = titulo("Formato da freada", t.nome, k).lineLimit(1)
        if R == nil { tit } else {
            let botoes = HStack(spacing: 4 * k) { botaoVista("forma"); botaoVista("tempo") }
            ViewThatFits(in: .horizontal) {
                HStack(alignment: .center, spacing: 14 * k) { tit.fixedSize(); botoes }
                VStack(alignment: .leading, spacing: 4 * k) { tit; botoes }
            }
        }
    }

    /// a régua do rodapé (.cif-pe [data-ci=quem-regua]): PISOU · SOLTOU · ATAQUE e, desde 11/11, TOQUE · TIROU O PÉ
    private func regua(_ g: CurvaInteira.Guias) -> String {
        "MELHOR = a passagem dele de menor custo nesta curva · PISOU = força acima de \(n(g.freioF, 2)) G · SOLTOU = abaixo de \(n(g.soltouF, 2)) G · ATAQUE = tempo até 80% do pico · o carro não grava pressão de pedal"
            + (g.toqueF.map { " · TOQUE = força acima de \(n($0, 2)) G · TIROU O PÉ = inferido: o carro deixou de acelerar (força acima de \(n(g.tirouF ?? 0, 2)) G) antes do toque" } ?? "")
    }

    /// quem é quem: MELHOR à esquerda, a escala no meio, FEITA e as voltas comparadas (botões) na linha de baixo, à direita.
    /// Tocando, nada aqui muda (a imagem é a mesma de parado); o relógio mora na linha de cima da tela (NumerosDoPlay)
    private func quem(_ R: Papeis) -> some View {
        let topo = max(1, (((R.fr.fMax ?? 0.8) + 0.05) * 5).rounded(.up) / 5)
        return VStack(alignment: .trailing, spacing: 2 * k) {
            HStack(spacing: 0) {
                id("MELHOR", "V\(R.melhor.volta)", CI.verde).frame(maxWidth: .infinity, alignment: .leading)
                HStack(spacing: 8 * k) {
                    Rectangle().fill(CI.t(0.22)).frame(height: max(1, k)).frame(maxWidth: .infinity)
                    Text(n(max(1, topo), 1) + " G").font(mono(11.5 * k, .medium)).foregroundColor(CI.t2).fixedSize()
                    Rectangle().fill(CI.t(0.22)).frame(height: max(1, k)).frame(maxWidth: .infinity)
                }
                .frame(width: 168 * k)
                Group { if R.feita != nil { id("FEITA", nil, CI.laranja) } }.frame(maxWidth: .infinity, alignment: .trailing)
            }
            .frame(height: 26 * k)
            if R.feita != nil {
                HStack(spacing: 8 * k) { ForEach(R.comps, id: \.volta) { p in botaoFeita(p.volta) } }
            }
        }
    }
    private func id(_ rot: String, _ v: String?, _ c: Color) -> some View {
        HStack(spacing: 8 * k) {
            Circle().fill(c).frame(width: 9 * k, height: 9 * k).shadow(color: c, radius: 5 * k)
            (Text(rot).font(sans(12.5 * k, .bold)).tracking(2.5 * k).foregroundColor(c)
             + Text(v.map { "  " + $0 } ?? "").font(mono(13 * k, .semibold)).foregroundColor(CI.t1))
        }
    }

    /// os números-chave: a diferença da feita para a melhor em destaque e, embaixo, melhor → feita
    private func numeros(_ R: Papeis) -> some View {
        let F = R.feita, I = R.melhor, d = F?.vsRef, ig = R.fr.igual
        typealias Col = (String, String, (CurvaInteira.Passagem) -> Double?, Int, String, () -> (String, Bool))
        let metros: () -> (String, Bool) = {
            guard let v = d?.pisouM else { return ("—", true) }
            return d?.foraDoPonto == false || abs(v) <= ig.m ? ("no ponto", true) : (n(v, 0) + " m " + (v < 0 ? "antes" : "depois"), false)
        }
        let sinal: (Double?, Int, String, Double) -> () -> (String, Bool) = { v, casas, un, ruido in {
            guard let v else { return ("—", true) }
            return abs(v) <= ruido ? ("igual", true) : (sg(v, casas) + " " + un, false)
        } }
        let cols: [Col] = [
            ("pisou", "PISOU", { $0.marcos.pisou.m }, 0, "m", metros),
            ("ataque", "ATAQUE", { $0.medidas.ataqueS }, 2, "s", sinal(d?.ataqueS, 2, "s", ig.s)),
            ("pico", "PICO", { $0.medidas.picoF }, 2, "G", sinal(d?.picoF, 2, "G", 0.004)),
            ("freio", "NO FREIO", { $0.medidas.freioS }, 2, "s", sinal(d?.freioS, 2, "s", ig.s)),
            ("minima", "VEL. MÍNIMA", { $0.marcos.minima?.kmh }, 1, "km/h", sinal(d?.minimaKmh, 1, "km/h", ig.kmh)),
        ]
        let tit: Text = F.map { f in
            Text("A FEITA ").foregroundColor(CI.t3) + Text("V\(f.volta)").font(mono(12 * k, .bold)).foregroundColor(CI.laranja)
            + Text(" CONTRA A MELHOR ").foregroundColor(CI.t3) + Text("V\(I.volta)").font(mono(12 * k, .bold)).foregroundColor(CI.verde)
        } ?? (Text("A MELHOR ").foregroundColor(CI.t3) + Text("V\(I.volta)").font(mono(12 * k, .bold)).foregroundColor(CI.verde))
        return VStack(alignment: .leading, spacing: 5 * k) {
            tit.font(sans(11 * k, .semibold)).tracking(2.2 * k).lineLimit(1)
            HStack(alignment: .top, spacing: 0) {
                ForEach(Array(cols.enumerated()), id: \.offset) { j, c in
                    let a = c.2(I), b = F.map { c.2($0) } ?? nil
                    VStack(alignment: .leading, spacing: 1 * k) {
                        Text(c.1).font(sans(10 * k, .semibold)).tracking(0.5 * k).foregroundColor(CI.t2).lineLimit(1)
                        if F != nil {
                            let (txt, q) = c.5()
                            Text(txt).font(q ? sans(15 * k, .medium) : sans(19 * k, .bold)).foregroundColor(q ? CI.t2 : CI.t1)
                                .lineLimit(1).minimumScaleFactor(0.6)
                            if let a, let b {
                                (Text(n(a, c.3)).foregroundColor(CI.verde) + Text(" → ").foregroundColor(CI.t3)
                                 + Text(n(b, c.3)).foregroundColor(CI.laranja) + Text(c.0 == "minima" ? "" : " " + c.4).foregroundColor(CI.t3))
                                    .font(mono(10 * k, .medium)).lineLimit(1).minimumScaleFactor(0.7)
                            }
                        } else {
                            Text(a.map { n($0, c.3) + " " + c.4 } ?? "—").font(sans(19 * k, .bold)).foregroundColor(a == nil ? CI.t2 : CI.t1).lineLimit(1)
                        }
                    }
                    .padding(.leading, j == 0 ? 0 : 8 * k).padding(.top, 7 * k)
                    .frame(maxWidth: .infinity, alignment: .leading)
                    .overlay(alignment: .leading) { if j > 0 { Rectangle().fill(CI.t(0.085)).frame(width: max(1, k)) } }
                }
            }
            .overlay(alignment: .top) { Rectangle().fill(CI.t(0.085)).frame(height: max(1, k)) }
        }
    }

    /// o IDEAL TEÓRICO da curva, numa linha própria (vermelha): os números quando já vale; «aprendendo: n de 5» ou «sem topo»
    private func linhaIdeal(_ I: CurvaInteira.Ideal) -> some View {
        let onde = ["faltou": "faltou G", "ponto": "no ponto", "passou": "passou do ponto"]
        var partes: [Text] = []
        let forte: (String) -> Text = { Text($0).font(mono(13 * k, .bold)).foregroundColor(CI.t1) }
        if I.vale, let g = I.gTopo, let kmh = I.kmhTopo {
            partes.append(Text("G no miolo ") + forte(n(g, 2)))
            partes.append(Text("saída ") + forte(n(kmh, 1)) + Text(" km/h"))
            if let fx = I.faixa, fx.count == 2 { partes.append(Text("faixa " + n(fx[0], 2) + "–" + n(fx[1], 2) + " G")) }
            if let u = I.ultima, let ug = u.g, let o = u.onde, let txt = onde[o] {
                partes.append(Text("V\(u.volta) fez " + n(ug, 2) + " G: " + txt + ((u.ganhoKmh ?? 0) > 0 ? " (+" + n(u.ganhoKmh!, 1) + " km/h, estimativa)" : "")))
            }
        } else if I.motivo == "sem topo" {
            partes.append(Text("as \(I.n ?? 0) voltas válidas ainda não formam um topo na curva G × saída"))
        } else {
            partes.append(Text("aprendendo: \(I.n ?? 0) de \(I.minimo ?? 5) voltas válidas com G nesta curva"))
        }
        var linha = Text("IDEAL TEÓRICO DA CURVA").font(sans(11 * k, .bold)).tracking(2.2 * k).foregroundColor(CI.teorico)
        for p in partes { linha = linha + Text("    ") + p }
        return linha.font(sans(12.5 * k)).foregroundColor(CI.t2).lineSpacing(1 * k)
            .padding(.top, 6 * k).frame(maxWidth: .infinity, alignment: .leading)
            .overlay(alignment: .top) { Rectangle().fill(CI.t(0.085)).frame(height: max(1, k)) }
            .fixedSize(horizontal: false, vertical: true)
    }
}

/// a FORMA da barra (fita da web): simétrica em volta de cx, só com corpo acima de FINO, cada trecho em ponta; borda suave
/// (Catmull-Rom → Bézier) com os controles presos entre os vizinhos. `s` e `kd`: camada de luz (largura s, deslocada kd).
/// Coordenadas de 0 a 1 (x da largura do trilho, y da altura da área).
private func fita(_ pts: [CurvaInteira.Pt], _ cx: Double, _ meia: (Double?) -> Double, _ Y: (Double) -> Double, _ s: Double = 1, _ kd: Double = 0) -> Path {
    var d = Path()
    func borda(_ P: [CGPoint]) {
        guard P.count > 1 else { return }
        for j in 1..<P.count {
            let a = P[j - 1], b = P[j], a0 = j >= 2 ? P[j - 2] : a, b1 = j + 1 < P.count ? P[j + 1] : b
            let lo = min(a.x, b.x), hi = max(a.x, b.x), pr: (CGFloat) -> CGFloat = { max(lo, min(hi, $0)) }
            d.addCurve(to: b, control1: CGPoint(x: pr(a.x + (b.x - a0.x) / 6), y: a.y + (b.y - a0.y) / 6),
                       control2: CGPoint(x: pr(b.x - (b1.x - a.x) / 6), y: b.y - (b1.y - a.y) / 6))
        }
    }
    var seg: [CurvaInteira.Pt]? = nil
    func fecha() {
        if let sg = seg, sg.count > 1 {
            let E = sg.map { CGPoint(x: cx - (s + kd) * meia($0.fs), y: Y($0.m)) }
            let D = sg.reversed().map { CGPoint(x: cx + (s - kd) * meia($0.fs), y: Y($0.m)) }
            d.move(to: E[0]); borda(E); d.addLine(to: D[0]); borda(D); d.closeSubpath()
        }
        seg = nil
    }
    for j in 0..<pts.count {
        let p = pts[j]
        if let v = p.fs, v > FINO {
            if seg == nil { seg = []; if j > 0, pts[j - 1].fs != nil { seg!.append(pts[j - 1]) } }
            seg!.append(p)
        } else if seg != nil { if p.fs != nil { seg!.append(p) }; fecha() }
    }
    fecha()
    return d
}

/// O PALCO: UM sólido em pé no tubo de vidro — o carro sobe a tela (linha de entrada embaixo) e a espessura em cada metro é a
/// força de freada (forma alisada `fs`). Cheio = a FEITA (laranja); a MELHOR é a casca de vidro verde em volta. Sem feita, o
/// sólido é a própria melhor. TIROU O PÉ · PISOU · PICO · SOLTOU: anel + fio até o número grande, o número na BEIRADA da
/// caixa (melhor encostada na esquerda, feita na direita; a75766e3b).
private struct PalcoFreada: View {
    let R: Papeis
    let k: CGFloat
    /// 11/11 (PLAY, curva-play-tela.js da web depois do pedido dele das ~12h40: «mantenha exatamente a mesma imagem que você
    /// criou para mim, não pode ter mudança, está lá em 3D»): o quadro do play — nil = parado. Tocando, a IMAGEM NÃO MUDA NADA
    /// (o sólido inteiro, os marcos, a escala); por cima dela só passam os CARROS, um anel de luz em volta do tubo na altura de
    /// cada passagem. Os números do instante ficam fora da imagem (NumerosDoPlay, na linha de cima da tela)
    var play: QuadroDoPlay? = nil

    private struct Marco { let quem: String; let qual: String; let m: Double; let rot: String; let num: String; let un: String; let sub: String; let fL: Double?
        var y = 0.0, yr = 0.0 }
    private struct Lado { let quem: String; let p: CurvaInteira.Passagem; let cor: Color; let lado: Double }

    var body: some View {
        GeometryReader { g in
            let tw = 168 * k, vao = max(24, min(72, 0.06 * g.size.width / k)) * k
            let aTop = tw * 0.085 + 2 * k, aBot = tw * 0.085 + 18 * k
            let aH = max(10, g.size.height - aTop - aBot), colW = (g.size.width - tw) / 2
            let fr = R.fr, y0 = fr.deM
            let soltouMax = fr.passagens.map(\.marcos.soltou.m).max() ?? y0
            let y1 = max(y0 + 10, min(fr.ateM, ((soltouMax + FOLGA_DEPOIS_M) / 10).rounded(.up) * 10))
            let Y: (Double) -> Double = { 1 - ($0 - y0) / (y1 - y0) }
            let topo = max(1, (((fr.fMax ?? 0.8) + 0.05) * 5).rounded(.up) / 5)
            let meia: (Double?) -> Double = { MEIA * max(0, min(topo, $0 ?? 0)) / topo }
            let lados = [Lado(quem: "melhor", p: R.melhor, cor: CI.verde, lado: -1)] + (R.feita.map { [Lado(quem: "feita", p: $0, cor: CI.laranja, lado: 1)] } ?? [])
            let marcos = lados.flatMap { L in posicionar(L, Y) }
            ZStack(alignment: .topLeading) {
                // as colunas dos números
                // 11/11 ~13h (a75766e3b, «bota eles alinhados [...] um na esquerda e outro na direita»): cada coluna vai da
                // BEIRADA da caixa até o fio (colW − vao); o número encosta na beirada e o traço completa a linha até o fio
                ForEach(Array(marcos.enumerated()), id: \.offset) { _, x in
                    let esq = x.quem == "melhor", cor = esq ? CI.verde : CI.laranja
                    let larg = colW - vao
                    rotulo(x, cor, esq).frame(width: max(10, larg))
                        .position(x: esq ? larg / 2 : colW + tw + vao + larg / 2, y: aTop + x.yr * aH)
                }
                if R.feita == nil {
                    Text("Sem outra passagem com freada medida para comparar.").font(sans(12.5 * k)).foregroundColor(CI.t3)
                        .frame(width: colW - vao - 10 * k, alignment: .leading)
                        .position(x: colW + tw + vao + 10 * k + (colW - vao - 10 * k) / 2, y: aTop + 0.42 * aH)
                }
                Canvas { ctx, _ in
                    desenhar(ctx, colW: colW, tw: tw, vao: vao, aTop: aTop, aH: aH, y0: y0, y1: y1, Y: Y, meia: meia, lados: lados,
                             marcos: marcos)
                }
                // a placa dos metros do VÃO PÉ → FREIO, fora do tubo, na altura da faixa listrada (11/11)
                ForEach(lados.indices, id: \.self) { i in
                    etiquetaVao(lados[i], metade: lados.count > 1, Y, colW: colW, tw: tw, aTop: aTop, aH: aH, marcos: marcos)
                }
                if y0 <= 0 && y1 >= 0 {
                    Text("ENTRADA").font(sans(10.5 * k, .semibold)).tracking(2.5 * k).foregroundColor(CI.t3)
                        .position(x: colW + tw / 2, y: aTop + aH + tw * 0.085 + 10 * k)
                }
                // os carros do PLAY: só o anel de luz em volta do tubo (chegou ao fim da janela = some)
                if let Q = play {
                    carro("melhor", Q.aM, CI.verde, Y, colW: colW, tw: tw, aTop: aTop, aH: aH, g: forcaNoDecimo(Q.melhor, Q.s))
                    if let aF = Q.aF { carro("feita", aF, CI.laranja, Y, colW: colW, tw: tw, aTop: aTop, aH: aH, g: Q.feita.flatMap { forcaNoDecimo($0, Q.s) }) }
                }
            }
        }
    }

    /// um carro do PLAY (.cp-carro da web) na altura Y(m) da área do tubo e, colada no tubo na mesma altura, a força de freada
    /// do décimo (.cp-forca, a75766e3b): a melhor à esquerda, a feita à direita; chegou ao fim da janela ou fora do palco, some
    @ViewBuilder private func carro(_ quem: String, _ a: OndeNoPlay, _ cor: Color, _ Y: (Double) -> Double,
                                    colW: CGFloat, tw: CGFloat, aTop: CGFloat, aH: CGFloat, g: Double?) -> some View {
        let y = a.chegou ? 2 : Y(a.m)
        if y >= -0.01 && y <= 1.01 {
            let w = tw * CARRO_LARG, yy = aTop + CGFloat(y) * aH, esq = quem == "melhor"
            Ellipse().stroke(cor, lineWidth: 2 * k)
                .background(Ellipse().stroke(cor.opacity(0.55), lineWidth: 6 * k).blur(radius: 4 * k).clipShape(Ellipse()))
                .shadow(color: cor, radius: 8 * k)
                .frame(width: w, height: w * CARRO_ACHATA)
                .accessibilityElement()
                .accessibilityLabel(quem == "melhor" ? "carro da melhor" : "carro da feita")
                .accessibilityIdentifier("ponto-play-carro-" + quem)
                .position(x: colW + tw / 2, y: yy)
            // a borda do número: à esquerda termina em 103% + 10 antes do fim do tubo; à direita começa 103% + 10 depois do
            // começo dele (right/left: calc(103% + 10px) da web)
            let borda = esq ? colW + tw - CGFloat(FORCA_FORA) * tw - CGFloat(FORCA_VAO) * k : colW + CGFloat(FORCA_FORA) * tw + CGFloat(FORCA_VAO) * k
            forca(g, cor)
                .frame(width: colW, alignment: esq ? .trailing : .leading)
                .accessibilityElement(children: .combine)
                .accessibilityIdentifier("ponto-play-forca-" + quem)
                .position(x: esq ? borda - colW / 2 : borda + colW / 2, y: yy)
        }
    }

    /// VÃO PÉ → FREIO (11/11): «14 m» + «PÉ → FREIO» numa pílula escura com fio da cor do lado, fora do tubo, na altura da faixa listrada
    @ViewBuilder private func etiquetaVao(_ L: Lado, metade: Bool, _ Y: (Double) -> Double, colW: CGFloat, tw: CGFloat,
                                          aTop: CGFloat, aH: CGFloat, marcos: [Marco]) -> some View {
        if let tm = L.p.tempo?.marcos.tirouPe?.m, let dm = L.p.tempo?.peFreioM, dm > 0 {
            // FORA do tubo transparente (Flávio 11/11 ~19h: «afasta as placas de pé-freio para fora do tubo»), encostada na
            // parede do lado da passagem (feita à direita, melhor à esquerda), na altura do meio da faixa — igual à web. Na TV o
            // vão entre o tubo e os números é estreito (letra maior): placa mais compacta e, se bater no TÍTULO de um número do
            // mesmo lado (a linha mais larga, ex. «TIROU O PÉ»), desliza para cima ou para baixo até ficar livre (yPlacaVao)
            let ym = (lim(Y(tm)) + lim(Y(tm + dm))) / 2, dir = metade && L.lado > 0
            VStack(spacing: 1 * k) {
                (Text(n(dm, 0)).font(sans(16 * k, .bold)).foregroundColor(CI.t1)
                 + Text(" m").font(sans(9.5 * k, .medium)).foregroundColor(CI.t2))
                Text("PÉ → FREIO").font(sans(7.5 * k, .bold)).tracking(0.6 * k).foregroundColor(L.cor)
            }
            .lineLimit(1).fixedSize()
            .padding(.horizontal, 5 * k).padding(.top, 3 * k).padding(.bottom, 4 * k)
            .background(RoundedRectangle(cornerRadius: 9 * k).fill(rgb(2, 3, 10, 0.82)))
            .overlay(RoundedRectangle(cornerRadius: 9 * k).stroke(L.cor, lineWidth: max(1, k)))
            .shadow(color: .black.opacity(0.6), radius: 6 * k)
            .accessibilityElement(children: .combine)
            .accessibilityIdentifier("ponto-vao-" + L.quem)
            .frame(width: 0, height: 0, alignment: dir ? .leading : .trailing)
            .position(x: dir ? colW + tw + 7 * k : colW - 7 * k,
                      y: yPlacaVao(aTop + CGFloat(ym) * aH, marcos.filter { $0.quem == L.quem }, aTop: aTop, aH: aH))
        }
    }

    /// a altura da placa PÉ → FREIO: o meio da faixa, ou o lugar livre mais perto se ali estiver o título de um número do mesmo
    /// lado (alturas do rotulo(): título 10,5 · número 24, pico 31 · sub 12, × 1,21 de entrelinha)
    private func yPlacaVao(_ y0: CGFloat, _ ms: [Marco], aTop: CGFloat, aH: CGFloat) -> CGFloat {
        let hP = 36 * k, tit = 12.7 * k
        let titulos: [(CGFloat, CGFloat)] = ms.map { x in
            let h = tit + (x.qual == "pico" ? 37.5 : 29) * k + (x.sub.isEmpty ? 0 : 14.5 * k)
            let t = aTop + CGFloat(x.yr) * aH - h / 2
            return (t - 2 * k, t + tit + 2 * k)
        }
        var y = y0
        for _ in 0..<3 {
            guard let t = titulos.first(where: { y + hP / 2 > $0.0 && y - hP / 2 < $0.1 }) else { break }
            let cima = t.0 - hP / 2, baixo = t.1 + hP / 2
            y = abs(cima - y) <= abs(baixo - y) ? cima : baixo
        }
        return y
    }

    /// o número da força: «0,71 G» (sem G zerado, «— G»), na cor do lado, sombra preta para ler por cima do palco
    private func forca(_ g: Double?, _ cor: Color) -> some View {
        let letra = CGFloat(FORCA_LETRA) * k, gL = letra * CGFloat(FORCA_G_EM)
        return HStack(alignment: .firstTextBaseline, spacing: gL * CGFloat(FORCA_G_MARGEM_EM)) {
            Text(g.map { n($0, 2) } ?? "—").font(sans(letra, .bold)).tracking(-0.025 * letra).foregroundColor(cor)
            Text("G").font(sans(gL, .medium)).foregroundColor(CI.t2)
        }
        .fixedSize()
        .shadow(color: .black.opacity(0.95), radius: 7 * k)
        .shadow(color: .black.opacity(0.9), radius: 2 * k)
    }

    /// os marcos de um lado, afastados para não encavalar (AFASTA), dentro da faixa MARCO_DE…MARCO_ATE
    private func posicionar(_ L: Lado, _ Y: (Double) -> Double) -> [Marco] {
        let mk = L.p.marcos
        var it: [Marco] = []
        // TIROU O PÉ (espelho de palcoFreada da web, 62a800f4a — Flávio 11/11: «marque o ponto em que ele tirou o pé do
        // acelerador somente pelo GPS por enquanto, depois nós vamos pegar isso da FT470»): metro e km/h prontos do `tempo`
        // da Frenagem; ali ele não freia, então fL = 0 e o anel abraça o eixo
        if let tp = L.p.tempo?.marcos.tirouPe, let tm = tp.m {
            it.append(Marco(quem: L.quem, qual: "tirou", m: tm, rot: "TIROU O PÉ", num: mt(tm), un: "m",
                            sub: tp.kmh.map { "a " + n($0, 0) + " km/h" } ?? "", fL: 0))
        }
        it.append(Marco(quem: L.quem, qual: "pisou", m: mk.pisou.m, rot: "PISOU", num: mt(mk.pisou.m), un: "m",
                        sub: mk.pisou.kmh.map { "a " + n($0, 0) + " km/h" } ?? "", fL: mk.pisou.fsLinha))
        if let pc = mk.pico, let f = pc.f {
            it.append(Marco(quem: L.quem, qual: "pico", m: pc.m, rot: "PICO", num: n(f, 2), un: "G", sub: "aos " + mt(pc.m) + " m", fL: pc.fsLinha))
        }
        it.append(Marco(quem: L.quem, qual: "soltou", m: mk.soltou.m, rot: "SOLTOU", num: mt(mk.soltou.m), un: "m",
                        sub: mk.soltou.kmh.map { "a " + n($0, 0) + " km/h" } ?? "", fL: mk.soltou.fsLinha))
        for j in it.indices { it[j].y = lim(Y(it[j].m)) }
        it.sort { $0.y < $1.y }
        for j in it.indices { it[j].yr = max(it[j].y, j > 0 ? it[j - 1].yr + AFASTA : MARCO_DE) }
        for j in it.indices.reversed() {
            let teto = j == it.count - 1 ? MARCO_ATE : it[j + 1].yr - AFASTA
            if it[j].yr > teto { it[j].yr = teto }
        }
        return it
    }

    /// o número de um marco na BEIRADA da caixa (.cif-m da web, a75766e3b): o da melhor encostado na esquerda (texto à
    /// esquerda), o da feita na direita (texto à direita); entre o texto e o fio, um traço fino da cor (::after: 1 de altura,
    /// opacidade .5, a MARCO_TRACO_VAO do texto) no meio da altura do número
    private func rotulo(_ x: Marco, _ cor: Color, _ esq: Bool) -> some View {
        let texto = VStack(alignment: esq ? .leading : .trailing, spacing: 0) {
            Text(x.rot).font(sans(10.5 * k, .bold)).tracking(2.3 * k).foregroundColor(cor)
            (Text(x.num).font(sans((x.qual == "pico" ? 31 : 24) * k, .bold)).foregroundColor(CI.t1)
             + Text(" " + x.un).font(sans((x.qual == "pico" ? 13 : 10) * k, .medium)).foregroundColor(CI.t2))
                .lineLimit(1).minimumScaleFactor(0.7)
            if !x.sub.isEmpty { Text(x.sub).font(sans(12 * k)).foregroundColor(CI.t2).lineLimit(1).minimumScaleFactor(0.8) }
        }.layoutPriority(1)
        let traco = Rectangle().fill(cor.opacity(0.5)).frame(minWidth: 0, maxWidth: .infinity).frame(height: max(1, k))
        return HStack(alignment: .center, spacing: 0) {
            if esq { texto; traco.padding(.leading, MARCO_TRACO_VAO * k) }
            else { traco.padding(.trailing, MARCO_TRACO_VAO * k); texto }
        }
    }

    private func desenhar(_ ctx0: GraphicsContext, colW: CGFloat, tw: CGFloat, vao: CGFloat, aTop: CGFloat, aH: CGFloat, y0: Double, y1: Double,
                          Y: @escaping (Double) -> Double, meia: @escaping (Double?) -> Double, lados: [Lado], marcos: [Marco]) {
        var ctx = ctx0
        let x0 = colW, bocaR = tw * 0.085
        let px: (Double) -> CGFloat = { x0 + CGFloat($0) * tw }, py: (Double) -> CGFloat = { aTop + CGFloat($0) * aH }
        let unid = CGAffineTransform(a: tw, b: 0, c: 0, d: aH, tx: x0, ty: aTop)
        let cheio = lados.last!, tinta = cheio.quem == "feita" ? TINTA_FEITA : TINTA_MELHOR
        let naJanela: (CurvaInteira.Passagem) -> [CurvaInteira.Pt] = { p in p.pts.filter { $0.m >= y0 - 1e-9 && $0.m <= y1 + 1e-9 } }
        let ptsC = naJanela(cheio.p)
        // fios dos números: do lado do tubo até a coluna (horizontal no marco, vertical até a altura do número)
        for x in marcos {
            let esq = x.quem == "melhor", cor = esq ? CI.verde : CI.laranja, y = py(x.y), yr = py(x.yr)
            let xa = esq ? colW - vao : colW + tw, xb = esq ? colW : colW + tw + vao, xv = esq ? colW - vao : colW + tw + vao
            var f = Path(); f.move(to: CGPoint(x: xa, y: y)); f.addLine(to: CGPoint(x: xb, y: y))
            if abs(yr - y) > 0.004 * aH { f.move(to: CGPoint(x: xv, y: min(y, yr))); f.addLine(to: CGPoint(x: xv, y: max(y, yr))) }
            ctx.stroke(f, with: .color(cor.opacity(0.5)), lineWidth: max(1, k))
        }
        // o tubo de vidro (bocas em elipse), o piso refletindo a cor do sólido
        let tubo = CGRect(x: x0, y: aTop - bocaR, width: tw, height: aH + 2 * bocaR)
        let corpoTubo = Path(roundedRect: tubo, cornerSize: CGSize(width: tw / 2, height: bocaR))
        ctx.fill(corpoTubo, with: .linearGradient(Gradient(stops: [.init(color: CI.t(0.045), location: 0), .init(color: CI.t(0.01), location: 0.3), .init(color: .black.opacity(0.22), location: 1)]),
                                                 startPoint: CGPoint(x: 0, y: tubo.minY), endPoint: CGPoint(x: 0, y: tubo.maxY)))
        ctx.fill(corpoTubo, with: .linearGradient(Gradient(stops: [.init(color: .white.opacity(0.075), location: 0), .init(color: .white.opacity(0.015), location: 0.09), .init(color: .clear, location: 0.24),
                                                                   .init(color: .clear, location: 0.76), .init(color: .white.opacity(0.012), location: 0.91), .init(color: .white.opacity(0.055), location: 1)]),
                                                 startPoint: CGPoint(x: tubo.minX, y: 0), endPoint: CGPoint(x: tubo.maxX, y: 0)))
        ctx.stroke(corpoTubo, with: .color(CI.t(0.10)), lineWidth: max(1, k))
        let piso = Path(ellipseIn: CGRect(x: x0, y: aTop + aH - bocaR, width: tw, height: 2 * bocaR))
        ctx.fill(piso, with: .radialGradient(Gradient(colors: [cheio.cor.opacity(0.34), .clear]), center: CGPoint(x: x0 + tw / 2, y: aTop + aH), startRadius: 0, endRadius: tw * 0.36))
        ctx.stroke(piso, with: .color(CI.t(0.07)), lineWidth: max(1, k))
        // VÃO PÉ → FREIO (Flávio 11/11 ~18h3x: «pinta de um jeito bacana para a gente perceber [...] quando ele tira o pé do
        // acelerador e [...] o ponto em que ele pisa no freio [...] hachurada [...] e coloca a diferença de metros»): faixa
        // listrada do TIROU O PÉ ao PISOU na metade do tubo de cada passagem (melhor à esquerda, feita à direita; sem feita,
        // o tubo inteiro), atrás do sólido — a mesma da web (curva-inteira-tela.js, data-ci-vao). Metros = peFreioM do cérebro.
        for L in lados {
            guard let tm = L.p.tempo?.marcos.tirouPe?.m, let dm = L.p.tempo?.peFreioM, dm > 0 else { continue }
            let ya = py(lim(Y(tm))), yb = py(lim(Y(tm + dm))), metade = lados.count > 1
            let xa = metade && L.lado > 0 ? px(0.5) : px(0), xb = metade && L.lado < 0 ? px(0.5) : px(1)
            let faixa = CGRect(x: xa, y: yb, width: xb - xa, height: max(1, ya - yb))
            ctx.fill(Path(faixa), with: .color(L.cor.opacity(0.12)))
            var riscos = Path(), x = xa - faixa.height
            while x < xb { riscos.move(to: CGPoint(x: x, y: ya)); riscos.addLine(to: CGPoint(x: x + faixa.height, y: yb)); x += 13 * k }
            var listras = ctx
            listras.clip(to: Path(faixa))
            listras.stroke(riscos, with: .color(L.cor.opacity(0.62)), lineWidth: max(1, 1.5 * k))
            var bordas = Path()
            bordas.move(to: CGPoint(x: xa, y: ya)); bordas.addLine(to: CGPoint(x: xb, y: ya))
            bordas.move(to: CGPoint(x: xa, y: yb)); bordas.addLine(to: CGPoint(x: xb, y: yb))
            ctx.stroke(bordas, with: .color(L.cor), lineWidth: max(1, 1.5 * k))
        }
        // marcas de 10 m nas bordas, um aro a cada 50 m e o aro claro da linha de entrada; arcos do sólido a cada 10 m
        var arcos = Path()
        var m = (y0 / 10).rounded(.up) * 10
        while m <= y1 + 1e-9 {
            let y = py(Y(m)), cinquenta = Int(m.rounded()) % 50 == 0, w = (cinquenta ? 0.04 : 0.018) * tw
            var tk = Path(); tk.move(to: CGPoint(x: x0, y: y)); tk.addLine(to: CGPoint(x: x0 + w, y: y))
            tk.move(to: CGPoint(x: x0 + tw - w, y: y)); tk.addLine(to: CGPoint(x: x0 + tw, y: y))
            ctx.stroke(tk, with: .color(CI.t(cinquenta ? 0.26 : 0.13)), lineWidth: max(1, k))
            if cinquenta {
                let aro = Path(ellipseIn: CGRect(x: x0, y: y - bocaR, width: tw, height: 2 * bocaR))
                if abs(m) < 1e-9 {
                    ctx.stroke(aro, with: .color(CI.t(0.12)), lineWidth: 4 * k)
                    ctx.stroke(aro, with: .color(CI.t(0.42)), lineWidth: max(1, k))
                } else { ctx.stroke(aro, with: .color(CI.t(0.07)), lineWidth: max(1, k)) }
            }
            if let q = ptsC.first(where: { abs($0.m - m) < 1.01 }) {
                let w = meia(q.fs)
                if w > 0.03 {
                    // meia elipse da frente (a de baixo), como o arco «A w w·ACHATA 0 0 0» do desenho esticado da web
                    let cxp = px(0.5), rx = CGFloat(w) * tw, ry = CGFloat(w * ACHATA) * aH
                    for s in 0...16 {
                        let a = Double(s) / 16 * .pi, p = CGPoint(x: cxp - rx * CGFloat(cos(a)), y: y + ry * CGFloat(sin(a)))
                        if s == 0 { arcos.move(to: p) } else { arcos.addLine(to: p) }
                    }
                }
            }
            m += 10
        }
        let dC = fita(ptsC, 0.5, meia, Y).applying(unid)
        let luz: (Double, Double) -> Path = { s, kd in fita(ptsC, 0.5, meia, Y, s, kd).applying(unid) }
        // brilho por trás do sólido
        ctx.drawLayer { c in c.opacity = 0.55; c.addFilter(.blur(radius: 18 * k)); c.fill(dC, with: .color(cheio.cor)) }
        // metade de trás dos anéis (por baixo do sólido)
        let aneis: [(Marco, CGRect, Color)] = marcos.map { x in
            let L = lados.first { $0.quem == x.quem }!, r = min(0.5, meia(x.fL) + ANEL_FOLGA), w = CGFloat(2 * r) * tw
            return (x, CGRect(x: px(0.5) - w / 2, y: py(x.y) - w * 0.12, width: w, height: w * 0.24), L.cor)
        }
        for (_, r, cor) in aneis {
            var c = ctx; c.clip(to: Path(CGRect(x: r.minX - 4, y: r.minY - 4, width: r.width + 8, height: r.height / 2 + 4)))
            c.stroke(Path(ellipseIn: r), with: .color(cor.opacity(0.34)), lineWidth: 1.5 * k)
        }
        // o sólido: pele (sombra à direita) + camadas de luz recortadas por ele + arcos + contorno
        let bb = dC.boundingRect
        ctx.fill(dC, with: .linearGradient(Gradient(stops: [.init(color: tinta.base, location: 0), .init(color: tinta.base, location: 0.45), .init(color: tinta.sombra, location: 1)]),
                                           startPoint: CGPoint(x: bb.minX, y: 0), endPoint: CGPoint(x: bb.maxX, y: 0)))
        ctx.drawLayer { c in
            c.clip(to: dC)
            c.drawLayer { b in
                b.addFilter(.blur(radius: 3 * k))
                b.fill(luz(0.84, 0.10), with: .color(tinta.meio.opacity(0.9)))
                b.fill(luz(0.54, 0.21), with: .color(tinta.claro.opacity(0.8)))
                b.fill(luz(0.18, 0.35), with: .color(tinta.luz.opacity(0.92)))
                b.fill(luz(0.05, -0.88), with: .color(tinta.claro.opacity(0.45)))
            }
            c.stroke(arcos, with: .color(.black.opacity(0.24)), lineWidth: max(1, k))
        }
        ctx.stroke(dC, with: .color(tinta.claro.opacity(0.5)), style: StrokeStyle(lineWidth: max(1, k), lineJoin: .round))
        // a MELHOR: casca de vidro verde em volta do sólido
        if R.feita != nil {
            let ptsM = naJanela(R.melhor), dM = fita(ptsM, 0.5, meia, Y).applying(unid), bm = dM.boundingRect
            ctx.fill(dM, with: .linearGradient(Gradient(stops: [.init(color: CI.verde.opacity(0.36), location: 0), .init(color: CI.verde.opacity(0.10), location: 0.14),
                                                                 .init(color: CI.verde.opacity(0.03), location: 0.5), .init(color: CI.verde.opacity(0.09), location: 0.86), .init(color: CI.verde.opacity(0.30), location: 1)]),
                                               startPoint: CGPoint(x: bm.minX, y: 0), endPoint: CGPoint(x: bm.maxX, y: 0)))
            ctx.drawLayer { c in c.addFilter(.blur(radius: 1 * k)); c.fill(fita(ptsM, 0.5, meia, Y, 0.035, 0.8).applying(unid), with: .color(rgb(0xE8, 0xFF, 0xF3, 0.55))) }
            ctx.stroke(dM, with: .color(CI.fundo.opacity(0.5)), style: StrokeStyle(lineWidth: 4 * k, lineJoin: .round))
            ctx.stroke(dM, with: .color(CI.verde), style: StrokeStyle(lineWidth: 1.8 * k, lineJoin: .round))
        }
        // fios do tubo até o anel, metade da frente dos anéis e os pontos na ponta do anel
        for (x, r, cor) in aneis {
            let L = lados.first { $0.quem == x.quem }!, bx = L.lado < 0 ? r.minX : r.maxX, y = py(x.y)
            var f = Path(); f.move(to: CGPoint(x: L.lado < 0 ? x0 : x0 + tw, y: y)); f.addLine(to: CGPoint(x: bx, y: y))
            ctx.stroke(f, with: .color(cor.opacity(0.5)), lineWidth: max(1, k))
            var c = ctx; c.clip(to: Path(CGRect(x: r.minX - 4, y: r.midY, width: r.width + 8, height: r.height / 2 + 4)))
            c.stroke(Path(ellipseIn: r), with: .color(cor), lineWidth: 1.5 * k)
            let pt = Path(ellipseIn: CGRect(x: bx - 4.5 * k, y: y - 4.5 * k, width: 9 * k, height: 9 * k))
            ctx.drawLayer { g in g.addFilter(.blur(radius: 4 * k)); g.fill(pt, with: .color(cor)) }
            ctx.fill(pt, with: .color(CI.fundo)); ctx.stroke(pt, with: .color(cor), lineWidth: 2 * k)
        }
        // a boca do tubo e o reflexo do vidro
        let boca = Path(ellipseIn: CGRect(x: x0, y: aTop - bocaR, width: tw, height: 2 * bocaR))
        ctx.fill(boca, with: .radialGradient(Gradient(colors: [.black.opacity(0.5), .black.opacity(0.15), .white.opacity(0.03)]), center: CGPoint(x: x0 + tw / 2, y: aTop), startRadius: 0, endRadius: tw / 2))
        ctx.stroke(boca, with: .color(CI.t(0.20)), lineWidth: max(1, k))
        ctx.fill(corpoTubo, with: .linearGradient(Gradient(stops: [.init(color: .clear, location: 0.04), .init(color: .white.opacity(0.11), location: 0.08), .init(color: .white.opacity(0.03), location: 0.12),
                                                                   .init(color: .clear, location: 0.19), .init(color: .clear, location: 0.88), .init(color: .white.opacity(0.05), location: 0.93), .init(color: .clear, location: 0.97)]),
                                                 startPoint: CGPoint(x: tubo.minX, y: 0), endPoint: CGPoint(x: tubo.maxX, y: 0)))
    }
}

// MARK: - ESQUERDA, vista TEMPO: a linha do tempo da freada (palcoTempo da web, 11/11)

private let MARCOS_TEMPO: [(String, String)] = [("tirouPe", "TIROU O PÉ"), ("toque", "TOQUE"), ("pisou", "PISOU"), ("pico", "PICO"), ("soltou", "SOLTOU")]
/// folga mínima entre dois nomes de marco na mesma fileira (fração da largura do quadro)
private let AFASTA_TEMPO = 0.105
/// os segundos com vírgula e sinal só quando negativo (seg da web)
private func seg(_ v: Double) -> String { (v < 0 ? "−" : "") + n(v, 2) }

/// FORÇA × SEGUNDOS: a melhor (verde) e a feita (laranja) alinhadas no «tirou o pé» (0 s). Cada décimo é um ponto no meio do
/// décimo; décimo sem leitura corta a linha. Marcos: risco vertical + nome e segundos — os da melhor em cima do quadro, os da
/// feita embaixo. Guias tracejadas no TOQUE e no PISOU. Só escala de desenho e texto do `tempo` que vem pronto no pacote.
private struct PalcoTempo: View {
    let R: Papeis
    let k: CGFloat

    private struct Lado { let quem: String; let p: CurvaInteira.Passagem; let T: CurvaInteira.Tempo; let cor: Color }
    private struct NomeMarco { let q: String; let rot: String; let x: Double; let s: Double; var xr = 0.0 }

    private var lados: [Lado] {
        var L: [Lado] = []
        if let T = R.melhor.tempo { L.append(Lado(quem: "melhor", p: R.melhor, T: T, cor: CI.verde)) }
        if let f = R.feita, let T = f.tempo { L.append(Lado(quem: "feita", p: f, T: T, cor: CI.laranja)) }
        return L
    }

    var body: some View {
        let L = lados
        if L.isEmpty {
            Text("Sem a linha do tempo desta freada.").font(sans(12.5 * k)).foregroundColor(CI.t3)
                .padding(.vertical, 20 * k).frame(maxWidth: .infinity, maxHeight: .infinity, alignment: .topLeading)
        } else {
            GeometryReader { g in quadro(L, g.size) }
        }
    }

    private static func marco(_ mk: CurvaInteira.Tempo.Marcos, _ q: String) -> CurvaInteira.Tempo.Marco? {
        switch q { case "tirouPe": return mk.tirouPe; case "toque": return mk.toque; case "pisou": return mk.pisou; case "pico": return mk.pico; default: return mk.soltou }
    }

    /// os nomes dos marcos de um lado, afastados para não encavalar (AFASTA_TEMPO), entre 0,03 e 0,97 da largura
    private func nomes(_ L: Lado, _ X: (Double) -> Double) -> [NomeMarco] {
        var it = MARCOS_TEMPO.compactMap { par in PalcoTempo.marco(L.T.marcos, par.0).map { NomeMarco(q: par.0, rot: par.1, x: X($0.s), s: $0.s) } }
        for j in it.indices { it[j].xr = max(it[j].x, j > 0 ? it[j - 1].xr + AFASTA_TEMPO : 0.03) }
        for j in it.indices.reversed() {
            let teto = j == it.count - 1 ? 0.97 : it[j + 1].xr - AFASTA_TEMPO
            if it[j].xr > teto { it[j].xr = teto }
        }
        return it
    }

    @ViewBuilder private func quadro(_ L: [Lado], _ tam: CGSize) -> some View {
        // .cif-tp-q: 44 à esquerda (números do eixo), 12 à direita, 58 em cima (nomes da melhor) e embaixo (eixo + nomes da feita)
        let q = CGRect(x: 44 * k, y: 58 * k, width: max(10, tam.width - 56 * k), height: max(10, tam.height - 116 * k))
        let x0 = L.map(\.T.deS).min()!, x1raw = L.map(\.T.ateS).max()!, x1 = x1raw > x0 ? x1raw : x0 + 1
        let fs = L.flatMap { $0.T.linha.compactMap(\.f) }
        let topo = max(0.6, (((fs + [0]).max()! + 0.05) * 5).rounded(.up) / 5), base = min(0, ((fs + [0]).min()! * 10).rounded(.down) / 10)
        let X: (Double) -> Double = { ($0 - x0) / (x1 - x0) }, Y: (Double) -> Double = { 1 - ($0 - base) / (topo - base) }
        let ticks = stride(from: (x0 * 2).rounded(.up) / 2, through: x1 + 1e-9, by: 0.5).map { $0 }
        let niveis = stride(from: 0.0, through: topo + 1e-9, by: 0.2).map { $0 }
        let g = R.fr.guias
        let guias: [(Double, String)] = ([(g.toqueF, "toque"), (g.freioF, "pisou")] as [(Double?, String)]).compactMap { par in par.0.map { ($0, par.1) } }
        let porLado = L.map { ($0, nomes($0, X)) }
        ZStack(alignment: .topLeading) {
            Canvas { ctx, sz in
                let px: (Double) -> CGFloat = { CGFloat($0) * sz.width }, py: (Double) -> CGFloat = { CGFloat($0) * sz.height }
                let fio = max(1, k)
                // eixo: um risco a cada 0,5 s; o zero (o «tirou o pé») mais forte
                for t in ticks { tracejada(&ctx, CGPoint(x: px(X(t)), y: 0), CGPoint(x: px(X(t)), y: sz.height), CI.t(abs(t) < 1e-9 ? 0.28 : 0.08), fio, []) }
                tracejada(&ctx, CGPoint(x: 0, y: py(Y(0))), CGPoint(x: sz.width, y: py(Y(0))), CI.t(0.3), fio, [])
                for (f, _) in guias { tracejada(&ctx, CGPoint(x: 0, y: py(Y(f))), CGPoint(x: sz.width, y: py(Y(f))), CI.t(0.22), fio, [5 * k, 5 * k]) }
                for (Ld, it) in porLado {
                    // a linha por décimo: um ponto no meio de cada décimo; décimo sem leitura abre um buraco
                    let d = Ld.T.decimoS ?? 0.1
                    var linha = Path(), area = Path(), run: [CGPoint] = []
                    func fecha() {
                        if run.count > 1 {
                            linha.move(to: run[0]); for p in run.dropFirst() { linha.addLine(to: p) }
                            area.move(to: CGPoint(x: run[0].x, y: py(Y(0)))); for p in run { area.addLine(to: p) }
                            area.addLine(to: CGPoint(x: run[run.count - 1].x, y: py(Y(0)))); area.closeSubpath()
                        }
                        run = []
                    }
                    for q in Ld.T.linha { if let f = q.f { run.append(CGPoint(x: px(X(q.s + d / 2)), y: py(Y(f)))) } else { fecha() } }
                    fecha()
                    let feita = Ld.quem == "feita"
                    ctx.fill(area, with: .color(Ld.cor.opacity(feita ? 0.16 : 0.10)))
                    ctx.stroke(linha, with: .color(Ld.cor), style: StrokeStyle(lineWidth: (feita ? 2.4 : 2) * k, lineJoin: .round))
                    // marcos: risco vertical na cor (o «tirou o pé» tracejado e mais apagado)
                    for x in it {
                        let tp = x.q == "tirouPe"
                        tracejada(&ctx, CGPoint(x: px(x.x), y: 0), CGPoint(x: px(x.x), y: sz.height), Ld.cor.opacity(tp ? 0.45 : 0.6), fio, tp ? [3 * k, 4 * k] : [])
                    }
                }
            }
            .frame(width: q.width, height: q.height).clipped()
            .offset(x: q.minX, y: q.minY)
            // números do eixo dos segundos (embaixo) e da força (à esquerda)
            ForEach(ticks, id: \.self) { t in
                Text((abs(t) < 1e-9 ? "0" : seg(t)) + " s").font(mono(10.5 * k, .medium)).foregroundColor(CI.t3).fixedSize()
                    .position(x: q.minX + CGFloat(X(t)) * q.width, y: q.maxY + 3 * k + 6.5 * k)
            }
            ForEach(niveis, id: \.self) { f in
                Text(n(f, 1)).font(mono(10.5 * k, .medium)).foregroundColor(CI.t3).fixedSize()
                    .frame(width: 34 * k, alignment: .trailing).position(x: q.minX - 6 * k - 17 * k, y: q.minY + CGFloat(Y(f)) * q.height)
            }
            // o nome de cada guia, colado em cima da linha dela
            ForEach(Array(guias.enumerated()), id: \.offset) { _, gd in
                Text(gd.1 + " " + n(gd.0, 2) + " G").font(sans(10 * k)).tracking(1.2 * k).foregroundColor(CI.t3).fixedSize()
                    .frame(width: 200 * k, height: 14 * k, alignment: .bottomLeading)
                    .position(x: q.minX + 4 * k + 100 * k, y: q.minY + CGFloat(Y(gd.0)) * q.height - 7 * k)
            }
            // os nomes dos marcos: os da melhor em cima do quadro, os da feita embaixo dos números do eixo
            ForEach(Array(porLado.enumerated()), id: \.offset) { _, par in
                let Ld = par.0, it = par.1
                let cima = Ld.quem == "melhor"
                ForEach(Array(it.enumerated()), id: \.offset) { _, x in
                    VStack(spacing: 0) {
                        Text(x.rot).font(sans(10.5 * k, .bold)).tracking(1.68 * k).foregroundColor(Ld.cor)
                        (Text(seg(x.s)).font(mono(15 * k, .bold)).foregroundColor(CI.t1) + Text(" s").font(mono(10.5 * k, .bold)).foregroundColor(CI.t2))
                    }
                    .fixedSize()
                    .frame(height: 30 * k, alignment: cima ? .bottom : .top)
                    .position(x: q.minX + CGFloat(x.xr) * q.width, y: cima ? q.minY - 6 * k - 15 * k : q.maxY + 18 * k + 15 * k)
                }
            }
        }
    }
}

// MARK: - ESQUERDA, PLAY: a curva rodando no relógio real (curva-play-tela.js, 11/11)

/// o ícone do botão: play = triângulo vazado «M3 1.6v8.8l7.2-4.4z»; pause = dois traços «M3.6 1.8v8.4M8.4 1.8v8.4» (caixa de 12)
struct IconePlay: Shape {
    let pausa: Bool
    func path(in r: CGRect) -> Path {
        let u = r.width / 12, P: (Double, Double) -> CGPoint = { CGPoint(x: r.minX + CGFloat($0) * u, y: r.minY + CGFloat($1) * u) }
        var p = Path()
        if pausa {
            p.move(to: P(3.6, 1.8)); p.addLine(to: P(3.6, 10.2)); p.move(to: P(8.4, 1.8)); p.addLine(to: P(8.4, 10.2))
        } else {
            p.move(to: P(3, 1.6)); p.addLine(to: P(3, 10.4)); p.addLine(to: P(10.2, 6)); p.closeSubpath()
        }
        return p
    }
}

/// os números do instante do PLAY ([data-cp='numeros'] da web, 6f0325b87), nesta ordem: o relógio «7,4 s» · ● MELHOR V3
/// «110» km/h «0,00» G · ● FEITA V2 idem · «V2 +0,07 s atrás» (a diferença da feita para a melhor NO MESMO METRO). G de freio
/// cinza até 0,05; «—» quando a leitura não tem o número. Letra e larguras fixas da web (NUM_*): o número muda e nada pula.
struct NumerosDoPlay: View {
    let Q: QuadroDoPlay
    let k: CGFloat

    var body: some View {
        HStack(alignment: .firstTextBaseline, spacing: CGFloat(NUM_VAO) * k) {
            Text(n(Q.s, 1) + " s").font(mono(15 * k, .bold)).foregroundColor(CI.t1)
                .frame(minWidth: CGFloat(NUM_RELOGIO_EM) * 15 * k, alignment: .trailing)
                .accessibilityIdentifier("ponto-play-relogio")
            lado("melhor", "MELHOR", CI.verde, Q.melhor, Q.aM)
            if let F = Q.feita, let aF = Q.aF { lado("feita", "FEITA", CI.laranja, F, aF) }
            if let d = Q.dif {
                Text(d.0).font(mono(13 * k, .semibold)).foregroundColor(d.1)
                    .frame(minWidth: CGFloat(NUM_DIF_EM) * 13 * k, alignment: .leading)
                    .accessibilityIdentifier("ponto-play-diferenca")
            }
        }
        .font(sans(13 * k)).foregroundColor(CI.t2)
        .lineLimit(1).fixedSize()
        .accessibilityElement(children: .contain)
        .accessibilityIdentifier("ponto-play-numeros")
    }

    /// ● QUEM Vn · km/h · G de freio de uma passagem naquela leitura (numerosDe da web)
    @ViewBuilder private func lado(_ quem: String, _ rot: String, _ cor: Color, _ p: PlayCurva.Passagem, _ a: OndeNoPlay) -> some View {
        let g = a.f.map { max(0, $0) }
        HStack(spacing: 6 * k) {
            Circle().fill(cor).frame(width: 7 * k, height: 7 * k)
            Text(rot + " V\(p.volta)").font(sans(11 * k, .bold)).tracking(11 * 0.18 * k).foregroundColor(cor)
        }
        Text(a.kmh.map { n($0, 0) } ?? "—").font(mono(13 * k, .semibold)).foregroundColor(CI.t1)
            .frame(minWidth: CGFloat(NUM_KMH_EM) * 13 * k, alignment: .trailing)
            .accessibilityIdentifier("ponto-play-kmh-" + quem)
        Text("km/h")
        Text(g.map { n($0, 2) } ?? "—").font(mono(13 * k, .semibold)).foregroundColor(g.map { $0 > 0.05 } == true ? CI.t1 : CI.t3)
            .frame(minWidth: CGFloat(NUM_G_EM) * 13 * k, alignment: .trailing)
            .accessibilityIdentifier("ponto-play-g-" + quem)
        Text("G")
    }
}


// MARK: - MEIO: as 3 peças da pisada (onde freou × quanto custou · curva rápida × saída forte · passagens)

private let COR_PAPEL: [String: Color] = ["melhor": CI.verde, "feita": CI.laranja, "cinco": CI.t1, "ultima": CI.ceu]
private func passoGrade(_ r: Double) -> Double { for p in [0.05, 0.1, 0.2, 0.5, 1, 2, 5] where r / p <= 5 { return p }; return 10 }

/// as voltas que as 3 peças mostram, conforme os botões (voltasDaPisada da web): na frente as 5 melhores — ou, só com «5 últimas»,
/// a melhor sozinha como referência — e depois as últimas que não estão na frente; a FEITA do sólido entra sempre (`extra`).
private struct VoltasPisada { let cinco: [Int]; let ordem: [Int]; let extra: Int?; let modo: ModoVoltas }
private func voltasDaPisada(_ tp: PontoIdeal.Trecho, _ feitaV: Int?, _ M: ModoVoltas) -> VoltasPisada {
    let cinco = tp.cinco ?? [], ult = tp.ultimas ?? []
    let mel = tp.melhor?.volta ?? cinco.first
    let frente = M.cinco ? cinco : (mel.map { [$0] } ?? [])
    var resto = (M.ultimas ? ult : []).filter { !frente.contains($0) }
    var extra: Int? = nil
    if let f = feitaV, !frente.contains(f), !resto.contains(f), tp.passagens.contains(where: { $0.volta == f && $0.valida }) { extra = f; resto.append(f) }
    resto.sort()
    return VoltasPisada(cinco: cinco, ordem: frente + resto, extra: extra, modo: M)
}
/// a coluna estreita da Frenagem (320 px na TV; Flávio 12/11, stint de até 50 voltas): 5 melhores + 5 últimas + a FEITA eram até
/// 11 colunas e os números colavam («124,6124,6»). Ali: as 5 melhores, a FEITA (a volta analisada) e a ÚLTIMA (pisadaEstreita da web).
private func pisadaEstreita(_ tp: PontoIdeal.Trecho, _ feitaV: Int?) -> VoltasPisada {
    let Q = voltasDaPisada(tp, feitaV, ModoVoltas(cinco: true, ultimas: false))
    guard let u = tp.ultimas?.last, !Q.ordem.contains(u) else { return Q }
    let nf = max(1, Q.cinco.count), frente = Array(Q.ordem.prefix(nf)), resto = (Array(Q.ordem.dropFirst(nf)) + [u]).sorted()
    return VoltasPisada(cinco: Q.cinco, ordem: frente + resto, extra: Q.extra, modo: Q.modo)
}
private func papelDe(_ p: PontoIdeal.Passagem, _ Q: VoltasPisada, _ feitaV: Int?) -> String {
    p.melhor ? "melhor" : p.volta == feitaV ? "feita" : Q.cinco.contains(p.volta) ? "cinco" : "ultima"
}

/// um ponto de volta num quadro: x, y de 0 a 1 (y = 0 em cima)
private struct PontoQ { let volta: Int; let papel: String; let x: Double; let y: Double; var txt: String { "V\(volta)" } }
private let ORDEM_NOME: [String: Int] = ["melhor": 0, "feita": 1, "cinco": 2, "ultima": 3]
private let LADOS_NOME: [(Double, Double)] = [(1, 0), (-1, 0), (0, -1), (0, 1), (1, -1), (1, 1), (-1, -1), (-1, 1)]
private let LADOS_LONGE: [(Double, Double)] = [(2, 0), (-2, 0), (0, -2), (0, 2), (2, -1), (2, 1), (-2, -1), (-2, 1), (1, -2), (1, 2), (-1, -2), (-1, 2)]
/// o nome de cada volta ao lado do ponto (rotular da web): o primeiro lugar colado ao ponto que fica dentro do quadro e não cai
/// em cima de outro ponto, de outro nome nem de um texto fixo; a melhor e a feita escolhem primeiro e nunca ficam sem nome.
/// No app o quadro tem um tamanho só (W × H, em unidades da tela antes do k). Devolve, por ponto, (dx, dy) ou nil.
private func rotular(_ pts: [PontoQ], W: Double, H: Double, fixos: [CGRect], leves: [CGRect]) -> [CGPoint?] {
    let cruza: (CGRect, CGRect) -> Bool = { a, b in a.minX < b.maxX && a.maxX > b.minX && a.minY < b.maxY && a.maxY > b.minY }
    var lugar = [CGPoint?](repeating: nil, count: pts.count)
    var postos: [CGRect] = []
    let ordem = pts.indices.sorted { (ORDEM_NOME[pts[$0].papel]!, $0) < (ORDEM_NOME[pts[$1].papel]!, $1) }
    for j in ordem {
        let p = pts[j], w = Double(p.txt.count) * 7.4 + 4, h = 14.0, forte = ORDEM_NOME[p.papel]! <= 1
        let cands: [CGPoint] = (forte ? LADOS_NOME + LADOS_LONGE : LADOS_NOME).map { ax, ay in
            CGPoint(x: (ax == 0 ? 0 : (ax > 0 ? 1 : -1)) * (w / 2 + 11 + (abs(ax) - 1) * (w + 6)).rounded(), y: abs(ay) == 2 ? ay * 14 : ay * (ax != 0 ? 12 : 15))
        }
        let caixa: (CGPoint) -> CGRect = { c in CGRect(x: p.x * W + c.x - w / 2, y: p.y * H + c.y - h / 2, width: w, height: h) }
        let serve: (CGPoint, Bool, Bool) -> Bool = { c, comLeves, comVizinhos in
            let r = caixa(c)
            if r.minX < 0 || r.maxX > W || r.minY < 0 || r.maxY > H { return false }
            if !comVizinhos { return true }
            for (q, o) in pts.enumerated() where q != j { if cruza(r, CGRect(x: o.x * W - 8, y: o.y * H - 8, width: 16, height: 16)) { return false } }
            if postos.contains(where: { cruza(r, $0) }) || fixos.contains(where: { cruza(r, $0) }) { return false }
            return !comLeves || !leves.contains(where: { cruza(r, $0) })
        }
        var c = cands.first { serve($0, true, true) } ?? cands.first { serve($0, false, true) }
        if c == nil && forte { c = cands.first { serve($0, false, false) } ?? cands[0] }
        if let c { lugar[j] = c; postos.append(caixa(c)) }
    }
    return lugar
}

/// o quadro de vidro dos dois gráficos: eixos à esquerda (38) e embaixo (20); desenho por `pintar` em unidades de 0 a 1
private struct QuadroCI<Extra: View>: View {
    let k: CGFloat
    var verdeNoCanto = false
    let pontos: [PontoQ]
    let fixos: (Double, Double) -> [CGRect]
    let leves: (Double, Double) -> [CGRect]
    let pintar: (inout GraphicsContext, CGSize) -> Void
    @ViewBuilder let extra: (CGSize) -> Extra
    var body: some View {
        GeometryReader { g in
            let q = CGRect(x: 38 * k, y: 9 * k, width: max(10, g.size.width - 50 * k), height: max(10, g.size.height - 29 * k))
            let W = Double(q.width / k), H = Double(q.height / k)
            let lugar = rotular(pontos, W: W, H: H, fixos: fixos(W, H), leves: leves(W, H))
            ZStack(alignment: .topLeading) {
                RoundedRectangle(cornerRadius: 6 * k)
                    .fill(LinearGradient(colors: [CI.t(0.032), CI.t(0.006)], startPoint: .top, endPoint: .bottom))
                    .overlay(verdeNoCanto ? AnyView(RoundedRectangle(cornerRadius: 6 * k).fill(RadialGradient(colors: [CI.verde.opacity(0.11), .clear], center: .topTrailing, startRadius: 0, endRadius: q.width * 0.62))) : AnyView(EmptyView()))
                    .overlay(RoundedRectangle(cornerRadius: 6 * k).stroke(CI.t(0.065), lineWidth: max(1, k)))
                    .frame(width: q.width, height: q.height).offset(x: q.minX, y: q.minY)
                Canvas { ctx, tam in var c = ctx; c.clip(to: Path(roundedRect: CGRect(origin: .zero, size: tam), cornerRadius: 6 * k)); pintar(&c, tam) }
                    .frame(width: q.width, height: q.height).offset(x: q.minX, y: q.minY)
                extra(q.size).frame(width: q.width, height: q.height, alignment: .topLeading).offset(x: q.minX, y: q.minY)
                // pontos (de trás para a frente: últimas · 5 melhores · feita · melhor) e os nomes
                ForEach(Array(pontos.enumerated().sorted { (ORDEM_NOME[$0.element.papel]! , $0.offset) > (ORDEM_NOME[$1.element.papel]!, $1.offset) }), id: \.offset) { j, p in
                    let cor = COR_PAPEL[p.papel] ?? CI.t2, x = q.minX + CGFloat(p.x) * q.width, y = q.minY + CGFloat(p.y) * q.height
                    let grande = p.papel == "melhor" || p.papel == "feita", r = (grande ? 7 : 5.5) * k
                    Group {
                        if p.papel == "ultima" {
                            Circle().fill(CI.fundo).overlay(Circle().stroke(cor, lineWidth: 2 * k))
                        } else {
                            Circle().fill(RadialGradient(colors: [cor.mix(.white, 0.6), cor, cor.mix(.black, 0.42)], center: UnitPoint(x: 0.34, y: 0.3), startRadius: 0, endRadius: r * 1.4))
                                .shadow(color: cor.opacity(grande ? 0.9 : 0.6), radius: (grande ? 7 : 4.5) * k)
                        }
                    }
                    .frame(width: 2 * r, height: 2 * r).overlay(Circle().stroke(CI.fundo, lineWidth: 1.5 * k).padding(-1.5 * k))
                    .position(x: x, y: y)
                    if let l = lugar[j] {
                        Text(p.txt).font(mono(11.5 * k, grande ? .bold : .semibold)).foregroundColor(p.papel == "cinco" ? CI.t2 : cor).fixedSize()
                            .position(x: x + l.x * k, y: y + l.y * k)
                    }
                }
            }
        }
    }
}
private extension Color {
    /// color-mix(in srgb, self p%, outra)
    func mix(_ outra: Color, _ p: Double) -> Color {
        let a = UIColor(self), b = UIColor(outra)
        var r1: CGFloat = 0, g1: CGFloat = 0, b1: CGFloat = 0, a1: CGFloat = 0, r2: CGFloat = 0, g2: CGFloat = 0, b2: CGFloat = 0, a2: CGFloat = 0
        a.getRed(&r1, green: &g1, blue: &b1, alpha: &a1); b.getRed(&r2, green: &g2, blue: &b2, alpha: &a2)
        let q = CGFloat(1 - p)
        return Color(red: Double(r1 * (1 - q) + r2 * q), green: Double(g1 * (1 - q) + g2 * q), blue: Double(b1 * (1 - q) + b2 * q))
    }
}
private func tracejada(_ ctx: inout GraphicsContext, _ a: CGPoint, _ b: CGPoint, _ cor: Color, _ w: CGFloat, _ traco: [CGFloat]) {
    var p = Path(); p.move(to: a); p.addLine(to: b)
    ctx.stroke(p, with: .color(cor), style: StrokeStyle(lineWidth: w, dash: traco))
}

/// ONDE FREOU × QUANTO CUSTOU: cada volta é um ponto — para a direita freou mais tarde, para cima custou menos (a melhor na linha
/// verde do zero). A cápsula do zero até o ponto é o tempo perdido (clara na curva, cheia na reta até a curva seguinte); faixa
/// verde = onde a freada paga; a linha verde curva = a tendência do custo pelo ponto de freada.
private struct CaixaOndeFreou: View {
    let tp: PontoIdeal.Trecho, igualS: Double, feitaV: Int?, modo: ModoVoltas, k: CGFloat
    var body: some View {
        let Q = voltasDaPisada(tp, feitaV, modo)
        let ps = tp.passagens.filter { $0.valida && $0.freou && $0.pisouM != nil && $0.deltaS != nil && ($0.melhor || Q.ordem.contains($0.volta)) }
        return Caixa(k: k, padTopo: 11, padLado: 16, padBaixo: 9) {
            VStack(alignment: .leading, spacing: 4 * k) {
                HStack(alignment: .firstTextBaseline) {
                    titulo("Onde freou", "quanto custou", k)
                    Spacer(minLength: 8 * k)
                    if tp.melhor != nil && !ps.isEmpty { Text("frear mais tarde →").font(sans(11.5 * k)).foregroundColor(CI.t3) }
                }
                if let mel = tp.melhor, !ps.isEmpty { grafico(mel, ps, Q) } else {
                    Text("Sem passagem válida com freada medida nesta curva.").font(sans(13 * k)).foregroundColor(CI.t3).padding(.vertical, 10 * k)
                    Spacer(minLength: 0)
                }
            }
        }
    }
    private func grafico(_ mel: PontoIdeal.Melhor, _ ps: [PontoIdeal.Passagem], _ Q: VoltasPisada) -> some View {
        let td = tp.tendencia.curva != nil ? tp.tendencia : nil, fx = tp.faixa
        let dc: (PontoIdeal.Passagem) -> Double? = { p in p.curvaS.flatMap { c in mel.curvaS.map { c - $0 } } }
        var xs = ps.compactMap(\.pisouM), ys = [0, igualS]
        for p in ps { ys.append(p.deltaS!); if let c = dc(p) { ys.append(c) } }
        if let fx { xs += [fx.deM, fx.ateM] }
        if let c = td?.curva { xs += c.map(\.m) }
        let a0 = xs.min()! - 5, a1 = xs.max()! + 5
        var b0 = ys.min()!, b1 = ys.max()!
        let fol = max((b1 - b0) * 0.14, 0.03); b0 -= fol; b1 += fol
        let X: (Double) -> Double = { ($0 - a0) / (a1 - a0) }, Y: (Double) -> Double = { ($0 - b0) / (b1 - b0) }
        let pm: Double = a1 - a0 > 160 ? 50 : a1 - a0 > 90 ? 20 : 10, st = passoGrade(b1 - b0)
        let gx = stride(from: (a0 / pm).rounded(.up) * pm, through: a1, by: pm).map { $0 }
        let gy = stride(from: (b0 / st - 1e-9).rounded(.up) * st, through: b1 + 1e-9, by: st).map { $0 }
        let pts = ps.map { PontoQ(volta: $0.volta, papel: papelDe($0, Q, feitaV), x: lim(X($0.pisouM!)), y: lim(Y($0.deltaS!))) }
        let y0 = lim(Y(0))
        let caps = ps.filter { !$0.melhor }
        return VStack(alignment: .leading, spacing: 0) {
        QuadroCI(k: k, pontos: pts, fixos: { _, _ in [] }, leves: { W, H in caps.map { p in
            let x = lim(X(p.pisouM!)), y = lim(Y(p.deltaS!)); return CGRect(x: x * W - 5, y: min(y0, y) * H, width: 10, height: abs(y - y0) * H) } },
               pintar: { c, tam in
            let px: (Double) -> CGFloat = { CGFloat($0) * tam.width }, py: (Double) -> CGFloat = { CGFloat($0) * tam.height }
            for g in gx { tracejada(&c, CGPoint(x: px(X(g)), y: 0), CGPoint(x: px(X(g)), y: tam.height), CI.t(0.06), max(1, k), []) }
            for v in gy where abs(v) >= 1e-9 { tracejada(&c, CGPoint(x: 0, y: py(Y(v))), CGPoint(x: tam.width, y: py(Y(v))), CI.t(0.05), max(1, k), []) }
            if igualS > 0 { c.fill(Path(CGRect(x: 0, y: py(Y(0)), width: tam.width, height: py(Y(igualS)) - py(Y(0)))), with: .color(CI.verde.opacity(0.07))) }
            if let fx {
                let f0 = lim(X(fx.deM)), f1 = lim(X(fx.ateM))
                c.fill(Path(CGRect(x: px(f0), y: 0, width: px(max(0.004, f1 - f0)), height: tam.height)), with: .color(CI.verde.opacity(0.075)))
                for f in [f0, f1] { tracejada(&c, CGPoint(x: px(f), y: 0), CGPoint(x: px(f), y: tam.height), CI.verde.opacity(0.45), max(1, k), [3 * k, 3 * k]) }
            }
            if let curva = td?.curva {
                var d = Path()
                for (j, q) in curva.enumerated() { let p = CGPoint(x: px(X(q.m)), y: py(Y(q.s - mel.totalS))); if j == 0 { d.move(to: p) } else { d.addLine(to: p) } }
                c.stroke(d, with: .color(CI.verde.opacity(0.16)), style: StrokeStyle(lineWidth: 7 * k, lineJoin: .round))
                c.stroke(d, with: .color(CI.verde.opacity(0.9)), style: StrokeStyle(lineWidth: 2 * k, lineJoin: .round))
            }
            tracejada(&c, CGPoint(x: 0, y: py(Y(0))), CGPoint(x: tam.width, y: py(Y(0))), CI.verde.opacity(0.6), max(1, k), [])
            // a cápsula do tempo perdido de cada volta (menos a melhor)
            for p in caps {
                let x = px(X(p.pisouM!))
                func cap(_ de: Double, _ ate: Double, _ cor: Color) {
                    guard abs(ate - de) >= 1e-9 else { return }
                    let r = CGRect(x: x - 3 * k, y: min(py(Y(de)), py(Y(ate))), width: 6 * k, height: abs(py(Y(ate)) - py(Y(de))))
                    c.drawLayer { g in g.addFilter(.blur(radius: 4 * k)); g.fill(Path(roundedRect: r, cornerRadius: 3 * k), with: .color(cor.opacity(0.5))) }
                    c.fill(Path(roundedRect: r, cornerRadius: 3 * k), with: .linearGradient(Gradient(colors: [cor.mix(.white, 0.62), cor, cor.mix(.black, 0.6)]), startPoint: CGPoint(x: r.minX, y: 0), endPoint: CGPoint(x: r.maxX, y: 0)))
                }
                if let cs = dc(p) { cap(0, cs, CI.laranja.opacity(0.5)); cap(cs, p.deltaS!, CI.laranja) } else { cap(0, p.deltaS!, CI.laranja) }
            }
        }, extra: { tam in
            ZStack(alignment: .topLeading) {
                ForEach(gx, id: \.self) { g in
                    Text(mt(g)).font(mono(10.5 * k, .medium)).foregroundColor(CI.t3).fixedSize().position(x: CGFloat(X(g)) * tam.width, y: tam.height + 10 * k)
                }
                ForEach(gy, id: \.self) { v in
                    let zero = abs(v) < 1e-9
                    Text(zero ? "0" : sg(v, st < 0.1 ? 2 : 1)).font(mono(10.5 * k, .medium)).foregroundColor(zero ? CI.verde : CI.t3).fixedSize()
                        .frame(width: 34 * k, alignment: .trailing).position(x: -7 * k - 17 * k, y: CGFloat(Y(v)) * tam.height)
                }
            }
        })
        legenda([(nil, "m da entrada × s acima da melhor"), (CI.laranja.opacity(0.5), "perdido na curva"), (CI.laranja, "na reta até " + curto(tp.ateNome)),
                 (CI.verde.opacity(0.6), td?.vale == true ? "faixa ideal" : "faixa da melhor ± 5 m")], k).lineLimit(2).padding(.top, 3 * k)
        }
    }
}

/// CURVA RÁPIDA × SAÍDA FORTE: cada volta é um ponto — para a direita a curva foi mais rápida, para cima a saída foi mais forte;
/// o canto de cima à direita é o bom. Linhas inclinadas = custo igual (a verde cheia = o custo da melhor); a vermelha = a saída
/// do ideal teórico, quando já vale.
private struct CaixaCompromisso: View {
    let tp: PontoIdeal.Trecho, feitaV: Int?, modo: ModoVoltas, k: CGFloat
    var body: some View {
        let Q = voltasDaPisada(tp, feitaV, modo)
        return Caixa(k: k, padTopo: 11, padLado: 16, padBaixo: 9) {
            VStack(alignment: .leading, spacing: 4 * k) {
                HStack(alignment: .firstTextBaseline) {
                    titulo("Curva rápida", "saída forte", k)
                    Spacer(minLength: 8 * k)
                    if let c = tp.compromisso, tp.peso != nil { Text(n(c.kmhPorS, 1) + " km/h de saída = 1 s").font(sans(11.5 * k)).foregroundColor(CI.t3) }
                }
                if let c = tp.compromisso, let peso = tp.peso { grafico(c, peso, Q) } else {
                    Text("Sem passagem válida medida nesta curva.").font(sans(13 * k)).foregroundColor(CI.t3).padding(.vertical, 10 * k)
                    Spacer(minLength: 0)
                }
            }
        }
    }
    @ViewBuilder private func grafico(_ c: PontoIdeal.Compromisso, _ peso: Double, _ Q: VoltasPisada) -> some View {
        let TE: PontoIdeal.GIdeal? = tp.gIdeal?.vale == true && tp.gIdeal?.kmhTopo != nil ? tp.gIdeal : nil
        let ps = tp.passagens.filter { $0.valida && $0.curvaS != nil && $0.kmhSaida != nil && ($0.melhor || Q.ordem.contains($0.volta)) }
        let tudo = PontoIdeal.Caixa(sDe: c.sDe, sAte: c.sAte, kDe: c.kDe, kAte: c.kAte)
        let cx = (Q.modo.cinco ? [c.cinco ?? tudo] : []) + (Q.modo.ultimas ? [c.ultimas ?? tudo] : [])
        let e = enquadrar(cx, ps.first { $0.volta == Q.extra }, TE)
        let X: (Double) -> Double = { (e.sAte - $0) / (e.sAte - e.sDe) }, Y: (Double) -> Double = { (e.kAte - $0) / (e.kAte - e.kDe) }   // curva mais rápida à direita, saída mais forte em cima
        let pts = ps.map { PontoQ(volta: $0.volta, papel: papelDe($0, Q, feitaV), x: lim(X($0.curvaS!)), y: lim(Y($0.kmhSaida!))) }
        let isos: [(Double, Double, Double)] = c.linhas.map { l in (l.deltaS, X(l.c + peso * e.kDe), X(l.c + peso * e.kAte)) }
        let isoTxt = isos.filter { abs($0.0) >= 1e-9 && abs($0.0) <= 0.3 + 1e-9 && $0.1 > 0.1 && $0.1 < 0.86 }
        let yt = TE.map { lim(Y($0.kmhTopo!)) }
        let txtIdeal = TE.map { "SAÍDA IDEAL " + n($0.kmhTopo!, 1) + " · G " + n($0.gTopo ?? 0, 2) }
        QuadroCI(k: k, verdeNoCanto: true, pontos: pts,
               fixos: { W, H in [CGRect(x: W - 78, y: 0, width: 78, height: 19)] + isoTxt.map { CGRect(x: $0.1 * W + 2, y: H - 16, width: 44, height: 16) } + (lugarIdeal(yt, txtIdeal, pts, W, H, isoTxt).map { [$0.1] } ?? []) },
               leves: { W, H in yt.map { [CGRect(x: 0, y: $0 * H - 3, width: W, height: 6)] } ?? [] },
               pintar: { g, tam in
            for l in isos {
                let zero = abs(l.0) < 1e-9
                tracejada(&g, CGPoint(x: CGFloat(l.1) * tam.width, y: tam.height), CGPoint(x: CGFloat(l.2) * tam.width, y: 0),
                          zero ? CI.verde.opacity(0.8) : CI.t(0.11), zero ? 1.6 * k : max(1, k), zero ? [] : [4 * k, 4 * k])
            }
            if let yt { tracejada(&g, CGPoint(x: 0, y: CGFloat(yt) * tam.height), CGPoint(x: tam.width, y: CGFloat(yt) * tam.height), CI.teorico, 1.6 * k, [6 * k, 4 * k]) }
        }, extra: { tam in
            ZStack(alignment: .topLeading) {
                Text("MELHOR ↗").font(sans(10 * k, .bold)).tracking(1.8 * k).foregroundColor(CI.verde).fixedSize()
                    .position(x: tam.width - 8 * k - 33 * k, y: 4 * k + 6.5 * k)
                ForEach(Array(isoTxt.enumerated()), id: \.offset) { _, l in
                    Text(sg(l.0, 1) + " s").font(mono(10 * k, .medium)).foregroundColor(CI.t3).fixedSize()
                        .position(x: CGFloat(l.1) * tam.width + 4 * k + 18 * k, y: tam.height - 8 * k)
                }
                if let yt, let txt = txtIdeal, let L = lugarIdeal(yt, txt, pts, Double(tam.width / k), Double(tam.height / k), isoTxt) {
                    Text(txt).font(mono(11 * k, .bold)).foregroundColor(CI.teorico).fixedSize()
                        .position(x: CGFloat(L.1.midX) * k, y: CGFloat(L.1.midY) * k)
                    Rectangle().fill(CI.teorico).frame(width: 9 * k, height: 9 * k).rotationEffect(.degrees(45))
                        .shadow(color: CI.teorico, radius: 5 * k).position(x: tam.width + 0.5 * k, y: CGFloat(yt) * tam.height)
                }
                eixo(n(e.kAte, 1), y: 0, ancora: .top, tam); eixo(n(e.kDe, 1), y: tam.height, ancora: .bottom, tam)
                Text("km/h").font(sans(9 * k, .semibold)).tracking(0.9 * k).foregroundColor(CI.t3).fixedSize()
                    .frame(width: 34 * k, alignment: .trailing).position(x: -24 * k, y: tam.height / 2)
                Text(n(e.sAte, 2) + " s").font(mono(10.5 * k, .medium)).foregroundColor(CI.t3).fixedSize()
                    .frame(width: 80 * k, alignment: .leading).position(x: 40 * k, y: tam.height + 10 * k)
                Text(n(e.sDe, 2) + " s").font(mono(10.5 * k, .medium)).foregroundColor(CI.t3).fixedSize()
                    .frame(width: 80 * k, alignment: .trailing).position(x: tam.width - 40 * k, y: tam.height + 10 * k)
            }
        })
        legenda([(nil, "curva mais rápida →"), (nil, "linha tracejada = custo igual")] + (TE != nil ? [(CI.teorico, "ideal teórico")] : []), k).lineLimit(1).padding(.top, 3 * k)
    }
    private func eixo(_ t: String, y: CGFloat, ancora: VerticalAlignment, _ tam: CGSize) -> some View {
        Text(t).font(mono(10.5 * k, .medium)).foregroundColor(CI.t3).fixedSize().frame(width: 34 * k, alignment: .trailing)
            .position(x: -24 * k, y: ancora == .top ? y + 6 * k : y - 6 * k)
    }
    /// o enquadramento é o dos botões ligados; a feita que veio de fora das listas abre a escala até ela, com folga
    private func enquadrar(_ cx: [PontoIdeal.Caixa], _ fe: PontoIdeal.Passagem?, _ TE: PontoIdeal.GIdeal?) -> PontoIdeal.Caixa {
        var e = PontoIdeal.Caixa(sDe: cx.map(\.sDe).min()!, sAte: cx.map(\.sAte).max()!, kDe: cx.map(\.kDe).min()!, kAte: cx.map(\.kAte).max()!)
        if let fe, let cs = fe.curvaS, let ks = fe.kmhSaida {
            func abre(_ lo: Double, _ hi: Double, _ v: Double, _ pad: Double, _ casas: Double) -> (Double, Double) {
                let r: (Double) -> Double = { ($0 * casas).rounded() / casas }
                return (min(lo, r(v - max(pad, 0.18 * (hi - v)))), max(hi, r(v + max(pad, 0.18 * (v - lo)))))
            }
            let s = abre(e.sDe, e.sAte, cs, 0.1, 100), kk = abre(e.kDe, e.kAte, ks, 1, 10)
            e = PontoIdeal.Caixa(sDe: s.0, sAte: s.1, kDe: kk.0, kAte: kk.1)
        }
        if let kt = TE?.kmhTopo { e = PontoIdeal.Caixa(sDe: e.sDe, sAte: e.sAte, kDe: min(e.kDe, kt - 1), kAte: max(e.kAte, kt + 1)) }
        if e.sAte - e.sDe < 1e-6 { e = PontoIdeal.Caixa(sDe: e.sDe - 0.05, sAte: e.sAte + 0.05, kDe: e.kDe, kAte: e.kAte) }
        if e.kAte - e.kDe < 1e-6 { e = PontoIdeal.Caixa(sDe: e.sDe, sAte: e.sAte, kDe: e.kDe - 1, kAte: e.kAte + 1) }
        return e
    }
    /// o nome da linha do ideal: à direita ou à esquerda, acima ou abaixo — o primeiro lugar sem ponto por baixo nem no selo do canto
    private func lugarIdeal(_ yt: Double?, _ txt: String?, _ pts: [PontoQ], _ W: Double, _ H: Double, _ isoTxt: [(Double, Double, Double)]) -> (Bool, CGRect)? {
        guard let yt, let txt else { return nil }
        let lw = Double(txt.count) * 6.7 + 4
        let fixos = [CGRect(x: W - 78, y: 0, width: 78, height: 19)] + isoTxt.map { CGRect(x: $0.1 * W + 2, y: H - 16, width: 44, height: 16) }
        let cruza: (CGRect, CGRect) -> Bool = { a, b in a.minX < b.maxX && a.maxX > b.minX && a.minY < b.maxY && a.maxY > b.minY }
        let lugares: [(Bool, Bool)] = (yt > 0.2 ? [true, false] : [false, true]).flatMap { cima in [(true, cima), (false, cima)] }
        let caixa: ((Bool, Bool)) -> CGRect = { L in CGRect(x: L.0 ? W - 16 - lw : 10, y: yt * H + (L.1 ? -17 : 3), width: lw, height: 14) }
        let livre: ((Bool, Bool)) -> Bool = { L in let r = caixa(L)
            return r.minY >= 0 && r.maxY <= H && !fixos.contains { cruza(r, $0) } && !pts.contains { cruza(r, CGRect(x: $0.x * W - 8, y: $0.y * H - 8, width: 16, height: 16)) } }
        let L = lugares.first(where: livre) ?? lugares[0]
        return (L.0, caixa(L))
    }
}

/// AS PASSAGENS deitadas: uma coluna por volta (as 5 melhores e, depois, as últimas que não estão nelas), na cor do ponto; acima de
/// 6 voltas os números vão enxutos para as colunas caberem.
struct FaixaPassagens: View {
    let tp: PontoIdeal.Trecho, feitaV: Int?, comps: [Int], modo: ModoVoltas, k: CGFloat
    /// a coluna estreita da Frenagem (12/11, stint de até 50 voltas): 5 melhores + a FEITA + a ÚLTIMA (pisadaEstreita da web)
    var estreita = false
    var body: some View {
        let Q = estreita ? pisadaEstreita(tp, feitaV) : voltasDaPisada(tp, feitaV, modo), M = Q.modo
        let ps = Q.ordem.compactMap { v in tp.passagens.first { $0.volta == v } }
        let validas = tp.validas ?? 0
        let sub = !(validas > 5) ? "freou · saída · custo" : estreita ? "5 melhores de \(validas) + a última" : M.cinco && M.ultimas ? "5 melhores de \(validas) + últimas" : M.cinco ? "5 melhores de \(validas)" : "5 últimas + a melhor"
        let denso = ps.count > 6
        return Caixa(k: k, padTopo: 11, padLado: 16, padBaixo: 9) {
            VStack(alignment: .leading, spacing: 5 * k) {
                HStack(alignment: .center) {
                    titulo("Passagens", sub, k).lineLimit(1)
                    Spacer(minLength: 6 * k)
                    legenda([(CI.verde, "melhor"), (CI.laranja, "feita")] + (ps.contains { papelDe($0, Q, feitaV) == "ultima" } ? [(CI.ceu, M.cinco ? "só nas últimas" : "fora das 5 melhores")] : []), k).lineLimit(1)
                }
                if ps.isEmpty { Text("Sem passagem medida nesta curva.").font(sans(13 * k)).foregroundColor(CI.t3) } else {
                    Grid(alignment: .trailing, horizontalSpacing: 0, verticalSpacing: 0) {
                        GridRow {
                            Text("").gridColumnAlignment(.leading)
                            ForEach(ps, id: \.volta) { p in
                                let papel = papelDe(p, Q, feitaV)
                                Text("V\(p.volta)").font(mono((denso ? 10 : 13) * k, .bold)).foregroundColor(COR_PAPEL[papel] ?? CI.t2)
                                    .shadow(color: papel == "feita" ? CI.laranja.opacity(0.6) : .clear, radius: 5 * k)
                                    .frame(maxWidth: .infinity, alignment: .trailing).padding(.vertical, 2.5 * k)
                            }
                        }
                        linha("FREOU", "m", denso, ps) { p in p.pisouM.map { ($0 < 0 ? "−" : "") + n($0, denso ? 0 : 1) } ?? "—" }
                        linha("SAÍDA", "km/h", denso, ps) { p in p.kmhSaida.map { n($0, 1) } ?? "—" }
                        linha("CUSTO", "s", denso, ps, cor: { p in p.melhor ? CI.verde : p.empate ? rgb(0xA6, 0xEB, 0xC6) : CI.t1 }) { p in
                            p.totalS == nil || p.deltaS == nil ? (p.melhor ? "0,00" : "—") : p.melhor ? "0,00" : (denso ? n(p.deltaS!, 2) : sg(p.deltaS!, 2))
                        }
                    }
                }
            }
        }
    }
    private func linha(_ rot: String, _ un: String, _ denso: Bool, _ ps: [PontoIdeal.Passagem], cor: ((PontoIdeal.Passagem) -> Color)? = nil,
                       _ txt: @escaping (PontoIdeal.Passagem) -> String) -> some View {
        GridRow {
            (Text(rot).font(sans(9.5 * k, .semibold)).tracking((denso ? 0.4 : 1.3) * k) + Text(denso ? "" : " " + un).font(sans(9.5 * k, .medium)))
                .foregroundColor(CI.t3).fixedSize().padding(.trailing, (denso ? 5 : 8) * k).padding(.vertical, 2.5 * k)
                .frame(maxWidth: .infinity, alignment: .leading)
                .overlay(alignment: .top) { Rectangle().fill(CI.t(0.07)).frame(height: max(1, k)) }
            ForEach(ps, id: \.volta) { p in
                Text(txt(p)).font(mono((denso ? 10 : 13) * k, .medium)).foregroundColor(cor?(p) ?? CI.t1).lineLimit(1).minimumScaleFactor(0.7)
                    .padding(.vertical, 2.5 * k).padding(.leading, 4 * k)
                    .frame(maxWidth: .infinity, alignment: .trailing)
                    .overlay(alignment: .top) { Rectangle().fill(CI.t(0.07)).frame(height: max(1, k)) }
            }
        }
    }
}

// MARK: - DIREITA: onde o tempo vaza · rolagem

/// «Onde o tempo vaza»: o perdido para a melhor nas curvas, as 3 maiores perdas com a leitura e a CURVA ESCOLHIDA (as 3 pernas,
/// o pedaço que mais custa em laranja, a leitura e a ressalva observação × regra) — bloco de tamanho fixo.
private struct CaixaVaza: View {
    let C: CurvaInteira, iSel: Int, k: CGFloat
    var body: some View {
        let S = C.soma, ig = C.igualS ?? 0.04, sel = C.trechos.indices.contains(iSel) ? C.trechos[iSel] : nil
        let cores = ["freada": CI.laranja.opacity(0.45), "meio": CI.laranja.opacity(0.70), "saida": CI.laranja]
        return Caixa(k: k) {
            VStack(alignment: .leading, spacing: 7 * k) {
                titulo("Onde o tempo vaza", nil, k)
                // a nota do topo (htmlPontoIdealGrade da web, 11/11 ~23h): na coluna estreita vai embaixo do título
                Text("as últimas passagens contra a melhor de cada curva").font(sans(11 * k)).foregroundColor(CI.t3)
                    .lineLimit(1).minimumScaleFactor(0.8)
                if let S {
                    VStack(alignment: .leading, spacing: 0) {
                        Text("PERDIDO PARA A MELHOR NAS \(S.n) CURVAS").font(sans(10.5 * k, .semibold)).tracking(1.9 * k).foregroundColor(CI.t3).lineLimit(1).minimumScaleFactor(0.8)
                        HStack(alignment: .center, spacing: 18 * k) {
                            VStack(alignment: .leading, spacing: 0) {
                                (Text(sg(S.total, 2)).font(sans(34 * k, .bold)).foregroundColor(corDaPerda(S.total, ig))
                                 + Text(" s").font(sans(14 * k, .medium)).foregroundColor(CI.t2)).fixedSize()
                                Text("típico de \(C.nComparadas ?? 0) passag" + (C.nComparadas == 1 ? "em" : "ens")).font(sans(11.5 * k)).foregroundColor(CI.t3)
                            }
                            VStack(alignment: .leading, spacing: 1 * k) {
                                ForEach(PERNAS, id: \.self) { q in
                                    HStack(spacing: 7 * k) {
                                        RoundedRectangle(cornerRadius: 2 * k).fill(cores[q]!).frame(width: 7 * k, height: 7 * k)
                                        Text(NOME_PERNA[q]!).foregroundColor(CI.t2)
                                        Spacer(minLength: 6 * k)
                                        Text(sg(q == "freada" ? S.freada : q == "meio" ? S.meio : S.saida, 2)).fontWeight(.semibold).foregroundColor(CI.t1)
                                    }
                                    .font(sans(12.5 * k))
                                }
                            }
                        }
                    }
                }
                VStack(alignment: .leading, spacing: 0) {
                    Text("ONDE FOCAR NO PRÓXIMO STINT").font(sans(10.5 * k, .semibold)).tracking(1.9 * k).foregroundColor(CI.t3).padding(.bottom, 4 * k)
                    if (C.top ?? []).isEmpty {
                        Text("Nenhuma curva perde mais que o ruído do GPS.").font(sans(13 * k)).foregroundColor(CI.verde).padding(.vertical, 4 * k)
                    }
                    ForEach(Array((C.top ?? []).enumerated()), id: \.offset) { j, x in foco(j, x, sel?.i == x.i) }
                    if let sel { escolhida(sel, ig) }
                }
            }
        }
    }
    private func marcaOuro<V: View>(_ ligado: Bool, _ v: V) -> some View {
        v.padding(.vertical, 4 * k).padding(.leading, 9 * k).padding(.leading, -11 * k)
            .frame(maxWidth: .infinity, alignment: .leading)
            .background(ligado ? LinearGradient(colors: [CI.ouro.opacity(0.11), CI.ouro.opacity(0)], startPoint: .leading, endPoint: UnitPoint(x: 0.72, y: 0.5)) : nil)
            .overlay(alignment: .leading) { Rectangle().fill(ligado ? CI.ouro : .clear).frame(width: 2 * k).offset(x: -11 * k) }
            .overlay(alignment: .top) { Rectangle().fill(CI.t(0.07)).frame(height: max(1, k)).offset(x: -11 * k) }
    }
    private func foco(_ j: Int, _ x: CurvaInteira.Foco, _ ligado: Bool) -> some View {
        marcaOuro(ligado, VStack(alignment: .leading, spacing: 1 * k) {
            HStack(alignment: .firstTextBaseline, spacing: 8 * k) {
                Text("\(j + 1)").font(sans(11.5 * k)).foregroundColor(CI.t3).frame(width: 12 * k, alignment: .leading)
                Text(curto(x.nome)).font(sans(13 * k, .bold)).tracking(0.65 * k).foregroundColor(ligado ? CI.ouroClaro : CI.t1).lineLimit(1)
                Spacer(minLength: 4 * k)
                Text(ROTULO_CURTO[x.perna] ?? x.perna).font(sans(10.5 * k, .bold)).tracking(1.7 * k).foregroundColor(CI.laranja)
                (Text(sg(x.s, 2)).font(sans(14 * k, .bold)) + Text(" s").font(sans(11 * k, .medium))).foregroundColor(CI.laranja)
            }
            Text(x.acao).font(sans(12.5 * k)).foregroundColor(CI.t2).lineLimit(2).padding(.leading, 20 * k)
        })
    }
    private func escolhida(_ sel: CurvaInteira.Trecho, _ ig: Double) -> some View {
        let temT = sel.ok && sel.tipica != nil, nC = temT ? (sel.comparadas ?? []).count : 0
        return marcaOuro(true, VStack(alignment: .leading, spacing: 1 * k) {
            HStack(alignment: .firstTextBaseline, spacing: 9 * k) {
                Text("CURVA ESCOLHIDA").font(sans(10.5 * k, .semibold)).tracking(1.9 * k).foregroundColor(CI.t3)
                Text(curto(sel.nome)).font(sans(13 * k, .bold)).tracking(0.65 * k).foregroundColor(CI.ouroClaro)
            }
            if temT, let tip = sel.tipica {
                HStack(spacing: 13 * k) {
                    ForEach(PERNAS, id: \.self) { q in
                        let elo = sel.elo?.perna == q, v = q == "freada" ? tip.freada : q == "meio" ? tip.meio : tip.saida
                        (Text(NOME_PERNA[q]! + " ").foregroundColor(elo ? CI.laranja : CI.t2) + Text(sg(v, 2)).fontWeight(elo ? .bold : .semibold).foregroundColor(elo ? CI.laranja : CI.t1))
                            .font(sans(12.5 * k)).lineLimit(1).fixedSize()
                    }
                }
                Text(sel.elo.map { $0.acao + "." } ?? "No ritmo da melhor: nenhum pedaço perde mais de \(n(ig, 2)) s (ruído do GPS).")
                    .font(sans(12.5 * k)).foregroundColor(CI.t2).lineLimit(2).frame(height: 31 * k, alignment: .topLeading)
                Text(sel.regra == true ? "Regra: \(sel.validas ?? 0) passagens válidas." : "Observação, não regra: \(nC) passag" + (nC == 1 ? "em" : "ens") + " (regra com \(C.minimo ?? 25)).")
                    .font(sans(11 * k)).foregroundColor(CI.t3)
            } else {
                Text((sel.motivo ?? "sem passagem para comparar") + ".").font(sans(12.5 * k)).foregroundColor(CI.t2).lineLimit(2).frame(height: 31 * k, alignment: .topLeading)
            }
        })
    }
}

/// ROLAGEM · onde focar: uma linha por curva (maior rolagem em cima); o líquido do tubo = a mediana das voltas válidas (cor = nível),
/// o traço branco = a última volta, a linha verde tracejada = a meta (a troca de pedal).
/// 11/11 (rolagem PONDERADA pela força lateral, painelRolagem da web): o líquido é só a rolagem que CUSTA; a faixa hachurada clara
/// atrás dele vai até a rolagem TOTAL (medianaTotalS) — a diferença é o carro apontando na força lateral, sem custo. Escala = a
/// maior rolagem total da tela. O «de X s» que a web põe depois dos números é .cif-x4: na caixa estreita da TV ele some, aqui também.
struct PainelRolagem: View {
    let RL: CurvaInteira.Rolagem?, iSel: Int, k: CGFloat
    /// altura da linha e da barra das voltas da curva marcada (--rv-l / --rv-b da web; padrão 13 / 10). A Frenagem usa 33,5 / 25 (+35% e depois +50%):
    /// 12/11 ~01h30 (Flávio): «aumente o espaço vertical do voltas da 2 em 35% [...] reduzindo no rolagem o equivalente»
    var voltasLinha: CGFloat = 13, voltasBarra: CGFloat = 10
    /// STINT LONGO (12/11, painel p1fast-50-voltas-0219 item 2 = A): as 3 linhas das voltas da curva marcada são MELHOR (a volta
    /// de referência da curva), ANALISADA e ÚLTIMA (voltasComPapel da web). nil = as 3 mais recentes, como sempre (Ponto ideal).
    var melhorV: Int? = nil, analisada: Int? = nil
    var body: some View {
        let tem = RL.map { $0.ok && !$0.porCurva.isEmpty } ?? false
        return Caixa(k: k) {
            VStack(alignment: .leading, spacing: 7 * k) {
                HStack(alignment: .firstTextBaseline) {
                    titulo("Rolagem", "onde focar", k)
                    Spacer(minLength: 6 * k)
                    if tem, let s = RL?.somaS {
                        (Text("volta típica ").font(sans(12 * k)).foregroundColor(CI.t2) + Text(n(s, 1)).font(sans(17 * k, .bold)).foregroundColor(CI.t1)
                         + Text(" s").font(sans(12 * k, .medium)).foregroundColor(CI.t2) + Text(" custando").font(sans(12 * k)).foregroundColor(CI.t2)).fixedSize()
                    }
                }
                if tem, let RL { linhas(RL) } else {
                    Text("Sem rolagem medida ainda.").font(sans(13 * k)).foregroundColor(CI.t3).padding(.vertical, 10 * k)
                    Spacer(minLength: 0)
                }
            }
        }
    }
    @ViewBuilder private func linhas(_ RL: CurvaInteira.Rolagem) -> some View {
        let mx = max(1, RL.perdaS * 1.5, RL.porCurva.map { max($0.medianaS ?? 0, $0.medianaTotalS ?? 0, $0.ultima?.s ?? 0) }.max() ?? 0)
        // a curva marcada abre embaixo as voltas dela (.com-voltas da web): o ranking aperta as linhas e a legenda fica numa linha
        let marcada = RL.porCurva.first { $0.i == iSel }, com = marcada != nil
        let X: (Double) -> CGFloat = { CGFloat(lim($0 / mx)) }
        GeometryReader { g in
            let gap = 10 * k, cK = 13 * k, cN = 86 * k, cV = 62 * k, tubo = g.size.width - cK - cN - cV - 3 * gap
            let xT = cK + cN + 2 * gap, rotulo = 17 * k, alt = (g.size.height - rotulo) / CGFloat(RL.porCurva.count)
            ZStack(alignment: .topLeading) {
                ForEach(Array(RL.porCurva.enumerated()), id: \.offset) { j, c in
                    let sel = c.i == iSel, cor = CI.nivel(c.nivel), y = CGFloat(j) * alt
                    if sel {
                        RoundedRectangle(cornerRadius: 8 * k).fill(LinearGradient(colors: [CI.ouro.opacity(0.13), CI.ouro.opacity(0.03)], startPoint: .leading, endPoint: .trailing))
                            .frame(width: g.size.width + 18 * k, height: alt - 4 * k).offset(x: -9 * k, y: y + 2 * k)
                    }
                    Text("\(j + 1)").font(sans(11.5 * k)).foregroundColor(CI.t3).position(x: cK / 2, y: y + alt / 2)
                    Text(curto(c.nome)).font(sans((com ? 12.5 : 15) * k, .bold)).tracking(0.75 * k).foregroundColor(sel ? CI.ouroClaro : CI.t1).lineLimit(1).minimumScaleFactor(0.7)
                        .frame(width: cN, alignment: .leading).position(x: cK + gap + cN / 2, y: y + alt / 2)
                    ZStack(alignment: .leading) {
                        Capsule().fill(LinearGradient(stops: [.init(color: .black.opacity(0.6), location: 0), .init(color: CI.t(0.045), location: 0.58), .init(color: CI.t(0.10), location: 1)], startPoint: .top, endPoint: .bottom))
                        // a rolagem TOTAL (hachura clara), atrás do líquido que custa (.cif-rol-t>b da web)
                        if let md = c.medianaS, let tt = c.medianaTotalS, tt > md {
                            Hachura(k: k).frame(width: max(6 * k, X(tt) * tubo))
                        }
                        if let md = c.medianaS {
                            Capsule().fill(LinearGradient(colors: [cor.mix(.white, 0.5), cor, cor.mix(.black, 0.52)], startPoint: .top, endPoint: .bottom))
                                .frame(width: max(6 * k, X(md) * tubo)).shadow(color: cor.opacity(0.8), radius: 6 * k)
                                .overlay(alignment: .top) { Capsule().fill(.white.opacity(0.5)).frame(height: 2.5 * k).padding(.horizontal, 4 * k).padding(.top, 2 * k) }
                        }
                        if c.medianaS != nil, let u = c.ultima?.s {
                            RoundedRectangle(cornerRadius: 1 * k).fill(.white).frame(width: 2 * k, height: (com ? 16 : 23) * k).shadow(color: .white.opacity(0.85), radius: 4 * k)
                                .offset(x: X(u) * tubo - 1 * k)
                        }
                    }
                    .frame(width: tubo, height: (com ? 10 : 13) * k).position(x: xT + tubo / 2, y: y + alt / 2)
                    Group {
                        if let md = c.medianaS {
                            (Text(n(md, 2)).font(sans((com ? 15 : 22) * k, .bold)) + Text(" s").font(sans((com ? 11 : 16) * k, .medium))).foregroundColor(cor)
                        } else { Text("sem medida").font(sans(11.5 * k, .medium)).foregroundColor(CI.t3) }
                    }
                    .frame(width: cV, alignment: .trailing).position(x: g.size.width - cV / 2, y: y + alt / 2)
                }
                // a meta atravessa todas as linhas, na coluna dos tubos; o nome dela numa linha própria embaixo
                Path { p in p.move(to: CGPoint(x: xT + X(RL.metaS) * tubo, y: 3 * k)); p.addLine(to: CGPoint(x: xT + X(RL.metaS) * tubo, y: g.size.height - rotulo)) }
                    .stroke(CI.verde.opacity(0.9), style: StrokeStyle(lineWidth: 1.5 * k, dash: [4 * k, 3 * k]))
                Text("meta " + n(RL.metaS, 2) + " s").font(sans(11 * k, .semibold)).foregroundColor(CI.verde).fixedSize()
                    .position(x: xT + X(RL.metaS) * tubo, y: g.size.height - rotulo / 2)
            }
        }
        if let marcada { VoltasDaCurva(c: marcada, k: k, linha: voltasLinha, barra: voltasBarra, melhorV: melhorV, analisadaV: analisada) }
        let niveis = ["normal", "atencao", "perda"].filter { q in RL.porCurva.contains { $0.nivel == q } }
        let apontando: Text = RL.ponderada == true
            ? Text("   ▨ ").font(sans(11 * k)).foregroundColor(CI.t(0.45)) + Text("apontando na força lateral (não custa; perdendo velocidade conta)").font(sans(11 * k)).foregroundColor(CI.t3)
            : Text("")
        if com {
            legenda(niveis.map { (CI.nivel($0), CI.nivelNome[$0]!) } + [(.white, "última volta")], k).lineLimit(1)
        } else {
            (legenda([(nil, "nem freando nem acelerando")], k) + apontando
                + legenda(niveis.map { (CI.nivel($0), CI.nivelNome[$0]!) } + [(.white, "última volta")], k, comecaSeparado: true)).lineLimit(3)
        }
    }
}

/// AS VOLTAS DA CURVA MARCADA dentro do quadro da rolagem (voltasDaCurva da web, Flávio 11/11 painel p1fast-juntar-rolagem-fases-1950
/// = A): uma linha por volta válida — V#, a barra do tempo do trecho por fase (chegando · pressão com a altura = força · trail ·
/// rolagem hachurada · acelerando; escala = a maior volta mostrada) e «custou X de Y s» na cor do nível. Só as
/// VOLTAS_NA_ROLAGEM mais recentes (o título diz quantas são); volta sem fases medidas mostra o aviso no lugar da barra.
private let VOLTAS_NA_ROLAGEM = 3
/// quem entra nas 3 linhas e com que papel (voltasComPapel da web, 12/11): MELHOR (a volta de referência da curva, ou a de menor
/// custo), ANALISADA (a escolhida em cima) e ÚLTIMA; volta com dois papéis ocupa uma linha só e a vaga sobra para a volta ANTERIOR
/// à analisada (ou à última), depois a logo depois. A analisada sem rolagem medida nesta curva entra com `v` nil (o aviso). Sem
/// analisada (nenhuma escolhida): as mais recentes, como sempre. Ordem na tela: MELHOR, ANTERIOR, ANALISADA, ÚLTIMA; empate pela volta.
struct LinhaPapel { let v: CurvaInteira.Rolagem.Volta?; let volta: Int; var papeis: [String] }
private let ORDEM_PAPEL = ["melhor", "anterior", "analisada", "ultima"]
func voltasComPapel(_ vs: [CurvaInteira.Rolagem.Volta], _ melhorV: Int?, _ analisadaV: Int?, _ n: Int = VOLTAS_NA_ROLAGEM) -> [LinhaPapel] {
    if vs.isEmpty && analisadaV == nil { return [] }
    var linhas: [LinhaPapel] = []
    func por(_ v: CurvaInteira.Rolagem.Volta?, _ papel: String, _ volta: Int? = nil) {
        guard let q = v?.volta ?? volta else { return }
        if let j = linhas.firstIndex(where: { $0.volta == q }) { linhas[j].papeis.append(papel) } else { linhas.append(LinhaPapel(v: v, volta: q, papeis: [papel])) }
    }
    let ult = vs.last
    guard let analisadaV else {
        for v in vs.suffix(n) { por(v, v.volta == ult?.volta ? "ultima" : "anterior") }
        return linhas
    }
    let mel = vs.first { $0.volta == melhorV } ?? vs.min { ($0.custaS ?? .infinity) < ($1.custaS ?? .infinity) }
    let ana = vs.first { $0.volta == analisadaV }
    por(mel, "melhor"); por(ana, "analisada", ana == nil ? analisadaV : nil); por(ult, "ultima")
    let base = ana ?? ult, k0 = base.flatMap { b in vs.firstIndex { $0.volta == b.volta } } ?? vs.count
    var d = 1
    while linhas.count < n && d < vs.count + 1 {
        for k in [k0 - d, k0 + d] where linhas.count < n && k >= 0 && k < vs.count && !linhas.contains(where: { $0.volta == vs[k].volta }) { por(vs[k], "anterior") }
        d += 1
    }
    let rank: (LinhaPapel) -> Int = { l in l.papeis.compactMap { ORDEM_PAPEL.firstIndex(of: $0) }.min() ?? 9 }
    return linhas.sorted { rank($0) != rank($1) ? rank($0) < rank($1) : $0.volta < $1.volta }
}
private let PAPEL: [String: (String, Color)] = ["analisada": ("ANALISADA", CI.laranja), "melhor": ("MELHOR", CI.verde), "ultima": ("ÚLTIMA", CI.t1), "anterior": ("ANTERIOR", CI.t3)]
/// as cores do gráfico de fases da Frenagem (FR_COR do mockup / FR de TelaFrenagem.swift, que é privado daquele arquivo)
private enum FASE {
    static let pressao = (255.0, 92.0, 92.0), trail = (255.0, 179.0, 71.0), rolagem = (170.0, 176.0, 190.0)
    static let acel = (91.0, 211.0, 138.0), chegando = (245.0, 240.0, 224.0)
    static func c(_ t: (Double, Double, Double), _ a: Double) -> Color { rgb(t.0, t.1, t.2, a) }
}
private struct VoltasDaCurva: View {
    let c: CurvaInteira.Rolagem.Curva, k: CGFloat
    var linha: CGFloat = 13, barra: CGFloat = 10
    var melhorV: Int? = nil, analisadaV: Int? = nil
    var body: some View {
        let vs = c.voltas ?? [], linhas = voltasComPapel(vs, melhorV, analisadaV), mostra = linhas.compactMap(\.v)
        let soma: (CurvaInteira.Rolagem.Fases) -> Double = { ($0.chegando ?? 0) + ($0.pressao ?? 0) + ($0.trail ?? 0) + ($0.rolagem ?? 0) + ($0.acelerando ?? 0) }
        let tot = max(0.1, mostra.compactMap { $0.fases.map(soma) }.max() ?? 0)
        return VStack(alignment: .leading, spacing: 1 * k) {
            Rectangle().fill(CI.t(0.085)).frame(height: max(1, k)).padding(.bottom, 3 * k)
            HStack(alignment: .firstTextBaseline, spacing: 8 * k) {
                tituloVoltas(vs.count, mostra.count)
                    .font(sans(10.5 * k, .semibold)).tracking(1.9 * k).lineLimit(1).fixedSize()
                Spacer(minLength: 4 * k)
                // dia longo: o aviso do corte toma o lugar da legenda (.cif-rv-t.corte da web na TV 16:9)
                if vs.count <= mostra.count { legendaFases().font(sans(10.5 * k)).lineLimit(1).minimumScaleFactor(0.7) }
            }
            if linhas.isEmpty {
                Text("sem volta válida com rolagem medida").font(sans(12 * k)).foregroundColor(CI.t3)
            }
            ForEach(Array(linhas.enumerated()), id: \.offset) { _, L in
                HStack(spacing: 9 * k) {
                    rotulo(L)
                    if let v = L.v {
                    if let f = v.fases {
                        Barra(f: f, tot: tot, aG: max(0.35, min(1, abs(v.intensidadeG ?? 0) / 0.8)), k: k).frame(height: barra * k)
                    } else {
                        Text("sem tempo por fase medido").font(sans(10.5 * k)).foregroundColor(CI.t3).lineLimit(1).frame(maxWidth: .infinity, alignment: .leading)
                    }
                    custou(v)
                        .font(sans(11.5 * k)).foregroundColor(CI.nivel(v.nivel)).lineLimit(1).fixedSize()
                    } else {
                        Text("sem rolagem medida nesta curva").font(sans(10.5 * k)).foregroundColor(CI.t3).lineLimit(1).frame(maxWidth: .infinity, alignment: .leading)
                    }
                }
                .frame(height: linha * k)
            }
        }
        .padding(.top, 3 * k)
    }
    /// o papel da linha (o primeiro na ordem ANALISADA > MELHOR > ÚLTIMA > ANTERIOR, .cif-rv-p da web) e a volta
    @ViewBuilder private func rotulo(_ L: LinhaPapel) -> some View {
        let ultima = L.v?.ultima == true
        if analisadaV != nil, let pp = ["analisada", "melhor", "ultima", "anterior"].first(where: { L.papeis.contains($0) }), let (nome, cor) = PAPEL[pp] {
            HStack(spacing: 6 * k) {
                Text(nome).font(sans(9.5 * k, .semibold)).tracking(1.14 * k).foregroundColor(cor).lineLimit(1).fixedSize().frame(width: 68 * k, alignment: .leading)
                Text("V\(L.volta)").font(mono(11.5 * k, .semibold)).foregroundColor(ultima ? .white : CI.t2).lineLimit(1).fixedSize()
            }
            .frame(width: 104 * k, alignment: .leading)
        } else {
            Text("V\(L.volta)").font(mono(11.5 * k, .semibold)).foregroundColor(ultima ? .white : CI.t2).frame(width: 24 * k, alignment: .leading)
        }
    }
    private func tituloVoltas(_ n: Int, _ m: Int) -> Text {
        // o que a web mostra na TV 16:9 (caixa estreita, .cif-x4 escondido): só o nome da curva, e «· 3 DE 29» no dia longo
        let b: Text = Text(curto(c.nome)).fontWeight(.bold).foregroundColor(CI.ouroClaro)
        let corte: String = n > m ? "  · \(m) DE \(n)" : ""
        return b + Text(corte).foregroundColor(CI.t3)
    }
    private func item(_ marca: String, _ cor: Color, _ nome: String) -> Text {
        Text(marca).foregroundColor(cor) + Text(nome).foregroundColor(CI.t3)
    }
    private func legendaFases() -> Text {
        let p: Text = item("■ ", FASE.c(FASE.pressao, 0.85), "pressão   ")
        let t: Text = item("■ ", FASE.c(FASE.trail, 0.7), "trail   ")
        let r: Text = item("▨ ", FASE.c(FASE.rolagem, 0.6), "rolando   ")
        let a: Text = item("■ ", FASE.c(FASE.acel, 0.45), "acelerando")
        return p + t + r + a
    }
    private func custou(_ v: CurvaInteira.Rolagem.Volta) -> Text {
        let x: Text = Text(n(v.custaS ?? 0, 2)).font(mono(12.5 * k, .bold))
        return Text("custou ") + x + Text(" de " + n(v.totalS ?? 0, 2) + " s")
    }
    /// a barra de fases (.cif-rv-b da web): cada fase na largura do tempo dela; a pressão com a altura da força
    private struct Barra: View {
        let f: CurvaInteira.Rolagem.Fases, tot: Double, aG: Double, k: CGFloat
        var body: some View {
            Canvas { ctx, tam in
                var x: CGFloat = 0
                let partes: [(Double?, (Double, Double, Double)?, Double, Bool)] = [
                    (f.chegando, FASE.chegando, 0.10, false), (f.pressao, FASE.pressao, 0.85, true), (f.trail, FASE.trail, 0.7, false),
                    (f.rolagem, nil, 0, false), (f.acelerando, FASE.acel, 0.45, false)]
                for p in partes {
                    let w = CGFloat((p.0 ?? 0) / tot) * tam.width
                    guard w > 0 else { continue }
                    let h = p.3 ? tam.height * CGFloat(aG) : tam.height
                    let r = CGRect(x: x, y: (tam.height - h) / 2, width: max(0, w - 1), height: h)
                    if let c = p.1 {
                        ctx.fill(Path(roundedRect: r, cornerRadius: 2), with: .color(FASE.c(c, p.2)))
                    } else {
                        ctx.fill(Path(roundedRect: r, cornerRadius: 2), with: .color(FASE.c(FASE.rolagem, 0.10)))
                        var c2 = ctx; c2.clip(to: Path(roundedRect: r, cornerRadius: 2))
                        var xx = r.minX - r.height
                        while xx < r.maxX { var l = Path(); l.move(to: CGPoint(x: xx, y: r.maxY)); l.addLine(to: CGPoint(x: xx + r.height, y: r.minY)); c2.stroke(l, with: .color(FASE.c(FASE.rolagem, 0.45)), lineWidth: 2); xx += 5 }
                        ctx.stroke(Path(roundedRect: r, cornerRadius: 2), with: .color(FASE.c(FASE.rolagem, 0.45)), lineWidth: 1)
                    }
                    x += w
                }
            }
        }
    }
}

/// a faixa hachurada da rolagem total: repeating-linear-gradient(135deg, rgba(245,240,224,.20) 0 3px, .06 3px 6px) com o
/// contorno claro de 1 px (.cif-rol-t>b da web)
private struct Hachura: View {
    let k: CGFloat
    var body: some View {
        Canvas { ctx, tam in
            ctx.fill(Path(CGRect(origin: .zero, size: tam)), with: .color(CI.t(0.06)))
            let passo = 6 * k * 1.41421356, h = tam.height
            var x = -h
            while x < tam.width + h {
                var p = Path(); p.move(to: CGPoint(x: x, y: h)); p.addLine(to: CGPoint(x: x + h, y: 0))
                ctx.stroke(p, with: .color(CI.t(0.20)), lineWidth: 3 * k)
                x += passo
            }
        }
        .clipShape(Capsule())
        .overlay(Capsule().stroke(CI.t(0.16), lineWidth: max(1, k)))
    }
}

// 22/11 item D (painel p1fast-desempenho-appletv-1241): a tela só se refaz quando o DADO dela muda (ver TelaFrenagem.swift).
extension TelaPontoIdeal: Equatable {
    nonisolated static func == (a: TelaPontoIdeal, b: TelaPontoIdeal) -> Bool {
        MainActor.assumeIsolated {
            a.ponto == b.ponto && a.curva == b.curva && a.origem == b.origem && a.aviso == b.aviso
                && a.frenagem == b.frenagem && a.aoVivo == b.aoVivo && a.datas == b.datas && a.escolha == b.escolha
                && a.textoEscolha == b.textoEscolha && a.padrao == b.padrao
        }
    }
}
