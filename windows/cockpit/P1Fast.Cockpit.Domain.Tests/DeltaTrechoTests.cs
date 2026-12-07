// DeltaTrecho — o número do monitor central (Flávio 2026-12-06, painel p1fast-delta-trecho-central-1210: 1 = A melhor passagem
// daquele trecho de todas as voltas; 2 = A ao vivo no trecho, resultado parado 2 s na saída). Trava: ao vivo contra a melhor
// passagem do trecho e não contra a volta (DT_01); resultado do trecho inteiro parado 2 s e depois o ao vivo do trecho novo
// (DT_02); mais lento = vermelho (DT_03); trecho sem melhor passagem = em branco (DT_04); a linha de chegada fecha o último
// trecho e começa a LARGADA (DT_05); linha de entrada perdida (2 trechos juntos) não vira resultado falso (DT_06); relógio que
// volta (replay em loop) recomeça limpo (DT_07).

using P1Fast.Cockpit.Domain;
using Xunit;

namespace P1Fast.Cockpit.Domain.Tests;

public class DeltaTrechoTests
{
    // ── Pista de teste: o mesmo círculo dos testes da VoltaIdeal (cruza a linha de chegada de Brasília) ──
    private const double R = 300;
    private static readonly double Volta = 2 * Math.PI * R;   // ~1.885 m
    private static readonly double Ky = 6_378_137 * Math.PI / 180;
    private static readonly double LatM = (PistaBrasilia.ChegadaA.Lat + PistaBrasilia.ChegadaB.Lat) / 2;
    private static readonly double LngM = (PistaBrasilia.ChegadaA.Lng + PistaBrasilia.ChegadaB.Lng) / 2;
    private static readonly double Kx = Ky * Math.Cos(LatM * Math.PI / 180);
    private static readonly (double X, double Y) U = Unit(
        (PistaBrasilia.ChegadaB.Lng - PistaBrasilia.ChegadaA.Lng) * Kx, (PistaBrasilia.ChegadaB.Lat - PistaBrasilia.ChegadaA.Lat) * Ky);

    private static (double X, double Y) Unit(double x, double y) { var n = Math.Sqrt(x * x + y * y); return (x / n, y / n); }

    private static PontoGps Ponto(double s, double r = R)
    {
        var phi = s / R;
        var x = R * U.X + r * (Math.Cos(phi) * -U.X + Math.Sin(phi) * -U.Y);
        var y = R * U.Y + r * (Math.Cos(phi) * -U.Y + Math.Sin(phi) * U.X);
        return new PontoGps(LatM + y / Ky, LngM + x / Kx);
    }

    private static LinhaGps Radial(double s) => new(Ponto(s, R - 20), Ponto(s, R + 20));
    private static TrechoSegmento Curva(string id, double ent) => new(id, id, Radial(ent), Ponto(ent + 50), Radial(ent + 100));

    // 3 curvas: trechos LARGADA (0–300), c1 (300–900), c2 (900–1.500), c3 (1.500–linha).
    private static readonly TrechoSegmento[] Curvas = { Curva("c1", 300), Curva("c2", 900), Curva("c3", 1500) };

    private static double V30(double s) => 30;
    private static double Ms(double metros, double vel) => metros / vel * 1000;

    // Traço sintético de uma volta: velocidade por metro, 1 ponto a cada 40 ms (como o DeltaAoVivo grava).
    private static List<PontoTraco> Traco(Func<double, double> v)
    {
        var pts = new List<PontoTraco>();
        double s = 0, ms = 0;
        while (true)
        {
            var p = Ponto(s);
            pts.Add(new PontoTraco(p.Lat, p.Lng, ms, s));
            var s1 = s + v(s) * 0.040;
            if (s1 >= Volta)
            {
                var f = (Volta - s) / (s1 - s);
                var fim = Ponto(Volta);
                pts.Add(new PontoTraco(fim.Lat, fim.Lng, ms + 40 * f, Volta));
                return pts;
            }
            s = s1; ms += 40;
        }
    }

    // A melhor passagem de cada trecho = a ideal montada com uma volta toda a 30 m/s.
    private static VoltaIdeal IdealA30()
    {
        var ideal = new VoltaIdeal(Curvas);
        var t = Traco(V30);
        Assert.True(ideal.AplicarVolta(t[^1].Ms, t, null));
        Assert.True(ideal.Completa);
        return ideal;
    }

    // Carro na pista: GPS a 25 Hz; avisa o DeltaTrecho no cruzamento da linha (instante interpolado), como o maestro.
    private sealed class Carro
    {
        public double T = 1_000_000, S = -60;
        public double Desvio;                 // metros para fora do traço (0 = na linha)
        public double NaVolta => ((S % Volta) + Volta) % Volta;
        public DeltaVoltaInfo Ultimo = DeltaVoltaInfo.Vazio();
        public double? UltimaLinhaT;

