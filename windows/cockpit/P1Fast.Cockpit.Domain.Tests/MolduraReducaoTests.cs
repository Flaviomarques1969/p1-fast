// MolduraReducaoTests — catraca do SINAL da redução na tela do piloto (painel p1fast-sinal-reducao-piloto-2232, item 1 = C, 26/11/2026:
// «a MOLDURA da tela inteira acende PISCANDO na cor da redução por 1,5 s»).
// O tempo do sinal (acende acesa, pisca 125/125 ms, some em 1,5 s), a cor (a da redução, as mesmas da TV do box), a redução nova que
// recomeça, os dois relógios (leitor × tela) e, ponta a ponta, a gravação REAL de 31/10 a 100 leituras por segundo da fixture da
// paridade (gerada da casa da TV): cada redução com cor acende a moldura UMA vez, no instante em que fecha, na cor dela.
using System.IO.Compression;
using System.Text.Json;
using Xunit;

namespace P1Fast.Cockpit.Domain.Tests;

public class MolduraReducaoTests
{
    private static ReducaoMedida Red(CorReducao? cor, int seq = 1) => new(seq, 0, 4, 3, 120, cor is null ? null : 6900, 3, 0.958, cor);

    [Fact]
    public void MR_01_acende_acesa_pisca_125_e_some_em_1_5_s()
    {
        Assert.Equal(1500, MolduraReducao.DuracaoMs);          // decisão dele: 1,5 s
        var m = new MolduraReducao();
        m.Acender(Red(CorReducao.Vermelho), 10_000);
        Assert.Equal(new EstadoMoldura(true, true, CorReducao.Vermelho), m.Estado(10_000));
        Assert.True(m.Estado(10_124.9).Acesa);
        Assert.False(m.Estado(10_125).Acesa);
        Assert.True(m.Estado(10_125).Ativa);
        Assert.True(m.Estado(10_250).Acesa);
        Assert.True(m.Estado(11_499.9).Ativa);
        Assert.False(m.Estado(11_500).Ativa);                   // passou 1,5 s: apagou
        Assert.False(m.Estado(10_000).Ativa);                   // e esqueceu (não volta)
    }

    [Fact]
    public void MR_02_seis_piscadas_em_1_5_s()
    {
        var m = new MolduraReducao();
        m.Acender(Red(CorReducao.Verde), 0);
        int acesas = 0;
        var antes = false;
        for (var t = 0; t < 1600; t++)
        {
            var e = m.Estado(t);
            if (e.Acesa && !antes) acesas++;
            antes = e.Acesa;
        }
        Assert.Equal(6, acesas);
    }

    [Fact]
    public void MR_03_sem_cor_nao_acende()
    {
        var m = new MolduraReducao();
        m.Acender(Red(null), 0);
        m.Acender(null, 0);
        Assert.False(m.Estado(1).Ativa);
        m.Acender(Red(CorReducao.Amarelo), double.NaN);
        Assert.False(m.Estado(1).Ativa);
    }

    [Fact]
    public void MR_04_reducao_nova_recomeca_com_a_cor_nova()
    {
        var m = new MolduraReducao();
        m.Acender(Red(CorReducao.Verde), 0);
        m.Acender(Red(CorReducao.Vermelho, 2), 1000);
        Assert.Equal(CorReducao.Vermelho, m.Estado(1000).Cor);
        Assert.True(m.Estado(2400).Ativa);                       // conta de novo a partir de 1000
        Assert.False(m.Estado(2500).Ativa);
    }

    [Fact]
    public void MR_05_cores_da_tv_do_box()
    {
        Assert.Equal(((byte)0x48, (byte)0xC7, (byte)0x8E), MolduraReducao.Rgb(CorReducao.Verde));
        Assert.Equal(((byte)0xF0, (byte)0xAA, (byte)0x3C), MolduraReducao.Rgb(CorReducao.Amarelo));
        Assert.Equal(((byte)0xFF, (byte)0x4D, (byte)0x4F), MolduraReducao.Rgb(CorReducao.Vermelho));
    }

