// PECA-DE-PROVA: chamado por provas-item-5.sh — item 5 (06/11/2026), prova real «a gravação leva o plano do stint».
//
// Reproduz o notebook de 31/10 com as peças de verdade do Domain apontado: SessionRecorder (FileSessionStore de
// verdade, AutoCaptura como a tela, RelogioGps como a tela), PlanoStintParser.LerDaRespostaNuvem e TrocaPlanoStint,
// no MESMO laço da tela (MainWindow.Live.cs): boot = DefinirPlano(Atual, «ainda-nao-lido»); leitura do plano a cada
// 15 s (a 1ª no boot) → Avaliar(lido, gravando, início da ida) → DefinirPlano(Atual, motivo); Tick a cada 1 s,
// também nos buracos; cada ponto de GPS das gravações de 31/10 no seu TMono (o cronômetro do gravador daquele dia).
// A «nuvem» devolve o envelope 9503f43b (envelope-9503f43b.json, cópia da leitura só-leitura de 06/11) a partir do
// created_at dele e «[]» antes — como a tabela respondia naquele dia.
//   manhã = 11h11 + 11h19 num programa só (aberto ~08h, TMono contínuo); tarde = 16-35-20 num programa NOVO
//   (reaberto no box ~13h30, TMono 309 s no 1º ponto).
//   P  principal: toda gravação aberta leva o evento 'plano' nos 2 primeiros registros com o envelope, o piloto, as
//      voltas e o plano bruto IGUAIS ao envelope; um evento só por gravação (o plano não mudou); meta.json fechado
//      leva EnvelopeId/PilotoId; nenhum ponto de GPS das gravações originais ficou de fora.
//   C1 sem chave: o evento vai com plano null e motivo «sem-chave»; meta sem envelope.
//   C2 sem leitor (console/testes antigos): nenhum evento 'plano' — o gravador antigo fica como antes.
//   C3 relógio do notebook 5 dias atrás (05/11): «agora» pelo notebook → «fora-do-dia», plano null;
//      «agora» pela hora do GPS (como a tela do item 5) → o envelope 9503f43b.
// As gravações de P e C1 ficam em <saída>/principal e <saída>/sem-chave para a catraca subir (ficha da nuvem).
// Modo «abertas»: deixa 1 gravação REAL e 1 SIMULADA abertas (meta «gravando», sem fechar) para a prova do instalador.
// Saída: placar «N ok, M falha» e código 1 se qualquer item falhar.
// Uso: dotnet run --project ProvaFicha.csproj -p:DomainProj=<.../P1Fast.Cockpit.Domain.csproj> -- <fonte> <envelope.json> <saída>
//      dotnet run --project ProvaFicha.csproj -p:DomainProj=<...> -- abertas <pasta> <envelope.json>

using System.Globalization;
using System.Text.Json;
using System.Text.Json.Nodes;
using P1Fast.Cockpit.Domain;

int ok = 0, falha = 0;
void Item(bool passou, string texto) { if (passou) ok++; else falha++; Console.WriteLine($"{(passou ? "ok   " : "FALHA")} {texto}"); }
static string Iso(long ms) => DateTimeOffset.FromUnixTimeMilliseconds(ms).ToString("O", CultureInfo.InvariantCulture);
static string Hora(long ms) => DateTimeOffset.FromUnixTimeMilliseconds(ms).ToOffset(TimeSpan.FromHours(-3)).ToString("dd/MM HH:mm:ss", CultureInfo.InvariantCulture);
static string? Txt(JsonElement o, string k) => o.ValueKind == JsonValueKind.Object && o.TryGetProperty(k, out var v) && v.ValueKind == JsonValueKind.String ? v.GetString() : null;

if (args.Length >= 3 && args[0] == "abertas") return Abertas(args[1], args[2]);
if (args.Length < 3) { Console.WriteLine("uso: <fonte> <envelope.json> <saída>  |  abertas <pasta> <envelope.json>"); return 2; }
string fonte = args[0], envArq = args[1], saida = args[2];
const string Manha1 = "sessao-2026-10-31T14-11-22-032.json";
const string Manha2 = "sessao-2026-10-31T14-19-34-408.json";
const string Tarde = "sessao-2026-10-31T16-35-20-358.json";
const long CincoDiasMs = 5L * 24 * 3_600_000;

