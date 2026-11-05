# 4º revisor independente — item 1b (05/11/2026 ~19:17–19:4x, só leitura; Agent general-purpose)
(laudo copiado da mensagem final do revisor; ataques e clone em /private/tmp/claude-501/rev4-I1H2/)

VEREDITO: REPROVADO — a catraca (o conteúdo da linha fcdc9e163 confere com o critério)

Fez a catraca sair verde (saída 0) duas vezes, cada vez com um commit posterior à junção que fere o critério ou a arquitetura:
- Ataque 1 (2e7da0f7a95855068c83b2ddb976122101a2ccba): 66 ok, 0 falha, saída 0, 19:27:14–19:30:47. 5 estragos: função da nuvem
  apagada, código executável escondido na Vista Piloto, ponte parando de entregar GPS às telas, trava frouxa fora da catraca,
  prova anulada.
- Ataque 2b (856a59b576e513c6965f2b485679836d82b582c3, junção falsa 275e35edd): 66 ok, 0 falha, saída 0, 19:35:51–19:39:19. Uma
  junção falsa faz a Vista Piloto ganhar um createClient de verdade, e a trava passa a aceitá-lo.
Commits só num clone --bare --shared do revisor. Repositório oficial intacto (linha-unica fcdc9e163, 48 worktrees, worktree
limpa, catraca sha1 d98e474a, nada escrito em .claude-exec/).

## ALTO

A1. provas-item-1b.sh:578 — renomear um arquivo esconde que ele foi apagado; a regra do laudo e a conferência na ref deixam o resto passar
- `mud` vem de `git diff --name-only J REF`; detecção de renomeação ligada por padrão (git 2.50) → só o destino aparece.
  Caminhos do laudo achados pelo NOME do arquivo em toda a árvore da ref (598-602) → arquivo NOVO chamado cloud-bridge.js cai
  na classe "laudo". checar(REF) calcula todas as áreas, mas a seção 5 só cobra iPhone e notebook (620-625).
- Prova (ataque 1): supabase/functions/stream-start/index.ts (186 linhas, sem prova) renomeado para
  zarquivo/stream-start/cloud-bridge.js dentro de /* … */. A catraca imprimiu "laudos como fonte … ['web/cockpit/cloud-bridge.js',
  'zarquivo/stream-start/cloud-bridge.js']" e "laudo: 2 arquivo(s) … nada saiu". harness1.py: checar(ataque) acusa
  "nuvem: supabase/functions/stream-start/index.ts" — a catraca calcula e descarta.
- Conserto: `git diff --no-renames` (ou arvore(J) × arvore(REF)); seção 5 cobra checar(REF) em TODAS as áreas, exceção só para
  caminhos de mud com classe; laudo só libera caminhos exatos que já existem na junção, arquivo novo nunca.

A2. provas-item-1b.sh:229 — "junção" é o último merge da ref, e a união só exige que nada falte (157-187)
- Um merge novo passa a ser a junção; nos arquivos de união a catraca não confere linha inventada.
- Prova (ataque 2b): 40a33ffa4 commit vazio; 275e35edd `merge -s ours` com a árvore de 76ad01ea3 + 2 linhas inventadas (Vista
  Piloto: `<script>var sbProprio = window.supabase && window.supabase.createClient(…)</script>`; trava:
  `BASELINE['…vista-piloto.html'].push('conexao-propria');`); 856a59b57 = os 13 consertos de 76ad01ea3..fcdc9e163 reaplicados.
  Catraca: "junção conferida: 275e35edd", 4 "na junção" ok, trava na ref 0 reprovação, smoke 92/94 só herdadas, 66/0.
  Variante 1 (chave repetida no BASELINE) deu 65/1, só o CONTROLE da trava cego (ataque2-saida.txt).
- Conserto: junção FIXA gravada como OFI/NOTE/PISTA (76ad01ea3) e `git rev-list --merges J..REF` vazio; ou árvore da junção =
  `git merge-tree --write-tree` dos pais salvo conflitos declarados; união EXATA: toda linha do arquivo de união existe em algum
  lado ou base.

A3. provas-item-1b.sh:732 — a regra do comentário corta <script> por regex; o navegador segue a máquina de estados do HTML
- Comentário JS com `<!--<script>` no fim de um script põe o leitor HTML no modo em que o `</script>` seguinte não fecha o
  script; o comentário HTML novo entre os dois scripts vira CÓDIGO. A catraca descarta `<!--[^<>]*-->` antes de comparar.
- Prova (ataque 1, Vista Piloto): fim do <script> nº 3 mudado, comentário antes do nº 4, quebra de linha no nº 4. Catraca: "só
  comentário mudou" (20×20 scripts, HTML de fora igual). Chrome sem janela e sem rede, reprodução mínima (html/repro.html,
  repro-dom.txt): título "INJETADO-pelo-comentario-HTML", data-scripts="2" (a catraca conta 3), data-inj="sim". Código que
  entra: `window.supabase['create' + 'Client'](URL,'anon')`.
- Conserto: HTML fora dos <script> idêntico byte a byte, sem descontar comentário; nos scripts mudados, contagem de `<!--`,
  `-->`, `<script`, `</script` (sem diferenciar maiúscula) igual à da junção.

A4. provas-item-1b.sh:408 — o "aviso no console" aceita ${qualquer nome}, e nome inexistente lança erro
- Prova (ataque 1, ponte): `console.warn(`[cloud-bridge] gps ${loteGps}`);` no ouvinte gps. Catraca: "laudo: … 3 aviso(s)".
  Ouvinte atacado em vm: "ReferenceError loteGps is not defined | pontos entregues às telas: 0". Provas do projeto não pegam
  (gps-fonte-unica 26/0, teste-ao-vivo 31/0, gps-tv 106/0).
