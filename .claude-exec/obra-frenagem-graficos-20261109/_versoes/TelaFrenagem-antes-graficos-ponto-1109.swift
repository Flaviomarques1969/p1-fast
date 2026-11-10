// TelaFrenagem.swift — visão FRENAGEM POR TRECHO do app da Apple TV (09/11/2026, aba refeita do zero com a comissão de
// frenagem). ESPELHO da htmlFrenagem() da TV do navegador (_design-reference/mockup-command-box-vista-piloto.html, linhas
// ~10472-10711: frGrafico, frDispersao, frFases, frCartao) — mesmas medidas (caixa 1389×720 desde 09/11 21h, gráfico 909×446, rodapé
// 262 + 262 + resto), mesmas cores (FR_COR) e mesmos textos. A CONTA não mora aqui: o pacote vem pronto do cérebro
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
private func ehOutra(_ n: Int, _ t: Frenagem.Trecho, _ sel: Int) -> Bool {
    n != sel && t.melhorTempo?.volta != n && t.melhorSaida?.volta != n
}

// MARK: - a tela

struct TelaFrenagem: View {
    /// largura da caixa (.tv-visao no arranjo do app: width 1389px); conteúdo = largura − 80 de margem
    static let largura: CGFloat = 1389
    let frenagem: Frenagem?
    @State private var curvaSel: Int?
    /// `-frenagem-volta <n>` na abertura (simctl launch …) escolhe a volta analisada — só para a prova no simulador, que
    /// não tem controle remoto que o Claude aperte; sem o argumento, nasce na última volta válida (igual à web).
    @State private var voltaSel: Int? = {
        let n = UserDefaults.standard.integer(forKey: "frenagem-volta")
        return n > 0 ? n : nil
    }()
    @FocusState private var foco: Alvo?
    enum Alvo: Hashable { case trecho(Int), volta(Int) }

    var body: some View {
        GeometryReader { g in
            // IGUAL à .tv-visao da TV do navegador: caixa 1389×720 escalada para caber, centrada. 09/11 21h (Flávio: «há um
            // espaço dos dois lados da tela na aba frenagem»): era 1280 de largura; 1389 = 1468 ÷ 1,05694, a largura da composição
            let k = min(g.size.width / TelaFrenagem.largura, g.size.height / 720)
            ZStack(alignment: .topLeading) {
                if let f = frenagem, f.ok, !f.trechos.isEmpty {
                    conteudo(f, k)
                } else {
                    vazio(k)
                }
            }
            .frame(width: TelaFrenagem.largura * k, height: 720 * k, alignment: .topLeading)
            .clipped()
            .frame(width: g.size.width, height: g.size.height)
        }
        .background(FR.fundo)
        .foregroundColor(FR.texto(1))
        .onChange(of: foco) { _, novo in
            switch novo {
            case .trecho(let j): curvaSel = j
            case .volta(let n): voltaSel = n
            case nil: break
            }
        }
    }

