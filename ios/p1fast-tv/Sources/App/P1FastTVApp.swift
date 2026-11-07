// P1FastTVApp.swift — app da Apple TV da TV do box (P1 Fast).
// Canal ao vivo (CanalAoVivo) → cérebro JS da TV web (Cerebro) → pacotes prontos (ModeloTV) → as telas só desenham.
// VISÕES (07/11/2026): coluna de botões no extremo direito (TelaRaiz em TelaVisoes.swift) — Visão geral, Frenagem, Motor,
// Suspensão —, a mesma navegação da TV do navegador. Até 07/11 eram 2 abas fixas («Ao vivo» e «Freadas»).

import SwiftUI
import UIKit

@main
struct P1FastTVApp: App {
    @StateObject private var modelo = ModeloTV()

    var body: some Scene {
        WindowGroup {
            TelaRaiz(modelo: modelo)
                .onAppear {
                    // a TV do box fica ligada a sessão inteira: a Apple TV não pode cair no descanso de tela
                    UIApplication.shared.isIdleTimerDisabled = true
                    modelo.ligar()
                }
        }
    }
}
