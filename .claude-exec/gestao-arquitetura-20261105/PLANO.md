# P1 Fast — gestão das pendências da arquitetura (um item por vez, auditado a cada fase)

Pedido literal (04/11/2026, janela «P1FAST - conferir correções arquitetura»): "amanhã às 15:30 vc monta um processo de
gestão para fazer cada um deles em linha, um por vez, auditando a cada fase. então faça faseado e gerencie. na conta da
claude no Pessoal. não na da cdai."
Origem dos itens: resumo de 31/10 (.claude-exec/arquitetura-dado-20261031/resumo-simples-20261031.html) × conferência de
04/11 (git log --all desde 31/10, PACOTE-*.md, fichas das obras). Rascunho escrito em 04/11; a janela de 05/11 15h30
RECONFERE cada estado na fonte antes de usar (pode ter mudado à noite).

## Estado em 04/11 (conferido na fonte nesta data)
- FEITO: nuvem calcula as voltas sozinha (PACOTE-volta-sozinha.md, MIGRADO 31/10 23:07) + onde perdeu/volta ideal
  (PACOTE-onde-perdeu.md, MIGRADO 01/11 10:49). Celular só transmite (PACOTE-celular-so-transmite.md, MIGRADO 02/11 14:24,
  app do Bruno reinstalado pelo cabo nessa hora).
- ABERTO: os itens da fila abaixo. Notebook segue em f73e1d3bc (30/10). Gravador 47558b64a fora da linha oficial
  claude/fase2-ia-temperatura (git merge-base --is-ancestor = NAO). Migrations novas desde 31/10: só 0055 e 0056.

## RECONFERÊNCIA 05/11 15h35 (esta janela, conta Pessoal Flaviomarques@me.com, ~/.claude; tty013)
- Nada mudou desde 04/11 ~21h fora da volta ideal e das freadas (git log --all --since="2026-11-04 18:00": só 0335415f4,
  1f83d1857 e auto-saves de volta-ideal/freadas). Migrations: só 0055 e 0056 (git log --all -- supabase/migrations).
- Volta ideal: PACOTE-volta-ideal-notebook.md = PRONTO EM DESENVOLVIMENTO 04/11 ~21h, nada no ar (worktree
  p1fast-worktrees/volta-ideal, 1f83d1857). A pendência das 16h é a dona; reserva antiga dela no território aponta tty011,
  hoje reaproveitado pela janela «RECEPÇÃO - frasco» = reserva vencida.
- Janelas p1fast-gps e p1fast-appletv: FECHADAS (titulo-da-janela.sh --todas sem nenhuma; território só tem volta-ideal).
  Worktree tv-box-aovivo tem 8 arquivos sem commit (app Apple TV) desde 02/11 — não tocar.
- ACHADO que muda o item 1: existem DUAS linhas.
  (a) "linha da pista" (TV do box, nuvem volta sozinha/onde perdeu, notebook): ~150 commits fora da oficial
      (claude/tv-box-aovivo-e2 154, onde-perdeu 153, delta-continuo/notebook 121).
  (b) "linha oficial" claude/fase2-ia-temperatura (iPhone, celular só transmite): 59 commits fora da linha da pista.
  Juntar as duas (git merge-tree): 7 conflitos, entre eles HomeView.swift e project.pbxproj do iPhone (registro de
  correções 11/07: integração da Home já regrediu o cockpit do iPhone uma vez).
  Notebook só: volta ideal 0335415f4 + gravador 47558b64a = merge-tree SEM conflito (exit 0), mas a branch do gravador
  arrasta 28 commits da TV do box (inclusive a coluna do mapa SEGURADA por ordem dele em 28/10) → levar só o commit do
  gravador (cherry-pick), nunca a branch.
  => item 1 vira 1a (notebook: volta ideal + gravador) e 1b (juntar linha da pista com a oficial).

