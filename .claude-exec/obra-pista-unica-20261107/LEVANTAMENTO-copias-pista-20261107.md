# Levantamento — cópias da pista de Brasília e quem lê cada uma (agente Explore, só leitura, 07/11/2026 ~11h4x)
Relatório do agente, guardado aqui para a conversa nova NÃO relançar. Não conferido por mim linha a linha (conferir por amostra antes de usar).
Raízes: O = ~/Projetos/P1 Fast (oficial) · L = p1fast-worktrees/linha-unica · T = p1fast-worktrees/tv-box-aovivo.
O e L: arquivos de pista idênticos (md5); L já está dentro de O. T NÃO está dentro de O (só T tem ios/p1fast-tv, cerebro-freadas.js,
cerebro-tv-visoes.js, página da volta no app; T não tem volta-sozinha). Números dos trechos iguais nas 3 cópias.

## Resposta curta
- 5 fontes INDEPENDENTES de entrada/saída/ápice: (1) BARRAS 27/05; (2) PONTOS 28/05 = migration 0029; (3) web/cockpit/apices-semente-brasilia.js
  (só ápice); (4) CURVES do mockup da TV (frações à mão); (5) SeedBrasilia.swift / src/domain/seed-tracks.js (ápice x/y; entrada/saída editáveis no iPhone).
- A mais oficial = BARRAS 27/05 (lido por: notebook .exe ao vivo e replay; cockpit do iPhone só ápice; TV web; Apple TV; página da volta; nuvem
  volta-sozinha; cockpit web só entrada/saída via 0030).
- 3 REGRAS diferentes de "entrada" em cima do mesmo BARRAS: carro (.exe e cockpit web) = GPS cruza o segmento a–b (TrechoDetector.cs:209-216,
  trecho-detector.js:248-268, caminhoCruzaLinha 62-75); TV/nuvem/Apple TV/página da volta = meio da linha projetado no traço do Command Box → fração
  `de` (trechos-volta.js:35, cerebro-gps-tv.js:180-183, cruzamento 354-371; erro mediana 7,3 px / p95 22,9 px ≈ 12 m / 37 m, estimativa do agente);
  cockpit do iPhone e cockpit-volta-real.html = NÃO usam a linha: entrada = chegar a 40 m do ápice, saída = passar de 60 m (cockpit-app.html:302,501,528;
  cockpit-volta-real.html:290,489,516).
- 3 definições de "trecho": cockpit web = entrada→saída das 8 curvas, inclui VITÓRIA (SF) (live-data-bridge.js:420-470); .exe VoltaIdeal = entrada a
  entrada, 1ª fatia "LARGADA" (VoltaIdeal.cs:5-9, Fatiar 118-137); TV/nuvem = curva entrada→saída + reta separada, curva SF NÃO é trecho
  (trechos-volta.js:8-12,44,52-58) → por isso a VITÓRIA não aparece na lista do cérebro da TV.

