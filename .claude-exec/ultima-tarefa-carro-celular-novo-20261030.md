# Obra — carro no celular novo (Bruno): FOREIGN KEY no "Cadastrar carro" e Bolinha que não desce (30/10/2026)

Janela «P1FAST - bug do carro no iPhone do Bruno» · território `p1fast-cartao-delta` (+ este worktree) · worktree
`~/Projetos/p1fast-worktrees/carro-celular-novo` · branch `claude/carro-celular-novo-20261030` · base `822251820`
(COMMIT-OFICIAL do app). Nada no ar; nada instalado no celular de ninguém.

## Causa (provada)
- iPhone do Bruno (cópias só-leitura 30/10 00h5x): logado no time `c027a716…` (preferências do app), banco com só o
  registro interno AA (semeado antes do login), carros 0, sync_meta só estoque_item → a descida de carros/pilotos/
  regulagens dá FOREIGN KEY.
- `times` não está em PullTabelas.doApp; o registro local só nasce no `ensureLocalTime` da subida, que roda ANTES de a
  RPC ensure_personal_team devolver o time no 1º login (corrida em SessionManager.applySession → ReadyRoot .task).
- Smoke SEM conserto: CARRONOVO-01 reprova com o MESMO erro da foto (INSERT INTO carros FOREIGN KEY); 612 ok / 3 fail.

## Conserto (DEV, WIP commitado)
1. core `Time.garantirLocal(db,id)` (Models.swift) — INSERT OR IGNORE.
2. core PullExecutor.upsert: vínculo para `times` inexistente → garantirLocal (o Bolinha desce no celular novo).
3. app CarroRepository.create: garantirLocal antes do insert.
4. app ContentView/ReadyRoot: carregamento extraído em `carregarTudo()`; onChange(session.currentTeamId) → carregarTudo +
   pullNow; onChange(syncCoordinator.ultimaDescidaComDados) → carroRepo.reload.
5. app SyncCoordinator: `@Published ultimaDescidaComDados` quando o pull grava linha.
- Smoke COM conserto: 614 ok / 1 fail (PERSIST-03 evento_pendencias_extra = falha que JÁ existia, "575/1" antes).
  Logs: scratchpad 91ed7ed6…/smoke-sem-conserto.log e smoke-com-conserto.log.

## Falta
1. Compilar o app iOS (xcodebuild, destino genérico/simulador) — a parte app (ContentView/SyncCoordinator) ainda NÃO
   compilou; conferir `@EnvironmentObject session` chegando ao ReadyRoot.
2. Diff final enxuto + commit limpo; PACOTE `PACOTE-carro-celular-novo.md` (reinstalar no iPhone do Bruno por cima —
   SEM apagar o banco — e no do Flávio; atualizar COMMIT-OFICIAL da rotina p1fast-reassinar-celular).
3. Explicar ao Flávio SEM a palavra "equipe". Contorno sem instalar (não provado): fechar e abrir o app 2×.
4. Depois: cartão do delta (ficha em p1fast-worktrees/cartao-delta-volta).

## RETOMADA 1030-0059 (30/10/2026, conversa nova depois do /clear)
- Pedido: continuar do PRÓXIMO PASSO do passe `~/.claude/retomadas/20261030-0059-p1fast.md` — compilar o app iOS deste
  worktree, corrigir o que quebrar, commit limpo, PACOTE-carro-celular-novo.md + frase, explicar sem "equipe".
- Território conferido: `p1fast-cartao-delta`, mesma janela (ttys006), viva. Produção: nada; instalação no celular só
  com a frase dele.
- 01:02 app iOS COMPILADO deste worktree: `** BUILD SUCCEEDED **` (SAIDA=0), assinado "Apple Development:
  flaviomarques@me.com", perfil só do udid do Bruno `00008130-000A394C0C2A001C`, vence 2026-11-06T02:40:33Z
  (05/11 23h40). Compilado: `~/Library/Caches/p1fast-dd-carro-novo-20261030/Build/Products/Debug-iphoneos/p1fast-ios.app`.
  Log: scratchpad d36d3b6e…/build-ios-1.log (os 5 arquivos mudados aparecem compilados do caminho do worktree).
- Caminho infeliz conferido no código: `.environmentObject(session)` envolve o rootView → ReadyRoot (sem queda);
  TeamContext lê UserDefaults, gravado no mesmo passo que `currentTeamId` → o recarregamento já vê o time; sementes
  (pilotos, eventos, combustíveis, pista) conferem e gravam na MESMA transação → rodar 2× não duplica.
