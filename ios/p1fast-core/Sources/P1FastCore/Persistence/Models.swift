// ═══════════════════════════════════════════════════════════
// Models — Codable + FetchableRecord + PersistableRecord
// ═══════════════════════════════════════════════════════════
// Mapa 1:1 com o schema Postgres (supabase/migrations/0001_initial.sql).
// Cobre as tabelas relevantes da Sprint 1A.1: garagem, sessões, voltas,
// telemetria + tabelas-foundation (times, tracks). Demais tabelas
// (passageiros, pneus, combustiveis, mensagens, trofeus_ganhos) podem
// ganhar struct conforme demanda — schema já existe no DB.
//
// JSON columns (parciais, posicao, overrides, payload, etc.) são `String?`
// — caller (re)serializa via JSONSerialization. Mantém GRDB simples.
//
// Booleans são Bool no Swift mas armazenados como INTEGER 0/1 no SQLite —
// GRDB converte automático.
//
// Naming: `TrackRow`/`TrackLayoutRow`/`TrackSegmentRow` ganham sufixo `Row`
// porque há domain types `Track`/`TrackLayout`/`TrackSegment` em Track.swift
// (shapes puros sem persistência). Demais tabelas (Carro, Sessao, Volta…)
// são nomes únicos — sem sufixo.
//
// `synced_at: Int64?` é nil quando o registro local ainda não foi enviado
// pro Supabase. SyncQueue.markSynced() seta o timestamp.

import Foundation
import GRDB

// MARK: - times
public struct Time: Codable, FetchableRecord, PersistableRecord {
    public var id: String
    public var nome: String
    public var criadoPor: String?
    public var createdAt: Int64
    public var updatedAt: Int64
    public var syncedAt: Int64?

    public static let databaseTableName = "times"
    enum CodingKeys: String, CodingKey {
        case id, nome
        case criadoPor = "criado_por"
        case createdAt = "created_at"
        case updatedAt = "updated_at"
        case syncedAt = "synced_at"
    }

    public init(id: String, nome: String, criadoPor: String? = nil,
                createdAt: Int64 = DB.nowMs(), updatedAt: Int64 = DB.nowMs(),
                syncedAt: Int64? = nil) {
        self.id = id; self.nome = nome; self.criadoPor = criadoPor
        self.createdAt = createdAt; self.updatedAt = updatedAt; self.syncedAt = syncedAt
    }

    /// Garante o registro local do time (pai obrigatório de carros, pilotos,
    /// regulagens…). `times` não desce da nuvem: num celular novo o registro
    /// só existia se o app abrisse já logado — no 1º login nunca nascia e
    /// tudo dava FOREIGN KEY (iPhone do Bruno, 30/10/2026). Não mexe no que
    /// já existe.
    public static func garantirLocal(_ db: Database, id: String) throws {
        let agora = DB.nowMs()
        try db.execute(sql: """
            INSERT OR IGNORE INTO times (id, nome, created_at, updated_at) VALUES (?, ?, ?, ?)
            """, arguments: [id, "Equipe pessoal", agora, agora])
    }
}

// MARK: - tracks
public struct TrackRow: Codable, FetchableRecord, PersistableRecord {
    public var id: String
    public var apelido: String
    public var nomeOficial: String?
    /// MS-2.6.c: JSON serializado de [GeoAncora]. Hidratado por TrackRepository
    /// pra `Track.geoAncoras` no domínio. Pode ser nil — pista cadastrada sem
    /// âncoras geo opera só em frame SVG.
    public var geoAncoras: String?
    public var createdAt: Int64
    public var updatedAt: Int64
    public var syncedAt: Int64?

    public static let databaseTableName = "tracks"
    enum CodingKeys: String, CodingKey {
        case id, apelido
        case nomeOficial = "nome_oficial"
        case geoAncoras = "geo_ancoras"
        case createdAt = "created_at"
        case updatedAt = "updated_at"
        case syncedAt = "synced_at"
    }

    public init(id: String, apelido: String, nomeOficial: String? = nil,
                geoAncoras: String? = nil,
                createdAt: Int64 = DB.nowMs(), updatedAt: Int64 = DB.nowMs(),
                syncedAt: Int64? = nil) {
        self.id = id; self.apelido = apelido; self.nomeOficial = nomeOficial
        self.geoAncoras = geoAncoras
        self.createdAt = createdAt; self.updatedAt = updatedAt; self.syncedAt = syncedAt
    }
}

// MARK: - track_layouts
public struct TrackLayoutRow: Codable, FetchableRecord, PersistableRecord {
    public var id: String
    public var trackId: String
    public var nome: String
    public var parciais: String?
    public var svgPath: String?
    public var linhaChegada: String?
    /// MS-2.6.c: JSON serializado de ViewBox `{w, h}`. Casa com svgPath:
    /// dimensões do plano onde o SVG path foi calibrado.
    public var viewBox: String?
    public var createdAt: Int64
    public var updatedAt: Int64
    public var syncedAt: Int64?

    public static let databaseTableName = "track_layouts"
    enum CodingKeys: String, CodingKey {
        case id
        case trackId = "track_id"
        case nome, parciais
        case svgPath = "svg_path"
        case linhaChegada = "linha_chegada"
        case viewBox = "view_box"
        case createdAt = "created_at"
        case updatedAt = "updated_at"
        case syncedAt = "synced_at"
    }

    public init(id: String, trackId: String, nome: String, parciais: String? = nil,
                svgPath: String? = nil, linhaChegada: String? = nil,
                viewBox: String? = nil,
                createdAt: Int64 = DB.nowMs(), updatedAt: Int64 = DB.nowMs(),
                syncedAt: Int64? = nil) {
        self.id = id; self.trackId = trackId; self.nome = nome
        self.parciais = parciais; self.svgPath = svgPath; self.linhaChegada = linhaChegada
        self.viewBox = viewBox
        self.createdAt = createdAt; self.updatedAt = updatedAt; self.syncedAt = syncedAt
    }
}

// MARK: - track_segments
public struct TrackSegmentRow: Codable, FetchableRecord, PersistableRecord {
    public var id: String
    public var layoutId: String
    public var parcialId: String?
    public var ordem: Int
    public var ehTrecho: Bool
    public var nome: String?
    public var geometria: String?
    public var createdAt: Int64
    public var updatedAt: Int64
    public var syncedAt: Int64?

    public static let databaseTableName = "track_segments"
    enum CodingKeys: String, CodingKey {
        case id
        case layoutId = "layout_id"
        case parcialId = "parcial_id"
        case ordem
        case ehTrecho = "eh_trecho"
        case nome, geometria
        case createdAt = "created_at"
        case updatedAt = "updated_at"
        case syncedAt = "synced_at"
    }

    public init(id: String, layoutId: String, parcialId: String? = nil, ordem: Int,
                ehTrecho: Bool = true, nome: String? = nil, geometria: String? = nil,
                createdAt: Int64 = DB.nowMs(), updatedAt: Int64 = DB.nowMs(),
                syncedAt: Int64? = nil) {
        self.id = id; self.layoutId = layoutId; self.parcialId = parcialId
        self.ordem = ordem; self.ehTrecho = ehTrecho; self.nome = nome; self.geometria = geometria
        self.createdAt = createdAt; self.updatedAt = updatedAt; self.syncedAt = syncedAt
    }
}

// MARK: - marcos
public struct Marco: Codable, FetchableRecord, PersistableRecord {
    public enum Tipo: String, Codable {
        case largada, chegada
        case pitIn = "pit-in"
        case pitOut = "pit-out"
        case sinalizacao, box
    }

    public var id: String
    public var layoutId: String
    public var tipo: Tipo
    public var posicao: String
    public var label: String?
    public var createdAt: Int64
    public var updatedAt: Int64
    public var syncedAt: Int64?

    public static let databaseTableName = "marcos"
    enum CodingKeys: String, CodingKey {
        case id
        case layoutId = "layout_id"
        case tipo, posicao, label
        case createdAt = "created_at"
        case updatedAt = "updated_at"
        case syncedAt = "synced_at"
    }

    public init(id: String, layoutId: String, tipo: Tipo, posicao: String, label: String? = nil,
                createdAt: Int64 = DB.nowMs(), updatedAt: Int64 = DB.nowMs(),
                syncedAt: Int64? = nil) {
        self.id = id; self.layoutId = layoutId; self.tipo = tipo
        self.posicao = posicao; self.label = label
        self.createdAt = createdAt; self.updatedAt = updatedAt; self.syncedAt = syncedAt
    }
}

