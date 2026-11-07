# MIGRAR PARA PRODUÇÃO: P1 Fast volta calculada sozinha na nuvem

> Status: MIGRADO EM PRODUÇÃO 31/10/2026 23:07:50 (frase dele no chat ~23h00 — JÁ USADA). Função volta-sozinha v1 + 0055 no ar 23:02;
> relógio processou as 3 gravações de 31/10 sozinho (5 voltas na 462866a8). Antes: PRONTO E PROVADO EM DESENVOLVIMENTO 19h59.
> Ordem que vale: item 1 do plano aprovado em 31/10 (painel `p1fast-ideias-positivas-1840`): "pouco depois de o carro
> parar, o app do celular avisa: tempo de cada volta, volta ideal e onde perdeu — sem ninguém abrir e escolher a sessão".
> Este pacote é a 1ª parte: a NUVEM calcula as voltas sozinha e grava na sessão do app. Mostrar "onde perdeu" no app e o
> aviso no celular são as etapas seguintes (não entram aqui).
> Ficha da obra: `.claude-exec/ultima-tarefa-pagina-volta-sozinha-20261031.md`.

## O que é
1. O notebook já sobe cada gravação inteira para a nuvem (`sessao_dumps`), ~4 min depois de o carro parar.
2. Agora um relógio do banco (de 1 em 1 minuto) vê que chegou gravação nova COMPLETA e chama uma função da nuvem.
3. A função faz a MESMA conta da página da volta (tempo de cada volta, melhor, volta ideal, setores e trechos) e grava as
   voltas na sessão que o app abriu naquele dia, no time real do carro. O celular recebe as voltas na próxima descida.
4. Sem gravação nova, o relógio não chama nada.

## Peças (branch `claude/volta-sozinha-20261031`, worktree `~/Projetos/p1fast-worktrees/volta-sozinha`)
- `supabase/migrations/0055_volta_sozinha.sql` — extensões pg_net e pg_cron; tabela de controle `volta_sozinha`;
  6 funções do banco que só a chave de serviço chama + `volta_sozinha_disparar()` (só o dono do banco); agendamento
  `volta-sozinha` de 1 em 1 min. Não altera nenhuma tabela existente; nas voltas só mexe nas que ELA gravou
  (`tempos_por_parcial.fonte = 'volta-sozinha'`).
- `supabase/functions/volta-sozinha/` — `index.ts` + `orquestra.mjs` + `cerebro.bundle.mjs` (a conta, gerada de
  `web/command-box/cerebro/volta-sozinha.js` e vizinhos; o cabeçalho carimba o sha256 das 14 fontes).
- `supabase/config.toml` — `[functions.volta-sozinha] verify_jwt = false` (o relógio não carrega chave).

## ENTRA
1. Foto do ar ANTES (só leitura) em `.claude-exec/migracao-volta-sozinha/antes/`: lista de migrations, lista das funções
   da nuvem, extensões, `voltas` da sessão 462866a8 (31/10 ~19h5x: 0 voltas; pg_net/pg_cron não instalados; função e tabela
   não existem).
2. Publicar a função PRIMEIRO (o relógio já acha quem chamar):
   `supabase functions deploy volta-sozinha --project-ref fvhwltzhytpnhlqbttmd --no-verify-jwt` (na worktree).
3. Aplicar a 0055 pelo checkout principal (receita do mapa de publicação): `supabase db query --linked -f
   <worktree>/supabase/migrations/0055_volta_sozinha.sql` + registrar em `supabase_migrations.schema_migrations`
   (0055 volta_sozinha). Conferir sha256 do arquivo aplicado = o do commit da obra.
4. Esperar o relógio (até ~5 min): as 3 gravações de 31/10 ainda estão na janela de 3 dias da fila até 03/11 11h15,
   11h34 e 13h43 (Brasília). Depois disso, reprocessar uma a uma com a chave de serviço (`POST {gravacao, forcar:true}`).

