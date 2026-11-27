// TelaCambio.swift — visão CÂMBIO do app da Apple TV (26/11/2026 ~21h38, Flávio: «vamos criar uma aba câmbio, para a gente poder
// analisar o comportamento do câmbio ao longo das voltas no autódromo [...] mantenha o gráfico do lado esquerdo [...] em cima do vídeo
// dele andando, e no resto da tela, no mesmo padrão, no mesmo tamanho que você já tem nas outras telas»).
// À esquerda a coluna do piloto (VisionComPiloto, a MESMA da FT470 Vision — TelaVisoes chama .comColunaDoPiloto). Aqui só DESENHA o
// pacoteCambio() de web/command-box/cerebro/cerebro-tv-visoes.js (a conta da redução mora em cambio-reducoes.js) — o mesmo que a TV
// do navegador desenha (htmlCambio): a última redução na cor do envelope dele (regra de 26/11 ~22h55: verde de 85% do limite até o
// limite, amarelo abaixo de 85%, vermelho acima do limite), a marcha, o MESMO conta-giros da Vision (MostradorVision) com as faixas
// do envelope, a barra do envelope com cada redução da sessão, as reduções mais novas e, volta a volta, a marcha na mínima de cada
// curva na cor da redução feita para ela. Nenhuma conta aqui; sem amostra = o aviso do cérebro. Texto de faixa: pela COR (porCor).

import SwiftUI

/// As três cores do envelope (as mesmas COR_ENV da TV do navegador = as cores das faixas da Vision).
enum CorEnvelope {
    static func de(_ cor: String?) -> Color {
        switch cor {
        case "verde": return CorFaixa.otima
        case "amarelo": return CorFaixa.atencao
        case "vermelho": return CorFaixa.risco
        default: return Cor.texto1.opacity(0.35)
        }
    }
    /// o tom claro do número em cima do fundo escuro (texto do pico, do chip)
    static func texto(_ cor: String?) -> Color {
        switch cor {
        case "verde": return Color(red: 0x7F / 255, green: 0xE0 / 255, blue: 0xB0 / 255)
        case "amarelo": return Color(red: 0xF7 / 255, green: 0xC7 / 255, blue: 0x74 / 255)
        case "vermelho": return Color(red: 1, green: 0x8A / 255, blue: 0x8C / 255)
        default: return Cor.texto3
        }
    }
}

struct TelaCambio: View {
    let cambio: Cambio?
    /// o canto de cima à direita que o selo AO VIVO/REPLAY ocupa: o cabeçalho não passa por baixo dele
    @Environment(\.cantoDoSelo) private var cantoDoSelo

    var body: some View {
        ZStack(alignment: .topLeading) {
            Cor.fundo.ignoresSafeArea()
            if let c = cambio { conteudo(c) } else { AguardandoVisao(titulo: "Câmbio") }
        }
        .foregroundColor(Cor.texto1)
    }

    private func conteudo(_ c: Cambio) -> some View {
        GeometryReader { g in
            // a grade da Vision: 6 colunas do mesmo tamanho (TelaMotor) — marcha (1), conta-giros (1) e o envelope (4)
            let largura = max(0, g.size.width - 8 - 28)
            let col = (largura - CGFloat(TelaMotor.colunas - 1) * TelaMotor.vao) / CGFloat(TelaMotor.colunas)
            let cartao = col - 2 * TelaMotor.folgaCartao
            let alturaDesenho = min(140, max(80, 1.5 * (cartao / 2 - 26) + 40))
            VStack(alignment: .leading, spacing: 14) {
                CabecalhoVisao(titulo: c.nome, sub: [c.injecao] + (c.temFonte ? [fonteTexto(c)] : []))
                    .padding(.trailing, cantoDoSelo)
                if let t = c.semFonteTexto { AvisoVisao(texto: t) } else if let t = c.semMarchaTexto { AvisoVisao(texto: t) }
                FaixaUltimaReducao(c: c)
                HStack(alignment: .top, spacing: TelaMotor.vao) {
                    CartaoMarcha(c: c).frame(width: col)
                    if let rpm = c.rpm {
                        MostradorVision(c: rpm, vivo: c.vivo, alturaDesenho: alturaDesenho).frame(width: col)
                    }
                    CartaoEnvelope(c: c).frame(width: 4 * col + 3 * TelaMotor.vao)
                }
                .fixedSize(horizontal: false, vertical: true)
                HStack(alignment: .top, spacing: 30) {
                    TabelaReducoes(c: c).frame(width: largura * 0.53, alignment: .leading)
                    TabelaVoltaAVolta(c: c).frame(maxWidth: .infinity, alignment: .leading)
                }
                if let n = [c.cadenciaTexto, c.envelope.nota].compactMap({ $0 }).joined(separator: " · ") as String?, !n.isEmpty {
                    NotaVisao(texto: n)
                }
                Spacer(minLength: 0)
            }
            .padding(.leading, 8).padding(.trailing, 28).padding(.vertical, 22)
        }
    }

