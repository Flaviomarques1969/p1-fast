// ZeroDoBoxStore — guarda o último zero do box do notebook (item 4 da fila da arquitetura, 06/11/2026,
// «zerar no box em toda saída»). Um arquivo só, ~/p1fast-sessoes/zero-do-box.json (mesma pasta das sessões): o
// zero é do APARELHO montado no carro, não da sessão. Escrita ATÔMICA no molde do RecordesStore (.tmp + fsync +
// rename por cima): queda no meio deixa o arquivo antigo OU o novo inteiro, nunca meio arquivo.
// Tolerante: ausente/ilegível → null (a peça do G segue como antes: sem zero até a 1ª parada).
// Consertos (2)+(7) do revisor (06/11): a hora guardada é a do GPS (TGpsMs, do fix em que o zero fechou), não a do
// Windows — o relógio do notebook pulou 5 dias entre boots em 05/11. X, Y e TGpsMs são OBRIGATÓRIOS no arquivo:
// JSON válido sem algum deles = ilegível (antes um arquivo sem X/Y virava zero (0, 0) herdado).
// Só o AO VIVO usa (MainWindow.Live.cs); o replay não carrega nem grava — mesma regra dos recordes.

using System.Text.Json;
using System.Text.Json.Serialization;

namespace P1Fast.Cockpit.Domain;

/// <summary>O que vai no arquivo: o zero (g, referencial do aparelho) e a hora do GPS (epoch ms) do fix em que fechou.</summary>
public sealed class ZeroDoBoxGuardado
{
    [JsonRequired] public double X { get; set; }
    [JsonRequired] public double Y { get; set; }
    public double? Z { get; set; }
    [JsonRequired] public long TGpsMs { get; set; }

    [JsonIgnore] public ZeroDoBox Zero => new(X, Y, Z);
}

public sealed class ZeroDoBoxStore
{
    public const string NomeArquivo = "zero-do-box.json";
    private static readonly JsonSerializerOptions JsonOpts = new() { WriteIndented = true };
    private readonly string _caminho;

    public ZeroDoBoxStore(string? dir = null)
    {
        var d = dir ?? Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.UserProfile), "p1fast-sessoes");
        Directory.CreateDirectory(d);
        _caminho = Path.Combine(d, NomeArquivo);
    }

    public string Caminho => _caminho;

    public ZeroDoBoxGuardado? Carregar()
    {
        try
        {
            if (!File.Exists(_caminho)) return null;
            var g = JsonSerializer.Deserialize<ZeroDoBoxGuardado>(File.ReadAllText(_caminho), JsonOpts);
            return g is { TGpsMs: > 0 } ? g : null;
        }
        catch { return null; }   // ilegível (ou sem X, Y ou TGpsMs) → como se não houvesse
    }

    /// <summary>tGpsMs = hora do GPS do fix em que o zero fechou (ZeroDoBoxAoVivo.ZeroParaGuardar).</summary>
    public void Salvar(ZeroDoBox zero, long tGpsMs)
    {
        var json = JsonSerializer.Serialize(new ZeroDoBoxGuardado { X = zero.X, Y = zero.Y, Z = zero.Z, TGpsMs = tGpsMs }, JsonOpts);
        var tmp = _caminho + ".tmp";
        using (var fs = new FileStream(tmp, FileMode.Create, FileAccess.Write, FileShare.None))
        using (var w = new StreamWriter(fs))
        {
            w.Write(json);
            w.Flush();
            try { fs.Flush(flushToDisk: true); } catch { /* já no SO */ }
        }
        File.Move(tmp, _caminho, overwrite: true);
    }
}
