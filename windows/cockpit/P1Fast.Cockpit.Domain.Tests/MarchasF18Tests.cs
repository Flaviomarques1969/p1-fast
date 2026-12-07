// Câmbio F18 = 5 marchas à frente (Flávio 07/12/2026: «5 o f18 possui»). Com --marchas=5 e a marcha da FuelTech, a luz de troca
// só some durante a contagem do freio na 5ª (painel p1fast-troca-na-contagem-freio-1954 = C; regra em TF_04–TF_07). Sem a opção,
// o app volta à regra antiga (some a contagem inteira) sem avisar ninguém — por isso a trava confere TODO atalho que abre o app
// ao vivo. A lista sai da PASTA (régua nasce da fonte), com controle de que a régua não ficou cega.

using Xunit;

namespace P1Fast.Cockpit.Domain.Tests;

public class MarchasF18Tests
{
    private static List<(string Arquivo, string Linha)> AtalhosAoVivo()
    {
        var dir = AppContext.BaseDirectory;
        while (dir is not null && !File.Exists(Path.Combine(dir, "P1FAST-AO-VIVO.cmd"))) dir = Path.GetDirectoryName(dir);
        Assert.NotNull(dir);
        return Directory.GetFiles(dir!, "*.cmd")
            .SelectMany(f => File.ReadAllLines(f).Select(l => (Arquivo: Path.GetFileName(f), Linha: l)))
            .Where(x => x.Linha.StartsWith("start \"\" \"%EXE%\"") && x.Linha.Contains("--live"))
            .ToList();
    }

    [Fact]
    public void MF_01_Todo_atalho_ao_vivo_abre_com_as_5_marchas_do_F18()
    {
        var aoVivo = AtalhosAoVivo();
        Assert.True(aoVivo.Count >= 4, $"só {aoVivo.Count} atalhos ao vivo achados: a régua ficou cega?");
        var sem = aoVivo.Where(x => !x.Linha.Split(' ').Contains("--marchas=5")).Select(x => x.Arquivo);
        Assert.Empty(sem);
    }

    [Fact]
    public void MF_02_Nenhum_atalho_ao_vivo_leva_outro_numero_de_marchas()
    {
        // Controle: um «--marchas=6» esquecido ao lado do 5 passaria no MF_01; o app fica com a ÚLTIMA opção da linha.
        var outros = AtalhosAoVivo()
            .SelectMany(x => x.Linha.Split(' ').Where(p => p.StartsWith("--marchas=") && p != "--marchas=5").Select(p => $"{x.Arquivo}: {p}"));
        Assert.Empty(outros);
    }
}
