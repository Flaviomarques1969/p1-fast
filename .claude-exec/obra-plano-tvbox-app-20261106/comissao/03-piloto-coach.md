# Comissão da TV Box: olhar 03, PILOTO / COACH de pilotagem
06/11/2026 · só leitura · worktree `tv-box-aovivo` · nenhum código mudou

**Como conferi.** Abri cada arquivo citado (caminhos relativos à worktree, `arquivo:linha`). Duas afirmações foram
**medidas no Mac, sem nuvem**: rodei o próprio cérebro (`montarPaginaVolta` + `analisarFreadas`) sobre a gravação real de
31/10 que está no repositório (`web/command-box/fixtures/volta-sozinha-2026-10-31/sessao-2026-10-31T14-19-34-408.json.gz`:
21.026 pontos, 4 voltas, G valendo em todos). Scripts:
`/private/tmp/claude-501/-Users-imac-Projetos-p1fast-worktrees-tv-box-aovivo/7d55a478-15ed-493d-a07e-6b42881776d3/scratchpad/freadas-3110.mjs`
e `/private/tmp/claude-501/-Users-imac-Projetos-p1fast-worktrees-tv-box-aovivo/7d55a478-15ed-493d-a07e-6b42881776d3/scratchpad/ref-3110.mjs`.
Todo número com a palavra "estimativa" é conta minha, não é medição.

---

## 1. Leitura do meu olhar

- O piloto sai do carro com 10 a 20 minutos até o próximo stint. Ele precisa sair da TV com **uma a três coisas
  concretas**, do tipo "na Junção você pisou 8 m antes da sua melhor e a mínima ficou 3 km/h abaixo".
- Ele aprende **vendo**: a passagem dele desenhada por cima da melhor, no mesmo lugar da pista, repetindo, em câmera lenta
  e, quando existir, com o vídeo do carro naquele ponto.
- Ele precisa saber se o erro é **hábito** (repete toda volta) ou **acaso** (uma volta só). É isso que decide o que treinar.
- Ao vivo, o coach quer três respostas sem pegar no controle: estou mais rápido que a melhor? em que curva perdi agora?
  por quê (freada, mínima ou saída)?
- A unidade do estudo é a **CURVA** (o trecho da metodologia, onde se freia), não a volta e não o setor de 1/3.
- Isso só vale se o dado for confiável: G com zero do box, vídeo sincronizado, referência limpa. **Estudar contra uma
  referência falsa é pior do que não estudar.**
- O controle remoto tem que funcionar como uma gramática de seis gestos que qualquer pessoa aprende em um minuto.

Referência de qualidade (conhecimento geral do mercado, não conferido nesta obra): VBOX e AiM (vídeo amarrado aos
canais, comparação de voltas por **distância**), Garmin Catalyst (volta ideal montada com as melhores passagens reais,
maiores oportunidades por curva), MoTeC (variação volta a volta), transmissão de F1 (fantasma no mapa, replay com a
corrida seguindo num canto). O que trago deles: a curva como unidade, comparação por metro de pista, o fantasma, a volta
ideal e a repetição.

## 2. Temas da corrida, em ordem de importância

| # | Tema | A pergunta que ele responde |
|---|---|---|
| 1 | A freada | Onde eu piso, com quanta força, como solto, e é sempre igual? |
| 2 | A curva inteira (entrada, mínima, saída) | Em que parte da curva o tempo vai embora? |
| 3 | Repetição (consistência) | O certo eu repito? O erro é hábito ou acaso? |
| 4 | A volta contra a melhor (ritmo) | Estou na frente ou atrás da minha melhor, e desde onde? |
| 5 | A boa contra a ruim | O que mudou de uma volta para a outra? |
| 6 | Aderência (G) | Estou usando o carro inteiro nesta curva? |
| 7 | O plano do treino | Estou treinando o que combinei para este stint? |
| 8 | Confiança no dado | O que estou vendo é real, atual e sincronizado? |

## 3. Visões propostas (5)

**A ideia em uma linha:** uma unidade (a curva) e dois eixos de navegação. **← →** anda pela pista (curva anterior ou
próxima). **↑ ↓** anda pela história (a mesma curva na volta anterior ou seguinte). Sempre que der, a mesma visão nos
dois modos.

```
AO VIVO    V1 PISTA (padrão)  ·  V4 CURVAS  ·  V3 FREADAS          (← → troca a visão)
ESTUDO     V5 SESSÃO  →  V1 VOLTA  →  V2 CURVA                      (clique aproxima, Voltar afasta)
                                       └ clique na CURVA troca o que fica grande: dados → vídeo → todas as voltas (= V3)
```

Cores (estilo da casa): fundo escuro, **laranja só para o carro AO VIVO**, ciano para o fantasma/referência, ouro para o
recorde, números em fonte mono. Ganho em **verde** e perda em **âmbar**: o vermelho fica reservado para o crítico, pela
regra geral de 09/07 (`~/.claude-decisoes/perguntar-historico.jsonl:41`). Nenhum ícone. Marcas na pista são palavras
curtas (PISOU, SOLTOU, MÍN, ACEL).

---

### V1. PISTA (ao vivo) = VOLTA (estudo)

