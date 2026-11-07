// ═══════════════════════════════════════════════════════════
// SeedBrasilia — port das constantes hardcoded do JS
// ═══════════════════════════════════════════════════════════
// Port direto de src/domain/seed-tracks.js (variáveis BRASILIA_*).
// Mesmo path SVG calibrado (volta 5 do Flavio, 171.038s, viewBox 823×799).
// Mesmas 8 curvas + 4 retas + 4 parciais com apex DEFAULT.
//
// Pista de referência principal: única hoje no P1 Fast.

import Foundation

public enum SeedBrasilia {
    public static let lapTimeSec: Double = 171.038

    public static let viewBox = ViewBox(w: 823, h: 799)

    public static let linhaChegada = LinhaChegada(x1: 415, y1: 695, x2: 415, y2: 720)

    public static let geoAncoras: [GeoAncora] = [
        GeoAncora(lat: -15.77000, lng: -47.90000, x: 410, y: 707),
        GeoAncora(lat: -15.77180, lng: -47.89800, x: 630, y: 400),
    ]

    /// 4 parciais por tempo igual (0/25/50/75/100 %), apelidos descritivos.
    public static let parciais: [Parcial] = [
        Parcial(id: "P1", nome: "Parcial 1", apelido: "Saída do box",       tStart: 0,  tEnd: 25),
        Parcial(id: "P2", nome: "Parcial 2", apelido: "Junção",             tStart: 25, tEnd: 50),
        Parcial(id: "P3", nome: "Parcial 3", apelido: "Bruxa",              tStart: 50, tEnd: 75),
        Parcial(id: "P4", nome: "Parcial 4", apelido: "Placar → chegada",  tStart: 75, tEnd: 100),
    ]

    /// Path SVG calibrado (volta 5 Flavio).
    public static let svgPath = "M 420.20 707.58 L 242.63 705.75 L 223.63 704.27 L 206.67 699.64 L 190.46 690.06 L 177.44 675.92 L 163.53 640.49 L 173.07 615.32 L 177.09 595.50 L 181.56 552.34 L 189.99 507.41 L 195.17 485.19 L 201.93 462.25 L 207.99 438.19 L 229.60 366.52 L 237.64 341.92 L 252.10 290.03 L 260.17 264.58 L 279.72 194.33 L 291.15 161.70 L 294.72 156.29 L 298.66 150.33 L 311.63 145.96 L 326.58 143.68 L 343.19 148.38 L 358.95 155.60 L 374.08 164.69 L 388.56 176.62 L 401.91 190.62 L 426.33 224.01 L 454.76 257.96 L 469.70 274.35 L 488.13 287.86 L 508.65 299.03 L 530.47 307.88 L 553.93 313.11 L 602.62 318.12 L 625.66 321.92 L 645.47 326.63 L 661.43 333.14 L 674.27 342.65 L 683.96 355.44 L 688.29 370.67 L 686.56 387.23 L 679.94 402.31 L 668.35 415.01 L 653.49 424.27 L 635.14 427.77 L 615.99 423.99 L 599.32 414.02 L 563.03 395.14 L 544.62 386.15 L 524.16 377.79 L 502.83 371.66 L 478.87 368.78 L 455.47 367.00 L 432.13 368.11 L 407.30 371.47 L 382.97 378.12 L 335.78 393.87 L 314.58 402.85 L 295.48 415.65 L 279.26 431.18 L 265.73 450.19 L 255.25 471.55 L 248.52 494.81 L 234.11 513.72 L 238.41 537.37 L 234.92 549.83 L 233.49 560.58 L 237.93 572.18 L 246.95 583.62 L 259.77 593.13 L 276.11 598.40 L 327.75 611.39 L 528.57 671.64 L 542.60 672.98 L 556.32 670.11 L 567.69 660.39 L 574.68 647.16 L 575.82 631.31 L 573.66 615.56 L 566.35 600.49 L 554.99 587.43 L 541.29 575.59 L 513.98 548.01 L 498.16 534.88 L 478.96 526.19 L 458.62 521.37 L 436.90 521.82 L 415.24 527.50 L 373.61 546.75 L 354.89 553.63 L 338.93 557.39 L 324.68 557.18 L 311.28 554.18 L 299.36 546.38 L 289.53 535.43 L 285.49 521.07 L 288.02 505.40 L 296.27 490.63 L 309.55 478.98 L 325.18 470.45 L 342.41 464.46 L 379.49 454.28 L 439.98 435.42 L 461.07 430.16 L 483.11 427.44 L 505.75 428.57 L 528.04 434.62 L 549.64 443.47 L 570.90 453.24 L 591.54 464.27 L 624.25 484.01 L 634.38 492.47 L 640.90 503.88 L 640.91 518.80 L 634.34 534.24 L 624.59 547.53 L 617.04 562.63 L 616.26 580.34 L 620.02 598.86 L 627.99 616.73 L 632.73 634.83 L 632.38 653.04 L 626.28 670.72 L 615.99 687.30 L 600.08 701.09 L 580.92 709.60 L 559.69 712.35 L 492.40 708.43 L 420.77 707.60 Z"

