// TelaPontoIdeal.swift — visão PONTO IDEAL de freada do app da Apple TV (09/11/2026 ~22h30, painel
// p1fast-frenagem-grafico-unico-2232 = C alterada: «faça uma aba para ela. grande bem feita. premium [...] coloque os dois em
// gráficos incríveis. monte um gráfico de tendências por trecho. mostrando no mapa da pista»).
// ESPELHO da htmlPontoIdeal() da TV do navegador (_design-reference/mockup-command-box-vista-piloto.html: piMapa, piGraficoA,
// piGraficoB, piCartao) — mesmas medidas (caixa 1389×720; mapa 660; à direita A 616×292 em cima, B 312×292 + cartão 290
// embaixo), mesmas cores (PI_COR) e mesmos textos. A CONTA não mora aqui: o pacote vem pronto do cérebro (analisarPontoIdeal
// pela casa criarPontoIdealDaSessao, a MESMA da TV do navegador); esta tela só desenha.
// No controle remoto: deslizar nos botões das curvas já escolhe (o foco é a escolha, como na Frenagem).
// CALOR | 5 MELHORES (Flávio 10/11 ~00h: «com 30, 40, 50, 100 voltas vira bagunça»): Calor (padrão) = todas as passagens
// como mapa de calor + a melhor; 5 melhores = só as 5 de menor custo (t.cinco, da conta). O botão troca ao APERTAR (como o
// «todas as voltas» da Frenagem). `-ponto-modo cinco|ultimas` na abertura (simctl launch) escolhe o modo — só para a prova.
// 5 ÚLTIMAS (10/11 manhã: «as cinco melhores passagens e as cinco últimas passagens»): as 5 mais recentes (t.ultimas, da conta),
// com a melhor junto em verde nos gráficos A e B como referência; quadros e tabela = as 5, da mais antiga para a mais recente.
// CAMADAS (10/11 ~15h, painel p1fast-ponto-ideal-camadas-1456): Calor, 5 melhores, 5 últimas e IDEAL TEÓRICO ligam juntas
// (item 2 = B); o Ideal (item 1 = C) é o melhor de cada pedaço (t.teorico, da conta): losango ouro em A, B e no mapa, linha
// IDEAL na tabela e de que volta veio cada peça. `-ponto-modo cinco,ideal` na abertura liga as camadas da lista (só prova).

import SwiftUI

// MARK: - cores (PI_COR do mockup)

private func rgb(_ r: Double, _ g: Double, _ b: Double, _ a: Double = 1) -> Color {
    Color(red: r / 255, green: g / 255, blue: b / 255).opacity(a)
}
private enum PI {
    static let curva = rgb(0xD4, 0xAF, 0x37)      // o que se perdeu NA CURVA (ouro)
    static let reta = rgb(0x38, 0xBC, 0xFF)       // o que se perdeu NA RETA até a curva seguinte (ciano)
    static let ideal = rgb(0x3F, 0xE0, 0x8C)      // ponto/faixa ideal (verde)
    static let ruim = rgb(0xFF, 0x8A, 0x7A)
    static let ouro1 = rgb(0xE8, 0xC7, 0x66)
    static let ouro2 = rgb(0xD4, 0xAF, 0x37)
    static let ultimas = rgb(0x7D, 0xD3, 0xFC)    // 5 últimas quando junto com as 5 melhores (azul, PI_ULT da web)
    static let teorico = rgb(0xD4, 0xAF, 0x37)    // ideal teórico (losango ouro, PI_IDEAL da web)
    static let fundo = rgb(0x02, 0x03, 0x0A)
    static func texto(_ a: Double) -> Color { rgb(245, 240, 224, a) }
    static func prioridade(_ p: String?) -> Color { p == "saida" ? reta : p == "tempo" ? curva : texto(0.55) }
    static let rotuloPrioridade = ["saida": "a saída manda", "tempo": "o tempo na curva manda", "equilibrio": "saída e tempo pesam parecido"]
}

