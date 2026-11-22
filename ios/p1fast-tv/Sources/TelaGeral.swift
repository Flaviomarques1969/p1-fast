// TelaGeral.swift — VISÃO GERAL do app da Apple TV IGUAL à TV do navegador (Flávio, 07/11/2026: «está tela não tem nada a
// ver com o que está no apple tv. no apple tv tem de ser igual a esta tela» — http://localhost:5198/…?tv=1).
// Arranjo MEDIDO na TV do navegador (quadro 1280×720 do modo TV): cabeçalho, tempo pela força G, coluna VOLTAS, vídeo com a
// nuvem G por cima, mapa, posição na pista, quadro das curvas e a faixa da volta inteira. Cada bloco é desenhado na base
// 1280×720 e multiplicado por k = min(L/1280, A/720) — posições E fontes (sem scaleEffect, para o texto não borrar).
// Só DESENHA o pacote pronto do cérebro (Blocos = blocos.pacote da TV do navegador; MapaExtra; Quadro): conta nenhuma aqui
// além de converter número em posição na tela e o formato do número (os mesmos qcN/qcSinal/qcRelogio/fxY do mockup).

import SwiftUI

extension Color {
    /// 0xRRGGBB → cor (com opacidade opcional), para copiar as cores do CSS da TV do navegador sem conversão de cabeça.
    init(hex: UInt32, _ opacidade: Double = 1) {
        self.init(red: Double((hex >> 16) & 0xFF) / 255, green: Double((hex >> 8) & 0xFF) / 255,
                  blue: Double(hex & 0xFF) / 255, opacity: opacidade)
    }
}

/// Cores do CSS do modo TV (mockup: .tv-quadro/.qc-*, .tv-faixa/.fx-*, .tv-posicao/.ps-*, .tv-glass/.gl-*).
enum CorG {
    static let rot = Color(hex: 0x7D8491)
    static let un = Color(hex: 0x454B56)
    static let texto = Color(hex: 0xEEF1F5)
    static let melhor = Color(hex: 0x86C9A2)
    static let ganhou = Color(hex: 0x34D27F)
    static let perdeu = Color(hex: 0xFF5A52)
    static let agora = Color(hex: 0xF2B33D)
    static let ultimaTag = Color(hex: 0xA7ADB8)
    static let aguardando = Color(hex: 0xAAB0BB)
    static let acel = Color(hex: 0x38BCFF)
    static let freio = Color(hex: 0xFF5A4E)
    static let alivio = Color(hex: 0x9AA3B2)
    static let alivioBarra = Color(hex: 0x5B6270)
    static let verde = Color(hex: 0x3FE08C)
    static let laranja = Color(hex: 0xFFB347)
    static let neutroVolta = Color(hex: 0xEAD9A0)
    static let creme = Color(hex: 0xF5F0E0)
    static let anteriores = [Color(hex: 0xA78BFA), Color(hex: 0xF472B6), Color(hex: 0x2DD4BF)]
    static let opAnteriores = [0.9, 0.62, 0.38]
    static let troca = Color(hex: 0x7DD3FC)
    static let traseira = Color(hex: 0xC4A1FF)
    static let carro = Color(hex: 0xFF3B3B)

    /// COR_FASE do mockup (bolinha da posição e ponto vivo da nuvem)
    static func fase(_ f: String?) -> Color? {
        switch f { case "freio": return freio; case "acel": return acel; case "alivio": return alivio; default: return nil }
    }
}

// MARK: - formatos (os do mockup, vírgula decimal e sinal tipográfico)

/// qcN: número com c casas, vírgula e «−»
func qcN(_ v: Double?, _ c: Int) -> String {
    guard let v, v.isFinite else { return "—" }
    return String(format: "%.\(c)f", v).replacingOccurrences(of: ".", with: ",").replacingOccurrences(of: "-", with: "−")
}

/// qcSinal: «±» quando arredonda a zero, senão «+» ou «−»
func qcSinal(_ v: Double?, _ c: Int) -> String {
    guard let v, v.isFinite else { return "" }
    let a = String(format: "%.\(c)f", abs(v)).replacingOccurrences(of: ".", with: ",")
    let zero = a.allSatisfy { $0 == "0" || $0 == "," }
    return (zero ? "±" : v > 0 ? "+" : "−") + a
}

/// qcRelogio: m:ss,d
func qcRelogio(_ s: Double?) -> String {
    guard let s, s.isFinite else { return "—" }
    let m = Int(floor(s / 60)), r = s.truncatingRemainder(dividingBy: 60)
    let t = String(format: "%.1f", r)
    return "\(m):" + (t.count < 4 ? "0" : "") + t.replacingOccurrences(of: ".", with: ",")
}

/// fonte na base 1280×720 multiplicada por k
func fg(_ px: CGFloat, _ k: CGFloat, _ peso: Font.Weight = .regular, mono: Bool = false) -> Font {
    .system(size: px * k, weight: peso, design: mono ? .monospaced : .default)
}

extension View {
    /// a caixa com fio dourado dos blocos da TV do navegador (glass, faixa, coluna de voltas)
    func caixaOuro(_ k: CGFloat, raio: CGFloat = 6, fundo: Double = 0.05) -> some View {
        self.background(LinearGradient(colors: [Cor.ouro.opacity(fundo), Cor.ouro.opacity(fundo / 5)], startPoint: .top, endPoint: .bottom))
            .clipShape(RoundedRectangle(cornerRadius: raio * k))
            .overlay(RoundedRectangle(cornerRadius: raio * k).stroke(Cor.ouro.opacity(0.22), lineWidth: max(0.5, 0.5 * k)))
    }

    /// 11/11 (Flávio 17h10: a Visão geral no padrão do Ponto ideal vale no navegador E na Apple TV) — o cartão .cif do
    /// <style id="estudo-ponto"> do mockup: grafite #0D0F15→#06070B, brilho laranja .055 no meio, fio creme .075, canto 14,
    /// luz fina no alto. Recorta o conteúdo, como a caixaOuro que ele substitui.
    func caixaPonto(_ k: CGFloat, raio: CGFloat = 14) -> some View {
        self.background(FundoPonto())
            .clipShape(RoundedRectangle(cornerRadius: raio * k))
            .overlay(RoundedRectangle(cornerRadius: raio * k).stroke(PG.fio, lineWidth: max(1, k)))
            .overlay(alignment: .top) {
                Rectangle().fill(Color.white.opacity(0.055)).frame(height: max(1, k)).padding(.horizontal, raio * k)
            }
    }
}

/// Cores do padrão do Ponto ideal (mockup: --ep-*). t1/t2/t3 = creme cheio, 62 %, 38 %.
enum PG {
    static let t1 = Color(hex: 0xF5F0E0), t2 = Color(hex: 0xF5F0E0, 0.62), t3 = Color(hex: 0xF5F0E0, 0.38)
    static let verde = Color(hex: 0x3FE08C), ouro = Color(hex: 0xD4AF37), ideal = Color(hex: 0xFF5A4E)
    static let fio = Color(hex: 0xF5F0E0, 0.075), fio2 = Color(hex: 0xF5F0E0, 0.15)
}

/// fundo do cartão do Ponto: grafite de cima para baixo + brilho quente elíptico (radial-gradient 70% 60% at 50% 42%)
struct FundoPonto: View {
    var body: some View {
        ZStack {
            LinearGradient(colors: [Color(hex: 0x0D0F15), Color(hex: 0x06070B)], startPoint: .top, endPoint: .bottom)
            EllipticalGradient(colors: [Color(hex: 0xFF8C42, 0.055), Color(hex: 0xFF8C42, 0)],
                               center: UnitPoint(x: 0.5, y: 0.42), startRadiusFraction: 0, endRadiusFraction: 0.95)
        }
    }
}

// MARK: - a tela

struct TelaGeral: View {
    @ObservedObject var modelo: ModeloTV

    var body: some View {
        // 08/11 (painel p1fast-pista-acabamento-0145): ARRANJO NOVO da TV do navegador (mockup pv-arranjo) — quadro 1412×720
        // (os 132 da antiga coluna das visões voltaram para dentro; as visões moram numa faixa embaixo, TelaVisoes.swift).
        // VOLTAS 51 → 95 (com o tempo da volta); vídeo, mapa e linha de posição seguem com 512 (a pista não estica) e andam
        // 44 para a direita; quadro dos trechos e faixa da volta 696 → 784. Números = os % do mockup × 1412.
        GeometryReader { g in
            // 08/11 ~12h5x (foto da TV, Flávio): quadro 1468×761. Os 56 de largura ganhos nas laterais foram para a coluna das
            // voltas (95 → 151); os 41 de altura, para o cabeçalho (57 → 98). O resto só anda, sem mudar de tamanho.
            let k = min(g.size.width / 1468, g.size.height / 761)
            let parado = modelo.quadro?.fresco != true
            // 11/11 (Flávio: «não está passando nada na tela [...] mas a pista está rolando; quando for assim, para a pista
            // também»): replay pausado congela o relógio com o último km/h — o chão da faixa para junto (TV web: replayParado)
            let replayParado = modelo.replay?.barra?.tocando == false
            ZStack(alignment: .topLeading) {
                bloco(k, 2.2, 0, 1464.7, 98) { CabecalhoGeral(k: k, quadro: modelo.quadro) }
                bloco(k, 176, 5, 634, 88) { GlassTempoG(k: k, t: modelo.blocos?.tempoG) }
                // número da volta em vidro 3D, logo abaixo da metragem da pista, em cima da coluna das voltas
                // 11/11 (Flávio): BOX · AQUECIMENTO (chuva vermelha) · RESFRIAMENTO (chuva azul) no lugar do número — o cérebro decide
                let modoVolta = modelo.blocos?.cartaoVolta?.modo ?? "volta"
                bloco(k, 0, 102, 151, 74) {
                    VoltaGlass(k: k, n: modelo.blocos?.quadro?.volta?.n, modo: modoVolta).opacity(parado && modoVolta == "volta" ? 0.45 : 1)
                }
                bloco(k, 0, 182, 151, 572) { ColunaVoltas(k: k, coluna: modelo.blocos?.colunaVoltas) }
                bloco(k, 157.6, 99.5, 512, 288) { CaixaVideo(k: k, estado: modelo.video) }
                bloco(k, 483, 154, 178.6, 178) {
                    NuvemForcaG(k: k, n: modelo.blocos?.nuvemG, fase: modelo.posicao?.fase).opacity(parado ? 0.45 : 1)
                }
                // 11/11 (Flávio 17h06: «não precisa informar o trecho [...] na força G porque o trecho já está sempre informado
                // ali do lado [...] pode tirar esses dados todos aí de cima»): saiu o bloco NumerosForcaG (Δ TRECHO) daqui
                // a faixa de posição subiu para cima da pista (08/11)
                // km/h do quadro, lido a cada 0,1 s (o dos blocos vinha a cada 0,2–0,3 s): o piso anda no compasso do GPS (08/11)
                // 09/11: a pista da faixa curva junto com o mapa — traçado do mapa + o mesmo ponto do carro (CurvaDaPista.swift)
                bloco(k, 157.6, 391, 512, 29) {
                    PosicaoNaPista(k: k, p: modelo.posicao, parado: parado, kmh: replayParado ? 0 : modelo.quadro?.kmh,
                                   tracado: modelo.pista?.pontos, carroXY: modelo.quadro?.carro)
                }
                bloco(k, 157.6, 423, 512, 331) {
                    MapaGeral(k: k, pista: modelo.pista, quadro: modelo.quadro, extra: modelo.mapaExtra,
                              ouro: parado ? nil : modelo.posicao?.ouro)
                }
                bloco(k, 682.4, 102, 783.6, 467) { QuadroCurvas(k: k, q: modelo.blocos?.quadro, parado: parado) }
                bloco(k, 682.4, 577, 783.6, 177) { FaixaVolta(k: k, f: modelo.blocos?.faixa, parado: parado) }
            }
            .frame(width: 1468 * k, height: 761 * k, alignment: .topLeading)
            .position(x: g.size.width / 2, y: g.size.height / 2)
        }
    }

    private func bloco<V: View>(_ k: CGFloat, _ x: CGFloat, _ y: CGFloat, _ w: CGFloat, _ h: CGFloat,
                                @ViewBuilder _ v: () -> V) -> some View {
        v().frame(width: w * k, height: h * k, alignment: .topLeading).offset(x: x * k, y: y * k)
    }
}

// MARK: - cabeçalho (marca + células do RaceBox)

struct CabecalhoGeral: View {
    let k: CGFloat
    let quadro: Quadro?

    var body: some View {
        HStack(spacing: 0) {
            // marca: texto FIXO do mockup (P1·FAST / BRASÍLIA / 5.384 m)
            // o mockup escreve as letras COM espaço («P 1 · F A S T», «B R A S Í L I A»), alinhadas à esquerda, linha fina à direita
            VStack(alignment: .leading, spacing: 2 * k) {
                Text("P 1 · F A S T").font(fg(8, k, .medium)).tracking(8 * 0.32 * k).foregroundColor(Cor.ouro.opacity(0.7))
                Text("B R A S Í L I A").font(fg(13, k, .thin)).tracking(13 * 0.20 * k).foregroundColor(Cor.texto1)
                Text("5.384 m").font(fg(15, k, .light)).tracking(15 * 0.06 * k).foregroundColor(Cor.ouro)
            }
            .lineLimit(1)
            .padding(.leading, 8 * k)
            .frame(width: 166 * k, alignment: .leading)
            .frame(maxHeight: .infinity)
            .overlay(Rectangle().fill(Cor.ouro.opacity(0.18)).frame(width: max(0.5, 0.5 * k)), alignment: .trailing)
            // pv-arranjo (medido no mockup 08/11, quadro 1412): rótulo BAT em 803,7 com 6 de recuo → célula em 797,7; o bloco do
            // cabeçalho começa em 2,2 → 795,5 dentro dele; passo entre células 95,6 (era 714 / 87 do quadro antigo de 1280)
            Spacer().frame(width: (817.8 - 166) * k)
            // células: no modo TV só o GPS (satélites) tem dado; o resto «—», como pintarCabecalho do mockup
            let chaves = [["BAT", "GPS", "T4000", "5G", "RT"], ["TEMP", "ALT", "HPA", "REC", "TIER"]]
            VStack(spacing: 0) {
                ForEach(0..<2, id: \.self) { l in
                    HStack(spacing: 0) {
                        ForEach(chaves[l], id: \.self) { c in
                            VStack(alignment: .leading, spacing: 1 * k) {
                                Text(c).font(fg(10.5, k, .semibold)).tracking(10.5 * 0.2 * k).foregroundColor(PG.t2)
                                Text(valor(c)).font(fg(21, k, .bold)).tracking(-21 * 0.02 * k).foregroundColor(PG.t1)
                            }
                            .padding(.leading, 6 * k)
                            .frame(width: 96 * k, height: 49 * k, alignment: .leading)
                            .overlay(Rectangle().fill(PG.fio).frame(width: max(0.5, 0.5 * k)), alignment: .leading)
                        }
                    }
                }
            }
            .caixaPonto(k)   // 11/11: a saúde vira um cartão do padrão Ponto (o fio por dentro, como no navegador)
            Spacer(minLength: 0)
        }
        .frame(maxWidth: .infinity, maxHeight: .infinity)
        .overlay(Rectangle().fill(PG.fio).frame(height: max(1, k)), alignment: .bottom)
    }

    private func valor(_ c: String) -> String {
        guard c == "GPS", quadro?.fresco == true, let s = quadro?.selo.sats else { return "—" }
        return "\(Int(s))sat"
    }
}

// MARK: - tempo da volta pela força G (glass)

struct GlassTempoG: View {
    let k: CGFloat
    let t: Blocos.TempoG?

    var body: some View {
        VStack(alignment: .leading, spacing: 1 * k) {
            HStack(spacing: 8 * k) {
                Text("TEMPO DA VOLTA · PELA FORÇA G").font(fg(11, k, .semibold)).tracking(11 * 0.2 * k).foregroundColor(PG.t2)
                Spacer(minLength: 0)
                Text("pé no fundo de verdade só com o sensor da FuelTech").lineLimit(1).minimumScaleFactor(0.7).foregroundColor(PG.t3)
            }
            .font(fg(11, k, mono: true)).frame(height: 15 * k)
            if let t {
                linha("ATUAL", t.atual); linha("ÚLTIMA", t.ultima); linha("MELHOR", t.melhor)
            } else {
                Text("aguardando a 1ª volta com G do RaceBox").italic().font(fg(13.5, k, mono: true))
                    .foregroundColor(Cor.texto1.opacity(0.4)).frame(height: 21 * k)
            }
        }
        .lineLimit(1)
        .padding(.horizontal, 10 * k).padding(.vertical, 3 * k)
        .frame(maxWidth: .infinity, maxHeight: .infinity)
        .caixaPonto(k)
    }

    /// «acel 12,3 · alív 4,5 · freio 8,9 s» — em partes (numa expressão só estoura o type-check)
    private func textoTempos(_ x: Blocos.TempoG.Linha) -> Text {
        let sep = Text(" · ").foregroundColor(Cor.texto1.opacity(0.7))
        let a: Text = Text("acel ").foregroundColor(CorG.acel) + Text(n1(x.acelS)).fontWeight(.medium).foregroundColor(CorG.acel)
        let b: Text = Text("alív ").foregroundColor(CorG.alivio) + Text(n1(x.alivioS)).fontWeight(.medium).foregroundColor(CorG.alivio)
        let c: Text = Text("freio ").foregroundColor(CorG.freio) + Text(n1(x.freioS) + " s").fontWeight(.medium).foregroundColor(CorG.freio)
        let ab: Text = a + sep + b
        return ab + sep + c
    }

    private func n1(_ v: Double?) -> String { v.map { String(format: "%.1f", $0).replacingOccurrences(of: ".", with: ",") } ?? "—" }

