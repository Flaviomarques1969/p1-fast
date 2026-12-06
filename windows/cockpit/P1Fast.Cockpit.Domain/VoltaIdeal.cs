// VoltaIdeal — a VOLTA IDEAL (Flávio 2026-11-04): a melhor passagem de cada trecho, de qualquer volta já dada
// naquele carro naquela pista, juntas numa volta só. O tempo dela é a soma dos melhores trechos.
// Desde 2026-12-06 (Flávio: «na tela do monitor do cockpit o delta daquela volta com a melhor volta histórica»)
// ela NÃO é mais a régua do cartão do delta do piloto (essa é a melhor volta real). Ela segue sendo a referência das
// curvas (freada/saída e luzes de freio) e a melhor passagem de cada trecho é a régua do DELTA DO TRECHO do monitor
// central (DeltaTrecho).
//
// Trechos que somam a volta inteira: a volta é fatiada nas LINHAS DE ENTRADA das curvas, na ordem em que o
// carro passa por elas: largada → entrada da 1ª curva, entrada da 1ª → entrada da 2ª, …, entrada da última →
// linha de chegada. Assim cada fatia tem a curva inteira + a reta que vem depois dela, e as fatias de UMA volta
// somam exatamente o tempo dela (as curvas sozinhas, entrada→saída, deixariam as retas de fora).
// Id da fatia = id da curva por onde ela começa; a 1ª (da linha até a 1ª curva) é "LARGADA".
//
// De onde vem cada volta: o traço que o DeltaAoVivo já monta a cada cruzamento da linha (posição + ms e metros
// desde a linha). Volta que não serve (traço com buraco, curva não cruzada exatamente uma vez, ordem diferente
// da gravada) não entra — nunca inventa trecho. Fatia que encurta o caminho em mais de 15% do caminho da melhor
// daquele trecho (GPS pulou, cortou pelo box) também não entra.
//
// Os 2 números grandes (freada/saída) da curva comparam com a curva DA FATIA vencedora — a mesma volta ideal.
//
// Puro: zero UI, zero I/O, sem relógio. Quem grava é a UI (VoltaIdealStore).

namespace P1Fast.Cockpit.Domain;

/// <summary>A melhor passagem de uma fatia: tempo, a curva daquela volta (freada/saída) e o traço da fatia
/// (ms e metros desde o começo dela).</summary>
public sealed record TrechoIdeal(string Id, double TempoMs, ReferenciaCurva? Curva, IReadOnlyList<PontoTraco> Pontos)
{
    public double DistanciaM => Pontos.Count > 0 ? Pontos[^1].M : 0;
}

/// <summary>O que se grava da volta ideal: a ordem das fatias e a melhor de cada uma.</summary>
public sealed record EstadoVoltaIdeal(IReadOnlyList<string> Ordem, IReadOnlyList<TrechoIdeal> Trechos);

public sealed class VoltaIdeal
{
    public const string Largada = "LARGADA";
    /// <summary>Fatia que encurta o caminho abaixo de 85% do da melhor daquele trecho não vale (corte/pulo de GPS).</summary>
    public const double CaminhoMinimoRelativo = 0.85;

    private readonly IReadOnlyList<TrechoSegmento> _segs;
    private readonly Dictionary<string, TrechoIdeal> _melhor = new();
    private List<string>? _ordem;
    private TracoVolta? _traco;

    public VoltaIdeal(IReadOnlyList<TrechoSegmento> segmentos)
    {
        _segs = segmentos ?? Array.Empty<TrechoSegmento>();
    }

    /// <summary>Ordem das fatias (LARGADA + curvas na ordem da pista); null = nenhuma volta ainda.</summary>
    public IReadOnlyList<string>? Ordem => _ordem;

    /// <summary>Todas as fatias têm a melhor passagem: dá para montar a volta ideal.</summary>
    public bool Completa => _ordem is { Count: > 1 } o && o.All(_melhor.ContainsKey);

    /// <summary>Tempo da volta ideal (soma dos melhores trechos), ms; null = incompleta.</summary>
    public double? TempoMs => Completa ? _ordem!.Sum(id => _melhor[id].TempoMs) : null;

    /// <summary>Traço da volta ideal (a régua do delta ao vivo); null = incompleta ou não serve de régua.</summary>
    public TracoVolta? Traco => Completa ? _traco ??= Montar() : null;

    public TrechoIdeal? Obter(string id) => _melhor.TryGetValue(id, out var t) ? t : null;