- 01:0x bateria do núcleo de novo nesta conversa: 614 ok / 1 fail (PERSIST-03, a mesma de sem conserto: 612/3 =
  PERSIST-03 + CARRONOVO-01 + 02). Log: scratchpad d36d3b6e…/smoke-final.log. Package.resolved restaurado (ADR-022).
- 01:0x commit definitivo `92ce56129` (amend do WIP, branch local, não enviada). Entra SEM conflito na linha oficial
  `claude/fase2-ia-temperatura` @ bb041fc39 (merge-tree limpo; ios/ da oficial = base 822251820).
- ACHADO E CORRIGIDO (rotina de reassinar do Flávio, `~/Projetos/p1fast-reassinar-celular/reassinar.sh`, backup
  `.bak-antes-perfil-do-aparelho-20261030`): no Mac só existia o perfil do iPhone do Bruno (29/10); a compilação da rotina
  ("generic/platform=iOS") saía assinada SÓ para o Bruno (provado: build de teste → ProvisionedDevices só 00008130…) →
  ~31/10 16h a instalação no iPhone do Flávio falharia e o app dele pararia 02/11 16h04. Agora compila apontando o udid
  dele (00008140-000E2D611E6A801C) + -allowProvisioningDeviceRegistration; build de teste → perfil com OS DOIS aparelhos,
  vence 06/11 01h08. Catraca `reassinar.sh --testar` 8/8; controles: cópia antiga `--aponta-aparelho` = 1, nova = 0.
- ACHADO, NÃO corrigido (obra separada, pré-existente no app oficial): com time real e banco vazio, o carregamento semeia
  pilotos/eventos/combustíveis DE EXEMPLO (ids texto "piloto-mock-*", "evt-mock-*", "combustivel-mock-*") ANTES de a
  descida trazer os de verdade; a nuvem usa uuid (supabase/migrations/0001_initial.sql) → nunca sobem, ficam presos na
  fila e sessão real com piloto de exemplo também não subiria. Acontece na próxima abertura do Bruno com OU sem este
  conserto. Uso em 31 pontos/9 arquivos (Home, eventos, stint). Sugestão: ir junto da reinstalação obrigatória do Bruno
  (perfil vence 05/11 23h40).
- 01:11 cópia do celular do Bruno (vigia antiga): só time AA, carros 0, pilotos 0, eventos 0 → ele não reabriu o app.
- A régua `conferir-celular-bruno.sh` vai REPROVAR por "linhas de teste" depois da instalação (sementes acima) =
  régua errada para este pacote. Validação deste pacote: time c027a716-dc05-4d3c-9b8f-59f288d5e12c = 1; Bolinha
  641a81e7… = 1; outros carros = 0; `PRAGMA foreign_key_check` vazio. Régua própria AINDA NÃO escrita.

## PRÓXIMO PASSO (depois da retomada)
1. Escrever `~/Projetos/p1fast-backups/conferir-carro-celular-novo.sh` (4 checagens acima) + 2 controles (cópia atual do
   Bruno em scratchpad d36d3b6e…/bruno-agora = REPROVA; uma cópia com time+Bolinha = APROVA — montar do smoke ou do Flávio).
2. PACOTE `~/Projetos/P1 Fast/.claude-exec/PACOTE-carro-celular-novo.md`: ENTRA = backup do app do Bruno; instalar POR
   CIMA `~/Library/Caches/p1fast-dd-carro-novo-20261030/Build/Products/Debug-iphoneos/p1fast-ios.app` (devicectl
   A89E6EDD…); COMMIT-OFICIAL=92ce56129 + `git -C fonte checkout --detach 92ce56129` (Flávio recebe na renovação ~31/10
   16h); merge da branch na linha oficial. NÃO ENTRA: sementes de exemplo, nuvem, iPhone do Flávio agora.
3. Explicar ao Flávio sem a palavra "equipe"; frase pronta.

## RETOMADA 1030-0114 (30/10/2026 01:16, conversa nova depois do /clear)
- Pedido: continuar do PRÓXIMO PASSO do passe `~/.claude/retomadas/20261030-0114-p1fast.md` — régua
  conferir-carro-celular-novo.sh + 2 controles, PACOTE-carro-celular-novo.md + frase, explicar sem "equipe".
- Território conferido: `p1fast-cartao-delta`, mesma janela (ttys006), viva; régua somada à reserva 01:16.
  Produção: nada; instalação no celular só com a frase dele.
