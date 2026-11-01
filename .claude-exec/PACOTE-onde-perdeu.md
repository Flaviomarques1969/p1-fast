# MIGRAR PARA PRODUÇÃO: P1 Fast onde perdeu tempo na volta

> Status: PRONTO E PROVADO EM DESENVOLVIMENTO (01/11/2026 00h0x). Nada no ar, nada instalado em celular.
> Ordem que vale: item 1 do plano aprovado em 31/10 (painel `p1fast-ideias-positivas-1840`): "pouco depois de o carro
> parar, o app do celular avisa: tempo de cada volta, volta ideal e onde perdeu". 1ª etapa (a nuvem calcula as voltas
> sozinha) NO AR desde 31/10 23:02 (`PACOTE-volta-sozinha.md`). Este pacote é a 2ª etapa: a nuvem grava ONDE cada volta
> perdeu tempo e a VOLTA IDEAL do stint, e o app mostra isso na tela do fim do stint. O aviso no celular é a 3ª etapa
> (não entra aqui).
> Ficha da obra: `.claude-exec/ultima-tarefa-onde-perdeu-20261031.md`.

## O que muda para quem usa
Na tela do fim do stint (a que lista as voltas), entra um cartão "Volta ideal" entre o resumo e a lista:
- tempo da volta ideal (soma dos melhores trechos do stint) e quanto dá para ganhar sobre a melhor volta;
- "Onde a melhor volta perdeu": os 3 trechos onde ela mais perdeu, com o tempo de cada um;
- cada volta ganha uma 2ª linha: "+X.XXXs da ideal · mais em <trecho> +X.XXXs".
Com os dados de 31/10: volta ideal 2:34.942 · a ganhar 2.399s · a melhor (2:37.341) perdeu na CURVA DO PLACAR +0.725,
Reta→JUNÇÃO +0.364 e Reta→PLACAR +0.331 (foto da tela no simulador:
`.claude-exec/prova-onde-perdeu-app/tela-pos-stint-onde-perdeu-20261031.png`).

## Peças
**Nuvem** — branch `claude/onde-perdeu-nuvem-20261031` @ `20634e1c6`, worktree `~/Projetos/p1fast-worktrees/volta-sozinha`:
- `supabase/migrations/0056_volta_sozinha_onde_perdeu.sql` (sha256 `c0fa94a9eeda24fd823a266f68654c21f834efee5864d56759ab7f2a4d343005`):
  troca só 2 funções do banco (`volta_sozinha_contexto` ganha a sessão de cada gravação; `volta_sozinha_gravar` ganha a
  reescrita das voltas da MESMA sessão, só as que a própria função gravou). Nenhuma tabela muda. A função v1 continua
  funcionando com a 0056.
- `supabase/functions/volta-sozinha/` v2 (`orquestra.mjs` + `cerebro.bundle.mjs` regerado de `web/command-box/cerebro/volta-sozinha.js`):
  cada volta gravada leva, dentro de `tempos_por_parcial`, `ondePerdeu` (perda total + 3 maiores trechos; nula na volta
  inválida) e `sessaoResumo` (ideal, melhor, a ganhar). Versão `volta-sozinha/2`.

**App do iPhone** — branch `claude/onde-perdeu-app-20261031` @ `b3de3f934` (sobre a linha oficial `f40747605`), worktree
`~/Projetos/p1fast-worktrees/onde-perdeu-app`:
- NOVO `ios/p1fast-core/Sources/P1FastCore/OndePerdeu.swift` (lê `ondePerdeu`/`sessaoResumo` da volta).
- `PullExecutor.swift`: a descida passa a aceitar o objeto da volta sozinha (antes o celular DESCARTAVA objeto) e deixa a
  nuvem reescrever a volta que ela mesma gravou (as outras voltas continuam só-acrescenta). `SyncDrainer.swift`: 1 linha.
- `PosStintView.swift`: o cartão e a 2ª linha de cada volta (só exibe).
- Compilado: `~/Library/Caches/p1fast-dd-onde-perdeu-20261031/Build/Products/Debug-iphoneos/p1fast-ios.app` (31/10 23:57,
  `** BUILD SUCCEEDED **`), chave da nuvem embutida (`reassinar.sh --tem-chave` = 0), assinatura "Apple Development:
  flaviomarques@me.com", perfil com os 2 iPhones (Bruno `00008130-000A394C0C2A001C`, Flávio `00008140-000E2D611E6A801C`),
  vence **06/11/2026 01h08**. Textos novos dentro do app: "Volta ideal", "A ganhar", "Onde a melhor volta perdeu" (controle
  com texto inexistente = 0).
- O app leva também o que JÁ está na linha oficial e ainda não chegou ao iPhone do Flávio: o app sem senha nem PIN
  (`81b5cd890`, `PACOTE-sem-pin-no-cadastro.md`, já autorizado; a rotina só instalaria a partir de ~04/11).