        public void Passo(DeltaTrecho dt, Func<double, double> v)
        {
            var vel = v(NaVolta);
            var s1 = S + vel * 0.040;
            double? cruz = null;
            if (Math.Floor(s1 / Volta) > Math.Floor(S / Volta))
                cruz = T + (Math.Floor(s1 / Volta) * Volta - S) / (s1 - S) * 40;
            S = s1; T += 40;
            var p = Ponto(S, R + Desvio);
            Ultimo = dt.Ingerir(new AmostraGps(p.Lat, p.Lng, vel * 3.6, T));
            if (cruz is { } c) { dt.CruzouLinha(c); UltimaLinhaT = c; Ultimo = dt.Ingerir(new AmostraGps(p.Lat, p.Lng, vel * 3.6, T)); }
        }

        // Anda até o metro s da volta (o próximo: se já passou dele nesta volta, vai até o da volta seguinte).
        public void AteS(DeltaTrecho dt, Func<double, double> v, double s)
        {
            var alvo = NaVolta < s ? S + (s - NaVolta) : S + (Volta - NaVolta) + s;
            while (S < alvo) Passo(dt, v);
        }

        public void PorMs(DeltaTrecho dt, Func<double, double> v, double ms)
        {
            var ate = T + ms;
            while (T < ate) Passo(dt, v);
        }
    }

    // Volta inteira a 30 m/s, para o carro já estar numa volta com a linha cruzada.
    private static (DeltaTrecho Dt, Carro C) NaPista(VoltaIdeal? ideal = null, IReadOnlyList<TrechoSegmento>? segs = null)
    {
        var id = ideal ?? IdealA30();
        var dt = new DeltaTrecho(segs ?? Curvas, id.Obter);
        var c = new Carro();
        c.AteS(dt, V30, 100);      // cruza a linha: LARGADA
        Assert.Equal(VoltaIdeal.Largada, dt.TrechoAtual);
        return (dt, c);
    }

    [Fact]
    public void DT_01_Ao_vivo_contra_a_melhor_passagem_do_trecho_e_nao_contra_a_volta()
    {
        var (dt, c) = NaPista();
        Func<double, double> rapidoNaC1 = s => s >= 300 && s < 900 ? 36 : 30;
        c.AteS(dt, rapidoNaC1, 250);
        Assert.InRange(c.Ultimo.Centesimos!.Value, 0, 3);                      // LARGADA no mesmo ritmo: ~00
        c.AteS(dt, rapidoNaC1, 600);
        Assert.Equal("c1", dt.TrechoAtual);
        // No meio da c1: (300/30 − 300/36) s = 1,67 s mais rápido NAQUELE trecho.
        Assert.Equal(Tone.Bom, c.Ultimo.Tom);
        Assert.InRange(c.Ultimo.Centesimos!.Value, 160, 173);
    }

    [Fact]
    public void DT_02_Resultado_do_trecho_fica_parado_2s_e_depois_anda_o_trecho_novo()
    {
        var (dt, c) = NaPista();
        Func<double, double> rapidoNaC1 = s => s >= 300 && s < 900 ? 36 : 30;
        c.AteS(dt, rapidoNaC1, 905);                                          // acabou de entrar na c2
        Assert.Equal("c2", dt.TrechoAtual);
        var esperado = (int)Math.Round((Ms(600, 30) - Ms(600, 36)) / 10);       // 333: a c1 inteira
        Assert.Equal(Tone.Bom, c.Ultimo.Tom);
        Assert.InRange(c.Ultimo.Centesimos!.Value, esperado - 3, esperado + 3);
        c.PorMs(dt, rapidoNaC1, 1700);                                        // ainda dentro dos 2 s: parado
        Assert.InRange(c.Ultimo.Centesimos!.Value, esperado - 3, esperado + 3);
        c.PorMs(dt, rapidoNaC1, 500);                                         // passou dos 2 s: a c2, no mesmo ritmo
        Assert.Equal("c2", dt.TrechoAtual);
        Assert.InRange(c.Ultimo.Centesimos!.Value, 0, 3);
    }

    [Fact]
    public void DT_03_Mais_lento_no_trecho_fica_vermelho()
    {
        var (dt, c) = NaPista();
        Func<double, double> lentoNaC2 = s => s >= 900 && s < 1500 ? 25 : 30;
        c.AteS(dt, lentoNaC2, 1200);
        Assert.Equal("c2", dt.TrechoAtual);
        Assert.Equal(Tone.Erro, c.Ultimo.Tom);
        Assert.InRange(c.Ultimo.Centesimos!.Value, 195, 205);                   // 300/25 − 300/30 = 2,00 s
    }

