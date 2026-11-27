// ArquivoReplay.swift — REPLAY POR DATA no app da Apple TV (obra 09/11/2026, pedido do Flávio: «migrar para o apple tv o
// gerenciador de replay»). O MOTOR DO ARQUIVO é um 2º JavaScriptCore, com máquina virtual PRÓPRIA, numa fila de fundo:
// lista as sessões gravadas na nuvem, baixa, indexa, monta a janela «REPLAY · ESCOLHER», calcula a volta de comparação e
// TOCA o replay. O motor da tela (Cerebro.swift) continua só com o ao vivo.
//
// Por que fora da tela: indexar uma sessão e voltar no tempo custam ~4–6 s de CPU sem JIT (a Apple TV não tem JIT para
// app; medido 09/11, FICHA da obra). Na thread principal isso travaria o foco do controle; aqui não trava nada.
//
// Aqui NÃO nasce conta nem regra: o pacote é o MESMO Resources/cerebro-tv.js; as portas (escolhaAbrir, escolhaAcao,
// escolhaReplay, replayTique, …) são de tools/entrada-cerebro.js e o estado da janela é tools/replay-do-app.js — cópia fiel
// da janela e da barra da TV do navegador (web/command-box/replay-escolha.js e replay-tv.js). O Swift só pinta.
// Catraca do JS: tests/node-smoke-tv-app-replay.mjs (dentro do npm run smoke:tv-app).

import Foundation
import JavaScriptCore

// MARK: - o que o JS devolve (espelho de tools/replay-do-app.js)

/// Um pedaço de texto com cor: cor 'ouro' | 'comp' | 'fraco' | nil (texto normal).
struct PedacoReplay: Decodable, Hashable {
    let t: String
    let cor: String?
    let negrito: Bool?
}

/// Barra do replay (barraDoReplay): frações 0…1 da linha do tempo e a linha de informação em pedaços.
struct BarraReplay: Decodable, Equatable {
    struct Faixa: Decodable, Equatable { let a: Double; let b: Double }
    let some: Bool
    let tocando: Bool
    let velocidade: String
    /// 'trecho' | 'volta' | 'ab' | nil
    let loop: String?
    let abMarcado: Bool
    let cursor: Double
    let loopFaixa: Faixa?
    let marcaA: Double?
    let info: [[PedacoReplay]]
}

/// Marca de uma volta na linha do tempo (marcasDoReplay).
struct MarcaVoltaReplay: Decodable, Hashable {
    let n: Int
    let x: Double
    let descarte: Bool
}

/// O replay tocando (P1TV.replayAtual): o selo do canto e o rótulo da comparação.
struct ReplayAtual: Decodable, Equatable {
    let rotuloCurto: String
    let rotuloComp: String?
    let geracao: Int
}

/// Botão «Replay» da janela (P1TV.escolhaReplay).
struct ResultadoReplay: Decodable {
    let ok: Bool
    let motivo: String?
    let aviso: String?
}

/// Um quadro do replay (P1TV.replayTique): a barra e, sobre UM snapshot, os MESMOS pacotes das portas do ao vivo — por isso
/// todas as telas (visão geral, frenagem, motor, suspensão) servem sem mudança.
struct TiqueReplay: Decodable {
    let barra: BarraReplay
    let fim: Bool
    let tCerebro: Double?
    let quadro: Quadro?
    let posicao: Blocos.Posicao?
    let blocos: Blocos?
    let mapa: MapaExtra?
    let freadas: Freadas?
    /// FRENAGEM POR TRECHO (09/11): pedida como 'frenagem=<versão que a tela tem>'
    let frenagem: RespostaFrenagem?
    /// PONTO IDEAL (09/11): pedido como 'ponto=<versão que a tela tem>'
    let ponto: RespostaPonto?
    let motor: Motor?
    /// 26/11: aba Câmbio no replay (o canal do motor não toca no replay: o pacote diz que não há amostra)
    let cambio: Cambio?
    let suspensao: Suspensao?
    /// EQUIPAMENTOS (21/11): o status da gravação que está tocando (o canal do motor e o vídeo não tocam no replay)
    let equipamentos: Equipamentos?