// ── o esperado sai do ENVELOPE (arquivo da fonte), nunca de número digitado aqui ──
var envTexto = File.ReadAllText(envArq);
using var envDoc = JsonDocument.Parse(envTexto);
var env = envDoc.RootElement[0];
string envId = Txt(env, "id")!;
string envCriado = Txt(env, "created_at")!;
long envCriadoMs = DateTimeOffset.Parse(envCriado, CultureInfo.InvariantCulture).ToUnixTimeMilliseconds();
var envPlano = env.GetProperty("plano_stint");
string envPiloto = Txt(envPlano, "piloto")!;
int envVoltas = envPlano.GetProperty("voltas").GetInt32();
Console.WriteLine($"envelope {envId} criado {Hora(envCriadoMs)} · piloto {envPiloto} · {envVoltas} voltas");

List<Ponto> Carregar(string nome)
{
    using var doc = JsonDocument.Parse(File.ReadAllText(Path.Combine(fonte, nome)));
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
            double N(string k) => d.TryGetProperty(k, out var v) && v.ValueKind == JsonValueKind.Number ? v.GetDouble() : double.NaN;
            string? raw = s.TryGetProperty("RawHex", out var rh) && rh.ValueKind == JsonValueKind.String ? rh.GetString() : null;
            long? utc = raw is null ? null : RaceBoxUbxParser.UtcDoQuadro(Convert.FromHexString(raw), 6);
            lista.Add(new Ponto(s.GetProperty("Seq").GetInt64(), s.GetProperty("TMono").GetInt64(), s.GetProperty("TWall").GetInt64(),
                utc, N("lat"), N("lon"), N("fix"), N("hacc"), N("kmh"), raw));
        }
    }
    lista.Sort((a, b) => a.Seq.CompareTo(b.Seq));
    return lista;
}

// Um programa aberto. modo: "leitor" (laço da tela), "sem-chave" (sem P1FAST_SUPABASE_ANON), "sem-leitor" (ninguém
// chama DefinirPlano). notebookAtrasMs = relógio do Windows atrasado; agoraPeloNotebook = o «agora» do plano do dia
// sai do notebook (como era antes do item 5) em vez da hora do GPS.
Dictionary<string, int> Rodar(string pasta, List<List<Ponto>> gravacoes, string modo, long notebookAtrasMs = 0, bool agoraPeloNotebook = false)
{
    Directory.CreateDirectory(pasta);
    var p0 = gravacoes[0][0];
    long baseReal = p0.TWall - p0.TMono;                // 31/10: o relógio do notebook estava certo (item 4: diferença máx. < 1 s)
    double mono = 0;
    long Real() => baseReal + (long)mono;
    long Notebook() => Real() - notebookAtrasMs;
    var rec = new SessionRecorder(new FileSessionStore(pasta), now: () => mono, wall: Notebook, auto: new AutoCaptura(),
                                  relogio: new RelogioGps(() => (Notebook(), (long)mono)));
    var troca = new TrocaPlanoStint();
    var motivos = new Dictionary<string, int>();
    if (modo == "leitor") rec.DefinirPlano(troca.Atual, MotivoSemPlano.AindaNaoLido);   // IniciarLive
    else if (modo == "sem-chave") rec.DefinirPlano(null, MotivoSemPlano.SemChave);       // CarregarPlanoStintReal sem chave
    void Ler()
    {
        string corpo = Real() >= envCriadoMs ? envTexto : "[]";
        // a tela: _relogioGps.AgoraMs() = notebook + diferença aprendida no quadro do RaceBox = a hora do GPS
        long agora = agoraPeloNotebook ? Notebook() : Real();
        var leitura = PlanoStintParser.LerDaRespostaNuvem(corpo, Iso(agora));
        var estado = rec.Estado();
        bool naPista = estado.Gravando;
        DateTimeOffset? inicioIda = naPista ? DateTimeOffset.FromUnixTimeMilliseconds(agora) - TimeSpan.FromSeconds(estado.TempoS) : null;
        troca.Avaliar(leitura.Plano, naPista, inicioIda);
        var emVigor = troca.Atual;
        rec.DefinirPlano(emVigor, emVigor is null ? leitura.Motivo : null);
        var k = leitura.Motivo ?? "plano";
        motivos[k] = motivos.TryGetValue(k, out var n) ? n + 1 : 1;
    }
    double proxTick = 1000, proxLer = 0;
    void Ate(double alvo)
    {
        while (true)
        {
            double prox = modo == "leitor" ? Math.Min(proxTick, proxLer) : proxTick;
            if (prox > alvo) break;
            mono = prox;
            if (modo == "leitor" && proxLer <= proxTick) { Ler(); proxLer += 15000; }
            else { rec.Tick(); proxTick += 1000; }
        }
        mono = alvo;
    }
    foreach (var g in gravacoes)
        foreach (var p in g)
        {
            Ate(p.TMono);
            rec.Gps(new { lat = p.Lat, lon = p.Lon, kmh = p.Kmh, fix = p.Fix, hacc = p.Hacc }, rawHex: p.RawHex, sim: false,
                    velKmh: p.Fix >= 3 ? p.Kmh : null, tWall: p.UtcMs ?? p.TWall);
        }
    Ate(mono + 30_000);   // o carro parou de vez: o Tick fecha a última
    if (rec.Gravando) rec.Encerrar("fim-da-prova");
    return motivos;
}

