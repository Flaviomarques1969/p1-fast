# FT450_FTCAN_SPEC — Como o cockpit lê a FuelTech FT450 (rede CAN, FTCAN 2.0)

> **STATUS: ESPECIFICAÇÃO OFICIAL ESTUDADA E CODIFICADA (09/10/2026) — prova física no carro PENDENTE**
> Auditoria de contraponto (09/10/2026, auditor independente): 3 correções entraram aqui — terra da CAN obrigatório, regra do terminador por medição, adaptador CANable não responde a comando. Detalhe: `P1 Fast/.claude-exec/ANEXO-auditoria-contraponto-ft450-20261009.html`.
>
> Fontes oficiais (FuelTech, baixadas do site em 09/10/2026):
> - **Manual FT450 / FT550 / FT550 LITE / FT600 (PT)** — `FT450_FT550_FT600_pt.pdf` (32 MB, fora do repositório; seções 4.1 e 15.17 citadas abaixo).
> - **FTCAN 2.0 protocol, R044 (EN, 17/09/2026)** — cópia em `refs/FuelTech_FTCAN20_Protocol_R044_EN.pdf` (origem: `files.fueltech.net/manual/Ingles/Protocol_FTCAN20.pdf`).
> - **Protocolo FTCAN 2.0, R045 (PT, 09/10/2026)** — cópia em `refs/FuelTech_FTCAN20_Protocolo_R045_PT.pdf`.
> - **USB-CAN (FuelTech)** — manual do conversor; serve só para atualizar firmware antigo. Não é o caminho de leitura.
>
> Irmã da `T4000_CAN_SPEC.md` (Injepro). O Celta trocou a Injepro T4000 pela FuelTech FT450 em 10/2026.

## 1. O que muda com a troca de central

| | Injepro T4000 (até 09/2026) | FuelTech FT450 (desde 10/2026) |
|---|---|---|
| Caminho físico que o cockpit usa | **USB** direto (WinUSB, protocolo RI) | **Rede CAN** (FTCAN 2.0) por um **adaptador USB-CAN** no notebook |
| A central responde a pedidos? | Sim (pergunta-resposta pela USB) | **Não.** Ela transmite sozinha, o tempo todo, a 100 Hz |
| USB da central | Dado para o cockpit | **Só do FTManager** (software da FuelTech); sem protocolo publicado para terceiros |
| Configuração na central | Nenhuma | FTManager: ligar FTCAN 2.0 + "Pacote fixo de dados" (+ "Enviar dados de tempo real") |
| O que o resto do cockpit vê | `T3000Sample` | **O mesmo `T3000Sample`** (`Source = "ft450-ftcan"`) — gravador, nuvem, alertas e luz de marcha não mudam |

A decisão de 21/06/2026 ("injeção lê-se pela USB, nunca pela CAN") era da **Injepro**. Para a FuelTech o único caminho documentado para terceiros é a rede CAN.

## 2. Ligação física (manual FT450, seção 4.1 "Conexões chicote elétrico A — FT450 e FT550 / LITE")

| Pino do conector A | Cor do fio | Função | Liga em |
|---|---|---|---|
| **15** | Amarelo/Azul | **CAN A (−)** | CAN L (−) do adaptador USB-CAN |
| **16** | Branco/Vermelho | **CAN A (+)** | CAN H (+) do adaptador USB-CAN |