    @ViewBuilder private func linha(_ rot: String, _ x: Blocos.TempoG.Linha?) -> some View {
        HStack(spacing: 8 * k) {
            (Text(rot + " ").foregroundColor(Cor.texto1.opacity(0.62))
             + Text(x?.n.map { "V\($0)" } ?? "").fontWeight(.semibold).foregroundColor(Cor.texto1))
                .tracking(13.5 * 0.1 * k).frame(width: 108 * k, alignment: .leading)
            if let x, x.ok {
                GeometryReader { g in
                    HStack(spacing: 0) {
                        Rectangle().fill(CorG.acel).frame(width: g.size.width * (x.acelPct ?? 0) / 100)
                        Rectangle().fill(CorG.alivioBarra).frame(width: g.size.width * (x.alivioPct ?? 0) / 100)
                        Rectangle().fill(CorG.freio).frame(width: g.size.width * (x.freioPct ?? 0) / 100)
                        Spacer(minLength: 0)
                    }
                    .background(Cor.texto1.opacity(0.08))
                    .clipShape(RoundedRectangle(cornerRadius: 2 * k))
                }
                .frame(height: 8 * k)
                textoTempos(x).frame(width: 344 * k, alignment: .trailing)
            } else {
                Text(x == nil ? "—" : (x?.motivo ?? "sem G")).italic().foregroundColor(Cor.texto1.opacity(0.4))
                Spacer(minLength: 0)
            }
        }
        .font(fg(13.5, k, mono: true)).frame(height: 21 * k)
    }
}

// MARK: - número da volta em vidro 3D

/// Número da volta (08/11, foto da TV: «em 3D em glass cockpit premium»): saiu do alto do quadro dos trechos e fica em cima
/// da coluna das voltas, logo abaixo da metragem da pista. Só EXIBE q.volta.n: profundidade = cópias descendo, do escuro
/// para o ouro; vidro = fundo escuro com reflexo na metade de cima e fio de ouro.
struct VoltaGlass: View {
    let k: CGFloat
    let n: Int?
    /// 11/11: «volta» (número), «box», «aquecimento» ou «resfriamento» — pacote().cartaoVolta do cérebro
    var modo: String = "volta"

    /// cor da chuva e da palavra — as mesmas da TV do navegador (#cartao-volta-modos no mockup)
    static let chuvaQuente = Color(hex: 0xFF4A3D), chuvaFria = Color(hex: 0x38BCFF)
    static let letraQuente = Color(hex: 0xFFD9D4), letraFria = Color(hex: 0xD6F0FF)

    @ViewBuilder private var miolo: some View {
        if modo == "box" {
            Text("BOX").font(fg(40, k, .heavy)).tracking(40 * 0.08 * k).foregroundColor(CorG.creme)
                .lineLimit(1).minimumScaleFactor(0.6).frame(maxWidth: .infinity)
                .accessibilityIdentifier("cartao-volta-box")
        } else if modo == "aquecimento" || modo == "resfriamento" {
            let quente = modo == "aquecimento"
            Text(quente ? "AQUECIMENTO" : "RESFRIAMENTO").font(fg(13.5, k, .heavy)).tracking(13.5 * 0.02 * k)
                .foregroundColor(quente ? VoltaGlass.letraQuente : VoltaGlass.letraFria)
                .shadow(color: .black.opacity(0.85), radius: 3 * k, y: 1 * k)
                .lineLimit(1).minimumScaleFactor(0.7).frame(maxWidth: .infinity)
                .accessibilityIdentifier("cartao-volta-" + modo)
        } else {
            numero
        }
    }

    var body: some View {
        let raio = 14 * k
        ZStack {
            if modo == "aquecimento" || modo == "resfriamento" {
                ChuvaDoCartao(k: k, quente: modo == "aquecimento").clipShape(RoundedRectangle(cornerRadius: raio))
            }
            miolo
        }
        .frame(maxWidth: .infinity, maxHeight: .infinity)
        .background(fundo(raio))
        .overlay(RoundedRectangle(cornerRadius: raio)
            .stroke(LinearGradient(colors: [Cor.ouro.opacity(0.55), Cor.ouro.opacity(0.12)], startPoint: .top, endPoint: .bottom),
                    lineWidth: max(1, k)))
        .shadow(color: .black.opacity(0.65), radius: 10 * k, y: 8 * k)
    }

    private var numero: some View {
        let texto = n.map(String.init) ?? "—"
        return HStack(alignment: .center, spacing: 8 * k) {
            Text("VOLTA").font(fg(11, k, .semibold)).tracking(11 * 0.2 * k).foregroundColor(PG.t2)
                .fixedSize()
            Spacer(minLength: 0)
            ZStack {
                ForEach((1...6).reversed(), id: \.self) { i in
                    Text(texto).font(fg(48, k, .heavy))
                        .foregroundColor(Color(hex: i > 3 ? 0x33270E : 0x8A6E33))
                        .offset(x: CGFloat(i) * 0.45 * k, y: CGFloat(i) * 0.7 * k)
                }
                Text(texto).font(fg(48, k, .heavy))
                    .foregroundStyle(LinearGradient(colors: [.white, FaixaVisoes.ouro1, Cor.ouro], startPoint: .top, endPoint: .bottom))
            }
            .lineLimit(1).minimumScaleFactor(0.6)
        }
        .padding(.leading, 12 * k).padding(.trailing, 14 * k)
        .frame(maxWidth: .infinity, maxHeight: .infinity)
    }

    /// 11/11 (padrão Ponto): deixa de ser a placa de vidro dourada; caixa grafite do Ponto (o número segue em ouro)
    private func fundo(_ raio: CGFloat) -> some View {
        FundoPonto().clipShape(RoundedRectangle(cornerRadius: raio))
    }
}

/// A chuva do monitor do piloto (web/cockpit: gotas em 3 camadas caindo inclinadas) em miniatura dentro do cartão da volta —
/// a MESMA da TV do navegador (gotas() + @keyframes aqChuvaQuente/aqChuvaFria do mockup): 34 gotas, mesma conta de camada,
/// lugar, duração e atraso; vermelha caindo a +8° (aquecimento), azul a −7° (resfriamento); sobe a ~30 quadros/s.
struct ChuvaDoCartao: View {
    let k: CGFloat
    let quente: Bool
    static let N = 34

    var body: some View {
        let cor = quente ? VoltaGlass.chuvaQuente : VoltaGlass.chuvaFria
        TimelineView(.animation(minimumInterval: 1.0 / 30)) { tl in
            Canvas { ctx, tam in
                let t = tl.date.timeIntervalSinceReferenceDate
                // brilho de fundo: radial-gradient(ellipse 90% 80% at 50% 30%, cor 22%, transparente 70%)
                let centro = CGPoint(x: tam.width / 2, y: tam.height * 0.3)
                ctx.fill(Path(CGRect(origin: .zero, size: tam)), with: .radialGradient(
                    Gradient(stops: [.init(color: cor.opacity(0.22), location: 0), .init(color: .clear, location: 0.7)]),
                    center: centro, startRadius: 0, endRadius: max(tam.width, tam.height) * 0.6))
                let ang = Angle.degrees(quente ? 8 : -7)
                for i in 0..<ChuvaDoCartao.N {
                    let r = (Double(i) * 0.6180339887).truncatingRemainder(dividingBy: 1)
                    let f = Double((i * 7) % ChuvaDoCartao.N) / Double(ChuvaDoCartao.N)
                    let c: (w: Double, h: Double, dur: Double) = r < 0.15 ? (2.2, 22, 0.9) : r < 0.7 ? (1.4, 14, 1.3) : (1, 9, 2)
                    let dur = c.dur + r * 0.5, atraso = r * 2.2
                    let fase = ((t + atraso) / dur).truncatingRemainder(dividingBy: 1)
                    let alfa = quente ? (fase < 0.08 ? fase / 0.08 : fase > 0.88 ? (1 - fase) / 0.12 : 1)
                                      : (fase < 0.10 ? fase / 0.10 : fase > 0.85 ? (1 - fase) / 0.15 : 1)
                    // top −24 px; translateY de −10 a 110 px (em px da TV web, × k aqui)
                    let y = (-24 - 10 + 120 * fase) * k, x = f * tam.width
                    let w = c.w * k, h = c.h * k
                    var g = ctx
                    g.opacity = alfa
                    g.translateBy(x: x + w / 2, y: y + h / 2)
                    g.rotate(by: ang)
                    let gota = Path(roundedRect: CGRect(x: -w / 2, y: -h / 2, width: w, height: h), cornerRadius: 2 * k)
                    g.addFilter(.shadow(color: cor, radius: 1.5 * k))
                    g.fill(gota, with: .linearGradient(
                        Gradient(stops: [.init(color: .clear, location: 0), .init(color: cor.opacity(0.5), location: 0.4),
                                         .init(color: cor, location: 0.7), .init(color: cor, location: 1)]),
                        startPoint: CGPoint(x: 0, y: -h / 2), endPoint: CGPoint(x: 0, y: h / 2)))
                }
            }
        }
        .allowsHitTesting(false)
        .accessibilityHidden(true)
    }
}

// MARK: - coluna VOLTAS (stint-bar)

struct ColunaVoltas: View {
    let k: CGFloat
    let coluna: Blocos.ColunaVoltas?

    // 08/11 (arranjo novo, mockup .pv-voltas): coluna mais larga → «V12» e o TEMPO da volta na 1ª linha, a diferença para
    // a melhor embaixo, à direita; as 12 últimas (08/11: letra maior, eram 16). Melhor = tempo em verde; volta descartada = tempo apagado e riscado.
    var body: some View {
        VStack(spacing: 4 * k) {
            Text("VOLTAS").font(fg(11, k, .semibold)).tracking(11 * 0.2 * k).foregroundColor(PG.t2)
                .padding(.top, 8 * k)
            // 08/11 (Flávio): com stint programado as voltas já vêm numeradas do cérebro e vão preenchendo; a linha ainda por
            // fazer guarda a mesma altura (texto em branco) para a coluna não pular quando a volta fecha.
            if let v = coluna?.linhas, !v.isEmpty {
                ForEach(v, id: \.n) { volta in
                    VStack(alignment: .trailing, spacing: 0) {
                        HStack(alignment: .firstTextBaseline, spacing: 5 * k) {
                            Text("V\(volta.n)").font(fg(12, k, mono: true))
                                .foregroundColor(Cor.ouro.opacity(volta.feita ? 0.70 : 0.38))
                            Spacer(minLength: 0)
                            Text(volta.feita ? ColunaVoltas.tempo(volta.tempoS) : " ").font(fg(18, k, .semibold, mono: true))
                                .foregroundColor(volta.melhor == true ? CorG.verde
                                                 : volta.descarte != nil ? CorG.creme.opacity(0.45) : CorG.creme)
                                .strikethrough(volta.descarte != nil && volta.melhor != true)
                        }
                        Text(!volta.feita ? " " : volta.melhor == true ? "melhor" : qcSinal(volta.deltaS, 2))
                            .font(fg(13.5, k, mono: true)).foregroundColor(cor(volta))
                    }
                    .padding(.bottom, 3 * k)
                    .overlay(Rectangle().fill(CorG.creme.opacity(0.07)).frame(height: max(0.5, 0.5 * k)), alignment: .bottom)
                }
            } else {
                Text("—").font(fg(13, k, mono: true)).foregroundColor(Cor.texto3)
            }
            Spacer(minLength: 0)
        }
        .padding(.horizontal, 7 * k)
        .lineLimit(1).minimumScaleFactor(0.7)
        .frame(maxWidth: .infinity, maxHeight: .infinity)
        .caixaPonto(k)
    }

    /// tempo da volta em décimos, como o mockup: 159,96 s → «2:40,0» (arredonda os décimos antes; nunca «2:60,0»)
    static func tempo(_ s: Double?) -> String {
        guard let s, s.isFinite, s >= 0 else { return "—" }
        let d = Int((s * 10).rounded())
        return "\(d / 600):" + String(format: "%04.1f", Double(d % 600) / 10).replacingOccurrences(of: ".", with: ",")
    }

    /// tomS do mockup: ≤ 0 ganhou (verde), < 0,1 s quase igual (creme), senão perdeu (laranja)
    private func cor(_ v: Blocos.ColunaVoltas.Linha) -> Color {
        if v.melhor == true { return CorG.verde }
        guard let d = v.deltaS else { return Cor.texto3 }
        return d <= 0 ? CorG.verde : d < 0.1 ? CorG.neutroVolta : CorG.laranja
    }
}

// MARK: - vídeo (08/11: a câmera do carro pela LiveKit — VideoAoVivo.swift; o selo é o do cérebro, video-tv.js)

struct CaixaVideo: View {
    let k: CGFloat
    /// selo do cérebro (P1TV.video); nil = o receptor ainda não respondeu
    let estado: EstadoVideo?

    var body: some View {
        ZStack(alignment: .bottomLeading) {
            Rectangle().fill(Color.black)
            // fora de «ao vivo» o último quadro fica apagado atrás (o mesmo opacity .25 da TV do navegador)
            // no replay (09/11) não há vídeo gravado: sai o último quadro da câmera, fica só o selo «replay sem vídeo»
            if estado?.codigo != "replay" {
                ImagemDoCarro().opacity(estado?.codigo == "ao-vivo" ? 1 : 0.25)
            }
            if let estado {
                HStack(spacing: 7 * k) {
                    Circle().fill(corDoSelo(estado.codigo)).frame(width: 6 * k, height: 6 * k)
                    Text(estado.texto).font(fg(8.5, k, .medium, mono: true))
                        .tracking(8.5 * 0.12 * k).foregroundColor(Cor.texto1.opacity(0.85))
                        .lineLimit(1).minimumScaleFactor(0.6)
                }
                .padding(.horizontal, 10 * k).padding(.vertical, 6 * k)
                .background(Capsule().fill(Color.black.opacity(0.7)))
                .overlay(Capsule().stroke(Cor.texto1.opacity(0.18), lineWidth: max(0.5, 0.5 * k)))
                .padding(.leading, 12 * k).padding(.bottom, 14 * k)
            }
        }
        .clipped()
        .overlay(Rectangle().stroke(Cor.ouro.opacity(0.12), lineWidth: max(0.5, 0.5 * k)))
    }

    /// as cores da bolinha do .tvv-selo da TV do navegador (video-tv.js ESTILO)
    private func corDoSelo(_ codigo: String) -> Color {
        switch codigo {
        case "ao-vivo": return Color(red: 0x3d / 255, green: 0xdc / 255, blue: 0x84 / 255)
        case "sem-video", "sem-ponte": return Color(red: 1, green: 0x5a / 255, blue: 0x4f / 255)
        case "aguardando", "conectando": return Color(red: 0xe8 / 255, green: 0xb0 / 255, blue: 0x4a / 255)
        default: return Color(red: 0x7d / 255, green: 0x82 / 255, blue: 0x8c / 255)
        }
    }
}

// MARK: - nuvem de força G (sobre o vídeo)

struct NuvemForcaG: View {
    let k: CGFloat
    let n: Blocos.NuvemG?
    let fase: String?

    var body: some View {
        Canvas { ctx, tam in
            // viewBox −60..60 do mockup → caixa da tela; G_ESCALA 1,5 → kG = 55/1,5 unidades por G
            let s = min(tam.width, tam.height) / 120
            let cx = tam.width / 2, cy = tam.height / 2
            func p(_ x: Double, _ y: Double) -> CGPoint { CGPoint(x: cx + x * s, y: cy + y * s) }
            let kG = 55.0 / 1.5
            for r in [0.5, 1.0, 1.5] {
                let rr = r * kG * s
                ctx.stroke(Path(ellipseIn: CGRect(x: cx - rr, y: cy - rr, width: 2 * rr, height: 2 * rr)),
                           with: .color(Cor.ouro.opacity(r == 1 ? 0.45 : 0.22)), lineWidth: 0.6 * s)
            }
            var eixos = Path()
            eixos.move(to: p(-56, 0)); eixos.addLine(to: p(56, 0)); eixos.move(to: p(0, -56)); eixos.addLine(to: p(0, 56))
            ctx.stroke(eixos, with: .color(Cor.ouro.opacity(0.20)), lineWidth: 0.5 * s)
            if let n, (n.maxN ?? 0) > 0 {
                let w = n.passo * kG * s
                for c in n.celulas where c.count >= 2 {
                    guard let l = c[0], let a = c[1] else { continue }
                    let int = c.count > 3 ? (c[3] ?? 0) : 0
                    let centro = p(a * kG, l * kG)   // Flávio 08/11: acelerar desce, frear sobe (y da tela cresce para baixo)
                    ctx.fill(Path(CGRect(x: centro.x - w / 2, y: centro.y - w / 2, width: w, height: w)),
                             with: .color(Cor.ouro.opacity(0.14 + 0.76 * int)))
                }
            }
            // fantasma: ponto creme pequeno ATRÁS da bolinha (o G da melhor passagem válida do trecho no mesmo ponto da pista)
            if let g = n?.ghost {
                let c = p(g.a * kG, g.l * kG), rr = 2 * s
                let bola = Path(ellipseIn: CGRect(x: c.x - rr, y: c.y - rr, width: 2 * rr, height: 2 * rr))
                ctx.fill(bola, with: .color(CorG.creme))
                ctx.stroke(bola, with: .color(Color(red: 2 / 255, green: 3 / 255, blue: 10 / 255).opacity(0.85)), lineWidth: 0.6 * s)
            }
            if let v = n?.vivo {
                let c = p(v.a * kG, v.l * kG), rr = 3.6 * s
                let cor = v.zeroOk == true ? (CorG.fase(fase) ?? CorG.creme) : CorG.alivio
                let bola = Path(ellipseIn: CGRect(x: c.x - rr, y: c.y - rr, width: 2 * rr, height: 2 * rr))
                ctx.fill(bola, with: .color(cor))
                ctx.stroke(bola, with: .color(.white), lineWidth: 0.7 * s)
            }
            // letter-spacing só onde o mockup põe (ACEL, FREIO)
            func texto(_ t: String, _ x: Double, _ y: Double, _ tam: Double, _ cor: Color, _ ancora: UnitPoint, _ esp: Double = 0) {
                ctx.draw(Text(t).font(.system(size: tam * s)).tracking(esp * s).foregroundColor(cor), at: p(x, y), anchor: ancora)
            }
            // Flávio 07/11 ~11h20: saíram «FORÇA G», o rótulo do trecho («<trecho> · N passagens») e a legenda do fantasma;
            // o cérebro segue mandando rotulo/semFantasma, a tela não escreve.
            // Flávio 08/11 (painel p1fast-acel-freio-1935): FREIO em cima, ACEL embaixo. Só a apresentação: o dado do cérebro não muda.
            // Catraca: tests/node-smoke-tv-nuvem-sentido.mjs
            texto("FREIO", 0, -38.5, 6, CorG.freio.opacity(0.85), .bottom, 0.6)
            texto("ACEL", 0, 44.5, 6, CorG.acel.opacity(0.85), .bottom, 0.6)
            // Flávio 07/11 ~17h47: saiu também o texto dos anéis (os anéis ficam) — os números da volta foram para NumerosForcaG
        }
    }
}

