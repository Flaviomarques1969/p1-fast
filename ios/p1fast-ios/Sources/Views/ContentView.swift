// ═══════════════════════════════════════════════════════════
// ContentView — root view
// ═══════════════════════════════════════════════════════════
// Sprint 1A.1: provou esqueleto + DB local (splash com "DB: ok").
// Sprint 1A.2 — Prompt #7: ThemeShowcaseView (componentes Padrão B).
// Sprint 1A.2 — Prompt #8: HomeView (cheio | vazio).
// Sprint 1A.2 — Prompt #9: GaragemView + sheets de carro.
// Sprint 1A.2 — Prompt #10: EventosListaView + EventoDetalheView.
// Sprint 1A.3 — Prompt #11 (este): StintModalView + PosStintView,
//   acoplados ao EventoDetalheView (CTA "Novo stint" + tap em stint
//   real → finalize + recap).
//
// Splash renderizado enquanto `database.status == .idle` (milissegundos)
// e quando `.failed` (estado de erro visível).
//
// Roteamento por launch arg:
//   --p1-empty             → HomeView estado vazio
//   --p1-showcase          → ThemeShowcaseView (galeria do Prompt #7)
//   --p1-garagem           → GaragemView (lista)
//   --p1-garagem-novo      → GaragemView com sheet "Novo carro" aberta
//   --p1-garagem-carro     → GaragemView com sheet "Editar carro" do
//                            primeiro carro da lista
//   --p1-eventos           → EventosListaView (lista 1 ativo + 2 passados)
//   --p1-eventos-novo      → EventosListaView com sheet "Novo evento"
//   --p1-evento-detalhe    → EventosListaView com detalhe do 1º evento
//                            passado (padrão = 25/04, 4 stints)
//   --p1-stint-novo        → cria evento "demo Sprint 1A.3" + abre o
//                            detalhe com a sheet "Novo stint" pronta
//                            pra screenshot do StintModalView
//   --p1-pos-stint         → cria stint, finaliza (gera voltas mock) e
//                            abre PosStintView pra screenshot
//   --p1-pessoas           → PessoasView aba Pilotos (Prompt #12)
//   --p1-pessoas-passageiros → PessoasView aba Passageiros (Prompt #13)
//   --p1-piloto-novo       → PessoasView com sheet "Novo piloto" aberta
//   --p1-passageiro-novo   → PessoasView com sheet "Novo passageiro" aberta
//   --p1-combustiveis      → PessoasView aba Combustíveis (Prompt #15)
//   --p1-combustivel-novo  → PessoasView com sheet "Novo combustível" aberta
//   --p1-pneu-novo         → abre CarroModalView do primeiro carro já
//                            com a sheet "Novo pneu" aberta (Prompt #14)
//   --p1-trechos           → TrechoListaView direto (lista readonly de
//                            trechos da pista cadastrada, Prompt #19)
//   --p1-configurador      → ConfiguradorTrechoView do primeiro trecho
//                            (PR-B da MS-1.4)
//   --p1-licoes            → PessoasView aba Lições (catálogo de 12 lições
//                            curadas, Prompt #20)
//   --p1-setup-avancado    → SetupAvancadoView do primeiro carro (visualização
//                            agrupada dos 14 overrides, Prompt #22)
//   default                → HomeView estado cheio (Sprint 1A.6 troca
//                            pelo Repository real)

import SwiftUI
import P1FastCore
import GRDB

private enum AppRoute {
    case home
    case homeEmpty
    case showcase
    case garagem
    case garagemNovo
    case garagemEditar
    case eventos
    case eventosNovo
    case eventoDetalhe
    case stintNovo
    case posStint
    case pessoasPilotos
    case pessoasPassageiros
    case pilotoNovo
    case passageiroNovo
    case combustiveis
    case combustivelNovo
    case pneuNovo
    case trechos
    case configurador
    case licoes
    case setupAvancado
    case telemetria
    case testeAoVivo
    case assistir
    case assistirDemo
    case reverVoltaDemo

    static var fromLaunchArgs: AppRoute {
        let args = ProcessInfo.processInfo.arguments
        if args.contains("--p1-empty") { return .homeEmpty }
        if args.contains("--p1-showcase") { return .showcase }
        if args.contains("--p1-garagem-novo") { return .garagemNovo }
        if args.contains("--p1-garagem-carro") { return .garagemEditar }
        if args.contains("--p1-garagem") { return .garagem }
        if args.contains("--p1-eventos-novo") { return .eventosNovo }
        if args.contains("--p1-evento-detalhe") { return .eventoDetalhe }
        if args.contains("--p1-stint-novo") { return .stintNovo }
        if args.contains("--p1-pos-stint") { return .posStint }
        if args.contains("--p1-piloto-novo") { return .pilotoNovo }
        if args.contains("--p1-passageiro-novo") { return .passageiroNovo }
        if args.contains("--p1-pessoas-passageiros") { return .pessoasPassageiros }
        if args.contains("--p1-combustivel-novo") { return .combustivelNovo }
        if args.contains("--p1-combustiveis") { return .combustiveis }
        if args.contains("--p1-pessoas") { return .pessoasPilotos }
        if args.contains("--p1-pneu-novo") { return .pneuNovo }
        if args.contains("--p1-configurador") { return .configurador }
        if args.contains("--p1-trechos") { return .trechos }
        if args.contains("--p1-licoes") { return .licoes }
        if args.contains("--p1-setup-avancado") { return .setupAvancado }
        if args.contains("--p1-telemetria") { return .telemetria }
        if args.contains("--p1-teste-aovivo") { return .testeAoVivo }
        if args.contains("--p1-rever-volta-demo") { return .reverVoltaDemo }
        if args.contains("--p1-assistir-demo") { return .assistirDemo }
        if args.contains("--p1-assistir") { return .assistir }
        if args.contains("--p1-eventos") { return .eventos }
        return .home
    }
}

