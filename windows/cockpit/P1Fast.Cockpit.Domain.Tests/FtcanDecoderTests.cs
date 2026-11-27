// Prova do decodificador FTCAN 2.0 (FuelTech) contra os EXEMPLOS NUMÉRICOS do documento
// oficial (R044/R045, "Examples" 1-4) e contra a tabela de pacotes simplificados —
// e da ponte para a amostra do cockpit (T3000Sample → AlertaDeSample): nada vira
// alarme falso quando a central não mandou o dado.

using System;
using P1Fast.Cockpit.Domain;
using Xunit;

namespace P1Fast.Cockpit.Domain.Tests;

public class FtcanDecoderTests
{
    private static FtCanFrame Q(uint id, params byte[] data) => new(id, true, data);

    // IDs da FT450 (faixa FT600, ID único 0): pacotes simplificados
    private const uint Simp600 = 0x14080600, Simp601 = 0x14080601, Simp602 = 0x14080602, Simp603 = 0x14080603, Simp607 = 0x14080607, Simp608 = 0x14080608;

    private static byte[] Be(params int[] vals)
    {
        var b = new byte[vals.Length * 2];
        for (int i = 0; i < vals.Length; i++) { b[i * 2] = (byte)((vals[i] >> 8) & 0xFF); b[i * 2 + 1] = (byte)(vals[i] & 0xFF); }
        return b;
    }

    [Fact]
    public void Exemplo_1_oficial_quadro_padrao_com_RPM_2000()
    {
        // ID 0x140001FF · dados 00 84 07 D0 → MeasureID 0x0084 = DataID 0x0042 (RPM), valor 0x07D0 = 2000
        var d = new FtcanDecoder();
        Assert.True(d.Ingest(Q(0x140001FF, 0x00, 0x84, 0x07, 0xD0)));
        var s = d.Snapshot(1);
        Assert.NotNull(s);
        Assert.Equal(2000, s!.Rpm);
        Assert.Equal(0x5000, d.EcuProductId);
        Assert.Equal(1, d.GetStats().MeasuresDecoded);
    }

    [Fact]
    public void Exemplo_2_oficial_quadro_padrao_com_RPM_2000_e_TPS_50()
    {
        var d = new FtcanDecoder();
        d.Ingest(Q(0x140002FF, 0x00, 0x84, 0x07, 0xD0, 0x00, 0x02, 0x01, 0xF4));
        var s = d.Snapshot(1)!;
        Assert.Equal(2000, s.Rpm);
        Assert.Equal(50.0, s.TpsPct, 3);
    }

    [Fact]
    public void Exemplo_3_oficial_pacote_unico_FTCAN_com_RPM_2000()
    {
        var d = new FtcanDecoder();
        d.Ingest(Q(0x140011FF, 0xFF, 0x00, 0x84, 0x07, 0xD0));
        Assert.Equal(2000, d.Snapshot(1)!.Rpm);
    }

    [Fact]
    public void Exemplo_4_oficial_pacote_segmentado_com_5_medidas()
    {
        // 4 quadros em 0x140012FF: tamanho 0x0014 = 20 bytes = 5 medidas de 4 bytes
        var d = new FtcanDecoder();
        d.Ingest(Q(0x140012FF, 0x00, 0x00, 0x14, 0x00, 0x04, 0x00, 0x14, 0x00)); // MAP = 0x0014 → 0.020 bar; 1º byte do TPS
        d.Ingest(Q(0x140012FF, 0x01, 0x02, 0x03, 0xE8, 0x00, 0xA2, 0x00, 0x00)); // TPS 0x03E8 → 100.0 %; O2 média 0
        d.Ingest(Q(0x140012FF, 0x02, 0x00, 0x10, 0x00, 0x00, 0x00, 0x8E, 0x00)); // modo de largada 0; 3 bytes do avanço
        d.Ingest(Q(0x140012FF, 0x03, 0x00));                                     // avanço 0.0°
        var st = d.GetStats();
        Assert.Equal(1, st.SegmentsCompleted);
        Assert.Equal(0, st.SegmentsDiscarded);
        Assert.Equal(5, st.MeasuresDecoded);
        var s = d.Snapshot(1)!;
        Assert.Equal(0.020, s.MapBar, 3);
        Assert.Equal(100.0, s.TpsPct, 3);
        Assert.Equal(0, s.LambdaWBRaw);
        Assert.Equal(0.0, s.IgnicaoAvancoDeg!.Value, 3);
        Assert.True(d.TryGetRaw(FtcanIds.LaunchMode, out var modo)); Assert.Equal(0, modo);
    }

