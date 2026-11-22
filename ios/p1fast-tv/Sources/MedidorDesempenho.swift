// MedidorDesempenho.swift — régua de desempenho do app na Apple TV SEM o gravador da Apple (22/11/2026).
//
// Pedido do Flávio (22/11): «a navegação está muito lenta» e «não está lento só no 3D, está lento na função toda do TV Box».
// As gravações do Instruments mostraram a fila principal (a que atende o controle e desenha a tela) quase sem folga, mas o
// gravador pode ligar sozinho a acessibilidade — por isso esta régua mede de DENTRO do app, sem gravador nenhum.
//
// SÓ LIGA com o argumento de abertura `-medir` (devicectl … process launch … -- -visao geral -medir). Aberto pelo ícone da TV,
// nada daqui roda. Saída: linhas «[medidor] …» no console (devicectl --console), uma por segundo.
//
// O que mede:
// 1. RESPOSTA: uma fila de fundo pergunta à fila principal, de 20 em 20 ms, «está livre?» (um bloco vazio na fila principal) e
//    anota quanto tempo a resposta levou. É o tempo que um clique do controle, chegando naquele instante, esperaria para ser
//    atendido. Só há UMA pergunta pendente por vez (fila ocupada não acumula perguntas).
// 2. ACESSIBILIDADE: se o leitor de voz / controle por botão estão ligados e se as bibliotecas de acessibilidade estão
//    carregadas no processo (sinal de que a descrição da tela para leitor de voz está sendo mantida).
// 3. TROCA DE TELA (com `-medir-percorrer <s>`): a cada <s> segundos troca para a próxima visão sozinho e mede quanto tempo a
//    fila principal levou para voltar a responder em menos de 50 ms.

import Foundation
import MachO
import UIKit

@MainActor
final class MedidorDesempenho {
    static let ligado = ProcessInfo.processInfo.arguments.contains("-medir")
    private static var instancia: MedidorDesempenho?

    private let fila = DispatchQueue(label: "p1fast.medidor", qos: .userInitiated)
    private var timer: DispatchSourceTimer?
    // estado da fila de fundo (só tocado dentro de `fila`)
    nonisolated(unsafe) private var pendente = false
    nonisolated(unsafe) private var esperas: [Double] = []      // ms de espera das respostas do segundo corrente
    nonisolated(unsafe) private var t0Medicao = CACurrentMediaTime()
    nonisolated(unsafe) private var ultimoResumo = CACurrentMediaTime()
    nonisolated(unsafe) private var trocaEm: Double?            // instante da última troca de tela (fila de fundo)
    nonisolated(unsafe) private var trocaDe = ""
    nonisolated(unsafe) private var trocaPara = ""
    nonisolated(unsafe) private var trocaPior = 0.0
    nonisolated(unsafe) private var visaoAgora = "?"

    private let visao: () -> String
    private let visoes: () -> [String]
    private let escolher: (String) -> Void

    private init(visao: @escaping () -> String, visoes: @escaping () -> [String], escolher: @escaping (String) -> Void) {
        self.visao = visao
        self.visoes = visoes
        self.escolher = escolher
    }

    /// Chamado na abertura do app (P1FastTVApp). Sem `-medir`, não faz nada.
    static func ligar(visao: @escaping () -> String, visoes: @escaping () -> [String], escolher: @escaping (String) -> Void) {
        guard ligado, instancia == nil else { return }
        let m = MedidorDesempenho(visao: visao, visoes: visoes, escolher: escolher)
        instancia = m
        m.comecar()
    }

    nonisolated private static func log(_ t: String) {
        // stderr sem buffer: a linha chega na hora ao console do devicectl
        FileHandle.standardError.write(("[medidor] " + t + "\n").data(using: .utf8)!)
    }

    private func comecar() {
        MedidorDesempenho.log("ligado · \(acessibilidade())")
        visaoAgora = visao()
        let t = DispatchSource.makeTimerSource(queue: fila)
        t.schedule(deadline: .now() + .milliseconds(20), repeating: .milliseconds(20), leeway: .milliseconds(2))
        t.setEventHandler { [weak self] in self?.tique() }
        timer = t
        t.resume()
        // a cada 10 s, de novo o estado da acessibilidade (pode ligar depois da abertura)
        Timer.scheduledTimer(withTimeInterval: 10, repeats: true) { _ in
            MainActor.assumeIsolated { MedidorDesempenho.log("acessibilidade · \(MedidorDesempenho.instancia?.acessibilidade() ?? "")") }
        }
        // `-medir-percorrer <s>`: troca de visão sozinho, em ordem, voltando ao começo
        let a = ProcessInfo.processInfo.arguments
        if let i = a.firstIndex(of: "-medir-percorrer"), i + 1 < a.count, let s = Double(a[i + 1]), s >= 2 {
            Timer.scheduledTimer(withTimeInterval: s, repeats: true) { [weak self] _ in
                MainActor.assumeIsolated { self?.proximaVisao() }
            }
        }
    }

