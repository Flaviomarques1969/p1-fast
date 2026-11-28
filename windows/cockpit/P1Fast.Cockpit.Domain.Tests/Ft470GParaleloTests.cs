// Ft470GParaleloTests — catraca do G da FT470 EM PARALELO ao do RaceBox (pedido do Flávio, 27/11/2026 ~19h45: «Então vamos também
// fazer em paralelo, nós já temos o da RaceBox, vamos fazer da FT e vamos entender como é que está a qualidade dos dados, como é que
// melhora para a gente»). Testes no carro: segunda 07/12/2026.
//
// O que se prova aqui, fora do carro:
//  1. o decodificador guarda CADA leitura crua do acelerômetro da central — mensagem 7 dos broadcasts legados (0x606: aceleração
//     longitudinal · lateral · inclinação frontal · inclinação lateral, Guia Técnico CAN FT700/FT470 v1.2 p.36) e as medidas
//     0x0219/0x0218 da transmissão de tempo real (pacote CAN padrão, FTCAN 2.0 único e segmentado) — com a hora de chegada;
//  2. desligado (ninguém ouvindo), NADA muda: a amostra do cockpit sai idêntica e AccelXg/AccelYg seguem null (a TV usa accelYg na
//     regra do óleo: motor-faixas.js, |accelYg| ≥ 0,9);
//  3. o leitor entrega um lote a cada ~100 ms com todas as leituras (nenhuma perdida, inclusive as do fim), sem mudar o ritmo da
//     amostra do cockpit nem da leitura do câmbio; erro de quem ouve não derruba a leitura do motor;
//  4. o gravador escreve o registro «gft» só com a sessão aberta e NÃO muda o ciclo de vida da gravação (não abre, não segura, não
//     esconde lacuna do motor, não conta como GPS/motor); os leitores do arquivo (integridade, replay) ignoram o tipo novo.
using System.Text;
using System.Text.Json;
using Xunit;

namespace P1Fast.Cockpit.Domain.Tests;

public class Ft470GParaleloTests
{
    // ── auxiliares ────────────────────────────────────────────────────────────────────────────────────────────────────────────
    private static byte[] Be(params int[] vals)
    {
        var b = new byte[vals.Length * 2];
        for (int i = 0; i < vals.Length; i++) { b[i * 2] = (byte)((vals[i] >> 8) & 0xFF); b[i * 2 + 1] = (byte)(vals[i] & 0xFF); }
        return b;
    }

    private const uint Msg1ComoFt600 = 0x14080600;              // Guia CAN v1.2, cap. 9: identidade padrão de fábrica da FT470
    private const uint Msg7G = Msg1ComoFt600 + 6;               // 0x606 = mensagem 7 (aceleração)
    private const int Ft600 = FtcanIds.ProductTypeFt600;
    private static readonly uint TempoRealPadrao = FtCanFrame.BuildId(Ft600, 0, FtcanIds.DataFieldStandard, FtcanIds.MsgRealTimeHigh);
    private static readonly uint TempoRealFtcan = FtCanFrame.BuildId(Ft600, 0, FtcanIds.DataFieldFtcan, FtcanIds.MsgRealTimeHigh);
    private static int Medida(int dataId) => dataId << 1;      // MeasureID = DataID << 1 (bit 0 = 1 é STATUS)

    private static FtCanFrame QuadroG(int lon, int lat, int incF, int incL) => new(Msg7G, true, Be(lon, lat, incF, incL));
    private static FtCanFrame QuadroRpm(int rpm) => new(Msg1ComoFt600 + 2, true, Be(980, rpm, 900, 0));

    /// <summary>Tomada do adaptador com relógio de mentira (mesmo molde de Ft470ManualTests): cada leitura vazia anda 1 ms e solta os
    /// quadros cujo instante chegou; mudo aos comandos, como o CANable. Roteiro acabou → avisa (o teste cancela o leitor).</summary>
    private sealed class CanalComRelogio : IFtCanByteChannel
    {
        private readonly List<(double T, string Linha)> _roteiro;
        private readonly Queue<byte> _pendente = new();
        private readonly Action _aoTerminar;
        private int _i;
        private bool _avisou;
        public double Agora;