    /// 8 curvas + 4 retas. Apex DEFAULT — calibrar antes de track day.
    ///
    /// PISTA ÚNICA (07/11/2026, painel p1fast-semente-iphone-1359, decisão B): NOME e ORDEM de cada curva saem da casa
    /// (`CurvasDaCasaBrasilia`, gerado de _design-reference/BARRAS-BRASILIA-FLAVIO-APROVADO-2026-05-27.json pela ordem
    /// da volta). Cada curva aqui só diz QUAL curva da casa ela é (`casa:` = id da casa) e guarda o próprio desenho
    /// (x/y/t/ápice da "volta 5", parcial) — dívida conhecida, catraca tests/node-smoke-pista-unica.mjs.
    /// O `id` do segmento é o ANTIGO (`seg_brasilia_<n>`) e não muda nunca: a regulagem salva por trecho no celular
    /// (tipo de curva, estratégia de ápice, pontos do configurador) fica presa ao id — trocar o id trocaria a curva.
    /// seg_brasilia_2 era "MERGULHO DA BRUXA" e em 2º; é a CURVA DA RETA OPOSTA (renomeada por Flávio 17/05 23h25,
    /// _design-reference/MAPA-BRASILIA-DEFINITIVO.json) e na volta vem depois da BRUXA.
    public static func segments(layoutId: String) -> [TrackSegment] {
        return [
            // P1
            curva(layoutId, n: 0, casa: "ce78dc3a-ceb4-53b7-8481-d38b62cf1f22", parcial: "P1", x: 145, y: 645, t: 7.6,  apex: (145, 645), strat: .tardio,  ct: .lenta,  next: 280),
            reta(layoutId,  n: 1, nome: "RETA PRINCIPAL / BOX",  parcial: "P1", x: 390, y: 630, t: 98.0),
            curva(layoutId, n: 2, casa: "bb99ec7c-cc04-5f0d-9c38-494d72558815", parcial: "P1", x: 315, y: 305, t: 16.5, apex: (315, 305), strat: .neutro,  ct: .rapida, next: 80),
            curva(layoutId, n: 3, casa: "c175d6f2-366d-52fc-aa72-f3254202b9b2", parcial: "P1", x: 290, y:  85, t: 21.1, apex: (290,  85), strat: .tardio,  ct: .media,  next: 220),
            // P2
            curva(layoutId, n: 4, casa: "cf329fd2-6698-5b6b-a687-a5f551a47ece", parcial: "P2", x: 600, y: 330, t: 31.0, apex: (600, 330), strat: .neutro,  ct: .media,  next: 180),
            reta(layoutId,  n: 5, nome: "PISCINA",               parcial: "P2", x: 460, y: 275, t: 40.0),
            // P3
            curva(layoutId, n: 6, casa: "3a4a6027-55d7-50b8-b338-72c4e556afdd", parcial: "P3", x: 225, y: 570, t: 51.8, apex: (225, 570), strat: .tardio,  ct: .lenta,  next: 380),
            reta(layoutId,  n: 7, nome: "RETA DO MILITAR",       parcial: "P3", x: 155, y: 335, t: 56.0),
            // P4
            curva(layoutId, n: 8, casa: "5dfc81d1-041c-5047-b84d-0be051b14dcd", parcial: "P4", x: 335, y: 475, t: 78.6, apex: (335, 475), strat: .neutro,  ct: .media,  next: 120),
            curva(layoutId, n: 9, casa: "96baf23c-1b45-5bd6-8d07-a4d3c1670161", parcial: "P4", x: 630, y: 525, t: 89.2, apex: (630, 525), strat: .duplo,   ct: .rapida, next: 60),
            curva(layoutId, n: 10, casa: "6c64bc49-bea4-5013-8de8-b858189ee425", parcial: "P4", x: 645, y: 650, t: 93.5, apex: (645, 650), strat: .tardio,  ct: .media,  next: 320),
            reta(layoutId,  n: 11, nome: "RETA OPOSTA",          parcial: "P4", x: 405, y: 555, t: 75.0),
        ]
    }

