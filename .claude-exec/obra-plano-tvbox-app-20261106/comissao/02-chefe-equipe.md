# Comissão TV Box — olhar do CHEFE DE EQUIPE / ESTRATEGISTA (02) · 06/11/2026

Caminhos relativos à worktree `/Users/imac/Projetos/p1fast-worktrees/tv-box-aovivo`, salvo indicação. Toda citação foi
aberta nesta rodada. Onde digo "estimativa", é conta minha, não medição.

---

## 1. Leitura do meu olhar

Quem decide no box não olha a velocidade do carro. Ele quer saber cinco coisas, nesta ordem:
1. Posso confiar no que a tela mostra agora? Se o dado está atrasado e a TV não avisa, toda decisão sai errada.
2. O ritmo está melhorando, estável ou caindo? Não basta a última volta: importa a direção das últimas voltas.
3. Onde estamos no plano do stint e quando o carro entra no box.
4. Onde está o tempo que falta, e qual UMA coisa eu digo ao piloto na próxima passagem.
5. Quando o carro para: como foi a saída e qual é a missão da próxima.
No estudo, a pergunta muda para "qual saída foi melhor, onde, e por quê", comparando saídas (e pilotos, quando houver
a fonte). A referência é o pit wall de F1/WEC: torre de tempos, minissetores coloridos, Δ ao vivo, janela de box.
Traduzido para uma TV de 32" a 3 metros, isso significa poucos números, muito grandes, e cor com significado fixo.

---

## 2. Temas da corrida, por importância

| # | Tema | A pergunta que ele responde |
|---|---|---|
| 1 | Confiança no dado | "Posso acreditar no que estou vendo agora?" |
| 2 | Ritmo e tendência | "Estamos ficando mais rápidos, estáveis ou caindo?" |
| 3 | Plano do stint e box | "Em que volta do plano estamos, e quando o carro entra?" |
| 4 | Onde está o tempo | "Em que curva está o tempo que falta, e o que digo ao piloto?" |
| 5 | Constância | "O piloto repete o que faz, volta a volta?" |
| 6 | Desgaste (pneu/carro) | "O carro está perdendo aderência ao longo da saída?" |
| 7 | Resumo da saída | "Como foi essa saída em 10 segundos, e qual a missão da próxima?" |
| 8 | O dia e a comparação | "Qual saída (ou piloto, ou acerto) foi melhor, e onde?" |

O tema 1 não vira uma visão própria: vira uma FAIXA FIXA presente em todas as visões (abaixo).

---

## 3. Visões propostas (6) + a faixa fixa de confiança

### 0. FAIXA DE CONFIANÇA (fixa, no topo de todas as visões; não é visão)
- **Para quem:** todos. **Pergunta em 2 s:** "o que estou vendo é ao vivo e vale?"
- **Desenho:** linha fina no topo (estimativa: ~60 pt de altura, nunca o maior elemento). Da esquerda para a direita:
  selo do sinal, satélites, estado do G, desde quando há histórico, modo (AO VIVO ou REPLAY dd/mm hh:mm), estado do plano.
- **O que se move:** o selo pulsa devagar em AO VIVO; troca de cor e de texto na hora em que o sinal muda.
- **Dados e fonte:**
  - Selo AO VIVO / ATRASADO X s / GPS SEM POSIÇÃO / SEM SINAL HÁ X / AGUARDANDO O CARRO / SEM CONEXÃO —
    `web/command-box/cerebro/cerebro-tv-sinal.js:77-103` (códigos em :84, :87, :90, :92, :100, :102); satélites :80;
    atraso pelo carimbo do RaceBox :61-67. Limite honesto já escrito na casa: TV aberta no meio de uma fila mostra
    atraso menor do que é (:15-16).
  - G valendo ou não ("G VALENDO" × "G SEM ZERO DO BOX") — `web/command-box/cerebro/cerebro-gps-tv.js:443` (`agora.zeroOk`).
    Consequência dita na tela: sem zero do box, freada e trail ficam "—" (`web/command-box/cerebro/cerebro-tv-blocos-gps.js:73`).
  - "Histórico desde HH:MM" — FONTE NÃO EXISTE no pacote. Precisa o cérebro expor o carimbo do 1º ponto aceito (a TV
    reiniciada perde tudo antes disso; ver risco 2).
  - Estado do plano: "plano de hoje" / "último plano, de dd/mm" / "sem plano" — `cerebro-tv-blocos-gps.js:240-254`
    (`planoDoStint`, :242 sem plano, :249 plano de outro dia). Leitura do plano: `web/cockpit/treino-stint.js:115-143`.
  - Motor (FuelTech FT470): não aparece slot nenhum até a leitura existir. Acende sozinho quando o dado chegar.