List<Grav> Ler(string pasta)
{
    var lista = new List<Grav>();
    foreach (var f in Directory.GetFiles(pasta, "*.jsonl").OrderBy(x => x, StringComparer.Ordinal))
    {
        var regs = new List<Reg>();
        foreach (var l in File.ReadLines(f))
        {
            if (string.IsNullOrWhiteSpace(l)) continue;
            using var d = JsonDocument.Parse(l);
            var r = d.RootElement;
            string tipo = r.GetProperty("Tipo").GetString()!;
            var dados = r.GetProperty("Dados");
            string? nome = tipo == "evento" ? Txt(dados, "nome") : null;
            JsonElement? ev = tipo == "evento" && dados.TryGetProperty("dados", out var dd) ? dd.Clone() : null;
            regs.Add(new Reg(r.GetProperty("Seq").GetInt64(), tipo, r.GetProperty("TMono").GetInt64(), nome, ev));
        }
        var metaArq = Path.ChangeExtension(f, null) + ".meta.json";
        JsonElement? meta = null;
        if (File.Exists(metaArq)) { using var md = JsonDocument.Parse(File.ReadAllText(metaArq)); meta = md.RootElement.Clone(); }
        lista.Add(new Grav(Path.GetFileNameWithoutExtension(f), regs, meta));
    }
    return lista;
}
static List<Reg> Planos(Grav g) => g.Regs.Where(r => r.Tipo == "evento" && r.Nome == "plano").ToList();
static string? MetaTxt(Grav g, string k) => g.Meta is { } m ? Txt(m, k) : null;

var m1 = Carregar(Manha1); var m2 = Carregar(Manha2); var tarde = Carregar(Tarde);
var originais = new[] { ("11h11", m1), ("11h19", m2), ("tarde", tarde) };
Console.WriteLine($"gravações de 31/10: 11h11 {m1.Count} · 11h19 {m2.Count} · tarde {tarde.Count} pontos de GPS");
Item(m1.Count > 0 && m2.Count > 0 && tarde.Count > 0, "as 3 gravações de 31/10 carregadas da fonte");

// ── P: principal ──
string dirP = Path.Combine(saida, "principal");
var motM = Rodar(dirP, new() { m1, m2 }, "leitor");
var motT = Rodar(dirP, new() { tarde }, "leitor");
Console.WriteLine($"      leituras da manhã: {string.Join(", ", motM.Select(kv => $"{kv.Key} {kv.Value}"))}");
Console.WriteLine($"      leituras da tarde: {string.Join(", ", motT.Select(kv => $"{kv.Key} {kv.Value}"))}");
Item(motM.GetValueOrDefault(MotivoSemPlano.SemEnvelope) > 0 && motM.GetValueOrDefault("plano") > 0,
    $"manhã: antes do envelope ({Hora(envCriadoMs)}) a nuvem respondia «sem-envelope», depois o plano");
