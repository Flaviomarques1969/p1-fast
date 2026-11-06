// Item 5 da fila da arquitetura (06/11/2026) — «painel do Bruno: a gravação leva o plano do stint».
// Prova, com o envelope REAL de 31/10 (nuvem fvhwltzhytpnhlqbttmd, lido só leitura em 06/11:
// id 9503f43b-a02d-4186-b65a-2016f4d31f50, created_at 2026-10-31 13:56:29.959007+00, piloto
// 0bcf68ea-1898-474f-ae18-a51002e937c2 = «Bubi Marques», 5 voltas, propósito livre):
//   P — a leitura traz o id do envelope, o plano bruto e, sem plano, SEMPRE o motivo;
//   R — «plano do dia» pela hora do GPS (notebook 5 dias atrás não apaga o plano de hoje);
//   G — a gravação escreve o evento 'plano' ao abrir e a cada troca; a ficha final leva o envelope;
//   S — a subida põe na ficha da nuvem envelope_id, piloto_id, plano_stint, envelopes e motivo;
//   31/10 reproduzido: manhã 1, manhã 2 (parada de 12 s no box) e tarde saem com o MESMO envelope.

using System.Globalization;
using System.Net;
using System.Text.Json;
using P1Fast.Cockpit.Domain;
using Xunit;

namespace P1Fast.Cockpit.Domain.Tests;

public class PlanoNaGravacaoItem5Tests
{
    private const string EnvelopeId = "9503f43b-a02d-4186-b65a-2016f4d31f50";
    private const string PilotoId = "0bcf68ea-1898-474f-ae18-a51002e937c2";
    private const string Envelope3110 = """
    [{"id":"9503f43b-a02d-4186-b65a-2016f4d31f50","carro_id":"641a81e7-3192-4e68-8183-b8401f105574","sessao_id":null,
      "created_at":"2026-10-31T13:56:29.959007+00:00",
      "plano_stint":{"modo":"agressivo","ghost":false,"piloto":"0bcf68ea-1898-474f-ae18-a51002e937c2","voltas":5,
                     "carroId":"641a81e7-3192-4e68-8183-b8401f105574","paradas":[],"tipoPneu":"semi-slick 195/50 r15",
                     "proposito":"livre","aprovadoEm":"2026-10-31T13:56:29.911Z"}}]
    """;
    private const string Envelope3110Outro = """
    [{"id":"aaaaaaaa-0000-4000-8000-000000000002","created_at":"2026-10-31T16:20:00+00:00",
      "plano_stint":{"piloto":"0bcf68ea-1898-474f-ae18-a51002e937c2","voltas":8,"paradas":[{"volta":4,"motivo":"pneu"}],
                     "proposito":"livre","aprovadoEm":"2026-10-31T16:20:00Z"}}]
    """;
    private const string Agora3110 = "2026-10-31T13:56:45Z";
    private static readonly long T3110Ms = DateTimeOffset.Parse("2026-10-31T13:56:45Z", CultureInfo.InvariantCulture).ToUnixTimeMilliseconds();

    private static string NovaPasta()
    {
        var dir = Path.Combine(Path.GetTempPath(), "p1fast-i5-" + Guid.NewGuid().ToString("N"));
        Directory.CreateDirectory(dir);
        return dir;
    }

    private static List<JsonElement> EventosPlano(string jsonl)
        => File.ReadLines(jsonl)
            .Select(l => JsonDocument.Parse(l).RootElement.Clone())
            .Where(r => r.GetProperty("Tipo").GetString() == "evento"
                        && r.GetProperty("Dados").GetProperty("nome").GetString() == "plano")
            .Select(r => r.GetProperty("Dados").GetProperty("dados"))
            .ToList();

    private static string? Txt(JsonElement e, string p)
        => e.TryGetProperty(p, out var v) && v.ValueKind == JsonValueKind.String ? v.GetString() : null;

    // ── P: leitura ───────────────────────────────────────────────────────────────

    [Fact]
    public void I5_P1_envelope_real_de_31_10_traz_id_piloto_e_plano_bruto()
    {
        var l = PlanoStintParser.LerDaRespostaNuvem(Envelope3110, Agora3110);
        Assert.NotNull(l.Plano);
        Assert.Null(l.Motivo);
        Assert.Equal(EnvelopeId, l.EnvelopeId);
        Assert.Equal(EnvelopeId, l.Plano!.EnvelopeId);
        Assert.Equal(PilotoId, l.Plano.Piloto);
        Assert.Equal(5, l.Plano.Voltas);
        using var bruto = JsonDocument.Parse(l.Plano.PlanoJson!);
        Assert.Equal("semi-slick 195/50 r15", bruto.RootElement.GetProperty("tipoPneu").GetString());
        Assert.Equal("agressivo", bruto.RootElement.GetProperty("modo").GetString());
        // o atalho antigo continua igual (barra intacta)
        Assert.Equal(5, PlanoStintParser.DaRespostaNuvem(Envelope3110, Agora3110)!.Voltas);
    }

