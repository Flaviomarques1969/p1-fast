// Tela do meio toda vermelha (PARADA IMEDIATA) — decisões do Flávio 07/12/2026, painel p1fast-tela-meio-alertas-sensores-2312:
// vermelho = MOTOR QUENTE (água > 70), ÓLEO BAIXO (< 0,5 bar acima de 2000 rpm ou alarme da FT470), ÓLEO QUENTE (> 130),
// CÂMBIO QUENTE (> 140), MISTURA POBRE (lambda > 1,0 só com TPS > 50%), PNEU QUENTE (> 120), PRESSÃO PNEU (< 1,6);
// só notebook = mistura rica, falha cilindros, bateria, desconectou, aquecendo.
using System.Text;
using System.Text.Json;
using Xunit;

namespace P1Fast.Cockpit.Domain.Tests;

public class ParadaTelaMeioTests
{
    private static IReadOnlyList<string> Parada(AmostraAlerta a) => AlertasParada.Textos(CatalogoAlertas.AvaliarT4000(a));

    [Fact]
    public void PTM_01_Cada_situacao_de_parada_pinta_e_o_limite_exato_nao()
    {
        Assert.Equal(new[] { "MOTOR QUENTE" }, Parada(new AmostraAlerta { WaterTempC = 71 }));
        Assert.Equal(new[] { "ÓLEO BAIXO" }, Parada(new AmostraAlerta { OilPressBar = 0.4, Rpm = 2500 }));
        Assert.Empty(Parada(new AmostraAlerta { OilPressBar = 0.4, Rpm = 1500 }));          // marcha lenta: pressão cai sozinha
        Assert.Empty(Parada(new AmostraAlerta { OilPressBar = 0.5, Rpm = 2500 }));          // no limite: não
        Assert.Equal(new[] { "ÓLEO BAIXO" }, Parada(new AmostraAlerta { BaixaPressaoOleo = true }));   // alarme da FT470
        Assert.Equal(new[] { "ÓLEO QUENTE" }, Parada(new AmostraAlerta { OilTempC = 131 }));
        Assert.Empty(Parada(new AmostraAlerta { OilTempC = 130 }));
        Assert.Equal(new[] { "CÂMBIO QUENTE" }, Parada(new AmostraAlerta { CambioTempC = 141 }));
        Assert.Empty(Parada(new AmostraAlerta { CambioTempC = 140 }));
        Assert.Equal(new[] { "MISTURA POBRE" }, Parada(new AmostraAlerta { Lambda = 1.1, TpsPct = 60, Rpm = 5000 }));
        Assert.Empty(Parada(new AmostraAlerta { Lambda = 1.1, TpsPct = 50, Rpm = 5000 }));  // «acima de 50%»
        Assert.Empty(Parada(new AmostraAlerta { Lambda = 1.1, Rpm = 6000 }));               // giro alto sem pé = corte
        Assert.Equal(new[] { "PNEU QUENTE" }, Parada(new AmostraAlerta { TireTempC = 121 }));
        Assert.Equal(new[] { "PRESSÃO PNEU" }, Parada(new AmostraAlerta { TirePressBar = 1.5 }));
        Assert.Empty(Parada(new AmostraAlerta()));                                            // sensor ausente = nada
    }

    [Fact]
    public void PTM_02_Os_avisos_so_do_notebook_nunca_pintam_a_tela_do_meio()
    {
        Assert.Empty(AlertasParada.Textos(new[] { "MISTURA_RICA", "FALHANDO", "BATERIA", "SEM_DADOS", "MOTOR_AQUECENDO",
            "PNEU_AQUECENDO", "CAMBIO_AQUECENDO", "BOX", "ULTIMA_VOLTA", "SEM_GPS" }));
        // controle: a mesma régua acha os de parada
        Assert.Equal(7, AlertasParada.Textos(AlertasParada.Ordem.Select(o => o.Id)).Count);
    }

    [Fact]
    public void PTM_03_Varios_ao_mesmo_tempo_saem_na_ordem_do_que_quebra_mais_rapido()
    {
        var t = AlertasParada.Textos(new[] { "PNEU_QUENTE", "MOTOR_QUENTE", "OLEO_BAIXO" });
        Assert.Equal(new[] { "ÓLEO BAIXO", "MOTOR QUENTE", "PNEU QUENTE" }, t);
        Assert.All(AlertasParada.Ordem, o => Assert.True(CatalogoAlertas.Todos.ContainsKey(o.Id), o.Id));  // nenhum id fantasma
    }

