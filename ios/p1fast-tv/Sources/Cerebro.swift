// Cerebro.swift — liga o app da Apple TV ao MESMO cérebro da TV web, rodando no JavaScriptCore.
//
// O pacote Resources/cerebro-tv.js é gerado da fonte (web/command-box/cerebro/*, web/cockpit/*) por
// tools/empacotar-cerebro.mjs; tools/provar-cerebro.mjs reprova pacote fora de dia. Aqui NÃO nasce conta:
// o Swift só entrega a mensagem 'gps' do canal e lê o quadro pronto (volta, tempos, selo, carro, rastro).
// JSContext não é seguro entre threads: tudo aqui roda na thread principal (@MainActor).

import Foundation
import JavaScriptCore

/// O que a tela desenha agora — espelho do quadro() de tools/entrada-cerebro.js.
struct Quadro: Decodable {
    struct Selo: Decodable { let codigo: String; let texto: String; let sats: Double? }
    struct Carro: Decodable { let x: Double; let y: Double; let kmh: Double? }
    struct Volta: Decodable { let n: Int; let decorridoS: Double? }
    /// `n` nil = no replay comparando com volta de OUTRA sessão, a «melhor» é a dela e vem sem número (comparacao-replay.js
    /// aplicarComparacao: o número não marca como melhor uma volta desta sessão). Int obrigatório apagava o quadro inteiro (09/11).
    struct Tempo: Decodable { let n: Int?; let tempoS: Double? }
    let selo: Selo
    let fresco: Bool
    let carro: Carro?
    let kmh: Double?
    let volta: Volta?
    let ultima: Tempo?
    let melhor: Tempo?
    let deltaUltimaS: Double?
    /// a volta do Δ (a última VÁLIDA; 07/11 erro 2) — difere de `ultima.n` quando a última fechada não vale (box)
    let deltaN: Int?
    let nVoltas: Int
    let kmSessao: Double?
    /// [x, y, kmh, fase] — kmh = -1 quando o ponto não tem velocidade; fase 0 = sem G (pinta pela velocidade),
    /// 1 = freio, 2 = acelerando, 3 = embalo (FASE_NUM de tools/entrada-cerebro.js, o corPonto da TV do navegador)
    let rastro: [[Double]]
}

/// Traçado da pista no espaço do viewBox do Command Box ("130 110 580 660").
/// `giro` = o mesmo giro do grupo .track-transformed da TV web (matriz CSS + origem), vindo do pacote.
/// Obrigatório: pacote sem giro não decodifica (a tela mostra a falha em vez de desenhar a pista de lado).
struct Pista: Decodable {
    let viewBox: [Double]
    let pontos: [[Double]]
    let giro: Giro
    /// Enquadramento do mapa no MODO TV (x, y, largura, altura no espaço JÁ girado; encaixe «meet») — o mesmo retângulo
    /// que a TV do navegador põe no SVG do mapa (VIEWBOX_TV de tools/entrada-cerebro.js, conferido pela catraca).
    let viewBoxTv: [Double]?

    struct Giro: Decodable {
        let matriz: [Double]   // a, b, c, d, e, f
        let origem: [Double]   // x, y

        /// ponto na tela (espaço do viewBox) = origem + [a c; b d]·(p − origem) + [e f]
        func aplicar(_ x: Double, _ y: Double) -> (Double, Double) {
            guard matriz.count == 6, origem.count == 2 else { return (x, y) }
            let ux = x - origem[0], uy = y - origem[1]
            return (origem[0] + matriz[0] * ux + matriz[2] * uy + matriz[4],
                    origem[1] + matriz[1] * ux + matriz[3] * uy + matriz[5])
        }
    }
}

/// Freadas curva × volta (visão FRENAGEM) — espelho do freadasEnxuto() de web/command-box/cerebro/cerebro-tv-visoes.js
/// (conta = cerebro-freadas.js, a mesma da TV do navegador). Metros = da LINHA DE ENTRADA da curva (negativo = antes).
struct Freadas: Decodable {
    struct Ref: Decodable { let n: Int; let tempoS: Double? }
    struct Volta: Decodable { let n: Int; let tempoS: Double?; let valida: Bool; let deltaMelhorS: Double?; let somaCurvasS: Double? }
    struct XY: Decodable { let x: Double; let y: Double }
    struct Ponto: Decodable { let m: Double?; let x: Double?; let y: Double?; let kmh: Double? }
    struct Passagem: Decodable {
        let volta: Int; let ok: Bool; let motivo: String?; let freou: Bool
        let pisou: Ponto?; let soltou: Ponto?; let minima: Ponto?
        let distM: Double?; let perdeuKmh: Double?; let picoG: Double?; let gMedio: Double?
        let tempoS: Double?; let deltaS: Double?; let vsRefM: Double?
        /// erro 10 (07/11): o cérebro decide (régua única FREOU_NO_PONTO_M); true = pinta, false = no ponto, nil = sem medida
        let foraDoPonto: Bool?
    }
    struct Curva: Decodable {
        let nome: String; let entrada: XY?; let apice: XY?; let saida: XY?
        let faixaM: Double?
        let passagens: [Passagem]
    }
    let ok: Bool
    let motivo: String?
    let temG: Bool
    /// régua do «freou no ponto» em metros (FREOU_NO_PONTO_M do cérebro) — só para a legenda
    let noPontoM: Double?
    let ref: Ref?
    let voltas: [Volta]
    let curvas: [Curva]
}

/// FRENAGEM POR TRECHO (refeita do zero 09/11/2026 com a comissão de frenagem) — espelho do analisarFrenagemPorTrecho() de
/// web/command-box/cerebro/cerebro-frenagem-trecho.js pela casa criarFrenagemDaSessao (a MESMA da TV do navegador). Metros =
/// da LINHA DE ENTRADA do trecho. Tudo que a conta pode deixar sem medida é opcional: o Swift só pinta, nunca inventa número.
struct Frenagem: Decodable {
    struct Ref: Decodable { let n: Int; let tempoS: Double? }
    struct Volta: Decodable { let n: Int; let tempoS: Double?; let valida: Bool; let descarte: String?; let deltaMelhorS: Double? }
    struct Eixo: Decodable { let deM: Double; let ateM: Double; let kmhMin: Double?; let kmhMax: Double? }
    struct MelhorSaida: Decodable { let volta: Int; let kmh: Double?; let vale: Bool?; let tempoS: Double? }
    struct MelhorTempo: Decodable { let volta: Int; let s: Double? }
    struct Igual: Decodable { let m: Double; let kmh: Double; let s: Double }
    struct M: Decodable { let m: Double }
    struct MK: Decodable { let m: Double; let kmh: Double? }
    struct MG: Decodable { let m: Double; let g: Double }
    struct Fases: Decodable { let chegando: Double?; let pressao: Double?; let trail: Double?; let rolagem: Double?; let acelerando: Double? }
    struct Versus: Decodable { let pisouM: Double?; let foraDoPonto: Bool? }
    /// leitura dos 2 gráficos de ponto (painel p1fast-frenagem-graficos-2105, 09/11): tudo opcional — pacote antigo continua legível
    struct Comparacao: Decodable { let contra: Int; let rotulo: String?; let pisouM: Double?; let foraDoPonto: Bool?
        let kmhSaida: Double?; let tempoS: Double?; let texto: String }
    struct Veredito: Decodable { let tipo: String; let texto: String }
    struct FaixaAlvo: Decodable { let deM: Double; let ateM: Double }
    struct PiorRolagem: Decodable { let volta: Int; let s: Double?; let m: Double?; let nivel: String? }
    struct Banda: Decodable { let m: Double; let y: Double; let lo: Double; let hi: Double }
    struct Passagem: Decodable {
        /// `freou` só vem quando a conta MEDIU a passagem (09/11, stint das 13h35 de 31/10: «sem o zero do box (G não vale)» vem
        /// sem ele). Exigir o campo fazia o Swift descartar o pacote INTEIRO e a aba ficava em «Aguardando o cérebro».
        let volta: Int; let valida: Bool; let ok: Bool; let freou: Bool?; let motivo: String?
        let tempoS: Double?; let kmhSaida: Double?
        let pisou: MK?; let pico: MG?; let fimPressao: M?; let soltou: MK?; let minima: MK?; let retomada: MK?
        let duracaoS: Double?; let duracaoM: Double?; let pressaoS: Double?; let trailS: Double?
        let intensidadeG: Double?; let picoG: Double?; let sustentou: Double?; let nivelPisada: String?
        let ataqueS: Double?; let nivelAtaque: String?
        let rolagemS: Double?; let rolagemM: Double?; let rolagemCustaS: Double?; let nivelRolagem: String?
        let fases: Fases?
        let vsSaida: Versus?; let vsTempo: Versus?
        let forca: Double?; let naFaixa: Bool?; let comparacao: Comparacao?
    }
    struct Ponto: Decodable { let m: Double; let kmh: Double?; let g: Double? }
    struct Serie: Decodable { let volta: Int; let pts: [Ponto] }
    struct Tendencia: Decodable { let n: Int; let minimo: Int; let vale: Bool; let saidaPor10m: Double?; let tempoPor10m: Double?
        let faltam: Int?; let bandaSaida: [Banda]?; let bandaTempo: [Banda]? }
    struct Trecho: Decodable {
        let i: Int; let nome: String
        let eixo: Eixo
        let apiceM: Double?; let saidaM: Double?
        let melhorSaida: MelhorSaida?; let melhorTempo: MelhorTempo?
        let igual: Igual
        let passagens: [Passagem]
        let series: [Serie]
        let tendencia: Tendencia
        let veredito: Veredito?; let faixaAlvo: FaixaAlvo?; let piorRolagem: PiorRolagem?; let ultimaVolta: Int?
    }
    let ok: Bool
    let motivo: String?
    let temG: Bool
    let ref: Ref?
    let voltas: [Volta]
    let trechos: [Trecho]
}