        public CanalComRelogio(List<(double T, string Linha)> roteiro, double inicio, Action aoTerminar)
        { _roteiro = roteiro; Agora = inicio; _aoTerminar = aoTerminar; }

        public Task OpenAsync(CancellationToken ct) => Task.CompletedTask;
        public Task CloseAsync() => Task.CompletedTask;
        public Task WriteAsync(byte[] data, CancellationToken ct) => Task.CompletedTask;

        public Task<int> ReadAsync(byte[] buffer, CancellationToken ct)
        {
            ct.ThrowIfCancellationRequested();
            if (_pendente.Count == 0)
            {
                Agora += 1;
                while (_i < _roteiro.Count && _roteiro[_i].T <= Agora)
                {
                    foreach (var b in Encoding.ASCII.GetBytes(_roteiro[_i].Linha)) _pendente.Enqueue(b);
                    _pendente.Enqueue(SlcanLineParser.Ok);
                    _i++;
                }
                if (_pendente.Count == 0)
                {
                    if (_i >= _roteiro.Count && !_avisou) { _avisou = true; _aoTerminar(); }
                    return Task.FromResult(0);
                }
            }
            int n = Math.Min(buffer.Length, _pendente.Count);
            for (int k = 0; k < n; k++) buffer[k] = _pendente.Dequeue();
            return Task.FromResult(n);
        }
    }

    private static readonly Ft450CanLiveReaderConfig SemEspera = new(IdleDelayMs: 0, ReplyTimeoutMs: 20, ReconnectIntervalMs: 1);

    private static async Task<Ft450CanLiveReader> Rodar(List<(double T, string Linha)> roteiro, Action<T3000Sample>? onSample,
        Action<LeituraCambio>? onCambio, Action<LoteGFt>? onGFt)
    {
        var cts = new CancellationTokenSource(TimeSpan.FromMinutes(2));
        var canal = new CanalComRelogio(roteiro, 0, () => cts.Cancel());
        var leitor = new Ft450CanLiveReader(canal, SemEspera, onSample: onSample, clock: () => canal.Agora, onCambio: onCambio, onGFt: onGFt);
        await leitor.RunAsync(cts.Token);
        return leitor;
    }

    /// <summary>2 s de FT470 com o «Intervalo de envio» em 0,005 s: a mensagem 7 chega 200 vezes por segundo, mas o valor só muda a
    /// cada 10 ms (o sensor a 100/s) — o caso que o comparador tem de separar (quadros/s × valores NOVOS/s). Rotação e marcha a 100/s.</summary>
    private static List<(double T, string Linha)> Roteiro200Hz()
    {
        var r = new List<(double, string)>();
        for (int ms = 1000; ms < 3000; ms += 5)
        {
            int k = ms / 10;   // muda a cada 10 ms
            r.Add((ms, SlcanLineParser.FormatLine(QuadroG(10 + k % 50, -(5 + k % 30), 3, -2))));
            if (ms % 10 == 0)
            {
                r.Add((ms, SlcanLineParser.FormatLine(QuadroRpm(4000 + (ms - 1000)))));
                r.Add((ms, SlcanLineParser.FormatLine(new FtCanFrame(Msg1ComoFt600 + 1, true, Be(3000, 3500, 0, 4)))));
            }
        }
        return r;
    }

