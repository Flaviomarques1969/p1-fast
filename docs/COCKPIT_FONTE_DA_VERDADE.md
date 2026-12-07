# COCKPIT DO PILOTO — FONTE DA VERDADE

> **O contrato único: dos dados (injeção + GPS) até a tela do piloto acendendo.**
> Esta é a primeira página a ler antes de qualquer trabalho no cockpit do piloto.
> Se algo aqui contradiz outro documento, **avisar o Flávio** — não escolher em silêncio.
> Estado verificado em 22/06/2026 (código real + testes re-rodados; fontes no rodapé).

---

## ★ VERSÃO APROVADA DO PAINEL (Flávio 22/06/2026) — NÃO PERDER
Flávio **provou e aprovou** o painel em `web/cockpit/cockpit-volta-real.html`. É a versão oficial do
visual/comportamento do painel do piloto, para **DOIS usos**:
1. **App P1 Fast (celular):** ao girar o celular na **horizontal**, em "usuário", abre ESTA tela.
2. **Cockpit do piloto:** a tela de **10,5"** que roda no **notebook Windows** (a portagem final).

- Backup congelado (imutável): `_design-reference/versions/cockpit-painel-APROVADO-2026-06-22.html`.
- Detalhe de cada decisão: memória do projeto `p1-fast-cockpit-volta-real-painel-2026-06-22.md`.
- O aprovado é o **design (layout + comportamentos)**. O replay 8× e as teclas de teste C/U são andaime de demonstração — na porta pro app/notebook, entram **dados reais** no lugar.
- Resumo do que foi aprovado: número Delta à esquerda (frase de pilotagem centralizada sob ele) · sem brilho de fundo · número sem +/− · cluster de **14 sensores** no topo (3 grupos titulados MOTOR/MOVIMENTO/CHASSI; vermelho=sem comunicação, verde=comunicando, amarelo=falha) · **luz de freio** vertical nas laterais (enche por TEMPO, 4 s antes do ponto, pisca a tela no ponto; ponto de freada = melhor passagem, via desaceleração do GPS sem sensor) · **resultado da frenagem** à direita espelhando o Delta (±1 m = verde) · **MODO CRÍTICO** (super-críticas+críticas+BOX): palavra vermelha piscando no centro + borda alternando branco/vermelho pra periferia, somem delta/frenagem/ápice, luzes apagam; ÚLTIMA VOLTA no espaço da frenagem.

## 0. Como a gente trabalha (estratégia — Flávio 22/06)
**Fazemos a tela funcionar INTEIRA na WEB primeiro** (no navegador — mais fácil e rápido de ver e corrigir).
**Só quando estiver tudo concluído** é que fazemos a versão pra rodar no **notebook Windows** (a portagem final).
A web é o ambiente de **desenvolvimento e validação**; o Windows é o **último passo**, não o caminho do dia a dia.
**Método:** um problema por vez — eu resolvo, mostro funcionando na tela, você responde sim/não, e só então vou pro próximo.

## 1. O que é o cockpit do piloto
A tela que **o piloto vê dentro do carro**, num notebook Windows com tela de 10,5".
**Não confundir** com as outras duas telas:
- **App do celular** — planejamento de stint, gestão da garagem, ver dados ao vivo.
- **Command Box** — a TV de 32" no box (só mostra; não decide nada).

## 2. De onde vêm os dados (3 fontes no carro)
1. **Motor / injeção: FuelTech FT450 (desde 10/2026)** — lida pela **rede CAN** da central (protocolo FTCAN 2.0) por um
   **adaptador USB-CAN** na porta COM do notebook. A FT450 não entrega dado pela USB (ela é só do FTManager).
   Spec: `docs/hardware/FT450_FTCAN_SPEC.md`. No .exe: `--central=ft450` (os lançadores já passam).
   _Histórico: até 09/2026 era a Injepro T4000, lida pela USB (decisão 21/06: "por USB, nunca por CAN" — valia para a
   Injepro; no código o protocolo USB dela aparece como "T3000"). O código da T4000 continua lá: `--central=t4000`._
