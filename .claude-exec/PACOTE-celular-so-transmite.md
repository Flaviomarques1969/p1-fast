# MIGRAR PARA PRODUÇÃO: P1 Fast celular só transmite

> Status: MIGRADO em 02/11/2026 14:24 — item 3 feito com a frase dele do dia (chat 02/11 ~14h2x): app 8e82a251c instalado
> por cima no iPhone 15 do Bruno PELO CABO (pasta FDFEA308… → 001DA1F2…, só o p1fast mudou; banco p1fast.sqlite 1,27 GB de
> 01/11 15:02 igual antes × depois; cópia antes em ~/Projetos/p1fast-backups/celular-bruno-20261102-1423-antes-do-so-transmite,
> log em ~/Projetos/p1fast-backups/instalacao-so-transmite-20261102-1423/). Abrir pelo Mac: negado com o iPhone bloqueado.
> Nuvem intocada; COMMIT-OFICIAL/fonte seguem 8e82a251c. Validação 2 (ver o stint na tela) fica com quem usa o celular.
> Histórico — PARCIAL NO AR (frase dele no chat 01/11 ~20h14). Itens 1, 2, 4 e 5 FEITOS: app 8e82a251c no iPhone do Flávio
> 20:19 (cabo, por cima, banco 2,32 GB preservado), COMMIT-OFICIAL/fonte = 8e82a251c (--testar 15/15), merge local 6c024ced4
> (smoke:celular-so-transmite 11/0). Item 3 (iPhone do Bruno) PENDENTE: aparelho fora do Mac. SEM carimbo MIGRADO até o Bruno.
> Anotado em 01/11 20h23. 22h03: Bruno não apareceu no prazo; pendência p1fast-celular-so-transmite-iphone-bruno (pausada).
> Ordem que vale: painel `p1fast-proximo-passo-desempenho-1304` (resposta em
> `~/Downloads/resposta-perguntar-p1fast-proximo-passo-desempenho-1304.txt`): item 1 = A (frente do celular) e a orientação
> do item 2: "mantém os dados no máximo. mas só do racebox. não usamos os dados de acelerometro nem de gps do celular. ele
> serve somente para transmitir."
> Ficha da obra: `.claude-exec/ultima-tarefa-celular-so-transmite-20261101.md`.

## O que muda para quem usa
- No stint, o app do celular NÃO liga mais acelerômetro nem GPS do próprio celular: não grava, não calcula, não detecta volta
  por ele e não manda esse dado pelo cabo, pelo canal do stint nem pelo canal do cockpit. O dado do carro vem só do RaceBox,
  pelo notebook (que já era quem as telas usavam).
- O sensor antigo que está guardado no celular NÃO sobe mais para a nuvem (acaba a leitura dessa tabela a cada 60 s). Nada
  do que está guardado é apagado: fica no celular exatamente como está.
- Tela do stint: o título vira "Stint em andamento" e, no lugar dos números do sensor, aparece o aviso "O celular só
  transmite. Voltas e dados do carro vêm do RaceBox, pelo notebook." O botão ENCERRAR STINT e o resto do app (plano,
  checklist, regulagens, sincronização, vídeo) seguem iguais.
- Por que importa: o banco do app do Bruno estava com 1.358.667.776 bytes (cópia de 01/11 12h51 em
  `~/Projetos/p1fast-backups/celular-bruno-20261101-1251-depois-do-sem-senha/Documents/p1fast.sqlite`, gravado no celular em
  31/10 17:32) — quase tudo sensor do celular que ninguém lê. Com o pacote, ele para de crescer por esse motivo.

## Peças
**App do iPhone** — ramo `claude/celular-so-transmite-20261101` @ `8e82a251c` (sobre a linha oficial `2259ad023`),
worktree `~/Projetos/p1fast-worktrees/celular-so-transmite`:
- NOVO `ios/p1fast-core/Sources/P1FastCore/CapturaDoCelular.swift`: chave única (`vigente = soTransmite`; religar =
  `sensorLigado`, 1 linha).
