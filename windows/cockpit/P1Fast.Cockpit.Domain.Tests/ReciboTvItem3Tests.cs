// Prova do RECIBO DA TV no notebook (item 3 da fila da arquitetura, 06/11/2026, «relógio do GPS em tudo»).
//
// A TV do box (cerebro-tv-sinal.js → recibo(), a cada 10 s pela ponte, evento 'recibo-tv') diz quanto o dado
// demorou do carro até ela. O notebook:
//   1) lê o recibo com desconfiança (vem de fora; qualquer um com a chave anon publica no canal) — ReciboTv.Ler;
//   2) escuta só o evento 'recibo-tv' do NOSSO canal — SupabaseRealtimeChannel.ReciboTvRecebido;
//   3) grava na sessão aberta sem segurá-la — SessionRecorder.EventoDeFora (recibo de 10 em 10 s não pode manter
//      aberta a gravação de um carro desligado, nem abrir gravação no box, nem esconder lacuna do carro).
//
// O recibo «do JS» abaixo foi gerado pelo PRÓPRIO cérebro da TV (node, 06/11 02h2x, script
// scratchpad recibo-js.mjs: 250 pontos a 40 ms, 2 com relogio 'notebook', 1 pacote sem posição) — o contrato
// entre as duas linguagens é testado com a saída de verdade, não com um JSON escrito à mão.

using System;
using System.Linq;
using System.Net.WebSockets;
using System.Text;
using System.Text.Json;
using System.Threading;
using System.Threading.Channels;
using System.Threading.Tasks;
using P1Fast.Cockpit.Domain;
using Xunit;

namespace P1Fast.Cockpit.Domain.Tests;

public class ReciboTvItem3Tests
{
    private const string ReciboDoJs =
        "{\"tv\":\"ab12cd34\",\"versao\":1,\"tvMs\":1793456734120,\"desdeMs\":1793456723920,\"recebidos\":251," +
        "\"pontos\":250,\"pontosGps\":248,\"atrasoAbsMs\":{\"min\":201,\"mediana\":405,\"max\":609}," +
        "\"atrasoRelMs\":{\"min\":0,\"mediana\":203,\"max\":409},\"ultimoTWall\":1793456733680,\"estado\":\"ao-vivo\"}";

    private static ReciboTv? Ler(string json)
    {
        using var doc = JsonDocument.Parse(json);
        return ReciboTv.Ler(doc.RootElement);
    }

    /// <summary>Troca um pedaço do recibo do JS (o teste diz exatamente o que mudou).</summary>
    private static string Trocar(string de, string para)
    {
        Assert.Contains(de, ReciboDoJs);
        return ReciboDoJs.Replace(de, para);
    }

    // ── 1) ReciboTv.Ler ───────────────────────────────────────────────────────

    [Fact]
    public void Ler_ReciboDoCerebroJs_LeTodosOsCampos()
    {
        var r = Ler(ReciboDoJs);
        Assert.NotNull(r);
        Assert.Equal("ab12cd34", r!.Tv);
        Assert.Equal(1793456734120, r.TvMs);
        Assert.Equal(1793456723920, r.DesdeMs);
        Assert.Equal(251, r.Recebidos);
        Assert.Equal(250, r.Pontos);
        Assert.Equal(248, r.PontosGps);
        Assert.Equal(new ResumoAtraso(201, 405, 609), r.AtrasoAbsMs);
        Assert.Equal(new ResumoAtraso(0, 203, 409), r.AtrasoRelMs);
        Assert.Equal(1793456733680, r.UltimoTWall);
        Assert.Equal("ao-vivo", r.Estado);
    }

