// p1fast-motor-probe — veredicto do MOTOR na bancada/pista, sem tocar o .exe/tela.
//
// Duas centrais, mesma ferramenta:
//   • T4000 (Injepro, USB/WinUSB) — padrão histórico: espera a injeção aparecer, abre pelo
//     MESMO canal WinUSB do .exe, lê por N s e imprime as stats + a 1ª amostra.
//   • FT450 (FuelTech, rede CAN) — --central=ft450: espera o adaptador USB-CAN (porta COM)
//     aparecer, abre pela MESMA tomada serial do .exe (LiveUsbChannel), configura o
//     adaptador (slcan, 1 Mbps), escuta a rede por N s, imprime stats + 1ª amostra E grava
//     TODA linha crua recebida num arquivo (captura pra análise offline — é assim que se
//     prova o protocolo contra o carro de verdade, igual ao p1fast-t4000-capture).
//
//   uso: p1fast-motor-probe [--central=t4000|ft450|ft470] [--port=COMx] [--espera=SEGUNDOS]
//   FT470 (26/11/2026): mesmo leitor da FT450 (FTCAN 2.0) — --central=ft470 (ou fueltech) só muda os textos de ajuda e o nome do arquivo.
//                           [--leitura=SEGUNDOS] [--bruto=ARQUIVO]
//   default: central t4000; espera 600 s; lê 12 s; bruto = ft450-can-<data-hora>.txt (só FT450).

using System.IO.Ports;
using P1Fast.Cockpit.Domain;
using P1Fast.Cockpit.UI;

string? Arg(string k) => args.FirstOrDefault(a => a.StartsWith(k))?.Split('=', 2).ElementAtOrDefault(1);
int esperaS  = int.TryParse(Arg("--espera"), out var e) ? e : 600;
int leituraS = int.TryParse(Arg("--leitura"), out var l) ? l : 12;
string central = (Arg("--central") ?? (args.Contains("--ft450") ? "ft450" : "t4000")).Trim().ToLowerInvariant();

if (central is "ft450" or "ft470" or "fueltech")
{
    await SondarFt450Async(central, Arg("--port"), esperaS, leituraS, Arg("--bruto"));
    return;
}

Console.WriteLine($"== p1fast-motor-probe — espera a T4000 plugar (até {esperaS}s), lê {leituraS}s ==");

var deadline = DateTime.UtcNow.AddSeconds(esperaS);
int tick = 0;
while (!WinUsbT3000Channel.Present())
{
    if (DateTime.UtcNow > deadline) { Console.WriteLine($"[VIGIA] desisti: T4000 não apareceu em {esperaS}s."); return; }
    if (tick++ % 10 == 0) Console.WriteLine($"[VIGIA] esperando a T4000 plugar... ({tick}s)");
    await Task.Delay(1000);
}
Console.WriteLine($"[VIGIA] T4000 PRESENTE — abrindo por WinUSB e lendo por {leituraS}s...");

var channel = new WinUsbT3000Channel();
T3000Sample? primeira = null;
long amostras = 0;

var reader = new T3000UsbLiveReader(
    channel,
    onSample: s => { primeira ??= s; amostras++; },
    onStatus: (txt, nivel) => Console.WriteLine($"[STATUS {nivel}] {txt}"),
    onLog:    txt => Console.WriteLine($"[LOG] {txt}"));

using var cts = new CancellationTokenSource(TimeSpan.FromSeconds(leituraS));
try { await reader.RunAsync(cts.Token); }
catch (Exception ex) { Console.WriteLine($"[EXCECAO] {ex.GetType().Name}: {ex.Message}"); }

var st = reader.GetStats();
Console.WriteLine($"== STATS ({leituraS}s) ==");
Console.WriteLine($"  SamplesEmitted    = {st.SamplesEmitted}");
Console.WriteLine($"  BlocksParsed      = {st.BlocksParsed}");
Console.WriteLine($"  ShortBlocks       = {st.ShortBlocks}");
Console.WriteLine($"  BadReads          = {st.BadReads}");
Console.WriteLine($"  Reconnects        = {st.Reconnects}");
Console.WriteLine($"  ReadErrors        = {st.ReadErrors}");
Console.WriteLine($"  HandshakeFailures = {st.HandshakeFailures}");

if (primeira is not null)
{
    var s = primeira;
    Console.WriteLine("== 1ª AMOSTRA ==");
    Console.WriteLine($"  Plausível = {s.LeituraPlausivel}");
    if (!s.LeituraPlausivel) Console.WriteLine($"  Motivos   = {string.Join(", ", s.SanidadeMotivos)}");
    Console.WriteLine($"  {s}");
    Console.WriteLine("\n>>> VEREDICTO: WinUSB ABRIU + handshake OK + bloco RI lido. Caminho do motor VALIDADO no hardware.");
}
else if (st.HandshakeFailures > 0)
    Console.WriteLine("\n>>> VEREDICTO: device presente mas handshake/abertura falhou (ver STATUS acima) — cabo/energia/firmware.");
