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

## Estado 30/10 22h03 — opção B ESCRITA (sintaxe ok), AINDA NÃO PROVADA
Pesquisa Daily (docs oficiais): gravação na nuvem = MP4 (padrão 1080p 30 q/s 5 Mbps, composição da sala); token `start_cloud_recording`
(plano pago, x-paidPlan) exige `enable_recording: 'cloud'`; REST: GET /recordings?room_name= (status in-progress/finished, start_ts
epoch s, duration), GET /recordings/{id}/access-link?valid_for_secs=900..43200 → download_link/expires; POST /rooms/{r}/recordings/start
e /stop → {status:'sent'}. Preço oficial (daily.co/pricing/video-sdk): US$ 0,01349 por minuto gravado + armazenamento US$ 0,003/min.
ACHADO: o arquivo só existe DEPOIS que a gravação para → o painel dizia "replay quase na hora"; real = minutos depois de FECHAR a gravação
(por isso o POST fechar = stop + start). Dizer a ele. Sincronia: start_ts tem resolução de 1 s e é relógio da Daily (GPS = relógio do
notebook) → acerto fino pelo &ajuste=ms; precisão real só num teste com a Daily de verdade (custo + conta real = pedir a ele).
Arquivos (backups *.bak-antes-gravar-nuvem-20261030 nesta pasta):
- api/video/room.js: exporta safeId/deterministicRoomName/dailyFetch; sala com enable_recording 'cloud' (criação e renovação); tokenPiloto start_cloud_recording.
- NOVO api/video/gravacoes.js: GET lista prontas + link; POST {acao:'fechar'}; gravacoesProntas() exportada.
- cerebro-replay.js: listaDeGravacoesNuvem(); duracaoS pré-carrega duracaoVideo; videoEm devolve url. (sem cópia iOS — só cerebro-gps-tv.js tem)
- replay-tv.js: carregarGravacoesNuvem(); &video=nuvem&evento=&dia=; src = url da nuvem; faixa pela duração.
PRÓXIMO: (1) node-smoke-tv-video seção 5: sala com enable_recording + Piloto com start_cloud_recording + Box SEM; gravacoes.js com Daily
falsa (GET só finished em ordem + link; POST fechar = stop+start; 400 sem evento; controle: in-progress fica fora) — controle com
room.js.bak tem de REPROVAR. (2) node-smoke-tv-replay: listaDeGravacoesNuvem + buraco pela duracaoS + url no videoEm. (3) smoke:arquitetura
(casa nova api/video/gravacoes.js no CONTRATO_DADOS?), tv-replay, tv-video, montar-p1box-tv. (4) Prova de tela: converter video-teste/*.webm
em .mp4 (ffmpeg?) e a bancada servir GET /api/video/gravacoes com inicioMs = -t<ms>; rodar provar-replay.mjs com &video=nuvem.
(5) Dizer a ele: replay = minutos depois de fechar (não "quase na hora"); teste real na Daily precisa da autorização dele (custo/conta real);
TV continua SEGURADA (28/10) → nada a migrar.

## Ponto de parada 30/10 22h04 (passe ~/.claude/retomadas/20261030-2203-p1fast.md) — seguir do PRÓXIMO da seção acima.

## Estado 31/10 08h15 — opção B PROVADA na bancada (lado da tela e da nuvem com Daily falsa)
- api/video/gravacoes.js virou SÓ POST (acao 'listar'|'fechar'): guardRequest de api/_lib/security.js aceita só POST (1º FAIL = sistema, triado).
- tests/node-smoke-tv-video.mjs **60 ok / 0** (eram 49; +sala grava, Piloto liga, Box não; 5b gravacoes.js com Daily falsa). CONTROLE com
  room.js.bak-antes-gravar-nuvem: 50/3 (reprova as 2 da sala + seção 5b). Log: scratchpad tv-video.log / tv-video-controle.log.
- tests/node-smoke-tv-replay.mjs **65 ok / 0** (eram 59; +6 nuvem). CONTROLE motor antigo: não carrega (sem listaDeGravacoesNuvem).
- smoke:arquitetura 40/0 (antes e depois da linha nova no CONTRATO_DADOS.md: casa do vídeo do replay = api/video/gravacoes.js); montar-p1box-tv 17/0.
- Bancada: video-nuvem/*.mp4 (ffmpeg, 24 q/s, faststart; gravacoes.json com inicioMs = -t<ms>, duração ffprobe); servidor-replay.mjs imita
  POST /api/video/gravacoes (+ NUVEM_SEGUNDOS=1 corta em segundos como o start_ts) e serve /video-nuvem/ com Range. Diferença p/ o real: na
  Daily o MP4 vem de outro endereço (S3) — a tela só toca, não lê pixels, então não depende de CORS (a conferir no teste real).
- prova-tela-nuvem-rodada1.log **35 ok / 0**: quadro − dado pausado −41/−13/−13/−12/−14 ms, tocando 2× −23/−12 ms; controle +500 → 520 ms.
- prova-tela-nuvem-segundos.log (início em SEGUNDOS, como a Daily): **27 ok / 8 falha** — vídeo 899–923 ms à frente no 1º arquivo, 505 ms
  no 2º (= fração cortada: 903 e 505 ms). ACHADO: a Daily sozinha NÃO sincroniza; falta acerto fino automático por gravação.
PRÓXIMO: escolher (decisão técnica minha) o acerto fino: ideia 1 = o notebook anota o seu relógio no evento recording-started da Daily e
manda junto da sessão (toca teste-aparelhos/index.html = território da janela p1fast-gps → falar com ela por SendMessage); ideia 2 = ajuste
por gravação salvo pelo engenheiro na TV. Medir no teste real com a Daily (precisa da autorização dele: conta real + custo ~US$ 0,81/h estimativa).

## Recado de outra janela (31/10 19h24) — FORA do replay, item próprio depois dele (território desta janela: cerebro-gps-tv.js)
A janela da worktree p1fast-worktrees/volta-sozinha (branch claude/volta-sozinha-20261031) achou: na TV, a "ideal válidas" sai baixa
quando a última volta termina no box (gravação real 31/10 sessao-2026-10-31T14-19-34-408: volta 4 entrou no box, carro parou ~7 s depois
da linha e a gravação acabou ~10 s depois → nunca chega a PARADA_S=20 → 'resfriamento' não marca; "CURVA S" 8,40 s × 9,2–9,4; ideal
154,124 × 154,942 da análise numeros.json). Conserto DELA em web/command-box/cerebro/volta-sozinha.js (volta que para antes de andar
RESFRIA_FRAC = "entrou no box": fora da melhor; na ideal saem só os trechos do fim > 8% fora da mediana), prova
tests/node-smoke-volta-sozinha.mjs 63/63, ideal 154,942. Ela também somou inicioT/fimT/descarte no montarPaginaVolta (cerebro-pagina-volta.js
+ cópia iOS) — merge simples com esta worktree. NÃO verificado por mim ainda. Próximo (depois do acerto de sincronia do replay):
conferir o mesmo caso no cerebro-gps-tv.js com a gravação de 31/10 e decidir se adoto a regra dela.

## Plano da medição real (31/10 23h19) — ESPERA a autorização dele (conta real da Daily + custo)
Decisão minha: antes de escolher o acerto fino, MEDIR na Daily de verdade (a bancada só reproduz o corte em segundos que eu mesmo fiz).
Como: sala SEPARADA (evento-dev-gravacao-<dia>, nunca a sala do evento — robô ocupa vaga), robô no Chrome sem janela entra com acesso de
Piloto transmitindo o vídeo de teste que DESENHA o tWall em cada quadro (gerar-video-teste.html), ~5 min; a gravação liga sozinha
(start_cloud_recording); fecha (stop), baixa o MP4 pelo access-link, lê o tWall desenhado no 1º quadro × start_ts × hora do evento
recording-started no robô. Resultado escolhe: (1) start_ts basta (erro ≤ 1 quadro) · (2) relógio do notebook no recording-started
(mexe em teste-aparelhos/index.html = janela p1fast-gps, falar por SendMessage) · (3) acerto por gravação na TV.
Precisa: chave DAILY_API_KEY (está no Vercel, produção — não puxo sem ele) e custo ~5 min × US$ 0,01349 = ~US$ 0,07 (estimativa pela página de preço).
- 01/11 13h33 bancada 5207 PARADA pelo Claude Code por falta de memória no Mac (não é defeito dela). Não religada por ordem do sistema; religar: `node servidor-replay.mjs 5207 &` nesta pasta, quando ele pedir ou na próxima prova.

## 01/11 18h29 — autorização dele ("siga em frente" à pergunta sim/não do teste de 5 min na sala separada, ~US$ 0,07)
- A busca da chave nos arquivos do Mac foi NEGADA pelo classificador do Claude Code ("Credential Exploration") — não contornei.
- Robô pronto: medir-gravacao-daily.mjs (sala evento-dev-gravacao-<dia>, Piloto-teste com start_cloud_recording, canvas com Date.now,
  stop, espera o arquivo, baixa, lê o relógio em 3 instantes, apaga a sala; saída medicao-daily/resultado.json). Sintaxe ok; sem chave sai 2.
- Leitura do relógio testada SEM custo: quadro igual ampliado a 1920×1080 → tesseract leu os 13 dígitos iguais ao desenhado.
- Espera: ele pôr a chave em ~/.p1fast-daily-teste.key (Terminal comum) e rodar o robô (ou dizer "pronto").

## Ponto de parada 02/11 11h06 (passe ~/.claude/retomadas/20261102-1105b-p1fast.md) — chave da Daily ainda não salva; bancada 5207 parada.

## RETOMADA 1102-1105b (02/11 11h08) — passe × conferido agora
- Passe: chave da Daily não salva → conferido: ~/.p1fast-daily-teste.key NÃO EXISTE (test -f). Não procurei a chave em lugar nenhum.
- Passe: prova em segundos 27/8, até 0,9 s → conferido: prova-tela-nuvem-segundos.log "27 ok, 8 falha", 899–923 ms (1º arquivo), 505 ms (2º).
- medicao-daily/ vazia (nenhuma medição real feita). Bancada 5207 continua parada.
- Plano: vigia em 2º plano espera o arquivo da chave e roda o robô sozinho (ele não precisa escrever "pronto").

## 02/11 11h11 — robô consertado + vigia ligada
- Teste SEM custo achou defeito: página do robô em about:blank não é contexto seguro → Daily "WebRTC not supported or suppressed".
  Conserto em medir-gravacao-daily.mjs (backup .bak-antes-https-20261102): página por https (rota falsa robo-medicao.test), navegador
  conferido ANTES de criar a sala (saída 3 = nada criado), modo --sem-custo. Prova: --sem-custo APROVA; controle about:blank REPROVA (saída 3).
- Vigia em 2º plano (tarefa b2i1rex2q, até 10 h): quando ~/.p1fast-daily-teste.key aparecer, roda o robô 180 s → medicao-daily.log +
  medicao-daily/resultado.json. Chave da conta Daily fam-racing.daily.co (room.js linhas 6–7).
- Registro de correções: entrada CONDUTA 02/11 (robô dado como pronto sem testar o navegador).

## 02/11 11h47 — ISOLAMENTO: login pelo Google caiu na Daily da CLÍNICA (cdai.daily.co) — barrado
- Chrome só do P1 Fast (perfil ~/.claude/chrome-p1fast/perfil, porta 9341; o 9340 é do CDAI DEV — não usado). Ele entrou pelo Google →
  painel mostrou cdai.daily.co; o seletor de conta só tinha cdai.daily.co. NÃO abri Developers nem nada da conta; saí (Sign out) → /login.
- Trava nova no robô (backup .bak-antes-trava-conta-20261102): GET / da Daily → domain_name tem de ser "fam-racing", senão saída 4 sem
  criar nada. Prova com Daily falsa (127.0.0.1:5299): cdai → saída 4, só "GET /"; controle fam-racing → segue até "POST /rooms".
- Docs do P1 Fast não dizem qual login abre a fam-racing (grep com controle room.js). Vigia do login religada; vigia da chave segue.
- 02/11 14h46: 1ª tentativa da chave = 401 (arquivo tinha o próprio comando pbpaste: ele copiou o comando depois da chave). Chrome
  9341 sumiu (fechado); regra nova de 02/11 no CLAUDE.md: nada de Chrome com janela — página aberta como ABA no Chrome dele (abridor).
  Vigia nova ba54me5zp: área de transferência (só formato hex, nada exibido) → grava a chave → robô 180 s.
- 02/11 15h01: vigia ba54me5zp esgotou 15 min sem chave (área de transferência tinha frase de 79 caracteres, não chave); nada criado na Daily.
  Vigia aceita minutos no argumento. PRÓXIMO: religar em 2º plano:
  ESPERA_DELE=copiar-chave-da-daily; cd <esta pasta> && python3 <scratchpad>/vigia-area-de-transferencia.py 120 || exit 0; DAILY_API_KEY="$(tr -d '[:space:]' < ~/.p1fast-daily-teste.key)" node medir-gravacao-daily.mjs 180 > medicao-daily.log 2>&1
  (scratchpad = /private/tmp/claude-501/-Users-imac/803202ec-3741-4746-a28b-bd144610750b/scratchpad). Aba da Daily já aberta no Chrome dele.

## Ponto de parada 02/11 15h0x (passe ~/.claude/retomadas/20261102-1501-p1fast.md) — chave ainda não chegou; seguir do item 1 do passe.

## RETOMADA 1102-1501 (02/11 15h03) — passe × conferido agora
- Passe: chave não chegou → conferido: ~/.p1fast-daily-teste.key é o arquivo ruim de 14h43 (76 bytes; medicao-daily.log = 401, nada criado); medicao-daily/ vazia.
- Passe: vigia esgotou 15h01 → conferido: script da vigia existe no scratchpad antigo; religada agora em 2º plano (120 min).
- Memória: linha "02/11 15h · DAILY" estava duplicada na ficha reference_p1fast_tv_box_onde_mexer.md → cópia tirada (backup .bak-antes-dedup-20261102).
- 02/11 17h05: vigia de 2 h (15h04–17h04) esgotou sem chave; nada criado na Daily. Religada por 10 h (ESPERA_DELE); aba da Daily reaberta pelo abridor.
- 02/11 18h22: pedido da janela «P1FAST - TV box na Apple TV Cinema 4» (Flávio, reprise 31/10 no iPhone→Apple TV): selo do replay curto "REPLAY 31/10 · 11h19" (rotuloCurtoDoReplay, UTC→Brasília) e pequeno preso no quadro (cb-replay). tv-honesta 47/0 (parte 9; controle tela antiga 4 falhas), tv-replay 65/0, tv-video 60/0; foto 3 telas cobre 0. provar-replay.mjs: texto esperado → 'REPLAY 21/06' (não rodada). Backups *.bak-antes-selo-curto-20261102.