    private func fonteTexto(_ c: Cambio) -> String {
        var t = "\(c.amostras) amostras"
        if let f = c.fonte { t += " de " + f }
        if let s = c.ultimaHaS { t += (c.vivo ? " · última há " : " · parou há ") + numBR(s, casas: 1) + " s" }
        return t
    }
}

// 22/11 item D (painel p1fast-desempenho-appletv-1241): a tela só se refaz quando o DADO dela muda.
extension TelaCambio: Equatable {
    nonisolated static func == (a: TelaCambio, b: TelaCambio) -> Bool { MainActor.assumeIsolated { a.cambio == b.cambio } }
}

/// Fundo dos cartões (o mesmo do MostradorVision: degradê escuro, fio claro, canto 12).
private struct FundoCartao: View {
    var body: some View {
        ZStack {
            RoundedRectangle(cornerRadius: 12)
                .fill(LinearGradient(colors: [Color(red: 20 / 255, green: 25 / 255, blue: 38 / 255).opacity(0.92),
                                              Color(red: 9 / 255, green: 11 / 255, blue: 19 / 255).opacity(0.92)], startPoint: .top, endPoint: .bottom))
            RoundedRectangle(cornerRadius: 12).stroke(Cor.texto1.opacity(0.07), lineWidth: 1)
        }
    }
}

/// Rótulo de cartão (o do MostradorVision: 14, médio, espaçado, claro a 55%).
private func rotuloCartao(_ t: String) -> some View {
    Text(t.uppercased()).font(.system(size: 14, weight: .medium)).tracking(1.4).foregroundColor(Cor.texto1.opacity(0.55))
        .lineLimit(2).minimumScaleFactor(0.8)
}

/// A ÚLTIMA redução na cor do envelope (slot fixo: com redução ou sem, a grade não pula) — a .tvc-faixa da TV do navegador.
struct FaixaUltimaReducao: View {
    let c: Cambio
    var body: some View {
        let u = c.ultima, cor = u?.cor
        let f = c.envelope.porCor
        HStack(spacing: 14) {
            Circle().fill(u == nil ? Cor.texto1.opacity(0.2) : CorEnvelope.de(cor)).frame(width: 11, height: 11)
                .shadow(color: u == nil ? .clear : CorEnvelope.de(cor).opacity(0.8), radius: 6)
            if let u {
                Text("ÚLTIMA REDUÇÃO").font(.system(size: 16, weight: .semibold)).tracking(1.6).foregroundColor(Cor.texto1.opacity(0.62)).fixedSize()
                Text(u.resumo).font(.system(size: 19)).foregroundColor(cor == "vermelho" ? Color(red: 1, green: 0.89, blue: 0.89) : Cor.texto1.opacity(0.85))
                Spacer(minLength: 8)
                Text("pico " + u.picoTexto + " rpm · " + u.pctTexto + " do limite")
                    .font(.system(size: 20, weight: cor == "vermelho" ? .semibold : .regular, design: .monospaced))
                    .foregroundColor(CorEnvelope.texto(cor)).fixedSize()
            } else {
                Text(textoSemReducao(f))
                    .font(.system(size: 18)).foregroundColor(Cor.texto3)
                Spacer(minLength: 0)
            }
        }
        .lineLimit(1).minimumScaleFactor(0.7)
        .padding(.horizontal, 18)
        .frame(height: 46)
        .background(ZStack {
            RoundedRectangle(cornerRadius: 10).fill(cor == "vermelho" ? Color(red: 90 / 255, green: 14 / 255, blue: 18 / 255).opacity(0.72)
                : cor == "amarelo" ? Color(red: 60 / 255, green: 40 / 255, blue: 10 / 255).opacity(0.55)
                : Color(red: 10 / 255, green: 13 / 255, blue: 22 / 255).opacity(0.6))
            RoundedRectangle(cornerRadius: 10).stroke(cor == nil ? Cor.texto1.opacity(0.06) : CorEnvelope.de(cor).opacity(cor == "vermelho" ? 0.8 : 0.5), lineWidth: 1)
        })
    }

