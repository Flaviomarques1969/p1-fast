# Comissão TV Box — 07 · CONFERENTE (06/11/2026)

Só leitura no projeto: abri cada arquivo na linha citada, rodei grep e refiz as medições no Mac com a gravação real de
31/10 que está no repositório (`web/command-box/fixtures/volta-sozinha-2026-10-31/sessao-2026-10-31T14-19-34-408.json.gz`).
Não rodei nada contra a nuvem, a Daily nem o canal ao vivo. Documentação externa só da Apple, da Daily, da Cloudflare e do
LiveKit (URLs na tabela).

Alvo congelado durante a medição: as contas foram feitas no commit `debebbb08` (início da sessão). O único commit novo
(`26339e654`, auto-save 22:29) mexe só nos `.md` da comissão e na FICHA; `git diff debebbb08 26339e654 -- web ios docs`
vem vazio. Os 5 relatórios não mudaram depois da minha leitura (últimas gravações 22:12–22:21).

Scripts e saídas (pasta temporária desta sessão):
`/private/tmp/claude-501/-Users-imac-Projetos-p1fast-worktrees-tv-box-aovivo/7d55a478-15ed-493d-a07e-6b42881776d3/scratchpad/conferente/`
(`medir-3110.mjs`, `medir-3110-b.mjs`, `bench-pacote.mjs`, `bench-pacote-var.mjs`, `bench-pacote-cresce.mjs`,
`bench-replay.mjs`, `mime.swift` e os `.txt` de saída).

---

## 1. Placar

**137 afirmações conferidas: 127 CONFIRMADAS (10 delas com ressalva), 6 ERRADAS, 4 NÃO VERIFICÁVEIS.**
Origem da contagem: `grep -c` sobre a coluna "veredito" das 137 linhas numeradas da tabela abaixo, depois de escrita
(seção 2); 127 + 6 + 4 = 137, nenhum número repetido.

O que pesa na decisão do dono, em uma linha cada:
- As afirmações centrais da comissão estão de pé: as três referências "melhor", a volta 4 do box contaminando a melhor
  passagem, os 0,583 s do Placar, a freada cortada pelo loop da curva, o gVert/giroZ perdido no replay, o motor que não chega
  (só `gps` é ouvido), o 6.050 rpm do motor 1.4, as duas réguas do "no ponto" e a porta do app que não entrega os blocos.
- O erro de maior peso é de desempenho: o quadro que a tela pede 10 vezes por segundo NÃO é barato com o dado real do
  canal. Com gVert, o custo sobe de 0,03 ms para 8 ms ao longo de 14 minutos e continua crescendo (seção 3, item 1).
- A volta de Brasília mede ~5,3 km, não 2,1 km. A "linha do Δ" tem casas de ~27 m, não de ~10 m. O Δ ao vivo muda ~1,3 vez
  por segundo, não ~4. O próprio comentário do código (`cerebro-gps-tv.js:76`) está errado.
- A Apple TV do box é a 4K de 2017 (chip A10X), não a de 2021. O controle que veio com ela é o de superfície de toque, não o
  de clickpad.

---

## 2. Tabela

Legenda de autor: 01 engenheiro · 02 chefe de equipe · 03 piloto/coach · 04 diretor de TV · 05 arquiteto tvOS · B briefing.
"gps-tv" = `web/command-box/cerebro/cerebro-gps-tv.js`; "blocos" = `web/command-box/cerebro/cerebro-tv-blocos-gps.js`;
"freadas" = `web/command-box/cerebro/cerebro-freadas.js`; "mockup" = `_design-reference/mockup-command-box-vista-piloto.html`.

### A. Referência "melhor" e a volta do box

