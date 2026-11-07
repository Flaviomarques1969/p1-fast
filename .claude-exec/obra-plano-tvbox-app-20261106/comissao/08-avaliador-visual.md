# 08 — AVALIADOR VISUAL · app da TV Box (Apple TV) · 06/11/2026

Olhar: os recursos visuais propostos pelos membros 01 a 05 contra a referência mundial (transmissão de F1/WEC/Fórmula E,
telemetria de equipe, estudo de piloto, regras da Apple para tvOS) e contra a TV que existe de verdade.
Só leitura. Nenhum arquivo do projeto mudou além deste. Caminhos relativos à worktree
`/Users/imac/Projetos/p1fast-worktrees/tv-box-aovivo`. Conta minha leva "estimativa"; todo número medido leva a origem.

**O que abri:** BRIEFING, FICHA, LEVANTAMENTOS, os 5 relatórios (01 a 05), `ios/p1fast-tv/Sources/TelaTV.swift`,
`TelaFreadas.swift`, `ModeloTV.swift`, `App/P1FastTVApp.swift`, `App/Info.plist`, o mockup da TV web
(`_design-reference/mockup-command-box-vista-piloto.html`), o `atelier.svg` (no histórico, `git show d1937554e:assets/pistas/premium-styles/atelier.svg`)
e **a foto que o dono tirou da TV às 21h48** (imagem colada na sessão daquela hora, 1280×960, guardada para medição em
`/private/tmp/claude-501/-Users-imac-Projetos-p1fast-worktrees-tv-box-aovivo/7d55a478-15ed-493d-a07e-6b42881776d3/scratchpad/foto/foto-tv-2148.jpg`).
O 04 escreveu que não achou a foto; ela existe e muda a seção 6.

**Contas desta avaliação (scripts na pasta temporária desta sessão; somem com ela, o método está aqui para refazer):**
- contraste WCAG e diferença de cor para daltônicos (CIEDE2000 depois da simulação de Machado 2009, severidade total):
  `.../scratchpad/contas/cores.py`, `rodar.py`, `candidatos.py`;
- medição de pixel da foto: `.../scratchpad/foto/amostrar.py` (média de RGB por região, sobre a foto convertida em BMP);
- ângulo visual, larguras de traço e cadência do Δ: conta em Python na mesma sessão (TV 32" 16:9 = 708 × 398 mm;
  1 pt = 0,369 mm; 1 minuto de arco a 3 m = 0,873 mm = 2,37 pt; altura de maiúscula da SF Pro ≈ 0,705 do tamanho).

---

## 1. Veredito em 5 linhas

1. As IDEIAS já estão no nível mundial: Δ por posição contra a melhor (o "variance" do MoTeC), curva dividida em fases
   (o "Corner Analysis" da AWS na F1), fantasma, volta ideal e "3 oportunidades ao parar" (Garmin Catalyst), corte só na reta.
2. A EXECUÇÃO proposta ainda não chega lá: foi desenhada para uma TV imaginária (1080p, forte, de perto); a da foto é uma HQ de
   32" (modelos HD 1366×768, 180–210 cd/m², tela brilhante), e várias telas ainda são planilhas de 50 a 84 números.
3. Há três defeitos objetivos: a comparação principal (carro laranja × melhor em ouro) some para 1 em cada 12 homens
   (diferença de cor 3,8; separável é acima de ~20); o fantasma fica escondido embaixo do carro no mapa inteiro até ~0,7 s
   de diferença; e o fundo azulado vira "tela azul" na TV barata — a foto mede o fundo em RGB 0/57/186 com a moldura em 12/10/13.
4. O que falta para 9–10: o sistema visual do 04 com as correções da seção 3 (fundo neutro, referência sempre ciano, verde-água e
   framboesa no lugar de verde/vermelho, traço mínimo de 3 pt, peso leve só de 120 pt para cima), no máximo 3 a 5 coisas legíveis
   por tela, as 5 técnicas da seção 5 e a bancada de prova (tela de aferição, foto com exposição travada, medidor de quadros).
5. Nada de tela parada: hoje a ESPERA e o STINT com o carro no box ficam imóveis por minutos; o box passa a rodar a melhor volta
   real (marcada REPLAY), e todo movimento sai de dado medido, nunca de enfeite.

---

## 2. Nota por visão (as equivalentes agrupadas)

Régua da nota: 10 = eu poria ao lado de uma transmissão de F1 ou de uma tela de MoTeC sem vergonha, lida a 3 m em 2 s,
com dado honesto. "Hoje" = como está escrito nos relatórios.

