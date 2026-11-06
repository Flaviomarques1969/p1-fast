"""Item 6 (06/11/2026): o app do iPhone lê a conta do aparelho da instalação (Config/.env.xcconfig → Info.plist),
nunca do código. Edições por troca exata; cada trecho tem de aparecer 1 vez. Não imprime conteúdo dos arquivos."""
import re, sys, pathlib

R = pathlib.Path("/Users/imac/Projetos/p1fast-worktrees/nuvem-segura/ios/p1fast-ios")
falhas = []


def troca(path, velho, novo, regex=False):
    p = R / path
    t = p.read_text(encoding="utf-8")
    if regex:
        n = len(re.findall(velho, t, flags=re.S))
        if n == 1:
            t = re.sub(velho, lambda m: novo, t, flags=re.S)
    else:
        n = t.count(velho)
        if n == 1:
            t = t.replace(velho, novo)
    if n != 1:
        falhas.append(f"{path}: achou {n}x «{velho[:70]}»")
        return
    p.write_text(t, encoding="utf-8")


# 1. Configuration.swift — leitura da conta do aparelho
troca("Sources/App/Configuration.swift",
      """    public static var hasDailyCredentials: Bool {""",
      """    /// Conta própria DESTE aparelho na nuvem (item 6 da fila, 06/11/2026).
    /// Entra pelo .env.xcconfig (fora do git) → Info.plist → aqui; nunca
    /// escrita no código. Vazia = instalação sem conta: o app não tenta entrar.
    public static var contaDoAparelhoEmail: String {
        (infoString("P1FAST_CONTA_EMAIL") ?? "").trimmingCharacters(in: .whitespaces)
    }

    public static var contaDoAparelhoSenha: String {
        infoString("P1FAST_CONTA_SENHA") ?? ""
    }

    public static var hasContaDoAparelho: Bool {
        !contaDoAparelhoEmail.isEmpty && !contaDoAparelhoSenha.isEmpty
    }

    public static var hasDailyCredentials: Bool {""")

# 2. SessionManager.swift — tira e-mail/senha do código; entra com a conta da instalação
troca("Sources/Auth/SessionManager.swift",
      r"    /// Conta única do P1 Fast: todo celular entra nela sozinho.*?    func entrarSozinho\(\) async \{\n        await signIn\(email: Self\.contaEmail, password: Self\.contaSenha\)\n    \}\n",
      """    /// Conta própria DESTE aparelho (item 6 da fila, 06/11/2026): vem da
    /// instalação (Config/.env.xcconfig, fora do git → Info.plist), nunca do
    /// código. Sem tela de e-mail nem senha (Flávio, 30/10/2026, painel
    /// p1fast-conta-sem-senha = A). Instalação sem a conta → não tenta
    /// entrar e a tela diz "Instalação sem a conta do aparelho".
    var temContaDoAparelho: Bool { Configuration.hasContaDoAparelho }

    /// Celular novo (ou conta encerrada na nuvem): entra na conta do aparelho.
    /// Sem internet fica `.unauthenticated` → tela "Primeira entrada
    /// precisa de internet", com "Tentar de novo" (sem senha).
    func entrarSozinho() async {
        guard Configuration.hasContaDoAparelho else {
            state = .unauthenticated
            lastError = nil
            return
        }
        await signIn(email: Configuration.contaDoAparelhoEmail,
                     password: Configuration.contaDoAparelhoSenha)
    }
""", regex=True)
troca("Sources/Auth/SessionManager.swift",
      "        // (celular novo) ou conta encerrada na nuvem (o SDK apaga do\n        // aparelho) → entra sozinho na conta única.",
      "        // (celular novo) ou conta encerrada na nuvem (o SDK apaga do\n        // aparelho) → entra sozinho na conta do aparelho.")

# 3. LoginView.swift — sai o comentário do atalho, o uso e o bloco ATALHOS DEV (tinham e-mail e senha escritos)
troca("Sources/Auth/LoginView.swift",
      r"// Em Debug build, botão extra \"Entrar como Flávio \(dev\)\" tenta login\n.*?// Release, esse botão não aparece\.\n//\n",
      "")
troca("Sources/Auth/LoginView.swift",
      "                if let erro = session.lastError, !erro.isEmpty { erroLine(erro) }\n                #if DEBUG\n                devBypass\n                #endif\n",
      "                if let erro = session.lastError, !erro.isEmpty { erroLine(erro) }\n")