/// desenharForcaNum do mockup. Flávio 07/11 ~18h5x: «só o delta do trecho [...] contra a melhor passagem de todos os
/// tempos naquela configuração do carro» — saíram o tempo da volta e o km/h. Só ESCREVE q.deltaTrecho (deltaDoTrecho,
/// web/command-box/cerebro/delta-trecho-historico.js): a última curva que o carro fechou × o menor tempo válido dela.
struct NumerosForcaG: View {
    let k: CGFloat
    let q: Blocos.Curvas?

    var body: some View {
        let dt = q?.deltaTrecho
        let d = dt?.ok == true ? dt?.deltaS : nil
        HStack(spacing: 10 * k) {
            Spacer(minLength: 0)
            VStack(alignment: .trailing, spacing: 2 * k) {
                Text(rotulo(dt)).font(fg(6.5, k, .semibold)).tracking(6.5 * 0.18 * k).foregroundColor(CorG.creme.opacity(0.62))
                Text(base(dt)).font(fg(5.5, k, .regular)).tracking(5.5 * 0.12 * k).foregroundColor(CorG.creme.opacity(0.42))
            }
            Text(d == nil ? "—" : qcSinal(d, 2)).font(fg(26, k, .semibold))
                .foregroundColor(d == nil ? CorG.rot : d! <= 0 ? CorG.ganhou : CorG.perdeu)
        }
        .padding(.horizontal, 8 * k).padding(.vertical, 3 * k)
        .frame(maxWidth: .infinity, maxHeight: .infinity)
        .background(RoundedRectangle(cornerRadius: 8 * k).fill(Color(red: 2 / 255, green: 3 / 255, blue: 10 / 255).opacity(0.55)))
        .lineLimit(1).minimumScaleFactor(0.6)
    }

    /// «Δ CURVA 2» (nome do cadastro sem o «CURVA » da frente quando sobra nome: «Δ JUNÇÃO»)
    private func rotulo(_ dt: Blocos.Curvas.DeltaTrecho?) -> String {
        guard let n = dt?.curva?.nome.uppercased() else { return "Δ TRECHO" }
        let curto = n.hasPrefix("CURVA DA ") || n.hasPrefix("CURVA DO ") ? String(n.dropFirst(9)) : n
        return "Δ " + curto
    }

    private func base(_ dt: Blocos.Curvas.DeltaTrecho?) -> String {
        guard let dt else { return "" }
        if dt.ok != true { return dt.motivo ?? "" }
        switch dt.base { case "regulagem": return "× melhor da regulagem"; case "carro": return "× melhor do carro"
        default: return "× melhor da sessão" }
    }
}

// MARK: - mapa da visão geral (asfalto, rastro pela fase do G, curvas do cadastro, trocas, traseira, carro)

/// Barra vertical da freada à esquerda do mapa (pedido do Flávio, 07/11/2026: intensidade da freada, onde pisou e onde
/// soltou, comparada com a MELHOR passagem da curva). Só DESENHA barraDaFreada (web/command-box/cerebro/barra-freada.js).
/// Eixo = metros ANTES do ápice, de BAIXO PARA CIMA (07/11 ~18h5x): embaixo = escalaM (300 m, fixo), linha dourada =
/// ápice perto do alto, em cima até 30 m depois dele. Faixa da esquerda = melhor passagem, fundo VERDE; faixa da direita =
/// agora, fundo cinza. O vermelho do freio tem LARGURA pela força (cheia = freio todo; afina ao soltar = trail braking).
/// Risco grosso = pisou, risco fino = soltou. Tamanho FIXO (07/11: «tem que ficar sempre igual, dentro dela é que você
/// movimenta a frenagem»): MapaGeral.larguraBarraFixa. Os números (PISOU, FREADA, KM/H) saíram daqui: NumerosFreadaView,
/// grandes, no espaço vazio do mapa.
struct BarraFreadaView: View {
    let k: CGFloat
    let b: BarraFreada?
    /// 22/11 (Flávio, na Vision: «não precisa comparar ela com a anterior [...] mais grossa, que é o dobro, que é só ela»):
    /// só a passagem de AGORA, na largura toda da barra (o dobro da faixa de agora); sem a faixa verde da melhor
    var soAgora: Bool = false
    static let depoisDoApiceM: Double = 30   // soltou depois do ápice ainda aparece (até 30 m)
    static let gCheio: Double = 1.2          // G de freada que enche a largura da faixa (freio todo)

    var body: some View {
        Canvas { ctx, tam in desenhar(ctx, tam) }
            .padding(.vertical, 6 * k).padding(.horizontal, 2 * k)
    }

    /// Eixo DE BAIXO PARA CIMA (07/11 ~18h5x, Flávio: «a frenagem sempre pode fazer ela de baixo pra cima»): embaixo =
    /// escalaM antes do ápice, o carro sobe pela barra, linha dourada do ápice perto do alto, em cima até 30 m depois dele.
    private func desenhar(_ ctx: GraphicsContext, _ tam: CGSize) {
        guard tam.width > 2, tam.height > 10 else { return }
        let alto = b?.escalaM ?? 300
        let total = alto + BarraFreadaView.depoisDoApiceM
        func y(_ a: Double) -> CGFloat {
            let c = min(alto, max(-BarraFreadaView.depoisDoApiceM, a))
            return CGFloat((c + BarraFreadaView.depoisDoApiceM) / total) * tam.height
        }
        let folga = max(2, 3 * k)
        let melhorX = 0.0, melhorL = (tam.width - folga) / 2
        let agoraX = soAgora ? 0 : melhorL + folga, agoraL = tam.width - agoraX
        let raio = min(3 * k, melhorL / 2)
        // fundo: faixa da MELHOR em verde (07/11, Flávio: «coloca o fundo da faixa da melhor volta verde»); agora em cinza
        if !soAgora {
            ctx.fill(Path(roundedRect: CGRect(x: melhorX, y: 0, width: melhorL, height: tam.height), cornerRadius: raio),
                     with: .color(CorG.melhor.opacity(0.30)))
        }
        ctx.fill(Path(roundedRect: CGRect(x: agoraX, y: 0, width: agoraL, height: tam.height), cornerRadius: raio),
                 with: .color(Color(hex: 0x282D34, 0.85)))
        // réguas a cada 100 m e o ápice (dourado)
        for m in stride(from: 100.0, to: alto, by: 100) {
            ctx.fill(Path(CGRect(x: 0, y: y(m), width: tam.width, height: max(0.5, 0.5 * k))), with: .color(.white.opacity(0.10)))
        }
        ctx.fill(Path(CGRect(x: 0, y: y(0) - max(0.5, 0.6 * k), width: tam.width, height: max(1, 1.2 * k))),
                 with: .color(Cor.ouro.opacity(0.75)))

        // vermelho com LARGURA pela força (07/11, Flávio: «apertou tudo no freio, é a faixa cheia [...] foi soltando, você vai
        // afinando a faixa vermelha, para a gente poder ver o trail braking»): largura = min(1, −G / gCheio), centrada.
        func passagem(_ p: BarraFreada.Passagem?, _ x: CGFloat, _ l: CGFloat, risco: Color) {
            guard let p, p.ok, p.freou == true else { return }
            let t = p.trilha ?? []
            if t.count > 1 {
                for i in 0..<(t.count - 1) {
                    let y1 = y(t[i].a), y2 = y(t[i + 1].a)
                    let forca = BarraFreadaView.larguraDaForca(t[i].g)
                    guard forca > 0 else { continue }
                    let lv = l * forca
                    ctx.fill(Path(CGRect(x: x + (l - lv) / 2, y: min(y1, y2), width: lv, height: max(1, abs(y2 - y1) + 0.5))),
                             with: .color(CorG.freio.opacity(0.95)))
                }
            }
            if let a = p.pisouAntesM {
                ctx.fill(Path(CGRect(x: x, y: y(a) - max(1, 1 * k), width: l, height: max(2, 2 * k))), with: .color(risco))
            }
            if let a = p.soltouAntesM, p.freando != true {
                ctx.fill(Path(CGRect(x: x, y: y(a) - max(0.5, 0.5 * k), width: l, height: max(1, 1 * k))),
                         with: .color(risco.opacity(0.7)))
            }
            if p.freando == true {
                ctx.stroke(Path(roundedRect: CGRect(x: x, y: 0, width: l, height: tam.height), cornerRadius: raio),
                           with: .color(CorG.freio), lineWidth: max(1, 1.2 * k))
            }
        }
        if !soAgora { passagem(b?.melhor, melhorX, melhorL, risco: CorG.texto) }
        passagem(b?.agora, agoraX, agoraL, risco: CorG.texto)
    }

    /// fração da largura da faixa que o vermelho ocupa: 0 sem freio, 1 com gCheio ou mais (freio todo)
    static func larguraDaForca(_ g: Double) -> CGFloat { CGFloat(min(1, max(0, -g / gCheio))) }
}

/// Números da freada, GRANDES, no espaço do mapa que a pista não usa (07/11 ~18h5x, Flávio: «os números [...] estão muito
/// pequenos [...] você consegue usar um espaço maior, porque tem muito espaço ali, sem a pista estar usando»).
/// Nome da curva em cima; por linha: rótulo, agora (branco) e melhor (verde, a cor do fundo da faixa da melhor).
struct NumerosFreadaView: View {
    let k: CGFloat
    let b: BarraFreada?
    /// 22/11 (Vision): só o número de agora — sem o da melhor ao lado (a barra também não compara)
    var soAgora: Bool = false

    var body: some View {
        VStack(alignment: .leading, spacing: 9 * k) {
            // 11/11 (padrão Ponto, mockup .aq-fnum V2): nome 11,5 forte creme; rótulo 10 dourado; número 26; a melhor 13 verde
            Text(nomeCurto).font(fg(11.5, k, .bold)).tracking(11.5 * 0.14 * k).foregroundColor(PG.t1)
                .lineLimit(2).minimumScaleFactor(0.7).fixedSize(horizontal: false, vertical: true)
            linha("PISOU", b?.agora?.pisouAntesM, b?.melhor?.pisouAntesM)
            linha("FREADA", b?.agora?.freando == true ? nil : b?.agora?.distanciaM, b?.melhor?.distanciaM)
            linha("KM/H", b?.agora?.kmhPisou, b?.melhor?.kmhPisou)
        }
    }

    private var nomeCurto: String {
        guard let c = b?.curva else { return "FREADA" }
        return c.nome.uppercased()
    }

    private func numero(_ v: Double?) -> String { v.map { String(Int($0.rounded())) } ?? "–" }

    /// 08/11 ~12h3x (Flávio: «diminua em 30% o tamanho dos números»): 22 → 15,4 e 16 → 11,2; os rótulos ficam.
    private func linha(_ rotulo: String, _ agora: Double?, _ melhor: Double?) -> some View {
        VStack(alignment: .leading, spacing: 0) {
            Text(rotulo).font(fg(10, k, .bold)).tracking(10 * 0.2 * k).foregroundColor(PG.ouro).padding(.bottom, 3 * k)
            HStack(alignment: .firstTextBaseline, spacing: 8 * k) {
                Text(numero(agora)).font(fg(26, k, .bold)).tracking(-26 * 0.025 * k).foregroundColor(PG.t1)
                if !soAgora { Text(numero(melhor)).font(fg(13, k, .semibold, mono: true)).foregroundColor(PG.verde) }
            }
        }
        .lineLimit(1).minimumScaleFactor(0.6)
    }
}

struct MapaGeral: View {
    let k: CGFloat
    let pista: Pista?
    let quadro: Quadro?
    let extra: MapaExtra?
    /// TRECHO DOURADO (09/11): recorde do trecho recém-fechado, com a linha dele pronta do cérebro; nil = nada aceso
    var ouro: Blocos.Posicao.Ouro? = nil
    /// 22/11 (Vision): a barra e os números da freada só com a passagem de agora (ver BarraFreadaView.soAgora)
    var soAgora: Bool = false
    /// a bolinha do carro anda por quadro entre um dado do GPS e o seguinte (08/11; ver SeguidorSuave)
    @State private var carroX = SeguidorSuave()
    @State private var carroY = SeguidorSuave()

    /// barra da freada: largura FIXA na base 1280×720 (07/11 ~18h5x: «diminuir o tamanho da faixa [...] ela tem que ficar
    /// sempre igual»). Antes era 3 × o asfalto na escala da pista (mudava com a pista).
    /// 08/11 ~12h3x (Flávio: «dobre a largura da faixa vertical de frenagem»): 26 → 52.
    static let larguraBarraFixa: CGFloat = 52
    /// 11/11 (padrão Ponto, mockup translateX(56px) na TV ampliada): pista para a direita, onde sobrava vazio
    static let desvioPista: CGFloat = 48

    var body: some View {
        // barra da freada à ESQUERDA, de cima a baixo, largura fixa; a pista no resto. Números grandes da freada no canto
        // de cima à esquerda do mapa — o vazio entre a barra e o grampo da esquerda (foto do simulador 07/11 19h2x).
        GeometryReader { g in
            let lb = barraFreadaVisivel ? MapaGeral.larguraBarraFixa * k : 0
            HStack(spacing: 0) {
                BarraFreadaView(k: k, b: extra?.barraFreada, soAgora: soAgora)
                    .frame(width: lb, height: g.size.height)
                ZStack(alignment: .topTrailing) {
                    Group {
                    // 22/11 item F (painel p1fast-desempenho-appletv-1241): a pista premium (maquete com 3 borrões) é uma
                    // camada SÓ DELA, que só se redesenha quando a pista muda; antes ia junto com o rastro no mesmo Canvas e
                    // era refeita a cada quadro (10 por segundo). Por cima, no Canvas de sempre, o rastro, as cruzes e a freada.
                    if let pista, pista.pontos.count > 1 { PistaFixaGeral(pista: pista).equatable() }
                    Canvas { ctx, tam in desenhar(ctx, tam) }
                    // TRECHO DOURADO (09/11, Flávio): o trecho do recorde pisca em ouro brilhante por durS (7 s) — camada só
                    // dela, acima da pista e abaixo do carro; anima só enquanto acesa
                    if let o = ouro, let linha = o.linha, linha.count > 1, let pista, pista.pontos.count > 1 {
                        TimelineView(.animation) { t in
                            Canvas { ctx, tam in desenharOuro(ctx, tam, pista, linha, o, t.date.timeIntervalSinceReferenceDate) }
                        }
                        .allowsHitTesting(false)
                    }
                    // o carro é uma camada só dele: a pista premium, pesada, não precisa ser redesenhada a cada quadro
                    if let c = quadro?.carro, let pista, pista.pontos.count > 1 {
                        TimelineView(.animation(minimumInterval: nil, paused: carroX.assentou(em: c.x) && carroY.assentou(em: c.y))) { t in
                            let x = carroX.andar(ate: t.date, alvo: c.x), y = carroY.andar(ate: t.date, alvo: c.y)
                            Canvas { ctx, tam in desenharCarro(ctx, tam, pista, x, y) }
                        }
                        .allowsHitTesting(false)
                    }
                    }
                    // 11/11 (padrão Ponto): os números grandes da freada ganham a esquerda; pista, ouro e carro andam juntos
                    .offset(x: barraFreadaVisivel ? MapaGeral.desvioPista * k : 0)
                    if barraFreadaVisivel {
                        NumerosFreadaView(k: k, b: extra?.barraFreada, soAgora: soAgora)
                            .frame(width: 116 * k, alignment: .leading)
                            .padding(.leading, 8 * k).padding(.top, 8 * k)
                            .frame(maxWidth: .infinity, maxHeight: .infinity, alignment: .topLeading)
                    }
                }
                .frame(width: max(0, g.size.width - lb), height: g.size.height)
            }
        }
        // PLACA da maquete (08/11, mockup ?proposta=premium): fibra de carbono com luz de estúdio de cima, filete de ouro,
        // cantos que caem para o preto (vinheta) e sombra embaixo do cartão
        .background(PlacaCarbono(k: k))
        .overlay(RadialGradient(colors: [.clear, .black.opacity(0.45)], center: UnitPoint(x: 0.5, y: 0.2),
                                startRadius: 0, endRadius: 520 * k).allowsHitTesting(false))
        .clipShape(RoundedRectangle(cornerRadius: 12 * k))
        .overlay(RoundedRectangle(cornerRadius: 12 * k).stroke(Cor.ouro.opacity(0.30), lineWidth: max(1, 0.75 * k)))
        .shadow(color: .black.opacity(0.6), radius: 18 * k, y: 16 * k)
    }

    /// enquadramento do modo TV (viewBoxTv, «meet»); sem ele, a pista girada com margem (como a etapa 1)
    private static func enquadramento(_ pista: Pista) -> (Double, Double, Double, Double) {
        if let vb = pista.viewBoxTv, vb.count == 4 { return (vb[0], vb[1], vb[2], vb[3]) }
        let g = pista.pontos.filter { $0.count >= 2 }.map { pista.giro.aplicar($0[0], $0[1]) }
        let xs = g.map(\.0), ys = g.map(\.1)
        let x0 = (xs.min() ?? 0) - 36, y0 = (ys.min() ?? 0) - 36
        return (x0, y0, (xs.max() ?? 1) + 36 - x0, (ys.max() ?? 1) + 36 - y0)
    }