- **Ao vivo × replay:** igual nos dois; no replay o modo vira "REPLAY dd/mm hh:mm · volta N" e o selo ao vivo fica
  pequeno no canto, para o box saber se o carro entrou na pista enquanto alguém estuda.

### V1. RITMO (o muro de box) — visão padrão com o carro na pista
- **Para quem:** chefe de equipe e engenheiro. **Pergunta em 2 s:** "estamos andando no ritmo, melhorando ou caindo,
  e onde estamos no plano?"
- **Desenho (do maior ao menor):**
  1. **Δ ao vivo** da volta em curso contra a melhor volta válida, enorme, verde (na frente) ou vermelho (atrás).
     É o número que o pit wall olha primeiro.
  2. **Última volta** (tempo, mono, grande) e a diferença dela para a melhor válida.
  3. **Escada de voltas do stint:** uma coluna por volta do PLANO (não por volta feita). Altura = tempo (mais rápida =
     mais alta). Melhor válida em ouro; volta descartada pelo cérebro (aquecimento, resfriamento, parada) em cinza com a
     palavra; coluna da volta em curso crescendo ao vivo; voltas futuras vazias com o rótulo do plano (1ª AQUECE,
     última RESFRIA, BOX na volta de parada — regra da memória `feedback_barra_stint_reflete_planejamento.md`). Uma linha
     fina de tendência atravessa as válidas.
  4. **Fita de trechos da volta em curso** (o "minissetor" da F1): cada trecho da metodologia acende quando o carro sai
     dele — ouro = melhor da sessão naquele trecho, verde = melhor que a última, âmbar = pior.
  5. Pequeno, à direita: volta ideal pelos trechos, "tempo escondido" (melhor válida − ideal), consistência, "BOX EM 2 VOLTAS".
- **O que se move:** o Δ ao vivo muda a cada décimo; a coluna da volta em curso cresce; os trechos acendem um a um;
  ao fechar a volta, a coluna "assenta" na altura do tempo real e a linha de tendência se redesenha. Nada fica parado
  enquanto o carro anda.
- **Dados e fonte:**
  - Δ ao vivo por posição × melhor válida — `cerebro-tv-blocos-gps.js:367-371` e :379 (`faixa.deltaAgoraS`).
  - Última, melhor, voltas feitas, média, total, ideal — `cerebro-tv-blocos-gps.js:273-285` (stint).
    ATENÇÃO: `mediaS` (:281) usa TODAS as voltas, inclusive aquecimento e box — infla a média. Precisa versão só com válidas.
  - Lista das voltas com descarte — `cerebro-gps-tv.js:258` (marca) e `cerebro-tv-blocos-gps.js:277-278`.
  - Volta em curso e decorrido — `cerebro-gps-tv.js:480`.
  - Plano: voltas, paradas, feitas, faltam, próxima parada em N voltas — `cerebro-tv-blocos-gps.js:240-254` (:251-253).
    Rótulos AQUECE/RESFRIA: a regra só existe em `calcStintBar` no ramo `claude/fase2-ia-temperatura`
    (`web/command-box/cerebro/cerebro-painel.js:190` daquele ramo); NÃO está nesta worktree. Precisa entrar em
    `planoDoStint` para a TV não decidir rótulo.
  - Tempo de cada trecho já feito nesta volta — `cerebro-gps-tv.js:472-478`; melhor de cada trecho entre válidas — :498;
    trechos da última válida — :522. A cor (ouro/verde/âmbar) precisa sair pronta do cérebro: hoje só existe para CURVAS
    no quadro (`cerebro-tv-blocos-gps.js:401` e :419-427). Para as retas: FONTE NÃO EXISTE (conta pequena no cérebro).
  - Ideal pelos trechos (válidas) — `cerebro-gps-tv.js:504-505`; consistência — `cerebro-gps-tv.js:124-137`.
    ATENÇÃO: a consistência é chamada com todas as voltas (`cerebro-gps-tv.js:537`), inclusive as descartadas.
  - **Tendência (melhorando / estável / caindo, em s por volta):** FONTE NÃO EXISTE. Proposta de conta nova no cérebro:
    média das 3 últimas válidas menos média das 3 anteriores, só com 4+ válidas; "estável" abaixo de 0,1 s, o mesmo
    limiar de "perto" que o cérebro já usa (`cerebro-tv-blocos-gps.js:219`). Sem seta (sem ícone): palavra + cor + a linha.
  - **Previsão da volta em curso** (melhor + Δ ao vivo): FONTE NÃO EXISTE como conta; seria ESTIMATIVA e tem de nascer
    no cérebro, marcada como estimativa.
  - **Meta de tempo do plano:** FONTE NÃO EXISTE. O plano gravado não tem tempo-alvo
    (`ios/p1fast-core/Sources/P1FastCore/PlanoStint.swift:35-56`). O padrão 1:32 de `web/command-box/cerebro/cerebro-painel.js:59`
    não serve: a melhor volta real de 31/10 foi 157,341 s (2:37,3) e a ideal 154,942 s
    (`/Users/imac/Projetos/P1 Fast/.claude-exec/arquitetura-dado-20261031/FICHA.md:173`).
    O `calcRitmo` dessa casa (:112-133) também não serve à TV: é alimentado pelo evento `volta` (:69-76), que o app não
    ouve (`ios/p1fast-tv/Sources/CanalAoVivo.swift:62` só assina `gps`).
