// TelaEquipamentos.swift — visão EQUIPAMENTOS do app da Apple TV (Flávio, 21/11/2026: «crie uma aba [...] mostrando o status
// dos equipamentos que temos instalados [...] faça um 3D ultra avançado com o desenho do celta»; regra dele de 11/11: o que muda
// na TV vale no navegador E no app).
// Esta tela SÓ DESENHA. O status de cada equipamento vem pronto do cérebro (P1TV.equipamentos → pacoteEquipamentos de
// web/command-box/cerebro/cerebro-tv-equipamentos.js, a MESMA casa da TV do navegador). O carro vem pronto de
// Resources/celta/celta-3d.json + .bin, gerados por tools/exportar-celta.mjs do MESMO web/command-box/celta-3d.js; câmeras,
// camadas, cores e medidas do desenho também saem de lá (web/command-box/equipamentos-3d.js: VISTAS, CAMADAS, CORES, DESENHO).
// O desenho segue a tela do navegador (equipamentos-3d.js): pontos de status que pulsam, linhas do caminho do dado até o
// «canal ao vivo», força G no chão, raio-X, placas em volta do carro, lista à direita e cartão do equipamento escolhido.
// Placas (22/11, «organizar as placas para em qualquer visão elas não atrapalharem»): a conta é a MESMA da web
// (web/command-box/placas-equipamentos.js), chamada pela porta P1TV.arrumarPlacas do cérebro empacotado; o carro na tela
// sai do contorno do índice (celta.contorno). Escolher um equipamento deixa a linha e o alvo dele fortes e esmaece os outros.
// Movimento SÓ com dado: as rodas giram e o ponto da força G deixa rastro só enquanto o ponto do GPS anda (tPonto).
// No controle remoto: botões de vista e de camada em cima do carro, lista à direita (apertar = a câmera voa até o equipamento).

import SwiftUI
import SceneKit
import UIKit
import simd

// MARK: - o Celta exportado (Resources/celta/celta-3d.json)

struct IndiceCelta: Decodable {
    struct Binario: Decodable { let arquivo: String; let floats: Int; let indices: Int; let bytes: Int }
    struct Parte: Decodable {
        let grupo: String; let material: String; let camada: String
        let vertices: Int; let triangulos: Int
        let pos: Int; let nor: Int; let uv: Int?; let cor: Int?; let idx: Int
    }
    struct Material: Decodable {
        let cor: [Double]; let metal: Double; let rugosidade: Double
        let emissiva: [Double]; let intensidade: Double; let opacidade: Double; let verniz: Double
        let textura: String?; let texturaEmissiva: Bool?; let pintura: Bool?; let corPorVertice: Bool?
    }
    struct Roda: Decodable { let x: Double; let y: Double; let z: Double; let lado: Double }
    struct Medidas: Decodable { let rodaR: Double }
    struct Vista: Decodable { let id: String; let nome: String; let pos: [Double]; let alvo: [Double]; let raioX: Bool? }
    /// fixa (22/11, Flávio: «força g sempre ativada»): sempre ligada e sem botão — o mesmo CAMADAS da web.
    struct Camada: Decodable { let id: String; let nome: String; let inicial: Bool; let fixa: Bool? }
    struct Desenho: Decodable { let gRaio: Double; let centro: [Double]; let noCanal: [Double]; let fov: Double; let aspectoRef: Double }
    /// RAIOX de celta-3d.js (21/11: o carro é SEMPRE raio-X): casca = contorno aceso da lataria; o resto = quanto se vê por baixo.
    struct RaioX: Decodable {
        let casca: String; let base: Double; let borda: Double; let expoente: Double
        let pintura: Double; let vidro: Double; let escuro: Double; let luzes: Double
    }
    let binario: Binario
    let partes: [Parte]
    let materiais: [String: Material]
    let rodas: [Roda]
    let medidas: Medidas
    let vistas: [Vista]
    let camadas: [Camada]
    let cores: [String: [Double]]
    let nomeEstado: [String: String]
    let desenho: Desenho
    let raioX: RaioX
    /// 22/11: os pontos de FORA do carro (celta.contorno da web, espaço do grupo) — projetados, dão o retângulo do carro na tela.
    let contorno: [[Double]]?
}

/// Pontos que ele ajustou na TV web (modo AJUSTAR, 21/11) — o MESMO arquivo web/command-box/layout-equipamentos.json,
/// levado como recurso (project.yml). Metros no espaço do carro. Sem arquivo ou fora do formato = desenho original.
/// 22/11: as PLACAS não vêm mais daqui (placa fixa no espaço do carro caía em cima dele nas outras vistas): a posição de cada
/// placa é a conta automática (P1TV.arrumarPlacas); a chave «placas» do arquivo é ignorada.
struct LayoutEquipamentos: Decodable {
    let pontos: [String: [[Double]]]
    static func carregar() -> LayoutEquipamentos? {
        guard let u = Bundle.main.url(forResource: "layout-equipamentos", withExtension: "json"),
              let l = try? JSONDecoder().decode(LayoutEquipamentos.self, from: Data(contentsOf: u)) else { return nil }
        let xyz = { (v: [Double]) in v.count == 3 && v.allSatisfy { $0.isFinite && abs($0) <= 6 } }
        guard l.pontos.values.allSatisfy({ !$0.isEmpty && $0.count <= 8 && $0.allSatisfy(xyz) }) else { return nil }
        return l
    }
}

// MARK: - cores da tela (CSS_COR de equipamentos-3d.js)

enum CorEq {
    static let fundo = Color(red: 2 / 255, green: 3 / 255, blue: 10 / 255)
    static let ouro1 = Color(red: 0xF0 / 255, green: 0xDC / 255, blue: 0xA0 / 255)
    static let ouro3 = Color(red: 0xC9 / 255, green: 0xA9 / 255, blue: 0x61 / 255)
    static func estado(_ e: String) -> Color {
        switch e {
        case "ok": return Color(red: 0x6B / 255, green: 0xCF / 255, blue: 0x6B / 255)
        case "parado": return Color(red: 1, green: 0xB3 / 255, blue: 0x47 / 255)
        case "aguardando": return Cor.texto1.opacity(0.62)
        default: return Cor.texto1.opacity(0.32)
        }
    }
}

private func v3(_ a: [Double]) -> SIMD3<Float> { SIMD3(Float(a[0]), Float(a[1]), Float(a[2])) }

// MARK: - o diretor: monta a cena uma vez e mexe nela a cada quadro (thread principal, CADisplayLink)

@MainActor
final class DiretorEquipamentos: ObservableObject {
    static let compartilhado = DiretorEquipamentos()

    // o que a tela SwiftUI desenha por cima do 3D
    @Published private(set) var projetados: [String: [CGPoint?]] = [:]   // cada ponto de cada equipamento, em pontos da vista 3D
    /// onde cada placa está agora (pontos da vista 3D), já deslizando até o lugar da conta (22/11)
    @Published private(set) var placas: [String: CGRect] = [:]
    @Published private(set) var sel: String?
    @Published private(set) var filtro: String?
    @Published private(set) var vista: String? = "3d"
    @Published private(set) var camadas: [String: Bool] = [:]
    @Published private(set) var forcaG: (gl: Double, ga: Double)? = nil
    @Published private(set) var erro: String?
    private(set) var indice: IndiceCelta?

    let cena = SCNScene()
    let camNo = SCNNode()
    private let grupo = SCNNode(), corpo = SCNNode()
    private var rodas: [(gira: SCNNode, lado: Float)] = []
    private var materiais: [String: SCNMaterial] = [:]
    private var opacidadeBase: [String: CGFloat] = [:]
    private var lataria: [SCNNode] = []
    private var casca: [SCNNode] = []
    private var nosPorMaterial: [String: [SCNNode]] = [:]
    private let layout = LayoutEquipamentos.carregar()
    /// pontos de FORA do carro (índice: contorno; sem ele, os 8 cantos da caixa) — o carro na tela
    private var pontosDeFora: [SCNVector3] = []

    // placas (22/11): a conta é do cérebro (P1TV.arrumarPlacas = web/command-box/placas-equipamentos.js); o ModeloTV liga
    // `arrumador` quando o cérebro sobe. A tela informa o tamanho do palco, a escala e o que a placa não pode cobrir.
    static var arrumador: ((String) -> String?)?
    private var palcoTam = CGSize.zero, palcoK: CGFloat = 1, palcoEvitar: [CGRect] = []
    private var ladosAnt: [String: String] = [:]
    private var desliza: [String: CGPoint] = [:]
    private var ultimoArranjo: Double = 0
    /// Prova no simulador: o arranjo do último quadro (modo, placas, encostadas, sobre o carro, fora do palco, sobre barra/cartão).
    private(set) var provaPlacas = ""

    // força G, nó do canal, pontos e fluxo
    private let gGrupo = SCNNode(), gPonto = SCNNode(), gNucleo = SCNNode(), gRastro = SCNNode()
    private var rastro: [SIMD3<Float>] = []
    private let noGrupo = SCNNode(), noNucleo = SCNNode(), noBrilho = SCNNode()
    private let pontosGrupo = SCNNode(), fluxoGrupo = SCNNode()
    private let mira = SCNNode(), miraPlano = SCNNode()
    private struct Marca { let brilho: SCNNode }
    private struct Ponto { var pts: [SIMD3<Float>]; var marcas: [Marca]; var fluxo: Fluxo? }
    private struct Fluxo { var curva: [SIMD3<Float>]; var comprimentos: [Float]; var gotas: [(no: SCNNode, f: Float)] }
    private var pontos: [String: Ponto] = [:]
    private var ordem: [String] = []
    private var tx: [String: CGImage] = [:]
    private var ultimoFluxo = ""
    private var ultimoEstado: [String: String] = [:]
    private var miraEstado = ""   // estado cuja cor a mira do escolhido está mostrando (22/11 20h4x: mira na cor do status)

    // câmera
    private var camPos = SIMD3<Float>(4.3, 2.05, -4.55), camAlvo = SIMD3<Float>(0.05, 0.55, 0)
    private struct Voo { let de: SIMD3<Float>; let para: SIMD3<Float>; let alvoDe: SIMD3<Float>; let alvoPara: SIMD3<Float>; let t0: Double; let ms: Double }
    private var voo: Voo?
    private var raioXAtual: Float = -1
    /// ângulo vertical que está na câmera agora (o diretor é quem põe; o Projetor das placas usa o mesmo)
    private var fovAgora: Double = 60
    /// só na prova (`-equip-prova`): a câmera do quadro anterior, para comparar com o SceneKit
    private var camAnt: (pos: SIMD3<Float>, alvo: SIMD3<Float>, fov: Double)?

    // dado
    private(set) var pacote: Equipamentos?
    private var ritmo = (tPonto: Double?.none, parede: 0.0, valor: 0.0)
    private var angRodas: Float = 0, rolagem: Float = 0, arfagem: Float = 0
    private var gPos = SIMD3<Float>(0, 0.06, 0)

    // laço
    private weak var vista3d: SCNView?
    private var relogio: CADisplayLink?
    private var ultimoT: Double = 0
    private var quadros = 0
    /// Prova no simulador: quadros desenhados desde que a visão abriu e o ângulo acumulado das rodas.
    var estadoProva: String { "quadros=\(quadros) rodas=\(String(format: "%.3f", angRodas)) ritmo=\(String(format: "%.2f", ritmo.valor)) raioX=\(String(format: "%.2f", raioXAtual)) \(provaPlacas)" }

    private init() {
        do { try montar() } catch { erro = String(describing: error) }
    }

    // ── recursos ──

    private static func recurso(_ nome: String, _ ext: String) -> URL? {
        Bundle.main.url(forResource: nome, withExtension: ext, subdirectory: "celta") ?? Bundle.main.url(forResource: nome, withExtension: ext)
    }

    /// PNG com os números tomados como LINEARES — a TV do navegador (Three.js r128) usa a textura assim; sem isto o app sairia
    /// mais escuro que a web.
    private static func imagemLinear(_ nome: String) -> CGImage? {
        let partes = nome.split(separator: ".")
        guard partes.count == 2, let url = recurso(String(partes[0]), String(partes[1])),
              let img = UIImage(contentsOfFile: url.path)?.cgImage else { return nil }
        return paraLinear(img)
    }

    /// Arte da pintura (lateral e tampa): a web a DECODIFICA como sRGB no shader (`pow(cLado, 2.2)` em celta-3d.js) — aqui o
    /// SceneKit faz o mesmo com a imagem no espaço sRGB dela. Tomada como linear (até 21/11) o verde saía pastel.
    private static func imagemSrgb(_ nome: String) -> CGImage? {
        let partes = nome.split(separator: ".")
        guard partes.count == 2, let url = recurso(String(partes[0]), String(partes[1])) else { return nil }
        return UIImage(contentsOfFile: url.path)?.cgImage
    }

    private static func paraLinear(_ img: CGImage) -> CGImage {
        guard let cs = CGColorSpace(name: CGColorSpace.linearSRGB) else { return img }
        if img.bitsPerComponent == 8, let c = img.copy(colorSpace: cs) { return c }
        // 21/11 (foto do simulador): imagem fora de 8 bits sRGB (ex.: 16 bits de faixa estendida) não aceitava a troca e voltava
        // como estava — o chão saía quase preto. Redesenha em 8 bits sRGB e só então toma os números como lineares.
        guard let srgb = CGColorSpace(name: CGColorSpace.sRGB),
              let ctx = CGContext(data: nil, width: img.width, height: img.height, bitsPerComponent: 8, bytesPerRow: 0, space: srgb,
                                  bitmapInfo: CGImageAlphaInfo.premultipliedLast.rawValue) else { return img }
        ctx.draw(img, in: CGRect(x: 0, y: 0, width: img.width, height: img.height))
        return ctx.makeImage()?.copy(colorSpace: cs) ?? img
    }

    /// Cor tomada como LINEAR (as cores do Three.js r128 da TV do navegador são assim).
    static func corLinear(_ c: [Double], _ a: Double = 1) -> UIColor {
        guard let cs = CGColorSpace(name: CGColorSpace.extendedLinearSRGB),
              let cg = CGColor(colorSpace: cs, components: [CGFloat(c[0]), CGFloat(c[1]), CGFloat(c[2]), CGFloat(a)]) else {
            return UIColor(red: c[0], green: c[1], blue: c[2], alpha: a)
        }
        return UIColor(cgColor: cg)
    }

    private struct Falha: Error, CustomStringConvertible { let description: String }

    /// Acabamento de cor da TV do navegador (21/11, foto do simulador: sem ele o verde saía pastel e o amarelo estourado).
    /// É a ACESFilmicToneMapping do three r128 (vendor/three/three.min.js) com toneMappingExposure 1,05, aplicada em cada
    /// material como o Three faz; por isso a câmera NÃO usa o HDR do SceneKit (seria um segundo acabamento por cima).
    static let curvaDaWeb = """
    #pragma body
    float3 cw = max(_output.color.rgb, float3(0.0)) * (1.05 / 0.6);
    cw = float3x3(float3(0.59719, 0.07600, 0.02840), float3(0.35458, 0.90834, 0.13383), float3(0.04823, 0.01566, 0.83777)) * cw;
    cw = (cw * (cw + 0.0245786) - 0.000090537) / (cw * (0.983729 * cw + 0.4329510) + 0.238081);
    cw = float3x3(float3(1.60475, -0.10208, -0.00327), float3(-0.53108, 1.10813, -0.07276), float3(-0.07367, -0.00605, 1.07602)) * cw;
    _output.color.rgb = clamp(cw, 0.0, 1.0);
    """

