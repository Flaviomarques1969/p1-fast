// PECA-DE-PROVA: chamado por provas-item-4.sh — item 4 parte B (06/11/2026), prova real do «zero do box guardado».
//
// Reproduz o notebook de 31/10 com a peça de verdade (GpsFiltroAoVivo + AceleracaoCarro do Domain apontado), na
// mesma ordem do OnLiveGps: Acel.Converter (o que vai para o disco/canal) ANTES de Aceitar (que aprende o zero),
// e Aceitar só com fix >= 3.
//   manhã  = 11h11 + 11h19 no MESMO filtro (um programa aberto) → o último ZeroFechado é o que estaria no arquivo.
//   tarde  = 16-35-20 (programa reaberto com o carro andando), filtro NOVO:
//     C1 controle sem herdar → TEM de dar o gravado: 237/10959, igual ponto a ponto ao zeroOk do arquivo.
//     P1 com Herdar(zero da manhã, hora em que fechou, hora em que o programa abriu = TWall − TMono do 1º ponto):
//        zeroOk 100%; ZeroHerdado até a 1ª parada da tarde e falso depois; zero herdado a ≤ 0,02 G do que a tarde
//        aprende na 1ª parada (13:42); depois dessa parada o G sai IGUAL ao do controle, ponto a ponto.
//     C2 controle com o arquivo de 13 h → não herda → volta a 237/10959.
// Saída: placar «N ok, M falha» e código 1 se qualquer item falhar.
// Uso: dotnet run --project ProvaZero.csproj -p:DomainProj=<.../P1Fast.Cockpit.Domain.csproj> -- <pasta das gravações>

using System.Globalization;
using System.Text.Json;
using P1Fast.Cockpit.Domain;

var pasta = args.Length > 0 ? args[0] : throw new ArgumentException("falta a pasta das gravações");
const string Manha1 = "sessao-2026-10-31T14-11-22-032.json";
const string Manha2 = "sessao-2026-10-31T14-19-34-408.json";
const string Tarde = "sessao-2026-10-31T16-35-20-358.json";
int ok = 0, falha = 0;
void Item(bool passou, string texto) { if (passou) ok++; else falha++; Console.WriteLine($"{(passou ? "ok   " : "FALHA")} {texto}"); }
static string Hora(long ms) => DateTimeOffset.FromUnixTimeMilliseconds(ms).ToOffset(TimeSpan.FromHours(-3)).ToString("HH:mm:ss", CultureInfo.InvariantCulture);
static string G(double v) => v.ToString("0.0000", CultureInfo.InvariantCulture);

List<Ponto> Carregar(string nome)
{
    using var doc = JsonDocument.Parse(File.ReadAllText(Path.Combine(pasta, nome)));
    var lista = new List<Ponto>();
    foreach (var parte in doc.RootElement.EnumerateArray())
    {
        if (parte.GetProperty("parte").GetInt32() == 0) continue;
        var am = parte.GetProperty("amostras");
        using var docAm = am.ValueKind == JsonValueKind.String ? JsonDocument.Parse(am.GetString()!) : null;
        foreach (var s in (docAm?.RootElement ?? am).EnumerateArray())
        {
            if (s.GetProperty("Tipo").GetString() != "gps") continue;
            var d = s.GetProperty("Dados");
            double? N(string k) => d.TryGetProperty(k, out var v) && v.ValueKind == JsonValueKind.Number ? v.GetDouble() : null;
            lista.Add(new Ponto(s.GetProperty("Seq").GetInt64(), s.GetProperty("TMono").GetInt64(), s.GetProperty("TWall").GetInt64(),
                N("lat") ?? double.NaN, N("lon") ?? double.NaN, N("fix") ?? 0, N("hacc") ?? 999, N("heading"), N("gx"), N("gy"), N("gz"), N("kmh"),
                d.TryGetProperty("zeroOk", out var z) && z.ValueKind == JsonValueKind.True, N("gLong")));
        }
    }
    lista.Sort((a, b) => a.Seq.CompareTo(b.Seq));
    return lista;
}

// Roda uma sessão pela peça, na ordem do OnLiveGps. Devolve o que o disco teria gravado e os zeros que fecharam.
Rodada Rodar(GpsFiltroAoVivo filtro, List<Ponto> pts)
{
    var saida = new List<Saida>(pts.Count);
    var zeros = new List<(ZeroDoBox z, long tWall, int idx)>();
    long tAgora = 0; int iAgora = -1;
    void Ouvir(ZeroDoBox z) => zeros.Add((z, tAgora, iAgora));
    filtro.Acel.ZeroFechado += Ouvir;
    foreach (var p in pts)
    {
        tAgora = p.TWall; iAgora++;
        var g = filtro.Acel.Converter(p.Gx, p.Gy, p.Gz);
        bool zeroOk = g?.ZeroOk ?? false;
        saida.Add(new Saida(g?.Long, zeroOk, zeroOk && filtro.Acel.ZeroHerdado));
        if (p.Fix >= 3)
            filtro.Aceitar(p.Lat, p.Lon, p.Fix, p.Hacc, p.TWall, p.Heading, p.Gx, p.Gy, p.Gz, kmhAparelho: p.Kmh);
    }
    filtro.Acel.ZeroFechado -= Ouvir;
    return new Rodada(saida, zeros);
}