| # | Visão (quem propôs) | Hoje | Já é de nível mundial | Amador | A mudança que leva a 9–10 |
|---|---|---|---|---|---|
| 1 | **PISTA / DELTA**, o programa ao vivo (01 V1 · 03 V1 · 04 3.1 · 05 V1) | 7 | Δ por posição contra a melhor válida = "variance/time slip" do MoTeC i2 e o Delta-T por posição do VBOX; fantasma AO VIVO (a F1 só mostra o dela depois da classificação, com 90 min de edição, porque o GPS erra de lado — Autosport 13/09/2025); um herói por tela (04) | 9 a 11 elementos ao mesmo tempo (mapa, rastro por fase, fantasma, carro, Δ, cronômetro, última, melhor, km/h, faixa de baixo, nome da curva). O fantasma, que é a "disputa", **não aparece**: o mapa inteiro sai a ~1,2–1,4 m por pt (estimativa, pela geometria do `atelier.svg` e a área do mapa); 0,3 s a 150 km/h = 12,5 m ≈ 10 pt, e o carro tem 24 pt com halo de 52 pt (`TelaTV.swift:208-210`) — o fantasma só sai de baixo do carro com ~0,7 s de diferença (estimativa). A faixa de baixo de 120 pt não mostra 5 km/h de diferença (≈2,5 pt) | (a) Herói = número do Δ **+ barra do Δ de escala fixa ±1,00 s** (a "delta bar" dos painéis AiM e dos simuladores; 0,10 s = 60 pt, se vê de longe); (b) o **fantasma numa régua 1D** de ±60 m centrada no carro (12,5 m = 150 pt) além do ponto no mapa; (c) a pista pintada **por trecho com ganhou/perdeu** desta volta contra a referência (técnica 2) no lugar do rastro por fase — uma família de cor por tela; (d) faixa de baixo com UMA coisa só (fita de trechos), a linha de velocidade vai para VOLTA; (e) km/h pequeno |
| 2 | **RITMO / muro de box** (02 V1) | 6 | Minissetores da F1 (desde 2017); escada ligada ao plano (AQUECE/RESFRIA/BOX); tendência em palavra, sem seta | 5 camadas na mesma tela; ouro/verde/âmbar dos trechos falham para daltônico (ouro × âmbar: diferença 3,2 em deuteranopia; o mesmo problema que jogadores reclamaram do F1 25 com verde × amarelo); barras de tempo de volta com base no zero: 157 s × 160 s dá 2% de altura — tudo parece igual | Dividir: RITMO = Δ + fita de trechos (estado por **preenchimento**: recorde = ouro cheio, melhorou = verde-água cheio, piorou = contorno vazio); a escada vai para STINT com **eixo truncado** (melhor − 1 s) e rótulo do eixo |
| 3 | **CURVAS** — onde ganhou e perdeu (01 V2 · 02 V2 · 03 V4 · 04 3.2 · 05 V2) | 7 (04/03: 7,5 · 02: 7 · 05: 6 · 01: 5) | Curva em fases como o "Corner Analysis" da AWS (freada, entrada, meio, saída); a frase medida "onde mais perdeu"; a coluna da curva em curso enchendo ao vivo (04/03) | 01 é tabela de 7 curvas × 4 medidas × 3 valores = 84 números; barras sem escala fixa "pulam" a cada volta; sub-barras de 3 medidas por coluna somem a 3 m | 7 barras divergentes **na ordem da pista**, escala **fixa ±0,30 s** com marca de "passou da escala"; nome da curva ≥ 34 pt; só a pior curva ganha a frase grande; sub-medidas só no estudo; mini-mapa com a pior curva acesa |
| 4 | **CURVA EM DETALHE / FREADA** (03 V2 · 04 3.3 · 01 V3) | 03: 8 · 04: 7 · 01: 6 | 03 V2 é a melhor tela de estudo da comissão: dois pontos saindo juntos do mesmo ponto da reta (o fantasma da F1, mas medido), régua G × distância e km/h × distância com área entre as curvas (sobreposição do MoTeC; "Braking Performance" da AWS), câmera lenta 0,25× (VBOX lado a lado) | Comparar LINHA dentro do erro do GPS (a própria F1 diz que o lado a lado é o menos confiável); 01 põe 12 números pequenos; rótulos PISOU/SOLTOU/MÍN/ACEL escritos no zoom colidem | **Corredor de precisão** desenhado (a largura do erro do GPS, `accM`); marcas por FORMA (traço transversal = pisou, anel = soltou, ponto = mínima) com legenda fixa no canto; no máximo 4 números grandes; ao vivo vira o cartão "a curva que acabou" (técnica 4) |
| 5 | **CONSTÂNCIA** — freadas volta a volta (03 V3 · 02 V3) | 03: 7,5 · 02: 6 | 03: escada da curva (de onde pisou a onde soltou, uma linha por volta) com a faixa em cor neutra — "quem julga é a equipe" | 02: grade de 7 minigráficos a 3 m vira poeira; "acende âmbar" | 03 como padrão: barra de 12 pt por volta, intensidade pelo G médio em rampa sem matiz, número da faixa em 120 pt neutro; 02 só como estudo, 1 série por célula, traço ≥ 4 pt, a partir de 4 voltas válidas |
| 6 | **VOLTA INTEIRA** em linha (04 3.4 · 05 V3) | 7 | Velocidade sobreposta + Δ ao longo da volta: a tela nº 1 de qualquer engenheiro (MoTeC, VBOX Circuit Tools) | Atual laranja × melhor ouro = diferença 3,8 para deuteranope (indistinguível); escala 60–180 (mockup `:8919`) encosta na borda — a bancada viu 46 km/h (`.claude-exec/obra-appletv-20261102/FICHA.md:112`) | Referência **ciano**, atual laranja; Δ como **fita preenchida** acima/abaixo do zero; altura ≥ 560 pt; escala fixa por sessão que cubra o mínimo real |
| 7 | **STINT** (04 3.5 · 01 V5) | 7 | A coluna da volta em curso subindo pelo cronômetro até a altura da melhor (04) — movimento honesto e dramático | Barras com base no zero; melhor em ouro (04) × ciano (01); com o carro parado ela fica imóvel por minutos | Eixo truncado e invertido (mais rápida = mais alta), média só de válidas (furo achado pelo 02); quando o carro para, o programa é o RAIO-X (linha 9), não a escada parada |
| 8 | **FORÇAS / CARRO NO LIMITE** (04 3.6 · 01 V4) | 7,5 | Diagrama G-G com rastro que esmaece (o Garmin Catalyst 2 grava o "G-G traction circle" no vídeo); marcas com "PROVÁVEL" | Borda fixa em 1,5 G deixa o miolo vazio se o carro anda bem abaixo disso (estimativa); duas nuvens em texto 2/3 viram mancha | Escala por sessão, travada (máximo visto arredondado a 0,25 G); **envelope da sessão** como contorno (fonte nova no cérebro, o 01 já apontou); rastro de 1,5 s com esmaecimento; ponto a 60 q/s entre amostras reais |
| 9 | **PORTA DO ESTUDO** — Raio-X da saída, O Dia, Sessão (02 V4 · 02 V5 · 03 V5) | 7,5 | É o Garmin Catalyst: "Opportunity 1, 2 e 3 esperando você no momento em que para" + volta ótima; e a TV nunca morta, com a melhor volta rodando | Depende de `volta-sozinha.js` de outro ramo; referência contaminada pela volta do box não descartada (o 03 mediu na 31/10) | A melhor volta do dia roda em 1× com selo REPLAY (nunca laranja); 3 oportunidades, cada uma com o zoom da curva; um clique abre a CURVA EM DETALHE |
| 10 | **DUELO** saída × saída (02 V6) | 7 | Dois carros correndo juntos + linha da diferença (o fantasma da F1 pós-classificação; VBOX lado a lado) | Mesmo problema do fantasma escondido no mapa inteiro | Régua 1D do duelo + "elástico" na pista (técnica 1); alinhar as duas voltas pela posição na pista |
| 11 | **ESTUDO COM VÍDEO** (05 V4 · 04 3.1-R · 03 V2) | 5 | Vídeo casado com dado, como VBOX Video e Catalyst | Não há vídeo na nuvem; erro de sincronia de até 0,9 s = 30–37 m de pista (03) | Sincronia ≤ 1 quadro (42 ms) medida e exibida; marcas sobre o vídeo só com o selo "SINCRONIZADO" (o 03 já pede) |
| 12 | **O DIRETO** — cartões e corte automático (04 3.7 + cartões de 02 e 03) | 8 | É o princípio dos gráficos da Fórmula E (DixonBaxi): "discreto para mostrar a corrida inteira, cheio de dado quando esquenta"; corte só na reta; um cartão por vez | Nada grave | Corte = movimento de câmera do mapa (600 ms), não troca seca; o cartão "a curva que acabou" (03) como assinatura da TV |
| 13 | **SELO / FAIXA DE CONFIANÇA** (02 · 04 · 01) | 8 | Selo honesto com forma + palavra (cheio / vazado / sem ponto) | Pulso de 1 s eterno na borda da visão, por horas | Pulso de 2 s com amplitude baixa só em AO VIVO; 2 pulsos curtos quando o estado muda; parado no resto |
| 14 | **ESPERA** (04 estado) | 4 | — | "Vivo = só o relógio e o pulso": é tela estática, contra a ordem do dono | Rodar a melhor volta do dia (REPLAY) com o "pronto para sair" do 02 V5 |
| — | **MOTOR** (01 V6) | sem nota | Nasce coberta, sem espaço reservado | — | Fica para quando a FuelTech publicar |