- 01:1x régua `~/Projetos/p1fast-backups/conferir-carro-celular-novo.sh` (time no banco, Bolinha ligado ao time, outros
  carros 0, foreign_key_check vazio). Controles: cópia atual do Bruno = REPROVADO (saída 1); cópia montada com time +
  Bolinha = APROVADO (0); Bolinha sem o time = REPROVADO (1). Controles no scratchpad c6d19d94…/controle-*.
- 01:1x ACHADO E CORRIGIDO (reincidência de 11/07): o compilado de 01:02 saiu SEM a chave da nuvem (Info.plist
  example.supabase.co / REPLACE_ME) — o worktree não tem o .env.xcconfig (não versionado). Também a fonte da rotina do
  Flávio nunca teve → a renovação de 31/10 instalaria app sem nuvem. Chave copiada (ignorada pelo git, status limpo);
  app do Bruno recompilado 01:21 COM a chave, perfil com os 2 iPhones, vence 06/11 01h08.
- Rotina `reassinar.sh` (backup .bak-antes-chave-da-nuvem-20261030): garantir_chave antes de compilar, recompila se o
  app pronto não tiver chave, RECUSA instalar app sem chave; `--tem-chave <app>`; catraca 15/15; controles reais:
  compilado de teste 01:09 = 1, oficial 26/10 = 0. Compilação de teste da fonte 01:2x: tem-chave 0, 2 aparelhos, fonte limpa.
- Gancho novo `~/.claude/hooks/p1fast-app-com-chave.py` (PreToolUse Bash, settings.json backup
  .bak-antes-p1fast-app-com-chave-20261030) + catraca `provas-p1fast-app-com-chave.py` 12/12 (antes de ligar: 11/12).
- PACOTE `~/Projetos/P1 Fast/.claude-exec/PACOTE-carro-celular-novo.md` escrito; PACOTE-app-celular-bruno.md carimbado
  MIGRADO (29/10 23:47); registro-correcoes.md do projeto + mapa-publicacao-p1fast.md atualizados.
- FALTA: frase do Flávio → executar o pacote (backup, instalar por cima, Bruno abre, régua, COMMIT-OFICIAL, merge).
  Depois: cartão do delta.
- 08:47 FRASE DO FLÁVIO no chat: "MIGRAR PARA PRODUÇÃO: P1 Fast conserto do carro no celular do Bruno" (vale até ~10:47).
  Feitos: merge aeecb05c0 na linha oficial; COMMIT-OFICIAL=92ce56129 + fonte. Bruno: celular desligado do Mac às 08:47;
  espera até 10:40 instala sozinha quando aparecer. Resultado no PACOTE (seção "Resultado — 30/10/2026").
- 10:40 espera esgotou sem o celular do Bruno; nada instalado nele. PARCIAL: merge + rotina do Flávio feitos; instalação
  no Bruno pede a frase de novo (a de 08:47 vence ~10:47). Cartão do delta liberado 08:5x para a janela
  «P1FAST - delta no centro tela 10.7» (pedido dela; caminho cartao-delta-volta solto da reserva).
- 10:46 2ª frase; esperas até 12:46:08 sem o celular do Bruno no Mac — nada instalado. Pendência com gatilho NÃO cabe:
  o vigia só aceita gatilho sql_dev/horario (pendencia.sh) e o que falta é o aparelho no cabo + a frase dele.

- 21:43 PONTO DE PARADA 1030-2143: correções "sem senha nem PIN" escritas em DEV (`083c9d54e`, branch claude/sem-senha-nem-pin-20261030), sem compilar; auditoria profunda entregue (P1 Fast/.claude-exec/auditoria-profunda-20261030.html). Próximo: passe ~/.claude/retomadas/20261030-2143-p1fast.md.

## RETOMADA 1030-2143 (30/10/2026 21:44, conversa nova depois do /clear)
- Passe dizia: correções sem PIN escritas em `083c9d54e`, sem compilar. Conferido: branch claude/sem-senha-nem-pin-20261030,
  diff = SessionManager (signOut limpa pessoa), ContentView (recarrega eventos/pilotos/combustíveis), HubMockLauncher (cadastro só nome,
  checklist lembra nome). Território: nada desta janela; nenhum outro dono no worktree.
- 21:46 compilado (iPhone do Bruno no destino): BUILD SUCCEEDED; chave 0; perfil 2 iPhones, vence 06/11 01h08.
  Régua base 253586b4a × 083c9d54e: podeSalvar exige PIN 1→0; selo 1→0; texto "seu PIN" 1→0; checklist lembra nome 0→1; signOut 0→1.
  Strings no app: novo "Cada um com seu papel." 1 / velho 0; controle app 253586b4a: velho 1 / novo 0.
  Pedidos de PIN que sobram: PersonLoginView (precisaLoginPessoa=false), PINLoginView (--p1-login-pin), portão do checklist (--p1-pin-gate) = 0 caminho real.
  Núcleo: 614 ok / 1 fail (PERSIST-03, a mesma antiga). Package.resolved restaurado.
