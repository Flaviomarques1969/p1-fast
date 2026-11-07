# Leitura do código — APP DO iPHONE e SINCRONIZAÇÃO (agente de leitura, 01/11/2026 ~12h; só leitura)
1. Banco do celular cresce sem limite: cópia do banco do iPhone do Flávio de 25/05 (/Users/imac/Documents/p1fast-backup-recovered-20260525-230630.sqlite,
   sqlite3 -readonly + dbstat): arquivo 2.549 MB, 2.548 MB = telemetria + 4 índices; 3.197.378 linhas brutas + 3.197.276 do Kalman, 100% nunca enviadas;
   42 stints, ~8,9 h de captura → ~287 MB/h. Grava em LiveTelemetryRecorder.swift:223 e LiveKalmanProcessor.swift; sem DELETE (grep). Banco do Bruno
   (nunca gravou stint) 0,8 MB. MEDIDO na cópia de maio; que os 2,4 GB de 01/11 sejam o mesmo = INFERIDO. ADR-014: telemetria só acrescenta.
2. Envio varre a tabela inteira a cada 60 s: TelemetryUploader.swift:90-99, sem índice em uploaded_at (Migrations.swift:1213-1214); DB.swift:18-24 (DatabaseQueue,
   1 conexão, modo DELETE sem WAL); SyncCoordinator.swift:186; escrita síncrona em tela GaragemView.swift:678. Tempos na cópia no Mac: 7,6 s sem pendente;
   4,5–12,6 s para montar lote; 8 ms com índice. Índice apontado em 25/05 e não criado. Congelamento no iPhone = INFERIDO.
3. Telemetria sobe e ninguém lê (grep em web/, src/, supabase/functions/, tools/, windows/: só escritores + health). ingest/index.ts:182 insert sem trava
   de seq (índice 0001_initial.sql:316 não é único) → reenvio duplica. Nuvem 5,05 M × celular 3,2 M (diferença não investigada). Vídeo Daily do app
   sem teto no código (StreamCoordinator.swift:274-277). ~2 MB/min sem gzip (ESTIMATIVA).
4. sessao_dumps: 3 gravações 31/10 = 11,77 MB/14 min, 44 partes de 0,26 MB, 560 B/ponto; RawHex+SessaoId+TMono = 52% e a conta não usa; gzip −80%
   (2,33 MB); sem esses campos + gzip 0,96 MB (−92%). MEDIDO (Node). Releitura: função 1×/processamento (0055:105-110); página da volta e replay da TV
   baixam tudo e recalculam (arquivo-sessoes.js:57-62, só em branch); 'incompleta' reprocessa 1/min por 3 dias (0055:80).
5. Descida a cada 5 min (SyncCoordinator.swift:82, :189); internet de volta dispara só envio; pós-stint carrega 1 vez (PosStintView.swift:59); has_more
   ignorado; 18 tabelas num pedido com teto 60 s (URLSessionTransports.swift:51-52); cursor gt em ms × carimbo em µs sem desempate (pull/index.ts:145-150);
   2 consultas de estrutura + até 120 buscas por linha (PullExecutor.swift:366-407). "Onde perdeu" até ~10 min depois de parar (ESTIMATIVA 4+1+5). INFERIDO.
6. Duplicação: cópia do cockpit no app 25 arquivos: 14 iguais, 4 diferentes (cloud-bridge.js sem evento 'painel'), 6 só no app; nenhuma trava compara.
   Volta detectada em 4 lugares (Detector.swift, src/telemetry/detector.js, functions/detector/detector.ts, cérebro volta-sozinha) + C# do notebook.
   Linha oficial 547f69e78 sem a função volta-sozinha, sem migrations 0050/0055/0056 e sem os 3 cérebros que rodam no ar (git cat-file).
7. Índices da nuvem: nada urgente (tabelas ≤144 linhas; fila varre 264 kB).
Celular não roda cérebro JS (WebView mostra replay fixo); vídeo não fica no aparelho; fotos sem redução ~3 MB (17 MB na cópia de 01/11).
Bem feito: sem internet nada se perde; envio idempotente (23505 = sucesso); fila se reabilita; erro numa tabela não derruba as outras; UNIQUE(sessao_id,parte);
volta-sozinha guarda pacote enxuto, reivindica, relógio só chama com pendente.