    // ── 1. decodificador ──────────────────────────────────────────────────────────────────────────────────────────────────────
    [Fact]
    public void GP_01_mensagem_7_vira_leitura_crua_com_a_hora_de_chegada_e_o_G_do_carro_segue_null()
    {
        var d = new FtcanDecoder { ColetarG = true };
        Assert.True(d.Ingest(QuadroG(-87, 124, 3, -2), 1234.5));
        var l = Assert.Single(d.DrenarGFt());
        Assert.Equal(new LeituraGFt(1234.5, "606", -87, 124, 3, -2), l);
        Assert.Equal(0, d.GFtPendentes);                                // drenar esvazia
        Assert.Empty(d.DrenarGFt());
        // o caminho de antes segue: valor cru guardado, amostra com G null (regra do óleo da TV usa accelYg)
        Assert.True(d.TryGetRaw(FtcanIds.LongitudinalG, out var cru) && cru == -87);
        Assert.True(d.Ingest(QuadroRpm(3000), 1235));
        var s = d.Snapshot(1235)!;
        Assert.Null(s.AccelXg); Assert.Null(s.AccelYg); Assert.Null(s.AccelZg);
    }

    [Fact]
    public void GP_02_tempo_real_em_quadro_CAN_padrao_long_e_lat_numa_leitura_so()
    {
        var d = new FtcanDecoder { ColetarG = true };
        // 2 medidas por quadro: longitudinal 0x0219 = −0,91 G (×100) e lateral 0x0218 = +1,32 G
        Assert.True(d.Ingest(new FtCanFrame(TempoRealPadrao, true, Be(Medida(FtcanIds.LongitudinalG), -91, Medida(FtcanIds.LateralG), 132)), 50));
        // controle: quadro de tempo real SEM G (rotação + TPS) não vira leitura; STATUS do G (bit 0 = 1) também não
        Assert.True(d.Ingest(new FtCanFrame(TempoRealPadrao, true, Be(Medida(FtcanIds.Rpm), 5000, Medida(FtcanIds.Tps), 455)), 51));
        Assert.True(d.Ingest(new FtCanFrame(TempoRealPadrao, true, Be(Medida(FtcanIds.LateralG) | 1, 7, Medida(FtcanIds.Rpm), 5001)), 52));
        // só um eixo num quadro = leitura com o outro null
        Assert.True(d.Ingest(new FtCanFrame(TempoRealPadrao, true, Be(Medida(FtcanIds.LateralG), -40, Medida(FtcanIds.Rpm), 5002)), 53));
        var ls = d.DrenarGFt();
        Assert.Equal(2, ls.Count);
        Assert.Equal(new LeituraGFt(50, "tr", -91, 132), ls[0]);
        Assert.Equal(new LeituraGFt(53, "tr", null, -40), ls[1]);
    }

    [Fact]
    public void GP_03_tempo_real_FTCAN_2_0_pacote_unico_e_segmentado()
    {
        var d = new FtcanDecoder { ColetarG = true };
        // pacote único (byte 0 = 0xFF) com o G
        var unico = new byte[] { 0xFF }.Concat(Be(Medida(FtcanIds.LongitudinalG), 25)).ToArray();
        Assert.True(d.Ingest(new FtCanFrame(TempoRealFtcan, true, unico), 10));
        // segmentado: 12 bytes de carga = rotação + G longitudinal + G lateral; 1º segmento leva 5, o 2º leva 7
        var carga = Be(Medida(FtcanIds.Rpm), 6100, Medida(FtcanIds.LongitudinalG), -30, Medida(FtcanIds.LateralG), 88);
        var seg0 = new byte[] { 0x00, 0x00, (byte)carga.Length }.Concat(carga.Take(5)).ToArray();
        var seg1 = new byte[] { 0x01 }.Concat(carga.Skip(5)).ToArray();
        Assert.True(d.Ingest(new FtCanFrame(TempoRealFtcan, true, seg0), 20));
        Assert.Equal(1, d.GFtPendentes);                                // pacote pela metade ainda não é leitura
        Assert.True(d.Ingest(new FtCanFrame(TempoRealFtcan, true, seg1), 21));
        var ls = d.DrenarGFt();
        Assert.Equal(new[] { new LeituraGFt(10, "tr", 25, null), new LeituraGFt(21, "tr", -30, 88) }, ls);   // hora = a do segmento que fechou
        Assert.Equal(6100, d.Snapshot(21)!.Rpm);
    }

