// Prova do leitor de texto slcan (LAWICEL CAN232): linha → quadro, pedaços → linhas,
// erro do adaptador (BEL), lixo. Sem FuelTech aqui — só transporte.

using System;
using System.Linq;
using System.Text;
using P1Fast.Cockpit.Domain;
using Xunit;

namespace P1Fast.Cockpit.Domain.Tests;

public class SlcanLineParserTests
{
    [Fact]
    public void Quadro_estendido_29_bits_le_id_dlc_e_dados()
    {
        // Exemplo 3 do documento FTCAN 2.0: ID 0x140011FF, dados FF 00 84 07 D0
        var f = SlcanLineParser.ParseLine("T140011FF5FF008407D0");
        Assert.NotNull(f);
        Assert.True(f!.Value.Extended);
        Assert.Equal(0x140011FFu, f.Value.Id);
        Assert.Equal(5, f.Value.Dlc);
        Assert.Equal(new byte[] { 0xFF, 0x00, 0x84, 0x07, 0xD0 }, f.Value.Data);
        Assert.Null(f.Value.TimestampMs);
        // campos FTCAN lidos do ID (tabela do exemplo 3)
        Assert.Equal(0x5000, f.Value.ProductId);
        Assert.Equal(0x0280, f.Value.ProductTypeId);
        Assert.Equal(0, f.Value.UniqueId);
        Assert.Equal(2, f.Value.DataFieldId);
        Assert.Equal(0x1FF, f.Value.MessageId);
        Assert.False(f.Value.IsResponse);
    }

    [Fact]
    public void Quadro_padrao_11_bits_e_minusculas_tambem_leem()
    {
        var f = SlcanLineParser.ParseLine("t1238aabbccddeeff0011");
        Assert.NotNull(f);
        Assert.False(f!.Value.Extended);
        Assert.Equal(0x123u, f.Value.Id);
        Assert.Equal(8, f.Value.Dlc);
        Assert.Equal(0xAA, f.Value.Data[0]);
        Assert.Equal(0x11, f.Value.Data[7]);
    }

    [Fact]
    public void Carimbo_de_tempo_opcional_de_4_hex_e_lido()
    {
        var f = SlcanLineParser.ParseLine("T14080600800C8019001180208" + "1234");
        Assert.NotNull(f);
        Assert.Equal(0x1234, f!.Value.TimestampMs);
        Assert.Equal(8, f.Value.Dlc);
    }

    [Theory]
    [InlineData("")]
    [InlineData("X")]
    [InlineData("T1400")]                    // curta demais
    [InlineData("T140011FF9FF008407D0AABBCCDD")] // DLC 9
    [InlineData("T140011FF5FF0084G7D0")]     // hex inválido
    [InlineData("T140011FF5FF0084")]         // menos dados que o DLC
    [InlineData("r1230")]                    // RTR
    [InlineData("TFFFFFFFF0")]               // ID acima de 29 bits
    [InlineData("t8000")]                    // ID acima de 11 bits
    [InlineData("z")]
    public void Linha_que_nao_e_quadro_de_dados_vira_null(string linha)
    {
        Assert.Null(SlcanLineParser.ParseLine(linha));
    }

    [Fact]
    public void Formatar_e_ler_de_volta_devolve_o_mesmo_quadro()
    {
        var original = new FtCanFrame(0x14080602, true, new byte[] { 0x03, 0x80, 0x14, 0x50, 0x03, 0xB6, 0x00, 0x00 });
        var linha = SlcanLineParser.FormatLine(original);
        Assert.Equal("T14080602803801450" + "03B60000", linha);
        var volta = SlcanLineParser.ParseLine(linha);
        Assert.Equal(original.Id, volta!.Value.Id);
        Assert.Equal(original.Data, volta.Value.Data);
    }

    [Fact]
    public void Splitter_junta_pedacos_e_devolve_linhas_inteiras()
    {
        var sp = new SlcanLineSplitter();
        var texto = Encoding.ASCII.GetBytes("T140011FF5FF008407D0\rT14080600800C8019001180208\r");
        var linhas = new System.Collections.Generic.List<string>();
        for (int i = 0; i < texto.Length; i += 3)
        {
            int n = Math.Min(3, texto.Length - i);
            var pedaco = new byte[n]; Array.Copy(texto, i, pedaco, 0, n);
            linhas.AddRange(sp.Feed(pedaco, n));
        }
        Assert.Equal(2, linhas.Count);
        Assert.Equal("T140011FF5FF008407D0", linhas[0]);
        Assert.Equal("T14080600800C8019001180208", linhas[1]);
        Assert.Equal(0, sp.Bells);
    }

    [Fact]
    public void Splitter_conta_BEL_descarta_o_que_vinha_e_ignora_lixo_longo()
    {
        var sp = new SlcanLineSplitter();
        var bytes = Encoding.ASCII.GetBytes("T1400\aT140011FF5FF008407D0\r" + new string('Q', 60) + "\rt1230\r");
        var linhas = sp.Feed(bytes, bytes.Length);
        Assert.Equal(1, sp.Bells);
        Assert.Equal(1, sp.Discarded);
        Assert.Equal(new[] { "T140011FF5FF008407D0", "t1230" }, linhas.ToArray());
    }

    [Fact]
    public void BuildId_monta_o_id_da_tabela_de_pacotes_simplificados()
    {
        // tabela "Simplified packets": FT600/550/450 = 0x14080600; FT500 = 0x14000600
        Assert.Equal(0x14080600u, FtCanFrame.BuildId(FtcanIds.ProductTypeFt600, 0, 0, 0x600));
        Assert.Equal(0x14000600u, FtCanFrame.BuildId(FtcanIds.ProductTypeFt500, 0, 0, 0x600));
        // exemplo 3: FT500, único 0, FTCAN (2), 0x1FF
        Assert.Equal(0x140011FFu, FtCanFrame.BuildId(FtcanIds.ProductTypeFt500, 0, 2, 0x1FF));
    }
}
