// TelaReplay.swift — REPLAY POR DATA no app da Apple TV (obra 09/11/2026, pedido do Flávio: «migrar para o apple tv o
// gerenciador de replay»). Três peças:
//   • JanelaEscolha — a janela «REPLAY · ESCOLHER» (cópia da janela da TV do navegador, web/command-box/replay-escolha.js:
//     ESTILO e marcação): 1 · Data (calendário + sessões), 2 · Tocar (stints, voltas e trechos), 3 · Comparar com.
//   • BarraDoReplay — a barra de baixo com a linha do tempo e os botões (web/command-box/replay-tv.js, .tvr-barra).
//   • BotaoDoSelo — o selo do canto vira botão: abre a janela, ao vivo e no replay.
// Tudo o que aparece aqui vem PRONTO do motor do arquivo (ArquivoReplay.swift → tools/replay-do-app.js): textos, o que está
// marcado, o que está desligado, as frações da linha do tempo. O Swift só pinta e devolve o clique.
// Controle remoto: setas = foco nativo do tvOS; botão central = clique; Play/Pause = tocar/pausar (TelaRaiz); Menu = fecha a
// janela (P1FastTVApp).

import SwiftUI

// MARK: - cores e letra (as da TV do navegador)

enum CorReplay {
    static func hex(_ h: UInt32) -> Color {
        Color(red: Double((h >> 16) & 0xFF) / 255, green: Double((h >> 8) & 0xFF) / 255, blue: Double(h & 0xFF) / 255)
    }
    static let texto = hex(0xF5F0E0)
    static let info = hex(0xC9CED6)
    static let fraco = hex(0x7D828C)
    static let comp = hex(0x86C9A2)
    static let status = hex(0x9AA0AA)
    static let erro = hex(0xF0B35A)
    static let janela = hex(0x0D1016)
    static let bordaJanela = hex(0x262A33)
    static let filete = hex(0x1D2129)
    static let botao = hex(0x141821)
    static let bordaBotao = hex(0x2A2F3A)
    static let desligado = hex(0x5C616B)
    static let fundoDesligado = hex(0x11141B)
    static let vazio = hex(0x3A3F49)
    static let fundoBarra = hex(0x080A0E)
    static let ouro = Cor.ouro

    /// cor de um pedaço: 'ouro' | 'comp' | 'fraco' | nil (= a cor de base da linha)
    static func doPedaco(_ cor: String?, base: Color) -> Color {
        switch cor {
        case "ouro": return ouro
        case "comp": return comp
        case "fraco": return fraco
        default: return base
        }
    }

    /// a letra das duas telas do replay: mono, números de largura fixa (o tabular-nums da web)
    static func mono(_ t: CGFloat, _ peso: Font.Weight = .medium) -> Font {
        .system(size: t, weight: peso, design: .monospaced).monospacedDigit()
    }
}

/// Pedaços com cor viram um Text só. Negrito sem cor = o <b> #F5F0E0 da web.
func textoDosPedacos(_ pedacos: [PedacoReplay], base: Color) -> Text {
    pedacos.reduce(Text("")) { junto, p in
        let negrito = p.negrito == true
        let cor = p.cor == nil && negrito ? CorReplay.texto : CorReplay.doPedaco(p.cor, base: base)
        return junto + Text(p.t).foregroundColor(cor).fontWeight(negrito ? .bold : nil)
    }
}

// MARK: - botão (button.rpe-bt / .tvr-bts button)

/// 09/11 (obra «replay foco»): cada coluna da janela põe aqui quem avisar quando um botão dela ganha o foco — o rodapé
/// usa isso para, no «cima», voltar à coluna de onde o controle desceu (antes ia para a coluna 3, a que fica em cima do
/// «Fechar», e nunca voltava aos stints).
private struct ChaveAoFocarNaColuna: EnvironmentKey { static let defaultValue: (() -> Void)? = nil }
extension EnvironmentValues {
    var aoFocarNaColuna: (() -> Void)? {
        get { self[ChaveAoFocarNaColuna.self] }
        set { self[ChaveAoFocarNaColuna.self] = newValue }
    }
}

/// Botão das telas do replay: fundo #141821, borda #2a2f3a, raio 8; marcado (aria-pressed) = borda e texto na cor da marca
/// com fundo .10; desligado = #5c616b sobre #11141b; foco do controle = moldura ouro de 3 pt (o :focus-visible da web).
struct BotaoReplay<Rotulo: View>: View {
    /// marcado: ouro; na coluna «Comparar com», verde
    var marca: Color? = nil
    /// o «Replay» do rodapé: ouro cheio
    var cheio = false
    var esticar = false
    var alinhamento: Alignment = .center
    var minimo: CGFloat? = nil
    var px: CGFloat = 14
    var py: CGFloat = 9
    var aoFocar: ((Bool) -> Void)? = nil
    /// true = este botão PEDE o foco do controle (o foco preso no selo de trás não sai sozinho; ver JanelaEscolha)
    var pedirFoco = false
    let acao: () -> Void
    @ViewBuilder var rotulo: () -> Rotulo

