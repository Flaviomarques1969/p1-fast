// TelaVisoes.swift — a tela inteira do app da Apple TV com as VISÕES (Flávio, 07/11/2026 ~02h25: «coloque os botões ali do
// lado direito, que a gente possa navegar, quando muda o botão lá, clica no botão, a gente muda aqui [...] a visão que a
// gente está olhando» — e «implemente lá na TV Box, no app no Apple TV»).
// Mesma navegação da TV do navegador (mockup ?tv=1): conteúdo à esquerda, coluna de botões no extremo DIREITO, a visão
// aberta marcada em ouro. No controle remoto: deslizar até o botão e apertar. A lista dos botões vem do cérebro
// (VISOES de web/command-box/cerebro/cerebro-tv-visoes.js); as telas só DESENHAM o pacote pronto de cada visão.

import SwiftUI

struct TelaRaiz: View {
    @ObservedObject var modelo: ModeloTV
    static let margemLado: CGFloat = 0.046   // 4,6% da largura de cada lado (88 px em 1920), igual à TelaInicio

    var body: some View {
        // IGUAL à TV do navegador (escalar() do mockup, 07/11): escala e = min(W / (1280 + 132), H / 720); a coluna das visões
        // tem 132·e no extremo direito e a visão recebe o resto (a visão geral desenha 1280×720·e nele). Larguras FIXAS:
        // com largura flexível a coluna andava na Frenagem (foto do simulador, 07/11) e os botões pulavam ao trocar de visão.
        // ÁREA SEGURA DA TV (07/11 ~18h5x, Flávio: «a tela [...] tá perdendo conteúdo pra esquerda e pra direita»): a TV do box
        // corta as bordas (overscan). Todo o conteúdo fica dentro de MARGEM_LADO de cada lado — a mesma margem da tela inicial
        // (TelaInicio: 88 px em 1920 = 4,6%); só o fundo vai até a borda. Em cima e embaixo a proporção 1412×720 já deixa folga.
        GeometryReader { g0 in
            let mx = g0.size.width * TelaRaiz.margemLado
            let g = CGSize(width: max(0, g0.size.width - 2 * mx), height: g0.size.height)
            let e = min(g.width / (1280 + 132), g.height / 720)
            let col = 132 * e
            ZStack(alignment: .topTrailing) {
                // PISTA 3D (07/11): tela cheia — a foto do Celta passa por trás da coluna; a pista centraliza no que sobra
                if modelo.visao == "pista" {
                    TelaPista(modelo: modelo, reservaDireita: col)
                        .frame(width: g.width, height: g.height)
                }
                HStack(spacing: 0) {
                    Group {
                        switch modelo.visao {
                        case "pista": Color.clear
                        case "frenagem": TelaFreadas(freadas: modelo.freadas, pista: modelo.pista)
                        case "motor": TelaMotor(motor: modelo.motor)
                        case "suspensao": TelaSuspensao(suspensao: modelo.suspensao, pista: modelo.pista)
                        default: TelaGeral(modelo: modelo)
                        }
                    }
                    .frame(width: max(0, g.width - col), height: g.height)
                    .clipped()
                    ColunaVisoes(modelo: modelo, e: e)
                        .frame(width: col, height: g.height)
                }
                // #cb-live-selo no modo TV: canto de cima à direita, tamanho fixo (22 px) como no navegador
                SeloCurto(selo: modelo.quadro?.selo).padding(.top, 14).padding(.trailing, 18)
            }
            .frame(width: g.width, height: g.height)
            .offset(x: mx)
        }
        .background(Cor.fundo.ignoresSafeArea())
        // a TV do navegador usa a tela inteira; a margem em cima e embaixo sai sozinha da proporção 1412×720
        .ignoresSafeArea()
    }
}

/// Coluna de botões das visões, no extremo direito — a .tv-visoes do mockup (topo 64·e, folga 12·e, botões com o número
/// da tecla em cima do nome). Clique (botão central do controle) troca a visão; o foco é a borda do :hover do navegador.
struct ColunaVisoes: View {
    @ObservedObject var modelo: ModeloTV
    let e: CGFloat
    @FocusState private var foco: String?

