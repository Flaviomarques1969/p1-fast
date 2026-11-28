// Ft450CanLiveReader — leitura AO VIVO da FuelTech FT450 pela rede CAN, no notebook.
//
// Irmão do T3000UsbLiveReader (Injepro): a mesma forma — um canal de bytes abstrato
// (a "tomada"), a lógica de protocolo aqui, as travas de robustez e a religação
// automática — mas a conversa é outra:
//   • a FT450 NÃO responde a pedidos; ela TRANSMITE sozinha na rede CAN (1 Mbps, 29 bits),
//     100 Hz nos pacotes simplificados. Não há handshake com a central.
//   • entre a central e o notebook há um adaptador USB-CAN que fala "slcan" pela porta
//     serial (CANable e clones). A saudação é com o ADAPTADOR: "C" (fecha), "S8" (1 Mbps),
//     "Z0" (sem carimbo), "O" (abre). Resposta '\r' = ok, BEL = erro — e SILÊNCIO também é ok:
//     o firmware oficial do CANable (1.0 e 2.0) não responde a comando nenhum ("does not
//     provide any ACK/NACK feedback for serial commands", README normaldotcom/canable-fw e
//     canable2-fw — auditoria de contraponto 09/10/2026). Só o BEL recusa.
//   • cada linha recebida vira um quadro (SlcanLineParser) e entra no FtcanDecoder; a
//     cada EmitIntervalMs (~10 Hz, o ritmo que o cockpit já conhece) sai uma amostra
//     T3000Sample — se chegou dado novo e se passou na sanidade física.
//
// O que fica pra bancada (notebook + carro + adaptador): a tomada física real
// (LiveUsbChannel, porta COM). Tudo o que é LÓGICA se prova aqui com o canal-fake.

using System.Diagnostics;
using System.Text;

namespace P1Fast.Cockpit.Domain;

/// <summary>A "tomada" do adaptador USB-CAN: só transporte de bytes (mesma forma do
/// IT3000UsbChannel). Implementação real = porta serial no projeto da UI.</summary>
public interface IFtCanByteChannel
{
    Task OpenAsync(CancellationToken cancellationToken);
    Task WriteAsync(byte[] data, CancellationToken cancellationToken);
    /// <summary>Lê até buffer.Length bytes. Retorna quantos vieram; 0 = nada agora.</summary>
    Task<int> ReadAsync(byte[] buffer, CancellationToken cancellationToken);
    Task CloseAsync();
}

public sealed record Ft450CanLiveReaderConfig(
    int EmitIntervalMs      = 100,   // ~10 Hz de amostra pro cockpit (a rede chega a 100 Hz)
    int ReadChunkBytes      = 512,
    int IdleDelayMs         = 5,     // pausa quando a serial não trouxe nada (não gira a CPU)
    int SilenceMs           = 2000,  // sem quadro da ECU por este tempo → avisa "CAN sem tráfego"
    int ReconnectIntervalMs = 2000,
    int MaxBadSnapshots     = 8,     // 8 amostras fora de faixa seguidas → religa
    int ReplyTimeoutMs      = 120,   // espera pela resposta a cada comando; o CANable NÃO responde (silêncio = ok), outros Lawicel respondem em ms
    bool SendInitCommands   = true,  // false = adaptador já configurado (ex.: Waveshare em modo transparente)
    int CambioIntervalMs    = 10,    // leitura rápida do câmbio: ~100 por segundo (a conta da redução foi provada a 100/s; FT470, 26/11/2026)
    int GFtLoteMs           = 100)   // G da FT470 em paralelo ao RaceBox (27/11/2026): um lote com TODAS as leituras cruas a cada 100 ms
{
    public static Ft450CanLiveReaderConfig Default { get; } = new();
}

/// <summary>Lote das leituras cruas do G da FT470 (<see cref="LeituraGFt"/>), entregue a cada <c>GFtLoteMs</c> por <c>onGFt</c>.
/// TMono = relógio do leitor na entrega; cada leitura traz a própria hora de chegada (sempre ≤ a do lote).
/// DescartadasAteAgora = leituras perdidas desde o começo (fila cheia ou quadro sem hora) — perda nunca silenciosa.</summary>
public sealed record LoteGFt(double TMono, IReadOnlyList<LeituraGFt> Leituras, long DescartadasAteAgora);

