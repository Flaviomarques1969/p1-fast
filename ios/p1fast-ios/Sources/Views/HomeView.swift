// ═══════════════════════════════════════════════════════════
// HomeView — port de mockup-home-cheio.html + mockup-home-vazio.html
// ═══════════════════════════════════════════════════════════
// Sprint 1A.2 — Prompt #8.
//
// Estados:
//   - .filled : tem 1+ carro ou 1+ evento → mostra hub completo
//                (3-stats no topo, evento ativo hoje destacado, próximo
//                 evento, lista de carros recentes, FAB, BottomNav).
//   - .empty  : zero carros e zero eventos → onboarding com 2 CTAs
//                ("Cadastrar primeiro carro" + "Criar primeiro evento").
//
// 1:1 com canônicos: `_design-reference/mockup-home-{cheio,vazio}.html`.
// Tokens só de Theme.swift. Tratamento "você", sem ícones decorativos.

import SwiftUI
import UIKit

enum HomeState {
    case filled(HomeData)
    case empty
}

/// Destinos navegáveis a partir da Home — alimentam o `NavigationPath`
/// quando o usuário toca BottomNav, FAB ou CTAs do estado vazio.
/// MS-10 Sprint D: cabeação mínima da Home pra desbloquear cadastro
/// de carro / criação de evento via iPhone real (antes só via launch
/// args do simulador).
enum HomeNavTarget: Hashable {
    case eventos
    case eventosNovo
    /// Antiga aba "Cadastros" — preservada (não some), mas o conteúdo agora
    /// vive dentro da Garagem. Não é mais um item do menu de baixo.
    case cadastros
    /// Aba "Pendências" (substituiu Cadastros no menu) — abre no próximo evento.
    case pendencias
    case garagem
    case garagemNovo
    /// Fluxo do carro empilhado (push) em vez de folha modal — assim o
    /// menu inferior fixo continua visível. 2026-05-31, pedido do Flávio.
    case carroHub(carroId: String)
    case carroCadastro(carroId: String)
    case manutencao(carroId: String)
    case estoque(carroId: String)
    /// Regulagens versionadas do carro + desempenho (pedido Flávio 07/10/2026).
    case regulagens(carroId: String)
    case eventoDetalhe(eventoId: String)
    /// Atalho dev — abre TelemetriaView (sessão demo descartável). Usado
    /// pra captura rápida em test drive sem passar pelo fluxo Evento →
    /// Stint. Botão fica embaixo do conteúdo da Home, marcado como
    /// "(dev)" pra não ser confundido com fluxo canônico.
    case telemetriaDemo
    /// Tela de TESTE do espelhamento ao vivo (viewer Daily.co + overlay GPS).
    /// Adicionada pra validar o vídeo do notebook no iPhone. Não faz parte
    /// do fluxo canônico — entrada explícita via botão "TESTE AO VIVO".
    case testeAoVivo
    /// Tela de ESPECTADOR (decisão Flávio 09/06): vídeo da pista em cima +
    /// dados básicos de volta/trecho do piloto embaixo.
    case assistir
    /// Planejamento do Stint no celular (decisão Flávio 15/06): é AQUI que se
    /// monta o Stint; o painel do computador é só o resultado. Aberto pelo
    /// botão "Stint" no canto superior direito da Home — que substituiu o
    /// botão temporário "Conta" (Conta/Sair migrou pra dentro da Garagem).
    /// Fase 0 = a porta (StintPlanejamentoView). Fases seguintes enchem o
    /// planejamento (solto/vinculado · propósito · treino · grava plano).
    case stintPlanejamento
    /// Tela do PLANEJAMENTO do Stint (propósito livre/testar/treinar +
    /// catálogo de treinos + ghost + voltas). eventoId nil = Stint livre;
    /// preenchido = vinculado a um evento.
    case stintPlano(eventoId: String?)
    /// Resumo estratégico de voltas (total + melhor + média de delta das 10
    /// melhores). Aberto pelo número "Voltas" da Home.
    case voltasResumo
    /// Lista de todos os stints. Aberto pelo número "Stints" da Home.
    case stintsLista
    /// Detalhe da melhor volta (tempo; mapa + por trecho quando houver volta
    /// real). Aberto pelo número "Melhor" da Home.
    case melhorVolta
}

/// Dados necessários para renderizar o estado cheio. Por enquanto vêm
/// como mock — Sprint 1A.6 troca pelo Repository real (GRDB +
/// sync drainer Supabase).
struct HomeData {
    let carrosTotal: Int
    let eventosTotal: Int
    let stintsTotal: Int
    /// Total de voltas reais e melhor tempo válido (ms). Default mantém os
    /// mocks/previews antigos que não passam esses campos.
    var voltasTotal: Int = 0
    var melhorVoltaMs: Int? = nil
    /// Prontidão do próximo evento (pendências resolvidas / total), 0–100.
    /// nil = sem dado (evento nunca teve checklist montada) → anel some.
    /// Alimenta o `HeroEventoCard`. Calculada no ReadyRoot (dado real,
    /// somente leitura) — a Home continua função pura do `HomeData`.
    var prontidaoPct: Int? = nil
    /// Pendências ainda abertas do próximo evento (total − resolvidas).
    /// 0 = nada aberto ou sem dado → linha de pendências some no herói.
    var pendenciasAbertas: Int = 0
    let eventoAtivoHoje: EventoMock?
    let proximoEvento: EventoMock?
    let carrosRecentes: [CarroMock]
    /// Stint acontecendo AGORA — alimenta o card "Stint ao vivo" no topo da
    /// primeira tela (Etapa 1, Flávio 25/06). nil = nada rodando.
    var stintAoVivo: StintAoVivoInfo? = nil
}

/// Resumo do stint ao vivo pro card da primeira tela — só o que o usuário
/// precisa pra reconhecer "está rolando agora" e tocar pra assistir.
struct StintAoVivoInfo: Equatable {
    /// Título curto: o tipo do objetivo ("Ataque") ou "Stint livre".
    let titulo: String
    /// Nome do piloto, quando houver.
    let piloto: String?
    /// Voltas já completadas no stint.
    let voltas: Int
}

struct EventoMock: Identifiable, Equatable {
    let id = UUID()
    /// "Brasília", "Interlagos", etc.
    let pista: String
    /// "Auto. Int. Nelson Piquet", "Auto. José Carlos Pace", etc.
    let pistaOficial: String?
    /// Data ISO `2026-05-02` (TZ neutra).
    let dataISO: String
    /// "09:00", "14:30" etc — nullable.
    let horario: String?
    /// Id REAL do evento (eventos.id) pra abrir o evento ao tocar no card.
    /// nil = dado de exemplo (não navegável).
    var eventoId: String? = nil
}

struct CarroMock: Identifiable, Equatable {
    let id = UUID()
    let apelido: String
    /// "Celta 1.4 turismo", "Honda Civic" etc.
    let modeloCategoria: String
    /// Cor do swatch (token Color).
    let cor: Color
    let stints: Int
    /// Id REAL do carro (carros.id) pra abrir a tela do carro ao tocar na
    /// linha. Vazio = dado de exemplo (não navegável), igual ao eventoId.
    var carroId: String = ""
}

// MARK: - View raiz

/// Fonte de verdade ESTÁVEL do caminho de navegação. Vive como
/// @StateObject no ReadyRoot (criado UMA vez), então o histórico de telas
/// sobrevive às recriações da HomeView disparadas pelos repositórios (timer
/// de sincronização a cada 30s, status de manutenção ao abrir o hub, etc.).
/// Antes o caminho era @State volátil dentro da HomeView e se perdia nessas
/// recriações, fazendo o "Cancelar" cair na tela inicial em vez de voltar
/// pra tela anterior (cobrado Flávio 2026-06-03).
final class NavRouter: ObservableObject {
    @Published var path = NavigationPath()
}

