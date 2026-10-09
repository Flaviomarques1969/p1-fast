// ═══════════════════════════════════════════════════════════
// RegulagensView — regulagens versionadas do carro (07/10/2026)
// ═══════════════════════════════════════════════════════════
// Pedido do Flávio 07/10/2026. Aberta pelo painel do carro (botão
// "Regulagens"). Mostra:
//   • a versão ATUAL (alinhamento por roda, suspensão, pneu, freio);
//   • o desempenho registrado com ela (tempo de volta + percepção do piloto);
//   • o histórico de versões, com o que mudou de uma para a outra e o
//     melhor tempo de cada uma (desempenho × configuração).
// Ajustou alguma coisa → "Ajustar · nova versão" (copia a atual, você muda
// só o que mexeu). As contas (totais, diferença entre lados, ângulo de
// impulso, o que mudou) saem dos valores por roda — nunca são digitadas.
//
// Núcleo e banco: P1FastCore/Regulagem.swift (testado no p1fast-smoke).

import SwiftUI
import GRDB
import P1FastCore

// MARK: - Modelo da tela (lê do banco local)

@MainActor
final class RegulagensModelo: ObservableObject {
    @Published private(set) var versoes: [RegulagemVersao] = []
    @Published private(set) var avaliacoes: [AvaliacaoComTempo] = []
    @Published private(set) var stints: [StintDoCarro] = []
    @Published private(set) var carregou = false
    @Published var erro: String?

    /// Lê tudo do carro. O alinhamento de 07/10/2026 do Bolinha NÃO é gravado
    /// aqui: ele mora na NUVEM (migration 0054) e chega pela leitura da nuvem,
    /// igual em todos os celulares (Flávio 09/10/2026). O modo de teste do
    /// simulador semeia pelo HubMockLauncher.
    func carregar(queue: DatabaseQueue?, carro: Carro?, carroId: String) async {
        guard let queue else { erro = "O banco do app não está disponível nesta tela."; return }
        do {
            let lido = try await queue.read { db in
                (try RegulagemDB.versoes(db, carroId: carroId),
                 try RegulagemDB.avaliacoes(db, carroId: carroId),
                 try RegulagemDB.stintsDoCarro(db, carroId: carroId))
            }
            versoes = lido.0
            avaliacoes = lido.1
            stints = lido.2
            carregou = true
            erro = nil
        } catch {
            print("RegulagensModelo.carregar falhou: \(error)")
            erro = "Não consegui ler as regulagens deste carro. Feche e abra a tela de novo."
        }
    }

    var atual: RegulagemVersao? { versoes.last }

    func versao(_ id: String) -> RegulagemVersao? { versoes.first { $0.id == id } }

    func anterior(de v: RegulagemVersao) -> RegulagemVersao? {
        versoes.last { $0.numero < v.numero }
    }

    func avaliacoes(daVersao id: String) -> [AvaliacaoComTempo] {
        avaliacoes.filter { $0.avaliacao.configuracaoId == id }
    }

    func melhorVolta(daVersao id: String) -> Int64? {
        avaliacoes(daVersao: id).compactMap(\.melhorVoltaMs).min()
    }

    /// Versão com a volta mais rápida registrada (só se houver ao menos uma).
    var versaoMaisRapidaId: String? {
        versoes.compactMap { v in melhorVolta(daVersao: v.id).map { (v.id, $0) } }
            .min { $0.1 < $1.1 }?.0
    }
}

// MARK: - Folhas (formulários)

private enum FolhaRegulagem: Identifiable {
    case novaVersao(partindoDe: RegulagemVersao?)
    case corrigir(RegulagemVersao)
    case desempenho(versao: RegulagemVersao, existente: RegulagemAvaliacao?)

    var id: String {
        switch self {
        case .novaVersao(let v): return "nova-\(v?.id ?? "vazia")"
        case .corrigir(let v): return "corrigir-\(v.id)"
        case .desempenho(let v, let a): return "desempenho-\(v.id)-\(a?.id ?? "nova")"
        }
    }
}

// MARK: - Tela principal

struct RegulagensView: View {
    @EnvironmentObject private var carroRepo: CarroRepository
    @EnvironmentObject private var pneuRepo: PneuRepository
    @Environment(\.databaseQueue) private var dbQueue

    let carroId: String
    /// Só-dev (simulador): "nova" | "desempenho" | "detalhe" abre direto.
    var devAbrir: String? = nil

    @StateObject private var modelo = RegulagensModelo()
    @State private var folha: FolhaRegulagem?
    @State private var aviso: String?
    @State private var devAbriu = false

    private var carro: Carro? { carroRepo.carros.first { $0.id == carroId } }
    private var pneus: [Pneu] { pneuRepo.pneusByCarroId[carroId] ?? [] }

    var body: some View {
        ScrollView {
            VStack(alignment: .leading, spacing: Spacing.lg) {
                cabecalho
                if let erro = modelo.erro {
                    Text(erro).font(.system(size: 13)).foregroundStyle(Color.atencao)
                }
                if let atual = modelo.atual, !atual.ehSetupBase {
                    cartaoAtual(atual)
                    desempenhoDaAtual(atual)
                } else if modelo.carregou {
                    semVersao
                }
                historico
            }
            .padding(.horizontal, Spacing.lg)
            .padding(.top, Spacing.md)
            .padding(.bottom, 120)
            .frame(maxWidth: .infinity, alignment: .leading)
        }
        .background(Color.surface)
        .overlay(alignment: .top) { avisoTopo }
        .navigationTitle("Regulagens")
        .navigationBarTitleDisplayMode(.inline)
        .preferredColorScheme(.dark)
        .task {
            await pneuRepo.loadAll()
            await recarregar()
            abrirDevSePedido()
        }
        .sheet(item: $folha) { f in folhaView(f) }
    }

    private func recarregar() async {
        await modelo.carregar(queue: dbQueue, carro: carro, carroId: carroId)
    }

    private func abrirDevSePedido() {
        guard !devAbriu, let devAbrir, let atual = modelo.atual else { return }
        devAbriu = true
        switch devAbrir {
        case "nova": folha = .novaVersao(partindoDe: atual)
        case "desempenho": folha = .desempenho(versao: atual, existente: nil)
        default: break
        }
    }

    @ViewBuilder
    private func folhaView(_ f: FolhaRegulagem) -> some View {
        switch f {
        case .novaVersao(let base):
            RegulagemVersaoFormView(carroId: carroId, timeId: carro?.timeId,
                                    modo: .nova(partindoDe: base, comparaCom: modelo.atual),
                                    pneus: pneus, queue: dbQueue,
                                    onSaved: { texto in folha = nil; mostrarAviso(texto); Task { await recarregar() } },
                                    onClose: { folha = nil })
        case .corrigir(let v):
            RegulagemVersaoFormView(carroId: carroId, timeId: carro?.timeId,
                                    modo: .corrigir(v, comparaCom: modelo.anterior(de: v)),
                                    pneus: pneus, queue: dbQueue,
                                    onSaved: { texto in folha = nil; mostrarAviso(texto); Task { await recarregar() } },
                                    onClose: { folha = nil })
        case .desempenho(let v, let existente):
            RegulagemAvaliacaoFormView(carroId: carroId, timeId: carro?.timeId, versao: v,
                                       existente: existente, pneus: pneus, stints: modelo.stints,
                                       queue: dbQueue,
                                       onSaved: { texto in folha = nil; mostrarAviso(texto); Task { await recarregar() } },
                                       onClose: { folha = nil })
        }
    }

    private func mostrarAviso(_ texto: String) {
        withAnimation(.easeOut(duration: 0.25)) { aviso = texto }
        Task {
            try? await Task.sleep(nanoseconds: 3_500_000_000)
            await MainActor.run { withAnimation(.easeIn(duration: 0.3)) { aviso = nil } }
        }
    }

    @ViewBuilder
    private var avisoTopo: some View {
        if let aviso {
            Text(aviso)
                .font(.system(size: 13, weight: .semibold))
                .foregroundStyle(Color.text)
                .padding(.horizontal, 14).padding(.vertical, 9)
                .background(Capsule().fill(Color.surfaceRaised))
                .overlay(Capsule().stroke(Color.bom.opacity(0.7), lineWidth: 1))
                .padding(.top, 6)
                .transition(.move(edge: .top).combined(with: .opacity))
                .allowsHitTesting(false)
        }
    }

    // MARK: Cabeçalho

    private var cabecalho: some View {
        VStack(alignment: .leading, spacing: 4) {
            Eyebrow(text: "Regulagens")
            Text(carro?.apelido ?? "Carro")
                .font(.system(size: 24, weight: .semibold)).tracking(-0.6)
                .foregroundStyle(Color.text)
            Text("Alinhamento, suspensão e pneu por versão · desempenho de cada uma")
                .font(.system(size: 13)).foregroundStyle(Color.textMuted)
                .fixedSize(horizontal: false, vertical: true)
        }
    }

    // MARK: Versão atual

    private func cartaoAtual(_ v: RegulagemVersao) -> some View {
        VStack(alignment: .leading, spacing: 12) {
            CabecalhoVersao(versao: v, rotulo: "VERSÃO ATUAL",
                            maisRapida: modelo.versaoMaisRapidaId == v.id)
            QuadroAlinhamento(versao: v, historico: modelo.versoes)
            ListaValoresGerais(versao: v, pneus: pneus)
            if let t = v.valores.oQueMudou, !t.isEmpty {
                BlocoTexto(titulo: "O que foi feito", texto: t)
            }
            HStack(spacing: 10) {
                botaoPrimario("Ajustar · nova versão", icone: "slider.horizontal.3") {
                    folha = .novaVersao(partindoDe: v)
                }
                botaoSecundario("Registrar desempenho", icone: "stopwatch") {
                    folha = .desempenho(versao: v, existente: nil)
                }
            }
        }
        .modifier(CartaoRegulagem())
    }