| # | Afirmação | Quem | Veredito | Evidência |
|---|---|---|---|---|
| 1 | O app mostra a melhor de TODAS as voltas, inclusive aquecimento/box | 01, 03 | CONFIRMADA | `entrada-cerebro.js:67` ← gps-tv:458-459 (reduce sem filtro de descarte). Na 31/10 não aparece na tela: nenhuma volta foi descartada, e a melhor é a v3 nas duas réguas (medir-3110) |
| 2 | O cérebro tem 3 referências "melhor": a de todas (gps-tv:458-459), a válida (blocos:305-307, freadas:103-104) e a passagem mais rápida por curva (blocos:311-313) | 01, 02, 03 | CONFIRMADA | código; no fim da 31/10: app v3, quadro/freadas v3, "curva da vez" v4 em 5 curvas (medir-3110-b) |
| 3 | Em 5 de 7 curvas a melhor passagem não está na melhor volta | 03 | CONFIRMADA | medir-3110: C01, Junção, Reta Oposta, Placar e S → v4; C2 e Bruxa → v3 |
| 4 | No Placar a melhor volta é 0,583 s mais lenta que a melhor passagem | 03 | CONFIRMADA | 8,850 (v3) − 8,267 (v4) = 0,583 s |
| 5 | A volta 4 (177 s) entrou no box sem ficar 20 s parada e não foi descartada | 03 | CONFIRMADA | 177,037 s; descartadas = []; v4 nunca abaixo de 5 km/h (mínima 28,3); recado em `.claude-exec/obra-replay-tv-20261030/FICHA.md:210-213` (parou ~7 s depois da linha, a gravação acabou ~10 s depois) |
| 6 | A volta 4 é a melhor passagem em 5 de 7 curvas; no S, 8,403 s × 9,2–9,4 | 03 | CONFIRMADA | S: v1 9,432 · v2 9,221 · v3 9,349 · v4 8,403 |
| 7 | A volta do box contamina a referência | 03 | CONFIRMADA (ressalva) | Contamina a melhor PASSAGEM (curva da vez, coach) e a ideal pelos trechos: 155,172 s com a v4, 156,651 s sem ela (1,48 s). NÃO contamina a melhor VOLTA nem a referência das freadas (v3) |
| 8 | A faixa da pisada de 31/10 inclui a volta 4 | 03 | CONFIRMADA | consistencia.voltas = 4 em 6 curvas (3 no S) |
| 9 | Faixas de 31/10: C01 23 · Reta Oposta 20,4 · Placar 16,8 · Junção 13,1 · C2 11,7 · S 3,8 · Bruxa 2,8 m | 03 | CONFIRMADA | medir-3110 (analisarFreadas), valores idênticos |
| 10 | Melhor volta de 31/10 = 157,341 s | 02, 03 | CONFIRMADA | v3 = 157,341 s |
| 11 | Ideal de 31/10 = 154,942 s (`P1 Fast/.claude-exec/arquitetura-dado-20261031/FICHA.md:173`) | 02 | CONFIRMADA (ressalva) | A FICHA diz isso (análise volta-sozinha, outro ramo). O cérebro desta worktree dá 155,172 s pelos trechos e 157,263 s pelos setores |
| 12 | Coach e quadro podem apontar curvas diferentes na mesma tela | 02 | CONFIRMADA | Medido: ao fechar a v3, o quadro não aponta perda (última = melhor), e o coach diz "CURVA DO PLACAR: perdeu 0,55 s (ref v2)" |
| 13 | `stint.mediaS` conta todas as voltas, inclusive aquecimento e box | 02 | CONFIRMADA | blocos:272, :281. Na 31/10 dá o mesmo valor (163,909 s) porque nada foi descartado |
| 14 | A consistência é calculada com todas as voltas, inclusive as descartadas | 02 | CONFIRMADA | gps-tv:537 |
| 15 | O Δ acumulado é contra a melhor da sessão (de todas as voltas) | 01, 04 | CONFIRMADA | blocos:271, :277, :287-291 |

### B. Loop da curva e freada

| # | Afirmação | Quem | Veredito | Evidência |
|---|---|---|---|---|
| 16 | "Loop curva" repete da linha de entrada até a de saída | 03 | CONFIRMADA | `cerebro-replay.js:241-245` usa inicioT/fimT do trecho = cruzamento das fronteiras (gps-tv:267-273) |
| 17 | Na 31/10, nas 7 curvas × 4 voltas, a pisada foi sempre antes da linha, entre −21,7 e −89,2 m | 03 | CONFIRMADA (ressalva) | 27 das 28 passagens frearam (o S da v4 ficou sem pisada medida). As 27 foram antes da linha, de −21,7 m (Placar v3) a −89,2 m (C2 v2) |
| 18 | Curva 01: distância ao ápice de 15,9 m na volta 1 | 03 | CONFIRMADA | v1 15,9 · v2 16,9 · v3 16,8 · v4 16,1 (sempre perto de 16 m, o que reforça a dúvida sobre o ponto do cadastro) |
| 19 | "No ponto" tem duas réguas: 3 m no desenho de 15/06 e 5 m no motivo da perda | 01 | CONFIRMADA | memória `p1-fast-frenagem-command-box-redesenho-2026-06-15.md:22, :27` (tol 3 m); blocos:231 (`cedo > 5`). A aba Freadas do app também usa 3 m (`TelaFreadas.swift:186, :202`), e o engenheiro não citou |
| 20 | `retomadaM` é medida pelo G (> +0,08 G) e não é PAce | 01, 03 | CONFIRMADA | blocos:44, :109; memória de trechos :18-19 |
| 21 | O início da freada = 2 pontos abaixo de −0,25 G | 01 | CONFIRMADA | blocos:42, :77, :100 |
| 22 | A freada só vale com G medido e zero do box | 01, 03, 04 | CONFIRMADA | blocos:72-73 |
| 23 | Ao vivo, só a entrada e a freada já são definitivas | 01, 03, 04 | CONFIRMADA | blocos:422-425 |
| 24 | Não existe a ponta de cada reta; a linha de entrada fica depois do começo da freada | 01 | CONFIRMADA | não há km/h máximo por trecho (gps-tv:268-273); blocos:45; item 17 (pisada sempre antes da linha) |
| 25 | Há duas definições de freada (G medido × velocidade do GPS) | 03 | CONFIRMADA | blocos:173-202 × :70-112 |

### C. Porta do app (o que o cérebro calcula e não chega à tela)