struct HomeView: View {
    let state: HomeState
    /// Opcional pra previews — quando presente, mostra SyncStatusBadge no
    /// header e abre SincronizacaoView no tap.
    var syncCoordinator: SyncCoordinator? = nil
    /// Closure opcional injetada por ContentView pra construir a
    /// TelemetriaView com queue + trackBundle (a Home não tem acesso
    /// direto aos repositórios). Quando nil, o atalho dev fica oculto.
    var telemetriaDevView: (() -> AnyView)? = nil
    /// Ação do botão "Stint" no topo da Home (iniciar o Stint). Injetada pelo
    /// dono dos dados (ReadyRoot), que decide o destino: se HOJE é dia de
    /// evento, abre direto no evento; senão, abre a tela que pergunta
    /// "vincular a um evento" ou "Stint livre" (decisão Flávio 15/06).
    var onStintTap: () -> Void = {}
    /// SÓ-DEV: rota inicial pré-empilhada — usada pelos launchers de mock
    /// pra validar telas profundas no simulador sem passar pelo login.
    var initialRoute: [HomeNavTarget] = []
    @State private var navSelection: BottomNavItem.ID?
    @EnvironmentObject private var router: NavRouter
    private let navItems: [BottomNavItem] = [
        BottomNavItem("Home"),
        BottomNavItem("Eventos"),
        BottomNavItem("Pendências"),
        BottomNavItem("Garagem"),
    ]

    var body: some View {
        VStack(spacing: 0) {
            NavigationStack(path: $router.path) {
                shell
                    .navigationDestination(for: HomeNavTarget.self) { target in
                        destinationView(for: target)
                    }
            }
            // Menu inferior FIXO: fica FORA do NavigationStack, então
            // permanece visível em TODA tela empilhada (hub do carro,
            // cadastro, estoque, detalhe de evento…). 2026-05-31, pedido
            // do Flávio — antes cada tela desenhava o seu, e as telas de
            // detalhe (abertas como folha modal) cobriam o menu.
            BottomNav(items: navItems, selection: $navSelection, onSelect: handleNavSelect)
        }
        .background(Color.surface)
        .preferredColorScheme(.dark)
        .onAppear {
            if navSelection == nil { navSelection = navItems.first?.id }
            if router.path.isEmpty {
                for r in initialRoute { router.path.append(r) }
            }
        }
    }

    private var shell: some View {
        ScrollViewReader { proxy in
            ScrollView {
                content
                    .padding(.horizontal, Spacing.lg)
                    .padding(.top, Spacing.md)
                    .padding(.bottom, 32)
                    .frame(maxWidth: .infinity, alignment: .leading)
                    .id("home-fim")
            }
            .background(Color.surface)
            .onAppear {
                // SÓ-DEV (prova por foto, mesmo padrão do --p1-scroll-ferramentas
                // da Garagem): rola a Home até o fim (números do rodapé). Sem
                // efeito no app real (só entra com o launch arg).
                if ProcessInfo.processInfo.arguments.contains("--p1-scroll-home-fim") {
                    DispatchQueue.main.asyncAfter(deadline: .now() + 0.6) {
                        proxy.scrollTo("home-fim", anchor: .bottom)
                    }
                }
            }
        }
    }

    @ViewBuilder
    private var content: some View {
        // Home "Dia de Pista" (Conceito A, Flávio 2026-07-11). O estado cheio
        // é montado pela FilledContent contra o CONTRATO (herói + ao vivo +
        // melhor volta + carros + números). Os botões antigos "ASSISTIR AO
        // VIVO"/"TESTE AO VIVO" e a caixa "ATALHOS DEV" saíram da Home — as
        // telas continuam existindo (structs preservados abaixo; a porta pras
        // ferramentas de teste passa a ser a Garagem, área da J4). O indicador
        // "ao vivo" agora é a AoVivoRow dentro do estado cheio.
        VStack(alignment: .leading, spacing: Spacing.lg) {
            switch state {
            case .filled(let data):
                FilledContent(data: data, onStint: onStintTap,
                              onOpen: { router.path.append($0) })
            case .empty:
                EmptyContent(
                    onCadastrarCarro: { router.path.append(HomeNavTarget.garagemNovo) },
                    onCriarEvento: { router.path.append(HomeNavTarget.eventosNovo) }
                )
            }
        }
    }

    @ViewBuilder
    private func destinationView(for target: HomeNavTarget) -> some View {
        // Fix tab-bar: cada sub-view recebe o handler do menu de baixo
        // pra que o usuário possa pular pra outra aba sem precisar
        // voltar manualmente pra Home antes. Quando a sub-view chama
        // este handler, navPath é resetado e o novo destino empilhado.
        let nav: (BottomNavItem) -> Void = { item in
            navigateFromSubView(to: item)
        }
        switch target {
        case .eventos:
            EventosListaView(onNavSelect: nav)
        case .eventosNovo:
            EventosListaView(initialSheet: .novo, onNavSelect: nav)
        case .cadastros:
            PessoasView(onNavSelect: nav)
        case .pendencias:
            PendenciasProximoEventoLauncher()
        case .garagem:
            GaragemView(onNavSelect: nav, syncCoordinator: syncCoordinator)
        case .garagemNovo:
            GaragemView(initialSheet: .novo, onNavSelect: nav, syncCoordinator: syncCoordinator)
        case .carroHub(let id):
            CarroHubView(carroId: id, onClose: { voltarUmaTela() })
        case .carroCadastro(let id):
            CarroModalView(carroId: id, onClose: { voltarUmaTela() })
        case .manutencao(let id):
            ManutencaoConsumiveisView(carroId: id, onClose: { voltarUmaTela() })
        case .estoque(let id):
            PecaListaView(carroInicial: id, onClose: { voltarUmaTela() })
        case .regulagens(let id):
            RegulagensView(carroId: id)
        case .eventoDetalhe(let id):
            EventoDetalheView(eventoId: id, onClose: { voltarUmaTela() })
        case .telemetriaDemo:
            if let builder = telemetriaDevView {
                builder()
            } else {
                EmptyView()
            }
        case .testeAoVivo:
            TesteAoVivoView(onClose: { voltarUmaTela() })
                .navigationBarBackButtonHidden(true)
        case .assistir:
            AssistirView(onClose: { voltarUmaTela() })
                .navigationBarBackButtonHidden(true)
        case .stintPlanejamento:
            StintPlanejamentoView()
        case .stintPlano(let eventoId):
            // Decisão Flávio 15/06 ("uma tela só"): o planejamento livre abre o
            // StintModalView (propósito/treino + pneu/paradas), não mais a tela
            // separada StintPlanoView (preservada no projeto, sem rota).
            StintSoltoLauncher(eventoId: eventoId)
        case .voltasResumo:
            VoltasResumoView(onClose: { voltarUmaTela() })
        case .stintsLista:
            StintsListaView(onAbrirEvento: { router.path.append(HomeNavTarget.eventoDetalhe(eventoId: $0)) },
                            onClose: { voltarUmaTela() })
        case .melhorVolta:
            MelhorVoltaView(onClose: { voltarUmaTela() })
        }
    }