    private func vazio(_ k: CGFloat) -> some View {
        VStack(spacing: 12 * k) {
            Text("FRENAGEM · POR TRECHO").font(sans(15 * k, .semibold)).tracking(4.5 * k).foregroundColor(FR.tempo)
            Text(frenagem?.motivo.map { "Ainda sem freadas: \($0)." } ?? "Aguardando o cérebro.")
                .font(sans(24 * k, .light)).foregroundColor(FR.texto(0.62))
            Text("A análise aparece quando o carro fecha a primeira volta.").font(sans(16 * k)).foregroundColor(FR.texto(0.38))
        }
        .frame(width: TelaFrenagem.largura * k, height: 720 * k)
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

    private func conteudo(_ f: Frenagem, _ k: CGFloat) -> some View {
        let i = min(curvaSel ?? trechoInicial(f), f.trechos.count - 1)
        let t = f.trechos[i]
        let ns = f.voltas.map(\.n)
        let sel = voltaSel.flatMap { ns.contains($0) ? $0 : nil } ?? (f.voltas.last(where: \.valida) ?? f.voltas.last)?.n ?? -1
        return VStack(alignment: .leading, spacing: 8 * k) {
            topo(f, i, k)
            linhaVoltas(f, t, sel, k)
            HStack(alignment: .top, spacing: 16 * k) {
                GraficoTrecho(t: t, sel: sel).frame(width: GraficoTrecho.W * k, height: 446 * k)
                CartaoTrecho(t: t, sel: sel, k: k).frame(width: 384 * k, alignment: .topLeading)
            }
            HStack(alignment: .top, spacing: 16 * k) {
                Dispersao(t: t, sel: sel, campoTempo: false).frame(width: 262 * k, height: 162 * k)
                Dispersao(t: t, sel: sel, campoTempo: true).frame(width: 262 * k, height: 162 * k)
                // .frx-baixo: 262 + 262 + o resto (1309 − 32 − 524 = 753)
                let lf = TelaFrenagem.largura - 80 - 32 - 2 * 262
                Fases(t: t, sel: sel).frame(width: lf * k, height: Fases.altura(t, largura: lf, maximo: 162) * k)
            }
        }
        .frame(width: (TelaFrenagem.largura - 80) * k, alignment: .topLeading)
        .padding(.top, 24 * k).padding(.leading, 40 * k)
    }

    // .frx-topo: título + botões dos trechos
    private func topo(_ f: Frenagem, _ i: Int, _ k: CGFloat) -> some View {
        HStack(alignment: .center, spacing: 20 * k) {
            Text("FRENAGEM · POR TRECHO").font(sans(15 * k, .semibold)).tracking(4.5 * k).foregroundColor(FR.tempo)
                .fixedSize()
            if !f.temG {
                Text("sem força G nesta sessão").font(sans(12.5 * k)).foregroundColor(FR.ruim).fixedSize()
            }
            HStack(spacing: 4 * k) {
                ForEach(Array(f.trechos.enumerated()), id: \.offset) { j, tr in
                    botaoTrecho(j, tr.nome, j == i, k)
                }
            }
            Spacer(minLength: 0)
        }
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
                .padding(.vertical, 4 * k).padding(.horizontal, 10 * k)
                .background(RoundedRectangle(cornerRadius: 6 * k)
                    .fill(ativo ? Cor.ouro.opacity(0.14) : (focado ? FR.texto(0.05) : .clear)))
                .overlay(RoundedRectangle(cornerRadius: 6 * k)
                    .stroke(focado ? FR.texto(0.9) : (ativo ? Cor.ouro : .clear), lineWidth: (focado ? 2 : 1) * k))
        }
        .buttonStyle(EstiloSemPlaca())
        .focused($foco, equals: .trecho(j))
    }

    // .frx-voltas: rótulo, botões das voltas (rolam com o foco quando são muitas) e a legenda à direita
    private func linhaVoltas(_ f: Frenagem, _ t: Frenagem.Trecho, _ sel: Int, _ k: CGFloat) -> some View {
        HStack(alignment: .center, spacing: 6 * k) {
            Text("VOLTA ANALISADA").font(sans(9.5 * k, .semibold)).tracking(1.71 * k).foregroundColor(FR.texto(0.38))
                .fixedSize()
            ScrollViewReader { rolo in
                ScrollView(.horizontal, showsIndicators: false) {
                    HStack(spacing: 6 * k) {
                        ForEach(f.voltas, id: \.n) { v in botaoVolta(v, t, sel, k).id(v.n) }
                    }
                    .padding(.vertical, 2 * k)
                }
                .onAppear { rolo.scrollTo(sel, anchor: .trailing) }
            }
            legenda(t, k).fixedSize()
        }
    }

    private func botaoVolta(_ v: Frenagem.Volta, _ t: Frenagem.Trecho, _ sel: Int, _ k: CGFloat) -> some View {
        let ativo = v.n == sel
        let focado = foco == .volta(v.n)
        let txt = "V\(v.n) " + tempoVolta(v.tempoS) + (v.valida ? "" : " · " + (v.descarte ?? "descarte"))
        return Button { voltaSel = v.n } label: {
            HStack(spacing: 6 * k) {
                Circle().fill(corVolta(v.n, t, sel)).frame(width: 8 * k, height: 8 * k)
                Text(txt).font(mono(12 * k, ativo ? .semibold : .regular)).lineLimit(1).fixedSize()
            }
            .foregroundColor(ativo || focado ? FR.texto(1) : (v.valida ? FR.texto(0.62) : FR.texto(0.38)))
            .padding(.vertical, 4 * k).padding(.horizontal, 10 * k)
            .background(RoundedRectangle(cornerRadius: 6 * k).fill(focado ? FR.texto(0.05) : .clear))
            .overlay(RoundedRectangle(cornerRadius: 6 * k)
                .stroke(focado ? FR.texto(0.9) : (ativo ? FR.texto(0.55) : .clear), lineWidth: (focado ? 2 : 1) * k))
        }
        .buttonStyle(EstiloSemPlaca())
        .focused($foco, equals: .volta(v.n))
    }