---

## 3. O sistema visual do 04, item a item

### 3.1 Grade (04 §3.0.1)

| Item | Veredito | Conta / razão |
|---|---|---|
| Área segura 60 pt em cima/embaixo, 80 pt nos lados | **APROVO** | Conferido no HIG (Layout › tvOS): "Inset primary content 60 points from the top and bottom of the screen, and 80 points from the sides… regardless of TV compatibility settings or overscan cropping". TV barata costuma cortar a borda (sobrevarredura): é aqui que isso importa |
| 12 colunas de 110 pt, calha de 40 pt | **APROVO** | 12 × 110 + 11 × 40 = 1.760 pt = 1920 − 2 × 80. Calha de 40 pt = a do HIG (grade de 2 colunas: 860 + 40 + 860) |
| Três faixas fixas (estado 72 pt, palco 720 pt, faixa de baixo 120 pt) | **APROVO a estrutura, CORRIJO o uso da faixa de baixo** | 60 + 72 + 24 + 720 + 24 + 120 = 1.020 = 1080 − 60, fecha. Mas 120 pt não comporta gráfico: com rótulos de 30 pt sobram ~70 pt de área; numa escala de 140 km/h, 5 km/h = 2,5 pt = 1 minuto de arco a 3 m — invisível. A faixa de baixo leva UMA coisa: fita de trechos, cartão de evento ou linha do tempo do replay. Gráfico de velocidade só no palco |
| Fundo e mapa sangram até a borda | **APROVO** | Desde que nada informativo fique a menos de 60/80 pt da borda |
| Filete e traço mínimo de 2 pt | **CORRIJO** | A TV da foto é HQ; os modelos HQ de 32" à venda são HD 1366×768 (anúncio Kabum, link no fim). A Apple TV manda 1920×1080 e a TV encolhe para 0,711: **1 pt = 0,71 pixel**. 2 pt = 1,4 pixel (serrilha e apaga), 3 pt = 2,1 px, 6 pt = 4,3 px. A 3 m: 2 pt = 0,85′, 3 pt = 1,27′, 6 pt = 2,5′. Regra: **2 pt só para divisória sem informação; 3 pt para linha que informa (contorno da pista, referência fina); 6 pt para traço que carrega cor (fase, Δ, voltas); 8–10 pt para o que se lê de longe (rastro, elástico)**. Cor em traço fino deixa de ser percebida como cor a distância |

### 3.2 Escala tipográfica (04 §3.0.2)

Conta (minha, conferida pela fórmula): maiúscula = 0,705 × tamanho; 1 pt = 0,369 mm; 1′ a 3 m = 0,873 mm.

| Nível do 04 | Tamanho | Maiúscula a 3 m | Pixels no painel HD | Veredito |
|---|---|---|---|---|
| HERÓI | 220 pt leve | 65,6′ | 110 px | **APROVO** (a conta do 04, ~65′, bate) |
| PRIMÁRIO | 120 pt leve | 35,8′ | 60 px | **APROVO** |
| SECUNDÁRIO | 72 pt regular | 21,5′ | 36 px | **APROVO** |
| VALOR | 48 pt regular | 14,3′ | 24 px | **APROVO, e passa a ser o piso de qualquer NÚMERO** |
| RÓTULO | 30 pt médio caixa alta | 8,9′ | 15 px | **CORRIJO**: 34 pt **semibold**, texto 2 (nunca texto 3). 34 pt = 10,1′. Rótulo a 9′ só se lê por quem enxerga bem e de frente; norma alemã de posto de trabalho põe 18′ como mínimo para leitura confortável (link no fim). Rótulo é lido por posição/memória, por isso aceito 10′, mas não menos |
| NOTA | 24 pt | 7,2′ | 12 px | **APROVO** só para a ficha técnica aberta de perto |

- O HIG do tvOS confirma 29 pt padrão e 23 pt mínimo, e diz: "In general, avoid light font weights… avoid Ultralight, Thin,
  and Light" (Typography). Os estilos de sistema do tvOS são todos **Medium** (Title 1 = 76 pt Medium; Body = 29 pt Medium).
  **CORRIJO a regra de peso do 04** ("leve só de 72 pt para cima"): **leve só de 120 pt para cima** (traço da Light a 120 pt
  ≈ 5 px no painel HD, estimativa); de 48 a 96 pt **Regular**; abaixo de 48 pt **Medium/Semibold**. O atelier usa peso 200
  (`atelier.svg`, título "BRASÍLIA"); isso foi desenhado para tela de computador, de perto.
- **APROVO** SF Pro com `.monospacedDigit()` para os números grandes e SF Mono para colunas; vírgula como único separador;
  sinal com largura reservada; "—" na mesma caixa do número; cronômetro só com décimos. Acrescento: o herói precisa caber
  com 5 caracteres ("−0,34"; conta minha: ~2,7 em × 220 pt ≈ 600 pt, cabe nas colunas 8–12 = 710 pt); acima de ±9,99 s,
  vira "+10,0" para não estourar.
- **Erro factual (para o conferente):** o 04 diz que o Δ muda "~4 vezes por segundo" e o 01 diz "~10 m por casa". A pista
  tem 5.476 m (`ios/p1fast-tv/tools/provar-cerebro.mjs:155`) e a faixa tem 200 casas (`cerebro-tv-blocos-gps.js:48`):
  **27,4 m por casa** → o Δ troca 0,6×/s a 60 km/h, 1,0×/s a 100 km/h, 1,5×/s a 150 km/h. É uma cadência boa para ler (não
  vira borrão), mas o herói anda em degraus de ~1 s, e isso tem de ser assumido no desenho. O comentário de
  `web/command-box/cerebro/cerebro-gps-tv.js:76` ("±13 m em 2,1 km") também usa 2,1 km; em 5,476 km o mesmo ±0,006 dá ±33 m.