    /// Volta exatamente UMA tela. Fecha o teclado antes (um campo em edição
    /// poderia fazer a pilha colapsar) e faz pop incremental do caminho — que
    /// agora é estável (NavRouter), então o "Cancelar"/voltar leva pra tela
    /// anterior em vez de cair na tela inicial (cobrado Flávio 2026-06-03).
    private func voltarUmaTela() {
        UIApplication.shared.sendAction(
            #selector(UIResponder.resignFirstResponder), to: nil, from: nil, for: nil)
        if !router.path.isEmpty { router.path.removeLast() }
    }

    /// Handler usado pelas sub-views quando o usuário toca em outro
    /// item do menu inferior. Reset do navPath + push do novo destino.
    /// "Home" só limpa o stack (volta pra raiz).
    private func navigateFromSubView(to item: BottomNavItem) {
        router.path = NavigationPath()
        switch item.label {
        case "Home":
            break
        case "Eventos":
            router.path.append(HomeNavTarget.eventos)
        case "Pendências":
            router.path.append(HomeNavTarget.pendencias)
        case "Garagem":
            router.path.append(HomeNavTarget.garagem)
        default:
            break
        }
    }

    /// Menu inferior fixo: tocar num item SEMPRE volta à raiz daquela aba
    /// (zera o histórico) e marca a aba ativa. Vale de qualquer
    /// profundidade — inclusive de dentro do hub/cadastro/estoque.
    private func handleNavSelect(_ item: BottomNavItem) {
        navSelection = item.id
        router.path = NavigationPath()
        switch item.label {
        case "Home":
            break // a raiz do stack já é a Home
        case "Eventos":
            router.path.append(HomeNavTarget.eventos)
        case "Pendências":
            router.path.append(HomeNavTarget.pendencias)
        case "Garagem":
            router.path.append(HomeNavTarget.garagem)
        default:
            break
        }
    }
}

// MARK: - Estado cheio

private struct FilledContent: View {
    let data: HomeData
    /// Toque no botão "Stint" do topo — decide o destino no dono dos dados
    /// (hoje é dia de evento? abre no evento. Senão, pergunta vincular/livre).
    var onStint: () -> Void = {}
    /// Abre uma tela a partir de um número/cartão da Home (injetado pela
    /// HomeView, que tem o caminho de navegação).
    var onOpen: (HomeNavTarget) -> Void = { _ in }

    var body: some View {
        VStack(alignment: .leading, spacing: Spacing.lg) {
            // 1. CABEÇALHO — "P1 Fast" (P1 branco + Fast azul) + acesso à conta
            //    discreto (avatar). Conta/Sair vive dentro da Garagem hoje, então
            //    o avatar abre a Garagem. O botão "Stint" saiu daqui — a ação
            //    principal "Iniciar Stint" agora mora DENTRO do herói.
            HStack(alignment: .center) {
                (Text("P1 ").foregroundStyle(Color.text)
                 + Text("Fast").foregroundStyle(Color.accent))
                    .font(.system(size: 24, weight: .heavy))
                    .tracking(-0.72)
                Spacer(minLength: 0)
                Button { onOpen(.garagem) } label: {
                    Image(systemName: "person.crop.circle")
                        .font(.system(size: 24, weight: .regular))
                        .foregroundStyle(Color.textMuted)
                }
                .buttonStyle(.plain)
            }
            .padding(.horizontal, Spacing.xs)
            .padding(.top, Spacing.xs)

            // 2. HERÓI DO EVENTO — próximo evento / evento de hoje, com prontidão
            //    real e a ação "Iniciar Stint". Sem evento futuro → herói honesto
            //    "Sem eventos planejados" com atalho "Criar evento".
            heroSection

            // 3. AO VIVO — indicador de "ao vivo agora" → tela de espectador.
            //    Alimentado pelo stint ao vivo preservado (Etapa 1, Flávio 25/06):
            //    há stint rolando → ponto verde + subtítulo; senão, entrada calma.
            AoVivoRow(
                aoVivoAgora: data.stintAoVivo != nil,
                subtitulo: subtituloAoVivo,
                onTap: { onOpen(.assistir) }
            )

            // 4. MELHOR VOLTA — tempo real (dado honesto: "—" sem volta gravada).
            secaoTitulo("Sua melhor volta", link: "Histórico") { onOpen(.melhorVolta) }
            MelhorVoltaCard(
                melhorMs: data.melhorVoltaMs,
                contexto: nil,
                evolucaoMs: nil,
                onTap: { onOpen(.melhorVolta) }
            )

            // 5. CARROS — até 3 carros reais; toca → hub do carro. Link "Garagem"
            //    no título abre a garagem inteira.
            if !data.carrosRecentes.isEmpty {
                secaoTitulo("Seus carros", link: "Garagem") { onOpen(.garagem) }
                VStack(spacing: Spacing.sm) {
                    ForEach(Array(data.carrosRecentes.prefix(3))) { carro in
                        CarroRowCompacta(
                            apelido: carro.apelido,
                            sub: carro.modeloCategoria,
                            cor: carro.cor,
                            stints: carro.stints,
                            onTap: carro.carroId.isEmpty ? nil : { onOpen(.carroHub(carroId: carro.carroId)) }
                        )
                    }
                }
            }

            // 6. NÚMEROS — rodapé discreto (eventos / voltas / stints), clicáveis.
            NumerosRodape(
                eventos: data.eventosTotal,
                voltas: data.voltasTotal,
                stints: data.stintsTotal,
                onEventos: { onOpen(.eventos) },
                onVoltas: { onOpen(.voltasResumo) },
                onStints: { onOpen(.stintsLista) }
            )
        }
    }

    /// Herói do topo. Escolhe evento de hoje > próximo evento; sem nenhum,
    /// mostra o herói honesto de "sem eventos" com atalho pra criar. Passa a
    /// data ISO CRUA — o `HeroEventoCard` formata internamente (igual ao real).
    @ViewBuilder
    private var heroSection: some View {
        if let ev = data.eventoAtivoHoje ?? data.proximoEvento {
            HeroEventoCard(
                pista: ev.pista,
                dataISO: ev.dataISO,
                pistaOficial: ev.pistaOficial,
                horario: ev.horario,
                diasAte: data.eventoAtivoHoje != nil ? 0 : max(0, daysFromTodayToISO(ev.dataISO)),
                prontidaoPct: data.prontidaoPct,
                pendenciasAbertas: data.pendenciasAbertas,
                onPendencias: { onOpen(.pendencias) },
                onStint: onStint
            )
        } else {
            HeroSemEvento(onCriarEvento: { onOpen(.eventosNovo) })
        }
    }

    /// Subtítulo da AoVivoRow a partir do stint ao vivo (quando há um rolando).
    private var subtituloAoVivo: String? {
        guard let v = data.stintAoVivo else { return nil }
        var partes = [v.titulo]
        if let p = v.piloto, !p.isEmpty { partes.append(p) }
        partes.append(v.voltas == 1 ? "1 volta" : "\(v.voltas) voltas")
        return partes.joined(separator: " · ")
    }

    /// Título de seção com um link discreto à direita (ex.: "Seus carros" ·
    /// "Garagem"). Mesmo padrão visual das seções da referência aprovada.
    @ViewBuilder
    private func secaoTitulo(_ titulo: String, link: String, onLink: @escaping () -> Void) -> some View {
        HStack(alignment: .firstTextBaseline) {
            Text(titulo.uppercased())
                .font(.system(size: 11, weight: .semibold))
                .tracking(1.54)
                .foregroundStyle(Color.textFaint)
            Spacer(minLength: 0)
            Button(action: onLink) {
                Text(link)
                    .font(.system(size: 12, weight: .semibold))
                    .foregroundStyle(Color.textFaint)
            }
            .buttonStyle(.plain)
        }
        .padding(.horizontal, Spacing.xs)
        .padding(.top, Spacing.sm)
    }

