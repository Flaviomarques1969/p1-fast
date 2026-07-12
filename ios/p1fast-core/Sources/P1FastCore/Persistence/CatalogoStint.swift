import Foundation
import GRDB

// ════════════════════════════════════════════════════════════════════════
// Catálogo EDITÁVEL do checklist do stint (tabela stint_catalogo_item, v39).
//
// Pedido Flávio 11/07/2026: na Garagem, os itens de Pré-stint e Pós-stint
// devem ser editáveis — incluir, excluir e reorganizar.
//
// Molde: a lista aprovada 23-24/06 (`CatalogoChecklistStint.padrao`) vira a
// SEMENTE (bootstrap idempotente, como o ChecklistCatalogo da pista). Depois
// da semeadura, quem manda é o banco. `CatalogoChecklistStint.atual` guarda a
// versão carregada em memória — é ela que a distribuição por papel consome
// (execução do stint, pendência grande, visão do chefe).
//
// Excluir = ativo 0 (soft delete): nunca DELETE, preserva o histórico de
// marcações (`stint_check`) e permite reverter no banco.
// ════════════════════════════════════════════════════════════════════════

/// Linha da tabela `stint_catalogo_item`.
public struct ItemCatalogoStint: Codable, FetchableRecord, PersistableRecord, Identifiable, Sendable {
    public var id: String
    public var timeId: String
    public var nome: String
    /// "pre" | "pos" (mesmos valores de MomentoStint.rawValue).
    public var momento: String
    public var obrigatorio: Bool
    /// Papéis que fazem, CSV de PapelPessoa.rawValue (ex.: "piloto,chefe_equipe").
    public var faz: String
    /// Papéis que conferem, CSV.
    public var confere: String
    public var condicional: Bool
    public var ordem: Int
    public var ativo: Bool
    public var createdAt: Int64
    public var updatedAt: Int64
    public var syncedAt: Int64?

    public static let databaseTableName = "stint_catalogo_item"
    enum CodingKeys: String, CodingKey {
        case id
        case timeId = "time_id"
        case nome, momento, obrigatorio, faz, confere, condicional, ordem, ativo
        case createdAt = "created_at"
        case updatedAt = "updated_at"
        case syncedAt = "synced_at"
    }

    public init(id: String = UUID().uuidString, timeId: String, nome: String, momento: String,
                obrigatorio: Bool, faz: String, confere: String, condicional: Bool = false,
                ordem: Int, ativo: Bool = true,
                createdAt: Int64 = DB.nowMs(), updatedAt: Int64 = DB.nowMs(), syncedAt: Int64? = nil) {
        self.id = id; self.timeId = timeId; self.nome = nome; self.momento = momento
        self.obrigatorio = obrigatorio; self.faz = faz; self.confere = confere
        self.condicional = condicional; self.ordem = ordem; self.ativo = ativo
        self.createdAt = createdAt; self.updatedAt = updatedAt; self.syncedAt = syncedAt
    }

    /// Converte a linha do banco pro item que as telas/engine já consomem.
    public var comoItemChecklist: ItemChecklistStint {
        ItemChecklistStint(id: id,
                           nome: nome,
                           momento: MomentoStint(rawValue: momento) ?? .pre,
                           obrigatorio: obrigatorio,
                           faz: Self.papeis(deCSV: faz),
                           confere: Self.papeis(deCSV: confere),
                           condicional: condicional)
    }

    public static func papeis(deCSV csv: String) -> [PapelPessoa] {
        csv.split(separator: ",").compactMap { PapelPessoa(rawValue: String($0).trimmingCharacters(in: .whitespaces)) }
    }
    public static func csv(dePapeis papeis: [PapelPessoa]) -> String {
        papeis.map { $0.rawValue }.joined(separator: ",")
    }
}

/// Operações do catálogo editável: semear, ler, incluir, editar, excluir
/// (desativar) e reordenar — e manter `CatalogoChecklistStint.atual` em dia.
public enum CatalogoStintRepo {

