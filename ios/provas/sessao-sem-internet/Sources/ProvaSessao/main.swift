// Cenários contra o SessionManager real. "Sem internet" = porta fechada no
// próprio Mac (mesmo erro de rede do celular sem sinal). "Com nuvem" = a nuvem
// falsa do provar.sh (endereço em NUVEM_FALSA).
// 30/10/2026: + celular novo entra sozinho, sem senha (painel
// p1fast-conta-sem-senha-2152 = A) e conta encerrada na nuvem entra de novo.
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
                    email: "guardada@p1fast.local", createdAt: agora, updatedAt: agora)
    return Session(accessToken: "prova", tokenType: "bearer", expiresIn: 3600,
                   expiresAt: agora.addingTimeInterval(segundos).timeIntervalSince1970,
                   refreshToken: "prova-refresh", user: user)
}

let semInternet = URL(string: "http://127.0.0.1:9")!
guard let enderecoNuvem = ProcessInfo.processInfo.environment["NUVEM_FALSA"],
      let nuvem = URL(string: enderecoNuvem) else {
    print("FALHA NUVEM_FALSA ausente — rodar pelo provar.sh")
    exit(2)
}

@MainActor
func abrirApp(guardada: Session?, rede: URL) async -> SessionManager.State {
    let memoria = Memoria()
    if let guardada {
        try? memoria.store(key: "supabase.auth.token", value: try JSONEncoder().encode(guardada))
    }
    let client = SupabaseClient(
        supabaseURL: rede,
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

/// E-mail da conta em que o celular ficou (nil = não entrou).
func email(_ s: SessionManager.State) -> String? {
    if case let .authenticated(_, e) = s { return e }
    return nil
}

var falhas = 0
var total = 0
func conferir(_ nome: String, _ ok: Bool) {
    total += 1
    print("\(ok ? "ok  " : "FALHA") \(nome)")
    if !ok { falhas += 1 }
}

let vencida = await abrirApp(guardada: conta(venceEm: -7200), rede: semInternet)
conferir("conta vencida + sem internet → abre direto, sem tela de senha", entrou(vencida))

let valida = await abrirApp(guardada: conta(venceEm: 7200), rede: semInternet)
conferir("conta válida + sem internet → abre direto (controle: sempre abriu)", entrou(valida))

let novoSemRede = await abrirApp(guardada: nil, rede: semInternet)
conferir("celular novo + sem internet → não entra (tela 'precisa de internet', sem senha)", !entrou(novoSemRede))

let novoComNuvem = await abrirApp(guardada: nil, rede: nuvem)
conferir("celular novo + com internet → entra sozinho, sem tela nenhuma", entrou(novoComNuvem))
conferir("celular novo entra na conta única (\(email(novoComNuvem) ?? "nenhuma"))",
         email(novoComNuvem)?.lowercased() == "flaviomarques@me.com")

let encerrada = await abrirApp(guardada: conta(venceEm: -7200), rede: nuvem)
conferir("conta encerrada na nuvem → entra sozinho de novo na conta única (\(email(encerrada) ?? "nenhuma"))",
         email(encerrada)?.lowercased() == "flaviomarques@me.com")

print("RESULTADO: \(falhas == 0 ? "APROVADO" : "REPROVADO") (\(total - falhas)/\(total))")
exit(falhas == 0 ? 0 : 1)
