// TelaInicio.swift — PRIMEIRA tela do app da Apple TV (Flávio, 07/11/2026: «quando executar o aplicativo do TV Box, mostre a
// mesma primeira tela que está no cockpit TV, que tem a imagem do Celta com os botões grandes, para escolher onde entrar»).
// Espelho do menu do Command Box (_design-reference/menu-command-box.html, a home do p1box): foto do Bubi ao fundo com o
// mesmo véu, cabeçalho P1 FAST / COMMAND BOX / BUBI e cartões grandes. Os cartões são as VISÕES do cérebro (a mesma lista da
// coluna da direita: VISOES de web/command-box/cerebro/cerebro-tv-visoes.js) — escolher um abre o app naquela visão; o botão
// Menu/Voltar do controle volta para cá. A foto é a MESMA do p1box (_design-reference/bubi.jpg, ligada no project.yml).
// Medidas = as do menu web numa TV 1920×1080 (vh/vw convertidos; a Apple TV desenha 1920×1080 pontos).

import SwiftUI
import UIKit

/// Cores da identidade FAM Racing do menu web (:root de menu-command-box.html).
enum CorMenu {
    static let amarelo = Color(red: 0xD4 / 255, green: 0xFF / 255, blue: 0x00 / 255)
    static let verde = Color(red: 0x1E / 255, green: 0x7E / 255, blue: 0x2F / 255)
    static let escuro = Color(red: 6 / 255, green: 7 / 255, blue: 8 / 255)
    static let fundo = Color(red: 0x08 / 255, green: 0x09 / 255, blue: 0x0A / 255)
    static let cartao = Color(red: 16 / 255, green: 18 / 255, blue: 20 / 255).opacity(0.72)
    static let cartaoFoco = Color(red: 28 / 255, green: 31 / 255, blue: 34 / 255).opacity(0.9)
    static let texto = Color(red: 0xF4 / 255, green: 0xF6 / 255, blue: 0xF5 / 255)
    static let dim = Color(red: 0xAA / 255, green: 0xB0 / 255, blue: 0xAD / 255)
    static let faint = Color(red: 0x6B / 255, green: 0x71 / 255, blue: 0x6E / 255)
}

struct TelaInicio: View {
    @ObservedObject var modelo: ModeloTV
    let entrar: (String) -> Void
    @FocusState private var foco: String?

    /// Ícone de traço e frase de cada visão. A lista (id, nome, ordem) vem do cérebro; aqui só o que o cartão escreve.
    /// Visão nova sem linha aqui = cartão com ícone neutro e sem frase (nunca some).
    static let textos: [String: (icone: String, frase: String)] = [
        "geral": ("steeringwheel", "Pista, velocidade, frenagem e a volta acontecendo ao vivo."),
        "frenagem": ("chart.bar.xaxis", "Curva por curva, volta a volta: onde pisou, onde soltou, a força G e o resultado."),
        "motor": ("gauge.with.dots.needle.33percent", "Saúde do motor: leitura da injeção e trocas de marcha por volta."),
        "suspensao": ("car.side", "Pancadas por volta e os pontos da pista onde elas se repetem."),
        "equipamentos": ("sensor", "O Celta em 3D com o status de cada equipamento instalado, pelo dado que chega agora."),
    ]

    var body: some View {
        ZStack {
            FundoCelta()
            VStack(spacing: 0) {
                cabecalho
                Spacer(minLength: 0)
                cartoes
                Spacer(minLength: 0)
                rodape
            }
            .padding(.vertical, 48).padding(.horizontal, 88)   // área segura de TV: 4,4vh × 4,6vw
        }
        .ignoresSafeArea()
    }

    private var cabecalho: some View {
        HStack(alignment: .top) {
            VStack(alignment: .leading, spacing: 0) {
                Text("P1 FAST").font(.system(size: 18, weight: .heavy)).tracking(18 * 0.42)
                    .foregroundColor(CorMenu.amarelo)
                    .padding(.vertical, 6).padding(.leading, 16).padding(.trailing, 12)
                    .overlay(RoundedRectangle(cornerRadius: 6).stroke(CorMenu.amarelo.opacity(0.5), lineWidth: 1.5))
                (Text("COMMAND ").foregroundColor(CorMenu.texto) + Text("BOX").foregroundColor(CorMenu.amarelo))
                    .font(.system(size: 64, weight: .heavy)).tracking(-64 * 0.02)
                    .shadow(color: .black.opacity(0.78), radius: 12, y: 2)
                    .padding(.top, 18)
                Text("Escolha o que mostrar na TV do box").font(.system(size: 19)).foregroundColor(CorMenu.dim)
                    .shadow(color: .black.opacity(0.7), radius: 7, y: 1)
                    .padding(.top, 8)
            }
            Spacer(minLength: 24)
            VStack(alignment: .trailing, spacing: 0) {
                Text("BUBI").font(.system(size: 30, weight: .heavy)).tracking(30 * 0.06).foregroundColor(CorMenu.texto)
                    .shadow(color: .black.opacity(0.85), radius: 9, y: 2)
                Text("CELTA 1.4 · FAM RACING").font(.system(size: 15)).tracking(15 * 0.16).foregroundColor(CorMenu.faint)
                    .padding(.top, 6)
                Capsule().fill(LinearGradient(colors: [CorMenu.amarelo, .white, CorMenu.verde], startPoint: .leading, endPoint: .trailing))
                    .frame(width: 120, height: 4).padding(.top, 10)
            }
        }
    }

