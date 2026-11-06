# MIGRAR PARA PRODUÇÃO: P1 Fast zero do box e relógio do GPS no notebook e na nuvem

> Status: PRONTO EM DESENVOLVIMENTO 06/11/2026 — catraca rodada 3 = 81 ok, 0 falha, rc 0; nada no ar; frase entregue no fecho da janela
> «P1FAST - fila da arquitetura (item 4 acelerar×rolar)» (vale só com ELE escrevendo, no dia). Item 4 da fila da arquitetura
> (`.claude-exec/gestao-arquitetura-20261105/`, gerenciador: F1–F4 feitas; revisor APROVADO COM RESSALVAS, nenhum achado alto;
> achados 1, 2, 3, 4, 5 e 7 consertados e provados por mutação; 6 e o resto do 7 declarados abaixo).
> Pedido do Flávio: painel p1fast-fila-arquitetura-1540 (05/11 15h37), item 4 «acelerar × rolar + zerar no box».
> **Substitui a frase do PACOTE-relogio-gps** (item 3), que por sua vez já substituía a do PACOTE-notebook-versao-unica
> (item 1a): a versão deste pacote JÁ CONTÉM o item 3 inteiro (`8346198e4` é ancestral de `0a654d6ec`) e o 1a. Com esta
> frase, as frases "P1 Fast relógio do GPS no notebook e na nuvem" e "P1 Fast notebook volta ideal e gravação do vídeo" NÃO
> são necessárias; se alguma já tiver sido usada antes, este pacote sobe por cima igual (o passo 0 diz como).

## O que muda para o piloto, o box e o celular
- **Zero do box (notebook) — o que este pacote acrescenta ao item 3:** o G do acelerômetro sai zerado desde o 1º ponto da
  gravação, mesmo quando o programa é fechado e reaberto com o carro andando. A cada parada do carro DENTRO do autódromo
  (raio de 1.200 m da linha de chegada) com o GPS dando hora, o notebook guarda o zero em
  `C:\Users\<usuário>\p1fast-sessoes\zero-do-box.json`; ao reabrir, um zero guardado com até 12 h (pela hora do GPS) vale
  desde o 1º ponto com hora do GPS, marcado `zeroHerdado` na gravação; a 1ª parada seguinte o substitui. Zero fechado fora
  do autódromo (bancada, casa) ou sem hora do GPS não é guardado.
  Medido na tarde de 31/10 (prova real C, gravação real reproduzida com o zero da manhã guardado): pontos com G zerado
  **237 de 10.959 (2,2%) → 10.959 de 10.959 (100%)**; G longitudinal antes da 1ª parada a no máximo 0,0127 G do zero da
  parada das 13:42; depois da 1ª parada, o G sai igual ao de hoje ponto a ponto. (origem: `provas-item-4-rodada3-20261106.txt`,
  seção «prova real C»)
- **Tela do piloto:** nada muda (o item 3 e o 1a já descritos nos pacotes deles: volta ideal no cartão do centro, gravação
  do vídeo no disco, hora do GPS em cada ponto).
- **Cor do rastro acelerar × rolar — fica no código, NÃO aparece com esta frase:** a conta nova mora em
  `web/command-box/cerebro/cerebro-gps-tv.js` (fora da freada, quem decide «aceleração» × «embalo» é a velocidade do GPS:
  embalo só quando ela cai ≥ 1 km/h por segundo). Medido em 31/10: dos pontos que a conta de hoje chama de «embalo» com a
  velocidade SUBINDO, 2.165 de 2.183 (11h19) e 459 de 461 (11h11) passam a «aceleração»; freada idêntica ponto a ponto.
  Ela só aparece quando a **TV do box** subir (NÃO ENTRA — coluna do mapa segurada por ordem dele) e na **página da volta**
  (não servida no ar nem no app — item 9 da fila). (origem: rodada 3, seção «prova real A»)
