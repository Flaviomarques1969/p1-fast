// ═══════════════════════════════════════════════════════════
// PullExecutor — orquestra catch-up sync via Edge Function `pull`
// ═══════════════════════════════════════════════════════════
// Sprint 1A.6 — fecha o loop do sub-prompt E.
//
// Fluxo:
//   1. Lê cursors atuais (PullCursor.get) das tabelas pedidas
//   2. Monta PullRequest { tables, since: { table → cursor } }
//   3. transport.pull(request) — devolve rows + max_updated_at por tabela
//   4. Pra cada tabela: aplica UPSERT das rows no GRDB local
//   5. Atualiza cursors (PullCursor.set com max_updated_at)
//   6. Se has_more: cliente chama de novo (loop externo)
//
// Lógica pura — não conhece URLSession. Recebe PullTransport injetado
// pelo p1fast-ios (sub-prompt C). Smoke testa com mock.

import Foundation
import GRDB

// ─── Shapes alinhados ao Edge Function `pull` ────────────
public struct PullRequest: Codable {
    public let tables: [String]
    public let since: [String: Int64]   // table_name → ms_epoch

    public init(tables: [String], since: [String: Int64]) {
        self.tables = tables
        self.since = since
    }
}

public struct PullResponse: Codable {
    public let rows: [String: [PullRow]]               // table_name → rows
    public let max_updated_at: [String: Int64]         // table_name → cursor
    public let has_more: [String: Bool]?               // table_name → bool

    public init(rows: [String: [PullRow]], max_updated_at: [String: Int64], has_more: [String: Bool]? = nil) {
        self.rows = rows
        self.max_updated_at = max_updated_at
        self.has_more = has_more
    }
}

/// Row genérica do pull — chave/valor JSON. Cada repositório decide
/// como mapear pra seu modelo Codable (PullExecutor só faz UPSERT raw).
public struct PullRow: Codable, Equatable {
    public let id: String
    public let updatedAtMs: Int64
    public let payload: [String: AnyCodable]

    public init(id: String, updatedAtMs: Int64, payload: [String: AnyCodable]) {
        self.id = id
        self.updatedAtMs = updatedAtMs
        self.payload = payload
    }

    enum CodingKeys: String, CodingKey {
        case id
        case updatedAtMs = "updated_at_ms"
        case payload
    }

    /// Decodifica de uma row crua do Postgres (com `id` + `updated_at` ISO + outros campos).
    /// Server (PostgREST) serializa `timestamptz` como ISO 8601 e `date` como ISO date —
    /// SQLite local guarda tudo em INTEGER (ms epoch). Convertemos no decode pra
    /// evitar inserir TEXT em coluna INTEGER (loose typing aceita silenciosamente
    /// e quebra leituras seguintes via GRDB).
    public init(from decoder: Decoder) throws {
        let c = try decoder.container(keyedBy: DynamicCodingKey.self)
        var idStr: String?
        var updatedAtMs: Int64?
        var fields: [String: AnyCodable] = [:]

        for key in c.allKeys {
            let name = key.stringValue
            if name == "id" {
                idStr = try c.decode(String.self, forKey: key)
                continue
            }
            // Campos timestamp/date: ISO string → Int64 ms. Mesma whitelist
            // do Edge Function `coerceTimestamps` (sufixo `_at`, prefixo
            // `data_`, exato `nascimento`).
            if Self.isTimestampField(name) {
                if let s = try? c.decode(String.self, forKey: key),
                   let ms = Self.parseIsoMs(s, dataSemHoraLocal: name != "nascimento") {
                    fields[name] = AnyCodable(ms)
                    if name == "updated_at" { updatedAtMs = ms }
                    continue
                }
                // Fallback: server pode mandar Int direto em testes ou se o
                // shape mudar. Mantém como Int64 sem conversão.
                if let v = try? c.decode(Int64.self, forKey: key) {
                    fields[name] = AnyCodable(v)
                    if name == "updated_at" { updatedAtMs = v }
                    continue
                }
                // Não reconheceu — pula (não vale gravar string inválida).
                continue
            }
            if let v = try? c.decode(String.self, forKey: key) {
                fields[name] = AnyCodable(v)
            } else if let v = try? c.decode(Int64.self, forKey: key) {
                fields[name] = AnyCodable(v)
            } else if let v = try? c.decode(Double.self, forKey: key) {
                fields[name] = AnyCodable(v)
            } else if let v = try? c.decode(Bool.self, forKey: key) {
                fields[name] = AnyCodable(v)
            } else if let v = try? c.decode(ValorJSON.self, forKey: key) {
                // Objeto/lista JSON (coluna jsonb da nuvem) vira TEXTO marcado.
                // Só é gravado nas colunas de `PullTabelas.jsonQueChegaComoObjeto`
                // (31/10/2026: voltas.tempos_por_parcial da volta sozinha); nas
                // demais segue ignorado, como sempre foi.
                switch v {
                case .objeto, .lista:
                    if let t = v.textoJSON { fields[name] = AnyCodable(JSONAninhado(texto: t)) }
                default: break
                }
            }
            // null não entra (a coluna local fica como está).
        }

        guard let id = idStr else {
            throw DecodingError.dataCorrupted(.init(codingPath: c.codingPath, debugDescription: "row sem id"))
        }
        self.id = id
        self.updatedAtMs = updatedAtMs ?? 0
        self.payload = fields
    }