- **Para quem:** coach e engenheiro ao vivo; o piloto, no estudo da volta inteira.
- **A pergunta em 2 s, a 3 m:** "Estou na frente ou atrás da minha melhor, e desde onde?"
- **Desenho (o que é grande e o que é pequeno):**
  - Grande, à esquerda (cerca de 60%): a pista inteira de Brasília, no giro que a equipe já conhece
    (`ios/p1fast-tv/tools/entrada-cerebro.js:31`). O **carro** é um ponto com cauda curta pintada por fase
    (freia, acelera, embala). O **fantasma** da melhor volta válida é um ponto ciano, no mesmo tempo de volta. Entre os
    dois aparece a distância em metros.
  - Grande, à direita: o **Δ ao vivo** em segundos, em verde ou âmbar, uns 180 pt mono (o tamanho do velocímetro de hoje).
    Embaixo, menor: VOLTA 6 · 1:12,4 · ÚLTIMA · MELHOR (ouro) · IDEAL PELOS TRECHOS.
  - Faixa no pé, na largura toda: a volta inteira por posição na pista. A velocidade da melhor é uma linha ciano fina e a
    da volta atual é desenhada em laranja conforme o carro anda. Por baixo vai a fita do Δ (verde/âmbar) e os nomes das
    curvas na ordem real: C1 · C2 · JUNÇÃO · BRUXA · RETA OPOSTA · PLACAR · S, com a Vitória dentro da reta. O cursor é o
    carro.
  - Canto reservado (direita, embaixo): o cartão **"A CURVA QUE ACABOU"** (ver V2, comportamento ao vivo).
- **O que se move:** carro, fantasma, os metros entre eles, o Δ, a linha da faixa sendo desenhada, o cartão entrando e
  saindo.
- **Dados e fonte:**

| Número / elemento | Fonte |
|---|---|
| Posição do carro e km/h | `web/command-box/cerebro/cerebro-gps-tv.js:443-445` (o app já usa: `entrada-cerebro.js:63-64`) |
| Fase da cauda (freia/acelera/embala) | `cerebro-gps-tv.js:424-425` (só com zero do box). O app não repassa: `entrada-cerebro.js:71` manda só x, y, km/h |
| **Fantasma** (onde a melhor estava no mesmo tempo de volta) | **FONTE NÃO EXISTE**. Falta uma conta no cérebro: "posição da referência aos X s de volta", sobre o perfil `{t,x,y,d}` que já existe (`cerebro-gps-tv.js:376-378`). As peças de interpolar existem mas são internas (`cerebro-pagina-volta.js:111-136`). A TV do navegador também não tem: `_design-reference/mockup-command-box-vista-piloto.html:8416` ("fantasma… que este cérebro não calcula"). Busquei "ghost" em `web/cockpit/`: só CSS, fixture e a chave liga/desliga do plano (`web/cockpit/configuracao-stint.js:27`), nenhuma posição de fantasma |
| Metros entre carro e fantasma | **FONTE NÃO EXISTE** (mesma conta, pelo `d` do perfil) |
| Δ ao vivo por posição | `web/command-box/cerebro/cerebro-tv-blocos-gps.js:367-371` (`faixa.deltaAgoraS`), contra a melhor volta válida (`:305-307`, `:357`) |
| Δ por posição no estudo (volta escolhida × melhor) | `web/command-box/cerebro/cerebro-pagina-volta.js:204-211` (`compararVoltas`, série de 500 pontos) |
| Volta em curso e decorrido | `cerebro-gps-tv.js:480` |
| Última, melhor, Δ | `cerebro-gps-tv.js:514-516` |
| Ideal pelos trechos (só voltas válidas) | `cerebro-gps-tv.js:504-505`, `:521` |
| Velocidade por posição, atual × melhor | `cerebro-tv-blocos-gps.js:373-381` (200 casas, `:48`) |
| Ordem e nome das curvas; Vitória dentro da reta | `web/command-box/cerebro/trechos-volta.js:44`, `:46`, `:52-62`; tipos em `web/command-box/tipos-curva-brasilia.js:16-25`. Ordem conferida no Mac na gravação de 31/10: C01, C2, Junção, Bruxa, Reta Oposta, Placar, "S", reta para a chegada (bate com a memória `p1-fast-trechos-metodologia-ordem-da-volta-2026-10-27.md:17`) |
| Selo AO VIVO / ATRASADO / SEM SINAL | `web/command-box/cerebro/cerebro-tv-sinal.js:77-103` |

- **Ao vivo × estudo:** é a mesma visão. No estudo o "carro" é a volta escolhida, desenhada em champanhe (ver seção 4), e
  o fantasma é a melhor volta válida. Se a volta tem vídeo, o **vídeo vira o protagonista** e o mapa encolhe para um canto
  só com bolinha, fantasma e km/h. Isso cumpre a decisão de 25/06 para o "rever a volta": dados simples, mapa + bolinha +
  velocidade (`~/.claude-decisoes/respostas/p1-fast/20260625-175721-rever-volta-dados.json`). Com a volta **pausada**,
  aparece sozinho por cima da faixa o resumo "o que mudou" (V4); ao tocar, ele some.
- **Troca automática:** é a visão padrão do AO VIVO. Se alguém fixou outra visão pelo controle, ela não volta sozinha.