## Tabela — entrada/saída/ápice
| # | arquivo (cópias) | guarda | nasce de | quem lê | bate com BARRAS? |
| 1 | _design-reference/BARRAS-BRASILIA-FLAVIO-APROVADO-2026-05-27.json (O L T) | 8 curvas (ordem 0,2,3,4,6,8,9,10), uuid, nome, entrada_line_gps{a,b}, saida_line_gps{a,b}, apice_gps, lat/lng | à mão, editor visual, 27/05 22:52 | .exe ao vivo (MainWindow.Live.cs:85-87 → SessaoReplay.cs:164-187), replay (MainWindow.Replay.cs:47-55), consoles Analise/Program.cs:35, SessaoReplay/Program.cs:255-264; web cockpit-volta-real.html:548-551 (ápice e nome), cockpit-vitrine.html:195-201 (nomes); gerador do #3 | referência |
| 2 | ios/p1fast-ios/Resources/Cockpit/BARRAS-…json (O L T) | cópia idêntica | cópia sem script | app iPhone cockpit (CockpitPilotoView.swift:107 → cockpit-app.html:562-565), só ápice e nome | igual |
| 3 | web/command-box/trechos-brasilia.js (O L T) | mesmos campos | GERADO por tools/gerar-trechos-brasilia.mjs:8-9 do #1; catraca tests/node-smoke-trechos-volta.mjs | TV web (cerebro-gps-tv.js:50,177), página da volta web, nuvem e Apple TV (via #5/#6) | igual 80/80 |
| 4 | ios/p1fast-ios/Resources/Cockpit/web/command-box/{trechos-brasilia,trechos-volta,pista-cb-polyline}.js (só T) | cópia | copiado; tests/node-smoke-pagina-volta.mjs | app iPhone Página da volta (PaginaVoltaView.swift:62) | igual; mas cerebro-gps-tv.js e cerebro-pagina-volta.js dessa cópia estão DESATUALIZADOS × T/web |
| 5 | ios/p1fast-tv/Resources/cerebro-tv.js (só T) | pacote com TRECHOS_BRASILIA (:328), polilinha, tipos | GERADO por ios/p1fast-tv/tools/empacotar-cerebro.mjs de entrada-cerebro.js:19-27 | Apple TV: entrada-cerebro.js:103-115, TelaGeral.swift:446-459, TelaFreadas.swift:224,281 | igual 80/80 |
| 6 | supabase/functions/volta-sozinha/cerebro.bundle.mjs (O L; não em T) | idem | GERADO por tools/gerar-bundle-volta-sozinha.mjs (sha256 do cabeçalho batem) | nuvem volta-sozinha/index.ts:10 → orquestra.mjs:36 | igual 80/80 |
| 7 | supabase/migrations/0030_barras_aprovadas_flavio.sql (O L T) | entrada/saída lat/lng; ápice NÃO ("apice_modo":"calculado-da-melhor-passagem"; apaga o da 0029) | transcrito do #1 | nuvem track_segments → cockpit web segments-loader.js:49-58 → main-t3000.js:614-653, main.js:125-128; cockpit-demo.html:536 | entradas/saídas iguais 8/8 |
| 8 | supabase/migrations/0029_seed_brasilia_segments_v2.sql | entrada/saída/ápice; "30 m antes/depois, barra 12 m" | = #9 | nuvem (0030 apaga por cima) | DIVERGE |
| 9 | _design-reference/PONTOS-TRECHOS-BRASILIA-2026-05-28.json | entrada/saída/ápice/índice | script não achado; "entrada = 30 m antes do ápice" | só tools/re-etiquetar-passagens-offline.js:36 | DIVERGE: entradas 28–145 m; ápice igual 6/8 (RETA OPOSTA 19 m, PLACAR 17 m) |
| 10 | web/cockpit/apices-semente-brasilia.js | só ápice | 4 voltas reais 27/05 | cockpit web main-t3000.js:643-646 quando nuvem sem ápice e sem melhor passagem | DIVERGE 6,7–39,6 m |
| 11 | CURVES do mockup da TV (O :6575-6592 / T :6369-6386) | C1…C8 sem nome, fração do #track; entrada −0,022, ápice +0,005, saída +0,018 (6597-6601) | à mão | TV web buildTrechos/buildPoints (6704, 6739, 7270-7271); T esconde no modo TV (9660), O só esconde data-trechos (9674) | DIVERGE: entradas −57 a +24 m, ápices −2,5 a +55 m |
| 12 | ios/p1fast-core/.../SeedBrasilia.swift:36-52 e src/domain/seed-tracks.js:48-73 | 8 curvas + 4 retas, ápice x/y SVG "volta 5", ids seg_brasilia_N; nome antigo "MERGULHO DA BRUXA" | à mão "DEFAULT" | iPhone nativo TrackRepository.swift:139-196 → TrechoListaView, ConfiguradorTrechoView (edita, fila de sync :129); TelemetriaView.swift:72-77; StintCaptureCoordinator desligado; seed-tracks.js só no node-harness-funcional | DIVERGE (outro espaço e ids; PullExecutor.swift:216-219 já registra "12 × 8 curvas") |
| 13 | históricos sem leitor: MAPA-BRASILIA-DEFINITIVO.json (só node-smoke-box-detector), antiga 0027 (revertida pela 0028) | — | — | nenhuma tela | diverge |
| 14 | notebook MapeadorPista/CortadorTrechos/PistaStore/PistaCoordenador.cs | pista aprendida ~/p1fast-sessoes/pista-*.json | volta a volta | não age na caixa de Brasília (PistaCoordenador.cs:13-15, PistaBrasilia.cs:22-23) | não é fonte |
Amostra (entrada a do BARRAS × outros): CURVA 01 (-15.7721115,-47.8981304): PONTOS 145 m, CURVES TV +24 m, semente 39,6 m · JUNÇÃO
(-15.7788678,-47.9012248): 117 m, +22 m, 9,8 m · BRUXA (-15.7742106,-47.8967117): 28 m, −57 m, 12,0 m.

