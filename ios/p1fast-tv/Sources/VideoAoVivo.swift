// VideoAoVivo.swift — a Apple TV ASSISTE a câmera do carro pela LiveKit (decisão B do Flávio, 08/11/2026, painel
// p1fast-video-appletv-2025). O notebook manda um 2º vídeo da mesma câmera para a sala da LiveKit (espelho «ESPELHO PARA A
// APPLE TV» de web/teste-aparelhos/index.html); a TV do navegador continua na Daily, intocada.
//
// Caminho: pede o acesso de ESPECTADOR à ponte do p1box ({papel:'livekit', quem:'tv'} — a chave só mora no servidor; o
// acesso da TV tem canPublish=false), entra na sala do dia, acha a trilha de quem entrou como «carro-*» e mostra.
// Honestidade (a mesma da TV do navegador): «ao vivo» se mede pelo QUADRO que chegou, não pela conexão — o ContadorQuadros
// anota o relógio de cada quadro e o selo vem do cérebro (P1TV.video → video-tv.js). Nenhuma conta do vídeo nasce aqui.
// Religa sozinho (3 s → 60 s, espera do cérebro); servidor sem chave (503) = tenta de novo em 5 min; a cada 30 min pede o
// acesso de novo e, se a sala do dia mudou (virou o dia em Brasília), troca de sala. Só liga com o app em primeiro plano.
// Fora do ModeloTV de propósito: a bancada do Mac compila o ModeloTV sem LiveKit.

import Foundation
import SwiftUI
import LiveKit

/// Anota o relógio (ms, o mesmo do ModeloTV.agoraMs) de cada quadro que chega. Chamado na linha de vídeo do WebRTC.
final class ContadorQuadros: NSObject, VideoRenderer, @unchecked Sendable {
    private let trava = NSLock()
    private var ultimo: Double?

    var ultimoQuadroEm: Double? { trava.lock(); defer { trava.unlock() }; return ultimo }

    @MainActor var isAdaptiveStreamEnabled: Bool { false }
    @MainActor var adaptiveStreamSize: CGSize { .zero }

    nonisolated func render(frame: VideoFrame) {
        let agora = Date().timeIntervalSince1970 * 1000
        trava.lock(); ultimo = agora; trava.unlock()
    }
}

@MainActor
final class VideoAoVivo: ObservableObject {
    /// A trilha da câmera do carro que a caixa do vídeo desenha (nil = ninguém transmitindo).
    @Published private(set) var trilha: RemoteVideoTrack?
    /// 'conectando' | 'sem-ponte' | 'sala' — a fase que o cérebro usa para o selo.
    private(set) var fase = "conectando"
    let contador = ContadorQuadros()

    static let ponte = URL(string: "https://p1box.vercel.app/api/room")!
    static let renovarS: Double = 30 * 60
    static let semChaveS: Double = 5 * 60

    /// Próxima espera da religação (ms → ms). O app liga na do cérebro (ModeloTV.esperaVideo).
    var espera: (Double) -> Double = { _ in 60_000 }

    private var tarefa: Task<Void, Never>?
    private var sala: Room?
    private var trilhaContada: RemoteVideoTrack?

    private struct Acesso: Decodable { let ok: Bool; let url: String; let sala: String; let token: String }
    private enum Falha: Error { case semChave, resposta(Int) }

    func ligar() {
        guard tarefa == nil else { return }
        tarefa = Task { [weak self] in await self?.laco() }
    }

    func desligar() {
        tarefa?.cancel()
        tarefa = nil
        let r = sala
        sala = nil
        trocarTrilha(nil)
        fase = "conectando"
        if let r { Task { await r.disconnect() } }
    }