---

### V2. CURVA EM ESTUDO (o coração do replay)

- **Para quem:** o piloto, principalmente; o coach junto.
- **A pergunta em 2 s, a 3 m:** "Nesta curva, onde eu fiz diferente da minha melhor passagem?"
- **Desenho, com DADOS grandes (o padrão):**
  - Grande, à esquerda (cerca de 55%): a **curva ampliada**. É o que ele aprovou em 09/07 ("recorte ampliado do traçado:
    linha do piloto vs referência + bolinha do ápice", `perguntar-historico.jsonl:46`) e ficou no centro do cockpit em
    10/07 ("no CENTRO permanente o zoom do trecho atual com o ghost", `:49`). Mostra linha de entrada, ápice e linha de
    saída do cadastro, mais 150 m de reta antes. Duas trajetórias: esta passagem (champanhe) e a melhor passagem (ciano),
    cada uma com as marcas PISOU, SOLTOU, MÍN e ACEL. Dois pontos andando, o seu e o fantasma, que **saem juntos do mesmo
    ponto da reta**. Quem chega antes à saída ganhou.
  - Embaixo, na largura toda (cerca de 30%): a **régua da curva**. O eixo é em metros da linha de entrada (negativo =
    antes da linha). São duas faixas empilhadas: força G para frente e para trás (freio embaixo, aceleração em cima) e
    km/h, sempre você × melhor. Um cursor anda pela régua. Entre as duas linhas de km/h, a área fica verde onde você foi
    mais rápido e âmbar onde foi mais lento.
  - À direita (cerca de 25%): **quatro números grandes**, cada um com o Δ ao lado: PISOU −52 m (+8 m, mais tarde) ·
    MÍNIMA 86 km/h (−3) · SAÍDA 117 km/h (+1) · TEMPO 10,91 s (+0,07). Rodapé pequeno: "soltou progressivo · chegou na
    mínima freando" e o tipo da curva ("T2 · raio decrescente").
  - Faixa fina no alto: CURVA DA JUNÇÃO · VOLTA 3 de 4 · × melhor passagem (volta 4) · 0,25× · REPETINDO.
  - Mini-escada no canto: os pontos de pisada desta curva em todas as voltas, com a volta mostrada acesa. É ela que mostra
    o que o **↑ ↓** faz (troca a volta).
- **Clique troca o que é grande:**
  - **VÍDEO:** o onboard ocupa a tela, com a curva ampliada pequena no canto (os dois pontos) e o km/h grande, de novo
    mapa + bolinha + velocidade (25/06). Enquanto a sincronia não for conferida, as marcas PISOU e SOLTOU **não** são
    desenhadas sobre o vídeo.
  - **TODAS AS VOLTAS:** a V3 desta curva em tela cheia.
  - O terceiro clique volta para DADOS.
- **O que se move:** os dois pontos, o cursor da régua, as linhas sendo traçadas, a repetição automática da janela da
  curva, a câmera lenta, a mini-escada acendendo a volta.
- **Dados e fonte:**

| Número / elemento | Fonte |
|---|---|
| **Janela da curva para repetir** (da pisada menos uns 2 s até a saída mais 1 s) | **FONTE NÃO EXISTE, e o loop de hoje corta a freada.** O "loop curva" repete da linha de entrada à de saída (`web/command-box/cerebro/cerebro-replay.js:241-245`, com os marcos de `cerebro-gps-tv.js:267-273`). **Medido no Mac, gravação de 31/10: nas 7 curvas × 4 voltas a pisada foi SEMPRE antes da linha de entrada, entre −21,7 m e −89,2 m** (`freadas-3110.mjs`). Ou seja, "repetir a curva" hoje começa com o piloto já freando. Falta no cérebro: o instante da pisada (o perfil já tem `t` desde a chegada, `cerebro-gps-tv.js:376`) e um loop por janela |
| Ir direto para "curva X da volta N" e "a mesma curva na volta seguinte" | **PARCIAL.** O índice tem cada trecho com `inicioT` (`cerebro-replay.js:73`) e existe `irPara` (`:213`), mas não existe a função "curva X da volta N" nem "próxima passagem desta curva". É uma conta pequena no cérebro |
| Trajetória desta passagem (x, y) | perfil da volta `cerebro-gps-tv.js:376-378`, recortado por `recorte` em `cerebro-tv-blocos-gps.js:57-67` |
| Qual volta é a **melhor passagem desta curva** | **PARCIAL.** Só existe para a "curva da vez" (`cerebro-tv-blocos-gps.js:311-313`). A Freadas usa a melhor VOLTA (`web/command-box/cerebro/cerebro-freadas.js:103-104`) e o quadro também (`cerebro-tv-blocos-gps.js:395`). Ver risco 1 |
| Linhas de entrada e saída, ápice | `trechos-volta.js:41-43` |
| PISOU (m da linha) e Δ contra a referência | `cerebro-freadas.js:78` e `:125` (vem de `medirFrenagem`, `cerebro-tv-blocos-gps.js:100`) |
| SOLTOU | `cerebro-freadas.js:79` (`soltouM`, `cerebro-tv-blocos-gps.js:106`) |
| MÍN (lugar e km/h) | `cerebro-freadas.js:61`; km/h mínimo do trecho em `cerebro-gps-tv.js:271` |
| ACEL | `retomadaM`, `cerebro-tv-blocos-gps.js:109`. É **pelo G** (acima de +0,08 G, `:44`), **não é o PAce**, que é o sensor do acelerador (memória dos trechos: "PAce = sensor do acelerador (TPS×GPS), nunca pelo G"). O rótulo na tela é "voltou a acelerar (G)" |
| SAÍDA km/h · TEMPO da curva · Δ do tempo | `cerebro-gps-tv.js:272` · `:270` · `cerebro-freadas.js:122` |
| Régua de G e km/h por metro | `cerebro-freadas.js:54-58` (80 pontos, `:30`) |
| "Chegou na mínima freando" · "soltou progressivo" | `cerebro-tv-blocos-gps.js:103-105` |
| Tipo da curva | `tipos-curva-brasilia.js:16-25` (passa por `trechos-volta.js:58`) |
| Distância da antena ao ápice | `cerebro-gps-tv.js:226-227`, `:272`. **Ainda não usar como "quão perto do ápice"**: na 31/10 a Curva 01 deu 15,9 m na volta 1 (medido no Mac). Ou o ponto do cadastro ou o número precisa ser conferido |
| Fantasma andando | **FONTE NÃO EXISTE** (a mesma conta da V1) |
| Vídeo daquele instante | `cerebro-replay.js:148-156` (`videoEm`), `:257-260` (`tDoVideo`), ajuste em `:254`. **Hoje não há vídeo na nuvem**: `volta_video` = 0 linhas em 06/11 (memória `p1fast-video-nao-sobe-para-nuvem-conceito-2026-11-06.md:15-17`) |
| G sem zero do box | a freada sai com o motivo (`cerebro-tv-blocos-gps.js:73`) e a tela diz "sem G valendo, só velocidade" |

- **Ao vivo × estudo:** ao vivo ela não ocupa a tela, porque o carro está andando. Vira o cartão **"A CURVA QUE ACABOU"**
  na V1 por uns 6 s: os quatro números e a mini-régua desenhada uma vez, como um replay instantâneo só de dados. Os
  números saem de `cerebro-tv-blocos-gps.js:417-427` e o gatilho é o número de curvas fechadas na volta aumentar
  (`cerebro-gps-tv.js:472-478`). A série da passagem que acabou de terminar não sai no pacote hoje (é **PARCIAL**: as
  funções existem, só falta expor, sem conta nova). No estudo, ela é a visão principal.
- **Troca automática:** no estudo, nenhuma; quem manda é a pessoa. Ao vivo, só o cartão, nunca a tela inteira por curva:
  sete trocas por volta (cerca de 158 s na 31/10) cansam quem olha.

---

### V3. FREADAS VOLTA A VOLTA (consistência, ideia 2 de 31/10)

- **Para quem:** o coach ao vivo, o piloto no estudo.
- **A pergunta em 2 s, a 3 m:** "Eu freio sempre no mesmo lugar nesta curva?"
- **Desenho:**
  - Grande, no centro: a **escada** da curva, com uma linha por volta e a mais nova embaixo. O eixo é em metros da linha de
    entrada. Cada barra vai de onde pisou até onde soltou, mais forte quanto maior o G médio. Um tique marca a mínima, a
    melhor volta fica em ouro e uma faixa translúcida vai do pisar mais cedo ao mais tarde.
  - Número grande: **FAIXA 13 m em 4 voltas**, em cor neutra. O cérebro não tem regra de corte, "quem julga é a equipe"
    (`cerebro-gps-tv.js:27-28`), então a tela não pinta a faixa como boa ou ruim.
  - À direita: a curva ampliada com a nuvem dos pontos de pisada de cada volta e a trilha da freada da volta acesa.
  - Rodapé: as 7 curvas em tira, cada uma com a sua faixa em pequeno; **← →** troca a curva.
- **O que se move:** ao vivo, quando o carro fecha a curva, a barra nova entra deslizando, o ponto cai no mapa e a faixa se
  refaz. No estudo, a barra da volta que está tocando acende e um cursor corre por ela no tempo do replay.
- **Dados e fonte:**

| Número / elemento | Fonte |
|---|---|
| Pisou / soltou / mínima por volta (m e x, y) | `cerebro-freadas.js:78-80`, `:61` |
| G médio, pico, trilha no mapa | `cerebro-freadas.js:71-75`, `:84` |
| Faixa (mais cedo, mais tarde, em m) | `cerebro-freadas.js:132-137`. Na 31/10 (medido no Mac, só como ilustração): C01 23 m · Reta Oposta 20,4 · Placar 16,8 · Junção 13,1 · C2 11,7 · S 3,8 · Bruxa 2,8. Essa conta inclui a volta 4, que entrou no box e não foi descartada (ver risco 1) |
| Curva mostrada por padrão = a de maior faixa | já é assim no app: `ios/p1fast-tv/Sources/TelaFreadas.swift:61-65` |
| Consistência da **mínima** (km/h) por curva | **FONTE NÃO EXISTE.** É conta pequena no cérebro; as mínimas por passagem existem (`cerebro-freadas.js:61`) |
| Desvio-padrão do ponto de freada | **FONTE NÃO EXISTE** (só existe a faixa) |

- **Ao vivo × estudo:** é a mesma visão. Ao vivo, a curva mostrada segue o carro (a última curva fechada), a não ser que o
  controle tenha sido tocado nos últimos 30 s. No estudo, é o terceiro estado do clique na V2.
- **Troca automática:** não entra sozinha; é a visão que o coach escolhe. Ela substitui a tabela da aba «Freadas» de hoje
  (`TelaFreadas.swift`) por um desenho que se lê a 3 m.

---

### V4. CURVAS DA VOLTA (ao vivo) = O QUE MUDOU (estudo)

- **Para quem:** engenheiro e coach ao vivo; o piloto no estudo de uma volta.
- **A pergunta em 2 s, a 3 m:** "Em que curva a volta perdeu tempo, e por quê?"
- **Desenho:** sete colunas, uma por curva, na ordem da volta.
  - Grande em cada coluna: o Δ de tempo da curva (última × melhor), em verde ou âmbar.
  - Menor: três barrinhas (pisou / mínima / saída), cada uma com o seu Δ.
  - A coluna da curva em que o carro está vai enchendo de baixo para cima, com a trilha freia/acelera.
  - A coluna onde a volta mais perdeu ganha moldura champanhe e a frase medida embaixo: "JUNÇÃO: perdeu 0,07 s, mínima
    3 km/h abaixo".
  - No alto: a soma das diferenças e o ideal pelos trechos.
- **O que se move:** a coluna em curso enchendo, a entrada e a mínima ao vivo (a mínima baixando), a coluna virando quando
  a curva fecha, a moldura mudando de lugar.
- **Dados e fonte:**

| Número / elemento | Fonte |
|---|---|
| Linha por curva: melhor × última × Δ | `montarQuadro`, `cerebro-tv-blocos-gps.js:391-478` (`:448-449`) |
| Passagem ao vivo (entrada e mínima até agora) | `:404-408`. Ao vivo só entrada e freada são definitivas (`:422-425`), e a tela respeita isso |
| Progresso e trilha da curva em curso | `:428-447` |
| Onde mais perdeu, com motivo e frase | `:454-468`; motivos em `motivosDaPerda`, `:224-234` (mínima, saída, freada) |
| Soma das diferenças · ideal | `:426` · `:475` |
| Estudo: par de voltas por trecho, ganhou/perdeu | `cerebro-pagina-volta.js:216-228`, `:236-237` |
| Motivo da perda para um par qualquer de voltas | **PARCIAL.** `motivosDaPerda` é interna (`cerebro-tv-blocos-gps.js:224`, sem export) e só roda para "última × referência" |

- **Ao vivo × estudo:** ao vivo, é a visão inteira, o painel do engenheiro. No estudo, aparece sozinha sobre a V1 quando a
  volta está pausada e some ao tocar. **← →** escolhe a coluna e o clique abre a V2 naquela curva e naquela volta.
- **Troca automática:** quando a volta fecha, a V1 mostra por uns 8 s a V4 em formato de cartão ("a volta que acabou").
  É a ideia 1 de 31/10, "página da volta roda sozinha após cada saída" (`perguntar-historico.jsonl:2828`). O gatilho é o
  número de voltas fechadas mudar (`cerebro-gps-tv.js:278`; o app já observa isso em
  `ios/p1fast-tv/Sources/ModeloTV.swift:56`).

---

### V5. SESSÃO (o dia de estudo; também é o seletor)

- **Para quem:** piloto e coach, depois do stint.
- **A pergunta em 2 s, a 3 m:** "Qual volta e qual curva valem o meu estudo agora?"
- **Desenho:**
  - No alto: a linha do tempo do dia, com as gravações como blocos.
  - Ao focar uma gravação, embaixo aparece o stint como gráfico vivo de tempos de volta: uma barra por volta, a melhor em
    ouro, as descartadas apagadas e com o motivo.
  - À esquerda: a pista com a volta em foco sendo percorrida em 8×, o rastro se desenhando.
  - À direita: **SUGESTÃO DE ESTUDO**, as 3 curvas onde o stint deixou mais tempo e o motivo medido de cada uma. Uma linha
    do plano, quando houver: "Plano: treinar FRENAGEM". O foco do plano escolhe por qual visão o estudo abre. Isso é o
    "acompanhamento" da tela de Aprendizagem pedida em 09/07 (`perguntar-historico.jsonl:43`).
- **O que se move:** a prévia da volta correndo, as barras crescendo ao abrir, o foco deslizando.
- **Dados e fonte:**

| Número / elemento | Fonte |
|---|---|
| Lista de gravações | `listarSessoes`, `web/cockpit/arquivo-sessoes.js:30-42` (id, criado em, início, fim, nº de pontos). Não traz piloto nem pneu. A meta da gravação tem `carro_id` e `track_id` (vi na 31/10), mas o leitor não repassa (`:37-40`). **No app tvOS a porta de leitura NÃO EXISTE**: `entrada-cerebro.js:15-21` não importa `arquivo-sessoes.js` |
| Baixar a gravação e montar os pontos | `baixarSessao` (`arquivo-sessoes.js:50`), `pontosDaGravacao` (`cerebro-pagina-volta.js:45-71`). **Atenção: `pontosDaGravacao` não repassa `gVert` nem `giroZ` (`:54-59`)**, então no estudo pela nuvem pancadas e traseira somem, embora a gravação de 31/10 traga os dois em 21.026 de 21.026 pontos (conferido no Mac) |
| Voltas e trechos da gravação | `indexarSessao`, `cerebro-replay.js:61-76` (cerca de 300 ms no Mac, `:13`) |
| **Stints dentro da gravação** | **FONTE NÃO EXISTE.** A parada é detectada (`cerebro-gps-tv.js:296-307`), mas só vira descarte; ninguém devolve a lista de stints com início e fim |
| Descarte (aquecimento, resfriamento, parada) | `cerebro-gps-tv.js:258`, com um furo conhecido: a volta que entra no box sem ficar 20 s parada não é descartada (`.claude-exec/obra-replay-tv-20261030/FICHA.md`, recado de 31/10 19h24). **Medido no Mac, 31/10:** nenhuma das 4 voltas saiu descartada, e a volta 4 (177 s, entrou no box) vira a "melhor passagem" em 5 das 7 curvas, inclusive no S, com 8,403 s contra 9,2–9,4 nas outras |
| Tempos de volta, melhor | `cerebro-gps-tv.js:255`, `:458-459` |
| 3 curvas de maior perda no stint | **PARCIAL.** Existe só última × melhor (`cerebro-gps-tv.js:497-502`); somado no stint inteiro contra o ideal, **FONTE NÃO EXISTE** |
| Plano e foco do treino | `planoDoStint`, `cerebro-tv-blocos-gps.js:240-254` (foco em `:247`). Leitura no app tvOS: **NÃO EXISTE** (só na web, `web/cockpit/treino-stint.js:115`) |
| "Aprendeu?" do treino (3 das 4 últimas passagens na banda) | **FONTE NÃO EXISTE na TV.** O motor pedagógico (`web/cockpit/treino-stint.js:10-21`) roda no cockpit e não publica nada |
| O stint que acabou, **sem nuvem** | a sessão em curso já fica guardada na memória do app (`entrada-cerebro.js:43`, `:121`), com G, `gVert` e `giroZ`, porque não passa por `pontosDaGravacao`. Dá para estudar o stint que acabou de terminar sem baixar nada |

- **Ao vivo × estudo:** só existe no estudo.
- **Troca automática:** quando o carro fica 20 s abaixo de 5 km/h (parada no box, `cerebro-gps-tv.js:79-80`), a TV abre
  sozinha "O STINT QUE ACABOU", a partir da memória. É **PARCIAL**: o pacote não diz "parado desde", porque `verParada` é
  interna, e isso precisa ser exposto no cérebro.

---

## 4. Os dois modos

**Como a TV sabe.** AO VIVO não é escolha de ninguém: é o estado do canal, dado pelo selo
(`cerebro-tv-sinal.js:77-103`). ESTUDO é escolha da pessoa, ou entra sozinho quando o carro para no box. O cérebro do ao
vivo **não para** durante o estudo, porque `CanalAoVivo.swift` continua ouvindo. Por isso, no ESTUDO uma faixa fina no alto
mantém o ao vivo à vista: "CARRO NA PISTA · AO VIVO · VOLTA 6 · Δ +0,3" (em laranja), "CARRO NO BOX HÁ 4 MIN" ou
"SEM SINAL HÁ 40 s".

**Como se entra no estudo:**
1. Pela aba ESTUDO, na barra de abas padrão da Apple TV (`ios/p1fast-tv/Sources/App/P1FastTVApp.swift:14-17`; a aba
   «Freadas» some e vira a V3).
2. Pelo Play/Pause no ao vivo, que revê a curva que acabou (abre a V2 na sessão em memória, sem download).
3. Sozinho, quando o carro para no box (V5).

**Como se sai:** Voltar sobe um nível de cada vez até o AO VIVO. Volta sozinho quando o carro sai do box (selo AO VIVO e
mais de 5 km/h por 10 s) **e** ninguém tocou no controle por 60 s. Se alguém está estudando, a faixa do alto só pisca
"CARRO NA PISTA".

**O que muda na tela:**
- **Selo:** AO VIVO vira "ESTUDO · 31/10 · 14h19 · VOLTA 3", em champanhe.
- **Laranja só para o carro ao vivo.** No estudo, a passagem estudada é champanhe e a referência é ciano. A 3 m, "laranja
  na tela = está acontecendo agora" tem que ser regra sem exceção. É a lição da auditoria de 27/10, quando a TV "mentia".
- **Barra de transporte:** só aparece quando alguém mexe no controle e some em 5 s com o replay tocando (mesma regra de
  hoje, `web/command-box/replay-tv.js:21`). Ela mostra a linha da volta com as curvas, a janela que está repetindo, a
  velocidade e os selos.
- **Selo do vídeo:** VÍDEO SINCRONIZADO · SINCRONIA NÃO CONFERIDA · SEM VÍDEO NESTA VOLTA · VÍDEO CHEGA EM ALGUNS MINUTOS.
  A gravação da Daily só vira arquivo depois que a gravação fecha (`.claude-exec/obra-replay-tv-20261030/FICHA.md:176`).
- **Selo do G:** G VALENDO · SEM ZERO DO BOX, SÓ VELOCIDADE.

**Gramática do controle remoto.** A Apple TV do box é AppleTV6,2
(`~/.claude/projects/-Users-imac-Projetos-P1-Fast/memory/reference_p1fast_appletv_freadas_e_bancada_mac.md:21`), a
Apple TV 4K de 2021, que sai de fábrica com o controle de clickpad. Falta conferir qual controle está no box. Tudo é
navegação, nada age sobre o carro ou o plano.

| Gesto | AO VIVO | ESTUDO |
|---|---|---|
| **← →** (clique na borda ou deslizar) | troca a visão: PISTA · CURVAS · FREADAS | curva anterior ou próxima; o tempo pula para a janela da curva |
| **↑ ↓** | ↑ mostra as abas AO VIVO / ESTUDO (padrão da Apple TV) | a mesma curva na volta anterior ou seguinte; na SESSÃO, gravação anterior ou próxima |
| **Clique** | fixa a visão (desliga a troca automática); outro clique solta | na VOLTA, entra na curva onde está o cursor; na CURVA, troca o que é grande (dados → vídeo → todas as voltas) |
| **Segurar o clique** | — | câmera lenta 0,25× enquanto segura; soltou, volta a 1× |
| **Play/Pause** | revê a curva que acabou (entra no ESTUDO, na V2) | toca ou pausa; a janela da curva repete sozinha |
| **Voltar** | não sai do app sem querer | sobe um nível: CURVA → VOLTA → SESSÃO → AO VIVO |

O que o cérebro do replay já tem para isso: velocidade 0,25× (`cerebro-replay.js:24`), tocar e pausar (`:209-211`), volta
anterior e próxima (`:215-226`), repetir o trecho (`:241-245`). **A conferir no tvOS:** "segurar e soltar" no clique, e se
dá para distinguir deslizar de clicar (o passo quadro a quadro com o dedo depende disso). Não tem atalho para 2×, 4× ou 8×:
para passar rápido, o **← →** pula de curva em curva.

## 5. O que fica de fora (do que existe no navegador) e por quê

- **A fila de 9 botões e o A–B** da barra (`replay-tv.js:138-148`). A gramática acima cobre o estudo, e marcar A e B com o
  clickpad dá trabalho. A janela da curva faz o papel do A–B. O A–B continua no cérebro.
- **Sincronia pelo teclado** (`[` `]`, `replay-tv.js:191-192`). A sincronia tem que ser automática; o ajuste à mão é
  ferramenta de bancada (ver risco 2).
- **Vídeo a 4× e 8×.** Acima de 2× o estudo é só de dados. O vídeo da Daily é MP4 a 30 quadros/s (`FICHA.md:172`), e a 8×
  não ensina nada.
- **Topo BAT / T4000 / 5G / TEMP / ALT / HPa / REC.** Na TV só os satélites eram reais (`LEVANTAMENTOS.md:13`). No estudo
  ficam só os selos que mudam a leitura: G, vídeo, sinal.
- **Troca de marcha e traseira "prováveis".** A troca está "NÃO PROVADA NA PISTA" (`web/command-box/cerebro/troca-marcha-g.js:12`)
  e a traseira está "a conferir" (`cerebro-gps-tv.js:546`). No estudo do piloto viram ruído. Pela nuvem a traseira some de
  qualquer jeito (`giroZ` não passa). Ficam para o olhar do engenheiro.
- **Pancadas e zebras repetidas.** Ficam de fora até `pontosDaGravacao` repassar `gVert`. Depois entram como marca na
  curva ampliada ("pegou a zebra da saída do S em 4 de 4 voltas", vindo de `cerebro-gps-tv.js:105-121`).
- **Freada "pela velocidade do GPS"** (`zonasDeFreada`, `cerebro-tv-blocos-gps.js:173-202`) na mesma tela da freada pelo G
  medido. São duas definições de freada; não podem aparecer juntas sem rótulo. Com zero do box vale só a do G; sem ele,
  a do GPS aparece marcada "estimativa (GPS)" (`docs/ARQUITETURA_DEFINITIVA.md:123-127`).
- **Forma ideal do trail por tipo de curva** (`web/command-box/forma-trail-tipo.js:1-11`). Ela é em % de pedal de freio e
  o G não é a mesma unidade. Entra quando houver pressão ou pedal, que não estão ligados hoje.
- **Δ acumulado em minigráfico e plano do stint como bloco fixo.** A fita do Δ por posição substitui o primeiro; o plano
  vira uma linha na V5.
- **Vista Engenheiro fictícia, demonstração, voltas falsas.** É regra dura.

## 6. Riscos e dúvidas que só o dono decide

1. **Qual é "a melhor" no estudo?** Hoje há três réguas diferentes. A curva da vez usa a melhor *passagem*
   (`cerebro-tv-blocos-gps.js:311-313`); a Freadas e o quadro usam a melhor *volta* (`cerebro-freadas.js:103-104`,
   `cerebro-tv-blocos-gps.js:395`); o conceito dele pede a melhor passagem *de sempre* do carro na mesma configuração
   (`docs/CONCEITOS_TRECHO_PRODUTO.md:28-29`), que a TV não tem. **Medido na 31/10:** em 5 das 7 curvas a melhor passagem
   não está na melhor volta, e no Placar a melhor volta é 0,583 s mais lenta que a melhor passagem. A volta do box
   (volta 4) não descartada contamina a referência. **Recomendo:** padrão = melhor passagem *válida* da curva na sessão,
   com o furo do descarte fechado antes; "de sempre (carro + pneu)" entra quando o histórico na nuvem existir.
2. **Vídeo e sincronia.** Hoje não há nenhum vídeo na nuvem. A Daily marca o início em segundos, e na bancada isso deu
   até 0,9 s de erro (`FICHA.md:204`). A 120–150 km/h são cerca de 30 a 37 m (estimativa: 0,9 s × 33–42 m/s), o que
   inutiliza o vídeo para estudar ponto de freada. **Decisão dele:** autorizar o teste real da Daily (cerca de US$ 0,07,
   já orçado na FICHA do replay) e o notebook anotar o instante em que a gravação começa. Até lá, o estudo é por dados e o
   vídeo nunca leva as marcas PISOU e SOLTOU.
3. **Quem conduz o estudo: o controle da Apple TV ou o celular?** Em 09/07 ele pediu a tela de Aprendizagem "controlada
   pelo app" (`perguntar-historico.jsonl:43`). Hoje existe o controle remoto. **Recomendo** o controle (zero
   infraestrutura nova). O celular conduzindo exigiria uma mensagem de comando nova num canal que é de produção e só se
   escuta.