    @FocusState private var focado: Bool
    @Environment(\.isEnabled) private var ativo
    @Environment(\.aoFocarNaColuna) private var aoFocarNaColuna

    var body: some View {
        let cor: Color = !ativo ? CorReplay.desligado : cheio ? CorReplay.janela : (marca ?? CorReplay.texto)
        let fundo: Color = !ativo ? CorReplay.fundoDesligado : cheio ? CorReplay.ouro : (marca?.opacity(0.10) ?? CorReplay.botao)
        let borda: Color = !ativo ? CorReplay.bordaBotao : cheio ? CorReplay.ouro : (marca ?? CorReplay.bordaBotao)
        Button(action: acao) {
            rotulo()
                .foregroundColor(cor)
                .padding(.horizontal, px).padding(.vertical, py)
                .frame(minWidth: minimo, maxWidth: esticar ? .infinity : nil, alignment: alinhamento)
                .background(RoundedRectangle(cornerRadius: 8).fill(fundo))
                .overlay(RoundedRectangle(cornerRadius: 8).stroke(borda, lineWidth: 1))
                .overlay(RoundedRectangle(cornerRadius: 10).stroke(CorReplay.ouro, lineWidth: 3).padding(-3).opacity(focado ? 1 : 0))
                .scaleEffect(focado ? 1.04 : 1)
                .animation(.easeOut(duration: 0.12), value: focado)
        }
        .buttonStyle(EstiloSemPlaca())
        .focused($focado)
        .onChange(of: focado) { _, f in aoFocar?(f); if f { aoFocarNaColuna?() } }
        .onChange(of: pedirFoco, initial: true) { _, p in if p { DispatchQueue.main.async { focado = true } } }
    }
}

// MARK: - selo do canto

/// O selo honesto do canto (SeloCurto) vira botão: o botão central do controle abre a janela do replay.
struct BotaoDoSelo: View {
    @ObservedObject var modelo: ModeloTV
    @FocusState private var focado: Bool
    /// 12/11: na Frenagem o selo é compacto (TelaRaiz passa a escala do desenho dela)
    @Environment(\.seloCompacto) private var compacto

    var body: some View {
        Button { modelo.abrirEscolha() } label: {
            SeloCurto(selo: modelo.quadro?.selo, compacto: compacto)
                .overlay(Capsule().stroke(CorReplay.ouro, lineWidth: 3).padding(-3).opacity(focado ? 1 : 0))
                .scaleEffect(focado ? 1.05 : 1)
                .animation(.easeOut(duration: 0.12), value: focado)
        }
        .buttonStyle(EstiloSemPlaca())
        .focused($focado)
        // 09/11 (teste do controle remoto): tocando, a barra some e os botões dela saem do caminho do foco; o controle que
        // chega no selo conta como «mexeu» (como qualquer tecla na TV do navegador) e a barra volta
        .onChange(of: focado) { _, f in if f { modelo.comandoReplay("mexeu") } }
    }
}

// MARK: - barra do replay (.tvr-barra)

struct BarraDoReplay: View {
    @ObservedObject var modelo: ModeloTV

    var body: some View {
        if let estado = modelo.replay, let b = estado.barra {
            VStack(alignment: .leading, spacing: 11) {
                LinhaDoTempo(barra: b, marcas: estado.marcas).frame(height: 34)
                HStack(spacing: 9) {
                    botao("anterior") { Image(systemName: "backward.end") }
                    botao("menos") { HStack(spacing: 8) { Image(systemName: "gobackward"); Text("5 s") } }
                    botao("tocar") { Image(systemName: b.tocando ? "pause" : "play") }
                    botao("mais") { HStack(spacing: 8) { Text("5 s"); Image(systemName: "goforward") } }
                    botao("proxima") { Image(systemName: "forward.end") }
                    botao("vel-menos") { Image(systemName: "tortoise") }
                    botao("velocidade", minimo: 76) { Text(b.velocidade) }
                    botao("vel-mais") { Image(systemName: "hare") }
                    botao("loop-trecho", marcado: b.loop == "trecho") { Text("Loop curva") }
                    botao("loop-volta", marcado: b.loop == "volta") { Text("Loop volta") }
                    botao("ab", marcado: b.loop == "ab" || b.abMarcado) { Text("A–B") }
                    botao("escolher") { HStack(spacing: 8) { Image(systemName: "calendar"); Text("Escolher") } }
                    Spacer(minLength: 0)
                }
                // .tvr-info: as linhas da informação lado a lado (#c9ced6; <b> #F5F0E0; ouro, verde da comparação, fraco)
                HStack(alignment: .firstTextBaseline, spacing: 23) {
                    ForEach(Array(b.info.enumerated()), id: \.offset) { _, linha in
                        textoDosPedacos(linha, base: CorReplay.info)
                    }
                    if let a = modelo.avisoReplay { Text(a).foregroundColor(CorReplay.erro) }
                    if let e = modelo.erroReplay { Text(e).foregroundColor(CorReplay.erro) }
                    Spacer(minLength: 0)
                }
                .lineLimit(1).minimumScaleFactor(0.6)
            }
            .font(CorReplay.mono(20, .semibold))
            .foregroundColor(CorReplay.texto)
            .padding(.horizontal, 38).padding(.top, 30).padding(.bottom, 17)
            .background(
                LinearGradient(stops: [
                    .init(color: CorReplay.fundoBarra.opacity(0), location: 0),
                    .init(color: CorReplay.fundoBarra.opacity(0.92), location: 0.28),
                    .init(color: CorReplay.fundoBarra.opacity(0.92), location: 1),
                ], startPoint: .top, endPoint: .bottom)
            )
            // a barra some sozinha (o JS diz quando: barra.some) e volta no primeiro toque do controle
            .opacity(b.some ? 0 : 1)
            .animation(.easeInOut(duration: 0.35), value: b.some)
        }
    }