    private func desempenhoDaAtual(_ v: RegulagemVersao) -> some View {
        let lista = modelo.avaliacoes(daVersao: v.id)
        return VStack(alignment: .leading, spacing: 8) {
            TituloSecao("Desempenho desta versão")
            if lista.isEmpty {
                Text("Nenhum desempenho registrado com esta regulagem ainda. Depois de andar, toque em Registrar desempenho: tempo de volta e como o carro estava em curva, reta, frenagem e aceleração.")
                    .font(.system(size: 12.5)).foregroundStyle(Color.textMuted)
                    .fixedSize(horizontal: false, vertical: true)
            } else {
                ForEach(lista) { a in
                    Button { folha = .desempenho(versao: v, existente: a.avaliacao) } label: {
                        CartaoAvaliacao(item: a, pneus: pneus)
                    }
                    .buttonStyle(.plain)
                }
            }
        }
    }

    private var semVersao: some View {
        VStack(alignment: .leading, spacing: 10) {
            Text("Nenhuma versão de regulagem registrada")
                .font(.system(size: 15, weight: .semibold)).foregroundStyle(Color.text)
            Text("Registre a regulagem que está no carro hoje. A cada ajuste, crie uma versão nova e anote o desempenho — o histórico mostra qual configuração andou melhor.")
                .font(.system(size: 12.5)).foregroundStyle(Color.textMuted)
                .fixedSize(horizontal: false, vertical: true)
            botaoPrimario("Registrar regulagem atual", icone: "plus") {
                folha = .novaVersao(partindoDe: modelo.atual)
            }
        }
        .modifier(CartaoRegulagem())
    }

    // MARK: Histórico

    private var historico: some View {
        VStack(alignment: .leading, spacing: 8) {
            if !modelo.versoes.isEmpty {
                TituloSecao("Histórico de versões")
                ForEach(modelo.versoes.reversed()) { v in
                    NavigationLink {
                        RegulagemVersaoDetalheView(carroId: carroId, versaoId: v.id)
                    } label: {
                        LinhaHistorico(versao: v,
                                       anterior: modelo.anterior(de: v),
                                       melhorVoltaMs: modelo.melhorVolta(daVersao: v.id),
                                       qtdDesempenhos: modelo.avaliacoes(daVersao: v.id).count,
                                       atual: v.id == modelo.atual?.id,
                                       maisRapida: modelo.versaoMaisRapidaId == v.id)
                    }
                    .buttonStyle(.plain)
                }
            }
        }
    }
}

// MARK: - Detalhe de uma versão

struct RegulagemVersaoDetalheView: View {
    @EnvironmentObject private var carroRepo: CarroRepository
    @EnvironmentObject private var pneuRepo: PneuRepository
    @Environment(\.databaseQueue) private var dbQueue

    let carroId: String
    let versaoId: String

    @StateObject private var modelo = RegulagensModelo()
    @State private var folha: FolhaRegulagem?

    private var carro: Carro? { carroRepo.carros.first { $0.id == carroId } }
    private var pneus: [Pneu] { pneuRepo.pneusByCarroId[carroId] ?? [] }

    var body: some View {
        ScrollView {
            VStack(alignment: .leading, spacing: Spacing.lg) {
                if let v = modelo.versao(versaoId) {
                    VStack(alignment: .leading, spacing: 12) {
                        CabecalhoVersao(versao: v,
                                        rotulo: v.id == modelo.atual?.id ? "VERSÃO ATUAL" : "VERSÃO ANTERIOR",
                                        maisRapida: modelo.versaoMaisRapidaId == v.id)
                        QuadroAlinhamento(versao: v, historico: modelo.versoes)
                        if v.ehSetupBase { LegadoCadastro(valores: v.valores) }
                        ListaValoresGerais(versao: v, pneus: pneus)
                        if let t = v.valores.oQueMudou, !t.isEmpty {
                            BlocoTexto(titulo: "O que foi feito", texto: t)
                        }
                        if let q = v.valores.reguladoPor, !q.isEmpty {
                            BlocoTexto(titulo: "Quem regulou / onde", texto: q)
                        }
                        acoes(v)
                    }
                    .modifier(CartaoRegulagem())

                    if let ant = modelo.anterior(de: v) {
                        comparacao(v, com: ant)
                    }
                    desempenho(v)
                } else if modelo.carregou {
                    Text("Esta versão não foi encontrada.").foregroundStyle(Color.textMuted)
                }
            }
            .padding(.horizontal, Spacing.lg).padding(.top, Spacing.md).padding(.bottom, 120)
            .frame(maxWidth: .infinity, alignment: .leading)
        }
        .background(Color.surface)
        .navigationTitle(modelo.versao(versaoId)?.rotuloNumero ?? "Versão")
        .navigationBarTitleDisplayMode(.inline)
        .preferredColorScheme(.dark)
        .task { await recarregar() }
        .sheet(item: $folha) { f in
            switch f {
            case .novaVersao(let base):
                RegulagemVersaoFormView(carroId: carroId, timeId: carro?.timeId,
                                        modo: .nova(partindoDe: base, comparaCom: modelo.atual),
                                        pneus: pneus, queue: dbQueue,
                                        onSaved: { _ in folha = nil; Task { await recarregar() } },
                                        onClose: { folha = nil })
            case .corrigir(let v):
                RegulagemVersaoFormView(carroId: carroId, timeId: carro?.timeId,
                                        modo: .corrigir(v, comparaCom: modelo.anterior(de: v)),
                                        pneus: pneus, queue: dbQueue,
                                        onSaved: { _ in folha = nil; Task { await recarregar() } },
                                        onClose: { folha = nil })
            case .desempenho(let v, let existente):
                RegulagemAvaliacaoFormView(carroId: carroId, timeId: carro?.timeId, versao: v,
                                           existente: existente, pneus: pneus, stints: modelo.stints,
                                           queue: dbQueue,
                                           onSaved: { _ in folha = nil; Task { await recarregar() } },
                                           onClose: { folha = nil })
            }
        }
    }

    private func recarregar() async {
        await modelo.carregar(queue: dbQueue, carro: carro, carroId: carroId)
    }

    @ViewBuilder
    private func acoes(_ v: RegulagemVersao) -> some View {
        VStack(spacing: 8) {
            HStack(spacing: 10) {
                botaoSecundario("Registrar desempenho", icone: "stopwatch") {
                    folha = .desempenho(versao: v, existente: nil)
                }
                if !v.ehSetupBase {
                    botaoSecundario("Corrigir digitação", icone: "pencil") { folha = .corrigir(v) }
                }
            }
            if v.id != modelo.atual?.id {
                botaoSecundario("Voltar para esta regulagem (cria versão nova)", icone: "arrow.uturn.backward") {
                    folha = .novaVersao(partindoDe: v)
                }
            }
            if v.ehSetupBase {
                Text("O Setup base é do Cadastro do carro e se edita lá. Aqui ele é o ponto de partida do histórico.")
                    .font(.system(size: 11.5)).foregroundStyle(Color.textFaint)
                    .fixedSize(horizontal: false, vertical: true)
            }
        }
    }

    private func comparacao(_ v: RegulagemVersao, com ant: RegulagemVersao) -> some View {
        let d = DiferencaRegulagem.entre(ant.valores, v.valores)
        return VStack(alignment: .leading, spacing: 8) {
            TituloSecao("O que mudou desde \(ant.rotuloNumero)")
            if d.vazia {
                Text("Nenhum valor diferente da \(ant.rotuloNumero).")
                    .font(.system(size: 12.5)).foregroundStyle(Color.textMuted)
            }
            ForEach(d.mudou, id: \.campoId) { i in
                LinhaMudanca(rotulo: i.rotulo, antes: i.antes, depois: i.depois, cor: Color.accent)
            }
            if !d.novo.isEmpty {
                Text("MEDIDO OU DEFINIDO NESTA VERSÃO").font(.system(size: 10, weight: .semibold)).tracking(1.1)
                    .foregroundStyle(Color.textFaint).padding(.top, 4)
                ForEach(d.novo, id: \.campoId) { i in
                    LinhaMudanca(rotulo: i.rotulo, antes: nil, depois: i.depois, cor: Color.bom)
                }
            }
            if d.pneuMudou {
                LinhaMudanca(rotulo: "Pneu", antes: nomePneu(id: ant.valores.pneuId, pneus: pneus),
                             depois: nomePneu(id: v.valores.pneuId, pneus: pneus), cor: Color.accent)
            }
            if !d.naoMedido.isEmpty {
                Text("NÃO REGISTRADO NESTA VERSÃO (valor anterior abaixo)").font(.system(size: 10, weight: .semibold)).tracking(1.1)
                    .foregroundStyle(Color.textFaint).padding(.top, 4)
                ForEach(d.naoMedido, id: \.campoId) { i in
                    LinhaMudanca(rotulo: i.rotulo, antes: i.antes, depois: nil, cor: Color.textFaint)
                }
            }
        }
        .modifier(CartaoRegulagem())
    }

    private func desempenho(_ v: RegulagemVersao) -> some View {
        let lista = modelo.avaliacoes(daVersao: v.id)
        return VStack(alignment: .leading, spacing: 8) {
            TituloSecao("Desempenho com esta versão")
            if lista.isEmpty {
                Text("Nenhum desempenho registrado com esta regulagem.")
                    .font(.system(size: 12.5)).foregroundStyle(Color.textMuted)
            }
            ForEach(lista) { a in
                Button { folha = .desempenho(versao: v, existente: a.avaliacao) } label: {
                    CartaoAvaliacao(item: a, pneus: pneus)
                }
                .buttonStyle(.plain)
            }
        }
    }
}

