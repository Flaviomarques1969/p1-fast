// SupabaseRealtimeChannel — o FIO real pra nuvem (Fase 3, parte de bancada/online).
//
// Implementação REAL do ILiveChannel: fala o protocolo do Supabase Realtime
// (Phoenix sobre WebSocket) — o MESMO canal que o app P1 Fast e a tela do Command
// Box já assistem (web/cockpit/cloud-bridge.js). NENHUMA regra de negócio aqui
// (throttle, fila, reenvio, trava de produção vivem no LivePublisher, no Domain,
// provados por teste). Aqui é só: conectar, entrar no canal, mandar broadcast,
// bater o coração (heartbeat) e dizer se está online.
//
// MORA NO DOMAIN (2026-06-25): a UI (.exe do cockpit) e o console de captura usam
// o MESMO fio. Só transporte (System.Net.WebSockets), sem dependência de Windows —
// roda e é provado fora do carro. Antes vivia em P1Fast.Cockpit.T4000Capture.
//
// Protocolo (igual ao supabase-js):
//   wss://<ref>.supabase.co/realtime/v1/websocket?apikey=<anon>&vsn=1.0.0
//   join:      {topic:"realtime:<canal>", event:"phx_join", payload:{config:{broadcast:{ack:false,self:false}}}, ref}
//   heartbeat: {topic:"phoenix", event:"heartbeat", payload:{}, ref}   (5 s — ver CONFIRMAÇÃO abaixo)
//   broadcast: {topic:"realtime:<canal>", event:"broadcast", payload:{type:"broadcast", event:"sample", payload:{...}}, ref}
//
// Online só vira true quando o servidor confirma a entrada NO NOSSO canal (phx_reply
// ok com o topic E o ref do NOSSO join) — não com um phx_reply qualquer (ex.: o do
// heartbeat, topic "phoenix"). phx_error/phx_close derrubam o online, e um heartbeat
// sem resposta (conexão meia-aberta) também — senão o publisher achava que entregou e
// o ao-vivo se perdia em silêncio (bug de campo 2026-07-09).
//
// PRAZO EM TUDO QUE FALA COM A REDE (teste de rua 2026-10-27: saiu do Wi-Fi para o celular e
// o ao-vivo nunca voltou). Com a rede morta o WebSocket NÃO erra: o envio e o fechamento ficam
// esperando o outro lado e o estado segue Open. Sem prazo, um envio preso segurava a trava de
// envio e o laço da nuvem para sempre — a religação nunca rodava. Agora conectar, enviar e
// fechar desistem sozinhos; envio que desiste = offline (a religação age).
// LIMITE CONHECIDO (auditoria 27/10): o envio só trava depois que o buffer do sistema enche;
// até lá (alguns segundos de amostras) ele "dá certo" com a rede morta e o publisher já tirou
// essas amostras da fila — somem do ao-vivo (o disco guarda). Fechar isso pede confirmação de
// entrega por janela, assunto da fila do ao-vivo, não deste fio.
//
// CONFIRMAÇÃO DE ENTREGA (ensaio no celular 27/10: o hotspot caiu várias vezes e cada queda perdeu até
// 26 s de GPS — o heartbeat de 25 s só percebia a meia-aberta em 25–50 s). Agora: heartbeat de 5 s
// (12 mensagens/min, percebe em 5–10 s) e o canal diz até quando a entrega está CONFIRMADA
// (IConfirmaEntrega): o heartbeat respondido prova que tudo enviado antes dele, no mesmo socket,
// chegou. O GpsLivePublisher guarda o que ainda não foi confirmado e reenvia na religação.
//
// UMA CONEXÃO POR VEZ (auditoria 27/10): duas ConnectAsync sobrepostas (conexão inicial lenta +
// religação) abriam dois sockets e o da perdedora ficava vivo para sempre, com heartbeat próprio.
// Agora a segunda espera a primeira terminar; e Conectando avisa a religação para não disparar.

