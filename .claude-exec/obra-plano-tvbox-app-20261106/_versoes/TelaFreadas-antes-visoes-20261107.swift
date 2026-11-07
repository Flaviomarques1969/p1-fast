// TelaFreadas.swift — aba «Freadas» do app da Apple TV (obra 04/11/2026, pedido do Flávio: comparar, curva por curva e
// volta a volta, onde pisou no freio na pista, a força G, a distância freando e o resultado na volta).
// Só DESENHA o pacote pronto do cérebro (Freadas = cerebro-freadas.js, a MESMA conta da tela do computador
// web/volta/freadas.html). Cores da volta = as da tela do computador (referência sempre ouro). Metros = da LINHA DE
// ENTRADA da curva: negativo = antes da linha.

import SwiftUI

/// cor de cada volta: a referência (mais rápida válida) é ouro; as outras seguem a PALETA de web/volta/freadas.html
private func corHex(_ h: Int) -> Color {
    let r = Double((h >> 16) & 0xFF) / 255, g = Double((h >> 8) & 0xFF) / 255, b = Double(h & 0xFF) / 255
    return Color(red: r, green: g, blue: b)
}
private let PALETA: [Color] = [corHex(0x38BCFF), corHex(0xB48CFF), corHex(0x5EEAD4), corHex(0xF59EC0),
                               corHex(0x9AE66E), corHex(0x7DD3FC), corHex(0xE8C3FF), corHex(0xFFD08A)]
func corDaVolta(_ n: Int, _ f: Freadas) -> Color {
    if let r = f.ref, r.n == n { return Cor.ouro }
    let outras = f.voltas.map(\.n).filter { $0 != f.ref?.n }
    return PALETA[max(0, outras.firstIndex(of: n) ?? 0) % PALETA.count]
}

/// número em pt-BR (vírgula), com sinal opcional; "—" quando não há
func numBR(_ v: Double?, casas: Int = 0, sinal: Bool = false) -> String {
    guard let v, v.isFinite else { return "—" }
    let arred = (v * pow(10, Double(casas))).rounded() / pow(10, Double(casas))
    let zero = arred == 0
    let txt = String(format: "%.\(casas)f", abs(arred)).replacingOccurrences(of: ".", with: ",")
    return (zero ? "" : arred < 0 ? "−" : sinal ? "+" : "") + txt
}

struct TelaFreadas: View {
    let freadas: Freadas?
    let pista: Pista?
    /// curva escolhida (índice em freadas.curvas); nil = a de maior variação do ponto de freada, como no computador
    @State private var escolhida: Int?
    @FocusState private var foco: Int?

    init(freadas: Freadas?, pista: Pista?, curvaInicial: Int? = nil) {
        self.freadas = freadas; self.pista = pista
        _escolhida = State(initialValue: curvaInicial)
    }

    var body: some View {
        ZStack {
            Cor.fundo.ignoresSafeArea()
            if let f = freadas, f.ok, !f.curvas.isEmpty {
                conteudo(f)
            } else {
                VStack(spacing: 18) {
                    Text("FREADAS").rotulo()
                    Text(freadas?.motivo.map { "Ainda sem freadas: \($0)." } ?? "Aguardando o cérebro.")
                        .font(.system(size: 36, weight: .light)).foregroundColor(Cor.texto2)
                    Text("A comparação aparece quando o carro fecha a primeira volta.")
                        .font(.system(size: 26)).foregroundColor(Cor.texto3)
                }
            }
        }
        .foregroundColor(Cor.texto1)
    }

    private func indiceInicial(_ f: Freadas) -> Int {
        var melhor = 0, faixa = -1.0
        for (i, c) in f.curvas.enumerated() where (c.faixaM ?? -1) > faixa { faixa = c.faixaM ?? -1; melhor = i }
        return melhor
    }