    /// Lugares da lista (campo `ordem`) que são de CURVA; as retas ficam nos delas (1, 5, 7, 11). A k-ésima curva da
    /// volta ocupa o k-ésimo lugar daqui — a lista do app (Garagem → Trechos, Configurador) mostra as curvas na ordem
    /// da volta sem mexer no lugar das retas.
    public static let lugaresDeCurva: [Int] = [0, 2, 3, 4, 6, 8, 9, 10]

    /// Curva cujo nome e ordem vêm da casa. Id da casa que não existe = erro de programação (a prova TRK-06 do
    /// P1FastSmoke e tests/node-smoke-curvas-da-casa.mjs reprovam antes de o app ser montado).
    private static func curva(
        _ layoutId: String, n: Int, casa: String, parcial: String,
        x: Double, y: Double, t: Double,
        apex: (Double, Double), strat: ApexStrategy, ct: CornerType, next: Double
    ) -> TrackSegment {
        guard let c = CurvasDaCasaBrasilia.curva(id: casa), c.ordemNaVolta >= 1, c.ordemNaVolta <= lugaresDeCurva.count else {
            preconditionFailure("SeedBrasilia: curva \(casa) não está em CurvasDaCasaBrasilia (rode node tools/gerar-trechos-brasilia.mjs)")
        }
        return seg(layoutId, id: n, ordem: lugaresDeCurva[c.ordemNaVolta - 1], nome: c.nome, tipo: .curva, parcial: parcial,
                   x: x, y: y, t: t, ehTrecho: true, apex: apex, strat: strat, ct: ct, next: next)
    }

    private static func reta(_ layoutId: String, n: Int, nome: String, parcial: String, x: Double, y: Double, t: Double) -> TrackSegment {
        seg(layoutId, id: n, ordem: n, nome: nome, tipo: .reta, parcial: parcial, x: x, y: y, t: t, ehTrecho: false)
    }

    /// Helper compact pra reduzir verbosidade da tabela acima. `id` = número do id antigo (fixo); `ordem` = lugar na lista.
    private static func seg(
        _ layoutId: String, id: Int, ordem: Int, nome: String, tipo: SegmentTipo,
        parcial: String, x: Double, y: Double, t: Double, ehTrecho: Bool,
        apex: (Double, Double)? = nil, strat: ApexStrategy? = nil,
        ct: CornerType? = nil, next: Double? = nil
    ) -> TrackSegment {
        TrackSegment(
            id: "seg_brasilia_\(id)",
            layoutId: layoutId,
            ordem: ordem,
            nome: nome,
            tipo: tipo,
            ehTrecho: ehTrecho,
            parcialId: parcial,
            x: x, y: y,
            tNaVolta: t,
            apexReference: apex.map { ApexReference(x: $0.0, y: $0.1) },
            apexStrategy: strat,
            cornerType: ct,
            nextStraightLength: next,
            apexCalibration: ehTrecho ? "DEFAULT" : nil,
            pathStart: nil, pathEnd: nil
        )
    }

    /// Celular que já tem a pista gravada (o seed só INSERE o que falta): devolve a linha com nome e ordem iguais aos
    /// do seed, ou nil se já está igual. NÃO toca geometria, parcial nem regulagem — só o rótulo e o lugar na lista.
    /// Fica no aparelho (como o seed): não entra na fila de envio; a nuvem recebe a lista pela migration dela.
    public static func alinharACasa(_ row: TrackSegmentRow, seed: TrackSegment, agoraMs: Int64) -> TrackSegmentRow? {
        guard row.id == seed.id, row.nome != seed.nome || row.ordem != seed.ordem else { return nil }
        var r = row
        r.nome = seed.nome
        r.ordem = seed.ordem
        r.updatedAt = agoraMs
        return r
    }

    /// Track + Layout + Segments completos prontos pra usar.
    public static func make() -> (track: Track, layout: TrackLayout, segments: [TrackSegment]) {
        let track = Track(
            id: "e8335412-3312-54fe-b634-db2d02c7fa81",
            nome: "Autódromo Internacional Nelson Piquet",
            apelido: "Brasília",
            pais: "BR",
            cidade: "Brasília",
            extensaoMetros: 5476,
            numeroCurvas: 8,
            sentido: "anti-horário",
            imagemFundo: "assets/pistas/brasilia.png",
            viewBox: viewBox,
            svgPath: svgPath,
            linhaChegada: linhaChegada,
            geoAncoras: geoAncoras,
            lapRefSeg: lapTimeSec
        )
        let layout = TrackLayout(
            id: "lay_brasilia_principal",
            trackId: track.id,
            nome: "Principal",
            linhaChegada: linhaChegada,
            parciais: parciais
        )
        let segs = segments(layoutId: layout.id)
        return (track, layout, segs)
    }
}