2. **GPS** — pelo **RaceBox** (Bluetooth, 25× por segundo) no notebook. É a fonte de verdade do GPS hoje; o
   alerta **"Sem GPS"** dispara quando o sinal do **RaceBox** falha (NÃO iPhone — correção spec v2, Flávio 04/07).
3. **Câmera** (Osmo / iPhone) — é vídeo, vai por outro caminho (Daily.co); fica **fora** do painel de números.

## 3. O caminho do dado (uma linha)
**Carro → notebook Windows** (lê a central pela CAN e o GPS pelo RaceBox, **grava em disco à prova de queda**, e **calcula** o que o piloto vê) **→ a tela do piloto acende.**
Em paralelo, o notebook **manda ao vivo pra nuvem** (canal `cockpit-bubi-live`), e é dali que o **app do celular** e o **Command Box** bebem.

## 4. O que a tela do piloto mostra (os requisitos já decididos)
- **Luz de marcha** — 17 luzes; troca na **potência máxima (6.050 rpm)**, não no torque. A sirene (Overrev) soa acima do **redline operacional 6.300 rpm**; **6.350** é o limite mecânico. _(Correção 2026-07-07: o texto antigo dizia "6.350 é só sirene" — impreciso. A calibração aprovada do Bubi — `ShiftLightModos.PerfilBubi` / `LiveLimits.Bubi`, validada 2026-05-29 e travada por teste de paridade — é redline 6.300 / limite 6.350; o código vivo dispara a sirene a 6.300.)_
- **Em qual curva o carro está** — reconhece as 8 curvas de Brasília, na ordem.
- **Bolinha do ápice** — aponta pra onde estava o ápice ideal ("siga a bolinha").
- **Comparação por trecho + frase do coach** — entrada / freio / ápice / saída, contra a melhor passagem (ex.: "FREOU CEDO").
- **Mensagens e alertas críticos** — sensor que não existe **nunca** dispara alerta falso; mistura/bateria só alertam com o **carro andando**.
- **Vmin no painel do piloto — SIM** (Flávio **reabriu em 2026-07-03** a regra que antes dizia "sem Vmin"): célula **VMIN entre Freio e Ápice**, mostra a **velocidade mínima carregada na curva** ao vivo, **verde/vermelho** vs a melhor passagem histórica.
- **Barra de voltas (topo) = por VOLTA, não por curva** (Flávio 2026-07-03): a 1ª volta é **aquecimento**, a última é **cool down**, e as do meio são as **voltas planejadas pelo piloto no stint — inclusive parada no box** se houver. Detalhe em §11.

## 5. Onde o cálculo mora
**No notebook** (para o cockpit do piloto). A **nuvem** só serve o app do celular e o Command Box.
**Não duplicar** o cálculo. O Command Box **não calcula** — só exibe.

## 6. O que JÁ está pronto e provado (no meu lado, por teste e por "replay")
- **Leitura da injeção pela USB** + **gravação local à prova de queda** + **envio ao vivo pra nuvem**: existem e estão provados por testes.
- **O cérebro completo** (luz de marcha, qual curva, bolinha do ápice, comparação por trecho, frases do coach, alertas):
  provado na **sua volta real de 2:39 (domingo 21/06)** — **255 testes passando** (1 falha cosmética de vírgula no Mac, sem efeito na lógica; re-rodado 22/06).
- **A tela do piloto** já está codificada com as entradas certas para receber motor e GPS ao vivo.

## 7. O caminho pra ver funcionar (decidido com Flávio 22/06)
1. **Tudo na WEB primeiro** — fazer cada parte do painel funcionar no navegador, com a sua volta real reproduzida (replay). É onde a gente desenvolve e valida. Já há uma tela rodando sozinha (offline, sem clique): `web/cockpit/cockpit-vitrine.html`.
2. **Windows por último** — quando o painel estiver completo e aprovado na web, fazemos a versão pra rodar no notebook Windows (a tela definitiva no carro).
A tela do piloto na pista é Windows; mas o **desenvolvimento e a prova do dia a dia são na web**.

