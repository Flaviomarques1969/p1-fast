// MolduraReducao — o SINAL da redução na tela do piloto.
//
// Decisão do Flávio no painel p1fast-sinal-reducao-piloto-2232, item 1 = C (26/11/2026): «a MOLDURA da tela inteira acende
// PISCANDO na cor da redução por 1,5 s» (ele trocou a minha recomendação — as 2 colunas laterais — pela moldura). Cores pela regra
// dele de 26/11 ~22h55: verde = pico de 85% do limite até o limite, amarelo = abaixo de 85%, vermelho = acima do limite.
//
// A redução sai do DetectorReducao (ReducaoCambio.cs, port fiel da conta da aba «Câmbio» da TV do box). Aqui mora só o SINAL:
// quando acende, por quanto tempo, o pisca e a cor. Puro: o relógio entra como número (ms); a tela pergunta Quadro(agora) a cada
// quadro e só pinta (MainWindow.SinalReducao.cs).
// Regras (cada uma com o porquê):
//  - acende no instante em que a redução FECHA (o pico já foi medido) — é quando Amostra/Relogio do detector a devolve;
//  - dura DuracaoMs (1,5 s, decisão dele) piscando: MeioPeriodoMs acesa, MeioPeriodoMs apagada, começando ACESA (6 piscadas);
//  - redução nova no meio de um sinal recomeça o sinal com a cor nova (a última redução é a que o piloto acabou de fazer);
//  - redução sem cor (sem leitura de rotação na marcha nova) não acende nada — sem número, sem sinal;
//  - as cores são as MESMAS da TV do box (COR_ENV da TV do navegador = CorEnvelope do app): a catraca
//    tests/node-smoke-cambio-paridade-notebook.mjs confere o RGB daqui contra a fonte da TV.
// Dois relógios: as leituras trazem o relógio do LEITOR (tMs); a tela anda no relógio DELA (agoraTelaMs). O SinalReducao guarda a
// diferença dos dois na última leitura para fechar pelo relógio da tela a janela que venceu sem leitura nova (a central pode parar).

namespace P1Fast.Cockpit.Domain;

/// <summary>Como a moldura está num instante: ativa (dentro do 1,5 s), acesa (fase do pisca) e a cor.</summary>
public readonly record struct EstadoMoldura(bool Ativa, bool Acesa, CorReducao? Cor);

/// <summary>O tempo e a cor da moldura (sem detector, sem tela).</summary>
public sealed class MolduraReducao
{
    /// <summary>Quanto o sinal fica na tela (decisão dele: 1,5 s).</summary>
    public const double DuracaoMs = 1500;
    /// <summary>Meio período do pisca: acesa este tanto, apagada este tanto (4 piscadas por segundo).</summary>
    public const double MeioPeriodoMs = 125;

    private CorReducao? _cor;
    private double _desde = double.NaN;

    /// <summary>Acende pela redução que acabou de fechar; sem cor não acende. Redução nova recomeça o sinal.</summary>
    public void Acender(ReducaoMedida? reducao, double agoraMs)
    {
        if (reducao?.Cor is not CorReducao cor || !double.IsFinite(agoraMs)) return;
        _cor = cor;
        _desde = agoraMs;
    }

    /// <summary>O estado no instante; passado o 1,5 s (ou relógio voltando para trás) a moldura apaga e esquece.</summary>
    public EstadoMoldura Estado(double agoraMs)
    {
        if (_cor is not CorReducao cor || double.IsNaN(_desde) || !double.IsFinite(agoraMs)) return default;
        var dt = agoraMs - _desde;
        if (dt < 0 || dt >= DuracaoMs)
        {
            Apagar();
            return default;
        }
        var acesa = (long)Math.Floor(dt / MeioPeriodoMs) % 2 == 0;
        return new EstadoMoldura(true, acesa, cor);
    }

