# RASCUNHO — NÃO é manifesto (vira PACOTE-painel-bruno.md só com catraca verde + revisor)
<!-- título previsto do manifesto: «P1 Fast painel do Bruno, zero do box e relógio do GPS no notebook e na nuvem» -->


> Status: [A PREENCHER: PRONTO EM DESENVOLVIMENTO 06/11/2026 — catraca rodada N = X ok, 0 falha, rc 0]; nada no ar; frase
> entregue no fecho da janela «P1FAST - fila da arquitetura (item 5)» (vale só com ELE escrevendo, no dia). Item 5 da fila da
> arquitetura (`.claude-exec/gestao-arquitetura-20261105/`, gerenciador: [A PREENCHER: F1–F4 feitas; revisor ...]).
> Pedido do Flávio: painel p1fast-fila-arquitetura-1540 (05/11 15h37), item 5 «painel do Bruno: não fechar; gravação leva o plano».
> **Substitui a frase do PACOTE-acelerar-rolar** (item 4), que já substituía a do PACOTE-relogio-gps (item 3) e a do
> PACOTE-notebook-versao-unica (item 1a): a versão deste pacote JÁ CONTÉM o item 4 inteiro (`0a654d6ec` é ancestral de
> [A PREENCHER: ponta]), e por ele o 3 e o 1a. Com esta frase, as três frases anteriores NÃO são necessárias; se alguma já
> tiver sido usada antes, este pacote sobe por cima igual (o passo 0 diz como).

## O que muda para o piloto, o box e o celular
- **Cada gravação leva o plano do stint (notebook):** o plano aprovado no celular (id do envelope, piloto, propósito, voltas,
  paradas, pneu, hora da aprovação) entra no próprio arquivo da gravação — evento `plano` logo no começo e de novo a cada troca
  de plano no meio — e na ficha que sobe para a nuvem (`sessao_meta`: `envelope_id`, `piloto_id`, `plano_stint`, `envelopes`,
  `plano_motivo`). As partes do mesmo stint (o gravador fecha a gravação depois de 12 s parado) ficam ligadas pelo MESMO
  envelope. Sem plano, a gravação sai com plano vazio E o motivo (`sem-chave`, `sem-rede`, `fora-do-dia`, `sem-envelope`...) —
  nunca inventado. Reproduzido com as gravações reais de 31/10 e o envelope real `9503f43b` (lido da nuvem só leitura em 06/11):
  manhã 1 (14-11-22), manhã 2 (14-19-34) e tarde (16-35-20) saem as 3 com o envelope `9503f43b`, piloto `0bcf68ea`
  («Bubi Marques») e voltas 5. (origem: `provas-item-5-rodada2-20261106.txt`, seção «prova real»)
- **«Plano do dia» pela hora do GPS:** com o relógio do notebook 5 dias atrasado (como estava em 05/11), hoje o plano de
  31/10 sairia «fora do dia» e 2 das 3 gravações iriam sem plano; com este pacote, as 3 levam o envelope `9503f43b`.
  (origem: mesma seção, controle C3)
- **O programa não fecha no meio do stint:**
  - o instalador da página-ponte **recusa** fechar o cockpit que está gravando de verdade (gravação real aberta com o arquivo
    escrito nos últimos 2 minutos): não instala nada e manda ao iMac a linha `[RECUSADO]` com o nome da gravação. Se não
    conseguir conferir, também recusa. Em 05/11 17:46 o instalador antigo fechou um cockpit no meio de uma gravação;
  - erro inesperado dentro do programa fecha a gravação certinha (motivo `erro`, anotado em `erros-cockpit.log`) antes de cair,
    em vez de deixar a gravação órfã até o próximo boot;
  - o notebook não dorme com o cockpit ao vivo (dormir = sem dado = gravação fechada por silêncio); solta ao parar.
- **Tela do piloto:** nada muda.
- **Nuvem:** nada muda além do que o item 4 já leva (0057 + `volta-sozinha` v3). A ficha `sessao_meta` já é um campo livre
  (jsonb): as chaves novas entram sem migration; as gravações antigas não mudam.
- O que o item 4 (zero do box), o 3 (relógio do GPS) e o 1a (volta ideal, gravação do vídeo) levam continua igual — ver os
  PACOTEs deles.