## Linha da pista (traçado)
- Desenho oficial 823×799, 495 pontos + geoParaDesenho: _design-reference/PISTA-OFICIAL-brasilia.txt → web/cockpit/pista-oficial-brasilia.js:22,29
  = cópia iOS = PistaBrasilia.swift:13-34 = PistaDesenhoBrasilia.cs:14-38 (copiado à mão nas 4 linguagens; 495 iguais até 0,05 px). Leem: coach-card,
  coach-zoom-live, tela-orientacao, cerebro-coach-stint.js:30, coach zoom do .exe, AssistirView.swift:371, ReverVoltaDemoView.swift:77, HomeView.swift:1506,
  MelhorVoltaCard.swift:42.
- #track do mockup (:3596, viewBox 130 110 580 660) → GERA web/command-box/pista-cb-polyline.js (tools/gerar-polilinha-cb.mjs:7-9) → TV web, página da
  volta, nuvem, Apple TV. web/cockpit/pista-brasilia-commandbox.js (geoParaCommandBox) GERADO por tools/recalibrar-mapa-command-box.mjs (erro mediana
  12,5 px, p95 22,4 px).
- Legado "volta 5" (seed-tracks.js:30, SeedBrasilia.swift:33) + 2 âncoras (track-detector.js:11-14, migration 0009): cockpit-demo.html, detector Swift.
- Linha de CHEGADA igual em PistaBrasilia.cs:18-19, cerebro-gps-tv.js:56-57 e migration 0031.
- TIPO de curva: 3 cópias à mão iguais (migration 0043, web/command-box/tipos-curva-brasilia.js, PADRAO_TIPO_CURVA main-t3000.js:407-410).

## Onde a ENTRADA mede algo
Carro/cockpit web: trecho-detector.js:270-278 (distFromEntradaM = m da entrada até a freada); live-data-bridge.js:420 (_handleTrechoEvent),
:552-563 (_calcularFracoesPra); trail-cockpit-motor.js:509-518; treino-stint.js:275-281; melhores-loader.js:47 e :97 (tempo_trecho_s).
.exe: TrechoDetector.cs:209-236; CockpitOrchestrator.OnTrechoEvento 443-475 (IniciarPassagem, PontoFreio 452/493, FecharPassagem 571);
VoltaIdeal.Fatiar 118-137; Analise/Program.cs:96.
TV/nuvem/Apple TV: trechos-volta.js:30-60; cerebro-gps-tv.js feedGps 354-371, fecharVolta 262-274, snapshot 489-505; cerebro-tv-blocos-gps.js
recorte 59-69, medirFrenagem 72-112, serieDistancia 115, medirVolta 133-144, ANTES_DA_ENTRADA_M=150; só T: cerebro-freadas.js (47, 100, 17, 125),
cerebro-tv-visoes.js:98, TelaFreadas.swift:224; nuvem volta-sozinha.js.
iPhone cockpit: cockpit-app.html aplicarGps 490-529 (raio de 40 m do ápice, não a linha).

## Não confirmado pelo agente
track_segments da nuvem de produção (não lido); coluna tipo_curva no ar; se o notebook acha o BARRAS (MainWindow.Replay.cs:271-279, sem achar roda
sem curvas MainWindow.Live.cs:88); se a TV da linha oficial mostra os pontos CURVES no modo TV; script do PONTOS; linhas do corte de
passagens-bubi-brasilia.v1.json; edições locais no configurador do iPhone.