    /// O slot sem redução: o estado da fonte + o envelope em rpm. Em partes: numa expressão só (soma de textos com ternários) o
    /// compilador do Swift desiste («unable to type-check this expression in reasonable time», build de 26/11 22:13).
    private func textoSemReducao(_ f: Cambio.PorCor) -> String {
        let estado: String
        if !c.temFonte { estado = "Aguardando o motor" } else if !c.temMarcha { estado = "Sem a marcha da central" } else { estado = "Nenhuma redução medida ainda" }
        let verde: String = f.verde
        let amarelo: String = f.amarelo
        let vermelho: String = f.vermelho
        return estado + " · envelope: verde " + verde + " · amarelo " + amarelo + " · vermelho " + vermelho + " rpm"
    }
}

/// Cartão da MARCHA de agora (a que a central informa): número grande; neutro = «N»; sem leitura = «—».
private struct CartaoMarcha: View {
    let c: Cambio
    var body: some View {
        VStack(spacing: 2) {
            rotuloCartao("Marcha").frame(maxWidth: .infinity, minHeight: 36, maxHeight: 36, alignment: .topLeading)
            Spacer(minLength: 0)
            Text(c.marcha.valor.map { String(Int($0.rounded())) } ?? (c.marcha.neutro ? "N" : "—"))
                .font(.system(size: 110, weight: .ultraLight).monospacedDigit())
                .foregroundColor(c.marcha.valor == nil && !c.marcha.neutro ? Cor.texto3 : (c.vivo ? Cor.texto1 : CorMost.apagado))
                .lineLimit(1).minimumScaleFactor(0.5)
            Spacer(minLength: 0)
            Text(c.marcha.n > 0 ? (c.marcha.neutro ? "neutro" : "pela central") : "sem leitura")
                .font(.system(size: 14)).foregroundColor(Cor.texto1.opacity(0.45))
        }
        .padding(.horizontal, TelaMotor.folgaCartao).padding(.vertical, 10)
        .frame(maxHeight: .infinity)
        .background(FundoCartao())
    }
}

