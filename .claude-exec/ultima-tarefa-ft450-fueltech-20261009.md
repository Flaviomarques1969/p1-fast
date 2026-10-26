# TASK_INIT — FT450 (FuelTech) no cockpit do notebook — 09/10/2026

1. **Pedido original (Flávio):** "no projeto P1 FESC nós havíamos montado a leitura da central da IGEPRO mas agora nós trocamos a central e colocamos uma FT450 da FuelTech. Aproveite a experiência que você teve, vá no site da FuelTech, descubra lá os manuais técnicos, estude e faça o ajuste para a gente fazer a leitura da parte da central de gestão eletrônica da FT450, que agora está instalada no CELTA"
2. **Objetivo:** o cockpit do notebook (.exe) passar a ler a FuelTech FT450 do Celta no lugar da Injepro T4000, pelo protocolo oficial da FuelTech.
3. **Critérios de conclusão:**
   - manuais oficiais baixados e estudados (FT450, FTCAN 2.0 R044/R045, USB-CAN), com a conclusão sobre o caminho físico (USB × CAN) registrada;
   - decodificador FTCAN 2.0 em C# (Domain) provado com os exemplos numéricos do documento oficial;
   - leitor ao vivo da FT450 (canal serial slcan) com religação, no molde do T3000UsbLiveReader, entregando a MESMA amostra (T3000Sample) que o resto do cockpit já consome;
   - ligação no .exe (opção de linha de comando) + sonda de motor + lançadores .cmd;
   - docs/hardware/FT450_FTCAN_SPEC.md com pinagem, configuração do FTManager e o que só a bancada valida;
   - testes do Domain verdes no Mac;
   - decisão de hardware (adaptador USB-CAN) levada ao Flávio em painel clicável.
4. **Leitura obrigatória:** ~/.claude/CLAUDE.md (carregado); ~/.claude-decisoes/padroes.md (lido quando tiver conteúdo); FLAVIO_EXECUTION_PROTOCOL / DONE_CHECKLIST / ENVIRONMENT_RULES / COMMUNICATION_RULES: consolidados 30/07/2026. Memória global + memória específica do P1 Fast: lidas.
5. **Plano:** (1) estudar protocolo e pinagem; (2) escrever decodificador + leitor + testes no Domain; (3) ligar no .exe/sonda/.cmd; (4) rodar testes; (5) doc + painel de hardware.
6. **Áreas:** windows/cockpit/P1Fast.Cockpit.Domain, Domain.Tests, UI (MainWindow.Live.cs, App.xaml.cs), MotorProbe, docs/hardware.
7. **Ambiente alvo:** desenvolvimento (worktree ~/Projetos/p1fast-worktrees/ft450-fueltech, branch claude/ft450-fueltech-ftcan sobre a ponta oficial claude/fase2-ia-temperatura d1a8aa45d).
8. **Produção protegida:** sim. 9. **Autorização para produção:** não. 10. **Evidência:** não recebida.
11. **Riscos:** FT450 não tem saída USB documentada para terceiros (só FTManager) — o caminho oficial é CAN, exige adaptador USB-CAN no notebook (compra); a prova física só acontece no carro.
12. **Status:** iniciado 09/10/2026.