    static func isTimestampField(_ name: String) -> Bool {
        return name.hasSuffix("_at") || name.hasPrefix("data_") || name == "nascimento"
    }

    public func encode(to encoder: Encoder) throws {
        var c = encoder.container(keyedBy: DynamicCodingKey.self)
        try c.encode(id, forKey: DynamicCodingKey(stringValue: "id")!)
        try c.encode(updatedAtMs, forKey: DynamicCodingKey(stringValue: "updated_at_ms")!)
        for (k, v) in payload {
            try c.encode(v, forKey: DynamicCodingKey(stringValue: k)!)
        }
    }

    private static let isoFormatter: ISO8601DateFormatter = {
        let f = ISO8601DateFormatter()
        f.formatOptions = [.withInternetDateTime, .withFractionalSeconds]
        return f
    }()

    static func parseIsoMs(_ iso: String, dataSemHoraLocal: Bool = false) -> Int64? {
        if let d = isoFormatter.date(from: iso) {
            return Int64(d.timeIntervalSince1970 * 1000)
        }
        // Fallback sem fractional seconds.
        let f = ISO8601DateFormatter()
        f.formatOptions = [.withInternetDateTime]
        if let d = f.date(from: iso) {
            return Int64(d.timeIntervalSince1970 * 1000)
        }
        // Date-only (postgres `date` → "2010-02-09"), na convenção em que o
        // app grava cada campo:
        //   - `nascimento`: meia-noite UTC (toEpochUtcMidnight dos cadastros);
        //   - demais (`data_evento`, `data_fim` do evento): meia-noite LOCAL —
        //     medido no iPhone em 09/10/2026: 2026-06-20 gravado como 03:00 UTC.
        //     Ler como UTC jogava o evento para o dia anterior.
        let dateOnly = ISO8601DateFormatter()
        dateOnly.formatOptions = [.withFullDate]
        dateOnly.timeZone = dataSemHoraLocal ? TimeZone.current : TimeZone(secondsFromGMT: 0)
        if let d = dateOnly.date(from: iso) {
            return Int64(d.timeIntervalSince1970 * 1000)
        }
        return nil
    }
}

private struct DynamicCodingKey: CodingKey {
    var stringValue: String
    var intValue: Int? { nil }
    init?(stringValue: String) { self.stringValue = stringValue }
    init?(intValue: Int) { return nil }
}

public protocol PullTransport {
    func pull(_ request: PullRequest) throws -> PullResponse
}