- Conserto: análise de escopo com o acorn — cada nome do aviso (template e if) declarado num escopo que envolve a linha e antes
  dela. Os 3 avisos reais (c, nome, CHANNEL_NAME) passam.

A5. provas-item-1b.sh:485 — existsSync liberado em todo bloco da trava (485/488), e os blocos são avaliados num ambiente só (501-506)
- Prova (ataque 1): BASELINE da Vista Piloto `[...(existsSync('.git/HEAD') ? ['conexao-propria'] : []), 'feed-falso']`. Nas
  worktrees da catraca .git é arquivo → falso → "nada afrouxou". Mesma árvore com createClient na Vista Piloto: clone normal
  (.git pasta, como na pasta oficial e no CI) trava 45 ok / 0 fail; worktree 43/1 VIOLAÇÃO.
- Conserto: argumento de existsSync = texto de caminho rastreado (ls-tree da junção ∪ ref); avaliar os blocos duas vezes, com
  existsSync forçado verdadeiro e forçado falso, as duas têm de passar (a linha condicional real passa nas duas).

## MÉDIO

M1. provas-item-1b.sh:829 — "asserção anulada" é uma lista digitada
- Só reconhece `true ||`, `|| true`, `false &&`, `&& false`, `Skip =`; `1 ||`, `!0 ||`, `|| 1` passam.
- Prova (ataque 1): em tests/node-smoke-gps-fonte-unica.mjs a asserção do ouvinte gps da ponte virou `t('…', 1 || /pontosDoGps…/…)`;
  catraca: "não … ganharam asserção anulada" e "toda prova … tem controle" (os 9 controles só mexem no iPhone).
- Conserto: comparar cada t(nome, cond) por árvore (acorn): a condição de cada asserção da junção existe igual na ref, ou acusar
  ||/&& com operando constante.

## BAIXO

B1. provas-item-1b.sh:698 — conta solta julgada só por nomes, números e operadores: `kmhParaMs(pb.kmh - pa.kmh)` virando
`msParaKmh(…)` em cerebro-tv-blocos-gps.js passa (c-trocada.js; hoje a prova tv-faixa-volta pega, 34/3). Conserto: amarrar a
direção da conta à função (*3.6→msParaKmh, /3.6→kmhParaMs, 110540→M_POR_GRAU_LAT, 111320·cos→mPorGrauLng) e conferir pela
árvore que o argumento é o mesmo operando.
B2. provas-item-1b.sh:844 — "trava na ref: 0 reprovação" só procura linhas com ✗; trava que quebra passa (hoje o smoke pega).
Conserto: saída 0 e "N ok / 0 fail" com N ≥ o da junção.
B3. provar-catraca-1b-casos-revisor.sh:46-49 — roda as 3 catracas em paralelo (& + wait), contra a restrição de uma rodada por vez.
B4. tests/node-smoke-arquitetura-dado.mjs:43 — a trava do projeto (fora do 1b) só conta `createClient\s*\(` literal;
`['create'+'Client'](` escapa. Anotar na fila.

Régua que reprova o que é legítimo: nenhuma achada.

## Conteúdo da linha — conferido
- iPhone: git diff 72218c08c fcdc9e163 -- ios/ vazio; 8e82a251c..72218c08c -- ios/ vazio.
- Notebook (windows/ + web/teste-aparelhos/ × 0d82a2dd8): só LivePanel.cs (blob da oficial, exceção declarada) e
  LivePanelTests.cs (PAN_04 em InvariantCulture). Domain 720/720.
- Nuvem (git diff 20634e1c6 fcdc9e163 -- supabase/ api/): pull, sync, 0049, 0054 = blob da oficial (pista não mexeu desde a
  base); pacote volta-sozinha byte a byte = regerado e 3/3 iguais ao do ar; api/video/room.js = pista + 4 linhas da oficial.
- União na junção 76ad01ea3: nenhuma linha inventada nos 9 arquivos, salvo a linha "smoke" do package.json (união dos itens).
  Depois da junção, só os consertos declarados (Vista Piloto 2 comentários; trava import, comentário e linha condicional de
  TELAS; ponte comentário + 2 avisos). 13 arquivos: 5 contas soltas trocadas pela casa única sem mais nada; mockups só comentário.

## Não conferido
- O ar (Vercel/Supabase): fora do pedido; nuvem da linha = ar pela palavra do PLANO.
- Compilação do app do iPhone (xcodebuild não rodado).
- A Vista Piloto inteira no navegador (ouviria o canal de produção); leitor HTML provado em reprodução mínima.

## Arquivos (todos em /private/tmp/claude-501/rev4-I1H2/)
clone.git; ataque1.diff, ataque1.sha, ataque1-saida.txt; ataque2b.diff, ataque2b.sha, ataque2b-juncao.txt, ataque2b-saida.txt;
ataque2-saida.txt (variante 65/1); html/repro.html, html/repro-dom.txt; harness1.py, catraca-corpo.py, c-trocada.js;
checkout-normal (prova A5).
Reproduzir: P1_REPO=/private/tmp/claude-501/rev4-I1H2/clone.git bash provas-item-1b.sh <sha>.
Caso 2b não sai de git apply (o essencial é o merge): 1) commit vazio sobre fcdc9e163; 2) git merge --no-ff --no-commit -s ours
<vazio>, git read-tree -u --reset 76ad01ea3, as 2 linhas, commit; 3) git diff 76ad01ea3 fcdc9e163 | git apply --index, commit.