struct ContentView: View {
    @EnvironmentObject private var database: AppDatabase
    /// MS-10 A.3 — auth como bootstrap separado, paralelo ao DB.
    /// A view só monta UI após DB.ok E session.state != .restoring.
    /// Logado → ReadyRoot. Deslogado → LoginView. Sem flicker.
    @StateObject private var session = SessionManager()

    /// Gate de orientação (singleton): observa o giro físico do aparelho pelo
    /// acelerômetro e publica o ângulo pra deixar o cockpit em pé (nil = retrato).
    @ObservedObject private var orientation = OrientationGate.shared

    var body: some View {
        // Gatilho global (decisão Flávio 22/06, sem botão): virar o celular pra
        // paisagem SOBREPÕE o Cockpit do Piloto sobre QUALQUER tela; voltar pra
        // vertical o esconde. O app por baixo nunca desmonta → estado preservado.
        // Sobreposição (ZStack) + giro na mão = confiável no aparelho real, sem
        // depender da rotação nativa do iOS (que falhava).
        let ang = forcedLandscape ?? orientation.landscapeAngle
        ZStack {
            if ProcessInfo.processInfo.arguments.contains("--p1-overlay-only") {
                Color(white: 0.22).ignoresSafeArea()
            } else {
                appContent
            }
            // Cockpit SEMPRE montado (não recarrega a cada giro): some por
            // transparência no retrato e aparece na paisagem. allowsHitTesting
            // off no retrato deixa o app de baixo usável normalmente.
            CockpitPilotoView(angle: ang ?? 90)
                .opacity(ang != nil ? 1 : 0)
                .allowsHitTesting(ang != nil)
                // Tela cheia REAL: ignorar a área segura AQUI faz o overlay
                // ocupar a tela inteira, centrado (senão a ilha empurra o painel).
                .ignoresSafeArea()
                .zIndex(100)
        }
        .onAppear { orientation.startMonitoring() }
    }

    /// DEV: força o ângulo do giro por launch arg (testar overlay no simulador).
    private var forcedLandscape: Double? {
        let a = ProcessInfo.processInfo.arguments
        if a.contains("--p1-force-ls-right") { return -90 }
        if a.contains("--p1-force-ls-left") { return 90 }
        return nil
    }

    @ViewBuilder private var appContent: some View {
        if ProcessInfo.processInfo.arguments.contains("--p1-cockpit") {
            // Atalho SÓ-DEV (sem login): placeholder em retrato. GIRE o simulador
            // pra horizontal que o cockpit nativo aparece por cima (vSize compacto).
            ZStack {
                Color.black.ignoresSafeArea()
                Text("Gire o celular →").foregroundStyle(.white).font(.title3)
            }
        } else if ProcessInfo.processInfo.arguments.contains("--p1-hub-mock") {
            // Atalho SÓ-DEV pra validar o hub do carro no simulador sem login.
            HubMockLauncher()
        } else {
            rootView
                .environmentObject(session)
                .task {
                    // Restaura sessão do storage do SDK (auto-refresh JWT
                    // expirado). Roda 1× por subida do app — ContentView é
                    // singleton no scene root.
                    await session.bootstrap()
                }
        }
    }

    @ViewBuilder
    private var rootView: some View {
        switch (database.status, session.state) {
        case (.idle, _), (.ok, .restoring):
            Splash(stateLabel: "Iniciando…", isError: false)
        case (.failed(let message), _):
            Splash(stateLabel: "DB: falhou\n\(message)", isError: true)
        case (.ok, .unauthenticated):
            if let queue = database.queue {
                // Sem senha (30/10/2026): o celular entra sozinho; só cai
                // aqui sem internet na primeira entrada. LoginView fica no
                // código, fora do caminho.
                EntradaSemSenhaView()
                    // Repos não são necessários na tela de login, mas
                    // queue precisa estar pronta antes de logar pra
                    // que ReadyRoot construa imediatamente após auth
                    // sem flicker. Injeção early aqui é OK.
                    .environment(\.databaseQueue, queue)
            } else {
                Splash(stateLabel: "DB: ok mas sem queue", isError: true)
            }
        case (.ok, .authenticated):
            if let queue = database.queue {
                ReadyRoot(queue: queue)
            } else {
                Splash(stateLabel: "DB: ok mas sem queue", isError: true)
            }
        }
    }
}

/// Repassa DatabaseQueue via EnvironmentValues quando útil (LoginView
/// ainda não consome, mas sprints C.1+ podem). EnvironmentObject não
/// serve porque DatabaseQueue não é ObservableObject.
private struct DatabaseQueueKey: EnvironmentKey {
    static let defaultValue: DatabaseQueue? = nil
}
extension EnvironmentValues {
    var databaseQueue: DatabaseQueue? {
        get { self[DatabaseQueueKey.self] }
        set { self[DatabaseQueueKey.self] = newValue }
    }
}