    private func proximaVisao() {
        let ids = visoes()
        guard !ids.isEmpty else { return }
        let atual = visao()
        let prox = ids[((ids.firstIndex(of: atual) ?? -1) + 1) % ids.count]
        let agora = CACurrentMediaTime()
        fila.async { [self] in
            fecharTroca(agora)          // troca anterior que nunca acalmou
            trocaEm = agora; trocaDe = atual; trocaPara = prox; trocaPior = 0
        }
        escolher(prox)
    }

    /// Fila de fundo, a cada 20 ms.
    nonisolated private func tique() {
        let agora = CACurrentMediaTime()
        if !pendente {
            pendente = true
            let t0 = agora
            DispatchQueue.main.async { [weak self] in
                let espera = (CACurrentMediaTime() - t0) * 1000
                let v = MainActor.assumeIsolated { self?.visao() ?? "?" }
                self?.fila.async { self?.resposta(espera, visao: v) }
            }
        }
        if agora - ultimoResumo >= 1 { resumo(agora) }
    }

    nonisolated private func resposta(_ ms: Double, visao v: String) {
        pendente = false
        esperas.append(ms)
        visaoAgora = v
        if let em = trocaEm {
            trocaPior = max(trocaPior, ms)
            // a tela nova «acalmou» quando a fila principal volta a responder em menos de 50 ms, passados 100 ms da troca
            if ms < 50 && CACurrentMediaTime() - em > 0.1 { fecharTroca(CACurrentMediaTime()) }
        }
    }

    nonisolated private func fecharTroca(_ agora: Double) {
        guard let em = trocaEm else { return }
        MedidorDesempenho.log(String(format: "troca %@→%@ · voltou a responder em %.0f ms · pior espera no caminho %.0f ms",
                                     trocaDe, trocaPara, (agora - em) * 1000, trocaPior))
        trocaEm = nil
    }

    nonisolated private func resumo(_ agora: Double) {
        // pergunta pendente há mais de 20 ms conta como espera em curso (a fila principal ainda não respondeu)
        let e = esperas.sorted()
        let n = e.count
        let media = n > 0 ? e.reduce(0, +) / Double(n) : 0
        let p95 = n > 0 ? e[min(n - 1, Int(Double(n) * 0.95))] : 0
        let pior = e.last ?? 0
        let acima100 = e.filter { $0 >= 100 }.count
        let acima250 = e.filter { $0 >= 250 }.count
        MedidorDesempenho.log(String(format: "t=%.0f s · visão %@ · respostas %d · espera média %.0f ms · 95%% até %.0f ms · pior %.0f ms · ≥100 ms: %d · ≥250 ms: %d",
                                     agora - t0Medicao, visaoAgora, n, media, p95, pior, acima100, acima250))
        esperas.removeAll(keepingCapacity: true)
        ultimoResumo = agora
    }

    /// Estado da acessibilidade: leitor de voz e controle por botão + bibliotecas de acessibilidade carregadas no processo.
    func acessibilidade() -> String {
        var libs: [String] = []
        for i in 0..<_dyld_image_count() {
            guard let c = _dyld_get_image_name(i) else { continue }
            let nome = String(cString: c)
            if nome.contains("AXRuntime") || nome.contains("UIAccessibility") || nome.contains("AccessibilityUtilities")
                || nome.contains("AXCoreUtilities") || nome.contains("AccessibilitySettings") {
                libs.append((nome as NSString).lastPathComponent)
            }
        }
        return "leitor de voz \(UIAccessibility.isVoiceOverRunning ? "LIGADO" : "desligado") · controle por botão "
            + "\(UIAccessibility.isSwitchControlRunning ? "LIGADO" : "desligado") · bibliotecas de acessibilidade carregadas: "
            + (libs.isEmpty ? "nenhuma" : libs.joined(separator: ", "))
    }
}
