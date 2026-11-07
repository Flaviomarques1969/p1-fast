// Prova do item 4 (ápice pelo pico do G lateral + frear na curva) sobre a gravação REAL de 27/10 00h24.
// 1) Todos os fixes passam pelo GpsFiltroAoVivo (a MESMA peça do ao vivo); zero = o que o filtro aprende na sessão.
// 2) Curvas de referência pelo acelerômetro CRU (25 Hz): G lateral médio de 7 (0,28 s, só passado) ≥ 0,15 G
//    (limiar de "curva" da análise de 27/10) com v > 15 km/h; o trecho segue enquanto ≥ 0,08; ápice de
//    referência = pico desse G médio (o instante do pico vem recuado 3 amostras = centro da janela de 7).
// 3) Um trecho sintético por curva (entrada −4 s, ápice desenhado no pico, saída +4 s), um detector por curva
//    só com as amostras da própria passagem (−6..+6 s) — lição da prova do item 3 (linha casando noutra passagem).
// 4) TrechoDetector com limiar de ápice 0,15 G (rua; na pista vale 0,3 G). Acerto = |erro| ≤ 6 m (2 pontos do
//    filtro de 3 m; a bolinha e a análise medem o ápice em metros). Triagem 27/10 (v1 media em s, ≤ 0,5 s): a
//    15–24 km/h o fluxo filtrado tem ~1 ponto a cada 0,5 s → o critério em tempo ficava abaixo da resolução da
//    entrada; e curva cujo pico NO FLUXO FILTRADO (média de 5) fica abaixo do limiar não conta como erro.
// 5) Controle que DEVE reprovar: o mesmo dado com o G lateral zerado → 0 ápices pelo G.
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

var f1 = new GpsFiltroAoVivo();
foreach (var x in fixes) f1.Aceitar(x.lat, x.lon, x.fix, x.hacc, x.t, null, x.gx, x.gy, x.gz, kmhAparelho: x.kmh);
double zx = f1.Acel.ZeroX, zy = f1.Acel.ZeroY;
Console.WriteLine($"fixes {fixes.Count}; zero aprendido ZeroOk={f1.Acel.ZeroOk} gx={zx.ToString("F3", ci)} gy={zy.ToString("F3", ci)}");

var f2 = new GpsFiltroAoVivo();
var amostras = new List<AmostraGps>();
foreach (var x in fixes)
    if (f2.Aceitar(x.lat, x.lon, x.fix, x.hacc, x.t, null, x.gx, x.gy, x.gz, kmhAparelho: x.kmh) is { } a) amostras.Add(a);
Console.WriteLine($"amostras do cérebro (após o filtro) {amostras.Count}");

// G do carro como o AceleracaoCarro calcula (sinal lateral −1, long +1), com o zero da sessão
AmostraGps ComG(AmostraGps a, bool latZerado) => a with
{
    AccelLongG = a.AccelXg - zx,
    AccelLatG = latZerado ? 0 : -(a.AccelYg - zy),
    ZeroOk = true,
};

