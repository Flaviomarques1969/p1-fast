// TelaTV.swift — a tela da TV do box na Apple TV (etapa 1: pista + carro + velocidade + volta/tempos + selo).
// Só DESENHA o quadro pronto do cérebro (Quadro). Cores e formatos seguem a TV web
// (_design-reference/mockup-command-box-vista-piloto.html: fundo #0A0E18, ouro #D4AF37, corKmh, fmt m:ss.sss,
// selo verde/âmbar/vermelho).

import SwiftUI

enum Cor {
    static let fundo = Color(red: 0x0A / 255, green: 0x0E / 255, blue: 0x18 / 255)
    static let texto1 = Color(red: 0xF5 / 255, green: 0xF0 / 255, blue: 0xE0 / 255)
    static let texto2 = texto1.opacity(0.62)
    static let texto3 = texto1.opacity(0.38)
    static let ouro = Color(red: 0xD4 / 255, green: 0xAF / 255, blue: 0x37 / 255)
    static let filete = ouro.opacity(0.18)
    static let aoVivo = Color(red: 0xFF / 255, green: 0x7A / 255, blue: 0x1A / 255)
    static let bom = Color(red: 0x6B / 255, green: 0xCF / 255, blue: 0x6B / 255)
    static let ruim = Color(red: 0xFF / 255, green: 0x55 / 255, blue: 0x55 / 255)
    static let seloOn = Color(red: 0x22 / 255, green: 0xC5 / 255, blue: 0x5E / 255)
    static let seloEspera = Color(red: 0xF5 / 255, green: 0x9E / 255, blue: 0x0B / 255)
    static let seloErro = Color(red: 0xEF / 255, green: 0x44 / 255, blue: 0x44 / 255)

    /// velocidade → cor, igual à corKmh da TV web (lento azul, médio dourado, rápido vermelho)
    static func kmh(_ k: Double?) -> Color {
        guard let k, k >= 0 else { return Color(red: 0x9A / 255, green: 0xA3 / 255, blue: 0xB2 / 255) }
        if k < 60 { return Color(red: 0x38 / 255, green: 0xBC / 255, blue: 0xFF / 255) }
        if k < 100 { return Color(red: 0x7D / 255, green: 0xD3 / 255, blue: 0xFC / 255) }
        if k < 130 { return ouro }
        return Color(red: 0xFF / 255, green: 0x8C / 255, blue: 0x66 / 255)
    }
}

/// m:ss.sss — o mesmo fmt() da TV web
func tempoVolta(_ s: Double?) -> String {
    guard let s, s.isFinite else { return "—" }
    let m = Int(s / 60), r = s - Double(m) * 60
    return "\(m):" + (r < 10 ? "0" : "") + String(format: "%.3f", r)
}

struct TelaTV: View {
    @ObservedObject var modelo: ModeloTV

    var body: some View {
        let q = modelo.quadro
        ZStack {
            Cor.fundo.ignoresSafeArea()
            VStack(spacing: 0) {
                cabecalho(q)
                HStack(spacing: 48) {
                    MapaPista(pista: modelo.pista, quadro: q)
                        .frame(maxWidth: .infinity, maxHeight: .infinity)
                    painel(q)
                        .frame(width: 640)
                }
                .padding(.top, 24)
                rodape(q)
            }
            .padding(.horizontal, 72)
            .padding(.vertical, 48)
        }
        .foregroundColor(Cor.texto1)
    }

    private func cabecalho(_ q: Quadro?) -> some View {
        HStack(alignment: .center) {
            Text("P1 FAST").font(.system(size: 30, weight: .semibold)).tracking(8).foregroundColor(Cor.ouro)
            Text("TV DO BOX").font(.system(size: 22, weight: .regular)).tracking(4).foregroundColor(Cor.texto3)
            Spacer()
            Selo(selo: q?.selo)
        }
        .padding(.bottom, 16)
        .overlay(Rectangle().fill(Cor.filete).frame(height: 1), alignment: .bottom)
    }

