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

## Estado 30/10 17h46 (fim da vez — janela passou de 200 mil)
FEITO E PROVADO NESTA VEZ:
- Mockup ligado: `window.__modoReplayTv` (topo), ramo `?replay-tv=` na camada TV-GPS (antes de `replay-gps`; cérebro = o do replay,
  relogio = replay.tCerebro, quadro() na hora quando pausado/pulo > 1 s, carro do mapa por `__cbPos.pushGps` no quadro), selo de sinal
  NÃO liga a ponte ao vivo no replay, vídeo ao vivo NÃO liga no replay. replay-tv.js: aoPasso(e, replay). Backup: mockup.bak-antes-replay-tv-20261030.
- Motor: ir para FORA do trecho em loop (linha do tempo, próxima/anterior volta) desliga o loop (`irParaPedido`); +5 s além do fim do
  loop vai direto ao começo do trecho. Backup cerebro-replay.js.bak-antes-loop-fora-20261030. Prova tv-replay **59 ok / 0 fail**;
  controle (motor antes) REPROVA 4.
- package.json `smoke:tv-replay` (+ dentro de `smoke`), CONTRATO_DADOS.md (linha da casa cerebro-replay.js), trava de arquitetura
  com a casa nova (40/0). Provas: pagina-volta 46/0, gps-tv 106/0, tv-apice 16/0, tv-faixa-volta 37/0, trechos-volta 24/0,
  tv-blocos-gps 26/0, tv-quadro-curvas 35/0, montar-p1box-tv 17/0.
- tv-video 47/0: 2 réguas corrigidas (VERSAO 3→4 já falhava antes de mim — servidor foi a 4 em 47558b64a de 28/10; e a linha do vídeo
  ao vivo com a trava do replay) + teste novo "replay não liga vídeo nem posição ao vivo"; controle com arquivos antigos reprova as 3.
- Prova de tela `provar-replay.mjs` rodada 1 (prova-tela-rodada1.log): 25 ok / 3 falha — as 3 eram RÉGUA (−5/+5 s deixou o carro em
  655,8 s, antes da volta 1 em 659,0 s; "próxima volta" foi certo para a volta 1 e o resto seguiu dali). webm do gravador SEM índice
  PULA para o meio do arquivo (43,41 s, readyState 4, duração Infinity). Quadros lidos à mão: pausado vídeo 10:55.9/17 km/h
  (tWall 655,850 s) × TV 655,8 s/17,2 km/h; depois da troca de arquivo 11:17.9/23 km/h (677,908 s) × TV 677,8 s/23,3 km/h.
  ATENÇÃO: a "sincronia tocando 0 ms" da rodada 1 é TAUTOLÓGICA (o relógio segue o próprio vídeo) — não vale como prova.
FALTA (próximo passo):
1. provar-replay.mjs: antes de "próxima volta" pôr o carro DENTRO da volta 1 (irPara(V1.a+10000)); capturar quadro + t EXATO (ms) na
   MESMA chamada (atômico) em 3 pausas e 2 instantes tocando; trocar o teste tautológico pelo quadro lido; rodar de novo.
2. Ler os quadros (tWall desenhado − t do replay; meta ≤ 1 quadro = 42 ms a 24 q/s) e o controle --controle-sem-video.
3. Abrir para ele (abridor) + painel `perguntar`: onde o vídeo mora para a TV de verdade (nuvem × notebook na rede do box).

## RETOMADA 1030-1746 (30/10 17h48)
Passe × conferido agora: servidor 5207 responde 200; reserva p1fast-replay-tv viva em /dev/ttys003 (esta janela); git mostra os
arquivos da obra modificados (mockup, replay-tv.js, cerebro-replay.js, provas, package.json, CONTRATO_DADOS.md) — confere com o passe.
O quadro de teste desenha "tWall <ms>" em cada quadro (gerar-video-teste.html l.33) → dá para ler o erro em ms no PNG.
Sigo do item 1 da última seção (prova de tela: carro dentro da volta 1, quadro + t atômico, sincronia pelo quadro lido).

## Estado 30/10 17h57 — prova de tela FECHADA com sincronia medida no quadro
- provar-replay.mjs agora lê o "tWall <ms>" desenhado em cada quadro (recorte sips + tesseract) no MESMO instante do dado
  (pausado: na hora; tocando: requestVideoFrameCallback + rAF do mesmo passo de tela). Carro posto DENTRO da volta 1 antes
  de "próxima volta". Backup da prova: provar-replay.mjs.bak-rodada1-20261030.
- Rodada 2 (prova-tela-rodada2.log) 31/4 — triagem: 2 RÉGUA minha (controle comparado ao quadro anterior em vez de 500;
  tocando lia o dado do passo de tela anterior) + 2 SISTEMA: vídeo parado depois de tocar 76 e 44 ms à frente do dado
  (replay-tv.js aceitava 60 ms de folga parado). Abertura em 0 ms exato = coincidência (instante vem do começo do movimento).
- CONSERTO replay-tv.js: parado = busca exata (tol 0.001; tocando 0.35; reconstruindo 0.06). Backup replay-tv.js.bak-antes-pausa-exata-20261030.
- Rodada 3 (prova-tela-rodada3.log) **35 ok / 0 falha**. Quadro − dado: pausado 0 / −20 / +17 / −20 / +6 ms (meta 42 = 1 quadro);
  tocando 2× 47 e 52 ms (meta 75 = 1 quadro do vídeo + 1 da tela a 2×); CONTROLE ajuste +500 → 499,7 ms (régua enxerga).