    [Theory]
    [InlineData(null, MotivoSemPlano.RespostaVazia, null)]
    [InlineData("[]", MotivoSemPlano.SemEnvelope, null)]
    [InlineData("{oops", MotivoSemPlano.JsonInvalido, null)]
    [InlineData("""[{"id":"e1","created_at":"2026-10-31T13:56:29Z"}]""", MotivoSemPlano.EnvelopeSemPlano, "e1")]
    [InlineData("""[{"id":"e2","created_at":"2026-10-30T13:56:29Z","plano_stint":{"voltas":5}}]""", MotivoSemPlano.ForaDoDia, "e2")]
    [InlineData("""[{"id":"e3","created_at":"2026-10-31T13:56:29Z","plano_stint":{"voltas":0}}]""", MotivoSemPlano.PlanoInvalido, "e3")]
    [InlineData("""[{"id":"e4","created_at":"2026-10-31T13:56:29Z","plano_stint":{"voltas":5,"proposito":"treinar"}}]""", MotivoSemPlano.PlanoInvalido, "e4")]
    public void I5_P2_sem_plano_sempre_tem_motivo(string? corpo, string motivo, string? envelope)
    {
        var l = PlanoStintParser.LerDaRespostaNuvem(corpo, Agora3110);
        Assert.Null(l.Plano);
        Assert.Equal(motivo, l.Motivo);
        Assert.Equal(envelope, l.EnvelopeId);
    }

    private sealed class Stub : HttpMessageHandler
    {
        private readonly Func<HttpResponseMessage> _r;
        public Stub(Func<HttpResponseMessage> r) => _r = r;
        protected override Task<HttpResponseMessage> SendAsync(HttpRequestMessage q, CancellationToken ct) => Task.FromResult(_r());
    }

    [Fact]
    public async Task I5_P3_leitor_diz_o_motivo_http_sem_rede_e_carro_vazio()
    {
        var r500 = new PlanoStintReader(new HttpClient(new Stub(() => new HttpResponseMessage(HttpStatusCode.InternalServerError))), "k");
        Assert.Equal("http-500", (await r500.LerAsync(PlanoStintReader.CarroIdBubi, agoraIso: Agora3110)).Motivo);
        var caiu = new PlanoStintReader(new HttpClient(new Stub(() => throw new HttpRequestException("sem rede"))), "k");
        Assert.Equal(MotivoSemPlano.SemRede, (await caiu.LerAsync(PlanoStintReader.CarroIdBubi, agoraIso: Agora3110)).Motivo);
        Assert.Equal(MotivoSemPlano.CarroVazio, (await caiu.LerAsync("  ", agoraIso: Agora3110)).Motivo);
        var ok = new PlanoStintReader(new HttpClient(new Stub(() => new HttpResponseMessage(HttpStatusCode.OK) { Content = new StringContent(Envelope3110) })), "k");
        var l = await ok.LerAsync(PlanoStintReader.CarroIdBubi, agoraIso: Agora3110);
        Assert.Equal(EnvelopeId, l.Plano!.EnvelopeId);
        Assert.Null(await caiu.BuscarAsync(PlanoStintReader.CarroIdBubi, agoraIso: Agora3110));   // atalho antigo: null, nunca lança
    }

    // ── R: plano do dia pela hora do GPS ─────────────────────────────────────────

    [Fact]
    public void I5_R1_notebook_5_dias_atras_hora_do_gps_mantem_o_plano_de_hoje()
    {
        long atras = (long)TimeSpan.FromDays(5).TotalMilliseconds;
        long notebook = T3110Ms - atras;                       // relógio do Windows 5 dias atrás (como em 05/11)
        const long mono = 1_000_000;
        var relogio = new RelogioGps(() => (notebook, mono));
        relogio.CarimbarRajada(new long[] { 1000 }, new long?[] { T3110Ms }, notebook, mono);   // 1 quadro com UTC
        Assert.True(relogio.TemDiferenca);

        string pelaHoraDoNotebook = DateTimeOffset.FromUnixTimeMilliseconds(notebook).ToString("O", CultureInfo.InvariantCulture);
        string pelaHoraDoGps = DateTimeOffset.FromUnixTimeMilliseconds(relogio.AgoraMs()).ToString("O", CultureInfo.InvariantCulture);
        Assert.Equal(MotivoSemPlano.ForaDoDia, PlanoStintParser.LerDaRespostaNuvem(Envelope3110, pelaHoraDoNotebook).Motivo);   // controle: o defeito
        Assert.Equal(EnvelopeId, PlanoStintParser.LerDaRespostaNuvem(Envelope3110, pelaHoraDoGps).Plano!.EnvelopeId);          // o conserto
    }