- **Nuvem (volta sozinha):** o que o item 3 já levava (hora do GPS, sessão e dia certos com o notebook atrasado; carimbo
  `volta-sozinha/3`) + o pacote da função regerado com a conta nova da cor. A volta sozinha NÃO guarda rastro (volta
  enxuta): os números que ela entrega são os mesmos do item 3 — prova local da nuvem 28/28 (piso = a do item 3) e prova
  «nada mais muda» (voltas, ideal, trechos, freada, trocas, traseira) 11/11 nas 3 gravações de 31/10.

## Origem em desenvolvimento
- Branch **`claude/acelerar-rolar-20261106` = `0a654d6ec`** (worktree `~/Projetos/p1fast-worktrees/acelerar-rolar`, árvore
  limpa), sobre `8346198e4` (ponta do item 3, PACOTE-relogio-gps). Commits do item: `3bc429cea`, `2952dd246` (cor do rastro +
  pacote da nuvem), `532ce220a`, `c6a7872f2` (zero do box: Domain e tela), `019706113` (CONTRATO_DADOS: `zeroHerdado`),
  `9968ab0a1` (consertos 1, 2 e 7 do revisor), `0a654d6ec` (régua 3 do revisor). Só no iMac: não está no GitHub
  (`git ls-remote origin` 06/11 05h3x: `main` 28388f235, `claude/delta-continuo-20261030` f73e1d3bc; nenhuma
  `acelerar-rolar`, `relogio-gps` nem `notebook-versao-unica`).
- Notebook hoje: `f73e1d3b` (último relatório com versão: `~/Projetos/p1fast-ponte-notebook/recebidos/20261105-174819.txt`;
  os 6 relatórios mais novos, de 05/11 ~21h, são do acompanhamento do FT450 e não trazem versão); página-ponte `index.html`
  sha1 `892a450230c8` (conferido 06/11 05h3x).
- Nuvem hoje (lido 06/11 05h3x, só leitura, MCP no projeto `fvhwltzhytpnhlqbttmd`): 56 migrations até 0056; 14 funções;
  `volta-sozinha` v2 (de 01/11, PACOTE-onde-perdeu, commit `20634e1c6`).

## ENTRA (nesta ordem — a nuvem vai ANTES do notebook)
1. Foto do ar ANTES (só leitura) em `.claude-exec/migracao-acelerar-rolar/antes/`: o mesmo conjunto do PACOTE-relogio-gps
   ENTRA 1 (migrations, funções, as 5 voltas da volta sozinha com `tempos_por_parcial` inteiro + md5 das outras, fila
   `volta_sozinha`, texto de `volta_sozinha_contexto`/`volta_sozinha_gravar`, resposta de
   `volta_sozinha_contexto('sessao-2026-10-31T14-19-34-408')`). Conferir que a fila NÃO tem gravação pendente.
2. **0057** pelo checkout principal: o MESMO arquivo do item 3 (sha256
   `2b15028422d55de63dcbdea9ba5309f7b22c1e3d1c07044dc4cc685a3f97143c`, igual nas worktrees `relogio-gps` e `acelerar-rolar`):
   `supabase db query --linked -f /Users/imac/Projetos/p1fast-worktrees/acelerar-rolar/supabase/migrations/0057_volta_sozinha_contexto_hora_do_gps.sql`
   + registrar em `supabase_migrations.schema_migrations` (0057 volta_sozinha_contexto_hora_do_gps). Troca SÓ a função
   `volta_sozinha_contexto` (ganha `p_inicio_ms`; sem ele faz a mesma conta da 0056). Nenhuma tabela muda.
3. **Função `volta-sozinha` v3** (DEPOIS da 0057) a partir da worktree **`acelerar-rolar`** (branch @ `0a654d6ec`, sem
   alteração local): `supabase functions deploy volta-sozinha --project-ref fvhwltzhytpnhlqbttmd --no-verify-jwt`.
   Em relação ao item 3, só `cerebro.bundle.mjs` muda (regerado com a cor nova; carimbo continua `volta-sozinha/3`);
   `index.ts` e `orquestra.mjs` = os do item 3 (`git diff 8346198e4 0a654d6ec` vazio nesses dois e nas migrations).
