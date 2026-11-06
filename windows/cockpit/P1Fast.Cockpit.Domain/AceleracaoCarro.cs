// AceleracaoCarro — transforma o G CRU do RaceBox (referencial do aparelho) em G do CARRO:
// longitudinal (+ acelerando, − freando) e lateral, já descontado o "zero" do aparelho.
//
// Item 1 (BASE) da ordem aprovada pelo Flávio em 27/10/2026 (painel p1fast-gps-funcoes-0850).
// Eixos PROVADOS na volta real de 27/10 00h24 (.claude-exec/analise-gps-20261027/eixos.txt):
//   frente/trás = +gx (correlação +0,96 com a derivada da velocidade do GPS);
//   lateral     = −gy (−0,93 com velocidade × giro do rumo); gz não correlaciona (controle).
// Zero: o aparelho parado não marca 0 (mediu gx −0,048 · gy +0,035). Aqui o zero é aprendido
// SOZINHO no box: média das leituras com o carro parado (km/h do aparelho < 0,5), no mínimo
// 1 s seguido (25 leituras a 25 Hz), janela móvel de até ~5 s, refeito a cada parada.
// Sem zero ainda → G orientado mas não descontado, marcado ZeroOk=false (a tela não deve
// tratar como medida fina). Chão inclinado no box entra no zero — limitação conhecida.
// Item 7 (27/10): G VERTICAL (gz − zero de gz da MESMA parada; + = para cima) para as pancadas e
// zebras da TV do box. Sem zero de gz ainda, desconta a gravidade nominal (1 G). gz não muda Long/Lat.
// Item 4 da fila da arquitetura (06/11/2026, «zerar no box em toda saída»): o zero só se aprende com posição boa
// (o filtro do cérebro), e programa reaberto com o carro andando ficava SEM zero até a próxima parada (31/10 à tarde:
// 2,2% dos pontos com G). Agora cada zero fechado avisa (ZeroFechado → o notebook guarda num arquivo) e, ao abrir,
// um zero guardado com até 12 h vale desde o 1º ponto (Herdar, ZeroHerdado = true); a 1ª parada de 1 s substitui.
// Quem decide QUAL zero se guarda (dentro do autódromo) e QUANDO se herda (1º fix com hora do GPS): ZeroDoBoxAoVivo.
// Medido 31/10: zero das paradas 11:15, 11:33 e 13:42 variou ≤ 0,011 G em 2h30.

namespace P1Fast.Cockpit.Domain;

/// <summary>G do carro já orientado e descontado do zero. Long: + acelera, − freia. Lat: lado.
/// Vert (item 7): batida vertical (suspensão: zebra, buraco) — null quando a fonte não traz gz.</summary>
public readonly record struct GCarro(double Long, double Lat, bool ZeroOk, double? Vert = null);

/// <summary>Zero do box (g, referencial do aparelho). Z null = a parada não trouxe gz (vale a gravidade nominal).</summary>
public readonly record struct ZeroDoBox(double X, double Y, double? Z);

/// <summary>Zero no box automático + mapeamento dos eixos do RaceBox (uma instância por sessão).</summary>
public sealed class AceleracaoCarro
{
    /// <summary>Abaixo disto (km/h do aparelho) o carro conta como parado.</summary>
    public const double KmhParado = 0.5;
    /// <summary>Leituras paradas seguidas para o zero valer (1 s a 25 Hz).</summary>
    public const int LeiturasMinZero = 25;
    /// <summary>Janela móvel do zero (~5 s a 25 Hz): o zero é a média das últimas N paradas.</summary>
    public const int JanelaMaxZero = 125;

    private readonly double _sinalLong;
    private readonly double _sinalLat;
    private readonly Queue<(double X, double Y, double? Z)> _parado = new();
    private double _somaX, _somaY, _somaZ;
    private int _nZ;

    /// <summary>Zero vigente (g, referencial do aparelho). 0 enquanto <see cref="ZeroOk"/> = false.</summary>
    public double ZeroX { get; private set; }
    public double ZeroY { get; private set; }
    /// <summary>Zero do eixo vertical (≈ 1 G parado). Gravidade nominal enquanto a parada não trouxe gz.</summary>
    public double ZeroZ { get; private set; } = GravidadeNominal;
    /// <summary>gz parado sem zero aprendido = 1 G (a gravidade).</summary>
    public const double GravidadeNominal = 1.0;
    /// <summary>true depois da 1ª parada de >= 1 s; continua true (último zero) com o carro andando.</summary>
    public bool ZeroOk { get; private set; }
    /// <summary>Item 4 (06/11): o zero vigente veio do arquivo (guardado numa saída anterior), não de uma parada
    /// desta execução. Volta a false na 1ª parada de >= 1 s.</summary>
    public bool ZeroHerdado { get; private set; }
    /// <summary>Item 4 (06/11): zero guardado vale até esta idade (h).</summary>
    public const double HerancaMaxHoras = 12;
    /// <summary>Item 4 (06/11): guardado «no futuro» até isto (min) ainda vale (relógio acertado no meio).</summary>
    public const double HerancaFolgaFuturoMin = 10;
    /// <summary>Item 4 (06/11): |zero| acima disto (g) num eixo = arquivo absurdo, não herda.</summary>
    public const double ZeroMaxG = 2.0;
    /// <summary>Item 4 (06/11): um zero desta execução fechou — na 25ª leitura parada (o zero passa a valer) e no
    /// fim da parada (a média final da janela). Não dispara a cada leitura parada. Quem ouve guarda no arquivo.</summary>
    public event Action<ZeroDoBox>? ZeroFechado;
    private bool _paradaValeu;   // a parada em curso já chegou a 1 s (já avisou a validação)

