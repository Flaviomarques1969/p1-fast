// ReducaoCambio — a conta de cada REDUÇÃO de marcha para o sinal no monitor do piloto.
//
// Pedido do Flávio, 26/11/2026 ~21h38: «depois você vai desenvolver a função do monitor do piloto, para mostrar como foi a
// redução que ele fez, se foi dentro do envelope aceitável [...]». REGRA DAS CORES dele de 26/11 ~22h55 (a de 90%/110% saiu): «se ele
// botar até 15% abaixo desse limite, é verde, se botar abaixo de 15% é amarelo, e se botar acima do limite, qualquer percentual é
// vermelho». Verde = pico de 85% do limite até o limite (inclusive) · amarelo = abaixo de 85% · vermelho = acima do limite.
//
// Port FIEL da parte das reduções de web/command-box/cerebro/cambio-reducoes.js — a casa única da conta, a mesma que a aba
// «Câmbio» da TV do box usa. Mesmas regras, mesmos números, mesmos arredondamentos. A catraca ReducaoCambioParidadeTests passa
// a MESMA sequência de leituras pelas duas contas e exige as MESMAS reduções (fixture gerada da casa JS por
// tools/gerar-paridade-cambio.mjs; tests/node-smoke-cambio-paridade-notebook.mjs reprova se a fixture ou os números daqui
// ficarem atrás da casa).
//
// Aqui a conta roda no notebook com a FT470 a 100 leituras por segundo: o pico sai exato (a TV lê o canal a 5/s e avisa que o
// pico real pode ter sido maior).
//
// O LIMITE é o do conta-giros em web/command-box/cerebro/motor-faixas.js (casa única das faixas do motor; referência do motor
// 2.2 16V a álcool até o preparador confirmar). A catraca confere o número de lá. ATENÇÃO: ShiftLightModos.PerfilBubi ainda
// guarda o motor 1.4 antigo (redline 6.300 / limite 6.350) — NÃO serve para a redução.
//
// Regras (cada uma com o porquê, iguais às da casa):
//  - a redução abre na 1ª leitura de uma marcha engatada MENOR que a última engatada (neutro no meio não conta: 4 → N → 3 = 4ª→3ª);
//  - o pico é a maior rotação lida NA MARCHA NOVA até JanelaPicoMs depois — leitura em neutro não entra (aí é a borboleta que gira
//    o motor e o corte de giro protege);
//  - a janela fecha antes se ele voltar a acelerar (borboleta ≥ TpsRetomada, ou a rotação caiu QuedaRetomada do pico e subiu de
//    novo), se a marcha mudar ou se a embreagem voltar (neutro);
//  - abaixo de KmhMinReducao (pit, manobra) não conta.
// Sem tela aqui: onde o sinal acende na tela do piloto é decisão do Flávio (painel p1fast-sinal-reducao-piloto-2232).
// Puro: leituras entram, reduções saem. Não fala com rede, não desenha.

namespace P1Fast.Cockpit.Domain;

/// <summary>A cor do envelope da redução (regra do Flávio, 26/11/2026).</summary>
public enum CorReducao
{
    Verde,
    Amarelo,
    Vermelho,
}

/// <summary>
/// Uma redução fechada: marcha de/para, km/h no instante da troca (1 casa), pico de rotação NA marcha nova, leituras que entraram
/// no pico, fração do limite (3 casas) e a cor do envelope. Pico null = nenhuma leitura de rotação na marcha nova (cor null).
/// </summary>
public sealed record ReducaoMedida(int Seq, double TMs, int De, int Para, double? Kmh, double? Pico, int Leituras, double? Pct, CorReducao? Cor);

/// <summary>O envelope do Flávio (regra de 26/11 ~22h55): frações do limite do motor e a cor de cada pico.</summary>
public static class EnvelopeReducao
{
    /// <summary>Verde: pico a partir de 85% do limite (até o limite). Abaixo disso, amarelo.</summary>
    public const double VerdeDesde = 0.85;
    /// <summary>Vermelho: pico acima do limite, qualquer percentual (= ENVELOPE_REDUCAO.vermelhoAcimaDe da casa).</summary>
    public const double VermelhoAcimaDe = 1.0;
    /// <summary>= FAIXAS_MOTOR.rpm.limite.valor de web/command-box/cerebro/motor-faixas.js (a catraca lê o número de lá).</summary>
    public const double LimiteRpm = 7200;

