// Prova do item 3 (freada pelo acelerômetro) sobre a gravação REAL de 27/10 00h24.
// 1) Todos os fixes passam pelo GpsFiltroAoVivo (a MESMA peça do ao vivo).
// 2) Freadas de referência pelo acelerômetro cru, critério da análise aprovada (atraso.py):
//    v > 25 km/h e G médio (0,28 s, só passado) < −0,12; início = volta enquanto < −0,03.
// 3) Um trecho sintético por freada, ancorado no INÍCIO FIRME (recua do gatilho enquanto o G médio ≤ −0,10 —
//    o mesmo critério do detector): entrada 2,5 s antes, ápice +2,5 s, saída +5 s. (Triagem 27/10: ancorar no
//    −0,03 jogava o trecho de f3 — 7 s de alívio antes da freada firme — para ANTES da freada; erro da régua.)
// 4) TrechoDetector com limiar 0,12 G (rua não passa de 0,3 G) em dois modos sobre as MESMAS amostras:
//    G (AccelLongG = gx − zero aprendido no fim da sessão, ZeroOk) × velocidade (sem G, conta de hoje).
using System.Globalization;
using System.Text.Json;
using P1Fast.Cockpit.Domain;

var ci = CultureInfo.InvariantCulture;
var fixes = new List<(double t, double lat, double lon, double kmh, double fix, double hacc, double gx, double gy, double gz)>();
foreach (var linha in File.ReadLines(args[0]))
{
    if (!linha.Contains("\"Tipo\":\"gps\"")) continue;
    using var doc = JsonDocument.Parse(linha);
    var r = doc.RootElement; var d = r.GetProperty("Dados");
    double N(string k) => d.GetProperty(k).GetDouble();
    fixes.Add((r.GetProperty("TWall").GetDouble(), N("lat"), N("lon"), N("kmh"), N("fix"), N("hacc"), N("gx"), N("gy"), N("gz")));
}
fixes.Sort((a, b) => a.t.CompareTo(b.t));

// zero: o que o filtro aprende na sessão (a única parada longa é no fim)
var f1 = new GpsFiltroAoVivo();
foreach (var x in fixes) f1.Aceitar(x.lat, x.lon, x.fix, x.hacc, x.t, null, x.gx, x.gy, x.gz, kmhAparelho: x.kmh);
double zx = f1.Acel.ZeroX;
Console.WriteLine($"fixes {fixes.Count}; zero aprendido ZeroOk={f1.Acel.ZeroOk} gx={zx.ToString("F3", ci)}");

var f2 = new GpsFiltroAoVivo();
var amostras = new List<AmostraGps>();
foreach (var x in fixes)
    if (f2.Aceitar(x.lat, x.lon, x.fix, x.hacc, x.t, null, x.gx, x.gy, x.gz, kmhAparelho: x.kmh) is { } a) amostras.Add(a);
Console.WriteLine($"amostras do cérebro (após o filtro) {amostras.Count}");

// referência pelo acelerômetro cru
int n = fixes.Count;
var gl = new double[n];
for (int i = 0; i < n; i++) { int i0 = Math.Max(0, i - 6); double s = 0; for (int k = i0; k <= i; k++) s += fixes[k].gx - zx; gl[i] = s / (i - i0 + 1); }
var refs = new List<int>(); var a03 = new List<int>();
// freada nova só se o G voltou acima de −0,03 desde o gatilho anterior (freada longa em degraus = UMA freada)
int ultimoGatilho = -1;
for (int i = 0; i < n;)
{
    if (fixes[i].kmh > 25 && gl[i] < -0.12) { int a = i; while (a > 0 && gl[a - 1] <= -0.10) a--; int b = i; while (b > 0 && gl[b] < -0.03) b--; if (b > ultimoGatilho) { refs.Add(a); a03.Add(b); } ultimoGatilho = i; i += 125; continue; }
    i++;
}
int Idx(double t) { int k = fixes.FindIndex(x => x.t >= t); return k < 0 ? n - 1 : k; }
PontoGps Pt(int i) => new(fixes[i].lat, fixes[i].lon);
LinhaGps Perp(int i, int iDir)
{
    var p = Pt(i); var q = Pt(iDir);
    double kLat = 110540.0, kLng = 111320.0 * Math.Cos(p.Lat * Math.PI / 180.0);
    double dx = (q.Lng - p.Lng) * kLng, dy = (q.Lat - p.Lat) * kLat, m = Math.Sqrt(dx * dx + dy * dy);
    double px = -dy / m * 30, py = dx / m * 30; // 30 m para cada lado, perpendicular ao movimento
    return new LinhaGps(new PontoGps(p.Lat + py / kLat, p.Lng + px / kLng), new PontoGps(p.Lat - py / kLat, p.Lng - px / kLng));
}
var segs = new List<TrechoSegmento>();
for (int j = 0; j < refs.Count; j++)
{
    int a = refs[j];
    int e = Idx(fixes[a].t - 2500), ap = Idx(fixes[a].t + 2500), s = Idx(fixes[a].t + 5000);
    segs.Add(new TrechoSegmento($"f{j}", $"freada {j}", Perp(e, Math.Min(n - 1, e + 5)), Pt(ap), Perp(s, Math.Min(n - 1, s + 5))));
}
Console.WriteLine($"freadas de referência (acelerômetro): {refs.Count}");
for (int j = 0; j < refs.Count; j++) Console.WriteLine($"  f{j}: −0,03 em {(fixes[a03[j]].t - fixes[0].t) / 1000.0:F1} s, início firme em {(fixes[refs[j]].t - fixes[0].t) / 1000.0:F1} s");