/// Resposta da porta P1TV.frenagem / do replayTique 'frenagem=<v>': o pacote é grande (séries por volta e por trecho), por isso
/// só vem quando a versão que o Swift guarda é outra. `veioPacote` separa «não mudou» de «veio e não deu para ler».
struct RespostaFrenagem: Decodable {
    let versao: Int
    let pacote: Frenagem?
    let veioPacote: Bool
    enum Chave: String, CodingKey { case versao, pacote }
    init(from decoder: Decoder) throws {
        let c = try decoder.container(keyedBy: Chave.self)
        versao = try c.decode(Int.self, forKey: .versao)
        veioPacote = c.contains(.pacote)
        pacote = try? c.decodeIfPresent(Frenagem.self, forKey: .pacote)
    }
}

/// PONTO IDEAL de freada (09/11 ~22h30, painel p1fast-frenagem-grafico-unico-2232) — espelho do analisarPontoIdeal() de
/// web/command-box/cerebro/cerebro-frenagem-custo.js pela casa criarPontoIdealDaSessao (a MESMA da TV do navegador).
/// CUSTO = segundos da linha de entrada até a 1ª pisada da curva seguinte; tudo que a conta pode deixar sem medida é opcional.
struct PontoIdeal: Decodable {
    struct XY: Decodable { let x: Double; let y: Double }
    struct Faixa: Decodable { let deM: Double; let ateM: Double }
    struct Janela: Decodable { let iniM: Double; let fimProxM: Double?; let retaM: Double? }
    struct Melhor: Decodable { let volta: Int; let pisouM: Double?; let totalS: Double; let kmhSaida: Double?; let curvaS: Double?; let retaS: Double? }
    struct Ultima: Decodable { let volta: Int; let totalS: Double?; let deixouS: Double? }
    struct MS: Decodable { let m: Double; let s: Double }
    struct Tendencia: Decodable { let n: Int; let minimo: Int; let vale: Bool; let faltam: Int; let forma: String?
        let idealM: Double?; let faixa: Faixa?; let curva: [MS]? }
    struct Linha: Decodable { let deltaS: Double; let c: Double }
    struct Caixa: Decodable { let sDe: Double; let sAte: Double; let kDe: Double; let kAte: Double }
    /// `cinco` (10/11): enquadramento do B só das 5 melhores (modo «5 melhores»); nil em pacote antigo
    struct Compromisso: Decodable { let sDe: Double; let sAte: Double; let kDe: Double; let kAte: Double; let kmhPorS: Double; let linhas: [Linha]
        let cinco: Caixa?; let ultimas: Caixa? }
    struct Mapa: Decodable { let entrada: XY?; let apice: XY?; let ideal: XY?; let faixa: [XY?]? }
    /// IDEAL TEÓRICO (10/11 ~16h, painel p1fast-ponto-ideal-teorico-1551 = A, mínimo 5 voltas): o TOPO da parábola
    /// G lateral no miolo da curva × km/h na saída, pelas passagens válidas (conta: cerebro-frenagem-custo.js gIdealDoTrecho).
    /// Um ponto CALCULADO, não uma passagem real (o já feito mora nas 5 melhores). vale = false → «aprendendo» (n < minimo)
    /// ou «sem topo» (parábola abre para cima). ultima.ganhoKmh = ESTIMATIVA.
    struct GIdeal: Decodable {
        struct Ponto: Decodable { let volta: Int; let g: Double; let kmh: Double }
        struct GK: Decodable { let g: Double; let kmh: Double }
        struct Ultima: Decodable { let volta: Int; let g: Double; let kmh: Double; let onde: String; let ganhoKmh: Double }
        let n: Int; let minimo: Int; let vale: Bool; let faltam: Int; let motivo: String?
        let pontos: [Ponto]; let gTopo: Double?; let kmhTopo: Double?; let faixa: [Double]?; let curva: [GK]?; let ultima: Ultima?
    }
    struct Passagem: Decodable { let volta: Int; let valida: Bool; let freou: Bool; let pisouM: Double?; let kmhSaida: Double?
        let kmhFim: Double?; let curvaS: Double?; let retaS: Double?; let totalS: Double?; let deltaS: Double?; let empate: Bool; let melhor: Bool }
    struct VoltaTendencia: Decodable { let volta: Int; let totalS: Double?; let deltaS: Double? }
    struct Trecho: Decodable {
        let i: Int; let nome: String; let ateNome: String
        let janela: Janela
        let peso: Double?; let pesoRel: Double?; let prioridade: String?
        let melhor: Melhor?; let ultima: Ultima?; let faixa: Faixa?
        let tendencia: Tendencia; let compromisso: Compromisso?; let mapa: Mapa
        let passagens: [Passagem]; let tendenciaVoltas: [VoltaTendencia]
        let veredito: String
        /// 10/11 (Calor | 5 melhores): as 5 voltas de menor custo, da melhor para a 5ª (MELHORES_NA_TELA da conta) e quantas
        /// passagens válidas medidas o trecho tem; opcionais para pacote antigo
        let cinco: [Int]?; let validas: Int?
        /// 10/11 manhã (5 últimas): as 5 últimas válidas medidas, da mais antiga para a mais recente; nil em pacote antigo
        let ultimas: [Int]?
        /// 10/11 ~16h: o ideal teórico da curva (G × saída); nil em pacote antigo
        let gIdeal: GIdeal?
    }
    struct Resumo: Decodable { let deixouS: Double?; let ultimaVolta: Int?; let pesoMediano: Double? }
    let ok: Bool
    let motivo: String?
    let minimo: Int
    let igualS: Double
    let trechos: [Trecho]
    let resumo: Resumo?
    /// ROLAGEM · onde focar (10/11): rankingRolagem() da Frenagem — por curva a mediana da rolagem que custa das válidas que
    /// frearam (maior primeiro), a da última volta e o nível; meta = troca de pedal. nil em pacote antigo.
    struct Rolagem: Decodable {
        struct Ult: Decodable { let volta: Int; let s: Double?; let m: Double? }
        struct Curva: Decodable { let i: Int; let nome: String; let n: Int; let medianaS: Double?; let medianaM: Double?; let nivel: String?; let ultima: Ult? }
        let ok: Bool; let porCurva: [Curva]; let somaS: Double?; let metaS: Double; let perdaS: Double; let perdaM: Double
    }
    let rolagem: Rolagem?
}

/// Resposta da porta P1TV.ponto / do replayTique 'ponto=<v>': mesma regra de versão da Frenagem (contador único do cérebro).
struct RespostaPonto: Decodable {
    let versao: Int
    let pacote: PontoIdeal?
    /// 11/11: a Curva inteira da tela única (curvaInteiraDoPacote), junto com o pacote — só vem quando ele vem; leva dentro
    /// (`curva.play`) o PLAY de cada curva, que o cérebro manda ao lado em `play`
    let curva: CurvaInteira?
    let veioPacote: Bool
    enum Chave: String, CodingKey { case versao, pacote, curva, play }
    init(from decoder: Decoder) throws {
        let c = try decoder.container(keyedBy: Chave.self)
        versao = try c.decode(Int.self, forKey: .versao)
        veioPacote = c.contains(.pacote)
        pacote = try? c.decodeIfPresent(PontoIdeal.self, forKey: .pacote)
        curva = curvaComPlay(c, .curva, .play)
    }
}