- **Ao vivo:** como descrito. **Replay:** a mesma visão, com a escada até o instante do replay (o cérebro é reconstruído
  pelo replay, `web/command-box/cerebro/cerebro-replay.js:11-12`); a coluna em curso cresce na velocidade do replay.
  Mesma visão nos dois modos de propósito: quem estuda reconhece a tela da corrida.
- **Troca automática:** é a visão para onde a TV volta quando o carro anda na pista. Ao fechar volta, NÃO troca de
  visão: um cartão com número, tempo e Δ da volta (formato de exemplo, sem valor real: "VOLTA n · m:ss,s · ±d,d")
  aparece ~6 s dentro da própria visão (estimativa de duração).

### V2. ONDE ESTÁ O TEMPO (curvas + a frase para o piloto)
- **Para quem:** chefe e engenheiro; é a visão de "o que eu falo para ele". **Pergunta em 2 s:** "em que curva ele está
  deixando tempo, e qual UMA coisa digo na próxima passagem?"
- **Desenho:** à esquerda, o mapa grande com cada curva desenhada como um arco grosso, colorido pela perda da última
  volta válida contra a melhor (número ao lado do arco); o carro andando. À direita, as curvas em barras horizontais,
  maior perda no topo. Embaixo, uma faixa larga com UMA frase em letra grande, no formato do cérebro:
  "<curva>: perdeu X s — freou N m mais cedo" (formato da frase do cérebro, `cerebro-tv-blocos-gps.js:465`; valores
  ilustrativos não entram na tela). No canto: o foco do plano do dia, quando houver.
- **O que se move:** o carro no mapa; quando o carro sai de uma curva, o arco e a barra daquela curva trocam para "esta
  volta" e o valor antigo some em fantasma; a curva em que o carro está pisca de leve com o progresso dentro dela.
- **Dados e fonte:**
  - Por curva: melhor × última × diferença em entrada, freada, mínima, saída, tempo — `cerebro-tv-blocos-gps.js:391-478`
    (diferença :419-427; passagem ao vivo da curva em curso :404-409; progresso :428-447).
  - "Onde mais perdeu" + motivo medido + frase — `cerebro-tv-blocos-gps.js:454-468` (frase :465); motivos (mínima, saída,
    freada) — :224-234.
  - Coach (outra frase) — `cerebro-tv-blocos-gps.js:340-354`. ATENÇÃO: o coach compara com o MELHOR DE CADA TRECHO entre
    as válidas (`cerebro-gps-tv.js:498-502`), e o quadro compara com a MELHOR VOLTA (`cerebro-tv-blocos-gps.js:395`, :455).
    As duas podem apontar curvas diferentes na mesma tela. Esta visão deve usar UMA só (recomendo a do quadro, que bate
    com os números do mapa). Decisão de comissão, não do dono.
  - Ideal pelos trechos e melhor — `cerebro-tv-blocos-gps.js:473`, :475.
  - Foco do plano — `cerebro-tv-blocos-gps.js:247` (`foco`).
  - "Não dar meta nova nas 2 últimas voltas antes do box" (para a TV não contradizer o cockpit): a regra existe em
    `web/cockpit/treino-stint.js:171-178`, mas presa na classe do treino (que exige foco válido, :151-153). FONTE PARCIAL:
    precisa sair como função pura no cérebro. Na tela, viraria "CONSOLIDAR — SEM META NOVA".
  - Canal da mensagem (rádio, placa): NÃO ENCONTREI no projeto qual a equipe usa. A TV só mostra a frase.
