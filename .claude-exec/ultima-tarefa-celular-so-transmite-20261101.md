# Obra — celular só transmite: parar de gravar/subir o sensor e o GPS do próprio celular (01/11/2026)

Janela «P1FAST - celular só transmite (sensor fora)». Aberta 01/11 18h40. Nada no ar; nada instalado; NENHUM arquivo de código mexido ainda.

## Decisão dele (painel p1fast-proximo-passo-desempenho-1304, resposta em ~/Downloads/resposta-perguntar-p1fast-proximo-passo-desempenho-1304.txt)
- Item 1 = A: frente do celular (parar de subir o sensor que ninguém lê + índice do envio).
- Item 2 EXCLUÍDO com orientação: "mantém os dados no máximo. mas só do racebox. não usamos os dados de acelerometro nem de gps do
  celular. ele serve somente para transmitir."

## Apurado (só leitura, linha oficial = /Users/imac/Projetos/P1 Fast HEAD 2259ad023, ramo claude/fase2-ia-temperatura)
- O app liga TUDO junto no início do stint: StintCaptureCoordinator.start (ios/p1fast-ios/Sources/Telemetry/StintCaptureCoordinator.swift:106-170)
  = LiveTelemetryRecorder (CoreMotion 100 Hz + GPS → telemetry_samples) + LiveKalmanProcessor (→ telemetry_samples_enriched)
  + LiveDetectorBridge (voltas pelo GPS do celular, só com pista cadastrada) + LiveTelemetryPublisher (envelope iphone-imu 10 Hz
  pelo cabo 127.0.0.1:5050 e Realtime live-stint-{id}). O recorder também publica GPS do celular no canal cockpit-bubi-live
  (CockpitGpsPublisher, LiveTelemetryRecorder.swift:73-78).
- Ninguém usa: notebook f73 removeu a fonte iPhone em 10/07 (LiveDataBridge.cs:14-16 na f73: "o GPS vivo entra hoje pelo RaceBox");
  TV no ar (worktree tv-box-aovivo) já descarta source 'iphone…' (web/cockpit/gps-fonte-unica.js:15); live-stint- só em
  web/cockpit/transport.js (legado); nuvem: telemetry_samples sem leitor (revisor 01/11).
- Decisão 27/10 item 2 (C) "o iPhone para de mandar posição" foi feita SÓ no ramo claude/gps-base-g-racebox-20261027 (commit aa16dbb40,
  mexe em LiveTelemetryRecorder.swift) — NÃO está na oficial → conflito futuro na frente "linha única"; conferir antes de mexer.
- StintRepository.finalize com [] NÃO gera volta falsa (StintRepository.swift:314-317, mock removido).
- Fonte do dado no envio está dentro do payload JSON (TelemetryUploader.swift:118-119; Migrations.swift:1201-1210); índice de
  uploaded_at NÃO existe (Migrations.swift:1213-1214 só (sessao_id,seq) e (sessao_id,t)).
- App no ar: iPhone Bruno 81b5cd890 (12:53), iPhone Flávio b3de3f934 (10:41); rotina semanal reinstala de
  ~/Projetos/p1fast-reassinar-celular/COMMIT-OFICIAL = b3de3f934 → pacote novo precisa atualizar esse arquivo.
- Banco do iPhone do Bruno: 794.624 B (30/10) → 1.358.667.776 B (01/11 12h51) (ls -l nas cópias em ~/Projetos/p1fast-backups/).

## Plano (a seguir)
1. Worktree novo a partir da oficial (o diretório principal tem auto-save comitando): ~/Projetos/p1fast-worktrees/celular-so-transmite,
   ramo claude/celular-so-transmite-20261101; reservar território (ios/ do worktree).
2. App: no início do stint NÃO ligar recorder/Kalman/detector/publisher (nem o GPS no cockpit-bubi-live); stint, plano, checklist,
   regulagens e sincronização seguem iguais. Nada apagado do que já está guardado (orientação "mantém os dados").
