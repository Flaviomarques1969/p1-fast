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

02/11 ~19h30 — feito nesta janela (depois da RETOMADA 1102-1919):
- TRIAGEM do "rastro por dentro": scratchpad 01cf2962/medir-desvio.mjs (distância de cada posição do carro da bancada
  até a POLILINHA, espaço do viewBox) sobre harness-longa.txt (240 pontos): mediana 4,7 un; 35 pontos fora da faixa
  (>11 un), TODOS na saída do box (t=1–35 s: carro parado no box a 20 un do traçado, depois a via dos boxes até 55 un);
  na volta cronometrada (60 pontos) máx 9,8 un = dentro da faixa. = RÉGUA (meu olho na foto), 0 erro do sistema.
- ACHADO DE VERDADE: a TV web desenha pista/rastro/carro dentro do grupo .track-transformed (rotate -106°, scale 1,14,
  translate 300/-24, origem 596.55/580.11 — o mesmo em todas as vistas do Command Box); o app desenhava SEM giro =
  pista de lado na Apple TV. CONSERTO: entrada-cerebro.js (GIRO_ATELIER + matrizDoGiro; pista() leva giro{matriz,origem}),
  Cerebro.swift (Pista.giro obrigatório + aplicar), TelaTV.swift (pista, rastro e carro pelo giro; enquadra a pista já
  girada; larguras × escala do giro). Pacote refeito (impressão 5f5afb5668a4dc7c). Backup: scratchpad 01cf2962/backup-1930/.
  Matriz do app = a do Chrome (getComputedStyle da .track-transformed na TV web): -0.31423,-1.09584,1.09584,-0.31423,
  -120.568,-321.210.
- CATRACA provar-cerebro.mjs: +2 (giro lido da regra CSS do mockup, não digitado; controle -90° → reprova) = 30/30.
- Tempo de volta app × TV web, mesmo canal: TV web v1 +5,25 · v2 +1,33 · v3 melhor 2:37.341 (19h30); bancada 6 min
  (harness-6min.txt) fechou a mesma volta da v2 em 158,7 s (= 2:37.341 + 1,33 = 158,67). Numeração: cada tela conta
  desde que começou a ouvir (a bancada entrou depois da web).
- Apple TV real: xcodebuild -target … -configuration Debug SYMROOT sym-tv OBJROOT obj-tv → BUILD SUCCEEDED (build-tv5.txt),
  0 aviso nas Sources, cerebro-tv.js dentro do .app = pacote novo. (build-tv4 falhou só por SYMROOT/Release novos: Supabase
  não resolvido — comando errado meu, refeito com o da 19h15.)
- Provas permanentes depois do giro: arquitetura 47 ok / 0 fail; npm run smoke:tv-app 30/30 APROVADO.
EM 2º PLANO às ~19h32: (a) bancada CONGELADA 7 min (scratchpad 01cf2962/bancada-congelada, binário+cérebro ANTIGOS, sem
giro — mede só voltas): harness-7min.txt + IMPRESSAO-ANTES/DEPOIS.txt (termina ~19h34; espera última = v3 da web 157,3 s
e a v4 com melhor/Δ); (b) bancada NOVA com o giro: swift build pela fila + 60 s → harness-giro.txt, fotos-tv-giro/.
PRÓXIMO: ler (a) e conferir contra a TV web (ver vista-piloto no meu controle); ver foto de (b) × tv-web-1930.png (mesma
orientação?); abrir a melhor foto para ele pelo abridor; instalação = ele parear a Apple TV + componente tvOS do Xcode.

## RETOMADA 1102-1931 (02/11 ~19h34, janela nova depois do /clear)
Passe × conferido agora: reserva p1fast-appletv é desta janela (ttys000). Bancada NOVA com giro (harness-giro.txt): 61
linhas falha=-, foto tela-60s.png = pista na MESMA orientação da TV web (reta longa embaixo, largada embaixo à esquerda,
mesmos laços; proporção larg/alt ≈1,2 nas duas). Bancada CONGELADA 7 min ainda viva às 19:33 (t=382): voltas 157,3 (t=163)
e 177,0 (t=332); TV web no meu controle às 19:33: v4 +19,70 sobre v3 2:37,341 = 177,04 → bate. 2º plano vivo: emissor
89183 (rodada 6 desde 19:32:56, recusadas 0), Python 94913, túneis 21700/94914.
Sigo: rodada nova do app girado longa (foto com ÚLTIMA/MELHOR preenchidos) + caminho de instalação na Apple TV.

02/11 ~19h40 — depois da RETOMADA 1102-1931:
- Bancada CONGELADA 7 min terminou: SAIDA=0, IMPRESSAO IGUAL (vale), 0 linha com falha; voltas 157,3 (t=163) e 177,0
  (t=332) = v3 2:37,341 e v4 +19,70 da TV web (ver vista-piloto 19:33).
