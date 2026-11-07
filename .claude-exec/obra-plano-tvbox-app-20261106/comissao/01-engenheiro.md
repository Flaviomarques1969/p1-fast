# Comissão TV Box — 01 · ENGENHEIRO DE PISTA (06/11/2026)

Olhar: o engenheiro que acompanha a TV do box durante o treino ou a corrida e depois estuda a sessão.
Só leitura. Abri, antes de citar: BRIEFING, LEVANTAMENTOS, FICHA, `docs/ARQUITETURA_DEFINITIVA.md` §5/§7, `docs/CONTRATO_DADOS.md`,
o app (`ios/p1fast-tv/Sources/*.swift`, `tools/entrada-cerebro.js`, `project.yml`), o cérebro (`web/command-box/cerebro/*.js`),
`web/command-box/replay-tv.js`, `marcha-real.js`, `tipos-curva-brasilia.js`, `web/cockpit/cloud-bridge.js`, `arquivo-sessoes.js`,
`treino-stint.js`, as memórias de FuelTech, vídeo, trechos, frenagem (15/06), Vmin (19/06), dinamômetro, e o histórico de
painéis (`~/.claude-decisoes/perguntar-historico.jsonl`). Caminhos relativos à worktree. "gps-tv" = `web/command-box/cerebro/cerebro-gps-tv.js`;
"blocos" = `web/command-box/cerebro/cerebro-tv-blocos-gps.js`; "freadas" = `web/command-box/cerebro/cerebro-freadas.js`.

---

## 1. Leitura do meu olhar

- Num Celta aspirado, a volta se ganha em três lugares: onde o piloto pisa no freio, quanta velocidade ele leva pelo meio
  da curva e com que velocidade sai para a reta. Na minha leitura, a saída é a mais cara: o que se perde nela se perde na
  reta inteira.
- No AO VIVO o engenheiro responde de relance três perguntas: estamos ganhando ou perdendo da melhor volta; em qual curva
  foi; e o carro está inteiro (traseira, pancada, motor).
- No ESTUDO a pergunta vira "por quê": a passagem da última volta contra a da melhor, no mesmo ponto da pista — freada,
  mínima, saída — e o trecho repetido em câmera lenta.
- Quem decide um stint é a consistência: o piloto que repete o ponto de freada dentro de poucos metros anda mais que o
  que acerta uma vez e erra três.
- A TV não é planilha. Cada visão tem UM número que decide, grande; o resto pequeno. A referência é UMA só, sempre na mesma
  cor. Sem dado, a tela diz isso; nunca preenche.
- Referência de qualidade: as telas que todo engenheiro usa no MoTeC i2, no Pi Toolbox e no Atlas — diferença de tempo
  ao longo da volta ("time slip"), velocidade sobreposta, diagrama G-G, relatório por curva — traduzidas para 32" a 3 m:
  poucos canais, traços grossos, no máximo duas voltas por gráfico.

## 2. Temas da corrida (em ordem de importância)

| # | Tema | A pergunta que ele responde |
|---|---|---|
| 1 | Tempo contra a referência | Estamos ganhando ou perdendo da melhor volta agora, e quanto? |
| 2 | Onde se perde | Em qual curva a última volta deixou tempo, e por quê (freada, mínima ou saída)? |
| 3 | Freada | Ele pisa no mesmo lugar, com a mesma força, e solta do jeito certo? |
| 4 | Mínima e saída | Quanta velocidade ele leva pelo ápice e com quanto sai para a reta? |
| 5 | Ritmo e tendência do stint | Ele repete? O carro ou o pneu está caindo? Quantas voltas faltam? |
| 6 | Aderência | Ele usa o pneu inteiro e combina freio com curva (trail)? |
| 7 | Comportamento do carro | A traseira escapa? Onde o carro bate (zebra, buraco)? |
| 8 | Motor (FuelTech) | O motor entrega o mesmo de antes, com saúde e mistura certa? |

A **linha** (passar perto do ápice) entra como camada nas visões 1 e 3, não como tema próprio: cada ponto do GPS traz a
própria precisão (`accM`, gps-tv:316) e diferença de linha menor que ela é ruído.

## 3. Visões propostas (6)

**Comum a todas — uma linha fina no topo:** o selo honesto (AO VIVO / ATRASADO / SEM SINAL…, `cerebro-tv-sinal.js:77-103`) e
a saúde dos sinais, cada um acendendo SOZINHO quando o dado aparece: satélites (`sats`, já no quadro do app,
`entrada-cerebro.js:61`), G com zero do box (`agora.zeroOk`, gps-tv:443), giro (`traseira.temGiro`, gps-tv:547), motor
(chegada do evento `sample` — FONTE NÃO EXISTE no app, ver V6). Sinal perdido: nenhum número zera; tudo congela apagado, o
carro fica cinza (como hoje, `TelaTV.swift:207-211`) e o selo diz há quanto tempo.