    /// Semeia a lista aprovada se o time ainda não tem catálogo (idempotente).
    /// Garante a linha do time (mesmo molde do StintCheckStore).
    @discardableResult
    public static func bootstrap(_ db: Database, timeId: String, timeNome: String = "Equipe Bolinha") throws -> Int {
        try db.execute(sql: "INSERT OR IGNORE INTO times (id, nome, created_at, updated_at) VALUES (?,?,?,?)",
                       arguments: [timeId, timeNome, DB.nowMs(), DB.nowMs()])
        let n = try Int.fetchOne(db, sql: "SELECT COUNT(*) FROM stint_catalogo_item WHERE time_id = ?",
                                 arguments: [timeId]) ?? 0
        if n > 0 { return 0 }
        var ordemPre = 0, ordemPos = 0
        for item in CatalogoChecklistStint.padrao {
            let ordem: Int
            if item.momento == .pre { ordem = ordemPre; ordemPre += 1 } else { ordem = ordemPos; ordemPos += 1 }
            let linha = ItemCatalogoStint(id: item.id, timeId: timeId, nome: item.nome,
                                          momento: item.momento.rawValue, obrigatorio: item.obrigatorio,
                                          faz: ItemCatalogoStint.csv(dePapeis: item.faz),
                                          confere: ItemCatalogoStint.csv(dePapeis: item.confere),
                                          condicional: item.condicional, ordem: ordem)
            try linha.insert(db)
        }
        return CatalogoChecklistStint.padrao.count
    }

    /// Itens ATIVOS do time, na ordem salva (pré primeiro, depois pós).
    public static func ativos(_ db: Database, timeId: String) throws -> [ItemCatalogoStint] {
        try ItemCatalogoStint.fetchAll(db, sql: """
            SELECT * FROM stint_catalogo_item
            WHERE time_id = ? AND ativo = 1
            ORDER BY CASE momento WHEN 'pre' THEN 0 ELSE 1 END, ordem
        """, arguments: [timeId])
    }

    /// Inclui item novo no fim do momento. Devolve o item criado.
    @discardableResult
    public static func incluir(_ db: Database, timeId: String, nome: String, momento: MomentoStint,
                               obrigatorio: Bool, faz: [PapelPessoa], confere: [PapelPessoa],
                               condicional: Bool = false) throws -> ItemCatalogoStint {
        let prox = (try Int.fetchOne(db, sql: """
            SELECT COALESCE(MAX(ordem), -1) + 1 FROM stint_catalogo_item WHERE time_id = ? AND momento = ?
        """, arguments: [timeId, momento.rawValue])) ?? 0
        let item = ItemCatalogoStint(id: "cus-" + UUID().uuidString.prefix(8).lowercased(),
                                     timeId: timeId, nome: nome, momento: momento.rawValue,
                                     obrigatorio: obrigatorio,
                                     faz: ItemCatalogoStint.csv(dePapeis: faz),
                                     confere: ItemCatalogoStint.csv(dePapeis: confere),
                                     condicional: condicional, ordem: prox)
        try item.insert(db)
        return item
    }

    /// Edita nome/nível/papéis/condicional de um item existente.
    public static func editar(_ db: Database, itemId: String, nome: String, obrigatorio: Bool,
                              faz: [PapelPessoa], confere: [PapelPessoa], condicional: Bool) throws {
        try db.execute(sql: """
            UPDATE stint_catalogo_item
            SET nome = ?, obrigatorio = ?, faz = ?, confere = ?, condicional = ?, updated_at = ?
            WHERE id = ?
        """, arguments: [nome, obrigatorio, ItemCatalogoStint.csv(dePapeis: faz),
                         ItemCatalogoStint.csv(dePapeis: confere), condicional, DB.nowMs(), itemId])
    }

    /// Exclui (desativa) um item — some das telas, histórico preservado.
    public static func excluir(_ db: Database, itemId: String) throws {
        try db.execute(sql: "UPDATE stint_catalogo_item SET ativo = 0, updated_at = ? WHERE id = ?",
                       arguments: [DB.nowMs(), itemId])
    }

    /// Regrava a ordem de um momento: `idsNaOrdem` vira ordem 0..n.
    public static func reordenar(_ db: Database, timeId: String, momento: MomentoStint, idsNaOrdem: [String]) throws {
        for (i, id) in idsNaOrdem.enumerated() {
            try db.execute(sql: """
                UPDATE stint_catalogo_item SET ordem = ?, updated_at = ?
                WHERE id = ? AND time_id = ? AND momento = ?
            """, arguments: [i, DB.nowMs(), id, timeId, momento.rawValue])
        }
    }

    /// Semeia (se preciso), lê os ativos e atualiza `CatalogoChecklistStint.atual`.
    /// É o ponto único que as telas chamam depois de qualquer edição.
    @discardableResult
    public static func recarregarAtual(_ queue: DatabaseQueue, timeId: String) throws -> [ItemChecklistStint] {
        let itens = try queue.write { db -> [ItemCatalogoStint] in
            try bootstrap(db, timeId: timeId)
            return try ativos(db, timeId: timeId)
        }
        let convertidos = itens.map { $0.comoItemChecklist }
        CatalogoChecklistStint.atual = convertidos
        return convertidos
    }
}