    [Fact]
    public void Dados_VaiParaAGravacaoComOsMesmosNomesDaTv()
    {
        var r = Ler(ReciboDoJs)!;
        using var doc = JsonDocument.Parse(JsonSerializer.Serialize(r.Dados()));
        var d = doc.RootElement;
        Assert.Equal(1, d.GetProperty("versao").GetInt32());
        Assert.Equal("ab12cd34", d.GetProperty("tv").GetString());
        Assert.Equal(248, d.GetProperty("pontosGps").GetInt32());
        Assert.Equal(405, d.GetProperty("atrasoAbsMs").GetProperty("mediana").GetInt64());
        Assert.Equal(409, d.GetProperty("atrasoRelMs").GetProperty("max").GetInt64());
        Assert.Equal(1793456733680, d.GetProperty("ultimoTWall").GetInt64());
        // ida e volta: o que o notebook grava é lido de novo como o mesmo recibo
        Assert.Equal(r, ReciboTv.Ler(d));
    }

    [Fact]
    public void Ler_TvComCockpitAntigo_SemAtrasoAbsoluto_Vale()
    {
        // Cockpit antigo (relogio 'notebook'): a TV não mede o absoluto → atrasoAbsMs null, pontosGps 0
        var r = Ler(Trocar("\"pontosGps\":248,\"atrasoAbsMs\":{\"min\":201,\"mediana\":405,\"max\":609}",
                           "\"pontosGps\":0,\"atrasoAbsMs\":null"));
        Assert.NotNull(r);
        Assert.Null(r!.AtrasoAbsMs);
        Assert.Equal(0, r.PontosGps);
    }

    [Fact]
    public void Ler_AtrasoNegativo_TvAtrasada_ValeEFicaNegativo()
    {
        // relógio da TV atrás do GPS: o absoluto sai negativo — fica assim (o erro aparece), não vira 0
        var r = Ler(Trocar("{\"min\":201,\"mediana\":405,\"max\":609}", "{\"min\":-120,\"mediana\":-40,\"max\":30}"));
        Assert.Equal(new ResumoAtraso(-120, -40, 30), r!.AtrasoAbsMs);
    }

    [Theory]
    [InlineData("\"versao\":1,", "")]                                   // sem versão
    [InlineData("\"versao\":1,", "\"versao\":2,")]                      // versão que não conhecemos
    [InlineData("\"versao\":1,", "\"versao\":\"1\",")]                  // versão como texto
    [InlineData("\"tvMs\":1793456734120,", "")]                         // sem hora da TV
    [InlineData("\"tvMs\":1793456734120,", "\"tvMs\":0,")]              // hora da TV zerada
    [InlineData("\"recebidos\":251,", "\"recebidos\":-1,")]             // contagem negativa
    [InlineData("\"recebidos\":251,", "\"recebidos\":1000001,")]        // contagem absurda
    [InlineData("\"recebidos\":251,", "\"recebidos\":200,")]            // pontos (250) > recebidos
    [InlineData("\"pontosGps\":248,", "\"pontosGps\":251,")]            // pontosGps > pontos
    [InlineData("\"mediana\":405,\"max\":609}", "\"mediana\":405,\"max\":86400001}")] // atraso > 1 dia = relógio quebrado
    [InlineData("{\"min\":201,\"mediana\":405", "{\"min\":500,\"mediana\":405")]       // min > mediana
    [InlineData("\"mediana\":405,", "\"mediana\":405.5,")]              // mediana quebrada (o JS sempre arredonda)
    [InlineData("\"atrasoRelMs\":{\"min\":0,\"mediana\":203,\"max\":409}", "\"atrasoRelMs\":[0,203,409]")]  // resumo que não é objeto
    [InlineData("\"desdeMs\":1793456723920,", "\"desdeMs\":\"ontem\",")] // desde que não é número
    public void Ler_ForaDoContrato_Null(string de, string para)
    {
        Assert.Null(Ler(Trocar(de, para)));
    }

    [Fact]
    public void Ler_NaoEObjeto_Null()
    {
        Assert.Null(Ler("[1,2,3]"));
        Assert.Null(Ler("\"recibo\""));
        Assert.Null(Ler("null"));
    }

    [Fact]
    public void Ler_TextoLongo_CortaEm40()
    {
        var longo = new string('x', 500);
        var r = Ler(Trocar("\"tv\":\"ab12cd34\"", "\"tv\":\"" + longo + "\""));
        Assert.Equal(ReciboTv.TextoMax, r!.Tv!.Length);
    }