**Achado que vale para as visões 1 a 5:** quase tudo já é calculado por `cerebro-tv-blocos-gps.js`, mas a porta do app
(`P1TV`) não importa essa casa (`entrada-cerebro.js:15-21`) e só entrega `quadro()` e `freadas()` (`entrada-cerebro.js:55-107`).
O trabalho é LIGAR a porta, não inventar conta. Nas tabelas: **EXISTE** = a casa calcula e o app já recebe;
**FALTA LIGAR** = a casa calcula, a porta não entrega; **FONTE NÃO EXISTE** = precisa de conta nova no cérebro ou de sensor.

Cores (proposta, dentro do atelier): laranja = o carro / a volta tocada; ciano = a referência (o fantasma) em TODAS as
visões; ouro só para destaque de recorde. Hoje o app pinta a referência em ouro na aba Freadas (`TelaFreadas.swift:9,17`)
e o "MELHOR" em ouro (`TelaTV.swift:89`) — unificar.

---

### V1 — DELTA (tempo contra a melhor volta) · a tela de casa do AO VIVO

- **Para quem:** todo o box.
- **Pergunta em 2 s, a 3 m:** "Está ganhando ou perdendo da melhor volta, agora?"
- **Desenho (hierarquia):**
  - GRANDE (terço direito, a maior fonte da tela): o Δ de agora, `−0,00` verde ou `+0,00` vermelho, em mono. Embaixo,
    pequeno: "contra a volta N · m:ss,sss".
  - MEIO (metade esquerda): o mapa girado como a equipe conhece (`entrada-cerebro.js:26-31`); o carro em laranja e o
    **fantasma** em ciano (onde a melhor volta estava neste mesmo segundo); o rastro da volta pintado pela FASE (freia /
    acelera / rola), não pela velocidade; entre os dois, "fantasma X m à frente".
  - FAIXA no pé (largura total): a volta inteira em linha — velocidade da volta atual (laranja) sobre a da melhor (ciano),
    as freadas de cada uma marcadas, e por cima a linha do Δ subindo e descendo ao longo da volta (o "time slip"). As 7
    curvas no eixo; a curva em que o carro está, acesa.
  - PEQUENO (topo): volta N e tempo correndo, última, melhor válida, ideal pelos trechos.
- **O que se move:** carro e fantasma no mapa; o Δ grande várias vezes por segundo; a faixa se desenha atrás do cursor; a
  curva da vez acende; na chegada a volta fecha (tempo e Δ final em destaque por um instante) e a faixa recomeça.

| Número | Fonte | Estado |
|---|---|---|
| Δ de agora (s) | `faixa.deltaAgoraS` — blocos:367-371 | FALTA LIGAR |
| Linha do Δ ao longo da volta | `faixa.delta` (200 casas) — blocos:368-370; `FAIXA_BINS` blocos:48 | FALTA LIGAR |
| Velocidade por posição, atual × melhor | `faixa.atual/melhor.kmh` — blocos:376-377 (`casasDaVolta` 205-217) | FALTA LIGAR |
| Freadas na faixa (pela velocidade do GPS) | `zonasDeFreada` — blocos:173-202 | FALTA LIGAR |
| Cursor e curvas no eixo | blocos:378, 380 | FALTA LIGAR |
| Rastro pela fase | `mapa.volta[].fase` — gps-tv:420-427 (`faseDe` 96-99) | FALTA LIGAR: a porta joga a fase fora (`entrada-cerebro.js:71`) e o app pinta por km/h (`TelaTV.swift:192-203`). A fase nova (G + velocidade do GPS na faixa do meio) está no ramo `claude/acelerar-rolar-20261106` (gps-tv daquele ramo :111-117), fora desta branch |
| Carro (x, y) | `agora.x/y` — gps-tv:443-445 | EXISTE (`entrada-cerebro.js:63`) |
| Fantasma (x, y no mesmo segundo) | — | FONTE NÃO EXISTE — o dado existe (perfil da melhor volta com t, x, y, d: gps-tv:376-378, guardado em 277); precisa de uma conta pequena no cérebro (`fantasmaEm(perfil, decorridoS)`) |
| Distância até o fantasma (m) | — | FONTE NÃO EXISTE — mesma conta, pela distância andada `d` do perfil (gps-tv:374-376) |
| Volta e tempo correndo | `voltaAtual.n/decorridoS` — gps-tv:480 | EXISTE (`entrada-cerebro.js:65`) |
| Última | `ultimaVolta.tempoS` — gps-tv:514 | EXISTE (`entrada-cerebro.js:66`) |
| Melhor VÁLIDA | `melhorV` — blocos:305-307; `quadro.melhor` blocos:473 | FALTA LIGAR. Hoje o app mostra a melhor de TODAS as voltas (`entrada-cerebro.js:67` ← gps-tv:458-459), inclusive aquecimento e volta com box. O número MELHOR tem de ser a mesma volta do fantasma |
| Ideal pelos trechos | `trechos.validas.voltaIdealS` — gps-tv:504-505 | FALTA LIGAR |

