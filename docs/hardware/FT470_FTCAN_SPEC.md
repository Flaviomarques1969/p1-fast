# FT470_FTCAN_SPEC — Como o notebook lê a FuelTech FT470 (rede CAN, FTCAN 2.0)

> **STATUS: ESCRITO PELO MANUAL (26–27/11/2026) — prova com dado real marcada para segunda 07/12/2026.**
> Pedido do Flávio (26/11 ~23h45): «vai desenvolvendo pelo manual, depois você só valida [...] depois a gente testa com o dado real».
> Irmã da [`FT450_FTCAN_SPEC.md`](FT450_FTCAN_SPEC.md) (09/10/2026): **o leitor é o mesmo** (`Ft450CanLiveReader` + `FtcanDecoder`).
> Este documento diz só o que MUDA com a FT470 e o roteiro do teste no carro.

Fontes oficiais (site da FuelTech, baixadas em 26/11/2026):

| Documento | Onde | sha256 (16) |
|---|---|---|
| **Guia Técnico CAN — FT700 e FT470, v1.2 (13/10/2026)**, firmware da VCU 00.03.00.01 | `refs/FuelTech_CAN_Technical_Guide_FT700_FT470_v1.2_PT.pdf` (origem `files.fueltech.com.br/CAN/CAN_Technical_Guide_PT_v1.2.pdf`) | `6fe4eb8b02c41a45` |
| Guia rápido do chicote adaptador FT450 → FT470 | `refs/FuelTech_chicote_adaptador_FT450_FT470_PT.pdf` (origem `files.fueltech.com.br/manual/Portugues/Guia_Rapido-chicote_adaptador_FT450-FT470.pdf`) | `0f1edb6f98dc6244` |
| Manual FT470 v1.0 (guia rápido BR-EN-ES, 9,7 MB — fora do repositório) | `files.fueltech.com.br/manual/Ingles/MANUAL_FT470_BR-EN-ES.pdf` | `149eaaf937c37807` |
| Protocolo FTCAN 2.0 R045 (PT) | já em `refs/FuelTech_FTCAN20_Protocolo_R045_PT.pdf` (idêntico ao baixado) | `fcc9856841d20593` |

## 1. O que muda da FT450 para a FT470

| | FT450 (spec de 09/10) | FT470 (Guia CAN v1.2) | Consequência no notebook |
|---|---|---|---|
| Programa de ajuste | FTManager | **FuelTech Vision 3.0** (Wi-Fi/USB) | Roteiro de configuração novo (seção 3) |
| Protocolo para o notebook | FTCAN 2.0, 1 Mbit/s, 29 bits | **o mesmo** — «em FTCAN 2.0 a taxa é sempre 1000 kbps»; CAN FD só no Modo RAW (cap. 6 e 7) | Adaptador CAN **clássico** serve (ex.: o `LC_CANABLE_V1.1` que chegou em 20/11 — hoje reservado ao TPMS, que também é 1 Mbit/s mas tem protocolo e porta próprios: para os dois juntos falta um 2º adaptador) |
| Identidade na rede | ProductTypeID 0x0281 (FT600/550/450) | **FT500, FT600 (padrão) ou FT700** à escolha, unidade 0–31 (+0x4000 por unidade) (cap. 7 e 9) | O leitor aceita toda a faixa de ECU PowerFT (0x0280–0x02E4) e qualquer unidade — catraca `FT470_02` |
| Porta CAN de fábrica | — | **vem DESLIGADA**; mudanças de porta só valem depois de **Gravar na VCU + desligar/ligar** (cap. 7) | Sem isso a sonda vê «nenhum quadro na rede» |
| Pacotes fixos 0x600–0x608 | «Pacote fixo de dados», 100 Hz | «**Broadcasts legados** CAN A», no **Intervalo de envio** da porta: 0,005–60 s, **padrão 0,5 s** (cap. 9) | Ajustar para **0,01 s**; o mesmo conteúdo e escala (tabela do cap. 9 = a do protocolo) |
| Tempo real FTCAN | «Enviar dados de tempo real» | «**Dados em tempo real FTCAN 2.0**»: críticos (rotação, avanço, 2-step) até **1000/s**; alta (velocidades, pressões, sondas, **marcha**) até **100/s**; média (temperaturas) até 10/s; unidades a cada 2 s; **só canais com fonte ativa** (cap. 7) | A conta do câmbio ganha leitura própria a ~100/s (seção 5) |
| Sem confirmação (ACK) | — | quadro abandonado em 20–30 ms; 3 falhas seguidas → **pausa 1,5 s** (cap. 7) | O adaptador abre em modo **normal** («O»), nunca só-escuta — catraca `FT470_03` |
| Sonda lambda | WB-O2 Nano na CAN | **integrada** (o chicote adaptador leva os fios da sonda direto à FT470) | Provavelmente o notebook é o **único** outro aparelho na CAN A — é ele quem confirma os quadros |
| 0x606 bytes 4–7 | yaw (protocolo) | «inclinação frontal / lateral», aceleração ×100 (cap. 9) | Nada disto é publicado (o G vem do RaceBox) |