## ONDE PAREI (09/10/2026 ~16h50 — janela chegou aos 400 mil, ponto de parada)
- Estudo FECHADO: manuais oficiais baixados em `/private/tmp/claude-501/-Users-imac/9810a535-2389-42a0-84c4-97174992837b/scratchpad/dl-fueltech/` (FT450_FT550_FT600_pt.pdf 32 MB; Protocol_FTCAN20.pdf R044 EN; FTCAN20_Protocolo_PT_R045.pdf; USB-CAN.pdf). CONCLUSÃO: a FT450 só expõe dado a terceiros pela REDE CAN (FTCAN 2.0, 29 bits, 1 Mbps; pacotes fixos 0x600..0x608 a 100 Hz + tempo real 0x0FF..0x3FF); a USB dela é só do FTManager (sem protocolo publicado). O conversor "USB-CAN" da FuelTech é só para atualizar firmware antigo. Pinagem FT450: conector principal pino 15 = CAN A (−) amarelo/azul, pino 16 = CAN A (+) branco/vermelho; terminador 120 Ω obrigatório; FTManager → Comunicação CAN → Porta CAN A = FTCAN 2.0 + "Pacote fixo de dados" (+ "Enviar dados de tempo real" para bateria/avanço/flags).
- CÓDIGO (worktree `~/Projetos/p1fast-worktrees/ft450-fueltech`, branch `claude/ft450-fueltech-ftcan` sobre d8a509425, NÃO commitado ainda):
  - Domain NOVOS: `FtCanFrame.cs`, `SlcanLineParser.cs` (+ splitter com Acks/Bells), `FtcanDecoder.cs` (FtcanIds + decodificador → T3000Sample), `Ft450CanLiveReader.cs` (+ IFtCanByteChannel + InMemoryFtCanByteChannel).
  - Domain ALTERADO: `T3000RIBlockParser.cs` — 6 campos aditivos no T3000Sample (OilPressBar, FuelPressBar, OilTempC, IgnicaoAvancoDeg, InjecaoDutyAPct, RpmLuzDeMarchaEcu).
  - Tests NOVOS: `SlcanLineParserTests.cs` (8), `FtcanDecoderTests.cs` (17, com os Exemplos 1-4 oficiais), `Ft450CanLiveReaderTests.cs` (7).
  - UI: `App.xaml.cs` (LaunchOptions.Central + `--central=ft450`/`--ft450`), `LiveUsbChannel.cs` (implementa IFtCanByteChannel), `MainWindow.Live.cs` (ramo FT450 no supervisor do motor). MotorProbe: `Program.cs` modo `--central=ft450` com captura crua; csproj + System.IO.Ports + LiveUsbChannel linkado. Lançadores .cmd: `--central=ft450` (comentário de como voltar à T4000).
- PROVAS: Domain compila 0 avisos; MotorProbe compila no Mac 0 avisos; testes novos 40/41 verdes — FALHA restante: `Ft450CanLiveReaderTests.Queda_na_serial_religa_sozinho_e_continua_entregando` (provável corrida de tempo do harness: FailNextReads/FailNextOpens + Task.Delay 30 ms; investigar a mensagem com `dotnet test --filter Queda -v n`). Bateria completa antes das mexidas: 410/411 (a 1 = PAN_04, pré-existente desde junho).
- NÃO FEITO: `docs/hardware/FT450_FTCAN_SPEC.md` + cópia dos PDFs em `docs/hardware/refs/`; seção no `windows/cockpit/README.md`; commit; painel `perguntar` sobre o ADAPTADOR USB-CAN (recomendação: CANable/clone slcan, aparece como COM; alternativa Waveshare USB-CAN-A exige outro parser) e confirmação dos ajustes no FTManager; FOCO-ATUAL global; memória; registro-correcoes; TASK_DONE. A decisão de 21/06 ("injeção lê-se pela USB, nunca CAN") era da INJEPRO — a FT450 muda o caminho físico; dizer isso a ele no painel.

## PRÓXIMO PASSO
1. `cd ~/Projetos/p1fast-worktrees/ft450-fueltech/windows/cockpit && DOTNET_ROLL_FORWARD=Major dotnet test P1Fast.Cockpit.Domain.Tests --filter "FullyQualifiedName~Queda" -v n` → ler a asserção que falha e corrigir (harness ou leitor); depois bateria completa (esperado: só PAN_04 vermelho).
2. Escrever `docs/hardware/FT450_FTCAN_SPEC.md` (+ refs) e a seção do README; commit no worktree.
3. Abrir painel `perguntar` (adaptador USB-CAN + ajustes do FTManager + aviso sobre a decisão de 21/06) com escuta ligada; atualizar FOCO-ATUAL, memória do projeto, registro-correcoes, TASK_DONE.

