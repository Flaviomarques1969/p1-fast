// CATRACA do item 3 da fila da arquitetura (06/11/2026, «relógio do GPS em tudo»): o carimbo de
// cada ponto, o motor, os eventos, o início e o nome da sessão saem na hora do PRÓPRIO GPS (data/hora
// UTC do quadro do RaceBox), não na do notebook — que em 05/11 17:46 estava 5 d 4 h atrás (acessos.log
// da ponte). Fonte dos números: 250 quadros REAIS seguidos de 31/10 (QuadrosReais3110.cs, gerada por
// item3-escolher-janela.py) e conta INDEPENDENTE em python (scratchpad item3/esperado.py e
// esperado2.py da janela de 06/11 01:4x): UTC do 1º quadro 1793456723720, do último 1793456733680;
// 237 notifies (máx 4 quadros); diferença aprendida 490 ms; 222 picos de velocidade pela hora gravada ×
// 0 pela UTC; fix sem UTC fica a 18 ms da UTC. Cada regra tem um controle que TEM de dar o oposto.

using System.Globalization;
using System.Text.Json;
using P1Fast.Cockpit.Domain;
using Xunit;

namespace P1Fast.Cockpit.Domain.Tests;

public class RelogioGpsItem3Tests
{
    // notebook 5 d 4 h atrás do GPS (o que o acessos.log da ponte provou em 05/11)
    private const long Atras5d4h = -(5L * 86400 + 4 * 3600) * 1000;
    private const long UtcPrimeiro = 1793456723720, UtcUltimo = 1793456733680;
    private const long DifSemAtraso = 490;   // python independente: maior (UTC − chegada) da janela

    private sealed record Quadro(byte[] Bytes, RaceBoxDecoded Dec, long TWall, double Kmh, double Lat, double Lon);

    private static readonly Lazy<List<Quadro>> _quadros = new(() =>
        QuadrosReais3110.Pontos.Select(p =>
        {
            var b = Convert.FromHexString(p.RawHex);
            var decs = RaceBoxUbxParser.Extract(b, out _);
            Assert.Single(decs);
            return new Quadro(b, decs[0], p.TWall, p.Kmh, p.Lat, p.Lon);
        }).ToList());
    private static List<Quadro> Q => _quadros.Value;

    // Rajadas: quadros com o MESMO TWall gravado saíram do mesmo notify (a chegada = esse TWall).
    private static List<List<int>> Notifies()
    {
        var g = new List<List<int>>();
        for (int i = 0; i < Q.Count; i++)
            if (g.Count > 0 && Q[g[^1][^1]].TWall == Q[i].TWall) g[^1].Add(i); else g.Add(new() { i });
        return g;
    }

    /// <summary>Passa os 250 quadros pelo relógio; off(i) = erro do relógio do notebook no quadro i;
    /// comUtc(i) = o quadro i traz UTC válida. null em comUtc = sobrecarga ANTIGA (sem utcs).</summary>
    private static long[] Rodar(RelogioGps r, Func<int, long> off, Func<int, bool>? comUtc, Action<List<int>, long[]>? depois = null)
    {
        var c = new long[Q.Count];
        foreach (var g in Notifies())
        {
            var itows = g.Select(i => Q[i].Dec.ITowMs).ToList();
            long chegada = Q[g[^1]].TWall + off(g[^1]);
            long[] t = comUtc is null
                ? r.CarimbarRajada(itows, chegada)
                : r.CarimbarRajada(itows, g.Select(i => comUtc(i) ? Q[i].Dec.UtcMs : null).ToList(), chegada);
            for (int k = 0; k < g.Count; k++) c[g[k]] = t[k];
            depois?.Invoke(g, t);
        }
        return c;
    }

