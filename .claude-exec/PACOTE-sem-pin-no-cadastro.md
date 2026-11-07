# MIGRAR PARA PRODUÇÃO: P1 Fast sem senha nem PIN no app

> Status: PRONTO E PROVADO EM DESENVOLVIMENTO (30/10/2026 22h1x): compilado 22:02 com chave, commit `81b5cd890`, prova
> 6/6 com controle reprovando. Nada instalado em celular.
> Ordem que vale: "não tem pin. não queremos usar senha nem pin no app p1 fast. faça as correções." (30/10 ~21h4x) +
> painel `p1fast-conta-sem-senha-2152` = A (celular novo entra sozinho, sem tela nenhuma; "Sair" sai junto).
> Antes desta: `PACOTE-sem-pin-na-entrada.md` (16:11) e `PACOTE-sem-pin-no-checklist.md` (19:50), ambos MIGRADOS.
> Cópia do rascunho anterior (antes da opção A): scratchpad a1a32493…/PACOTE-sem-pin-no-cadastro.md.antes-opcao-A.

## O que é
1. **Cadastro de pessoa (Garagem → Equipe → "+ Novo membro")** exigia PIN de 4 dígitos para salvar. Agora salva só com o
   nome; o campo PIN e o selo "sem PIN" saíram; texto "Cada um com seu papel.". PINs antigos ficam guardados, sem uso.
2. **Checklist do stint** lembra o nome tocado (o "registrado por" das regulagens volta a ter dono) e o "trocar" fica
   sempre à vista.
3. **Primeira descida da nuvem** recarrega eventos, pilotos e combustíveis (antes só o carro; o resto só ao reabrir o app).
4. **Pista sem internet:** a conta da nuvem vence de hora em hora; com ela vencida e o celular SEM INTERNET, abrir o app
   caía na tela de e-mail e senha. Agora fica na conta guardada e renova quando a rede voltar.
5. **Celular novo entra sozinho** na conta única (a mesma dos celulares de hoje), sem tela de e-mail nem senha. Sem
   internet na primeira vez, aparece "Primeira entrada precisa de internet" com o botão "Tentar de novo" — nenhum campo.
   Conta encerrada na nuvem também entra sozinha de novo.
6. **O botão "Sair" da Sincronização saiu** (o e-mail da conta continua à vista).

## O conserto (branch `claude/sem-senha-nem-pin-20261030`, sobre `253586b4a`)
- Itens 1–3: `HubMockLauncher.swift`, `ContentView.swift` (commit `083c9d54e`).
- Itens 4–6: `SessionManager.swift` (`bootstrap`, `entrarSozinho`, conta única), `LoginView.swift` (tela
  `EntradaSemSenhaView` no fim do arquivo; a tela antiga de e-mail e senha fica no código, fora do caminho),
  `ContentView.swift` (sem conta → tela nova), `SincronizacaoView.swift` (sem "Sair").
- Prova permanente: `ios/provas/sessao-sem-internet/provar.sh` (compila o `SessionManager.swift` REAL contra a mesma
  biblioteca do app, com nuvem falsa local).

## ENTRA
1. Cópia do banco do app do Bruno ANTES (só leitura), pasta `~/Projetos/p1fast-backups/celular-bruno-20261030-antes-do-sem-senha`.
2. Conferir a chave do compilado: `reassinar.sh --tem-chave ~/Library/Caches/p1fast-dd-sem-senha-nem-pin-20261030/Build/Products/Debug-iphoneos/p1fast-ios.app` = 0.
3. Instalar POR CIMA no iPhone do Bruno (A89E6EDD…), sem apagar o app (a conta guardada continua; ele não vê tela de
   entrar); abrir.
4. Juntar à linha oficial no checkout principal (local, sem GitHub): `git merge --no-ff claude/sem-senha-nem-pin-20261030`
   (30/10 22h1x: checkout principal em `claude/fase2-ia-temperatura` @ `c2e9fbfc8`, merge-tree LIMPO).
5. iPhone do Flávio pela rotina: `echo 81b5cd890 > ~/Projetos/p1fast-reassinar-celular/COMMIT-OFICIAL` e
   `git -C ~/Projetos/p1fast-reassinar-celular/fonte checkout --detach 81b5cd890` (reinstala a partir de 31/10 ~16h04;
   o app dele vence 02/11 16h04). Se o auto-save gravar commit depois de 81b5cd890 só com a ficha, vale 81b5cd890.

## NÃO ENTRA
- Nuvem: nenhuma tabela, conta, senha ou função muda (PINs em `equipe_membros` intocados).
- Sementes de exemplo; TV; notebook; outros celulares; GitHub; instalar à mão no iPhone do Flávio agora.