    enum Chave: String, CodingKey { case barra, fim, tCerebro, quadro, posicao, blocos, mapa, freadas, frenagem, ponto, motor, cambio, suspensao, equipamentos }
    /// Cada pacote se lê sozinho (`try?`), como Blocos: um formato inesperado num deles não apaga a barra nem os outros.
    init(from decoder: Decoder) throws {
        let c = try decoder.container(keyedBy: Chave.self)
        barra = try c.decode(BarraReplay.self, forKey: .barra)
        fim = (try? c.decode(Bool.self, forKey: .fim)) ?? false
        tCerebro = try? c.decodeIfPresent(Double.self, forKey: .tCerebro)
        quadro = try? c.decodeIfPresent(Quadro.self, forKey: .quadro)
        posicao = try? c.decodeIfPresent(Blocos.Posicao.self, forKey: .posicao)
        blocos = try? c.decodeIfPresent(Blocos.self, forKey: .blocos)
        mapa = try? c.decodeIfPresent(MapaExtra.self, forKey: .mapa)
        freadas = try? c.decodeIfPresent(Freadas.self, forKey: .freadas)
        frenagem = try? c.decodeIfPresent(RespostaFrenagem.self, forKey: .frenagem)
        ponto = try? c.decodeIfPresent(RespostaPonto.self, forKey: .ponto)
        motor = try? c.decodeIfPresent(Motor.self, forKey: .motor)
        cambio = try? c.decodeIfPresent(Cambio.self, forKey: .cambio)
        suspensao = try? c.decodeIfPresent(Suspensao.self, forKey: .suspensao)
        equipamentos = try? c.decodeIfPresent(Equipamentos.self, forKey: .equipamentos)
    }
}

/// A janela «REPLAY · ESCOLHER» pronta (vista() de tools/replay-do-app.js): textos já formatados; o Swift só pinta.
struct VistaEscolha: Decodable, Equatable {
    struct Marca: Decodable, Hashable { let t: String; let cor: String? }

    struct Data: Decodable, Equatable {
        struct Mes: Decodable, Equatable { let rotulo: String; let anterior: String?; let proximo: String? }
        struct Dia: Decodable, Hashable { let n: Int; let dia: String; let qtd: Int?; let marcado: Bool }
        struct Sessao: Decodable, Hashable { let id: String; let hora: String; let sub: String?; let marcado: Bool }
        let titulo: String
        let aviso: String?
        let mes: Mes?
        let semana: [String]
        let semanas: [[Dia?]]
        let sessoesDe: String?
        let avisoSessoes: String?
        let sessoes: [Sessao]
    }

    struct Tocar: Decodable, Equatable {
        struct Volta: Decodable, Hashable { let n: Int; let tempo: String; let marca: Marca?; let marcado: Bool }
        struct Stint: Decodable, Hashable { let k: Int; let titulo: String; let sub: String; let marcado: Bool; let voltas: [Volta] }
        struct Trecho: Decodable, Hashable { let i: Int; let nome: String; let tempo: String; let marcado: Bool }
        struct Trechos: Decodable, Equatable { let voltaN: Int?; let aviso: String?; let itens: [Trecho] }
        let titulo: String
        let aviso: String?
        let dica: String?
        let stints: [Stint]
        let semVoltas: Bool
        let trechos: Trechos?
    }

    struct Comp: Decodable, Equatable {
        struct Dia: Decodable, Hashable { let dia: String; let rotulo: String; let marcado: Bool }
        struct Sessao: Decodable, Hashable { let id: String; let hora: String; let marcado: Bool }
        struct Volta: Decodable, Hashable {
            let n: Int; let tempo: String; let marca: Marca?; let marcado: Bool; let ok: Bool; let motivo: String?
        }
        let titulo: String
        /// 'volta' | 'trecho' | nil (nada escolhido para tocar)
        let tipo: String?
        let regra: [PedacoReplay]?
        let semComp: Bool
        let dias: [Dia]
        let sessoes: [Sessao]
        let aviso: String?
        let voltas: [Volta]
    }

    struct Pe: Decodable, Equatable {
        /// nil = nada escolhido ainda (rotuloDoPrincipal(null) da web)
        let tocar: String?
        let comparar: String?
        let motivo: String?
        let podeReplay: Bool
        let aoVivo: Bool
    }

    let versao: Int
    let titulo: String
    let status: String
    let erro: Bool
    let data: Data
    let tocar: Tocar
    let comp: Comp
    let pe: Pe
}

// MARK: - o motor do arquivo

