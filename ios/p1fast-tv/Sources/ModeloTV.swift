// ModeloTV.swift — liga o canal ao vivo (CanalAoVivo) ao cérebro (Cerebro) e publica o quadro para a tela,
// 10 vezes por segundo. Sem UIKit de propósito: a bancada do Mac (harness-tv) compila ESTE arquivo, igual ao app.

import Foundation
import Combine

@MainActor
final class ModeloTV: ObservableObject {
    @Published private(set) var quadro: Quadro?
    @Published private(set) var pista: Pista?
    /// Visão FRENAGEM: pedida ao cérebro só quando o número de voltas fechadas muda.
    @Published private(set) var freadas: Freadas?
    /// FRENAGEM POR TRECHO (09/11, aba refeita do zero): pedida 2× por segundo só com a visão aberta; o pacote (grande) só
    /// vem do cérebro quando a versão muda — `versaoFrenagem` é a que a tela já tem (nil = nenhuma).
    @Published private(set) var frenagem: Frenagem?
    /// FRENAGEM, botão «todas as voltas» (09/11): ligado = a tela pinta o mapa de calor das outras sessões do arquivo, que o
    /// motor de fundo baixa e processa uma por vez (frenagem-outras-sessoes.js). `outras` = última leitura com texto e pontos.
    @Published private(set) var outrasLigado = false
    @Published private(set) var outras: OutrasFrenagem?
    private var outrasNaFila = false
    private var versaoFrenagem: Int?
    /// PONTO IDEAL (09/11): pedido só com a visão aberta; o pacote só vem quando a versão muda (mesma regra da Frenagem).
    @Published private(set) var ponto: PontoIdeal?
    /// 11/11: a Curva inteira da tela única do Ponto ideal (vem do cérebro junto com o pacote do ponto)
    @Published private(set) var curva: CurvaInteira?
    private var versaoPonto: Int?
    /// PONTO IDEAL FORA DE DIA DE PISTA (10/11, Flávio: «clicou lá em ponto ideal, se não está em dia de corrida, você pega
    /// as 5 melhores passagens e as 5 últimas passagens, se não tiver tudo isso, é o que tiver»): sem conta ao vivo, a aba
    /// mostra o último DIA gravado que dá conta, sessões juntas (cerebro/ponto-recente.js, no motor de fundo). `pontoOrigem` =
    /// o selo da tela, pronto da peça («DIA 31/10 · 2 sessões» ou «SESSÃO 31/10 · 13h35»); nil = ao vivo (ou replay). `pontoAviso` = o que a tela vazia diz enquanto procura.
    @Published private(set) var pontoOrigem: String?
    @Published private(set) var pontoAviso: String?
    /// o Ponto ideal e a Curva inteira DA SESSÃO (ao vivo, ou a do replay): TROCA DE QUADROS (11/11 ~23h) — a aba Frenagem
    /// desenha o formato da freada (com o PLAY), a rolagem e as passagens com eles, mesmo quando a aba Ponto ideal mostra
    /// outra origem (último dia gravado, uma data, TODAS)
    @Published private(set) var pontoVivo: PontoIdeal?
    private var pontoRecente: PontoIdeal?
    @Published private(set) var curvaViva: CurvaInteira? {
        // pacote novo da sessão: a curva da volta analisada era da versão velha — sai e é pedida de novo (no próximo giro, com
        // `versaoPonto` já trocada)
        didSet { voltaMesmaNaVersao = nil; if curvaDaVolta != nil { curvaDaVolta = nil }; if voltaPedida != nil { DispatchQueue.main.async { [weak self] in self?.repedirCurvaDaVolta() } } }
    }
    /// STINT LONGO (12/11, painel p1fast-50-voltas-0219): a Curva inteira da sessão com a VOLTA ANALISADA da Frenagem dentro da
    /// freada (a freada traz só as 5 últimas passagens; volta mais antiga fazia a FEITA cair na última). nil = a volta já estava
    /// comparada (a tela usa `curvaViva`) ou ainda não chegou. `versao` = a versão do pacote em que ela foi feita.
    struct CurvaDaVolta { let volta: Int; let versao: Int; let curva: CurvaInteira }
    @Published private(set) var curvaDaVolta: CurvaDaVolta?
    /// a volta que a Frenagem pediu (nil = nenhuma) e se a resposta dela é «mesma» (nada a trocar) nesta versão
    private var voltaPedida: Int?
    private var voltaMesmaNaVersao: Int?
    /// a Frenagem que acompanha o Ponto ideal na tela (os 2 gráficos de ponto, 11/11 ~23h): a do dia/da escolha (enxuta);
    /// nil = a da sessão (`frenagem`)
    @Published private(set) var frenagemDoPonto: Frenagem?
    private var frenagemRecente: Frenagem?
    /// BUSCA POR DATA e TODAS (11/11 ~23h, cerebro/ponto-escolhido.js no motor de fundo): `escolhaPonto` = 'dia:AAAA-MM-DD' |
    /// 'todas' | nil (o padrão da tela: ao vivo, replay ou o último dia); `datasPonto` = os botões; `textoEscolha` = o que a
    /// tela escreve ao lado («lendo 2 de 3 sessões…», «DIA 31/10 · 2 sessões», «nenhuma volta medida…»)
    @Published private(set) var escolhaPonto: String?
    @Published private(set) var datasPonto: [RespostaPontoEscolha.DataGravada] = []
    @Published private(set) var textoEscolha: String?
    private var versaoEscolha: Int?
    private var escolhaNaFila = false
    private var curvaRecente: CurvaInteira?
    private var versaoRecente: Int?
    private var rotuloRecente: String?
    private var recenteNaFila = false
    /// qual pacote está em `ponto` («vivo:<versão>» / «recente:<versão>»): só troca a tela quando muda
    private var pontoNaTela = ""
    /// VISÕES (07/11): botões da coluna da direita (lista do cérebro) e a visão aberta agora.
    @Published private(set) var visoes: [Visao] = []
    @Published private(set) var visao: String = "geral"
    /// 26/11: a visão aberta mostra a coluna do piloto à esquerda? Pela marca comPiloto do registro VISOES do cérebro (Vision e
    /// Câmbio) — a mesma que liga a classe tv-com-piloto na TV do navegador; nenhuma lista de visões escrita aqui.
    var comColuna: Bool { visoes.first(where: { $0.id == visao })?.comPiloto == true }
    /// Visões MOTOR e SUSPENSÃO: pedidas ao cérebro 2× por segundo, só enquanto a visão está aberta.
    @Published private(set) var motor: Motor?
    /// Visão CÂMBIO (26/11): pedida ao cérebro como a Vision, só enquanto a visão está aberta.
    @Published private(set) var cambio: Cambio?
    @Published private(set) var suspensao: Suspensao?
    /// Visão EQUIPAMENTOS (21/11): o status dos 15 equipamentos, 5 vezes por segundo enquanto a visão está aberta (o desenho 3D
    /// gira as rodas e anda o ponto da força G só quando o ponto do GPS anda — tPonto —, então precisa de compasso curto).
    @Published private(set) var equipamentos: Equipamentos?
    /// VISÃO GERAL (07/11, «igual à TV do navegador»): o pacote dos blocos e o que o mapa desenha por cima do rastro,
    /// 4 vezes por segundo (o compasso do quadro da TV do navegador, 250 ms); a posição na pista a cada tique (10 Hz).
    @Published private(set) var blocos: Blocos?
    @Published private(set) var mapaExtra: MapaExtra?
    @Published private(set) var posicao: Blocos.Posicao?
    @Published private(set) var falha: String?
    @Published private(set) var canalNome: String = ""
    @Published private(set) var mensagens = 0
    /// VÍDEO (08/11): o selo do bloco do vídeo, pedido ao cérebro a cada tique. nil = o app não tem receptor ligado.
    @Published private(set) var video: EstadoVideo?
    /// Quem mede o vídeo (VideoAoVivo, só no app — a bancada do Mac não tem LiveKit): a fase da sala e o relógio do último
    /// quadro que chegou. Daqui o cérebro tira o texto do selo; nenhuma conta do vídeo nasce no Swift.
    var leitorVideo: (() -> (fase: String, ultimoQuadroEm: Double?))?