// ─── PullOutcome ─────────────────────────────────────────
public struct PullOutcome: Equatable {
    public let tables: [String]
    public let totalRowsApplied: Int
    public let cursorsAdvanced: Int
    public let tablesWithMore: [String]
    /// Tabelas que não puderam ser gravadas neste ciclo (tabela → erro).
    /// O cursor delas NÃO avança — o próximo ciclo tenta de novo.
    public let tablesWithError: [String: String]

    public init(tables: [String], totalRowsApplied: Int, cursorsAdvanced: Int, tablesWithMore: [String],
                tablesWithError: [String: String] = [:]) {
        self.tables = tables
        self.totalRowsApplied = totalRowsApplied
        self.cursorsAdvanced = cursorsAdvanced
        self.tablesWithMore = tablesWithMore
        self.tablesWithError = tablesWithError
    }
}

// ─── Tabelas que o app lê da nuvem ───────────────────────
/// Lista ÚNICA das tabelas que o app pede à função `pull` (o SyncCoordinator
/// usa esta). Cada uma TEM que estar na whitelist da função
/// (`supabase/functions/pull/index.ts`, TEAM_TABLES) — senão a função
/// recusa o pedido INTEIRO com 400 e nada desce. A prova PULL-CONTRATO do
/// smoke lê as duas fontes e reprova se divergirem.
///
/// Ficam de fora (09/10/2026, medido no iPhone e na nuvem):
///   - times, usuarios_time, licoes, pendencias_template, evento_pendencias:
///     a função nunca serviu (o pedido com elas dava 400 desde 03/05/2026 —
///     por isso nenhum celular jamais recebeu nada da nuvem);
///   - catálogo da pista (tracks, track_layouts, track_segments, marcos):
///     o mapa de curvas do celular é diferente do da nuvem (12 × 8 curvas,
///     ids diferentes); puxar criaria um 2º traçado de Brasília no celular.
///     Entra quando o catálogo da nuvem for o mesmo do celular.
public enum PullTabelas {
    public static let doApp: [String] = [
        "retas_especiais",
        "carros", "configuracoes", "pilotos", "passageiros", "pneus", "combustiveis",
        "eventos", "sessoes", "voltas", "segment_executions",
        "mensagens", "trofeus_ganhos",
        "estoque_item",
        // Fase 1 multi-aparelho: equipe + checklist passam a vir da nuvem, pra
        // todos os celulares verem a mesma equipe e as mesmas marcações.
        "equipe_membros", "stint_check", "dia_check",
        // Regulagens (09/10/2026): desempenho de cada versão. Fica DEPOIS de
        // `configuracoes` — o banco local exige a versão antes do desempenho.
        "regulagem_avaliacoes",
    ]

    /// Dado de pista gravado pelo celular — ADR-003: o SQLite local é a fonte
    /// da verdade da sessão. A nuvem só ACRESCENTA o que este celular não tem;
    /// nunca sobrescreve linha que ele já tem. Medido em 09/10/2026: a cópia
    /// da nuvem dessas linhas está incompleta (46 sessões carimbadas em massa
    /// em 23/06 00:06, sem as paradas de box gravadas no celular) — aplicar a
    /// nuvem apagaria dado real.
    public static let soAcrescenta: Set<String> = [
        "sessoes", "voltas", "segment_executions", "mensagens", "trofeus_ganhos",
    ]

    /// Colunas jsonb ("tabela.coluna") em que o OBJETO que vem da nuvem é
    /// gravado no celular como texto JSON. Fora desta lista, objeto/lista da
    /// nuvem segue ignorado (como sempre foi). Medido no ar em 31/10/2026 (só
    /// leitura): voltas.tempos_por_parcial = 5 objetos (as voltas da volta
    /// sozinha) + 139 vazias. sessoes.paradas_box tem 14 listas na nuvem e
    /// fica DE FORA de propósito: a parada de box do celular manda (PULLEX-14).
    public static let jsonQueChegaComoObjeto: Set<String> = [
        "voltas.tempos_por_parcial",
    ]