    /// <summary>Freada/saída de cada curva na volta ideal (a curva da fatia vencedora).</summary>
    public IReadOnlyDictionary<string, ReferenciaCurva> Curvas
        => _melhor.Values.Where(t => t.Curva is not null && t.Id != Largada).ToDictionary(t => t.Id, t => t.Curva!);

    public EstadoVoltaIdeal? Exportar()
        => _ordem is null ? null : new EstadoVoltaIdeal(_ordem.ToList(), _ordem.Where(_melhor.ContainsKey).Select(id => _melhor[id]).ToList());

    /// <summary>Carrega o que estava gravado. Estado de outro desenho de pista (curva que não existe aqui,
    /// ordem incompleta, fatia sem traço) é recusado inteiro — fica vazio e a volta ideal recomeça.
    /// Devolve true se aceitou.</summary>
    public bool Semear(EstadoVoltaIdeal? estado)
    {
        _melhor.Clear(); _ordem = null; _traco = null;
        if (estado?.Ordem is null || estado.Trechos is null) return false;
        var ids = _segs.Select(s => s.Id).ToHashSet();
        var ordem = estado.Ordem.ToList();
        if (ordem.Count != _segs.Count + 1 || ordem[0] != Largada || ordem.Skip(1).Any(id => !ids.Contains(id))
            || ordem.Distinct().Count() != ordem.Count) return false;
        foreach (var t in estado.Trechos)
        {
            if (!ordem.Contains(t.Id) || !FatiaValida(t.Pontos, t.TempoMs)) { _melhor.Clear(); return false; }
            _melhor[t.Id] = t;
        }
        _ordem = ordem;
        return true;
    }

    /// <summary>
    /// Uma volta fechada (tempo + traço desde a linha + freada/saída de cada curva nela). Fatia mais rápida
    /// que a melhor daquele trecho vira a nova melhor. Devolve true se alguma fatia melhorou (a UI grava).
    /// </summary>
    public bool AplicarVolta(double tempoMs, IReadOnlyList<PontoTraco>? traco, IReadOnlyDictionary<string, ReferenciaCurva>? curvasDaVolta)
    {
        if (traco is null || !DeltaAoVivo.TracoValido(traco, tempoMs)) return false;
        if (Fatiar(traco, _segs) is not { } fatias) return false;
        var ordem = fatias.Select(f => f.Id).ToList();
        if (_ordem is null) _ordem = ordem;
        else if (!_ordem.SequenceEqual(ordem)) return false;   // passou pelas curvas noutra ordem: não é a mesma volta

        var mudou = false;
        foreach (var f in fatias)
        {
            var atual = Obter(f.Id);
            if (atual is not null && (f.TempoMs >= atual.TempoMs || f.DistanciaM < CaminhoMinimoRelativo * atual.DistanciaM)) continue;
            ReferenciaCurva? curva = null;
            if (f.Id != Largada && curvasDaVolta is not null && curvasDaVolta.TryGetValue(f.Id, out var c))
                curva = c with { TempoNaVoltaMs = null };   // tempo de volta de OUTRA volta não soma com o da ideal
            _melhor[f.Id] = f with { Curva = curva };
            mudou = true;
        }
        if (mudou) _traco = null;
        return mudou;
    }