// MARK: - retas_especiais
public struct RetaEspecial: Codable, FetchableRecord, PersistableRecord {
    public var id: String
    public var timeId: String?
    public var trackId: String
    public var segmentId: String
    public var tempoMedioMs: Int?
    public var autoDetectada: Bool
    public var createdAt: Int64
    public var updatedAt: Int64
    public var syncedAt: Int64?

    public static let databaseTableName = "retas_especiais"
    enum CodingKeys: String, CodingKey {
        case id
        case timeId = "time_id"
        case trackId = "track_id"
        case segmentId = "segment_id"
        case tempoMedioMs = "tempo_medio_ms"
        case autoDetectada = "auto_detectada"
        case createdAt = "created_at"
        case updatedAt = "updated_at"
        case syncedAt = "synced_at"
    }

    public init(id: String, timeId: String? = nil, trackId: String, segmentId: String,
                tempoMedioMs: Int? = nil, autoDetectada: Bool = false,
                createdAt: Int64 = DB.nowMs(), updatedAt: Int64 = DB.nowMs(),
                syncedAt: Int64? = nil) {
        self.id = id; self.timeId = timeId; self.trackId = trackId; self.segmentId = segmentId
        self.tempoMedioMs = tempoMedioMs; self.autoDetectada = autoDetectada
        self.createdAt = createdAt; self.updatedAt = updatedAt; self.syncedAt = syncedAt
    }
}

// MARK: - carros
public struct Carro: Codable, FetchableRecord, PersistableRecord {
    public enum FonteTemperatura: String, Codable {
        case motor, pneu, ambos
    }

    public var id: String
    public var timeId: String
    public var apelido: String
    public var modelo: String?
    public var categoria: String?
    public var cor: String?
    /// Combustível padrão do carro: "etanol" | "gasolina". Decisão Flávio
    /// 19/06/2026 — 2 opções, default etanol (hoje o Bolinha é sempre etanol).
    public var combustivel: String?
    public var fonteTemperatura: FonteTemperatura
    public var createdAt: Int64
    public var updatedAt: Int64
    public var syncedAt: Int64?

    public static let databaseTableName = "carros"
    enum CodingKeys: String, CodingKey {
        case id
        case timeId = "time_id"
        case apelido, modelo, categoria, cor, combustivel
        case fonteTemperatura = "fonte_temperatura"
        case createdAt = "created_at"
        case updatedAt = "updated_at"
        case syncedAt = "synced_at"
    }

    public init(id: String, timeId: String, apelido: String, modelo: String? = nil,
                categoria: String? = nil, cor: String? = nil, combustivel: String? = nil,
                fonteTemperatura: FonteTemperatura = .motor,
                createdAt: Int64 = DB.nowMs(), updatedAt: Int64 = DB.nowMs(),
                syncedAt: Int64? = nil) {
        self.id = id; self.timeId = timeId; self.apelido = apelido
        self.modelo = modelo; self.categoria = categoria; self.cor = cor
        self.combustivel = combustivel
        self.fonteTemperatura = fonteTemperatura
        self.createdAt = createdAt; self.updatedAt = updatedAt; self.syncedAt = syncedAt
    }
}

// MARK: - configuracoes
public struct Configuracao: Codable, FetchableRecord, PersistableRecord {
    public var id: String
    public var timeId: String
    public var carroId: String
    public var nome: String?
    public var dataAplicacao: Int64?
    public var overrides: String?
    public var temperaturaIdealRange: String?
    public var createdAt: Int64
    public var updatedAt: Int64
    public var syncedAt: Int64?

    public static let databaseTableName = "configuracoes"
    enum CodingKeys: String, CodingKey {
        case id
        case timeId = "time_id"
        case carroId = "carro_id"
        case nome
        case dataAplicacao = "data_aplicacao"
        case overrides
        case temperaturaIdealRange = "temperatura_ideal_range"
        case createdAt = "created_at"
        case updatedAt = "updated_at"
        case syncedAt = "synced_at"
    }

    public init(id: String, timeId: String, carroId: String, nome: String? = nil,
                dataAplicacao: Int64? = nil, overrides: String? = nil,
                temperaturaIdealRange: String? = nil,
                createdAt: Int64 = DB.nowMs(), updatedAt: Int64 = DB.nowMs(),
                syncedAt: Int64? = nil) {
        self.id = id; self.timeId = timeId; self.carroId = carroId; self.nome = nome
        self.dataAplicacao = dataAplicacao; self.overrides = overrides
        self.temperaturaIdealRange = temperaturaIdealRange
        self.createdAt = createdAt; self.updatedAt = updatedAt; self.syncedAt = syncedAt
    }
}

// MARK: - pilotos
public struct Piloto: Codable, FetchableRecord, PersistableRecord {
    public var id: String
    public var timeId: String
    public var nome: String
    public var userId: String?
    public var alturaCm: Int?
    public var pesoKg: Double?
    public var nascimento: Int64?
    public var createdAt: Int64
    public var updatedAt: Int64
    public var syncedAt: Int64?

    public static let databaseTableName = "pilotos"
    enum CodingKeys: String, CodingKey {
        case id
        case timeId = "time_id"
        case nome
        case userId = "user_id"
        case alturaCm = "altura_cm"
        case pesoKg = "peso_kg"
        case nascimento
        case createdAt = "created_at"
        case updatedAt = "updated_at"
        case syncedAt = "synced_at"
    }

    public init(id: String, timeId: String, nome: String, userId: String? = nil,
                alturaCm: Int? = nil, pesoKg: Double? = nil, nascimento: Int64? = nil,
                createdAt: Int64 = DB.nowMs(), updatedAt: Int64 = DB.nowMs(),
                syncedAt: Int64? = nil) {
        self.id = id; self.timeId = timeId; self.nome = nome; self.userId = userId
        self.alturaCm = alturaCm; self.pesoKg = pesoKg; self.nascimento = nascimento
        self.createdAt = createdAt; self.updatedAt = updatedAt; self.syncedAt = syncedAt
    }
}

// MARK: - passageiros
public struct Passageiro: Codable, FetchableRecord, PersistableRecord {
    public var id: String
    public var timeId: String
    public var nome: String
    public var alturaCm: Int?
    public var pesoKg: Double?
    public var nascimento: Int64?
    public var createdAt: Int64
    public var updatedAt: Int64
    public var syncedAt: Int64?

    public static let databaseTableName = "passageiros"
    enum CodingKeys: String, CodingKey {
        case id
        case timeId = "time_id"
        case nome
        case alturaCm = "altura_cm"
        case pesoKg = "peso_kg"
        case nascimento
        case createdAt = "created_at"
        case updatedAt = "updated_at"
        case syncedAt = "synced_at"
    }

    public init(id: String, timeId: String, nome: String,
                alturaCm: Int? = nil, pesoKg: Double? = nil, nascimento: Int64? = nil,
                createdAt: Int64 = DB.nowMs(), updatedAt: Int64 = DB.nowMs(),
                syncedAt: Int64? = nil) {
        self.id = id; self.timeId = timeId; self.nome = nome
        self.alturaCm = alturaCm; self.pesoKg = pesoKg; self.nascimento = nascimento
        self.createdAt = createdAt; self.updatedAt = updatedAt; self.syncedAt = syncedAt
    }
}

// MARK: - combustiveis
public struct Combustivel: Codable, FetchableRecord, PersistableRecord {
    public var id: String
    public var timeId: String
    public var nome: String
    public var tipo: String?
    public var octanagem: Double?
    public var createdAt: Int64
    public var updatedAt: Int64
    public var syncedAt: Int64?

    public static let databaseTableName = "combustiveis"
    enum CodingKeys: String, CodingKey {
        case id
        case timeId = "time_id"
        case nome, tipo, octanagem
        case createdAt = "created_at"
        case updatedAt = "updated_at"
        case syncedAt = "synced_at"
    }

    public init(id: String, timeId: String, nome: String,
                tipo: String? = nil, octanagem: Double? = nil,
                createdAt: Int64 = DB.nowMs(), updatedAt: Int64 = DB.nowMs(),
                syncedAt: Int64? = nil) {
        self.id = id; self.timeId = timeId; self.nome = nome
        self.tipo = tipo; self.octanagem = octanagem
        self.createdAt = createdAt; self.updatedAt = updatedAt; self.syncedAt = syncedAt
    }
}