troca("Sources/Auth/LoginView.swift",
      r"    // MARK: - Dev bypass \(só Debug build\)\n\n    #if DEBUG\n    private var devBypass: some View \{.*?    private func devBypassTap\(\) \{.*?\n    \}\n    #endif\n",
      "", regex=True)

# 4. EntradaSemSenhaView — instalação sem a conta do aparelho tem mensagem própria e não oferece "Tentar de novo"
troca("Sources/Auth/LoginView.swift",
      """                    Text(session.isClientReady ? "Primeira entrada precisa de internet" : "Servidor não configurado")""",
      """                    Text(titulo)""")
troca("Sources/Auth/LoginView.swift",
      """                    Text(session.isClientReady
                         ? "Ligue o Wi-Fi ou os dados do celular e toque em Tentar de novo. Depois da primeira vez, o app abre mesmo sem sinal."
                         : "Esta build não tem a chave da nuvem. Peça uma instalação nova do app.")""",
      """                    Text(explicacao)""")
troca("Sources/Auth/LoginView.swift",
      """                if session.isClientReady {
                    Button(action: { Task { await session.entrarSozinho() } }) {""",
      """                if session.isClientReady && session.temContaDoAparelho {
                    Button(action: { Task { await session.entrarSozinho() } }) {""")
troca("Sources/Auth/LoginView.swift",
      """struct EntradaSemSenhaView: View {
    @EnvironmentObject private var session: SessionManager
""",
      """struct EntradaSemSenhaView: View {
    @EnvironmentObject private var session: SessionManager

    private var titulo: String {
        if !session.isClientReady { return "Servidor não configurado" }
        if !session.temContaDoAparelho { return "Instalação sem a conta do aparelho" }
        return "Primeira entrada precisa de internet"
    }

    private var explicacao: String {
        if !session.isClientReady {
            return "Esta build não tem a chave da nuvem. Peça uma instalação nova do app."
        }
        if !session.temContaDoAparelho {
            return "Esta build não tem a conta deste aparelho na nuvem. Peça uma instalação nova do app."
        }
        return "Ligue o Wi-Fi ou os dados do celular e toque em Tentar de novo. Depois da primeira vez, o app abre mesmo sem sinal."
    }
""")

# 5. project.yml + Info.plist — as duas chaves, valor só do .env.xcconfig
troca("project.yml",
      "        DAILY_API_KEY: $(DAILY_API_KEY)\n",
      "        DAILY_API_KEY: $(DAILY_API_KEY)\n"
      "        # Item 6 (06/11/2026): conta própria do aparelho — valor só no Config/.env.xcconfig (fora do git).\n"
      "        P1FAST_CONTA_EMAIL: $(P1FAST_CONTA_EMAIL)\n"
      "        P1FAST_CONTA_SENHA: $(P1FAST_CONTA_SENHA)\n")
troca("Sources/App/Info.plist",
      "\t<key>SUPABASE_ANON_KEY</key>\n",
      "\t<key>P1FAST_CONTA_EMAIL</key>\n\t<string>$(P1FAST_CONTA_EMAIL)</string>\n"
      "\t<key>P1FAST_CONTA_SENHA</key>\n\t<string>$(P1FAST_CONTA_SENHA)</string>\n"
      "\t<key>SUPABASE_ANON_KEY</key>\n")

# 6. .env.xcconfig.example — os nomes, sem valor
troca("Config/.env.xcconfig.example",
      "DAILY_API_KEY = ",
      "DAILY_API_KEY = ")  # âncora: tem de existir 1x
ex = R / "Config/.env.xcconfig.example"
t = ex.read_text(encoding="utf-8")
if "P1FAST_CONTA_EMAIL" not in t:
    t = t.rstrip("\n") + (
        "\n\n// Item 6 (06/11/2026): conta própria DESTE aparelho na nuvem (uma por aparelho).\n"
        "// Vazia = o app não entra. Senha sem `$` nem `//` (o xcconfig corta).\n"
        "P1FAST_CONTA_EMAIL = \n"
        "P1FAST_CONTA_SENHA = \n")
    ex.write_text(t, encoding="utf-8")

if falhas:
    print("FALHAS:", *falhas, sep="\n  ")
    sys.exit(1)
print("ok: todas as trocas acharam o trecho 1 vez")