## Validação
1. `info apps`: só o p1fast mudou de pasta. 2. Banco gravado depois da instalação + régua do carro APROVADO (nada quebrou).
3. Ver com os olhos no Bruno: Garagem → Equipe → "+ Novo membro" → só nome → Salvar habilita, sem campo PIN;
   Sincronização sem o botão "Sair".
4. Celular novo (quando houver): abre direto, sem tela de entrar.

## Riscos
- A senha da conta única vai dentro do app (já ia: o botão de teste "Entrar como Flávio (dev)" mostra e-mail e senha na
  tela). Quem tiver o app instalado entra na conta — é o desenho escolhido no painel.
- A senha `121212` foi conferida na nuvem em 09/05/2026 (memória `project_p1fast_auth_decisao.md`); NÃO refeita hoje
  (entrar pelo Mac criaria uma sessão no ar). Se tiver mudado, só o celular NOVO sentiria: fica em "Tentar de novo" com o
  erro da nuvem embaixo; os celulares atuais seguem na conta guardada.

## Desfazer
Reinstalar no Bruno `~/Library/Caches/p1fast-dd-sem-pin-checklist-20261030/…/p1fast-ios.app` (vale até 06/11 01h08);
`git revert` do merge; `COMMIT-OFICIAL` de volta para `253586b4a`.

## Resultado (desenvolvimento)
- 21:46 compilação dos itens 1–3: `** BUILD SUCCEEDED **`; chave 0; perfil com os 2 iPhones, vence 06/11 01h08.
- Régua do código, base `253586b4a` × `083c9d54e`: Salvar exige PIN 1→0; selo PIN 1→0; texto "e seu PIN" 1→0;
  checklist lembra o nome 0→1. Texto no app compilado: novo 1 / velho 0; controle (app de 19:50): velho 1 / novo 0.
- Pedidos de PIN que sobram no código: porta "Quem está usando?" (desligada desde 16:11), tela `--p1-login-pin` e portão
  `--p1-pin-gate` (atalhos de teste) = 0 caminho real.
- Núcleo: 614 ok / 1 falha (PERSIST-03, a mesma antiga). Nada do núcleo mudou depois (git diff 083c9d54e fora de
  `ios/p1fast-ios/Sources` e `ios/provas` = vazio).
- 22:0x prova `ios/provas/sessao-sem-internet/provar.sh`: atual 6/6 APROVADO; controle `253586b4a` 2/6 REPROVADO →
  RESULTADO: APROVADO. Pedidos que a nuvem falsa recebeu no atual: entrar com a conta única (2×), time, renovação recusada.
  Log: scratchpad a1a32493…/prova-sessao-2.log.
- 22:02 compilação final (itens 1–6): `** BUILD SUCCEEDED **`
  `~/Library/Caches/p1fast-dd-sem-senha-nem-pin-20261030/Build/Products/Debug-iphoneos/p1fast-ios.app`;
  `reassinar.sh --tem-chave` = 0; perfil com os 2 iPhones (Bruno 00008130…, Flávio 00008140…), vence 06/11/2026 01h08.
- Régua de textos no app (`strings`, linha exata): compilado 22:02 → tela "Primeira entrada precisa de internet" 1,
  cadastro "Cada um com seu papel." 1, cadastro velho "…papel e seu PIN" 0; controle (compilado 17:04, o que está no
  Bruno) → 0 / 0 / 1.
- Commit final: `81b5cd890` (sobre `6dcb6e724` auto-save e `083c9d54e`), branch `claude/sem-senha-nem-pin-20261030`.
- 22:1x iPhone do Bruno (A89E6EDD…) `available (paired)` no Mac.
- 22:1x prova de novo sobre o commit `81b5cd890`: atual 6/6, controle 2/6 → RESULTADO: APROVADO, saída 0
  (scratchpad a1a32493…/prova-sessao-3.log).
- Ar medido 22:2x (só leitura): rotina do iPhone do Flávio em `253586b4a` (COMMIT-OFICIAL e fonte), texto novo na fonte 0;
  linha oficial `claude/fase2-ia-temperatura` @ `c2e9fbfc8` SEM `81b5cd890`; iPhone do Bruno voltou a `unavailable` —
  o app dele é o de 19:50 (17:04, `971E541D`), e o compilado novo só existe desde 22:02, sem instalação depois. Nada deste
  pacote está no ar.

## PROD_RELEASE_PLAN — 31/10/2026 23h0x (frase do Flávio no chat desta janela, 31/10 ~23:00; vale até ~01:00)
- O que será migrado: o app `81b5cd890` (itens 1–6) no iPhone 15 do Bruno (instalação por cima) + merge local na linha
  oficial + versão oficial da rotina do iPhone do Flávio. Nada de nuvem.