- Controle tela antiga (prova-tela-controle-tela-antiga.log): 33/2 — reprova só os 2 pausados depois de tocar (69 e 119 ms).
- Sem vídeo (prova-tela-sem-video-rodada3.log) 21/0. tv-replay 59/0, tv-video 49/0 (catraca nova: busca exata parado +
  controle sem a folga de 60 ms; tela antiga = 47/2), arquitetura 40/0.
- Teste "TV lê o vídeo do notebook" (scratchpad teste-misto2.mjs, Chromium 149): página HTTPS (app na nuvem) → vídeo HTTP do
  notebook = BLOQUEADO (o navegador força https → ERR_SSL_PROTOCOL_ERROR; pelo IP da rede, ainda "Permission was denied" de rede
  local). CONTROLE: página aberta pelo próprio notebook (HTTP) → mesmo vídeo toca (readyState 4). Fire TV (Silk) NÃO testado.
FALTA: abrir a TV do replay para ele + painel "onde o vídeo mora" (nuvem × notebook × os dois).
PRÓXIMO (painel ainda NÃO montado nem aberto): skill perguntar, slug `p1fast-replay-video-onde-HHMM`, 3 opções (A nuvem depois do
stint · B TV abre o replay pelo endereço do NOTEBOOK — único jeito que tocou no teste · C os dois: notebook no box + nuvem em 2º plano).
Antes de escrever consequência: conferir em windows/cockpit/servidor-video-local.ps1 se o servidor escuta só no localhost ou na rede
(o grep com \| falhou no ugrep — usar grep -E) e se serve a página da TV; taxa = TAXA_BPS em web/teste-aparelhos/gravador-video.js:105
(ler o valor). Histórico em ~/.claude-decisoes/perguntar-historico.jsonl: 05/07 "o NOTEBOOK continua o cérebro"; 09/07 pediu "tela de
Aprendizagem no Command Box (vídeo + mapa + acompanhamento)". Revisor independente antes de abrir; abrir a TV do replay pelo abridor:
http://127.0.0.1:5207/_design-reference/mockup-command-box-vista-piloto.html?tv=1&replay-tv=21-06&video=local (servidor 5207 em 2º plano).

## RETOMADA 1030-1758 (30/10 17h59)
Passe × conferido agora: servidor 5207 responde 200 (replay-tv.js); reserva p1fast-replay-tv viva em /dev/ttys003 (esta janela);
git: arquivos da obra modificados (sobre o auto-save b0c3f1d2a 17:38) — confere com o passe. Sigo do item 2 do passe:
conferir servidor-video-local.ps1 e TAXA_BPS, abrir a TV do replay, painel "onde o vídeo mora".

## Estado 30/10 18h03 — fonte conferida, TV aberta, painel montado
- servidor-video-local.ps1 (notebook): escuta SÓ `http://localhost:8765/` (l.10, Prefixes l.36) → a TV não alcança pela rede;
  GET em /api/gravar/<arquivo> cai no ramo da LISTA (l.122-124) → o notebook NÃO entrega o .webm para tocar; arquivos estáticos
  saem de $root = raiz do repositório (l.9, l.166), não da pasta de vídeo (l.21). A bancada servidor-replay.mjs TEM o GET com
  Range que o notebook real NÃO tem ("imita" na seção Bancada estava errado) — a prova de tela vale para a tela, não para o notebook.
- TAXA_BPS = 2.500.000 (gravador-video.js:16) → até ~1,1 GB/h (estimativa pela taxa; o vídeo sintético deu 35,1 MB em 8 min).
- ARQUITETURA_DEFINITIVA.md: notebook fica NO CARRO e "NÃO processa pro Command Box"; Command Box = tela do app na nuvem →
  opção "TV lê do notebook" CONTRARIA a arquitetura (dito no painel).
- TV do replay aberta para ele pelo abridor (foco devolvido em 225 ms): http://127.0.0.1:5207/_design-reference/mockup-command-box-vista-piloto.html?tv=1&replay-tv=21-06&video=local
- Painel .claude-perguntas/pendentes/p1fast-replay-video-onde-1802.html (A nuvem — recomendada · B notebook · C os dois);
  renderizado sem janela: 1 pergunta, 3 alternativas, 0 erro. Revisor independente lançado; abre depois do laudo.
- 30/10 18h10 revisor independente: "corrigir antes de abrir" (7 pontos — teste era imitação no iMac, "internet do box" sem fonte: quem
  envia é a internet móvel do carro, "já serve"/"único" fortes demais, frase de 05/07 era sobre a central Android, faltava a opção
  de gravar a transmissão ao vivo na nuvem). Tudo corrigido; versão 1 guardada no scratchpad. Painel final: A nuvem em pedaços de
  10 min durante o stint (recomendada) · B gravar a transmissão ao vivo na nuvem · C notebook no box. Aberto 18:10:17 (abridor.log),
  escuta ligada.

## DECISÃO DELE 30/10 21h59 — painel p1fast-replay-video-onde-1802 = B (trocou a recomendação A)
"Gravar na nuvem a própria transmissão ao vivo (o vídeo que já vai para a nuvem durante o stint)." Sem orientação escrita.
Território: só esta janela recebeu a resposta; a janela p1fast-gps (ttys001) é dona do gravador do notebook
(gravador-video.js, servidor-video-local.ps1, teste-aparelhos/index.html) — a B NÃO precisa tocar nesses arquivos.
Próximo: conferir na documentação do Daily (gravação na nuvem: plano, preço, como baixar, carimbo de hora) e em api/video/room.js.