- **Terminador de 120 Ω é obrigatório** (manual, aviso "ATENÇÃO: o uso do terminador é obrigatório para o funcionamento correto da rede") — **mas só UM em cada ponta da rede, nunca três.** Antes de ligar o adaptador, inventariar o que já está na CAN A do Celta (WB-O2 Nano? EGT? terminador FuelTech no chicote?) e **medir com o multímetro entre CAN H e CAN L, tudo desligado**: ~120 Ω = a rede já tem um terminador numa ponta (o adaptador entra na outra ponta com a chave de terminação LIGADA); ~60 Ω = a rede já tem os dois (chave do adaptador DESLIGADA, senão vira o 3º terminador e derruba a rede inteira, inclusive a sonda); circuito aberto = nenhum (ligar a chave do adaptador). O canable.io diz o mesmo: "if your bus is already terminated make sure to disable onboard termination".
- **Terra (GND) da CAN é obrigatório**: ligar o pino GND do adaptador ao negativo da FT450 (ou ao GND do conector CAN do chicote FuelTech — o desenho do protocolo, p. 31, traz GND / CAN HI / CAN LO). O fabricante do adaptador é explícito: "You must connect ground for the CAN bus to function properly" (canable.io, Getting Started). Sem isso, o notebook na bateria fica com terra flutuante e a leitura falha ou pisca — sintoma igual ao de fio invertido. Vale também para os adaptadores isolados (o lado CAN do isolador precisa da referência do carro). *(A versão anterior desta linha dizia "não precisa de terra extra" — estava errada; corrigida na auditoria de 09/10/2026.)*
- Fios CAN trançados, curtos, longe dos cabos de ignição.
- Invertido (+/−) = nenhum quadro chega. O veredito da sonda (seção 9) já lista essa causa.

## 3. Configuração no FTManager (manual, seção 15.17 "Comunicação CAN")

Menu **Sensores e Calibração → Comunicação CAN → Porta CAN A**:

| Ajuste | Valor | Para quê |
|---|---|---|
| Versão da rede | **FTCAN 2.0** | É o protocolo que o decodificador fala (FTCAN 1.0 não entra) |
| **Pacote fixo de dados** | **ligado** | Os pacotes simplificados 0x600..0x608 a 100 Hz — TPS, MAP, temperaturas, pressões, marcha, sonda, RPM, rodas. "Esta opção é utilizada por equipamentos de outras marcas na mesma rede CAN" (texto do manual). |
| **Enviar dados de tempo real** | **ligado** | O que o pacote fixo não traz: tensão da bateria, avanço, duty dos bicos, flags de alerta, pedal, corte. Sem isso, esses campos ficam "sem dado" (nunca alarme falso). |

Duas ressalvas da auditoria de 09/10/2026 (fonte: changelog do protocolo, release 038 de 19/03/2026, e nota "*A taxa de transmissão pode variar quando a ECU está operando em RPM elevado*"):
- **Versão de firmware da FT450 importa para o "tempo real"**: a FuelTech **deslocou os DataIDs da faixa 0x0250–0x02AA** em 19/03/2026 (release 038). O decodificador usa 0x0280 (mapa), 0x0284/0x0285 (pedal), 0x028D (temp. do combustível) e 0x0290 (velocidade) — nessa faixa. Central com firmware anterior transmite outra grandeza nesses IDs. **Antes da bancada: ler a versão da FT450 (manual 23.14) e atualizar pelo FTManager 5.71**; na bancada, conferir pedal/velocidade/mapa contra a tela do FTManager. O pacote fixo 0x600–0x608 (RPM, TPS, MAP, temperaturas, pressões, marcha, sonda, rodas, freio) não está na faixa deslocada.
- **"Enviar dados de tempo real" pode saturar a rede e a porta serial** (estimativa pela tabela do protocolo: ~78 medidas a 100 Hz + 2 a 1 kHz + ~149 a 10 Hz ≈ 5.600 quadros/s, acima do que 1 Mbps carrega; a ECU regula a taxa). **Bancada em duas etapas**: (1) só "Pacote fixo" ligado — a sonda deve mostrar ~900 quadros/s da ECU; (2) ligar "tempo real" e comparar; se a contagem cair ou o adaptador perder quadro, manter "tempo real" desligado (bateria/avanço/flags/pedal ficam "sem dado", como já previsto).

Confirmar os três ajustes na bancada é parte da prova física (seção 10).

## 4. A rede (protocolo FTCAN 2.0, "Physical layer" e "Identification")