using System.Net.WebSockets;
using System.Text;
using System.Text.Json;

namespace P1Fast.Cockpit.Domain;

/// <summary>Costura mínima sobre o WebSocket real, pra o canal ser provável fora da
/// rede (fake nos testes). Espelha 1:1 o que o SupabaseRealtimeChannel usa do
/// ClientWebSocket — nada a mais. A implementação de produção é ClientWebSocketAdapter.</summary>
public interface IRealtimeSocket : IDisposable
{
    WebSocketState State { get; }
    Task ConnectAsync(Uri uri, CancellationToken ct);
    ValueTask SendAsync(ReadOnlyMemory<byte> buffer, WebSocketMessageType messageType, bool endOfMessage, CancellationToken ct);
    ValueTask<ValueWebSocketReceiveResult> ReceiveAsync(Memory<byte> buffer, CancellationToken ct);
    Task CloseAsync(WebSocketCloseStatus closeStatus, string? statusDescription, CancellationToken ct);
}

/// <summary>Fio de produção: um ClientWebSocket de verdade. Fininho de propósito —
/// zero lógica, só repassa. É a única parte NÃO exercida pelos testes (é o transporte).</summary>
public sealed class ClientWebSocketAdapter : IRealtimeSocket
{
    private readonly ClientWebSocket _ws = new();
    public WebSocketState State => _ws.State;
    public Task ConnectAsync(Uri uri, CancellationToken ct) => _ws.ConnectAsync(uri, ct);
    public ValueTask SendAsync(ReadOnlyMemory<byte> buffer, WebSocketMessageType messageType, bool endOfMessage, CancellationToken ct)
        => _ws.SendAsync(buffer, messageType, endOfMessage, ct);
    public ValueTask<ValueWebSocketReceiveResult> ReceiveAsync(Memory<byte> buffer, CancellationToken ct)
        => _ws.ReceiveAsync(buffer, ct);
    public Task CloseAsync(WebSocketCloseStatus closeStatus, string? statusDescription, CancellationToken ct)
        => _ws.CloseAsync(closeStatus, statusDescription, ct);
    public void Dispose() => _ws.Dispose();
}

public sealed class SupabaseRealtimeChannel : ILiveChannel, IConfirmaEntrega, IAsyncDisposable
{
    private readonly Uri _wsUri;
    private readonly string _topic;
    private readonly SemaphoreSlim _sendLock = new(1, 1);
    private readonly SemaphoreSlim _conexaoLock = new(1, 1); // uma ConnectAsync por vez
    private int _conectando;                                 // ConnectAsync em curso (ou na fila)
    private readonly Func<IRealtimeSocket> _socketFactory;
    private readonly TimeSpan _heartbeatIntervalo;
    private readonly TimeSpan _envioTimeout;     // enviar (inclui esperar a vez na trava de envio)
    private readonly TimeSpan _conexaoTimeout;   // abrir o WebSocket
    private readonly TimeSpan _fechaTimeout;     // fechar o socket velho na religação

    // _ws e _joined são lidos/escritos por 3 threads (quem chama + laço de recebimento +
    // laço de heartbeat). volatile garante que cada thread veja a última escrita das outras.
    private volatile IRealtimeSocket? _ws;
    private volatile bool _joined;
    private long _ref;
    private string _joinRef = "";          // ref do NOSSO phx_join (só ele confirma a entrada)
    private volatile bool _heartbeatPendente; // heartbeat enviado ainda sem resposta = meia-aberta
    private CancellationTokenSource? _bg;
    private readonly Func<long> _relogioMs;
    private volatile string _hbRef = "";      // ref do heartbeat em voo (só a resposta DELE confirma)
    private long _hbEnviadoMs;                 // relógio quando esse heartbeat entrou no fio
    // conexão + confirmação num objeto só, trocado inteiro (nunca meio a meio)
    private sealed record EstadoConfirmacao(int Conexao, long? AteMs);
    private EstadoConfirmacao _confirmacao = new(0, null);

