# MIGRAR PARA PRODUÇÃO: P1 Fast sem senha na entrada do app

> Status: PRONTO E PROVADO EM DESENVOLVIMENTO (30/10/2026 15:59). Nada instalado em celular.
> Origem: Flávio no chat, 30/10 ~15h50: "o bubi está tentando entrar e apareceu senha. nós não usamos senha nestes app"
> → "nunca usamos senha no app p1 fast" → "e resolva isso. tire esta senha."
> Ficha da obra: `~/Projetos/p1fast-worktrees/carro-celular-novo/.claude-exec/ultima-tarefa-carro-celular-novo-20261030.md`.

## O que é
Desde 11/07 (`d1a8aa45d`, Home Dia de Pista) o app tem uma porta de entrada "Quem está usando?": escolher o nome e digitar
um PIN de 4 dígitos. Ela só aparece quando a equipe tem gente com PIN e o celular ainda não sabe quem é. A equipe da
conta (`c027a716`) tem PIN para Flávio, Bubi, Allan Mesquita e Dri desde 25/06 15:37 (medido no banco do celular do Bruno).
O celular novo do Bruno só passou a receber a lista da equipe hoje (depois que o carro se acertou) → a porta apareceu e
travou o Bubi. Não há botão de pular quando há PIN.

## O conserto (commit `837dc761c` — auto-save 15:57:11 — branch `claude/sem-pin-na-entrada-20261030`, base `e5720509e` = `92ce56129` + ficha)
`ContentView.precisaLoginPessoa` passa a ser sempre `false`: o app abre direto na tela inicial, como numa equipe sem PIN.
Único lugar que abre a porta (`PersonLoginView(` só aparece em `ContentView.swift:419`). A tela da porta, a sub-aba
"Equipe do box" (papéis e PIN) na Garagem e os PINs na nuvem continuam guardados — nada apagado. Quem lê a pessoa
(`RegulagensView` "registrado por", Garagem "trocar") já trata "ninguém escolhido".

## ENTRA
1. Cópia do banco do app do Bruno ANTES (só leitura), pasta `~/Projetos/p1fast-backups/celular-bruno-20261030-antes-do-sem-pin`.
2. Conferir a chave do compilado: `reassinar.sh --tem-chave ~/Library/Caches/p1fast-dd-sem-pin-20261030/Build/Products/Debug-iphoneos/p1fast-ios.app` = 0.
3. Instalar POR CIMA no iPhone do Bruno (A89E6EDD…), sem apagar o app; abrir.
4. Juntar o conserto à linha oficial no checkout principal (local, sem GitHub):
   `git -C "/Users/imac/Projetos/P1 Fast" merge --no-ff claude/sem-pin-na-entrada-20261030`.
5. iPhone do Flávio pela rotina automática: `COMMIT-OFICIAL` 92ce56129 → `837dc761c` e a fonte da rotina no mesmo commit
   (reinstala a partir de 31/10 16h04, já sem a porta).

## NÃO ENTRA
- Nuvem: os PINs da equipe NÃO são apagados (`equipe_membros` intocada).
- A sub-aba "Equipe do box" e a tela da porta (código guardado, só não abre).
- Instalar à mão no iPhone do Flávio agora; outros celulares; enviar ao GitHub.
- Cartão do delta e qualquer outra mudança de tela.

## Validação
1. `xcrun devicectl device info apps` mostra o p1fast em pasta nova; só ele mudou.
2. Banco do Bruno depois de abrir: gravado depois da instalação + régua do carro `conferir-carro-celular-novo.sh` APROVADO
   (o conserto de hoje continua de pé).
3. Ver com os olhos (Bruno/Flávio): o app abre direto, sem "Quem está usando?" — o Mac não tira foto da tela do iPhone.