    @discardableResult
    static func comCurva(_ m: SCNMaterial) -> SCNMaterial {
        m.shaderModifiers = [.fragment: curvaDaWeb]
        return m
    }

    /// Casca do raio-X: brilho que cresce na borda, a = (base + borda·(1 − |n·v|)^expoente), somado à cena (o shader da web).
    /// Cor dada LINEAR: o SceneKit converte para sRGB na saída, e a web escreve a cor direto (ShaderMaterial sem conversão).
    static func materialCasca(_ r: IndiceCelta.RaioX) -> SCNMaterial {
        let m = SCNMaterial()
        m.lightingModel = .constant
        m.diffuse.contents = UIColor.black
        m.writesToDepthBuffer = false
        m.blendMode = .add
        let h = r.casca.dropFirst()
        let c = stride(from: 0, to: 6, by: 2).map { i -> Double in
            let ini = h.index(h.startIndex, offsetBy: i)
            return Double(Int(h[ini..<h.index(ini, offsetBy: 2)], radix: 16) ?? 0) / 255
        }
        let lin = c.map { $0 <= 0.04045 ? $0 / 12.92 : pow(($0 + 0.055) / 1.055, 2.4) }   // sRGB do índice → linear
        let f = { (x: Double) in String(format: "%.5f", x) }
        m.shaderModifiers = [.fragment: """
        float r = pow(1.0 - abs(dot(normalize(_surface.normal), normalize(_surface.view))), \(f(r.expoente)));
        float a = \(f(r.base)) + \(f(r.borda)) * r;
        _output.color = float4(float3(\(f(lin[0])), \(f(lin[1])), \(f(lin[2]))) * a, a);
        """]
        return m
    }

    // ── montagem ──

    private func montar() throws {
        guard let urlJ = Self.recurso("celta-3d", "json"), let urlB = Self.recurso("celta-3d", "bin") else {
            throw Falha(description: "o app não trouxe o desenho do Celta (Resources/celta)")
        }
        let ind = try JSONDecoder().decode(IndiceCelta.self, from: Data(contentsOf: urlJ))
        let bin = try Data(contentsOf: urlB)
        guard bin.count == ind.binario.bytes else { throw Falha(description: "celta-3d.bin com \(bin.count) bytes, o índice diz \(ind.binario.bytes)") }
        indice = ind
        for c in ind.camadas { camadas[c.id] = c.fixa == true ? true : c.inicial }

        for (nome, m) in ind.materiais { materiais[nome] = material(m); opacidadeBase[nome] = CGFloat(m.opacidade) }
        let baseIdx = ind.binario.floats * 4
        func fatia(_ ini: Int, _ n: Int) -> Data { bin.subdata(in: (ini * 4)..<((ini + n) * 4)) }
        var porGrupo: [String: [SCNNode]] = [:]
        for p in ind.partes {
            var fontes = [
                SCNGeometrySource(data: fatia(p.pos, p.vertices * 3), semantic: .vertex, vectorCount: p.vertices, usesFloatComponents: true,
                                  componentsPerVector: 3, bytesPerComponent: 4, dataOffset: 0, dataStride: 12),
                SCNGeometrySource(data: fatia(p.nor, p.vertices * 3), semantic: .normal, vectorCount: p.vertices, usesFloatComponents: true,
                                  componentsPerVector: 3, bytesPerComponent: 4, dataOffset: 0, dataStride: 12),
            ]
            if let uv = p.uv {
                fontes.append(SCNGeometrySource(data: fatia(uv, p.vertices * 2), semantic: .texcoord, vectorCount: p.vertices, usesFloatComponents: true,
                                                componentsPerVector: 2, bytesPerComponent: 4, dataOffset: 0, dataStride: 8))
            }
            if let cor = p.cor {
                fontes.append(SCNGeometrySource(data: fatia(cor, p.vertices * 3), semantic: .color, vectorCount: p.vertices, usesFloatComponents: true,
                                                componentsPerVector: 3, bytesPerComponent: 4, dataOffset: 0, dataStride: 12))
            }
            let idx = bin.subdata(in: (baseIdx + p.idx * 4)..<(baseIdx + (p.idx + p.triangulos * 3) * 4))
            let el = SCNGeometryElement(data: idx, primitiveType: .triangles, primitiveCount: p.triangulos, bytesPerIndex: 4)
            let geo = SCNGeometry(sources: fontes, elements: [el])
            if let m = materiais[p.material] { geo.materials = [m] }
            let no = SCNNode(geometry: geo)
            no.name = p.material + "·" + p.camada
            porGrupo[p.grupo, default: []].append(no)
            nosPorMaterial[p.material, default: []].append(no)
            if p.camada == "lataria" { lataria.append(no) }
        }
        cena.rootNode.addChildNode(grupo)
        grupo.addChildNode(corpo)
        for n in porGrupo["corpo"] ?? [] { corpo.addChildNode(n) }
        for r in ind.rodas {
            let rn = SCNNode()
            rn.simdPosition = SIMD3(Float(r.x), Float(r.y), Float(r.z))
            if r.lado < 0 { rn.eulerAngles.y = .pi }
            let gira = SCNNode()
            rn.addChildNode(gira)
            for n in porGrupo["rodaGira"] ?? [] { gira.addChildNode(n.clone()) }
            for n in porGrupo["rodaFixa"] ?? [] { rn.addChildNode(n.clone()) }
            grupo.addChildNode(rn)
            rodas.append((gira, Float(r.lado)))
        }
        let (mn, mx) = grupo.boundingBox
        // casca do raio-X: a MESMA lataria, só o contorno aceso (RAIOX), somada à cena por cima — como a web (celta-3d.js)
        let fantasma = Self.materialCasca(ind.raioX)
        for n in lataria {
            guard let g = n.geometry?.copy() as? SCNGeometry else { continue }
            g.materials = [fantasma]
            let c = SCNNode(geometry: g)
            c.name = "casca"
            c.renderingOrder = 3
            c.castsShadow = false
            corpo.addChildNode(c)
            casca.append(c)
        }
        pontosDeFora = (ind.contorno ?? []).filter { $0.count == 3 }.map { SCNVector3(Float($0[0]), Float($0[1]), Float($0[2])) }
        if pontosDeFora.isEmpty { for x in [mn.x, mx.x] { for y in [mn.y, mx.y] { for z in [mn.z, mx.z] { pontosDeFora.append(SCNVector3(x, y, z)) } } } }

        texturas()
        luzes()
        chao()
        forcaGNoChao(ind.desenho.gRaio)
        noDoCanal(v3(ind.desenho.noCanal))
        corpo.addChildNode(pontosGrupo)
        corpo.addChildNode(fluxoGrupo)
        mira.constraints = [SCNBillboardConstraint()]
        // a cor da mira acompanha o status do escolhido (quadro(): miraEstado); nasce na cor de «aguardando dado»
        miraPlano.geometry = plano(tx["mira"], cor: Self.corLinear(ind.cores["aguardando"] ?? [0.6, 0.64, 0.68]), aditivo: false, ordem: 30)
        miraEstado = "aguardando"
        mira.addChildNode(miraPlano)
        mira.isHidden = true
        pontosGrupo.addChildNode(mira)

        let cam = SCNCamera()
        cam.fieldOfView = CGFloat(ind.desenho.fov)
        fovAgora = ind.desenho.fov
        cam.projectionDirection = .vertical
        cam.zNear = Double(Projetor.zNear)   // 22/11: a mesma câmera que o Projetor usa para as placas (fonte única)
        cam.zFar = Double(Projetor.zFar)
        cam.wantsHDR = false   // o acabamento é a curva da web, material a material (curvaDaWeb)
        // sem bloom (21/11, foto do simulador): a web não tem, e ele lavava o amarelo da pintura e inflava o halo do nó do canal
        camNo.camera = cam
        cena.rootNode.addChildNode(camNo)
        irVista("3d", imediato: true)
        // raio-X aplicado ANTES do 1º desenho (21/11, foto app-rx-1p.png: aplicado só no quadro, o carro saiu opaco e sem casca)
        raioXAtual = 1
        aplicarRaioX(1)
    }

    private func material(_ m: IndiceCelta.Material) -> SCNMaterial {
        let s = SCNMaterial()
        s.lightingModel = .physicallyBased
        s.diffuse.contents = Self.corLinear(m.cor)
        s.metalness.contents = NSNumber(value: m.metal)
        s.roughness.contents = NSNumber(value: m.rugosidade)
        if m.emissiva.contains(where: { $0 > 0 }) { s.emission.contents = Self.corLinear(m.emissiva.map { min(1, $0 * m.intensidade) }) }
        if m.verniz > 0 { s.clearCoat.contents = NSNumber(value: m.verniz); s.clearCoatRoughness.contents = NSNumber(value: 0.07) }
        if let t = m.textura, let img = m.pintura == true ? Self.imagemSrgb(t) : Self.imagemLinear(t) {
            if m.texturaEmissiva == true {
                s.diffuse.contents = UIColor.black
                s.emission.contents = img
                s.emission.intensity = 0.9
            } else {
                s.diffuse.contents = img
                s.diffuse.wrapS = .clamp
                s.diffuse.wrapT = .clamp
            }
        }
        if m.corPorVertice == true { s.diffuse.contents = UIColor.white }
        if m.opacidade < 1 {
            s.transparency = CGFloat(m.opacidade)
            s.blendMode = .alpha
            s.writesToDepthBuffer = false
        }
        return Self.comCurva(s)
    }

    // ── texturas desenhadas (as de equipamentos-3d.js: brilho, ponto, anel, mira, chão, letreiros) ──

    private func desenhar(_ w: Int, _ h: Int, _ f: (CGContext) -> Void) -> CGImage? {
        let fmt = UIGraphicsImageRendererFormat()
        fmt.scale = 1
        fmt.opaque = false
        fmt.preferredRange = .standard
        let img = UIGraphicsImageRenderer(size: CGSize(width: w, height: h), format: fmt).image { f($0.cgContext) }
        return img.cgImage.map { Self.paraLinear($0) }
    }

    private func texturas() {
        let rgb = CGColorSpaceCreateDeviceRGB()
        tx["brilho"] = desenhar(128, 128) { c in
            let cores = [UIColor(white: 1, alpha: 1).cgColor, UIColor(white: 1, alpha: 0.75).cgColor,
                         UIColor(white: 1, alpha: 0.18).cgColor, UIColor(white: 1, alpha: 0).cgColor] as CFArray
            if let g = CGGradient(colorsSpace: rgb, colors: cores, locations: [0, 0.18, 0.45, 1]) {
                c.drawRadialGradient(g, startCenter: CGPoint(x: 64, y: 64), startRadius: 0, endCenter: CGPoint(x: 64, y: 64), endRadius: 64, options: [])
            }
        }
        tx["ponto"] = desenhar(128, 128) { c in
            c.addEllipse(in: CGRect(x: 24, y: 24, width: 80, height: 80))
            c.setFillColor(UIColor.white.cgColor); c.fillPath()
            c.addEllipse(in: CGRect(x: 24, y: 24, width: 80, height: 80))
            c.setLineWidth(12); c.setStrokeColor(UIColor(white: 0, alpha: 0.55).cgColor); c.strokePath()
        }
        tx["anel"] = desenhar(128, 128) { c in
            c.addEllipse(in: CGRect(x: 20, y: 20, width: 88, height: 88))
            c.setLineWidth(14); c.setStrokeColor(UIColor.white.cgColor); c.strokePath()
        }
        tx["mira"] = desenhar(128, 128) { c in
            c.setLineWidth(6); c.setStrokeColor(UIColor.white.cgColor)
            c.addEllipse(in: CGRect(x: 12, y: 12, width: 104, height: 104)); c.strokePath()
            for a in 0..<4 {
                let r = CGFloat(a) * .pi / 2
                c.move(to: CGPoint(x: 64 + cos(r) * 40, y: 64 + sin(r) * 40))
                c.addLine(to: CGPoint(x: 64 + cos(r) * 62, y: 64 + sin(r) * 62))
                c.strokePath()
            }
        }
        tx["chao"] = desenhar(1024, 1024) { c in
            let cores = [UIColor(red: 26 / 255, green: 34 / 255, blue: 48 / 255, alpha: 0.95).cgColor,
                         UIColor(red: 12 / 255, green: 17 / 255, blue: 26 / 255, alpha: 0.85).cgColor,
                         UIColor(red: 2 / 255, green: 3 / 255, blue: 10 / 255, alpha: 0).cgColor] as CFArray
            if let g = CGGradient(colorsSpace: rgb, colors: cores, locations: [0, 0.55, 1]) {
                c.drawRadialGradient(g, startCenter: CGPoint(x: 512, y: 512), startRadius: 40, endCenter: CGPoint(x: 512, y: 512), endRadius: 512, options: [])
            }
            c.setStrokeColor(UIColor(red: 212 / 255, green: 175 / 255, blue: 55 / 255, alpha: 0.07).cgColor)
            c.setLineWidth(1.2)
            var i: CGFloat = 0
            while i <= 1024 {
                c.move(to: CGPoint(x: i, y: 0)); c.addLine(to: CGPoint(x: i, y: 1024))
                c.move(to: CGPoint(x: 0, y: i)); c.addLine(to: CGPoint(x: 1024, y: i))
                i += 1024 / 32
            }
            c.strokePath()
            // a borda some (destination-out do navegador): apaga de 300 a 512 de raio
            c.setBlendMode(.destinationOut)
            let apaga = [UIColor(white: 0, alpha: 0).cgColor, UIColor(white: 0, alpha: 1).cgColor] as CFArray
            if let g = CGGradient(colorsSpace: rgb, colors: apaga, locations: [0, 1]) {
                c.drawRadialGradient(g, startCenter: CGPoint(x: 512, y: 512), startRadius: 300, endCenter: CGPoint(x: 512, y: 512), endRadius: 512, options: [.drawsAfterEndLocation])
            }
        }
    }

    private func letreiro(_ texto: String, _ cor: UIColor, largura: Int) -> CGImage? {
        desenhar(largura, 64) { c in
            let p = NSMutableParagraphStyle(); p.alignment = .center
            let a: [NSAttributedString.Key: Any] = [.font: UIFont.systemFont(ofSize: 34, weight: .semibold), .foregroundColor: cor, .paragraphStyle: p]
            UIGraphicsPushContext(c)
            (texto as NSString).draw(in: CGRect(x: 0, y: 12, width: CGFloat(largura), height: 44), withAttributes: a)
            UIGraphicsPopContext()
        }
    }

    /// Plano de sprite (sempre de frente para a câmera quando o nó tem a restrição de billboard), sem luz, por cima do carro.
    private func plano(_ img: CGImage?, cor: UIColor, aditivo: Bool, ordem: Int, w: CGFloat = 1, h: CGFloat = 1, profundidade: Bool = false) -> SCNGeometry {
        let g = SCNPlane(width: w, height: h)
        let m = SCNMaterial()
        m.lightingModel = .constant
        m.diffuse.contents = img
        m.multiply.contents = cor
        m.isDoubleSided = true
        m.readsFromDepthBuffer = profundidade
        m.writesToDepthBuffer = false
        m.blendMode = aditivo ? .add : .alpha
        g.materials = [Self.comCurva(m)]
        return g
    }

    private func sprite(_ img: CGImage?, cor: UIColor, aditivo: Bool, ordem: Int, escala: Float) -> SCNNode {
        let n = SCNNode(geometry: plano(img, cor: cor, aditivo: aditivo, ordem: ordem))
        n.renderingOrder = ordem
        n.constraints = [SCNBillboardConstraint()]
        n.simdScale = SIMD3(repeating: escala)
        n.castsShadow = false
        return n
    }

