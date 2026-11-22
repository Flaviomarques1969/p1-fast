// TelaFrenagem.swift — visão FRENAGEM POR TRECHO do app da Apple TV (09/11/2026, aba refeita do zero com a comissão de
// frenagem). ESPELHO da htmlFrenagem() da TV do navegador (_design-reference/mockup-command-box-vista-piloto.html, linhas
// ~10472-10790: frGrafico, frPontos, frDispersao, frFases, frCartao) — mesmas medidas (caixa 1389×720 desde 09/11 21h, gráfico 909×446,
// rodapé 1fr (os 2 gráficos de ponto, 380×128 cada) + 520 de fases), mesmas cores (FR_COR) e mesmos textos. A CONTA não mora aqui: o pacote vem pronto do cérebro
// (analisarFrenagemPorTrecho por criarFrenagemDaSessao, a MESMA casa da TV do navegador); esta tela só desenha.
// No controle remoto: deslizar nos botões dos trechos e das voltas já escolhe (o foco é a escolha, como na TelaFreadas).
// A tela antiga (TelaFreadas.swift, comparação curva × volta) fica no projeto, fora da troca de visões.

import SwiftUI

// MARK: - cores da comissão (FR_COR do mockup)

private func rgb(_ r: Double, _ g: Double, _ b: Double, _ a: Double = 1) -> Color {
    Color(red: r / 255, green: g / 255, blue: b / 255).opacity(a)
}
private enum FR {
    static let sel = rgb(245, 240, 224)
    static let tempo = rgb(0xD4, 0xAF, 0x37)
    static let saida = rgb(0x38, 0xBC, 0xFF)
    static let outra = rgb(245, 240, 224, 0.26)
    static let pressao = (255.0, 92.0, 92.0), trail = (255.0, 179.0, 71.0), rolagem = (170.0, 176.0, 190.0)
    static let acel = (91.0, 211.0, 138.0), chegando = (245.0, 240.0, 224.0)
    static let ouro1 = rgb(0xF0, 0xDC, 0xA0)     // --gold-1
    static let fundo = rgb(0x02, 0x03, 0x0A)     // .tv-visao
    static let bom = rgb(0x6B, 0xCF, 0x6B)       // --good
    static let ruim = rgb(0xFF, 0x55, 0x55)      // --bad
    static let atencao = rgb(0xFF, 0xB3, 0x47)   // .frx-atencao
    static func c(_ t: (Double, Double, Double), _ a: Double) -> Color { rgb(t.0, t.1, t.2, a) }
    static func texto(_ a: Double) -> Color { rgb(245, 240, 224, a) }
}

private func sans(_ s: CGFloat, _ w: Font.Weight = .regular) -> Font { .system(size: s, weight: w) }
private func mono(_ s: CGFloat, _ w: Font.Weight = .regular) -> Font {
    .system(size: s, weight: w, design: .monospaced).monospacedDigit()
}

/// frCorVolta: escolhida branca, melhor TEMPO do trecho ouro, melhor SAÍDA ciano, as outras cinza
private func corVolta(_ n: Int, _ t: Frenagem.Trecho, _ sel: Int) -> Color {
    if n == sel { return FR.sel }
    if t.melhorTempo?.volta == n { return FR.tempo }
    if t.melhorSaida?.volta == n { return FR.saida }
    return FR.outra
}
/// a faixa de barrinhas da volta analisada (.frx-b da web, 12/11): a mais rápida verde, a analisada laranja (a cor da FEITA)
private let FR_VERDE = rgb(0x3F, 0xE0, 0x8C), FR_LARANJA = rgb(0xFF, 0x8C, 0x42)
private func ehOutra(_ n: Int, _ t: Frenagem.Trecho, _ sel: Int) -> Bool {
    n != sel && t.melhorTempo?.volta != n && t.melhorSaida?.volta != n
}

// MARK: - a tela

/// altura da grade de 3 colunas entre o topo e a linha das voltas. 12/11 ~10h15 (Flávio): as visões subiram para o topo e a
/// linha das voltas desceu para o pé, 60% maior → 765,4 − 24 − topo 38 (30 + 8) − 8 − 8 − voltas 44,8 − 19 embaixo = 623
/// (era 720 − 24 − 35 − 8 − 28 − 8 − 19 = 598)
private let ALTURA_GRADE: CGFloat = 623
/// .frx-vobj da web (12/11): «VOLTA ANALISADA» + a volta escolhida = um objeto de LARGURA FIXA; as barrinhas ficam com o resto
private let VOBJ: CGFloat = 520
/// colunas da grade (.frx-grade3 da web: 3fr | 2fr | 320 na caixa dela; aqui 591 | 394 | 300 na caixa de 1309, vãos de 12).
/// 12/11 ~01h (Flávio): o espaço do formato da freada + rolagem (985 = 1309 − 300 − 24) se divide 60% | 40% (era 485 | 500).
/// 12/11 00h40 (Flávio, 2 capturas do gráfico velocidade × metros + força G: «este quadro não precisa»): o gráfico do trecho saiu
/// da coluna do meio — a rolagem ocupa a coluna inteira; GraficoTrecho fica no código, sem uso na tela
private let COL_FREADA: CGFloat = 591, COL_MEIO: CGFloat = 394, COL_DIR: CGFloat = 300

struct TelaFrenagem: View {
    /// largura da caixa (.tv-visao no arranjo do app: width 1389px); conteúdo = largura − 80 de margem
    static let largura: CGFloat = 1389
    /// 12/11 ~10h15: altura da caixa = o quadro + a faixa das visões que saiu de baixo (720 + 48 ÷ 1,05694 = 765,4; web:
    /// .tv-visao height 765.4px na Frenagem)
    static let altura: CGFloat = 765.4
    let frenagem: Frenagem?
    /// ao vivo (sem replay): a bolinha da última volta do trecho ganha o brilho e o delta (item 7 do painel 2105)
    var aoVivo: Bool = false
    /// TROCA DE QUADROS (Flávio 11/11 ~23h): o Ponto ideal e a Curva inteira DA SESSÃO (ao vivo ou a do replay, os mesmos que a
    /// aba Ponto ideal usa sem data escolhida) — o FORMATO DA FREADA (com o PLAY), a ROLAGEM com as voltas e as PASSAGENS vieram
    /// de lá; a FEITA do formato é a volta analisada. Os 2 gráficos de ponto e o «todas as voltas» foram para o Ponto ideal;
    /// «Tempo do trecho por fase» é o que a Rolagem já mostra embaixo dela (8a9cf013a) — ficou só lá.
    var ponto: PontoIdeal? = nil
    var curva: CurvaInteira? = nil
    /// STINT LONGO (12/11, painel p1fast-50-voltas-0219): a Curva inteira com a VOLTA ANALISADA dentro da freada (ModeloTV
    /// pede ao cérebro); vale quando a volta é a analisada de agora — senão a tela usa `curva` (a volta já estava comparada)
    var curvaDaVolta: (Int, CurvaInteira)? = nil
    var pedirVolta: (Int?) -> Void = { _ in }
    @State private var curvaSel: Int?
    /// `-frenagem-volta <n>` na abertura (simctl launch …) escolhe a volta analisada — só para a prova no simulador, que
    /// não tem controle remoto que o Claude aperte; sem o argumento, nasce na última volta válida (igual à web).
    @State private var voltaSel: Int? = {
        let n = UserDefaults.standard.integer(forKey: "frenagem-volta")
        return n > 0 ? n : nil
    }()
    /// FORMA | TEMPO no alto da caixa do formato da freada (vistaDaFreada da web: abre na forma)
    @State private var vista = "forma"
    /// o PLAY (curva-play-tela.js) — parado = a caixa inteira; tocando = a curva roda no palco da forma
    @State private var play = EstadoPlay()
    @State private var modo = ModoVoltas.inicial()
    @FocusState private var foco: Alvo?
    enum Alvo: Hashable { case trecho(Int), volta(Int), feita(Int), vista(String), play }
    /// o canto de cima à direita que o selo da TV ocupa (TelaRaiz mede; 0 = sem selo)
    @Environment(\.cantoDoSelo) private var cantoDoSelo