## 8. Como a gente prova que "está funcionando"
A tela acende no Windows e, durante a volta (replay ou ao vivo):
a luz de marcha sobe com o RPM · a curva certa aparece · a bolinha do ápice se move · a frase do coach muda a cada trecho · sem alerta falso.
- Com **replay** da volta real = prova na bancada.
- Com **USB do carro** = prova na pista.

## 9. Regras que NÃO se reabrem
- Luz de marcha troca na **potência máxima (6.050 rpm)** — nunca no torque, nunca no redline.
  - **Refinada por Flávio 06/12/2026** (olhando o monitor central na bancada): *«a troca de marcha avançando [...] é a gente aproveitar e fazer a troca no ponto em que a gente aproveita o máximo da potência do motor, não é no limite do RPM, nem sempre é no limite do torque, às vezes pode ser, mas nem sempre é, especialmente para que quando ele cair, ele caia na zona de recuperação ótima do motor»*. Ou seja: o ponto é **por marcha**, escolhido para a rotação, depois de engatar a próxima, cair na faixa em que o motor recupera melhor. **Hoje o código usa 6.050 fixo para todas as marchas** (`CockpitOrchestrator.AlvoTrocaRpm`); o cálculo por marcha depende da curva do dinamômetro do motor novo (2.2, ainda não medido) e das relações de marcha.
- **Luz do freio = contagem de 10 s, uma luz de cada vez** (Flávio 06/12/2026, olhando o monitor central: *«você vem numa dinâmica de contagem para chegar no ponto [...] piscou um, piscou outro [...] para não ser de repente [...] pega os últimos 10 segundos e distribui ele progressivamente até o ponto da pisada no freio»*; e *«isso já é calculado lá no notebook, então ele só manda o dado»*). Substitui os 4 s de 22/06. Casa: `ContagemFreio` — linha do tempo da referência (volta ideal = melhor passagem de cada trecho; senão a melhor volta com traço), o MESMO ponto que a `LuzFreio` mira; volta tratada como círculo (a Curva 01 conta desde antes da linha); contagem atrasada começa de 1 luz e distribui as 9 no tempo que sobra; sem referência com traço ou carro fora do traço dela = a `LuzFreio` antiga (reserva). Medido na sessão real de Brasília (21/06): antes 15 de 18 freadas começavam com 2–7 luzes de uma vez; agora as 10 com referência começam com 1 e sobem 1 a 1. Testes `ContagemFreioTests` (CF_01–CF_09).
- **Nada congelado como vivo (auditoria 06/12/2026 ~19h50):** sem posição do GPS que chegue à conta por 1,5 s (GPS mudo OU impreciso; conferido a cada 250 ms desde 07/12) apaga a luz do freio e os números do delta (trecho e volta) — `VigiarPosicao`; GPS mudo por 5 s também, pelo `VigiarFontes`; a luz do freio só SOBE uma de cada vez, no máximo uma a cada 200 ms, venha da contagem ou da reserva (`SubidaDeUmaLuz`; antes a 1ª freada depois da linha acendia 4 de uma vez); o número do trecho some depois de 1 s sem casar com o traço da melhor passagem (`DeltaTrecho.SemPosicaoMs`; antes ficava parado até 8,9 s). Testes `AuditoriaNoite0612Tests` (AN_01–AN_04) e `DT_08`.
- **Troca de avanço NUNCA junto com a luz do freio** (Flávio 06/12/2026: *«a troca de marcha, no ponto máximo de potência, ela nunca acontece quando a gente freia [...] para a troca de marcha avançando, nunca é junto com shift light de freio»*). Com a luz do freio acesa (enchendo nos 10 s antes do ponto ou piscando nele), a luz de troca acesa/piscando apaga nas duas telas do notebook (piloto e monitor central); a sirene de giro acima do limite segue. Casa: `CockpitOrchestrator.AplicarTroca`; testes `TrocaNuncaComFreioTests` (TF_01–TF_03). **Refinada por Flávio 06/12/2026 ~20h25 (painel p1fast-troca-na-contagem-freio-1954 = C)**, depois que a auditoria mediu a troca sumindo o fim da reta inteiro com a contagem de 10 s (freio aceso 56% do tempo): *«a troca some só quando o carro já está na última marcha (não há para onde subir) e no pisca do ponto»*. Então: no pisca do ponto (540 ms) a troca de avanço some sempre; durante a contagem ela some só na última marcha (marcha da FuelTech + `--marchas=N` do câmbio); sem a marcha ou sem o número de marchas, some a contagem inteira (como antes). Testes TF_04–TF_07. **Câmbio F18 = 5 marchas à frente** (Flávio 07/12/2026: *«5 o f18 possui»*): os 4 atalhos ao vivo (`P1FAST-AO-VIVO`, `IR-AO-VIVO-PRODUCAO`, `IR-AO-VIVO-TESTE`, `TESTE-AO-VIVO`) abrem o app com `--marchas=5`; teste `MarchasF18Tests` (MF_01, lista lida da pasta).
- As **17 luzes** são só do painel do **piloto**. O Command Box nunca vai pras 17 (é tela mais simples).
- Cálculo do cockpit mora **no notebook**; nuvem só pra celular + Command Box.
- **Command Box é só visualização** — nenhum botão de ação.
- Cockpit do piloto ≠ Command Box ≠ app do celular. Não misturar.
- **Vmin no painel do piloto** — REABERTO por Flávio 2026-07-03 (antes era "sem Vmin"): célula VMIN entre Freio e Ápice, verde/vermelho vs a melhor.
- Injeção lê-se por **USB**, não CAN.
- `cockpit-bubi-live` é **produção**: ouvir pode; **publicar dev/replay nele, não** (sem autorização literal).
- Sem emojis (só ícones de traço); tela **10,5"** (não formato celular); usar a **largura toda**.