var gp = Ler(dirP);
Console.WriteLine($"      gravações feitas pelo gravador do item 5: {gp.Count} ({string.Join(", ", gp.Select(g => g.Id))})");
Item(gp.Count >= 3, $"P: {gp.Count} gravações (≥ 3: as janelas de 31/10)");
foreach (var (nome, pts) in originais)
{
    long ini = pts[0].TMono, fim = pts[^1].TMono;
    // a tarde é outro programa (TMono recomeça): procurar só nas gravações cujo 1º ponto é desta janela
    var donas = gp.Where(g => g.Regs.FirstOrDefault(r => r.Tipo == "gps") is { } r1 && r1.TMono >= ini && r1.TMono <= fim).ToList();
    int nGrav = donas.Sum(g => g.Regs.Count(r => r.Tipo == "gps" && r.TMono >= ini && r.TMono <= fim));
    bool abre = donas.Any(g => g.Regs.First(r => r.Tipo == "gps").TMono == ini);
    Item(abre && nGrav == pts.Count, $"P janela {nome}: uma gravação abre no 1º ponto original e {nGrav}/{pts.Count} pontos de GPS gravados");
}
foreach (var g in gp)
{
    var pl = Planos(g);
    var e = pl.FirstOrDefault();
    var d = e?.Dados ?? default;
    bool igualPlano = e is not null && d.TryGetProperty("plano", out var pb) && pb.ValueKind == JsonValueKind.Object
                      && JsonNode.DeepEquals(JsonNode.Parse(pb.GetRawText()), JsonNode.Parse(envPlano.GetRawText()));
    Item(e is not null && e.Seq <= 2, $"P {g.Id}: evento 'plano' nos 2 primeiros registros (Seq {e?.Seq.ToString() ?? "—"}; 1º registro: {g.Regs[0].Tipo}/{g.Regs[0].Nome})");
    Item(e is not null && Txt(d, "envelopeId") == envId && Txt(d, "pilotoId") == envPiloto
         && d.TryGetProperty("voltas", out var vv) && vv.ValueKind == JsonValueKind.Number && vv.GetInt32() == envVoltas
         && Txt(d, "envelopeCriadoEm") == envCriado && d.TryGetProperty("motivo", out var mo) && mo.ValueKind == JsonValueKind.Null && igualPlano,
        $"P {g.Id}: envelope {Txt(d, "envelopeId") ?? "—"}, piloto {Txt(d, "pilotoId") ?? "—"}, plano bruto igual ao envelope: {igualPlano}");
    Item(pl.Count == 1, $"P {g.Id}: {pl.Count} evento(s) 'plano' (o plano não mudou: 1)");
    Item(MetaTxt(g, "Status") == "encerrada" && MetaTxt(g, "EnvelopeId") == envId && MetaTxt(g, "PilotoId") == envPiloto,
        $"P {g.Id}: meta.json fechado ({MetaTxt(g, "Status")}, {MetaTxt(g, "MotivoFim")}) leva EnvelopeId {MetaTxt(g, "EnvelopeId") ?? "—"} e PilotoId");
}

// ── C1: sem chave ──
string dirC1 = Path.Combine(saida, "sem-chave");
Rodar(dirC1, new() { m1 }, "sem-chave");
var g1 = Ler(dirC1);
Item(g1.Count >= 1 && g1.All(g => Planos(g) is { Count: 1 } pl && pl[0].Seq <= 2 && pl[0].Dados is { } d
        && Txt(d, "envelopeId") is null && d.GetProperty("plano").ValueKind == JsonValueKind.Null && Txt(d, "motivo") == MotivoSemPlano.SemChave
        && MetaTxt(g, "EnvelopeId") is null),
    $"C1 sem chave: {g1.Count} gravação(ões) com 1 evento 'plano' = null + motivo «{(g1.Count > 0 && Planos(g1[0]).FirstOrDefault()?.Dados is { } d1 ? Txt(d1, "motivo") : "—")}», meta sem envelope");

// ── C2: sem leitor (console, testes antigos) ──
string dirC2 = Path.Combine(saida, "sem-leitor");
Rodar(dirC2, new() { m1 }, "sem-leitor");
var g2 = Ler(dirC2);
Item(g2.Count >= 1 && g2.All(g => Planos(g).Count == 0 && MetaTxt(g, "EnvelopeId") is null),
    $"C2 sem leitor: {g2.Count} gravação(ões), {g2.Sum(g => Planos(g).Count)} evento(s) 'plano' (gravador antigo como antes: 0)");

