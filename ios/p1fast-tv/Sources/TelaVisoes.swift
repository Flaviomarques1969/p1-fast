// TelaVisoes.swift — a tela inteira do app da Apple TV com as VISÕES.
// 07/11/2026 ~02h25: botões das visões para navegar com o controle (a lista vem do cérebro: VISOES de
// web/command-box/cerebro/cerebro-tv-visoes.js; as telas só DESENHAM o pacote pronto de cada visão).
// 08/11/2026 01h57 (painel p1fast-pista-acabamento-0145): o ARRANJO NOVO da TV do navegador (mockup ?tv=1&proposta=premium,
// classe pv-arranjo) vem para o app — o quadro passa a ter 1412×720 (os 132 da antiga coluna da direita voltam para dentro)
// e os botões das visões viram uma FAIXA EMBAIXO do quadro, de ponta a ponta (no controle: deslizar para o lado e apertar).
// A visão «Pista 3D» inclinada saiu (item 3 = «Sai»; código guardado no commit 615388e21).

import SwiftUI

struct TelaRaiz: View {
    @ObservedObject var modelo: ModeloTV
    /// 11/11: o canto de cima à direita que o selo ocupa (largura MEDIDA da pílula + a folga da direita), em pontos
    @State private var cantoDoSelo: CGFloat = 0
    static let margemLado: CGFloat = 0.028   // 2,8% de cada lado (54 px em 1920); 08/11 foto da TV: «nas laterais ainda há espaço» (era 4,6%)
    /// quadro de desenho (mockup pv-arranjo .stage 1412×720) e a faixa das visões embaixo dele (52 = 42 da faixa + folgas)
    static let largura: CGFloat = 1468, altura: CGFloat = 761, faixa: CGFloat = 52   // 08/11: era 1412×720

