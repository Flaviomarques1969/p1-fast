// Três cenários contra o SessionManager real, com a nuvem fora do ar
// (porta fechada no próprio Mac = mesmo erro de rede do celular sem sinal).
import Foundation
import Supabase

final class Memoria: AuthLocalStorage, @unchecked Sendable {
    private var dados: [String: Data] = [:]
    func store(key: String, value: Data) throws { dados[key] = value }
    func retrieve(key: String) throws -> Data? { dados[key] }
    func remove(key: String) throws { dados[key] = nil }
}

func conta(venceEm segundos: TimeInterval) -> Session {
    let agora = Date()
    let user = User(id: UUID(), appMetadata: [:], userMetadata: [:], aud: "authenticated",
                    email: "prova@p1fast.local", createdAt: agora, updatedAt: agora)
    return Session(accessToken: "prova", tokenType: "bearer", expiresIn: 3600,
                   expiresAt: agora.addingTimeInterval(segundos).timeIntervalSince1970,
                   refreshToken: "prova-refresh", user: user)
}

@MainActor
func abrirApp(guardada: Session?) async -> SessionManager.State {
    let memoria = Memoria()
    if let guardada {
        try? memoria.store(key: "supabase.auth.token", value: try JSONEncoder().encode(guardada))
    }
    let client = SupabaseClient(
        supabaseURL: URL(string: "http://127.0.0.1:9")!,
        supabaseKey: "prova",
        // storageKey explícito: sem ele o SupabaseClient usa "sb-<host>-auth-token"
        // e a conta guardada acima não é achada (1ª rodada reprovou o controle).
        options: SupabaseClientOptions(auth: .init(storage: memoria, storageKey: "supabase.auth.token",
                                                   autoRefreshToken: false))
    )
    let sessao = SessionManager(client: client)
    await sessao.bootstrap()
    return sessao.state
}

func entrou(_ s: SessionManager.State) -> Bool {
    if case .authenticated = s { return true }
    return false
}

var falhas = 0
func conferir(_ nome: String, _ ok: Bool) {
    print("\(ok ? "ok  " : "FALHA") \(nome)")
    if !ok { falhas += 1 }
}

let vencida = await abrirApp(guardada: conta(venceEm: -7200))
conferir("conta vencida + sem internet → abre direto, sem tela de senha", entrou(vencida))

let valida = await abrirApp(guardada: conta(venceEm: 7200))
conferir("conta válida + sem internet → abre direto (controle: sempre abriu)", entrou(valida))

let nenhuma = await abrirApp(guardada: nil)
conferir("celular sem conta guardada → tela de entrar (controle: não muda)", !entrou(nenhuma))

print("RESULTADO: \(falhas == 0 ? "APROVADO" : "REPROVADO") (\(3 - falhas)/3)")
exit(falhas == 0 ? 0 : 1)