4. **Troca automática de modo.** Abrir sozinho "o stint que acabou" quando o carro para no box, e voltar sozinho ao ao vivo
   quando ele sai. **Recomendo sim**, com a regra "mão no controle manda": quem está mexendo nunca é interrompido.
5. **A TV pode gravar alguma coisa?** Exemplos: o ajuste de sincronia de uma gravação ou "marquei esta curva para estudar".
   Nada disso age no carro nem no plano, mas é escrita, e a regra é "a TV só exibe". Se a sincronia automática falhar, a
   única saída é um ajuste salvo por gravação, e alguém precisa poder salvá-lo.

## 7. Ordem de construção (cada passo deixa algo vivo na TV)

1. **Rever o stint que acabou, sem nuvem e sem vídeo.** A V2 com dados grandes, sobre a sessão que já está na memória do
   app, mais a gramática do controle. Conta nova no cérebro: a janela da curva começando na pisada, e "ir para a curva X
   da volta N". Prova com a gravação de 31/10 pelo emissor de teste no canal de desenvolvimento
   (`.claude-exec/obra-appletv-20261102/emissor-canal-teste.mjs`, que recusa o canal de produção).
2. **A V3 desenhada, ao vivo e no estudo**, substituindo a tabela de hoje. Conta nova: consistência da mínima.
3. **O fantasma.** Conta "onde a referência estava aos X s" no cérebro. Leva junto a V1 PISTA ao vivo, com Δ e o cartão "a
   curva que acabou", e a mesma visão VOLTA no estudo. Antes disso: a decisão do risco 1 e o furo do descarte fechado.