    private var cartoes: some View {
        HStack(spacing: 30) {
            ForEach(Array(modelo.visoes.enumerated()), id: \.element.id) { i, v in
                CartaoVisao(visao: v, icone: Self.textos[v.id]?.icone ?? "square.grid.2x2",
                            frase: Self.textos[v.id]?.frase ?? "", focado: foco == v.id, ordem: i) { entrar(v.id) }
                    .focused($foco, equals: v.id)
            }
            if modelo.visoes.isEmpty {
                Text(modelo.falha.map { "O app não abriu o cérebro: \($0)" } ?? "Carregando as visões…")
                    .font(.system(size: 26)).foregroundColor(Cor.seloEspera)
            }
        }
        .focusSection()
        .defaultFocus($foco, modelo.visoes.first?.id)
    }

    private var rodape: some View {
        HStack(alignment: .center) {
            HStack(spacing: 18) {
                HStack(spacing: 8) { Tecla(texto: "◀"); Tecla(texto: "▶"); Text("navegar") }
                HStack(spacing: 8) { Tecla(texto: "OK"); Text("abrir") }
                HStack(spacing: 8) { Tecla(texto: "MENU"); Text("volta para esta tela") }
            }
            .font(.system(size: 16)).foregroundColor(CorMenu.faint)
            Spacer(minLength: 16)
            // no lugar do endereço do p1box: o selo honesto da conexão (o app já está ouvindo o canal por trás)
            SeloCurto(selo: modelo.quadro?.selo)
        }
        .padding(.top, 22)
    }
}

/// Foto do Bubi + o véu do menu web (.fundo .foto/.grade/.streak/.veu), na mesma ordem de camadas.
struct FundoCelta: View {
    static let foto: UIImage? = Bundle.main.path(forResource: "bubi", ofType: "jpg").flatMap { UIImage(contentsOfFile: $0) }

    var body: some View {
        GeometryReader { g in
            ZStack {
                CorMenu.fundo
                if let f = Self.foto {
                    // background-size:cover; background-position:center right
                    Image(uiImage: f).resizable().aspectRatio(contentMode: .fill)
                        .frame(width: g.size.width, height: g.size.height, alignment: .trailing)
                        .clipped()
                        .saturation(1.05)
                }
                // .grade: riscos finos a 115°, quase invisíveis (textura de asfalto)
                Canvas { ctx, tam in
                    var p = Path()
                    let passo: CGFloat = 4, inclina = tam.height / tan(65 * .pi / 180)
                    var x: CGFloat = -inclina
                    while x < tam.width + inclina { p.move(to: CGPoint(x: x, y: tam.height)); p.addLine(to: CGPoint(x: x + inclina, y: 0)); x += passo }
                    ctx.stroke(p, with: .color(.white.opacity(0.018 * 0.5)), lineWidth: 1)
                }
                // .streak: luz amarela na cor do time, à direita
                RadialGradient(colors: [CorMenu.amarelo.opacity(0.10), .clear], center: UnitPoint(x: 0.82, y: 0.5),
                               startRadius: 0, endRadius: g.size.width * 0.3)
                // .veu: escurece topo/base e a esquerda; o carro respira no centro-direita
                LinearGradient(stops: [.init(color: CorMenu.escuro.opacity(0.82), location: 0),
                                       .init(color: CorMenu.escuro.opacity(0.12), location: 0.20),
                                       .init(color: CorMenu.escuro.opacity(0.12), location: 0.70),
                                       .init(color: CorMenu.escuro.opacity(0.92), location: 1)],
                               startPoint: .top, endPoint: .bottom)
                LinearGradient(stops: [.init(color: CorMenu.escuro.opacity(0.92), location: 0),
                                       .init(color: CorMenu.escuro.opacity(0.70), location: 0.36),
                                       .init(color: CorMenu.escuro.opacity(0.28), location: 0.66),
                                       .init(color: CorMenu.escuro.opacity(0.50), location: 1)],
                               startPoint: .leading, endPoint: .trailing)
                EllipticalGradient(colors: [.clear, CorMenu.escuro.opacity(0.5)], center: UnitPoint(x: 0.78, y: 0.38),
                                   startRadiusFraction: 0, endRadiusFraction: 0.75)
            }
        }
        .ignoresSafeArea()
    }
}