- **Ao vivo:** como acima. **Replay:** a mesma visão; selecionar uma curva no controle liga o loop daquela curva
  (`cerebro-replay.js:241-245`), o carro repete a curva e as barras mostram aquela volta.
- **Troca automática:** não recomendo. É a visão que o chefe escolhe quando vai falar com o piloto.

### V3. CONSTÂNCIA E DESGASTE
- **Para quem:** chefe (decide se troca pneu, se chama antes) e engenheiro. **Pergunta em 2 s:** "ele repete o que faz,
  e o carro está caindo ao longo da saída?"
- **Desenho:** grade de pequenos gráficos, um por curva da metodologia (curva de pé embaixo não entra,
  `web/command-box/cerebro/trechos-volta.js:10` e :44). Em cada célula: a mínima de cada volta (pontos ligados) e, por
  baixo, a faixa do ponto de freada (de quem pisou mais cedo a mais tarde, em metros). Uma linha no topo da tela: tempo das
  válidas com a tendência e o G lateral máximo de cada volta. Célula com queda seguida acende em âmbar, com a palavra
  "PROVÁVEL" — nunca "pneu acabou".
- **O que se move:** a cada volta fechada, um ponto novo entra em todas as células ao mesmo tempo (animação curta); a
  faixa do ponto de freada estica ou encolhe; as células que caem acendem. Entre voltas, só a célula da curva em que o
  carro está fica marcada.
- **Dados e fonte:**
  - Mínima por curva, volta a volta — `cerebro-gps-tv.js:271` (`v.trechos[i].kmhMin`). Existe por volta; a série e a
    tendência por curva: FONTE NÃO EXISTE (conta nova no cérebro).
  - Ponto de freada por volta e faixa — `web/command-box/cerebro/cerebro-freadas.js:78` (onde pisou) e :132-137
    (consistência, `faixaM`). Já chega ao app hoje (`ios/p1fast-tv/tools/entrada-cerebro.js:87`).
  - Desvio, amplitude, volta mais fora — `cerebro-gps-tv.js:124-137` (com a ressalva das descartadas, :537).
  - G lateral máximo da VOLTA — `cerebro-gps-tv.js:255` (`picosG`, conta em :140-147; só com zero do box, :433-434).
  - **Pneu caindo** (ideia 3 de 31/10, definida como "G lateral máx. por curva volta a volta",
    `/Users/imac/Projetos/P1 Fast/.claude-exec/arquitetura-dado-20261031/FICHA.md:186`): por CURVA, FONTE NÃO EXISTE.
    O G lateral de cada ponto já está guardado no perfil da volta (`cerebro-gps-tv.js:376-378`, campo `ga`); falta a conta
    no cérebro (máximo de `ga` no recorte da curva, volta a volta, e a queda contra as primeiras válidas). Não há sensor
    de pneu: é sinal indireto e mistura pneu, piloto cansado e pista. Por isso "PROVÁVEL" e sem alarme até o dono decidir
    o limite (risco 4). O cérebro hoje tem a regra "sem regra de corte: quem julga é a equipe" (`cerebro-gps-tv.js:27-28`).
- **Ao vivo:** como acima. **Replay:** a mesma grade; ao andar volta a volta no controle, as células mostram até a volta
  escolhida, e a curva escolhida abre o gráfico grande de freada da aba que já existe (`ios/p1fast-tv/Sources/TelaFreadas.swift`).
- **Troca automática:** não. O chefe vem aqui de propósito.

### V4. RAIO-X DA SAÍDA (resumo automático quando o carro para)
- **Para quem:** todos no box, incluindo o piloto quando desce do carro. **Pergunta em 2 s:** "como foi essa saída, e qual
  a missão da próxima?" É a ideia 1 de 31/10 ("página da volta roda sozinha após cada saída") levada para a TV.
- **Desenho:** três números enormes em linha: MELHOR VOLTA · VOLTA IDEAL · TEMPO ESCONDIDO (melhor − ideal). Abaixo, as
  3 curvas onde a melhor perdeu para a ideal, em barras. Destaque final: "MISSÃO DA PRÓXIMA SAÍDA: <uma curva>" (a de maior
  perda). À direita, a escada da saída congelada (V1) e a consistência da saída.