    // ── 2) Canal: só o 'recibo-tv' do NOSSO topic dispara ────────────────────

    private const string Topic = "realtime:cockpit-teste";

    private sealed class FakeSocket : IRealtimeSocket
    {
        private readonly Channel<byte[]> _entrada = Channel.CreateUnbounded<byte[]>();
        public WebSocketState State { get; private set; } = WebSocketState.None;
        public Task ConnectAsync(Uri uri, CancellationToken ct) { State = WebSocketState.Open; return Task.CompletedTask; }
        public ValueTask SendAsync(ReadOnlyMemory<byte> buffer, WebSocketMessageType messageType, bool endOfMessage, CancellationToken ct)
        {
            using var doc = JsonDocument.Parse(Encoding.UTF8.GetString(buffer.Span));
            var root = doc.RootElement;
            if (root.GetProperty("event").GetString() == "phx_join")
                ServidorEnvia($"{{\"topic\":\"{Topic}\",\"event\":\"phx_reply\",\"ref\":\"{root.GetProperty("ref").GetString()}\",\"payload\":{{\"status\":\"ok\"}}}}");
            return ValueTask.CompletedTask;
        }
        public async ValueTask<ValueWebSocketReceiveResult> ReceiveAsync(Memory<byte> buffer, CancellationToken ct)
        {
            var dados = await _entrada.Reader.ReadAsync(ct).ConfigureAwait(false);
            new ReadOnlySpan<byte>(dados).CopyTo(buffer.Span);
            return new ValueWebSocketReceiveResult(dados.Length, WebSocketMessageType.Text, true);
        }
        public Task CloseAsync(WebSocketCloseStatus s, string? d, CancellationToken ct) { State = WebSocketState.Closed; return Task.CompletedTask; }
        public void Dispose() { State = WebSocketState.Closed; _entrada.Writer.TryComplete(); }
        public void ServidorEnvia(string json) => _entrada.Writer.TryWrite(Encoding.UTF8.GetBytes(json));
    }

    private static string Broadcast(string topic, string evento, string payload) =>
        $"{{\"topic\":\"{topic}\",\"event\":\"broadcast\",\"ref\":null,\"payload\":{{\"type\":\"broadcast\",\"event\":\"{evento}\",\"payload\":{payload}}}}}";

    private static async Task<bool> AteAsync(Func<bool> cond, int timeoutMs = 3000)
    {
        var fim = Environment.TickCount64 + timeoutMs;
        while (Environment.TickCount64 < fim) { if (cond()) return true; await Task.Delay(10); }
        return cond();
    }

    /// <summary>Manda as mensagens e, por último, um recibo-tv «marcador» (tvMs 999): quando o marcador chega,
    /// tudo o que veio antes já foi tratado (o laço é um só, em ordem) — sem esperar tempo à toa.</summary>
    private static async Task<ReciboTv[]> RecibosDepoisDe(params string[] mensagens)
    {
        var fake = new FakeSocket();
        await using var canal = new SupabaseRealtimeChannel("https://exemplo.supabase.co", "anon-fake", "cockpit-teste",
            socketFactory: () => fake);
        var recebidos = new System.Collections.Concurrent.ConcurrentQueue<ReciboTv>();
        canal.ReciboTvRecebido += r => recebidos.Enqueue(r);
        await canal.ConnectAsync(CancellationToken.None);
        Assert.True(await AteAsync(() => canal.Online), "canal fake deveria entrar");
        foreach (var m in mensagens) fake.ServidorEnvia(m);
        fake.ServidorEnvia(Broadcast(Topic, "recibo-tv", Trocar("\"tvMs\":1793456734120", "\"tvMs\":999")));
        Assert.True(await AteAsync(() => recebidos.Any(r => r.TvMs == 999)), "o marcador deveria chegar");
        return recebidos.Where(r => r.TvMs != 999).ToArray();
    }

