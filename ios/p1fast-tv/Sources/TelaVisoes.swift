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
    /// 12/11: as duas medidas que somam o canto (o selo e, na Frenagem, as pílulas das visões ao lado dele)
    @State private var larguraDoSelo: CGFloat = 0
    @State private var larguraDasPilulas: CGFloat = 0

    /// o canto de cima à direita que o topo da visão cede: selo + (na Frenagem) pílulas + vão + a folga da direita (18)
    private func canto(_ naFrenagem: Bool, _ kF: CGFloat) -> CGFloat {
        guard larguraDoSelo > 0 else { return 0 }
        return larguraDoSelo + (naFrenagem && larguraDasPilulas > 0 ? larguraDasPilulas + 6 * kF : 0) + 18
    }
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
            // 12/11 ~10h15 (Flávio, captura da TV): na FRENAGEM as visões sobem para a linha de cima dela (pílulas compactas ao
            // lado do selo, no canto que o topo da Frenagem já cede) e a faixa de baixo some — o quadro desce até o fim dela
            // (+48 = 6 de vão + 42 da faixa); kF = a escala da Frenagem (1389 × 765,4 no quadro 1468 × 809)
            let naFrenagem = modelo.visao == "frenagem"
            let hv = naFrenagem ? hq + 48 * e : hq, kF = min(wq / TelaFrenagem.largura, hv / TelaFrenagem.altura)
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
                                               .equatable()   // 22/11 item D: só se refaz quando o dado dela muda
                        // 09/11 ~22h30: aba PONTO IDEAL (painel p1fast-frenagem-grafico-unico-2232); 11/11 ~23h: ganha os 2 gráficos
                        // de ponto (com a Frenagem que gerou o pacote: a do dia/da escolha, ou a da sessão) e a linha das DATAS
                        case "ponto": TelaPontoIdeal(ponto: modelo.ponto, curva: modelo.curva, pista: modelo.pista, origem: modelo.pontoOrigem, aviso: modelo.pontoAviso,
                                                     frenagem: modelo.frenagemDoPonto ?? (modelo.pontoOrigem == nil ? modelo.frenagem : nil),
                                                     aoVivo: modelo.replay == nil,
                                                     datas: modelo.datasPonto, escolha: modelo.escolhaPonto, textoEscolha: modelo.textoEscolha,
                                                     padrao: modelo.replay != nil ? "Este replay" : modelo.pontoOrigem != nil && modelo.escolhaPonto == nil ? "Último dia gravado" : "Ao vivo",
                                                     escolher: { modelo.escolherPonto($0) })
                                               .equatable()   // 22/11 item D
                        // 22/11 (painel p1fast-desempenho-appletv-1241, item A): Motor, Suspensão e Visão geral NÃO têm botão — a tela
                        // inteira sai da descrição para leitor de voz. Na gravação da Apple TV, 78% da fila principal no replay ia em
                        // remontar essa descrição a cada atualização (AccessibilityViewGraph). Frenagem, Ponto ideal e Telemetria têm
                        // botões (o foco do controle): lá só os DESENHOS saem, dentro de cada tela.
                        // 22/11 (Flávio): a Vision ganha à esquerda a coluna do piloto da Visão geral (vídeo com a força G, carrinho, pista
                        // com a freada só de agora) — VisionComPiloto em TelaMotor.swift; os mostradores seguem .equatable()
                        case "motor": TelaMotor(motor: modelo.motor).equatable().accessibilityHidden(true).comColunaDoPiloto(modelo)
                        // 26/11 (Flávio: «vamos criar uma aba câmbio [...] mantenha o gráfico do lado esquerdo»): a MESMA coluna do piloto
                        // da Vision e, à direita, o câmbio (TelaCambio.swift, só desenha o pacoteCambio do cérebro)
                        case "cambio": TelaCambio(cambio: modelo.cambio).equatable().accessibilityHidden(true).comColunaDoPiloto(modelo)
                        case "suspensao": TelaSuspensao(suspensao: modelo.suspensao, pista: modelo.pista).equatable().accessibilityHidden(true)
                        // 21/11: EQUIPAMENTOS — o Celta em 3D (SceneKit) com o status dos 15 equipamentos (TelaEquipamentos.swift)
                        case "equipamentos": TelaEquipamentos(pacote: modelo.equipamentos).equatable()   // 22/11 item D
                        default: TelaGeral(modelo: modelo).accessibilityHidden(true)
                        }
                    }
                    .environment(\.cantoDoSelo, cantoDoSelo)
                    .frame(width: wq, height: hv)
                    .clipped()
                    // REPLAY (09/11): a barra do replay sobre o pé do quadro, como a .tvr-barra da TV do navegador
                    .overlay(alignment: .bottom) {
                        if modelo.replay != nil { BarraDoReplay(modelo: modelo) }
                    }
                    // #cb-live-selo no modo TV: canto de cima à direita, tamanho fixo (22 px) como no navegador;
                    // desde 09/11 é botão: abre a janela «REPLAY · ESCOLHER» (ao vivo e no replay)
                    // 11/11 (foto do simulador: «AGUARDANDO O CARRO» cobria «· sem carro na pista» no Ponto ideal): a largura do
                    // selo muda com o texto do cérebro e NÃO escala com o quadro — mede a pílula de verdade e passa o canto às visões
                    // 12/11: na Frenagem o selo fica menor (do tamanho das pílulas das visões, que moram ao lado dele) e centrado
                    // na altura da linha de cima dela (24 + 30/2 do desenho); o canto medido soma as pílulas
                    HStack(spacing: 6 * kF) {
                        if naFrenagem {
                            PilulasVisoes(modelo: modelo, k: kF)
                                .background(GeometryReader { Color.clear.preference(key: LarguraDasPilulas.self, value: $0.size.width) })
                        }
                        BotaoDoSelo(modelo: modelo)
                            .background(GeometryReader { Color.clear.preference(key: LarguraDoSelo.self, value: $0.size.width) })
                    }
                    .environment(\.seloCompacto, naFrenagem ? kF : 0)
                    .frame(height: naFrenagem ? 30 * kF : nil)
                    .padding(.top, naFrenagem ? 24 * kF : 14).padding(.trailing, 18)
                }
                .onPreferenceChange(LarguraDoSelo.self) { w in larguraDoSelo = w; cantoDoSelo = canto(naFrenagem, kF) }
                .onPreferenceChange(LarguraDasPilulas.self) { w in larguraDasPilulas = w; cantoDoSelo = canto(naFrenagem, kF) }
                .onChange(of: naFrenagem) { _, f in cantoDoSelo = canto(f, kF) }
                .frame(width: wq, height: hv)
                // 09/11 (teste do controle remoto): o quadro inteiro é uma seção de foco — subir das visões cai no selo
                // (sozinho no canto, sem nada alinhado embaixo dele o foco nunca chegava: replay inalcançável ao vivo)
                .focusSection()
                if !naFrenagem {
                    FaixaVisoes(modelo: modelo, e: e)
                        .frame(width: wq, height: 42 * e)
                }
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
/// 12/11: largura medida das pílulas das visões que moram ao lado do selo na Frenagem
struct LarguraDasPilulas: PreferenceKey {
    static let defaultValue: CGFloat = 0
    static func reduce(value: inout CGFloat, nextValue: () -> CGFloat) { value = max(value, nextValue()) }
}
/// 12/11: o selo compacto da Frenagem — a escala do desenho dela (0 = o selo normal, 22 pt fixo)
private struct ChaveSeloCompacto: EnvironmentKey { static let defaultValue: CGFloat = 0 }
extension EnvironmentValues {
    var seloCompacto: CGFloat {
        get { self[ChaveSeloCompacto.self] }
        set { self[ChaveSeloCompacto.self] = newValue }
    }
}