## OUTRAS JANELAS NA MESA (não puxar o trabalho delas — falar com a dona por SendMessage/ListAgents)
- p1fast-gps — «gravar o vídeo transmitido pelo notebook» (dona do gravador 47558b64a).
- p1fast-appletv — app nativo da Apple TV (worktree ~/Projetos/p1fast-worktrees/tv-box-aovivo).
- Pendência p1fast-volta-ideal-retomar-20261105 (abre 05/11 16h, conta Pessoal): volta ideal no painel do notebook,
  branch 0335415f4 sobre f73e1d3bc, espera a frase dele. MEXE NA VERSÃO DO NOTEBOOK = colide com o item 1.
- Pendência p1fast-freadas-appletv-20261105 (abre 05/11 16h, conta Pessoal): instalar a aba «Freadas» na Apple TV.
Conferir também: ~/.claude/territorio/territorio.sh listar | grep -i p1 ; ls .claude-exec/ultima-tarefa*.md.

## A FILA (ordem sugerida = "O caminho" do resumo de 31/10; ele pode reordenar)
1. Versão ÚNICA do notebook: tela do piloto atual (f73e1d3bc) + gravador de vídeo (47558b64a) + volta ideal (0335415f4,
   se ele já tiver publicado) numa linha só, que vira a linha oficial. Combinar com p1fast-gps e com a janela da volta ideal.
2. App do celular sem vencer: hoje a conta gratuita da Apple faz o app vencer a cada 7 dias (renovação só no cabo).
   Medir a validade atual nos 2 iPhones; a saída definitiva (conta paga de desenvolvedor) é DECISÃO DE NEGÓCIO = painel.
3. Relógio do GPS em tudo: o desenho da linha e as contas usam a hora do próprio GPS, não a de chegada ao notebook
   (é o que tira os picos: 65% dos pontos acima de 30 km/h × 5 de 36.650 pela hora do GPS); registrar o que a TV recebe
   para o atraso carro→TV virar número.
4. Freada / aceleração / rolar: separar acelerar de rolar pela velocidade do GPS subindo ou caindo; zerar o aparelho
   parado no box em toda saída (à tarde de 31/10 não zerou).
5. Painel do Bruno: o programa não pode fechar no meio do stint; cada gravação leva o plano do stint (piloto incluído).
6. Nuvem segura: separar teste de pista e fechar a leitura aberta; ao vivo não aceitar dado de quem só tem o endereço.
7. Celular: manutenção, peças e freios descem para o outro celular (hoje só sobem).
8. TV do box: a direção mudou para o app da Apple TV (outra janela). Aqui só acompanhar; se a TV de navegador na Fire TV
   ainda vale ou se cai, é decisão dele (painel).
(Ao vivo frágil — sala de vídeo de 4 vagas, buraco quando cai a internet do notebook — entra no item 3 ou 6, conforme a
leitura da fonte.)

## O CICLO DE CADA ITEM (nenhum item começa antes de o anterior fechar a fase 5 ou ficar BLOQUEADO com motivo)
F1 Reconferir na fonte o estado do item (código, nuvem só leitura, fichas) → escrever "critério de aceite" em 1-3 linhas
   do que ele/o box vê.
F2 Plano curto do item; decisão de negócio com 2+ caminhos = painel `perguntar` (escuta ligada).
F3 Construir em DESENVOLVIMENTO (branch nova a partir da linha oficial; nunca main; nada no ar).
F4 AUDITORIA DA FASE: catraca do item (prova do caminho feliz + infeliz, com controle que deve reprovar) + agente revisor
   independente (Agent general-purpose, nunca fork) conferindo código e números contra o critério de aceite. Reprovou =
   triagem régua × sistema, volta à F3.
F5 PACOTE-<item>.md (manifesto ENTRA/NÃO ENTRA, rollback, validação no ar) + frase pronta para ele copiar. Produção só
   com a frase literal DELE no dia (skill migrar-producao). Item fecha como MIGRADO, PRONTO-ESPERANDO-FRASE ou BLOQUEADO.