/// Cartão grande do menu (.card): vidro escuro, ícone amarelo em cima, título e frase embaixo; no foco sobe, cresce e
/// ganha a moldura amarela (o :focus do menu web, «bem visível de longe»).
struct CartaoVisao: View {
    let visao: Visao
    let icone: String
    let frase: String
    let focado: Bool
    let ordem: Int
    let acao: () -> Void
    @State private var apareceu = false

    var body: some View {
        Button(action: acao) {
            VStack(alignment: .leading, spacing: 0) {
                HStack(alignment: .top) {
                    Image(systemName: icone).font(.system(size: 46, weight: .light)).foregroundColor(CorMenu.amarelo)
                        .frame(width: 58, height: 58, alignment: .leading)
                    Spacer(minLength: 0)
                    // número da tecla no slot do selo (o mesmo número do botão da coluna da direita)
                    Text(visao.tecla).font(.system(size: 14, weight: .heavy)).tracking(14 * 0.12)
                        .foregroundColor(focado ? CorMenu.amarelo : CorMenu.dim)
                        .frame(width: 34, height: 34)
                        .overlay(Circle().stroke(focado ? CorMenu.amarelo.opacity(0.7) : .white.opacity(0.22), lineWidth: 1.5))
                }
                Spacer(minLength: 24)
                Text(visao.nome).font(.system(size: 30, weight: .heavy)).tracking(-30 * 0.01)
                    .foregroundColor(focado ? CorMenu.amarelo : CorMenu.texto)
                    .lineLimit(1).minimumScaleFactor(0.75)
                if !frase.isEmpty {
                    Text(frase).font(.system(size: 17)).foregroundColor(CorMenu.dim).lineSpacing(4)
                        .fixedSize(horizontal: false, vertical: true).padding(.top, 8)
                }
            }
            .padding(30)
            .frame(maxWidth: .infinity, minHeight: 330, maxHeight: 330, alignment: .topLeading)
            .background(
                ZStack {
                    RoundedRectangle(cornerRadius: 20).fill(.ultraThinMaterial)
                    RoundedRectangle(cornerRadius: 20).fill(focado ? CorMenu.cartaoFoco : CorMenu.cartao)
                    // ::after — brilho de cima
                    RoundedRectangle(cornerRadius: 20).fill(LinearGradient(stops: [.init(color: .white.opacity(0.06), location: 0),
                                                                                   .init(color: .clear, location: 0.3)],
                                                                           startPoint: .top, endPoint: .bottom))
                }
            )
            .overlay(RoundedRectangle(cornerRadius: 20).stroke(focado ? CorMenu.amarelo.opacity(0.85) : .white.opacity(0.10),
                                                               lineWidth: focado ? 3 : 1.5))
            .shadow(color: focado ? CorMenu.amarelo.opacity(0.18) : .clear, radius: 30)
            .shadow(color: .black.opacity(focado ? 0.6 : 0), radius: 30, y: 26)
            .scaleEffect(focado ? 1.035 : 1)
            .offset(y: focado ? -8 : (apareceu ? 0 : 18))
            .opacity(apareceu ? 1 : 0)
            .animation(.timingCurve(0.16, 1, 0.3, 1, duration: 0.35), value: focado)
        }
        .buttonStyle(EstiloSemPlaca())
        .onAppear {
            // @keyframes surge do menu web: um cartão depois do outro
            withAnimation(.timingCurve(0.16, 1, 0.3, 1, duration: 0.5).delay(0.05 + 0.07 * Double(ordem))) { apareceu = true }
        }
    }
}

/// Tecla desenhada do rodapé (.dica .tecla).
struct Tecla: View {
    let texto: String
    var body: some View {
        Text(texto).font(.system(size: 14, weight: .bold)).foregroundColor(CorMenu.dim)
            .padding(.horizontal, 8).frame(minWidth: 30, minHeight: 30)
            .overlay(RoundedRectangle(cornerRadius: 7).stroke(.white.opacity(0.22), lineWidth: 1.5))
    }
}