- **AO VIVO:** fantasma = a melhor volta válida da sessão. Antes da primeira volta válida (a 1ª depois do box é
  aquecimento, gps-tv:258), a tela diz "referência: aguardando a 1ª volta válida" e mostra só tempo correndo e velocidade.
- **ESTUDO:** a mesma visão, com outro relógio. Laranja = a volta que você escolheu; ciano = a referência (padrão: a
  melhor válida; o controle troca por qualquer outra volta — a diferença entre duas voltas no mesmo ponto da pista já
  existe em `compararVoltas`, `cerebro-pagina-volta.js:198-244`). A faixa aparece inteira; o cursor anda com o replay.
  Por que igual: a equipe aprende a ler UMA tela; no estudo só ganha o controle do tempo.
- **Troca automática:** é a tela de casa. Volta sozinha para ela depois do resumo da volta (V2) e quando o carro sai do box (V5).

---

### V2 — CURVAS (onde a volta ganhou e perdeu)

- **Para quem:** engenheiro e chefe de equipe — é a conversa com o piloto no rádio e na volta ao box.
- **Pergunta em 2 s:** "Em qual curva a última volta perdeu, e por quê?"
- **Desenho:**
  - GRANDE (topo): a frase da maior perda, no formato que o cérebro já monta: «CURVA X: perdeu 0,00 s — mínima N km/h
    abaixo da sua melhor».
  - MEIO: 7 linhas, uma por curva, na ordem da volta (CURVA 01, CURVA 2, JUNÇÃO, BRUXA, RETA OPOSTA, PLACAR, "S" —
    `tipos-curva-brasilia.js:16-25`; a VITÓRIA é pé embaixo e vira reta, `trechos-volta.js:44`). Em cada linha, uma barra
    que cresce para a esquerda (ganhou) ou para a direita (perdeu) com o Δ em segundos; ao lado, pequenos: entrada, freada
    (m), mínima, saída — última × melhor e a diferença. A linha da maior perda ganha moldura.
  - PEQUENO (pé): soma das diferenças e ideal pelos trechos.
- **O que se move:** a linha da curva em que o carro está acende e se enche da entrada para a saída, com a trilha freia /
  acelera; a entrada aparece no instante em que o carro cruza a linha e a mínima vai baixando ao vivo; na saída, a barra do
  Δ cresce até o valor final. Curvas já feitas nesta volta ficam fortes; as que ainda vêm mostram a volta anterior, apagadas.

| Número | Fonte | Estado |
|---|---|---|
| Frase e motivo da maior perda | `quadro.perda` — blocos:454-468; motivo único `motivosDaPerda` blocos:224-234 | FALTA LIGAR |
| Por curva: melhor × última × diferença (entrada, freada m, mínima, saída, tempo) | `quadro.curvas[]` — blocos:396-449 | FALTA LIGAR. Freada só com G medido e zero do box (blocos:73, 396) |
| Passagem ao vivo (entrada e mínima até agora) | blocos:404-411 ← `voltaAtual.trechoAgora` gps-tv:485-486 | FALTA LIGAR. Ao vivo só se mostra diferença da entrada e da freada (blocos:422-425) — regra boa, manter |
| Progresso e trilha da curva em curso | blocos:428-447 | FALTA LIGAR |
| Soma das diferenças; ideal pelos trechos | blocos:426, 476; blocos:475 | FALTA LIGAR |

- **AO VIVO:** como acima.
- **ESTUDO:** a mesma tabela para a volta escolhida. Escolher uma linha e apertar = o replay pula para aquela curva e a
  repete em loop (`loopTrecho`, `cerebro-replay.js:241-245`; carimbo da curva em `indexarSessao` :71-74). É o caminho mais
  curto para "mostra a Junção da volta 9".
- **Troca automática (recomendo):** quando a volta fecha (o número de voltas muda), V2 aparece por cerca de 8 s com a volta
  que acabou e devolve para V1. Não aparece em volta de aquecimento, resfriamento ou com box (`descarte`, gps-tv:258, 306):
  o quadro só compara voltas válidas (blocos:305-306), então o resumo repetiria uma volta antiga.

---

### V3 — FREADA (a curva da vez em detalhe)