- **O que se move:** a melhor volta da saída roda sozinha no mapa, em loop a 2×, com o tempo correndo; quando o carro
  passa por uma das 3 curvas da lista, ela acende na lista. A TV não fica parada enquanto a equipe conversa.
- **Dados e fonte:**
  - Parada no box (carro abaixo de 5 km/h por 20 s) — a conta existe em `cerebro-gps-tv.js:296-307` (limites :79-80),
    mas o estado "parado desde" NÃO sai no pacote. FONTE PARCIAL: expor no snapshot.
  - Resumo da saída: melhor, ideal, ganho, as 3 perdas da melhor para a ideal — existe em `resumoDoDia`,
    ramo `claude/volta-sozinha-20261031`, `web/command-box/cerebro/volta-sozinha.js:202-258` (ideal :240, perdas :241-246,
    ganho :253). NÃO está nesta worktree nem no pacote do app. Nesta worktree, o mais próximo: ideal das válidas
    (`cerebro-gps-tv.js:504-505`) e perdas da última válida (`cerebro-gps-tv.js:499-502`).
  - Separar "esta saída" das anteriores no mesmo dia: FONTE PARCIAL — o cérebro marca a 1ª volta depois de uma parada
    como `aquecimento` (`cerebro-gps-tv.js:258`, :302), mas não entrega a lista de saídas. Conta nova pequena no cérebro.
  - Missão da próxima saída = uma curva (`/Users/imac/Projetos/P1 Fast/.claude-exec/arquitetura-dado-20261031/FICHA.md:183-184`):
    é o 1º item das perdas acima; nada novo a calcular.
  - Loop da melhor volta: motor do replay (`cerebro-replay.js:89`, abre na volta com loop :263), alimentado pelos pontos
    que o app já guarda em memória (`ios/p1fast-tv/tools/entrada-cerebro.js:43`, :121). Não depende do arquivo da nuvem.
- **Ao vivo:** entra sozinha. **Replay:** ao escolher uma saída no estudo, esta é a capa da saída (e de lá se desce para
  a volta e o trecho).
- **Troca automática:** SIM. Entra quando o carro fica parado 20 s depois de pelo menos 1 volta fechada; sai quando o
  carro volta a andar (vai para V1).

### V5. O DIA (box, entre sessões, antes da 1ª saída) — a TV nunca fica morta
- **Para quem:** todos; é o que a TV mostra quando não há carro na pista. **Pergunta em 2 s:** "como está o dia, o carro
  está pronto para sair, e qual é o plano?"
- **Desenho:** faixa do dia como linha do tempo, uma caixa por saída (voltas, melhor, ideal). No centro, "PRONTO PARA
  SAIR": GPS com posição e satélites, G com zero do box, canal ao vivo — cada item com o estado real (é o selo honesto
  expandido; o box libera o carro sabendo que o dado vai chegar). À direita, o plano de hoje (voltas, paradas, foco, pneu)
  ou "último plano, de dd/mm".
- **O que se move:** a melhor volta do dia roda no mapa, em loop; a cada ~60 s (estimativa) o destaque passa da melhor
  volta para a curva com mais tempo escondido e depois para a constância. Os itens do "pronto para sair" mudam na hora em
  que o sinal muda.
- **Dados e fonte:**
  - Saídas do dia: `resumoDoDia` (ramo `claude/volta-sozinha-20261031`, `volta-sozinha.js:202-258`) sobre as gravações
    do dia; lista de gravações — `web/cockpit/arquivo-sessoes.js:30-42`. Na TV, depende da porta de leitura (risco 1).
    Só com o que está na memória do app desde que ligou: FONTE PARCIAL (lista de saídas, ver V4).
  - Pronto para sair: selo e satélites (`cerebro-tv-sinal.js:77-103`, :80); G com zero (`cerebro-gps-tv.js:443`);
    conexão (`ios/p1fast-tv/Sources/Cerebro.swift:130-133`). Câmera: FONTE NÃO EXISTE no tvOS (sem SDK de vídeo da Daily,
    `.claude-exec/obra-plano-tvbox-app-20261106/LEVANTAMENTOS.md:72`). Motor: FONTE NÃO EXISTE (FT470 não ligada).
  - Plano — `cerebro-tv-blocos-gps.js:240-254`; leitura `web/cockpit/treino-stint.js:115-143` (só leitura, a cada 60 s).
  - Loop da melhor volta: `cerebro-replay.js:89` + :263.