/// Resposta da porta P1TV.curvaComVolta (12/11, painel p1fast-50-voltas-0219: stint de até 50 voltas): a Curva inteira da
/// última versão com a VOLTA ANALISADA dentro da freada de cada curva — a freada traz só as 5 últimas passagens e a FEITA
/// caía na última sem avisar. `mesma` = a volta já estava comparada (a tela segue com a curva que tem).
struct RespostaCurvaVolta: Decodable {
    let versao: Int
    let volta: Int
    let mesma: Bool
    let curva: CurvaInteira?
    enum Chave: String, CodingKey { case versao, volta, mesma, curva, play }
    init(from decoder: Decoder) throws {
        let c = try decoder.container(keyedBy: Chave.self)
        versao = try c.decode(Int.self, forKey: .versao)
        volta = try c.decode(Int.self, forKey: .volta)
        mesma = (try? c.decodeIfPresent(Bool.self, forKey: .mesma)) ?? false
        curva = curvaComPlay(c, .curva, .play)
    }
}

/// A Curva inteira com o PLAY da mesma resposta guardado dentro (11/11). Play que não dá para ler não derruba a Curva inteira:
/// a tela fica sem o botão PLAY.
private func curvaComPlay<K: CodingKey>(_ c: KeyedDecodingContainer<K>, _ kc: K, _ kp: K) -> CurvaInteira? {
    guard var cv = try? c.decodeIfPresent(CurvaInteira.self, forKey: kc) else { return nil }
    cv.play = try? c.decodeIfPresent([PlayCurva].self, forKey: kp)
    return cv
}

/// PONTO IDEAL FORA DE DIA DE PISTA (10/11): porta P1TV.pontoRecente do motor de fundo (cerebro/ponto-recente.js, a MESMA
/// peça da TV do navegador). fase: parado | procurando | pronto | nada | erro; rotulo = «31/10 · 13h35» da sessão usada;
/// `pacote` só vem quando a versão mudou.
struct RespostaPontoRecente: Decodable {
    let versao: Int
    let fase: String
    let rotulo: String?
    let motivo: String?
    let pacote: PontoIdeal?
    /// 11/11: a Curva inteira do dia (feita com a página e a Frenagem do dia), junto com o pacote — com o PLAY do dia dentro
    let curva: CurvaInteira?
    /// 11/11 ~23h (troca de quadros): a Frenagem do dia, ENXUTA (sem as séries), para os 2 gráficos de ponto do Ponto ideal
    let frenagem: Frenagem?
    enum Chave: String, CodingKey { case versao, fase, rotulo, motivo, pacote, curva, play, frenagem }
    init(from decoder: Decoder) throws {
        let c = try decoder.container(keyedBy: Chave.self)
        versao = try c.decode(Int.self, forKey: .versao)
        fase = try c.decode(String.self, forKey: .fase)
        rotulo = try c.decodeIfPresent(String.self, forKey: .rotulo)
        motivo = try c.decodeIfPresent(String.self, forKey: .motivo)
        pacote = try c.decodeIfPresent(PontoIdeal.self, forKey: .pacote)
        curva = curvaComPlay(c, .curva, .play)
        frenagem = try? c.decodeIfPresent(Frenagem.self, forKey: .frenagem)
    }
}

/// BUSCA POR DATA e TODAS do Ponto ideal (11/11 ~23h): porta P1TV.pontoEscolha do motor de fundo (cerebro/ponto-escolhido.js,
/// a MESMA peça da TV do navegador). escolha = 'dia:AAAA-MM-DD' | 'todas' | nil; fase: parado | procurando | pronto | nada |
/// erro; `texto` = o que a tela escreve ao lado das datas (pronto da peça); `datas` = os botões; pacote só quando mudou.
struct RespostaPontoEscolha: Decodable {
    struct DataGravada: Decodable, Equatable, Hashable { let dia: String; let diaRotulo: String; let n: Int }
    let versao: Int
    let escolha: String?
    let fase: String
    let rotulo: String?
    let texto: String?
    let datas: [DataGravada]?
    let pacote: PontoIdeal?
    let curva: CurvaInteira?
    let frenagem: Frenagem?
    let veioPacote: Bool
    enum Chave: String, CodingKey { case versao, escolha, fase, rotulo, texto, datas, pacote, curva, play, frenagem }
    init(from decoder: Decoder) throws {
        let c = try decoder.container(keyedBy: Chave.self)
        versao = try c.decode(Int.self, forKey: .versao)
        escolha = try c.decodeIfPresent(String.self, forKey: .escolha)
        fase = try c.decode(String.self, forKey: .fase)
        rotulo = try c.decodeIfPresent(String.self, forKey: .rotulo)
        texto = try c.decodeIfPresent(String.self, forKey: .texto)
        datas = try? c.decodeIfPresent([DataGravada].self, forKey: .datas)
        veioPacote = c.contains(.pacote)
        pacote = try? c.decodeIfPresent(PontoIdeal.self, forKey: .pacote)
        curva = curvaComPlay(c, .curva, .play)
        frenagem = try? c.decodeIfPresent(Frenagem.self, forKey: .frenagem)
    }
}

/// FRENAGEM, botão «todas as voltas» (09/11): mapa de calor das outras sessões do arquivo — porta P1TV.frenagemOutras do motor
/// de fundo (frenagem-outras-sessoes.js, a MESMA peça da TV do navegador). `texto` e `porTrecho` só vêm quando a versão mudou.
struct OutrasFrenagem: Decodable {
    struct Ponto: Decodable { let sessao: String; let rotulo: String?; let volta: Int; let m: Double
        let kmhSaida: Double?; let tempoS: Double? }
    let versao: Int
    let texto: String?
    let porTrecho: [String: [Ponto]]?
}

/// Uma visão da TV (botão da coluna da direita) — VISOES de cerebro-tv-visoes.js, a MESMA lista da TV do navegador.
struct Visao: Decodable, Hashable {
    let id: String
    let nome: String
    let tecla: String
    /// 26/11: a visão mostra à esquerda a coluna do piloto (VisionComPiloto) — marca do registro VISOES, nunca lista à mão aqui
    let comPiloto: Bool?
}

/// Visão MOTOR — espelho do pacoteMotor() de cerebro-tv-visoes.js. Sem amostra do canal = canais com valor nil e o
/// texto do que falta (nunca número de exemplo).
struct Motor: Decodable {
    /// 22/11 aba VISION: cada canal traz a escala do DESENHO (min/max/passo, as ESCALAS da Telemetria) e a posição do ponteiro
    /// (frac 0..1, nil sem leitura) — a tela só desenha, nenhuma conta aqui.
    struct Canal: Decodable {
        let chave: String; let nome: String; let unidade: String; let casas: Int; let valor: Double?; let n: Int
        let min: Double; let max: Double; let passo: Double; let frac: Double?
        /// 22/11 ~19h3x (faixas, limite, ponteirinho, risco): tudo pronto de motor-faixas.js via pacoteMotor — frações 0..1 da escala
        let faixa: Faixa?; let papel: String?; let estado: String?; let extremo: Extremo?; let alerta: Alerta?
    }
    struct Faixa: Decodable {
        struct Limite: Decodable { let valor: Double; let lado: String; let frac: Double?; let texto: String }
        let otima: [Double]; let atencao: [[Double]]; let risco: [[Double]]; let limite: Limite; let quando: String?
    }
    /// o «ponteirinho» que fica marcado: o pior valor da sessão no lado do limite; bateu = passou do limite (toques vezes)
    struct Extremo: Decodable { let valor: Double; let frac: Double?; let rotulo: String; let texto: String; let bateu: Bool; let toques: Int }
    /// tipo «proprio» (o canal passou do limite) ou «conjunto» (faz parte de um conjunto em risco)
    struct Alerta: Decodable { let tipo: String; let texto: String }
    struct Sinal: Decodable { let chave: String; let texto: String }
    struct Risco: Decodable { let id: String; let nome: String; let sinais: [Sinal]; let membros: [String]; let desde: Double? }
    struct Marcha: Decodable, Equatable { let valor: Double?; let n: Int }
    struct TrocaVolta: Decodable { let n: Int; let tempoS: Double?; let descarte: String?; let trocas: Int?; let buracoMedioS: Double? }
    struct Trocas: Decodable { let provavel: Bool; let total: Int; let porVolta: [TrocaVolta]; let voltaAtual: Int }
    let nome: String
    let injecao: String
    let temFonte: Bool
    /// última amostra há menos de 3 s (SEM_AMOSTRA_MS da Telemetria): ponteiros acesos; parou = apagados
    let vivo: Bool
    let amostras: Int
    let fonte: String?
    let ultimaHaS: Double?
    let semFonteTexto: String?
    let canais: [Canal]
    let marcha: Marcha
    let semLugarNoCanal: [String]
    let trocas: Trocas
    let riscos: [Risco]
    let emRisco: Bool
    let faixasNota: String
}