    // ── luz, chão, força G, nó do canal ──

    private func luzes() {
        // ambiente de estúdio (ambienteEstudio da web): sala escura com caixas de luz, para os metais refletirem algo
        let env = desenhar(1024, 512) { c in
            c.setFillColor(UIColor(red: 6 / 255, green: 8 / 255, blue: 12 / 255, alpha: 1).cgColor)
            c.fill(CGRect(x: 0, y: 0, width: 1024, height: 512))
            func caixa(_ r: CGRect, _ k: CGFloat, _ cor: UIColor = .white) {
                var red: CGFloat = 1, gr: CGFloat = 1, bl: CGFloat = 1, al: CGFloat = 1
                cor.getRed(&red, green: &gr, blue: &bl, alpha: &al)
                c.setFillColor(UIColor(red: min(1, red * k), green: min(1, gr * k), blue: min(1, bl * k), alpha: 1).cgColor)
                c.fill(r)
            }
            caixa(CGRect(x: 0, y: 0, width: 1024, height: 70), 1)                         // teto (12 × 3,2 a 9 m)
            caixa(CGRect(x: 200, y: 170, width: 110, height: 90), 0.85)                  // lado +x
            caixa(CGRect(x: 714, y: 170, width: 110, height: 90), 0.6)                   // lado −x
            caixa(CGRect(x: 0, y: 200, width: 90, height: 40), 0.75)                     // frente/trás
            caixa(CGRect(x: 934, y: 200, width: 90, height: 40), 0.75)
            caixa(CGRect(x: 467, y: 200, width: 90, height: 40), 0.75)
            caixa(CGRect(x: 600, y: 120, width: 70, height: 70), 0.65, UIColor(red: 1, green: 0.835, blue: 0.54, alpha: 1))   // quente
        }
        cena.lightingEnvironment.contents = env
        cena.lightingEnvironment.intensity = 1.6

        let amb = SCNNode(); amb.light = SCNLight()
        amb.light!.type = .ambient
        amb.light!.color = Self.corLinear([0.776, 0.847, 1.0])
        amb.light!.intensity = 260
        cena.rootNode.addChildNode(amb)

        let sol = SCNNode(); let l = SCNLight()
        l.type = .directional
        l.intensity = 1900
        l.castsShadow = true
        l.shadowMode = .deferred
        l.shadowColor = UIColor(white: 0, alpha: 0.55)
        l.shadowRadius = 4
        l.shadowSampleCount = 8
        l.shadowMapSize = CGSize(width: 2048, height: 2048)
        l.orthographicScale = 4
        l.zNear = 1
        l.zFar = 20
        sol.light = l
        sol.simdPosition = SIMD3(3.5, 7.5, 2.6)
        sol.simdLook(at: SIMD3(0, 0, 0))
        cena.rootNode.addChildNode(sol)
        for (pos, cor, k) in [(SIMD3<Float>(-5, 2.6, -4.5), [0.831, 0.686, 0.216], CGFloat(1000)), (SIMD3<Float>(-3, 2, 5.5), [0.435, 0.659, 1.0], CGFloat(520))] {
            let n = SCNNode(); let c = SCNLight()
            c.type = .directional; c.color = Self.corLinear(cor); c.intensity = k
            n.light = c; n.simdPosition = pos; n.simdLook(at: .zero)
            cena.rootNode.addChildNode(n)
        }
    }

    private func chao() {
        // 21/11 (foto do simulador): o plano da sombra (12 × 12, logo acima) grava profundidade e o piso, 2 mm abaixo, perdia o teste —
        // só se via o piso além de 6 m. Ele vai PRIMEIRO, sem ler profundidade: tudo o que vem depois (sombra, carro) fica por cima.
        let deco = SCNNode(geometry: plano(tx["chao"], cor: .white, aditivo: false, ordem: 0, w: 18, h: 18, profundidade: false))
        deco.eulerAngles.x = -.pi / 2
        deco.position.y = -0.001
        deco.castsShadow = false
        deco.renderingOrder = -10
        cena.rootNode.addChildNode(deco)
        let g = SCNPlane(width: 12, height: 12)
        let m = SCNMaterial(); m.lightingModel = .shadowOnly
        g.materials = [m]
        let sombra = SCNNode(geometry: g)
        sombra.eulerAngles.x = -.pi / 2
        sombra.position.y = 0.001
        sombra.castsShadow = false
        cena.rootNode.addChildNode(sombra)
    }

    /// Linhas (pares de pontos) num nó só, cor sem luz.
    private func linhas(_ pares: [SIMD3<Float>], cor: UIColor, opacidade: CGFloat) -> SCNGeometry {
        let fonte = SCNGeometrySource(vertices: pares.map { SCNVector3($0.x, $0.y, $0.z) })
        let idx = (0..<pares.count).map { Int32($0) }
        let el = SCNGeometryElement(indices: idx, primitiveType: .line)
        let g = SCNGeometry(sources: [fonte], elements: [el])
        let m = SCNMaterial()
        m.lightingModel = .constant
        m.diffuse.contents = cor
        m.transparency = opacidade
        m.blendMode = .alpha
        m.writesToDepthBuffer = false
        g.materials = [Self.comCurva(m)]
        return g
    }

    private func forcaGNoChao(_ gRaio: Double) {
        let R = Float(gRaio)
        gGrupo.position.y = 0.006
        cena.rootNode.addChildNode(gGrupo)
        let ouro = Self.corLinear([0.831, 0.686, 0.216])
        for (r, a) in [(Float(0.5), CGFloat(0.10)), (1.0, 0.30), (1.5, 0.10)] {
            var pares: [SIMD3<Float>] = []
            for i in 0..<128 {
                let t0 = Float(i) / 128 * 2 * .pi, t1 = Float(i + 1) / 128 * 2 * .pi
                pares.append(SIMD3(cos(t0) * r * R, 0, sin(t0) * r * R))
                pares.append(SIMD3(cos(t1) * r * R, 0, sin(t1) * r * R))
            }
            let n = SCNNode(geometry: linhas(pares, cor: ouro, opacidade: a)); n.castsShadow = false
            gGrupo.addChildNode(n)
        }
        for (txt, x, z, cor) in [("ACEL", 1.0 * R + 0.35, Float(0), UIColor(red: 63 / 255, green: 224 / 255, blue: 140 / 255, alpha: 0.85)),
                                 ("FREIO", -1.0 * R - 0.35, 0, UIColor(red: 1, green: 90 / 255, blue: 78 / 255, alpha: 0.85)),
                                 ("1 G", 0, 1.0 * R + 0.3, UIColor(red: 212 / 255, green: 175 / 255, blue: 55 / 255, alpha: 0.8))] {
            let n = SCNNode(geometry: plano(letreiro(txt, cor, largura: 256), cor: .white, aditivo: false, ordem: 1, w: 0.8, h: 0.2, profundidade: true))
            n.eulerAngles = SCNVector3(-Float.pi / 2, 0, x > 0.1 ? .pi / 2 : x < -0.1 ? -.pi / 2 : 0)
            n.simdPosition = SIMD3(x, 0, z)
            n.castsShadow = false
            gGrupo.addChildNode(n)
        }
        let p = sprite(tx["brilho"], cor: Self.corLinear([1, 0.231, 0.188]), aditivo: true, ordem: 12, escala: 0.55)
        gPonto.addChildNode(p)
        gGrupo.addChildNode(gPonto)
        let s = SCNSphere(radius: 0.06); s.segmentCount = 20
        let m = SCNMaterial(); m.lightingModel = .constant; m.diffuse.contents = UIColor.white
        s.materials = [Self.comCurva(m)]
        gNucleo.geometry = s
        gNucleo.castsShadow = false
        gGrupo.addChildNode(gNucleo)
        gRastro.castsShadow = false
        gGrupo.addChildNode(gRastro)
    }

    private func noDoCanal(_ p: SIMD3<Float>) {
        noGrupo.simdPosition = p
        cena.rootNode.addChildNode(noGrupo)
        // octaedro (OctahedronGeometry 0,075 da web)
        let r: Float = 0.075
        let vs: [SIMD3<Float>] = [SIMD3(r, 0, 0), SIMD3(-r, 0, 0), SIMD3(0, r, 0), SIMD3(0, -r, 0), SIMD3(0, 0, r), SIMD3(0, 0, -r)]
        let faces: [Int32] = [0, 2, 4, 4, 2, 1, 1, 2, 5, 5, 2, 0, 4, 3, 0, 1, 3, 4, 5, 3, 1, 0, 3, 5]
        let geo = SCNGeometry(sources: [SCNGeometrySource(vertices: vs.map { SCNVector3($0.x, $0.y, $0.z) })],
                              elements: [SCNGeometryElement(indices: faces, primitiveType: .triangles)])
        let m = SCNMaterial(); m.lightingModel = .constant; m.diffuse.contents = Self.corLinear([0.831, 0.686, 0.216]); m.isDoubleSided = true
        geo.materials = [Self.comCurva(m)]
        noNucleo.geometry = geo
        noNucleo.castsShadow = false
        noGrupo.addChildNode(noNucleo)
        let b = sprite(tx["brilho"], cor: Self.corLinear([0.831, 0.686, 0.216]), aditivo: true, ordem: 12, escala: 0.6)
        noBrilho.addChildNode(b)
        noGrupo.addChildNode(noBrilho)
        // nome do nó, à direita dele
        let nome = SCNNode()
        nome.constraints = [SCNBillboardConstraint()]
        let pl = SCNNode(geometry: plano(letreiro("CANAL AO VIVO", UIColor(red: 212 / 255, green: 175 / 255, blue: 55 / 255, alpha: 0.9), largura: 512),
                                         cor: .white, aditivo: false, ordem: 13, w: 1.0, h: 0.125))
        pl.position.x = 0.62
        pl.renderingOrder = 13
        nome.addChildNode(pl)
        noGrupo.addChildNode(nome)
    }

    // ── pontos de status e caminho do dado ──

    private func garantirPontos(_ pac: Equipamentos) {
        for it in pac.itens where pontos[it.id] == nil {
            // o lugar que ele ajustou na TV web (layout), se tiver o mesmo número de pontos; senão o do desenho
            let aj = layout?.pontos[it.id]
            let base = aj != nil && aj!.count == it.onde3d.count ? aj! : it.onde3d
            var p = Ponto(pts: base.map { v3($0) }, marcas: [], fluxo: nil)
            for v in p.pts {
                // o brilho 3D pulsa quando transmite; o ALVO nítido é desenhado na tela (RotulosEquipamentos), como na web
                let brilho = sprite(tx["brilho"], cor: .white, aditivo: true, ordem: 20, escala: 0.1)
                brilho.simdPosition = v
                pontosGrupo.addChildNode(brilho)
                p.marcas.append(Marca(brilho: brilho))
            }
            pontos[it.id] = p
            ordem.append(it.id)
        }
    }

    private static let viaFuelTech: Set<String> = ["freio", "acelerador", "mistura", "rpm", "nano"]

    /// Curva Catmull-Rom centrípeta (a CatmullRomCurve3 'centripetal' da web) amostrada em n+1 pontos.
    private static func catmullRom(_ P: [SIMD3<Float>], n: Int) -> [SIMD3<Float>] {
        let k = P.count
        guard k >= 2 else { return P }
        func comp(_ x0: Float, _ x1: Float, _ x2: Float, _ x3: Float, _ dt0: Float, _ dt1: Float, _ dt2: Float, _ w: Float) -> Float {
            var t1 = (x1 - x0) / dt0 - (x2 - x0) / (dt0 + dt1) + (x2 - x1) / dt1
            var t2 = (x2 - x1) / dt1 - (x3 - x1) / (dt1 + dt2) + (x3 - x2) / dt2
            t1 *= dt1; t2 *= dt1
            let c0 = x1, c1 = t1, c2 = -3 * x1 + 3 * x2 - 2 * t1 - t2, c3 = 2 * x1 - 2 * x2 + t1 + t2
            return c0 + c1 * w + c2 * w * w + c3 * w * w * w
        }
        var out: [SIMD3<Float>] = []
        for i in 0...n {
            let t = Float(i) / Float(n)
            let p = Float(k - 1) * t
            var ip = Int(floor(p)), w = p - Float(ip)
            if ip >= k - 1 { ip = k - 2; w = 1 }
            let p1 = P[ip], p2 = P[ip + 1]
            let p0 = ip > 0 ? P[ip - 1] : 2 * P[0] - P[1]
            let p3 = ip + 2 < k ? P[ip + 2] : 2 * P[k - 1] - P[k - 2]
            var dt0 = pow(simd_distance_squared(p0, p1), 0.25), dt1 = pow(simd_distance_squared(p1, p2), 0.25), dt2 = pow(simd_distance_squared(p2, p3), 0.25)
            if dt1 < 1e-4 { dt1 = 1 }
            if dt0 < 1e-4 { dt0 = dt1 }
            if dt2 < 1e-4 { dt2 = dt1 }
            out.append(SIMD3(comp(p0.x, p1.x, p2.x, p3.x, dt0, dt1, dt2, w),
                             comp(p0.y, p1.y, p2.y, p3.y, dt0, dt1, dt2, w),
                             comp(p0.z, p1.z, p2.z, p3.z, dt0, dt1, dt2, w)))
        }
        return out
    }

    private func caminhoDe(_ id: String) -> [SIMD3<Float>]? {
        guard let p = pontos[id], let ind = indice else { return nil }
        let NO = v3(ind.desenho.noCanal)
        let ini = p.pts[0]
        var pts = [ini]
        if Self.viaFuelTech.contains(id), let ft = pontos["ft470"] {
            let m = ft.pts[0]
            pts.append(SIMD3((ini.x + m.x) / 2, max(ini.y, m.y) + 0.12, (ini.z + m.z) / 2))
            pts.append(m)
        }
        let ult = pts[pts.count - 1]
        pts.append(SIMD3(ult.x * 0.6 + NO.x * 0.4, ult.y + 0.75, ult.z * 0.5))
        pts.append(NO)
        return Self.catmullRom(pts, n: 80)
    }

    private func refazerFluxo(_ pac: Equipamentos) {
        for n in fluxoGrupo.childNodes { n.removeFromParentNode() }
        for it in pac.itens {
            guard var p = pontos[it.id] else { continue }
            p.fluxo = nil
            defer { pontos[it.id] = p }
            if it.estado == "fora" { continue }
            guard let curva = caminhoDe(it.id), let ind = indice else { continue }
            var compr: [Float] = [0]
            for i in 1..<curva.count { compr.append(compr[i - 1] + simd_distance(curva[i - 1], curva[i])) }
            let cor = Self.corLinear(ind.cores[it.estado] ?? [1, 1, 1])
            var pares: [SIMD3<Float>] = []
            for i in 1..<curva.count {
                // SEM SINAL = tracejado (traço 0,05 m e vão 0,05 m, como o LineDashedMaterial da web)
                if it.estado == "parado" && Int(floor(compr[i] / 0.05)) % 2 == 1 { continue }
                pares.append(curva[i - 1]); pares.append(curva[i])
            }
            let ativo = it.estado == "ok"
            let linha = SCNNode(geometry: linhas(pares, cor: cor, opacidade: it.estado == "parado" ? 0.55 : ativo ? 0.38 : 0.10))
            linha.renderingOrder = 15
            linha.castsShadow = false
            fluxoGrupo.addChildNode(linha)
            var gotas: [(no: SCNNode, f: Float)] = []
            if ativo {
                for k in 0..<5 {
                    let g = sprite(tx["brilho"], cor: Self.corLinear(ind.cores["ok"] ?? [0.42, 0.81, 0.42]), aditivo: true, ordem: 16, escala: 0.07)
                    fluxoGrupo.addChildNode(g)
                    gotas.append((g, Float(k) / 5))
                }
            }
            p.fluxo = Fluxo(curva: curva, comprimentos: compr, gotas: gotas)
        }
    }

