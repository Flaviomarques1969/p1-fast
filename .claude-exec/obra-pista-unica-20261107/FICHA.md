# OBRA — P1 Fast · PISTA ÚNICA (entrada, saída e ápice num componente só) · aberta 07/11/2026 ~11h30
Janela «P1FAST - pista única: entrada, saída e ápice» (ttys000) · território p1fast-pista-unica-1107 = esta pasta (só ela, por ora).

## Pedido dele (ditado, 07/11 ~11h30, literal)
"Nós precisamos ter uma pista única, dela, todas as telas usam esse dado original, senão vai virar uma bagunça com o tempo.
Ponto de entrada, ponto de saída, ápice, tudo tem que estar num componente só, que todas as telas consultam. Então, os 25 metros
antes da primeira freada que nós temos em cada trecho vale para esse conceito."
Origem: pedido anterior (~11h20) da nuvem de G — "o ponto de entrada do trecho, pode colocar ele a 25 metros antes da primeira
frenagem que você tem aí nessas voltas, daquele trecho". Parte 1 do mesmo pedido (tirar 3 textos da nuvem) = janela TVBOX.
Regra gravada: memória regra_p1fast_pista_unica_componente.md (+ linha no mapa-p1fast.md; cópia .bak-antes-pista-unica-20261107).

## Quem mais está na mesa (conferido ~11h30)
- «TVBOX - 11 erros do cérebro da TV» (tvbox-igual-1107, SendMessage tv-box-aovivo-33): dona de trechos-volta.js, cerebro-gps-tv.js,
  cerebro-tv-blocos-gps.js, mockup, ios/p1fast-tv. Avisada: NÃO abre painel, NÃO cria corte próprio na nuvem; pede para ser
  chamada antes de eu mexer nesses arquivos (ela para o arquivo ou faz a troca).
- «P1FAST - estudo freada no mapa da TV» (p1fast-freada-mapa-1107, worktree tv-freada-mapa): usa recorte/medirFrenagem da entrada.
- Obra de arquitetura (p1fast-gestao-1105, fila de 9): NÃO trata do desenho da pista (o 1b juntou ramos do git, não a pista).

## Cópias da pista que a TV lê (resposta da dona, ~11h35)
1 web/command-box/trechos-brasilia.js (TRECHOS_BRASILIA, gerado do BARRAS 27/05: entrada_line_gps, apice_gps, saida_line_gps)
  → cerebro/trechos-volta.js montarTrechosDaVolta (ordem da volta, de/ate/apiceP). 2 tipos-curva-brasilia.js (TIPO_POR_CURVA).