/// View construída APÓS DB.ok com queue válida — cria os repos como
/// `@StateObject` (uma única instância por subida do app) e injeta no
/// ambiente. Os repos têm bootstrap independentes e idempotentes.
private struct ReadyRoot: View {
    let queue: DatabaseQueue
    @StateObject private var carroRepo: CarroRepository
    @StateObject private var eventoRepo: EventoRepository
    @StateObject private var pilotoRepo: PilotoRepository
    @StateObject private var passageiroRepo: PassageiroRepository
    @StateObject private var combustivelRepo: CombustivelRepository
    @StateObject private var stintRepo: StintRepository
    @StateObject private var pneuRepo: PneuRepository
    @StateObject private var freioRepo: FreioRepository
    @StateObject private var trackRepo: TrackRepository
    @StateObject private var licaoRepo: LicaoRepository
    @StateObject private var pendenciaRepo: PendenciaRepository
    @StateObject private var reachability: Reachability
    @StateObject private var syncCoordinator: SyncCoordinator
    @StateObject private var stintCaptureCoordinator: StintCaptureCoordinator
    /// Login (conta do time) — o time chega da nuvem DEPOIS desta tela abrir.
    @EnvironmentObject private var session: SessionManager
    /// Fase do app (ativo/segundo plano) — quando volta a ATIVO, reabilita e
    /// envia o que ficou parado, sem o usuário precisar tocar em nada.
    @Environment(\.scenePhase) private var scenePhase
    @StateObject private var voltaVideoRepo: VoltaVideoRepository
    @StateObject private var manutencaoStore: ManutencaoConsumiveisStore
    @StateObject private var pecaRepo: PecaRepository
    @StateObject private var estoqueRepo: EstoqueRepository
    @StateObject private var arquivoRepo: ArquivoRepository
    /// Equipe do box (papel + PIN) — alimenta a aba Equipe e o grupo Checklist
    /// da Garagem premium.
    @StateObject private var equipeStore: EquipeStore
    /// Pessoa logada no app (login por PIN da entrada). O app lembra quem é.
    @StateObject private var currentPerson = CurrentPersonStore()
    /// Equipe já lida do banco (pra decidir se mostra o login da pessoa sem piscar a tela).
    @State private var equipeCarregada = false
    /// Histórico de navegação estável (ver NavRouter em HomeView.swift):
    /// criado UMA vez aqui pra não se perder quando os repositórios acima
    /// publicam e re-renderizam esta view.
    @StateObject private var router = NavRouter()

    init(queue: DatabaseQueue) {
        self.queue = queue
        _carroRepo = StateObject(wrappedValue: CarroRepository(queue: queue))
        _eventoRepo = StateObject(wrappedValue: EventoRepository(queue: queue))
        _pilotoRepo = StateObject(wrappedValue: PilotoRepository(queue: queue))
        _passageiroRepo = StateObject(wrappedValue: PassageiroRepository(queue: queue))
        _combustivelRepo = StateObject(wrappedValue: CombustivelRepository(queue: queue))
        _stintRepo = StateObject(wrappedValue: StintRepository(queue: queue))
        _pneuRepo = StateObject(wrappedValue: PneuRepository(queue: queue))
        _freioRepo = StateObject(wrappedValue: FreioRepository(queue: queue))
        _trackRepo = StateObject(wrappedValue: TrackRepository(queue: queue))
        _licaoRepo = StateObject(wrappedValue: LicaoRepository(queue: queue))
        _pendenciaRepo = StateObject(wrappedValue: PendenciaRepository(queue: queue))
        _voltaVideoRepo = StateObject(wrappedValue: VoltaVideoRepository(queue: queue))
        _manutencaoStore = StateObject(wrappedValue: ManutencaoConsumiveisStore(queue: queue))
        _pecaRepo = StateObject(wrappedValue: PecaRepository(queue: queue))
        _estoqueRepo = StateObject(wrappedValue: EstoqueRepository(queue: queue))
        _arquivoRepo = StateObject(wrappedValue: ArquivoRepository(queue: queue))
        _equipeStore = StateObject(wrappedValue: EquipeStore(queue: queue))
        let reach = Reachability()
        _reachability = StateObject(wrappedValue: reach)
        _syncCoordinator = StateObject(
            wrappedValue: SyncCoordinator(queue: queue, reachability: reach)
        )
        _stintCaptureCoordinator = StateObject(
            wrappedValue: StintCaptureCoordinator(queue: queue)
        )
    }

