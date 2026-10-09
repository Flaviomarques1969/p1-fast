# P1 Fast — Cockpit Windows nativo

> Pasta criada em 2026-05-09 conforme **ADR-023 amendment 4** (decisão Flávio).
>
> Esta é a versão final do cockpit do piloto que vai rodar no notebook
> 10,5" no painel do carro. Linguagem: **C# (.NET 8) + WinUI 3**.
>
> O protótipo HTML em `web/cockpit/` continua existindo como referência
> visual e como spec dos checks (cada check JS tem equivalente C# aqui).

## Como está organizado

| Pasta | O que tem dentro |
|---|---|
| `P1Fast.Cockpit.Domain/` | **O cérebro do cockpit** — toda a lógica que decide "qual cor o halo deve estar", "quantos LEDs do shift acender", "qual mensagem de alerta mostrar". Não desenha nada na tela. Pode rodar em qualquer computador (Windows, Mac, Linux) pra rodar checks. |
| `P1Fast.Cockpit.Domain.Tests/` | Os checks que provam que o cérebro funciona. Cada regra do cockpit tem um check; cada vez que mudo o cérebro, os checks rodam automaticamente no GitHub e me avisam se quebrei algo. |
| `P1Fast.Cockpit.WinUI/` | **A tela do cockpit** — a parte que desenha shift light, halo, apex, etc. Só existe pra Windows. (Será criada depois que o cérebro estiver 100% pronto.) |

## Como o desenvolvimento acontece

1. Eu escrevo o código aqui no projeto.
2. Salvo com `git push`.
3. O GitHub roda os checks automaticamente num computador deles ("CI").
4. Se algo quebrar, o GitHub me avisa e eu conserto.
5. Quando todo um pedaço grande estiver pronto, gero um instalador Windows (arquivo `.msix`) que você baixa e clica pra instalar no notebook.

**Você não precisa abrir Visual Studio, não precisa compilar nada, não precisa rodar testes.** Tudo isso roda no GitHub e você só vê os resultados — verde (passou) ou vermelho (não passou).

## Central de injeção do Celta: FuelTech FT450 (desde 10/2026)

O Celta trocou a Injepro T4000 pela **FuelTech FT450**. A FT450 não entrega dado pela USB
(ela é só do FTManager): o cockpit lê a **rede CAN** da central (protocolo FTCAN 2.0, 1 Mbps)
por um **adaptador USB-CAN** ligado ao notebook, que aparece como porta COM.

- Ligar no .exe: `--central=ft450` (os lançadores `P1FAST-AO-VIVO.cmd`, `IR-AO-VIVO-TESTE.cmd` e
  `IR-AO-VIVO-PRODUCAO.cmd` já passam isso; voltar à Injepro = `--central=t4000`).
- Veredito na bancada, sem abrir o .exe: `p1fast-motor-probe --central=ft450` (grava a captura crua
  `ft450-can-<data-hora>.txt`).
- Fios: conector A da FT450, pino 15 = CAN A (−), pino 16 = CAN A (+); terminador 120 Ω obrigatório.
- FTManager: Comunicação CAN → Porta CAN A = FTCAN 2.0 + "Pacote fixo de dados" + "Enviar dados de tempo real".
- Tudo o que vem depois da amostra (gravador, nuvem, alertas, luz de marcha) não mudou: a FT450 entrega
  o mesmo `T3000Sample` da Injepro (`Source = "ft450-ftcan"`).

Especificação completa, tabelas do protocolo e o que só o carro prova: **`docs/hardware/FT450_FTCAN_SPEC.md`**.

## Status atual

Em construção. Próximos passos seguem a ordem da ADR-023 amendment 4:

1. ⏳ Portar lógica pura JS → C# (5 módulos: CockpitState, T4000PacketParser, TransportSelector, LiveDataBridge, T4000Provider)
2. ⏳ Configurar GitHub Actions pra rodar checks automaticamente
3. ⏳ Implementar a tela XAML 1:1 com o mockup canônico
4. ⏳ Driver do T4000 (USB) + cliente do cabo iPhone
5. ⏳ Empacotamento `.msix` + instalação no notebook