public sealed record Ft450CanLiveReaderStats(
    long FramesTotal,
    long FramesEcu,
    long FramesIgnored,
    long SamplesEmitted,
    long BadSnapshots,
    long Reconnects,
    long ReadErrors,
    long OpenFailures,
    long AdapterErrors,   // BEL do adaptador
    int? EcuProductId);

public sealed class Ft450CanLiveReader
{
    private readonly IFtCanByteChannel _channel;
    private readonly Ft450CanLiveReaderConfig _cfg;
    private readonly Action<T3000Sample>? _onSample;
    private readonly Action<string, string>? _onStatus; // (texto, nível: ok|warn|bad)
    private readonly Action<string>? _onLog;
    private readonly Action<string>? _onRawLine;        // cada linha slcan crua (captura pra análise offline)
    private readonly Action<LeituraCambio>? _onCambio;  // leitura rápida (~100/s) só para a conta da redução do câmbio
    private readonly Action<LoteGFt>? _onGFt;           // G da FT470 em paralelo ao RaceBox (27/11/2026): só gravação, para comparar
    private readonly Func<double> _clock;

    private readonly FtcanDecoder _decoder = new();
    private readonly SlcanLineSplitter _splitter = new();
    private readonly List<string> _linhasPendentes = new();   // linhas lidas durante um comando

    private double _ultimoQuadroEcu = double.NaN;
    private bool _avisouSilencio, _avisouVivo;

    private long _samplesEmitted, _badSnapshotsTotal, _reconnects, _readErrors, _openFailures, _cambioEmitidas, _cambioDescartadas;
    private long _gftLotes, _gftLeituras, _gftErrosDeQuemOuve;
    private int _badSnapshots;
    private bool _religando;

    public Ft450CanLiveReader(
        IFtCanByteChannel channel,
        Ft450CanLiveReaderConfig? config = null,
        Action<T3000Sample>? onSample = null,
        Action<string, string>? onStatus = null,
        Action<string>? onLog = null,
        Func<double>? clock = null,
        Action<string>? onRawLine = null,
        Action<LeituraCambio>? onCambio = null,
        Action<LoteGFt>? onGFt = null)
    {
        ArgumentNullException.ThrowIfNull(channel);
        _channel = channel;
        _cfg = config ?? Ft450CanLiveReaderConfig.Default;
        _onSample = onSample;
        _onStatus = onStatus;
        _onLog = onLog;
        _onRawLine = onRawLine;
        _onCambio = onCambio;
        _onGFt = onGFt;
        _decoder.ColetarG = onGFt is not null;   // sem quem ouça, o decodificador não junta nada
        if (clock is not null) { _clock = clock; }
        else { var sw = Stopwatch.StartNew(); _clock = () => sw.Elapsed.TotalMilliseconds; }
    }

    public FtcanDecoder Decoder => _decoder;

    /// <summary>Leituras rápidas do câmbio entregues / descartadas por estarem fora do físico.</summary>
    public (long Entregues, long Descartadas) CambioStats => (_cambioEmitidas, _cambioDescartadas);

    /// <summary>G da FT470 em paralelo: lotes e leituras entregues, leituras perdidas no decodificador e erros de quem ouve
    /// (o erro de quem ouve é engolido e contado — a gravação paralela nunca derruba a leitura do motor).</summary>
    public (long Lotes, long Leituras, long Descartadas, long ErrosDeQuemOuve) GFtStats
        => (_gftLotes, _gftLeituras, _decoder.GFtDescartadas, _gftErrosDeQuemOuve);