- **Ao vivo:** é o "estado de repouso" do modo ao vivo. **Replay:** não existe como tal; no estudo, o nível "dia" da
  navegação é esta mesma tela, sem o "pronto para sair".
- **Troca automática:** SIM. Entra quando não há ponto bom há mais de 10 min (estimativa; o selo já mede o tempo sem
  sinal, `cerebro-tv-sinal.js:82`) ou antes da 1ª volta do dia; sai quando o carro fecha a 1ª volta (vai para V1).

### V6. DUELO (só no estudo): saída × saída, e piloto × piloto quando houver fonte
- **Para quem:** chefe e piloto, depois da sessão. **Pergunta em 2 s:** "qual das duas foi mais rápida, e onde?"
- **Desenho:** duas voltas, A em ouro (referência) e B em laranja. No alto, a linha da diferença ao longo da volta (acima
  de zero = B atrás). No mapa, dois pontos andando juntos pela mesma posição da pista. Embaixo, os 3 trechos onde B
  ganhou e os 3 onde perdeu, em barras. Número final grande: diferença total.
- **O que se move:** os dois carros correm juntos no mapa; a linha da diferença se desenha conforme eles avançam; os
  trechos acendem quando os dois saem deles.
- **Dados e fonte:**
  - Comparação de 2 voltas pela posição na pista, diferença ponto a ponto, ganhou/perdeu por trecho, diferença final —
    `web/command-box/cerebro/cerebro-pagina-volta.js:198-244` (série :209, ganhou/perdeu :236-237, final :242).
  - Velocidade gravada conferida contra a distância (gravação antiga 3,6×) — `cerebro-pagina-volta.js:78-107`, aviso :179.
  - **Piloto × piloto:** FONTE NÃO EXISTE na TV. A gravação não diz quem pilotava (o envio carimba só carro, pista e time,
    `windows/cockpit/P1Fast.Cockpit.Upload/Program.cs:30-32`; a ficha de 31/10 já registra isso,
    `/Users/imac/Projetos/P1 Fast/.claude-exec/arquitetura-dado-20261031/FICHA.md:188`). O plano gravado tem `piloto`
    (`PlanoStint.swift:47`), mas `planoDoStint` não o repassa (`cerebro-tv-blocos-gps.js:246-248`). Até ligar isso, o duelo
    é saída × saída (manhã × tarde), que funciona hoje.
- **Ao vivo:** não existe (o "volta atual × melhor" ao vivo já é o Δ do V1). **Replay:** é onde ela vive.
- **Troca automática:** não.

---

## 4. Os dois modos

**Como a TV sabe que está AO VIVO:** pelo canal e pelo selo. Ao vivo = a porta única (`ios/p1fast-tv/Sources/CanalAoVivo.swift`)
entrega pontos e o selo diz AO VIVO. A TV nunca "acha" que está ao vivo por conta própria: o selo é a única fonte
(`cerebro-tv-sinal.js:77-103`).

**Como a TV sabe que está em REPLAY:** só porque alguém escolheu uma gravação no controle. Replay nunca começa sozinho e
nunca se mistura com o ao vivo: o modo aparece na faixa de confiança em ciano ("REPLAY 31/10 · 14h19 · volta 4") e o selo
ao vivo continua pequeno no canto.

**Como se entra no replay pelo controle (proposta):**
- Botão de voltar (Menu) a partir de qualquer visão ao vivo abre "ESTUDO": Dia → Saída → Volta → Trecho. Clicar desce um
  nível; voltar sobe um nível; no topo, voltar retorna ao ao vivo.
- Tocar/pausar = botão play (`cerebro-replay.js:209-211`); esquerda/direita = −5/+5 s (`cerebro-replay.js:25`, :212);
  deslizar para cima/baixo = velocidade 0,25× a 8× (`cerebro-replay.js:24`, :228-232); deslizar para os lados = trocar de
  visão; clique numa curva = loop da curva (:241-245); clique longo = loop da volta (:235-239); marcar A e B (:247-251).
- Volta anterior/próxima — `cerebro-replay.js:215-226`. Linha do tempo com marcas de volta e de curva no pé da tela, que
  some depois de alguns segundos parada (como a barra da web, `LEVANTAMENTOS.md:26`).
- Tudo isso só NAVEGA. Nenhum botão age sobre o carro, o piloto ou o plano.

