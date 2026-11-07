// PECA-DE-PROVA: chamado por provas-item-4.sh — item 4 parte B (06/11/2026), prova real do «zero do box guardado».
//
// Reproduz o notebook de 31/10 com as peças de verdade do Domain apontado: GpsFiltroAoVivo + AceleracaoCarro +
// ZeroDoBoxAoVivo + ZeroDoBoxStore (arquivo de verdade numa pasta temporária), na MESMA ordem do OnLiveGps:
//   ZeroDoBoxAoVivo.Fix (todo fix) → Acel.Converter (o que vai para o disco) → Aceitar (só fix >= 3; aprende o zero).
// Hora do GPS (consertos (1)(2) do revisor, 06/11): a de cada ponto sai do quadro UBX gravado (RawHex) por
// RaceBoxUbxParser.UtcDoQuadro(bytes, 6) — a mesma conta do leitor ao vivo (item 3). O Aceitar continua com o TWall
// gravado: é o carimbo que o notebook usou em 31/10, e o controle C1 só reproduz o disco ponto a ponto com ele.
//   manhã = 11h11 + 11h19 numa peça só (um programa aberto) → cada zero que fecha no autódromo vai para o arquivo.
//   tarde = 16-35-20 (programa reaberto com o carro andando), peças NOVAS:
//     C1 controle sem arquivo → TEM de dar o gravado: 237/10959, igual ponto a ponto ao zeroOk do disco.
//     P1 com o arquivo que a manhã gravou: herda no 1º fix com hora do GPS; zeroOk 100%; zeroHerdado até a 1ª parada
//        e falso depois; zero herdado a ≤ 0,02 G do que a tarde aprende na 1ª parada (13:42); depois dela, G IGUAL ao
//        do controle; a parada da tarde também é guardada (fechou no autódromo).
//     C2 arquivo com 13 h (pela hora do GPS) → não herda → volta ao gravado.
//     C3 manhã deslocada 5 km para o norte (ainda dentro da caixa de Brasília: o zero FECHA) → nada vai para o arquivo
//        → a tarde não herda.
//     C4 sem hora do GPS em nenhum fix: a manhã não guarda nada; a tarde com o arquivo bom não herda (fica pendente).
// Saída: placar «N ok, M falha» e código 1 se qualquer item falhar.
// Uso: dotnet run --project ProvaZero.csproj -p:DomainProj=<.../P1Fast.Cockpit.Domain.csproj> -- <pasta das gravações>
// (Versão anterior, sem hora do GPS nem arquivo: Program.cs.bak-antes-hora-gps-20261106.)

using System.Globalization;
using System.Text.Json;
using P1Fast.Cockpit.Domain;

var pasta = args.Length > 0 ? args[0] : throw new ArgumentException("falta a pasta das gravações");
const string Manha1 = "sessao-2026-10-31T14-11-22-032.json";
const string Manha2 = "sessao-2026-10-31T14-19-34-408.json";
const string Tarde = "sessao-2026-10-31T16-35-20-358.json";
const double Desloca5KmLat = 0.045;   // ~5,0 km para o norte (1° de latitude ≈ 111 km)
int ok = 0, falha = 0;
void Item(bool passou, string texto) { if (passou) ok++; else falha++; Console.WriteLine($"{(passou ? "ok   " : "FALHA")} {texto}"); }
static string Hora(long ms) => DateTimeOffset.FromUnixTimeMilliseconds(ms).ToOffset(TimeSpan.FromHours(-3)).ToString("HH:mm:ss", CultureInfo.InvariantCulture);
static string G(double v) => v.ToString("0.0000", CultureInfo.InvariantCulture);
var dirs = new List<string>();
string PastaNova() { var d = Path.Combine(Path.GetTempPath(), "prova-zero-" + Guid.NewGuid().ToString("N")); Directory.CreateDirectory(d); dirs.Add(d); return d; }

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
            long? utc = s.TryGetProperty("RawHex", out var rh) && rh.ValueKind == JsonValueKind.String
                ? RaceBoxUbxParser.UtcDoQuadro(Convert.FromHexString(rh.GetString()!), 6) : null;
            lista.Add(new Ponto(s.GetProperty("Seq").GetInt64(), s.GetProperty("TMono").GetInt64(), s.GetProperty("TWall").GetInt64(), utc,
                N("lat") ?? double.NaN, N("lon") ?? double.NaN, N("fix") ?? 0, N("hacc") ?? 999, N("heading"), N("gx"), N("gy"), N("gz"), N("kmh"),
                d.TryGetProperty("zeroOk", out var z) && z.ValueKind == JsonValueKind.True, N("gLong")));
        }
    }
    lista.Sort((a, b) => a.Seq.CompareTo(b.Seq));
    return lista;
}

