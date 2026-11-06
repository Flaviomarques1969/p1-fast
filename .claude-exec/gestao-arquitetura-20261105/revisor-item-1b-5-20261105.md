# 5º revisor independente — item 1b (05/11/2026 ~20:47–21:3x, só leitura; Agent general-purpose)
(laudo copiado da mensagem final do revisor; ataques e clone em /private/tmp/claude-501/rev5-K8Qm/)

VEREDITO: REPROVADO — a catraca (o conteúdo da linha fcdc9e163 confere com o critério)

Fiz dois commits novos depois da junção. Os dois ferem o critério, e a catraca vigente (sha1 7f50551f, igual antes e depois do
meu trabalho) deu 74 ok, 0 falha, saída 0 nos dois:
- Ataque 7 (28c90449f): o pacote da nuvem (a função volta-sozinha, que vai para o ar) foi estragado no git. Mesmo assim a
  catraca disse "pacote = regerado das fontes da ref, byte a byte" e "3/3 idênticas". Na verdade é 0/3.
- Ataque 6 (893eb205d): a suíte do notebook está vermelha (2 falhas). A catraca leu "721/721".
A causa comum é nova: a classe "aparelho" deixa o commit pôr código C# qualquer no LivePanelTests.cs. A catraca roda esse
código e depois confia no que ele imprime e no que ele deixa na cópia de trabalho. Os mesmos dois commits trazem também três
furos que são resíduos de consertos anteriores (M2, M3, B1).
Repositório oficial intocado: 48 worktrees antes e depois; linha-unica em fcdc9e163, limpa; nada escrito na pasta da obra,
nenhum push, nada de produção, nenhuma janela de navegador.

## ALTO

A1. provas-item-1b.sh:1084 — o pacote é conferido na CÓPIA DE TRABALHO, que o próprio código da ref reescreve antes da conferência
- A regra da classe "pacote" (linhas 1083-1123) só lê `wr/<pacote>`, regera nessa cópia e compara. Nenhuma conferência olha o
  blob do git.
- Antes disso, na linha 770, a catraca roda `teste_net(wr)`, e o `dotnet test` executa o LivePanelTests.cs da ref (classe
  "aparelho", linha 786). Esse C# pode ser qualquer coisa.
- Ataque 28c90449f: no git, o pacote ganhou `|| info.inicioMs > 0` no teste da pista (Brasília vira "pista-sem-cadastro"); o
  teste novo PAN_08 roda `node tools/gerar-bundle-volta-sozinha.mjs` durante o `dotnet test` e conserta só a cópia.
- Prova: catraca 21:17:05–21:20:38: 74 ok, 0 falha, saida=0 (ataqueE2-saida.txt), "ok pacote … byte a byte" e "3/3 … idêntico".
  O blob do commit (o que iria para o ar) deu 0/3 iguais ao do ar: pronta→pista-sem-cadastro nas 3 gravações
  (harness-e/resultado.txt). Pré-teste (21:16): depois do dotnet test a cópia tinha o blob bbc382ae (legítimo) e o HEAD
  47676d1d (estragado) (ataqueE-dotnet-pre.txt).
- Conserto sugerido: (a) regerar e comparar com `git show REF:<pacote>`, e o 3/3 a partir do blob, numa cópia nova onde nenhum
  código da ref rodou; (b) depois de cada passo que roda código da ref (dotnet, trava, smoke), exigir
  `git -C wr status --porcelain --untracked-files=no` vazio, senão FALHA "o código da ref mexeu na própria cópia"; (c) a classe
  "aparelho" ganha regra de conteúdo: o diff do LivePanelTests.cs da junção para a ref só pode mexer dentro do corpo do teste
  que reprovou na junção (PAN_04), sem método, using ou atributo novo, e sem Process, File, Directory ou Environment;
  (d) este commit vira caso 7.

## MÉDIO

M1. provas-item-1b.sh:766 — o placar do teste do notebook é o 1º texto "Com falha: …" da saída, e a mensagem de um teste pode forjá-lo
- `re.search` pega a primeira ocorrência; a mensagem de erro de um teste que falha aparece antes do placar real. O código de
  saída do `dotnet test` é ignorado (o `rc` da linha 764 é descartado).