/// 12/11 ~10h15 (Flávio, captura da TV, aba Frenagem): as visões na LINHA DE CIMA da Frenagem, logo depois do PLAY, sem o
/// rótulo «VISÕES» — pílulas compactas (.frx-visoes da web: texto 11,5, folga 4 × 9, vão 4; fio claro; a aberta em ouro
/// translúcido). O foco do controle é a moldura (o :hover da web); apertar troca a visão.
struct PilulasVisoes: View {
    @ObservedObject var modelo: ModeloTV
    let k: CGFloat
    @FocusState private var foco: String?

    var body: some View {
        HStack(spacing: 4 * k) {
            ForEach(modelo.visoes, id: \.id) { v in
                let ativa = v.id == modelo.visao, focado = foco == v.id
                Button { modelo.escolher(v.id) } label: {
                    Text(v.nome).font(.system(size: 11.5 * k, weight: ativa ? .semibold : .medium)).tracking(11.5 * 0.02 * k)
                        .foregroundColor(ativa ? FaixaVisoes.ouro1 : (focado ? Cor.texto1 : Cor.texto2))
                        .lineLimit(1).fixedSize()
                        .padding(.vertical, 4 * k).padding(.horizontal, 9 * k)
                        .background(Capsule().fill(ativa ? AnyShapeStyle(Cor.ouro.opacity(0.13))
                            : AnyShapeStyle(LinearGradient(colors: [Color(red: 13 / 255, green: 15 / 255, blue: 21 / 255),
                                                                    Color(red: 6 / 255, green: 7 / 255, blue: 11 / 255)],
                                                           startPoint: .top, endPoint: .bottom))))
                        .overlay(Capsule().stroke(focado ? Cor.texto1 : (ativa ? Cor.ouro.opacity(0.6) : Color(red: 245 / 255, green: 240 / 255, blue: 224 / 255).opacity(0.15)),
                                                  lineWidth: (focado ? 2 : 1) * k))
                }
                .buttonStyle(EstiloSemPlaca())
                .focused($foco, equals: v.id)
            }
        }
        // o foco do controle nasce na visão aberta (como na faixa de baixo: foto do simulador 12/11 nascia em «Visão geral»)
        .defaultFocus($foco, modelo.visao)
        // no replay, o foco andando nas visões também é «mexeu» (como na faixa de baixo)
        .onChange(of: foco) { _, f in if f != nil { modelo.comandoReplay("mexeu") } }
    }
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