    /// Embrulha o card do evento num link que abre o evento (decisão Flávio
    /// 15/06: tocar no próximo evento vai pra dentro daquele evento). Só vira
    /// link quando há id real; com dado de exemplo (eventoId nil) fica estático.
    @ViewBuilder
    private func eventoLink<Content: View>(_ ev: EventoMock, @ViewBuilder _ card: () -> Content) -> some View {
        if let id = ev.eventoId {
            NavigationLink(value: HomeNavTarget.eventoDetalhe(eventoId: id)) { card() }
                .buttonStyle(.plain)
        } else {
            card()
        }
    }

    /// Mesmo padrão do eventoLink: a linha do carro vira link pra tela do
    /// carro (CarroHubView) quando há id real; com dado de exemplo
    /// (carroId vazio) fica estática.
    @ViewBuilder
    private func carroLink<Content: View>(_ c: CarroMock, @ViewBuilder _ row: () -> Content) -> some View {
        if !c.carroId.isEmpty {
            NavigationLink(value: HomeNavTarget.carroHub(carroId: c.carroId)) { row() }
                .buttonStyle(.plain)
        } else {
            row()
        }
    }

    /// "Hoje em Brasília" se há evento ativo, senão "Próximo evento em N dias",
    /// senão "Pronto pra primeira pedalada".
    private func headerStatusLine(data: HomeData) -> AttributedString {
        if let ativo = data.eventoAtivoHoje {
            var s = AttributedString("Hoje em \(ativo.pista)")
            if let range = s.range(of: ativo.pista) {
                s[range].foregroundColor = Color.accent
            }
            return s
        }
        if let proximo = data.proximoEvento {
            let dias = daysFromTodayToISO(proximo.dataISO)
            let label = dias == 1 ? "amanhã" : "em \(dias) dias"
            var s = AttributedString("Próximo evento \(label)")
            if let range = s.range(of: label) {
                s[range].foregroundColor = Color.accent
            }
            return s
        }
        return AttributedString("Sem eventos planejados")
    }
}

// MARK: - Herói sem evento

/// Variante honesta do herói quando não há evento de hoje nem próximo evento:
/// diz "Sem eventos planejados" e oferece o atalho "Criar evento". Fica no
/// lugar do `HeroEventoCard` no topo da Home (decisão do mandato J5). Não é
/// componente das J1–J3 — é estrutura da Home, então mora aqui.
private struct HeroSemEvento: View {
    let onCriarEvento: () -> Void

    var body: some View {
        VStack(alignment: .leading, spacing: Spacing.md) {
            Text("Nenhum evento")
                .font(.system(size: 10, weight: .bold))
                .tracking(1.4)
                .textCase(.uppercase)
                .foregroundStyle(Color.textFaint)
            Text("Sem eventos planejados")
                .font(.system(size: 22, weight: .bold))
                .tracking(-0.44)
                .foregroundStyle(Color.text)
            Text("Crie um evento pra montar as pendências e abrir o cockpit no dia de pista.")
                .font(.system(size: 13, weight: .regular))
                .foregroundStyle(Color.textMuted)
                .fixedSize(horizontal: false, vertical: true)
            Button(action: onCriarEvento) {
                Text("Criar evento")
                    .font(.system(size: 16, weight: .bold))
                    .foregroundStyle(Color.onAccent)
                    .frame(maxWidth: .infinity)
                    .padding(.vertical, 15)
                    .background(RoundedRectangle(cornerRadius: 14, style: .continuous).fill(Color.accent))
                    .shadow(color: Color.accent.opacity(0.22), radius: 14, x: 0, y: 8)
            }
            .buttonStyle(.plain)
            .padding(.top, Spacing.xs)
        }
        .padding(18)
        .frame(maxWidth: .infinity, alignment: .leading)
        .background(RoundedRectangle(cornerRadius: 20, style: .continuous).fill(Color.surfaceRaised))
        .overlay(RoundedRectangle(cornerRadius: 20, style: .continuous).stroke(Color.border, lineWidth: 1))
    }
}

// MARK: - Cards

/// Card destacado em accent — evento ativo hoje. Espelha o `.card` do
/// mockup-home-cheio "Stint em andamento" mas com border accent (focus
/// visual do estado "está acontecendo agora").
/// Card destacado do STINT AO VIVO — topo da primeira tela quando há um stint
/// rodando agora (Etapa 1, Flávio 25/06). Borda accent + ponto pulsando pra
/// ler como "ao vivo". Toca pra abrir a tela do espectador (vídeo + dados).
private struct StintAoVivoCard: View {
    let info: StintAoVivoInfo

    var body: some View {
        Card(style: .accent) {
            VStack(alignment: .leading, spacing: Spacing.sm) {
                HStack(spacing: 7) {
                    AoVivoDot()
                    Text("STINT AO VIVO")
                        .font(.system(size: 11, weight: .semibold))
                        .tracking(1.1)
                        .foregroundStyle(Color.accent)
                }
                Text(info.titulo)
                    .font(.system(size: 18, weight: .semibold))
                    .tracking(-0.27)
                    .foregroundStyle(Color.text)
                Text(subtitulo)
                    .font(.system(size: 13, weight: .regular))
                    .foregroundStyle(Color.textFaint)
            }
        }
    }

    private var subtitulo: String {
        let voltasTxt = info.voltas == 1 ? "1 volta" : "\(info.voltas) voltas"
        if let p = info.piloto, !p.isEmpty { return "\(p) · \(voltasTxt)" }
        return voltasTxt
    }
}

/// Ponto que pulsa — sinal visual de "ao vivo". Traço, sem emoji.
private struct AoVivoDot: View {
    @State private var on = false
    var body: some View {
        Circle()
            .fill(Color.accent)
            .frame(width: 9, height: 9)
            .opacity(on ? 0.35 : 1)
            .animation(.easeInOut(duration: 0.9).repeatForever(autoreverses: true), value: on)
            .onAppear { on = true }
    }
}

private struct EventoAtivoHojeCard: View {
    let evento: EventoMock

    var body: some View {
        Card(style: .accent) {
            VStack(alignment: .leading, spacing: Spacing.sm) {
                Eyebrow(text: "Ativo · hoje")
                Text("\(evento.pista) · \(formatDateLong(evento.dataISO))")
                    .font(.system(size: 18, weight: .semibold))
                    .tracking(-0.27)
                    .foregroundStyle(Color.text)
                if let oficial = evento.pistaOficial {
                    Text(subtitleLine(evento: evento, oficial: oficial))
                        .font(.system(size: 13, weight: .regular))
                        .foregroundStyle(Color.textFaint)
                }
            }
        }
    }

    private func subtitleLine(evento: EventoMock, oficial: String) -> String {
        if let h = evento.horario {
            return "\(formatWeekdayShort(evento.dataISO)), \(formatDateShort(evento.dataISO)) · \(h) · \(oficial)"
        }
        return "\(formatWeekdayShort(evento.dataISO)), \(formatDateShort(evento.dataISO)) · \(oficial)"
    }
}

/// Card neutro — próximo evento agendado. Espelha o `.card` "Próximo
/// evento" do mockup com countdown grande.
private struct ProximoEventoCard: View {
    let evento: EventoMock
    let hojeISO: String

    private var dias: Int {
        daysBetween(fromISO: hojeISO, toISO: evento.dataISO)
    }