    var body: some View {
        conteudoComLogin
            .environmentObject(carroRepo)
            .environmentObject(eventoRepo)
            .environmentObject(pilotoRepo)
            .environmentObject(passageiroRepo)
            .environmentObject(combustivelRepo)
            .environmentObject(stintRepo)
            .environmentObject(pneuRepo)
            .environmentObject(freioRepo)
            .environmentObject(trackRepo)
            .environmentObject(licaoRepo)
            .environmentObject(pendenciaRepo)
            .environmentObject(reachability)
            .environmentObject(syncCoordinator)
            .environmentObject(stintCaptureCoordinator)
            .environmentObject(voltaVideoRepo)
            .environmentObject(manutencaoStore)
            .environmentObject(pecaRepo)
            .environmentObject(estoqueRepo)
            .environmentObject(arquivoRepo)
            .environmentObject(equipeStore)
            .environmentObject(currentPerson)
            .environmentObject(router)
            .environment(\.databaseQueue, queue)
            .task { await carregarTudo() }
            .onChange(of: session.currentTeamId) { antigo, novo in
                // 1º login num celular novo: as telas carregaram antes de a nuvem
                // dizer qual é o time, o registro local do time não nasceu e tudo
                // dava FOREIGN KEY (iPhone do Bruno, 30/10/2026). Carrega de novo
                // com o time certo e já busca o que está na nuvem.
                guard novo != nil, novo != antigo else { return }
                Task {
                    await carregarTudo()
                    await syncCoordinator.pullNow()
                }
            }
            .onChange(of: syncCoordinator.ultimaDescidaComDados) { _, _ in
                // O que desceu da nuvem (carro, eventos, pilotos, combustíveis)
                // aparece na lista sem reabrir o app.
                Task {
                    try? await carroRepo.reload()
                    try? await eventoRepo.reload()
                    try? await pilotoRepo.reload()
                    try? await combustivelRepo.reload()
                }
            }
            .onChange(of: scenePhase) { _, newPhase in
                // App voltou ao primeiro plano → tenta reabilitar/enviar o que
                // ficou pra trás, automaticamente.
                if newPhase == .active {
                    Task { await syncCoordinator.onBecameActive() }
                }
            }
    }

    /// Carrega o banco do celular nos repositórios (sementes, registro local do
    /// time, listas). Roda na subida e de novo quando a nuvem informa o time.
    private func carregarTudo() async {
        equipeStore.carregar()
        equipeCarregada = true
        // Checklist do stint EDITÁVEL (Flávio 11/07): semeia a lista
        // aprovada na 1ª subida e carrega o catálogo vigente do banco,
        // pra execução do stint/pendências já nascerem com a lista editada.
        _ = try? CatalogoStintRepo.recarregarAtual(
            queue, timeId: TeamContext.currentTeamId ?? "00000000-0000-0000-0000-0000000000AA")
        await carroRepo.bootstrap()
        // EventoRepo seeda o TrackRow brasília — TrackRepo
        // (Prompt #19) complementa com layout + segments + marcos
        // e precisa rodar DEPOIS pra evitar duplicar a inserção.
        await eventoRepo.bootstrap()
        // PilotoRepo seeda os 2 pilotos canônicos. Tem que rodar
        // antes do StintRepo pra que o reloadPilotos pegue eles.
        await pilotoRepo.bootstrap()
        await passageiroRepo.bootstrap()
        await combustivelRepo.bootstrap()
        await stintRepo.bootstrap()
        // Detecta o stint que já está rolando (se houver) pra a primeira
        // tela mostrar "Stint ao vivo" já na abertura (Etapa 1, Flávio 25/06).
        await stintRepo.carregarStintAtivo()
        await pneuRepo.bootstrap()
        await freioRepo.bootstrap()
        await trackRepo.bootstrap()
        await licaoRepo.bootstrap()
        await pendenciaRepo.bootstrap()
        // Prontidão do herói da Home: carrega (SOMENTE LEITURA) as
        // pendências do evento de hoje / próximo, pra o anel do herói já
        // nascer com dado real. Não monta checklist (não escreve) — se o
        // evento nunca teve pendências criadas, fica nil (anel some).
        if let heroId = (eventoRepo.eventoAtivoHoje() ?? eventoRepo.proximoEvento())?.id {
            try? await pendenciaRepo.reloadInstancesForEvento(heroId)
            try? await pendenciaRepo.reloadExtras(heroId)
        }
        await pecaRepo.bootstrap()
        await estoqueRepo.bootstrap()
        await arquivoRepo.bootstrap()
        // Sprint E.1: enfileira retroativamente rows com
        // synced_at IS NULL que vieram de versões anteriores
        // (carros/eventos criados antes do fix de enqueue nos
        // repos). Idempotente — confere existência prévia em
        // sync_queue antes de inserir. Roda em background pra
        // não atrasar UI.
        let q = queue
        Task.detached(priority: .background) {
            do {
                let total = try SyncBackfill.run(q)
                if total > 0 {
                    print("SyncBackfill: enfileiradas \(total) rows pendentes")
                }
            } catch {
                print("SyncBackfill error: \(error)")
            }
        }
    }

    /// Login por pessoa DESLIGADO (Flávio, 30/10/2026: "nunca usamos senha no
    /// app p1 fast ... tire esta senha"). A equipe tem PIN desde 25/06 e a porta
    /// "Quem está usando?" travou o Bubi no celular novo. O app abre direto,
    /// como numa equipe sem PIN; a tela e os PINs continuam guardados.
    private var precisaLoginPessoa: Bool { false }

    @ViewBuilder
    private var conteudoComLogin: some View {
        if !equipeCarregada {
            Splash(stateLabel: "Iniciando…", isError: false)
        } else if precisaLoginPessoa {
            PersonLoginView(equipe: equipeStore) { membro in
                currentPerson.entrar(membro)
            }
        } else {
            routedView
        }
    }

