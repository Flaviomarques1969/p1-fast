// ContagemFreio — a contagem da luz do freio até o ponto de freada da referência (Flávio 06/12/2026, olhando o monitor central):
// «nós temos lá marcado o melhor ponto de frenagem da melhor passagem e você vem numa dinâmica de contagem para chegar no ponto
// [...] piscou um, piscou outro, piscou outro [...] para não ser de repente [...] você pega os últimos 10 segundos e distribui ele
// progressivamente até o ponto da pisada no freio» e «esse ponto fica a tantos metros do ponto de entrada daquele trecho [...] isso já
// é calculado lá no notebook, então ele só manda o dado pra você poder mostrar isso na tela».
//
// Por que existe (medido na sessão real de Brasília, 21/06): a LuzFreio mira a curva de ÁPICE MAIS PERTO EM LINHA RETA, então numa
// reta ela só «vê» a curva seguinte depois do meio do caminho — das 18 freadas, só 3 começavam com 1 luz; as outras ligavam 2 a 7 luzes
// de uma vez (uma, 8) e duravam 0,9 a 6,4 s em vez de 4 s.
//
// Como: a linha do tempo é a da REFERÊNCIA (a volta ideal = a melhor passagem de cada trecho emendada, quando pronta; senão a melhor
// volta com traço). Cada ponto de freada da referência (os mesmos metros até o ápice que o número grande e a LuzFreio usam) vira um
// instante nessa linha. A posição do carro nela vem do DeltaAoVivo (o mesmo casamento de posição do cartão do piloto). As 9 luzes
// acendem uma a uma nos últimos 10 s da referência antes do ponto (adiantado pela reação, como a LuzFreio) e piscam no ponto. Se o
// ponto anterior está a menos de 10 s, a contagem começa nele (sempre de 1 luz, nunca junto da contagem anterior).
// A LuzFreio segue medindo onde ele freou (resultado da frenagem) e é a luz de reserva enquanto não há referência com traço.
//
// Puro: sem relógio, sem IO.

namespace P1Fast.Cockpit.Domain;

public sealed class ContagemFreio
{
    public const double JanelaMs = 10_000;            // Flávio 06/12/2026: «os últimos 10 segundos»
    public const double ApiceNoTracoMaxM = 40;        // o traço tem de passar perto do ápice para a curva valer
    public const double VoltaNovaMs = 30_000;         // posição que volta mais que isso = volta nova

    private List<(string Seg, double Ms)> _alvos = new();   // instante do pisca (ponto − reação) na linha da referência, em ordem
    private double? _posAnt;

    /// <summary>Quantos pontos de freada a referência tem (0 = sem contagem; a tela usa a LuzFreio).</summary>
    public int Pontos => _alvos.Count;

    /// <summary>Monta os pontos de freada na linha do tempo da referência. curvas = freada de cada curva da referência (m até o ápice);
    /// reacaoS = o adiantamento do pisca por curva (o mesmo da LuzFreio).</summary>
    public void Definir(TracoVolta? traco, IReadOnlyList<TrechoSegmento> segs, IReadOnlyDictionary<string, ReferenciaCurva> curvas,
                        Func<string, double> reacaoS)
    {
        _alvos = new();
        _posAnt = null;
        if (traco?.Pontos is not { Count: >= 2 } pts || segs is null || curvas is null) return;
        foreach (var s in segs)
            if (curvas.TryGetValue(s.Id, out var c) && c.FreadaM is { } f && double.IsFinite(f) && f > 0
                && PontoNoTraco(pts, s.ApicePoint, f) is { } ms)
                _alvos.Add((s.Id, ms - 1000 * reacaoS(s.Id)));
        _alvos.Sort((a, b) => a.Ms.CompareTo(b.Ms));
    }

    /// <summary>Instante (ms da referência) em que ela estava a <paramref name="freadaM"/> metros do ápice, chegando nele;
    /// null = a curva não está no traço ou o traço não começa longe o bastante.</summary>
    public static double? PontoNoTraco(IReadOnlyList<PontoTraco> p, PontoGps apice, double freadaM)
    {
        double D(int i) => Ghost.DistMeters(new PontoGps(p[i].Lat, p[i].Lng), apice);
        int k = -1;
        var dmin = double.MaxValue;
        for (var i = 0; i < p.Count; i++)
        {
            var d = D(i);
            if (d < dmin) { dmin = d; k = i; }
        }
        if (k < 0 || dmin > ApiceNoTracoMaxM) return null;
        for (var i = k; i > 0; i--)
        {
            double d0 = D(i), d1 = D(i - 1);
            if (d1 >= freadaM && d1 > d0)
                return p[i].Ms + (p[i - 1].Ms - p[i].Ms) * (freadaM - d0) / (d1 - d0);
        }
        return null;
    }

    /// <summary>A cada GPS: posição do carro na linha da referência (null = fora do traço / sem volta começada). Devolve o
    /// preenchimento (0..9 + pisca) ou null quando não há contagem (sem pontos, sem posição): aí vale a LuzFreio.</summary>
    public FreioFill? Atualizar(double? posMs, bool modoCritico = false)
    {
        if (_alvos.Count == 0 || posMs is not { } pos || !double.IsFinite(pos)) return null;
        var antes = _posAnt is { } a && pos >= a - VoltaNovaMs ? a : pos;   // 1º fix ou volta nova: nada a cruzar para trás
        _posAnt = pos;
        if (modoCritico) return new FreioFill(0, false);

        var i = _alvos.FindIndex(x => x.Ms > antes);                        // o ponto que vinha pela frente no fix anterior
        if (i < 0) return new FreioFill(0, false);
        var alvo = _alvos[i].Ms;
        if (pos >= alvo) return new FreioFill(LuzFreio.FreioN, true);       // cruzou o ponto neste fix: pisca
        var inicio = Math.Max(alvo - JanelaMs, i > 0 ? _alvos[i - 1].Ms : double.NegativeInfinity);
        if (pos < inicio) return new FreioFill(0, false);
        var lit = (int)Math.Ceiling((pos - inicio) / (alvo - inicio) * LuzFreio.FreioN);
        return new FreioFill(Math.Clamp(lit, 1, LuzFreio.FreioN), false);
    }
}
