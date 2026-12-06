// RecadoMonitorCentral — o recado do notebook para o MONITOR CENTRAL (tela do meio do retrovisor; Flávio 06/12/2026).
// Trava: o JSON é EXATAMENTE o do contrato v1 (o mesmo texto está em P1Fast-retrovisor-suporte/software/testes/
// test_monitor_central.py, que prova que o Raspberry o entende — paridade pelos dois lados), cada campo sai do estado que o
// monitor do piloto pinta, e a moldura da redução leva o tempo desde que acendeu (o pisca anda no relógio do Raspberry).

using System.Text;
using System.Text.Json;
using P1Fast.Cockpit.Domain;
using Xunit;

namespace P1Fast.Cockpit.Domain.Tests;

public class RecadoMonitorCentralTests
{
    private static JsonElement Ler(byte[] b) => JsonDocument.Parse(b).RootElement;

    private static ReducaoMedida Reducao(CorReducao cor) => new(1, 0, 3, 2, 80, 6000, 20, 0.95, cor);

    [Fact]
    public void RMC_01_Texto_exato_do_contrato_v1()
    {
        var s = new CockpitState();
        s.SetDeltaVolta(DeltaVoltaInfo.DaDiferenca(420));    // 0,42 s mais lento
        s.SetFreioFill(6, flash: false);
        s.SetFreioFill(6, flash: true);                      // um ponto de freada: flashSeq 1
        s.ApplyShift(ShiftMode.Lit, 4);
        var m = new MolduraReducao();
        m.Acender(Reducao(CorReducao.Amarelo), 1000);
        var json = Encoding.UTF8.GetString(RecadoMonitorCentral.Montar(7, s.Get(), m, 1380));
        Assert.Equal("{\"v\":1,\"seq\":7,\"delta\":{\"cs\":42,\"tom\":\"erro\"},\"freio\":{\"lit\":6,\"flashSeq\":1},"
                   + "\"troca\":{\"modo\":\"lit\",\"nivel\":4},\"reducao\":{\"ativa\":true,\"cor\":\"amarelo\",\"ms\":380}}", json);
    }

    [Fact]
    public void RMC_02_Estado_inicial_nada_aceso()
    {
        var r = Ler(RecadoMonitorCentral.Montar(0, new CockpitState().Get(), new MolduraReducao(), 0));
        Assert.Equal(1, r.GetProperty("v").GetInt32());
        Assert.Equal(JsonValueKind.Null, r.GetProperty("delta").GetProperty("cs").ValueKind);
        Assert.Equal(0, r.GetProperty("freio").GetProperty("lit").GetInt32());
        Assert.Equal("off", r.GetProperty("troca").GetProperty("modo").GetString());
        Assert.False(r.GetProperty("reducao").GetProperty("ativa").GetBoolean());
    }

    [Theory]
    [InlineData(-50, 5, "bom")]      // 0,05 s mais rápido
    [InlineData(4, 0, "bom")]        // arredonda para 00 = igual = verde (nunca vermelho)
    [InlineData(1234, 123, "erro")]
    public void RMC_03_Delta_centesimos_sem_sinal_e_o_lado(double difMs, int cs, string tom)
    {
        var s = new CockpitState();
        s.SetDeltaVolta(DeltaVoltaInfo.DaDiferenca(difMs));
        var d = Ler(RecadoMonitorCentral.Montar(1, s.Get(), new MolduraReducao(), 0)).GetProperty("delta");
        Assert.Equal(cs, d.GetProperty("cs").GetInt32());
        Assert.Equal(tom, d.GetProperty("tom").GetString());
    }

    [Theory]
    [InlineData(ShiftMode.Fire, 0, "fire", 0)]
    [InlineData(ShiftMode.Overrev, 0, "overrev", 0)]
    [InlineData(ShiftMode.Off, 0, "off", 0)]
    [InlineData(ShiftMode.Lit, 6, "lit", 6)]
    public void RMC_04_Troca_modo_e_nivel(ShiftMode modo, int nivel, string esperadoModo, int esperadoNivel)
    {
        var s = new CockpitState();
        s.ApplyShift(modo, nivel);
        var t = Ler(RecadoMonitorCentral.Montar(1, s.Get(), new MolduraReducao(), 0)).GetProperty("troca");
        Assert.Equal(esperadoModo, t.GetProperty("modo").GetString());
        Assert.Equal(esperadoNivel, t.GetProperty("nivel").GetInt32());
    }

    [Fact]
    public void RMC_05_Ponto_de_freada_sobe_o_contador()
    {
        var s = new CockpitState();
        var antes = Ler(RecadoMonitorCentral.Montar(1, s.Get(), new MolduraReducao(), 0)).GetProperty("freio").GetProperty("flashSeq").GetInt32();
        s.SetFreioFill(9, flash: true);
        var f = Ler(RecadoMonitorCentral.Montar(2, s.Get(), new MolduraReducao(), 0)).GetProperty("freio");
        Assert.Equal(antes + 1, f.GetProperty("flashSeq").GetInt32());
        Assert.Equal(9, f.GetProperty("lit").GetInt32());
    }

    [Fact]
    public void RMC_06_Moldura_leva_o_tempo_e_some_no_1500()
    {
        var m = new MolduraReducao();
        m.Acender(Reducao(CorReducao.Vermelho), 10_000);
        var r = Ler(RecadoMonitorCentral.Montar(1, new CockpitState().Get(), m, 10_000)).GetProperty("reducao");
        Assert.True(r.GetProperty("ativa").GetBoolean());
        Assert.Equal("vermelho", r.GetProperty("cor").GetString());
        Assert.Equal(0, r.GetProperty("ms").GetInt32());
        r = Ler(RecadoMonitorCentral.Montar(2, new CockpitState().Get(), m, 11_499)).GetProperty("reducao");
        Assert.Equal(1499, r.GetProperty("ms").GetInt32());
        r = Ler(RecadoMonitorCentral.Montar(3, new CockpitState().Get(), m, 11_500)).GetProperty("reducao");
        Assert.False(r.GetProperty("ativa").GetBoolean());
    }

    [Fact]
    public void RMC_07_DecorridoMs_so_le()
    {
        var m = new MolduraReducao();
        Assert.Null(m.DecorridoMs(0));
        m.Acender(Reducao(CorReducao.Verde), 500);
        Assert.Equal(250, m.DecorridoMs(750));
        Assert.Null(m.DecorridoMs(2500));                    // passou do 1,5 s: null…
        Assert.Null(m.DecorridoMs(400));                     // relógio para trás: null…
        Assert.Equal(100, m.DecorridoMs(600));               // …e não apagou nada
        Assert.True(m.Estado(600).Ativa);
    }

    [Fact]
    public void RMC_08_Porta_e_versao_do_contrato()
    {
        Assert.Equal(47470, RecadoMonitorCentral.Porta);
        Assert.Equal(1, RecadoMonitorCentral.Versao);
    }
}