    [Fact]
    public void DT_04_Trecho_sem_melhor_passagem_fica_em_branco()
    {
        var vazia = new VoltaIdeal(Curvas);                                     // nenhuma volta limpa ainda
        var (dt, c) = NaPista(vazia);
        c.AteS(dt, V30, 600);
        Assert.Equal("c1", dt.TrechoAtual);
        Assert.Null(c.Ultimo.Centesimos);
        c.AteS(dt, V30, 905);                                                 // saída sem referência: nada parado
        Assert.Null(c.Ultimo.Centesimos);
    }

    [Fact]
    public void DT_05_Linha_de_chegada_fecha_o_ultimo_trecho_e_comeca_a_largada()
    {
        var (dt, c) = NaPista();
        Func<double, double> rapidoNaC3 = s => s >= 1500 ? 36 : 30;
        c.AteS(dt, rapidoNaC3, 1600);
        Assert.Equal("c3", dt.TrechoAtual);
        c.AteS(dt, rapidoNaC3, 20);                                           // cruzou a linha
        Assert.Equal(VoltaIdeal.Largada, dt.TrechoAtual);
        var esperado = (int)Math.Round((Ms(Volta - 1500, 30) - Ms(Volta - 1500, 36)) / 10);   // a c3 inteira
        Assert.Equal(Tone.Bom, c.Ultimo.Tom);
        Assert.InRange(c.Ultimo.Centesimos!.Value, esperado - 3, esperado + 3);
        c.PorMs(dt, V30, 2500);                                               // depois dos 2 s: a LARGADA ao vivo
        Assert.InRange(c.Ultimo.Centesimos!.Value, 0, 3);
    }

    [Fact]
    public void DT_06_Linha_de_entrada_perdida_nao_vira_resultado_falso()
    {
        // O detector não vê a entrada da c2 (só c1 e c3): o «trecho c1» vai até a c3 = 2 trechos juntos.
        var (dt, c) = NaPista(segs: new[] { Curvas[0], Curvas[2] });
        c.AteS(dt, V30, 1505);
        Assert.Equal("c3", dt.TrechoAtual);
        // Sem o limite do caminho, o resultado seria 600 m a mais = ~20 s vermelho parado.
        Assert.True(c.Ultimo.Centesimos is null or <= 3, $"mostrou {c.Ultimo.Texto()}");
        // Controle: com as 3 linhas, a saída da c2 dá resultado parado (≈ 00).
        var (dt2, c2) = NaPista();
        Func<double, double> lentoNaC2 = s => s >= 900 && s < 1500 ? 25 : 30;
        c2.AteS(dt2, lentoNaC2, 1505);
        Assert.Equal(Tone.Erro, c2.Ultimo.Tom);
        Assert.InRange(c2.Ultimo.Centesimos!.Value, 395, 405);                  // 600/25 − 600/30 = 4,00 s
    }

    [Fact]
    public void DT_07_Relogio_que_volta_recomeca_limpo()
    {
        var (dt, c) = NaPista();
        c.AteS(dt, V30, 600);
        Assert.Equal("c1", dt.TrechoAtual);
        var p = Ponto(650);
        dt.Ingerir(new AmostraGps(p.Lat, p.Lng, 108, c.T - 60_000));          // replay voltou um minuto
        Assert.Null(dt.TrechoAtual);
        Assert.Null(dt.Ingerir(new AmostraGps(p.Lat, p.Lng, 108, c.T - 59_960)).Centesimos);
    }

    [Fact]
    public void DT_08_Fora_do_traco_da_melhor_passagem_o_numero_some_depois_de_1s_e_volta_ao_casar()
    {
        // Auditoria 06/12 19h50: na volta 2 de 21/06 o número ficou parado 8,9 s em verde/vermelho com o carro fora do traço.
        var (dt, c) = NaPista();
        Func<double, double> rapidoNaC1 = s => s >= 300 && s < 900 ? 36 : 30;
        c.AteS(dt, rapidoNaC1, 500);
        Assert.NotNull(c.Ultimo.Centesimos);                                    // controle: ao vivo na c1
        c.Desvio = 60;                                                          // 60 m fora do traço (portão de 25 m)
        c.PorMs(dt, rapidoNaC1, 800);
        Assert.NotNull(c.Ultimo.Centesimos);                                    // até 1 s: segura (GPS que pula 1 fix não pisca)
        c.PorMs(dt, rapidoNaC1, 400);
        Assert.Null(c.Ultimo.Centesimos);                                       // passou de 1 s sem casar: em branco
        c.Desvio = 0;
        c.PorMs(dt, rapidoNaC1, 600);
        Assert.Equal("c1", dt.TrechoAtual);
        Assert.NotNull(c.Ultimo.Centesimos);                                    // casou de novo: volta o número
    }
}
