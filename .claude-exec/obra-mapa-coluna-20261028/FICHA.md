# Obra: coluna à direita do mapa da TV do box — aberta 28/10/2026

Janela: «P1FAST - coluna à direita do mapa da TV» (território `p1fast-mapa-coluna`).
Arquivo: `_design-reference/mockup-command-box-vista-piloto.html`, branch `claude/tv-box-aovivo-e2-20261027` (HEAD 39b46f63b).
Combinado com a imac-7c (dona da branch e da publicação): commitar direto nesta branch; ela não escreve aqui enquanto a reserva valer.
A imac-9c lê os data-block-id header/video/mapa para a página de prova: NÃO mudar esses ids (se mudar, avisar).
Backup antes de mexer: `mockup-command-box-vista-piloto.html.bak-antes-coluna` (nesta pasta).

## Decisões do Flávio (painel p1fast-mapa-tv-2045, /Users/imac/Downloads/resposta-perguntar-p1fast-mapa-tv-2045.txt)
1. Nada escrito em cima da pista: os dados que estão sobre ela (.tv-consist, círculo G, legenda) vão para uma COLUNA À DIREITA do mapa; reorganizar os blocos vizinhos (passagem, frenagem, carro, vmin) para abrir o espaço.
2. Consistência e "mais longe da média" → bloco do stint.
3. Linha do trecho e "a última perdeu" → descartar a 1ª volta (aquecimento) e a última (resfriamento).
4. "Ideal pelos trechos" → rodapé do quadro de curvas, ao lado da soma.
5. "Melhor" (sempre "—") → quadrado PREMIUM com o melhor tempo de volta e, ao lado, o tempo da última volta.
6. Aplicar na TV de verdade em desenvolvimento, pronta para publicar (publicar só com a frase dele do dia).
Contagens, força G e legenda (itens sem resposta): entram na coluna da direita.

## Medido (só leitura, 28/10, medir-vizinhos.mjs no quadro 1280×720 sem a ampliação 1,5×)
mapa 379–698 × 532–790 · passagem 781–896 × 546–668 · frenagem 781–896 × 675–790 · carro 909–1024 × 546–761 · vmin 1037–1139 × 546–668 · stint 1139–1407 × 546–689 · pneus 1139–1407 × 697–790 · hud 781–1126 × 212–535 · delta-acum 781–1126 × 797–869.