/// Visão CÂMBIO (26/11/2026, Flávio: «vamos criar uma aba câmbio, para a gente poder analisar o comportamento do câmbio ao longo
/// das voltas») — espelho do pacoteCambio() de cerebro-tv-visoes.js; a conta da redução (pico depois de reduzir, % do limite, cor do
/// envelope dele, regra de 26/11 ~22h55: verde de 85% do limite até o limite, amarelo abaixo de 85%, vermelho acima do limite) mora em
/// cambio-reducoes.js. A tela só desenha; sem amostra do canal = o aviso, nenhum número. Textos e frações vêm prontos (a TV do
/// navegador escreve os MESMOS); o texto de cada faixa se acha pela COR (porCor), nunca pela posição na barra.
struct Cambio: Decodable, Equatable {
    struct Marcha: Decodable, Equatable { let valor: Double?; let neutro: Bool; let n: Int }
    struct Faixa: Decodable, Equatable { let cor: String; let de: Double; let ate: Double; let texto: String }
    struct PorCor: Decodable, Equatable { let verde: String; let amarelo: String; let vermelho: String }
    struct Envelope: Decodable, Equatable {
        let limite: Double; let limiteTexto: String; let verdeDesde: Double; let verdeDesdeTexto: String
        let escala: [Double]; let escalaTexto: [String]; let fracLimite: Double?; let fracVerde: Double?; let faixas: [Faixa]
        let porCor: PorCor; let regraTexto: String; let nota: String
    }
    struct Contagem: Decodable, Equatable { let total: Int; let verde: Int; let amarelo: Int; let vermelho: Int }
    struct Reducao: Decodable, Equatable {
        let seq: Int; let volta: Int?; let voltaTexto: String; let trecho: String?; let de: Int; let para: Int; let marchaTexto: String
        let kmh: Double?; let kmhTexto: String; let pico: Double?; let picoTexto: String; let pct: Double?; let pctTexto: String
        let cor: String?; let frac: Double?; let haS: Double?; let ondeTexto: String; let resumo: String
    }
    struct Ponto: Decodable, Equatable { let frac: Double?; let cor: String; let ultima: Bool }
    struct Pior: Decodable, Equatable { let picoTexto: String; let pctTexto: String; let cor: String }
    struct VoltaVV: Decodable, Equatable {
        let n: Int; let emCurso: Bool; let tempoS: Double?; let descarte: String?
        let total: Int; let verde: Int; let amarelo: Int; let vermelho: Int
        let pior: Pior?; let subidas: Int; let rpmSubida: Double?
    }
    /// marcha na mínima da curva naquela volta (nil = sem leitura) na cor da redução feita para a curva (nil = sem redução)
    struct Celula: Decodable, Equatable { let marcha: Int?; let kmh: Double?; let cor: String?; let reducoes: Int; let pctTexto: String? }
    struct CurvaVV: Decodable, Equatable { let i: Int; let nome: String; let marchas: [Celula?] }
    struct VoltaAVolta: Decodable, Equatable { let voltas: [VoltaVV]; let curvas: [CurvaVV] }
    struct Medindo: Decodable, Equatable { let marchaTexto: String }
    let nome: String
    let injecao: String
    let temFonte: Bool
    let temMarcha: Bool
    /// última amostra há menos de 3 s (a régua da Telemetria): números acesos; parou = apagados
    let vivo: Bool
    let amostras: Int
    let fonte: String?
    let ultimaHaS: Double?
    let cadenciaHz: Double?
    let semFonteTexto: String?
    let semMarchaTexto: String?
    let cadenciaTexto: String?
    let marcha: Marcha
    /// o MESMO conta-giros da Vision (o canal 'rpm' do pacoteMotor) com as faixas e o estado do envelope da redução
    let rpm: Motor.Canal?
    let envelope: Envelope
    let contagem: Contagem
    let medindo: Medindo?
    let ultima: Reducao?
    let pior: Reducao?
    let reducoes: [Reducao]
    let pontos: [Ponto]
    let voltaAVolta: VoltaAVolta
}

/// Visão SUSPENSÃO — espelho do pacoteSuspensao() de cerebro-tv-visoes.js (pancadas do G vertical, lugares que se
/// repetem, traseira provável pelo giro). Lugar x/y no espaço do viewBox da pista (giro igual ao da TV ao vivo).
struct Suspensao: Decodable {
    struct PancadaVolta: Decodable { let n: Int; let tempoS: Double?; let descarte: String?; let pancadas: Int; let maxG: Double? }
    struct Lugar: Decodable { let frac: Double; let m: Double?; let trecho: String?; let voltas: [Int]; let n: Int?; let maxG: Double?; let x: Double?; let y: Double? }
    struct Pancadas: Decodable {
        let temGVert: Bool; let limiteG: Double; let total: Int; let voltaAtual: Int
        let leituras: Int; let pctAcima: Double?
        let porVolta: [PancadaVolta]; let lugaresTotal: Int; let lugares: [Lugar]
    }
    struct TraseiraVolta: Decodable { let n: Int; let traseira: Int; let maxDps: Double? }
    struct Traseira: Decodable {
        let provavel: Bool; let aConferir: Bool; let temGiro: Bool; let sinalAprendido: Bool
        let total: Int; let voltaAtual: Int; let porVolta: [TraseiraVolta]
    }
    let temSensorCurso: Bool
    let semSensorTexto: String
    let pancadas: Pancadas
    let traseira: Traseira
}

/// Visão EQUIPAMENTOS (21/11/2026, Flávio: «aba [...] mostrando o status dos equipamentos que temos instalados [...] faça um 3D
/// ultra avançado com o desenho do celta») — espelho do pacoteEquipamentos() de web/command-box/cerebro/cerebro-tv-equipamentos.js,
/// o MESMO pacote que a TV do navegador desenha. estado: ok | parado | aguardando | fora. onde3d em metros (x frente, y cima,
/// z direita do carro), posições aproximadas. tPonto = hora do último ponto do GPS (só GPS/força G transmitindo).
struct Equipamentos: Decodable, Equatable {
    struct Valor: Decodable, Equatable { let chave: String; let rot: String; let unidade: String; let casas: Int; let valor: Double? }
    struct Item: Decodable, Equatable, Identifiable {
        let id: String
        let nome: String
        let curto: String
        let grupo: String
        let onde: String
        let caminho: String?
        let estado: String
        let estadoTexto: String
        let cor: String
        let haS: Double?
        let valores: [Valor]
        let detalhe: String?
        let onde3d: [[Double]]
        let tPonto: Double?
        /// 22/11: o desenho e a frase do que o dado quer dizer (mostradorDe, cerebro-tv-equipamentos.js) — o cartão só desenha
        let mostrador: Mostrador?
    }
    /// MOSTRADOR do cartão (22/11, Flávio: «cliquei em tanque, mostra como está o tanque; cliquei no acelerômetro, mostra a
    /// força G»). Cada campo se lê sozinho (`try?`): um campo com formato inesperado vira nil e não apaga a visão.
    struct Mostrador: Decodable, Equatable {
        struct G: Decodable, Equatable { let l: Double; let a: Double; let v: Double?; let total: Double; let zeroOk: Bool; let raio: Double; let picos: String? }
        struct Ponteiro: Decodable, Equatable {
            let rot: String; let valor: Double?; let unidade: String; let casas: Int; let min: Double; let max: Double; let frac: Double?; let passo: Double
        }
        struct Barra: Decodable, Equatable {
            let chave: String; let rot: String; let valor: Double?; let unidade: String; let casas: Int; let min: Double; let max: Double; let frac: Double?
        }
        struct Lambda: Decodable, Equatable { let valor: Double?; let min: Double; let max: Double; let ideal: Double; let frac: Double?; let fracIdeal: Double?; let lado: String? }
        struct Fonte: Decodable, Equatable { let nome: String; let estado: String; let texto: String }
        let tipo: String
        let vivo: Bool
        let frase: String?
        /// o mostrador já explica o estado: o cartão não repete o detalhe
        let explica: Bool
        let g: G?
        let ponteiro: Ponteiro?
        let barras: [Barra]?
        let lambda: Lambda?
        let fontes: [Fonte]?
        let desenho: String?
        private enum K: String, CodingKey { case tipo, vivo, frase, explica, g, ponteiro, barras, lambda, fontes, desenho }
        init(from d: Decoder) throws {
            let c = try d.container(keyedBy: K.self)
            tipo = try c.decode(String.self, forKey: .tipo)
            vivo = (try? c.decodeIfPresent(Bool.self, forKey: .vivo)) ?? false
            frase = try? c.decodeIfPresent(String.self, forKey: .frase)
            explica = (try? c.decodeIfPresent(Bool.self, forKey: .explica)) ?? false
            g = try? c.decodeIfPresent(G.self, forKey: .g)
            ponteiro = try? c.decodeIfPresent(Ponteiro.self, forKey: .ponteiro)
            barras = try? c.decodeIfPresent([Barra].self, forKey: .barras)
            lambda = try? c.decodeIfPresent(Lambda.self, forKey: .lambda)
            fontes = try? c.decodeIfPresent([Fonte].self, forKey: .fontes)
            desenho = try? c.decodeIfPresent(String.self, forKey: .desenho)
        }
    }
    /// A frase do que importa agora e a ordem de atenção (quem parou primeiro) — feitas pelo cérebro (21/11).
    struct Resumo: Decodable, Equatable { let nivel: String; let texto: String }
    let replay: Bool
    let total: Int
    let contagem: [String: Int]
    let itens: [Item]
    let ordem: [String]?
    let resumo: Resumo?
}

