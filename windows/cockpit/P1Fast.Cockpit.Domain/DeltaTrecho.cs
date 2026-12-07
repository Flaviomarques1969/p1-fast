// DeltaTrecho — o número do centro do MONITOR CENTRAL (tela do meio do retrovisor, Raspberry 2).
// Flávio 2026-12-06: «vamos mostrar nesta tela central o delta do trecho»; painel p1fast-delta-trecho-central-1210:
//   1 = A  compara com a MELHOR PASSAGEM daquele trecho de todas as voltas (a fatia da VoltaIdeal daquele carro naquela pista);
//   2 = A  ao vivo dentro do trecho; ao sair dele, o resultado fica PARADO 2 s e depois o número volta a andar (já no trecho
//          seguinte).
// Trecho = o mesmo corte da VoltaIdeal: da linha de chegada até a entrada da 1ª curva (LARGADA) e de cada linha de ENTRADA de
// curva até a entrada da próxima (a curva + a reta depois dela).
//
// Como: na entrada do trecho (cruzamento da linha de entrada, instante interpolado entre os 2 fixes, igual ao Fatiar da
// VoltaIdeal) guarda a hora e a melhor passagem daquele trecho; a cada GPS acha o mesmo ponto no traço da melhor passagem
// (a mesma régua de posição do DeltaAoVivo: segmento mais perto numa janela que anda com o carro, portão de 25 m, reancora
// pela distância andada no trecho depois de 3 fixes perdidos) e compara os tempos desde a entrada. Na saída, o resultado é o
// tempo do trecho inteiro × o da melhor passagem — só se o caminho andado é plausível (±15% do da melhor passagem: GPS que
// perdeu uma linha de entrada juntaria 2 trechos). Sem melhor passagem daquele trecho = número em branco.
// O monitor do piloto NÃO usa isto: o cartão dele é a volta inteira × a melhor volta real (CockpitOrchestrator, 2026-12-06).
//
// Puro: sem relógio (o tempo é o do GPS), sem IO.

namespace P1Fast.Cockpit.Domain;

public sealed class DeltaTrecho
{
    public const double SeguraMs = 2000;                 // painel 1210, item 2 = A, parâmetro «2 s»
    public const double CaminhoTolerancia = 0.15;        // mesmo limite da VoltaIdeal (CaminhoMinimoRelativo 0,85)
    // Auditoria 06/12 19h50: fora do traço da melhor passagem o número ficava PARADO (8,9 s na volta 2 de 21/06) em verde ou vermelho,
    // como se fosse vivo. Sem casar a posição por mais que isto, o número some até casar de novo (§9: nunca dado velho aceso).
    public const double SemPosicaoMs = 1000;            // decisão técnica: 25 fixes do GPS de 25 Hz
    private const double MetrosPorGrau = 6_378_137 * Math.PI / 180.0;   // mesma Terra do DeltaAoVivo e do Ghost

    private readonly IReadOnlyList<TrechoSegmento> _segs;
    private readonly Func<string, TrechoIdeal?> _melhorDoTrecho;

    private AmostraGps? _anterior;
    private string? _id;
    private double _inicioT;
    private double _m;
    private TrechoIdeal? _ref;
    private int _idx, _perdidos;
    private DeltaVoltaInfo _vivo = DeltaVoltaInfo.Vazio();
    private DeltaVoltaInfo? _resultado;
    private double _resultadoAteT = double.NegativeInfinity;
    private double _casouT = double.NegativeInfinity;

    /// <param name="segmentos">As curvas da pista (as linhas de entrada cortam os trechos).</param>
    /// <param name="melhorDoTrecho">A melhor passagem de cada trecho (VoltaIdeal.Obter); null = ainda não há.</param>
    public DeltaTrecho(IReadOnlyList<TrechoSegmento> segmentos, Func<string, TrechoIdeal?> melhorDoTrecho)
    {
        _segs = segmentos ?? Array.Empty<TrechoSegmento>();
        _melhorDoTrecho = melhorDoTrecho ?? (_ => null);
    }

    /// <summary>Id do trecho em que o carro está (VoltaIdeal.Largada ou o id da curva); null = nenhum ainda.</summary>
    public string? TrechoAtual => _id;

    /// <summary>Cruzamento da linha de chegada no instante interpolado <paramref name="t"/> (ms do GPS): fecha o trecho em
    /// curso (o resultado fica parado 2 s) e começa a LARGADA.</summary>
    public void CruzouLinha(double t)
    {
        if (!double.IsFinite(t)) return;
        Entrar(VoltaIdeal.Largada, t);
    }

    /// <summary>Um fix do GPS (o mesmo fluxo filtrado do maestro). Devolve o número a mostrar agora: o resultado do trecho
    /// que acabou nos 2 s depois da saída; senão o ao vivo do trecho atual; Vazio = em branco.</summary>
    public DeltaVoltaInfo Ingerir(AmostraGps gps)
    {
        if (gps is null || !double.IsFinite(gps.T) || !double.IsFinite(gps.Lat) || !double.IsFinite(gps.Lng)) return Mostrar(double.NaN);
        if (_anterior is { } a && gps.T < a.T) Zerar();                       // relógio voltou (replay em loop)
        if (_anterior is { } p && gps.T > p.T)
        {
            var (cruzou, f, seg) = PrimeiraEntrada(p, gps);
            var passo = Ghost.DistMeters(new PontoGps(p.Lat, p.Lng), new PontoGps(gps.Lat, gps.Lng));
            if (cruzou)
            {
                Entrar(seg!.Id, p.T + f * (gps.T - p.T));
                _m = (1 - f) * passo;
            }
            else _m += passo;
        }
        _anterior = gps;
        if (_id is not null && _ref is not null && gps.T > _inicioT && Projetar(gps.Lat, gps.Lng) is { } refMs)
        {
            _vivo = DeltaVoltaInfo.DaDiferenca(gps.T - _inicioT - refMs);
            _casouT = gps.T;
        }
        else if (gps.T - _casouT > SemPosicaoMs) _vivo = DeltaVoltaInfo.Vazio();
        return Mostrar(gps.T);
    }