    /// <summary>Há quanto tempo (ms) a moldura acendeu, enquanto está dentro do 1,5 s; fora disso null. Só lê (não apaga
    /// nada): o MONITOR CENTRAL recebe este número para o pisca andar no relógio dele, igual a <see cref="Estado"/>
    /// (Flávio 06/12/2026; contrato em P1Fast-retrovisor-suporte/software/RECADO-NOTEBOOK-MONITOR-CENTRAL.md).</summary>
    public double? DecorridoMs(double agoraMs)
    {
        if (_cor is null || double.IsNaN(_desde) || !double.IsFinite(agoraMs)) return null;
        var dt = agoraMs - _desde;
        return dt >= 0 && dt < DuracaoMs ? dt : null;
    }

    /// <summary>Apaga na hora (sessão nova).</summary>
    public void Apagar()
    {
        _cor = null;
        _desde = double.NaN;
    }

    /// <summary>A cor da moldura em RGB — as mesmas da TV do box: verde #48C78E, amarelo #F0AA3C, vermelho #FF4D4F.</summary>
    public static (byte R, byte G, byte B) Rgb(CorReducao cor) => cor switch
    {
        CorReducao.Verde => (0x48, 0xC7, 0x8E),
        CorReducao.Amarelo => (0xF0, 0xAA, 0x3C),
        CorReducao.Vermelho => (0xFF, 0x4D, 0x4F),
        _ => throw new ArgumentOutOfRangeException(nameof(cor), cor, "cor da redução desconhecida"),
    };
}

/// <summary>
/// Detector da redução + moldura, com os dois relógios: a tela chama <see cref="Amostra"/> a cada leitura da central e
/// <see cref="Quadro"/> a cada quadro; pinta o <see cref="EstadoMoldura"/> que volta.
/// </summary>
public sealed class SinalReducao
{
    private double _leitorMenosTela = double.NaN;

    public SinalReducao(double limite = EnvelopeReducao.LimiteRpm)
    {
        Detector = new DetectorReducao(limite);
    }

    /// <summary>A conta das reduções (a mesma da TV do box).</summary>
    public DetectorReducao Detector { get; }

    /// <summary>O tempo e a cor do sinal.</summary>
    public MolduraReducao Moldura { get; } = new();

    /// <summary>
    /// Uma leitura da central: tMs no relógio do leitor, agoraTelaMs = o relógio da tela quando a leitura chegou; rotação, marcha
    /// (0 = neutro), borboleta (%) e km/h (do GPS; null se não houver — nunca 0 de mentira, que travaria a regra dos 20 km/h).
    /// Devolve a redução que esta leitura fechou (a moldura já acendeu por ela), ou null.
    /// </summary>
    public ReducaoMedida? Amostra(double tMs, double agoraTelaMs, double? rpm, double? marcha, double? tpsPct, double? kmh)
    {
        if (double.IsFinite(tMs) && double.IsFinite(agoraTelaMs)) _leitorMenosTela = tMs - agoraTelaMs;
        var r = Detector.Amostra(tMs, rpm, marcha, tpsPct, kmh);
        if (r is not null) Moldura.Acender(r, agoraTelaMs);
        return r;
    }

    /// <summary>A cada quadro da tela: fecha pelo relógio a janela que venceu sem leitura nova e diz como a moldura está.</summary>
    public EstadoMoldura Quadro(double agoraTelaMs)
    {
        if (Detector.Medindo && !double.IsNaN(_leitorMenosTela) && double.IsFinite(agoraTelaMs))
        {
            var r = Detector.Relogio(agoraTelaMs + _leitorMenosTela);
            if (r is not null) Moldura.Acender(r, agoraTelaMs);
        }
        return Moldura.Estado(agoraTelaMs);
    }

    /// <summary>A tela ainda precisa de quadro (sinal aceso ou redução medindo o pico)?</summary>
    public bool PrecisaDeQuadro(EstadoMoldura estado) => estado.Ativa || Detector.Medindo;

    /// <summary>Sessão nova: esquece reduções e apaga a moldura.</summary>
    public void Reiniciar()
    {
        Detector.Reiniciar();
        Moldura.Apagar();
        _leitorMenosTela = double.NaN;
    }
}