    /// Com a barra escondida, o aperto só a traz de volta (o «mexeu» da TV do navegador); visível, faz a ação.
    private func apertar(_ a: String) {
        if modelo.replay?.barra?.some == true { modelo.comandoReplay("mexeu"); return }
        if a == "escolher" { modelo.abrirEscolha() } else { modelo.comandoReplay(a) }
    }

    private func botao<R: View>(_ a: String, marcado: Bool = false, minimo: CGFloat = 58,
                                @ViewBuilder _ rotulo: @escaping () -> R) -> some View {
        BotaoReplay(marca: marcado ? CorReplay.ouro : nil, minimo: minimo, px: 16, py: 9,
                    aoFocar: { f in if f { modelo.comandoReplay("mexeu") } },
                    acao: { apertar(a) }, rotulo: rotulo)
    }
}

/// .tvr-linha: trilho #2a2f3a de 4 pt, feito em ouro até o cursor, marcas «V n» das voltas (descarte mais apagado), faixa do
/// loop (ouro .18 com bordas ouro), marca A (ouro 2 pt) e o cursor branco de 3 pt.
struct LinhaDoTempo: View {
    let barra: BarraReplay
    let marcas: [MarcaVoltaReplay]

    var body: some View {
        GeometryReader { g in
            let w = g.size.width, h = g.size.height
            let cursor = max(0, min(1, barra.cursor))
            ZStack(alignment: .topLeading) {
                RoundedRectangle(cornerRadius: 2).fill(CorReplay.bordaBotao)
                    .frame(width: w, height: 4).offset(y: h * 0.45 - 2)
                RoundedRectangle(cornerRadius: 2).fill(CorReplay.ouro)
                    .frame(width: cursor * w, height: 4).offset(y: h * 0.45 - 2)
                ForEach(marcas, id: \.self) { m in
                    Rectangle().fill(Color.white.opacity(0.35)).frame(width: 1, height: h).offset(x: m.x * w)
                    Text("V\(m.n)").font(CorReplay.mono(12.4, .bold)).tracking(0.75)
                        .foregroundColor(Color.white.opacity(m.descarte ? 0.28 : 0.55))
                        .fixedSize().offset(x: m.x * w + 3, y: -3)
                }
                if let f = barra.loopFaixa {
                    Rectangle().fill(CorReplay.ouro.opacity(0.18))
                        .overlay(alignment: .leading) { Rectangle().fill(CorReplay.ouro).frame(width: 2) }
                        .overlay(alignment: .trailing) { Rectangle().fill(CorReplay.ouro).frame(width: 2) }
                        .frame(width: max(4, (f.b - f.a) * w), height: h * 0.84)
                        .offset(x: f.a * w, y: h * 0.08)
                }
                if let a = barra.marcaA {
                    Rectangle().fill(CorReplay.ouro).frame(width: 2, height: h).offset(x: a * w)
                }
                RoundedRectangle(cornerRadius: 2).fill(Color.white)
                    .frame(width: 3, height: h * 0.8).offset(x: cursor * w - 1, y: h * 0.1)
            }
        }
    }
}

// MARK: - janela «REPLAY · ESCOLHER» (.rpe-fundo / .rpe-janela)

