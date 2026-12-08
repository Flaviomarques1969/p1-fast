// Auditoria 07/12/2026 (Raspberry + notebook), achado ALTO: nenhum atalho de pista passava --monitor-central e o único IP que
// existia era o da bancada (DHCP de casa) — no carro a tela central ficava «SEM SINAL DO NOTEBOOK». Agora a opção aceita a lista
// «carro,bancada» e os 3 atalhos de pista a passam. Trava: a leitura da lista (RecadoMonitorCentral.Destinos) e os atalhos.

using System.Net;
using P1Fast.Cockpit.Domain;
using Xunit;

namespace P1Fast.Cockpit.Domain.Tests;

public class AuditoriaManha0712Tests
{
    [Fact]
    public void AM_01_Carro_e_bancada_na_mesma_opcao()
    {
        var ips = RecadoMonitorCentral.Destinos("192.168.47.12,192.168.31.179", out var ruins);
        Assert.Equal(new[] { IPAddress.Parse("192.168.47.12"), IPAddress.Parse("192.168.31.179") }, ips);
        Assert.Empty(ruins);
    }

    [Fact]
    public void AM_02_Um_IP_so_continua_valendo()
    {
        var ips = RecadoMonitorCentral.Destinos(" 192.168.31.179 ", out var ruins);
        Assert.Single(ips);
        Assert.Empty(ruins);
    }

    [Theory]
    [InlineData("12")]            // IPAddress.TryParse aceitaria como 0.0.0.12
    [InlineData("1.2")]           // e como 1.0.0.2
    [InlineData("retro2.local")]
    [InlineData("192.168.47.300")]
    public void AM_03_O_que_nao_e_IP_fica_de_fora_e_e_dito(string ruim)
    {
        var ips = RecadoMonitorCentral.Destinos($"192.168.47.12,{ruim}", out var ruins);
        Assert.Equal(new[] { IPAddress.Parse("192.168.47.12") }, ips);   // o bom segue
        Assert.Equal(new[] { ruim }, ruins);
    }

    [Fact]
    public void AM_04_Vazio_e_repetido()
    {
        Assert.Empty(RecadoMonitorCentral.Destinos(null, out _));
        Assert.Empty(RecadoMonitorCentral.Destinos(" , ", out _));
        Assert.Single(RecadoMonitorCentral.Destinos("192.168.47.12,192.168.47.12", out _));
    }

    [Fact]
    public void AM_05_IPv6_link_local_aceito()
    {
        var ips = RecadoMonitorCentral.Destinos("fe80::2ecf:67ff:fe04:576a", out var ruins);
        Assert.Single(ips);
        Assert.Empty(ruins);
    }

    [Theory]
    [InlineData("P1FAST-AO-VIVO.cmd")]
    [InlineData("IR-AO-VIVO-TESTE.cmd")]
    [InlineData("IR-AO-VIVO-PRODUCAO.cmd")]
    [InlineData("TESTE-AO-VIVO.cmd")]
    public void AM_06_Atalhos_de_pista_mandam_para_a_tela_central(string atalho)
    {
        var dir = AppContext.BaseDirectory;
        while (dir is not null && !File.Exists(Path.Combine(dir, atalho))) dir = Path.GetDirectoryName(dir);
        Assert.NotNull(dir);
        var linhaDoApp = File.ReadAllLines(Path.Combine(dir!, atalho)).Single(l => l.StartsWith("start \"\" \"%EXE%\""));
        Assert.Contains("\"--monitor-central=192.168.47.12,192.168.31.179\"", linhaDoApp);
        Assert.Contains("--central=ft470", linhaDoApp);                   // nada do que já estava saiu
        Assert.Contains("--display-index 2", linhaDoApp);
    }
    [Fact]
    public void AM_07_Todo_atalho_que_abre_o_app_ao_vivo_manda_para_a_tela_central()
    {
        // A lista sai da PASTA, não de nomes escritos à mão (o TESTE-AO-VIVO.cmd ficou de fora da 1ª lista desta auditoria).
        var dir = AppContext.BaseDirectory;
        while (dir is not null && !File.Exists(Path.Combine(dir, "P1FAST-AO-VIVO.cmd"))) dir = Path.GetDirectoryName(dir);
        Assert.NotNull(dir);
        var aoVivo = Directory.GetFiles(dir!, "*.cmd")
            .SelectMany(f => File.ReadAllLines(f).Select(l => (Arquivo: Path.GetFileName(f), Linha: l)))
            .Where(x => x.Linha.StartsWith("start \"\" \"%EXE%\"") && x.Linha.Contains("--live"))
            .ToList();
        Assert.True(aoVivo.Count >= 4, $"só {aoVivo.Count} atalhos ao vivo achados: a régua ficou cega?");
        var sem = aoVivo.Where(x => !x.Linha.Contains("\"--monitor-central=192.168.47.12,192.168.31.179\"")).Select(x => x.Arquivo);
        Assert.Empty(sem);
    }

    [Fact]
    public void AM_08_Comentario_de_cmd_sem_barra_interrogacao()
    {
        // 07/12/2026: no notebook, o TESTE-AO-VIVO.cmd morria na linha 8 com «cockpit-bubi-dev-teste) foi inesperado neste
        // momento» (saída 255): o cmd lê «/?» até dentro de REM/:: como pedido de ajuda e quebra o roteiro antes de abrir o
        // cockpit. A lista sai da PASTA windows/ inteira (todo .cmd), não de nomes escritos à mão.
        var dir = AppContext.BaseDirectory;
        while (dir is not null && !File.Exists(Path.Combine(dir, "P1FAST-AO-VIVO.cmd"))) dir = Path.GetDirectoryName(dir);
        Assert.NotNull(dir);
        var windows = Path.GetDirectoryName(dir!)!;
        var cmds = Directory.GetFiles(windows, "*.cmd", SearchOption.AllDirectories)
            .Where(f => !f.Contains($"{Path.DirectorySeparatorChar}bin{Path.DirectorySeparatorChar}") && !f.Contains($"{Path.DirectorySeparatorChar}obj{Path.DirectorySeparatorChar}"))
            .ToList();
        Assert.True(cmds.Count >= 10, $"só {cmds.Count} .cmd achados: a régua ficou cega?");
        var ruins = cmds
            .SelectMany(f => File.ReadAllLines(f).Select((l, i) => (Arquivo: Path.GetFileName(f), N: i + 1, Linha: l.TrimStart())))
            .Where(x => (x.Linha.StartsWith("REM", StringComparison.OrdinalIgnoreCase) || x.Linha.StartsWith("::")) && x.Linha.Contains("/?"))
            .Select(x => $"{x.Arquivo}:{x.N}");
        Assert.Empty(ruins);
    }
}