var m1 = Carregar(Manha1); var m2 = Carregar(Manha2); var tarde = Carregar(Tarde);
Console.WriteLine($"gravações: 11h11 {m1.Count} · 11h19 {m2.Count} · tarde {tarde.Count} pontos de GPS");

// ── manhã: um programa aberto, as duas sessões no mesmo filtro ──
var filtroManha = new GpsFiltroAoVivo();
var rm1 = Rodar(filtroManha, m1); var rm2 = Rodar(filtroManha, m2);
var zerosManha = rm1.Zeros.Concat(rm2.Zeros).ToList();
Item(zerosManha.Count > 0, $"manhã: {zerosManha.Count} zeros fecharam (11h11 {rm1.Zeros.Count}, 11h19 {rm2.Zeros.Count})");
var (zGuardado, tGuardado, _) = zerosManha.Last();
Console.WriteLine($"      zero guardado (último da manhã, {Hora(tGuardado)}): gx {G(zGuardado.X)} gy {G(zGuardado.Y)} gz {(zGuardado.Z is { } zz ? G(zz) : "—")}");
// A manhã gravada já começa COM zero (o programa estava aberto havia ~3 h e aprendeu antes de gravar) e, entre
// as duas gravações (11:15:30 → 11:19:34), o carro ficou parado com o programa aberto aprendendo SEM gravar.
// Por isso só se compara DENTRO de cada gravação, numa peça NOVA por gravação, do 1º zero que fecha nela (numa
// peça nova a janela do zero começa vazia, como a do notebook depois de andar) até o fim: ali zeroOk e gLong
// (3 casas, como o disco grava) batem ponto a ponto. Na peça contínua o 1º «zero» da 11h19 é o fim da parada
// que veio da 11h11 — não serve de marco.
// (Triagem 06/11: as três primeiras versões desta comparação reprovaram por régua — ver PLANO, RETOMADA 1106-0426.)
foreach (var (nome, pts) in new[] { ("11h11", m1), ("11h19", m2) })
{
    var rod = Rodar(new GpsFiltroAoVivo(), pts);
    int k = rod.Zeros.Count > 0 ? rod.Zeros[0].idx : -1;
    int difOk = 0, difG = 0, nCmp = 0;
    for (int i = k + 1; k >= 0 && i < pts.Count; i++)
    {
        nCmp++;
        if (rod.Saida[i].ZeroOk != pts[i].ZeroOkGravado) difOk++;
        double? gP = rod.Saida[i].GLong is { } gl ? Math.Round(gl, 3) : null;
        if (gP != pts[i].GLongGravado) difG++;
    }
    Item(k >= 0 && nCmp >= AceleracaoCarro.LeiturasMinZero && difOk == 0 && difG == 0,
        $"manhã {nome}: do 1º zero que fecha na gravação ({(k >= 0 ? Hora(pts[k].TWall) : "nenhum")}) ao fim, a peça reproduz o disco: {nCmp} pontos, {difOk} dif. de zeroOk, {difG} dif. de gLong");
}

long tAbriu = tarde[0].TWall - tarde[0].TMono;   // o programa da tarde abriu TMono ms antes do 1º ponto
Console.WriteLine($"      programa da tarde aberto às {Hora(tAbriu)} (1º ponto {Hora(tarde[0].TWall)}, {tarde[0].Kmh:0.0} km/h); idade do zero guardado {(tAbriu - tGuardado) / 3_600_000.0:0.00} h");

// ── C1: tarde sem herdar = o que aconteceu ──
// o esperado sai do ARQUIVO (zeroOk que o notebook gravou em 31/10), não de número digitado aqui
int okGravadoTarde = tarde.Count(p => p.ZeroOkGravado);
Item(okGravadoTarde > 0 && okGravadoTarde < tarde.Count, $"tarde gravada: {okGravadoTarde}/{tarde.Count} com zero (o defeito existe na fonte)");
var rc1 = Rodar(new GpsFiltroAoVivo(), tarde);
int okC1 = rc1.Saida.Count(s => s.ZeroOk);
Item(okC1 == okGravadoTarde, $"C1 controle sem herdar: {okC1}/{tarde.Count} pontos com zero (gravado em 31/10: {okGravadoTarde}/{tarde.Count})");
int difC1 = tarde.Select((p, i) => p.ZeroOkGravado != rc1.Saida[i].ZeroOk ? 1 : 0).Sum();
int difC1G = tarde.Select((p, i) => p.GLongGravado != (rc1.Saida[i].GLong is { } gl ? Math.Round(gl, 3) : (double?)null) ? 1 : 0).Sum();
Item(difC1 == 0 && difC1G == 0, $"C1 igual ao arquivo ponto a ponto ({difC1} dif. de zeroOk, {difC1G} dif. de gLong)");
Item(rc1.Zeros.Count > 0, $"C1: a tarde fecha zero na 1ª parada ({(rc1.Zeros.Count > 0 ? Hora(rc1.Zeros[0].tWall) : "nenhuma")})");
var z1342 = rc1.Zeros[0].z;
int iParada = tarde.FindIndex(p => p.TWall >= rc1.Zeros[0].tWall);