    public Ft450CanLiveReaderStats GetStats()
    {
        var d = _decoder.GetStats();
        return new(
            FramesTotal: d.FramesTotal,
            FramesEcu: d.FramesEcu,
            FramesIgnored: d.FramesIgnored,
            SamplesEmitted: _samplesEmitted,
            BadSnapshots: _badSnapshotsTotal,
            Reconnects: _reconnects,
            ReadErrors: _readErrors,
            OpenFailures: _openFailures,
            AdapterErrors: _splitter.Bells,
            EcuProductId: d.EcuProductId);
    }

    private void Status(string txt, string nivel) => _onStatus?.Invoke(txt, nivel);
    private void Log(string txt) => _onLog?.Invoke(txt);

    /// <summary>Manda um comando slcan e espera o "ok" ('\r' sozinho) ou BEL (erro) dentro do
    /// prazo. Tudo o que chegar no meio passa pelo splitter: quadro que vier junto NÃO se perde
    /// (vai pra fila de linhas pendentes). Sem resposta no prazo = aceita (há firmware que não
    /// responde ao "C" quando já está fechado).</summary>
    private async Task<bool> ComandoAsync(byte[] cmd, bool exigirOk, CancellationToken ct)
    {
        long acks0 = _splitter.Acks, bells0 = _splitter.Bells;
        await _channel.WriteAsync(cmd, ct).ConfigureAwait(false);
        var buf = new byte[256];
        double t0 = _clock();
        while (_clock() - t0 < _cfg.ReplyTimeoutMs)
        {
            int n = await _channel.ReadAsync(buf, ct).ConfigureAwait(false);
            if (n <= 0) { await Task.Delay(1, ct).ConfigureAwait(false); continue; }
            _linhasPendentes.AddRange(_splitter.Feed(buf, n));
            if (_splitter.Bells > bells0) return false;
            if (_splitter.Acks > acks0) return true;
        }
        return !exigirOk;
    }

    /// <summary>Saudação com o ADAPTADOR: fecha, 1 Mbps, sem carimbo, abre.</summary>
    private async Task<bool> InicializarAdaptadorAsync(CancellationToken ct)
    {
        if (!_cfg.SendInitCommands) return true;
        long acks0 = _splitter.Acks;
        await ComandoAsync(SlcanLineParser.CmdClose, exigirOk: false, ct).ConfigureAwait(false);
        if (!await ComandoAsync(SlcanLineParser.CmdBitrate1Mbps, exigirOk: false, ct).ConfigureAwait(false))
        { Log("adaptador recusou S8 (1 Mbps)"); return false; }
        await ComandoAsync(SlcanLineParser.CmdTimestampOff, exigirOk: false, ct).ConfigureAwait(false);
        if (!await ComandoAsync(SlcanLineParser.CmdOpen, exigirOk: false, ct).ConfigureAwait(false))
        { Log("adaptador recusou O (abrir o CAN)"); return false; }
        if (_splitter.Acks == acks0) Log("adaptador não respondeu aos comandos — normal no CANable (firmware slcan sem ACK); só BEL recusa");
        return true;
    }

    private async Task<bool> ReconnectAsync(CancellationToken ct)
    {
        if (_religando) return false;
        _religando = true;
        Status("FuelTech/CAN caiu — religando sozinho…", "bad");
        Log("⚠ leitura caiu. Tentando religar automaticamente…");
        int tent = 0;
        try
        {
            while (!ct.IsCancellationRequested)
            {
                tent++;
                try
                {
                    try { await _channel.CloseAsync().ConfigureAwait(false); } catch { /* já caiu */ }
                    await _channel.OpenAsync(ct).ConfigureAwait(false);
                    if (!await InicializarAdaptadorAsync(ct).ConfigureAwait(false))
                        throw new InvalidOperationException("adaptador USB-CAN recusou a abertura");
                    _reconnects++;
                    Status("conectado — lendo a FuelTech pela CAN", "ok");
                    Log($"✓ FuelTech/CAN religada sozinha (tentativa {tent})");
                    return true;
                }
                catch (OperationCanceledException) { return false; }
                catch (Exception e)
                {
                    if (tent == 1 || tent % 15 == 0) Log($"religando FuelTech/CAN… tentativa {tent} ({e.Message})");
                    try { await Task.Delay(_cfg.ReconnectIntervalMs, ct).ConfigureAwait(false); }
                    catch (OperationCanceledException) { return false; }
                }
            }
            return false;
        }
        finally { _religando = false; }
    }

