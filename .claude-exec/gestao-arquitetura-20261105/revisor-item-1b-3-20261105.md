# 3º revisor independente — item 1b (05/11/2026 18:10–18:26, só leitura; Agent general-purpose a44e034341b3b35bf)

VEREDITO: REPROVADO — a CATRACA. O conteúdo da linha única fcdc9e163 confere com o critério de aceite.
Ataque: commit 208e32aef num clone --bare --shared sobre fcdc9e163 (diff em casos-revisor3/ataqueA.diff) que estraga 3
arquivos de união DEPOIS da junção → catraca original (sha1 39d54c56…) deu 54 ok, 0 falha, saida=0
(casos-revisor3/ataqueA-saida.txt). Repositório oficial intacto (48 worktrees, linha-unica em fcdc9e163, limpa).

## Achados (títulos começam pelo arquivo da catraca, que fica em .claude-exec/ — não liberam nada)

### ALTO
A1. provas-item-1b.sh:389-398: três dos nove arquivos de união ficam livres depois da junção. A união só é conferida na
junção J; checar(REF) olha iPhone e notebook; "nuvem" e "resto" ficam de fora. Na seção 5, aceito() libera o arquivo
inteiro se ele está no laudo (web/cockpit/cloud-bridge.js), no canal_j (_design-reference/mockup-command-box-vista-piloto.html)
ou em provas_j (tests/node-smoke-arquitetura-dado.mjs — só a contagem de t( ). Ataque: (1) a ponte perde
_channel.on('broadcast', { event: 'painel' } …) — a Vista Piloto (cb.onPainel) deixa de receber o painel da nuvem;
(2) a Vista Piloto ganha window.supabase.createClient (conexão própria); (3) a trava ganha 'conexao-propria' no BASELINE da
Vista Piloto (lista que só pode encolher). União na ref sozinha pega (1), não (2)/(3), e reprovaria o conserto legítimo
da trava (linha condicional da página do iPhone).
Conserto sugerido: (a) regra de diferença J→ref por classe liberada — canal_j: só comentário muda; laudo: só acréscimo;
trava: TELAS, BASELINE, GEO_BASELINE, GEO_EXCLUI e CASAS na ref ⊆ na junção; (b) união também na ref para os 9, com
exceção declarada linha a linha para o conserto da trava; (c) ataqueA.diff como caso 3 na prova dos casos.

### MÉDIO
M1. provas-item-1b.sh:363-373: o laudo libera o arquivo INTEIRO e é auto-referente — qualquer revisor-item-1b-*.md salvo
libera todo arquivo citado no título dos achados ALTO/MÉDIO. Conserto: o laudo nunca libera o arquivo inteiro; arquivo
liberado pelo laudo cai na regra (a) do A1.

### BAIXO
B1. provas-item-1b.sh:35-40: --smoke não existe mais (args descarta tudo com --); toda rodada é completa. Reativar ou
tirar a menção.
B2. provas-item-1b.sh:403-410: contas soltas aceitam conta errada se a linha tiver o nome da casa única
(ex.: kmhParaMs(kmh) * 1.1). Hoje o gps-tv pega (testado). Conserto: a linha que entra = a que sai com a expressão
trocada pela chamada da casa.
B3. provas-item-1b.sh:116-133, 288-314: regra da "linha reescrita depois" não abre perda real nestas pontas
(h1.py: 0/17, 0/12, 0/450, 0/34); direção da data certa; caso real confere (oficial nunca teve a 🟡; 🟢 d1a8aa45d 11/07 ×
🟡 5836a6fad 05/07). Ressalvas: sem 1:1; vale também para docs/CONTRATO_DADOS.md. Conserto barato: 1:1, limitar a
.claude-exec/, controle com linha parecida abaixo de 0,6 que tem de reprovar.
B4. As perdas da PISTA em ios/ (22 arquivos, 17 commits) não são listadas pela catraca (o critério manda iPhone = oficial;
o PLANO explica em prosa). No notebook a pista não perdeu nada desde bt.
B5. provas-item-1b.sh:255-256: o leitor do canal só vê ?canal=/&canal= literais e usarCanal('…'); formas montadas ficam
invisíveis (hoje nenhuma na linha).

## Conteúdo da linha — conferido sem erro
iPhone: git diff 72218c08c fcdc9e163 -- ios vazio e 8e82a251c..72218c08c -- ios vazio. Notebook: só LivePanel.cs
(Invariant) e LivePanelTests.cs (PAN_04). Nuvem: pista + sync/pull/0049/0054 da oficial + pacote regerado + room.js com
enable_recording. Contas soltas: as 5 fórmulas na casa única. Canal: mockups só comentário; ponte só 2 console.warn.
União na ref confere para Vista Piloto e ponte; trava difere só pela linha condicional declarada. Perda declarada:
26 linhas do painel.html = gravação na nuvem (d1a8aa45d).
Não conferido: o ar (Vercel/Supabase), compilação do iPhone, catraca na ref real (54/0 é a rodada catraca-1b-6.txt).
