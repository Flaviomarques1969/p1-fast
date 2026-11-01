// ═══════════════════════════════════════════════════════════
// CapturaDoCelular — o que o celular liga e sobe durante o stint
// ═══════════════════════════════════════════════════════════
// Decisão do Flávio 01/11/2026 (painel p1fast-proximo-passo-desempenho-1304):
//   "mantém os dados no máximo, mas só do RaceBox. não usamos os dados de
//    acelerômetro nem de GPS do celular. ele serve somente para transmitir."
//
// O dado vivo do carro (GPS 25×/s, voltas) vem do RaceBox pelo notebook, que
// publica no canal cockpit-bubi-live. O sensor do celular (CoreMotion ~100/s +
// GPS ~1/s) era gravado em telemetry_samples, passado no Kalman, usado para
// detectar voltas e publicado no cabo/canal — e ninguém lia (notebook tirou a
// fonte iPhone em 10/07; a TV descarta source 'iphone…'; a nuvem não tem
// leitor de telemetry_samples). Era 98% do banco da nuvem e deixava o banco
// do celular com mais de 1 GB.
//
// Fonte ÚNICA desta escolha: o início do stint (StintCaptureCoordinator), o
// gravador (LiveTelemetryRecorder) e o envio a cada 60 s (SyncCoordinator)
// leem `vigente`. Nada do que já está guardado no celular é apagado; o
// sensor antigo pendente só deixa de subir. Para religar, `vigente =
// sensorLigado` (o comportamento até 01/11).

import Foundation
import GRDB

public enum CapturaDoCelular {

    public struct Plano: Equatable, Sendable {
        /// Liga, no início do stint, CoreMotion + GPS do celular (gravação em
        /// telemetry_samples), Kalman (telemetry_samples_enriched), detector de
        /// voltas pelo GPS do celular, envelope iphone-imu (cabo 127.0.0.1:5050 e
        /// canal live-stint-{id}) e o GPS do celular no canal cockpit-bubi-live.
        public let ligaSensorNoStint: Bool
        /// Sobe para a nuvem (função ingest) o sensor do celular já gravado e
        /// ainda pendente (telemetry_samples com uploaded_at nulo).
        public let sobeSensorGuardado: Bool

        public init(ligaSensorNoStint: Bool, sobeSensorGuardado: Bool) {
            self.ligaSensorNoStint = ligaSensorNoStint
            self.sobeSensorGuardado = sobeSensorGuardado
        }
    }

    /// Celular só transmite (decisão 01/11/2026).
    public static let soTransmite = Plano(ligaSensorNoStint: false, sobeSensorGuardado: false)

    /// Como era até 01/11/2026 — guardado para religar sem reescrever código.
    public static let sensorLigado = Plano(ligaSensorNoStint: true, sobeSensorGuardado: true)

    /// O plano que o app segue.
    public static let vigente: Plano = soTransmite

    /// Texto curto para as telas que antes mostravam o sensor.
    public static let avisoSoTransmite =
        "O celular só transmite. Voltas e dados do carro vêm do RaceBox, pelo notebook."

    /// Envio do sensor guardado, obedecendo o plano. Com `sobeSensorGuardado`
    /// falso não lê a tabela nem chama o transporte (e não marca nada como
    /// enviado: o que está guardado fica exatamente como está).
    public static func subirSensorGuardado(
        _ queue: DatabaseQueue,
        transport: TelemetryTransport,
        plano: Plano = vigente
    ) throws -> UploaderOutcome {
        guard plano.sobeSensorGuardado else {
            return UploaderOutcome(processedCount: 0, acceptedCount: 0, rejectedCount: 0, chunksUploaded: 0)
        }
        return try TelemetryUploader.upload(queue, transport: transport)
    }
}