## NÃO ENTRA
- App do iPhone (nenhuma tela muda; o "onde perdeu" e o aviso no celular são etapas seguintes, com chave APNs).
- Notebook / cockpit, TV do box (`p1box`), página da volta, as 13 funções da nuvem que já existem (`sync` v17, `pull` v12 e as outras 11 — lista lida 31/10 ~19h5x).
- Nenhuma tabela existente muda de estrutura; nenhuma gravação antiga (fora da janela de 3 dias) é reprocessada.
- Linha oficial do git (`claude/fase2-ia-temperatura`): a branch da obra nasceu de outra linha (150 commits de diferença);
  juntar à oficial é passo de desenvolvimento à parte, só com os arquivos da obra — nunca merge inteiro.

## Validação (no ar)
1. `volta_sozinha`: 3 linhas `pronta`, sessão do app 462866a8, time c027a716 (real do carro).
2. Sessão 462866a8 com 5 voltas, números 1..5, melhor 157,341 s, volta ideal do dia 154,942 s; volta do box inválida.
3. `net._http_response`: chamadas da função com 200; relógio sem chamada depois da fila vazia.
4. Foto DEPOIS das funções da nuvem: só `volta-sozinha` nova; as outras 13 iguais à foto ANTES.

## Riscos
- A função fica aberta sem chave (o relógio do banco não carrega chave). Sem a chave de serviço ela só faz o que o relógio
  faria: processar UMA pendente por chamada; o banco garante uma chamada por gravação (reivindicar). Reprocessar exige a chave.
- Limite de processamento da função da nuvem: gravação de 14 min mediu ~350 ms de conta (limite 2 s); acima de ~60 min de
  gravação é risco (estimativa). Se estourar: a linha fica `erro`, tenta 3 vezes e NADA é gravado nas voltas (gravação atômica).
- Reaplicar a 0055 repõe o comando do relógio no endereço padrão (o do ar) — esperado no ar; só importa em prova local.

## Desfazer
1. Parar o relógio sem apagar nada: `select cron.unschedule('volta-sozinha');`
2. Apagar as voltas que ela gravou: `delete from public.voltas where tempos_por_parcial->>'fonte' = 'volta-sozinha';`
3. Se quiser tirar tudo: `supabase functions delete volta-sozinha --project-ref fvhwltzhytpnhlqbttmd`; a tabela
   `volta_sozinha` e as funções `volta_sozinha_*` podem ficar (sem relógio, ninguém as chama).

## Resultado (desenvolvimento)
- Commit da obra: `fd3a6edac` (branch `claude/volta-sozinha-20261031`, só local, sobre auto-saves `f8d66c226`/`2790403f2`;
  ponto de partida `b0c3f1d2a`). sha256 da 0055 = `dc4660123dab8a79a0ae3e46cdc694f9d2f11e44cc5ac041e1693430f64e3202`.
- 31/10 19h58 `bash tools/prova-local-volta-sozinha.sh` (refaz tudo do zero no colima, rede sem internet):
  **RESULTADO: 17/17 — APROVADO, saída 0** (scratchpad dcdba463…/prova-local-completa-2.txt). Dentro: E2E da função contra
  a API local 19/19; relógio pg_cron → pg_net → função → banco processou as 3 gravações SOZINHO, chamadas 200, 5 voltas 1..5,
  melhor 157,341 s, ideal do dia 154,942 s (régua 4/4); controles: público, login do app e chave de serviço barrados onde
  devem; função recusa reprocessar sem chave (403).
- A 1ª rodada (19:53) deu 15/17: as 2 falhas eram da RÉGUA (controle de DNS e leitura do relógio "|f" × "|false"); o
  sistema passou em tudo. Régua consertada; controle de DNS provado nos dois sentidos (rede aberta → acusa; rede interna →
  passa).
