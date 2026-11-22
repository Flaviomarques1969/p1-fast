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
    /// o canto de cima à direita que o selo AO VIVO/REPLAY ocupa: o cabeçalho não passa por baixo dele
    @Environment(\.cantoDoSelo) private var cantoDoSelo

    var body: some View {
        ZStack(alignment: .topLeading) {
            Cor.fundo.ignoresSafeArea()
            if let m = motor { conteudo(m) } else { AguardandoVisao(titulo: "Vision") }
        }
        .foregroundColor(Cor.texto1)
    }

    /// 22/11 (Vision com o piloto à esquerda): os mostradores ficam na parte da DIREITA (≈ 1.150 pt numa TV de 1920) — 6 por
    /// linha, mais estreitos; a altura do desenho acompanha a largura do cartão (o raio sai da largura, como em desenhar()).
    static let colunas = 6, vao: CGFloat = 12, folgaCartao: CGFloat = 10

    private func conteudo(_ m: Motor) -> some View {
        GeometryReader { g in
            let larguraGrade = max(0, g.size.width - 8 - 28)
            let cartao = (larguraGrade - CGFloat(TelaMotor.colunas - 1) * TelaMotor.vao) / CGFloat(TelaMotor.colunas) - 2 * TelaMotor.folgaCartao
            // R pela largura = cartão/2 − 26 (desenhar); a altura que dá esse R inteiro + a linha das pontas: 1,5 R + 30, até 128
            // 22/11 ~19h3x: +10 em cima para o anel das faixas e o ponteirinho do pior valor (R + 16 acima do centro)
            let alturaDesenho = min(140, max(80, 1.5 * (cartao / 2 - 26) + 40))
            VStack(alignment: .leading, spacing: 14) {
                CabecalhoVisao(titulo: m.nome, sub: [m.injecao] + (m.temFonte ? [fonteTexto(m)] : []))
                    .padding(.trailing, cantoDoSelo)
                if let t = m.semFonteTexto { AvisoVisao(texto: t) }
                FaixaDeRisco(m: m)
                LazyVGrid(columns: Array(repeating: GridItem(.flexible(), spacing: TelaMotor.vao, alignment: .top), count: TelaMotor.colunas),
                          alignment: .leading, spacing: TelaMotor.vao) {
                    ForEach(m.canais, id: \.chave) { c in MostradorVision(c: c, vivo: m.vivo, alturaDesenho: alturaDesenho) }
                }
                HStack(alignment: .top, spacing: 32) {
                    marcha(m)
                    trocas(m.trocas)
                    VStack(alignment: .leading, spacing: 8) {
                        Text("AINDA FORA DO CANAL").rotulo()
                        ForEach(m.semLugarNoCanal, id: \.self) { t in
                            Text("·  " + t).font(.system(size: 20)).foregroundColor(Cor.texto2)
                        }
                    }
                    .frame(width: 290, alignment: .leading)
                }
                Spacer(minLength: 0)
            }
            .padding(.leading, 8).padding(.trailing, 28).padding(.vertical, 22)
        }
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
        .frame(width: 130, alignment: .leading)
    }

    private func trocas(_ t: Motor.Trocas) -> some View {
        VStack(alignment: .leading, spacing: 8) {
            Text("TROCAS DE MARCHA PROVÁVEIS (PELO G DO RACEBOX, NÃO PELA INJEÇÃO)").rotulo()
                .lineLimit(2).fixedSize(horizontal: false, vertical: true)
            TabelaVisao(
                colunas: [("VOLTA", 170), ("TEMPO", 140), ("TROCAS", 100), ("BURACO MÉDIO", 170)],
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
        .frame(width: 580, alignment: .leading)
    }
}

/// Cores com significado (22/11 ~19h3x, faixas do estudo): verde ótima, âmbar atenção, vermelho risco; ouro = o acento da casa.
enum CorFaixa {
    static let otima = Color(red: 0x48 / 255, green: 0xC7 / 255, blue: 0x8E / 255)
    static let atencao = Color(red: 0xF0 / 255, green: 0xAA / 255, blue: 0x3C / 255)
    static let risco = Color(red: 1, green: 0x4D / 255, blue: 0x4F / 255)
    static let ouroClaro = Color(red: 0xE9 / 255, green: 0xC7 / 255, blue: 0x66 / 255)
    /// cor do arco do valor e do número por estado (a MESMA tabela COR_ESTADO da TV do navegador)
    static func doEstado(_ e: String?) -> Color {
        switch e {
        case "otima": return ouroClaro
        case "atencao": return atencao
        case "risco": return risco
        default: return CorMost.ouro
        }
    }
    static func ponto(_ e: String?) -> Color {
        switch e {
        case "otima": return otima
        case "normal": return CorMost.ouro
        case "atencao": return atencao
        case "risco": return risco
        default: return Cor.texto1.opacity(0.14)
        }
    }
}

/// O pulso vermelho elegante (22/11, Flávio: «piscar elegantemente [...] o fundo dele inteiro oscilando em vermelho»): vai e volta em
/// 1,6 s, por baixo do conteúdo do cartão. Nasce quando o alerta acende e some com ele; a animação é do Core Animation (barata na TV).
struct PulsoVermelho: View {
    var raio: CGFloat = 12
    @State private var aceso = false
    var body: some View {
        RoundedRectangle(cornerRadius: raio)
            .fill(LinearGradient(colors: [Color(red: 0.48, green: 0.07, blue: 0.09).opacity(0.80), Color(red: 0.25, green: 0.03, blue: 0.05).opacity(0.88)],
                                 startPoint: .top, endPoint: .bottom))
            .overlay(RoundedRectangle(cornerRadius: raio).stroke(CorFaixa.risco.opacity(0.9), lineWidth: 1.5))
            .shadow(color: CorFaixa.risco.opacity(0.35), radius: 14)
            .opacity(aceso ? 1 : 0.1)
            .onAppear { withAnimation(.easeInOut(duration: 1.6).repeatForever(autoreverses: true)) { aceso = true } }
    }
}

/// Faixa de RISCO no topo da Vision (slot fixo: com risco ou sem, a grade não pula): os conjuntos em risco com os sinais que os
/// acenderam e os canais que passaram do próprio limite; sem nada, «Motor dentro das faixas» e de onde vêm as faixas.
struct FaixaDeRisco: View {
    let m: Motor
    var body: some View {
        let proprios = m.canais.filter { $0.alerta?.tipo == "proprio" }
        let linhas: [(String, String)] = m.riscos.map { ($0.nome, $0.sinais.map { $0.texto }.joined(separator: " + ")) }
            + proprios.map { ($0.nome, $0.alerta?.texto ?? "") }
        HStack(spacing: 14) {
            Circle().fill(linhas.isEmpty ? CorFaixa.otima : CorFaixa.risco).frame(width: 11, height: 11)
                .shadow(color: (linhas.isEmpty ? CorFaixa.otima : CorFaixa.risco).opacity(0.8), radius: 6)
            if linhas.isEmpty {
                Text((m.vivo ? "Motor dentro das faixas" : (m.temFonte ? "Sem amostra nova do motor" : "Aguardando o motor")) + " · faixas de referência (" + m.faixasNota + ")")
                    .font(.system(size: 18)).foregroundColor(Cor.texto3)
            } else {
                ForEach(Array(linhas.enumerated()), id: \.offset) { i, l in
                    if i > 0 { Text("|").font(.system(size: 18)).foregroundColor(Cor.texto1.opacity(0.25)) }
                    Text(l.0.uppercased()).font(.system(size: 17, weight: .semibold)).tracking(1.4).foregroundColor(Color(red: 1, green: 0.54, blue: 0.55))
                    Text(l.1).font(.system(size: 18)).foregroundColor(Color(red: 1, green: 0.89, blue: 0.89))
                }
            }
            Spacer(minLength: 0)
        }
        .lineLimit(1)
        .padding(.horizontal, 18)
        .frame(height: 42)
        .background(ZStack {
            RoundedRectangle(cornerRadius: 10).fill(Color(red: 10 / 255, green: 13 / 255, blue: 22 / 255).opacity(0.6))
            RoundedRectangle(cornerRadius: 10).stroke(Cor.texto1.opacity(0.06), lineWidth: 1)
            if !linhas.isEmpty { PulsoVermelho(raio: 10) }
        })
    }
}

/// Um mostrador da Vision (22/11 ~19h3x, «ultra premium»): anel de fora com as faixas do estudo (verde ótima, âmbar atenção,
/// vermelho risco), traço vermelho no LIMITE, triângulo no PIOR valor da sessão (vermelho se bateu no limite), arco do valor na cor do
/// estado, ponteiro afilado e cubo. Alerta do próprio canal ou do conjunto = o fundo inteiro pulsa em vermelho. Tudo pronto do
/// pacoteMotor (frações da escala) — o MESMO desenho do svgVision da TV do navegador.
struct MostradorVision: View {
    let c: Motor.Canal
    let vivo: Bool
    /// altura do desenho (22/11: o cartão ficou mais estreito com o piloto à esquerda; a TelaMotor calcula pela largura)
    var alturaDesenho: CGFloat = 140

    private var corValor: Color { vivo ? CorFaixa.doEstado(c.estado) : CorMost.apagado }

    var body: some View {
        VStack(spacing: 2) {
            HStack(alignment: .top, spacing: 6) {
                // nome em até 2 linhas, altura fixa das 2 (cartão estreito: «PRESSÃO NO COLETOR (MAP)» não cabe em uma)
                Text(c.nome.uppercased()).font(.system(size: 14, weight: .medium)).tracking(1.4).foregroundColor(Cor.texto1.opacity(0.55))
                    .lineLimit(2).minimumScaleFactor(0.8).multilineTextAlignment(.leading)
                    .frame(maxWidth: .infinity, minHeight: 36, maxHeight: 36, alignment: .topLeading)
                Circle().fill(CorFaixa.ponto(vivo ? c.estado : nil)).frame(width: 9, height: 9).padding(.top, 4)
                    .shadow(color: CorFaixa.ponto(c.estado).opacity(c.estado == nil || !vivo ? 0 : 0.7), radius: 5)
            }
            Canvas { ctx, tam in desenhar(ctx, tam) }
                .frame(height: alturaDesenho)
            HStack(alignment: .firstTextBaseline, spacing: 6) {
                Text(c.valor == nil ? "—" : numMilBR(c.valor, casas: c.casas))
                    .font(.system(size: 40, weight: .ultraLight).monospacedDigit())
                    .foregroundColor(c.valor == nil ? Cor.texto3 : (!vivo ? CorMost.apagado
                        : c.estado == "risco" ? Color(red: 1, green: 0.48, blue: 0.49) : c.estado == "atencao" ? Color(red: 0.97, green: 0.78, blue: 0.45) : Cor.texto1))
                if !c.unidade.isEmpty { Text(c.unidade).font(.system(size: 18)).foregroundColor(Cor.texto2) }
            }
            .lineLimit(1).minimumScaleFactor(0.6)
            .padding(.top, -4)
            rodape
        }
        .padding(.horizontal, TelaMotor.folgaCartao).padding(.vertical, 10)
        .frame(maxWidth: .infinity)
        .background(ZStack {
            RoundedRectangle(cornerRadius: 12)
                .fill(LinearGradient(colors: [Color(red: 20 / 255, green: 25 / 255, blue: 38 / 255).opacity(0.92),
                                              Color(red: 9 / 255, green: 11 / 255, blue: 19 / 255).opacity(0.92)], startPoint: .top, endPoint: .bottom))
            RoundedRectangle(cornerRadius: 12).stroke(Cor.texto1.opacity(0.07), lineWidth: 1)
            if c.alerta != nil && vivo { PulsoVermelho() }
        })
    }

    /// rodapé em 2 linhas: o pior valor da sessão (vermelho + quantas vezes, se bateu no limite) e o limite; sem faixa = o papel
    @ViewBuilder private var rodape: some View {
        VStack(spacing: 1) {
            if let p = c.papel {
                let partes = p.components(separatedBy: " · ")
                ForEach(partes, id: \.self) { t in Text(t).italic().foregroundColor(Cor.texto1.opacity(0.38)) }
            } else if let f = c.faixa {
                let e = c.extremo
                Text(e.map { $0.rotulo + " " + $0.texto + ($0.bateu ? " · bateu \($0.toques)×" : "") } ?? "—")
                    .fontWeight(e?.bateu == true ? .semibold : .regular)
                    .foregroundColor(e?.bateu == true ? Color(red: 1, green: 0.42, blue: 0.43) : Cor.texto1.opacity(0.45))
                Text("limite " + f.limite.texto).foregroundColor(Cor.texto1.opacity(0.45))
            } else {
                Text(c.n > 0 ? numMilBR(Double(c.n)) + " leituras" : "sem leitura").foregroundColor(Cor.texto3)
            }
        }
        .font(.system(size: 14)).lineLimit(1).minimumScaleFactor(0.75)
    }

    private func desenhar(_ ctx: GraphicsContext, _ tam: CGSize) {
        // o arco de 240° ocupa 1,5 × R de altura; em cima, 16 de folga para o anel das faixas (R + 6) e o ponteirinho (até R + 16); embaixo,
        // 24 da linha do rótulo INTEIRA (com a descida da vírgula — 22/11 16h4x: «0,7» saía «0.7» com a cauda cortada)
        let R = min(tam.width / 2 - 26, (tam.height - 40) / 1.5), cx = tam.width / 2, cy = R + 16
        let op = vivo ? 1.0 : 0.45
        func pt(_ fr: Double, _ r: CGFloat) -> CGPoint {
            let a = (-120 + 240 * fr) * .pi / 180
            return CGPoint(x: cx + r * CGFloat(sin(a)), y: cy - r * CGFloat(cos(a)))
        }
        func arco(_ fa: Double, _ fb: Double, _ r: CGFloat) -> Path {
            var p = Path(); let n = max(2, Int((fb - fa) * 90))
            for i in 0...n { let q = pt(fa + (fb - fa) * Double(i) / Double(n), r); if i == 0 { p.move(to: q) } else { p.addLine(to: q) } }
            return p
        }
        // anel das faixas (por fora do arco); sem faixa (borboleta, MAP) = anel neutro fino
        if let f = c.faixa {
            func anel(_ b: [Double], _ cor: Color) {
                guard b.count == 2, b[1] - b[0] >= 0.003 else { return }
                ctx.stroke(arco(b[0], b[1], R + 6), with: .color(cor.opacity(op)), style: StrokeStyle(lineWidth: 3.5))
            }
            anel(f.otima, CorFaixa.otima.opacity(0.8))
            for b in f.atencao { anel(b, CorFaixa.atencao.opacity(0.85)) }
            for b in f.risco { anel(b, CorFaixa.risco.opacity(0.9)) }
        } else {
            ctx.stroke(arco(0, 1, R + 6), with: .color(Cor.texto1.opacity(0.07)), lineWidth: 1)
        }
        let estilo = StrokeStyle(lineWidth: 5, lineCap: .round)
        ctx.stroke(arco(0, 1, R), with: .color(Cor.texto1.opacity(0.09)), style: estilo)
        if let f = c.frac, f > 0 { ctx.stroke(arco(0, max(0.004, f), R), with: .color(corValor), style: estilo) }
        // marcas: maiores a cada «passo» da escala do desenho (do cérebro), menores no meio; rótulo só nas duas pontas
        let nT = c.passo > 0 ? max(1, min(20, Int(((c.max - c.min) / c.passo).rounded()))) : 10
        for i in 0...(2 * nT) {
            let fr = Double(i) / Double(2 * nT), maior = i % 2 == 0
            var tq = Path(); tq.move(to: pt(fr, R - 7)); tq.addLine(to: pt(fr, R - (maior ? 14 : 10)))
            ctx.stroke(tq, with: .color(Cor.texto1.opacity(maior ? 0.40 : 0.16)), lineWidth: maior ? 1.4 : 1)
        }
        let yPonta = cy + R * 0.5 + 6, dx = R * 0.866
        ctx.draw(Text(verbatim: rotuloEscala(c.min)).font(.system(size: 13)).foregroundColor(CorMost.apagado), at: CGPoint(x: cx - dx, y: yPonta), anchor: .top)
        ctx.draw(Text(verbatim: rotuloEscala(c.max)).font(.system(size: 13)).foregroundColor(CorMost.apagado), at: CGPoint(x: cx + dx, y: yPonta), anchor: .top)
        // LIMITE: traço vermelho atravessando o anel
        if let lf = c.faixa?.limite.frac {
            var l = Path(); l.move(to: pt(lf, R - 6)); l.addLine(to: pt(lf, R + 11))
            ctx.stroke(l, with: .color(CorFaixa.risco.opacity(op)), style: StrokeStyle(lineWidth: 2.6, lineCap: .round))
        }
        // o «ponteirinho» que fica marcado: triângulo por fora, apontando para dentro, no pior valor da sessão
        if let e = c.extremo, let ef = e.frac {
            var t = Path(); t.move(to: pt(ef, R + 10)); t.addLine(to: pt(ef - 0.026, R + 18)); t.addLine(to: pt(ef + 0.026, R + 18)); t.closeSubpath()
            ctx.fill(t, with: .color((e.bateu ? CorFaixa.risco : Cor.texto1.opacity(0.92)).opacity(op)))
        }
        // ponteiro afilado + cubo
        if let f = c.frac {
            let a = (-120 + 240 * f) * .pi / 180, ux = CGFloat(sin(a)), uy = CGFloat(-cos(a)), px = -uy, py = ux
            var ag = Path()
            ag.move(to: CGPoint(x: cx + (R - 5) * ux, y: cy + (R - 5) * uy))
            ag.addLine(to: CGPoint(x: cx + 2.4 * px - 8 * ux, y: cy + 2.4 * py - 8 * uy))
            ag.addLine(to: CGPoint(x: cx - 2.4 * px - 8 * ux, y: cy - 2.4 * py - 8 * uy))
            ag.closeSubpath()
            ctx.fill(ag, with: .color(vivo ? Cor.texto1 : CorMost.apagado))
            ctx.fill(Path(ellipseIn: CGRect(x: cx - 5.5, y: cy - 5.5, width: 11, height: 11)), with: .color(Color(red: 10 / 255, green: 13 / 255, blue: 22 / 255)))
            ctx.stroke(Path(ellipseIn: CGRect(x: cx - 5.5, y: cy - 5.5, width: 11, height: 11)), with: .color(corValor), lineWidth: 1.8)
            ctx.fill(Path(ellipseIn: CGRect(x: cx - 1.8, y: cy - 1.8, width: 3.6, height: 3.6)), with: .color(corValor))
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

/// VISION COM O PILOTO (22/11, Flávio: «coloca do lado esquerdo a imagem dele correndo [...] embaixo o carrinho, embaixo a
/// pista, do lado esquerdo, a marcação de frenagem, mas não precisa comparar ela com a anterior [...] mais grossa, que é o
/// dobro, que é só ela [...] e lembrando que lá no vídeo tem a força G»): a coluna da Visão geral — vídeo com a nuvem da força
/// G por cima, a faixa da posição (o carrinho) e a pista com a barra da freada à esquerda — à esquerda dos mostradores. As
/// MESMAS peças da TelaGeral, na MESMA escala (o k da Visão geral), sem conta nova. Só a freada muda: só a passagem de agora,
/// na largura toda da barra (soAgora). O mapa fica com a altura que sobra (mais alto que na Visão geral).
struct VisionComPiloto<Mostradores: View>: View {
    @ObservedObject var modelo: ModeloTV
    let mostradores: Mostradores

    /// a coluna na base 1468×761 da Visão geral (TelaGeral): 512 de largura; vídeo 288, vão 3,5, carrinho 29, vão 3, pista
    static var largura: CGFloat { 512 }
    static var alturaVideo: CGFloat { 288 }
    static var alturaCarrinho: CGFloat { 29 }
    static var margem: CGFloat { 12 }

    var body: some View {
        GeometryReader { g in
            let k = min(g.size.width / TelaRaiz.largura, g.size.height / TelaRaiz.altura)
            let m = VisionComPiloto.margem * k, L = VisionComPiloto.largura * k
            let parado = modelo.quadro?.fresco != true
            let replayParado = modelo.replay?.barra?.tocando == false
            let hMapa = max(0, g.size.height - 2 * m - (VisionComPiloto.alturaVideo + 3.5 + VisionComPiloto.alturaCarrinho + 3) * k)
            HStack(alignment: .top, spacing: 0) {
                VStack(alignment: .leading, spacing: 0) {
                    ZStack(alignment: .topLeading) {
                        CaixaVideo(k: k, estado: modelo.video)
                            .frame(width: L, height: VisionComPiloto.alturaVideo * k)
                        // a nuvem da força G no MESMO canto do vídeo que na Visão geral (483 − 157,6 ; 154 − 99,5)
                        NuvemForcaG(k: k, n: modelo.blocos?.nuvemG, fase: modelo.posicao?.fase).opacity(parado ? 0.45 : 1)
                            .frame(width: 178.6 * k, height: 178 * k)
                            .offset(x: (483 - 157.6) * k, y: (154 - 99.5) * k)
                    }
                    .frame(width: L, height: VisionComPiloto.alturaVideo * k, alignment: .topLeading)
                    PosicaoNaPista(k: k, p: modelo.posicao, parado: parado, kmh: replayParado ? 0 : modelo.quadro?.kmh,
                                   tracado: modelo.pista?.pontos, carroXY: modelo.quadro?.carro)
                        .frame(width: L, height: VisionComPiloto.alturaCarrinho * k)
                        .padding(.top, 3.5 * k)
                    MapaGeral(k: k, pista: modelo.pista, quadro: modelo.quadro, extra: modelo.mapaExtra,
                              ouro: parado ? nil : modelo.posicao?.ouro, soAgora: true)
                        .frame(width: L, height: hMapa)
                        .padding(.top, 3 * k)
                }
                .padding(m)
                .accessibilityHidden(true)   // desenho sem botão: fora da descrição para leitor de voz (item A de 22/11)
                mostradores.frame(maxWidth: .infinity, maxHeight: .infinity)
            }
        }
        .background(Cor.fundo.ignoresSafeArea())
    }
}

extension View {
    /// a Vision com a coluna do piloto à esquerda (VisionComPiloto); os mostradores (self) seguem .equatable() à direita
    func comColunaDoPiloto(_ modelo: ModeloTV) -> some View { VisionComPiloto(modelo: modelo, mostradores: self) }
}