3 pista-cb-polyline.js (POLILINHA + fracDe; app via ios/p1fast-tv/tools/entrada-cerebro.js com GIRO_ATELIER/VIEWBOX_TV).
4 mockup:3554 <path id="track"> = OUTRA cópia do traçado (Bézier no HTML). 5 cerebro-gps-tv.js MARCO_CHEGADA_BRASILIA (:71),
SETORES_FRAC_PADRAO (:76), SENTIDO_BRASILIA (:78). 6 cerebro-tv-blocos-gps.js ANTES_DA_ENTRADA_M=150 (:82), larguras (:96/:98),
FAIXA_PONTA_M (:87). 7 web/cockpit/pista-oficial-brasilia.js + pista-brasilia-commandbox.js (GPS→desenho).
Fora da TV: web/cockpit/apices-semente-brasilia.js (APICES_SEMENTE_BRASILIA, lido em main-t3000.js:43) = OUTRO ápice (trajeto 27/05).
Levantamento completo das 3 cópias do código (oficial, linha-unica, tv-box-aovivo; notebook C#, iPhone, nuvem): agente Explore
em curso → anexar aqui.

## Medição — freada mais cedo por curva (só leitura, 07/11 11h3x)
Fonte: gravação 31/10 11h19 (fixtures/volta-sozinha-2026-10-31/sessao-2026-10-31T14-19-34-408.json.gz, 4 voltas: 162,586 ·
158,672 · 157,341 · 177,037 s), cérebro da worktree tv-freada-mapa (fc456fd1c), recorte + medirFrenagem (início da freada = 2 pontos
seguidos abaixo de FREIO_G; procura a partir de 150 m antes da entrada — nenhuma curva bateu no limite de 150, maior = 89,2 m).
Scripts e saída nesta pasta: freada-mais-cedo.mjs → freada-mais-cedo-31-10-1119.saida.txt; conferir-escala.mjs.
| curva | pisou por volta (m da entrada atual; − = antes) | mais cedo | entrada nova (m da atual) |
| CURVA 01 | v1 −53,1 · v2 −42,7 · v3 −30,1 · v4 −31,9 | v1 −53,1 | −78,1 |
| CURVA 2 | v1 −82,4 · v2 −89,2 · v3 −77,5 · v4 −85,6 | v2 −89,2 | −114,2 |
| CURVA DA JUNÇÃO | −41,4 · −44,2 · −52,5 · −39,4 | v3 −52,5 | −77,5 |
| CURVA DA BRUXA | −77,7 · −74,9 · −76,0 · −76,5 | v1 −77,7 | −102,7 |
| CURVA DA RETA OPOSTA | −67,5 · −59,5 · −57,6 · −47,1 | v1 −67,5 | −92,5 |
| CURVA DO PLACAR | −38,5 · −38,5 · −21,7 · −36,7 | v1/v2 −38,5 | −63,5 |
| CURVA "S" | −48,1 · −46,7 · −44,3 · v4 não freou | v1 −48,1 | −73,1 |
Triagem: retas mostram "freada" só na v4 (177 s, volta lenta/entrada do box: T9 −147,8 no limite da janela, T15 +39) e no T1 (é a
freada da Curva 01 vista do trecho da reta) → não contam; o conceito vale para trecho com freada = curva.
Escala conferida (conferir-escala.mjs): volta = ~5.340 m rodados (v1 5.354, v2 5.343, v3 5.341); fração p do perfil × fracDe da
POLILINHA batem com deslocamento fixo ~0,0055 (POLILINHA começa antes da chegada); COMPRIMENTO 3.354,6 = unidade do DESENHO, não m.
Efeito colateral: trechos são contíguos (saída da reta = entrada da curva) → cada reta antes de curva encurta o mesmo tanto.

## Decisões minhas (ambiente/arquitetura, conto a ele em 1 linha)
- Entrada nova FIXA no componente, recalculada por comando (não muda sozinha a cada volta nova — senão o tempo por trecho de
  voltas antigas deixa de ser comparável). Recalcular = rodar a ferramenta com as voltas escolhidas.

## PRÓXIMO PASSO
1. Receber o levantamento (agente) → tabela de cópias × leitores × fonte; escolher a casa única (a mais lida) e o formato.
2. Plano por tela (cockpit web, notebook C#, iPhone, TV web, Apple TV, nuvem): cada uma passa a ler da casa; régua da fonte
   (fail-closed: tela com cópia própria de entrada/saída/ápice = REPROVA) + controle.
3. Cópia das barras de 27/05 antes de trocar; entrada nova em GPS (linha perpendicular à pista 25 m antes do pisou mais cedo).
4. Combinar com a dona da TV antes de tocar trechos-volta/cerebro/mockup/entrada-cerebro.

## Decisão dele 07/11 11h43 (ditado, literal): "vamos fixar o ponto de entrada. mas ele precisa ser antes do ponto de frenagem."
- Entrada FIXA no componente único = 25 m antes da freada mais cedo das voltas que temos (tabela acima).
- Garantia "antes da frenagem" para o futuro: a régua da pista confere toda volta nova; volta que frear ANTES da entrada fixa
  (ou a menos de 25 m dela) reprova/avisa e o recálculo só ANDA PARA TRÁS (nunca puxa a entrada para depois de uma freada medida).
- Hoje (cadastro BARRAS 27/05) a entrada das 7 curvas fica DEPOIS do início da freada nas 4 voltas (todo pisou é negativo).
- CURVA DA VITÓRIA está no BARRAS (8 curvas: ordem 0,2,3,4,6,8,9,10) mas não aparece como curva na lista do cérebro da TV
  (T15 «Reta → chegada»; só a v4, volta do box, mostrou freada ali) → sem freada medida = entrada atual fica; conferir no levantamento.

## Estado 07/11 11h45
- Parte 1 da nuvem (TVBOX fez): conferida por mim no controle sem janela (:5198) — textos da nuvem = só «ACEL», «FREIO»,
  «anéis 0,5 · 1 · 1,5 G»; foto no scratchpad da sessão (tv-nuvem-1107.png); aba :5198 do Chrome dele recarregada no fundo
  (abrir-sem-foco.sh). A TVBOX relatou: app Apple TV reempacotado 78fd5f75, BUILD SUCCEEDED, simulador 11:39, nuvem 81/81, app 73/73.
- Levantamento das cópias da pista: agente Explore lançado ~11h35 (só leitura, 3 cópias do código). Se a conversa nova não
  receber o resultado, RELANÇAR o mesmo levantamento (tabela arquivo | o que guarda | de onde nasce | quem lê | bate com BARRAS?;
  + fontes independentes, a mais lida, onde a entrada é usada para medir).

## PRÓXIMO PASSO (vale sobre o de cima)
1. Levantamento → escolher a casa única (proposta ao Flávio: projeto manda "decisão de arquitetura só ele"; se houver 2+
   caminhos reais, painel perguntar curto).
2. Gerar as 7 entradas novas em GPS: ponto da volta do pisou mais cedo − 25 m (lat/lon pela gravação 31/10 11h19, por tWall),
   linha perpendicular ao rumo, largura ≥ a da linha de 27/05; CURVA DA VITÓRIA sem freada = fica. Cópia do BARRAS antes.
3. Régua da pista (fail-closed + controle): tela com cópia própria de entrada/saída/ápice reprova; volta que frear antes da
   entrada fixa reprova/avisa (recálculo só anda para trás).
4. Telas passam a ler da casa, uma por vez; território da TV = chamar tv-box-aovivo-33 antes.
- 07/11 11h57: levantamento das cópias da pista chegou (depois do ponto de parada) → LEVANTAMENTO-copias-pista-20261107.md nesta pasta; não relançar.

## RETOMADA 1107-1145 (07/11 11h58, conversa nova na mesma janela ttys000)
- Passe × conferido agora: território p1fast-pista-unica-1107 segue desta janela (ttys000, só esta pasta); TVBOX (tvbox-igual-1107)
  segue dona de mockup, ios/p1fast-tv, tests, web/command-box/cerebro (worktree tv-box-aovivo). Levantamento NÃO relançado.
- Amostra do levantamento (3 de 3 bateram): tools/gerar-trechos-brasilia.mjs:8-9 lê o BARRAS 27/05 e grava web/command-box/trechos-brasilia.js
  (cabeçalho "GERADO... NÃO editar à mão"); cockpit-app.html do iPhone RAIO=40, SAIR=60 (:302, :501, :528); trechos-volta.js põe a curva
  SF dentro da reta (TIPO_PE_EMBAIXO, :44) e RECUSA curva cuja entrada caia antes da saída da anterior (erro "se sobrepõem").
