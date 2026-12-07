// Regra do Flávio (06/12/2026 ~13h25, olhando a tela central na bancada): «a troca de marcha, no ponto máximo de potência, ela nunca
// acontece quando a gente freia [...] para a troca de marcha avançando, nunca é junto com shift light de freio».
// Na volta real de Brasília (21/06) passada até o Raspberry 2, a luz de troca estava acesa em 79% do tempo em que a luz do freio
// estava acesa. Trava: com a luz do freio acesa (enchendo nos 4 s antes do ponto de freada ou piscando nele), a luz de troca de
// avanço (acesa ou piscando) fica APAGADA — no estado que as duas telas pintam e no recado da tela central.

using System.Text.Json;
using P1Fast.Cockpit.Domain;
using Xunit;

namespace P1Fast.Cockpit.Domain.Tests;

public class TrocaNuncaComFreioTests
{
    // Curva: entrada no lng=0, saída no lng=0.001, ápice em (0, 0.0005) — a mesma do CockpitOrchestratorTests.
    private static TrechoSegmento Curva() =>
        new("c0", "Curva 0",
            new LinhaGps(new PontoGps(-0.001, 0), new PontoGps(0.001, 0)),
            new PontoGps(0, 0.0005),
            new LinhaGps(new PontoGps(-0.001, 0.001), new PontoGps(0.001, 0.001)));

    // Aproximação reta ao ápice a 100 km/h, de ~500 m até ~10 m (passos de ~11 m = 400 ms) — a mesma do TelaPrimeiraVersaoTests.
    private static List<AmostraGps> Aproximacao()
    {
        var path = new List<AmostraGps>();
        var t = 0.0;
        for (var lng = -0.0040; lng <= 0.0004; lng += 0.0001) { path.Add(new AmostraGps(0, lng, 100, t)); t += 400; }
        return path;
    }

    private static string TrocaNoRecado(CockpitState c)
        => JsonDocument.Parse(RecadoMonitorCentral.Montar(1, c.Get(), new MolduraReducao(), 0)).RootElement
            .GetProperty("troca").GetProperty("modo").GetString()!;

    [Theory]
    [InlineData(5200.0)]   // giro na faixa acesa
    [InlineData(6200.0)]   // giro no ponto de troca (pisca)
    public void TF_01_Luz_do_freio_acesa_apaga_a_luz_de_troca_nas_duas_telas(double rpm)
    {
        var c = new CockpitState();
        var orq = new CockpitOrchestrator(c, new[] { Curva() });
        int comFreio = 0, semFreioAcesa = 0;
        foreach (var g in Aproximacao())
        {
            orq.IngestGps(g);
            orq.IngestMotor(rpm, new AmostraAlerta { Rpm = rpm });                  // o motor chega com o freio aceso
            var st = c.Get();
            if (st.Freio.Lit > 0)
            {
                comFreio++;
                Assert.Equal(ShiftMode.Off, st.Shift.Mode);
                Assert.Equal(0, st.Shift.Level);
                Assert.Equal("off", TrocaNoRecado(c));
            }
            else if (st.Shift.Mode != ShiftMode.Off) semFreioAcesa++;
        }
        Assert.True(comFreio >= 5, $"a aproximação tem de acender a luz do freio (acendeu {comFreio}×)");      // controle positivo
        Assert.True(semFreioAcesa >= 5, $"sem freio a troca acende normalmente (acendeu {semFreioAcesa}×)"); // a regra não apaga sempre
    }

    [Fact]
    public void TF_02_O_GPS_que_acende_o_freio_apaga_a_troca_que_ja_estava_acesa()
    {
        var c = new CockpitState();
        var orq = new CockpitOrchestrator(c, new[] { Curva() });
        orq.IngestMotor(5200, new AmostraAlerta { Rpm = 5200 });
        Assert.Equal(ShiftMode.Lit, c.Get().Shift.Mode);
        foreach (var g in Aproximacao())
        {
            orq.IngestGps(g);                                                         // sem amostra nova do motor
            if (c.Get().Freio.Lit > 0) { Assert.Equal(ShiftMode.Off, c.Get().Shift.Mode); return; }
        }
        Assert.Fail("a luz do freio não acendeu na aproximação");
    }