    // ── G: gravação ──────────────────────────────────────────────────────────────

    private sealed class Pista
    {
        public double Mono;
        public long Wall = T3110Ms;
        public readonly string Pasta = NovaPasta();
        public readonly SessionRecorder Rec;
        private int _n;
        public Pista(Func<string, ISessionStore>? loja = null)
            => Rec = new SessionRecorder(loja?.Invoke(Pasta) ?? new FileSessionStore(Pasta), now: () => Mono, wall: () => Wall,
                                         gerarId: () => "sessao-i5-" + (++_n), auto: new AutoCaptura());
        public void Andar(double segundos, double kmh)
        {
            for (int i = 0; i < segundos * 10; i++)
            {
                Rec.Gps(new { lat = -15.77, lon = -47.93 }, velKmh: kmh);
                Mono += 100; Wall += 100;
                Rec.Tick();
            }
        }
        public string Jsonl(string id) => Path.Combine(Pasta, id + ".jsonl");
        public string Meta(string id) => Path.Combine(Pasta, id + ".meta.json");
    }

    [Fact]
    public void I5_G1_gravacao_abre_com_o_plano_em_vigor_logo_no_comeco()
    {
        var p = new Pista();
        var plano = PlanoStintParser.LerDaRespostaNuvem(Envelope3110, Agora3110).Plano;
        p.Rec.DefinirPlano(plano);
        p.Andar(5, 40);
        p.Rec.Encerrar("manual");
        var linhas = File.ReadLines(p.Jsonl("sessao-i5-1")).ToList();
        Assert.Contains("\"nome\":\"plano\"", linhas[0] + linhas[1]);                 // nos 2 primeiros registros
        var ev = Assert.Single(EventosPlano(p.Jsonl("sessao-i5-1")));
        Assert.Equal(EnvelopeId, Txt(ev, "envelopeId"));
        Assert.Equal(PilotoId, Txt(ev, "pilotoId"));
        Assert.Equal("2026-10-31T13:56:29.959007+00:00", Txt(ev, "envelopeCriadoEm"));
        Assert.Equal("semi-slick 195/50 r15", ev.GetProperty("plano").GetProperty("tipoPneu").GetString());
        Assert.Equal(JsonValueKind.Null, ev.GetProperty("motivo").ValueKind);
    }

    [Fact]
    public void I5_G2_troca_no_meio_grava_de_novo_e_o_mesmo_plano_nao_regrava()
    {
        var p = new Pista();
        var a = PlanoStintParser.LerDaRespostaNuvem(Envelope3110, Agora3110).Plano;
        var b = PlanoStintParser.LerDaRespostaNuvem(Envelope3110Outro, Agora3110).Plano;
        p.Rec.DefinirPlano(a);
        p.Andar(3, 40);
        for (int i = 0; i < 5; i++) p.Rec.DefinirPlano(a);    // leitura de 15 s repetindo o mesmo envelope
        p.Andar(3, 40);
        p.Rec.DefinirPlano(b);                                  // plano desta ida chegou atrasado
        p.Andar(3, 40);
        var resumo = p.Rec.Encerrar("manual");
        var evs = EventosPlano(p.Jsonl("sessao-i5-1"));
        Assert.Equal(2, evs.Count);
        Assert.Equal(EnvelopeId, Txt(evs[0], "envelopeId"));
        Assert.Equal("aaaaaaaa-0000-4000-8000-000000000002", Txt(evs[1], "envelopeId"));
        Assert.Equal("aaaaaaaa-0000-4000-8000-000000000002", resumo!.EnvelopeId);   // o que valia no fim
    }