// MARK: - pneus
public struct Pneu: Codable, FetchableRecord, PersistableRecord {
    public enum Composto: String, Codable {
        // Só existem 2 tipos de pneu hoje (decisão Flávio 19/06/2026):
        // "radial" (o de rua) e "semi-slick". Não há um terceiro "slick".
        case radial
        case semiSlick = "semi-slick"

        // Decodificação tolerante pra NÃO quebrar pneus já gravados com os
        // valores antigos: "rua" era sinônimo de radial; "slick" puro não
        // existe na prática → semi-slick. Valor desconhecido → radial.
        public init(from decoder: Decoder) throws {
            let raw = (try? decoder.singleValueContainer().decode(String.self)) ?? "radial"
            switch raw.lowercased() {
            case "radial", "rua": self = .radial
            case "semi-slick", "semislick", "semi slick", "slick": self = .semiSlick
            default: self = .radial
            }
        }

        public func encode(to encoder: Encoder) throws {
            var c = encoder.singleValueContainer()
            try c.encode(rawValue)
        }
    }

    public var id: String
    public var timeId: String
    public var carroId: String
    public var marca: String?
    public var modelo: String?
    public var medida: String?
    public var composto: Composto?
    public var ciclos: Int
    public var createdAt: Int64
    public var updatedAt: Int64
    public var syncedAt: Int64?

    public static let databaseTableName = "pneus"
    enum CodingKeys: String, CodingKey {
        case id
        case timeId = "time_id"
        case carroId = "carro_id"
        case marca, modelo, medida, composto, ciclos
        case createdAt = "created_at"
        case updatedAt = "updated_at"
        case syncedAt = "synced_at"
    }

    public init(id: String, timeId: String, carroId: String,
                marca: String? = nil, modelo: String? = nil, medida: String? = nil,
                composto: Composto? = nil, ciclos: Int = 0,
                createdAt: Int64 = DB.nowMs(), updatedAt: Int64 = DB.nowMs(),
                syncedAt: Int64? = nil) {
        self.id = id; self.timeId = timeId; self.carroId = carroId
        self.marca = marca; self.modelo = modelo; self.medida = medida
        self.composto = composto; self.ciclos = ciclos
        self.createdAt = createdAt; self.updatedAt = updatedAt; self.syncedAt = syncedAt
    }
}

// MARK: - freios
// Cadastro próprio de itens de freio por carro (decisão Flávio 19/06/2026:
// "criar cadastro próprio igual pneu"). O `tipo` diz QUAL componente de freio
// (pastilha/disco/fluido) e espelha os códigos da área "Freios" do catálogo de
// consumíveis já aprovado (CatalogoConsumiveisCelta) — NÃO é inventado. No
// "Padrão do carro" aparece só o tipo + a marca; o detalhe mora aqui. Mesmo
// molde de `Pneu`: FK obrigatória pra `carros`, sincroniza pela sync_queue.
public struct Freio: Codable, FetchableRecord, PersistableRecord {
    public var id: String
    public var timeId: String
    public var carroId: String
    /// Componente de freio: "pastilhas" | "discos" | "fluido_freio".
    /// Espelha os códigos da área "Freios" de CatalogoConsumiveisCelta.
    public var tipo: String?
    /// Marca/modelo do item (texto livre) — ex "Cobreq Racing".
    public var marca: String?
    /// Especificação livre, opcional — ex "dianteira · cerâmica".
    public var especificacao: String?
    public var createdAt: Int64
    public var updatedAt: Int64
    public var syncedAt: Int64?

    public static let databaseTableName = "freios"
    enum CodingKeys: String, CodingKey {
        case id
        case timeId = "time_id"
        case carroId = "carro_id"
        case tipo, marca, especificacao
        case createdAt = "created_at"
        case updatedAt = "updated_at"
        case syncedAt = "synced_at"
    }

    public init(id: String, timeId: String, carroId: String,
                tipo: String? = nil, marca: String? = nil, especificacao: String? = nil,
                createdAt: Int64 = DB.nowMs(), updatedAt: Int64 = DB.nowMs(),
                syncedAt: Int64? = nil) {
        self.id = id; self.timeId = timeId; self.carroId = carroId
        self.tipo = tipo; self.marca = marca; self.especificacao = especificacao
        self.createdAt = createdAt; self.updatedAt = updatedAt; self.syncedAt = syncedAt
    }
}

// MARK: - eventos
public struct Evento: Codable, FetchableRecord, PersistableRecord {
    public var id: String
    public var timeId: String
    public var trackId: String?
    public var tipo: String?
    public var dataEvento: Int64
    public var status: String?
    /// MS-11.1: token único pra link público de vídeo. Vale o dia inteiro
    /// do evento (Q2.4). Quem tem o link consegue ver todos os streams
    /// do evento sem login.
    public var linkPublicoVideoToken: String?
    public var createdAt: Int64
    public var updatedAt: Int64
    public var syncedAt: Int64?

    public static let databaseTableName = "eventos"
    enum CodingKeys: String, CodingKey {
        case id
        case timeId = "time_id"
        case trackId = "track_id"
        case tipo
        case dataEvento = "data_evento"
        case status
        case linkPublicoVideoToken = "link_publico_video_token"
        case createdAt = "created_at"
        case updatedAt = "updated_at"
        case syncedAt = "synced_at"
    }

    public init(id: String, timeId: String, trackId: String? = nil, tipo: String? = nil,
                dataEvento: Int64, status: String? = "planejado",
                linkPublicoVideoToken: String? = nil,
                createdAt: Int64 = DB.nowMs(), updatedAt: Int64 = DB.nowMs(),
                syncedAt: Int64? = nil) {
        self.id = id; self.timeId = timeId; self.trackId = trackId; self.tipo = tipo
        self.dataEvento = dataEvento; self.status = status
        self.linkPublicoVideoToken = linkPublicoVideoToken
        self.createdAt = createdAt; self.updatedAt = updatedAt; self.syncedAt = syncedAt
    }
}

// MARK: - video_streams (MS-11.1)

/// Status canônico do stream de vídeo. Espelha o CHECK no Postgres.
public enum VideoStreamStatus: String, Codable, Sendable {
    case iniciando
    case aoVivo = "ao_vivo"
    case semSinal = "sem_sinal"
    case encerrado
    case falha
}

/// Transmissão de vídeo de um stint via Daily.co (1:1 com sessoes).
/// Persistido em `video_streams`. Decisões em rodadas 1+2 de 2026-05-11.
/// ADR-024 escolheu Daily.co como serviço.
public struct VideoStream: Codable, FetchableRecord, PersistableRecord {
    public var id: String
    public var timeId: String
    public var sessaoId: String
    public var dailyRoomUrl: String
    public var dailyRoomName: String
    public var status: String
    public var startedAt: Int64?
    public var endedAt: Int64?
    public var ultimaHeartbeat: Int64?
    public var bateriaInicio: Int?
    public var bateriaFim: Int?
    public var motivoEncerramento: String?
    public var createdAt: Int64
    public var updatedAt: Int64
    public var syncedAt: Int64?

    public static let databaseTableName = "video_streams"
    enum CodingKeys: String, CodingKey {
        case id
        case timeId = "time_id"
        case sessaoId = "sessao_id"
        case dailyRoomUrl = "daily_room_url"
        case dailyRoomName = "daily_room_name"
        case status
        case startedAt = "started_at"
        case endedAt = "ended_at"
        case ultimaHeartbeat = "ultima_heartbeat"
        case bateriaInicio = "bateria_inicio"
        case bateriaFim = "bateria_fim"
        case motivoEncerramento = "motivo_encerramento"
        case createdAt = "created_at"
        case updatedAt = "updated_at"
        case syncedAt = "synced_at"
    }

    public init(id: String, timeId: String, sessaoId: String,
                dailyRoomUrl: String, dailyRoomName: String,
                status: String = VideoStreamStatus.iniciando.rawValue,
                startedAt: Int64? = nil, endedAt: Int64? = nil,
                ultimaHeartbeat: Int64? = nil,
                bateriaInicio: Int? = nil, bateriaFim: Int? = nil,
                motivoEncerramento: String? = nil,
                createdAt: Int64 = DB.nowMs(), updatedAt: Int64 = DB.nowMs(),
                syncedAt: Int64? = nil) {
        self.id = id; self.timeId = timeId; self.sessaoId = sessaoId
        self.dailyRoomUrl = dailyRoomUrl; self.dailyRoomName = dailyRoomName
        self.status = status
        self.startedAt = startedAt; self.endedAt = endedAt
        self.ultimaHeartbeat = ultimaHeartbeat
        self.bateriaInicio = bateriaInicio; self.bateriaFim = bateriaFim
        self.motivoEncerramento = motivoEncerramento
        self.createdAt = createdAt; self.updatedAt = updatedAt; self.syncedAt = syncedAt
    }

