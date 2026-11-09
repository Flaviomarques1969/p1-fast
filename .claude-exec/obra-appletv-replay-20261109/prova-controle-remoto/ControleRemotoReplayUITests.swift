// SÓ NO SCRATCHPAD (09/11, obra replay no app da Apple TV): prova o replay pelo CONTROLE REMOTO no simulador.
// Selo do canto → janela «REPLAY · ESCOLHER» → 31 → 11h19 → V3 → comparar 13h35 V1 → Replay → ▶ → Escolher (barra) →
// Menu fecha só a janela. Controle: com a janela aberta, o foco nunca cai na tela de baixo (Visão geral).
import XCTest

final class ControleRemotoReplayUITests: XCTestCase {
    let r = XCUIRemote.shared
    var app: XCUIApplication!
    let pasta = ProcessInfo.processInfo.environment["PASTA_FOTOS"]

    override func setUp() {
        continueAfterFailure = false
        app = XCUIApplication()
        app.launchArguments = ["-visao", "geral"]
        app.launch()
    }

    func log(_ t: String) { print("[remoto] \(t)") }

    func foto(_ nome: String) {
        guard let pasta else { return }
        try? XCUIScreen.main.screenshot().pngRepresentation.write(to: URL(fileURLWithPath: "\(pasta)/\(nome).png"))
    }

    var focado: XCUIElement { app.descendants(matching: .any).element(matching: NSPredicate(format: "hasFocus == true")) }

    /// botão cujo rótulo atende `formato`; com vários, o mais à esquerda (ou à direita)
    func botao(_ formato: String, _ arg: String, direita: Bool = false) -> XCUIElement? {
        let todos = app.buttons.matching(NSPredicate(format: formato, arg)).allElementsBoundByIndex.filter { $0.exists }
        return direita ? todos.max { $0.frame.minX < $1.frame.minX } : todos.min { $0.frame.minX < $1.frame.minX }
    }

    func esperarBotao(_ formato: String, _ arg: String, direita: Bool = false, _ seg: Double = 90) -> XCUIElement {
        let fim = Date().addingTimeInterval(seg)
        while Date() < fim {
            if let b = botao(formato, arg, direita: direita), b.isEnabled { return b }
            Thread.sleep(forTimeInterval: 0.5)
        }
        let rotulos = app.buttons.allElementsBoundByIndex.prefix(80).map { $0.label }
        XCTFail("botão «\(arg)» não apareceu em \(Int(seg)) s; botões: \(rotulos)")
        return app.buttons.firstMatch
    }

    /// leva o foco até `alvo` apertando as setas na direção dele (só setas do controle)
    func focar(_ alvo: XCUIElement, _ nome: String, max: Int = 30) {
        var travou = 0
        var vistos: [String] = []   // vaivém entre dois botões (cima ↔ baixo) também é travar
        for _ in 0..<max {
            if alvo.hasFocus { log("foco em \(nome)"); return }
            let f = focado
            guard f.exists else { r.press(.down); continue }
            let a = alvo.frame, b = f.frame, antes = f.label + "\(b)"
            // preso na vertical (nada alinhado): anda na horizontal na direção do alvo, como uma pessoa faria
            if travou >= 2, a.midX > b.maxX { r.press(.right) }
            else if travou >= 2, a.midX < b.minX { r.press(.left) }
            else if a.minY >= b.maxY - 4 { r.press(.down) }
            else if a.maxY <= b.minY + 4 { r.press(.up) }
            else if a.midX > b.midX { r.press(.right) }
            else { r.press(.left) }
            let depois = focado.label + "\(focado.frame)"
            travou = (depois == antes || vistos.contains(depois)) ? travou + 1 : 0
            vistos.append(antes)
            log("  foco: «\(focado.label)» \(Int(focado.frame.midX)),\(Int(focado.frame.midY)) (alvo \(Int(a.midX)),\(Int(a.midY)))")
        }
        XCTAssertTrue(alvo.hasFocus, "o foco não chegou em \(nome) (está em «\(focado.label)»)")
    }

    func apertar(_ alvo: XCUIElement, _ nome: String) { focar(alvo, nome); r.press(.select); log("apertou \(nome)") }