### 3.3 Paleta (04 §3.0.3) — com contraste e daltonismo medidos

Contraste = WCAG sobre o fundo (`rodar.py`). "Daltônico" = diferença de cor CIEDE2000 entre o par, depois de simular
deuteranopia (o tipo mais comum); acima de ~20 se separa fácil num traço, abaixo de ~10 confunde. Daltonismo vermelho-verde:
~8% dos homens de origem europeia (revisão JOSA A 2012, link no fim); numa equipe de 8 homens, a chance de pelo menos um
ser daltônico é 49% (conta minha: 1 − 0,92⁸).

| Papel | 04 propôs | Veredito | Hex final | Contraste (s/ #050505) | Daltônico (par que importa) |
|---|---|---|---|---|---|
| Fundo | `#02030A` | **CORRIJO** | base `#050505` neutra + luz quente `#C9A961` a 3–4% no canto superior esquerdo + vinheta preta 0 → 70% | — | `#02030A` tem 5× mais azul que vermelho (2/3/10): é o mesmo vício do `#0A0E18`, só mais escuro; na TV da foto o quase-preto azulado virou azul (seção 6). O radial do atelier (`#0E1322` → `#02030A` e a luz fria `#3B82F6`) é azulado de nascença. É mudança no estilo da casa: decisão do dono, depois do teste lado a lado na tela de aferição |
| Degradê do fundo | luz 6%, vinheta 70% | **CORRIJO** | luz ≤ 4%, e o fundo vai **pronto como imagem com pontilhado** (ruído de ±1 nível) | — | 6% de `#C9A961` sobre preto dá só ~12 degraus de cor em ~1.000 pt: anéis visíveis em painel de 8 bits barato, e o "contraste dinâmico" da TV os realça. Imagem de fundo pronta (1920×1080 com ruído) custa um desenho só |
| Texto 1 | `#F5F0E0` | **APROVO** | `#F5F0E0` | 17,9:1 | — |
| Texto 2 | 62% | **APROVO** | 62% | 7,0:1 | — |
| Texto 3 | 38% | **CORRIJO** | 45%, só ≥ 48 pt, nunca para o que precisa ser lido em 2 s | 38% = 3,1:1 → 45% = 4,1:1 | — |
| Carro / ao vivo | `#FF7A1A` | **APROVO** | `#FF7A1A` | 7,8:1 | × ciano: **51,0** (o par mais seguro da paleta) |
| Referência / melhor | `#D4AF37` número e LINHA | **CORRIJO** | ouro só para o NÚMERO "melhor" e o cartão de recorde; **a linha/traço de referência passa a ser ciano** em todas as visões (como o 01 propôs) | 9,7:1 | laranja × ouro: **3,8** — o carro e a melhor no mesmo gráfico (linha da volta, VOLTA, STINT) ficam idênticos para o deuteranope. É o defeito nº 1 da paleta |
| Fantasma / referência | `#7DD3FC` só o fantasma | **CORRIJO o dono**: ciano = **toda referência** (fantasma no mapa, linha da melhor nos gráficos) | `#7DD3FC` | 12,2:1 | é o "ciano fantasma" da casa (LEVANTAMENTOS B) |
| 3ª volta numa comparação | ciano | **CORRIJO** | texto 1 em traço tracejado | 17,9:1 | ciano × texto 1: 29,3 · ouro × texto 1: 24,8 |
| Freio | `#FF5A4E` largo | **APROVO** | `#FF5A4E` | 6,6:1 | — |
| Acelera | `#3FE08C` médio | **CORRIJO** | `#4DE8C4` (verde-água) | 13,3:1 | freio × acelera: 12,3 → **24,5** |
| Embalo | texto 1 a 35% fino | **CORRIJO** | texto 1 a 42% | 2,8:1 → 3,7:1 (WCAG 1.4.11 pede 3:1 para elemento gráfico) | — |
| Ganhou tempo | `#6BCF6B` | **CORRIJO** | `#4DE8C4` (mesma cor do acelera; família separada pela FORMA, regra do próprio 04) | 13,3:1 | ganhou × perdeu: 7,1 → **23,6** |
| Perdeu tempo | `#FF5555` | **CORRIJO** | `#E8475F` (vermelho-framboesa) | 5,3:1 (números ≥ 48 pt: suficiente) | ouro × perdeu: 9,0 → **16,1** (fita de trechos com recorde ao lado de perda) |
| Brilho de recorde | `#F0DCA0` | **APROVO** | `#F0DCA0` | 15,0:1 | — |
| Selo ao vivo | ponto cheio laranja | **APROVO** (troca o verde `#22C55E` de `TelaTV.swift:18`) | `#FF7A1A` | 7,8:1 | — |
| Selo esperando/atrasado | ponto vazado `#F59E0B` | **APROVO, com a forma obrigatória** | `#F59E0B` | 9,5:1 | âmbar × laranja: **3,8** — só a forma (vazado) e a palavra separam; nunca só a cor |
| Selo sem sinal | texto `#EF4444` sem ponto | **APROVO** | `#EF4444` | 5,4:1 | — |
| Selo REPLAY | champanhe, vazado, moldura 2 pt | **APROVO, moldura em 3 pt** | `#C9A961` | 9,1:1 | champanhe × laranja: 8,3 → forma + moldura obrigatórias |
| Rampa de velocidade (sem G) | `#5A5649 · #9A927E · #CDBF9C · #F5F0E0` | **APROVO a ideia, CORRIJO o 1º degrau** | `#6E6958 · #9A927E · #CDBF9C · #F5F0E0` | 1º degrau 2,8:1 → 3,7:1 | rampa sem matiz = segura para todo tipo de daltonismo; mata o azul do rastro |

Regras de uso do 04 — **APROVO** "forma separa família", "máximo 3 voltas desenhadas", "nada azul em área grande" e
"daltonismo nunca só pela cor". **Acrescento** "uma família de cor por tela": na PISTA ao vivo, a pista é pintada pelo
resultado (ganhou/perdeu); a cor de pedal (freio/acelera/embalo) mora na CURVA EM DETALHE e na FREADA. Duas famílias
verde/vermelho no mesmo mapa confundem qualquer pessoa, daltônica ou não.

**Contraste com o box iluminado (estimativa, para dar a medida):** com ~1.000 lux de luz do dia batendo numa tela brilhante
(reflexo difuso de ~2%), o preto da TV sobe para ~6 cd/m²; numa TV de 210 cd/m², o texto 1 cai para ~29:1 e o texto 3 para
~4,5:1, e as diferenças entre fundos quase pretos desaparecem. Consequência: de dia, só o que é grande, claro e grosso
sobrevive; a escolha do fundo importa à noite e em ambiente fechado (foi onde a foto foi tirada).

### 3.4 Regras de movimento (04 §3.0.4)

| Regra do 04 | Veredito |
|---|---|
| 1. Número não anima (troca seca) | **APROVO** — é a regra de dado real levada ao movimento. Acrescento: a COR do número pode trocar com 200 ms de transição (troca de sinal); dígito nunca rola |
| 2. Só a posição anda suave, ~300 ms atrás, entre pontos reais | **APROVO** (o 05 detalha igual, A4). Acrescento: interpolação **linear**, nunca curva suave (curva suave inventa trajetória entre pontos); atraso adaptativo e recuperação sem salto (seção 4) |
| 3. O mapa é a câmera, 600 ms, mola sem quique | **APROVO** (`.spring(duration: 0.6, bounce: 0)`). Acrescento: no ao vivo o enquadramento NÃO segue o carro (câmera de perseguição desorienta quem olha de relance); a câmera só muda entre planos fixos |
| 4. Cartões: entram 350 ms subindo 24 pt, ficam 6–8 s, saem 250 ms | **APROVO**; curva de entrada desacelerando (ease-out), de saída acelerando (ease-in) |
| 5. Um pulso por tela, 1×/s | **CORRIJO**: período de 2 s, opacidade 100% → 60%, só em AO VIVO. O HIG pede evitar oscilação contínua (cita ~0,2 Hz como a pior) e "motion for the sake of motion" |
| 6. Desenho progressivo de dado real (600 ms) | **APROVO**, ordem da distância, nunca "morfar" uma curva na outra |
| 7. Congelar na queda (45%) | **APROVO**; acrescento dessaturar e 400 ms de transição para o estado congelado |
| 8. Camadas por ritmo | **APROVO** (igual ao 05 A5) |
| (faltava) Reduzir movimento | **ACRESCENTO**: respeitar o "Reduzir Movimento" do tvOS (`accessibilityReduceMotion`): cortes viram dissolve, cartões sem deslocamento. HIG: "Make motion optional" |
| (faltava) Modo escuro forçado | **ACRESCENTO**: o app não força aparência escura (nenhum `UIUserInterfaceStyle` em `ios/p1fast-tv/Sources/App/Info.plist`, nenhum `preferredColorScheme` nas telas — busca feita); qualquer peça do sistema (abas, foco, alerta) segue o claro/escuro da Apple TV. Forçar Dark |

### 3.5 Sem dado e estados (04 §3.0.5)

**APROVO** — "o herói nunca é um traço" é exatamente o defeito da foto: dos 4 números grandes da tela, 3 estão em "—"
(VOLTA, ÚLTIMA, MELHOR), e o único vivo é a velocidade. **CORRIJO** dois estados: ESPERA e CARRO PARADO NO BOX não
podem ficar imóveis; rodam a melhor volta do dia (REPLAY, champanhe, moldura) e, no box, o RAIO-X do 02 V4.

---

## 4. Movimento

### 4.1 O que anima, quanto e com que curva

| Elemento | Como se move | Duração / curva | Por quê |
|---|---|---|---|
| Carro, fantasma, cursor das faixas, ponto do G | contínuo, 60 q/s, entre duas amostras reais (25 Hz) | linear entre amostras | é a posição medida; entre duas amostras de 40 ms o carro anda 1,1 m a 100 km/h e 1,7 m a 150 km/h — menos de 1,5 pt no mapa (estimativa) |
| Rastro / pista pintada | cresce com o carro, ponto real por ponto real | segue o carro | revela dado em ordem |
| Números (Δ, tempos, km/h, G) | troca seca | 0 ms; só a cor transita (200 ms) | número animado mostraria valor que não existiu |
| Barras (Δ por curva, barra do Δ) | degrau | 150 ms ease-out | o olho lê o fim; 150 ms é "estalo", evita piscar, e não mostra valor intermediário legível |
| Cronômetro | anda pelo relógio de exibição em décimos | 10 trocas/s, para no último ponto real | é tempo decorrido real |
| Cartão de evento | entra subindo 24 pt / sai | 350 ms ease-out / 250 ms ease-in; fica 6–8 s | transmissão: discreto até acontecer algo |
| Troca de visão (corte do diretor) | câmera do mapa + dissolve dos painéis | 600 ms mola sem quique + 250 ms | parece corte de câmera, não "outro app" |
| Passagem que acabou de fechar | desenho progressivo | 600 ms ease-in-out | replay instantâneo de dado |
| Selo AO VIVO | pulso lento | 2 s, 100 → 60% | prova de vida discreta |
| Queda de sinal | congela, 45%, dessatura | 400 ms | "não confie no instante" |
| Foco do controle remoto | padrão do tvOS (cresce um pouco) | do sistema | HIG Focus; sem paralaxe em número |

### 4.2 O que nunca anima
Dígitos rolando; número interpolado; carro projetado à frente do último ponto real; quique ou mola com sobra; giro do mapa;
paralaxe em dado; oscilação permanente (o "respirar" do Δ que o `atelier.svg` fazia: `fill-opacity 0.95 → 0.65` em 2,4 s;
o anel do carro pulsando a cada 1,6 s; a velocidade de mentira animada no mesmo arquivo); partícula, brilho piscando,
fundo que se mexe; demo ou "tremida" (`mockup-command-box-vista-piloto.html:5272-5283`, já proibida pelo 05).

### 4.3 Dado a 25 Hz liso a 60 q/s sem inventar nada (a receita)

1. **Cada ponto chega com o carimbo do RaceBox.** A porta do cérebro entrega a cauda dos últimos ~2 s com `t` (o 05 A3
   já pede). Hoje a tela pede o quadro a 10×/s (`ModeloTV.swift:43`) e recebe o rastro sem tempo — não dá para interpolar.
2. **Relógio de exibição:** `t_exibido = agora_da_TV − diferença_de_relógio − D`. A diferença de relógio já é medida pelo
   selo (`cerebro-tv-sinal.js`, dito pelo 05). **D adaptativo**: oscilação de chegada medida (p95) + 40 ms, entre 250 e 600 ms;
   300 ms de partida (05). Preço: o box vê o carro 8 m atrás a 100 km/h e 12,5 m a 150 km/h (conta minha) — o selo informa.
3. **Achar as duas amostras reais que cercam `t_exibido`** e pôr o carro na reta entre elas (linear). Nunca curva suave:
   a curva entre pontos é trajetória que ninguém mediu.
4. **Passou do último ponto real → o carro PARA nele.** 3 s sem dado → o selo muda sozinho (regra que já existe).
5. **Recuperar atraso sem salto:** se o lote chega depois e o relógio fica para trás, ele anda até 5% mais rápido até alcançar
   (técnica de reprodução de vídeo ao vivo). Mostra os mesmos pontos reais, só um pouco mais depressa. Buraco > 1 s =
   salto honesto, com o rastro interrompido (não ligar dois pontos com 1 s de vazio).
6. **Números e Δ = valor do último ponto real ≤ `t_exibido`**, em degrau. O cronômetro corre pelo relógio a partir do início
   real da volta (o 05 aponta que o cérebro precisa expor esse início).
7. **Desenho:** `TimelineView(.animation)` + `Canvas` só para a camada viva (carro, fantasma, cursor, ponto do G); pista,
   nomes e fundo desenhados uma vez e guardados; rastro em pedaços fechados (05 A5). O pacote é lido pronto, fora da linha da
   tela (05 A2). Isso é a mesma conta do 05, com dois acréscimos meus: D adaptativo e recuperação a 5%.

---

## 5. As 5 técnicas que mais elevariam o app

Ordem = ganho de leitura a 3 m por esforço.

### 5.1 Fantasma com "régua do duelo" e "elástico" na pista
- **O quê:** o fantasma (a referência no mesmo tempo de volta) em três lugares: (1) uma **régua horizontal de ±60 m**
  centrada no carro, onde o fantasma anda à frente ou atrás (12,5 m = 150 pt; se vê de longe); (2) no mapa, o ponto ciano e,
  quando a distância passa de ~25 m, um **arco grosso (10 pt) sobre a pista** ligando carro e fantasma, pintado de verde-água
  (na frente) ou framboesa (atrás); (3) a barra do Δ de escala fixa ±1,00 s no herói.
- **Referência mundial:** o "ghost car" que a F1 estreou em 2025 — e só depois da classificação, 90 min a 2 h de edição à mão,
  porque o GPS erra de lado (Autosport, 13/09/2025; SMT); a "delta bar" dos painéis AiM e dos simuladores.
- **Por que melhor que a F1 aqui:** o fantasma da P1 anda sobre a linha da pista pela distância (1D), então o erro lateral do
  GPS não aparece; é ao vivo.
- **Viabilidade:** SwiftUI + Canvas, trivial (um ponto, um arco, uma barra). Falta a conta "onde estava a referência aos X s"
  no cérebro (01, 03, 04 e 05 concordam: FONTE NÃO EXISTE). Metal: não precisa.

### 5.2 Pista pintada por ganho/perda + fita de trechos (minissetores)
- **O quê:** cada trecho da metodologia (curvas + retas) pintado na própria pista quando o carro sai dele: verde-água =
  ganhou da referência, framboesa = perdeu, neutro (texto 2) abaixo de ±0,05 s. Na faixa de baixo, a mesma informação em fita
  com estado por preenchimento (ouro cheio = recorde da sessão; verde-água cheio = melhorou; contorno vazio = piorou).
- **Referência mundial:** "Track Dominance" da AWS na F1 (pista pintada por quem é mais rápido onde); o mapa "arco-íris" de
  ganho/perda do MoTeC i2 (fórum MoTeC); minissetores roxo/verde/amarelo da F1 desde 2017 — com a correção de daltonismo que o
  próprio F1 25 não fez (reclamação de verde × amarelo).
- **Viabilidade:** Canvas, ~15 caminhos coloridos por volta, guardados prontos (mudam só quando um trecho fecha). Os tempos por
  trecho já existem (`cerebro-gps-tv.js:472-478`, citado pelo 02); a COR tem de sair pronta do cérebro (o 02 aponta que, para
  as retas, FONTE NÃO EXISTE). Metal: não precisa.

### 5.3 Fita do Δ ao longo da volta (o "time slip" com área preenchida)
- **O quê:** na VOLTA INTEIRA, a linha do Δ por posição com a área entre ela e o zero preenchida (verde-água abaixo, framboesa
  acima), sobre a velocidade atual (laranja) × referência (ciano), as 7 curvas como faixas nomeadas. É onde se vê "desde onde"
  a volta está perdendo.
- **Referência mundial:** canal "variance" do MoTeC i2 ("the time difference at the same track distance", fórum MoTeC; o
  HP Academy chama de "time slip"); Delta-T por posição do VBOX Circuit Tools; "car comparison" das transmissões.
- **Viabilidade:** Canvas com 200 casas (`cerebro-tv-blocos-gps.js:48`; pacote de 0,15 ms medido pelo 05). Já existe no cérebro
  (`faixa.delta`), só falta a porta do app. Metal: não precisa.

### 5.4 Replay instantâneo da curva que acabou + câmera do mapa
- **O quê:** ao sair de cada curva, um cartão de 6 s no canto (o "A CURVA QUE ACABOU" do 03): o mapa faz um movimento de câmera
  de 600 ms até a curva, a passagem se redesenha em 600 ms sobre a da referência, e 4 números grandes (pisou, mínima, saída,
  tempo, cada um com o Δ). Depois a câmera volta. No estudo, é a CURVA EM DETALHE em tela cheia, com 0,25×.
- **Referência mundial:** o replay instantâneo de qualquer transmissão; a "helicopter view" do fantasma da F1 (SMT); o vídeo
  lado a lado em câmera lenta do VBOX; o "Braking Performance" da AWS (o quanto perto da curva freou e o que isso deu na saída).
- **Viabilidade:** SwiftUI: o mapa como camada guardada com transformação animada (escala + deslocamento) — barato; a passagem
  em Canvas. A série da passagem que acabou existe, mas a porta corta (03 e 01: `entrada-cerebro.js:78`). Metal: não precisa.

### 5.5 G-G com rastro que esmaece e envelope da sessão
- **O quê:** círculo de G com o ponto vivo, rastro de 1,5 s com opacidade caindo pela idade, nuvem da volta e o **contorno do
  máximo que o carro já mostrou na sessão** — a borda do pneu. Freada que vira curva aparece como o ponto escorregando na
  diagonal (o trail se vê sem número, como o 01 descreveu).
- **Referência mundial:** o "G-G traction circle" que o Garmin Catalyst 2 grava junto com o vídeo; o círculo de atrito de
  MoTeC e AiM.
- **Viabilidade:** Canvas com um anel de ~40 pontos por quadro (o rastro de 3 s existe: `RASTRO_G_S`, `cerebro-gps-tv.js:70`;
  a nuvem tem 1 ponto a cada 100 ms, `:71` — o ponto vivo a 25 Hz precisa sair na cauda do pacote). O envelope é conta nova no
  cérebro (01: FONTE NÃO EXISTE). Metal: não precisa.

**Sobre Metal, para fechar:** nenhuma das 5 pede Metal na Apple TV do box — é uma `AppleTV6,2` (Apple TV 4K de 2017, chip
A10X; AppleDB), com folga para 2D a 1080p/60. O que custa é brilho com desfoque (halo, "glow"): fazer como imagem pronta
(sprite), nunca desfoque a cada quadro. Metal só se a medição no aparelho pedir (mesma regra do 05).
**Correção para o conferente:** o 03 chama a `AppleTV6,2` de "Apple TV 4K de 2021"; é a de 2017 (a de 2021 é `AppleTV11,1`).

---

## 6. A tela azul na foto do dono

### 6.1 O que a foto mostra (medido, `amostrar.py` sobre `foto-tv-2148.jpg`)

| Região da foto | RGB médio | Leitura |
|---|---|---|
| Moldura preta da TV | 12 / 10 / 13 | o preto de verdade, como a câmera registrou |
| Fundo da tela, lado esquerdo e lado direito | 0 / 53 / 180 · 0 / 57 / 186 | a TV está EMITINDO muita luz azul onde o app pede `#0A0E18` (10/14/24) |
| Fundo dentro do laço da pista | 1 / 25 / 115 | mais escuro: a tela não é uniforme (iluminação traseira desigual ou reflexo) |
| Parede da sala | 106 / 80 / 52 · 88 / 68 / 45 | a câmera NÃO corrigiu a luz quente da sala → tudo que é frio sai mais azul |
| Centro do carro laranja | 251 / 211 / 140 | estourado: a foto está superexposta |

E o que a foto mostra a olho (eu vi a imagem):
- A marca **HQ** na moldura. Os modelos HQ de 32" à venda são **HD 1366×768, 180–210 cd/m²** (anúncios; conferir a etiqueta).
  A foto parece ser numa sala, não no box do autódromo — a TV do box pode ser outra.
- A barra de abas do tvOS «Ao vivo | Freadas» no alto (`App/P1FastTVApp.swift:14-17`), a VELOCIDADE como único número vivo,
  três "—", o rodapé de 20 pt ilegível de longe ("0 voltas · 2,3 km", "canal… · 395 mensagens", `TelaTV.swift:125`).
- A pista desenhada como um tubo azul claro: a faixa larga é texto 1 a 10% e a linha é texto 1 a 28% (`TelaTV.swift:188-189`);
  sobre um fundo levantado, viram azul claro. O rastro sai ciano e branco-azulado: abaixo de 60 km/h `#38BCFF`, de 60 a 100
  `#7DD3FC` (`TelaTV.swift:25-26`), e a bancada rodava 46–121 km/h (`.claude-exec/obra-appletv-20261102/FICHA.md:112`).
- O ponto verde do selo (`#22C55E`) sai ciano na foto: a imagem inteira está deslocada para o azul.

### 6.2 Leitura (a cadeia inteira, em ordem de peso — hipóteses, não provadas)

1. **A TV levanta o preto e satura** (modo de imagem "vívido"/"dinâmico", "contraste dinâmico"/"realce de preto", temperatura
   de cor fria — típico de fábrica em TV barata). Indício de que é a TV e não só a câmera: na mesma foto a moldura saiu preta
   (12/10/13) e o fundo da tela saiu com ~100 vezes mais luz no canal azul (conta minha, em valor linear: 186 contra 13).
   A FICHA da obra (linha 2) registra "fundo azul" depois de ele ver na TV — falta confirmar com ele se o azul era forte
   também a olho, ou só na foto.
2. **O app pede um quase-preto azulado.** `#0A0E18` tem 2,4× mais azul que vermelho; tudo que a TV levanta, levanta azul. Um
   quase-preto neutro levantado vira cinza escuro; um azulado vira azul.
3. **A câmera exagera:** balanço de branco para a sala quente (parede alaranjada) e exposição alta (laranja estourado). Isso
   aumenta o azul na FOTO, mas não explica sozinho o que ele viu.
4. **O rastro e a pista somam azul** (cores por velocidade e texto 1 transparente sobre fundo levantado).
5. **Possível, a conferir:** a Apple TV mandando HDR/Dolby Vision para uma TV HD que mapeia mal (sobe o preto); faixa de cor
   HDMI trocada costuma dar cinza lavado ou preto esmagado, não azul — menos provável.

### 6.3 Como provar a causa (cada passo separa uma hipótese)

1. **Bancada (Claude):** renderizar a `TelaTV` em 1920×1080 na bancada do Mac que já existe e ler o pixel do canto. Esperado
   10/14/24. Se der isso, o app faz o que pede e o azul nasce na cadeia TV/câmera.
2. **Tela de aferição no app (Claude faz, escondida no controle, título "AFERIÇÃO DE COR — não é dado"):** tela inteira
   `#000000` por 5 s; depois quadrados grandes de `#000000`, `#050505`, `#02030A`, `#0A0E18`, `#0A0A0A`, `#1A1A1A`, `#F5F0E0`;
   rampa de 16 cinzas; as cores da paleta com o hex escrito; linhas de 1, 2, 3 e 6 pt. Leitura: se o `#000000` cheio já sai
   azulado → é a TV (preto levantado + temperatura fria); se o `#000000` e o `#050505` saem escuros e só os azulados saem azuis
   → é a cor escolhida, amplificada pela TV. É o mesmo teste que decide o fundo novo (A/B lado a lado).
3. **Foto honesta (o dono, 1 minuto):** câmera do celular com exposição travada (tocar e segurar, baixar o brilho) e uma folha
   branca ao lado da TV, na mesma luz. Fotografar a tela de aferição. Eu meço os pixels como fiz aqui.
4. **Ajustes (o dono, 2 minutos):** Apple TV › Ajustes › Vídeo e Áudio: Formato **1080p SDR 60 Hz** (a TV é HD; nada de HDR);
   Igualar Conteúdo ligado; Saída HDMI no automático/YCbCr (suporte Apple, link no fim). Na TV: modo **Padrão/Filme/Cinema**,
   temperatura **Normal/Quente**, desligar "contraste dinâmico", "realce de cor/cor viva", "luz automática"; desligar a
   sobrevarredura ("ajustar à tela"/"tela cheia 1:1", o nome muda por marca). Repetir a foto do passo 3.
5. **Decidir com a prova:** fundo novo escolhido NA TV do box (não no Mac), à noite e de dia.

**Como evitar no desenho, independentemente da causa:** fundo neutro com luz quente e vinheta (3.3); rampa de velocidade sem
matiz; ciano só em traço fino; forçar modo escuro; tirar a barra de abas (o 04 já propõe trocar de visão pela esquerda/direita).

---

## Anexo A — para o conferente (achados factuais desta avaliação)

1. Casa da faixa = 27,4 m (5.476 m ÷ 200), não ~10 m (01, anexo 11) nem "Δ ~4×/s" (04 §3.1): ~1×/s a 100 km/h.
2. `cerebro-gps-tv.js:76` comenta "±13 m em 2,1 km"; com 5.476 m, `LUGAR_FRAC = 0.006` (`:77`) é ±33 m — afeta "pancada no
   mesmo lugar".
3. `AppleTV6,2` = Apple TV 4K de 2017 (A10X), não de 2021 (03, gramática do controle).
4. A foto do dono existe (sessão das 21h48 desta worktree) e mede o fundo em 0/57/186 com a moldura em 12/10/13 (6.1).
5. O app não força modo escuro (`Info.plist` sem `UIUserInterfaceStyle`; nenhum `preferredColorScheme`).
6. Laranja × ouro: diferença de cor 3,8 em deuteranopia (`rodar.py`) — a "volta em curso (laranja) × melhor (ouro)" do 04
   (§3.1 linha da volta, §3.4, §3.5) não passa para daltônico.

## Anexo B — fontes externas (lidas em 06/11/2026)

- Apple HIG, tvOS (lidas pela versão JSON das páginas): [Layout](https://developer.apple.com/design/human-interface-guidelines/layout)
  (área segura 60/80 pt, grades) · [Typography](https://developer.apple.com/design/human-interface-guidelines/typography)
  (29/23 pt; evitar Light; estilos tvOS Medium) · [Motion](https://developer.apple.com/design/human-interface-guidelines/motion)
  (movimento com propósito, opcional, sem oscilação contínua) · [Color](https://developer.apple.com/design/human-interface-guidelines/color)
  ("Avoid relying solely on color") · [Focus and selection](https://developer.apple.com/design/human-interface-guidelines/focus-and-selection).
- Suporte Apple, saída HDMI da Apple TV: [support.apple.com/guide/tv/atvb553e7afe](https://support.apple.com/guide/tv/atvb553e7afe) (citado pelo 04; não reaberto por mim).
- F1 / AWS: [AWS F1 Insights](https://aws.amazon.com/f1/) (Track Dominance, Time Lost) ·
  [Braking Performance / Corner Analysis](https://thebrakereport.com/f1-insights-to-premier-with-braking-performance/) ·
  [press release AWS 2021](https://press.aboutamazon.com/2021/4/new-f1-insights-powered-by-aws-will-help-formula-1-fans-make-sense-of-split-second-decisions-on-the-track).
- Fantasma da F1 2025: [Autosport, 13/09/2025](https://www.autosport.com/f1/news/how-the-incredibly-tight-f1-2025-is-told-through-ghost-cars/10759038/) ·
  [SMT](https://smt.com/how-they-make-the-mario-kart-style-ghost-car-for-auto-racing-broadcasts/).
- Minissetores e cores: [F1 Chronicle — purple sector](https://f1chronicle.com/what-does-purple-sector-mean-in-f1) ·
  [Motorsport Broadcasting — minissetores 2017](https://motorsportbroadcasting.com/2018/01/13/croft-mini-sectors-risked-ruining-the-jeopardy-of-f1-qualifying/) ·
  [EA F1 25, reclamação verde × amarelo](https://forums.ea.com/discussions/f1-25-general-discussion-en/increase-support-for-color-blindness/12279823).
- WEC 2025 ("streamlined, distraction-free"): [fiawec.com, 11/07/2025](https://www.fiawec.com/en/news/new-tv-graphics-to-revolutionise-fia-wec-viewing-experience/8398).
- Fórmula E, DixonBaxi ("discreet at times… filled with data when things hot up"): [It's Nice That, 23/01/2018](https://itsnicethat.com/news/formula-e-rebrand-prophet-dixonbaxi-graphic-design-230118).
- MoTeC i2 variance / mapa de ganho e perda: [MoTeC i2](https://www.motec.com.au/i2/) ·
  [fórum MoTeC, rainbow track map](https://forum.motec.com.au/viewtopic.php?p=18580) ·
  [fórum MoTeC, variance](https://forum.motec.com.au/viewtopic.php?p=5707) ·
  [HP Academy, driver analysis](https://www.hpacademy.com/previous-webinars/275-driver-analysis-basics).
- VBOX: [Circuit Tools](https://vboxmotorsport.co.uk/en/circuit-tools) (Delta-T por posição GPS, vídeo lado a lado) ·
  [VBOX Video HD2](https://www.vboxmotorsport.co.uk/us/vbox-video-hd2-built-for-motorsport).
- McLaren ATLAS: [docs.atlas.mclarenapplied.com](https://docs.atlas.mclarenapplied.com) (não achei detalhe das telas; não usei como régua de desenho).
- Garmin Catalyst: [Catalyst 2](https://www.adorama.com/garmin-catalyst-2-driving-performance-optimizer/p/gp0100392400) (G-G, delta, mapa no vídeo) ·
  [análise do Catalyst, "Opportunity 1, 2 e 3"](https://advancedfleetmanagementconsulting.com/eng/2021/01/02/garmin/).
- Legibilidade: [norma alemã de posto de trabalho, 18′ mínimo](https://people.freebsd.org/~debdrup/German%20Workplace%20Standards.pdf) ·
  ISO 9241-303 tem cláusula de altura de caractere ([prévia](https://webstore.ansi.org/preview-pages/ISO/preview_ISO+9241-303-2011.pdf)); os valores
  16/20′ que circulam NÃO confirmei.
- Contraste: [WCAG 2.2 Understanding](https://www.w3.org/WAI/WCAG22/Understanding/) (1.4.3 4,5:1; 1.4.6 7:1; 1.4.11 3:1 para gráfico).
- Daltonismo: [revisão JOSA A 2012, ~8% dos homens europeus](https://pubmed.ncbi.nlm.nih.gov/22472762/) ·
  [Okabe–Ito](https://conceptviz.app/fr/blog/okabe-ito-palette-hex-codes-complete-reference) (paleta segura de referência).
- TV HQ 32": [Kabum HQS32NKHM, 1366×768, 180 cd/m²](https://www.kabum.com.br/produto/634406/smart-tv-hq-32-hd-tela-sem-bordas-sistema-android-design-slim-hqs32nkhm) ·
  [Extra, 210 cd/m²](https://www.extra.com.br/smart-tv-hq-32-quot-hd-tela-sem-bordas-sistema-android-design-slim-hqs32nkhm/p/1572065335).
- Apple TV: [AppleDB](https://appledb.dev/device-selection/Apple-TV.html) · [The Apple Wiki](https://theapplewiki.com/wiki/Models/Apple_TV).