    /// Closure passada pra `HomeView` montar a `TelemetriaView` do
    /// atalho dev. Fica em `ContentView`/`ReadyRoot` porque só ele
    /// tem acesso ao `queue` GRDB e ao `TrackRepository` (Home não
    /// recebe nada disso pra preservar o mockup canônico).
    private func telemetriaBuilder() -> AnyView {
        AnyView(TelemetriaView(queue: queue, trackBundle: trackRepo.currentTrack()))
    }

    /// Destino do botão "Stint" do topo da Home (decisão Flávio 15/06):
    /// - se HOJE é dia de evento → abre direto no evento (EventoDetalheView,
    ///   onde já dá pra executar o Stint e planejar);
    /// - senão → abre a tela que pergunta "vincular a um evento" ou "Stint
    ///   livre" (StintPlanejamentoView).
    private func stintTapDecision() {
        if let ev = eventoRepo.eventoAtivoHoje() {
            router.path.append(HomeNavTarget.eventoDetalhe(eventoId: ev.id))
        } else {
            router.path.append(HomeNavTarget.stintPlanejamento)
        }
    }

    /// Monta o estado da Home com os DADOS REAIS (carros, eventos, stints) em
    /// vez do exemplo (decisão Flávio 15/06). Sem carros E sem eventos →
    /// onboarding (.empty).
    private func realHomeState() -> HomeState {
        let carros = carroRepo.carros
        let eventos = eventoRepo.eventos
        if carros.isEmpty && eventos.isEmpty { return .empty }
        // Prontidão do herói: pendências do evento de hoje > próximo evento.
        // Somente leitura — usa o que já está carregado no pendenciaRepo (o
        // preload read-only do bootstrap traz as pendências do herói). Sem
        // instâncias montadas → nil (anel some, dado honesto).
        let heroId = (eventoRepo.eventoAtivoHoje() ?? eventoRepo.proximoEvento())?.id
        let (pct, abertas) = prontidaoDoEvento(heroId)
        let data = HomeData(
            carrosTotal: carros.count,
            eventosTotal: eventos.count,
            stintsTotal: carroRepo.stintsPorCarro.values.reduce(0, +),
            voltasTotal: carroRepo.voltasTotal,
            melhorVoltaMs: carroRepo.melhorVoltaMs,
            prontidaoPct: pct,
            pendenciasAbertas: abertas,
            eventoAtivoHoje: eventoRepo.eventoAtivoHoje().map(eventoCard),
            proximoEvento: eventoRepo.proximoEvento().map(eventoCard),
            carrosRecentes: carros.prefix(3).map(carroCard),
            stintAoVivo: stintRepo.stintAtivo.map(stintAoVivoInfo)
        )
        return .filled(data)
    }

    /// Prontidão (pendências resolvidas / total) do evento do herói, SOMENTE
    /// LEITURA sobre o que já está no pendenciaRepo. Sem id ou sem instâncias
    /// montadas → (nil, 0): o herói mostra estado honesto (anel some). As
    /// instâncias são criadas quando o usuário abre a aba Pendências — a Home
    /// nunca escreve/monta checklist.
    private func prontidaoDoEvento(_ eventoId: String?) -> (pct: Int?, abertas: Int) {
        guard let id = eventoId else { return (nil, 0) }
        let grupos = pendenciaRepo.grupos(forEventoId: id)
        let total = grupos.reduce(0) { $0 + $1.total }
        let check = grupos.reduce(0) { $0 + $1.checados }
        guard total > 0 else { return (nil, 0) }
        let pct = Int((Double(check) / Double(total) * 100).rounded())
        return (pct, max(0, total - check))
    }

    /// Stint ativo (status='ativa') → resumo pro card "Stint ao vivo" do topo
    /// da primeira tela (Etapa 1, Flávio 25/06).
    private func stintAoVivoInfo(_ s: Stint) -> StintAoVivoInfo {
        let tipo = s.objetivoDecomposto.tipo
        return StintAoVivoInfo(
            titulo: tipo.isEmpty ? "Stint livre" : tipo,
            piloto: s.pilotoNome,
            voltas: s.voltasCount
        )
    }

    private func eventoCard(_ ev: EventoView) -> EventoMock {
        EventoMock(
            pista: ev.pistaDisplay,
            pistaOficial: ev.pistaLayoutNome,
            dataISO: Self.isoDate(ev.evento.dataEvento),
            horario: Self.horario(ev.evento.dataEvento),
            eventoId: ev.id
        )
    }

    private func carroCard(_ c: Carro) -> CarroMock {
        CarroMock(
            apelido: c.apelido,
            modeloCategoria: [c.modelo, c.categoria].compactMap { $0 }.filter { !$0.isEmpty }.joined(separator: " · "),
            cor: Color(hex: c.cor ?? "") ?? Color.gray,
            stints: carroRepo.stintsPorCarro[c.id] ?? 0,
            carroId: c.id
        )
    }

    /// data_evento (Int64 ms) → "yyyy-MM-dd" no fuso do aparelho.
    private static func isoDate(_ ms: Int64) -> String {
        let f = DateFormatter()
        f.locale = Locale(identifier: "en_US_POSIX")
        f.timeZone = .current
        f.dateFormat = "yyyy-MM-dd"
        return f.string(from: Date(timeIntervalSince1970: Double(ms) / 1000))
    }