    private static func escalaDoGiro(_ giro: Pista.Giro) -> Double {
        giro.matriz.count == 6 ? hypot(giro.matriz[0], giro.matriz[1]) : 1
    }

    /// a barra (e os números) só aparecem com a pista desenhada — como antes (largura 0 sem pista)
    private var barraFreadaVisivel: Bool { (pista?.pontos.count ?? 0) > 1 }

    /// corPonto do mockup: fase do G (freio, acelerando, embalo) ou, sem G, a cor da velocidade
    private func corPonto(_ r: [Double]) -> Color {
        switch r.count > 3 ? Int(r[3]) : 0 {
        case 1: return CorG.freio
        case 2: return CorG.verde
        case 3: return Cor.ouro
        default: return Cor.kmh(r.count > 2 ? r[2] : nil)
        }
    }

    /// escala e deslocamento do mapa nesta caixa: a mesma conta para a pista e para o carro
    private static func escala(_ pista: Pista, _ tam: CGSize) -> (Double, Double, Double) {
        let (x0, y0, w, h) = enquadramento(pista)
        let esc = min(tam.width / w, tam.height / h)
        return (esc, (tam.width - w * esc) / 2 - x0 * esc, (tam.height - h * esc) / 2 - y0 * esc)
    }

    /// 1 unidade do traçado na tela (u) e o ponto do traçado → tela (p): a mesma conta na pista fixa e no rastro por cima
    private static func projecao(_ pista: Pista, _ tam: CGSize) -> (Double, (Double, Double) -> CGPoint) {
        let giro = pista.giro
        let (esc, dx, dy) = escala(pista, tam)
        let u = esc * escalaDoGiro(giro)   // 1 unidade do traçado na tela
        return (u, { x, y in
            let (gx, gy) = giro.aplicar(x, y)
            return CGPoint(x: gx * esc + dx, y: gy * esc + dy)
        })
    }

    private func desenharCarro(_ ctx: GraphicsContext, _ tam: CGSize, _ pista: Pista, _ x: Double, _ y: Double) {
        let (esc, dx, dy) = Self.escala(pista, tam)
        let (gx, gy) = pista.giro.aplicar(x, y)
        let centro = CGPoint(x: gx * esc + dx, y: gy * esc + dy)
        let viva = quadro?.fresco == true
        let cor = viva ? CorG.carro : Cor.texto3
        for (r, op) in [(22.0 * k, 0.12), (14.0 * k, 0.25)] {
            ctx.fill(Path(ellipseIn: CGRect(x: centro.x - r, y: centro.y - r, width: 2 * r, height: 2 * r)), with: .color(cor.opacity(op)))
        }
        let r = 7.0 * k
        let ponto = Path(ellipseIn: CGRect(x: centro.x - r, y: centro.y - r, width: 2 * r, height: 2 * r))
        ctx.fill(ponto, with: .color(cor))
        ctx.stroke(ponto, with: .color(.white.opacity(0.9)), lineWidth: 1.5 * k)
    }

    /// TRECHO DOURADO (09/11, Flávio: «abordagem super premium [...] pisca em dourado, brilhante, aquele trecho por 7
    /// segundos»): ouro em camadas sobre o asfalto do trecho — halo largo e difuso, brilho próximo, corpo de ouro e filete
    /// claro no meio, e o trecho INTEIRO pisca junto (1,6 piscada por segundo).
    /// Entra em 0,35 s e se apaga no último 1,2 s da janela (pelo relógio do dado: desdeS/durS do cérebro).
    private func desenharOuro(_ ctx: GraphicsContext, _ tam: CGSize, _ pista: Pista, _ linha: [[Double]],
                              _ o: Blocos.Posicao.Ouro, _ agora: TimeInterval) {
        let giro = pista.giro
        let (esc, dx, dy) = Self.escala(pista, tam)
        let u = esc * Self.escalaDoGiro(giro)
        var trecho = Path()
        for (i, pt) in linha.enumerated() where pt.count >= 2 {
            let (gx, gy) = giro.aplicar(pt[0], pt[1])
            let q = CGPoint(x: gx * esc + dx, y: gy * esc + dy)
            if i == 0 { trecho.move(to: q) } else { trecho.addLine(to: q) }
        }
        let env = MapaGeral.envelopeOuro(desdeS: o.desdeS ?? 0, durS: o.durS ?? 7)
        guard env > 0 else { return }
        let pulso = 0.5 + 0.5 * sin(agora * 2 * .pi * 1.6)          // 0…1, a piscada
        // 09/11 ~14h3x (Flávio: «a linha do trecho toda não está piscando quando é recorde»): o TRECHO INTEIRO pisca junto,
        // do começo ao fim — uma camada só com a opacidade da piscada (quase apaga ↔ cheio), cor igual em toda a linha.
        // Antes só o halo pulsava, o corpo ficava aceso direto, o degradê escurecia uma ponta e um reflexo corria por um
        // pedaço — parecia que só parte do trecho piscava.
        func traco(_ w: CGFloat) -> StrokeStyle { StrokeStyle(lineWidth: w * u, lineCap: .round, lineJoin: .round) }
        ctx.drawLayer { tudo in
            tudo.opacity = env * (0.12 + 0.88 * pulso)              // a linha toda acende e apaga junto
            // 1) halo largo, difuso
            tudo.drawLayer { l in
                l.addFilter(.blur(radius: 11 * u))
                l.stroke(trecho, with: .color(Color(hex: 0xF7C548, 0.8)), style: traco(40))
            }
            // 2) brilho próximo
            tudo.drawLayer { l in
                l.addFilter(.blur(radius: 3.5 * u))
                l.stroke(trecho, with: .color(Color(hex: 0xFFD866, 0.9)), style: traco(24))
            }
            // 3) corpo de ouro sobre o asfalto, mesma cor do começo ao fim
            tudo.stroke(trecho, with: .color(Color(hex: 0xF5CE5A)), style: traco(14))
            // 4) filete claro no meio
            tudo.stroke(trecho, with: .color(Color(hex: 0xFFF4C2)), style: traco(3.2))
        }
    }

    /// força do dourado (0…1) pelo tempo desde que o trecho fechou: entra em 0,35 s, fica cheio, apaga no último 1,2 s
    static func envelopeOuro(desdeS: Double, durS: Double) -> Double {
        guard durS > 0, desdeS >= 0, desdeS <= durS else { return 0 }
        let entra = min(1, desdeS / 0.35), sai = min(1, (durS - desdeS) / 1.2)
        return max(0, min(entra, sai))
    }

    /// A PISTA, que só depende da pista e do tamanho da caixa (camada `PistaFixaGeral`, 22/11 item F): maquete premium,
    /// tracejado do meio e linha de chegada — o mesmo desenho, na mesma ordem, de antes da separação.
    static func desenharPistaFixa(_ ctx: GraphicsContext, _ tam: CGSize, _ pista: Pista) {
        guard pista.pontos.count > 1 else { return }
        let (u, p) = projecao(pista, tam)

        var tracado = Path()
        for (i, pt) in pista.pontos.enumerated() where pt.count >= 2 {
            if i == 0 { tracado.move(to: p(pt[0], pt[1])) } else { tracado.addLine(to: p(pt[0], pt[1])) }
        }
        tracado.closeSubpath()
        let caixa = tracado.boundingRect
        let cima = CGPoint(x: caixa.midX, y: caixa.minY), baixo = CGPoint(x: caixa.midX, y: caixa.maxY)
        // PISTA PREMIUM (08/11, painel p1fast-pista-acabamento-0145 item 1 = A; mockup ?proposta=premium): a pista vira uma
        // MAQUETE em relevo vista de cima, SEM inclinar — sombra no chão, parede lateral descendo até a placa, topo de
        // concreto, linha branca nas duas bordas, asfalto com grão e brilho acetinado (as zebras saíram do desenho em 08/11, a pedido dele).
        // Larguras em unidades do traçado (u), as mesmas do mockup; a luz vem de cima (sombra e parede descem na tela).
        desenharMaquete(ctx, tracado, pista, u, p, cima: cima, baixo: baixo)
        ctx.stroke(tracado, with: .color(.white.opacity(0.10)),
                   style: StrokeStyle(lineWidth: max(0.6, 0.4 * u), dash: [3 * u, 9 * u]))

        // linha de chegada: 2 riscos dourados (espaço do traçado)
        var largada = Path()
        for x in [407.0, 423.0] { largada.move(to: p(x, 695)); largada.addLine(to: p(x, 720)) }
        ctx.stroke(largada, with: .color(Cor.ouro), lineWidth: 1.5 * u)
    }

    /// O que muda a cada quadro, por cima da pista fixa: rastro, cruzes dos ápices e a freada desenhada.
    private func desenhar(_ ctx: GraphicsContext, _ tam: CGSize) {
        guard let pista, pista.pontos.count > 1 else { return }
        let (u, p) = Self.projecao(pista, tam)

        // rastro: trechos seguidos da mesma cor viram um traço só
        if let r = quadro?.rastro, r.count > 1 {
            var i = 1
            while i < r.count {
                let cor = corPonto(r[i])
                var trecho = Path()
                trecho.move(to: p(r[i - 1][0], r[i - 1][1]))
                while i < r.count, corPonto(r[i]) == cor {
                    trecho.addLine(to: p(r[i][0], r[i][1])); i += 1
                }
                ctx.stroke(trecho, with: .color(cor), style: StrokeStyle(lineWidth: 6 * u, lineCap: .round, lineJoin: .round))
            }
        }

        if let extra {
            // curvas do cadastro: só a cruz no ápice, a do trecho atual acesa. Sem anel de entrada, ponto de saída, losango
            // (troca) nem triângulo (traseira) — Flávio 07/11 ~15h55: «pode retirar os losangos, as bolas e os quadrados da
            // pista, deixar só o ápice»; a contagem de trocas/traseira segue na coluna, como na TV web.
            for c in extra.curvas {
                let aceso = c.i == extra.trechoAtual
                let op = aceso ? 1.0 : 0.55
                // uma cruz por ápice (07/11: a curva pode ter mais de um, marcados à mão no editor)
                for a in (c.apices?.isEmpty == false ? c.apices! : (c.apice.map { [$0] } ?? [])) {
                    let r = (aceso ? 5 : 4) * u, q = p(a.x, a.y)
                    var cruz = Path()
                    cruz.move(to: CGPoint(x: q.x - r, y: q.y - r)); cruz.addLine(to: CGPoint(x: q.x + r, y: q.y + r))
                    cruz.move(to: CGPoint(x: q.x - r, y: q.y + r)); cruz.addLine(to: CGPoint(x: q.x + r, y: q.y - r))
                    ctx.stroke(cruz, with: .color(.white.opacity(op)), lineWidth: 1.1 * u)
                }
            }
            // freada desenhada (07/11): faixa pela força + traço onde pisou e onde soltou — pronto do cérebro, como na TV web
            if let fr = extra.freadas {
                for l in fr.linhas + fr.tracos where l.count >= 7 {
                    var seg = Path()
                    seg.move(to: p(l[0], l[1])); seg.addLine(to: p(l[2], l[3]))
                    ctx.stroke(seg, with: .color(Color(hex: UInt32(l[5]), l[6])), style: StrokeStyle(lineWidth: l[4] * u, lineCap: .round))
                }
            }
        }
    }

    // MARK: maquete premium (as camadas do script «PROPOSTA PREMIUM» do mockup, na mesma ordem)

    private static func desenharMaquete(_ ctx: GraphicsContext, _ tracado: Path, _ pista: Pista, _ u: CGFloat,
                                        _ p: (Double, Double) -> CGPoint, cima: CGPoint, baixo: CGPoint) {
        func traco(_ w: CGFloat) -> StrokeStyle { StrokeStyle(lineWidth: w * u, lineCap: .round, lineJoin: .round) }
        func descido(_ dy: CGFloat) -> Path { tracado.applying(CGAffineTransform(translationX: 0, y: dy * u)) }
        // 1) sombra larga no chão (traço 44, 14 abaixo, borrão 9) e sombra de contato colada na base (30, 9 abaixo, 2,6)
        ctx.drawLayer { l in
            l.addFilter(.blur(radius: 9 * u))
            l.stroke(descido(14), with: .color(.black.opacity(0.65)), style: traco(44))
        }
        ctx.drawLayer { l in
            l.addFilter(.blur(radius: 2.6 * u))
            l.stroke(descido(9), with: .color(.black.opacity(0.85)), style: traco(30))
        }
        // 2) ESPESSURA: parede lateral — 10 fatias de traço 26 descendo 0,8 cada, do quase preto (na placa) ao cinza (no topo)
        for i in stride(from: 10, through: 1, by: -1) {
            let t = Double(i) / 10, c = (38 - 30 * t).rounded() / 255
            ctx.stroke(descido(CGFloat(i) * 0.8), with: .color(Color(red: c, green: c + 3 / 255, blue: c + 8 / 255)), style: traco(26))
        }
        // 3) topo da peça: concreto (26), linha branca das bordas (22,6) e o asfalto (20,6)
        ctx.stroke(tracado, with: .linearGradient(Gradient(colors: [Color(hex: 0x3A3F48), Color(hex: 0x23272E)]),
                                                  startPoint: cima, endPoint: baixo), style: traco(26))
        ctx.stroke(tracado, with: .color(Color(hex: 0xECEFF3, 0.88)), style: traco(22.6))
        ctx.stroke(tracado, with: .color(Color(hex: 0x2A2E35)), style: traco(20.6))
        // asfalto: grão fino (o feTurbulence do mockup = ruído cinza com 16% de opacidade, um grão por ~0,9 unidade) num
        // ladrilho FIXO feito uma vez só (não cintila nem pesa a cada quadro), recortado no asfalto; e a coroa acetinada
        // (luz rasante de cima à esquerda, sem reflexo de vidro)
        let asfalto = tracado.strokedPath(traco(20.6))
        if let grao = MapaGeral.ladrilhoGrao {
            ctx.fill(asfalto, with: .tiledImage(grao, scale: 0.9 * u))
        }
        ctx.drawLayer { l in
            l.clip(to: asfalto)
            l.addFilter(.blur(radius: 3.4 * u))
            l.stroke(tracado.applying(CGAffineTransform(translationX: -0.8 * u, y: -0.8 * u)),
                     with: .color(Color(hex: 0xDDE3EC, 0.10)), style: traco(9))
        }
    }

    /// ladrilho 96×96 de ruído cinza (semente fixa), alfa 0,16 — o grão do asfalto premium
    static let ladrilhoGrao: Image? = {
        let lado = 96
        var px = [UInt8](repeating: 0, count: lado * lado * 4)
        var semente: UInt64 = 7
        for i in 0..<(lado * lado) {
            semente = semente &* 6364136223846793005 &+ 1442695040888963407
            let g = Double(semente >> 56) / 255
            let a = 0.16
            px[i * 4] = UInt8(g * a * 255); px[i * 4 + 1] = UInt8(g * a * 255); px[i * 4 + 2] = UInt8(g * a * 255)
            px[i * 4 + 3] = UInt8(a * 255)   // pré-multiplicado
        }
        guard let prov = CGDataProvider(data: Data(px) as CFData),
              let cg = CGImage(width: lado, height: lado, bitsPerComponent: 8, bitsPerPixel: 32, bytesPerRow: lado * 4,
                               space: CGColorSpaceCreateDeviceRGB(),
                               bitmapInfo: CGBitmapInfo(rawValue: CGImageAlphaInfo.premultipliedLast.rawValue),
                               provider: prov, decode: nil, shouldInterpolate: false, intent: .defaultIntent)
        else { return nil }
        return Image(decorative: cg, scale: 1)
    }()

}

/// 22/11 item F (painel p1fast-desempenho-appletv-1241): a pista premium da Visão geral numa camada só dela. Comparável
/// (`.equatable()` no MapaGeral): enquanto a pista for a mesma, o SwiftUI não refaz o desenho — os 3 borrões da maquete
/// deixam de rodar a cada quadro do dado (10 por segundo). Muda a pista ou o tamanho da caixa → redesenha, como antes.
struct PistaFixaGeral: View, Equatable {
    let pista: Pista
    var body: some View {
        Canvas { ctx, tam in MapaGeral.desenharPistaFixa(ctx, tam, pista) }
    }
}

/// Fibra de carbono do cartão do mapa premium: fundo #14171D → #0A0C10, trama a ±45° de 3 em 3 (fio claro 2,8% e fio
/// escuro 38%, como os repeating-linear-gradient do mockup) e um clarão de luz de estúdio no alto (5,5%).
struct PlacaCarbono: View {
    let k: CGFloat
    var body: some View {
        Canvas { ctx, tam in
            ctx.fill(Path(CGRect(origin: .zero, size: tam)),
                     with: .linearGradient(Gradient(colors: [Color(hex: 0x14171D), Color(hex: 0x0A0C10)]),
                                           startPoint: .zero, endPoint: CGPoint(x: 0, y: tam.height)))
            let passo = 3 * max(1, k), d = tam.width + tam.height
            var claro = Path(), escuro = Path()
            var t: CGFloat = -tam.height
            while t < d {
                claro.move(to: CGPoint(x: t, y: tam.height)); claro.addLine(to: CGPoint(x: t + tam.height, y: 0))
                escuro.move(to: CGPoint(x: t, y: 0)); escuro.addLine(to: CGPoint(x: t + tam.height, y: tam.height))
                t += passo
            }
            ctx.stroke(escuro, with: .color(.black.opacity(0.38)), lineWidth: passo / 2)
            ctx.stroke(claro, with: .color(.white.opacity(0.028)), lineWidth: passo / 2)
            ctx.fill(Path(CGRect(origin: .zero, size: tam)),
                     with: .radialGradient(Gradient(colors: [.white.opacity(0.055), .clear]),
                                           center: CGPoint(x: tam.width / 2, y: tam.height * 0.3),
                                           startRadius: 0, endRadius: tam.width * 0.6))
        }
    }
}

