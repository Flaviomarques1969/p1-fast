// ReducaoCambioParidadeTests — catraca do port da conta da redução para o notebook (sinal no monitor do piloto, pedido do Flávio
// 26/11/2026: «mostrar como foi a redução que ele fez [...]»; cores pela regra dele de 26/11 ~22h55: verde de 85% do limite até o
// limite, amarelo abaixo de 85%, vermelho acima do limite, qualquer percentual).
// A régua nasce da FONTE: fixtures/paridade-cambio.json.gz foi gerada pela CASA (web/command-box/cerebro/cambio-reducoes.js, a mesma
// conta da aba Câmbio da TV) por tools/gerar-paridade-cambio.mjs, com a gravação REAL do RaceBox de 31/10 a 100 e a 5 leituras por
// segundo e os casos de borda; tests/node-smoke-cambio-paridade-notebook.mjs reprova se a fixture ficar atrás da casa. Aqui as
// MESMAS leituras passam pelo DetectorReducao e cada redução tem de sair igual, campo a campo. O limite é lido de motor-faixas.js
// (fail-closed). Controles: o limite do motor 1.4 antigo (6.350) e a borboleta apagada TÊM de divergir da casa.
using System.IO.Compression;
using System.Text.Json;
using Xunit;

namespace P1Fast.Cockpit.Domain.Tests;

public class ReducaoCambioParidadeTests
{
    private sealed record Esperada(int Seq, double T, int De, int Para, double? Kmh, double? Pico, int Leituras, double? Pct, string? Cor);

    private sealed record Caso(string Nome, double FimMs, List<double?[]> Amostras, List<Esperada> Reducoes, double LimiteDaFixture);

    private static string Raiz()
    {
        for (var d = new DirectoryInfo(AppContext.BaseDirectory); d is not null; d = d.Parent)
        {
            if (File.Exists(Path.Combine(d.FullName, "web", "command-box", "cerebro", "cambio-reducoes.js"))) return d.FullName;
        }
        throw new FileNotFoundException("cambio-reducoes.js (a casa da conta) não achado subindo de " + AppContext.BaseDirectory);
    }

    private static double? Num(JsonElement e) => e.ValueKind == JsonValueKind.Null ? null : e.GetDouble();

    private static readonly Lazy<List<Caso>> CasosDaFixture = new(() =>
    {
        var p = Path.Combine(Raiz(), "windows", "cockpit", "P1Fast.Cockpit.Domain.Tests", "fixtures", "paridade-cambio.json.gz");
        using var gz = new GZipStream(File.OpenRead(p), CompressionMode.Decompress);
        using var doc = JsonDocument.Parse(gz);
        var limite = doc.RootElement.GetProperty("geradoDe").GetProperty("limite").GetDouble();
        var casos = new List<Caso>();
        foreach (var c in doc.RootElement.GetProperty("casos").EnumerateArray())
        {
            var amostras = c.GetProperty("amostras").EnumerateArray().Select(a => a.EnumerateArray().Select(Num).ToArray()).ToList();
            var reds = c.GetProperty("reducoes").EnumerateArray().Select(r => new Esperada(
                r.GetProperty("seq").GetInt32(), r.GetProperty("t").GetDouble(), r.GetProperty("de").GetInt32(), r.GetProperty("para").GetInt32(),
                Num(r.GetProperty("kmh")), Num(r.GetProperty("pico")), r.GetProperty("leituras").GetInt32(), Num(r.GetProperty("pct")),
                r.GetProperty("cor").ValueKind == JsonValueKind.Null ? null : r.GetProperty("cor").GetString())).ToList();
            casos.Add(new Caso(c.GetProperty("nome").GetString()!, c.GetProperty("fimMs").GetDouble(), amostras, reds, limite));
        }
        return casos;
    });

    public static IEnumerable<object[]> IndicesDosCasos() => Enumerable.Range(0, CasosDaFixture.Value.Count).Select(i => new object[] { i });

