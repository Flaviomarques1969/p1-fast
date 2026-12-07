using Microsoft.UI.Xaml;

namespace P1Fast.Cockpit.UI;

/// <summary>
/// Aplicação WinUI 3 do cockpit do piloto. Roda em notebook + tela 10,5"
/// externa invertida no painel — ADR-023 amendments 4 e 5.
///
/// Argumentos de linha de comando:
///   --display-index N   abre fullscreen no monitor N (1-indexado;
///                        Display Settings do Windows usa a mesma
///                        numeração). Sem essa flag, abre janelado no
///                        primário pra desenvolvimento.
/// </summary>
public partial class App : Application
{
    private Window? _window;

    public App()
    {
        InitializeComponent();
        // Item 5 (06/11/2026, «painel do Bruno: não fechar no meio»): erro não tratado derrubava o
        // programa com a gravação aberta (vira órfã «interrompida» só no próximo boot). Agora, antes de
        // cair, a gravação fecha certinha («erro») e o erro fica em p1fast-sessoes/erros-cockpit.log.
        // Não engole o erro: o programa cai como antes (seguir rodando num estado desconhecido é pior).
        UnhandledException += (_, e) => (_window as MainWindow)?.EncerrarGravacaoPorErro(e.Exception, "ui");
        AppDomain.CurrentDomain.UnhandledException += (_, e) =>
            (_window as MainWindow)?.EncerrarGravacaoPorErro(e.ExceptionObject as Exception, "processo");
        // Tarefa de fundo com erro não observado não derruba o .NET 8 — só fica registrada.
        System.Threading.Tasks.TaskScheduler.UnobservedTaskException += (_, e) =>
            MainWindow.RegistrarErro(e.Exception, "tarefa");
    }

    protected override void OnLaunched(LaunchActivatedEventArgs args)
    {
        var options = LaunchOptions.FromCommandLine(Environment.GetCommandLineArgs());
        _window = new MainWindow(options);
        _window.Activate();
    }
}