// MARK: - Formulário: nova versão / corrigir

struct RegulagemVersaoFormView: View {
    enum Modo {
        case nova(partindoDe: RegulagemVersao?, comparaCom: RegulagemVersao?)
        case corrigir(RegulagemVersao, comparaCom: RegulagemVersao?)
    }

    let carroId: String
    let timeId: String?
    let modo: Modo
    let pneus: [Pneu]
    let queue: DatabaseQueue?
    let onSaved: (String) -> Void
    let onClose: () -> Void

    @State private var valores: RegulagemValores
    @State private var nome: String
    @State private var data: Date
    @State private var salvando = false
    @State private var erroSalvar: String?

    init(carroId: String, timeId: String?, modo: Modo, pneus: [Pneu], queue: DatabaseQueue?,
         onSaved: @escaping (String) -> Void, onClose: @escaping () -> Void) {
        self.carroId = carroId; self.timeId = timeId; self.modo = modo
        self.pneus = pneus; self.queue = queue; self.onSaved = onSaved; self.onClose = onClose
        switch modo {
        case .nova(let base, _):
            _valores = State(initialValue: base?.valores.copiaParaNovaVersao() ?? RegulagemValores())
            _nome = State(initialValue: "")
            _data = State(initialValue: Date())
        case .corrigir(let v, _):
            _valores = State(initialValue: v.valores)
            _nome = State(initialValue: v.nome)
            _data = State(initialValue: Date(timeIntervalSince1970: TimeInterval(v.dataMs) / 1000))
        }
    }

    private var ehNova: Bool { if case .nova = modo { return true }; return false }
    private var comparaCom: RegulagemVersao? {
        switch modo {
        case .nova(_, let c): return c
        case .corrigir(_, let c): return c
        }
    }
    private var titulo: String { ehNova ? "Nova versão" : "Corrigir versão" }

    var body: some View {
        NavigationStack {
            ScrollView {
                VStack(alignment: .leading, spacing: Spacing.md) {
                    if ehNova, let base = comparaCom {
                        Text("Começa igual à \(base.rotuloNumero). Mude só o que foi ajustado — o app mostra embaixo o que mudou.")
                            .font(.system(size: 12.5)).foregroundStyle(Color.textMuted)
                            .fixedSize(horizontal: false, vertical: true)
                    }
                    SecaoForm("Identificação") {
                        CampoTextoLivre(rotulo: "Nome da versão (opcional)", placeholder: "Ex.: cambagem diant. -5°", texto: $nome)
                        VStack(alignment: .leading, spacing: 4) {
                            Text("Quando foi regulado").font(.system(size: 11.5)).foregroundStyle(Color.textMuted)
                            DatePicker("Quando", selection: $data, displayedComponents: [.date, .hourAndMinute])
                                .labelsHidden().datePickerStyle(.compact).colorScheme(.dark).tint(Color.accent)
                        }
                        CampoTextoLivre(rotulo: "O que foi feito / por quê", placeholder: "Ex.: baixamos a cambagem dianteira para frear melhor",
                                        texto: textoOpcional(\.oQueMudou), multilinha: true)
                        CampoTextoLivre(rotulo: "Quem regulou / onde", placeholder: "Ex.: oficina, mecânico",
                                        texto: textoOpcional(\.reguladoPor))
                        VStack(alignment: .leading, spacing: 4) {
                            Text("Os valores vieram de").font(.system(size: 11.5)).foregroundStyle(Color.textMuted)
                            Picker("Origem", selection: textoOpcional(\.origem)) {
                                Text("—").tag("")
                                Text("Máquina").tag("medido")
                                Text("Informado").tag("informado")
                                Text("Os dois").tag("misto")
                            }
                            .pickerStyle(.segmented)
                        }
                    }

                    SecaoForm("Alinhamento · dianteira") {
                        DicaAngulo()
                        ParCampos {
                            CampoAngulo(rotulo: "Cáster esq.", valor: $valores.casterDE)
                            CampoAngulo(rotulo: "Cáster dir.", valor: $valores.casterDD)
                        }
                        ParCampos {
                            CampoAngulo(rotulo: "Cambagem esq.", valor: $valores.cambagemDE)
                            CampoAngulo(rotulo: "Cambagem dir.", valor: $valores.cambagemDD)
                        }
                        ParCampos {
                            CampoAngulo(rotulo: "Convergência esq.", valor: $valores.convergenciaDE, convergencia: true)
                            CampoAngulo(rotulo: "Convergência dir.", valor: $valores.convergenciaDD, convergencia: true)
                        }
                        ContaDerivada(itens: [
                            ("Total dianteira", Angulo.formatar(valores.convergenciaTotalDianteira, sinalPositivo: true)),
                            ("Dif. cáster", Angulo.formatar(valores.diferencaCaster)),
                        ])
                    }

                    SecaoForm("Alinhamento · traseira") {
                        ParCampos {
                            CampoAngulo(rotulo: "Cambagem esq.", valor: $valores.cambagemTE)
                            CampoAngulo(rotulo: "Cambagem dir.", valor: $valores.cambagemTD)
                        }
                        ParCampos {
                            CampoAngulo(rotulo: "Convergência esq.", valor: $valores.convergenciaTE, convergencia: true)
                            CampoAngulo(rotulo: "Convergência dir.", valor: $valores.convergenciaTD, convergencia: true)
                        }
                        ContaDerivada(itens: [
                            ("Total traseira", Angulo.formatar(valores.convergenciaTotalTraseira, sinalPositivo: true)),
                            ("Ângulo de impulso", Angulo.formatar(valores.anguloImpulso)),
                        ])
                    }

                    SecaoForm("Suspensão") {
                        ParCampos {
                            CampoNumero(rotulo: "Altura diant.", unidade: "mm", valor: $valores.alturaDianteira)
                            CampoNumero(rotulo: "Altura tras.", unidade: "mm", valor: $valores.alturaTraseira)
                        }
                        ParCampos {
                            CampoNumero(rotulo: "Mola diant.", unidade: "kg/mm", valor: $valores.molaDianteira)
                            CampoNumero(rotulo: "Mola tras.", unidade: "kg/mm", valor: $valores.molaTraseira)
                        }
                        ParCampos {
                            CampoInteiro(rotulo: "Amort. diant. compressão", unidade: "cliques", valor: $valores.amortCompD)
                            CampoInteiro(rotulo: "Amort. diant. retorno", unidade: "cliques", valor: $valores.amortRetD)
                        }
                        ParCampos {
                            CampoInteiro(rotulo: "Amort. tras. compressão", unidade: "cliques", valor: $valores.amortCompT)
                            CampoInteiro(rotulo: "Amort. tras. retorno", unidade: "cliques", valor: $valores.amortRetT)
                        }
                        ParCampos {
                            CampoTextoLivre(rotulo: "Barra diant.", placeholder: "Ex.: furo 2", texto: textoOpcional(\.barraDianteira))
                            CampoTextoLivre(rotulo: "Barra tras.", placeholder: "Ex.: sem barra", texto: textoOpcional(\.barraTraseira))
                        }
                    }

                    SecaoForm("Pneus") {
                        VStack(alignment: .leading, spacing: 4) {
                            Text("Pneu montado").font(.system(size: 11.5)).foregroundStyle(Color.textMuted)
                            Picker("Pneu", selection: textoOpcional(\.pneuId)) {
                                Text("Não informado").tag("")
                                ForEach(pneus, id: \.id) { p in Text(nomePneu(p)).tag(p.id) }
                            }
                            .pickerStyle(.menu).tint(Color.accent)
                            if pneus.isEmpty {
                                Text("Nenhum pneu cadastrado neste carro (Cadastro → Pneus).")
                                    .font(.system(size: 11)).foregroundStyle(Color.textFaint)
                            }
                        }
                        Text("Pressão fria (saída do box)").font(.system(size: 11.5)).foregroundStyle(Color.textMuted)
                        ParCampos {
                            CampoNumero(rotulo: "Diant. esq.", unidade: "psi", valor: $valores.pressaoDE)
                            CampoNumero(rotulo: "Diant. dir.", unidade: "psi", valor: $valores.pressaoDD)
                        }
                        ParCampos {
                            CampoNumero(rotulo: "Tras. esq.", unidade: "psi", valor: $valores.pressaoTE)
                            CampoNumero(rotulo: "Tras. dir.", unidade: "psi", valor: $valores.pressaoTD)
                        }
                    }

                    SecaoForm("Freio") {
                        CampoNumero(rotulo: "Balanço de freio (dianteira)", unidade: "%", valor: $valores.biasFreioDianteiro)
                    }

                    if let base = comparaCom {
                        previaDiferenca(base)
                    }
                }
                .padding(.horizontal, Spacing.lg).padding(.top, Spacing.md).padding(.bottom, 120)
            }
            .background(Color.surface)
            .scrollDismissesKeyboard(.interactively)
            .navigationTitle(titulo)
            .navigationBarTitleDisplayMode(.inline)
            .toolbar {
                ToolbarItem(placement: .topBarLeading) {
                    Button("Cancelar") { onClose() }.foregroundStyle(Color.text)
                }
                ToolbarItem(placement: .topBarTrailing) {
                    Button("Salvar") { Task { await salvar() } }
                        .foregroundStyle(salvando ? Color.textFaint : Color.accent)
                        .disabled(salvando)
                }
            }
            .preferredColorScheme(.dark)
            .alert("Não foi salvo", isPresented: Binding(
                get: { erroSalvar != nil }, set: { if !$0 { erroSalvar = nil } })) {
                Button("Entendi", role: .cancel) {}
            } message: { Text(erroSalvar ?? "") }
        }
    }

