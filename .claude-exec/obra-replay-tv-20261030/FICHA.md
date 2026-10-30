# Obra: replay do stint/volta na TV do box (30/10/2026)

Pedido do Flávio (literal): "criar função de fazermos replay completo de um stint ou de uma volta com o vídeo, pista e
dados da volta na tv box todos sincronizados com pausa, retorno e avanço ou criação de loop em um trecho."

Território: sessão `p1fast-replay-tv` (reservada 30/10). Worktree `/Users/imac/Projetos/p1fast-worktrees/tv-box-aovivo`,
branch `claude/tv-box-aovivo-e2-20261027` (a cópia que vai para a TV). Migração da TV está SEGURADA por ordem dele (28/10).

## O que já existe (levantado)
- TV = `_design-reference/mockup-command-box-vista-piloto.html` (camada TV-GPS ~l.8762: `novoCerebro()`, `cerebro`,
  `blocos`, `relogio`, `rotuloDev`, `quadro()` a cada 250 ms; `?replay-gps=21-06` toca a gravação só para frente, em loop).
- Cérebro: `web/command-box/cerebro/cerebro-gps-tv.js` (feedGps/snapshot; voltas fechadas SEM carimbo absoluto de início/fim)
  + `cerebro-tv-blocos-gps.js` (`criarCerebroTvBlocosGps().pacote(s)` → faixa da volta inteira com cursor, quadro de curvas).
- Gravação de GPS: fixture `web/command-box/fixtures/replay-hoje-2026-06-21.json` (26.815 pontos, 1.073 s, km/h ÷3,6);
  sessões reais na nuvem: `web/cockpit/arquivo-sessoes.js` (`listarSessoes`, `baixarSessao`) + `pontosDaGravacao`/`conferirKmh`
  em `cerebro-pagina-volta.js`.
- Vídeo: notebook grava `.webm` (MediaRecorder, pedaço 4 s, arquivo novo a cada 10 min) com nome `video-AAAA-MM-DD_HH-MM-SS-t<ms>.webm`
  — `<ms>` = mesmo relógio do tWall do GPS (`web/teste-aparelhos/gravador-video.js`); fica SÓ no disco do notebook
  (`windows/cockpit/servidor-video-local.ps1`, `%USERPROFILE%\p1fast-sessoes\video`). Vídeo ao vivo da TV: `web/command-box/video-tv.js` (.tvv).
- Medido: reprocessar o stint inteiro no cérebro = ~300 ms no Mac (node, 3 rodadas: 279/396/299 ms) → voltar no tempo e loop
  reconstroem EM PEDAÇOS (vários quadros) e o loop usa um cérebro "reserva" já pronto no ponto A.

## Desenho decidido (DEV, decisão minha)
1. `cerebro-gps-tv.js`: acrescentar `inicioT`/`fimT` na volta fechada e em cada `trechos[i]` (só soma campo) + copiar para
   `ios/p1fast-ios/Resources/Cockpit/web/command-box/cerebro/cerebro-gps-tv.js` e rodar `node-smoke-pagina-volta`.
2. NOVO `web/command-box/cerebro/cerebro-replay.js` (puro): índice da sessão (voltas e curvas com tempo absoluto), relógio
   (tocar/pausar/pular/velocidade 0,25–8×/loop A-B, loop da curva, loop da volta; segura enquanto o vídeo carrega ou o cérebro
   reconstrói), alimentador em pedaços com reserva, vídeo no tempo (arquivo + segundos pelo `-t<ms>`, ajuste de sincronia em ms).
3. NOVO `web/command-box/replay-tv.js` (tela): barra no pé com linha do tempo (marcas de volta, região do loop, cursor) +
   botões [volta anterior][−5 s][tocar/pausar][+5 s][próxima volta][velocidade][loop curva][loop volta][A–B];
   controle remoto do Fire TV: Play/Pause, Rewind/FF = ±10 s, ←/→ move o foco, OK aciona, ↑/↓ velocidade; vídeo gravado no
   bloco `[data-block-id="video"]` (classe .tvv, sem entrar na sala de vídeo).
4. Mockup: `?replay=<sessão>` (DEV `21-06` = fixture; outro id = `baixarSessao`) + `&video=<lista>` (formato do GET /api/gravar)
   + `&volta=N` (abre na volta N com loop da volta). No modo replay NÃO liga o vídeo ao vivo. `?replay-gps=` antigo fica intacto.
5. `docs/CONTRATO_DADOS.md` registra a casa nova; `tests/node-smoke-tv-replay.mjs` + entrada no package.json; rodar
   smoke:arquitetura, smoke:montar-p1box-tv, tv-quadro-curvas, tv-faixa-volta, gps-tv, pagina-volta.
6. Prova de tela (Playwright de `/Users/imac/Documents/Sistemas/cdai/frontend`, bloquear `**/api/room`): pausa, −/+, loop
   (volta ao A), troca de arquivo de vídeo, erro de sincronia medido (video.currentTime × esperado) + foto.
7. Decisão do Flávio (painel `perguntar`, no fim): onde o vídeo mora para a TV de verdade — subir para a nuvem depois do
   stint (Supabase Storage, ~1,1 GB/h estimativa pela taxa 2,5 Mbps) × TV ler do notebook na rede do box.

## Bancada já montada
- `servidor-replay.mjs` (porta 5207, Range, imita POST/GET /api/gravar do notebook, /api/room = 404). Rodando em 2º plano desde 30/10.
- `gerar-video-teste.html` + `.mjs`: vídeo sintético pelo MESMO gravador do notebook, desenhando relógio da gravação e km/h
  do GPS em cada quadro (tempo real: `node gerar-video-teste.mjs 5207 600 480 200` = 8 min, 3 arquivos). AINDA NÃO RODADO.