    private DeltaVoltaInfo Mostrar(double t)
        => _resultado is { } r && (double.IsNaN(t) || t < _resultadoAteT) ? r : _vivo;

    private void Entrar(string id, double t)
    {
        // Fecha o trecho em curso: tempo inteiro × melhor passagem, se o caminho andado é o de um trecho só.
        _resultado = null;
        if (_id is not null && _ref is { } r && t > _inicioT && r.DistanciaM > 0
            && Math.Abs(_m - r.DistanciaM) <= CaminhoTolerancia * r.DistanciaM)
        {
            _resultado = DeltaVoltaInfo.DaDiferenca(t - _inicioT - r.TempoMs);
            _resultadoAteT = t + SeguraMs;
        }
        _id = id;
        _inicioT = t;
        _m = 0;
        _ref = _melhorDoTrecho(id) is { Pontos.Count: >= 2 } m ? m : null;
        _idx = 0;
        _perdidos = 0;
        _vivo = DeltaVoltaInfo.Vazio();
        _casouT = t;
    }

    private void Zerar()
    {
        _anterior = null; _id = null; _ref = null; _resultado = null; _vivo = DeltaVoltaInfo.Vazio();
        _resultadoAteT = double.NegativeInfinity;
    }

    // A linha de entrada cruzada entre os 2 fixes (o mesmo teste do VoltaIdeal.Fatiar): troca de lado + barra da curva
    // conferida com o passo esticado 1% em cada ponta. Mais de uma no mesmo passo = a primeira pela fração.
    private (bool, double, TrechoSegmento?) PrimeiraEntrada(AmostraGps p, AmostraGps q)
    {
        var a = new PontoGps(p.Lat, p.Lng);
        var b = new PontoGps(q.Lat, q.Lng);
        var a2 = new PontoGps(a.Lat - 0.01 * (b.Lat - a.Lat), a.Lng - 0.01 * (b.Lng - a.Lng));
        var b2 = new PontoGps(b.Lat + 0.01 * (b.Lat - a.Lat), b.Lng + 0.01 * (b.Lng - a.Lng));
        (bool, double, TrechoSegmento?) achou = (false, 0, null);
        foreach (var s in _segs)
        {
            var sa = TrechoDetector.SideOfLine(a, s.EntradaLine.A, s.EntradaLine.B);
            var sb = TrechoDetector.SideOfLine(b, s.EntradaLine.A, s.EntradaLine.B);
            if ((sa >= 0) == (sb >= 0)) continue;
            if (!TrechoDetector.CaminhoCruzaLinha(a2, b2, s.EntradaLine.A, s.EntradaLine.B)) continue;
            var f = sa / (sa - sb);
            if (!achou.Item1 || f < achou.Item2) achou = (true, f, s);
        }
        return achou;
    }

    // Tempo da melhor passagem (ms desde a entrada) no ponto do traço dela mais perto do carro; null = fora do traço.
    private double? Projetar(double lat, double lng)
    {
        var r = _ref!.Pontos;
        var achou = MaisPerto(r, lat, lng, Math.Max(0, _idx - DeltaAoVivo.JanelaAtras),
            Math.Min(r.Count - 2, _idx + DeltaAoVivo.JanelaFrente), null);
        var reancorou = false;
        if (achou is null && ++_perdidos >= DeltaAoVivo.PerdidosParaReancorar)
        {
            achou = MaisPerto(r, lat, lng, 0, r.Count - 2, _m);
            reancorou = achou is not null;
        }
        if (achou is not { } x) return null;
        _perdidos = 0;
        _idx = reancorou ? x.Seg : Math.Max(_idx, x.Seg);
        if (x.Seg == r.Count - 2 && x.U >= 1) return null;                   // passou do fim do traço da melhor passagem
        return r[x.Seg].Ms + x.U * (r[x.Seg + 1].Ms - r[x.Seg].Ms);
    }

    // Mesma régua do DeltaAoVivo.MaisPerto (portão, ponta da janela = fora dela).
    private static (int Seg, double U)? MaisPerto(IReadOnlyList<PontoTraco> r, double lat, double lng, int de, int ate, double? mTrecho)
    {
        (int Seg, double U)? melhor = null;
        var melhorD = DeltaAoVivo.PortaoM;
        var kx = MetrosPorGrau * Math.Cos(lat * Math.PI / 180.0);
        for (var j = de; j <= ate; j++)
        {
            if (mTrecho is { } mv && Math.Abs(r[j].M - mv) > DeltaAoVivo.ReancoraM) continue;
            var ax = (r[j].Lng - lng) * kx; var ay = (r[j].Lat - lat) * MetrosPorGrau;
            var dx = (r[j + 1].Lng - lng) * kx - ax; var dy = (r[j + 1].Lat - lat) * MetrosPorGrau - ay;
            var len2 = dx * dx + dy * dy;
            var u = len2 > 0 ? Math.Clamp(-(ax * dx + ay * dy) / len2, 0, 1) : 0;
            var px = ax + u * dx; var py = ay + u * dy;
            var d = Math.Sqrt(px * px + py * py);
            if (d < melhorD) { melhorD = d; melhor = (j, u); }
        }
        if (melhor is { } m && ((m.U >= 1 && m.Seg == ate && ate < r.Count - 2) || (m.U <= 0 && m.Seg == de && de > 0)))
            return null;
        return melhor;
    }
}
