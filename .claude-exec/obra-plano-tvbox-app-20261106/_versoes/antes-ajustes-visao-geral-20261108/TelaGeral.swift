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
            let k = min(g.size.width / 1412, g.size.height / 720)
            let parado = modelo.quadro?.fresco != true
            ZStack(alignment: .topLeading) {
                bloco(k, 2.2, 0, 1408.7, 57) { CabecalhoGeral(k: k, quadro: modelo.quadro) }
                bloco(k, 222, 5, 534, 48) { GlassTempoG(k: k, t: modelo.blocos?.tempoG) }
                bloco(k, 0, 61, 95, 583) { ColunaVoltas(k: k, stint: modelo.blocos?.stint) }
                bloco(k, 101.6, 58.5, 512, 288) { CaixaVideo(k: k, estado: modelo.video) }
                bloco(k, 427, 113, 178.6, 178) {
                    NuvemForcaG(k: k, n: modelo.blocos?.nuvemG, fase: modelo.posicao?.fase).opacity(parado ? 0.45 : 1)
                }
                // números da volta no painel da Força G (07/11 ~17h47): canto de cima à direita do vídeo, acima da nuvem
                // (mockup .tv-forca-num no pv-arranjo: left 25,418% largura 17,769% do quadro 1412; top 64, altura 46)
                bloco(k, 358.9, 64, 250.9, 46) { NumerosForcaG(k: k, q: modelo.blocos?.quadro).opacity(parado ? 0.45 : 1) }
                bloco(k, 101.6, 350, 512, 313) {
                    MapaGeral(k: k, pista: modelo.pista, quadro: modelo.quadro, extra: modelo.mapaExtra)
                }
                bloco(k, 101.6, 666, 512, 47) { PosicaoNaPista(k: k, p: modelo.posicao, parado: parado) }
                bloco(k, 626.4, 61, 783.6, 467) { QuadroCurvas(k: k, q: modelo.blocos?.quadro, plano: modelo.blocos?.plano, parado: parado) }
                bloco(k, 626.4, 536, 783.6, 177) { FaixaVolta(k: k, f: modelo.blocos?.faixa, parado: parado) }
            }
            .frame(width: 1412 * k, height: 720 * k, alignment: .topLeading)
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
            Spacer().frame(width: (795.5 - 166) * k)
            // células: no modo TV só o GPS (satélites) tem dado; o resto «—», como pintarCabecalho do mockup
            let chaves = [["BAT", "GPS", "T4000", "5G", "RT"], ["TEMP", "ALT", "HPA", "REC", "TIER"]]
            VStack(spacing: 0) {
                ForEach(0..<2, id: \.self) { l in
                    HStack(spacing: 0) {
                        ForEach(chaves[l], id: \.self) { c in
                            VStack(alignment: .leading, spacing: 1 * k) {
                                Text(c).font(fg(7, k, mono: true)).tracking(7 * 0.2 * k).foregroundColor(Cor.ouro.opacity(0.55))
                                Text(valor(c)).font(fg(13, k, .medium, mono: true)).foregroundColor(Cor.texto1)
                            }
                            .padding(.leading, 6 * k)
                            .frame(width: 95.6 * k, height: 28 * k, alignment: .leading)
                            .overlay(Rectangle().fill(Cor.ouro.opacity(0.12)).frame(width: max(0.5, 0.5 * k)), alignment: .leading)
                        }
                    }
                }
            }
            Spacer(minLength: 0)
        }
        .frame(maxWidth: .infinity, maxHeight: .infinity)
        .overlay(Rectangle().fill(Cor.ouro.opacity(0.18)).frame(height: max(1, k)), alignment: .bottom)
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
                Text("TEMPO DA VOLTA · PELA FORÇA G").tracking(6.5 * 0.2 * k).foregroundColor(Cor.ouro.opacity(0.8))
                Spacer(minLength: 0)
                Text("pé no fundo de verdade só com o sensor da FuelTech").foregroundColor(Cor.texto1.opacity(0.5))
            }
            .font(fg(6.5, k, mono: true)).frame(height: 8 * k)
            if let t {
                linha("ATUAL", t.atual); linha("ÚLTIMA", t.ultima); linha("MELHOR", t.melhor)
            } else {
                Text("aguardando a 1ª volta com G do RaceBox").italic().font(fg(7.5, k, mono: true))
                    .foregroundColor(Cor.texto1.opacity(0.4)).frame(height: 11 * k)
            }
        }
        .lineLimit(1)
        .padding(.horizontal, 10 * k).padding(.vertical, 3 * k)
        .frame(maxWidth: .infinity, maxHeight: .infinity)
        .caixaOuro(k, fundo: 0.06)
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
                .tracking(7.5 * 0.1 * k).frame(width: 66 * k, alignment: .leading)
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
                .frame(height: 5 * k)
                textoTempos(x).frame(width: 204 * k, alignment: .trailing)
            } else {
                Text(x == nil ? "—" : (x?.motivo ?? "sem G")).italic().foregroundColor(Cor.texto1.opacity(0.4))
                Spacer(minLength: 0)
            }
        }
        .font(fg(7.5, k, mono: true)).frame(height: 11 * k)
    }
}

// MARK: - coluna VOLTAS (stint-bar)

struct ColunaVoltas: View {
    let k: CGFloat
    let stint: Blocos.Stint?