    private static func pontoNa(_ f: Fluxo, _ u: Float) -> SIMD3<Float> {
        guard let total = f.comprimentos.last, total > 0 else { return f.curva.first ?? .zero }
        let alvo = u * total
        var i = 1
        while i < f.comprimentos.count - 1 && f.comprimentos[i] < alvo { i += 1 }
        let a = f.comprimentos[i - 1], b = f.comprimentos[i]
        let w = b > a ? (alvo - a) / (b - a) : 0
        return simd_mix(f.curva[i - 1], f.curva[i], SIMD3(repeating: w))
    }

    // ── câmera ──

    private static func olhar(de eye: SIMD3<Float>, para alvo: SIMD3<Float>) -> simd_float4x4 {
        var z = eye - alvo
        if simd_length_squared(z) == 0 { z.z = 1 }
        z = simd_normalize(z)
        let up = SIMD3<Float>(0, 1, 0)
        var x = simd_cross(up, z)
        if simd_length_squared(x) < 1e-12 { z.z += 0.0001; z = simd_normalize(z); x = simd_cross(up, z) }
        x = simd_normalize(x)
        let y = simd_cross(z, x)
        return simd_float4x4(columns: (SIMD4(x, 0), SIMD4(y, 0), SIMD4(z, 0), SIMD4(eye, 1)))
    }

    private func aplicarCamera() { camNo.simdTransform = Self.olhar(de: camPos, para: camAlvo) }

    private static var agoraMs: Double { CACurrentMediaTime() * 1000 }

    func irVista(_ id: String, imediato: Bool = false) {
        guard let ind = indice, let v = ind.vistas.first(where: { $0.id == id }) ?? ind.vistas.first else { return }
        vista = v.id
        if imediato { camPos = v3(v.pos); camAlvo = v3(v.alvo); voo = nil; aplicarCamera() }
        else { voo = Voo(de: camPos, para: v3(v.pos), alvoDe: camAlvo, alvoPara: v3(v.alvo), t0: Self.agoraMs, ms: 950) }
    }

    private func focar(_ id: String) {
        guard let p = pontos[id], let ind = indice else { return }
        var alvo = p.pts.count > 1 ? p.pts.reduce(SIMD3<Float>.zero, +) / Float(p.pts.count) : p.pts[0]
        let C = v3(ind.desenho.centro)
        var dir = SIMD3<Float>(alvo.x - C.x, 0, alvo.z - C.z)
        if simd_length(dir) < 0.25 { dir = SIMD3(0.6, 0, -0.8) }
        dir = simd_normalize(dir)
        let dist: Float = p.pts.count > 1 ? 4.6 : 1.75
        let pos = alvo + dir * dist + SIMD3(0, p.pts.count > 1 ? 2.2 : 0.9, 0)
        if p.pts.count > 1 { alvo.y = 0.45 }
        voo = Voo(de: camPos, para: pos, alvoDe: camAlvo, alvoPara: alvo, t0: Self.agoraMs, ms: 1050)
        vista = nil
    }

    // ── o que a tela pede ──

    func selecionar(_ id: String) {
        sel = sel == id ? nil : id
        if let s = sel { focar(s) }
    }
    func fechar() { sel = nil }
    func alternarFiltro(_ f: String) { filtro = filtro == f ? nil : f }
    func alternarCamada(_ id: String) {
        if indice?.camadas.first(where: { $0.id == id })?.fixa == true { return }   // fixa: não desliga
        camadas[id] = !(camadas[id] ?? false)
    }

    func mostrar(_ pac: Equipamentos) {
        pacote = pac
        garantirPontos(pac)
        lerRitmo(pac)
        let assinatura = pac.itens.map { $0.id + ":" + $0.estado }.joined(separator: ",")
        if assinatura != ultimoFluxo { refazerFluxo(pac); ultimoFluxo = assinatura }
    }

    private func lerRitmo(_ pac: Equipamentos) {
        let gps = pac.itens.first(where: { $0.id == "gps" })
        let tp = gps?.estado == "ok" ? gps?.tPonto : nil
        let agora = Self.agoraMs
        guard let tp else { ritmo.tPonto = nil; ritmo.valor = 0; return }
        if let ant = ritmo.tPonto, tp != ant, agora > ritmo.parede { ritmo.valor = max(0, min(8, (tp - ant) / (agora - ritmo.parede))) }
        if tp != ritmo.tPonto { ritmo.tPonto = tp; ritmo.parede = agora }
    }

    // ── laço de desenho ──