    /// REPLAY POR DATA (09/11, «migrar para o apple tv o gerenciador de replay»): a janela «REPLAY · ESCOLHER» e o replay
    /// tocando. Quem lista, baixa, indexa e toca é o MOTOR DO ARQUIVO (ArquivoReplay.swift, 2º JavaScriptCore em fila de
    /// fundo). Com replay ligado o canal SEGUE alimentando o motor da tela, mas quadro/posição/blocos/mapa/frenagem/motor/
    /// suspensão passam a vir do replayTique — nos MESMOS formatos, por isso todas as telas servem sem mudança.
    @Published private(set) var janelaAberta = false
    @Published private(set) var escolha: VistaEscolha?
    /// Motivo de o «Replay» não ter montado, ou o aviso que veio junto com ele (ex.: comparação indisponível).
    @Published private(set) var avisoReplay: String?
    /// Erro do motor do arquivo — fica na janela e na barra; NÃO vai em `falha` (que troca o app pela tela de erro).
    @Published private(set) var erroReplay: String?
    @Published private(set) var replay: EstadoReplay?
    /// «preparando a sessão… aguarde» / «montando o replay… aguarde»: o motor do arquivo está num trabalho longo (medido
    /// 09/11 na Apple TV: indexar até 8 s, montar o replay 3,8 s). Só aparece se passar de 0,3 s (o trabalho curto não
    /// pisca); com ele na tela os botões da janela NÃO entram na fila — o que se vê é o que acontece.
    @Published private(set) var ocupadoReplay: String?
    private var ocupadoVez = 0

    struct EstadoReplay: Equatable {
        var atual: ReplayAtual
        var marcas: [MarcaVoltaReplay]
        var barra: BarraReplay?
        var fim: Bool
    }

    private var arquivo: MotorArquivo?
    /// Um tique do replay por vez na fila: se o anterior ainda não voltou, o tempo acumula (o JS corta o salto em 250 ms).
    private var tiqueNaFila = false
    private var dtGuardado: Double = 0
    private var ultimoTiqueMs: Double = 0
    private var tiquesReplay = 0
    private var nVoltasDasFreadas: Int?
    private var vistaNaFila = false
    private var pedirVisaoJa = false
    private var iniciando = false
    /// Muda a cada replay montado e a cada volta ao vivo: resposta de tique de um replay anterior é jogada fora.
    private var geracaoReplay = 0

    private var cerebro: Cerebro?
    private var canal: CanalAoVivo?
    private var relogio: Timer?
    private var tiques = 0
    private var ultimoPlanoMs: Double = 0

    /// Carro do plano do stint: o mesmo padrão da TV do navegador (CARRO_ID do mockup = Bubi); `-carro <id>` na abertura
    /// faz o papel do ?carro= da página.
    static let carroPadrao = "641a81e7-3192-4e68-8183-b8401f105574"
    private var carroId = ModeloTV.carroPadrao

    static var agoraMs: Double { Date().timeIntervalSince1970 * 1000 }