    [Fact]
    public void I5_G3_sem_plano_grava_null_com_o_motivo_e_troca_quando_a_leitura_chega()
    {
        var p = new Pista();
        p.Rec.DefinirPlano(null, MotivoSemPlano.AindaNaoLido);
        p.Andar(3, 40);
        p.Rec.DefinirPlano(PlanoStintParser.LerDaRespostaNuvem(Envelope3110, Agora3110).Plano);
        p.Andar(3, 40);
        p.Rec.Encerrar("manual");
        var evs = EventosPlano(p.Jsonl("sessao-i5-1"));
        Assert.Equal(2, evs.Count);
        Assert.Equal(JsonValueKind.Null, evs[0].GetProperty("envelopeId").ValueKind);
        Assert.Equal(JsonValueKind.Null, evs[0].GetProperty("plano").ValueKind);
        Assert.Equal(MotivoSemPlano.AindaNaoLido, Txt(evs[0], "motivo"));
        Assert.Equal(EnvelopeId, Txt(evs[1], "envelopeId"));

        var q = new Pista();
        q.Rec.DefinirPlano(null);                               // sem motivo dito → nunca vazio
        q.Andar(3, 40);
        q.Rec.Encerrar("manual");
        Assert.Equal(MotivoSemPlano.SemRede, Txt(Assert.Single(EventosPlano(q.Jsonl("sessao-i5-1"))), "motivo"));
    }

    [Fact]
    public void I5_G4_gravador_sem_leitor_de_plano_fica_como_antes()
    {
        var p = new Pista();
        p.Andar(3, 40);
        var r = p.Rec.Encerrar("manual");
        Assert.Empty(EventosPlano(p.Jsonl("sessao-i5-1")));
        Assert.Null(r!.EnvelopeId);
        Assert.False(PlanoNaGravacao.Resumir(File.ReadLines(p.Jsonl("sessao-i5-1"))).TemEvento);
    }

    [Fact]
    public void I5_G5_ficha_fechada_no_disco_leva_envelope_e_piloto()
    {
        var p = new Pista();
        p.Rec.DefinirPlano(PlanoStintParser.LerDaRespostaNuvem(Envelope3110, Agora3110).Plano);
        p.Andar(3, 40);
        p.Rec.Encerrar("erro");
        using var meta = JsonDocument.Parse(File.ReadAllText(p.Meta("sessao-i5-1")));
        Assert.Equal(EnvelopeId, meta.RootElement.GetProperty("EnvelopeId").GetString());
        Assert.Equal(PilotoId, meta.RootElement.GetProperty("PilotoId").GetString());
        Assert.Equal("erro", meta.RootElement.GetProperty("MotivoFim").GetString());
        Assert.Equal("encerrada", meta.RootElement.GetProperty("Status").GetString());
    }

    [Fact]
    public void I5_G6_plano_do_proximo_stint_lido_com_o_carro_rodando_nao_entra_na_gravacao_em_curso()
    {
        var p = new Pista();
        var troca = new TrocaPlanoStint();
        var l1 = PlanoStintParser.LerDaRespostaNuvem(Envelope3110, Agora3110);
        troca.Avaliar(l1.Plano, carroNaPista: false);
        p.Rec.DefinirPlano(troca.Atual);
        p.Andar(5, 60);
        // com o carro na pista, o chefe já aprova o PRÓXIMO stint (criado bem depois do início da ida)
        var l2 = PlanoStintParser.LerDaRespostaNuvem(Envelope3110Outro, Agora3110);
        var inicioIda = DateTimeOffset.Parse("2026-10-31T14:11:22Z", CultureInfo.InvariantCulture);
        Assert.Null(troca.Avaliar(l2.Plano, carroNaPista: true, inicioIdaUtc: inicioIda));
        Assert.NotNull(troca.Pendente);
        p.Rec.DefinirPlano(troca.Atual);                       // a tela passa o da barra, não o pendente
        p.Andar(5, 60);
        var r = p.Rec.Encerrar("manual");
        Assert.Equal(EnvelopeId, r!.EnvelopeId);
        Assert.Single(EventosPlano(p.Jsonl("sessao-i5-1")));
    }

    // ── 31/10 reproduzido + subida ───────────────────────────────────────────────