struct JanelaEscolha: View {
    @ObservedObject var modelo: ModeloTV
    /// 09/11 (obra «navegação lenta», mapa do foco): ao abrir, o foco ficava no selo do canto — desligado e escondido atrás da
    /// janela —, nenhum botão aparecia destacado e o aperto do meio fechava a janela. resetFocus/prefersDefaultFocus não
    /// tiraram o foco de lá (mapa-foco3); agora o foco é PEDIDO: o X enquanto a lista carrega e, quando ela chega, o dia
    /// marcado ou, sem marcado, o dia mais recente com sessões — uma vez só por abertura (trocar de mês não rouba o foco).
    @State private var jaFocou = false
    /// a última coluna (1, 2 ou 3) que teve o foco; «cima» no rodapé volta para ela (voltarA = pedido em curso)
    @State private var ultimaColuna = 2
    @State private var voltarA: Int? = nil
    /// a coluna de onde o foco DESCEU para o rodapé, gravada quando o rodapé ganha o foco (ver voltarAColuna)
    @State private var colunaDoRodape: Int? = nil
    /// 09/11 ~15h (Flávio: «quando você abre o stint, coloca a marcação e inicia no stint que você escolheu, aí depois
    /// clica para descer nas voltas»): apertou uma sessão → o foco vai para o 1º stint dela assim que os stints aparecem
    /// (na hora, se a sessão já está no cache; senão quando acabar de carregar). Apaga quando o stint ganha o foco.
    @State private var focarStint = false
    /// 10/11 (Flávio: «quando eu clico em 31 [...] e boto para baixo, ele está pulando lá para baixo, para o outro botão, ele
    /// na verdade deveria entrar [...] nas opções que ficam logo abaixo dele»): do dia da ÚLTIMA linha do calendário, o
    /// movimento nativo ia ao rodapé (medido no simulador: 31 → «Fechar»; 27 e 28 → sessão). «baixo» ali PEDE o foco na
    /// sessão (a marcada, ou a 1ª da lista) e confere, como voltarAColuna. `sessaoComFoco` = alguma sessão tem o foco.
    @State private var focarSessao = false
    @State private var sessaoComFoco = false

    /// «cima» no rodapé: pede o foco no botão marcado da última coluna (ou no primeiro dela). O pedido vale um instante
    /// (o pedirFoco do BotaoReplay só age quando liga) e é feito depois do movimento nativo, por cima dele.
    /// 09/11 12h (caso C, caminhos5/6 × 2/7): o movimento nativo às vezes termina DEPOIS do pedido e o foco fica na coluna
    /// vizinha (col2 → rodapé → cima caía no V1 da col3). Por isso o pedido CONFERE: se o foco caiu em outra coluna, pede de
    /// novo (no máximo 2 vezes a mais, ~0,6 s no total).
    /// 09/11 12h3x (diag caminhos11): às vezes o movimento nativo põe o foco na coluna vizinha ANTES de o «cima» chegar aqui,
    /// e ultimaColuna já virou a vizinha (k2 k3 MV3). Por isso a coluna de volta é a gravada quando o foco ENTROU no rodapé.
    private func voltarAColuna() {
        pedirColuna(colunaDoRodape ?? ultimaColuna, sobra: 2)
    }

    private func pedirColuna(_ n: Int, sobra: Int) {
        DispatchQueue.main.asyncAfter(deadline: .now() + 0.05) {
            voltarA = n
            DispatchQueue.main.asyncAfter(deadline: .now() + 0.25) {
                if voltarA == n { voltarA = nil }
                if ultimaColuna != n && sobra > 0 { pedirColuna(n, sobra: sobra - 1) }
            }
        }
    }

    /// «baixo» num dia da última linha do calendário: pede o foco na sessão e confere (até 2 vezes a mais, ~0,6 s).
    private func descerParaSessoes(sobra: Int = 2) {
        DispatchQueue.main.asyncAfter(deadline: .now() + 0.05) {
            focarSessao = true
            DispatchQueue.main.asyncAfter(deadline: .now() + 0.25) {
                focarSessao = false
                if !sessaoComFoco && sobra > 0 { descerParaSessoes(sobra: sobra - 1) }
            }
        }
    }

    var body: some View {
        GeometryReader { g in
            // 96% × 92% da tela (a web: min(1560px, 96vw) × min(900px, 92vh)), sem passar da área segura da TV
            let w = min(g.size.width * 0.96, g.size.width * (1 - 2 * TelaRaiz.margemLado))
            let h = g.size.height * 0.92
            ZStack {
                Color(red: 4 / 255, green: 5 / 255, blue: 8 / 255).opacity(0.72)
                VStack(spacing: 0) {
                    topo
                    filete
                    if let v = modelo.escolha {
                        // com o aviso «aguarde» as colunas apagam (o foco fica onde está; o aperto ali não faz fila)
                        let apagado = modelo.ocupadoReplay != nil
                        corpo(v, largura: w).frame(maxHeight: .infinity).opacity(apagado ? 0.4 : 1)
                        filete
                        pe(v.pe).opacity(apagado ? 0.4 : 1)
                    } else {
                        Text("abrindo o arquivo de sessões…").font(CorReplay.mono(20)).foregroundColor(CorReplay.status)
                            .frame(maxWidth: .infinity, maxHeight: .infinity)
                    }
                }
                .frame(width: w, height: h)
                .background(RoundedRectangle(cornerRadius: 14).fill(CorReplay.janela))
                .overlay(RoundedRectangle(cornerRadius: 14).stroke(CorReplay.bordaJanela, lineWidth: 1))
                .clipShape(RoundedRectangle(cornerRadius: 14))
                .shadow(color: .black.opacity(0.6), radius: 40, y: 30)
            }
            .frame(width: g.size.width, height: g.size.height)
        }
        .ignoresSafeArea()
        .font(CorReplay.mono(20))
        .foregroundColor(CorReplay.texto)
    }