    /// `canal` nil = o do Info.plist do app (P1TV_CANAL); a bancada do Mac passa o nome direto.
    func ligar(canal nomeCanal: String? = nil) {
        guard cerebro == nil, falha == nil else { return }
        do {
            let c = try Cerebro()
            cerebro = c
            // placas da visão Equipamentos (22/11): o diretor do 3D pede o lugar de cada placa à MESMA conta da web, por este cérebro
            DiretorEquipamentos.arrumador = { [weak c] entrada in c?.arrumarPlacas(entrada) }   // estático: não monta o 3D na abertura
            // o motor do arquivo abre em fundo (lê o pacote numa máquina virtual própria): a janela do replay já o acha pronto
            arquivo = MotorArquivo(aoOcupar: { [weak self] motivo in self?.motorOcupado(motivo) })
            pista = c.pista()
            // a visão «Pista 3D» (só do app, 07/11) saiu em 08/11 (painel p1fast-pista-acabamento-0145): as visões são as do cérebro
            visoes = c.visoes()
            // `-visao <id>` na abertura (ex.: simctl launch … -visao motor) abre direto naquela visão — o mesmo papel do
            // ?visao= da TV do navegador; serve à prova no simulador. Sem o argumento, abre na visão geral.
            let args = ProcessInfo.processInfo.arguments
            if let i = args.firstIndex(of: "-visao"), i + 1 < args.count { escolher(args[i + 1]) }
            if let i = args.firstIndex(of: "-carro"), i + 1 < args.count { carroId = args[i + 1] }
            // `-replay-prova <dia> <hora> [<hora da comparação>]` (09/11): ver roteiroDeProva(); só existe para a prova no simulador.
            if let i = args.firstIndex(of: "-replay-prova"), i + 2 < args.count {
                roteiroDeProva(dia: args[i + 1], hora: args[i + 2],
                               horaComp: i + 3 < args.count && !args[i + 3].hasPrefix("-") ? args[i + 3] : nil)
            }
            guard let nuvem = c.nuvem() else { falha = "o pacote não trouxe o endereço da nuvem"; return }
            // `-canal <nome>` na abertura (08/11, ensaio com dados de pista): só nessa abertura ouve outro canal (ex.: o de teste do
            // emissor da gravação). Aberto pelo ícone da TV, sem argumento, volta sozinho ao canal do carro (P1TV_CANAL do Info.plist).
            let canalDaAbertura = args.firstIndex(of: "-canal").flatMap { $0 + 1 < args.count ? args[$0 + 1] : nil }
            let nome = nomeCanal ?? canalDaAbertura ?? (Bundle.main.object(forInfoDictionaryKey: "P1TV_CANAL") as? String) ?? ""
            guard CanalAoVivo.canalValido(nome) else { falha = "canal inválido no app: «\(nome)»"; return }
            canalNome = nome
            let k = CanalAoVivo(nuvem: nuvem, topico: nome)
            k.aoMudarConexao = { [weak c] estado in c?.conexao(estado) }
            k.aoChegarGps = { [weak self, weak c] texto in
                c?.gps(texto, agoraMs: ModeloTV.agoraMs)
                self?.mensagens += 1
            }
            k.aoChegarAmostra = { [weak self, weak c] texto in
                c?.amostra(texto, agoraMs: ModeloTV.agoraMs)
                self?.mensagens += 1
            }
            canal = k
            c.conexao("connecting")
            k.ligar()
            relogio = Timer.scheduledTimer(withTimeInterval: 0.1, repeats: true) { [weak self] _ in
                MainActor.assumeIsolated { self?.atualizar() }
            }
            atualizar()
        } catch {
            falha = String(describing: error)
        }
    }

    /// Próxima espera da religação do vídeo (a do cérebro). Sem cérebro, o teto (60 s) — nunca religa em laço.
    func esperaVideo(_ ms: Double) -> Double { cerebro?.esperaVideo(ms) ?? 60_000 }

    /// Botão da coluna da direita: troca a visão (id desconhecido = visão geral, como visaoDe() da TV do navegador).
    func escolher(_ id: String) {
        let novo = visoes.contains { $0.id == id } ? id : "geral"
        guard novo != visao else { return }
        visao = novo
        lerVisao()
    }

    private func atualizar() {
        guard let c = cerebro else { return }
        let agora = ModeloTV.agoraMs
        if replay != nil {
            tiqueDoReplay()
        } else {
            let q = c.quadro(agoraMs: agora)
            if q != quadro { quadro = q }   // 22/11 item D: só avisa as telas quando o valor mudou
            if let q, freadas == nil || q.nVoltas != freadas?.voltas.count {
                freadas = c.freadas(agoraMs: agora)
            }
            // 22/11 (Vision com o piloto à esquerda): a Vision mostra a mesma coluna da Visão geral (vídeo, carrinho, pista)
            // 26/11 (Câmbio): toda visão marcada comPiloto no registro do cérebro (Vision e Câmbio) — comColuna
            if visao == "geral" || comColuna {
                let p = c.posicao(agoraMs: agora)
                if p != posicao { posicao = p }
                if tiques % 5 == 0 || tiques % 5 == 2 { lerGeral(c) }
            }
        }
        // plano do stint a cada 60 s, como o setInterval(lerPlano, 60000) da TV do navegador; o replay usa o mesmo
        if agora - ultimoPlanoMs >= 60_000 {
            ultimoPlanoMs = agora
            c.lerPlano(carroId: carroId)
            if replay != nil { arquivo?.usarPlano(planoJson: c.planoLido(), historicoJson: c.historicoLido()) }
        }
        if replay != nil {
            // texto do selo do vídeo no replay = o da TV do navegador (replay-tv.js: «replay sem vídeo»)
            let v = EstadoVideo(codigo: "replay", texto: "replay sem vídeo")
            if v != video { video = v }
        } else if let leitor = leitorVideo {
            let (fase, ultimo) = leitor()
            let v = c.video(fase: fase, ultimoQuadroEm: ultimo, agoraMs: agora)
            if v != video { video = v }
        }
        tiques += 1
        if tiques % 5 == 0 { lerVisao() }
        else if visao == "equipamentos" && replay == nil && tiques % 2 == 0 { lerEquipamentos(c) }
        if visao == "frenagem" && outrasLigado && tiques % 10 == 0 { lerOutras() }
        if visao == "ponto" && tiques % 5 == 0 { lerEscolhaPonto() }
        if janelaAberta && tiques % 3 == 0 { lerEscolha() }
        if tiques % 20 == 0, let arquivo {
            arquivo.erro { [weak self] e in if let e { self?.erroReplay = e } }
        }
        if let e = c.ultimoErroJS, falha == nil { falha = "cérebro: " + e }
    }

