// TelaMotor.swift — visão VISION do app da Apple TV (a antiga «Motor · saúde» de 07/11/2026).
// 22/11/2026 (Flávio: «siga fazendo a implementação da aba Vision, que é a visão dos dados da FuelTech 470 na tela»): um
// MOSTRADOR DE PONTEIRO por canal da central FuelTech, no espírito dos painéis do app FuelTech Vision. Só DESENHA o
// pacoteMotor() de web/command-box/cerebro/cerebro-tv-visoes.js — o mesmo da TV do navegador: escala do desenho (min/max/
// passo, as ESCALAS da Telemetria) e posição do ponteiro (frac) vêm prontas; nenhuma conta aqui.
// Honesta: a leitura da FuelTech pelo notebook ainda não existe; sem amostra no canal, cada mostrador fica sem ponteiro, com
// «—» e «sem leitura», e o aviso diz o que falta. Parou de chegar (mais de 3 s) = ponteiros apagados. O que já existe do
// motor sai do G do RaceBox: trocas de marcha PROVÁVEIS por volta (embaixo, como antes).
// Versão anterior (cartões com número solto): commit 81bf65d97.

import SwiftUI

struct TelaMotor: View {
    let motor: Motor?

    var body: some View {
        ZStack(alignment: .topLeading) {
            Cor.fundo.ignoresSafeArea()
            if let m = motor { conteudo(m) } else { AguardandoVisao(titulo: "Vision") }
        }
        .foregroundColor(Cor.texto1)
    }

    private func conteudo(_ m: Motor) -> some View {
        VStack(alignment: .leading, spacing: 20) {
            CabecalhoVisao(titulo: m.nome, sub: [m.injecao] + (m.temFonte ? [fonteTexto(m)] : []))
            if let t = m.semFonteTexto { AvisoVisao(texto: t) }
            LazyVGrid(columns: Array(repeating: GridItem(.flexible(), spacing: 18, alignment: .top), count: 6),
                      alignment: .leading, spacing: 18) {
                ForEach(m.canais, id: \.chave) { c in MostradorVision(c: c, vivo: m.vivo) }
            }
            HStack(alignment: .top, spacing: 44) {
                marcha(m)
                trocas(m.trocas)
                VStack(alignment: .leading, spacing: 8) {
                    Text("AINDA FORA DO CANAL").rotulo()
                    ForEach(m.semLugarNoCanal, id: \.self) { t in
                        Text("·  " + t).font(.system(size: 20)).foregroundColor(Cor.texto2)
                    }
                }
                .frame(width: 330, alignment: .leading)
            }
            Spacer(minLength: 0)
        }
        .padding(.leading, 64).padding(.trailing, 32).padding(.vertical, 28)
    }

    private func fonteTexto(_ m: Motor) -> String {
        var t = "\(m.amostras) amostras"
        if let f = m.fonte { t += " de " + f }
        if let s = m.ultimaHaS { t += (m.vivo ? " · última há " : " · parou há ") + numBR(s, casas: 1) + " s" }
        return t
    }

    /// marcha que a CENTRAL informa (não a provável do G): número grande; sem leitura = «—»
    private func marcha(_ m: Motor) -> some View {
        VStack(alignment: .leading, spacing: 2) {
            Text("MARCHA").rotulo()
            Text(m.marcha.valor.map { String(Int($0.rounded())) } ?? "—")
                .font(.system(size: 96, weight: .ultraLight).monospacedDigit())
                .foregroundColor(m.marcha.valor == nil ? Cor.texto3 : (m.vivo ? Cor.texto1 : CorMost.apagado))
            Text(m.marcha.n > 0 ? "pela central" : "sem leitura").font(.system(size: 16)).foregroundColor(Cor.texto3)
        }
        .frame(width: 150, alignment: .leading)
    }

    private func trocas(_ t: Motor.Trocas) -> some View {
        VStack(alignment: .leading, spacing: 8) {
            Text("TROCAS DE MARCHA PROVÁVEIS (PELO G DO RACEBOX, NÃO PELA INJEÇÃO)").rotulo()
            TabelaVisao(
                colunas: [("VOLTA", 240), ("TEMPO", 180), ("TROCAS", 130), ("BURACO MÉDIO", 200)],
                linhas: t.porVolta.suffix(4).map { v in
                    [.init(texto: rotuloVolta(v.n, v.descarte), cor: v.descarte == nil ? Cor.texto1 : Cor.texto3),
                     .init(texto: tempoVolta(v.tempoS)),
                     .init(texto: v.trocas.map { String($0) } ?? "—"),
                     .init(texto: v.buracoMedioS.map { numBR($0, casas: 2) + " s" } ?? "—")]
                },
                vazio: "Nenhuma volta fechada ainda" + (t.voltaAtual > 0 ? " · " + contagem(t.voltaAtual, "troca", "trocas") + " na volta atual" : "") + ".")
            if !t.porVolta.isEmpty {
                NotaVisao(texto: contagem(t.total, "troca", "trocas") + " na sessão · \(t.voltaAtual) na volta atual. Buraco = tempo sem aceleração na troca.")
            }
        }
    }
}

/// Um mostrador da Vision: arco de 240°, ponteiro, escala do desenho nas pontas, o número grande e quantas leituras vieram.
struct MostradorVision: View {
    let c: Motor.Canal
    let vivo: Bool

    private var corArco: Color { vivo ? CorMost.ouro : CorMost.apagado }

