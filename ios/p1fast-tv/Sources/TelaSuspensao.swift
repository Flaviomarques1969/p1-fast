// TelaSuspensao.swift — visão SUSPENSÃO do app da Apple TV (07/11/2026). Só DESENHA o pacoteSuspensao() de
// web/command-box/cerebro/cerebro-tv-visoes.js — o mesmo da TV do navegador.
// Honesta: o carro não tem sensor de curso da suspensão. O que existe sai do RaceBox: pancadas do G vertical por volta,
// os lugares da pista onde elas se repetem (os de maior pancada) e a traseira saindo pelo giro (provável, a conferir).

import SwiftUI

struct TelaSuspensao: View {
    let suspensao: Suspensao?
    let pista: Pista?

    var body: some View {
        ZStack(alignment: .topLeading) {
            Cor.fundo.ignoresSafeArea()
            if let s = suspensao { conteudo(s) } else { AguardandoVisao(titulo: "Suspensão") }
        }
        .foregroundColor(Cor.texto1)
    }

    private func conteudo(_ s: Suspensao) -> some View {
        let p = s.pancadas
        return VStack(alignment: .leading, spacing: 22) {
            CabecalhoVisao(titulo: "Suspensão", sub: [s.semSensorTexto])
            HStack(alignment: .top, spacing: 48) {
                VStack(alignment: .leading, spacing: 14) {
                    Text("PANCADAS DO G VERTICAL (LIMITE \(numBR(p.limiteG, casas: 2)) G)").rotulo()
                    if !p.temGVert {
                        AvisoVisao(texto: "O canal não trouxe o G vertical nesta sessão: sem pancada para contar.")
                    } else {
                        HStack(alignment: .top, spacing: 40) {
                            numero(String(p.total), "pancadas na sessão")
                            numero(String(p.leituras), "leituras com o carro andando")
                            numero(p.pctAcima.map { numBR($0, casas: 1) + "%" } ?? "—", "das leituras acima do limite")
                        }
                        NotaVisao(texto: "Muita leitura acima do limite = o G vertical vibra muito nesta montagem; "
                            + "a pancada sozinha não separa buraco de vibração.")
                    }
                    porVolta(s)
                }
                .frame(width: 780, alignment: .leading)
                lugares(p)
            }
            Spacer(minLength: 0)
        }
        .padding(.leading, 64).padding(.trailing, 32).padding(.vertical, 32)
    }

    private func numero(_ v: String, _ nota: String) -> some View {
        VStack(alignment: .leading, spacing: 2) {
            Text(v).font(.system(size: 58, weight: .light).monospacedDigit())
            Text(nota).font(.system(size: 18)).foregroundColor(Cor.texto3).lineLimit(2)
        }
        .frame(maxWidth: 230, alignment: .leading)
    }

    private func porVolta(_ s: Suspensao) -> some View {
        let tras = Dictionary(s.traseira.porVolta.map { ($0.n, $0) }, uniquingKeysWith: { a, _ in a })
        let t = s.traseira
        return VStack(alignment: .leading, spacing: 8) {
            TabelaVisao(
                colunas: [("VOLTA", 230), ("PANCADAS", 140), ("MAIOR G", 130), ("TRASEIRA", 130), ("MAIOR GIRO", 150)],
                linhas: s.pancadas.porVolta.suffix(8).map { v in
                    let r = tras[v.n]
                    return [.init(texto: rotuloVolta(v.n, v.descarte), cor: v.descarte == nil ? Cor.texto1 : Cor.texto3),
                            .init(texto: String(v.pancadas)),
                            .init(texto: numBR(v.maxG, casas: 2)),
                            .init(texto: r.map { String($0.traseira) } ?? "—"),
                            .init(texto: r?.maxDps.map { numBR($0) + " °/s" } ?? "—")]
                },
                vazio: "Nenhuma volta fechada ainda (" + contagem(s.pancadas.voltaAtual, "pancada", "pancadas") + " na volta atual).")
            NotaVisao(texto: "Traseira saindo = provável, pelo giro (a conferir). "
                + (t.temGiro ? (t.sinalAprendido ? "Sinal do giro aprendido." : "Sinal do giro ainda não aprendido.")
                    : "O canal não trouxe o giro nesta sessão.")
                + " \(t.total) na sessão.")
        }
        .padding(.top, 6)
    }