**O que muda na tela:** as mesmas visões (V1 a V4) funcionam nos dois modos; no replay o "agora" é o instante do replay,
o carro é desenhado igual e a referência (melhor volta) continua em ouro. Enquanto o cérebro se reconstrói depois de um
pulo para trás, a tela mostra o quadro anterior e "reconstruindo 40%" (`cerebro-replay.js:176`), nunca um número pela
metade. V5 vira o nível "dia" da navegação; V6 só existe no replay.

**O que precisa existir para o replay funcionar no app:** a gravação vem do arquivo da nuvem (`web/cockpit/arquivo-sessoes.js`),
que o app hoje não lê; e o pacote do cérebro do app não inclui o replay nem os blocos (`ios/p1fast-tv/tools/entrada-cerebro.js:15-21`).
Vídeo no replay: depende do formato da gravação da Daily tocar no AVPlayer — a conferir pelo arquiteto tvOS; as visões
funcionam sem vídeo.

**Troca automática entre modos:** se o carro entra na pista ao vivo enquanto alguém estuda, aparece uma faixa "CARRO NA
PISTA AGORA". Proposta: voltar sozinho ao ao vivo se ninguém tocar no controle por 60 s (decisão do dono, risco 5).

**Regra geral de troca automática (minha recomendação):** a TV só troca de visão quando o ESTADO DO CARRO muda
(sem carro → na pista → parado no box), nunca por relógio, e nunca nos 60 s seguintes a um toque no controle.

| Estado do carro | Visão |
|---|---|
| Sem ponto bom há 10+ min, ou antes da 1ª volta do dia | V5 O DIA |
| Na pista, andando | V1 RITMO (ou a que alguém fixou) |
| Volta fechou | cartão de ~6 s dentro da visão atual (sem trocar) |
| Parado 20 s depois de 1+ volta | V4 RAIO-X DA SAÍDA |
| Voltou a andar | V1 RITMO |

---

## 5. O que fica de fora (do que já existe no navegador e no app atual)

- **Topo BAT · GPS · T4000 · 5G · RT · TEMP · ALT · HPa · REC · TIER** (`LEVANTAMENTOS.md:13`): na TV só os satélites são
  reais. Sai inteiro; vira a faixa de confiança, só com o que existe.
- **Velocidade gigante (180 pt)** do app atual (`ios/p1fast-tv/Sources/TelaTV.swift:80`): para quem decide no box, km/h ao
  vivo não muda decisão. Fica pequena no mapa; o espaço vai para o Δ ao vivo.
- **Abas no topo** (`ios/p1fast-tv/Sources/App/P1FastTVApp.swift:14-17`): a barra de abas do tvOS rouba altura e não se lê a
  3 m. Troca de visão por deslize, com o nome da visão aparecendo só durante a troca.
- **Δ acumulado contra a melhor da sessão** (`cerebro-tv-blocos-gps.js:287-291`): soma de diferenças não diz se está
  melhorando. Substituído pela tendência (V1).
- **Quadro de curvas em tabela** (5 medidas × 2 linhas por curva, `cerebro-tv-blocos-gps.js:391-478`): denso demais a 3 m.
  A conta fica; o desenho vira o arco no mapa e a barra por curva (V2).
- **Círculo de G ao vivo, pancadas, troca de marcha provável, traseira provável** (`cerebro-gps-tv.js:525-552`): são do
  engenheiro e do piloto, e dois deles estão marcados "provável" e "a conferir" (`cerebro-gps-tv.js:539`, :546). Fora do
  olhar do chefe.
- **Barra fixa de 12 blocos / barra do stint de demonstração:** vira a escada de voltas ligada ao plano (V1).
- **Vista Engenheiro (FAKE_LAPS), Engenharia Lambda / PAce / Motor / Saúde do Carro** (`LEVANTAMENTOS.md:8-9`): fictícias
  ou sem sensor. Fora até a FuelTech ligar; quando ligar, a visão de motor nasce sozinha (ordem do dono E1–E5 de 06/11,
  `LEVANTAMENTOS.md:51-52`).
- **Vídeo ao vivo da Daily:** sem SDK no tvOS (`LEVANTAMENTOS.md:72`). Fora do ao vivo; no replay, quando o formato for provado.
- **Meta 1:32 e ritmo do `cerebro-painel.js`** (:59, :112-133): número fora da realidade da pista atual e alimentado por um
  evento que o app não ouve. Fora.

---

## 6. Riscos e dúvidas que só o dono decide (5)