    private func previaDiferenca(_ base: RegulagemVersao) -> some View {
        let d = DiferencaRegulagem.entre(base.valores, valores)
        return SecaoForm(ehNova ? "O que muda em relação à \(base.rotuloNumero)" : "Diferença para a \(base.rotuloNumero)") {
            if d.mudou.isEmpty && d.novo.isEmpty && !d.pneuMudou {
                Text("Nada mudou ainda.").font(.system(size: 12.5)).foregroundStyle(Color.textMuted)
            }
            ForEach(d.mudou, id: \.campoId) { i in
                LinhaMudanca(rotulo: i.rotulo, antes: i.antes, depois: i.depois, cor: Color.accent)
            }
            ForEach(d.novo, id: \.campoId) { i in
                LinhaMudanca(rotulo: i.rotulo, antes: nil, depois: i.depois, cor: Color.bom)
            }
            if d.pneuMudou {
                LinhaMudanca(rotulo: "Pneu", antes: nomePneu(id: base.valores.pneuId, pneus: pneus),
                             depois: nomePneu(id: valores.pneuId, pneus: pneus), cor: Color.accent)
            }
            if !d.naoMedido.isEmpty {
                Text("\(d.naoMedido.count) valor(es) da \(base.rotuloNumero) ficaram em branco nesta versão (contam como \"não medido\").")
                    .font(.system(size: 11.5)).foregroundStyle(Color.textFaint)
                    .fixedSize(horizontal: false, vertical: true)
            }
        }
    }

    /// Campo de texto opcional ligado a uma chave String? dos valores.
    private func textoOpcional(_ kp: WritableKeyPath<RegulagemValores, String?>) -> Binding<String> {
        Binding(
            get: { valores[keyPath: kp] ?? "" },
            set: { novo in
                let t = novo.trimmingCharacters(in: .whitespacesAndNewlines)
                valores[keyPath: kp] = t.isEmpty ? nil : novo
            })
    }

    @MainActor
    private func salvar() async {
        guard let queue else { erroSalvar = "O banco do app não está disponível. Feche e abra o app."; return }
        guard let timeId else { erroSalvar = "Carro sem equipe associada — feche e abra o app."; return }
        salvando = true; defer { salvando = false }
        let ms = Int64(data.timeIntervalSince1970 * 1000)
        let v = valores, n = nome, carro = carroId
        do {
            switch modo {
            case .nova:
                let nova = try await queue.write { db in
                    try RegulagemDB.criarVersao(db, timeId: timeId, carroId: carro, nome: n, dataMs: ms, valores: v)
                }
                onSaved("\(nova.rotuloNumero) registrada · \(nova.nome)")
            case .corrigir(let versao, _):
                try await queue.write { db in
                    try RegulagemDB.corrigirVersao(db, id: versao.id, nome: n, dataMs: ms, valores: v)
                }
                onSaved("\(versao.rotuloNumero) corrigida")
            }
        } catch {
            print("RegulagemVersaoFormView.salvar falhou: \(error)")
            erroSalvar = "A versão NÃO foi gravada. \(error.localizedDescription)"
        }
    }
}

// MARK: - Formulário: desempenho de uma versão

struct RegulagemAvaliacaoFormView: View {
    let carroId: String
    let timeId: String?
    let versao: RegulagemVersao
    let existente: RegulagemAvaliacao?
    let pneus: [Pneu]
    let stints: [StintDoCarro]
    let queue: DatabaseQueue?
    let onSaved: (String) -> Void
    let onClose: () -> Void

    @State private var data: Date
    @State private var pista: String
    @State private var piloto: String
    @State private var pneuId: String
    @State private var sessaoId: String
    @State private var melhorTexto: String
    @State private var mediaTexto: String
    @State private var voltas: Int?
    @State private var notas: [String: Int] = [:]
    @State private var textos: [String: String] = [:]
    @State private var equilibrio: [String: String] = [:]
    @State private var temps: TemperaturasPneu
    @State private var observacao: String
    @State private var salvando = false
    @State private var erroSalvar: String?

    private static let fases: [(id: String, rotulo: String, dica: String)] = [
        ("curva", "Em curva", "Ex.: sai de frente na entrada do S"),
        ("reta", "Em reta", "Ex.: estável, puxa para a esquerda"),
        ("frenagem", "Em frenagem", "Ex.: trava a dianteira no fim da reta"),
        ("aceleracao", "Em aceleração", "Ex.: patina na saída do cotovelo"),
    ]

    init(carroId: String, timeId: String?, versao: RegulagemVersao, existente: RegulagemAvaliacao?,
         pneus: [Pneu], stints: [StintDoCarro], queue: DatabaseQueue?,
         onSaved: @escaping (String) -> Void, onClose: @escaping () -> Void) {
        self.carroId = carroId; self.timeId = timeId; self.versao = versao; self.existente = existente
        self.pneus = pneus; self.stints = stints; self.queue = queue
        self.onSaved = onSaved; self.onClose = onClose
        let a = existente
        _data = State(initialValue: a.map { Date(timeIntervalSince1970: TimeInterval($0.data) / 1000) } ?? Date())
        _pista = State(initialValue: a?.pista ?? "Brasília")
        _piloto = State(initialValue: a?.piloto ?? "")
        _pneuId = State(initialValue: a?.pneuId ?? versao.valores.pneuId ?? "")
        _sessaoId = State(initialValue: a?.sessaoId ?? "")
        _melhorTexto = State(initialValue: a?.melhorVoltaMs.map { TempoVolta.formatar($0) } ?? "")
        _mediaTexto = State(initialValue: a?.mediaVoltaMs.map { TempoVolta.formatar($0) } ?? "")
        _voltas = State(initialValue: a?.voltas)
        var n: [String: Int] = [:], t: [String: String] = [:], e: [String: String] = [:]
        if let a {
            n["curva"] = a.notaCurva; n["reta"] = a.notaReta
            n["frenagem"] = a.notaFrenagem; n["aceleracao"] = a.notaAceleracao
            t["curva"] = a.textoCurva; t["reta"] = a.textoReta
            t["frenagem"] = a.textoFrenagem; t["aceleracao"] = a.textoAceleracao
            e["entrada"] = a.equilibrioEntrada; e["meio"] = a.equilibrioMeio; e["saida"] = a.equilibrioSaida
        }
        _notas = State(initialValue: n); _textos = State(initialValue: t); _equilibrio = State(initialValue: e)
        _temps = State(initialValue: a?.temperaturas ?? TemperaturasPneu())
        _observacao = State(initialValue: a?.observacao ?? "")
    }

    var body: some View {
        NavigationStack {
            ScrollView {
                VStack(alignment: .leading, spacing: Spacing.md) {
                    Text("Com a \(versao.rotuloNumero) · \(versao.nome)")
                        .font(.system(size: 12.5, weight: .medium)).foregroundStyle(Color.textMuted)

                    SecaoForm("Onde e quando") {
                        VStack(alignment: .leading, spacing: 4) {
                            Text("Data").font(.system(size: 11.5)).foregroundStyle(Color.textMuted)
                            DatePicker("Data", selection: $data, displayedComponents: [.date, .hourAndMinute])
                                .labelsHidden().datePickerStyle(.compact).colorScheme(.dark).tint(Color.accent)
                        }
                        ParCampos {
                            CampoTextoLivre(rotulo: "Pista", placeholder: "Brasília", texto: $pista)
                            CampoTextoLivre(rotulo: "Piloto", placeholder: "Ex.: Bubi", texto: $piloto)
                        }
                        VStack(alignment: .leading, spacing: 4) {
                            Text("Pneu usado").font(.system(size: 11.5)).foregroundStyle(Color.textMuted)
                            Picker("Pneu", selection: $pneuId) {
                                Text("Não informado").tag("")
                                ForEach(pneus, id: \.id) { p in Text(nomePneu(p)).tag(p.id) }
                            }
                            .pickerStyle(.menu).tint(Color.accent)
                        }
                    }

                    SecaoForm("Tempo de volta") {
                        ParCampos {
                            CampoTempo(rotulo: "Melhor volta", texto: $melhorTexto)
                            CampoTempo(rotulo: "Média (opcional)", texto: $mediaTexto)
                        }
                        CampoInteiro(rotulo: "Voltas no stint", unidade: "", valor: $voltas)
                        VStack(alignment: .leading, spacing: 4) {
                            Text("Ligar a um stint gravado (opcional)").font(.system(size: 11.5)).foregroundStyle(Color.textMuted)
                            Picker("Stint", selection: $sessaoId) {
                                Text("Nenhum").tag("")
                                ForEach(stints) { s in Text(rotuloStint(s)).tag(s.id) }
                            }
                            .pickerStyle(.menu).tint(Color.accent)
                            Text(stints.isEmpty
                                 ? "Nenhum stint gravado deste carro neste aparelho."
                                 : "Sem tempo digitado, vale a melhor volta válida do stint ligado.")
                                .font(.system(size: 11)).foregroundStyle(Color.textFaint)
                        }
                    }

                    SecaoForm("Percepção do piloto") {
                        ForEach(Self.fases, id: \.id) { f in
                            VStack(alignment: .leading, spacing: 6) {
                                Text(f.rotulo).font(.system(size: 13, weight: .semibold)).foregroundStyle(Color.text)
                                SeletorNota(nota: Binding(get: { notas[f.id] }, set: { notas[f.id] = $0 }))
                                CampoTextoLivre(rotulo: nil, placeholder: f.dica,
                                                texto: Binding(get: { textos[f.id] ?? "" }, set: { textos[f.id] = $0 }),
                                                multilinha: true)
                            }
                            .padding(.bottom, 4)
                        }
                    }

                    SecaoForm("Equilíbrio na curva") {
                        ForEach([("entrada", "Entrada"), ("meio", "Meio"), ("saida", "Saída")], id: \.0) { id, rotulo in
                            VStack(alignment: .leading, spacing: 4) {
                                Text(rotulo).font(.system(size: 11.5)).foregroundStyle(Color.textMuted)
                                Picker(rotulo, selection: Binding(get: { equilibrio[id] ?? "" },
                                                                  set: { equilibrio[id] = $0.isEmpty ? nil : $0 })) {
                                    Text("—").tag("")
                                    ForEach(EquilibrioCurva.allCases, id: \.rawValue) { e in Text(e.rotulo).tag(e.rawValue) }
                                }
                                .pickerStyle(.segmented)
                            }
                        }
                    }

                    SecaoForm("Temperatura dos pneus (pirômetro, opcional)") {
                        Text("Medida logo ao parar: lado de dentro, meio e lado de fora de cada pneu.")
                            .font(.system(size: 11.5)).foregroundStyle(Color.textFaint)
                            .fixedSize(horizontal: false, vertical: true)
                        EntradaTempRoda(rotulo: "Dianteiro esquerdo", roda: $temps.de)
                        EntradaTempRoda(rotulo: "Dianteiro direito", roda: $temps.dd)
                        EntradaTempRoda(rotulo: "Traseiro esquerdo", roda: $temps.te)
                        EntradaTempRoda(rotulo: "Traseiro direito", roda: $temps.td)
                    }

                    SecaoForm("Observação geral") {
                        CampoTextoLivre(rotulo: nil, placeholder: "Clima, pista, tráfego, o que testar na próxima",
                                        texto: $observacao, multilinha: true)
                    }
                }
                .padding(.horizontal, Spacing.lg).padding(.top, Spacing.md).padding(.bottom, 120)
            }
            .background(Color.surface)
            .scrollDismissesKeyboard(.interactively)
            // Título curto: com Cancelar/Salvar, "Registrar desempenho" saía
            // cortado ("Registrar dese…") no iPhone de 375 pt (09/10/2026).
            .navigationTitle("Desempenho")
            .navigationBarTitleDisplayMode(.inline)
            .toolbar {
                ToolbarItem(placement: .topBarLeading) {
                    Button("Cancelar") { onClose() }.foregroundStyle(Color.text)
                }
                ToolbarItem(placement: .topBarTrailing) {
                    Button("Salvar") { Task { await salvar() } }
                        .foregroundStyle(salvando ? Color.textFaint : Color.accent)
                        .disabled(salvando)
                }
            }
            .preferredColorScheme(.dark)
            .alert("Não foi salvo", isPresented: Binding(
                get: { erroSalvar != nil }, set: { if !$0 { erroSalvar = nil } })) {
                Button("Entendi", role: .cancel) {}
            } message: { Text(erroSalvar ?? "") }
        }
    }