/// 2º JavaScriptCore (máquina virtual própria) numa fila serial de fundo. Todo `invokeMethod` e toda decodificação rodam na
/// fila; o resultado volta à thread principal pelo `pronto`. JSContext não é seguro entre threads: só a fila toca nele.
final class MotorArquivo: @unchecked Sendable {
    /// 22/11 item E (painel p1fast-desempenho-appletv-1241): a fila roda em prioridade BAIXA (.utility) — abrir o motor e
    /// pré-carregar/indexar as sessões do dia (~1 s de processador por segundo nos primeiros ~35 s, medido na Apple TV) vão
    /// para os núcleos de economia e não disputam com a tela. Quem espera resposta (replay, janela, escolha) entra com
    /// `.userInitiated` (`naFrente`): o sistema sobe a fila inteira enquanto houver pedido assim na espera.
    private let fila = DispatchQueue(label: "com.flaviomarques.p1fast-tv.arquivo", qos: .utility)
    private func naFrente(_ bloco: @escaping @Sendable () -> Void) { fila.async(qos: .userInitiated, flags: .enforceQoS, execute: bloco) }
    private var ctx: JSContext?
    private var p1tv: JSValue?
    private let decoder = JSONDecoder()
    /// Falha ao abrir o motor (sem pacote, sem porta) ou a última exceção do JS — só lidas na fila.
    private var falhaAoAbrir: String?
    private var ultimoErroJS: String?
    /// Avisa a tela quando o motor entra (texto) e sai (nil) de um trabalho que pode ser longo — indexar a sessão baixada
    /// (até ~8 s na Apple TV) e montar o replay (~4 s). Medido 09/11 (obra «navegação lenta»): sem esse aviso a janela
    /// ficava parada e cada aperto entrava na fila atrás. Chamado na thread principal, na ordem da fila.
    private let aoOcupar: (@MainActor (String?) -> Void)?

    init(aoOcupar: (@MainActor (String?) -> Void)? = nil) {
        self.aoOcupar = aoOcupar
        fila.async { [self] in abrirMotor() }
    }

    /// Na fila: entra (texto) ou sai (nil) do trabalho longo. A thread principal recebe na mesma ordem dos `pronto`.
    private func ocupar(_ motivo: String?) {
        guard let f = aoOcupar else { return }
        voltar { f(motivo) }
    }

    private func abrirMotor() {
        guard let url = Bundle.main.url(forResource: "cerebro-tv", withExtension: "js"),
              let codigo = try? String(contentsOf: url, encoding: .utf8) else {
            falhaAoAbrir = "cerebro-tv.js não está dentro do app"; return
        }
        // máquina virtual PRÓPRIA: a indexação longa daqui não segura o lock do motor da tela
        guard let vm = JSVirtualMachine(), let ctx = JSContext(virtualMachine: vm) else {
            falhaAoAbrir = "não abriu o 2º JavaScriptCore"; return
        }
        ctx.name = "P1 Fast TV — arquivo do replay"
        ctx.exceptionHandler = { [weak self] _, excecao in self?.ultimoErroJS = excecao?.toString() }
        ctx.evaluateScript(codigo, withSourceURL: url)
        guard let porta = ctx.objectForKeyedSubscript("P1TV"), porta.isObject,
              porta.objectForKeyedSubscript("escolhaAbrir")?.isUndefined == false else {
            falhaAoAbrir = "o pacote não expôs as portas do replay" + (ultimoErroJS.map { " (\($0))" } ?? ""); return
        }
        // o GET do arquivo: o JavaScriptCore não tem fetch — o JS chama este bloco (na fila, dentro de uma chamada nossa)
        // e a resposta volta por P1TV.respostaPlano, também na fila (o mesmo padrão de Cerebro.lerPlano)
        let pedir: @convention(block) (Double, String, String) -> Void = { [weak self] id, endereco, cabecalhosJson in
            self?.pedirGet(id: id, endereco: endereco, cabecalhosJson: cabecalhosJson)
        }
        porta.invokeMethod("arquivoLigar", withArguments: [JSValue(object: pedir, in: ctx) as Any])
        self.ctx = ctx
        self.p1tv = porta
        // 09/11 (obra «replay foco»): as sessões do dia mais recente já baixam e indexam aqui, antes de alguém abrir a
        // janela — clicar nelas mostra os stints na hora. Pacote antigo sem a porta: segue como antes (baixa no clique).
        if porta.objectForKeyedSubscript("arquivoPreCarregar")?.isUndefined == false {
            porta.invokeMethod("arquivoPreCarregar", withArguments: [])
        }
    }