    var body: some View {
        GeometryReader { g in
            // IGUAL à .tv-visao da TV do navegador: caixa 1389×720 escalada para caber, centrada. 09/11 21h (Flávio: «há um
            // espaço dos dois lados da tela na aba frenagem»): era 1280 de largura; 1389 = 1468 ÷ 1,05694, a largura da composição
            let k = min(g.size.width / TelaFrenagem.largura, g.size.height / TelaFrenagem.altura)
            // 12/11: o canto agora tem selo + pílulas das visões; o topo acaba 40 antes da borda do desenho (a margem da caixa),
            // então a reserva desconta essa margem — sem isso o topo perdia 40 à toa e os trechos não cabiam numa linha
            let reserva = max(0, reservaDoSelo(tela: g.size.width, desenho: TelaFrenagem.largura * k, canto: cantoDoSelo, vao: 12 * k) - 40 * k)
            ZStack(alignment: .topLeading) {
                if let f = frenagem, f.ok, !f.trechos.isEmpty {
                    conteudo(f, k, reserva)
                } else {
                    vazio(k)
                }
            }
            .frame(width: TelaFrenagem.largura * k, height: TelaFrenagem.altura * k, alignment: .topLeading)
            .clipped()
            .frame(width: g.size.width, height: g.size.height)
        }
        .background(FR.fundo)
        .foregroundColor(FR.texto(1))
        // o trecho se escolhe APERTANDO o botão (com o PLAY no fim da barra, o foco atravessava os trechos no caminho — a mesma
        // lição do Ponto ideal de 11/11 12h3x); a volta analisada segue o foco, como sempre
        .onChange(of: foco) { _, novo in
            if case .volta(let n) = novo { voltaSel = n }
        }
        // trocar para a vista «Tempo», de curva, de MELHOR ou de FEITA volta à caixa inteira (chave do play da web)
        .onChange(of: vista) { _, nova in if nova == "tempo" { play.parar() } }
        .onChange(of: chaveDoPlay(tocaAgora)) { _, _ in play.parar() }
        // a volta analisada mais antiga que as 5 últimas entra na freada (curvaComVolta da web)
        .onAppear { pedirVolta(selAgora) }
        .onChange(of: selAgora) { _, n in pedirVolta(n) }
        .onDisappear { pedirVolta(nil) }
    }

    /// a volta analisada de agora (nil = sem frenagem)
    private var selAgora: Int? {
        guard let f = frenagem, f.ok, !f.trechos.isEmpty else { return nil }
        let s = escolhidos(f).sel
        return s >= 0 ? s : nil
    }
    /// a Curva inteira que a tela desenha: a com a volta analisada dentro, quando ela é a de agora (web: curvaComVolta(…, sel))
    private var curvaEf: CurvaInteira? {
        if let (v, c) = curvaDaVolta, v == selAgora { return c }
        return curva
    }

    private func vazio(_ k: CGFloat) -> some View {
        VStack(spacing: 12 * k) {
            Text("FRENAGEM · POR TRECHO").font(sans(15 * k, .semibold)).tracking(4.5 * k).foregroundColor(FR.tempo)
            Text(frenagem?.motivo.map { "Ainda sem freadas: \($0)." } ?? "Aguardando o cérebro.")
                .font(sans(24 * k, .light)).foregroundColor(FR.texto(0.62))
            Text("A análise aparece quando o carro fecha a primeira volta.").font(sans(16 * k)).foregroundColor(FR.texto(0.38))
        }
        .frame(width: TelaFrenagem.largura * k, height: TelaFrenagem.altura * k)
    }

    /// frTrechoInicial: o trecho em que o tempo das passagens válidas mais variou
    private func trechoInicial(_ f: Frenagem) -> Int {
        var melhor = 0, faixa = -1.0
        for (j, t) in f.trechos.enumerated() {
            let ts = t.passagens.filter { $0.valida }.compactMap(\.tempoS)
            let d = ts.count >= 2 ? (ts.max()! - ts.min()!) : -1
            if d > faixa { faixa = d; melhor = j }
        }
        return melhor
    }

    /// o trecho e a volta analisada de agora (htmlFrenagem da web)
    private func escolhidos(_ f: Frenagem) -> (i: Int, t: Frenagem.Trecho, sel: Int) {
        let i = min(curvaSel ?? trechoInicial(f), f.trechos.count - 1)
        let ns = f.voltas.map(\.n)
        let sel = voltaSel.flatMap { ns.contains($0) ? $0 : nil } ?? (f.voltas.last(where: \.valida) ?? f.voltas.last)?.n ?? -1
        return (i, f.trechos[i], sel)
    }
    /// a curva da Curva inteira deste trecho (casa pelo `i`, como a web)
    private func trechoCI(_ t: Frenagem.Trecho) -> CurvaInteira.Trecho? {
        guard let C = curvaEf, C.ok else { return nil }
        return C.trechos.first { $0.i == t.i }
    }
    /// o que o PLAY toca agora: o play da curva escolhida, com a FEITA = a volta analisada (nil = sem play que toque)
    private var tocaAgora: Tocando? {
        guard let f = frenagem, f.ok, !f.trechos.isEmpty, let C = curvaEf else { return nil }
        let e = escolhidos(f)
        guard let tc = trechoCI(e.t) else { return nil }
        return tocandoDa(C, tc, feita: e.sel)
    }
    /// o aperto no PLAY ↔ PAUSE; com a vista «Tempo» escolhida, o PLAY volta para a «Forma» e toca
    private func alternarPlay() {
        guard tocaAgora != nil else { play.parar(); return }
        if !play.tocando && vista == "tempo" { vista = "forma" }
        play.alternar(relogioDoPlay())
    }

    private func conteudo(_ f: Frenagem, _ k: CGFloat, _ reserva: CGFloat) -> some View {
        let e = escolhidos(f)
        return VStack(alignment: .leading, spacing: 8 * k) {
            topo(f, e.i, e.t, k, reserva)
            grade(e.t, e.sel, k)
                .frame(width: (TelaFrenagem.largura - 80) * k, height: ALTURA_GRADE * k, alignment: .topLeading)
            // 12/11 ~10h15: a linha da volta analisada no PÉ (onde ficava a faixa das visões)
            linhaVoltas(f, e.t, e.sel, k)
        }
        .frame(width: (TelaFrenagem.largura - 80) * k, alignment: .topLeading)
        .padding(.top, 24 * k).padding(.leading, 40 * k)
        .overlay(alignment: .topLeading) { linhaDeCima(k, reserva) }
    }

    /// com o PLAY ligado (tocando ou pausado), os números do instante na linha fina ACIMA do título: na web eles flutuam na
    /// barra ao lado do botão; no app esse lado é do selo da TV — moram aqui, fora da imagem, sem descer a tela (`reserva`)
    @ViewBuilder private func linhaDeCima(_ k: CGFloat, _ reserva: CGFloat) -> some View {
        if play.ativo, let T = tocaAgora {
            TimelineView(.animation(minimumInterval: 1.0 / 30, paused: !play.tocando)) { tl in
                NumerosDoPlay(Q: QuadroDoPlay(T, bruto: play.agoraS(tl.date.timeIntervalSinceReferenceDate)), k: k)
            }
            .frame(height: 22 * k)
            .padding(.top, 2 * k).padding(.leading, 40 * k).padding(.trailing, reserva)
            .accessibilityHidden(true)   // 22/11 item A: desenho sem botão fora da descrição para leitor de voz
        }
    }

    // .frx-grade3 da web: FORMATO DA FREADA | gráfico do trecho + ROLAGEM com as voltas | cartão da volta + PASSAGENS
    private func grade(_ t: Frenagem.Trecho, _ sel: Int, _ k: CGFloat) -> some View {
        let tc = trechoCI(t)
        let R = tc.flatMap { $0.ok ? papeis($0, sel) : nil }
        let tp = tc.flatMap { c in ponto?.trechos.first { $0.i == c.i } }
        return HStack(alignment: .top, spacing: 12 * k) {
            Group {
                if let tc {
                    CaixaFreada(t: tc, R: R, k: k, botaoFeita: { p in botaoFeita(p, R?.feita?.volta == p, k) },
                                vista: vista, botaoVista: { q in botaoVista(q, k) },
                                play: play, tocando: play.ativo ? tocaAgora : nil)
                } else {
                    msg("Sem o formato da freada nesta curva.", k)
                }
            }
            .frame(width: COL_FREADA * k, height: ALTURA_GRADE * k)
            VStack(spacing: 10 * k) {
                if let C = curvaEf, C.ok {
                    PainelRolagem(RL: C.rolagem, iSel: t.i, k: k, voltasLinha: 33.5, voltasBarra: 25,
                                  melhorV: tc.flatMap { $0.ok ? $0.refVolta : nil }, analisada: sel).frame(maxHeight: .infinity)
                }
            }
            .frame(width: COL_MEIO * k, height: ALTURA_GRADE * k, alignment: .top)
            // 22/11 item A (painel p1fast-desempenho-appletv-1241): a rolagem, o cartão e as passagens NÃO têm botão — saem da
            // descrição para leitor de voz (78% da fila principal no replay da Apple TV ia em remontar essa descrição)
            .accessibilityHidden(true)
            VStack(spacing: 10 * k) {
                CartaoTrecho(t: t, sel: sel, k: k, compacto: true)
                    .frame(maxWidth: .infinity, maxHeight: .infinity, alignment: .topLeading).clipped()
                if let tp {
                    FaixaPassagens(tp: tp, feitaV: R?.feita?.volta, comps: R?.comps.map(\.volta) ?? [], modo: modo, k: k, estreita: true)
                        .frame(height: 124 * k)
                }
            }
            .frame(width: COL_DIR * k, height: ALTURA_GRADE * k, alignment: .top)
            .accessibilityHidden(true)
        }
    }