    private func conteudo(_ f: Freadas) -> some View {
        let i = min(escolhida ?? indiceInicial(f), f.curvas.count - 1)
        let c = f.curvas[i]
        return VStack(alignment: .leading, spacing: 0) {
            HStack(alignment: .firstTextBaseline) {
                Text("FREADAS · VOLTA A VOLTA").font(.system(size: 28, weight: .semibold)).tracking(6).foregroundColor(Cor.ouro)
                if !f.temG {
                    Text("sem força G nesta sessão").font(.system(size: 22)).foregroundColor(Cor.ruim)
                }
                Spacer()
                ForEach(f.voltas, id: \.n) { v in
                    HStack(spacing: 8) {
                        Circle().fill(corDaVolta(v.n, f)).frame(width: 14, height: 14)
                        Text("V\(v.n) " + tempoVolta(v.tempoS) + (v.valida ? "" : " (descarte)"))
                            .font(.system(size: 22).monospacedDigit())
                            .foregroundColor(v.valida ? Cor.texto2 : Cor.texto3)
                        if let d = v.deltaMelhorS, d > 0.0005 {
                            Text("+" + numBR(d, casas: 2)).font(.system(size: 20).monospacedDigit()).foregroundColor(Cor.ruim)
                        }
                    }
                    .padding(.leading, 18)
                }
            }
            .padding(.bottom, 14)
            .overlay(Rectangle().fill(Cor.filete).frame(height: 1), alignment: .bottom)

            HStack(alignment: .top, spacing: 40) {
                listaCurvas(f, i)
                    .frame(width: 330)
                VStack(alignment: .leading, spacing: 18) {
                    HStack(alignment: .top, spacing: 32) {
                        MapaCurva(pista: pista, curva: c, freadas: f)
                            .frame(width: 900, height: 560)
                            .background(Cor.texto1.opacity(0.03))
                        resumoCurva(c, f)
                    }
                    tabela(c, f)
                }
            }
            .padding(.top, 22)
        }
        .padding(.horizontal, 72)
        .padding(.vertical, 40)
    }

    private func listaCurvas(_ f: Freadas, _ sel: Int) -> some View {
        VStack(alignment: .leading, spacing: 10) {
            Text("CURVAS").rotulo()
            ForEach(Array(f.curvas.enumerated()), id: \.offset) { i, c in
                Button { escolhida = i } label: {
                    HStack {
                        Text(c.nome).font(.system(size: 26, weight: i == sel ? .semibold : .regular))
                        Spacer()
                        Text(c.faixaM.map { numBR($0) + " m" } ?? "—")
                            .font(.system(size: 22).monospacedDigit()).foregroundColor(Cor.texto3)
                    }
                    .padding(.horizontal, 18).padding(.vertical, 10)
                    .foregroundColor(i == sel ? Cor.ouro : Cor.texto1)
                    .background(RoundedRectangle(cornerRadius: 10).fill(i == sel ? Cor.ouro.opacity(0.14) : Color.clear))
                }
                .buttonStyle(.plain)
                .focused($foco, equals: i)
            }
            Text("m = quanto o ponto onde pisou\nvariou entre as voltas válidas").font(.system(size: 18)).foregroundColor(Cor.texto3)
                .padding(.top, 6)
        }
        .onChange(of: foco) { _, novo in if let novo { escolhida = novo } }
    }

    private func resumoCurva(_ c: Freadas.Curva, _ f: Freadas) -> some View {
        VStack(alignment: .leading, spacing: 16) {
            Text(c.nome.uppercased()).font(.system(size: 40, weight: .light)).tracking(4)
            if let faixa = c.faixaM {
                Text("Ponto de freada variou \(numBR(faixa)) m entre as voltas")
                    .font(.system(size: 24)).foregroundColor(Cor.texto2)
            }
            if let r = f.ref {
                Text("Referência = V\(r.n) (mais rápida válida)").font(.system(size: 22)).foregroundColor(Cor.ouro)
            }
            VStack(alignment: .leading, spacing: 8) {
                legenda(Circle().fill(Cor.texto1).frame(width: 14, height: 14), "onde pisou no freio")
                legenda(Circle().stroke(Cor.texto1, lineWidth: 2).frame(width: 14, height: 14), "onde soltou")
                legenda(Rectangle().fill(Cor.texto1).frame(width: 22, height: 4), "trecho freando")
                legenda(Circle().stroke(Cor.texto3, style: StrokeStyle(lineWidth: 2, dash: [4, 4])).frame(width: 18, height: 18),
                        "linha de entrada da curva")
            }
            .padding(.top, 6)
            Spacer(minLength: 0)
        }
    }

    private func legenda<V: View>(_ v: V, _ t: String) -> some View {
        HStack(spacing: 12) { v.frame(width: 24); Text(t).font(.system(size: 20)).foregroundColor(Cor.texto2) }
    }