    /// <summary>A cor pela regra exata do Flávio sobre o pico; null sem pico ou sem limite.</summary>
    public static CorReducao? Cor(double? picoRpm, double limite = LimiteRpm)
    {
        if (picoRpm is not double p || !double.IsFinite(p) || !double.IsFinite(limite) || limite <= 0) return null;
        var f = p / limite;
        if (f > VermelhoAcimaDe) return CorReducao.Vermelho;
        if (f >= VerdeDesde) return CorReducao.Verde;
        return CorReducao.Amarelo;
    }

    /// <summary>
    /// % do limite em número inteiro que CONCORDA com a cor: 84,6% é amarelo e aparece «84» (não «85», que é verde); 100,4% é vermelho
    /// e aparece «101» (não «100», que ainda é verde) — arredondar sozinho escreveria o número da faixa vizinha. Igual a pctNaTela da casa.
    /// </summary>
    public static int? PctNaTela(double? picoRpm, double limite = LimiteRpm)
    {
        var cor = Cor(picoRpm, limite);
        if (cor is null) return null;
        var r = (int)ArredondarJs(100 * picoRpm!.Value / limite);
        var v = (int)ArredondarJs(100 * VerdeDesde);
        var a = (int)ArredondarJs(100 * VermelhoAcimaDe);
        return cor switch
        {
            CorReducao.Amarelo => Math.Min(v - 1, r),
            CorReducao.Verde => Math.Max(v, Math.Min(a, r)),
            _ => Math.Max(a + 1, r),
        };
    }

    /// <summary>Math.round do JavaScript: o inteiro mais perto; no meio exato, o de cima (−2,5 → −2; 2,5 → 3).</summary>
    public static double ArredondarJs(double x)
    {
        var f = Math.Floor(x);
        return x - f >= 0.5 ? f + 1 : f;
    }
}

/// <summary>
/// Detector das reduções da sessão, leitura a leitura (port da parte das reduções de criarLeitorCambio, cambio-reducoes.js).
/// <see cref="Amostra"/> devolve a redução que AQUELA leitura fechou — é o instante de acender o sinal; <see cref="Relogio"/> fecha
/// a janela que venceu pelo relógio (a central pode ter parado nela).
/// </summary>
public sealed class DetectorReducao
{
    /// <summary>O pico conta até este tanto depois da 1ª leitura na marcha nova.</summary>
    public const double JanelaPicoMs = 800;
    /// <summary>Borboleta a partir disto (%) depois da 1ª leitura = voltou a acelerar: o pico da redução acabou.</summary>
    public const double TpsRetomada = 30;
    /// <summary>Caiu este tanto do pico e subiu de novo (sem borboleta) = voltou a acelerar.</summary>
    public const double QuedaRetomada = 0.03;
    /// <summary>Abaixo disto (km/h) a redução não conta (pit, manobra).</summary>
    public const double KmhMinReducao = 20;
    /// <summary>Quanto da sessão fica guardado — o resto sai pelo começo.</summary>
    public const int MaxGuardadas = 400;

    private sealed class Aberta
    {
        public int Seq;
        public double T;
        public double TMarcha;
        public int De;
        public int Para;
        public double? Pico;
        public double? MinDepois;
        public int Leituras;
        public double? Kmh;
    }

    private readonly double _limite;
    private readonly List<ReducaoMedida> _reducoes = new();
    private int? _marcha;
    private Aberta? _aberta;
    private int _seq;

    public DetectorReducao(double limite = EnvelopeReducao.LimiteRpm) => _limite = limite;

