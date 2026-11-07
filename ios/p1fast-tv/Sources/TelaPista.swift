// TelaPista.swift — visão PISTA do app da Apple TV (Flávio, 07/11/2026: avaliar «a pista em 3D com a foto do Celta ao fundo»;
// recomendação aprovada com «sim» às 18h5x: visão nova em tela cheia, pista inclinada em perspectiva sobre a foto escurecida).
//
// Só DESENHA o que o cérebro já entrega às outras visões — nenhuma conta nova de corrida aqui:
//  - traçado e giro da pista (Pista, o mesmo da visão geral), carro e rastro da volta (Quadro, 10 vezes por segundo),
//    curvas do cadastro e o trecho em curso (MapaExtra), tempos da volta (Quadro).
//  - a única conta deste arquivo é a de DESENHO: projetar o chão da pista numa câmera inclinada (perspectiva simples).
// Larguras = as do mapa da visão geral (asfalto 22 unidades do traçado, escape 30), para as duas telas dizerem o mesmo; se
// a decisão da grossura da pista (painel p1fast-grossura-pista-1815) mudar o mapa, mudar as duas constantes abaixo junto.
// Sem altitude: o GPS do carro não manda altura confiável, então o chão é plano — o «3D» é a inclinação da câmera.

import SwiftUI

struct TelaPista: View {
    @ObservedObject var modelo: ModeloTV
    /// largura da coluna das visões no extremo direito (a pista centraliza no que sobra; a foto ocupa a tela toda)
    let reservaDireita: CGFloat

    var body: some View {
        GeometryReader { g in
            ZStack(alignment: .topLeading) {
                FundoCelta()
                // véu extra: a foto fica de fundo, a pista é a protagonista
                Color.black.opacity(0.42)
                LinearGradient(colors: [.clear, Color.black.opacity(0.55)], startPoint: .top, endPoint: .bottom)

                if let pista = modelo.pista, pista.pontos.count > 2 {
                    Canvas { ctx, tam in
                        Pista3D(pista: pista, quadro: modelo.quadro, extra: modelo.mapaExtra)
                            .desenhar(ctx, area: CGRect(x: 70, y: 210, width: max(10, tam.width - reservaDireita - 140),
                                                        height: max(10, tam.height - 270)))
                    }
                } else {
                    AguardandoVisao(titulo: "Pista")
                        .frame(width: max(0, g.size.width - reservaDireita))
                }

                PainelPista(quadro: modelo.quadro, extra: modelo.mapaExtra)
                    .padding(.top, 54).padding(.leading, 70)
            }
            .frame(width: g.size.width, height: g.size.height)
        }
        .ignoresSafeArea()
    }
}

/// Cabeçalho por cima da foto: título, volta em curso, velocidade e os tempos (o mesmo pacote da visão geral).
struct PainelPista: View {
    let quadro: Quadro?
    let extra: MapaExtra?

    var body: some View {
        HStack(alignment: .top, spacing: 56) {
            VStack(alignment: .leading, spacing: 6) {
                Text("PISTA").font(.system(size: 22, weight: .heavy)).tracking(22 * 0.32).foregroundColor(Cor.ouro)
                Text(quadro?.volta.map { "VOLTA \($0.n)" } ?? "SEM VOLTA EM CURSO")
                    .font(.system(size: 20, weight: .semibold)).tracking(3).foregroundColor(Cor.texto2)
                Text(qcRelogio(quadro?.volta?.decorridoS))
                    .font(.system(size: 64, weight: .light).monospacedDigit()).foregroundColor(Cor.texto1)
                if let nome = trechoAtual {
                    Text(nome.uppercased()).font(.system(size: 18, weight: .semibold)).tracking(3).foregroundColor(Cor.ouro)
                }
            }
            numero("KM/H", quadro?.kmh.map { String(Int($0.rounded())) } ?? "—", cor: Cor.kmh(quadro?.kmh))
            numero("ÚLTIMA" + (quadro?.ultima.map { " · V\($0.n)" } ?? ""), tempoVolta(quadro?.ultima?.tempoS), cor: Cor.texto1)
            numero("MELHOR" + (quadro?.melhor.map { " · V\($0.n)" } ?? ""), tempoVolta(quadro?.melhor?.tempoS), cor: CorG.melhor)
        }
        .shadow(color: .black.opacity(0.8), radius: 10, y: 2)
    }

    private var trechoAtual: String? {
        guard let extra, let i = extra.trechoAtual else { return nil }
        return extra.curvas.first { $0.i == i }?.nome
    }