| Parâmetro | Valor |
|---|---|
| Camada física | CAN 2.0B **estendido (29 bits)** |
| Velocidade | **1 Mbps** |
| Dados por quadro | 0 a 8 bytes |
| Ordem dos bytes | **big-endian** em todos os valores (confirmado nos Exemplos 1–4 do documento, que o teste `FtcanDecoderTests` reproduz) |
| Tipo numérico | int16 com sinal por valor |

Identificação (29 bits) — leitura em `FtCanFrame.cs`:

```
bits 28..14  ProductID (15)  = ProductTypeID (10 bits) << 5 | ID único (5 bits)
bits 13..11  DataFieldID (3) = 0 CAN padrão · 1 padrão via ponte · 2 FTCAN 2.0 · 3 FTCAN via ponte
bits 10..0   MessageID (11)  = bit 10 resposta · bits 9..0 código da mensagem
```

- Só quadros de **ECU PowerFT** (ProductTypeID 0x0280..0x02E4) viram amostra do motor. A FT450/550/600 usa ProductTypeID **0x0281** (ProductID 0x5020 com ID único 0 → ID do pacote 0x600 = `0x14080600`).
- WB-O2 Nano, EGT-8, SwitchPanel etc. na mesma rede são contados e ignorados: a ECU já repassa a leitura deles nos canais dela.

## 5. Pacotes simplificados — MessageID 0x600..0x608 (100 Hz, posição fixa)

Quadro CAN padrão (DataFieldID 0), **4 valores int16 big-endian** por quadro. Mapeamento em `FtcanDecoder.IngestSimplified` (tabela "Simplified packets", R044 p.30 / R045 p.24):

| MessageID | Bytes 0–1 | Bytes 2–3 | Bytes 4–5 | Bytes 6–7 |
|---|---|---|---|---|
| 0x600 | TPS (% ×0,1) | MAP (bar ×0,001) | Temp. do ar (°C ×0,1) | Temp. do motor (°C ×0,1) |
| 0x601 | Pressão de óleo (bar ×0,001) | Pressão de combustível (bar ×0,001) | Pressão de água (bar ×0,001) | Marcha (−2 P, −1 R, 0 N, 1..10) |
| 0x602 | Sonda escape O2 (λ ×0,001) | **RPM (×1)** | Temp. do óleo (°C ×0,1) | Pit limit (0/1) |
| 0x603 | Roda DD (km/h ×0,1) | Roda DE | Roda TD | Roda TE |
| 0x604 | Controle de tração (sem DataID documentado) — **não usado** | | | |
| 0x605 | Amortecedor DD (×0,001) | DE | TD | TE |
| 0x606 | G longitudinal | G lateral | Yaw | — multiplicador "TBD" no documento: guardado cru, **não vira g** |
| 0x607 | Correção de lambda (×0,001) | Vazão total de combustível (L/min ×0,01) | Tempo inj. A (ms ×0,01) | Tempo inj. B |
| 0x608 | Temp. do óleo | Temp. da transmissão | Consumo (unidade não definida no documento) — ignorado | Pressão de freio (bar ×0,001) |

## 6. Transmissão de tempo real — MessageID 0x0FF / 0x1FF / 0x2FF / 0x3FF

Prioridades crítica / alta / média / baixa. Cada medida ocupa **4 bytes**: `MeasureID` (2 bytes) + valor int16 BE. `DataID = MeasureID >> 1`; bit 0 do MeasureID = 1 quando é **status** (não valor).

- Em quadro CAN padrão (DataFieldID 0): 2 medidas por quadro.
- Em quadro FTCAN 2.0 (DataFieldID 2): byte 0 = `0xFF` pacote único; `0x00` primeiro segmento (bytes 1–2 = tamanho total, 11 bits baixos; bytes 3–7 carga); `0x01..0xFE` continuação (7 bytes de carga). Sequência fora de ordem descarta o segmento (`SegmentsDiscarded` nas estatísticas).

DataIDs que o cockpit consome (unidades do documento, tabela "MeasureIDs"; constantes em `FtcanIds`):

