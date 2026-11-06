# MIGRAR PARA PRODUÇÃO: P1 Fast relógio do GPS no notebook e na nuvem

> Status: PRONTO EM DESENVOLVIMENTO 06/11/2026 04h0x — catraca rodada 4 = 88 ok, 0 falha; nada no ar; frase entregue
> no fecho da janela «P1FAST - fila da arquitetura (item 3 relógio GPS)» (vale só com ELE escrevendo, no dia). Item 3 da fila da arquitetura
> (`.claude-exec/gestao-arquitetura-20261105/`, gerenciador: F1–F4 feitas; revisor APROVADO COM RESSALVAS, achados
> 1, 2, 3, 4, 6 e 7 consertados e provados por mutação; 5, 8 e 9 declarados abaixo).
> Pedido do Flávio: painel p1fast-fila-arquitetura-1540 (05/11 15h37), item 3 «relógio do GPS em tudo».
> **Substitui a frase do PACOTE-notebook-versao-unica** (item 1a): a versão do notebook deste pacote JÁ CONTÉM o pacote 1a
> inteiro (`0d82a2dd8` é ancestral de `8346198e4`). Com esta frase, a frase "P1 Fast notebook volta ideal e gravação do
> vídeo" NÃO é necessária; se ela já tiver sido usada antes, este pacote sobe por cima igual.

## O que muda para o piloto, o box e o celular
- **Tela do piloto:** nada novo além do que o pacote 1a já leva (volta ideal no cartão do centro; gravação do vídeo da
  Central de Pista no disco do notebook).
- **Gravação do notebook:** cada ponto do GPS passa a levar a hora do PRÓPRIO RaceBox (data/hora UTC que vem no quadro),
  não a do relógio do Windows. Motor, eventos, o nome da sessão e o início da gravação saem no mesmo relógio corrigido.
  Em 05/11 o relógio do notebook estava 5 dias e 4 horas atrasado (relatório da ponte carimbado «31/10/2026 13:46:51»
  baixado às 05/11 17:46:08): com esta versão a gravação sai com a data certa mesmo assim.
- **Nuvem (volta sozinha):** a conta das voltas passa a ler a hora do GPS (nas gravações antigas, a do quadro bruto
  guardado) e o banco escolhe a sessão do celular e o "dia" por essa hora — antes, com o notebook 5 dias atrás, a gravação
  ficava «sem sessão» e o celular não recebia as voltas. Carimbo novo: `volta-sozinha/3`.
- **Números de 31/10 (medido no iMac, `f5-item3/comparar-funcao-ar-base-item3.mjs`, 3 gravações inteiras):** tempos das 5
  voltas mudam no máximo 0,021 s; volta ideal 154,942 → 155,920 s (a ganhar 2,399 → ~1,40 s); a velocidade ponto a ponto
  deixa de ter picos (erro > 20 km/h em 23.838 de 36.650 pares pelo relógio do notebook × 5 pela hora do GPS). **Estes
  números só aparecem no celular se as voltas de 31/10 forem reprocessadas — isso NÃO entra aqui (decisão no painel).**

## Origem em desenvolvimento
- Branch **`claude/relogio-gps-20261106` = `8346198e4`** (worktree `~/Projetos/p1fast-worktrees/relogio-gps`, árvore limpa),
  sobre a linha única `16aea9986` (item 1b). Commits do item: `4611f367b`, `40abd314c`, `2b1ccda1e`, `4266983a1`,
  `286b1ac4e` (F3) + consertos do revisor `fb50da426` (1), `66be03188` (2), `2261bfff2` (3+4), `1801238ed` (6),
  `8346198e4` (7). Só no iMac: não está no GitHub (`git ls-remote origin` 06/11 03h4x: `main` 28388f235 e
  `claude/delta-continuo-20261030` f73e1d3bc; nenhuma `relogio-gps` nem `notebook-versao-unica`).
- Notebook hoje: `f73e1d3b` (relatório `~/Projetos/p1fast-ponte-notebook/recebidos/20261105-174819.txt`, linha 32 —
  último com versão); página-ponte `index.html` sha1 `892a450230c8` (conferido 06/11 03h4x).
- Nuvem hoje (lido 06/11 03h4x e de novo 04h0x, só leitura, MCP no projeto `fvhwltzhytpnhlqbttmd`): 56 migrations até 0056; 14 funções;
  `volta-sozinha` v2 (de 01/11, PACOTE-onde-perdeu, commit `20634e1c6`).