- `StintCaptureCoordinator.swift` e `LiveTelemetryRecorder.swift`: consultam a chave ANTES de ligar qualquer peça do sensor.
- `SyncCoordinator.swift`: o envio do sensor guardado passa pela chave (desligado).
- `StintCaptureView.swift`: título e aviso.
- Compilado: `~/Library/Caches/p1fast-dd-celular-so-transmite-20261101/Build/Products/Debug-iphoneos/p1fast-ios.app`
  (01/11 19:45, `** BUILD SUCCEEDED **`), chave da nuvem embutida (`reassinar.sh --tem-chave` = 0), assinatura "Apple
  Development: flaviomarques@me.com", perfil com os 2 iPhones (Bruno `00008130-000A394C0C2A001C`, Flávio
  `00008140-000E2D611E6A801C`), vence **06/11/2026 01h08**. Textos novos dentro do app: "O celular só transmite" 1,
  "Stint em andamento" 1, controle com texto inexistente 0.
- O que o app leva junto além desta mudança (medido com `git diff --stat <instalado> 2259ad023 -- ios/`):
  iPhone do Flávio (`b3de3f934`) → nada (diff vazio); iPhone do Bruno (`81b5cd890`) → o "onde perdeu" (cartão "Volta ideal"
  no fim do stint: `OndePerdeu.swift`, `PullExecutor.swift`, `SyncDrainer.swift`, `PosStintView.swift`), que já está no ar
  no iPhone do Flávio desde 01/11 10:41 (`PACOTE-onde-perdeu.md`).

## Provas (desenvolvimento)
- Bateria do núcleo (`p1fast-smoke`, 01/11 19:32): 620 ok / 1 falha — a falha é `PERSIST-03` (tabela
  `evento_pendencias_extra` sem `synced_at`), que já existia: nenhum arquivo de `Persistence/` mudou desde `2259ad023`.
  CELULAR-01 (plano vigente = só transmite), CELULAR-02 (1500 pendentes: a nuvem não é chamada, nada apagado nem marcado) e
  CELULAR-03 (controle: com o plano antigo, o mesmo envio sobe) aprovados.
- Trava permanente `npm run smoke:celular-so-transmite` (também dentro de `npm run smoke`): 11 ok, 0 falha — 5 regras no
  código atual; as regras A, B, C e E REPROVAM no código de antes (`2259ad023`); sabotagem (chave religada; tela falsa
  ligando o GPS) reprova.
- Registro: amendment 2026-11-01 no ADR-018 e linha nova no `CLAUDE.md` do projeto.
- NÃO validado em desenvolvimento: a tela do stint não foi vista no simulador (a compilação para simulador custaria outra
  rodada na fila pesada com o Mac em pressão de memória); o texto novo está provado DENTRO do app compilado e a tela se vê
  na Validação item 2.

## O ar hoje (lido 01/11 19h5x, só leitura)
- iPhone do Bruno: app `81b5cd890` (sem senha nem PIN), instalado 01/11 12:53:36
  (`~/Projetos/p1fast-backups/instalar-bruno-20261101-3.log`, linha "INSTALADO").
- iPhone do Flávio: app `b3de3f934` (onde perdeu), instalado 01/11 10:41 pela janela «P1FAST - onde perdeu tempo na volta»
  (`PACOTE-onde-perdeu.md`, Status); `COMMIT-OFICIAL` = `b3de3f934` (lido agora).
- Os dois iPhones `unavailable` no Mac às 19h3x (`xcrun devicectl list devices`).

## ENTRA (nesta ordem)
1. Foto ANTES (só leitura) em `.claude-exec/migracao-celular-so-transmite/antes/`: `COMMIT-OFICIAL`, commit da `fonte`,
   `xcrun devicectl device info apps` de cada iPhone que estiver conectado.
2. iPhone do Flávio PELO CABO, por cima (sem apagar o app; iPhone desbloqueado):
   `/Users/imac/Projetos/p1fast-reassinar-celular/reassinar.sh --tem-chave <compilado>` = 0 e
   `xcrun devicectl device install app --device 2D6E7A3B-1449-5BE6-8D82-18F969ED0CCB ~/Library/Caches/p1fast-dd-celular-so-transmite-20261101/Build/Products/Debug-iphoneos/p1fast-ios.app`.
3. iPhone 15 do Bruno PELO CABO, por cima, mesmo compilado:
   `xcrun devicectl device install app --device A89E6EDD-277A-524A-A088-1D24D5703CF7 <compilado>`.
   Se o iPhone dele não aparecer no Mac na hora, este item fica pendente (o resto segue) e o pacote NÃO é carimbado MIGRADO
   até ele ser instalado.