| DataID | Medida | Unidade × escala | Taxa |
|---|---|---|---|
| 0x0001 | TPS | % ×0,1 | 100 Hz |
| 0x0002 | MAP | bar ×0,001 | 100 Hz |
| 0x0003 / 0x0004 | Temp. ar / motor | °C ×0,1 | 10 Hz |
| 0x0005 / 0x0006 | Pressão óleo / combustível | bar ×0,001 | 100 Hz |
| 0x0009 | Tensão da bateria | V ×0,01 | 100 Hz |
| 0x000A | Velocidade de tração | km/h ×0,1 | 100 Hz |
| 0x000C..0x000F | Rodas DE/DD/TE/TD | km/h ×0,1 | 100 Hz |
| 0x0011 | Marcha | −2 P, −1 R, 0 N, 1..10 | — |
| 0x0027 | Sonda escape O2 | λ ×0,001 | 100 Hz |
| 0x003D | EGT escape | °C ×0,1 | 100 Hz |
| **0x0042** | **RPM** | rpm ×1 | 1 kHz |
| 0x0045 / 0x0046 | Duty inj. A / B | % ×0,1 | 100 Hz |
| 0x0047 | Avanço de ignição | ° ×0,1 | 1 kHz |
| 0x0048 | 2-step (corte de arrancada) | 0/1 | — |
| 0x004B | Corte da ECU | % ×1 | 100 Hz |
| 0x0051 | Média O2 da ECU | λ ×0,001 | 100 Hz |
| 0x008C | Temp. do óleo | °C ×0,1 | 10 Hz |
| 0x011F..0x0122 | Duty bicos A1..A4 | % ×0,1 | 10 Hz |
| 0x0151 | Pressão de freio | bar ×0,001 | 10 Hz |
| 0x0221 | RPM da luz de troca (configurado na ECU) | rpm | 10 Hz |
| 0x0225 / 0x0226 | Flags de alerta 1 / 2 | bits (notas 15 e 14) | — |
| 0x0280 | Nº do ajuste (mapa) ativo | — | — |
| 0x0284 / 0x0285 | Pedal 1 / 2 | % ×0,1 | 100 Hz |
| 0x0290 | Velocidade do veículo | km/h ×0,1 | 10 Hz |

Flags de alerta 1 (0x0225, nota 15) que viram `Alarmes` da amostra: excesso de RPM (bit 15), excesso de MAP (12), temp. do motor alta (8), injetor aberto (14), pressão de óleo baixa (10) ou abaixo do mínimo por RPM (13), pressão de combustível baixa (9), pressão de óleo alta (11), erro de leitura de RPM (0), falha de injetores (6), EGT alto (5). Flags 2 (0x0226, nota 14): mapa incompleto (6), sobregiro de turbo (15).

## 7. Como vira a amostra do cockpit (`FtcanDecoder.Snapshot` → `T3000Sample`)

- Os dois caminhos (simplificado e tempo real) alimentam o **mesmo estado**: último valor por DataID. A cada ~100 ms (`EmitIntervalMs`) o leitor tira uma "foto" **se chegou medida nova** e a entrega se passar na sanidade física (`T3000RIBlockParser.LeituraPlausivel`, a mesma régua da Injepro).
- Sonda: `ExhaustO2` (0x0027); se não vier, `AverageO2` (0x0051). Sonda ausente lê 0 → `lambda = null` ("sem dado", nunca "mistura").
- Velocidade: a primeira que a ECU publicar — tração (100 Hz), veículo (10 Hz), maior roda.
- **Campos novos no `T3000Sample`** (aditivos, nulos na Injepro): `OilPressBar`, `FuelPressBar`, `OilTempC`, `IgnicaoAvancoDeg`, `InjecaoDutyAPct`, `RpmLuzDeMarchaEcu`.
- **O que a FuelTech NÃO fornece e fica "sem dado"** (regra dura: alerta falso NUNCA): tempo de injeção por cilindro (`FuelInjectionRaw` vazio, `FuelInjectionBalanced = true` — sem régua, não acusa "FALHANDO"), cronômetros, pedal de freio em %, aceleração em g (0x606 chega, mas o multiplicador é "TBD" no documento), ângulo de injeção, consumo pela borboleta.
- `ChecksumOk = true` sempre: o CAN tem CRC por hardware; quadro ruim não chega ao adaptador.