// Uma sessão pelas peças, na ordem do OnLiveGps. store != null = o ouvinte grava o arquivo (como GuardarZeroDoBox).
// semHora = nenhum fix com hora do GPS; dLat = deslocamento da posição (C3).
Rodada Rodar(GpsFiltroAoVivo filtro, ZeroDoBoxAoVivo zb, List<Ponto> pts, ZeroDoBoxStore? store = null, bool semHora = false, double dLat = 0)
{
    var saida = new List<Saida>(pts.Count);
    var fechados = new List<(ZeroDoBox z, long tWall, int idx)>();
    var guardados = new List<(ZeroDoBox z, long tGps, int idx)>();
    long tAgora = 0; int iAgora = -1, iHerdou = -1;
    void Fechou(ZeroDoBox z) => fechados.Add((z, tAgora, iAgora));
    void Guardar(ZeroDoBox z, long t) { guardados.Add((z, t, iAgora)); store?.Salvar(z, t); }
    filtro.Acel.ZeroFechado += Fechou;
    zb.ZeroParaGuardar += Guardar;
    foreach (var p in pts)
    {
        tAgora = p.TWall; iAgora++;
        bool horaGps = !semHora && p.UtcMs is not null;
        if (zb.Fix(p.Lat + dLat, p.Lon, horaGps ? p.UtcMs!.Value : p.TWall, horaGps) && iHerdou < 0) iHerdou = iAgora;
        var g = filtro.Acel.Converter(p.Gx, p.Gy, p.Gz);
        bool zeroOk = g?.ZeroOk ?? false;
        saida.Add(new Saida(g?.Long, zeroOk, zeroOk && filtro.Acel.ZeroHerdado));
        if (p.Fix >= 3)
            filtro.Aceitar(p.Lat + dLat, p.Lon, p.Fix, p.Hacc, p.TWall, p.Heading, p.Gx, p.Gy, p.Gz, kmhAparelho: p.Kmh);
    }
    filtro.Acel.ZeroFechado -= Fechou;
    zb.ZeroParaGuardar -= Guardar;
    return new Rodada(saida, fechados, guardados, iHerdou);
}
(GpsFiltroAoVivo f, ZeroDoBoxAoVivo zb) Pecas(ZeroDoBoxGuardado? arquivo) { var f = new GpsFiltroAoVivo(); return (f, new ZeroDoBoxAoVivo(f.Acel, arquivo)); }