    var body: some View {
        Card {
            VStack(alignment: .leading, spacing: Spacing.sm) {
                Eyebrow(text: "Próximo evento")

                HStack(alignment: .lastTextBaseline, spacing: Spacing.sm) {
                    Text("\(dias)")
                        .font(.system(size: 36, weight: .semibold))
                        .monospacedDigit()
                        .tracking(-1.08) // -0.03em em 36pt
                        .foregroundStyle(Color.accent)
                    Text(dias == 1 ? "DIA" : "DIAS")
                        .font(.system(size: 11, weight: .medium))
                        .tracking(1.1) // 0.1em em 11pt
                        .foregroundStyle(Color.textFaint)
                }

                Text("\(evento.pista) · \(formatDateLong(evento.dataISO))")
                    .font(.system(size: 18, weight: .semibold))
                    .tracking(-0.27)
                    .foregroundStyle(Color.text)
                    .padding(.top, Spacing.xs)

                if let oficial = evento.pistaOficial {
                    Text("\(formatWeekdayShort(evento.dataISO)), \(formatDateShort(evento.dataISO)) · \(oficial)")
                        .font(.system(size: 13, weight: .regular))
                        .foregroundStyle(Color.textFaint)
                }
            }
        }
    }
}

// MARK: - Carros recentes

/// Linha de carro — espelha `.event` do mockup-home-cheio (mesma estrutura
/// flex: avatar/swatch + body com nome + sub + meta tags + chev).
private struct CarroRow: View {
    let carro: CarroMock

    var body: some View {
        HStack(alignment: .top, spacing: 14) {
            RoundedRectangle(cornerRadius: 10, style: .continuous)
                .fill(carro.cor)
                .frame(width: 52, height: 52)
                .overlay(
                    RoundedRectangle(cornerRadius: 10)
                        .stroke(Color.border, lineWidth: 1)
                )

            VStack(alignment: .leading, spacing: 3) {
                Text(carro.apelido)
                    .font(.system(size: 16, weight: .semibold))
                    .tracking(-0.08) // -0.005em em 16pt
                    .foregroundStyle(Color.text)
                Text(carro.modeloCategoria)
                    .font(.system(size: 12, weight: .regular))
                    .foregroundStyle(Color.textFaint)
                HStack(spacing: 6) {
                    EventTag(text: "\(carro.stints) stints")
                }
                .padding(.top, Spacing.sm)
            }

            Spacer(minLength: 0)

            Text("›")
                .font(.system(size: 14, weight: .regular))
                .foregroundStyle(Color.textMuted)
                .frame(width: 24, height: 24)
                .background(
                    RoundedRectangle(cornerRadius: 8, style: .continuous)
                        .fill(Color.surfaceHover)
                )
                .padding(.top, 14)
        }
        .padding(.horizontal, Spacing.md)
        .padding(.vertical, 14)
        .frame(maxWidth: .infinity, alignment: .leading)
        .background(
            RoundedRectangle(cornerRadius: Radius.md, style: .continuous)
                .fill(Color.surfaceRaised)
        )
        .overlay(
            RoundedRectangle(cornerRadius: Radius.md, style: .continuous)
                .stroke(Color.border, lineWidth: 1)
        )
    }
}

/// Mini-tag inline igual `.tag` do mockup-home-cheio. Texto puro,
/// uppercase 10pt, border-radius pill.
struct EventTag: View {
    let text: String
    let kind: TagKind

    init(text: String, kind: TagKind = .neutral) {
        self.text = text
        self.kind = kind
    }

    enum TagKind {
        case neutral, bom, atencao, ouro, accent
    }

    private var foreground: Color {
        switch kind {
        case .neutral: return Color.textFaint
        case .bom: return Color.bom
        case .atencao: return Color.atencao
        case .ouro: return Color.ouro
        case .accent: return Color.accent
        }
    }

    private var borderColor: Color {
        switch kind {
        case .neutral: return Color.border
        case .bom: return Color.bom.opacity(0.45)
        case .atencao: return Color.atencao.opacity(0.45)
        case .ouro: return Color.ouro.opacity(0.45)
        case .accent: return Color.accent.opacity(0.45)
        }
    }

    private var background: Color {
        switch kind {
        case .neutral: return Color.clear
        case .bom: return Color.bom.opacity(0.12)
        case .atencao: return Color.atencao.opacity(0.12)
        case .ouro: return Color.ouro.opacity(0.12)
        case .accent: return Color.accent.opacity(0.10)
        }
    }

    var body: some View {
        Text(text.uppercased())
            .font(.system(size: 10, weight: .semibold))
            .monospacedDigit()
            .tracking(0.6) // 0.06em em 10pt
            .foregroundStyle(foreground)
            .padding(.horizontal, Spacing.sm)
            .padding(.vertical, 3)
            .background(Capsule().fill(background))
            .overlay(Capsule().stroke(borderColor, lineWidth: 1))
    }
}

// MARK: - Estado vazio

private struct EmptyContent: View {
    let onCadastrarCarro: () -> Void
    let onCriarEvento: () -> Void

    var body: some View {
        VStack(alignment: .leading, spacing: Spacing.lg) {
            Text("P1 FAST")
                .font(.system(size: 11, weight: .semibold))
                .tracking(1.98) // 0.18em em 11pt
                .foregroundStyle(Color.textFaint)
                .padding(.horizontal, Spacing.xs)
                .padding(.top, Spacing.sm)

            VStack(alignment: .leading, spacing: Spacing.lg) {
                Eyebrow(text: "Vamos começar")

                Text("Comece pela garagem.")
                    .font(.system(size: 28, weight: .semibold))
                    .tracking(-0.7) // -0.025em em 28pt
                    .foregroundStyle(Color.text)
                    .lineSpacing(4)

                Text("O P1 Fast organiza todo ritual de track day — antes, durante e depois. Cadastre o seu carro pra ter setup, pneus e configurações por evento.")
                    .font(.system(size: 14, weight: .regular))
                    .foregroundStyle(Color.textMuted)
                    .lineSpacing(6)
                    .frame(maxWidth: 340, alignment: .leading)

                VStack(spacing: 10) {
                    bullet(num: "1", primaryText: "Cadastre seu primeiro carro", suffix: " — apelido, modelo, categoria, cor.")
                    bullet(num: "2", primaryText: "Crie um evento", suffix: " — autódromo, data, janela do dia.")
                    bullet(num: "3", primaryText: "No dia, registre stints", suffix: " e abra o cockpit no carro.")
                }
                .padding(.top, 6)

                VStack(spacing: 10) {
                    PrimaryCTAButton(label: "Cadastrar primeiro carro", action: onCadastrarCarro)
                    SecondaryCTAButton(label: "Criar primeiro evento", action: onCriarEvento)
                }
                .padding(.top, 6)
            }
            .padding(.horizontal, Spacing.xs)
            .padding(.top, Spacing.lg)
        }
    }

    @ViewBuilder
    private func bullet(num: String, primaryText: String, suffix: String) -> some View {
        HStack(alignment: .top, spacing: Spacing.md) {
            Text(num)
                .font(.system(size: 13, weight: .semibold))
                .monospacedDigit()
                .foregroundStyle(Color.onAccent)
                .frame(width: 26, height: 26)
                .background(Circle().fill(Color.accent))

            (Text(primaryText).foregroundStyle(Color.text).fontWeight(.semibold)
                + Text(suffix).foregroundStyle(Color.textMuted))
                .font(.system(size: 13, weight: .regular))
                .lineSpacing(3)
                .frame(maxWidth: .infinity, alignment: .leading)
        }
        .padding(.horizontal, Spacing.md)
        .padding(.vertical, 14)
        .background(
            RoundedRectangle(cornerRadius: Radius.md, style: .continuous)
                .fill(Color.surfaceRaised)
        )
        .overlay(
            RoundedRectangle(cornerRadius: Radius.md, style: .continuous)
                .stroke(Color.border, lineWidth: 1)
        )
    }
}

// MARK: - CTA buttons (estado vazio)

private struct PrimaryCTAButton: View {
    let label: String
    let action: () -> Void
    @State private var isPressed = false