// MARK: - posição na pista (faixa perpendicular)

struct PosicaoNaPista: View {
    let k: CGFloat
    let p: Blocos.Posicao?
    let parado: Bool
    /// velocidade real do carro: é ela que faz o piso correr; sem dado ou com o dado parado, o piso para
    let kmh: Double?
    /// 09/11 (Flávio: a pista da faixa curva para o lado da curva, suave/média/fechada, em sincronia com o mapa):
    /// o traçado do mapa e o ponto do carro no mapa
    var tracado: [[Double]]? = nil
    var carroXY: Quadro.Carro? = nil
    @State private var pisca = false
    @State private var esteira = EsteiraDoPiso()
    @State private var leitorCurva = LeitorDaCurva()
    /// 08/11: o carro e o fantasma andam por quadro, cada um com o seu (ver SeguidorSuave)
    @State private var seguidorCarro = SeguidorSuave()
    @State private var seguidorFantasma = SeguidorSuave()

    var body: some View {
        VStack(spacing: 0) {
            HStack(spacing: 0) {
            Color.clear.frame(width: PisoCorrendo.margem * k)
            GeometryReader { g in
                let largura = g.size.width
                ZStack(alignment: .leading) {
                    Color.clear   // o asfalto agora é desenhado pelo PisoCorrendo, no fundo da faixa inteira
                    if let c = p?.carro {
                        if let gh = p?.ghost {
                            TimelineView(.animation(minimumInterval: nil, paused: seguidorFantasma.assentou(em: gh.frac))) { t in
                            Circle().fill(CorG.creme).frame(width: 6 * k, height: 6 * k)
                                .overlay(Circle().stroke(Color(hex: 0x02030A, 0.85), lineWidth: k))
                                .opacity(gh.alem == true ? 0.55 : 1)
                                // mesma profundidade do carro (é o mesmo ponto da pista, na volta de referência): mesma régua
                                // de x que ele e no chão, na altura das rodas.
                                .position(x: x(seguidorFantasma.andar(ate: t.date, alvo: gh.frac), largura), y: 24 * k)
                            }
                        }
                        // 08/11 (Flávio): o CARRO DE TRASEIRA (foto do Bubi recortada, _design-reference/carro-traseira) no
                        // lugar da bolinha, com o dobro da largura dela (18 → 36·k). Sem a foto no pacote, volta a bolinha de antes.
                        // 09/11 (Flávio: «ao invés do carro acender, porque está feio, aparece um troféu dourado [...] no lado
                        // esquerdo»): o recorde do trecho saiu do carro e virou o TrofeuDourado no canto esquerdo da faixa; o
                        // anel verde ficou só na bolinha de reserva (sem a foto).
                        let verdeAceso = p?.verde != nil && pisca
                        TimelineView(.animation(minimumInterval: nil, paused: seguidorCarro.assentou(em: c.frac))) { t in
                        Group {
                            if let foto = CarroTraseira.foto {
                                // 08/11 (Flávio): as luzes são enfeite DA foto (overlay, não mexe no tamanho) e o .geometryGroup() abaixo
                                // faz o conjunto andar como uma peça só. A luz no asfalto, sob as rodas, saiu por ordem dele.
                                    // altura explícita: sem ela o .position propõe só os 18·k da faixa e o carro encolhia
                                    // para ~1,3× a bolinha (foto do simulador 08/11 13:53); assim fica o dobro de verdade
                                    // (36·k × 27,15·k), passando 3,6·k acima da faixa (o vão até o vídeo é 3,5) e com as rodas
                                    // na linha da legenda.
                                    Image(uiImage: foto).resizable().interpolation(.high)
                                        .frame(width: CarroTraseira.largura * k, height: CarroTraseira.altura * k)
                                        .shadow(color: .black.opacity(0.6), radius: 3 * k)
                                        // a sombra de contato assenta as rodas no asfalto (não sinaliza nada: é sempre igual)
                                        .background(Ellipse().fill(.black.opacity(0.55))
                                            .frame(width: CarroTraseira.largura * 1.08 * k, height: 4.9 * k).blur(radius: 1.6 * k)
                                            .offset(y: (CarroTraseira.altura / 2 - 0.6) * k))
                                        .overlay(LuzDoCarro(k: k, fase: faseAgora, forca: forcaAgora, chamaViva: pisca).camadaDoCarro)
                            } else {
                                ZStack {
                                    Circle().stroke(CorG.verde, lineWidth: 2.5 * k).frame(width: 28 * k, height: 28 * k)
                                        .opacity(verdeAceso ? 1 : 0)
                                    Circle().fill(CorG.fase(p?.fase) ?? CorG.creme).frame(width: 18 * k, height: 18 * k)
                                        .overlay(Circle().stroke(.white.opacity(0.85), lineWidth: k))
                                        .shadow(color: .black.opacity(0.6), radius: 3 * k)
                                }
                            }
                        }
                        // 09/11 (Flávio: «não precisa fazer ele ficar transparente, pode deixar ele normal»): o carro fora do
                        // asfalto (c.alem) continua inteiro; ele só encosta na zebra, pela posição.
                        .geometryGroup()
                        .position(x: x(seguidorCarro.andar(ate: t.date, alvo: c.frac), largura),
                                  y: (CarroTraseira.foto == nil ? 9 : PisoCorrendo.linhaDasRodas - CarroTraseira.altura / 2) * k)
                        }
                    } else {
                        Text(p == nil ? "aguardando o carro na pista" : (p?.motivo ?? "sem posição"))
                            .font(fg(7, k, mono: true)).tracking(7 * 0.1 * k).foregroundColor(Cor.texto1.opacity(0.5))
                            .frame(maxWidth: .infinity)
                    }
                }
            }
            Color.clear.frame(width: PisoCorrendo.margem * k)
            }
            .frame(height: 18 * k)
            // 09/11 (Flávio): recorde do trecho = troféu dourado girando no canto esquerdo da faixa, pelo tempo do verde do
            // cérebro (VERDE_S, 4 s depois de fechar o trecho melhor que a melhor passagem).
            .overlay(alignment: .topLeading) {
                if trofeuAceso {
                    TrofeuDourado(k: k)
                        .frame(width: TrofeuDourado.lado * k, height: TrofeuDourado.lado * k)
                        .offset(x: TrofeuDourado.recuoX * k, y: TrofeuDourado.recuoY * k)
                        .transition(.scale(scale: 0.3).combined(with: .opacity))
                }
            }
            .animation(.spring(response: 0.45, dampingFraction: 0.6), value: trofeuAceso)
            // a pista desce até a linha de baixo do bloco: é ela que fica sob as rodas do carro
            .background(alignment: .top) {
                PisoCorrendo(k: k, alvo: parado ? 0 : max(0, kmh ?? 0), esteira: esteira,
                             curvaAlvo: parado ? 0 : leitorCurva.alvo(pontos: tracado, x: carroXY?.x, y: carroXY?.y),
                             leitorCurva: leitorCurva)
                    .frame(height: PisoCorrendo.altura * k)
            }
            .opacity(parado ? 0.45 : 1)
            .zIndex(1)   // o carro (o dobro da bolinha) desce sobre a linha da legenda: desenha por cima de «esquerda/direita»
            HStack {
                // com o troféu no canto, a palavra «esquerda» sai de baixo dele
                Text("esquerda").opacity(trofeuAceso ? 0 : 1); Spacer(); Text("direita")
            }
            .font(fg(6.5, k, mono: true)).tracking(6.5 * 0.08 * k).foregroundColor(Cor.texto1.opacity(0.5)).frame(height: 9 * k)
            // a legenda mora nos dois cantos de cima, que a perspectiva deixou vazios; a linha dela continua reservando a altura
            .offset(y: -18 * k)
        }
        .lineLimit(1)
        .onReceive(Timer.publish(every: 0.25, on: .main, in: .common).autoconnect()) { _ in pisca.toggle() }
    }

    /// −1 borda esquerda … +1 borda direita → x na pílula
    /// (na perspectiva, a régua é a largura da pista na altura das rodas: frac ±1 = o carro na borda do asfalto).
    /// 08/11 (Flávio: «deixe o tamanho da pista proporcional ao tamanho do carro»): a meia pista sai em metros reais, na mesma
    /// régua do carro desenhado (PisoCorrendo.meiaPistaNasRodas), e não mais da largura da faixa.
    /// 09/11: o centro do carro anda só até meia pista menos meio carro (meiaCaminhoDoCarro) — frac ±1 = roda na borda.
    private func x(_ frac: Double, _ largura: CGFloat) -> CGFloat { largura / 2 + CGFloat(frac) * PisoCorrendo.meiaCaminhoDoCarro * k }

    /// recorde do trecho agora (o verde do cérebro); com o dado parado, nada aceso
    private var trofeuAceso: Bool { !parado && p?.verde != nil && p?.carro != nil }

    /// A fase do cérebro; com o dado parado, nada aceso (não mostra freada velha).
    private var faseAgora: String? { parado ? nil : p?.fase }
    /// 0…1: quanto a luz abre. Freio cheio em 0,9 G e aceleração cheia em 0,35 G (o Celta acelera bem menos do que freia).
    private var forcaAgora: CGFloat {
        guard let gl = p?.gl else { return 0.35 }
        switch faseAgora {
        case "freio": return CGFloat(min(1, abs(gl) / 0.9))
        case "acel": return CGFloat(min(1, gl / 0.35))
        default: return 0.25
        }
    }
}

/// 09/11 (Flávio: «um troféu premium, bonito, girando, dourado» no lado esquerdo da faixa quando ele bate o recorde do trecho):
/// o troféu gira em torno do próprio eixo (1 volta a cada 2,4 s) com o ouro escurecendo de lado e brilhando de frente, como metal.
struct TrofeuDourado: View {
    let k: CGFloat
    /// lado do quadrado do troféu e onde ele fica no canto esquerdo da faixa (em pontos de k)
    static let lado: CGFloat = 24
    static let recuoX: CGFloat = 3
    static let recuoY: CGFloat = -3
    /// segundos por volta completa
    static let voltaS: Double = 2.4

    private static let ouro = LinearGradient(colors: [Color(hex: 0xFFF4C2), Color(hex: 0xF5CE5A), Color(hex: 0xD4A12A),
                                                      Color(hex: 0x9C6A12)],
                                             startPoint: .top, endPoint: .bottom)

    var body: some View {
        TimelineView(.animation) { t in
            let a = t.date.timeIntervalSinceReferenceDate.truncatingRemainder(dividingBy: Self.voltaS) / Self.voltaS * 360
            let frente = CGFloat(abs(cos(a * .pi / 180)))   // 1 de frente, 0 de lado
            ZStack {
                // halo dourado atrás (não gira: é a luz em volta)
                Circle()
                    .fill(RadialGradient(colors: [Color(hex: 0xF5CE5A).opacity(0.55), Color(hex: 0xF5CE5A).opacity(0)],
                                         center: .center, startRadius: 0, endRadius: Self.lado * 0.62 * k))
                    .frame(width: Self.lado * 1.25 * k, height: Self.lado * 1.25 * k)
                Image(systemName: "trophy.fill")
                    .resizable().aspectRatio(contentMode: .fit)
                    .frame(width: Self.lado * 0.78 * k, height: Self.lado * 0.78 * k)
                    .foregroundStyle(Self.ouro)
                    .brightness(Double(-0.18 + 0.26 * frente))
                    .shadow(color: Color(hex: 0x6B4300).opacity(0.9), radius: 0.8 * k, y: 0.6 * k)
                    .shadow(color: Color(hex: 0xF5CE5A).opacity(0.6), radius: 3 * k)
                    .rotation3DEffect(.degrees(a), axis: (x: 0, y: 1, z: 0), perspective: 0.45)
            }
        }
        .allowsHitTesting(false)
    }
}

/// 08/11 (Flávio, «ultra premium»): acelerando × freando no próprio carro, sem texto nem ícone: o que acende em cima da foto
/// (lanternas ao frear, chama nos escapes ao acelerar). As posições são as da foto carro-traseira.png (480×370, arte do Flávio
/// de 08/11, medidas por _design-reference/carro-traseira/gerar-carro-magenta.py).
struct LuzDoCarro {
    let k: CGFloat
    let fase: String?
    let forca: CGFloat
    var chamaViva = false

    private var freando: CGFloat { fase == "freio" ? max(0.35, forca) : 0 }
    private var acelerando: CGFloat { fase == "acel" ? max(0.35, forca) : 0 }
    private func ponto(_ px: CGFloat, _ py: CGFloat) -> CGSize {
        let e = CarroTraseira.altura / 370 * k
        return CGSize(width: (px - 240) * e, height: (py - 185) * e)
    }

    /// lanternas vermelhas (ao frear) e chama azul nos 4 escapes (ao acelerar)
    var camadaDoCarro: some View {
        ZStack {
            // 08/11 (Flávio): ao frear entra a arte acesa dele (carro-traseira-freio.png, a mesma imagem com só as 4 luzes
            // mudadas: as duas lanternas e os dois círculos atrás do vidro). Como cada círculo
            // tem uns 3 px na TV, o halo em volta é o que faz ele ser visto de longe.
            if let acesa = CarroTraseira.freio {
                Image(uiImage: acesa).resizable().interpolation(.high)
                    .frame(width: CarroTraseira.largura * k, height: CarroTraseira.altura * k)
                    .opacity(freando > 0 ? 1 : 0)
            }
            ForEach(Array([(CGFloat(57.4), CGFloat(169.4), 13 * CarroTraseira.aumento), (421.0, 169.8, 13 * CarroTraseira.aumento), (135.6, 36.8, 9 * CarroTraseira.aumento), (341.8, 36.8, 9 * CarroTraseira.aumento)].enumerated()), id: \.offset) { _, c in
                Circle()
                    .fill(RadialGradient(colors: [Color(hex: 0xFF2A1F).opacity(0.85), Color(hex: 0xFF2A1F).opacity(0)],
                                         center: .center, startRadius: 0, endRadius: c.2 / 2 * k))
                    .frame(width: c.2 * k, height: c.2 * k)
                    .offset(ponto(c.0, c.1))
                    .opacity(freando > 0 ? 0.55 + 0.45 * freando : 0)
            }
            ForEach(Array([(CGFloat(45.7), CGFloat(279.8)), (45.7, 307.1), (434.5, 279.9), (435.1, 307.0)].enumerated()), id: \.offset) { _, c in
                Circle()
                    .fill(RadialGradient(colors: [.white, Color(hex: 0x3FA9FF), Color(hex: 0x1560FF).opacity(0)],
                                         center: .center, startRadius: 0, endRadius: 3.4 * CarroTraseira.aumento * k))
                    .frame(width: 6.8 * CarroTraseira.aumento * k, height: 6.8 * CarroTraseira.aumento * k)
                    .shadow(color: Color(hex: 0x3FA9FF), radius: 4 * CarroTraseira.aumento * k)
                    .scaleEffect(chamaViva ? 1 : 0.82)
                    .offset(ponto(c.0, c.1))
                    .opacity(acelerando)
            }
        }
        .allowsHitTesting(false)
        .animation(.easeOut(duration: 0.12), value: freando)
        .animation(.easeOut(duration: 0.12), value: acelerando)
    }
}

/// Foto do carro de traseira da faixa de posição (08/11, Flávio): Sources/carro-traseira.png, gerada das artes dele por
/// _design-reference/carro-traseira/gerar-carro-magenta.py. Carregada uma vez, como a foto do Bubi da TelaInicio.
enum CarroTraseira {
    static let foto: UIImage? = Bundle.main.path(forResource: "carro-traseira", ofType: "png").flatMap { UIImage(contentsOfFile: $0) }
    /// a mesma imagem com as 4 luzes de freio acesas (arte acesa do Flávio)
    static let freio: UIImage? = Bundle.main.path(forResource: "carro-traseira-freio", ofType: "png").flatMap { UIImage(contentsOfFile: $0) }
    /// 08/11 (Flávio: «aumente o carro em 35%»): 27,15 × 1,35. A largura sai da proporção 480×370.
    static let aumento: CGFloat = 1.35
    static let altura: CGFloat = 27.15 * aumento
    static let largura: CGFloat = altura * 480 / 370
    /// largura REAL do Celta 1.4 (1.608 mm, ficha técnica do Celta 1.4 2005/2006, fichacompleta.com.br). A foto ocupa a largura
    /// toda na altura do para-choque (478 de 480 px, medido no PNG em 08/11): `largura` acima = estes 1,608 m.
    static let larguraM: CGFloat = 1.608
}

/// Quanto o piso já andou, EM METROS (08/11, Flávio: «faça o movimento ser na velocidade do real, alinhado com os dados de gps»).
/// Soma a velocidade ao longo do tempo (se usasse velocidade × relógio, o piso daria um salto a cada mudança de velocidade).
/// Numa sessão, o piso anda os mesmos metros que o GPS mediu: na gravação de 31/10, a soma do km/h publicado e a distância
/// pelas posições diferem 0,1% a 0,25%, e o km/h anda junto com a posição (atraso de 0 a 0,2 s). O km/h chega em degraus
/// (lote de 5 pontos a cada 0,2 s) e é seguido pelo MESMO SeguidorSuave do carro: chão e carro andam no mesmo compasso.
/// Catraca: tests/node-smoke-tv-piso-real.mjs (compila esta classe e roda as 3 sessões de 31/10).
final class EsteiraDoPiso {
    private var ultima: Date?
    private let seguidor = SeguidorSuave()
    /// a velocidade com que o chão está passando agora (a do GPS, seguida sem degrau)
    private(set) var kmh: Double = 0
    /// metros de pista que já passaram sob as rodas
    private(set) var metros: Double = 0
    /// mais tempo do que isso entre dois quadros (app parado, faixa fora de vista) não vira distância: não há como saber
    private static let quadroMaxS = 0.1
    /// abaixo disto o carro está parado para o piso: KM_KMH_MIN do cérebro (web/command-box/cerebro/cerebro-gps-tv.js), a mesma
    /// regra com que ele conta os km da sessão. Parado, o GPS ainda marca até 1,34 km/h de ruído (medido nas 3 sessões de 31/10);
    /// sem este corte o chão rastejava e a tela redesenhava 60 vezes por segundo com o carro parado no box.
    static let paradoKmh = 3.0