    [Fact]
    public void GP_04_desligado_nada_e_juntado_e_a_amostra_sai_identica()
    {
        var quadros = new[]
        {
            QuadroRpm(5200), QuadroG(-50, 60, 1, 2),
            new FtCanFrame(TempoRealPadrao, true, Be(Medida(FtcanIds.LongitudinalG), -91, Medida(FtcanIds.LateralG), 132)),
            new FtCanFrame(Msg1ComoFt600, true, Be(455, 1000, 250, 900)),
        };
        var ligado = new FtcanDecoder { ColetarG = true };
        var desligado = new FtcanDecoder();                              // padrão = desligado
        Assert.False(desligado.ColetarG);
        foreach (var f in quadros) { ligado.Ingest(f, 7); desligado.Ingest(f, 7); }
        Assert.Equal(0, desligado.GFtPendentes);
        Assert.Equal(2, ligado.GFtPendentes);
        Assert.Equal(JsonSerializer.Serialize(desligado.Snapshot(9)), JsonSerializer.Serialize(ligado.Snapshot(9)));
        // e o caminho antigo (sem hora) segue aceito
        Assert.True(new FtcanDecoder().Ingest(QuadroRpm(3000)));
    }

    [Fact]
    public void GP_05_quadro_sem_hora_e_fila_cheia_sao_contados_nunca_silenciosos()
    {
        var d = new FtcanDecoder { ColetarG = true };
        d.Ingest(QuadroG(1, 2, 3, 4));                                  // sem hora de chegada: não entra (NaN derrubaria o JSON)
        Assert.Equal(0, d.GFtPendentes);
        Assert.Equal(1, d.GFtDescartadas);
        for (int i = 0; i < FtcanDecoder.GFtMaxPendentes + 10; i++) d.Ingest(QuadroG(i % 100, 0, 0, 0), i);
        Assert.Equal(FtcanDecoder.GFtMaxPendentes, d.GFtPendentes);
        Assert.Equal(11, d.GFtDescartadas);
    }

    // ── 2. leitor ─────────────────────────────────────────────────────────────────────────────────────────────────────────────
    [Fact]
    public async Task GP_06_leitor_entrega_lote_a_cada_100_ms_com_todas_as_leituras_e_o_resto_do_ritmo_nao_muda()
    {
        var amostras = new List<T3000Sample>();
        var cambio = new List<LeituraCambio>();
        var lotes = new List<LoteGFt>();
        var leitor = await Rodar(Roteiro200Hz(), amostras.Add, cambio.Add, lotes.Add);

        int total = lotes.Sum(l => l.Leituras.Count);
        Assert.Equal(400, total);                                       // 200/s × 2 s: nenhuma perdida, inclusive as do fim
        Assert.Equal((lotes.Count, 400L, 0L, 0L), (leitor.GFtStats.Lotes, leitor.GFtStats.Leituras, leitor.GFtStats.Descartadas, leitor.GFtStats.ErrosDeQuemOuve));
        Assert.InRange(lotes.Count, 20, 22);                            // ~10 lotes por segundo + o resto do fim
        var todas = lotes.SelectMany(l => l.Leituras).ToList();
        Assert.Equal(1000, todas[0].TMono);                             // hora de chegada exata do 1º quadro
        Assert.True(todas.Zip(todas.Skip(1)).All(p => p.Second.TMono >= p.First.TMono));   // em ordem de chegada
        foreach (var lote in lotes)
            Assert.All(lote.Leituras, l => Assert.InRange(lote.TMono - l.TMono, 0, 110));  // dt ≤ 0, no máximo um lote atrás
        // 200 quadros/s mas só 100 valores NOVOS/s: de um quadro para o seguinte o valor muda 199 vezes em 400 leituras
        Assert.Equal(199, todas.Zip(todas.Skip(1)).Count(p => p.First.LongCru != p.Second.LongCru || p.First.LatCru != p.Second.LatCru));
        Assert.All(todas, l => Assert.Equal(("606", (short?)3, (short?)-2), (l.Fonte, l.IncFrontalCru, l.IncLateralCru)));
        // o resto do leitor no mesmo ritmo de antes (FT470_04): cockpit ~10/s, câmbio ~100/s
        Assert.InRange(amostras.Count, 18, 21);
        Assert.InRange(cambio.Count, 190, 201);
        Assert.All(amostras, s => Assert.Null(s.AccelYg));
    }