else
    Console.WriteLine($"\n>>> VEREDICTO: abriu mas nenhum bloco válido em {leituraS}s (motor desligado pode dar implausível; veja blocos/short acima).");

// ───────────────────────────── FT450 (FuelTech, rede CAN) ─────────────────────────────
static async Task SondarFt450Async(string central, string? portaPedida, int esperaS, int leituraS, string? bruto)
{
    bool ft470 = central != "ft450";
    Console.WriteLine($"== p1fast-motor-probe {(ft470 ? "FT470" : "FT450")} — espera o adaptador USB-CAN (COM) até {esperaS}s, escuta a CAN por {leituraS}s ==");
    if (ft470)
    {
        // Guia Técnico CAN FT700/FT470 v1.2, cap. 7 e 9 (docs/hardware/FT470_FTCAN_SPEC.md, seção 3)
        Console.WriteLine("   Pré-requisitos no FuelTech Vision: Minha VCU > Portas CAN > Porta A: LIGADA (vem desligada), FTCAN 2.0,");
        Console.WriteLine("   Dados em tempo real FTCAN 2.0 ligado, Broadcasts legados CAN A ligado, Intervalo de envio 0,01 s;");
        Console.WriteLine("   Gravar na VCU e DESLIGAR/LIGAR a FT470 (a porta só muda ao ligar). Marcha com fonte ativa (senão não é enviada).");
        Console.WriteLine("   Fios: FT470 pino 7 = CAN A+ (branco/vermelho), pino 29 = CAN A− (amarelo/azul), GND do adaptador no negativo.");
    }
    else
    {
        Console.WriteLine("   Pré-requisitos: FTManager → Comunicação CAN → Porta CAN A = FTCAN 2.0 + 'Pacote fixo de dados' ligado;");
        Console.WriteLine("   terminador de 120 Ω na rede; adaptador slcan (CANable ou clone) no notebook.");
    }

    string? porta = null;
    var deadline = DateTime.UtcNow.AddSeconds(esperaS);
    int tick = 0;
    while (porta is null)
    {
        if (!string.IsNullOrWhiteSpace(portaPedida)) { porta = portaPedida; break; }
        string[] portas;
        try { portas = SerialPort.GetPortNames(); } catch { portas = Array.Empty<string>(); }
        if (portas.Length > 0) { Array.Sort(portas, StringComparer.Ordinal); porta = portas[^1]; break; }
        if (DateTime.UtcNow > deadline) { Console.WriteLine($"[VIGIA] desisti: nenhuma porta COM apareceu em {esperaS}s."); return; }
        if (tick++ % 10 == 0) Console.WriteLine($"[VIGIA] esperando o adaptador USB-CAN plugar... ({tick}s)");
        await Task.Delay(1000);
    }

    bruto ??= Path.Combine(Environment.CurrentDirectory, $"{(ft470 ? "ft470" : "ft450")}-can-{DateTime.Now:yyyyMMdd-HHmmss}.txt");
    Console.WriteLine($"[VIGIA] porta {porta} — abrindo; linhas cruas em: {bruto}");

    using var arquivo = new StreamWriter(bruto, append: false) { AutoFlush = false };
    long linhas = 0;
    var t0 = DateTime.UtcNow;
    T3000Sample? primeira = null;
    T3000Sample? ultima = null;
    long amostras = 0;
    long cambio = 0, cambioComMarcha = 0; int rpmMax = 0; var marchas = new SortedSet<int>();

    var reader = new Ft450CanLiveReader(
        new LiveUsbChannel(porta, readTimeoutMs: 50),
        onSample: s => { primeira ??= s; ultima = s; amostras++; },
        onStatus: (txt, nivel) => Console.WriteLine($"[STATUS {nivel}] {txt}"),
        onLog:    txt => Console.WriteLine($"[LOG] {txt}"),
        onRawLine: l => { linhas++; arquivo.WriteLine($"{(DateTime.UtcNow - t0).TotalMilliseconds:F1}\t{l}"); },
        onCambio: l => { cambio++; if (l.Marcha is int m) { cambioComMarcha++; marchas.Add(m); } if (l.Rpm is int r && r > rpmMax) rpmMax = r; });

    using var cts = new CancellationTokenSource(TimeSpan.FromSeconds(leituraS));
    try { await reader.RunAsync(cts.Token); }
    catch (Exception ex) { Console.WriteLine($"[EXCECAO] {ex.GetType().Name}: {ex.Message}"); }
    arquivo.Flush();

    var st = reader.GetStats();
    var d = reader.Decoder.GetStats();
    Console.WriteLine($"== STATS ({leituraS}s) ==");
    Console.WriteLine($"  LinhasCruas       = {linhas}  (arquivo: {bruto})");
    Console.WriteLine($"  FramesTotal       = {st.FramesTotal}");
    Console.WriteLine($"  FramesEcu         = {st.FramesEcu}  (ProductID {(st.EcuProductId.HasValue ? "0x" + st.EcuProductId.Value.ToString("X4") : "—")})");
    Console.WriteLine($"  FramesIgnored     = {st.FramesIgnored}  (outros aparelhos / 11 bits)");
    Console.WriteLine($"  Simplificados     = {d.FramesSimplified}   Medidas = {d.FramesMeasures}   Segmentos ok/descartados = {d.SegmentsCompleted}/{d.SegmentsDiscarded}");
    Console.WriteLine($"  SamplesEmitted    = {st.SamplesEmitted}");
    Console.WriteLine($"  BadSnapshots      = {st.BadSnapshots}");
    Console.WriteLine($"  Reconnects        = {st.Reconnects}   ReadErrors = {st.ReadErrors}   OpenFailures = {st.OpenFailures}   BEL = {st.AdapterErrors}");
    // Câmbio (moldura da redução no monitor do piloto): precisa de ~100 leituras por segundo E da marcha.
    double porSeg = leituraS > 0 ? cambio / (double)leituraS : 0;
    Console.WriteLine($"  Câmbio            = {cambio} leituras ({porSeg:F0}/s; meta ~100/s)   com marcha = {cambioComMarcha}   marchas vistas = {(marchas.Count > 0 ? string.Join(",", marchas) : "nenhuma")}   rpm máx = {rpmMax}");
    if (cambio > 0 && cambioComMarcha == 0)
        Console.WriteLine("  ⚠ MARCHA NÃO CHEGOU: sem ela a moldura da redução não acende. No Vision, a marcha precisa de fonte ativa (detecção de marcha).");
    else if (cambio > 0 && porSeg < 50)
        Console.WriteLine("  ⚠ CÂMBIO ABAIXO DE 50/s: conferir «Dados em tempo real FTCAN 2.0» ligado e o Intervalo de envio da Porta A (0,01 s).");

    if (primeira is not null)
    {
        Console.WriteLine("== 1ª AMOSTRA ==");
        Mostrar(primeira);
        if (ultima is not null && !ReferenceEquals(ultima, primeira)) { Console.WriteLine("== ÚLTIMA AMOSTRA =="); Mostrar(ultima); }
        Console.WriteLine($"\n>>> VEREDICTO: adaptador ABRIU + {(ft470 ? "FT470" : "FT450")} FALANDO na CAN + amostra montada. Caminho do motor VALIDADO no hardware.");
    }
    else if (st.OpenFailures > 0)
        Console.WriteLine("\n>>> VEREDICTO: a porta abriu mas o adaptador recusou a configuração (S8/O) — é slcan mesmo? firmware? outra porta COM?");
    else if (st.FramesTotal == 0)
        Console.WriteLine(ft470
            ? "\n>>> VEREDICTO: adaptador ok, NENHUM quadro na rede — Porta CAN A LIGADA no Vision (vem desligada)? gravou e desligou/ligou a FT470? fios 7/29 invertidos? GND? terminador (medir 60 Ω com tudo desligado)?"
            : "\n>>> VEREDICTO: adaptador ok, NENHUM quadro na rede — central desligada? fios CAN A (+/−) invertidos? falta terminador 120 Ω? FTCAN 2.0 ligado no FTManager?");
    else if (st.FramesEcu == 0)
        Console.WriteLine("\n>>> VEREDICTO: há tráfego, mas nenhum quadro de ECU PowerFT — conferir os IDs no arquivo bruto (29 bits? ProductID na faixa 0x5000..0x5C9F?).");
    else
        Console.WriteLine($"\n>>> VEREDICTO: ECU vista, mas nenhuma amostra plausível em {leituraS}s — ver BadSnapshots/STATUS acima e o arquivo bruto.");

    static void Mostrar(T3000Sample s)
    {
        Console.WriteLine($"  Plausível = {s.LeituraPlausivel}" + (s.LeituraPlausivel ? "" : $"  Motivos = {string.Join(", ", s.SanidadeMotivos)}"));
        Console.WriteLine($"  rpm={s.Rpm} tps={s.TpsPct:F1}% map={s.MapBar:F3}bar ar={s.AirTempC}°C motor={s.WaterTempC}°C óleo={s.OilTempC}°C");
        Console.WriteLine($"  λ={s.Lambda:F3} (cru {s.LambdaWBRaw}) bat={s.BatteryV:F2}V pÓleo={s.OilPressBar:F3}bar pComb={s.FuelPressBar:F3}bar marcha={s.Marcha} vel={s.SpeedKmh:F1}km/h");
        Console.WriteLine($"  avanço={s.IgnicaoAvancoDeg}° dutyA={s.InjecaoDutyAPct}% corte={s.AtuacaoCorteIgnicao}% luzTroca={s.RpmLuzDeMarchaEcu} pedal={s.PedalAceleradorPct:F1}% freio={s.PressaoFreioBar}bar");
        Console.WriteLine($"  alarmes={string.Join(",", s.Alarmes.Where(k => k.Value).Select(k => k.Key))} status={string.Join(",", s.StatusSinais.Where(k => k.Value).Select(k => k.Key))}");
    }
}