    /// Exceção ao só-acrescenta: volta que a NUVEM criou (volta sozinha) é
    /// dela — quando ela reescreve o "onde perdeu" (chegou outra gravação da
    /// mesma sessão e a volta ideal mudou), o celular recebe a versão nova.
    /// Vale só quando a linha da nuvem é da volta sozinha E a do celular não
    /// tem outro conteúdo (vazio ou também da volta sozinha). Volta gravada
    /// pelo celular nunca é sobrescrita.
    static func nuvemReescreveAPropria(_ db: Database, table: String, idLocal: String, row: PullRow) throws -> Bool {
        guard table == "voltas",
              let novo = row.payload["tempos_por_parcial"]?.value as? JSONAninhado,
              OndePerdeu.eDaNuvem(novo.texto) else { return false }
        let local = try String.fetchOne(db, sql: "SELECT tempos_por_parcial FROM voltas WHERE id = ?", arguments: [idLocal])
        guard let local, !local.isEmpty else { return true }
        return OndePerdeu.eDaNuvem(local)
    }
}

// ─── PullExecutor ────────────────────────────────────────
public enum PullExecutor {
    /// Roda 1 ciclo de pull pra um conjunto de tabelas.
    /// - Returns: outcome com contagem de rows aplicadas e tabelas que ainda têm mais.
    /// O caller deve re-chamar até `tablesWithMore.isEmpty` pra esgotar.
    /// - Parameter soAcrescenta: tabelas em que a nuvem só insere linha que
    ///   falta e nunca sobrescreve a local (o app passa `PullTabelas.soAcrescenta`).
    public static func runOnce(
        _ queue: DatabaseQueue,
        tables: [String],
        transport: PullTransport,
        soAcrescenta: Set<String> = []
    ) throws -> PullOutcome {
        // 1. Lê cursors atuais
        let since: [String: Int64] = try queue.read { db in
            var out: [String: Int64] = [:]
            for t in tables {
                out[t] = try PullCursor.get(db, tableName: t)
            }
            return out
        }

        // 2. Chama transport
        let request = PullRequest(tables: tables, since: since)
        let response = try transport.pull(request)

        // 3. Aplica rows (UPSERT por id) + atualiza cursors — UMA transação
        // por tabela, na ordem pedida (pai antes do filho). Erro numa tabela
        // desfaz só ela e não segura as outras (antes, uma linha ruim
        // derrubava o ciclo inteiro e nenhum cursor andava).
        var totalApplied = 0
        var cursorsAdvanced = 0
        var withMore: [String] = []
        var withError: [String: String] = [:]
        let alvosDeId = try queue.read { db in try tabelasComIdTexto(db) }

        for table in tables {
            let rows = response.rows[table] ?? []
            do {
                let (aplicadas, avancou) = try queue.write { db -> (Int, Bool) in
                    var n = 0
                    for row in rows where try upsert(db, table: table, row: row, alvosDeId: alvosDeId,
                                                     soAcrescenta: soAcrescenta.contains(table)) {
                        n += 1
                    }
                    // Atualiza cursor se tem max_updated_at e é maior que o atual
                    if let newCursor = response.max_updated_at[table],
                       newCursor > (since[table] ?? 0) {
                        try PullCursor.set(db, tableName: table, lastSyncAt: newCursor)
                        return (n, true)
                    }
                    return (n, false)
                }
                totalApplied += aplicadas
                if avancou { cursorsAdvanced += 1 }
                if response.has_more?[table] == true {
                    withMore.append(table)
                }
            } catch {
                withError[table] = "\(error)"
            }
        }

        return PullOutcome(
            tables: tables,
            totalRowsApplied: totalApplied,
            cursorsAdvanced: cursorsAdvanced,
            tablesWithMore: withMore,
            tablesWithError: withError
        )
    }

    // MARK: - UPSERT raw