    private var filete: some View { Rectangle().fill(CorReplay.filete).frame(height: 1) }

    // .rpe-topo: título ouro, estado (#9aa0aa; erro #f0b35a) e o fechar
    private var topo: some View {
        let erro = modelo.erroReplay
        let status = erro ?? modelo.escolha?.status ?? ""
        let vermelho = erro != nil || modelo.escolha?.erro == true
        return HStack(spacing: 24) {
            Text(modelo.escolha?.titulo ?? "REPLAY · ESCOLHER").font(CorReplay.mono(20, .bold)).tracking(20 * 0.12)
                .foregroundColor(CorReplay.ouro).fixedSize()
            if let o = modelo.ocupadoReplay, erro == nil {
                // trabalho longo do motor (indexar a sessão, montar o replay): diz o que está acontecendo, com o giro
                HStack(spacing: 14) {
                    ProgressView()
                    Text(status.isEmpty ? o : status + " · " + o).font(CorReplay.mono(17.6, .bold)).foregroundColor(CorReplay.ouro)
                        .lineLimit(1).minimumScaleFactor(0.7)
                }
                .frame(maxWidth: .infinity, alignment: .leading)
            } else {
                Text(status).font(CorReplay.mono(17.6)).foregroundColor(vermelho ? CorReplay.erro : CorReplay.status)
                    .lineLimit(1).minimumScaleFactor(0.7)
                    .frame(maxWidth: .infinity, alignment: .leading)
            }
            BotaoReplay(px: 11, py: 8, pedirFoco: !jaFocou && modelo.escolha == nil, acao: { modelo.fecharEscolha() }) {
                Image(systemName: "xmark")
            }
        }
        .padding(.horizontal, 24).padding(.vertical, 18)
        .focusSection()
    }

    // .rpe-corpo: 3 colunas .9 / 1.25 / 1.05 com filete entre elas
    private func corpo(_ v: VistaEscolha, largura: CGFloat) -> some View {
        HStack(spacing: 0) {
            colunaData(v.data).frame(width: largura * 0.9 / 3.2)
            Rectangle().fill(CorReplay.filete).frame(width: 1)
            colunaTocar(v.tocar).frame(width: largura * 1.25 / 3.2)
            Rectangle().fill(CorReplay.filete).frame(width: 1)
            colunaComp(v.comp).frame(maxWidth: .infinity)
        }
    }

    // MARK: miúdos das colunas

    /// .rpe-col h3: maiúsculas .82em .14em #9aa0aa; o <b> em #F5F0E0
    private func cab(_ t: String, _ forte: String? = nil) -> some View {
        (Text(t.uppercased()) + Text(forte.map { " " + $0 } ?? "").foregroundColor(CorReplay.texto))
            .font(CorReplay.mono(16.4, .bold)).tracking(16.4 * 0.14).foregroundColor(CorReplay.status)
            .lineLimit(1).minimumScaleFactor(0.7)
    }

    /// .rpe-aviso: #9aa0aa .88em
    private func aviso(_ t: String) -> some View {
        Text(t).font(CorReplay.mono(17.6)).foregroundColor(CorReplay.status).fixedSize(horizontal: false, vertical: true)
    }

    private func pequeno(_ t: String, _ cor: Color) -> some View {
        Text(t).font(CorReplay.mono(15.6)).foregroundColor(cor).lineLimit(1).minimumScaleFactor(0.6)
    }

    private func coluna<C: View>(_ n: Int, @ViewBuilder _ c: () -> C) -> some View {
        VStack(alignment: .leading, spacing: 14) { c() }
            .padding(.horizontal, 22).padding(.vertical, 20)
            .frame(maxHeight: .infinity, alignment: .top)
            .focusSection()
            .environment(\.aoFocarNaColuna) { ultimaColuna = n }
    }

    private func acao(_ a: String, v: String? = nil, n: Int? = nil, i: Int? = nil) {
        modelo.acaoEscolha(a, v: v, n: n, i: i)
    }