/// Cartão do ENVELOPE DE REDUÇÃO: a barra âmbar/verde/vermelha do limite dele (amarelo abaixo de 85%, verde de 85% até o limite,
/// vermelho acima), o traço do limite, um ponto por redução da sessão (a última maior, com aro), a contagem por cor e a pior da sessão
/// — o svgEnvelope da TV do navegador.
private struct CartaoEnvelope: View {
    let c: Cambio
    var body: some View {
        let k = c.contagem, f = c.envelope.porCor
        VStack(alignment: .leading, spacing: 6) {
            rotuloCartao("Envelope de redução · pico de rotação logo depois de reduzir")
                .frame(maxWidth: .infinity, minHeight: 36, maxHeight: 36, alignment: .topLeading)
            Canvas { ctx, tam in desenhar(ctx, tam) }.frame(height: 112)
            HStack(spacing: 22) {
                legenda("verde", f.verde, k.verde)
                legenda("amarelo", f.amarelo, k.amarelo)
                legenda("vermelho", f.vermelho, k.vermelho)
                Spacer(minLength: 0)
            }
            .lineLimit(1).minimumScaleFactor(0.7)
            Group {
                if let p = c.pior {
                    (Text("Pior da sessão: ") + Text(p.picoTexto + " rpm · " + p.pctTexto).font(.system(size: 17, weight: .medium, design: .monospaced))
                        .foregroundColor(CorEnvelope.texto(p.cor)) + Text(" · " + p.marchaTexto + " · " + p.ondeTexto))
                } else {
                    Text("Nenhuma redução na sessão ainda.")
                }
            }
            .font(.system(size: 16)).foregroundColor(Cor.texto1.opacity(0.55)).lineLimit(1).minimumScaleFactor(0.7)
        }
        .padding(.horizontal, 14).padding(.vertical, 10)
        .frame(maxHeight: .infinity, alignment: .top)
        .background(FundoCartao())
    }

    private func legenda(_ cor: String, _ texto: String, _ n: Int) -> some View {
        HStack(spacing: 7) {
            Circle().fill(CorEnvelope.de(cor)).frame(width: 9, height: 9)
            Text(cor + " " + texto).font(.system(size: 15)).foregroundColor(Cor.texto1.opacity(0.55))
            Text(String(n)).font(.system(size: 17, design: .monospaced)).foregroundColor(Cor.texto1)
        }
    }

    private func desenhar(_ ctx: GraphicsContext, _ tam: CGSize) {
        let e = c.envelope, x0: CGFloat = 18, x1 = tam.width - 18, yb: CGFloat = 60
        func X(_ fr: Double) -> CGFloat { x0 + (x1 - x0) * CGFloat(max(0, min(1, fr))) }
        let op = c.vivo || c.temFonte ? 0.78 : 0.4
        for fx in e.faixas where fx.ate - fx.de >= 0.002 {
            ctx.fill(Path(CGRect(x: X(fx.de), y: yb, width: X(fx.ate) - X(fx.de), height: 13)), with: .color(CorEnvelope.de(fx.cor).opacity(op)))
        }
        // um ponto por redução da sessão, em 3 alturas para não se esconderem; a última maior, com aro
        for (i, p) in c.pontos.enumerated() where !p.ultima {
            guard let fr = p.frac else { continue }
            let y = 24 + CGFloat(i % 3) * 10
            ctx.fill(Path(ellipseIn: CGRect(x: X(fr) - 5.5, y: y - 5.5, width: 11, height: 11)), with: .color(CorEnvelope.de(p.cor).opacity(0.72)))
        }
        if let u = c.pontos.last, u.ultima, let fr = u.frac {
            let r: CGRect = CGRect(x: X(fr) - 9.5, y: 34 - 9.5, width: 19, height: 19)
            ctx.fill(Path(ellipseIn: r), with: .color(CorEnvelope.de(u.cor)))
            ctx.stroke(Path(ellipseIn: r), with: .color(Cor.texto1), lineWidth: 2.2)
        }
        // o LIMITE (rotação máxima do motor): traço claro atravessando a barra
        if let fl = e.fracLimite {
            var l = Path(); l.move(to: CGPoint(x: X(fl), y: yb - 10)); l.addLine(to: CGPoint(x: X(fl), y: yb + 23))
            ctx.stroke(l, with: .color(Cor.texto1), style: StrokeStyle(lineWidth: 2.6, lineCap: .round))
        }
        func rot(_ fr: Double?, _ t: String, forte: Bool = false, ancora: UnitPoint = .top) {
            guard let fr else { return }
            ctx.draw(Text(verbatim: t).font(.system(size: 16, weight: forte ? .semibold : .regular)).foregroundColor(Cor.texto1.opacity(forte ? 0.92 : 0.45)),
                     at: CGPoint(x: X(fr), y: yb + 28), anchor: ancora)
        }
        // as pontas da escala alinham pela borda da barra: centradas, metade do número saía do quadro («3.600»/«9.000» cortados na
        // foto do simulador de 26/11 22:18)
        rot(0, e.escalaTexto.first ?? "", ancora: .topLeading)
        rot(e.fracVerde, e.verdeDesdeTexto)
        rot(e.fracLimite, "limite " + e.limiteTexto, forte: true)
        rot(1, e.escalaTexto.last ?? "", ancora: .topTrailing)
    }
}