    [Fact]
    public void I5_G7_reproduz_31_10_manha1_manha2_e_tarde_saem_com_o_mesmo_envelope_na_ficha_da_nuvem()
    {
        var p = new Pista();
        var troca = new TrocaPlanoStint();
        p.Rec.DefinirPlano(troca.Atual, MotivoSemPlano.AindaNaoLido);        // boot ~08h, antes de qualquer leitura

        // 10:56 (Brasília): o celular aprova o plano; carro parado no box → entra na barra e no gravador
        var leitura = PlanoStintParser.LerDaRespostaNuvem(Envelope3110, Agora3110);
        troca.Avaliar(leitura.Plano, carroNaPista: false);
        p.Rec.DefinirPlano(troca.Atual, troca.Atual is null ? leitura.Motivo : null);

        p.Andar(60, 120);                       // manhã 1
        p.Andar(13, 0);                         // parada de 12 s no box → fecha («parado»)
        for (int i = 0; i < 3; i++)             // leituras de 15 s no box: mesmo envelope
        {
            troca.Avaliar(PlanoStintParser.LerDaRespostaNuvem(Envelope3110, Agora3110).Plano, carroNaPista: false);
            p.Rec.DefinirPlano(troca.Atual);
        }
        p.Andar(60, 120);                       // manhã 2
        p.Andar(13, 0);
        p.Mono += 2 * 3600_000; p.Wall += 2 * 3600_000;   // almoço
        p.Andar(60, 130);                       // tarde
        p.Rec.Encerrar("fechou-app");

        var ids = new[] { "sessao-i5-1", "sessao-i5-2", "sessao-i5-3" };
        foreach (var id in ids)
        {
            Assert.True(File.Exists(p.Jsonl(id)), id);
            var plano = PlanoNaGravacao.Resumir(File.ReadLines(p.Jsonl(id)));
            Assert.True(plano.TemEvento, id);
            Assert.Equal(EnvelopeId, plano.EnvelopeId);
            Assert.Equal(PilotoId, plano.PilotoId);
            Assert.Equal(new[] { EnvelopeId }, plano.Envelopes);
            Assert.Null(plano.Motivo);

            var meta = new Dictionary<string, object?> { ["carro_id"] = "641a81e7-3192-4e68-8183-b8401f105574" };
            PlanoNaGravacao.PreencherMeta(meta, plano);
            using var ficha = JsonDocument.Parse(JsonSerializer.Serialize(meta));   // como a subida serializa
            Assert.Equal(EnvelopeId, ficha.RootElement.GetProperty("envelope_id").GetString());
            Assert.Equal(PilotoId, ficha.RootElement.GetProperty("piloto_id").GetString());
            Assert.Equal(5, ficha.RootElement.GetProperty("plano_stint").GetProperty("voltas").GetInt32());
            Assert.Equal("livre", ficha.RootElement.GetProperty("plano_stint").GetProperty("proposito").GetString());
            Assert.Equal(EnvelopeId, ficha.RootElement.GetProperty("envelopes")[0].GetString());
            Assert.Equal(JsonValueKind.Null, ficha.RootElement.GetProperty("plano_motivo").ValueKind);
            using var m = JsonDocument.Parse(File.ReadAllText(p.Meta(id)));
            Assert.Equal(EnvelopeId, m.RootElement.GetProperty("EnvelopeId").GetString());
        }
        Assert.False(File.Exists(p.Jsonl("sessao-i5-4")));
    }

    [Fact]
    public void I5_S1_subida_sem_plano_leva_o_motivo_e_gravacao_antiga_nao_mexe_na_ficha()
    {
        var p = new Pista();
        p.Rec.DefinirPlano(null, MotivoSemPlano.SemChave);
        p.Andar(3, 40);
        p.Rec.Encerrar("manual");
        var sem = PlanoNaGravacao.Resumir(File.ReadLines(p.Jsonl("sessao-i5-1")));
        Assert.True(sem.TemEvento);
        Assert.Null(sem.EnvelopeId);
        Assert.Equal(MotivoSemPlano.SemChave, sem.Motivo);
        var meta = new Dictionary<string, object?>();
        PlanoNaGravacao.PreencherMeta(meta, sem);
        Assert.Equal(MotivoSemPlano.SemChave, meta["plano_motivo"]);
        Assert.Null(meta["envelope_id"]);

        // gravação antiga (sem evento 'plano'): a ficha fica exatamente como antes
        var antiga = new Dictionary<string, object?> { ["carro_id"] = "x" };
        PlanoNaGravacao.PreencherMeta(antiga, PlanoNaGravacao.Resumir(new[]
        {
            """{"SessaoId":"s","Seq":1,"Tipo":"gps","TWall":1,"TMono":1,"Dados":{"lat":1},"RawHex":null}""",
            """{"SessaoId":"s","Seq":2,"Tipo":"evento","TWall":2,"TMono":2,"Dados":{"nome":"relogio","dados":{"fonte":"gps"}},"RawHex":null}""",
        }));
        Assert.Equal(new[] { "carro_id" }, antiga.Keys.ToArray());

        // vários envelopes na mesma gravação: em ordem, sem repetir; vale o último
        var varios = PlanoNaGravacao.Resumir(new[]
        {
            """{"Tipo":"evento","Dados":{"nome":"plano","dados":{"envelopeId":"A","pilotoId":"p1","plano":{"voltas":5}}}}""",
            """{"Tipo":"evento","Dados":{"nome":"plano","dados":{"envelopeId":null,"motivo":"sem-rede"}}}""",
            """{"Tipo":"evento","Dados":{"nome":"plano","dados":{"envelopeId":"B","pilotoId":"p2","plano":{"voltas":8}}}}""",
            """{"Tipo":"evento","Dados":{"nome":"plano","dados":{"envelopeId":"A","pilotoId":"p1","plano":{"voltas":5}}}}""",
            "linha torta {",
        });
        Assert.Equal(new[] { "A", "B" }, varios.Envelopes);
        Assert.Equal("A", varios.EnvelopeId);
        Assert.Equal("p1", varios.PilotoId);
        Assert.Null(varios.Motivo);
    }

