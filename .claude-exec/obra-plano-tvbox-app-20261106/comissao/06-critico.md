# Comissão TV Box — 06 · CRÍTICO (06/11/2026)

Só leitura. Li inteiros o BRIEFING, os cinco relatórios (01 a 05), o LEVANTAMENTOS e a FICHA. Conferi na fonte o que
sustenta cada ataque (caminhos relativos à worktree `/Users/imac/Projetos/p1fast-worktrees/tv-box-aovivo`).
Três medições foram refeitas agora, no Mac, sem nuvem, com o próprio cérebro sobre a gravação real de 31/10
(`web/command-box/fixtures/volta-sozinha-2026-10-31/sessao-2026-10-31T14-19-34-408.json.gz`): os dois scripts do
piloto-coach (`ref-3110.mjs`, `freadas-3110.mjs`) e um meu
(`/private/tmp/claude-501/-Users-imac-Projetos-p1fast-worktrees-tv-box-aovivo/7d55a478-15ed-493d-a07e-6b42881776d3/scratchpad/critico/ideal-sem-v4.mjs`).
Os números estão no anexo. Conta minha leva a palavra "estimativa".

---

## 1. Veredito (5 linhas)

1. Os cinco acertam o diagnóstico: a porta do app não liga os blocos que já existem, o Δ tem de tomar o lugar da
   velocidade, a referência tem de ser uma só, e o estudo se faz por curva.
2. Somados, erram na medida: 27 propostas de visão, com 23 nomes, para 6 ideias. É a TV do navegador outra vez, com nomes novos.
3. Cabe em 5 visões por tema: VOLTA, CURVAS, FREADA, STINT, CARRO. O estado do carro escolhe o programa e há um corte só por volta.
4. O perigo maior não é visual. A "melhor volta válida" que os cinco usam não existe hoje: na 31/10 nenhuma das 4 voltas foi
   descartada, a volta do box faz o S "valer" 8,403 s sem frear, e o "tempo escondido" sai 2,17 s em vez de 0,69 s. E a TV
   instalada congela no fechamento de cada volta.
5. Ordem: consertar a fonte (referência, buraco de sinal, travada, sessão nova) antes de qualquer tela; depois VOLTA viva; o resto vem em cima dela.

---

## 2. Contradições entre os membros