    /// Indica que o stream parou de receber heartbeat há mais de N segundos.
    /// Caller passa now; helper retorna se há sinal recente. Útil pra UI
    /// do Command Box decidir se mostra última imagem congelada (Q16).
    public func hasSinalRecente(now: Int64 = DB.nowMs(), thresholdMs: Int64 = 10_000) -> Bool {
        guard let hb = ultimaHeartbeat else { return false }
        return (now - hb) < thresholdMs
    }
}

// MARK: - volta_video (F4 etapa 2)

/// Status canônico da triagem da volta gravada. Espelha o CHECK no Postgres.
public enum TriagemStatus: String, Codable, Sendable {
    case pendente
    case mantida
    case descartada
}

/// Volta indexada dentro da gravação Daily.co do stream.
/// Persistido em `volta_video`. F4 (registro em `docs/FRENTES_POS_MS4.md`).
/// 1:1 com `voltas` — cada volta vira uma row aqui via indexador
/// (F4.3) ao cruzar a linha de chegada durante o stream.
public struct VoltaVideo: Codable, FetchableRecord, PersistableRecord {
    public var id: String
    public var timeId: String
    public var videoStreamId: String
    public var voltaId: String
    /// Offset desde `video_streams.started_at` (ms) — onde a volta começa
    /// na gravação contínua.
    public var tInicioMs: Int
    /// Offset onde a volta termina (ms). Sempre > tInicioMs (CHECK no PG).
    public var tFimMs: Int
    public var triagemStatus: String
    public var triadaPor: String?
    public var triadaEm: Int64?
    public var createdAt: Int64
    public var updatedAt: Int64
    public var syncedAt: Int64?

    public static let databaseTableName = "volta_video"
    enum CodingKeys: String, CodingKey {
        case id
        case timeId = "time_id"
        case videoStreamId = "video_stream_id"
        case voltaId = "volta_id"
        case tInicioMs = "t_inicio_ms"
        case tFimMs = "t_fim_ms"
        case triagemStatus = "triagem_status"
        case triadaPor = "triada_por"
        case triadaEm = "triada_em"
        case createdAt = "created_at"
        case updatedAt = "updated_at"
        case syncedAt = "synced_at"
    }

    public init(id: String, timeId: String, videoStreamId: String,
                voltaId: String, tInicioMs: Int, tFimMs: Int,
                triagemStatus: String = TriagemStatus.pendente.rawValue,
                triadaPor: String? = nil, triadaEm: Int64? = nil,
                createdAt: Int64 = DB.nowMs(), updatedAt: Int64 = DB.nowMs(),
                syncedAt: Int64? = nil) {
        self.id = id; self.timeId = timeId
        self.videoStreamId = videoStreamId; self.voltaId = voltaId
        self.tInicioMs = tInicioMs; self.tFimMs = tFimMs
        self.triagemStatus = triagemStatus
        self.triadaPor = triadaPor; self.triadaEm = triadaEm
        self.createdAt = createdAt; self.updatedAt = updatedAt; self.syncedAt = syncedAt
    }

    /// Duração da volta dentro da gravação (ms). Sempre > 0.
    public var duracaoMs: Int { tFimMs - tInicioMs }

    /// Helper enum-safe pra ler o status sem string comparison no caller.
    public var status: TriagemStatus { TriagemStatus(rawValue: triagemStatus) ?? .pendente }

    /// True quando ainda precisa de decisão da triagem.
    public var precisaTriagem: Bool { status == .pendente }
}

// MARK: - pessoas + pessoa_papeis (F1 Fase A)

/// Papel canônico de uma Pessoa. Espelha o CHECK do Postgres.
/// Cada Pessoa pode ter N papéis simultâneos via `pessoa_papeis`.
public enum PapelPessoa: String, Codable, Sendable, CaseIterable {
    case piloto
    case passageiro
    case engenheiro
    case mecanico
    case coach
    case convidado
    case chefeEquipe = "chefe_equipe"

    /// Texto legível em português pra UI.
    public var legivel: String {
        switch self {
        case .piloto:       return "Piloto"
        case .passageiro:   return "Passageiro"
        case .engenheiro:   return "Engenheiro"
        case .mecanico:     return "Mecânico"
        case .coach:        return "Coach"
        case .convidado:    return "Convidado"
        case .chefeEquipe:  return "Chefe da equipe"
        }
    }
}

/// Entidade unificada de pessoa multi-papel (F1 Fase A — ainda vazia).
/// Substitui pilotos+passageiros na Fase B (futura migração de dados).
public struct Pessoa: Codable, FetchableRecord, PersistableRecord {
    public var id: String
    public var timeId: String
    public var nome: String
    public var userId: String?
    public var alturaCm: Int?
    public var pesoKg: Double?
    public var nascimento: Int64?
    public var createdAt: Int64
    public var updatedAt: Int64
    public var syncedAt: Int64?

    public static let databaseTableName = "pessoas"
    enum CodingKeys: String, CodingKey {
        case id
        case timeId = "time_id"
        case nome
        case userId = "user_id"
        case alturaCm = "altura_cm"
        case pesoKg = "peso_kg"
        case nascimento
        case createdAt = "created_at"
        case updatedAt = "updated_at"
        case syncedAt = "synced_at"
    }

    public init(id: String, timeId: String, nome: String,
                userId: String? = nil,
                alturaCm: Int? = nil, pesoKg: Double? = nil,
                nascimento: Int64? = nil,
                createdAt: Int64 = DB.nowMs(), updatedAt: Int64 = DB.nowMs(),
                syncedAt: Int64? = nil) {
        self.id = id; self.timeId = timeId; self.nome = nome
        self.userId = userId
        self.alturaCm = alturaCm; self.pesoKg = pesoKg
        self.nascimento = nascimento
        self.createdAt = createdAt; self.updatedAt = updatedAt; self.syncedAt = syncedAt
    }
}

/// Liga uma Pessoa a um Papel. Cada par (pessoa_id, papel) é único.
public struct PessoaPapel: Codable, FetchableRecord, PersistableRecord {
    public var pessoaId: String
    public var papel: String
    public var createdAt: Int64
    public var syncedAt: Int64?

    public static let databaseTableName = "pessoa_papeis"
    enum CodingKeys: String, CodingKey {
        case pessoaId = "pessoa_id"
        case papel
        case createdAt = "created_at"
        case syncedAt = "synced_at"
    }

    public init(pessoaId: String, papel: PapelPessoa,
                createdAt: Int64 = DB.nowMs(), syncedAt: Int64? = nil) {
        self.pessoaId = pessoaId
        self.papel = papel.rawValue
        self.createdAt = createdAt
        self.syncedAt = syncedAt
    }

    /// Helper enum-safe pra ler o papel sem string comparison no caller.
    public var papelEnum: PapelPessoa? { PapelPessoa(rawValue: papel) }
}

// MARK: - paradas e revezamento (auxiliares de Sessao)

/// Parada planejada no box dentro do StintPlan (MS-4.1).
/// Persistido como JSON em `sessoes.paradas_box`. Motivo aparece no Command Box
/// e na lista de checklist piscando na volta anterior (decisão Q7 + Q2.1).
public struct ParadaBox: Codable, Equatable, Hashable, Sendable {
    public let volta: Int
    public let motivo: String

    public init(volta: Int, motivo: String) {
        self.volta = volta
        self.motivo = motivo
    }
}

/// Turno de revezamento em eventos endurance (MS-4.4).
/// Persistido como JSON em `sessoes.pilotos_revezamento`. Nulo quando
/// o evento não é endurance (decisão Q8 + Q2.2).
public struct PilotoTurno: Codable, Equatable, Hashable, Sendable {
    public let pilotoId: String
    public let voltaInicio: Int
    public let voltaFim: Int

    public init(pilotoId: String, voltaInicio: Int, voltaFim: Int) {
        self.pilotoId = pilotoId
        self.voltaInicio = voltaInicio
        self.voltaFim = voltaFim
    }