    [Fact]
    public void I5_S2_ficha_leva_o_ultimo_plano_em_vigor_e_o_plano_bruto_dele()
    {
        // plano trocou no meio da gravação (A → B): a ficha diz B (o que valia no fim), com o piloto e o plano de B
        var r = PlanoNaGravacao.Resumir(new[]
        {
            """{"Tipo":"evento","Dados":{"nome":"plano","dados":{"envelopeId":"A","pilotoId":"p1","plano":{"voltas":5}}}}""",
            """{"Tipo":"evento","Dados":{"nome":"plano","dados":{"envelopeId":"B","pilotoId":"p2","plano":{"voltas":8}}}}""",
        });
        Assert.Equal("B", r.EnvelopeId);
        Assert.Equal("p2", r.PilotoId);
        Assert.Equal(8, r.PlanoStint!.Value.GetProperty("voltas").GetInt32());
        Assert.Equal(new[] { "A", "B" }, r.Envelopes);

        // um evento sem plano DEPOIS de um com plano não apaga o plano (motivo só quando a gravação inteira ficou sem)
        var depois = PlanoNaGravacao.Resumir(new[]
        {
            """{"Tipo":"evento","Dados":{"nome":"plano","dados":{"envelopeId":"A","pilotoId":"p1","plano":{"voltas":5}}}}""",
            """{"Tipo":"evento","Dados":{"nome":"plano","dados":{"envelopeId":null,"motivo":"fora-do-dia"}}}""",
        });
        Assert.Equal("A", depois.EnvelopeId);
        Assert.Null(depois.Motivo);
    }

    // ── F: consertos do laudo do revisor (06/11/2026, revisor-item-5-20261106.md, achados 1, 2 e 3) ──────────

    private const string Envelope0111 = """
    [{"id":"bbbbbbbb-0000-4000-8000-000000000003","created_at":"2026-11-01T15:00:00+00:00",
      "plano_stint":{"piloto":"0bcf68ea-1898-474f-ae18-a51002e937c2","voltas":6,"paradas":[],
                     "proposito":"livre","aprovadoEm":"2026-11-01T15:00:00Z"}}]
    """;

    private static void SemPlano(string motivo, (PlanoStint? Plano, string? Motivo) r)
    {
        Assert.Null(r.Plano);
        Assert.Equal(motivo, r.Motivo);
    }

    [Fact]
    public void I5_F1_plano_lido_e_pendente_com_a_barra_vazia_grava_plano_pendente_e_nao_sem_rede()
    {
        // achado 1: o 1º plano do dia é aprovado mais de 3 min depois de o carro sair; a nuvem respondeu COM plano,
        // ele fica pendente e a barra continua vazia → a gravação diz «plano-pendente» (antes saía «sem-rede», inventado)
        var p = new Pista();
        var troca = new TrocaPlanoStint();
        p.Rec.DefinirPlano(troca.Atual, MotivoSemPlano.AindaNaoLido);
        p.Andar(5, 60);
        var l = PlanoStintParser.LerDaRespostaNuvem(Envelope3110Outro, "2026-10-31T16:20:30Z");
        Assert.NotNull(l.Plano);
        Assert.Null(l.Motivo);
        Assert.Null(troca.Avaliar(l.Plano, carroNaPista: true,
            inicioIdaUtc: DateTimeOffset.Parse("2026-10-31T14:11:22Z", CultureInfo.InvariantCulture)));
        Assert.Null(troca.Atual);
        var (plano, motivo) = PlanoNaGravacao.ParaGravar(troca.Atual, l, "2026-10-31T16:20:30Z");
        Assert.Null(plano);
        Assert.Equal(MotivoSemPlano.PlanoPendente, motivo);
        p.Rec.DefinirPlano(plano, motivo);
        p.Andar(5, 60);
        p.Rec.Encerrar("manual");
        var evs = EventosPlano(p.Jsonl("sessao-i5-1"));
        Assert.Equal(2, evs.Count);
        Assert.Equal(MotivoSemPlano.AindaNaoLido, Txt(evs[0], "motivo"));
        Assert.Equal(MotivoSemPlano.PlanoPendente, Txt(evs[1], "motivo"));
        Assert.Equal(MotivoSemPlano.PlanoPendente, PlanoNaGravacao.Resumir(File.ReadLines(p.Jsonl("sessao-i5-1"))).Motivo);
    }

