// CurvasDaCasaBrasilia.swift — GERADO por tools/gerar-trechos-brasilia.mjs. NÃO editar à mão.
// Fonte: _design-reference/BARRAS-BRASILIA-FLAVIO-APROVADO-2026-05-27.json (a casa única da pista). As 8 curvas na ORDEM DA VOLTA (posição no traçado).
// Quem lê: SeedBrasilia.swift (nome e ordem das curvas do iPhone). Catraca: tests/node-smoke-curvas-da-casa.mjs.

import Foundation

public enum CurvasDaCasaBrasilia {
    public struct Ponto: Sendable, Equatable { public let lat: Double; public let lng: Double }
    public struct Linha: Sendable, Equatable { public let a: Ponto; public let b: Ponto }
    public struct Curva: Sendable, Equatable {
        public let id: String
        public let nome: String
        public let ordemNaVolta: Int
        public let entrada: Linha
        public let apice: Ponto
        public let saida: Linha
    }

    public static let fonte = "_design-reference/BARRAS-BRASILIA-FLAVIO-APROVADO-2026-05-27.json"

    public static let curvas: [Curva] = [
        .init(id: "ce78dc3a-ceb4-53b7-8481-d38b62cf1f22", nome: "CURVA 01", ordemNaVolta: 1,
              entrada: .init(a: .init(lat: -15.772147, lng: -47.898942), b: .init(lat: -15.7723863, lng: -47.8988498)),
              apice: .init(lat: -15.7720235, lng: -47.8965953),
              saida: .init(a: .init(lat: -15.7727385, lng: -47.8965379), b: .init(lat: -15.7726759, lng: -47.8961678))),
        .init(id: "c175d6f2-366d-52fc-aa72-f3254202b9b2", nome: "CURVA 2", ordemNaVolta: 2,
              entrada: .init(a: .init(lat: -15.7777681, lng: -47.8956002), b: .init(lat: -15.7777931, lng: -47.8959171)),
              apice: .init(lat: -15.7797165, lng: -47.8959049),
              saida: .init(a: .init(lat: -15.7796307, lng: -47.8967418), b: .init(lat: -15.7800343, lng: -47.8969349))),
        .init(id: "cf329fd2-6698-5b6b-a687-a5f551a47ece", nome: "CURVA DA JUNÇÃO", ordemNaVolta: 3,
              entrada: .init(a: .init(lat: -15.7789217, lng: -47.9004853), b: .init(lat: -15.7786759, lng: -47.9005409)),
              apice: .init(lat: -15.7782949, lng: -47.9022903),
              saida: .init(a: .init(lat: -15.777667, lng: -47.9011385), b: .init(lat: -15.7774058, lng: -47.9011026))),
        .init(id: "3a4a6027-55d7-50b8-b338-72c4e556afdd", nome: "CURVA DA BRUXA", ordemNaVolta: 4,
              entrada: .init(a: .init(lat: -15.7751628, lng: -47.896941), b: .init(lat: -15.7751769, lng: -47.8966992)),
              apice: .init(lat: -15.7736283, lng: -47.8970424),
              saida: .init(a: .init(lat: -15.7732317, lng: -47.8979449), b: .init(lat: -15.773637, lng: -47.8978742))),
        .init(id: "bb99ec7c-cc04-5f0d-9c38-494d72558815", nome: "CURVA DA RETA OPOSTA", ordemNaVolta: 5,
              entrada: .init(a: .init(lat: -15.7738283, lng: -47.9004248), b: .init(lat: -15.7735953, lng: -47.9004402)),
              apice: .init(lat: -15.7741543, lng: -47.9019472),
              saida: .init(a: .init(lat: -15.77505, lng: -47.9018049), b: .init(lat: -15.7748252, lng: -47.9015794))),
        .init(id: "5dfc81d1-041c-5047-b84d-0be051b14dcd", nome: "CURVA DO PLACAR", ordemNaVolta: 6,
              entrada: .init(a: .init(lat: -15.7748094, lng: -47.8991685), b: .init(lat: -15.7749891, lng: -47.8989902)),
              apice: .init(lat: -15.7744553, lng: -47.8975928),
              saida: .init(a: .init(lat: -15.775169, lng: -47.897642), b: .init(lat: -15.7753822, lng: -47.8973866))),
        .init(id: "96baf23c-1b45-5bd6-8d07-a4d3c1670161", nome: "CURVA \"S\"", ordemNaVolta: 7,
              entrada: .init(a: .init(lat: -15.7770507, lng: -47.9008287), b: .init(lat: -15.7767558, lng: -47.9008015)),
              apice: .init(lat: -15.7765917, lng: -47.9022435),
              saida: .init(a: .init(lat: -15.7750309, lng: -47.9025097), b: .init(lat: -15.7752271, lng: -47.9027001))),
        .init(id: "6c64bc49-bea4-5013-8de8-b858189ee425", nome: "CURVA DA VITÓRIA", ordemNaVolta: 8,
              entrada: .init(a: .init(lat: -15.7748812, lng: -47.9026011), b: .init(lat: -15.7751267, lng: -47.9029175)),
              apice: .init(lat: -15.7742604, lng: -47.9026401),
              saida: .init(a: .init(lat: -15.7735485, lng: -47.9022087), b: .init(lat: -15.7732967, lng: -47.9023204))),
    ]

    public static func curva(id: String) -> Curva? { curvas.first { $0.id == id } }
}