    private func msg(_ s: String, _ k: CGFloat) -> some View {
        Text(s).font(sans(13 * k)).foregroundColor(FR.texto(0.62)).padding(14 * k)
            .frame(maxWidth: .infinity, maxHeight: .infinity, alignment: .topLeading)
            .background(RoundedRectangle(cornerRadius: 8 * k).fill(FR.texto(0.018)))
    }

    // .frx-topo: título + botões dos trechos + o PLAY (filete antes, como na web); o canto do selo da TV fica livre
    private func topo(_ f: Frenagem, _ i: Int, _ t: Frenagem.Trecho, _ k: CGFloat, _ reserva: CGFloat) -> some View {
        // 12/11: a linha de cima ganhou as visões e o selo (no canto, `reserva`): título em 2 linhas (FRENAGEM / POR TRECHO,
        // 13), vãos de 12 e trechos com folga de 6 — o mesmo aperto da web (.frx-topo-v); cabem 1309 de largura útil
        HStack(alignment: .center, spacing: 12 * k) {
            Text("FRENAGEM\nPOR TRECHO").font(sans(13 * k, .semibold)).tracking(3.9 * k).foregroundColor(FR.tempo)
                .lineSpacing(0).fixedSize()
            if !f.temG {
                Text("sem força G nesta sessão").font(sans(12.5 * k)).foregroundColor(FR.ruim).fixedSize()
            }
            HStack(spacing: 4 * k) {
                ForEach(Array(f.trechos.enumerated()), id: \.offset) { j, tr in
                    botaoTrecho(j, tr.nome, j == i, k)
                }
            }
            if let tc = trechoCI(t), tc.ok {
                BotaoPlay(toca: play.tocando, focado: foco == .play, k: k) { alternarPlay() }
                    .focused($foco, equals: .play)
                    .accessibilityIdentifier("frenagem-play")
                    .padding(.leading, 14 * k)
                    .overlay(alignment: .leading) { Rectangle().fill(Cor.filete).frame(width: max(1, k)) }
            }
            Spacer(minLength: 0)
        }
        .padding(.trailing, reserva)
        .frame(height: 30 * k)
        .padding(.bottom, 8 * k)
        .overlay(alignment: .bottom) { Rectangle().fill(Cor.filete).frame(height: max(1, k)) }
    }

    private func botaoTrecho(_ j: Int, _ nome: String, _ ativo: Bool, _ k: CGFloat) -> some View {
        let focado = foco == .trecho(j)
        let curto = nome.replacingOccurrences(of: #"^CURVA\s+"#, with: "", options: [.regularExpression, .caseInsensitive])
        return Button { curvaSel = j } label: {
            Text(curto).font(sans(13 * k, ativo ? .semibold : .regular))
                .foregroundColor(ativo ? FR.ouro1 : (focado ? FR.texto(1) : FR.texto(0.62)))
                .lineLimit(1).fixedSize()
                .padding(.vertical, 4 * k).padding(.horizontal, 6 * k)
                .background(RoundedRectangle(cornerRadius: 6 * k)
                    .fill(ativo ? Cor.ouro.opacity(0.14) : (focado ? FR.texto(0.05) : .clear)))
                .overlay(RoundedRectangle(cornerRadius: 6 * k)
                    .stroke(focado ? FR.texto(0.9) : (ativo ? Cor.ouro : .clear), lineWidth: (focado ? 2 : 1) * k))
        }
        .buttonStyle(EstiloSemPlaca())
        .focused($foco, equals: .trecho(j))
    }

    /// os botões FORMA | TEMPO da caixa do formato da freada
    private func botaoVista(_ q: String, _ k: CGFloat) -> AnyView {
        AnyView(Button { vista = q } label: { rotuloVista(q, sel: vista == q, focado: foco == .vista(q), k: k) }
            .buttonStyle(EstiloSemPlaca())
            .focused($foco, equals: .vista(q))
            .accessibilityIdentifier("frenagem-vista-" + q))
    }

    /// botão de uma volta da FEITA (.cif-v): a FEITA é a volta analisada — apertar troca a volta da tela inteira
    private func botaoFeita(_ volta: Int, _ sel: Bool, _ k: CGFloat) -> AnyView {
        AnyView(Button { voltaSel = volta } label: { rotuloFeita(volta, sel: sel, focado: foco == .feita(volta), k: k) }
            .buttonStyle(EstiloSemPlaca())
            .focused($foco, equals: .feita(volta)))
    }

    // .frx-voltas (12/11, painel p1fast-50-voltas-0219 item 1 = A — frFaixaVoltas da web): o rótulo, a volta analisada escrita por
    // extenso e a FAIXA DE BARRINHAS numa linha só — uma por volta, altura pelo tempo (a mais rápida válida é a mais baixa e
    // verde; descartada = apagada), a analisada laranja com contorno claro; ponto ouro/azul em cima = melhor tempo / melhor saída
    // no trecho. Cabe um stint de 50 voltas (os botões «V1 1:02,3» passavam da tela). O foco anda pelas barrinhas e escolhe.
    private func linhaVoltas(_ f: Frenagem, _ t: Frenagem.Trecho, _ sel: Int, _ k: CGFloat) -> some View {
        let vs = f.voltas
        let ts = vs.filter { $0.valida }.compactMap(\.tempoS)
        let lo = ts.min(), hi = ts.max()
        let melhor = lo.flatMap { l in vs.first { $0.valida && $0.tempoS == l } }?.n
        func alt(_ v: Frenagem.Volta) -> CGFloat {
            guard let tv = v.tempoS, let lo, let hi else { return 1 }
            if hi == lo { return tv == lo ? 0.6 : 1 }
            return CGFloat(max(0.2, min(1, 0.35 + 0.65 * (tv - lo) / (hi - lo))))
        }
        let vSel = vs.first { $0.n == sel }
        // 12/11 ~10h15 (Flávio): a linha no PÉ, sem a legenda, tudo 60% maior; «VOLTA ANALISADA» + a volta = objeto de largura
        // FIXA (VOBJ); a faixa fica com o resto da linha (1309 − 520 − 16): barrinha de 19,2 (afina até 4,8), vão de 3,2
        let n = CGFloat(max(1, vs.count)), maxW = (TelaFrenagem.largura - 80) - VOBJ - 16
        let barW = max(4.8, min(19.2, (maxW - 3.2 * (n - 1)) / n))
        return HStack(alignment: .center, spacing: 16 * k) {
            HStack(spacing: 16 * k) {
                Text("VOLTA ANALISADA").font(sans(15.2 * k, .semibold)).tracking(2.736 * k).foregroundColor(FR.texto(0.38))
                    .fixedSize()
                HStack(spacing: 9.6 * k) {
                    Circle().fill(vSel != nil && vSel?.n == melhor ? FR_VERDE : FR_LARANJA).frame(width: 12.8 * k, height: 12.8 * k)
                    Text(vSel.map { "V\($0.n) " + tempoVolta($0.tempoS) + ($0.valida ? "" : " · " + ($0.descarte ?? "descarte")) } ?? "—")
                        .font(mono(20 * k, vSel?.valida == false ? .regular : .semibold)).lineLimit(1).truncationMode(.tail)
                        .foregroundColor(vSel?.valida == false ? FR.texto(0.38) : FR.texto(1))
                }
                .accessibilityIdentifier("frenagem-volta-sel")
            }
            .frame(width: VOBJ * k, alignment: .leading)
            .clipped()
            HStack(alignment: .bottom, spacing: 3.2 * k) {
                ForEach(vs, id: \.n) { v in barrinha(v, t, sel, melhor, alt(v), barW, k) }
            }
            .frame(height: 41.6 * k)
            .accessibilityIdentifier("frenagem-faixa-voltas")
            Spacer(minLength: 0)
        }
        .frame(height: 44.8 * k)
    }

    private func barrinha(_ v: Frenagem.Volta, _ t: Frenagem.Trecho, _ sel: Int, _ melhor: Int?, _ h: CGFloat, _ w: CGFloat, _ k: CGFloat) -> some View {
        let ativo = v.n == sel, focado = foco == .volta(v.n), eMelhor = v.n == melhor
        let cor: Color = eMelhor ? FR_VERDE : ativo ? FR_LARANJA : !v.valida ? FR.texto(0.11) : focado ? FR.texto(0.55) : FR.texto(0.30)
        let marca: Color? = t.melhorTempo?.volta == v.n ? FR.tempo : t.melhorSaida?.volta == v.n ? FR.saida : nil
        return Button { voltaSel = v.n } label: {
            ZStack(alignment: .bottom) {
                Color.clear
                UnevenRoundedRectangle(topLeadingRadius: 3.2 * k, topTrailingRadius: 3.2 * k).fill(cor)
                    .frame(height: 41.6 * k * h * 0.78)
                    .overlay(UnevenRoundedRectangle(topLeadingRadius: 3.2 * k, topTrailingRadius: 3.2 * k)
                        .stroke(focado ? FR.texto(1) : (ativo ? FR.sel : .clear), lineWidth: (focado ? 2 : 1.5) * k))
                if let marca {
                    Circle().fill(marca).frame(width: 6.4 * k, height: 6.4 * k).frame(maxHeight: .infinity, alignment: .top)
                }
            }
            .frame(width: w * k, height: 41.6 * k)
        }
        .buttonStyle(EstiloSemPlaca())
        .focused($foco, equals: .volta(v.n))
        .accessibilityIdentifier("frenagem-volta-\(v.n)")
    }
}

// MARK: - pincel do Canvas (coordenadas do SVG do mockup; y do texto = linha de base, como no SVG)

private enum Ancora { case inicio, meio, fim }
private struct Pincel {
    let ctx: GraphicsContext
    func texto(_ s: String, _ x: CGFloat, _ y: CGFloat, _ tam: CGFloat, _ cor: Color, _ a: Ancora = .inicio,
               peso: Font.Weight = .regular, mono eMono: Bool = false, espaco: CGFloat = 0) {
        let t = Text(s).font(eMono ? mono(tam, peso) : sans(tam, peso)).tracking(espaco).foregroundColor(cor)
        ctx.draw(t, at: CGPoint(x: x, y: y), anchor: UnitPoint(x: a == .inicio ? 0 : a == .meio ? 0.5 : 1, y: 0.8))
    }
    /// largura do texto no mesmo espaço do desenho (para dois textos da mesma linha não encostarem)
    func largura(_ s: String, _ tam: CGFloat, peso: Font.Weight = .regular, espaco: CGFloat = 0) -> CGFloat {
        ctx.resolve(Text(s).font(sans(tam, peso)).tracking(espaco)).measure(in: CGSize(width: 10_000, height: 200)).width
    }
    func texto(_ t: Text, _ x: CGFloat, _ y: CGFloat, _ a: Ancora = .inicio) {
        ctx.draw(t, at: CGPoint(x: x, y: y), anchor: UnitPoint(x: a == .inicio ? 0 : a == .meio ? 0.5 : 1, y: 0.8))
    }
    func linha(_ x1: CGFloat, _ y1: CGFloat, _ x2: CGFloat, _ y2: CGFloat, _ cor: Color, _ w: CGFloat = 1, traco: [CGFloat] = []) {
        var p = Path(); p.move(to: CGPoint(x: x1, y: y1)); p.addLine(to: CGPoint(x: x2, y: y2))
        ctx.stroke(p, with: .color(cor), style: StrokeStyle(lineWidth: w, dash: traco))
    }
    func poligono(_ pts: [(CGFloat, CGFloat)], encher cor: Color) {
        ctx.fill(caminho(pts), with: .color(cor))
    }
    func poligono(_ pts: [(CGFloat, CGFloat)], contorno cor: Color, _ w: CGFloat) {
        ctx.stroke(caminho(pts), with: .color(cor), style: StrokeStyle(lineWidth: w, lineJoin: .round))
    }
    private func caminho(_ pts: [(CGFloat, CGFloat)]) -> Path {
        var p = Path()
        for (j, q) in pts.enumerated() { j == 0 ? p.move(to: CGPoint(x: q.0, y: q.1)) : p.addLine(to: CGPoint(x: q.0, y: q.1)) }
        p.closeSubpath()
        return p
    }
    /// hachura da ROLAGEM (pattern frx-hach do mockup: fundo leve + traços de 2 a 45°, passo 6)
    func hachura(_ r: CGRect, fundo: Double, traco: Double, opacidade: Double = 1, raio: CGFloat = 0) {
        var c = ctx
        c.opacity = opacidade
        let forma = Path(roundedRect: r, cornerRadius: raio)
        c.fill(forma, with: .color(FR.c(FR.rolagem, fundo)))
        c.clip(to: forma)
        var p = Path()
        let passo: CGFloat = 6 * 1.4142
        var x = r.minX - r.height
        while x < r.maxX + passo {
            p.move(to: CGPoint(x: x, y: r.maxY)); p.addLine(to: CGPoint(x: x + r.height, y: r.minY))
            x += passo
        }
        c.stroke(p, with: .color(FR.c(FR.rolagem, traco)), lineWidth: 2)
    }
}

// MARK: - gráfico grande (frGrafico): km/h em cima, G embaixo, fases da volta escolhida em faixas

private struct GraficoTrecho: View {
    let t: Frenagem.Trecho
    let sel: Int
    /// o tamanho do desenho em unidades da tela (frGrafico da web, opc { W, H }): 909 × 446 era a tela inteira; desde a troca
    /// de quadros (11/11 ~23h) a coluna do meio desenha NA LARGURA REAL dela (500 × 285) — letra no mesmo tamanho, sem esticar
    var W: CGFloat = 909
    var H: CGFloat = 446