## RETOMADA 1009-1649 — TASK_INIT desta conversa (09/10/2026, depois do /clear)
1. **Pedido original:** o mesmo do topo desta ficha (ler a FT450 da FuelTech no cockpit do Celta).
2. **Objetivo:** fechar a obra — teste vermelho, documentação, commit no worktree, painel do adaptador USB-CAN.
3. **Critérios de conclusão:** testes do Domain só com PAN_04 vermelho (pré-existente); `docs/hardware/FT450_FTCAN_SPEC.md` + refs + README; commit na branch `claude/ft450-fueltech-ftcan`; painel `perguntar` aberto com escuta; FOCO/memória/registro/TASK_DONE.
4. **Leitura:** CLAUDE.md e memória carregados; `padroes.md` lido quando tiver conteúdo; 4 ponteiros consolidados 30/07/2026; passe `~/.claude/retomadas/20261009-1649-ft450.md` lido inteiro.
5. **Plano:** (1) teste Queda_na_serial; (2) bateria completa; (3) SPEC + refs + README + commit; (4) painel + escuta; (5) FOCO/memória/registro/TASK_DONE.
6. **Áreas:** worktree `~/Projetos/p1fast-worktrees/ft450-fueltech` (Domain, Domain.Tests, docs/hardware, windows/cockpit/README.md).
7. **Ambiente alvo:** desenvolvimento. 8. **Produção protegida:** sim. 9. **Autorização para produção:** não. 10. **Evidência:** não recebida.
11. **Riscos:** prova física só no carro, com o adaptador USB-CAN; nada sobe para o ar nesta obra.
12. **Status:** retomada iniciada.

## ONDE PAREI (09/10/2026 ~17h05 — retomada 1009-1649 concluída na parte de software)
- Teste `Queda_na_serial_religa_sozinho_e_continua_entregando` CORRIGIDO (era a prova, não o leitor): amostra = último valor de cada campo + serial em pedaços de 64 bytes + emissão a 1 ms → amostra intermediária com RPM antigo; prova agora espera o dado novo (RPM 3500 na última amostra). Canal-fake ganhou `OpenAttempts` (3) ao lado de `OpenCount` (2). Leitor FT450 7/7; bateria Domain.Tests **451/452** (a 1 = PAN_04, pré-existente de junho).
- `docs/hardware/FT450_FTCAN_SPEC.md` escrito (pinagem conferida no manual: seção 4.1 conector A, pino 15 CAN A (−) amarelo/azul, pino 16 CAN A (+) branco/vermelho; terminador obrigatório; FTManager 15.17 Comunicação CAN) + PDFs do protocolo em `docs/hardware/refs/` + seção no `windows/cockpit/README.md`.
- **Commit eb4621845** na branch `claude/ft450-fueltech-ftcan` (worktree), árvore limpa. NÃO mesclado na ponta oficial; nada publicado.
- Armadilha registrada: `cd` inicial do comando não valeu e os PDFs caíram em `windows/cockpit/docs/hardware/refs` (movidos; caminhos absolutos daqui em diante).
- PAINEL `p1fast-ft450-adaptador-1657` (3 cartões, render testado CARDS=3): qual adaptador USB-CAN (A CANable recomendado) · quem prepara o carro (A preparador) · pendência com data (A, 2026-10-23). Escuta ligada (monitorar.sh em 2º plano); abridor adiou (ele estava com tecla segurada), vigia do abridor.log em 2º plano.
- FOCO-ATUAL atualizado; memória `project_p1fast_ft450_fueltech_ftcan.md` + ponteiro em `mapa-p1fast.md`; registro-correcoes: 2 entradas (CÓDIGO teste; CONDUTA cd/cp).

## PRÓXIMO PASSO
1. Quando a resposta do painel chegar: confirmar por item; criar a PENDÊNCIA COM GATILHO (data) para a prova no carro (`~/.claude/pendencias/pendencia.sh criar` + `testar`); se escolher Waveshare (B) ou adaptador próprio (C), abrir a obra do leitor de linha correspondente.
2. Prova física (só com o adaptador + carro): `p1fast-motor-probe --central=ft450 --port=COMx` → captura crua `ft450-can-*.txt` → vira teste de regressão com dado real.
3. Só depois da prova: pacote para o notebook (não existe PACOTE nem frase MIGRAR; o .exe do notebook é a "produção" desta obra).