    /// <summary>Corta o traço de uma volta nas linhas de entrada das curvas. null = alguma curva não foi
    /// cruzada exatamente uma vez (volta que não serve para a ideal).</summary>
    public static IReadOnlyList<TrechoIdeal>? Fatiar(IReadOnlyList<PontoTraco> traco, IReadOnlyList<TrechoSegmento> segs)
    {
        if (traco is null || traco.Count < 2 || segs is null || segs.Count == 0) return null;
        var cortes = new List<(string Id, int K, double F)>();   // fatia começa entre traco[K-1] e traco[K], fração F
        foreach (var s in segs)
        {
            (int K, double F)? achou = null;
            for (var k = 1; k < traco.Count; k++)
            {
                var a = new PontoGps(traco[k - 1].Lat, traco[k - 1].Lng);
                var b = new PontoGps(traco[k].Lat, traco[k].Lng);
                var sa = TrechoDetector.SideOfLine(a, s.EntradaLine.A, s.EntradaLine.B);
                var sb = TrechoDetector.SideOfLine(b, s.EntradaLine.A, s.EntradaLine.B);
                // Ponto em cima da linha (lado 0) conta como lado positivo: o cruzamento cai num passo só.
                if ((sa >= 0) == (sb >= 0)) continue;
                // A troca de lado já prova que o passo atravessou a linha; a barra (largura da curva) é conferida com
                // o passo esticado 1% em cada ponta — ponto em cima da linha dá 1,0000001 por arredondamento.
                var a2 = new PontoGps(a.Lat - 0.01 * (b.Lat - a.Lat), a.Lng - 0.01 * (b.Lng - a.Lng));
                var b2 = new PontoGps(b.Lat + 0.01 * (b.Lat - a.Lat), b.Lng + 0.01 * (b.Lng - a.Lng));
                if (!TrechoDetector.CaminhoCruzaLinha(a2, b2, s.EntradaLine.A, s.EntradaLine.B)) continue;
                if (achou is not null) return null;                 // cruzou duas vezes: não é volta limpa
                achou = (k, sa / (sa - sb));
            }
            if (achou is not { } x) return null;                    // não passou por esta curva
            cortes.Add((s.Id, x.K, x.F));
        }
        cortes.Sort((p, q) => p.K != q.K ? p.K.CompareTo(q.K) : p.F.CompareTo(q.F));

        PontoTraco Corte(int k, double f)
        {
            var a = traco[k - 1]; var b = traco[k];
            return new PontoTraco(a.Lat + f * (b.Lat - a.Lat), a.Lng + f * (b.Lng - a.Lng), a.Ms + f * (b.Ms - a.Ms), a.M + f * (b.M - a.M));
        }

        // Fronteiras: largada (1º ponto), cada corte, chegada (último ponto).
        var fronteiras = new List<(string Id, PontoTraco P, int Prox)> { (Largada, traco[0], 1) };
        foreach (var c in cortes) fronteiras.Add((c.Id, Corte(c.K, c.F), c.K));
        var fim = traco[^1];

        var fatias = new List<TrechoIdeal>(fronteiras.Count);
        for (var i = 0; i < fronteiras.Count; i++)
        {
            var ini = fronteiras[i].P;
            var ate = i + 1 < fronteiras.Count ? fronteiras[i + 1].P : fim;
            var limite = i + 1 < fronteiras.Count ? fronteiras[i + 1].Prox : traco.Count - 1;   // pontos internos [Prox, limite)
            var pts = new List<PontoTraco> { new(ini.Lat, ini.Lng, 0, 0) };
            for (var k = fronteiras[i].Prox; k < limite; k++)
                if (traco[k].Ms > ini.Ms && traco[k].Ms < ate.Ms)
                    pts.Add(new PontoTraco(traco[k].Lat, traco[k].Lng, traco[k].Ms - ini.Ms, traco[k].M - ini.M));
            pts.Add(new PontoTraco(ate.Lat, ate.Lng, ate.Ms - ini.Ms, ate.M - ini.M));
            var tempo = ate.Ms - ini.Ms;
            if (!FatiaValida(pts, tempo)) return null;
            fatias.Add(new TrechoIdeal(fronteiras[i].Id, tempo, null, pts));
        }
        return fatias;
    }

    // Fatia: começa no zero, tempo e metros só andam para a frente, sem buraco de GPS, termina no tempo dela.
    private static bool FatiaValida(IReadOnlyList<PontoTraco>? pts, double tempoMs)
    {
        if (pts is null || pts.Count < 2 || !double.IsFinite(tempoMs) || tempoMs <= 0) return false;
        if (Math.Abs(pts[0].Ms) > 1 || Math.Abs(pts[0].M) > 1 || Math.Abs(pts[^1].Ms - tempoMs) > 1) return false;
        for (var k = 0; k < pts.Count; k++)
        {
            var p = pts[k];
            if (!double.IsFinite(p.Lat) || !double.IsFinite(p.Lng) || !double.IsFinite(p.Ms) || !double.IsFinite(p.M)) return false;
            if (k == 0) continue;
            var dt = p.Ms - pts[k - 1].Ms;
            if (dt < 0 || dt > DeltaAoVivo.BuracoMaximoMs || p.M < pts[k - 1].M) return false;
        }
        return true;
    }