    /// Só a visão aberta é pedida ao cérebro (a visão geral e a frenagem já vêm acima). No replay, quem traz a visão é o
    /// próximo tique.
    private func lerVisao() {
        if replay != nil { pedirVisaoJa = true; return }
        guard let c = cerebro else { return }
        switch visao {
        case "motor": let m = c.motor(agoraMs: ModeloTV.agoraMs); if m != motor { motor = m }
        case "cambio": let x = c.cambio(agoraMs: ModeloTV.agoraMs); if x != cambio { cambio = x }
        case "suspensao": let s = c.suspensao(agoraMs: ModeloTV.agoraMs); if s != suspensao { suspensao = s }
        case "equipamentos": lerEquipamentos(c)
        // TROCA DE QUADROS (11/11 ~23h): a Frenagem desenha também o formato da freada, a rolagem e as passagens (o pacote do
        // Ponto ideal da sessão); o Ponto ideal desenha também os 2 gráficos de ponto (o pacote da Frenagem da sessão)
        case "frenagem":
            guardarFrenagem(c.frenagem(agoraMs: ModeloTV.agoraMs, versao: versaoFrenagem))
            lerPontoVivo(c)
        case "ponto":
            guardarFrenagem(c.frenagem(agoraMs: ModeloTV.agoraMs, versao: versaoFrenagem))
            lerPontoVivoOuRecente(c)
        case "geral": lerGeral(c)
        default: break
        }
    }

    /// EQUIPAMENTOS ao vivo: o pacote do cérebro com o selo do vídeo desta Apple TV; só troca a tela quando mudou.
    private func lerEquipamentos(_ c: Cerebro) {
        let e = c.equipamentos(agoraMs: ModeloTV.agoraMs, video: video)
        if e != equipamentos { equipamentos = e }
    }

    /// Resposta da frenagem (ao vivo e replay): pacote novo troca a tela; «veio e não deu para ler» NÃO guarda a versão
    /// (o próximo pedido traz o pacote de novo, e o erro de formato aparece no rodapé pelo decodificar).
    private func guardarFrenagem(_ r: RespostaFrenagem?) {
        guard let r else { return }
        if let p = r.pacote { frenagem = p; versaoFrenagem = r.versao }
        else if !r.veioPacote { versaoFrenagem = r.versao }
    }

    /// Ao vivo (fora do replay): com conta ao vivo (o carro fechou volta medida) mostra o ao vivo; sem ela, a sessão gravada
    /// mais recente (pedida ao motor de fundo). O ao vivo segue sendo lido: quando ganhar conta, a tela passa para ele.
    /// o Ponto ideal ao vivo da sessão (pacote só quando a versão muda)
    private func lerPontoVivo(_ c: Cerebro) {
        guard let r = c.ponto(agoraMs: ModeloTV.agoraMs, versao: versaoPonto) else { return }
        if let p = r.pacote { pontoVivo = p; curvaViva = r.curva; versaoPonto = r.versao }
        else if !r.veioPacote { versaoPonto = r.versao }
    }

    private func lerPontoVivoOuRecente(_ c: Cerebro) {
        lerPontoVivo(c)
        if escolhaPonto != nil { return }   // uma data ou TODAS na tela: quem desenha é lerEscolhaPonto
        if let v = pontoVivo, v.ok, !v.trechos.isEmpty {
            mostrarPonto(v, curvaViva, chave: "vivo:\(versaoPonto ?? -1)", origem: nil, aviso: nil)
            return
        }
        lerRecente()
        if let p = pontoRecente {
            mostrarPonto(p, curvaRecente, chave: "recente:\(versaoRecente ?? -1)", origem: rotuloRecente, aviso: nil, frenagem: frenagemRecente)   // o selo vem pronto da peça («DIA 31/10 · 2 sessões»)
        } else {
            mostrarPonto(pontoVivo, curvaViva, chave: "vivo:\(versaoPonto ?? -1)", origem: nil, aviso: pontoAviso)
        }
    }

    private func mostrarPonto(_ p: PontoIdeal?, _ c: CurvaInteira?, chave: String, origem: String?, aviso: String?, frenagem fr: Frenagem? = nil) {
        if chave != pontoNaTela { pontoNaTela = chave; ponto = p; curva = c; frenagemDoPonto = fr }
        if origem != pontoOrigem { pontoOrigem = origem }
        if aviso != pontoAviso { pontoAviso = aviso }
    }