/// VISÃO GERAL (Flávio 07/11: «no apple tv tem de ser igual a esta tela» — a TV do navegador): espelho do
/// blocos.pacote(s, {plano}) de web/command-box/cerebro/cerebro-tv-blocos-gps.js, o MESMO pacote que a TV do navegador
/// pinta. Cada bloco se lê sozinho (`try?`): um bloco com formato inesperado vira «aguardando» e não apaga os outros.
struct Blocos: Decodable {
    struct Stint: Decodable {
        struct Volta: Decodable { let n: Int; let tempoS: Double?; let deltaS: Double?; let melhor: Bool?; let descarte: String? }
        let voltas: [Volta]
    }
    /// Coluna VOLTAS pronta do cérebro (colunaDasVoltas): com stint programado hoje já vem numerada até o total; linha com
    /// feita == false é volta ainda por fazer. Sem plano de hoje, só as voltas feitas.
    struct ColunaVoltas: Decodable {
        struct Linha: Decodable { let n: Int; let feita: Bool; let tempoS: Double?; let deltaS: Double?; let melhor: Bool?; let descarte: String? }
        let programado: Bool
        let total: Int?
        let linhas: [Linha]
    }
    struct Curvas: Decodable {
        struct Perda: Decodable { let volta: Int?; let frase: String? }
        struct Volta: Decodable { let n: Int?; let decorridoS: Double?; let deltaAgoraS: Double? }
        /// painel da Força G (07/11 ~18h5x): Δ da última curva fechada × melhor passagem de todos os tempos dela na
        /// regulagem — espelho de deltaDoTrecho (web/command-box/cerebro/delta-trecho-historico.js), conta nenhuma aqui
        struct DeltaTrecho: Decodable {
            struct Curva: Decodable { let i: Int; let nome: String }
            let ok: Bool
            let motivo: String?
            let curva: Curva?
            let volta: Int?
            let tempoS: Double?
            let melhorS: Double?
            let deltaS: Double?
            let melhorDe: String?
            let base: String?
        }
        struct Tempo: Decodable { let n: Int?; let tempoS: Double? }
        /// Uma coluna do quadro (Entrada, Freada, Mínima, Saída, Tempo) — chaves = QC do mockup.
        struct Valores: Decodable {
            let entrada: Double?; let freadaM: Double?; let vmin: Double?; let saida: Double?; let tempoS: Double?
            subscript(_ k: String) -> Double? {
                switch k { case "entrada": return entrada; case "freadaM": return freadaM; case "vmin": return vmin
                case "saida": return saida; default: return tempoS }
            }
        }
        struct Pedaco: Decodable { let de: Double; let tom: String }
        struct Curva: Decodable {
            let i: Int; let nome: String; let estado: String
            let ultimaVolta: Int?; let ehRef: Bool?; let aoVivo: Bool?; let maisPerdeu: Bool?
            let melhor: Valores?; let ultima: Valores?; let delta: Valores?
            let progresso: Double?; let trilha: [Pedaco]?
        }
        let perda: Perda?; let volta: Volta?; let kmh: Double?; let ultimaS: Double?; let melhor: Tempo?
        let refVolta: Int?; let voltasFechadas: Int?; let idealTrechosS: Double?; let somaDeltaS: Double?
        let curvas: [Curva]
        /// Topo do quadro (Flávio 07/11): máx/mín de todas as voltas na regulagem atual e da melhor volta
        /// (velocidades-extremas.js). base: 'regulagem' | 'carro' | 'sessao'.
        let velocidades: Velocidades?
        /// Δ da última curva fechada × melhor de todos os tempos (07/11 ~18h5x); nil em cérebro antigo
        let deltaTrecho: DeltaTrecho?
    }
    struct Velocidades: Decodable {
        struct Faixa: Decodable { let max: Double?; let min: Double?; let n: Int? }
        struct Regulagem: Decodable { let nome: String?; let desde: String? }
        let todas: Faixa?; let base: String?; let regulagem: Regulagem?; let melhor: Faixa?
    }
    /// Plano do stint aprovado no celular × o que o carro fez (lerUltimoPlanoStint, web/cockpit/treino-stint.js).
    struct Plano: Decodable {
        struct Parada: Decodable { let volta: Int; let motivo: String? }
        struct Proxima: Decodable { let volta: Int; let emVoltas: Int }
        let tem: Bool; let deHoje: Bool?; let dia: String?; let voltas: Int?
        let paradas: [Parada]?; let feitas: Int?; let faltam: Int?; let proximaParada: Proxima?
    }
    /// Volta inteira · velocidade (faixa de baixo): kmh/delta em `casas` pedaços da volta; nil = buraco.
    struct Faixa: Decodable {
        struct Freada: Decodable { let de: Double; let ate: Double }
        struct Linha: Decodable {
            let n: Int; let tempoS: Double?; let kmh: [Double?]; let freadas: [Freada]?
            let ate: Int?; let valida: Bool?; let descarte: String?
        }
        struct Curva: Decodable { let nome: String; let de: Double; let ate: Double }
        let casas: Int; let melhor: Linha?; let atual: Linha?; let anteriores: [Linha]?
        let cursor: Double?; let delta: [Double?]?; let deltaAgoraS: Double?; let curvas: [Curva]
        /// erro 7 (07/11): metros de cada casa (pela volta medida); a freada da faixa é aproximada a esse tanto.
        let casaM: Double?
        /// LINHA FINA (09/11, Flávio: «a frenagem [...] desce sempre reta [...] coloca ela mostrando a realidade»): `casas`
        /// (~5 m) de km/h e G longitudinal médio (− freia) da melhor e da atual; gCheio/freioG = a régua do traço pela força.
        struct Fina: Decodable {
            struct L: Decodable { let kmh: [Double?]; let g: [Double?]?; let ate: Int?; let gFonte: String?
                /// fase casa a casa (09/11 ~20h3x): F freada · A aceleração · R rolagem · '.' sem leitura (faseDe do cérebro)
                let fase: String? }
            let casas: Int; let gCheio: Double; let freioG: Double; let melhor: L?; let atual: L?
        }
        let fina: Fina?
    }
    /// Posição na pista (faixa perpendicular): frac −1 borda esquerda … +1 borda direita.
    struct Posicao: Decodable {
        struct Carro: Decodable { let frac: Double; let m: Double?; let alem: Bool?; let lado: String? }
        struct Trecho: Decodable { let i: Int?; let nome: String?; let tempoS: Double? }
        struct Ghost: Decodable { let volta: Int?; let como: String?; let trecho: Trecho?; let frac: Double; let alem: Bool? }
        struct Verde: Decodable { let trecho: Double?; let nome: String?; let ganhouS: Double? }
        /// TRECHO DOURADO (09/11, Flávio: «quando ele concluir a passagem [mais rápida do trecho], você pisca em dourado,
        /// brilhante, aquele trecho por 7 segundos»): a mesma regra do verde (web/command-box/cerebro/trecho-dourado.js) por
        /// durS segundos do dado, com o pedaço da linha central da pista daquele trecho pronto (linha, espaço do mapa).
        struct Ouro: Decodable {
            let trecho: Double?; let nome: String?; let ganhouS: Double?; let desdeS: Double?; let durS: Double?
            let linha: [[Double]]?
        }
        let fase: String?; let gl: Double?; let carro: Carro?; let ghost: Ghost?; let semFantasma: String?; let verde: Verde?; let motivo: String?
        /// nil em cérebro antigo
        let ouro: Ouro?
    }
    /// Nuvem de força G do TRECHO EM CURSO (sobre o vídeo; Flávio 07/11 ~09h20): células [long, lat, n, intensidade 0–1] só das
    /// passagens que valem deste trecho + a volta em curso; trocou de trecho, recomeça. Sem rastro. Fantasma = o G da melhor
    /// passagem válida do trecho no ponto da pista do carro (ghost), ou o motivo verdadeiro de não haver (semFantasma).
    /// Rótulo pronto «Curva 01 · N passagens» (o mesmo texto da TV do navegador).
    struct NuvemG: Decodable {
        struct P: Decodable { let l: Double; let a: Double; let zeroOk: Bool? }
        struct Ghost: Decodable { let volta: Int?; let l: Double; let a: Double }
        struct Trecho: Decodable { let i: Int?; let nome: String? }
        let passo: Double; let total: Double?; let maxN: Double?; let passagens: Int?
        let celulas: [[Double?]]; let vivo: P?
        let ghost: Ghost?; let semFantasma: String?; let rotulo: String?; let trecho: Trecho?
    }
    /// Tempo da volta pela força G (glass do cabeçalho).
    struct TempoG: Decodable {
        struct Linha: Decodable {
            let n: Int?; let ok: Bool; let motivo: String?
            let acelS: Double?; let alivioS: Double?; let freioS: Double?
            let acelPct: Double?; let alivioPct: Double?; let freioPct: Double?
        }
        let atual: Linha?; let ultima: Linha?; let melhor: Linha?
    }