    enum CodingKeys: String, CodingKey {
        case pilotoId = "piloto_id"
        case voltaInicio = "volta_inicio"
        case voltaFim = "volta_fim"
    }
}

// MARK: - sessoes
public struct Sessao: Codable, FetchableRecord, PersistableRecord {
    public var id: String
    public var timeId: String
    public var eventoId: String?
    public var carroId: String?
    public var pilotoId: String?
    public var configuracaoId: String?
    public var status: String?
    public var dataInicio: Int64?
    public var dataFim: Int64?
    public var voltasPlanejadas: Int?
    public var objetivo: String?
    public var pneuId: String?
    public var combustivelId: String?
    public var qtCombustivelLitros: Double?
    // ── MS-4.1 (v14) — novos campos pra StintPlan ──────────
    /// JSON serializado de `[ParadaBox]`. Use `paradasBox` getter pra decodificar.
    public var paradasBoxJson: String
    public var iaLigada: Bool
    public var mapaGhostLigado: Bool
    public var licaoId: String?
    public var canceladoEm: Int64?
    /// JSON serializado de `[PilotoTurno]?` (nil quando não é endurance).
    public var pilotosRevezamentoJson: String?
    public var convidadoId: String?
    // ───────────────────────────────────────────────────────
    public var createdAt: Int64
    public var updatedAt: Int64
    public var syncedAt: Int64?

    public static let databaseTableName = "sessoes"
    enum CodingKeys: String, CodingKey {
        case id
        case timeId = "time_id"
        case eventoId = "evento_id"
        case carroId = "carro_id"
        case pilotoId = "piloto_id"
        case configuracaoId = "configuracao_id"
        case status
        case dataInicio = "data_inicio"
        case dataFim = "data_fim"
        case voltasPlanejadas = "voltas_planejadas"
        case objetivo
        case pneuId = "pneu_id"
        case combustivelId = "combustivel_id"
        case qtCombustivelLitros = "qt_combustivel_litros"
        case paradasBoxJson = "paradas_box"
        case iaLigada = "ia_ligada"
        case mapaGhostLigado = "mapa_ghost_ligado"
        case licaoId = "licao_id"
        case canceladoEm = "cancelado_em"
        case pilotosRevezamentoJson = "pilotos_revezamento"
        case convidadoId = "convidado_id"
        case createdAt = "created_at"
        case updatedAt = "updated_at"
        case syncedAt = "synced_at"
    }

    public init(id: String, timeId: String, eventoId: String? = nil, carroId: String? = nil,
                pilotoId: String? = nil, configuracaoId: String? = nil,
                status: String? = "planejada", dataInicio: Int64? = nil, dataFim: Int64? = nil,
                voltasPlanejadas: Int? = nil, objetivo: String? = nil,
                pneuId: String? = nil, combustivelId: String? = nil,
                qtCombustivelLitros: Double? = nil,
                paradasBoxJson: String = "[]",
                iaLigada: Bool = false,
                mapaGhostLigado: Bool = false,
                licaoId: String? = nil,
                canceladoEm: Int64? = nil,
                pilotosRevezamentoJson: String? = nil,
                convidadoId: String? = nil,
                createdAt: Int64 = DB.nowMs(), updatedAt: Int64 = DB.nowMs(),
                syncedAt: Int64? = nil) {
        self.id = id; self.timeId = timeId; self.eventoId = eventoId
        self.carroId = carroId; self.pilotoId = pilotoId; self.configuracaoId = configuracaoId
        self.status = status; self.dataInicio = dataInicio; self.dataFim = dataFim
        self.voltasPlanejadas = voltasPlanejadas; self.objetivo = objetivo
        self.pneuId = pneuId; self.combustivelId = combustivelId
        self.qtCombustivelLitros = qtCombustivelLitros
        self.paradasBoxJson = paradasBoxJson
        self.iaLigada = iaLigada
        self.mapaGhostLigado = mapaGhostLigado
        self.licaoId = licaoId
        self.canceladoEm = canceladoEm
        self.pilotosRevezamentoJson = pilotosRevezamentoJson
        self.convidadoId = convidadoId
        self.createdAt = createdAt; self.updatedAt = updatedAt; self.syncedAt = syncedAt
    }

    // MARK: - JSON helpers (MS-4.1)

    /// Decodifica `paradasBoxJson` para `[ParadaBox]`. Retorna lista vazia se
    /// o JSON for inválido ou ausente (campo NOT NULL DEFAULT '[]').
    public var paradasBox: [ParadaBox] {
        guard let data = paradasBoxJson.data(using: .utf8),
              let lista = try? JSONDecoder().decode([ParadaBox].self, from: data) else {
            return []
        }
        return lista
    }

    /// Decodifica `pilotosRevezamentoJson` para `[PilotoTurno]?`. Retorna nil
    /// se o campo estiver nil ou se o JSON for inválido.
    public var pilotosRevezamento: [PilotoTurno]? {
        guard let json = pilotosRevezamentoJson,
              let data = json.data(using: .utf8),
              let lista = try? JSONDecoder().decode([PilotoTurno].self, from: data) else {
            return nil
        }
        return lista
    }

    /// Substitui a lista de paradas no campo JSON. Use no Repository
    /// antes de persistir.
    public mutating func setParadasBox(_ paradas: [ParadaBox]) {
        let encoder = JSONEncoder()
        encoder.outputFormatting = [.sortedKeys]
        if let data = try? encoder.encode(paradas),
           let json = String(data: data, encoding: .utf8) {
            self.paradasBoxJson = json
        }
    }

    /// Substitui a lista de turnos no campo JSON. Passar nil limpa o campo.
    public mutating func setPilotosRevezamento(_ turnos: [PilotoTurno]?) {
        guard let turnos = turnos else {
            self.pilotosRevezamentoJson = nil
            return
        }
        let encoder = JSONEncoder()
        encoder.outputFormatting = [.sortedKeys]
        if let data = try? encoder.encode(turnos),
           let json = String(data: data, encoding: .utf8) {
            self.pilotosRevezamentoJson = json
        }
    }
}

// MARK: - voltas
public struct Volta: Codable, FetchableRecord, PersistableRecord {
    public var id: String
    public var timeId: String
    public var sessaoId: String
    public var numero: Int
    public var tempoMs: Int?
    public var temposPorParcial: String?
    public var valida: Bool
    public var motivoInvalidacao: String?
    public var inicioAt: Int64?
    public var createdAt: Int64
    public var updatedAt: Int64
    public var syncedAt: Int64?

    public static let databaseTableName = "voltas"
    enum CodingKeys: String, CodingKey {
        case id
        case timeId = "time_id"
        case sessaoId = "sessao_id"
        case numero
        case tempoMs = "tempo_ms"
        case temposPorParcial = "tempos_por_parcial"
        case valida
        case motivoInvalidacao = "motivo_invalidacao"
        case inicioAt = "inicio_at"
        case createdAt = "created_at"
        case updatedAt = "updated_at"
        case syncedAt = "synced_at"
    }

    public init(id: String, timeId: String, sessaoId: String, numero: Int,
                tempoMs: Int? = nil, temposPorParcial: String? = nil, valida: Bool = true,
                motivoInvalidacao: String? = nil, inicioAt: Int64? = nil,
                createdAt: Int64 = DB.nowMs(), updatedAt: Int64 = DB.nowMs(),
                syncedAt: Int64? = nil) {
        self.id = id; self.timeId = timeId; self.sessaoId = sessaoId; self.numero = numero
        self.tempoMs = tempoMs; self.temposPorParcial = temposPorParcial; self.valida = valida
        self.motivoInvalidacao = motivoInvalidacao; self.inicioAt = inicioAt
        self.createdAt = createdAt; self.updatedAt = updatedAt; self.syncedAt = syncedAt
    }
}

// MARK: - segment_executions
public struct SegmentExecution: Codable, FetchableRecord, PersistableRecord {
    public var id: String
    public var timeId: String
    public var sessaoId: String
    public var voltaId: String
    public var segmentId: String?
    public var tempoMs: Int?
    public var velocidadeMax: Double?
    /// Vmin georef (MS-2.4): trio (kmh + x + y) do ponto onde a velocidade
    /// mínima foi observada nesta execução do trecho. Detector calcula em
    /// `DetectorSegmentEndEvent.velMinima` + `apexActual`; persistência
    /// entra em MS-2.5. Nullable — execuções pré-MS-2.5 ficam sem o trio.
    public var vminKmh: Double?
    public var vminX: Double?
    public var vminY: Double?
    public var createdAt: Int64
    public var syncedAt: Int64?