// ── C3: relógio do notebook 5 dias atrás (como em 05/11) ──
string dirC3a = Path.Combine(saida, "relogio-notebook"), dirC3b = Path.Combine(saida, "relogio-gps");
var motC3a = Rodar(dirC3a, new() { m1, m2 }, "leitor", notebookAtrasMs: CincoDiasMs, agoraPeloNotebook: true);
Rodar(dirC3b, new() { m1, m2 }, "leitor", notebookAtrasMs: CincoDiasMs, agoraPeloNotebook: false);
var g3a = Ler(dirC3a); var g3b = Ler(dirC3b);
Item(motC3a.GetValueOrDefault("plano") == 0 && g3a.Count >= 2 && g3a.All(g => Planos(g) is { Count: >= 1 } pl && pl[0].Seq <= 2
        && Txt(pl[0].Dados!.Value, "envelopeId") is null && Txt(pl[0].Dados!.Value, "motivo") == MotivoSemPlano.ForaDoDia),
    $"C3 «agora» pelo notebook 5 d atrás: {g3a.Count} gravações sem plano, motivo «{(g3a.Count > 0 && Planos(g3a[0]).FirstOrDefault()?.Dados is { } d3 ? Txt(d3, "motivo") : "—")}» (o defeito que o item conserta)");
Item(g3b.Count >= 2 && g3b.All(g => Planos(g) is { Count: 1 } pl && pl[0].Seq <= 2 && Txt(pl[0].Dados!.Value, "envelopeId") == envId),
    $"C3 «agora» pela hora do GPS com o notebook 5 d atrás: {g3b.Count} gravações com o envelope {envId[..8]}");

Console.WriteLine($"{ok} ok, {falha} falha");
Console.WriteLine(falha == 0 ? "RESULTADO: APROVADO" : "RESULTADO: REPROVADO");
return falha == 0 ? 0 : 1;

// Modo «abertas»: 1 gravação REAL e 1 SIMULADA abertas agora (meta «gravando», .jsonl recém-escrito), sem fechar.
static int Abertas(string pasta, string envArq)
{
    Directory.CreateDirectory(pasta);
    var envTexto = File.ReadAllText(envArq);
    using var envDoc = JsonDocument.Parse(envTexto);
    var plano = PlanoStintParser.LerDaRespostaNuvem(envTexto, envDoc.RootElement[0].GetProperty("created_at").GetString()).Plano;
    long t0 = DateTimeOffset.UtcNow.ToUnixTimeMilliseconds();
    int nOk = 0;
    foreach (var (id, sim) in new[] { ("sessao-viva-real", false), ("sessao-viva-sim", true) })
    {
        double mono = 0;
        var rec = new SessionRecorder(new FileSessionStore(pasta), now: () => mono, wall: () => t0 + (long)mono, gerarId: () => id, auto: new AutoCaptura());
        rec.DefinirPlano(plano);
        for (int i = 0; i < 30; i++) { mono = i * 40; rec.Gps(new { lat = -15.77, lon = -47.90, kmh = 40.0, fix = 3 }, sim: sim, velKmh: 40); }
        using var md = JsonDocument.Parse(File.ReadAllText(Path.Combine(pasta, id + ".meta.json")));
        bool aberta = rec.Gravando && md.RootElement.GetProperty("Status").GetString() == "gravando" && md.RootElement.GetProperty("Sim").GetBoolean() == sim;
        Console.WriteLine($"{(aberta ? "ok   " : "FALHA")} {id}: aberta, Status gravando, Sim {sim}");
        if (aberta) nOk++;
    }
    Console.WriteLine(nOk == 2 ? "ABERTAS: APROVADO" : "ABERTAS: REPROVADO");
    return nOk == 2 ? 0 : 1;
}

record Ponto(long Seq, long TMono, long TWall, long? UtcMs, double Lat, double Lon, double Fix, double Hacc, double Kmh, string? RawHex);
record Reg(long Seq, string Tipo, long TMono, string? Nome, JsonElement? Dados);
record Grav(string Id, List<Reg> Regs, JsonElement? Meta);