    func ligar(_ v: SCNView) {
        vista3d = v
        quadros = 0
        ultimoT = 0
        relogio?.invalidate()
        let alvo = Tique(self)
        let dl = CADisplayLink(target: alvo, selector: #selector(Tique.passo(_:)))
        dl.add(to: .main, forMode: .common)
        relogio = dl
    }

    func desligar(_ v: SCNView) {
        guard vista3d === v else { return }
        relogio?.invalidate()
        relogio = nil
        vista3d = nil
    }

    /// Alvo do CADisplayLink (o link segura o alvo com força: o diretor não pode ser o alvo, senão nunca solta).
    private final class Tique: NSObject {
        weak var d: DiretorEquipamentos?
        init(_ d: DiretorEquipamentos) { self.d = d }
        @objc func passo(_ link: CADisplayLink) { MainActor.assumeIsolated { d?.quadro() } }
    }

    private static func ease(_ t: Float) -> Float { t < 0.5 ? 4 * t * t * t : 1 - pow(-2 * t + 2, 3) / 2 }

    private func valor(_ it: Equipamentos.Item?, _ chave: String) -> Double? {
        guard let it, it.estado == "ok" else { return nil }
        return it.valores.first { $0.chave == chave }?.valor
    }

    private func quadro() {
        guard let v = vista3d, let ind = indice else { return }
        let t = Self.agoraMs
        let dt = Float(min(0.1, ultimoT > 0 ? (t - ultimoT) / 1000 : 0.016))
        ultimoT = t
        quadros += 1
        // câmera
        if let vo = voo {
            let f = Float(min(1, (t - vo.t0) / vo.ms)), e = Self.ease(f)
            camPos = simd_mix(vo.de, vo.para, SIMD3(repeating: e))
            camAlvo = simd_mix(vo.alvoDe, vo.alvoPara, SIMD3(repeating: e))
            if f >= 1 { voo = nil }
        } else if camadas["girar"] == true {
            // girar devagar em volta do alvo (autoRotate do OrbitControls, velocidade 0,9: 2π/60·0,9 por segundo)
            let a = 2 * Float.pi / 60 * 0.9 * dt
            let o = camPos - camAlvo
            let r = simd_length(SIMD2(o.x, o.z)), th = atan2(o.x, o.z) - a
            camPos = camAlvo + SIMD3(r * sin(th), o.y, r * cos(th))
            if vista != nil { vista = nil }
        }
        aplicarCamera()
        // ângulo pelo formato do palco (anguloCamera da web): palco mais estreito que aspectoRef abre o ângulo e mantém a largura
        if v.bounds.height > 0, let c = camNo.camera {
            let a = Double(v.bounds.width / v.bounds.height), ref = ind.desenho.aspectoRef, fov = ind.desenho.fov
            let alvo = a >= ref ? fov : 2 * atan(tan(fov * .pi / 360) * (ref / a)) * 180 / .pi
            if abs(fovAgora - alvo) > 0.01 { c.fieldOfView = CGFloat(alvo); fovAgora = alvo }
        }
        // raio-X SEMPRE (21/11: «vamos usar somente com o raio x»)
        if raioXAtual < 1 { raioXAtual = 1; aplicarRaioX(1) }
        // dado ao vivo: rodas, inclinação, força G
        let pac = pacote
        let gps = pac?.itens.first(where: { $0.id == "gps" })
        let acc = pac?.itens.first(where: { $0.id == "acelerometro" })
        let kmh = valor(gps, "kmh")
        let anda = kmh != nil && ritmo.valor > 0 && t - ritmo.parede < 1500
        if anda, let kmh {
            angRodas += Float(kmh / 3.6 / ind.medidas.rodaR) * dt * Float(ritmo.valor)
            for r in rodas { r.gira.eulerAngles.z = -angRodas * r.lado }
        }
        let gl = valor(acc, "gLong"), ga = valor(acc, "gLat")
        let temG = gl != nil && ga != nil && camadas["forcaG"] == true
        let alvoRol: Float = temG ? -Float(max(-1.6, min(1.6, ga!))) * 0.035 : 0
        let alvoArf: Float = temG ? Float(max(-1.6, min(1.6, gl!))) * 0.022 : 0
        rolagem += (alvoRol - rolagem) * min(1, dt * 5)
        arfagem += (alvoArf - arfagem) * min(1, dt * 5)
        corpo.eulerAngles = SCNVector3(rolagem, 0, arfagem)
        gGrupo.isHidden = camadas["forcaG"] != true
        gPonto.isHidden = !temG; gNucleo.isHidden = !temG; gRastro.isHidden = !temG
        if temG, let gl, let ga {
            let R = Float(ind.desenho.gRaio)
            let alvo = SIMD3<Float>(Float(max(-1.6, min(1.6, gl))) * R, 0.06, Float(max(-1.6, min(1.6, ga))) * R)
            gPos = simd_mix(gPos, alvo, SIMD3(repeating: min(1, dt * 10)))
            gNucleo.simdPosition = gPos; gPonto.simdPosition = gPos
            if anda {
                rastro.insert(SIMD3(gPos.x, 0.02, gPos.z), at: 0)
                if rastro.count > 60 { rastro.removeLast() }
                if rastro.count >= 2 {
                    var pares: [SIMD3<Float>] = []
                    for i in 1..<rastro.count { pares.append(rastro[i - 1]); pares.append(rastro[i]) }
                    gRastro.geometry = linhas(pares, cor: .white, opacidade: 0.45)
                }
            }
            if forcaG?.gl != gl || forcaG?.ga != ga { forcaG = (gl: gl, ga: ga) }
        } else if forcaG != nil { forcaG = nil }
        // pontos de status (pulsam quando transmitem)
        let pulso = Float(0.5 + 0.5 * sin(t / 1000 * .pi * 2 * 1.1))
        if let pac {
            for it in pac.itens {
                guard let p = pontos[it.id] else { continue }
                let apagado = filtro != nil && filtro != it.estado
                if ultimoEstado[it.id] != it.estado {
                    ultimoEstado[it.id] = it.estado
                    let cor = Self.corLinear(ind.cores[it.estado] ?? [1, 1, 1])
                    for m in p.marcas { m.brilho.geometry?.firstMaterial?.multiply.contents = cor }
                }
                let base: Float = sel == it.id ? 1.25 : 1
                let b: Float = it.estado == "ok" ? 0.16 + 0.12 * pulso : it.estado == "parado" ? 0.2 * (0.6 + 0.4 * pulso.rounded()) : it.estado == "aguardando" ? 0.09 : 0
                for m in p.marcas {
                    m.brilho.simdScale = SIMD3(repeating: max(0.0001, b * base))
                    m.brilho.opacity = apagado ? 0.08 : it.estado == "aguardando" ? 0.4 : 0.95
                }
            }
        }
        if let s = sel, let p = pontos[s] {
            // a mira do escolhido na cor do status dele (22/11 20h4x), como o alvo e o brilho — nunca dourada
            let e = pac?.itens.first(where: { $0.id == s })?.estado ?? "aguardando"
            if e != miraEstado {
                miraEstado = e
                miraPlano.geometry?.firstMaterial?.multiply.contents = Self.corLinear(ind.cores[e] ?? ind.cores["aguardando"] ?? [0.6, 0.64, 0.68])
            }
            mira.isHidden = false
            mira.simdPosition = p.pts[0]
            mira.simdScale = SIMD3(repeating: 0.17 + 0.03 * pulso)
            miraPlano.eulerAngles.z = Float(t / 1600).truncatingRemainder(dividingBy: 2 * .pi)
        } else { mira.isHidden = true }
        // fluxo
        fluxoGrupo.isHidden = camadas["dados"] != true
        if camadas["dados"] == true, let pac {
            for it in pac.itens {
                guard var p = pontos[it.id], var f = p.fluxo else { continue }
                for k in f.gotas.indices {
                    f.gotas[k].f = (f.gotas[k].f + dt * 0.42).truncatingRemainder(dividingBy: 1)
                    f.gotas[k].no.simdPosition = Self.pontoNa(f, f.gotas[k].f)
                    f.gotas[k].no.opacity = CGFloat(sin(f.gotas[k].f * .pi) * (filtro != nil && filtro != it.estado ? 0.1 : 0.95))
                }
                p.fluxo = f
                pontos[it.id] = p
            }
        }
        noNucleo.eulerAngles.y += dt * 0.8
        noBrilho.simdScale = SIMD3(repeating: 0.5 / 0.6 + 0.12 / 0.6 * pulso)
        // rótulos: onde cada ponto cai na tela (a tela SwiftUI arruma as duas colunas), ~30 vezes por segundo
        // 22/11 item C (painel p1fast-desempenho-appletv-1241): a conta é do Projetor (câmera do próprio diretor), não mais
        // v.projectPoint — que espera a trava do desenho 3D a cada ponto (System Trace na Apple TV: 3.301 ms em 6,9 s)
        if quadros % 2 == 0 {
            let P = Projetor(camera: Self.olhar(de: camPos, para: camAlvo), fovY: fovAgora, tam: v.bounds.size)
            let mundo = corpo.simdWorldTransform
            func tela(_ q: SIMD3<Float>) -> CGPoint? {
                let w = mundo * SIMD4(q, 1)
                return P.tela(SIMD3(w.x, w.y, w.z))
            }
            var novo: [String: [CGPoint?]] = [:]
            for id in ordem {
                guard let p = pontos[id] else { continue }
                novo[id] = p.pts.map(tela)
            }
            projetados = novo
            arrumarPlacas(P, novo, t)
            // prova no simulador: a conta própria × a do SceneKit, nos mesmos pontos, de 2 em 2 s
            if prova != nil && quadros % 120 == 0 {
                compararProjecao(v, P, mundo, anterior: camAnt.map { Projetor(camera: Self.olhar(de: $0.pos, para: $0.alvo), fovY: $0.fov, tam: v.bounds.size) })
            }
        }
        if prova != nil { camAnt = (camPos, camAlvo, fovAgora) }
        if let pr = prova { passoDaProva(pr, t) }
        if let s = selDaProva, indice != nil { selDaProva = nil; sel = s }
    }

    // ── placas (22/11) ──

    /// A tela conta o tamanho do palco, a escala do desenho e o que já está por cima do 3D (barras, cartão/dica, força G).
    func medidasDoPalco(tamanho: CGSize, k: CGFloat, evitar: [CGRect]) { palcoTam = tamanho; palcoK = k; palcoEvitar = evitar }

    /// Tamanho da placa de um equipamento (o texto mais largo: nome curto ou estado) — o mesmo desenho de RotulosEquipamentos.
    static func medirPlaca(curto: String, estado: String, k: CGFloat) -> CGSize {
        let n = (curto as NSString).size(withAttributes: [.font: UIFont.systemFont(ofSize: 11.5 * k, weight: .medium)]).width
        let e = (estado.uppercased() as NSString).size(withAttributes: [.font: UIFont.systemFont(ofSize: 9 * k), .kern: 9 * 0.12 * k]).width
        return CGSize(width: ceil(max(n, e)) + (7 + 9 + 7 + 9) * k + 2, height: ceil(31 * k))
    }

    private struct Arranjo: Decodable {
        struct Placa: Decodable { let x: Double; let y: Double; let w: Double; let h: Double; let lado: String }
        let modo: String
        let placas: [String: Placa]
        let lados: [String: String]
    }

    /// O carro na tela = o retângulo dos pontos de fora projetados (parte do carro atrás da câmera = ele enche a tela).
    private func carroNaTela(_ P: Projetor, _ W: CGFloat, _ H: CGFloat) -> CGRect {
        var x0 = CGFloat.infinity, y0 = CGFloat.infinity, x1 = -CGFloat.infinity, y1 = -CGFloat.infinity
        let mg = grupo.simdWorldTransform
        for c in pontosDeFora {
            let w = mg * SIMD4(Float(c.x), Float(c.y), Float(c.z), 1)
            guard let s = P.tela(SIMD3(w.x, w.y, w.z)) else { return CGRect(x: 0, y: 0, width: W, height: H) }
            x0 = min(x0, s.x); x1 = max(x1, s.x); y0 = min(y0, s.y); y1 = max(y1, s.y)
        }
        return x0.isFinite ? CGRect(x: x0, y: y0, width: x1 - x0, height: y1 - y0) : CGRect(x: 0, y: 0, width: W, height: H)
    }

    /// O nó «canal ao vivo» e o nome dele (à direita do nó, 1 m de largura no desenho) — a placa não cobre.
    private func canalNaTela(_ P: Projetor, _ k: CGFloat) -> CGRect? {
        let no = noGrupo.simdWorldPosition
        guard let s = P.tela(no) else { return nil }
        // a direita da câmera = 1ª coluna da matriz da câmera (a mesma que camNo.simdWorldRight devolvia)
        let dir = Self.olhar(de: camPos, para: camAlvo).columns.0
        guard let sd = P.tela(no + SIMD3(dir.x, dir.y, dir.z)) else { return nil }
        let px = abs(sd.x - s.x), x = s.x, y = s.y
        return CGRect(x: x - 0.12 * px - 8 * k, y: y - 0.1 * px - 8 * k, width: 1.27 * px + 8 * k, height: 0.2 * px + 16 * k)
    }

    private func arrumarPlacas(_ P: Projetor, _ proj: [String: [CGPoint?]], _ t: Double) {
        let W = palcoTam.width, H = palcoTam.height, k = palcoK
        guard W > 0, H > 0, let pac = pacote, let arrumar = Self.arrumador, let ind = indice else {
            if !placas.isEmpty { placas = [:] }
            return
        }
        let mostrar = camadas["rotulos"] == true
        var itens: [[String: Any]] = []
        for it in pac.itens where mostrar || it.id == sel {
            let tam = Self.medirPlaca(curto: it.curto, estado: ind.nomeEstado[it.estado] ?? it.estado, k: k)
            let alvos: [Any] = (proj[it.id] ?? []).map { q -> Any in q.map { ["x": Double($0.x), "y": Double($0.y)] } ?? NSNull() }
            itens.append(["id": it.id, "alvos": alvos, "w": Double(tam.width), "h": Double(tam.height)])
        }
        func r(_ c: CGRect) -> [String: Double] { ["x0": Double(c.minX), "y0": Double(c.minY), "x1": Double(c.maxX), "y1": Double(c.maxY)] }
        let carro = carroNaTela(P, W, H)
        let evitar = palcoEvitar + [canalNaTela(P, k)].compactMap { $0 }
        let entrada: [String: Any] = ["W": Double(W), "H": Double(H), "carro": r(carro), "evitar": evitar.map(r), "itens": itens,
                                      "anterior": ladosAnt, "escala": Double(k)]
        guard let dados = try? JSONSerialization.data(withJSONObject: entrada), let texto = String(data: dados, encoding: .utf8),
              let resp = arrumar(texto), let a = try? JSONDecoder().decode(Arranjo.self, from: Data(resp.utf8)) else {
            if !placas.isEmpty { placas = [:] }
            return
        }
        ladosAnt = a.lados
        // a placa desliza até o lugar novo (sem salto); a que acabou de aparecer nasce no lugar
        let dt = ultimoArranjo > 0 ? (t - ultimoArranjo) / 1000 : 0.033
        ultimoArranjo = t
        let f = CGFloat(min(1, dt * 12))
        var novas: [String: CGRect] = [:]
        for (id, q) in a.placas {
            let alvo = CGPoint(x: q.x, y: q.y)
            var p = desliza[id] ?? alvo
            if placas[id] == nil { p = alvo } else {
                p.x += (alvo.x - p.x) * f; p.y += (alvo.y - p.y) * f
                if abs(alvo.x - p.x) < 0.3 && abs(alvo.y - p.y) < 0.3 { p = alvo }
            }
            desliza[id] = p
            novas[id] = CGRect(x: p.x, y: p.y, width: q.w, height: q.h)
        }
        for id in desliza.keys where a.placas[id] == nil { desliza[id] = nil }
        placas = novas
        // prova: o arranjo da conta (o destino, não o deslize)
        let rs = a.placas.mapValues { CGRect(x: $0.x, y: $0.y, width: $0.w, height: $0.h) }
        let lista = Array(rs)
        var sob = 0, noCarro = 0, fora = 0, emEvitar = 0
        for i in lista.indices {
            for j in lista.indices where j > i && lista[i].value.intersects(lista[j].value) { sob += 1 }
            if !(a.placas[lista[i].key]?.lado.hasPrefix("borda") ?? false) && lista[i].value.intersects(carro) { noCarro += 1 }
            if !CGRect(x: 0, y: 0, width: W, height: H).contains(lista[i].value) { fora += 1 }
            if palcoEvitar.contains(where: { $0.intersects(lista[i].value) }) { emEvitar += 1 }
        }
        provaPlacas = "vista=\(vista ?? "-") sel=\(sel ?? "-") modo=\(a.modo) placas=\(rs.count) sobrepostas=\(sob) sobreOCarro=\(noCarro) fora=\(fora) sobreBarraOuCartao=\(emEvitar) palco=\(Int(W))x\(Int(H))"
    }

    // ── prova no simulador (`-equip-prova` na abertura): passa pelas 7 vistas e escolhe a câmera, e conta o arranjo de cada uma
    // no console ([equip-prova]); só existe para a prova (ninguém aperta o controle no simulador).
    private var prova: (t0: Double, passo: Int)? = ProcessInfo.processInfo.arguments.contains("-equip-prova") ? (0, -1) : nil
    /// `-equip-sel <id>` na abertura (22/11, prova do MOSTRADOR no simulador): abre já com o cartão desse equipamento.
    private var selDaProva: String? = {
        let a = ProcessInfo.processInfo.arguments
        return a.firstIndex(of: "-equip-sel").flatMap { $0 + 1 < a.count ? a[$0 + 1] : nil }
    }()
    /// Prova (só com `-equip-prova`, no simulador): a conta própria das placas × SceneKit.projectPoint nos MESMOS pontos.
    /// Imprime no console «[equip-prova] projeção: N pontos · maior diferença X pt · visibilidade discorda em K».
    /// `anterior` = a mesma conta com a câmera do QUADRO ANTERIOR: o SceneKit responde com a câmera já desenhada (um quadro
    /// atrás) — com a câmera parada as duas dão 0; em movimento, a do quadro anterior é a que bate com ele.
    private func compararProjecao(_ v: SCNView, _ P: Projetor, _ mundo: simd_float4x4, anterior: Projetor?) {
        var n = 0, discorda = 0, maior: CGFloat = 0, maiorAnt: CGFloat = 0
        for id in ordem {
            guard let p = pontos[id] else { continue }
            for q in p.pts {
                let w = mundo * SIMD4(q, 1)
                let s = v.projectPoint(SCNVector3(w.x, w.y, w.z))
                let deles: CGPoint? = s.z > 0 && s.z < 1 ? CGPoint(x: CGFloat(s.x), y: CGFloat(s.y)) : nil
                let meu = P.tela(SIMD3(w.x, w.y, w.z))
                n += 1
                if let a = deles, let b = meu { maior = max(maior, abs(a.x - b.x), abs(a.y - b.y)) }
                else if (deles == nil) != (meu == nil) { discorda += 1 }
                if let a = deles, let c = anterior?.tela(SIMD3(w.x, w.y, w.z)) { maiorAnt = max(maiorAnt, abs(a.x - c.x), abs(a.y - c.y)) }
            }
        }
        print(String(format: "[equip-prova] projeção: %d pontos · maior diferença %.2f pt (câmera do quadro anterior: %.2f pt) · visibilidade discorda em %d · vista=%@",
                     n, Double(maior), Double(maiorAnt), discorda, vista ?? "-"))
    }

    private func passoDaProva(_ pr: (t0: Double, passo: Int), _ t: Double) {
        guard let ind = indice else { return }
        let t0 = pr.t0 == 0 ? t : pr.t0
        let n = Int((t - t0) / 3200)
        if n != pr.passo {
            if pr.passo >= 0 { print("[equip-prova] \(provaPlacas)") }
            if n < ind.vistas.count { if sel != nil { sel = nil }; irVista(ind.vistas[n].id) }
            else if n == ind.vistas.count { irVista("3d"); sel = "camera" }   // escolher sem voo (o clique na placa da web)
            else { print("[equip-prova] fim"); prova = nil; return }
        }
        prova = (t0, n)
    }

    private func aplicarRaioX(_ f: Float) {
        guard let r = indice?.raioX else { return }
        let k = CGFloat(max(0, min(1, f)))
        func lerp(_ a: CGFloat, _ b: Double) -> CGFloat { a + (CGFloat(b) - a) * k }
        // A transparência vai na OPACIDADE DO NÓ (o SceneKit desenha o nó na passada transparente, com mistura), não no
        // SCNMaterial.transparency: a do material não pegou no simulador (21/11). Material fica com a base dele (vidro 0,5).
        func ver(_ nome: String, _ total: CGFloat, profundidade: Bool) {
            let base = opacidadeBase[nome] ?? 1
            if let m = materiais[nome] { m.writesToDepthBuffer = profundidade && base >= 1 }
            for n in nosPorMaterial[nome] ?? [] { n.opacity = base > 0 ? min(1, total / base) : total }
        }
        for nome in ["pinturaD", "pinturaE", "pinturaTras", "pinturaTopo"] { ver(nome, lerp(1, r.pintura), profundidade: k < 0.5) }
        ver("vidro", lerp(0.5, r.vidro), profundidade: false)
        ver("escuro", lerp(1, r.escuro), profundidade: k < 0.5)
        for nome in ["farol", "lanterna", "lanternaClara"] { ver(nome, lerp(1, r.luzes), profundidade: true) }
        for n in lataria { n.castsShadow = k < 0.5 }
        for c in casca { c.isHidden = k < 0.001; c.opacity = k }
    }
}

// MARK: - a vista 3D (SCNView) dentro do SwiftUI

/// 22/11 item C (painel p1fast-desempenho-appletv-1241): ponto 3D (mundo) → ponto na tela do palco, com a MESMA câmera que o
/// diretor põe no SceneKit (olhar de camPos para camAlvo, ângulo vertical, zNear/zFar). Antes as placas chamavam
/// SCNView.projectPoint, que espera a trava do desenho 3D a cada ponto: no System Trace da Apple TV a fila principal ficou
/// 3.301 ms parada ali em 6,9 s (208 vezes). Aqui é conta pura, sem trava. Prova: `-equip-prova` compara com o SceneKit.
struct Projetor {
    static let zNear: Float = 0.02, zFar: Float = 120
    private let vista: simd_float4x4   // mundo → câmera (inversa da matriz da câmera)
    private let fx: Float, fy: Float, W: Float, H: Float

    init(camera: simd_float4x4, fovY: Double, tam: CGSize) {
        vista = camera.inverse
        W = Float(tam.width); H = Float(tam.height)
        fy = 1 / Float(tan(fovY * .pi / 360))          // ângulo VERTICAL (cam.projectionDirection = .vertical)
        fx = W > 0 ? fy * H / W : fy
    }

    /// nil = atrás da câmera ou fora da profundidade desenhada (o mesmo que `s.z` fora de 0…1 no projectPoint)
    func tela(_ p: SIMD3<Float>) -> CGPoint? {
        let c = vista * SIMD4(p, 1)
        let prof = -c.z                                    // a câmera olha para −Z
        guard W > 0, H > 0, prof > Self.zNear, prof < Self.zFar else { return nil }
        let nx = c.x / prof * fx, ny = c.y / prof * fy
        return CGPoint(x: CGFloat((nx + 1) / 2 * W), y: CGFloat((1 - ny) / 2 * H))
    }
}

struct PalcoCelta: UIViewRepresentable {
    let diretor: DiretorEquipamentos

    func makeUIView(context: Context) -> SCNView {
        let v = SCNView(frame: .zero, options: nil)
        v.backgroundColor = .clear
        v.isOpaque = false
        v.antialiasingMode = .multisampling4X
        v.scene = diretor.cena
        v.pointOfView = diretor.camNo
        v.rendersContinuously = true
        v.isPlaying = true
        v.isUserInteractionEnabled = false
        diretor.ligar(v)
        return v
    }

    func updateUIView(_ v: SCNView, context: Context) {}

    static func dismantleUIView(_ v: SCNView, coordinator: ()) {
        v.isPlaying = false
        DiretorEquipamentos.compartilhado.desligar(v)
    }
}

// MARK: - a tela

struct TelaEquipamentos: View {
    let pacote: Equipamentos?
    @ObservedObject private var d = DiretorEquipamentos.compartilhado
    @Environment(\.cantoDoSelo) private var cantoDoSelo
    @FocusState private var foco: Alvo?
    enum Alvo: Hashable { case vista(String), camada(String), filtro(String), item(String) }
    /// o que já está por cima do 3D (barras, cartão ou dica, força G), medido no palco — a placa não cobre (22/11)
    @State private var porCima: [String: CGRect] = [:]

    /// a caixa da visão da TV do navegador (.tv-visao tvv-largo: 1389 × 720, folga 24 / 40 / 20)
    static let largura: CGFloat = 1389, altura: CGFloat = 720

    var body: some View {
        GeometryReader { g in
            let k = min(g.size.width / Self.largura, g.size.height / Self.altura)
            let reserva = max(0, reservaDoSelo(tela: g.size.width, desenho: Self.largura * k, canto: cantoDoSelo, vao: 12 * k) - 40 * k)
            Group {
                if let erro = d.erro {
                    VStack(spacing: 14 * k) {
                        Text("TELEMETRIA").font(.system(size: 15 * k, weight: .semibold)).tracking(15 * 0.3 * k).foregroundColor(Cor.ouro)
                        Text("O desenho 3D não carregou.").font(.system(size: 22 * k, weight: .light)).foregroundColor(Cor.texto2)
                        Text(erro).font(.system(size: 13 * k)).foregroundColor(Cor.texto3)
                    }
                    .frame(maxWidth: .infinity, maxHeight: .infinity)
                } else if let p = pacote {
                    conteudo(p, k, reserva)
                } else {
                    AguardandoVisao(titulo: "Telemetria")
                }
            }
            .frame(width: Self.largura * k, height: Self.altura * k, alignment: .topLeading)
            .clipped()
            .frame(width: g.size.width, height: g.size.height)
        }
        .background(CorEq.fundo)
        .foregroundColor(Cor.texto1)
        .onAppear { if let p = pacote { d.mostrar(p) } }
        .onChange(of: pacote) { _, p in if let p { d.mostrar(p) } }
    }