3. Índice em uploaded_at (migration local do app) para o resto pendente subir rápido.
4. Conferir TelemetriaView (tela demo que liga o recorder) e telas que mostram voltas do celular (lapCount) — esconder/ajustar.
5. Provas: smoke do core (P1FastSmoke) + teste novo (início do stint não grava amostra; controle reprova no código antigo);
   compilar app (xcodebuild via na-fila.sh — Mac com memória apertada).
6. PACOTE-celular-so-transmite.md (instalar por cima no iPhone do Bruno e do Flávio + COMMIT-OFICIAL); frase para ele.
- "Dados no máximo do RaceBox" = notebook (ramo claude/gps-pacote-bruto-etapa4-20261027 grava o quadro UBX inteiro; falta build+ensaio)
  — é obra de OUTRO território (Windows); só conferir se a f73 já grava e dizer a ele, sem mexer.

## PONTO DE PARADA 1101-1840 (18h42)
Apurado e plano acima; nenhum código mexido. Retomar pelo Plano item 1 (worktree). Passe: ~/.claude/retomadas/20261101-1840-p1fast.md

## RETOMADA 1101-1840 (01/11, janela nova após /clear)
- Passe × conferido agora: oficial segue em 2259ad023 (claude/fase2-ia-temperatura); 81b5cd890 (Bruno) e b3de3f934 (Flávio) estão
  dentro da oficial (merge-base); aa16dbb40 (ramo gps-base-g, "iPhone para de mandar posição") NÃO está; COMMIT-OFICIAL = b3de3f934.
- Território: nenhuma reserva P1 Fast em ios/ da oficial nem em celular-so-transmite (p1fast-gps e p1fast-replay-tv estão em
  tv-box-aovivo e gps-base-g, fora deste escopo). Sigo pelo Plano item 1.

## ANDAMENTO 01/11 ~19h (janela após RETOMAR 1101-1840)
- Worktree ~/Projetos/p1fast-worktrees/celular-so-transmite, ramo claude/celular-so-transmite-20261101 (base 2259ad023); território
  p1fast-celular-transmite (ios/ e .claude-exec/ do worktree). Chave .env.xcconfig copiada do checkout principal (ignorada pelo git, cmp igual).
- Código (o auto-save do projeto já gravou o arquivo novo no ramo: e3e65e5f5):
  NOVO ios/p1fast-core/Sources/P1FastCore/CapturaDoCelular.swift (Plano ligaSensorNoStint/sobeSensorGuardado; vigente = soTransmite;
  sensorLigado guardado p/ religar; subirSensorGuardado(queue, transport, plano)); StintCaptureCoordinator.start: guard antes de
  montar recorder/Kalman/detector/publisher (running=true, stop devolve []); LiveTelemetryRecorder.start: guard (cobre TelemetriaView
  e o GPS no cockpit-bubi-live); SyncCoordinator.drainTelemetry → CapturaDoCelular.subirSensorGuardado; StintCaptureView: título
  "Stint em andamento" + aviso no lugar das métricas (ENCERRAR STINT igual).
- Testes novos no smoke: CELULAR-01 (plano vigente; controle sensorLigado ≠), CELULAR-02 (1500 pendentes: nuvem não chamada, nada
  apagado nem marcado), CELULAR-03 controle (sensorLigado sobe 2 pacotes e marca tudo).
- Decisão técnica: índice em uploaded_at NÃO entra — a consulta de 60 s deixa de existir; criar índice em tabela de 1–2,4 GB na
  abertura do app arriscaria travar a abertura. OrientationGate (gravidade p/ girar a tela) fica: não grava nada.
- Achado a cabine do app (cockpit-app.html) assina cockpit-bubi-live e aceita qualquer GPS — hoje recebia o GPS do celular (iphone-gps)
  misturado ao RaceBox do notebook; com a chave, só o RaceBox.
- EM 2º PLANO (fila pesada, 6 na frente às ~19h): smoke + xcodebuild generic iOS. Saídas: scratchpad da janela
  /private/tmp/claude-501/-Users-imac/bb4c8600-7d4d-42b7-b9e3-066d1d2027fa/scratchpad/{fila-celular-so-transmite.txt,smoke-celular.log,
  xcodebuild-celular.log}; derivedData ~/Library/Caches/p1fast-dd-celular-so-transmite-20261101. Reenviar se a fila tiver morrido.