    /// Botão de data / «Todas» / o padrão («Este replay», «Ao vivo», «Último dia gravado») da linha das datas do Ponto ideal.
    func escolherPonto(_ q: String?) {
        let nova = q == "todas" || (q?.hasPrefix("dia:") ?? false) ? q : nil
        guard nova != escolhaPonto else { return }
        escolhaPonto = nova
        versaoEscolha = nil
        textoEscolha = nil
        pontoNaTela = ""
        arquivo?.pontoEscolhaPedir(nova ?? "")
        if nova == nil {
            // volta ao padrão: o replay manda o pacote de novo no próximo tique; ao vivo, o próximo lerVisao redesenha
            if replay != nil { versaoPonto = nil; pedirVisaoJa = true } else if let c = cerebro { lerPontoVivoOuRecente(c) }
        } else {
            mostrarPonto(nil, nil, chave: "escolha:\(nova!):lendo", origem: nil, aviso: "procurando as sessões…")
        }
        lerEscolhaPonto()
    }

    /// 1 vez a cada 0,5 s com o Ponto ideal aberto (ao vivo e no replay): as datas (1ª vez) e o pacote da escolha, quando há.
    private func lerEscolhaPonto() {
        guard let arquivo, !escolhaNaFila else { return }
        escolhaNaFila = true
        if datasPonto.isEmpty { arquivo.pontoEscolhaPedir("") }
        arquivo.pontoEscolha(versao: versaoEscolha) { [weak self] r in
            guard let self else { return }
            self.escolhaNaFila = false
            guard let r else { return }
            if let d = r.datas, d != self.datasPonto { self.datasPonto = d }
            guard let q = self.escolhaPonto, r.escolha == q else { return }
            if self.textoEscolha != r.texto { self.textoEscolha = r.texto }
            if let p = r.pacote, p.ok, !p.trechos.isEmpty {
                self.versaoEscolha = r.versao
                self.mostrarPonto(p, r.curva, chave: "escolha:\(q):\(r.versao)", origem: r.rotulo, aviso: nil, frenagem: r.frenagem)
            } else if !r.veioPacote, self.pontoNaTela.hasPrefix("escolha:\(q):"), !self.pontoNaTela.hasSuffix(":lendo") {
                self.versaoEscolha = r.versao   // o pacote da tela já é este
            } else if r.fase != "pronto" {
                self.versaoEscolha = nil
                self.mostrarPonto(nil, nil, chave: "escolha:\(q):lendo", origem: nil, aviso: r.texto ?? "procurando as sessões…")
                if self.pontoAviso != (r.texto ?? "procurando as sessões…") { self.pontoAviso = r.texto ?? "procurando as sessões…" }
            }
        }
    }

    /// Pede ao motor de fundo o ponto da sessão gravada mais recente (a procura baixa e processa a sessão: ~8 s na Apple TV,
    /// na fila do motor do arquivo; a tela do vivo não espera).
    private func lerRecente() {
        guard let arquivo, !recenteNaFila else { return }
        recenteNaFila = true
        arquivo.pontoRecentePedir()
        arquivo.pontoRecente(versao: versaoRecente) { [weak self] r in
            guard let self else { return }
            self.recenteNaFila = false
            guard let r else { return }
            var chegou = false
            if let p = r.pacote, p.ok, !p.trechos.isEmpty {
                self.pontoRecente = p; self.curvaRecente = r.curva; self.frenagemRecente = r.frenagem
                self.versaoRecente = r.versao; self.rotuloRecente = r.rotulo; chegou = true
            } else if r.versao != self.versaoRecente {
                self.versaoRecente = r.versao
            }
            self.pontoAviso = self.pontoRecente != nil ? nil
                : r.fase == "procurando" || r.fase == "parado" ? "Sem carro na pista: abrindo o último dia gravado…"
                : r.motivo.map { "Sem carro na pista e \($0)." }
            // só redesenha na hora quando chegou pacote novo (senão o próximo lerVisao, 0,5 s, pega; nunca laço)
            if chegou, self.visao == "ponto", self.replay == nil, let c = self.cerebro { self.lerPontoVivoOuRecente(c) }
        }
    }

    /// A Frenagem pede a Curva inteira com a volta analisada dentro (12/11, stint longo): ao vivo no cérebro da tela, no replay no
    /// motor de fundo (o cérebro do replay). A volta que já está comparada responde «mesma» e a tela segue com `curvaViva`.
    func pedirCurvaDaVolta(_ v: Int?) {
        guard v != voltaPedida else { return }
        voltaPedida = v
        voltaMesmaNaVersao = nil
        if v == nil || (curvaDaVolta.map { $0.volta != v } ?? false) { curvaDaVolta = nil }
        repedirCurvaDaVolta()
    }
    private func repedirCurvaDaVolta() {
        guard let v = voltaPedida, let versao = versaoPonto, curvaViva != nil else { return }
        if let cv = curvaDaVolta, cv.volta == v, cv.versao == versao { return }
        if voltaMesmaNaVersao == versao { return }
        let guardar: (RespostaCurvaVolta?) -> Void = { [weak self] r in
            guard let self, let r, r.volta == self.voltaPedida, r.versao == self.versaoPonto else { return }
            if r.mesma || r.curva == nil { self.voltaMesmaNaVersao = r.versao; if self.curvaDaVolta != nil { self.curvaDaVolta = nil } }
            else if let c = r.curva { self.curvaDaVolta = CurvaDaVolta(volta: r.volta, versao: r.versao, curva: c) }
        }
        if replay != nil { arquivo?.curvaComVolta(v) { r in guardar(r) } }
        else if let c = cerebro { guardar(c.curvaComVolta(v)) }
    }

    /// Resposta do ponto ideal (replay) — a mesma regra de guardarFrenagem.
    private func guardarPonto(_ r: RespostaPonto?) {
        guard let r else { return }
        if let p = r.pacote {
            // o da SESSÃO do replay (a Frenagem desenha com ele); a aba Ponto ideal só o mostra sem data/TODAS escolhida
            pontoVivo = p; curvaViva = r.curva; versaoPonto = r.versao
            if escolhaPonto == nil {
                if pontoOrigem != nil { pontoOrigem = nil }
                ponto = p; curva = r.curva; frenagemDoPonto = nil; pontoNaTela = "replay:\(r.versao)"
            }
        }
        else if !r.veioPacote { versaoPonto = r.versao }
    }

