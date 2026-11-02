# OBRA — App nativo da Apple TV (tvOS) para a TV do box · aberta 02/11/2026 ~18h50

Pedido dele (02/11): "na TV Box, nós precisamos de um aplicativo rodando lá, no Apple TV, não pode ser [...] página web
[...] nós sempre vamos usar esse Apple TV que está aqui" → recomendação aceita ("vamos fazer isso").
Janela: «P1FAST - app da Apple TV» · território p1fast-appletv: ios/p1fast-tv, docs/ARQUITETURA_DEFINITIVA.md, esta pasta.

## Fatos de partida (conferidos 02/11)
- Apple TV «Apple Cinema (4)» = AppleTV6,2 (Apple TV 4K 1ª ger.), tvOS 26.6.1 (dns-sd _airplay).
- Xcode 26.4.1, kit tvOS 26.4: SEM WebKit (não dá para embrulhar a página), COM JavaScriptCore/SwiftUI/AVKit.
- supabase-swift: .tvOS(.v16) ok · daily-client-ios: só iOS (vídeo = outro caminho, etapa 3).
- Cérebro da TV (web/command-box/cerebro/*.js + dependências): 0 referência a página → roda no JavaScriptCore.
- Assinatura: Personal Team grátis K3MU9U9952 (perfil vale 7 dias). Definitivo = conta paga (decisão/ação DELE).
- Canal: Supabase Realtime broadcast `cockpit-bubi-*`, evento 'gps' em lote (web/cockpit/cloud-bridge.js).
  Teste = cockpit-bubi-dev-appletv (emissor-sabado.mjs). Produção = cockpit-bubi-live (o app só OUVE).

## Arquitetura
canal ao vivo (Swift, supabase-swift) → payload 'gps' → JavaScriptCore: pontosDoGps + filtro de repetidos +
criarCerebroGpsTv().feedGps (o MESMO código da TV web, empacotado por esbuild a partir da fonte) → snapshot JSON
→ SwiftUI desenha. O cérebro NÃO é copiado à mão: o pacote JS nasce da fonte a cada build (tools/empacotar-cerebro.mjs).

## Etapas
1. Esqueleto: pista + carro + velocidade + volta/tempo/última/melhor + selo AO VIVO/SEM SINAL, no simulador e na TV.
2. Tela completa igual à web (curvas, Δ, gráfico da volta, referência).
3. Vídeo (sem Daily no tvOS).
4. Documento de arquitetura: Fire TV (16/06) → Apple TV (decisão dele 02/11).

## Estado
02/11 ~19h00 — feito (nada compilado ainda):
- ios/p1fast-tv/tools/package.json + npm install (esbuild 0.24.0, só nesta pasta; package.json da raiz é território da
  janela p1fast-replay-tv — não tocar).
- ios/p1fast-tv/tools/entrada-cerebro.js: expõe globalThis.P1TV {reiniciar, conexao(s), gps(payloadJson, agoraMs),
  quadro(agoraMs) → JSON {selo{codigo,texto,sats}, fresco, carro{x,y,kmh}, kmh, volta{n,decorridoS}, ultima, melhor,
  deltaUltimaS, nVoltas, kmSessao, rastro[[x,y,kmh]]}, pista() → {viewBox:[130,110,580,660], pontos:POLILINHA}}.
  Liga as MESMAS casas da página (mockup linhas 8764 e 9449-9476): pontosDoGps + criarFiltroRepetidos + criarSinalTv
  (chegou/estado/conexao) + criarCerebroGpsTv({guardarVoltas:true}).
- ios/p1fast-tv/tools/empacotar-cerebro.mjs: gera Resources/cerebro-tv.js (IIFE, es2020, impressão sha256 da fonte
  no cabeçalho); exporta montarPacote() para a catraca. AINDA NÃO RODADO.
REGRA DO PROJETO conferida: CLAUDE.md "UMA entrada, UM cérebro" + docs/CONTRATO_DADOS.md:21-22,113 (proibido
createClient numa TELA web; trava tests/node-smoke-arquitetura-dado.mjs olha arquivos web/ios listados). Precedente
nativo: o app iOS já ouve/publica o canal em Swift (ios/p1fast-ios/Sources/Telemetry/RealtimeCockpitTransport.swift:32
`client.realtimeV2.channel(topic)`, CockpitGpsPublisher.swift). Desenho do app: UMA ponte Swift (molde =
RealtimeCockpitTransport) + o MESMO cérebro JS → a tela SwiftUI só exibe. Registrar o novo consumidor em
docs/CONTRATO_DADOS.md = território da janela p1fast-replay-tv → SendMessage, nunca editar.
PRÓXIMO: (1) node tools/empacotar-cerebro.mjs; (2) tools/provar-cerebro.mjs = catraca (pacote em dia com a fonte +
roda num contexto SEM navegador alimentado com pontos e devolve volta/selo; controles: pacote velho REPROVA);
(3) project.yml tvOS (xcodegen, team K3MU9U9952, bundle com.flaviomarques.p1fast.tv, tvOS 17, Supabase product,
isIdleTimerDisabled = true para a Apple TV não dormir); Sources: CanalAoVivo.swift (molde RealtimeCockpitTransport,
canal configurável, padrão de teste cockpit-bubi-dev-appletv), Cerebro.swift (JSContext + cerebro-tv.js),
TelaTV.swift (SwiftUI fundo preto, pista, carro, HUD, selo); (4) build no simulador tvOS + foto com o emissor no ar;
(5) parear a Apple TV (passo dele) e instalar.

## RETOMADA 1102-1849 (02/11 18h50, janela nova depois do /clear)
Passe × conferido agora: arquivos tools/entrada-cerebro.js, empacotar-cerebro.mjs, package.json existem (18:48), Sources/
e Resources/ vazios = bate com "nada compilado". Território p1fast-appletv ativo (ios/p1fast-tv, ARQUITETURA_DEFINITIVA,
esta pasta). 2º plano vivo: emissor PID 89183 (log 18:50:18, recusadas 0, gravação avançando), Python 94913, túneis
21700/94914. Sigo do PRÓXIMO 1 (empacotar).

02/11 19h01 — feito nesta janela (depois da RETOMADA 1102-1849):
- empacotar-cerebro.mjs: absWorkingDir = raiz (impressão estável de qualquer pasta) + opção `plugins` (só p/ controle).
- entrada-cerebro.js: + P1TV.nuvem() → {url, chave} lidos de web/cockpit/supabase-config.js (chave pública anon, sem 2ª cópia).
- Resources/cerebro-tv.js GERADO (87 KB, 15 fontes, impressão fe8e4aef3632f7f4). Usa só `globalThis` (0 window/document/
  setTimeout/console/Date.now — conferido por varredura).
- tools/provar-cerebro.mjs = CATRACA: `node provar-cerebro.mjs` → RESULTADO: 28/28 APROVADO (pacote em dia; contexto vm
  pelado sem console; 3 voltas 100/96/98 s no desenho oficial invertido pela amarração → nVoltas 3, última ≈98, melhor = 2ª,
  Δ ≈+2, selo AO VIVO; controles: fonte mudou → reprova, 10 s sem dado → SEM SINAL, nuvem caiu → SEM CONEXÃO, repetido → 0,
  iPhone → 0, JSON estragado → 0). Triagem da 1ª rodada: 1 falha = RÉGUA (V8 do Node 26 põe `console` em todo contexto) → régua
  apaga o console antes; 0 falha do sistema.
- project.yml (tvOS 17, team K3MU9U9952, bundle com.flaviomarques.p1fast.tv, Supabase 2.x, P1TV_CANAL=cockpit-bubi-dev-appletv
  no Info.plist) + xcodegen OK → p1fast-tv.xcodeproj (esquema p1fast-tv).
- Sources: Cerebro.swift (JSContext, Quadro/Pista/Nuvem Decodable), CanalAoVivo.swift (supabase-swift 2.55: onBroadcast "gps"
  → msg["payload"] → JSON → cérebro; onStatusChange → conexao; religa 2 s…30 s; só religa "unsubscribed" depois de ter
  assinado), App/P1FastTVApp.swift (ModeloTV, Timer 10 Hz, isIdleTimerDisabled), TelaTV.swift (fundo #0A0E18, pista+rastro
  corKmh+carro, velocidade, volta/última/melhor/Δ, selo, rodapé). NADA COMPILADO AINDA.
- ACHADO: o Mac NÃO tem o simulador tvOS (só iOS 26.4; kit tvOS 26.4 + Simulator SDK sim); disco com 12 GB livres → não
  baixei o runtime (~4 GB, estimativa). Plano: (a) compilar p/ Apple TV real sem assinatura (prova de que fecha);
  (b) harness macOS (SwiftPM, mesmo Cerebro.swift + CanalAoVivo.swift + TelaTV.swift) ouvindo o canal de teste com o emissor
  no ar e ImageRenderer → PNG 1920×1080 = foto da tela com dado real; (c) Apple TV real quando ele parear.
Fila pesada às 18h5x: ocupada (WHATSAPP na vez, AGENDA e PRODUTOS esperando) → o build vai pela na-fila.sh em 2º plano.

## RETOMADA 1102-1900 (02/11 ~19h03, janela nova depois do /clear)
Passe × conferido agora: território p1fast-appletv é desta janela (ttys000, viva). Sources/ (Cerebro, CanalAoVivo, TelaTV,
App/P1FastTVApp + Info.plist), project.yml e p1fast-tv.xcodeproj existem (18:57–18:59) = bate com "escrito, não compilado".
2º plano vivo: emissor 89183 (19:02:16 rodada 3, 700 s de 841, recusadas 0), Python 94913, túneis 21700/94914. Fila: VEZ livre.
Sigo do PRÓXIMO 1 (build tvOS sem assinatura pela fila, saída no scratchpad desta sessão 01cf2962).

02/11 ~19h15 — feito nesta janela (depois da RETOMADA 1102-1900):
- COMPILOU PARA A APPLE TV REAL: `xcodebuild -target p1fast-tv -sdk appletvos26.4 -arch arm64 CODE_SIGNING_ALLOWED=NO
  SYMROOT/OBJROOT no scratchpad` → ** BUILD SUCCEEDED ** (build-tv3.txt, 3560 linhas), 0 aviso em ios/p1fast-tv/Sources;
  p1fast-tv.app 11 MB, Mach-O arm64, DTPlatformName appletvos, MinimumOS 17.0, P1TV_CANAL cockpit-bubi-dev-appletv,
  cerebro-tv.js dentro. ACHADO Xcode 26: por ESQUEMA (`-scheme`, com `-destination generic/platform=tvOS` ou com `-sdk`)
  recusa "tvOS 26.4 is not installed" / "Found no destinations" sem o componente tvOS baixado; por ALVO (`-target`) compila.
  Assinar e instalar na Apple TV pelo Xcode vai exigir o componente (e o pareamento + conta) — passo da instalação.
- ModeloTV saiu de App/P1FastTVApp.swift para Sources/ModeloTV.swift (sem UIKit; `ligar(canal:)` opcional, nil = Info.plist)
  para a bancada do Mac compilar o MESMO arquivo. Backup: scratchpad 01cf2962/backup-1905/.
- Trava de arquitetura (tests/node-smoke-arquitetura-dado.mjs) cobre o app: lista nasce da PASTA ios/p1fast-tv/Sources;
  fora de CanalAoVivo.swift, SupabaseClient(/.realtimeV2/createClient reprova; controles: TelaTV.swift tem de aparecer,
  a régua tem de enxergar a conexão na ponte; contrato tem de citar a ponte. 47/0; controle negativo (arquivo temporário
  com SupabaseClient) → 47/1, apagado → 47/0.
- docs/CONTRATO_DADOS.md: ponte do app na tabela da entrada + parágrafo + item 6 da trava. docs/ARQUITETURA_DEFINITIVA.md:
  §7 decisão 02/11 por cima (16/06 preservado como histórico), tabela, fluxo, ponto em aberto 1. CLAUDE.md do projeto:
  linha "Box cockpit". package.json: `smoke:tv-app` (npm ci na pasta tools + provar-cerebro) no fim do `smoke`.
  Território: reservas da p1fast-replay-tv (janela fechada) caíram; reivindicadas para p1fast-appletv.

02/11 ~19h20 — provas desta rodada:
- Teste geral passo a passo (passos lidos do package.json, roteiro scratchpad 01cf2962/rodar-smoke-um-a-um.mjs, saída
  smoke-um-a-um.txt): PASSOS 92 · ok 91 · falha 1 = node-smoke-schema-parity (PG 48×46 tabelas, GRDB 41×38, checklist_item/
  checklist_tique). TRIAGEM: dívida antiga, NÃO desta obra — entradas do teste (supabase/migrations, ios/p1fast-core
  Migrations.swift, src/core/entities.js) com git diff vazio; checklist_tique entrou em ee5eadc6b 19/06. smoke:tv-app e
  arquitetura (47/0) passaram dentro do geral.
- Bancada do Mac (scratchpad 01cf2962/harness-tv: SwiftPM com links para Cerebro/CanalAoVivo/ModeloTV/TelaTV do app +
  main.swift; `swift build` 58 s, saída 0). Rodada de 45 s no canal de teste (harness-saida.txt): selo ao-vivo do 1º ao
  último segundo, kmh 46–121, carro andando, rastro 4→236 pontos, 328 mensagens, falha nenhuma; fotos 1920×1080 em
  scratchpad 01cf2962/fotos-tv/tela-{00,20,40,45}s.png. Sem tempo de volta (45 s < 1 volta) → rodada LONGA de 240 s em
  2º plano: saída harness-longa.txt, fotos em fotos-tv-longa/ (a cada 20 s).
- A CONFERIR na foto: o rastro aparece ~20–30 px por dentro do traçado cinza em alguns trechos (curva central e reta da
  direita) — comparar com a TV web no mesmo canal antes de mostrar a ele (mesmo cérebro e mesma conversão; pode ser o
  próprio GPS da gravação). Não mexi em nada por isso.
PRÓXIMO: ler harness-longa.txt (voltas/última/melhor) + foto final; comparar rastro com a TV web; abrir a melhor foto para
ele pelo abridor; instalação = ele parear a Apple TV (Ajustes → Controles e Dispositivos → App Remote e Dispositivos) e eu
baixar o componente tvOS do Xcode (estimativa ~4 GB; disco 14 GB livres) ou tentar devicectl com o .app assinado.

## RETOMADA 1102-1919 (02/11 ~19h20, janela nova depois do /clear)
Passe × conferido agora: reserva p1fast-appletv é desta janela (ttys000). Bancada longa VIVA (PID 72813, t=83 s às 19:20,
selo ao-vivo, falha nenhuma, 0 volta ainda — termina ~19h22). 2º plano vivo: emissor 89183 (rodada 5, recusadas 0),
Python 94913, túneis 21700/94914. Sigo do PRÓXIMO 1 (ler voltas da rodada longa) e 2 (rastro × TV web).