    [Fact]
    public void I5_F2_barra_de_ontem_nao_vai_para_a_gravacao_de_hoje()
    {
        // achado 2: programa aberto de 31/10 para 01/11, sem plano novo; a barra ainda mostra o de 31/10
        var troca = new TrocaPlanoStint();
        troca.Avaliar(PlanoStintParser.LerDaRespostaNuvem(Envelope3110, Agora3110).Plano, carroNaPista: false);
        Assert.Equal(EnvelopeId, troca.Atual!.EnvelopeId);

        // no dia (inclusive 23h30 de Brasília = 02h30 UTC do dia seguinte): vale o da barra
        Assert.Same(troca.Atual, PlanoNaGravacao.ParaGravar(troca.Atual, LeituraPlanoStint.Sem(MotivoSemPlano.SemRede), Agora3110).Plano);
        Assert.Same(troca.Atual, PlanoNaGravacao.ParaGravar(troca.Atual, LeituraPlanoStint.Sem(MotivoSemPlano.SemRede), "2026-11-01T02:30:00Z").Plano);
        // hora ilegível: não há como julgar o dia → vale o da barra (nunca inventa «fora-do-dia»)
        Assert.Same(troca.Atual, PlanoNaGravacao.ParaGravar(troca.Atual, LeituraPlanoStint.Sem(MotivoSemPlano.SemRede), "lixo").Plano);

        // 01/11 de manhã: a nuvem ainda devolve o envelope de 31/10 → «fora-do-dia»; a barra não muda
        const string Agora0111 = "2026-11-01T12:00:00Z";
        var l = PlanoStintParser.LerDaRespostaNuvem(Envelope3110, Agora0111);
        Assert.Equal(MotivoSemPlano.ForaDoDia, l.Motivo);
        Assert.Null(troca.Avaliar(l.Plano, carroNaPista: false));
        Assert.Equal(EnvelopeId, troca.Atual!.EnvelopeId);
        var (plano, motivo) = PlanoNaGravacao.ParaGravar(troca.Atual, l, Agora0111);
        Assert.Null(plano);
        Assert.Equal(MotivoSemPlano.ForaDoDia, motivo);
        // rede caída no dia seguinte: também não leva o de ontem (o motivo é o do dia, não o da rede)
        SemPlano(MotivoSemPlano.ForaDoDia, PlanoNaGravacao.ParaGravar(troca.Atual, LeituraPlanoStint.Sem(MotivoSemPlano.SemRede), Agora0111));

        var p = new Pista();
        p.Wall = DateTimeOffset.Parse(Agora0111, CultureInfo.InvariantCulture).ToUnixTimeMilliseconds();
        p.Rec.DefinirPlano(plano, motivo);
        p.Andar(5, 60);
        var r = p.Rec.Encerrar("manual");
        Assert.Null(r!.EnvelopeId);
        var ev = Assert.Single(EventosPlano(p.Jsonl("sessao-i5-1")));
        Assert.Equal(JsonValueKind.Null, ev.GetProperty("envelopeId").ValueKind);
        Assert.Equal(MotivoSemPlano.ForaDoDia, Txt(ev, "motivo"));
    }