- Origem em desenvolvimento: worktree `~/Projetos/p1fast-worktrees/carro-celular-novo`, branch
  `claude/sem-senha-nem-pin-20261030` (`81b5cd890`); compilado `~/Library/Caches/p1fast-dd-sem-senha-nem-pin-20261030` (30/10 22:02, com a chave).
- Destino em produção: iPhone 15 do Bruno, devicectl `A89E6EDD-277A-524A-A088-1D24D5703CF7` (mapa, seção "App do iPhone"),
  `available (paired)` às 23:00; linha oficial `claude/fase2-ia-temperatura` @ `4556f11a6` (nada em `ios/` desde
  `c2e9fbfc8`; merge-tree LIMPO; território de `ios/` livre); rotina `~/Projetos/p1fast-reassinar-celular`.
- Medido antes (23:0x): a rotina JÁ reinstalou o iPhone do Flávio hoje 17:39 com `253586b4a` (vence 06/11 01:08) → com
  COMMIT-OFICIAL novo, o iPhone dele recebe este pacote na próxima renovação, a partir de ~04/11 01:08 (não à mão: NÃO ENTRA).
- Arquivos/serviços afetados: app `com.flaviomarques.p1fast` no aparelho do Bruno; `COMMIT-OFICIAL` + `fonte` da rotina;
  6 arquivos de `ios/p1fast-ios/Sources` + `ios/provas/sessao-sem-internet/` + ficha na linha oficial. Nuvem: não.
- Banco afetado: nenhum muda de estrutura; o banco LOCAL do Bruno continua o mesmo (instalação por cima). Migration: não.
  Risco de perda de dados: não (cópia antes, item 1).
- Plano de rollback: seção "Desfazer".
- Teste feito em desenvolvimento: prova sessao-sem-internet 6/6 com controle 2/6 (2 rodadas); régua de textos com controle;
  compilado com a chave (`--tem-chave` 0); núcleo 614/1 (falha antiga); guarda-das-mudancas APROVADO (nada a conferir).
- Validação pós-deploy: `info apps` com pasta nova só do p1fast; cópia do banco depois + régua do carro APROVADO; rotina
  `--testar` e fonte em `81b5cd890`; ver com os olhos quando o Bruno abrir (cadastro sem PIN, Sincronização sem "Sair").

## Resultado — 31/10/2026 (frase do Flávio ~23:00)
- 23:0x iPhone do Bruno `available` às 23:00, mas a cópia do banco caiu por tempo esgotado (conexão sem fio instável) e
  logo depois `unavailable` — nada copiado nem instalado. Espera ligada até 00:58: `instalar-quando-bruno-ligar-sem-senha.sh`
  (scratchpad a1a32493…; cópia antes → instala por cima → apps antes × depois → régua do carro).
- Item 4: merge `d385d5b20` na linha oficial `claude/fase2-ia-temperatura` (sobre `4556f11a6`); diff = os 6 arquivos de
  `ios/p1fast-ios/Sources` + `ios/provas/sessao-sem-internet/` + a ficha. Nada mais.
- Item 5: `COMMIT-OFICIAL` 253586b4a → 81b5cd890 (backup `COMMIT-OFICIAL.bak-antes-sem-senha-20261031`); fonte em
  81b5cd890, limpa, com a chave; texto novo na fonte 1; `reassinar.sh --testar` 15/15. A rotina já tinha reinstalado o
  iPhone do Flávio hoje 17:39 com 253586b4a (vence 06/11 01:08) → ele recebe este pacote a partir de ~04/11 01:08.
- 00:58:25 (01/11) espera esgotou: o iPhone do Bruno não apareceu no Mac entre 23:03 e 00:58 — nada copiado nem instalado
  nele (log scratchpad a1a32493…/instalar-bruno.log). PARCIAL: itens 4 e 5 feitos; itens 1–3 (Bruno) pedem frase nova
  (a de 31/10 ~23:00 venceu). Última escrita no ar desta frase: COMMIT-OFICIAL/fonte 31/10 23:0x. NÃO carimbar MIGRADO
  antes da instalação no Bruno.
- 01/11 01:00 retomada: Bruno continua `unavailable`; rotina e fonte em 81b5cd890 (conferido). Com a frase NOVA, rodar
  `~/Projetos/p1fast-backups/instalar-quando-bruno-ligar-sem-senha.sh "<hora da frase + 1h58>"` (cópia durável do roteiro
  do scratchpad; mesma lógica, prazo por argumento, pastas de cópia com a hora da rodada).