    [Fact]
    public async Task GP_07_sem_quem_ouca_o_leitor_e_o_de_antes()
    {
        var amostrasCom = new List<T3000Sample>();
        await Rodar(Roteiro200Hz(), amostrasCom.Add, null, _ => { });
        var amostras = new List<T3000Sample>();
        var leitor = await Rodar(Roteiro200Hz(), amostras.Add, null, null);
        Assert.False(leitor.Decoder.ColetarG);
        Assert.Equal(0, leitor.Decoder.GFtPendentes);
        Assert.Equal((0L, 0L, 0L, 0L), leitor.GFtStats);
        Assert.Equal(amostrasCom.Count, amostras.Count);
        Assert.Equal(amostrasCom.Select(s => (s.TMono, s.Rpm)), amostras.Select(s => (s.TMono, s.Rpm)));   // mesmas amostras, mesmos instantes
    }

    [Fact]
    public async Task GP_08_erro_de_quem_ouve_o_G_nao_derruba_a_leitura_do_motor()
    {
        var amostras = new List<T3000Sample>();
        var leitor = await Rodar(Roteiro200Hz(), amostras.Add, null, _ => throw new IOException("disco cheio (simulado)"));
        Assert.InRange(amostras.Count, 18, 21);                         // o motor seguiu
        var st = leitor.GetStats();
        Assert.Equal((0L, 0L), (st.Reconnects, st.ReadErrors));         // nada de «leitura interrompida → religa»
        Assert.True(leitor.GFtStats.ErrosDeQuemOuve >= 20);
        Assert.Equal(leitor.GFtStats.Lotes, leitor.GFtStats.ErrosDeQuemOuve);
    }

    // ── 3. gravador ───────────────────────────────────────────────────────────────────────────────────────────────────────────
    private static LoteGFt Lote(double t, params LeituraGFt[] ls) => new(t, ls, 0);

    [Fact]
    public void GP_09_gravador_so_com_sessao_aberta_e_sem_mudar_o_ciclo_de_vida()
    {
        double mono = 0; long wall = 1_800_000_000_000;
        var rec = new SessionRecorder(new InMemorySessionStore(), now: () => mono, wall: () => wall + (long)mono);

        Assert.Null(rec.GFt(Lote(5, new LeituraGFt(4, "606", 1, 2, 3, 4))));   // sem sessão: não grava e NÃO abre
        Assert.False(rec.Gravando);

        rec.Motor(new T3000Sample { Rpm = 3000, Source = "ft450-ftcan" });     // o motor abre (como sempre)
        Assert.True(rec.Gravando);
        mono = 100;
        var reg = rec.GFt(Lote(5, new LeituraGFt(-15, "606", -87, 124, 3, -2), new LeituraGFt(5, "tr", null, 120)))!;
        Assert.Equal(("gft", 100L), (reg.Tipo, reg.TMono));
        var json = JsonDocument.Parse(JsonSerializer.Serialize(reg.Dados)).RootElement;
        Assert.Equal(2, json.GetProperty("n").GetInt32());
        Assert.Equal("[-20,\"606\",-87,124,3,-2]", json.GetProperty("l")[0].GetRawText());
        Assert.Equal("[0,\"tr\",null,120,null,null]", json.GetProperty("l")[1].GetRawText());
        Assert.Equal((0, 1), (rec.Estado().NGps, rec.Estado().NMotor));        // não conta como GPS nem motor

        // não SEGURA: só G chegando por 8 s sem motor = o carro desligou (silêncio), como antes
        for (mono = 200; mono < 8100; mono += 100) rec.GFt(Lote(mono, new LeituraGFt(mono - 1, "606", 1, 1, 0, 0)));
        var fim = rec.Tick();
        Assert.NotNull(fim);
        Assert.Equal("silencio", fim!.MotivoFim);
        Assert.Equal(1, fim.NMotor);
    }