    var body: some View {
        // IGUAL à TV do navegador (escalar() do mockup no pv-arranjo): e = min(W / 1412, H / (720 + 52)); o quadro 1412×720·e
        // fica em cima, centrado na altura que sobra, e a faixa das visões 6·e abaixo dele, com 42·e de altura.
        // ÁREA SEGURA DA TV (07/11 ~18h5x, Flávio: «a tela [...] tá perdendo conteúdo pra esquerda e pra direita»): a TV do box
        // corta as bordas (overscan). Todo o conteúdo fica dentro de MARGEM_LADO de cada lado — a mesma margem da tela inicial.
        GeometryReader { g0 in
            let mx = g0.size.width * TelaRaiz.margemLado
            let g = CGSize(width: max(0, g0.size.width - 2 * mx), height: g0.size.height)
            let e = min(g.width / TelaRaiz.largura, g.height / (TelaRaiz.altura + TelaRaiz.faixa))
            let wq = TelaRaiz.largura * e, hq = TelaRaiz.altura * e
            let topo = (g.height - hq - TelaRaiz.faixa * e) / 2
            VStack(spacing: 6 * e) {
                ZStack(alignment: .topTrailing) {
                    Group {
                        switch modelo.visao {
                        // 09/11: aba FRENAGEM refeita do zero (por trecho); a TelaFreadas antiga fica no projeto, fora daqui
                        // 11/11 ~23h TROCA DE QUADROS: a Frenagem desenha também o formato da freada (com o PLAY), a rolagem e as
                        // passagens — com o Ponto ideal e a Curva inteira DA SESSÃO (ao vivo ou a do replay)
                        case "frenagem": TelaFrenagem(frenagem: modelo.frenagem, aoVivo: modelo.replay == nil,
                                                       ponto: modelo.pontoVivo, curva: modelo.curvaViva,
                                                       curvaDaVolta: modelo.curvaDaVolta.map { ($0.volta, $0.curva) },
                                                       pedirVolta: { modelo.pedirCurvaDaVolta($0) })
                        // 09/11 ~22h30: aba PONTO IDEAL (painel p1fast-frenagem-grafico-unico-2232); 11/11 ~23h: ganha os 2 gráficos
                        // de ponto (com a Frenagem que gerou o pacote: a do dia/da escolha, ou a da sessão) e a linha das DATAS
                        case "ponto": TelaPontoIdeal(ponto: modelo.ponto, curva: modelo.curva, pista: modelo.pista, origem: modelo.pontoOrigem, aviso: modelo.pontoAviso,
                                                     frenagem: modelo.frenagemDoPonto ?? (modelo.pontoOrigem == nil ? modelo.frenagem : nil),
                                                     aoVivo: modelo.replay == nil,
                                                     datas: modelo.datasPonto, escolha: modelo.escolhaPonto, textoEscolha: modelo.textoEscolha,
                                                     padrao: modelo.replay != nil ? "Este replay" : modelo.pontoOrigem != nil && modelo.escolhaPonto == nil ? "Último dia gravado" : "Ao vivo",
                                                     escolher: { modelo.escolherPonto($0) })
                        case "motor": TelaMotor(motor: modelo.motor)
                        case "suspensao": TelaSuspensao(suspensao: modelo.suspensao, pista: modelo.pista)
                        default: TelaGeral(modelo: modelo)
                        }
                    }
                    .environment(\.cantoDoSelo, cantoDoSelo)
                    .frame(width: wq, height: hq)
                    .clipped()
                    // REPLAY (09/11): a barra do replay sobre o pé do quadro, como a .tvr-barra da TV do navegador
                    .overlay(alignment: .bottom) {
                        if modelo.replay != nil { BarraDoReplay(modelo: modelo) }
                    }
                    // #cb-live-selo no modo TV: canto de cima à direita, tamanho fixo (22 px) como no navegador;
                    // desde 09/11 é botão: abre a janela «REPLAY · ESCOLHER» (ao vivo e no replay)
                    // 11/11 (foto do simulador: «AGUARDANDO O CARRO» cobria «· sem carro na pista» no Ponto ideal): a largura do
                    // selo muda com o texto do cérebro e NÃO escala com o quadro — mede a pílula de verdade e passa o canto às visões
                    BotaoDoSelo(modelo: modelo)
                        .background(GeometryReader { Color.clear.preference(key: LarguraDoSelo.self, value: $0.size.width) })
                        .padding(.top, 14).padding(.trailing, 18)
                }
                .onPreferenceChange(LarguraDoSelo.self) { w in cantoDoSelo = w > 0 ? w + 18 : 0 }
                .frame(width: wq, height: hq)
                // 09/11 (teste do controle remoto): o quadro inteiro é uma seção de foco — subir das visões cai no selo
                // (sozinho no canto, sem nada alinhado embaixo dele o foco nunca chegava: replay inalcançável ao vivo)
                .focusSection()
                FaixaVisoes(modelo: modelo, e: e)
                    .frame(width: wq, height: 42 * e)
            }
            .frame(width: g.width, alignment: .top)
            .offset(x: mx, y: max(0, topo))
            // com a janela aberta, o foco do controle fica só nela
            .disabled(modelo.janelaAberta)
        }
        .overlay {
            if modelo.janelaAberta { JanelaEscolha(modelo: modelo) }
        }
        // Play/Pause do controle no replay = tocar/pausar (o «alternar» da TV do navegador)
        .onPlayPauseCommand { modelo.comandoReplay("alternar") }
        .background(Cor.fundo.ignoresSafeArea())
        // a TV do navegador usa a tela inteira; a margem em cima e embaixo sai sozinha da proporção
        .ignoresSafeArea()
    }
}

/// 11/11: largura medida da pílula do selo (BotaoDoSelo) — a TelaRaiz lê e passa às visões como `cantoDoSelo`
struct LarguraDoSelo: PreferenceKey {
    static let defaultValue: CGFloat = 0
    static func reduce(value: inout CGFloat, nextValue: () -> CGFloat) { value = max(value, nextValue()) }
}
/// 11/11: quanto do canto de cima à direita do quadro o selo ocupa, em pontos, medido da borda direita (0 = sem selo). O topo
/// de cada visão cede esse canto (o selo fica por cima de tudo e tem tamanho fixo: não encolhe com o quadro).
private struct ChaveCantoDoSelo: EnvironmentKey { static let defaultValue: CGFloat = 0 }
extension EnvironmentValues {
    var cantoDoSelo: CGFloat {
        get { self[ChaveCantoDoSelo.self] }
        set { self[ChaveCantoDoSelo.self] = newValue }
    }
}