    var parada: Bool { kmh == 0 }

    func andar(ate agora: Date, alvo: Double) -> Double {
        defer { ultima = agora }
        let alvoReal = alvo < Self.paradoKmh ? 0 : alvo
        let v = max(0, seguidor.andar(ate: agora, alvo: alvoReal))
        if let u = ultima {
            let dt = min(max(agora.timeIntervalSince(u), 0), Self.quadroMaxS)
            metros += (kmh + v) / 2 / 3.6 * dt   // velocidade média do quadro × tempo do quadro
        }
        kmh = alvoReal <= 0 && v < 0.5 ? 0 : v
        return metros
    }
}

/// Fundo da faixa de posição (08/11, Flávio: «a barra em 3D, para dar a sensação de que o carro está andando na pista»): a pista
/// em perspectiva, com as bordas fechando para o horizonte. Zebras, asfalto e grama vêm de longe e crescem ao chegar perto.
/// Carro parado ou dado parado = piso parado (e o relógio da tela para junto).
///
/// 08/11 (Flávio: «deixe o tamanho da pista proporcional ao tamanho do carro» e «o movimento na velocidade do real, alinhado
/// com os dados de gps»): tudo aqui é em METROS, na régua do carro desenhado. O carro (CarroTraseira.largura) vale a largura
/// real do Celta (1,608 m); o asfalto tem a largura real da pista (12 m, a mesma do cérebro) → 7,5 carros de largura. Fora do
/// asfalto ficam a zebra e a grama. O chão anda os metros que o GPS mediu: cada metro de pista passa sob as rodas no tempo em
/// que o carro anda um metro.
/// Geometria: câmera atrás do carro olhando a pista; `s` é a escala de cada linha (1 na base, `escalaNoTopo` em cima) e um
/// ponto da pista a z metros à frente da linha de baixo fica na escala cameraM / (cameraM + z).
struct PisoCorrendo: View {
    /// espaço que a faixa reserva dos dois lados para o carro e o fantasma (não é mais a zebra: a zebra agora mora em metros)
    static let margem: CGFloat = 12
    /// largura da pista na linha de cima da faixa, em fração da largura da base
    static let escalaNoTopo: CGFloat = 0.70
    /// altura da pista: a faixa (18) mais a linha de baixo (9), para as rodas do carro ficarem sobre o asfalto
    static let altura: CGFloat = 27
    /// onde os pneus tocam o chão, medido do topo da faixa
    static let linhaDasRodas: CGFloat = 26.5
    /// escala da pista na altura das rodas
    static let escalaNasRodas: CGFloat = escalaNoTopo + (1 - escalaNoTopo) * linhaDasRodas / altura
    /// A RÉGUA: pontos (× k) por metro na altura das rodas = o carro desenhado ÷ a largura real do Celta.
    static let pontosPorMetroNasRodas: CGFloat = CarroTraseira.largura / CarroTraseira.larguraM
    /// a mesma régua na linha de baixo da faixa (a base é um pouco mais perto da câmera que as rodas)
    static let pontosPorMetroNaBase: CGFloat = pontosPorMetroNasRodas / escalaNasRodas
    /// largura REAL do asfalto = PISTA_LARGURA_M do cérebro (web/command-box/cerebro/cerebro-tv-blocos-gps.js), a mesma que
    /// mede a posição do carro (frac ±1 = 6 m do centro). A catraca reprova se as duas deixarem de bater.
    static let larguraPistaM: CGFloat = 12
    /// meia largura do asfalto na altura das rodas, em k: é a régua lateral do carro e do fantasma (PosicaoNaPista.x)
    static let meiaPistaNasRodas: CGFloat = larguraPistaM / 2 * pontosPorMetroNasRodas
    /// 09/11 (Flávio: «o carro nunca saiu da pista»): até onde o CENTRO do carro vai de lado = meia pista menos meio carro.
    /// frac ±1 (POSICAO_LIMITE_M do cérebro, o máximo medido nas voltas limpas) = roda de fora na borda do asfalto, nunca na zebra.
    static let meiaCaminhoDoCarro: CGFloat = (larguraPistaM - CarroTraseira.larguraM) / 2 * pontosPorMetroNasRodas
    /// zebra: 1 m de largura e blocos de 1,2 m. DESENHO: o projeto não tem a medida real da zebra de Brasília.
    static let zebraM: CGFloat = 1.0
    static let blocoZebraM: Double = 1.2
    /// distância da câmera até a linha de baixo da faixa. Só decide o achatamento do chão (quanto 1 m de pista ocupa na altura
    /// da faixa); com 17 m o chão mantém o desenho de antes. A velocidade NÃO depende dela: o chão passa sob as rodas os
    /// metros que o carro andou, seja qual for a câmera.
    static let cameraM: Double = 17
    /// 09/11 (Flávio: «cria um efeito gradual [...] curva suave, média ou fechada para a esquerda e para a direita»): quanto a
    /// pista se desloca para o lado no alto da faixa numa curva FECHADA (1,0); média = 0,6 e suave = 0,3 disso (CurvaDaPista.nivel).
    /// O desvio cresce com o quadrado da distância (curva de verdade, não pista torta): sob as rodas é zero, o carro não salta.
    static let curvaNoTopoM: CGFloat = 4
    let k: CGFloat
    let alvo: Double
    let esteira: EsteiraDoPiso
    /// −1 … +1: para onde a pista curva agora (+ direita), lido do traçado do mapa no ponto do carro (CurvaDaPista)
    var curvaAlvo: Double = 0
    var leitorCurva: LeitorDaCurva? = nil

    /// grãos do asfalto (x e y de 0 a 1, claro ou escuro), sempre os mesmos: sorteio próprio com semente fixa
    private static let graos: [(x: CGFloat, y: CGFloat, claro: Bool)] = {
        var r: UInt32 = 20261108
        func prox() -> CGFloat { r = r &* 1664525 &+ 1013904223; return CGFloat(r >> 8) / CGFloat(1 << 24) }
        return (0..<360).map { _ in (prox(), prox(), prox() > 0.5) }
    }()
    /// marcas de pneu no sentido da pista
    private static let marcas: [(x: CGFloat, y: CGFloat, l: CGFloat)] = [
        (0.07, 0.10, 9), (0.16, 0.62, 13), (0.29, 0.34, 7), (0.38, 0.85, 11), (0.47, 0.18, 8),
        (0.58, 0.55, 12), (0.66, 0.05, 9), (0.77, 0.74, 14), (0.86, 0.30, 8), (0.94, 0.90, 10),
    ]

    var body: some View {
        TimelineView(.animation(minimumInterval: nil, paused: alvo < EsteiraDoPiso.paradoKmh && esteira.parada)) { t in
            let andou = esteira.andar(ate: t.date, alvo: alvo)
            let kmh = esteira.kmh
            let curva = leitorCurva?.andar(ate: t.date, alvo: curvaAlvo) ?? curvaAlvo
            Canvas { ctx, tam in
                desenhar(&ctx, tam, andou, kmh, curva)
            }
            // a pista se perde na distância, em vez de terminar numa linha reta
            .mask(LinearGradient(stops: [.init(color: .clear, location: 0), .init(color: .black, location: 0.24)],
                                 startPoint: .top, endPoint: .bottom))
        }
        .allowsHitTesting(false)
    }

    /// `andou` = metros que já passaram sob as rodas; `kmh` = a velocidade com que estão passando agora
    private func desenhar(_ ctx: inout GraphicsContext, _ tam: CGSize, _ andou: Double, _ kmh: Double, _ curva: Double = 0) {
        let topo = Self.escalaNoTopo
        let meio = tam.width / 2
        let L = Self.pontosPorMetroNaBase * k            // pontos de tela por metro, na linha de baixo
        let cam = Self.cameraM
        let alcance = cam * (1 / Double(topo) - 1)      // metros de pista à frente da linha de baixo que cabem na faixa
        let meiaM = Self.larguraPistaM / 2, foraM = meiaM + Self.zebraM
        // a grama vai até a borda da tela mesmo com a pista desviada para o lado
        let bordaM = meio / (L * topo) + 1 + Self.curvaNoTopoM   // metros do centro que ainda aparecem no alto da faixa
        func escala(_ z: Double) -> CGFloat { CGFloat(cam / (cam + min(max(z, 0), alcance))) }
        func linha(_ s: CGFloat) -> CGFloat { tam.height * (s - topo) / (1 - topo) }
        func resto(_ v: Double, _ m: Double) -> Double { let r = v.truncatingRemainder(dividingBy: m); return r < 0 ? r + m : r }
        /// 09/11: metros que a pista anda para o lado a z metros à frente (+ direita). Zero sob as rodas, cheio no alto da faixa.
        func desvio(_ z: Double) -> CGFloat {
            let f = CGFloat(min(max(z, 0), alcance) / alcance)
            return CGFloat(curva) * Self.curvaNoTopoM * f * f
        }
        /// um ponto do chão a z metros à frente e xm metros do centro da pista (já com o desvio da curva)
        func ponto(_ z: Double, _ xm: CGFloat) -> CGPoint {
            let s = escala(z)
            return CGPoint(x: meio + (xm + desvio(z)) * L * s, y: linha(s))
        }
        /// trecho de chão entre z1 e z2 metros à frente e entre xa e xb metros do centro da pista. Em curva, as bordas são
        /// fatiadas a cada 0,4 m para dobrarem junto com a pista (reta = os 4 cantos de antes).
        func chao(_ z1: Double, _ z2: Double, _ xa: CGFloat, _ xb: CGFloat) -> Path {
            let a = min(max(z1, 0), alcance), b = min(max(z2, 0), alcance)
            let partes = abs(curva) < 0.001 ? 1 : max(1, Int(((b - a) / 0.4).rounded(.up)))
            var q = Path()
            q.move(to: ponto(z1, xa))
            for i in 0...partes { q.addLine(to: ponto(a + (b - a) * Double(i) / Double(partes), xb)) }
            q.addLine(to: ponto(z2, xb))
            for i in stride(from: partes, through: 0, by: -1) { q.addLine(to: ponto(a + (b - a) * Double(i) / Double(partes), xa)) }
            q.closeSubpath()
            return q
        }
        // grama além da zebra, com as faixas de corte (3 m cada) vindo junto com o chão
        let faixaGramaM = 3.0
        for lado in [CGFloat(-1), 1] {
            ctx.fill(chao(0, alcance, lado * foraM, lado * bordaM),
                     with: .linearGradient(Gradient(colors: [Color(hex: 0x14241A), Color(hex: 0x1B3022), Color(hex: 0x21392A)]),
                                           startPoint: .zero, endPoint: CGPoint(x: 0, y: tam.height)))
            var corte = Path()
            var z = -resto(andou, 2 * faixaGramaM)
            while z < alcance {
                corte.addPath(chao(z, z + faixaGramaM, lado * foraM, lado * bordaM))
                z += 2 * faixaGramaM
            }
            ctx.fill(corte, with: .color(.black.opacity(0.16)))
        }
        // zebras: faixa branca inteira e os blocos vermelhos por cima (sem emenda aparecendo entre os blocos)
        let parZebra = 2 * Self.blocoZebraM
        for lado in [CGFloat(-1), 1] {
            ctx.fill(chao(0, alcance, lado * meiaM, lado * foraM), with: .color(Color(hex: 0xF4F4F2)))
            var vermelhos = Path()
            var z = -resto(andou, parZebra)
            while z < alcance {
                vermelhos.addPath(chao(z, z + Self.blocoZebraM, lado * meiaM, lado * foraM))
                z += parZebra
            }
            ctx.fill(vermelhos, with: .color(Color(hex: 0xD7262E)))
        }
        // asfalto
        let pista = chao(0, alcance, -meiaM, meiaM)
        ctx.fill(pista, with: .linearGradient(Gradient(colors: [Color(hex: 0x5C616D), Color(hex: 0x42464E), Color(hex: 0x30353C)]),
                                              startPoint: .zero, endPoint: CGPoint(x: 0, y: tam.height)))
        var c = ctx
        c.clip(to: pista)
        // faixas alternadas de asfalto, no compasso das zebras: é o que mais dá a sensação de chão vindo na direção do carro
        var faixas = Path()
        var zf = -resto(andou, parZebra)
        while zf < alcance {
            faixas.addPath(chao(zf, zf + Self.blocoZebraM, -meiaM, meiaM))
            zf += parZebra
        }
        c.fill(faixas, with: .color(.black.opacity(0.13)))
        // grãos: de longe são pontos; perto crescem e esticam com o que o chão anda em um quadro (1/60 s), o borrão de movimento
        let voltaGraoM = 12.75
        let quadroM = kmh / 3.6 / 60
        let alturaPorM = tam.height / (1 - topo) / CGFloat(cam)   // pontos de altura por metro de pista, na linha de baixo
        var claros = Path(), escuros = Path()
        for g in Self.graos {
            let z = resto(Double(g.y) * voltaGraoM - andou, voltaGraoM)
            guard z < alcance else { continue }
            let s = escala(z)
            let q = CGRect(x: meio + ((g.x * 2 - 1) * meiaM + desvio(z)) * L * s, y: linha(s),
                           width: max(0.6, 0.6 * k * s), height: (0.55 * k + alturaPorM * CGFloat(quadroM)) * s * s)
            if g.claro { claros.addRect(q) } else { escuros.addRect(q) }
        }
        c.fill(claros, with: .color(.white.opacity(0.13)))
        c.fill(escuros, with: .color(.black.opacity(0.22)))
        // marcas de pneu no sentido da pista: seguem as bordas, fechando para o horizonte
        let voltaMarcaM = 15.0
        var marcas = Path()
        for m in Self.marcas {
            let comp = Double(m.l) * 0.2
            let z = -comp + resto(Double(m.y) * voltaMarcaM - andou, voltaMarcaM)
            let xc = (m.x * 2 - 1) * meiaM, l = max(0.4, 0.45 * k) / L
            marcas.addPath(chao(z, z + comp, xc - l, xc + l))
        }
        c.fill(marcas, with: .color(.black.opacity(0.14)))
        // emendas do asfalto, atravessadas
        var emendas = Path()
        let passoM = 3.6
        var ze = resto(-andou, passoM)
        while ze < alcance {
            let s = escala(ze)
            emendas.addRect(CGRect(x: meio + (desvio(ze) - meiaM) * L * s, y: linha(s), width: 2 * meiaM * L * s, height: max(0.6, 0.9 * k * s * s)))
            ze += passoM
        }
        c.fill(emendas, with: .color(.white.opacity(0.14)))
        ctx.stroke(pista, with: .color(CorG.creme.opacity(0.10)), lineWidth: max(0.5, k))
    }
}

// MARK: - quadro das curvas

/// Colunas do quadro (QC do mockup): chave, rótulo, unidade, casas, bom (+1 maior é melhor, −1 menor é melhor, 0 só mostra)
private let QC: [(k: String, rot: String, un: String, c: Int, bom: Int)] = [
    ("entrada", "ENTRADA", "", 0, 1), ("freadaM", "FREADA", "", 0, 0), ("vmin", "VMin", "", 0, 1),
    ("saida", "SAÍDA", "", 0, 1), ("tempoS", "TEMPO", "s", 2, -1),
]

/// 08/11 (Flávio: «trabalho primoroso de qualidade de design do quadro»): geometria ÚNICA do quadro — título, linhas e o fundo das
/// colunas leem os mesmos números, para nada desalinhar. margem lateral · coluna do nome · etiqueta Melhor/Última · vaga do Δ · recuo.
private enum QG {
    static let margem: CGFloat = 12, nome: CGFloat = 172, tag: CGFloat = 42, delta: CGFloat = 46, recuo: CGFloat = 6
    static var esquerda: CGFloat { nome + tag }
}

struct QuadroCurvas: View {
    let k: CGFloat
    let q: Blocos.Curvas?
    let parado: Bool

    var body: some View {
        VStack(spacing: 0) {
            if let q {
                topo(q).opacity(parado ? 0.45 : 1)
                // 08/11: o fundo dourado/cinza atrás do título E das linhas, para a coluna ler inteira (para antes de «Melhor oportunidade»)
                VStack(spacing: 0) {
                    cabecalho
                    VStack(spacing: 0) {
                        // a maior diferença de TEMPO entre as curvas dá a escala das barrinhas: só converte número em comprimento
                        let escala = q.curvas.compactMap { $0.ehRef == true ? nil : $0.delta?.tempoS }.map(abs).max() ?? 0
                        ForEach(q.curvas, id: \.i) { c in LinhaCurva(k: k, c: c, perda: q.perda, escala: escala) }
                    }
                    .padding(.horizontal, QG.margem * k)
                    .frame(maxHeight: .infinity)
                    .opacity(parado ? 0.45 : 1)
                }
                .background(fundoColunas)
                linhaPerda(q)
                pe(q)
            } else {
                HStack(alignment: .bottom, spacing: 12 * k) {
                    rotulo("Quadro de curvas")
                    Text("aguardando o traçado da pista").font(fg(20, k, .semibold))
                    Spacer(minLength: 0)
                }
                .padding(.horizontal, 17 * k).padding(.bottom, 9 * k).frame(height: 60 * k, alignment: .bottom)
                Spacer(minLength: 0)
            }
        }
        .foregroundColor(CorG.texto)
        .lineLimit(1)
        .frame(maxWidth: .infinity, maxHeight: .infinity)
        .caixaPonto(k)   // 11/11: o cartão do padrão Ponto (era grafite com aresta de luz)
    }

    private func rotulo(_ t: String) -> some View {
        Text(t.uppercased()).font(fg(9.5, k, .semibold)).tracking(9.5 * 0.12 * k).foregroundColor(PG.t2).minimumScaleFactor(0.8)
    }

    private func filete() -> some View { Rectangle().fill(.white.opacity(0.11)).frame(height: max(1, k)) }