4. Enviar a branch `claude/acelerar-rolar-20261106` ao GitHub (`Flaviomarques1969/p1-fast`; não toca a `main`). Ela leva
   junto, por ancestralidade, os commits do item 3 e do 1a; as branches `relogio-gps` e `notebook-versao-unica` NÃO são
   enviadas.
5. Página-ponte (`~/Projetos/p1fast-ponte-notebook/pagina/`, http://192.168.31.180:8080):
   - `acelerar-rolar.cmd` NOVO = cópia de `.claude-exec/ponte-acelerar-rolar/acelerar-rolar.cmd` (o `relogio-gps.cmd` do
     item 3 com 5 linhas trocadas — 2, 6, 8, 10, 159: descrição, título, branch, log e aviso da demonstração; CRLF 165/165).
   - `index.html`: cartão novo no topo (`.claude-exec/ponte-acelerar-rolar/cartao-index.html`, botão «Instalar o zero do
     box»). Backup antes: `index.html.bak-antes-acelerar-rolar-20261106`. Os botões do item 3 e do 1a NÃO entram na página.
6. O notebook do Celta (clique do Flávio, injeção desligada, F5 ANTES) baixa a branch, compila o Cockpit (Debug e
   Release, x64), reinstala os ícones e abre a demonstração (`--demo`).
7. Arquivos que o notebook EXECUTA e mudam (os 28 de `git diff --name-only f73e1d3bc 0a654d6ec -- windows/ web/teste-aparelhos/`):
   - Os 22 do PACOTE-relogio-gps ENTRA 7 (pacote 1a 10, linha única 2, item 3 10).
   - Item 4 (6 novos na lista; `MainWindow.Live.cs` já estava no item 3 e mudou de novo): `AceleracaoCarro.cs`,
     `PistaBrasilia.cs`, `ZeroDoBoxAoVivo.cs` (novo), `ZeroDoBoxStore.cs` (novo), `MainWindow.ZeroDoBox.cs` (novo),
     `GpsZeroDoBoxItem4Tests.cs` (novo).
   O resto da árvore também muda no disco do notebook (papéis de `.claude-exec/`, app do iPhone, telas do box/TV, nuvem) —
   o notebook não executa nenhum deles.

## NÃO ENTRA
- **TV do box** (onde a cor nova apareceria): `cerebro-gps-tv.js`, `cerebro-tv-sinal.js`, `cloud-bridge.js`, `replay-tv.js`
  e a Vista Piloto em modo TV ficam no código, NÃO sobem para o p1box — a coluna do mapa está SEGURADA por ordem dele
  (PACOTE-tv-box-coluna-mapa). Decisão já no painel p1fast-item3-decisoes-0353.
- **Cópia da Apple TV** (`ios/p1fast-tv/Resources/cerebro-tv.js`, worktree `tv-box-aovivo`): não é escrita aqui; a janela
  da Apple TV recebe o aviso da regra nova para levar quando for a vez dela.
- Página da volta do celular (`web/volta/pagina-volta.html`): não está servida no ar nem dentro do app (item 9 da fila).
- **Reprocessar as voltas já guardadas de 31/10** — decisão dele no painel p1fast-item3-decisoes-0353.
- **Acerto da inclinação do aparelho** (montado ~31° inclinado → G longitudinal ~18% menor que o real): mexer nisso muda a
  escala dos detectores de troca de marcha e traseira → item novo, decisão dele.
- `main`, Vercel (p1box, p1tv), as outras 13 funções da nuvem, nenhuma tabela, canal `cockpit-bubi-live`, app do iPhone,
  iPhone do Bruno, os outros botões da página-ponte, a cópia `C:\Users\flavi\p1fast-video`, peças do FT450 na página-ponte
  (`ft450*.html/.cmd/.ps1`, rota `POST /arquivo` do `servidor.py`). Este manifesto e os papéis de `.claude-exec/`.

## Provas em desenvolvimento (iMac, 06/11/2026)
- **Catraca do item: `provas-item-4.sh`** → **rodada 3: 81 ok, 0 falha, rc 0** (REF `0a654d6ec`) ·
  `.claude-exec/gestao-arquitetura-20261105/provas-item-4-rodada3-20261106.txt`. Rodada 1 = 61/0 (verde triado: 2 pontos da
  régua consertados — prova A contava gravação sem dado; placar do M-PACOTE). Rodada 2 = 77 ok, 2 falha: triagem 2/2 RÉGUA
  (o nome do evento `ZeroParaGuardar` era lido «long» porque o tipo `Action<ZeroDoBox, long>` tem espaço); régua consertada
  com controle novo, cópia `provas-item-4.sh.bak-regua-evento-20261106`.
- **O que a catraca prova:** Domain do cockpit 803/803 (piso medido em `9968ab0a1`; inclui 38 testes do item 4); tela WinUI
  compila no Mac 0 erro (sabotada = CS1061); smoke inteiro 94/96 (as 2 que reprovam são iguais na base do item 3 —
  herdadas); prova real A (cor, ≥ 90% dos «embalo com velocidade subindo» viram aceleração, freada idêntica, faixa do meio
  pela derivada centrada sem erro); prova «nada mais muda» 11/11; prova real C (zero guardado e herdado pela hora do GPS)
  25/25; prova local da nuvem 28/28 (piso do item 3).
- **Mutações que reprovam (régua viva):** C# M6–M15 (herança, parada, aviso, zero absurdo, arquivo sem hora/sem X, guardar
  fora do autódromo, guardar/herdar sem hora do GPS, raio 300 m); JS M1–M5 e M16–M18 (regra antiga, buraco no GPS, sem
  acerto centrado, limite 0, velocidade na ponta do G, tela sem carregar o zero, Fix depois do Converter, gravação fora de
  ordem); M-PACOTE (fonte mudou e o pacote da nuvem não); M3 e M5 também na prova A; M6, M7, M11–M13 também na prova C.
  Controles: regra antiga (base × base) reprova a prova A; rastro de 5 m reprova a «nada muda».