- **Para quem:** engenheiro; no estudo, também o piloto.
- **Pergunta em 2 s:** "Nesta curva, ele pisou no mesmo lugar e com a mesma força da melhor?"
- **Desenho:**
  - GRANDE: a pisada contra a referência — "PISOU X m MAIS CEDO" / "NO PONTO" / "X m MAIS TARDE".
  - MEIO-ESQUERDA: zoom da curva com linha de entrada, ápice e saída do cadastro; um ponto por volta onde ele pisou (a
    referência em ciano, a última em laranja, as outras apagadas) — a nuvem de pontos mostra a consistência sem número;
    a trilha da freada da última volta pintada pela força do G.
  - MEIO-DIREITA: G × distância da linha de entrada (última × referência): o vale da freada, o pico, o freio que sobra na
    mínima (trail), onde soltou, onde voltou a acelerar. Embaixo, km/h × distância com a mínima marcada.
  - PEQUENO: pico de G (última × ref.), distância freando, km/h perdidos, G médio, trail sim/não, soltou "progressivo" /
    "de uma vez", faixa da pisada entre as voltas (mais cedo – mais tarde, m), distância ao ápice.
- **O que se move:** ao vivo, a visão segue sozinha a curva da vez (a atual; na reta, a próxima — blocos:293-301). Na zona
  de freada, a curva de G se desenha em tempo real por cima da referência; a pisada nasce como ponto novo no zoom e o
  número grande se fixa. Saindo da curva, os números fecham e a visão desliza para a próxima.

| Número | Fonte | Estado |
|---|---|---|
| Pisou (m da linha de entrada; negativo = antes) | `medirFrenagem.inicioFreadaM` — blocos:100 (2 pontos abaixo de −0,25 G, blocos:42, 77); ao vivo pelo recorte da volta em curso, blocos:410-411 | EXISTE no cérebro / FALTA LIGAR o ao vivo |
| Pisada × referência (m) | `vsRef.freouM` — freadas:125 | EXISTE (`entrada-cerebro.js:92`) |
| Pico de G, freio na mínima, trail, soltou e em quanto tempo, onde soltou, mínima (m e km/h), pico de aceleração | blocos:101-110 | FALTA LIGAR (curva da vez) |
| Distância freando, km/h perdidos, G médio | freadas:71-83 | EXISTE (`entrada-cerebro.js:91`) |
| Trilha da freada no mapa | freadas:73-75 | FALTA LIGAR — a porta corta (`entrada-cerebro.js:78`) |
| Faixa da pisada entre as voltas válidas | `consistencia` — freadas:132-137 | EXISTE (`faixaM`, `entrada-cerebro.js:87`) |
| Séries G × distância e km/h × distância | `serieDistancia` blocos:115-130; 80 pontos em freadas:54-58 | FALTA LIGAR — a porta corta (`entrada-cerebro.js:78`) |
| Distância ao ápice | `trechos[].apiceM` gps-tv:272; ao vivo `apiceAgoraM` gps-tv:482 | FALTA LIGAR |
| "Voltou a acelerar" | `retomadaM` — blocos:109, pelo G (> +0,08 G, blocos:44) | EXISTE, mas NÃO pode se chamar PAce: PAce é o sensor do acelerador × GPS, nunca pelo G (memória `p1-fast-trechos-metodologia-ordem-da-volta-2026-10-27.md:18-19`). Rótulo honesto: "voltou a acelerar (G)". PAce de verdade: FONTE NÃO EXISTE — precisa do TPS da FuelTech |
| Eficiência da freada ao longo do stint (metros freando para perder os mesmos km/h) | — | FONTE NÃO EXISTE — o dado existe por passagem (freadas:81-83); falta a conta de tendência no cérebro. É o "E1 freio" do painel de 06/11 (`perguntar-historico.jsonl:2910`) já possível com GPS + G |

- **"No ponto" precisa de UMA régua:** o desenho aprovado de 15/06 usa 3 m (memória `p1-fast-frenagem-command-box-redesenho-2026-06-15.md:22, 27`);
  o motivo da perda usa 5 m (blocos:231). Escolher uma só antes de pintar o número grande.
- **AO VIVO × ESTUDO:** mesma visão. No estudo ela fica parada na curva escolhida e mostra TODAS as voltas: para cima /
  para baixo no controle passa de volta em volta (cada uma acende no zoom e no gráfico); Play toca a curva em loop, 0,25×
  para ver a soltura do freio, e o vídeo do trecho quando houver.
- **Troca automática:** não troca de visão sozinha (pularia a cada poucos segundos); dentro dela, segue a curva da vez.
  Substitui a aba «Freadas» de hoje, que é uma tabela que só muda quando a volta fecha (`ModeloTV.swift:56-58`,
  `entrada-cerebro.js:99-107`).

---

### V4 — CARRO NO LIMITE (aderência e comportamento)

- **Para quem:** engenheiro (acerto do carro); muito usada no estudo.
- **Pergunta em 2 s:** "Quanto pneu ele está usando — e o carro está se comportando?"
- **Desenho:**
  - GRANDE (esquerda): diagrama G-G (freio para baixo, aceleração para cima, lateral dos lados). Ponto vivo com cauda dos
    últimos 3 s; a nuvem da volta em curso sobre a da última (apagada); o contorno do máximo que o carro já mostrou na
    sessão. Freada que vira curva aparece como o ponto escorregando na diagonal: o trail se vê sem número.
  - DIREITA: mapa pequeno com os eventos: traseira escapou (provável), pancadas e os lugares onde a pancada se repete em
    2+ voltas, trocas de marcha prováveis.
  - PEQUENO: picos da volta (freio, aceleração, lateral, combinado) e contagens por volta.