    /// <summary>Sinais configuráveis; o padrão (+gx, −gy) é o provado em 27/10.</summary>
    public AceleracaoCarro(double sinalLong = +1, double sinalLat = -1)
    {
        _sinalLong = sinalLong;
        _sinalLat = sinalLat;
    }

    /// <summary>Recebe CADA leitura (inclusive parado — é parado que o zero aprende) e devolve o G
    /// do carro. null quando a fonte não traz aceleração (replay antigo, iPhone).
    /// kmhAparelho null = não dá para saber se está parado → não aprende zero.</summary>
    public GCarro? Ler(double? kmhAparelho, double? gx, double? gy, double? gz = null)
    {
        if (gx is not { } x || gy is not { } y || !double.IsFinite(x) || !double.IsFinite(y)) return null;
        double? z = gz is { } gzv && double.IsFinite(gzv) ? gzv : null;

        if (kmhAparelho is { } k && double.IsFinite(k) && k < KmhParado)
        {
            _parado.Enqueue((x, y, z));
            _somaX += x; _somaY += y;
            if (z is { } zz) { _somaZ += zz; _nZ++; }
            if (_parado.Count > JanelaMaxZero)
            {
                var (ox, oy, oz) = _parado.Dequeue();
                _somaX -= ox; _somaY -= oy;
                if (oz is { } ozz) { _somaZ -= ozz; _nZ--; }
            }
            if (_parado.Count >= LeiturasMinZero)
            {
                ZeroX = _somaX / _parado.Count;
                ZeroY = _somaY / _parado.Count;
                ZeroOk = true;
                ZeroHerdado = false;
                if (_nZ >= LeiturasMinZero) ZeroZ = _somaZ / _nZ;
                if (!_paradaValeu) { _paradaValeu = true; AvisarZero(); }
            }
        }
        else
        {
            // Andou (ou velocidade desconhecida): a parada acabou. A próxima parada recomeça a
            // contagem do zero; o zero que já vale continua valendo.
            if (_paradaValeu) { _paradaValeu = false; AvisarZero(); }   // item 4: média final da parada
            _parado.Clear();
            _somaX = _somaY = _somaZ = 0;
            _nZ = 0;
        }

        return Orientar(x, y, z);
    }

    /// <summary>Item 5 (27/10): G do carro com o zero VIGENTE, SEM aprender — é o que o notebook publica
    /// no canal (gLong/gLat/zeroOk) para a TV do box. Mesma conta do <see cref="Ler"/> (uma conta, um
    /// lugar), mas não alimenta o zero: quem aprende é só o fluxo do filtro. null sem aceleração.</summary>
    public GCarro? Converter(double? gx, double? gy, double? gz = null)
        => gx is { } x && gy is { } y && double.IsFinite(x) && double.IsFinite(y)
            ? Orientar(x, y, gz is { } z && double.IsFinite(z) ? z : null) : null;

    /// <summary>Item 4 (06/11): usa um zero GUARDADO numa saída anterior enquanto esta execução ainda não aprendeu o
    /// seu. Só herda sem zero vigente, com o arquivo de até <see cref="HerancaMaxHoras"/> h (e no máximo
    /// <see cref="HerancaFolgaFuturoMin"/> min «no futuro») e valores plausíveis. guardadoEmMs e agoraMs vêm do MESMO
    /// relógio — o do GPS (ZeroDoBoxAoVivo, conserto (2) do revisor, 06/11): o do Windows pula dias entre boots. true = herdou.</summary>
    public bool Herdar(ZeroDoBox zero, long guardadoEmMs, long agoraMs)
    {
        if (ZeroOk) return false;
        double idadeMs = agoraMs - guardadoEmMs;
        if (idadeMs > HerancaMaxHoras * 3_600_000 || idadeMs < -HerancaFolgaFuturoMin * 60_000) return false;
        if (!Plausivel(zero.X) || !Plausivel(zero.Y)) return false;
        if (zero.Z is { } z && !Plausivel(z)) return false;
        ZeroX = zero.X;
        ZeroY = zero.Y;
        if (zero.Z is { } zz) ZeroZ = zz;
        ZeroOk = true;
        ZeroHerdado = true;
        return true;
    }

    private static bool Plausivel(double v) => double.IsFinite(v) && Math.Abs(v) <= ZeroMaxG;

    private void AvisarZero()
    {
        try { ZeroFechado?.Invoke(new ZeroDoBox(ZeroX, ZeroY, _nZ >= LeiturasMinZero ? ZeroZ : null)); }
        catch { /* quem guarda o zero nunca derruba a leitura do G */ }
    }

    private GCarro Orientar(double x, double y, double? z)
        => new(_sinalLong * (x - ZeroX), _sinalLat * (y - ZeroY), ZeroOk, z is { } zz ? zz - ZeroZ : null);
}