- Rodada do app GIRADO (binário novo, harness-giro-voltas.txt, fotos-tv-giro-voltas/): volta fechada 162,6 s em t=230
  = v1 da web (2:37,341 + 5,25 = 162,59); foto tela-240s.png = ÚLTIMA/MELHOR 2:42.586, pista na orientação da web.
  Impressão tirada à mão às 19:39:17 (t=261) = igual à de antes → vale; rodada encerrada em t≈265 para mexer no rodapé
  (o pkill levou junto o laço de acompanhamento: saída 144, sem efeito no dado).
- Rodapé da tela: "1 voltas · 8.3 km" → "1 volta · 8,3 km" (TelaTV.swift rodape). Catracas: arquitetura 47/0, smoke:tv-app 30/30.
- Instalação: Apple TV «Apple Cinema (4)» na rede (AirPlay), NÃO em modo de pareamento (sem _remotepairing-manual-pairing);
  devicectl vê só relógio + 2 iPhones; Mac TEM tvOS_DDI em /Library/Developer/DeveloperDiskImages; certificado Apple
  Development válido (2). Espera em 2º plano: scratchpad 01cf2962/esperar-appletv-pareamento.sh (sai quando a TV entra na
  tela de pareamento). Roteiro pronto: instalar-na-appletv.sh <id> (compila ASSINADO -allowProvisioningUpdates
  -allowProvisioningDeviceRegistration → devicectl install → launch).
- 04/11 20h50: janela «P1FAST - freadas por volta (PC e TV)» assumiu este app para a aba Freadas; ver ~/Projetos/p1fast-worktrees/freadas-voltas/.claude-exec/obra-freadas-20261104/FICHA.md

## 04/11 ~21h10 — aba «Freadas» (obra-freadas-20261104)
TabView «Ao vivo» | «Freadas» compilada (appletvos, BUILD SUCCEEDED) e fotografada na bancada macOS com a gravação 31/10 11h19;
provar-cerebro 40/40 e smoke:tv-app 40/40 depois dos retoques. Instalação junto com a próxima, quando ele parear a Apple TV.

## 05/11 16h–18h — tentativa de instalar a aba «Freadas» na Apple TV (pendência p1fast-freadas-appletv-20261105)
- provar-cerebro 40/40 APROVADO (16:05). Apple TV «Apple Cinema (4)» na rede (dns-sd _airplay), NÃO pareada e nunca entrou
  em modo de pareamento (vigia de 2 h, 16:05–18:06: nenhum _remotepairing-manual-pairing; devicectl = relógio + 2 iPhones).
- Componente tvOS 26.4 (23L243a, arm64, 3,76 GB) baixado e instalado (xcodebuild -downloadPlatform tvOS); disco 15 GB livres.
  Com ele, compilar por ESQUEMA funciona: -scheme p1fast-tv -destination generic/platform=tvOS CODE_SIGNING_ALLOWED=NO
  → BUILD SUCCEEDED, 0 aviso nas Sources ($TMPDIR/p1fast-tv-dd-aquecer.txt).
- Recriados nesta pasta: instalar-na-appletv.sh <id> <udid> (assinado apontando o udid da TV → confere perfil → devicectl
  install → launch; --testar = pré-requisitos ok) e emissor-canal-teste.mjs (gravação → cockpit-bubi-dev-appletv no ritmo
  real, em laço; recusa cockpit-bubi-live — controle: saída 3; teste curto 3/3 enviadas). Lê a fixture
  web/command-box/fixtures/volta-sozinha-2026-10-31/sessao-2026-10-31T14-19-34-408.json.gz (conversão = byte a byte o
  msgs.jsonl da bancada de 04/11).
- Falta só: ele parear a TV → instalar-na-appletv.sh → emissor → conferir a aba na TV. Pendência com o texto novo, dispara
  de novo quinta 12/11 16h. Nada no ar, sem PACOTE.

## 06/11 00h30–02h39 — 2ª tentativa (ele: "apple tv está ligado", depois "faça vc")
- TV ligada e visível (AirPlay em Apple-Cinema-4.local:7000), mas NUNCA entrou na tela de pareamento nas 2 h (os anúncios
  _remotepairing/_apple-mobdev2 da rede eram do iPhone dele — conferido por dns-sd -L e arp).
- Novo nesta pasta: esperar-e-parear.sh — quando a TV abre a tela, o Mac pede o pareamento pelo devicectl (sem Xcode),
  com o código entrando por FIFO ($TMPDIR/p1fast-appletv-parear/codigo.fifo). Leitura do código pela entrada NÃO VERIFICADA.
- Conta Apple no Xcode presente às 02h40 (lista de contas não vazia; outra janela a recolocou 00:56).
- Pendência p1fast-freadas-appletv-20261105 com o texto novo; dispara quinta 12/11 16h. Nada no ar.

## 06/11 — aviso da janela «P1FAST - fila da arquitetura (item 4)»: regra nova da cor do rastro
- A fonte web/command-box/cerebro/cerebro-gps-tv.js mudou no ramo claude/acelerar-rolar-20261106 (commits 3bc429cea +
  2952dd246; ponta 0a654d6ec): faixa do meio do G (−0,10 < gLong < +0,10) decide pela velocidade do GPS — embalo só se cai
  ≥ 1 km/h por s (EMBALO_KMH_S = −1.0), acertado pela derivada ±0,5 s (JANELA_FASE_MS = 500); faseDe(gLong, dvKmhS).
