# MIGRAR PARA PRODUÇÃO: P1 Fast conta própria do iPhone

> Status: MIGRADO em 06/11/2026 21:32 — conta criada na nuvem e app f0923fa7e instalado no iPhone do Flávio, com a frase dele
> do dia (chat 06/11 ~21h27). Detalhe em «Resultado» no fim.
> Origem: item 6 «nuvem segura» da fila da arquitetura (`.claude-exec/gestao-arquitetura-20261105/PLANO.md`, blocos
> «RETOMADA 1106-2049» e «RETOMADA 1106-2059»).

## O que é
Hoje o app do iPhone entra na nuvem com a conta PESSOAL do Flávio, e a senha estava escrita no código (GitHub público).
Ele trocou a senha às 13h09 de 06/11 — desde então o app instalado no iPhone não entra mais (esperado, decisão C).
Este pacote dá ao iPhone uma conta SÓ DELE (`iphone-flavio@p1fast.invalid`, admin do time c027a716 — o mesmo nível da
conta de hoje), com a senha fora do git, e instala a versão do app que lê essa conta da instalação.

## As peças (conferidas 06/11 21:01)
- App: commit `f0923fa7e` na linha oficial `claude/fase2-ia-temperatura` (cherry-pick de `183997134`; 6 arquivos de
  `ios/`; entre o instalado `8e82a251c` e `f0923fa7e`, `ios/` muda só nesses 6 — sem carona).
- Conta: `/Users/imac/Projetos/p1fast-backups/conta-iphone-20261106/` (pasta 700, fora do git):
  `conta.env` (600: CONTA_ID, CONTA_EMAIL, CONTA_SENHA — 32 letras/números) e `criar-conta-iphone.sql` (600, só o hash
  bcrypt; md5 `4faa6e376da41300dc3f0d99e8307f93`; travas dentro: exige 1 conta antes, conta inexistente, 1 admin no c027).
- Prova local: `tools/prova-local-conta-do-aparelho.sh` (worktree `nuvem-segura`, commit `39dacf804`), servidor de login
  na versão da nuvem (v2.197.0) e `ensure_personal_team` copiada do ar — rodada 2 = 17/17 APROVADO
  (`.claude-exec/gestao-arquitetura-20261105/item6/conta-do-iphone/prova-conta-iphone-rodada2.txt`; rodada 1 16/17 = régua, triada).
- Executor da nuvem: `supabase db query --linked` e MCP rodam como `postgres` (lido 21h0x, só leitura) = o papel da prova.

## ENTRA
a. Criar a conta na nuvem: `md5 -q criar-conta-iphone.sql` = `4faa6e37…` e então, do checkout principal (vínculo
   `fvhwltzhytpnhlqbttmd`): `supabase db query --linked -f /Users/imac/Projetos/p1fast-backups/conta-iphone-20261106/criar-conta-iphone.sql`
   (o arquivo roda como está; o hash nunca passa pela conversa).
b. Conferência só leitura: 2 contas; 1 identidade `email` da conta nova; vínculo admin dela no c027; nenhum time novo (2 times).
c. Teste de entrada pelo Mac: `POST /auth/v1/token?grant_type=password` com a senha lida do `conta.env` por variável
   (nunca impressa) → 200 e `user.id` = CONTA_ID; depois `POST /auth/v1/logout` dessa entrada.
d. Cópia `.bak-antes-conta-do-iphone-20261106` dos 2 `.env.xcconfig` (checkout principal e `fonte` da rotina) e
   acrescentar `P1FAST_CONTA_EMAIL` / `P1FAST_CONTA_SENHA` nos dois (a rotina só copia o arquivo quando falta na fonte —
   por isso os dois).
e. Versão oficial da rotina: `COMMIT-OFICIAL` `8e82a251c` → `f0923fa7e` (backup `COMMIT-OFICIAL.bak-antes-conta-do-iphone-20261106`)
   + `git -C /Users/imac/Projetos/p1fast-reassinar-celular/fonte checkout --detach f0923fa7e`, no mesmo comando
   (a rotina roda de hora em hora; se rodasse entre os dois passos precisando reinstalar, recusaria).