    // tabela da curva escolhida, uma linha por volta
    private static let colunas: [(String, CGFloat)] = [("VOLTA", 210), ("PISOU", 150), ("× REF", 140), ("FREANDO", 160),
        ("PERDEU", 160), ("PICO G", 130), ("G MÉDIO", 130), ("CURVA", 150), ("× REF", 130)]

    private func tabela(_ c: Freadas.Curva, _ f: Freadas) -> some View {
        VStack(alignment: .leading, spacing: 0) {
            HStack(spacing: 0) {
                ForEach(Array(Self.colunas.enumerated()), id: \.offset) { _, col in
                    Text(col.0).font(.system(size: 18, weight: .medium)).tracking(2).foregroundColor(Cor.texto3)
                        .frame(width: col.1, alignment: .leading)
                }
            }
            .padding(.bottom, 8)
            ForEach(c.passagens, id: \.volta) { p in
                let v = f.voltas.first { $0.n == p.volta }
                HStack(spacing: 0) {
                    HStack(spacing: 10) {
                        Circle().fill(corDaVolta(p.volta, f)).frame(width: 14, height: 14)
                        Text("V\(p.volta)").font(.system(size: 26, weight: .semibold))
                        if v?.valida == false { Text("desc.").font(.system(size: 18)).foregroundColor(Cor.texto3) }
                    }
                    .frame(width: Self.colunas[0].1, alignment: .leading)
                    if p.freou {
                        celula(numBR(p.pisou?.m, sinal: true) + " m", 1)
                        celula(p.vsRefM.map { numBR($0, sinal: true) + " m" } ?? "—", 2, cor: corDif(p.vsRefM.map { -$0 }, neutro: 3))
                        celula(numBR(p.distM) + " m", 3)
                        celula(numBR(p.perdeuKmh) + " km/h", 4)
                        celula(numBR(p.picoG, casas: 2), 5)
                        celula(numBR(p.gMedio, casas: 2), 6)
                    } else {
                        Text(p.ok ? "não freou" : (p.motivo ?? "sem medida"))
                            .font(.system(size: 20)).foregroundColor(Cor.texto3).lineLimit(1)
                            .frame(width: Self.colunas[1...6].reduce(0) { $0 + $1.1 }, alignment: .leading)
                    }
                    celula(p.tempoS.map { numBR($0, casas: 2) + " s" } ?? "—", 7)
                    celula(p.deltaS.map { numBR($0, casas: 2, sinal: true) } ?? "—", 8, cor: corDif(p.deltaS))
                }
                .padding(.vertical, 7)
                .overlay(Rectangle().fill(Cor.filete).frame(height: 1), alignment: .top)
            }
            Text("PISOU = metros da linha de entrada (− = antes) · × REF = − pisou mais cedo que a referência (menos de 3 m = sem cor) · FREANDO = da pisada até soltar · CURVA = tempo no trecho")
                .font(.system(size: 17)).foregroundColor(Cor.texto3).padding(.top, 10)
        }
    }

    /// + (mais lento / mais tarde) = vermelho; − = verde; ~0 = neutro
    private func corDif(_ d: Double?, neutro: Double = 0.005) -> Color {
        guard let d, abs(d) >= neutro else { return Cor.texto1 }
        return d > 0 ? Cor.ruim : Cor.bom
    }

    private func celula(_ t: String, _ col: Int, cor: Color = Cor.texto1) -> some View {
        Text(t).font(.system(size: 26, weight: .light).monospacedDigit()).foregroundColor(cor)
            .frame(width: Self.colunas[col].1, alignment: .leading)
    }
}

/// Zoom da curva escolhida, no MESMO giro da TV ao vivo: pista, linha de entrada, e para cada volta o ponto onde pisou,
/// o trecho freando (pisou → soltou) e onde soltou, na cor da volta.
struct MapaCurva: View {
    let pista: Pista?
    let curva: Freadas.Curva
    let freadas: Freadas