    [Fact]
    public void Segmento_fora_de_ordem_e_descartado_e_nao_contamina()
    {
        var d = new FtcanDecoder();
        d.Ingest(Q(0x140012FF, 0x00, 0x00, 0x14, 0x00, 0x04, 0x00, 0x14, 0x00));
        d.Ingest(Q(0x140012FF, 0x02, 0x00, 0x10, 0x00, 0x00, 0x00, 0x8E, 0x00)); // pulou o 0x01
        var st = d.GetStats();
        Assert.Equal(0, st.SegmentsCompleted);
        Assert.Equal(1, st.SegmentsDiscarded);
        Assert.Equal(0, st.MeasuresDecoded);
        Assert.Null(d.Snapshot(1));
    }

    [Fact]
    public void Pacotes_simplificados_da_FT450_viram_a_amostra_do_cockpit()
    {
        var d = new FtcanDecoder();
        d.Ingest(Q(Simp600, Be(200, 400, 280, 520)));        // TPS 20.0 % · MAP 0.400 bar · ar 28.0 °C · motor 52.0 °C
        d.Ingest(Q(Simp601, Be(3000, 3200, 0, 3)));          // óleo 3.000 bar · comb. 3.200 bar · água 0 · marcha 3
        d.Ingest(Q(Simp602, Be(896, 5200, 950, 0)));         // λ 0.896 · 5200 rpm · óleo 95.0 °C · pit 0
        d.Ingest(Q(Simp603, Be(1606, 1600, 1590, 1595)));    // rodas (km/h ×0.1)
        d.Ingest(Q(Simp607, Be(1020, 150, 350, 0)));         // corr. λ 1.020 · fluxo 1.50 L/min · t.inj A 3.50 ms · B 0
        d.Ingest(Q(Simp608, Be(950, 0, 0, 1250)));           // óleo 95.0 · câmbio 0 · consumo (cru) · freio 1.250 bar
        var s = d.Snapshot(123.4);
        Assert.NotNull(s);
        Assert.Equal("ft450-ftcan", s!.Source);
        Assert.Equal(123.4, s.TMono);
        Assert.Equal(5200, s.Rpm);
        Assert.Equal(20.0, s.TpsPct, 3);
        Assert.Equal(0.400, s.MapBar, 3);
        Assert.Equal(28, s.AirTempC);
        Assert.Equal(52, s.WaterTempC);
        Assert.Equal(0.896, s.Lambda, 3);
        Assert.Equal(896, s.LambdaWBRaw);
        Assert.Equal(95, s.OilTempC);
        Assert.Equal(3.0, s.OilPressBar!.Value, 3);
        Assert.Equal(3.2, s.FuelPressBar!.Value, 3);
        Assert.Equal(3, s.Marcha);
        Assert.Equal(160.6, s.SpeedKmh, 3);          // sem velocidade de tração/veículo: maior roda
        Assert.Equal(1.25, s.PressaoFreioBar!.Value, 3);
        Assert.True(s.ChecksumOk);
        Assert.True(s.LeituraPlausivel);
        Assert.Empty(s.SanidadeMotivos);
        Assert.Equal(6, d.GetStats().FramesSimplified);
        Assert.Equal(0x5020, d.EcuProductId);
    }

    [Fact]
    public void Temperatura_negativa_vem_em_int16_com_sinal()
    {
        var d = new FtcanDecoder();
        d.Ingest(Q(Simp600, Be(0, 0, unchecked((short)-50) & 0xFFFF, 0)));   // ar -5.0 °C
        var s = d.Snapshot(1)!;
        Assert.Equal(-5, s.AirTempC);
    }