/// Faixa dos botões das visões, embaixo do quadro — a .tv-visoes do mockup no pv-arranjo: rótulo «VISÕES» e pílulas lado a
/// lado, centradas (mín. 168·e de largura, 10·e × 22·e de folga, texto 13·e, número da tecla antes do nome). A visão aberta
/// fica em ouro; o foco do controle é a moldura (o :hover do navegador). Clique (botão central do controle) troca a visão.
struct FaixaVisoes: View {
    @ObservedObject var modelo: ModeloTV
    let e: CGFloat
    @FocusState private var foco: String?

    static let ouro1 = Color(red: 0xF0 / 255, green: 0xDC / 255, blue: 0xA0 / 255)   // --gold-1
    static let ouro3 = Color(red: 0xC9 / 255, green: 0xA9 / 255, blue: 0x61 / 255)   // --gold-3

    var body: some View {
        ZStack(alignment: .trailing) {
        HStack(alignment: .center, spacing: 12 * e) {
            Text("VISÕES").font(.system(size: 9 * e, weight: .semibold)).tracking(9 * 0.18 * e)
                .foregroundColor(Cor.texto3).padding(.trailing, 6 * e)
            ForEach(modelo.visoes, id: \.id) { v in
                botao(v)
            }
            if modelo.visoes.isEmpty {
                Text("O cérebro não trouxe a lista de visões.").font(.system(size: 10 * e)).foregroundColor(Cor.ruim)
            }
        }
        .frame(maxWidth: .infinity, maxHeight: .infinity, alignment: .center)
            // quadro do Stint na mesma altura dos botões, só na Visão geral (08/11, saiu do alto do quadro dos trechos)
            if modelo.visao == "geral" {
                QuadroStint(e: e, plano: modelo.blocos?.plano, q: modelo.blocos?.quadro).frame(maxWidth: 336 * e, alignment: .trailing)
            }
        }
        .focusSection()
        .defaultFocus($foco, modelo.visao)
        // 09/11: no replay, o foco andando nas visões também é «mexeu» — a barra escondida volta (comandoReplay ignora ao vivo)
        .onChange(of: foco) { _, f in if f != nil { modelo.comandoReplay("mexeu") } }
    }

    private func botao(_ v: Visao) -> some View {
        let ativa = v.id == modelo.visao
        let focado = foco == v.id
        let borda: Color = ativa ? Cor.ouro : (focado ? Cor.ouro.opacity(0.55) : Color.white.opacity(0.10))
        return Button { modelo.escolher(v.id) } label: {
            HStack(alignment: .firstTextBaseline, spacing: 9 * e) {
                Text(v.nome).font(.system(size: 13 * e, weight: ativa ? .semibold : .medium)).tracking(13 * 0.04 * e)
                    .foregroundColor(ativa ? Self.ouro1 : (focado ? Cor.texto1 : Cor.texto2))
                    .lineLimit(1).minimumScaleFactor(0.8)
            }
            .padding(.vertical, 10 * e).padding(.horizontal, 22 * e)
            .frame(minWidth: 168 * e)
            .background(
                Capsule().fill(LinearGradient(colors: ativa
                    ? [Cor.ouro.opacity(0.24), Cor.ouro.opacity(0.08)]
                    : [Color.white.opacity(0.07), Color.white.opacity(0.015)], startPoint: .top, endPoint: .bottom))
            )
            .overlay(Capsule().stroke(borda, lineWidth: max(1, 0.75 * e)))
            // sombra embaixo (0 6px 16px) e, na ativa, o brilho dourado em volta (0 0 18px) — o box-shadow do mockup
            .shadow(color: ativa ? Cor.ouro.opacity(0.22) : .clear, radius: 9 * e)
            .shadow(color: .black.opacity(0.45), radius: 8 * e, y: 6 * e)
        }
        .buttonStyle(EstiloSemPlaca())
        .focused($foco, equals: v.id)
    }
}

/// Plano do stint aprovado no celular × o que o carro fez (o qcPlano do mockup): morava no alto do quadro dos trechos e veio
/// para a faixa de baixo em 08/11. Só EXIBE o pacote do cérebro (blocos.plano).
struct QuadroStint: View {
    let e: CGFloat
    let plano: Blocos.Plano?
    let q: Blocos.Curvas?