    var body: some View {
        Button(action: action) {
            HStack(spacing: Spacing.sm) {
                Text("+")
                    .font(.system(size: 18, weight: .medium))
                Text(label)
                    .font(.system(size: 15, weight: .semibold))
                    .tracking(-0.075) // -0.005em em 15pt
            }
            .foregroundStyle(Color.onAccent)
            .padding(.vertical, 16)
            .frame(maxWidth: .infinity)
            .background(
                RoundedRectangle(cornerRadius: Radius.md, style: .continuous)
                    .fill(Color.accent)
            )
            .shadow(color: Color.accent.opacity(0.25), radius: 14, x: 0, y: 10)
            .scaleEffect(isPressed ? 0.97 : 1.0)
        }
        .buttonStyle(.plain)
        .animation(Layout.snap, value: isPressed)
        .simultaneousGesture(
            DragGesture(minimumDistance: 0)
                .onChanged { _ in isPressed = true }
                .onEnded { _ in isPressed = false }
        )
    }
}

private struct SecondaryCTAButton: View {
    let label: String
    let action: () -> Void

    var body: some View {
        Button(action: action) {
            Text(label)
                .font(.system(size: 15, weight: .semibold))
                .tracking(-0.075)
                .foregroundStyle(Color.text)
                .padding(.vertical, 16)
                .frame(maxWidth: .infinity)
                .background(
                    RoundedRectangle(cornerRadius: Radius.md, style: .continuous)
                        .fill(Color.surfaceRaised)
                )
                .overlay(
                    RoundedRectangle(cornerRadius: Radius.md, style: .continuous)
                        .stroke(Color.border, lineWidth: 1)
                )
        }
        .buttonStyle(.plain)
    }
}

// MARK: - Helpers de data
//
// Formatadores conscientes do timezone do device. ISO de input é
// `YYYY-MM-DD` (TZ-neutral) — interpretamos como meia-noite no TZ
// atual pra cálculos relativos consistentes ("hoje", "em N dias").
//
// Exemplo: para 2026-05-02 em pt-BR retorna:
//   formatDateLong   → "2 de maio"
//   formatDateShort  → "02/05"
//   formatWeekdayShort → "Sábado"

private func parseISODate(_ iso: String) -> Date? {
    let f = DateFormatter()
    f.calendar = Calendar(identifier: .iso8601)
    f.locale = Locale(identifier: "pt_BR")
    f.dateFormat = "yyyy-MM-dd"
    return f.date(from: iso)
}

private func formatDateLong(_ iso: String) -> String {
    guard let date = parseISODate(iso) else { return iso }
    let f = DateFormatter()
    f.locale = Locale(identifier: "pt_BR")
    f.dateFormat = "d 'de' MMMM"
    return f.string(from: date)
}

private func formatDateShort(_ iso: String) -> String {
    guard let date = parseISODate(iso) else { return iso }
    let f = DateFormatter()
    f.locale = Locale(identifier: "pt_BR")
    f.dateFormat = "dd/MM"
    return f.string(from: date)
}

private func formatWeekdayShort(_ iso: String) -> String {
    guard let date = parseISODate(iso) else { return "" }
    let f = DateFormatter()
    f.locale = Locale(identifier: "pt_BR")
    f.dateFormat = "EEEE"
    return f.string(from: date).capitalized
}

private func todayISO() -> String {
    let f = DateFormatter()
    f.locale = Locale(identifier: "pt_BR")
    f.dateFormat = "yyyy-MM-dd"
    return f.string(from: Date())
}

private func daysBetween(fromISO: String, toISO: String) -> Int {
    guard let from = parseISODate(fromISO), let to = parseISODate(toISO) else { return 0 }
    let cal = Calendar(identifier: .iso8601)
    return cal.dateComponents([.day], from: cal.startOfDay(for: from),
                              to: cal.startOfDay(for: to)).day ?? 0
}

private func daysFromTodayToISO(_ iso: String) -> Int {
    daysBetween(fromISO: todayISO(), toISO: iso)
}

// MARK: - Mock data (Sprint 1A.6 troca pelo Repository real)

extension HomeData {
    static let mockFilled = HomeData(
        carrosTotal: 2,
        eventosTotal: 12,
        stintsTotal: 47,
        voltasTotal: 158,
        melhorVoltaMs: 102300,
        prontidaoPct: 64,
        pendenciasAbertas: 3,
        eventoAtivoHoje: EventoMock(
            pista: "Brasília",
            pistaOficial: "Auto. Int. Nelson Piquet",
            dataISO: "2026-05-02",
            horario: "09:00"
        ),
        proximoEvento: EventoMock(
            pista: "Brasília",
            pistaOficial: "Auto. Int. Nelson Piquet",
            dataISO: "2026-05-15",
            horario: "08:30"
        ),
        carrosRecentes: [
            CarroMock(
                apelido: "Celta 1.4",
                modeloCategoria: "Chevrolet · Turismo",
                cor: Color(red: 30.0/255, green: 100.0/255, blue: 180.0/255), // azul Chevrolet
                stints: 31
            ),
            CarroMock(
                apelido: "Honda Civic",
                modeloCategoria: "Honda · Sedã",
                cor: Color(red: 130.0/255, green: 130.0/255, blue: 138.0/255), // cinza
                stints: 16
            ),
        ]
    )
}

// MARK: - Atalhos dev

/// Caixa discreta com atalhos exclusivos pra desenvolvimento. Borda
/// cinza, label "ATALHOS DEV", **não faz parte do mockup canônico** —
/// some quando o ContentView resolver os entry points reais (Stint
/// real → captura ao vivo).
/// Botão que abre a tela de ESPECTADOR (vídeo da pista + volta/trecho).
/// Decisão Flávio 09/06 — é a tela de produto; o TESTE AO VIVO continua
/// embaixo como ferramenta de validação de campo.
private struct AssistirButton: View {
    let onAbrir: () -> Void

    var body: some View {
        Button(action: onAbrir) {
            HStack(spacing: 10) {
                Circle()
                    .fill(Color.textMuted)
                    .frame(width: 10, height: 10)
                Text("ASSISTIR AO VIVO")
                    .font(.system(size: 16, weight: .bold))
                    .tracking(0.4)
                    .foregroundStyle(Color.text)
                Spacer(minLength: 0)
                Text("›")
                    .font(.system(size: 18, weight: .regular))
                    .foregroundStyle(Color.textMuted)
            }
            .padding(.horizontal, Spacing.md)
            .padding(.vertical, 16)
            .background(
                RoundedRectangle(cornerRadius: Radius.md, style: .continuous)
                    .fill(Color.surfaceRaised)
            )
            .overlay(
                RoundedRectangle(cornerRadius: Radius.md, style: .continuous)
                    .stroke(Color.red.opacity(0.55), lineWidth: 1.5)
            )
        }
        .buttonStyle(.plain)
    }
}

/// Botão prominente que abre a tela de TESTE do espelhamento ao vivo.
/// Visível em qualquer estado da Home. Verde pra destacar como ação de
/// teste de campo (assistir o vídeo do notebook + GPS).
private struct TesteAoVivoButton: View {
    let onAbrir: () -> Void

    var body: some View {
        Button(action: onAbrir) {
            HStack(spacing: 10) {
                Circle()
                    .fill(Color.textMuted)
                    .frame(width: 10, height: 10)
                Text("TESTE AO VIVO")
                    .font(.system(size: 16, weight: .bold))
                    .tracking(0.4)
                    .foregroundStyle(Color.text)
                Spacer(minLength: 0)
                Text("›")
                    .font(.system(size: 18, weight: .regular))
                    .foregroundStyle(Color.textMuted)
            }
            .padding(.horizontal, Spacing.md)
            .padding(.vertical, 16)
            .background(
                RoundedRectangle(cornerRadius: Radius.md, style: .continuous)
                    .fill(Color.surfaceRaised)
            )
            .overlay(
                RoundedRectangle(cornerRadius: Radius.md, style: .continuous)
                    .stroke(Color.green.opacity(0.55), lineWidth: 1.5)
            )
        }
        .buttonStyle(.plain)
    }
}

private struct DevShortcuts: View {
    let onAbrirTelemetria: () -> Void