    private func numero(_ rotulo: String, _ valor: String, cor: Color) -> some View {
        VStack(alignment: .leading, spacing: 8) {
            Text(rotulo).font(.system(size: 17, weight: .semibold)).tracking(3).foregroundColor(Cor.texto3)
            Text(valor).font(.system(size: 44, weight: .light).monospacedDigit()).foregroundColor(cor)
        }
        .padding(.top, 34)
    }
}

/// A conta de DESENHO da pista inclinada: chão plano no espaço do traçado já girado (o mesmo giro do mapa), câmera olhando
/// de cima com inclinação `inclinacao`; perto = embaixo e maior, longe = em cima e menor. Encaixa o que projeta na `area`.
struct Pista3D {
    let pista: Pista
    let quadro: Quadro?
    let extra: MapaExtra?

    /// meias larguras em unidades do traçado — as mesmas do mapa da visão geral (traço 22 do asfalto e 30 do escape)
    static let meiaAsfaltoU: Double = 11
    static let meiaEscapeU: Double = 15
    /// 0° = vista de cima (o mapa); 90° = rente ao chão. 60° mostra a pista toda com cara de 3D.
    static let inclinacao: Double = 60 * .pi / 180
    /// distância da câmera em raios da pista (quanto menor, mais forte a perspectiva; 2,3 ficou quase plano na foto)
    static let distancia: Double = 1.55
    /// vizinhos de cada lado para a direção da pista: com o ponto colado, o ruído do traçado serrilhava a borda
    static let vizinhosNormal = 4

    struct Proj { let p: CGPoint; let z: Double }