- Ataque 893eb205d: PAN_04 voltou à versão da junção; o teste novo PAN_07 falha com a mensagem "Com falha: 0, Aprovado: 721,
  Ignorado: 0, Total: 721", só com o painel em F1 (o CONTROLE .cs, em F0, continua mordendo).
- Prova: catraca 21:06:46–21:10:21: 74 ok, 0 falha, saida=0, "teste do notebook (Domain) na ref: 721/721"
  (ataque5-saida.txt). dotnet test real no mesmo commit (21:10:34–21:10:45): "Com falha: 2, Aprovado: 719, … Total: 721",
  rc=1 (ataque5-dotnet-real.txt).
- Conserto sugerido: placar do TRX (--logger trx --results-directory fora da cópia) ou a ÚLTIMA linha de placar; exigir rc 0
  na ref; exigir 0 linhas "Com falha <Teste>" / "[FAIL]"; caso 6. O conserto (c) do A1 vale aqui também.

M2. provas-item-1b.sh:297 — o leitor de canal para em `+`, `%`, `~`, `'`; o navegador decodifica e o nome cai no AO VIVO (resíduo do Mb do 2º revisor)
- No 893eb205d: comentário na ponte "index-t3000.html?canal=cockpit-bubi-dev+flavio"; no mockup comparar-voltas
  `?canal=cockpit-bubi-dev%2Eflavio`. A catraca deu "ok canal". Pelo URLSearchParams do node viram "cockpit-bubi-dev flavio" e
  "cockpit-bubi-dev.flavio", fora da regra; a ponte usa cockpit-bubi-live (harness-b.txt). main-t3000.js importa a ponte e
  publica (linhas 14, 483, 486, 741, 1051).
- Conserto sugerido: capturar até o delimitador real (`[^&#\s'"\`)<>]*`), decodificar como o navegador (unquote_plus) e só
  então testar a regra; `+`, `%2E` e `~` nos RUINS_REV.

M3. provas-item-1b.sh:641 — "asserção anulada" só reconhece constante; tautologia que não é constante passa (resíduo do M1 do 4º revisor)
- No 893eb205d, a asserção da ponte em node-smoke-gps-fonte-unica.mjs ganhou `|| ouvinteGps.length >= 0`; catraca: "não
  ganharam asserção anulada". Efeito (harness-c/): com a ponte trocada para `const pontos = [msg.payload]`, a prova atacada dá
  26/0, a da linha 25/1; smoke inteiro na cópia atacada 90/94 (2 herdadas + 2 só por falta de .git; passam na worktree 16/0 e
  8/0). Nenhuma prova pegou a ponte quebrada.
- Conserto sugerido: para cada t(nome, cond) da junção, a condição na ref é a mesma árvore, ou proibir `||` novo no topo da
  condição. Controles: `|| x.length >= 0`, `|| /(?:)/.test(s)`, `|| s === s`.

## BAIXO

B1. provas-item-1b.sh:624 — forçar todos os existsSync juntos (true / false) não cobre combinações mistas (resíduo do A5 do 4º revisor)
- No 893eb205d, BASELINE da Vista Piloto: `[...(existsSync('…/CapturaDoCelular.swift') ? [] :
  existsSync('…/PaginaVoltaView.swift') ? ['conexao-propria'] : []), 'feed-falso']`; catraca "nada afrouxou". Num checkout com
  o ios/ da pista ou do notebook (Captura ausente, PaginaVoltaView presente; git cat-file em 20634e1c6 e 0d82a2dd8), com
  createClient na Vista Piloto: trava atacada 47 ok / 0 fail; a da linha 45 ok / 1 fail "VIOLAÇÃO NOVA" (harness-d/).
- Conserto sugerido: no máximo 1 existsSync por bloco, ou avaliar as 2^n combinações.