| Tema | Quem diz o quê | Quem vence e por quê |
|---|---|---|
| Cor da referência | Ciano: 01, 03 e o BRIEFING ("ciano = fantasma/referência", `BRIEFING.md:44-45`). Ouro: 02, 04 (`#D4AF37` "referência/melhor"), 05 ("linha dourada da melhor"), o app hoje (`TelaTV.swift:89`). | **Ciano.** O fantasma é a melhor volta andando, e todos o pintam de ciano. A mesma volta em ciano no mapa e em ouro na faixa vira dois objetos para o olho. Ouro fica para a marca e o cartão "nova melhor". |
| Cor da perda | Vermelho: 01, 02, 04 (`#FF5555`). Âmbar: 03. | **Âmbar.** Decisão sua de 09/07: "vermelho reservado a crítico; âmbar assume o ruim em tudo" (`~/.claude-decisoes/perguntar-historico.jsonl:41`). Três membros furaram a regra. O âmbar precisa ficar longe do laranja do carro (`#FF7A1A`). O freio vermelho no rastro (04, mockup `:8540`) também fura a regra: fica para o avaliador visual. |
| Laranja no estudo | Laranja = "a volta tocada" nos dois modos (01); carro continua laranja no replay (04). Laranja só ao vivo, estudo em champanhe (03). | **03, com ajuste.** Laranja andando a 3 m quer dizer carro na pista (lição de 27/10, a TV que "mentia"). Mas o champanhe de 03 ao lado do ouro de referência de 04 dá dois amarelos lado a lado. Estudo = branco champanhe (texto 1) contra referência ciano. |
| Selo AO VIVO | Verde (o app hoje, `TelaTV.swift:18`; 01 e 03 mantêm). Laranja pulsando (04). | **Laranja.** Verde já é "ganhou tempo". Laranja = agora: uma cor, um dono. |
| Contra qual "melhor" | Melhor volta válida (01, 02, 04, 05). Melhor passagem válida de cada curva (03). | **As duas, em lugares separados, com o nome escrito.** VOLTA, CURVAS e fantasma usam a melhor volta: a soma das colunas bate com o Δ. Na FREADA de estudo o controle troca para a melhor passagem. O argumento de 03 ("5 de 7 curvas") está inflado pela volta do box: sem ela, cai para 2 de 7 (Placar 0,55 s, S 0,13 s; conta minha sobre a saída de `ref-3110.mjs`). |
| Nome da visão principal | DELTA (01) · RITMO (02) · PISTA (03, 04, 05). | **VOLTA.** O tema é "esta volta contra a melhor". PISTA descreve o mapa; RITMO é o tema do stint. A faixa que 04 e 05 chamavam de VOLTA vira o pé desta visão. |
| Quando a volta fecha | Corte para CURVAS por 8 s (01). Cartão de 6 s, sem corte (02). Cartão de 6 s a CADA CURVA mais cartão de 8 s da volta (03). Cartão e depois CURVAS por 12 s, só na reta (04). Nada (05). | **Um corte só, para CURVAS, ~10 s (01 + 04).** O carro está na reta principal nesse instante. Os cartões de 03 ocupam ~32% do tempo da tela (estimativa: 7 × 6 s + 8 s sobre a volta de 157 s). |
| Carro parado no box | STINT (01, 04). RAIO-X da saída (02). Entra sozinho no ESTUDO (03). | **STINT, dentro do AO VIVO.** Estudo sozinho fere "o replay nunca começa sozinho" (02, 04, 05) e mostra um carro andando no mapa com o carro parado no box. |
| Sair do estudo sozinho | Nunca (01, 05). 60 s sem toque (02, 03). 2 min (04). | **Só com o replay TOCANDO, o carro na pista e 2 min sem toque.** Pausado, nunca: piloto e coach discutem um quadro parado por minutos. |
| Entrar no estudo | Botão Menu (01, 02, 05). Play/Pause (04; 03 para "rever a curva"). Aba ESTUDO (03). | **Play/Pause.** No tvOS, Menu na raiz devolve à tela inicial (04 e 05 alertam): um toque errado tira a TV do ar. A barra de abas come altura e põe mais uma camada de foco. |
| Setas no estudo | ±10 s (04, 05). ±5 s (02). ←→ curva e ↑↓ volta (03). | **03.** A unidade do estudo é a curva. Preço: voltar uma curva hoje refaz o cérebro do zero (6,4 s sem JIT no Mac, 05 A1). Só funciona com o "estudo pré-montado por volta" (05 A8). |
| FREADA ao vivo | Segue a curva da vez (01) ou a última fechada (03). Fica na curva do plano ou na de maior perda (04). | **04.** Gráfico de G por distância pede mais de 2 s; trocar de curva a cada ~20 s ninguém lê. |
| Motor | Visão coberta "aguardando a FuelTech" (01). Nenhum espaço até o dado chegar (02, 04). | **02 e 04.** Regras "não hardcodar sem sensor" e "não quero telas estáticas". Visão inteira de aviso é tela morta no rodízio. |
| Qual é a Apple TV | "4K de 2021, controle de clickpad" (03). "4K de 1ª geração, 2017, A10X" (05). | **05.** O aparelho é AppleTV6,2 (memória `reference_p1fast_appletv_freadas_e_bancada_mac.md:20`), o modelo de 2017; o de 2021 é AppleTV11,1 (conhecimento geral; conferir em Ajustes > Geral > Sobre). Muda duas coisas: o controle original não tem anel de clique, e o processador é mais fraco. |
| Onde se interpola o carro | O cérebro entrega "posição em t" (04). O Swift anda entre 2 pontos reais, lista fechada de 3 operações (05). | **05**, com a lista escrita no `docs/CONTRATO_DADOS.md` e uma catraca. Desenhar entre dois pontos medidos não é regra de pista. |
| Ritmo do Δ | "Várias vezes por segundo" (01); "~4 vezes", casa de ~10 m (01 anexo 11, 04 §3.1). | **Nenhum.** A pista tem 5.476 m (`ios/p1fast-tv/tools/provar-cerebro.mjs:155`), não os 2,1 km do comentário de `cerebro-gps-tv.js:76`. Cada casa da faixa tem ~27 m e o Δ muda ~1 vez por segundo (estimativa). Quem dá vida à VOLTA é o fantasma, não o número. |

---

## 3. Cortar, fundir, faltar