    [Fact]
    public void PTM_04_Do_motor_ao_recado_e_apaga_quando_a_injecao_cala()
    {
        var c = new CockpitState();
        var orq = new CockpitOrchestrator(c, Array.Empty<TrechoSegmento>());
        orq.IngestMotor(4000, new AmostraAlerta { Rpm = 4000, WaterTempC = 75 }, 10);
        Assert.Equal(new[] { "MOTOR QUENTE" }, c.Get().Parada);
        var r = JsonDocument.Parse(RecadoMonitorCentral.Montar(1, c.Get(), new MolduraReducao(), 0)).RootElement;
        Assert.Equal(new[] { "MOTOR QUENTE" }, r.GetProperty("parada").EnumerateArray().Select(e => e.GetString()).ToArray());

        orq.IngestMotor(4000, new AmostraAlerta { Rpm = 4000, WaterTempC = 60 }, 11);       // voltou ao normal: some
        Assert.Empty(c.Get().Parada);

        orq.IngestMotor(4000, new AmostraAlerta { Rpm = 4000, WaterTempC = 75 }, 12);
        orq.VigiarFontes(motorSilencioso: true, gpsSilencioso: false);                      // injeção calou: sem dado velho
        Assert.Empty(c.Get().Parada);
        var r2 = JsonDocument.Parse(RecadoMonitorCentral.Montar(2, c.Get(), new MolduraReducao(), 0)).RootElement;
        Assert.Equal(0, r2.GetProperty("parada").GetArrayLength());
    }

    [Fact]
    public void PTM_05_Oleo_baixo_pelo_valor_respeita_a_partida()
    {
        var c = new CockpitState();
        var orq = new CockpitOrchestrator(c, Array.Empty<TrechoSegmento>());
        orq.IngestMotor(3000, new AmostraAlerta { Rpm = 3000, OilPressBar = 0.3 }, 0.0);
        Assert.Empty(c.Get().Parada);                                                       // pico da partida (~2 s)
        orq.IngestMotor(3000, new AmostraAlerta { Rpm = 3000, OilPressBar = 0.3 }, 1.0);
        orq.IngestMotor(3000, new AmostraAlerta { Rpm = 3000, OilPressBar = 0.3 }, 2.5);
        Assert.Equal(new[] { "ÓLEO BAIXO" }, c.Get().Parada);
    }

    [Fact]
    public void PTM_06_FuelTech_entrega_oleo_e_cambio_aos_alertas()
    {
        var a = CapturaDiaDePista.AlertaDeSample(new T3000Sample
        {
            Rpm = 3000, OilPressBar = 0.4, OilTempC = 135, TransmissionTempC = 145,
        });
        Assert.Equal(0.4, a.OilPressBar);
        Assert.Equal(135, a.OilTempC);
        Assert.Equal(145, a.CambioTempC);
        Assert.Equal(new[] { "ÓLEO BAIXO", "ÓLEO QUENTE", "CÂMBIO QUENTE" }, AlertasParada.Textos(CatalogoAlertas.AvaliarT4000(a)));
        var sem = CapturaDiaDePista.AlertaDeSample(new T3000Sample { Rpm = 3000 });
        Assert.Null(sem.OilPressBar); Assert.Null(sem.OilTempC); Assert.Null(sem.CambioTempC);  // sem sensor = sem dado
    }

    [Fact]
    public void PTM_07_Nomes_so_com_letras_que_a_tela_do_meio_desenha_e_texto_exato_com_acento()
    {
        // A tela do meio (monitor_central.py) desenha só estas letras e DESCARTA o recado inteiro com outra (validar_recado):
        // nome fora daqui apagaria delta, freio e troca junto. Até 20 letras, sem espaço sobrando.
        const string letras = "ABCDEFGHIJKLMNOPQRSTUVWXYZÁÂÃÇÉÊÍÓÔÕÚ ";
        Assert.All(AlertasParada.Ordem, o =>
        {
            Assert.InRange(o.Texto.Length, 1, 20);
            Assert.All(o.Texto, ch => Assert.Contains(ch, letras));
            Assert.Equal(o.Texto.Trim(), o.Texto);
            Assert.DoesNotContain("  ", o.Texto);
        });
        // Texto EXATO (acento sai como \u00D3): o mesmo de Contrato.RECADO_COM_PARADA em
        // P1Fast-retrovisor-suporte/software/testes/test_monitor_central.py — paridade pelos dois lados.
        var s = new CockpitState();
        s.SetParada(new[] { "ÓLEO BAIXO", "CÂMBIO QUENTE" });
        var json = Encoding.UTF8.GetString(RecadoMonitorCentral.Montar(8, s.Get(), new MolduraReducao(), 0));
        Assert.Equal("{\"v\":1,\"seq\":8,\"delta\":{\"cs\":null,\"tom\":null},\"freio\":{\"lit\":0,\"flashSeq\":0},"
                   + "\"troca\":{\"modo\":\"off\",\"nivel\":0},\"parada\":[\"\\u00D3LEO BAIXO\",\"C\\u00C2MBIO QUENTE\"],"
                   + "\"reducao\":{\"ativa\":false,\"cor\":null,\"ms\":0}}", json);
    }
}