    private func painel(_ q: Quadro?) -> some View {
        VStack(alignment: .leading, spacing: 36) {
            VStack(alignment: .leading, spacing: 0) {
                Text("VELOCIDADE").rotulo()
                HStack(alignment: .firstTextBaseline, spacing: 16) {
                    Text(q?.kmh.map { String(Int($0.rounded())) } ?? "—")
                        .font(.system(size: 180, weight: .light).monospacedDigit())
                        .foregroundColor(q?.fresco == true ? Cor.texto1 : Cor.texto3)
                    Text("km/h").font(.system(size: 34, weight: .light)).foregroundColor(Cor.texto2)
                }
            }
            linha("VOLTA " + (q?.volta.map { String($0.n) } ?? "—"),
                  tempoVolta(q?.volta?.decorridoS), cor: Cor.texto1, grande: true)
            linha("ÚLTIMA" + (q?.ultima?.n.map { " · \($0)" } ?? ""), tempoVolta(q?.ultima?.tempoS), cor: Cor.texto1,
                  extra: delta(q?.deltaUltimaS, volta: q?.deltaN, ultima: q?.ultima?.n))
            linha("MELHOR" + (q?.melhor?.n.map { " · \($0)" } ?? ""), tempoVolta(q?.melhor?.tempoS), cor: Cor.ouro)
            Spacer(minLength: 0)
        }
    }

    /// Δ da última volta VÁLIDA contra a melhor válida; se a última fechada não vale (box), diz de qual volta é o Δ
    private func delta(_ d: Double?, volta: Int?, ultima: Int?) -> (String, Color)? {
        guard let d, d.isFinite else { return nil }
        var txt = (d > 0 ? "+" : d < 0 ? "−" : "") + String(format: "%.2f", abs(d)).replacingOccurrences(of: ".", with: ",")
        if let volta, volta != ultima { txt += " · v\(volta)" }
        return (txt, d > 0.005 ? Cor.ruim : Cor.bom)
    }

    private func linha(_ rotulo: String, _ valor: String, cor: Color, grande: Bool = false,
                       extra: (String, Color)? = nil) -> some View {
        VStack(alignment: .leading, spacing: 4) {
            Text(rotulo).rotulo()
            HStack(alignment: .firstTextBaseline, spacing: 20) {
                Text(valor).font(.system(size: grande ? 84 : 64, weight: .light).monospacedDigit()).foregroundColor(cor)
                if let extra {
                    Text(extra.0).font(.system(size: 40, weight: .regular).monospacedDigit()).foregroundColor(extra.1)
                }
            }
        }
    }

    private func rodape(_ q: Quadro?) -> some View {
        HStack {
            if let f = modelo.falha {
                Text(f).foregroundColor(Cor.ruim)
            } else {
                // pt-BR: "1 volta" / "2 voltas"; decimal com vírgula ("8,3 km"), como o Δ e as mensagens da mesma tela.
                Text(q.map { "\($0.nVoltas) \($0.nVoltas == 1 ? "volta" : "voltas") · "
                    + String(format: "%.1f", $0.kmSessao ?? 0).replacingOccurrences(of: ".", with: ",") + " km" } ?? "")
            }
            Spacer()
            Text("canal \(modelo.canalNome) · \(modelo.mensagens) mensagens")
        }
        .font(.system(size: 20, weight: .regular).monospacedDigit())
        .foregroundColor(Cor.texto3)
        .padding(.top, 16)
        .overlay(Rectangle().fill(Cor.filete).frame(height: 1), alignment: .top)
    }
}

extension Text {
    func rotulo() -> some View {
        self.font(.system(size: 22, weight: .medium)).tracking(4).foregroundColor(Cor.texto3)
    }
}

/// Selo honesto: o texto e o código vêm do cérebro (criarSinalTv); a cor segue a TV web.
struct Selo: View {
    let selo: Quadro.Selo?
    var body: some View {
        let codigo = selo?.codigo ?? "conectando"
        let cor: Color = codigo == "ao-vivo" ? Cor.seloOn
            : (codigo == "sem-sinal" || codigo == "sem-conexao") ? Cor.seloErro : Cor.seloEspera
        HStack(spacing: 14) {
            Circle().fill(cor).frame(width: 18, height: 18)
            Text(selo?.texto ?? "CONECTANDO À NUVEM…").font(.system(size: 26, weight: .semibold)).tracking(2)
            if codigo == "ao-vivo", let s = selo?.sats {
                Text("· \(Int(s)) sat").font(.system(size: 22, weight: .regular)).foregroundColor(Cor.texto3)
            }
        }
        .padding(.horizontal, 22).padding(.vertical, 10)
        .overlay(Capsule().stroke(cor.opacity(0.5), lineWidth: 1.5))
    }
}

