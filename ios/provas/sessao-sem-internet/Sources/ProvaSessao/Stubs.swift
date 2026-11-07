// Peças mínimas que o SessionManager.swift do app usa e que moram em outros
// arquivos do app (UI, configuração). Só para a prova compilar fora do Xcode.
import Foundation
import Supabase

enum TeamContext {
    static let storageKey = "prova.teamId"
}

enum CurrentPersonStore {
    static func sairStatic() {}
}

enum SupabaseManager {
    static let shared: SupabaseClient? = nil
}