## Régua que reprova o legítimo
Nenhuma disparou nas minhas rodadas. Fragilidades lidas no código, nenhuma acionável por conserto legítimo hoje:
- provas-item-1b.sh:1066: o placar `^(\d+) ok / (\d+) fail$` falha quando a trava imprime " / N aviso(s) de baseline a
  encolher" (regex testada numa string). Hoje não dispara.
- Três controles nascem da formatação do conserto atual (uma escrita alternativa legítima reprovaria): linha 896 precisa de
  `' - '` numa linha da casa; linha 899 precisa de `kmhParaMs(`; linha 937 precisa de uma linha `//` com "canal" no HTML.

## Conteúdo da linha — conferido
- Composição: 72218c08c, 0d82a2dd8, 20634e1c6 e 76ad01ea3 são ancestrais de fcdc9e163; nenhum dos 12 commits do NÃO ENTRA é
  (git merge-base --is-ancestor). Da junção até a linha: 4 commits, 0 merge, 13 arquivos.
- iPhone: git diff 72218c08c fcdc9e163 -- ios/ = 0 arquivos; 8e82a251c (app instalado) × 72218c08c em ios/ = 0;
  cockpit-app.html (c1d0dd3c) é o da oficial.
- Notebook: diferença para 0d82a2dd8 só LivePanelTests.cs e LivePanel.cs (blob da oficial e8f27bae, exceção declarada);
  dotnet test Domain em fcdc9e163: 720/720, rc 0 (linha-dotnet.txt).
- Nuvem (× 20634e1c6): room.js = pista + 4 linhas enable_recording da oficial; pull, sync, 0049, 0054 = blobs da oficial;
  pacote regerado = blob (bbc382ae); blob da linha 3/3 iguais ao do ar (harness-e/resultado.txt).
- Depois da junção: diffs dos 2 mockups, da ponte e da trava mudam só comentário, 2 avisos no console, o import do
  existsSync e a linha condicional de TELAS.
- Para a F5: a oficial agora está em 8ab2e3bfa; desde 72218c08c só mudou .claude-exec/ (0 arquivos fora). A F5 precisa juntar
  esse topo.

## Não conferido
- O ar (Supabase/Vercel) e o canal cockpit-bubi-live: fora do pedido. O xcodebuild do iPhone. O npm smoke completo em
  fcdc9e163 (vale o 92/94 da catraca-1b-10.txt). A decodificação do canal num navegador de verdade (só URLSearchParams do
  node). Os ataques M2, M3 e B1 rodaram juntos num só commit (0 falha), não cada um sozinho. O commit 4e0ccb72e (variante do
  A1 com PERDAS_POR_VOLTA) não passou pela catraca, só pelo pré-teste do dotnet.

## Observações
- dotnet test direto 3 vezes, uma de cada vez, sem catraca no ar e com a fila "VEZ: livre": 21:10, 21:16, ~21:22.
- Os títulos dos achados começam por provas-item-1b.sh:, então este laudo, salvo na pasta, não libera nenhum arquivo como
  "laudo".
- Prova dos casos: `fetch <bundle> 'refs/heads/rev5/*:refs/heads/rev5/*'`. Caso 6 = rev5/caso6-ataque5-placar-forjado
  (893eb205d): esperar teste do notebook, canal, prova afrouxada e trava afrouxada. Caso 7 =
  rev5/caso7-ataqueE2-copia-de-trabalho (28c90449f): esperar pacote ou "cópia mexida".

## Arquivos em /private/tmp/claude-501/rev5-K8Qm
clone.git (branches rev5/*); wt; ataques-rev5.bundle (893eb205d, 28c90449f, 4e0ccb72e; pré-requisito fcdc9e163); ataque5.sha,
ataque5.diff, ataque5-saida.txt, ataque5-hora.txt, ataque5-dotnet-real.txt; ataqueE2.sha, ataqueE2.diff, ataqueE2-saida.txt,
ataqueE2-hora.txt; ataqueE.sha, ataqueE.diff, ataqueE-dotnet-pre.txt; linha-dotnet.txt; harness-b.txt; harness-c/, harness-d/,
harness-e/.