    [Fact]
    public void I5_F3_plano_de_hoje_pendente_com_a_barra_de_ontem_grava_plano_pendente()
    {
        var troca = new TrocaPlanoStint();
        troca.Avaliar(PlanoStintParser.LerDaRespostaNuvem(Envelope3110, Agora3110).Plano, carroNaPista: false);
        // 01/11: carro saiu 14h00 UTC; o chefe aprova o plano de hoje às 15h00 (fora da janela da saída) → pendente
        var l = PlanoStintParser.LerDaRespostaNuvem(Envelope0111, "2026-11-01T15:00:20Z");
        Assert.NotNull(l.Plano);
        Assert.Null(troca.Avaliar(l.Plano, carroNaPista: true,
            inicioIdaUtc: DateTimeOffset.Parse("2026-11-01T14:00:00Z", CultureInfo.InvariantCulture)));
        Assert.Equal(EnvelopeId, troca.Atual!.EnvelopeId);                       // a barra ainda é a de ontem
        SemPlano(MotivoSemPlano.PlanoPendente, PlanoNaGravacao.ParaGravar(troca.Atual, l, "2026-11-01T15:00:20Z"));
        // o carro para: o plano de hoje entra na barra e na gravação
        Assert.NotNull(troca.Avaliar(l.Plano, carroNaPista: false));
        var (plano, motivo) = PlanoNaGravacao.ParaGravar(troca.Atual, l, "2026-11-01T15:10:00Z");
        Assert.Equal("bbbbbbbb-0000-4000-8000-000000000003", plano!.EnvelopeId);
        Assert.Null(motivo);
    }

    /// <summary>Loja de disco que falha nas N primeiras escritas do evento 'plano' (o resto passa).</summary>
    private sealed class FalhaNoPlano : ISessionStore
    {
        private readonly FileSessionStore _f;
        private int _restam;
        public int Falhas;
        public FalhaNoPlano(string pasta, int falhas) { _f = new FileSessionStore(pasta); _restam = falhas; }
        public void NovaSessao(SessionMeta meta) => _f.NovaSessao(meta);
        public void Gravar(SessionRecord r)
        {
            if (_restam > 0 && r.Tipo == "evento"
                && JsonSerializer.Serialize(r.Dados).Contains("\"nome\":\"plano\"", StringComparison.Ordinal))
            {
                _restam--; Falhas++;
                throw new IOException("disco ocupado (simulado)");
            }
            _f.Gravar(r);
        }
        public void Finalizar(string id, SessionResumo resumo) => _f.Finalizar(id, resumo);
        public SessionResumoParcial ResumirSessao(string id) => _f.ResumirSessao(id);
        public IReadOnlyList<SessionMeta> ListarSessoes() => _f.ListarSessoes();
        public IReadOnlyList<SessionRecord> LerSessao(string id) => _f.LerSessao(id);
        public IReadOnlyList<string> ListarDadosSemMeta() => _f.ListarDadosSemMeta();
    }

    [Fact]
    public void I5_F4_evento_plano_que_falha_na_escrita_volta_no_registro_seguinte_e_o_meta_nao_inventa()
    {
        // achado 3: uma falha passageira de disco bem no evento 'plano' não deixa a gravação inteira sem ele
        FalhaNoPlano? loja = null;
        var p = new Pista(pasta => loja = new FalhaNoPlano(pasta, falhas: 1));
        p.Rec.DefinirPlano(PlanoStintParser.LerDaRespostaNuvem(Envelope3110, Agora3110).Plano);
        p.Andar(3, 40);
        var r = p.Rec.Encerrar("manual");
        Assert.Equal(1, loja!.Falhas);
        var ev = Assert.Single(EventosPlano(p.Jsonl("sessao-i5-1")));
        Assert.Equal(EnvelopeId, Txt(ev, "envelopeId"));
        Assert.Equal(EnvelopeId, r!.EnvelopeId);
        Assert.Equal(EnvelopeId, PlanoNaGravacao.Resumir(File.ReadLines(p.Jsonl("sessao-i5-1"))).EnvelopeId);

        // disco que recusa TODA escrita do plano: o .meta.json não diz um envelope que o .jsonl não tem
        FalhaNoPlano? sempre = null;
        var q = new Pista(pasta => sempre = new FalhaNoPlano(pasta, falhas: int.MaxValue));
        q.Rec.DefinirPlano(PlanoStintParser.LerDaRespostaNuvem(Envelope3110, Agora3110).Plano);
        q.Andar(3, 40);
        var rq = q.Rec.Encerrar("manual");
        Assert.True(sempre!.Falhas > 1);                                        // tentou de novo a cada registro
        Assert.Empty(EventosPlano(q.Jsonl("sessao-i5-1")));
        Assert.Null(rq!.EnvelopeId);
        using var meta = JsonDocument.Parse(File.ReadAllText(q.Meta("sessao-i5-1")));
        Assert.True(!meta.RootElement.TryGetProperty("EnvelopeId", out var e) || e.ValueKind == JsonValueKind.Null);
    }
}
