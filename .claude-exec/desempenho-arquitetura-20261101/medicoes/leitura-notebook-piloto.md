# Leitura do código — NOTEBOOK DO PILOTO (agente de leitura, 01/11/2026 ~12h; só leitura)
Fonte do que o notebook roda: ~/Projetos/p1fast-ponte-notebook/recebidos/20261030-120534.txt "agora em: f73e1d3b"
(121 commits à frente de 547f69e78 pelo git rev-list). Cópia dos arquivos f73: scratchpad da sessão /f73/.
Tela do piloto = nativa WinUI/C#; web/cockpit/cloud-bridge.js (5 Hz) só serve ao protótipo web.

1. km/h e freada atrasados SÓ na linha oficial 547f69e78: GpsFiltroAoVivo.cs:51-55, MainWindow.Live.cs:488, TrechoDetector.cs:30-31,151.
   "2,5 s" = SIMULAÇÃO (atraso para DETECTAR a freada, limiar 0,15 G, 4 de 8 freadas): .claude-exec/analise-gps-20261027/atraso-itow.txt e atraso.txt;
   carimbo atual → 11 freadas falsas em 5 min. f73 corrige (GpsFiltroAoVivo.cs:89, RaceBoxBleReader.cs:264, TrechoDetector.cs:190-233).
   Falta integrar f73 na linha oficial; P1FAST-AO-VIVO.cmd:17 compila Debug.
2. Cérebro aproveita 19% dos pontos a 40–80 km/h (~5/s), 32% a 80–120 (~8/s), 41% a 120–160 (~10/s) — SIMULADO sobre sessão 14-19 de 31/10
   (21.026 pontos). Corte de 3 m: f73 GpsFiltroAoVivo.cs:73-75, TrechoDetector.cs:45,195. G direto a 25/s → aviso ~0,3 s antes (ESTIMATIVA).
3. Gravação no disco no caminho da tela (mesma linha do Bluetooth, com trava, flush a cada ponto, físico a cada 10):
   f73 MainWindow.Live.cs:577-590, SessionRecorder.cs:462-476. INFERIDO (sem medição de atraso nem tipo de disco).
4. Hora do arquivo = hora do notebook (f73 SessionRecorder.cs:247). Medido 31/10: 6,2% colados ≤5 ms, máx 1,5 s; velocidade ponto a ponto
   erra >20 km/h em 65% dos pares (hora do notebook) × 5 pares (hora do GPS) — FICHA arquitetura-dado-20261031 + voltas-bubi-20261031/numeros-picos.json.
5. .jsonl 516 bytes/ponto, 0,77 MB/min, 46 MB/h (3 sessões 31/10); RawHex 36%, recalculável 42%, nome da sessão 8%. Compactar 10,9 → 2,3 MB (4,7×, medido).
   f73: subida o dia todo com carro parado e sessão fechada, partes de 500, retoma; oficial: só ao fechar + 6 tentativas no boot (MainWindow.Live.cs:375).
   Subida hoje 24–61 s.
6. Ao vivo: lotes de 200 ms, motor 5/s, fila 10 s (30 s não confirmado), vida 5 s, religa sozinha (f73 GpsLivePublisher.cs:57-60, SupabaseRealtimeChannel.cs:108).
   ~232 bytes/ponto, ~50 kbit/s (ESTIMATIVA). Página do vídeo no MESMO notebook baixa da nuvem o GPS que o .exe subiu, para repassar à sala
   (f73 web/teste-aparelhos/index.html:140,692).
7. Vídeo: 720p, 24 q/s, 1 camada, teto 1 Mbps (~450 MB/h ESTIMATIVA), codec padrão Daily (f73 index.html:410-411). CPU não medida em lugar nenhum.
   Gravador 47558b64a NÃO está na f73 nem na oficial (git merge-base). Quando entrar: VP9 2,5 Mbps (gravador-video.js:16,18) = 2º codificador por
   software; .webm sem índice (inferido); servidor PowerShell atende 1 pedido por vez e repassa /api/room (até 15 s).
Bem feito: disco antes da nuvem; subida em partes sem duplicar; fila ao vivo com confirmação; tela só redesenha com dado novo; Release na f73;
teto do vídeo; só uma aba transmite; notebook não dorme.