- **O que se move:** o ponto do G sem parar, com cauda; a nuvem cresce volta a volta; evento novo no mapa nasce com um pulso.

| Número | Fonte | Estado |
|---|---|---|
| G vivo, cauda de 3 s, nuvem da volta e da última | `circuloG` — gps-tv:525-530 (10 pontos/s, gps-tv:435-439; `RASTRO_G_S` 70) | FALTA LIGAR |
| Picos freio / aceleração / lateral / combinado | `somarPico` gps-tv:140-147 (só com zero do box, 433-434) | FALTA LIGAR |
| G total agora | `agora.gTotal` gps-tv:444 | FALTA LIGAR |
| Contorno do máximo da sessão | — | FONTE NÃO EXISTE — o pacote só guarda a nuvem da volta e da última (gps-tv:528); os perfis de todas as voltas têm `gl/ga` (gps-tv:378). Conta nova no cérebro |
| Uso do pneu por curva / "G ideal por curva" (ideia 5 de 31/10, `perguntar-historico.jsonl:2828`) | — | FONTE NÃO EXISTE — depende do contorno acima e de critério a decidir |
| Traseira provável | gps-tv:544-552 (casa `traseira-giro.js:43-79`) | FALTA LIGAR. NÃO PROVADO (`traseira-giro.js:18-19`; `aConferir` gps-tv:546). Saída de FRENTE não se mede sem volante (`traseira-giro.js:16-17`) |
| Pancadas e lugares repetidos | gps-tv:531-536 (`lugaresRepetidos` 106-121; limiar 0,15 G, 75) | FALTA LIGAR |
| Trocas prováveis | gps-tv:538-543 (`troca-marcha-g.js`, NÃO PROVADO NA PISTA :12-13) | FALTA LIGAR |

- **AO VIVO × ESTUDO:** ao vivo o G vivo é o centro. No estudo, a nuvem da volta escolhida e o ponto andam com o relógio
  do replay. **Atenção:** hoje o replay PERDE pancada e traseira — a leitura da gravação (`pontosDaGravacao`,
  `cerebro-pagina-volta.js:54-59`, usada pelo replay em `replay-tv.js:38`) não repassa `gVert` nem `giroZ`, embora a
  gravação guarde os dois (`CONTRATO_DADOS.md:44-48`). Conserto no cérebro (repassar 2 campos), não na tela.
- **Troca automática:** não. Visão de escolha.

---

### V5 — STINT (ritmo, consistência, tendência)

- **Para quem:** chefe de equipe e engenheiro — a conversa do box.
- **Pergunta em 2 s:** "O ritmo está estável ou caindo? Quantas voltas faltam?"
- **Desenho:**
  - GRANDE: as voltas do stint em barras (altura = tempo; a melhor em ciano, a última em laranja; aquecimento,
    resfriamento e box hachurados com o motivo). A forma das barras mostra ritmo e queda de relance.
  - MEIO: Δ acumulado (linha) e, por curva, a mínima volta a volta (7 linhas finas): se a mínima cai em todas as curvas
    juntas, aponta pneu; se cai em uma só, aponta piloto.
  - PEQUENO: média, desvio, amplitude, volta mais fora da média; plano do stint (planejadas, feitas, faltam, próxima
    parada); km rodados.
- **O que se move:** a volta nova entra como barra crescendo; a linha do Δ acumulado anda; o "faltam N" desce.

| Número | Fonte | Estado |
|---|---|---|
| Voltas com tempo, Δ, melhor, última, descarte | `stint.voltas` blocos:277-278 (descarte gps-tv:258, 306) | FALTA LIGAR |
| Média, total | blocos:281-282 | FALTA LIGAR |
| Média, desvio, amplitude, desvio por setor, volta mais fora | `consistenciaDe` gps-tv:124-137 — sem regra de corte, de propósito (gps-tv:27-28) | FALTA LIGAR |
| Δ acumulado | blocos:287-291 (contra a melhor da sessão; recorde histórico não sai do GPS, blocos:8) | FALTA LIGAR |
| Mínima por curva, volta a volta | `voltas[].trechos[i].kmhMin` gps-tv:271 | FALTA LIGAR (o dado) |
| Aviso "pneu caindo" (ideia 3 de 31/10, `perguntar-historico.jsonl:2828`) | — | FONTE NÃO EXISTE — conta nova no cérebro; a inclinação por mínimos quadrados já existe para temperatura (`cerebro-preditivo.js:13-20`) e serve de base. Com poucas voltas por stint a tendência é fraca: sai marcada como estimativa |
| Plano do stint | `planoDoStint` blocos:240-254; leitura `lerUltimoPlanoStint` `web/cockpit/treino-stint.js:115` | Conta EXISTE; a LEITURA no app NÃO existe (é consulta à nuvem — mesma questão do risco 3) |
| km rodados | `kmSessao` gps-tv:509 | EXISTE (`entrada-cerebro.js:70`) |
| "Carro parado no box desde…" (gatilho) | estado interno gps-tv:217, 296-307 (20 s abaixo de 5 km/h, gps-tv:79-80) | FONTE NÃO EXISTE no pacote — a conta existe, falta o cérebro expor |

