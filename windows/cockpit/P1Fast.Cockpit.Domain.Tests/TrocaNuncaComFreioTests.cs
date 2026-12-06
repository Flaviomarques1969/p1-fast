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
}