    private func conteudo(_ p: Equipamentos, _ k: CGFloat, _ reserva: CGFloat) -> some View {
        VStack(alignment: .leading, spacing: 10 * k) {
            cabecalho(p, k, reserva)
            HStack(alignment: .top, spacing: 16 * k) {
                palco(p, k)
                lista(p, k).frame(width: 368 * k)
            }
            .frame(maxHeight: .infinity)
        }
        .padding(.top, 24 * k).padding(.horizontal, 40 * k).padding(.bottom, 20 * k)
        .defaultFocus($foco, .vista("3d"))
    }

    // ── cabeçalho: título, frase, contagem por estado (aperta = filtro) ──

    private func cabecalho(_ p: Equipamentos, _ k: CGFloat, _ reserva: CGFloat) -> some View {
        HStack(alignment: .bottom, spacing: 18 * k) {
            VStack(alignment: .leading, spacing: 4 * k) {
                Text("TELEMETRIA").font(.system(size: 15 * k, weight: .semibold)).tracking(15 * 0.3 * k).foregroundColor(Cor.ouro)
                // a frase do que importa agora (casa única: o cérebro dos equipamentos), na cor do nível
                Text((p.resumo?.texto ?? "") + (p.replay ? " · REPLAY: status da gravação que está tocando" : ""))
                    .font(.system(size: 12.5 * k))
                    .foregroundColor(p.resumo?.nivel == "atencao" ? CorEq.estado("parado") : p.resumo?.nivel == "bom" ? CorEq.estado("ok") : Cor.texto2)
                    .lineLimit(1).truncationMode(.tail)
            }
            Spacer(minLength: 0)
            HStack(spacing: 6 * k) {
                ForEach(["ok", "parado", "aguardando", "fora"], id: \.self) { e in
                    let ativo = d.filtro == e, focado = foco == .filtro(e)
                    Button { d.alternarFiltro(e) } label: {
                        HStack(spacing: 7 * k) {
                            Bolinha(estado: e, k: k)
                            Text("\(p.contagem[e] ?? 0)").font(.system(size: 14 * k, weight: .semibold, design: .monospaced)).foregroundColor(Cor.texto1)
                            Text(d.indice?.nomeEstado[e] ?? e).font(.system(size: 12 * k, weight: .medium)).foregroundColor(Cor.texto2)
                        }
                        .padding(.vertical, 5 * k).padding(.horizontal, 10 * k)
                        .background(Capsule().fill(ativo ? Cor.ouro.opacity(0.12) : Color.clear))
                        .overlay(Capsule().stroke(focado ? Cor.texto1 : ativo ? Cor.ouro : Cor.texto1.opacity(0.10), lineWidth: (focado ? 2 : 1) * k))
                    }
                    .buttonStyle(EstiloSemPlaca())
                    .focused($foco, equals: .filtro(e))
                }
            }
            .fixedSize()
            Color.clear.frame(width: reserva, height: 1)
        }
        .padding(.bottom, 10 * k)
        .overlay(Rectangle().fill(Cor.filete).frame(height: 1), alignment: .bottom)
    }

    // ── palco: o 3D, botões de vista e de camada, rótulos, cartão, força G ──

    private func palco(_ p: Equipamentos, _ k: CGFloat) -> some View {
        GeometryReader { g in
            ZStack(alignment: .topLeading) {
                RadialGradient(colors: [Color(red: 0x10 / 255, green: 0x18 / 255, blue: 0x26 / 255), Color(red: 7 / 255, green: 10 / 255, blue: 17 / 255),
                                        CorEq.fundo],
                               center: UnitPoint(x: 0.5, y: 0.62), startRadius: 0, endRadius: g.size.width * 0.62)
                // 22/11 item A (painel p1fast-desempenho-appletv-1241): o 3D, os rótulos e (abaixo) o cartão e a força G NÃO têm
                // botão — saem da descrição para leitor de voz; as barras de vista/camada e a lista (botões) ficam como estão
                PalcoCelta(diretor: d).accessibilityHidden(true)
                RotulosEquipamentos(d: d, pacote: p, k: k, tamanho: g.size).accessibilityHidden(true)
                barra(k) {
                    ForEach(d.indice?.vistas.map(\.id) ?? [], id: \.self) { id in
                        botaoBarra(d.indice?.vistas.first { $0.id == id }?.nome ?? id, ligado: d.vista == id, alvo: .vista(id), k: k) { d.irVista(id) }
                    }
                }
                .medirPorCima("vistas")
                .padding(.top, 12 * k).padding(.leading, 12 * k)
                barra(k) {
                    ForEach(d.indice?.camadas.filter { $0.fixa != true }.map(\.id) ?? [], id: \.self) { id in
                        botaoBarra(d.indice?.camadas.first { $0.id == id }?.nome ?? id, ligado: d.camadas[id] == true, alvo: .camada(id), k: k) { d.alternarCamada(id) }
                    }
                }
                .medirPorCima("camadas")
                .padding(.top, 12 * k).padding(.trailing, 12 * k)
                .frame(maxWidth: .infinity, alignment: .topTrailing)
                VStack {
                    Spacer(minLength: 0)
                    HStack(alignment: .bottom) {
                        if let s = d.sel, let it = p.itens.first(where: { $0.id == s }) {
                            CartaoEquipamento(it: it, k: k, fechar: { d.fechar() })
                                .medirPorCima("cartao")
                        } else {
                            Text("Escolha um equipamento na lista: a câmera vai até ele e o cartão abre aqui")
                                .font(.system(size: 11.5 * k)).foregroundColor(Cor.texto3)
                                .medirPorCima("dica")
                        }
                        Spacer(minLength: 0)
                        if let gv = d.forcaG {
                            HStack(alignment: .firstTextBaseline, spacing: 14 * k) {
                                Text("FORÇA G").font(.system(size: 9 * k, weight: .semibold)).tracking(9 * 0.16 * k).foregroundColor(CorEq.ouro3)
                                (Text("frente/trás ") + Text(numBR(gv.gl, casas: 2)).font(.system(size: 15 * k, design: .monospaced)).foregroundColor(Cor.texto1))
                                (Text("lateral ") + Text(numBR(gv.ga, casas: 2)).font(.system(size: 15 * k, design: .monospaced)).foregroundColor(Cor.texto1))
                            }
                            .font(.system(size: 12 * k, design: .monospaced)).foregroundColor(Cor.texto2)
                            .padding(.vertical, 7 * k).padding(.horizontal, 12 * k)
                            .background(RoundedRectangle(cornerRadius: 10 * k).fill(Color(red: 5 / 255, green: 7 / 255, blue: 12 / 255).opacity(0.72)))
                            .overlay(RoundedRectangle(cornerRadius: 10 * k).stroke(Cor.texto1.opacity(0.08), lineWidth: 1))
                            .medirPorCima("forcaG")
                        }
                    }
                    .padding(12 * k)
                }
                .accessibilityHidden(true)
            }
            .coordinateSpace(name: PorCimaDoPalco.espaco)
            .onPreferenceChange(PorCimaDoPalco.self) { r in porCima = r }
            .onAppear { d.medidasDoPalco(tamanho: g.size, k: k, evitar: Array(porCima.values)) }
            .onChange(of: porCima) { _, r in d.medidasDoPalco(tamanho: g.size, k: k, evitar: Array(r.values)) }
            .onChange(of: g.size) { _, t in d.medidasDoPalco(tamanho: t, k: k, evitar: Array(porCima.values)) }
            .frame(width: g.size.width, height: g.size.height)
            .clipShape(RoundedRectangle(cornerRadius: 14 * k))
            .overlay(RoundedRectangle(cornerRadius: 14 * k).stroke(Cor.ouro.opacity(0.14), lineWidth: 1))
        }
    }

    private func barra<C: View>(_ k: CGFloat, @ViewBuilder _ c: () -> C) -> some View {
        HStack(spacing: 4 * k) { c() }
            .padding(4 * k)
            .background(RoundedRectangle(cornerRadius: 10 * k).fill(Color(red: 5 / 255, green: 7 / 255, blue: 12 / 255).opacity(0.72)))
            .overlay(RoundedRectangle(cornerRadius: 10 * k).stroke(Cor.texto1.opacity(0.08), lineWidth: 1))
            .focusSection()
    }

    private func botaoBarra(_ nome: String, ligado: Bool, alvo: Alvo, k: CGFloat, _ acao: @escaping () -> Void) -> some View {
        let focado = foco == alvo
        return Button(action: acao) {
            Text(nome).font(.system(size: 12 * k, weight: .medium)).tracking(12 * 0.03 * k)
                .foregroundColor(ligado ? CorEq.ouro1 : focado ? Cor.texto1 : Cor.texto2)
                .padding(.vertical, 6 * k).padding(.horizontal, 10 * k)
                .background(RoundedRectangle(cornerRadius: 7 * k).fill(ligado ? Cor.ouro.opacity(0.16) : focado ? Cor.texto1.opacity(0.08) : Color.clear))
                .overlay(RoundedRectangle(cornerRadius: 7 * k).stroke(focado ? Cor.texto1 : ligado ? Cor.ouro.opacity(0.45) : Color.clear, lineWidth: (focado ? 2 : 1) * k))
        }
        .buttonStyle(EstiloSemPlaca())
        .focused($foco, equals: alvo)
    }

    // ── lista à direita ──

    /// 22/11 (15º equipamento, o notebook): linha mais justa (vão 2, espaço interno 3), igual à web, para os 15 caberem
    /// sem rolar — com 14 e as linhas de antes, o último já ficava escondido embaixo.
    private func lista(_ p: Equipamentos, _ k: CGFloat) -> some View {
        VStack(alignment: .leading, spacing: 2 * k) {
            Text("STATUS POR EQUIPAMENTO").font(.system(size: 9.5 * k, weight: .semibold)).tracking(9.5 * 0.18 * k).foregroundColor(Cor.texto3)
                .padding(.top, 2 * k).padding(.bottom, 6 * k)
            // na ordem de atenção do cérebro (quem parou primeiro)
            ForEach((p.ordem ?? p.itens.map(\.id)).compactMap { id in p.itens.first { $0.id == id } }) { it in
                let s = d.sel == it.id, focado = foco == .item(it.id), apagado = d.filtro != nil && d.filtro != it.estado
                Button { d.selecionar(it.id) } label: {
                    HStack(spacing: 9 * k) {
                        Bolinha(estado: it.estado, k: k).frame(width: 14 * k)
                        VStack(alignment: .leading, spacing: 2 * k) {
                            Text(it.nome).font(.system(size: 13.5 * k, weight: .medium)).foregroundColor(Cor.texto1).lineLimit(1)
                            Text(it.estadoTexto).font(.system(size: 9.5 * k)).tracking(9.5 * 0.12 * k).foregroundColor(CorEq.estado(it.estado)).lineLimit(1)
                        }
                        Spacer(minLength: 0)
                        valorPrincipal(it, k)
                    }
                    .padding(.vertical, 3 * k).padding(.horizontal, 10 * k)
                    .background(RoundedRectangle(cornerRadius: 9 * k).fill(s ? Cor.ouro.opacity(0.10) : focado ? Cor.texto1.opacity(0.05) : Color.clear))
                    .overlay(RoundedRectangle(cornerRadius: 9 * k).stroke(focado ? Cor.texto1 : s ? Cor.ouro.opacity(0.45) : Color.clear, lineWidth: (focado ? 2 : 1) * k))
                    .opacity(apagado ? 0.32 : 1)
                }
                .buttonStyle(EstiloSemPlaca())
                .focused($foco, equals: .item(it.id))
            }
            Spacer(minLength: 0)
        }
        .focusSection()
    }

    @ViewBuilder private func valorPrincipal(_ it: Equipamentos.Item, _ k: CGFloat) -> some View {
        if it.estado != "fora", let v = it.valores.first(where: { $0.valor != nil }) {
            HStack(alignment: .firstTextBaseline, spacing: 2 * k) {
                Text(numMilBR(v.valor, casas: v.casas)).font(.system(size: 14 * k, design: .monospaced)).foregroundColor(Cor.texto1)
                if !v.unidade.isEmpty { Text(v.unidade).font(.system(size: 10 * k)).foregroundColor(Cor.texto3) }
            }
            .lineLimit(1)
        }
    }
}

/// Bolinha do estado (i.d da web): cheia com halo quando transmite, vazada quando não há leitura no sistema.
struct Bolinha: View {
    let estado: String
    let k: CGFloat
    var body: some View {
        let cor = CorEq.estado(estado)
        if estado == "fora" {
            Circle().stroke(cor, lineWidth: 1.5 * k).frame(width: 6 * k, height: 6 * k).frame(width: 9 * k, height: 9 * k)
        } else {
            Circle().fill(cor).frame(width: 9 * k, height: 9 * k)
                .shadow(color: estado == "ok" ? cor.opacity(0.55) : .clear, radius: 5 * k)
                .background(Circle().fill(cor.opacity(estado == "ok" ? 0.16 : estado == "parado" ? 0.14 : 0)).frame(width: 15 * k, height: 15 * k))
        }
    }
}

/// Cartão do equipamento escolhido (.eq-card da web).
struct CartaoEquipamento: View {
    let it: Equipamentos.Item
    let k: CGFloat
    let fechar: () -> Void
    var body: some View {
        let cor = CorEq.estado(it.estado)
        VStack(alignment: .leading, spacing: 0) {
            HStack(spacing: 9 * k) {
                Bolinha(estado: it.estado, k: k)
                Text(it.nome).font(.system(size: 17 * k, weight: .medium)).lineLimit(1).minimumScaleFactor(0.7)
                Spacer(minLength: 0)
                Text(it.estadoTexto).font(.system(size: 9.5 * k, weight: .semibold)).tracking(9.5 * 0.14 * k).foregroundColor(cor)
                    .padding(.vertical, 5 * k).padding(.horizontal, 8 * k)
                    .overlay(Capsule().stroke(cor, lineWidth: 1))
                    .lineLimit(1).fixedSize()
            }
            HStack(alignment: .firstTextBaseline, spacing: 8 * k) {
                Text(it.onde).font(.system(size: 12.5 * k)).foregroundColor(Cor.texto2).lineLimit(2)
                Spacer(minLength: 0)
                // 22/11 (Flávio: «clico em fechar, ela não fecha»): no controle, o Menu fecha o cartão (P1FastTVApp.onExitCommand)
                Text("MENU FECHA").font(.system(size: 8.5 * k, weight: .semibold)).tracking(8.5 * 0.14 * k).foregroundColor(Cor.texto3).fixedSize()
            }
            .padding(.top, 6 * k)
            // 22/11: o MOSTRADOR do cérebro (desenho + frase do que o dado quer dizer) no lugar dos números soltos
            if let m = it.mostrador {
                MostradorEquipamento(m: m, k: k).padding(.top, 10 * k)
            } else if !it.valores.isEmpty && it.estado != "fora" {
                HStack(spacing: 6 * k) {
                    ForEach(it.valores, id: \.chave) { v in
                        VStack(alignment: .leading, spacing: 3 * k) {
                            Text(v.rot.uppercased()).font(.system(size: 9 * k)).tracking(9 * 0.14 * k).foregroundColor(Cor.texto3).lineLimit(1)
                            HStack(alignment: .firstTextBaseline, spacing: 2 * k) {
                                Text(v.valor == nil ? "—" : numBR(v.valor, casas: v.casas)).font(.system(size: 17 * k, weight: .light, design: .monospaced))
                                if v.valor != nil && !v.unidade.isEmpty { Text(v.unidade).font(.system(size: 10 * k)).foregroundColor(Cor.texto3) }
                            }
                            .lineLimit(1)
                        }
                        .padding(.vertical, 7 * k).padding(.horizontal, 8 * k)
                        .frame(maxWidth: .infinity, alignment: .leading)
                        .background(RoundedRectangle(cornerRadius: 8 * k).fill(Cor.texto1.opacity(0.04)))
                    }
                }
                .padding(.top, 10 * k)
            }
            if let c = it.caminho {
                VStack(alignment: .leading, spacing: 2 * k) {
                    Text("CAMINHO DO DADO").font(.system(size: 9 * k)).tracking(9 * 0.16 * k).foregroundColor(CorEq.ouro3)
                    Text(c).font(.system(size: 12 * k)).foregroundColor(Cor.texto2)
                }
                .padding(.top, 10 * k)
            }
            if let dt = it.detalhe, it.mostrador?.explica != true {
                Text(dt).font(.system(size: 12 * k)).foregroundColor(Cor.texto2).fixedSize(horizontal: false, vertical: true).padding(.top, 8 * k)
            }
        }
        .padding(.vertical, 14 * k).padding(.horizontal, 16 * k)
        .frame(width: 372 * k, alignment: .leading)
        .background(RoundedRectangle(cornerRadius: 12 * k).fill(Color(red: 5 / 255, green: 7 / 255, blue: 12 / 255).opacity(0.86)))
        .overlay(RoundedRectangle(cornerRadius: 12 * k).stroke(Cor.ouro.opacity(0.28), lineWidth: 1))
    }
}

// MARK: - MOSTRADOR do cartão (22/11) — o MESMO desenho de htmlMostrador (web/command-box/equipamentos-3d.js), por tipo.
// O cérebro (cerebro-tv-equipamentos.js, mostradorDe) manda o desenho e a frase prontos; aqui só se desenha.

/// Número com ponto de milhar (6.234 rpm) — o numBR de sempre, mais o milhar.
func numMilBR(_ v: Double?, casas: Int = 0) -> String {
    let t = numBR(v, casas: casas)
    guard t != "—" else { return t }
    let neg = t.hasPrefix("−"), corpo = neg ? String(t.dropFirst()) : t
    let partes = corpo.split(separator: ",", maxSplits: 1).map(String.init)
    var inteiro = partes[0], com = ""
    while inteiro.count > 3 { com = "." + inteiro.suffix(3) + com; inteiro = String(inteiro.dropLast(3)) }
    return (neg ? "−" : "") + inteiro + com + (partes.count > 1 ? "," + partes[1] : "")
}

enum CorMost {
    static let ouro = Color(red: 0xD4 / 255, green: 0xAF / 255, blue: 0x37 / 255)
    static let traco = Cor.texto1.opacity(0.16)
    static let traco2 = Cor.texto1.opacity(0.30)
    static let apagado = Cor.texto1.opacity(0.38)
    static let freio = Color(red: 0xFF / 255, green: 0x5A / 255, blue: 0x4E / 255)
    static let acel = Color(red: 0x38 / 255, green: 0xBC / 255, blue: 0xFF / 255)
    static let ambar = Color(red: 1, green: 0xB3 / 255, blue: 0x47 / 255)
}

struct MostradorEquipamento: View {
    let m: Equipamentos.Mostrador
    let k: CGFloat
    private var cor: Color { m.vivo ? CorMost.ouro : CorMost.apagado }