## 8. O adaptador USB-CAN no notebook (protocolo "slcan" pela porta COM)

O leitor (`Ft450CanLiveReader`) fala com o **adaptador**, não com a central. Saudação ao abrir a porta:

| Comando | Significado | Resposta esperada |
|---|---|---|
| `C\r` | fecha o CAN (se estava aberto) | `\r` ok · **nada** (ver abaixo) |
| `S8\r` | **1 Mbps** | `\r` ok · **nada** · `BEL` (0x07) = recusou → leitura não entra |
| `Z0\r` | sem carimbo de tempo do adaptador | `\r` ok · **nada** (o CANable ignora o comando) |
| `O\r` | abre o CAN (começa a receber) | `\r` ok · **nada** · `BEL` = recusou |

**O CANable não responde a comando nenhum.** O firmware slcan oficial (normaldotcom/canable-fw para o 1.0 e canable2-fw para o 2.0, que os clones MKS usam) diz: *"This firmware currently does not provide any ACK/NACK feedback for serial commands."* Por isso o leitor trata **silêncio como "ok"** (espera `ReplyTimeoutMs` = 120 ms por comando e segue), só o `BEL` recusa, e registra no log "adaptador não respondeu aos comandos — normal no CANable". Comandos que o CANable aceita: `O`, `C`, `S0`–`S8` (`S9` = 83,3 k no 2.0), `M0`/`M1` (modo normal / só-escuta), `A0`/`A1`, `V` (única resposta: a versão do firmware, como texto), `E` (registro de erro, só no 2.0), `t`/`T`/`r`/`R`. Adaptadores Lawicel clássicos (USBtin, CANUSB) respondem `\r`/`BEL` — o leitor aceita os dois comportamentos. Prova: `Adaptador_mudo_como_o_CANable_abre_e_entrega_sem_esperar_ack`.

Cada quadro chega como uma linha de texto: `T` + ID (8 hex) + DLC (1 hex) + dados (2 hex por byte) + `\r` (ex.: `T14080602803801450…`). `t` = quadro de 11 bits (ignorado: FTCAN é só 29 bits). `SlcanLineParser` faz a leitura; `SlcanLineSplitter` separa linhas, acks (`\r` sozinho) e erros (`BEL`).

Adaptadores que falam slcan e aparecem como porta COM no Windows: **CANable** (firmware slcan) e clones. Alternativas que usam protocolo próprio (ex.: Waveshare USB-CAN-A em modo "transparente") precisariam de outro leitor de linha — `SendInitCommands = false` já existe para adaptador que vem configurado, mas o formato de linha teria de ser conferido. A escolha do adaptador (compra) é decisão do Flávio — painel aberto em 09/10/2026.

Travas de robustez (as mesmas da Injepro): amostra fora de faixa não é entregue; 8 seguidas → religa; queda na serial → religa sozinho (tentativas a cada 2 s); silêncio da ECU por 2 s com adaptador vivo → aviso "CAN sem tráfego" e segura o último valor.

## 9. Como rodar

| O quê | Como |
|---|---|
| Cockpit (.exe) ao vivo com a FT450 | `P1Fast.Cockpit.UI.exe --live --central=ft450` (ou `--ft450`). Os lançadores `P1FAST-AO-VIVO.cmd`, `IR-AO-VIVO-TESTE.cmd` e `IR-AO-VIVO-PRODUCAO.cmd` já passam `--central=ft450`; para voltar à Injepro: `--central=t4000`. |
| Porta COM fixa | `--port=COMx` (sem isso o .exe procura a porta sozinho, como faz com a T4000) |
| **Sonda de motor** (veredito na bancada, sem abrir o .exe) | `p1fast-motor-probe --central=ft450 [--port=COMx] [--espera=600] [--leitura=12] [--bruto=ARQUIVO]` — espera o adaptador aparecer, configura, escuta a rede por N s, imprime estatísticas + 1ª amostra e **grava toda linha crua** em `ft450-can-<data-hora>.txt` (captura para análise offline, como o `p1fast-t4000-capture`). |