    private static (List<ReducaoMedida> lista, List<ReducaoMedida> devolvidas) Rodar(Caso c, double? limite = null, bool semBorboleta = false)
    {
        var det = limite is double l ? new DetectorReducao(l) : new DetectorReducao();
        var devolvidas = new List<ReducaoMedida>();
        foreach (var a in c.Amostras)
        {
            var r = det.Amostra(a[0]!.Value, a[1], a[2], semBorboleta ? null : a[3], a[4]);
            if (r is not null) devolvidas.Add(r);
        }
        var fim = det.Relogio(c.FimMs);
        if (fim is not null) devolvidas.Add(fim);
        return (det.Reducoes.ToList(), devolvidas);
    }

    private static string CorTexto(CorReducao? c) => c switch
    {
        CorReducao.Verde => "verde",
        CorReducao.Amarelo => "amarelo",
        CorReducao.Vermelho => "vermelho",
        _ => "null",
    };

    [Fact]
    public void PRC_00_fixture_da_casa_tem_os_casos_da_gravacao_e_das_bordas()
    {
        var casos = CasosDaFixture.Value;
        Assert.True(casos.Count >= 14, "casos na fixture: " + casos.Count);
        Assert.True(casos[0].Amostras.Count > 20_000 && casos[0].Reducoes.Count >= 10, casos[0].Nome);   // 100 leituras/s
        Assert.True(casos[1].Reducoes.Count >= 30, casos[1].Nome);                                    // 5 leituras/s
    }

    [Theory]
    [MemberData(nameof(IndicesDosCasos))]
    public void PRC_01_mesmas_leituras_mesmas_reducoes_que_a_casa(int i)
    {
        var c = CasosDaFixture.Value[i];
        var (lista, _) = Rodar(c);
        Assert.True(c.Reducoes.Count == lista.Count, $"{c.Nome}: casa {c.Reducoes.Count} reduções × notebook {lista.Count}");
        for (var k = 0; k < lista.Count; k++)
        {
            var e = c.Reducoes[k];
            var n = lista[k];
            var onde = $"{c.Nome} · redução {k + 1}";
            Assert.True(e.Seq == n.Seq && e.T == n.TMs && e.De == n.De && e.Para == n.Para, $"{onde}: seq/t/de/para casa {e} × notebook {n}");
            Assert.True(e.Kmh == n.Kmh, $"{onde}: km/h casa {e.Kmh} × notebook {n.Kmh}");
            Assert.True(e.Pico == n.Pico && e.Leituras == n.Leituras, $"{onde}: pico/leituras casa {e.Pico}/{e.Leituras} × notebook {n.Pico}/{n.Leituras}");
            Assert.True(e.Pct == n.Pct, $"{onde}: fração do limite casa {e.Pct} × notebook {n.Pct}");
            Assert.True((e.Cor ?? "null") == CorTexto(n.Cor), $"{onde}: cor casa {e.Cor} × notebook {CorTexto(n.Cor)}");
        }
    }

    [Fact]
    public void PRC_02_cada_reducao_sai_uma_vez_no_instante_em_que_fecha()
    {
        // o sinal do piloto acende quando Amostra/Relogio devolve a redução: cada uma tem de sair exatamente uma vez, na ordem
        foreach (var c in CasosDaFixture.Value)
        {
            var (lista, devolvidas) = Rodar(c);
            Assert.True(lista.Select(r => r.Seq).SequenceEqual(devolvidas.Select(r => r.Seq)), c.Nome);
        }
    }

    [Fact]
    public void PRC_03_limite_e_o_do_conta_giros_em_motor_faixas()
    {
        var js = File.ReadAllText(Path.Combine(Raiz(), "web", "command-box", "cerebro", "motor-faixas.js"));
        var iRpm = js.IndexOf("\n  rpm: Object.freeze({", StringComparison.Ordinal);
        Assert.True(iRpm > 0, "faixa do rpm não achada em motor-faixas.js");
        const string marca = "limite: Object.freeze({ valor: ";
        var iLim = js.IndexOf(marca, iRpm, StringComparison.Ordinal);
        Assert.True(iLim > 0, "limite do rpm não achado em motor-faixas.js");
        var fim = js.IndexOf(',', iLim + marca.Length);
        var valor = double.Parse(js.Substring(iLim + marca.Length, fim - iLim - marca.Length), System.Globalization.CultureInfo.InvariantCulture);
        Assert.Equal(EnvelopeReducao.LimiteRpm, valor);
        Assert.Equal(valor, CasosDaFixture.Value[0].LimiteDaFixture);
    }