    var body: some View {
        VStack(alignment: .leading, spacing: 0) {
            desenho
            if let f = m.frase {
                Text(f).font(.system(size: 13.5 * k)).foregroundColor(m.vivo ? Cor.texto1 : Cor.texto2)
                    .fixedSize(horizontal: false, vertical: true).padding(.top, 8 * k)
            }
            if m.tipo == "forcaG", let p = m.g?.picos {
                Text(p).font(.system(size: 11 * k)).foregroundColor(CorEq.ouro3).fixedSize(horizontal: false, vertical: true).padding(.top, 4 * k)
            }
        }
    }

    @ViewBuilder private var desenho: some View {
        switch m.tipo {
        case "forcaG": forcaG
        case "velocidade", "tacometro": ponteiro
        case "barras": barras
        case "lambda": lambda
        case "video": video
        case "fontes": fontes
        default: DesenhoVazio(desenho: m.desenho, k: k)
        }
    }

    private func rotulo(_ t: String) -> some View {
        Text(t.uppercased()).font(.system(size: 9 * k)).tracking(9 * 0.14 * k).foregroundColor(Cor.texto3).lineLimit(1)
    }

    // ── força G: o círculo (frear sobe, acelerar desce; lateral + = direita) e os 4 números ──
    private var forcaG: some View {
        HStack(alignment: .center, spacing: 14 * k) {
            Canvas { ctx, _ in
                let c = 66 * k, R = 58 * k, raio = m.g?.raio ?? 1.5
                func p(_ x: CGFloat, _ y: CGFloat) -> CGPoint { CGPoint(x: c + x, y: c + y) }
                for q in [0.5, 1.0, 1.5] where q <= raio {
                    let r = R * CGFloat(q / raio)
                    ctx.stroke(Path(ellipseIn: CGRect(x: c - r, y: c - r, width: 2 * r, height: 2 * r)), with: .color(q == 1 ? CorMost.traco2 : CorMost.traco), lineWidth: 1)
                }
                var eixos = Path()
                eixos.move(to: p(-R, 0)); eixos.addLine(to: p(R, 0)); eixos.move(to: p(0, -R)); eixos.addLine(to: p(0, R))
                ctx.stroke(eixos, with: .color(CorMost.traco), lineWidth: 1)
                func texto(_ t: String, _ pt: CGPoint, _ tam: CGFloat, _ cr: Color, _ anc: UnitPoint) {
                    ctx.draw(Text(t).font(.system(size: tam * k)).tracking(1 * k).foregroundColor(cr), at: pt, anchor: anc)
                }
                texto("FREIO", CGPoint(x: c, y: 0), 8, CorMost.freio, .top)
                texto("ACEL", CGPoint(x: c, y: 132 * k), 8, CorMost.acel, .bottom)
                texto("E", CGPoint(x: 0, y: c), 8, CorMost.apagado, .leading)
                texto("D", CGPoint(x: 132 * k, y: c), 8, CorMost.apagado, .trailing)
                texto("1 G", CGPoint(x: c + 3 * k, y: c - R / CGFloat(raio) - 2 * k), 7, CorMost.apagado, .bottomLeading)
                if let g = m.g {
                    var x = CGFloat(g.a / raio) * R, y = CGFloat(g.l / raio) * R
                    let d = (x * x + y * y).squareRoot(); if d > R { x = x * R / d; y = y * R / d }
                    var linha = Path(); linha.move(to: p(0, 0)); linha.addLine(to: p(x, y))
                    ctx.stroke(linha, with: .color(cor.opacity(0.55)), lineWidth: 1.2 * k)
                    let rr = 5.5 * k, bola = Path(ellipseIn: CGRect(x: c + x - rr, y: c + y - rr, width: 2 * rr, height: 2 * rr))
                    ctx.fill(bola, with: .color(g.zeroOk ? cor : CorMost.ambar))
                    ctx.stroke(bola, with: .color(.white), lineWidth: 0.8 * k)
                }
            }
            .frame(width: 132 * k, height: 132 * k)
            VStack(alignment: .leading, spacing: 6 * k) {
                linhaG("Frente/trás", m.g?.l)
                linhaG("Lateral", m.g?.a)
                linhaG("Total", m.g?.total)
                linhaG("Vertical", m.g?.v)
            }
        }
    }

    private func linhaG(_ rot: String, _ v: Double?) -> some View {
        HStack(alignment: .firstTextBaseline, spacing: 8 * k) {
            rotulo(rot)
            Spacer(minLength: 0)
            HStack(alignment: .firstTextBaseline, spacing: 2 * k) {
                Text(numBR(v, casas: 2)).font(.system(size: 17 * k, weight: .light, design: .monospaced))
                if v != nil { Text("G").font(.system(size: 10 * k)).foregroundColor(Cor.texto3) }
            }
            .lineLimit(1)
        }
    }

    // ── velocímetro e conta-giros: arco de 240°, ponteiro e o número grande ──
    private var ponteiro: some View {
        let pz = m.ponteiro, rpm = m.tipo == "tacometro"
        return HStack(alignment: .center, spacing: 14 * k) {
            Canvas { ctx, _ in
                guard let pz else { return }
                let c = 66 * k, cy = 64 * k, R = 54 * k
                func pt(_ fr: Double, _ r: CGFloat) -> CGPoint {
                    let a = (-120 + 240 * fr) * .pi / 180
                    return CGPoint(x: c + r * CGFloat(sin(a)), y: cy - r * CGFloat(cos(a)))
                }
                func arco(_ fa: Double, _ fb: Double, _ r: CGFloat) -> Path {
                    var path = Path(); let n = max(2, Int((fb - fa) * 80))
                    for i in 0...n { let q = pt(fa + (fb - fa) * Double(i) / Double(n), r); if i == 0 { path.move(to: q) } else { path.addLine(to: q) } }
                    return path
                }
                let estilo = StrokeStyle(lineWidth: 5 * k, lineCap: .round)
                ctx.stroke(arco(0, 1, R), with: .color(CorMost.traco), style: estilo)
                if let f = pz.frac, f > 0 { ctx.stroke(arco(0, max(0.004, f), R), with: .color(cor), style: estilo) }
                let passo = pz.passo > 0 ? pz.passo : (pz.max - pz.min) / 10
                let nT = Int(((pz.max - pz.min) / passo).rounded())
                for i in 0...max(nT, 1) {
                    let fr = Double(i) / Double(max(nT, 1)), maior = rpm || i % 2 == 0
                    var tq = Path(); tq.move(to: pt(fr, R - 9 * k)); tq.addLine(to: pt(fr, R - (maior ? 15 : 12) * k))
                    ctx.stroke(tq, with: .color(CorMost.traco2), lineWidth: 1)
                    if maior {
                        let v = pz.min + Double(i) * passo
                        let t = rpm ? String(Int((v / 1000).rounded())) : String(Int(v.rounded()))
                        ctx.draw(Text(t).font(.system(size: 8 * k)).foregroundColor(CorMost.apagado), at: pt(fr, R - 24 * k), anchor: .center)
                    }
                }
                if rpm { ctx.draw(Text("×1000").font(.system(size: 7 * k)).foregroundColor(CorMost.apagado), at: CGPoint(x: c, y: cy + 20 * k), anchor: .center) }
                if let f = pz.frac {
                    var ag = Path(); ag.move(to: CGPoint(x: c, y: cy)); ag.addLine(to: pt(f, R - 6 * k))
                    ctx.stroke(ag, with: .color(m.vivo ? Cor.texto1 : CorMost.apagado), style: StrokeStyle(lineWidth: 1.6 * k, lineCap: .round))
                }
                ctx.fill(Path(ellipseIn: CGRect(x: c - 3 * k, y: cy - 3 * k, width: 6 * k, height: 6 * k)), with: .color(cor))
            }
            .frame(width: 132 * k, height: 112 * k)
            VStack(alignment: .leading, spacing: 6 * k) {
                rotulo(pz?.rot ?? "")
                HStack(alignment: .firstTextBaseline, spacing: 4 * k) {
                    Text(numMilBR(pz?.valor, casas: pz?.casas ?? 0)).font(.system(size: 34 * k, weight: .ultraLight, design: .monospaced))
                    Text(pz?.unidade ?? "").font(.system(size: 12 * k)).foregroundColor(Cor.texto3)
                }
                .lineLimit(1).minimumScaleFactor(0.6)
            }
            Spacer(minLength: 0)
        }
    }

    // ── barras (FT470, freio, acelerador): rótulo com a escala, a barra e o número ──
    private var barras: some View {
        VStack(alignment: .leading, spacing: 6 * k) {
            ForEach(m.barras ?? [], id: \.chave) { b in
                HStack(spacing: 10 * k) {
                    VStack(alignment: .leading, spacing: 1 * k) {
                        Text(b.rot).font(.system(size: 11.5 * k)).foregroundColor(Cor.texto2).lineLimit(1)
                        Text(numBR(b.min, casas: b.casas) + "–" + numBR(b.max, casas: b.casas) + " " + b.unidade)
                            .font(.system(size: 9 * k)).foregroundColor(Cor.texto3).lineLimit(1)
                    }
                    .frame(width: 78 * k, alignment: .leading)
                    GeometryReader { g in
                        ZStack(alignment: .leading) {
                            Capsule().fill(Cor.texto1.opacity(0.07))
                            if let f = b.frac { Capsule().fill(m.vivo ? CorMost.ouro : Cor.texto1.opacity(0.35)).frame(width: g.size.width * CGFloat(f)) }
                        }
                    }
                    .frame(height: 6 * k)
                    HStack(alignment: .firstTextBaseline, spacing: 2 * k) {
                        Text(numBR(b.valor, casas: b.casas)).font(.system(size: 15 * k, weight: .light, design: .monospaced))
                        if b.valor != nil && !b.unidade.isEmpty { Text(b.unidade).font(.system(size: 10 * k)).foregroundColor(Cor.texto3) }
                    }
                    .lineLimit(1).frame(width: 74 * k, alignment: .trailing)
                }
            }
        }
    }

    // ── mistura: λ grande e a régua rica ← 1,00 → pobre ──
    private var lambda: some View {
        let L = m.lambda
        return VStack(alignment: .leading, spacing: 4 * k) {
            Text(L?.valor == nil ? "λ —" : "λ " + numBR(L?.valor, casas: 2)).font(.system(size: 34 * k, weight: .ultraLight, design: .monospaced))
            Canvas { ctx, _ in
                guard let L else { return }
                let x0 = 20 * k, W = 300 * k, xI = x0 + W * CGFloat(L.fracIdeal ?? 0.5)
                ctx.fill(Path(roundedRect: CGRect(x: x0, y: 24 * k, width: W, height: 6 * k), cornerRadius: 3 * k), with: .color(CorMost.traco))
                var ideal = Path(); ideal.move(to: CGPoint(x: xI, y: 16 * k)); ideal.addLine(to: CGPoint(x: xI, y: 38 * k))
                ctx.stroke(ideal, with: .color(CorMost.traco2), lineWidth: 1)
                func texto(_ t: String, _ x: CGFloat, _ y: CGFloat, _ anc: UnitPoint) {
                    ctx.draw(Text(t).font(.system(size: 8.5 * k)).tracking(1 * k).foregroundColor(CorMost.apagado), at: CGPoint(x: x, y: y), anchor: anc)
                }
                texto("1,00 ideal", xI, 50 * k, .bottom)
                texto("RICA", x0, 12 * k, .bottomLeading)
                texto("POBRE", x0 + W, 12 * k, .bottomTrailing)
                texto(numBR(L.min, casas: 1), x0, 50 * k, .bottomLeading)
                texto(numBR(L.max, casas: 1), x0 + W, 50 * k, .bottomTrailing)
                if let f = L.frac {
                    let x = x0 + W * CGFloat(f)
                    var tri = Path(); tri.move(to: CGPoint(x: x, y: 21 * k)); tri.addLine(to: CGPoint(x: x - 6 * k, y: 12 * k)); tri.addLine(to: CGPoint(x: x + 6 * k, y: 12 * k)); tri.closeSubpath()
                    ctx.fill(tri, with: .color(cor))
                    var ln = Path(); ln.move(to: CGPoint(x: x, y: 22 * k)); ln.addLine(to: CGPoint(x: x, y: 32 * k))
                    ctx.stroke(ln, with: .color(cor), lineWidth: 2 * k)
                }
            }
            .frame(width: 340 * k, height: 58 * k)
        }
    }