    /// UPSERT genérico — gera SQL `INSERT ... ON CONFLICT(id) DO UPDATE SET ...`.
    /// Marca `synced_at = now` automaticamente (row veio do server, está sincronizada).
    /// - Returns: false quando a linha foi deixada como está (edição local
    ///   ainda não enviada à nuvem).
    ///
    /// Regras (09/10/2026, medidas com o banco real do iPhone + a nuvem):
    ///   1. id em MAIÚSCULA × minúscula: o Swift gera `UUID().uuidString` em
    ///      maiúsculas e o Postgres devolve minúsculas. A linha que já existe
    ///      no celular é a mesma — grava no id LOCAL (sem isso, cada carro,
    ///      sessão e volta do celular viraria uma cópia). O mesmo vale para os
    ///      vínculos (`carro_id`, `sessao_id`…): apontam para a forma local.
    ///   2. Coluna que só existe na nuvem é ignorada (antes derrubava o ciclo).
    ///      Data em texto (ISO) que chega para coluna local INTEGER vira ms —
    ///      pelo TIPO da coluna, não pelo nome (`cancelado_em`, `enviada_em`,
    ///      `ganho_em` são data na nuvem; `feito_em` é número).
    ///   3. Linha com alteração local na fila de envio não é sobrescrita: a
    ///      edição do celular sobe primeiro e a nuvem devolve depois.
    ///   4. Linha local mais nova que a da nuvem (updated_at) fica como está.
    ///   5. `soAcrescenta`: linha que o celular já tem nunca é sobrescrita.
    private static func upsert(_ db: Database, table: String, row: PullRow, alvosDeId: [String],
                               soAcrescenta: Bool) throws -> Bool {
        let colunasLocais = try colunas(db, table)
        let idExistente = try formaLocal(db, row.id, em: [(table, "id")])
        let idLocal = idExistente ?? row.id
        if try temEnvioPendente(db, table: table, id: row.id) { return false }
        if let idExistente {
            if soAcrescenta,
               !(try PullTabelas.nuvemReescreveAPropria(db, table: table, idLocal: idExistente, row: row)) {
                return false
            }
            if colunasLocais["updated_at"] != nil, row.updatedAtMs > 0,
               let localMs = try Int64.fetchOne(db, sql: "SELECT updated_at FROM \(table) WHERE id = ?",
                                                arguments: [idExistente]),
               localMs > row.updatedAtMs {
                return false
            }
        }

        var vinculos: [String: (String, String)] = [:]   // coluna → (tabela, coluna) referenciada
        for fk in try Row.fetchAll(db, sql: "PRAGMA foreign_key_list(\(table))") {
            let de: String = fk["from"]
            vinculos[de] = (fk["table"], (fk["to"] as String?) ?? "id")
        }

        // Coleta colunas + valores. `id` sempre presente; outros vêm do payload.
        var columns: [String] = ["id"]
        var values: [DatabaseValueConvertible] = [idLocal]

        for (k, v) in row.payload where colunasLocais[k] != nil {
            if v.value is JSONAninhado, !PullTabelas.jsonQueChegaComoObjeto.contains("\(table).\(k)") { continue }
            var valor = toDatabaseValue(v.value)
            if let s = v.value as? String, colunasLocais[k] == "INTEGER",
               let ms = PullRow.parseIsoMs(s, dataSemHoraLocal: true) {
                valor = ms
            }
            if let s = v.value as? String, pareceUUID(s) {
                if let (refTabela, refColuna) = vinculos[k] {
                    valor = try formaLocal(db, s, em: [(refTabela, refColuna)]) ?? s
                } else if k.hasSuffix("_id") {
                    // Vínculo sem FK declarada (evento_id, sessao_id, pneu_id…):
                    // UUID é único no banco todo — procura a forma local em
                    // qualquer tabela com id texto.
                    valor = try formaLocal(db, s, em: alvosDeId.map { ($0, "id") }) ?? s
                }
            }
            // `times` não desce da nuvem (fora de PullTabelas.doApp): num celular
            // novo o pai não existe e a linha dava FOREIGN KEY (iPhone do Bruno,
            // 30/10/2026 — o Bolinha nunca chegava). Cria o registro local.
            if vinculos[k]?.0 == "times", let s = valor as? String {
                try Time.garantirLocal(db, id: s)
            }
            columns.append(k)
            values.append(valor)
        }

        // Adiciona synced_at = now (pra tabelas que têm a coluna).
        if colunasLocais["synced_at"] != nil {
            columns.append("synced_at")
            values.append(DB.nowMs())
        }

        let placeholders = Array(repeating: "?", count: columns.count).joined(separator: ", ")
        let columnList = columns.joined(separator: ", ")
        let updateAssigns = columns
            .filter { $0 != "id" }
            .map { "\($0) = excluded.\($0)" }
            .joined(separator: ", ")

        let sql = """
            INSERT INTO \(table) (\(columnList)) VALUES (\(placeholders))
            ON CONFLICT(id) DO UPDATE SET \(updateAssigns)
        """
        try db.execute(sql: sql, arguments: StatementArguments(values))
        return true
    }