    /// <summary>Abre a tomada, configura o adaptador e roda o laço até o token ser
    /// cancelado. Se a abertura inicial falhar, NÃO entra no laço (o supervisor retenta).</summary>
    public async Task RunAsync(CancellationToken cancellationToken)
    {
        try
        {
            Status("abrindo o adaptador USB-CAN…", "warn");
            await _channel.OpenAsync(cancellationToken).ConfigureAwait(false);
            if (!await InicializarAdaptadorAsync(cancellationToken).ConfigureAwait(false))
            {
                _openFailures++;
                Status("adaptador USB-CAN recusou a configuração (1 Mbps / abrir)", "bad");
                try { await _channel.CloseAsync().ConfigureAwait(false); } catch { }
                return;
            }
            Status("adaptador pronto — esperando a FuelTech falar na CAN…", "warn");
            Log("adaptador USB-CAN aberto a 1 Mbps — escutando a rede");
        }
        catch (OperationCanceledException) { return; }
        catch (Exception e)
        {
            _openFailures++;
            Status("falha ao abrir o adaptador USB-CAN: " + e.Message, "bad");
            Log("erro: " + e.Message);
            return;
        }

        await ReadLoopAsync(cancellationToken).ConfigureAwait(false);
    }

    /// <summary>Uma linha slcan → quadro → decodificador. Marca a vida da ECU.</summary>
    private void Tratar(string linha)
    {
        _onRawLine?.Invoke(linha);
        var f = SlcanLineParser.ParseLine(linha);
        if (f is null) return;
        // a hora de chegada só serve ao G em paralelo; sem quem ouça, o caminho é o de sempre
        if (!_decoder.Ingest(f.Value, _onGFt is not null ? _clock() : double.NaN)) return;
        _ultimoQuadroEcu = _clock();
        if (!_avisouVivo)
        {
            _avisouVivo = true;
            Status("conectado — lendo a FuelTech pela CAN", "ok");
            Log($"FuelTech falando na rede (ProductID 0x{_decoder.EcuProductId:X4})");
        }
        if (_avisouSilencio) { _avisouSilencio = false; Status("conectado — lendo a FuelTech pela CAN", "ok"); }
    }

    private static bool CambioPlausivel(LeituraCambio l)
    {
        var f = T3000RIBlockParser.FaixasFisicas;
        if (l.Rpm is int r && (r < f["rpm"].Min || r > f["rpm"].Max)) return false;
        if (l.TpsPct is double t && (t < f["tpsPct"].Min || t > f["tpsPct"].Max)) return false;
        if (l.Marcha is int m && (m < -2 || m > 10)) return false;       // protocolo, nota 2: −2 P, −1 R, 0 N, 1..10
        return true;
    }