    var body: some View {
        VStack(alignment: .leading, spacing: Spacing.sm) {
            Text("ATALHOS DEV")
                .font(.system(size: 10, weight: .semibold))
                .tracking(0.6)
                .foregroundStyle(Color.textFaint)

            Button(action: onAbrirTelemetria) {
                HStack {
                    Text("Gravar telemetria")
                        .font(.system(size: 15, weight: .semibold))
                        .foregroundStyle(Color.text)
                    Spacer(minLength: 0)
                    Text("›")
                        .font(.system(size: 16, weight: .regular))
                        .foregroundStyle(Color.textMuted)
                }
                .padding(.horizontal, Spacing.md)
                .padding(.vertical, 14)
                .background(
                    RoundedRectangle(cornerRadius: Radius.md, style: .continuous)
                        .fill(Color.surfaceRaised)
                )
                .overlay(
                    RoundedRectangle(cornerRadius: Radius.md, style: .continuous)
                        .stroke(Color.border, lineWidth: 1)
                )
            }
            .buttonStyle(.plain)
        }
        .padding(.top, Spacing.lg)
    }
}

// MARK: - Pendências do próximo evento (aba do menu)

/// Aba "Pendências" do menu de baixo: resolve o PRÓXIMO evento e mostra a
/// checklist dele direto (ticar / incluir / excluir). Sem evento futuro,
/// mostra um vazio simpático. 2026-06-14.
private struct PendenciasProximoEventoLauncher: View {
    @EnvironmentObject private var eventoRepo: EventoRepository
    @State private var evento: EventoView?
    @State private var ready = false

    var body: some View {
        Group {
            if let ev = evento {
                PendenciasView(
                    eventoId: ev.id,
                    eventoTitulo: tituloEvento(ev),
                    onClose: {},
                    eyebrow: "Pendências · próximo evento",
                    showFootBar: false
                )
            } else if ready {
                semEventoView
            } else {
                Color.surface
            }
        }
        .task {
            // Espera o repo de eventos terminar de carregar (seed/bootstrap).
            for _ in 0..<20 {
                if !eventoRepo.eventos.isEmpty { break }
                try? await Task.sleep(nanoseconds: 100_000_000)
            }
            evento = eventoRepo.proximoEvento() ?? eventoRepo.eventoAtivoHoje()
            ready = true
        }
    }

    private func tituloEvento(_ ev: EventoView) -> String {
        let d = Date(timeIntervalSince1970: Double(ev.evento.dataEvento) / 1000)
        let f = DateFormatter()
        f.locale = Locale(identifier: "pt_BR")
        f.dateFormat = "d 'de' MMMM"
        return "\(ev.pistaDisplay) · \(f.string(from: d))"
    }

    private var semEventoView: some View {
        VStack(alignment: .leading, spacing: Spacing.md) {
            Eyebrow(text: "Pendências · próximo evento")
            Text("Nenhum evento futuro")
                .font(.system(size: 24, weight: .semibold))
                .tracking(-0.6)
                .foregroundStyle(Color.text)
            Text("Crie um evento na aba Eventos pra montar a lista de pendências dele.")
                .font(.system(size: 13, weight: .regular))
                .foregroundStyle(Color.textMuted)
            Spacer()
        }
        .frame(maxWidth: .infinity, maxHeight: .infinity, alignment: .topLeading)
        .padding(.horizontal, Spacing.lg)
        .padding(.top, Spacing.md)
        .background(Color.surface)
    }
}

// MARK: - Previews

#Preview("Home — cheio") {
    HomeView(state: .filled(HomeData.mockFilled))
        .environmentObject(NavRouter())
}

#Preview("Home — vazio") {
    HomeView(state: .empty)
        .environmentObject(NavRouter())
}

#Preview("EmptyContent — taps") {
    EmptyContent(onCadastrarCarro: {}, onCriarEvento: {})
        .padding(Spacing.lg)
        .background(Color.surface)
        .preferredColorScheme(.dark)
}

// ═══════════════════════════════════════════════════════════
// Telas dos números da Home — Voltas / Stints / Melhor volta
// ═══════════════════════════════════════════════════════════
// Abertas ao tocar nos números da Home. Dado REAL: voltas de verdade vêm
// do painel ao vivo (origem='painel-ao-vivo'). Enquanto não houver volta
// registrada, mostram estado honesto em vez de número inventado.

/// ms → "1:42.3" (minuto:segundo.décimo). Tempo de volta curto.
func formatVoltaCurta(_ ms: Int) -> String {
    let total = Double(ms) / 1000.0
    let m = Int(total) / 60
    let s = total - Double(m * 60)
    return String(format: "%d:%04.1f", m, s)
}

/// Cabeçalho padrão das telas de número (voltar + título).
private struct TelaNumeroHeader: View {
    let titulo: String
    let onClose: () -> Void
    var body: some View {
        HStack(spacing: Spacing.sm) {
            Button(action: onClose) {
                Image(systemName: "chevron.left")
                    .font(.system(size: 16, weight: .semibold))
                    .foregroundStyle(Color.text)
                    .frame(width: 36, height: 36)
                    .background(RoundedRectangle(cornerRadius: 10).fill(Color.surfaceRaised))
            }
            .buttonStyle(.plain)
            Text(titulo)
                .font(.system(size: 22, weight: .semibold))
                .tracking(-0.44)
                .foregroundStyle(Color.text)
            Spacer(minLength: 0)
        }
    }
}

/// Cartão de número grande com título + valor (+ rodapé opcional).
private struct BlocoNumero: View {
    let titulo: String
    let valor: String
    var rodape: String? = nil
    var body: some View {
        VStack(alignment: .leading, spacing: 6) {
            Text(titulo.uppercased())
                .font(.system(size: 11, weight: .semibold))
                .tracking(1.1)
                .foregroundStyle(Color.textFaint)
            Text(valor)
                .font(.system(size: 34, weight: .semibold))
                .monospacedDigit()
                .foregroundStyle(Color.text)
            if let rodape {
                Text(rodape)
                    .font(.system(size: 12))
                    .foregroundStyle(Color.textMuted)
            }
        }
        .frame(maxWidth: .infinity, alignment: .leading)
        .padding(Spacing.md)
        .background(RoundedRectangle(cornerRadius: Radius.md, style: .continuous).fill(Color.surfaceRaised))
        .overlay(RoundedRectangle(cornerRadius: Radius.md, style: .continuous).stroke(Color.border, lineWidth: 1))
    }
}

/// Resumo estratégico de voltas: total + melhor + média de delta das 10
/// melhores (esta só aparece com 10 voltas válidas — dado real).
struct VoltasResumoView: View {
    @EnvironmentObject private var stintRepo: StintRepository
    let onClose: () -> Void
    @State private var total = 0
    @State private var melhorMs: Int? = nil
    @State private var topMs: [Int] = []
    @State private var carregou = false