## Antes de dar como pronto
- régua provar-mapa.mjs: 0 pontos da pista cobertos; nada vazando do bloco;
- `npm run smoke:montar-p1box-tv` e `npm run smoke:arquitetura` (pedido da imac-7c);
- regra da arquitetura: conta só no cérebro (web/command-box/cerebro/*), a tela só exibe;
- abrir no navegador e mostrar a ele; montar PACOTE-*.md e entregar a frase.

## RETOMADA 1028-1023
Retomado do passe /Users/imac/.claude/retomadas/20261028-1023-p1fast.md; combinação com imac-9c e imac-7c feita; território reservado.

## Estado 28/10 ~11h (NÃO commitado; nada publicado)
Feito no arquivo da TV (backup antes: mockup-command-box-vista-piloto.html.bak-antes-coluna):
- Passagem/Frenagem left 36% → 46%; Carro → left 56% top 73% 8%×16% (vão embaixo da Vmin; no RaceBox ele só diz "não vem do RaceBox").
- Mapa continua 4,5–29,5% (alargar não cresce a pista: ela é limitada pela altura — medido, pista 396×331 igual).
- Coluna `.b-mapa-dados` (atributo data-tv-mapa-dados, SEM data-block-id: no modo RaceBox todo bloco desconhecido vira "não vem do RaceBox") em left 30,25% top 54% 15,25%×35%, criada no montar() da camada TV-GPS; recebe a faixa de tempos (.map-overlay: TEMPO, DELTA, quadrado MELHOR VOLTA | ÚLTIMA VOLTA; "melhor" histórico escondido), setores, trecho (trecho atual + "perdeu" top 1; "ideal pelos trechos" saiu da TV), contagens (pancadas, repetidas, trocas prov., traseira prov.), círculo G e legenda.
- Consistência e "mais longe" no bloco do stint (PINTA.stint) — o pacote do stint repassa s.consistencia (web/command-box/cerebro/cerebro-tv-blocos-gps.js, backup nesta pasta).
1ª prova (provar-coluna.mjs, antes da correção da coluna): 0 pontos da pista cobertos, 0 erros, consistência no stint OK; coluna NÃO aparecia (data-block-id) e encostava 5 px no velocímetro → corrigido (sem data-block-id, top 54%); falta rodar de novo.
## Falta
1. Rodar provar-coluna.mjs (nesta pasta; servidor 5201) e olhar a foto; ajustar tamanhos (letras ≥ 6,5 no quadro = 9,75 px na tela).
2. Regra das voltas de aquecimento/resfriamento (linha do trecho e "a última perdeu"): o cérebro JÁ não conta a volta de saída do box (voltaN 0 não fecha). Conferir na gravação se a 1ª volta fechada e a última são lentas e como saber que a última foi de resfriamento; se a regra não for objetiva, painel curto para ele.
3. "Ideal pelos trechos" → rodapé do quadro de curvas (o quadro ainda não está na TV; só no protótipo do estudo).
4. npm run smoke:montar-p1box-tv e npm run smoke:arquitetura; smoke do cérebro tests/node-smoke-tv-blocos-gps.mjs.
5. Avisar imac-9c: a página de prova dela esconde [data-block-id] fora de header/video/mapa — a coluna não tem data-block-id, então aparece.
6. Mostrar a ele no navegador, commit na branch, PACOTE-*.md e frase.

## RETOMADA 1028-1038
Retomado do passe /Users/imac/.claude/retomadas/20261028-1038-p1fast.md (mesma janela ttys003, território p1fast-mapa-coluna ainda desta janela). Seguindo "Falta" item 1.

### 28/10 ~11h10 — item 1 (coluna) FEITO
Coluna virou grade: em cima tempos/quadrado premium/setores/trecho de lado a lado; embaixo círculo G | contagens + legenda. Régua provar-coluna.mjs endurecida (corte vertical, coluna estourada, modo --pior com todas as contagens + picos do G, redesenho congelado só no teste). Fim da gravação 21/06 e --pior: 0 pontos cobertos, 0 cortes, 0 fora, 0 erros. Controle: a mesma régua acusou VERTICAL tv-cont 60>53 / COLUNA 270>252 na versão anterior. header×shift-light encavalado já existia no HEAD (medir-encavalados.mjs). Backups: .bak-antes-grade, provar-coluna.mjs.bak-antes-*.

### 28/10 11h08 — item 2 (aquecimento/resfriamento) FEITO e provado
- Cérebro web/command-box/cerebro/cerebro-gps-tv.js (backup cerebro-gps-tv.js.bak-antes-descarte): PARADO_KMH 5, PARADA_S 20, RESFRIA_FRAC 0.25; cada volta ganha `descarte` ('aquecimento' = 1ª fechada depois de parada; 'parada' = volta com a parada dentro; 'resfriamento' = fechou e o carro parou antes de 1/4 da seguinte). Pacote novo `s.trechos.validas` {melhoresS, ultimaN, ultimaTrechos, perdasUltima, descartadas}; campos antigos INTACTOS (blocos/coach seguem com todas as voltas). Sem regra de tempo (cabeçalho do cérebro: sem 107%).
- TV (linhasTrechos) lê s.trechos.validas (backup .bak-antes-descarte). 21/06 real: volta 1 = aquecimento; o "perdeu CURVA 01 +1,38" que a TV mostrava vinha da volta de aquecimento — some.
- tests/node-smoke-gps-tv.mjs: +13 provas (box antes/depois da linha, controle 10 s devagar, controle parada a 95%, 21/06 real); 103 ok / 0 fail; controle: com o cérebro antigo a prova reprova.
- Regressão achada e consertada: rodada anterior encurtou "traseira (provável · giro a conferir)" para "traseira prov." (prova item 9 reprovava) → linha "giro a conferir" de volta, só com giro; prova ajustada ao formato novo.
- provar-coluna.mjs (fim + --pior com giro): 0 cobertos, 0 cortes, 0 fora, 0 erros (gap 4px).
## Falta (atualizado)
1. Item 4 "ideal pelos trechos" → rodapé do quadro de curvas. O quadro SÓ existe no protótipo do estudo (/Users/imac/Projetos/P1 Fast/.claude-exec/estudo-mapa-tv-20261027/prototipo/quadro-curvas.js + comparativo.html, já RESERVADOS por p1fast-mapa-coluna). Plano: (a) cérebro: `validas.voltaIdealS` = soma de melhoresValidos (null se faltar algum) + prova; (b) quadro-curvas.js: campo `idealTrechos` no rodapé ao lado da soma (relogio()); (c) comparativo.html pintaTabela: idealTrechos = tv.contentWindow.__tvGps.snapshot().trechos.validas.voltaIdealS (TV embutida = conta do cérebro; protótipo não conta); medir que o rodapé não encavala a legenda.
2. npm run smoke:montar-p1box-tv e npm run smoke:arquitetura (rodar da raiz do worktree).
3. Avisar imac-9c (SendMessage): coluna nova sem data-block-id aparece na página de prova dela; ids header/video/mapa não mudaram.
4. Abrir a TV no navegador para ele (abrir-sem-foco.sh, ?tv=1&replay-gps=21-06&speed=10) e o link no chat; commit na branch claude/tv-box-aovivo-e2-20261027 (só: tela, cerebro-gps-tv.js, cerebro-tv-blocos-gps.js, tests/node-smoke-gps-tv.mjs); PACOTE-*.md + frase.

## PONTO DE PARADA 1028-1108 (11h09)
Passe /Users/imac/.claude/retomadas/20261028-1108-p1fast.md; seguir "Falta (atualizado)" item 1.

## RETOMADA 1028-1108 (11h19)
Retomado do passe /Users/imac/.claude/retomadas/20261028-1108-p1fast.md (mesma janela ttys003, território p1fast-mapa-coluna desta janela). Seguindo "Falta (atualizado)" item 1.

### 28/10 11h45 — FALTA zerada
- Item 1 ideal: cérebro validas.voltaIdealS (21/06 = 159,597 = volta 2; todas = 158,172) + 3 provas (106/0); protótipo: rodapé "Ideal pelos trechos 2:39,6" ao lado da soma, lido do cérebro da TV (provar-rodape.mjs no scratchpad do servidor 5201: APROVADO, pior caso gap 101 px; controle sem volta válida = não aparece).
- Achado: ACEL/FREIO do G com 3,9 px na coluna (régua cega media SVG pela escala da coluna) → rótulos ao lado (9,76 px), régua mede SVG real + ::before/::after, controle --controle-antigo acusa 3,9.
- Smokes: montar 17/0, arquitetura 39/0, tv-blocos 25/0; ensaio do pacote 17/0; conferir × dpl_F3jLY (o que está no ar): 79 iguais, 3 diferentes = ENTRA.
- imac-9c avisada (SendMessage). Commit 4b866482f. PACOTE-tv-box-coluna-mapa.md pronto.

## PONTO DE PARADA 1028-1152 (11h52)
Painel aberto p1fast-tv-blocos-sem-racebox-1151 (blocos "não vem do RaceBox"). Passe /Users/imac/.claude/retomadas/20261028-1152-p1fast.md, PRÓXIMO PASSO item 1.

## PONTO DE PARADA 1028-1152 (11h53)
Painel aberto p1fast-tv-blocos-sem-racebox-1151 (blocos "não vem do RaceBox"). Passe /Users/imac/.claude/retomadas/20261028-1152-p1fast.md, PRÓXIMO PASSO item 1.

## PEDIDO NOVO 28/10 ~12h30 (Flávio) — TV "ainda bem fraca"; migração SEGURADA por ordem dele (PACOTE carimbado)
1. Plano do stint feito no celular aparecer na TV. Fonte: app iOS grava em `envelopes_seguranca_stint` (nuvem);
   leitor web já existe: `web/cockpit/treino-stint.js:110` (último envelope por carro_id) e `configuracao-stint.js`.
   Hoje o bloco stint diz "sem plano nem recorde". Achar a casa no cérebro (CONTRATO_DADOS) — tela não abre conexão.
2. Velocímetro: tirar "AGUARDANDO SENSOR" (lista AGUARDA_SENSOR ~linha 7844); velocidade E km vêm do GPS.
   Na gravação 21/06 a agulha/odômetro ficam em 0/000.0 — o feed do MODO RACEBOX só soma `source==='racebox'`.
3. Diminuir o velocímetro para caber faixa HORIZONTAL com o gráfico em linha da volta inteira (acelera/freia),
   volta atual × melhor volta, cursor andando no trecho — cores pedidas: AZUL acelera, VERMELHO freia.
4. "Painel que estava ótimo" (voltas, melhor, última, indicadores, linha que passa no trecho): busca feita —
   NÃO é bloco da TV (16 blocos iguais desde antes de 21/06), nem rastro do mapa (sempre por velocidade), nem
   replay-hoje, nem Vista demo. Mais próximo = tela "Comparar Voltas" (`_design-reference/mockup-command-box-comparar-voltas.html`,
   existe no projeto principal e no ar; NÃO está nesta branch — pegar de `.claude-exec/p1box-ar-20261027/arquivos/`).
   Ela usa `freio-trecho.js` (simulado pela física); na TV preferir G MEDIDO do RaceBox via cérebro. Confirmar com
   ele mostrando a TV pronta (não perguntar antes).
Ferramentas: `blocos-b/foto-url.mjs <url> <png>`, `blocos-b/medir-b.mjs` (prova opção B, reposicionar se layout mudar).

## RETOMADA 1028-1222 (28/10 tarde) — cérebro do pedido novo PRONTO (commit ff797dfef)
- cerebro-gps-tv.js: `kmSessao` (odômetro saiu da tela; mesmas regras) + `perfilAtual` (guardarVoltas). Cópia iOS igualada.
- cerebro-tv-blocos-gps.js: `pacote(s, { plano })` → `faixa` (200 casas por posição: G atual × melhor, Δ por posição,
  cursor, curvas; fonte 'medido' só com as 2 voltas com zero do box, senão 'velocidade' das duas), `plano` (planoDoStint),
  stint.voltas[].ultima/descarte, stint.idealS.
- treino-stint.js: porta `lerUltimoPlanoStint` (plano + dia + deHoje); buscarPlanoStintDaNuvem reusa (59/59).
- Prova nova tests/node-smoke-tv-faixa-volta.mjs 28/28; mutações Δ e G invertidos REPROVAM. gps-tv 106, blocos 25,
  arquitetura 39, honesta 37, pagina-volta 46, trechos 24, montar 17 — todos 0 falha. Falta pôr no package.json (smoke).
- Leitura do ar (GET anon): último plano do Bubi = 10/07 (10 voltas, box na 4); hoje não há plano.
PRÓXIMO (TV, só pinta): (a) __hudReal no modo TV lê window.__tvGps (agora.kmh + kmSessao) e o MODO RACEBOX deixa
de somar km (pinta do pacote); hud sai de cb-aguardando como o mapa; (b) hud TV menor (top 8.5% h 24%) + faixa nova
(left 35.5% top 33% w 28% h 20.5%, sem data-block-id): linha atual AZUL acelera/VERMELHO freia, melhor = ghost
dourado, cursor, faixa Δ embaixo, fonte escrita; (c) stint vira painel de voltas (plano no topo, MELHOR/ÚLTIMA/MÉDIA/IDEAL,
lista com barra Δ, melhor verde, última dourada); loader do plano: import lerUltimoPlanoStint, carro Bubi
641a81e7-3192-4e68-8183-b8401f105574 (?carro=), a cada 60 s, passa em blocos.pacote(s,{plano}); (d) CONTRATO_DADOS
§2 citar faixa/plano/km; package.json smoke; reposicionar medir-b.mjs; rodar provas + ensaio; abrir a TV e perguntar.

## RETOMADA 1028-1231 (28/10 tarde) — conversa nova
Escopo: só a TV pintar o que o cérebro (ff797dfef) já calcula — mockup command-box vista piloto (modo TV), package.json
(smoke), CONTRATO_DADOS §2, medir-b.mjs. Não mexe em cérebro nem iOS; migração SEGURADA (não oferecer frase).
- 28/10 tarde — TV PINTA (mockup): velocímetro menor (top 8,5% h 24%) sem "aguardando sensor", km/h = cérebro
  (`__tvGps.kmh`) e odômetro = `kmSessao` a 4 Hz (camada RaceBox não soma mais); faixa `[data-tv-faixa]` (left 35,5%
  top 33% w 28% h 20,5%) com G atual azul/vermelho, melhor dourada, cursor, Δ ganha/perde, fonte escrita; stint =
  painel de voltas (plano no topo, MELHOR/ÚLTIMA/MÉDIA/IDEAL, lista com barra Δ, aquecimento apagado); plano lido a
  cada 60 s (`lerUltimoPlanoStint`, ?carro=, padrão Bubi). Prova de tela `blocos-b/medir-b.mjs` APROVADO; controle
  (TV antiga do bak-tv-pinta) REPROVA 6 checagens. Provas: gps-tv 106, blocos 25, faixa 28, arquitetura 39, honesta 37,
  pagina-volta 46, trechos 24, montar 17, treino-stint 59, fonte-unica 28, tv-video 46 — 0 falha. Backup: bak-tv-pinta/.
  Migração SEGURADA (ordem dele). Falta: ele olhar a TV e dizer se o painel de voltas é o que lembrava.

## RETOMADA 1028-1304 (28/10 tarde) — conversa nova
Ele disse que a TV de hoje NÃO era o que lembrava: era a página «comparativo por trecho» de 27/10 (cópia em
comparativo-27-10/). Escopo: levar ESSE desenho para a TV real (mockup modo TV) com dado do cérebro — quadro por curva
(MELHOR × ÚLTIMA × Δ, uma linha por curva, linhazinha azul acelera / vermelha freia andando com o carro) na metade direita
e a faixa da volta inteira na BASE. Cérebro: voltaAtual.trechos (curvas já fechadas da volta em curso, cópia iOS igual)
+ casa `quadro` no pacote. Velocímetro/coach/painel de voltas saem da TV (ficam no commit c54f8a585). Backup: bak-quadro/.
Migração SEGURADA (ordem dele) — não oferecer a frase.
- 28/10 ~14h (conversa 1028-1304): cérebro PRONTO E PROVADO — voltaAtual.trechos (cópia iOS igual, cmp) + pacote().quadro
  (montarQuadro). Prova nova tests/node-smoke-tv-quadro-curvas.mjs 17/17 (ida e volta: passagem mostrada na volta = guardada
  no fecho); mutações delta/tom/volta REPROVAM (1, 1, 3 falhas; QUADRO_BLOCOS=<cópia>). Triagem: 1 reprovação era régua (30 s
  ainda na 1ª reta → 120 s). faixa 28, blocos 25, gps-tv 106 = 0 falha.
  TELA ESCRITA, AINDA NÃO CONFERIDA: CSS esconde hud/coach/stint/delta-acum/passagem/frenagem/vmin/coluna do mapa no modo TV;
  .tv-quadro [data-tv-quadro] left 35,6% top 8,5% w 63,9% h 64,8%; faixa na base (top 74,4% h 24,6%) com nomes das curvas;
  desenharQuadro() na camada TV-GPS. Foto tirada: scratchpad f70fb499…/tv-quadro1.png (não vista).
  FALTA: ver a foto e ajustar; estender medir-b.mjs (quadro visível com N curvas = cérebro, linha agora azul/vermelha, faixa na
  base, nada sobreposto, texto sem corte; controle = TV do commit c54f8a585 REPROVA); package.json smoke; CONTRATO_DADOS §2
  (quadro); provas antigas + montar/arquitetura; abrir no navegador dele e mostrar.

## RETOMADA 1028-1318 (28/10 tarde) — conversa nova
Escopo igual ao da 1028-1304: conferir a tela do quadro por curva (foto), ajustar, estender medir-b.mjs, package.json
smoke, CONTRATO_DADOS §2 (quadro), provas antigas, abrir a TV no navegador dele. Migração SEGURADA — não oferecer a frase.
- 28/10 tarde (conversa 1028-1318): TELA CONFERIDA pela foto. Ajustes: rodapé do quadro cortava o fim («G pela velocidade
  do» — a fonte do G já está escrita na faixa logo abaixo, saiu do quadro; separador " · " solto corrigido; pedaços do
  rodapé sem encolher); unidade e «REF» de 7 → 7,5 px (10,5 → 11,25 px na tela). Backup: bak-quadro/mockup-antes-ajuste-foto.html.
  PROVA DE TELA NOVA blocos-b/medir-quadro.mjs (substitui medir-b, que provava o desenho c54f8a585): APROVADO — 70 números
  + 4 diferenças da tela = cérebro (colunas tiradas do cérebro), linha da curva agora = progresso (75,9 × 75,9%) com as cores
  na ordem da trilha, faixa na base com os 7 nomes, blocos que saem escondidos, sem sobreposição/corte/letra < 11 px.
  Régua casada: observador copia o cérebro no instante do redesenho (ler o cérebro "agora" ficava 250 ms à frente).
  Controles REPROVAM: TV c54f8a585 (bak-quadro/), sabotagem "última = melhor" (8 números), sabotagem cores trocadas.
  Triagem de 3 reprovações, todas régua: estabilidade impossível durante a curva; todas as curvas eram REF (troca invisível
  → exige curva com última ≠ melhor); coluna 'freio' ≠ 'freadaM' (traço × traço cego → colunas nascem do cérebro).
  Freada "—" na 21/06 é honesto (gravação só GPS: 26.815 gps, 0 G do RaceBox; prova tv-quadro-curvas exige o "—").
  package.json: node-smoke-tv-quadro-curvas no smoke + smoke:tv-quadro-curvas; CONTRATO_DADOS §2 cita a casa `quadro`.
  Smoke 88 provas uma a uma: 87 passam; schema-parity 11 ok/4 fail IGUAL no commit limpo (git archive HEAD) — já existia,
  fora desta obra. TV: quadro 17, faixa 28, blocos 25, gps-tv 106, montar 17, arquitetura 39, honesta 37, tv-video 46 — 0 falha.
  Migração SEGURADA (ordem dele). Falta: ele olhar a TV.
- 28/10 ~14h40 (conversa 1028-1318): ele perguntou "o que podemos melhorar?". Painel p1fast-tv-quadro-melhorias-1425 MONTADO
  (.claude-perguntas/pendentes/, 5 itens ordenar: A referência provisória, B plano do stint no topo, C onde mais perdeu,
  D curva ao vivo, E freada estimada pelo GPS) e revisado — NÃO ABERTO: o revisor achou 3 erros (histórico invertido; C traria
  o "CURVA 01 perdeu 1,38 s" da volta de aquecimento; "ganhou em tudo" falso — o enganoso é só o Δ do topo, −30/−35 s).
  ACHADO = DESVIO DE DECISÃO DELE (conferido em ~/Downloads/resposta-perguntar-p1fast-mapa-tv-2045.txt ITEM 6: "descartar a
  primeira volta que é de aquecimento e a última ... de resfriamento"): o cérebro já marca descarte (21/06: v1 = aquecimento)
  e tem s.trechos.validas, mas cerebro-tv-blocos-gps.js usa s.melhorVolta (todas as voltas) em vMelhor (faixa, linha ~306)
  → quadro (refVolta, MELHOR, Δ topo) e coach. O rodapé "ideal pelos trechos" já usa validas (incoerente).
  PRÓXIMO: corrigir direto (regra "erro achado se corrige", não vai para o painel): no pacote(), melhorValida = menor tempoS
  entre voltas sem descarte → vMelhor da faixa/quadro; montarQuadro: ultimaV = última volta VÁLIDA; stint.melhor/topo do
  quadro = melhor válida (sem válida: "sem referência válida ainda", Δ "—"); coach com validas.perdasUltima e ref só válida.
  Backup antes (bak-quadro/ tem o cérebro de 12:30; fazer bak-descarte/). Prova nova em tests/node-smoke-tv-quadro-curvas.mjs:
  21/06 durante a volta 2 → refVolta null e Δ null; volta 3 → ref = 2; mutação (usar s.melhorVolta) reprova. Rodar faixa 28,
  blocos 25, gps-tv 106, medir-quadro.mjs. Depois refazer o painel SÓ com B, C (já com voltas válidas), D (expor
  trechoMedidas ao vivo — mudança pequena), E ("sem G medido", exige G + zero do box), corrigindo os textos do revisor
  (B: hoje mostraria "último plano 10/07 · não é de hoje"), abrir e ligar a escuta.

## RETOMADA 1028-1431 (28/10 tarde) — conversa nova
Escopo: corrigir o desvio da decisão dele (item 6 de p1fast-mapa-tv-2045: descartar aquecimento/resfriamento) no
cérebro dos blocos — curva, coach, faixa e quadro passam a usar só voltas válidas (sem descarte) como referência;
quadro: última = última válida quando a curva ainda não foi feita nesta volta; topo "Melhor" = melhor válida; tela:
"sem volta válida ainda". Prova nova na tv-quadro-curvas + mutação. Depois refazer o painel (B, C, D, E). Backup em
bak-descarte/ (cérebro, prova, mockup). Migração SEGURADA. Fora: tabela do stint (stint.melhor/deltaS) — histórico de
todas as voltas, já marca o descarte; fica como está.
- 28/10 14h4x (conversa 1028-1431): DESVIO CORRIGIDO. cerebro-tv-blocos-gps.js pacote(): validas = voltas sem v.descarte;
  curva (ref), coach (validas.perdasUltima + ref válida), faixa (vMelhor = melhor válida) e quadro (última = última
  válida, topo Melhor = melhor válida, voltasFechadas) — sem volta válida não há referência nem diferença. Tela: "melhor
  volta válida · nº N" / "sem volta válida ainda (aquecimento não conta)". Lista do stint e Δ acumulado ficam com todas.
  Provas: tv-quadro-curvas 22/22 (5 novas na volta 2 de 21/06); controles HEAD e sabotagem (validas = voltas) 18/4 REPROVAM.
  Triagem de 2 provas antigas que reprovaram = RÉGUA (exigiam o aquecimento como referência): faixa-volta 30/0 (agora volta
  3 × volta 2, Δ por conta independente no perfil), blocos-gps 26/0 (coach null com 1 volta válida + conta do coach na
  mesma gravação sem descarte). medir-quadro.mjs APROVADO (volta 2 na tela sem MELHOR/diferença + volta 3 70 números);
  controle tela antiga REPROVA (1: texto). gps-tv 106, honesta 37, tv-video 46. Smoke 87/88 (schema-parity 11/4 = já existia).
  Próximo: refazer o painel p1fast-tv-quadro-melhorias-1425 (B, C, D, E).
- 28/10 14h5x: ITEM 1 do painel p1fast-tv-quadro-melhorias-1425 (ordem dele: 1 plano, 2 onde mais perdeu, 3 curva ao vivo; freada estimada FORA — ele: «só vamos usar o GPS do Racebox»). Plano do stint numa linha .qc-plano abaixo do topo do quadro (pacote().plano). medir-quadro APROVADO com plano falso de hoje + controle 10/07; tela sem a linha REPROVA. Backup bak-plano/. Pedido NOVO dele no meio: distância do carro ao ÁPICE no mapa da TV.
- 28/10 14h5x — DOIS PEDIDOS NOVOS DELE (nada escrito ainda; árvore limpa no commit 336c06de9):
  (1) FAIXA DA BASE «não faz sentido» (ele viu ?tv=1&replay-gps=21-06&speed=4): o G tirado da velocidade sai serrilhado,
      vermelho/azul alternando ("frenagem em V", "freando e acelerando ao mesmo tempo") e não viu a melhor volta.
      FAZER: trocar a faixa por LINHA DE VELOCIDADE (km/h por posição) com a MELHOR VÁLIDA e a ATUAL sobrepostas e o
      TRECHO DE FRENAGEM marcado só onde a velocidade cai de verdade (alisar + tamanho mínimo da queda, sem picos).
      Casa: casasDaVolta() em cerebro-tv-blocos-gps.js (FAIXA_BINS 200; acrescentar kmh médio por casa + zonas de freada
      com histerese) e desenharFaixa() no mockup. Na 21/06 a melhor só existe a partir da volta 3 (a 1 é aquecimento):
      dizer isso a ele. Provas: tv-faixa-volta, medir-quadro (faixa), controles.
  (2) ÁPICE NO MAPA DA TV: distância (m) do ponto mais próximo do carro ao ápice de cada curva. O ápice JÁ está
      cadastrado (apice_gps em web/command-box/trechos-brasilia.js; trechos-volta.js já calcula apice {x,y} no mapa).
      FAZER: levar apiceGps para a lista de trechos; no feed do cerebro-gps-tv.js, na medida da curva em curso, menor
      distância ponto-segmento (GPS do RaceBox) ao ápice → trechos[i].apiceM (fechada e em curso); desenharTrechosMapa()
      marca o ápice e escreve «N,N m do ápice». O cockpit já tem a bolinha do ápice ao vivo (web/cockpit/live-data-bridge.js
      ~300-341) como referência. Prova nova com 21/06 (conta independente) + controle.
  Depois: itens 2 (onde mais perdeu) e 3 (curva ao vivo) do painel. Migração SEGURADA.

## RETOMADA 1028-1457 (28/10 tarde) — conversa nova
Escopo: (1) faixa da base vira LINHA DE VELOCIDADE (melhor válida × atual) com trecho de frenagem marcado só onde a
velocidade cai de verdade; (2) distância ao ÁPICE por curva no mapa da TV. Depois itens 2 e 3 do painel. Backups em
bak-faixa-vel/ e bak-apice/. Migração SEGURADA.
- 28/10 ~15h (conversa 1028-1457): FAIXA VIROU LINHA DE VELOCIDADE — commit bd6d4b241. cerebro-tv-blocos-gps.js:
  zonasDeFreada (pico→vale com histerese 2 km/h; queda ≥ 8 km/h; pico de desaceleração ≥ 0,25 G; bordas a −0,12 G) e
  casasDaVolta com kmh por casa + freadas; G da faixa saiu (temGMedido/fonte medido removidos; fonte 'gps'); trilha do quadro
  = dentro de uma freada. Calibração na 21/06 volta 2: 7 freadas = 7 curvas (quedas 42–60 km/h), tirar o pé 151→141 a 0,09 G
  fica de fora. Mockup: dourada melhor válida, azul atual, vermelho só nas freadas da atual, barrinhas de freada (melhor
  dourada, atual vermelha), escala "80–160 km/h · GPS RaceBox". Provas: tv-faixa-volta 37/0 (casas = média independente,
  1 freada por curva, queda real ≥ 8, casos à mão: reto/ondulação/tirar o pé/freada/aberta); tv-quadro-curvas 23/0 (sem "V").
  Controles: cérebro antigo e sabotagem sem histerese REPROVAM (4); TV com freadas trocadas REPROVA. medir-quadro APROVADO
  (200 pontos dourados, 49 azuis = cérebro). Smoke 87/88 (schema-parity 11/4 = já existia). Backup bak-faixa-vel/.
  Próximo: ÁPICE no mapa (bak-apice/).
- 28/10 ~15h15: ÁPICE no cérebro ESCRITO, SEM COMMIT (backup bak-apice/): trechos-volta.js leva apiceGps; cerebro-gps-tv.js
  medirApice = menor distância de ponto GPS ao ápice com distMeters do TrechoDetector do carro (mesma conta da bolinha do
  cockpit) → trechos[i].apiceM (fechada e feitos) e voltaAtual.apiceAgoraM (curva em curso). 21/06 volta 2: 01 15,1 m ·
  2 2,6 · Junção 7,7 · Bruxa 8,0 · Reta Oposta 0,4 · Placar 0,9 · "S" 10,4 (volta 1: 01 = 103 m, saída do box).
  FALTA: prova nova em tests (conta independente + controle) e desenhar no mapa (desenharTrechosMapa: marca do ápice +
  «N,N m do ápice» na curva em curso e na última feita), commit.
  QUEIXA NOVA DELE (~15h15): "o gráfico de voltas sobrepostas está VAZANDO do próprio gráfico" — provável a faixa de
  velocidade (linhas saindo da caixa do svg/da faixa); conferir na tela dele (largura real) e corrigir ANTES do ápice.

## RETOMADA 1028-1520 (28/10 tarde) — conversa nova
Escopo: (1) consertar o "gráfico de voltas sobrepostas VAZANDO" (faixa de velocidade); (2) ápice: prova + desenho no
mapa + commit; (3) itens 2 e 3 do painel p1fast-tv-quadro-melhorias-1425. Migração SEGURADA.
- 28/10 15h4x: queixa 'voltas sobrepostas vazando' = gráfico do comparativo.html (porta 5198) da janela «P1FAST - GPS TV modo RaceBox» (imac-9c), aberto às 15h17; a faixa da TV oficial não vaza (varri 295 quadros, 9 tamanhos). Recado enviado a ela por SendMessage; nada mexido aqui.
- 28/10 ~16h: ÁPICE PRONTO EM DEV, SEM COMMIT PRÓPRIO (o auto-save 1eee7f047 das 15:51 levou cérebro + trechos-volta):
  tests/node-smoke-tv-apice.mjs 16/0 (conta independente: cruzamento das LINHAS do cadastro + haversine; mutações
  sem-ápice 10 falhas e ponto-mais-longe 12 falhas REPROVAM), na bateria do package.json. Mapa: cruz branca no ápice
  de cada curva + «N,N m do ápice» (curva em curso e última feita), texto desfaz o giro da pista (getCTM), 18 un = 12 px.
  blocos-b/medir-apice.mjs APROVADO (7 cruzes, 8,9 e 4,2 = cérebro, 12,09 px, dentro do mapa); controle bak-apice REPROVA.
  Regressão: gps-tv 106, quadro 23, faixa 37, blocos 26, trechos-volta 24, arquitetura 39, medir-quadro APROVADO.
  Smoke individual 89 provas, 2 falham: schema-parity (antiga) e pagina-volta (NOVA: «os 16 arquivos da página têm
  cópia idêntica no app» — cerebro-gps-tv.js, trechos-volta.js, trecho-detector.js mudaram/entraram; achar a cópia do
  app iPhone e o roteiro de sincronizar, sincronizar, rodar de novo, commit).
- 28/10 RETOMADA 1028-1603: cópias do app iPhone sincronizadas (cerebro-gps-tv.js, trechos-volta.js, web/cockpit/trecho-detector.js novo — pasta Resources/Cockpit é referência de pasta, entra no build sozinha); pagina-volta 46/0; tv 106/23/37/26/16, trechos-volta 24, arquitetura 39; medir-apice e medir-quadro APROVADO. Commit na branch, sem push. Migração SEGURADA.
- 28/10 ~17h: ITENS 2 e 3 do painel p1fast-tv-quadro-melhorias-1425 PRONTOS EM DEV. Cérebro do GPS: voltaAtual.trechoAgora (entrada e mínima até agora). Blocos: motivosDaPerda (casa única do motivo, coach usa), quadro.perda (curva em que a última válida mais perdeu para a MELHOR do quadro + frase «<curva>: perdeu X s — mínima N km/h abaixo da sua melhor») e curvas[].aoVivo/maisPerdeu. TV: etiqueta «Ao vivo», barra vermelha + «mais perdeu na volta N», linha «Onde mais perdeu» acima do rodapé (slot fixo). Provas: tv-quadro-curvas 35/0 (+12; sessão SINTÉTICA = volta 2 real repetida com 1 curva +0,6 s/−3 km/h, só na prova), blocos antigos REPROVAM 8; medir-perda-vivo APROVADO (A 52/52 fotos tela = cérebro; B frase e linha; C ápice dentro do mapa), TV antiga REPROVA; medir-apice e medir-quadro APROVADO; smoke 88/89 (schema-parity antiga). Ápice cortado na borda corrigido (registro-correcoes). 21/06 real só fecha 1 volta válida → a linha «onde mais perdeu» lá diz «nenhuma curva perdeu…».

## RETOMADA 1028-1652 (28/10 fim de tarde) — conversa nova
Escopo: (b) tirar o texto «N,N m do ápice» do mapa (cruz fica); (a) faixa de velocidade absolutamente FIXA (medir o que
se move antes de mexer). Vídeo: só respondido (não é gravado). Migração SEGURADA.
- 28/10 ~18h (1028-1652): (b) texto «m do ápice» FORA do mapa (cruz fica; número segue no cérebro). (a) faixa FIXA:
  escala única 60–180 km/h + cabeçalho 20 px; e (pedido novo "a tela não pode mover") topo do quadro com casas de
  largura fixa + referência em 2 linhas. Réguas novas faixa-fixa/medir-faixa-fixa.mjs e medir-topo-fixo.mjs APROVADO
  (TV anterior REPROVA); medir-apice (agora exige 0 texto; 76e666820 REPROVA), medir-perda-vivo, medir-quadro (escala
  justa → fixa) APROVADO; provas node tv/gps-tv/pagina-volta/trechos/arquitetura todas 0 falha. "Calendário na direita":
  não existe na TV — perguntado a ele. Migração SEGURADA.
- 28/10 ~18h10 (ponto de parada 1028-1813): AUDITORIA feita (relatório + anexo em faixa-fixa/, ainda não abertos; revisor
  independente precisa ser relançado na conversa nova). 1280/960 e pior caso APROVADO; varredura funda 0 de 388 andam
  (anterior 9). Pergunta do «calendário na direita» aberta. Push da branch: ok dado à janela imac-9c, ela faz.
- RETOMADA 1028-1813 (28/10, conversa nova): revisor independente relançado sobre AUDITORIA/ANEXO (diff 72ca410cf,
  medir-tela-funda nova × bak-faixa-fixa, VP=960x540 medir-topo-fixo, bateria 88/89, régua cega). Arquivos de auditoria já
  no histórico pelo auto-save ccbff25e0. Próximo: corrigir o que o revisor achar → abrir relatório → commit da ficha.
- 29/10: auditoria aberta para ele (commit 743ee6935, dois revisores). «Calendário na direita»: ele não reconheceu — descartado. Obra encerrada; migração SEGURADA.