    func desenhar(_ ctx: GraphicsContext, area: CGRect) {
        let giro = pista.giro
        let escGiro = giro.matriz.count == 6 ? hypot(giro.matriz[0], giro.matriz[1]) : 1
        let centro = pista.pontos.filter { $0.count >= 2 }.map { giro.aplicar($0[0], $0[1]) }
        guard centro.count > 2 else { return }
        let xs = centro.map(\.0), ys = centro.map(\.1)
        let cx = ((xs.min() ?? 0) + (xs.max() ?? 0)) / 2, cy = ((ys.min() ?? 0) + (ys.max() ?? 0)) / 2
        let raio = max((xs.max() ?? 1) - (xs.min() ?? 0), (ys.max() ?? 1) - (ys.min() ?? 0)) / 2
        let sen = sin(Self.inclinacao), cosI = cos(Self.inclinacao), z0 = Self.distancia * max(raio, 1)

        // câmera: u = direita, v = para perto (embaixo do mapa); profundidade z cresce para longe
        func cam(_ gx: Double, _ gy: Double) -> (Double, Double, Double) {
            let u = gx - cx, v = gy - cy
            let z = z0 - v * sen
            return (u / z, v * cosI / z, z)
        }

        // bordas (asfalto e escape) por normal de cada ponto do traçado fechado
        let n = centro.count
        func normal(_ i: Int) -> (Double, Double) {
            let k = Self.vizinhosNormal
            let a = centro[((i - k) % n + n) % n], b = centro[(i + k) % n]
            let tx = b.0 - a.0, ty = b.1 - a.1, l = max(hypot(tx, ty), 1e-9)
            return (-ty / l, tx / l)
        }
        let normais = (0..<n).map(normal)
        func borda(_ meia: Double) -> ([(Double, Double)], [(Double, Double)]) {
            let w = meia * escGiro
            return ((0..<n).map { (centro[$0].0 + normais[$0].0 * w, centro[$0].1 + normais[$0].1 * w) },
                    (0..<n).map { (centro[$0].0 - normais[$0].0 * w, centro[$0].1 - normais[$0].1 * w) })
        }
        let (escE, escD) = borda(Self.meiaEscapeU)
        let (asfE, asfD) = borda(Self.meiaAsfaltoU)

        // encaixe: caixa do que a câmera vê (escape inteiro) → área da tela, centralizado
        let vistos = (escE + escD).map { cam($0.0, $0.1) }
        let pxs = vistos.map(\.0), pys = vistos.map(\.1)
        let bx0 = pxs.min() ?? 0, bx1 = pxs.max() ?? 1, by0 = pys.min() ?? 0, by1 = pys.max() ?? 1
        let esc = min(Double(area.width) / max(bx1 - bx0, 1e-9), Double(area.height) / max(by1 - by0, 1e-9))
        let ox = Double(area.midX) - (bx0 + bx1) / 2 * esc, oy = Double(area.midY) - (by0 + by1) / 2 * esc
        let zs = vistos.map(\.2)
        let zPerto = zs.min() ?? z0, zLonge = zs.max() ?? z0
        func proj(_ g: (Double, Double)) -> Proj {
            let (x, y, z) = cam(g.0, g.1)
            return Proj(p: CGPoint(x: ox + x * esc, y: oy + y * esc), z: z)
        }
        func projOriginal(_ x: Double, _ y: Double) -> Proj { proj(giro.aplicar(x, y)) }
        /// pixels de 1 unidade do traçado naquela profundidade
        func px(_ z: Double) -> CGFloat { CGFloat(esc * escGiro / z) }
        /// 0 = perto, 1 = longe (névoa)
        func longe(_ z: Double) -> Double { zLonge > zPerto ? (z - zPerto) / (zLonge - zPerto) : 0 }

        // chão: grade fina em perspectiva (a pista «deitada» fica legível como 3D)
        var grade = Path()
        let passo = 40 * escGiro, margem = raio * 1.25
        var t = -margem
        while t <= margem {
            grade.move(to: proj((cx + t, cy - margem)).p); grade.addLine(to: proj((cx + t, cy + margem)).p)
            grade.move(to: proj((cx - margem, cy + t)).p); grade.addLine(to: proj((cx + margem, cy + t)).p)
            t += passo
        }
        ctx.stroke(grade, with: .color(.white.opacity(0.035)), lineWidth: 1)

        // escape e asfalto: um quadrilátero por trecho, a cor escurece com a distância
        func faixa(_ e: [(Double, Double)], _ d: [(Double, Double)], perto: (Double, Double, Double), longeC: (Double, Double, Double)) {
            for i in 0..<n {
                let j = (i + 1) % n
                let a = proj(e[i]), b = proj(e[j]), c = proj(d[j]), dd = proj(d[i])
                var q = Path()
                q.move(to: a.p); q.addLine(to: b.p); q.addLine(to: c.p); q.addLine(to: dd.p); q.closeSubpath()
                let f = longe((a.z + c.z) / 2)
                let cor = Color(red: perto.0 + (longeC.0 - perto.0) * f, green: perto.1 + (longeC.1 - perto.1) * f,
                                blue: perto.2 + (longeC.2 - perto.2) * f)
                ctx.fill(q, with: .color(cor))
                ctx.stroke(q, with: .color(cor), lineWidth: 1)   // fecha a costura entre um quadrilátero e o outro
            }
        }
        faixa(escE, escD, perto: (0x3A / 255.0, 0x33 / 255.0, 0x28 / 255.0), longeC: (0x1A / 255.0, 0x17 / 255.0, 0x12 / 255.0))
        faixa(asfE, asfD, perto: (0x6E / 255.0, 0x74 / 255.0, 0x81 / 255.0), longeC: (0x26 / 255.0, 0x2A / 255.0, 0x31 / 255.0))

        // bordas do asfalto: fio claro, mais grosso perto
        for lado in [asfE, asfD] {
            for i in 0..<n {
                let a = proj(lado[i]), b = proj(lado[(i + 1) % n])
                var s = Path(); s.move(to: a.p); s.addLine(to: b.p)
                ctx.stroke(s, with: .color(.white.opacity(0.30 - 0.18 * longe(a.z))), lineWidth: max(0.8, 0.6 * px(a.z)))
            }
        }

        // linha de chegada: os 2 riscos dourados do mapa (espaço do traçado original)
        for x in [407.0, 423.0] {
            let a = projOriginal(x, 695), b = projOriginal(x, 720)
            var s = Path(); s.move(to: a.p); s.addLine(to: b.p)
            ctx.stroke(s, with: .color(Cor.ouro), lineWidth: max(1.5, 1.6 * px(a.z)))
        }

        // rastro da volta: a cor da fase do G (ou da velocidade), largura pela profundidade
        if let r = quadro?.rastro, r.count > 1 {
            for i in 1..<r.count where r[i - 1].count >= 2 && r[i].count >= 2 {
                let a = projOriginal(r[i - 1][0], r[i - 1][1]), b = projOriginal(r[i][0], r[i][1])
                var s = Path(); s.move(to: a.p); s.addLine(to: b.p)
                ctx.stroke(s, with: .color(Self.corPonto(r[i]).opacity(1 - 0.35 * longe(b.z))),
                           style: StrokeStyle(lineWidth: max(1.2, 5 * px(b.z)), lineCap: .round))
            }
        }

        // curvas do cadastro: cruz deitada no ápice + o nome em pé; a do trecho em curso acesa
        if let extra {
            var rotulos: [CGRect] = []
            for c in extra.curvas.sorted(by: { ($0.i == extra.trechoAtual ? 0 : 1, $0.i) < ($1.i == extra.trechoAtual ? 0 : 1, $1.i) }) {
                let aceso = c.i == extra.trechoAtual
                let apices = c.apices?.isEmpty == false ? c.apices! : (c.apice.map { [$0] } ?? [])
                for a in apices {
                    let g = giro.aplicar(a.x, a.y), rr = (aceso ? 5.0 : 4.0) * escGiro
                    var cruz = Path()
                    cruz.move(to: proj((g.0 - rr, g.1 - rr)).p); cruz.addLine(to: proj((g.0 + rr, g.1 + rr)).p)
                    cruz.move(to: proj((g.0 - rr, g.1 + rr)).p); cruz.addLine(to: proj((g.0 + rr, g.1 - rr)).p)
                    ctx.stroke(cruz, with: .color(.white.opacity(aceso ? 0.95 : 0.5)), lineWidth: max(1, 1.1 * px(proj(g).z)))
                }
                if let a = apices.first {
                    let q = projOriginal(a.x, a.y)
                    let tam = CGFloat(aceso ? 20 : max(14, min(18, 1.4 * px(q.z) * 10)))
                    let rotulo = ctx.resolve(Text(c.nome.uppercased()).font(.system(size: tam, weight: aceso ? .heavy : .semibold))
                        .tracking(2).foregroundColor(aceso ? Cor.ouro : Cor.texto2.opacity(1 - 0.4 * longe(q.z))))
                    let med = rotulo.measure(in: CGSize(width: 1000, height: 100))
                    // nome acima do ápice; se bate num nome já escrito, tenta embaixo; se bater também, não escreve
                    // (a cruz continua no chão) — a do trecho em curso tem prioridade (vem primeiro na ordem)
                    let acima = CGRect(x: q.p.x - med.width / 2, y: q.p.y - 10 * px(q.z) - 8 - med.height, width: med.width, height: med.height)
                    let abaixo = CGRect(x: acima.minX, y: q.p.y + 10 * px(q.z) + 8, width: med.width, height: med.height)
                    if let lugar = [acima, abaixo].first(where: { r in !rotulos.contains { $0.insetBy(dx: -6, dy: -3).intersects(r) } }) {
                        rotulos.append(lugar)
                        ctx.draw(rotulo, in: lugar)
                    }
                }
            }
        }

        // carro: sombra deitada no chão, haste em pé e a bolinha no alto (o que dá a sensação de altura)
        if let c = quadro?.carro {
            let chao = projOriginal(c.x, c.y)
            let u = px(chao.z)
            let viva = quadro?.fresco == true
            let cor = viva ? CorG.carro : Cor.texto3
            let rs = 9 * u
            ctx.fill(Path(ellipseIn: CGRect(x: chao.p.x - rs, y: chao.p.y - rs * cosI, width: 2 * rs, height: 2 * rs * cosI)),
                     with: .color(.black.opacity(0.55)))
            let alto = CGPoint(x: chao.p.x, y: chao.p.y - max(26, 16 * u))
            var haste = Path(); haste.move(to: chao.p); haste.addLine(to: alto)
            ctx.stroke(haste, with: .color(cor.opacity(0.85)), lineWidth: max(2, 0.5 * u))
            for (r, op) in [(26.0, 0.12), (17.0, 0.25)] {
                ctx.fill(Path(ellipseIn: CGRect(x: alto.x - r, y: alto.y - r, width: 2 * r, height: 2 * r)), with: .color(cor.opacity(op)))
            }
            let bola = Path(ellipseIn: CGRect(x: alto.x - 9, y: alto.y - 9, width: 18, height: 18))
            ctx.fill(bola, with: .color(cor))
            ctx.stroke(bola, with: .color(.white.opacity(0.9)), lineWidth: 2)
        }
    }

    /// a mesma regra de cor do rastro do mapa da visão geral (corPonto de MapaGeral, que é privada lá): fase do G do pacote
    /// (1 freio, 2 acelerando, 3 embalo) ou, sem G, a cor da velocidade
    static func corPonto(_ r: [Double]) -> Color {
        switch r.count > 3 ? Int(r[3]) : 0 {
        case 1: return CorG.freio
        case 2: return CorG.verde
        case 3: return Cor.ouro
        default: return Cor.kmh(r.count > 2 ? r[2] : nil)
        }
    }
}
