// TelaMotor.swift — visão MOTOR · SAÚDE do app da Apple TV (07/11/2026). Só DESENHA o pacoteMotor() de
// web/command-box/cerebro/cerebro-tv-visoes.js — o mesmo da TV do navegador.
// Honesta: a leitura da injeção FuelTech pelo notebook ainda não existe; sem amostra no canal, cada canal mostra «—» e o
// aviso diz o que falta. O que já existe do motor sai do G do RaceBox: trocas de marcha PROVÁVEIS por volta.

import SwiftUI

struct TelaMotor: View {
    let motor: Motor?

    var body: some View {
        ZStack(alignment: .topLeading) {
            Cor.fundo.ignoresSafeArea()
            if let m = motor { conteudo(m) } else { AguardandoVisao(titulo: "Motor") }
        }
        .foregroundColor(Cor.texto1)
    }

    private func conteudo(_ m: Motor) -> some View {
        VStack(alignment: .leading, spacing: 24) {
            CabecalhoVisao(titulo: "Motor · saúde", sub: ["Injeção " + m.injecao] + (m.temFonte ? [fonteTexto(m)] : []))
            if let t = m.semFonteTexto { AvisoVisao(texto: t) }
            LazyVGrid(columns: Array(repeating: GridItem(.flexible(), spacing: 20, alignment: .topLeading), count: 4),
                      alignment: .leading, spacing: 18) {
                ForEach(m.canais, id: \.chave) { c in cartao(c) }
            }
            HStack(alignment: .top, spacing: 56) {
                VStack(alignment: .leading, spacing: 10) {
                    Text("O CANAL AINDA NÃO TEM LUGAR PARA").rotulo()
                    ForEach(m.semLugarNoCanal, id: \.self) { t in
                        Text("·  " + t).font(.system(size: 23)).foregroundColor(Cor.texto2)
                    }
                }
                .frame(width: 470, alignment: .leading)
                trocas(m.trocas)
            }
            Spacer(minLength: 0)
        }
        .padding(.leading, 64).padding(.trailing, 32).padding(.vertical, 32)
    }

    private func fonteTexto(_ m: Motor) -> String {
        "\(m.amostras) amostras" + (m.fonte.map { " de \($0)" } ?? "")
            + (m.ultimaHaS.map { " · última há " + numBR($0, casas: 1) + " s" } ?? "")
    }

    private func cartao(_ c: Motor.Canal) -> some View {
        VStack(alignment: .leading, spacing: 4) {
            Text(c.nome.uppercased()).font(.system(size: 17, weight: .medium)).tracking(2).foregroundColor(Cor.texto3)
                .lineLimit(1).minimumScaleFactor(0.7)
            HStack(alignment: .firstTextBaseline, spacing: 8) {
                Text(c.valor == nil ? "—" : numBR(c.valor, casas: c.casas))
                    .font(.system(size: 52, weight: .light).monospacedDigit())
                    .foregroundColor(c.valor == nil ? Cor.texto3 : Cor.texto1)
                if !c.unidade.isEmpty { Text(c.unidade).font(.system(size: 22)).foregroundColor(Cor.texto2) }
            }
            Text(c.n > 0 ? "\(c.n) leituras" : "sem leitura").font(.system(size: 17)).foregroundColor(Cor.texto3)
        }
        .padding(.horizontal, 20).padding(.vertical, 12)
        .frame(maxWidth: .infinity, alignment: .leading)
        .background(RoundedRectangle(cornerRadius: 12).fill(Cor.texto1.opacity(0.03)))
        .overlay(RoundedRectangle(cornerRadius: 12).stroke(Cor.filete, lineWidth: 1))
    }

    private func trocas(_ t: Motor.Trocas) -> some View {
        VStack(alignment: .leading, spacing: 10) {
            Text("TROCAS DE MARCHA PROVÁVEIS (PELO G DO RACEBOX, NÃO PELA INJEÇÃO)").rotulo()
            TabelaVisao(
                colunas: [("VOLTA", 260), ("TEMPO", 200), ("TROCAS", 150), ("BURACO MÉDIO", 220)],
                linhas: t.porVolta.suffix(8).map { v in
                    [.init(texto: rotuloVolta(v.n, v.descarte), cor: v.descarte == nil ? Cor.texto1 : Cor.texto3),
                     .init(texto: tempoVolta(v.tempoS)),
                     .init(texto: v.trocas.map { String($0) } ?? "—"),
                     .init(texto: v.buracoMedioS.map { numBR($0, casas: 2) + " s" } ?? "—")]
                },
                vazio: "Nenhuma volta fechada ainda" + (t.voltaAtual > 0 ? " · " + contagem(t.voltaAtual, "troca", "trocas") + " na volta atual" : "") + ".")
            if !t.porVolta.isEmpty {
                NotaVisao(texto: contagem(t.total, "troca", "trocas") + " na sessão · \(t.voltaAtual) na volta atual. Buraco = tempo sem aceleração na troca. "
                    + "Provável: sai do G, a injeção é que vai confirmar.")
            }
        }
    }
}

// 22/11 item D (painel p1fast-desempenho-appletv-1241): a tela só se refaz quando o DADO dela muda (ver TelaFrenagem.swift).
extension TelaMotor: Equatable {
    nonisolated static func == (a: TelaMotor, b: TelaMotor) -> Bool { MainActor.assumeIsolated { a.motor == b.motor } }
}