## 10. Pontos a confirmar / lacunas reais (honestidade)
- **Fila da nuvem na queda de internet:** a captura ponta-a-ponta do notebook já reenfileira (provado 22/06), mas há
  uma fila antiga separada (do app de estoque) ainda sem o "drenador". Não confundir as duas.
- **Posição do carro no desenho da pista** (GPS → x,y): é calculada na nuvem, mas ainda não aparece em nenhuma tela.
- **Sensores físicos de pneu e câmbio:** o código já espera por eles; faltam ser instalados no carro.

---

## 11. Barra de voltas (stint) — por VOLTA (Flávio 2026-07-03)
A fileira de blocos no **topo** do painel é a **barra de voltas do stint** (não a barra de curvas):
- **1º bloco = aquecimento** (out-lap — aquecer pneus/freios).
- **Último bloco = cool down** (in-lap — desaquecer).
- **Blocos do meio = voltas planejadas pelo piloto**, **inclusive parada no box** se houver.
- A fonte do plano é o **plano do piloto** (telas só EXIBEM — vem do envelope da nuvem `plano_stint` / `p1fast-plano-stint-v1`; migration 0042). O cockpit **não inventa** o plano.

**Estado (2026-07-03):** os **tipos de bloco** já existem no `.exe` — aquecimento (laranja), planejada (slate), **box (magenta)**, cool down (azul) — exibidos com um **plano de EXEMPLO (placeholder)** enquanto o plano real do piloto **não está ligado** ao cockpit. Antes desta data a barra mapeava as 8 curvas por ritmo (era "barra de curvas", não de voltas). **Pendente:** ligar o `plano_stint` real + progressão volta-a-volta (volta atual/feita/a fazer). Código: `windows/cockpit/P1Fast.Cockpit.UI/MainWindow.xaml.cs` (enum `StintBlockState`, `PlanoStintPlaceholder`) e `MainWindow.Replay.cs` (`AtualizarStint`).

**Atualização 2026-07-04:** o **plano real ESTÁ ligado** — `PlanoStint.cs` (parser + regra do dia fuso Brasília) + `PlanoStintReader.cs` (1ª leitura REST do `.exe`; chave `P1FAST_SUPABASE_ANON` e URL `P1FAST_SUPABASE_URL` por env; qualquer falha → placeholder) + `--carro-id` (default Bubi). **Validado ponta-a-ponta com stub local** (banco real pendente de envelope aprovado). Progressão volta-a-volta segue pendente (visual é decisão do Flávio).