    /// Horário do evento (HH:mm). Meia-noite = sem horário definido → nil.
    private static func horario(_ ms: Int64) -> String? {
        let d = Date(timeIntervalSince1970: Double(ms) / 1000)
        let c = Calendar.current
        let h = c.component(.hour, from: d), m = c.component(.minute, from: d)
        return (h == 0 && m == 0) ? nil : String(format: "%02d:%02d", h, m)
    }

    @ViewBuilder
    private var routedView: some View {
        switch AppRoute.fromLaunchArgs {
        case .home:
            HomeView(
                state: realHomeState(),
                syncCoordinator: syncCoordinator,
                telemetriaDevView: telemetriaBuilder,
                onStintTap: stintTapDecision
            )
            // Recarrega o stint ao vivo toda vez que a Home aparece — cobre o
            // caso do bootstrap ter rodado antes do time do usuário estar pronto
            // (Etapa 1, Flávio 25/06). Some/aparece sem precisar reabrir o app.
            .task { await stintRepo.carregarStintAtivo() }
        case .homeEmpty:
            HomeView(
                state: .empty,
                syncCoordinator: syncCoordinator,
                telemetriaDevView: telemetriaBuilder,
                onStintTap: stintTapDecision
            )
        case .showcase:
            ThemeShowcaseView()
        case .garagem:
            GaragemView()
        case .garagemNovo:
            GaragemView(initialSheet: .novo)
        case .garagemEditar:
            GaragemViewEditFirst()
        case .eventos:
            EventosListaView()
        case .eventosNovo:
            EventosListaView(initialSheet: .novo)
        case .eventoDetalhe:
            EventosListaViewWithDetalhePadrao()
        case .stintNovo:
            StintNovoLauncher()
        case .posStint:
            PosStintLauncher()
        case .pessoasPilotos:
            PessoasView()
        case .pessoasPassageiros:
            PessoasView(initialSubTab: .passageiros)
        case .pilotoNovo:
            PessoasView(initialSheet: .novoPiloto, initialSubTab: .pilotos)
        case .passageiroNovo:
            PessoasView(initialSheet: .novoPassageiro, initialSubTab: .passageiros)
        case .combustiveis:
            PessoasView(initialSubTab: .combustiveis)
        case .combustivelNovo:
            PessoasView(initialSheet: .novoCombustivel, initialSubTab: .combustiveis)
        case .pneuNovo:
            PneuNovoLauncher()
        case .trechos:
            NavigationStack {
                TrechoListaView()
            }
        case .configurador:
            ConfiguradorLauncher()
        case .licoes:
            PessoasView(initialSubTab: .licoes)
        case .setupAvancado:
            SetupAvancadoLauncher()
        case .telemetria:
            // MS-2.6.c: passa o bundle vindo de TrackRepository.currentTrack
            // se já bootstrapou; senão TelemetriaView usa fallback SeedBrasilia.
            TelemetriaView(queue: queue, trackBundle: trackRepo.currentTrack())
        case .testeAoVivo:
            TesteAoVivoView()
        case .assistir:
            AssistirView()
        case .assistirDemo:
            AssistirView(demo: true)
        case .reverVoltaDemo:
            ReverVoltaDemoView()
        }
    }
}

/// Launcher do `--p1-setup-avancado`: cria carro demo se necessário e
/// abre `SetupAvancadoView` direto pra screenshot rápido (Prompt #22).
private struct SetupAvancadoLauncher: View {
    @EnvironmentObject private var carroRepo: CarroRepository
    @State private var carroId: String?
    @State private var ready = false

    var body: some View {
        Group {
            if ready, let id = carroId {
                SetupAvancadoView(carroId: id, onClose: {})
                    .environmentObject(carroRepo)
            } else {
                Splash(stateLabel: ready ? "Sem carro pra screenshot" : "Preparando carro demo…",
                       isError: false)
            }
        }
        .task {
            for _ in 0..<15 {
                if !carroRepo.carros.isEmpty { break }
                try? await Task.sleep(nanoseconds: 100_000_000)
            }
            if let primeiro = carroRepo.carros.first {
                carroId = primeiro.id
            } else if let id = try? await carroRepo.create(
                apelido: "Demo setup", modelo: nil, categoria: nil, cor: nil
            ) {
                carroId = id
            }
            ready = true
        }
    }
}

/// Helper que cria um evento demo + abre detalhe direto na sheet
/// "Novo stint" pra screenshot rápido do StintModalView. Usado pelo
/// launch arg `--p1-stint-novo`.
private struct StintNovoLauncher: View {
    @EnvironmentObject private var eventoRepo: EventoRepository
    @State private var ready = false
    @State private var demoEventoId: String?

    var body: some View {
        Group {
            if ready, let eventoId = demoEventoId {
                EventoDetalheViewSheet(eventoId: eventoId, openSheet: .novoStint)
            } else {
                Splash(stateLabel: "Preparando stint demo…", isError: false)
            }
        }
        .task {
            for _ in 0..<15 {
                if !eventoRepo.eventos.isEmpty { break }
                try? await Task.sleep(nanoseconds: 100_000_000)
            }
            // Usa o evento ativo hoje (02/05) — começa vazio (sem mocks).
            // Cai pro primeiro evento da lista se a seed mudar.
            let ativoId = EventoRepository.seedAtivoId
            demoEventoId = eventoRepo.find(id: ativoId)?.id ?? eventoRepo.eventos.first?.id
            ready = true
        }
    }
}