| # | Afirmação | Quem | Veredito | Evidência |
|---|---|---|---|---|
| 26 | A porta não importa `cerebro-tv-blocos-gps.js` e só entrega `quadro()` e `freadas()` | 01, 02, 04, 05 | CONFIRMADA | `entrada-cerebro.js:15-21, :55-107, :109-138` |
| 27 | Quase tudo de V1–V5 do engenheiro já é calculado pelos blocos (Δ ao vivo, faixa, quadro, perda, stint) | 01 | CONFIRMADA | blocos:273-291, :356-382, :391-478 |
| 28 | A porta joga fora a fase do rastro (passa só x, y e km/h) | 01, 03, 04, 05 | CONFIRMADA | `entrada-cerebro.js:71` × gps-tv:424-425 |
| 29 | A fase nova (G + velocidade do GPS na faixa do meio) só existe no ramo `claude/acelerar-rolar-20261106` | 01, 04 | CONFIRMADA | `git show` do ramo: `cerebro-gps-tv.js:111-117` (faseDe com dvKmhS) |
| 30 | A porta corta as séries e a trilha das freadas | 01, 04 | CONFIRMADA | `entrada-cerebro.js:78-96` (freadasEnxuto) |
| 31 | Fantasma: FONTE NÃO EXISTE (mas o perfil t, x, y, d existe) | 01, 03, 04, 05 | CONFIRMADA | grep "fantasma\|ghost" em `web/command-box/cerebro/` = 0; perfil em gps-tv:376-378, guardado em :277; mockup:8416 |
| 32 | O pacote não expõe "parado desde" nem o estado de box | 01, 02, 03, 04, 05 | CONFIRMADA | gps-tv:217 e :296-307 são internos; o snapshot (:506-553) não tem esse campo |
| 33 | Tendência do ritmo: FONTE NÃO EXISTE | 02 | CONFIRMADA | grep "tendencia" no cérebro = 0 |
| 34 | Contorno do G da sessão: FONTE NÃO EXISTE | 01 | CONFIRMADA | gps-tv:525-530 guarda só a volta atual e a última |
| 35 | "Nova melhor sobre a anterior": FONTE NÃO EXISTE | 04 | CONFIRMADA | o snapshot só tem a melhor atual (gps-tv:515) |
| 36 | O app nunca chama `reiniciar()` | 05 | CONFIRMADA | não há chamada em ModeloTV.swift nem em Cerebro.swift; só `provar-cerebro.mjs` chama |
| 37 | `aceitosGps` cresce sem teto, e as freadas refazem tudo a cada volta | 02, 05 | CONFIRMADA | `entrada-cerebro.js:43, :99-107, :121` |
| 38 | Os pontos guardados pelo app mantêm gVert e giroZ (chegam crus do canal) | 01, 03 | CONFIRMADA | `gps-fonte-unica.js:25-35` repassa o objeto inteiro; o notebook publica os dois (`MainWindow.Live.cs:617, :619`) |

### D. Canal, motor, selo, plano

| # | Afirmação | Quem | Veredito | Evidência |
|---|---|---|---|---|
| 39 | `CanalAoVivo` só ouve `gps`; o motor viaja em `sample` | 01, 02 | CONFIRMADA | `CanalAoVivo.swift:61-73` (um único onBroadcast "gps"); `cloud-bridge.js:132` |
| 40 | O `sample` da ponte web leva o carimbo da hora do envio | 01 | CONFIRMADA | `cloud-bridge.js:181, :221` (`tWall: Date.now()`) |
| 41 | Tudo roda na linha principal (canal, cérebro, relógio de 0,1 s) | 05 | CONFIRMADA | `CanalAoVivo.swift:68`; `Cerebro.swift:6, :96`; `ModeloTV.swift:43-45` |
| 42 | O quadro é pedido 10 vezes por segundo | 03, 04, 05 | CONFIRMADA | `ModeloTV.swift:43` |
| 43 | As freadas só são refeitas quando muda o número de voltas | 01 | CONFIRMADA | `ModeloTV.swift:56-58` |
| 44 | Cada mensagem (`mensagens += 1`) refaz a árvore SwiftUI inteira, inclusive a aba escondida | 05 | NÃO VERIFICÁVEL | O gatilho está no código (`ModeloTV.swift:15, :38`; `P1FastTVApp.swift:9, :16`). O efeito de redesenho só se mede no Instruments |
| 45 | Selo honesto e seus códigos | 01, 02, 04 | CONFIRMADA | `cerebro-tv-sinal.js:77-103` (:84, :87, :90, :92, :100, :102); satélites :80; limite :15-16; 3 s :23 |
| 46 | A diferença de relógio é calculada, mas não exportada | 05 | CONFIRMADA | `cerebro-tv-sinal.js:48-51` (offset interno) |
| 47 | O app religa sozinho, com espera de 2 a 30 s | 05 | CONFIRMADA | `CanalAoVivo.swift:101-112` |
| 48 | A chave é a pública (anon) e o canal é público | 05 | CONFIRMADA | `entrada-cerebro.js:129-130`; `CanalAoVivo.swift:38, :58` |
| 49 | A trava só enxerga SupabaseClient, .realtimeV2 e createClient | 05 | CONFIRMADA | `tests/node-smoke-arquitetura-dado.mjs:105-133` |
| 50 | O ponto de troca de 6.050 rpm é do dinamômetro do Onix 1.4; o motor agora é 2.2 | 01 | CONFIRMADA | `marcha-real.js:5, :27` ("Bubi 6.050"); memória do dinamômetro :3, :18, :30 (Onix 1.4, 122,8 HP @ 6050); memória FuelTech :14, :17-18 |
| 51 | A injeção é FuelTech FT450 → FT470, e não há dado da FuelTech na nuvem | 01, B | CONFIRMADA | memória FuelTech :15, :75-76 |
| 52 | Troca de marcha e traseira: "não provado" | 01, 02, 03, 04 | CONFIRMADA | `troca-marcha-g.js:12-13`; `traseira-giro.js:16-19`; gps-tv:539, :546 |
| 53 | A meta 1:32 e o calcRitmo dependem do evento `volta` | 02 | CONFIRMADA | `cerebro-painel.js:59, :69-76, :112-133` |
| 54 | O plano gravado não tem tempo-alvo; tem piloto, mas `planoDoStint` não o repassa | 02 | CONFIRMADA | `PlanoStint.swift:35-56, :47`; blocos:246-248 |
| 55 | A leitura do plano só existe na web, a cada 60 s | 01, 02, 03, 04 | CONFIRMADA | `treino-stint.js:115-143`; mockup `setInterval(lerPlano, 60000)` (~:8907) |
| 56 | A consolidação pré-box está presa na classe, que exige foco | 02 | CONFIRMADA | `treino-stint.js:151-153, :171-178` |
| 57 | A gravação não diz quem pilotava | 02 | CONFIRMADA | `P1Fast.Cockpit.Upload/Program.cs:30-32`; a meta da 31/10 não tem piloto |
| 58 | calcStintBar (AQUECE/RESFRIA) só existe no ramo fase2-ia-temperatura | 02 | CONFIRMADA (ressalva) | ramo: `cerebro-painel.js:186, :190`. Nesta worktree só há uma cópia arquivada em `.claude-exec/p1box-ar-20261027/arquivos/web/command-box/cerebro/cerebro-painel.js:182`, fora do código vivo |
| 59 | resumoDoDia (`volta-sozinha.js`) só existe no ramo volta-sozinha | 02 | CONFIRMADA | ramo: `volta-sozinha.js:202-258` (:240, :241-246, :253); ausente nesta worktree |
| 60 | O pacote da função volta-sozinha existe em outros ramos (commit 2952dd246) | 05 | CONFIRMADA | `git log --all -- supabase/functions/volta-sozinha/cerebro.bundle.mjs` |