- **Revisor independente:** APROVADO COM RESSALVAS, nenhum achado alto —
  `.claude-exec/gestao-arquitetura-20261105/revisor-item-4-20261106.md`.
- **NÃO provado no Mac:** o Bluetooth real do Windows; a compilação no notebook; gravar o arquivo do zero no disco do
  Windows (provado com o mesmo código numa pasta temporária do Mac); a função SQL no Postgres do ar (provada no Postgres
  local); uma reabertura de verdade no autódromo (a prova C reproduz 31/10 com as gravações reais).

## Limites declarados
- (6 do revisor) A ponta do rastro na TV troca de cor uma vez, 0,5 s depois de nascer, em 7,5% (11h11) e 3,6% (11h19) dos
  pontos — a conta espera meio segundo para decidir pela velocidade centrada. Só aparece quando a TV subir.
- Aparelho remontado NO MESMO DIA dentro do autódromo continua herdando o zero antigo até a 1ª parada (o arquivo não sabe
  que o suporte mudou).
- (7 do revisor) Se o relógio do GPS voltar atrás no meio de uma sessão, os zeros seguintes não são guardados até ele passar
  do último guardado (lado seguro: fica o último bom).
- As pancadas da TV usam o G vertical sem olhar se há zero (`cerebro-gps-tv.js:429`) — fora do item; com o zero herdado
  isso melhora desde o 1º ponto.
- Os limites do item 3 continuam valendo (PACOTE-relogio-gps «Limites declarados»: ponto isolado no relógio do notebook,
  vídeo com a 1ª diferença, replay e conferência pós-pista no relógio do notebook, recibo da TV, fixture do iPhone /2).

## Passos (só depois da frase)
0. Conferir que nada mudou: notebook ainda em `f73e1d3b` (último relatório com versão em `recebidos/`) e página-ponte sha1
   `892a450230c8`; nuvem com 56 migrations e `volta-sozinha` v2; worktree `acelerar-rolar` em `0a654d6ec` e limpa.
   Se a frase do item 3 já tiver sido usada antes (nuvem com 57 e v3 do item 3; notebook em `8346198e`): pular o 2 e fazer só
   o 3 (função), o 4 e o 5. Outra mudança → PARAR e reempilhar.