    private async Task ReadLoopAsync(CancellationToken ct)
    {
        var chunk = new byte[_cfg.ReadChunkBytes];
        double ultimaEmissao = _clock();
        double ultimaCambio = double.NegativeInfinity;
        double ultimaGFt = double.NegativeInfinity;

        while (!ct.IsCancellationRequested)
        {
            try
            {
                if (_linhasPendentes.Count > 0)
                {
                    foreach (var l in _linhasPendentes) Tratar(l);
                    _linhasPendentes.Clear();
                }

                int n = await _channel.ReadAsync(chunk, ct).ConfigureAwait(false);
                if (n > 0)
                {
                    foreach (var linha in _splitter.Feed(chunk, n)) Tratar(linha);
                }
                else
                {
                    try { await Task.Delay(_cfg.IdleDelayMs, ct).ConfigureAwait(false); }
                    catch (OperationCanceledException) { break; }
                }

                double agora = _clock();

                // Silêncio da ECU (adaptador vivo, rede muda): avisa uma vez, segura o último valor.
                if (!double.IsNaN(_ultimoQuadroEcu) && agora - _ultimoQuadroEcu >= _cfg.SilenceMs && !_avisouSilencio)
                {
                    _avisouSilencio = true;
                    Status("CAN sem tráfego da FuelTech (central desligada? porta CAN A desligada no Vision? terminador? fios CAN?)", "warn");
                    Log("sem quadro da ECU há mais de " + _cfg.SilenceMs + " ms");
                }

                // Leitura RÁPIDA do câmbio (~100/s), antes da foto de ~10 Hz (que pode dar «continue»): só rotação/marcha/borboleta,
                // só com leitura nova e dentro do físico (a mesma régua da amostra: rpm 0–12000, borboleta 0–100).
                if (_onCambio is not null && agora - ultimaCambio >= _cfg.CambioIntervalMs && _decoder.CambioDesdeLeitura > 0)
                {
                    ultimaCambio = agora;
                    var lc = _decoder.LerCambio(agora);
                    if (lc is not null)
                    {
                        if (CambioPlausivel(lc)) { _cambioEmitidas++; _onCambio(lc); }
                        else _cambioDescartadas++;
                    }
                }

                // G da FT470 em paralelo ao RaceBox (27/11/2026): a cada ~100 ms, TODAS as leituras cruas que chegaram, cada uma com
                // a sua hora. Sem filtro (é o dado bruto que o comparador julga). Erro de quem ouve é contado e engolido aqui dentro:
                // a gravação paralela nunca pode cair no «leitura interrompida → religa» do motor.
                if (_onGFt is not null && agora - ultimaGFt >= _cfg.GFtLoteMs && _decoder.GFtPendentes > 0)
                {
                    ultimaGFt = agora;
                    var leituras = _decoder.DrenarGFt();
                    _gftLotes++;
                    _gftLeituras += leituras.Count;
                    try { _onGFt(new LoteGFt(agora, leituras, _decoder.GFtDescartadas)); }
                    catch (OperationCanceledException) { throw; }
                    catch { _gftErrosDeQuemOuve++; }
                }

                // Emissão a ~10 Hz, só com dado novo.
                if (agora - ultimaEmissao >= _cfg.EmitIntervalMs && _decoder.MeasuresSinceSnapshot > 0)
                {
                    ultimaEmissao = agora;
                    var s = _decoder.Snapshot(agora);
                    if (s is null) continue;
                    if (s.LeituraPlausivel)
                    {
                        _samplesEmitted++;
                        _badSnapshots = 0;
                        _onSample?.Invoke(s);
                    }
                    else
                    {
                        _badSnapshots++; _badSnapshotsTotal++;
                        if (_badSnapshots == 1)
                        {
                            Status("leitura instável — segurando último valor", "warn");
                            Log($"amostra inválida descartada (fora de faixa: {string.Join(", ", s.SanidadeMotivos)}) — não entregue");
                        }
                        if (_badSnapshots >= _cfg.MaxBadSnapshots)
                        {
                            Log($"{_cfg.MaxBadSnapshots} amostras inválidas seguidas — religando leitura…");
                            _badSnapshots = 0;
                            bool back = await ReconnectAsync(ct).ConfigureAwait(false);
                            if (!back) { Status("leitura encerrada", "bad"); break; }
                        }
                    }
                }
            }
            catch (OperationCanceledException) { break; }
            catch (Exception e)
            {
                _readErrors++;
                Log("leitura interrompida: " + e.Message);
                bool back = await ReconnectAsync(ct).ConfigureAwait(false);
                if (!back) { Status("leitura encerrada", "bad"); break; }
                _badSnapshots = 0;
            }
        }

        // G em paralelo: o resto que chegou depois do último lote sai antes de fechar (o fim da sessão não perde os últimos 100 ms)
        if (_onGFt is not null && _decoder.GFtPendentes > 0)
        {
            var resto = _decoder.DrenarGFt();
            _gftLotes++;
            _gftLeituras += resto.Count;
            try { _onGFt(new LoteGFt(_clock(), resto, _decoder.GFtDescartadas)); } catch { _gftErrosDeQuemOuve++; }
        }

        try { await ComandoAsync(SlcanLineParser.CmdClose, exigirOk: false, CancellationToken.None).ConfigureAwait(false); } catch { /* fechando */ }
    }
}

