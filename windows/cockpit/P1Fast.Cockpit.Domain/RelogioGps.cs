// RelogioGps — carimbo de tempo de CADA fix pelo relógio do próprio GPS (iTOW), não pela
// chegada no Bluetooth.
//
// Item 1 (BASE) da ordem aprovada pelo Flávio em 27/10/2026. Antes (5.3a) só a RAJADA era
// espaçada pelo iTOW e o último frame de cada notify ficava colado na CHEGADA — o atraso
// variável do Bluetooth entrava no dt de um notify para o outro (km/h por dist/dt e
// desaceleração tremendo). Aqui o relógio é contínuo: âncora na 1ª chegada e, daí em
// diante, t = âncoraParede + (iTOW − iTOW da âncora).
// Reancora (volta para a chegada) quando o iTOW não serve mais de régua: volta para trás
// (virada da semana GPS, aparelho reiniciou), pula mais de 1 s (Bluetooth caiu e voltou) ou
// o carimbo calculado se afasta mais de 1 s da chegada (âncora ruim — o tWall precisa casar
// com o motor e com o vídeo, que usam o relógio de parede).
//
// Item 3 da fila da arquitetura (06/11/2026, «relógio do GPS em tudo»): quando o quadro traz a
// DATA/HORA UTC do próprio GPS (RaceBoxDecoded.UtcMs), o carimbo do fix É essa hora — não depende
// mais do relógio do notebook (em 05/11 17:46 ele estava 5 dias atrás, provado no acessos.log da
// ponte). Cada fix com UTC também ensina a DIFERENÇA notebook→GPS: o MAIOR (UTC − chegada) dos
// últimos 10 s (o fix que chegou mais rápido; o atraso do Bluetooth só diminui esse número).
// Corrigir(relógio do notebook) = notebook + diferença: é o relógio do motor, dos eventos, do
// início e do nome da sessão. Fix sem UTC válida (aparelho sem data ainda) = regra do iTOW de
// sempre, deslocada pela diferença quando ela já foi aprendida. Sem nenhuma UTC na conexão, o
// comportamento é o de antes (diferença 0).
//
// Pulo do relógio do notebook (06/11, consertos (3)+(4) do revisor do item 3): quem diz que o relógio
// PULOU é o relógio MONOTÔNICO (Environment.TickCount64, que nunca é acertado): parede − monotônico
// mudou mais de 2 s = o Windows acertou a hora. Aí a janela recomeça e a diferença velha deixa de
// valer AGORA (TemDiferenca falso até a próxima UTC) — mesmo com o RaceBox desligado (antes a diferença
// velha valia para sempre: Windows acerta 5 d com o RaceBox fora → motor e sessão +124 h). Uma chegada
// atrasada do Bluetooth (2,5 s, por exemplo) NÃO é pulo: parede e monotônico atrasam juntos — o valor
// da janela (o maior dos últimos 10 s) segura; antes ela zerava e motor/eventos iam 2,45 s para trás.

namespace P1Fast.Cockpit.Domain;

/// <summary>Relógio de fixes pelo iTOW do GPS (uma instância por conexão do aparelho).</summary>
public sealed class RelogioGps
{
    /// <summary>Salto máximo de iTOW entre fixes seguidos (ms) antes de reancorar.</summary>
    public const long SaltoMaxMs = 1000;
    /// <summary>Distância máxima (ms) entre o carimbo calculado e a chegada antes de reancorar.</summary>
    public const long DerivaMaxMs = 1000;

    /// <summary>Janela (ms de chegada) do maior (UTC − chegada) que vira a diferença notebook→GPS.</summary>
    public const long JanelaDiferencaMs = 10_000;
    /// <summary>Parede − monotônico mudou mais que isto = o relógio do notebook pulou (acerto da hora do
    /// Windows): a janela recomeça e a diferença velha deixa de valer até a próxima UTC.</summary>
    public const long PuloRelogioMs = 2000;

    /// <summary>(parede epoch ms, monotônico ms) do sistema: Environment.TickCount64 nunca é acertado.</summary>
    public static (long ParedeMs, long MonoMs) RelogioDoSistema()
        => (DateTimeOffset.UtcNow.ToUnixTimeMilliseconds(), Environment.TickCount64);

    private readonly Func<(long ParedeMs, long MonoMs)> _relogioSistema;
    // parede − monotônico na hora em que a diferença foi aprendida (muda só quando a parede é acertada)
    private long _paredeMenosMono;

    /// <summary>Relógio do sistema de verdade.</summary>
    public RelogioGps() : this(null) { }

    /// <summary>relogio = (parede, monotônico) injetável nos testes; null = o do sistema.</summary>
    public RelogioGps(Func<(long ParedeMs, long MonoMs)>? relogio) { _relogioSistema = relogio ?? RelogioDoSistema; }

    private long _ancoraWall, _ancoraItow, _ultimoItow;
    private bool _ancorado;
    // fila do maior (UTC − chegada) da janela: dif decrescente da frente para o fim → O(1) por fix
    private readonly LinkedList<(long Chegada, long Dif)> _janela = new();
    private long _diferencaMs;
    private int _temDiferenca;

    /// <summary>Quantas vezes reancorou (diagnóstico de campo; a 1ª âncora não conta).</summary>
    public int Reancoragens { get; private set; }

    /// <summary>Quantos fixes saíram carimbados pela UTC do próprio quadro (diagnóstico).</summary>
    public long FixesPelaUtc { get; private set; }