    [Fact]
    public void TF_03_Freio_apagado_devolve_a_troca_calculada_sem_esperar_o_motor()
    {
        var c = new CockpitState();
        var orq = new CockpitOrchestrator(c, new[] { Curva() });
        orq.IngestMotor(5200, new AmostraAlerta { Rpm = 5200 });
        var antes = c.Get().Shift;
        var aproximacao = Aproximacao();
        var k = 0;
        while (c.Get().Freio.Lit == 0) orq.IngestGps(aproximacao[k++]);
        Assert.Equal(ShiftMode.Off, c.Get().Shift.Mode);
        c.SetFreioFill(0, flash: false);                                              // a luz do freio apagou (a tela pinta isso)
        orq.IngestGps(aproximacao[0] with { T = aproximacao[k - 1].T + 400 });       // um GPS longe da curva: freio 0
        if (c.Get().Freio.Lit == 0) Assert.Equal(antes, c.Get().Shift);
    }

    // ── Decisão dele, painel p1fast-troca-na-contagem-freio-1954 = C (06/12 ~20h25): a troca some só na ÚLTIMA marcha e no pisca ──

    private static (CockpitState C, CockpitOrchestrator O) ComMarcha(int? ultima, int? marcha)
    {
        var c = new CockpitState();
        var o = new CockpitOrchestrator(c, new[] { Curva() }) { UltimaMarcha = ultima };
        o.InformarMarcha(marcha);
        o.IngestMotor(5200, new AmostraAlerta { Rpm = 5200 });
        return (c, o);
    }

    // Quantas leituras da contagem (luz do freio acesa, sem pisca) tiveram a troca acesa.
    private static (int Contagem, int ComTroca) NaContagem(CockpitState c, CockpitOrchestrator o)
    {
        int n = 0, comTroca = 0;
        long piscaAntes = c.Get().Freio.FlashSeq;
        foreach (var g in Aproximacao())
        {
            o.IngestGps(g);
            var st = c.Get();
            if (st.Freio.FlashSeq != piscaAntes) break;                                    // chegou no ponto
            if (st.Freio.Lit > 0) { n++; if (st.Shift.Mode == ShiftMode.Lit) comTroca++; }
        }
        return (n, comTroca);
    }

    [Fact]
    public void TF_04_Com_marcha_para_subir_a_troca_aparece_durante_a_contagem()
    {
        var (c, o) = ComMarcha(ultima: 5, marcha: 3);
        var (n, comTroca) = NaContagem(c, o);
        Assert.True(n >= 5, $"controle: a contagem tem de acontecer ({n} leituras)");
        Assert.Equal(n, comTroca);
    }

    [Fact]
    public void TF_05_Na_ultima_marcha_a_troca_some_durante_a_contagem()
    {
        var (c, o) = ComMarcha(ultima: 5, marcha: 5);
        var (n, comTroca) = NaContagem(c, o);
        Assert.True(n >= 5);
        Assert.Equal(0, comTroca);
    }

    [Theory]
    [InlineData(null, 3)]     // sem --marchas: não sabe se há marcha acima
    [InlineData(5, null)]     // sem a marcha da FuelTech (T4000 não manda)
    [InlineData(5, 0)]        // ponto morto
    public void TF_06_Sem_saber_a_marcha_fica_como_antes_some_a_contagem_inteira(int? ultima, int? marcha)
    {
        var (c, o) = ComMarcha(ultima, marcha);
        var (n, comTroca) = NaContagem(c, o);
        Assert.True(n >= 5);
        Assert.Equal(0, comTroca);
    }

    [Fact]
    public void TF_07_No_pisca_do_ponto_a_troca_some_540ms_mesmo_com_marcha_para_subir()
    {
        var (c, o) = ComMarcha(ultima: 5, marcha: 3);
        long piscaAntes = c.Get().Freio.FlashSeq;
        double? tPisca = null;
        bool viuEscondida = false, viuVoltar = false;
        foreach (var g in Aproximacao())
        {
            o.IngestGps(g);
            var st = c.Get();
            if (tPisca is null && st.Freio.FlashSeq != piscaAntes) tPisca = g.T;
            if (tPisca is not { } tp) continue;
            if (g.T - tp < CockpitOrchestrator.PiscaFreioMs) { Assert.Equal(ShiftMode.Off, st.Shift.Mode); viuEscondida = true; }
            else if (st.Freio.Lit == 0) { Assert.Equal(ShiftMode.Lit, st.Shift.Mode); viuVoltar = true; }
        }
        Assert.NotNull(tPisca);
        Assert.True(viuEscondida, "o pisca tem de esconder a troca");
        Assert.True(viuVoltar, "passado o pisca, a troca volta (controle)");
        o.IngestMotor(5300, new AmostraAlerta { Rpm = 5300 });                       // motor depois do pisca: segue acesa
        Assert.Equal(ShiftMode.Lit, c.Get().Shift.Mode);
    }
}