// ── P1: tarde com o zero da manhã herdado ──
var filtroP1 = new GpsFiltroAoVivo();
bool herdou = filtroP1.Acel.Herdar(zGuardado, tGuardado, tAbriu);
Item(herdou, "P1 Herdar aceitou o zero da manhã");
var rp1 = Rodar(filtroP1, tarde);
int okP1 = rp1.Saida.Count(s => s.ZeroOk);
Item(okP1 == tarde.Count, $"P1 com o zero guardado: {okP1}/{tarde.Count} pontos com zero ({100.0 * okP1 / tarde.Count:0.0}%)");
Item(rp1.Saida[0].ZeroOk && rp1.Saida[0].GLong is not null, $"P1 1º ponto ({tarde[0].Kmh:0.0} km/h) já sai com G: gLong {G(rp1.Saida[0].GLong ?? double.NaN)}");
int herdAntes = rp1.Saida.Take(iParada).Count(s => s.ZeroHerdado);
int herdDepois = rp1.Saida.Skip(iParada + 1).Count(s => s.ZeroHerdado);
Item(herdAntes == iParada && herdDepois == 0, $"P1 zeroHerdado: {herdAntes}/{iParada} antes da parada das {Hora(rc1.Zeros[0].tWall)}, {herdDepois} depois");
double dx = Math.Abs(zGuardado.X - z1342.X), dy = Math.Abs(zGuardado.Y - z1342.Y);
double dz = zGuardado.Z is { } a && z1342.Z is { } b ? Math.Abs(a - b) : 0;
Item(dx <= 0.02 && dy <= 0.02 && dz <= 0.02, $"P1 zero herdado × zero da parada das {Hora(rc1.Zeros[0].tWall)}: |dgx| {G(dx)} |dgy| {G(dy)} |dgz| {G(dz)} (≤ 0,02)");
double maxDifAntes = 0;
var filtroRef = new GpsFiltroAoVivo(); filtroRef.Acel.Herdar(z1342, 0, 0);   // G de referência: o zero que a tarde aprendeu
for (int i = 0; i < iParada; i++)
{
    var gRef = filtroRef.Acel.Converter(tarde[i].Gx, tarde[i].Gy, tarde[i].Gz);
    if (gRef?.Long is { } r && rp1.Saida[i].GLong is { } h) maxDifAntes = Math.Max(maxDifAntes, Math.Abs(r - h));
}
Item(maxDifAntes <= 0.02, $"P1 gLong antes da parada a ≤ 0,02 G do gLong com o zero das {Hora(rc1.Zeros[0].tWall)}: máx {G(maxDifAntes)}");
int difDepois = 0;
for (int i = iParada + 1; i < tarde.Count; i++)
    if (rp1.Saida[i].ZeroOk != rc1.Saida[i].ZeroOk || rp1.Saida[i].GLong != rc1.Saida[i].GLong) difDepois++;
Item(difDepois == 0, $"P1 depois da 1ª parada o G sai IGUAL ao do controle ({difDepois} diferenças em {tarde.Count - iParada - 1} pontos)");

// ── C2: arquivo velho (13 h) não herda ──
var filtroC2 = new GpsFiltroAoVivo();
bool herdouVelho = filtroC2.Acel.Herdar(zGuardado, tAbriu - 13 * 3_600_000L, tAbriu);
var rc2 = Rodar(filtroC2, tarde);
int okC2 = rc2.Saida.Count(s => s.ZeroOk);
Item(!herdouVelho && okC2 == okGravadoTarde, $"C2 zero guardado com 13 h: herdou={herdouVelho}, {okC2}/{tarde.Count} (tem de voltar ao gravado, {okGravadoTarde})");

Console.WriteLine($"{ok} ok, {falha} falha");
Console.WriteLine(falha == 0 ? "RESULTADO: APROVADO" : "RESULTADO: REPROVADO");
return falha == 0 ? 0 : 1;

record Ponto(long Seq, long TMono, long TWall, double Lat, double Lon, double Fix, double Hacc, double? Heading,
    double? Gx, double? Gy, double? Gz, double? Kmh, bool ZeroOkGravado, double? GLongGravado);
record Saida(double? GLong, bool ZeroOk, bool ZeroHerdado);
record Rodada(List<Saida> Saida, List<(ZeroDoBox z, long tWall, int idx)> Zeros);