    public static let databaseTableName = "segment_executions"
    enum CodingKeys: String, CodingKey {
        case id
        case timeId = "time_id"
        case sessaoId = "sessao_id"
        case voltaId = "volta_id"
        case segmentId = "segment_id"
        case tempoMs = "tempo_ms"
        case velocidadeMax = "velocidade_max"
        case vminKmh = "vmin_kmh"
        case vminX = "vmin_x"
        case vminY = "vmin_y"
        case createdAt = "created_at"
        case syncedAt = "synced_at"
    }

    public init(id: String, timeId: String, sessaoId: String, voltaId: String,
                segmentId: String? = nil, tempoMs: Int? = nil, velocidadeMax: Double? = nil,
                vminKmh: Double? = nil, vminX: Double? = nil, vminY: Double? = nil,
                createdAt: Int64 = DB.nowMs(), syncedAt: Int64? = nil) {
        self.id = id; self.timeId = timeId; self.sessaoId = sessaoId; self.voltaId = voltaId
        self.segmentId = segmentId; self.tempoMs = tempoMs; self.velocidadeMax = velocidadeMax
        self.vminKmh = vminKmh; self.vminX = vminX; self.vminY = vminY
        self.createdAt = createdAt; self.syncedAt = syncedAt
    }
}

// MARK: - telemetry_samples (ADR-014: SEM synced_at)
public struct TelemetrySample: Codable, FetchableRecord, PersistableRecord {
    public var id: Int64?
    public var timeId: String
    public var sessaoId: String
    public var seq: Int
    public var t: Int64
    public var tMono: Double?
    public var payload: String
    public var uploadedAt: Int64?

    public static let databaseTableName = "telemetry_samples"
    enum CodingKeys: String, CodingKey {
        case id
        case timeId = "time_id"
        case sessaoId = "sessao_id"
        case seq, t
        case tMono = "t_mono"
        case payload
        case uploadedAt = "uploaded_at"
    }

    public init(id: Int64? = nil, timeId: String, sessaoId: String, seq: Int,
                t: Int64, tMono: Double? = nil, payload: String,
                uploadedAt: Int64? = nil) {
        self.id = id; self.timeId = timeId; self.sessaoId = sessaoId; self.seq = seq
        self.t = t; self.tMono = tMono; self.payload = payload
        self.uploadedAt = uploadedAt
    }

    public mutating func didInsert(_ inserted: InsertionSuccess) {
        id = inserted.rowID
    }
}

// MARK: - telemetry_samples_enriched (MS-2.7 PR B, ADR-014: SEM synced_at)
//
// Saída do KalmanINSGPS (PR A) persistida por sample. Estado 2D em
// frame local + heading compass + posSigma + flag sourceKalman.
// Append-only — nunca update/delete. Sync remoto por batch (volume
// proibitivo a 10 Hz contínuo).
public struct TelemetrySampleEnriched: Codable, FetchableRecord, PersistableRecord {
    public var id: Int64?
    public var timeId: String
    public var sessaoId: String
    public var seq: Int
    public var t: Int64
    public var tMono: Double?
    public var xM: Double
    public var yM: Double
    public var vxMps: Double
    public var vyMps: Double
    public var headingDeg: Double
    public var posSigmaM: Double
    public var sourceKalman: Bool
    public var uploadedAt: Int64?
    /// A-07: ms desde o último GPS update válido. Setado APENAS no
    /// sample que disparou reset de covariância (gap > 5s). NULL na
    /// esmagadora maioria das amostras. Usado pela UI pra mostrar
    /// aviso e pelo debrief pra filtrar runs com captura interrompida.
    /// Ver migration v9 e PR #117.
    public var gapDurationMs: Double?

    public static let databaseTableName = "telemetry_samples_enriched"
    enum CodingKeys: String, CodingKey {
        case id
        case timeId = "time_id"
        case sessaoId = "sessao_id"
        case seq, t
        case tMono = "t_mono"
        case xM = "x_m"
        case yM = "y_m"
        case vxMps = "vx_mps"
        case vyMps = "vy_mps"
        case headingDeg = "heading_deg"
        case posSigmaM = "pos_sigma_m"
        case sourceKalman = "source_kalman"
        case uploadedAt = "uploaded_at"
        case gapDurationMs = "gap_duration_ms"
    }

    public init(id: Int64? = nil, timeId: String, sessaoId: String, seq: Int,
                t: Int64, tMono: Double? = nil,
                xM: Double, yM: Double,
                vxMps: Double, vyMps: Double,
                headingDeg: Double, posSigmaM: Double,
                sourceKalman: Bool,
                uploadedAt: Int64? = nil,
                gapDurationMs: Double? = nil) {
        self.id = id; self.timeId = timeId; self.sessaoId = sessaoId; self.seq = seq
        self.t = t; self.tMono = tMono
        self.xM = xM; self.yM = yM
        self.vxMps = vxMps; self.vyMps = vyMps
        self.headingDeg = headingDeg; self.posSigmaM = posSigmaM
        self.sourceKalman = sourceKalman
        self.uploadedAt = uploadedAt
        self.gapDurationMs = gapDurationMs
    }

    public mutating func didInsert(_ inserted: InsertionSuccess) {
        id = inserted.rowID
    }
}

// MARK: - licoes (catálogo curado, GLOBAL — sem time_id)
public struct Licao: Codable, FetchableRecord, PersistableRecord, Equatable {
    public var id: String
    public var titulo: String
    public var descricao: String?
    public var categoria: String
    public var nivel: String
    public var fase: String?
    public var tipoCurva: String?
    public var sinaisRequeridos: String?  // JSON serializado pelo client
    public var ativa: Bool
    public var createdAt: Int64
    public var updatedAt: Int64
    public var syncedAt: Int64?

    public static let databaseTableName = "licoes"
    enum CodingKeys: String, CodingKey {
        case id, titulo, descricao, categoria, nivel, fase
        case tipoCurva = "tipo_curva"
        case sinaisRequeridos = "sinais_requeridos"
        case ativa
        case createdAt = "created_at"
        case updatedAt = "updated_at"
        case syncedAt = "synced_at"
    }

    public init(id: String, titulo: String, descricao: String? = nil,
                categoria: String, nivel: String, fase: String? = nil,
                tipoCurva: String? = nil, sinaisRequeridos: String? = nil,
                ativa: Bool = true,
                createdAt: Int64 = DB.nowMs(), updatedAt: Int64 = DB.nowMs(),
                syncedAt: Int64? = nil) {
        self.id = id; self.titulo = titulo; self.descricao = descricao
        self.categoria = categoria; self.nivel = nivel; self.fase = fase
        self.tipoCurva = tipoCurva; self.sinaisRequeridos = sinaisRequeridos
        self.ativa = ativa
        self.createdAt = createdAt; self.updatedAt = updatedAt; self.syncedAt = syncedAt
    }
}

// MARK: - pendencias_template (catálogo curado, GLOBAL)
public struct PendenciaTemplate: Codable, FetchableRecord, PersistableRecord, Equatable {
    public var id: String
    public var grupoId: String
    public var grupoTitulo: String
    public var grupoNum: String
    public var titulo: String
    public var observacao: String?
    public var obrigatorio: Bool
    public var ordem: Int
    /// Pendência consumível (óleo, gasolina): consome quantidade do estoque
    /// na hora de checar. v19 + 0024_iphone_sync_compat.
    public var ehConsumivel: Bool
    /// Unidade do consumível (litros, ml, unidade…). nil pra não-consumíveis.
    public var unidade: String?
    public var createdAt: Int64
    public var updatedAt: Int64
    public var syncedAt: Int64?

    public static let databaseTableName = "pendencias_template"
    enum CodingKeys: String, CodingKey {
        case id
        case grupoId = "grupo_id"
        case grupoTitulo = "grupo_titulo"
        case grupoNum = "grupo_num"
        case titulo, observacao, obrigatorio, ordem
        case ehConsumivel = "eh_consumivel"
        case unidade
        case createdAt = "created_at"
        case updatedAt = "updated_at"
        case syncedAt = "synced_at"
    }