    let stint: Stint?
    let quadro: Curvas?
    let plano: Plano?
    let colunaVoltas: ColunaVoltas?
    /// 11/11 (Flávio): o cartão da volta diz «box», «aquecimento», «resfriamento» ou «volta» — decisão do cérebro (cartaoDaVolta)
    struct CartaoVolta: Decodable { let modo: String; let n: Int? }
    let cartaoVolta: CartaoVolta?
    let faixa: Faixa?
    let posicao: Posicao?
    let nuvemG: NuvemG?
    let tempoG: TempoG?

    enum Chave: String, CodingKey { case stint, quadro, plano, colunaVoltas, cartaoVolta, faixa, posicao, nuvemG, tempoG }
    init(from decoder: Decoder) throws {
        let c = try decoder.container(keyedBy: Chave.self)
        stint = try? c.decodeIfPresent(Stint.self, forKey: .stint)
        quadro = try? c.decodeIfPresent(Curvas.self, forKey: .quadro)
        plano = try? c.decodeIfPresent(Plano.self, forKey: .plano)
        colunaVoltas = try? c.decodeIfPresent(ColunaVoltas.self, forKey: .colunaVoltas)
        cartaoVolta = try? c.decodeIfPresent(CartaoVolta.self, forKey: .cartaoVolta)
        faixa = try? c.decodeIfPresent(Faixa.self, forKey: .faixa)
        posicao = try? c.decodeIfPresent(Posicao.self, forKey: .posicao)
        nuvemG = try? c.decodeIfPresent(NuvemG.self, forKey: .nuvemG)
        tempoG = try? c.decodeIfPresent(TempoG.self, forKey: .tempoG)
    }
}

/// O que o mapa da visão geral desenha por cima da pista e do rastro (P1TV.mapa): curvas do cadastro (entrada, saída,
/// ápice; a do trecho atual acesa), trocas de marcha prováveis e traseira (volta atual × anterior). x/y no espaço da pista.
struct MapaExtra: Decodable {
    struct XY: Decodable { let x: Double; let y: Double }
    struct Curva: Decodable {
        let i: Int; let nome: String; let entrada: XY?; let saida: XY?; let apice: XY?
        /// todos os ápices da curva (07/11: ele marca à mão e pode pôr mais de um); nil em cérebro antigo → só `apice`
        let apices: [XY]?
    }
    struct Marcas: Decodable { let volta: [XY]; let ultima: [XY] }
    /// Freada desenhada (07/11): cada item [x1, y1, x2, y2, largura, cor 0xRRGGBB, opacidade] — desenhoDasFreadas.
    struct Freadas: Decodable { let linhas: [[Double]]; let tracos: [[Double]] }
    let trechoAtual: Int?
    let curvas: [Curva]
    let trocas: Marcas?
    let traseira: Marcas?
    let freadas: Freadas?
    /// barra da freada à esquerda do mapa (07/11) — barraDaFreada de web/command-box/cerebro/barra-freada.js; nil em
    /// cérebro antigo
    let barraFreada: BarraFreada?
}

/// Barra vertical da freada (pedido do Flávio, 07/11/2026): a curva em foco, a passagem de agora e a melhor passagem
/// válida daquela curva. Espelho de barraDaFreada (web/command-box/cerebro/barra-freada.js) — conta nenhuma aqui.
/// Eixo = metros ANTES do ápice (0 = ápice, embaixo; escalaM no alto).
struct BarraFreada: Decodable {
    struct Curva: Decodable { let i: Int; let nome: String }
    /// um pedaço da freada: a = metros antes do ápice, g = G longitudinal (negativo = freando)
    struct Ponto: Decodable { let a: Double; let g: Double }
    struct Passagem: Decodable {
        let volta: Int?
        let aoVivo: Bool?
        let ok: Bool
        let motivo: String?
        let freou: Bool?
        let freando: Bool?
        let apiceM: Double?
        let pisouAntesM: Double?
        let soltouAntesM: Double?
        let distanciaM: Double?
        let kmhPisou: Double?
        let kmhMin: Double?
        let picoG: Double?
        let trilha: [Ponto]?
        let tempoS: Double?
    }
    /// agora − melhor: pisouM > 0 = pisou mais cedo; distanciaM > 0 = freada mais longa; kmh > 0 = chegou mais rápido
    struct Dif: Decodable { let pisouM: Double?; let distanciaM: Double?; let kmh: Double? }
    let ok: Bool
    let motivo: String?
    let escalaM: Double
    let freioG: Double
    let curva: Curva?
    let emCurso: Bool
    let agora: Passagem?
    let melhor: Passagem?
    let semMelhor: String?
    let dif: Dif?
}

/// Endereço da nuvem + chave pública (anon), lidos do pacote (fonte: web/cockpit/supabase-config.js).
struct Nuvem: Decodable {
    let url: String
    let chave: String
}

enum ErroCerebro: Error, CustomStringConvertible {
    case semPacote, semMotor, semPorta(String?)
    var description: String {
        switch self {
        case .semPacote: return "cerebro-tv.js não está dentro do app"
        case .semMotor: return "não abriu o JavaScriptCore"
        case .semPorta(let e): return "o pacote não expôs P1TV" + (e.map { " (\($0))" } ?? "")
        }
    }
}

/// Selo do bloco do vídeo (08/11/2026) — espelho do estadoVideo() de web/command-box/video-tv.js, o MESMO texto da TV do
/// navegador («CÂMERA AO VIVO», «SEM VÍDEO HÁ X s», «AGUARDANDO A CÂMERA DO CARRO», …). `codigo` decide a cor da bolinha.
struct EstadoVideo: Codable, Equatable {
    let codigo: String
    let texto: String
}

@MainActor
final class Cerebro {
    private let ctx: JSContext
    private let p1tv: JSValue
    private let decoder = JSONDecoder()
    /// Última exceção do JS (fica visível no rodapé da tela em teste, nunca derruba o app).
    private(set) var ultimoErroJS: String?

    init() throws {
        guard let url = Bundle.main.url(forResource: "cerebro-tv", withExtension: "js"),
              let codigo = try? String(contentsOf: url, encoding: .utf8) else { throw ErroCerebro.semPacote }
        guard let ctx = JSContext() else { throw ErroCerebro.semMotor }
        ctx.name = "P1 Fast TV — cérebro"
        let caixa = CaixaErro()
        ctx.exceptionHandler = { _, excecao in caixa.texto = excecao?.toString() }
        ctx.evaluateScript(codigo, withSourceURL: url)
        guard let porta = ctx.objectForKeyedSubscript("P1TV"), porta.isObject,
              porta.objectForKeyedSubscript("quadro")?.isUndefined == false else {
            throw ErroCerebro.semPorta(caixa.texto)
        }
        self.ctx = ctx
        self.p1tv = porta
        ctx.exceptionHandler = { [weak self] _, excecao in
            let t = excecao?.toString()
            MainActor.assumeIsolated { self?.ultimoErroJS = t }
        }
    }

