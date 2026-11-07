// TelaVisoes.swift — a tela inteira do app da Apple TV com as VISÕES (Flávio, 07/11/2026 ~02h25: «coloque os botões ali do
// lado direito, que a gente possa navegar, quando muda o botão lá, clica no botão, a gente muda aqui [...] a visão que a
// gente está olhando» — e «implemente lá na TV Box, no app no Apple TV»).
// Mesma navegação da TV do navegador (mockup ?tv=1): conteúdo à esquerda, coluna de botões no extremo DIREITO, a visão
// aberta marcada em ouro. No controle remoto: deslizar até o botão e apertar. A lista dos botões vem do cérebro
// (VISOES de web/command-box/cerebro/cerebro-tv-visoes.js); as telas só DESENHAM o pacote pronto de cada visão.

import SwiftUI

struct TelaRaiz: View {
    @ObservedObject var modelo: ModeloTV

    var body: some View {
        // Larguras FIXAS medidas da tela: a coluna mora sempre no extremo direito e a visão recebe exatamente o resto.
        // Com largura flexível a coluna andava 62 px para a esquerda na Frenagem (foto do simulador, 07/11) —
        // os botões pulavam ao trocar de visão.
        GeometryReader { g in
            HStack(spacing: 0) {
                Group {
                    switch modelo.visao {
                    case "frenagem": TelaFreadas(freadas: modelo.freadas, pista: modelo.pista)
                    case "motor": TelaMotor(motor: modelo.motor)
                    case "suspensao": TelaSuspensao(suspensao: modelo.suspensao, pista: modelo.pista)
                    default: TelaGeral(modelo: modelo)
                    }
                }
                .frame(width: max(0, g.size.width - ColunaVisoes.largura), height: g.size.height)
                .clipped()
                ColunaVisoes(modelo: modelo)
                    .frame(width: ColunaVisoes.largura, height: g.size.height)
            }
        }
        .background(Cor.fundo.ignoresSafeArea())
        // a coluna mora no extremo direito da tela (como na TV do navegador); em cima e embaixo fica a margem da TV
        .ignoresSafeArea(edges: .horizontal)
    }
}

/// Coluna de botões das visões, no extremo direito. Clique (botão central do controle) troca a visão.
struct ColunaVisoes: View {
    static let largura: CGFloat = 250
    @ObservedObject var modelo: ModeloTV
    @FocusState private var foco: String?

    var body: some View {
        VStack(alignment: .leading, spacing: 16) {
            SeloCurto(selo: modelo.quadro?.selo)
            Text("VISÕES").rotulo().padding(.top, 28)
            ForEach(modelo.visoes, id: \.id) { v in
                botao(v)
            }
            if modelo.visoes.isEmpty {
                Text("O cérebro não trouxe a lista de visões.").font(.system(size: 20)).foregroundColor(Cor.ruim)
            }
            Spacer(minLength: 0)
        }
        .padding(.leading, 22).padding(.trailing, 40).padding(.vertical, 40)
        .frame(maxHeight: .infinity, alignment: .top)
        .overlay(Rectangle().fill(Cor.filete).frame(width: 1), alignment: .leading)
        .focusSection()
        .defaultFocus($foco, modelo.visao)
    }

    private func botao(_ v: Visao) -> some View {
        let ativa = v.id == modelo.visao
        let focado = foco == v.id
        return Button { modelo.escolher(v.id) } label: {
            Text(v.nome)
                .font(.system(size: 26, weight: ativa ? .semibold : .regular))
                .foregroundColor(ativa ? Cor.ouro : Cor.texto1)
                .lineLimit(1).minimumScaleFactor(0.8)
                .frame(maxWidth: .infinity, alignment: .leading)
                .padding(.horizontal, 20).padding(.vertical, 16)
                .background(RoundedRectangle(cornerRadius: 12)
                    .fill(ativa ? Cor.ouro.opacity(0.14) : Cor.texto1.opacity(focado ? 0.10 : 0.03)))
                .overlay(RoundedRectangle(cornerRadius: 12)
                    .stroke(focado ? Cor.texto1 : (ativa ? Cor.ouro.opacity(0.6) : Color.clear), lineWidth: focado ? 3 : 1.5))
        }
        .buttonStyle(EstiloSemPlaca())
        .scaleEffect(focado ? 1.04 : 1)
        .animation(.easeOut(duration: 0.12), value: focado)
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
        let codigo = selo?.codigo ?? "conectando"
        let cor: Color = codigo == "ao-vivo" ? Cor.seloOn
            : (codigo == "sem-sinal" || codigo == "sem-conexao") ? Cor.seloErro : Cor.seloEspera
        HStack(alignment: .top, spacing: 12) {
            Circle().fill(cor).frame(width: 14, height: 14).padding(.top, 6)
            Text(selo?.texto ?? "CONECTANDO À NUVEM…")
                .font(.system(size: 19, weight: .semibold)).tracking(1).lineLimit(3)
                .foregroundColor(Cor.texto2)
        }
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