- `node tests/node-smoke-volta-sozinha.mjs` 81/81 APROVADO (inclui o conserto da renumeração: antes 79/81, depois 81/81);
  `npm run -s smoke:arquitetura` 40 ok / 0 fail.
- Ar lido 31/10 ~19h5x (só leitura): sessão 462866a8 com 0 voltas; pg_net/pg_cron não instalados; tabela e funções
  `volta_sozinha*` não existem; 13 funções da nuvem, nenhuma `volta-sozinha`; na janela de 3 dias da fila só as 3
  gravações de 31/10 (a de 28/10 20h13 UTC já está fora). Nada deste pacote está no ar.
- Arquivos da obra no git (`git diff --name-only b0c3f1d2a fd3a6edac`, 21): os do pacote acima + provas/ferramentas +
  cópia compacta das 3 gravações + `cerebro-pagina-volta.js` (web e cópia do app; o app NÃO é compilado nem instalado aqui).
- Ar medido de novo 31/10 20h00, antes de oferecer a frase (só leitura; consulta MCP no projeto fvhwltzhytpnhlqbttmd +
  `supabase functions list --project-ref`): migrations no ar terminam em 0054 (sem 0055); pg_net/pg_cron 0; funções
  `volta_sozinha*` 0; tabela `volta_sozinha` inexistente; voltas com fonte volta-sozinha 0; voltas da sessão 462866a8 0;
  13 funções ativas, nenhuma `volta-sozinha`. Nada deste pacote está no ar.

## Resultado (produção) — frase dele no chat 31/10 ~23h00
- 23:02:03 PROD_RELEASE_PLAN escrito (`migracao-volta-sozinha/PROD_RELEASE_PLAN.md`); foto ANTES 23:00:54 em `migracao-volta-sozinha/antes/`
  (13 funções; migrations até 0054; sem pg_net/pg_cron; 139 voltas, 0 na 462866a8; fila de 3 dias = só as 3 gravações de 31/10).
- 23:02:13–16 função `volta-sozinha` publicada (v1 ACTIVE); GET = 405 `use POST` sem chave (verify_jwt desligado).
- 23:02:40–44 0055 aplicada (`supabase db query --linked -f`, sha256 dc466012… = commit fd3a6edac); 23:03:11 registrada em
  schema_migrations (0055 volta_sozinha).
- O RELÓGIO PROCESSOU SOZINHO, 1 por minuto: 23:03 a curta das 11h11 (pronta, 0 voltas), 23:04 a manhã (4 voltas), 23:05 a tarde
  (1 volta); 3 respostas 200; 0 rodadas com falha; 23:06 rodou de novo SEM chamar a função (fila vazia, respostas seguem 3).
- Sessão 462866a8 (time c027a716): 5 voltas, números 1..5, tempos 162,586 · 158,672 · 157,341 · 177,037 (inválida "entrou no
  box") · 159,367 s = numeros.json; início 11:22:22 · 11:25:05 · 11:27:43 · 11:30:21 · 13:37:43 (Brasília) = análise; melhor
  157,341 s; resumo do dia na tarde: ideal 154,942 s (`depois/validacao-1.json`).
- Conferência de escopo: funções 13 → 14, só `volta-sozinha` nova, as 13 iguais (`depois/funcoes.txt`); migrations 54 → 55, só
  a 0055; extensões 5 → 7, só pg_cron 1.6.4 e pg_net 0.20.0; voltas 139 → 144, as 139 de antes intactas fora da sessão;
  sessao_dumps 1.492 (igual). Nada fora do manifesto.
- Celular: a descida `pull` v12 no ar lista `voltas` e anda por updated_at; as 5 têm updated_at da gravação → chegam na próxima
  sincronização do time. NÃO conferido com os olhos no celular.
- Vínculo: `supabase/.temp/project-ref` = fvhwltzhytpnhlqbttmd desde 08/05/2026 (única nuvem do P1 Fast; nada foi religado).