### E. Replay e gravação

| # | Afirmação | Quem | Veredito | Evidência |
|---|---|---|---|---|
| 61 | `pontosDaGravacao` não repassa gVert nem giroZ | 01, 03 | CONFIRMADA | `cerebro-pagina-volta.js:54-59`; medido: 0 dos 21.026 pontos saem com gVert/giroZ |
| 62 | A gravação de 31/10 tem gVert e giroZ em 21.026 de 21.026 pontos | 03 | CONFIRMADA | medir-3110: 21.026 / 21.026 / zeroOk 21.026 |
| 63 | O replay da nuvem passa por `pontosDaGravacao` | 01 | CONFIRMADA | `replay-tv.js:38` |
| 64 | O numSV também se perde | 01 | CONFIRMADA (ressalva) | Não é repassado (:54-59), mas a gravação de 31/10 nem tem numSV |
| 65 | O índice do replay leva ~300 ms | 01, 03 | CONFIRMADA | `cerebro-replay.js:13`; medido 283 ms |
| 66 | Voltar no tempo reconstrói o cérebro do zero | 01, 03, 05 | CONFIRMADA | `cerebro-replay.js:15-16, :130-139` |
| 67 | Controles do replay: 0,25× a 8×, ±5 s, ±10 s no controle, loops, A–B e sincronia | 01, 02, 04, 05 | CONFIRMADA | `cerebro-replay.js:24-25, :209-254`; `replay-tv.js:20-21, :138-148, :189-192` |
| 68 | O replay só reconhece vídeo `.webm` pelo nome | 01, 05 | CONFIRMADA | `cerebro-replay.js:33` |
| 69 | Quando há vídeo, ele manda no relógio | 01, 04, 05 | CONFIRMADA | `cerebro-replay.js:19-21, :193` |
| 70 | Sessões: GET em sessao_dumps (parte 0 = lista; blocos em ordem; sessão incompleta = erro), com chave pública e `fetch` injetável | 05 | CONFIRMADA | `arquivo-sessoes.js:30-42, :50-66, :31, :51` |
| 71 | O leitor de sessões não repassa carro_id nem track_id | 03 | CONFIRMADA | `arquivo-sessoes.js:37-40`; a meta da 31/10 tem os dois |
| 72 | A gravação só sobe no fim; o ao vivo leva ~10 s; o lote é de 200 ms com 5 pontos | 01, 02, 05 | CONFIRMADA | `docs/CONTRATO_DADOS.md:52, :147`; fixture: 21.026 pontos em 841 s = 25,0 Hz |
| 73 | Sessão no arquivo: 4,76 MB, 44 partes, 14 min | 05 | CONFIRMADA | 4.758.223 bytes, total = 44, 14,02 min |
| 74 | O notebook grava `.webm` VP9/VP8, 1280×720 a 24 q/s | 05 | CONFIRMADA | `gravador-video.js:18, :97` |
| 75 | Daily: gravação em MP4 a 30 q/s; o arquivo só existe depois de fechar; o início vem em segundos, com até 0,9 s de erro | 03, 05 | CONFIRMADA | `obra-replay-tv-20261030/FICHA.md:172, :176, :204` (899–923 ms) |
| 76 | O formato da gravação da Daily não aparece no código | 04 | CONFIRMADA | `api/video/gravacoes.js:59-60` |
| 77 | volta_video = 0 linhas em 06/11 | 03 | CONFIRMADA (ressalva) | memória do vídeo :15-17; não consultei a nuvem (proibido nesta rodada) |

### F. tvOS: documentação oficial e aparelho