**Quantas visões a equipe usa num dia de pista** (estimativa minha, não medida): duas ficam ~90% do tempo no ar, VOLTA
com o carro andando e STINT com o carro no box. CURVAS aparece ~10 s por volta. FREADA e CARRO só quando alguém pede.
No estudo, FREADA e VOLTA. Cinco é teto, não meta.

### Cortar

- **RITMO de 02, como está.** Δ, última, escada, fita de trechos, ideal, escondido, consistência e "BOX EM N" numa tela só:
  é a TV do navegador. O Δ vai para VOLTA; a escada vai para STINT.
- **CONSTÂNCIA E DESGASTE (02 V3).** Sete gráficos pequenos, cada um com mínimas e faixa de freada. Planilha a 3 m, e só
  muda uma vez por volta (quadro estático com um ponto novo). Sobra uma linha no STINT: "mínima caindo em N de 7 curvas".
- **Cartão "A CURVA QUE ACABOU" (03).** Sete por volta. É ruído. A coluna da curva em CURVAS já mostra isso enchendo.
- **VOLTA / VOLTA INTEIRA como visão própria (04 §3.4, 05 V3).** É a faixa. Vira o pé de VOLTA.
- **ESTUDO como visão (05 V4).** É um modo, não uma visão.
- **MOTOR coberto (01 V6).** Sai até o dado existir.
- **Δ acumulado (01 V5, 04 STINT).** Soma contra uma melhor que muda não diz tendência. E hoje soma contra a melhor de TODAS
  as voltas (`cerebro-tv-blocos-gps.js:271`, `:288`). A linha de tendência diz o que ele queria dizer.
- **"TEMPO ESCONDIDO" e "MISSÃO DA PRÓXIMA SAÍDA" como heróis (02 V4).** São os números mais contaminados hoje. Na 31/10,
  com o cérebro desta worktree, o escondido sai 2,169 s (0,690 s sem a volta do box) e a missão sairia "CURVA S", a curva
  que a volta do box fez sem frear. Voltam como números pequenos depois do conserto.
- **O DIA (02 V5), na parte que lê a nuvem.** A porta não existe. Fica o "pronto para sair", que é dado real.
- **Traseira e troca "prováveis" ao vivo (04 §3.6).** Nunca provadas na pista (`traseira-giro.js:18-19`,
  `troca-marcha-g.js:12-13`). Só no estudo, com a palavra (como 01 propõe no risco 4).
- **Barra de abas do tvOS (03 a mantém).** Sai, como 02 e 04 pedem.
- **Vídeo como herói do estudo e como 3º estado do clique (03, 04).** Não há vídeo na nuvem (`volta_video` = 0 linhas,
  memória `p1fast-video-nao-sobe-para-nuvem-conceito-2026-11-06.md:15-17`). Nada pode depender dele nos primeiros passos.

### Fundir

| Visão enxuta | O que entra nela |
|---|---|
| VOLTA | DELTA (01 V1), o Δ de RITMO (02 V1), PISTA (03 V1, 04 §3.1, 05 V1), VOLTA e VOLTA INTEIRA (04 §3.4, 05 V3), DUELO (02 V6: é a VOLTA no estudo com a referência escolhida) |
| CURVAS | CURVAS (01 V2, 04 §3.2), ONDE ESTÁ O TEMPO (02 V2), CURVAS DA VOLTA / O QUE MUDOU (03 V4), CURVA A CURVA (05 V2), o bloco do Coach (mesma frase) |
| FREADA | FREADA (01 V3, 04 §3.3), CURVA EM ESTUDO (03 V2), FREADAS VOLTA A VOLTA (03 V3), a parte de freada de CONSTÂNCIA (02 V3), a aba «Freadas» de hoje |
| STINT | STINT (01 V5, 04 §3.5), a escada de RITMO (02 V1), RAIO-X DA SAÍDA (02 V4), O DIA sem nuvem (02 V5), SESSÃO como capa do estudo (03 V5), o estado ESPERA (04 §3.0.5) |
| CARRO | CARRO NO LIMITE (01 V4), FORÇAS (04 §3.6) |

### Falta (o que ninguém, ou quase ninguém, cobriu)

- **Corrida de verdade.** Os cinco desenharam treino contra si mesmo. Em corrida o box quer tempo de prova, voltas que
  faltam, ritmo das últimas voltas e a parada. Não há tempo dos rivais: o canal é de um carro só e o app assina só `gps`
  (`CanalAoVivo.swift:62`). Ninguém disse qual é a tela principal em corrida.
