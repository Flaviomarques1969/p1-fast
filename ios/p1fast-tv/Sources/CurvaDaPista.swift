import Foundation

/// 09/11 (Flávio: «na barra horizontal que mostra a posição do veículo perpendicular da pista [...] cria um efeito gradual
/// para onde que vai: curva suave, média ou fechada, para a esquerda e para a direita [...] dentro da mesma sincronia com o
/// mapa. A curva 2 é fechada à direita; a da Junção é fechada, longa, à direita: você vai mantendo até que ele saia da curva»).
///
/// Lê as curvas DO PRÓPRIO TRAÇADO que o mapa desenha (Pista.pontos, o POLILINHA do Command Box) — nenhuma curva digitada aqui:
///   1. reamostra a pista a cada 2 m e mede a curvatura (quanto o rumo vira por metro), alisada em ~40 m;
///   2. junta os pedaços que viram para o MESMO lado com raio abaixo de 300 m numa curva só (buraco de até 30 m não separa:
///      a Junção, longa, fica UMA curva até a saída);
///   3. classifica cada curva pelo raio mais fechado dela: até 75 m = FECHADA, até 150 m = MÉDIA, acima = SUAVE;
///   4. `curvaEm(m)` devolve −1 (fechada à esquerda) … +1 (fechada à direita): o nível da curva, aceso aos poucos em volta
///      da entrada (15 m antes a 15 m depois: meia curva no ponto exato da entrada), constante no miolo, e apagado do mesmo
///      jeito em volta da saída.
/// Medido no traçado de Brasília (09/11): Curva 2 raio 54 m à direita; Junção raio 69 m à direita, 202° em ~400 m;
/// Bruxa 56 m e Reta Oposta 49 m à esquerda. Catraca: tests/node-smoke-tv-curva-pista.mjs.
/// O que a faixa de posição usa: monta a CurvaDaPista uma vez com o traçado do mapa, acha o carro nela pela MESMA posição que
/// o mapa desenha (Quadro.carro) e segue o valor com o SeguidorSuave (o mesmo tempo da bolinha do mapa), para a pista curvar sem degrau entre um dado do
/// GPS e o seguinte. Sem traçado ou sem carro, a pista fica reta.
///
/// 09/11 tarde (Flávio: «você está demorando um pouco mais de tempo para estar atual, os dois têm que estar totalmente
/// sincronizados, tanto da entrada, como na passagem, como na saída»). Medido nas 113 passagens por curva de 31/10, contra a
/// bolinha do mapa: a faixa entrava 0,42 s ADIANTADA, só caía para meia curva 0,97 s DEPOIS da saída e só ficava reta 1,92 s
/// depois. Duas causas, as duas consertadas aqui: (1) a rampa de 30 m ficava inteira FORA da curva (antes da entrada e depois da
/// saída) — agora é centrada: 15 m antes + 15 m depois de cada ponta, meia curva exatamente no cruzamento; (2) a faixa seguia o
/// carro com 0,6 s e a bolinha do mapa com 0,2 s — agora é o MESMO tempo da bolinha (SeguidorSuave.tempoPadrao).
final class LeitorDaCurva {
    static let tempoS = SeguidorSuave.tempoPadrao
    private var curva: CurvaDaPista?
    private var chave = -1
    private let seguidor = SeguidorSuave(tempo: LeitorDaCurva.tempoS)

    /// −1 … +1 para onde a pista curva no ponto do carro (+ direita)
    func alvo(pontos: [[Double]]?, x: Double?, y: Double?) -> Double {
        guard let p = pontos, let x, let y else { return 0 }
        if chave != p.count { curva = CurvaDaPista(pontos: p); chave = p.count }
        guard let c = curva else { return 0 }
        return c.curvaEm(c.metros(x: x, y: y))
    }

    /// o valor desenhado neste quadro
    func andar(ate agora: Date, alvo: Double) -> Double { seguidor.andar(ate: agora, alvo: alvo) }
}

final class CurvaDaPista {
    enum Tipo: String { case suave, media, fechada }

    struct Curva {
        /// metros da volta (desde o 1º ponto do traçado, no sentido da corrida) onde a curva começa e termina
        let de: Double
        let ate: Double
        /// +1 direita, −1 esquerda (sentido da corrida = ordem dos pontos do traçado; conferido pelo cadastro: entrada antes da saída)
        let lado: Double
        let tipo: Tipo
        let raioMinM: Double
        let giroGraus: Double
    }