    // mesma conta do item3-escolher-janela.py: km/h por dist/dt × média do km/h do aparelho, > 20 = pico
    private static int Picos(IReadOnlyList<long> t)
    {
        static double Dist(Quadro a, Quadro b)
        {
            const double R = 6371008.8, G = Math.PI / 180;
            double la1 = a.Lat * G, la2 = b.Lat * G, lo1 = a.Lon * G, lo2 = b.Lon * G;
            return R * Math.Sqrt(Math.Pow((lo2 - lo1) * Math.Cos((la1 + la2) / 2), 2) + Math.Pow(la2 - la1, 2));
        }
        int n = 0;
        for (int i = 1; i < Q.Count; i++)
        {
            if (Q[i].Kmh <= 30) continue;
            double dt = (t[i] - t[i - 1]) / 1000.0;
            if (dt <= 0 || Math.Abs(Dist(Q[i - 1], Q[i]) / dt * 3.6 - (Q[i - 1].Kmh + Q[i].Kmh) / 2) > 20) n++;
        }
        return n;
    }

    // ── decodificador ───────────────────────────────────────────────────────────

    [Fact]
    public void I3_P1_decodificador_le_a_hora_utc_do_quadro_real()
    {
        Assert.Equal(250, Q.Count);
        Assert.Equal(237, Notifies().Count);
        Assert.All(Q, q => Assert.NotNull(q.Dec.UtcMs));
        Assert.Equal(UtcPrimeiro, Q[0].Dec.UtcMs);
        Assert.Equal(UtcUltimo, Q[^1].Dec.UtcMs);
        Assert.Equal("2026-10-31", DateTimeOffset.FromUnixTimeMilliseconds(UtcPrimeiro).ToString("yyyy-MM-dd", CultureInfo.InvariantCulture));
        // iTOW − UTC = 18 s de salto (medido em 38.318 de 38.318 pontos de 31/10)
        long semana = (UtcPrimeiro / 1000 - 315964800 + 18) / 604800;
        Assert.Equal(Q[0].Dec.ITowMs, UtcPrimeiro + 18000 - (315964800000 + semana * 604800000));
    }

    [Fact]
    public void I3_P2_sem_data_valida_ou_campo_impossivel_da_null_controle_intacto_da_hora()
    {
        byte[] Mexe(Action<byte[]> f) { var b = (byte[])Q[0].Bytes.Clone(); f(b); return b; }
        const int o = 6;   // início do payload
        Assert.Equal(UtcPrimeiro, RaceBoxUbxParser.UtcDoQuadro(Q[0].Bytes, o));          // controle
        Assert.Null(RaceBoxUbxParser.UtcDoQuadro(Mexe(b => b[o + 11] = 0x00), o));        // sem validade
        Assert.Null(RaceBoxUbxParser.UtcDoQuadro(Mexe(b => b[o + 11] = 0x03), o));        // hora não resolvida
        Assert.Null(RaceBoxUbxParser.UtcDoQuadro(Mexe(b => b[o + 6] = 13), o));           // mês 13
        Assert.Null(RaceBoxUbxParser.UtcDoQuadro(Mexe(b => { b[o + 6] = 11; b[o + 7] = 31; }), o)); // 31/11
        Assert.Null(RaceBoxUbxParser.UtcDoQuadro(Q[0].Bytes[..20], o));                   // quadro curto
    }

    // ── relógio ─────────────────────────────────────────────────────────────────

    [Fact]
    public void I3_R1_fix_com_utc_sai_na_utc_exata_e_aprende_a_diferenca()
    {
        var r = new RelogioGps();
        var c = Rodar(r, _ => 0, _ => true);
        for (int i = 0; i < Q.Count; i++) Assert.Equal(Q[i].Dec.UtcMs, c[i]);
        Assert.Equal(250, r.FixesPelaUtc);
        Assert.True(r.TemDiferenca);
        Assert.Equal(DifSemAtraso, r.DiferencaMs);
    }