    private func laco() async {
        var esperaMs = 0.0
        while !Task.isCancelled {
            let pausaS: Double
            do {
                let acesso = try await pedirAcesso()
                let r = Room()
                try await r.connect(url: acesso.url, token: acesso.token,
                                    roomOptions: RoomOptions(adaptiveStream: false, dynacast: false))
                if Task.isCancelled { await r.disconnect(); return }
                sala = r
                fase = "sala"
                esperaMs = 0
                pausaS = await ficarNaSala(r, nome: acesso.sala)
            } catch Falha.semChave {
                fase = "sem-ponte"
                pausaS = VideoAoVivo.semChaveS
            } catch {
                fase = "sem-ponte"
                esperaMs = espera(esperaMs)
                pausaS = esperaMs / 1000
            }
            if Task.isCancelled { return }
            if pausaS > 0 { try? await Task.sleep(nanoseconds: UInt64(pausaS * 1_000_000_000)) }
        }
    }

    /// Fica na sala procurando a trilha do carro a cada 1 s. Sai quando a sala cai (devolve a espera da religação) ou
    /// quando a ponte diz que a sala do dia é outra (devolve 0 = entra na nova já).
    private func ficarNaSala(_ r: Room, nome: String) async -> Double {
        var desde = Date()
        while !Task.isCancelled {
            if r.connectionState == .disconnected {
                encerrar(r)
                fase = "sem-ponte"
                return espera(0) / 1000
            }
            trocarTrilha(trilhaDoCarro(r))
            if Date().timeIntervalSince(desde) >= VideoAoVivo.renovarS {
                desde = Date()
                if let novo = try? await pedirAcesso(), novo.sala != nome {
                    encerrar(r)
                    fase = "conectando"
                    return 0
                }
            }
            try? await Task.sleep(nanoseconds: 1_000_000_000)
        }
        encerrar(r)
        return 0
    }

    private func encerrar(_ r: Room) {
        trocarTrilha(nil)
        if sala === r { sala = nil }
        Task { await r.disconnect() }
    }

    /// A trilha de vídeo de quem entrou como carro (identidade «carro-*», dada pela ponte). Nunca a própria TV.
    private func trilhaDoCarro(_ r: Room) -> RemoteVideoTrack? {
        for (id, p) in r.remoteParticipants where id.stringValue.hasPrefix("carro-") {
            for pub in p.videoTracks {
                if let t = pub.track as? RemoteVideoTrack, !pub.isMuted { return t }
            }
        }
        return nil
    }

    /// Troca a trilha da tela e muda o contador de quadros junto (add/remove travam a linha que chama: fora da principal).
    private func trocarTrilha(_ nova: RemoteVideoTrack?) {
        guard nova !== trilhaContada else { return }
        let velha = trilhaContada
        trilhaContada = nova
        trilha = nova
        let contador = self.contador
        Task.detached {
            velha?.remove(videoRenderer: contador)
            nova?.add(videoRenderer: contador)
        }
    }

    private func pedirAcesso() async throws -> Acesso {
        var req = URLRequest(url: VideoAoVivo.ponte, timeoutInterval: 15)
        req.httpMethod = "POST"
        req.setValue("application/json", forHTTPHeaderField: "Content-Type")
        req.httpBody = Data(#"{"papel":"livekit","quem":"tv"}"#.utf8)
        let (dados, resposta) = try await URLSession.shared.data(for: req)
        let status = (resposta as? HTTPURLResponse)?.statusCode ?? 0
        if status == 503 { throw Falha.semChave }
        guard status == 200 else { throw Falha.resposta(status) }
        let a = try JSONDecoder().decode(Acesso.self, from: dados)
        guard a.ok else { throw Falha.resposta(status) }
        return a
    }
}

/// A imagem da câmera do carro dentro da caixa do vídeo (encaixe inteiro, sem cortar). Sem trilha = nada (fundo preto).
struct ImagemDoCarro: View {
    @EnvironmentObject var video: VideoAoVivo

    var body: some View {
        if let t = video.trilha {
            SwiftUIVideoView(t, layoutMode: .fit)
        } else {
            Color.clear
        }
    }
}