    private func vazioNil(_ s: String?) -> String? {
        guard let t = s?.trimmingCharacters(in: .whitespacesAndNewlines), !t.isEmpty else { return nil }
        return t
    }

    @MainActor
    private func salvar() async {
        guard let queue else { erroSalvar = "O banco do app não está disponível. Feche e abra o app."; return }
        guard let timeId else { erroSalvar = "Carro sem equipe associada — feche e abra o app."; return }
        let melhor = TempoVolta.parse(melhorTexto)
        if !melhorTexto.trimmingCharacters(in: .whitespaces).isEmpty && melhor == nil {
            erroSalvar = "Não entendi o tempo da melhor volta. Use o formato 1:42.350."; return
        }
        let media = TempoVolta.parse(mediaTexto)
        if !mediaTexto.trimmingCharacters(in: .whitespaces).isEmpty && media == nil {
            erroSalvar = "Não entendi o tempo médio. Use o formato 1:42.350."; return
        }
        salvando = true; defer { salvando = false }
        var a = existente ?? RegulagemAvaliacao(timeId: timeId, carroId: carroId, configuracaoId: versao.id)
        a.data = Int64(data.timeIntervalSince1970 * 1000)
        a.pista = vazioNil(pista)
        a.piloto = vazioNil(piloto)
        a.pneuId = vazioNil(pneuId)
        a.sessaoId = vazioNil(sessaoId)
        a.melhorVoltaMs = melhor
        a.mediaVoltaMs = media
        a.voltas = voltas
        a.notaCurva = notas["curva"]; a.notaReta = notas["reta"]
        a.notaFrenagem = notas["frenagem"]; a.notaAceleracao = notas["aceleracao"]
        a.textoCurva = vazioNil(textos["curva"]); a.textoReta = vazioNil(textos["reta"])
        a.textoFrenagem = vazioNil(textos["frenagem"]); a.textoAceleracao = vazioNil(textos["aceleracao"])
        a.equilibrioEntrada = equilibrio["entrada"]; a.equilibrioMeio = equilibrio["meio"]; a.equilibrioSaida = equilibrio["saida"]
        a.temperaturasPneu = temps.encodedJSON()
        a.observacao = vazioNil(observacao)
        if existente == nil { a.registradoPor = CurrentPersonStore.nomeSalvo }
        let registro = a
        do {
            try await queue.write { db in try RegulagemDB.salvarAvaliacao(db, registro) }
            onSaved("Desempenho registrado · \(versao.rotuloNumero)")
        } catch {
            print("RegulagemAvaliacaoFormView.salvar falhou: \(error)")
            erroSalvar = "O desempenho NÃO foi gravado. \(error.localizedDescription)"
        }
    }
}

// MARK: - Peças visuais

private struct CartaoRegulagem: ViewModifier {
    func body(content: Content) -> some View {
        content
            .padding(14)
            .frame(maxWidth: .infinity, alignment: .leading)
            .background(RoundedRectangle(cornerRadius: Radius.md, style: .continuous).fill(Color.surfaceRaised))
            .overlay(RoundedRectangle(cornerRadius: Radius.md, style: .continuous).stroke(Color.border, lineWidth: 1))
    }
}

private struct TituloSecao: View {
    let texto: String
    init(_ texto: String) { self.texto = texto }
    var body: some View {
        Text(texto.uppercased())
            .font(.system(size: 11, weight: .semibold)).tracking(1.3)
            .foregroundStyle(Color.textFaint)
    }
}

private struct CabecalhoVersao: View {
    let versao: RegulagemVersao
    let rotulo: String
    let maisRapida: Bool
    var body: some View {
        VStack(alignment: .leading, spacing: 4) {
            // Numa linha só quando cabe; no iPhone de 375 pt com "MAIS RÁPIDA" +
            // origem não cabe — aí os selos descem para a linha de baixo, sem
            // quebrar palavra no meio (foto do simulador, 09/10/2026).
            ViewThatFits(in: .horizontal) {
                HStack(spacing: 8) {
                    textoRotulo
                    Spacer(minLength: 0)
                    etiquetas
                }
                VStack(alignment: .leading, spacing: 4) {
                    textoRotulo
                    HStack(spacing: 6) { etiquetas }
                }
            }
            HStack(alignment: .firstTextBaseline, spacing: 8) {
                Text(versao.rotuloNumero)
                    .font(.system(size: 22, weight: .bold)).monospacedDigit()
                    .foregroundStyle(Color.text)
                Text(versao.nome)
                    .font(.system(size: 14, weight: .semibold)).foregroundStyle(Color.text)
                    .lineLimit(2)
            }
            Text(dataHora(versao.dataMs))
                .font(.system(size: 12)).foregroundStyle(Color.textMuted)
        }
    }

    private var textoRotulo: some View {
        Text(rotulo).font(.system(size: 10.5, weight: .semibold)).tracking(1.2)
            .foregroundStyle(Color.accent)
            .lineLimit(1).fixedSize()
    }

    @ViewBuilder
    private var etiquetas: some View {
        if maisRapida { Etiqueta(texto: "MAIS RÁPIDA", cor: Color.bom) }
        if let o = versao.valores.origem { Etiqueta(texto: rotuloOrigem(o), cor: Color.textMuted) }
    }
}

private struct Etiqueta: View {
    let texto: String
    let cor: Color
    var body: some View {
        Text(texto)
            .lineLimit(1).fixedSize()
            .font(.system(size: 9.5, weight: .bold)).tracking(0.5)
            .padding(.horizontal, 7).padding(.vertical, 3)
            .background(Capsule().fill(cor.opacity(0.14)))
            .foregroundStyle(cor)
    }
}

/// Quadro do alinhamento por roda: esquerda · eixo · direita.
private struct QuadroAlinhamento: View {
    let versao: RegulagemVersao
    let historico: [RegulagemVersao]

    private var v: RegulagemValores { versao.valores }

    var body: some View {
        VStack(alignment: .leading, spacing: 10) {
            HStack {
                Text("").frame(width: Self.larguraRotulo, alignment: .leading)
                Text("ESQ.").frame(maxWidth: .infinity)
                Text("EIXO").frame(width: Self.larguraEixo)
                Text("DIR.").frame(maxWidth: .infinity)
            }
            .font(.system(size: 9.5, weight: .semibold)).tracking(1)
            .foregroundStyle(Color.textFaint)

            eixo("DIANTEIRA")
            linha("Cáster", esq: "caster_de", dir: "caster_dd",
                  meio: ("dif.", v.diferencaCaster.map { Angulo.formatar($0) }))
            linha("Cambagem", esq: "cambagem_de", dir: "cambagem_dd",
                  meio: ("dif.", v.diferencaCambagemDianteira.map { Angulo.formatar($0) }))
            linha("Convergência", esq: "convergencia_de", dir: "convergencia_dd", sinal: true,
                  meio: ("total", v.convergenciaTotalDianteira.map { Angulo.formatar($0, sinalPositivo: true) }))
            Divider().overlay(Color.border)
            eixo("TRASEIRA")
            linha("Cambagem", esq: "cambagem_te", dir: "cambagem_td",
                  meio: ("dif.", v.diferencaCambagemTraseira.map { Angulo.formatar($0) }))
            linha("Convergência", esq: "convergencia_te", dir: "convergencia_td", sinal: true,
                  meio: ("total", v.convergenciaTotalTraseira.map { Angulo.formatar($0, sinalPositivo: true) }))
            if let imp = v.anguloImpulso {
                HStack {
                    Text("Ângulo de impulso").font(.system(size: 11.5)).foregroundStyle(Color.textMuted)
                    Spacer()
                    Text(Angulo.formatar(imp)).font(.system(size: 13, weight: .semibold)).monospacedDigit()
                        .foregroundStyle(Color.text)
                }
            }
            Text("Convergência: + fechada · − aberta (divergência). \"—\" = não registrado nesta versão.")
                .font(.system(size: 10.5)).foregroundStyle(Color.textFaint)
                .fixedSize(horizontal: false, vertical: true)
        }
        .padding(10)
        .background(RoundedRectangle(cornerRadius: 10, style: .continuous).fill(Color.surface.opacity(0.6)))
    }

