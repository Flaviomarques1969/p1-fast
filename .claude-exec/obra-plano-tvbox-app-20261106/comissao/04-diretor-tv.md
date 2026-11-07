# 04 — DIRETOR DE TRANSMISSÃO / DESIGNER DE GRÁFICOS · app da TV Box (Apple TV) · 06/11/2026

Olhar: a TV do box como uma TRANSMISSÃO — o que é grande, o que é pequeno, o que se mexe, quando corta.
Fontes abertas nesta sessão (só leitura): BRIEFING.md, LEVANTAMENTOS.md, FICHA.md, docs/ARQUITETURA_DEFINITIVA.md §5/§7,
docs/CONTRATO_DADOS.md, ios/p1fast-tv/Sources/*.swift, ios/p1fast-tv/tools/entrada-cerebro.js, os 9 módulos do cérebro
citados no briefing, web/command-box/replay-tv.js, o mockup da TV web, o atelier.svg (no histórico do git, commit
d1937554e — NÃO está nesta worktree), memórias do projeto citadas, e duas páginas da Apple (HIG e suporte), links no texto.
Caminhos relativos à worktree `/Users/imac/Projetos/p1fast-worktrees/tv-box-aovivo`. Conta minha vem marcada "estimativa".

---

## 1. Leitura do meu olhar

Uma TV de 32" a 3 metros é olhada de relance, por alguém que está fazendo outra coisa (mexendo no carro, falando no rádio).
Ela vence quando, em 2 segundos, responde UMA pergunta sem ninguém precisar chegar perto. Hoje o app responde "qual a
velocidade" com um número de 180 pt (`ios/p1fast-tv/Sources/TelaTV.swift:80`) — pergunta de piloto, não de box. O box quer
saber "está mais rápido ou mais lento que a melhor, e onde". No estudo (replay), a pergunta muda para "por quê, e em qual
curva". O que decide a qualidade não é a quantidade de blocos, é: um herói por visão, cores com dono único, número que não
pula, movimento que só mostra coisa real, e um "diretor" que corta pouco e na hora certa. A TV web acumulou 12 blocos
num palco 1280×720 (memória `project_command_box_layout_2026-05-08.md`); a de 32" a 3 m não comporta isso legível.

## 2. Temas da corrida (em ordem de importância para quem está no box)

1. **Ritmo agora** — "Esta volta está melhor ou pior que a melhor, neste exato ponto da pista?"
2. **Onde ganha e onde perde** — "Em qual curva o tempo está indo embora?"
3. **Freada** — "Ele está freando no mesmo lugar e com a mesma força, volta após volta? O que isso deu no tempo?"
4. **O stint** — "Quantas voltas, com que regularidade, quanto falta do plano, quando entra no box?"
5. **A volta inteira** — "Ao longo da volta, onde a velocidade se afasta da melhor?"
6. **O carro no limite (G)** — "Ele está usando a aderência que tem? Onde pancou, trocou marcha, soltou a traseira?"
7. **Confiança no sinal** — "O que estou vendo é de agora?" (não é uma visão: é o selo, sempre presente)
8. (futuro) **Motor** — FuelTech FT450 → FT470, leitura ainda não ligada (BRIEFING, regras duras). Nasce sozinho quando o
   canal trouxer o dado.

---

## 3. Visões propostas

### 3.0 O sistema visual comum (vale para todas as visões)

#### 3.0.1 Grade
- Tela de desenho: 1920 × 1080 pt. Área segura do tvOS: **60 pt em cima e embaixo, 80 pt nos lados** (HIG, seção tvOS:
  "Inset primary content 60 points from the top and bottom of the screen, and 80 points from the sides" —
  https://developer.apple.com/design/human-interface-guidelines/layout). Área útil = 1760 × 960 pt.
  Hoje o app usa 72/48 (`TelaTV.swift:57-58`): os 48 pt de cima/baixo ficam fora da recomendação.
- 12 colunas de 110 pt com calha de 40 pt (40 pt = espaçamento da grade de 2 colunas do HIG, mesma página: 860 + 40 + 860).
- Três faixas fixas (as mesmas em todas as visões — é isso que faz a troca de visão parecer "corte de câmera" e não "outro app"):
  - **Barra de estado**: y 60–132 (72 pt). Esquerda: "P1 FAST" em ouro + nome da visão. Direita: o selo e "DIRETO/MANUAL".
  - **Palco**: y 156–876 (720 pt). Onde mora o herói.
  - **Faixa de baixo**: y 900–1020 (120 pt). Onde entram os cartões de evento; sem cartão, mora ali a "linha da volta".
- Fundo e mapa podem sangrar até a borda (não levam informação crítica); número e texto, nunca fora da área segura.
- Filete e traço mínimos: **2 pt**. Hoje o filete é 1 pt a 18% (`TelaTV.swift:14`, `:71`). NÃO ENCONTREI a resolução nativa
  do painel da TV de 32" do box; muitas de 32" são de baixa resolução e 1 pt some ou serrilha na escala.

#### 3.0.2 Escala tipográfica
Fonte do sistema do tvOS = SF Pro (HIG tipografia: "SF Pro is the system font in tvOS" —
https://developer.apple.com/design/human-interface-guidelines/typography). O atelier usa Helvetica Neue leve e
`ui-monospace` nos números (atelier.svg:83 e :95, commit d1937554e). Proposta: SF Pro com algarismos tabulares
(`.monospacedDigit()`, já usado em `TelaTV.swift:80`) nos números grandes; SF Mono nas colunas alinhadas.

| Nível | Tamanho | Peso | Uso | Altura da maiúscula a 3 m (estimativa) |
|---|---|---|---|---|
| HERÓI | 220 pt | leve | 1 por visão, nunca 2 | ~65 minutos de arco |
| PRIMÁRIO | 120 pt | leve | o 2º número da visão | ~36′ |
| SECUNDÁRIO | 72 pt | regular | números de apoio | ~21′ |
| VALOR | 48 pt | regular | tabelas curtas, valores terciários | ~14′ |
| RÓTULO | 30 pt | médio, caixa alta, espaçado | nomes de campo e de curva — **piso do que se lê a 3 m** | ~9′ |
| NOTA | 24 pt | regular | só o que se lê de perto (ficha técnica) | ~7′ |

- Conta (estimativa minha): TV 32" 16:9 tem ~398 mm de altura → 1 pt ≈ 0,37 mm; a 3 m, 1 minuto de arco ≈ 0,87 mm ≈ 2,4 pt;
  maiúscula ≈ 0,7 do tamanho da fonte. O limite de leitura de quem enxerga bem é ~5′.
- O HIG do tvOS dá 29 pt de padrão e **23 pt de mínimo** (tabela "Default size / Minimum size", página de tipografia) e
  pede tamanho MAIOR quando o peso é fino. O app atual está abaixo do mínimo em vários pontos: rótulo 22 pt
  (`TelaTV.swift:134`), rodapé 20 pt (`:125`), aba Freadas com 17, 18 e 20 pt (`TelaFreadas.swift:202`, `:130`, `:170`,
  `:84`, `:159`, `:193`). A 3 m, 18 pt dá ~5′ — no limite de quem tem vista perfeita.
- Regra de peso: **peso leve só de 72 pt para cima**; abaixo disso, regular ou médio (fino some na TV).

Regras de número (para "nada pular"):
- Casas fixas por grandeza: volta fechada `1:28,940`; cronômetro correndo `1:12,4` (só décimos — o milésimo correndo vira
  borrão); Δ `−0,34` (sempre 2 casas); km/h inteiro; metros inteiros com sinal (`−12 m`); G com 2 casas (`−1,12`).
- **Um separador só: vírgula.** Hoje a mesma tela imprime o tempo com ponto (`TelaTV.swift:36`, `"%.3f"`) e o Δ e o rodapé
  com vírgula (`:96`, `:120`). As frases do cérebro já usam vírgula (`web/command-box/cerebro/cerebro-tv-blocos-gps.js:40`).
- Sinal sempre presente ("+" ou "−", o menos tipográfico, como `TelaTV.swift:96` já faz); largura reservada para o sinal,
  para o número não andar quando o sinal muda.
- O "—" ocupa a mesma caixa do número que substitui (o desenho não pula quando o dado chega).

#### 3.0.3 Paleta — cada cor tem um dono só

| Papel | Hex | Onde nasceu / regra |
|---|---|---|
| Fundo | `#02030A` | é o palco da TV web (`_design-reference/mockup-command-box-vista-piloto.html:91` e modo TV `:9421`) e a borda do radial do atelier (atelier.svg:8) |
| Luz do fundo | `#C9A961` a 6%, canto superior esquerdo | a "luz quente" do atelier (atelier.svg:10-12, lá a 18%); **sem a luz fria `#3B82F6`** (atelier.svg:14-16) |
| Vinheta | preto, 0% no centro → 70% na borda | atelier.svg:18-20 (lá 85%) |
| Superfície de painel | texto 1 a 4% sobre o fundo | só para véu de "sem dado" e cartões |
| Texto 1 | `#F5F0E0` | `TelaTV.swift:10`, mockup `:47` · contraste ~18:1 sobre o fundo (estimativa) |
| Texto 2 | `#F5F0E0` a 62% | `TelaTV.swift:11` · ~6,9:1 (estimativa) |
| Texto 3 | `#F5F0E0` a 38% | `TelaTV.swift:12` · ~3,1:1 (estimativa) → **só de 48 pt para cima** ou no "—" |
| Carro / ao vivo | `#FF7A1A` | `TelaTV.swift:15`, mockup `:42` |
| Referência / melhor | `#D4AF37` | `TelaTV.swift:13` · número e linha de referência |
| Brilho de recorde | `#F0DCA0` | mockup `:37` · só no cartão "nova melhor" |
| Fantasma | `#7DD3FC` | mockup `:43` · SÓ o fantasma (a melhor volta em movimento) e a 3ª volta numa comparação |
| Freio | `#FF5A4E` | mockup `:8540` · só no traço da pista e no gráfico de G · traço LARGO |
| Acelera | `#3FE08C` | mockup `:8540` · traço MÉDIO |
| Embalo | texto 1 a 35% | **hoje é ouro** (mockup `:8540`): ouro já é "melhor" · traço FINO |
| Ganhou tempo | `#6BCF6B` | `TelaTV.swift:16` · só em número e barra de Δ |
| Perdeu tempo | `#FF5555` | `TelaTV.swift:17` · só em número e barra de Δ |
| Selo ao vivo | ponto CHEIO `#FF7A1A`, pulsando | **hoje verde `#22C55E`** (`TelaTV.swift:18`, `:143`) |
| Selo esperando/atrasado | ponto VAZADO `#F59E0B` | `TelaTV.swift:19` |
| Selo sem sinal/sem conexão | sem ponto, texto `#EF4444` | `TelaTV.swift:20` |
| Velocidade (só quando não há G) | rampa sem matiz: `#5A5649` · `#9A927E` · `#CDBF9C` · `#F5F0E0` (<60 · 60–100 · 100–130 · >130) | **hoje azul** `#38BCFF`/`#7DD3FC` (`TelaTV.swift:25-26`) — o 60–100 é a MESMA cor do fantasma |

Regras de uso:
- **Forma separa família.** Cor de pedal (freio/acelera/embalo) só aparece no traço da pista e no gráfico de G; cor de
  resultado (ganhou/perdeu) só em número e barra. As duas famílias usam vermelho/verde por convenção mundial (telemetria e
  delta), então nunca dividem o mesmo elemento.
- **Daltonismo** (o box é quase todo homem; vermelho × verde é a confusão mais comum): freio × acelera nunca só pela cor —
  largura diferente e ponto cheio onde pisou; Δ sempre com sinal; selo com forma (cheio / vazado / sem ponto) + palavra.
- **Máximo 3 voltas desenhadas ao mesmo tempo**: melhor (ouro), a mais recente (laranja), a escolhida (ciano). As outras
  viram nuvem em texto 3. Isso substitui a paleta de 8 cores da aba Freadas (`TelaFreadas.swift:14-15`, que inclui o
  mesmo `#7DD3FC` do fantasma).
- **Nada azul em área grande.** Azul/ciano só em traço fino (o fantasma). Ver 3.0.6.

#### 3.0.4 Movimento — com propósito, e só com dado real
1. **Número não anima.** Troca seca, sem "rolar dígitos" nem interpolar: número animado mostraria valores que nunca
   existiram. (Regra dura de dado 100% real levada para o movimento.)
2. **Só a posição anda suave, e só entre pontos reais.** O carro e o fantasma são desenhados ~300 ms atrás do último ponto,
   passando de um ponto real do RaceBox ao seguinte, sem nunca adivinhar à frente. Hoje o quadro sai a 10 por segundo
   (`ios/p1fast-tv/Sources/ModeloTV.swift:43`) e os pontos chegam em lotes de ~200 ms (`docs/CONTRATO_DADOS.md:52`): o carro
   anda aos saltos (estimativa: ~8 m por lote a 150 km/h). FONTE NÃO EXISTE — precisa de a porta do cérebro entregar a
   cauda de pontos com o carimbo `tWall` (ou "posição em t"), conta no cérebro, nunca na tela.
3. **O mapa é a câmera.** Um objeto só, que muda de enquadramento entre visões: plano geral (pista inteira) → plano médio
   (mini-mapa no canto) → plano fechado (uma curva). Movimento de 600 ms, mola sem quique. Painéis de dado: dissolve de
   250 ms. Nada desliza de lado, gira ou quica.
4. **Cartões de evento**: entram em 350 ms (desacelerando, subindo 24 pt), ficam 6–8 s, saem em 250 ms. Um por vez.
5. **Um pulso por tela**: só o ponto do selo AO VIVO pulsa (1 vez por segundo). O halo do carro é fixo (como hoje,
   `TelaTV.swift:208-209`).
6. **Desenho progressivo de dado real**: uma passagem que acabou de fechar se desenha ao longo da distância em 600 ms
   (revela pontos reais, em ordem). Nunca "transformar" uma curva na outra.
7. **Congelar na queda**: sem sinal, tudo que é vivo para no lugar e cai para 45% (o padrão da TV web, mockup `:8532-8534`);
   o carro vira anel cinza no último ponto (o app já pinta de cinza, `TelaTV.swift:207-211`).
8. **Camadas por ritmo** (para o membro de desempenho): pista e nomes desenhados uma vez; tabelas e voltas só quando muda
   (evento); carro, Δ e cronômetro a cada quadro da tela. Hoje o `Canvas` redesenha a pista inteira a cada quadro
   (`TelaTV.swift:163-189`).

#### 3.0.5 "Sem dado" com elegância, e os estados vazios
- **O herói nunca é um traço.** Se o herói não tem fonte (ex.: antes da 1ª volta válida não há Δ), ele cede o lugar ao
  próximo número (o cronômetro sobe a herói) e o "—" desce, em tamanho de VALOR, com a razão embaixo.
- "—" em texto 3, na caixa do número; razão em RÓTULO, texto 2: "sem volta válida ainda", "sem o zero do box", "o carro
  ainda não transmite isto".
- Bloco inteiro sem fonte: véu (superfície 4%) com uma frase da razão. Nunca buraco, nunca número de exemplo.
- Sensor que não existe **não ganha espaço reservado** ("INJEÇÃO —" não aparece). Quando o dado chegar no canal, a visão
  nasce sozinha (regra "sensores acendem sozinhos").

Estados:
| Estado | Como a TV sabe | O que mostra |
|---|---|---|
| CONECTANDO / AGUARDANDO O CARRO / SEM CONEXÃO | selo (`web/command-box/cerebro/cerebro-tv-sinal.js:83-88`) | tela ESPERA: pista em filete champanhe, estado do selo em PRIMÁRIO, hora local, "último dado há X" (texto do selo, `:84`). Vivo = só o relógio e o pulso. Nenhum carro desenhado. |
| CARRO PARADO NO BOX | parada = abaixo de 5 km/h por 20 s (`cerebro-gps-tv.js:79-80`, `:296-307`) | programa vira STINT; barra: "NO BOX · parado há 3 min". FONTE parcial: a parada é detectada mas o pacote não expõe "parado agora / desde" — precisa expor. |
| SEM SINAL na pista | selo `sem-sinal` (`cerebro-tv-sinal.js:102`) | congela (regra 7), faixa de baixo: "SEM SINAL HÁ 12 s". Não troca de visão. |
| ATRASADO | selo `atrasado` (`cerebro-tv-sinal.js:89-98`) | mantém o dado, selo âmbar com os segundos, o halo do carro some (sinal de "não confie no instante"). |
| ANTES DA 1ª VOLTA VÁLIDA | sem `melhorVolta` válida (`cerebro-tv-blocos-gps.js:305-307`) | Δ e referência "—" com a razão; herói = cronômetro. |
| ENTRE SESSÕES | sem sinal há muito tempo e carro parado | ESPERA com o resumo do que a TV viu (voltas, melhor). Honesto: o cérebro vive na memória; app reiniciado não lembra nada até o replay da nuvem existir. |

#### 3.0.6 Por que a tela saiu AZUL, como conferir e como evitar
O que o código diz (verificado):
- O app pinta a tela inteira, chapada, com `#0A0E18` (`TelaTV.swift:9`, `:45`; `TelaFreadas.swift:45`).
- Na TV web, `#0A0E18` é a cor da PÁGINA em volta do palco (mockup `:57`, `:69`); o PALCO da TV é `#02030A` (mockup `:91`;
  no modo TV, `:9421`). O atelier canônico é um degradê `#0E1322` → `#070A14` → `#02030A` com vinheta preta de 85%
  (atelier.svg:5-8, :18-20). O app pegou o tom do meio do degradê e pintou chapado, sem a vinheta.
- `#0A0E18` tem 2,4 vezes mais azul que vermelho (10/14/24 — conta minha). Quase-preto azulado chapado, numa TV LCD que
  não faz preto de verdade, vira "azul-marinho".
- O rastro do mapa é pintado por velocidade: abaixo de 60 km/h `#38BCFF`, de 60 a 100 `#7DD3FC` (`TelaTV.swift:25-26`).
  A gravação usada na bancada ia de 46 a 121 km/h (`.claude-exec/obra-appletv-20261102/FICHA.md:112`): boa parte do rastro
  sai azul.
- NÃO ABRI a foto da TV (não achei o arquivo na worktree). Não sei se o azul que ele viu é o fundo, o rastro ou a câmera.

Hipóteses na cadeia Apple TV → TV → câmera (NÃO verificadas): preto levantado pelo modo de imagem da TV ("vívido",
temperatura fria); Apple TV mandando HDR e a TV mapeando a interface SDR com preto mais alto; faixa de cor HDMI trocada
(a Apple diz que RGB tem de casar com a TV — https://support.apple.com/guide/tv/atvb553e7afe); câmera do celular subindo
a exposição numa tela quase preta e saturando o tom azul.

Como conferir, em ordem (o que é meu eu faço; o que precisa do olho dele é rápido):
1. **Bancada (Claude):** renderizar a tela em 1920×1080 (a bancada já existe, memória
   `reference_p1fast_appletv_freadas_e_bancada_mac.md`) e ler o valor do pixel do canto. Se der 10/14/24, o código está
   fazendo o que pede e o azul vem da cadeia.
2. **Tela de aferição no app (Claude faz, ele olha):** escondida, aberta só pelo controle; quadrados `#000000`, `#02030A`,
   `#0A0E18`, cinza neutro `#101010`, rampa de 16 cinzas, as cores da paleta com o hex escrito, linhas de 1, 2 e 3 pt.
   Título "AFERIÇÃO DE COR — não é dado". Se até o `#000000` sai azul, é TV/ajuste; se só o `#0A0E18`, é a cor.
3. **Foto honesta (ele):** câmera do iPhone com exposição travada (tocar e segurar até travar, arrastar o brilho para
   baixo) e uma folha branca ao lado da TV.
4. **Ajustes (ele, 1 minuto):** Apple TV › Ajustes › Vídeo e Áudio: Formato em SDR; Igualar Conteúdo › Faixa Dinâmica
   ligado; Saída HDMI em YCbCr (a página de suporte acima recomenda para a maioria das TVs). Na TV: modo de imagem
   Cinema/Filme/Padrão, temperatura de cor quente/normal, desligar "contraste dinâmico"/"cor viva" (o nome muda por marca).

Como evitar no desenho: fundo `#02030A` + luz quente 6% + vinheta (3.0.3); nenhuma área grande azul (rastro por
velocidade vira rampa champanhe; fantasma só em traço fino); conferir toda tela nova na tela de aferição antes de mostrar.

---

### 3.1 PISTA — o programa ao vivo

- **Para quem:** todos no box; chefe e engenheiro de olho no ritmo.
- **Pergunta em 2 s a 3 m:** "Esta volta está mais rápida ou mais lenta que a melhor — e onde está o carro?"
- **Desenho:** colunas 1–7: o mapa em plano geral, no giro que a equipe conhece (`ios/p1fast-tv/tools/entrada-cerebro.js:31`),
  com o rastro da volta em curso pintado por fase (freio largo, acelera médio, embalo fino), o fantasma ciano (onde a
  melhor volta estava no mesmo tempo de volta) e o carro laranja. Só a curva onde o carro está ganha nome, em RÓTULO, ao
  lado dela. Colunas 8–12, de cima para baixo: **HERÓI = Δ ao vivo** (`−0,34`, 220 pt, verde/vermelho) com o rótulo
  "× MELHOR DA SESSÃO · V5"; PRIMÁRIO = cronômetro da volta (`1:12,4`); SECUNDÁRIO = ÚLTIMA com o Δ dela e MELHOR em ouro;
  VALOR = km/h (a velocidade sai do herói: é número do piloto). Faixa de baixo: a "linha da volta" — velocidade por posição
  da volta em curso (laranja, crescendo) sobre a melhor (ouro), freadas sombreadas, as 7 curvas marcadas, cursor no carro.
- **O que se move:** carro e fantasma lado a lado (a "disputa" — o que dá vida à tela), o rastro crescendo, a linha da
  volta crescendo, o Δ mudando ~4 vezes por segundo (estimativa: 200 casas na volta de ~2,1 km ≈ 10 m por casa —
  `cerebro-tv-blocos-gps.js:48`, `cerebro-gps-tv.js:76`), o cronômetro.
- **Dados e fonte:**
  - posição do carro: `agora.x/y` em `web/command-box/cerebro/cerebro-gps-tv.js:443-445` — já no quadro do app
    (`entrada-cerebro.js:63`).
  - rastro com a fase: `cerebro-gps-tv.js:424-425` (fase só com o zero do box; regra `:96-99`). A porta do app joga a fase
    fora (`entrada-cerebro.js:71`) — é só expor, não é conta nova. A regra nova de embalo está no ramo
    `claude/acelerar-rolar-20261106` (`cerebro-gps-tv.js:111` daquele ramo), fora desta worktree.
  - Δ ao vivo: `faixa.deltaAgoraS`, `cerebro-tv-blocos-gps.js:367-371`; referência = melhor volta VÁLIDA (`:305-307`,
    `:357`). A porta do app não liga `cerebro-tv-blocos-gps.js` (imports em `entrada-cerebro.js:15-21`) — é ligar.
  - cronômetro: `voltaAtual.decorridoS`, `cerebro-gps-tv.js:480` — anda em degraus a cada lote. Suave: FONTE NÃO EXISTE —
    precisa de "decorrido no instante agora" no cérebro, que para quando o dado fica velho (`fresco`, `:457`).
  - última, melhor, Δ da última: `cerebro-gps-tv.js:513-516`. km/h: `agora.kmh`, `:443` (quadro: `entrada-cerebro.js:64`).
  - fantasma: FONTE NÃO EXISTE — precisa de "onde estava a melhor volta válida neste mesmo tempo de volta", no cérebro
    (o perfil de cada volta com tempo e posição já é guardado: `cerebro-gps-tv.js:376-378`).
  - linha da volta: `faixa.atual / melhor / curvas / cursor`, `cerebro-tv-blocos-gps.js:373-381`.
  - nome da curva atual: `voltaAtual.trechoAtual`, `cerebro-gps-tv.js:481`, com a lista `:520`.
- **Ao vivo × replay:** a mesma visão. No replay o cérebro é alimentado pela gravação (`cerebro-replay.js:11-12`) e tudo se
  comporta igual; o fantasma pode ser QUALQUER volta escolhida, não só a melhor. Com vídeo gravado, o vídeo vira o herói
  do replay (3.1-R abaixo).
- **Entra/sai sozinha:** é o programa padrão com o carro andando; sai quando o carro fica parado 20 s (vai para STINT).

3.1-R (só no replay, quando houver vídeo): vídeo grande nas colunas 1–8, o mapa vira mini-mapa no canto, Δ e cronômetro
nas colunas 9–12. O vídeo manda no relógio (`cerebro-replay.js:193`). Hoje o vídeo não sobe para a nuvem (memória
`p1fast-video-nao-sobe-para-nuvem-conceito-2026-11-06.md`) e o formato da gravação da Daily NÃO ENCONTREI no código
(`api/video/gravacoes.js:59-60` só pega o `download_link`); .webm não toca no AVPlayer (LEVANTAMENTOS C, não testado).

### 3.2 CURVAS — onde ganhou e onde perdeu (plano aberto)

- **Para quem:** engenheiro e chefe ao vivo; piloto no estudo.
- **Pergunta em 2 s:** "Em qual curva esta volta está ganhando ou perdendo tempo para a melhor?"
- **Desenho:** **HERÓI = a fita de 7 colunas**, uma por curva de freada, na ordem da volta (Vitória é pé embaixo e não é
  trecho: `web/command-box/tipos-curva-brasilia.js:24`, `web/command-box/cerebro/trechos-volta.js:44`). Cada coluna: nome
  (RÓTULO), barra vertical do Δ de tempo na curva (para cima = perdeu, para baixo = ganhou, escala comum às 7), Δ em
  SECUNDÁRIO, e embaixo três VALORES: Δ km/h de entrada, mínima e saída, e "freou X m antes/depois" (só com G medido).
  A coluna da curva em curso ganha moldura laranja e barra de progresso. A coluna "onde mais perdeu" ganha um filete
  vermelho e a frase vai para a faixa de baixo. Canto: mini-mapa com o carro (no ao vivo o carro nunca sai da tela).
  Faixa de baixo: "SOMA NAS CURVAS +0,62 · IDEAL PELOS TRECHOS 1:29,870".
- **O que se move:** a coluna da curva em curso enche com o progresso, a entrada aparece assim que entra e a mínima vai
  baixando ao vivo; ao sair da curva a coluna "assenta" (desenho progressivo) e a barra ganha a altura definitiva.
- **Dados e fonte:** pacote `quadro`, `cerebro-tv-blocos-gps.js:391-478`: por curva melhor × última × diferença, estado
  (`:448-449`), passagem ao vivo (`:404-408`), regra "ao vivo só mostra diferença do que já é definitivo" (`:422-425`),
  progresso (`:432`), soma (`:426`), ideal (`:475`), "onde mais perdeu" com o motivo medido (`:454-468`, frase `:465`,
  motivos `:224-234`). Na Apple TV: a porta não liga esse módulo hoje (`entrada-cerebro.js:15-21`).
- **Ao vivo × replay:** ao vivo = esta volta × a melhor válida. No replay = qualquer volta × qualquer referência, escolhidas
  pelo controle; a conta de duas voltas por trecho já existe (`compararVoltas`, `cerebro-pagina-volta.js:198`).
- **Entra/sai sozinha:** sim, uma vez por volta: quando o cartão VOLTA FECHADA sai, CURVAS entra por 12 s — sempre com o
  carro numa reta — e volta para PISTA (3.7).

### 3.3 FREADA — uma curva, volta a volta (plano fechado)

É a evolução da aba Freadas que existe hoje (`ios/p1fast-tv/Sources/TelaFreadas.swift`), redesenhada para 3 m: a tabela
atual tem 9 colunas a 26 pt com cabeçalho de 18 pt (`TelaFreadas.swift:163-164`, `:170`, `:214`) — não se lê do box.
- **Para quem:** piloto (estudo) e engenheiro.
- **Pergunta em 2 s:** "Nesta curva ele está pisando no mesmo lugar e com a mesma força? O que isso deu no tempo?"
- **Desenho:** colunas 1–7: zoom da curva no mesmo giro da pista (o `MapaCurva` atual, `TelaFreadas.swift:221-296`), com o
  ponto "pisou" de todas as voltas válidas como nuvem em texto 3 (a consistência se vê pela largura da nuvem) e três
  voltas em destaque com o trecho freando: melhor (ouro), mais recente (laranja), escolhida (ciano). Colunas 8–12:
  **HERÓI = o gráfico G × distância das 3 voltas** (o "desenho do pé", medido pelo G — sensor de pedal não existe), com a
  linha de entrada no zero; embaixo 4 VALORES da volta mais recente × referência: PISOU (m), FREANDO (m), PICO G, CURVA (s).
  Faixa de baixo: "o ponto de freada variou 14 m entre as voltas válidas".
- **O que se move:** a cada passagem nova a linha laranja se desenha ao longo da distância e a nuvem de pontos se
  reacomoda; ao vivo, com o carro na curva, uma marca laranja corre pela régua de distância.
- **Dados e fonte:** `analisarFreadas`, `web/command-box/cerebro/cerebro-freadas.js:100-153` (passagem `:47-87`, × referência
  `:123-130`, consistência `:132-137`, séries de G e km/h por distância `:54-58`). A porta do app tira as séries de propósito
  (`entrada-cerebro.js:78`) — é expor. Freada só vale com G medido e zero do box (`cerebro-tv-blocos-gps.js:72-73`); sem
  isso: véu "sem o zero do box — a freada não vale nesta sessão", ficam km/h e tempo.
- **Ao vivo × replay:** ao vivo, a curva-foco = a do plano do stint (`foco`, `cerebro-tv-blocos-gps.js:246-247`) — mas o
  plano NÃO chega na Apple TV (FONTE NÃO EXISTE no app; ver 3.5); sem plano, a curva onde a última volta válida mais
  perdeu (`:454-468`). No replay: qualquer curva, quaisquer 3 voltas, com repetição da curva (`loopTrecho`,
  `cerebro-replay.js:241-245`).
- **Entra/sai sozinha:** não. É visão de estudo, só pelo controle.

### 3.4 VOLTA — a volta inteira em linha

- **Para quem:** engenheiro.
- **Pergunta em 2 s:** "Ao longo da volta, onde esta volta se afasta da melhor — em velocidade e em tempo?"
- **Desenho:** palco inteiro na horizontal. **HERÓI = traço de velocidade por posição** (eixo = a volta de ponta a ponta,
  as 7 curvas como faixas verticais nomeadas), volta em curso (laranja) × melhor (ouro), freadas de cada uma sombreadas.
  Embaixo, a linha do Δ por posição com o zero no meio (acima = perdendo). Mini-mapa no canto com o carro.
- **O que se move:** a linha laranja e o Δ crescem até o carro; no replay o cursor anda com o relógio.
- **Dados e fonte:** `faixa`, `cerebro-tv-blocos-gps.js:356-382` (velocidade do GPS do RaceBox `:375`, freadas pela queda
  real de velocidade `:173-202`, Δ por casa `:369-371`). Duas voltas quaisquer no replay: `compararVoltas`,
  `cerebro-pagina-volta.js:198-246` (Δ e km/h das duas por fração da volta, 3 maiores perdas e ganhos).
- **Ao vivo × replay:** igual; no replay escolhem-se as duas voltas.
- **Entra/sai sozinha:** não; pelo controle.

### 3.5 STINT — ritmo e plano (o programa do box parado)

- **Para quem:** chefe de equipe e estratégia; todos no box entre saídas.
- **Pergunta em 2 s:** "Como está o ritmo deste stint e quanto falta do plano?"
- **Desenho:** **HERÓI = a escada das voltas**: uma coluna por volta, altura = tempo, melhor em ouro, voltas que não contam
  (aquecimento, resfriamento, parada) em contorno com o motivo escrito; linha fina da média; por cima, a linha do Δ
  acumulado. Lateral: PRIMÁRIO "MELHOR 1:28,940 · V5" em ouro; VALORES: média, desvio, "ideal pelos trechos", km na sessão.
  Faixa de baixo: o plano — "PLANO 12 voltas · feitas 7 · faltam 5 · próxima parada na V10".
- **O que se move:** a coluna da volta em curso cresce com o cronômetro até a altura da melhor (passou, a ponta fica
  vermelha); a volta que fecha "assenta"; o Δ acumulado ganha um ponto.
- **Dados e fonte:** stint `cerebro-tv-blocos-gps.js:273-285` (descarte por volta `:277-278`; regra do descarte
  `cerebro-gps-tv.js:258`, `:306`); Δ acumulado `cerebro-tv-blocos-gps.js:287-291` (contra a melhor DA SESSÃO, `:288`);
  consistência `cerebro-gps-tv.js:124-137`; ideal pelos trechos `:504-505`; km `:509`. Plano: `planoDoStint`,
  `cerebro-tv-blocos-gps.js:240-254`, mas quem lê o plano é `lerUltimoPlanoStint` (`web/cockpit/treino-stint.js:115`), que
  fala com a nuvem por conta própria — na Apple TV só `CanalAoVivo.swift` conecta. FONTE NÃO EXISTE no app: véu "o plano
  do stint ainda não chega na TV" até haver porta.
- **Ao vivo × replay:** ao vivo é o programa com o carro parado. No replay é a PORTA de entrada do estudo: o stint
  escolhido inteiro; focar uma coluna e apertar = tocar aquela volta.
- **Entra/sai sozinha:** entra com o carro parado 20 s (`cerebro-gps-tv.js:80`); sai quando o carro volta a andar.

### 3.6 FORÇAS — o carro no limite (engenharia)

- **Para quem:** engenheiro.
- **Pergunta em 2 s:** "Ele está usando a aderência que tem — e onde o carro pancou, trocou marcha ou soltou a traseira?"
- **Desenho:** **HERÓI = círculo de G** com a borda em 1,5 G (como a TV web, mockup `:8541`): ponto vivo laranja, rastro de
  3 s se apagando, nuvem da volta em curso (texto 2) sobre a nuvem da última volta (texto 3). VALORES: pico de freio, de
  aceleração, lateral e combinado da volta. Lateral: mini-mapa com as marcas de pancada repetida, troca de marcha e
  traseira, cada uma com a palavra obrigatória "PROVÁVEL" e, na traseira, "A CONFERIR".
- **O que se move:** o ponto do G no ritmo do dado, o rastro de 3 s, a nuvem acumulando.
- **Dados e fonte:** `circuloG`, `cerebro-gps-tv.js:525-530` (rastro de 3 s `:70`, picos `:139-147`, só com zero do box
  `:433-434`); pancadas `:531-536`; trocas `:538-543` (provável); traseira `:544-552` (provável, a conferir). O G vem pronto
  do notebook (`docs/CONTRATO_DADOS.md:41-43`). Sem zero do box: véu "G sem o zero do box".
- **Ao vivo × replay:** igual; no replay, repetir uma curva mostra o "desenho" do G nela.
- **Entra/sai sozinha:** não; pelo controle.

(Reservado: **MOTOR**, FuelTech. Os campos de motor já estão no contrato do canal (`docs/CONTRATO_DADOS.md:35`), mas a
leitura da injeção não está ligada. FONTE NÃO EXISTE hoje. A visão nasce sozinha quando o dado aparecer.)

### 3.7 O DIRETO — cartões de evento e corte automático

Princípio de transmissão: **um programa estável + cartões; corte de plano raro, e sempre na reta.** É o que evita enjoar.

Cartões (na faixa de baixo; um por vez; prioridade de cima para baixo):
| Cartão | Duração | Conteúdo | Fonte |
|---|---|---|---|
| NOVA MELHOR | 8 s, ouro com brilho `#F0DCA0` | "NOVA MELHOR 1:28,940 · −0,31 sobre a anterior" | melhor volta `cerebro-gps-tv.js:458-459`, `:515`; "a anterior": FONTE NÃO EXISTE (o pacote não guarda a melhor anterior) |
| VOLTA FECHADA | 6 s | "VOLTA 7 1:31,240 +0,42 · perdeu na Bruxa +0,21 · C01 +0,12" | `cerebro-gps-tv.js:513-516`; perdas válidas `:497-502` |
| VOLTA NÃO CONTA | 4 s | "V1 não conta: aquecimento" | descarte `cerebro-gps-tv.js:258`, `:306` |
| SAIU DO BOX / PAROU NO BOX | 4 s | "NA PISTA" / "NO BOX" | parada `cerebro-gps-tv.js:296-307` — precisa expor |

O "acabou de fechar" deve chegar como EVENTO do cérebro (com número), não ser deduzido pela tela comparando quadros — hoje
o app já faz essa comparação para as freadas (`ModeloTV.swift:56`). FONTE NÃO EXISTE — precisa de lista de eventos no pacote.

Regras do corte automático:
1. O estado do carro escolhe o programa: sem carro → ESPERA; parado no box → STINT; andando → PISTA.
2. Eventos viram cartão, não corte. Nunca dois cartões em menos de 4 s.
3. No máximo um corte de plano por volta: depois do cartão VOLTA FECHADA, CURVAS por 12 s, depois PISTA.
4. Nenhum corte com o carro dentro de uma curva: espera a reta (`trechoAtual` e o tipo do trecho, `cerebro-gps-tv.js:481`,
   `:520`). Como um diretor que não corta no meio da ultrapassagem.
5. Permanência mínima de 20 s num plano (exceto mudança de estado do carro).
6. Queda de sinal não corta: congela (3.0.4 regra 7).
7. Mexeu no controle → MANUAL (escrito ao lado do selo, com "volta ao direto em 1:30"); 90 s sem toque → DIRETO.
8. O replay nunca começa nem entra sozinho.

---

## 4. Os dois modos

**Como a TV sabe:** o app abre SEMPRE no AO VIVO. "Ao vivo" na tela só quando o selo diz (`cerebro-tv-sinal.js:89-90`:
ponto bom há até 3 s e com até 3 s de atraso, `:23`). REPLAY só existe porque alguém escolheu no controle. São dois cérebros:
o do ao vivo continua comendo o canal enquanto alguém estuda (voltar é instantâneo e nada se perde); o do replay é
alimentado pela gravação (`cerebro-replay.js:11-12`, `:89`).

**Como se entra no replay (controle remoto — só navega, nenhum botão age sobre carro, piloto ou plano):**
- Play/Pause no ao vivo abre a ESTANTE: fileira de DIAS → abaixo os STINTS do dia → abaixo as VOLTAS (cartão com o tempo e o
  traço da volta). Foco no padrão do tvOS: o cartão focado cresce um pouco (HIG layout: "an element gets bigger when it comes
  into focus"); sem paralaxe (não há imagem em camadas; paralaxe em número distrai).
- Fonte da estante: as sessões estão na nuvem (`sessao_dumps`, porta de leitura `web/cockpit/arquivo-sessoes.js`,
  `docs/CONTRATO_DADOS.md:149`). FONTE NÃO EXISTE no app: a única porta da Apple TV é o canal ao vivo; ler o arquivo
  durável é decisão de arquitetura (porta registrada no contrato). O corte "stint" também não existe no pacote (a parada é
  detectada, `cerebro-gps-tv.js:296-307`, mas não vira stint). Voltas e trechos da sessão: `indexarSessao`,
  `cerebro-replay.js:61-76`.

**Durante o replay (botões, como a TV web já definiu):** clique na esquerda/direita = −/+10 s (`web/command-box/replay-tv.js:20`);
cima/baixo = velocidade 0,25× a 8× (`replay-tv.js:189-190`, `cerebro-replay.js:24`); Play/Pause = tocar/pausar; repetir a
volta, a curva, ou A–B (`cerebro-replay.js:235-251`); Voltar = sobe um nível; do topo, volta ao AO VIVO. Trocar de visão
funciona igual ao ao vivo (as mesmas 6 visões).

**O que muda na tela:**
- Selo: em vez de "AO VIVO" laranja, "REPLAY · 21/06 · 14:32 · 2×" em champanhe, ponto vazado. Nunca laranja (laranja =
  ao vivo).
- Moldura champanhe de 2 pt na borda da área segura: de longe se sabe que não é agora.
- Linha do tempo na faixa de baixo: voltas como segmentos, curvas como marcas, trecho em repetição destacado; some 5 s
  depois do último toque (`replay-tv.js:21`). Voltando no tempo, o cérebro se refaz: aparece "refazendo 63%"
  (`cerebro-replay.js:176-177`) — honesto, em vez de tela parada sem explicação.
- O carro continua laranja (é "o carro no instante mostrado"); o fantasma pode ser qualquer volta.
- Se o carro entrar na pista durante um replay: faixa "O CARRO ESTÁ NA PISTA AGORA · Voltar = ao vivo" (se volta sozinho: dúvida 5 da seção 6).

Vídeo ao vivo na Apple TV: não há caminho hoje (SDK da Daily só iOS — LEVANTAMENTOS C). O desenho NÃO reserva espaço para
câmera ao vivo; quando houver caminho, a câmera entra como camada, com selo e atraso próprios, e nunca "sincronizada" com a
telemetria ao vivo (atrasos diferentes enganariam o box).

## 5. O que fica de fora (do que existe no navegador e no app) e por quê

- **Topo BAT · GPS · T4000 · 5G · RT · TEMP · ALT · HPa · REC · TIER** (mockup `:3476-3510`, LEVANTAMENTOS A.2): só os
  satélites são reais. O selo já carrega o que importa (estado, atraso, satélites).
- **Layout 40/60 com 12 blocos** (memória `project_command_box_layout_2026-05-08.md`): não cabe legível em 32" a 3 m;
  vira um herói por visão. Mensagens, checklist e "Saúde dos Sinais" de 9 itens ficam fora até ter fonte.
- **Velocímetro herói de 180 pt** (`TelaTV.swift:80`): a velocidade é do piloto; no box vira VALOR.
- **Cor do rastro por velocidade azul → vermelho** (mockup `:8553-8559`, `TelaTV.swift:23-29`): pinta a tela de azul e
  repete a cor do fantasma. Sobra só como reserva sem G, em rampa champanhe.
- **Paleta de 8 cores de voltas** (`TelaFreadas.swift:14-15`): no máximo 3 voltas desenhadas.
- **Tabela de 9 colunas da aba Freadas** (`TelaFreadas.swift:163-164`): vira 4 números + gráfico.
- **Abas do tvOS «Ao vivo | Freadas»** (`ios/p1fast-tv/Sources/App/P1FastTVApp.swift:14-17`): a barra de abas do tvOS ocupa
  o topo e briga com a barra de estado; a troca de visão passa a ser pelo clique esquerda/direita.
- **Rodapé "canal · mensagens"** (`TelaTV.swift:123`): informação de bancada; vai para uma ficha técnica aberta pelo controle.
- **Bloco do Coach** (`cerebro-tv-blocos-gps.js:341-354`): a mesma informação (maior perda e o motivo medido) já sai em
  CURVAS ("onde mais perdeu", `:454-468`); dois lugares dizendo a mesma coisa é ruído.
- **Vista Engenheiro e demos com FAKE_LAPS** (demo da Vista Piloto: mockup `:4731`; Vista Engenheiro: LEVANTAMENTOS A,
  "FAKE_LAPS :4580", arquivo não aberto por mim): dado fictício, proibido.
- **Marcha, RPM, shift light, combustível, pneu, temperatura, preditivo** (LEVANTAMENTOS A): sem sensor; nascem com o dado.
- **Banner vermelho de tela cheia + som** (memória rodada 2, item 10.2): sem fonte de alarme hoje; volta com o motor.

## 6. Riscos e dúvidas que só o dono decide (5)

1. **Corte automático ligado de fábrica?** Recomendo sim: programa pelo estado do carro + 1 corte por volta para CURVAS,
   sempre na reta. Alternativa: só cartões, sem nunca trocar de visão sozinho.
2. **Duas cores mudam em coisa que ele já viu:** o selo AO VIVO passa de verde para laranja (laranja = ao vivo) e o EMBALO
   deixa de ser ouro (ouro = melhor). Recomendo sim, pelo "uma cor, um dono".
3. **Fundo:** trocar o `#0A0E18` chapado por `#02030A` com luz quente leve e vinheta — o palco da própria TV web. Recomendo
   sim; ataca parte do "azul". (Antes, a aferição de 3.0.6 diz quanto do azul é da TV.)
4. **Vírgula também no tempo de volta** (`1:28,940`) ou ponto, como na cronometragem internacional? Recomendo vírgula: a
   casa já usa no Δ e nas frases; dois separadores na mesma tela confundem.
5. **Replay × carro entrando na pista:** a TV só avisa, ou volta sozinha ao ao vivo depois de um tempo sem toque? Recomendo
   avisar e voltar sozinha após 2 min sem ninguém mexer.

Riscos (não precisam de decisão, mas mudam a qualidade): resolução nativa da TV desconhecida (traços finos podem sumir);
apertar Voltar no topo do app no tvOS leva à tela inicial da Apple TV (a TV do box "sai do ar" por um toque errado) — o
membro tvOS deve propor a trava; o Δ ao vivo é contra a melhor DA SESSÃO, enquanto a rodada 3 de maio pedia a melhor de
todos os tempos para o Δ acumulado (contradição (6) do LEVANTAMENTOS B) — o rótulo diz qual é, sempre.

## 7. Ordem de construção (cada passo deixa algo vivo na TV)

1. **Base + PISTA ao vivo.** Grade, escala, paleta, selo novo, fundo, a tela de aferição (e a conferência do azul de 3.0.6).
   No cérebro/porta: expor a fase do rastro, ligar `cerebro-tv-blocos-gps.js` (Δ ao vivo e linha da volta), cauda de pontos
   com carimbo para o carro andar suave. Prova: foto 1920×1080 da bancada + pixel do fundo + foto na TV com exposição travada.
2. **Estados e cartões.** ESPERA, SEM SINAL, ATRASADO, NO BOX, cartões de volta fechada / nova melhor, e o direto mínimo
   (programa pelo estado do carro). No cérebro: eventos e "parado desde".
3. **CURVAS ao vivo** + o corte de 12 s por volta, na reta.
4. **FREADA** (a aba de hoje refeita para 3 m, com o G × distância) **e STINT** (o plano com véu até haver porta).
5. **REPLAY de estudo:** porta de leitura do arquivo (decisão de arquitetura), estante dia → stint → volta, linha do tempo,
   repetições; as mesmas visões. Vídeo quando subir para a nuvem e tocar no AVPlayer.
6. **VOLTA e FORÇAS** (engenharia); **MOTOR** nasce quando o FuelTech estiver no canal.
