// SÓ NO SCRATCHPAD (09/11 ~15h, pedido do Flávio): prova pelo CONTROLE REMOTO que, na janela «REPLAY · ESCOLHER»,
// (a) apertar a SESSÃO leva o foco ao Stint 1 (sem setas), e (b) apertar um STINT toca na hora, sem comparação;
// com o replay tocando, «Escolher» → apertar OUTRO stint troca o replay para ele.
import XCTest

final class StintDiretoUITests: XCTestCase {
    let r = XCUIRemote.shared
    var app: XCUIApplication!
    let pasta = ProcessInfo.processInfo.environment["PASTA_FOTOS"]

    override func setUp() {
        continueAfterFailure = false
        app = XCUIApplication()
        app.launchArguments = ["-visao", "geral"]
        app.launch()
    }

    func log(_ t: String) { print("[stint] \(t)") }
    func foto(_ nome: String) {
        guard let pasta else { return }
        try? XCUIScreen.main.screenshot().pngRepresentation.write(to: URL(fileURLWithPath: "\(pasta)/\(nome).png"))
    }
    var focado: XCUIElement { app.descendants(matching: .any).element(matching: NSPredicate(format: "hasFocus == true")) }
    func texto(_ formato: String, _ arg: String) -> XCUIElement {
        app.descendants(matching: .any).matching(NSPredicate(format: formato, arg)).firstMatch
    }

