# OBRA — TV do box AO VIVO (GPS + câmera USB + notebook no 5G) — 27/10/2026

Pedido do Flávio (27/10 ~16h10, janela «P1FAST - tela no Box ao vivo»): "audite profundamente a tela no Box… vamos usar os dados
do GPS para vermos no box o que está acontecendo com o Bruno no carro ao vivo; câmera no USB do notebook, GPS de corrida, notebook
no celular em 5G. Esta tela não está funcionando corretamente. Identifique tudo, todas as soluções, organize em passos de ~200 mil
tokens e execute em sequência."

Worktree: ~/Projetos/p1fast-worktrees/tv-box-aovivo · branch claude/tv-box-aovivo-20261027 (de origin/claude/gps-base-g-racebox-20261027
@ 42535e946). Território: tv-box-aovivo-1027. Produção intocada.

DIVISÃO COM A OUTRA JANELA («P1FAST - GPS TV modo RaceBox», sessão imac-9c, worktree gps-base-g): ELA cuida do teste de troca
Wi-Fi→celular no notebook (9ee11ab2e + 42535e946 religação), da escuta e da análise da gravação da rua. EU: tudo abaixo. Antes de
escrever em MainWindow.Live.cs / SupabaseRealtimeChannel.cs / ReligacaoNuvem.cs → SendMessage imac-9c.

## DIAGNÓSTICO (3 auditorias só leitura, 27/10; provas em scratchpad 150deabe…/audit-tv*.mjs + PNGs)
TELA (_design-reference/mockup-command-box-vista-piloto.html):
 T1 carro anda sozinho no mapa quando o sinal cai (:7069-7072 volta ao relógio de demo; medido 5 s sem dado = bolinha andou).
 T2 selo invertido: ao vivo mostra "GPS local (provisório)", caído mostra "AO VIVO · aguardando"; 6 escritores (:7744,7869,7927,8138,8189,8551).
 T3 trocas do modo real (:7827-7835) em escopo errado → globais soltas; fora do modo RaceBox HUD mostra FAKE_LAPS (194 km/h) com selo "ao vivo".
 T4 sem esm.sh/internet ao abrir → demo com selo ao vivo, import() sem nova tentativa (:7919,8604,8684).
 T5 dado velho como novo: onGps (:7887-7895) não confere ordem/idade; rajada de 1500 pontos da fila = fresco:true (fresco = chegada, não tWall :8608).
    Sem "sem sinal há X s" nem atraso; "5G=18ms", BAT, RT, ALT, TEMP, odômetro 12347 = fixos/inventados.
 T6 não serve na TV 32": quadro máx 1280×720 (:77-80) = 44% de 1920×1080; corta em 960×540; textos da camada GPS 6 px;
    barra de edição/rodapé "Mock data"/salvar aparecem; reset com controle remoto (localStorage :4009).
 T7 p1box no ar = versão de junho (cerebro-gps-tv.js 404). Branch sem tools/montar-p1box.mjs nem menu-command-box.html.
 T8 bloco vídeo = desenho fixo ("REC · CAM ONBOARD 02:48.215" :3502-3509) — mente.
 T9 conta duplicada na tela (odômetro, fracDe da bolinha, 2 detectores de volta); sats/km congelam (:8671); HUD aceita fix<3 (:7889).
NOTEBOOK (windows/cockpit):
 N1 [CONSERTADO pela imac-9c 42535e946] religação se derrubava no 5G (relógio antes do ConnectAsync).
 N2 fila GPS reenvia até 45 mil pontos do mais velho p/ o mais novo sem limite (GpsLivePublisher.cs:35,93-108) → rajada (TV passado; risco cota Supabase).
 N3 motor drena inteiro antes do GPS (MainWindow.Live.cs:721-727).
 N4 ninguém no carro vê que o ao vivo caiu (_statusCanal só na partida; erros engolidos).
 N5 gravação sobe só ao fechar (1 tentativa) ou na partida seguinte (6 rodadas).
 N6 atalhos: "AO VIVO"/vigia T4000 abrem Release ANTIGO em PRODUÇÃO; gps.cmd compila só Debug; ensaio sem trava de 2ª cópia.
 N7 25 msg/s por espectador + rajadas vs cota Supabase (plano NÃO verificado; docs/PRE_LAUNCH_CHECKLIST.md:14 = Free na criação).
CÂMERA (web/teste-aparelhos/index.html no notebook via windows/cockpit/servidor-video-local.ps1 → fam-racing.vercel.app/api/video/room):
 V1 escolherOsmo (:397-401) recusa nomes com "webcam/hd camera" → pode transmitir a câmera interna; escolha manual se perde na religação.
 V2 nada sobe sem T4000 plugada (VIGIA-T4000.ps1); abrir P1FAST-AO-VIVO.cmd à mão (= Release em produção!).
 V3 data da sala: notebook local × ponte UTC → 21h–24h salas diferentes (ps1:90 × room.js:14).
 V4 sala sem privacy, tokens livres, tokenBox is_owner, máx 4 participantes, expira 2 h ejetando todos.
 V5 sem limite de qualidade (estimativa 0,5–1,1 GB/h); daily-js sem versão fixa.
 V6 TV não tem vídeo; CORS do room.js não aceita origem da TV.