## Origem em desenvolvimento
- Branch **`claude/painel-bruno-20261106` = [A PREENCHER: ponta]** (worktree `~/Projetos/p1fast-worktrees/painel-bruno`, árvore
  limpa), sobre `0a654d6ec` (ponta do item 4, PACOTE-acelerar-rolar). Commits do item: `ef5a45490` [A PREENCHER: + consertos].
  Só no iMac: não está no GitHub (`git ls-remote origin` 06/11 ~06h4x: `main` 28388f235, `claude/delta-continuo-20261030`
  f73e1d3bc; nenhuma `painel-bruno`, `acelerar-rolar`, `relogio-gps` nem `notebook-versao-unica`).
- O item 5 NÃO toca `supabase/`, `ios/` nem `web/` (`git diff --name-only 0a654d6ec ef5a45490 -- supabase/ ios/ web/` vazio):
  a função da nuvem e a 0057 desta branch são byte a byte as do item 4.
- Notebook hoje: `f73e1d3b` (último relatório com versão: `recebidos/20261105-174819.txt`; os mais novos, de 05/11 ~21h, são do
  FT450 e não trazem versão); página-ponte `index.html` sha1 `892a450230c8` (conferido 06/11 ~06h4x).
- Nuvem hoje (lido 06/11 ~06h4x, só leitura, MCP no projeto `fvhwltzhytpnhlqbttmd`): 56 migrations até 0056; 14 funções;
  `volta-sozinha` v2.

## ENTRA (nesta ordem — a nuvem vai ANTES do notebook)
1. Foto do ar ANTES (só leitura) em `.claude-exec/migracao-painel-bruno/antes/`: o mesmo conjunto do PACOTE-acelerar-rolar
   ENTRA 1. Conferir que a fila `volta_sozinha` NÃO tem gravação pendente.
2. **0057** — idêntica ao PACOTE-acelerar-rolar ENTRA 2 (mesmo arquivo, sha256
   `2b15028422d55de63dcbdea9ba5309f7b22c1e3d1c07044dc4cc685a3f97143c`), aplicada a partir da worktree `painel-bruno`.
3. **Função `volta-sozinha` v3** (DEPOIS da 0057) a partir da worktree `painel-bruno` (sem alteração local):
   `supabase functions deploy volta-sozinha --project-ref fvhwltzhytpnhlqbttmd --no-verify-jwt` — os 3 arquivos da função são
   os do item 4 (diff vazio em `supabase/`).
4. Enviar a branch `claude/painel-bruno-20261106` ao GitHub (`Flaviomarques1969/p1-fast`; não toca a `main`). Leva junto,
   por ancestralidade, os commits dos itens 4, 3 e 1a; as branches `acelerar-rolar`, `relogio-gps` e `notebook-versao-unica`
   NÃO são enviadas.