    public const int HeartbeatSegundosDefault = 5;

    /// <summary>Item 3 da fila da arquitetura (06/11/2026): a TV do box devolveu um recibo (evento 'recibo-tv' no
    /// NOSSO canal) — quanto o dado demorou do carro até ela. Chamado no fio do laço de recebimento: quem ouve
    /// tranca o que precisar (o gravador). Recibo inválido não dispara (ReciboTv.Ler = null).</summary>
    public event Action<ReciboTv>? ReciboTvRecebido;
    public const string EventoReciboTv = "recibo-tv";

    public SupabaseRealtimeChannel(
        string supabaseUrl,
        string anonKey,
        string canal,
        Func<IRealtimeSocket>? socketFactory = null,
        TimeSpan? heartbeatIntervalo = null,
        TimeSpan? envioTimeout = null,
        TimeSpan? conexaoTimeout = null,
        Func<long>? relogioMs = null)
    {
        if (string.IsNullOrWhiteSpace(supabaseUrl)) throw new ArgumentException("URL vazia", nameof(supabaseUrl));
        if (string.IsNullOrWhiteSpace(anonKey))     throw new ArgumentException("chave anon vazia", nameof(anonKey));
        if (string.IsNullOrWhiteSpace(canal))       throw new ArgumentException("canal vazio", nameof(canal));

        var baseWs = supabaseUrl.Replace("https://", "wss://").Replace("http://", "ws://").TrimEnd('/');
        _wsUri = new Uri($"{baseWs}/realtime/v1/websocket?apikey={Uri.EscapeDataString(anonKey)}&vsn=1.0.0");
        _topic = "realtime:" + canal;
        _socketFactory = socketFactory ?? (() => new ClientWebSocketAdapter());
        _heartbeatIntervalo = heartbeatIntervalo ?? TimeSpan.FromSeconds(HeartbeatSegundosDefault);
        _relogioMs = relogioMs ?? (() => Environment.TickCount64);   // o MESMO relógio padrão do GpsLivePublisher
        _envioTimeout   = envioTimeout ?? TimeSpan.FromSeconds(5);
        _conexaoTimeout = conexaoTimeout ?? TimeSpan.FromSeconds(10);
        _fechaTimeout   = TimeSpan.FromSeconds(2);
    }

    public bool Online => _ws?.State == WebSocketState.Open && _joined;

    public TimeSpan HeartbeatIntervalo => _heartbeatIntervalo;

    /// <summary>Conexão atual (sobe a cada socket novo) + instante (relógio injetado) em que o último
    /// heartbeat RESPONDIDO dela entrou no fio (null = nada confirmado ainda), lidos juntos.</summary>
    public ConfirmacaoEntrega Confirmacao
    {
        get { var c = Volatile.Read(ref _confirmacao); return new(c.Conexao, c.AteMs); }
    }

    /// <summary>Socket aberto, entrada no canal pedida e ainda sem confirmação — religar agora
    /// derrubaria a conexão que está chegando (ReligacaoNuvem dá um prazo maior a esse estado).</summary>
    public bool AguardandoEntrada => _ws?.State == WebSocketState.Open && !_joined;

    /// <summary>Há uma ConnectAsync em curso — religar agora só empilharia outra.</summary>
    public bool Conectando => Volatile.Read(ref _conectando) > 0;

    /// <summary>Conecta, entra no canal e liga os laços de recebimento + heartbeat.
    /// Best-effort: lança se nem conectar; quem chama trata e tenta de novo (backoff).
    /// Uma por vez: chamada sobreposta espera a anterior terminar.</summary>
    public async Task ConnectAsync(CancellationToken ct)
    {
        Interlocked.Increment(ref _conectando);
        try
        {
            await _conexaoLock.WaitAsync(ct).ConfigureAwait(false);
            try { await ConectarAsync(ct).ConfigureAwait(false); }
            finally { _conexaoLock.Release(); }
        }
        finally { Interlocked.Decrement(ref _conectando); }
    }

