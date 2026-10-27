// Prova do item 1 sobre a gravação REAL: passa o .jsonl pelo SessaoReplay (mesma peça do ao vivo)
// e escreve as amostras do cérebro em CSV para conferir eixos/zero contra eixos.txt.
using System.Globalization;
using P1Fast.Cockpit.Domain;
var r = SessaoReplay.Carregar(File.ReadAllText(args[0]));
var gps = r.Eventos.Where(e => e.Gps is not null).Select(e => e.Gps!).ToList();
using var w = new StreamWriter(args[1]);
w.WriteLine("t,lat,lng,kmh,long,lat_g,zero_ok");
var ci = CultureInfo.InvariantCulture;
foreach (var g in gps)
    w.WriteLine(string.Join(",", new[] { g.T, g.Lat, g.Lng, g.Kmh, g.AccelLongG ?? double.NaN, g.AccelLatG ?? double.NaN }
        .Select(x => x.ToString("R", ci))) + "," + (g.ZeroOk ? 1 : 0));
Console.WriteLine($"gps total {r.GpsCount} validos {r.GpsValidos} amostras do cerebro {gps.Count} com ZeroOk {gps.Count(g => g.ZeroOk)}");
// O zero aprendido, pelo MESMO filtro alimentado com todos os fixes válidos (como no ao vivo).
var f = new GpsFiltroAoVivo();
foreach (var linha in File.ReadLines(args[0]))
{
    if (!linha.Contains("\"gps\"")) continue;
    using var doc = System.Text.Json.JsonDocument.Parse(linha);
    var root = doc.RootElement; var dd = root.GetProperty("Dados");
    double N(string k) => dd.GetProperty(k).GetDouble();
    f.Aceitar(N("lat"), N("lon"), N("fix"), N("hacc"), root.GetProperty("TWall").GetDouble(), null,
        N("gx"), N("gy"), N("gz"), kmhAparelho: N("kmh"));
}
Console.WriteLine($"zero aprendido (ao vivo, fim da sessao): ZeroOk={f.Acel.ZeroOk} gx={f.Acel.ZeroX.ToString("F3", ci)} gy={f.Acel.ZeroY.ToString("F3", ci)}");