    var body: some View {
        HStack(spacing: 10 * e) {
            Text("Stint").font(.system(size: 13 * e, weight: .semibold)).tracking(13 * 0.06 * e).foregroundColor(Cor.ouro)
            conteudo
        }
        .font(.system(size: 12 * e)).foregroundColor(CorG.ultimaTag)
        .lineLimit(1).minimumScaleFactor(0.6)
        .padding(.horizontal, 16 * e).frame(height: 42 * e)
        .background(RoundedRectangle(cornerRadius: 10 * e)
            .fill(LinearGradient(colors: [Color.white.opacity(0.07), Color.white.opacity(0.015)], startPoint: .top, endPoint: .bottom)))
        .overlay(RoundedRectangle(cornerRadius: 10 * e).stroke(Cor.ouro.opacity(0.30), lineWidth: max(1, 0.75 * e)))
    }

    @ViewBuilder private var conteudo: some View {
        if let pl = plano {
            if !pl.tem {
                Text("nenhum plano gravado para este carro")
            } else {
                let paradas = pl.paradas ?? []
                let box = paradas.isEmpty ? "sem parada" : "box na " + paradas.map { String($0.volta) }.joined(separator: ", ")
                let voltas = pl.voltas.map { "\($0) voltas" } ?? "voltas —"
                (Text(voltas).fontWeight(.bold).foregroundColor(CorG.texto) + Text(" · " + box))
                if pl.deHoje != true {
                    Text(diaCurto(pl.dia) + " · não é de hoje").italic().foregroundColor(CorG.rot)
                } else {
                    Text(onde(pl) + (pl.faltam.map { " · faltam \($0)" } ?? ""))
                    if let pp = pl.proximaParada {
                        (Text("box na volta \(pp.volta)").fontWeight(.bold).foregroundColor(CorG.agora)
                         + Text(pp.emVoltas == 1 ? " (próxima)" : " (em \(pp.emVoltas))"))
                            .foregroundColor(pp.emVoltas == 1 ? CorG.agora : CorG.ultimaTag)
                    }
                }
            }
        } else {
            Text("lendo…")
        }
    }

    private func diaCurto(_ dia: String?) -> String {
        guard let dia else { return "—" }
        return dia.split(separator: "-").reversed().prefix(2).joined(separator: "/")
    }

    private func onde(_ pl: Blocos.Plano) -> String {
        let de = pl.voltas.map { " de \($0)" } ?? ""
        if let n = q?.volta?.n { return "volta \(n)" + de }
        return "feitas \(pl.feitas ?? 0)" + de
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
    @State private var aceso = true
    var body: some View {
        // #cb-live-selo em modo TV: pílula rgba(10,12,16,.82), borda #2a2f3a, texto 700 22 px .06em #cfd3d8, bolinha 16 px
        let codigo = selo?.codigo ?? "conectando"
        let cor: Color = codigo == "ao-vivo" ? Cor.seloOn
            : (codigo == "sem-sinal" || codigo == "sem-conexao") ? Cor.seloErro : Cor.seloEspera
        HStack(spacing: 12) {
            // 08/11: ao vivo, a bolinha verde pisca
            Circle().fill(cor).frame(width: 16, height: 16)
                .opacity(codigo == "ao-vivo" && !aceso ? 0.15 : 1)
                .animation(.easeInOut(duration: 0.35), value: aceso)
            Text(selo?.texto ?? "CONECTANDO À NUVEM…")
                .font(.system(size: 22, weight: .bold)).tracking(22 * 0.06).lineLimit(1)
                .foregroundColor(Color(red: 0xCF / 255, green: 0xD3 / 255, blue: 0xD8 / 255))
        }
        .padding(.horizontal, 18).padding(.vertical, 10)
        .background(Capsule().fill(Color(red: 10 / 255, green: 12 / 255, blue: 16 / 255).opacity(0.82)))
        .overlay(Capsule().stroke(Color(red: 0x2A / 255, green: 0x2F / 255, blue: 0x3A / 255), lineWidth: 1))
        .onReceive(Timer.publish(every: 0.6, on: .main, in: .common).autoconnect()) { _ in aceso.toggle() }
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