int n = fixes.Count;
var gl = new double[n];
for (int i = 0; i < n; i++) { int i0 = Math.Max(0, i - 6); double s = 0; for (int k = i0; k <= i; k++) s += Math.Abs(fixes[k].gy - zy); gl[i] = s / (i - i0 + 1); }
var picos = new List<int>();
for (int i = 0; i < n;)
{
    if (fixes[i].kmh > 15 && gl[i] >= 0.15)
    {
        int fim = i, pico = i;
        while (fim < n - 1 && gl[fim] >= 0.08) { if (gl[fim] > gl[pico]) pico = fim; fim++; }
        picos.Add(Math.Max(0, pico - 3));
        i = fim + 1; continue;
    }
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
Console.WriteLine($"curvas de referência (acelerômetro cru): {picos.Count}");

const double LimiarRua = 0.15;
List<TrechoEvento> Rodar(int j, bool latZerado)
{
    int p = picos[j]; double t0 = fixes[p].t;
    int e = Idx(t0 - 4000), s = Idx(t0 + 4000);
    var seg = new TrechoSegmento($"c{j}", $"curva {j}", Perp(e, Math.Min(n - 1, e + 5)), Pt(p), Perp(s, Math.Min(n - 1, s + 5)));
    var ev = new List<TrechoEvento>();
    var det = new TrechoDetector(new[] { seg }, ev.Add, freadaLimiarG: 0.12, apiceLatLimiarG: LimiarRua);
    foreach (var a in amostras.Where(x => x.T >= t0 - 6000 && x.T <= t0 + 6000)) det.IngestGps(ComG(a, latZerado));
    return ev;
}

Console.WriteLine();
Console.WriteLine("curva  km/h  pico ref | ápice pelo G: erro s / m     pico G   km/h  menor km/h até o ápice (cru) | freando e virando  G comb. máx");
var atrasos = new List<(double s, double m)>(); int controle = 0, emerg = 0, abaixo = 0, vistas = 0;
for (int j = 0; j < picos.Count; j++)
{
    int p = picos[j]; double tRef = fixes[p].t, v = fixes[p].kmh;
    var ev = Rodar(j, latZerado: false);
    controle += Rodar(j, latZerado: true).Count(x => x.Type == "apice-pelo-g");
    var a = ev.FirstOrDefault(x => x.Type == "apice-pelo-g");
    var sai = ev.FirstOrDefault(x => x.Type == "saida-cruzou");
    int iE = Idx(tRef - 4000);
    var w = amostras.Where(x => x.T >= tRef - 4000 && x.T <= tRef + 4000).Select(x => Math.Abs(ComG(x, false).AccelLatG!.Value)).ToList();
    double pkFiltrado = 0; for (int i = 0; i + 5 <= w.Count; i++) pkFiltrado = Math.Max(pkFiltrado, w.Skip(i).Take(5).Average());
    string cel;
    if (pkFiltrado < LimiarRua) { abaixo++; cel = a is null ? $"abaixo do limiar no fluxo ({pkFiltrado:F2})       " : $"marcou ABAIXO do limiar ({pkFiltrado:F2})?! "; }
    else if (a is null) cel = sai is null ? "trecho não fechou                       " : "não marcou                              ";
    else
    {
        double s = (a.T - tRef) / 1000.0, m = s * v / 3.6;
        if (a.FechamentoDeEmergencia) emerg++;
        bool ok = Math.Abs(m) <= 6;
        vistas++;
        if (ok) atrasos.Add((s, m));
        double vminCru = fixes.Skip(iE).TakeWhile(x => x.t <= a.T).Min(x => x.kmh);
        cel = $"{s,6:F2} s / {m,6:F1} m {(ok ? "  " : "✗ ")}{a.GLatPico,5:F2}  {a.Kmh,5:F0}  {a.KmhMin,5:F0} ({vminCru,3:F0}){(a.FechamentoDeEmergencia ? " E" : "  ")}";
    }
    string resumo = sai?.FreioNaCurvaS is { } fs ? $"{fs,5:F2} s / {sai.FreioNaCurvaM,5:F1} m   {sai.GCombinadoMax,5:F2}" : "—";
    Console.WriteLine($"c{j,-4} {v,5:F0}  {gl[Math.Min(n - 1, p + 3)],6:F2}   | {cel} | {resumo}");
}
string med = atrasos.Count == 0 ? "—" : $"mediana {Med(atrasos.Select(x => x.m)):F1} m / {Med(atrasos.Select(x => x.s)):F2} s; pior {atrasos.Max(x => Math.Abs(x.m)):F1} m";
Console.WriteLine($"RESUMO ápice pelo G: {picos.Count} curvas na régua; {abaixo} abaixo do limiar no fluxo (sistema certo em não marcar); das {picos.Count - abaixo} que o detector vê, marcou {vistas} e acertou (≤ 6 m) {atrasos.Count}; {med}; marcados na saída (E) {emerg}");
Console.WriteLine($"CONTROLE G lateral zerado: ápices pelo G {controle} (tem de ser 0)");
static double Med(IEnumerable<double> xs) { var o = xs.OrderBy(x => x).ToList(); return o.Count % 2 == 1 ? o[o.Count / 2] : (o[o.Count / 2 - 1] + o[o.Count / 2]) / 2; }