Vereditos da sonda: "adaptador ABRIU + FT450 FALANDO na CAN + amostra montada" = caminho validado no hardware; "adaptador ok, NENHUM quadro na rede" = central desligada, fios CAN A invertidos, falta terminador ou FTCAN 2.0 desligado no FTManager.

## 10. O que só a bancada (notebook + adaptador + carro) prova

1. O adaptador comprado abre como porta COM e aceita `S8` (1 Mbps) e `O`.
2. A FT450 realmente transmite 0x600..0x608 com "Pacote fixo de dados" ligado — e o ProductTypeID que ela usa (o código aceita toda a faixa de ECU PowerFT; o documento tabela a FT450 junto com FT600/550 em 0x0281).
3. "Enviar dados de tempo real" traz bateria/avanço/duty/flags no formato esperado (quadro padrão 2 medidas ou FTCAN segmentado).
4. Escalas na prática (RPM, TPS, MAP, temperaturas) contra o display do FTManager.
5. Terminador: com e sem, para registrar o comportamento real da rede do Celta.
6. Religação ao desplugar/replugar o adaptador com o motor ligado.

A captura crua da sonda (`ft450-can-*.txt`) é a prova: dela saem os testes de regressão com dados reais, como foi feito com a Injepro.

## 11. Provas no Mac (sem carro) — 09/10/2026

| Prova | Resultado |
|---|---|
| `SlcanLineParserTests` (8) | leitura/escrita da linha slcan, acks e BEL |
| `FtcanDecoderTests` (17) | **Exemplos 1–4 oficiais do documento batem**; simplificados; segmentação; produtos ignorados; flags |
| `Ft450CanLiveReaderTests` (7) | saudação C/S8/Z0/O; amostra a partir dos quadros; recusa do adaptador; outro aparelho não vira amostra; fora de faixa → religa; **queda na serial → religa e continua entregando**; captura crua; adaptador pré-configurado |
| Bateria completa `P1Fast.Cockpit.Domain.Tests` | 451 aprovados / 1 falha (`PAN_04`, pré-existente desde 06/2026, fora desta obra) |
| `P1Fast.Cockpit.Domain` e `P1Fast.Cockpit.MotorProbe` | compilam com 0 avisos |

Comando: `cd windows/cockpit && DOTNET_ROLL_FORWARD=Major dotnet test P1Fast.Cockpit.Domain.Tests`.

## 12. Arquivos desta obra

| Camada | Arquivo | Papel |
|---|---|---|
| Domain | `FtCanFrame.cs` | quadro CAN cru + leitura dos campos do ID FTCAN |
| Domain | `SlcanLineParser.cs` | linha slcan ↔ quadro; splitter de linhas/acks/BEL; comandos |
| Domain | `FtcanDecoder.cs` | FTCAN 2.0 → estado por DataID → `T3000Sample` |
| Domain | `Ft450CanLiveReader.cs` | leitor ao vivo (canal de bytes abstrato, travas, religação) + canal-fake para testes |
| Domain | `T3000RIBlockParser.cs` | 6 campos aditivos no `T3000Sample` |
| UI | `App.xaml.cs` | `--central=ft450` / `--ft450` (`LaunchOptions.CentralFt450`) |
| UI | `LiveUsbChannel.cs` | a tomada real (porta COM) implementa `IFtCanByteChannel` |
| UI | `MainWindow.Live.cs` | ramo FT450 no supervisor do motor |
| MotorProbe | `Program.cs` | `--central=ft450` com captura crua |
| Lançadores | `*.cmd` | `--central=ft450` |