    /// Botão «todas as voltas» ↔ «só esta sessão» da Frenagem (a carga começa no 1º aperto e fica guardada no motor).
    func alternarOutras() {
        outrasLigado.toggle()
        guard outrasLigado else { return }
        arquivo?.frenagemOutrasPedir()
        lerOutras()
    }

    /// 1 vez por segundo com a Frenagem aberta e o botão ligado: só traz pontos quando a versão do motor mudou.
    private func lerOutras() {
        guard let arquivo, outrasLigado, !outrasNaFila else { return }
        outrasNaFila = true
        arquivo.frenagemOutras(versao: outras?.versao) { [weak self] r in
            guard let self else { return }
            self.outrasNaFila = false
            if let r, r.texto != nil || r.porTrecho != nil { self.outras = r }
        }
    }

    private func lerGeral(_ c: Cerebro) {
        let b = c.blocos(agoraMs: ModeloTV.agoraMs), m = c.mapa(agoraMs: ModeloTV.agoraMs)
        if b != blocos { blocos = b }   // 22/11 item D: só avisa as telas quando o valor mudou
        if m != mapaExtra { mapaExtra = m }
    }

    // MARK: - replay por data

    /// Um quadro do replay (10 Hz pelo relógio). Pede só o que a tela aberta usa, no mesmo compasso do ao vivo.
    private func tiqueDoReplay() {
        guard let arquivo, replay != nil else { return }
        let agora = ModeloTV.agoraMs
        if ultimoTiqueMs > 0 { dtGuardado += agora - ultimoTiqueMs }
        ultimoTiqueMs = agora
        guard !tiqueNaFila else { return }
        let n = tiquesReplay
        tiquesReplay += 1
        var quais = ["quadro", "posicao"]
        if (visao == "geral" || comColuna) && (n % 5 == 0 || n % 5 == 2 || pedirVisaoJa) { quais += ["blocos", "mapa"] }
        let pediuFreadas = nVoltasDasFreadas == nil || quadro?.nVoltas != nVoltasDasFreadas
        if pediuFreadas { quais.append("freadas") }
        if (visao == "motor" || visao == "cambio" || visao == "suspensao") && (n % 5 == 0 || pedirVisaoJa) { quais.append(visao) }
        if visao == "equipamentos" && (n % 2 == 0 || pedirVisaoJa) { quais.append(visao) }
        // -1 = nenhuma versão (as do cérebro começam em 1): o pacote vem inteiro
        // TROCA DE QUADROS (11/11 ~23h): cada uma das duas abas pede os DOIS pacotes da sessão
        if (visao == "frenagem" || visao == "ponto") && (n % 5 == 0 || pedirVisaoJa) {
            quais.append("frenagem=\(versaoFrenagem ?? -1)")
            quais.append("ponto=\(versaoPonto ?? -1)")
        }
        pedirVisaoJa = false
        let dt = dtGuardado
        dtGuardado = 0
        tiqueNaFila = true
        let geracao = geracaoReplay
        arquivo.tique(dtMs: dt, quais: quais.joined(separator: ",")) { [weak self] t in
            guard let self else { return }
            self.tiqueNaFila = false
            guard geracao == self.geracaoReplay, var r = self.replay, let t else { return }
            // 22/11 item D (painel p1fast-desempenho-appletv-1241): só avisa as telas quando o valor mudou
            if let q = t.quadro, q != self.quadro { self.quadro = q }
            if let p = t.posicao, p != self.posicao { self.posicao = p }
            if let b = t.blocos, b != self.blocos { self.blocos = b }
            if let m = t.mapa, m != self.mapaExtra { self.mapaExtra = m }
            if pediuFreadas, let q = t.quadro {
                self.freadas = t.freadas
                self.nVoltasDasFreadas = q.nVoltas
            }
            if let m = t.motor, m != self.motor { self.motor = m }
            if let x = t.cambio, x != self.cambio { self.cambio = x }
            if let s = t.suspensao, s != self.suspensao { self.suspensao = s }
            if let e = t.equipamentos, e != self.equipamentos { self.equipamentos = e }
            self.guardarFrenagem(t.frenagem)
            self.guardarPonto(t.ponto)
            if r.barra != t.barra || r.fim != t.fim {
                r.barra = t.barra
                r.fim = t.fim
                self.replay = r
            }
        }
    }

    /// Selo do canto (ao vivo e no replay): abre a janela «REPLAY · ESCOLHER».
    func abrirEscolha() {
        guard let arquivo else { return }
        janelaAberta = true
        erroReplay = nil
        if replay != nil { arquivo.comando("mexeu") }
        arquivo.abrir { [weak self] v in
            guard let self, self.janelaAberta, let v else { return }
            if v != self.escolha { self.escolha = v }
        }
    }

    func fecharEscolha() {
        guard janelaAberta else { return }
        janelaAberta = false
        escolha = nil
        arquivo?.fechar()
    }

    /// O motor do arquivo entrou (texto) ou saiu (nil) de um trabalho longo: o aviso só sobe se ainda estiver ocupado 0,3 s depois.
    private func motorOcupado(_ motivo: String?) {
        ocupadoVez += 1
        guard let motivo else {
            if ocupadoReplay != nil { ocupadoReplay = nil }
            return
        }
        let vez = ocupadoVez
        DispatchQueue.main.asyncAfter(deadline: .now() + 0.3) { [weak self] in
            guard let self, self.ocupadoVez == vez else { return }
            self.ocupadoReplay = motivo
        }
    }