    // ── câmera: o ícone e se a imagem chega ──
    private var video: some View {
        HStack(spacing: 14 * k) {
            Canvas { ctx, _ in
                ctx.stroke(Path(roundedRect: CGRect(x: 1 * k, y: 5 * k, width: 30 * k, height: 20 * k), cornerRadius: 4 * k), with: .color(cor), lineWidth: 1.4 * k)
                var lente = Path(); lente.move(to: CGPoint(x: 31 * k, y: 12 * k)); lente.addLine(to: CGPoint(x: 42 * k, y: 6 * k))
                lente.addLine(to: CGPoint(x: 42 * k, y: 24 * k)); lente.addLine(to: CGPoint(x: 31 * k, y: 18 * k)); lente.closeSubpath()
                ctx.stroke(lente, with: .color(cor), lineWidth: 1.4 * k)
                if m.vivo { ctx.fill(Path(ellipseIn: CGRect(x: 5.6 * k, y: 8.6 * k, width: 4.8 * k, height: 4.8 * k)), with: .color(Color(red: 0xE5 / 255, green: 0x48 / 255, blue: 0x4D / 255))) }
            }
            .frame(width: 44 * k, height: 30 * k)
            rotulo(m.vivo ? "Imagem ao vivo" : "Sem imagem")
        }
    }

    // ── notebook: cada fonte que passa por ele ──
    private var fontes: some View {
        VStack(alignment: .leading, spacing: 6 * k) {
            ForEach(m.fontes ?? [], id: \.nome) { f in
                HStack(spacing: 9 * k) {
                    Bolinha(estado: f.estado, k: k).frame(width: 14 * k)
                    Text(f.nome).font(.system(size: 12.5 * k)).foregroundColor(Cor.texto1).lineLimit(1)
                    Spacer(minLength: 0)
                    Text(f.texto).font(.system(size: 11 * k)).foregroundColor(CorEq.estado(f.estado)).lineLimit(1)
                }
            }
        }
    }
}

/// O que o sistema NÃO lê: o desenho VAZIO (sem ponteiro, nível ou marcha) — desenhoVazio da web.
struct DesenhoVazio: View {
    let desenho: String?
    let k: CGFloat
    private var tam: CGSize {
        switch desenho { case "tanque": return CGSize(width: 120, height: 74); case "volante": return CGSize(width: 74, height: 74)
        case "cambio": return CGSize(width: 100, height: 74); default: return CGSize(width: 120, height: 78) }
    }
    var body: some View {
        Canvas { ctx, _ in
            let cor = Cor.texto1.opacity(0.34), tx = Cor.texto1.opacity(0.40)
            let cheio = StrokeStyle(lineWidth: 1.2 * k), tracejado = StrokeStyle(lineWidth: 1.2 * k, dash: [3 * k, 4 * k])
            func P(_ x: CGFloat, _ y: CGFloat) -> CGPoint { CGPoint(x: x * k, y: y * k) }
            func linha(_ a: CGPoint, _ b: CGPoint, _ st: StrokeStyle? = nil) { var p = Path(); p.move(to: a); p.addLine(to: b); ctx.stroke(p, with: .color(cor), style: st ?? cheio) }
            func texto(_ t: String, _ pt: CGPoint, _ tam: CGFloat = 8, _ anc: UnitPoint = .center, _ c: Color? = nil) {
                ctx.draw(Text(t).font(.system(size: tam * k)).foregroundColor(c ?? tx), at: pt, anchor: anc)
            }
            switch desenho {
            case "tanque":
                var arco = Path(); arco.addArc(center: P(60, 62), radius: 46 * k, startAngle: .degrees(180), endAngle: .degrees(360), clockwise: false)
                ctx.stroke(arco, with: .color(cor), style: tracejado)
                linha(P(14, 62), P(22, 62)); linha(P(98, 62), P(106, 62)); linha(P(60, 16), P(60, 24))
                texto("VAZIO", P(12, 73), 8, .bottomLeading); texto("CHEIO", P(108, 73), 8, .bottomTrailing); texto("—", P(60, 56), 16, .bottom)
                ctx.stroke(Path(roundedRect: CGRect(x: 52 * k, y: 30 * k, width: 16 * k, height: 14 * k), cornerRadius: 2 * k), with: .color(cor), style: cheio)
                linha(P(68, 34), P(72, 38))
            case "volante":
                ctx.stroke(Path(ellipseIn: CGRect(x: 6 * k, y: 6 * k, width: 62 * k, height: 62 * k)), with: .color(cor), style: tracejado)
                ctx.stroke(Path(ellipseIn: CGRect(x: 29 * k, y: 29 * k, width: 16 * k, height: 16 * k)), with: .color(cor), style: cheio)
                linha(P(6, 37), P(29, 37)); linha(P(45, 37), P(68, 37)); linha(P(37, 45), P(37, 68))
                texto("— °", P(37, 25), 8, .bottom)
            case "cambio":
                linha(P(16, 37), P(84, 37))
                for x in [16.0, 44.0, 72.0] { linha(P(x, 17), P(x, 57)) }
                linha(P(84, 37), P(84, 57))
                for (x, y, t) in [(16.0, 10.0, "1"), (16, 64, "2"), (44, 10, "3"), (44, 64, "4"), (72, 10, "5"), (84, 64, "R")] {
                    ctx.fill(Path(ellipseIn: CGRect(x: (x - 7) * k, y: (y - 7) * k, width: 14 * k, height: 14 * k)), with: .color(CorEq.fundo))
                    ctx.stroke(Path(ellipseIn: CGRect(x: (x - 7) * k, y: (y - 7) * k, width: 14 * k, height: 14 * k)), with: .color(cor), style: StrokeStyle(lineWidth: 1.2 * k, dash: [2 * k, 3 * k]))
                    texto(t, P(x, y))
                }
            default:
                // pneus e suspensão: o carro visto de cima, um quadro por roda, sem número
                ctx.stroke(Path(roundedRect: CGRect(x: 34 * k, y: 4 * k, width: 52 * k, height: 70 * k), cornerRadius: 14 * k), with: .color(cor), style: cheio)
                for (t, x, y) in [("DE", 14.0, 6.0), ("DD", 82, 6), ("TE", 14, 52), ("TD", 82, 52)] {
                    ctx.stroke(Path(roundedRect: CGRect(x: x * k, y: y * k, width: 24 * k, height: 20 * k), cornerRadius: 4 * k), with: .color(cor), style: StrokeStyle(lineWidth: 1.2 * k, dash: [3 * k, 3 * k]))
                    texto("—", P(x + 12, y + 10))
                    texto(t, P(x + 12, y < 30 ? y + 30 : y - 3), 7, y < 30 ? .center : .bottom, Cor.texto1.opacity(0.32))
                }
                if desenho != "pneus" { linha(P(60, 18), P(60, 60), StrokeStyle(lineWidth: 1.2 * k, dash: [2 * k, 3 * k])) }
            }
        }
        .frame(width: tam.width * k, height: tam.height * k)
    }
}

/// O que fica por cima do 3D (barras de vista e de camada, cartão ou dica, força G), medido no espaço do palco — a placa não
/// cobre (22/11; na web: retEl de equipamentos-3d.js).
struct PorCimaDoPalco: PreferenceKey {
    static let espaco = "palcoEquipamentos"
    static let defaultValue: [String: CGRect] = [:]
    static func reduce(value: inout [String: CGRect], nextValue: () -> [String: CGRect]) { value.merge(nextValue()) { $1 } }
}
extension View {
    func medirPorCima(_ nome: String) -> some View {
        background(GeometryReader { g in Color.clear.preference(key: PorCimaDoPalco.self, value: [nome: g.frame(in: .named(PorCimaDoPalco.espaco))]) })
    }
}

/// Placas em volta do carro (22/11, «organizar as placas para em qualquer visão elas não atrapalharem»): o LUGAR de cada uma
/// vem pronto do diretor (P1TV.arrumarPlacas = web/command-box/placas-equipamentos.js, a mesma conta da web). O ALVO de cada
/// sensor aparece sempre, ligado à placa por uma linha na cor do status. O ESCOLHIDO (22/11, «deixa mais forte a linha e a
/// bolinha onde está»): linha grossa e cheia com brilho dourado, alvo 1,45× com anel pulsando na cor do status, placa de borda dourada;
/// os outros esmaecem — o mesmo desenho da web (.sel / .esm de equipamentos-3d.js).
struct RotulosEquipamentos: View {
    @ObservedObject var d: DiretorEquipamentos
    let pacote: Equipamentos
    let k: CGFloat
    let tamanho: CGSize

    /// Cor da linha de cada estado (as da web: verde .62, laranja .70, aguardando .42, sem leitura .26 tracejada); a do
    /// escolhido é cheia (verde, laranja, .92, .72).
    private func corLinha(_ e: String, sel: Bool) -> Color {
        switch e {
        case "ok": return CorEq.estado("ok").opacity(sel ? 1 : 0.62)
        case "parado": return CorEq.estado("parado").opacity(sel ? 1 : 0.70)
        case "aguardando": return Cor.texto1.opacity(sel ? 0.92 : 0.42)
        default: return Cor.texto1.opacity(sel ? 0.72 : 0.26)
        }
    }

    /// O ponto da borda da placa mais perto do alvo (nil = o alvo está em cima da placa).
    private func borda(_ p: CGRect, _ s: CGPoint) -> CGPoint? {
        let b = CGPoint(x: max(p.minX, min(p.maxX, s.x)), y: max(p.minY, min(p.maxY, s.y)))
        return hypot(b.x - s.x, b.y - s.y) < 12 * k ? nil : b
    }

    var body: some View {
        let W = tamanho.width, H = tamanho.height
        let temSel = d.sel != nil
        // o escolhido por último (por cima dos outros)
        let itens = pacote.itens.sorted { a, b in (a.id == d.sel ? 1 : 0) < (b.id == d.sel ? 1 : 0) }
        ZStack(alignment: .topLeading) {
            // linhas: de cada alvo do sensor à borda da placa, na cor do status
            ForEach(itens) { it in
                if let p = d.placas[it.id] {
                    let apagado = d.filtro != nil && d.filtro != it.estado, sel = d.sel == it.id
                    Path { c in
                        for q in d.projetados[it.id] ?? [] {
                            guard let s = q, let b = borda(p, s) else { continue }
                            c.move(to: s); c.addLine(to: b)
                        }
                    }
                    .stroke(corLinha(it.estado, sel: sel),
                            style: StrokeStyle(lineWidth: (sel ? 2.8 : 1.25) * k, lineCap: .round, dash: it.estado == "fora" && !sel ? [3 * k, 4 * k] : []))
                    .shadow(color: sel ? Cor.ouro.opacity(0.85) : .clear, radius: sel ? 3 * k : 0)
                    .opacity(apagado ? 0.25 : temSel && !sel ? 0.22 : 1)
                }
            }
            // alvos: um por ponto do sensor, sempre
            ForEach(itens) { it in
                let apagado = d.filtro != nil && d.filtro != it.estado, sel = d.sel == it.id
                ForEach(Array((d.projetados[it.id] ?? []).enumerated()), id: \.offset) { _, q in
                    if let s = q, s.x > -20, s.y > -20, s.x < W + 20, s.y < H + 20 {
                        AlvoSensor(estado: it.estado, sel: sel, k: k)
                            .position(s)
                            .opacity(apagado ? 0.25 : temSel && !sel ? 0.35 : 1)
                    }
                }
            }
            // placas
            ForEach(itens) { it in
                if let p = d.placas[it.id] {
                    let apagado = d.filtro != nil && d.filtro != it.estado, sel = d.sel == it.id
                    HStack(spacing: 7 * k) {
                        Bolinha(estado: it.estado, k: k)
                        VStack(alignment: .leading, spacing: 1 * k) {
                            Text(it.curto).font(.system(size: 11.5 * k, weight: .medium)).foregroundColor(Cor.texto1)
                            Text((d.indice?.nomeEstado[it.estado] ?? it.estado).uppercased()).font(.system(size: 9 * k)).tracking(9 * 0.12 * k)
                                .foregroundColor(CorEq.estado(it.estado))
                        }
                    }
                    .lineLimit(1).fixedSize()
                    .padding(.leading, 7 * k).padding(.trailing, 9 * k).padding(.vertical, 4 * k)
                    .frame(width: p.width, height: p.height, alignment: .leading)
                    .background(RoundedRectangle(cornerRadius: 7 * k).fill(Color(red: (sel ? 10 : 6) / 255, green: (sel ? 12 : 8) / 255, blue: (sel ? 18 : 14) / 255).opacity(sel ? 0.94 : 0.84)))
                    .overlay(RoundedRectangle(cornerRadius: 7 * k).stroke(sel ? Cor.ouro : it.estado == "parado" ? CorEq.estado("parado").opacity(0.55) : Cor.texto1.opacity(0.10), lineWidth: 1))
                    .shadow(color: sel ? Cor.ouro.opacity(0.35) : .clear, radius: sel ? 4 * k : 0)
                    .opacity(apagado ? 0.28 : (it.estado == "fora" ? 0.62 : 1) * (temSel && !sel ? 0.5 : 1))
                    .offset(x: p.minX, y: p.minY)
                }
            }
        }
        .frame(width: tamanho.width, height: tamanho.height, alignment: .topLeading)
        .allowsHitTesting(false)
    }
}

/// Alvo do sensor (o .eq-mk da web): fundo escuro, anel na cor do status, miolo cheio (vazado quando não há leitura).
/// O escolhido (22/11): 1,45× maior, anel mais grosso e um anel que pulsa para fora (eqPulso da web, 1,5 s).
/// SEMPRE NA COR DO STATUS (Flávio 22/11 20h4x: «a bolinha [...] deixa ela nas cores do status dela»): anel, miolo e pulso
/// do escolhido também — nunca dourado.
struct AlvoSensor: View {
    let estado: String
    let sel: Bool
    let k: CGFloat
    var body: some View {
        let cor = estado == "fora" ? Cor.texto1.opacity(0.40) : CorEq.estado(estado)
        ZStack {
            if sel {
                TimelineView(.animation(minimumInterval: 1 / 30)) { tl in
                    let f = CGFloat(tl.date.timeIntervalSinceReferenceDate.truncatingRemainder(dividingBy: 1.5) / 1.5)
                    Circle().stroke(cor, lineWidth: 1.6 * k).frame(width: 13 * k, height: 13 * k)
                        .scaleEffect(1 + 1.3 * f).opacity(0.95 * (1 - f))
                }
            }
            Circle().fill(Color(red: 3 / 255, green: 5 / 255, blue: 9 / 255).opacity(sel ? 0.78 : 0.62)).frame(width: 22 * k, height: 22 * k)
            Circle().stroke(cor, lineWidth: (sel ? 2.4 : 2) * k).frame(width: 13 * k, height: 13 * k)
            if estado != "fora" { Circle().fill(cor).frame(width: 5.2 * k, height: 5.2 * k) }
        }
        .scaleEffect(sel ? 1.45 : 1)
    }
}

// 22/11 item D (painel p1fast-desempenho-appletv-1241): a tela só se refaz quando o PACOTE dela muda (o 3D e as placas andam
// pelo diretor, que a tela observa à parte — isso continua igual). Ver TelaFrenagem.swift.
extension TelaEquipamentos: Equatable {
    nonisolated static func == (a: TelaEquipamentos, b: TelaEquipamentos) -> Bool { MainActor.assumeIsolated { a.pacote == b.pacote } }
}