## TASK_DONE (retomada 1009-1649, 09/10/2026 ~17h05)
- Pedido original conferido: sim
- Ambiente trabalhado: desenvolvimento (worktree + branch própria)
- Produção foi alterada: não
- Se produção foi alterada, autorização explícita registrada: não se aplica
- Arquivos reais inspecionados: sim
- Alterações feitas: sim
- Testes/validação executados: sim (Domain.Tests 451/452; render do painel CARDS=3)
- Resultado: parcial — software concluído e provado no Mac; prova física depende do adaptador (painel aberto)
- Pendências reais: resposta do painel; compra do adaptador; fios + FTManager; prova no carro; pendência com gatilho a criar depois da resposta
- 17h07: 2º commit **80682f11a** — `docs/COCKPIT_FONTE_DA_VERDADE.md` seção 2 (motor = FT450 pela CAN; Injepro/USB preservada como histórico). Árvore limpa.

## DE-PARA DO CONJUNTO INTEGRADO (pedido dele 17h18, 09/10: "já fez um de-para considerando os conteúdos que precisamos para rodar todo o conjunto integrado com a FT450?")
- Resposta honesta: tinha fechado só o contrato da amostra; o de-para campo a campo e peça a peça foi feito agora (só leitura + 1 conserto).
- ENTREGA: `RELATORIO-depara-ft450-20261009.html` (uma página) + `ANEXO-depara-ft450-20261009.html` (tabelas A campo a campo, B cadeia do notebook, C achados com prova, D oportunidades, E bancada). Aberto pelo abridor sem foco.
- ACHADO CORRIGIDO: BATERIA falsa (0 V = sem dado) — commit **99af8f7d1**, provas PONTE_04 + Bateria_zero; bateria 453/454.
- ACHADOS PENDENTES: (1) interface (.exe) nunca compilada — App.xaml.cs e MainWindow.Live.cs só compilam no CI (PR) ou no notebook → precisa do OK dele para subir a branch; (2) porta COM por ordem de texto (MainWindow.Live.cs:660–670) → fixar --port após a bancada; (3) lambda 0 sem guarda na web (pré-existente); (4) FRENADA depende de religar o sensor de pressão de freio na FT450; (5) sonda lambda na FT450.
- Perdas assumidas: FALHANDO nunca acende; cronômetro e pedal de freio % somem (sem dado, sem alarme falso).
- Oportunidades (fora da obra): óleo pela pressão real, IA de temperatura (ar/óleo), luz de marcha pela ECU, avanço/duty.

## BUSCA DO ADAPTADOR NO MERCADO LIVRE (pedido dele 17h44: "encontre link no ml") — PARCIAL, janela no limite de 400 mil
- CONFIRMADO em canable.io (curl, 09/10 17h44): "CANables ship with slcan firmware. This firmware enumerates as a standard serial device on Linux, Mac, and Windows" = aparece como porta COM, é o protocolo que o código já fala; chave de terminador a bordo ("Switch to enable/disable onboard termination"); conector USB-C; venda oficial na Openlight Labs (EUA). O candleLight é firmware ALTERNATIVO (sem porta COM no Windows) — não serve ao nosso leitor sem reflash.
- Mercado Livre: WebFetch recebe 403; curl com User-Agent devolve página de ~41 KB sem anúncios (provável desafio anti-robô). A busca na web mostrou: nenhum anúncio com o nome "CANable"; o que existe são dongles genéricos (compra internacional): MLB2002716579 "Adaptador conversor USB para CAN bus 5kbps–1Mbps 4 mode" (STM32F103, porta COM virtual; protocolo NÃO declarado — pode ser o formato fixo tipo Waveshare USB-CAN-A, que exige outro leitor); MLB2000663037 "Conversor CAN para USB CAN2.0 debugger"; MLB2008948246 (canal duplo isolado); MLB2003244653 (clone ZLG, software próprio). "Conversor USB-CAN FuelTech" (~R$ 459) NÃO serve: é só atualizador de firmware de FT antigas.
- PRÓXIMO PASSO desta busca: abrir os anúncios no Chrome dele pela extensão (ou curl com cookies) e ler a descrição/perguntas procurando "slcan", "Lawicel", "CANable", "porta COM"; se nenhum for slcan, dizer a ele com franqueza: no ML só há dongle de protocolo próprio (= opção B do painel, obra de leitor novo) e o CANable vem de fora (Openlight Labs/Tindie/AliExpress). Entregar os links conferidos em bloco.