## ENTRA (nesta ordem — a nuvem vai ANTES do notebook)
1. Foto do ar ANTES (só leitura) em `.claude-exec/migracao-relogio-gps/antes/`: migrations, funções, as 5 voltas da
   volta sozinha (`tempos_por_parcial` inteiro + md5 das outras), fila `volta_sozinha`, texto das funções do banco
   `volta_sozinha_contexto`/`volta_sozinha_gravar`, e a resposta de `volta_sozinha_contexto('sessao-2026-10-31T14-19-34-408')`
   (função só de leitura, `stable`). Conferir que a fila NÃO tem gravação pendente (a 0057 derruba e recria a função do
   contexto; com fila vazia o relógio da nuvem não a chama no meio).
2. **0057** pelo checkout principal (receita do PACOTE-onde-perdeu):
   `supabase db query --linked -f /Users/imac/Projetos/p1fast-worktrees/relogio-gps/supabase/migrations/0057_volta_sozinha_contexto_hora_do_gps.sql`
   + registrar em `supabase_migrations.schema_migrations` (0057 volta_sozinha_contexto_hora_do_gps). sha256 do arquivo =
   `2b15028422d55de63dcbdea9ba5309f7b22c1e3d1c07044dc4cc685a3f97143c`. Troca SÓ a função `volta_sozinha_contexto`
   (ganha `p_inicio_ms`; sem ele faz a mesma conta da 0056 — a v2 no ar continua funcionando). Nenhuma tabela muda.
3. **Função `volta-sozinha` v3** (DEPOIS da 0057 — a v3 manda `p_inicio_ms`, que a 0056 não conhece):
   `supabase functions deploy volta-sozinha --project-ref fvhwltzhytpnhlqbttmd --no-verify-jwt` na worktree `relogio-gps`
   (branch @ `8346198e4`, sem alteração local). Mudam `orquestra.mjs` (manda `p_inicio_ms`) e `cerebro.bundle.mjs`
   (regerado; hora do GPS + `VERSAO volta-sozinha/3`); `index.ts` = o do ar (sha1 44b8320e nos dois).
   O bundle leva também a conta da pista da linha única (item 1b, `c1ef0880e`: geo/velocidade na casa única) — medido em
   31/10: ar × base = 0 voltas diferentes (mesmo hash de pacotes, trechos, dia e onde perdeu).