    [Fact]
    public async Task Canal_ReciboTvNoNossoTopic_Dispara()
    {
        var r = await RecibosDepoisDe(Broadcast(Topic, "recibo-tv", ReciboDoJs));
        Assert.Single(r);
        Assert.Equal(248, r[0].PontosGps);
    }

    [Fact]
    public async Task Canal_OutroEventoDoCanal_NaoDispara()
    {
        // 'painel', 'gps' e 'evento' passam pelo canal o tempo todo: só o recibo interessa ao notebook
        var r = await RecibosDepoisDe(
            Broadcast(Topic, "painel", ReciboDoJs),
            Broadcast(Topic, "gps", ReciboDoJs),
            Broadcast(Topic, "evento", ReciboDoJs));
        Assert.Empty(r);
    }

    [Fact]
    public async Task Canal_ReciboDeOutroCanal_NaoDispara()
    {
        var r = await RecibosDepoisDe(Broadcast("realtime:cockpit-bubi-live", "recibo-tv", ReciboDoJs));
        Assert.Empty(r);
    }

    [Fact]
    public async Task Canal_ReciboInvalido_NaoDisparaENaoDerrubaOLaco()
    {
        var r = await RecibosDepoisDe(
            Broadcast(Topic, "recibo-tv", Trocar("\"versao\":1,", "\"versao\":2,")),
            Broadcast(Topic, "recibo-tv", "\"texto\""),
            "{isto nem é json",
            Broadcast(Topic, "recibo-tv", ReciboDoJs));   // depois do lixo, o laço segue vivo
        Assert.Single(r);
    }

    [Fact]
    public async Task Canal_QuemOuveEstoura_LacoSegue()
    {
        var fake = new FakeSocket();
        await using var canal = new SupabaseRealtimeChannel("https://exemplo.supabase.co", "anon-fake", "cockpit-teste",
            socketFactory: () => fake);
        int n = 0;
        canal.ReciboTvRecebido += _ => { Interlocked.Increment(ref n); throw new InvalidOperationException("gravador quebrou"); };
        await canal.ConnectAsync(CancellationToken.None);
        Assert.True(await AteAsync(() => canal.Online));
        fake.ServidorEnvia(Broadcast(Topic, "recibo-tv", ReciboDoJs));
        fake.ServidorEnvia(Broadcast(Topic, "recibo-tv", ReciboDoJs));
        Assert.True(await AteAsync(() => Volatile.Read(ref n) == 2), "o 2º recibo tem de chegar depois do 1º estourar");
        Assert.True(canal.Online);
    }

    // ── 3) Gravador: grava na sessão aberta, sem segurá-la ───────────────────

    private sealed class Relogio
    {
        public double Mono;
        public long Wall = 1_793_456_723_720;
        public void Av(int ms) { Mono += ms; Wall += ms; }
    }

    private static (SessionRecorder g, Relogio r, InMemorySessionStore store) Novo(AutoCaptura? auto = null)
    {
        var r = new Relogio();
        int n = 0;
        var store = new InMemorySessionStore();
        var g = new SessionRecorder(store, now: () => r.Mono, wall: () => r.Wall, gerarId: () => "S" + (++n), auto: auto);
        return (g, r, store);
    }

    private static object Recibo() => Ler(ReciboDoJs)!.Dados();
    private static T3000Sample Motor(int rpm) => new() { Rpm = rpm, Source = "real" };

    private static string? NomeDoEvento(SessionRecord reg)
    {
        if (reg.Tipo != "evento") return null;
        using var doc = JsonDocument.Parse(JsonSerializer.Serialize(reg.Dados));
        return doc.RootElement.GetProperty("nome").GetString();
    }

    [Fact]
    public void Gravador_SemSessao_ReciboNaoAbreGravacao()
    {
        var (g, r, store) = Novo();
        Assert.Null(g.EventoDeFora("recibo-tv", Recibo()));
        r.Av(10_000);
        Assert.Null(g.EventoDeFora("recibo-tv", Recibo()));
        Assert.Null(g.SessaoAtualId);
        Assert.Empty(store.ListarSessoes());
        Assert.False(g.Estado().Gravando);
    }