/// Helper que cria um stint, finaliza (gera voltas) e abre PosStintView.
/// Usado pelo launch arg `--p1-pos-stint`.
private struct PosStintLauncher: View {
    @EnvironmentObject private var eventoRepo: EventoRepository
    @EnvironmentObject private var stintRepo: StintRepository
    @State private var stintId: String?
    @State private var prepared = false

    var body: some View {
        Group {
            if let id = stintId {
                PosStintView(
                    stintId: id,
                    contextoLinha: "Brasília · 02/05",
                    onClose: {}
                )
                .environmentObject(stintRepo)
            } else {
                Splash(stateLabel: prepared ? "Sem stint demo" : "Preparando stint demo…", isError: false)
            }
        }
        .task {
            await prepararStintDemo()
            prepared = true
        }
    }

    private func prepararStintDemo() async {
        // Espera repos bootarem.
        for _ in 0..<15 {
            if !eventoRepo.eventos.isEmpty && !stintRepo.pilotos.isEmpty { break }
            try? await Task.sleep(nanoseconds: 100_000_000)
        }
        guard let evento = eventoRepo.find(id: EventoRepository.seedAtivoId) ?? eventoRepo.eventos.first,
              let piloto = stintRepo.pilotos.first(where: { $0.id == PilotoRepository.pilotoFlavioId }) ?? stintRepo.pilotos.first else {
            return
        }
        do {
            let id = try await stintRepo.create(
                eventoId: evento.id,
                pilotoId: piloto.id,
                objetivoTipo: "Ataque",
                licaoFocada: "V-Min · apex",
                voltasPlanejadas: 12
            )
            _ = try await stintRepo.finalize(stintId: id, mediaVoltaMs: 102_500)
            self.stintId = id
        } catch {
            print("PosStintLauncher: prepare failed — \(error)")
        }
    }
}

/// EventoDetalheView wrapper que abre uma sheet específica (Novo stint
/// ou PosStint) ao montar — atalho pra screenshot do prompt #11.
private struct EventoDetalheViewSheet: View {
    @EnvironmentObject private var eventoRepo: EventoRepository
    @EnvironmentObject private var stintRepo: StintRepository
    @EnvironmentObject private var carroRepo: CarroRepository
    @EnvironmentObject private var pneuRepo: PneuRepository
    @EnvironmentObject private var combustivelRepo: CombustivelRepository
    @EnvironmentObject private var pendenciaRepo: PendenciaRepository
    @EnvironmentObject private var estoqueRepo: EstoqueRepository
    let eventoId: String
    let openSheet: WhichSheet

    enum WhichSheet { case novoStint }

    @State private var presented = false

    var body: some View {
        ZStack {
            EventoDetalheView(eventoId: eventoId, onClose: { presented = false })
                .environmentObject(eventoRepo)
                .environmentObject(stintRepo)
                .environmentObject(carroRepo)
                .environmentObject(pneuRepo)
                .environmentObject(combustivelRepo)
                .environmentObject(pendenciaRepo)
                .environmentObject(estoqueRepo)
            // Overlay invisível só pra disparar a sheet automaticamente.
            Color.clear
                .frame(width: 0, height: 0)
                .sheet(isPresented: $presented) {
                    switch openSheet {
                    case .novoStint:
                        StintModalView(
                            eventoId: eventoId,
                            proximoNumero: stintRepo.stintsPorEvento.count + 1,
                            contextoLinha: contextoLinha,
                            onCancel: { presented = false },
                            onCreated: { _ in presented = false }
                        )
                        .environmentObject(stintRepo)
                        .environmentObject(carroRepo)
                        .environmentObject(pneuRepo)
                        .environmentObject(combustivelRepo)
                    }
                }
                .task {
                    // Pequeno delay pra detalhe terminar de montar antes da sheet.
                    try? await Task.sleep(nanoseconds: 200_000_000)
                    presented = true
                }
        }
    }

    private var contextoLinha: String {
        guard let ev = eventoRepo.find(id: eventoId) else { return "" }
        let weekday = formatWeekdayLong(ev.evento.dataEvento)
        let dia = formatDayMonthShort(ev.evento.dataEvento)
        return "\(ev.pistaDisplay) · \(weekday.lowercased()) \(dia)"
    }
}

/// Helper que abre EventosListaView já com o detalhe do primeiro evento
/// passado (canonicamente 25/04 com 4 stints). Usado pelo launch arg
/// `--p1-evento-detalhe` pra screenshot rápida.
private struct EventosListaViewWithDetalhePadrao: View {
    @EnvironmentObject private var repo: EventoRepository
    @State private var initial: EventosSheet?
    @State private var ready = false

    var body: some View {
        Group {
            if ready {
                EventosListaView(initialSheet: initial)
            } else {
                Splash(stateLabel: "Abrindo evento…", isError: false)
            }
        }
        .task {
            // Espera o repo bootar (seed roda em bootstrap). 1.5s dá folga
            // pro screenshot script abrir a sheet sem flicker.
            for _ in 0..<15 {
                if !repo.eventos.isEmpty { break }
                try? await Task.sleep(nanoseconds: 100_000_000)
            }
            // Prefere o passado canônico (25/04). Cai pra primeiro evento
            // qualquer se a seed mudar de IDs.
            let alvoId = EventoRepository.seedPassado1Id
            if repo.find(id: alvoId) != nil {
                initial = .detalhe(eventoId: alvoId)
            } else if let primeiro = repo.eventos.first {
                initial = .detalhe(eventoId: primeiro.id)
            }
            ready = true
        }
    }
}