    // Junta as melhores fatias na ordem da pista: o fim de uma é o começo da outra (o 1º ponto da seguinte,
    // que é a mesma linha de entrada noutra volta, sai), tempo e metros somando.
    private TracoVolta? Montar()
    {
        var pts = new List<PontoTraco>();
        double ms = 0, m = 0;
        foreach (var id in _ordem!)
        {
            var f = _melhor[id];
            for (var k = pts.Count == 0 ? 0 : 1; k < f.Pontos.Count; k++)
                pts.Add(new PontoTraco(f.Pontos[k].Lat, f.Pontos[k].Lng, ms + f.Pontos[k].Ms, m + f.Pontos[k].M));
            ms += f.TempoMs;
            m += f.DistanciaM;
        }
        return DeltaAoVivo.TracoValido(pts, ms) ? new TracoVolta(ms, pts) : null;
    }
}

/// <summary>Onde a UI guarda a volta ideal (um arquivo por chave do armazém, à parte dos recordes).</summary>
public interface IVoltaIdealStore
{
    EstadoVoltaIdeal? Carregar(string chave);
    void Salvar(string chave, EstadoVoltaIdeal estado);
}

/// <summary>Replay: não lê a volta ideal do carro nem grava por cima dela.</summary>
public sealed class MemoriaVoltaIdealStore : IVoltaIdealStore
{
    public EstadoVoltaIdeal? Carregar(string chave) => null;
    public void Salvar(string chave, EstadoVoltaIdeal estado) { /* replay não persiste — de propósito */ }
}

/// <summary>~/p1fast-sessoes/&lt;chave&gt;-volta-ideal.json, gravação atômica. Ausente/ilegível = sem volta ideal.</summary>
public sealed class FileVoltaIdealStore : IVoltaIdealStore
{
    private readonly string _dir;
    private readonly object _trava = new();

    public FileVoltaIdealStore(string? dir = null)
    {
        _dir = dir ?? Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.UserProfile), "p1fast-sessoes");
        Directory.CreateDirectory(_dir);
    }

    public string Caminho(string chave) => Path.Combine(_dir, FileRecordesStore.SanearCarro(chave) + "-volta-ideal.json");

    private sealed class Arquivo
    {
        public List<string>? Ordem { get; set; }
        public List<Fatia>? Trechos { get; set; }
    }

    private sealed class Fatia
    {
        public string? Id { get; set; }
        public double TempoMs { get; set; }
        public double? FreadaM { get; set; }
        public double? SaidaKmh { get; set; }
        public bool TemCurva { get; set; }
        public double[][]? Pontos { get; set; }   // [lat, lng, ms, m]
    }

    public EstadoVoltaIdeal? Carregar(string chave)
    {
        try
        {
            var caminho = Caminho(chave);
            if (!File.Exists(caminho)) return null;
            var arq = System.Text.Json.JsonSerializer.Deserialize<Arquivo>(File.ReadAllText(caminho));
            if (arq?.Ordem is null || arq.Trechos is null) return null;
            var trechos = new List<TrechoIdeal>();
            foreach (var f in arq.Trechos)
            {
                if (f?.Id is null || f.Pontos is null || f.Pontos.Any(p => p is null || p.Length != 4)) return null;
                trechos.Add(new TrechoIdeal(f.Id, f.TempoMs, f.TemCurva ? new ReferenciaCurva(f.FreadaM, f.SaidaKmh) : null,
                    f.Pontos.Select(p => new PontoTraco(p[0], p[1], p[2], p[3])).ToList()));
            }
            return new EstadoVoltaIdeal(arq.Ordem, trechos);
        }
        catch { return null; /* ausente/corrompido → sem volta ideal (nunca derruba o cockpit) */ }
    }

    public void Salvar(string chave, EstadoVoltaIdeal estado)
    {
        ArgumentNullException.ThrowIfNull(estado);
        var arq = new Arquivo
        {
            Ordem = estado.Ordem.ToList(),
            Trechos = estado.Trechos.Select(t => new Fatia
            {
                Id = t.Id, TempoMs = t.TempoMs, TemCurva = t.Curva is not null,
                FreadaM = t.Curva?.FreadaM, SaidaKmh = t.Curva?.SaidaKmh,
                Pontos = t.Pontos.Select(p => new[] { Math.Round(p.Lat, 7), Math.Round(p.Lng, 7), Math.Round(p.Ms, 1), Math.Round(p.M, 2) }).ToArray(),
            }).ToList(),
        };
        var json = System.Text.Json.JsonSerializer.Serialize(arq);
        lock (_trava) EscritaAtomica.WriteAllText(Caminho(chave), json);
    }
}