    [Fact]
    public void Gravador_NoBoxComCapturaAutomatica_ReciboNaoAbre()
    {
        var (g, r, store) = Novo(new AutoCaptura(VOn: 15, VOff: 6, ParadoMs: 12000));
        g.Gps(new AmostraGps(-15.77, -47.89, 0)); r.Av(200);   // parado no box: espera
        Assert.Null(g.EventoDeFora("recibo-tv", Recibo()));
        Assert.Null(g.SessaoAtualId);
        Assert.Empty(store.ListarSessoes());
    }

    [Fact]
    public void Gravador_SessaoAberta_ReciboEntraNaGravacao()
    {
        var (g, r, store) = Novo();
        g.Motor(Motor(3200)); r.Av(1000);
        var reg = g.EventoDeFora("recibo-tv", Recibo());
        Assert.NotNull(reg);
        Assert.Equal("S1", reg!.SessaoId);
        Assert.Equal("recibo-tv", NomeDoEvento(reg));
        Assert.Contains(store.LerSessao("S1"), x => NomeDoEvento(x) == "recibo-tv");
        // o recibo não conta como dado do carro
        Assert.Equal(1, g.Estado().NMotor);
        Assert.Equal(0, g.Estado().NGps);
    }

    [Fact]
    public void Gravador_CarroDesligou_RecibosDe5em5s_NaoSeguramASessao()
    {
        var (g, r, _) = Novo();
        g.Motor(Motor(3200));                      // carro ligado: sessão abre
        SessionResumo? fim = null;
        for (int i = 0; i < 6 && fim is null; i++)  // carro desliga; a TV segue mandando recibo
        {
            r.Av(5000);
            g.EventoDeFora("recibo-tv", Recibo());
            fim = g.Tick();
        }
        Assert.NotNull(fim);
        Assert.Equal("silencio", fim!.MotivoFim);
        Assert.Null(g.SessaoAtualId);
        Assert.Equal(0, fim.MaiorLacunaMs);        // o silêncio do fim não vira «buraco» só porque chegou recibo
        Assert.Equal(0.0, fim.DuracaoS);           // a gravação durou o que o carro mandou (1 amostra)
    }

    [Fact]
    public void Gravador_Controle_EventoNormalDe5em5s_SeguraASessao()
    {
        // controle da prova acima: com Evento (de dentro do carro) a sessão segue aberta — prova que é o
        // EventoDeFora que não segura, não o relógio do teste que está errado
        var (g, r, _) = Novo();
        g.Motor(Motor(3200));
        for (int i = 0; i < 6; i++)
        {
            r.Av(5000);
            g.Evento("recibo-tv", Recibo());
            Assert.Null(g.Tick());
        }
        Assert.Equal("S1", g.SessaoAtualId);
    }

    [Fact]
    public void Gravador_ReciboNoMeioDoBuraco_NaoEscondeALacunaDoCarro()
    {
        var (g, r, _) = Novo();
        g.Motor(Motor(3200));
        r.Av(3000); g.EventoDeFora("recibo-tv", Recibo());   // recibo no meio de um buraco de 6 s do carro
        r.Av(3000); g.Motor(Motor(3200));
        var fim = g.Encerrar("manual")!;
        Assert.Equal(6000, fim.MaiorLacunaMs);
        Assert.Equal(6.0, fim.DuracaoS);                       // a duração vai até o último dado do CARRO
    }

    [Fact]
    public void Gravador_ReciboDepoisDoUltimoDado_NaoEsticaADuracao()
    {
        var (g, r, _) = Novo();
        g.Motor(Motor(3200));
        r.Av(2000); g.Motor(Motor(3200));
        r.Av(4000); g.EventoDeFora("recibo-tv", Recibo());
        var fim = g.Encerrar("manual")!;
        Assert.Equal(2.0, fim.DuracaoS);
    }
}
