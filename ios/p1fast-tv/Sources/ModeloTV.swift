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
    /// VISÕES (07/11): botões da coluna da direita (lista do cérebro) e a visão aberta agora.
    @Published private(set) var visoes: [Visao] = []
    @Published private(set) var visao: String = "geral"
    /// Visões MOTOR e SUSPENSÃO: pedidas ao cérebro 2× por segundo, só enquanto a visão está aberta.
    @Published private(set) var motor: Motor?
    @Published private(set) var suspensao: Suspensao?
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

    private var cerebro: Cerebro?
    private var canal: CanalAoVivo?
    private var relogio: Timer?
    private var tiques = 0
    private var ultimoPlanoMs: Double = 0

    /// Carro do plano do stint: o mesmo padrão da TV do navegador (CARRO_ID do mockup = Bubi); `-carro <id>` na abertura
    /// faz o papel do ?carro= da página.
    static let carroPadrao = "641a81e7-3192-4e68-8183-b8401f105574"
    private var carroId = ModeloTV.carroPadrao

    /// botão da visão PISTA (só do app; tecla 5 = depois das 4 do cérebro)
    static let visaoPista = Visao(id: "pista", nome: "Pista 3D", tecla: "5")

    static var agoraMs: Double { Date().timeIntervalSince1970 * 1000 }

    /// `canal` nil = o do Info.plist do app (P1TV_CANAL); a bancada do Mac passa o nome direto.
    func ligar(canal nomeCanal: String? = nil) {
        guard cerebro == nil, falha == nil else { return }
        do {
            let c = try Cerebro()
            cerebro = c
            pista = c.pista()
            // PISTA (07/11, pedido do Flávio): visão SÓ do app da Apple TV (a pista inclinada em 3D sobre a foto do Celta) —
            // desenha pacotes que o cérebro já entrega (pista, quadro, mapa), por isso não entra na lista da TV do navegador.
            visoes = c.visoes()
            if !visoes.contains(where: { $0.id == ModeloTV.visaoPista.id }) { visoes.append(ModeloTV.visaoPista) }
            // `-visao <id>` na abertura (ex.: simctl launch … -visao motor) abre direto naquela visão — o mesmo papel do
            // ?visao= da TV do navegador; serve à prova no simulador. Sem o argumento, abre na visão geral.
            let args = ProcessInfo.processInfo.arguments
            if let i = args.firstIndex(of: "-visao"), i + 1 < args.count { escolher(args[i + 1]) }
            if let i = args.firstIndex(of: "-carro"), i + 1 < args.count { carroId = args[i + 1] }
            guard let nuvem = c.nuvem() else { falha = "o pacote não trouxe o endereço da nuvem"; return }
            let nome = nomeCanal ?? (Bundle.main.object(forInfoDictionaryKey: "P1TV_CANAL") as? String) ?? ""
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
        let q = c.quadro(agoraMs: ModeloTV.agoraMs)
        quadro = q
        if let q, freadas == nil || q.nVoltas != freadas?.voltas.count {
            freadas = c.freadas(agoraMs: ModeloTV.agoraMs)
        }
        if visao == "geral" {
            posicao = c.posicao(agoraMs: ModeloTV.agoraMs)
            if tiques % 5 == 0 || tiques % 5 == 2 { lerGeral(c) }
        }
        // plano do stint a cada 60 s, como o setInterval(lerPlano, 60000) da TV do navegador
        let agora = ModeloTV.agoraMs
        if agora - ultimoPlanoMs >= 60_000 {
            ultimoPlanoMs = agora
            c.lerPlano(carroId: carroId)
        }
        if let leitor = leitorVideo {
            let (fase, ultimo) = leitor()
            let v = c.video(fase: fase, ultimoQuadroEm: ultimo, agoraMs: agora)
            if v != video { video = v }
        }
        tiques += 1
        if tiques % 5 == 0 { lerVisao() }
        if let e = c.ultimoErroJS, falha == nil { falha = "cérebro: " + e }
    }

    /// Só a visão aberta é pedida ao cérebro (a visão geral e a frenagem já vêm acima).
    private func lerVisao() {
        guard let c = cerebro else { return }
        switch visao {
        case "motor": motor = c.motor(agoraMs: ModeloTV.agoraMs)
        case "suspensao": suspensao = c.suspensao(agoraMs: ModeloTV.agoraMs)
        case "geral": lerGeral(c)
        // a pista 3D só precisa das curvas e do trecho em curso (o carro e o rastro vêm no quadro, a cada tique)
        case "pista": mapaExtra = c.mapa(agoraMs: ModeloTV.agoraMs)
        default: break
        }
    }

    private func lerGeral(_ c: Cerebro) {
        blocos = c.blocos(agoraMs: ModeloTV.agoraMs)
        mapaExtra = c.mapa(agoraMs: ModeloTV.agoraMs)
    }
}