f. **Forçar a compilação nova** (achado 21h0x): o app compilado de 06/11 00:56 vale até 13/11 00:56 (> 144 h), e com
   isso o `--agora` REINSTALARIA esse app antigo, sem a conta (Info.plist sem `P1FAST_CONTA_EMAIL`, lido 21h0x). Mover
   `~/Library/Caches/p1fast-dd-reassinar-celular/Build/Products/Debug-iphoneos/p1fast-ios.app` para
   `…/p1fast-ios.app.bak-antes-conta-do-iphone-20261106` → a rotina não acha app válido e compila da fonte.
   Com o iPhone perto e desbloqueado: `/Users/imac/Projetos/p1fast-reassinar-celular/reassinar.sh --agora`.
   Antes de dar por instalado: Info.plist do app novo com `P1FAST_CONTA_EMAIL` = CONTA_EMAIL e senha de 32 (sem imprimir);
   `reassinar.sh --tem-chave` = 0; `log.txt` com «INSTALADO».

## NÃO ENTRA
- Celular do Bruno (app vencido em 05/11 — outro pedido), notebook, TV do box.
- Regras da nuvem (0058), fechar o cadastro aberto (`disable_signup`), GitHub, tirar a conta pessoal do Flávio.
- Página de troca de senha (já usada por ele às 13h09; roda no Mac, não vai para o ar).
- Mudar a lógica do `reassinar.sh` (o furo do item f fica anotado em «Riscos»; aqui só se contorna movendo o app).

## Validação pós-publicação
1. Nuvem: `auth.users` = 2, conta nova com `email_confirmed_at`; vínculo admin c027; times = 2 (sem «Equipe pessoal» nova).
2. Depois de o Flávio abrir o app no iPhone: registro de login da nuvem (auth_logs, só leitura) com `POST /token` 200 da
   conta nova; `ensure_personal_team` devolve c027 (times continua 2).
3. Tela do iPhone: abre na tela inicial com os dados do time, e não em «Instalação sem a conta do aparelho»
   (texto de `LoginView.swift:287`; confirmação visual dele).
4. Rotina: `reassinar.sh --testar` = 45/45 (medido 21h0x, 13 s, antes da migração); fonte em `f0923fa7e` sem alteração (BATE).

## Desfazer
- Conta: `delete from auth.users where id = '<CONTA_ID do conta.env>';` (identidade e vínculo saem junto, ON DELETE CASCADE;
  provado na prova local: volta a 1/1/2/1).
- Rotina: `COMMIT-OFICIAL` do `.bak` + `git -C fonte checkout --detach 8e82a251c`; os 2 `.env.xcconfig` das cópias em `/Users/imac/Projetos/p1fast-backups/conta-iphone-20261106/env.xcconfig-{principal,fonte}.bak-antes-conta-do-iphone-20261106`;
  app antigo de volta do `.bak` do item f.
- Atenção: a versão `8e82a251c` usa a senha antiga, que não vale mais desde 13h09 — desfazer o app NÃO devolve a nuvem ao iPhone.

## Riscos e limites
- iPhone longe/bloqueado (21h01: `unavailable`): os itens a–e sobem sem ele; o f espera o aparelho. A frase vale 2 h.
- Furo da rotina (não corrigido aqui): desde o perfil novo de 06/11, trocar a versão oficial NÃO força compilar enquanto
  o app compilado vale mais de 144 h. Toda migração de app pela rotina precisa do item f até a rotina ser consertada.
- A rotina não confere a conta no app (só a chave da nuvem): app compilado sem `P1FAST_CONTA_*` instalaria e não entraria.
  Coberto aqui pela conferência do item f e pelos 2 `.env.xcconfig`.
- Cadastro da nuvem continua aberto (qualquer conta nova ganha time próprio) — outro item da fila.

## PROD_RELEASE_PLAN — 06/11/2026 21h2x (frase do Flávio no chat desta janela, 06/11 ~21h27; vale até ~23h27)
- O que será migrado: a conta própria do iPhone na nuvem (1 conta + 1 identidade + 1 vínculo admin c027) e o app
  `f0923fa7e` no iPhone do Flávio pela rotina de renovação.
- Origem em desenvolvimento: arquivo `/Users/imac/Projetos/p1fast-backups/conta-iphone-20261106/criar-conta-iphone.sql`
  (md5 4faa6e37…, prova local 17/17); commit `f0923fa7e` na linha oficial `claude/fase2-ia-temperatura`.