    private func celula<V: View>(_ rot: String, _ largura: CGFloat?, @ViewBuilder _ v: () -> V) -> some View {
        // valor numa caixa de altura fixa: número grande ou pequeno, os rótulos ficam todos na mesma linha
        VStack(alignment: .leading, spacing: 2 * k) { rotulo(rot); v().frame(height: 36 * k, alignment: .bottomLeading) }
            .frame(width: largura.map { $0 * k }, alignment: .leading)
    }

    @ViewBuilder private func topo(_ q: Blocos.Curvas) -> some View {
        let d = q.volta?.deltaAgoraS
        HStack(alignment: .bottom, spacing: 12 * k) {
            celula("Tempo", 108) { Text(qcRelogio(q.volta?.decorridoS)).font(fg(30, k, .bold)).tracking(-30 * 0.025 * k) }
            celula("Δ vs melhor (aqui)", 112) {
                Text(d == nil ? "—" : qcSinal(d, 2)).font(fg(30, k, .bold)).tracking(-30 * 0.025 * k)
                    .foregroundColor(d == nil ? CorG.rot : d! <= 0 ? PG.verde : CorG.perdeu)
            }
            celula("Velocidade", 86) {
                HStack(alignment: .firstTextBaseline, spacing: 3 * k) {
                    Text(q.kmh.map { String(Int($0.rounded())) } ?? "—").font(fg(20, k, .bold).monospacedDigit()).tracking(-20 * 0.025 * k)
                    if q.kmh != nil { Text("km/h").font(fg(10, k, .medium)).foregroundColor(PG.t2) }
                }
            }
            celula("Última", 72) { Text(qcRelogio(q.ultimaS)).font(fg(20, k, .bold)).tracking(-20 * 0.025 * k) }
            celula("Melhor", 72) { Text(qcRelogio(q.melhor?.tempoS)).font(fg(20, k, .bold)).tracking(-20 * 0.025 * k).foregroundColor(PG.verde) }
            quadranteVelocidades(q)
        }
        .minimumScaleFactor(0.8)
        .padding(.horizontal, 17 * k).padding(.bottom, 9 * k)
        .frame(height: 60 * k, alignment: .bottom)
        filete()
    }

    /// qcVelocidades do mockup (Flávio 07/11 ~17h47): no lugar da «Referência», máx/mín de TODAS as voltas na regulagem atual
    /// e da MELHOR volta válida (nº N). Pronto do cérebro (quadro.velocidades, velocidades-extremas.js); a tela só exibe.
    @ViewBuilder private func quadranteVelocidades(_ q: Blocos.Curvas) -> some View {
        let vl = q.velocidades
        // colunas TODAS | MELHOR (subtítulo embaixo), linhas MÁX | MÍN — a 1ª versão (rótulo na linha) cortava «TO…»
        let subT = vl?.base == "regulagem" ? "regulagem" : vl?.base == "carro" ? "do carro" : "sessão"
        let subM = q.refVolta.map { "nº \($0)" } ?? ((q.voltasFechadas ?? 0) > 0 ? "sem válida" : "—")
        let kmh: (Double?) -> String = { $0.map { String(Int($0.rounded())) } ?? "—" }
        VStack(alignment: .leading, spacing: 2 * k) {
            Spacer(minLength: 0)
            HStack(alignment: .bottom, spacing: 6 * k) {
                Color.clear.frame(width: 18 * k, height: 1)
                cabVel("Todas", subT)
                cabVel("Melhor", subM)
            }
            linhaVel("Máx", kmh(vl?.todas?.max), kmh(vl?.melhor?.max))
            linhaVel("Mín", kmh(vl?.todas?.min), kmh(vl?.melhor?.min))
        }
        .padding(.top, 6 * k)
        .frame(maxWidth: .infinity, maxHeight: .infinity, alignment: .bottomLeading)
    }

    private func cabVel(_ rot: String, _ sub: String) -> some View {
        VStack(alignment: .trailing, spacing: 1 * k) {
            Text(rot.uppercased()).font(fg(8.5, k, .semibold)).tracking(8.5 * 0.04 * k).foregroundColor(PG.t2)
            Text(sub).font(fg(8.5, k, .semibold)).foregroundColor(PG.t3)
        }
        .lineLimit(1).frame(maxWidth: .infinity, alignment: .trailing)
    }

    private func linhaVel(_ rot: String, _ todas: String, _ melhor: String) -> some View {
        HStack(alignment: .lastTextBaseline, spacing: 6 * k) {
            Text(rot.uppercased()).font(fg(8.5, k, .semibold)).tracking(8.5 * 0.04 * k).foregroundColor(PG.t2)
                .frame(width: 18 * k, alignment: .leading)
            Text(todas).font(fg(15, k, .bold)).tracking(-15 * 0.02 * k).foregroundColor(PG.t1).frame(maxWidth: .infinity, alignment: .trailing)
            Text(melhor).font(fg(15, k, .bold)).tracking(-15 * 0.02 * k).foregroundColor(PG.verde).frame(maxWidth: .infinity, alignment: .trailing)
        }
    }

    private var cabecalho: some View {
        VStack(spacing: 0) {
            HStack(spacing: 0) {
                Text("CURVA").font(fg(10, k, .semibold)).tracking(10 * 0.14 * k).foregroundColor(PG.t2)
                    .padding(.leading, 5 * k).frame(width: QG.esquerda * k, alignment: .leading)
                ForEach(Array(QC.enumerated()), id: \.offset) { i, col in
                    HStack(alignment: .firstTextBaseline, spacing: 3 * k) {
                        // sem .uppercased(): «VMin» se escreve assim (08/11)
                        Text(col.rot).font(fg(10, k, .semibold)).tracking(10 * 0.14 * k).foregroundColor(PG.t2)
                        if !col.un.isEmpty { Text(col.un).font(fg(8, k, .medium)).foregroundColor(CorG.rot) }
                    }
                    .padding(.trailing, (QG.delta + QG.recuo) * k)
                    .frame(maxWidth: .infinity, maxHeight: .infinity, alignment: .trailing)
                }
            }
            .padding(.horizontal, QG.margem * k).frame(height: 28 * k)
            filete()
        }
    }

    /// a camada das colunas: mesma geometria de LinhaCurva e do cabeçalho (margem 12·k, 150·k de CURVA + 46·k da etiqueta, colunas iguais)
    private var fundoColunas: some View {
        HStack(spacing: 0) {
            Color.clear.frame(width: QG.esquerda * k)
            ForEach(0..<QC.count, id: \.self) { i in
                fundoColuna(i).frame(maxWidth: .infinity)
                    // TEMPO é o resultado das outras quatro: um fio de ouro o separa dos elementos de pista
                    .overlay(alignment: .leading) {
                        if i == QC.count - 1 { Rectangle().fill(PG.fio2).frame(width: max(0.5, 0.75 * k)) }
                    }
            }
        }
        .padding(.horizontal, QG.margem * k)
    }

    /// fundo intercalado dos elementos de pista. 09/11 (Flávio: «inverte, deixa a primeira cinza, a segunda amarela, a terceira
    /// cinza, a quarta amarela»): ENTRADA e VMin em branco leve, FREADA e SAÍDA em ouro (era o contrário desde 08/11)
    static let colunaOuro: Set<Int> = [1, 3]
    private func fundoColuna(_ i: Int) -> Color {
        // 11/11 (padrão Ponto, mockup .aq-tab .f0–.f3): sem as faixas douradas; separação só por um tom creme quase apagado
        guard i < 4 else { return .clear }
        return [Color(hex: 0xF5F0E0, 0.028), .clear, Color(hex: 0xF5F0E0, 0.028), Color.white.opacity(0.045)][i]
    }

    @ViewBuilder private func linhaPerda(_ q: Blocos.Curvas) -> some View {
        filete()
        // 08/11 (foto da TV): caracteres em dobro (7,5 → 15 e 8,5 → 17), texto novo e, na frente, a mesma marca vermelha da
        // linha do trecho que mais perdeu (LinhaCurva, barra de 2·k)
        HStack(spacing: 12 * k) {
            RoundedRectangle(cornerRadius: k).fill(CorG.perdeu).frame(width: 2 * k).padding(.vertical, 7 * k)
            VStack(alignment: .leading, spacing: 2 * k) {
                // 09/11 (Flávio): o título fica, em AZUL — o mesmo azul da linha da aceleração (CorG.acel)
                // 11/11 (padrão Ponto): como «IDEAL TEÓRICO DA CURVA» — vermelho, caixa-alta espaçada (mockup .aq-pt)
                Text("MELHOR OPORTUNIDADE DE MELHORAR").font(fg(12.5, k, .bold)).tracking(12.5 * 0.2 * k).foregroundColor(PG.ideal)
                if let frase = q.perda?.frase {
                    let corte = frase.firstIndex(of: ":") ?? frase.endIndex
                    (Text(String(frase[..<corte])).fontWeight(.bold).foregroundColor(CorG.texto) + Text(String(frase[corte...])))
                } else {
                    Text(q.refVolta != nil ? "nenhuma curva perdeu para a melhor na última volta válida" : "aguardando uma volta válida")
                        .foregroundColor(CorG.rot)
                }
            }
            .minimumScaleFactor(0.7)
            Spacer(minLength: 0)
        }
        .font(fg(17, k)).foregroundColor(CorG.ultimaTag)
        .padding(.horizontal, 17 * k).frame(height: 54 * k)
    }

    @ViewBuilder private func pe(_ q: Blocos.Curvas) -> some View {
        filete()
        // 08/11: a legenda «MELHOR = … ÚLTIMA = …» saiu; o que não foi citado divide a mesma linha
        HStack(spacing: 4 * k) {
            Rectangle().fill(CorG.acel).frame(width: 10 * k, height: 2 * k); Text("acelera")
            Rectangle().fill(CorG.freio).frame(width: 10 * k, height: 2 * k).padding(.leading, 8 * k); Text("freia")
            Spacer(minLength: 0)
            somaIdeal(q)
        }
        .font(fg(8.5, k)).foregroundColor(CorG.rot)
        .padding(.horizontal, 17 * k).padding(.vertical, 5 * k)
    }

    private func somaIdeal(_ q: Blocos.Curvas) -> Text {
        var t = Text("")
        if let s = q.somaDeltaS {
            let cor = abs(s) < 0.05 ? CorG.rot : s < 0 ? CorG.ganhou : CorG.perdeu
            t = t + Text("Falta para a ideal nas curvas ") + Text(qcSinal(s, 2) + " s").fontWeight(.bold).foregroundColor(cor)
        }
        if let i = q.idealTrechosS {
            t = t + Text((q.somaDeltaS == nil ? "" : " · ") + "Ideal pelos trechos ") + Text(qcRelogio(i)).fontWeight(.bold).foregroundColor(CorG.texto)
        }
        return t
    }
}

/// Uma curva do quadro: nome + situação, «Melhor/Última» (ou «Ao vivo»), as 5 colunas e, na curva de agora, a trilha do
/// que o carro fez até aqui (azul acelera, vermelho freia).
struct LinhaCurva: View {
    let k: CGFloat
    let c: Blocos.Curvas.Curva
    let perda: Blocos.Curvas.Perda?
    /// a maior diferença de tempo do quadro (segundos): referência de comprimento das barrinhas da coluna TEMPO
    var escala: Double = 0

    var body: some View {
        let agora = c.estado == "agora"
        let barra: Color? = agora ? CorG.agora : (c.maisPerdeu == true ? CorG.perdeu : nil)
        HStack(spacing: 0) {
            VStack(alignment: .leading, spacing: 3 * k) {
                Text(c.nome.uppercased()).font(fg(12, k, .bold)).tracking(12 * 0.04 * k)
                    .foregroundColor(c.estado == "aguardando" ? CorG.aguardando : CorG.texto).lineLimit(1).minimumScaleFactor(0.75)
                HStack(spacing: 5 * k) {
                    sub.font(fg(10.5, k)).foregroundColor(agora ? CorG.agora : PG.t3.opacity(c.ultima == nil ? 0.7 : 1))
                    if c.maisPerdeu == true {
                        Text("MAIS PERDEU").font(fg(8.5, k, .bold)).tracking(8.5 * 0.14 * k).foregroundColor(CorG.perdeu)
                            .padding(.horizontal, 5 * k).frame(height: 12 * k).background(Capsule().fill(CorG.perdeu.opacity(0.16)))
                    }
                }
            }
            .padding(.leading, 5 * k).padding(.trailing, 10 * k).frame(width: QG.nome * k, alignment: .leading)
            VStack(alignment: .leading, spacing: 1.5 * k) {
                // .qc-tag i do mockup NÃO tem text-transform: «Melhor», «Última», «Ao vivo»
                Text("Melhor").foregroundColor(CorG.melhor.opacity(0.85)).frame(height: 15 * k)
                Text(c.aoVivo == true ? "Ao vivo" : "Última").foregroundColor(c.aoVivo == true ? CorG.agora : CorG.ultimaTag).frame(height: 21 * k)
            }
            .font(fg(8.5, k, .semibold)).tracking(8.5 * 0.14 * k)
            .frame(width: QG.tag * k, alignment: .leading)
            ForEach(Array(QC.enumerated()), id: \.offset) { i, col in coluna(i, col) }
        }
        .frame(maxHeight: .infinity)
        .background(brilho(agora))
        .overlay(alignment: .leading) {
            if let barra {
                RoundedRectangle(cornerRadius: 1.5 * k).fill(barra).frame(width: 3 * k).padding(.vertical, 6 * k)
                    .shadow(color: barra.opacity(0.6), radius: 5 * k).offset(x: -QG.margem * k)
            }
        }
        .overlay(alignment: .bottom) {
            if agora {
                GeometryReader { g in
                    ZStack(alignment: .leading) {
                        Rectangle().fill(.white.opacity(0.07))
                        trilha(g.size.width)
                    }
                }
                .frame(height: 2.5 * k)
            } else {
                Rectangle().fill(.white.opacity(0.07)).frame(height: max(0.5, 0.5 * k))
            }
        }
    }

    /// 08/11 (foto da TV): saiu o número da volta de cada trecho; ficam só o estado («é a referência», «aguardando»)
    /// 09/11 (Flávio: «não precisa botar o texto embaixo, passando agora»): o trecho de agora não leva texto — quem marca
    /// é o fundo preto sólido da linha (`brilho`) e a barrinha amarela do lado.
    private var sub: Text {
        var s = ""
        if c.estado == "agora" {
            s = ""
        } else if c.ultima == nil {
            s = "aguardando"
        } else if c.ehRef == true {
            s = "é a referência"
        }
        return Text(s)
    }

    /// fundo da linha: PRETO SÓLIDO na curva de agora (09/11, Flávio: «deixa ela preta enquanto o carro está passando lá»; as
    /// letras ficam nas cores de sempre e a barrinha amarela segue do lado); brilho vermelho discreto na que mais perdeu.
    @ViewBuilder private func brilho(_ agora: Bool) -> some View {
        if agora {
            Rectangle().fill(Color.black)
        } else if c.maisPerdeu == true {
            let cor = CorG.perdeu, f = 0.7
            LinearGradient(stops: [.init(color: cor.opacity(0.13 * f), location: 0), .init(color: cor.opacity(0.04 * f), location: 0.42),
                                   .init(color: cor.opacity(0), location: 0.8)], startPoint: .leading, endPoint: .trailing)
        }
    }

    /// qcTrilha: pedaços secos na cor do que o carro fez, até o progresso na curva
    private func trilha(_ largura: CGFloat) -> some View {
        let p = c.progresso ?? 0
        let pedacos = c.trilha ?? []
        return HStack(spacing: 0) {
            ForEach(Array(pedacos.enumerated()), id: \.offset) { i, pd in
                let a = min(1, pd.de / max(p, 1e-9)), b = i + 1 < pedacos.count ? min(1, pedacos[i + 1].de / max(p, 1e-9)) : 1
                Rectangle().fill(pd.tom == "freia" ? CorG.freio : CorG.acel).frame(width: max(0, b - a) * largura * p)
            }
            if pedacos.isEmpty { Rectangle().fill(CorG.agora).frame(width: largura * p) }
            Spacer(minLength: 0)
        }
    }

    private func coluna(_ i: Int, _ col: (k: String, rot: String, un: String, c: Int, bom: Int)) -> some View {
        let m = c.melhor?[col.k], u = c.ultima?[col.k], dl = c.delta?[col.k]
        var dt = "", cor = CorG.rot, chip = false
        if c.ehRef == true, u != nil {
            dt = i == QC.count - 1 ? "REF" : ""; cor = CorG.ganhou; chip = true
        } else if let dl {
            dt = qcSinal(dl, col.c)
            cor = col.bom == 0 || abs(dl) < (col.c > 0 ? 0.05 : 0.5) ? CorG.rot : Double(col.bom) * dl > 0 ? CorG.ganhou : CorG.perdeu
        }
        let tempo = i == QC.count - 1, colorido = cor != CorG.rot
        return VStack(alignment: .trailing, spacing: 1.5 * k) {
            HStack(alignment: .firstTextBaseline, spacing: 0) {
                Text(qcN(m, col.c)).font(fg(15, k, m == nil ? .regular : .semibold, mono: true)).foregroundColor(m == nil ? CorG.un : PG.verde)
                Spacer().frame(width: QG.delta * k)
            }
            .frame(height: 15 * k)
            HStack(alignment: .center, spacing: 0) {
                Text(qcN(u, col.c)).font(fg(tempo ? 18 : 16.5, k, u == nil ? .regular : .semibold).monospacedDigit())
                    .foregroundColor(u == nil ? CorG.un : CorG.texto).minimumScaleFactor(0.8)
                // vaga fixa: com ou sem Δ, os números das colunas não saem do lugar. Δ que conta vem numa cápsula na cor do resultado.
                ZStack(alignment: .trailing) {
                    if !dt.isEmpty {
                        Text(dt).font(fg(chip ? 8 : 10.5, k, .bold).monospacedDigit()).tracking(chip ? 8 * 0.12 * k : 0).foregroundColor(cor)
                            .minimumScaleFactor(0.75)
                            .padding(.horizontal, 4 * k).frame(height: 15 * k)
                            .background(colorido && !chip ? Capsule().fill(cor.opacity(0.15)) : nil)
                            .overlay(chip ? Capsule().strokeBorder(cor.opacity(0.6), lineWidth: max(0.5, 0.75 * k)) : nil)
                    }
                }
                .frame(width: QG.delta * k, alignment: .trailing)
            }
            .frame(height: 21 * k)
        }
        .padding(.trailing, QG.recuo * k)
        .frame(maxWidth: .infinity, maxHeight: .infinity, alignment: .trailing)
        .overlay(alignment: .bottom) { if tempo { barraDelta(dl) } }
    }