4. **A V4 ao vivo** (painel do engenheiro), mais o cartão "a volta que acabou" (8 s) e o "o que mudou" ao pausar.
5. **A V5 pela nuvem.** Porta de leitura do arquivo no app, com a conta própria do aparelho (item 6 "nuvem segura"); stints
   pela parada (conta nova); `pontosDaGravacao` passando a repassar `gVert` e `giroZ`.
6. **Vídeo.** Tocar o MP4 da gravação da transmissão, com selo de sincronia; vídeo grande na VOLTA e na CURVA. Depois, a
   **volta ideal em vídeo**: a melhor passagem de cada curva em sequência, como o "volta ideal" do Garmin Catalyst. Para
   isso o cérebro precisa dizer qual volta é dona de cada melhor trecho; hoje ele devolve só o valor
   (`cerebro-gps-tv.js:449-453`).

**Nota para o arquiteto (não é decisão do dono, mas pesa no "sem atrito"):**
- Voltar no tempo, hoje, refaz o cérebro desde o começo (`cerebro-replay.js:15-16`). Aqui no Mac, a montagem da gravação
  de 31/10 levou 346 ms (medido com `freadas-3110.mjs`).
- Dentro de um app de Apple TV, o JavaScriptCore costuma rodar sem compilação rápida, como é conhecido no iPhone. Isso
  está **NÃO MEDIDO** na Apple TV. Se for assim, "voltar 5 s" pode levar segundos.
- Sugiro que o estudo trabalhe sobre a sessão **digerida uma vez** ao abrir (voltas, perfis e freadas já prontos) e que o
  relógio só mova um cursor. O "realimentar o cérebro" fica só para a reprise exata do ao vivo.
- O quadro do app hoje sai 10 vezes por segundo (`ModeloTV.swift:43`). Para o ponto andar liso, o desenho precisa ir a
  60 quadros por segundo entre os pontos de 25 Hz. Isso é desenho, não conta.
- Duas cores para o avaliador visual: o "ruim" do app hoje é vermelho (`ios/p1fast-tv/Sources/TelaTV.swift:17`), e o âmbar
  da perda fica perto do laranja do carro (`:15`).