    var body: some View {
        ScrollView {
            VStack(alignment: .leading, spacing: Spacing.lg) {
                TelaNumeroHeader(titulo: "Voltas", onClose: onClose)
                BlocoNumero(titulo: "Total de voltas", valor: "\(total)")
                BlocoNumero(titulo: "Melhor volta", valor: melhorMs.map(formatVoltaCurta) ?? "—")
                blocoDelta
                if carregou && total == 0 {
                    Text("Ainda não há volta real registrada. As voltas entram sozinhas quando o painel marca cada passagem na linha, no dia de pista.")
                        .font(.system(size: 13))
                        .foregroundStyle(Color.textMuted)
                        .padding(.horizontal, Spacing.xs)
                }
            }
            .padding(.horizontal, Spacing.lg)
            .padding(.top, Spacing.md)
            .padding(.bottom, 40)
            .frame(maxWidth: .infinity, alignment: .leading)
        }
        .background(Color.surface)
        .preferredColorScheme(.dark)
        .navigationBarBackButtonHidden(true)
        .task {
            if let r = try? await stintRepo.resumoVoltas() {
                total = r.total; melhorMs = r.melhorMs; topMs = r.topMs
            }
            carregou = true
        }
    }

    @ViewBuilder
    private var blocoDelta: some View {
        if topMs.count >= 10, let melhor = topMs.first {
            let deltas = topMs.map { Double($0 - melhor) / 1000.0 }
            let media = deltas.reduce(0, +) / Double(deltas.count)
            BlocoNumero(titulo: "Média de delta das 10 melhores", valor: String(format: "+%.2fs", media))
        } else {
            BlocoNumero(titulo: "Média de delta das 10 melhores", valor: "—",
                        rodape: "Aparece com 10 voltas válidas (hoje: \(topMs.count)).")
        }
    }
}

/// Lista de todos os stints (mais recente primeiro). Toca → abre o evento.
struct StintsListaView: View {
    @EnvironmentObject private var stintRepo: StintRepository
    let onAbrirEvento: (String) -> Void
    let onClose: () -> Void
    @State private var stints: [Stint] = []
    @State private var carregou = false

    var body: some View {
        ScrollView {
            VStack(alignment: .leading, spacing: Spacing.md) {
                TelaNumeroHeader(titulo: "Stints", onClose: onClose)
                if stints.isEmpty && carregou {
                    Text("Nenhum stint registrado ainda.")
                        .font(.system(size: 13))
                        .foregroundStyle(Color.textMuted)
                        .padding(.horizontal, Spacing.xs)
                        .padding(.top, Spacing.sm)
                } else {
                    VStack(spacing: Spacing.sm) {
                        ForEach(stints) { s in linhaStint(s) }
                    }
                }
            }
            .padding(.horizontal, Spacing.lg)
            .padding(.top, Spacing.md)
            .padding(.bottom, 40)
            .frame(maxWidth: .infinity, alignment: .leading)
        }
        .background(Color.surface)
        .preferredColorScheme(.dark)
        .navigationBarBackButtonHidden(true)
        .task {
            stints = (try? await stintRepo.loadTodosStints()) ?? []
            carregou = true
        }
    }

    @ViewBuilder
    private func linhaStint(_ s: Stint) -> some View {
        if let ev = s.sessao.eventoId, !ev.isEmpty {
            Button { onAbrirEvento(ev) } label: { linhaConteudo(s) }
                .buttonStyle(.plain)
        } else {
            linhaConteudo(s)
        }
    }

    private func linhaConteudo(_ s: Stint) -> some View {
        HStack(alignment: .center, spacing: Spacing.sm) {
            VStack(alignment: .leading, spacing: 4) {
                Text(s.objetivoDecomposto.tipo.isEmpty ? "Stint" : s.objetivoDecomposto.tipo)
                    .font(.system(size: 15, weight: .semibold))
                    .foregroundStyle(Color.text)
                Text(subStint(s))
                    .font(.system(size: 12))
                    .foregroundStyle(Color.textFaint)
            }
            Spacer(minLength: 0)
            VStack(alignment: .trailing, spacing: 2) {
                Text("\(s.voltasCount) voltas")
                    .font(.system(size: 12, weight: .medium))
                    .foregroundStyle(Color.textMuted)
                Text(s.melhorVoltaMs.map(formatVoltaCurta) ?? "—")
                    .font(.system(size: 13, weight: .semibold))
                    .monospacedDigit()
                    .foregroundStyle(Color.text)
            }
        }
        .padding(Spacing.md)
        .frame(maxWidth: .infinity, alignment: .leading)
        .background(RoundedRectangle(cornerRadius: Radius.md, style: .continuous).fill(Color.surfaceRaised))
        .overlay(RoundedRectangle(cornerRadius: Radius.md, style: .continuous).stroke(Color.border, lineWidth: 1))
    }

    private func subStint(_ s: Stint) -> String {
        var partes: [String] = []
        if let nome = s.pilotoNome, !nome.isEmpty { partes.append(nome) }
        partes.append(s.isCancelado ? "cancelado" : s.status)
        return partes.joined(separator: " · ")
    }
}

/// Detalhe da melhor volta: tempo real + encaixe do mapa/por-trecho, que
/// enche quando houver volta real gravada (escolha "dado real primeiro").
struct MelhorVoltaView: View {
    @EnvironmentObject private var stintRepo: StintRepository
    let onClose: () -> Void
    @State private var melhorMs: Int? = nil
    @State private var carregou = false

    var body: some View {
        ScrollView {
            VStack(alignment: .leading, spacing: Spacing.lg) {
                TelaNumeroHeader(titulo: "Melhor volta", onClose: onClose)
                VStack(alignment: .leading, spacing: 6) {
                    Text("MELHOR TEMPO")
                        .font(.system(size: 11, weight: .semibold)).tracking(1.1)
                        .foregroundStyle(Color.textFaint)
                    Text(melhorMs.map(formatVoltaCurta) ?? "—")
                        .font(.system(size: 44, weight: .semibold)).monospacedDigit()
                        .foregroundStyle(Color.text)
                }
                .frame(maxWidth: .infinity, alignment: .leading)
                .padding(Spacing.md)
                .background(RoundedRectangle(cornerRadius: Radius.md, style: .continuous).fill(Color.surfaceRaised))
                .overlay(RoundedRectangle(cornerRadius: Radius.md, style: .continuous).stroke(Color.border, lineWidth: 1))

                VStack(alignment: .leading, spacing: Spacing.sm) {
                    Text("MAPA DA PISTA — BRASÍLIA")
                        .font(.system(size: 11, weight: .semibold)).tracking(1.1)
                        .foregroundStyle(Color.textFaint)
                    PistaBrasiliaMapa()
                        .frame(height: 220)
                        .frame(maxWidth: .infinity)
                    Text(melhorMs == nil
                         ? "Traçado oficial de Brasília. Os tempos por trecho (entrada, freio, ápice, V-min, saída) acendem sobre o mapa quando houver uma volta real gravada na pista."
                         : "Traçado oficial de Brasília. Os tempos por trecho acendem sobre o mapa quando a melhor volta tiver o caminho gravado.")
                        .font(.system(size: 13))
                        .foregroundStyle(Color.textMuted)
                }
                .frame(maxWidth: .infinity, alignment: .leading)
                .padding(Spacing.md)
                .background(RoundedRectangle(cornerRadius: Radius.md, style: .continuous).fill(Color.surfaceRaised.opacity(0.5)))
                .overlay(RoundedRectangle(cornerRadius: Radius.md, style: .continuous).stroke(Color.border, lineWidth: 1))
            }
            .padding(.horizontal, Spacing.lg)
            .padding(.top, Spacing.md)
            .padding(.bottom, 40)
            .frame(maxWidth: .infinity, alignment: .leading)
        }
        .background(Color.surface)
        .preferredColorScheme(.dark)
        .navigationBarBackButtonHidden(true)
        .task {
            if let r = try? await stintRepo.resumoVoltas() { melhorMs = r.melhorMs }
            carregou = true
        }
    }
}