    var body: some View {
        Canvas { ctx, tam in
            guard let pista, pista.pontos.count > 1 else { return }
            let giro = pista.giro
            // caixa = entrada/ápice/saída + todos os pontos de freada, já girados, com folga
            var caixa: [(Double, Double)] = []
            if let e = curva.entrada { caixa.append(giro.aplicar(e.x, e.y)) }
            for p in curva.passagens where p.freou {
                for q in [p.pisou, p.soltou] { if let x = q?.x, let y = q?.y { caixa.append(giro.aplicar(x, y)) } }
            }
            guard !caixa.isEmpty else { return }
            let xs = caixa.map(\.0), ys = caixa.map(\.1)
            let cx = ((xs.min()! + xs.max()!) / 2), cy = ((ys.min()! + ys.max()!) / 2)
            // a coluna da esquerda (220 pt) guarda os rótulos V1..Vn; o desenho ocupa o resto
            let areaL = tam.width - 220
            let lado = max(xs.max()! - xs.min()!, (ys.max()! - ys.min()!) * areaL / tam.height, 40) * 1.5
            let esc = areaL / lado
            func p(_ x: Double, _ y: Double) -> CGPoint {
                let (gx, gy) = giro.aplicar(x, y)
                return CGPoint(x: (gx - cx) * esc + 220 + areaL / 2, y: (gy - cy) * esc + tam.height / 2)
            }
            let escGiro = giro.matriz.count == 6 ? hypot(giro.matriz[0], giro.matriz[1]) : 1
            ctx.clip(to: Path(CGRect(origin: .zero, size: tam)))

            var tracado = Path()
            for (i, pt) in pista.pontos.enumerated() where pt.count >= 2 {
                if i == 0 { tracado.move(to: p(pt[0], pt[1])) } else { tracado.addLine(to: p(pt[0], pt[1])) }
            }
            tracado.closeSubpath()
            ctx.stroke(tracado, with: .color(Cor.texto1.opacity(0.08)), style: StrokeStyle(lineWidth: 22 * esc * escGiro, lineCap: .round, lineJoin: .round))
            ctx.stroke(tracado, with: .color(Cor.texto1.opacity(0.25)), style: StrokeStyle(lineWidth: 1.5, lineJoin: .round))

            // linha de entrada: um traço curto atravessando a pista no ponto de entrada
            if let e = curva.entrada {
                let c = p(e.x, e.y)
                let meia = 14 * esc * escGiro
                ctx.stroke(Path(ellipseIn: CGRect(x: c.x - meia, y: c.y - meia, width: meia * 2, height: meia * 2)),
                           with: .color(Cor.texto3), style: StrokeStyle(lineWidth: 2, dash: [6, 6]))
            }

            for ps in curva.passagens where ps.freou {
                guard let a = ps.pisou, let ax = a.x, let ay = a.y else { continue }
                let cor = corDaVolta(ps.volta, freadas)
                let ini = p(ax, ay)
                if let b = ps.soltou, let bx = b.x, let by = b.y {
                    let fim = p(bx, by)
                    var l = Path(); l.move(to: ini); l.addLine(to: fim)
                    ctx.stroke(l, with: .color(cor.opacity(0.85)), style: StrokeStyle(lineWidth: 6, lineCap: .round))
                    ctx.stroke(Path(ellipseIn: CGRect(x: fim.x - 9, y: fim.y - 9, width: 18, height: 18)),
                               with: .color(cor), lineWidth: 3)
                }
                ctx.fill(Path(ellipseIn: CGRect(x: ini.x - 11, y: ini.y - 11, width: 22, height: 22)), with: .color(cor))
            }
            let marcados = curva.passagens.compactMap { ps -> (Int, CGPoint, String)? in
                guard ps.freou, let a = ps.pisou, let ax = a.x, let ay = a.y else { return nil }
                return (ps.volta, p(ax, ay), "V\(ps.volta)  " + numBR(a.m, sinal: true) + " m")
            }.sorted { $0.1.y < $1.1.y }
            let passo = 44.0
            var y = max(30, (marcados.first?.1.y ?? 0) - Double(marcados.count - 1) * passo / 2)
            y = min(y, tam.height - 30 - Double(max(0, marcados.count - 1)) * passo)
            for (n, ponto, texto) in marcados {
                let cor = corDaVolta(n, freadas)
                var fio = Path(); fio.move(to: CGPoint(x: 196, y: y)); fio.addLine(to: ponto)
                ctx.stroke(fio, with: .color(cor.opacity(0.45)), lineWidth: 1.5)
                ctx.draw(Text(texto).font(.system(size: 22, weight: .semibold).monospacedDigit()).foregroundColor(cor),
                         at: CGPoint(x: 190, y: y), anchor: .trailing)
                y += passo
            }
        }
    }
}