5. Página-ponte (`~/Projetos/p1fast-ponte-notebook/pagina/`, http://192.168.31.180:8080):
   - `painel-bruno.cmd` NOVO = cópia de `.claude-exec/ponte-painel-bruno/painel-bruno.cmd` (o `acelerar-rolar.cmd` do item 4
     com cabeçalho, título, branch, linha do relatório e recado da demonstração trocados + o bloco de recusa ANTES de fechar o
     cockpit; CRLF 191/191).
   - `index.html`: cartão novo no topo (`.claude-exec/ponte-painel-bruno/cartao-index.html`, botão «Instalar o painel do
     Bruno»). Backup antes: `index.html.bak-antes-painel-bruno-20261106`. Os botões dos itens 4, 3 e 1a NÃO entram na página.
6. O notebook do Celta (clique do Flávio, injeção desligada, F5 ANTES) baixa a branch, compila o Cockpit (Debug e Release,
   x64), reinstala os ícones e abre a demonstração (`--demo`).
7. Arquivos que o notebook EXECUTA e mudam (os 35 de `git diff --name-only f73e1d3bc <ponta> -- windows/ web/teste-aparelhos/`):
   - Os 28 do PACOTE-acelerar-rolar ENTRA 7.
   - Item 5 (7 novos na lista; `SessionRecorder.cs` e `MainWindow.Live.cs` já estavam e mudaram de novo):
     `PlanoNaGravacao.cs` (novo), `PlanoStint.cs`, `PlanoStintReader.cs`, `TrocaPlanoStint.cs`, `App.xaml.cs`,
     `P1Fast.Cockpit.Upload/Program.cs`, `PlanoNaGravacaoItem5Tests.cs` (novo).
   O resto da árvore também muda no disco do notebook (papéis de `.claude-exec/`, `docs/CONTRATO_DADOS.md`, app do iPhone,
   telas do box/TV, nuvem) — o notebook não executa nenhum deles.

## NÃO ENTRA
- Tudo o que o PACOTE-acelerar-rolar já deixa de fora (TV do box, cópia da Apple TV, página da volta, reprocessar 31/10,
  acerto da inclinação, `main`, Vercel, as outras 13 funções, tabelas, canal `cockpit-bubi-live`, app do iPhone, iPhone do
  Bruno, os outros botões da página-ponte, `C:\Users\flavi\p1fast-video`, peças do FT450).
- **Regra dos 12 s parado fecha a gravação:** fica como está (a nuvem calcula por gravação); as partes se juntam pelo envelope.
- Gravar posição antes do GPS pegar sinal (impossível — tarde de 31/10 abriu a 130,8 km/h com 5 satélites).
- Ligar a sessão do celular (`sessoes`) à gravação: o envelope já é a ponte (o `sessao_id` dele é nulo na fonte).
- **Achado fora do escopo, não mexido:** a subida conta os pontos do motor procurando `"Tipo":"motor"`, mas o gravador escreve
  `"t4000"` → `n_motor` sai 0 na ficha das gravações ao vivo. Sem exemplo real medido (as 3 gravações de 31/10 não têm nenhum
  ponto do motor). Item novo, se ele quiser.
- Este manifesto e os papéis de `.claude-exec/`.

## Provas em desenvolvimento (iMac, 06/11/2026)
- **Catraca do item: `provas-item-5.sh`** → **rodada 2: 99 ok, 0 falha, rc 0** (REF `ef5a45490`) ·
  `.claude-exec/gestao-arquitetura-20261105/provas-item-5-rodada2-20261106.txt`. Rodada 1 = 91 ok, 8 falha: triagem 4 causas,
  4 RÉGUA × 0 SISTEMA (busca de palavra que o git do Mac não entende; 2 mutações que reprovavam por compilação e não pelo
  teste; 2 subidas de controle com o mesmo nome da principal). Rodada 2 = 99/0, verde triado: cada conserto ficou verde com controle.
- **O que a catraca prova:** Domain do cockpit 822/822 (803 antigos + 19 do item); tela WinUI compila no Mac 0 erro
  (sabotada = CS1061); programa de subida compila; régua da tela (notebook acordado no começo/fim do ao vivo, hora do GPS na
  leitura do plano, os 2 avisos de erro inesperado → fechar a gravação, plano entregue ao gravador no boot, sem chave e no
  laço) com controles; prova real 22/0 (gravações reais de 31/10 + envelope real) + subida pela cópia do programa de subida
  contra um servidor falso no próprio Mac (nada sai para a nuvem); instalador em 8 situações + 2 controles.
- **Mutações que reprovam (régua viva):** C# M1–M15 (sem o plano no começo, plano regravado a cada registro, «em vigor» que não acompanha a barra, ficha fechada sem o
  envelope, «do dia» pelo relógio do notebook, ficha com o 1º envelope, sem o motivo, subida sem preencher a ficha, rede caída
  vira resposta vazia, plano bruto fora, motivo trocado, gravação nova herdando a marca, gravador sem leitor escrevendo evento,
  «fora do dia» trocado, ficha sem o piloto) — todas reprovam pelo teste; M1, M4, M5 e M12 também reprovam a prova real.
  Controles: upload sem PreencherMeta sobe ficha sem envelope; instalador sem a condição da idade do arquivo recusa a órfã e
  sem a condição «não simulada» recusa a demonstração — a régua vê os dois.
- **Revisor independente:** [A PREENCHER: veredito] — `.claude-exec/gestao-arquitetura-20261105/revisor-item-5-20261106.md`.
- **NÃO provado no Mac:** o invólucro do instalador no Windows (`for /f`, `if`, `goto` do cmd — o trecho PowerShell foi provado
  no pwsh do Mac); `SetThreadExecutionState` de verdade; o aviso de erro inesperado do WinUI de verdade; a compilação no
  notebook; a subida de verdade à nuvem (provada contra servidor falso, mesma ficha).