- Destino em produção: nuvem `fvhwltzhytpnhlqbttmd` (vínculo do checkout principal conferido 21:28); iPhone do Flávio
  `2D6E7A3B-1449-5BE6-8D82-18F969ED0CCB` (connected 21:28) via `~/Projetos/p1fast-reassinar-celular/`.
- Arquivos/serviços afetados: `auth.users`, `auth.identities`, `public.usuarios_time` (só inserção); `COMMIT-OFICIAL` e
  `fonte` da rotina; os 2 `.env.xcconfig`; app `com.flaviomarques.p1fast` no iPhone dele.
- Banco afetado: nuvem de produção, 3 linhas novas; nenhuma alteração ou exclusão. Migration: não (arquivo de dado fora do git).
  Risco de perda de dados: não — só acrescenta; o app novo usa o mesmo time c027 e o banco local do iPhone fica (instalação por cima).
- Plano de rollback: seção «Desfazer» acima.
- Teste feito em desenvolvimento: prova local 17/17 (nuvem local na versão do ar, papel postgres = o do executor);
  catraca da rotina 45/45; guarda-das-mudancas APROVADO (nada a conferir).
- Validação pós-deploy: seção «Validação pós-publicação» acima.
- Janela/restrição operacional: iPhone perto e desbloqueado para a instalação.
- Backup do escopo: retrato da nuvem antes (1 conta, 0 da conta do iPhone, 2 times — 21h0x); `COMMIT-OFICIAL.bak-…`,
  `.env.xcconfig.bak-…` (2), `p1fast-ios.app.bak-…` (item f).

## Resultado — 06/11/2026
- 21:28:50 conferência: vínculo `fvhwltzhytpnhlqbttmd`; iPhone `connected`; guarda-das-mudancas APROVADO (nada a conferir).
- 21:29:21 (a) md5 4faa6e37… conferido; `supabase db query --linked -f criar-conta-iphone.sql` sem erro (travas do arquivo passaram).
- (b) nuvem, só leitura: 2 contas, conta nova confirmada (`authenticated`), 1 identidade `email`, vínculo `c027a716:admin`, 2 times.
- 21:29:40 (c) entrada pelo Mac 200 (id e e-mail conferem), saída dessa entrada 204; controle senha errada = 400.
- (d) 2 `.env.xcconfig` com `P1FAST_CONTA_*` (senha 32, e-mail confere, modo 600); cópias de antes = conteúdo antigo (md5),
  movidas para fora do repositório (`p1fast-backups/conta-iphone-20261106/`, 600) — estavam aparecendo como arquivo novo no git;
  nenhum commit as levou (`git log --all` vazio).
- (e) `COMMIT-OFICIAL` 8e82a251c → f0923fa7e (bak `COMMIT-OFICIAL.bak-antes-conta-do-iphone-20261106`); fonte em f0923fa7e, sem alteração.
- 21:30:15–21:30:52 (f) app antigo em `…/p1fast-ios.app.bak-antes-conta-do-iphone-20261106`; `reassinar.sh --agora` compilou (versão
  f0923fa7e) e INSTALOU (vale até 13/11 00:56, perfil reaproveitado). App novo: e-mail e senha da conta conferem, `--tem-chave` 0,
  texto «sem a conta do aparelho» presente no app novo e ausente no antigo (controle). `info apps` mostra com.flaviomarques.p1fast.
- 21:31:16 app aberto no iPhone pelo Mac (`devicectl process launch`); 21:31:17 a nuvem registra a entrada da conta nova
  (sessão com user_agent `p1fast-ios/1 CFNetwork…`, 1 token vivo); times continua 2 → nenhum time pessoal novo.
- Conferência de escopo (21:31): contas 2 / identidades 2 / times 2 / vínculos 2 (antes 1/1/2/1); nenhuma outra conta mexida nos
  últimos 30 min; vínculo da outra conta intacto (1). Rotina `--testar` 45/45; fonte = oficial. Vínculo da nuvem inalterado
  (projeto único, não foi religado). Nada fora do ENTRA.
- Falta só o olhar dele: o app no iPhone abre na tela inicial (não «Instalação sem a conta do aparelho»).

**MIGRADO EM PRODUÇÃO 06/11/2026 21:32 (frase de ~21h27 já usada).**