1. **A porta única precisa ler mais que o canal.** O plano do stint (`web/cockpit/treino-stint.js:122-125`) e o arquivo
   das gravações (`web/cockpit/arquivo-sessoes.js`) são leituras na nuvem; a regra de hoje é "na Apple TV só `CanalAoVivo.swift`
   conecta". Opções: (a) a mesma porta ganha duas leituras só de leitura (plano e arquivo), com a trava estendida; (b) o
   plano viaja no canal ao vivo, publicado pelo notebook. Recomendo (a): um arquivo só, três funções só de leitura,
   catraca cobrindo as três. Sem isso, V1 fica sem plano, e o replay, V5 e V6 não existem no app.
2. **TV reiniciada no meio do treino perde as voltas anteriores.** O canal leva só os últimos ~10 s
   (`docs/CONTRATO_DADOS.md:52`) e a gravação só sobe no fim da sessão (`docs/CONTRATO_DADOS.md:147`). Hoje, se a Apple TV
   reiniciar às 15h, a escada, a melhor volta e o raio-x recomeçam do zero. Opções: aceitar e mostrar "histórico desde
   HH:MM" (já proposto na faixa); ou pedir ao notebook que suba a gravação em pedaços durante a sessão. Recomendo aceitar
   agora com o aviso e pôr o envio em pedaços na fila.
3. **Contra qual "melhor" o box mede.** Melhor da saída, melhor do dia ou melhor de sempre (contradição aberta 6,
   `LEVANTAMENTOS.md:57-58`). Recomendo: no ao vivo, melhor VÁLIDA do dia; "de sempre" só no estudo, quando a nuvem servir
   o histórico.
4. **Pneu caindo: aviso ou só tendência?** Não há sensor de pneu; o sinal indireto (G lateral e mínima por curva) mistura
   pneu, piloto e pista. A filosofia do cérebro é "sem regra de corte, quem julga é a equipe" (`cerebro-gps-tv.js:27-28`).
   Opções: só mostrar a tendência (minha recomendação para começar) ou acender "PROVÁVEL" acima de um limite que você define.
5. **Troca automática de visão e volta automática do replay.** Recomendo ligar as duas, com a trava de 60 s depois de
   qualquer toque no controle. Se você preferir que a TV só mude quando alguém mandar, V4 e V5 viram escolha manual.

---

## 7. Ordem de construção recomendada (cada passo entrega algo vivo na TV)

1. **Faixa de confiança + V1 RITMO sem plano.** Ligar os blocos que já existem (`cerebro-tv-blocos-gps.js`) na porta do
   app (`ios/p1fast-tv/tools/entrada-cerebro.js`, que hoje não os usa) e desenhar Δ ao vivo, última, escada das voltas feitas
   e fita das curvas. Contas novas pequenas no cérebro: tendência, média e consistência só com válidas, cor dos trechos de reta,
   "histórico desde". Entrega: a tela da corrida que o chefe usa.
2. **Porta de leitura (decisão 1) + plano na escada.** AQUECE / RESFRIA / BOX e "BOX EM N VOLTAS" vindos do plano, com a regra
   dos rótulos dentro de `planoDoStint`. Entrega: a escada passa a ser o plano.
3. **REPLAY DE ESTUDO sobre V1.** Pacote do app ganha o motor do replay (`cerebro-replay.js`); controle remoto navega
   dia → saída → volta. Entrega: os dois modos provados na mesma visão, logo no começo.
4. **V2 ONDE ESTÁ O TEMPO**, com uma referência só e a frase para o piloto; no replay, loop da curva. Entrega: "o que dizer".
5. **V4 RAIO-X DA SAÍDA e V5 O DIA**, com troca automática. Expor "parado desde" no pacote; trazer o resumo da saída
   (`volta-sozinha.js`, hoje em outro ramo) para o cérebro do app. Entrega: a TV nunca fica morta.
6. **V3 CONSTÂNCIA E DESGASTE e V6 DUELO.** Contas novas: mínima e G lateral por curva volta a volta. Duelo saída × saída já;
   piloto × piloto quando o piloto viajar na gravação.

Aviso para o arquiteto (não é decisão do dono): o app guarda todos os pontos do dia em memória e refaz a conta das freadas
do zero a cada volta (`ios/p1fast-tv/tools/entrada-cerebro.js:43`, :103, :121). Num dia inteiro isso pesa; V3 e V4 aumentam
essa carga. Medir antes do passo 5.