## ENTRA (nesta ordem — o app vai ANTES da nuvem)
1. Foto do ar ANTES (só leitura) em `.claude-exec/migracao-onde-perdeu/antes/`: migrations, funções da nuvem, as 5 voltas
   da sessão `462866a8` (`tempos_por_parcial` inteiro), fila `volta_sozinha`, apps do iPhone do Flávio (`devicectl device info apps`).
2. App no iPhone do Flávio PELO CABO, por cima (sem apagar o app; iPhone desbloqueado):
   `/Users/imac/Projetos/p1fast-reassinar-celular/reassinar.sh --tem-chave <compilado>` = 0 e
   `xcrun devicectl device install app --device 2D6E7A3B-1449-5BE6-8D82-18F969ED0CCB ~/Library/Caches/p1fast-dd-onde-perdeu-20261031/Build/Products/Debug-iphoneos/p1fast-ios.app`.
3. Versão oficial da rotina do iPhone do Flávio (senão a renovação de ~04/11 reinstala o app SEM o onde perdeu):
   `echo b3de3f934 > /Users/imac/Projetos/p1fast-reassinar-celular/COMMIT-OFICIAL` (backup antes) e
   `git -C /Users/imac/Projetos/p1fast-reassinar-celular/fonte checkout --detach b3de3f934`; `reassinar.sh --testar`.
   A pasta da rotina está reservada pela janela «P1FAST - app sem senha nem PIN» (viva em 31/10 23:56): na hora, conferir
   (`territorio.sh conferir`); se ainda for dela, pedir a ela por mensagem direta que faça este item e responda — nunca
   escrever por cima da reserva.
4. Juntar o app à linha oficial no checkout principal (local, sem enviar ao GitHub):
   `git -C "/Users/imac/Projetos/P1 Fast" merge --no-ff claude/onde-perdeu-app-20261031` (na hora, reconferir que o checkout
   está em `claude/fase2-ia-temperatura`, merge-tree limpo — 31/10 23:5x: LIMPO — e nenhuma janela com `ios/` reservado).
5. 0056 no ar pelo checkout principal (receita do `PACOTE-volta-sozinha.md`):
   `supabase db query --linked -f /Users/imac/Projetos/p1fast-worktrees/volta-sozinha/supabase/migrations/0056_volta_sozinha_onde_perdeu.sql`
   + registrar em `supabase_migrations.schema_migrations` (0056 volta_sozinha_onde_perdeu). Conferir o sha256 = o de cima.
6. Função v2 (DEPOIS da 0056 — a v2 precisa da sessão de cada gravação que a 0056 entrega):
   `supabase functions deploy volta-sozinha --project-ref fvhwltzhytpnhlqbttmd --no-verify-jwt` na worktree `volta-sozinha`
   (branch `claude/onde-perdeu-nuvem-20261031` @ `20634e1c6`, sem alteração local).
7. Reprocessar as 3 gravações de 31/10, em ordem cronológica, com a chave de serviço (`POST {gravacao, forcar:true}`):
   `sessao-2026-10-31T14-11-22-032` → `sessao-2026-10-31T14-19-34-408` → `sessao-2026-10-31T16-35-20-358`.

## NÃO ENTRA
- iPhone do Bruno: a instalação do app sem senha nele ainda está com a janela «P1FAST - app sem senha nem PIN». Consequência
  medida no código: o app velho descarta o "onde perdeu" — se o celular dele descer as voltas reprocessadas antes de ganhar o
  app novo, o stint de 31/10 fica sem o cartão NELE; os stints depois da instalação vêm completos.
- Aviso no celular (3ª etapa, precisa da chave de notificação da Apple).
- As outras 13 funções da nuvem, notebook/cockpit, TV do box, página da volta.
- Nenhuma tabela muda de estrutura; nenhuma gravação fora das 3 de 31/10 é reprocessada; os tempos das voltas não mudam
  (só ganham as chaves novas dentro de `tempos_por_parcial`).
- Linha oficial do git da NUVEM: a branch da nuvem nasceu de outra linha (como a 1ª etapa); juntar é passo à parte.

## Validação (no ar)
1. Sessão `462866a8`: as 5 voltas com versão `volta-sozinha/2`; `ondePerdeu` nas 4 válidas e nulo na volta do box (nº 4);
   `sessaoResumo` igual nas 5: ideal 154,942 s, melhor 157,341 s, a ganhar 2,399 s. Volta 3 (melhor) perde Curva do Placar
   +0,725 · Reta→Junção +0,364 · Reta→Placar +0,331. Tempos 162,586 · 158,672 · 157,341 · 177,037 · 159,367 = os de antes.