    [Fact]
    public void PRC_04_bordas_da_cor_e_do_numero_na_tela()
    {
        Assert.Equal(CorReducao.Amarelo, EnvelopeReducao.Cor(6119));   // logo abaixo de 85% do limite (6.120)
        Assert.Equal(CorReducao.Verde, EnvelopeReducao.Cor(6120));     // 85% já é verde
        Assert.Equal(CorReducao.Verde, EnvelopeReducao.Cor(7200));     // no limite ainda verde
        Assert.Equal(CorReducao.Vermelho, EnvelopeReducao.Cor(7201));  // acima do limite, qualquer percentual
        Assert.Equal(CorReducao.Amarelo, EnvelopeReducao.Cor(3000));
        Assert.Null(EnvelopeReducao.Cor(null));
        Assert.Null(EnvelopeReducao.Cor(7000, 0));
        Assert.Equal(84, EnvelopeReducao.PctNaTela(0.846 * 7200));    // 84,6% é amarelo: aparece 84, nunca 85
        Assert.Equal(101, EnvelopeReducao.PctNaTela(1.004 * 7200));   // 100,4% é vermelho: aparece 101, nunca 100
        Assert.Equal(100, EnvelopeReducao.PctNaTela(7200));
        Assert.Equal(85, EnvelopeReducao.PctNaTela(6120));
        Assert.Equal(-2, EnvelopeReducao.ArredondarJs(-2.5));          // Math.round do JavaScript
        Assert.Equal(3, EnvelopeReducao.ArredondarJs(2.5));
        Assert.Equal(0, EnvelopeReducao.ArredondarJs(0.49999999999999994));
    }

    [Fact]
    public void PRC_05_controle_limite_do_motor_antigo_diverge_da_casa()
    {
        // com o limite do 1.4 antigo (ShiftLightModos.PerfilBubi, 6.350) alguma cor TEM de mudar — a comparação está viva
        var c = CasosDaFixture.Value[0];
        var (lista, _) = Rodar(c, limite: 6350);
        var diferentes = lista.Zip(c.Reducoes).Count(par => CorTexto(par.First.Cor) != (par.Second.Cor ?? "null"));
        Assert.True(diferentes > 0, "limite 6.350 não mudou nenhuma cor: a régua não está olhando a cor");
    }

    [Fact]
    public void PRC_06_controle_sem_borboleta_a_retomada_entra_no_pico()
    {
        // o caso sobe 6200 → 6300 → 6800 sem cair 3%: só a borboleta fecha a janela (a regra «caiu e subiu» não dispara)
        var c = CasosDaFixture.Value.Single(x => x.Nome.StartsWith("borboleta aberta", StringComparison.Ordinal));
        Assert.True(c.Reducoes.Count == 1 && c.Reducoes[0].Pico == 6300, "a casa devia parar o pico em 6.300 neste caso: " + c.Reducoes.Count);
        var (lista, _) = Rodar(c, semBorboleta: true);
        Assert.True(lista.Count == 1 && lista[0].Pico == 6800, "sem a borboleta a retomada devia entrar no pico (6.800): a régua da borboleta está viva");
    }

    [Fact]
    public void PRC_07_reiniciar_esquece_a_sessao()
    {
        var det = new DetectorReducao();
        det.Amostra(0, 6000, 4, null, 120);
        det.Amostra(200, 6900, 3, null, 120);
        det.Relogio(5000);
        Assert.Single(det.Reducoes);
        det.Reiniciar();
        Assert.Empty(det.Reducoes);
        Assert.False(det.Medindo);
        det.Amostra(6000, 6000, 3, null, 120);                         // sem a marcha de antes, 3ª não é redução
        Assert.False(det.Medindo);
    }
}
