// P1FastTVApp.swift — app da Apple TV da TV do box (P1 Fast).
// Canal ao vivo (CanalAoVivo) → cérebro JS da TV web (Cerebro) → quadro pronto (ModeloTV) → TelaTV só desenha.

import SwiftUI
import UIKit

@main
struct P1FastTVApp: App {
    @StateObject private var modelo = ModeloTV()

    var body: some Scene {
        WindowGroup {
            // duas abas no controle remoto: a tela ao vivo de sempre e a comparação de freadas volta a volta (04/11)
            TabView {
                TelaTV(modelo: modelo).tabItem { Text("Ao vivo") }
                TelaFreadas(freadas: modelo.freadas, pista: modelo.pista).tabItem { Text("Freadas") }
            }
                .onAppear {
                    // a TV do box fica ligada a sessão inteira: a Apple TV não pode cair no descanso de tela
                    UIApplication.shared.isIdleTimerDisabled = true
                    modelo.ligar()
                }
        }
    }
}