    func botao(_ formato: String, _ arg: String, direita: Bool = false) -> XCUIElement? {
        let todos = app.buttons.matching(NSPredicate(format: formato, arg)).allElementsBoundByIndex.filter { $0.exists }
        return direita ? todos.max { $0.frame.minX < $1.frame.minX } : todos.min { $0.frame.minX < $1.frame.minX }
    }
    func esperarBotao(_ formato: String, _ arg: String, _ seg: Double = 90) -> XCUIElement {
        let fim = Date().addingTimeInterval(seg)
        while Date() < fim {
            if let b = botao(formato, arg), b.isEnabled { return b }
            Thread.sleep(forTimeInterval: 0.5)
        }
        XCTFail("botão «\(arg)» não apareceu em \(Int(seg)) s; botões: \(app.buttons.allElementsBoundByIndex.prefix(80).map { $0.label })")
        return app.buttons.firstMatch
    }
    func focar(_ alvo: XCUIElement, _ nome: String, max: Int = 30, ladoPrimeiro: Bool = false) {
        var travou = 0
        var vistos: [String] = []
        for _ in 0..<max {
            if alvo.hasFocus { log("foco em \(nome)"); return }
            let f = focado
            guard f.exists else { r.press(.down); continue }
            let a = alvo.frame, b = f.frame, antes = f.label + "\(b)"
            // alvo inteiro ao lado (ex.: do «31» à sessão, que fica à esquerda e abaixo): anda primeiro para o lado
            // (régua CaminhosDoFlavio, caminhos13) no rodapé, esquerda/direita não leva às colunas: sobe primeiro
            if b.minY > 900, a.maxY <= b.minY + 4 { r.press(.up) }
            else if (travou >= 2 || (ladoPrimeiro && (a.maxX < b.minX || a.minX > b.maxX))), a.midX > b.maxX { r.press(.right) }
            else if (travou >= 2 || (ladoPrimeiro && (a.maxX < b.minX || a.minX > b.maxX))), a.midX < b.minX { r.press(.left) }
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

    /// o número da volta que a barra mostra («Volta 3 · …»), ou nil
    func voltaDaBarra(_ seg: Double = 30) -> Int? {
        let fim = Date().addingTimeInterval(seg)
        while Date() < fim {
            let v = texto("label BEGINSWITH %@", "Volta ")
            if v.exists, let n = Int(v.label.dropFirst(6).prefix { $0.isNumber }) { return n }
            Thread.sleep(forTimeInterval: 0.5)
        }
        return nil
    }

    func testSessaoFocaStintEStintTocaDireto() {
        let titulo = app.staticTexts["REPLAY · ESCOLHER"]
        _ = esperarBotao("label == %@", "Visão geral")
        let topo = app.buttons.allElementsBoundByIndex.filter { $0.exists && $0.frame.minY < 200 }
        guard let selo = topo.max(by: { $0.frame.maxX < $1.frame.maxX }) else { return XCTFail("selo não achado") }
        apertar(selo, "selo")
        XCTAssertTrue(titulo.waitForExistence(timeout: 20), "a janela não abriu pelo selo")
        apertar(esperarBotao("label BEGINSWITH %@", "31"), "dia 31")
        _ = esperarBotao("label BEGINSWITH %@", "11h19")
        Thread.sleep(forTimeInterval: 1.5)   // a coluna se remonta logo depois do dia (régua CaminhosDoFlavio: «estavel»)
        let sessao = esperarBotao("label BEGINSWITH %@", "11h19")
        focar(sessao, "sessão 11h19", ladoPrimeiro: true)
        // CONTROLE da régua: antes do aperto o foco está na sessão, não num stint
        XCTAssertFalse(focado.label.hasPrefix("Stint"), "controle: antes de apertar a sessão o foco já estava num stint")
        r.press(.select)
        log("apertou sessão 11h19 — SEM setas daqui em diante até conferir o foco")

        // (a) o foco vai SOZINHO para o Stint 1
        let stint1 = esperarBotao("label BEGINSWITH %@", "Stint 1", 120)
        let fim = Date().addingTimeInterval(10)
        while Date() < fim && !stint1.hasFocus { Thread.sleep(forTimeInterval: 0.3) }
        log("foco depois da sessão: «\(focado.label)»")
        foto("1-foco-no-stint1")
        XCTAssertTrue(stint1.hasFocus, "apertar a sessão não levou o foco ao Stint 1 (está em «\(focado.label)»)")

        // (b) apertar o stint toca na hora, sem comparação
        r.press(.select)
        log("apertou Stint 1")
        XCTAssertTrue(texto("label CONTAINS %@", "REPLAY 31/10").waitForExistence(timeout: 60), "o Stint 1 não começou o replay")
        XCTAssertFalse(titulo.exists, "a janela não fechou ao apertar o stint")
        let v1 = voltaDaBarra()
        log("replay do Stint 1: barra na volta \(v1.map(String.init) ?? "?")")
        XCTAssertFalse(texto("label CONTAINS %@", "COMPARANDO COM").exists, "o replay do stint veio com comparação")
        Thread.sleep(forTimeInterval: 2)
        foto("2-stint1-tocando-sem-comparacao")

        // com o replay tocando: Escolher → outro stint troca o replay
        apertar(esperarBotao("label CONTAINS %@", "Escolher", 30), "Escolher")
        XCTAssertTrue(titulo.waitForExistence(timeout: 20), "Escolher não reabriu a janela")
        // a troca precisa de uma sessão com 2+ stints: procura no dia (apertar a sessão já reprova se o foco não for ao Stint 1)
        var stint2 = botao("label BEGINSWITH %@", "Stint 2")
        var horaOutra: String? = nil   // sessão do «outro stint» (sem sessão de 2 stints no dia, o Stint 1 de outra sessão)
        var outroStint: XCUIElement? = nil
        if stint2 == nil {
            let sessoes = app.buttons.matching(NSPredicate(format: "label MATCHES %@", "^[0-9]{1,2}h[0-9]{2}.*"))
                .allElementsBoundByIndex.filter { $0.exists && $0.frame.midX < 600 && !$0.label.hasPrefix("11h19") }.map { $0.label }
            log("sessões do dia para achar 2 stints: \(sessoes)")
            for rot in sessoes {
                guard let s = botao("label == %@", rot) else { continue }
                apertar(s, "sessão \(rot)")
                var achou: XCUIElement? = nil
                let limite = Date().addingTimeInterval(90)
                while Date() < limite, achou == nil {
                    if app.staticTexts["nenhuma volta fechada nesta sessão"].exists { break }
                    achou = botao("label BEGINSWITH %@", "Stint 1"); if achou == nil { Thread.sleep(forTimeInterval: 0.5) }
                }
                guard let st1 = achou else { log("sessão \(rot): sem stint — pulei"); continue }
                let ate = Date().addingTimeInterval(10)
                while Date() < ate && !st1.hasFocus { Thread.sleep(forTimeInterval: 0.3) }
                XCTAssertTrue(st1.hasFocus, "sessão \(rot): o foco não foi ao Stint 1 (está em «\(focado.label)»)")
                log("sessão \(rot): foco «\(focado.label)»")
                horaOutra = String(rot.prefix { $0 != "," }); outroStint = st1
                if let b = botao("label BEGINSWITH %@", "Stint 2") { stint2 = b; break }
            }
        }
        let (alvo, nomeAlvo): (XCUIElement?, String) = stint2 != nil ? (stint2, "Stint 2") : (outroStint, "Stint 1 das \(horaOutra ?? "?")")
        guard let alvo else { return XCTFail("nenhuma outra sessão do dia 31 com stint — troca não testada") }
        foto("3-antes-do-outro-stint")
        // CONTROLE da régua: antes do aperto o selo ainda mostra o replay da 11h19
        XCTAssertTrue(texto("label CONTAINS %@", "· 11h19").exists, "controle: antes da troca o selo devia mostrar a 11h19")
        apertar(alvo, nomeAlvo)
        XCTAssertTrue(titulo.waitForNonExistence(timeout: 60), "\(nomeAlvo): a janela não fechou / não tocou")
        if stint2 == nil, let h = horaOutra {
            XCTAssertTrue(texto("label CONTAINS %@", "· \(h)").waitForExistence(timeout: 30),
                          "com o replay da 11h19 tocando, o \(nomeAlvo) não trocou o replay (selo não mostra \(h))")
            XCTAssertFalse(texto("label CONTAINS %@", "· 11h19").exists, "o selo ainda mostra a 11h19")
        }
        Thread.sleep(forTimeInterval: 2)
        let v2 = voltaDaBarra()
        log("replay do \(nomeAlvo): selo «\(texto("label BEGINSWITH %@", "REPLAY 31/10").label)», barra na volta \(v2.map(String.init) ?? "?")")
        XCTAssertNotNil(v2, "a barra não mostrou a volta depois do \(nomeAlvo)")
        XCTAssertFalse(texto("label CONTAINS %@", "COMPARANDO COM").exists, "o replay do \(nomeAlvo) veio com comparação")
        foto("4-outro-stint-tocando")
        log("FIM: sessão → foco no stint; stint toca direto; outro stint com o replay tocando troca o replay")
    }
}
