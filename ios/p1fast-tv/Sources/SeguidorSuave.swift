import Foundation

/// 08/11 (Flávio: «o movimento do carro está meio sharp [...] é importante ser fiel ao GPS e ao mesmo tempo ser smooth»).
///
/// O GPS chega à tela em degraus (lote de 5 pontos a cada 0,2 s). A animação linear de 0,2 s que havia ia reto até cada degrau
/// e mudava de direção de uma vez quando chegava o seguinte: eram esses cantos que o olho via como tranco.
/// Este seguidor anda até o alvo com amortecimento crítico, a cada quadro: a velocidade muda aos poucos e o valor nunca passa
/// do alvo. Ele não inventa posição: só anda até o último dado que chegou e, sem dado novo, assenta ali e para.
///
/// Medido em dado real (sessão de 31/10, 6.292 amostras): com 0,20 s o maior tranco cai para cerca de um terço do da animação
/// linear e o atraso sobe menos de 0,1 s. Uma classe (e não @State de valor) porque anda dentro do TimelineView, como a EsteiraDoPiso.
final class SeguidorSuave {
    /// tempo de resposta em segundos: maior = mais macio e mais atrasado
    static let tempoPadrao = 0.20
    /// mais tempo do que isso sem desenhar (o carro saiu de vista, o app ficou parado) = vai direto ao dado, sem deslizar pela tela
    static let buracoS = 1.0
    private static let folga = 0.0005

    private let omega: Double
    private var ultima: Date?
    private var velocidade = 0.0
    private(set) var valor: Double?

    init(tempo: Double = SeguidorSuave.tempoPadrao) { omega = 2 / tempo }

    /// Anda até `agora` em direção ao `alvo` e devolve onde o carro deve ser desenhado neste quadro.
    func andar(ate agora: Date, alvo: Double) -> Double {
        defer { ultima = agora }
        guard let atual = valor, let u = ultima, agora.timeIntervalSince(u) <= Self.buracoS else {
            valor = alvo
            velocidade = 0
            return alvo
        }
        let dt = agora.timeIntervalSince(u)
        guard dt > 0 else { return atual }
        // solução exata da mola com amortecimento crítico: não depende do tamanho do quadro
        let dif = atual - alvo
        let temp = (velocidade + omega * dif) * dt
        let decai = exp(-omega * dt)
        var novo = alvo + (dif + temp) * decai
        var novaVelocidade = (velocidade - omega * temp) * decai
        // o alvo pode ter virado para o outro lado com o carro embalado: nunca passa dele
        if (alvo - atual) * (alvo - novo) < 0 {
            novo = alvo
            novaVelocidade = 0
        }
        valor = novo
        velocidade = novaVelocidade
        return novo
    }

    /// true quando já chegou e parou: a tela deixa de redesenhar a cada quadro.
    func assentou(em alvo: Double) -> Bool {
        guard let v = valor else { return false }
        return abs(v - alvo) < Self.folga && abs(velocidade) < Self.folga
    }
}
