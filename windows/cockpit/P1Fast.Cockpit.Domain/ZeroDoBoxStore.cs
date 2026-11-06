// ZeroDoBoxStore — guarda o último zero do box do notebook (item 4 da fila da arquitetura, 06/11/2026,
// «zerar no box em toda saída»). Um arquivo só, ~/p1fast-sessoes/zero-do-box.json (mesma pasta das sessões): o
// zero é do APARELHO montado no carro, não da sessão. Escrita ATÔMICA no molde do RecordesStore (.tmp + fsync +
// rename por cima): queda no meio deixa o arquivo antigo OU o novo inteiro, nunca meio arquivo.
// Tolerante: ausente/ilegível → null (a peça do G segue como antes: sem zero até a 1ª parada).
// Só o AO VIVO usa (MainWindow.Live.cs); o replay não carrega nem grava — mesma regra dos recordes.

using System.Text.Json;
using System.Text.Json.Serialization;

namespace P1Fast.Cockpit.Domain;

/// <summary>O que vai no arquivo: o zero (g, referencial do aparelho) e quando foi guardado (relógio do notebook, ms).</summary>
public sealed class ZeroDoBoxGuardado
{
    public double X { get; set; }
    public double Y { get; set; }
    public double? Z { get; set; }
    public long TNotebookMs { get; set; }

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
            return g is { TNotebookMs: > 0 } ? g : null;
        }
        catch { return null; }   // ilegível → como se não houvesse
    }

    public void Salvar(ZeroDoBox zero, long tNotebookMs)
    {
        var json = JsonSerializer.Serialize(new ZeroDoBoxGuardado { X = zero.X, Y = zero.Y, Z = zero.Z, TNotebookMs = tNotebookMs }, JsonOpts);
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