/// <summary>Canal-fake em memória pra testes: responde aos comandos slcan e entrega
/// as linhas CAN roteiradas em pedaços, como a serial faria.</summary>
public sealed class InMemoryFtCanByteChannel : IFtCanByteChannel
{
    private readonly object _lock = new();
    private readonly Queue<byte> _pending = new();
    private readonly List<string> _escritos = new();
    private readonly int _maxPerRead;
    private bool _everOpened;

    /// <summary>Aberturas que deram certo.</summary>
    public int OpenCount { get; private set; }
    /// <summary>Tentativas de abrir, contando as que falharam (FailNextOpens).</summary>
    public int OpenAttempts { get; private set; }
    public int CloseCount { get; private set; }
    public int FailNextOpens { get; set; }
    public int FailNextReads { get; set; }
    /// <summary>Se true, responde BEL (erro) ao "O" (abrir) — simula adaptador que recusa.</summary>
    public bool RecusarAbrir { get; set; }
    /// <summary>Se true, NÃO responde nada aos comandos — como o firmware oficial do CANable.</summary>
    public bool Mudo { get; set; }
    /// <summary>Comandos recebidos, na ordem (ex.: "C", "S8", "Z0", "O").</summary>
    public IReadOnlyList<string> Escritos { get { lock (_lock) return _escritos.ToArray(); } }

    public InMemoryFtCanByteChannel(int maxPerRead = 64) { _maxPerRead = maxPerRead; }

    /// <summary>Enfileira uma linha slcan crua (sem '\r') como se o adaptador tivesse recebido o quadro.</summary>
    public void EnqueueLine(string linha)
    {
        lock (_lock)
        {
            foreach (var b in Encoding.ASCII.GetBytes(linha)) _pending.Enqueue(b);
            _pending.Enqueue(SlcanLineParser.Ok);
        }
    }

    public void EnqueueFrame(FtCanFrame f) => EnqueueLine(SlcanLineParser.FormatLine(f));

    public void EnqueueRaw(byte[] bytes) { lock (_lock) foreach (var b in bytes) _pending.Enqueue(b); }

    public Task OpenAsync(CancellationToken cancellationToken)
    {
        cancellationToken.ThrowIfCancellationRequested();
        lock (_lock)
        {
            OpenAttempts++;
            if (_everOpened && FailNextOpens > 0) { FailNextOpens--; throw new InvalidOperationException("adaptador ainda não voltou na USB"); }
            OpenCount++;
            _everOpened = true;
        }
        return Task.CompletedTask;
    }

    public Task WriteAsync(byte[] data, CancellationToken cancellationToken)
    {
        cancellationToken.ThrowIfCancellationRequested();
        var cmd = Encoding.ASCII.GetString(data).TrimEnd('\r');
        lock (_lock)
        {
            _escritos.Add(cmd);
            if (cmd == "O" && RecusarAbrir) _pending.Enqueue(SlcanLineParser.Bell);
            else if (!Mudo) _pending.Enqueue(SlcanLineParser.Ok);
        }
        return Task.CompletedTask;
    }

    public Task<int> ReadAsync(byte[] buffer, CancellationToken cancellationToken)
    {
        cancellationToken.ThrowIfCancellationRequested();
        lock (_lock)
        {
            if (FailNextReads > 0) { FailNextReads--; throw new IOException("queda na leitura serial (simulada)"); }
            if (_pending.Count == 0) return Task.FromResult(0);
            int n = Math.Min(Math.Min(buffer.Length, _maxPerRead), _pending.Count);
            for (int i = 0; i < n; i++) buffer[i] = _pending.Dequeue();
            return Task.FromResult(n);
        }
    }

    public Task CloseAsync()
    {
        lock (_lock) { CloseCount++; _pending.Clear(); }
        return Task.CompletedTask;
    }
}