    [Fact]
    public void I3_R2_notebook_5d_atras_o_ponto_e_o_relogio_corrigido_saem_na_data_certa()
    {
        var r = new RelogioGps();
        var c = Rodar(r, _ => Atras5d4h, _ => true);
        for (int i = 0; i < Q.Count; i++) Assert.Equal(Q[i].Dec.UtcMs, c[i]);
        Assert.Equal(DifSemAtraso - Atras5d4h, r.DiferencaMs);                 // 446.400.490 ms
        long notebook = Q[^1].TWall + Atras5d4h;                                 // "agora" no notebook errado
        Assert.InRange(r.Corrigir(notebook) - UtcUltimo, -1500, 1500);
        Assert.Equal("2026-10-31", DateTimeOffset.FromUnixTimeMilliseconds(r.Corrigir(notebook)).ToString("yyyy-MM-dd", CultureInfo.InvariantCulture));
        Assert.Equal("2026-10-26", DateTimeOffset.FromUnixTimeMilliseconds(notebook).ToString("yyyy-MM-dd", CultureInfo.InvariantCulture));
    }

    [Fact]
    public void I3_R3_controle_sem_utc_fica_no_relogio_do_notebook_como_antes()
    {
        var r = new RelogioGps();
        var c = Rodar(r, _ => Atras5d4h, null);   // sobrecarga antiga
        for (int i = 0; i < Q.Count; i++) Assert.Equal(-446400472, c[i] - Q[i].Dec.UtcMs!.Value);
        Assert.False(r.TemDiferenca);
        Assert.Equal(0, r.DiferencaMs);
        Assert.Equal(0, r.FixesPelaUtc);
        Assert.Equal(12345, r.Corrigir(12345));
    }

    [Fact]
    public void I3_R4_picos_de_velocidade_222_pela_hora_gravada_0_pela_hora_do_gps()
    {
        var c = Rodar(new RelogioGps(), _ => Atras5d4h, _ => true);
        Assert.Equal(0, Picos(c));
        Assert.Equal(QuadrosReais3110.PicosPeloTWall, Picos(Q.Select(q => q.TWall).ToList()));   // controle: 222
        Assert.Equal(222, QuadrosReais3110.PicosPeloTWall);
    }

    [Fact]
    public void I3_R5_fix_sem_utc_cai_no_itow_mais_a_diferenca_aprendida()
    {
        var r = new RelogioGps();
        var c = Rodar(r, _ => Atras5d4h, i => i < 100);
        for (int i = 100; i < Q.Count; i++) Assert.Equal(18, c[i] - Q[i].Dec.UtcMs!.Value);   // python: 18 ms em todos
        Assert.Equal(100, r.FixesPelaUtc);
        // controle: sem nenhuma UTC na conexão, o mesmo trecho fica 5 d 4 h atrás
        var c0 = Rodar(new RelogioGps(), _ => Atras5d4h, _ => false);
        for (int i = 100; i < Q.Count; i++) Assert.Equal(-446400472, c0[i] - Q[i].Dec.UtcMs!.Value);
    }

    [Fact]
    public void I3_R6_relogio_do_notebook_que_pula_troca_a_diferenca_na_hora()
    {
        // Windows acerta a hora no meio (5 d atrás → certo): a diferença cai na 1ª rajada depois do pulo,
        // não segura o valor velho por 10 s (python: 19 ms logo depois; 490 no fim).
        var r = new RelogioGps();
        var difs = new List<(int g0, long dif)>();
        var c = Rodar(r, i => i < 125 ? Atras5d4h : 0, _ => true, (g, _) => difs.Add((g[0], r.DiferencaMs)));
        for (int i = 0; i < Q.Count; i++) Assert.Equal(Q[i].Dec.UtcMs, c[i]);
        Assert.Equal(DifSemAtraso - Atras5d4h, difs.Last(d => d.g0 < 125).dif);
        Assert.Equal(19, difs.First(d => d.g0 >= 125).dif);
        Assert.Equal(DifSemAtraso, r.DiferencaMs);
        // ao contrário (certo → 5 d atrás): o maior manda, entra na hora também
        var r2 = new RelogioGps();
        var difs2 = new List<(int g0, long dif)>();
        Rodar(r2, i => i < 125 ? 0 : Atras5d4h, _ => true, (g, _) => difs2.Add((g[0], r2.DiferencaMs)));
        Assert.Equal(19 - Atras5d4h, difs2.First(d => d.g0 >= 125).dif);
        Assert.Equal(DifSemAtraso - Atras5d4h, r2.DiferencaMs);

        // pulo PEQUENO para frente (+5 s, acerto do Windows): a janela de 10 s ainda guarda o valor velho;
        // a regra do pulo (> 2 s abaixo) zera na hora (python: −4981 logo depois, −4510 no fim)
        var r3 = new RelogioGps();
        var difs3 = new List<(int g0, long dif)>();
        Rodar(r3, i => i < 125 ? 0 : 5000, _ => true, (g, _) => difs3.Add((g[0], r3.DiferencaMs)));
        Assert.Equal(-4981, difs3.First(d => d.g0 >= 125).dif);
        Assert.Equal(-4510, r3.DiferencaMs);
    }