Placar da fila: tabela no fim deste arquivo, atualizada a cada fase (item · fase · resultado da auditoria · prova).

## PLACAR MANUAL de 05/11 15h40 (SUBSTITUÍDO — vale o placar do gerenciador no fim do arquivo)
| # | item | fase | auditoria | prova / onde |
|---|------|------|-----------|--------------|
| 1a | notebook: volta ideal + gravador numa versão | F1 feita (reconferência) | — | cherry-pick simulado de 47558b64a sobre 0335415f4 (merge-tree --merge-base=47558b64a^) exit 0; espera volta ideal publicada (janela das 16h) |
| 1b | juntar linha da pista com a oficial | F1 feita | — | 7 conflitos (merge-tree oficial×0335415f4) |
| 2 | app sem vencer | aguardando vez | — | — |
| 3 | relógio do GPS | aguardando vez | — | — |
| 4 | acelerar × rolar | aguardando vez | — | — |
| 5 | painel do Bruno | aguardando vez | — | — |
| 6 | nuvem segura | aguardando vez | — | — |
| 7 | celular desce peças | aguardando vez | — | — |
| 8 | TV do box | aguardando vez | — | — |
Painel da ordem: p1fast-fila-arquitetura-1540 — RESPONDIDO 05/11 15h37: ordem sugerida aprovada sem mudança
(1a, 1b, 2, 3, 4, 5, 6, 7, 8) + orientação: "criar um gerenciador dessas nove tarefas, fazer uma por vez, auditar quando
terminar, e aí passar para a próxima".

## O GERENCIADOR (05/11) — fonte única do estado da fila
- `fila.json` = estado; `gerenciador.py status|abrir|fase|fechar` = única forma de mexer; o placar abaixo é reescrito
  por ele a cada comando. Travas: um item aberto por vez; anterior fechado antes; F1→F5 sem pular; F4 exige catraca
  (arquivo) + veredito do revisor; MIGRADO/PRONTO exigem F5 + F4; BLOQUEADO exige motivo.
- Catraca: `python3 provas-gerenciador.py` → 21 ok, 0 falha (05/11 15h4x), controle sabotado reprova 9.
- Retomada (ponto de parada / janela nova): `python3 gerenciador.py status` e seguir do item ABERTO.

## ITEM 1a — F1 (05/11 15h45, só leitura)
- Critério de aceite (rascunho, confirmar no F2): no notebook do Celta, a tela do piloto mostra a volta ideal (como no
  PACOTE-volta-ideal-notebook) E a Central de Pista aberta pelo localhost:8765 grava o vídeo transmitido em
  %USERPROFILE%\p1fast-sessoes\video (um .webm a cada 10 min; recusa com menos de 2 GB livres) — tudo de uma versão só.
- Caminho: branch nova a partir de 0335415f4 (ou do que a janela das 16h publicar) + cherry-pick só de 47558b64a
  (servidor-video-local.ps1 v4, gravador-video.js, teste-aparelhos/index.html, smoke do gravador). Nunca a branch inteira
  do gravador (arrasta 28 commits da TV, inclusive a coluna do mapa SEGURADA).
- Coordenação: a volta ideal é da janela da pendência das 16h — eu não publico a volta ideal; o 1a entra depois dela.

## ITEM 1a — F2 (05/11 ~16h) — plano
- Branch `claude/notebook-versao-unica-20261105` a partir de `0335415f4` + cherry-pick, nesta ordem: `c399a9fc3`
  (Central de Pista: religação única do vídeo — o notebook em f73e1d3bc NÃO tem; sem ela sala lotada virou 558 entradas em
  10 min), `47558b64a` (gravador), `5d0c5886d` (catraca religação × gravador 8/0, gravador 39/0).