- **AO VIVO × ESTUDO:** igual. No estudo mostra o stint escolhido com a volta em replay acesa; escolher uma barra = pular para aquela volta.
- **Troca automática (recomendo):** carro parado no box → V5; carro volta a andar → V1.

---

### V6 — MOTOR (nasce coberta; acende sozinha quando a FuelTech publicar)

- **Para quem:** engenheiro e preparador.
- **Pergunta em 2 s:** "O motor entrega o mesmo de sempre, com saúde?"
- **Estado real hoje:** a injeção é FuelTech FT450, indo para FT470 (memória `p1-fast-fueltech-sonda-potencia-guia-2026-11-04.md:14-15`);
  não há dado da FuelTech na nuvem (mesma memória :75-76); o app só ouve o evento `gps` (`CanalAoVivo.swift:62`) e o motor
  viaja no evento `sample` (`web/cockpit/cloud-bridge.js:132`). Por isso a visão nasce coberta: "MOTOR — aguardando a
  FuelTech no carro", sem número. Para acender sozinha, o app precisa ouvir `sample` desde já (mesma porta, evento a mais).
- **Ordem do dono de 06/11 para a TV** (`perguntar-historico.jsonl:2910`) e o que cada etapa precisa:

| Etapa | O que mostra | Fonte |
|---|---|---|
| E1 desempenho contra ele mesmo (motor e freio) | Motor pelo GPS, já hoje: velocidade de ponta em cada reta, volta a volta, e o tempo da reta. Freio: ver V3 (eficiência da freada) | Tempo da reta EXISTE (gps-tv:268-273). Ponta da reta: FONTE NÃO EXISTE — conta nova pequena (maior km/h dentro de cada reta). A entrada da curva seguinte NÃO serve: a linha de entrada fica depois do começo da freada (blocos:45). Sinal indireto (vento, vácuo, saída da curva anterior mudam a ponta): mostrar junto a saída da curva anterior (`kmhSaida`, gps-tv:272) |
| E2 saúde do motor | água, óleo, bateria e "estoura em N voltas" | FONTE NÃO EXISTE (sem FuelTech). A projeção já existe para temperatura (`cerebro-preditivo.js:30`) e acende com o dado |
| E3 mistura sonda × alvo | lambda medido × alvo, por trecho | `lambda` está no contrato (`CONTRATO_DADOS.md:35`); alvo e correção NÃO — FONTE NÃO EXISTE. Ignorar freada com corte (memória FuelTech :32) |
| E4 motor × trecho, com patinagem | rpm subindo mais que a velocidade do GPS na saída de curva | FONTE NÃO EXISTE — precisa de rpm e marcha (memória FuelTech :38-41) |
| E5 troca real × ideal | rpm na troca × ponto ideal | Troca provável pelo G EXISTE (`troca-marcha-g.js`). rpm na troca: FONTE NÃO EXISTE. O ideal de hoje é 6.050 rpm (`marcha-real.js:5, 27`), do dinamômetro do Onix 1.4 (memória `p1-fast-celta-bubi-dyno-2026-05-18.md`); o motor agora é 2.2 e os números do 1.4 não valem (memória FuelTech :14, 17-18) — precisa do dinamômetro do 2.2 |

- **Requisito antes de cruzar motor com trecho:** motor e GPS no mesmo relógio (memória FuelTech :50). A ponte web carimba
  o `sample` na hora do envio (`cloud-bridge.js:221`), não na medida — conferir o carimbo da FuelTech na fonte.
- **Regra:** a TV nunca sugere mexer no mapa ("nunca mudar mapa ao vivo", memória FuelTech :36-38). Mostra; o preparador decide no box.
- **Desenho quando acender:** E1 primeiro — por reta, a ponta volta a volta contra a média do stint; quando cair de
  verdade, em grande "−N km/h na RETA X desde a volta N".
- **Troca automática:** nenhuma. Quando E2 existir, o alerta de saúde vira faixa por cima de qualquer visão (hoje só no papel).

---

## 4. Os dois modos

- **Como a TV sabe:** AO VIVO é o padrão ao ligar — o canal alimenta o cérebro (`ModeloTV.swift:24-50`). ESTUDO só entra
  pelo controle, nunca sozinho. Durante o ESTUDO o cérebro do ao vivo continua ouvindo por trás: a sessão não se perde.
