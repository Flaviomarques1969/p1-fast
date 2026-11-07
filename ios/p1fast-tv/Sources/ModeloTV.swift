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
    @Published private(set) var falha: String?
    @Published private(set) var canalNome: String = ""
    @Published private(set) var mensagens = 0

    private var cerebro: Cerebro?
    private var canal: CanalAoVivo?
    private var relogio: Timer?
    private var tiques = 0

    static var agoraMs: Double { Date().timeIntervalSince1970 * 1000 }

    /// `canal` nil = o do Info.plist do app (P1TV_CANAL); a bancada do Mac passa o nome direto.
    func ligar(canal nomeCanal: String? = nil) {
        guard cerebro == nil, falha == nil else { return }
        do {
            let c = try Cerebro()
            cerebro = c
            pista = c.pista()
            visoes = c.visoes()
            // `-visao <id>` na abertura (ex.: simctl launch … -visao motor) abre direto naquela visão — o mesmo papel do
            // ?visao= da TV do navegador; serve à prova no simulador. Sem o argumento, abre na visão geral.
            let args = ProcessInfo.processInfo.arguments
            if let i = args.firstIndex(of: "-visao"), i + 1 < args.count { escolher(args[i + 1]) }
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
        default: break
        }
    }
}
