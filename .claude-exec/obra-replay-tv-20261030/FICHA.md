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

## Ponto de parada 30/10 17h20 (passe ~/.claude/retomadas/20261030-1720-p1fast.md)
Feito: levantamento + desenho + bancada (servidor 5207 rodando). Próximo: gerar vídeo de teste (2º plano) e começar pelo item 1 do desenho.

## RETOMADA 1030-1720 (30/10 17:22)
Passe × conferido agora: servidor 5207 responde 200 (curl em video-tv.js); reserva `p1fast-replay-tv` viva em /dev/ttys003
(esta janela); video-teste/ vazio (vídeo ainda não gerado — confere com o passe); só a FICHA.md modificada no git
(nenhum arquivo da TV/cérebro tocado — confere). Sigo do item 2 do passe: gerar vídeo de teste em 2º plano.

## Estado 30/10 17h33 (fim da vez — janela passou de 200 mil)
FEITO E PROVADO:
- Item 1: `cerebro-gps-tv.js` ganhou `inicioT`/`fimT` na volta e em cada trecho (só soma campo); cópia iOS idêntica.
  8 provas do cérebro verdes depois da mudança: pagina-volta 46/0, gps-tv 106/0, tv-apice 16/0, tv-faixa-volta 37/0,
  trechos-volta 24/0, tv-blocos-gps 26/0, tv-quadro-curvas 35/0, arquitetura-dado 39/0.
- Item 2: `web/command-box/cerebro/cerebro-replay.js` (puro) + `tests/node-smoke-tv-replay.mjs` = **53 ok / 0 fail**.
  Triagem dos 2 reprovados da 1ª rodada: os 2 eram RÉGUA (decorrido mede até o último ponto; velocidade era 1×), corrigidos.
- Vídeo de teste GERADO: 3 arquivos em video-teste/ (14,1 + 15,2 + 5,8 MB; -t1782053443903 / -t1782053644505 / -t1782053844909;
  log em gerar-video.log, erro null, pendentes 0).
ESCRITO, AINDA NÃO RODADO NO NAVEGADOR:
- Item 3: `web/command-box/replay-tv.js` (barra, vídeo no bloco .tvv, controle remoto, `iniciarReplayTvDaUrl`). `node --check` ok.
ACHADO: `?replay=` JÁ EXISTE no mockup (camada da bolinha, demo 23/05, fixture volta-real-gps-<x>.json) → o parâmetro novo é
`?replay-tv=<sessão>&video=local&volta=N&ajuste=ms&speed=N` (não casa com `replay=` nem `replay-gps=`).
FALTA (próximo passo):
4. Mockup (`_design-reference/mockup-command-box-vista-piloto.html`, camada TV-GPS ~l.8990): ramo `else if (?replay-tv=)` antes do
   AO VIVO — `iniciarReplayTvDaUrl({ busca: location.search, criarCerebro: () => criarCerebroGpsTv({ guardarVoltas: true }),
   bloco: document.querySelector('[data-block-id="video"]'), aoPasso: e => { cerebro = replay.cerebro(); } })`, `relogio = () => replay.tCerebro()`,
   `rotuloDev = 'REPLAY · GRAVAÇÃO <dd/mm> (não é ao vivo)'` + `window.__tvGps.rotuloDev`; NÃO resetar `blocos` (cache por nº da volta vale);
   chamar `quadro()` na hora quando pausado e o t mudou. E no fim do arquivo: `if (window.__modoTv && !/[?&]replay-tv=/.test(location.search))`
   para o vídeo ao vivo não ligar no replay.
5. package.json `smoke:tv-replay` + docs/CONTRATO_DADOS.md (casa do replay) + rodar as 8 provas de novo + tv-video + montar-p1box-tv.
6. Prova de tela Playwright em http://127.0.0.1:5207/_design-reference/mockup-command-box-vista-piloto.html?tv=1&replay-tv=21-06&video=local
   (o servidor 5207 já devolve 404 em /api/room; bloquear **/api/room no Playwright também): pausa, ±5 s, loop (volta ao A),
   troca de arquivo, erro de sincronia (window.__tvReplay.medir().erroMs + o número desenhado no vídeo × km/h da TV) + foto;
   conferir se o webm do MediaRecorder (sem Cues) aceita pular dentro do arquivo — se não aceitar, é o achado principal.
   Depois: abrir para ele e painel `perguntar` (onde o vídeo mora: nuvem × notebook).

## RETOMADA 1030-1734 (30/10 17:35)
Passe × conferido agora: servidor 5207 responde 200 (replay-tv.js); reserva p1fast-replay-tv viva em /dev/ttys003 (esta janela),
ampliada para mockup, replay-tv.js, package.json, CONTRATO_DADOS.md e a prova; git: cerebro-gps-tv.js (web+iOS) modificados,
cerebro-replay.js / replay-tv.js / node-smoke-tv-replay.mjs novos, video-teste/ presente — confere com o passe. Mockup intocado.
Sigo do item 4 (ramo ?replay-tv= no mockup).