    // 08/11 (arranjo novo, mockup .pv-voltas): coluna mais larga → «V12» e o TEMPO da volta na 1ª linha, a diferença para
    // a melhor embaixo, à direita; as 16 últimas. Melhor = tempo em verde; volta descartada = tempo apagado e riscado.
    var body: some View {
        VStack(spacing: 4 * k) {
            Text("VOLTAS").font(fg(7, k, mono: true)).tracking(7 * 0.12 * k).foregroundColor(Cor.ouro.opacity(0.78))
                .padding(.top, 8 * k)
            if let v = stint?.voltas, !v.isEmpty {
                ForEach(v.suffix(16), id: \.n) { volta in
                    VStack(alignment: .trailing, spacing: 0) {
                        HStack(alignment: .firstTextBaseline, spacing: 5 * k) {
                            Text("V\(volta.n)").font(fg(7.5, k, mono: true)).foregroundColor(Cor.ouro.opacity(0.70))
                            Spacer(minLength: 0)
                            Text(ColunaVoltas.tempo(volta.tempoS)).font(fg(11.5, k, .semibold, mono: true))
                                .foregroundColor(volta.melhor == true ? CorG.verde
                                                 : volta.descarte != nil ? CorG.creme.opacity(0.45) : CorG.creme)
                                .strikethrough(volta.descarte != nil && volta.melhor != true)
                        }
                        Text(volta.melhor == true ? "melhor" : qcSinal(volta.deltaS, 2))
                            .font(fg(8.5, k, mono: true)).foregroundColor(cor(volta))
                    }
                    .padding(.bottom, 3 * k)
                    .overlay(Rectangle().fill(CorG.creme.opacity(0.07)).frame(height: max(0.5, 0.5 * k)), alignment: .bottom)
                }
            } else {
                Text("—").font(fg(8, k, mono: true)).foregroundColor(Cor.texto3)
            }
            Spacer(minLength: 0)
        }
        .padding(.horizontal, 7 * k)
        .lineLimit(1).minimumScaleFactor(0.7)
        .frame(maxWidth: .infinity, maxHeight: .infinity)
        .caixaOuro(k, fundo: 0.03)
    }

    /// tempo da volta em décimos, como o mockup: 159,96 s → «2:40,0» (arredonda os décimos antes; nunca «2:60,0»)
    static func tempo(_ s: Double?) -> String {
        guard let s, s.isFinite, s >= 0 else { return "—" }
        let d = Int((s * 10).rounded())
        return "\(d / 600):" + String(format: "%04.1f", Double(d % 600) / 10).replacingOccurrences(of: ".", with: ",")
    }

