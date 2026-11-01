# PROD_RELEASE_PLAN — 31/10/2026 23:02:03 (relógio do comando; frase dele no chat desta conversa ~23h00)

Frase (dele, no chat, hoje): `MIGRAR PARA PRODUÇÃO: P1 Fast volta calculada sozinha na nuvem` = cabeçalho de
`.claude-exec/PACOTE-volta-sozinha.md`. Escopo = ENTRA / NÃO ENTRA do PACOTE (manifesto também no chat).

PROD_RELEASE_PLAN:
- O que será migrado: (1) função da nuvem `volta-sozinha` (index.ts sha256 04046b04…, orquestra.mjs ff718d19…,
  cerebro.bundle.mjs a7cb6055…), sem verificação de chave; (2) migration `0055_volta_sozinha.sql` (sha256 dc466012…).
  NADA das 13 funções existentes, app, notebook, TV, GitHub, outras migrations.
- Origem em desenvolvimento: worktree ~/Projetos/p1fast-worktrees/volta-sozinha, branch claude/volta-sozinha-20261031,
  commit fd3a6edac (git diff da obra contra o commit = vazio às 31/10/2026 23:02:03).
- Destino em produção: projeto Supabase p1-fast `fvhwltzhytpnhlqbttmd` (única nuvem; vínculo do checkout principal desde
  08/05/2026). Função por `supabase functions deploy --project-ref`; banco por `supabase db query --linked -f` no checkout
  principal + linha em supabase_migrations.schema_migrations (version, name, statements).
- Arquivos/serviços afetados: 1 função nova; nenhuma variável de ambiente nova (usa SUPABASE_URL e SUPABASE_SERVICE_ROLE_KEY,
  as mesmas da sync v17).
- Banco afetado: sim — instala pg_net (schema extensions) e pg_cron (pg_catalog); CRIA tabela volta_sozinha (RLS, leitura
  aberta, sem escrita), 7 funções volta_sozinha_* (6 só service_role; disparar só do dono), agendamento cron 'volta-sozinha'
  * * * * *. Não altera estrutura de tabela existente. Depois, o relógio INSERE 5 voltas (fonte volta-sozinha) na sessão
  462866a8 e 3 linhas em volta_sozinha.
- Migration necessária: sim — 0055.
- Risco de perda de dados: não. Nas voltas, a função só atualiza/apaga as linhas que ela gravou (fonte=volta-sozinha +
  gravação); antes: 139 voltas no total, 0 dela, 0 na 462866a8 (antes/contagens.json).
- Plano de rollback: (1) select cron.unschedule('volta-sozinha'); (2) delete from public.voltas where
  tempos_por_parcial->>'fonte'='volta-sozinha'; (3) supabase functions delete volta-sozinha --project-ref fvhwltzhytpnhlqbttmd;
  tabela/funções podem ficar (sem relógio ninguém chama) ou drop; extensões ficam (inofensivas).
- Teste feito em desenvolvimento: tools/prova-local-volta-sozinha.sh 17/17 APROVADO (19h58), E2E 19/19, relógio 4/4,
  node-smoke-volta-sozinha 81/81, smoke:arquitetura 40/40; controle de DNS nos dois sentidos.
- Validação pós-deploy: volta_sozinha 3 linhas pronta, sessão 462866a8 time c027a716; 5 voltas 1..5, melhor 157341 ms,
  ideal 154942 ms, volta do box inválida; net._http_response 200; funções da nuvem = antes + volta-sozinha; migrations =
  antes + 0055; voltas fora da 462866a8 = 139 (iguais).
- Janela/restrição operacional: sábado 31/10 ~23h, ninguém na pista. Fila de 3 dias = só as 3 gravações de 31/10
  (antes/fila-3-dias.json). Frase vale até ~01h00 ou até o carimbo MIGRADO.