/// Pista do Command Box + rastro da volta em curso (cor pela velocidade) + o carro.
struct MapaPista: View {
    let pista: Pista?
    let quadro: Quadro?

    var body: some View {
        Canvas { ctx, tam in
            guard let pista, pista.pontos.count > 1 else { return }
            // 1) o mesmo giro da TV web (.track-transformed) em pista, rastro e carro;
            // 2) a pista JÁ girada é enquadrada na área do mapa (margem = meia faixa + o box, que fica fora do traçado).
            let giro = pista.giro
            let girados = pista.pontos.filter { $0.count >= 2 }.map { giro.aplicar($0[0], $0[1]) }
            let xs = girados.map(\.0), ys = girados.map(\.1)
            let margem = 36.0
            let x0 = (xs.min() ?? 0) - margem, x1 = (xs.max() ?? 1) + margem
            let y0 = (ys.min() ?? 0) - margem, y1 = (ys.max() ?? 1) + margem
            let esc = min(tam.width / (x1 - x0), tam.height / (y1 - y0))
            let dx = (tam.width - (x1 - x0) * esc) / 2 - x0 * esc
            let dy = (tam.height - (y1 - y0) * esc) / 2 - y0 * esc
            // larguras acompanham a escala do giro (1,14 na TV web), para a faixa ter a mesma proporção da web
            let escGiro = giro.matriz.count == 6 ? hypot(giro.matriz[0], giro.matriz[1]) : 1
            func p(_ x: Double, _ y: Double) -> CGPoint {
                let (gx, gy) = giro.aplicar(x, y)
                return CGPoint(x: gx * esc + dx, y: gy * esc + dy)
            }

            var tracado = Path()
            for (i, pt) in pista.pontos.enumerated() where pt.count >= 2 {
                if i == 0 { tracado.move(to: p(pt[0], pt[1])) } else { tracado.addLine(to: p(pt[0], pt[1])) }
            }
            tracado.closeSubpath()
            ctx.stroke(tracado, with: .color(Cor.texto1.opacity(0.10)), style: StrokeStyle(lineWidth: 22 * esc * escGiro, lineCap: .round, lineJoin: .round))
            ctx.stroke(tracado, with: .color(Cor.texto1.opacity(0.28)), style: StrokeStyle(lineWidth: 1.5, lineJoin: .round))

            // rastro: trechos seguidos da mesma cor viram um traço só
            if let r = quadro?.rastro, r.count > 1 {
                var i = 1
                while i < r.count {
                    let cor = Cor.kmh(r[i][2])
                    var trecho = Path()
                    trecho.move(to: p(r[i - 1][0], r[i - 1][1]))
                    while i < r.count, Cor.kmh(r[i][2]) == cor {
                        trecho.addLine(to: p(r[i][0], r[i][1])); i += 1
                    }
                    ctx.stroke(trecho, with: .color(cor), style: StrokeStyle(lineWidth: 6 * esc * escGiro, lineCap: .round, lineJoin: .round))
                }
            }

            if let c = quadro?.carro {
                let centro = p(c.x, c.y)
                let viva = quadro?.fresco == true
                let halo = CGRect(x: centro.x - 26, y: centro.y - 26, width: 52, height: 52)
                ctx.fill(Path(ellipseIn: halo), with: .color((viva ? Cor.aoVivo : Cor.texto3).opacity(0.25)))
                let ponto = CGRect(x: centro.x - 12, y: centro.y - 12, width: 24, height: 24)
                ctx.fill(Path(ellipseIn: ponto), with: .color(viva ? Cor.aoVivo : Cor.texto3))
            }
        }
    }
}