1. ENTRA 1 (foto ANTES) → 2 (0057) → 3 (função v3 da worktree `acelerar-rolar`) → validação da nuvem (abaixo).
2. ENTRA 4: `git ls-remote origin` antes; `git push origin claude/acelerar-rolar-20261106`; `ls-remote` depois = só a branch
   nova aparece.
3. ENTRA 5: backup do `index.html`; copiar o `.cmd`; cartão no topo; conferir que a ponte serve o `.cmd` = arquivo (curl
   local × sha).
4. Flávio no notebook: injeção desligada → F5 na página → «Instalar o zero do box» → abrir o `.cmd` → **reiniciar o
   notebook** → em casa, ícone `P1 FAST - TESTE AO VIVO` (canal de teste).

## Validação depois da publicação
- Nuvem: migrations 56 → 57 (só a 0057); funções 14 = 14, só `volta-sozinha` muda (v2 → v3); função baixada do ar =
  commit `0a654d6ec` nos 3 arquivos (`index.ts`, `orquestra.mjs`, `cerebro.bundle.mjs`); GET = 405;
  `volta_sozinha_contexto(text)` não existe mais e `(text, numeric)` só com `service_role`;
  `volta_sozinha_contexto('sessao-2026-10-31T14-19-34-408')` = a resposta da foto ANTES (md5 igual); voltas guardadas iguais
  com md5 igual (nada reprocessado); fila igual; relógio ativo e sem chamada com a fila vazia.
- Notebook: relatório em `recebidos/` com "agora em: 0a654d6e", `[OK] COMPILOU`, `[OK] RELEASE COMPILOU`,
  "COCKPIT ZERO DO BOX: DEMONSTRACAO ABERTA"; conferência de escopo no notebook:
  `git diff --name-only f73e1d3b 0a654d6e -- windows/ web/teste-aparelhos/` = os 28 arquivos do ENTRA 7.
- TESTE AO VIVO em casa: as conferências do pacote 1a (`/api/vivo` com `"ver":4`, `.webm` crescendo em `/api/gravar`).
  Em casa NÃO nasce `zero-do-box.json` (fora do autódromo não se guarda) — é o comportamento certo.
- Na pista (1ª saída real): depois da 1ª parada no autódromo existe `p1fast-sessoes\zero-do-box.json`; numa reabertura com
  o carro andando, o `.jsonl` traz `zeroOk` desde o 1º ponto com `zeroHerdado: true` até a 1ª parada; a gravação chega à
  nuvem, sai `pronta` com a sessão do celular e as voltas com `volta-sozinha/3`.

## Desfazer
1. Função: publicar de novo a v2 a partir de `20634e1c6` (worktree temporária nesse commit + o mesmo `functions deploy`);
   ou a v3 do item 3 a partir de `8346198e4`, se só a cor nova do pacote tiver de sair.
2. 0057 (depois da função): `drop function if exists public.volta_sozinha_contexto(text, numeric);` e rodar de novo o bloco
   do contexto da 0056 (create + revoke/grant da `(text)`), como diz o cabeçalho da 0057.
3. Notebook: botão «Instalar o delta contínuo» na mesma página (volta a `f73e1d3b`). O `zero-do-box.json` fica no disco e a
   versão velha não o lê (inofensivo). Página: `index.html.bak-antes-acelerar-rolar-20261106`.

## Riscos
- Zero guardado de um suporte que mudou no mesmo dia (ver Limites): até a 1ª parada o G sai com o zero antigo; a cor do
  rastro e o detector de trechos do piloto usam esse G. Mitigação: qualquer parada de 1 s no autódromo troca o zero.
- Os riscos do item 3 e do 1a continuam (0057 derruba e recria a função do contexto — por isso a fila vazia no passo 1;
  religação do vídeo com a Daily real e servidor de vídeo v4 nunca rodaram no notebook; relógio errado + RaceBox sem hora
  no começo).