- O notebook recebe por um botão novo da página-ponte (molde volta-ideal.cmd); o servidor de vídeo v4 substitui o v3
  sozinho no próximo AO VIVO (servidor-video-local.ps1, regra de VERSAO).
- NÃO ENTRA (achados, vão para o 1b ou para decisão): 69ffaa672 rastro do mapa sem bicos (31/10, branch
  claude/rastro-sem-bico-20261031, sem PACOTE); 97550d245 quadro UBX bruto do RaceBox (gps-pacote-bruto); FT450 (trava
  motor/FuelTech); TV do box (coluna do mapa SEGURADA).

## ITEM 1a — F3 feita / F4 em curso (05/11 15h45)
- Catraca do item: `./provas-item-1a.sh` → 14 ok, 0 falha. Controles: `./provas-item-1a.sh 0335415f4` → 5 falhas;
  `./provas-item-1a.sh claude/cockpit-numeros-melhor-volta-20261028` → 6 falhas. 1ª versão dela tinha 2 erros de RÉGUA
  (package.json comparado; religação rodada fora do git) — triados e corrigidos; cópia da v1 em $TMPDIR.
- Provas avulsas: Chrome provar-gravador-video 18/0 APROVADO (página de hoje grava 0); Domain 720/720; sabotagem do 507 pega.
- F4: revisor independente (Agent general-purpose) lançado 15h45 — esperar o veredito; ressalva alta = voltar à F3.
- Depois: registrar F4 no gerenciador (`fase 1a F4 ... --catraca provas-item-1a.sh --revisor "<veredito>"`), escrever
  `.claude-exec/PACOTE-notebook-versao-unica.md` (molde PACOTE-volta-ideal-notebook: botão novo na página-ponte que
  instala claude/notebook-versao-unica-20261105; ENTRA volta ideal + vídeo; desfazer = botão do delta contínuo).
- COORDENAÇÃO: às 15h45 a janela da volta ideal (pendência das 16h) ainda não abriu. Quando abrir: SendMessage dizendo
  que a branch claude/notebook-versao-unica-20261105 = 0335415f4 + vídeo, e combinar UM botão só na página-ponte
  (o pacote 1a inclui a volta ideal; se ela publicar antes, o 1a só acrescenta o vídeo). Página-ponte intocada até aqui.

<!-- PLACAR-GERENCIADOR -->
Placar gerado por gerenciador.py em 05/11 15:58 (fonte: fila.json).
| # | item | estado · fase | auditoria (F4) | última prova |
|---|---|---|---|---|
| 1a | notebook: volta ideal + gravador numa versão | ABERTO · F3 | — | F3: branch claude/notebook-versao-unica-20261105 (worktree p1fast-worktrees/notebook-versao-unica) = 0335415f4 + 010053fad/0a16fef36/0d82a2dd8 (cherry-pick de c399a9fc3/47558b64a/5d0c5886d; conflito só no arquivo da prova da religação, resolvido com a versão de c399a9fc3). Provas: gravador 39/0 (sabotagem 507 → 38/1), religação 8/0 (notebook de hoje 3/3 falha), Chrome 18/0 APROVADO (página de hoje grava 0), Domain 720/720. |
| 1b | juntar versão da pista com a do iPhone | AGUARDANDO · — | — | — |
| 2 | app do celular sem vencer | AGUARDANDO · — | — | — |
| 3 | relógio do GPS em tudo | AGUARDANDO · — | — | — |
| 4 | acelerar × rolar + zerar no box | AGUARDANDO · — | — | — |
| 5 | painel do Bruno: não fechar; gravação leva o plano | AGUARDANDO · — | — | — |
| 6 | nuvem segura | AGUARDANDO · — | — | — |
| 7 | celular: peças/manutenção/freios descem | AGUARDANDO · — | — | — |
| 8 | TV do box: acompanhar Apple TV | AGUARDANDO · — | — | — |
<!-- /PLACAR-GERENCIADOR -->