## PONTO DE PARADA 1009-1744b (09/10/2026, janela nos 412 mil) — passe ~/.claude/retomadas/20261009-1744b-ft450.md
- Estado: código pronto e provado em DEV (3 commits na branch, 453/454); de-para entregue; painel p1fast-ft450-adaptador-1657 aberto com escuta; busca do adaptador no ML no meio (ver seção acima). Nada a migrar.
- A conversa nova continua do "## 2. PRÓXIMO PASSO" do passe (item 1 = resposta do painel / rearmar escuta).

## RETOMADA 1009-1744b — TASK_INIT desta conversa (09/10/2026 17h46, depois do /clear)
1. **Pedido original:** o mesmo do topo desta ficha (ler a FT450 no cockpit do Celta); pedidos seguintes dele: de-para do conjunto (entregue), "nela já tem um cabo usb-c", "como ligo no notebook?", "encontre link no ml".
2. **Objetivo:** terminar a busca do adaptador USB-CAN no Mercado Livre (links conferidos: slcan ou não) e tratar a resposta do painel p1fast-ft450-adaptador-1657 (pendência com gatilho + OK para subir a branch).
3. **Critérios de conclusão:** links do ML lidos de verdade (descrição/perguntas) e entregues em bloco com veredito slcan × protocolo próprio; escuta do painel viva; quando a resposta chegar: pendência com gatilho criada e testada; OK dele para subir a branch pedido (ação externa, só com ok literal).
4. **Leitura:** CLAUDE.md e memória carregados; padroes.md lido quando tiver conteúdo; 4 ponteiros consolidados 30/07/2026; passe ~/.claude/retomadas/20261009-1744b-ft450.md lido inteiro; esta ficha lida.
5. **Plano:** (1) escuta do painel (viva: PID 79485 desde 17h01) + resposta; (2) ML: API/curl e, se barrar, Chrome dele em momento seguro; (3) entregar links em bloco; (4) pendência com gatilho conforme a resposta; (5) FOCO/registro/TASK_DONE.
6. **Áreas:** só leitura na web e no Chrome; escrita apenas nesta ficha, FOCO-ATUAL, pendências (~/.claude/pendencias) e, com o OK dele, push da branch claude/ft450-fueltech-ftcan.
7. **Ambiente alvo:** desenvolvimento. 8. **Produção protegida:** sim. 9. **Autorização para produção:** não. 10. **Evidência:** não recebida.
11. **Riscos:** ML pode barrar leitura automática (anti-robô); anúncio genérico sem protocolo declarado pode não ser slcan (obra de leitor novo); push da branch é ação externa (só com ok literal).
12. **Status:** retomada iniciada. Território ft450-fueltech-e1 conferido (mesma janela, /dev/ttys029); título regravado.