    /// cor do textinho de baixo do botão: marcado = a cor da marca a .8 (o «color:inherit; opacity:.8» da web)
    private func corPequena(_ marca: VistaEscolha.Marca?, marcado: Bool, corMarcado: Color) -> Color {
        if marcado { return corMarcado.opacity(0.8) }
        return CorReplay.doPedaco(marca?.cor, base: CorReplay.fraco)
    }

    // MARK: 1 · Data

    private func colunaData(_ d: VistaEscolha.Data) -> some View {
        // volta do rodapé: a sessão marcada; sem ela, o dia marcado (ou o mais recente)
        let sessaoMarcada = d.sessoes.contains { $0.marcado }
        return coluna(1) {
            cab(d.titulo)
            if let a = d.aviso { aviso(a) }
            if let m = d.mes {
                HStack(spacing: 12) {
                    BotaoReplay(px: 12, py: 8, acao: { acao("mes", v: m.anterior) }) { Image(systemName: "chevron.left") }
                        .disabled(m.anterior == nil)
                    Text(primeiraMaiuscula(m.rotulo)).fontWeight(.bold).lineLimit(1).minimumScaleFactor(0.7)
                        .frame(maxWidth: .infinity)
                    BotaoReplay(px: 12, py: 8, acao: { acao("mes", v: m.proximo) }) { Image(systemName: "chevron.right") }
                        .disabled(m.proximo == nil)
                }
                LazyVGrid(columns: Array(repeating: GridItem(.flexible(), spacing: 6), count: 7), spacing: 6) {
                    ForEach(Array(d.semana.enumerated()), id: \.offset) { _, s in
                        Text(s).font(CorReplay.mono(15.6)).foregroundColor(CorReplay.fraco).padding(.vertical, 3)
                    }
                    let dias = d.semanas.joined().compactMap { $0 }.filter { ($0.qtd ?? 0) > 0 }
                    let diaFoco = (dias.first { $0.marcado } ?? dias.last)?.dia
                    let celulas = Array(d.semanas.joined())
                    ForEach(Array(celulas.enumerated()), id: \.offset) { k, c in
                        // sem dia clicável embaixo (última linha com sessão): «baixo» vai às sessões
                        let semDiaEmbaixo = !celulas.indices.contains(k + 7) || celulas[k + 7].map { ($0.qtd ?? 0) == 0 } ?? true
                        diaDoCalendario(c, foco: c != nil && c?.dia == diaFoco, voltar: voltarA == 1 && !sessaoMarcada,
                                        descer: semDiaEmbaixo && !d.sessoes.isEmpty)
                    }
                }
            }
            cab("Sessões" + (d.sessoesDe != nil ? " de" : ""), d.sessoesDe)
            ScrollView {
                VStack(spacing: 8) {
                    if let a = d.avisoSessoes { aviso(a).frame(maxWidth: .infinity, alignment: .leading) }
                    let alvoDoBaixo = (d.sessoes.first { $0.marcado } ?? d.sessoes.first)?.id
                    ForEach(d.sessoes, id: \.id) { s in
                        BotaoReplay(marca: s.marcado ? CorReplay.ouro : nil, esticar: true,
                                    aoFocar: { sessaoComFoco = $0 },
                                    pedirFoco: (voltarA == 1 && s.marcado) || (focarSessao && s.id == alvoDoBaixo),
                                    acao: { acao("sessao", v: s.id); focarStint = true }) {
                            HStack {
                                Text(s.hora).lineLimit(1)
                                Spacer(minLength: 12)
                                pequeno(s.sub ?? "", CorReplay.fraco)
                            }
                        }
                    }
                }
                .padding(6)
            }
        }
    }

    /// Dia com sessão = botão com o número em ouro; sem sessão = número apagado (#3a3f49); fora do mês = vazio.
    @ViewBuilder private func diaDoCalendario(_ c: VistaEscolha.Data.Dia?, foco: Bool, voltar: Bool, descer: Bool) -> some View {
        if let c {
            if (c.qtd ?? 0) > 0 {
                BotaoReplay(marca: c.marcado ? CorReplay.ouro : nil, esticar: true, px: 0, py: 10,
                            aoFocar: { if $0 { jaFocou = true } }, pedirFoco: foco && (!jaFocou || voltar), acao: { acao("dia", v: c.dia) }) {
                    Text("\(c.n)").foregroundColor(CorReplay.ouro)
                }
                .onMoveCommand { d in if d == .down && descer { descerParaSessoes() } }
            } else {
                Text("\(c.n)").foregroundColor(CorReplay.vazio).padding(.vertical, 10)
            }
        } else {
            Color.clear.frame(height: 1)
        }
    }

    // MARK: 2 · Tocar