    private func eixo(_ t: String) -> some View {
        Text(t).font(.system(size: 10, weight: .semibold)).tracking(1.2).foregroundStyle(Color.accent)
    }

    // Larguras medidas no iPhone de 375 pt (09/10/2026): com 92 + 78 sobravam
    // ~48 pt por roda e "-5°00'" quebrava no meio ("-5°0" / "0'").
    static let larguraRotulo: CGFloat = 84
    static let larguraEixo: CGFloat = 62

    private func linha(_ rotulo: String, esq: String, dir: String, sinal: Bool = false,
                       meio: (String, String?)) -> some View {
        HStack(alignment: .top) {
            Text(rotulo).font(.system(size: 12)).foregroundStyle(Color.textMuted)
                .lineLimit(1).minimumScaleFactor(0.8)
                .frame(width: Self.larguraRotulo, alignment: .leading)
            celula(esq, sinal: sinal).frame(maxWidth: .infinity)
            VStack(spacing: 1) {
                Text(meio.1 ?? "").font(.system(size: 12, weight: .semibold)).monospacedDigit()
                    .foregroundStyle(Color.textMuted)
                    .lineLimit(1).minimumScaleFactor(0.7)
                if meio.1 != nil {
                    Text(meio.0).font(.system(size: 9)).foregroundStyle(Color.textFaint)
                }
            }
            .frame(width: Self.larguraEixo)
            celula(dir, sinal: sinal).frame(maxWidth: .infinity)
        }
    }

    @ViewBuilder
    private func celula(_ campoId: String, sinal: Bool) -> some View {
        let campo = CampoRegulagem.todos.first { $0.id == campoId }
        let valor: Double? = valorDe(campoId)
        VStack(spacing: 1) {
            if let valor {
                Text(Angulo.formatar(valor, sinalPositivo: sinal))
                    .font(.system(size: 15, weight: .semibold)).monospacedDigit()
                    .foregroundStyle(Color.text)
                    .lineLimit(1).minimumScaleFactor(0.7)
            } else {
                Text("—").font(.system(size: 15, weight: .semibold)).foregroundStyle(Color.textFaint)
                if let campo, let u = RegulagemDB.ultimoConhecido(historico, campo: campo, ate: versao.numero - 1) {
                    Text("\(u.versao.rotuloNumero): \(u.texto)")
                        .font(.system(size: 9.5)).monospacedDigit().foregroundStyle(Color.textFaint)
                        .lineLimit(1).minimumScaleFactor(0.7)
                }
            }
        }
    }

    private func valorDe(_ id: String) -> Double? {
        switch id {
        case "caster_de": return v.casterDE
        case "caster_dd": return v.casterDD
        case "cambagem_de": return v.cambagemDE
        case "cambagem_dd": return v.cambagemDD
        case "cambagem_te": return v.cambagemTE
        case "cambagem_td": return v.cambagemTD
        case "convergencia_de": return v.convergenciaDE
        case "convergencia_dd": return v.convergenciaDD
        case "convergencia_te": return v.convergenciaTE
        case "convergencia_td": return v.convergenciaTD
        default: return nil
        }
    }
}

/// Suspensão, pneus e freio — só o que foi registrado.
private struct ListaValoresGerais: View {
    let versao: RegulagemVersao
    let pneus: [Pneu]

    var body: some View {
        let itens = CampoRegulagem.todos
            .filter { $0.grupo != "Alinhamento" }
            .compactMap { c in c.texto(versao.valores).map { (c.rotulo, $0) } }
        VStack(alignment: .leading, spacing: 6) {
            HStack {
                Text("Pneu").font(.system(size: 12)).foregroundStyle(Color.textMuted)
                Spacer()
                Text(nomePneu(id: versao.valores.pneuId, pneus: pneus) ?? "não informado")
                    .font(.system(size: 12.5, weight: .semibold))
                    .foregroundStyle(versao.valores.pneuId == nil ? Color.textFaint : Color.text)
                    .multilineTextAlignment(.trailing)
            }
            ForEach(itens, id: \.0) { rotulo, valor in
                HStack {
                    Text(rotulo).font(.system(size: 12)).foregroundStyle(Color.textMuted)
                    Spacer()
                    Text(valor).font(.system(size: 12.5, weight: .semibold)).monospacedDigit()
                        .foregroundStyle(Color.text)
                }
            }
            if itens.isEmpty {
                Text("Suspensão, pressões e freio: não registrados nesta versão.")
                    .font(.system(size: 11.5)).foregroundStyle(Color.textFaint)
            }
        }
    }
}

/// Setup base antigo guarda médias por eixo (cadastro) — mostrado à parte.
private struct LegadoCadastro: View {
    let valores: RegulagemValores
    var body: some View {
        let partes: [String] = [
            valores.cambagemDianteira.map { "cambagem diant. \(Angulo.formatar($0))" },
            valores.cambagemTraseira.map { "cambagem tras. \(Angulo.formatar($0))" },
            valores.convergenciaTraseira.map { "convergência tras. \(String(format: "%.1f", $0)) mm" },
        ].compactMap { $0 }
        if !partes.isEmpty {
            BlocoTexto(titulo: "Do cadastro (média por eixo)", texto: partes.joined(separator: " · "))
        }
    }
}

private struct BlocoTexto: View {
    let titulo: String
    let texto: String
    var body: some View {
        VStack(alignment: .leading, spacing: 3) {
            Text(titulo.uppercased()).font(.system(size: 9.5, weight: .semibold)).tracking(1.1)
                .foregroundStyle(Color.textFaint)
            Text(texto).font(.system(size: 12.5)).foregroundStyle(Color.text)
                .fixedSize(horizontal: false, vertical: true)
        }
    }
}

private struct LinhaMudanca: View {
    let rotulo: String
    let antes: String?
    let depois: String?
    let cor: Color
    var body: some View {
        HStack(alignment: .firstTextBaseline, spacing: 8) {
            Text(rotulo).font(.system(size: 12)).foregroundStyle(Color.textMuted)
            Spacer(minLength: 4)
            Text(antes ?? "—").font(.system(size: 12.5)).monospacedDigit().foregroundStyle(Color.textFaint)
            Image(systemName: "arrow.right").font(.system(size: 9, weight: .bold)).foregroundStyle(Color.textFaint)
            Text(depois ?? "não registrado").font(.system(size: 12.5, weight: .semibold)).monospacedDigit()
                .foregroundStyle(cor)
        }
    }
}

private struct LinhaHistorico: View {
    let versao: RegulagemVersao
    let anterior: RegulagemVersao?
    let melhorVoltaMs: Int64?
    let qtdDesempenhos: Int
    let atual: Bool
    let maisRapida: Bool

    var body: some View {
        HStack(alignment: .top, spacing: 12) {
            Text(versao.rotuloNumero)
                .font(.system(size: 14, weight: .bold)).monospacedDigit()
                .foregroundStyle(atual ? Color.onAccent : Color.text)
                .frame(width: 44, height: 30)
                .background(RoundedRectangle(cornerRadius: 8, style: .continuous)
                    .fill(atual ? Color.accent : Color.surfaceHover))
            VStack(alignment: .leading, spacing: 3) {
                Text(versao.nome).font(.system(size: 13.5, weight: .semibold)).foregroundStyle(Color.text)
                    .lineLimit(2)
                Text(dataHora(versao.dataMs)).font(.system(size: 11)).foregroundStyle(Color.textFaint)
                Text(resumoMudanca).font(.system(size: 11.5)).foregroundStyle(Color.textMuted)
                    .lineLimit(2).fixedSize(horizontal: false, vertical: true)
            }
            Spacer(minLength: 0)
            VStack(alignment: .trailing, spacing: 3) {
                Text(TempoVolta.formatar(melhorVoltaMs))
                    .font(.system(size: 13.5, weight: .semibold)).monospacedDigit()
                    .foregroundStyle(maisRapida ? Color.bom : (melhorVoltaMs == nil ? Color.textFaint : Color.text))
                Text(qtdDesempenhos == 0 ? "sem desempenho" : "\(qtdDesempenhos) registro\(qtdDesempenhos == 1 ? "" : "s")")
                    .font(.system(size: 10)).foregroundStyle(Color.textFaint)
                if maisRapida { Etiqueta(texto: "MAIS RÁPIDA", cor: Color.bom) }
            }
        }
        .padding(12)
        .frame(maxWidth: .infinity, alignment: .leading)
        .background(RoundedRectangle(cornerRadius: Radius.md, style: .continuous).fill(Color.surfaceRaised))
        .overlay(RoundedRectangle(cornerRadius: Radius.md, style: .continuous)
            .stroke(atual ? Color.accent.opacity(0.55) : Color.border, lineWidth: 1))
    }