## Desfazer
Reinstalar no Bruno o compilado anterior `~/Library/Caches/p1fast-dd-carro-novo-20261030/…/p1fast-ios.app` (vale até
06/11 01h08); `git revert` do merge; `COMMIT-OFICIAL` de volta para `92ce56129`.

## Riscos e limites
- Ninguém mais escolhe "quem está usando": o campo "registrado por" das regulagens fica em branco para quem não escolheu.
- Conta Apple gratuita: o compilado novo vale 7 dias a partir da compilação.

## Resultado
- 15:59 compilado `** BUILD SUCCEEDED **` (log scratchpad 4f1158e3…/build-sem-pin.log; `ContentView.swift` recompilado do
  worktree, `ContentView.o` 15:59); chave da nuvem presente (`--tem-chave` = 0); perfil com os 2 iPhones (Bruno
  00008130…, Flávio 00008140…), vale até 06/11 01h08. Compilado:
  `~/Library/Caches/p1fast-dd-sem-pin-20261030/Build/Products/Debug-iphoneos/p1fast-ios.app`.
- Régua do código com 2 controles: base `e5720509e` = porta com PIN 1 / desligada 0; novo `837dc761c` = 0 / 1;
  `PersonLoginView(` só em `ContentView.swift` (1 chamada, a desligada).
- Ar medido: iPhone do Bruno 15:59:32 `connected`; app dele = o do conserto do carro (pasta 2499C222, 15:46:29), COM a porta.

## PROD_RELEASE_PLAN / execução — 30/10/2026 (frase do Flávio no chat ~16:00, vale até ~18:00)
- 16:00:41 iPhone do Bruno `connected`; manifesto = itens 1–5 acima.
- 16:0x 1ª espera parou sem fazer nada: a checagem só aceitava `available` e o aparelho mostrava `connected` (régua minha
  errada). Corrigida para `available|connected` com 4 controles (connected/available casam; unavailable/disconnected não).
- 16:11:38 cópia antes `celular-bruno-20261030-antes-do-sem-pin` (sha cf01f6f5…); 16:11:41 INSTALADO por cima; apps antes ×
  depois: só o p1fast mudou (2499C222 → A14D2EAF). Régua do carro 16:11:42 APROVADO (mesmo banco — só prova que nada quebrou).
  Abrir pelo Mac 16:11:59: recusado, iPhone BLOQUEADO — o Bruno abre.
- Item 4: merge `2a58c1847` na linha oficial (`claude/fase2-ia-temperatura`); diff = ContentView.swift + ficha, nada fora.
- Item 5: `COMMIT-OFICIAL` 92ce56129 → 837dc761c (backup `COMMIT-OFICIAL.bak-antes-sem-pin-20261030`); fonte em
  837dc761c (BATE, sem alteração, chave presente, porta desligada = 1); `--testar` 15/15; app do Flávio vence 02/11 16:04
  (71 h) → rotina reinstala a partir de 31/10 16h04 já sem a porta.
- Conferência de escopo: nuvem não tocada (nenhum comando de nuvem; PINs guardados); iPhone do Flávio não tocado.
- Vigia `vigia-sem-pin-bruno.sh` até 17:55: banco gravado depois de 16:12 (app novo rodou) + régua do carro.
- 16:35:50 o app novo rodou no iPhone do Bruno (banco gravado depois da instalação; cópia
  `celular-bruno-20261030-depois-do-sem-pin-aberto`); régua do carro APROVADO (Bolinha presente, 0 outro carro, 0 vínculo
  quebrado). Limite: "abriu sem a porta de PIN" só se vê na tela — o Mac não fotografa o iPhone; a prova do código é a
  régua com 2 controles (base com porta, novo sem) + `ContentView.o` recompilado 15:59.

**MIGRADO EM PRODUÇÃO 30/10/2026 16:11:41 (instalado no iPhone do Bruno; linha oficial `2a58c1847`; rotina do Flávio em
`837dc761c`, reinstala a partir de 31/10 16h04; frase de ~16:00 já usada).**