/// Chip do % do limite na cor do envelope (o .tvc-chip da TV do navegador).
private struct ChipLimite: View {
    let texto: String
    let cor: String?
    var body: some View {
        Text(texto).font(.system(size: 18, weight: .medium, design: .monospaced))
            .foregroundColor(CorEnvelope.texto(cor))
            .padding(.horizontal, 10).padding(.vertical, 2)
            .background(Capsule().fill(cor == nil ? Color.clear : CorEnvelope.de(cor).opacity(cor == "vermelho" ? 0.2 : 0.16)))
            .overlay(Capsule().stroke(cor == nil ? Cor.texto1.opacity(0.12) : CorEnvelope.de(cor).opacity(cor == "vermelho" ? 0.7 : 0.45), lineWidth: 1))
            .lineLimit(1).fixedSize()
    }
}

/// Linha de tabela das visões do câmbio (o desenho da TabelaVisao: fio de cima, 1ª coluna em destaque).
private struct LinhaTabela<Conteudo: View>: View {
    @ViewBuilder let conteudo: Conteudo
    var body: some View {
        HStack(spacing: 0) { conteudo }
            .frame(height: 34)
            .overlay(Rectangle().fill(Cor.filete).frame(height: 1), alignment: .top)
    }
}

private func cab(_ t: String, _ w: CGFloat?, centro: Bool = false) -> some View {
    Text(t).font(.system(size: 15, weight: .medium)).tracking(2).foregroundColor(Cor.texto3)
        .lineLimit(1).frame(width: w, alignment: centro ? .center : .leading)
        .frame(maxWidth: w == nil ? .infinity : nil, alignment: .leading)
}

private func cel(_ t: String, _ w: CGFloat?, forte: Bool = false, nome: Bool = false, centro: Bool = false, cor: Color = Cor.texto1) -> some View {
    Text(t).font(nome ? .system(size: 17) : .system(size: 21, weight: forte ? .semibold : .light).monospacedDigit())
        .foregroundColor(nome ? Cor.texto1.opacity(0.8) : cor).lineLimit(1).minimumScaleFactor(0.6)
        .frame(width: w, alignment: centro ? .center : .leading)
        .frame(maxWidth: w == nil ? .infinity : nil, alignment: .leading)
}

/// Título das duas tabelas: o nome no estilo .rotulo() e o complemento menor na mesma linha. O título inteiro em .rotulo() não
/// cabia na metade da tela («VOLTA A VOLTA · MARCHA NA MÍNIMA DE C…», foto do simulador 26/11 22:18). Altura fixa: as duas tabelas
/// lado a lado começam na mesma linha.
private func tituloTabela(_ nome: String, _ resto: String) -> some View {
    (Text(nome).font(.system(size: 22, weight: .medium)).tracking(4)
        + Text("  ·  " + resto).font(.system(size: 18)).tracking(1))
        .foregroundColor(Cor.texto3).lineLimit(1).minimumScaleFactor(0.7)
        .frame(height: 30, alignment: .leading)
}

