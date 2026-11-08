// Recorta os objetos da foto com o Vision do macOS e salva um PNG transparente por objeto encontrado.
// uso: swift recortar.swift <foto> <pasta-saida>
import Foundation
import Vision
import CoreImage
import AppKit

let args = CommandLine.arguments
let url = URL(fileURLWithPath: args[1])
let saida = URL(fileURLWithPath: args[2])
try? FileManager.default.createDirectory(at: saida, withIntermediateDirectories: true)

guard let ci = CIImage(contentsOf: url) else { print("nao abriu a foto"); exit(1) }
let handler = VNImageRequestHandler(ciImage: ci, options: [:])
let req = VNGenerateForegroundInstanceMaskRequest()
try handler.perform([req])
guard let obs = req.results?.first else { print("nenhum objeto"); exit(1) }
print("objetos encontrados:", obs.allInstances.count)
let ctx = CIContext()

func salvar(_ instancias: IndexSet, _ nome: String) throws {
    let buf = try obs.generateMaskedImage(ofInstances: instancias, from: handler, croppedToInstancesExtent: false)
    let img = CIImage(cvPixelBuffer: buf)
    let dest = saida.appendingPathComponent(nome)
    try ctx.writePNGRepresentation(of: img, to: dest, format: .RGBA8, colorSpace: CGColorSpace(name: CGColorSpace.sRGB)!)
    // caixa do objeto (pela máscara)
    let m = try obs.generateScaledMaskForImage(forInstances: instancias, from: handler)
    CVPixelBufferLockBaseAddress(m, .readOnly)
    let w = CVPixelBufferGetWidth(m), h = CVPixelBufferGetHeight(m), bpr = CVPixelBufferGetBytesPerRow(m)
    let base = CVPixelBufferGetBaseAddress(m)!.assumingMemoryBound(to: Float32.self)
    var x0 = w, y0 = h, x1 = 0, y1 = 0, n = 0
    for y in Swift.stride(from: 0, to: h, by: 4) {
        let linha = base.advanced(by: y * bpr / 4)
        for x in Swift.stride(from: 0, to: w, by: 4) where linha[x] > 0.5 {
            n += 1; x0 = min(x0, x); x1 = max(x1, x); y0 = min(y0, y); y1 = max(y1, y)
        }
    }
    CVPixelBufferUnlockBaseAddress(m, .readOnly)
    print(nome, "caixa x \(x0)-\(x1) y \(y0)-\(y1) (de \(w)x\(h)), amostras \(n)")
}

for i in obs.allInstances { try salvar(IndexSet(integer: i), "objeto-\(i).png") }
try salvar(obs.allInstances, "todos.png")