    /// metros por unidade do desenho da pista (medido 31/10 na volta real; ficha project_p1fast_barra_freada_mapa_appletv)
    static let metrosPorUnidade = 1.58
    static let passoM = 2.0
    /// acima deste raio é reta
    static let raioRetaM = 300.0
    static let raioFechadaM = 75.0
    static let raioMediaM = 150.0
    /// pedaço do mesmo lado separado por até isto continua sendo a mesma curva
    static let juntarM = 30.0
    /// curva que vira menos que isto no total é ruído do desenho, não curva
    static let giroMinGraus = 10.0
    /// quanto a faixa leva para entrar e sair da curva, em metros de pista (o gradual pedido)
    static let rampaM = 30.0

    static func nivel(_ t: Tipo) -> Double {
        switch t { case .suave: return 0.3; case .media: return 0.6; case .fechada: return 1 }
    }

    let voltaM: Double
    let curvas: [Curva]
    private let xs: [Double]
    private let ys: [Double]
    private var ultimoI: Int?

    init?(pontos: [[Double]]) {
        let p = pontos.filter { $0.count >= 2 }
        guard p.count >= 20 else { return nil }
        let mu = Self.metrosPorUnidade
        // comprimento acumulado (fecha a volta no 1º ponto)
        var acum = [0.0]
        for i in 1...p.count {
            let a = p[i - 1], b = p[i % p.count]
            acum.append(acum[i - 1] + hypot(b[0] - a[0], b[1] - a[1]) * mu)
        }
        let volta = acum[p.count]
        guard volta > 100 else { return nil }
        let n = Int(volta / Self.passoM)
        var xs = [Double](), ys = [Double]()
        var j = 0
        for k in 0..<n {
            let m = Double(k) * Self.passoM
            while j < p.count - 1 && acum[j + 1] < m { j += 1 }
            let a = p[j], b = p[(j + 1) % p.count]
            let f = (m - acum[j]) / max(acum[j + 1] - acum[j], 1e-9)
            xs.append(a[0] + (b[0] - a[0]) * f)
            ys.append(a[1] + (b[1] - a[1]) * f)
        }
        self.voltaM = Double(n) * Self.passoM
        self.xs = xs
        self.ys = ys
        self.curvas = Self.acharCurvas(xs, ys)
    }

    /// −1 … +1: para onde a pista curva neste ponto da volta (+ direita), já com a entrada e a saída graduais.
    func curvaEm(_ m: Double) -> Double {
        var soma = 0.0
        for c in curvas {
            // a curva pode estar do outro lado da linha de chegada em relação ao ponto: compara pela volta mais perto
            var mm = m.truncatingRemainder(dividingBy: voltaM)
            if mm < 0 { mm += voltaM }
            let meio = (c.de + c.ate) / 2
            if mm - meio > voltaM / 2 { mm -= voltaM } else if meio - mm > voltaM / 2 { mm += voltaM }
            // rampa CENTRADA na entrada e na saída: meia curva exatamente quando o carro cruza cada uma (ver o cabeçalho, 09/11 tarde)
            let r = min(Self.suave(0.5 + (mm - c.de) / Self.rampaM), Self.suave(0.5 + (c.ate - mm) / Self.rampaM))
            soma += c.lado * Self.nivel(c.tipo) * r
        }
        return max(-1, min(1, soma))
    }

    /// Onde o carro está na volta, em metros, pelo ponto do traçado mais perto (x, y no espaço do desenho, o mesmo do mapa).
    /// Procura primeiro perto da última posição (o carro não pula); longe demais da pista ou primeira vez = procura na volta toda.
    func metros(x: Double, y: Double) -> Double {
        let n = xs.count
        func d2(_ i: Int) -> Double { let dx = xs[i] - x, dy = ys[i] - y; return dx * dx + dy * dy }
        var melhor = 0, melhorD = Double.infinity
        if let u = ultimoI {
            // ±80 m em volta da última posição
            let janela = Int(80 / Self.passoM)
            for o in -janela...janela {
                let i = ((u + o) % n + n) % n
                let d = d2(i)
                if d < melhorD { melhorD = d; melhor = i }
            }
        }
        // mais de 15 m do traçado pela janela local = perdeu o carro (saiu do box, pulou o sinal): procura em tudo
        let limite = pow(15 / Self.metrosPorUnidade, 2)
        if melhorD > limite {
            for i in 0..<n {
                let d = d2(i)
                if d < melhorD { melhorD = d; melhor = i }
            }
        }
        ultimoI = melhor
        return Double(melhor) * Self.passoM
    }