    /// <summary>As reduções fechadas da sessão (as mais velhas saem depois de <see cref="MaxGuardadas"/>).</summary>
    public IReadOnlyList<ReducaoMedida> Reducoes => _reducoes;

    /// <summary>Há uma redução medindo o pico agora?</summary>
    public bool Medindo => _aberta is not null;

    /// <summary>
    /// Uma leitura da central: instante (ms), rotação, marcha (0 = neutro), borboleta (%) e km/h (do GPS). Devolve a redução que esta
    /// leitura FECHOU (para o sinal acender), ou null. Leitura sem rotação e sem marcha é ignorada.
    /// </summary>
    public ReducaoMedida? Amostra(double tMs, double? rpm, double? marcha, double? tpsPct, double? kmh)
    {
        if (!double.IsFinite(tMs)) return null;
        var r = Num(rpm);
        int? g = Num(marcha) is double gl ? (int)EnvelopeReducao.ArredondarJs(gl) : null;
        if (r is null && g is null) return null;
        var tps = Num(tpsPct);
        var vel = Num(kmh);
        ReducaoMedida? fechada = null;

        // 1) a janela do pico aberta: esta leitura ainda é da redução?
        if (_aberta is { } a)
        {
            var venceu = tMs - a.TMarcha > JanelaPicoMs;
            var embreagem = g is int g1 && g1 < 1;                       // neutro de novo: a roda não leva mais o motor
            var outra = g is int g2 && g2 >= 1 && g2 != a.Para;
            var acelerou = tps is double tp && tp >= TpsRetomada;
            var subiuDeNovo = r is double rr && a.Pico is double pk && a.MinDepois is double md
                && md < pk * (1 - QuedaRetomada) && rr > md * 1.01;
            if (venceu || embreagem || outra || acelerou || subiuDeNovo) fechada = Fechar();
            else if (r is double r2)
            {
                a.Leituras++;
                if (a.Pico is null || r2 > a.Pico.Value) { a.Pico = r2; a.MinDepois = null; }
                else a.MinDepois = a.MinDepois is double m0 ? Math.Min(m0, r2) : r2;
            }
        }

        // 2) troca de marcha (só marcha engatada; neutro e ré não mudam a última engatada)
        if (g is int gg && gg >= 1)
        {
            if (_marcha is int m && gg < m)
            {
                if (_aberta is not null) fechada = Fechar();
                if (vel is null || vel.Value >= KmhMinReducao)
                {
                    _aberta = new Aberta
                    {
                        Seq = ++_seq, T = tMs, TMarcha = tMs, De = m, Para = gg, Pico = r, MinDepois = null,
                        Leituras = r is null ? 0 : 1, Kmh = vel,
                    };
                }
            }
            _marcha = gg;
        }
        return fechada;
    }

    /// <summary>Fecha a janela que já venceu pelo relógio (sem leitura nova, a central pode ter parado nela). Devolve a redução fechada.</summary>
    public ReducaoMedida? Relogio(double agoraMs)
    {
        if (_aberta is { } a && double.IsFinite(agoraMs) && agoraMs - a.TMarcha > JanelaPicoMs) return Fechar();
        return null;
    }

    /// <summary>Sessão nova: esquece tudo.</summary>
    public void Reiniciar()
    {
        _reducoes.Clear();
        _marcha = null;
        _aberta = null;
        _seq = 0;
    }

    private ReducaoMedida Fechar()
    {
        var a = _aberta!;
        _aberta = null;
        var red = new ReducaoMedida(a.Seq, a.T, a.De, a.Para,
            a.Kmh is double k ? EnvelopeReducao.ArredondarJs(k * 10) / 10 : null,
            a.Pico, a.Leituras,
            a.Pico is double p ? EnvelopeReducao.ArredondarJs(1000 * p / _limite) / 1000 : null,
            EnvelopeReducao.Cor(a.Pico, _limite));
        _reducoes.Add(red);
        if (_reducoes.Count > MaxGuardadas) _reducoes.RemoveAt(0);
        return red;
    }

    private static double? Num(double? v) => v is double x && double.IsFinite(x) ? x : null;
}