    private var resumoMudanca: String {
        if versao.ehSetupBase { return "Setup base do cadastro (ponto de partida)" }
        guard let anterior else { return "Primeira versão registrada" }
        let d = DiferencaRegulagem.entre(anterior.valores, versao.valores)
        var partes = d.mudou.prefix(2).map { "\($0.rotulo) \($0.antes ?? "—") → \($0.depois ?? "—")" }
        let resto = d.mudou.count - partes.count
        if resto > 0 { partes.append("+\(resto)") }
        if !d.novo.isEmpty { partes.append("\(d.novo.count) medido\(d.novo.count == 1 ? "" : "s") agora") }
        if d.pneuMudou { partes.append("pneu trocado") }
        return partes.isEmpty ? "Sem mudança de valores em relação à \(anterior.rotuloNumero)" : partes.joined(separator: " · ")
    }
}

private struct CartaoAvaliacao: View {
    let item: AvaliacaoComTempo
    let pneus: [Pneu]

    private var a: RegulagemAvaliacao { item.avaliacao }

    var body: some View {
        VStack(alignment: .leading, spacing: 8) {
            HStack(alignment: .firstTextBaseline) {
                VStack(alignment: .leading, spacing: 2) {
                    Text(TempoVolta.formatar(item.melhorVoltaMs))
                        .font(.system(size: 20, weight: .bold)).monospacedDigit()
                        .foregroundStyle(item.melhorVoltaMs == nil ? Color.textFaint : Color.text)
                    Text(origemTempo).font(.system(size: 10.5)).foregroundStyle(Color.textFaint)
                }
                Spacer()
                VStack(alignment: .trailing, spacing: 2) {
                    Text(dataHora(a.data)).font(.system(size: 11)).foregroundStyle(Color.textMuted)
                    Text([a.pista, a.piloto].compactMap { $0 }.joined(separator: " · "))
                        .font(.system(size: 11)).foregroundStyle(Color.textFaint)
                }
            }
            HStack(spacing: 6) {
                notaChip("Curva", a.notaCurva)
                notaChip("Reta", a.notaReta)
                notaChip("Freio", a.notaFrenagem)
                notaChip("Acel.", a.notaAceleracao)
            }
            let eq = [("Entrada", a.equilibrioEntrada), ("Meio", a.equilibrioMeio), ("Saída", a.equilibrioSaida)]
                .compactMap { r, v in v.flatMap(EquilibrioCurva.init(rawValue:)).map { "\(r): \($0.rotulo.lowercased())" } }
            if !eq.isEmpty {
                Text(eq.joined(separator: " · ")).font(.system(size: 11.5)).foregroundStyle(Color.textMuted)
            }
            let comentarios = [a.textoCurva, a.textoReta, a.textoFrenagem, a.textoAceleracao, a.observacao].compactMap { $0 }
            if !comentarios.isEmpty {
                Text(comentarios.joined(separator: " · ")).font(.system(size: 11.5)).foregroundStyle(Color.text)
                    .lineLimit(3).fixedSize(horizontal: false, vertical: true)
            }
            if let p = nomePneu(id: a.pneuId, pneus: pneus) {
                Text("Pneu: \(p)").font(.system(size: 11)).foregroundStyle(Color.textFaint)
            }
            let t = a.temperaturas
            if !t.vazia {
                Text(resumoTemperatura(t)).font(.system(size: 11)).monospacedDigit().foregroundStyle(Color.textFaint)
                    .fixedSize(horizontal: false, vertical: true)
            }
        }
        .padding(12)
        .frame(maxWidth: .infinity, alignment: .leading)
        .background(RoundedRectangle(cornerRadius: Radius.md, style: .continuous).fill(Color.surfaceRaised))
        .overlay(RoundedRectangle(cornerRadius: Radius.md, style: .continuous).stroke(Color.border, lineWidth: 1))
    }

    private var origemTempo: String {
        if a.melhorVoltaMs != nil { return "melhor volta (digitada)" }
        if item.melhorDoStintMs != nil { return "melhor volta do stint ligado" }
        return "sem tempo registrado"
    }

    private func notaChip(_ rotulo: String, _ nota: Int?) -> some View {
        VStack(spacing: 1) {
            Text(nota.map(String.init) ?? "—").font(.system(size: 13, weight: .bold)).monospacedDigit()
                .foregroundStyle(nota == nil ? Color.textFaint : corNota(nota!))
            Text(rotulo).font(.system(size: 9.5)).foregroundStyle(Color.textFaint)
        }
        .frame(maxWidth: .infinity).padding(.vertical, 5)
        .background(RoundedRectangle(cornerRadius: 7, style: .continuous).fill(Color.surface.opacity(0.7)))
    }

    private func resumoTemperatura(_ t: TemperaturasPneu) -> String {
        let rodas = [("DE", t.de), ("DD", t.dd), ("TE", t.te), ("TD", t.td)]
        return rodas.compactMap { nome, r -> String? in
            guard !r.vazia else { return nil }
            let fmt: (Double?) -> String = { $0.map { String(format: "%.0f", $0) } ?? "—" }
            var s = "\(nome) \(fmt(r.interna))/\(fmt(r.meio))/\(fmt(r.externa))°C"
            if let d = r.dentroMenosFora { s += " (dentro−fora \(d >= 0 ? "+" : "")\(String(format: "%.0f", d)))" }
            return s
        }.joined(separator: " · ")
    }
}

// MARK: - Campos de formulário

private struct SecaoForm<C: View>: View {
    let titulo: String
    let conteudo: C
    init(_ titulo: String, @ViewBuilder _ conteudo: () -> C) {
        self.titulo = titulo; self.conteudo = conteudo()
    }
    var body: some View {
        VStack(alignment: .leading, spacing: 10) {
            Text(titulo.uppercased()).font(.system(size: 11, weight: .semibold)).tracking(1.3)
                .foregroundStyle(Color.textFaint)
            conteudo
        }
        .padding(12).frame(maxWidth: .infinity, alignment: .leading)
        .background(RoundedRectangle(cornerRadius: Radius.md, style: .continuous).fill(Color.surfaceRaised.opacity(0.6)))
        .overlay(RoundedRectangle(cornerRadius: Radius.md, style: .continuous).stroke(Color.border, lineWidth: 1))
    }
}

private struct ParCampos<C: View>: View {
    let conteudo: C
    init(@ViewBuilder _ conteudo: () -> C) { self.conteudo = conteudo() }
    var body: some View {
        HStack(alignment: .top, spacing: 10) { conteudo }
    }
}

private struct DicaAngulo: View {
    var body: some View {
        Text("Digite como na folha da alinhadora: -1°42' ou -1 42 (graus e minutos). Embaixo do campo aparece como o app entendeu.")
            .font(.system(size: 11)).foregroundStyle(Color.textFaint)
            .fixedSize(horizontal: false, vertical: true)
    }
}

private struct ContaDerivada: View {
    let itens: [(String, String)]
    var body: some View {
        HStack(spacing: 14) {
            ForEach(itens, id: \.0) { rotulo, valor in
                HStack(spacing: 4) {
                    Text(rotulo).font(.system(size: 11)).foregroundStyle(Color.textFaint)
                    Text(valor).font(.system(size: 12, weight: .semibold)).monospacedDigit().foregroundStyle(Color.textMuted)
                }
            }
            Spacer(minLength: 0)
        }
    }
}

private struct EstiloCampo: ViewModifier {
    var invalido = false
    func body(content: Content) -> some View {
        content
            .padding(.horizontal, 10).padding(.vertical, 8)
            .background(RoundedRectangle(cornerRadius: 8, style: .continuous).fill(Color.surface))
            .overlay(RoundedRectangle(cornerRadius: 8, style: .continuous)
                .stroke(invalido ? Color.atencao : Color.border, lineWidth: 1))
    }
}

private struct CampoAngulo: View {
    let rotulo: String
    @Binding var valor: Double?
    var convergencia = false

    @State private var texto = ""
    @State private var iniciou = false

    private var invalido: Bool {
        !texto.trimmingCharacters(in: .whitespaces).isEmpty && Angulo.parse(texto) == nil
    }
    private var eco: String {
        if texto.trimmingCharacters(in: .whitespaces).isEmpty { return "não medido" }
        if invalido { return "não entendi — ex.: -1°42'" }
        var s = "= " + Angulo.formatar(valor, sinalPositivo: convergencia)
        if convergencia, let v = valor {
            if v > 0 { s += " fechada" } else if v < 0 { s += " aberta" }
        }
        return s
    }

    var body: some View {
        VStack(alignment: .leading, spacing: 3) {
            Text(rotulo).font(.system(size: 11.5)).foregroundStyle(Color.textMuted)
            TextField("—", text: $texto)
                .keyboardType(.numbersAndPunctuation)
                .autocorrectionDisabled()
                .textInputAutocapitalization(.never)
                .font(.system(size: 16, weight: .semibold)).monospacedDigit()
                .foregroundStyle(Color.text)
                .modifier(EstiloCampo(invalido: invalido))
                .onChange(of: texto) { _, novo in valor = Angulo.parse(novo) }
            Text(eco).font(.system(size: 10.5)).monospacedDigit()
                .foregroundStyle(invalido ? Color.atencao : Color.textFaint)
        }
        .frame(maxWidth: .infinity, alignment: .leading)
        .onAppear {
            guard !iniciou else { return }
            iniciou = true
            texto = Angulo.textoEdicao(valor)
        }
    }
}

private struct CampoNumero: View {
    let rotulo: String
    let unidade: String
    @Binding var valor: Double?

    @State private var texto = ""
    @State private var iniciou = false