    public init(id: String, grupoId: String, grupoTitulo: String, grupoNum: String,
                titulo: String, observacao: String? = nil,
                obrigatorio: Bool = false, ordem: Int,
                ehConsumivel: Bool = false, unidade: String? = nil,
                createdAt: Int64 = DB.nowMs(), updatedAt: Int64 = DB.nowMs(),
                syncedAt: Int64? = nil) {
        self.id = id
        self.grupoId = grupoId; self.grupoTitulo = grupoTitulo; self.grupoNum = grupoNum
        self.titulo = titulo; self.observacao = observacao
        self.obrigatorio = obrigatorio; self.ordem = ordem
        self.ehConsumivel = ehConsumivel; self.unidade = unidade
        self.createdAt = createdAt; self.updatedAt = updatedAt; self.syncedAt = syncedAt
    }
}

// MARK: - evento_pendencias (instâncias por evento)
public struct EventoPendencia: Codable, FetchableRecord, PersistableRecord, Equatable {
    public var id: String
    public var eventoId: String
    public var templateId: String
    public var checado: Bool
    public var checadoAt: Int64?
    public var nota: String?
    /// Quantidade consumida (litros de óleo, ml de fluido…). nil para
    /// pendências não-consumíveis. v19 + 0024_iphone_sync_compat.
    public var quantidade: Double?
    public var createdAt: Int64
    public var updatedAt: Int64
    public var syncedAt: Int64?

    public static let databaseTableName = "evento_pendencias"
    enum CodingKeys: String, CodingKey {
        case id
        case eventoId = "evento_id"
        case templateId = "template_id"
        case checado
        case checadoAt = "checado_at"
        case nota
        case quantidade
        case createdAt = "created_at"
        case updatedAt = "updated_at"
        case syncedAt = "synced_at"
    }

    public init(id: String, eventoId: String, templateId: String,
                checado: Bool = false, checadoAt: Int64? = nil, nota: String? = nil,
                quantidade: Double? = nil,
                createdAt: Int64 = DB.nowMs(), updatedAt: Int64 = DB.nowMs(),
                syncedAt: Int64? = nil) {
        self.id = id; self.eventoId = eventoId; self.templateId = templateId
        self.checado = checado; self.checadoAt = checadoAt; self.nota = nota
        self.quantidade = quantidade
        self.createdAt = createdAt; self.updatedAt = updatedAt; self.syncedAt = syncedAt
    }
}

// MARK: - evento_pendencias_extra (itens adicionais por evento — LOCAL-ONLY)
//
// Itens de pendência que o usuário INCLUI à mão pra um evento, fora do
// catálogo curado (`pendencias_template`). Vivem só no iPhone — NÃO
// sincronizam com a nuvem (não há `synced_at` e o repo nunca enfileira no
// SyncQueue). Isso mantém `evento_pendencias` (que sobe pra produção) intacta.
public struct EventoPendenciaExtra: Codable, FetchableRecord, PersistableRecord, Equatable {
    public var id: String
    public var eventoId: String
    public var grupoId: String
    public var grupoTitulo: String
    public var grupoNum: String
    public var titulo: String
    public var checado: Bool
    public var checadoAt: Int64?
    public var createdAt: Int64
    public var updatedAt: Int64

    public static let databaseTableName = "evento_pendencias_extra"
    enum CodingKeys: String, CodingKey {
        case id
        case eventoId = "evento_id"
        case grupoId = "grupo_id"
        case grupoTitulo = "grupo_titulo"
        case grupoNum = "grupo_num"
        case titulo, checado
        case checadoAt = "checado_at"
        case createdAt = "created_at"
        case updatedAt = "updated_at"
    }

    public init(id: String, eventoId: String, grupoId: String, grupoTitulo: String,
                grupoNum: String, titulo: String, checado: Bool = false,
                checadoAt: Int64? = nil, createdAt: Int64 = DB.nowMs(),
                updatedAt: Int64 = DB.nowMs()) {
        self.id = id; self.eventoId = eventoId
        self.grupoId = grupoId; self.grupoTitulo = grupoTitulo; self.grupoNum = grupoNum
        self.titulo = titulo; self.checado = checado; self.checadoAt = checadoAt
        self.createdAt = createdAt; self.updatedAt = updatedAt
    }
}

// MARK: - item_arquivado (Apagados / lixeira por entidade — LOCAL-ONLY)
//
// Pedido de Flávio 2026-06-14: poder apagar carros/pilotos/passageiros/
// combustível/lições do app, MAS guardar pra resgatar. Em vez de apagar de
// verdade (que tiraria da nuvem/produção, sem volta), apagar vira só um
// registro AQUI. As listas escondem os itens com id presente nesta tabela;
// resgatar = remover a linha. Vive só no iPhone (sem `synced_at`, nunca
// entra no SyncQueue) — o dado original fica intacto.
public struct ItemArquivado: Codable, FetchableRecord, PersistableRecord, Equatable, Identifiable {
    public var id: String
    public var entidade: String        // "carros"|"pilotos"|"passageiros"|"combustiveis"|"licoes"
    public var itemId: String          // id do registro escondido
    public var rotulo: String          // nome no momento do arquivamento (mostra em Apagados)
    public var arquivadoEm: Int64

    public static let databaseTableName = "item_arquivado"
    enum CodingKeys: String, CodingKey {
        case id, entidade
        case itemId = "item_id"
        case rotulo
        case arquivadoEm = "arquivado_em"
    }

    public init(id: String = UUID().uuidString, entidade: String, itemId: String,
                rotulo: String = "", arquivadoEm: Int64 = DB.nowMs()) {
        self.id = id; self.entidade = entidade; self.itemId = itemId
        self.rotulo = rotulo; self.arquivadoEm = arquivadoEm
    }

    // MARK: - Helpers (operam direto no db, dentro de uma transação)

    /// Esconde um item: cria (ou atualiza) o registro de arquivamento.
    /// Idempotente — re-arquivar o mesmo item só renova rótulo/data.
    public static func arquivar(_ db: Database, entidade: String, itemId: String, rotulo: String) throws {
        try db.execute(sql: """
            INSERT INTO item_arquivado (id, entidade, item_id, rotulo, arquivado_em)
            VALUES (?, ?, ?, ?, ?)
            ON CONFLICT(entidade, item_id) DO UPDATE SET
                rotulo = excluded.rotulo, arquivado_em = excluded.arquivado_em;
        """, arguments: [UUID().uuidString, entidade, itemId, rotulo, DB.nowMs()])
    }

    /// Resgata um item: remove o registro de arquivamento.
    public static func restaurar(_ db: Database, entidade: String, itemId: String) throws {
        try db.execute(sql: "DELETE FROM item_arquivado WHERE entidade = ? AND item_id = ?;",
                       arguments: [entidade, itemId])
    }

    /// IDs escondidos de uma entidade (pra filtrar as listas).
    public static func idsArquivados(_ db: Database, entidade: String) throws -> Set<String> {
        let ids = try String.fetchAll(db, sql: "SELECT item_id FROM item_arquivado WHERE entidade = ?;",
                                      arguments: [entidade])
        return Set(ids)
    }

    /// Itens escondidos de uma entidade, mais recentes primeiro.
    public static func listar(_ db: Database, entidade: String) throws -> [ItemArquivado] {
        try ItemArquivado
            .filter(Column("entidade") == entidade)
            .order(Column("arquivado_em").desc)
            .fetchAll(db)
    }

    /// Cláusula `NOT IN` reusável que esconde os arquivados de uma entidade.
    /// Use com `.filter(sql: ItemArquivado.notInClause("carros"))`. A entidade
    /// é sempre uma constante do app (não entra input de usuário aqui).
    public static func notInClause(_ entidade: String) -> String {
        "id NOT IN (SELECT item_id FROM item_arquivado WHERE entidade = '\(entidade)')"
    }
}

// MARK: - estoque_item (estoque geral + por carro, unificado — LOCAL-ONLY)
//
// Item de estoque unificado do desenho aprovado em 2026-06-14. Pode ser do
// "estoque geral" (escopo = "geral") ou de um carro (escopo = carroId).
// Guarda a riqueza nova: item/ferramenta, bloco, categoria (obrig/desej),
// especificação e como conta a quantidade (simples/embalagem/conjunto).
// Vive só no iPhone — NÃO sincroniza (sem `synced_at`, o repo nunca enfileira
// no SyncQueue). Mantém o estoque do carro existente (`pecas`, que sobe pra
// produção) intacto.
public struct EstoqueItem: Codable, FetchableRecord, PersistableRecord, Equatable, Identifiable {
    public var id: String
    public var timeId: String
    public var escopo: String          // "geral" ou carroId
    public var kind: String            // "item" | "ferramenta"
    public var grupoId: String
    public var grupoTitulo: String
    public var grupoNum: String
    public var nome: String
    public var especificacao: String?
    public var categoria: String       // "obrig" | "desej"
    public var contagem: String        // "simples" | "embalagem" | "conjunto"
    public var quantidade: Int
    public var volume: Double?
    public var unidade: String?
    public var embalagens: Int?
    public var partesJson: String?
    public var fotoUrl: String?
    public var createdAt: Int64
    public var updatedAt: Int64
    /// Marca a sincronização com a nuvem (nil = pendente de envio). A partir de
    /// 2026-06-14 o estoque é UNIFICADO e SINCRONIZA (backup na nuvem).
    public var syncedAt: Int64?