    var body: some View {
        Canvas { ctx, size in
            var c = ctx
            c.scaleBy(x: size.width / W, y: size.height / H)
            desenhar(Pincel(ctx: c))
        }
        .background(RoundedRectangle(cornerRadius: 6).fill(FR.texto(0.018)))
        .clipped()
    }

    private func desenhar(_ d: Pincel) {
        let W = self.W, H = self.H, L: CGFloat = 54, R: CGFloat = 16, T: CGFloat = 26, B: CGFloat = 26, GAP: CGFloat = 16
        let hV = ((H - T - B - GAP) * 0.6).rounded(), hG = H - T - B - GAP - hV, yG0 = T + hV + GAP
        let x0 = t.eixo.deM, x1 = t.eixo.ateM
        let k0 = (((t.eixo.kmhMin ?? 60) - 4) / 10).rounded(.down) * 10
        let k1 = (((t.eixo.kmhMax ?? 160) + 4) / 10).rounded(.up) * 10
        let g0 = -1.0, g1 = 0.4
        func X(_ m: Double) -> CGFloat { L + CGFloat((m - x0) / (x1 - x0)) * (W - L - R) }
        func YV(_ v: Double) -> CGFloat { T + CGFloat((k1 - v) / (k1 - k0)) * hV }
        func YG(_ g: Double) -> CGFloat { yG0 + CGFloat((g1 - max(g0, min(g1, g))) / (g1 - g0)) * hG }

        // grades
        var v = k0
        while v <= k1 {
            d.linha(L, YV(v), W - R, YV(v), FR.texto(0.05))
            d.texto(String(Int(v)), L - 8, YV(v) + 4, 11, FR.texto(0.42), .fim, mono: true)
            v += 10
        }
        d.texto("KM/H", L - 8, T - 13, 9.5, FR.texto(0.55), .fim, espaco: 1.5)
        for g in [-0.8, -0.6, -0.4, -0.2, 0, 0.2] {
            d.linha(L, YG(g), W - R, YG(g), FR.texto(g == 0 ? 0.16 : 0.05))
            d.texto(numBR(g, casas: 1), L - 8, YG(g) + 4, 11, FR.texto(0.42), .fim, mono: true)
        }
        d.texto("G", L - 8, yG0 + 9, 9.5, FR.texto(0.55), .fim, espaco: 1.5)
        // linhas-guia de G (pisou −0,25 · soltou −0,10 · acelerando +0,08)
        for (g, r) in [(-0.25, "pisou −0,25"), (-0.10, "soltou −0,10"), (0.08, "acelera +0,08")] {
            d.linha(L, YG(g), W - R, YG(g), FR.texto(0.22), traco: [3, 5])
            d.texto(r, W - R - 4, YG(g) - 3, 9.5, FR.texto(0.38), .fim)
        }
        // metros
        var m = (x0 / 50).rounded(.up) * 50
        while m <= x1 {
            d.linha(X(m), T, X(m), H - B, FR.texto(0.04))
            if X(m) < W - R - 100 { d.texto(String(Int(m)), X(m), H - 8, 11, FR.texto(0.42), .meio, mono: true) }
            m += 50
        }
        d.texto("M DA ENTRADA", W - R, H - 8, 9.5, FR.texto(0.55), .fim, espaco: 1.5)

        // fases da volta escolhida (faixas)
        let p = t.passagens.first { $0.volta == sel }
        if let p, p.freou == true, let pis = p.pisou, let sol = p.soltou {
            let fx: [(Double?, Double?, (Double, Double, Double)?, Double, String)] = [
                (pis.m, p.fimPressao?.m, FR.pressao, 0.17, "PRESSÃO"), (p.fimPressao?.m, sol.m, FR.trail, 0.14, "TRAIL"),
                (sol.m, p.retomada?.m, nil, 0, "ROLAGEM"), (p.retomada?.m, x1, FR.acel, 0.07, "ACELERANDO")]
            for f in fx {
                guard let ini = f.0, let fim = f.1, fim > ini else { continue }
                let a = X(max(x0, ini)), b = X(min(x1, fim))
                if let cor = f.2 {
                    var c = d.ctx; c.opacity = 0.55
                    c.fill(Path(CGRect(x: a, y: T, width: b - a, height: hV)), with: .color(FR.c(cor, f.3)))
                    d.ctx.fill(Path(CGRect(x: a, y: yG0, width: b - a, height: hG)), with: .color(FR.c(cor, f.3)))
                } else {
                    d.hachura(CGRect(x: a, y: T, width: b - a, height: hV), fundo: 0.07, traco: 0.30, opacidade: 0.55)
                    d.hachura(CGRect(x: a, y: yG0, width: b - a, height: hG), fundo: 0.07, traco: 0.30)
                }
                if b - a > 34 {
                    d.texto(f.4, (a + b) / 2, yG0 + hG - 6, 9.5, FR.c(f.2 ?? FR.rolagem, 0.85), .meio, peso: .semibold, espaco: 1.4)
                }
            }
        }
        // entrada, ápice, saída
        for (mm, r) in [(Optional(0.0), "ENTRADA"), (t.apiceM, "ÁPICE"), (t.saidaM, "SAÍDA")] {
            guard let mm, mm >= x0, mm <= x1 else { continue }
            d.linha(X(mm), T, X(mm), H - B, FR.texto(0.30), traco: [2, 4])
            d.texto(r, X(mm) + 4, T + 11, 9.5, FR.texto(0.55), espaco: 1.4)
        }
        // linhas das voltas: cinza embaixo, depois ciano, ouro e a escolhida por cima
        func peso(_ n: Int) -> Int { n == sel ? 0 : t.melhorTempo?.volta == n ? 1 : t.melhorSaida?.volta == n ? 2 : 3 }
        func caminho(_ pts: [Frenagem.Ponto], _ valor: (Frenagem.Ponto) -> Double?, _ Y: (Double) -> CGFloat) -> Path {
            var path = Path(), novo = true
            for q in pts {
                guard let v = valor(q) else { novo = true; continue }
                let pt = CGPoint(x: X(q.m), y: Y(v))
                if novo { path.move(to: pt) } else { path.addLine(to: pt) }
                novo = false
            }
            return path
        }
        for se in t.series.sorted(by: { peso($0.volta) > peso($1.volta) }) {
            let cor = corVolta(se.volta, t, sel)
            let w: CGFloat = se.volta == sel ? 3 : peso(se.volta) < 3 ? 2.2 : 1.2
            d.ctx.stroke(caminho(se.pts, { $0.kmh }, YV), with: .color(cor), style: StrokeStyle(lineWidth: w, lineJoin: .round))
            var c = d.ctx; c.opacity = 0.9
            c.stroke(caminho(se.pts, { $0.g }, YG), with: .color(cor),
                     style: StrokeStyle(lineWidth: (w * 0.8 * 10).rounded() / 10, lineJoin: .round))
        }
        // pisada das voltas de referência (ouro e ciano): linha vertical tracejada + triângulo
        for (j, vol) in [(0, t.melhorTempo?.volta), (1, t.melhorSaida?.volta)] {
            guard let vol, vol != sel else { continue }
            if j == 1, t.melhorTempo?.volta == vol { continue }
            guard let pr = t.passagens.first(where: { $0.volta == vol }), pr.freou == true, let pp = pr.pisou else { continue }
            let cor = j == 0 ? FR.tempo : FR.saida, xx = X(pp.m)
            d.linha(xx, T, xx, H - B, cor.opacity(0.55), traco: [5, 4])
            if let kmh = pp.kmh { d.poligono([(xx - 6, YV(kmh) - 13), (xx + 6, YV(kmh) - 13), (xx, YV(kmh) - 4)], encher: cor) }
        }
        // marcadores da volta escolhida
        if let p, p.freou == true, let pis = p.pisou, let sol = p.soltou {
            func rot(_ x: CGFloat, _ y: CGFloat, _ s: String, _ a: Ancora = .inicio) {
                d.texto(s, x, y, 12, FR.sel, a, peso: .semibold, mono: true)
            }
            let xp = X(pis.m), yp = YV(pis.kmh ?? k1)
            d.linha(xp, T, xp, H - B, FR.sel.opacity(0.7))
            d.poligono([(xp - 8, yp - 17), (xp + 8, yp - 17), (xp, yp - 5)], encher: FR.sel)
            rot(xp + 8, yp - 20, "PISOU " + numBR(pis.m) + " m · " + numBR(pis.kmh) + " km/h")
            if let pc = p.pico {
                let xq = X(pc.m), yq = YG(pc.g)
                d.ctx.fill(Path(ellipseIn: CGRect(x: xq - 5.5, y: yq - 5.5, width: 11, height: 11)), with: .color(FR.sel))
                rot(xq + 9, yq + 4, numBR(pc.g, casas: 2) + " G")
            }
            if let sk = sol.kmh {
                let xs = X(sol.m), ys = YV(sk)
                d.poligono([(xs - 7, ys + 15), (xs + 7, ys + 15), (xs, ys + 4)], contorno: FR.sel, 2)
                rot(xs + 9, ys + 18, "SOLTOU " + numBR(sk))
            }
            if let mn = p.minima, let mk = mn.kmh {
                let xm = X(mn.m), ym = YV(mk)
                d.poligono([(xm, ym - 7), (xm + 7, ym), (xm, ym + 7), (xm - 7, ym)], encher: FR.sel)
                rot(xm, ym + 24, "MÍN " + numBR(mk, casas: 1), .meio)
            }
            if let rt = p.retomada, let rk = rt.kmh {
                let xr = X(rt.m), yr = YV(rk)
                d.poligono([(xr - 5, yr - 7), (xr + 6, yr), (xr - 5, yr + 7)], encher: FR.c(FR.acel, 1))
            }
            if let ks = p.kmhSaida, let sm = t.saidaM { rot(X(sm) - 6, YV(ks) - 10, "SAÍDA " + numBR(ks, casas: 1), .fim) }
        }
    }
}

// MARK: - os 2 gráficos de ponto de frenagem (frPontos + frDispersao; painel p1fast-frenagem-graficos-2105, 09/11)

/// .frx-pontos: veredito do trecho em cima, comparação da volta escolhida, os 2 gráficos lado a lado (gap 12)
struct PontosTrecho: View {
    let t: Frenagem.Trecho
    let sel: Int
    let aoVivo: Bool
    let k: CGFloat
    /// mapa de calor das outras sessões neste trecho (botão «todas as voltas»); vazio = desligado
    var calor: [OutrasFrenagem.Ponto] = []
    /// texto laranja ao lado do botão (textoDasOutras do cérebro); nil = botão desligado
    var textoOutras: String? = nil
    var botao: AnyView = AnyView(EmptyView())
    /// naTela (11/11 ~23h, no Ponto ideal): só as voltas dos botões «5 melhores»/«5 últimas» (e a escolhida) ganham bolinha e
    /// nome; as outras do dia ficam como ponto de fundo, sem nome (frDispersao da web). nil = todas com nome (como era)
    var naTela: [Int]? = nil