/// As reduções mais novas: VOLTA · ONDE · MARCHA · KM/H · PICO · LIMITE (chip na cor).
private struct TabelaReducoes: View {
    let c: Cambio
    var body: some View {
        VStack(alignment: .leading, spacing: 0) {
            tituloTabela("REDUÇÕES", "as mais novas").padding(.bottom, 8)
            HStack(spacing: 0) {
                cab("VOLTA", 76); cab("ONDE", nil); cab("MARCHA", 116); cab("KM/H", 76); cab("PICO", 92); cab("LIMITE", 92)
            }
            .padding(.bottom, 6)
            ForEach(c.reducoes, id: \.seq) { r in
                LinhaTabela {
                    cel(r.voltaTexto, 76, forte: true)
                    cel(r.trecho ?? (r.volta == nil ? "antes da 1ª volta" : "—"), nil, nome: true)
                    cel(r.marchaTexto, 116)
                    cel(r.kmhTexto, 76)
                    cel(r.picoTexto, 92)
                    ChipLimite(texto: r.pctTexto, cor: r.cor).frame(width: 92, alignment: .leading)
                }
            }
            if c.reducoes.isEmpty {
                Text(c.temFonte ? "Nenhuma redução medida nesta sessão." : "Aguardando o motor.")
                    .font(.system(size: 19)).foregroundColor(Cor.texto3).padding(.top, 8)
            }
        }
    }
}

/// Volta a volta: a marcha na mínima de cada curva (linhas = curvas da pista, colunas = as últimas voltas) NA COR da redução feita
/// para a curva (chip; curva feita sem reduzir = número sem cor) e, embaixo, as reduções da volta (com quantas amarelas e vermelhas)
/// e a pior delas no chip da cor.
private struct TabelaVoltaAVolta: View {
    let c: Cambio
    var body: some View {
        let vv = c.voltaAVolta, w: CGFloat = 74
        VStack(alignment: .leading, spacing: 0) {
            tituloTabela("VOLTA A VOLTA", "marcha na mínima de cada curva").padding(.bottom, 8)
            HStack(spacing: 0) {
                cab("CURVA", nil)
                ForEach(vv.voltas, id: \.n) { v in
                    Text("V\(v.n)" + (v.emCurso ? " ·" : "")).font(.system(size: 15, weight: .medium)).tracking(2)
                        .foregroundColor(v.descarte == nil ? Cor.texto3 : Cor.texto3.opacity(0.6)).frame(width: w)
                }
            }
            .padding(.bottom, 6)
            if vv.voltas.isEmpty {
                Text(c.temFonte ? "Nenhuma volta com leitura do câmbio ainda." : "Aguardando o motor.")
                    .font(.system(size: 19)).foregroundColor(Cor.texto3).padding(.top, 8)
            } else {
                ForEach(vv.curvas, id: \.i) { cv in
                    LinhaTabela {
                        cel(cv.nome, nil, nome: true)
                        ForEach(Array(cv.marchas.enumerated()), id: \.offset) { _, m in
                            let txt: String = m?.marcha.map { "\($0)ª" } ?? "—"
                            if let cor = m?.cor {
                                ChipLimite(texto: txt, cor: cor).frame(width: w)
                            } else {
                                cel(txt, w, centro: true)
                            }
                        }
                    }
                }
                LinhaTabela {
                    cel("Reduções", nil, nome: true)
                    ForEach(vv.voltas, id: \.n) { v in
                        HStack(spacing: 5) {
                            Text(String(v.total)).font(.system(size: 21, weight: .light).monospacedDigit())
                            if v.amarelo > 0 { Text(String(v.amarelo)).font(.system(size: 15)).foregroundColor(CorEnvelope.texto("amarelo")) }
                            if v.vermelho > 0 { Text(String(v.vermelho)).font(.system(size: 15)).foregroundColor(CorEnvelope.texto("vermelho")) }
                        }
                        .frame(width: w)
                    }
                }
                .overlay(Rectangle().fill(Cor.ouro.opacity(0.3)).frame(height: 1), alignment: .top)
                LinhaTabela {
                    cel("Pior", nil, nome: true)
                    ForEach(vv.voltas, id: \.n) { v in
                        Group {
                            if let p = v.pior { ChipLimite(texto: p.pctTexto, cor: p.cor) } else { Text("—").font(.system(size: 21, weight: .light)) }
                        }
                        .frame(width: w)
                    }
                }
            }
        }
    }
}