try
{
var m1 = Carregar(Manha1); var m2 = Carregar(Manha2); var tarde = Carregar(Tarde);
Console.WriteLine($"gravações: 11h11 {m1.Count} · 11h19 {m2.Count} · tarde {tarde.Count} pontos de GPS");
int semUtc = m1.Concat(m2).Concat(tarde).Count(p => p.UtcMs is null);
Item(semUtc == 0, $"hora do GPS no quadro gravado (RawHex → UtcDoQuadro): {m1.Count + m2.Count + tarde.Count - semUtc}/{m1.Count + m2.Count + tarde.Count} pontos");
long difRel = m1.Concat(m2).Concat(tarde).Where(p => p.UtcMs is not null).Max(p => Math.Abs(p.UtcMs!.Value - p.TWall));
Console.WriteLine($"      relógio do notebook em 31/10 × hora do GPS: maior diferença {difRel} ms (dia em que o Windows estava certo)");

// ── manhã: um programa aberto, as duas sessões nas mesmas peças; o ouvinte grava o arquivo ──
var storeManha = new ZeroDoBoxStore(PastaNova());
var (fM, zbM) = Pecas(storeManha.Carregar());
Item(storeManha.Carregar() is null && !zbM.HerancaPendente, "manhã começa sem arquivo (nada a herdar)");
var rm1 = Rodar(fM, zbM, m1, storeManha); var rm2 = Rodar(fM, zbM, m2, storeManha);
var fechManha = rm1.Fechados.Concat(rm2.Fechados).ToList();
var guarManha = rm1.Guardados.Select(x => (x.z, x.tGps, pts: m1, x.idx)).Concat(rm2.Guardados.Select(x => (x.z, x.tGps, pts: m2, x.idx))).ToList();
Item(fechManha.Count > 0 && guarManha.Count == fechManha.Count,
    $"manhã: {fechManha.Count} zeros fecharam, {guarManha.Count} foram para o arquivo (todas as paradas no autódromo)");
Item(guarManha.Count > 0 && guarManha.All(x => x.pts[x.idx].UtcMs == x.tGps),
    "manhã: cada zero guardado leva a hora do GPS do fix em que fechou (= UtcDoQuadro do quadro gravado)");
var (zGuardado, tGuardado, _, _) = guarManha.Last();
var arqManha = storeManha.Carregar();
Item(arqManha is { } a0 && a0.X == zGuardado.X && a0.Y == zGuardado.Y && a0.Z == zGuardado.Z && a0.TGpsMs == tGuardado,
    $"arquivo depois da manhã = o último zero guardado (gx {G(zGuardado.X)} gy {G(zGuardado.Y)} gz {(zGuardado.Z is { } zz ? G(zz) : "—")}, hora do GPS {Hora(tGuardado)})");
// A manhã gravada já começa COM zero (o programa estava aberto havia ~3 h e aprendeu antes de gravar) e, entre
// as duas gravações (11:15:30 → 11:19:34), o carro ficou parado com o programa aberto aprendendo SEM gravar.
// Por isso só se compara DENTRO de cada gravação, em peças NOVAS por gravação, do 1º zero que fecha nela (numa
// peça nova a janela do zero começa vazia, como a do notebook depois de andar) até o fim: ali zeroOk e gLong
// (3 casas, como o disco grava) batem ponto a ponto. Na peça contínua o 1º «zero» da 11h19 é o fim da parada
// que veio da 11h11 — não serve de marco.
// (Triagem 06/11: as três primeiras versões desta comparação reprovaram por régua — ver PLANO, RETOMADA 1106-0426.)
foreach (var (nome, pts) in new[] { ("11h11", m1), ("11h19", m2) })
{
    var (f0, zb0) = Pecas(null);
    var rod = Rodar(f0, zb0, pts);
    int k = rod.Fechados.Count > 0 ? rod.Fechados[0].idx : -1;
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

long tGps0 = tarde[0].UtcMs ?? 0;
Console.WriteLine($"      tarde: 1º ponto {Hora(tGps0)} (hora do GPS), {tarde[0].Kmh:0.0} km/h; idade do zero guardado pela hora do GPS {(tGps0 - tGuardado) / 3_600_000.0:0.00} h");

// ── C1: tarde sem arquivo = o que aconteceu ──
// o esperado sai do ARQUIVO (zeroOk que o notebook gravou em 31/10), não de número digitado aqui
int okGravadoTarde = tarde.Count(p => p.ZeroOkGravado);
Item(okGravadoTarde > 0 && okGravadoTarde < tarde.Count, $"tarde gravada: {okGravadoTarde}/{tarde.Count} com zero (o defeito existe na fonte)");
var (fC1, zbC1) = Pecas(null);
var rc1 = Rodar(fC1, zbC1, tarde);
int okC1 = rc1.Saida.Count(s => s.ZeroOk);
Item(okC1 == okGravadoTarde, $"C1 controle sem arquivo: {okC1}/{tarde.Count} pontos com zero (gravado em 31/10: {okGravadoTarde}/{tarde.Count})");
int difC1 = tarde.Select((p, i) => p.ZeroOkGravado != rc1.Saida[i].ZeroOk ? 1 : 0).Sum();
int difC1G = tarde.Select((p, i) => p.GLongGravado != (rc1.Saida[i].GLong is { } gl ? Math.Round(gl, 3) : (double?)null) ? 1 : 0).Sum();
Item(difC1 == 0 && difC1G == 0, $"C1 igual ao arquivo ponto a ponto ({difC1} dif. de zeroOk, {difC1G} dif. de gLong)");
Item(rc1.Fechados.Count > 0, $"C1: a tarde fecha zero na 1ª parada ({(rc1.Fechados.Count > 0 ? Hora(rc1.Fechados[0].tWall) : "nenhuma")})");
var z1342 = rc1.Fechados[0].z;
int iParada = tarde.FindIndex(p => p.TWall >= rc1.Fechados[0].tWall);

// ── P1: tarde com o arquivo que a manhã gravou ──
var storeP1 = new ZeroDoBoxStore(PastaNova());
storeP1.Salvar(arqManha!.Zero, arqManha.TGpsMs);
var (fP1, zbP1) = Pecas(storeP1.Carregar());
Item(zbP1.HerancaPendente && !fP1.Acel.ZeroOk, "P1 ao abrir o programa a herança fica PENDENTE (ainda sem zero, espera a hora do GPS)");
var rp1 = Rodar(fP1, zbP1, tarde, storeP1);
Item(rp1.IHerdou == 0 && !zbP1.HerancaPendente, $"P1 herdou no 1º fix com hora do GPS (fix nº {rp1.IHerdou})");
int okP1 = rp1.Saida.Count(s => s.ZeroOk);
Item(okP1 == tarde.Count, $"P1 com o zero guardado: {okP1}/{tarde.Count} pontos com zero ({100.0 * okP1 / tarde.Count:0.0}%)");
Item(rp1.Saida[0].ZeroOk && rp1.Saida[0].GLong is not null, $"P1 1º ponto ({tarde[0].Kmh:0.0} km/h) já sai com G: gLong {G(rp1.Saida[0].GLong ?? double.NaN)}");
int herdAntes = rp1.Saida.Take(iParada).Count(s => s.ZeroHerdado);
int herdDepois = rp1.Saida.Skip(iParada + 1).Count(s => s.ZeroHerdado);
Item(herdAntes == iParada && herdDepois == 0, $"P1 zeroHerdado: {herdAntes}/{iParada} antes da parada das {Hora(rc1.Fechados[0].tWall)}, {herdDepois} depois");
double dx = Math.Abs(zGuardado.X - z1342.X), dy = Math.Abs(zGuardado.Y - z1342.Y);
double dz = zGuardado.Z is { } za && z1342.Z is { } zb2 ? Math.Abs(za - zb2) : 0;
Item(dx <= 0.02 && dy <= 0.02 && dz <= 0.02, $"P1 zero herdado × zero da parada das {Hora(rc1.Fechados[0].tWall)}: |dgx| {G(dx)} |dgy| {G(dy)} |dgz| {G(dz)} (≤ 0,02)");
double maxDifAntes = 0;
var filtroRef = new GpsFiltroAoVivo(); filtroRef.Acel.Herdar(z1342, 0, 0);   // G de referência: o zero que a tarde aprendeu
for (int i = 0; i < iParada; i++)
{
    var gRef = filtroRef.Acel.Converter(tarde[i].Gx, tarde[i].Gy, tarde[i].Gz);
    if (gRef?.Long is { } r && rp1.Saida[i].GLong is { } h) maxDifAntes = Math.Max(maxDifAntes, Math.Abs(r - h));
}
Item(maxDifAntes <= 0.02, $"P1 gLong antes da parada a ≤ 0,02 G do gLong com o zero das {Hora(rc1.Fechados[0].tWall)}: máx {G(maxDifAntes)}");
int difDepois = 0;
for (int i = iParada + 1; i < tarde.Count; i++)
    if (rp1.Saida[i].ZeroOk != rc1.Saida[i].ZeroOk || rp1.Saida[i].GLong != rc1.Saida[i].GLong) difDepois++;
Item(difDepois == 0, $"P1 depois da 1ª parada o G sai IGUAL ao do controle ({difDepois} diferenças em {tarde.Count - iParada - 1} pontos)");
Item(rp1.Guardados.Count > 0 && storeP1.Carregar()?.TGpsMs == rp1.Guardados[^1].tGps,
    $"P1 a parada da tarde também vai para o arquivo ({rp1.Guardados.Count} zero(s), último às {(rp1.Guardados.Count > 0 ? Hora(rp1.Guardados[^1].tGps) : "—")})");

// ── C2: arquivo com 13 h (pela hora do GPS) não herda ──
var (fC2, zbC2) = Pecas(new ZeroDoBoxGuardado { X = zGuardado.X, Y = zGuardado.Y, Z = zGuardado.Z, TGpsMs = tGps0 - 13 * 3_600_000L });
var rc2 = Rodar(fC2, zbC2, tarde);
int okC2 = rc2.Saida.Count(s => s.ZeroOk);
Item(rc2.IHerdou < 0 && okC2 == okGravadoTarde, $"C2 zero guardado com 13 h: herdou={rc2.IHerdou >= 0}, {okC2}/{tarde.Count} (tem de voltar ao gravado, {okGravadoTarde})");

// ── C3: manhã 5 km fora do autódromo (dentro da caixa de Brasília): o zero fecha, nada vai para o arquivo ──
var storeC3 = new ZeroDoBoxStore(PastaNova());
var (fC3, zbC3) = Pecas(null);
var r3a = Rodar(fC3, zbC3, m1, storeC3, dLat: Desloca5KmLat); var r3b = Rodar(fC3, zbC3, m2, storeC3, dLat: Desloca5KmLat);
int fech3 = r3a.Fechados.Count + r3b.Fechados.Count, guar3 = r3a.Guardados.Count + r3b.Guardados.Count;
Item(fech3 > 0 && guar3 == 0 && storeC3.Carregar() is null,
    $"C3 manhã deslocada 5 km: {fech3} zeros fecharam (o filtro aceitou), {guar3} guardados, arquivo {(storeC3.Carregar() is null ? "vazio" : "GRAVADO")}");
var (fC3t, zbC3t) = Pecas(storeC3.Carregar());
int okC3 = Rodar(fC3t, zbC3t, tarde).Saida.Count(s => s.ZeroOk);
Item(okC3 == okGravadoTarde, $"C3 tarde depois da manhã deslocada: {okC3}/{tarde.Count} (sem herança, = gravado {okGravadoTarde})");

// ── C4: sem hora do GPS ──
var storeC4 = new ZeroDoBoxStore(PastaNova());
var (fC4, zbC4) = Pecas(null);
var r4a = Rodar(fC4, zbC4, m1, storeC4, semHora: true); var r4b = Rodar(fC4, zbC4, m2, storeC4, semHora: true);
int fech4 = r4a.Fechados.Count + r4b.Fechados.Count, guar4 = r4a.Guardados.Count + r4b.Guardados.Count;
Item(fech4 > 0 && guar4 == 0 && storeC4.Carregar() is null, $"C4 manhã sem hora do GPS: {fech4} zeros fecharam, {guar4} guardados (sem hora do GPS não se guarda)");
var (fC4t, zbC4t) = Pecas(arqManha);
var r4t = Rodar(fC4t, zbC4t, tarde, semHora: true);
int okC4 = r4t.Saida.Count(s => s.ZeroOk);
Item(r4t.IHerdou < 0 && zbC4t.HerancaPendente && okC4 == okGravadoTarde,
    $"C4 tarde com o arquivo bom mas sem hora do GPS: herdou={r4t.IHerdou >= 0}, pendente={zbC4t.HerancaPendente}, {okC4}/{tarde.Count} (= gravado {okGravadoTarde})");
}
finally { foreach (var d in dirs) try { Directory.Delete(d, true); } catch { } }

Console.WriteLine($"{ok} ok, {falha} falha");
Console.WriteLine(falha == 0 ? "RESULTADO: APROVADO" : "RESULTADO: REPROVADO");
return falha == 0 ? 0 : 1;

record Ponto(long Seq, long TMono, long TWall, long? UtcMs, double Lat, double Lon, double Fix, double Hacc, double? Heading,
    double? Gx, double? Gy, double? Gz, double? Kmh, bool ZeroOkGravado, double? GLongGravado);
record Saida(double? GLong, bool ZeroOk, bool ZeroHerdado);
record Rodada(List<Saida> Saida, List<(ZeroDoBox z, long tWall, int idx)> Fechados, List<(ZeroDoBox z, long tGps, int idx)> Guardados, int IHerdou);