4. Versão oficial da rotina do iPhone do Flávio (senão a renovação de ~04/11 reinstala o app SEM a mudança):
   backup `COMMIT-OFICIAL.bak-antes-celular-so-transmite-20261101`, `echo 8e82a251c > /Users/imac/Projetos/p1fast-reassinar-celular/COMMIT-OFICIAL`,
   `git -C /Users/imac/Projetos/p1fast-reassinar-celular/fonte checkout --detach 8e82a251c`; `reassinar.sh --testar`.
5. Juntar à linha oficial no checkout principal (local, sem enviar ao GitHub):
   `git -C "/Users/imac/Projetos/P1 Fast" merge --no-ff claude/celular-so-transmite-20261101` (na hora, reconferir que o
   checkout está em `claude/fase2-ia-temperatura`, merge-tree limpo — 01/11 19h5x: LIMPO, oficial `2259ad023` dentro do
   ramo — e nenhuma janela com `ios/` reservado).

## NÃO ENTRA
- Apagar qualquer dado: o banco do app nos dois iPhones continua como está (instalação por cima); o sensor pendente fica
  guardado no celular, só não sobe.
- Nuvem: nenhuma função, tabela ou migration muda; o que já está em `telemetry_samples` na nuvem fica como está (limpeza da
  nuvem, se ele quiser, é obra à parte).
- Índice novo no banco do celular (descartado: a consulta que ele aceleraria deixou de existir).
- Notebook (.exe do cockpit), TV do box, páginas web, rotina semanal do notebook.
- Envio ao GitHub.

## Validação (no ar)
1. Cada iPhone instalado: `xcrun devicectl device info apps` com `com.flaviomarques.p1fast` presente e a mesma pasta de dados
   de antes (instalação por cima = conta e banco preservados).
2. Ver com os olhos (quem estiver com o celular): começar um stint → título "Stint em andamento" e o aviso "O celular só
   transmite…"; nenhum pedido novo de localização; ENCERRAR STINT funciona e o stint fecha normal.
3. Rotina: `COMMIT-OFICIAL` = `8e82a251c`, fonte no mesmo commit sem alteração, `--testar` aprovado.
4. Linha oficial contém `8e82a251c`; `npm run smoke:celular-so-transmite` = 11 ok, 0 falha no checkout principal.
5. Conferência de escopo: só o app `com.flaviomarques.p1fast` dos iPhones citados, `COMMIT-OFICIAL`/`fonte` e o merge local
   mudaram; nada na nuvem.

## Volta atrás
- iPhone do Flávio: reinstalar `~/Library/Caches/p1fast-dd-onde-perdeu-20261031/Build/Products/Debug-iphoneos/p1fast-ios.app`
  (`b3de3f934`, vale até 06/11 01h08) e `COMMIT-OFICIAL` de volta para `b3de3f934` (backup do item 4).
- iPhone do Bruno: reinstalar `~/Library/Caches/p1fast-dd-sem-senha-nem-pin-20261030/Build/Products/Debug-iphoneos/p1fast-ios.app`
  (o app sem senha que ele tem hoje).
- Código: `git revert -m 1 <merge>` na linha oficial; ou só religar a chave (`vigente = sensorLigado`) e recompilar.

## Manifesto (skill migrar-producao)
- O que será migrado: o app `8e82a251c` nos iPhones do Flávio e do Bruno (instalação por cima) + versão oficial da rotina +
  merge local na linha oficial.
- Destino em produção: iPhone 16 Pro Max do Flávio (devicectl `2D6E7A3B-1449-5BE6-8D82-18F969ED0CCB`) e iPhone 15 do Bruno
  (devicectl `A89E6EDD-277A-524A-A088-1D24D5703CF7`).
- Arquivos/serviços afetados: app `com.flaviomarques.p1fast` nos 2 aparelhos; `COMMIT-OFICIAL` + `fonte` da rotina; ramo
  `claude/fase2-ia-temperatura` (merge local).
- Banco afetado: nenhum muda de estrutura nem de conteúdo; nenhuma migration.
- Risco: baixo — a mudança só deixa de ligar peças; o stint, as voltas (que vêm da nuvem) e a sincronização não dependem
  delas. Risco prático: o iPhone do Bruno não aparecer no Mac (já aconteceu em 31/10); aí o item 3 fica pendente.