    [Fact]
    public void GP_10_G_chegando_nao_esconde_o_buraco_do_motor_e_nao_abre_com_o_carro_parado()
    {
        double mono = 0;
        var rec = new SessionRecorder(new InMemorySessionStore(), now: () => mono);
        rec.Motor(new T3000Sample { Rpm = 3000, Source = "ft450-ftcan" });
        for (mono = 100; mono <= 3000; mono += 100) rec.GFt(Lote(mono, new LeituraGFt(mono, "606", 1, 1, 0, 0)));
        rec.Motor(new T3000Sample { Rpm = 3100, Source = "ft450-ftcan" });     // motor volta depois de 3 s
        Assert.Equal(1, rec.Estado().Lacunas);                                  // o buraco do motor fica registrado

        // captura automática (pista × box): carro parado, só G chegando → segue em espera, nada gravado
        var store = new InMemorySessionStore();
        var auto = new SessionRecorder(store, now: () => mono, auto: new AutoCaptura());
        for (int i = 0; i < 50; i++) { mono += 100; Assert.Null(auto.GFt(Lote(mono, new LeituraGFt(mono, "606", 1, 1, 0, 0)))); }
        Assert.False(auto.Gravando);
        Assert.Empty(store.ListarSessoes());
    }

    [Fact]
    public void GP_11_arquivo_real_integridade_e_replay_ignoram_o_registro_novo()
    {
        var dir = Path.Combine(Path.GetTempPath(), "p1fast-gft-" + Guid.NewGuid().ToString("N"));
        try
        {
            string jsonl;
            using (var store = new FileSessionStore(dir))
            {
                double mono = 0;
                var rec = new SessionRecorder(store, now: () => mono);
                for (int i = 0; i < 20; i++)
                {
                    mono = i * 40;
                    rec.Gps(new { lat = -15.7746 + i * 1e-5, lon = -47.8961, kmh = 100.0, fix = 3, numSV = 20, hacc = 0.4 }, velKmh: 100);
                    if (i % 2 == 0) rec.Motor(new T3000Sample { Rpm = 5000 + i, Source = "ft450-ftcan" });
                    if (i % 3 == 0) rec.GFt(Lote(mono, new LeituraGFt(mono - 3, "606", (short)(-50 - i), 30, 1, 0), new LeituraGFt(mono, "tr", -51, null)));
                }
                var id = rec.SessaoAtualId!;
                rec.Encerrar("manual");
                var regs = store.LerSessao(id);
                var conf = SessionIntegrity.Conferir(id, regs);
                Assert.Equal((10, 20), (conf.Motor, conf.Gps));          // as contagens de antes
                Assert.Equal(7, regs.Count(r => r.Tipo == "gft"));
                jsonl = File.ReadAllText(Path.Combine(dir, id + ".jsonl"));
            }
            var linhas = jsonl.Split('\n', StringSplitOptions.RemoveEmptyEntries);
            var gft = JsonDocument.Parse(linhas.First(l => l.Contains("\"Tipo\":\"gft\""))).RootElement;
            Assert.Equal("[-3,\"606\",-50,30,1,0]", gft.GetProperty("Dados").GetProperty("l")[0].GetRawText());

            var comG = SessaoReplay.Carregar(jsonl);
            var semG = SessaoReplay.Carregar(string.Join('\n', linhas.Where(l => !l.Contains("\"Tipo\":\"gft\""))));
            Assert.Equal((semG.MotorCount, semG.GpsCount, semG.GpsValidos, semG.Eventos.Count),
                         (comG.MotorCount, comG.GpsCount, comG.GpsValidos, comG.Eventos.Count));
            Assert.Equal(10, comG.MotorCount);
        }
        finally { try { Directory.Delete(dir, true); } catch { } }
    }
}