    /// tomS do mockup: ≤ 0 ganhou (verde), < 0,1 s quase igual (creme), senão perdeu (laranja)
    private func cor(_ v: Blocos.Stint.Volta) -> Color {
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
            ImagemDoCarro().opacity(estado?.codigo == "ao-vivo" ? 1 : 0.25)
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
                    let centro = p(a * kG, -l * kG)
                    ctx.fill(Path(CGRect(x: centro.x - w / 2, y: centro.y - w / 2, width: w, height: w)),
                             with: .color(Cor.ouro.opacity(0.14 + 0.76 * int)))
                }
            }
            // fantasma: ponto creme pequeno ATRÁS da bolinha (o G da melhor passagem válida do trecho no mesmo ponto da pista)
            if let g = n?.ghost {
                let c = p(g.a * kG, -g.l * kG), rr = 2 * s
                let bola = Path(ellipseIn: CGRect(x: c.x - rr, y: c.y - rr, width: 2 * rr, height: 2 * rr))
                ctx.fill(bola, with: .color(CorG.creme))
                ctx.stroke(bola, with: .color(Color(red: 2 / 255, green: 3 / 255, blue: 10 / 255).opacity(0.85)), lineWidth: 0.6 * s)
            }
            if let v = n?.vivo {
                let c = p(v.a * kG, -v.l * kG), rr = 3.6 * s
                let cor = v.zeroOk == true ? (CorG.fase(fase) ?? CorG.creme) : CorG.alivio
                let bola = Path(ellipseIn: CGRect(x: c.x - rr, y: c.y - rr, width: 2 * rr, height: 2 * rr))
                ctx.fill(bola, with: .color(cor))
                ctx.stroke(bola, with: .color(.white), lineWidth: 0.7 * s)
            }
            // letter-spacing só onde o mockup põe (ACEL, FREIO)
            func texto(_ t: String, _ x: Double, _ y: Double, _ tam: Double, _ cor: Color, _ ancora: UnitPoint, _ esp: Double = 0) {
                ctx.draw(Text(t).font(.system(size: tam * s)).tracking(esp * s).foregroundColor(cor), at: p(x, y), anchor: ancora)
            }
            // mesma disposição da TV do navegador (desenharNuvem). Flávio 07/11 ~11h20: saíram «FORÇA G», o rótulo do trecho
            // («<trecho> · N passagens») e a legenda do fantasma; o cérebro segue mandando rotulo/semFantasma, a tela não escreve.
            texto("ACEL", 0, -38.5, 6, CorG.acel.opacity(0.85), .bottom, 0.6)
            texto("FREIO", 0, 44.5, 6, CorG.freio.opacity(0.85), .bottom, 0.6)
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
        let agoraX = melhorL + folga, agoraL = tam.width - agoraX
        let raio = min(3 * k, melhorL / 2)
        // fundo: faixa da MELHOR em verde (07/11, Flávio: «coloca o fundo da faixa da melhor volta verde»); agora em cinza
        ctx.fill(Path(roundedRect: CGRect(x: melhorX, y: 0, width: melhorL, height: tam.height), cornerRadius: raio),
                 with: .color(CorG.melhor.opacity(0.30)))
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
        passagem(b?.melhor, melhorX, melhorL, risco: CorG.texto)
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

    var body: some View {
        VStack(alignment: .leading, spacing: 5 * k) {
            Text(nomeCurto).font(fg(9, k, .bold, mono: true)).foregroundColor(CorG.rot)
                .lineLimit(1).minimumScaleFactor(0.5)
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
            Text(rotulo).font(fg(7, k, .bold, mono: true)).foregroundColor(CorG.rot)
            HStack(alignment: .firstTextBaseline, spacing: 6 * k) {
                Text(numero(agora)).font(fg(15.4, k, .bold, mono: true)).foregroundColor(CorG.texto)
                Text(numero(melhor)).font(fg(11.2, k, .semibold, mono: true)).foregroundColor(CorG.melhor)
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

    /// barra da freada: largura FIXA na base 1280×720 (07/11 ~18h5x: «diminuir o tamanho da faixa [...] ela tem que ficar
    /// sempre igual»). Antes era 3 × o asfalto na escala da pista (mudava com a pista).
    /// 08/11 ~12h3x (Flávio: «dobre a largura da faixa vertical de frenagem»): 26 → 52.
    static let larguraBarraFixa: CGFloat = 52

    var body: some View {
        // barra da freada à ESQUERDA, de cima a baixo, largura fixa; a pista no resto. Números grandes da freada no canto
        // de cima à esquerda do mapa — o vazio entre a barra e o grampo da esquerda (foto do simulador 07/11 19h2x).
        GeometryReader { g in
            let lb = barraFreadaVisivel ? MapaGeral.larguraBarraFixa * k : 0
            HStack(spacing: 0) {
                BarraFreadaView(k: k, b: extra?.barraFreada)
                    .frame(width: lb, height: g.size.height)
                ZStack(alignment: .topTrailing) {
                    Canvas { ctx, tam in desenhar(ctx, tam) }
                    if barraFreadaVisivel {
                        NumerosFreadaView(k: k, b: extra?.barraFreada)
                            .padding(.leading, 8 * k).padding(.top, 8 * k)
                            .frame(maxWidth: .infinity, maxHeight: .infinity, alignment: .topLeading)
                    }
                    if quadro?.selo.codigo == "ao-vivo" {
                        Text("AO VIVO").font(fg(7, k, .bold, mono: true)).tracking(7 * 0.12 * k).foregroundColor(Cor.seloOn)
                            .padding(.horizontal, 7 * k).padding(.vertical, 3 * k)
                            .background(Capsule().fill(Cor.seloOn.opacity(0.12)))
                            .overlay(Capsule().stroke(Cor.seloOn.opacity(0.45), lineWidth: max(0.5, 0.5 * k)))
                            .padding(.top, 8 * k).padding(.trailing, 12 * k)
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
    private func enquadramento(_ pista: Pista) -> (Double, Double, Double, Double) {
        if let vb = pista.viewBoxTv, vb.count == 4 { return (vb[0], vb[1], vb[2], vb[3]) }
        let g = pista.pontos.filter { $0.count >= 2 }.map { pista.giro.aplicar($0[0], $0[1]) }
        let xs = g.map(\.0), ys = g.map(\.1)
        let x0 = (xs.min() ?? 0) - 36, y0 = (ys.min() ?? 0) - 36
        return (x0, y0, (xs.max() ?? 1) + 36 - x0, (ys.max() ?? 1) + 36 - y0)
    }

    private func escalaDoGiro(_ giro: Pista.Giro) -> Double {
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

    private func desenhar(_ ctx: GraphicsContext, _ tam: CGSize) {
        guard let pista, pista.pontos.count > 1 else { return }
        let giro = pista.giro
        let (x0, y0, w, h) = enquadramento(pista)
        let esc = min(tam.width / w, tam.height / h)
        let dx = (tam.width - w * esc) / 2 - x0 * esc
        let dy = (tam.height - h * esc) / 2 - y0 * esc
        let escGiro = escalaDoGiro(giro)
        let u = esc * escGiro   // 1 unidade do traçado na tela
        func p(_ x: Double, _ y: Double) -> CGPoint {
            let (gx, gy) = giro.aplicar(x, y)
            return CGPoint(x: gx * esc + dx, y: gy * esc + dy)
        }

        var tracado = Path()
        for (i, pt) in pista.pontos.enumerated() where pt.count >= 2 {
            if i == 0 { tracado.move(to: p(pt[0], pt[1])) } else { tracado.addLine(to: p(pt[0], pt[1])) }
        }
        tracado.closeSubpath()
        let caixa = tracado.boundingRect
        let cima = CGPoint(x: caixa.midX, y: caixa.minY), baixo = CGPoint(x: caixa.midX, y: caixa.maxY)
        // PISTA PREMIUM (08/11, painel p1fast-pista-acabamento-0145 item 1 = A; mockup ?proposta=premium): a pista vira uma
        // MAQUETE em relevo vista de cima, SEM inclinar — sombra no chão, parede lateral descendo até a placa, topo de
        // concreto, linha branca nas duas bordas, asfalto com grão e brilho acetinado, zebras do lado de fora das curvas.
        // Larguras em unidades do traçado (u), as mesmas do mockup; a luz vem de cima (sombra e parede descem na tela).
        desenharMaquete(ctx, tracado, pista, u, p, cima: cima, baixo: baixo)
        ctx.stroke(tracado, with: .color(.white.opacity(0.10)),
                   style: StrokeStyle(lineWidth: max(0.6, 0.4 * u), dash: [3 * u, 9 * u]))

        // linha de chegada: 2 riscos dourados (espaço do traçado)
        var largada = Path()
        for x in [407.0, 423.0] { largada.move(to: p(x, 695)); largada.addLine(to: p(x, 720)) }
        ctx.stroke(largada, with: .color(Cor.ouro), lineWidth: 1.5 * u)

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

        if let c = quadro?.carro {
            let centro = p(c.x, c.y)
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
    }

    // MARK: maquete premium (as camadas do script «PROPOSTA PREMIUM» do mockup, na mesma ordem)

    private func desenharMaquete(_ ctx: GraphicsContext, _ tracado: Path, _ pista: Pista, _ u: CGFloat,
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
        // 4) ZEBRAS do lado de fora das curvas fechadas
        for z in MapaGeral.zebras(pista.pontos) where z.count >= 2 {
            var linha = Path()
            for (m, q) in z.enumerated() {
                let pt = p(q.0, q.1)
                if m == 0 { linha.move(to: pt) } else { linha.addLine(to: pt) }
            }
            ctx.stroke(linha, with: .color(Color(hex: 0xF4F4F2)), style: StrokeStyle(lineWidth: 2.8 * u, lineCap: .butt))
            ctx.stroke(linha, with: .color(Color(hex: 0xD7262E)),
                       style: StrokeStyle(lineWidth: 2.8 * u, lineCap: .butt, dash: [3.2 * u, 3.2 * u]))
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

    /// ZEBRAS = a régua do mockup (08/11, medida no #track): trecho de curva fechada é giro > 0,42° por unidade num vão de
    /// ±4 pontos; a zebra corre a 12,3 unidades do meio, do lado de FORA (oposto ao lado para onde a curva gira); só trechos
    /// de 8 pontos ou mais. Sai da GEOMETRIA do desenho — enfeite, não dado da corrida. Pontos no espaço do traçado.
    static func zebras(_ pontos: [[Double]]) -> [[(Double, Double)]] {
        let P = pontos.filter { $0.count >= 2 }.map { ($0[0], $0[1]) }
        let n = P.count, W = 4, limite = 0.42 * Double.pi / 180, dist = 12.3
        guard n >= 3 * W else { return [] }
        func pt(_ j: Int) -> (Double, Double) { P[((j % n) + n) % n] }
        var lado = [Int](repeating: 0, count: n)
        for j in 0..<n {
            let a = pt(j - W), b = pt(j), c = pt(j + W)
            let h1 = atan2(b.1 - a.1, b.0 - a.0), h2 = atan2(c.1 - b.1, c.0 - b.0)
            var dh = h2 - h1
            while dh > .pi { dh -= 2 * .pi }
            while dh < -.pi { dh += 2 * .pi }
            let comp = max(hypot(c.0 - a.0, c.1 - a.1), 1e-9)
            if abs(dh) / comp > limite { lado[j] = dh > 0 ? -1 : 1 }
        }
        guard let j0 = lado.firstIndex(of: 0) else { return [] }   // pista fechada: começa num ponto sem zebra
        var saida: [[(Double, Double)]] = [], run: [(Double, Double)] = [], ladoRun = 0
        func fechar() { if run.count >= 8 { saida.append(run) }; run = []; ladoRun = 0 }
        for s in 0..<n {
            let j = (j0 + s) % n, L = lado[j]
            if L == 0 || (ladoRun != 0 && L != ladoRun) { fechar(); if L == 0 { continue } }
            let pa = pt(j - 1), pb = pt(j + 1)
            let dx = pb.0 - pa.0, dy = pb.1 - pa.1, m = max(hypot(dx, dy), 1e-9)
            let nx = -dy / m, ny = dx / m   // normal à DIREITA do sentido do traçado (y cresce para baixo)
            run.append((P[j].0 + nx * dist * Double(L), P[j].1 + ny * dist * Double(L))); ladoRun = L
        }
        fechar()
        return saida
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
    @State private var pisca = false

    var body: some View {
        VStack(spacing: 0) {
            HStack(spacing: 8 * k) {
                Text("POSIÇÃO NA PISTA").tracking(6.5 * 0.2 * k).foregroundColor(Cor.ouro.opacity(0.78))
                valor
                Spacer(minLength: 0)
                legenda
            }
            .font(fg(6.5, k, mono: true)).frame(height: 9 * k)
            Spacer(minLength: 0)
            GeometryReader { g in
                let largura = g.size.width
                ZStack(alignment: .leading) {
                    RoundedRectangle(cornerRadius: 7 * k)
                        .fill(LinearGradient(colors: [Color(hex: 0x5C616D), Color(hex: 0x42464E), Color(hex: 0x30353C)],
                                             startPoint: .top, endPoint: .bottom))
                        .overlay(RoundedRectangle(cornerRadius: 7 * k).stroke(CorG.creme.opacity(0.10), lineWidth: max(0.5, k)))
                        .padding(.vertical, 2 * k)
                    if let c = p?.carro {
                        if let gh = p?.ghost {
                            Circle().fill(CorG.creme).frame(width: 6 * k, height: 6 * k)
                                .overlay(Circle().stroke(Color(hex: 0x02030A, 0.85), lineWidth: k))
                                .opacity(gh.alem == true ? 0.55 : 1)
                                .position(x: x(gh.frac, largura), y: 9 * k)
                                .animation(.linear(duration: 0.2), value: gh.frac)
                        }
                        ZStack {
                            Circle().stroke(CorG.verde, lineWidth: 2.5 * k).frame(width: 28 * k, height: 28 * k)
                                .opacity(p?.verde != nil && pisca ? 1 : 0)
                            Circle().fill(CorG.fase(p?.fase) ?? CorG.creme).frame(width: 18 * k, height: 18 * k)
                                .overlay(Circle().stroke(.white.opacity(0.85), lineWidth: k))
                                .shadow(color: .black.opacity(0.6), radius: 3 * k)
                        }
                        .opacity(c.alem == true ? 0.55 : 1)
                        .position(x: x(c.frac, largura), y: 9 * k)
                        .animation(.linear(duration: 0.2), value: c.frac)
                    } else {
                        Text(p == nil ? "aguardando o carro na pista" : (p?.motivo ?? "sem posição"))
                            .font(fg(7, k, mono: true)).tracking(7 * 0.1 * k).foregroundColor(Cor.texto1.opacity(0.5))
                            .frame(maxWidth: .infinity)
                    }
                }
            }
            .frame(height: 18 * k)
            .opacity(parado ? 0.45 : 1)
            Spacer(minLength: 0)
            HStack {
                Text("esquerda"); Spacer(); Text("centro · largura da pista desenhada no mapa"); Spacer(); Text("direita")
            }
            .font(fg(6.5, k, mono: true)).tracking(6.5 * 0.08 * k).foregroundColor(Cor.texto1.opacity(0.5)).frame(height: 9 * k)
        }
        .lineLimit(1)
        .onReceive(Timer.publish(every: 0.25, on: .main, in: .common).autoconnect()) { _ in pisca.toggle() }
    }

    /// −1 borda esquerda … +1 borda direita → x na pílula
    private func x(_ frac: Double, _ largura: CGFloat) -> CGFloat { CGFloat(50 + frac * 50) / 100 * largura }

    private func fmtM(_ m: Double) -> String { String(format: "%.1f", abs(m)).replacingOccurrences(of: ".", with: ",") + " m" }

    private var valor: Text {
        guard let p, let c = p.carro else { return Text("") }
        var lado: String
        if c.lado == "centro" { lado = "no centro" } else {
            lado = (c.m.map { fmtM($0) + " " } ?? "") + (c.lado == "esquerda" ? "à esquerda" : "à direita")
            if c.alem == true { lado += " (fora do asfalto)" }
        }
        var t = Text("carro " + lado).foregroundColor(CorG.creme)
        if let v = p.verde {
            let nome = v.nome ?? "T\(Int(v.trecho ?? 0))"
            let ganho = String(format: "%.2f", v.ganhouS ?? 0).replacingOccurrences(of: ".", with: ",")
            t = t + Text(" · \(nome) melhor −\(ganho) s").foregroundColor(CorG.verde)
        }
        return t
    }

    @ViewBuilder private var legenda: some View {
        if let p, let g = p.ghost {
            let trecho = g.trecho.map { " " + ($0.nome ?? "T\($0.i ?? 0)") } ?? ""
            HStack(spacing: 3 * k) {
                Circle().fill(CorG.creme).frame(width: 5 * k, height: 5 * k)
                Text("fantasma = " + (g.como ?? "") + trecho + " (v\(g.volta ?? 0))")
            }
            .foregroundColor(Cor.texto1.opacity(0.62))
        } else if let p, p.carro != nil {
            Text("sem fantasma: " + (p.semFantasma ?? "falta uma volta válida fechada")).foregroundColor(Cor.texto1.opacity(0.62))
        }
    }
}

// MARK: - quadro das curvas

/// Colunas do quadro (QC do mockup): chave, rótulo, unidade, casas, bom (+1 maior é melhor, −1 menor é melhor, 0 só mostra)
private let QC: [(k: String, rot: String, un: String, c: Int, bom: Int)] = [
    ("entrada", "ENTRADA", "km/h", 0, 1), ("freadaM", "FREADA", "m da entrada", 0, 0), ("vmin", "MÍNIMA", "km/h", 0, 1),
    ("saida", "SAÍDA", "km/h", 0, 1), ("tempoS", "TEMPO", "s", 2, -1),
]

struct QuadroCurvas: View {
    let k: CGFloat
    let q: Blocos.Curvas?
    let plano: Blocos.Plano?
    let parado: Bool

    var body: some View {
        VStack(spacing: 0) {
            if let q {
                topo(q).opacity(parado ? 0.45 : 1)
                linhaPlano(q)
                cabecalho
                VStack(spacing: 0) {
                    ForEach(q.curvas, id: \.i) { c in LinhaCurva(k: k, c: c, perda: q.perda) }
                }
                .padding(.horizontal, 12 * k)
                .frame(maxHeight: .infinity)
                .opacity(parado ? 0.45 : 1)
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
        .background(LinearGradient(colors: [Color(hex: 0x0F1217), Color(hex: 0x0A0C10)], startPoint: .top, endPoint: .bottom))
        .clipShape(RoundedRectangle(cornerRadius: 10 * k))
    }

    private func rotulo(_ t: String) -> some View {
        Text(t.uppercased()).font(fg(7.5, k, .semibold)).tracking(7.5 * 0.22 * k).foregroundColor(CorG.rot)
    }

    private func filete() -> some View { Rectangle().fill(.white.opacity(0.11)).frame(height: max(1, k)) }

    private func celula<V: View>(_ rot: String, _ largura: CGFloat?, @ViewBuilder _ v: () -> V) -> some View {
        VStack(alignment: .leading, spacing: 3 * k) { rotulo(rot); v() }
            .frame(width: largura.map { $0 * k }, alignment: .leading)
    }

    @ViewBuilder private func topo(_ q: Blocos.Curvas) -> some View {
        let d = q.volta?.deltaAgoraS
        HStack(alignment: .bottom, spacing: 12 * k) {
            celula("Volta", 40) { Text(q.volta?.n.map(String.init) ?? "—").font(fg(20, k, .semibold)) }
            celula("Tempo", 108) { Text(qcRelogio(q.volta?.decorridoS)).font(fg(30, k, .light)) }
            celula("Δ vs melhor (aqui)", 112) {
                Text(d == nil ? "—" : qcSinal(d, 2)).font(fg(30, k, .light))
                    .foregroundColor(d == nil ? CorG.rot : d! <= 0 ? CorG.ganhou : CorG.perdeu)
            }
            celula("Velocidade", 86) { Text(q.kmh.map { "\(Int($0.rounded())) km/h" } ?? "—").font(fg(20, k, .semibold)) }
            celula("Última", 72) { Text(qcRelogio(q.ultimaS)).font(fg(20, k, .semibold)) }
            celula("Melhor", 72) { Text(qcRelogio(q.melhor?.tempoS)).font(fg(20, k, .semibold)).foregroundColor(CorG.ganhou) }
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
            Text(rot.uppercased()).font(fg(7.5, k, .semibold)).tracking(7.5 * 0.04 * k).foregroundColor(CorG.rot)
            Text(sub).font(fg(7, k, .semibold)).foregroundColor(CorG.rot)
        }
        .lineLimit(1).frame(maxWidth: .infinity, alignment: .trailing)
    }

    private func linhaVel(_ rot: String, _ todas: String, _ melhor: String) -> some View {
        HStack(alignment: .lastTextBaseline, spacing: 6 * k) {
            Text(rot.uppercased()).font(fg(7.5, k, .semibold)).tracking(7.5 * 0.04 * k).foregroundColor(CorG.rot)
                .frame(width: 18 * k, alignment: .leading)
            Text(todas).font(fg(16, k, .semibold)).foregroundColor(CorG.texto).frame(maxWidth: .infinity, alignment: .trailing)
            Text(melhor).font(fg(16, k, .semibold)).foregroundColor(CorG.ganhou).frame(maxWidth: .infinity, alignment: .trailing)
        }
    }

    /// qcPlano do mockup: plano do stint aprovado no celular × o que o carro fez
    @ViewBuilder private func linhaPlano(_ q: Blocos.Curvas) -> some View {
        HStack(spacing: 14 * k) {
            if let pl = plano {
                if !pl.tem {
                    rotulo("Plano do stint"); Text("nenhum plano gravado para este carro")
                } else {
                    let paradas = pl.paradas ?? []
                    let box = paradas.isEmpty ? "sem parada" : "box na " + paradas.map { String($0.volta) }.joined(separator: ", ")
                    let voltas = pl.voltas.map { "\($0) voltas" } ?? "voltas —"
                    if pl.deHoje != true {
                        rotulo("Último plano")
                        Text(diaCurto(pl.dia) + " · " + voltas + " · " + box)
                        Text("não é de hoje").italic().foregroundColor(CorG.rot)
                    } else {
                        rotulo("Plano")
                        (Text(voltas).fontWeight(.bold).foregroundColor(CorG.texto) + Text(" · " + box))
                        Text(onde(q, pl) + (pl.faltam.map { " · faltam \($0)" } ?? ""))
                        if let pp = pl.proximaParada {
                            (Text("box na volta \(pp.volta)").fontWeight(.bold).foregroundColor(CorG.agora)
                             + Text(pp.emVoltas == 1 ? " (próxima)" : " (em \(pp.emVoltas))"))
                                .foregroundColor(pp.emVoltas == 1 ? CorG.agora : CorG.ultimaTag)
                        } else if !paradas.isEmpty {
                            Text("sem parada pela frente")
                        }
                    }
                }
            } else {
                rotulo("Plano do stint"); Text("lendo…")
            }
            Spacer(minLength: 0)
        }
        .font(fg(8.5, k)).foregroundColor(CorG.ultimaTag)
        .padding(.horizontal, 17 * k).frame(height: 24 * k)
        filete()
    }

    private func diaCurto(_ dia: String?) -> String {
        guard let dia else { return "—" }
        return dia.split(separator: "-").reversed().prefix(2).joined(separator: "/")
    }

    private func onde(_ q: Blocos.Curvas, _ pl: Blocos.Plano) -> String {
        let de = pl.voltas.map { " de \($0)" } ?? ""
        if let n = q.volta?.n { return "volta \(n)" + de }
        return "feitas \(pl.feitas ?? 0)" + de
    }

    private var cabecalho: some View {
        VStack(spacing: 0) {
            HStack(spacing: 0) {
                rotulo("Curva").padding(.leading, 5 * k).frame(width: 150 * k, alignment: .leading)
                Spacer().frame(width: 46 * k)
                ForEach(QC, id: \.k) { col in
                    VStack(alignment: .trailing, spacing: 1 * k) {
                        rotulo(col.rot)
                        Text(col.un).font(fg(7.5, k, .semibold)).tracking(7.5 * 0.12 * k).foregroundColor(CorG.un)
                    }
                    .padding(.trailing, 42 * k)
                    .frame(maxWidth: .infinity, alignment: .trailing)
                }
            }
            .padding(.horizontal, 12 * k).frame(height: 32 * k)
            filete()
        }
    }

    @ViewBuilder private func linhaPerda(_ q: Blocos.Curvas) -> some View {
        filete()
        HStack(spacing: 14 * k) {
            if let pd = q.perda, let frase = pd.frase {
                Text("ONDE MAIS PERDEU · VOLTA \(pd.volta ?? 0)").font(fg(7.5, k, .semibold)).tracking(7.5 * 0.22 * k).foregroundColor(CorG.perdeu)
                let corte = frase.firstIndex(of: ":") ?? frase.endIndex
                (Text(String(frase[..<corte])).fontWeight(.bold).foregroundColor(CorG.texto) + Text(String(frase[corte...])))
            } else {
                Text("ONDE MAIS PERDEU").font(fg(7.5, k, .semibold)).tracking(7.5 * 0.22 * k).foregroundColor(CorG.perdeu)
                Text(q.refVolta != nil ? "nenhuma curva perdeu para a melhor na última volta válida" : "aguardando uma volta válida")
                    .italic().foregroundColor(CorG.rot)
            }
            Spacer(minLength: 0)
        }
        .font(fg(8.5, k)).foregroundColor(CorG.ultimaTag)
        .padding(.horizontal, 17 * k).frame(height: 24 * k)
    }

    @ViewBuilder private func pe(_ q: Blocos.Curvas) -> some View {
        filete()
        VStack(alignment: .leading, spacing: 3 * k) {
            HStack(spacing: 12 * k) {
                // 07/11 (erro 2): MELHOR de cada linha = a melhor passagem VÁLIDA daquela curva (igual à TV do navegador)
                (Text("MELHOR").fontWeight(.bold).foregroundColor(CorG.melhor) + Text(" = sua melhor passagem válida em cada curva · ")
                 + Text("ÚLTIMA").fontWeight(.bold).foregroundColor(CorG.texto) + Text(" = passagem mais recente · diferença = última − melhor"))
                HStack(spacing: 4 * k) {
                    Rectangle().fill(CorG.acel).frame(width: 10 * k, height: 2 * k); Text("acelera")
                    Rectangle().fill(CorG.freio).frame(width: 10 * k, height: 2 * k).padding(.leading, 8 * k); Text("freia")
                }
            }
            HStack(spacing: 0) {
                Spacer(minLength: 0)
                somaIdeal(q)
            }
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

    var body: some View {
        let agora = c.estado == "agora"
        let barra: Color? = agora ? CorG.agora : (c.maisPerdeu == true ? CorG.perdeu : nil)
        HStack(spacing: 0) {
            VStack(alignment: .leading, spacing: 3 * k) {
                Text(c.nome.uppercased()).font(fg(11, k, .bold)).tracking(11 * 0.05 * k)
                    .foregroundColor(c.estado == "aguardando" ? CorG.aguardando : CorG.texto).lineLimit(2).minimumScaleFactor(0.8)
                sub.font(fg(8.5, k)).foregroundColor(agora ? CorG.agora : CorG.rot)
            }
            .padding(.leading, 5 * k).frame(width: 150 * k, alignment: .leading)
            VStack(alignment: .leading, spacing: 3 * k) {
                // .qc-tag i do mockup NÃO tem text-transform: «Melhor», «Última», «Ao vivo»
                Text("Melhor").foregroundColor(CorG.melhor.opacity(0.8)).frame(height: 17 * k)
                Text(c.aoVivo == true ? "Ao vivo" : "Última").foregroundColor(c.aoVivo == true ? CorG.agora : CorG.ultimaTag).frame(height: 17 * k)
            }
            .font(fg(7.5, k, .bold)).tracking(7.5 * 0.18 * k)
            .frame(width: 46 * k, alignment: .leading)
            ForEach(Array(QC.enumerated()), id: \.offset) { i, col in coluna(i, col) }
        }
        .frame(maxHeight: .infinity)
        .background(agora ? LinearGradient(stops: [.init(color: CorG.agora.opacity(0.11), location: 0),
                                                     .init(color: CorG.agora.opacity(0.035), location: 0.45),
                                                     .init(color: CorG.agora.opacity(0), location: 0.8)],
                                             startPoint: .leading, endPoint: .trailing) : nil)
        .overlay(alignment: .leading) {
            if let barra {
                RoundedRectangle(cornerRadius: k).fill(barra).frame(width: 2 * k).padding(.vertical, 7 * k)
                    .shadow(color: agora ? CorG.agora.opacity(0.55) : .clear, radius: 4 * k).offset(x: -12 * k)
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
                .frame(height: 2 * k)
            } else {
                Rectangle().fill(.white.opacity(0.065)).frame(height: max(0.5, 0.5 * k))
            }
        }
    }

    private var sub: Text {
        var s: String
        if c.estado == "agora" {
            s = "passando agora" + (c.aoVivo == true ? " · ao vivo" : c.ultimaVolta.map { " · volta \($0)" } ?? "")
        } else if c.ultima != nil {
            s = "volta \(c.ultimaVolta.map(String.init) ?? "—")" + (c.ehRef == true ? " · é a referência" : "")
        } else { s = "aguardando" }
        var t = Text(s)
        if c.maisPerdeu == true, let pd = perda { t = t + Text(" · mais perdeu na volta \(pd.volta ?? 0)").foregroundColor(CorG.perdeu) }
        return t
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
        return VStack(alignment: .trailing, spacing: 3 * k) {
            HStack(alignment: .firstTextBaseline, spacing: 0) {
                Text(qcN(m, col.c)).font(fg(11.5, k, m == nil ? .regular : .medium)).foregroundColor(m == nil ? CorG.un : CorG.melhor)
                Spacer().frame(width: 36 * k)
            }
            .frame(height: 17 * k)
            HStack(alignment: .firstTextBaseline, spacing: 0) {
                Text(qcN(u, col.c)).font(fg(14.5, k, u == nil ? .regular : .semibold)).foregroundColor(u == nil ? CorG.un : CorG.texto)
                Text(dt).font(fg(chip ? 7.5 : 9.5, k, .bold)).tracking(chip ? 7.5 * 0.14 * k : 0).foregroundColor(cor)
                    .frame(width: 36 * k, alignment: .trailing)
            }
            .frame(height: 17 * k)
        }
        .padding(.trailing, 6 * k)
        .frame(maxWidth: .infinity, alignment: .trailing)
    }
}

// MARK: - volta inteira · velocidade (faixa de baixo)

struct FaixaVolta: View {
    let k: CGFloat
    let f: Blocos.Faixa?
    let parado: Bool

    // FX do mockup: largura 200 × altura 100; velocidade V0–V1, freadas melhor FM, atual FA, diferença D
    private static let W = 200.0, V0 = 2.0, V1 = 54.0, FM0 = 57.5, FM1 = 61.0, FA0 = 62.5, FA1 = 66.0, D0 = 70.0, D1 = 96.0
    private static let lo = 60.0, hi = 180.0

    var body: some View {
        VStack(alignment: .leading, spacing: 4 * k) {
            cabecalho.frame(height: 20 * k).opacity(parado ? 0.45 : 1)
            if let f {
                nomes(f).frame(height: 11 * k)
                Canvas { ctx, tam in desenhar(ctx, tam, f) }.opacity(parado ? 0.45 : 1)
                pe(f)
            } else {
                Text("AGUARDANDO A 1ª VOLTA").font(fg(8, k, mono: true)).tracking(8 * 0.1 * k)
                    .foregroundColor(Cor.texto1.opacity(0.4)).frame(maxWidth: .infinity, maxHeight: .infinity)
            }
        }
        .lineLimit(1)
        .padding(.top, 9 * k).padding(.horizontal, 14 * k).padding(.bottom, 7 * k)
        .frame(maxWidth: .infinity, maxHeight: .infinity, alignment: .topLeading)
        .caixaOuro(k)
    }

    private func fxS(_ x: Double) -> String {
        (x > 0 ? "+" : x < 0 ? "−" : "") + String(format: "%.2f", abs(x)).replacingOccurrences(of: ".", with: ",") + " s"
    }

    private var cabecalho: some View {
        HStack(alignment: .center, spacing: 8 * k) {
            Text("VOLTA INTEIRA · VELOCIDADE").font(fg(9.5, k, mono: true)).tracking(9.5 * 0.22 * k).foregroundColor(Cor.ouro.opacity(0.78))
            if let f {
                let quem = (f.atual.map { "v\($0.n)" } ?? "fora da volta")
                    + (f.melhor.map { " × melhor válida v\($0.n) " + tempoVolta($0.tempoS) } ?? " · sem volta válida ainda (aquecimento não conta)")
                Text(quem).font(fg(10.5, k, mono: true)).tracking(10.5 * 0.04 * k).foregroundColor(Cor.texto1.opacity(0.62))
                Spacer(minLength: 0)
                if let d = f.deltaAgoraS {
                    Text("Δ " + fxS(d)).font(fg(15, k, mono: true)).foregroundColor(d <= 0 ? CorG.verde : CorG.laranja)
                }
            } else { Spacer(minLength: 0) }
        }
    }

    private func nomes(_ f: Blocos.Faixa) -> some View {
        GeometryReader { g in
            ForEach(Array(f.curvas.enumerated()), id: \.offset) { _, c in
                let meio = (c.de + (c.ate >= c.de ? c.ate : c.ate + 1)) / 2
                Text(nomeCurto(c.nome)).font(fg(7.5, k, mono: true)).tracking(7.5 * 0.12 * k).foregroundColor(Cor.texto1.opacity(0.55))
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
        HStack(spacing: 14 * k) {
            item(CorG.acel, "atual"); item(CorG.freio, "freando"); item(Cor.ouro, "melhor e freadas" + (f.casaM.map { " (casa \(Int($0.rounded())) m)" } ?? ""))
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
            Text("60–180 KM/H · GPS RACEBOX").foregroundColor(Cor.ouro.opacity(0.7))
        }
        .font(fg(8, k, mono: true)).tracking(8 * 0.12 * k).foregroundColor(Cor.texto1.opacity(0.55))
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
        func freadas(_ fr: [Blocos.Faixa.Freada]?, _ y0: Double, _ y1: Double, _ cor: Color) {
            for z in fr ?? [] {
                let x0 = z.de * W, x1 = max(z.ate, z.de) * W
                ctx.fill(retangulo(x0, y0, max(0.8, x1 - x0), y1 - y0), with: .color(cor))
            }
        }
        if let m = f.melhor {
            linha(m.kmh, 0, n - 1, Cor.ouro.opacity(0.8), 1.4 * k)
            freadas(m.freadas, Self.FM0, Self.FM1, Cor.ouro.opacity(0.75))
        }
        if let a = f.atual {
            let ate = a.ate ?? (n - 1)
            linha(a.kmh, 0, ate, CorG.acel, 1.9 * k)
            for z in a.freadas ?? [] {   // por cima da azul, o trecho da freada em vermelho
                linha(a.kmh, Int(floor(z.de * Double(n))), min(ate, Int(floor(z.ate * Double(n)))), CorG.freio, 1.9 * k)
            }
            freadas(a.freadas, Self.FA0, Self.FA1, CorG.freio.opacity(0.9))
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