    [Fact]
    public void Marcha_negativa_segue_a_nota_2_menos_1_e_re()
    {
        var d = new FtcanDecoder();
        d.Ingest(Q(Simp601, Be(0, 0, 0, unchecked((short)-1) & 0xFFFF)));
        d.Ingest(Q(Simp602, Be(0, 900, 0, 0)));
        Assert.Equal(-1, d.Snapshot(1)!.Marcha);
    }

    [Fact]
    public void ECU_com_ID_unico_diferente_de_zero_e_FT500_sao_aceitas()
    {
        var d = new FtcanDecoder();
        d.Ingest(Q(FtCanFrame.BuildId(FtcanIds.ProductTypeFt600, 1, 0, 0x602), Be(0, 3000, 0, 0))); // ProductID 0x5021
        Assert.Equal(0x5021, d.EcuProductId);
        Assert.Equal(3000, d.Snapshot(1)!.Rpm);

        var d2 = new FtcanDecoder();
        d2.Ingest(Q(0x14000602, Be(0, 3100, 0, 0)));   // FT500
        Assert.Equal(3100, d2.Snapshot(1)!.Rpm);
    }

    [Fact]
    public void Aparelho_que_nao_e_ECU_e_quadro_de_11_bits_sao_ignorados()
    {
        var d = new FtcanDecoder();
        // WB-O2 Nano (ProductTypeID 0x0240, ProductID 0x4800) mandando "Exhaust O2" em pacote único FTCAN
        uint nano = FtCanFrame.BuildId(FtcanIds.ProductTypeWbO2Nano, 0, 2, 0x1FF);
        Assert.False(d.Ingest(Q(nano, 0xFF, 0x00, 0x4E, 0x03, 0x80)));
        Assert.False(d.Ingest(new FtCanFrame(0x7E8, false, new byte[] { 0x00, 0x84, 0x07, 0xD0 })));
        var st = d.GetStats();
        Assert.Equal(2, st.FramesIgnored);
        Assert.Equal(0, st.FramesEcu);
        Assert.False(d.TemAmostra);
        Assert.Null(d.Snapshot(1));
    }

    [Fact]
    public void Status_MeasureID_impar_nao_sobrescreve_o_valor()
    {
        var d = new FtcanDecoder();
        d.Ingest(Q(0x140001FF, 0x00, 0x84, 0x07, 0xD0));   // RPM = 2000 (valor)
        d.Ingest(Q(0x140001FF, 0x00, 0x85, 0x00, 0x01));   // RPM status = 1 (bit 0 do MeasureID)
        Assert.Equal(2000, d.Snapshot(1)!.Rpm);
        Assert.True(d.TryGetStatus(FtcanIds.Rpm, out var st)); Assert.Equal(1, st);
    }

    [Fact]
    public void Transmissao_de_tempo_real_traz_bateria_pedal_corte_e_luz_de_troca()
    {
        var d = new FtcanDecoder();
        d.Ingest(Q(Simp602, Be(0, 2500, 0, 0)));
        d.Ingest(Q(0x140001FF, 0x00, 0x12, 0x05, 0x64, 0x05, 0x08, 0x02, 0x58));   // bateria 13.80 V · pedal 1 = 60.0 %
        d.Ingest(Q(0x140001FF, 0x00, 0x96, 0x00, 0x0A, 0x04, 0x42, 0x17, 0xA2));   // corte 10 % · luz de troca 6050 rpm
        var s = d.Snapshot(1)!;
        Assert.Equal(13.80, s.BatteryV, 3);
        Assert.Equal(60.0, s.PedalAceleradorPct, 3);
        Assert.Equal(10, s.AtuacaoCorteIgnicao);
        Assert.Equal(6050, s.RpmLuzDeMarchaEcu);
    }