2. Conferência de escopo: migrations 55 → 56 (só a 0056); funções: só `volta-sozinha` muda de versão (1 → 2), as outras 13
   iguais à foto ANTES; voltas 144 → 144, as 139 fora da sessão intactas; relógio continua ativo e sem chamada com a fila vazia.
3. Celular do Flávio: `devicectl device info apps` com pasta nova só do p1fast; depois que ele abrir o app e sincronizar,
   cópia do banco do app (`devicectl device copy from … --source Documents`) com as 5 voltas da sessão trazendo `ondePerdeu`
   e `sessaoResumo`; ver com os olhos: abrir o stint de 31/10 → cartão "Volta ideal 2:34.942".
4. Rotina: `COMMIT-OFICIAL` = `b3de3f934`, fonte no mesmo commit sem alteração, `--testar` aprovado.

## Desfazer
1. Função: publicar de novo a v1 a partir de `fd3a6edac` (worktree temporária nesse commit + o mesmo `functions deploy`).
2. 0056: rodar de novo os blocos `volta_sozinha_contexto` e `volta_sozinha_gravar` da 0055. As voltas reescritas só ganharam
   chaves novas em `tempos_por_parcial` — o app velho e a página ignoram; não precisa apagar.
3. App: reinstalar pelo cabo o app da rotina (`COMMIT-OFICIAL` de volta para `81b5cd890` + `fonte` no mesmo commit; a rotina
   recompila). Merge: `git -C "/Users/imac/Projetos/P1 Fast" revert -m 1 <merge>`.

## Riscos e limites
- **iPhone travado ou fora do cabo derruba a instalação.** Em 31/10 23:5x a compilação apontada para o iPhone do Flávio
  falhou 2× com "The developer disk image could not be mounted on this device" (iPhone conectado, provável tela travada);
  por isso o compilado deste pacote foi feito para "qualquer iPhone" (`generic/platform=iOS`) — mesmo perfil, mesmos 2
  aparelhos. Na hora da instalação o iPhone precisa estar desbloqueado e no cabo.
- **Ordem app → nuvem é obrigatória.** Celular que descer as voltas reprocessadas com o app velho perde o "onde perdeu" do
  stint de 31/10 (as voltas só descem de novo quando mudam). Decisão técnica: NÃO zerar o cursor de descida no app — uma
  volta de sessão ausente no celular travaria a descida da tabela inteira.
- Se um celular um dia EDITAR uma volta que veio da nuvem, a nuvem passa a recusar a reescrita daquela sessão (nada é
  perdido, só o "onde perdeu" para de se atualizar). Hoje o app não edita volta.
- Conta gratuita da Apple: o app instalado para de abrir em 06/11 01h08; a rotina renova a partir de ~04/11 01h (por isso o item 3).
- A bateria do núcleo do app tem 1 falha ANTIGA (PERSIST-03, registrada como pré-existente em 26/06; não muda com esta obra).

## Resultado (desenvolvimento)
- Nuvem: `node tests/node-smoke-volta-sozinha.mjs` 110/110 APROVADO (era 81/81 antes da obra); prova local completa
  `bash tools/prova-local-volta-sozinha.sh` (Supabase local no colima, rede sem internet) RESULTADO 22/22 APROVADO (direta
  33/33, relógio 8/8), com os casos: onde perdeu, reescrita das voltas da mesma sessão, 3 recusas do banco (outra sessão,
  outra fonte, mesma gravação) e "reprocessar sem mudança não reescreve". Reconferidas 31/10 23h5x.
- App: smoke do núcleo `p1fast-smoke` 617 ok / 1 falha (PERSIST-03 antiga); os 3 novos aprovados — PULLEX-18 (objeto chega;
  controle: `paradas_box` em lista não grava), PULLEX-19 (reescrita chega; controles: volta do celular não muda, objeto sem
  fonte volta-sozinha não muda), ONDE-PERDEU-01 (números da fixture REAL das 5 voltas, gerada pelo cérebro da nuvem em
  `20634e1c6`; volta do box = sem linha). Simulador iPhone 17: BUILD SUCCEEDED + foto da tela com os números = régua.
- Compilado para iPhone: 31/10 23:57 BUILD SUCCEEDED (`prova-onde-perdeu-app/xcodebuild-iphone-generico-20261031.log`);
  as 2 tentativas apontadas para o aparelho (erro do developer disk image) em `xcodebuild-iphone-erro-disk-image-20261031.log`.
- Ar lido 31/10 23:58 (só leitura; MCP no projeto `fvhwltzhytpnhlqbttmd` + `supabase functions list`): migrations até 0055
  (55); `volta-sozinha` v1 (publicada 31/10 23:02); 14 funções ativas; 144 voltas, 5 da volta sozinha, todas versão
  `volta-sozinha/1`, 0 com `ondePerdeu`; fila `volta_sozinha` = as 3 gravações de 31/10 `pronta`, sessão `462866a8`;
  relógio ativo. Nada deste pacote está no ar.