    private async Task ConectarAsync(CancellationToken ct)
    {
        await DisposeSocketAsync().ConfigureAwait(false);
        _joined = false;
        _heartbeatPendente = false;

        var ws = _socketFactory();
        using (var prazo = CancellationTokenSource.CreateLinkedTokenSource(ct))
        {
            prazo.CancelAfter(_conexaoTimeout);
            try { await ws.ConnectAsync(_wsUri, prazo.Token).ConfigureAwait(false); }
            catch (OperationCanceledException) when (!ct.IsCancellationRequested)
            {
                ws.Dispose();
                throw new TimeoutException("conexão com a nuvem passou do prazo");
            }
        }
        _ws = ws;
        // Conexão nova: confirmação só vale no MESMO socket — começa do zero. Troca DEPOIS do _ws: quem
        // ler a conexão nova já escreve no socket novo (só um ConectarAsync por vez, pela _conexaoLock).
        _hbRef = "";
        Volatile.Write(ref _confirmacao, new EstadoConfirmacao(Volatile.Read(ref _confirmacao).Conexao + 1, null));

        // L5: cópia local pros laços — se uma religação trocar _bg no meio, cada laço
        // segue preso ao token da SUA conexão (nunca null/trocado por baixo). E cada laço
        // recebe a SUA instância de socket: uma religação nunca deixa o laço velho derrubar
        // o _joined da conexão nova (só mexe se ainda for o socket ATIVO — MarcarDesconectado).
        var bg = CancellationTokenSource.CreateLinkedTokenSource(ct);
        _bg = bg;
        _ = Task.Run(() => ReceiveLoopAsync(ws, bg.Token));
        _ = Task.Run(() => HeartbeatLoopAsync(ws, bg.Token));

        // Entra no canal (broadcast ack:false / self:false — igual ao cloud-bridge.js).
        // Guarda o ref do join: só o phx_reply com ESTE ref (e o nosso topic) confirma a entrada.
        _joinRef = NextRef();
        await SendRawAsync(new Dictionary<string, object?>
        {
            ["topic"]   = _topic,
            ["event"]   = "phx_join",
            ["payload"] = new { config = new { broadcast = new { ack = false, self = false } } },
            ["ref"]     = _joinRef,
        }, ct).ConfigureAwait(false);
    }

    public async Task<bool> PublishAsync(string evento, object payload, CancellationToken cancellationToken)
    {
        if (!Online) return false;
        var socket = _ws;
        try
        {
            await SendRawAsync(new Dictionary<string, object?>
            {
                ["topic"]   = _topic,
                ["event"]   = "broadcast",
                ["payload"] = new Dictionary<string, object?>
                {
                    ["type"]    = "broadcast",
                    ["event"]   = evento,
                    ["payload"] = payload,
                },
                ["ref"]     = NextRef(),
            }, cancellationToken).ConfigureAwait(false);
            return true; // ack:false => não espera confirmação (igual ao painel)
        }
        catch (OperationCanceledException) { throw; }
        catch { MarcarDesconectado(socket); return false; }
    }

    private string NextRef() => Interlocked.Increment(ref _ref).ToString();

    // Só derruba o online se o socket que falhou/fechou AINDA é o ativo. Sem isto, um laço
    // de uma conexão velha (religação em curso) zerava o _joined da conexão nova (corrida).
    private void MarcarDesconectado(IRealtimeSocket? socket)
    {
        if (ReferenceEquals(_ws, socket)) _joined = false;
    }