| # | Afirmação | Quem | Veredito | Evidência |
|---|---|---|---|---|
| 78 | O SDK da Daily não existe para tvOS | B, 01, 04, 05 | CONFIRMADA | [github.com/daily-co/daily-client-ios](https://github.com/daily-co/daily-client-ios): o manifesto lista só iOS 13. No [Swift Package Index](https://swiftpackageindex.com/builds/A0230D5E-65D6-4442-AAB8-A10E779C853F) o build para tvOS falhou. A Daily não tem frase oficial sobre isso |
| 79 | O AVPlayer não toca `.webm` | 01, 05 | CONFIRMADA (ressalva) | `mime.swift` no Mac (macOS 26.3.1): 69 tipos MIME, nenhum webm; MP4 e HLS sim. Não testei no aparelho tvOS |
| 80 | O JavaScriptCore roda sem JIT dentro do app | 03, 05 | NÃO VERIFICÁVEL | Não há doc oficial. O [fórum da Apple](https://developer.apple.com/forums/thread/759238) diz que app comum não gera código em tempo de execução. Só medindo no aparelho |
| 81 | O perfil grátis vale 7 dias | B, 05 | CONFIRMADA | [developer.apple.com/support/compare-memberships](https://developer.apple.com/support/compare-memberships/); `project.yml:25-27`; memória da Apple TV :22 |
| 82 | O TestFlight funciona para tvOS e cada build vale 90 dias | 05 | CONFIRMADA | [TestFlight overview](https://developer.apple.com/help/app-store-connect/test-a-beta-version/testflight-overview/) |
| 83 | AppleTV6,2 = Apple TV 4K de 1ª geração (2017, A10X) | 05 | CONFIRMADA | [theapplewiki.com/wiki/AppleTV6,2](https://theapplewiki.com/wiki/AppleTV6,2); [appledb.dev](https://appledb.dev/device-selection/Apple-TV.html) |
| 84 | AppleTV6,2 = Apple TV 4K de 2021, com controle de clickpad | 03 | ERRADA | Mesmas fontes: é a de 2017 (A1842), vendida com o Siri Remote preto de superfície de toque ([everymac](https://everymac.com/systems/apple/apple-tv/specs/apple-tv-4k-5th-generation-2017-specs.html)) |
| 85 | HLS da Daily: 12–20 s de atraso, só em S3 próprio | 05 | CONFIRMADA | [docs.daily.co — HLS](https://docs.daily.co/guides/products/live-streaming-recording/hls) |
| 86 | Preços da Daily: HLS 0,03; RTMP 0,015; gravação 0,01349 US$/min | 05 | CONFIRMADA | [daily.co/pricing/video-sdk](https://www.daily.co/pricing/video-sdk/) |
| 87 | WebRTC da Cloudflare: abaixo de 1 s e sem gravação | 05 | CONFIRMADA | [developers.cloudflare.com/stream/webrtc](https://developers.cloudflare.com/stream/webrtc/) ("less than 500 milliseconds"; "not currently eligible for recording") |
| 88 | O SDK Swift do LiveKit compila para tvOS (o mínimo diverge entre páginas) | 05 | CONFIRMADA | [docs.livekit.io — Swift](https://docs.livekit.io/transport/sdk-platforms/swift.md) |
| 89 | Sessão do Supabase de 1 h; opção de canal privado no supabase-swift 2.x | 05 | NÃO VERIFICÁVEL | o autor já marcou "a conferir"; não conferi |
| 90 | HIG do tvOS: margens de 60/80 pt; grade 860 + 40; o item focado cresce | 04 | CONFIRMADA | [HIG layout](https://developer.apple.com/design/human-interface-guidelines/layout) (texto lido pelo JSON da página) |
| 91 | HIG: SF Pro; 29 pt padrão e 23 pt mínimo; peso fino pede tamanho maior | 04 | CONFIRMADA | [HIG typography](https://developer.apple.com/design/human-interface-guidelines/typography). A página também diz "In general, avoid light font weights", e a escala do diretor usa "leve" no herói |
| 92 | Apple TV: YCbCr é o preferido; RGB tem de casar com a TV | 04 | CONFIRMADA | [support.apple.com/guide/tv/atvb553e7afe](https://support.apple.com/guide/tv/atvb553e7afe). A página não fala de "SDR" no Formato |

### G. Visual

| # | Afirmação | Quem | Veredito | Evidência |
|---|---|---|---|---|
| 93 | Fundo do app = `#0A0E18` chapado | 04 | CONFIRMADA | `TelaTV.swift:9, :45`; `TelaFreadas.swift:45` |
| 94 | Palco da TV web = `#02030A`; página = `#0A0E18` | 04 | CONFIRMADA | mockup:91 (.stage), :9421 (modo TV); :57, :69 (html, body) |
| 95 | Atelier: degradê #0E1322 → #070A14 → #02030A, luz quente de 18%, luz fria #3B82F6, vinheta de 85%, fontes; o arquivo não está na worktree | 04 | CONFIRMADA | `git show d1937554e:assets/pistas/premium-styles/atelier.svg` :5-20, :83, :95 |
| 96 | O app pegou o tom do meio do degradê | 04 | ERRADA | O meio do degradê é `#070A14`. O app pegou a cor da PÁGINA do mockup (`TelaTV.swift:3`, mockup:57) |
| 97 | `#0A0E18` tem 2,4 vezes mais azul que vermelho | 04 | CONFIRMADA | 0x18 / 0x0A = 24 / 10 |
| 98 | O rastro sai azul abaixo de 100 km/h; a bancada ia de 46 a 121 km/h, então boa parte do rastro sai azul | 04 | CONFIRMADA (ressalva) | `TelaTV.swift:25-28`: azul abaixo de 60 e de 60 a 100; ouro de 100 a 130; salmão acima de 130. `obra-appletv-20261102/FICHA.md:112`. Na sessão inteira de 31/10, só 18% do rastro fica azul (831 de 4.593 pontos). O azul NÃO cobre "46–121" |
| 99 | Contraste do texto: 18:1 · 6,9:1 · 3,1:1 | 04 | CONFIRMADA | recalculado por WCAG sobre `#02030A`: 18,1 · 7,0 · 3,1 |
| 100 | Fontes abaixo do mínimo da HIG (22, 20, 17, 18 pt) e velocímetro de 180 pt | 01, 02, 04 | CONFIRMADA | `TelaTV.swift:80, :125, :134`; `TelaFreadas.swift:84, :130, :159, :170, :193, :203` |
| 101 | O tempo sai com ponto e o Δ com vírgula | 04 | CONFIRMADA | `TelaTV.swift:36` ("%.3f") × :96, :120 |
| 102 | Paleta (hexes) do app e do mockup | 04 | CONFIRMADA | `TelaTV.swift:10-20`; mockup:37, :42, :43, :47, :8540 |
| 103 | Hoje o embalo é ouro | 04 | CONFIRMADA | mockup:8540 |
| 104 | Hoje o selo AO VIVO é verde | 04 | CONFIRMADA | `TelaTV.swift:18, :143` |
| 105 | A paleta de 8 cores da aba Freadas inclui o `#7DD3FC` do fantasma | 04 | CONFIRMADA | `TelaFreadas.swift:14-15` |
| 106 | A tabela das freadas tem 9 colunas a 26 pt, com cabeçalho de 18 pt | 04 | CONFIRMADA | `TelaFreadas.swift:163-164, :170, :214` |
| 107 | Margens de 72/48 pt | 04 | CONFIRMADA | `TelaTV.swift:57-58` |
| 108 | O Canvas refaz a pista e o rastro a cada atualização | 04, 05 | CONFIRMADA | `TelaTV.swift:163-213` |
| 109 | Contas de leitura a 3 m (398 mm; 0,37 mm/pt; 1′ = 0,87 mm = 2,4 pt) | 04 | CONFIRMADA | recalculado |
| 110 | No mockup, o topo traz BAT/T4000/5G… | 01, 02, 04, 05 | CONFIRMADA | mockup:3476-3510 (os 10 rótulos) |
| 111 | A demo da TV web interpola somando "tremida" | 05 | CONFIRMADA (ressalva) | mockup:5272-5283. A tremida vai nas temperaturas/pressões do motor da demo, não na posição do carro |

### H. Números medidos e contas

| # | Afirmação | Quem | Veredito | Evidência |
|---|---|---|---|---|
| 112 | `gps()` por mensagem: 0,24/0,41 ms com JIT e 2,03/4,39 ms sem JIT | 05 | CONFIRMADA | 0,25/0,59 e 2,06/3,33 ms (bench-pacote) |
| 113 | `quadro()` custa 0,05/0,16 ms: "o que a tela pede 10×/s é barato" | 05 | ERRADA | Vale só sem gVert/giroZ (reproduzi 0,05/0,15). Com gVert/giroZ, como o canal traz: 2,97/9,71 ms com JIT e 3,82/13,69 sem JIT. E cresce de 0,03 para 8,08 ms em 14 min |
| 114 | `freadas()` ao fechar as voltas: 388·561·872·946 ms com JIT; 3.335·5.219·6.842·8.395 sem JIT | 05 | CONFIRMADA | 418·642·760·1.049 e 3.386·5.372·6.693·8.789 |
| 115 | Índice do replay: 272 / 8.062 ms | 05 | CONFIRMADA | 283 / 8.002 |
| 116 | Voltar ao início da última volta: 199 / 6.410 ms | 05 | CONFIRMADA | 208 / 6.289 |
| 117 | Pacote de blocos: 0,15/1,11 ms com JIT e 1,19/4,13 sem JIT | 05 | CONFIRMADA | 0,13/0,68 e 1,14/5,54 |
| 118 | Memória retida: +12,7 MB em 14 min | 05 | CONFIRMADA (ressalva) | Mesma ordem: 17,7 MB sem gVert e 19,9 MB com, por outro método (heapUsed do processo, que inclui o contexto) |
| 119 | Freadas em 19 voltas sintéticas: 390 → 3.974 ms | 05 | NÃO VERIFICÁVEL | não refiz a gravação repetida 4× |
| 120 | Pacote de 105 KB; Node v26; M2 Pro | 05 | CONFIRMADA | 107.657 bytes; v26.0.0; sysctl "Apple M2 Pro" |
| 121 | Catraca `smoke:tv-app` em 40/40 | 05 | CONFIRMADA | rodei `provar-cerebro.mjs` hoje: "RESULTADO: 40/40 APROVADO" |
| 122 | A montagem da 31/10 (montarPaginaVolta) leva 346 ms | 03 | CONFIRMADA | 320 ms |
| 123 | Cada uma das 200 casas da faixa tem ~10 m (volta de 2,1 km, gps-tv:76) | 01, 04 | ERRADA | distM medido de 5.242 a 5.354 m por volta → 26,7 m por casa na melhor volta. O comentário em gps-tv:76 está errado no próprio código |
| 124 | O Δ ao vivo muda ~4 vezes por segundo | 04 | ERRADA | ~1,3 casa por segundo na média (5.341 m / 157,3 s = 34 m/s ÷ 26,7 m); ~1,6 a 150 km/h |
| 125 | O rastro tem ~1.370 pontos por volta (estimativa) | 05 | ERRADA | 4.593 pontos em 4 voltas ≈ 1.150 por volta |
| 126 | Volta nominal de 5.476 m (`provar-cerebro.mjs:155`) | 05 | CONFIRMADA | a linha confere; medido 5,24–5,35 km por volta no GPS |
| 127 | ~8 m por lote a 150 km/h; ~2 m entre pontos a 180 km/h | 04, 05 | CONFIRMADA | 41,7 × 0,2 = 8,3 m; 50 × 0,04 = 2,0 m |
| 128 | 0,9 s de erro = 30–37 m a 120–150 km/h | 03 | CONFIRMADA | 33,3 × 0,9 = 30; 41,7 × 0,9 = 37,5 |

### I. Memórias, decisões e fichas citadas

| # | Afirmação | Quem | Veredito | Evidência |
|---|---|---|---|---|
| 129 | Decisões do dono no histórico (09/07: linhas 41, 43, 46, 49; 31/10: linha 2828; 06/11: linhas 2909, 2910) | 01, 03 | CONFIRMADA | `~/.claude-decisoes/perguntar-historico.jsonl`, nas linhas citadas |
| 130 | Ordem da volta: C01, C2, Junção, Bruxa, Reta Oposta, Placar, S, com a Vitória dentro da reta | 01, 03, 04 | CONFIRMADA | medido na 31/10; `trechos-volta.js:44`; `tipos-curva-brasilia.js:24`; memória de trechos :17 |
| 131 | Maior dia de 5,96 h; vídeo ~1,1 GB/h; preços; Daily sem login/chave; tipo da gravação; conta própria; canal privado; 2 passos | 05 | CONFIRMADA | `P1 Fast/.claude-exec/gestao-arquitetura-20261105/PLANO.md:415, :1317-1330, :2479, :2495-2498, :2530, :2548, :2563-2567` |
| 132 | Regras do ar "to anon"; conta própria por aparelho; sem conta no Xcode o perfil grátis não renova | 05 | CONFIRMADA | memórias: regras da nuvem :14, :18; tv-box-app :19-20; assinatura grátis :19-23 |
| 133 | O emissor de teste recusa o canal de produção | 03, 05 | CONFIRMADA | `.claude-exec/obra-appletv-20261102/emissor-canal-teste.mjs:5` |
| 134 | FICHA 31/10: missão = 1 curva; pneu caindo = G lateral; o duelo depende do plano | 02 | CONFIRMADA | FICHA arquitetura-dado :183-184, :186, :188 |
| 135 | Conceito do dono: melhor passagem histórica, de qualquer piloto | 03 | CONFIRMADA | `docs/CONCEITOS_TRECHO_PRODUTO.md:28-29` |
| 136 | A forma ideal do trail está em % de freio | 03 | CONFIRMADA | `forma-trail-tipo.js:1-11` |
| 137 | A inclinação por mínimos quadrados já existe (para temperatura) | 01 | CONFIRMADA | `cerebro-preditivo.js:13-20, :30` |

---

## 3. As ERRADAS, com o certo (da mais grave para a mais leve)

1. **#113 — "O que a tela pede 10 vezes por segundo é barato" (05). Gravidade ALTA.**
   O arquiteto mediu `quadro()` com pontos SEM gVert/giroZ, no formato da catraca (`provar-cerebro.mjs:251-260`). O notebook
   publica os dois no canal (`MainWindow.Live.cs:617, :619`). Com eles, o `quadro()` custa 2,97 ms de mediana e 9,71 ms no p99
   com JIT, e 3,82/13,69 ms sem JIT. E o custo **cresce com a sessão**: 0,03 ms nos 200 primeiros quadros e 8,08 ms nos 200
   últimos, em 14 min, com 784 grupos de pancada.
   Causa provável, pela leitura do código: `lugaresRepetidos(pancadas)` é refeito do zero a cada quadro, sobre todas as
   pancadas da sessão (gps-tv:106-121, chamado em :535).
   Consequência: além das freadas, há um segundo custo que cresce sem teto na linha que desenha a tela. Num dia de 6 h, isso
   vira travada mesmo entre voltas (estimativa, não medida). Entra na mesma conta "medir uma vez e somar" que o arquiteto
   propõe para as freadas (A6).
   Controle: sem gVert, o mesmo banco reproduz os 0,05 ms dele. O banco funciona; a diferença está no dado.
2. **#123 — "200 casas ≈ 10 m, volta de 2,1 km" (01, 04). Gravidade MÉDIA.**
   A volta medida no GPS tem de 5.242 a 5.354 m (distM; o nominal é 5.476 m, `provar-cerebro.mjs:155`). Cada casa tem ~26,7 m.
   O erro nasce no comentário do código (gps-tv:76, "±0,006 ≈ ±13 m em 2,1 km"): na volta real, ±0,006 dá **±32 m**. Logo, o
   "mesmo lugar" das pancadas repetidas é 2,5 vezes mais largo do que o código diz.
3. **#124 — "O Δ ao vivo muda ~4 vezes por segundo" (04). Gravidade MÉDIA.**
   Muda ~1,3 vez por segundo na média (34 m/s ÷ 26,7 m) e ~1,6 a 150 km/h. Para o herói da tela, isso significa degraus de quase
   1 s. Quem desenha o Δ grande precisa saber disso.
4. **#84 — "A Apple TV do box é a 4K de 2021, com controle de clickpad" (03). Gravidade MÉDIA.**
   AppleTV6,2 é a Apple TV 4K de 1ª geração (2017, chip A10X, modelo A1842), vendida com o Siri Remote preto de superfície de
   toque. O arquiteto (05) acertou. Isso muda a gramática do controle proposta pelo piloto (clique na borda × deslizar) e o
   orçamento de CPU (chip de 2017). Falta conferir qual controle está fisicamente no box.
5. **#96 — "O app pegou o tom do meio do degradê do atelier" (04). Gravidade BAIXA.**
   O meio do degradê é `#070A14` (atelier.svg:7). O `#0A0E18` é a cor da página do mockup (mockup:57/:69), como o próprio
   `TelaTV.swift:3` declara. A recomendação dele (fundo `#02030A`) continua válida.
6. **#125 — "Rastro de ~1.370 pontos por volta" (05, marcada como estimativa). Gravidade BAIXA.**
   O medido é ~1.150 por volta (4.593 em 4 voltas). Um ponto só entra a cada 4 m ou mais, nunca a cada 4 m cravados.

Fora da lista de erros, um achado novo para quem for construir: a aba Freadas do app já usa uma terceira régua de "no
ponto", 3 m em `TelaFreadas.swift:186`, além dos 3 m do desenho de 15/06 e dos 5 m de blocos:231. A HIG também diz "In
general, avoid light font weights", e a escala do diretor usa peso leve no herói e no primário.

---

## 4. Números medidos que refiz (comando → resultado)

Pasta dos comandos: `/private/tmp/claude-501/-Users-imac-Projetos-p1fast-worktrees-tv-box-aovivo/7d55a478-15ed-493d-a07e-6b42881776d3/scratchpad/conferente/`
(`<raiz>` = `/Users/imac/Projetos/p1fast-worktrees/tv-box-aovivo`). Máquina: Apple M2 Pro, Node v26.0.0, macOS 26.3.1.

| Comando | Resultado (saída do arquivo .txt de mesmo nome) |
|---|---|
| `node medir-3110.mjs <raiz>` | 21.026 linhas; gVert 21.026, giroZ 21.026, zeroOk 21.026; depois de `pontosDaGravacao`: 0 com gVert/giroZ. Voltas: 162,586 · 158,672 · 157,341 · 177,037 s; descartadas []; melhor v3. Melhor passagem fora da melhor volta em 5 de 7 curvas, todas da v4; Placar 0,583 s; S v4 8,403. Pisadas: 27 de 28, de −21,7 a −89,2 m, todas antes da linha. Faixas 23 · 11,7 · 13,1 · 2,8 · 20,4 · 16,8 · 3,8. Ápice da C01: 15,9 / 16,9 / 16,8 / 16,1 m. distM: 5.354 · 5.343 · 5.341 · 5.242 m (26,7 m por casa). Rastro: 4.593 pontos; abaixo de 60 km/h 87; de 60 a 100, 744; de 100 a 130, 1.872; acima de 130, 1.890. montarPaginaVolta: 320 ms |
| `node medir-3110-b.mjs <raiz>` | Ideal pelos trechos: 155,172 s com a v4 e 156,651 s sem ela. Ao fechar a v3: quadro sem perda × coach "PLACAR 0,55 s (ref v2)". Curva da vez no fim: v4 em C01, Junção, Reta Oposta, Placar e S |
| `node bench-pacote.mjs <raiz>` (pacote do app, com gVert/giroZ) | gps() 0,25 / p99 0,59 ms; quadro() 2,97 / p99 9,71 ms, texto de 262 a 20.572 bytes; freadas() 418 · 642 · 760 · 1.049 ms |
| `node --jitless bench-pacote.mjs <raiz>` | gps() 2,06 / p99 3,33 ms; quadro() 3,82 / p99 13,69 ms; freadas() 3.386 · 5.372 · 6.693 · 8.789 ms |
| `node bench-pacote-var.mjs <raiz>` (sem gVert/giroZ) | quadro() 0,05 / p99 0,15 ms (reproduz o arquiteto); freadas() 398 · 565 · 758 · 1.081 ms |
| `COM_GVERT=1 node bench-pacote-cresce.mjs <raiz>` | quadro() mediana: 0,03 ms nos 200 primeiros pedidos e 8,08 ms nos 200 últimos |
| `node -e` (contagem na fixture) | 784 grupos de pancada (|gVert| > 0,15) em 14 min |
| `node --expose-gc bench-replay.mjs <raiz>` | índice 283 ms; voltar 208 ms; blocos 0,13 / p99 0,68 ms (2.103 pedidos); memória retida 17,7 MB sem gVert e 19,9 MB com |
| `node --jitless bench-replay.mjs <raiz>` | índice 8.002 ms; voltar 6.289 ms; blocos 1,14 / p99 5,54 ms |
| `swift mime.swift` | AVFoundation do macOS 26.3.1: 69 tipos MIME, webm nenhum, mp4 3, HLS 4 |
| `cd ios/p1fast-tv/tools && node provar-cerebro.mjs` | RESULTADO: 40/40 APROVADO |
| conta WCAG (`node -e`) | #F5F0E0 sobre #02030A a 100%, 62% e 38%: 18,1 · 7,0 · 3,1 |

Nada disso foi medido na Apple TV. O "sem JIT" é o Node com `--jitless`, uma aproximação do JavaScriptCore dentro do app
(ver #80).

---

## 5. Os dois controles da régua (prova de que a conferência não deu verde por cegueira)

- **Esperava confirmar, e confirmou: os 0,583 s do Placar (#4).** A mesma conta, no mesmo script, devolve 0,000 s na C2 e na
  Bruxa, onde a melhor passagem É da melhor volta. Ou seja, a régua distingue os dois casos. Como reforço, as freadas sem JIT
  repetem os números do arquiteto dentro de 5% (3.386 × 3.335 ms na volta 1; 8.789 × 8.395 ms na volta 4).
- **Esperava derrubar, e derrubou: a volta de 2,1 km e as casas de ~10 m (#123).** Antes de medir, a conta já não fechava:
  157 s em 2,1 km dariam 48 km/h de média, e a gravação anda entre 80 e 165 km/h. A medição deu de 5,24 a 5,35 km por volta.
- **Surpresa (esperava confirmar, e caiu): o quadro barato (#113).** O controle que prova que a régua não está quebrada é o
  mesmo banco SEM gVert, que reproduz os 0,05 ms do arquiteto. A diferença está no dado real do canal, não no instrumento.