## PRÓXIMO
1. Ler as 3 saídas acima (esperado: smoke 620 ok/1 falha antiga PERSIST-03 + CELULAR-01..03 ok; BUILD SUCCEEDED; reassinar.sh --tem-chave = 0).
2. Trava permanente tests/node-smoke-celular-so-transmite.mjs (reservar tests/ no território): guard antes de toda montagem em
   StintCaptureCoordinator.start e antes de startGps/startImu em LiveTelemetryRecorder.start; nenhum TelemetryUploader.upload( direto
   em ios/p1fast-ios/Sources; sensor só em LiveTelemetryRecorder + OrientationGate (exceção nomeada); controle = mesmos arquivos em
   2259ad023 via git show devem REPROVAR.
3. Nota de amendment no ADR-018 (ARCHITECTURE_DECISIONS.md) + linha do CLAUDE.md do projeto ("Captura iOS preservada" → celular só transmite).
4. Commit no ramo; PACOTE-celular-so-transmite.md (iPhone Bruno e Flávio por cima pelo cabo + COMMIT-OFICIAL + merge local) e frase.
5. Só conferir: f73 do notebook grava o quadro inteiro do RaceBox? (ramo gps-pacote-bruto-etapa4) — contar a ele, sem mexer.

## PONTO DE PARADA 1101-1905 (19h05)
Estado = seção ANDAMENTO acima; smoke+xcodebuild na fila em 2º plano. Passe: ~/.claude/retomadas/20261101-1905-p1fast.md

## RETOMADA 1101-1905 (01/11, janela nova após /clear)
- Passe × conferido agora: a prova (smoke + xcodebuild) NÃO rodou ainda — o comando segue vivo na fila pesada (pid 59511, 3º na espera
  atrás do vitest da AGENDA); os logs smoke-celular.log e xcodebuild-celular.log ainda não existem. Território p1fast-celular-transmite
  segue com ios/ e .claude-exec/ do worktree. Sigo pelo PRÓXIMO item 2 (trava) enquanto a fila anda; item 1 quando a fila soltar.

## ANDAMENTO 01/11 ~19h30 (após RETOMAR 1101-1905)
- PRÓXIMO 2 FEITO: tests/node-smoke-celular-so-transmite.mjs (regras A chave vigente, B stint antes de montar Live*, C gravador antes de
  startImu/startGps, D sensor só no gravador + OrientationGate, E envio só pela chave) + controle 2259ad023 (A,B,C,E reprovam) +
  sabotagem (vigente=sensorLigado reprova A; tela falsa com startUpdatingLocation reprova D) → `npm run smoke:celular-so-transmite`
  = 11 ok, 0 falha. Registrada no package.json (script próprio + fim do `smoke`). Território somou tests/…, package.json, ADR, CLAUDE.md.
- PRÓXIMO 3 FEITO: amendment 2026-11-01 no ADR-018 + linha do CLAUDE.md do projeto ("Celular SÓ TRANSMITE").
- PRÓXIMO 5 (só conferir): commit 6d7815d7c "grava o quadro UBX inteiro do RaceBox (RawHex) e o rumo" ESTÁ dentro de f73e1d3bc
  (merge-base --is-ancestor = sim), a versão do notebook segundo o registro de 30/10. Gravação real com RawHex preenchido: não conferida
  (precisa de arquivo do notebook).
- Medido para o pacote: ios/ de b3de3f934 (iPhone Flávio) = ios/ de 2259ad023 (diff vazio) → no Flávio só entra esta mudança; no Bruno
  (81b5cd890) o app novo leva junto o "onde perdeu" (OndePerdeu.swift, PullExecutor, SyncDrainer, PosStintView — já no ar no Flávio).
- Auto-save também comita no worktree (550b41c85 19:16). iPhones Bruno e Flávio `unavailable` no Mac às ~19h30.
- Fila: comando vivo (pid 59511), 2º na espera às ~19h25; vigia em 2º plano espera "=== FIM".

## PRONTO E PROVADO EM DESENVOLVIMENTO — 01/11 19h5x
- Fila rodou 19:32–19:45 (esperou 30 min e rodou assim mesmo): smoke 620 ok / 1 falha antiga PERSIST-03 (Persistence/ intocada desde
  2259ad023); CELULAR-01..03 ok; xcodebuild `** BUILD SUCCEEDED **`; app 19:45 com chave (--tem-chave 0), textos novos 1/1 × controle 0,
  perfil 2 iPhones até 06/11 01h08, assinatura Apple Development: flaviomarques@me.com.
- swift build regenerou ios/p1fast-core/Package.resolved (daily 0.38→0.41, supabase 2.48→2.55.6…): devolvido ao original (ADR-022);
  diff guardado em /private/tmp/claude-501/-Users-imac/6e347155-409c-47b9-8a8f-3a2d284b603c/scratchpad/package-resolved-regenerado.diff.
- Commit 8e82a251c no ramo (ADR, CLAUDE.md, package.json, trava); merge-tree com a oficial (2259ad023) LIMPO.
- PACOTE-celular-so-transmite.md escrito; frase entregue. Tela do stint não vista no simulador (declarado no pacote).

## PONTO DE PARADA 1101-2002c (~20h)
Ar medido (só leitura): COMMIT-OFICIAL/fonte b3de3f934; 8e82a251c fora da oficial e da fonte; "O celular só transmite" = 0 nos apps
instalados (Flávio onde-perdeu, Bruno sem-senha-nem-pin; controle "ENCERRAR STINT" = 1). Frase entregue, não colada. Pergunta "melhorará o
desempenho geral?" respondida. Passe: ~/.claude/retomadas/20261101-2002c-p1fast.md

## RETOMADA 1101-2002c (01/11 ~20h1x)
- Passe diz: pronto em DEV 8e82a251c, frase entregue e não colada, nada no ar.
- Conferido agora: ramo claude/celular-so-transmite-20261101 @ 8e82a251c, worktree limpo; COMMIT-OFICIAL = fonte = b3de3f934; 8e82a251c
  fora da fonte. Bate com o passe. Próximo passo: esperar a frase dele, escrita hoje; com ela, skill migrar-producao pelo ENTRA do PACOTE.

## MIGRAÇÃO — frase dele no chat 01/11 ~20h14 ("MIGRAR PARA PRODUÇÃO: P1 Fast celular só transmite")
- Manifesto escrito no chat (= ENTRA/NÃO ENTRA do PACOTE). Mapa: mapa-publicacao-p1fast.md "App do iPhone".
- 20:15 foto ANTES em .claude-exec/migracao-celular-so-transmite/antes/ (versoes.txt, aparelhos.txt): COMMIT-OFICIAL b3de3f934,
  fonte b3de3f934 limpa, checkout principal claude/fase2-ia-temperatura @ a170617d1 (só auto-save 19:50 sobre 2259ad023, ios/ diff 0).
  App novo --tem-chave = 0; merge-tree com o ramo LIMPO.
- 20:15 iPhones do pacote INDISPONÍVEIS (Flávio 2D6E7A3B unavailable; Bruno A89E6EDD unavailable). No cabo: 3º iPhone 16 Pro Max
  "iPhone" udid 00008140-000C60693E6A801C, pairingInProgress — FORA do pacote, não tocado.
- Espera em 2º plano (até ~21h55) por um dos dois ficar "available (paired)"; nada instalado, nada alterado ainda.
- 20:18 iPhone do Flávio disponível → 20:19 foto dos apps (antes/apps-iphone-flavio.*; pasta Documents não lida: aparelho travado)
  → 20:19:50 INSTALADO 8e82a251c (migracao-celular-so-transmite/instalar-iphone-flavio.log) → depois/documentos-iphone-flavio.txt:
  p1fast.sqlite 2,32 GB, modificado 01/11 10:49 (= anterior à instalação, dados preservados).
- COMMIT-OFICIAL 8e82a251c (backup .bak-antes-celular-so-transmite-20261101 = b3de3f934), fonte 8e82a251c limpa, --testar 15/15.
- merge --no-ff local 6c024ced4 (10 arquivos = os do ramo); smoke:celular-so-transmite 11/0 no checkout principal; GitHub sem 8e82.
- 20:22 abrir app pelo Mac falhou (aparelho desconectou, 4000) — ver na tela fica com ele (Validação 2).
- iPhone do Bruno: vigia em 2º plano instala se aparecer, por 100 min a partir das 20h23 (prazo da frase). Sem MIGRADO até lá.
- Anotado às 20h23.
- 22:03 vigia do Bruno terminou sem o aparelho (A89E6EDD unavailable o tempo todo). Item 3 PENDENTE, sem MIGRADO.
  Pendência criada: p1fast-celular-so-transmite-iphone-bruno (horário previsto seg 02/11 9h, dias 1-5 9h–18h) — BARRADA PELA PAUSA
  do vigia (não está em LIBERADAS-NA-PAUSA.txt); só dispara se ele liberar. Compilado vale até 06/11 01h08. Anotado às 22h04.
- 02/11 11h07: iPhone do Flávio conectado; abrir o app pelo Mac saida=0 (depois/abrir-app-0211.log). Frase de 01/11 vencida.
- 02/11 11h07 PONTO DE PARADA 1102-1107 (passe ~/.claude/retomadas/20261102-1107-p1fast.md). Bruno pendente.

## RETOMADA 1102-1107 (02/11, depois do /clear)
- Passe diz: Bruno pendente, frase de 01/11 vencida, pendência do Bruno barrada pela pausa, compilado vale até 06/11 01h08.
- Conferido agora (11h07–11h1x): A89E6EDD (iPhone 15 do Bruno) unavailable; 2D6E7A3B (Flávio) connected; compilado vence
  2026-11-06T04:08:41Z (= 06/11 01h08) com os 2 iPhones no perfil; `pendencia.sh testar` = "NÃO VAI DISPARAR" (pausa).
  Bate com o passe. Ação: liberação do lembrete levada ao painel (regra de 27/10: barrada → painel, nunca prometer).
- 14h11: iPhone do Bruno (A89E6EDD) apareceu "available (paired)" pela rede; conexão NÃO firma (info apps/details: erro 4000,
  NWError 60 timed out, tunnelState unavailable) — leitura em antes/apps-iphone-bruno-0211.txt (só o erro). Ar do Bruno pela
  origem: instalar-bruno-20261101-3.log linha 4 "12:53:36 INSTALADO" (= 81b5cd890). App pronto: --tem-chave 0, texto novo no
  p1fast-ios.debug.dylib. Pedido a ele: cabo + iPhone desbloqueado + frase do dia (só item 3). Painel p1fast-bruno-lembrete-1109
  segue aberto com escuta (perde o sentido se instalar hoje).
- 14h20: iPhone do Bruno NO CABO (transport wired, paired); leitura dos apps OK (antes/apps-iphone-bruno-0211b.txt: P1 Fast
  com.flaviomarques.p1fast 0.1.0 build 1). Flávio: "este comando eu já dei" — a frase de 01/11 caducou (regra 17/09);
  pedida a frase do dia, nada instalado ainda.
- 14h2x FRASE DELE DO DIA ("MIGRAR PARA PRODUÇÃO: P1 Fast celular só transmite"). Manifesto no chat: só item 3.
  14:23 bloqueado (passcodeRequired true), mas copiar banco PASSOU: celular-bruno-20261102-1423-antes-do-so-transmite
  (1.358.671.872 bytes, sha 70d1fa50e027c610). 14:24:50 INSTALADO (001DA1F2…; diff apps = só p1fast). Documents antes = depois
  (1,27 GB, 01/11 15:02). Abrir pelo Mac: RequestDenied (bloqueado) — vigia em 2º plano abre quando desbloquear (20 min).
  PACOTE carimbado MIGRADO; pendência do Bruno concluída; painel p1fast-bruno-lembrete-1109 renomeado SUPERADO- (perdeu o sentido);
  mapa de publicação + memória atualizados. Vínculo supabase = fvhwltzhytpnhlqbttmd (único projeto, não tocado).
  Disco do Mac com ~2,7 GB livres depois da cópia (df 14:23: 4,1 GiB antes dela) — fora do escopo, avisado.
