# Auditoria profunda P1 Fast — 30/10/2026 (janela «P1FAST - auditoria geral app + TV box»)
## Baterias (20:08–20:09, HEAD c2e9fbfc8 início=fim, 0 arquivo do app mudado)
- Web smoke um a um: 76 ok / 1 falha de 77 (lista do package.json) — falha = schema-parity, contagem fixa 51/44 × real 52/46 = RÉGUA ERRADA (antiga).
- Núcleo iOS: 614 ok / 1 fail — PERSIST-03 cobra synced_at de evento_pendencias_extra (tabela só do celular) = RÉGUA (antiga). CARRONOVO-01/02/03 passam.
## TV box (agente, só leitura, impressões 20:08 = 20:14, valem)
- No ar = p1box.vercel.app/tv/ = commit fb5eaf020 (27/10 18:17), dpl_F3jLY… 27/10 19:07 (nº do mapa, conteúdo por bytes; controle e024233cf dá diferente).
- Só DEV: 11 commits 28/10 (coluna, voltas que não valem, curvas, ápice, tela fixa) — PACOTE-tv-box-coluna-mapa SEGURADO por ordem dele 28/10; replay 30/10 sem commit; 5 commits locais sem push.
- A1 CONF sistema: TV do ar usa volta de aquecimento/box como referência (cerebro-gps-tv.js ar: 0 "validas"; DEV: 3) — «CURVA 01 +1,38» de 21/06 veio dela. Conserto está no pacote segurado.
- A2 CONF sistema: TV nunca zera a sessão (cérebro nasce 1x, tv/index.html:8573) — dia inteiro mistura sessões; memória cresce até 20 mil pontos/volta.
- A3 CONF sistema (fura regra): tela refaz posição do carro (:8242 "DEV stand-in") e km (:8683,:8725) — carro e rastro podem discordar.
- A4 CONF régua: smoke:arquitetura só procura createClient/preview-local/FAKE_LAPS — verde por cegueira p/ conta na tela.
- A5 CONF: sem ?tv=1 vira DEMONSTRAÇÃO (dados fictícios); favorito da Fire TV pendente.
- A6 CONF custo: modo TV roda por baixo demo + 5 carregadores de junho + 2º detector com plano fictício.
- Riscos: queda da fonte bem tratada (selo, religa 2–15 s); depende de esm.sh/unpkg/Google Fonts; sem wakeLock (protetor de tela); «AO VIVO» relativo; religação da ponte pode dobrar assinatura (PLAUSÍVEL); vídeo só religa com erro do Daily; sala pública; FIRE TV REAL NUNCA TESTADA.
## Ligação carro/app ↔ TV (agente, só leitura)
- Dados: notebook (RaceBox GPS + T4000) publica gps em lotes 200 ms + sample no cockpit-bubi-live (GpsLivePublisher.cs:57-60, f73e1d3bc); TV ouve pela ponte única; descarta ponto do iPhone/repetido; disco do notebook não perde nada; última subida sessao_dumps 28/10 17:13 (GET 200). Queda > 30 s = buraco no ao vivo.
- L1 CONF: NADA DE VÍDEO GRAVADO HOJE — notebook em f73e1d3b desde 30/10 12:05 (ponte/recebidos/20261030-120534.txt); gravação (47558b64a/5d0c5886d) só na branch e2; notebook sem gravador-video.js, servidor de vídeo v3 sem /api/gravar; nenhum .webm em relatório. → CORRIGE minha resposta das 17h ("falta confirmar se baixou": NÃO baixou).
- L2 CONF: conserto "sala cheia" (c399a9fc3) também NÃO está no notebook (videoGeracao 0); sala máx 4; câmera pode ficar de fora de novo.
- L3 CONF: os 2 botões da página-ponte se excluem (gps.cmd→e2 traz vídeo e desfaz tela do piloto 29–30/10; "delta contínuo" mantém tela e fica sem vídeo); nenhuma das 57 branches tem os dois.
- L4 CONF código / efeito PLAUSÍVEL: app iPhone instalado (253586b4a) ainda publica GPS do celular no canal de produção na captura de stint (LiveTelemetryRecorder.swift:75-77,426); decisão "C" 27/10 só na e2; TV descarta, mas o cockpit do app na horizontal mistura.
- L5 CONF: portas abertas — canal público + chave na página (qualquer um injeta dado no cockpit-bubi-live); sessao_dumps legível com a chave pública (GET 200) e inserção anônima liberada (0048:21-22, não testado); p1box/api/room sem conferir método, sem papel devolve token do piloto, GET cria/renova sala.
- L6 CONF: TV no ar refaz odômetro na tela; só conhece voltas desde que abriu (recarregar perde melhor volta e coach).
- L7 PLAUSÍVEL: botão "Simular carro" do notebook pode publicar motor fictício de 26/05 em produção num dia só com GPS.
- L8 PLAUSÍVEL: teste e produção na mesma sala Daily (eventId fixo p1-teste-aparelhos).
- No ar (este agente): p1box /tv/ = 1b9857db6 (sha1 dos 6 módulos). DIVERGE do agente TV (fb5eaf020) → conferir.
- Linha oficial não tem nada da TV (gps-fonte-unica.js, cerebro-tv-sinal.js, video-tv.js ausentes no HEAD).
- Régua/doc: smoke:arquitetura cego p/ conta na tela; mapa de publicação não lista fam-racing (backend do vídeo); memória diz "gravação sem push" mas está no GitHub; conflito ARQUITETURA_DEFINITIVA §1 "nunca em lote" × lote 200 ms.
- DIVERGÊNCIA resolvida: fb5eaf020 é ancestral de 1b9857db6 e entre eles só muda web/teste-aparelhos/index.html → a TV no ar veio de 1b9857db6 (27/10) e os arquivos da TV são iguais aos de fb5eaf020. Os dois agentes certos.
## Revisão dos 3 diffs de hoje (agente)
- Conserto do carro CORRETO: times não sobe (fora de SyncBackfill/ALLOWED_TABLES), mesmo id, mesma transação, sem laço, logout ok.
- R-A: Garagem → Equipe → "+ Novo membro": Salvar exige PIN de 4 dígitos (HubMockLauncher.swift:1112 pinOk; campo :1153); tela diz "Cada um com seu papel e seu PIN" (:1031), "sem PIN" em alerta (:1080). [1º agente disse "opcional" — conferir]
- R-B CONF: pessoa atual não pode mais ser gravada (entrar só em ContentView:417, desligado) → registrado_por vazio em regulagens novas (RegulagensView:922); celular que já tinha pessoa: checklist abre direto como ela e esconde o "trocar" (:1595-1597, :1686); Garagem "Trocar pessoa" só apaga; signOut não limpa pessoaAtual*.
- R-C CONF código: só carros recarregam depois da 1ª descida (ContentView:333-336); eventos/pilotos só ao reabrir.
- R-D: sementes de exemplo entram antes da descida (evt-mock-*, piloto-mock-*, combustivel-mock-*; ids não-uuid presos na fila); PecaRepository cria 3 locais que sobem e nunca descem. Não é regressão nova.
- R-E CONF (consequência da ordem dele): qualquer um escolhe qualquer nome no checklist; feito_por autodeclarado.
## App do iPhone (agente)
- P1 CONF: celular novo nasce com exemplo misturado ao real (Bruno 19:50: 3 eventos fictícios, pilotos "Flavio Marx"/"Bruno Marx", 2 combustíveis; evento falso mostra "4 stints/47 voltas/1:42.318"); fila de envio: 7 itens, TODOS exemplo, db-error 5 tentativas, descartados; nenhum real preso. conferir-celular-bruno.sh REPROVA as 6 cópias de 30/10 (régua certa, deixada de lado).
- P2 CONF: app instalado = Debug com "Entrar como Flávio (dev)" + "Flaviomarques@me.com / 121212" à vista (strings no app do Bruno); Apple/Google falsos e o PACOTE-app-celular-bruno mandou usá-los.
- P3 CONF: manutenções, peças, movimentações, pendências, freios, lições SOBEM mas não DESCEM para o outro celular (PullExecutor:212-224 × SyncBackfill:30-57); Bruno: manutenções 0, peças 0, freios 0.
- P4 CONF: "Ferramentas de teste → Gravar telemetria" visível na Garagem cria sessões demo que sobem p/ todos; Bruno: 12 demo, 60 de 66 sessões sem carro.
- P5 CONF: Bruno vence 06/11 01h08 sem rotina; Flávio vence 02/11 16h04; a rotina NUNCA instalou sozinha (log.txt só tem instalação manual 26/10) — 1º teste real a partir de 31/10 ~15–16h, precisa do iPhone ao alcance; até lá o celular do Flávio está na versão de 26/10 (sem os 3 pacotes de hoje). Certificado até 01/05/2027; chave da nuvem certa nos 5 compilados.
- P6: app sem nenhum teste automático (0 TestableReference); núcleo vermelho desde 14/06 (PERSIST-03) → falha nova passa despercebida; STATUS.md parado em 08/06.
- R-A CONFERIDO por mim: HubMockLauncher.swift:1111 pinOk = ehEdicao ? (vazio ou válido) : pinValido(pin) → pessoa NOVA exige PIN de 4 dígitos; edição aceita vazio.
## Correções do revisor da página (antes de abrir)
- "6 tipos sobem e não descem" → 5 (manutenções, peças, movimentações, pendências, freios); LIÇÕES NEM SOBEM (fora de SyncBackfill e da função sync; Bruno: 12 lições, 0 synced_at).
- 60 de 66 sessões sem carro: só 12 são da ferramenta de teste; 43 são "Aquecimento" 16/05–18/06 já sincronizadas.
- "0 vídeos": nenhuma versão registrada desde 27/10 (1b9857db, f251c0be, b9dfd3cd, ef7ac0dc, f60804af, be7cefed, 40a12fe7, f73e1d3b) tem 47558b64a; sem .webm; sem registro de 28/10 (troca manual fora da ponte seria invisível).
- Caminho real: /Users/imac/Projetos/p1fast-ponte-notebook/recebidos/20261030-120534.txt. Cópia do banco: arquivo 19:14, pasta 19:50.
- "Rotina nunca instalou sozinha" é verdade, mas ela nunca teve motivo (vencimento nunca a < 48 h) — ainda não é prova de falha.
- PIN no cadastro: regra existe desde 11/07 (HubMockLauncher.swift:1112).
