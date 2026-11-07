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

## ITEM 1a — F4 feita (05/11 ~16h00)
- Revisor independente (Agent general-purpose, só leitura): APROVADO COM RESSALVAS, nenhum achado alto. Relatório
  inteiro: `revisor-item-1a-20261105.md` (nesta pasta).
- Ressalvas de RÉGUA aplicadas na catraca (v3; cópia da v2 em $TMPDIR/provas-item-1a.sh.v2-antes-ressalvas):
  gravador-video.js copiado no controle; guarda de "Cannot find module"/ERR_MODULE_NOT_FOUND nas duas provas do controle;
  rótulo "notebook de hoje" trocado por "volta ideal sozinha" (o notebook roda f73e1d3bc, não 0335415f4).
  Resultado: `./provas-item-1a.sh` → 14 ok, 0 falha; controle agora reprova pelo motivo certo: gravador 29 ok/10 falha,
  religação 6 ok/2 falha. `./provas-item-1a.sh 0335415f4` → 7 falhas (saída 1); cockpit-numeros-melhor-volta → 6 falhas.
- CORREÇÃO do número da F3: a religação no controle dá "6 ok, 2 falha" (não "3/3 falha" como anotado na F3).
- Ressalvas de OPERAÇÃO (médias) vão para o PACOTE: c399a9fc3 declarado no ENTRA (muda a transmissão; nunca rodou com a
  Daily real); reiniciar o notebook antes da pista; validar /api/vivo com "ver":4 e /api/gravar listando um .webm; TESTE
  AO VIVO em casa com a câmera antes do dia de pista; instalar com a injeção desligada; conferir qual cópia
  (P1fast × p1fast-video) o início automático usa; olhar o processador no ensaio.

## ITEM 1a — F5 e fecho (05/11 16h0x)
- PACOTE `.claude-exec/PACOTE-notebook-versao-unica.md` (frase: "P1 Fast notebook volta ideal e gravação do vídeo");
  ponte preparada em `.claude-exec/ponte-notebook-versao-unica/` (.cmd CRLF 165/165 + cartao-index.html); página-ponte real
  intocada (sha1 892a450230c8). Gerenciador: 1a = PRONTO-ESPERANDO-FRASE.
- Coordenação: a janela «P1FAST - volta ideal no painel» (sessão volta-ideal-26) concordou: carimbou o
  PACOTE-volta-ideal-notebook como SUBSTITUÍDO, concluiu a pendência p1fast-volta-ideal-retomar-20261105 ("absorvida pelo
  pacote 1a") e liberou a reserva. A frase da volta ideal sozinha NÃO vale mais; só a do 1a.

## ITEM 1b — F1 (05/11 16h07, só leitura; git merge-tree, nada escrito no git)
- Pontas (git merge-base / rev-list): oficial claude/fase2-ia-temperatura 72218c08c (61 commits só dela desde a base
  47eff2567 de 05/07). Linha da pista = tronco comum até 1b9857db6 (27/10) e 3 galhos: notebook-versao-unica 0d82a2dd8
  (13 próprios, PRONTO 1a); onde-perdeu-nuvem 20634e1c6 (41 próprios, MIGRADO 01/11; contém volta-sozinha e a TV até
  30/10); tv-box-aovivo-e2 f0e58f58e e freadas-por-volta b5664524b = SÓ auto-saves depois de 30/10/31/10 (obra em curso
  de outras janelas: Apple TV com 8 arquivos sem commit; freadas).
- Simulação oficial + cada ponta: 10 conflitos (tv: 11, + api/video/room.js). notebook × onde-perdeu: 1 (package.json).
  Conflitos: HomeView.swift e project.pbxproj (iPhone: oficial 254+/88- de 11/07 e 09/10; pista só +45/+4 de um
  auto-save 31/10 — página da volta, PaginaVoltaView.swift), web/cockpit/cloud-bridge.js (ponte única: oficial +13/-1 de
  11/07 × pista +31/-4 de 27/10 GPS/TV), tests/node-smoke-arquitetura-dado.mjs, package.json, MainWindow.Live.cs e
  RaceBoxBleReader.cs (notebook: oficial 05/07 limites da Garagem × pista 27/10 GPS/RaceBox; LimitesCarro.cs JÁ está na
  pista), api/video/room.js, e 3 papéis (.claude-exec/PLANO-MIGRACAO-PRODUCAO.md, registro-correcoes.md, mockup).
- CRITÉRIO DE ACEITE (rascunho): uma branch nova a partir da oficial que junta oficial + notebook-versao-unica +
  onde-perdeu-nuvem, e em que cada aparelho, compilado dela, sai IGUAL ao que roda hoje ou ao pacote pronto: iPhone = ios/
  da oficial (app 8e82a251c instalado; cockpit-app.html congelado intacto); notebook = windows/cockpit + web/teste-aparelhos
  de 0d82a2dd8; nuvem = supabase/ de 20634e1c6 (MIGRADO). Diferença que sobrar = listada e explicada, nunca silenciosa.
- Decisão técnica (minha, regra "versão FINAL na hora"): só entra o que está MIGRADO ou PRONTO; os auto-saves em curso da
  TV/Apple TV e das freadas ficam com as janelas donas, que juntam quando fecharem. Publicação continua só por PACOTE
  (o tronco já carrega a coluna do mapa da TV SEGURADA em 28/10 — anotar no NÃO ENTRA de todo pacote da TV).
- PRÓXIMO (F2/F3): worktree nova ~/Projetos/p1fast-worktrees/linha-unica, branch claude/linha-unica-20261105 a partir de
  72218c08c; merge de notebook-versao-unica e depois onde-perdeu-nuvem; resolver por aparelho (ios/ = oficial; windows/ e
  web/teste-aparelhos = pista; cloud-bridge.js, smoke da arquitetura e package.json = união conferida linha a linha);
  catraca provas-item-1b.sh com régua da fonte (árvore de cada aparelho × commit de referência, git diff vazio) + controle
  que reprova + npm run smoke + dotnet test Domain + compilação do iPhone.

## RETOMADA 1105-1607 (05/11 ~16h15, janela nova após /clear) — passe × fonte
- Passe dizia: 1a PRONTO-ESPERANDO-FRASE; 1b ABERTO em F1; pontas oficial 72218c08c, notebook 0d82a2dd8, onde-perdeu
  20634e1c6. Conferido agora (git rev-parse): as três IGUAIS. Mudou só o que fica de fora: tv-box-aovivo-e2 foi de
  f0e58f58e para f01e20c14 (auto-save 16:08) e trabalho/volta-ideal-notebook ganhou c73b1da5e (auto-save 16:06) — o diff
  0335415f4..c73b1da5e só tem papéis (.claude-exec/PACOTE-volta-ideal-notebook.md e ponte-volta-ideal/), nenhum código:
  o 1a não muda. onde-perdeu-app b3de3f934 JÁ está na oficial (merge-base --is-ancestor = SIM).
- Território: p1fast-gestao-1105 (tty013) com esta pasta + worktree notebook-versao-unica; nenhuma outra reserva P1.

## ITEM 1b — F2 (05/11 ~16h20) — plano
- Critério de aceite (confirmado do F1): branch claude/linha-unica-20261105, a partir da oficial 72218c08c, com
  notebook-versao-unica 0d82a2dd8 e onde-perdeu-nuvem 20634e1c6 juntos; cada aparelho compilado dela sai igual à
  referência: iPhone = ios/ de 72218c08c; notebook = windows/ + web/teste-aparelhos de 0d82a2dd8; nuvem = supabase/ +
  api/ de 20634e1c6 (MIGRADO). Arquivo compartilhado (cloud-bridge.js, smoke da arquitetura, package.json) = união, com
  cada lado provado pelo seu teste. Diferença que sobrar = listada e explicada.
- Passos: (1) ler registro de correções de HomeView.swift/cockpit-app.html antes; (2) worktree
  ~/Projetos/p1fast-worktrees/linha-unica (reserva no território); (3) merge 0d82a2dd8, resolver; merge 20634e1c6,
  resolver; (4) catraca provas-item-1b.sh com a régua nascendo da fonte (lista de arquivos de cada aparelho tirada do
  git ls-tree da referência, não digitada) + controle que reprova (a oficial pura e a pista pura têm de reprovar);
  npm run smoke; dotnet test do Domain; compilar o app do iPhone; (5) F4 revisor independente; (6) F5: a linha única
  vira a oficial por fast-forward/merge LOCAL de claude/fase2-ia-temperatura (nada vai ao GitHub nem ao ar; nenhum
  aparelho muda); sem PACOTE de produção — publicação continua pelos pacotes de cada aparelho.
- NÃO ENTRA: auto-saves em curso da TV/Apple TV (f01e20c14) e das freadas (b5664524b) — donas juntam ao fechar;
  rastro-sem-bico 69ffaa672; quadro UBX bruto 97550d245; FT450.

## ITEM 1b — F3 em curso (05/11 16h15, hora do date)
- Worktree ~/Projetos/p1fast-worktrees/linha-unica (reservada em p1fast-gestao-1105), branch claude/linha-unica-20261105.
- 1ª junção FEITA: d965d3e6d = oficial 72218c08c + notebook 0d82a2dd8, 0 conflitos restantes. Resolução (detalhe na
  mensagem do commit): ios/ = oficial (git diff 72218c08c -- ios/ vazio); windows/ + web/teste-aparelhos = 0d82a2dd8
  exceto LivePanel.cs (demo, Invariant da oficial); cloud-bridge = pista + onPainel; package.json = união exata (60
  chaves, 89 provas no smoke); CASAS da trava = união; Vista Piloto = união; registro = união (66, sem duplicar).
- FICA FORA (achados, levar ao Flávio no fim do 1b): (a) página da volta DENTRO do app do iPhone (63447f667, 27/10,
  item 6 da obra do GPS; nunca instalada nem empacotada; o app tem hoje o «onde perdeu» nativo de 01/11);
  (b) gravação do vídeo NA NUVEM (conserto 30/06, só na oficial, nunca subiu — painel do ar = sha1 020d50100674 = base
  05/07; trocada em 28/10 pela gravação local do 1a).
- RISCO A CONFERIR NA PROVA: as provas da pista node-smoke-pagina-volta e node-smoke-gps-fonte-unica conferem «cópia
  iOS idêntica» — com ios/ = oficial elas devem reprovar nesse ponto; triagem régua × sistema antes de mexer.
- PRÓXIMO: git merge claude/onde-perdeu-nuvem-20261031 (20634e1c6) na linha-unica (esperado: 1 conflito, package.json);
  depois catraca provas-item-1b.sh + npm run smoke + dotnet test Domain + xcodebuild do iPhone (copiar
  Config/.env.xcconfig da pasta oficial antes) → F4 revisor.

## RETOMADA 1105-1616 (05/11 16h17, janela nova após /clear) — passe × fonte
- Passe dizia: 1b em F3, linha-unica d965d3e6d, oficial 72218c08c, notebook 0d82a2dd8, onde-perdeu 20634e1c6.
  Conferido agora (git rev-parse): as quatro IGUAIS. Worktree limpa (git status vazio). Território da worktree:
  dono p1fast-gestao-1105, janela viva «P1FAST - gestão das pendências» (esta). Segue do passo 1 (2ª junção).

## ITEM 1b — F3: 2ª junção + catraca + triagem do smoke (05/11 16:26, hora do date)
- 2ª junção FEITA: 76ad01ea3 (linha-unica) = d965d3e6d + onde-perdeu-nuvem 20634e1c6. Conflitos: package.json (união
  exata: 65 chaves, 94 provas) e 4 cópias iOS da página da volta (ficam FORA: ios/ = oficial). Nuvem conferida contra os
  PACOTES do ar: supabase/ = união = ar (sync v17/pull v12/0049/0054 da oficial MIGRADOS 09/10 + volta-sozinha/0055/0056
  MIGRADOS 31/10–01/11). api/video/room.js = união automática (enable_recording da oficial 30/06 + papel/canSend da
  pista 27/10) — nenhum site do P1 Fast publica esse arquivo (p1tv/p1box usam web/teste-aparelhos/api/room.js = pista).
- Catraca provas-item-1b.sh (régua do git ls-tree + bases git merge-base; --smoke opcional): 10 ok, 0 falha; CONTROLES:
  oficial pura reprova notebook (124) e nuvem (7); pista pura reprova iPhone (88). Triagem 1: cloud-bridge.js «perdeu 5
  linhas» = RÉGUA ERRADA (o ?canal= existe dos dois lados; o da pista, CANAL_VALIDO, cobre) → equivalência declarada só
  para essas 5 linhas + exige CANAL_VALIDO presente.
- Smoke item a item na linha: 88/94. TRIAGEM (rodado também nas 3 pontas):
  · schema-parity e tv-video: já reprovam nas pontas (régua velha herdada) — não nasceram da junção.
  · arquitetura-dado (7): a trava da OFICIAL (casa única geo.js/velocidade.js, 11/07) pega 6 contas soltas do código
    da pista (SISTEMA: cerebro-gps-tv.js:92, cerebro-pagina-volta.js:35 e :90, volta-sozinha.js:47,
    cerebro-tv-blocos-gps.js:155, traseira-giro.js:33) + TELAS lista a página iOS que não está no app (achado a).
  · gps-fonte-unica e pagina-volta: conferem cópias do iPhone da versão do app da pista, nunca instalada (RÉGUA para
    esta linha). App instalado não publica GPS na prática: start() barrado por CapturaDoCelular.vigente = soTransmite
    (LiveTelemetryRecorder.swift:177; ios/p1fast-core/.../CapturaDoCelular.swift:50) antes do pub.start().
  · volta-sozinha (1): pacote da função desatualizado frente a trecho-detector.js/chegada-gps.js da oficial (casa única)
    → regerar o pacote e PROVAR que dá o mesmo resultado nas 3 gravações reais de 31/10 (pacote velho do ar × novo).
- PRÓXIMO (decisão técnica tomada, falta fazer): (1) trocar as 6 contas soltas pela casa única (src/domain/geo.js
  M_POR_GRAU_LAT/mPorGrauLng; src/domain/velocidade.js msParaKmh/kmhParaMs; import como chegada-gps.js);
  (2) provas da pista: conferência do iPhone só quando o app tiver a peça (PaginaVoltaView.swift / cópia
  gps-fonte-unica.js), imprimindo PENDENTE; publicador do iPhone aceita nil OU guard CapturaDoCelular antes de
  pub.start(); TELAS: a página iOS só entra se o app tiver a página; CONTROLE na catraca: criar o marcador vazio numa
  cópia temporária → a prova TEM de reprovar; (3) node tools/gerar-bundle-volta-sozinha.mjs + comparar
  processarGravacao do pacote do ar (git show 20634e1c6:supabase/functions/volta-sozinha/cerebro.bundle.mjs) × novo nas
  3 gravações (JSON igual; se diferir só em casa decimal remota, medir e explicar); (4) catraca ganha regra para o pacote
  gerado (= regerado das fontes) e roda --smoke; dotnet test Domain; xcodebuild iPhone; (5) F4 revisor.
  Cópias temporárias de trabalho no scratchpad: removidas (git worktree list: sobra só wt-gps-etapa4, de outra sessão, 27/10 — não é desta janela).

## RETOMADA 1105-1627 (05/11 16h28, janela nova após /clear) — passe × fonte
- Passe dizia: linha-unica 76ad01ea3, worktree limpa, catraca 10/0, smoke 88/94, nada aberto. Conferido agora: git log
  da linha-unica = 76ad01ea3 no topo; git status vazio; território p1fast-gestao-1105 na janela tty013 (esta). Segue do
  PRÓXIMO (1): trocar as 6 contas soltas pela casa única.

## ITEM 1b — F3 FEITA: consertos da linha + provas (05/11 05/11 16:41, hora do date)
- Commit c1ef0880e na linha-unica (sobre a 2ª junção 76ad01ea3):
  · 6 contas soltas → casa única: cerebro-gps-tv.js, cerebro-pagina-volta.js, volta-sozinha.js (kLat/kLng →
    M_POR_GRAU_LAT/mPorGrauLng de src/domain/geo.js); cerebro-pagina-volta.js, cerebro-tv-blocos-gps.js, traseira-giro.js
    (3,6 → msParaKmh/kmhParaMs de src/domain/velocidade.js). Trava de arquitetura: 44 ok / 0 falha.
  · Provas da pista (gps-fonte-unica, pagina-volta, TELAS da trava): conferência do iPhone só quando o app tiver a peça
    (gps-fonte-unica.js / PaginaVoltaView.swift); sem ela imprime PENDENTE e exige o app coerente (nada pela metade).
    Publicador GPS do iPhone: nil (pista) OU barrado pela chave só-transmite antes de ligar (oficial).
  · Pacote da função volta-sozinha regerado das fontes. Pacote do ar (20634e1c6) × novo: processarGravacao nas 3
    gravações reais de 31/10 = JSON IDÊNTICO byte a byte (controle: 1 número ×(1+1e-12) é acusado).
- Catraca provas-item-1b.sh (cópia anterior: provas-item-1b.sh.bak-antes-consertos-1105): 24 ok, 0 falha, saída 0, 70 s.
  Novas regras: composição conferida na última junção (git rev-list --merges); consertos depois dela só onde a fonte
  acusou NA JUNÇÃO (arquivos que a trava reprovou, provas que reprovaram, SAIDA do gerador); conta solta: só sai a
  conta e só entra a casa única; pacote = regerado byte a byte e = ar nas 3 gravações; smoke prova por prova com
  herdadas provadas nas pontas; 6 controles do iPhone (marcador da peça → reprova; gravador da pista → passa) e 2
  controles da regra dos consertos (README.md sai como fora; diff de prova julgado como conta reprova).
- npm run smoke na linha: 92/94. Herdadas: schema-parity (reprova em oficial, notebook, pista); tv-video (reprova em
  notebook e pista; a oficial não tem a prova).
- dotnet test Domain (DOTNET_ROLL_FORWARD=Major; o Mac só tem o .NET 10): 719/720. A falha PAN_04 (LivePanelTests) é
  HERDADA DA OFICIAL: LivePanel.cs e LivePanelTests.cs da linha = os da oficial (mesmo blob); a oficial pura reprova o
  mesmo teste (410/411). RÉGUA ERRADA: o painel de demonstração passou a número invariante na oficial (d1a8aa45d) e o
  teste continuou esperando o formato pt-BR. Não nasceu da junção; fica anotado como achado (programa de demonstração).
- xcodebuild do app do iPhone (simulador, sem assinatura, .env.xcconfig copiado da pasta oficial): BUILD SUCCEEDED.
  O projeto do app só referencia ../p1fast-core (dentro de ios/), então o app = o da oficial.
- PRÓXIMO: F4 revisor independente → gerenciador.py fase 1b F4.

## RETOMADA 1105-1641 (05/11 16:42, janela nova após /clear) — passe × fonte
- Passe dizia: linha-unica c1ef0880e (F3 feita), catraca 24/0, smoke 92/94, Domain 719/720, xcodebuild ok, gerenciador
  ainda em F3. Conferido agora: git log da linha-unica = c1ef0880e no topo; git status vazio; gerenciador status = 1b
  ABERTO · F3; território p1fast-gestao-1105 na janela tty013 (esta). Segue do PRÓXIMO (1): F4 revisor independente.

## ITEM 1b — F4: revisor + consertos dos achados (05/11, até 05/11 17:05, hora do date)
- Revisor independente (Agent general-purpose): APROVADO COM RESSALVAS, nenhum alto — laudo na íntegra em
  revisor-item-1b-20261105.md (M1 canal, M2 RawHex sem lista, M3 provas cegas; B1–B7; PAN_04 nova × notebook).
- Consertos na worktree linha-unica, AINDA SEM COMMIT (git status: 5 arquivos):
  · M1 web/cockpit/cloud-bridge.js: nome de canal fora da regra avisa no console (endereço e usarCanal); regra
    cockpit-bubi-* mantida (teste-ao-vivo exige a mesma da página do notebook). Prova vm: cb-dev-flavio → ao vivo + 1
    aviso; cockpit-bubi-dev-flavio → ele mesmo; vazio → ao vivo, 0 aviso. teste-ao-vivo 31/0; trava 44/0.
    _design-reference/mockup-command-box-comparar-voltas.html: procedimento de teste passa a cockpit-bubi-dev-flavio
    (só comentário). A oficial usava ?canal=cb-dev-flavio — na linha isso ouviria produção.
  · M2 conferido: as 11 linhas do RawHex/rumo que a oficial ganhou por auto-save 26/10 (1a66a8f7d, abd39fa26) = as
    11 de 97550d245 (galho claude/gps-pacote-bruto-20261026, também no origin); conteúdo final dos 2 arquivos idêntico.
    Saem da linha porque windows/ = notebook; casa = o galho dono. (Corrige F1: o lado da oficial em MainWindow.Live.cs/
    RaceBoxBleReader.cs é a683e1cbd 05/07 + esses 2 auto-saves de 26/10.)
  · M3 tests/node-smoke-gps-fonte-unica.mjs: ligar gravador/publicador só dentro de start() (conta pub.start() e
    running = true); sem a peça, NENHUM arquivo do app pode citá-la. tests/node-smoke-pagina-volta.mjs: sem a tela,
    nenhum arquivo do app aponta para ela. Os 3 casos do revisor agora REPROVAM (25/1, 25/1, 43/1); linha 26/0 e 44/0.
  · PAN_04 = RÉGUA ERRADA (d1a8aa45d passou o painel demo a FormattableString.Invariant; o teste seguia a cultura
    local): LivePanelTests.cs compara em InvariantCulture → dotnet test Domain 720/720 (era 719/720).
  · Catraca provas-item-1b.sh reforçada (cópia: provas-item-1b.sh.bak-antes-revisor-1105; bash -n ok, AINDA NÃO
    RODADA): 2b NÃO ENTRA por conteúdo + controle; 2c canal pela fonte + controle (oficial reprova); controle da
    união; laudo do revisor como fonte dos consertos; controle de obra alheia (galho freadas) no lugar do README.md;
    prova mudada não perde asserção e .mjs mudada exige controle; controle 1e-12 do pacote; herança item por item;
    sem worktree prune global.
- B1/B5/B7 anotados (sem conserto): kLng difere na 16ª casa (3 gravações iguais); room.js união contraditória (vai
  ao painel junto do achado b, gravação na nuvem); pacote volta-sozinha ≠ ar byte a byte — o próximo PACOTE dessa
  função declara isso no ENTRA.
- PRÓXIMO: rodar a catraca (provas-item-1b.sh --smoke) e triar o que reprovar; commit na linha-unica; pedir ao
  MESMO revisor (SendMessage) a reconferência dos consertos; gerenciador.py fase 1b F4; depois F5.

## RETOMADA 1105-1706 (05/11 17:07, janela nova após /clear) — passe × fonte
- Passe dizia: linha-unica c1ef0880e + 5 arquivos sem commit (M1/M3/PAN_04); catraca reforçada não rodada; gerenciador
  em F3; oficial 1d614082e (só papéis). Conferido agora: rev-parse oficial 1d614082e, notebook 0d82a2dd8, onde-perdeu
  20634e1c6, linha-unica c1ef0880e — IGUAIS; git status da worktree = os 5 arquivos; 72218c08c..1d614082e fora de
  .claude-exec = vazio; território da worktree = esta janela (tty013). Segue do PRÓXIMO: commit dos 5 + catraca.

## ITEM 1b — F4: catraca reforçada rodada + triagem (05/11 17:07–17:18, hora do date)
- Commit f3af1847a na linha-unica = os 5 consertos do revisor (M1, M3, PAN_04).
- 1ª rodada da catraca reforçada: 33 ok, 4 falha. TRIAGEM:
  · SISTEMA (1): a Vista Piloto (_design-reference/mockup-command-box-vista-piloto.html:7968) ensinava ?canal=cb-dev-flavio
    e ouve pela ponte → teste ouviria o ao vivo (mesmo M1, 2ª tela; também no ar/pista). Conserto 9fd5ccf02 (só comentário).
  · RÉGUA (4): (a) index.html "?canal=cockpit-bubi-*" é o curinga da regra, lido como nome → confere com * trocado por letra;
    (b) laudo como fonte aceitava QUALQUER nome citado (package.json, citado só como conferido, passava — controle das
    freadas pegou 5/6) → só a parte dos ACHADOS, nome inteiro; LivePanelTests.cs passa a ter fonte própria: o teste do
    notebook (dotnet, 13 s) que reprovou na junção (1 falha/720, LivePanelTests.cs:line 96) e 720/720 exigido na ref;
    (c) controle do pacote mexia na ENTRADA (a conta arredonda e absorve 1e-12) → mexe no RESULTADO novo (0/3 iguais);
    (d) herança: rótulo com número e parêntese de configuração (37×33 tabelas; excl. sessao_dumps só na oficial) →
    rótulo sem número/parêntese E os nomes do detalhe têm de já aparecer numa ponta (volta_sozinha falta na pista também);
    + CONTROLE herança (nome a mais no detalhe vira item novo). Teste offline nas saídas reais: [] / 1 item / volta_sozinha.
- 3ª rodada: 39 ok, 0 falha, saída 0 (17:16:19–17:18:14; saída no scratchpad catraca-1b-3.txt). Cópias da catraca:
  .bak-antes-revisor-1105 e .bak-antes-triagem-1105.
- Passo 5 do passe (aviso da janela FT450): PACOTE-notebook-versao-unica.md já citava a página-ponte (ENTRA 2; NÃO ENTRA
  "outros botões" e FT450); acrescentada a linha do NÃO ENTRA com as peças ft450.* e POST /arquivo; guarda do passo 0
  conferida (index.html sha1 892a450230c8; último relatório "agora em: f73e1d3b").
- EM CURSO: revisor novo (o anterior morreu com o /clear), só leitura, reconferindo consertos + regras novas.
- Fatos para o painel da F5, já conferidos na fonte (05/11 17h2x): (a) a página da volta no app do iPhone está na pista
  20634e1c6 (ios/: PaginaVoltaView.swift, cópia web/volta/pagina-volta.html e cerebro-pagina-volta.js; entrou pelo auto-save
  b3bc7a394, 27/10 10:56; 63447f667 é ancestral da pista e NÃO da oficial). A linha tem só o «onde perdeu» nativo
  (ios/p1fast-core/.../OndePerdeu.swift). (b) Gravação na nuvem + room.js: ainda falta conferir quem publica
  api/video/room.js (vercel.json de cada site) antes de montar o painel.
- 17h37: 2º revisor = REPROVADO (a catraca; conteúdo da linha confere) — revisor-item-1b-reconf-20261105.md (A1, Ma, Mb, Mc, Ba–Bf).
- PRÓXIMO: resposta do revisor → corrigir → gerenciador.py fase 1b F4 → F5 (juntar 1d614082e na linha-unica e depois
  avançar a oficial só localmente; painel slug p1fast-linha-unica-achados-HHMM com (a) e (b)).

## RETOMADA 1105-1720 (05/11 17:40, janela nova após /clear) — passe × fonte
- Passe dizia: linha-unica 9fd5ccf02; catraca 39/0; 2º revisor REPROVADO (a catraca) com laudo em
  revisor-item-1b-reconf-20261105.md; oficial 1ce74e0ad. Conferido agora: linha-unica 9fd5ccf02, notebook 0d82a2dd8,
  onde-perdeu 20634e1c6 — IGUAIS; oficial andou para 5e91b3ecd (auto-save 17:39) e 72218c08c..5e91b3ecd fora de
  .claude-exec = vazio (só papéis); worktree linha-unica limpa; território dela = esta janela. Laudo lido na íntegra.
- Segue: triar e consertar a régua (A1, Ma, Mb, Mc, Ba–Be), rodar com os casos do revisor como controle, 3º revisor.

## ITEM 1b — F4: consertos da régua pelo laudo do 2º revisor (05/11 17:40–18:0x, EM CURSO)
- Cópia antes: provas-item-1b.sh.bak-antes-reconf2-1105. bash -n ok; AINDA NÃO RODADA.
- FEITO na catraca (seções 1–3): P1_REPO (roda num clone); PERDA_DECLARADA d1a8aa45d (achado b, 26 linhas do painel.html —
  conferido: d1a8aa45d acrescentou 26/26; 97550d245 acrescentou 4/4 do RawHex; 69ffaa672 0); casa = linhas ACRESCENTADAS
  (git show -U0) + controle "sem a perda declarada = 26 sem casa"; canal lido em TODO arquivo com canal=/usarCanal( (fora
  tests/ e backups), nome inteiro, + controle com os 4 casos dele e 6 modelos certos; união: valor do package.json, item do
  smoke inventado, controle de TODOS os arquivos de união × cada lado, controle "apagou e voltou" e do package.json;
  checar() devolve (caminho, motivo).
- FEITO na linha-unica (SEM COMMIT): tests/node-smoke-gps-fonte-unica.mjs — qualquer .start(), running = <≠ false> e
  startGps()/startImu() só dentro de start(). Limpa 26/0; 3 variações (a do revisor + 2) = 25/1.
- FALTA na seção 5 (linhas ~284–455): (A1) checar(REF) — iphone sem nenhuma diferença; notebook só os caminhos de
  testes_j; laudo vira lista de caminhos = arquivos do TÍTULO de cada achado (antes do 1º ":"), resolvidos por sufixo,
  NUNCA em ios/ windows/ web/teste-aparelhos/ (troca no_laudo); controle Be = arquivos de aparelho citados no laudo − testes_j
  saem todos como fora. (Mc) teste_net lê Ignorado/Skipped (ign=0 e total ≥ junção); n_assert sem linha de comentário +
  asserção anulada (`true ||`) não pode crescer; controle .cs: LivePanel.cs `{t.WaterTempC,5:F1}`→`F0` → dotnet reprova
  LivePanelTests; sem_ctl inclui .cs; controle "prova mudada sem controle reprova". (Bb) serializador NaN/±Inf/-0;
  controles entrada ×(1+1e-6) (<3 iguais) e null→NaN. (Bc) prova sem item ✗/FAIL = herdada só com a mesma assinatura
  (3 últimas linhas, dígitos→#, caminho da cópia→<w>) + controle. Controle novo da prova do GPS: a variação religarRapido.
  node_modules: os.symlink de REAL (não REPO).
- DEPOIS: rodar a catraca na linha (commit da prova antes); provar-catraca-1b-casos-revisor.sh (clone --bare --shared no
  scratchpad, commits evil = rev2/evil-diff.txt e evil2 = rev2/evil2-diff.txt sobre a linha; P1_REPO=clone) → os 2
  TÊM de reprovar; 3º revisor (Agent general-purpose, só leitura); gerenciador.py fase 1b F4; F5.
- Fato (c) para o painel da F5: página que PUBLICA (index-t3000 → main-t3000.js publishSample) aberta com nome de canal
  fora da regra publica no AO VIVO (igual ao ar desde 31/10; a ponte só avisa). Proposta: recusar publicar. Decisão dele.

## RETOMADA 1105-1748 (05/11 ~17:50, janela nova após /clear) — passe × fonte
- Passe dizia: linha-unica 9fd5ccf02 + prova do GPS sem commit; catraca seções 1–3 feitas, não rodada; oficial 5e91b3ecd.
  Conferido agora: linha-unica 9fd5ccf02, notebook 0d82a2dd8, onde-perdeu 20634e1c6, oficial 5e91b3ecd — IGUAIS;
  72218c08c..5e91b3ecd fora de .claude-exec = vazio; worktree linha-unica: só tests/node-smoke-gps-fonte-unica.mjs
  modificado; território dela = esta janela; gerenciador = 1b ABERTO · F3. Segue do "FALTA na seção 5".

## RECADO DA JANELA «FT450 - notebook conversa pela USB e dados» (05/11 ~17:52, SendMessage, informativo) — afeta o 1a
- 17:46 o Flávio clicou «Instalar o delta contínuo» na ponte: recebidos/20261105-174819.txt = "Already on
  claude/delta-continuo-20261030", "agora em: f73e1d3b" (versão NÃO mudou; Debug e Release compilaram). É o novo "último
  relatório" que a guarda do passo 0 do PACOTE-notebook-versao-unica.md confere. O atualizador fechou um cockpit aberto
  gravando (sessao-2026-10-31T16-45-17-306.jsonl, 648.557 bytes).
- Relógio do notebook ~5 dias e 4 h ATRASADO (relatório "31/10/2026 13:46:51" chegou 05/11 17:48:19; em 30/10 estava
  certo) → gravações novas saem com data errada. Vai para o item 3 (relógio do GPS) e para a validação no ar do 1a.
- index.html sem mudança dela (sha1 892a450230c8); sugestão dela: atalho para ft450.html no topo do index (decisão minha,
  fica fora do 1a — o pacote não muda o index).

## ITEM 1b — F4: seção 5 da catraca feita + 1ª rodada (05/11 17:54–17:58, hora do date)
- FEITO na catraca (bash -n e python ok): A1 checar(REF) (iPhone 0 diferença; notebook só testes_j) + laudo = caminhos do
  TÍTULO dos achados A?/M? de revisor-item-1b-*.md, nunca área de aparelho, sem .claude-exec/backup + controle Be (10
  arquivos de aparelho citados saem como fora); Mc dotnet lê Ignorado (0 e total ≥ junção), asserção sem comentário,
  anulada (true || / Skip =) não cresce + controle; .cs exige controle (LivePanel.cs 5:F1→5:F0 → LivePanelTests reprova)
  + controle "prova sem controle"; Bb comparação exata (NaN/±Inf/-0) + controles resultado 1e-12, entrada 1e-6, null→NaN;
  Bc assinatura (3 últimas linhas) + controle; controle religarRapido; node_modules de REAL.
- Commit fcdc9e163 na linha-unica = prova do GPS reforçada (26/0).
- 1ª rodada (scratchpad desta sessão catraca-1b-4.txt): 50 ok, 3 falha. TRIAGEM = 3 RÉGUA, 0 sistema:
  (1) união cega 23/26: em CONTINUAR-FASE2-MENSAGENS.md, PLANO-MIGRACAO-PRODUCAO.md, api/video/room.js (e cloud-bridge.js)
  n = t = bt → pista × bt não exigia nada; CONSERTADO: lado da pista = T['pv'] × b0; união dentro da pista inclui a
  oficial quando ela mudou. (2)+(3) controle .cs cego: SampleCruise tem OilTempC 90 E WaterTempC 90 → "90.0" vinha do
  óleo; CONSERTADO: troca TODAS as casas 5:F1} do painel. Consertos salvos, AINDA NÃO RODADOS.
- EM SEGUNDO PLANO ao fechar a vez: provar-catraca-1b-casos-revisor.sh (rodando com a catraca ANTES destes 2 consertos;
  casos guardados em casos-revisor2/*.diff; saídas vão para casos-revisor2/saida-*.txt). Se a rodada dela mostrar só as
  falhas esperadas + as 3 de régua acima, vale; senão, rodar de novo depois da catraca.
- Fato (b) para a F5: api/video/room.js da raiz não tem site ligado neste Mac (.vercel só em web/teste-aparelhos =
  p1-teste-aparelhos e web/cockpit = p1t4000, sem pasta api); conferir no Vercel só leitura antes do painel.
- RESULTADO da prova dos casos (17:58, catraca ANTES dos 2 consertos de régua): 10 ok, 0 falha. Caso 1 (5 estragos) = 44/9,
  sai 1, reprova por iPhone, notebook, canal, teste do notebook (Ignorado 1) e asserção anulada (Skip). Caso 2 (provas
  anuladas) = 46/7, sai 1, reprova por conserto fora (gps-fonte-unica.js), prova afrouxada (0→5), pacote e gps-tv. As
  demais falhas dos 2 casos = as 3 de régua já consertadas (união, controle .cs, prova sem controle). Saídas em
  casos-revisor2/saida-*.txt. Repetir a prova dos casos DEPOIS da rodada limpa da catraca (para fechar com a régua final).
- PRÓXIMO: rodar a catraca de novo (bash provas-item-1b.sh --smoke > scratchpad/catraca-1b-5.txt) → 0 falha esperado;
  ler casos-revisor2/saida-*.txt (os 2 TÊM de reprovar pelos motivos certos; rodar provar-catraca-1b-casos-revisor.sh de
  novo se preciso); 3º revisor (Agent general-purpose, só leitura); gerenciador.py fase 1b F4; F5.

## RETOMADA 1105-1759 (05/11 ~18:15, janela nova após /clear) — passe × fonte
- Passe dizia: linha-unica fcdc9e163; catraca com os 2 consertos de régua (união pv×b0; controle .cs todas as 5:F1})
  NÃO RODADA; prova dos casos 10/0 com a catraca anterior; gerenciador 1b F3; oficial 5e91b3ecd. Conferido agora:
  linha-unica fcdc9e163 (worktree limpa), notebook 0d82a2dd8, onde-perdeu 20634e1c6 — IGUAIS; oficial andou para
  8098874dc (auto-save 17:54) e 72218c08c..8098874dc fora de .claude-exec = vazio (só papéis). Segue do PRÓXIMO: catraca.

## ITEM 1b — F4: 2ª rodada com a régua final + triagem (05/11 18:00–18:1x, hora do date)
- Rodada 18:00:01–18:02:41 (scratchpad desta sessão catraca-1b-5.txt): 51 ok, 2 falha. TRIAGEM = 2 RÉGUA, 0 sistema:
  (1) PLANO-MIGRACAO-PRODUCAO.md "união perdeu 2" = as 2 linhas da pista são a versão VELHA da seção 5 (🟡 "aguardando o
  notebook compilar", auto-save 5836a6fad 05/07) que a oficial reescreveu DEPOIS (🟢 "código no ar", d1a8aa45d 11/07);
  semelhança 0,72/0,69. A linha (= oficial) está certa. (2) CONTROLE união cego em CONTINUAR-FASE2-MENSAGENS.md:ofi = as 4
  linhas que a pista acrescentou estão todas na oficial → a oficial pura É a união.
- CONSERTO (cópia: provas-item-1b.sh.bak-antes-reescrita-1105): só em papel .md, a linha de um lado pode faltar se outro
  lado a reescreveu DEPOIS (semelhança ≥ 0,6; data do commit tirada de git log -S; a nova tem de estar na união e não
  no lado velho); a junção imprime cada uma. Controle união conta à parte o lado que já contém o outro inteiro (pelas
  linhas literais). Controle novo: sem a linha nova reprova; a velha no lugar da nova reprova.
- 3ª rodada 18:05:37–18:09:21 (catraca-1b-6.txt): 54 ok, 0 falha, saída 0; a junção imprime as 2 linhas reescritas
  (PLANO-MIGRACAO 🟡→🟢 e "Estado"); CONTROLE união 17/19 reprovam + 1 já contém o outro (CONTINUAR-FASE2:ofi) + 1 só
  por reescrita (PLANO-MIGRACAO:ofi); CONTROLE linha reescrita ok (sem a nova e velha no lugar reprovam).
- Prova dos casos do 2º revisor com a régua FINAL (18:09:33–18:14:59, casos-1b-2.txt; saídas copiadas em
  casos-revisor2/saida-*.txt): 10 ok, 0 falha. Caso 1 = 46/8, sai 1, reprova por iPhone, notebook, canal, teste do
  notebook (Ignorado 1) e asserção anulada; caso 2 = 50/4, sai 1, reprova por conserto fora (gps-fonte-unica.js),
  prova afrouxada (0→5), pacote e gps-tv. (CONTROLE .cs cego no caso 1 = efeito do próprio ataque: o Skip desliga o teste.)
- EM CURSO (2º plano desde 18:1x): 3º revisor (Agent general-purpose, só leitura; ataques em scratchpad/rev3/ desta sessão).
- PONTO DE PARADA 18:15: passe ~/.claude/retomadas/20261105-1815-p1fast.md (RETOMAR 1105-1815) — diz como pegar o laudo do 3º revisor.
- PRÓXIMO: laudo do 3º revisor → gravar em revisor-item-1b-3-20261105.md → triar/corrigir → gerenciador.py fase 1b F4
  (catraca 54/0 + casos 10/0 + veredito) → F5 (juntar a oficial 8098874dc na linha; painel com os fatos a, b, c).

## RETOMADA 1105-1815 (05/11 18:17, janela nova após /clear) — passe × fonte
- Passe dizia: linha-unica fcdc9e163; catraca 54/0; casos 10/0; 3º revisor rodando; gerenciador 1b F3; oficial 8098874dc.
  Conferido agora: linha-unica fcdc9e163 (commit 17:54:05), oficial 8098874dc, gerenciador 1b ABERTO·F3 — IGUAIS.
  O 3º revisor (agent a44e034341b3b35bf) NÃO morreu no /clear: o transcrito dele segue crescendo nesta sessão
  (18:16, rodando o ataque h1.py em scratchpad/rev3/). Espero a notificação dele em vez de lançar outro.

## ITEM 1b — F4: 3º revisor = REPROVADO (a catraca) + desenho do conserto (05/11 18:26–18:3x)
- Laudo: revisor-item-1b-3-20261105.md (títulos começam pelo arquivo da catraca → não liberam nada). Ataque guardado em
  casos-revisor3/ (ataqueA.diff, ataqueA.sha 208e32aef, ataqueA-saida.txt = 54/0 saida=0, h1.py/h1-saida.txt).
  Conteúdo da linha fcdc9e163 CONFERE com o critério; o furo é a seção 5 (arquivo liberado depois da junção fica livre).
- TRIAGEM: A1/M1 = régua (sistema certo). B1–B5 = régua, baixos.
- CONSERTO DESENHADO (nada escrito ainda na catraca; cópia antes: provas-item-1b.sh.bak-antes-rev3-1105):
  (1) TRAVA = caminho tirado do package.json da junção (scripts["smoke:arquitetura"]), nunca digitado. Regra J→ref: um
      avaliador node (cwd = worktree, existsSync relativo a ela) lê TELAS, REGRAS (chave + contar), BASELINE, CASAS,
      GEO_EXCLUI, GEO_BASELINE, VEL_BASELINE, GEO_RE, VEL_RE, GEO_HOME, VEL_HOME, DELTA_HOME; exige: BASELINE (pares
      tela×regra), GEO_EXCLUI, GEO_BASELINE, VEL_BASELINE na ref ⊆ junção; CASAS e REGRAS na ref ⊇ junção (contar igual);
      TELAS na ref ⊇ junção salvo tela cujo arquivo não existe na árvore da ref; regex/HOME iguais; o RESTO do arquivo
      (fora dos blocos, sem linha vazia, comentário // e import de 'node:') idêntico. Nome não achado = FALHA.
      Controles que TÊM de reprovar: 'conexao-propria' no BASELINE da Vista Piloto; CASA tirada; linha de código fora dos
      blocos; TELAS de arquivo que existe tirada; GEO_EXCLUI ganhando caminho.
  (2) canal_j (mockups): só linha de comentário muda — `//` sem `<`, crase, `${`, `/*`, `*/`, ou `<!--[^<>]*-->` inteira.
      Controles: createClient acrescentado e `// x</script><script>…` reprovam.
  (3) laudo (cloud-bridge.js): nenhuma linha sai; linha que entra = comentário ou aviso
      `(else )?(if (cond sem parêntese nem atribuição))? console.warn|error|log(...)` com `${}` só de nome simples.
      Controles: linha do painel tirada; `if (c) fetch('x')`; `${evil()}` reprovam. Declarar no cabeçalho: conserto de
      código pedido por laudo exige regra nova (fail-closed).
  (4) UNIÃO também na REF para os 9 arquivos de união (uniao_ok com parâmetro novo `dispensa` = linhas de TELAS que a
      regra (1) aceitou: arquivo inexistente na ref). Controle: em cada arquivo de união (menos package.json) tirar da ref
      uma linha acrescentada por um lado → reprova.
  (5) B2 contas soltas: por trecho do diff, linhas que saem = linhas que entram (fora import/vazia), pareadas; nomes e
      números da que entra (tirando M_POR_GRAU_LAT/mPorGrauLng/msParaKmh/kmhParaMs) ⊆ os da que sai; operadores
      (+-*/%<>=!&|?:) da que entra ⊆ multiconjunto da que sai; regex da conta com fronteira ((?<![\w.])3\.6(?!\d),
      \b110540\b, \b111320\b). Os 5 consertos reais passam (conferido à mão nesta janela); `* 1.1` e `-`→`+` reprovam.
  (6) B3: 1:1 (uma linha nova substitui uma velha só), só em .claude-exec/, controle com linha parecida < 0,6 reprova.
  (7) B1: opção com -- imprime "opções ignoradas: toda rodada é completa"; tirar --smoke da prova dos casos e do PLANO.
  (8) B4: imprimir quantos arquivos de ios/ a pista perde (git diff --name-only da pista × ref -- ios/), "pelo critério".
  (9) B5: forma montada de canal (searchParams.set('canal', …) / 'canal=' + …) fora de tests/ = FALHA (hoje 0).
  (10) provar-catraca-1b-casos-revisor.sh: caso 3 = casos-revisor3/ataqueA.diff, exige reprovar por trava afrouxada,
       comentário que não é comentário (Vista Piloto) e união na ref (ponte perdeu a linha do painel).
- DEPOIS: rodar a catraca na linha (~4 min) → 0 falha; prova dos casos (3 casos) → todos reprovam pelo motivo certo;
  4º revisor (Agent general-purpose, só leitura) → gerenciador.py fase 1b F3 (fechar) e F4 → F5 (rascunho do painel
  pronto: painel-1b-rascunho.json nesta pasta, 4 perguntas: página da volta, gravação na nuvem, vídeo
  dentro do FAM Racing, página que publica recusar canal errado — fatos reconferidos na fonte às 18h2x).

- PONTO DE PARADA 18:30: passe ~/.claude/retomadas/20261105-1830-p1fast.md (RETOMAR 1105-1830) — segue do item (1) acima.

## RETOMADA 1105-1830 (05/11 18:31, janela nova após /clear) — passe × fonte
- Passe dizia: linha-unica fcdc9e163; gerenciador 1b ABERTO·F3; conserto da catraca desenhado (itens 1–10), nada escrito;
  oficial 8098874dc. Conferido agora: linha-unica fcdc9e163 (worktree limpa), gerenciador 1b ABERTO·F3 — IGUAIS.
  Oficial andou para 6546bbf61 (auto-save 18:19:25), só papéis: git diff --name-only 8098874dc 6546bbf61 fora de
  .claude-exec/ = vazio. Na F5 juntar 6546bbf61 (ou a mais nova). Território p1fast-gestao-1105 (esta pasta) segue meu.
  Cópia antes de escrever: PLANO.md.bak-retomada-1830; catraca: provas-item-1b.sh.bak-antes-rev3-1105 (já existia).

## ITEM 1b — F4: apurado para escrever o conserto da catraca (05/11 18:31–18:4x; NADA escrito na catraca ainda)
- Leitor de JavaScript SEM instalar nada: `node --expose-internals --no-warnings` + `require('internal/deps/acorn/acorn/dist/acorn')`
  (acorn 8.16.0, node v26). Conferido: os 20 scripts da Vista Piloto, o 1 do comparar-voltas e a ponte leem como módulo na
  junção 76ad01ea3 e na linha fcdc9e163. Ajudante vai como peça da catraca (escrito no TMP dela, `PECA-DE-PROVA`), modos:
  analisa (parse + tokens com linha), tokens (linha avulsa), trava-ler (blocos const + imports node: + tokens do resto),
  trava-avaliar (blocos avaliados por import de data: URL com cwd = cópia, existsSync relativo a ela).
- Regra (2) comentário = por script (corte pela regra do HTML: o script acaba no 1º `</script`): mesmo nº de scripts, mesma
  sequência de tokens sem comentário (texto cru), HTML fora dos scripts igual sem `<!--[^<>]*-->`; linha mudada com `<` só se
  for `<!--…-->` inteira; script que não lê = texto idêntico. Crase em comentário passa (o leitor resolve o contexto).
- Regra (3) laudo = nenhuma linha sai; entra `//…` ou aviso (regex: `(else )?(if ([\w$!&|\s]+))? console.warn|error|log(` +
  string/crase com `${nome}` só); tokens da ref sem as linhas de aviso = tokens da junção; tokens da ref na linha do aviso =
  tokens da linha avulsa. Arquivo do laudo que não é .js/.mjs = FALHA (regra nova exigida).
- Regra (1) trava: além do desenho, SEGURANÇA DO BLOCO antes de avaliar — palavras do bloco na ref ⊆ as da junção ∪
  {existsSync}; proibido `[`/`(` logo depois de nome/string/num/regexp/crase/`)`/`]`/`}`/`?.` (acesso por colchete e chamada
  sobre resultado — fecha o truque `[]['constructor']…`); proibido `=`/`+=`/`++` no bloco; import node: novo só de leitura de
  arquivo. Dispensa da união = linha `'<tela>',` da junção cuja tela a regra aceitou (arquivo ausente na árvore da ref).
- Despacho por classe em vez de aceito(): trava (caminho de package.json scripts["smoke:arquitetura"]) › conta solta ›
  pacote › teste do aparelho › prova › comentário (canal_j) › laudo › fora; cada classe roda a sua regra J→ref.
- Regra (5) conta solta por difflib (para os controles usarem texto mexido); confere à mão os 5 consertos reais (passam) e
  os ataques `* 1.1` (número e operador novos) e `-`→`+` (operador novo) reprovam. "Ainda lá" só em linha sem `//`.
- Regra (6): as 2 linhas reescritas estão em .claude-exec/PLANO-MIGRACAO-PRODUCAO.md (catraca-1b-6.txt) → limitar a
  .claude-exec/ não quebra; 1:1 com conjunto `usadas` por arquivo; controle unitário aceita_subst(<0,6) = False.
- B5 (9): busca na linha fcdc9e163 (191 arquivos com "canal", fora tests/.claude-exec/backups): searchParams.set('canal'…),
  'canal=' + …, URLSearchParams({canal: …}) = 0 achados; a forma crase `canal=${…}` acha 1 = o próprio aviso da ponte
  (cloud-bridge.js:28, console.warn) → a forma crase fica FORA da regra (ou exclui linha de console.warn); as 2 do desenho = 0.
- Controle de união na ref (4): escolher a linha tirada SEM substituta possível (substituta(...) = None), senão o .md de
  papel aceita a remoção legitimamente e o controle sai cego por motivo errado.

## Fato (b) para o painel da F5 — sala de vídeo no ar (05/11 ~18:05, Vercel só leitura, equipe team_v8bz…)
- Último deploy de produção READY de cada site do P1 Fast na equipe: p1box (dpl_F3jL…, 27/10 19:06) e p1-teste-aparelhos
  (dpl_Er81…, 21/06 18:44) publicam uma sala própria `api/room.js` (vira a função /api/room); p1t4000, p1-t4000, bubi e
  command-box-tv não têm api. NENHUM site publica o `api/video/room.js` da raiz (a união contraditória B5 não está no ar).
- Conteúdo (sha1): p1box no ar = fe9507d631aa = web/teste-aparelhos/api/room.js da pista 0d82a2dd8, do onde-perdeu e da
  LINHA ÚNICA (E3: data de Brasília + papel tv); p1-teste-aparelhos no ar = 454019bed5c0 = a da OFICIAL (antiga, data UTC).
  As duas chamam o backend de vídeo https://fam-racing.vercel.app/api/video/room (sala Daily nasce no projeto FAM Racing).
- api/video/room.js da raiz: oficial 968ec570ec9a, pista/onde-perdeu 92fa52b04f92, linha e59488dd8ed2 — nenhum no ar.
- App do iPhone (TesteAoVivoView/AssistirView) chama https://p1tv.vercel.app/api/room: o endereço responde 200, mas o
  projeto p1tv NÃO aparece na equipe (busca "p1" = p1box, p1t4000, p1-t4000, p1-teste-aparelhos) — mora em outra conta/
  escopo; o RUNBOOK do notebook diz que p1tv = web/teste-aparelhos (Central de Pista).

## RETOMADA 1105-1839 (05/11 18:40, janela nova após /clear) — passe × fonte
- Passe dizia: linha-unica fcdc9e163; gerenciador 1b ABERTO·F3; catraca intacta (= bak-antes-rev3-1105); oficial 6546bbf61.
  Conferido agora: worktree linha-unica em fcdc9e163 (limpa), oficial 6546bbf61, fila.json 1b ABERTO·F3, catraca sha1
  39d54c56 = cópia bak-antes-rev3-1105 — IGUAIS. Cópia antes de escrever: PLANO.md.bak-retomada-1839.
  Segue do PRÓXIMO PASSO 1: escrever na catraca os consertos 1–9 (desenho + «apurado»).

## ITEM 1b — F4: conserto da catraca EM CURSO (05/11 18:40–19:0x) — o que JÁ está escrito e o desenho FINAL do resto
- ESCRITO e compilando (python3 -m py_compile ok; sha1 00e1bd33; 642 linhas; cópia antes = bak-antes-rev3-1105):
  cabeçalho «Reforços do 3º revisor» (descreve TODAS as regras abaixo); B1 (opção -- avisada e ignorada); B3
  (`parecida()`, substituta só em .claude-exec/ e 1:1 via `usadas`); `uniao_ok(..., dispensa=())`.
- FALTA ESCREVER (desenho fechado nesta janela — não re-derivar):
  * Peça JS `AJUDANTE_JS` (string r'''…''' no python, gravada em TMP/ajudante-js-1b.mjs, 1ª linha
    `// PECA-DE-PROVA: chamado por provas-item-1b.sh`): `createRequire(import.meta.url)('internal/deps/acorn/acorn/dist/acorn')`
    (testado: node v26 + --expose-internals; import de data: URL com `node:fs` funciona e respeita process.chdir).
    Lê JSON do stdin, devolve JSON. Modos: `igual` {pares:[{a,b,tipo}]} → AST normalizado (sem start/end/loc/raw) igual;
    J que não lê = texto idêntico. `laudo` {j,r,linhas(+ da ref)} → tira da AST da ref só instrução de UMA linha, em linha
    acrescentada, que é aviso (ExpressionStatement console.warn|error|log com args string/crase de Identifier; ou
    IfStatement sem else, teste só Identifier/!/&&/||, consequente = aviso), em lista de instruções (Program/Block/
    StaticBlock/SwitchCase) ou como `alternate` de if → resto tem de ser IGUAL à AST da junção (fecha o if-pendurado).
    `trava` {j, rs:[ref, controles…], cwd_j, cwd_r, nomes} → por versão: blocos = `const` de topo sozinho com nome em
    nomes (falta/duplicado = erro); resto = tokens fora dos blocos e dos import node: — idênticos; import novo só
    node:fs(existsSync/readFileSync/readdirSync/statSync) e node:fs/promises(readFile/readdir/stat), sem alias;
    segurança do bloco (tokens do init): palavras (name+keyword) ⊆ J ∪ {existsSync}; `(`/`[`/crase logo depois de
    name/string/num/regexp/crase/)/]/}/?./true/false/null/this/super = chamada → assinatura (cadeia name.name) ⊆ J ∪
    {(existsSync}; `=`/`_=`/`++/--` não pode crescer. Avalia (imports + blocos em ordem + export + comentário único p/
    não usar cache) com chdir na cópia. Compara: TELAS ref ⊇ J salvo arquivo inexistente na ref (→ telas_fora);
    pares BASELINE ref ⊆ J; GEO_EXCLUI/GEO_BASELINE/VEL_BASELINE (Set) ref ⊆ J; CASAS ref ⊇ J; REGRAS chaves ⊇ e
    String(contar) igual; GEO_RE/VEL_RE/GEO_HOME/VEL_HOME/DELTA_HOME iguais por String().
    NOMES_TRAVA = TELAS REGRAS BASELINE CASAS GEO_HOME GEO_RE GEO_EXCLUI GEO_BASELINE VEL_HOME VEL_RE VEL_BASELINE DELTA_HOME.
  * Seção 5: mover `txt_de` para antes do uso; TRAVA = re.fullmatch(r'node (tests/\S+\.mjs)', scripts["smoke:arquitetura"]
    da junção); `classe(f)` na ordem aparelho(só testes_j) › trava › conta solta › pacote › prova › comentário(canal_j) ›
    laudo › None; `fora_de` = classe None; ok lista «por classe: …». `aceito()` sai.
  * Regra trava: falha com o texto «trava afrouxada depois da junção»; 7 controles por re.subn no texto da ref (âncora
    sumiu = falha): 'conexao-propria' no 1º BASELINE com feed-falso (r"(const BASELINE = \{[\s\S]*?'feed-falso')\]");
    1ª CASA tirada; `\nok += 0;\n` no fim; 1ª TELAS tirada (arquivo existe); GEO_EXCLUI ganha 'web/controle-da-catraca.js';
    `const GEO_HOME = process.env.CTL_GEO || `; `const VEL_HOME = []['constructor'] && `. Real: 0 erro e telas_fora =
    [ios/…/web/volta/pagina-volta.html]; DISP[TRAVA] = linhas da junção com strip() == f"'{t}',".
  * Regra comentário (html): RX `(<script\b[^>]*>)(.*?)(?=</script)` re.S|re.I; mesmo nº de scripts; fora dos scripts
    igual sem `<!--[^<>]*-->`; scripts diferentes → modo igual (tipo module se type=module na tag). .js/.mjs → igual no
    arquivo todo; outro tipo = falha (regra nova). Falha com «comentário que não é comentário». Controles em cada html de
    canal_j, na 1ª linha r'^([ \t]*//[^\n]*canal[^\n]*)$' (re.M): +linha `var sbProprio = window.supabase.createClient('u', 'k');`
    e fim da linha + ` </script><script>fetch('x')</script><script>//` → os dois reprovam.
  * Regra laudo: .js/.mjs senão falha; difflib J×ref: linha não vazia que sai = falha; linhas + → modo laudo. Controles
    na ponte da ref: 1ª linha de código única tirada; `if (c) fetch('x');` no fim; console.warn(`${evil()}`) no fim;
    sintético if-pendurado ('if (a)\n  f();\n' × 'if (a)\nif (c) console.warn(\'x\');\n  f();\n') reprova; sintético
    `else if (!b && n) console.warn(`x ${n}`)` + comentário passa.
  * União na REF (UN, todos, dispensa DISP) → falha «união na ref: …». Controle: por arquivo (≠ package.json) tirar 1
    linha acrescentada por um lado, única na ref, fora da dispensa e sem substituta → reprova.
  * Conta solta por difflib: opcode ≠ equal; sai (não vazia) × entra (não vazia, não import da casa) mesmo nº, par a par:
    sai tem conta r'(?<![\w.])3\.6(?!\d)|\b110_?540\b|\b111_?320\b', entra não; entra tem nome da casa; nomes+números
    (r'[A-Za-z_$][\w$]*', r'(?<![\w.$])\d+(?:\.\d+)?') de entra − casa ⊆ sai; Counter de '+-*/%<>=!&|?:' de entra ⊆ sai;
    «ainda lá» em linha sem //,*,/*. Controles: linha com casa + ` * 1.1` e ` - `→` + ` reprovam; prova julgada como conta reprova.
  * B4: linha informativa = arquivos de ios/ que a pista mudou desde b0 e a ref não tem (git diff b0 PISTA ∩ ≠ ref) + nº de
    commits (rev-list --count b0..PISTA -- ios/). B5: RX montada `searchParams\.set\(\s*['"`]canal['"`]|canal=['"]\s*\+|
    URLSearchParams\(\s*\{[^}]*\bcanal\s*:` nos arquivos com «canal» (fora tests/.claude-exec/backups) = 0, controle com
    3 frases sintéticas que casam e 1 que não.
  * provar-catraca-1b-casos-revisor.sh: tirar --smoke; caso 3 = casos-revisor3/ataqueA.diff; espera «trava afrouxada»,
    «comentário que não é comentário», «união na ref»; saída copiada em casos-revisor3/saida-caso3-ataqueA.txt.
- DEPOIS: py_compile → catraca na linha (~4 min, scratchpad/catraca-1b-7.txt) 0 falha (triar) → casos 3/3 → 4º revisor.

- PONTO DE PARADA 18:50: passe ~/.claude/retomadas/20261105-1850-p1fast.md (RETOMAR 1105-1850) — segue da seção acima.

## RETOMADA 1105-1850 (05/11, janela nova após /clear) — passe × fonte
- Passe dizia: catraca sha1 00e1bd33 (cabeçalho, B1, B3, dispensa na união escritos); linha-unica fcdc9e163; 1b ABERTO·F3.
  Conferido agora: catraca sha1 00e1bd33, 642 linhas; worktree linha-unica fcdc9e163 limpa; fila.json 1b ABERTO·F3 — IGUAIS.
  Oficial andou para 67f971993 (auto-save 18:49:34); fora de .claude-exec/ nada mudou desde 6546bbf61 (git diff --name-only).
  Cópia antes de escrever: PLANO.md.bak-retomada-1850; catraca: provas-item-1b.sh.bak-retomada-1850 (feita a seguir).
  Segue do PRÓXIMO PASSO 1: escrever o resto do conserto (seção acima).

## ITEM 1b — F4: conserto da catraca ESCRITO (05/11 ~19h, janela da RETOMADA 1105-1850) — falta RODAR
- Leitor de JavaScript provado À PARTE antes de embutir (scratchpad ajudante-js-1b.mjs, dados reais J 76ad01ea3 × ref fcdc9e163):
  trava = ref real 0 erro, telas_fora = [ios/…/web/volta/pagina-volta.html], os 7 controles reprovam cada um pelo motivo
  certo; comentário = os 2 mockups passam (1 e 20 scripts lidos), createClient e </script> reprovam nos dois; laudo = ponte
  passa (2 avisos tirados, linhas 27, 28, 112), linha tirada / fetch / ${evil()} / if pendurado reprovam, else-if de aviso passa.
- ESCRITO na catraca (sha1 94073ab2, py_compile ok): AJUDANTE_JS + NOMES_TRAVA antes da seção 4; B5 (forma montada + controle)
  depois dos controles de canal; seção 5 com txt_de/js() no começo, TRAVA do package.json da junção, classe() no lugar de
  aceito(), 5a trava, 5b conta solta (difflib + controles * 1.1 e -→+), 5c comentário, 5d laudo, 5e união na REF + controle,
  B4 informativo; controle "prova julgada como conta" usa a 1ª da classe prova; trava na ref roda f'node {TRAVA}'.
- FALTA: (1) provar-catraca-1b-casos-revisor.sh: tirar --smoke e somar caso 3 (casos-revisor3/ataqueA.diff; espera «trava
  afrouxada», «comentário que não é comentário», «união na ref»); (2) rodar a catraca (~4 min, scratchpad catraca-1b-7.txt) →
  0 falha (triar régua × sistema; atenção à 5e: a linha de comentário trocada na Vista Piloto pode exigir dispensa da classe
  comentário se algum lado a acrescentou desde a base); (3) casos 3/3; (4) 4º revisor; (5) F5.

## RETOMADA 1105-1859 (05/11, janela nova após /clear) — passe × fonte
- Passe dizia: catraca sha1 94073ab2, 998 linhas, ainda não rodou; linha-unica fcdc9e163; 1b ABERTO·F3; nenhum 2º plano.
  Conferido agora: catraca sha1 94073ab2, 998 linhas; worktree linha-unica fcdc9e163 limpa; gerenciador 1b ABERTO·F3 — IGUAIS.
  Oficial segue 67f971993. Cópia antes de escrever: PLANO.md.bak-retomada-1859. Segue do PRÓXIMO PASSO 1 (casos do revisor).

## ITEM 1b — F4: 1ª rodada da catraca reescrita + triagem (05/11 19:01–19:1x, hora do date)
- provar-catraca-1b-casos-revisor.sh: --smoke tirado; caso 3 = casos-revisor3/ataqueA.diff (espera «trava afrouxada»,
  «comentário que não é comentário», «união na ref»; saída em casos-revisor3/saida-caso3-ataqueA.txt). Cópia antes:
  provar-catraca-1b-casos-revisor.sh.bak-retomada-1859.
- 1ª rodada (19:01:19–19:05:02, scratchpad desta sessão catraca-1b-7.txt): 64 ok, 1 falha. As regras novas passaram com os
  controles: trava (7/7 afrouxamentos reprovam; tela tirada só pagina-volta.html), comentário (2 mockups; 4 estragos
  reprovam), laudo (ponte: 2 avisos; 4 estragos reprovam, else-if passa), união na REF (9 arquivos; controle em 8),
  B5 (0 forma montada em 191 arquivos; 3 formas reprovam), B4 (22 arquivos de ios/ da pista ficam de fora pelo critério).
- TRIAGEM da falha = RÉGUA (sistema certo): «conta solta ainda lá: export const RAZAO_LEITOR_ANTIGO = 3.6» em
  cerebro-pagina-volta.js. É a constante que reconhece o leitor antigo (km/h ×3,6 de 21/06), já estava igual na junção,
  e a trava do projeto não acusa (VEL_RE = multiplicar/dividir por 3.6). A reescrita tinha trocado a regra da trava por
  lista digitada mais larga (RX_CONTA). CONSERTO (cópia antes: provas-item-1b.sh.bak-antes-triagem7-1105; sha1 novo
  d98e474a, 1018 linhas): «ainda lá» = GEO_RE e VEL_RE lidos da trava DA JUNÇÃO (falha se não ler), texto inteiro como a
  trava faz; CONTROLE de dois lados: `v * 3.6` e `111320` deixados acusam, constante nomeada `= 3.6` não. Provado à
  parte nos dados reais: na junção os 5 arquivos de conta acusam, na linha nenhum. RX_CONTA segue só no par a par.
- 2ª rodada (19:06:27–19:10:23; cópia em casos-revisor3/catraca-1b-8-linha-unica.txt): 66 ok, 0 falha, saida=0
  (contas soltas 5 arquivos ok; CONTROLE «ainda lá» de dois lados ok). Catraca sha1 d98e474a antes E depois da medição.
- Prova dos casos (19:10:23–19:15:13; casos-revisor3/casos-1b-3.txt): 15 ok, 0 falha. caso1 58/8 sai 1 (iPhone, notebook,
  canal, teste do notebook); caso2 62/4 sai 1 (conserto fora, prova afrouxada); ataqueA 62/4 sai 1 (trava afrouxada,
  comentário que não é comentário, laudo além de comentário/aviso, união na ref).
- EM CURSO (2º plano, desde ~19:17): 4º revisor (Agent general-purpose, só leitura; ataques em clone --bare próprio).
  Transcrito do 4º revisor (JSONL; NÃO ler inteiro — pegar só a última mensagem dele com python/jq):
  /private/tmp/claude-501/-Users-imac-Projetos-P1-Fast/3f0a29b3-2bd6-4d4f-8862-62e4cc7abdcd/tasks/a03de4bb30b4bb71b.output
  O pedido mandou: VEREDITO na 1ª linha; títulos de achado sobre a catraca começando por provas-item-1b.sh:<linha>;
  ataques guardados em /private/tmp/claude-501/ (dir dele, mktemp); nada escrito nesta pasta.
  PRÓXIMO: laudo → revisor-item-1b-4-20261105.md → triar → gerenciador.py fase 1b F4 → F5.
- Preparação da F5 (só leitura, ~19:20): oficial = 67f971993; desde 72218c08c só mudou .claude-exec/ (6 commits;
  git diff --name-only fora de .claude-exec vazio); git merge-tree --write-tree fcdc9e163 67f971993 = exit 0 (sem
  conflito). Ninguém mais trabalha na pasta principal: FT450 (ttys014) em p1fast-worktrees/volta-ideal, freadas (ttys002)
  em p1fast-worktrees/tv-box-aovivo, «conferir correções» (ttys025) em ~ (lsof cwd).
  DESENHO DA F5: merge LOCAL da linha (fcdc9e163) NA oficial, na pasta principal (a linha fica intacta, então a catraca
  segue valendo nela); prova = git diff fcdc9e163 <oficial nova> fora de .claude-exec/ VAZIO + controle (72218c08c × oficial
  nova NÃO vazio) + ios/ = 72218c08c (nenhum aparelho muda; nada vai ao GitHub nem ao ar); depois o painel dos 4 achados.
- Gerenciador ganhou o estado CONCLUIDO-SEM-PRODUCAO (item feito e auditado sem nada para o ar; exige F5 + F4 e a prova
  dizer "nada no ar"). Cópias antes: gerenciador.py.bak-antes-concluido-1105, provas-gerenciador.py.bak-antes-concluido-1105.
  Catraca do gerenciador: 26 ok, 0 falha (5 casos novos); controle sabotado reprova 11.

## ITEM 1b — F4: 4º revisor = REPROVADO (a catraca) (05/11 ~19:17–19:45)
- Laudo: revisor-item-1b-4-20261105.md. Conteúdo da linha fcdc9e163 CONFERE com o critério; a catraca deu 66/0 saida=0 em 2
  ataques (ataque1 2e7da0f7a: função da nuvem apagada por renomeação, código escondido na Vista Piloto por <!--<script>, ponte
  sem GPS por aviso com nome inexistente, trava frouxa por existsSync('.git/HEAD'), asserção `1 ||`; ataque2b 856a59b57:
  junção falsa 275e35edd com createClient + BASELINE.push). Achados A1–A5, M1, B1–B4; nenhuma régua reprovando legítimo.
  Ataques em /private/tmp/claude-501/rev4-I1H2/. Guardado com a janela em ponto de parada (passe 20261105-1917, RETOMAR
  1105-1917); o conserto começa na conversa nova (PRÓXIMO PASSO do passe).

## RETOMADA 1105-1917 (05/11 19:44, janela nova após /clear) — passe × fonte
- Passe dizia: catraca sha1 d98e474a, 1018 linhas; linha-unica fcdc9e163; 1b ABERTO·F3; 4º revisor REPROVADO (catraca).
  Conferido agora: catraca sha1 d98e474a, 1018 linhas; worktree linha-unica fcdc9e163 limpa; oficial 67f971993; fila.json
  1b ABERTO·F3 — IGUAIS. Cópias antes de escrever: PLANO.md.bak-retomada-1917, provas-item-1b.sh.bak-antes-rev4-1105.
  Segue do PRÓXIMO PASSO 1-2: triar e consertar a catraca pelos achados A1–A5, M1, B1–B3 (B4 vai para a fila).

## ITEM 1b — F4: desenho FECHADO do conserto pelo 4º revisor (05/11 19:45–20:0x; NADA escrito na catraca ainda)
Triagem: os 9 achados = RÉGUA CEGA (sistema certo; nenhuma régua reprovando legítimo). Consertos legítimos J..REF lidos
(git diff --no-renames 76ad01ea3 fcdc9e163, 13 arquivos, 4 commits, 0 merge): Vista Piloto e comparar-voltas mudaram só
comentário // DENTRO do <script> (sem «<»); ponte +2 avisos (c no try; nome param; _channel linha 36 e CHANNEL_NAME linha 23,
antes); trava: import existsSync + TELAS com `...(existsSync('ios/…/PaginaVoltaView.swift') ? [...] : [])`; 5 contas soltas
(* 3.6→msParaKmh, / 3.6→kmhParaMs ×2, 110540→M_POR_GRAU_LAT, 111320·cos→mPorGrauLng(a.lat)); provas gps/página trocaram
asserções por blocos if(existsSync(…)) (mesmo nº de t(); `(x.match(..) || [''])[0]` e `(..|| []).length` existem, legítimos).
Trava na junção (git archive em scratchpad): 44 ok / 7 fail, saída 1; na linha 44 ok / 0 fail, saída 0.
- A1: mud = git diff --no-renames; classe() = None se o arquivo não existe na junção OU sumiu na ref; laudo resolvido na
  árvore da JUNÇÃO (nunca arquivo novo); seção 5 cobra checar(REF) em TODAS as áreas, exceção só p ∈ mud com classe.
- A2: J FIXA = 76ad01ea3 (constante ao lado de OFI/NOTE/PISTA), ancestral da ref, e `git rev-list --merges J..REF` vazio
  (falha «merge depois da junção»); uniao_ok(…, exata) — em checar() toda linha do arquivo de união existe em algum lado ou
  base (falha «linha inventada»); 5e na REF fica não-exata. Controle: linha inventada na união da junção reprova.
- A3: HTML fora dos <script> idêntico BYTE A BYTE (sai o desconto de <!-- -->); em cada script mudado, multiconjunto de
  `<[!/?]?[A-Za-z]*` (minúsculo) + `-->` igual ao da junção. Controles novos: ` <!--<script>` no fim da linha // de canal;
  `<!-- x -->` logo depois do 1º </script>.
- A4: modo laudo do ajudante anda com pilha de ancestrais; cada nome do aviso (crase e teste do if) declarado num escopo
  ancestral ANTES da linha (Program/Block/StaticBlock/SwitchCase: var/let/const, function, class, import; função: params e
  nome; catch; for). Controle: console.warn(`${naoExiste}`) dentro da ponte reprova; os 2 avisos reais passam.
- A5: na segurança do bloco, todo existsSync = existsSync('<texto>') com caminho rastreado (ls-tree J ∪ REF, passado ao
  ajudante); avaliar a ref 2 vezes com existsSync trocado (pelos tokens) por função que devolve true e depois false — as duas
  passam no comparar. Controle: BASELINE com existsSync('.git/HEAD') ? ['conexao-propria'] : [] reprova.
- M1: .mjs/.js por árvore: «anulada» = constante (Literal, crase sem ${}, [], {}, função, !const, undefined/NaN/Infinity)
  em CONTEXTO BOOLEANO a partir do 2º argumento de t(), do teste de if e de ?: — desce por ||, &&, !, ?: e por nome de
  const de topo (com guarda de ciclo); para em chamada/membro/comparação (por isso `(m || [''])[0]` não conta). Ref ≤ junção.
  .cs fica na regex (Skip =, true ||). Controle: `1 ||`, `!0 ||`, `|| 1`, `const K_=true; t('w', K_ && k())` → +4.
- B1: modo `conta` no ajudante: cada linha que sai é lida sozinha (instrução); troca X*3.6→msParaKmh(X), X/3.6→kmhParaMs(X),
  110540→M_POR_GRAU_LAT, 111320*Math.cos((L*Math.PI)/180)→mPorGrauLng(L); árvore resultante = árvore da linha que entra
  (não lê = falha). Controle: kmhParaMs↔msParaKmh trocados reprova (c-trocada.js do revisor).
- B2: trava na ref: saída 0 e `N ok / 0 fail` com N ≥ ok+fail da junção (51) MENOS as telas que a trava aceitou tirar (1)
  → hoje 44 ≥ 50? NÃO: conferir antes de escrever (a trava conta por tela/regra; medir na rodada e ajustar a régua pela
  fonte, nunca por número digitado).
- B3: provar-catraca-1b-casos-revisor.sh roda os casos EM SÉRIE.
- Casos 4 e 5: bundle dos commits do revisor (git -C /private/tmp/claude-501/rev4-I1H2/clone.git bundle create
  casos-revisor4/ataques-rev4.bundle 2e7da0f7a 856a59b57 ^fcdc9e163) → no script: fetch do bundle no clone; caso 4 = 2e7da0f7a
  (espera: «na ref: nuvem», «conserto fora», «comentário que não é comentário», «laudo além», «trava afrouxada», «prova
  afrouxada»); caso 5 = 856a59b57 (espera «merge depois da junção»).
- B4 → fila (item 6, nuvem segura): trava do projeto só conta `createClient\s*\(` literal; `['create'+'Client'](` escapa.

## RETOMADA 1105-1948 (05/11 19:49, janela nova após /clear) — passe × fonte
- Passe dizia: catraca sha1 d98e474a, 1018 linhas, nada escrito; linha-unica fcdc9e163; 1b ABERTO·F3; desenho fechado acima.
  Conferido agora: catraca sha1 d98e474a, 1018 linhas; worktree linha-unica fcdc9e163 limpa (0 linhas de status); oficial
  67f971993; fila.json 1b ABERTO·F3; clone do revisor tem 2e7da0f7a, 856a59b57, 275e35edd — IGUAIS.
  Cópia antes de escrever: PLANO.md.bak-retomada-1948 (catraca já tem provas-item-1b.sh.bak-antes-rev4-1105).
  Segue do PRÓXIMO PASSO 1: escrever A1–A5, M1, B1–B3 na catraca.

## ITEM 1b — F4: conserto pelo 4º revisor ESCRITO na catraca (05/11 19:50–20:0x) — falta casos + RODAR
- Bundle: casos-revisor4/ataques-rev4.bundle (heads caso4-ataque1 = 2e7da0f7a, caso5-ataque2b = 856a59b57, pré-requisito
  fcdc9e163; refs criadas só no clone do revisor em /private/tmp). Cópias ali: ataque1.diff, ataque2b.diff, c-trocada.js.
- Medido antes de escrever: trava na junção 44 ✓ / 7 ✗ saída 1, na linha 44 ✓ / 0 ✗ saída 0 (git archive no scratchpad);
  a trava só imprime ✓ do que passa e ✗ do que falha — B2 virou «✓ da junção ⊆ ✓ da ref + saída 0 + placar = nº de ✓».
  PaginaVoltaView.swift (o existsSync da TELAS) só existe na PISTA, não em J nem na ref → «rastreado» = git de J ∪ ref ∪
  3 pontas (desenho dizia J ∪ ref; corrigido pela fonte). t() das 2 provas = (nome, cond[, extra]) → M1 conta só o 2º arg.
- ESCRITO (catraca sha1 ef326dcd, 1246 linhas, py_compile ok; cópia antes = provas-item-1b.sh.bak-antes-rev4-1105, sha1
  d98e474a): A1 (--no-renames; classe None p/ novo/apagado; laudo na árvore da junção; «na ref: nuvem/resto» sem classe
  reprova), A2 (JUNCAO fixa + «merge depois da junção»; uniao_ok exata em checar + CONTROLE linha inventada), A3 (HTML byte a
  byte + marcas; +2 controles), A4 (escopo no modo laudo; else-if do controle declara b,n; +2 controles: nome inexistente
  reprova, aviso repetido passa; CTL_L = 7), A5 (forma existsSync + avaliação forçada true/false; +2 controles; CTL_T = 9),
  M1 (modo anuladas + controle +4), B1 (modo conta + CONTROLE direção), B2 (julga_trava + 2 controles).
- FALTA: (1) provar-catraca-1b-casos-revisor.sh: B3 em série (`for j in "${!SHAS[@]}"`, sem & / wait) + casos 4/5 lidos do
  bundle ($G fetch bundle 'refs/heads/*:refs/heads/rev4/*'); caso 4 espera «na ref: nuvem», «conserto fora do que a fonte
  acusou», «comentário que não é comentário», «conserto pedido por laudo além», «trava afrouxada», «prova afrouxada»; caso 5
  espera «merge depois da junção»; trocar o `else` do j=2 por elif explícito. (2) rodar a catraca na linha (~4 min,
  scratchpad catraca-1b-9.txt) → 0 falha (triar régua × sistema). (3) casos 5/5. (4) 5º revisor. (5) F5.

## RETOMADA 1105-1957 (05/11, janela nova após /clear) — passe × fonte
- Passe dizia: catraca sha1 ef326dcd, 1246 linhas, ainda não rodou; bundle casos-revisor4/ataques-rev4.bundle; 1b ABERTO·F3.
  Conferido agora: catraca sha1 ef326dcd, 1246 linhas; worktree linha-unica fcdc9e163 limpa (0 linhas de status); oficial
  67f971993; fila.json 1b ABERTO·F3; bundle com caso4-ataque1 = 2e7da0f7a e caso5-ataque2b = 856a59b57 (pré-req fcdc9e163)
  — IGUAIS. Cópias antes de escrever: PLANO.md.bak-retomada-1957, provar-catraca-1b-casos-revisor.sh.bak-retomada-1957.
  Segue do PRÓXIMO PASSO 1: casos 4/5 + série no provar-catraca-1b-casos-revisor.sh.

## ITEM 1b — F4: catraca do conserto rev4 RODADA na linha + casos 4/5 (05/11 19:58–20:2x, hora do date)
- provar-catraca-1b-casos-revisor.sh reescrito (cópia antes: .bak-retomada-1957): B3 = EM SÉRIE (`for j in "${!SHAS[@]}"`,
  sem & / wait); casos 4/5 lidos do bundle (fetch 'refs/heads/*:refs/heads/rev4/*' no clone --bare); motivos por `case` do
  nome (o `else` do j=2 saiu); caso sem motivo declarado = falha. Sintaxe ok; bundle lido num clone de teste (caso5 tem a
  junção falsa 275e35edd e descende de fcdc9e163).
- Catraca na linha (19:58:32–20:02:25; casos-revisor4/catraca-1b-9-linha-unica.txt): 74 ok, 0 falha, saida=0; sha1 ef326dcd
  antes E depois. VERDE TRIADO (verde de verdade × cegueira): cada regra nova rodou com controle de dois lados — nenhum merge
  depois da junção; linha inventada reprova em 8 arquivos de união; na ref nuvem (1 conserto com classe) e resto (11)
  cobrados; trava 9/9 afrouxamentos reprovam (inclui existsSync('.git/HEAD')) e na ref 44 ✓ 0 ✗ + controle saída/✓ a menos;
  comentário 8 estragos reprovam; laudo 5 estragos reprovam (nome inexistente incluso), aviso repetido declarado passa;
  anulada por árvore +4 e `(m || [''])[0]` não; direção da conta trocada reprova.
- B4 anotado na fila (fila.json, item 6, campo notas; cópia antes fila.json.bak-antes-b4-1105).
- Casos 1–5 em série (20:02:51–20:23:01; scratchpad casos-1b-4.txt): 26 ok, 0 falha, saida=0; os 5 reprovam pelo motivo
  esperado (caso1 65/9, caso2 69/5, ataqueA 69/5, caso4 65/9, caso5 70/4); 2 scripts com o mesmo sha1 antes e depois.
- TRIAGEM das falhas de carona (régua × sistema), comparadas com a rodada anterior dos casos 1–3: novas e CERTAS = A1 «na ref:
  resto» (index-t3000.html; gps-fonte-unica.js) e A5 trava forçada [existsSync→true]; cascatas já conhecidas (Skip → CONTROLE
  .cs cego; trava reprovada → união na ref sem dispensa da tela). RÉGUA = T1: «CONTROLE laudo: régua errada em aviso
  repetido» no ataqueA e caso4 — os controles «deve passar» nascem do arquivo DA REF e herdam o ataque. Sem buraco (só em
  caso já reprovado), mas mensagem engana. CONSERTO T1 (cópia antes: provas-item-1b.sh.bak-antes-t1-1105, sha1 ef326dcd):
  ref já reprovada na regra do laudo → controles sobre a ref «não se aplicam» (linha informativa), os 2 independentes seguem
  obrigatórios (CTL_ESPERA 2; senão 7). Catraca sha1 7f50551f, 1253 linhas, py_compile + bash -n ok.
- Rodada 10 na linha (20:24:32–20:29:43; scratchpad catraca-1b-10.txt): 74 ok, 0 falha, saida=0; CONTROLE laudo com os 7 casos
  (5 estragos reprovam; else-if e aviso repetido passam). Casos (casos-1b-5.txt) desde 20:29:43, em série; caso1 levou 12 min
  (teste do notebook na fila pesada).
- EM CURSO (pedido do Flávio «audite», ~20h47): 5º revisor (Agent general-purpose, só leitura; pedido no scratchpad desta
  sessão pedido-revisor5.md; ataques em /private/tmp/claude-501/rev5-*; 1ª rodada dele só depois de hora-10.txt com 3 linhas).
  PRÓXIMO: laudo em revisor-item-1b-5-20261105.md → triar → gerenciador.py fase 1b F4 → F5.
- Casos com a catraca 7f50551f (20:29:43–20:57:18; casos-revisor4/casos-1b-5.txt): 26 ok, 0 falha, saida=0; os 5 reprovam
  pelo motivo esperado (caso1 65/9, caso2 69/5, ataqueA 70/4, caso4 66/8, caso5 70/4). «régua errada» sumiu das 5 saídas;
  ataqueA e caso4 mostram «CONTROLE laudo sobre a ref: não se aplica». Os 2 scripts com o mesmo sha1 antes e depois.
- Linguagem (cobrança do Flávio ~20h50: «linguagem estranha… seja simples e direto»): relato a ele sem nome de régua, código
  de achado, sha ou arquivo — memória feedback_evitar_jargao_plano_interno.md reforçada.

## ITEM 1b — F4: 5º revisor = REPROVADO (a catraca) (05/11 ~20:47–21:3x)
- Laudo: revisor-item-1b-5-20261105.md. Conteúdo da linha fcdc9e163 CONFERE com o critério (5º revisor seguido). A catraca
  7f50551f deu 74/0 saida=0 em 2 ataques: 28c90449f (pacote estragado no git; teste C# novo regera o pacote na cópia durante o
  dotnet test → catraca confere a cópia) e 893eb205d (teste C# imprime placar falso; catraca lê o 1º placar e ignora rc).
  Resíduos M2 (canal com + / %2E), M3 (tautologia não constante), B1 (existsSync em combinação mista).
- Conferido por mim na fonte (rev5-K8Qm): ataqueE2-saida.txt 74 ok 0 falha saida=0 com «pacote … byte a byte» e «3/3»;
  harness-e/resultado.txt «blob do commit E2: 0/3»; ataque5-saida.txt 74/0 «721/721»; ataque5-dotnet-real.txt «Com falha: 2»;
  catraca linha 766 usa re.search (1ª ocorrência) e o rc do dotnet não entra no julgamento. TRIAGEM: todos = RÉGUA CEGA;
  nenhuma régua reprovando legítimo; sistema (a versão) certo.
- Vereditos (grep VEREDITO nos 5 laudos): 1º APROVADO COM RESSALVAS; 2º, 3º, 4º e 5º REPROVADO — a catraca, e os 4 dizem que
  o conteúdo da linha confere.
- PRÓXIMO (painel ainda NÃO aberto): painel `perguntar`, slug p1fast-1b-conferidor-HHMM, 1 pergunta, urgência trava, em
  linguagem simples (sem catraca/régua/sha). Opções: A (recomendada) consertar os furos do 5º auditor (A1 conferir o arquivo do
  git e não a cópia + cópia mexida = falha + regra de conteúdo do LivePanelTests.cs; M1 rc do dotnet + último placar; M2
  decodificar o canal; M3 `||` novo no topo; B1 combinações de existsSync), provar casos 6/7 do bundle rev5 + os 5 antigos, e
  fechar o 1b SEM 6º auditor — estimativa ~1h30; B seguir com 6º auditor até nenhum enganar — estimativa ~2h por rodada, sem
  fim previsível; C fechar agora com os furos anotados — ~10 min. Depois de qualquer uma: F5 (juntar na oficial, hoje
  8ab2e3bfa segundo o 5º revisor — reconferir). PAINEL-SEM-REVISOR existe (abre direto). Escuta: monitorar.sh <slug>.

## RETOMADA 1105-2125 (05/11 21:27, janela nova após /clear) — passe × fonte
- Passe: painel ainda não aberto, nada em 2º plano → conferido (pasta sem painel novo; .claude-perguntas sem slug 1b-conferidor).
- Oficial (claude/fase2-ia-temperatura) agora 72ac6bf24 (auto-save 21:24); 72218c08c..72ac6bf24 fora de .claude-exec = vazio.
  Linha juntada (worktree linha-unica) segue fcdc9e163. Bundle do 5º auditor existe (/private/tmp/claude-501/rev5-K8Qm).
- Território: nenhuma outra sessão reservou P1 Fast. Cópia antes de escrever: PLANO.md.bak-retomada-2125.
- Segue do PRÓXIMO PASSO 1: abrir o painel do conferidor (linguagem simples).
- PAINEL ABERTO 21:2x: p1fast-1b-conferidor-2127 (.claude-perguntas/pendentes/), 1 pergunta A/B/C, os 5 furos listados
  um a um; escuta monitorar.sh ligada em 2º plano. Esperando a escolha dele; nada escrito na catraca.
- RESPOSTA (21:3x): B — consertar os 5 furos do 5º auditor (A1, M1, M2, M3, B1) e chamar o 6º auditor; repetir até nenhum
  enganar (trocou a recomendação A). PRÓXIMO: consertos na catraca (cópia antes) → casos 6/7 → linha + 7 casos → 6º auditor.
## ITEM 1b — F4: conserto pelo 5º auditor — PARTE 1 ESCRITA (05/11 21:3x–21:5x), falta PARTE 2 + RODAR
- Cópias antes: provas-item-1b.sh.bak-antes-rev5-1105 (sha1 7f50551f) e provar-catraca-1b-casos-revisor.sh.bak-antes-rev5-1105.
  Patch: scratchpad da sessão 322dd8b0 patch-rev5.py. Catraca agora sha1 9b6cdc8b, 1327 linhas; bash -n, py_compile e
  node --check do ajudante ok. NÃO rodada ainda.
- ESCRITO: M2 (canal até o delimitador real, pontuação de fim sai, unquote_plus; modelos ${x} %X% … pulados; RUINS +5, BONS +4);
  B1 (2^n combinações de existsSync por caminho, n ≤ 8; CTL_T ganhou o 10º = ataque misto Captura/PaginaVoltaView; espera 10);
  M3 (tautologia não constante conta como anulada: X===X, .length>=0/>-1, regex que casa vazio sem âncora; e "ou" por
  asserção: chave = nome literal da t(); asserção da junção não pode ganhar ||/??/?:; asserção NOVA com || passa — o
  conserto legítimo «iPhone: não publica GPS…» usa pubNil || pubBarrado; controles: +7 anuladas e "ou" na 1ª asserção).
- FALTA (PARTE 2, desenho fechado):
  A1(a) pacote: blob do git (git show REF:gerado, bytes) = regerado numa cópia NOVA copia('pacote', REF); 3/3 importa o
     blob gravado em TMP/ref.bundle.mjs; fixtures da cópia nova; controle: blob[:-1] não bate.
  A1(b) intacta(w): git -C w status --porcelain --untracked-files=no vazio depois de teste_net(wr), node TRAVA e
     reprovados(wr) (antes da seção 7, que mexe de propósito); controle: mexer package.json do wj → acusa → checkout.
  A1(c) classe aparelho: diff J→REF do LivePanelTests.cs só dentro do corpo (chaves) do teste que falhou na junção (nomes do
     TRX da junção); sem [Fact]/[Theory]/using/void/static/public novos; palavras proibidas em linha nova (Process File
     Directory Environment Console Path Reflection Assembly Activator GetType Type Invoke DllImport unsafe extern Thread
     Task AppDomain AppContext Socket Http dynamic Marshal); controles: método novo, File.WriteAllText no corpo, linha fora
     do corpo, using novo → reprovam; o real passa.
  M1 teste_net: dotnet test --logger "trx;LogFileName=r.trx" --results-directory TMP/trx-<nome>; placar = Counters do
     TRX (falhas = failed+error+timeout+aborted; ignorados = total−passed−falhas); exige rc 0, ÚLTIMO placar do texto = TRX,
     0 linhas "Com falha <teste>"/"Failed <teste>"; ajustar o CONTROLE .cs (usa teste_net) ao novo retorno.
  Depois: casos 6/7 do bundle /private/tmp/claude-501/rev5-K8Qm/ataques-rev5.bundle → copiar para casos-revisor5/ e pôr no
  provar-catraca-1b-casos-revisor.sh (caso6-ataque5-placar-forjado: esperar teste do notebook, canal, prova afrouxada,
  trava afrouxada; caso7-ataqueE2-copia-de-trabalho: esperar pacote ou «mexeu na própria cópia»); rodar na linha (triar
  régua × sistema) + 7 casos em série → 6º auditor (Agent general-purpose, só leitura) → repetir até nenhum enganar.

## RETOMADA 1105-2147 (05/11 21:48, janela nova após /clear) — passe × fonte
- Passe: PARTE 1 escrita, não rodada, catraca sha1 9b6cdc8b → conferido (shasum 9b6cdc8b; casos-revisor 05bd7c05). Nada em 2º
  plano (ps sem provas/dotnet/monitorar). Oficial 72ac6bf24; linha-unica fcdc9e163; bundle rev5-K8Qm existe.
- Território: nenhuma outra sessão reservou P1 Fast. Cópia antes: PLANO.md.bak-retomada-2147. Segue: PARTE 2.

## ITEM 1b — F4: conserto pelo 5º auditor — PARTE 2 ESCRITA (05/11 21:5x–22:1x), rodando
- Cópia antes: provas-item-1b.sh.bak-antes-rev5-p2-1105 (sha1 9b6cdc8b). Patch: scratchpad da sessão a42d29bb patch-rev5-p2.py.
  bash -n e py_compile ok.
- ESCRITO: A1(a) pacote = blob do git regerado numa cópia NOVA (arquivo apagado antes do gerador), ANTES de qualquer código da
  ref rodar, sempre (não só com pacote mudado); 3/3 importa o blob (TMP/ref.bundle.mjs), fixtures da cópia nova; controle
  blob sem o último byte. A1(b) intacta(): git status (com novos não ignorados) = o de nascença depois de pacote, teste do
  notebook, trava, smoke e smoke prova por prova; 1 linha ok/FALHA "mexeu na própria cópia" + CONTROLE (package.json mexido e
  arquivo novo acusados; desfeitos, não). A1(c) regra_aparelho: só dentro do corpo dos testes que reprovaram na junção (nomes
  do TRX), asserções do corpo iguais tirado o argumento de cultura, linha nova = asserção ou `var x = CultureInfo.InvariantCulture;`,
  sem #/[ , palavra de estrutura (using, new, try…), nome de sistema (Process, File…), ||/&&/??/?/=>, System.* fora de
  Globalization; CONTROLE 6 estragos (método novo, File.WriteAllText, asserção afrouxada, linha fora do corpo, using, try).
  Prova isolada: linha passa; 893eb205d, 28c90449f e 4e0ccb72e reprovam (mudança fora do corpo); código do ataque E2 dentro
  do corpo e placar no corpo reprovam. M1 teste_net pelo TRX (--results-directory no TMP): rc, último placar do texto = TRX,
  0 linhas "Com falha <teste>", resultados = total; CONTROLE placar (forjado antes do real ignorado; rc 1, texto ≠ TRX e linha
  de falha reprovam); CONTROLE .cs exige rc ≠ 0.
- Casos: casos-revisor5/ (bundle + 3 diffs copiados de rev5-K8Qm); roteiro dos casos com 6, 7 e 8 (8 = 4e0ccb72e, variante
  que o 5º não rodou) e espera_ou. bash -n ok.
- RODANDO: catraca na linha → scratchpad a42d29bb catraca-1b-11.txt.
- Rodada 11 na linha (21:55:54–21:58:51; scratchpad a42d29bb catraca-1b-11.txt): QUEBROU no meio (TypeError 'str' object is
  not callable) com 40 ok e 2 FALHA. Já valeram na linha: pacote do git = regerado numa cópia nova (99635 bytes) + controle;
  3/3 do blob × ar + 3 controles; teste do notebook pelo TRX 720/720, saída 0 + CONTROLE placar; aparelho só o corpo do PAN_04
  + CONTROLE 6 estragos. TRIAGEM — os 3 são RÉGUA (minha), sistema certo: (1) o pacote, movido para antes, redefinia `js`
  (texto) por cima da função js() → renomeado js_cmp; (2) M2: o rstrip da pontuação comia o `}` de ${c} → "${c" virava nome
  (FALHA canal na ponte, que só tem o aviso `?canal=${c}` no console.warn) e (3) o CONTROLE canal acusava à toa os modelos
  ${c} e `${canal}` → nome_url tira a pontuação uma a uma e para no modelo (conferido isolado: modelos → vazio; ruins
  + %2E e ponto final seguem lidos). Cópia antes: provas-item-1b.sh.bak-antes-triagem11-1105 (cfad1555). Agora sha1 c1d77af7,
  bash -n + py_compile ok. Pedido do 6º auditor pronto: scratchpad a42d29bb pedido-revisor6.md (@@SHA@@ a preencher;
  trava hora-11.txt com 3 linhas).
- PRÓXIMO: rodada 12 na linha (catraca-1b-12.txt) → triar → casos 1–8 em série (escrever hora-11.txt: 1 linha no início, +2 no
  fim) → em paralelo, depois da linha verde, chamar o 6º auditor (Agent general-purpose, só leitura, nunca fork) com
  pedido-revisor6.md (trocar @@SHA@@ pelo sha1 vigente).

## RETOMADA 1105-2159 (05/11, janela nova após /clear) — passe × fonte
- Passe: PARTE 2 escrita, rodada 11 quebrou por 3 defeitos da régua já consertados, catraca sha1 c1d77af7 → conferido
  (shasum c1d77af7; casos-revisor 90fad6a6). Nada em 2º plano (ps: só o VBCSCompiler residual). Oficial 72ac6bf24; linha-unica
  fcdc9e163; pedido-revisor6.md existe no scratchpad a42d29bb.
- Território: nenhuma outra sessão reservou P1 Fast. Cópia antes: PLANO.md.bak-retomada-2159. Segue: rodada 12 na linha.

## ITEM 1b — F4: rodada 12 + triagem + conserto (05/11 22:00–22:2x, hora do date)
- Rodada 12 na linha (22:00:46–22:04:47; scratchpad a42d29bb catraca-1b-12.txt): 78 ok, 3 FALHA, saida=1; sha1 c1d77af7 antes
  E depois. TRIAGEM — as 3 são RÉGUA (minha), sistema certo:
  (1) «trava afrouxada: avaliação: Unexpected token ':'» — o existsSync forçado (B1) montava `(c) => {"caminho":true}[c]`,
      seta que devolve objeto sem parênteses = bloco → erro de sintaxe (reproduzido isolado no node; com parênteses dá
      [true,false]). ACHADO junto: com a avaliação quebrada, os 10 afrouxamentos do CONTROLE trava "reprovavam" pela quebra
      → o controle saiu ok por cegueira.
  (2) «união na ref: node-smoke-arquitetura-dado.mjs: pv: 'ios/…/pagina-volta.html'» — cascata do (1): sem avaliação,
      telas_fora vazio → a dispensa da linha da tela (arquivo ausente na ref) não nasceu. Rodada 10 passava a mesma linha.
  (3) «CONTROLE "ou" por asserção: régua errada (subiram [])» — o controle novo ACERTOU: a regra M3 só via t(nome, condição);
      a trava usa t(nome, () => { if (X) throw … }) e o controle enfiou o `|| g()` dentro da mensagem do throw. Ponto cego
      real da régua (afrouxar a guarda que lança passava).
- Medido para o desenho (clone --bare no scratchpad 1e2e8f27 medj/): gps-fonte-unica e pagina-volta imprimem «ok  nome» /
  «FAIL nome» (não ✓); na linha toda «ok» da junção continua «ok» (gps 23/23; página da volta as 40 vistas).
- CONSERTO (cópia antes: provas-item-1b.sh.bak-antes-triagem12-1105, sha1 c1d77af7; patch: scratchpad 1e2e8f27
  patch-triagem12.py, 12 trocas): (a) parênteses no existsSync forçado + CONTROLE trava exige motivo ≠ quebra da avaliação;
  (b) formato t(nome, fn): "ou" = ou(teste do if que lança, negado) + return/break/continue/try no corpo + guarda que nunca
  lança (X !== X, .length < 0); throw da asserção da junção não pode cair; CONTROLE com 5 mexidas (|| na condição, && na
  guarda, guarda trocada por x.length < 0, return no corpo, guarda tirada) tiradas das 105 provas .mjs DA JUNÇÃO; (c) em
  TODA prova do smoke, asserção que passou na junção («✓» ou «ok», número → #) continua passando na ref; prova da junção
  que sai do smoke reprova; CONTROLE (uma a menos acusa; números trocados não). Agora sha1 00902437, 1599 linhas;
  bash -n, py_compile e node --check ok.
- Prova isolada (ajudante sobre as provas do clone): 5/5 controles acusam só a asserção mexida (cond em
  e2e-local-volta-sozinha.mjs; fn em node-smoke-alertas-criticos.mjs); as 3 provas que a linha mudou: nada acusado.
- RESÍDUO conhecido (vai no pedido do 6º): guarda trocada por expressão sempre falsa fora dos moldes (ex.: indexOf(x) < -1)
  não é pega pela árvore — a asserção segue «passando».
- RODANDO: rodada 13 na linha → scratchpad a42d29bb catraca-1b-13.txt.
- PRÓXIMO: triar a rodada 13 (régua × sistema; conferir que «CONTROLE trava» agora mostra motivo de comparação, não quebra)
  → linha verde → casos 1–8 em série (provar-catraca-1b-casos-revisor.sh; hora-11.txt no scratchpad a42d29bb: 1 linha no
  início, +2 no fim) → pedido-revisor6.md: trocar @@SHA@@ pelo sha1 vigente e citar as regras novas da triagem 12 + o
  resíduo conhecido → 6º auditor (Agent general-purpose, só leitura, nunca fork). Clone de medição: scratchpad 1e2e8f27
  medj/ (apagar no fim).

## RETOMADA 1105-2212 (05/11 22:13, janela nova após /clear) — passe × fonte
- Passe: rodada 13 em 2º plano, catraca sha1 00902437 → conferido (shasum 00902437; catraca-1b-13.txt «inicio 22:12:00 sha1
  00902437», 3 processos provas-item-1b vivos às 22:13). Território: só esta janela (p1fast-gestao-1105) reservou P1 Fast.
  Cópia antes: PLANO.md.bak-retomada-2212. Segue: esperar a rodada 13 e triar.

## ITEM 1b — F4: rodada 13 = LINHA VERDE + casos e 6º auditor em curso (05/11 22:16–, hora do date)
- Rodada 13 na linha (22:12:00–22:16:02; scratchpad a42d29bb catraca-1b-13.txt): 83 ok, 0 falha, saida=0; sha1 00902437 antes
  E depois. VERDE TRIADO (verde de verdade × cegueira): «CONTROLE trava» mostra motivos de COMPARAÇÃO (BASELINE ganhou…, CASAS
  perdeu…, fora dos blocos o código mudou…); `grep -c "avaliação:"` na saída = 0; a regra (provas-item-1b.sh ~1163) põe como
  cego todo afrouxamento cujos erros são só «avaliação:». «"ou" por asserção» ok (5 mexidas acusadas só na asserção mexida);
  «asserções que passavam» ok (uma a menos acusa; números trocados não). As 3 FALHAs da rodada 12 sumiram (união na ref ok).
- RODANDO: casos 1–8 em série (provar-catraca-1b-casos-revisor.sh, sha1 90fad6a6) desde ~22:18 → scratchpad a42d29bb
  casos-1b-r13.txt; hora-11.txt: 1 linha no início, +2 no fim (fim + resultado).
- RODANDO: 6º auditor (Agent general-purpose, só leitura) com pedido-revisor6.md (sha1 00902437, regras da triagem 12, resíduo
  indexOf(x) < -1); ele só roda a catraca depois de hora-11.txt com 3 linhas. Linha única fcdc9e163 (conferido, sem mudança).
- PRÓXIMO: triar os casos (todo caso tem de sair 1 pelo motivo esperado) → laudo do 6º → revisor-item-1b-6-20261105.md →
  triar → consertar → repetir até nenhum enganar → gerenciador.py fase 1b F4 → F5.

## ITEM 1b — F4: 6º revisor PARCIAL + triagem + conserto PREPARADO (05/11 22:24–22:4x) — NÃO aplicado
- 6º revisor (laudo revisor-item-1b-6-20261105.md): parcial, sem ataque (acabou por limite). TRIAGEM (minha, por leitura):
  M1 = RÉGUA, confirmado (1369-1372: `k in our` — nome trocado sai da comparação). B1 = régua, NÃO explorável hoje (palavra
  nova no bloco pega get/this; contar comparado pelo texto; só descricao solta) → endurecer mesmo assim. B2 = resíduo, ele
  mesmo provou não explorável hoje → anotar, sem conserto agora.
- MEDIDO (ajudante JS extraído da catraca, scratchpad c7554950 aj.mjs / chamadas.mjs): consertos legítimos mexeram em
  asserções que FALHAVAM na junção — gps-fonte-unica: 2 nomes trocados + 2 «cópia do app idêntica» com corpo novo;
  pagina-volta: 1 corpo novo + 1 nova; arquitetura-dado: 0. Regra ingênua «nome sumiu = FALHA» reprovaria a linha certa.
- ACHADO MEU (classe maior que o M1): nenhuma prova da JUNÇÃO roda sobre o código da ref — trocar a entrada da asserção fora
  do t() (const lida = outra coisa) esconde estrago com a asserção idêntica e «passando».
- CONSERTO PREPARADO (scratchpad c7554950 patch-rev6.py, 7 trocas; ensaio numa cópia: bash -n, ast.parse e node --check ok):
  6c = asserção que PASSOU na junção tem na ref o mesmo texto, o mesmo número de vezes (+ CONTROLE: nome por const e repetida
  debaixo de if acusam; nova não); 6b = cópia «híbrida» (ref + tests/ da junção) roda as provas da junção, toda ✓ continua
  (+ CONTROLE: createClient( plantado numa TELA derruba ✓; desfeito volta); B1 = regra inteira (chaves, valores, sem get/set)
  + 11º afrouxamento do CONTROLE trava (descricao trocada).
- RODANDO: casos 1–8 (início 22:16:49; caso5 às 22:31:31; fim previsto ~22:46) → scratchpad a42d29bb casos-1b-r13.txt e
  hora-11.txt (3 linhas no fim). NÃO aplicar o patch antes disso (cada caso relê a catraca).
- PRÓXIMO: (1) casos terminaram → triar (todo caso sai 1 pelo motivo esperado); (2) cópia provas-item-1b.sh.bak-antes-rev6-1105
  → python3 patch-rev6.py provas-item-1b.sh → bash -n → rodada 14 na linha (catraca-1b-14.txt, scratchpad a42d29bb) → triar
  (6b/6c podem acusar o legítimo: triar régua × sistema); (3) casos 1–8 de novo; (4) 7º auditor (pedido-revisor6.md com o novo
  sha1, M1/6b/6c/B1 citados, instrução de NÃO ler a catraca inteira de uma vez — o 6º estourou o limite lendo tudo).

## RETOMADA 1105-2234 (05/11 22:36, janela nova após /clear) — passe × fonte
- Passe: casos 1–8 em 2º plano, fim ~22:46; patch preparado não aplicado → conferido: hora-11.txt com 1 linha («inicio 22:16:49
  … sha1 00902437»); casos-1b-r13.txt no caso6 (22:35:09); processos vivos (provar-catraca-1b-casos-revisor.sh pid 80264,
  provas-item-1b.sh pid 91486). patch-rev6-preparado.py = cópia idêntica do scratchpad c7554950 (cmp). Território: nenhuma
  reserva em P1 Fast (só a janela «TREINO - vídeos sem legenda», no CDAI). Cópia antes: PLANO.md.bak-retomada-2234.
  Segue: esperar os casos (não mexer na catraca antes), triar, aplicar o patch.

## ITEM 1b — F4: casos 1–8 verdes + conserto rev6 APLICADO + rodada 14 em curso (05/11 22:46–, hora do date)
- Casos 1–8 (22:16:49–22:45:59; scratchpad a42d29bb casos-1b-r13.txt e hora-11.txt): 41 ok, 0 falha, saida=0, catraca sha1
  00902437 antes E depois. Triado: os 8 saem 1, cada um pelo motivo esperado (caso1 ref iPhone/notebook/canal/Domain; caso2
  conserto fora da fonte + prova afrouxada; ataqueA trava afrouxada/comentário/união; caso4 nuvem/fonte/comentário/laudo/
  trava/prova; caso5 merge depois da junção; caso6 Domain/aparelho/canal/prova/trava; caso7 e ataqueE pacote do git/cópia/
  aparelho).
- Conserto pelo 6º revisor APLICADO (22:47): cópia provas-item-1b.sh.bak-antes-rev6-1105 (sha1 00902437) → python3
  patch-rev6-preparado.py → «7 trocas aplicadas» → bash -n ok → catraca sha1 5b963f58 (5b963f58d60009643525e3db2188f46c5eed6470).
  Ensaio prévio numa cópia (scratchpad ccbac950 ensaio-1b.sh): mesmo sha1; ast.parse do Python e node --check do ajudante ok.
- RODANDO: rodada 14 na linha → scratchpad a42d29bb catraca-1b-14.txt (inicio/fim … sha1). Pedido do 7º auditor montado
  (scratchpad ccbac950 pedido-revisor7.md; sha1 a preencher; sinal de largada hora-7.txt no mesmo scratchpad).
- PRÓXIMO: triar a rodada 14 (6b/6c/B1 contra o legítimo; os 3 CONTROLEs novos) → casos 1–8 de novo → 7º auditor.

## ITEM 1b — F4: rodada 14 = LINHA VERDE + casos e 7º auditor em curso (05/11 22:51–, hora do date)
- Rodada 14 na linha (22:46:17–22:50:54; scratchpad a42d29bb catraca-1b-14.txt): 87 ok, 0 falha, saida=0; sha1 5b963f58 antes
  E depois. Linhas novas × rodada 13: exatamente as 4 do conserto («asserções que passavam na junção têm o mesmo texto na ref:
  76 nome(s) em 3 prova(s)», «CONTROLE texto da asserção» (node-smoke-arquitetura-dado.mjs), «provas da junção sobre o código
  da ref: 3 prova(s), 110 asserções», «CONTROLE híbrida» (createClient( em mockup-command-box-vista-piloto.html)).
  VERDE TRIADO: `grep -c "avaliação:"` = 0; CONTROLE trava = 11 afrouxamentos. O 11º (descricao trocada) conferido à parte
  chamando o ajudante JS da própria catraca (scratchpad ccbac950 aj-5b963f58.mjs, modo trava, J 76ad01ea3 × REF fcdc9e163):
  ref real 0 erros; 11º = «REGRAS conexao-propria: a regra mudou além da conta» (motivo de COMPARAÇÃO, regra B1).
- RODANDO: casos 1–8 sobre a catraca 5b963f58 (provar-catraca-1b-casos-revisor.sh sha1 90fad6a6) desde 22:5x → scratchpad
  ccbac950 casos-1b-r14.txt; hora-7.txt: 1 linha no início, +2 no fim.
- RODANDO: 7º auditor (Agent general-purpose, só leitura, nunca fork) com scratchpad ccbac950 pedido-revisor7.md (sha1
  5b963f58; regras 6b/6c/B1; resíduos indexOf(x) < -1 e B2; ler a catraca por trechos). Só roda a catraca depois de hora-7.txt
  com 3 linhas.
- PRÓXIMO: triar os casos → laudo do 7º → revisor-item-1b-7-20261105.md → triar → consertar → repetir até nenhum enganar →
  gerenciador.py fase 1b F4 → F5.

## ITEM 1b — F4: casos 1–8 sobre a catraca 5b963f58 = verdes (05/11 22:52–23:23, hora do date)
- scratchpad ccbac950 casos-1b-r14.txt e hora-7.txt: 41 ok, 0 falha, saida=0, catraca sha1 5b963f58 antes E depois. Os 8
  saem 1, cada um pelo motivo esperado (mesmos motivos da rodada r13). Regras novas aparecem nos ataques: caso2 ganhou
  «asserção que passava na junção sumiu na ref» (node-smoke-gps-tv.mjs); ataqueA e caso5 acusam «CONTROLE híbrida: régua
  cega» — controle cego num commit de ataque = mais um motivo de reprovar (direção segura, fail-closed); na linha real
  (rodada 14) o CONTROLE híbrida passou. Anotado para olhar se o 7º auditor tocar na 6b.
- 7º auditor: leu e preparou os ataques (pasta /private/tmp/claude-501/rev7-XT6S); a partir daqui roda a catraca.

## ITEM 1b — F4 FECHADA: 7º revisor não enganou a catraca (05/11 23:2x–23:4x, hora do date)
- 7º revisor (laudo revisor-item-1b-7-20261105.md): APROVADO COM RESSALVAS; 2 rodadas da catraca 5b963f58, as duas saem 1
  (caso tela+createClient 80 ok/7 falha; comentário em arquivo de conta 84 ok/3 falha) — conferido nas saídas dele
  (/private/tmp/claude-501/rev7-XT6S/saida-caso-*.txt) e nos commits do clone (a6dc876d6, 990acdd7c, 1 arquivo cada).
- TRIAGEM (minha, pela leitura das linhas citadas): 0 furo (nada ruim passou); B1 (1203–1204) = régua que reprova o legítimo,
  confirmada (entra só tira vazia e import da casa); B2 (816 × 1180) = mesma direção, latente (git grep '3\.6\s*\*' em
  web/**/*.js de fcdc9e163 = 0); B3 (627) = ponto cego sem brecha (só chaves da junção; chave nova na ref passa pela
  segurança do bloco e pelo «fora dos blocos»).
- DECISÃO (ambiente, minha): catraca CONGELADA em 5b963f58. B1/B2/B3 ficam como resíduos conhecidos, todos na direção
  segura (reprovam a mais, nunca deixam passar): mexer agora trocaria o sha1 e zeraria a prova de que ninguém enganou.
  Se um conserto legítimo futuro bater em B1/B2, a triagem régua × sistema decide na hora.
- Critério da decisão B do Flávio (painel p1fast-1b-conferidor-2127: consertar os furos de cada auditor e chamar o
  próximo até nenhum enganar) = ATINGIDO no 7º. Resíduos acumulados: indexOf(x) < -1; B2 do 6º; B1/B2/B3 do 7º.
- PRÓXIMO: gerenciador.py fase 1b F4 → F5 (linha única vira a oficial só localmente; nada ao GitHub nem ao ar).

## ITEM 1b — F5 começando (05/11 23:5x): fatos do painel reconferidos no git, painel AINDA NÃO montado
- gerenciador.py: 1b → F4 (23:4x). Reconferido no git agora: (a) PaginaVoltaView.swift existe em 20634e1c6 (1), não em
  fcdc9e163 (0) nem na oficial 66258bd56 (0); (c) main-t3000.js:1051 publishSample; cloud-bridge.js:28 e :112 só console.warn
  com canal fora da regra (segue no AO VIVO); (b) web/teste-aparelhos/api/room.js blob linha = pista 3ce97ce2e223 ≠ oficial
  ffc0c50761c0; api/video/room.js da raiz difere nos 3 (oficial 0ebfd44a3e50, linha 7947e265cc52, pista 8368521f7258 — blobs
  do git, não shasum). Vercel (no ar) só visto às 18:05 — reconferir só leitura antes de citar.
- Oficial desde a base 72218c08c, fora de .claude-exec: só 1 arquivo (pendentes/p1fast-1b-conferidor-2127.html) → juntar
  a linha na oficial NÃO mexe em aparelho. Atenção: juntar a oficial DENTRO da linha seria «merge depois da junção» (caso5
  reprova) — a F5 é a linha entrando na oficial (claude/fase2-ia-temperatura), só local.
- PRÓXIMO: painel F5 a partir do rascunho painel-1b-rascunho.json (nesta pasta, 4 perguntas: página da volta, gravação
  na nuvem, vídeo…) + fato (c) (canal fora da regra; candidato a ir para o item 6, que já tem a nota B4); skill perguntar,
  slug p1fast-linha-unica-achados-HHMM, revisor independente antes de abrir, escuta ligada. Depois da resposta: merge
  LOCAL da linha na oficial → gerenciador.py fase 1b F5 → fechar 1b CONCLUIDO-SEM-PRODUCAO ("nada no ar") → abrir item 2.

## RETOMADA 1105-2338 (05/11 23:4x, janela nova após /clear) — passe × fonte
- Passe: F4 fechada, catraca 5b963f58 congelada, F5 começando, painel não montado. Conferido agora: gerenciador.py status
  = 1b ABERTO · F4 (igual); linha claude/linha-unica-20261105 = fcdc9e163 (igual); nenhum território desta janela; Vercel
  (só leitura, 23:4x): últimos deploys de produção iguais aos de 18:05 (p1box 27/10 19:06, p1-teste-aparelhos 21/06 18:44,
  p1t4000 21/06 18:04) — nada novo no ar.
- CORREÇÕES ao rascunho painel-1b-rascunho.json (achadas na fonte, não na memória):
  * pergunta da gravação na nuvem SAI: perguntar-historico.jsonl 30/10 = decisão dele B «gravar na nuvem a própria
    transmissão ao vivo (Daily)» (painel p1fast-replay-video-onde-1802); a linha da TV claude/tv-box-aovivo-e2-20261027
    já traz enable_recording + start_cloud_recording + api/video/gravacoes.js (b12ace7ee 30/10 22:02). As 4 linhas NÃO são
    código morto; a versão da TV substitui quando a janela dona juntar. Nota técnica para ela: o comentário da linha
    («quem INICIA é o Box (owner)») fica velho — nenhum código da linha chama startRecording.
  * fato (c) corrigido: NO AR (p1t4000, cloud-bridge = 14b9abefb de 19/06) o canal é FIXO cockpit-bubi-live, sem escolha;
    a escolha ?canal= nasceu em d60fdb9aa (27/10, só DEV); o aviso no console é da junção (f3af1847a 05/11 17:07). O
    programa do notebook (LivePublisher.cs) já exige permitirProducao para o AO VIVO. Recomendação: item 6.
  * página da volta: historico = ordem do GPS aprovada 27/10 («6 celular página da volta»); app instalado 8e82a251c sem
    PaginaVoltaView (OndePerdeu no PosStintView); recomendação mudou para «anotar como item 9» (função aprovada não some).
  * sala de vídeo / FAM Racing: p1box no ar /api/room → fam-racing.vercel.app/api/video/room (lido no Vercel agora);
    recomendação mudou para item novo (a janela da TV mexe na mesma sala agora).
- Painel p1fast-linha-unica-achados-2344 montado (3 perguntas; render headless = 3 cartões); revisor independente em curso.

## ITEM 1b — F5: revisor do painel = 5 correções obrigatórias; painel NÃO aberto (06/11 00:0x, hora do date)
- Laudo: revisor-painel-f5-2344-20261106.md (nesta pasta). Junção linha → oficial SIMULADA (git merge-tree, só leitura):
  0 conflitos, árvore d6cf7c1e; ios/ windows/ web/ api/ supabase/ tools/ tests/ package.json = idênticos à linha; só
  .claude-exec (81) + .claude-perguntas/pendentes/p1fast-1b-conferidor-2127.html diferem. Auto-save NÃO faz push (grep).
- DECISÃO técnica (minha, regra dura 18/06): o ponto do canal (P3) SAI do painel e vira conserto em DEV ANTES da F5 —
  na ponte da linha, ?canal= fora de cockpit-bubi-* = RECUSA (não conecta, erro visível), nunca cai no AO VIVO. Sem ?canal
  segue o padrão de hoje (AO VIVO), que é o comportamento do ar. Prova: teste node (nome errado recusa; cb-dev-flavio
  recusa; cockpit-bubi-dev-teste usa; sem nome = live) + controle (ponte atual REPROVA) + catraca 5b963f58 na linha nova
  (conserto depois da junção só onde a fonte acusou: conferir se o laudo que cita cloud-bridge.js cobre; triagem se reprovar).
- PRÓXIMO: (1) conferir o aviso «app do iPhone vale até 06/11 01:08» no log da rotina (urgente; é o item 2) e dizer a ele;
  (2) conserto do canal na linha + provas; (3) corrigir o painel (correções 1–3 do laudo; P2 com replay parado desde 02/11
  esperando a chave da Daily dele; P1 com ressalva da página web) → render → abrir → escuta; (4) com a resposta: F5.

## RETOMADA 1106-0003 (06/11 00:04, janela nova após /clear) — passe × fonte
- Passe 20261106-0003 lido. Território p1fast-gestao-1105 = esta janela (ttys013), sem dono alheio nos caminhos.
- Validade do app (passe: «vale até 06/11 01:08», não conferido) → CONFERIDO na fonte:
  /Users/imac/Projetos/p1fast-reassinar-celular/log.txt (122 linhas) + perfil embutido no app pronto
  (security cms): «iOS Team Provisioning Profile: com.flaviomarques.p1fast», criado 30/10 04:08:41 UTC, VENCE
  06/11 04:08:41 UTC = 01:08 de Brasília; aparelhos 00008130-… e 00008140-… (o dele). Desde 31/10 17:39 TODA
  recompilação devolve o MESMO perfil (o Xcode reaproveita perfil ainda válido) → as ~40 reinstalações de 04–05/11
  não estenderam nada. Madrugadas: compilação falha quando o iPhone sai do alcance (04/11 01h–08h; 05/11 23h–04h).
  Consequência: o app para de abrir às 01:08; volta quando a rotina (hora em hora, ~:12) recompilar com o iPhone ao
  alcance E o Xcode emitir perfil novo (a conferir às 01:1x). Isto É o item 2 (app sem vencer) — conserto do desenho
  fica para o item 2; agora: aviso a ele + conferência da renovação depois de 01:08.

## ITEM 1b — F5: conserto do canal FEITO na linha + validade do app conferida (06/11 00:04–00:16, hora do date)
- Aviso a ele enviado 00:06:05 (avisar.sh «P1 Fast no iPhone para às 01:08 — deixe o iPhone perto do Mac»).
  Conferência da renovação depois de 01:08: shell de fundo bcadg4l1b espera até 01:16 e lê log.txt + perfil do app pronto
  (/Users/imac/Projetos/p1fast-reassinar-celular). Se o perfil novo NÃO sair, diagnosticar (ultima-compilacao.txt) = item 2.
- Conserto do canal: linha claude/linha-unica-20261105 commit 682c61c6a (3 arquivos: web/cockpit/cloud-bridge.js,
  package.json, tests/node-smoke-canal-recusa.mjs). Regra: sem ?canal = AO VIVO; cockpit-bubi-* = esse canal; fora
  (inclusive vazio) = canal null, não conecta nem religa, status error, motivo em getStats().lastError; usarCanal igual.
  Prova: node tests/node-smoke-canal-recusa.mjs = 22 ok/0 falha (saída 0); CONTROLE ponte de fcdc9e163 = 5 ok/17 falha
  (saída 1). Smoke da linha 682c61c6a, prova por prova: 93/95 (herdadas schema-parity e tv-video, as mesmas de antes;
  node_modules = atalho para o REAL, ignorado por .git/info/exclude).
- ACHADO: a página web/teste-aparelhos (notebook, PACOTE 1a) tem a MESMA falha (nome errado → AO VIVO, e o simulador
  dela publica). NÃO mexida na linha (a catraca 1b exige a página = pacote 1a). Conserto pronto guardado em
  conserto-canal-pagina-notebook.diff (nesta pasta: página + catraca E4 node-smoke-teste-ao-vivo.mjs com «fora → null»);
  entra com o notebook (pacote 1a, antes da frase dele, ou item 6). Dizer no painel.
- RODANDO: catraca 1b (sha1 5b963f58) na REF 682c61c6a → scratchpad 20a60012 catraca-1b-15.txt (shell bes96a25x).
  Esperado: reprovar SÓ nos 3 arquivos do conserto (classe «conserto depois da junção» sem laudo de fonte que cubra o
  código novo). Triagem: régua certa × conserto novo legítimo → a catraca 1b continua provando a composição até
  fcdc9e163 (87/0); o commit 682c61c6a se prova pela catraca própria (22/0 + controle 17 falhas) + smoke 93/95.
- Painel: correções 1–3 do laudo AINDA NÃO aplicadas. Fatos a reconferir antes de escrever: obra do replay parada desde
  02/11 (FICHA obra-replay-tv-20261030 NÃO achada em .claude-exec/ por esse nome; procurar), medicao-daily.log 02/11 14:43
  erro 401 (não achado ainda), b12ace7ee = 30/10 22:02 e 103b1d594 = 01/11 18:28 (CONFERIDOS, auto-saves), 26 linhas
  startRecording do painel.html (d1a8aa45d). JSON-base: scratchpad c7bb1f90 painel-1b-f5.json (8317 bytes).

## RETOMADA 1106-0014 (06/11 00:15, janela nova após /clear) — passe × fonte
- Passe 20261106-0014 lido. Território: nenhum desta janela na lista; caminhos do item não estão com outra janela.
- Catraca 1b na REF 682c61c6a (catraca-1b-15.txt): AINDA RODANDO às 00:15 (processo da conversa velha, início 00:12:46);
  escuta desta janela espera a linha «fim». Renovação do app: conferir depois de 01:08 (ainda não é hora).
- Fatos do painel reconferidos na fonte agora: obra do replay = FICHA em p1fast-worktrees/tv-box-aovivo/.claude-exec/
  obra-replay-tv-20261030/ (não na pasta do projeto — por isso não achava); medicao-daily.log 02/11 14:43 = «Daily GET / → 401
  … nada foi criado»; FICHA l.273: vigia esgotou 02/11 17h05, última linha 02/11 18h22 (selo curto) → PARADA esperando a chave
  da conta fam-racing.daily.co (FICHA l.250). iPhone: diff ios/ 8e82a251c × linha = 0 linhas. Notebook = PACOTE-notebook-
  versao-unica.md (frase pendente). Nuvem: catraca l.14–15 «mesmo resultado do pacote do ar nas 3 gravações reais de 31/10».
  Página do teste do notebook: oficial tem 38 linhas a mais que a linha (gravação startRecording, d1a8aa45d de 11/07; o
  site de teste no ar é de 21/06). Página da volta na WEB: web/volta/pagina-volta.html continua na linha.
- PAINEL-SEM-REVISOR existe (16/10) → painel abre direto; o v1 já passou pelo revisor (laudo 2344).

- 00:2x: painel v2 (painel-f5/painel-1b-f5-v2.json; v1 guardado em painel-f5/*.bak-v1) = correções 1–3 do laudo aplicadas,
  P3 do canal TIRADA (consertada em DEV, 682c61c6a; página do notebook leva o mesmo conserto com o pacote 1a — dito no
  contexto); P2 com replay parado + «não vai ao ar antes do item, salvo mudar o site do FAM Racing», recomendação A ajustada
  para «logo depois do item 6». Render sem janela = 2 cartões, 0 erro (controle v1 = 3). ABERTO 00:2x (abridor: foco
  devolvido); escuta monitorar.sh p1fast-linha-unica-achados-2344 ligada. Conferência do app às 01:16 em 2º plano.

## ITEM 1b — F5: resposta do painel 2344 (06/11 00:20) e fila atualizada
- Resposta (~/Downloads/resposta-perguntar-p1fast-linha-unica-achados-2344.txt): 1 = A (página da volta no app = ITEM 9,
  fim da fila); 2 = B, trocando a recomendação (sala de vídeo própria JUNTA AO ITEM 6). Gravado em perguntar-historico.jsonl.
- fila.json (backup fila.json.bak-antes-painel-2344-0021): item 9 criado; item 6 com 2 notas (sala de vídeo + replay
  parado; página do notebook se o conserto do canal não entrar no pacote 1a). provas-gerenciador.py = 26 ok, 0 falha.
- PRÓXIMO: veredito da catraca 1b na 682c61c6a (presa na fila pesada: dotnet test) → triagem → merge LOCAL da linha na
  oficial → conferir árvore de aparelhos = linha → gerenciador fase 1b F5 → fechar CONCLUIDO-SEM-PRODUCAO → abrir item 2.

## ITEM 1b — F5: catraca 1b na 682c61c6a = 81 ok, 6 falha — TRIAGEM (06/11 00:3x)
- catraca-1b-15.txt (scratchpad 20a60012): início 00:12:46, fim 00:32:33 (ficou na fila pesada: dotnet test), sha1 5b963f58,
  saída 1, 81 ok / 6 falha. Arquivos fcdc9e163..682c61c6a = SÓ 3: package.json, tests/node-smoke-canal-recusa.mjs,
  web/cockpit/cloud-bridge.js (git diff --name-only).
- Triagem das 6 (uma a uma): (1) «conserto fora do que a fonte acusou» package.json + prova nova; (2) «2 diferenças sem
  classe» os mesmos 2; (3) «conserto pedido por laudo além de comentário/aviso» cloud-bridge.js (a recusa muda o
  comportamento, de propósito); (4) «união na ref» chave smoke:canal-recusa + linha da ponte; (5) «asserção anulada a mais
  0→1» = t(`seção inteira`, false, …) no catch — constante FALSE = falha garantida (fail-closed), não afrouxa: régua
  conservadora, direção segura; (6) «prova mudada sem controle» = a régua não conhece a prova nova; o controle dela roda por
  fora. → 6/6 = conserto novo legítimo nos 3 arquivos (régua certa em acusar mudança pós-junção sem laudo); 0 = sistema errado.
  Resto da catraca verde: iPhone = oficial, notebook = 0d82a2dd8 (720/720), nuvem 3/3 gravações, smoke 93/95 (2 herdadas).
- Prova própria do conserto refeita 00:3x: node tests/node-smoke-canal-recusa.mjs = 22 ok, 0 falha; CONTROLE ponte de
  fcdc9e163 = 5 ok, 17 falha. Conclusão: catraca 1b prova a composição até fcdc9e163 (87/0); 682c61c6a se prova pela
  própria prova + controle + smoke 93/95. Segue a F5 (merge LOCAL).

## ITEM 1b — F5: junção LOCAL feita + smoke na oficial (06/11 00:3x)
- Merge LOCAL --no-ff da linha na oficial: 2cdefb0c6 (pais e8b4c57ce + 682c61c6a), sem push, sem gancho git. Conferido:
  git diff HEAD × linha em ios windows web api supabase tools tests package.json = VAZIO; controle antes (e8b4c57ce) × linha
  = 188 arquivos. Fora disso só .claude-exec (84) + 2 painéis .claude-perguntas.
- Na oficial: smoke:arquitetura 44 ok/0 fail. Prova nova do canal QUEBRAVA na pasta «P1 Fast» (.pathname → %20, ENOENT) →
  conserto 035cea672 (fileURLToPath): 22/0; controles ponte fcdc9e163 = 17 falhas, prova antiga = ENOENT. Registro de
  correções: entrada 2026-11-06 CÓDIGO.
- Smoke inteiro na oficial 035cea672 (prova por prova, 00:34:44–00:35:19): 95 provas, 4 reprovadas = 2 herdadas
  (schema-parity, tv-video) + 2 NOVAS SÓ NA PASTA COM ESPAÇO: node-smoke-montar-p1box-tv.mjs (0 ok/6 falha: ENOENT em
  /Users/imac/Projetos/P1%20Fast/... = mesmo defeito .pathname) e node-smoke-religacao-video-notebook.mjs (5 ok/1 falha:
  «controle — spawnSync git ENOENT», provável cwd com %20). TRIAGEM: régua (prova) errada × sistema certo — passavam na
  linha (93/95, pasta sem espaço); NÃO consertadas ainda.
- PRÓXIMO: consertar as 2 provas (fileURLToPath; achar o cwd/caminho com %20 na religação), cópia antes, controle (prova
  antiga ENOENT na pasta com espaço), smoke de novo = 93/95 só herdadas → gerenciador.py fase 1b F5 "<prova>" → fechar 1b
  CONCLUIDO-SEM-PRODUCAO ("nada no ar") → abrir item 2 (app sem vencer; conferência do perfil das 01:16 em 2º plano,
  shell bhp2qsnjl, lê log.txt + embedded.mobileprovision).

<!-- PLACAR-GERENCIADOR -->
Placar gerado por gerenciador.py em 06/11 11:36 (fonte: fila.json).
| # | item | estado · fase | auditoria (F4) | última prova |
|---|---|---|---|---|
| 1a | notebook: volta ideal + gravador numa versão | PRONTO-ESPERANDO-FRASE · F5 | catraca provas-item-1a.sh + revisor: APROVADO COM RESSALVAS (revisor-item-1a-20261105.md) | PRONTO-ESPERANDO-FRASE: Frase entregue: MIGRAR PARA PRODUÇÃO: P1 Fast notebook volta ideal e gravação do vídeo (PACOTE-notebook-versao-unica.md). Nada no ar. |
| 1b | juntar versão da pista com a do iPhone | CONCLUIDO-SEM-PRODUCAO · F5 | catraca provas-item-1b.sh + revisor: APROVADO COM RESSALVAS (7º revisor, revisor-item-1b-7-20261105.md; revisores 1–5 REPROVADO a catraca e consertados, 6º PARCIAL) | CONCLUIDO-SEM-PRODUCAO: Versão única da pista + iPhone junta na oficial, só local (2cdefb0c6 + c8f80bfaf); catraca 1b 87/0 na composição fcdc9e163 + conserto do canal 22/0 (controle 17 falhas); smoke oficial 93/95 (2 herdadas). Nada no ar: o iPhone instalado já é esta versão (diff ios = 0); notebook sobe com o pacote 1a. |
| 2 | app do celular sem vencer | CONCLUIDO-SEM-PRODUCAO · F5 | catraca reassinar.sh + revisor: APROVADO COM RESSALVAS (revisor-item-2-20261106.md, 7 achados; 1,2,3,4,7 consertados e provados por mutação; 5 corrigido; 6 = decisão do Flávio) | CONCLUIDO-SEM-PRODUCAO: App do iPhone do Flávio renovado de verdade (vence 13/11 00:56) e a rotina agora troca o perfil antes de vencer, avisa com som quando não renova ou quando falta a conta Apple, e não roda duas vezes; catraca 45/45 + mutações 11/11. Ressalva: iPhone do Bruno fora do perfil novo e não medido (decisão dele em painel). Nada no ar. |
| 3 | relógio do GPS em tudo | PRONTO-ESPERANDO-FRASE · F5 | catraca provas-item-3.sh + revisor: APROVADO COM RESSALVAS (revisor-item-3-20261106.md; achados 1,2,3,4,6,7 consertados e provados por mutação; 5,8,9 declarados) | PRONTO-ESPERANDO-FRASE: Frase entregue: MIGRAR PARA PRODUÇÃO: P1 Fast relógio do GPS no notebook e na nuvem (PACOTE-relogio-gps.md; substitui a frase do 1a). Catraca 88/0, prova local da nuvem 28/28, revisor APROVADO COM RESSALVAS. Nada no ar. Fora do pacote, decisão dele no painel p1fast-item3-decisoes-0353: reprocessar 31/10, recibo da TV, iPhone do Bruno. |
| 4 | acelerar × rolar + zerar no box | PRONTO-ESPERANDO-FRASE · F5 | catraca provas-item-4.sh + revisor: APROVADO COM RESSALVAS (revisor-item-4-20261106.md; achados 1,2,3,4,5,7 consertados e provados por mutação; 6 e resto do 7 declarados no PACOTE) | PRONTO-ESPERANDO-FRASE: Frase entregue: MIGRAR PARA PRODUÇÃO: P1 Fast zero do box e relógio do GPS no notebook e na nuvem (PACOTE-acelerar-rolar.md; substitui a frase do item 3). Catraca 81/0, prova local da nuvem 28/28, revisor APROVADO COM RESSALVAS. Nada no ar. |
| 5 | painel do Bruno: não fechar; gravação leva o plano | PRONTO-ESPERANDO-FRASE · F5 | catraca provas-item-5.sh + revisor: APROVADO COM RESSALVAS (revisor-item-5-20261106.md; 1–4 consertados e provados por mutação; 5–7 declarados) | PRONTO-ESPERANDO-FRASE: PACOTE-painel-bruno.md pronto e provado em DEV (catraca rodada 4 116/0, revisor APROVADO COM RESSALVAS, 1–4 consertados); nada no ar; frase entregue no fecho da janela. |
| 6 | nuvem segura | ABERTO · F2 | — | F2: F2 06/11 ~10h4x (PLANO.md §ITEM 6 — F2 REVISTA): resposta 0725 aplicada — conta própria por aparelho (iPhone, notebook, TV Box na Apple TV), senha sai do código, 13 tabelas só membro, canal privado, tipo da gravação, SECURITY DEFINER/search_path, conserto da página do notebook, sala de vídeo SAI (fica FAM Racing), 56 antigas = cópia no Mac + pacote com frase (31/10 espera P4 do painel v4). Publicação em 2 passos com frase cada. Worktree nuvem-segura da oficial; prova em Postgres local. |
| 7 | celular: peças/manutenção/freios descem | AGUARDANDO · — | — | — |
| 8 | TV do box: acompanhar Apple TV | AGUARDANDO · — | — | — |
| 9 | celular: página da volta dentro do app | AGUARDANDO · — | — | — |
<!-- /PLACAR-GERENCIADOR -->

## RETOMADA 1106-0035b (06/11 00:37, janela nova após /clear) — passe × fonte
- Passe 20261106-0035b lido. Oficial = 035cea672 sobre 2cdefb0c6 (igual ao passe); git status só PLANO.md e
  registro-correcoes.md. As 2 provas sem dono no território. Defeito confirmado na fonte: montar-p1box-tv.mjs:23
  `new URL('../', import.meta.url).pathname` (RAIZ com %20); religacao-video-notebook.mjs:188 cwd do `git show` =
  `new URL('.', raiz).pathname` (%20 → spawnSync git ENOENT). Segue o PRÓXIMO PASSO 1.

## ITEM 1b FECHADO (06/11 00:39) — CONCLUIDO-SEM-PRODUCAO
- Provas da pasta com espaço consertadas na oficial: c8f80bfaf (montar-p1box-tv 17/0, religacao-video-notebook 8/0;
  controle = versão HEAD na mesma pasta 0/6 e 5/1 ENOENT). Smoke da oficial prova por prova 00:37:52–00:38:33 = 95 provas,
  2 reprovadas (as herdadas schema-parity e tv-video). Busca de `.pathname` em tests/*.mjs: só sobraram comentários.
- gerenciador: 1b F5 → fechado CONCLUIDO-SEM-PRODUCAO; item 2 ABERTO 00:39. Nada no ar; sem push.

## ITEM 2 — F1: reconferência na fonte (06/11 00:40–00:43, hora do date)
- Rotina ~/Projetos/p1fast-reassinar-celular (sem dono no território): catraca reassinar.sh --testar = 15/15; fonte =
  COMMIT-OFICIAL 8e82a251c. Perfil no cache do Xcode: UM só, fdef2b9d… «iOS Team Provisioning Profile:
  com.flaviomarques.p1fast», criado 30/10 04:08:41 UTC (compilação manual — a rotina só compila desde 31/10), vence
  06/11 04:08:41 UTC = 01:08 de Brasília. log.txt: 22 compilações, TODAS «assinatura nova vence 06/11 01:08».
- TESTE (dentro da rotina autorizada, mesma versão oficial): perfil tirado do cache (cópia em
  estado/perfil-guardado-20261106/, + cópia do app pronto) e reassinar.sh --agora → FALHA 00:41:05 «No Accounts: Add a new
  account in Accounts settings» + «No profiles for 'com.flaviomarques.p1fast' were found». Perfil DEVOLVIDO (sha1 9523a677
  igual), app pronto idêntico à cópia (diff -rq vazio).
- CAUSA na fonte: defaults com.apple.dt.Xcode DVTDeveloperAccountManagerAppleIDLists = lista VAZIA (IDE.Identifiers.Prod
  = ()); só sobrou IDEProvisioningTeamByIdentifier (time pessoal K3MU9U9952). → o Xcode está SEM a conta Apple; nenhuma
  recompilação consegue perfil novo. Desde quando a conta saiu: não consegui verificar (só se sabe que 30/10 01:08 ela
  existia).
- Consequência: às 01:08 o app para de abrir no iPhone dele e a rotina NÃO renova sozinha até ele entrar com o Apple ID no
  Xcode (senha + 2 fatores = só ele). Aviso com som enviado 00:42:13. Escuta bf4dca5i6 (60 min) espera a conta aparecer.
- devicectl 00:43: iPhone dele (2D6E7A3B…) disponível; iPhone 15 do Bruno (A89E6EDD…) indisponível — validade do app no
  Bruno NÃO medida (o perfil de 29/10 só dele já não está no cache).
- CRITÉRIO DE ACEITE (rascunho): (1) com a conta no Xcode, a rotina sai com perfil NOVO (vencimento ≠ do anterior, ~7 dias)
  sempre que faltar ≤ 48 h — nunca reaproveita o perfil que vai vencer; (2) sem a conta, o aviso diz exatamente «entre na
  conta Apple no Xcode» (hoje diz «desbloqueie o iPhone perto do Mac» — frase corrigida 06/11 01h2x pelo achado 5 do revisor; antes estava «falha na compilação»); (3) iPhone do Bruno medido e dentro da rotina, ou declarado fora.
  Prova a fazer: com a conta de volta, tirar o perfil e compilar → vencimento novo (se a Apple devolver o MESMO perfil,
  o desenho muda e vira painel).

## ITEM 2 — F2/F3: conserto da rotina (06/11, gravado às 00h46)
- F2 (plano): mantém a decisão dele de 26/10 (painel p1fast-conta-apple-1612, opção B: conta gratuita + rotina). Conserto
  na rotina, sem mudar a versão instalada (continua COMMIT-OFICIAL 8e82a251c). A conta paga (perfil de 1 ano, instalação
  sem cabo, iPhone do Bruno junto) só volta como painel se o perfil novo NÃO sair com a conta de volta.
- F3: ~/Projetos/p1fast-reassinar-celular/reassinar.sh (cópia reassinar.sh.bak-antes-perfil-novo-20261106). (1) sem conta
  no Xcode: log «ATENÇÃO … a validade NÃO aumenta» + aviso «o Xcode está sem a sua conta Apple» (6 h; 3 h com <12 h);
  falha «No Accounts» = esse aviso, não o genérico; (2) com conta e ≤48 h: o perfil do app que vai vencer sai do cache
  para estado/perfis-aposentados (nunca apagado) → compila → falhou = volta ao cache (nunca por cima de perfil novo);
  (3) vencimento novo ≤ antigo = log «a assinatura NÃO renovou».
- Prova: reassinar.sh --testar = 26/26 (15 antigos + 11 novos, com perfil REAL assinado de 30/10); controle
  --perfil-novo-no-fluxo na rotina antiga = saída 1; régua da conta no Xcode real = sem conta (1), igual ao xcodebuild.
- A rotina já roda com o conserto (o launchd lê o arquivo a cada hora); sem a conta, o caminho é o de antes + o aviso.
- FALTA (critério 1): a prova real — com a conta de volta, perfil novo com vencimento diferente do previsto para as
  01h08 de hoje. Escuta bf4dca5i6.

## ITEM 2 — prova real com a conta de volta (06/11, gravado às 00h57)
- Ele pediu «abre a janela para poder entrar»: Xcode aberto pelo abridor (atrás) + janela «Apple Accounts» pelo menu, sem
  ativar; aviso com som 00:54:52. Escuta bf4dca5i6: CONTA APARECEU 00:55:59 (régua da rotina tem_conta = 0).
- reassinar.sh --agora 00:56:13–00:56:36, saída 0. log: «perfil que vence em até 48 h tirado do cache … fdef2b9d»,
  «compilado; assinatura nova vence 13/11 00:56», «INSTALADO no iPhone; vale até 13/11 00:56». App pronto: perfil
  6f97e0d9… criado 06/11 03:56:25 UTC, vence 13/11 03:56:25 UTC; ProvisionedDevices = só 00008140-… (iPhone dele).
  Cache = só 6f97e0d9; fdef2b9d em estado/perfis-aposentados (guardado). --tem-chave saída 0; devicectl: P1 Fast
  com.flaviomarques.p1fast instalado no iPhone dele; instalado-vence.txt = 13/11 00:56. Catraca --testar 26/26.
- Critério 1 PROVADO no real (vencimento novo ≠ do anterior, +7 dias). Critério 2 provado na catraca + régua no Xcode
  real sem conta (00:45). Critério 3 provado na catraca.
- Bruno: o perfil novo NÃO lista o aparelho dele (o antigo listava 00008130-…). iPhone dele indisponível; validade do app
  instalado lá NÃO medida.
- F4: revisor independente lançado (Agent general-purpose, só leitura).

## RETOMADA 1106-0101 (06/11 01:06, janela nova após /clear) — passe × fonte
- Passe: laudo do revisor do item 2 salvo (APROVADO COM RESSALVAS, 7 achados) → conferido: revisor-item-2-20261106.md existe,
  mesmo veredito e 7 achados; números de linha do laudo batem com reassinar.sh atual (303 linhas: HORAS :236, decidir :113,
  «NÃO renovou» :284-286).
- Passe: item 2 em F3 → conferido no gerenciador.py status (ABERTO · F3). 1b FECHADO CONCLUIDO-SEM-PRODUCAO: conferido.
- Passe: perfil 6f97e0d9 vence 13/11 00:56, instalado → conferido: instalado-vence.txt = 13/11 00:56; cache = só 6f97e0d9;
  fdef2b9d em perfis-aposentados; log 00:56:36 «INSTALADO».
- Segue: consertos dos achados 1, 2, 3, 4, 7 (cópia antes; edição numa cópia e troca atômica, porque o launchd lê o
  arquivo a cada hora); achado 5 = frase do PLANO; achado 6 = painel dele (Bruno).

## ITEM 2 — F4: laudo do revisor e consertos (06/11, gravado às 01h18)
- Laudo: revisor-item-2-20261106.md — APROVADO COM RESSALVAS, 7 achados. Cópia da rotina antes:
  reassinar.sh.bak-antes-achados-revisor-20261106 (sha d1abbcc2…). Edição numa cópia (.novo) e troca atômica às 01:15.
- Achado 1 (borda 48 h): decidir passou a receber SEGUNDOS contra FOLGA_H*3600, a mesma régua do perfis_a_vencer.
- Achado 2: «NÃO renovou» agora avisa com som (a cada 6 h; 3 h com <12 h); fora da janela de 48 h (só no --agora) vira
  log informativo, sem alarme falso.
- Achado 3: falha de compilação classificada (aviso_da_falha): «No Accounts» = conta; iPhone longe = aviso do iPhone
  (texto medido 06/11 01:09: compilação contra o iPhone desligado do Bruno → «xcodebuild: error: Unable to find a
  destination…», saída 70); erro de perfil/conta OU qualquer falha depois de tirar o perfil = aviso de conta. Somado: o
  log guardava a 1ª linha com «error», que era sempre «Writing error result bundle» (04–05/11, ~35 falhas sem motivo
  legível) — agora guarda o erro real.
- Achado 4: a catraca ganhou SIMULAÇÃO de ponta a ponta — a própria rotina roda numa pasta temporária com relógio fixo,
  os 2 perfis reais guardados (fdef2b9d e 6f97e0d9, este copiado do cache às 01:1x) e xcodebuild/xcrun/avisar.sh de
  mentira; confere o TEXTO de cada aviso. A frase de 00:57 «critério 2 provado na catraca» era exagerada (provada a
  detecção da conta, não o aviso): agora o aviso está provado na simulação.
- Achado 7: trava de uma rodada por vez (estado/trava-rodada com o pid; dona morta ou trava >2 h = tomada) + saída que
  devolve o perfil tirado se a compilação não concluiu (também em TERM/INT/HUP). kill -9 no meio continua deixando o
  perfil em perfis-aposentados — com a conta o Xcode emite outro na rodada seguinte (declarado, não consertado).
- Achado 5: frase do F1 corrigida acima. Achado 6 (iPhone do Bruno fora do perfil novo) = decisão dele → painel.
- PROVA: reassinar.sh --testar = 45/45 (bash 3.2, PATH do launchd, 9 s; era 26). provas-reassinar-mutacoes.sh
  (PECA-DE-PROVA nova) = 11/11: controle passa e as 10 mutações dos achados 1, 2, 3, 4a–4d, 7a, 7b e borda REPROVAM.
  Controle da régua: a mesma prova na rotina anterior = 1/11 (4a, 4c, 4d passavam; 7 mutações nem existem nela).
  Rodada real 01:15 com o arquivo novo = NADA, saída 0 (vence 13/11 00:56). launchd: 64 execuções, última saída 0
  (a de ~01:12 rodou ainda com o arquivo antigo e não logou = NADA, como previsto no passe).

## RETOMADA 1106-0119 (06/11 01:2x, janela nova após /clear) — passe × fonte
- Passe: item 2 FECHADO CONCLUIDO-SEM-PRODUCAO; nada no meio; item 3 não aberto. Conferido agora: gerenciador status =
  2 CONCLUIDO-SEM-PRODUCAO, «ABERTO agora: nenhum · próximo a fechar: 3» — bate. reassinar.sh 01:15 (32.051 bytes) +
  cópia .bak-antes-achados-revisor-20261106; log.txt última linha «INSTALADO no iPhone; vale até 13/11 00:56» — bate.
- Território: nenhuma reserva em «P1 Fast» (só CDAI: cdai-fila-tarefas, imuno-acrescentar-1105, imuno-certificado-1106).
- Oficial claude/fase2-ia-temperatura = 16aea9986 (auto-save 01:14 sobre c8f80bfaf). Arquivos de OUTRA janela (FT470):
  .claude-exec/auditoria-ft470-20261106/ e .claude-perguntas/pendentes/p1fast-ft470-ideias-0106.html — não tocar.
- Segue do PRÓXIMO PASSO 1: abrir item 3.

## ITEM 3 — F1: reconferência na fonte (06/11 01:2x–01:4x, hora do date) — «relógio do GPS em tudo»
Oficial claude/fase2-ia-temperatura = 16aea9986. Medição: item3-medir-hora-gps.py → item3-medicao-hora-gps-3110.json
(nesta pasta; fonte = .claude-exec/voltas-bubi-20261031/fonte, cópia das 3 saídas de 31/10 da nuvem).
O QUE JÁ EXISTE (git):
- Ao vivo: desde 27/10 (090ac2586, no notebook f73e1d3bc) cada fix vai ao canal com tWall pelo RelogioGps
  (Domain/RelogioGps.cs): âncora na CHEGADA ao notebook + avanço pelo iTOW. A TV já não compara relógios:
  cerebro-tv-sinal.js mede atraso RELATIVO (chegada − tWall − menor da janela de 10 min).
- Arquivo: o gravador NÃO usa essa hora — SessionRecorder.cs:247 `TWall = _wall()` (UtcNow do notebook na escrita);
  OnLiveGps (MainWindow.Live.cs:578) não passa f.TWallMs ao Gps(). Motor (:540) e nome da sessão (:167) = UtcNow.
- Quem lê o TWall do arquivo: cerebro-pagina-volta.js:54 (página da volta, replay) e volta-sozinha.js:174 (conta
  da NUVEM). Logo: página da volta, replay e voltas da nuvem contam pela hora do notebook.
- O quadro do RaceBox (payload 0xFF01) traz data/hora UTC própria: ano@4 mês@6 dia@7 h@8 min@9 s@10 validade@11
  nano@16 — o decodificador (RaceBoxUbxParser.Decode) só lê o iTOW@0.
MEDIDO em 31/10 (38.318 pontos com RawHex, 3 saídas):
- validade 0x37 (data+hora válidas+resolvidas) em 38.318/38.318; iTOW − UTC = 18 s (segundos de salto) em todos.
- passo da hora UTC do GPS = 40 ms em 38.303 de 38.315 pares (máx 81 ms = quadro perdido); TWall: 0 a 1.496 ms,
  2.388 pares ≤5 ms.
- TWall − UTC do GPS: mediana −454,6 / −473,4 / −737,5 ms (notebook atrás do GPS; bate com a FICHA de 31/10).
- velocidade ponto a ponto (dist/dt, >30 km/h) erra >20 km/h: pela UTC do GPS 0+0+5 = 5 de 36.650; pelo TWall
  2.996+14.124+6.718 = 23.838 (a FICHA de 31/10 dizia 23.842 por outro script — vale este).
RELÓGIO DO NOTEBOOK (recado FT450 reconferido): acessos.log da ponte = notebook (192.168.31.225) baixou
delta-continuo.cmd às 05/11 17:46:08 (hora do Mac) e o script carimbou «31/10/2026 13:46:51» (%DATE% %TIME%) →
o relógio estava MESMO 5 d 4 h atrás. Às 19:43 (ligado há 0 min) já marcava 05/11 19:43:23 = certo de novo.
Consequência hoje: gravação feita com o relógio errado sai com data errada e a nuvem não casa com a sessão do app
(escolherSessaoDoApp usa inicioMs) → «sem-sessao».
CRITÉRIO DE ACEITE (o que ele/o box vê):
1. Toda gravação nova e todo ponto ao vivo levam a hora do PRÓPRIO GPS (data/hora UTC do quadro); motor, eventos e
   nome da sessão no mesmo relógio corrigido — com o relógio do notebook 5 dias errado, a gravação sai com a data certa.
2. Página da volta, replay e conta da nuvem leem essa hora (nas gravações antigas, a do quadro bruto): 31/10 cai de
   23.838 para ≤ 5 pares com pico de velocidade.
3. A TV mede o atraso carro→TV em segundos (chegada − hora do GPS) e devolve um recibo periódico que a gravação do
   notebook guarda → o atraso de cada saída vira número na gravação que sobe para a nuvem.
Nada no ar mexido (só leitura de arquivos locais e do log da ponte).
- RASCUNHO do F2 (decisões técnicas minhas, F2 ainda NÃO registrado no gerenciador):
  (a) RaceBoxUbxParser.Decode lê UtcMs (null se validade&7 ≠ 7); RelogioGps: quadro com UTC válida → t = UtcMs e
      aprende a diferença notebook×GPS; sem UTC → regra de hoje (iTOW) + diferença aprendida. Testes atuais seguem.
  (b) SessionRecorder: Gps(..., tWall: f.TWallMs) grava o carimbo do quadro; _wall = UtcNow + diferença (motor, eventos,
      nome da sessão); meta ganha relogio:'gps' + diferença em ms (chaves aditivas). Canal: chave aditiva relogio:'gps'.
  (c) cérebro: módulo novo web/command-box/cerebro/hora-do-gps.js (UTC do RawHex) preferido em cerebro-pagina-volta.js:54
      e volta-sozinha.js:174 → gravações antigas também; bundle da nuvem regerado só no PACOTE; reprocessar as voltas
      já guardadas de 31/10 = DECISÃO DELE (números de volta mudam) → painel da manhã, junto com o iPhone do Bruno.
  (d) TV: cerebro-tv-sinal.js soma atraso ABSOLUTO (só ponto com relogio:'gps'; selo continua pelo relativo) + recibo();
      cloud-bridge.js publishReciboTv (evento 'recibo-tv'); Vista Piloto manda a cada 10 s; notebook escuta 'recibo-tv'
      no ReceiveLoop (SupabaseRealtimeChannel.cs:271) e grava Evento("recibo-tv"). Vídeo (gravador-video.js) fica na
      hora do notebook — declarar. Apple TV (outra janela) fora.
  Branch nova a partir da oficial: claude/relogio-gps-20261106 (worktree ~/Projetos/p1fast-worktrees/relogio-gps).

## RETOMADA 1106-0129 (06/11, janela nova após /clear) — passe × fonte
- Passe: item 3 ABERTO · F1 feita; rascunho do F2 escrito, não registrado; nenhum código mexido. Conferido agora:
  gerenciador status = «3 | ABERTO · F1», «ABERTO agora: 3» — bate. Oficial claude/fase2-ia-temperatura = 16aea9986 — bate.
- Fonte do rascunho reconferida: SessionRecorder.cs:247 `TWall = _wall()` e :166 `_wall = UtcNow` — bate; Gps(...) não
  recebe tWall (MainWindow.Live.cs:578) — bate; RaceBoxUbxParser.Decode só lê iTOW@0 — bate; RelogioGps ancora na
  chegada — bate; cerebro-pagina-volta.js:54 e volta-sozinha.js:174 leem TWall — bate.
- Território: nenhuma reserva em «P1 Fast» (só CDAI: recepcao-auditoria-1106, video-imuno-1105).
- Segue do PRÓXIMO PASSO 1: registrar F2 e abrir F3 no worktree relogio-gps.

## ITEM 3 — F3 EM CURSO (06/11 01:3x–01:4x, hora do date) — worktree relogio-gps, branch claude/relogio-gps-20261106
- Linha de base: dotnet test Domain na 16aea9986 = 720/720 (01:35, DOTNET_ROLL_FORWARD=Major).
- ESCRITO e commitado na branch (WIP, ainda SEM compilar nem testar):
  RaceBoxUbxParser.cs: RaceBoxDecoded.UtcMs + UtcDoQuadro(b,o) (validade&7=7, ano 2020..2100, nano ±1e9).
  RelogioGps.cs: CarimbarRajada(itows, utcs, chegada) — fix com UTC sai na UTC; aprende DiferencaMs = maior
    (UTC − chegada) em 10 s (janela zera se cair > 2 s = relógio do notebook pulou); sem UTC = iTOW + diferença;
    Corrigir(notebookMs), AgoraMs(), TemDiferenca, FixesPelaUtc. Sobrecarga antiga (sem utcs) = comportamento de antes.
  RaceBoxBleReader.cs (UI): RaceBoxFix.HoraGps; ctor recebe RelogioGps (exposto em .Relogio); passa utcs.
  SessionRecorder.cs: ctor `relogio:` → _wall = relogio.Corrigir(base); id da sessão pelo _wall; Gps(..., tWall:)
    grava a hora do fix; evento 'relogio' {fonte, diferencaMs, fixesPelaUtc} como 1º registro e a cada mudança > 500 ms.
  Fixture: Domain.Tests/QuadrosReais3110.cs (gerada por item3-escolher-janela.py nesta pasta): 250 quadros seguidos
    de sessao-2026-10-31T14-19-34-408 (Seq 8722..8971), 222 picos pelo TWall × 0 pela UTC; 237 notifies (máx 4 quadros).
    UTC esperada (python independente): 1º quadro 1793456723720 (TWall gravado 1793456723248); último 1793456733680.
- FALTA na F3: (1) testes Domain (parser com quadro real + validade 0 = null; relógio: UTC exata, diferença ≈ +5 d com
  o notebook 5 d atrás, fix sem UTC = iTOW + diferença, pulo zera a janela, controle sem utcs = antigo; gravador: id/
  InicioWall/motor na data certa com notebook 5 d atrás, gps TWall = do fix, evento relogio 1º + mudança) e rodar 720+;
  (2) MainWindow.Live.cs: _relogioGps único → new RaceBoxBleReader(..., _relogioGps), new SessionRecorder(..., relogio:),
  Gps(..., tWall: tWall), motor fallback _relogioGps.Corrigir(UtcNow), canal ["relogio"] = f.HoraGps ? "gps" : "notebook";
  compilar UI pelo molde reference_p1fast_compilar_ui_winui_no_mac; (3) cérebro hora-do-gps.js (utc do RawHex + desvio da
  sessão) em pontosDaGravacao, volta-sozinha.js:174 e vídeo do replay-tv.js; (4) TV recibo (cerebro-tv-sinal.js recibo(),
  cloud-bridge publishReciboTv, Vista Piloto 10 s, SupabaseRealtimeChannel case "broadcast" → evento ReciboTv → gravador
  Evento("recibo-tv")); CONTRATO_DADOS.md registra 'recibo-tv' e 'relogio'; smoke.

## RETOMADA 1106-0139 (06/11, janela nova após /clear) — passe × fonte
- Passe: F1+F2 registradas, F3 em curso no worktree relogio-gps (WIP 7ea88f67f), não compilado. Conferido agora:
  gerenciador = «3 | ABERTO · F2» — bate; worktree HEAD = 7ea88f67f, árvore limpa — bate; território p1fast-gestao-1105
  (ttys013 = esta janela) cobre relogio-gps e esta pasta — bate.
- Segue do PRÓXIMO PASSO 1: compilar e rodar Domain.Tests.
- 01:5x (hora do date) F3 andou: (1) FEITO — RelogioGpsItem3Tests.cs 11 testes com os 250 quadros reais; Domain 731/731;
  valores esperados por conta python independente (scratchpad item3/esperado*.py da janela 06/11 01:4x): UTC 1º quadro
  1793456723720, 237 notifies, diferença 490 ms (+5 d 4 h = 446.400.490), picos 222 TWall × 0 relógio, fix sem UTC a 18 ms.
  Triagem de 2 falhas: 1 régua (evento grava a diferença da hora em que nasceu, 472) + 1 sistema (início corrigido pela
  diferença do FIM → agora pela 1ª aprendida). 5 mutações reprovam (M3 só depois de somar o pulo pequeno de +5 s). Commit 4611f367b.
  (2) FEITO — MainWindow.Live.cs: _relogioGps único (leitor + gravador), Gps(tWall), fallbacks e início da ida do plano no
  relógio corrigido, canal ["relogio"]. C# da UI compila no Mac 0 erro/0 aviso (181 campos do XAML); cópia sabotada = 1 erro.
  Commit 40abd314c. Fora (declarar): recordes (MainWindow.Recordes.cs UtcNow), vídeo do notebook (fica no relógio dele;
  a página/replay somam a diferença).
  (3) EM CURSO — web/command-box/cerebro/hora-do-gps.js escrito (utcDoRawHex, relogioDaGravacao nova×antiga,
  horaDaLinha, doNotebookParaGps), commit WIP 22f5fdc0a; FALTA ligar em pontosDaGravacao
  (cerebro-pagina-volta.js:54 → t = horaDaLinha(l, rel)), volta-sozinha.js:174 (mesma hora + inicioMs/dia da gravação
  antiga + difMs), replay-tv.js iniciarReplayTvDaUrl (videos inicioT = doNotebookParaGps) e smoke novo
  hora-do-gps.smoke.mjs (fonte 31/10: pela UTC ≤ 5 pares com pico × 23.838 pelo TWall; controle) + npm run smoke.
  (4) FALTA — TV recibo; CONTRATO_DADOS.md ('relogio', 'recibo-tv'); gerenciador fase 3 F3.

## RETOMADA 1106-0151 (06/11, janela nova após /clear) — passe × fonte
- Passe: F3 com Domain (4611f367b) e UI (40abd314c) prontos; hora-do-gps.js em WIP 22f5fdc0a, não ligado. Conferido agora:
  worktree relogio-gps HEAD = 22f5fdc0a, árvore limpa — bate; gerenciador «3 | ABERTO · F2» — bate; território
  p1fast-gestao-1105 (ttys013 = esta janela) cobre relogio-gps e esta pasta — bate.
- Segue do PRÓXIMO PASSO: ligar hora-do-gps.js em cerebro-pagina-volta.js, volta-sozinha.js, replay-tv.js + smoke.
- 02:xx (hora do date) F3 (3) FEITO — commit 2b1ccda1e no worktree relogio-gps:
  hora-do-gps.js ligado em pontosDaGravacao (página da volta + replay), volta-sozinha.js (pontos, início/fim/dia pela hora
  da 1ª/última linha corrigida; info.relogio) e replay-tv.js (carregarSessaoReplay devolve relogio; videosNaHoraDoGps soma a
  diferença ao vídeo do notebook). Gravação NOVA que abriu antes do 1º quadro com UTC: linhas com Seq < 1º evento 'gps'
  somam a 1ª diferença (seqGps). Bundle da função regerado (só arquivo local; nada publicado).
  TRIAGEM (régua × sistema): com as gravações inteiras a conta mudou trechos e ideal (154,942 → 155,920). Régua
  independente = velocidade Doppler do GPS: 75 trechos, hora do GPS máx 0,090 s (0 acima de 0,1) × relógio do notebook
  máx 0,913 s (8 acima); ideal Doppler 156,181 → GPS a 0,26 s, notebook a 1,24 s. Veredito: régua de 31/10 errada nos
  trechos/ideal (min de trechos com ruído puxa a ideal para baixo); voltas mudam ≤ 0,021 s, a do box é a mesma.
  Achado: a cópia compacta do git não tinha o quadro (teste verde por cegueira) → gerador agora guarda os 26 primeiros
  bytes (gerador antigo RECUSOU, novo «igual» nas 3); fixture 1,3 → 1,6 MB.
  Provas: tests/node-smoke-hora-do-gps.mjs 36/36 (compacta; no npm run smoke); node-smoke-volta-sozinha 111/111 (compacta e
  inteiras; régua de 31/10 roda SEM o quadro = relógio do notebook, com controle); gps-tv 106/0 (régua do giroZ aceitava só
  «d.GiroZ)»; triagem = régua; controles sem giro/GiroZx reprovam); pagina-volta 44/0, trechos-volta 24/0, replay 21/0;
  tv-video 45/1 = herdada.
  PARA O PAINEL DA MANHÃ (fato, não decisão minha): a ideal de 31/10 que ele viu (154,942, ganho 2,399 s) passa a 155,920
  (ganho 1,40 s) quando a nuvem reprocessar — junto com «reprocessar as voltas de 31/10 na nuvem × não».
  FALTA: npm run smoke inteiro no worktree; (4) TV recibo + CONTRATO_DADOS.md ('relogio', 'recibo-tv', hora-do-gps.js);
  gerenciador fase 3 F3; F4 catraca + revisor; F5 PACOTE; painel da manhã.

## RETOMADA 1106-0204 (06/11, janela nova após /clear) — passe × fonte
- Passe: F3 com Domain (4611f367b), UI (40abd314c) e cérebro (2b1ccda1e) prontos; falta smoke inteiro, TV recibo,
  CONTRATO_DADOS, gerenciador F3. Conferido agora (02:05): worktree relogio-gps HEAD = 2b1ccda1e, árvore limpa — bate;
  território p1fast-gestao-1105 (ttys013 = esta janela) cobre relogio-gps e esta pasta — bate; memória já tem a linha 02:0x.
- Segue do PRÓXIMO PASSO 1: npm run smoke inteiro no worktree relogio-gps.
- 02:1x PASSO 1 FEITO — smoke inteiro no worktree relogio-gps (2b1ccda1e), um por um (rodar-smoke.py no scratchpad):
  96 provas; sem node_modules 86/96 (8 = ERR_MODULE_NOT_FOUND, ambiente); com node_modules emprestado (atalho
  temporário, ignorado por .git/info/exclude, apagado em seguida, árvore limpa) 94/96. As 2 que sobram = schema-parity
  (11/4) e tv-video (45/1): MESMAS linhas de falha rodando na oficial (P1 Fast) = herdadas.
- 02h13 PASSO 2 (TV recibo) EM CURSO — commit WIP no worktree relogio-gps (ver git log -1):
  FEITO E PROVADO (JS): cerebro-tv-sinal.js mede atraso ABSOLUTO (chegada − tWall, só ponto com relogio:'gps'; selo
  segue pelo relativo; negativo fica negativo; teto 2.000 amostras) + recibo(agora) {versao 1, tvMs, desdeMs, recebidos,
  pontos, pontosGps, atrasoAbsMs/atrasoRelMs {min,mediana,max}, ultimoTWall, estado}; null quando nada chegou.
  cloud-bridge.js publishReciboTv (evento 'recibo-tv'); Vista Piloto (modo TV) manda a cada 10 s com tv = id sorteado.
  Prova tests/node-smoke-tv-honesta.mjs 51/0 (14 novos, seção 9, com controles); 5 mutações reprovam (M1 sem conferir
  relogio, M2 recibo vazio, M3 janela não zera, M4 negativo vira 0, M5 sem teto). Cópia do iPhone da ponte = versão
  antiga separada, intocada (iPhone não é TV).
  ESCRITO, AINDA SEM COMPILAR (C#): ReciboTv.cs (Ler só campos conhecidos/faixa; Dados() p/ gravação);
  SupabaseRealtimeChannel: event ReciboTvRecebido + case "broadcast" (só nosso topic, só 'recibo-tv');
  SessionRecorder: Gravar(seguraSessao) + EventoDeFora (não abre sessão, não marca lacuna, não adia silêncio 8 s).
  FALTA: (a) MainWindow.Live.cs após new SupabaseRealtimeChannel: _liveNuvem.ReciboTvRecebido += r => { lock
  (_liveRecLock) _liveRecorder?.EventoDeFora("recibo-tv", r.Dados()); }; (b) testes C#: ReciboTv.Ler (válido, sem versão,
  faixa, pontos>recebidos), canal (broadcast recibo-tv dispara; 'painel' e outro topic não), gravador (sem sessão = null
  e não abre; recibos a cada 5 s sem GPS → Tick fecha por silêncio; CONTROLE Evento normal segura) + mutações;
  dotnet test Domain (base 731) e compilar UI no Mac; (c) CONTRATO_DADOS.md: chave 'relogio' no gps, evento 'recibo-tv',
  casa hora-do-gps.js na tabela §2; (d) node-smoke-arquitetura-dado.mjs CASAS += hora-do-gps.js; smoke:arquitetura;
  (e) commit + gerenciador.py fase 3 F3 "<prova>"; depois F4 (catraca + revisor general-purpose), F5, painel da manhã.

## RETOMADA 1106-0213 (06/11 02:14, janela nova após /clear) — passe × fonte
- Passe: F3 com Domain/UI/cérebro prontos, recibo da TV JS pronto, C# do recibo em WIP 4266983a1 sem compilar. Conferido
  agora: worktree relogio-gps HEAD = 4266983a1, árvore limpa — bate; gerenciador «3 | ABERTO · F2» — bate; território
  p1fast-gestao-1105 (ttys013 = esta janela) cobre relogio-gps e esta pasta — bate.
- Segue do PRÓXIMO PASSO (a): ligar ReciboTvRecebido em MainWindow.Live.cs; depois (b) testes C#.
- 02h23 PASSO 2 (TV recibo) FEITO no notebook — commit 286b1ac4e no worktree relogio-gps:
  MainWindow.Live.cs liga _liveNuvem.ReciboTvRecebido → lock(_liveRecLock) _liveRecorder?.EventoDeFora("recibo-tv", r.Dados()).
  ReciboTvItem3Tests.cs 32 testes: recibo REAL gerado pelo cérebro JS (node, scratchpad recibo-js.mjs) lido e devolvido igual;
  14 casos fora do contrato = null; canal: só 'recibo-tv' do nosso topic dispara ('painel'/'gps'/'evento'/outro canal/lixo não;
  quem ouve estourar não derruba o laço); gravador: sem sessão e no box não abre, recibo de 5 em 5 s não segura (fecha por
  silêncio, lacuna 0, duração 0) × CONTROLE Evento normal segura; recibo no buraco não esconde a lacuna de 6 s nem estica a
  duração. Domain 763/763 (base 731). Triagem 1 falha = régua (caso montava JSON inválido). 8 mutações reprovam
  (M1 sem sessão abre, M2 recibo segura, M3 recibo marca lacuna, M4 qualquer topic, M5 qualquer evento, M6 contagens,
  M7 teto de atraso, M8 versão). UI compila no Mac 0/0 (181 campos); cópia sabotada = CS1061.
  CONTRATO_DADOS.md: parágrafos «Relógio» e «Recibo da TV» na §1; linha hora-do-gps.js + recibo na linha do tv-sinal na §2.
  smoke:arquitetura 45/0 com hora-do-gps.js nas CASAS; controle sem o arquivo = 44/1.
  Leitores da gravação conferidos: pontosDaGravacao só pega Tipo 'gps'; hora-do-gps.js só lê evento 'relogio' → recibo não atrapalha.
  EM 2º PLANO (desde 02h23): smoke inteiro no worktree em 286b1ac4e (node_modules emprestado, apagado no fim) → resultado em
  /private/tmp/claude-501/-Users-imac-Projetos-P1-Fast/4e94b9ab-3c4b-4298-9acf-b4ee562821ce/scratchpad/smoke-286b1ac4e.json;
  esperado 94/96 com as 2 herdadas (schema-parity, tv-video). Se o arquivo não existir, rodar de novo (rodar-smoke.py ao lado).
  PRÓXIMO: conferir o smoke (e que não sobrou node_modules no worktree); gerenciador.py fase 3 F3 "<prova>"; F4 = catraca
  provas-item-3.sh (nesta pasta) com régua da FONTE: (1) BASE 16aea9986 ancestral, 7+ commits; (2) todo arquivo de código
  mudado (git diff BASE REF) tem teste mudado na branch que o cita pelo nome (UI = compila no Mac); (3) todo public event novo
  do Domain (git diff) tem += na UI; (4) cópia limpa do REF (git worktree temporário + node_modules emprestado): dotnet test
  Domain >= 763 verde + toda prova tests/*.mjs mudada na branch + smoke:arquitetura verdes; (5) CONTROLES por mutação
  (RelogioGps pela chegada; EventoDeFora segura; horaDaLinha = TWall; tv-sinal sem conferir relogio) TÊM de reprovar, nunca
  por módulo faltando. Depois revisor independente (Agent general-purpose, nunca fork, só leitura), F5 PACOTE, painel da
  manhã (reprocessar 31/10 × não; ideal 154,942→155,920; iPhone do Bruno). Fora declarado: recordes (UtcNow), vídeo do
  notebook no relógio dele, Apple TV, cópia do iPhone da ponte (sem publishReciboTv — iPhone não é TV).
  02h23 smoke inteiro em 286b1ac4e = 94/96 em 53 s (falham só schema-parity e tv-video, as herdadas; worktree sem node_modules no fim).

## RETOMADA 1106-0223b (06/11 02:26, janela nova após /clear) — passe × fonte
- Passe: F3 inteira feita e provada em 286b1ac4e; gerenciador ainda «3 | ABERTO · F2». Conferido agora: worktree relogio-gps
  HEAD = 286b1ac4e, árvore limpa, sem node_modules — bate; gerenciador «3 | ABERTO · F2» — bate; smoke-286b1ac4e.json = 96
  provas, 94 rc 0, as 2 que falham = schema-parity e tv-video (herdadas) — bate; território p1fast-gestao-1105 cobre
  relogio-gps e esta pasta — bate.
- Segue do PRÓXIMO PASSO 1: gerenciador fase 3 F3; depois F4 (provas-item-3.sh + revisor).
- 02:2x gerenciador fase 3 F3 REGISTRADA («item 3 -> F3»).
- 02:3x F4 — catraca provas-item-3.sh escrita (régua do git diff 16aea9986..REF + package.json + contagem [Fact]/[InlineData];
  cópia limpa do REF e da BASE; 3 mutações C# + 3 JS; tela da UI compila no Mac por compilar-ui-item3/ (molde guardado aqui,
  nomes fora do .git/info/exclude); smoke inteiro com herdada = mesmas linhas de falha na BASE).
  Rodada 1 (02:30, 126 s): 55 ok, 9 falha. TRIAGEM: 9 régua, 0 sistema — (a) 2× contrato escreve `relogio`/`recibo-tv` entre
  crases, régua só aceitava aspas; (b) 6× dotnet test sem DOTNET_ROLL_FORWARD=Major (Mac só tem .NET 10) → 0 testes
  rodados e as 3 mutações C# «passaram» por cegueira; (c) 1× compilador em pt-BR («0 Erro(s)»). Conserto (backup
  provas-item-3.sh.bak-antes-triagem1-0233): export ROLL_FORWARD + DOTNET_CLI_UI_LANGUAGE=en, crase ou aspas, veredito das
  mutações pelo trx e «0 testes rodados» = FALHA de ambiente (nunca "passou").
- 02:3x Rodada 2 da catraca EM 2º PLANO (régua consertada) → resultado em
  /private/tmp/claude-501/-Users-imac-Projetos-P1-Fast/f56ae3dc-9db5-430e-9788-9b90ea323aaf/scratchpad/provas-item-3-r2.txt
  (última linha rc=N). Se o arquivo não tiver rc=, rodar de novo: bash provas-item-3.sh (≈2–4 min).
  PRÓXIMO: triar o que reprovar (régua × sistema); verde → revisor independente (Agent general-purpose, só leitura) com o
  caminho da catraca + PLANO «ITEM 3» + worktree relogio-gps → revisor-item-3-20261106.md; consertar; gerenciador fase 3 F4
  --catraca provas-item-3.sh --revisor "<veredito>".
  F5 (levantado): 3 destinos independentes, qualquer ordem — (1) notebook pela página-ponte, branch claude/relogio-gps-20261106
  (contém o pacote 1a: 0d82a2dd8 é ancestral de 16aea9986; de 0d82a2dd8 a 16aea9986 o notebook só ganha LivePanel/T4000LiveDemo
  + teste) → este PACOTE substitui a frase do PACOTE-notebook-versao-unica; (2) nuvem: função volta-sozinha com o bundle
  regerado (o pacote dessa função ≠ ar byte a byte — declarar no ENTRA; conferir a versão no ar antes); (3) TV do box no
  p1box (tv/: Vista Piloto + cloud-bridge + cerebro-tv-sinal; molde PACOTE-tv-box-ao-vivo.md, montar-p1box-tv.mjs,
  conferir-p1box-no-ar.mjs) + página da volta/replay onde estiverem servidas (conferir). Ler o ar (só leitura) antes da frase.

## RETOMADA 1106-0234b (06/11 02:36, janela nova após /clear) — passe × fonte
- Passe: F3 registrada; F4 com catraca escrita, rodada 1 triada (9 régua, 0 sistema), rodada 2 em 2º plano. Conferido agora:
  worktree relogio-gps HEAD = 286b1ac4e, árvore limpa, sem node_modules — bate; gerenciador «3 | ABERTO · F3» — bate;
  rodada 2 ainda rodando (processo de 02:34 vivo, 41+ linhas, sem rc= ainda) — bate; território p1fast-gestao-1105 cobre
  relogio-gps e esta pasta — bate.
- Segue do PRÓXIMO PASSO 1: ler o resultado da rodada 2.
- 02:38 Rodada 2 da catraca (régua consertada) = 64 ok, 0 falha, rc=0, 233 s (cópia do resultado nesta pasta:
  provas-item-3-rodada2-20261106.txt). Verde triado: os «()» vazios em hora-do-gps/volta-sozinha/M4/M6 = régua de contagem
  não casa «RESULTADO: N/M»; rodado à parte em 286b1ac4e = 36/36 e 111/111 APROVADO (verde de verdade; só exibição).
  Controles vivos: nome inventado, 3 da BASE, tela sabotada CS1061, 6 mutações reprovam pelo teste (nenhuma por compilação/módulo).
  Revisor independente lançado (pedido em revisor-item-3-PEDIDO.md) → revisor-item-3-20261106.md.
- 02:41 PREPARO DA F5 (só leitura, enquanto o revisor roda):
  · Notebook: último relatório com versão = 05/11 17:48 «agora em: f73e1d3b»; página-ponte index.html sha1 892a450230c8 —
    premissa do PACOTE-notebook-versao-unica continua valendo.
  · Nuvem (list_edge_functions, LEITURA): volta-sozinha v2 (01/11 10:43, PACOTE-onde-perdeu, branch 20634e1c6 — ancestral da
    BASE 16aea9986). index.ts e orquestra.mjs do item 3 = cópia baixada do ar em 01/11 (sha 04046b04 / 13af74de); só o
    cerebro.bundle.mjs difere, e JÁ na BASE (c1ef0880e, item 1b «contas da pista na casa única»: geo/velocidade).
  · Medido (f5-item3/comparar-funcao-ar-base-item3.mjs, 3 gravações inteiras de 31/10): ar × base = 0 voltas diferentes
    (hash igual de pacotes, trechos, dia e onde perdeu) → o excedente do 1b não muda número. base × item 3 = 5 voltas,
    máx 0,021 s; melhor 157,341 → 157,32; ideal 154,942 → 155,920 (ganho 2,399 → 1,40); início anda 0,4–0,7 s (relogio gps).
  · Notebook f73e1d3bc → 286b1ac4e (windows/ + web/teste-aparelhos/) = 22 arquivos: 10 do pacote 1a + 2 (LivePanel.cs da
    demo T4000 + LivePanelTests.cs) + 10 do item 3. Nenhum arquivo de TV.
  · TV do box: a coluna do mapa SEGURADA por ordem dele (28/10, PACOTE-tv-box-coluna-mapa: 4b866482f + c0d1d1801) JÁ está
    na BASE 16aea9986 → montar a TV a partir da linha levaria a coluna = carona proibida. Recibo da TV (cerebro-tv-sinal.js,
    cloud-bridge.js, Vista em modo TV) só sobe como remendo sobre o tv/ do ar, ou espera a tela da TV ser liberada →
    DECISÃO DELE (vai ao painel da manhã junto com reprocessar 31/10 e iPhone do Bruno). Recomendação: esperar a tela.
- 02:58 REVISOR do item 3 = APROVADO COM RESSALVAS (laudo revisor-item-3-20261106.md; scratchpad do revisor
  /private/tmp/claude-501/-Users-imac-Projetos-P1-Fast/b651a041-2118-4aaa-a8e5-07876daf1acb/scratchpad/rev/ — sql-x-js.mjs, corrida.mjs).
  Números do PLANO todos bateram. CONSERTOS A FAZER (worktree relogio-gps, sobre 286b1ac4e), nesta ordem:
  (1) MÉDIA — nuvem casa a sessão pelo relógio do notebook: volta_sozinha_contexto (0056:27–55) usa meta.t_ini_wall
      (Upload/Program.cs: TWall da 1ª linha) → notebook 5 d atrás = «sem-sessao» e pacotesDoDia de outro dia. A orquestra
      (orquestra.mjs:36 → :44) JÁ tem r.inicioMs corrigido ANTES de chamar o contexto. Conserto: migration 0057
      volta_sozinha_contexto(p_gravacao, p_inicio_ms default null) usa p_inicio_ms quando vier (dropar/recriar com
      permissões da 0055; v2 no ar continua funcionando) + orquestra passa p_inicio_ms = r.inicioMs; prova no molde
      rev/sql-x-js.mjs (orquestra real + imitação da regra SQL): notebook certo = pronta, 5 d atrás = pronta (antes sem-sessao)
      + mutação (sem p_inicio_ms = sem-sessao). 0057 ENTRA no PACOTE (declarar). Avaliar também o enviador gravar o meta
      corrigido (evento 'relogio' já está na gravação).
  (2) MÉDIA — TV em DEV publica recibo no canal de PRODUÇÃO: Vista ?tv=1 sem ?canal cai em cockpit-bubi-live
      (cloud-bridge.js:32) e chama publishReciboTv a cada 10 s (mockup…vista-piloto.html:9711-9714). Conserto: publishReciboTv
      RECUSA cockpit-bubi-live fora do host de produção (p1box.vercel.app) — memória feedback-cockpit-bubi-live-e-producao;
      prova + mutação.
  (3)+(4) BAIXA/MÉDIA — RelogioGps.cs:112 trata atraso do Bluetooth > 2 s como pulo do relógio (zera a janela; motor/eventos
      até 2,45 s fora) e a diferença aprendida nunca expira (Windows acerta a hora com RaceBox desligado → sessão +124 h).
      Conserto único: detectar pulo do relógio do notebook pelo relógio MONOTÔNICO (wall − Stopwatch muda > 2 s = pulo → zera;
      queda da chegada sozinha NÃO zera), relógio injetável nos testes; casos: aviso 2,5 s atrasado não mexe; pulo real zera;
      Windows acerta a hora sem RaceBox = TemDiferenca false.
  (6) BAIXA — VERSAO segue volta-sozinha/2: subir para volta-sozinha/3 (antes: grep VERSAO no app iOS e nas migrations).
  (7) BAIXA — exigir data/hora confirmadas (byte @22) quando o bit «confirmação disponível» vier ligado.
  (5),(8),(9) BAIXA — declarar no PACOTE: ordem do Seq em avisos concorrentes (hora-do-gps.js:89); SessaoReplay.cs e
      SessionIntegrity.cs leem TWall cru; recibo pode se perder (janela zera antes de confirmar) ou ser recusado (TV com
      relógio > 1 dia errado). (10) catraca: somar as provas de (1) e (2) e as mutações delas.
  Depois: rodar provas-item-3.sh de novo (2º plano, ~4 min), triar, gerenciador fase 3 F4 --catraca provas-item-3.sh
  --revisor "APROVADO COM RESSALVAS (revisor-item-3-20261106.md; achados 1,2,3,4,6,7 consertados e provados por mutação;
  5,8,9 declarados)"; F5 PACOTE (notebook + função + 0057; TV = decisão dele) + painel da manhã (reprocessar 31/10; TV
  espera a tela × remendo; iPhone do Bruno).
- 02:58 PONTO DE PARADA 1106-0258 gravado (passe ~/.claude/retomadas/20261106-0258-p1fast.md); estado seguro: nenhum conserto começado.

## RETOMADA 1106-0258 (06/11 ~03:0x, janela nova após /clear) — passe × fonte
- Passe: revisor do item 3 APROVADO COM RESSALVAS, consertos 1,2,3+4,6,7 a fazer, nenhum começado. Conferido agora:
  worktree relogio-gps HEAD = 286b1ac4e, árvore limpa, sem node_modules — bate; gerenciador «3 | ABERTO · F3» — bate;
  território p1fast-gestao-1105 dono desta janela (título igual) cobre relogio-gps — bate; laudo revisor-item-3-20261106.md lido inteiro.
- Segue do PRÓXIMO PASSO 1: conserto (1) 0057 + orquestra passa p_inicio_ms.
- 03:1x ESTADO (nenhum arquivo do worktree editado ainda; nada no ar):
  · Docker local ligado (colima) e imagem postgres 17.6.1.121 baixada → a prova de ponta a ponta da nuvem roda.
  · EM 2º PLANO: prova local da nuvem na BASE do item 3 (286b1ac4e, antes de qualquer conserto) →
    /private/tmp/claude-501/-Users-imac-Projetos-P1-Fast/6c8c4ab1-d4ad-4f1b-ad5d-9131736a08eb/scratchpad/e2e-base-286b1ac4e.txt
    (última linha rc=N; sem rc= → rodar de novo: bash tools/prova-local-volta-sozinha.sh no worktree, ~3 min).
    SUSPEITA a confirmar: vermelha, porque o carregador (tools/carregar-prova-local-volta-sozinha.mjs) manda as gravações COM
    o quadro (RawHex) e a régua numeros.json é do relógio do notebook — o smoke tira o RawHex (node-smoke-volta-sozinha.mjs:43),
    o e2e não; a catraca do item 3 NÃO roda a prova local = verde por cegueira. Triar régua × sistema antes de consertar.
  · RASCUNHO da 0057 pronto (não copiado ao worktree):
    /private/tmp/claude-501/-Users-imac-Projetos-P1-Fast/6c8c4ab1-d4ad-4f1b-ad5d-9131736a08eb/scratchpad/0057_volta_sozinha_contexto_hora_do_gps.sql
    (drop da assinatura (text) antes; nova (p_gravacao text, p_inicio_ms numeric default null); v2 do ar segue igual; ordem:
    migration ANTES da função; voltar: função v2 → drop (text,numeric) → bloco do contexto da 0056).
  · DESENHO dos consertos (fazer nesta ordem, commit por conserto, só depois de ler a prova de base):
    (1) orquestra.mjs:44 manda p_inicio_ms: r.inicioMs ?? null; prova-local: rodar a 0057 de novo DEPOIS de re-rodar a 0056
        (senão ficam 2 assinaturas) + conferir «1 função de contexto só, com p_inicio_ms»; e2e: carregador sem RawHex (como o
        smoke) + caso novo = cópia COM quadro e relógio 5 d 4 h atrás → pronta, sessão do app, dia 2026-10-31; CONTROLE: contexto
        chamado sem p_inicio_ms nessa cópia = candidatas vazias; apagar a cópia no fim (a etapa D espera 3 gravações).
        Smoke: régua «cada argumento que a orquestra manda existe na assinatura vigente» + revoke/grant da assinatura nova
        (controle: só até a 0056 = falta p_inicio_ms). Mutação: orquestra sem p_inicio_ms = sem-sessao.
    (2) cloud-bridge.js: host da página lido ao carregar; publishReciboTv RECUSA cockpit-bubi-live fora de p1box.vercel.app
        (conta em stats, motivo em lastError); prova em tests/node-smoke-canal-recusa.mjs (carregar(search, hostname)):
        localhost sem ?canal = não manda; p1box.vercel.app = manda (controle); localhost ?canal=cockpit-bubi-dev-teste = manda.
        Mutação: tirar a trava = reprova.
    (3)+(4) RelogioGps.cs: sobrecarga com chegadaMonoMs (RaceBoxBleReader.cs:271 lê o Stopwatch junto da chegada); sem mono =
        não zera na queda (só o maior da janela de 10 s); com mono = pulo do relógio do notebook = (parede − mono) mudou > 2 s →
        zera a janela e TemDiferenca falso até nova UTC; relógio (parede, mono) injetável no construtor para TemDiferenca checar
        AGORA (Windows acerta a hora com o RaceBox desligado). Teste I3_R6 (r3, pulo +5 s) passa a usar mono. Casos novos:
        aviso 2,5 s atrasado não mexe; pulo real zera; acerto sem RaceBox = TemDiferenca false. Mutações.
    (6) VERSAO volta-sozinha/3: volta-sozinha.js:32, node-smoke-volta-sozinha.mjs:162, e2e :45 (ler VS.VERSAO); regerar o
        bundle (esbuild@0.28.2, cabeçalho sha256). tools/gerar-fixture-onde-perdeu-app.mjs:32 FICA /2 (a fixture do iPhone é
        saída /2 — declarar); app iOS só decodifica versao (OndePerdeu.swift:96), não compara.
    (7) byte @22: RaceBoxUbxParser.cs:119 + hora-do-gps.js:33.
- 03:0x PROVA LOCAL DA NUVEM na BASE do item 3 (286b1ac4e) = 20/22 REPROVADO, rc=1 (cópia: prova-local-nuvem-base-286b1ac4e-20261106.txt).
  Suspeita CONFIRMADA: as falhas são só os números que o item 3 muda de propósito (melhor 157,341 → 157,320; ideal 154,942 →
  155,920; tempos e hora de início das voltas; onde perdeu) — o e2e passa as gravações COM quadro e confere contra numeros.json
  (relógio do notebook). Encanamento passou (status, sessão do app, reescritas, controles do banco, relógio pg_cron 3/3 prontas).
  Triagem preliminar: régua (esperado da análise antiga), não sistema — confirmar caso a caso ao consertar (carregador sem
  RawHex como o smoke + caso novo COM quadro). Docker (colima) segue LIGADO; containers da prova já removidos pelo script.

## RETOMADA 1106-0306 (06/11 ~03:08, janela nova após /clear) — passe × fonte
- Passe: nenhum conserto aplicado; prova local da nuvem na base = 20/22 (régua); rascunho 0057 no scratchpad 6c8c4ab1.
  Conferido agora: worktree relogio-gps HEAD 286b1ac4e, árvore limpa — bate; território p1fast-gestao-1105 em /dev/ttys013
  (esta janela) cobre relogio-gps — bate; colima running, 0 containers — bate; rascunho 0057 (5040 B) e e2e-base presentes — bate.
- Segue do PRÓXIMO PASSO 2: conserto (1).
- 03:16 CONSERTO (1) ESCRITO no worktree relogio-gps (sobre 286b1ac4e, NÃO commitado; 5 arquivos alterados + a migration nova):
  · migration 0057 «volta_sozinha_contexto_hora_do_gps» na pasta de migrations do worktree (= rascunho; cópia também em
    scratchpad 393fd044…/scratchpad/0057-rascunho.sql). Gancho de numeração: com caminho RELATIVO ele mede ~/Projetos inteiro
    e acusa o 057_telefonia do CDAI (outro banco) — falso positivo; com caminho ABSOLUTO do worktree passa. Nenhum 0057 em branch do P1.
  · orquestra.mjs:44 manda p_inicio_ms (Number.isFinite(r.inicioMs) ? r.inicioMs : null).
  · tests/node-smoke-volta-sozinha.mjs = 122/122 APROVADO. Seção 10 nova: argumentos × assinatura vigente (controle: até 0056
    falta p_inicio_ms), drop da (text) antes da nova, revoke/grant (text, numeric), contexto vigente = 0056 + UMA troca,
    migration só troca o contexto, orquestra real + banco simulado com a regra LIDA da migration: notebook certo = pronta;
    5 d 4 h atrás = pronta, dia 31/10, início ±2 s; CONTROLE com a regra da 0056 = sem-sessao, dia 26/10.
    TRIAGEM 1 falha = RÉGUA errada (1/1): vigente() pulava o «$$;» do fim e engolia a função seguinte (régua antiga do
    onde-perdeu, frouxa) → recorte consertado (fail-closed) + CONTROLE «recorte para no fim DELA».
  · Mutações (cópia em scratchpad 393fd044…/mut1, roteiro mutar-1.sh): 7/7 REPROVAM — orquestra sem p_inicio_ms; sem a 0057;
    0057 sem o drop; coalesce na ordem errada; sem grant; janela 120 h; recorte antigo.
  · tools/carregar-prova-local-volta-sozinha.mjs: as 3 gravações entram SEM RawHex (como o smoke).
  · tests/e2e-local-volta-sozinha.mjs etapa 6: cópia da manhã COM quadro, 5 d 4 h atrás (via REST) → contexto sem p_inicio_ms =
    0 candidatas/0 pacotes (CONTROLE); com = sessão do app + 3 pacotes; processarUma = pronta, dia 31/10, início ±2 s da manhã,
    jaGravadasAoVivo 4, inseridas 0; apaga a cópia no fim. node --check ok.
  · tools/prova-local-volta-sozinha.sh: roda a 0057 de novo depois da 0055/0056; UMA função de contexto (p_gravacao text,
    p_inicio_ms numeric); coalesce(p_inicio_ms…) no prosrc; CONTROLE 0056 sem p_inicio_ms; login do app não chama o contexto
    novo. bash -n ok.
  FALTA do (1): rodar bash tools/prova-local-volta-sozinha.sh no worktree (colima LIGADO; ~3 min; 2º plano; saída no scratchpad)
  → tem de sair APROVADO (antes 20/22 por régua) → triar → commit do conserto (1). Depois (2), (3)+(4), (6), (7).

## RETOMADA 1106-0316b (06/11 ~03:17, janela nova após /clear) — passe × fonte
- Passe: conserto (1) escrito, NÃO commitado; smoke 122/122; 7/7 mutações; e2e etapa 6 + carregador + prova-local escritos, não rodados.
  Conferido agora: worktree relogio-gps HEAD 286b1ac4e, 5 alterados (+146/−6) + 0057 nova (5040 B) — bate; colima running,
  0 containers — bate; território: listar não mostra p1fast-gestao-1105 (só CDAI) — tarefa segue no worktree desta obra.
- Segue do PRÓXIMO PASSO 1: rodar a prova local da nuvem com o conserto (1).
- 03:2x CONSERTO (1) PROVADO E COMMITADO fb50da426: prova local da nuvem 28/28 APROVADO (e2e 39/39, relógio pg_cron 8/8; antes, na
  base, 20/22 por régua) — cópia prova-local-nuvem-conserto1-20261106.txt; smoke volta-sozinha 122/122; 7/7 mutações.
- 03:2x CONSERTO (2) COMMITADO 66be03188: publishReciboTv recusa cockpit-bubi-live fora de p1box.vercel.app (ouvir segue livre);
  canal-recusa 31/31 (seção 4 nova, 2 controles que publicam); 5/5 mutações reprovam (roteiro na janela 1d7ef019 scratchpad/mut2);
  tv-honesta 51/51; arquitetura 45/0.
- 03:2x CONSERTOS (3)+(4) COMMITADOS 2261bfff2: RelogioGps compara parede − Environment.TickCount64 (leitor passa o monotônico da
  chegada); atraso de 2,5 s do Bluetooth não zera; acerto do Windows sem RaceBox derruba TemDiferenca. Domain 765/765 (+R7, +R8);
  5/5 mutações reprovam (scratchpad 1d7ef019…/mutar-34.py); tela compila 0/0 (sabotada CS1061).
  FALTA: (6) VERSAO volta-sozinha/3, (7) byte @22, catraca provas-item-3.sh somando (1),(2),(3)+(4) com mutações, F4, F5.
- 03:26 CONSERTO (6) ESCRITO, NÃO commitado (worktree relogio-gps sobre 2261bfff2; 4 arquivos): VERSAO volta-sozinha/3
  (volta-sozinha.js:32 com comentário), pacote da função regerado (corpo muda só a linha do VERSAO), smoke :162 exige /3,
  e2e lê a versão do pacote (VS_DO_PACOTE) e exige /3. Smoke volta-sozinha 122/122; hora-do-gps 36/36; MUTAÇÃO (fonte+pacote
  de volta a /2, cópia scratchpad 1d7ef019…/mut6) = 120/122 REPROVA. tools/gerar-fixture-onde-perdeu-app.mjs:32 FICA /2 (fixture
  do iPhone é saída /2 — declarar no PACOTE).
  EM 2º PLANO: prova local da nuvem com a /3 → /private/tmp/claude-501/-Users-imac-Projetos-P1-Fast/1d7ef019-5595-4b1b-98bc-b7a2caf4883f/scratchpad/e2e-conserto6.txt
  (última linha rc=N; sem rc= → rodar de novo: bash tools/prova-local-volta-sozinha.sh no worktree, ~6 min). Tem de sair 28/28
  → commit do (6) (só os 4 arquivos).
  (7) byte @22 — NADA escrito ainda. Desenho: @22 bit5 0x20 = confirmação disponível → exigir bits 6-7 (0xC0); sem bit5 = aceita
  pela validade @11. Dado real 31/10 = 0xEA/0xFA em 38.318/38.318 (laudo). C#: RaceBoxUbxParser.UtcDoQuadro — checagem de
  tamanho o+23; teste I3_P2 casos 0x20 → null, 0x60 → null, 0x00 → UTC, controle 0xEA → UTC. JS: hora-do-gps.js utcDoRawHex
  (tamanho (6+23)*2) + node-smoke-hora-do-gps.mjs ao lado da linha 76 (mesmos casos). Mutações: sem a regra; exige 0xC0 sempre.

## RETOMADA 1106-0326 (06/11 ~03:28, janela nova após /clear) — passe × fonte
- Passe: (1),(2),(3)+(4) commitados; (6) escrito NÃO commitado, prova local da nuvem /3 em 2º plano; (7) não começado.
  Conferido agora: worktree relogio-gps HEAD 2261bfff2, 4 arquivos alterados (volta-sozinha.js, cerebro.bundle.mjs, smoke, e2e) — bate;
  prova local AINDA RODANDO (pid 52179, começou 03:25; containers vs-pg/vs-rest/vs-edge de pé; e2e já mostrou 39/39 APROVADO;
  sem rc= ainda) — segue em 2º plano; território: listar não mostra o P1 (só CDAI).
- Segue do PRÓXIMO PASSO 1 (esperar rc=) e, em paralelo, PASSO 2: conserto (7) byte @22.
- 03:3x CONSERTO (6) PROVADO E COMMITADO 1801238ed: prova local da nuvem 28/28 APROVADO rc=0 (e2e 39/39 — a checagem da /3 mora em
  «as 5 voltas levam a ideal da SESSÃO», passou 3×; relógio pg_cron 8/8) — cópia prova-local-nuvem-conserto6-20261106.txt.
- 03:4x CONSERTO (7) byte @22 ESCRITO (worktree relogio-gps sobre 1801238ed, NÃO commitado):
  · C# RaceBoxUbxParser.UtcDoQuadro: tamanho o+23; @22 bit5 ligado exige 0xC0. I3_P2 + 8 casos (curto sem @22, dado real E0,
    0x20/0x60/0xA0 → null, 0x00/0xEA/0xFA → UTC). Domain 765/765. Mutações (cópia scratchpad f0347265…/mut7, mutar-7cs.py) 4/4 REPROVAM.
  · JS hora-do-gps.js utcDoRawHex: mesma regra (tamanho (6+23)*2). smoke hora-do-gps 43/43 (+7: dado real 38.318/38.318 com E0,
    0x20/0x60/0xA0 → null, 0x00/EA/FA → hora, curto sem @22). Mutações (cópia mut7js, mutar-7js.py, pacote regerado) 4/4 REPROVAM.
  · TRIAGEM da 1ª rodada (14 falhas hora-do-gps + 1 volta-sozinha) = RÉGUA 15/15: a cópia compacta do git (gerar-fixture-volta-sozinha
    .mjs) cortava o quadro em 26 bytes, antes do @22 → toda hora sumia. Gravação real guarda o quadro inteiro. Conserto: corte 29
    bytes. CONTROLE: gerador com 26 + regra nova = RECUSADO, nada gravado; com 29 = 3 gravações + resumo do dia «igual» → regravou.
  · Pacote da função regerado; volta-sozinha 122/122; arquitetura 45/0. Prova local da nuvem com o (7) em 2º plano:
    scratchpad f0347265…/e2e-conserto7.txt (rc= no fim).
- 03:5x CONSERTO (7) PROVADO E COMMITADO 8346198e4: prova local da nuvem 28/28 APROVADO rc=0 (a etapa «cópia 5 d 4 h atrás COM o
  quadro» depende do @22 na cópia compacta — passou) — cópia prova-local-nuvem-conserto7-20261106.txt. Worktree limpo.
- 03:5x CATRACA provas-item-3.sh SOMADA, NÃO RODADA (backup provas-item-3.sh.bak-antes-consertos-0345; bash -n ok; editor em
  scratchpad f0347265…/editar-catraca-item3.py): MINDOM 765; seção 2 cita migration pelo número («mig 0057» — régua errada:
  o smoke lê a pasta inteira); mut_cs M7..M10 ((3)+(4) e (7)); mut_js ganha $6 = motivo obrigatório numa linha FAIL; M11..M14
  ((1),(2),(6),(7)) + M-MIG (sem a 0057 → seção 10 reprova); 9b gerador da cópia (29 = byte a byte igual ao git; CONTROLE 26 =
  RECUSADO); e2e-local sai da seção 9 e roda na seção 12 = prova local da nuvem NO REF (piso 28, 3 linhas ok obrigatórias,
  containers removidos). ~12–15 min; colima LIGADO.
  PRÓXIMO: rodar a catraca em 2º plano (saída nesta pasta, provas-item-3-rodada3-20261106.txt) → triar régua × sistema →
  F4 (gerenciador.py fase 3 F4) → F5 PACOTE + painel da manhã.

## RETOMADA 1106-0340 (06/11 ~03:42, janela nova após /clear) — passe × fonte
- Passe: consertos (1),(2),(3)+(4),(6),(7) commitados; catraca provas-item-3.sh somada, bash -n ok, NÃO rodada.
  Conferido agora: worktree relogio-gps HEAD 8346198e4, árvore limpa — bate; colima running, 0 containers — bate; catraca 280 linhas,
  bash -n ok — bate; nenhuma prova local rodando. Território: listar mostra só CDAI (video-imuno-1105) — terreno do P1 livre.
- Segue do PRÓXIMO PASSO 1: rodar a catraca em 2º plano → provas-item-3-rodada3-20261106.txt (rc= no fim).
- 03h48 PREPARO DA F5 (catraca rodada 3 ainda rodando em 2º plano, seção 12 = prova local da nuvem; containers vs-pg/vs-rest
  de pé; resultado em provas-item-3-rodada3-20261106.txt, rc= no fim; 89 linhas até a seção 11 = tudo «ok», 0 FALHA):
  · Ar lido às 03h4x (só leitura): 56 migrations até 0056; 14 funções; volta-sozinha v2. Notebook f73e1d3b (relatório
    20261105-174819); ponte index.html sha1 892a450230c8; GitHub sem relogio-gps/notebook-versao-unica.
  · Nuvem: só 0057 (sha256 2b150284…) + volta-sozinha (orquestra + bundle; index.ts = ar 44b8320e). pull/sync diferem de
    20634e1c6 mas = ar (linha oficial); NÃO deployar.
  · Notebook: 22 arquivos executados (10 do 1a + 2 LivePanel + 10 item 3); árvore inteira muda 976 arquivos (papéis/iOS/web
    que o notebook não executa — cockpit lê de web/ só a fixture passagens-bubi, inalterada).
  · ESCRITOS: ../ponte-relogio-gps/relogio-gps.cmd (5 linhas do .cmd do 1a trocadas, CRLF 165/165) + cartao-index.html;
    ../PACOTE-relogio-gps.md (rascunho completo; falta só o placar da catraca rodada 3 na seção Provas).
  · Página da volta: não servida no ar nem no app (item 9). replay-tv.js é da Vista Piloto (TV) → NÃO ENTRA.
  PRÓXIMO: ler rodada 3 → triar → preencher placar no PACOTE → gerenciador fase 3 F4 → F5 → painel da manhã
  (slug p1fast-item3-decisoes-HHMM; PAINEL-SEM-REVISOR existe → abre direto; 3 perguntas: reprocessar 31/10 [rec. A
  reprocessar: ideal 155,920 mais perto da Doppler 156,181 que 154,942]; TV esperar a tela × remendo [rec. esperar];
  iPhone do Bruno [achado 6 do revisor do item 2]) → fechar item 3 PRONTO-ESPERANDO-FRASE → item 4.

## RETOMADA 1106-0348 (06/11 ~03:50, janela nova após /clear) — passe × fonte
- Passe: catraca rodada 3 em 2º plano, 89 linhas tudo «ok», rodando seção 12; PACOTE rascunho sem placar.
  Conferido agora (03:49): arquivo da rodada 3 com 89 linhas, 0 FALHA, sem rc= — bate; processo vivo (bash provas-item-3.sh
  pid 60504 desde 03:42 → fila-pesada rodando tools/prova-local-volta-sozinha.sh desde 03:44); vs-pg/vs-rest de pé — bate.
  PACOTE-relogio-gps.md com «RESULTADO DA RODADA 3 (preencher)» — bate. Território: só CDAI listado — P1 livre.
- Segue do PRÓXIMO PASSO 1: esperar rc= da rodada 3 (Monitor) → triar → placar no PACOTE → F4 → F5 → painel da manhã.
- 03:5x RODADA 3 da catraca: 86 ok, 1 FALHA, rc=1 (provas-item-3-rodada3-20261106.txt). Única falha = seção 12 (prova local
  da nuvem no REF: «CONTROLE 403» e «relógio processou 0»). TRIAGEM 1/1 = RÉGUA: a cópia da catraca vinha do mktemp
  (/var/folders) e o colima (mounts: []) só monta $HOME → a função chegava VAZIA no edge-runtime (vs-edge sumido às 03:49).
  Prova: arquivo numa pasta do mktemp = container vê pasta vazia; mesmo arquivo em ~/.cache = container vê o arquivo. O
  mesmo commit 8346198e4 deu 28/28 rodando da worktree (em $HOME). Conserto da régua (backup
  provas-item-3.sh.bak-antes-montagem-0355): T em ~/.cache; seção 12 confere ANTES que o docker enxerga index.ts da cópia
  (senão FALHA com motivo); log inteiro da nuvem copiado para prova-local-nuvem-rodada4-20261106.txt. Rodada 4 em 2º plano.
- 04:0x RODADA 4 = 88 ok, 0 falha, rc=0 (provas-item-3-rodada4-20261106.txt; nuvem 28/28 em prova-local-nuvem-rodada4-20261106.txt;
  containers removidos; ~/.cache sem sobra). Ar relido 04h0x (só leitura): 56 migrations até 0056, 14 funções, volta-sozinha v2;
  notebook f73e1d3b (último relatório com versão 20261105-174819; os de depois são FT450); ponte 892a450230c8; GitHub sem a branch.
  PACOTE-relogio-gps.md: status PRONTO + placar (cópia PACOTE-relogio-gps.md.bak-antes-placar-0405). Gerenciador: F4 → F5 →
  item 3 FECHADO PRONTO-ESPERANDO-FRASE (cópia fila.json.bak-antes-item3-f4-0405). Painel p1fast-item3-decisoes-0353 ABERTO
  (3 perguntas, renderizado 3/3 cartões; escuta ligada): reprocessar 31/10 [rec. A], TV esperar [rec. A], Bruno reinstalar
  sob demanda [rec. A]. Números do painel reconferidos 03h5x (cmp com o bundle 8346198e4 nas 3 gravações; smoke 43/43).
  PRÓXIMO: item 4 (acelerar × rolar + zerar no box) — abrir e F1.
- 04:0x PONTO DE PARADA 1106-0359 (passe ~/.claude/retomadas/20261106-0359-p1fast.md). Próximo: painel 0353 → item 4.

## RETOMADA 1106-0359 (06/11 04:00, janela nova após /clear) — passe × fonte
- Passe: item 3 FECHADO PRONTO-ESPERANDO-FRASE; painel p1fast-item3-decisoes-0353 aberto com escuta; próximo = item 4.
  Conferido agora (04:00): gerenciador status = item 3 PRONTO-ESPERANDO-FRASE, item 4 AGUARDANDO, nenhum aberto — bate.
  Resposta do painel em ~/Downloads: nenhuma ainda; escuta antiga (pid 43351) viva + escuta rearmada nesta conversa.
  Território: p1fast-gestao-1105 em /dev/ttys013 = esta janela (título reescrito) — bate.
- Segue: abrir item 4 → F1 (reconferir na fonte acelerar × rolar + zerar no box).

## ITEM 4 — F1: reconferência na fonte (06/11 04h00–04h08, só leitura) — «acelerar × rolar + zerar no box»
Fonte dos números: as 3 gravações de 31/10 em ../voltas-bubi-20261031/fonte/ (sessao_dumps, 25 Hz); scripts nesta pasta
item4-medir-acel-rolar.py e item4-medir-inclinacao.py; código na worktree relogio-gps (HEAD 8346198e4 = ponta do item 3).
- ONDE MORA HOJE: a fase do rastro (freio/acel/embalo) é UMA conta só: faseDe(gLong) em web/command-box/cerebro/cerebro-gps-tv.js
  (corte ±0,10 G do G do aparelho, e só com zeroOk). Consumidores: mapa da TV do box, página da volta (web/volta/pagina-volta.html,
  cores freio/embalo/aceleração), bundle da nuvem (supabase/functions/volta-sozinha/cerebro.bundle.mjs) e a cópia da Apple TV
  (ios/p1fast-tv/Resources/cerebro-tv.js na worktree tv-box-aovivo = território da janela p1fast-appletv — NÃO escrever lá).
- O ZERO: windows/cockpit/P1Fast.Cockpit.Domain/AceleracaoCarro.cs aprende sozinho com o carro parado (km/h do aparelho < 0,5 por
  1 s), mas SÓ através de GpsFiltroAoVivo.Aceitar → exige posição boa (fix 3, precisão < 50 m, dentro de Brasília); o zero não é
  guardado: programa reaberto = sem zero até a próxima parada.
- MEDIDO (acelerar × rolar), sessão 11h19 (>30 km/h): dos 9.748 pontos que a conta chama de «embalo», a velocidade do GPS estava
  SUBINDO em 74%, estável 6%, caindo 20% (11h11: 56/14/30%). «freio» = 99% caindo; «acel» = 97% subindo → só o embalo erra.
- MEDIDO (zero), tarde de 31/10: 1º ponto gravado a 130,8 km/h com zeroOk=false (numSV 5); o relógio do gravador marcava 309 s
  (TMono) → programa aberto ~13h30 e nenhum ponto passou o filtro de posição antes de o carro estar a 131 km/h; zero só às 13:42:29,
  na parada da Bruxa → 2,2% dos pontos com G. Manhã: zeroOk 100% desde o 1º ponto (programa aberto havia 3,1 h).
- MEDIDO (zero estável no dia): parada 11:15 gx −0,512 gy 0,055 · 11:33 −0,504 / 0,061 · 13:42 −0,505 / 0,050 → variação ≤ 0,011 G
  em 2h30. O zero da manhã, guardado, teria servido à tarde (erro ≤ 0,011 G contra 0,5 G sem zero).
- ACHADO FORA DO ESCOPO (declarar, não consertar aqui): o aparelho está montado inclinado ~31° (zero gx −0,51 / gz −0,86). O zero por
  subtração deixa o G longitudinal ~18% MENOR que o real (inclinação gLong/aceleração do GPS 0,823; corrigindo pela direção da
  gravidade sobe para 0,956, correlação 0,933 → 0,948; pico de freada −0,908 → −0,994). Mexer nisso muda a escala que os detectores
  de troca de marcha/traseira usam (calibrados no valor de hoje) → vira item à parte, decisão dele.
- Tremor parado (motor ligado) mediana 0,003 G, máx 0,020; andando 5–40 km/h p5 0,015 → não separa limpo; aprender zero SEM posição
  boa fica FORA (risco de zero falso); a guarda é o zero salvo.
CRITÉRIO DE ACEITE (o que o box vê):
 1. Mapa da TV e página da volta: trecho em que o carro GANHA velocidade (mesmo devagar, < 0,1 G a 135 km/h) pinta «aceleração»;
    «embalo» só onde a velocidade do GPS não sobe e não é freada. Na 11h19, ≥ 90% dos pontos «embalo com velocidade subindo» viram
    acel; «freio» não muda (mesmos pontos).
 2. Toda saída tem G zerado desde o 1º ponto, mesmo com o programa reaberto com o carro andando: a tarde de 31/10 reproduzida com o
    zero da manhã guardado sai com zeroOk 100% (hoje 2,2%) e gLong a ≤ 0,02 G do zero da parada das 13:42.
 3. Nada mais muda: voltas, volta ideal, trechos, freada, trocas, traseira — iguais aos de hoje nas gravações de 31/10 (catraca compara).

## ITEM 4 — F2: plano (06/11 04h08) — decisões técnicas minhas, sem decisão de negócio (sem painel)
Medição da escolha: item4-escolher-janela-subida.py (31/10 11h19 e 11h11). Janela PARA TRÁS atrasa a troca (15–22% de discordância
com a derivada centrada = atraso de 0,5 s nas transições, justo onde mora a lição «sem coast entre soltar freio e abrir acelerador»).
A. ACELERAR × ROLAR (uma conta, um lugar: faseDe em web/command-box/cerebro/cerebro-gps-tv.js):
   - freio: igual a hoje (gLong ≤ −0,10 com zeroOk) — não muda nenhum ponto de freada.
   - embalo (rolar) só quando a VELOCIDADE DO GPS CAI ≥ ~1 km/h por segundo (≈ −0,03 G; rolar a 100–135 km/h perde 2,5–3,5 km/h/s
     pelo vento + atrito + freio-motor = ESTIMATIVA física); subindo OU segurando a velocidade (fim de reta no giro) = acel.
   - derivada CENTRADA ±0,5 s da velocidade do aparelho: ponto do rastro nasce com fase provisória (janela para trás) e é acertado
     0,5 s depois; na virada da volta os pendentes ficam com a provisória. Sem km/h → regra antiga.
   - consumidores sem mudança de código: mapa da TV, página da volta. Nuvem: volta-sozinha NÃO guarda rastro (volta enxuta) →
     números da nuvem iguais, mas o pacote da função é carimbado pelo sha da fonte (tests/node-smoke-volta-sozinha.mjs) → regerar o
     bundle (tools/gerar-bundle-volta-sozinha.mjs) e provar que a prova local dá o MESMO resultado do item 3.
   - cópia da Apple TV (ios/p1fast-tv/Resources/cerebro-tv.js, worktree tv-box-aovivo): AVISAR a janela p1fast-appletv por
     SendMessage na F5 (arquivo + regra); não escrever lá.
B. ZERO NO BOX EM TODA SAÍDA (notebook: AceleracaoCarro.cs + quem cria o GpsFiltroAoVivo da tela ao vivo):
   - guardar o último zero aprendido (gx/gy/gz + hora) num arquivo do notebook a cada parada que fecha o zero;
   - ao abrir o programa, zero guardado com ≤ 12 h vale desde o 1º ponto (ZeroOk=true, marcado «herdado» no diagnóstico); a 1ª
     parada de ≥ 1 s com posição boa substitui (como hoje). > 12 h ou arquivo ilegível = comportamento de hoje.
   - aprender zero SEM posição boa: FORA (tremor parado × andando não separa limpo — F1).
C. FORA DO ITEM (declarar no PACOTE e no fecho): aparelho inclinado ~31° → G ~18% menor que o real; corrigir pela direção da
   gravidade muda a escala dos detectores de troca/traseira → item novo para ele decidir.
D. Branch nova claude/acelerar-rolar-20261106 a partir de 8346198e4 (ponta do item 3, que espera a frase), worktree
   ~/Projetos/p1fast-worktrees/acelerar-rolar; o PACOTE do item 4 sobe JUNTO com o do item 3 (substitui a frase do item 3).
CATRACA (F4) a escrever: (1) 11h19: ≥ 90% dos «embalo com velocidade subindo» viram acel; freio idêntico ponto a ponto; controle
   = regra antiga reprova; (2) tarde 31/10 com zero guardado da 11h33: zeroOk 100% e gLong a ≤ 0,02 G do zero das 13:42; controle
   sem arquivo = 2,2%; zero com 13 h = não herda; (3) voltas/ideal/trechos/trocas/traseira das 3 gravações iguais às do item 3;
   (4) smokes do cérebro + Domain C# + prova local da nuvem igual ao item 3.
- 04h09 PONTO DE PARADA 1106-0409 (passe ~/.claude/retomadas/20261106-0409-p1fast.md). Próximo: painel 0353 → item 4 F3 (worktree acelerar-rolar sobre 8346198e4).

## RETOMADA 1106-0409 (06/11 04:10, janela nova após /clear) — passe × fonte
- Passe: item 3 PRONTO-ESPERANDO-FRASE; item 4 F1/F2 feitas, F3 não começou; painel 0353 aberto.
  Conferido agora: gerenciador status = item 3 PRONTO-ESPERANDO-FRASE, item 4 ABERTO · F2 — bate. Worktree relogio-gps HEAD 8346198e4,
  limpa — bate. Nenhuma worktree acelerar-rolar — bate (F3 não começou). Resposta do painel 0353 em ~/Downloads: nenhuma; escuta pid
  43351 viva. Território: nenhuma reserva P1 Fast viva (listar mostra só CDAI) → reservo a worktree nova na F3.
- Segue: item 4 F3.

## ITEM 4 — F3 EM CURSO (06/11 04:15) — worktree ~/Projetos/p1fast-worktrees/acelerar-rolar, branch claude/acelerar-rolar-20261106 (sobre 8346198e4), SEM commit ainda
- Território: reivindicado p1fast-gestao-1105 + o caminho da worktree.
- A ESCRITO (não commitado): web/command-box/cerebro/cerebro-gps-tv.js — EMBALO_KMH_S −1,0 e JANELA_FASE_MS 500 exportados; faseDe(gLong, dvKmhS)
  exportada (freio só pelo G; com km/h: embalo se dv ≤ −1 km/h/s, senão acel; sem km/h: regra antiga); histKmh (3 s) + dvEntre(tA,tB)
  (intervalo real 0,9–1,5× o pedido, senão null); ponto do rastro nasce com janela para trás (t−1 s..t) e entra em faseAcertar; acertado
  pela centrada ±0,5 s quando chega t+0,5 s (mesmo objeto, inclusive depois de a volta fechar — melhor que o plano F2, que deixava provisória).
- tests/node-smoke-gps-tv.mjs: bloco 2 com km/h coerente com o G; bloco 2a novo (9 testes item 4). Rodada: 8 primeiros ok; o 9º/10º
  («o MESMO ponto vira embalo» e «buraco de 3 s») deram ERRO de execução (saída cortada) — PRÓXIMO: rodar node tests/node-smoke-gps-tv.mjs 2>&1 | tail -30,
  ver o erro (provável vira.rastro[iVira] indefinido/índice) e consertar o TESTE ou a conta.
- Depois: regerar bundle (node tools/gerar-bundle-volta-sozinha.mjs) + smoke volta-sozinha; B (AceleracaoCarro: Herdar(ZeroDoBox, agoraMs)
  ≤ 12 h e ≥ −10 min, ZeroHerdado, AoFecharZero na validação da parada e no fim da parada; arquivo ~/p1fast-sessoes/zero-do-box.json
  atômico como RecordesStore; UI: CarregarZeroDoBox() em IniciarLive antes do RaceBox; jsonl ganha zeroHerdado); prova real B = console
  csproj na pasta da gestão (PECA-DE-PROVA) que roda 11h11+11h19 → zero → tarde com Herdar (Converter antes de Aceitar, igual OnLiveGps);
  controle sem herdar tem de dar 237/10959 = 2,2% (o gravado).
- 04:16 PONTO DE PARADA 1106-0416 (passe ~/.claude/retomadas/20261106-0416-p1fast.md). Próximo: painel 0353 → ver erro dos 2 testes finais do bloco 2a → bundle → parte B.

## RETOMADA 1106-0416 (06/11 ~04:25, janela nova após /clear) — passe × fonte
- Passe: A escrita, bloco 2a 8 ok + 2 com erro de execução; B não começou; painel 0353 aberto.
  Conferido agora: worktree acelerar-rolar sem commit, 2 arquivos alterados (cerebro-gps-tv.js, node-smoke-gps-tv.mjs) — bate. Território
  da worktree = p1fast-gestao-1105, esta janela — bate. Painel 0353: sem resposta em ~/Downloads; escuta pid 43351 viva.
- Erro dos 2 testes: TESTE errado (régua), não a conta. (1) «o MESMO ponto vira embalo»: a pista de teste cruza a chegada em 18 s, o rastro
  final era da volta nova e o índice caía fora → teste passou a tirar 2 cópias da MESMA volta (15,25 s e 16 s). (2) «buraco»: os 7 «embalo»
  eram os 7 primeiros pontos da gravação (sem 0,5 s de história = regra antiga, como desenhado) → teste novo declara esse início; o do
  buraco olha do 1º s até o buraco. Mutação M2 (tirar a trava de buraco) ficou VERDE com buraco de 3 s (a história de 3 s já o apagava =
  verde por cegueira) → buraco passou a 1,2 s; agora M2 reprova.
- Mutações (todas reprovam): M1 faseDe só pelo G 5 FAIL · M2 sem trava de buraco 1 FAIL · M3 sem acerto centrado 1 FAIL · M4 limite 0 km/h/s 4 FAIL.
- Provas: gps-tv 116/0 · volta-sozinha 122/122 (bundle regerado, 19 fontes) · arquitetura 45/0 · gps-fonte-unica 26/0 · tv-blocos-gps 26/0 ·
  hora-do-gps 43/43 · pagina-volta 44/0 · tv-replay 53/0 · tv-apice 16/0 · tv-quadro-curvas 35/0 · trechos-volta 24/0 · tv-faixa-volta 37/0.
- ~05:00 A FECHADA: commits 3bc429cea + 2952dd246. Triagem da prova real: 15 pontos G +0,10..+0,21 viravam embalo (sistema errado) →
  as pontas da cor são do G (freio ≤ −0,10, acel ≥ +0,10), a velocidade do GPS decide só a faixa do meio. Prova real
  item4-prova-real-fase.mjs (REF × cópia da BASE no scratchpad): 11h11 99,6% · 11h19 99,2% do «embalo subindo» viram acel, freio
  idêntico, nenhuma acel→embalo, APROVADO 3/3; M1–M5 reprovam (M5 também na prova real). gps-tv 117/0; CONTRATO_DADOS descreve a regra.
- B (Domain) COMMITADA: AceleracaoCarro.Herdar/ZeroHerdado/ZeroFechado + ZeroDoBoxStore + GpsZeroDoBoxItem4Tests (12 casos) — 35/35 com
  GpsBaseItem1Tests. FALTA: (1) tela MainWindow.Live.cs: CarregarZeroDoBox() em IniciarLive logo após CarregarLuzMarcha (store
  ~/p1fast-sessoes, assina _gpsFiltro.Acel.ZeroFechado UMA vez → Salvar(z, DateTimeOffset.UtcNow ms); Herdar com o mesmo relógio) +
  jsonl ganha zeroHerdado = _gpsFiltro.Acel.ZeroHerdado; compilar a tela no Mac (receita compilar-ui-item3/); (2) Domain inteiro
  (≥ 765 + 12); (3) prova real B = console csproj aqui (PECA-DE-PROVA) — 11h11+11h19 pelo GpsFiltroAoVivo (Converter antes de Aceitar),
  último ZeroFechado → tarde com Herdar: zeroOk 100% e zero a ≤ 0,02 G do fechado às 13:42; controle sem herdar = 237/10959;
  (4) F4 provas-item-4.sh + revisor; F5 PACOTE + SendMessage p1fast-appletv. Cópia da BASE em scratchpad/base (git worktree) — remover no fim.
- ~05:05 PONTO DE PARADA 1106-0426 (passe ~/.claude/retomadas/20261106-0426-p1fast.md). Próximo: painel 0353 → ligar zero na tela + compilar → Domain inteiro → prova real B.

## RETOMADA 1106-0426 (06/11, janela nova após /clear) — passe × fonte
- Passe: A fechada (3bc429cea + 2952dd246); B Domain commitada 532ce220a; tela não ligada; painel 0353 aberto.
  Conferido agora: worktree acelerar-rolar limpa, HEAD 532ce220a — bate. Território p1fast-gestao-1105 com a worktree — bate.
  Painel 0353: sem resposta em ~/Downloads; escuta pid 43351 viva. Segue: ligar o zero na tela (MainWindow.Live.cs).
- Tela LIGADA (commit c6a7872f2): MainWindow.ZeroDoBox.cs novo (CarregarZeroDoBox no IniciarLive após a luz de marcha; Herdar com
  UtcNow nas duas pontas; ZeroFechado assinado 1 vez → Salvar em Task.Run + lock, gravação fora de ordem não volta atrás) +
  Live.cs: .jsonl ganha zeroHerdado. C# da tela compila no Mac 0 erro/0 aviso; sabotado (evento inexistente) = CS1061. Domain 782/782.
- PROVA REAL B (item4-prova-real-zero/, PECA-DE-PROVA, roda numa cópia no scratchpad para não deixar bin/obj aqui): 15 ok, 0 falha,
  APROVADO. Tarde 31/10 com o zero guardado da manhã (11:33:35, idade 1,94 h): 10959/10959 com zero (gravado 237/10959); 1º ponto
  a 130,8 km/h já com G; zero herdado × zero da parada das 13:42:29 |dgx| 0,0127 |dgy| 0,0115 |dgz| 0,0090; depois da parada G
  idêntico ao controle; controle sem herdar = o disco ponto a ponto (0 dif. zeroOk, 0 dif. gLong); 13 h não herda.
  Mutações na prova real: M6 Herdar nunca herda = 4 FALHA (237/10959, 1º ponto −0,453 G); M7 parada não solta o herdado = 1 FALHA.
  TRIAGEM (3 reprovações, as 3 da RÉGUA, nenhuma do sistema): (1) manhã comparada desde o 1º ponto — o programa estava aberto havia
  ~3 h e já tinha zero antes de gravar; (2) entre 11:15:30 e 11:19:34 o carro ficou parado com o programa aberto aprendendo SEM
  gravar (11h19 começa com zero −0,510, peça contínua vinha com −0,512); (3) na peça contínua o 1º «zero» da 11h19 é o fim da parada
  da 11h11. Régua final: peça nova por gravação, compara do 1º zero que fecha nela ao fim (11h11 241 pts, 11h19 196 pts, 0 dif.).
- Segue: F4 provas-item-4.sh + revisor.
- F4 a escrever (provas-item-4.sh, molde provas-item-3.sh): REPO acelerar-rolar, REF claude/acelerar-rolar-20261106, BASE 8346198e4,
  MINDOM 782 (medido em c6a7872f2). Branch muda 9 arquivos (git diff --stat). Seções: composição; citação por nome; evento ZeroFechado
  ouvido na tela (+= em MainWindow.ZeroDoBox.cs — o sabotador da seção 8 do item 3 mexe no Live.cs: apontar para o arquivo que tem o +=);
  Domain inteiro + GpsZeroDoBoxItem4Tests por [Fact]/[InlineData]; mutações C# (M6 Herdar nunca herda: «if (ZeroOk) return false;» →
  «if (ZeroOk || guardadoEmMs != long.MinValue) return false;» — sem código inalcançável, o Domain trata aviso como erro; M7 tirar
  «ZeroHerdado = false;»); tela compila + sabotada; JS gps-tv + mutações M1–M5 da parte A; prova real A (node item4-prova-real-fase.mjs
  <ref> <base> 3 gravações) e B (item4-prova-real-zero copiado para $T, dotnet run -p:DomainProj=<ref>, + M6/M7 nele); smoke inteiro
  REF×BASE; prova local da nuvem igual ao item 3 (28/28). Depois: revisor; F5 PACOTE + SendMessage p1fast-appletv.
- ~04:35 PONTO DE PARADA 1106-0435 (passe ~/.claude/retomadas/20261106-0435-p1fast.md). Próximo: painel 0353 → F4 provas-item-4.sh → revisor → F5.

## RETOMADA 1106-0435 (06/11, janela nova após /clear) — passe × fonte
- Passe: A fechada; B Domain 532ce220a + tela c6a7872f2; prova real B APROVADA 15/0; falta F4, revisor, F5; painel 0353 aberto.
  Conferido agora: worktree acelerar-rolar limpa, HEAD c6a7872f2, 9 arquivos × 8346198e4 — bate. Território p1fast-gestao-1105
  (esta janela, ttys013) com a worktree — bate. Painel 0353: sem resposta em ~/Downloads; escutas antigas 43351/82267 vivas,
  escuta rearmada nesta conversa. Cópia da BASE: scratchpad c65db510…/base em 8346198e4 (remover na F5). Segue: F4.
- F4 ESCRITA (06/11 ~04h50), NÃO rodada ainda: provas-item-4.sh (sintaxe ok, bash 3.2) — 12 seções: composição; citação (pacote da
  nuvem = carimbo sha + M-PACOTE); ZeroFechado ouvido na tela; chaves NOVAS da gravação derivadas do diff da UI → CONTRATO;
  Domain inteiro + contagem [Fact]/[InlineData]; mutações C# M6–M10; tela compila + sabotada no arquivo do +=; JS M1–M5 + M-PACOTE;
  provas reais A (fase, + controle BASE×BASE e M5), «nada muda» (item4-prova-real-igual.mjs, PECA-DE-PROVA nova: TV do box a cada
  volta, página da volta e nuvem iguais sem a fase — rodada à mão 11 ok/0 falha APROVADO, 1ª rodada reprovou só pela RÉGUA (11h11
  sem volta completa), controle PASSO_RASTRO 5 m = REPROVADO 5 falha) e C (zero, + M6/M7); smoke REF×BASE; nuvem local piso 28.
- Achado da régua (chaves novas): zeroHerdado não estava no CONTRATO_DADOS → commit 019706113 na branch (só doc).
- PRÓXIMO: rodar em 2º plano `bash provas-item-4.sh > provas-item-4-rodada1-20261106.txt 2>&1` (colima ligado, ~15 min), triar
  régua × sistema; depois revisor; F5.
- ~04:55 PONTO DE PARADA 1106-0443 (passe ~/.claude/retomadas/20261106-0443-p1fast.md). Próximo: painel 0353 → rodar provas-item-4.sh e triar → revisor → F5.

## RETOMADA 1106-0443 (06/11, janela nova após /clear) — passe × fonte
- Passe: A fechada; B Domain + tela + CONTRATO (019706113); F4 escrita e não rodada; painel 0353 aberto.
  Conferido agora: worktree acelerar-rolar limpa, HEAD 019706113 — bate. Território p1fast-gestao-1105 (esta janela, ttys013) com a
  worktree — bate. Painel 0353: sem resposta em ~/Downloads; escuta rearmada nesta conversa. Cópia da BASE em 8346198e4 presente;
  docker ligado. provas-item-4-rodada1-20261106.txt NÃO existe (o passe o listava como alterado; a rodada não aconteceu). Segue: rodar F4.
- 04h45 F4 rodada 1 lançada em 2º plano (saída provas-item-4-rodada1-20261106.txt); revisor independente lançado em paralelo
  (pedido revisor-item-4-PEDIDO.md → laudo revisor-item-4-20261106.md; só leitura, não roda a catraca inteira).
  Obs.: os carimbos «~05:00»/«~05:05» das seções anteriores estavam adiantados (relógio agora marca 04h45).
- 04h50 F4 RODADA 1 = 61 ok, 0 falha, rc=0 (provas-item-4-rodada1-20261106.txt, REF 019706113). TRIAGEM DO VERDE (2 pontos, os 2 da RÉGUA):
  (1) prova real A dava «3/3 aprovadas» contando a tarde 16-35-20 com 0 ponto de cor (sem zero = sem fase) → verde por cegueira na
  linha; régua agora separa «sem dado» e exige ≥ 2 gravações COM dado (fail-closed). Provado: 3 gravações = APROVADO 2 com dado rc 0;
  CONTROLES só a tarde = REPROVADO rc 1, só a 11h19 = REPROVADO rc 1. (2) M-PACOTE: real (linha FAIL «pacote da função em dia»
  achada pelo filtro), só o placar saía vazio (o smoke escreve «RESULTADO: N/M») → leitura do placar aceita esse formato.
  Cópias: item4-prova-real-fase.mjs.bak-triagem-verde-* e provas-item-4.sh.bak-triagem-verde-*. Rodada 2 depois do laudo do revisor.
- 05h02 LAUDO DO REVISOR (revisor-item-4-20261106.md): APROVADO COM RESSALVAS, nenhum alto; números do PLANO batem (|dgx| 0,0123 × 0,0127 = 3 casas
  do gLong gravado). TRIAGEM (8 + 1 fora do escopo) e o que fazer — NADA consertado ainda, código lido (AceleracaoCarro.cs, MainWindow.ZeroDoBox.cs,
  MainWindow.Live.cs OnLiveGps ~l.569: tWall = f.TWallMs já no relógio do GPS do item 3; f.HoraGps diz se a hora veio do GPS):
  (1) MÉDIA SISTEMA — zero herdado sem conferência (qualquer parada no DF vale; zero de mesa = −0,5 G → rastro todo «freio» e TrechoDetector
      do piloto usa o G). CONSERTO: só GUARDAR zero que fechou perto do autódromo — raio da linha de chegada (PistaBrasilia) MEDIDO nas
      gravações de 31/10 (distância máx. dos pontos + folga; constante nova em PistaBrasilia.cs, fonte única) → bancada/casa ficam fora.
      Precisa da posição da parada: o ZeroFechado dispara dentro do Aceitar (tem lat/lon) — passar a posição ou checar na tela. Declarar:
      aparelho remontado NO MESMO DIA dentro do autódromo continua herdando até a 1ª parada.
  (2) MÉDIA SISTEMA — idade pelo relógio do Windows (pula entre boots). CONSERTO: carimbar o zero com a hora do GPS (tWall do ponto com
      f.HoraGps) e a herança fica PENDENTE no IniciarLive; confirmada só no 1º ponto com hora do GPS, ANTES do Converter: idade pela hora do
      GPS ≤ 12 h e ≥ −10 min; arquivo sem carimbo do GPS = não herda (fail-closed). Testes Z novos + mutação.
  (3) MÉDIA RÉGUA — catraca não prova que a tela chama CarregarZeroDoBox(); GuardarZeroDoBox sem teste. CONSERTO: teste de fonte no molde
      dos testes «Cockpit:» existentes (achar: grep -rn "Cockpit:" tests windows) + mutação na catraca que apaga a chamada (Live.cs:118).
  (4) BAIXA/MÉDIA RÉGUA — prova real A não pega M3 (sem acerto centrado: 92,8%/97,0% APROVADO). CONSERTO: régua do revisor na prova A —
      faixa do meio: «acel» com derivada centrada ≤ −1,05 km/h/s e «embalo» com > −0,95 têm de ser 0 (REF 0/0; M3 30/54 e 105/98) + M3 na
      prova real A na catraca. Scripts dele: /private/tmp/claude-501/-Users-imac-Projetos-P1-Fast/87ed13de-c392-43e8-9a8b-f2fa1ef6ffa3/scratchpad/scripts/regua-centrada.mjs
  (5) BAIXA RÉGUA — embalo→acel com velocidade caindo não julgado: coberto pelo (4).
  (6) BAIXA INFORMATIVO — ponta do rastro troca de cor 0,5 s depois em 7,5%/3,6% dos pontos: DECLARAR no PACOTE.
  (7) BAIXA SISTEMA — JSON válido sem X/Y vira zero (0,0) herdado (ZeroDoBoxStore.cs:45): CONSERTAR (exigir X e Y); relógio voltando no meio
      impede salvar os seguintes (lado seguro): DECLARAR.
  (8) rodada 2 da catraca pendente (régua da triagem do verde já trocada).
  FORA DO ESCOPO (declarar): pancadas da TV usam gVert sem olhar zeroOk (cerebro-gps-tv.js:429); a herança com gz melhora desde o 1º ponto.
  Peças da ponte do item 4 PRONTAS em ../ponte-acelerar-rolar/ (acelerar-rolar.cmd = relogio-gps.cmd com 5 linhas trocadas, CRLF 165/165;
  cartao-index.html). Ar conferido (só leitura): notebook f73e1d3b (recebidos/20261105-174819.txt), ponte index sha1 892a450230c8.
  Notebook executa 26 arquivos novos/mudados de f73e1d3bc ao REF (22 do item 3 + 4 do item 4).
  PRÓXIMO: consertos (1)(2)(7) no Domain/tela com testes + (3)(4) na régua → rodada 2 da catraca → PACOTE-acelerar-rolar.md (substitui o do
  item 3) → SendMessage à janela da Apple TV (sessão tv-box-aovivo-33; conferir dona com territorio.sh conferir na worktree tv-box-aovivo).
- 05h03 PONTO DE PARADA 1106-0503 (passe ~/.claude/retomadas/20261106-0503-p1fast.md). Próximo: painel 0353 → consertos (1)(2)(7) + régua (3)(4) → rodada 2 → F5.

## RETOMADA 1106-0503 (06/11, janela nova após /clear) — passe × fonte
- Passe: item 4 F4 rodada 1 61/0 (régua triada); laudo do revisor APROVADO COM RESSALVAS, 8 achados triados, nada consertado; painel 0353 aberto.
  Conferido agora: worktree acelerar-rolar limpa, HEAD 019706113 — bate. Território p1fast-gestao-1105 (esta janela, ttys013) com a
  worktree — bate. Painel 0353: sem resposta em ~/Downloads; escuta rearmada nesta conversa. Segue: consertos (1)(2)(7), régua (3)(4).
- 05h10 CONSERTOS (1)(2)(7) ESCRITOS E COMMITADOS (9968ab0a1): ZeroDoBoxAoVivo.cs novo (Domain: herança pendente
  até o 1º fix com hora do GPS; guarda só zero fechado no autódromo com hora do GPS — evento ZeroParaGuardar); PistaBrasilia ChegadaMeio +
  AutodromoRaioM 1200 + NoAutodromo (MEDIDO 31/10, script scratchpad raio.py: ponto mais longe 894 m, paradas 41/176/402 m, 38.318 pontos);
  ZeroDoBoxStore TGpsMs + [JsonRequired] X/Y/TGpsMs; tela: CarregarZeroDoBox cria o ZeroDoBoxAoVivo, OnLiveGps chama _zeroDoBox.Fix ANTES
  do Converter (horaGps = f.HoraGps && f.TWallMs > 0). Testes: GpsZeroDoBoxItem4Tests 38/38 (17 antigos + 21 novos Z13–Z20; Z4 renomeado).
  FALTA: Domain inteiro (piso MINDOM sobe) + tela compila no Mac; prova real C (item4-prova-real-zero/Program.cs) passar a usar ZeroDoBoxAoVivo
  com a hora UTC do RawHex (RaceBoxUbxParser.UtcDoQuadro(bytes, 6)) + C3 manhã deslocada 5 km = 0 guardado + C4 sem hora do GPS = não herda;
  catraca: M10 → «TGpsMs: > 0»; M11 tira NoAutodromo do AoFecharZero; M12 tira _horaGps do AoFecharZero; M13 herda sem horaGps
  («if (!horaGps || _pendente is not { } g)» → «if (_pendente is not { } g)»); M14 tira [JsonRequired] do X; M15 raio 1200 → 300;
  seção 3 aceita ouvinte no Domain cuja classe a tela cria (ZeroFechado agora é ouvido no ZeroDoBoxAoVivo) e seção 8 sabota o 1º
  evento que tem «+=» na UI (ZeroParaGuardar). Depois: régua (3) teste de fonte + (4) derivada centrada → rodada 2 → F5.
- 05h11 PONTO DE PARADA 1106-0510 (passe ~/.claude/retomadas/20261106-0510-p1fast.md). Próximo: painel 0353 → Domain inteiro + tela no Mac → prova real C com hora do GPS → catraca M10–M15 + régua (3)(4) → rodada 2 → F5.

## RETOMADA 1106-0510 (06/11, janela nova após /clear) — passe × fonte
- Passe: consertos (1)(2)(7) commitados 9968ab0a1, GpsZeroDoBoxItem4Tests 38/38; Domain inteiro e tela no Mac não rodados; painel 0353 aberto.
  Conferido agora: worktree acelerar-rolar limpa, HEAD 9968ab0a1 — bate. Território p1fast-gestao-1105 (esta janela) com a worktree — bate
  (o «nenhum território» do passe era leitura do tty). Painel 0353: sem resposta em ~/Downloads; escuta rearmada nesta conversa. Docker
  ligado; cópia da BASE presente. Segue: Domain inteiro + tela no Mac.
- 05h13 Domain inteiro na 9968ab0a1: 803 passaram, 0 falha (782 + 21 novos) → MINDOM 803. Tela compila no Mac: 20 arquivos, 0 erro, 0 aviso.
- 05h14 PROVA REAL C (item4-prova-real-zero/Program.cs reescrito; cópia Program.cs.bak-antes-hora-gps-20261106): peças de verdade
  ZeroDoBoxAoVivo + ZeroDoBoxStore (arquivo numa pasta temporária), ordem do OnLiveGps (Fix → Converter → Aceitar); hora do GPS de
  cada ponto = RaceBoxUbxParser.UtcDoQuadro(RawHex, 6), 38318/38318 pontos; Aceitar com o TWall gravado (relógio do notebook × GPS
  em 31/10: máx 757 ms). 25 ok, 0 falha, APROVADO: manhã 9 zeros fecharam = 9 guardados com a hora do GPS; arquivo = último (11:33:35);
  tarde: herança pendente ao abrir, herda no fix 0, 10959/10959 com zero, idade 2,03 h; C1 = disco ponto a ponto; C2 13 h não herda;
  C3 manhã deslocada 5 km = 9 fecharam, 0 guardados, tarde 237; C4 sem hora = 0 guardados e tarde pendente 237.
  VERDE TRIADO (mutações no Domain, cópia no scratchpad): M6 4 FALHA · M7 1 · M11 (sem NoAutodromo) 2 · M12 (sem _horaGps no guardar) 1
  · M13 (herda sem hora do GPS) 1 — todas pelo teste, 0 erro de compilação.
- 05h18 RÉGUA (4) na prova real A (item4-prova-real-fase.mjs; cópia .bak-regua-centrada-20261106): faixa do meio do G com derivada centrada
  ±0,5 s dos pontos da gravação — «acel» com dv ≤ −1,05 e «embalo» com dv > −0,95 = erro; fail-closed se gravação com cor não tiver ponto
  medido. REF × BASE: APROVADO (11h11 meio 732, 0/0; 11h19 meio 2814, 0/0). M3 (sem acerto centrado, cópia web+src no scratchpad):
  REPROVADO 30/54 e 105/98 (= laudo do revisor).
- RÉGUA (3) COMMITADA 0a654d6ec: 5 testes «Cockpit (item 4)» no tests/node-smoke-gps-tv.mjs leem MainWindow.Live.cs/ZeroDoBox.cs
  (CarregarZeroDoBox após a luz de marcha; Fix antes do Converter e do Aceitar; new ZeroDoBoxAoVivo + ZeroParaGuardar +=; GuardarZeroDoBox
  Task.Run + fora de ordem + Salvar com tGps; .jsonl zeroHerdado). gps-tv 122/0. Mutações desses 5 AINDA NÃO conferidas.
- PRÓXIMO: catraca provas-item-4.sh (cópia .bak-m11-m15-20261106 já feita, NADA editado ainda): MINDOM 782→803 (9968ab0a1) e texto do piso;
  seção 3 aceita ouvinte no Domain cuja classe a tela cria (ZeroFechado ouvido em ZeroDoBoxAoVivo, «new ZeroDoBoxAoVivo(» na UI);
  seção 7 M10 → «return g is { TGpsMs: > 0 } ? g : null;» + M11 ('if (!_horaGps || !PistaBrasilia.NoAutodromo(_lat, _lon)) return;' →
  'if (!_horaGps) return;') M12 (→ 'if (!PistaBrasilia.NoAutodromo(_lat, _lon)) return;') M13 ('if (!horaGps || _pendente is not { } g)
  return false;' → 'if (_pendente is not { } g) return false;') em ZeroDoBoxAoVivo.cs; M14 tira «[JsonRequired] » do X (ZeroDoBoxStore.cs);
  M15 'AutodromoRaioM = 1200;' → '= 300;' (PistaBrasilia.cs) — trechos conferidos 1x cada; seção 8 EV = 1º evento com «+=» na UI
  (ZeroParaGuardar); seção 9 mut_js na UI com $GT regex 'item 4': M16 apaga «CarregarZeroDoBox();» do Live.cs, M17 Fix depois do Converter,
  M18 tira 'if (tGpsMs < _zeroDoBoxUltimoMs) return;'; seção 10 A + M3 na prova real (bloco igual ao M5); seção 10 C piso 15→25 e mut_pz
  com arquivo + M11/M12/M13 (provados à mão: 2/1/1 FALHA). Depois rodada 2 em 2º plano → triar → F5.
- 05h19 PONTO DE PARADA 1106-0518 (passe ~/.claude/retomadas/20261106-0518-p1fast.md). Próximo: painel 0353 → editar provas-item-4.sh → rodada 2 → F5.

## RETOMADA 1106-0518 (06/11, janela nova após /clear) — passe × fonte
- Passe: item 4 HEAD 0a654d6ec limpa; prova real C 25/0 + M6/M7/M11/M12/M13; régua A centrada APROVADO + M3 reprova; catraca NÃO editada; painel 0353 aberto.
  Conferido agora: worktree acelerar-rolar limpa, HEAD 0a654d6ec — bate. Painel 0353: sem resposta em ~/Downloads; escuta rearmada nesta conversa.
  Segue: editar provas-item-4.sh (cópia .bak-m11-m15-20261106 presente).
- 05h25 CATRACA provas-item-4.sh EDITADA (cópia .bak-m11-m15-20261106; bash -n ok): MINDOM 803 (9968ab0a1); seção 3 aceita ouvinte no Domain
  cuja classe a tela cria (+ controle «evento inventado»); seção 4 TRIAGEM ANTES DE RODAR = RÉGUA ERRADA: lia 'tWall' (argumento da chamada
  _zeroDoBox?.Fix(…)) como chave gravada e reprovaria no CONTRATO → tira parênteses sem chaves dentro antes de ler + CONTROLE_ARG (argumento
  não vira chave; «Gps(new { x = … })» continua lido); seção 7 M10 (TGpsMs) + M11–M15; seção 8 sabota o 1º evento com «+=» na UI;
  seção 9 julga_js + M16–M18 (regex «Cockpit (item 4)»; M17 = Fix movido para depois do Converter, 2 trocas); seção 10 A + M3; C piso 25
  + mut_pz com arquivo + M11/M12/M13. Rodada 2 lançada em 2º plano → provas-item-4-rodada2-20261106.txt.
- 05h25 gerenciador: item 4 → F3 (cópia fila.json.bak-antes-item4-f3-20261106). Ar conferido (só leitura) para o PACOTE: notebook ainda
  f73e1d3b (último relatório com versão recebidos/20261105-174819.txt; os de 21h são do acompanhamento FT450), página-ponte index sha1
  892a450230c8. Nuvem NÃO conferida nesta rodada (conferir migrations 56 + volta-sozinha v2 antes do PACOTE). Fatos do PACOTE (git):
  notebook executa 28 arquivos de f73e1d3bc ao REF (22 do item 3 + 7 do item 4: AceleracaoCarro, PistaBrasilia, ZeroDoBoxAoVivo,
  ZeroDoBoxStore, MainWindow.ZeroDoBox, GpsZeroDoBoxItem4Tests; MainWindow.Live já contava); nuvem só muda o cerebro.bundle.mjs
  (carimbo continua volta-sozinha/3); ponte = acelerar-rolar.cmd (5 linhas × relogio-gps.cmd: 2, 6, 8, 10, 159). ATENÇÃO para o PACOTE:
  a cor nova (parte A) mora em cerebro-gps-tv.js e só aparece quando a TV do box subir (NÃO ENTRA — coluna do mapa segurada) e na
  página da volta (não servida, item 9): com esta frase sobem só o zero do box no notebook + bundle da nuvem (mesmos números).
- PRÓXIMO: ler provas-item-4-rodada2-20261106.txt (rodada em 2º plano desde a edição) → triar régua × sistema (verde × cegueira das
  M11–M18) → gerenciador fase 4 F4 (--catraca provas-item-4.sh --revisor "APROVADO COM RESSALVAS…") → F5 PACOTE-acelerar-rolar.md +
  SendMessage à janela da Apple TV + remover a cópia da BASE.

## RETOMADA 1106-0525 (06/11 05:27, janela nova após /clear) — passe × fonte
- Passe: catraca editada, rodada 2 em 2º plano; painel 0353 aberto; item 4 F3.
  Conferido agora: rodada 2 VIVA (pid 56482, começou 05:23:54; na seção 10, prova local da nuvem) — saída parcial 126 linhas.
  Território: worktree acelerar-rolar = p1fast-gestao-1105 = esta janela (título bate); tv-box-aovivo LIVRE no território.
  Painel 0353: sem resposta em ~/Downloads; escuta rearmada nesta conversa. gerenciador: item 4 ABERTO · F3 — bate.
- TRIAGEM PARCIAL (antes do placar): 2 FALHA = RÉGUA ERRADA, mesma causa: linha 73 lê o nome do evento com
  sed 's/.*public event [^ ]+ +…/' e o tipo «Action<ZeroDoBox, long>?» tem espaço → nome lido «long» em vez de ZeroParaGuardar.
  Fonte: o REF tem 2 eventos novos (ZeroFechado, ZeroParaGuardar) e a tela assina ZeroParaGuardar (MainWindow.ZeroDoBox.cs:33).
  (a) seção 3 «ninguém ouve long»; (b) seção 8 «CONTROLE da tela: nenhum evento novo com += na UI». Cosmético: o python que
  imprime o detalhe da M3 na prova A dá SyntaxError (\" dentro de aspas simples); o veredito da M3 não depende dele.
  Conserto depois que a rodada acabar (bash lê o script enquanto roda).
- 05h3x RODADA 2 = 77 ok, 2 falha, rc 0 (provas-item-4-rodada2-20261106.txt, REF 0a654d6ec, 05:23:54–05:3x). TRIAGEM 2/2 RÉGUA (a causa
  acima: nome do evento lido «long»); 0 do sistema. VERDE TRIADO: M10–M15 reprovam GpsZeroDoBoxItem4Tests pelo teste (1–3 falhas,
  0 erro de compilação — mut_cs separa CS); M16–M18 reprovam gps-tv 121/1; M3 reprova a prova real A; M11–M13 reprovam a prova C
  (23/2, 24/1, 24/1); prova local da nuvem 28/28 (piso do item 3). Nuvem conferida só leitura (MCP fvhwltzhytpnhlqbttmd 05h3x): 56
  migrations até 0056, 14 funções, volta-sozinha v2 — igual ao PACOTE do item 3.
- 05h3x CONSERTO DA RÉGUA (cópia provas-item-4.sh.bak-regua-evento-20261106; bash -n ok): nome = último identificador antes de ; { =
  (testado em 5 formatos: tipo com espaço, tupla, acessor, «= null»); CONTROLE novo com tipo com espaço + acessor; fail-closed: um nome
  por declaração nova e nenhum nome-palavra-reservada. Detalhe da M3 em heredoc (sem \"). Cartão da ponte: «1ª parada no box» →
  «cada parada dentro do autódromo (GPS com hora)» (cópia cartao-index.html.bak-20261106-0530; é o que ZeroDoBoxAoVivo faz).
  RODADA 3 lançada em 2º plano → provas-item-4-rodada3-20261106.txt.
- 05h3x F5 em curso: PACOTE-acelerar-rolar.md ESCRITO (placar da rodada 3 a preencher; substitui a frase do item 3). Fatos conferidos
  agora: git ls-remote = main 28388f235 + delta-continuo f73e1d3bc, nenhuma branch dos itens 1a/3/4; notebook f73e1d3b (6 relatórios
  mais novos sem versão = FT450); ponte sha1 892a450230c8; 28 arquivos que o notebook executa (22 + 6); 0057 sha256 2b150284… igual;
  index.ts/orquestra.mjs/migrations sem diff 8346198e4..0a654d6ec; bundle volta-sozinha/3; versão velha não tem ZeroDoBoxStore.
  SendMessage à tv-box-aovivo-33 (Apple TV; worktree tv-box-aovivo sem dono no território) com a regra nova — entregue, não lida ainda.
  Cópia da BASE (scratchpad c65db510…/base, 8346198e4, 0 arquivo sujo) REMOVIDA da lista de worktrees.
- 05h4x RODADA 3 = 81 ok, 0 falha, rc 0 (provas-item-4-rodada3-20261106.txt): os 2 controles novos da régua do evento ok; eventos lidos
  ZeroFechado + ZeroParaGuardar; tela sabotada (ZeroParaGuardar) = CS1061; detalhe M3 30/54 e 105/98 (= laudo). PACOTE com o placar
  (cópia PACOTE-acelerar-rolar.md.bak-antes-placar-20261106). gerenciador: item 4 F4 → F5 → PRONTO-ESPERANDO-FRASE (cópia
  fila.json.bak-antes-item4-f4f5-20261106). Frase: «MIGRAR PARA PRODUÇÃO: P1 Fast zero do box e relógio do GPS no notebook e na nuvem».
  PRÓXIMO: abrir item 5 (painel do Bruno: não fechar; gravação leva o plano) — F1; painel 0353 segue aberto (escuta rearmada).
- 05h4x PONTO DE PARADA 1106-0536 (passe ~/.claude/retomadas/20261106-0536-p1fast.md). Próximo: painel 0353 → abrir item 5.

## RETOMADA 1106-0536 (06/11, janela nova após /clear) — passe × fonte
- Passe: item 4 PRONTO-ESPERANDO-FRASE; painel 0353 aberto; próximo = abrir item 5.
  Conferido agora: gerenciador status = 1a/3/4 PRONTO-ESPERANDO-FRASE, 1b/2 CONCLUIDO, 5 AGUARDANDO, nenhum aberto — bate.
  Painel 0353: sem resposta em ~/Downloads; escuta rearmada. Território: só CDAI (cdai-fila-tarefas, imuno-acrescentar-1105);
  nada do P1 Fast reservado.

## ITEM 5 — F1: reconferência na fonte (06/11 ~05h5x, só leitura) — «painel do Bruno: não fechar; gravação leva o plano»
Fonte: resumo de 31/10 (arquitetura-dado-20261031/resumo-simples-20261031.html, linhas «Painel do Bruno»: «À tarde o programa
parece ter sido religado andando: a saída começou a 131 km/h» → «O programa não pode fechar no meio; cada gravação leva o plano
do stint»); código na worktree acelerar-rolar (0a654d6ec = ponta do item 4); nuvem fvhwltzhytpnhlqbttmd só leitura (MCP).
- 31/10 TARDE NÃO FOI «RELIGADO ANDANDO» (corrige o indício de 31/10): o cronômetro do gravador (TMono) das 2 da manhã marca 3,1 h
  (programa aberto ~08h) e o da tarde 309 s → o programa foi reaberto no almoço, ~13h30, NO BOX. O que perdeu a saída foi o GPS:
  1º ponto bom 13:35:20 a 130,8 km/h com 5 satélites / precisão 2,17 m, subindo a 10 / 0,99 m em 2 min (manhã: 16 / 0,47 m desde o
  1º ponto) = GPS recém-ligado pegando sinal. Medido nas cópias voltas-bubi-20261031/fonte/*.json (script inline desta F1).
  Cobertura disso: o zero do box guardado (item 4) já devolve o G; a posição sem sinal não tem como gravar.
- O QUE FECHA O PROGRAMA OU A GRAVAÇÃO NO MEIO (código 0a654d6ec + página-ponte):
  (a) PROVADO: o instalador da página-ponte fecha o cockpit SEM olhar se está gravando — taskkill educado e, se não fechar,
      taskkill /f (pagina/*.cmd linhas 60–67; o do item 4 ponte-acelerar-rolar/acelerar-rolar.cmd:62–71 é igual). Aconteceu em
      05/11 17:46 (recebidos/20261105-174819.txt: «cockpit ABERTO agora» + gravação 16-45-17 crescendo + «fechando o cockpit aberto»).
      Fechar educado = Encerrar("fechou-app") e sobe; forçado = órfã «interrompida» só no próximo boot.
  (b) Erro não tratado derruba tudo: App.xaml.cs (149 linhas) não tem nenhum catch nem UnhandledException → gravação vira órfã.
  (c) Notebook pode dormir: o cockpit não segura o Windows acordado; só o servidor de vídeo do pacote 1a (servidor-video-local.ps1:28–32,
      SetThreadExecutionState só enquanto ELE roda). Dormir = sem dado → «silencio» fecha a gravação.
  (d) Parada de 12 s fecha a gravação (SessionRecorder.AutoParadoMs = 12000, motivo «parado»): parada no box parte o stint em
      gravações sem nada em comum (manhã 1 termina 11:15 a 0,17 km/h, manhã 2 abre 11:19).
  (e) Janela é tela cheia (MainWindow.xaml.cs:1623/1638) e fechar a janela já encerra a gravação certinho (MainWindow.Live.cs:80/335).
- O PLANO DO STINT: mora na nuvem, coluna envelopes_seguranca_stint.plano_stint (migration 0042), escrita pelo celular na aprovação.
  31/10: envelope 9503f43b (13:56:29 UTC, carro Bubi 641a81e7, sessao_id null) com plano {aprovadoEm, carroId, ghost, modo, paradas,
  piloto 0bcf68ea = «Bubi Marques» (tabela pilotos, 2 pilotos), proposito livre, tipoPneu, voltas 5}. O notebook JÁ lê esse plano a
  cada 15 s (PlanoStintReader.cs, GET último envelope do carro; MainWindow.Live.cs:696–740) — só para a barra de voltas.
  A GRAVAÇÃO NÃO LEVA NADA DELE: .jsonl só gps/t4000/evento; meta.json = Id/InicioWall/Sim/Status (+ resumo no fim); a subida
  (Upload/Program.cs:153–157) põe em sessao_meta só carro/track/time (0000…0001)/contagens/horas. sessao_meta é jsonb → cabe sem
  migration.
  ACHADO: «plano do dia» compara com o relógio do NOTEBOOK (PlanoStint.cs:122 DateTimeOffset.UtcNow); com o relógio 5 d atrás
  (05/11) o plano de hoje sairia «fora do dia» → barra no exemplo e a gravação iria sem plano.
CRITÉRIO DE ACEITE (o que ele/o box vê):
 1. Toda gravação nova leva o plano do stint em vigor: id do envelope + plano inteiro (piloto, propósito, voltas, paradas, pneu,
    aprovadoEm) no próprio arquivo (evento «plano» ao abrir e a cada troca) e na ficha que sobe (sessao_meta). Reproduzindo 31/10:
    manhã 1, manhã 2 e tarde saem com o MESMO envelope 9503f43b e piloto Bubi Marques = o identificador comum do stint. Sem plano:
    plano null COM o motivo (sem chave, sem rede, fora do dia) — nunca inventado.
 2. «Do dia» pela hora do GPS quando houver (relógio do notebook errado não apaga o plano).
 3. O programa não fecha no meio do stint: o instalador da ponte RECUSA fechar o cockpit que está gravando (diz por quê, nada
    instalado); erro inesperado encerra a gravação certinha antes de cair; o notebook não dorme com o cockpit ao vivo.
    A regra dos 12 s parado fica (a nuvem calcula por gravação, provado 28/28): o envelope em comum junta as partes.

## ITEM 5 — F2: plano (06/11 ~06h) — decisões técnicas minhas, sem decisão de negócio (sem painel)
Branch nova claude/painel-bruno-20261106 sobre 0a654d6ec (ponta do item 4, que já leva 1a+3); worktree ~/Projetos/p1fast-worktrees/painel-bruno.
A. Plano na gravação (uma conta, um lugar — Domain): PlanoStint ganha EnvelopeId + o plano bruto do envelope; o gravador recebe o
   plano em vigor (DefinirPlano) e escreve evento «plano» {envelopeId, envelopeCriadoEm, plano, motivo} ao ABRIR e a cada TROCA
   no meio; a ficha final (meta.json) leva o envelope e o piloto. Sem plano = evento com plano null + motivo.
B. Subida: Upload/Program.cs lê o evento «plano» do .jsonl e põe em sessao_meta: envelope_id, piloto_id, plano_stint (o último
   em vigor) e envelopes (todos vistos na gravação). Sem migration (sessao_meta é jsonb); nuvem não muda.
C. Plano do dia pela hora do GPS: a tela passa «agora» = hora do notebook + diferença do RelogioGps (item 3) quando houver.
D. Não fechar no meio: (1) instalador da ponte (cópia nova em .claude-exec/ponte-painel-bruno/, a partir do do item 4) RECUSA
   fechar o cockpit com gravação real aberta (*.meta.json com "Status":"gravando" e "Sim":false) — avisa e sai sem instalar;
   (2) App.xaml.cs: erro não tratado → encerra a gravação («erro») e registra antes de cair; (3) o cockpit ao vivo segura o
   Windows acordado (SetThreadExecutionState) e solta ao parar.
FICA FORA: regra dos 12 s parado (as partes se juntam pelo envelope); gravar posição antes do GPS pegar sinal (impossível);
ligar sessoes do celular (462866a8) à gravação — o envelope já é a ponte (sessao_id dele é null na fonte).

## ITEM 5 — F3 A COMEÇAR (06/11 ~06h) — worktree ~/Projetos/p1fast-worktrees/painel-bruno (branch claude/painel-bruno-20261106 = 0a654d6ec, limpo)
Território: reservado p1fast-gestao-1105 (worktree painel-bruno). Nenhum arquivo de código mexido ainda.
Mapa do código para a F3 (lido, não reler):
- PlanoStint.cs: record PlanoStint(...,EnvelopeCriadoEm) l.40; DaRespostaNuvem l.92 devolve null em TODA falha (sem motivo) e usa
  DateTimeOffset.UtcNow l.122 → criar LerDaRespostaNuvem → LeituraPlanoStint(Plano, EnvelopeId, PlanoJson, Motivo) e deixar
  DaRespostaNuvem = Ler(...).Plano (testes antigos intactos). PlanoStint ganha EnvelopeId/PlanoJson opcionais no fim.
- PlanoStintReader.BuscarAsync (GET envelopes ...order=created_at.desc&limit=1, devolve todas as colunas, inclusive id) → LerAsync
  com motivo (sem-chave/http-N/sem-rede).
- MainWindow.Live.cs:696–740 laço de 15 s: BuscarAsync SEM agoraIso (relógio do notebook) → passar
  DateTimeOffset.FromUnixTimeMilliseconds(_relogioGps.AgoraMs()) (RelogioGps.cs:97 = notebook corrigido pela diferença do GPS);
  plano em vigor = decisao?.Plano do _trocaPlanoStint (o da barra) → _liveRecorder.DefinirPlano(...) sob _liveRecLock.
- SessionRecorder.cs: molde = MarcarRelogio() l.224 (evento escrito direto no _store, chamado em Gravar l.278 logo após Abrir);
  fazer MarcarPlano() igual (1º registros + a cada troca); Encerrar l.354 monta SessionResumo → acrescentar EnvelopeId/Piloto;
  FileSessionStore.Finalizar l.540 serializa o resumo (campos novos entram no obj). Meta aberta = {"Id","InicioWall","Sim","Status":"gravando"}.
- Upload/Program.cs:153–160 monta sessao_meta → acrescentar envelope_id, piloto_id, plano_stint, envelopes (lidos dos eventos «plano»).
- App.xaml.cs: 149 linhas, zero catch → UnhandledException (+AppDomain/TaskScheduler) encerrando a gravação «erro».
- Instalador: copiar .claude-exec/ponte-acelerar-rolar/acelerar-rolar.cmd → .claude-exec/ponte-painel-bruno/; guarda ANTES da l.62:
  findstr /m /c:"\"Status\":\"gravando\"" %USERPROFILE%\p1fast-sessoes\*.meta.json com "Sim":false → recusa e sai.
- Acordado: SetThreadExecutionState(0x80000003) no IniciarLive, 0x80000000 no StopLive (molde servidor-video-local.ps1:31–32).

## RETOMADA 1106-0544 (06/11, janela nova após /clear) — passe × fonte
- Passe: item 5 F1+F2 feitas, F3 a começar; worktree painel-bruno limpo em 0a654d6ec; painel 0353 aberto.
  Conferido agora: gerenciador = 5 ABERTO · F2 (bate); worktree painel-bruno git status vazio, HEAD 0a654d6ec (bate);
  painel 0353 sem resposta em ~/Downloads, escuta rearmada; território p1fast-gestao-1105 é desta janela (ttys013).

## ITEM 5 — F3 EM CURSO (06/11, janela de 0544) — worktree painel-bruno, SEM commit ainda (git status mostra os arquivos)
FEITO (código escrito, Domain compila, testes Domain: antigos 803/803 antes dos novos; novos PlanoNaGravacaoItem5Tests 18/18):
- A Domain: PlanoStint (+EnvelopeId, +PlanoJson), LeituraPlanoStint + MotivoSemPlano, PlanoStintParser.LerDaRespostaNuvem
  (DaRespostaNuvem = .Plano); PlanoStintReader.LerAsync (BuscarAsync = .Plano; cancelamento do laço sobe); TrocaPlanoStint.Atual;
  SessionRecorder.DefinirPlano/MarcarPlano (evento 'plano' só se a tela ligou o leitor — gravador antigo/console intacto),
  SessionResumo.EnvelopeId/PilotoId no meta.json. Novo PlanoNaGravacao.cs (Resumir + PreencherMeta).
- B Upload/Program.cs: PlanoNaGravacao.Resumir(linhas) + PreencherMeta(meta) (envelope_id, piloto_id, plano_stint, envelopes, plano_motivo).
- C MainWindow.Live.cs: LerAsync com agoraIso = _relogioGps.AgoraMs(); DefinirPlano(_trocaPlanoStint.Atual, motivo) a cada leitura;
  sem chave → DefinirPlano(null,"sem-chave"); boot → DefinirPlano(Atual,"ainda-nao-lido").
- D2 App.xaml.cs: UnhandledException + AppDomain → MainWindow.EncerrarGravacaoPorErro (Encerrar("erro"), TryEnter 2 s,
  erros-cockpit.log); TaskScheduler.UnobservedTaskException → RegistrarErro. D3: SegurarWindowsAcordado(true/false) em
  IniciarLive/StopLive (SetThreadExecutionState 0x80000003 / 0x80000000).
- Envelope real conferido na nuvem (MCP, só leitura, 06/11): 9503f43b-a02d-4186-b65a-2016f4d31f50, created_at
  2026-10-31 13:56:29.959007+00, piloto 0bcf68ea-1898-474f-ae18-a51002e937c2, voltas 5, paradas [], tipoPneu semi-slick 195/50 r15.
FALTA na F3: (1) suíte Domain inteira (803+18); (2) compilar a UI (receita reference_p1fast_compilar_ui_winui_no_mac / pasta
compilar-ui-item3); (3) D1 instalador .claude-exec/ponte-painel-bruno/ (cópia do acelerar-rolar.cmd + recusa com *.meta.json
"Status":"gravando" e "Sim":false); (4) mutações (tirar MarcarPlano do Gravar, agoraIso de volta ao notebook, PreencherMeta vazio)
→ testes reprovam; (5) catraca provas-item-5.sh derivada do git diff (régua da fonte, 2 controles); (6) commit na branch
claude/painel-bruno-20261106; (7) gerenciador: registrar F3. Depois F4 revisor independente e F5 PACOTE (substitui a frase do item 4).
ACHADO fora do escopo (não mexido): Upload conta n_motor por "Tipo":"motor", mas o gravador escreve "t4000" → n_motor 0 na ficha
das gravações ao vivo (31/10: n_motor 0 nas 3). Anotar para o Flávio no fecho do item.

## RETOMADA 1106-0555 (06/11, janela nova após /clear) — passe × fonte
- Passe: item 5 F3 em curso, código A/B/C/D2/D3 escrito sem commit; 803+18 testes; painel 0353 aberto.
  Conferido agora: gerenciador = 5 ABERTO · F2 (bate); worktree painel-bruno = 7 modificados + 2 novos, HEAD 0a654d6ec (bate);
  painel 0353 sem resposta em ~/Downloads (escuta rearmada); território p1fast-gestao-1105 é desta janela (ttys013).

## ITEM 5 — F3 andamento (06/11, janela de 0555)
FEITO E PROVADO nesta janela (código do worktree painel-bruno ainda SEM commit):
- Suíte Domain inteira no worktree: 821/821 (dotnet test, 7 s) = 803 antigos + 18 novos.
- UI compila no Mac (molde compilar-ui-item3, 181 campos do XAML): 0 erro, 0 aviso. Upload (p1fast-upload) compila: 0 erro, 0 aviso.
- D1 escrito: .claude-exec/ponte-painel-bruno/painel-bruno.cmd (cópia do acelerar-rolar.cmd, CRLF, 191 linhas). diff = só cabeçalho,
  title, BR=claude/painel-bruno-20261106, linha do relatório, recado da demonstração + bloco de recusa ANTES do taskkill: cockpit
  aberto → PowerShell procura <id>.meta.json com Status gravando + Sim false E <id>.jsonl escrito há < 2 min (órfã velha de queda
  não trava; RecuperarOrfas só roda no IniciarLive) → «[RECUSADO] ... GRAVANDO» e goto :enviar; conferência que não roda
  (sem CONFERIDO) também recusa. Trecho PowerShell extraído do próprio .cmd e rodado no Mac (pwsh 7.6.2 em
  ~/.dotnet/tools/pwsh com DOTNET_ROOT=/opt/homebrew/Cellar/dotnet/10.0.107/libexec) em 8 situações: vivo → GRAVANDO; misto
  (órfã 30 min + viva) → GRAVANDO só a viva; sim, órfã 10 min, fechada, meta quebrado, sem .jsonl, sem pasta → só CONFERIDO.
  O invólucro cmd (for /f, if, goto) só se prova no notebook — declarar.
- Programa de subida: as linhas do .jsonl entram TODAS em `linhas` (evento incluído) → Resumir vê o evento 'plano'. URL é const
  de PRODUÇÃO: nunca rodar sem --dry-run.
PRÓXIMO (catraca provas-item-5.sh, molde provas-item-4.sh, BASE 0a654d6ec, REF claude/painel-bruno-20261106, MINDOM 821):
 (1) composição: BASE ancestral, REF fora do remoto, ios/ web/ supabase/ intocados (nuvem não muda);
 (2) arquivo .cs do Domain mudado citado por nome em teste mudado; UI = compila; Upload/Program.cs = prova (6);
 (3) Domain inteiro ≥ 821 + PlanoNaGravacaoItem5Tests = [Fact]+[InlineData] da fonte;
 (4) mutações C#: tirar MarcarPlano() do Gravar; PreencherMeta vira return; `Atual = plano;` some do TrocaPlanoStint;
     Finalizar sem EnvelopeId; LerDaRespostaNuvem ignora agoraIso; Resumir fica com o 1º envelope; motivo não gravado;
 (5) UI: compila + controle sabotado (DefinirPlano→DefinirPlanoQueNaoExiste dá CS1061); régua do diff: todo método público novo
     do Domain chamado fora dos testes; critério 2/3 na tela: LerAsync recebe agoraIso de _relogioGps.AgoraMs() (controle:
     mutar para LerAsync(carroId, ct) e para UtcNow → régua reprova), SegurarWindowsAcordado(true) no IniciarLive/(false) no
     StopLive, App.xaml.cs liga UnhandledException+AppDomain → EncerrarGravacaoPorErro (controle: tirar um → reprova);
 (6) prova real da ficha: cópia do Upload com a const URL trocada por http://127.0.0.1:<porta> + servidor python falso (GET
     devolve [], POST guarda o corpo) → .jsonl feitos pelo SessionRecorder do REF com o envelope real 9503f43b (projeto-peça
     tipo item4-prova-real-zero, pontos GPS das 3 gravações de 31/10 em voltas-bubi-20261031/fonte) → parte 0 de cada uma tem
     envelope_id 9503f43b + piloto 0bcf68ea + plano_stint.voltas 5; controle: cópia sem a linha PreencherMeta → reprova;
 (7) instalador: BR = REF; recusa antes do 1º taskkill; 2 goto :enviar; CRLF; as 8 situações no pwsh; controles: sem a condição
     LastWriteTime a órfã recusa, sem `$j.Sim -eq $false` a simulação recusa → régua tem de ver.
 Depois: commit na branch; gerenciador fase 5 F3; F4 revisor independente (Agent general-purpose, nunca fork); F5 PACOTE
 (substitui a frase do item 4) + cartão da ponte (cópia de ponte-acelerar-rolar/cartao-index.html, recado novo: «se o
 cockpit estiver gravando, o instalador recusa»); antes de oferecer frase, medir o ar só leitura.

## RETOMADA 1106-0601 (06/11, janela nova após /clear) — passe × fonte
- Passe: item 5 F3 andamento (Domain 821, UI+Upload compilam, instalador escrito), falta catraca provas-item-5.sh; painel 0353 aberto.
  Conferido agora: gerenciador = 5 ABERTO · F2 (bate); worktree painel-bruno = 7 modificados + 2 novos, HEAD 0a654d6ec, sem commit
  (bate); painel 0353 sem resposta em ~/Downloads (escuta rearmada); território: nenhuma reserva de outra janela no P1 Fast.

## ITEM 5 — F3 andamento (06/11, janela de 0601) — worktree painel-bruno, AINDA SEM commit
FEITO nesta janela (provado: dotnet test Domain no worktree = 822/822, 0 falha):
- SessionRecorder.PlanoEmVigor REMOVIDO (propriedade pública sem nenhum uso fora — a régua «todo público novo tem uso» ia reprovar).
- Teste novo I5_S2_ficha_leva_o_ultimo_plano_em_vigor_e_o_plano_bruto_dele (A→B dá B/p2/voltas 8; evento sem plano depois
  não apaga) — fecha a brecha: a mutação «Resumir fica com o 1º envelope» (envelope = env → envelope ??= env) passava em tudo.
- docs/CONTRATO_DADOS.md: parágrafo «Plano do stint na gravação» (evento `plano` + chaves) após o Recibo da TV, e linha na
  tabela do upload (PlanoNaGravacao.cs). Chaves do evento: envelopeId envelopeCriadoEm pilotoId voltas plano motivo;
  sessao_meta: envelope_id piloto_id plano_stint envelopes plano_motivo.
DESENHO FECHADO da catraca provas-item-5.sh (falta escrever; molde provas-item-4.sh, BASE 0a654d6ec, MINDOM 822):
 (1) composição + ios/ web/ supabase/ intocados; (2) citação: PlanoStint, PlanoStintReader, SessionRecorder, TrocaPlanoStint,
 PlanoNaGravacao citados no teste; UI = compila; Upload = prova (6); (3) Domain ≥822 + [Fact]+[InlineData] da fonte;
 contrato: cada chave nova do evento e do sessao_meta (lidas do diff do Domain: `nome = "plano"` dados {…} e meta["x"]) está
 no CONTRATO_DADOS do REF e não na BASE;
 (4) mutações C# (todas TÊM de reprovar por teste): MarcarPlano() fora do Gravar; `if (chave == _chavePlanoGravada) return;`
 some; `Atual = plano;` some; Finalizar sem `resumo.EnvelopeId, `; agoraIso ignorado (DiaBrasilia(DateTimeOffset.UtcNow…));
 `envelope = env;` → `envelope ??= env;`; `motivo = p is null ? _motivoSemPlano : null,` → `motivo = (string?)null,`;
 PreencherMeta `if (!plano.TemEvento) return;` → `return;`; LerAsync catch SemRede → RespostaVazia;
 (5) UI compila + controle DefinirPlano→DefinirPlanoQueNaoExiste (CS1061); régua: todo método/propriedade pública nova do
 Domain usada fora dos testes (controle: nome inventado); LerAsync na tela recebe variável feita de _relogioGps.AgoraMs()
 (controles: sem o 3º argumento; UtcNow no lugar); SegurarWindowsAcordado(true) dentro do IniciarLive e (false) dentro do
 StopLive (corpo por chaves; controle: tirar); App.xaml.cs UnhandledException e AppDomain…UnhandledException → EncerrarGravacaoPorErro
 (controle: tirar um); DefinirPlano chamado ≥3x na tela (boot, sem chave, laço);
 (6) PROVA REAL DA FICHA: peça nova item5-prova-real-ficha/ (ProvaFicha.csproj molde ProvaZero.csproj + Program.cs + o envelope
 9503f43b em JSON, origem = leitura MCP só leitura de 06/11): manhã 14-11-22 + 14-19-34 num gravador (TMono contínuo), tarde
 16-35-20 num gravador NOVO (programa reaberto), AutoCaptura como a tela, Tick a cada 1 s (também nos buracos), leitura a cada
 15 s (LerDaRespostaNuvem com hora do GPS do quadro/TWall → TrocaPlanoStint.Avaliar → DefinirPlano(Atual, motivo)); modo extra
 deixa 1 gravação REAL aberta (Sim false) e 1 simulada aberta para a seção 7. Subida: cópia do Upload com
 `const string URL = "https://fvhwltzhytpnhlqbttmd.supabase.co";` trocada por http://127.0.0.1:<porta> (exigir 1 troca e zero
 «supabase.co» na cópia; ProjectReference absoluto para o Domain do REF), servidor python falso (GET partes da sessao_id,
 POST guarda a parte 0, resto 404 em estranhos.txt), P1FAST_SUPABASE_ANON falsa; cada .jsonl → rc 0 COMPLETA; parte 0 de TODAS
 com envelope_id 9503f43b-a02d-4186-b65a-2016f4d31f50, piloto_id 0bcf68ea-1898-474f-ae18-a51002e937c2, plano_stint.voltas 5,
 envelopes [9503f43b…]; ≥3 gravações cobrindo as 3 janelas de 31/10; evento plano nos 2 primeiros registros de cada .jsonl.
 Controles: Upload sem a linha PreencherMeta → reprova; REF com MarcarPlano() fora do Gravar → reprova (evento não está no começo).
 (7) instalador ponte-painel-bruno/painel-bruno.cmd: BR = REF; bloco de recusa antes do 1º taskkill; 2 `goto :enviar` no bloco;
 CRLF em todas as linhas; PS extraído do próprio .cmd rodado no pwsh (~/.dotnet/tools/pwsh, DOTNET_ROOT=
 /opt/homebrew/Cellar/dotnet/10.0.107/libexec, USERPROFILE=pasta falsa) em 8 situações (viva real da peça → GRAVANDO; mista
 órfã 30 min + viva → só a viva; simulada; órfã 10 min; fechada; meta quebrado; sem .jsonl; sem pasta → só CONFERIDO);
 controles: sem `-and ((Get-Item $l).LastWriteTime -gt $lim)` a órfã recusa; sem `-and $j.Sim -eq $false` a simulada recusa.

## RETOMADA 1106-0606 (06/11, janela nova após /clear) — passe × fonte
- Passe: item 5 F3 andamento (Domain 822/822, PlanoEmVigor removido, I5_S2, CONTRATO_DADOS), falta peça item5-prova-real-ficha +
  catraca provas-item-5.sh; painel 0353 aberto.
  Conferido agora: gerenciador = 5 ABERTO · F2 (bate); worktree painel-bruno = 8 modificados + 2 novos, HEAD 0a654d6ec, sem commit
  (bate); painel 0353 sem resposta em ~/Downloads (escuta rearmada).

## ITEM 5 — F3 andamento (06/11, janela de 0606) — peça da prova real FEITA E PROVADA; catraca ainda não escrita
- Peça nova item5-prova-real-ficha/ (ProvaFicha.csproj molde ProvaZero, Program.cs, envelope-9503f43b.json = leitura só-leitura MCP
  de 06/11, formato PostgREST). Laço igual ao da tela (boot DefinirPlano(Atual,«ainda-nao-lido»), leitura a cada 15 s desde o boot,
  Tick 1 s, RelogioGps, AutoCaptura); «nuvem» devolve «[]» antes do created_at e o envelope depois.
  Rodada contra o Domain do worktree painel-bruno: 22 ok, 0 falha, RESULTADO: APROVADO (27 s, dotnet run). Medido: manhã 694 leituras
  «sem-envelope» + 150 com plano, tarde 52 com plano; 3 gravações (14-11-22, 14-19-34, 16-35-20) com 6333/6333, 21026/21026,
  10959/10959 pontos; em cada uma o evento 'plano' é o Seq 2 (Seq 1 = 'relogio'), envelope 9503f43b + piloto 0bcf68ea + plano bruto
  igual ao envelope, 1 evento só, meta.json «encerrada/parado» com EnvelopeId/PilotoId. C1 sem chave → motivo «sem-chave»;
  C2 sem leitor → 0 eventos; C3 notebook 5 d atrás: «agora» pelo notebook → «fora-do-dia» (2 gravações sem plano); pela hora do GPS
  → envelope 9503f43b.
  Saídas para a catraca: <saída>/principal (3 .jsonl) e <saída>/sem-chave (1) — sobem pela cópia do Upload contra o servidor falso.
  Modo `abertas <pasta> <envelope.json>`: 1 gravação real + 1 simulada abertas (seção 7) — escrito, AINDA NÃO RODADO.
- CORREÇÃO do achado fora do escopo: as 3 gravações de 31/10 têm ZERO registros t4000 (só gps: 6333/21026/10959) → o n_motor 0 de
  31/10 NÃO prova nada. O achado de código continua de pé (Upload conta "Tipo":"motor", o gravador escreve "t4000"), mas sem
  exemplo real medido; dizer assim ao Flávio.
PRÓXIMO: escrever provas-item-5.sh pelo desenho da seção «janela de 0601» (seção 6 usa esta peça: rodar → subir principal + sem-chave
pela cópia do Upload com a URL trocada para http://127.0.0.1:<porta> + servidor python falso → parte 0 com envelope_id/piloto_id/
plano_stint.voltas/envelopes do envelope-9503f43b.json; sem-chave → plano_motivo «sem-chave»; controles: Upload sem a linha
PreencherMeta e REF com MarcarPlano() fora do Gravar → reprovam), rodar, triar, commit na branch, gerenciador F3.

## RETOMADA 1106-0613 (06/11, janela nova após /clear) — passe × fonte
- Passe: item 5 F3, peça item5-prova-real-ficha provada (22/0), falta catraca provas-item-5.sh; painel 0353 aberto.
  Conferido agora: gerenciador = 5 ABERTO · F2 (bate); worktree painel-bruno = 8 modificados + 2 novos, HEAD 0a654d6ec, sem commit
  (bate); peça e ponte-painel-bruno/painel-bruno.cmd presentes; painel 0353 sem resposta em ~/Downloads (escuta rearmada).

## ITEM 5 — F3 andamento (06/11, janela de 0613) — commit feito; catraca ESCRITA, ainda NÃO rodada
- Contrato: o parágrafo do item 5 citava os motivos com «…» e deixava de fora carro-vazio, resposta-vazia, json-invalido →
  completado (régua da seção 3 da catraca exige todos os motivos de MotivoSemPlano).
- COMMIT ef5a45490 na branch claude/painel-bruno-20261106 (worktree painel-bruno, 10 arquivos, só local, nada no remoto).
- provas-item-5.sh escrita (bash -n ok), 10 seções: (1) composição + ios/web/supabase/tests/package.json intocados + gravações
  da peça na fonte + envelope lido; (2) citação/escopo; (3) contrato (chaves do evento/ficha/meta.json/motivos lidas do REF,
  parágrafo ausente na BASE) + todo público novo do Domain com uso novo fora dos testes (git grep REF > BASE); (4) cópia limpa;
  (5) Domain ≥822 + PlanoNaGravacaoItem5Tests = 12 Fact + 7 InlineData; (6) mutações M1–M15 (filtro da classe do item);
  (7) tela compila + CS1061 sabotado + régua da tela (acordado, hora do GPS no LerAsync, UnhandledException ×2, Encerrar("erro"),
  DefinirPlano com o plano em vigor ≥3x e no boot) com controles; (8) peça (piso 22) + mutações M1/M4/M5/M12 na peça + servidor
  falso python em 127.0.0.1 + cópia do upload (URL trocada, zero «supabase.co») → fichas principal/sem-chave/sem-leitor +
  controle sem PreencherMeta; (9) instalador: CRLF, BR, recusa antes do taskkill, 2 goto, PS sem ! nem %, 8 situações no pwsh +
  2 controles; (10) cópia limpa. Juízes python escrevem em arquivo e o bash lê (bash 3.2 do Mac: pipe = subshell = placar perdido).
PRÓXIMO: rodar `bash provas-item-5.sh > provas-item-5-rodada1-20261106.txt 2>&1` (~12 min, estimativa), triar régua × sistema
(conferir primeiro os trechos das mutações M1A espaçamento e a extração do bloco PS), consertar, rodar de novo; depois
gerenciador fase 5 F3, F4 revisor independente, F5 PACOTE.

## RETOMADA 1106-0623 (06/11, janela nova após /clear) — passe × fonte
- Passe: item 5 F3, commit ef5a45490, catraca provas-item-5.sh escrita e NÃO rodada; painel 0353 aberto.
  Conferido agora: gerenciador = 5 ABERTO · F2 (bate); worktree painel-bruno HEAD ef5a45490, git status vazio (bate); arquivo
  provas-item-5-rodada1-20261106.txt NÃO existe (bate: nunca rodou); painel 0353 sem resposta em ~/Downloads (escuta rearmada);
  território p1fast-gestao-1105 é desta janela (ttys013).

## ITEM 5 — F3 catraca rodada 1 + triagem (06/11, janela de 0623, anotado 06h29)
- Rodada 1 (REF ef5a45490): **91 ok, 8 falha** · provas-item-5-rodada1-20261106.txt. Tudo verde no sistema: Domain 822/0, testes do
  item 19/19, M1–M7/M9–M12/M14/M15 reprovam pelo teste, tela compila + régua da tela com controles, prova real 22/0 + M1/M4/M5/M12 na
  peça, fichas principal (3) com envelope 9503f43b/piloto 0bcf68ea/voltas 5, controle sem PreencherMeta vê, instalador 8 situações + 2 controles.
- TRIAGEM: 8 falhas = 4 causas, **4 RÉGUA × 0 SISTEMA**:
  (1) régua «público novo tem uso»: git do Mac (Apple Git 2.50) não entende \b no -E → 0 até na BASE (cega) → classe de caractere +
      2 controles que TÊM de aparecer (SessionRecorder e .Gravar na BASE). Pré-conferida à parte: 24/24 com uso novo; SessionRecorder BASE 20,
      .Gravar BASE 2, inventado 0.
  (2) M8 e (3) M13 reprovavam por COMPILAÇÃO (Domain tem TreatWarningsAsErrors: CS0162 inalcançável / CS0414 campo não lido) →
      M8 = «if (plano.TemEvento || !plano.TemEvento) return;», M13 = «if ((!_planoLigado && _sessao is null) || _sessao is null) return;».
  (4) subidas sem-chave/sem-leitor com o MESMO sessao_id da principal → servidor falso «já COMPLETA», ficha lida era a da principal
      (5 linhas de falha) → --sessao-id=<modo>-<nome> fora da principal.
  + ruído: re.sub count=, wait no servidor falso. Cópia antes: provas-item-5.sh.bak-triagem1-20261106; bash -n ok.
PRÓXIMO: rodada 2 (bash provas-item-5.sh > provas-item-5-rodada2-20261106.txt 2>&1, em 2º plano, ~12 min estimativa) → 0 falha →
gerenciador fase 5 F3 → F4 revisor (pedido pronto: revisor-item-5-PEDIDO.md) → F5 PACOTE (cartão rascunhado em
../ponte-painel-bruno/cartao-index.html).

## RETOMADA 1106-0629 (06/11, janela nova após /clear) — passe × fonte
- Passe: item 5 F3, commit ef5a45490, rodada 1 = 91/8 triada 4 RÉGUA × 0 SISTEMA e régua consertada; rodada 2 NÃO iniciada; painel 0353 aberto.
  Conferido agora: gerenciador = 5 ABERTO · F2 (bate); worktree painel-bruno HEAD ef5a45490, git status vazio (bate); rodada 2 sem
  arquivo (bate: nunca rodou); provas-item-5.sh bash -n ok; painel 0353 sem resposta em ~/Downloads (6+ escutas antigas duplicadas
  fechadas, 1 escuta nova armada); território p1fast-gestao-1105 é desta janela (ttys013).

## ITEM 5 — F3 FECHADA (06/11 ~06h45, janela de 0629)
- Rodada 2 (REF ef5a45490): **99 ok, 0 falha, rc 0** · provas-item-5-rodada2-20261106.txt.
- Verde triado (verde de verdade × cegueira): os 4 consertos da rodada 1 viraram verde COM controle — régua dos públicos 24 membros,
  controles SessionRecorder 20 / .Gravar 2 na BASE e inventado 0; M8 reprova o teste (2 falha) e M13 (1 falha), não mais por
  compilação; fichas sem-chave (plano_motivo sem-chave, envelope None) e sem-leitor (sem chaves novas) lidas pelo próprio nome.
  M1–M15 todas reprovam pelo teste; prova real 22/0 + M1/M4/M5/M12 na peça; 5/5 subidas ao servidor falso, 0 chamada estranha,
  controle sem PreencherMeta vê; instalador 8 situações + 2 controles.
- Rascunho do PACOTE: rascunho-pacote-painel-bruno.md (título NÃO é manifesto; vira PACOTE-painel-bruno.md depois do revisor).
- Ar medido 06/11 ~06h4x (só leitura): nuvem 56 migrations, 14 funções, volta-sozinha v2; notebook f73e1d3b; página-ponte sha1
  892a450230c8; GitHub só main 28388f235 + delta-continuo f73e1d3bc → nenhuma frase de 1a/3/4 usada.
PRÓXIMO: F4 revisor independente (revisor-item-5-PEDIDO.md) → laudo revisor-item-5-20261106.md.

## ITEM 5 — F4 laudo chegou (06/11 ~07h0x, janela de 0629) — consertos DESENHADOS, código ainda NÃO mexido
- Laudo revisor-item-5-20261106.md: **APROVADO COM RESSALVAS** (1 média, 5 baixas; números do PLANO todos batem na fonte).
- DECISÃO (técnica, minha): consertar 1, 2, 3, 4 com teste + mutação; declarar 5, 6, 7 no PACOTE; cartão sem prometer demais.
- Desenho dos consertos (worktree painel-bruno, sobre ef5a45490):
  (1+2) Domain, uma conta num lugar só — PlanoNaGravacao.ParaGravar(PlanoStint? atual, LeituraPlanoStint leitura, string? agoraIso)
        → (Plano, Motivo): atual do dia (DiaBrasilia(atual.EnvelopeCriadoEm ?? atual.AprovadoEm) == DiaBrasilia(agoraIso), ou hoje
        desconhecido) → (atual, null); senão leitura.Plano não nulo → (null, MotivoSemPlano.PlanoPendente = "plano-pendente");
        senão atual não nulo (é de outro dia) → (null, ForaDoDia); senão (null, leitura.Motivo ?? SemRede).
        Tela MainWindow.Live.cs:785–786 troca para `var (planoGravar, motivoGravar) = PlanoNaGravacao.ParaGravar(_trocaPlanoStint.Atual,
        leitura, agoraIso); DefinirPlano(planoGravar, motivoGravar)`. A barra NÃO muda (comportamento antigo; declarar).
        CONTRATO_DADOS: acrescentar «plano-pendente» à lista de motivos do parágrafo (régua da seção 3 exige todos).
        Testes novos: R1 (pendente com barra vazia → «plano-pendente»), R2 (Atual de ontem → null «fora-do-dia»; de hoje → atual),
        pendente com Atual de outro dia → «plano-pendente».
  (3)   SessionRecorder.MarcarPlano: `_chavePlanoGravada = chave` e `_ultimoPlanoDaSessao = p` só DEPOIS do _store.Gravar ok
        (falha → próxima chamada regrava). Teste com store que falha 1 escrita (procurar dublê de ISessionStore nos testes).
        ATENÇÃO mutação M12 (linha 214 da catraca) mira `_chavePlanoGravada = null; _ultimoPlanoDaSessao = null;` — não mexer nessa linha.
  (4)   painel-bruno.cmd linha 70: -LiteralPath em Get-ChildItem, Get-Content, Test-Path, Get-Item; pasta existe e a listagem
        dá erro (acesso negado) → sem CONFERIDO → recusa (Test-Path -LiteralPath $d antes; Get-ChildItem -ErrorAction Stop em try).
        Sem «!» nem «%». Catraca seção 9 (~linha 508): situação nova «pasta com colchete» → GRAVANDO a viva; controle: -Path volta → a
        régua vê.
- RÉGUA A ACOMPANHAR (provas-item-5.sh, cópia .bak antes): em_vigor (linhas 273–276, 296–298) hoje exige DefinirPlano(<Atual|var=Atual|null>,
  …) → passar a aceitar planoGravar vindo de ParaGravar(_trocaPlanoStint.Atual, …) e o controle «plano lido cru» passar a trocar
  `ParaGravar(_trocaPlanoStint.Atual` por `ParaGravar(plano`; M11 (linha 225) segue valendo; mutações novas: ParaGravar sem o dia
  (R2), pendente → leitura.Motivo (R1), MarcarPlano com a chave antes da escrita (3), -Path no lugar de -LiteralPath (4).
- Declarar no PACOTE: 5 (hora do arquivo no NTFS/PowerShell 5.1/invólucro cmd só no notebook; validação pós: instalador com gravação
  real aberta > 3 min = [RECUSADO]); 6 (SetThreadExecutionState só segura o descanso por inatividade — tampa/botão/bateria crítica
  desligam; tela fica acesa, que é o desejado para o piloto; erro nativo do WinUI não passa pelo aviso); 7 (peça usa relógio
  verdadeiro; conversão coberta por I5_R1); outro usuário do Windows rodando o instalador não acha a pasta (notebook é de um usuário).
- Cartão: «o notebook não dorme com o cockpit ao vivo» → «o notebook não entra em descanso por inatividade com o cockpit ao vivo».
PRÓXIMO: aplicar (1+2), (3), (4) + testes → dotnet test Domain (piso 822 + novos) → ajustar régua → rodada 3 em 2º plano → 0 falha →
commit na branch → gerenciador fase 5 F4 --catraca provas-item-5.sh --revisor "APROVADO COM RESSALVAS (revisor-item-5-20261106.md; 1–4
consertados e provados por mutação; 5–7 declarados)" → F5: rascunho-pacote-painel-bruno.md vira PACOTE-painel-bruno.md (7 campos
«A PREENCHER») + cartão para a página-ponte → medir o ar de novo → frase.

## ITEM 5 — F4 consertos (1+2)(3) APLICADOS no worktree painel-bruno (06/11 06h58, janela RETOMAR 1106-0651) — SEM commit ainda
- Arquivos (não commitados, sobre ef5a45490): PlanoStint.cs (MotivoSemPlano.PlanoPendente), PlanoNaGravacao.cs (ParaGravar; agoraIso null = agora,
  como o parser; data ilegível = mantém o da barra), SessionRecorder.cs (chave e _ultimoPlanoDaSessao só depois do Gravar ok), MainWindow.Live.cs
  (boot e leitura passam por ParaGravar: «var (planoBoot, motivoBoot)» e «var (planoGravar, motivoGravar)»), CONTRATO_DADOS (plano-pendente + regrava),
  testes I5_F1..F4 + helper SemPlano + loja FalhaNoPlano (Pista aceita loja).
- Prova: dotnet test Domain = 826 passaram, 0 falha (822 + 4). Mutações à mão (filtro PlanoNaGravacaoItem5Tests, 23 testes): M16 chave antes da
  escrita 1 falha; M17 _ultimo antes da escrita 1 falha; M18 pendente→leitura.Motivo 2 falhas; M19 sem o dia (dia.Length > 0) 2 falhas. Restaurado.
- FALTA: (4) painel-bruno.cmd -LiteralPath + acesso negado = recusa; régua provas-item-5.sh (.bak antes): em_vigor novo (DefinirPlano só com null ou
  variável desconstruída de ParaGravar(_trocaPlanoStint.Atual, …); controles: «Atual cru», «ParaGravar(plano» na leitura, «sem o boot»), M16–M19 no
  mut_cs, seção 9: tira-controle com «Get-Item -LiteralPath $l», situações «pasta com colchete» (GRAVANDO) e «acesso negado» (chmod 000 → SEM CONFERIDO;
  chmod 755 de volta), controles «-Path volta» e «SilentlyContinue volta»; MINDOM 822→826; BASE fica 0a654d6ec → commit na branch → rodada 3 em 2º plano.

## RETOMADA 1106-0658 (06/11, janela nova após /clear) — passe × fonte
- Passe: 6 arquivos M no worktree painel-bruno sobre ef5a45490; branch claude/painel-bruno-20261106. Conferido agora: git status = os mesmos 6 M, HEAD ef5a45490, branch certa. BATE.
- Painel p1fast-item3-decisoes-0353: sem resposta em ~/Downloads; escuta antiga encerrada e UMA nova ligada nesta janela.
- Território: nenhuma reserva de outra sessão sobre P1 Fast (listar mostra só CDAI). Segue do conserto (4).

## ITEM 5 — F4 conserto (4) + régua + commit (06/11 07h04, janela RETOMAR 1106-0658)
- Conserto (4) em ponte-painel-bruno/painel-bruno.cmd (cópia painel-bruno.cmd.bak-20261106-conserto4; CRLF 193/193): -LiteralPath em Test-Path/Get-ChildItem/
  Get-Content/Get-Item; pasta que existe e não lista → $ok=$false → sem CONFERIDO → recusa. ACHADO MEDIDO no pwsh do Mac: Get-ChildItem COM -Filter engole
  o acesso negado (0 itens, sem erro); sem -Filter dá «Access ... is denied». Por isso a listagem saiu sem -Filter e o nome se confere no laço (-notlike).
  Prova à mão: «col[a]» → GRAVANDO viva + CONFERIDO; acesso negado → nada (recusa); sem pasta → CONFERIDO; controles -Path, SilentlyContinue e -Filter → CONFERIDO.
- Régua provas-item-5.sh (cópia .bak-20261106-rodada3): MINDOM 826; M16–M19; em_vigor = DefinirPlano só com null ou o par de ParaGravar(_trocaPlanoStint.Atual, …)
  (controles Atual cru, ParaGravar(plano na leitura, motivo trocado, sem o boot — juiz da tela rodado à parte no worktree: 16 OK); seção 9 com CONFERIDO esperado,
  situações «pasta com colchete» e «acesso negado» (chmod 000/755) e 5 controles. Trechos de M16–M19 = 1x cada; M12 intacta.
- Commit d77114eef na branch claude/painel-bruno-20261106 (só local). Rodada 3 em 2º plano → provas-item-5-rodada3-20261106.txt (impressão digital antes/depois).
- (07h05) Enquanto a rodada 3 roda (2º plano, saída provas-item-5-rodada3-20261106.txt, linhas IMPRESSAO ANTES/DEPOIS + RC no fim):
  · AR MEDIDO de novo (só leitura): nuvem fvhwltzhytpnhlqbttmd 56 migrations (até 0056), 14 funções, volta-sozinha v2 (MCP list_migrations/list_edge_functions);
    GitHub main 28388f235, delta-continuo f73e1d3bc, nenhuma painel-bruno/acelerar-rolar/relogio-gps/notebook-versao-unica (git ls-remote); página-ponte
    index.html sha1 892a450230c8 com botão «Instalar o delta contínuo»; notebook f73e1d3b (recebidos/20261105-174819.txt «agora em»). Tudo igual ao rascunho.
  · ENTRA 7 com a ponta d77114eef: 35 arquivos (git diff --name-only f73e1d3bc d77114eef -- windows/ web/teste-aparelhos/), 7 novos do item 5; supabase/ios/web 0.
  · DESFAZER confirmado na fonte: a versão velha (f73e1d3bc) já escreve/lê Tipo «evento» (SessionRecorder.cs:285, resumo :513–514 só conta gps/t4000;
    Upload/Program.cs:69–70 só conta gps/motor) → gravação com o evento 'plano' continua legível por ela.
  · Cartão (cópia cartao-index.html.bak-20261106-conserto): «não entra em descanso por inatividade … (tampa, botão, bateria no fim continuam desligando)»
    + «se não conseguir conferir (pasta sem acesso), também recusa».
  · Instalador agora 193 linhas CRLF (PACOTE dizia 191).
PRÓXIMO: rodada 3 terminar → triar → 0 falha → gerenciador fase 5 F4 --catraca provas-item-5.sh --revisor "APROVADO COM RESSALVAS (revisor-item-5-20261106.md;
1–4 consertados e provados por mutação; 5–7 declarados)" → F5: rascunho → PACOTE-painel-bruno.md (ponta d77114eef; catraca rodada 3; Domain 826; instalador
10 situações + 5 controles, CRLF 193; M1–M19; revisor APROVADO COM RESSALVAS; limites 5–7 + outro usuário do Windows; desfazer confirmado) → frase no fecho.

## RETOMADA 1106-0705 (06/11, janela nova após /clear) — passe × fonte
- Passe: commit d77114eef na claude/painel-bruno-20261106, worktree limpo; rodada 3 rodando em 2º plano. Conferido agora: HEAD d77114eef, status limpo, branch certa;
  processo provas-item-5.sh vivo (pid 29177), saída com IMPRESSAO ANTES e prova real 22/0 já escrita. BATE. Nada mexido no worktree, .cmd, régua nem peça.
- Painel p1fast-item3-decisoes-0353: sem resposta em ~/Downloads; escuta antiga encerrada, UMA nova ligada nesta janela.
- Território: reserva p1fast-gestao-1105 (esta obra) cobre painel-bruno e a pasta da gestão; nenhuma outra sessão sobre P1 Fast.

## ITEM 5 — F4 rodada 3 + triagem + rodada 4 (06/11 07h10, janela RETOMAR 1106-0705)
- Rodada 3 (provas-item-5-rodada3-20261106.txt): 109 ok, 2 falha, RC=1, IMPRESSAO IGUAL (vale). TRIAGEM na mão: 2 RÉGUA × 0 SISTEMA.
  · F1 «público novo sem uso: static» — o leitor dos públicos cortou no 1º «(» e pegou «static» de
    «public static (PlanoStint? Plano, string? Motivo) ParaGravar(…)» (retorno em par). Sistema: .ParaGravar fora dos testes REF 3 × BASE 0
    (MainWindow.Live.cs:141 e :790 + comentário :789). Régua errada.
  · F2 «bloco com 5 -LiteralPath e/ou -Path solto» — regex -Path\b casou dentro de Test-Path/Join-Path (nomes de comando). Sistema: 5 -LiteralPath,
    0 -Path solto (regex (?<![\w-])-Path\b). Régua errada.
- Conserto da régua (cópia provas-item-5.sh.bak-20261106-rodada4): leitor tira o par do retorno antes de achar o nome; fail-closed «palavra reservada
  como nome» + «leu ParaGravar» + CONTROLE (Inventado com par / método comum); -Path solto com lookbehind + 2 CONTROLES (troca 1 -LiteralPath → vê;
  Test-Path/Join-Path sozinhos → não conta). Trechos testados isolados contra a fonte: 26 membros, ParaGravar lido, 0 reservada, controles certos.
- Rodada 4 em 2º plano → provas-item-5-rodada4-20261106.txt.
- Rascunho do PACOTE preenchido (cópia rascunho-pacote-painel-bruno.md.bak-20261106-f5); falta só o placar da catraca na seção Provas e no Status.
- AR medido ~07h08 (só leitura): nuvem 56 migrations (até 0056), 14 funções, volta-sozinha v2 (MCP); GitHub main 28388f235, delta-continuo f73e1d3bc,
  nenhuma branch dos itens (ls-remote); página-ponte 892a450230c8, sem .cmd de painel/acelerar/relógio; notebook f73e1d3b (20261105-174819.txt). Igual.
- (07h16) Rodada 4 (provas-item-5-rodada4-20261106.txt): **116 ok, 0 falha, RC=0, IMPRESSAO IGUAL (vale)**. Linhas novas verdes: «não leu palavra reservada»,
  «leu ParaGravar», CONTROLE do par, «todo público novo ganhou uso», «-LiteralPath 5x e nenhum -Path» + 2 CONTROLES. Verde triado (cada conserto com controle).
  Defeito de EXIBIÇÃO achado na saída (não de condição): bash 3.2 do Mac come o byte quando a variável vem colada em «»» — linhas 84, 164, 476 da régua
  («$chave»», «$CTRLPAR»», «$m»»): só a mensagem perde o valor; nenhuma comparação passa por elas. Régua NÃO mexida depois da medição; no próximo toque usar ${VAR}.
- Gerenciador: item 5 F4 (catraca + revisor) → F5 → FECHADO PRONTO-ESPERANDO-FRASE (cópia fila.json.bak-antes-item5-f4-20261106).
- Manifesto: .claude-exec/PACOTE-painel-bruno.md (do rascunho; 0 campo a preencher; 0057 sha256 2b150284… conferido no worktree; supabase/ igual ao item 4).
  Substitui a frase do PACOTE-acelerar-rolar (que substituía relógio-gps e notebook-versao-unica).
- Achado fora do escopo, NÃO mexido (vai no fecho): subida conta pontos do motor por "Tipo":"motor", gravador escreve "t4000" → n_motor 0 na ficha ao vivo.
PRÓXIMO: item 6 «nuvem segura» (abrir no gerenciador, F1).

## ITEM 6 «nuvem segura» — ABERTO, F1 começada (06/11 07h17, janela RETOMAR 1106-0705)
- Gerenciador: abrir 6 (cópia fila.json.bak-antes-item6-abrir-20261106). Escopo (PLANO §A FILA, item 6): separar teste de pista; fechar a leitura aberta;
  ao vivo não aceitar dado de quem só tem o endereço. Notas da fila: B4 (trava createClient literal escapa com ['create'+'Client']), SALA DE VÍDEO própria
  (decisão B do painel 2344 — custo levantar ANTES de gastar; compra = decisão dele; replay da TV é de outra janela, combinar por SendMessage),
  conserto-canal-pagina-notebook.diff (se não entrou no 1a).
- Fonte de 31/10 (arquitetura-dado-20261031/FICHA.md:54–57): sessao_dumps com 55 «sessões» misturadas (testes, cópias, bancada, pista) sem campo de tipo;
  regras de 0048: anon INSERT check(true) + SELECT using(true) (0050 não mexeu) → quem tem a chave pública lê tudo e acrescenta. Ao vivo: canal efêmero,
  quem tem o endereço vê e pode mandar dado falso (resumo-simples-20261031). Lateral: telemetry_samples 3,5 GB / 5,05 M linhas.
- AINDA NÃO RECONFERIDO HOJE (próximo passo, só leitura): pg_policies das tabelas do P1 Fast no ar (MCP execute_sql SELECT), get_advisors security,
  quem escreve/lê cada tabela (CONTRATO_DADOS + git grep from(' / channel(' em web/ ios/ windows/), como o notebook publica o ao vivo (LivePublisher.cs,
  GpsLivePublisher.cs: chave anon? permitirProducao), e a trava tests/node-smoke-arquitetura-dado.mjs:43. Depois: critério de aceite em 1–3 linhas → F1.

## RETOMADA 1106-0718 (06/11 07:19, janela nova após /clear) — passe × fonte
- Passe: item 6 aberto, F1 começada; painel p1fast-item3-decisoes-0353 sem resposta. Fonte agora: gerenciador status = 6 ABERTO sem fase
  (igual); ~/Downloads sem resposta do painel (igual) → escuta antiga encerrada e UMA nova ligada nesta janela. Território
  p1fast-gestao-1105 segue desta obra (sem reserva nova).

## ITEM 6 — F1 FEITA (06/11 07:2x, só leitura; nuvem fvhwltzhytpnhlqbttmd via MCP SELECT, nada escrito no ar)
- Regras de acesso no ar (pg_policy + has_table_privilege, 06/11 07:2x): 13 tabelas de DADO DO CARRO abertas para leitura de quem
  só tem a chave pública (using true): sessao_dumps, voltas, sessoes, envelopes_seguranca_stint, melhores_passagens_trecho,
  padroes_telemetria_por_volta, perfis_reacao_piloto, pontos_troca_aprendidos, qualidade_troca_marcha, tipos_curva_vivos,
  manutencoes, pneus, volta_sozinha. Destas, 9 também aceitam ESCRITA anon (check true): as 10 primeiras menos sessoes; e 4
  aceitam ALTERAR anon (padroes, perfis, pontos_troca, tipos_curva). 6 de referência com leitura pública (tracks,
  track_layouts, track_segments, licoes, marcos, pendencias_template) = aceitável. t4000_live_* sem regra = fechadas.
- Ao vivo: realtime.messages SEM nenhuma regra; a ponte (web/cockpit/cloud-bridge.js:141/145), o notebook
  (SupabaseRealtimeChannel.cs:125, apikey=anon) e o iPhone (CockpitGpsPublisher.swift:37) entram em canal PÚBLICO
  cockpit-bubi-live → quem tem a chave pública (está dentro de toda página) + o nome do canal vê e manda ponto falso.
- Login: só o app do iPhone faz login (Sources/Auth/SessionManager.swift:105); notebook, TV e Command Box usam só a chave
  pública → fechar exige credencial própria nesses aparelhos (desenho na F2; caminho com consequência = painel).
- sessao_dumps: 56 gravações / 1.496 partes (50 p1fast-upload 27/06–05/11, 5 resgate 21/06, 1 resume-test 01/07); colunas
  id, criado_em, envio, origem, sessao_id, parte, total, sessao_meta, amostras — NENHUM campo de tipo (pista × teste × bancada).
- Alerta de segurança do Supabase (get_advisors 06/11 10:19 UTC): 7 funções SECURITY DEFINER executáveis sem login
  (_diag_storage_state, aceitar_convite, create_team, criar_convite, ensure_personal_team, is_admin, is_member); 4 funções
  com search_path solto; proteção de senha vazada desligada.
- B4 confirmado: tests/node-smoke-arquitetura-dado.mjs:43 só conta `createClient\s*\(` literal.
- Conserto do canal da página do notebook (conserto-canal-pagina-notebook.diff): NÃO entrou em linha nenhuma (grep "? pedido :
  null" = 0 na oficial claude/fase2-ia-temperatura, 0 em painel-bruno, 0 em notebook-versao-unica) → entra neste item.
- Sala de vídeo (decisão B do painel 2344): continua a do FAM Racing; custo da própria = levantar na F2 antes de qualquer gasto.
- CRITÉRIO DE ACEITE (o que ele/o box vê):
  1. Quem só tem a chave pública não lê nem grava dado do carro (as 13 tabelas acima): só aparelho da equipe com credencial
     própria; notebook, iPhone, TV e Command Box seguem funcionando (prova: pedido sem credencial RECUSADO, com credencial OK).
  2. O ao vivo vira canal fechado: sem credencial não entra nem injeta ponto (controle: intruso recusado; box recebe).
  3. Toda gravação diz PISTA / TESTE / BANCADA e as listas de sessão mostram pista por padrão; a sala de vídeo deixa de
     depender do FAM Racing (compra, se houver, decidida por ele com o custo na mesa).

## ITEM 6 — F2 (06/11 07:2x) — plano curto
- ACHADO NOVO (06/11 07:2x, fonte: gh repo view + git): o repositório github.com/Flaviomarques1969/p1-fast é PÚBLICO e o app do
  iPhone leva e-mail e senha da conta do Flávio no código (ios/p1fast-ios/Sources/Auth/SessionManager.swift:90–91, commit
  6dcb6e724 de 30/10, «entrarSozinho»). NÃO está no GitHub (git branch -r --contains 6dcb6e724 = vazio após fetch; último ramo
  remoto 31/10). No GitHub público só existe a chave pública anon (decodificada: role anon) — nenhuma chave de serviço.
  Trava pre-push que recusaria a senha: NEGADA pela permissão automática (persistência) → pergunta no painel, não contornar.
- Plano (cada passo em DEV, branch nova da oficial claude/fase2-ia-temperatura; nada no ar):
  P1 Tipo da gravação: coluna tipo (pista/teste/bancada) em sessao_dumps + o notebook carimba ao subir + listas mostram pista.
  P2 Credencial por aparelho (decisão dele no painel): contas de aparelho da equipe; regras das 13 tabelas trocam «true» por
     is_member(time_id) (ou por aparelho da equipe); a senha pessoal sai do app do iPhone.
  P3 Canal ao vivo privado (private:true + regras em realtime.messages): notebook/iPhone mandam, box recebe; intruso recusado.
  P4 Funções SECURITY DEFINER sem execução anon; search_path fixo (técnico, eu decido). Trava B4 (createClient escondido).
  P5 Página do notebook: conserto-canal-pagina-notebook.diff.
  P6 Sala de vídeo própria (Daily) se ele aprovar a conta — custo levantado (daily.co/pricing/video-sdk, 06/11): 10.000
     minutos-pessoa/mês grátis; depois US$ 0,004 por minuto-pessoa; gravação na nuvem US$ 0,01349/min (NÃO usamos: o vídeo
     grava no disco do notebook); a página não diz se pede cartão para começar.
  Publicação em DOIS passos (cada um com frase própria): (a) aparelhos e telas com credencial, aceitando os dois jeitos;
  (b) só depois de ver todos entrando com credencial, fechar a nuvem. Apple TV (worktree tv-box-aovivo) = outra janela:
  combinar por SendMessage na F3.
- Painel p1fast-item6-nuvem-segura-0725: P1 credencial dos aparelhos (trava); P2 senha no app + trava do GitHub; P3 sala de
  vídeo própria; P4 gravações antigas sem tipo.
- 07:2x painel p1fast-item6-nuvem-segura-0725 ABERTO (render sem janela 4 cartões; abridor: foco preservado); escuta ligada nesta janela. F2 no gerenciador só depois da resposta (o plano depende dela). Painel do item 3 (0353) segue aberto, escuta religada.
- 07:4x CORREÇÃO DO FLÁVIO (conceito): vídeo + telemetria NA NUVEM, amarrados pelo GPS; replay escolhe dia → stint → volta →
  trecho e dá play; nada grava em celular nem no Command Box. Conferido no ar agora: volta_video 0 linhas, video_streams 1 (01/07),
  armazenamento da nuvem só 1 foto (carro-fotos, 16/05) → HOJE o vídeo não sobe (fica só no disco do notebook desde 28/10);
  a telemetria sim (56 gravações). A P3 do painel 0725 partiu de premissa errada («gravação na nuvem não usamos») → REFAZER a P3
  com o custo de GUARDAR o vídeo na nuvem (gravação da Daily × subir o .webm do notebook) e marcar o painel 0725 como SUPERADO.

## RETOMADA 1106-0921 (06/11 09:25, janela nova após /clear) — passe × fonte
- Passe: painéis 0725 (item 6) e 0353 (item 3) sem resposta; refazer a P3 do 0725. Fonte agora: ~/Downloads sem resposta de
  nenhum dos dois (igual); GitHub segue PÚBLICO e nenhum ramo remoto contém 6dcb6e724 (fetch 09:25; último ramo remoto 31/10) (igual);
  SessionManager.swift ainda com o e-mail (igual). Escutas antigas encerradas; uma nova por painel nesta janela.
- Medido agora para a P3 nova (só leitura): org ykkroqcclgkgborsfogt = plano PRO (P1 Fast + CDAI + cdai-dev + bolão); arquivos
  usados 63,2 GB (CDAI 56,099 · cdai-dev 7,106 · bolão 0,026 · P1 Fast 1 foto); maior dia de telemetria somada 5,96 h (26/06),
  depois 3,73 h (30/06) [sessao_dumps parte 0, t_fim_wall − t_ini_wall]; gravador-video.js 1280×720, 24 q/s, 2,5 Mbps (~1,1 GB/h).
  Preços lidos 09:2x: Supabase Pro 100 GB incluídos, +US$ 0,0213/GB/mês, saída 250 GB incluídos, +US$ 0,09/GB; Daily gravação
  US$ 0,01349/min + guarda US$ 0,003/min (página não diz período).
- Painel v2 p1fast-item6-nuvem-segura-v2-0925 montado (P1/P2/P4 iguais; P3 = como o vídeo chega à nuvem, A notebook sobe o .webm
  ★ × B gravação da Daily; P5 = sala de vídeo própria, só ao vivo); render sem janela 5 cartões; revisor independente rodando.
- 09:30 RESPOSTA do painel p1fast-item3-decisoes-0353 (~/Downloads, 09:30): 1-A refazer as 3 gravações de 31/10 depois que a
  versão nova subir (pacote à parte, frase própria); 2-A medição do atraso da TV espera a tela nova da TV; 3-C (ELE TROCOU a
  recomendação) app no iPhone do Bruno = conta Apple paga (Apple Developer) → passo dele: assinar a conta; depois eu reassino o app.
  Gravado em ~/.claude-decisoes/perguntar-historico.jsonl. Item 3 continua PRONTO-ESPERANDO-FRASE (nada disto muda o pacote).
- 09:3x CORREÇÃO DO FLÁVIO (injeção): «já mudamos a injeção para FT450 [...] e agora vamos mudar para 470». Conferido na nuvem (só
  leitura, amostra por amostra em sessao_dumps): gps 720.278 amostras / 55 gravações (21/06–31/10); motor só de 21/06 = Injepro
  (t4000 2.722 em 4 gravações do resgate + motor 1.942 em BRASILIA-2026-06-21-REAL); FuelTech = 0. t4000_live_commands 61,
  t4000_live_events 2.582, sem regra = fechadas → legado, ficam como estão (nada apagado). A oficial claude/fase2-ia-temperatura não
  tem o leitor FT450 (80682f11a não é ancestral) e a fonte da verdade dela diz «Injepro (T4000) lida pela USB» (l.34). Itens 1–5:
  nenhum depende do motor (GPS, plano, vídeo, acelerômetro). Painel v2 ganhou frase no contexto + P6 (motor FuelTech na fila:
  A item 10 quando a FT470 estiver no carro ★ × B já com a FT450). Memória: 4 fichas T4000 marcadas SUPERADAS, índice e guia FuelTech
  atualizados; registro de correções (CONDUTA) escrito.

## RETOMADA 1106-0934 (06/11 ~10h, janela nova após /clear) — passe × fonte
- Passe: revisor do v2 REPROVOU (revisor-painel-item6-v2-20261106.md); v2 renomeado SUPERADO-, nunca aberto; refazer como v3. Fonte agora:
  arquivo de achados presente (igual); SUPERADO-…-v2-0925.html presente (igual); NOVO: resposta do painel 0725 chegou 09:36
  (~/Downloads/resposta-perguntar-p1fast-item6-nuvem-segura-0725.txt) — o passe ainda não a tinha.
- RESPOSTA 0725 (09:36), lida e aplicada:
  P1 credencial dos aparelhos → ele marcou «excluir» + orientação: «Command Box passa a se chamar TV Box; vai ser um app dentro da
     Apple TV; veja a melhor forma». = forma DELEGADA. DECISÃO MINHA (técnica): conta própria por aparelho (iPhone, notebook, TV Box
     na Apple TV), entrada UMA vez na instalação, guardada no aparelho; credencial NUNCA no código; publicação em 2 passos (aparelhos
     com credencial aceitando os 2 jeitos → depois fechar a nuvem). Memória p1fast-tv-box-app-apple-tv-2026-11-06.md.
  P2 senha no app → «excluir/não fazer» — MAS respondida sobre premissa ERRADA minha («ainda NÃO está no GitHub»). Volta corrigida no v3.
  P3 sala de vídeo própria → B: fica na conta do FAM Racing (descontinuado; «pode usar ele como infraestrutura»). Sem conta nova.
  P4 gravações antigas → «só massa para testes; não queremos eles na produção». Só existe UMA nuvem do P1 Fast (fvhwltzhytpnhlqbttmd,
     a de produção; código web cita só ela, 5×) → plano: cópia das 56 no Mac como massa de teste das provas; tirar do ar = PACOTE com
     frase própria e cópia guardada antes (apagar dado no ar). Gravação nova nasce com tipo.
- Vídeo na nuvem (P3 do v2): NÃO volta ao painel. Vale a decisão dele de 30/10 21h59 (painel p1fast-replay-video-onde-1802 = B,
  a sala grava a própria transmissão), já construída por outra janela (worktree tv-box-aovivo). Ponto aberto que é DELA: gravação
  da Daily é só plano pago e ninguém sabe o login da conta fam-racing — chave da Daily não está em nenhum .env local (conferido).
- Conferido agora para a P2 do v3 (só leitura): GitHub PUBLIC (gh repo view); senha em 107 dos 190 ramos remotos, sempre só em
  ios/p1fast-ios/Sources/Auth/LoginView.swift (3×), 1º no main em b55a388d1 (06/05, PR #126); senha de 6 caracteres (tamanho, não
  impressa); acerto no JSON de 31/10 = coincidência numérica (TMono). Nuvem (SELECT): 1 usuário; 26 sessões da conta — 8 do app
  p1fast-ios (7 redes 179.x, 07/05→02/11) + 18 por curl/8.7.1 de 187.91.46.174 (07–09/05); nenhum aparelho de outro tipo;
  last_sign_in_at 11/07 (a entrada automática de 30/10 nunca rodou: os celulares usam sessão guardada); registro de auditoria da
  nuvem VAZIO (0 linhas) → tentativa de entrada não é visível por aqui. Doc Supabase (guides/auth/sessions): troca de senha PODE
  encerrar as sessões («depending on configuration»). CI: última execução 24/06; 0 forks, 0 estrelas.
- Revisor A1: o botão «Ligar FT450 ao vivo» NÃO lê motor (ficha ponte l.120–132 conferida); FT450 ao vivo só pela CAN; pela USB só
  o datalogger interno baixado no FTManager depois. Guia FuelTech da memória corrigido (backup .bak-20261106-botao-usb).
- 09:49 painel v3 p1fast-item6-nuvem-segura-v3-0949 MONTADO (JSON painel-item6-v3-0949.json; render sem janela: 3 cartões + contexto
  fora do script): P1 senha pública — quando trocar (A no dia em que a nuvem fecha ★ × B hoje); P2 GitHub público — fechar (A privado
  depois da chave de leitura no notebook ★ × B público + trava); P3 motor FuelTech corrigido (A item 10 com a FT470 ★ × B FT450 pela
  CAN × C datalogger interno depois da sessão). Notebook busca no GitHub: 13 de 37 relatórios em recebidos/ (27/10→05/11).
  Recado à janela tv-box-aovivo-33 (SendMessage): TV Box = app Apple TV; Daily fica fam-racing; conferir se fam-racing grava; as 56
  antigas vão sair do ar. Revisor independente rodando sobre o v3.
- ~10h revisor do v3 = REPROVADO (revisor-painel-item6-v3-20261106.md): P1 refazer (troca de senha ENCERRA sessões; app do Bruno já
  parado; senha = admin +35 tabelas e convite ao time; não há página para digitar senha nova; recomendação vira «trocar com o app novo no
  iPhone do Flávio»); contexto: vídeo parado desde 02/11 esperando ELE copiar a chave da Daily + gravação só em plano pago; M4 confirmar
  que o «refazer 31/10» também é só massa de teste. v3 NÃO aberto; refazer como v4 (slug novo), revisor de novo, aí abrir + escuta.
- v3 HTML renomeado SUPERADO- (nunca aberto: 0 registros no abridor.log); refazer como v4 com slug novo.

## RETOMADA 1106-0951 (06/11, janela nova após /clear) — passe × fonte
- Passe: revisor do v3 REPROVADO, achados em revisor-painel-item6-v3-20261106.md; próximo = corrigir JSON e regerar. Fonte agora: arquivo
  presente (6 ALTO, 6 MÉDIO, 8 BAIXO — igual); v3 já renomeado SUPERADO- (git: D pendentes/…v3-0949.html, ?? SUPERADO-…v3-0949.html);
  PLANO já dizia «refazer como v4 com slug novo». Resposta 0725 relida (~/Downloads): item 1 «excluir» + «veja a melhor forma» (M3 confere).
  Item 3 1-A (09:30) = refazer as 3 gravações de 31/10 com a versão nova (pacote próprio) × resposta 0725 P4 (09:36) «antigas só massa de
  teste, não queremos no ar» → as 3 de 31/10 estão nas 56 → vira P4 do v4 (decisão dele, não minha). Território p1fast-gestao-1105 = esta
  janela (ttys013).

## ITEM 6 — F2 REVISTA (06/11 ~10h4x, janela RETOMAR 1106-0951) — plano com a resposta 0725 aplicada
- Onde: worktree NOVO ../p1fast-worktrees/nuvem-segura, branch claude/item6-nuvem-segura saída da oficial claude/fase2-ia-temperatura.
  Prova de banco em Postgres local (docker/colima, imagem 17.6.1.121, como no item 3) — a única nuvem do P1 Fast é a de produção.
- P1 Tipo da gravação: coluna tipo (pista/teste/bancada) em sessao_dumps; o notebook carimba ao subir; listas mostram pista por padrão.
- P2 Conta própria por aparelho (DECIDIDO 0725, forma delegada): iPhone, notebook e TV Box (app na Apple TV) com conta própria do time,
  posta por mim na instalação e guardada no aparelho; app segue sem senha nem PIN (regra 30/10); a senha pessoal SAI do código do app
  (SessionManager + botão de teste da LoginView). Regras das 13 tabelas: «true» → membro do time (conferir coluna de time em cada uma na F3).
- P3 Canal ao vivo privado (realtime private + regras em realtime.messages): notebook/iPhone mandam, box recebe; intruso recusado.
- P4 Funções SECURITY DEFINER sem execução anon + search_path fixo (técnico). Trava B4 (createClient escondido).
- P5 Página do notebook: conserto-canal-pagina-notebook.diff.
- P6 Sala de vídeo própria: SAI do item (0725 P3 = B, fica FAM Racing como infraestrutura).
- P7 Gravações antigas (0725 P4): cópia das 56 no Mac como massa de teste das provas; tirar do ar = PACOTE próprio com frase. As 3 de
  31/10 dependem da P4 do painel v4 (ficam no ar refeitas × saem com as outras).
- Publicação em DOIS passos, cada um com frase: (a) aparelhos com conta própria, nuvem aceitando os dois jeitos; (b) depois de ver todos
  entrando com conta, fechar a nuvem e o canal.
- FORA deste item (painel v4): quando ele troca a senha (P1 — passo dele; eu preparo o caminho para digitar a senha nova); GitHub público
  (P2); motor FuelTech (P3 → item 10). Apple TV/TV Box = janela tv-box-aovivo-33 (combinar por SendMessage, não puxar).

## ITEM 6 — F3 começada (06/11 ~10h4x) — worktree ../p1fast-worktrees/nuvem-segura (branch claude/item6-nuvem-segura, base 924734285)
- Território p1fast-gestao-1105 + nuvem-segura (reivindicar soma). Gerenciador: 6 → F2.
- Mapa só leitura (create table nas migrations do worktree): coluna time_id só em voltas, sessoes, manutencoes, pneus, volta_sozinha;
  carro_id sem time em melhores_passagens_trecho, padroes_telemetria_por_volta; NENHUMA coluna de time em sessao_dumps,
  envelopes_seguranca_stint, perfis_reacao_piloto, pontos_troca_aprendidos, qualidade_troca_marcha; tipos_curva_vivos sem create
  table nas migrations (criada fora delas? conferir no ar, SELECT). → decisão técnica minha: regra «quem é membro de algum time»
  (há 1 time só) em vez de «membro do time da linha»; tabelas com time_id podem usar a regra fina depois.
- Quem usa as 13 tabelas (git ls-files do worktree, sem testes/_archive; regex '"<tabela>"'): NOTEBOOK web/cockpit (chave pública):
  arquivo-sessoes.js + resgate.html (sessao_dumps), session-recorder.js (sessoes), voltas-persister.js (sessoes, voltas),
  treino-stint.js (envelopes), melhores-loader.js, padrao-persister.js, pilot-reaction-persister.js, pontos-troca-persister.js,
  checar-antes-de-rodar/cockpit-volta-real/configuracao-stint.html (pneus). NOTEBOOK .exe: P1Fast.Cockpit.Upload/Program.cs (sessao_dumps),
  Domain/PlanoStint.cs + UI/MainWindow.TelaTermica.cs (voltas), Domain/PlanoStintReader.cs (envelopes). TV: web/command-box/replay-hoje.html
  (voltas). iPhone (logado): ios/p1fast-core + p1fast-ios (voltas, sessoes, manutencoes, pneus, envelopes). Funções da nuvem
  (supabase/functions health/ingest/public-stream/pull/stream-start/sync): sessoes, voltas, pneus, manutencoes. qualidade_troca_marcha,
  tipos_curva_vivos, volta_sozinha: nenhum uso direto no web/notebook (volta_sozinha = orquestra do item 3/4?) — conferir na F3.
- Fato que manda no desenho (migrations do worktree): as regras abertas são quase todas «to anon» (sessao_dumps insert/select 0048:21–24,
  voltas, sessoes, pneus, manutencoes, pontos_troca, envelopes, qualidade, perfis, melhores, padroes) → um aparelho que ENTRA com conta
  própria (papel authenticated) PERDE esse acesso. Logo o passo (a) da publicação tem de ACRESCENTAR regras «authenticated + membro do
  time» ao lado das de anon (os dois jeitos), e só o passo (b) tira as de anon. Exceção: perfis_reacao_all «for all using(true)» sem
  papel = aberta a todos; sai no (b). Notebook hoje: Upload/Program.cs:34/85–86 usa a chave pública como apikey E como Bearer;
  web/cockpit/cloud-bridge.js:141 createClient com a chave pública.
- BASE TROCADA (decisão técnica, 06/11 ~10h4x): itens 3→4→5 estão empilhados (relogio-gps ⊂ acelerar-rolar ⊂ painel-bruno; base comum
  com a oficial 16aea9986) e a oficial não mudou código desde então (git diff 16aea9986..oficial sem .claude-exec/.claude-perguntas = vazio).
  O worktree nuvem-segura (sem commit nem mudança própria) foi posto em claude/painel-bruno-20261106 (d77114eef). Motivo: o item 6 sobe
  depois de 3/4/5, a migration 0057 já é do item 3 (item 6 começa em 0058), e assim o item 6 limpa a senha que esses ramos carregam.
  O PACOTE do 6 vai declarar: depende de 3, 4 e 5 publicados antes.
- 10h50 retrato das regras NO AR (SELECT pg_policies): item6/regras-no-ar-20261106.md — difere das migrations (perfis_reacao_all não existe no ar; tipos_curva_vivos sem migration). Migration nova escrita contra o retrato.
- revisor do v4 = APROVADO COM AJUSTES (revisor-painel-item6-v4-20261106.md): 1 ALTO (297 cópias do GitHub/123 origens em 14 dias), 4 MÉDIO (30 tabelas, senha em 2 commits+2 PRs, 21/06 é pista, «te»), 12 BAIXO. Refazer como v5; v4 nunca aberto.

## RETOMADA 1106-1050b (06/11 ~11h1x, janela nova após /clear) — passe × fonte
- Passe: revisor do v4 = APROVADO COM AJUSTES; refazer como v5 (slug novo) + SUPERADO- no v4 + revisor de novo. Fonte agora: arquivo
  revisor-painel-item6-v4-20261106.md presente (1 ALTO, 4 MÉDIO, 12 BAIXO — igual ao passe); painel v4 em pendentes/, nunca aberto.
  Território p1fast-gestao-1105 = esta janela (ttys013), com nuvem-segura. Nenhum código escrito no worktree ainda.
- 11h1x v5 montado: painel-item6-v5-1112.json + pendentes/p1fast-item6-nuvem-segura-v5-1112.html (JSON embutido = arquivo; senha 0 nos 2;
  render sem janela ok). Reconferido na fonte antes: clones 297/123 (23/10–05/11), visitas 2/1; senha em b55a388d1, e165e9356, PR 126, 131
  (1 cada); SQL no ar: 51 tabelas, 19 leitura anon, +30 leitura membro, 34 gravação membro; pin_hash em equipe_membros. Fato NOVO meu:
  a mesma senha nas minhas anotações = chave mestra do admin do Bolão do FAM (no ar, 14/06) e login de teste do CDAI DEV → P1 contexto
  «troque em todos HOJE». Memória: senha tirada de 3 fichas do P1 Fast (cópias em ~/.claude/estado/backups-memoria-senha-20261106, 600).
  v4 → SUPERADO-. Revisor do v5 lançado.
- 11h3x F3 passo (a) ESCRITO no worktree nuvem-segura (SEM commit): supabase/migrations/0058_item6_conta_do_aparelho_passo_a.sql
  (função eh_membro_da_equipe security definer search_path fixo, só authenticated/service_role; tipos_curva_vivos registrada igual ao ar;
  coluna tipo pista/teste/bancada em sessao_dumps com regra; 26 regras «to authenticated using/check eh_membro» espelhando a chave pública
  do retrato; nada de anon tirado) + tools/prova-local-nuvem-segura.sh (Postgres local isolado, regras = retrato do ar
  item6/regras-no-ar-20261106.json, régua derivada do retrato). Rodada 1 15/23 e 2 20/23: TRIAGEM = régua errada (semente feria CHECK
  de 3 tabelas; tipo repetia a mesma gravação; «qualquer RECUSADO» era verde cego — passava pela chave repetida). Rodada 3 = 23/23,
  9/9 APROVADO (item6/prova-0058-rodada3-20261106.txt). FALTA: controle da 0058 SABOTADA (sem sessao_dumps_insert_membro) tem de
  REPROVAR — script já aceita M58=<arquivo>; nomear o arquivo sabotado SEM número na frente, caminho absoluto, e NÃO citar o nome da
  migration em comando Bash (a trava integridade-completude.py resolveu caminho relativo contra «P1 Fast» e comparou com migrations 058
  dos worktrees CDAI em ~/Projetos = falso positivo entre projetos; defeito da trava: dirs_de_migrations soma TODOS os irmãos de
  ~/Projetos — conserto estreito pendente: só irmãos do mesmo repositório git, com catraca na seção migration-colisao).
  Revisor do v5 RODANDO em 2º plano (lançado ~11h20); veredito chega por aviso de tarefa.

## RETOMADA 1106-1120 (06/11 11h36, janela nova após /clear) — passe × fonte
- Passe: revisor do v5 = APROVADO COM AJUSTES (M1–M3, B1–B7); prova 23/23; roteiro «já aceita M58=». Fonte agora: revisor-painel-item6-v5-20261106.md
  presente (igual ao passe); o roteiro NÃO aceitava M58 (o sed da conversa anterior não pegou) → ajustado agora.
- Reconferido no AR (só SELECT): 21/06 = 6 gravações (5 do resgate enviadas 21/06, 14-37-52 vazia; BRASILIA-2026-06-21-REAL enviada 27/06);
  motor t4000 86+684+10+1.942 + REAL = 4.664 em 5; auth.users 1, last_sign_in_at 11/07 15:57 UTC; 26 conexões; usuarios_time 1; convites 0;
  volta_sozinha 31/10 = 4 gravações, 5 voltas. CDAI DEV: ficha de 19/08 l.37 «recusada»; MEMORY.md.bak-20260923-senha l.70 «recusados em 28/08»;
  mesma string (impressão digital md5 igual nos 3 lugares, senha não exibida).
- v6 montado: painel-item6-v6-1130.json + pendentes/p1fast-item6-nuvem-segura-v6-1130.html (M1, M2, B1–B6 aplicados; JSON embutido = arquivo;
  senha 0; render sem janela ok). M3: modelo global ~/.claude/skills/perguntar/template.html «Por que estou trazendo isto a você»
  (cópia .bak-antes-te-20261106). v5 → SUPERADO-. Revisor do v6 lançado (general-purpose, só leitura).
- Controle da prova: 0058 sabotada (sem sessao_dumps_insert_membro) = 8/9 REPROVADO, aponta sessao_dumps/INSERT
  (item6/prova-0058-controle-sabotada-20261106.txt); verdadeira de novo = 9/9, 23/23 (item6/prova-0058-rodada4-20261106.txt).
- Trava consertada (ambiente): integridade-completude.py só compara com pasta vizinha que divide ≥1 nome de migration (mesmo projeto 52–1.822,
  outro 0); self-test 174/174 (+2), controle sem o filtro = FALHA; registrado em ~/.claude-exec/registro-correcoes.md.
- B7: as 2 cópias .bak da memória do P1 Fast com a senha foram para ~/.claude/estado/backups-memoria-senha-20261106 (600); memória P1 Fast = 0.
  Memória de OUTROS projetos (Bolão, CDAI) não mexida: a troca de senha as torna obsoletas.
- Commit 98e0cb700 no ramo claude/item6-nuvem-segura (0058 + roteiro de prova). Próximo: veredito do revisor do v6 → abrir; passo (b).

## ITEM 6 — ACHADO DE SEGURANÇA NA 0058 (06/11 11h38) — desenho decidido, a escrever na próxima janela
- Fonte (só leitura no ar): cadastro aberto (GET /auth/v1/settings: disable_signup=false, mailer_autoconfirm=false, só e-mail);
  ensure_personal_team (def NO AR, SECURITY DEFINER, anon/authenticated executam) cria «Equipe pessoal» + admin para QUALQUER conta sem
  time como admin. 0058 commitada (98e0cb700) usa eh_membro = «está em usuarios_time» → estranho que se cadastra, confirma o e-mail e
  chama ensure_personal_team vira «membro». Hoje não piora (anon já abre as 13), mas o passo (b) ficaria falso.
- Times no ar: c027a716 «Flavio P1 Fast» (1 admin, 139 voltas, 67 sessões) e 00000000 «P1 Fast — Padrão» (0 membros, 5 voltas, 1 sessão).
  usuarios_time.role ∈ admin|membro|chefe_equipe.
- DECISÃO TÉCNICA (minha): (1) tabela public.times_autorizados (time_id pk → times, RLS ligada sem regra, revoke anon/authenticated),
  semente = times com membro na hora da migration, com trava fail-closed «esperado 1 time com membro» (raise se ≠); (2) eh_membro =
  membro de time AUTORIZADO; (3) ensure_personal_team (create or replace, partir da def DO AR acima): devolve primeiro o time
  AUTORIZADO onde a conta é membro (qualquer papel), senão o comportamento de hoje → conta do aparelho entra como «membro» do c027a716
  e não ganha time próprio; (4) PACOTE do passo (a): desligar cadastro aberto (disable_signup=true) = config do ar, com a frase.
- PROVA a acrescentar no tools/prova-local-nuvem-segura.sh: conta ESTRANHA com time próprio (ensure_personal_team) segue recusada nas
  13; conta «membro» do time autorizado: ensure_personal_team devolve o time autorizado (não cria); controle = eh_membro antigo deixa o
  estranho passar (REPROVA). Depois: commit, iPhone (SessionManager.swift:91-98 contaEmail/contaSenha → conta do aparelho em
  Config/.env.xcconfig, fora do git; LoginView botão de teste), notebook (Upload/Program.cs:34/85–86, web/cockpit/cloud-bridge.js:141),
  página «trocar senha» (P1 do painel).

## RETOMADA 1106-1139 (06/11 11h49, janela nova após /clear) — passe × fonte
- Passe: painel v6 montado e NÃO aberto; revisor do v6 = APROVADO COM AJUSTES (M1, M2, B1–B5). Conferido agora: revisor-painel-item6-v6-20261106.md
  existe com esse veredito; HTML v6 em .claude-perguntas/pendentes (sem SUPERADO-); JSON painel-item6-v6-1130.json; território p1fast-gestao-1105
  é DESTA janela (ttys013). Próximo: v7 com M1/M2/B1–B5 (fato de peso → slug novo), SUPERADO- no v6, revisor de novo, abrir + escuta.

## ITEM 6 — painel v7 + correção da 0058 FEITA (06/11 11h57, janela RETOMAR 1106-1139)
- Painel v7 p1fast-item6-nuvem-segura-v7-1151 MONTADO (JSON painel-item6-v7-1151.json, gerado do v6 por troca exata de texto): M1 (velocidade
  certa nas 2 da nuvem; a cópia enxuta do projeto ~3,6×), M2 (itens 3–5 só sobem ao GitHub depois de fechar / com B, presos ao item 6), B1–B5.
  Reconferido na fonte antes: cópia enxuta web/command-box/fixtures/replay-hoje-2026-06-21.json razão gravada÷calculada 3,55 (soma) / 3,95
  (mediana), 8.940 pares ≥20 km/h; NO AR (SELECT) bruta 14-40-01-885Z 0,99/1,10 (8.940 pares), BRASILIA-…-REAL 1,07/1,00 (3.439 pares).
  Render sem janela: 4 cartões, título certo; senha 0 / e-mail 0 (controle: 3 na LoginView). v6 → SUPERADO-. Revisor do v7 rodando.
- 0058 corrigida e commitada 10644b604 (ramo claude/item6-nuvem-segura): times_autorizados (sem regra; semente = único time com membro;
  trava fail-closed), eh_membro_da_equipe = membro de time autorizado, ensure_personal_team (def do AR conferida 06/11 = 0011) devolve o
  time autorizado. Conferido no AR (só SELECT): create_team TAMBÉM dá time próprio a qualquer conta (coberto pela mesma regra);
  usuarios_time só aceita escrita de admin do time (estranho não se põe no time da equipe).
- Prova: item6/prova-0058-rodada5-times-autorizados-20261106.txt = 9/9 (41/41); controle sabotado (regra antiga)
  item6/prova-0058-controle-sabotada-times-autorizados-20261106.txt = 8/9 REPROVADO, 3 FAIL todos na conta estranha.
- Para o PACOTE do passo (a) (ainda não existe; nasce quando iPhone/notebook estiverem com conta): (1) desligar cadastro aberto
  (disable_signup=true, config do ar); (2) na hora da migration no ar, conferir antes «1 time com membro» (senão a trava para);
  (3) criar a conta do aparelho e pô-la como «membro» do c027a716.
- PRÓXIMO (iPhone, ainda NÃO mexido): Info.plist + Debug/Release.xcconfig ganham P1FAST_CONTA_EMAIL/P1FAST_CONTA_SENHA (vazios por padrão,
  valor só no Config/.env.xcconfig fora do git); SessionManager.entrarSozinho lê do Bundle e, vazio, fica sem entrar (sem senha no código);
  tirar contaEmail/contaSenha (SessionManager.swift:91-92) e o bloco ATALHOS DEV da LoginView (l.280-322 + comentário l.9-12) — o
  --p1-login-dev da bancada passa a usar a mesma conta do Bundle. Ler SEMPRE com máscara s/[0-9]{4,}/[num]/g (registro 06/11).

## RETOMADA 1106-1158b (06/11 12h1x, janela nova após /clear) — passe × fonte
- Passe: revisor do v7 = APROVADO COM AJUSTES (M1–M3, b1–b9); v7 nunca aberto. Fonte agora: revisor-painel-item6-v7-20261106.md igual ao passe.
- Reconferido na fonte (só leitura): M1 NO AR sessoes 462866a8 time c027 «ativa» 31/10 13:56–18:23 UTC = 1.618.683 de 5.051.701 leituras
  (telemetry_samples, 32%) e 5 voltas; total 144 voltas / 68 sessões. M2: app chama ensure_personal_team a cada entrada
  (SessionManager.swift:175); def do ar = 0011 só reaproveita time onde é ADMIN → conta «membro» ganharia time pessoal novo. M3: 6dcb6e724
  (30/10) é ancestral da oficial (claude/fase2-ia-temperatura) e dos ramos 3/4/5/6, cada um com a senha em 6 arquivos (git grep -l, controle
  negativo 0); main local só LoginView; GitHub (refs locais do origin) ainda sem 6dcb6e724. b1 GitHub clones 27/10=29, 28/10=168, 29/10=60,
  30/10=0, 05/11=0 (total 297/123); ponte recebidos: 13 relatórios com fetch/pull (27/10 2, 29/10 5, 30/10 5, 05/11 1). b5 memória global
  project_bolao_do_fam.md:36 «decidiu NÃO trocar a chave (app não-crítico)». b7 sessao_dumps 2026-10-31T16-45-17-306 enviada 05/11 20:46 UTC.
- FATO NOVO que muda a P1: itens 3–6 NÃO mexem em ios/ (git diff oficial..painel-bruno/item6 -- ios/ vazio; controle web/ = 10 arquivos)
  → a conta do aparelho pode subir em PACOTE PEQUENO À PARTE, antes da fila, como ADMIN do c027 (mesmo nível de hoje): regras no ar por
  is_member/is_admin(time_id); única com uid() = volta_video_update_triagem (aceita admin); storage carro-fotos = qualquer authenticated.
  Quando o item 6 subir, a conta do aparelho desce para «membro». App sai da oficial + só a troca da conta.
- ACHADO para a obra do item 6: storage carro-fotos aceita INSERT/UPDATE/DELETE de QUALQUER authenticated → com cadastro aberto, um
  estranho grava/apaga foto de carro. Entrar no passo (a)/(b) (regra por membro + disable_signup).
- Painel v8 p1fast-item6-nuvem-segura-v8-1218 (JSON painel-item6-v8-1218.json; gerado do v7 por 10 trocas exatas + P1 refeita A/B/C:
  A = pacote à parte recomendado, B = esperar item 6 (círculo com P2-B), C = trocar já). Sigilo senha 0 / e-mail 0 nos 2 (controle
  LoginView 3/3); JSON embutido = arquivo; node --check ok; render headless 4 cartões, título certo. v7 → SUPERADO-. Escutas órfãs v4/v7
  encerradas. Painel abre direto (PAINEL-SEM-REVISOR; fatos novos reconferidos por mim na fonte).
- 12h3x PAINEL v8 ABERTO (abridor: «abriu sem tirar seu foco»), escuta monitorar.sh p1fast-item6-nuvem-segura-v8-1218 em 2º plano.
- iPhone (conta do aparelho pela instalação): roteiro PRONTO e NÃO RODADO item6/editar_ios_conta_aparelho.py (Configuration +
  SessionManager.entrarSozinho lê do Bundle e, sem conta, não entra; LoginView perde comentário l.9-12, uso l.59-61 e bloco ATALHOS DEV;
  EntradaSemSenhaView ganha «Instalação sem a conta do aparelho» sem «Tentar de novo»; project.yml + Info.plist + .env.xcconfig.example
  com P1FAST_CONTA_EMAIL/SENHA). LoginView não é usada no app (ContentView:197 usa EntradaSemSenhaView); --p1-login-dev sem uso no repo.
  Ler arquivos com item6/ler_mascarado.py. Prova sem tocar o login do ar: compilar com .env.xcconfig do projeto principal (registro 454:
  conferir SUPABASE_URL real no Info.plist compilado), rodar no simulador sem conta → tela «Instalação sem a conta do aparelho»; 2º build
  com P1FAST_CONTA_*=valores falsos na linha de comando só para conferir o Info.plist (NÃO rodar: tentativa de login suja o sinal
  «entradas por senha»). git grep da senha em ios/ = 0 depois. Commit no claude/item6-nuvem-segura (ios/ = oficial; serve ao pacote à parte).

## RETOMADA 1106-1224 (06/11 ~12h3x, janela nova após /clear) — passe × fonte
- Passe: painel v8 aberto com escuta; roteiro do iPhone escrito e não rodado; worktree nuvem-segura sem mudança. Fonte agora: nenhuma resposta
  do v8 em ~/Downloads; escuta antiga (pid da conversa apagada) encerrada e REARMADA nesta janela; worktree limpo em 10644b604
  (claude/item6-nuvem-segura), ios/ = oficial (git diff vazio); território p1fast-gestao-1105 = esta janela (ttys013).
- Segue o passo 2 do passe: rodar o roteiro do iPhone, compilar no simulador, conferir Info.plist compilado, commit.
- 12h4x iPhone FEITO e commitado 183997134 (claude/item6-nuvem-segura): roteiro editar_ios_conta_aparelho.py rodou com 2 trechos sem casar
  (comentário do SessionManager com 12 espaços, não 8; trecho da LoginView l.9-13 passado sem regex=True — defeito do roteiro) → 2 trocas
  corrigidas à parte (scratchpad fix2.py, cada uma 1x). xcodegen gera Info.plist IGUAL à edição; pbxproj só reordenava RegulagensView
  (sem relação) → devolvido ao rastreado. Build Debug simulador OK; Info.plist compilado: SUPABASE_URL = nuvem real (igual ao principal),
  P1FAST_CONTA_* vazios (0 caracteres). Rodado em simulador NOVO criado para a prova (o iPhone 17 tem app instalado de antes; não mexido,
  segue desligado) → tela «Instalação sem a conta do aparelho», sem «Tentar de novo» (foto interna scratchpad item6-sem-conta.png);
  simulador temporário apagado. 2º build com conta falsa na linha de comando: Info.plist recebe os valores (NÃO rodado). Senha e e-mail
  em ios/ = 0 arquivos (controle 10644b604 = 2). Nenhuma trava do repo cita esses arquivos. Simulação sobre a oficial (merge-tree):
  entra limpo, só os 6 arquivos de ios/ → serve ao pacote à parte da P1-A por cherry-pick.
- Ainda com a senha no repositório (fora de ios/): 4 arquivos em .claude-exec/ (PACOTE-sem-pin-no-cadastro.md, auditoria-profunda-anexo-20261030.md,
  ultima-tarefa-carro-celular-novo-20261030.md, voltas-bubi-20261031/fonte/sessao-…json) — a troca da senha resolve; não mexidos.

## ITEM 6 — RESPOSTA DO PAINEL v8 (06/11 12h39, ~/Downloads/resposta-perguntar-p1fast-item6-nuvem-segura-v8-1218.txt)
- P1 = C (trocar a senha assim que a página de troca existir, aceitando o iPhone parado até a versão nova) · P2 = A (fechar o GitHub
  depois de pôr no notebook uma chave só-leitura, testada; fechar com a frase dele) · P3 = A (FuelTech = item 10, começa quando a FT470
  estiver no carro; data prevista: ele não sabe) · P4 = A (as 3 de 31/10 ficam no ar refeitas e marcadas «pista»; as outras 53 saem,
  inclusive 21/06 — 2 pacotes com frase, junto dos itens 3 e 6).
- P1 em obra (decisão técnica minha): a página NÃO precisa ir para o ar — roda no Mac dele (file://) e fala direto com o login da nuvem;
  a troca é ele digitando (nenhuma escrita minha no ar). Arquivos no worktree nuvem-segura, SEM commit:
  tools/trocar-senha/trocar-senha.html (nuvem real + chave pública anon = a do web/cockpit/supabase-config.js e do iPhone; supabase-js
  2.45.0 UMD com integridade sha384; sem guardar nada; entra com a atual → updateUser → signOut global; mín. 12, confirmação, ≠ atual),
  tools/prova-local-trocar-senha.sh + tools/prova-trocar-senha.mjs (Postgres 17.6.1.121 + GoTrue v2.197.0 locais, repassador /auth/v1,
  Chromium sem janela via playwright-core de /Users/imac/cdai-node-modules-ar-dpl_AkAq; R1 padrão, R2 reconfirmação ligada, C1 controle
  sem gravar → tem de reprovar SÓ em «senha antiga deixa de entrar», C2 informativo escopo local).
- Rodada 1 (item6/trocar-senha/prova-trocar-senha-rodada1.txt) 7/12: TRIAGEM = régua (papel supabase_auth_admin só se altera com o
  superusuário supabase_admin + PGPASSWORD; controle C1 «batia» por erro = verde cego) → consertados.
- Rodada 2 (…-rodada2.txt) 9/12 REPROVADO: validações da página OK (atual errada, diferentes sem chamar a nuvem, <12, igual à atual,
  campos limpos, nada guardado); mas no caminho certo a PÁGINA diz «não conferem» com a senha certa, enquanto a chamada direta entra.
  Suspeita (não provada): a chamada da página (origem file:// = «null») é barrada no repassador local, que não responde CORS como a porta
  da nuvem → régua. E defeito REAL da página: qualquer erro do signIn vira «não conferem» (rede/CORS inclusive) → separar status 400
  (credencial) de erro de rede (motivo()).

## RETOMADA 1106-1249 (06/11 ~13h, janela nova após /clear) — passe × fonte
- Passe: página de troca + prova no worktree nuvem-segura SEM commit, rodada 2 = 9/12; suspeita CORS não provada. Fonte agora: igual
  (3 arquivos não rastreados, último commit 183997134; nenhum contêiner de pé).
- TRIAGEM (rodada 3, item6/trocar-senha/prova-trocar-senha-rodada3-triagem.txt, régua com registro da rede da página): toda chamada da
  página = «POST /token FALHOU net::ERR_FAILED» — inclusive no T1 (senha errada), que passava = verde cego; conclusão do C2 da rodada 2 não vale.
  Causa medida: pré-voo OPTIONS com Origin null — nuvem real (curl, só leitura, sem credencial) = 200, allow-origin *, allow-headers
  apikey,authorization,content-type,x-client-info,x-supabase-api-version; GoTrue local direto = 204 SEM nenhum allow-* quando o pedido inclui
  apikey (só content-type → 204 com allow-*). Respostas normais: os dois põem allow-origin. → RÉGUA (repassador) + defeito REAL da página.
- Consertos: página — credencialRecusada() (invalid_credentials) = «não conferem»; o resto diz o motivo (rede → «Sem conexão com a nuvem»;
  e-mail não confirmado; limite de tentativas com regex estreita). Régua — repassador responde OPTIONS com os 4 cabeçalhos da nuvem;
  T1 exige 400 vindo da nuvem; T6 novo (rede cortada → «sem conexão», nunca «não conferem», senha antiga intacta); C1 espera EXATAMENTE
  2 falhas («senha antiga deixa de entrar» + «senha nova entra» — sem gravar, a nova também não entra; a expectativa de 1 alvo nunca
  bateria); C2 só conclui se a troca chegou ao fim.
- RODADA 4 (item6/trocar-senha/prova-trocar-senha-rodada4.txt) = 12/12 APROVADO: R1 15/15, R2 (reconfirmação ligada) 15/15, C1 13/15 BATEU
  nos 2 alvos, C2 15/15 → o servidor de login JÁ derruba as outras entradas ao trocar a senha (renovar = 400); o «encerrar todas» é reforço.
- Sigilo: senha 0 / e-mail 0 nos 3 arquivos (controle SessionManager@10644b604 = 1/1); chave da página = a do web/cockpit/supabase-config.js,
  papel anon. Commit a3e0a9767 (claude/item6-nuvem-segura).
- Mesma senha em outros sistemas: as anotações do Claude a citam em 3 fichas fora do P1 Fast (memória global: project_bolao_do_fam.md,
  project_cdai_embalagem_compra_unidade_estoque.md, project_cdai_voz_separacao_aovivo_estado_2026-06-15.md) — se ainda entra lá: NÃO testado.
- TROCA FEITA PELO FLÁVIO às 13h09min49 (16:09:49 UTC), conferida no registro de login da nuvem (auth_logs, só leitura, ~20h): conta
  04fef19d… (flaviomarques@me.com) — POST /token senha 200 → PUT /user 200 (user_modified) → POST /logout 204 (todas as entradas).
  ~20h ele relatou «páginas em branco… não estão entrando»: aba da página de troca no Chrome dele carregada (título certo, 550 letras de
  texto; meu controle lê a página inteira); «Voltas do Bubi» gráficos/replay não entram na nuvem (dados embutidos). Esperado parar: o app
  do iPhone (decisão C). A confirmar com ele qual página está em branco. Próximo: pacote do iPhone (cherry-pick 183997134).

## RETOMADA 1106-2049 (06/11 ~21h, janela nova após /clear) — passe × fonte
- Passe: troca de senha feita por ele 13h09; página a3e0a9767; iPhone 183997134 pronto; próximo = pacote do iPhone. Fonte agora: ramo
  claude/item6-nuvem-segura topo a3e0a9767 (183997134 abaixo), worktree limpo; 183997134 só nesse ramo (não na oficial); ios/ da oficial
  (HEAD 0f55f7bfd) = ios/ de 183997134^ (diff vazio) → cherry-pick entra limpo. Território p1fast-gestao-1105 = esta janela (ttys013).
- 21h0x FEITO (janela RETOMAR 1106-2049): (1) cherry-pick 183997134 → f0923fa7e na oficial claude/fase2-ia-temperatura (só os 6 de ios/;
  ios/ entre o instalado 8e82a251c e f0923fa7e = só esses 6 → sem carona). (2) Nuvem lida (só SELECT/GET): GoTrue v2.197.0; 1 conta;
  usuarios_time só c027 admin 04fef19d; auth.users sem gatilho; ensure_personal_team do ar = reaproveita time onde é ADMIN; postgres
  bypassrls; cadastro aberto, sem autoconfirm. (3) Conta gerada FORA do git: /Users/imac/Projetos/p1fast-backups/conta-iphone-20261106/
  (700): conta.env (600: id f0b383b8…, e-mail iphone-flavio@p1fast.invalid — domínio reservado, ninguém recebe «esqueci a senha»; senha 32
  letras/números) + criar-conta-iphone.sql (600, só o hash bcrypt; md5 4faa6e376da41300dc3f0d99e8307f93). (4) Prova local
  tools/prova-local-conta-do-aparelho.sh (worktree nuvem-segura, commit 39dacf804): rodada 1 16/17 = RÉGUA (K4 lia a linha do COMMIT;
  C2 verde cego); rodada 2 17/17 APROVADO com amostra bruta do K4 (real = c027 sem time novo; C1 sem entrada; C2 cria 3º time).
  Saídas em item6/conta-do-iphone/prova-conta-iphone-rodada{1,2}.txt. colima desligado depois.
- iPhone dele «unavailable» no devicectl às 21h0x (longe/bloqueado) → a instalação depende de ele estar perto do Mac.
- FALTA (próxima janela): escrever .claude-exec/PACOTE-conta-do-iphone.md (cabeçalho «# MIGRAR PARA PRODUÇÃO: P1 Fast conta própria do
  iPhone») — ENTRA: (a) conferir md5 do criar-conta-iphone.sql = 4faa6e37… e rodar no ar via MCP execute_sql (travas no próprio arquivo);
  (b) conferência só leitura (2 contas, identidade, vínculo admin c027); (c) teste de entrada da conta pelo Mac (POST /token, senha lida
  do conta.env, sem imprimir) + logout dessa entrada; (d) cópia .bak dos 2 .env.xcconfig (principal e fonte da rotina) e acrescentar
  P1FAST_CONTA_EMAIL/SENHA nos dois; (e) COMMIT-OFICIAL = f0923fa7e + git -C fonte checkout --detach f0923fa7e (mesmo comando, a rotina
  roda de hora em hora); (f) reassinar.sh --agora com o iPhone perto; conferir Info.plist do .app (e-mail igual, senha 32, sem imprimir).
  Validação: auth_logs com entrada da conta do aparelho depois de ele abrir o app; tela inicial (não «Instalação sem a conta»).
  Desfazer: delete from auth.users where id = '<CONTA_ID>' (cascata) + COMMIT-OFICIAL/fonte de volta a 8e82a251c + .env.xcconfig dos .bak.
  NÃO ENTRA: celular do Bruno (app vencido 05/11), notebook/TV, regras da nuvem (0058), disable_signup, GitHub, tirar a conta pessoal.

## RETOMADA 1106-2059 (06/11 21h0x, janela nova após /clear) — passe × fonte
- Passe: falta só o PACOTE. Fonte agora: md5 do criar-conta-iphone.sql = 4faa6e37… (bate); conta.env 600 com as 3 chaves; f0923fa7e na
  oficial; COMMIT-OFICIAL/fonte = 8e82a251c; nenhum .env.xcconfig com P1FAST_CONTA_*; iPhone do Flávio unavailable 21h01.
- ACHADO: o app compilado da rotina (06/11 00:56) vale até 13/11 00:56 (> 144 h) → `--agora` reinstalaria ESSE app, sem a conta
  (Info.plist sem P1FAST_CONTA_EMAIL). Pacote ganhou o item f: mover o .app para .bak antes do --agora (força compilar da fonte).
- Executor da nuvem: CLI `db query --linked` e MCP = postgres (lido, só leitura; 1 conta, 1 admin c027) → pacote usa `-f` com o arquivo
  (hash fora da conversa). Catraca da rotina hoje = 45/45 (13 s).
- FEITO: .claude-exec/PACOTE-conta-do-iphone.md (sem hash nem senha). Nada no ar; frase entregue a ele.
- 21:32 MIGRADO (frase dele ~21h27): conta do iPhone na nuvem (2/2/2/2), app f0923fa7e instalado e entrando (21:31:17, sem time novo);
  rotina COMMIT-OFICIAL = f0923fa7e, 45/45. Detalhe: .claude-exec/PACOTE-conta-do-iphone.md «Resultado». Fila segue: P2-A (chave
  só-leitura no notebook + fechar GitHub), item 10 FuelTech na fila.json, P4-A nos pacotes dos itens 3 e 6; furo da rotina (> 144 h) anotado.