    var body: some View {
        let v = t.veredito
        let p = t.passagens.first { $0.volta == sel }
        VStack(alignment: .leading, spacing: 3 * k) {
            vereditoTexto(v).font(sans(12.5 * k)).lineSpacing(2 * k).fixedSize(horizontal: false, vertical: true)
            // .frx-linha: comparação + texto do mapa de calor + botão «todas as voltas»
            HStack(alignment: .center, spacing: 10 * k) {
                comparacao(p).font(mono(12.5 * k, .semibold)).lineLimit(1).truncationMode(.tail)
                    .frame(maxWidth: .infinity, alignment: .leading)
                if let tx = textoOutras {
                    Text(tx).font(sans(11 * k)).foregroundColor(rgb(255, 140, 66, 0.85)).lineLimit(1).fixedSize()
                }
                botao
            }
            HStack(alignment: .top, spacing: 12 * k) {
                Dispersao(t: t, sel: sel, campoTempo: false, aoVivo: aoVivo, calor: calor, naTela: naTela).aspectRatio(Dispersao.W / Dispersao.H, contentMode: .fit)
                Dispersao(t: t, sel: sel, campoTempo: true, aoVivo: aoVivo, calor: calor, naTela: naTela).aspectRatio(Dispersao.W / Dispersao.H, contentMode: .fit)
            }
        }
    }

