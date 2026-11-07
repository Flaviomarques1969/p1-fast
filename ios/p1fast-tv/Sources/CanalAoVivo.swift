// CanalAoVivo.swift — a ÚNICA porta do app da Apple TV para o dado ao vivo.
//
// Mesmo papel da ponte web (web/cockpit/cloud-bridge.js) e do transporte do iPhone
// (ios/p1fast-ios/Sources/Telemetry/RealtimeCockpitTransport.swift): assina o canal broadcast do
// Supabase Realtime (`cockpit-bubi-*`), recebe o evento 'gps' (lote do Cockpit: topo + `lote`) e o 'sample' (motor,
// formato stripSample da ponte web; visão MOTOR, 07/11) e entrega
// a mensagem CRUA ao cérebro JS — quem desmonta o lote, descarta repetidos e iPhone é o pacote
// (pontosDoGps + criarFiltroRepetidos, as mesmas casas da ponte web). Só OUVE: não publica nem grava.
// Religa sozinha se a assinatura falhar ou o canal fechar (Wi-Fi do box oscilando), como a ponte web.

import Foundation
import Supabase

@MainActor
final class CanalAoVivo {
    /// Regra dos nomes de canal = a da ponte web (cloud-bridge.js, CANAL_VALIDO).
    static func canalValido(_ nome: String) -> Bool {
        nome.range(of: "^cockpit-bubi-[a-z0-9-]{1,40}$", options: .regularExpression) != nil
    }

    let topico: String
    private let cliente: SupabaseClient
    private var canal: RealtimeChannelV2?
    private var assinaturas: [RealtimeSubscription] = []
    private var socket: RealtimeSubscription?
    private var tentativa = 0
    private var religando = false
    private var querNoAr = false
    /// o canal corrente já chegou a ficar assinado (o 1º estado emitido é sempre "unsubscribed")
    private var assinado = false

    /// Mensagem 'gps' (payload em JSON, como chegou).
    var aoChegarGps: (String) -> Void = { _ in }
    /// Mensagem 'sample' (motor; payload em JSON, como chegou) — a ponte web entrega o mesmo evento (cloud-bridge.js onSample).
    var aoChegarAmostra: (String) -> Void = { _ in }
    /// "connecting" | "online" | "error" | "off" — o selo honesto do cérebro.
    var aoMudarConexao: (String) -> Void = { _ in }

    init(nuvem: Nuvem, topico: String) {
        self.topico = topico
        self.cliente = SupabaseClient(supabaseURL: URL(string: nuvem.url)!, supabaseKey: nuvem.chave)
    }

    func ligar() {
        guard !querNoAr else { return }
        querNoAr = true
        socket = cliente.realtimeV2.onStatusChange { [weak self] st in
            DispatchQueue.main.async {
                MainActor.assumeIsolated {
                    guard let self, self.querNoAr else { return }
                    if st == .disconnected { self.aoMudarConexao("error") }
                }
            }
        }
        Task { await assinar() }
    }

    private func assinar() async {
        guard querNoAr else { return }
        aoMudarConexao("connecting")
        let ch = cliente.realtimeV2.channel(topico)   // padrão: sem eco e sem confirmação (= ponte web)
        canal = ch
        assinado = false
        assinaturas = [
            ch.onBroadcast(event: "gps") { [weak self] msg in
                // o supabase-swift entrega a mensagem inteira {event, payload, type}; o cérebro quer o payload
                guard let payload = msg["payload"],
                      let dados = try? JSONEncoder().encode(payload),
                      let texto = String(data: dados, encoding: .utf8) else { return }
                // fila da thread principal: mantém a ordem de chegada (o cérebro conta voltas em sequência)
                DispatchQueue.main.async { MainActor.assumeIsolated { self?.aoChegarGps(texto) } }
            },
            ch.onBroadcast(event: "sample") { [weak self] msg in
                guard let payload = msg["payload"],
                      let dados = try? JSONEncoder().encode(payload),
                      let texto = String(data: dados, encoding: .utf8) else { return }
                DispatchQueue.main.async { MainActor.assumeIsolated { self?.aoChegarAmostra(texto) } }
            },
            ch.onStatusChange { [weak self] st in
                DispatchQueue.main.async { MainActor.assumeIsolated { self?.mudou(st) } }
            },
        ]
        do {
            try await ch.subscribeWithError()
            tentativa = 0
        } catch {
            aoMudarConexao("error")
            await religar()
        }
    }

    private func mudou(_ st: RealtimeChannelStatus) {
        guard querNoAr else { return }
        switch st {
        case .subscribed:
            assinado = true
            aoMudarConexao("online")
        case .subscribing:
            aoMudarConexao("connecting")
        case .unsubscribed, .unsubscribing:
            // canal que JÁ estava assinado foi fechado (servidor ou queda): nunca volta sozinho → canal novo.
            // Antes da 1ª assinatura quem cuida da falha é o catch de assinar().
            guard assinado else { return }
            assinado = false
            aoMudarConexao("error")
            Task { await religar() }
        }
    }

    private func religar() async {
        guard querNoAr, !religando else { return }
        religando = true
        defer { religando = false }
        tentativa += 1
        let espera = min(30.0, 2.0 * pow(1.6, Double(tentativa - 1)))   // 2 s, 3,2 s, 5,1 s … até 30 s
        assinaturas = []
        if let ch = canal { await cliente.realtimeV2.removeChannel(ch) }
        canal = nil
        try? await Task.sleep(nanoseconds: UInt64(espera * 1_000_000_000))
        await assinar()
    }
}