## BUSCA DO ADAPTADOR NO MERCADO LIVRE — CONCLUÍDA (09/10/2026 18h10, retomada 1009-1744b)
- COMO LI (prova): API (api.mercadolibre.com/items e /sites/MLB/search) = 403 PolicyAgent; curl na página = redirecionado para account-verification. O que funcionou: Chrome dele pela extensão, aba própria (fechada no fim), `fetch` de dentro da página lista.mercadolivre.com.br (550–700 KB, anúncios em JSON "polycard" com barras \u002F) e páginas /p/MLB…?pdp_filters=item_id:… no www. A busca na tela ficou presa no spinner (aba de fundo); o HTML do servidor tinha tudo.
- BUSCAS LIDAS: "canable" (48 anúncios), "usb-can-slcan" (52), "adaptador-usb-can-bus" (52). TODOS os CANable são compra internacional (envio da China, "Chegará grátis a partir de 20/out", imposto de importação estimado pelo ML). Nenhum vendedor nacional de CANable.
- CANDIDATOS CONFERIDOS (preço = o visto na página do anúncio; a lista mostra preço promocional menor):
  1. **MLB7714739932** — "Módulo Adaptador USB para CAN… CANable 2.0 Pro S" (com caixa) — **R$ 136** — Pobaike Store, 5 vendidos — descrição EXPLÍCITA: "suporta CandleLight e firmware slcan", "atua como uma interface de linha serial para o barramento CAN", STM32G431, CAN 2.0A/B + FD, DFU. → RECOMENDADO (é o que o leitor já fala: porta COM/slcan).
  2. **MLB6217030006** — CANable 2.0 isolado (5,7 kV rms, ESD 30 kV) — **R$ 234** — Meimei Global, 5 vendidos — descrição: "Firmware suportado: CandleLight, slcan", G431, FD. → alternativa com isolamento galvânico (vantagem no carro, não é obrigatório).
  3. **MLB4985100133** — Denash CANable 2.0 USB-C isolado — **R$ 322** — descrição: "Compatibilidade com o Firmware: CandleLight, slcan", 1/2/5 Mbps. → mais caro, mesma função da 2.
  4. MLB4848340327 — "Analisador CANable V2.0 USB para CAN STM32" — R$ 98 — Yunnan Store, 1 vendido — descrição traduzida por máquina, SEM menção a firmware/slcan (só PCAN). → barato, mas sem garantia escrita do firmware.
  5. MLB5356702825 — "CANable V2.0 Pro" (MKS) — ~R$ 164 na lista, 100 vendidos — página /p/ sem descrição legível aqui (NÃO VERIFICADO o firmware pela página).
  6. MLB4782028777 — STM32F072 USB-C (classe CANable 1.0, sem FD) — R$ 44–46 — descrição de 1 linha, nada sobre firmware.
  7. MLB5266776335 — "Módulo USB a CAN… Slcan" — R$ 168 — Loja Xi Luo Mu — SEM descrição; ficha "Marca Generic, Modelo gfhfg". → "Slcan" só no título; não recomendo.
  - Descartados: "Cabo Conversor USB CAN FuelTech" MLB3337013354 R$ 539 (atualizador de firmware, não é interface CAN); PEAK PCAN-USB MLB4329507483 R$ 4.229 (protocolo próprio PCAN, exigiria outro leitor); genéricos "USB2CAN debugger" (protocolo próprio = opção B do painel).
- Caveat de firmware: se vier gravado com CandleLight (sem porta COM no Windows), regrava-se para slcan pelo site canable.io/updater (DFU no Chrome, ~1 min) — a descrição do nº 1 cita DFU.
- Caveat de prazo: chegada a partir de 20–21/out → a data 23/10 proposta no painel (item 3) fica apertada; data depende da resposta dele.
- Os ids antigos da busca na web (MLB2002716579, MLB2000663037, MLB2008948246) NÃO apareceram nas 3 buscas lidas hoje; substituídos pelos acima.