    /// o começo («Observação, não regra (3 de 25 voltas).» / «Tendência (25 voltas):») em destaque, como o <b> da web
    private func vereditoTexto(_ v: Frenagem.Veredito?) -> Text {
        guard let v else { return Text("") }
        let txt = v.texto
        var corte: String.Index? = nil
        if txt.hasPrefix("Observação, não regra ("), let r = txt.range(of: ").") { corte = r.upperBound }
        else if txt.hasPrefix("Tendência ("), let r = txt.range(of: "):") { corte = r.upperBound }
        let destaque = v.tipo == "tendencia" ? rgb(0x3F, 0xE0, 0x8C) : FR.ouro1
        let inicio = corte.map { Text(String(txt[..<$0])).fontWeight(.semibold).foregroundColor(destaque) } ?? Text("")
        return inicio + comFaixaVerde(String(txt[(corte ?? txt.startIndex)...]))
    }

    /// «Faixa-alvo: 33 a 43 m.» na cor da faixa do gráfico (é a legenda dela)
    private func comFaixaVerde(_ s: String) -> Text {
        let normal = FR.texto(0.62)
        guard let a = s.range(of: "Faixa-alvo: "), let b = s.range(of: " m.", range: a.upperBound..<s.endIndex) else { return Text(s).foregroundColor(normal) }
        return Text(String(s[..<a.lowerBound])).foregroundColor(normal)
            + Text(String(s[a.lowerBound..<b.upperBound])).foregroundColor(rgb(63, 224, 140, 0.9))
            + Text(String(s[b.upperBound...])).foregroundColor(normal)
    }

    private func comparacao(_ p: Frenagem.Passagem?) -> Text {
        let fraco = FR.texto(0.38)
        if let c = p?.comparacao {
            return Text(c.texto).foregroundColor(FR.texto(1))
                + Text(" (contra o " + (c.rotulo ?? "melhor tempo") + ")").fontWeight(.regular).foregroundColor(fraco)
        }
        if p?.freou == true { return Text("V\(sel)").foregroundColor(FR.texto(1)) + Text(" é a referência deste trecho").fontWeight(.regular).foregroundColor(fraco) }
        return Text("V\(sel) não freou neste trecho").fontWeight(.regular).foregroundColor(fraco)
    }
}

/// frDispersao: ponto de frenagem × saída ou × tempo, com faixa-alvo, bolinha = força, anel vermelho = pior rolagem,
/// valor ao lado, grade fina, «mais tarde →», «faltam N voltas para virar regra» ou reta + faixa de confiança (≥ mínimo do cérebro, 25 desde 09/11)
private struct Dispersao: View {
    static let W: CGFloat = 380, H: CGFloat = 128
    let t: Frenagem.Trecho
    let sel: Int
    /// false = kmhSaida (km/h, 1 casa) · true = tempoS (s, 2 casas)
    let campoTempo: Bool
    let aoVivo: Bool
    /// outras sessões (botão «todas as voltas»): só desenho de fundo — não entram em tendência, faixa, veredito nem melhor
    var calor: [OutrasFrenagem.Ponto] = []
    /// as voltas que ganham bolinha e nome (PontosTrecho.naTela); nil = todas
    var naTela: [Int]? = nil

    var body: some View {
        Canvas { ctx, size in
            var c = ctx
            c.scaleBy(x: size.width / Dispersao.W, y: size.height / Dispersao.H)
            desenhar(Pincel(ctx: c))
        }
    }

    private func valor(_ p: Frenagem.Passagem) -> Double? { campoTempo ? p.tempoS : p.kmhSaida }

    private func desenhar(_ d: Pincel) {
        let W = Dispersao.W, H = Dispersao.H, L: CGFloat = 44, R: CGFloat = 12, T: CGFloat = 22, B: CGFloat = 20
        let titulo = campoTempo ? "PONTO × TEMPO NO TRECHO (S)" : "PONTO × SAÍDA (KM/H)"
        let un = campoTempo ? "s" : "km/h", casas = campoTempo ? 2 : 1
        let td = t.tendencia, fx = t.faixaAlvo
        let banda = td.vale ? (campoTempo ? td.bandaTempo : td.bandaSaida) : nil
        let faltam = td.faltam ?? max(0, td.minimo - td.n)
        let verde = rgb(0x3F, 0xE0, 0x8C)
        let direita = td.vale
            ? "+10 m mais tarde = " + numBR(campoTempo ? td.tempoPor10m : td.saidaPor10m, casas: casas, sinal: true) + " " + un
            : "faltam \(faltam) \(faltam == 1 ? "volta" : "voltas") para virar regra"
        // 12/11 (foto do simulador): a letra do app é mais larga que a da web — «PONTO × TEMPO NO TRECHO (S)» encostava no
        // «faltam 22 voltas…». Os dois são medidos e, se não cabem com 10 de folga, encolhem juntos (na web sobram 9 px)
        let soma = d.largura(titulo, 11, peso: .semibold, espaco: 1.2) + d.largura(direita, 11)
        let enc = soma > 0 ? min(1, (W - 10) / soma) : 1
        d.texto(titulo, 0, 12, 11 * enc, FR.texto(0.62), peso: .semibold, espaco: 1.2 * enc)
        d.texto(direita, W, 12, 11 * enc, td.vale ? verde : FR.texto(0.48), .fim)
        let ps = t.passagens.filter { $0.freou == true && $0.pisou != nil && valor($0) != nil }
        let quente = calor.filter { (campoTempo ? $0.tempoS : $0.kmhSaida) != nil && $0.m.isFinite }
        func vq(_ q: OutrasFrenagem.Ponto) -> Double { (campoTempo ? q.tempoS : q.kmhSaida)! }
        guard ps.count + quente.count >= 2 else {
            d.texto("poucas passagens", W / 2, H / 2 + 8, 12, FR.texto(0.4), .meio)
            return
        }
        var xs = ps.map { $0.pisou!.m }, ys = ps.map { valor($0)! }
        if let fx { xs += [fx.deM, fx.ateM] }
        if let banda { for q in banda { ys += [q.lo, q.hi] } }
        for q in quente { xs.append(q.m); ys.append(vq(q)) }
        let a0 = xs.min()! - 4, a1 = xs.max()! + 4
        var b0 = ys.min()!, b1 = ys.max()!
        let fol = max((b1 - b0) * 0.2, campoTempo ? 0.05 : 0.6)
        b0 -= fol; b1 += fol
        func X(_ v: Double) -> CGFloat { L + CGFloat((v - a0) / (a1 - a0)) * (W - L - R) }
        func Y(_ v: Double) -> CGFloat { T + CGFloat((b1 - v) / (b1 - b0)) * (H - T - B) }
        d.ctx.fill(Path(CGRect(x: L, y: T, width: W - L - R, height: H - T - B)), with: .color(FR.texto(0.02)))
        // grade fina: uma vertical a cada 10 m, 3 horizontais
        var g = (a0 / 10).rounded(.up) * 10
        while g <= a1 {
            d.linha(X(g), T, X(g), H - B, FR.texto(0.06))
            d.texto(numBR(g), X(g), H - B + 12, 9.5, FR.texto(0.40), .meio, mono: true)
            g += 10
        }
        for f in [0.25, 0.5, 0.75] as [CGFloat] { let yy = T + f * (H - T - B); d.linha(L, yy, W - R, yy, FR.texto(0.05)) }
        d.texto(numBR(b1, casas: casas), L - 5, T + 8, 10, FR.texto(0.45), .fim, mono: true)
        d.texto(numBR(b0, casas: casas), L - 5, H - B, 10, FR.texto(0.45), .fim, mono: true)
        d.texto("mais tarde →", W - R, H - 1, 10, FR.texto(0.45), .fim)
        d.texto("m da entrada", L, H - 1, 10, FR.texto(0.32))
        // faixa-alvo (pisada do melhor tempo e da melhor saída ± 5 m)
        if let fx {
            let x0 = X(fx.deM), x1 = X(fx.ateM)
            d.ctx.fill(Path(CGRect(x: x0, y: T, width: max(1, x1 - x0), height: H - T - B)), with: .color(rgb(63, 224, 140, 0.09)))
            d.linha(x0, T, x0, H - B, rgb(63, 224, 140, 0.45), traco: [3, 3])
            d.linha(x1, T, x1, H - B, rgb(63, 224, 140, 0.45), traco: [3, 3])
            // sem etiqueta dentro do gráfico (caía em cima das bolinhas, 09/11): a frase de cima escreve «Faixa-alvo: …» nesta mesma cor
        }
        // MAPA DE CALOR das outras sessões (botão «todas as voltas»): bolhas translúcidas; onde se acumulam, esquenta
        for q in quente {
            let cx = X(q.m), cy = Y(vq(q))
            d.ctx.fill(Path(ellipseIn: CGRect(x: cx - 7, y: cy - 7, width: 14, height: 14)), with: .color(rgb(0xFF, 0x8C, 0x42, 0.24)))
        }
        // tendência (≥ MIN_TENDENCIA voltas, 25 desde 09/11): reta e faixa de confiança
        if let banda, banda.count > 1 {
            let contorno = banda.map { (X($0.m), Y($0.hi)) } + banda.reversed().map { (X($0.m), Y($0.lo)) }
            d.poligono(contorno, encher: rgb(63, 224, 140, 0.10))
            var reta = Path()
            for (j, q) in banda.enumerated() { let pt = CGPoint(x: X(q.m), y: Y(q.y)); j == 0 ? reta.move(to: pt) : reta.addLine(to: pt) }
            d.ctx.stroke(reta, with: .color(verde), lineWidth: 1.6)
        }
        // a volta escolhida amarrada à referência dela (a mesma volta acesa nos 2 gráficos)
        if let pSel = ps.first(where: { $0.volta == sel }), let c = pSel.comparacao, let pRef = ps.first(where: { $0.volta == c.contra }) {
            d.linha(X(pRef.pisou!.m), Y(valor(pRef)!), X(pSel.pisou!.m), Y(valor(pSel)!), FR.texto(0.45), traco: [2, 3])
        }
        // bolinhas: tamanho = força da pisada; anel vermelho = pior rolagem do trecho; valor ao lado (a escolhida por cima)
        for p in ps.sorted(by: { ($0.volta == sel ? 1 : 0) < ($1.volta == sel ? 1 : 0) }) {
            // fora dos botões (naTela): ponto de fundo, sem nome — r 2,6, cor do texto a .30 (data-frx="fundo" da web)
            if let naTela, p.volta != sel, !naTela.contains(p.volta) {
                let cx = X(p.pisou!.m), cy = Y(valor(p)!)
                d.ctx.fill(Path(ellipseIn: CGRect(x: cx - 2.6, y: cy - 2.6, width: 5.2, height: 5.2)), with: .color(FR.texto(0.30)))
                continue
            }
            let cor = corVolta(p.volta, t, sel), cx = X(p.pisou!.m), cy = Y(valor(p)!), r = 4 + CGFloat(p.forca ?? 0) * 6
            func circ(_ rr: CGFloat) -> Path { Path(ellipseIn: CGRect(x: cx - rr, y: cy - rr, width: 2 * rr, height: 2 * rr)) }
            let novo = aoVivo && p.volta == t.ultimaVolta
            if novo { d.ctx.fill(circ(11), with: .color(cor.opacity(0.18))) }
            if t.piorRolagem?.volta == p.volta { d.ctx.stroke(circ(r + 3.5), with: .color(rgb(0xFF, 0x6B, 0x6B)), lineWidth: 2) }
            if p.valida { d.ctx.fill(circ(r), with: .color(cor)) }
            if p.volta == sel { d.ctx.stroke(circ(r), with: .color(FR.sel), lineWidth: 2) }
            else if !p.valida { d.ctx.stroke(circ(r), with: .color(cor), lineWidth: 1.6) }
            let delta = novo ? (campoTempo ? p.comparacao?.tempoS : p.comparacao?.kmhSaida) : nil
            let rot = "V\(p.volta) " + numBR(valor(p), casas: casas) + (delta != nil ? " (" + numBR(delta, casas: casas, sinal: true) + ")" : "")
            let fim = cx > W - R - 92, folga = r + (t.piorRolagem?.volta == p.volta ? 7 : 4)   // texto fora do anel vermelho
            d.texto(rot, fim ? cx - folga : cx + folga, cy + 4, 11, ehOutra(p.volta, t, sel) ? FR.texto(0.6) : cor, fim ? .fim : .inicio,
                    peso: .semibold, mono: true)
        }
    }
}

// MARK: - fases (frFases): tempo do trecho por fase, uma barra por volta

private struct Fases: View {
    let t: Frenagem.Trecho
    let sel: Int
    static let W: CGFloat = 520, linha: CGFloat = 26, T: CGFloat = 22

