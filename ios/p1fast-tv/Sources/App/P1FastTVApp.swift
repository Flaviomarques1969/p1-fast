// P1FastTVApp.swift — app da Apple TV da TV do box (P1 Fast).
// Canal ao vivo (CanalAoVivo) → cérebro JS da TV web (Cerebro) → pacotes prontos (ModeloTV) → as telas só desenham.
// VISÕES (07/11/2026): coluna de botões no extremo direito (TelaRaiz em TelaVisoes.swift) — Visão geral, Frenagem, Motor,
// Suspensão —, a mesma navegação da TV do navegador. Até 07/11 eram 2 abas fixas («Ao vivo» e «Freadas»).
// TELA INICIAL (07/11/2026, pedido do Flávio): o app abre na tela do Celta com os cartões grandes das visões (TelaInicio,
// espelho do menu do Command Box); escolher um cartão entra na visão; Menu/Voltar do controle volta à tela inicial.
// `-visao <id>` na abertura pula a tela inicial e abre direto naquela visão (prova no simulador, como antes).

import SwiftUI
import UIKit

@main
struct P1FastTVApp: App {
    @StateObject private var modelo = ModeloTV()
    /// VÍDEO (08/11): a câmera do carro pela LiveKit (VideoAoVivo.swift). Só liga com o app em primeiro plano.
    @StateObject private var video = VideoAoVivo()
    @Environment(\.scenePhase) private var fase
    @State private var naInicio = !ProcessInfo.processInfo.arguments.contains("-visao")

    var body: some Scene {
        WindowGroup {
            Group {
                if naInicio {
                    TelaInicio(modelo: modelo) { id in
                        modelo.escolher(id)
                        naInicio = false
                    }
                    .transition(.opacity)
                } else {
                    TelaRaiz(modelo: modelo)
                        // botão Menu/Voltar do controle: volta para a tela do Celta (lá, o mesmo botão sai do app)
                        // REPLAY (09/11): com a janela «REPLAY · ESCOLHER» aberta, o Menu só fecha a janela
                        // EQUIPAMENTOS (22/11, Flávio: «clico em fechar, ela não fecha»): com o cartão de um equipamento
                        // aberto, o Menu só fecha o cartão; sem cartão, volta à tela do Celta como sempre
                        .onExitCommand {
                            if modelo.janelaAberta { modelo.fecharEscolha(); return }
                            if modelo.visao == "equipamentos" && DiretorEquipamentos.compartilhado.sel != nil {
                                DiretorEquipamentos.compartilhado.fechar(); return
                            }
                            withAnimation(.easeOut(duration: 0.3)) { naInicio = true }
                        }
                        .transition(.opacity)
                }
            }
            .animation(.easeOut(duration: 0.3), value: naInicio)
            .environmentObject(video)
            .onChange(of: fase) { _, nova in
                if nova == .active { video.ligar() } else { video.desligar() }
            }
            .onAppear {
                // a TV do box fica ligada a sessão inteira: a Apple TV não pode cair no descanso de tela
                UIApplication.shared.isIdleTimerDisabled = true
                // o canal liga já na tela inicial: ao entrar numa visão, os dados já estão chegando
                modelo.ligar()
                // o selo do vídeo vem do cérebro: o modelo pergunta ao receptor a fase da sala e a hora do último quadro
                video.espera = { [weak modelo] ms in modelo?.esperaVideo(ms) ?? 60_000 }
                modelo.leitorVideo = { [weak video] in
                    guard let video else { return ("conectando", nil) }
                    return (video.fase, video.contador.ultimoQuadroEm)
                }
                video.ligar()
                // DESEMPENHO (22/11): régua sem o gravador da Apple; só liga com o argumento `-medir` (MedidorDesempenho.swift)
                MedidorDesempenho.ligar(visao: { modelo.visao }, visoes: { modelo.visoes.map(\.id) },
                                        escolher: { modelo.escolher($0) })
            }
        }
    }
}