    static let ouro1 = Color(red: 0xF0 / 255, green: 0xDC / 255, blue: 0xA0 / 255)   // --gold-1
    static let ouro3 = Color(red: 0xC9 / 255, green: 0xA9 / 255, blue: 0x61 / 255)   // --gold-3
    static let fundoBotao = Color(red: 10 / 255, green: 14 / 255, blue: 24 / 255).opacity(0.55)

    var body: some View {
        VStack(alignment: .leading, spacing: 8 * e) {
            Text("VISÕES").font(.system(size: 9 * e, weight: .semibold)).tracking(9 * 0.18 * e)
                .foregroundColor(Cor.texto3).padding(.bottom, 2 * e)
            ForEach(modelo.visoes, id: \.id) { v in
                botao(v)
            }
            if modelo.visoes.isEmpty {
                Text("O cérebro não trouxe a lista de visões.").font(.system(size: 10 * e)).foregroundColor(Cor.ruim)
            }
            Spacer(minLength: 0)
        }
        .padding(.horizontal, 12 * e).padding(.top, 64 * e)
        .frame(maxHeight: .infinity, alignment: .top)
        .focusSection()
        .defaultFocus($foco, modelo.visao)
    }

    private func botao(_ v: Visao) -> some View {
        let ativa = v.id == modelo.visao
        let focado = foco == v.id
        let borda: Color = ativa ? Cor.ouro : (focado ? Cor.ouro.opacity(0.45) : Cor.filete)
        return Button { modelo.escolher(v.id) } label: {
            VStack(alignment: .leading, spacing: 3 * e) {
                Text(v.tecla).font(.system(size: 8 * e)).tracking(8 * 0.14 * e)
                    .foregroundColor(ativa ? Self.ouro3 : Cor.texto3)
                Text(v.nome).font(.system(size: 12 * e, weight: ativa ? .semibold : .medium)).tracking(12 * 0.04 * e)
                    .foregroundColor(ativa ? Self.ouro1 : (focado ? Cor.texto1 : Cor.texto2))
                    .lineLimit(1).minimumScaleFactor(0.8)
            }
            .frame(maxWidth: .infinity, alignment: .leading)
            .padding(10 * e)
            .background(RoundedRectangle(cornerRadius: 8 * e).fill(ativa ? Cor.ouro.opacity(0.14) : Self.fundoBotao))
            .overlay(RoundedRectangle(cornerRadius: 8 * e).stroke(borda, lineWidth: max(1, 0.75 * e)))
        }
        .buttonStyle(EstiloSemPlaca())
        .focused($foco, equals: v.id)
    }
}

/// Botão das telas da TV SEM a placa clara do tvOS: com `.plain` o foco virava uma placa bege que vazava da coluna até a
/// borda da tela e apagava o texto em ouro (foto do simulador, 07/11). O foco é desenhado pelo próprio botão (moldura).
struct EstiloSemPlaca: ButtonStyle {
    func makeBody(configuration: Configuration) -> some View {
        configuration.label.opacity(configuration.isPressed ? 0.75 : 1)
    }
}

/// Selo honesto em versão estreita (cabe na coluna): o texto e o código vêm do cérebro, como o Selo da visão geral.
struct SeloCurto: View {
    let selo: Quadro.Selo?
    var body: some View {
        // #cb-live-selo em modo TV: pílula rgba(10,12,16,.82), borda #2a2f3a, texto 700 22 px .06em #cfd3d8, bolinha 16 px
        let codigo = selo?.codigo ?? "conectando"
        let cor: Color = codigo == "ao-vivo" ? Cor.seloOn
            : (codigo == "sem-sinal" || codigo == "sem-conexao") ? Cor.seloErro : Cor.seloEspera
        HStack(spacing: 12) {
            Circle().fill(cor).frame(width: 16, height: 16)
            Text(selo?.texto ?? "CONECTANDO À NUVEM…")
                .font(.system(size: 22, weight: .bold)).tracking(22 * 0.06).lineLimit(1)
                .foregroundColor(Color(red: 0xCF / 255, green: 0xD3 / 255, blue: 0xD8 / 255))
        }
        .padding(.horizontal, 18).padding(.vertical, 10)
        .background(Capsule().fill(Color(red: 10 / 255, green: 12 / 255, blue: 16 / 255).opacity(0.82)))
        .overlay(Capsule().stroke(Color(red: 0x2A / 255, green: 0x2F / 255, blue: 0x3A / 255), lineWidth: 1))
    }
}