    func testReplayPeloControleRemoto() {
        let titulo = app.staticTexts["REPLAY · ESCOLHER"]
        // 1) o selo do canto (o botão mais alto e mais à direita) abre a janela
        let visaoGeral = esperarBotao("label == %@", "Visão geral")
        let topo = app.buttons.allElementsBoundByIndex.filter { $0.exists && $0.frame.minY < 200 }
        guard let selo = topo.max(by: { $0.frame.maxX < $1.frame.maxX }) else { return XCTFail("selo não achado") }
        log("selo: «\(selo.label)»")
        apertar(selo, "selo")
        XCTAssertTrue(titulo.waitForExistence(timeout: 20), "a janela não abriu pelo selo")
        foto("1-janela-aberta")

        // 2) CONTROLE: com a janela aberta, descer até o fim não leva o foco à tela de baixo
        for _ in 0..<12 { r.press(.down) }
        XCTAssertFalse(visaoGeral.hasFocus, "com a janela aberta o foco caiu em «Visão geral»")
        log("controle ok: foco em «\(focado.label)» depois de 12× baixo")

        // 3) escolhas na janela, só com o controle
        apertar(esperarBotao("label BEGINSWITH %@", "31"), "dia 31")
        apertar(esperarBotao("label BEGINSWITH %@", "11h19"), "sessão 11h19")
        apertar(esperarBotao("label BEGINSWITH %@", "V3"), "V3")
        apertar(esperarBotao("label BEGINSWITH %@", "13h35", direita: true), "comparar 13h35")
        apertar(esperarBotao("label BEGINSWITH %@", "V1", direita: true), "comparar V1")
        foto("2-janela-escolhida")
        apertar(esperarBotao("label CONTAINS %@", "Replay", direita: true), "Replay")

        // 4) replay: selo, barra, ▶/pausa do controle
        XCTAssertTrue(app.descendants(matching: .any).matching(NSPredicate(format: "label CONTAINS %@", "REPLAY 31/10")).firstMatch
            .waitForExistence(timeout: 60), "o selo não virou REPLAY 31/10")
        XCTAssertFalse(titulo.exists, "a janela não fechou ao dar Replay")
        let escolher = esperarBotao("label CONTAINS %@", "Escolher", 30)
        foto("3-barra-pausada")
        let pausado = app.descendants(matching: .any).matching(NSPredicate(format: "label == %@", "REPLAY pausado")).firstMatch
        let tocando = app.descendants(matching: .any).matching(NSPredicate(format: "label BEGINSWITH %@ AND label ENDSWITH %@", "REPLAY ", "×")).firstMatch
        XCTAssertTrue(pausado.exists, "antes do ▶ a barra devia dizer «REPLAY pausado» (controle da régua)")
        XCTAssertFalse(tocando.exists, "antes do ▶ a barra já dizia que tocava (controle da régua)")
        r.press(.playPause)
        log("apertou ▶/pausa")
        XCTAssertTrue(tocando.waitForExistence(timeout: 10), "▶/pausa do controle não pôs o replay para tocar")
        XCTAssertFalse(pausado.exists, "depois do ▶ a barra ainda diz «REPLAY pausado»")
        log("tocando: «\(tocando.label)»")
        Thread.sleep(forTimeInterval: 3)
        foto("4-barra-tocando")

        // 5) «Escolher» da barra reabre a janela; Menu fecha SÓ a janela (o replay segue)
        apertar(escolher, "Escolher")
        XCTAssertTrue(titulo.waitForExistence(timeout: 20), "Escolher da barra não reabriu a janela")
        r.press(.menu)
        log("apertou Menu")
        Thread.sleep(forTimeInterval: 1.5)
        XCTAssertFalse(titulo.exists, "Menu não fechou a janela")
        XCTAssertTrue(app.descendants(matching: .any).matching(NSPredicate(format: "label CONTAINS %@", "REPLAY 31/10")).firstMatch.exists,
                      "Menu com a janela aberta saiu do replay")
        foto("5-menu-fechou-janela")
        log("FIM: tudo pelo controle")
    }
}