    private func lugares(_ p: Suspensao.Pancadas) -> some View {
        VStack(alignment: .leading, spacing: 12) {
            Text("LUGARES QUE SE REPETEM" + (p.lugaresTotal > p.lugares.count
                ? " · OS \(p.lugares.count) DE MAIOR PANCADA, DE \(p.lugaresTotal)" : "")).rotulo()
            MapaLugares(pista: pista, lugares: p.lugares)
                .frame(maxWidth: .infinity)
                .frame(height: 360)
            if p.lugares.isEmpty {
                Text("Nenhum lugar com pancada em mais de uma volta ainda.").font(.system(size: 22)).foregroundColor(Cor.texto3)
            } else {
                TabelaVisao(
                    colunas: [("#", 50), ("TRECHO", 290), ("METRO", 110), ("VOLTAS", 190), ("MAIOR G", 100)],  // 740 pt: cabe «Reta → CURVA DA JUNÇÃO» sem encostar no metro
                    linhas: p.lugares.enumerated().map { i, l in
                        [.init(texto: String(i + 1), cor: MapaLugares.cor),
                         .init(texto: l.trecho ?? "—"),
                         .init(texto: l.m.map { numBR($0) + " m" } ?? "—"),
                         .init(texto: l.voltas.map { "V\($0)" }.joined(separator: " ")),
                         .init(texto: numBR(l.maxG, casas: 2))]
                    })
            }
        }
    }
}

/// Pista inteira (mesmo giro da visão geral) com os lugares que se repetem numerados — a mesma marcação da TV do navegador.
struct MapaLugares: View {
    static let cor = Color(red: 0xFF / 255, green: 0xB3 / 255, blue: 0x47 / 255)
    let pista: Pista?
    let lugares: [Suspensao.Lugar]

    var body: some View {
        Canvas { ctx, tam in
            guard let pista, pista.pontos.count > 1 else { return }
            let giro = pista.giro
            let girados = pista.pontos.filter { $0.count >= 2 }.map { giro.aplicar($0[0], $0[1]) }
            let xs = girados.map(\.0), ys = girados.map(\.1)
            let margem = 30.0
            let x0 = (xs.min() ?? 0) - margem, x1 = (xs.max() ?? 1) + margem
            let y0 = (ys.min() ?? 0) - margem, y1 = (ys.max() ?? 1) + margem
            let esc = min(tam.width / (x1 - x0), tam.height / (y1 - y0))
            let dx = (tam.width - (x1 - x0) * esc) / 2 - x0 * esc
            let dy = (tam.height - (y1 - y0) * esc) / 2 - y0 * esc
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
            ctx.stroke(tracado, with: .color(Cor.texto1.opacity(0.08)),
                       style: StrokeStyle(lineWidth: 22 * esc * escGiro, lineCap: .round, lineJoin: .round))
            ctx.stroke(tracado, with: .color(Cor.texto1.opacity(0.25)), style: StrokeStyle(lineWidth: 1.5, lineJoin: .round))
            for (i, l) in lugares.enumerated() {
                guard let x = l.x, let y = l.y else { continue }
                let c = p(x, y)
                ctx.fill(Path(ellipseIn: CGRect(x: c.x - 17, y: c.y - 17, width: 34, height: 34)), with: .color(Self.cor.opacity(0.88)))
                ctx.draw(Text(String(i + 1)).font(.system(size: 20, weight: .bold)).foregroundColor(Color(red: 0.01, green: 0.01, blue: 0.04)),
                         at: c)
            }
        }
    }
}

// 22/11 item D (painel p1fast-desempenho-appletv-1241): a tela só se refaz quando o DADO dela muda (ver TelaFrenagem.swift).
extension TelaSuspensao: Equatable {
    nonisolated static func == (a: TelaSuspensao, b: TelaSuspensao) -> Bool {
        MainActor.assumeIsolated { a.suspensao == b.suspensao && a.pista == b.pista }
    }
}