    // ── gravador ────────────────────────────────────────────────────────────────

    private static JsonElement Json(object? o) => JsonDocument.Parse(JsonSerializer.Serialize(o)).RootElement;

    private static List<JsonElement> EventosRelogio(IEnumerable<SessionRecord> regs) =>
        regs.Where(x => x.Tipo == "evento").Select(x => Json(x.Dados))
            .Where(d => d.GetProperty("nome").GetString() == "relogio").Select(d => d.GetProperty("dados")).ToList();

    /// <summary>Grava os 250 quadros (+ 1 motor por rajada) com o notebook errado em off(i).
    /// motorAntes = uma amostra de motor chega ANTES do 1º quadro (carro ligou antes do GPS).</summary>
    private static (SessionRecorder rec, string id, SessionResumo resumo, List<SessionRecord> regs, RelogioGps r)
        Gravar(bool comRelogio, Func<int, long> off, bool motorAntes = false)
    {
        var r = new RelogioGps();
        long nb = Q[0].TWall + off(0);
        double mono = 0;
        var rec = new SessionRecorder(new InMemorySessionStore(), now: () => mono, wall: () => nb,
                                      relogio: comRelogio ? r : null);
        if (motorAntes) rec.Motor(new T3000Sample { Rpm = 1000, Source = "t3000-usb" });
        foreach (var g in Notifies())
        {
            nb = Q[g[^1]].TWall + off(g[^1]);
            mono = Q[g[^1]].TWall - Q[0].TWall;
            var t = r.CarimbarRajada(g.Select(i => Q[i].Dec.ITowMs).ToList(), g.Select(i => Q[i].Dec.UtcMs).ToList(), nb);
            for (int k = 0; k < g.Count; k++)
                rec.Gps(Q[g[k]].Dec, Q[g[k]].Dec.RawHex, velKmh: Q[g[k]].Kmh, tWall: comRelogio ? t[k] : null);
            rec.Motor(new T3000Sample { Rpm = 6000, Source = "t3000-usb" });
        }
        string id = rec.SessaoAtualId!;
        var resumo = rec.Encerrar("teste")!;
        return (rec, id, resumo, rec.ExportarSessao(id).ToList(), r);
    }