    /// Um clique da janela (mes, dia, sessao, stint, volta, trecho, sem-comp, comp-dia, comp-sessao, comp-volta).
    /// Devolve false quando o clique NÃO foi (janela fechada, ou o aviso «aguarde» na tela — aperto ali não faz fila).
    @discardableResult
    func acaoEscolha(_ a: String, v: String? = nil, n: Int? = nil, i: Int? = nil) -> Bool {
        guard let arquivo, janelaAberta, ocupadoReplay == nil else { return false }
        avisoReplay = nil
        arquivo.acao(a, v: v, n: n, i: i) { [weak self] vista in
            guard let self, self.janelaAberta, let vista else { return }
            if vista != self.escolha { self.escolha = vista }
        }
        return true
    }

    /// A janela muda sozinha enquanto a lista e o download andam: lida 3 vezes por segundo, só com ela aberta.
    private func lerEscolha() {
        guard let arquivo, !vistaNaFila else { return }
        vistaNaFila = true
        arquivo.vistaAgora { [weak self] v in
            guard let self else { return }
            self.vistaNaFila = false
            guard self.janelaAberta, let v else { return }
            if v != self.escolha { self.escolha = v }
        }
    }

    // 09/11 ~18h (Flávio): o «stint toca na hora» das 15h (tocarStint) SAIU — o stint pode ser comparado com volta, outro
    // stint ou trecho; apertar o stint só marca e quem toca é o botão «Replay» (iniciarReplay). Versão das 15h: commit a1f190d36.

    /// Botão «Replay» da janela.
    func iniciarReplay() {
        guard let c = cerebro, let arquivo, !iniciando, ocupadoReplay == nil else { return }
        iniciando = true
        avisoReplay = nil
        arquivo.iniciar(planoJson: c.planoLido(), historicoJson: c.historicoLido()) { [weak self] r, atual, marcas in
            guard let self else { return }
            self.iniciando = false
            guard let r, r.ok, let atual else {
                self.avisoReplay = r?.motivo ?? "não deu para montar o replay"
                return
            }
            self.geracaoReplay += 1
            self.replay = EstadoReplay(atual: atual, marcas: marcas, barra: nil, fim: false)
            self.avisoReplay = r.aviso
            self.janelaAberta = false
            self.escolha = nil
            self.freadas = nil
            self.nVoltasDasFreadas = nil
            // o replay tem o SEU cérebro (outro JavaScriptCore, outra contagem de versões): a tela começa sem pacote
            self.frenagem = nil
            self.versaoFrenagem = nil
            self.ponto = nil
            self.curva = nil
            self.curvaViva = nil
            self.versaoPonto = nil
            self.pontoVivo = nil
            self.pontoNaTela = ""
            self.frenagemDoPonto = nil
            self.versaoEscolha = nil   // data/TODAS escolhida: o pacote dela volta à tela no próximo pedido
            self.pontoOrigem = nil
            self.pontoAviso = nil
            self.tiquesReplay = 0
            self.ultimoTiqueMs = 0
            self.dtGuardado = 0
            self.tiqueDoReplay()
        }
    }

    /// «Voltar ao vivo» (botão da janela): o motor da tela volta a mandar em tudo.
    func voltarAoVivo() {
        guard replay != nil else { fecharEscolha(); return }
        if janelaAberta { arquivo?.fechar() }
        arquivo?.sair()
        geracaoReplay += 1
        replay = nil
        janelaAberta = false
        escolha = nil
        avisoReplay = nil
        freadas = nil
        frenagem = nil
        versaoFrenagem = nil
        ponto = nil
        curva = nil
        versaoPonto = nil
        pontoVivo = nil
        curvaViva = nil
        pontoNaTela = ""
        frenagemDoPonto = nil
        versaoEscolha = nil
        pontoOrigem = nil
        pontoAviso = nil
        motor = nil
        cambio = nil
        suspensao = nil
        equipamentos = nil
        video = nil
        atualizar()
        lerVisao()
    }

    /// PROVA NO SIMULADOR (09/11, obra replay): `-replay-prova 2026-10-31 11h19 13h` na abertura (simctl launch …) faz na
    /// janela «REPLAY · ESCOLHER» as mesmas escolhas da bancada do Mac — dia, sessão, melhor volta e, com a 3ª hora, a melhor
    /// volta ACEITA da outra sessão para comparar —, deixa a janela aberta 8 s (foto), aperta Replay e, 4 s depois, ▶. O simulador não tem
    /// controle remoto que o Claude aperte sem tecla global; sem o argumento, nada disto roda. Cada passo sai no console
    /// («[replay-prova] …»), e um passo que não acontece no prazo para o roteiro dizendo qual.
    /// Espera a janela cumprir `cond` (até `seg` segundos; lida 3×/s pelo relógio) — só o roteiro de prova usa.
    private func vista(_ seg: Double, _ cond: (VistaEscolha) -> Bool) async -> VistaEscolha? {
        let fim = Date().addingTimeInterval(seg)
        while Date() < fim {
            if let v = escolha, cond(v) { return v }
            try? await Task.sleep(nanoseconds: 300_000_000)
        }
        return nil
    }