/// <summary>Configuração resolvida dos argumentos de linha de comando.</summary>
/// <param name="DisplayIndex">Monitor pra abrir em tela cheia (1-indexado).</param>
/// <param name="Demo">--demo liga a demonstração de cenas fixas (dados sintéticos).</param>
/// <param name="Replay">--replay liga o maestro REAL alimentado por uma sessão de
/// pista gravada (motor + GPS). É a Etapa 1 do "ligar o dado real": prova a tela
/// inteira pela pipeline real, sem hardware. Sem --demo nem --replay, a tela espera
/// o dado vivo (USB/GPS) que ainda não está plugado.</param>
/// <param name="ReplayPath">Caminho da sessão .json pra --replay (opcional; sem ele,
/// usa a sessão de Brasília 21/06 em .claude-exec/dados-pista/).</param>
/// <param name="Speed">Multiplicador de velocidade do replay (1 = tempo real).</param>
public sealed record LaunchOptions(
    int? DisplayIndex,
    bool Demo = false,
    bool Replay = false,
    string? ReplayPath = null,
    double Speed = 1.0,
    bool Loop = false,
    bool Windowed = false,
    bool Live = false,
    string? Port = null,
    bool Producao = false,
    string? CarroId = null,
    bool TelaTermicaDemo = false,
    string Central = "t4000",
    string? MonitorCentral = null,
    int? Marchas = null)
{
    /// <summary>Central de injeção do carro: "t4000" (Injepro, USB — padrão histórico) ou
    /// "ft450" (FuelTech, rede CAN por adaptador USB-CAN na porta COM). --central=ft450 ou --ft450.
    /// FT470 (26/11/2026): mesma rede e mesmo protocolo (FTCAN 2.0, Guia Técnico CAN FT700/FT470 v1.2) — "ft470" e "fueltech"
    /// escolhem o MESMO leitor. Spec: docs/hardware/FT470_FTCAN_SPEC.md.</summary>
    public bool CentralFt450 => Central.ToLowerInvariant() is "ft450" or "ft470" or "fueltech";

    /// <summary>Faz parsing dos args do <see cref="Environment.GetCommandLineArgs"/>.</summary>
    public static LaunchOptions FromCommandLine(string[] args)
    {
        int? displayIndex = null;
        var demo = false;
        var replay = false;
        string? replayPath = null;
        var speed = 1.0;
        var loop = false;
        var windowed = false;
        var live = false;
        string? port = null;
        var producao = false;
        string? carroId = null;
        var telaTermicaDemo = false;
        var central = "t4000";
        string? monitorCentral = null;
        int? marchas = null;
        for (var i = 0; i < args.Length; i++)
        {
            var a = args[i];
            if (a.StartsWith("--display-index=", StringComparison.Ordinal))
            {
                if (int.TryParse(a["--display-index=".Length..], out var n) && n >= 1)
                    displayIndex = n;
            }
            else if (a == "--display-index" && i + 1 < args.Length)
            {
                if (int.TryParse(args[i + 1], out var n) && n >= 1)
                    displayIndex = n;
            }
            else if (a == "--demo")
            {
                demo = true;
            }
            else if (a == "--replay")
            {
                replay = true;
            }
            else if (a.StartsWith("--replay=", StringComparison.Ordinal))
            {
                replay = true;
                replayPath = a["--replay=".Length..];
            }
            else if (a.StartsWith("--speed=", StringComparison.Ordinal))
            {
                if (double.TryParse(a["--speed=".Length..], System.Globalization.CultureInfo.InvariantCulture, out var sp) && sp > 0)
                    speed = sp;
            }
            else if (a == "--loop")
            {
                loop = true;
            }
            else if (a == "--windowed")
            {
                windowed = true;
            }
            else if (a == "--live")
            {
                live = true;
            }
            else if (a == "--producao")
            {
                // Modo PRODUÇÃO: publica no canal que o app/Command Box assistem
                // (cockpit-bubi-live). Só liga quando lançado de propósito; sem ele,
                // a nuvem fica no canal de TESTE (seguro). Ordem expressa do Flávio.
                producao = true;
            }
            else if (a.StartsWith("--port=", StringComparison.Ordinal))
            {
                port = a["--port=".Length..];
            }
            else if (a == "--port" && i + 1 < args.Length)
            {
                port = args[i + 1];
            }
            else if (a.StartsWith("--carro-id=", StringComparison.Ordinal))
            {
                // Qual carro ler o plano do stint na nuvem (barra de voltas). Sem ele,
                // usa o Bubi (PlanoStintReader.CarroIdBubi) — mesmo default do p1fast-upload.
                carroId = a["--carro-id=".Length..];
            }
            else if (a == "--carro-id" && i + 1 < args.Length)
            {
                carroId = args[i + 1];
            }
            else if (a == "--tela-termica")
            {
                // Andaime: roda a animação sintética das telas dedicadas de aquecimento/
                // resfriamento (warmup 40→52 vermelho→verde, cooldown 78→54), pra validar
                // o visual sem depender da água cruzar os limiares no replay.
                telaTermicaDemo = true;
            }
            else if (a.StartsWith("--central=", StringComparison.Ordinal))
            {
                // Qual central de injeção ler no --live: "t4000" (Injepro pela USB) ou
                // "ft450" (FuelTech pela rede CAN, adaptador USB-CAN na COM). O Celta
                // trocou a Injepro pela FT450 em 10/2026 — os .cmd já passam --central=ft450.
                central = a["--central=".Length..].Trim().ToLowerInvariant();
            }
            else if (a == "--ft450")
            {
                central = "ft450";
            }
            else if (a == "--ft470")
            {
                central = "ft470";
            }
            else if (a.StartsWith("--monitor-central=", StringComparison.Ordinal))
            {
                // IP(s) do MONITOR CENTRAL (tela do meio do retrovisor, Raspberry 2 — Flávio 06/12/2026), separados por vírgula
                // (carro e bancada, auditoria 07/12: RecadoMonitorCentral.Destinos): com ele, o notebook
                // manda o estado da tela ~30 vezes por segundo (MainWindow.MonitorCentral.cs). Sem ele, não manda nada.
                monitorCentral = a["--monitor-central=".Length..].Trim();
            }
            else if (a.StartsWith("--marchas=", StringComparison.Ordinal)
                     && int.TryParse(a["--marchas=".Length..].Trim(), out var nm) && nm is >= 1 and <= 10)
            {
                // Marchas à frente do câmbio (Flávio 06/12/2026, painel 1954 = C): com elas e a marcha da FuelTech, a luz de
                // troca só some durante a contagem do freio na ÚLTIMA marcha. Sem a opção, some a contagem inteira (como antes).
                marchas = nm;
            }
        }
        return new LaunchOptions(displayIndex, demo, replay, replayPath, speed, loop, windowed, live, port, producao, carroId, telaTermicaDemo, central, monitorCentral, marchas);
    }
}