    private func legenda(_ t: Frenagem.Trecho, _ k: CGFloat) -> some View {
        let mt = t.melhorTempo.map { " (V\($0.volta) " + numBR($0.s, casas: 2) + " s)" } ?? ""
        let ms = t.melhorSaida.map { " (V\($0.volta) " + numBR($0.kmh, casas: 1) + " km/h)" } ?? ""
        return HStack(spacing: 6 * k) {
            RoundedRectangle(cornerRadius: 2 * k).fill(FR.tempo).frame(width: 14 * k, height: 3 * k).padding(.leading, 10 * k)
            Text("melhor tempo no trecho" + mt)
            RoundedRectangle(cornerRadius: 2 * k).fill(FR.saida).frame(width: 14 * k, height: 3 * k).padding(.leading, 10 * k)
            Text("melhor saída" + ms)
        }
        .font(sans(11.5 * k)).foregroundColor(FR.texto(0.62)).lineLimit(1)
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
    /// 909 = caixa 1389 − 80 de margem − 16 − cartão 384 (web: var W = 909 em frGrafico)
    static let W: CGFloat = 909
    let t: Frenagem.Trecho
    let sel: Int

    var body: some View {
        Canvas { ctx, size in
            var c = ctx
            c.scaleBy(x: size.width / GraficoTrecho.W, y: size.height / 446)
            desenhar(Pincel(ctx: c))
        }
        .background(RoundedRectangle(cornerRadius: 6).fill(FR.texto(0.018)))
        .clipped()
    }

    private func desenhar(_ d: Pincel) {
        let W: CGFloat = GraficoTrecho.W, H: CGFloat = 446, L: CGFloat = 54, R: CGFloat = 16, T: CGFloat = 26, B: CGFloat = 26, GAP: CGFloat = 16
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

// MARK: - dispersão (frDispersao): ponto de frenagem × saída ou × tempo

private struct Dispersao: View {
    let t: Frenagem.Trecho
    let sel: Int
    /// false = kmhSaida (km/h, 1 casa, maior é melhor) · true = tempoS (s, 2 casas, menor é melhor)
    let campoTempo: Bool

    var body: some View {
        Canvas { ctx, size in
            var c = ctx
            c.scaleBy(x: size.width / 262, y: size.height / 162)
            desenhar(Pincel(ctx: c))
        }
        .clipped()
    }

    private func valor(_ p: Frenagem.Passagem) -> Double? { campoTempo ? p.tempoS : p.kmhSaida }

    private func desenhar(_ d: Pincel) {
        let W: CGFloat = 262, H: CGFloat = 162, L: CGFloat = 40, R: CGFloat = 10, T: CGFloat = 32, B: CGFloat = 24
        let titulo = campoTempo ? "PONTO DE FRENAGEM × TEMPO (S)" : "PONTO DE FRENAGEM × SAÍDA (KM/H)"
        let un = campoTempo ? "s" : "km/h", casas = campoTempo ? 2 : 1
        d.texto(titulo, 0, 11, 9.5, FR.texto(0.55), peso: .semibold, espaco: 1.4)
        let ps = t.passagens.filter { $0.freou == true && $0.pisou != nil && valor($0) != nil }
        guard ps.count >= 2 else {
            d.texto("poucas passagens", W / 2, H / 2, 12, FR.texto(0.4), .meio)
            return
        }
        let xs = ps.map { $0.pisou!.m }, ys = ps.map { valor($0)! }
        let a0 = xs.min()! - 4, a1 = xs.max()! + 4
        var b0 = ys.min()!, b1 = ys.max()!
        let fol = max((b1 - b0) * 0.18, campoTempo ? 0.05 : 0.6)
        b0 -= fol; b1 += fol
        func X(_ v: Double) -> CGFloat { L + CGFloat((v - a0) / (a1 - a0)) * (W - L - R) }
        func Y(_ v: Double) -> CGFloat { T + CGFloat((b1 - v) / (b1 - b0)) * (H - T - B) }
        let caixa = Path(CGRect(x: L, y: T, width: W - L - R, height: H - T - B))
        d.ctx.fill(caixa, with: .color(FR.texto(0.025)))
        d.ctx.stroke(caixa, with: .color(FR.texto(0.08)), lineWidth: 1)
        d.texto(numBR(b1, casas: casas), L - 5, T + 9, 10, FR.texto(0.42), .fim, mono: true)
        d.texto(numBR(b0, casas: casas), L - 5, H - B, 10, FR.texto(0.42), .fim, mono: true)
        d.texto(numBR(a0 + 4) + " m", L, H - 8, 10, FR.texto(0.42), mono: true)
        d.texto(numBR(a1 - 4) + " m", W - R, H - 8, 10, FR.texto(0.42), .fim, mono: true)
        d.texto("pisou →", (L + W - R) / 2, H - 8, 9, FR.texto(0.32), .meio)
        for p in ps {
            let cor = corVolta(p.volta, t, sel), cx = X(p.pisou!.m), cy = Y(valor(p)!)
            let r: CGFloat = p.volta == sel ? 7 : 5.5
            let bola = Path(ellipseIn: CGRect(x: cx - r, y: cy - r, width: 2 * r, height: 2 * r))
            if p.valida { d.ctx.fill(bola, with: .color(cor)) } else { d.ctx.stroke(bola, with: .color(cor), lineWidth: 1.6) }
            d.texto("V\(p.volta)", cx + 9, cy + 4, 10.5, ehOutra(p.volta, t, sel) ? FR.texto(0.5) : cor, peso: .semibold)
        }
        let td = t.tendencia
        let tx = td.vale
            ? "+10 m = " + numBR(campoTempo ? td.tempoPor10m : td.saidaPor10m, casas: campoTempo ? 2 : 1, sinal: true) + " " + un
            : "observação · \(td.n) de \(td.minimo)"
        d.texto(tx, W - R, 25, 9.5, FR.texto(0.40), .fim)
    }
}

// MARK: - fases (frFases): tempo do trecho por fase, uma barra por volta

private struct Fases: View {
    let t: Frenagem.Trecho
    let sel: Int
    static let W: CGFloat = 640, linha: CGFloat = 26, T: CGFloat = 22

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
        let W = Fases.W, linha = Fases.linha, T = Fases.T, L: CGFloat = 44, TXT: CGFloat = 236
        let somas = ps.map { p -> Double in
            let f = p.fases!; return (f.chegando ?? 0) + (f.pressao ?? 0) + (f.trail ?? 0) + (f.rolagem ?? 0) + (f.acelerando ?? 0)
        }
        let tot = max(somas.max() ?? 1, 1)
        d.texto("TEMPO DO TRECHO POR FASE · altura do vermelho = intensidade", 0, 11, 9.5, FR.texto(0.55), peso: .semibold, espaco: 1.4)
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
                + Text("rolou " + numBR(p.rolagemS, casas: 1) + " s").font(fonte).foregroundColor(corRol)
            d.texto(txt, W - TXT + 12, y + 16)
        }
    }
}

// MARK: - cartão da volta escolhida (frCartao)

private struct CartaoTrecho: View {
    let t: Frenagem.Trecho
    let sel: Int
    let k: CGFloat

    var body: some View {
        let p = t.passagens.first { $0.volta == sel }
        VStack(alignment: .leading, spacing: 9 * k) {
            HStack(alignment: .firstTextBaseline, spacing: 10 * k) {
                Text("V\(sel)").font(mono(24 * k, .semibold)).foregroundColor(FR.texto(1))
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
        t.font(sans(11.5 * k, .semibold)).tracking(11.5 * 0.07 * k).foregroundColor(FR.texto(0.62))
            .textCase(.uppercase).lineSpacing(11.5 * 0.45 * k)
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
        Text(v).font(mono(22 * k, .light)).foregroundColor(cor)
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