- **Dois tipos de ESTUDO:**
  1. **A sessão de hoje, na hora:** o app já guarda todos os pontos aceitos (`aceitosGps`, `entrada-cerebro.js:43, 121`).
     O replay (`criarReplay`, `cerebro-replay.js:89`) recebe pontos e um criador de cérebro (:80-81) — dá para estudar o
     stint que acabou de terminar SEM esperar a gravação subir (ela só sobe no fim da sessão, `CONTRATO_DADOS.md:147`).
     E esses pontos ainda têm `gVert` e `giroZ` (chegaram do canal).
  2. **Outro dia:** lista das gravações (`listarSessoes`, `web/cockpit/arquivo-sessoes.js:30`) → sessão (`baixarSessao`, :50)
     → índice de voltas e curvas (`indexarSessao`, `cerebro-replay.js:61-76`). Precisa da porta do risco 3.
- **Como se entra pelo controle:** Menu abre a régua de modos (AO VIVO | ESTUDO). ESTUDO → dia → stint → volta → (curva) →
  toca. Atalho: em V2 ou V3, apertar numa curva abre o ESTUDO já naquela curva da última volta.
- **Controles no ESTUDO** (o mecanismo já existe; o desenho dos botões é do arquiteto tvOS): Play/Pausa (`alternar`,
  `cerebro-replay.js:211`); −5 / +5 s (`PULO_MS`, :25); velocidade 0,25× a 8× (`VELOCIDADES`, :24); volta anterior /
  próxima (:216-226); loop da curva (:241-245), da volta (:235-239) e A–B (:247-251); sincronia do vídeo (:254).
- **O que muda na tela:** o selo AO VIVO (verde) vira "ESTUDO · dd/mm · hh:mm · volta N · 0,5×" em champanhe, sem bolinha
  verde — ninguém confunde replay com carro na pista. Laranja continua sendo "a volta tocada"; ciano, a referência. Barra de
  transporte no pé ao tocar no controle (some em poucos segundos): linha do tempo da sessão com as voltas marcadas, curva
  atual, velocidade, loop ligado. Vídeo em quadro pequeno, mudo, quando a gravação existir e tocar no AVPlayer — e aí ele
  manda no relógio (`cerebro-replay.js:20-21, 193`). O vídeo do notebook é `.webm` (`cerebro-replay.js:33`), que o AVPlayer
  não toca; o formato da gravação da nuvem (`listaDeGravacoesNuvem`, :48-53) está a conferir.
- **Carro na pista durante o ESTUDO:** uma tira fina no topo, "AO VIVO · volta N · Δ" com o selo verdadeiro; Menu volta.
  Não arranco a equipe do estudo à força (risco 2).

## 5. O que fica de fora (do que já existe no navegador)

- **Topo de 12 indicadores** (BAT, T4000, 5G, TEMP, ALT, HPa…): quase todos "—" na TV (LEVANTAMENTOS A.2). Vira a linha de
  saúde dos sinais, que só mostra o que existe e acende sozinha.
- **Vista Engenheiro fictícia** (FAKE_LAPS) e os **desenhos de Engenharia** (Lambda, PAce, Motor-Saúde, Saúde do Carro): fora
  até ter dado; as ideias entram na V6.
- **Velocidade gigante** do app atual (180 pt, `TelaTV.swift:80`): velocidade não decide nada no box; o Δ decide. Fica pequena.
- **Bloco "curva da vez"** com referência própria (a passagem mais rápida de cada curva, blocos:311-313): mistura uma segunda
  referência com o quadro (blocos:395). O conteúdo útil vai para a V3, com a referência única.
- **Coach como bloco separado:** a frase é a mesma casa do motivo da perda (`motivosDaPerda`, blocos:224-234) e já aparece na V2.
- **3 setores de 1/3** como destaque: os trechos da metodologia substituem; setor fica só como cronômetro, pequeno, na V5.
- **Barra de marcha / luz de troca:** a TV não é o piloto, e o dono tirou a luz de troca da tela do piloto em 06/11
  (`perguntar-historico.jsonl:2909`). A troca vira análise (E5), não luz.
- **"Melhor histórica"**, preditivo, pneu e combustível: fora até existir fonte (mostrar "—" fixo não ajuda ninguém).
- **Vídeo ao vivo:** sem o SDK da Daily no tvOS, não há caminho hoje; nenhuma visão depende dele.

## 6. Riscos e dúvidas que só o dono decide

1. **Uma referência só.** Recomendo: tudo contra a melhor volta VÁLIDA da sessão (fantasma, Δ, curvas, freada). Hoje o
   cérebro tem três: a melhor de todas (gps-tv:458-459, é a que o app mostra), a melhor válida (blocos:305-307;
   freadas:103-104) e a passagem mais rápida de cada curva (blocos:311-313). "Melhor de sempre do carro + pneu" não sai do
   GPS (blocos:8) — fica para o estudo quando houver fonte? (é a contradição 6 do LEVANTAMENTOS).