    public static let databaseTableName = "estoque_item"
    enum CodingKeys: String, CodingKey {
        case id
        case timeId = "time_id"
        case escopo, kind
        case grupoId = "grupo_id"
        case grupoTitulo = "grupo_titulo"
        case grupoNum = "grupo_num"
        case nome, especificacao, categoria, contagem, quantidade, volume, unidade, embalagens
        case partesJson = "partes_json"
        case fotoUrl = "foto_url"
        case createdAt = "created_at"
        case updatedAt = "updated_at"
        case syncedAt = "synced_at"
    }

    public init(id: String = UUID().uuidString, timeId: String, escopo: String = "geral",
                kind: String = "item", grupoId: String, grupoTitulo: String, grupoNum: String,
                nome: String, especificacao: String? = nil, categoria: String = "obrig",
                contagem: String = "simples", quantidade: Int = 1, volume: Double? = nil,
                unidade: String? = nil, embalagens: Int? = nil, partesJson: String? = nil,
                fotoUrl: String? = nil, createdAt: Int64 = DB.nowMs(), updatedAt: Int64 = DB.nowMs(),
                syncedAt: Int64? = nil) {
        self.id = id; self.timeId = timeId; self.escopo = escopo; self.kind = kind
        self.grupoId = grupoId; self.grupoTitulo = grupoTitulo; self.grupoNum = grupoNum
        self.nome = nome; self.especificacao = especificacao; self.categoria = categoria
        self.contagem = contagem; self.quantidade = quantidade; self.volume = volume
        self.unidade = unidade; self.embalagens = embalagens; self.partesJson = partesJson
        self.fotoUrl = fotoUrl; self.createdAt = createdAt; self.updatedAt = updatedAt
        self.syncedAt = syncedAt
    }

    /// Alvo do "peguei": quantas unidades efetivas a levar.
    public var alvo: Int {
        switch contagem {
        case "embalagem": return max(1, embalagens ?? 1)
        case "conjunto":  return EstoqueItem.somaPartes(partesJson)
        default:          return max(1, quantidade)
        }
    }

    /// Peça do conjunto (ex.: Aro 15 ×4). Serializada em `partes_json`.
    public struct Parte: Codable, Equatable, Identifiable {
        public var nome: String
        public var qtd: Int
        public var id: String { nome }
        public init(nome: String, qtd: Int) { self.nome = nome; self.qtd = qtd }
    }

    public static func somaPartes(_ json: String?) -> Int {
        let partes = decodePartes(json)
        let s = partes.reduce(0) { $0 + max(0, $1.qtd) }
        return max(1, s)
    }

    public static func decodePartes(_ json: String?) -> [Parte] {
        guard let json, let data = json.data(using: .utf8),
              let arr = try? JSONDecoder().decode([Parte].self, from: data) else { return [] }
        return arr
    }

    public static func encodePartes(_ partes: [Parte]) -> String? {
        guard !partes.isEmpty, let data = try? JSONEncoder().encode(partes) else { return nil }
        return String(data: data, encoding: .utf8)
    }
}

// ════════════════════════════════════════════════════════════════════════
// CHECKLIST DE PISTA (v35) — lista padrão editável de checagens de SAÍDA e
// CHEGADA do carro. Itens podem ser desativados (ativo=false), nunca apagados
// do padrão. Responsável = papel (piloto|chefe_equipe|engenheiro|mecanico).
// É o que aparece no Command Box (só os pendentes, obrigatório em cima).
// ════════════════════════════════════════════════════════════════════════
public struct ChecklistItem: Codable, FetchableRecord, PersistableRecord, Equatable, Identifiable {
    public var id: String
    public var timeId: String
    public var momento: String        // "saida" | "chegada"
    public var nome: String
    public var papel: String          // responsável (referência)
    public var obrigatorio: Bool
    public var ativo: Bool            // false = desativado (some da lista, mas não é apagado)
    public var ordem: Int
    public var createdAt: Int64
    public var updatedAt: Int64
    public var syncedAt: Int64?

    public static let databaseTableName = "checklist_item"
    enum CodingKeys: String, CodingKey {
        case id
        case timeId = "time_id"
        case momento, nome, papel, obrigatorio, ativo, ordem
        case createdAt = "created_at"
        case updatedAt = "updated_at"
        case syncedAt = "synced_at"
    }
    public init(id: String = UUID().uuidString, timeId: String, momento: String, nome: String,
                papel: String, obrigatorio: Bool = true, ativo: Bool = true, ordem: Int = 0,
                createdAt: Int64 = DB.nowMs(), updatedAt: Int64 = DB.nowMs(), syncedAt: Int64? = nil) {
        self.id = id; self.timeId = timeId; self.momento = momento; self.nome = nome
        self.papel = papel; self.obrigatorio = obrigatorio; self.ativo = ativo; self.ordem = ordem
        self.createdAt = createdAt; self.updatedAt = updatedAt; self.syncedAt = syncedAt
    }
}

/// Estado do tique de um item POR EVENTO (quem já fez o quê na corrida do dia).
public struct ChecklistTique: Codable, FetchableRecord, PersistableRecord, Equatable, Identifiable {
    public var id: String
    public var timeId: String
    public var eventoId: String
    public var itemId: String
    public var checado: Bool
    public var checadoPor: String?       // pessoa que ticou
    public var checadoPapel: String?     // papel de quem ticou
    public var checadoAt: Int64?
    public var updatedAt: Int64
    public var syncedAt: Int64?

    public static let databaseTableName = "checklist_tique"
    enum CodingKeys: String, CodingKey {
        case id
        case timeId = "time_id"
        case eventoId = "evento_id"
        case itemId = "item_id"
        case checado
        case checadoPor = "checado_por"
        case checadoPapel = "checado_papel"
        case checadoAt = "checado_at"
        case updatedAt = "updated_at"
        case syncedAt = "synced_at"
    }
    public init(id: String = UUID().uuidString, timeId: String, eventoId: String, itemId: String,
                checado: Bool = false, checadoPor: String? = nil, checadoPapel: String? = nil,
                checadoAt: Int64? = nil, updatedAt: Int64 = DB.nowMs(), syncedAt: Int64? = nil) {
        self.id = id; self.timeId = timeId; self.eventoId = eventoId; self.itemId = itemId
        self.checado = checado; self.checadoPor = checadoPor; self.checadoPapel = checadoPapel
        self.checadoAt = checadoAt; self.updatedAt = updatedAt; self.syncedAt = syncedAt
    }
}

// MARK: - evento_pendencia_pegou (quantos já "peguei" por evento — LOCAL-ONLY)
//
// A posse mora no estoque; o "peguei" (quantos já separei pra ESTE evento) é
// por evento. LOCAL-ONLY (sem `synced_at`; nunca enfileira no SyncQueue), pra
// não tocar `evento_pendencias` (que sobe pra produção).
public struct EventoPendenciaPegou: Codable, FetchableRecord, PersistableRecord, Equatable, Identifiable {
    public var id: String              // "<evento_id>|<item_id>"
    public var eventoId: String
    public var itemId: String
    public var pegou: Int
    public var updatedAt: Int64

    public static let databaseTableName = "evento_pendencia_pegou"
    enum CodingKeys: String, CodingKey {
        case id
        case eventoId = "evento_id"
        case itemId = "item_id"
        case pegou
        case updatedAt = "updated_at"
    }

    public init(eventoId: String, itemId: String, pegou: Int = 0, updatedAt: Int64 = DB.nowMs()) {
        self.id = "\(eventoId)|\(itemId)"
        self.eventoId = eventoId; self.itemId = itemId; self.pegou = pegou; self.updatedAt = updatedAt
    }
}