    static func passagens(_ t: Frenagem.Trecho) -> [Frenagem.Passagem] { t.passagens.filter { $0.freou == true && $0.fases != nil } }
    static func alturaSvg(_ t: Frenagem.Trecho) -> CGFloat { T + CGFloat(max(1, passagens(t).count)) * linha + 6 }
    /// .frx-fases: width 100%, height auto, max-height 162 (o SVG encolhe por inteiro quando passa)
    static func altura(_ t: Frenagem.Trecho, largura: CGFloat, maximo: CGFloat) -> CGFloat {
        min(alturaSvg(t) * largura / W, maximo)
    }

    var body: some View {
        Canvas { ctx, size in
            let H = Fases.alturaSvg(t)
            let s = min(size.width / Fases.W, size.height / H)
            var c = ctx
            c.translateBy(x: (size.width - Fases.W * s) / 2, y: 0)
            c.scaleBy(x: s, y: s)
            desenhar(Pincel(ctx: c))
        }
    }

    private func desenhar(_ d: Pincel) {
        let ps = Fases.passagens(t)
        let W = Fases.W, linha = Fases.linha, T = Fases.T, L: CGFloat = 40, TXT: CGFloat = 304   // 304 (era 246): cabe «custou X de Y s» (11/11)
        let somas = ps.map { p -> Double in
            let f = p.fases!; return (f.chegando ?? 0) + (f.pressao ?? 0) + (f.trail ?? 0) + (f.rolagem ?? 0) + (f.acelerando ?? 0)
        }
        let tot = max(somas.max() ?? 1, 1)
        d.texto("TEMPO DO TRECHO POR FASE · altura do vermelho = força", 0, 11, 9.5, FR.texto(0.55), peso: .semibold, espaco: 1.4)
        guard !ps.isEmpty else {
            d.texto("sem passagem medida da linha de entrada até a saída", 0, 40, 12, FR.texto(0.4))
            return
        }
        for (j, p) in ps.enumerated() {
            let y = T + CGFloat(j) * linha, esc = (W - L - TXT) / CGFloat(tot), f = p.fases!
            var x = L
            let cor = corVolta(p.volta, t, sel)
            d.texto("V\(p.volta)", 0, y + 16, 12.5, ehOutra(p.volta, t, sel) ? FR.texto(0.6) : cor, peso: .semibold)
            let hInt = max(5, min(1, abs(p.intensidadeG ?? 0) / 0.8) * (linha - 6))
            let partes: [(Double?, (Double, Double, Double)?, Double, Bool)] = [
                (f.chegando, FR.chegando, 0.10, false), (f.pressao, FR.pressao, 0.85, true), (f.trail, FR.trail, 0.7, false),
                (f.rolagem, nil, 0, false), (f.acelerando, FR.acel, 0.45, false)]
            for parte in partes {
                let w = CGFloat(parte.0 ?? 0) * esc
                guard w > 0 else { continue }
                let h = parte.3 ? hInt : linha - 6, yy = y + 3 + (linha - 6 - h) / 2
                let r = CGRect(x: x, y: yy, width: max(0, w - 1), height: h)
                if let c = parte.1 {
                    d.ctx.fill(Path(roundedRect: r, cornerRadius: 2), with: .color(FR.c(c, parte.2)))
                } else {
                    d.hachura(r, fundo: 0.10, traco: 0.45, raio: 2)
                    d.ctx.stroke(Path(roundedRect: r, cornerRadius: 2), with: .color(FR.c(FR.rolagem, 0.45)), lineWidth: 1)
                }
                x += w
            }
            let corRol: Color = p.nivelRolagem == "perda" ? rgb(0xFF, 0x6B, 0x6B)
                : p.nivelRolagem == "atencao" ? FR.atencao : FR.texto(0.55)
            let fonte = mono(12)
            let txt = Text(numBR(p.intensidadeG, casas: 2) + " G · " + numBR(p.duracaoS, casas: 1) + " s · ")
                .font(fonte).foregroundColor(FR.texto(0.75))
                // Flávio 11/11 (painel p1fast-juntar-rolagem-fases-1950, item 2 = A): o mesmo «custou X de Y s» do quadro da Rolagem
                + Text(p.rolagemCustaS != nil ? "custou " + numBR(p.rolagemCustaS, casas: 2) + " de " + numBR(p.rolagemS, casas: 2) + " s"
                       : "rolou " + numBR(p.rolagemS, casas: 1) + " s").font(fonte).foregroundColor(corRol)
            d.texto(txt, W - TXT + 12, y + 16)
        }
    }
}

// MARK: - cartão da volta escolhida (frCartao)

private struct CartaoTrecho: View {
    let t: Frenagem.Trecho
    let sel: Int
    let k: CGFloat
    /// na coluna da direita da grade nova (.frx-c3-cartao da web, 11/11 ~23h): valor 19, sub 10,5, V 21, vão 6
    var compacto = false

    var body: some View {
        let p = t.passagens.first { $0.volta == sel }
        VStack(alignment: .leading, spacing: (compacto ? 6 : 9) * k) {
            HStack(alignment: .firstTextBaseline, spacing: 10 * k) {
                Text("V\(sel)").font(mono((compacto ? 21 : 24) * k, .semibold)).foregroundColor(FR.texto(1))
                Text(t.nome.uppercased()).font(sans(13 * k)).tracking(2.08 * k).foregroundColor(FR.tempo).lineLimit(1)
            }
            if let p, p.freou == true, let pis = p.pisou {
                corpo(p, pis)
            } else {
                Text(p == nil ? "sem passagem nesta volta" : p!.ok ? "não freou neste trecho" : (p!.motivo ?? "sem medida"))
                    .font(sans(15 * k)).foregroundColor(FR.texto(0.38)).padding(.top, 20 * k)
            }
        }
    }