    private async Task SendRawAsync(object msg, CancellationToken ct, Action? naVez = null)
    {
        var bytes = JsonSerializer.SerializeToUtf8Bytes(msg);
        using var prazo = CancellationTokenSource.CreateLinkedTokenSource(ct);
        prazo.CancelAfter(_envioTimeout);
        var ws = _ws;
        try
        {
            await _sendLock.WaitAsync(prazo.Token).ConfigureAwait(false);
            try
            {
                ws = _ws ?? throw new InvalidOperationException("socket não conectado");
                naVez?.Invoke();   // já com a vez: tudo que saiu antes desta mensagem já está no fio
                await ws.SendAsync(bytes, WebSocketMessageType.Text, endOfMessage: true, prazo.Token).ConfigureAwait(false);
            }
            finally { _sendLock.Release(); }
        }
        catch (OperationCanceledException) when (!ct.IsCancellationRequested)
        {
            // Prazo estourou (rede morta): este socket não serve mais. Quem chama trata como
            // falha de envio (offline) — nunca como "encerrando".
            MarcarDesconectado(ws);
            throw new TimeoutException("envio para a nuvem passou do prazo");
        }
    }

    private async Task ReceiveLoopAsync(IRealtimeSocket socket, CancellationToken ct)
    {
        var buf = new byte[16 * 1024];
        var acc = new StringBuilder();
        try
        {
            while (!ct.IsCancellationRequested && socket.State == WebSocketState.Open)
            {
                var res = await socket.ReceiveAsync(buf, ct).ConfigureAwait(false);
                if (res.MessageType == WebSocketMessageType.Close) { MarcarDesconectado(socket); break; }
                acc.Append(Encoding.UTF8.GetString(buf, 0, res.Count));
                if (!res.EndOfMessage) continue;

                var texto = acc.ToString();
                acc.Clear();
                TratarMensagem(texto, socket);
            }
        }
        catch (OperationCanceledException) { /* encerrando */ }
        catch { MarcarDesconectado(socket); }
    }

    // Interpreta uma mensagem do servidor:
    //   • phx_reply ok NO NOSSO topic com o ref do NOSSO join  => entrou no canal (online).
    //   • phx_reply no topic "phoenix"                          => resposta do heartbeat (viva).
    //   • phx_error / phx_close no nosso topic                  => saiu do canal (offline).
    private void TratarMensagem(string texto, IRealtimeSocket socket)
    {
        try
        {
            using var doc = JsonDocument.Parse(texto);
            var root = doc.RootElement;
            string? evento = root.TryGetProperty("event", out var ev) ? ev.GetString() : null;
            string? topic  = root.TryGetProperty("topic", out var tp) ? tp.GetString() : null;
            string? refMsg = root.TryGetProperty("ref",   out var rf) && rf.ValueKind == JsonValueKind.String ? rf.GetString() : null;

            switch (evento)
            {
                case "phx_reply":
                    bool ok = root.TryGetProperty("payload", out var pl) &&
                              pl.TryGetProperty("status", out var st) && st.GetString() == "ok";
                    // Resposta do heartbeat (topic phoenix): a conexão respondeu, não está meia-aberta.
                    if (topic == "phoenix")
                    {
                        // Só a resposta do heartbeat em voo, no socket ATIVO, confirma a entrega. Troca
                        // condicionada: se uma religação já trocou o estado, a confirmação velha não entra.
                        if (ok && refMsg is not null && refMsg == _hbRef && ReferenceEquals(_ws, socket))
                        {
                            var atual = Volatile.Read(ref _confirmacao);
                            Interlocked.CompareExchange(ref _confirmacao,
                                atual with { AteMs = Interlocked.Read(ref _hbEnviadoMs) }, atual);
                        }
                        _heartbeatPendente = false;
                        break;
                    }
                    // Confirmação da entrada: SÓ o nosso topic + o ref do NOSSO join. Um phx_reply
                    // de outra coisa (ou de uma conexão velha) não liga o online por engano.
                    if (ok && topic == _topic && refMsg == _joinRef && ReferenceEquals(_ws, socket))
                        _joined = true;
                    break;

                case "phx_error":
                case "phx_close":
                    // Servidor recusou/fechou o NOSSO canal => offline (a religação do dono do
                    // laço da nuvem dispara porque Online passa a ser false).
                    if (topic == _topic || topic is null) MarcarDesconectado(socket);
                    break;

                case "broadcast":
                    // Item 3 (06/11): só o recibo da TV interessa ao notebook; os outros broadcasts do canal
                    // (painel, posição, evento…) seguem ignorados. Só do NOSSO topic.
                    if (topic != _topic) break;
                    if (root.TryGetProperty("payload", out var bp) && bp.ValueKind == JsonValueKind.Object
                        && bp.TryGetProperty("event", out var be) && be.ValueKind == JsonValueKind.String
                        && be.GetString() == EventoReciboTv
                        && bp.TryGetProperty("payload", out var rp)
                        && ReciboTv.Ler(rp) is { } recibo)
                    {
                        try { ReciboTvRecebido?.Invoke(recibo); } catch { /* quem ouve não derruba o laço */ }
                    }
                    break;
            }
        }
        catch { /* mensagem que não interessa — ignora, não derruba o laço */ }
    }