- ACHADO E CORRIGIDO: conta da nuvem vencida (1 h) + sem internet → bootstrap caía na tela de e-mail e senha (SDK 2.48.0 lança URLError
  na renovação). Agora fica na conta guardada só com URLError; conta encerrada o SDK apaga → login. Prova permanente
  ios/provas/sessao-sem-internet/provar.sh (arquivo real por link + controle 253586b4a).
- Painel p1fast-conta-sem-senha-2152 aberto 21:52 (celular novo: entra sozinho A rec / botão único B / como está C).
- 21:5x PAINEL RESPONDIDO: Opção A — celular novo ENTRA SOZINHO, sem tela nenhuma (histórico gravado). Plano (nada escrito ainda;
  cópias em scratchpad db43bc3f…/*.antes-entra-sozinho):
  1. SessionManager: constantes contaEmail/contaSenha (as do botão de teste LoginView.swift:319, Flaviomarques@me.com) +
     `entrarSozinho()` (state=.restoring; signIn); bootstrap: sem conta / conta recusada → entrarSozinho (URLError+guardada = fica).
  2. ContentView rootView `.unauthenticated` → tela sem senha "Primeira entrada precisa de internet" + "Tentar de novo"
     (struct nova DENTRO de LoginView.swift ou ContentView.swift — arquivo novo exige 4 entradas no project.pbxproj).
  3. SincronizacaoView.contaSection: tira o botão "Sair" (mantém o e-mail).
  4. Prova ios/provas/sessao-sem-internet: + cenário "celular novo sem internet → não autentica, sem senha" e "celular novo com nuvem
     (servidor falso em Python no provar.sh, POST /auth/v1/token) → entra sozinho com a conta"; controle 253586b4a reprova.
  5. Recompilar (SessionManager mudou depois do build 21:46), régua, commit, PACOTE-sem-pin-no-cadastro.md (renomear frase para
     "P1 Fast sem senha nem PIN no app"), frase.
- Prova da conta sem internet (1ª versão, 3 cenários) estava na fila às 21:5x — resultado em scratchpad db43bc3f…/prova-sessao.log.
- prova 1ª versão: RESULTADO: REPROVADO (atual=1 esperado 0; controle=1 esperado 1)
- TRIAGEM 1ª rodada: REPROVADO 1/3 nos dois lados, inclusive o controle 'conta válida' → RÉGUA ERRADA (SupabaseClient usa chave sb-<host>-auth-token; a prova guardava em supabase.auth.token). Corrigido storageKey no main.swift; NÃO rodada de novo ainda.
- 21:55 PONTO DE PARADA 1030-2155: passe ~/.claude/retomadas/20261030-2155-p1fast.md (opção A a implementar; prova a rodar de novo).

## RETOMADA 1030-2155 (30/10/2026 ~22:0x, conversa nova depois do /clear)
- Passe dizia: opção A a implementar; conserto URLError no SessionManager sem commit; prova com storageKey corrigido, não rodada.
- Conferido agora: git status = SessionManager.swift modificado (só o bloco URLError) + ios/provas/ novo; HEAD 083c9d54e.
  main.swift da prova já com storageKey "supabase.auth.token". Território: p1fast-sem-pin = esta janela (viva).
- Produção: nada. Frases anteriores (08:47/10:46) vencidas.
- 22:0x OPÇÃO A ESCRITA: SessionManager contaEmail/contaSenha + entrarSozinho (bootstrap sem conta/conta recusada → entra);
  EntradaSemSenhaView no fim do LoginView.swift; ContentView .unauthenticated → tela nova; SincronizacaoView sem "Sair".
  Prova sessao-sem-internet ampliada (nuvem_falsa.py): atual 6/6, controle 253586b4a 2/6 → APROVADO (scratchpad a1a32493…/prova-sessao-2.log).
- 22:02 compilado BUILD SUCCEEDED (DD p1fast-dd-sem-senha-nem-pin-20261030); tem-chave 0; perfil 2 iPhones, vence 06/11 01h08.
  Régua de textos -Fx: novo tela 1 / cadastro novo 1 / velho 0; controle app 17:04: 0 / 0 / 1. Núcleo não mudou desde 21:4x.
- Senha 121212 da conta única: memória project_p1fast_auth_decisao (curl 09/05); não refeita no ar (criaria sessão).