    var body: some View {
        VStack(alignment: .leading, spacing: 3) {
            Text(rotulo).font(.system(size: 11.5)).foregroundStyle(Color.textMuted)
                .lineLimit(2).fixedSize(horizontal: false, vertical: true)
            HStack(spacing: 4) {
                TextField("—", text: $texto)
                    .keyboardType(.decimalPad)
                    .font(.system(size: 16, weight: .semibold)).monospacedDigit()
                    .foregroundStyle(Color.text)
                    .onChange(of: texto) { _, novo in
                        let t = novo.replacingOccurrences(of: ",", with: ".").trimmingCharacters(in: .whitespaces)
                        valor = t.isEmpty ? nil : Double(t)
                    }
                if !unidade.isEmpty {
                    Text(unidade).font(.system(size: 11)).foregroundStyle(Color.textFaint)
                }
            }
            .modifier(EstiloCampo(invalido: !texto.isEmpty && valor == nil))
        }
        .frame(maxWidth: .infinity, alignment: .leading)
        .onAppear {
            guard !iniciou else { return }
            iniciou = true
            if let v = valor {
                texto = v == v.rounded() ? String(Int(v)) : String(v).replacingOccurrences(of: ".", with: ",")
            }
        }
    }
}

private struct CampoInteiro: View {
    let rotulo: String
    let unidade: String
    @Binding var valor: Int?

    @State private var texto = ""
    @State private var iniciou = false

    var body: some View {
        VStack(alignment: .leading, spacing: 3) {
            Text(rotulo).font(.system(size: 11.5)).foregroundStyle(Color.textMuted)
                .lineLimit(2).fixedSize(horizontal: false, vertical: true)
            HStack(spacing: 4) {
                TextField("—", text: $texto)
                    .keyboardType(.numberPad)
                    .font(.system(size: 16, weight: .semibold)).monospacedDigit()
                    .foregroundStyle(Color.text)
                    .onChange(of: texto) { _, novo in
                        let t = novo.trimmingCharacters(in: .whitespaces)
                        valor = t.isEmpty ? nil : Int(t)
                    }
                if !unidade.isEmpty {
                    Text(unidade).font(.system(size: 11)).foregroundStyle(Color.textFaint)
                }
            }
            .modifier(EstiloCampo(invalido: !texto.isEmpty && valor == nil))
        }
        .frame(maxWidth: .infinity, alignment: .leading)
        .onAppear {
            guard !iniciou else { return }
            iniciou = true
            if let v = valor { texto = String(v) }
        }
    }
}

private struct CampoTextoLivre: View {
    let rotulo: String?
    let placeholder: String
    @Binding var texto: String
    var multilinha = false

    var body: some View {
        VStack(alignment: .leading, spacing: 3) {
            if let rotulo {
                Text(rotulo).font(.system(size: 11.5)).foregroundStyle(Color.textMuted)
            }
            Group {
                if multilinha {
                    TextField(placeholder, text: $texto, axis: .vertical).lineLimit(1...5)
                } else {
                    TextField(placeholder, text: $texto)
                }
            }
            .font(.system(size: 14)).foregroundStyle(Color.text)
            .modifier(EstiloCampo())
        }
        .frame(maxWidth: .infinity, alignment: .leading)
    }
}

private struct CampoTempo: View {
    let rotulo: String
    @Binding var texto: String
    private var ms: Int64? { TempoVolta.parse(texto) }
    private var invalido: Bool { !texto.trimmingCharacters(in: .whitespaces).isEmpty && ms == nil }

    var body: some View {
        VStack(alignment: .leading, spacing: 3) {
            Text(rotulo).font(.system(size: 11.5)).foregroundStyle(Color.textMuted)
            TextField("1:42.350", text: $texto)
                .keyboardType(.numbersAndPunctuation)
                .autocorrectionDisabled()
                .font(.system(size: 16, weight: .semibold)).monospacedDigit()
                .foregroundStyle(Color.text)
                .modifier(EstiloCampo(invalido: invalido))
            Text(texto.isEmpty ? "min:seg.milésimos" : (invalido ? "não entendi" : "= \(TempoVolta.formatar(ms))"))
                .font(.system(size: 10.5)).monospacedDigit()
                .foregroundStyle(invalido ? Color.atencao : Color.textFaint)
        }
        .frame(maxWidth: .infinity, alignment: .leading)
    }
}

private struct SeletorNota: View {
    @Binding var nota: Int?
    private static let rotulos = ["Muito ruim", "Ruim", "Ok", "Bom", "Muito bom"]

    var body: some View {
        VStack(alignment: .leading, spacing: 4) {
            HStack(spacing: 6) {
                ForEach(1...5, id: \.self) { n in
                    Button {
                        nota = (nota == n) ? nil : n
                    } label: {
                        Text("\(n)")
                            .font(.system(size: 15, weight: .bold)).monospacedDigit()
                            .frame(maxWidth: .infinity).frame(height: 36)
                            .foregroundStyle(nota == n ? Color.onAccent : Color.text)
                            .background(RoundedRectangle(cornerRadius: 8, style: .continuous)
                                .fill(nota == n ? corNota(n) : Color.surface))
                            .overlay(RoundedRectangle(cornerRadius: 8, style: .continuous)
                                .stroke(Color.border, lineWidth: 1))
                    }
                    .buttonStyle(.plain)
                }
            }
            Text(nota.map { Self.rotulos[$0 - 1] } ?? "1 = muito ruim · 5 = muito bom (toque de novo para limpar)")
                .font(.system(size: 10.5)).foregroundStyle(Color.textFaint)
        }
    }
}

private struct EntradaTempRoda: View {
    let rotulo: String
    @Binding var roda: TemperaturaRoda

    var body: some View {
        VStack(alignment: .leading, spacing: 4) {
            HStack {
                Text(rotulo).font(.system(size: 12, weight: .semibold)).foregroundStyle(Color.text)
                Spacer()
                if let d = roda.dentroMenosFora {
                    Text("dentro − fora: \(d >= 0 ? "+" : "")\(String(format: "%.0f", d)) °C")
                        .font(.system(size: 11)).monospacedDigit().foregroundStyle(Color.textMuted)
                }
            }
            HStack(spacing: 8) {
                CampoNumero(rotulo: "Dentro", unidade: "°C", valor: $roda.interna)
                CampoNumero(rotulo: "Meio", unidade: "°C", valor: $roda.meio)
                CampoNumero(rotulo: "Fora", unidade: "°C", valor: $roda.externa)
                CampoNumero(rotulo: "Quente", unidade: "psi", valor: $roda.psiQuente)
            }
        }
    }
}

// MARK: - Botões e textos

private func botaoPrimario(_ titulo: String, icone: String, acao: @escaping () -> Void) -> some View {
    Button(action: acao) {
        HStack(spacing: 6) {
            Image(systemName: icone).font(.system(size: 12, weight: .semibold))
            Text(titulo).font(.system(size: 13, weight: .semibold)).lineLimit(2).multilineTextAlignment(.center)
        }
        .frame(maxWidth: .infinity).padding(.vertical, 11).padding(.horizontal, 8)
        .foregroundStyle(Color.onAccent)
        .background(RoundedRectangle(cornerRadius: 10, style: .continuous).fill(Color.accent))
    }
    .buttonStyle(.plain)
}

private func botaoSecundario(_ titulo: String, icone: String, acao: @escaping () -> Void) -> some View {
    Button(action: acao) {
        HStack(spacing: 6) {
            Image(systemName: icone).font(.system(size: 12, weight: .semibold))
            Text(titulo).font(.system(size: 13, weight: .semibold)).lineLimit(2).multilineTextAlignment(.center)
        }
        .frame(maxWidth: .infinity).padding(.vertical, 11).padding(.horizontal, 8)
        .foregroundStyle(Color.accent)
        .background(RoundedRectangle(cornerRadius: 10, style: .continuous).fill(Color.accent.opacity(0.12)))
        .overlay(RoundedRectangle(cornerRadius: 10, style: .continuous).stroke(Color.accent.opacity(0.4), lineWidth: 1))
    }
    .buttonStyle(.plain)
}

/// Cor da nota sem vermelho (padrão do app): baixa = âmbar, média = neutra, alta = verde.
private func corNota(_ n: Int) -> Color {
    switch n {
    case 1, 2: return Color.atencao
    case 3: return Color.textMuted
    default: return Color.bom
    }
}

private func rotuloOrigem(_ o: String) -> String {
    switch o {
    case "medido": return "MÁQUINA"
    case "informado": return "INFORMADO"
    case "misto": return "MÁQUINA + INFORMADO"
    default: return o.uppercased()
    }
}

private func nomePneu(_ p: Pneu) -> String {
    let partes = [p.marca, p.modelo, p.medida]
        .compactMap { $0?.trimmingCharacters(in: .whitespaces) }
        .filter { !$0.isEmpty }
    var nome = partes.isEmpty ? "Pneu sem nome" : partes.joined(separator: " ")
    if let c = p.composto { nome += c == .semiSlick ? " · semi-slick" : " · radial" }
    return nome
}

private func nomePneu(id: String?, pneus: [Pneu]) -> String? {
    guard let id, !id.isEmpty else { return nil }
    return pneus.first { $0.id == id }.map { nomePneu($0) } ?? "pneu não encontrado neste aparelho"
}

private func rotuloStint(_ s: StintDoCarro) -> String {
    "\(dataHora(s.dataMs)) · \(s.voltas) volta\(s.voltas == 1 ? "" : "s") · melhor \(TempoVolta.formatar(s.melhorVoltaMs))"
}

private func dataHora(_ ms: Int64) -> String {
    let f = DateFormatter()
    f.locale = Locale(identifier: "pt_BR")
    f.timeZone = TimeZone(identifier: "America/Sao_Paulo")
    f.dateFormat = "dd/MM/yyyy HH:mm"
    return f.string(from: Date(timeIntervalSince1970: TimeInterval(ms) / 1000))
}
