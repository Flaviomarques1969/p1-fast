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