const double Limiar = 0.12;
var res = new Dictionary<string, List<TrechoEvento>>();
// controle que DEVE reprovar: o mesmo G com o sinal trocado (freada vira aceleração) → 0 freadas no início firme.
foreach (var modo in new[] { "G", "velocidade", "controle-G-invertido" })
{
    // um detector por freada, só com as amostras da PRÓPRIA passagem (−4 s..+8 s da âncora). Triagem 27/10: com
    // o detector único, a linha sintética de f4 (60 m) casou numa passagem 22 s antes — erro da régua, não do sistema.
    var ev = new List<TrechoEvento>();
    for (int j = 0; j < refs.Count; j++)
    {
        double t0 = fixes[refs[j]].t;
        var det = new TrechoDetector(new[] { segs[j] }, ev.Add, Limiar);
        foreach (var a in amostras.Where(x => x.T >= t0 - 4000 && x.T <= t0 + 8000))
            det.IngestGps(modo == "G" ? a with { AccelLongG = a.AccelXg - zx, ZeroOk = true }
                : modo == "velocidade" ? a with { AccelLongG = null, ZeroOk = false }
                : a with { AccelLongG = zx - a.AccelXg, ZeroOk = true });
    }
    res[modo] = ev;
}

// triagem da régua: início a −0,10 G (mesmo critério do detector) no fluxo cru; pico do G médio de 5
// no fluxo FILTRADO (o que o detector vê) na janela −1..+4 s.

double PicoFiltrado(double t0, double t1)
{
    var w = amostras.Where(x => x.T >= t0 && x.T <= t1).Select(x => x.AccelXg!.Value - zx).ToList();
    double pico = 0; for (int i = 0; i + 5 <= w.Count; i++) pico = Math.Min(pico, w.Skip(i).Take(5).Average());
    return pico;
}
Console.WriteLine();
Console.WriteLine("freada  km/h  pico(filtrado)  início firme após o −0,03 (s) | modo G: atraso s / m (vs −0,10) | modo velocidade: atraso s / m (vs −0,10)");
var atr = new Dictionary<string, List<(double s, double m)>> { ["G"] = new(), ["velocidade"] = new(), ["controle-G-invertido"] = new() };
for (int j = 0; j < refs.Count; j++)
{
    int a = refs[j]; double tRef = fixes[a].t, v = fixes[a].kmh;
    string Cel(string modo)
    {
        // detector isolado na passagem → a 1ª freada-iniciou do trecho é a desta freada. Vale só entre −1,5 s e +3 s do
        // início firme; fora disso é marca no lugar errado (o controle invertido marca −2,4 s: aceleração da curva anterior).
        var ent = res[modo].FirstOrDefault(x => x.Type == "entrada-cruzou" && x.SegmentId == $"f{j}");
        var fr = res[modo].FirstOrDefault(x => x.Type == "freada-iniciou" && x.SegmentId == $"f{j}");
        if (ent is null) return "entrada não cruzou        ";
        if (fr is null) return "não percebeu              ";
        double s = (fr.T - tRef) / 1000.0, m = s * v / 3.6;
        if (s < -1.5) return $"cedo demais ({s:F2} s)     ";
        if (s > 3.0) return $"tarde demais ({s:F2} s)    ";
        atr[modo].Add((s, m));
        return $"{s,6:F2} s / {m,6:F1} m          ";
    }
    Console.WriteLine($"f{j,-5} {v,5:F0}  {PicoFiltrado(fixes[a].t - 1000, fixes[a].t + 4000),8:F2} G  {(fixes[a].t - fixes[a03[j]].t) / 1000.0,8:F2}            | {Cel("G")} | {Cel("velocidade")}"); Cel("controle-G-invertido");
}
foreach (var modo in new[] { "G", "velocidade", "controle-G-invertido" })
{
    var l = atr[modo];
    string med = l.Count == 0 ? "—" : $"mediana {Med(l.Select(x => x.s)):F2} s / {Med(l.Select(x => x.m)):F1} m; pior {l.Max(x => Math.Abs(x.s)):F2} s";
    Console.WriteLine($"RESUMO modo {modo}: percebeu {l.Count} de {refs.Count}; {med}");
}
static double Med(IEnumerable<double> xs) { var o = xs.OrderBy(x => x).ToList(); return o.Count % 2 == 1 ? o[o.Count / 2] : (o[o.Count / 2 - 1] + o[o.Count / 2]) / 2; }
