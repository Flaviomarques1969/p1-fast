# MIGRAR PARA PRODUÇÃO: P1 Fast sem PIN no checklist do stint

> Status: PRONTO E PROVADO EM DESENVOLVIMENTO (30/10/2026 17:04). Nada instalado em celular.
> Origem: auditoria pedida pelo Flávio ("audite", 30/10 ~16h40) da publicação `PACOTE-sem-pin-na-entrada.md`.
> Ordem que vale: "nunca usamos senha no app p1 fast" → "tire esta senha" (30/10 ~15h50).

## O que é
A publicação de 16:11 desligou a porta de entrada "Quem está usando?". A auditoria achou o 2º lugar real que pede PIN:
Evento → stint → "Checklist do stint" → "Quem é você?" → tocar no nome de quem tem PIN → "Digite seu PIN"
(`ExecucaoStintRealView.abrirPessoa`, aberta por `EventoDetalheView.swift:143`). Com a porta ligada, a pessoa ficava
lembrada e esse pedido não aparecia; sem a porta, aparece para todo mundo que tem PIN (Flávio, Bubi, Allan, Dri).

## O conserto (commit `253586b4a`, branch `claude/sem-pin-no-checklist-20261030`, sobre `837dc761c`)
- `abrirPessoa`: tocar no nome abre os itens da pessoa, sem PIN.
- Selo "PIN" ao lado dos nomes saiu.
- O portão de PIN só sobra no atalho de teste `--p1-pin-gate` (não existe no app aberto normalmente). PINs na nuvem guardados.

## ENTRA
1. Cópia do banco do app do Bruno ANTES (só leitura), pasta `~/Projetos/p1fast-backups/celular-bruno-20261030-antes-do-sem-pin-checklist`.
2. Conferir a chave do compilado: `reassinar.sh --tem-chave ~/Library/Caches/p1fast-dd-sem-pin-checklist-20261030/Build/Products/Debug-iphoneos/p1fast-ios.app` = 0.
3. Instalar POR CIMA no iPhone do Bruno (A89E6EDD…), sem apagar o app; abrir.
4. Juntar à linha oficial no checkout principal (local, sem GitHub): `git merge --no-ff claude/sem-pin-no-checklist-20261030`.
5. iPhone do Flávio pela rotina: `COMMIT-OFICIAL` 837dc761c → `253586b4a` e a fonte da rotina no mesmo commit
   (reinstala a partir de 31/10 16h04).

## NÃO ENTRA
- Nuvem (PINs em `equipe_membros` intocados); sub-aba "Equipe do box" (onde se cadastra PIN) continua.
- Tela de entrar na conta da nuvem (e-mail e senha) — só aparece se a conta sair; outro assunto.
- Instalar à mão no iPhone do Flávio agora; outros celulares; GitHub.

## Validação
1. `info apps`: só o p1fast mudou de pasta. 2. Banco gravado depois da instalação + régua do carro APROVADO.
3. Ver com os olhos: "Checklist do stint" → tocar no nome → abre os itens, sem "Digite seu PIN".

## Desfazer
Reinstalar no Bruno `~/Library/Caches/p1fast-dd-sem-pin-20261030/…/p1fast-ios.app` (vale até 06/11 01h08); `git revert`
do merge; `COMMIT-OFICIAL` de volta para `837dc761c`.

## Resultado
- 16:49–17:00 1ª compilação (apontando o iPhone do Bruno) caiu: o aparelho saiu do cabo (`Unable to find a destination`,
  saída 70). 17:04 recompilado apontando o iPhone do Flávio: `** BUILD SUCCEEDED **` (log scratchpad 4f1158e3…/
  build-sem-pin-checklist-2.log; `HubMockLauncher.o` 17:04 do worktree); chave = 0; perfil com os 2 iPhones (Bruno
  00008130…), mesma validade 06/11 01h08 — instalar NÃO estende o prazo do Bruno. Compilado:
  `~/Library/Caches/p1fast-dd-sem-pin-checklist-20261030/Build/Products/Debug-iphoneos/p1fast-ios.app`.
- Régua do código com controle: `837dc761c` checklist pede PIN 1 / selo 1 / atalho de teste 1; `253586b4a` 0 / 0 / 1.
- Conferência independente (agente, só leitura, HEAD 048c52d05): o checklist do stint era o único caminho real que pedia PIN.
- Ar medido 16:44: iPhone do Bruno fora do cabo (`unavailable`); app dele = sem a porta, COM o PIN no checklist (A14D2EAF).

## PROD_RELEASE_PLAN / execução — 30/10/2026 (frase do Flávio no chat ~19:50, vale até ~21:50)
- 19:50:01 iPhone do Bruno `available`; manifesto = itens 1–5.
- 19:50:21 cópia antes `celular-bruno-20261030-antes-do-sem-pin-checklist` (sha 1c652cae…; tem `carros-fotos/`);
  19:50:30 INSTALADO por cima; apps antes × depois: só o p1fast mudou (A14D2EAF → 971E541D). Régua do carro 19:50:31
  APROVADO (mesmo banco: nada quebrou). Abrir pelo Mac 19:50:38: recusado, iPhone bloqueado — o Bruno abre.
- Item 4: merge `c2e9fbfc8` na linha oficial (`claude/fase2-ia-temperatura`); diff = só HubMockLauncher.swift.
- Item 5: `COMMIT-OFICIAL` 837dc761c → 253586b4a (backup `COMMIT-OFICIAL.bak-antes-sem-pin-checklist-20261030`);
  fonte em 253586b4a (BATE, sem alteração; checklist pede PIN = 0); `--testar` 15/15.
- Conferência de escopo: nuvem não tocada; iPhone do Flávio não tocado (rotina, a partir de ~31/10 15h).
- Vigia `vigia-checklist-bruno.sh` até 21:40: banco gravado depois de 19:51 (app novo rodou) + régua do carro.
- 21:40:02 vigia esgotou: o app novo não gravou no banco depois de 19:51 (o Bruno não abriu o app). 21:40:21 abrir pelo Mac
  recusado: iPhone `available` mas BLOQUEADO. Instalação, linha oficial e rotina estão feitas; a última escrita foi 19:50:30.
  Validação que falta é só olhar: o Bruno abre o P1 Fast → "Checklist do stint" → tocar no nome abre sem PIN.

**MIGRADO EM PRODUÇÃO 30/10/2026 19:50:30 (instalado no iPhone do Bruno; linha oficial `c2e9fbfc8`; rotina do Flávio em
`253586b4a`; frase de ~19:50 já usada). Ressalva: o app novo ainda não rodou no aparelho do Bruno até 21:40.**