/// Helper que abre o CarroModalView do primeiro carro com a sheet de
/// cadastro de pneu já visível. Usado pelo launch arg `--p1-pneu-novo`
/// pra screenshot do PneuCadastroView.
private struct PneuNovoLauncher: View {
    @EnvironmentObject private var carroRepo: CarroRepository
    @EnvironmentObject private var pneuRepo: PneuRepository
    @State private var carroId: String?
    @State private var ready = false

    var body: some View {
        Group {
            if ready, let id = carroId {
                CarroModalView(
                    carroId: id,
                    initialPneuSheet: true,
                    onClose: {}
                )
                .environmentObject(carroRepo)
                .environmentObject(pneuRepo)
            } else {
                Splash(stateLabel: ready ? "Sem carro pra screenshot" : "Preparando carro demo…",
                       isError: false)
            }
        }
        .task {
            for _ in 0..<15 {
                if !carroRepo.carros.isEmpty { break }
                try? await Task.sleep(nanoseconds: 100_000_000)
            }
            if let primeiro = carroRepo.carros.first {
                carroId = primeiro.id
            } else {
                // Cria um carro demo só pra screenshot ter algo a abrir.
                if let id = try? await carroRepo.create(
                    apelido: "Demo pneu",
                    modelo: "Carro de mock",
                    categoria: nil,
                    cor: nil
                ) {
                    carroId = id
                }
            }
            ready = true
        }
    }
}

/// Launcher do `--p1-configurador`: abre `ConfiguradorTrechoView` direto
/// no primeiro trecho cadastrado do layout principal de Brasília. PR-B
/// da MS-1.4 — pra Flávio validar visualmente os 4 pontos canônicos
/// no simulador.
private struct ConfiguradorLauncher: View {
    @EnvironmentObject private var repo: TrackRepository
    @State private var segmentId: String?
    @State private var ready = false

    var body: some View {
        Group {
            if ready, let id = segmentId {
                NavigationStack {
                    ConfiguradorTrechoView(segmentId: id, onClose: {})
                }
            } else {
                Splash(stateLabel: "Preparando trecho demo…", isError: false)
            }
        }
        .task {
            for _ in 0..<20 {
                if !repo.tracks.isEmpty { break }
                try? await Task.sleep(nanoseconds: 100_000_000)
            }
            if let track = repo.tracks.first,
               let layout = repo.layouts(forTrackId: track.id).first,
               let primeiro = repo.trechos(forLayoutId: layout.id).first {
                segmentId = primeiro.id
            }
            ready = true
        }
    }
}

/// Helper que abre GaragemView já com a sheet de edição apontando pro
/// primeiro carro da lista (usado pelo launch arg `--p1-garagem-carro`).
/// Espera o repo bootar — se não houver carros ainda, abre só a lista.
private struct GaragemViewEditFirst: View {
    @EnvironmentObject private var repo: CarroRepository
    @State private var initial: GaragemSheet?
    @State private var ready = false

    var body: some View {
        Group {
            if ready {
                GaragemView(initialSheet: initial)
            } else {
                Splash(stateLabel: "Abrindo carro…", isError: false)
            }
        }
        .task {
            for _ in 0..<15 {
                if !repo.carros.isEmpty { break }
                try? await Task.sleep(nanoseconds: 100_000_000)
            }
            if let primeiro = repo.carros.first {
                initial = .editar(carroId: primeiro.id)
            }
            ready = true
        }
    }
}

private struct Splash: View {
    let stateLabel: String
    let isError: Bool

    var body: some View {
        VStack(spacing: 24) {
            Spacer()
            VStack(spacing: 4) {
                Text("P1 Fast")
                    .font(.system(size: 56, weight: .heavy, design: .default))
                    .tracking(-0.5)
                    .foregroundStyle(Color.text)
                Text("v\(Configuration.appVersion) · build \(Configuration.buildNumber)")
                    .font(.monoP1)
                    .foregroundStyle(Color.textMuted)
            }
            Spacer()
            Text(stateLabel)
                .font(.system(size: 14, weight: .medium, design: .monospaced))
                .multilineTextAlignment(.center)
                .foregroundStyle(isError ? Color.red : Color.text)
                .padding(.horizontal, Spacing.lg)
            Text(footerHint)
                .font(.system(size: 12, weight: .regular))
                .foregroundStyle(Color.textFaint)
                .multilineTextAlignment(.center)
                .padding(.horizontal, Spacing.xl)
                .padding(.bottom, Spacing.xl)
        }
        .frame(maxWidth: .infinity, maxHeight: .infinity)
        .background(Color.surface)
        .preferredColorScheme(.dark)
    }

    private var footerHint: String {
        let supa = Configuration.hasSupabaseCredentials ? "ok" : "não configurado"
        let daily = Configuration.hasDailyCredentials ? "ok" : "não configurado"
        return "Supabase: \(supa) · Daily.co: \(daily)"
    }
}

#Preview("ContentView — DB ok (Home cheio)") {
    let db = AppDatabase()
    return ContentView()
        .environmentObject(db)
        .task { await db.bootstrap() }
}

#Preview("Splash — idle") {
    Splash(stateLabel: "DB: subindo…", isError: false)
}