    // .frx-sub: na TV do navegador herda o caixa-alta, o peso 600 e o espaçamento .07em da .frx-sub antiga (bloco VMIN,
    // mesma classe) — o app mostra igual ao que o Flávio vê no navegador
    private func sub(_ t: Text) -> some View {
        t.font(sans((compacto ? 10.5 : 11.5) * k, .semibold)).tracking((compacto ? 10.5 : 11.5) * 0.07 * k).foregroundColor(FR.texto(0.62))
            .textCase(.uppercase).lineSpacing((compacto ? 10.5 * 0.35 : 11.5 * 0.45) * k)
            .fixedSize(horizontal: false, vertical: true)
    }

    private func lin(_ rot: String, _ val: Text, _ sb: Text?) -> some View {
        VStack(alignment: .leading, spacing: 2 * k) {
            Text(rot.uppercased()).font(sans(9.5 * k, .semibold)).tracking(1.71 * k).foregroundColor(FR.texto(0.38))
            val.lineLimit(1).minimumScaleFactor(0.7)
            if let sb { sub(sb) }
        }
        .padding(.top, 6 * k)
        .frame(maxWidth: .infinity, alignment: .leading)
        .overlay(alignment: .top) { Rectangle().fill(Cor.ouro.opacity(0.12)).frame(height: max(1, k)) }
    }

    private func valor(_ v: String, _ peq: String, cor: Color = FR.texto(1)) -> Text {
        Text(v).font(mono((compacto ? 19 : 22) * k, .light)).foregroundColor(cor)
            + Text(" " + peq).font(sans(12 * k)).foregroundColor(FR.texto(0.38))
    }
    private func b(_ s: String, _ cor: Color) -> Text { Text(s).fontWeight(.bold).foregroundColor(cor) }
    private func fraco(_ s: String) -> Text { Text(s).foregroundColor(FR.texto(0.38)) }

    /// frDifM: metros da pisada — «no ponto» quem decide é o cérebro (foraDoPonto, régua única 5 m)
    private func difM(_ v: Frenagem.Versus?, _ regua: Double) -> Text {
        guard let d = v?.pisouM, d.isFinite else { return fraco("—") }
        if v?.foraDoPonto == false { return fraco("no ponto (até " + numBR(regua) + " m)") }
        return Text(numBR(abs(d)) + " m " + (d < 0 ? "mais cedo" : "mais tarde")).foregroundColor(FR.texto(1))
    }
    /// frDif: diferença com régua de ruído — dentro do ruído = «igual»
    private func dif(_ d: Double?, _ ruido: Double, _ casas: Int, _ un: String, bomMenor: Bool) -> Text {
        guard let d, d.isFinite else { return fraco("—") }
        if abs(d) <= ruido { return fraco("igual") }
        let bom = bomMenor ? d < 0 : d > 0
        return Text(numBR(d, casas: casas, sinal: true) + un).foregroundColor(bom ? FR.bom : FR.ruim)
    }

    @ViewBuilder private func corpo(_ p: Frenagem.Passagem, _ pis: Frenagem.MK) -> some View {
        let mt = t.melhorTempo, ms = t.melhorSaida, I = t.igual
        let nivP = ["firme": "firme", "media": "média", "hesitante": "hesitante"][p.nivelPisada ?? ""] ?? "—"
        let nivA = ["bom": "firme", "medio": "média", "timido": "tímida"][p.nivelAtaque ?? ""] ?? "—"
        let nivR = ["normal": "troca de pedal", "atencao": "atenção", "perda": "perda"][p.nivelRolagem ?? ""] ?? "—"

        // ponto de frenagem × melhor tempo e × melhor saída do trecho
        let pontoSub: Text = {
            var s = Text("")
            var tem = false
            if let mt, mt.volta != sel, let vt = p.vsTempo {
                s = s + b("× melhor tempo V\(mt.volta)", FR.tempo) + Text(" ") + difM(vt, I.m); tem = true
            }
            if let ms, ms.volta != sel, let vs = p.vsSaida {
                s = s + (tem ? Text("\n") : Text("")) + b("× melhor saída V\(ms.volta)", FR.saida) + Text(" ") + difM(vs, I.m)
            }
            if let mt, mt.volta == sel { s = s + b("esta é a volta de melhor tempo do trecho", FR.tempo) }
            return s
        }()
        lin("Ponto de frenagem", valor(numBR(pis.m), "m da entrada"), pontoSub)
        // textos montados em partes: a soma longa de String estoura o tempo de checagem do compilador
        let sustPct: Double? = p.sustentou.map { $0 * 100 }
        let intens1: String = "pico " + numBR(p.picoG, casas: 2) + " G · sustentou " + numBR(sustPct)
        let intens2: String = "% (" + nivP + ") · ataque " + numBR(p.ataqueS, casas: 2) + " s (" + nivA + ")"
        lin("Intensidade", valor(numBR(p.intensidadeG, casas: 2), "G médio na pressão"), Text(intens1 + intens2))
        let dur1: String = "pressão " + numBR(p.pressaoS, casas: 2) + " s · trail " + numBR(p.trailS, casas: 2) + " s · "
        let dur2: String = numBR(pis.kmh) + " → " + numBR(p.soltou?.kmh) + " km/h"
        lin("Duração", valor(numBR(p.duracaoS, casas: 2), "s · " + numBR(p.duracaoM) + " m"), Text(dur1 + dur2))
        let corRol = p.nivelRolagem == "perda" ? FR.ruim : p.nivelRolagem == "atencao" ? FR.atencao : FR.texto(1)
        let meio: String = {
            guard let c = p.rolagemCustaS, let r = p.rolagemS, c < r - 0.05 else { return "" }
            return " (" + numBR(r - c, casas: 2) + " s em meio de curva)"
        }()
        lin("Rolagem", valor(numBR(p.rolagemS, casas: 2), "s · " + numBR(p.rolagemM) + " m · " + nivR, cor: corRol),
            Text("sem freio e sem acelerar, do soltou até voltar a acelerar" + meio))
        HStack(alignment: .top, spacing: 12 * k) {
            lin("Saída", valor(numBR(p.kmhSaida, casas: 1), "km/h"), ms.map { ms in
                b("melhor V\(ms.volta)", FR.saida) + Text(" ")
                    + (ms.volta == sel ? fraco("é esta")
                       : dif(p.kmhSaida.flatMap { a in ms.kmh.map { a - $0 } }, I.kmh, 1, " km/h", bomMenor: false))
            })
            lin("Tempo no trecho", valor(numBR(p.tempoS, casas: 2), "s"), mt.map { mt in
                b("melhor V\(mt.volta)", FR.tempo) + Text(" ")
                    + (mt.volta == sel ? fraco("é esta")
                       : dif(p.tempoS.flatMap { a in mt.s.map { a - $0 } }, I.s, 2, " s", bomMenor: true))
            })
        }
        if let ms, ms.vale == false {
            // .frx-aviso: herda o caixa-alta, o peso 700 e o espaçamento .10em da .frx-aviso antiga (mesma classe)
            Text("A melhor saída (V\(ms.volta)) passou o trecho mais de 3% acima do melhor tempo: saída comprada com entrada lenta.")
                .font(sans(11.5 * k, .bold)).tracking(1.15 * k).textCase(.uppercase).foregroundColor(FR.atencao)
                .fixedSize(horizontal: false, vertical: true)
                .padding(.vertical, 6 * k).padding(.horizontal, 8 * k)
                .overlay(RoundedRectangle(cornerRadius: 6 * k).stroke(FR.atencao.opacity(0.3), lineWidth: max(1, k)))
        }
    }
}

// 22/11 item D (painel p1fast-desempenho-appletv-1241): a tela só se refaz quando o DADO dela muda. O modelo avisa as telas
// 10 vezes por segundo (o relógio do replay/ao vivo troca o quadro e a posição); com o `pedirVolta` (função — nunca «igual»)
// a Frenagem inteira era refeita a cada aviso. TelaVisoes usa `.equatable()`: compara só o que a tela desenha.
extension TelaFrenagem: Equatable {
    nonisolated static func == (a: TelaFrenagem, b: TelaFrenagem) -> Bool {
        MainActor.assumeIsolated {
            a.frenagem == b.frenagem && a.aoVivo == b.aoVivo && a.ponto == b.ponto && a.curva == b.curva
                && a.curvaDaVolta?.0 == b.curvaDaVolta?.0 && a.curvaDaVolta?.1 == b.curvaDaVolta?.1
        }
    }
}