    /// barrinha da coluna TEMPO, DEITADA no fio que separa as linhas (o fio acende onde o tempo mudou): do centro para a esquerda
    /// ganhou, para a direita perdeu; comprimento = a diferença desta curva ÷ a maior do quadro (`escala`). Só desenha o Δ do cérebro.
    @ViewBuilder private func barraDelta(_ dl: Double?) -> some View {
        if c.estado != "agora", c.ehRef != true, let dl, abs(dl) >= 0.05, escala > 0 {
            GeometryReader { g in
                let metade = g.size.width / 2, n = max(4 * k, CGFloat(min(1, abs(dl) / escala)) * metade), cor = dl < 0 ? CorG.ganhou : CorG.perdeu
                Capsule().fill(cor).frame(width: n, height: 2 * k).shadow(color: cor.opacity(0.6), radius: 3 * k)
                    .offset(x: dl < 0 ? metade - n : metade)
            }
            .frame(height: 2 * k)
            .padding(.horizontal, 8 * k)
        }
    }
}

// MARK: - volta inteira · velocidade (faixa de baixo)

struct FaixaVolta: View {
    let k: CGFloat
    let f: Blocos.Faixa?
    let parado: Bool

    // FX do mockup: largura 200 × altura 100; velocidade V0–V1, barrinhas melhor FM e atual FA, diferença D.
    // 09/11 ~20h3x (Flávio: «volta com o gráfico de barrinha, pode colocar freada, aceleração e rolagem»): a área «força do
    // freio» (15h24) saiu; voltaram as 2 barrinhas, pintadas casa a casa (~5 m) pela FASE do cérebro (fina.*.fase: F freada,
    // A aceleração, R rolagem). A velocidade ganhou altura (V1 54 → 64) e a força da freada mora na própria linha (traço).
    static let W = 200.0, V0 = 2.0, V1 = 64.0, FM0 = 66.5, FM1 = 70.5, FA0 = 72.0, FA1 = 76.0, D0 = 78.0, D1 = 97.0
    private static let lo = 60.0, hi = 180.0

    /// Pedaços da barrinha da fase: (de, até, letra) em casas, juntando casas seguidas da mesma fase; '.' não desenha.
    static func pedacosDaFase(_ fase: String?) -> [(Int, Int, Character)] {
        guard let fase else { return [] }
        let c = Array(fase); var out: [(Int, Int, Character)] = [], i = 0
        while i < c.count {
            var j = i
            while j + 1 < c.count && c[j + 1] == c[i] { j += 1 }
            if c[i] != "." { out.append((i, j, c[i])) }
            i = j + 1
        }
        return out
    }
    static func corDaFase(_ l: Character) -> Color { l == "F" ? CorG.freio : l == "A" ? CorG.acel : CorG.alivio }

    /// traço pela FORÇA — a MESMA tabela da TV web (mockup FX_TRACO). q = |G|/gCheio em oitavos (teto 1).
    /// atual: freada vermelho 1,6 + 5,4 × q, opacidade 0,45 + 0,55 × q; fora azul 1,9 + 3,6 × q.
    /// melhor: freada dourado 1,4 + 3,0 × q, opacidade 0,5 + 0,5 × q; fora dourado 1,4, opacidade 0,8.
    struct Traco { let cor: Color; let w0: Double; let w1: Double; let o0: Double; let o1: Double }
    static let tracoAtual = (freio: Traco(cor: CorG.freio, w0: 1.6, w1: 5.4, o0: 0.45, o1: 0.55), fora: Traco(cor: CorG.acel, w0: 1.9, w1: 3.6, o0: 1, o1: 0))
    static let tracoMelhor = (freio: Traco(cor: Cor.ouro, w0: 1.4, w1: 3.0, o0: 0.5, o1: 0.5), fora: Traco(cor: Cor.ouro, w0: 1.4, w1: 0, o0: 0.8, o1: 0))

    var body: some View {
        VStack(alignment: .leading, spacing: 4 * k) {
            cabecalho.frame(height: 20 * k).opacity(parado ? 0.45 : 1)
            if let f {
                nomes(f).frame(height: 11 * k)
                Canvas { ctx, tam in desenhar(ctx, tam, f) }.opacity(parado ? 0.45 : 1)
                pe(f)
            } else {
                Text("AGUARDANDO A 1ª VOLTA").font(fg(9.5, k, .semibold)).tracking(9.5 * 0.12 * k)
                    .foregroundColor(Cor.texto1.opacity(0.4)).frame(maxWidth: .infinity, maxHeight: .infinity)
            }
        }
        .lineLimit(1)
        .padding(.top, 9 * k).padding(.horizontal, 14 * k).padding(.bottom, 7 * k)
        .frame(maxWidth: .infinity, maxHeight: .infinity, alignment: .topLeading)
        .caixaPonto(k)
    }

    private func fxS(_ x: Double) -> String {
        (x > 0 ? "+" : x < 0 ? "−" : "") + String(format: "%.2f", abs(x)).replacingOccurrences(of: ".", with: ",") + " s"
    }

    private var cabecalho: some View {
        HStack(alignment: .center, spacing: 8 * k) {
            Text("VOLTA INTEIRA · VELOCIDADE").font(fg(11, k, .semibold)).tracking(11 * 0.2 * k).foregroundColor(PG.t2)
            if let f {
                let quem = (f.atual.map { "v\($0.n)" } ?? "fora da volta")
                    + (f.melhor.map { " × melhor válida v\($0.n) " + tempoVolta($0.tempoS) } ?? " · sem volta válida ainda (aquecimento não conta)")
                Text(quem).font(fg(11, k)).tracking(11 * 0.02 * k).foregroundColor(PG.t3)
                Spacer(minLength: 0)
                if let d = f.deltaAgoraS {
                    Text("Δ " + fxS(d)).font(fg(15, k, .bold)).tracking(-15 * 0.02 * k).foregroundColor(d <= 0 ? PG.verde : CorG.laranja)
                }
            } else { Spacer(minLength: 0) }
        }
    }

    private func nomes(_ f: Blocos.Faixa) -> some View {
        GeometryReader { g in
            ForEach(Array(f.curvas.enumerated()), id: \.offset) { _, c in
                let meio = (c.de + (c.ate >= c.de ? c.ate : c.ate + 1)) / 2
                Text(nomeCurto(c.nome)).font(fg(9.5, k, .semibold)).tracking(9.5 * 0.12 * k).foregroundColor(PG.t2)
                    .fixedSize()
                    .position(x: min(0.97, max(0.03, meio)) * g.size.width, y: g.size.height / 2)
            }
        }
    }

    /// o mockup tira «CURVA », «CURVA DA », «CURVA DO », «CURVA DE » do começo do nome
    private func nomeCurto(_ n: String) -> String {
        for p in ["CURVA DA ", "CURVA DO ", "CURVA DE ", "CURVA "] where n.hasPrefix(p) { return String(n.dropFirst(p.count)) }
        return n
    }

    private func pe(_ f: Blocos.Faixa) -> some View {
        HStack(spacing: 7 * k) {
            item(CorG.acel, "atual · aceleração"); item(CorG.freio, "freada"); item(CorG.alivio, "rolagem"); item(Cor.ouro, "melhor (barra de cima)")
            item(CorG.verde, "ganha"); item(CorG.laranja, "perde")
            if let ant = f.anteriores, !ant.isEmpty {
                HStack(spacing: 6 * k) {
                    ForEach(Array(ant.enumerated()), id: \.offset) { i, a in
                        HStack(spacing: 3 * k) {
                            Rectangle().fill(CorG.anteriores[a.n % 3].opacity(CorG.opAnteriores[min(i, 2)])).frame(width: 12 * k, height: 2 * k)
                            Text("v\(a.n)" + (a.valida == false ? "*" : ""))
                        }
                    }
                    if ant.contains(where: { $0.valida == false }) { Text("*não vale") }
                }
            }
            Spacer(minLength: 0)
            Text("60–180 KM/H" + (f.fina.map { " · TRAÇO GROSSO = FREIO FORTE (" + String(format: "%.1f", $0.gCheio).replacingOccurrences(of: ".", with: ",") + " G)" } ?? "")
                 + " · RACEBOX").foregroundColor(Cor.ouro.opacity(0.7))
        }
        .font(fg(8.5, k)).foregroundColor(PG.t3)
    }

    private func item(_ cor: Color, _ t: String) -> some View {
        HStack(spacing: 3 * k) { Rectangle().fill(cor).frame(width: 12 * k, height: 2 * k); Text(t.uppercased()) }
    }

    private func desenhar(_ ctx: GraphicsContext, _ tam: CGSize, _ f: Blocos.Faixa) {
        let W = Self.W, n = max(1, f.casas)
        func X(_ x: Double) -> CGFloat { x / W * tam.width }
        func Y(_ y: Double) -> CGFloat { y / 100 * tam.height }
        func fxY(_ v: Double) -> Double {
            let c = max(Self.lo, min(Self.hi, v))
            return Self.V1 - (c - Self.lo) / (Self.hi - Self.lo) * (Self.V1 - Self.V0)
        }
        func fxX(_ i: Int) -> Double { (Double(i) + 0.5) / Double(n) * W }
        func retangulo(_ x0: Double, _ y0: Double, _ w: Double, _ h: Double) -> Path {
            Path(CGRect(x: X(x0), y: Y(y0), width: X(w), height: Y(h)))
        }
        func linha(_ kmh: [Double?], _ de: Int, _ ate: Int, _ cor: Color, _ largura: CGFloat) {
            var trecho = Path(), pontos = 0
            func fecha() { if pontos > 1 { ctx.stroke(trecho, with: .color(cor), style: StrokeStyle(lineWidth: largura, lineCap: .round, lineJoin: .round)) }; trecho = Path(); pontos = 0 }
            if de <= ate {
                for i in de...ate {
                    guard i >= 0, i < kmh.count, let v = kmh[i] else { fecha(); continue }
                    let pt = CGPoint(x: X(fxX(i)), y: Y(fxY(v)))
                    if pontos == 0 { trecho.move(to: pt) } else { trecho.addLine(to: pt) }
                    pontos += 1
                }
            }
            fecha()
        }

        for c in f.curvas {
            let x0 = c.de * W, x1 = (c.ate >= c.de ? c.ate : c.ate + 1) * W
            ctx.fill(retangulo(x0, Self.V0, max(0.5, min(W, x1) - x0), Self.FA1 - Self.V0), with: .color(Cor.ouro.opacity(0.07)))
        }
        var gv = Self.lo + 20
        while gv < Self.hi {
            var l = Path(); l.move(to: CGPoint(x: 0, y: Y(fxY(gv)))); l.addLine(to: CGPoint(x: tam.width, y: Y(fxY(gv))))
            ctx.stroke(l, with: .color(CorG.creme.opacity(0.10)), lineWidth: 0.5 * k)
            gv += 20
        }
        let ant = f.anteriores ?? []
        for ia in stride(from: ant.count - 1, through: 0, by: -1) {
            linha(ant[ia].kmh, 0, n - 1, CorG.anteriores[ant[ia].n % 3].opacity(CorG.opAnteriores[min(ia, 2)]), 1 * k)
        }
        // barrinha da fase (09/11 ~20h3x): pedaços seguidos da mesma fase do cérebro, de y0 a y1
        func barraFase(_ L: Blocos.Faixa.Fina.L?, _ fi: Blocos.Faixa.Fina, _ y0: Double, _ y1: Double, _ op: Double) {
            for (de, ate, l) in Self.pedacosDaFase(L?.fase) {
                let x0 = Double(de) / Double(fi.casas) * W, x1 = Double(ate + 1) / Double(fi.casas) * W
                ctx.fill(retangulo(x0, y0, x1 - x0, y1 - y0), with: .color(Self.corDaFase(l).opacity(op)))
            }
        }
        // linha fina do cérebro (09/11): melhor e atual em ~5 m por casa, no lugar das casas de ~27 m
        func linhaFina(_ kmh: [Double?], _ nf: Int, _ ate: Int, _ cor: Color, _ largura: CGFloat) {
            var trecho = Path(), pontos = 0
            func fecha() { if pontos > 1 { ctx.stroke(trecho, with: .color(cor), style: StrokeStyle(lineWidth: largura, lineCap: .round, lineJoin: .round)) }; trecho = Path(); pontos = 0 }
            for i in 0...max(0, min(ate, kmh.count - 1)) {
                guard let v = kmh[i] else { fecha(); continue }
                let pt = CGPoint(x: X((Double(i) + 0.5) / Double(nf) * W), y: Y(fxY(v)))
                if pontos == 0 { trecho.move(to: pt) } else { trecho.addLine(to: pt) }
                pontos += 1
            }
            fecha()
        }
        /// traço pela FORÇA (a mesma tabela da TV web, mockup FX_TRACO): na freada (G ≤ freioG) engrossa e acende com |G|
        /// — aperta mais = grosso e forte, alivia = fino e apagado (trail braking); fora da freada, a cor da volta.
        func linhaForca(_ L: Blocos.Faixa.Fina.L, _ fi: Blocos.Faixa.Fina, _ T: (freio: Traco, fora: Traco)) {
            let nf = fi.casas, ate = min(L.ate ?? (nf - 1), L.kmh.count - 1)
            guard ate >= 1 else { return }
            var trecho = Path(), pontos = 0, cor = T.fora.cor, larg: CGFloat = 1.9, opac = 1.0
            func fecha() { if pontos > 1 { ctx.stroke(trecho, with: .color(cor.opacity(opac)), style: StrokeStyle(lineWidth: larg * k, lineCap: .round, lineJoin: .round)) }; trecho = Path(); pontos = 0 }
            var ultimo: CGPoint? = nil
            for i in 0...ate {
                guard let v = L.kmh[i] else { fecha(); ultimo = nil; continue }
                let g = (L.g != nil && i < L.g!.count) ? L.g![i] : nil
                let freia = g != nil && g! <= fi.freioG, r = freia ? T.freio : T.fora
                let q = g == nil ? 0 : (min(1, abs(g!) / fi.gCheio) * 8).rounded() / 8
                let c = r.cor, w = CGFloat(r.w0 + r.w1 * q), o = r.o0 + r.o1 * q
                let pt = CGPoint(x: X((Double(i) + 0.5) / Double(nf) * W), y: Y(fxY(v)))
                if pontos > 0 && (c != cor || w != larg || o != opac) { fecha(); if let u = ultimo { trecho.move(to: u); pontos = 1 } }
                cor = c; larg = w; opac = o
                if pontos == 0 { trecho.move(to: pt) } else { trecho.addLine(to: pt) }
                pontos += 1; ultimo = pt
            }
            fecha()
        }
        if f.melhor != nil, let fm = f.fina?.melhor, let fi = f.fina {
            linhaForca(fm, fi, Self.tracoMelhor)
        } else if let m = f.melhor {
            linha(m.kmh, 0, n - 1, Cor.ouro.opacity(0.8), 1.4 * k)
        }
        if let a = f.atual {
            let ate = a.ate ?? (n - 1)
            if let fi = f.fina, let fa = fi.atual {
                linhaForca(fa, fi, Self.tracoAtual)
            } else {
                linha(a.kmh, 0, ate, CorG.acel, 1.9 * k)
                for z in a.freadas ?? [] {   // por cima da azul, o trecho da freada em vermelho
                    linha(a.kmh, Int(floor(z.de * Double(n))), min(ate, Int(floor(z.ate * Double(n)))), CorG.freio, 1.9 * k)
                }
            }
        }
        // as 2 barrinhas por fase (09/11 ~20h3x): melhor (com o traço dourado por cima) e, embaixo, a atual
        if let fi = f.fina {
            if f.melhor != nil, fi.melhor != nil {
                barraFase(fi.melhor, fi, Self.FM0, Self.FM1, 0.8)
                var l = Path(); l.move(to: CGPoint(x: 0, y: Y(Self.FM0 - 0.6))); l.addLine(to: CGPoint(x: tam.width, y: Y(Self.FM0 - 0.6)))
                ctx.stroke(l, with: .color(Cor.ouro.opacity(0.95)), lineWidth: 1.2 * k)
            }
            if f.atual != nil { barraFase(fi.atual, fi, Self.FA0, Self.FA1, 1) }
        }
        let deltas = f.delta ?? []
        let dm = deltas.reduce(0.3) { r, d in d.map { max(r, abs($0)) } ?? r }
        let meio = (Self.D0 + Self.D1) / 2, meia = (Self.D1 - Self.D0) / 2
        var zero = Path(); zero.move(to: CGPoint(x: 0, y: Y(meio))); zero.addLine(to: CGPoint(x: tam.width, y: Y(meio)))
        ctx.stroke(zero, with: .color(CorG.creme.opacity(0.22)), style: StrokeStyle(lineWidth: 0.6 * k, dash: [2 * k, 2 * k]))
        for (i, d) in deltas.enumerated() {
            guard let d, d != 0 else { continue }
            let alt = abs(d) / dm * meia
            ctx.fill(retangulo(Double(i) / Double(n) * W, d < 0 ? meio - alt : meio, W / Double(n), alt),
                     with: .color((d < 0 ? CorG.verde : CorG.laranja).opacity(0.8)))
        }
        if let c = f.cursor {
            var l = Path(); l.move(to: CGPoint(x: X(c * W), y: 0)); l.addLine(to: CGPoint(x: X(c * W), y: tam.height))
            ctx.stroke(l, with: .color(.white.opacity(0.85)), lineWidth: 1 * k)
        }
    }
}