    /// <summary>Quanto somar ao relógio do notebook para cair na hora do GPS (ms). 0 sem UTC.</summary>
    public long DiferencaMs => Interlocked.Read(ref _diferencaMs);

    /// <summary>Quantas vezes o relógio do notebook pulou (parede − monotônico mudou > 2 s; diagnóstico).</summary>
    public int PulosDoRelogio { get; private set; }

    /// <summary>A diferença aprendida vale AGORA: chegou ao menos um quadro com UTC válida nesta conexão e o
    /// relógio do notebook não foi acertado desde então (parede − monotônico de agora × o da última UTC).</summary>
    public bool TemDiferenca
    {
        get
        {
            if (Volatile.Read(ref _temDiferenca) == 0) return false;
            var (parede, mono) = _relogioSistema();
            return Math.Abs(parede - mono - Interlocked.Read(ref _paredeMenosMono)) <= PuloRelogioMs;
        }
    }

    /// <summary>Relógio do notebook (epoch ms) → hora do GPS (epoch ms).</summary>
    public long Corrigir(long notebookMs) => TemDiferenca ? notebookMs + DiferencaMs : notebookMs;

    /// <summary>Agora na hora do GPS (relógio do notebook + diferença aprendida).</summary>
    public long AgoraMs() => Corrigir(_relogioSistema().ParedeMs);

    /// <summary>Carimba os frames de UM notify (em ordem); chegadaWallMs = chegada do notify.</summary>
    public long[] CarimbarRajada(IReadOnlyList<long> itows, long chegadaWallMs)
        => CarimbarRajada(itows, null, chegadaWallMs);

    /// <summary>Carimba os frames de UM notify; utcs[i] = UTC do quadro i (null = sem UTC válida).
    /// Fix com UTC sai na UTC; sem UTC sai na regra do iTOW + diferença aprendida.</summary>
    public long[] CarimbarRajada(IReadOnlyList<long> itows, IReadOnlyList<long?>? utcs, long chegadaWallMs)
        => CarimbarRajada(itows, utcs, chegadaWallMs, null);

    /// <summary>chegadaMonoMs = monotônico lido JUNTO da chegada (Environment.TickCount64 no leitor); null =
    /// lê o relógio do sistema agora. É ele que separa pulo do relógio do notebook de atraso do Bluetooth.</summary>
    public long[] CarimbarRajada(IReadOnlyList<long> itows, IReadOnlyList<long?>? utcs, long chegadaWallMs, long? chegadaMonoMs)
    {
        int n = itows?.Count ?? 0;
        var outp = new long[n];
        if (n == 0) return outp;

        // Estimativa pela chegada (último frame = chegada, anteriores recuam pelo iTOW): é a
        // âncora quando precisa ancorar e a régua da deriva.
        var pelaChegada = RaceBoxUbxParser.EspacarTimestamps(itows!, chegadaWallMs);
        long paredeMenosMono;
        if (chegadaMonoMs is long cm) paredeMenosMono = chegadaWallMs - cm;
        else { var (pa, mo) = _relogioSistema(); paredeMenosMono = pa - mo; }

        for (int i = 0; i < n; i++)
        {
            long itow = itows![i];
            long d = itow - _ultimoItow;
            bool reguaOk = _ancorado && d > 0 && d <= SaltoMaxMs
                && Math.Abs(Carimbo(itow) - pelaChegada[i]) <= DerivaMaxMs;
            if (!reguaOk)
            {
                if (_ancorado) Reancoragens++;
                _ancoraItow = itow;
                _ancoraWall = pelaChegada[i];
                _ancorado = true;
            }
            outp[i] = Carimbo(itow);
            _ultimoItow = itow;

            long? utc = utcs is not null && i < utcs.Count ? utcs[i] : null;
            if (utc is long u) Aprender(u - pelaChegada[i], pelaChegada[i], paredeMenosMono);
        }
        // 2ª passada: com a diferença já aprendida nesta rajada, o fix sem UTC também cai na hora do GPS.
        for (int i = 0; i < n; i++)
        {
            long? utc = utcs is not null && i < utcs.Count ? utcs[i] : null;
            if (utc is long u) { outp[i] = u; FixesPelaUtc++; }
            else outp[i] = Corrigir(outp[i]);
        }
        return outp;
    }

    private void Aprender(long dif, long chegada, long paredeMenosMono)
    {
        // relógio do notebook pulou (parede − monotônico mudou > 2 s): a janela recomeça nesta UTC. Queda do
        // (UTC − chegada) SOZINHA é atraso do Bluetooth → a janela segura o maior dos últimos 10 s.
        if (Volatile.Read(ref _temDiferenca) != 0 && Math.Abs(paredeMenosMono - Interlocked.Read(ref _paredeMenosMono)) > PuloRelogioMs)
        {
            _janela.Clear();
            PulosDoRelogio++;
        }
        Interlocked.Exchange(ref _paredeMenosMono, paredeMenosMono);
        while (_janela.Count > 0 && _janela.Last!.Value.Dif <= dif) _janela.RemoveLast();
        _janela.AddLast((chegada, dif));
        while (_janela.Count > 1 && _janela.First!.Value.Chegada < chegada - JanelaDiferencaMs) _janela.RemoveFirst();
        Interlocked.Exchange(ref _diferencaMs, _janela.First!.Value.Dif);
        Volatile.Write(ref _temDiferenca, 1);
    }

    private long Carimbo(long itow) => _ancoraWall + (itow - _ancoraItow);
}