private func sans(_ s: CGFloat, _ w: Font.Weight = .regular) -> Font { .system(size: s, weight: w) }
private func mono(_ s: CGFloat, _ w: Font.Weight = .regular) -> Font {
    .system(size: s, weight: w, design: .monospaced).monospacedDigit()
}
/// CAMADAS ligadas (piCam da web): sempre fica pelo menos uma das 3 de passagens; o Ideal é por cima delas
struct CamadasPonto: Equatable {
    var calor = true, cinco = false, ultimas = false, ideal = false
    /// abre no Calor; `-ponto-modo cinco,ideal` (simctl launch) liga as camadas da lista — só para a prova
    static func inicial() -> CamadasPonto {
        let l = (UserDefaults.standard.string(forKey: "ponto-modo") ?? "").split(separator: ",").map(String.init)
        var c = CamadasPonto(calor: l.isEmpty || l.contains("calor"), cinco: l.contains("cinco"), ultimas: l.contains("ultimas"), ideal: l.contains("ideal"))
        if !(c.calor || c.cinco || c.ultimas) { c.calor = true }
        return c
    }
    func ligada(_ m: String) -> Bool { m == "calor" ? calor : m == "cinco" ? cinco : m == "ultimas" ? ultimas : ideal }
    /// liga/desliga uma camada (as 3 de passagens nunca ficam todas desligadas)
    func trocando(_ m: String) -> CamadasPonto {
        var n = self
        switch m { case "calor": n.calor.toggle(); case "cinco": n.cinco.toggle(); case "ultimas": n.ultimas.toggle(); default: n.ideal.toggle() }
        return n.calor || n.cinco || n.ultimas ? n : self
    }
}
/// piVoltas: voltas desenhadas como pontos = as 5 melhores e/ou as 5 últimas ligadas (sem repetir); [] = só o Calor
private func voltas(_ t: PontoIdeal.Trecho, _ cam: CamadasPonto) -> [Int] {
    var v = cam.cinco ? (t.cinco ?? []) : []
    if cam.ultimas { for x in t.ultimas ?? [] where !v.contains(x) { v.append(x) } }
    return v
}
/// 5 melhores + 5 últimas juntas: a volta que só está nas últimas sai em azul
private func soUltima(_ t: PontoIdeal.Trecho, _ cam: CamadasPonto, _ volta: Int) -> Bool { cam.cinco && !(t.cinco ?? []).contains(volta) }
/// piCurto: «CURVA DA BRUXA» → «BRUXA» (o mesmo nome nos botões e nos cartões do mapa)
private func curto(_ n: String) -> String {
    n.replacingOccurrences(of: #"^CURVA\s+(DA\s+|DO\s+)?"#, with: "", options: [.regularExpression, .caseInsensitive])
}
/// piPasso: passo da grade do eixo dos segundos (no máximo 6 linhas)
private func passo(_ r: Double) -> Double {
    for p in [0.05, 0.1, 0.2, 0.5, 1, 2, 5] where r / p <= 6 { return p }
    return 10
}

// MARK: - pincel (coordenadas do SVG do mockup; y do texto = linha de base, como no SVG)

private enum Ancora { case inicio, meio, fim }
private struct Pincel {
    let ctx: GraphicsContext
    func texto(_ s: String, _ x: CGFloat, _ y: CGFloat, _ tam: CGFloat, _ cor: Color, _ a: Ancora = .inicio,
               peso: Font.Weight = .regular, mono eMono: Bool = false, espaco: CGFloat = 0) {
        texto(Text(s).font(eMono ? mono(tam, peso) : sans(tam, peso)).tracking(espaco).foregroundColor(cor), x, y, a)
    }
    func texto(_ t: Text, _ x: CGFloat, _ y: CGFloat, _ a: Ancora = .inicio) {
        ctx.draw(t, at: CGPoint(x: x, y: y), anchor: UnitPoint(x: a == .inicio ? 0 : a == .meio ? 0.5 : 1, y: 0.8))
    }
    func linha(_ x1: CGFloat, _ y1: CGFloat, _ x2: CGFloat, _ y2: CGFloat, _ cor: Color, _ w: CGFloat = 1,
               traco: [CGFloat] = [], ponta: CGLineCap = .butt) {
        var p = Path(); p.move(to: CGPoint(x: x1, y: y1)); p.addLine(to: CGPoint(x: x2, y: y2))
        ctx.stroke(p, with: .color(cor), style: StrokeStyle(lineWidth: w, lineCap: ponta, dash: traco))
    }
    func ret(_ r: CGRect, _ cor: Color, raio: CGFloat = 0) { ctx.fill(Path(roundedRect: r, cornerRadius: raio), with: .color(cor)) }
    func contorno(_ r: CGRect, _ cor: Color, _ w: CGFloat, raio: CGFloat = 0, traco: [CGFloat] = []) {
        ctx.stroke(Path(roundedRect: r, cornerRadius: raio), with: .color(cor), style: StrokeStyle(lineWidth: w, dash: traco))
    }
    func bola(_ x: CGFloat, _ y: CGFloat, _ r: CGFloat, _ cor: Color, borda: Color, _ w: CGFloat) {
        let c = Path(ellipseIn: CGRect(x: x - r, y: y - r, width: 2 * r, height: 2 * r))
        ctx.fill(c, with: .color(cor)); ctx.stroke(c, with: .color(borda), lineWidth: w)
    }
    /// losango do ideal teórico (piLosango da web)
    func losango(_ x: CGFloat, _ y: CGFloat, _ r: CGFloat, _ cor: Color) {
        var p = Path()
        p.move(to: CGPoint(x: x, y: y - r)); p.addLine(to: CGPoint(x: x + r, y: y)); p.addLine(to: CGPoint(x: x, y: y + r))
        p.addLine(to: CGPoint(x: x - r, y: y)); p.closeSubpath()
        ctx.fill(p, with: .color(cor)); ctx.stroke(p, with: .color(PI.fundo), lineWidth: 2)
    }
    func aro(_ x: CGFloat, _ y: CGFloat, _ r: CGFloat, _ cor: Color, _ w: CGFloat) {
        ctx.stroke(Path(ellipseIn: CGRect(x: x - r, y: y - r, width: 2 * r, height: 2 * r)), with: .color(cor), lineWidth: w)
    }
}

/// Canvas desenhado nas unidades do SVG do mockup (W×H), esticado para o tamanho que a tela der.
private struct Desenho: View {
    let W: CGFloat, H: CGFloat
    let pintar: (Pincel) -> Void
    var body: some View {
        Canvas { ctx, tam in
            var c = ctx
            let e = min(tam.width / W, tam.height / H)
            c.translateBy(x: (tam.width - W * e) / 2, y: (tam.height - H * e) / 2)
            c.scaleBy(x: e, y: e)
            pintar(Pincel(ctx: c))
        }
    }
}

// MARK: - a tela

struct TelaPontoIdeal: View {
    static let largura: CGFloat = 1389
    let ponto: PontoIdeal?
    let pista: Pista?
    /// 10/11 (fora de dia de pista): «DIA 31/10 · 2 sessões» = a conta veio do último dia gravado; nil = ao vivo/replay
    var origem: String? = nil
    /// 10/11: o que a tela vazia diz enquanto procura a sessão gravada mais recente (nil = o aviso de sempre)
    var aviso: String? = nil
    @State private var curvaSel: Int?
    @State private var cam = CamadasPonto.inicial()
    @FocusState private var foco: Alvo?
    enum Alvo: Hashable { case curva(Int), modo(String) }

    var body: some View {
        GeometryReader { g in
            let k = min(g.size.width / TelaPontoIdeal.largura, g.size.height / 720)
            ZStack(alignment: .topLeading) {
                if let p = ponto, p.ok, !p.trechos.isEmpty { conteudo(p, k) } else { vazio(k) }
            }
            .frame(width: TelaPontoIdeal.largura * k, height: 720 * k, alignment: .topLeading)
            .clipped()
            .frame(width: g.size.width, height: g.size.height)
        }
        .background(PI.fundo)
        .foregroundColor(PI.texto(1))
        .onChange(of: foco) { _, novo in if case .curva(let j) = novo { curvaSel = j } }
    }

    private func vazio(_ k: CGFloat) -> some View {
        VStack(spacing: 12 * k) {
            Text("PONTO IDEAL DE FREADA").font(sans(15 * k, .semibold)).tracking(4.5 * k).foregroundColor(PI.ouro2)
            Text(aviso ?? ponto?.motivo.map { "Ainda sem conta: \($0)." } ?? "Aguardando o cérebro.")
                .font(sans(24 * k, .light)).foregroundColor(PI.texto(0.62))
            Text(aviso != nil ? "Em dia de pista, a análise segue o carro ao vivo." : "A análise aparece quando o carro fecha a primeira volta.")
                .font(sans(16 * k)).foregroundColor(PI.texto(0.38))
        }
        .frame(width: TelaPontoIdeal.largura * k, height: 720 * k)
    }

    // .pix: topo 35 · grade 660 | 637 (A em cima; B + cartão 290 embaixo), gap 12
    private func conteudo(_ p: PontoIdeal, _ k: CGFloat) -> some View {
        let i = min(curvaSel ?? 0, p.trechos.count - 1), t = p.trechos[i]
        let W = TelaPontoIdeal.largura - 80, altGrade: CGFloat = 633, dir = W - 660 - 12, meia = (altGrade - 12) / 2
        return VStack(alignment: .leading, spacing: 8 * k) {
            topo(p, i, k)
            HStack(alignment: .top, spacing: 12 * k) {
                caixa(k) {
                    VStack(alignment: .leading, spacing: 4 * k) {
                        HStack(alignment: .firstTextBaseline, spacing: 10 * k) {
                            Text("TENDÊNCIA POR TRECHO").font(sans(11 * k, .semibold)).tracking(1.54 * k).foregroundColor(PI.texto(0.62))
                            Text((cam.calor ? "todas as passagens, em ordem · verde = na melhor, vermelho mais forte = mais longe"
                                    + (cam.cinco || cam.ultimas ? " · risco = " + [cam.cinco ? "creme 5 melhores" : "", cam.ultimas ? "azul 5 últimas" : ""].filter { !$0.isEmpty }.joined(separator: ", ") : "")
                                 : cam.cinco && cam.ultimas ? "as 5 melhores e as 5 últimas (azul) · barra = custo acima da melhor"
                                 : cam.cinco ? "as 5 melhores passagens, da melhor para a 5ª · barra = custo acima da melhor"
                                 : "as 5 últimas passagens, da mais antiga para a mais recente · barra = custo acima da melhor")
                                 + (cam.ideal ? " · ◆ ouro = ideal teórico" : ""))
                                .font(sans(11 * k)).foregroundColor(PI.texto(0.38)).lineLimit(1)
                        }
                        MapaPontoIdeal(p: p, sel: i, pista: pista, cam: cam)
                    }
                }
                .overlay(alignment: .bottomLeading) {
                    VStack(alignment: .leading, spacing: 4 * k) {
                        // 10/11: fora de dia de pista, de qual sessão gravada veio a conta (não é ao vivo)
                        if let o = origem {
                            Text(o + " · sem carro na pista").font(sans(11 * k, .semibold)).tracking(1.4 * k)
                                .foregroundColor(PI.ouro2).lineLimit(1).fixedSize()
                        }
                        resumo(p, k)
                    }
                    .padding(.leading, 14 * k).padding(.bottom, 12 * k)
                }
                .frame(width: 660 * k, height: altGrade * k)
                VStack(spacing: 12 * k) {
                    caixa(k) { Desenho(W: 616, H: 292) { GraficoA(t: t, igualS: p.igualS, cam: cam).pintar($0) } }
                        .frame(width: dir * k, height: meia * k)
                    HStack(spacing: 12 * k) {
                        caixa(k) { Desenho(W: 312, H: 292) { GraficoB(t: t, cam: cam).pintar($0) } }
                            .frame(width: (dir - 12 - 290) * k, height: meia * k)
                        caixa(k) { CartaoPonto(t: t, igualS: p.igualS, k: k, cam: cam) }
                            .frame(width: 290 * k, height: meia * k)
                    }
                }
                .frame(width: dir * k, height: altGrade * k)
            }
        }
        .frame(width: W * k, alignment: .topLeading)
        .padding(.top, 24 * k).padding(.leading, 40 * k)
    }

    /// .pix-caixa: fundo levíssimo, filete, raio 8, respiro 8/10
    private func caixa<C: View>(_ k: CGFloat, @ViewBuilder _ c: () -> C) -> some View {
        c().padding(.vertical, 8 * k).padding(.horizontal, 10 * k)
            .frame(maxWidth: .infinity, maxHeight: .infinity, alignment: .topLeading)
            .background(RoundedRectangle(cornerRadius: 8 * k).fill(PI.texto(0.018)))
            .overlay(RoundedRectangle(cornerRadius: 8 * k).stroke(PI.texto(0.06), lineWidth: max(1, k)))
    }

    /// «a Vn deixou X s em ponto de freada nas N curvas» — na web fica no topo; no app, ao pé do mapa (canto livre)
    @ViewBuilder private func resumo(_ p: PontoIdeal, _ k: CGFloat) -> some View {
        if let r = p.resumo, let d = r.deixouS, let v = r.ultimaVolta {
            (Text("a V\(v) deixou ").foregroundColor(PI.texto(0.62))
             + Text(numBR(d, casas: 2) + " s").font(mono(15 * k, .semibold)).foregroundColor(PI.texto(1))
             + Text(" em ponto de freada nas \(p.trechos.count) curvas").foregroundColor(PI.texto(0.62)))
                .font(sans(12.5 * k)).lineLimit(1).fixedSize()
        }
    }

    // .pix-topo: título · botões das curvas · resumo «a Vn deixou X s» à direita
    private func topo(_ p: PontoIdeal, _ i: Int, _ k: CGFloat) -> some View {
        HStack(alignment: .center, spacing: 18 * k) {
            Text("PONTO IDEAL DE FREADA").font(sans(15 * k, .semibold)).tracking(4.5 * k).foregroundColor(PI.ouro2).fixedSize()
            HStack(spacing: 4 * k) {
                ForEach(Array(p.trechos.enumerated()), id: \.offset) { j, tr in botao(j, curto(tr.nome), j == i, k) }
            }
            // camadas (.pix-modo): filete à esquerda, como na web — ligam e desligam juntas
            HStack(spacing: 4 * k) {
                ForEach([("calor", "Calor"), ("cinco", "5 melhores"), ("ultimas", "5 últimas"), ("ideal", "Ideal teórico")], id: \.0) { m in botaoModo(m.0, m.1, k) }
            }
            .padding(.leading, 14 * k)
            .overlay(alignment: .leading) { Rectangle().fill(Cor.filete).frame(width: max(1, k)) }
            Spacer(minLength: 0)
            // o resumo «a Vn deixou X s» NÃO mora aqui no app (09/11 23h3x): o selo do replay fica DENTRO do quadro, no canto
            // de cima à direita, e cobria a frase (foto sim-ponto-2). Ele vai ao pé do mapa — ver resumo(_:_:).
        }
        .frame(height: 27 * k)
        .padding(.bottom, 8 * k)
        .overlay(alignment: .bottom) { Rectangle().fill(Cor.filete).frame(height: max(1, k)) }
    }

    private func botao(_ j: Int, _ nome: String, _ ativo: Bool, _ k: CGFloat) -> some View {
        let focado = foco == .curva(j)
        return Button { curvaSel = j } label: {
            Text(nome).font(sans(13 * k, ativo ? .semibold : .regular))
                .foregroundColor(ativo ? rgb(0xF0, 0xDC, 0xA0) : (focado ? PI.texto(1) : PI.texto(0.62)))
                .lineLimit(1).fixedSize()
                .padding(.vertical, 4 * k).padding(.horizontal, 10 * k)
                .background(RoundedRectangle(cornerRadius: 6 * k).fill(ativo ? Cor.ouro.opacity(0.14) : (focado ? PI.texto(0.05) : .clear)))
                .overlay(RoundedRectangle(cornerRadius: 6 * k)
                    .stroke(focado ? PI.texto(0.9) : (ativo ? Cor.ouro : .clear), lineWidth: (focado ? 2 : 1) * k))
        }
        .buttonStyle(EstiloSemPlaca())
        .focused($foco, equals: .curva(j))
    }

    /// botão da camada: liga/desliga ao apertar (o foco só realça) — ligada em ouro como o botão da curva escolhida
    private func botaoModo(_ m: String, _ nome: String, _ k: CGFloat) -> some View {
        let focado = foco == .modo(m), ativo = cam.ligada(m)
        return Button { cam = cam.trocando(m) } label: {
            Text(nome).font(sans(13 * k, ativo ? .semibold : .regular))
                .foregroundColor(ativo ? rgb(0xF0, 0xDC, 0xA0) : (focado ? PI.texto(1) : PI.texto(0.62)))
                .lineLimit(1).fixedSize()
                .padding(.vertical, 4 * k).padding(.horizontal, 10 * k)
                .background(RoundedRectangle(cornerRadius: 6 * k).fill(ativo ? Cor.ouro.opacity(0.14) : (focado ? PI.texto(0.05) : .clear)))
                .overlay(RoundedRectangle(cornerRadius: 6 * k)
                    .stroke(focado ? PI.texto(0.9) : (ativo ? Cor.ouro : .clear), lineWidth: (focado ? 2 : 1) * k))
        }
        .buttonStyle(EstiloSemPlaca())
        .focused($foco, equals: .modo(m))
    }
}

// MARK: - mapa da pista com o cartão de tendência de cada curva (piMapa)

private struct MapaPontoIdeal: View {
    let p: PontoIdeal
    let sel: Int
    let pista: Pista?
    let cam: CamadasPonto

    var body: some View {
        Canvas { ctx, tam in
            guard let pista, pista.pontos.count > 1 else {
                ctx.draw(Text("Mapa da pista indisponível nesta tela.").font(sans(13)).foregroundColor(PI.texto(0.38)),
                         at: CGPoint(x: tam.width / 2, y: tam.height / 2))
                return
            }
            let giro = pista.giro
            let tracado = pista.pontos.filter { $0.count >= 2 }.map { giro.aplicar($0[0], $0[1]) }
            // caixa inicial = o enquadramento do modo TV (VB_TV na web); sem ele, o traçado girado
            var cx0: Double, cy0: Double, cx1: Double, cy1: Double
            if let vb = pista.viewBoxTv, vb.count == 4 { (cx0, cy0, cx1, cy1) = (vb[0], vb[1], vb[0] + vb[2], vb[1] + vb[3]) }
            else {
                cx0 = tracado.map(\.0).min() ?? 0; cx1 = tracado.map(\.0).max() ?? 1
                cy0 = tracado.map(\.1).min() ?? 0; cy1 = tracado.map(\.1).max() ?? 1
            }
            // centro das curvas e cartões para fora da pista, sem encavalar (mesma busca da web: passo 24, até 600)
            let centros = p.trechos.compactMap { t -> (Double, Double)? in (t.mapa.apice ?? t.mapa.entrada).map { giro.aplicar($0.x, $0.y) } }
            let mx = centros.map(\.0).reduce(0, +) / Double(max(1, centros.count))
            let my = centros.map(\.1).reduce(0, +) / Double(max(1, centros.count))
            let CW = 200.0, CH = 104.0
            // painel ROLAGEM (piRolagem): desenhado em 360 × (96 + 30 por curva) e mostrado 1,5×
            let RL = p.rolagem, RK = 1.5, RW = 360 * RK, RH = Double(RL?.ok == true ? 96 + (RL?.porCurva.count ?? 0) * 30 : 90) * RK
            let vb = (cx0, cy0, cx1 - cx0, cy1 - cy0)
            // arrumar(): 1º as posições que ele escolheu arrastando na TV web (layout-ponto-ideal.json, deslocamento do ápice
            // pelo nome curto), 2º o painel da rolagem, 3º os automáticos sem encavalar — o MESMO arrumar() da web
            func arrumar(_ salvos: [String: [Double]], _ rSalvo: [Double]?) -> (cartoes: [(j: Int, g: (Double, Double), x0: Double, y0: Double)], rp: (Double, Double), caixa: (Double, Double, Double, Double)) {
                var ocup: [(Double, Double, Double, Double)] = [], pos: [Int: (Double, Double)] = [:]
                for (j, t) in p.trechos.enumerated() {
                    guard let a = t.mapa.apice ?? t.mapa.entrada, let sv = salvos[curto(t.nome)], sv.count == 2 else { continue }
                    let g = giro.aplicar(a.x, a.y); pos[j] = (g.0 + sv[0], g.1 + sv[1]); ocup.append((g.0 + sv[0], g.1 + sv[1], CW, CH))
                }
                let rp = rSalvo.flatMap { $0.count == 2 ? ($0[0], $0[1]) : nil } ?? (vb.0 - RW - 24, vb.1 + vb.3 / 2 - RH / 2)
                ocup.append((rp.0, rp.1, RW, RH))
                var out: [(j: Int, g: (Double, Double), x0: Double, y0: Double)] = []
                for (j, t) in p.trechos.enumerated() {
                    guard let a = t.mapa.apice ?? t.mapa.entrada else { continue }
                    let g = giro.aplicar(a.x, a.y)
                    if let q = pos[j] { out.append((j, g, q.0, q.1)); continue }
                    let dx = g.0 - mx, dy = g.1 - my, n = max(1e-9, hypot(dx, dy))
                    var x0 = 0.0, y0 = 0.0, passoBusca = 0.0
                    repeat {
                        x0 = g.0 + dx / n * (112 + passoBusca) - CW / 2
                        y0 = g.1 + dy / n * (92 + passoBusca) - CH / 2
                        passoBusca += 24
                    } while passoBusca < 600 && ocup.contains { r in x0 < r.0 + r.2 + 8 && x0 + CW + 8 > r.0 && y0 < r.1 + r.3 + 8 && y0 + CH + 8 > r.1 }
                    ocup.append((x0, y0, CW, CH)); out.append((j, g, x0, y0))
                }
                let cx = (ocup.map(\.0).min() ?? 0, ocup.map(\.1).min() ?? 0, ocup.map { $0.0 + $0.2 }.max() ?? 0, ocup.map { $0.1 + $0.3 }.max() ?? 0)
                return (out, rp, cx)
            }
            // QUADRO = pista + arrumação AUTOMÁTICA (não muda com o arrasto); só cresce se algo arrastado sair do que se vê
            let auto = arrumar([:], nil), lay = LayoutPontoIdeal.doPacote, feito = arrumar(lay?.cartoes ?? [:], lay?.rolagem)
            let cartoes = feito.cartoes, rp = feito.rp
            cx0 = min(cx0, auto.caixa.0); cy0 = min(cy0, auto.caixa.1); cx1 = max(cx1, auto.caixa.2); cy1 = max(cy1, auto.caixa.3)
            let M = 10.0, ar = tam.width / tam.height
            func enc(_ x: Double, _ y: Double, _ w: Double, _ h: Double) -> (Double, Double, Double, Double) {
                w / h < ar ? (x - (h * ar - w) / 2, y, h * ar, h) : (x, y - (w / ar - h) / 2, w, w / ar)
            }
            var v = enc(cx0 - M, cy0 - M, cx1 - cx0 + 2 * M, cy1 - cy0 + 2 * M)
            let ex = (feito.caixa.0 - M, feito.caixa.1 - M, feito.caixa.2 + M, feito.caixa.3 + M)
            if ex.0 < v.0 || ex.1 < v.1 || ex.2 > v.0 + v.2 || ex.3 > v.1 + v.3 {
                let x0 = min(v.0, ex.0), y0 = min(v.1, ex.1)
                v = enc(x0, y0, max(v.0 + v.2, ex.2) - x0, max(v.1 + v.3, ex.3) - y0)
            }
            let e = tam.width / v.2
            var c = ctx
            c.translateBy(x: -v.0 * e, y: -v.1 * e)
            c.scaleBy(x: e, y: e)
            let P = Pincel(ctx: c)
            // a pista: faixa larga de asfalto + linha fina
            var via = Path()
            for (i, q) in tracado.enumerated() { i == 0 ? via.move(to: CGPoint(x: q.0, y: q.1)) : via.addLine(to: CGPoint(x: q.0, y: q.1)) }
            via.closeSubpath()
            let escGiro = giro.matriz.count == 6 ? hypot(giro.matriz[0], giro.matriz[1]) : 1
            c.stroke(via, with: .color(PI.texto(0.06)), style: StrokeStyle(lineWidth: 26 * escGiro, lineCap: .round, lineJoin: .round))
            c.stroke(via, with: .color(PI.texto(0.30)), style: StrokeStyle(lineWidth: 1.2 / e, lineJoin: .round))
            // faixa e ponto ideal, aro da curva (prioridade)
            for (j, t) in p.trechos.enumerated() {
                guard let a = t.mapa.apice ?? t.mapa.entrada else { continue }
                if let f = t.mapa.faixa, f.count == 2, let f0 = f[0], let f1 = f[1] {
                    let a0 = giro.aplicar(f0.x, f0.y), a1 = giro.aplicar(f1.x, f1.y)
                    P.linha(a0.0, a0.1, a1.0, a1.1, PI.ideal.opacity(0.55), 12, ponta: .round)
                }
                if let id = t.mapa.ideal { let gi = giro.aplicar(id.x, id.y); P.bola(gi.0, gi.1, 7, PI.ideal, borda: PI.fundo, 2.5) }
                // ideal teórico: a pisada da peça teórica, losango ouro
                if cam.ideal, let tm = t.mapa.teorico { let gt = giro.aplicar(tm.x, tm.y); P.losango(gt.0, gt.1, 9, PI.teorico) }
                let g = giro.aplicar(a.x, a.y), s = j == sel
                P.aro(g.0, g.1, s ? 15 : 11, PI.prioridade(t.prioridade), s ? 3.5 : 2.2)
            }
            // cartões: nome · «Vn na melhor | +x s» · CALOR = faixa com todas as passagens em ordem (cor = custo acima da
            // melhor; cabe 100) · 5 MELHORES = barras das 5 de menor custo, da melhor para a 5ª
            for k in cartoes {
                let t = p.trechos[k.j], s = k.j == sel, cor = PI.prioridade(t.prioridade)
                let ax = max(k.x0, min(k.x0 + CW, k.g.0)), ay = max(k.y0, min(k.y0 + CH, k.g.1))
                P.linha(k.g.0, k.g.1, ax, ay, cor.opacity(0.45), 1.5)
                let r = CGRect(x: k.x0, y: k.y0, width: CW, height: CH)
                P.ret(r, rgb(2, 3, 10, 0.88), raio: 9)
                P.contorno(r, s ? PI.ouro2 : PI.texto(0.16), s ? 2.5 : 1.2, raio: 9)
                P.texto(curto(t.nome), k.x0 + 12, k.y0 + 27, 22, s ? PI.ouro1 : PI.texto(1), peso: .semibold)
                let dl = t.ultima?.deixouS
                let txt = dl == nil ? "sem volta medida" : "V\(t.ultima!.volta)" + (dl! <= p.igualS + 1e-9 ? " na melhor" : " +" + numBR(dl, casas: 2) + " s")
                P.texto(txt, k.x0 + 12, k.y0 + 47, 15, dl == nil ? PI.texto(0.4) : dl! <= p.igualS + 1e-9 ? PI.ideal : PI.ruim, mono: true)
                if cam.ideal, let te = t.teorico, te.deltaS < 0 { P.texto("◆" + numBR(te.deltaS, casas: 2, sinal: true), k.x0 + CW - 10, k.y0 + 47, 13, PI.teorico, .fim, mono: true) }
                let tvAll = t.tendenciaVoltas
                let maior = max(0.1, tvAll.compactMap(\.deltaS).max() ?? 0)
                let bx0 = k.x0 + 12, base = k.y0 + 56, alt = CH - 76
                let vsC = voltas(t, cam)
                if cam.calor || vsC.isEmpty {
                    let cw = (CW - 24) / Double(max(1, tvAll.count)), gap: Double = cw >= 8 ? 2 : cw >= 4 ? 1 : 0
                    for (q, v) in tvAll.enumerated() {
                        let d = v.deltaS ?? 0, emp = d <= p.igualS + 1e-9
                        P.ret(CGRect(x: bx0 + Double(q) * cw, y: base, width: max(0.8, cw - gap), height: alt),
                              emp ? PI.ideal : rgb(255, 138, 122, 0.18 + 0.72 * min(1, d / maior)), raio: gap > 0 ? 1.5 : 0)
                        // Calor junto com as listas: risco em cima (creme = 5 melhores, azul = 5 últimas)
                        if vsC.contains(v.volta) {
                            P.ret(CGRect(x: bx0 + Double(q) * cw, y: base - 4, width: max(0.8, cw - gap), height: 2.5),
                                  cam.cinco && (t.cinco ?? []).contains(v.volta) ? PI.texto(1) : PI.ultimas)
                        }
                    }
                    if tvAll.count <= 6 {
                        for (q, v) in tvAll.enumerated() { P.texto("V\(v.volta)", bx0 + Double(q) * cw + cw / 2, k.y0 + CH - 5, 14, PI.texto(0.5), .meio, mono: true) }
                    } else if let a = tvAll.first, let b = tvAll.last {
                        P.texto("V\(a.volta)", bx0, k.y0 + CH - 5, 14, PI.texto(0.5), mono: true)
                        P.texto("\(tvAll.count) passagens", bx0 + (CW - 24) / 2, k.y0 + CH - 5, 14, PI.texto(0.5), .meio, mono: true)
                        P.texto("V\(b.volta)", bx0 + CW - 24, k.y0 + CH - 5, 14, PI.texto(0.5), .fim, mono: true)
                    }
                    continue
                }
                let tv = vsC.compactMap { v in tvAll.first { $0.volta == v } }
                let bw = (CW - 24) / Double(max(1, tv.count)), fs: CGFloat = tv.count > 6 ? 11 : 14
                for (q, v) in tv.enumerated() {
                    let d = v.deltaS ?? 0, hh = max(2.5, d / maior * alt), emp = d <= p.igualS + 1e-9
                    P.ret(CGRect(x: k.x0 + 12 + Double(q) * bw + 2, y: base, width: max(3, bw - 5), height: hh),
                          emp ? PI.ideal : soUltima(t, cam, v.volta) ? PI.ultimas.opacity(0.75) : rgb(255, 138, 122, 0.75), raio: 1.5)
                    P.texto("V\(v.volta)", k.x0 + 12 + Double(q) * bw + bw / 2, k.y0 + CH - 5, fs, PI.texto(0.5), .meio, mono: true)
                }
            }
            var cr = c
            cr.translateBy(x: rp.0, y: rp.1); cr.scaleBy(x: RK, y: RK)
            PainelRolagem(RL: RL, iSel: p.trechos[sel].i).pintar(Pincel(ctx: cr))
        }
    }
}

/// posições salvas ao arrastar na TV web (fonte única web/command-box/layout-ponto-ideal.json, levada no pacote do app)
private struct LayoutPontoIdeal: Decodable {
    let cartoes: [String: [Double]]?; let rolagem: [Double]?
    static let doPacote: LayoutPontoIdeal? = Bundle.main.url(forResource: "layout-ponto-ideal", withExtension: "json")
        .flatMap { try? Data(contentsOf: $0) }.flatMap { try? JSONDecoder().decode(LayoutPontoIdeal.self, from: $0) }
}

// MARK: - ROLAGEM · onde focar (piRolagem, 360 × (96 + 30 por curva), mostrado 1,5×)

private struct PainelRolagem {
    let RL: PontoIdeal.Rolagem?
    let iSel: Int
    static func cor(_ n: String?) -> Color { n == "normal" ? PI.ideal : n == "atencao" ? PI.ouro2 : PI.ruim }

    func pintar(_ P: Pincel) {
        let RW = 360.0, RH = Double(RL?.ok == true ? 96 + (RL?.porCurva.count ?? 0) * 30 : 90)
        let r = CGRect(x: 0, y: 0, width: RW, height: RH)
        P.ret(r, rgb(2, 3, 10, 0.88), raio: 9); P.contorno(r, PI.texto(0.16), 1.2, raio: 9)
        P.texto("ROLAGEM · ONDE FOCAR", 14, 26, 16, PI.texto(0.78), peso: .semibold, espaco: 2)
        P.texto("nem freando nem acelerando · mediana por curva", 14, 46, 13, PI.texto(0.45))
        guard let RL, RL.ok else { P.texto("sem rolagem medida ainda", 14, 72, 14, PI.texto(0.4)); return }
        let bx = 128.0, bw = RW - 128 - 84   // 84 = número + folga: o traço da última volta nunca encosta no número
        var mx = max(1, RL.perdaS * 1.5)
        for c in RL.porCurva { mx = max(mx, c.medianaS ?? 0, c.ultima?.s ?? 0) }
        func X(_ v: Double) -> Double { bx + min(1, v / mx) * bw }
        let top = 60.0
        for (k, c) in RL.porCurva.enumerated() {
            let y = top + Double(k) * 30, sel = c.i == iSel
            if sel { P.ret(CGRect(x: 6, y: y - 2, width: RW - 12, height: 26), rgb(212, 175, 55, 0.12), raio: 5) }
            P.texto(curto(c.nome), 14, y + 16, 15, sel ? PI.ouro1 : PI.texto(1), peso: sel ? .semibold : .regular)
            if let m = c.medianaS {
                P.ret(CGRect(x: bx, y: y + 5, width: max(2, X(m) - bx), height: 12), PainelRolagem.cor(c.nivel).opacity(0.8), raio: 2)
                if let u = c.ultima?.s { P.linha(X(u), y + 1, X(u), y + 21, PI.texto(1), 2) }
                P.texto(numBR(m, casas: 2) + " s", RW - 14, y + 16, 15, PainelRolagem.cor(c.nivel), .fim, mono: true)
            } else { P.texto("sem medida", RW - 14, y + 16, 13, PI.texto(0.4), .fim) }
        }
        let yb = top + Double(RL.porCurva.count) * 30
        P.linha(X(RL.metaS), top - 4, X(RL.metaS), yb - 4, PI.ideal, 1.5, traco: [3, 3])
        P.texto("meta " + numBR(RL.metaS, casas: 2), X(RL.metaS), yb + 10, 12, PI.ideal, .meio, mono: true)
        P.texto((Text("volta típica: ").foregroundColor(PI.texto(0.55))
                + Text(numBR(RL.somaS, casas: 1) + " s").fontWeight(.semibold).foregroundColor(PI.texto(1))
                + Text(" rolando nas curvas · traço = última volta").foregroundColor(PI.texto(0.55))).font(sans(12)), 14, RH - 12)   // 12 (a web usa 13): a letra do app é mais larga e encostava na borda
    }
}

// MARK: - A · onde freou × quanto custou (piGraficoA, 616×292)

private struct GraficoA {
    let t: PontoIdeal.Trecho
    let igualS: Double
    let cam: CamadasPonto
    let W: CGFloat = 616, H: CGFloat = 292, L: CGFloat = 50, R: CGFloat = 12, T: CGFloat = 40, B: CGFloat = 30

    func pintar(_ P: Pincel) {
        // CALOR: todas as passagens (bolinha laranja translúcida, como o «todas as voltas» da Frenagem) + a melhor em verde.
        // 5 MELHORES: só as 5 de menor custo (t.cinco), com a pilha curva + reta de cada uma.
        // camadas juntas: o Calor desenha todas por baixo; os pontos cheios são as voltas das listas ligadas + a melhor
        let calor = cam.calor, lista = voltas(t, cam)   // 5 últimas: a melhor fica junto como referência
        let todas = t.passagens.filter { $0.valida && $0.freou && $0.pisouM != nil && $0.deltaS != nil }
        let ps = todas.filter { lista.contains($0.volta) || $0.melhor }
        let TE = cam.ideal ? t.teorico : nil, tePis = TE?.pisada
        guard let mel = t.melhor, !ps.isEmpty else {
            P.texto("sem passagem válida medida", W / 2, H / 2, 14, PI.texto(0.4), .meio); return
        }
        let td = t.tendencia, fx = t.faixa
        var xs = (calor ? todas : ps).map { $0.pisouM! }, ys = [0, igualS]
        for p in (calor ? todas : ps) { ys.append(p.deltaS!) }
        for p in ps where !lista.isEmpty { if let cs = p.curvaS, let mc = mel.curvaS { ys.append(cs - mc) } }
        if let te = TE, let pis = tePis { xs.append(pis.m); ys.append(te.deltaS) }
        if let fx { xs += [fx.deM, fx.ateM] }
        // 5 melhores: a escala de segundos é só delas (a curva de tendência sai recortada na borda, não estica a escala)
        if let cv = td.curva { for c in cv { xs.append(c.m); if calor { ys.append(c.s - mel.totalS) } } }
        let a0 = xs.min()! - 5, a1 = xs.max()! + 5
        var b0 = ys.min()!, b1 = ys.max()!
        let fol = max((b1 - b0) * 0.12, 0.03); b0 -= fol; b1 += fol
        func X(_ v: Double) -> CGFloat { L + (v - a0) / (a1 - a0) * (W - L - R) }
        func Y(_ v: Double) -> CGFloat { T + (v - b0) / (b1 - b0) * (H - T - B) }
        P.ret(CGRect(x: L, y: T, width: W - L - R, height: H - T - B), PI.texto(0.015))
        var g = (a0 / 10).rounded(.up) * 10
        while g <= a1 {
            P.linha(X(g), T, X(g), H - B, PI.texto(0.06))
            P.texto(numBR(g), X(g), H - B + 14, 11, PI.texto(0.42), .meio, mono: true)
            g += 10
        }
        let st = passo(b1 - b0)
        var v = (b0 / st).rounded(.up) * st
        while v <= b1 + 1e-9 {
            let zero = abs(v) < 1e-9
            P.linha(L, Y(v), W - R, Y(v), PI.texto(zero ? 0.22 : 0.05))
            P.texto(zero ? "0" : numBR(v, casas: st < 0.1 ? 2 : 1, sinal: true), L - 6, Y(v) + 4, 11, PI.texto(0.45), .fim, mono: true)
            v += st
        }
        // empate (até 0,04 s) e faixa ideal
        P.ret(CGRect(x: L, y: Y(0), width: W - L - R, height: max(1, Y(igualS) - Y(0))), PI.ideal.opacity(0.07))
        if let fx {
            let r = CGRect(x: X(fx.deM), y: T, width: max(2, X(fx.ateM) - X(fx.deM)), height: H - T - B)
            P.ret(r, PI.ideal.opacity(0.08)); P.contorno(r, PI.ideal.opacity(0.45), 1, traco: [3, 3])
        }
        if let cv = td.curva, cv.count > 1 {
            var path = Path()
            for (k, c) in cv.enumerated() {
                let q = CGPoint(x: X(c.m), y: Y(c.s - mel.totalS)); k == 0 ? path.move(to: q) : path.addLine(to: q)
            }
            var recorte = P.ctx
            recorte.clip(to: Path(CGRect(x: L, y: T, width: W - L - R, height: H - T - B)))
            recorte.stroke(path, with: .color(PI.ideal.opacity(0.85)), lineWidth: 2.2)
        }
        let desenhar = ps
        if calor {
            for p in todas where !p.melhor {
                let x = X(p.pisouM!), y = Y(p.deltaS!)
                P.ctx.fill(Path(ellipseIn: CGRect(x: x - 7, y: y - 7, width: 14, height: 14)), with: .color(rgb(0xFF, 0x8C, 0x42, 0.24)))
            }
        }
        // pilha curva (ouro) + reta (ciano) e a bolinha; rótulo curto (volta + custo; empate e saída estão na tabela) numa vaga
        // livre: lado preferido e depois o outro, alturas 0, +16, −16, +32…, sempre dentro do quadro; bolinhas são obstáculo
        var rotulos: [(CGFloat, CGFloat, CGFloat)] = desenhar.map { (X($0.pisouM!) - 9, Y($0.deltaS!) + 4, 18) }
        // ideal teórico: losango ouro na pisada teórica, na altura do ganho estimado (acima do 0 = melhor que a melhor volta)
        if let te = TE, let pis = tePis {
            let xt = X(pis.m), yt = Y(te.deltaS)
            P.losango(xt, yt, 10, PI.teorico)
            let txT = "IDEAL " + (te.deltaS < 0 ? numBR(te.deltaS, casas: 2, sinal: true) + " s" : "= melhor"), lT = CGFloat(txT.count) * 7.6 + 4
            let ldT: CGFloat = xt > W - lT - 30 ? -1 : 1
            P.texto(txT, xt + ldT * 15, yt - 8, 12, PI.teorico, ldT > 0 ? .inicio : .fim, peso: .semibold, mono: true)
            rotulos.append((ldT > 0 ? xt + 15 : xt - 15 - lT, yt - 8, lT))
        }
        for p in desenhar.sorted(by: { $0.deltaS! > $1.deltaS! }) {
            let x = X(p.pisouM!), dc = (p.curvaS ?? mel.curvaS ?? 0) - (mel.curvaS ?? 0), y1 = Y(dc), y2 = Y(p.deltaS!)
            if !p.melhor {
                P.linha(x, Y(0), x, y1, PI.curva.opacity(0.85), 5, ponta: .round)
                P.linha(x, y1, x, y2, PI.reta.opacity(0.85), 5, ponta: .round)
            }
            P.bola(x, y2, 8, p.melhor ? PI.ideal : soUltima(t, cam, p.volta) ? PI.ultimas : p.empate ? PI.texto(1) : PI.texto(0.85), borda: PI.fundo, 2)
            let txt = "V\(p.volta)" + (p.melhor ? " · melhor" : " " + numBR(p.deltaS, casas: 2, sinal: true) + " s")
            let larg = CGFloat(txt.count) * 7.6 + 4, pref: CGFloat = x > W - larg - 20 ? -1 : 1
            var lado = pref, rx0 = pref > 0 ? x + 13 : x - 13 - larg, ry = y2 + 4, achou = false
            busca: for k in 0..<25 {
                let dy = CGFloat(k % 2 == 1 ? 1 : -1) * CGFloat((k + 1) / 2) * 16
                for ld in [pref, -pref] {
                    let a = ld > 0 ? x + 13 : x - 13 - larg, yy = y2 + 4 + dy
                    if a < L - 40 || a + larg > W + 4 || yy < T + 11 || yy > H - B - 2 { continue }
                    if rotulos.contains(where: { a < $0.0 + $0.2 && a + larg > $0.0 && abs(yy - $0.1) < 16 }) { continue }
                    lado = ld; rx0 = a; ry = yy; achou = true; break busca
                }
            }
            if !achou { lado = pref; rx0 = pref > 0 ? x + 13 : x - 13 - larg; ry = y2 + 4 }
            rotulos.append((rx0, ry, larg))
            if abs(ry - (y2 + 4)) > 1 { P.linha(x, y2, x + lado * 11, ry - 4, PI.texto(0.35)) }
            P.texto(txt, x + lado * 13, ry, 12.5, p.melhor ? PI.ideal : PI.texto(1), lado > 0 ? .inicio : .fim, mono: true)
        }
        P.texto("A · ONDE FREOU × QUANTO CUSTOU", 0, 13, 12, PI.texto(0.62), peso: .semibold, espaco: 1.3)
        let legCalor = calor ? Text("●").foregroundColor(rgb(0xFF, 0x8C, 0x42)) + Text(" cada passagem (\(t.validas ?? todas.count))  ").foregroundColor(PI.texto(0.6)) : Text("")
        let legLista = !lista.isEmpty ? Text("■").foregroundColor(PI.curva) + Text(" perdido na curva  ").foregroundColor(PI.texto(0.6))
            + Text("■").foregroundColor(PI.reta) + Text(" perdido na reta até " + curto(t.ateNome) + "  ").foregroundColor(PI.texto(0.6)) : Text("")
        let legTeor = TE != nil && tePis != nil ? Text("  ◆").foregroundColor(PI.teorico) + Text(" ideal teórico").foregroundColor(PI.texto(0.6))
            : cam.ideal ? Text("  ◆").foregroundColor(PI.teorico) + Text(" ideal sem pisada medida").foregroundColor(PI.texto(0.6)) : Text("")
        let leg = legCalor + legLista
            + Text("■").foregroundColor(PI.ideal) + Text(td.vale ? " faixa ideal" : " faixa da melhor ± 5 m").foregroundColor(PI.texto(0.6)) + legTeor
        P.texto(leg.font(sans(11.5)), 0, 30)
        P.texto("m da entrada · s acima da melhor (0 em cima)", L, H - 2, 11, PI.texto(0.35))
        P.texto("frear mais tarde →", W - R, H - 2, 11, PI.texto(0.45), .fim)
    }
}

// MARK: - B · curva rápida × saída forte (piGraficoB, 312×292)

private struct GraficoB {
    let t: PontoIdeal.Trecho
    let cam: CamadasPonto
    let W: CGFloat = 312, H: CGFloat = 292, L: CGFloat = 44, R: CGFloat = 10, T: CGFloat = 40, B: CGFloat = 30

    func pintar(_ P: Pincel) {
        P.texto("B · CURVA RÁPIDA × SAÍDA FORTE", 0, 13, 12, PI.texto(0.62), peso: .semibold, espaco: 1.3)
        guard let c = t.compromisso, let peso = t.peso else {
            P.texto("sem passagem válida medida", W / 2, H / 2, 14, PI.texto(0.4), .meio); return
        }
        // eixo do tempo INVERTIDO (09/11 ~23h5x, como a web): curva mais rápida à DIREITA, melhor no canto de cima à direita
        // enquadramento: CALOR = todas as passagens (c); 5 MELHORES = só as 5 (c.cinco, da conta), para não ficarem espremidas
        // camadas juntas: a caixa que cerca TODAS as ligadas (Calor = c inteira; c.cinco | c.ultimas com a melhor; c.teorico)
        let calor = cam.calor, lista = voltas(t, cam)
        let TE = cam.ideal ? t.teorico : nil, teCurva = TE?.curva, teSaida = TE?.saida
        let tudo = PontoIdeal.Caixa(sDe: c.sDe, sAte: c.sAte, kDe: c.kDe, kAte: c.kAte)
        var cxs: [PontoIdeal.Caixa] = calor ? [tudo] : []
        if !calor && cam.cinco { cxs.append(c.cinco ?? tudo) }
        if !calor && cam.ultimas { cxs.append(c.ultimas ?? tudo) }
        if teCurva != nil, teSaida != nil, let ct = c.teorico { cxs.append(ct) }
        if cxs.isEmpty { cxs.append(tudo) }
        let e = cxs.count == 1 ? cxs[0] : PontoIdeal.Caixa(sDe: cxs.map(\.sDe).min()!, sAte: cxs.map(\.sAte).max()!, kDe: cxs.map(\.kDe).min()!, kAte: cxs.map(\.kAte).max()!)
        func X(_ v: Double) -> CGFloat { L + (e.sAte - v) / (e.sAte - e.sDe) * (W - L - R) }
        func Y(_ k: Double) -> CGFloat { T + (e.kAte - k) / (e.kAte - e.kDe) * (H - T - B) }
        let area = CGRect(x: L, y: T, width: W - L - R, height: H - T - B)
        P.ret(area, PI.texto(0.015))
        var recorte = P.ctx
        recorte.clip(to: Path(area))
        let Q = Pincel(ctx: recorte)
        for l in c.linhas {
            let xA = X(l.c + peso * e.kDe), xB = X(l.c + peso * e.kAte), zero = abs(l.deltaS) < 1e-9
            Q.linha(xA, Y(e.kDe), xB, Y(e.kAte), zero ? PI.ideal : PI.texto(0.10), zero ? 1.8 : 1, traco: zero ? [] : [4, 4])
            if !zero && abs(l.deltaS) <= 0.3 + 1e-9 && xA > L + 24 && xA < W - R - 24 {
                Q.texto(numBR(l.deltaS, casas: 1, sinal: true) + " s", xA + 3, H - B - 5, 10.5, PI.texto(0.42), mono: true)
            }
        }
        P.texto(numBR(e.kAte, casas: 1), L - 6, T + 10, 11, PI.texto(0.45), .fim, mono: true)
        P.texto(numBR(e.kDe, casas: 1), L - 6, H - B, 11, PI.texto(0.45), .fim, mono: true)
        P.texto(numBR(e.sAte, casas: 2) + " s", L, H - B + 14, 11, PI.texto(0.45), mono: true)
        P.texto(numBR(e.sDe, casas: 2) + " s", W - R, H - B + 14, 11, PI.texto(0.45), .fim, mono: true)
        let todas = t.passagens.filter { $0.valida && $0.curvaS != nil && $0.kmhSaida != nil }
        let ps = todas.filter { lista.contains($0.volta) || $0.melhor }
        if calor {
            for p in todas where !p.melhor {
                let x = X(p.curvaS!), y = Y(p.kmhSaida!)
                P.ctx.fill(Path(ellipseIn: CGRect(x: x - 6, y: y - 6, width: 12, height: 12)), with: .color(rgb(0xFF, 0x8C, 0x42, 0.24)))
            }
        }
        let ms = ps.compactMap(\.pisouM)
        let m0 = ms.min() ?? 0, m1 = ms.max() ?? 1
        func corM(_ m: Double?) -> Color {
            guard let m else { return PI.texto(0.6) }
            let f = m1 > m0 ? (m - m0) / (m1 - m0) : 0.5
            return rgb(125 + (255 - 125) * f, 211 + (179 - 211) * f, 252 + (71 - 252) * f)
        }
        // legenda colada no PRÓPRIO ponto: lado natural, outro lado, acima, abaixo; nunca sobre ponto/legenda de outra volta
        var rotulos: [(CGFloat, CGFloat, CGFloat)] = ps.map { (X($0.curvaS!) - 10, Y($0.kmhSaida!) + 4, 20) }
        rotulos.append((W - R - 6 - 196, T + 14, 196))   // a frase «melhor ↗» do canto também é obstáculo
        // ideal teórico: losango ouro na curva mais rápida × saída mais forte do conjunto (peças de voltas diferentes)
        if let cu = teCurva, let sa = teSaida {
            let xt = X(cu.s), yt = Y(sa.kmh), xtl = max(L + 22, min(W - R - 22, xt))
            P.losango(xt, yt, 9, PI.teorico)
            P.texto("IDEAL", xtl, yt + 24, 12, PI.teorico, .meio, peso: .semibold, mono: true)
            rotulos.append((xt - 10, yt + 4, 20)); rotulos.append((xtl - 22, yt + 24, 44))
        }
        for p in ps {
            let x = X(p.curvaS!), y = Y(p.kmhSaida!), larg: CGFloat = 70
            let ladoN: CGFloat = x > W - R - 80 ? -1 : 1
            var cand: [(Bool, CGFloat, CGFloat)] = []
            for (l, dy) in [(ladoN, 0.0), (-ladoN, 0), (ladoN, -14), (ladoN, 14), (-ladoN, -14), (-ladoN, 14), (ladoN, 28), (ladoN, -28)] as [(CGFloat, CGFloat)] {
                let bx = l > 0 ? x + 12 : x - 12 - larg, by = y + 4 + dy
                if bx >= 0 && bx + larg <= W && by > T + 4 && by < H - B { cand.append((l < 0, bx, by)) }
            }
            let livre = cand.first { c in !rotulos.contains { c.1 < $0.0 + $0.2 && c.1 + larg > $0.0 && abs(c.2 - $0.1) < 14 } }
            let (esq, rx0, ry) = livre ?? cand.first ?? (ladoN < 0, x + 12, y + 4)
            rotulos.append((rx0, ry, larg))
            if abs(ry - (y + 4)) > 1 { P.linha(x, y, x + (esq ? -10 : 10), ry - 4, PI.texto(0.45)) }
            let soU = soUltima(t, cam, p.volta) && !p.melhor
            P.bola(x, y, p.melhor ? 9 : 7, corM(p.pisouM), borda: p.melhor ? PI.ideal : soU ? PI.ultimas : PI.fundo, p.melhor || soU ? 3 : 2)
            let rot = Text("V\(p.volta)").foregroundColor(PI.texto(1))
                + Text(" " + (p.pisouM == nil ? "sem freada" : numBR(p.pisouM) + " m")).foregroundColor(PI.texto(0.5))
            P.texto(rot.font(mono(12)), x + (esq ? -12 : 12), ry, esq ? .fim : .inicio)
        }
        // fundo escuro atrás da frase: a linha verde da melhor passa por este canto (é onde a melhor fica)
        P.ctx.fill(Path(roundedRect: CGRect(x: W - R - 6 - 192, y: T + 3, width: 194, height: 15), cornerRadius: 3), with: .color(rgb(4, 5, 10, 0.88)))
        P.texto("melhor: curva rápida e saída forte ↗", W - R - 6, T + 14, 11.5, PI.ideal, .fim)
        P.texto("linha tracejada = custo igual · " + numBR(c.kmhPorS, casas: 1) + " km/h de saída = 1 s", 0, 30, 11, PI.texto(0.55))
        P.texto("curva rápida →", L, H - 2, 11, PI.texto(0.35))
        if calor && lista.isEmpty {
            P.texto((Text("●").foregroundColor(rgb(0xFF, 0x8C, 0x42)) + Text(" cada passagem").foregroundColor(PI.texto(0.45))).font(sans(10.5)), W - R, H - 4, .fim)
            return
        }
        let grad = Gradient(colors: [rgb(0x7D, 0xD3, 0xFC), rgb(0xFF, 0xB3, 0x47)])
        let barra = CGRect(x: W - R - 90, y: H - 11, width: 44, height: 6)
        P.ctx.fill(Path(roundedRect: barra, cornerRadius: 3),
                   with: .linearGradient(grad, startPoint: CGPoint(x: barra.minX, y: 0), endPoint: CGPoint(x: barra.maxX, y: 0)))
        P.texto("freou cedo", W - R - 96, H - 4, 10.5, PI.texto(0.45), .fim)
        P.texto("tarde", W - R, H - 4, 10.5, PI.texto(0.45), .fim)
    }
}

// MARK: - cartão: prioridade · veredito · como se mede · tabela (piCartao)

private struct CartaoPonto: View {
    let t: PontoIdeal.Trecho
    let igualS: Double
    let k: CGFloat
    let cam: CamadasPonto

    var body: some View {
        let j = t.janela, cor = PI.prioridade(t.prioridade)
        VStack(alignment: .leading, spacing: 8 * k) {
            VStack(alignment: .leading, spacing: 0) {
                Text((PI.rotuloPrioridade[t.prioridade ?? "equilibrio"] ?? "saída e tempo pesam parecido").uppercased())
                    .font(sans(11 * k, .semibold)).tracking(0.88 * k).foregroundColor(cor).lineLimit(1)
                    .padding(.vertical, 3 * k).padding(.horizontal, 8 * k)
                    .background(Capsule().fill(cor.opacity(0.12)))
                    .overlay(Capsule().stroke(cor.opacity(0.35), lineWidth: max(1, k)))
                    .padding(.bottom, 6 * k)
                Text(t.veredito).font(sans(14 * k)).lineSpacing(2 * k).foregroundColor(PI.texto(1)).fixedSize(horizontal: false, vertical: true)
                // com o Ideal ligado, de que volta veio cada peça entra no lugar da nota do custo (a nota é o método)
                if cam.ideal { teorico.padding(.top, 6 * k) } else {
                    nota(j).font(sans(11.5 * k)).lineSpacing(1.5 * k).foregroundColor(PI.texto(0.38)).padding(.top, 6 * k)
                        .fixedSize(horizontal: false, vertical: true)
                }
            }
            tabela
        }
    }

    private func nota(_ j: PontoIdeal.Janela) -> Text {
        var s = Text("Custo = tempo da linha de entrada" + (j.iniM < 0 ? " (desde " + numBR(j.iniM) + " m)" : "") + " até ")
        s = s + Text(j.fimProxM.map { "a 1ª pisada da " + curto(t.ateNome) + " (" + numBR($0) + " m depois da entrada dela)" } ?? "a linha de chegada")
        if let r = j.retaM { s = s + Text(": ") + Text(numBR(r) + " m").fontWeight(.semibold).foregroundColor(PI.texto(0.62)) + Text(" de reta depois da saída") }
        s = s + Text(". ")
        if let p = t.peso {
            s = s + Text("1 km/h a mais de saída vale ") + Text(numBR(p, casas: 2) + " s").fontWeight(.semibold).foregroundColor(PI.texto(0.62))
                + Text(" aqui" + (t.pesoRel.map { " (" + numBR($0, casas: 2) + "× a mediana da pista)" } ?? "") + ". ")
        }
        return s + Text("Empate = até " + numBR(igualS, casas: 2) + " s (uma leitura do RaceBox).")
    }

    /// IDEAL TEÓRICO: o melhor de cada pedaço e a volta de onde veio (2 colunas, como a web)
    @ViewBuilder private var teorico: some View {
        if let te = t.teorico {
            let pc: (String, Int?, String) -> Text = { rot, v, txt in
                v.map { Text(rot + " " + txt + " ").foregroundColor(PI.texto(0.62)) + Text("V\($0)").foregroundColor(PI.texto(0.38)) } ?? Text(rot + " —").foregroundColor(PI.texto(0.62)) }
            let pecas: [Text] = [
                pc("pisada", te.pisada?.volta, te.pisada.map { numBR($0.m, casas: 1) + " m" } ?? ""), pc("entrada", te.entrada?.volta, te.entrada.map { numBR($0.kmh, casas: 1) + " km/h" } ?? ""),
                pc("freio", te.freio?.volta, te.freio.map { numBR($0.s, casas: 2) + " s" } ?? ""), pc("G", te.g?.volta, te.g.map { numBR(abs($0.g), casas: 2) } ?? ""),
                pc("curva", te.curva?.volta, te.curva.map { numBR($0.s, casas: 2) + " s" } ?? ""), pc("saída", te.saida?.volta, te.saida.map { numBR($0.kmh, casas: 1) + " km/h" } ?? "")]
            VStack(alignment: .leading, spacing: 1 * k) {
                (Text("IDEAL TEÓRICO").font(sans(10 * k, .semibold)).tracking(1 * k).foregroundColor(PI.teorico)
                 + Text("  ganho estimado").font(sans(10 * k)).foregroundColor(PI.texto(0.38)))
                ForEach(0..<3, id: \.self) { r in
                    HStack(spacing: 14 * k) { pecas[2 * r].lineLimit(1).fixedSize(); pecas[2 * r + 1].lineLimit(1).fixedSize() }
                }
            }
            .font(mono(11 * k))
        } else {
            (Text("IDEAL TEÓRICO  ").font(sans(10 * k, .semibold)).foregroundColor(PI.teorico)
             + Text("sem volta válida medida nesta curva").font(sans(11 * k)).foregroundColor(PI.texto(0.38)))
        }
    }

    private var tabela: some View {
        // as 5 melhores do trecho (da melhor para a 5ª), nos dois modos; acima de 5 válidas o título diz de quantas
        // 5 últimas: as 5 mais recentes, da mais antiga para a mais recente
        // camadas juntas: 5 melhores + 5 últimas = as 5 melhores e, abaixo, as últimas que não estão nelas (volta em azul)
        let ult = cam.ultimas && !cam.cinco, ambas = cam.ultimas && cam.cinco
        let titulo = ult ? "ÚLTIMAS" : ambas ? "MELHORES + ÚLT." : (t.validas ?? 0) > 5 ? "5 DE \(t.validas!)" : "VOLTA"
        var vsT = ult ? (t.ultimas ?? []) : (t.cinco ?? [])
        if ambas { for v in t.ultimas ?? [] where !vsT.contains(v) { vsT.append(v) } }
        let linhas = vsT.compactMap { v in t.passagens.first { $0.volta == v } }
        let TE = cam.ideal ? t.teorico : nil
        let cols: [(String, CGFloat)] = [(titulo, ambas ? 104 : 52), ("FREOU", ambas ? 52 : 70), ("SAÍDA", ambas ? 50 : 64), ("CUSTO", ambas ? 64 : 84)]
        return VStack(spacing: 0) {
            HStack(spacing: 0) {
                ForEach(Array(cols.enumerated()), id: \.offset) { i, c in
                    Text(c.0).font(sans(10 * k, .semibold)).tracking(1 * k).foregroundColor(PI.texto(0.38)).lineLimit(1).fixedSize()
                        .frame(width: c.1 * k, alignment: i == 0 ? .leading : .trailing)
                }
            }
            .padding(.vertical, 3 * k)
            .overlay(alignment: .bottom) { Rectangle().fill(PI.texto(0.08)).frame(height: max(1, k)) }
            ForEach(linhas, id: \.volta) { p in
                let cor = p.melhor ? PI.ideal : p.valida ? PI.texto(0.62) : PI.texto(0.38)
                let custo = p.totalS == nil ? "—" : p.melhor ? "melhor" : numBR(p.deltaS, casas: 2, sinal: true) + " s" + (p.empate ? " =" : "")
                HStack(spacing: 0) {
                    Text("V\(p.volta)").foregroundColor(ambas && !(t.cinco ?? []).contains(p.volta) ? PI.ultimas : cor).frame(width: cols[0].1 * k, alignment: .leading)
                    Text(p.pisouM.map { numBR($0, casas: 1) + " m" } ?? "—").frame(width: cols[1].1 * k, alignment: .trailing)
                    Text(numBR(p.kmhSaida, casas: 1)).frame(width: cols[2].1 * k, alignment: .trailing)
                    Text(custo).foregroundColor(p.empate ? PI.texto(1) : cor).frame(width: cols[3].1 * k, alignment: .trailing)
                }
                .font(mono(12 * k)).foregroundColor(cor).strikethrough(!p.valida, color: PI.texto(0.38))
                .padding(.vertical, 4 * k)
                .overlay(alignment: .bottom) { Rectangle().fill(PI.texto(0.04)).frame(height: max(1, k)) }
            }
            // linha IDEAL (as peças ficam no bloco de cima)
            if let te = TE {
                HStack(spacing: 0) {
                    Text("IDEAL").frame(width: cols[0].1 * k, alignment: .leading)
                    Text(te.pisada.map { numBR($0.m, casas: 1) + " m" } ?? "—").frame(width: cols[1].1 * k, alignment: .trailing)
                    Text(te.saida.map { numBR($0.kmh, casas: 1) } ?? "—").frame(width: cols[2].1 * k, alignment: .trailing)
                    Text(te.deltaS < 0 ? numBR(te.deltaS, casas: 2, sinal: true) + " s" : "= melhor").frame(width: cols[3].1 * k, alignment: .trailing)
                }
                .font(mono(12 * k)).foregroundColor(PI.teorico)
                .padding(.vertical, 4 * k)
                .overlay(alignment: .top) { Rectangle().fill(PI.teorico.opacity(0.35)).frame(height: max(1, k)) }
            }
        }
    }
}