## 12. Chuva térmica (aquecimento/cool down) — IMPLANTADA no `.exe` (2026-07-04)
Spec canônica: `SPEC_ELEMENTO_CHUVA_TERMICA.md` + `SPEC_TELA_AQUECIMENTO_RESFRIAMENTO.md` (iMac, canal `claude-comms`, pasta `specs/`). Sobre o painel inteiro cai uma **chuva** guiada pela **água do motor**: **azul ↘** = abaixo da janela ideal (aquecendo), **vermelha ↙** = acima (esquentando demais), intensidade decai perto do ideal e some dentro dele.
- **Cérebro:** `Domain/ChuvaTermica.cs` — água → 7 fases (`FaseChuva`); cortes do Bubi **45/48/50–55(ideal=off)/65/70 °C** em `CortesChuvaTermica`, **parametrizáveis por carro** (ctor do maestro). Sem água / motor mudo → `Off` (nunca chove por dado velho — §9). Estado: `CockpitState.Chuva`.
- **Visual:** `UI/MainWindow.Chuva.cs` + `RainLayer` no XAML — 90 gotas em 3 profundidades (valores 1:1 da spec), queda 100% GPU (Composition), halo topo/rodapé, respingos, cross-fade 900 ms.
- **Escandaloso (água ≥70 "MOTOR AQUECENDO" / ≥80 "MOTOR QUENTE"):** NÃO é da camada da chuva — já é o **modo crítico** (§4; `AlertasCriticos` gravidade Super toma a tela). Uma conta, uma casa.

## 13. Bolinha do ápice — na tela (2026-07-04, gap 5 autorizado 02/07)
Célula ÁPICE da fileira da base = **anel cinza + satélite** que aponta pra ONDE ESTÁ o ápice ideal em relação ao carro (decisão Flávio 27/05: mostra a CORREÇÃO, "siga a bolinha"). Satélite em repouso no **TOPO** = ápice à frente (0°=frente, 90°=direita — `Ghost.ApexErrorAngleDeg`). **Número central = o ponto mais PRÓXIMO que o carro passou do ápice georreferenciado** (mínimo da passagem, zera por passagem — Flávio 04/07), 1 casa abaixo de 10 m, vírgula pt-BR, **sem unidade e SEM SINAL**. Verde (pulso 1,6 s) se passou a ≤2 m; vermelho (pulso 0,85 s) fora; cinza pendente.

**Regra dura reforçada (Flávio 04/07): números canônicos NUNCA levam sinal/negativo — a direção/qualidade é COR** (padrão do freio: verde ±0,5 m / amarelo freou antes / vermelho freou depois).

---

### Verificado em (fontes — para auditoria)
- Arquitetura/caminho do dado: `docs/ARQUITETURA_DEFINITIVA.md`, `docs/FONTE_DADOS_AO_VIVO.md`, `docs/PADRAO_CENTRAL_DADOS_AO_VIVO.md`.
- Cérebro (Windows/C#): `windows/cockpit/P1Fast.Cockpit.Domain/` (AlertasCriticos.cs, Ghost.cs, DeltaCoach.cs, TrechoDetector.cs, CockpitOrchestrator.cs).
- Testes: `windows/cockpit/P1Fast.Cockpit.Domain.Tests/` — re-rodado 22/06: **255 aprovados / 1 falha (PAN_04, vírgula no Mac) / 256 total**.
- Tela (Windows/WinUI): `windows/cockpit/.../MainWindow.xaml.cs` — entradas `IniciarFeedReal` / `AlimentarMotor` / `AlimentarGps`.
- Protótipo/spec executável: `web/cockpit/` (cockpit-state.js, cloud-bridge.js, main-t3000.js, index-t3000.html).
- Captura/entrada: `windows/cockpit/P1Fast.Cockpit.Domain/SessionRecorder.cs`, `src/telemetry/`, `web/cockpit/cloud-bridge.js`.
- Decisões duras: `P1 Fast/CLAUDE.md`, `ARCHITECTURE_DECISIONS.md`, e a memória do projeto.