    [Fact]
    public void Flags_de_alerta_da_ECU_viram_os_alarmes_que_o_cockpit_conhece()
    {
        var d = new FtcanDecoder();
        d.Ingest(Q(Simp602, Be(0, 2500, 0, 0)));
        // antes das flags: chave ausente → o cockpit lê "sem dado" (null), nunca alarme
        var antes = CapturaDiaDePista.AlertaDeSample(d.Snapshot(1)!);
        Assert.Null(antes.BaixaPressaoOleo);
        Assert.Null(antes.BaixaPressaoCombustivel);
        Assert.Null(antes.AlertaNivelCombustivel);

        int flags1 = (1 << FtcanIds.Flag1LowOilPressure) | (1 << FtcanIds.Flag1ExcessRpm);
        d.Ingest(Q(0x140001FF, 0x04, 0x4A, (byte)(flags1 >> 8), (byte)(flags1 & 0xFF)));
        var s = d.Snapshot(2)!;
        Assert.True(s.Alarmes["baixaPressaoOleo"]);
        Assert.True(s.Alarmes["excessoRotacao"]);
        Assert.False(s.Alarmes["excessoTempMotor"]);
        Assert.False(s.Alarmes["baixaPressaoCombustivel"]);
        Assert.False(s.Alarmes.ContainsKey("alertaNivelCombustivel")); // a FuelTech não tem este alarme: fica ausente
        Assert.Equal(flags1, s.EcuErrorBits);
        Assert.True(s.StatusSinais["alarme"]);
        var depois = CapturaDiaDePista.AlertaDeSample(s);
        Assert.True(depois.BaixaPressaoOleo);
        Assert.False(depois.BaixaPressaoCombustivel);
    }

    [Fact]
    public void Sonda_ausente_le_zero_e_vira_sem_dado_na_ponte_de_alertas()
    {
        var d = new FtcanDecoder();
        d.Ingest(Q(Simp602, Be(0, 2500, 0, 0)));   // λ cru 0
        var s = d.Snapshot(1)!;
        Assert.Equal(0, s.LambdaWBRaw);
        Assert.True(s.LeituraPlausivel);           // λ 0 não reprova a amostra (é "sem sonda")
        Assert.Null(CapturaDiaDePista.AlertaDeSample(s).Lambda);
    }

    [Fact]
    public void Valor_fora_do_fisico_marca_a_amostra_como_implausivel()
    {
        var d = new FtcanDecoder();
        d.Ingest(Q(Simp602, Be(0, 20000, 0, 0)));   // teto físico 12000 (26/11/2026: o 2.2 passa de 8000 numa redução errada)
        var s = d.Snapshot(1)!;
        Assert.False(s.LeituraPlausivel);
        Assert.Contains("rpm:20000", s.SanidadeMotivos);
    }

    [Fact]
    public void Contador_de_medidas_novas_zera_na_foto()
    {
        var d = new FtcanDecoder();
        Assert.Equal(0, d.MeasuresSinceSnapshot);
        d.Ingest(Q(Simp600, Be(1, 2, 3, 4)));
        Assert.Equal(4, d.MeasuresSinceSnapshot);
        var primeira = d.Snapshot(1);
        Assert.NotNull(primeira);
        Assert.Equal(8, primeira!.BytesLen);        // 4 valores × 2 bytes do pacote simplificado
        Assert.Equal(0, d.MeasuresSinceSnapshot);
        var segunda = d.Snapshot(2)!;               // sem dado novo a foto ainda sai (último valor)…
        Assert.Equal(0, segunda.BytesLen);          // …mas com 0 bytes novos
        Assert.Equal(primeira.TpsPct, segunda.TpsPct);
    }

    [Fact]
    public void Velocidade_prefere_tracao_depois_veiculo_depois_rodas()
    {
        var d = new FtcanDecoder();
        d.Ingest(Q(Simp602, Be(0, 2500, 0, 0)));
        d.Ingest(Q(Simp603, Be(1000, 1000, 1000, 1000)));           // rodas 100.0
        Assert.Equal(100.0, d.Snapshot(1)!.SpeedKmh, 3);
        d.Ingest(Q(0x140001FF, 0x05, 0x20, 0x04, 0x4C));            // veículo (0x0290) 110.0
        Assert.Equal(110.0, d.Snapshot(2)!.SpeedKmh, 3);
        d.Ingest(Q(0x140001FF, 0x00, 0x14, 0x04, 0xB0));            // tração (0x000A) 120.0
        Assert.Equal(120.0, d.Snapshot(3)!.SpeedKmh, 3);
    }
}