    [Fact]
    public void I3_G1_notebook_5d_atras_gravacao_sai_com_data_certa_em_tudo()
    {
        var (_, id, resumo, regs, r) = Gravar(true, _ => Atras5d4h);
        Assert.StartsWith("sessao-2026-10-31T14-25-", id);
        Assert.Equal("2026-10-31", DateTimeOffset.FromUnixTimeMilliseconds(resumo.InicioWall).ToString("yyyy-MM-dd", CultureInfo.InvariantCulture));
        Assert.InRange(resumo.InicioWall - UtcPrimeiro, -1500, 1500);
        Assert.InRange(resumo.FimWall - UtcUltimo, -1500, 1500);

        // 1º registro = em que relógio a gravação está
        Assert.Equal("evento", regs[0].Tipo);
        var ev = EventosRelogio(regs);
        Assert.Single(ev);
        Assert.Equal("gps", ev[0].GetProperty("fonte").GetString());
        // a diferença da hora em que o evento nasceu (python: 472 na 1ª rajada; sobe a 490 = 18 ms, abaixo dos
        // 500 que pedem evento novo)
        Assert.Equal(472 - Atras5d4h, ev[0].GetProperty("diferencaMs").GetInt64());
        Assert.Equal(DifSemAtraso - Atras5d4h, r.DiferencaMs);

        var gps = regs.Where(x => x.Tipo == "gps").ToList();
        Assert.Equal(250, gps.Count);
        for (int i = 0; i < gps.Count; i++) Assert.Equal(Q[i].Dec.UtcMs, gps[i].TWall);   // ponto = hora do quadro
        var motor = regs.Where(x => x.Tipo == "t4000").ToList();
        Assert.Equal(237, motor.Count);
        Assert.All(motor, m => Assert.Equal("2026-10-31", DateTimeOffset.FromUnixTimeMilliseconds(m.TWall).ToString("yyyy-MM-dd", CultureInfo.InvariantCulture)));
        Assert.InRange(motor[^1].TWall - UtcUltimo, -1500, 1500);
    }

    [Fact]
    public void I3_G2_controle_sem_relogio_a_gravacao_sai_5_dias_atras()
    {
        var (_, id, resumo, regs, _) = Gravar(false, _ => Atras5d4h);
        Assert.StartsWith("sessao-2026-10-26T", id);
        Assert.Equal("2026-10-26", DateTimeOffset.FromUnixTimeMilliseconds(resumo.InicioWall).ToString("yyyy-MM-dd", CultureInfo.InvariantCulture));
        Assert.Empty(EventosRelogio(regs));
        Assert.Equal("gps", regs[0].Tipo);
        Assert.All(regs.Where(x => x.Tipo == "gps"), g => Assert.Equal("2026-10-26", DateTimeOffset.FromUnixTimeMilliseconds(g.TWall).ToString("yyyy-MM-dd", CultureInfo.InvariantCulture)));
    }

    [Fact]
    public void I3_G3_motor_antes_do_gps_e_relogio_que_pula_ficam_registrados()
    {
        // carro ligou antes do 1º quadro com UTC; no meio, o Windows acertou a hora (5 d atrás → certo)
        var (_, id, resumo, regs, _) = Gravar(true, i => i < 125 ? Atras5d4h : 0, motorAntes: true);
        Assert.StartsWith("sessao-2026-10-26T", id);   // o nome nasceu antes da diferença (declarado)
        var ev = EventosRelogio(regs);
        Assert.Equal(3, ev.Count);
        Assert.Equal("notebook", ev[0].GetProperty("fonte").GetString());
        Assert.Equal(JsonValueKind.Null, ev[0].GetProperty("diferencaMs").ValueKind);
        Assert.Equal("gps", ev[1].GetProperty("fonte").GetString());
        Assert.InRange(ev[1].GetProperty("diferencaMs").GetInt64() + Atras5d4h, 0, 1500);
        Assert.Equal("gps", ev[2].GetProperty("fonte").GetString());
        Assert.InRange(ev[2].GetProperty("diferencaMs").GetInt64(), 0, 1500);
        // o início vai para a hora do GPS no fechamento (abriu sem diferença, aprendeu depois)
        Assert.Equal("2026-10-31", DateTimeOffset.FromUnixTimeMilliseconds(resumo.InicioWall).ToString("yyyy-MM-dd", CultureInfo.InvariantCulture));
        Assert.All(regs.Where(x => x.Tipo == "gps"), g => Assert.Equal("2026-10-31", DateTimeOffset.FromUnixTimeMilliseconds(g.TWall).ToString("yyyy-MM-dd", CultureInfo.InvariantCulture)));
    }
}