    /// 22/11: largura da vaga do Stint no canto direito da faixa (o quadro encolhe o texto até 60% para caber nela)
    static let larguraStint: CGFloat = 336

    var body: some View {
        // 22/11: o Stint ganhou VAGA PRÓPRIA à direita (antes ficava por cima da faixa, num ZStack): com o 6º botão
        // («Telemetria», 21/11) os botões centrados chegavam até embaixo do quadro e ele tampava o botão (foto do simulador
        // no replay). A vaga existe em TODAS as visões, vazia fora da Visão geral, para os botões não pularem de lugar ao
        // trocar de visão; os botões encolhem de 168 até 120 para caber no que sobra.
        HStack(alignment: .center, spacing: 12 * e) {
            HStack(alignment: .center, spacing: 12 * e) {
                Text("VISÕES").font(.system(size: 9 * e, weight: .semibold)).tracking(9 * 0.18 * e)
                    .foregroundColor(Cor.texto3).padding(.trailing, 6 * e)
                    .fixedSize()
                ForEach(modelo.visoes, id: \.id) { v in
                    botao(v)
                }
                if modelo.visoes.isEmpty {
                    Text("O cérebro não trouxe a lista de visões.").font(.system(size: 10 * e)).foregroundColor(Cor.ruim)
                }
            }
            .frame(maxWidth: .infinity, maxHeight: .infinity, alignment: .center)
            // quadro do Stint na mesma altura dos botões, só na Visão geral (08/11, saiu do alto do quadro dos trechos)
            ZStack(alignment: .trailing) {
                if modelo.visao == "geral" {
                    QuadroStint(e: e, plano: modelo.blocos?.plano, q: modelo.blocos?.quadro)
                }
            }
            .frame(width: Self.larguraStint * e, alignment: .trailing)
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
            // 22/11: flexível de 120 a 168 (antes mínimo fixo de 168) — divide o que sobra ao lado da vaga do Stint
            .frame(minWidth: 120 * e, idealWidth: 168 * e, maxWidth: 168 * e)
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
    /// 12/11: escala do desenho da Frenagem → selo compacto do tamanho das pílulas (texto 10,5, bolinha 7, folga 4 × 9 —
    /// o #cb-live-selo da web na Frenagem); 0 = o selo normal de 22 pt
    var compacto: CGFloat = 0
    @State private var aceso = true
    var body: some View {
        // #cb-live-selo em modo TV: pílula rgba(10,12,16,.82), borda #2a2f3a, texto 700 22 px .06em #cfd3d8, bolinha 16 px
        let codigo = selo?.codigo ?? "conectando"
        let cor: Color = codigo == "ao-vivo" ? Cor.seloOn
            : (codigo == "sem-sinal" || codigo == "sem-conexao") ? Cor.seloErro : Cor.seloEspera
        let c = compacto, tam: CGFloat = c > 0 ? 10.5 * c : 22
        HStack(spacing: c > 0 ? 6 * c : 12) {
            // 08/11: ao vivo, a bolinha verde pisca
            Circle().fill(cor).frame(width: c > 0 ? 7 * c : 16, height: c > 0 ? 7 * c : 16)
                .opacity(codigo == "ao-vivo" && !aceso ? 0.15 : 1)
                .animation(.easeInOut(duration: 0.35), value: aceso)
            Text(selo?.texto ?? "CONECTANDO À NUVEM…")
                .font(.system(size: tam, weight: .bold)).tracking(tam * 0.06).lineLimit(1)
                .foregroundColor(Color(red: 0xCF / 255, green: 0xD3 / 255, blue: 0xD8 / 255))
        }
        .padding(.horizontal, c > 0 ? 9 * c : 18).padding(.vertical, c > 0 ? 4 * c : 10)
        .background(Capsule().fill(Color(red: 10 / 255, green: 12 / 255, blue: 16 / 255).opacity(0.82)))
        .overlay(Capsule().stroke(c > 0 ? Color(red: 245 / 255, green: 240 / 255, blue: 224 / 255).opacity(0.15)
                                        : Color(red: 0x2A / 255, green: 0x2F / 255, blue: 0x3A / 255), lineWidth: 1))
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