    /// Mensagem 'gps' do canal (payload em JSON). Devolve quantos pontos o cérebro aceitou.
    @discardableResult
    func gps(_ payloadJson: String, agoraMs: Double) -> Int {
        Int(p1tv.invokeMethod("gps", withArguments: [payloadJson, agoraMs])?.toInt32() ?? 0)
    }

    /// Estado do canal: "connecting" | "online" | "error" | "off" — o selo honesto usa.
    func conexao(_ estado: String) {
        p1tv.invokeMethod("conexao", withArguments: [estado])
    }

    func quadro(agoraMs: Double) -> Quadro? {
        decodificar(Quadro.self, p1tv.invokeMethod("quadro", withArguments: [agoraMs]))
    }

    /// Freadas da sessão até agora (o JS só refaz a conta quando fecha volta nova).
    func freadas(agoraMs: Double) -> Freadas? {
        decodificar(Freadas.self, p1tv.invokeMethod("freadas", withArguments: [agoraMs]))
    }

    /// FRENAGEM POR TRECHO (09/11): `versao` = a que a tela já tem (nil = nenhuma); o pacote só vem quando mudou.
    func frenagem(agoraMs: Double, versao: Int?) -> RespostaFrenagem? {
        let v: Any = versao.map { $0 as Any } ?? NSNull()
        return decodificar(RespostaFrenagem.self, p1tv.invokeMethod("frenagem", withArguments: [agoraMs, v]))
    }

    /// PONTO IDEAL (09/11): `versao` = a que a tela já tem (nil = nenhuma); o pacote só vem quando mudou.
    func ponto(agoraMs: Double, versao: Int?) -> RespostaPonto? {
        let v: Any = versao.map { $0 as Any } ?? NSNull()
        return decodificar(RespostaPonto.self, p1tv.invokeMethod("ponto", withArguments: [agoraMs, v]))
    }

    /// A Curva inteira da sessão com a volta analisada dentro da freada (12/11, stint longo).
    func curvaComVolta(_ volta: Int) -> RespostaCurvaVolta? {
        decodificar(RespostaCurvaVolta.self, p1tv.invokeMethod("curvaComVolta", withArguments: [volta]))
    }

    /// As visões (botões da coluna da direita), na ordem da TV do navegador.
    func visoes() -> [Visao] { decodificar([Visao].self, p1tv.invokeMethod("visoes", withArguments: [])) ?? [] }

    /// Mensagem 'sample' do canal (motor). Devolve se a amostra trouxe algum canal do motor.
    @discardableResult
    func amostra(_ payloadJson: String, agoraMs: Double) -> Bool {
        p1tv.invokeMethod("amostra", withArguments: [payloadJson, agoraMs])?.toBool() ?? false
    }

    func motor(agoraMs: Double) -> Motor? { decodificar(Motor.self, p1tv.invokeMethod("motor", withArguments: [agoraMs])) }

    /// Visão CÂMBIO (26/11): o pacote pronto do cérebro (pacoteCambio).
    func cambio(agoraMs: Double) -> Cambio? { decodificar(Cambio.self, p1tv.invokeMethod("cambio", withArguments: [agoraMs])) }

    func suspensao(agoraMs: Double) -> Suspensao? {
        decodificar(Suspensao.self, p1tv.invokeMethod("suspensao", withArguments: [agoraMs]))
    }

    /// EQUIPAMENTOS (21/11): o status dos 15 equipamentos. `video` = o selo do vídeo da Apple TV (a MESMA conta da TV do
    /// navegador, P1TV.video) — a câmera do carro transmite quando o selo diz «ao-vivo».
    func equipamentos(agoraMs: Double, video: EstadoVideo?) -> Equipamentos? {
        let v = video.flatMap { try? JSONEncoder().encode($0) }.flatMap { String(data: $0, encoding: .utf8) } ?? "null"
        return decodificar(Equipamentos.self, p1tv.invokeMethod("equipamentos", withArguments: [agoraMs, v]))
    }

    /// PLACAS da visão EQUIPAMENTOS (22/11): a entrada em texto JSON ({ W, H, carro, evitar, itens, anterior, escala }) →
    /// { modo, placas, lados } em texto JSON — a MESMA conta da web (web/command-box/placas-equipamentos.js). nil = falhou.
    func arrumarPlacas(_ entradaJson: String) -> String? {
        guard let v = p1tv.invokeMethod("arrumarPlacas", withArguments: [entradaJson]), v.isString, let t = v.toString(), t != "null" else { return nil }
        return t
    }

    func pista() -> Pista? { decodificar(Pista.self, p1tv.invokeMethod("pista", withArguments: [])) }

    /// VISÃO GERAL: o pacote dos blocos da TV do navegador, sobre o mesmo snapshot das outras portas.
    func blocos(agoraMs: Double) -> Blocos? { decodificar(Blocos.self, p1tv.invokeMethod("blocos", withArguments: [agoraMs])) }

    /// Curvas, trocas e traseira por cima do rastro no mapa da visão geral.
    func mapa(agoraMs: Double) -> MapaExtra? { decodificar(MapaExtra.self, p1tv.invokeMethod("mapa", withArguments: [agoraMs])) }

    /// Só a posição na pista — o compasso rápido (10 Hz) da bolinha e do fantasma.
    func posicao(agoraMs: Double) -> Blocos.Posicao? {
        decodificar(Blocos.Posicao.self, p1tv.invokeMethod("posicao", withArguments: [agoraMs]))
    }

    /// Pede ao cérebro o último plano do stint do carro. A consulta (tabela, filtro, dia) é a da fonte
    /// (lerUltimoPlanoStint); o JavaScriptCore não tem fetch, então o GET sai por aqui (URLSession) e a resposta volta
    /// por P1TV.respostaPlano. Leitura que falha guarda o último plano lido (igual à TV do navegador).
    func lerPlano(carroId: String) {
        let pedir: @convention(block) (Double, String, String) -> Void = { [weak self] id, endereco, cabecalhosJson in
            guard let url = URL(string: endereco) else {
                MainActor.assumeIsolated { self?.respostaPlano(id: id, status: 0, corpo: "") }
                return
            }
            var req = URLRequest(url: url, timeoutInterval: 15)
            if let d = cabecalhosJson.data(using: .utf8),
               let cab = try? JSONSerialization.jsonObject(with: d) as? [String: String] {
                for (k, v) in cab { req.setValue(v, forHTTPHeaderField: k) }
            }
            URLSession.shared.dataTask(with: req) { dados, resposta, _ in
                let status = (resposta as? HTTPURLResponse)?.statusCode ?? 0
                let corpo = dados.flatMap { String(data: $0, encoding: .utf8) } ?? ""
                Task { @MainActor in self?.respostaPlano(id: id, status: status, corpo: corpo) }
            }.resume()
        }
        let funcao = JSValue(object: pedir, in: ctx) as Any
        p1tv.invokeMethod("lerPlano", withArguments: [carroId, funcao])
        // 07/11: as voltas gravadas do carro na regulagem atual (máx/mín do quadro) — mesmo `pedir`, mesma resposta
        p1tv.invokeMethod("lerHistorico", withArguments: [carroId, funcao])
    }

    private func respostaPlano(id: Double, status: Int, corpo: String) {
        p1tv.invokeMethod("respostaPlano", withArguments: [id, status, corpo])
    }

    /// O plano lido agora, em texto cru (o formato de lerUltimoPlanoStint) — prova na bancada; "null" = ainda não leu.
    func planoLido() -> String { p1tv.invokeMethod("planoLido", withArguments: [])?.toString() ?? "null" }

    /// O histórico de velocidades lido agora, em texto cru; "null" = ainda não leu. O replay (motor do arquivo) usa o MESMO
    /// plano e o MESMO histórico do ao vivo, como a TV do navegador (ArquivoReplay.swift, usarPlano).
    func historicoLido() -> String { p1tv.invokeMethod("historicoVel", withArguments: [])?.toString() ?? "null" }

    func nuvem() -> Nuvem? { decodificar(Nuvem.self, p1tv.invokeMethod("nuvem", withArguments: [])) }

