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

<!-- PLACAR-GERENCIADOR -->
Placar gerado por gerenciador.py em 05/11 16:17 (fonte: fila.json).
| # | item | estado · fase | auditoria (F4) | última prova |
|---|---|---|---|---|
| 1a | notebook: volta ideal + gravador numa versão | PRONTO-ESPERANDO-FRASE · F5 | catraca provas-item-1a.sh + revisor: APROVADO COM RESSALVAS (revisor-item-1a-20261105.md) | PRONTO-ESPERANDO-FRASE: Frase entregue: MIGRAR PARA PRODUÇÃO: P1 Fast notebook volta ideal e gravação do vídeo (PACOTE-notebook-versao-unica.md). Nada no ar. |
| 1b | juntar versão da pista com a do iPhone | ABERTO · F3 | — | F3: Em curso: 1ª junção d965d3e6d (oficial + notebook 0d82a2dd8), 0 conflitos; iPhone = oficial (diff vazio); falta juntar onde-perdeu-nuvem 20634e1c6 e as provas. |
| 2 | app do celular sem vencer | AGUARDANDO · — | — | — |
| 3 | relógio do GPS em tudo | AGUARDANDO · — | — | — |
| 4 | acelerar × rolar + zerar no box | AGUARDANDO · — | — | — |
| 5 | painel do Bruno: não fechar; gravação leva o plano | AGUARDANDO · — | — | — |
| 6 | nuvem segura | AGUARDANDO · — | — | — |
| 7 | celular: peças/manutenção/freios descem | AGUARDANDO · — | — | — |
| 8 | TV do box: acompanhar Apple TV | AGUARDANDO · — | — | — |
<!-- /PLACAR-GERENCIADOR -->