## Limites declarados
- Plano trocado no celular aparece na gravação na próxima leitura do notebook (a cada 15 s).
- Sem rede no notebook o plano não é lido: a gravação sai com `plano_motivo` `sem-rede` (lado honesto: não inventa).
- O instalador considera «gravando» só a gravação real com arquivo escrito nos últimos 2 minutos; gravação simulada
  (demonstração) e órfã velha de queda não seguram a instalação.
- [A PREENCHER: achados do revisor declarados]
- Os limites dos itens 4, 3 e 1a continuam valendo (ver os PACOTEs deles).

## Passos (só depois da frase)
0. Conferir que nada mudou: notebook ainda em `f73e1d3b`; página-ponte sha1 `892a450230c8`; nuvem com 56 migrations e
   `volta-sozinha` v2; worktree `painel-bruno` em [ponta] e limpa. Se a frase do item 3 ou 4 já tiver sido usada antes (nuvem
   com 57 e v3; notebook em `8346198e` ou `0a654d6e`): pular o 2 (e o 3, se a função do ar já for a do item 4) e fazer o resto.
   Outra mudança → PARAR e reempilhar.
1. ENTRA 1 (foto ANTES) → 2 (0057) → 3 (função v3) → validação da nuvem (abaixo).
2. ENTRA 4: `git ls-remote origin` antes; `git push origin claude/painel-bruno-20261106`; `ls-remote` depois = só a branch
   nova aparece.
3. ENTRA 5: backup do `index.html`; copiar o `.cmd`; cartão no topo; conferir que a ponte serve o `.cmd` = arquivo (curl
   local × sha).
4. Flávio no notebook: injeção desligada → F5 na página → «Instalar o painel do Bruno» → abrir o `.cmd` → **reiniciar o
   notebook** → em casa, ícone `P1 FAST - TESTE AO VIVO` (canal de teste).

## Validação depois da publicação
- Nuvem: igual ao PACOTE-acelerar-rolar (migrations 56 → 57; funções 14 = 14, só `volta-sozinha` v2 → v3; função baixada do
  ar = commit da ponta nos 3 arquivos; contexto de 31/10 com md5 igual à foto ANTES; voltas e fila iguais).
- Notebook: relatório em `recebidos/` com "agora em: [ponta 8]", `[OK] COMPILOU`, `[OK] RELEASE COMPILOU`,
  "COCKPIT PAINEL DO BRUNO: DEMONSTRACAO ABERTA"; `git diff --name-only f73e1d3b <ponta> -- windows/ web/teste-aparelhos/` = os
  35 do ENTRA 7.
- TESTE AO VIVO em casa: as conferências do pacote 1a (`/api/vivo` com `"ver":4`, `.webm` crescendo em `/api/gravar`) + o
  `.jsonl` da gravação de teste tem o evento `plano` nos primeiros registros (com plano ou com o motivo).
- Na pista (1ª saída real): cada gravação do dia sobe com `sessao_meta.envelope_id` = o envelope aprovado no celular; com o
  cockpit gravando, o instalador recusa (`[RECUSADO]` no relatório).

## Desfazer
1. Nuvem: como no PACOTE-acelerar-rolar (função v2 a partir de `20634e1c6`; 0057 pelo bloco de desfazer do cabeçalho dela).
2. Notebook: botão «Instalar o zero do box» NÃO está na página — voltar pelo «Instalar o delta contínuo» (volta a `f73e1d3b`).
   As gravações feitas com o evento `plano` continuam legíveis pela versão velha (evento desconhecido é ignorado — [A
   PREENCHER: confirmar na catraca/revisor]). Página: `index.html.bak-antes-painel-bruno-20261106`.

## Riscos
- Instalador que recusa quando não devia (PowerShell bloqueado no notebook → «não consegui conferir» → recusa): o recado diz
  para fechar o cockpit pelo X e rodar de novo — lado seguro (não corta o stint).
- Os riscos dos itens 4, 3 e 1a continuam (0057 derruba e recria a função do contexto — por isso a fila vazia no passo 1;
  vídeo v4 nunca rodou no notebook; relógio errado + RaceBox sem hora no começo; zero de suporte que mudou no mesmo dia).