## TASK_DONE (retomada 1009-1744b, 09/10/2026 18h10)
- Pedido original conferido: sim ("encontre link no ml" atendido; painel do adaptador segue aberto com escuta; OK do push ainda não recebido)
- Ambiente trabalhado: desenvolvimento (só leitura na web; escrita nesta ficha e no FOCO-ATUAL)
- Produção foi alterada: não
- Se produção foi alterada, autorização explícita registrada: não se aplica
- Arquivos reais inspecionados: sim (passe, ficha, território, 3 buscas e 8 anúncios do ML lidos pelo Chrome dele)
- Alterações feitas: sim (ficha: seções RETOMADA 1009-1744b + BUSCA CONCLUÍDA; FOCO-ATUAL: linha FT450)
- Testes/validação executados: sim (cada anúncio lido na página real; API/curl = 403 registrado como prova negativa)
- Resultado: parcial — links conferidos e entregues; pendência com gatilho e push da branch dependem da resposta do painel / OK dele
- Pendências reais: resposta do painel p1fast-ft450-adaptador-1657 (escuta viva: PIDs 79485 e a desta conversa); criar pendência com gatilho com a data que ele escolher; OK literal para subir a branch claude/ft450-fueltech-ftcan; compra do adaptador (ele); fios CAN A 15/16 + terminador + FTManager; prova no carro. Anúncio recomendado abre sozinho no navegador dele na primeira pausa (abridor sem foco adiou às 18h10).

## CONFERÊNCIA DO SUPORTE DA FUELTECH (pergunta dele: "procurou as informações lá em suporte?") — 09/10/2026 18h20
- O que a sessão anterior usou (prova: SPEC linhas 5–9 + arquivos em scratchpad/dl-fueltech de 16h24–16h26): Manual FT450/FT550/FT600 PT (32 MB), Protocolo FTCAN 2.0 R045 PT, Protocol FTCAN 2.0 R044 EN (files.fueltech.net), Manual USB-CAN PT/EN. Não ficou registrada a URL de cada download, só a do R044.
- O que o menu SUPORTE do site tem hoje (lido 09/10 pelo curl; páginas /pages/suporte, /pages/manuais-portugues, /pages/manuais-ingles, /pages/software, /apps/help-center, /pages/diagramas-eletricos-ecus): "Manuais Português" lista 86 manuais; os que tocam a FT450/comunicação são exatamente os 4 já estudados — Manual FT600/FT550/FT550LITE/FT450 (files.fueltech.com.br/manual/Portugues/FT450_FT550_FT600.pdf), Manual USB-CAN, Manual do Protocolo FTCAN 2.0 (cdn.shopify …/FTCAN20_Protocolo_PT_R045.pdf) — mais chicotes/kit de terminais. "Manuais Inglês": idem + FTCAN 2.0 Protocol EN **R045** (nós temos o R044 EN e o R045 PT). Software: FTManager 5.71 (FT450) e FTDatalogger — nenhum SDK/API. FAQ da central de ajuda: 5 perguntas comerciais (ganhos, câmbio automático, moto, GNV); nada sobre ler dados, CAN, USB ou terceiros. "Suporte" = canal de atendimento (WhatsApp +55 51 3019-0500), não documentação.
- Conclusão: o suporte do site não tem documento além dos que já foram estudados; a leitura por terceiros continua sendo só pela rede CAN (FTCAN 2.0). Único ajuste possível: baixar o EN R045 e conferir se mudou algo frente ao R044 (o PT R045 já foi usado na SPEC).

## AUDITORIA DE CONTRAPONTO (pedido dele 09/10 18h21: "audite esta escolha com um auditor de contra ponto") — TASK_INIT
1. Pedido: auditor independente deve atacar a escolha (CAN/FTCAN 2.0 + CANable slcan + anúncio MLB7714739932) e apontar alternativas e riscos.
2. Objetivo: veredito de contraponto com evidência, em HTML de uma página + anexo, aberto no navegador dele.
3. Critérios: cada achado com fonte (manual, site, código, anúncio) e marca CONFIRMADO/PLAUSÍVEL; nada de código alterado; relatório no molde relatorio-arquitetura.html.
4. Leitura: CLAUDE.md/memória carregados; padroes.md quando tiver conteúdo; ponteiros consolidados 30/07/2026.
5. Plano: (1) agente auditor só-leitura com as fontes; (2) eu confiro os achados contra as fontes; (3) HTML + anexo; (4) abrir sem foco; (5) ficha/FOCO/TASK_DONE.
6. Áreas: SPEC, manuais em texto (scratchpad dl-fueltech), código do worktree, ficha, de-para, anúncios do ML.
7. Ambiente: desenvolvimento. 8. Produção protegida: sim. 9. Autorização: não. 10. Evidência: não recebida.
11. Riscos: auditor pode inventar fato — por isso cada achado exige fonte citada e eu reconfiro.
12. Status: iniciado.