    private func pedirGet(id: Double, endereco: String, cabecalhosJson: String) {
        guard let url = URL(string: endereco) else {
            fila.async { [weak self] in self?.responder(id: id, status: 0, corpo: "") }
            return
        }
        var req = URLRequest(url: url, timeoutInterval: 30)
        if let d = cabecalhosJson.data(using: .utf8),
           let cab = try? JSONSerialization.jsonObject(with: d) as? [String: String] {
            for (k, v) in cab { req.setValue(v, forHTTPHeaderField: k) }
        }
        URLSession.shared.dataTask(with: req) { [weak self] dados, resposta, _ in
            let status = (resposta as? HTTPURLResponse)?.statusCode ?? 0
            let corpo = dados.flatMap { String(data: $0, encoding: .utf8) } ?? ""
            self?.fila.async { self?.responder(id: id, status: status, corpo: corpo) }
        }.resume()
    }

    /// Na fila. O JavaScriptCore roda as promessas pendentes no fim desta chamada (a lista, o download e o índice andam aqui).
    private func responder(id: Double, status: Int, corpo: String) {
        ocupar("preparando a sessão… aguarde")
        p1tv?.invokeMethod("respostaPlano", withArguments: [id, status, corpo])
        ocupar(nil)
    }

    // MARK: portas (todas assíncronas; `pronto` roda na thread principal)

    /// Erro do motor para o rodapé: falha ao abrir ou a última exceção do JS (lida e apagada).
    func erro(_ pronto: @escaping @MainActor (String?) -> Void) {
        // prioridade baixa de propósito (22/11 item E): consultado a cada 2 s, em qualquer tela — se entrasse na frente, a
        // fila ficaria em prioridade alta o tempo todo e o pré-carregamento voltaria a disputar com a tela
        fila.async { [self] in
            let e = falhaAoAbrir ?? ultimoErroJS
            ultimoErroJS = nil
            voltar { pronto(e) }
        }
    }

    func abrir(_ pronto: @escaping @MainActor (VistaEscolha?) -> Void) { vista("escolhaAbrir", [], pronto) }

    func vistaAgora(_ pronto: @escaping @MainActor (VistaEscolha?) -> Void) { vista("escolhaVista", [], pronto) }

    /// Um clique da janela: a = mes|dia|sessao|stint|volta|trecho|sem-comp|comp-dia|comp-sessao|comp-volta.
    func acao(_ a: String, v: String? = nil, n: Int? = nil, i: Int? = nil, _ pronto: @escaping @MainActor (VistaEscolha?) -> Void) {
        let args: [Any] = [a, v ?? NSNull(), n.map { Double($0) } ?? NSNull(), i.map { Double($0) } ?? NSNull()]
        vista("escolhaAcao", args, pronto)
    }

    func fechar() { naFrente { [self] in _ = p1tv?.invokeMethod("escolhaFechar", withArguments: []) } }

    /// Botão «Replay»: monta o replay e, se deu certo, devolve junto o que toca (selo, comparação) e as marcas das voltas.
    func iniciar(planoJson: String, historicoJson: String,
                 _ pronto: @escaping @MainActor (ResultadoReplay?, ReplayAtual?, [MarcaVoltaReplay]) -> Void) {
        naFrente { [self] in
            guard let p = p1tv else { voltar { pronto(nil, nil, []) }; return }
            ocupar("montando o replay… aguarde")
            p.invokeMethod("usarPlano", withArguments: [planoJson, historicoJson])
            let r = decodificar(ResultadoReplay.self, p.invokeMethod("escolhaReplay", withArguments: []))
            var atual: ReplayAtual?, marcas: [MarcaVoltaReplay] = []
            if r?.ok == true {
                atual = decodificar(ReplayAtual.self, p.invokeMethod("replayAtual", withArguments: []))
                marcas = decodificar([MarcaVoltaReplay].self, p.invokeMethod("replayMarcas", withArguments: [])) ?? []
            }
            ocupar(nil)
            voltar { pronto(r, atual, marcas) }
        }
    }

    /// Um quadro do replay: avança dtMs e devolve só o que `quais` pedir (quadro,posicao,blocos,mapa,freadas,frenagem=<v>,motor,suspensao).
    func tique(dtMs: Double, quais: String, _ pronto: @escaping @MainActor (TiqueReplay?) -> Void) {
        naFrente { [self] in
            let t = decodificar(TiqueReplay.self, p1tv?.invokeMethod("replayTique", withArguments: [dtMs, quais]))
            voltar { pronto(t) }
        }
    }

    /// Botão da barra ou do controle (anterior, menos, tocar, mais, proxima, velocidade, vel-menos, vel-mais, loop-trecho,
    /// loop-volta, ab, alternar, mexeu).
    func comando(_ a: String) { naFrente { [self] in _ = p1tv?.invokeMethod("replayComando", withArguments: [a]) } }