    private func colunaTocar(_ t: VistaEscolha.Tocar) -> some View {
        // volta do rodapé: a volta marcada; sem ela, o stint marcado; sem ele, o primeiro stint
        let voltaAlvo = t.stints.flatMap { $0.voltas }.first { $0.marcado }?.n
        let stintAlvo = voltaAlvo != nil ? nil : (t.stints.first { $0.marcado } ?? t.stints.first)?.k
        return coluna(2) {
            cab(t.titulo)
            if let a = t.aviso { aviso(a) }
            if let dica = t.dica { aviso(dica) }
            if t.aviso == nil {
                ScrollView {
                    VStack(alignment: .leading, spacing: 18) {
                        if t.semVoltas { aviso("nenhuma volta fechada nesta sessão") }
                        ForEach(t.stints, id: \.k) { st in
                            VStack(alignment: .leading, spacing: 9) {
                                // 09/11 ~15h (Flávio): escolheu a sessão → o foco vem para o 1º stint (focarStint); daqui
                                // ele desce para as voltas.
                                // 09/11 ~18h (Flávio: «não dá para ser assim, porque eu posso estar querendo o stint inteiro e
                                // comparar ele com uma volta, ou outro stint, outro trecho, então volta ao modelo anterior, quiser
                                // dar o play tem que ir embaixo e dar o play»): apertar o stint SÓ MARCA, como a volta e o trecho;
                                // a comparação fica como está e quem toca é o botão «Replay» do rodapé. O «toca na hora» das 15h saiu.
                                BotaoReplay(marca: st.marcado ? CorReplay.ouro : nil, esticar: true,
                                            aoFocar: { if $0 { focarStint = false } },
                                            pedirFoco: (voltarA == 2 && st.k == stintAlvo) || (focarStint && st.k == t.stints.first?.k),
                                            acao: { acao("stint", n: st.k) }) {
                                    HStack {
                                        Text(st.titulo).fontWeight(.bold).lineLimit(1)
                                        Spacer(minLength: 12)
                                        pequeno(st.sub, st.marcado ? CorReplay.ouro.opacity(0.8) : CorReplay.fraco)
                                    }
                                }
                                LazyVGrid(columns: [GridItem(.adaptive(minimum: 192), spacing: 7)], spacing: 7) {
                                    ForEach(st.voltas, id: \.n) { v in
                                        BotaoReplay(marca: v.marcado ? CorReplay.ouro : nil, esticar: true, alinhamento: .leading,
                                                    px: 12, py: 8, pedirFoco: voltarA == 2 && v.n == voltaAlvo,
                                                    acao: { acao("volta", n: v.n) }) {
                                            VStack(alignment: .leading, spacing: 2) {
                                                (Text("V\(v.n)").fontWeight(.bold) + Text(" " + v.tempo)).lineLimit(1).minimumScaleFactor(0.7)
                                                pequeno(v.marca?.t ?? " ", corPequena(v.marca, marcado: v.marcado, corMarcado: CorReplay.ouro))
                                            }
                                        }
                                    }
                                }
                            }
                        }
                    }
                    .padding(6)
                }
                .frame(maxHeight: .infinity)
                if let tr = t.trechos { trechos(tr) }
            }
        }
    }

    /// .rpe-trechos: embaixo da coluna, com filete em cima e no máximo ~38% da altura
    private func trechos(_ tr: VistaEscolha.Tocar.Trechos) -> some View {
        VStack(alignment: .leading, spacing: 9) {
            filete
            cab("Trechos" + (tr.voltaN != nil ? " da" : ""), tr.voltaN.map { "V\($0)" })
            if let a = tr.aviso { aviso(a) }
            if !tr.itens.isEmpty {
                ScrollView {
                    LazyVGrid(columns: [GridItem(.adaptive(minimum: 240), spacing: 7)], spacing: 7) {
                        ForEach(tr.itens, id: \.i) { item in
                            BotaoReplay(marca: item.marcado ? CorReplay.ouro : nil, esticar: true,
                                        acao: { acao("trecho", n: tr.voltaN, i: item.i) }) {
                                HStack {
                                    Text(item.nome).lineLimit(1).minimumScaleFactor(0.7)
                                    Spacer(minLength: 10)
                                    pequeno(item.tempo, item.marcado ? CorReplay.ouro.opacity(0.8) : CorReplay.fraco)
                                }
                            }
                        }
                    }
                    .padding(6)
                }
                .frame(maxHeight: 230)
            }
        }
    }

    // MARK: 3 · Comparar com