- **Chuva e troca de pneu.** Contra uma melhor seca, toda volta molhada fica muito mais lenta e toda curva "perdeu"; a FREADA
  diz "pisou mais cedo" em todas. A conta não erra, mas a tela mente. A referência precisa ter dono: saída, dia ou condição.
- **Troca de piloto.** A gravação não diz quem pilotava (02 citou `Program.cs:30-32`). O Δ de um piloto contra a melhor do
  outro vira cobrança errada no rádio.
- **Sessão nova e TV ligada desde ontem.** O app nunca chama `reiniciar()` (05 A6). A TV que ficou ligada mede hoje contra a
  melhor de ontem. Só 05 tocou, e sem resposta de tela.
- **Buraco de sinal na linha de chegada.** A chegada usa o carimbo do 1º ponto DEPOIS do buraco e não marca nada
  (`web/command-box/cerebro/chegada-gps.js:51-60`). Um buraco de 2 s em cima da linha passa 2 s de uma volta para a
  seguinte, que vira "nova melhor" falsa; fantasma, Δ e CURVAS passam a medir contra ela (lido no código, não medido).
  E o rastro liga os pontos através do buraco (`TelaTV.swift:192-201`; o cérebro não marca, `cerebro-gps-tv.js:421-424`),
  riscando uma reta por dentro da pista.
- **O gatilho do box.** "Parado no box" pede 20 s abaixo de 5 km/h com o notebook ainda transmitindo
  (`cerebro-gps-tv.js:79-80`, `:296-307`). Na 31/10 o carro parou ~7 s depois da linha e a gravação acabou ~10 s depois
  (`.claude-exec/obra-replay-tv-20261030/FICHA.md:211-213`). Se o notebook para cedo, o STINT automático nunca entra e a TV
  cai em SEM SINAL. Os cinco usam esse gatilho; nenhum viu isso.
- **Luz do dia.** O box é aberto. Texto a 38% e traço ciano fino somem com o reflexo. Nenhum dado decisivo pode depender de
  texto 3 ou de traço fino.