    [Fact]
    public void MR_06_dois_relogios_janela_vencida_fecha_pelo_relogio_da_tela()
    {
        // leitor em 1.000.000 ms, tela em 50.000 ms: a central para logo depois de engatar a 3ª — a janela de 800 ms vence sem leitura
        var s = new SinalReducao();
        s.Amostra(1_000_000, 50_000, 6000, 4, null, 120);
        s.Amostra(1_000_200, 50_200, 7300, 3, null, 120);
        Assert.True(s.Detector.Medindo);
        Assert.False(s.Quadro(50_900).Ativa);                    // 700 ms depois da troca: ainda medindo o pico
        var e = s.Quadro(51_001);                                // 801 ms depois: fechou pelo relógio da tela
        Assert.Equal(new EstadoMoldura(true, true, CorReducao.Vermelho), e);
        Assert.False(s.Detector.Medindo);
        Assert.True(s.PrecisaDeQuadro(s.Quadro(52_500)));
        Assert.False(s.PrecisaDeQuadro(s.Quadro(52_501)));       // 1,5 s depois de fechar: apagou e nada mede
    }

    [Fact]
    public void MR_07_reiniciar_apaga_e_esquece()
    {
        var s = new SinalReducao();
        s.Amostra(0, 0, 6000, 4, null, 120);
        s.Amostra(200, 200, 6900, 3, null, 120);
        s.Amostra(1200, 1200, 5000, 3, null, 120);               // leitura atrasada fecha a redução: moldura acesa
        Assert.True(s.Quadro(1200).Ativa);
        s.Reiniciar();
        Assert.False(s.Quadro(1201).Ativa);
        Assert.Empty(s.Detector.Reducoes);
    }

    private static string Raiz()
    {
        for (var d = new DirectoryInfo(AppContext.BaseDirectory); d is not null; d = d.Parent)
        {
            if (File.Exists(Path.Combine(d.FullName, "web", "command-box", "cerebro", "cambio-reducoes.js"))) return d.FullName;
        }
        throw new FileNotFoundException("cambio-reducoes.js não achado subindo de " + AppContext.BaseDirectory);
    }

    private static double? Num(JsonElement e) => e.ValueKind == JsonValueKind.Null ? null : e.GetDouble();

    [Fact]
    public void MR_08_gravacao_real_cada_reducao_acende_uma_vez_na_cor_dela()
    {
        // a fixture da paridade (gerada da casa da TV): 31/10 a 100 leituras por segundo; a tela anda 33 ms por quadro
        var p = Path.Combine(Raiz(), "windows", "cockpit", "P1Fast.Cockpit.Domain.Tests", "fixtures", "paridade-cambio.json.gz");
        using var gz = new GZipStream(File.OpenRead(p), CompressionMode.Decompress);
        using var doc = JsonDocument.Parse(gz);
        var caso = doc.RootElement.GetProperty("casos")[0];
        var esperadas = caso.GetProperty("reducoes").EnumerateArray()
            .Where(r => r.GetProperty("cor").ValueKind != JsonValueKind.Null).Select(r => r.GetProperty("cor").GetString()!).ToList();
        Assert.True(esperadas.Count >= 10, "reduções com cor na gravação: " + esperadas.Count);

        const double telaMenosLeitor = -900_000;                 // relógios diferentes de propósito
        static string Nome(CorReducao c) => c.ToString().ToLowerInvariant();
        var s = new SinalReducao();
        var acendidas = new List<string>();
        double ultimoQuadro = double.NegativeInfinity;
        foreach (var a in caso.GetProperty("amostras").EnumerateArray())
        {
            var v = a.EnumerateArray().Select(Num).ToArray();
            var tela = v[0]!.Value + telaMenosLeitor;
            var r = s.Amostra(v[0]!.Value, tela, v[1], v[2], v[3], v[4]);
            if (r?.Cor is CorReducao c)
            {
                acendidas.Add(Nome(c));
                Assert.Equal(new EstadoMoldura(true, true, c), s.Quadro(tela));   // acende NA HORA, acesa, na cor da redução
                ultimoQuadro = tela;
            }
            else if (tela - ultimoQuadro >= 33)
            {
                var e = s.Quadro(tela);                                            // quadro da tela entre as leituras
                Assert.True(!e.Ativa || e.Cor is not null);
                ultimoQuadro = tela;
            }
        }
        // a última janela pode fechar pelo relógio da tela (a gravação acaba): acende também
        var antesDoFim = s.Detector.Reducoes.Count;
        var fim = s.Quadro(caso.GetProperty("fimMs").GetDouble() + telaMenosLeitor);
        if (s.Detector.Reducoes.Count > antesDoFim && s.Detector.Reducoes[^1].Cor is CorReducao cf)
        {
            acendidas.Add(Nome(cf));
            Assert.Equal(new EstadoMoldura(true, true, cf), fim);
        }
        Assert.Equal(esperadas, acendidas);                                         // uma vez cada, na ordem, na cor da casa
    }
}