## 2. Ligação física

| FT470 (conector) | Cor | Função | Liga em | Com o chicote adaptador da FuelTech |
|---|---|---|---|---|
| **pino 7** | branco/vermelho | **CAN A + (HIGH)** | CAN H do adaptador | é o fio do **pino 16 da FT450** (o mesmo de 09/10) |
| **pino 29** | amarelo/azul | **CAN A − (LOW)** | CAN L do adaptador | é o fio do **pino 15 da FT450** |
| negativo da bateria | — | referência | **GND do adaptador** (obrigatório — spec FT450, seção 2) | — |

- **Terminador**: a FT470 tem o de 120 Ω **por software, LIGADO de fábrica** (cap. 7). Com o adaptador na outra ponta e o jumper de 120 Ω dele ligado, a rede mede **~60 Ω** entre CAN H e CAN L **com tudo desligado**. Mediu 120 Ω = só um terminador → ligar o jumper do adaptador; mediu ~40 Ω = há um terceiro → desligar o do adaptador.
- CAN B (pinos 8/30) fica livre para outro uso (ex.: rede de outra marca em Modo RAW).
- Manual (guia rápido) e Guia CAN divergem sobre qual porta tem CAN FD; **para FTCAN 2.0 isso não importa** — usar a Porta A (é a do chicote).

## 3. Configuração no FuelTech Vision 3.0 (quem ajusta a FT470 faz; conferir junto)

1. **Salvar uma cópia do mapa** (Guia CAN, «Antes de ligar no veículo», item 1).
2. **Minha VCU > Portas CAN > Porta A**: **Porta CAN A = ligada** · **Modo de funcionamento = FTCAN 2.0** · **Terminador da CAN = ligado** (a FT470 é uma das pontas).
3. No grupo **FTCAN 2.0** da mesma tela: **Dados em tempo real FTCAN 2.0 = ligado** · **Broadcasts legados CAN A = ligado** · **Intervalo de envio CAN A = 0,01 s** · **Identificador de produto = FT600** (o padrão) · Identificador único automático = ligado.
4. **Marcha com fonte ativa** (detecção de marcha configurada): o Guia diz que só vão para a rede os canais com fonte ativa — **sem marcha, a moldura da redução no monitor do piloto não acende**.
5. **Alertas > Erro nas portas CAN: NÃO marcar a Porta A** (ou, se marcar, só «Somente aviso»). Esse alerta dispara quando ninguém confirma os quadros da porta e pode ter a ação «Modo de segurança» ou «**Desligar o motor**» (cap. 7). Se o adaptador do notebook soltar com a Porta A vigiada, a FT470 fica sozinha na rede, ninguém confirma — e o motor pode desligar na pista.
6. **Gravar na VCU** e **desligar e ligar a FT470** (a porta só muda ao ligar).

## 4. Ritmos e a rede

- Rotação até 1000/s + marcha e pressões até 100/s + 9 broadcasts a 100/s (900 quadros/s) cabem em 1 Mbit/s **se** a FT470 só manda canais com fonte ativa (Guia, cap. 7). Na bancada, conferir na sonda: «Câmbio ~100/s» e nenhum quadro perdido (comparar com «Dados em tempo real» desligado, como na spec da FT450, seção 3).
- O adaptador slcan entrega cada quadro como uma linha de 27 bytes; a ~1.900 quadros/s (**estimativa**: 1000 de rotação + 900 dos broadcasts) isso é ~51 kB/s na USB — cabe na USB full speed do CANable, mas **é ponto da bancada**.