## ETAPAS (~200 mil tokens cada, em sequência)
E1 TELA HONESTA E DO TAMANHO DA TV (só _design-reference/mockup-command-box-vista-piloto.html + web/command-box/cerebro/*):
   - um dono só do selo: AO VIVO (dado ≤3 s) / ATRASADO X s (rajada/fila) / SEM SINAL há X s / AGUARDANDO O CARRO / DEMONSTRAÇÃO (só ?demo);
   - idade do dado pelo tWall (offset = mínimo de chegada−tWall numa janela) + ordem: descarta ponto mais velho que o último exibido no HUD;
     rajada → HUD/carro mostram só o mais novo, cérebro recebe tudo (rastro);
   - queda de sinal: carro congela no último ponto + marca "sem sinal", nunca relógio de demo; sats/km zeram/acinzentam;
   - nada de FAKE_LAPS/números inventados com ?canal (ou modo TV): blocos sem fonte cobertos desde o início; cabeçalho só o real;
   - import() com nova tentativa; selo "sem conexão com a nuvem";
   - modo TV: escala o quadro para preencher a tela (transform fit, preserva o layout aprovado), esconde edição/rodapé/salvar, sem reset;
   - catraca nova tests/node-smoke-tv-honesta.mjs + prova Chrome sem janela (ponte falsa, gravação 21/06, queda, rajada, ponto velho).
E2 NOTEBOOK ENVIO (C#; avisar imac-9c antes): GPS ao vivo em lote (5 pontos/msg a 5 Hz = 25 Hz de fidelidade, 5 msg/s) OU limite;
   fila ao vivo só os últimos ~10 s (atraso maior fica no disco/sessao_dumps); GPS antes do motor; letreiro de saúde do ao vivo no cockpit;
   subida da gravação com nova tentativa periódica; TV aceita o lote. Conferir cota Supabase (leitura).
E3 CÂMERA NA TV: escolha da câmera USB (nome guardado, mantém na religação), 720p ~1 Mbps, data da sala em Brasília nas 2 pontas,
   token espectador sem dono; bloco vídeo da Vista Piloto recebe só (daily-js versão fixa, sem botões, religa); ponte de sala acessível pela TV.
E4 NOTEBOOK NO DIA: atalho único "TESTE AO VIVO" (Release novo, canal de teste, trava 2ª cópia, abre vídeo + cockpit sem T4000); gps.cmd compila Release.
E5 PACOTE + ENSAIO: montar p1box com a TV nova (+ ponte de sala), PACOTE-*.md, ensaio de bancada ponta a ponta no canal de TESTE
   (simulador publica a gravação 21/06 com quedas e rajada), checklist do dia; frase MIGRAR para o Flávio.

## ANDAMENTO
- 27/10 16h28: auditoria fechada, ficha escrita, worktree criada (base 42535e946 já com o conserto da religação). Próximo: E1.
- 27/10 16h28: E1 começou só com leitura (nada editado). Pontos de entrada confirmados: .stage max 1280×720 (linhas 77-86);
  tick() da demo (linhas ~7062-7085) usa window.__cbPos.fracAt(now) e, sem posição real, volta ao relógio fictício (T1) e escreve o selo
  cb-live-selo (T2). PRÓXIMO: ler os outros 5 escritores do selo (:7744,7869,7927,8138,8189,8551), onGps do HUD (:7887-7895), camada
  modo RaceBox (:8600-8691); desenhar o "modo TV" (ligado com ?canal= ou ?tv=1): sem relógio de demo, selo com dono único, idade pelo tWall,
  escala da .stage para preencher a tela; backup do HTML em .claude-exec/backup-tv-honesta-20261027/ ANTES de editar.

## RETOMADA 1027-1629 (27/10, conversa nova após /clear)
Território reservado de novo (tv-box-aovivo-1027). Backup do HTML em .claude-exec/backup-tv-honesta-20261027/ (base 4e9b62c85).
Desenho da E1: módulo puro web/command-box/cerebro/cerebro-tv-sinal.js (idade pelo tWall, ordem, fix, estados do selo) +
"modo TV" no HTML (?tv=1 ou ?canal=; ?tv=0 desliga): selo com dono único, HUD/carro só o ponto mais novo a 5 Hz, carro congela
na queda, cobertura RaceBox desde o início, layout do arquivo (não o salvo), escala para a tela, sem barra de edição;
sem ponte → recarrega em 15 s.
- 27/10 ~17h: E1 PRONTA E PROVADA em DEV. Modo TV (?tv=1 ou ?canal=; ?tv=0 desliga) em _design-reference/mockup-command-box-vista-piloto.html
  + cérebro novo web/command-box/cerebro/cerebro-tv-sinal.js (registrado em docs/CONTRATO_DADOS.md e na trava de arquitetura).
  Provas: tests/node-smoke-tv-honesta.mjs 37/37 · smoke:arquitetura 37/37 · Chrome sem janela
  .claude-exec/prova-tv-honesta/prova-tv-honesta.mjs 32/32 (fotos tv-1920-*.png, tv-960-*.png); CONTROLE contra o backup = 26 falhas de 32.
  Fica para depois (não é E1): import() dos outros blocos sem nova tentativa → resolvido pela recarga de 15 s; texto pequeno
  da camada GPS (6 px → 9 px com a escala 1,5); "não vem do RaceBox" agora quebra linha.
  PRÓXIMO: E2 (envio do notebook, C#) — avisar a janela «P1FAST - GPS TV modo RaceBox» antes de mexer em MainWindow.Live.cs.

## RETOMADA 1027-1647 (27/10, conversa nova após /clear) — E2 em andamento
Território: reservado também windows/cockpit. Aviso à imac-9c («P1FAST - GPS TV modo RaceBox») feito; ela: sem colisão, manter
`religacao.GarantirAsync` ANTES das drenagens (mantido); conserto dela da religação = 1d7a32ffc em claude/gps-base-g-racebox-20261027
(SupabaseRealtimeChannel.cs, ReligacaoNuvem.cs, T4000Capture/Program.cs) — REBASEAR por cima depois do commit da E2.
Backup: .claude-exec/backup-e2-envio-20261027/.
FEITO (commit WIP local, sem push):
- GpsLivePublisher.cs reescrito: lote ~200 ms (topo = fix mais novo, chave aditiva "lote" = anteriores), janela ao vivo 10 s
  (ForaDoAoVivo), reenvio dos últimos 10 s quando o canal cai (conexão meio-morta, achado da imac-9c), relógio injetável.
- LivePublisher.cs (motor): janela ao vivo 10 s por chegada (ForaDoAoVivo); SEM reenvio (TV não deduplica 'sample').
- LetreiroAoVivo.cs (novo, puro) + testes.
- MainWindow.Live.cs: GPS drena antes do motor; letreiro ~1 Hz em _statusCanal; varredura de subida contínua, só com carro parado.
- web/cockpit/gps-fonte-unica.js: pontosDoGps (desmonta lote) + criarFiltroRepetidos; cloud-bridge.js usa os dois (cópias iOS idênticas);
  tools/nuvem-posicao.mjs calcula só o ponto mais novo do lote.
PROVAS: Domain.Tests 621/621 (dotnet test com DOTNET_ROLL_FORWARD=Major via ~/.claude/fila-pesada/na-fila.sh);
GpsLivePublisherTests 11/11 com 2 controles por mutação (reenvio desligado → 1 falha; janela desligada → 2 falhas);
node tests/node-smoke-gps-fonte-unica.mjs 28/28 com controle (ponte antiga → reprova).
FALTA NA E2: (1) conferência de sintaxe do MainWindow.Live.cs (WinUI não compila no Mac — Roslyn só-sintaxe ou smoke de texto);
(2) catraca de texto da E2 (tests/node-smoke-tv-envio-lote.mjs: GPS antes do motor, letreiro ligado, varredura contínua);
(3) npm run smoke:arquitetura + node tests/node-smoke-tv-honesta.mjs + prova Chrome tv-honesta com mensagens em LOTE;
(4) docs/CONTRATO_DADOS.md: chave "lote" no evento gps; (5) cota Supabase (leitura); (6) rebase em 1d7a32ffc, commit final, push;
(7) responder imac-9c que o achado do buffer foi tratado no GPS (reenvio 10 s + filtro de repetidos na TV) e no motor só a janela.

## RETOMADA 1027-1657 (27/10, conversa nova após /clear) — fechar a E2
Começo pelo FALTA NA E2 (1)→(7) acima; nada refeito. Servidor 5199 no ar (200).
- (1) Sintaxe MainWindow.Live.cs: Roslyn do SDK (csc.dll, só erros CS1xxx) = 0; controle (uma chave a menos) = 1 erro CS1513. Nomes usados conferidos por grep.
- (2) Catraca tests/node-smoke-tv-envio-lote.mjs 18/18 (5 controles por mutação); contra a base 194934a81 = 11 regras reprovam. Entrou no `npm run smoke` (+ tv-honesta).
- (3) smoke:arquitetura 37/37 · tv-honesta 37/37 · gps-fonte-unica 28/28 · gps-tv 91/91 · nuvem-posicao 7/7.
  Prova Chrome com a PONTE REAL e só o supabase-js falsificado: .claude-exec/prova-tv-honesta/prova-tv-lote.mjs 13/13
  (50 msgs em lote → 250 pontos; reenvio de 10 s → 250 repetidos descartados, só os 75 novos; Cockpit antigo segue).
  CONTROLE com a ponte de 194934a81: 3 falhas (só 50 de 250 pontos; repetidos passam).
- (4) docs/CONTRATO_DADOS.md: parágrafo "Lote" no evento gps.
- (5) Cota: organização do p1-fast está no plano PRO (GET api.supabase.com/v1/organizations, 27/10; o checklist dizia Free).
  Doc oficial: Pro = 500 conexões, 500 msg/s, 5 M msg/mês incluídas, US$ 2,50/milhão extra; broadcast conta 1 envio + 1 por receptor.
  ESTIMATIVA com 2 espectadores (TV + 1 celular): antes 30 msg/s enviadas → 90 contadas/s ≈ 324 mil/h; agora 10 → 30/s ≈ 108 mil/h
  (≈ 46 h de ao vivo/mês dentro do incluído; excedente ≈ US$ 0,27/h).
- PEDIDO NOVO DELE (27/10 ~17h20, no meio da E2): "trail braking, freio, aceleração, tempo de volta, quantidade de voltas, comparativos
  de gráfico de frenagem e aceleração, etc. tudo dá para ver no tv box a partir do gps." → a E1 cobriu como "não vem do RaceBox" todo
  bloco fora de mapa/hud/header; isso está ERRADO para os blocos que o GPS alimenta. Nova etapa E2b (antes da câmera): mapear bloco a
  bloco da Vista Piloto o que sai do GPS (gLong/gLat/kmh/posição → freio, aceleração, trail, voltas, tempos, gráficos) e ligar pelo
  cérebro (cerebro-gps-tv.js / frenagem-real / forma-trail-tipo), cobrindo só o que depende do motor (rpm, temperatura etc.).

## E2 PRONTA (27/10 ~17h40) — branch claude/tv-box-aovivo-e2-20261027 no GitHub (rebase em 1d7a32ffc; antiga intocada: push com sobrescrita barrado)
Provas pós-rebase: Domain.Tests 625/625 · tv-envio-lote 18/18 · tv-honesta 37/37 · gps-fonte-unica 28/28 · gps-tv 91/91 · nuvem-posicao 7/7 ·
arquitetura 37/37 · prova-tv-lote 13/13 · prova-tv-honesta 32/32 · sintaxe MainWindow.Live.cs 0. imac-9c avisada (SendMessage).

## E2b EM ANDAMENTO — blocos da TV pelo GPS (pedido dele 27/10 ~17h20). Mapa: .claude-exec/e2b-mapa-blocos-gps-20261027.md
FEITO (commit local 65c468a01, sem push): casa nova web/command-box/cerebro/cerebro-tv-blocos-gps.js (stint, deltaAcum, curva{passagem, frenagem pelo
G MEDIDO, vmin}, coach) + catraca tests/node-smoke-tv-blocos-gps.mjs 24/24 (achou e corrigiu: "soltou" media desde o 1º ponto do pico).
PRÓXIMO: (1) registrar a casa em docs/CONTRATO_DADOS.md e na trava tests/node-smoke-arquitetura-dado.mjs; catraca no `npm run smoke`;
(2) TV: camada TV-GPS cria o cerebro-gps-tv com guardarVoltas:true e passa o snapshot à casa nova (4 Hz); DO_RACEBOX ganha passagem,
frenagem, vmin, stint, stint-bar, delta-acum, coach; pintar cada bloco com o pacote (campos sem fonte = "—": PB histórico, plano, nota,
preditivo, pneu); desligar massa de maio/FAKE_LAPS nesses blocos no modo TV; rodapé da frenagem "G medido pelo RaceBox";
(3) prova Chrome: replay 21/06 com G pela física via ponte falsa (lote) → blocos com número real; controle = backup do HTML;
(4) commit + push na branch -e2-. Depois E3 câmera, E4 atalho, E5 pacote.

## RETOMADA 1027-1718 (27/10, conversa nova após /clear) — continuar a E2b
Estado conferido: commit local 65c468a01 (casa cerebro-tv-blocos-gps.js + catraca 24/24), servidor 5199 no ar (200), território
tv-box-aovivo-1027 nesta janela (ttys019). Seguir: contrato + trava de arquitetura + smoke → ligar na TV → prova Chrome → push.
### E2b — TV LIGADA (27/10, conversa 1027-1718) — commit local, SEM push
FEITO: contrato (docs/CONTRATO_DADOS.md) + trava de arquitetura 38/38 (era 37) + catraca no `npm run smoke` (smoke:tv-blocos-gps).
TV (backup .claude-exec/backup-e2b-20261027/): camada TV-GPS cria o cérebro com guardarVoltas e monta window.__tvGps.blocos a 4 Hz;
DO_RACEBOX ganhou stint, stint-bar, delta-acum, passagem, frenagem, vmin, coach; camada nova "BLOCOS DO GPS NA TV" pinta (.tvb por cima,
demo escondida; MutationObserver por bloco devolve a camada quando a demo reescreve). Casa: vírgula pt-BR nas frases do coach (catraca 25/25,
controle com a versão de antes reprova).
PROVAS: prova-tv-blocos-gps 23/23 (controle com o HTML de antes reprova) · prova-tv-honesta 32/32 · prova-tv-lote 13/13 6× seguidas ·
tv-honesta 37 · tv-envio-lote 18 · gps-tv 91 · gps-fonte-unica 28 · arquitetura 38 · trechos-volta 24.
TRIAGEM (3 reprovações, todas régua): (1) honesta A: lista à mão da regra antiga → agora nasce da página (.tvb); (2) lote: lia o velocímetro
exatamente 1 período (200 ms) depois do último envio → +250 ms (e −250 ms no "6 s sem mensagem"); perfilador: carga igual antes × agora,
0 tarefas longas; (3) blocos: maiúsculas do innerText e Δ com 2 dígitos.
ACHADO NÃO MEU (já falhava em a0d2be2dd): pagina-volta 45/1 — "iPhone: os 15 arquivos da página têm cópia idêntica no app:
web/cockpit/gps-fonte-unica.js" → a E2 mudou gps-fonte-unica.js e a cópia do app iPhone ficou velha. CONFERIR E CORRIGIR (próximo passo 1).
Artefato do teste (não do sistema): "acel. +7,87 G" na foto vem do G montado pela física na gravação 21/06 (sem G real).
PRÓXIMO: (1) pagina-volta: achar a cópia do iPhone de gps-fonte-unica.js e igualar (ver o teste); (2) `npm run smoke` inteiro;
(3) commit + push na branch claude/tv-box-aovivo-e2-20261027; (4) responder imac-9c (3 recados: rua offline 240 s; troca 1 religou com
perda 6,7 s = reenvio da E2 tem valor; ensaio 30 min: teto 720p ~1 Mbps é item 1, sala expira 2 h → renovar na E3, Windows pode dormir);
(5) E3 câmera (incluir: teto de vídeo, renovar sala, impedir o Windows de dormir — SetThreadExecutionState).
PONTO DE PARADA 1027-1752 (27/10 ~17h52): commit e024233cf local; seguir do PRÓXIMO 1 acima (pagina-volta → smoke → push → imac-9c → E3).

## RETOMADA 1027-1752 (27/10, conversa nova após /clear) — fechar pendências da E2b
Objetivo: (1) igualar cópia do app de web/cockpit/gps-fonte-unica.js (pagina-volta 45/1); (2) npm run smoke; (3) push da branch; (4) responder imac-9c; (5) E3.
Território: sessão tv-box-aovivo-1027 (esta janela, ttys019). Produção intocada.
FEITO nesta conversa (1027-1752): cópia iPhone gps-fonte-unica.js igualada (pagina-volta 46/46) + commit af07c974d + PUSH da branch
claude/tv-box-aovivo-e2-20261027. Smoke um a um: 81/82 (único FAIL schema-parity 11/4 = ANTERIOR: branch não toca Migrations.swift nem
supabase; checkout principal também falha 12/3). node_modules = atalho p/ "/Users/imac/Projetos/P1 Fast/node_modules" (gitignored).
imac-9c respondida (SendMessage).
### E3 — CÂMERA NA TV (em andamento, NADA commitado ainda) — backup em .claude-exec/backup-e3-camera-20261027/
Escrito: api/video/room.js (tokenBox sem is_owner + permissions.canSend=false; papel piloto|box|tv filtra tokens) + api/_lib/schemas.js (papel
opcional); web/teste-aparelhos/api/room.js (data Brasília UTC-3, papel tv tira tokenPiloto; ESTA ponte vai no p1box na E5 como api/room.js);
servidor-video-local.ps1 (VERSAO 3, data UTC-3, SetThreadExecutionState 0x80000003 — NÃO executado: Mac sem pwsh); index.html (daily-js 0.93.0
+ SRI sha384-DUI8…W8Kj conferido no CDN, escolha guardada localStorage p1fast-video-camera, CAM_INTERNA sem webcam/hd camera, camAtualId=null em
chamada nova [causa da religação na câmera errada], teto 720p/24fps/1 Mbps, renova sala 30 min, Wake Lock); painel.html (mesma versão+SRI);
NOVO web/command-box/video-tv.js (casa única do vídeo da TV); mockup: monta video-tv.js só em __modoTv + cobrir() não cobre bloco com .tvv.
NÃO entra: sala privada (StreamCoordinator.swift:280 do iPhone entra com token nil → quebraria) — risco anotado.
Provas: tests/node-smoke-tv-video.mjs 44/44. Controle contra arquivos antigos (scratchpad catraca-velha) imprimiu VAZIO = régua sem prova ainda.
PRÓXIMO: (1) descobrir por que a catraca na pasta velha não imprimiu (rodar sem grep) e provar que reprova; (2) somar a catraca ao npm run smoke
e video-tv.js às CASAS de tests/node-smoke-arquitetura-dado.mjs + linha no docs/CONTRATO_DADOS.md; (3) prova-tv-honesta: semFonte excluir
blocos com "> .tvv"; (4) prova Chrome sem janela .claude-exec/prova-tv-video/ (rota falsa /api/room + daily.js falso com canvas.captureStream;
TV: aguardando→ao vivo→sem vídeo há X s→religa; 502→sem conexão; atelier sem .tvv; page.clock +30 min = renova; notebook: Integrated×HD Webcam,
escolha guardada refeita na religação, updateSendSettings 1 Mbps, wakeLock); (5) commit+push; (6) E4.
PONTO DE PARADA 1027-1805 (27/10 ~18h05): E3 escrita sem commit; seguir do PRÓXIMO 1 da seção E3 acima (controle da catraca → smoke/arquitetura → prova Chrome → commit+push → E4).

## RETOMADA 1027-1805 (27/10, conversa nova após /clear) — fechar a E3
Seguir do PRÓXIMO 1 da seção E3 (controle da catraca → smoke/arquitetura/contrato → honesta → prova Chrome → commit+push). Território já desta janela (ttys019).
- (1027-1805) Catraca tv-video com seções à prova de peça faltando: novo 44/44 saída 0; código velho (scratchpad catraca-velha) 17 ok/21 FAIL saída 1, cada falha com nome. Somada ao npm run smoke (+ smoke:tv-video); video-tv.js nas CASAS (arquitetura 39/0); linha no CONTRATO_DADOS. prova-tv-honesta: semFonte exclui .tvv → honesta 32/0, blocos-gps 23/0, lote 13/0.
- PEDIDO da janela imac-9c (ensaio no celular, 18h): queda do hotspot perde até 26 s de GPS (heartbeat 25 s em SupabaseRealtimeChannel.cs:113; reenvio fixo de 10 s). ACEITO para DEPOIS da E3: heartbeat 5 s ao vivo + hora do último batimento confirmado; GpsLivePublisher reenvia desde o último confirmado com folga. Commit próprio na branch e2; avisar imac-9c ao terminar (ela não toca os 2 arquivos).
- (1027-1805) PROVA CHROME SEM JANELA .claude-exec/prova-tv-video/prova-tv-video.mjs: 33 ok / 0 falha (TV aguardando→ao vivo→sem vídeo→religa; 502→sem conexão→volta; atelier sem .tvv; 30 min renova e virada do dia religa; notebook USB×interna, escolha guardada refeita na religação e reabertura, teto 1 Mbps/720p, Wake Lock). Fotos tv-video-ao-vivo.png / tv-video-sem-video.png conferidas.
  ACHADO REAL (A9, sistema errado): video.currentTime de MediaStream anda com o relógio com a câmera TRAVADA → TV dizia "CÂMERA AO VIVO". Conserto: requestVideoFrameCallback (só quadro novo) + totalVideoFrames de reserva; tarja tv-nao-racebox sai na hora (A4). Controle: mesma prova com o video-tv.js de antes (backup video-tv.js.antes-quadro-real) = 31 ok / 2 FAIL (A4, A9), saída 1. Catraca tv-video 46/46 com o item novo.
  Régua errada (D3/D4): sem ponte do GPS a TV se recarrega em 15 s (E1) e o relógio adiantado recarregava a página → prova passou a servir ponte falsa quieta.
  npm run smoke um a um: 82/83 — único FAIL schema-parity, ANTERIOR à obra.
- (1027-1805) E3 COMMITADA E NO GITHUB: fb5eaf020 (branch claude/tv-box-aovivo-e2-20261027). Nada publicado.
### CONSERTO DO HEARTBEAT (pedido imac-9c) — EM ANDAMENTO, SEM COMMIT. Backup: .claude-exec/backup-heartbeat-confirmado-20261027/
Escrito e COMPILA (dotnet build Domain: 0 aviso/0 erro), testes AINDA NÃO escritos nem rodados:
- LivePublisher.cs: interface nova IConfirmaEntrega { int Conexao; long? ConfirmadoAteMs }.
- SupabaseRealtimeChannel.cs: heartbeat padrão 25 s → 5 s (HeartbeatSegundosDefault, HeartbeatIntervalo público); relogioMs injetável;
  Conexao sobe a cada socket (zera a confirmação); hbRef + hora do heartbeat medida DENTRO da trava de envio (naVez); resposta phoenix
  com o ref em voo no socket ativo → ConfirmadoAteMs.
- GpsLivePublisher.cs: Enviado(Item, ConcluidoMs, Conexao); Confirmar() solta só o confirmado (ConcluidoMs < ConfirmadoAteMs na mesma
  conexão) e devolve tudo se a conexão trocou sem ver offline; guarda sem confirmação 30 s; devolvido vale 30 s na fila (novo 10 s);
  FilaMax 1000 → 2000; stats AguardandoConfirmacao. Canal sem IConfirmaEntrega (InMemory) = comportamento antigo.
PRÓXIMO: (1) testes novos em GpsLivePublisherTests (canal falso com IConfirmaEntrega: socket morto 26 s sem perceber → reenvia tudo desde
o último confirmado; confirmado NÃO é reenviado; conexão trocada entre drenagens devolve; guarda de 30 s corta o mais velho; controle
InMemory perde o trecho) + SupabaseRealtimeChannelTests (padrão 5 s; heartbeat respondido avança ConfirmadoAteMs = hora do envio;
ref errado não confirma; religação zera e sobe Conexao); (2) dotnet test do Domain.Tests inteiro + controle contra o backup; (3) npm run
smoke; commit+push; (4) SendMessage à imac-9c (uds:/tmp/cc-socks/94183.sock) com o commit; (5) E4.
PONTO DE PARADA 1027-1821 (27/10 ~18h21): E3 commitada (fb5eaf020); conserto do heartbeat escrito e compilando, SEM testes nem commit — seguir do PRÓXIMO (1) da seção CONSERTO DO HEARTBEAT.

### RETOMADA 1027-1821 (27/10, depois do /clear)
Segue do PRÓXIMO (1) do CONSERTO DO HEARTBEAT: testes → dotnet test + controle contra backup → smoke → commit/push → aviso à imac-9c → E4.
- (RETOMADA 1027-1821) CONSERTO DO HEARTBEAT FECHADO. Furo achado antes dos testes: o publisher lia conexão e confirmação em
  duas leituras e rotulava o lote com a conexão lida DEPOIS do envio — religação no meio = lote do socket morto dado como entregue.
  Agora ConfirmacaoEntrega(Conexao, AteMs) numa leitura só (record trocado inteiro; CAS na resposta do heartbeat) e rótulo ANTES do envio.
  Triagem dos 6 vermelhos: 5 régua (Faltando contava o relógio do Fechar) + 1 sistema (canal SEM confirmação passou a guardar devolvido
  30 s — voltou a 10 s, comportamento antigo; pego pelo teste velho ConexaoMeioMorta).
  Provas: 11 testes novos (7 publisher, 4 canal); Domain.Tests 636/636 (DOTNET_ROLL_FORWARD=Major); 4 mutações reprovam cada uma
  o seu teste (rótulo depois do envio; publisher ignora confirmação = 6 FAIL; confirma sem conferir ref/status; religação não zera);
  smoke um a um 82/83 (só schema-parity, anterior).
- (RETOMADA 1027-1821) heartbeat: commit d56b7b74d no GitHub; SendMessage entregue à imac-9c (arquivos liberados).
### E4 — EM ANDAMENTO, SEM COMMIT. Backup: .claude-exec/backup-e4-teste-ao-vivo-20261027/ (index.html + INSTALAR-ICONE.cmd)
Achado: web/teste-aparelhos/index.html ouvia FIXO cockpit-bubi-live → no ensaio (cockpit sem --producao publica em cockpit-bubi-dev-teste)
o GPS nunca chegava ao vídeo. Só OUVE produção (publica só no simulador manual, marcado sim). Exe sem T4000 segue com GPS ("esperando a T4000").
Escrito: (a) index.html: canalDaPagina(search) entre marcadores CANAL-DA-PAGINA:INICIO/FIM (regra /^cockpit-bubi-[a-z0-9-]{1,40}$/, padrão live),
CANAL_TESTE, selo "NUVEM · TESTE ✓ (canal)", log com o canal; (b) windows/cockpit/TESTE-AO-VIVO.cmd NOVO (trava 2ª cópia, dotnet build -c Release
incremental, falhou = mostra data do Release anterior e pergunta, vídeo em localhost:8765/?canal=cockpit-bubi-dev-teste, exe --live sem --producao);
(c) INSTALAR-ICONE.cmd cria os 2 ícones (AO VIVO estilo 7 / TESTE AO VIVO estilo 1, ícone do Release ou Debug).
gps.cmd mora na ponte ~/Projetos/p1fast-ponte-notebook/pagina/ (território LIVRE, mas é a ferramenta da imac-9c e puxa a branch gps-base-g):
"compila Release" passa para a E5, junto com a troca de branch do notebook, combinada por SendMessage com a imac-9c.
PRÓXIMO: (1) catraca tests/node-smoke-teste-ao-vivo.mjs (molde tests/node-smoke-tv-video.mjs): TESTE-AO-VIVO.cmd ASCII, sem --producao fora
de REM, exe com --live, caminho \Release\ e sem \Debug\, tasklist antes do 1º start, build -c Release, ?canal=%CANAL% e CANAL == LiveCanalTeste
lido de MainWindow.Live.cs (fonte); canalDaPagina extraído pelos marcadores e rodado em node:vm ('' → live, dev-teste → dev-teste, 'outro' → live,
'cockpit-bubi-LIVE' → live); CHANNEL_NAME = canalDaPagina(location.search); todo .cmd citado no INSTALAR-ICONE existe; parênteses fora de aspas
balanceados no .cmd; CONTROLE: o detector de --producao ACHA em P1FAST-AO-VIVO.cmd; controle contra o backup (index.html velho reprova).
(2) somar ao npm run smoke + script smoke:teste-ao-vivo; smoke um a um (esperado 83/84, só schema-parity); arquitetura (createClient da página já existia).
(3) commit+push na branch -e2-; (4) E5.
PONTO DE PARADA 1027-1834 (27/10 ~18h34): heartbeat commitado (d56b7b74d); E4 escrita sem commit — seguir do PRÓXIMO (1) da seção E4.

### RETOMADA 1027-1834 (27/10, depois do /clear)
Segue do PRÓXIMO (1) da seção E4: catraca node-smoke-teste-ao-vivo.mjs (+ controles) → smoke um a um → commit+push → E5. Produção intocada.
- (RETOMADA 1027-1834) E4 FECHADA: catraca tests/node-smoke-teste-ao-vivo.mjs 31/31 (1 régua errada consertada: regex do ícone esperava "');");
  CONTROLE árvore velha (index.html + INSTALAR-ICONE do backup + TESTE-AO-VIVO estragado com --producao/Debug/sem ?canal) = 14 ok / 7 FAIL, saída 1.
  Somada ao npm run smoke (+ smoke:teste-ao-vivo); smoke um a um 83/84 (só schema-parity; nenhum commit de hoje toca Migrations.swift/supabase,
  último 21/06). arquitetura 39/0. Commit a33294356 + push na branch claude/tv-box-aovivo-e2-20261027. Nada publicado.
### E5 — EM ANDAMENTO (27/10 ~18h50), nada publicado
- p1box NO AR = publicação de 01/07 (dpl_FNKZphaSJqLyB7bTtC2qz2242V73, 41 arquivos). A Vista do ar tem ~286 linhas (Vmin novo, combustível
  da nuvem, nuvemFresca) que a linha desta branch NÃO tem (divergiu em 47eff2567, 05/07) → publicar a Vista nova por cima = REGRESSÃO.
  DECISÃO (minha, sem regressão): TV nova em /tv/ com cópia própria das peças (/tv/web/...), telas do ar byte a byte, /api/room (ponte) +
  package.json type module. fam-racing (184 dias no ar) e p1tv FORA: validador antigo ignora campo extra → ponte funciona com ele.
- Cópia fiel do ar: .claude-exec/p1box-ar-20261027/ (arquivos/ + MANIFESTO-AR.sha256 + lista Vercel): 41/41 sha1 = uid da Vercel.
- tools/montar-p1box-tv.mjs (NOVO, sem commit): pacote dist/p1box-tv = 82 arquivos (41 do ar idênticos + 41 novos), lista
  dist/p1box-tv-LISTA.sha256; replay-hoje-* fora de propósito (só DEV). Controles: base alterada = RECUSADO saída 1; sem isolar = RECUSADO.
- gps.cmd (ponte ~/Projetos/p1fast-ponte-notebook/pagina/): escrito por mim, APROVADO pela imac-9c (BR = esta branch, build Release,
  ícones se as 2 compilações passam, abre TESTE-AO-VIVO com Release ok). Backup gps.cmd.bak-20261027-1844-antes-e2-release. Ela pede o clique ao Flávio.
- ENSAIO .claude-exec/ensaio-pacote-p1box/ensaio-pacote.mjs (nuvem REAL, canal de teste; sala de vídeo falsa): 13 ok / 3 FAIL.
  TRIAGEM: os 3 (E1, E3, E4) = RÉGUA ERRADA — antes de eu publicar, a TV já mostrava "GPS SEM POSIÇÃO · 5 satélites": outro emissor
  vivo no cockpit-bubi-dev-teste (notebook/imac-9c). Isolamento, /api/room espectador, 0 404, 0 erro de script, telas do ar OK, 80/80 msgs aceitas.
PRÓXIMO: (1) ensaio em canal SÓ DELE: CANAL=cockpit-bubi-dev-ensaio-e5 (passa na regra ^cockpit-bubi-[a-z0-9-]{1,40}$) — trocar a const
CANAL do ensaio, rodar, e como controle rodar no dev-teste de novo (deve repetir as 3 falhas só se o outro emissor seguir vivo);
(2) catraca do montador em tests/ (+ npm run smoke) e commit+push de tools/montar-p1box-tv.mjs + ensaio; (3) PACOTE-TV-BOX-AO-VIVO.md
(ENTRA: /tv/ 39 + api/room.js + package.json; NÃO ENTRA: as 41 do ar, fam-racing, p1tv, Vista de julho; passos: link p1box no dist,
vercel deploy (preview) → conferir → --prod; rollback = promote dpl_FNKZphaSJqLyB7bTtC2qz2242V73; pós: sha das 41 do ar + /tv/?tv=1);
(4) frase MIGRAR no fecho; (5) relatório do clique no notebook (imac-9c manda).
PONTO DE PARADA 1027-1847 (27/10 ~18h50): E4 commitada (a33294356); E5 no meio sem commit — seguir do PRÓXIMO (1) da seção E5.

### RETOMADA 1027-1847 (27/10, depois do /clear)
Segue do PRÓXIMO (1) da seção E5: ensaio em canal só dele (cockpit-bubi-dev-ensaio-e5) → catraca do montador + smoke → commit/push → PACOTE-TV-BOX-AO-VIVO.md → frase MIGRAR. Produção intocada.
- (RETOMADA 1027-1847) ENSAIO no canal só dele (cockpit-bubi-dev-ensaio-e5, ENSAIO_CANAL troca): 15/1 → E1 e E3 passaram (confirma a triagem "outro
  emissor"). E4 seguiu FAIL = RÉGUA ERRADA (a triagem anterior errou neste item): a rajada tinha tWall 12 s atrás, MAIS VELHO que o último ponto
  já mostrado (~7 s) → a ponte descarta como repetido (criarFiltroRepetidos, E2) e a TV fica em SEM SINAL, correto. E4 virou dois itens: reenvio
  mais velho → segue SEM SINAL; fila do buraco (5 s atrás, mais novo que o mostrado) → ATRASADO. Resultado 17 ok / 0 falha, 85 msgs aceitas.
  CONTROLE: pacote com AO_VIVO_MS=60000 no cérebro do sinal = 14 ok / 3 FAIL (E3, E4, E4), saída 1.
- CATRACA tests/node-smoke-montar-p1box-tv.mjs 17/17 (1 régua errada consertada: nome fixo da lista p1box-tv-LISTA.sha256). Controles dentro dela:
  base com 1 byte trocado, arquivo a mais, ar já com tv/, montador sem isolar → todos RECUSADOS saída 1. Somada ao npm run smoke
  (+ smoke:montar-p1box-tv). Smoke um a um 84/85 (só schema-parity, anterior). arquitetura 39/0.
- (RETOMADA 1027-1847) MAPA: p1box gravado em ~/.claude/skills/migrar-producao/mapa-publicacao-p1fast.md (backup .bak-antes-p1box-20261027):
  projeto prj_EE2vFPmwyKxRtvdmVNykAgRPtudi sem build; prévia protegida por login (robô não abre) → roteiro deploy --prod --skip-domain,
  conferir árvore, promote. API Vercel (GET) 27/10 ~19h: produção = dpl_FNKZ (01/07 20:28). Ponte /api/room sem env nem segredo.
- tools/conferir-p1box-no-ar.mjs (NOVO): a conferência única da skill é presa ao CDAI e pararia aqui. Provas: ar × cópia do ar APROVADO
  41/41; ar × pacote REPROVADO; 27/06 × cópia de 01/07 REPROVADO; dpl inexistente PAROU saída 2; controles internos reprovam.
- Ensaio: servidor em servidor-pacote.mjs; ENSAIO_URL=<site> roda contra o publicado; pedido de sala capturado pelo navegador.
  Local 17/0, modo URL (servidor à parte) 17/0. CONTROLE: TV sem papel 'tv' = 16/1 (E7), saída 1.
- PACOTE .claude-exec/PACOTE-tv-box-ao-vivo.md escrito (ENTRA tv/ 39 + api/room.js + package.json; NÃO ENTRA as 41 do ar etc.).
  guarda-das-mudancas: APROVADO (nada a conferir). Nada publicado. Falta só a frase dele.
PONTO DE PARADA 1027-1903 (27/10 ~19h03): E5 pronta em DEV (1b9857db6), PACOTE escrito, frase entregue; nada publicado — seguir do PRÓXIMO do passe 20261027-1903.
- RETOMADA 1027-1903 (27/10, depois do /clear): estado reconferido — HEAD = origin = 1b9857db6, PACOTE sem carimbo MIGRADO, servidor 5199 = 200, sem território desta janela. Nada publicado; aguardando a frase dele.
- MIGRADO 27/10 19:07: produção p1box = dpl_F3jLYeJ2NmS9g7xQb3Y68mpp4we5; 82/82, escopo exato, ensaio no ar 17/0; mapa atualizado; pendente: favorito da Fire TV e relatório do gps.cmd (janela «P1FAST - GPS TV modo RaceBox}).
- 19:4x painel p1fast-tv-mac-so-gps-1937: Flávio excluiu ("esquece. já estou vendo"). Notebook atualizado 19:32 (relatório recebidos/20261027-193235.txt, via janela GPS). Obra desta janela encerrada; território liberado.
- 20:5x–21:0x SALA DE VÍDEO CHEIA (Flávio: "câmera não entrou no tv box"; "só 1 câmera, celular não estava em uso, notebook só transmite"):
  medido 20:58 — espectador de 15 s na TV publicada recusado "Meeting is full" (max_participants 4, api/video/room.js:104) + /api/room 429.
  Dados ao vivo OK: 20:55 cockpit-bubi-live 31 msgs/8 s (escutar-8s.mjs), TV publicada AO VIVO 14 sat 0 km/h. Canal de teste mudo.
  Mac: robôs do quadro (imac-3b) e do GPS (imac-9c) fechados; Chrome sem janela órfão pid 33885 (porta 9447, sessão abdcf5f9, 15:08) NÃO
  está na sala (CDAP: sem video/iframe/api/room) — mas sequestra o AppleScript "Google Chrome" (abas reais do Flávio invisíveis).
  Presença real da sala: consulta Daily /presence exige DAILY_API_KEY — classificador BARROU (não contornar).
  HIPÓTESE (não provada) — web/teste-aparelhos/index.html: 'left-meeting' E 'error' chamam onVideoDown → 2 startVideo agendados por queda;
  cada um destrói a chamada anterior e entra de novo → ciclo de reentradas pode deixar participantes-fantasma ocupando vagas.
  PRÓXIMO: provar a hipótese em DEV (página do notebook contra sala de ensaio com Daily falso/contador de joins), corrigir (1 religação por
  queda, guarda de reentrada), e levar ao Flávio a decisão de subir o limite de vagas (fam-racing = produção, só com a frase).
- PONTO DE PARADA 1027-2105: diagnóstico da sala cheia anotado acima; seguir do PRÓXIMO do passe 20261027-2105.

### RETOMADA 1027-2105 (27/10 ~21h1x, depois do /clear)
- 21:07 janela GPS (imac-9c): sala destravada por ordem do Flávio — Chrome sem janela 33885 encerrado + 4 abas de prova do Claude no Chrome dele
  fechadas (3 entravam como "Box"). Espectador 21:07 viu "Piloto" 960x540, 12,1 q/s, perda 0%. Causa principal = nossas abas do Mac.
- HIPÓTESE PROVADA E CONSERTADA (página do notebook, web/teste-aparelhos/index.html): daily-js 0.93.0 (baixada do unpkg, sha384 = integrity da
  página) faz destroy → leave → emite 'left-meeting' a quem ouve; a página tratava como queda nova → laço. 'error' + join rejeitado = 2 religações.
  Catraca tests/node-smoke-religacao-video-notebook.mjs (trecho real da página + Daily falsa + relógio simulado): antes = sala lotada 3x 558 entradas
  em 10 min, troca de sala 202; depois = 4 e 2. 8/8; CONTROLE na 1b9857db6 reprova (queda de rede simples não laçava: régua desse controle tirada).
  Conserto: videoGeracao + videoReligarT (uma religação por vez), abdicar() invalida a geração. Backup .claude-exec/index.html.bak-20261027-antes-religacao.
  npm run smoke + smoke:religacao-video-notebook; um a um 85/86 (só schema-parity, antiga); arquitetura 39/0. Commit c399a9fc3 + push.
- Entrega no notebook: gps.cmd (BR = esta branch) puxa no próximo clique — avisado à janela GPS (imac-9c). Vercel/produção NÃO tocadas; sem PACOTE
  (não passa pela Vercel). max_participants fica 4: com as abas fechadas e o laço consertado, TV + notebook = 2 vagas; sem decisão a pedir.
- 28/10 13h18: ponto de parada RETOMAR 1028-1318 — quadro de curvas provado no cérebro (d4efae0b2); tela escrita, conferência pendente (ver FICHA da obra-mapa-coluna-20261028).
- 28/10 14h31 ponto de parada RETOMAR 1028-1431: corrigir descarte de voltas no quadro (ver FICHA obra-mapa-coluna-20261028).
- 28/10 14:57: ponto de parada RETOMAR 1028-1457 (passe ~/.claude/retomadas/20261028-1457-p1fast.md): itens a528b1bc0 + 336c06de9 prontos; próximo = faixa de velocidade, depois ápice, depois itens 2 e 3.

- 28/10 15h20 (ponto de parada 1028-1520): faixa de velocidade PRONTA (bd6d4b241); ápice no cérebro escrito sem commit (bak-apice/); queixa nova dele: gráfico das voltas sobrepostas vazando — próximo passo 1. Migração SEGURADA.
- 28/10 16h03 (ponto de parada 1028-1603): ápice pronto e provado em DEV sem commit próprio; falta sincronizar cópia do app iPhone (pagina-volta) e commit. Queixa do vazamento = comparativo.html da janela «P1FAST - GPS TV modo RaceBox», recado enviado. Migração SEGURADA.
- 06/11 23h59: obra dos 6 itens da TV Box web → ver .claude-exec/obra-plano-tvbox-app-20261106/FICHA.md (ponto de parada RETOMAR 1106-2359).
- 07/11 00h0x: 6 itens da TV Box web — tela escrita no mockup (modo TV), falta refotografar + catracas + abrir a aba → FICHA da obra-plano-tvbox-app-20261106 (ponto de parada RETOMAR 1107-0008).

- 07/11 00h4x: PROPOSTA da TV Box reescrita (revisor 2 + decisões 23h55); faltam ANEXO, painel, REVISOR-3 e abrir — roteiro no fim de .claude-exec/obra-plano-tvbox-app-20261106/FICHA.md; passe 20261107-0030.
- 07/11 01h20: linha de posição refeita no CONCEITO dele (largura da pista do mapa): CÉREBRO pronto e provado (54/54); falta a TELA, app, medir ao vivo, textos e painel → FICHA da obra-plano-tvbox-app-20261106 (passe 20261107-0120)

- 07/11 01h31 — ponto de parada RETOMAR 1107-0131 (passe ~/.claude/retomadas/20261107-0131-p1fast.md): tela da linha de posição feita e provada em DEV; faltam medir fantasma/verde ao vivo, textos, REVISOR-4, painel. Nada no ar.

- 07/11 01h42 — ponto de parada RETOMAR 1107-0142 (passe ~/.claude/retomadas/20261107-0142-p1fast.md): linha de posição pela pista do mapa
  provada em DEV (prova 56/56, legenda do fantasma consertada); falta medição de 6 min, aplicar ANEXO 1b, REVISOR-4, abrir painel. Nada no ar.

- 07/11 01:58 PONTO DE PARADA RETOMAR 1107-0158 (passe ~/.claude/retomadas/20261107-0158-p1fast.md): linha de posição pronta em DEV e medida ao vivo; próximo = conserto «bolinha só depois da 1ª chegada» (FICHA da obra-plano-tvbox-app-20261106, último bloco) → REVISOR-4 → painel. Nada no ar.
- 07/11 02:14 PONTO DE PARADA RETOMAR 1107-0209 (passe ~/.claude/retomadas/20261107-0209-p1fast.md): bolinha antes da 1ª chegada CONSERTADA e provada em DEV (posição 72/72, contraprovas 63/72 e 61/72, app 40/40); falta medir ao vivo (servidor :5199 agora sem cache), aplicar REVISOR-4 (REVISOR-4-proposta.md), REVISOR-5, painel e abrir — FICHA da obra-plano-tvbox-app-20261106. Nada no ar.

## 07/11 02h47 — ponto de parada 1107-0247 (obra das VISÕES da TV)
Itens 1 e 2 da FICHA obra-plano-tvbox-app-20261106 (bloco «07/11 02h40–02h47») prontos e provados; ERRO 1 era do emissor de teste, consertado
com prova. Próximo: reiniciar emissor, prova tests/node-smoke-tv-visoes.mjs, mockup, app da Apple TV, painel. Passe 20261107-0247. Só DEV.

- 07/11 02h56 — ponto de parada RETOMAR 1107-0256 (passe ~/.claude/retomadas/20261107-0256-tvbox.md): prova das visões 57/57 pronta; próximo = item 3 (coluna de botões no mockup), desenho decidido no fim da FICHA obra-plano-tvbox-app-20261106.
- 07/11 03h06 (obra visões, FICHA .claude-exec/obra-plano-tvbox-app-20261106/FICHA.md): botões de visões escritos no mockup e provados em parte; ponto de parada RETOMAR 1107-0306. Nada publicado.