    /// Plano do stint e histórico de velocidades do motor da tela (o replay usa os mesmos, como a TV do navegador).
    func usarPlano(planoJson: String, historicoJson: String) {
        naFrente { [self] in _ = p1tv?.invokeMethod("usarPlano", withArguments: [planoJson, historicoJson]) }
    }

    func sair() { naFrente { [self] in _ = p1tv?.invokeMethod("replaySair", withArguments: []) } }

    /// FRENAGEM, botão «todas as voltas»: começa a carga das outras sessões (uma vez; cada sessão = 1 download + processar,
    /// ~4–8 s de CPU na Apple TV, nesta mesma fila — entre uma sessão e outra a fila atende o resto).
    /// PONTO IDEAL sem conta ao vivo (10/11): começa (ou refaz, passados 10 min) a procura da sessão gravada mais recente.
    func pontoRecentePedir() { naFrente { [self] in _ = p1tv?.invokeMethod("pontoRecentePedir", withArguments: []) } }

    /// O ponto ideal da sessão gravada mais recente (pacote só quando a versão é outra que `versao`).
    func pontoRecente(versao: Int?, _ pronto: @escaping @MainActor (RespostaPontoRecente?) -> Void) {
        naFrente { [self] in
            let r = decodificar(RespostaPontoRecente.self, p1tv?.invokeMethod("pontoRecente", withArguments: [Double(versao ?? -1)]))
            voltar { pronto(r) }
        }
    }

    /// A Curva inteira do replay com a volta analisada dentro da freada (12/11, stint longo) — na fila do motor de fundo.
    func curvaComVolta(_ volta: Int, _ pronto: @escaping @MainActor (RespostaCurvaVolta?) -> Void) {
        naFrente { [self] in
            let r = decodificar(RespostaCurvaVolta.self, p1tv?.invokeMethod("curvaComVolta", withArguments: [volta]))
            voltar { pronto(r) }
        }
    }
    /// BUSCA POR DATA e TODAS do Ponto ideal (11/11 ~23h): '' = só ler a lista de datas; 'dia:AAAA-MM-DD' ou 'todas' = baixar e
    /// processar as sessões da escolha (uma por vez, nesta fila; a escolha feita fica guardada no motor).
    func pontoEscolhaPedir(_ escolha: String) { naFrente { [self] in _ = p1tv?.invokeMethod("pontoEscolhaPedir", withArguments: [escolha]) } }

    /// A escolha agora (pacote só quando a versão é outra que `versao`).
    func pontoEscolha(versao: Int?, _ pronto: @escaping @MainActor (RespostaPontoEscolha?) -> Void) {
        naFrente { [self] in
            let r = decodificar(RespostaPontoEscolha.self, p1tv?.invokeMethod("pontoEscolha", withArguments: [Double(versao ?? -1)]))
            voltar { pronto(r) }
        }
    }

    func frenagemOutrasPedir() { naFrente { [self] in _ = p1tv?.invokeMethod("frenagemOutrasPedir", withArguments: []) } }

    /// O mapa de calor (texto + pontos só quando a versão é outra que `versao`; nil = ainda não pedido).
    func frenagemOutras(versao: Int?, _ pronto: @escaping @MainActor (OutrasFrenagem?) -> Void) {
        naFrente { [self] in
            let r = decodificar(OutrasFrenagem.self, p1tv?.invokeMethod("frenagemOutras", withArguments: [Double(versao ?? -1)]))
            voltar { pronto(r) }
        }
    }

    // MARK: miúdos

    private func vista(_ porta: String, _ args: [Any], _ pronto: @escaping @MainActor (VistaEscolha?) -> Void) {
        naFrente { [self] in
            let v = decodificar(VistaEscolha.self, p1tv?.invokeMethod(porta, withArguments: args))
            voltar { pronto(v) }
        }
    }

    private func voltar(_ f: @escaping @MainActor () -> Void) {
        DispatchQueue.main.async { MainActor.assumeIsolated { f() } }
    }

    private func decodificar<T: Decodable>(_ tipo: T.Type, _ v: JSValue?) -> T? {
        guard let v, v.isString, let s = v.toString(), let d = s.data(using: .utf8) else { return nil }
        do { return try decoder.decode(tipo, from: d) } catch {
            if s != "null" { ultimoErroJS = "replay: formato inesperado em \(T.self): \(error)" }
            return nil
        }
    }
}