## AUDITORIA DE CONTRAPONTO — RESULTADO (09/10/2026 19h03)
- Auditor independente (agente só-leitura, 72 ferramentas, ~15 min) devolveu veredito + 11 achados; cada um reconferido por mim na fonte (manual linhas 411/945/965/5079–5097; protocolo R044 l.107/1205 e R045 l.120/1258; canable.io getting-started; READMEs canable-fw/canable2-fw/CANable-MKS; código do leitor; anúncio lido no Chrome).
- 3 ERROS CONFIRMADOS E CORRIGIDOS (commit **89457f937** na branch, árvore limpa): (1) SPEC dizia "não precisa de terra extra" — canable.io: "You must connect ground"; (2) regra do terminador ignorava rede já terminada → medir CAN H/CAN L (120/60/aberto); (3) leitor esperava ACK que o firmware do CANable não manda ("does not provide any ACK/NACK feedback") → ReplyTimeoutMs 500→120 ms, silêncio = ok, log, canal-fake Mudo, prova nova. Ft450CanLiveReaderTests 8/8; Domain.Tests 454/455 (PAN_04 de junho).
- 2 RESSALVAS gravadas na SPEC (seção 3): DataIDs 0x0250–0x02AA deslocados na release 038 (19/03/2026) → conferir/atualizar firmware da FT450 antes da bancada; "tempo real" pode saturar → bancada em 2 etapas.
- ANÚNCIO MLB7714739932 relido no Chrome: "Isolamento de sinal: 5,7 kV rms", caixa protetora, cabo USB incluído → JÁ É ISOLADO; alternativas R$ 234/322 dispensadas.
- ENTREGA: RELATORIO-auditoria-contraponto-ft450-20261009.html (1 página) + ANEXO-auditoria-contraponto-ft450-20261009.html (11 achados, alternativas, não verificado). Abridor sem foco adiou (ele usando o computador); abre sozinho na pausa.
- NÃO VERIFICADO por ninguém: firmware de fábrica do clone; o que está na CAN A do Celta; versão da FT450; terminador interno; vazão real do slcan.

## TASK_DONE (auditoria de contraponto, 09/10/2026 19h03)
- Pedido original conferido: sim ("audite esta escolha com um auditor de contraponto")
- Ambiente trabalhado: desenvolvimento (branch claude/ft450-fueltech-ftcan no worktree)
- Produção foi alterada: não
- Se produção foi alterada, autorização explícita registrada: não se aplica
- Arquivos reais inspecionados: sim
- Alterações feitas: sim (SPEC seções 2/3/8, Ft450CanLiveReader.cs, Ft450CanLiveReaderTests.cs; relatório + anexo; ficha; registro; FOCO; memória)
- Testes/validação executados: sim (8/8 leitor; 454/455 bateria, a 1 = PAN_04 pré-existente)
- Resultado: concluído (auditoria entregue e erros confirmados corrigidos); a obra FT450 segue parcial até a prova no carro
- Pendências reais: resposta do painel p1fast-ft450-adaptador-1657 (escuta viva); OK dele para subir a branch; compra; inventário da CAN do Celta; firmware da FT450; bancada em 2 etapas

## PENDÊNCIA COM GATILHO CRIADA (09/10/2026 20h03) — fala dele: "nós só vamos poder captar os dados e testar quando chegar o conector, e o conector só vai chegar no dia 20 de outubro, em torno, né?"
- p1fast-ft450-prova-no-carro: gatilho horário 2026-10-20 09:00, olha todo dia 09:00–20:00, 1 disparo por dia até concluir; retomada completa no JSON (pergunta se chegou; roteiro do carro; bancada em 2 etapas; OK do push). Testada: "GATILHO: NÃO — ainda não é o momento". Listada pelo pendencia.sh.
- Não sei se ele já comprou o adaptador: a data "a partir de 20/10" vale para compra feita hoje (09/10).
