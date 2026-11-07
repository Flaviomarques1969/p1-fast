// swift-tools-version:5.10
// Prova permanente (30/10/2026): conta da nuvem vencida + celular sem internet
// NÃO pode cair na tela de e-mail e senha. Compila o SessionManager.swift REAL
// do app (link simbólico) contra a mesma versão do SDK que o app usa.
// Rodar: ios/provas/sessao-sem-internet/provar.sh
import PackageDescription

let package = Package(
    name: "ProvaSessao",
    platforms: [.macOS(.v13)],
    dependencies: [
        .package(url: "https://github.com/supabase/supabase-swift", exact: "2.48.0"),
    ],
    targets: [
        .executableTarget(
            name: "ProvaSessao",
            dependencies: [.product(name: "Supabase", package: "supabase-swift")]
        ),
    ]
)