## 5. Como o notebook usa (código desta obra, branch `claude/ft470-fueltech-20261126`)

| Peça | O que faz |
|---|---|
| `Ft450CanLiveReader` + `FtcanDecoder` | o mesmo leitor da FT450; `--central=ft470` (ou `--ft470`, `fueltech`) escolhe ele |
| `LeituraCambio` (novo) | rotação + marcha + borboleta a **~100/s** (`CambioIntervalMs = 10`) **só para a conta da redução** — a amostra do cockpit segue a ~10 Hz. A conta foi provada a 100/s (paridade com a TV); a 10 Hz o pico escapa |
| `MainWindow.SinalReducao.OnLiveCambio` | leva a leitura rápida à moldura (1,5 s piscando na cor da redução); com ela chegando, a amostra de 10 Hz fica fora da conta |
| Teto físico de rotação | **12.000** (era 8.000, do motor 1.4). No 2.2 a redução errada passa de 8.000 (31/10: até 8.650 rpm calculados) e a leitura era **descartada** como «fora de faixa» — justo a vermelha. O limite do motor (7.200, `motor-faixas.js`) não muda |
| `LivePublisher` | passa a mandar `ignicaoAvancoDeg`, `injecaoDutyAPct`, `oilTempC`, `oilPressBar`, `fuelPressBar`, `marcha` (abas Vision e Câmbio da TV) — mesmas chaves e ordem do `cloud-bridge.js` |
| `p1fast-motor-probe --central=ft470` | sonda de bancada: pré-requisitos do Vision, contagem do câmbio por segundo, **aviso se a marcha não chega**, captura crua `ft470-can-*.txt` |
| `SONDA-FT470.cmd` | o mesmo, com dois cliques no notebook: fecha o cockpit, escuta 30 s, guarda em `%USERPROFILE%\p1fast-sonda-ft470\` e tenta mandar ao iMac |
| G da FT470 em paralelo (27/11) | o leitor entrega a cada 100 ms TODAS as leituras cruas do acelerômetro da central (msg. 7 = 0x606 e, se vier, o tempo real 0x0219/0x0218) e o gravador escreve o registro `gft` na sessão (`SessionRecorder.GFt`). **Só disco**: nem nuvem nem tela; o G do carro continua o do RaceBox. Seção 9 |

## 6. Roteiro do teste no carro (segunda 07/12/2026)

0. **Antes, em casa — o adaptador vira porta COM?** O leitor fala **slcan** pela porta serial. Plugar o adaptador
   (o `LC_CANABLE_V1.1` de 20/11, firmware **não conferido**) no iMac (`ls /dev/cu.usbmodem*`) ou no notebook
   (`SONDA-FT470.cmd` lista as portas COM). Sem porta nova = firmware candleLight/gs_usb → regravar slcan antes do dia.
   Sem `--port`, o cockpit e a sonda pegam a COM de **maior número** (`ResolveLivePort`); com outra porta serial no
   notebook (Bluetooth serial, TPMS), passar `--port=COMx` do adaptador. O RaceBox é Bluetooth BLE, não usa COM.
1. **Fios e medida** (seção 2): CAN A nos pinos 7/29 (ou 16/15 do chicote antigo), GND; medir ~60 Ω com tudo desligado.
2. **Vision** (seção 3): os 6 passos — inclusive o alerta da Porta A e desligar/ligar a FT470.
3. **Ignição ligada, motor desligado**: `SONDA-FT470.cmd` → veredito «FT470 FALANDO na CAN + amostra montada»; temperaturas e TPS iguais aos do Vision.
4. **Motor em marcha lenta**: sonda de novo → rotação igual à do Vision; «Câmbio ~100/s».
5. **Marcha**: com o carro parado a marcha deve aparecer quando engatada (se a detecção depende de velocidade, só andando) — a sonda avisa «MARCHA NÃO CHEGOU».
6. **Cockpit no canal de TESTE** (`IR-AO-VIVO-TESTE.cmd`): a TV do box no canal de teste mostra a aba Vision com os mostradores e a aba Câmbio.
7. **Andando**: reduções → a moldura do monitor do piloto pisca na cor; a aba Câmbio da TV registra cada uma.
8. A captura crua (`ft470-can-*.txt`) volta para o iMac e vira teste de regressão com dado real (como foi com a Injepro).
9. **G da FT470 × RaceBox** (seção 9): as mesmas voltas do passo 7 já gravam os dois G lado a lado; repetir com o «Intervalo de envio CAN A» em **0,005 s** (seção 9, item 2).

## 7. O que só o dado real prova

1. Que a FT470 manda os broadcasts 0x600–0x608 e o tempo real no formato do protocolo R045 (o Guia diz que sim; nunca vimos um quadro dela).
2. A identidade e a unidade que o Vision escolher (o leitor aceita todas).
3. Que a marcha chega (fonte ativa) e com que atraso em relação à troca real.
4. Que a rede aguenta o tempo real + broadcasts a 0,01 s sem perder quadro, e que o adaptador aguenta o volume.
5. Escalas na prática contra a tela do Vision (rotação, TPS, MAP, temperaturas, pressões, avanço).
6. Religação ao desplugar/replugar o adaptador com o motor ligado (e que a FT470 não reage — alerta da Porta A desmarcado).
7. O G da FT470: quantos valores NOVOS por segundo ela manda de verdade, a escala (o «×100» do Guia é hipótese), o eixo e o sinal (como a central está montada no carro), o atraso e o ruído contra o RaceBox (seção 9).

## 8. Provas no Mac (sem carro) — 27/11/2026

| Prova | Resultado |
|---|---|
| `Ft470ManualTests` (14): escalas do Guia (90,0 °C = 03 84; TPS 45,5 % = 01 C7), identidades FT500/FT600/FT700 e unidades 1 e 31, controle (sonda Nano não vira motor), adaptador em modo normal, ritmo 100/s × 10/s, excesso de 8.296 rpm entregue, controle de lixo (20.000) fora, **gravação real 31/10 pela FT470 → 11 reduções nas mesmas cores da TV**, chaves do publicador = `cloud-bridge.js` | 14/14 |
| Sabotagens (cada uma tem de reprovar): teto de volta a 8.000 → `FT470_05` e `FT470_06` reprovam · câmbio a 10/s → `FT470_04` e `FT470_06` · sem `marcha` no publicador → `FT470_07` · adaptador em só-escuta («L») → `FT470_03` | 4/4 reprovaram; árvore restaurada |
| `P1Fast.Cockpit.Domain.Tests` inteira | 913/913 |
| Tela WinUI (C#) compilada no Mac pelo molde `5ae1f7494:.claude-exec/compilar-ui-mac/` | 0 erro / 0 aviso; cópia sabotada (`OnLiveCambioSabotado`) = CS0103 |
| `P1Fast.Cockpit.MotorProbe` | compila, 0 aviso |
| `Ft470GParaleloTests` (11, 27/11): mensagem 7 e tempo real (padrão, FTCAN 2.0 único e segmentado) viram leitura crua com a hora de chegada; desligado = amostra idêntica e `accelYg` segue `null`; leitor entrega lote a cada 100 ms sem perder nenhuma (200/s × 2 s = 400) e sem mudar o ritmo do cockpit (~10/s) nem do câmbio (~100/s); erro de quem ouve não religa o leitor; gravador só com sessão aberta, não abre, não segura, não esconde lacuna; integridade e replay ignoram o `gft` | 11/11 · sabotagens 10/10 reprovaram (cópia fora do worktree) |
| `P1Fast.Cockpit.Domain.Tests` inteira (27/11, com o G) | 925/925 |
| Ponta a ponta (27/11): 23.973 quadros 0x606 simulados → `Ft450CanLiveReader` → `SessionRecorder.GFt` → `.jsonl` real → comparador | 23.973 leituras gravadas, 0 perdidas; comparador achou atraso 60 ms, 99,8/100,1 por G, lateral invertida (o que a simulação pôs) |
| `tests/node-smoke-g-ft470-comparador.mjs` (`npm run smoke:g-ft470`) | 48/48 (inclui controles que reprovam e 4 cópias sabotadas do comparador) |

## 9. G da FT470 em paralelo ao RaceBox (pedido de 27/11/2026)

Pedido do Flávio: *«nós vamos usar os acelerômetros da FT470 [...] parece que faz a 100 Hz, 4 vezes mais que o Racebox, mas parece
que ela grava em 200 Hz, como é que a gente acessa esses 200 Hz?»* e *«vamos também fazer em paralelo [...] vamos entender como é que
está a qualidade dos dados»*.

**O que os documentos dizem (e o que não dizem).**
- Manual FT470 (ficha técnica): «Acelerômetro (integrado)» e «Taxa máxima de gravação: 100Hz» (o log interno). Nenhum dos 3
  documentos fala em 200 Hz. O manual não traz calibração nem posição de montagem do acelerômetro.
- Guia CAN v1.2: broadcasts legados = «mesmos IDs e mesmo conteúdo dos pacotes simplificados»; **msg. 7 (0x606) = aceleração
  longitudinal · lateral · inclinação frontal · inclinação lateral**; «Intervalo de envio» por porta de 0,005 a 60 s — **0,005 s =
  200 quadros por segundo**. Isso é a taxa da REDE, não a do sensor: se o sensor só mede 100 vezes por segundo, metade dos quadros
  repete o valor. Multiplicador «aceleração 100» (tabela dos pacotes customizados) = **hipótese** até medir.
- Protocolo FTCAN 2.0 R045: 0x0219 longitudinal / 0x0218 lateral no tempo real, multiplicador «TBD».

**Como o notebook grava** (seção 5): cada quadro com G vira uma leitura crua com a hora de chegada; o registro `gft` vai na mesma
gravação do RaceBox (`%USERPROFILE%\p1fast-sessoes\<sessão>.jsonl`, que sobe sozinho ao `sessao_dumps`). ~6 KB/s a 200 quadros/s
(medido na prova de ponta a ponta: 5,3 MB numa sessão de 14 min).

**No dia (07/12), dentro do roteiro da seção 6:**
1. Vision como na seção 3 (Intervalo de envio CAN A = **0,01 s**, broadcasts legados ligados). Box ≥ 1 s parado antes de sair (o
   zero do RaceBox), depois pelo menos 3 voltas com frenagens fortes e curvas.
2. Repetir com **Intervalo de envio CAN A = 0,005 s** (Gravar na VCU + desligar e ligar a FT470). Atenção: são ~1.800 quadros/s só
   dos broadcasts + a rotação (**estimativa** ~2.800 quadros/s, ~76 kB/s na USB do adaptador) — se o adaptador não aguentar, o laudo
   mostra quadros/s abaixo de 200 e buracos; a seção 4 (rede) vale em dobro.
3. No Mac, para cada gravação: `node tools/comparar-g-ft470-racebox.mjs <sessão.jsonl ou partes do sessao_dumps .json/.json.gz>`.

**O que o laudo responde** (por fonte, «606» e «tr»):
- quadros por segundo × **valores novos por segundo** — a resposta aos «200 Hz»;
- qual canal da FT acompanha o longitudinal e o lateral do carro, se o sinal está invertido e se os eixos estão trocados (como a
  central está montada) — as inclinações ficam de fora se não acompanharem;
- **unidades por G** (bate ou não com o ×100 do Guia) e o zero da caixa;
- **atraso** da FT em relação ao RaceBox na linha do tempo do notebook (+ = a FT mostra depois);
- **tremida** (ruído em volta da média de 200 ms) da FT e do RaceBox, **diferença típica** entre os dois e os **picos** (frenagem
  mais forte, maior lateral).
- Recusa com o motivo (sem FT, sem RaceBox, sobreposição < 10 s, nenhum canal que acompanhe o carro) — nunca número inventado.

A escolha de qual G o sistema usa (FT, RaceBox ou os dois) é do Flávio, com o laudo na mão; nada muda no cockpit nem na TV até lá.