4. Enviar a branch `claude/relogio-gps-20261106` ao GitHub (`Flaviomarques1969/p1-fast`; não toca a `main`).
5. Página-ponte (`~/Projetos/p1fast-ponte-notebook/pagina/`, http://192.168.31.180:8080):
   - `relogio-gps.cmd` NOVO = cópia de `.claude-exec/ponte-relogio-gps/relogio-gps.cmd` (o `notebook-versao-unica.cmd` do
     pacote 1a com 5 linhas trocadas — 2, 6, 8, 10, 159: descrição, título, branch, log e aviso da demonstração; CRLF 165/165).
   - `index.html`: cartão novo no topo (`.claude-exec/ponte-relogio-gps/cartao-index.html`). Backup antes:
     `index.html.bak-antes-relogio-gps-20261106`. O botão do pacote 1a NÃO entra na página (ficou só no papel).
6. O notebook do Celta (clique do Flávio, injeção desligada, F5 ANTES) baixa a branch, compila o Cockpit (Debug e
   Release, x64), reinstala os ícones e abre a demonstração (`--demo`).
7. Arquivos que o notebook EXECUTA e mudam (os 22 de `git diff --name-only f73e1d3bc 8346198e4 -- windows/ web/teste-aparelhos/`):
   - Pacote 1a (10): `VoltaIdeal.cs`, `CockpitOrchestrator.cs`, `MelhorVoltaReferencia.cs`, `MainWindow.DeltaVolta.cs`,
     `MainWindow.Recordes.cs`, `VoltaIdealTests.cs`, `TelaPrimeiraVersaoTests.cs`, `servidor-video-local.ps1`,
     `web/teste-aparelhos/index.html`, `web/teste-aparelhos/gravador-video.js`.
   - Linha única (2): `T4000LiveDemo/LivePanel.cs` + `LivePanelTests.cs` (demonstração da T4000; não é a tela do piloto).
   - Item 3 (10): `RaceBoxUbxParser.cs`, `RelogioGps.cs` (novo), `SessionRecorder.cs`, `ReciboTv.cs` (novo),
     `SupabaseRealtimeChannel.cs`, `MainWindow.Live.cs`, `RaceBoxBleReader.cs` e os testes `QuadrosReais3110.cs`,
     `RelogioGpsItem3Tests.cs`, `ReciboTvItem3Tests.cs`.
   O resto da árvore também muda no disco do notebook (976 arquivos de `f73e1d3bc` a `8346198e4`: papéis de
   `.claude-exec/`, app do iPhone, telas do box/TV, nuvem) — o notebook não executa nenhum deles (o cockpit lê de `web/`
   só a fixture `passagens-bubi-brasilia.v1.json`, que não muda; a Central de Pista carrega só `web/teste-aparelhos/`).

## NÃO ENTRA
- **Reprocessar as voltas já guardadas de 31/10** (os números novos de 31/10 no celular) — decisão dele no painel da
  manhã; se ele escolher reprocessar, nasce um PACOTE à parte com frase própria.
- **TV do box (recibo da TV, replay da TV):** `cerebro-tv-sinal.js`, `cloud-bridge.js`, `replay-tv.js` e a Vista Piloto
  em modo TV ficam no código, NÃO sobem para o p1box. A TV do ar está na versão de 28/10 e a coluna do mapa está SEGURADA
  por ordem dele (PACOTE-tv-box-coluna-mapa) — montar a TV a partir desta linha levaria a coluna junto (carona). Decisão
  dele no painel (esperar a tela da TV × remendo só do recibo). Sem a TV nova, o notebook não recebe recibo e grava como
  hoje (o recibo é opcional nas duas pontas).
- Página da volta do celular (`web/volta/pagina-volta.html`): não está servida no ar nem dentro do app (item 9 da fila).
- `main`, Vercel (p1box, p1tv), as outras 13 funções da nuvem (inclusive `pull` e `sync`, que já estão no ar na versão da
  linha), nenhuma tabela, canal `cockpit-bubi-live`, app do iPhone, iPhone do Bruno, os outros botões da página-ponte,
  a cópia `C:\Users\flavi\p1fast-video`. Este manifesto e os papéis de `.claude-exec/`.
- Peças do FT450 na página-ponte (outra janela): `ft450*.html/.cmd/.ps1` e a rota `POST /arquivo` do `servidor.py`.

## Provas em desenvolvimento (iMac, 06/11/2026)
- **Catraca do item: `provas-item-3.sh`** → **rodada 4: 88 ok, 0 falha, rc=0** (06/11 03:51–04:0x, REF `8346198e4`) ·
  `.claude-exec/gestao-arquitetura-20261105/provas-item-3-rodada4-20261106.txt` (seção 12 = prova local da nuvem 28/28 —
  `prova-local-nuvem-rodada4-20261106.txt`). Rodada 3 = 86 ok, 1 falha: triagem 1/1 RÉGUA (a cópia da catraca ficava fora
  da pasta que o docker do Mac enxerga e a função subia vazia; provado com arquivo de controle); régua consertada, cópia
  `provas-item-3.sh.bak-antes-montagem-0355`.
- **Prova local da nuvem** (`bash tools/prova-local-volta-sozinha.sh`, Supabase local no colima, rede sem internet) em
  `8346198e4`: **28/28 APROVADO rc=0** (e2e 39/39 — inclui a cópia «notebook 5 d 4 h atrás COM o quadro» = sessão
  achada; relógio pg_cron 8/8) — `gestao-arquitetura-20261105/prova-local-nuvem-conserto7-20261106.txt`. Na base
  `286b1ac4e`, antes do conserto (1): 20/22.
- **Domínio do cockpit 765/765** (Domain; inclui I3_P2 com 8 casos do byte @22, R7 atraso do Bluetooth × pulo real, R8
  Windows acerta a hora sem RaceBox). Tela WinUI compila no Mac 0/0 (sabotada = CS1061).
- **Cérebro:** hora-do-gps 43/43 (trechos máx 0,090 s pela hora do GPS × 0,913 s pelo relógio do notebook, contra a
  Doppler; ideal 155,920 × Doppler 156,181 × notebook 154,942); volta-sozinha 122/122; canal-recusa 31/31; tv-honesta
  51/51; arquitetura 45/0.
- **Mutações que reprovam (régua viva):** (1) sem `p_inicio_ms` = sem-sessão; (2) 5/5 (ponte antiga, trava por
  `includes`, sem trava, recusa tudo, sem conta); (3)+(4) 5/5; (6) fonte+pacote de volta a /2 = 120/122; (7) C# 4/4 e JS 4/4.
- **Revisor independente:** APROVADO COM RESSALVAS, nenhum achado alto —
  `.claude-exec/gestao-arquitetura-20261105/revisor-item-3-20261106.md`.
- **NÃO provado no Mac:** o Bluetooth real do Windows (avisos concorrentes, picos de atraso); a compilação no notebook; a
  função SQL no Postgres do ar (provada no Postgres local da prova); o recibo pelo Supabase Realtime de verdade (só com
  socket falso); início a frio do RaceBox (não há gravação desse caso).

## Limites declarados (achados baixos do revisor que ficam)
- (5) Gravação nova: um ponto carimbado antes de o relógio do GPS existir, mas escrito depois do evento `gps` (avisos
  concorrentes do Bluetooth), fica no relógio do notebook — um ponto isolado, não a gravação.
  O vídeo e o trecho antes do 1º GPS usam a 1ª diferença: se o Windows acertar a hora no meio da sessão, os vídeos depois
  do acerto ficam deslocados pelo tamanho do pulo.
- (8) Replay do notebook (`SessaoReplay.cs`) e conferência pós-pista (`SessionIntegrity.cs`) seguem no relógio do
  notebook: numa gravação que abriu antes do 1º quadro com hora, eles podem ver o salto de dias como lacuna.
- (9) Recibo da TV (quando a TV subir): o período some se o canal estiver fora no instante do envio; TV com relógio errado
  em mais de 1 dia tem o recibo inteiro recusado.
- Fixture do iPhone (`tools/gerar-fixture-onde-perdeu-app.mjs`) segue com o carimbo `volta-sozinha/2` (é saída /2; o app
  lê o carimbo como texto opcional — `OndePerdeu.swift:96`; não conferido se alguma tela depende do número).

## Passos (só depois da frase)
0. Conferir que nada mudou: notebook ainda em `f73e1d3b` (último relatório em `recebidos/`) e página-ponte sha1
   `892a450230c8`; nuvem com 56 migrations e `volta-sozinha` v2; worktree `relogio-gps` em `8346198e4` e limpa. Notebook
   já em `0d82a2dd` (frase do 1a usada antes): seguir igual. Outra mudança → PARAR e reempilhar.
1. ENTRA 1 (foto ANTES) → 2 (0057) → 3 (função v3) → validação da nuvem (abaixo).
2. ENTRA 4: `git ls-remote origin` antes; `git push origin claude/relogio-gps-20261106`; `ls-remote` depois = só a branch
   nova aparece.
3. ENTRA 5: backup do `index.html`; copiar o `.cmd`; cartão no topo; conferir que a ponte serve o `.cmd` = arquivo (curl
   local × sha).
4. Flávio no notebook: injeção desligada → F5 na página → «Instalar o relógio do GPS» → abrir o `.cmd` → **reiniciar o
   notebook** → em casa, ícone `P1 FAST - TESTE AO VIVO` (canal de teste).

## Validação depois da publicação
- Nuvem: migrations 56 → 57 (só a 0057); funções 14 = 14, só `volta-sozinha` muda (v2 → v3); função baixada do ar =
  commit `8346198e4` nos 3 arquivos; GET = 405; `volta_sozinha_contexto(text)` não existe mais e `(text, numeric)` só com
  `service_role`; `volta_sozinha_contexto('sessao-2026-10-31T14-19-34-408')` = a resposta da foto ANTES (md5 igual);
  voltas 144 = 144 com md5 igual (nada reprocessado); fila igual; relógio ativo e sem chamada com a fila vazia.
- Notebook: relatório em `recebidos/` com "agora em: 8346198e", `[OK] COMPILOU`, `[OK] RELEASE COMPILOU`,
  "COCKPIT RELOGIO DO GPS: DEMONSTRACAO ABERTA"; conferência de escopo no notebook:
  `git diff --name-only f73e1d3b 8346198e -- windows/ web/teste-aparelhos/` = os 22 arquivos do ENTRA 7.
- TESTE AO VIVO em casa: as conferências do pacote 1a (`/api/vivo` com `"ver":4`, `.webm` crescendo em `/api/gravar`).
- Na pista (1ª gravação real): o `.jsonl` em `p1fast-sessoes` traz o evento `relogio` no começo; a gravação chega à
  nuvem, sai `pronta` com a sessão do celular e as voltas com `volta-sozinha/3`.

## Desfazer
1. Função: publicar de novo a v2 a partir de `20634e1c6` (worktree temporária nesse commit + o mesmo `functions deploy`).
2. 0057 (depois da função): `drop function if exists public.volta_sozinha_contexto(text, numeric);` e rodar de novo o bloco
   do contexto da 0056 (create + revoke/grant da `(text)`), como diz o cabeçalho da 0057.
3. Notebook: botão «Instalar o delta contínuo» na mesma página (volta a `f73e1d3b`). Gravações feitas com a versão nova
   ficam no disco; NÃO conferido se o replay da versão velha abre uma gravação feita pela nova (linha nova do evento
   `relogio`). Página: `index.html.bak-antes-relogio-gps-20261106`.

## Riscos
- A 0057 derruba a função do contexto e a recria no mesmo arquivo: se o relógio da nuvem chamar a v2 nesse instante, a
  chamada falha e a gravação tenta de novo no minuto seguinte. Por isso o passo 1 confere a fila vazia antes.
- A versão do notebook leva junto o pacote 1a, que nunca rodou no notebook (religação única do vídeo com a Daily real,
  servidor de vídeo v4 no Windows) — mesmos riscos e mesmo TESTE AO VIVO do PACOTE-notebook-versao-unica.
- Relógio do notebook errado + RaceBox SEM hora válida no começo: a gravação abre no relógio do Windows e só corrige o
  início no fechamento (gravação que cai antes de fechar fica com a data do Windows; a nuvem corrige pela hora do quadro).