    var body: some View {
        VStack(spacing: 2) {
            Text(c.nome.uppercased()).font(.system(size: 15, weight: .medium)).tracking(1.5).foregroundColor(Cor.texto3)
                .lineLimit(1).minimumScaleFactor(0.6)
                .frame(maxWidth: .infinity, alignment: .leading)
            Canvas { ctx, tam in desenhar(ctx, tam) }
                .frame(height: 128)
            HStack(alignment: .firstTextBaseline, spacing: 6) {
                Text(c.valor == nil ? "—" : numMilBR(c.valor, casas: c.casas))
                    .font(.system(size: 40, weight: .ultraLight).monospacedDigit())
                    .foregroundColor(c.valor == nil ? Cor.texto3 : (vivo ? Cor.texto1 : CorMost.apagado))
                if !c.unidade.isEmpty { Text(c.unidade).font(.system(size: 18)).foregroundColor(Cor.texto2) }
            }
            .lineLimit(1).minimumScaleFactor(0.6)
            .padding(.top, -4)
            Text(c.n > 0 ? numMilBR(Double(c.n)) + " leituras" : "sem leitura").font(.system(size: 14)).foregroundColor(Cor.texto3)
        }
        .padding(.horizontal, 14).padding(.vertical, 12)
        .frame(maxWidth: .infinity)
        .background(RoundedRectangle(cornerRadius: 12).fill(Cor.texto1.opacity(0.03)))
        .overlay(RoundedRectangle(cornerRadius: 12).stroke(Cor.filete, lineWidth: 1))
    }

    private func desenhar(_ ctx: GraphicsContext, _ tam: CGSize) {
        // o arco de 240° ocupa 1,5 × R de altura (de cy − R até cy + R/2): cabe INTEIRO no quadro, com as pontas da escala embaixo
        // (22/11, foto do simulador: com R pela altura inteira o Canvas cortava a parte de baixo do arco e os rótulos das pontas)
        // Reserva de 30 = 6 em cima + 6 de folga + 18 da linha do rótulo INTEIRA, com a descida da vírgula (22/11 16h4x: com 24 a
        // linha de base caía na borda do Canvas e a cauda da vírgula era cortada — «0,7» aparecia «0.7»; o texto vinha certo, log do app)
        let R = min(tam.width / 2 - 26, (tam.height - 30) / 1.5), cx = tam.width / 2, cy = R + 6
        func pt(_ fr: Double, _ r: CGFloat) -> CGPoint {
            let a = (-120 + 240 * fr) * .pi / 180
            return CGPoint(x: cx + r * CGFloat(sin(a)), y: cy - r * CGFloat(cos(a)))
        }
        func arco(_ fa: Double, _ fb: Double, _ r: CGFloat) -> Path {
            var p = Path(); let n = max(2, Int((fb - fa) * 90))
            for i in 0...n { let q = pt(fa + (fb - fa) * Double(i) / Double(n), r); if i == 0 { p.move(to: q) } else { p.addLine(to: q) } }
            return p
        }
        let estilo = StrokeStyle(lineWidth: 5, lineCap: .round)
        ctx.stroke(arco(0, 1, R), with: .color(CorMost.traco), style: estilo)
        if let f = c.frac, f > 0 { ctx.stroke(arco(0, max(0.004, f), R), with: .color(corArco), style: estilo) }
        // marcas a cada «passo» da escala do desenho (do cérebro); rótulo só nas duas pontas
        let nT = c.passo > 0 ? max(1, min(20, Int(((c.max - c.min) / c.passo).rounded()))) : 10
        for i in 0...nT {
            let fr = Double(i) / Double(nT)
            var tq = Path(); tq.move(to: pt(fr, R - 9)); tq.addLine(to: pt(fr, R - 14))
            ctx.stroke(tq, with: .color(CorMost.traco2), lineWidth: 1)
        }
        let yPonta = cy + R * 0.5 + 6, dx = R * 0.866
        ctx.draw(Text(verbatim: rotuloEscala(c.min)).font(.system(size: 13)).foregroundColor(CorMost.apagado), at: CGPoint(x: cx - dx, y: yPonta), anchor: .top)
        ctx.draw(Text(verbatim: rotuloEscala(c.max)).font(.system(size: 13)).foregroundColor(CorMost.apagado), at: CGPoint(x: cx + dx, y: yPonta), anchor: .top)
        if let f = c.frac {
            var ag = Path(); ag.move(to: CGPoint(x: cx, y: cy)); ag.addLine(to: pt(f, R - 6))
            ctx.stroke(ag, with: .color(vivo ? Cor.texto1 : CorMost.apagado), style: StrokeStyle(lineWidth: 2, lineCap: .round))
            ctx.fill(Path(ellipseIn: CGRect(x: cx - 4, y: cy - 4, width: 8, height: 8)), with: .color(corArco))
        }
    }

    /// rótulo da ponta da escala: inteiro sem casa («8000» vira «8 mil» só no conta-giros), fração com vírgula
    private func rotuloEscala(_ v: Double) -> String {
        if c.chave == "rpm" && v >= 1000 { return numMilBR(v / 1000) + " mil" }
        return v == v.rounded() ? numMilBR(v) : numBR(v, casas: v * 10 == (v * 10).rounded() ? 1 : 2)
    }
}

// 22/11 item D (painel p1fast-desempenho-appletv-1241): a tela só se refaz quando o DADO dela muda (ver TelaFrenagem.swift).
extension TelaMotor: Equatable {
    nonisolated static func == (a: TelaMotor, b: TelaMotor) -> Bool { MainActor.assumeIsolated { a.motor == b.motor } }
}