// ─────────────────────────── peças comuns das visões ───────────────────────────

/// Cabeçalho de uma visão: título em ouro + textos curtos ao lado.
struct CabecalhoVisao: View {
    let titulo: String
    var sub: [String] = []
    var body: some View {
        HStack(alignment: .firstTextBaseline, spacing: 26) {
            Text(titulo.uppercased()).font(.system(size: 28, weight: .semibold)).tracking(6).foregroundColor(Cor.ouro)
                .fixedSize()
            ForEach(sub, id: \.self) { t in
                Text(t).font(.system(size: 22)).foregroundColor(Cor.texto2).lineLimit(2)
            }
            Spacer(minLength: 0)
        }
        .padding(.bottom, 14)
        .overlay(Rectangle().fill(Cor.filete).frame(height: 1), alignment: .bottom)
    }
}

/// Aviso honesto (o que falta e por quê) — âmbar, nunca número de exemplo no lugar.
struct AvisoVisao: View {
    let texto: String
    var body: some View {
        Text(texto).font(.system(size: 24)).foregroundColor(Cor.seloEspera)
            .fixedSize(horizontal: false, vertical: true)
            .padding(.horizontal, 24).padding(.vertical, 14)
            .frame(maxWidth: .infinity, alignment: .leading)
            .background(RoundedRectangle(cornerRadius: 12).fill(Cor.seloEspera.opacity(0.08)))
            .overlay(RoundedRectangle(cornerRadius: 12).stroke(Cor.seloEspera.opacity(0.45), lineWidth: 1.5))
    }
}

/// Nota pequena de rodapé.
struct NotaVisao: View {
    let texto: String
    var body: some View {
        Text(texto).font(.system(size: 18)).foregroundColor(Cor.texto3).fixedSize(horizontal: false, vertical: true)
    }
}

/// Tabela das visões: colunas de largura fixa, 1ª coluna em destaque (o mesmo desenho da tabela da frenagem).
struct TabelaVisao: View {
    struct Celula { let texto: String; var cor: Color = Cor.texto1 }
    let colunas: [(String, CGFloat)]
    let linhas: [[Celula]]
    var vazio: String? = nil

    var body: some View {
        VStack(alignment: .leading, spacing: 0) {
            HStack(spacing: 0) {
                ForEach(Array(colunas.enumerated()), id: \.offset) { _, col in
                    Text(col.0).font(.system(size: 17, weight: .medium)).tracking(2).foregroundColor(Cor.texto3)
                        .frame(width: col.1, alignment: .leading)
                }
            }
            .padding(.bottom, 6)
            ForEach(Array(linhas.enumerated()), id: \.offset) { _, l in
                HStack(spacing: 0) {
                    ForEach(Array(l.enumerated()), id: \.offset) { i, c in
                        Text(c.texto).font(.system(size: 23, weight: i == 0 ? .semibold : .light).monospacedDigit())
                            .foregroundColor(c.cor).lineLimit(1).minimumScaleFactor(0.7)
                            .frame(width: colunas[min(i, colunas.count - 1)].1, alignment: .leading)
                    }
                }
                .padding(.vertical, 5)
                .overlay(Rectangle().fill(Cor.filete).frame(height: 1), alignment: .top)
            }
            if linhas.isEmpty, let vazio {
                Text(vazio).font(.system(size: 21)).foregroundColor(Cor.texto3).padding(.top, 8)
            }
        }
    }
}

/// Tela de espera de uma visão (cérebro ainda não respondeu).
struct AguardandoVisao: View {
    let titulo: String
    var body: some View {
        VStack(spacing: 18) {
            Text(titulo.uppercased()).rotulo()
            Text("Aguardando o cérebro.").font(.system(size: 36, weight: .light)).foregroundColor(Cor.texto2)
        }
        .frame(maxWidth: .infinity, maxHeight: .infinity)
    }
}

/// "1 troca" / "3 trocas": número com a palavra no singular ou no plural.
func contagem(_ n: Int, _ um: String, _ varios: String) -> String { "\(n) " + (n == 1 ? um : varios) }

/// "V3" + o motivo do descarte, quando a volta não vale.
func rotuloVolta(_ n: Int, _ descarte: String?) -> String { "V\(n)" + (descarte.map { " · \($0)" } ?? "") }
