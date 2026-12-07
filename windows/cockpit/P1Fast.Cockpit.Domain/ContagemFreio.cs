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

    private List<double> _alvos = new();     // instante do pisca (ponto − reação) na linha da referência, em ordem
    private double _voltaMs;                 // a volta é um círculo: o 1º ponto da volta seguinte conta desde o fim desta
    private double? _posAnt;
    private FreioFill? _ultimo;
    // Contagem em curso: qual ponto (ms dentro da volta, para reconhecer o mesmo ponto depois da linha) e quantos ms antes dele ela
    // começou. Começou atrasada (1º fix já dentro da janela, referência trocada na linha, posição recuperada) = as 9 luzes se
    // distribuem no tempo que sobra: nunca começa com mais de 1 luz.
    private double? _pontoEmCurso;
    private double _antecedenciaMs;
    public const double MesmoPontoMs = 2000;
    // Sem posição na referência (logo depois da linha, ou o carro fora do traço dela — ex.: a referência é a volta que saiu do box e
    // passou pela saída dos boxes): segura a última luz por até 10 leituras de GPS; depois disso vale a LuzFreio até a posição voltar.
    public const int SeguraSemPosicao = 10;
    private int _semPosicao;

    /// <summary>Quantos pontos de freada a referência tem (0 = sem contagem; a tela usa a LuzFreio).</summary>
    public int Pontos => _alvos.Count;

    /// <summary>Monta os pontos de freada na linha do tempo da referência. curvas = freada de cada curva da referência (m até o ápice);
    /// reacaoS = o adiantamento do pisca por curva (o mesmo da LuzFreio).</summary>
    public void Definir(TracoVolta? traco, IReadOnlyList<TrechoSegmento> segs, IReadOnlyDictionary<string, ReferenciaCurva> curvas,
                        Func<string, double> reacaoS)
    {
        var alvos = new List<double>();
        if (traco?.Pontos is { Count: >= 2 } pts && segs is not null && curvas is not null)
            foreach (var s in segs)
                if (curvas.TryGetValue(s.Id, out var c) && c.FreadaM is { } f && double.IsFinite(f) && f > 0
                    && PontoNoTraco(pts, s.ApicePoint, f) is { } ms)
                    alvos.Add(ms - 1000 * reacaoS(s.Id));
        DefinirPontos(alvos, traco?.TempoMs ?? 0);
    }

    /// <summary>Os instantes do pisca já na linha da referência (ms) e o tempo da volta dela. Volta sem tempo = sem contagem.</summary>
    public void DefinirPontos(IEnumerable<double> alvosMs, double voltaMs)
    {
        _posAnt = null;
        _voltaMs = double.IsFinite(voltaMs) && voltaMs > 0 ? voltaMs : 0;
        _alvos = _voltaMs > 0 ? alvosMs.Where(a => double.IsFinite(a)).OrderBy(a => a).ToList() : new();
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
        if (_alvos.Count == 0) return null;
        // Sem posição (logo depois da linha, até o 1º fix casar na volta nova): segura a última luz, sem piscar de novo.
        if (posMs is not { } pos || !double.IsFinite(pos))
            return ++_semPosicao <= SeguraSemPosicao && _ultimo is { } u ? u with { Flash = false } : null;
        _semPosicao = 0;
        var antes = _posAnt is { } a && pos >= a - VoltaNovaMs ? a : pos;   // 1º fix ou volta nova: nada a cruzar para trás
        _posAnt = pos;
        return _ultimo = modoCritico ? new FreioFill(0, false) : Contar(antes, pos);
    }

    /// <summary>GPS mudo (auditoria 06/12 19h50): esquece a posição e a contagem em curso. Sem isto, o GPS que volta já depois do
    /// ponto de freada faria a luz piscar atrasada (o fix novo «cruzou» o ponto que passou no escuro).</summary>
    public void SemGps()
    {
        _posAnt = null; _pontoEmCurso = null; _ultimo = null; _semPosicao = 0;
    }

    // j = 0.._alvos.Count: o último índice é o 1º ponto da VOLTA SEGUINTE (a contagem dele começa antes da linha).
    private double Alvo(int j) => j < _alvos.Count ? _alvos[j] : _alvos[0] + _voltaMs;

    private FreioFill Contar(double antes, double pos)
    {
        var i = 0;
        while (i <= _alvos.Count && Alvo(i) <= antes) i++;                 // o ponto que vinha pela frente no fix anterior
        if (i > _alvos.Count) return new FreioFill(0, false);
        var alvo = Alvo(i);
        if (pos >= alvo) { _pontoEmCurso = null; return new FreioFill(LuzFreio.FreioN, true); }   // cruzou o ponto: pisca
        var anterior = i > 0 ? Alvo(i - 1) : _alvos[^1] - _voltaMs;         // o 1º da volta: o anterior é o último da volta passada
        var inicio = Math.Max(alvo - JanelaMs, anterior);
        if (pos < inicio) return new FreioFill(0, false);
        var ponto = ((alvo % _voltaMs) + _voltaMs) % _voltaMs;
        var nova = _pontoEmCurso is not { } pc || Math.Min(Math.Abs(pc - ponto), _voltaMs - Math.Abs(pc - ponto)) >= MesmoPontoMs;
        if (nova)                                                            // contagem nova: começa agora, de 1 luz
        {
            _pontoEmCurso = ponto;
            _antecedenciaMs = alvo - Math.Max(inicio, pos);
        }
        var lit = (int)Math.Ceiling((1 - (alvo - pos) / _antecedenciaMs) * LuzFreio.FreioN);
        return new FreioFill(Math.Clamp(lit, 1, LuzFreio.FreioN), false);
    }
}

// SubidaDeUmaLuz — «piscou um, piscou outro [...] para não ser de repente» (Flávio 06/12/2026) vale para QUALQUER fonte da luz do
// freio, não só para a contagem: a auditoria de 06/12 19h50 achou a 1ª freada depois da linha começando com 4 luzes de uma vez
// (sem posição na referência nova → LuzFreio de reserva, que acende pelo tempo até o ponto). Aqui a luz só SOBE uma de cada vez,
// no máximo uma a cada PassoMinMs (relógio do GPS); descer e piscar passam na hora. A contagem de 10 s (~1,1 s por luz) não é
// afetada; a reserva e a contagem atrasada sobem no ritmo, e o pisca do ponto acontece no ponto do mesmo jeito.
public sealed class SubidaDeUmaLuz
{
    public const double PassoMinMs = 200;   // decisão técnica (06/12 noite): 5 luzes por segundo no máximo, cada uma visível
    private int _mostrado;
    private double _tSubida = double.NegativeInfinity;

    public FreioFill Limitar(FreioFill alvo, double tMs)
    {
        if (!double.IsFinite(tMs) || tMs < _tSubida) _tSubida = double.NegativeInfinity;   // relógio voltou (replay em loop)
        if (alvo.Flash || alvo.Lit <= _mostrado) { _mostrado = alvo.Lit; return alvo; }
        if (_mostrado == 0 || tMs - _tSubida >= PassoMinMs) { _mostrado++; _tSubida = tMs; }
        return new FreioFill(_mostrado, false);
    }

    public void Zerar() { _mostrado = 0; _tSubida = double.NegativeInfinity; }
}