    private func roteiroDeProva(dia: String, hora: String, horaComp: String?) {
        Task { @MainActor in
            func log(_ t: String) { print("[replay-prova] \(t)") }
            try? await Task.sleep(nanoseconds: 1_500_000_000)
            abrirEscolha()
            guard await vista(60, { !$0.data.sessoes.isEmpty || $0.erro }) != nil else { return log("PAROU: a lista não chegou") }
            acaoEscolha("dia", v: dia)
            guard let v2 = await vista(30, { v in v.data.sessoes.contains { $0.hora.hasPrefix(hora) } }),
                  let s = v2.data.sessoes.first(where: { $0.hora.hasPrefix(hora) })
            else { return log("PAROU: \(dia) sem sessão das \(hora)") }
            log("sessão \(s.hora) (\(s.id))")
            let t0 = Date()
            acaoEscolha("sessao", v: s.id)
            // aviso «aguarde» (09/11, obra «navegação lenta»): enquanto o motor indexa, o aviso sobe e o aperto NÃO faz fila
            for _ in 0..<150 where ocupadoReplay == nil && escolha?.tocar.stints.isEmpty != false {
                try? await Task.sleep(nanoseconds: 100_000_000)
            }
            if let o = ocupadoReplay {
                let ms = Int(Date().timeIntervalSince(t0) * 1000)
                log("aviso «\(o)» na tela \(ms) ms depois do aperto; aperto durante o aviso: \(acaoEscolha("dia", v: dia) ? "ENTROU NA FILA (falha)" : "ignorado")")
            } else {
                log("aviso não subiu: a sessão ficou pronta antes de 0,3 s de trabalho seguido")
            }
            guard let v3 = await vista(120, { !$0.tocar.stints.isEmpty }) else { return log("PAROU: a sessão não indexou") }
            log("sessão pronta \(Int(Date().timeIntervalSince(t0) * 1000)) ms depois do aperto; aviso agora: \(ocupadoReplay ?? "nenhum")")
            let voltas = v3.tocar.stints.flatMap { $0.voltas }
            // `-replay-volta <n>` (11/11, prova do cartão RESFRIAMENTO na última volta do plano): toca essa volta em vez da melhor
            let a = ProcessInfo.processInfo.arguments
            let pedida = a.firstIndex(of: "-replay-volta").flatMap { $0 + 1 < a.count ? Int(a[$0 + 1]) : nil }
            let n = pedida ?? (voltas.first { $0.marca?.t == "melhor" } ?? voltas.first)?.n ?? 1
            acaoEscolha("volta", n: n)
            guard await vista(10, { $0.pe.tocar != nil }) != nil else { return log("PAROU: a volta V\(n) não marcou") }
            log("tocar V\(n)")
            if let horaComp {
                guard let outra = v3.data.sessoes.first(where: { $0.hora.hasPrefix(horaComp) && $0.id != s.id })
                else { return log("PAROU: \(dia) sem sessão das \(horaComp)") }
                acaoEscolha("comp-sessao", v: outra.id)
                guard let v6 = await vista(120, { v in
                    !v.comp.voltas.isEmpty && v.comp.sessoes.contains { $0.id == outra.id && $0.marcado }
                }) else { return log("PAROU: a sessão das \(outra.hora) não indexou") }
                let m = (v6.comp.voltas.first { $0.ok && $0.marca?.t == "melhor" } ?? v6.comp.voltas.first { $0.ok })?.n ?? 1
                acaoEscolha("comp-volta", n: m)
                guard await vista(10, { $0.pe.comparar != nil }) != nil else { return log("PAROU: a comparação V\(m) não marcou") }
                log("comparar V\(m) das \(outra.hora)")
            }
            guard await vista(10, { $0.pe.podeReplay }) != nil else { return log("PAROU: Replay não liberou") }
            log("janela pronta — Replay em 8 s")
            try? await Task.sleep(nanoseconds: 8_000_000_000)
            iniciarReplay()
            log("Replay apertado")
            for _ in 0..<20 where ocupadoReplay == nil && replay == nil { try? await Task.sleep(nanoseconds: 100_000_000) }
            log("ao montar: aviso «\(ocupadoReplay ?? "nenhum")»")
            // o replay nasce pausado (cerebro-replay.js, igual à TV web): 4 s depois o roteiro aperta ▶ para a foto andando
            for _ in 0..<60 where replay == nil { try? await Task.sleep(nanoseconds: 300_000_000) }
            guard replay != nil else { return log("PAROU: o replay não começou (\(avisoReplay ?? "sem aviso"))") }
            try? await Task.sleep(nanoseconds: 4_000_000_000)
            // 09/11 13h (aviso da janela «limite da pista pelos dados»): hoje o replay já nasce TOCANDO e «tocar» alterna —
            // apertar sem olhar PAUSAVA a foto em 0:07,6. Só aperta se estiver pausado.
            if replay?.barra?.tocando == false {
                comandoReplay("tocar")
                log("tocar apertado (estava pausado)")
            } else {
                log("já tocando — não apertei")
            }
            // `-frenagem-outras` (09/11, item 8 do painel 2105): aperta «todas as voltas» da Frenagem e conta o que voltou do motor
            guard ProcessInfo.processInfo.arguments.contains("-frenagem-outras") else { return }
            try? await Task.sleep(nanoseconds: 2_000_000_000)
            alternarOutras()
            log("«todas as voltas» apertado (ligado: \(outrasLigado))")
            let t1 = Date()
            for _ in 0..<240 where outras?.porTrecho == nil { try? await Task.sleep(nanoseconds: 500_000_000) }
            let pts = outras?.porTrecho?.values.reduce(0) { $0 + $1.count } ?? 0
            log("outras: \(pts) pontos em \(outras?.porTrecho?.count ?? 0) trechos, \(Int(Date().timeIntervalSince(t1) * 1000)) ms; texto «\(outras?.texto ?? "nenhum")»")
        }
    }

    /// Botão da barra ou do controle remoto (anterior, menos, tocar, mais, proxima, velocidade, vel-menos, vel-mais,
    /// loop-trecho, loop-volta, ab, alternar, mexeu).
    func comandoReplay(_ a: String) {
        guard replay != nil else { return }
        arquivo?.comando(a)
    }
}