2. **Troca automática de visão.** Recomendo só dois gatilhos: volta fechada → V2 por ~8 s; carro no box → V5. O resto pelo
   controle. E no ESTUDO, nunca puxar de volta para o ao vivo sozinho. Você quer assim?
3. **Porta de leitura da nuvem na Apple TV.** Estudar outro dia e mostrar o plano do stint exigem ler a nuvem (`sessao_dumps`,
   `envelopes_seguranca_stint`). A regra hoje é "só `CanalAoVivo.swift` conecta" (`CONTRATO_DADOS.md:20, 30-32`). Mais: se o
   app reiniciar no meio do treino, ele perde a melhor volta e o stint — o ao vivo só carrega os últimos ~10 s
   (`CONTRATO_DADOS.md:52`) e a gravação só sobe no fim (`:147`). Autoriza uma segunda porta, só de leitura?
4. **Marcas "prováveis"** (traseira e troca) nunca foram provadas em pista (`traseira-giro.js:18-19`, `troca-marcha-g.js:12-13`).
   Recomendo: só no ESTUDO, com a palavra "provável", até a régua da gravação decidir; fora do AO VIVO para não virar ordem
   errada no rádio.
5. **Motor:** qualquer leitura de potência ou de ponto ideal de troca precisa do dinamômetro do 2.2 — o que existe é do 1.4
   (`marcha-real.js:5, 27`; memória do dinamômetro). Quando você pretende medir o 2.2?

## 7. Ordem de construção (cada passo entrega algo vivo na TV)

1. **Ligar a porta e a referência única:** `P1TV` passa a entregar o pacote de `cerebro-tv-blocos-gps.js` e a fase do rastro;
   o MELHOR da tela vira a melhor válida; conta nova do fantasma no cérebro. Entrega: **V1 DELTA** viva.
2. **V2 CURVAS** ao vivo, com a curva em curso se enchendo e o resumo automático na volta fechada.
3. **V3 FREADA** ao vivo (séries, trilha e curva da vez pela porta; uma régua de "no ponto") — substitui a aba Freadas.
4. **ESTUDO da sessão de hoje:** replay alimentado pelos pontos que o app já guarda + barra do controle; V1–V3 no replay
   com loop da curva. No mesmo passo, `pontosDaGravacao` passa a repassar `gVert`/`giroZ`. Depois: outro dia (porta do
   risco 3) e vídeo (quando a gravação da nuvem tocar no AVPlayer).
5. **V5 STINT** (cérebro expõe "parado desde"; troca automática no box) e **V4 CARRO NO LIMITE** (conta nova do contorno de G).
6. **V6 MOTOR:** ouvir `sample`; E1 pela ponta de reta (conta nova pequena) já com GPS; E2–E5 quando a FuelTech publicar.

---

## Anexo — achados na fonte que mudam o desenho (para o conferente)

1. A porta do app não importa `cerebro-tv-blocos-gps.js` (`entrada-cerebro.js:15-21`) e entrega só `quadro` e `freadas` (:55-107).
2. Três referências no mesmo cérebro (risco 1); o app mostra a melhor de todas (`entrada-cerebro.js:67`).
3. A porta joga fora a fase do rastro (`entrada-cerebro.js:71`); a fase nova está noutro ramo (`claude/acelerar-rolar-20261106`).
4. O replay perde `gVert`, `giroZ` e `numSV` (`cerebro-pagina-volta.js:54-59`; `replay-tv.js:38`).
5. `retomadaM` é pelo G (blocos:44, 109) — não é PAce (memória dos trechos :18-19).
6. "No ponto": 3 m no desenho de 15/06 × 5 m no motivo da perda (blocos:231).
7. O app só ouve `gps` (`CanalAoVivo.swift:62`); motor vem em `sample` (`cloud-bridge.js:132`), carimbado no envio pela ponte web (:221).
8. Ponto ideal de troca de hoje = 6.050 rpm do Onix 1.4 (`marcha-real.js:5, 27`).
9. Ponta de reta não existe; a entrada da curva fica depois do começo da freada (blocos:45).
10. A aba Freadas só se refaz na volta fechada (`ModeloTV.swift:56-58`); a freada ao vivo existe no recorte da volta em curso (blocos:410-411).
11. Estimativa (conta minha, não medida): cada uma das 200 casas da faixa tem cerca de 10 m — 2,1 km (comprimento citado em gps-tv:76) ÷ 200.
12. Desempenho do replay no Mac: índice ≈ 300 ms (`cerebro-replay.js:13`); voltar no tempo reconstrói o cérebro do zero, em pedaços (:15-16). Na Apple TV, não medido.