    private async Task HeartbeatLoopAsync(IRealtimeSocket socket, CancellationToken ct)
    {
        try
        {
            while (!ct.IsCancellationRequested && socket.State == WebSocketState.Open)
            {
                await Task.Delay(_heartbeatIntervalo, ct).ConfigureAwait(false);

                // O heartbeat anterior nunca voltou => conexão meia-aberta (o socket escreve mas
                // o outro lado morreu). PublishAsync devolveria true escrevendo no vácuo e o
                // ao-vivo se perdia em silêncio. Derruba o online pra a religação agir.
                if (_heartbeatPendente) { MarcarDesconectado(socket); break; }

                _heartbeatPendente = true;
                var hbRef = NextRef();
                try
                {
                    await SendRawAsync(new Dictionary<string, object?>
                    {
                        ["topic"] = "phoenix", ["event"] = "heartbeat",
                        ["payload"] = new { }, ["ref"] = hbRef,
                    }, ct, naVez: () => { Interlocked.Exchange(ref _hbEnviadoMs, _relogioMs()); _hbRef = hbRef; }).ConfigureAwait(false);
                }
                catch { MarcarDesconectado(socket); break; }
            }
        }
        catch (OperationCanceledException) { /* encerrando */ }
    }

    private async Task DisposeSocketAsync()
    {
        // L5: Cancel + Dispose (antes só Cancel) — cada religação criava um CTS linkado
        // novo e o anterior ficava registrado no token pai pra sempre (vazamento por
        // reconexão). Cancelar primeiro acorda os laços; descartar solta o registro.
        try { _bg?.Cancel(); } catch { }
        try { _bg?.Dispose(); } catch { }
        _bg = null;
        var ws = _ws;
        if (ws is not null)
        {
            try
            {
                if (ws.State == WebSocketState.Open)
                {
                    // Com prazo: com a rede morta o "tchau" nunca é respondido (antes prendia a religação).
                    using var prazo = new CancellationTokenSource(_fechaTimeout);
                    await ws.CloseAsync(WebSocketCloseStatus.NormalClosure, "bye", prazo.Token).ConfigureAwait(false);
                }
            }
            catch { /* já caiu */ }
            ws.Dispose();
            _ws = null;
        }
        _joined = false;
        _heartbeatPendente = false;
    }

    public async ValueTask DisposeAsync()
    {
        // Espera (curto) uma ConnectAsync em curso terminar, senão o socket dela nasceria
        // depois do descarte e ficaria vivo. Quem encerra cancela o token dela, então é rápido.
        bool peguei = await _conexaoLock.WaitAsync(_fechaTimeout + TimeSpan.FromSeconds(1)).ConfigureAwait(false);
        await DisposeSocketAsync().ConfigureAwait(false);
        if (peguei) _conexaoLock.Release();
        _sendLock.Dispose();
        _bg?.Dispose();
    }
}