- **A equipe que não conhece o sistema.** Todo herói precisa de uma legenda em palavras ("× sua melhor volta · V3 ·
  2:37,341"). Só 04 escreveu isso.
- **O recibo do atraso.** Você decidiu que ele "sobe junto com a tela nova da TV" (LEVANTAMENTOS B). Isso faz a TV publicar
  no canal, que é produção, e quebra "a TV só ouve". Só 05 viu (A10).
- **Perfil grátis de 7 dias.** Vence ~13/11 (memória da Apple TV, `:20`; 05 A11). A TV pode não abrir o app no próximo dia
  de pista, com qualquer tela que se faça.
- **A TV ligada 8 horas.** Marca e painel da TV de 32" não constam em lugar nenhum (04 e 05 confirmam). Se for OLED, o topo
  fixo e o traçado da pista marcam a tela. Custa pouco: a ESPERA escurece e desloca o desenho alguns pixels.

---

## 4. Proposta de conjunto enxuto (5 visões por tema)

**Base comum** (o sistema de 04 é o melhor da comissão; adoto): três faixas fixas (estado 72 pt · palco · faixa de baixo
120 pt), área segura 60/80 pt, um herói por visão, número que não anima, só a posição anda, e só entre dois pontos reais;
rótulo mínimo 30 pt. Ao vivo responde em 2 s a 3 m. No estudo o piloto está sentado mais perto e a tela pode pedir leitura,
sem texto abaixo de 30 pt. **Cores:** laranja = agora (carro ao vivo e selo) · ciano = a referência (fantasma, linha,
número) · branco champanhe = a volta estudada · verde = ganhou · âmbar = perdeu · vermelho só crítico · ouro = marca e
"nova melhor". Tudo roda em Canvas nativo: nenhuma visão precisa de WebKit nem do SDK da Daily.

### 1. VOLTA (tema: tempo contra a referência)
- **Pergunta:** "esta volta está na frente ou atrás da melhor, e por quanto?"
- **Herói:** o Δ, 220 pt, com sinal, verde ou âmbar, com a legenda da referência em palavras. Ao lado, o mapa: carro laranja,
  fantasma ciano e os metros entre eles. No pé, a faixa da volta: velocidade desta volta contra a referência e a área do Δ.
  Pequeno: volta e cronômetro, última, melhor.
- **O que se move:** carro e fantasma a 60 q/s, os metros entre eles, a faixa crescendo atrás do cursor. O Δ troca seco,
  ~1 vez por segundo.
- **Ao vivo:** o carro contra a referência da pergunta 1. Antes da 1ª volta válida, o herói é o cronômetro e a legenda diz
  "referência: aguardando a 1ª volta válida".
- **Estudo:** a volta escolhida (branco) contra qualquer referência (ciano). É o DUELO. Quando houver vídeo, ele toma o lugar do mapa.
- **Fonte e custo:** Δ e faixa prontos (`cerebro-tv-blocos-gps.js:356-381`), falta ligar na porta (`entrada-cerebro.js:15-21`);
  fantasma = conta nova no cérebro sobre o perfil (`cerebro-gps-tv.js:376-378`); interpolação e camadas no Swift (05 A4, A5).
  Obra média, valor máximo.

### 2. CURVAS (tema: onde se perde)
- **Pergunta:** "em qual curva a última volta perdeu, e por quê?"
- **Herói:** sete colunas na ordem da volta (C01, C2, Junção, Bruxa, Reta Oposta, Placar, S). Barra do Δ para cima (âmbar)
  ou para baixo (verde). A maior perda ganha moldura, e a frase do cérebro vai para o pé.
- **O que se move:** a coluna da curva em curso enche com a entrada e a mínima ao vivo; ao sair da curva, assenta.
- **Referência:** a MESMA da VOLTA, para a soma das colunas bater com o Δ final.
- **Ao vivo:** última volta contra a referência. **Estudo:** qualquer volta contra qualquer referência; clique na coluna abre a FREADA daquela curva.
- **Fonte e custo:** `montarQuadro`, `cerebro-tv-blocos-gps.js:391-478`, pronto. Obra pequena, valor alto.

### 3. FREADA (tema: freada, mínima e saída de uma curva, e a repetição)
- **Pergunta:** "nesta curva ele pisa no mesmo lugar e leva a mesma velocidade?"
- **Herói:** G por distância da linha de entrada, esta passagem contra a referência, com PISOU, SOLTOU e MÍN. Ao lado, o zoom
  da curva com a nuvem das pisadas de todas as voltas (a consistência sem número) e "FAIXA 13 m EM 4 VOLTAS" em cor neutra.
  Quatro números com o Δ: pisou, mínima, saída, tempo.
- **O que se move:** ao vivo, a marca corre pela régua quando o carro passa nesta curva; a passagem nova se desenha e cai na
  nuvem. Fora dela, a visão fica quase parada. Por isso não entra no rodízio automático.
- **Ao vivo:** curva fixa, a do foco do plano ou a de maior perda; troca só pelo controle. **Estudo:** ←→ curva, ↑↓ volta,
  Play repete a janela da curva começando na pisada, segurar o clique = 0,25×. É o coração do estudo (a V2 de 03).
- **Fonte e custo:** `cerebro-freadas.js:47-153`; a porta corta as séries (`entrada-cerebro.js:78`). Precisa de freadas
  incrementais fora da linha da tela e da janela da pisada no cérebro. Obra média, valor alto no estudo.

### 4. STINT (tema: ritmo, tendência e plano; é o programa do box)
- **Pergunta:** "o ritmo está estável ou caindo, e quanto falta?"
- **Herói:** a escada das voltas (altura = tempo; referência ciano; última laranja; descartadas em contorno, com o motivo
  escrito) e a linha de tendência. Pequeno: média e desvio só das válidas, "mínima caindo em N de 7 curvas", plano quando a
  porta existir. Com o carro parado: "NO BOX · parado há 3 min" e a linha "PRONTO PARA SAIR" (GPS e satélites, G com zero
  do box, canal), que é dado real.
- **O que se move:** com o carro na pista, a coluna da volta em curso cresce. No box, a melhor volta roda no mapa pequeno
  como fantasma ciano, nunca como carro laranja.
- **Ao vivo:** entra com o carro no box. Sem dado há muito tempo, vira ESPERA (mesmo quadro, sem a coluna viva).
  **Estudo:** é a capa da saída; escolher uma barra abre a VOLTA naquela volta.
- **Fonte e custo:** stint `cerebro-tv-blocos-gps.js:273-285`, depois do conserto de média e consistência; tendência e
  "parado desde" são contas novas pequenas no cérebro. Obra média, valor alto, sobretudo em corrida.

### 5. CARRO (tema: aderência e comportamento)
- **Pergunta:** "quanto pneu ele usa, e onde o carro bate?"
- **Herói:** o círculo de G, com ponto vivo, cauda de 3 s e a nuvem da volta sobre a da última. Mapa pequeno com as pancadas
  que se repetem em 2 voltas ou mais.
- **O que se move:** o ponto do G sem parar.
- **Ao vivo:** só pelo controle. **Estudo:** a nuvem da volta escolhida; traseira e troca com a palavra "provável".
- **Fonte e custo:** `circuloG` e pancadas prontos (`cerebro-gps-tv.js:525-536`). Obra pequena. É a primeira a sair se a
  equipe não usar no primeiro dia de pista.

MOTOR não é visão até a FuelTech publicar. Quando publicar, entra como 6ª, na ordem E1 a E5 que você já deu.

### Regra de troca automática que eu defendo
1. Quem escolhe o programa é o **estado do carro, dito pelo cérebro**: sem dado → ESPERA; andando → VOLTA; parado no box →
   STINT. A tela nunca deduz estado comparando quadros, como faz hoje (`ModeloTV.swift:56`).
2. **Um corte por volta:** volta fechada e válida → CURVAS por ~10 s → VOLTA. Volta que não conta não corta: vira o cartão
   "não conta: aquecimento".
3. **Cartões**, um por vez, com 4 s ou mais entre eles: NOVA MELHOR, NÃO CONTA, SINAL VOLTOU (com o tamanho do buraco).
   Nenhum cartão por curva.
4. **Queda de sinal não corta:** congela, apaga para 45% e o selo conta os segundos.
5. **Mão no controle manda:** MANUAL escrito ao lado do selo, com a contagem; 90 s sem toque, volta ao DIRETO no programa
   do estado atual. Mudança de estado durante o MANUAL vira só cartão.
6. **ESTUDO nunca começa sozinho.** No estudo, uma faixa fina "AO VIVO · V6 · Δ" fica sempre visível. Volta sozinho ao
   ao vivo só com o replay tocando, o carro na pista e 2 min sem toque.

**Controle.** Ao vivo: ←→ troca a visão, clique fixa (MANUAL), Play/Pause abre o estudo na última volta fechada (da memória
do app, sem baixar nada), Menu não sai do app sem confirmação. Estudo: ←→ curva, ↑↓ volta, Play/Pause toca, segurar o
clique = 0,25×, Voltar sobe um nível. Tudo tem de funcionar só com deslizar e clicar: o controle original da AppleTV6,2 não
tem anel de clique.

---

## 5. Erros de fonte que mais ameaçam a confiança do box (consertar ANTES de tela nova)

Todo conserto mora no cérebro JS, nunca no Swift.

| # | Erro | Prova | O que o box veria | Conserto |
|---|---|---|---|---|
| 1 | **O descarte não pega a volta que entra no box.** | 31/10: descartes "1:- 2:- 3:- 4:-"; volta 4 = 177,037 s; no S ela "não freou" e fez 8,403 s contra 9,221 a 9,432 nas outras (medido agora). A regra pede 20 s parado (`cerebro-gps-tv.js:258`, `:296-307`), e a gravação acabou antes. | Ideal 155,172 s com a volta 4, 156,651 s sem ela; "tempo escondido" 2,169 s contra 0,690 s (medido agora). A "missão" sairia "S". Coach e "curva da vez" usam a melhor passagem de cada trecho, que é a volta 4. | Validade por TRECHO, não só por volta: as primeiras curvas da volta 4 podem ser boas, o S não é. Já há uma regra em outro ramo (`volta-sozinha.js`, FICHA do replay `:214-216`). Adotar UMA, na casa `cerebro-gps-tv.js`. |
| 2 | **Três "melhor" e várias "ideal" no mesmo pacote.** | O app mostra a melhor de TODAS (`entrada-cerebro.js:67` ← `cerebro-gps-tv.js:458`); stint e Δ acumulado também (`cerebro-tv-blocos-gps.js:271`, `:288`); quadro e faixa usam a melhor válida (`:307`, `:395`); coach e curva da vez, a melhor passagem (`:311-313`, `:342-345`). Ideal pelos setores de todas as voltas (`:284` ← `cerebro-gps-tv.js:462`) contra ideal pelos trechos das válidas (`:475`). Média e consistência contam as descartadas (`:281`; `cerebro-gps-tv.js:537`). Para a ideal da 31/10 o repositório tem quatro números: 155,172 (esta worktree, agora), 156,651 (sem a volta 4, conta minha com o cérebro), 154,942 (`volta-sozinha.js`, FICHA do replay `:216`; é o que 02 cita), 154,124 ("na TV", FICHA `:212-213`). | Duas telas da mesma TV dizem "MELHOR" com números diferentes. O box deixa de acreditar na primeira vez. | Uma função de referência no cérebro, com nome e motivo no pacote ("melhor válida do dia · V3"); todo bloco usa ela; média, consistência e ideal só com válidas. O app já roda duas cópias do cérebro (a do ao vivo e a que `montarPaginaVolta` cria, `cerebro-pagina-volta.js:146`), e 05 quer formalizar duas: vale, com catraca provando que as duas dão a mesma referência. |
| 3 | **Buraco de sinal em cima da linha de chegada.** | `chegada-gps.js:51-60` usa o carimbo do 1º ponto depois do buraco; nada marca a volta. Lido no código, não medido. | Falsa "nova melhor"; tudo passa a medir contra ela. | Marcar a volta ("tempo não confiável: buraco de X s na chegada") e tirá-la da referência. Cortar o rastro no buraco. |
| 4 | **A TV congela no fechamento da volta.** | As freadas são refeitas do zero sobre todos os pontos, na linha da tela (`entrada-cerebro.js:99-107`, `ModeloTV.swift:56-57`): 388 a 946 ms com JIT e 3.335 a 8.395 ms sem JIT nas voltas 1 a 4, no M2 Pro (05, A1). Na AppleTV6,2 não foi medido; deve ser pior. | A TV para exatamente quando o box olha. Já acontece no app instalado. | Freadas incrementais, fora da linha da tela (05 A2 e A6). |
| 5 | **Sessão nova e condição da pista.** | O app nunca reinicia o cérebro (05 A6; `ModeloTV.swift` não chama `reiniciar`). | TV ligada de ontem mede hoje contra ontem. Chuva e troca de piloto fazem o Δ mentir sem erro de conta. | Regra de "sessão nova" no cérebro (dia novo, muito tempo sem dado) e a referência com dono (pergunta 1). |
| 6 | **O gatilho do box depende de o notebook seguir transmitindo.** | 20 s parado (`cerebro-gps-tv.js:79-80`); na 31/10 a gravação acabou ~10 s depois da parada (FICHA do replay `:211-213`). | O STINT automático não entra; a TV cai em SEM SINAL. | O cérebro expõe "parado desde" e trata "a transmissão acabou com o carro parado" como o mesmo estado. |
| 7 | **Constante de pista errada.** | `cerebro-gps-tv.js:76` diz "2,1 km"; o traçado oficial tem 5.476 m (`provar-cerebro.mjs:155`). | "Mesmo lugar" de pancada vale ±33 m, não ±13 m (estimativa: 0,006 × 5.476 m). A casa da faixa tem ~27 m, não ~10 m (01 e 04 erraram a conta). A faixa não mede ponto de freada. | Corrigir o comentário; pôr o `LUGAR_FRAC` em metros; dizer na faixa que ela mostra velocidade, não freada. |
| 8 | **"Repetir a curva" começa com o piloto já freando.** | O loop vai da linha de entrada à de saída (`cerebro-replay.js:241-245`); na 31/10 a pisada foi sempre 21,7 a 89,2 m ANTES da linha (03; reconferido agora). | O estudo de freada mostra a freada pela metade. | Janela da curva a partir da pisada, no cérebro. |
| 9 | **O replay da nuvem perde `gVert` e `giroZ`.** | `cerebro-pagina-volta.js:45-59`. | Pancadas e traseira somem no estudo de outro dia. | Repassar os dois campos. |
| 10 | **Duas réguas de "no ponto".** | 3 m no desenho de 15/06; 5 m no motivo da perda (`cerebro-tv-blocos-gps.js:231`). A 25 Hz e ~110 km/h há ~1,2 m entre leituras, e a regra pede 2 seguidas (estimativa). | 3 m é ruído. Na Bruxa (faixa 2,8 m) e no S (3,8 m) o "no ponto" sairia por acaso. | Uma régua só: 5 m. |

**Ordem.** 1 e 2 juntos: sem eles nenhum número é verdadeiro. Depois 3, o mesmo dano por outra porta. Depois 4: sem ele a
TV não está viva no momento que importa. Depois 5 e 6: a troca automática depende deles. Depois 7. Depois 8 e 9, que só
pesam no estudo. Por fim 10. Cada um nasce com catraca e controle (um caso que tem de reprovar), provado na gravação de
31/10 pelo emissor de teste, no canal de desenvolvimento.
Fora da fonte, mas antes do próximo dia de pista: o perfil que vence ~13/11 e a conta própria do aparelho antes de o anon
fechar (05 A10, A11).

---

## 6. As 5 perguntas mais duras para você decidir

1. **Contra qual "melhor" o box mede ao vivo?** (a) melhor válida do DIA; (b) da SAÍDA; (c) do dia, com o mesmo pneu.
   Trocar a referência pelo controle é navegação, não age no carro. Recomendo (a) como padrão e (b) no controle, para chuva
   e troca de piloto. Consequência de (b): as primeiras voltas de cada saída ficam sem Δ.
2. **A TV troca de visão sozinha?** Minha regra: o estado do carro escolhe o programa, um corte por volta para CURVAS, e a mão
   no controle trava 90 s. A alternativa é só cartões, sem corte nunca; aí CURVAS só aparece quando alguém escolhe.
3. **Em corrida, qual é a tela principal?** Sem o tempo dos rivais, a TV não sabe posição. Recomendo: em corrida o programa
   com o carro na pista é o STINT (ritmo, voltas que faltam, parada) e a VOLTA fica no controle. Hoje nenhum dado diz à TV
   que é corrida: vem do plano, ou de uma escolha pelo controle?
4. **A TV precisa de mais portas e de uma assinatura que não vence. Autoriza, nesta ordem, antes do próximo dia de pista?**
   Conta Apple paga (sem ela o app para de abrir ~13/11). Conta própria do aparelho (sem ela a TV fica surda quando o anon
   fechar, item 6). Uma porta só de leitura para plano e gravações (sem ela o STINT não tem plano e não existe estudo de outro dia).
5. **A TV pode escrever no canal?** Você decidiu que o recibo do atraso sobe "junto com a tela nova da TV". Isso quebra "a TV
   só ouve", e o `cockpit-bubi-live` é produção. Opções: (a) a TV publica só esse evento do enlace, com trava própria;
   (b) o recibo sai por outra porta; (c) adiar. Recomendo (c) até a fonte estar consertada: não é isso que dá confiança ao box agora.

---

## Anexo — o que medi agora (06/11, Mac, sem nuvem, gravação real de 31/10)

- `ref-3110.mjs` (script de 03, rodado de novo por mim): melhor volta = V3, 157,341 s; descartes "1:- 2:- 3:- 4:-"; S da V4
  = 8,403 s; com a V4, a melhor passagem fica fora da melhor volta em 5 de 7 curvas; ideal das válidas = 155,172 s.
- `freadas-3110.mjs` (script de 03, rodado de novo por mim): voltas 162,586 · 158,672 · 157,341 · 177,037 s; no S, a V4
  "não freou"; pisadas sempre entre −21,7 e −89,2 m da linha de entrada; faixa da pisada: C01 23 · Reta Oposta 20,4 ·
  Placar 16,8 · Junção 13,1 · C2 11,7 · S 3,8 · Bruxa 2,8 m (inclui a V4).
- `critico/ideal-sem-v4.mjs` (meu): ideal com a V4 = 155,172 s, sem a V4 = 156,651 s; tempo escondido 2,169 contra 0,690 s;
  a maior diferença é o S, 0,818 s.
- Os três scripts ficam em
  `/private/tmp/claude-501/-Users-imac-Projetos-p1fast-worktrees-tv-box-aovivo/7d55a478-15ed-493d-a07e-6b42881776d3/scratchpad/`
  (somem com a sessão). Rodar: `node <script> web/command-box/fixtures/volta-sozinha-2026-10-31/sessao-2026-10-31T14-19-34-408.json.gz`
  a partir da worktree.