    private func colunaComp(_ c: VistaEscolha.Comp) -> some View {
        // volta do rodapé: a volta de comparação marcada; sem ela, o «Sem comparação»
        let compAlvo = c.voltas.first { $0.marcado && $0.ok }?.n
        return coluna(3) {
            cab(c.titulo)
            if let r = c.regra {
                textoDosPedacos(r, base: CorReplay.status).font(CorReplay.mono(17.6)).fixedSize(horizontal: false, vertical: true)
            }
            BotaoReplay(marca: c.semComp ? CorReplay.comp : nil, pedirFoco: voltarA == 3 && compAlvo == nil,
                        acao: { acao("sem-comp") }) { Text("Sem comparação") }
            if c.tipo != nil {
                LazyVGrid(columns: [GridItem(.adaptive(minimum: 116), spacing: 7)], alignment: .leading, spacing: 7) {
                    ForEach(c.dias, id: \.dia) { d in
                        BotaoReplay(marca: d.marcado ? CorReplay.comp : nil, esticar: true, px: 8, acao: { acao("comp-dia", v: d.dia) }) {
                            Text(d.rotulo).lineLimit(1).minimumScaleFactor(0.7)
                        }
                    }
                }
                if !c.sessoes.isEmpty {
                    LazyVGrid(columns: [GridItem(.adaptive(minimum: 116), spacing: 7)], alignment: .leading, spacing: 7) {
                        ForEach(c.sessoes, id: \.id) { s in
                            BotaoReplay(marca: s.marcado ? CorReplay.comp : nil, esticar: true, px: 8,
                                        acao: { acao("comp-sessao", v: s.id) }) {
                                Text(s.hora).lineLimit(1).minimumScaleFactor(0.7)
                            }
                        }
                    }
                }
                if let a = c.aviso { aviso(a) }
                ScrollView {
                    LazyVGrid(columns: [GridItem(.adaptive(minimum: 192), spacing: 7)], spacing: 7) {
                        ForEach(c.voltas, id: \.n) { l in
                            BotaoReplay(marca: l.marcado ? CorReplay.comp : nil, esticar: true, alinhamento: .leading,
                                        px: 12, py: 8, pedirFoco: voltarA == 3 && l.n == compAlvo,
                                        acao: { acao("comp-volta", n: l.n) }) {
                                VStack(alignment: .leading, spacing: 2) {
                                    (Text("V\(l.n)").fontWeight(.bold) + Text(" " + l.tempo)).lineLimit(1).minimumScaleFactor(0.7)
                                    // na TV não há «passar o mouse»: a volta recusada mostra o motivo no lugar da marca
                                    pequeno(l.ok ? (l.marca?.t ?? " ") : (l.motivo ?? l.marca?.t ?? " "),
                                            l.ok ? corPequena(l.marca, marcado: l.marcado, corMarcado: CorReplay.comp) : CorReplay.desligado)
                                }
                            }
                            .disabled(!l.ok)
                        }
                    }
                    .padding(6)
                }
                .frame(maxHeight: .infinity)
            }
        }
    }

    // MARK: rodapé (.rpe-pe)

    private func pe(_ p: VistaEscolha.Pe) -> some View {
        HStack(spacing: 14) {
            VStack(alignment: .leading, spacing: 3) {
                (Text("Tocar: ") + (p.tocar.map { Text($0).fontWeight(.bold).foregroundColor(CorReplay.ouro) }
                                    ?? Text("—").foregroundColor(CorReplay.fraco)))
                    .lineLimit(1).minimumScaleFactor(0.7)
                (Text("Comparar com: ") + (p.comparar.map { Text($0).fontWeight(.bold).foregroundColor(CorReplay.comp) }
                                           ?? Text("sem comparação").foregroundColor(CorReplay.fraco)))
                    .lineLimit(1).minimumScaleFactor(0.7)
                if let m = modelo.avisoReplay ?? p.motivo {
                    Text(m).font(CorReplay.mono(17.2)).foregroundColor(CorReplay.erro).lineLimit(2)
                }
            }
            .frame(maxWidth: .infinity, alignment: .leading)
            if p.aoVivo || modelo.replay != nil {
                BotaoReplay(minimo: 180, acao: { modelo.voltarAoVivo() }) {
                    HStack(spacing: 10) { Image(systemName: "dot.radiowaves.left.and.right"); Text("Voltar ao vivo") }.fontWeight(.bold)
                }
            }
            BotaoReplay(minimo: 180, acao: { modelo.fecharEscolha() }) { Text("Fechar").fontWeight(.bold) }
            BotaoReplay(cheio: true, minimo: 180, acao: { modelo.iniciarReplay() }) {
                HStack(spacing: 10) { Image(systemName: "play"); Text("Replay") }.fontWeight(.bold)
            }
            .disabled(!p.podeReplay)
        }
        .padding(.horizontal, 24).padding(.vertical, 18)
        .environment(\.aoFocarNaColuna) { colunaDoRodape = ultimaColuna }
        .focusSection()
        .onMoveCommand { d in if d == .up { voltarAColuna() } }
    }

    private func primeiraMaiuscula(_ s: String) -> String { s.prefix(1).uppercased() + s.dropFirst() }
}