## PROD_RELEASE_PLAN — 01/11/2026 10h39 (frase NOVA do Flávio no chat, 01/11 10h39; vale 2 h)
- O que será migrado: SÓ o app `81b5cd890` no iPhone 15 do Bruno (instalação por cima). Merge e rotina: já feitos 31/10, não entram.
- Origem: compilado `~/Library/Caches/p1fast-dd-sem-senha-nem-pin-20261030` (30/10 22:02, com a chave).
- Destino: iPhone 15 do Bruno, devicectl `A89E6EDD-277A-524A-A088-1D24D5703CF7`, `available (paired)` às 10:39:11.
- Banco: nenhum muda de estrutura; banco local do Bruno fica (instalação por cima); cópia antes pelo roteiro. Nuvem: não.
- Rollback: seção "Desfazer". Teste em DEV: o mesmo do plano de 31/10 23h0x (prova 6/6 × controle 2/6).
- Execução: `~/Projetos/p1fast-backups/instalar-quando-bruno-ligar-sem-senha.sh` com prazo previsto às 12h37 (frase + 1h58);
  saída em `~/Projetos/p1fast-backups/instalar-bruno-20261101.log`.
- Validação: apps antes × depois (só o p1fast muda de pasta) + régua do carro APROVADO; ver com os olhos quando o Bruno abrir.
- 01/11 10h47: a janela «P1FAST - onde perdeu tempo na volta» (frase própria dela, 10h38) gravou a rotina em b3de3f934 e
  instalou no iPhone do Flávio às 10:41 (relato dela). Conferido aqui: COMMIT-OFICIAL e fonte = b3de3f934, fonte limpa,
  81b5cd890 contido em b3de3f934 → o iPhone do Flávio já tem o app sem senha nem PIN (antes previsto para ~04/11).
  Backup COMMIT-OFICIAL.bak-antes-sem-senha-20261031 intacto (253586b4a). Bruno: cópia do banco falhando desde 10:39.
- 01/11 12h38: roteiro terminou com saída 3 — o iPhone do Bruno apareceu na lista às 10:39:30, mas a cópia do banco falhou 133
  vezes até o prazo (conexão sem fio: "unable to locate a device", tunnelState unavailable). Nada copiado nem instalado no
  Bruno (log ~/Projetos/p1fast-backups/instalar-bruno-20261101.log). Frase de 10h39 vence 12h39. PARCIAL, sem MIGRADO:
  falta só o Bruno, de preferência com o iPhone dele no CABO do Mac; precisa de frase nova.

## PROD_RELEASE_PLAN — 01/11/2026 12h50 (frase NOVA do Flávio no chat, 01/11 12h50; vale 2 h)
- Igual ao plano de 10h39: SÓ o app `81b5cd890` (compilado 30/10 22:02, com a chave) no iPhone 15 do Bruno, por cima;
  rotina/iPhone do Flávio/nuvem NÃO entram. Destino `A89E6EDD…` `connected` e desbloqueado (passcodeRequired: false) às 12h50.
- Execução: roteiro durável com aviso de bloqueio; saída em `~/Projetos/p1fast-backups/instalar-bruno-20261101-2.log`.

## Resultado — 01/11/2026 (frase do Flávio 12h50)
- 12:50:36 1ª rodada parada por mim: o roteiro só aceitava "available" e a lista dizia "connected" → corrigido para
  (available|connected), controles connected/available aceita, unavailable recusa; nada tinha sido feito no aparelho.
- 12:52:18 cópia antes: ~/Projetos/p1fast-backups/celular-bruno-20261101-1251-antes-do-sem-senha (p1fast.sqlite
  sha 3969abae68e4823f, 1.358.667.776 bytes + carros-fotos).
- 12:53:36 INSTALADO por cima: com.flaviomarques.p1fast, pasta 971E541D… → FDFEA308…; apps de desenvolvedor antes 1 / depois 1,
  diff = só a linha do p1fast (instalacao-sem-senha-20261101-1251/).
- 12:55:12 régua do carro: Bolinha ligado ao time dele 1, outros carros 0, vínculos quebrados 0 → RESULTADO: APROVADO.
  Banco depois = mesmo sha 3969abae68e4823f (nada perdido; o app novo ainda não rodou — abrir pelo Mac falhou).
- Conferência de escopo: mudou só o app no iPhone do Bruno (= ENTRA). Rotina/iPhone do Flávio não tocados por esta janela
  (COMMIT-OFICIAL b3de3f934 gravado pela janela «onde perdeu», com a frase dela). Nuvem/banco: nada. Vínculo: não se aplica.
- Falta só olhar: o Bruno abre o P1 Fast → Garagem → Equipe → "+ Novo membro" salva só com o nome; Sincronização sem "Sair".

**MIGRADO EM PRODUÇÃO 01/11/2026 12:56:51 (instalado no iPhone do Bruno 12:53:36; linha oficial `d385d5b20` e rotina 31/10; iPhone do
Flávio já com o app desde 01/11 10:41 via b3de3f934; frase de 12h50 já usada). Ressalva: o app novo ainda não abriu no
aparelho do Bruno.**