- Conferido aqui: este ramo e o pacote da TV têm a regra ANTIGA (faseDe(gLong) só pelo G, linha 96; EMBALO_KMH_S ausente);
  3bc429cea NÃO está neste ramo. Nada mudado: está no PACOTE-acelerar-rolar (esperando a frase), e a TV não entra nele.
- Quando for a vez da Apple TV: trazer a regra da fonte e regerar o pacote (tools/empacotar-cerebro.mjs → provar-cerebro.mjs
  → npm run smoke:tv-app), nunca editar cerebro-tv.js à mão.

## 06/11 ~09h40 — recado da janela «P1FAST - fila da arquitetura (item 6)» (decisões dele 06/11 09h36)
- Command Box passa a se chamar «TV Box» e vira APP dentro da Apple TV (= esta obra). Sala de vídeo fica na conta Daily
  do FAM Racing (fam-racing.daily.co), sem conta própria do P1 Fast.
- Ponto aberto (obra do replay, não desta instalação): gravação na nuvem da Daily (enable_recording 'cloud') é de plano pago
  pela documentação; o plano da conta fam-racing NÃO foi conferido — a chave DAILY_API_KEY está só no Vercel de produção
  (FICHA obra-replay-tv-20261030 linha 227: "não puxo sem ele"). Conferir exige a chave dele; não contar o replay como pronto.
- As 56 gravações antigas da nuvem vão sair do ar (pacote da outra janela, com a frase dele). A Apple TV NÃO depende delas:
  o emissor-canal-teste.mjs lê a gravação 31/10 da cópia LOCAL (web/command-box/fixtures/volta-sozinha-2026-10-31/*.json.gz).

## RETOMADA 1106-0949c (06/11 09h50, após /clear)
- Passe diz: nada instalado, TV nunca pareada, nada a fazer sem ele; pendência reabre quinta 12/11 16h.
- Conferido agora: pendência viva em ~/.claude/pendencias/esperando/p1fast-freadas-appletv-20261105.json — dias 4 (quinta),
  16:00–18:00, 1 vez por dia; retomada (3.400 caracteres) já cita 06/11 e esperar-e-parear.sh; `pendencia.sh testar` = GATILHO SIM
  (vigia só dispara dentro da janela de horário). Último disparo 05/11 → próximo é quinta 12/11 16h. Território: nenhum desta janela.
- Nenhuma mudança de código nesta retomada. Nada no ar, sem PACOTE.

## 06/11 21h42–21h47 — PAREADA E INSTALADA
- TV abriu a tela de pareamento 21:42 (ele em App Remote e Dispositivos). Lição: cada `devicectl manage pair` gera código NOVO na TV;
  o pedido tem que estar ESPERANDO (stdin num FIFO segurado por `sleep`) antes de ele ler o código; tentativa logo após outra falha
  com "Tunnel NWConnection closed" — repetir após 3 s. Código 617503 → "Paired with device" 21:45.
- Três identificadores da MESMA TV: 76E9B586-… (registro do pareamento; install recusa "does not support tunnel connections"),
  8608a76f34388fab00e2bcb636da9fb5fe33f523 (udid do Xcode → usar no instalar-na-appletv.sh 2º argumento) e
  1141E663-769C-5786-B3B1-58146AD26722 (o que fica «connected» no devicectl → usar para install/launch). AppleTV6,2, tvOS 26.6.1.
- instalar-na-appletv.sh: BUILD SUCCEEDED + "perfil inclui a TV"; install pelo 1º id falhou; `devicectl device install app --device
  8608…` instalou (21:46:13); launch pelo 1141E663 21:46:22; processo p1fast-tv vivo na TV.
- emissor-canal-teste.mjs com a fixture 31/10 em laço no cockpit-bubi-dev-appletv (canal do Info.plist do app instalado):
  conectado 21:46:48, 4206 mensagens/841 s por rodada. Falta: ele confirmar na tela da TV o que aparece (abas, Freadas).

## 12/11 16h02 — pendência p1fast-freadas-appletv-20261105 disparou de novo e foi CONCLUÍDA (já cumprida)
- O objetivo dela (parear a TV e instalar a aba «Freadas») está feito desde 06/11 21h46 (seção acima). A aba «Freadas» foi
  substituída em 07/11 pela coluna de VISÕES (Frenagem) e evoluiu até 12/11 (d6ccd1b1e, 999451a7a, 4c7d4f7ea…). Nada instalado
  nem emissor ligado nesta rodada. A prova do cérebro (provar-cerebro.mjs) ficou mais de 4 min sem resposta e foi interrompida: o resultado NÃO FOI VERIFICADO
  hoje (não é desta obra). Lembrete: o perfil grátis de 7 dias da TV vence por volta de 13/11.