    /// Colunas locais da tabela → tipo declarado (em maiúsculas).
    private static func colunas(_ db: Database, _ table: String) throws -> [String: String] {
        var out: [String: String] = [:]
        for r in try Row.fetchAll(db, sql: "PRAGMA table_info(\(table))") {
            if let nome = r["name"] as String? { out[nome] = ((r["type"] as String?) ?? "").uppercased() }
        }
        return out
    }

    /// Tabelas locais com `id` de texto — onde um UUID pode morar.
    private static func tabelasComIdTexto(_ db: Database) throws -> [String] {
        let nomes = try String.fetchAll(db, sql: """
            SELECT name FROM sqlite_master
            WHERE type = 'table' AND name NOT LIKE 'sqlite_%' AND name NOT LIKE 'grdb_%'
            ORDER BY name
            """)
        return try nomes.filter { t in
            try Row.fetchAll(db, sql: "PRAGMA table_info(\(t))").contains {
                ($0["name"] as String?) == "id" && (($0["type"] as String?) ?? "").uppercased() == "TEXT"
            }
        }
    }

    static func pareceUUID(_ s: String) -> Bool {
        s.range(of: "^[0-9A-Fa-f]{8}-[0-9A-Fa-f]{4}-[0-9A-Fa-f]{4}-[0-9A-Fa-f]{4}-[0-9A-Fa-f]{12}$",
                options: .regularExpression) != nil
    }

    /// Forma em que o UUID já existe no banco local (exata, MAIÚSCULA ou
    /// minúscula), procurando nas colunas indicadas. nil = não existe.
    /// Valor que não é UUID volta como está (ids de texto livre não mudam).
    static func formaLocal(_ db: Database, _ valor: String, em alvos: [(String, String)]) throws -> String? {
        guard pareceUUID(valor) else { return valor }
        var variantes: [String] = []
        for v in [valor, valor.uppercased(), valor.lowercased()] where !variantes.contains(v) {
            variantes.append(v)
        }
        for v in variantes {
            for (tabela, coluna) in alvos {
                if try Bool.fetchOne(db, sql: "SELECT 1 FROM \(tabela) WHERE \(coluna) = ? LIMIT 1", arguments: [v]) == true {
                    return v
                }
            }
        }
        return nil
    }

    /// A linha tem alteração local esperando subir para a nuvem?
    private static func temEnvioPendente(_ db: Database, table: String, id: String) throws -> Bool {
        try Bool.fetchOne(db, sql: """
            SELECT 1 FROM sync_queue WHERE table_name = ? AND row_id IN (?, ?, ?) LIMIT 1
            """, arguments: [table, id, id.uppercased(), id.lowercased()]) == true
    }

    private static func toDatabaseValue(_ v: Any) -> DatabaseValueConvertible {
        switch v {
        case let s as String: return s
        case let i as Int: return i
        case let i as Int64: return i
        case let d as Double: return d
        case let b as Bool: return b ? 1 : 0
        case is NSNull: return DatabaseValue.null
        case let j as JSONAninhado: return j.texto
        default: return String(describing: v)
        }
    }
}
