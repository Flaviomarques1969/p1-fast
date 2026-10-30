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