    /// Selo do vídeo: `fase` 'conectando' | 'sem-ponte' | 'sala'; `ultimoQuadroEm` = relógio do app (ms) no último quadro
    /// que chegou (nil = nunca teve imagem). A conta é a da TV do navegador (P1TV.video → video-tv.js estadoVideo).
    func video(fase: String, ultimoQuadroEm: Double?, agoraMs: Double) -> EstadoVideo? {
        let ultimo: Any = ultimoQuadroEm ?? NSNull()
        return decodificar(EstadoVideo.self, p1tv.invokeMethod("video", withArguments: [fase, ultimo, agoraMs]))
    }

    /// Próxima espera da religação do vídeo em ms (P1TV.esperaVideo → video-tv.js proximaEspera: dobra, 3 s a 60 s).
    func esperaVideo(_ ms: Double) -> Double? {
        guard let v = p1tv.invokeMethod("esperaVideo", withArguments: [ms]), v.isNumber else { return nil }
        return v.toDouble()
    }

    private func decodificar<T: Decodable>(_ tipo: T.Type, _ v: JSValue?) -> T? {
        guard let v, v.isString, let s = v.toString(), let d = s.data(using: .utf8) else { return nil }
        return try? decoder.decode(tipo, from: d)
    }
}

private final class CaixaErro { var texto: String? }

// 22/11 item D (painel p1fast-desempenho-appletv-1241): os pacotes podem ser COMPARADOS («mudou ou não?») — o modelo só
// avisa as telas quando o valor muda e cada tela só se refaz quando o dado DELA muda (.equatable() em TelaVisoes.swift).
// Comparação gerada pelo Swift, campo a campo; declarada aqui no fim para não mexer nas declarações (as catracas as leem).
extension Quadro: Equatable {}
extension Quadro.Selo: Equatable {}
extension Quadro.Carro: Equatable {}
extension Quadro.Volta: Equatable {}
extension Quadro.Tempo: Equatable {}
extension Pista: Equatable {}
extension Pista.Giro: Equatable {}
extension Freadas: Equatable {}
extension Freadas.Ref: Equatable {}
extension Freadas.Volta: Equatable {}
extension Freadas.XY: Equatable {}
extension Freadas.Ponto: Equatable {}
extension Freadas.Passagem: Equatable {}
extension Freadas.Curva: Equatable {}
extension Frenagem: Equatable {}
extension Frenagem.Ref: Equatable {}
extension Frenagem.Volta: Equatable {}
extension Frenagem.Eixo: Equatable {}
extension Frenagem.MelhorSaida: Equatable {}
extension Frenagem.MelhorTempo: Equatable {}
extension Frenagem.Igual: Equatable {}
extension Frenagem.M: Equatable {}
extension Frenagem.MK: Equatable {}
extension Frenagem.MG: Equatable {}
extension Frenagem.Fases: Equatable {}
extension Frenagem.Versus: Equatable {}
extension Frenagem.Comparacao: Equatable {}
extension Frenagem.Veredito: Equatable {}
extension Frenagem.FaixaAlvo: Equatable {}
extension Frenagem.PiorRolagem: Equatable {}
extension Frenagem.Banda: Equatable {}
extension Frenagem.Passagem: Equatable {}
extension Frenagem.Ponto: Equatable {}
extension Frenagem.Serie: Equatable {}
extension Frenagem.Tendencia: Equatable {}
extension Frenagem.Trecho: Equatable {}
extension RespostaFrenagem: Equatable {}
extension PontoIdeal: Equatable {}
extension PontoIdeal.XY: Equatable {}
extension PontoIdeal.Faixa: Equatable {}
extension PontoIdeal.Janela: Equatable {}
extension PontoIdeal.Melhor: Equatable {}
extension PontoIdeal.Ultima: Equatable {}
extension PontoIdeal.MS: Equatable {}
extension PontoIdeal.Tendencia: Equatable {}
extension PontoIdeal.Linha: Equatable {}
extension PontoIdeal.Caixa: Equatable {}
extension PontoIdeal.Compromisso: Equatable {}
extension PontoIdeal.Mapa: Equatable {}
extension PontoIdeal.GIdeal: Equatable {}
extension PontoIdeal.GIdeal.Ponto: Equatable {}
extension PontoIdeal.GIdeal.GK: Equatable {}
extension PontoIdeal.GIdeal.Ultima: Equatable {}
extension PontoIdeal.Passagem: Equatable {}
extension PontoIdeal.VoltaTendencia: Equatable {}
extension PontoIdeal.Trecho: Equatable {}
extension PontoIdeal.Resumo: Equatable {}
extension PontoIdeal.Rolagem: Equatable {}
extension PontoIdeal.Rolagem.Ult: Equatable {}
extension PontoIdeal.Rolagem.Curva: Equatable {}
extension RespostaPonto: Equatable {}
extension RespostaCurvaVolta: Equatable {}
extension RespostaPontoRecente: Equatable {}
extension RespostaPontoEscolha: Equatable {}
extension OutrasFrenagem: Equatable {}
extension OutrasFrenagem.Ponto: Equatable {}
extension Motor: Equatable {}
extension Motor.Canal: Equatable {}
extension Motor.Faixa: Equatable {}
extension Motor.Faixa.Limite: Equatable {}
extension Motor.Extremo: Equatable {}
extension Motor.Alerta: Equatable {}
extension Motor.Sinal: Equatable {}
extension Motor.Risco: Equatable {}
extension Motor.TrocaVolta: Equatable {}
extension Motor.Trocas: Equatable {}
extension Suspensao: Equatable {}
extension Suspensao.PancadaVolta: Equatable {}
extension Suspensao.Lugar: Equatable {}
extension Suspensao.Pancadas: Equatable {}
extension Suspensao.TraseiraVolta: Equatable {}
extension Suspensao.Traseira: Equatable {}
extension Blocos: Equatable {}
extension Blocos.Stint: Equatable {}
extension Blocos.Stint.Volta: Equatable {}
extension Blocos.ColunaVoltas: Equatable {}
extension Blocos.ColunaVoltas.Linha: Equatable {}
extension Blocos.Curvas: Equatable {}
extension Blocos.Curvas.Perda: Equatable {}
extension Blocos.Curvas.Volta: Equatable {}
extension Blocos.Curvas.DeltaTrecho: Equatable {}
extension Blocos.Curvas.DeltaTrecho.Curva: Equatable {}
extension Blocos.Curvas.Tempo: Equatable {}
extension Blocos.Curvas.Valores: Equatable {}
extension Blocos.Curvas.Pedaco: Equatable {}
extension Blocos.Curvas.Curva: Equatable {}
extension Blocos.Velocidades: Equatable {}
extension Blocos.Velocidades.Faixa: Equatable {}
extension Blocos.Velocidades.Regulagem: Equatable {}
extension Blocos.Plano: Equatable {}
extension Blocos.Plano.Parada: Equatable {}
extension Blocos.Plano.Proxima: Equatable {}
extension Blocos.Faixa: Equatable {}
extension Blocos.Faixa.Freada: Equatable {}
extension Blocos.Faixa.Linha: Equatable {}
extension Blocos.Faixa.Curva: Equatable {}
extension Blocos.Faixa.Fina: Equatable {}
extension Blocos.Faixa.Fina.L: Equatable {}
extension Blocos.Posicao: Equatable {}
extension Blocos.Posicao.Carro: Equatable {}
extension Blocos.Posicao.Trecho: Equatable {}
extension Blocos.Posicao.Ghost: Equatable {}
extension Blocos.Posicao.Verde: Equatable {}
extension Blocos.Posicao.Ouro: Equatable {}
extension Blocos.NuvemG: Equatable {}
extension Blocos.NuvemG.P: Equatable {}
extension Blocos.NuvemG.Ghost: Equatable {}
extension Blocos.NuvemG.Trecho: Equatable {}
extension Blocos.TempoG: Equatable {}
extension Blocos.TempoG.Linha: Equatable {}
extension Blocos.CartaoVolta: Equatable {}
extension MapaExtra: Equatable {}
extension MapaExtra.XY: Equatable {}
extension MapaExtra.Curva: Equatable {}
extension MapaExtra.Marcas: Equatable {}
extension MapaExtra.Freadas: Equatable {}
extension BarraFreada: Equatable {}
extension BarraFreada.Curva: Equatable {}
extension BarraFreada.Ponto: Equatable {}
extension BarraFreada.Passagem: Equatable {}
extension BarraFreada.Dif: Equatable {}
extension Nuvem: Equatable {}