    /// 0 → 1 sem degrau nas pontas (entra e sai da curva sem tranco)
    static func suave(_ v: Double) -> Double {
        let t = max(0, min(1, v))
        return t * t * (3 - 2 * t)
    }

    // MARK: - leitura das curvas no traçado

    private static func acharCurvas(_ xs: [Double], _ ys: [Double]) -> [Curva] {
        let n = xs.count
        let h = 10   // rumo medido entre o ponto 20 m atrás e o 20 m à frente
        func rumo(_ k: Int) -> Double {
            let a = ((k - h) % n + n) % n, b = (k + h) % n
            return atan2(ys[b] - ys[a], xs[b] - xs[a])
        }
        // curvatura bruta (rad/m). Desenho com y para baixo: virar no sentido horário na tela = curva à DIREITA (+).
        var kap = [Double](repeating: 0, count: n)
        for k in 0..<n {
            var d = rumo((k + 1) % n) - rumo(k)
            while d > .pi { d -= 2 * .pi }
            while d < -.pi { d += 2 * .pi }
            kap[k] = d / passoM
        }
        // alisada por ±10 m
        let w = 5
        var lisa = [Double](repeating: 0, count: n)
        for k in 0..<n {
            var s = 0.0
            for o in -w...w { s += kap[((k + o) % n + n) % n] }
            lisa[k] = s / Double(2 * w + 1)
        }
        // começa a varredura no ponto mais reto, para nenhuma curva ficar partida na emenda da volta
        var inicio = 0
        for k in 0..<n where abs(lisa[k]) < abs(lisa[inicio]) { inicio = k }
        let limiar = 1 / raioRetaM
        // pedaços: (de, ate) em índices desenrolados a partir de `inicio`, lado
        var pedacos: [(de: Int, ate: Int, lado: Double)] = []
        var abertoDe: Int? = nil, abertoLado = 0.0
        for o in 0...n {
            let k = (inicio + o) % n
            let v = o == n ? 0 : lisa[k]
            let lado: Double = abs(v) >= limiar ? (v > 0 ? 1 : -1) : 0
            if let de = abertoDe, lado != abertoLado {
                pedacos.append((de, o - 1, abertoLado))
                abertoDe = nil
            }
            if abertoDe == nil && lado != 0 { abertoDe = o; abertoLado = lado }
        }
        // junta o mesmo lado separado por pouco
        let juntar = Int(juntarM / passoM)
        var juntos: [(de: Int, ate: Int, lado: Double)] = []
        for p in pedacos {
            if let ult = juntos.last, ult.lado == p.lado, p.de - ult.ate <= juntar {
                juntos[juntos.count - 1].ate = p.ate
            } else {
                juntos.append(p)
            }
        }
        var curvas: [Curva] = []
        for p in juntos {
            var maxK = 0.0, giro = 0.0
            for o in p.de...p.ate {
                let k = (inicio + o) % n
                maxK = max(maxK, abs(lisa[k]))
                giro += kap[k] * passoM
            }
            let giroGraus = abs(giro) * 180 / .pi
            guard giroGraus >= giroMinGraus, maxK > 0 else { continue }
            let raio = 1 / maxK
            let tipo: Tipo = raio <= raioFechadaM ? .fechada : (raio <= raioMediaM ? .media : .suave)
            var de = Double((inicio + p.de) % n) * passoM
            var ate = Double((inicio + p.ate) % n) * passoM
            if ate < de { ate += Double(n) * passoM }   // curva que atravessa a linha de chegada
            if de < 0 { de = 0 }
            curvas.append(Curva(de: de, ate: ate, lado: p.lado, tipo: tipo, raioMinM: raio, giroGraus: giroGraus))
        }
        return curvas
    }
}
