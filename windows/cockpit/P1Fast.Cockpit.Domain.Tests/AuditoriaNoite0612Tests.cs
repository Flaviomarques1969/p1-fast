// Auditoria independente de 06/12/2026 ~19h50 (pedido do Flávio: «audite tudo para corrigirmos o que for necessário»).
// Trava os consertos dos achados confirmados no notebook:
//   AN_01  GPS mudo: a luz do freio e os números do delta apagam (antes congelavam e iam à tela central como dado vivo);
//   AN_02  GPS que volta depois do ponto de freada não faz a luz piscar atrasada;
//   AN_03  a luz do freio só SOBE uma de cada vez (no máximo uma a cada 200 ms); descer e piscar passam na hora;
//   AN_04  a luz de reserva (sem referência) que começaria com várias luzes começa com 1 e sobe uma a uma.
// O número do trecho que some fora do traço da referência está em DeltaTrechoTests.DT_08.

using System.Text.Json;
using Xunit;

namespace P1Fast.Cockpit.Domain.Tests;

public class AuditoriaNoite0612Tests
{
    // Mesma curva e aproximação do TrocaNuncaComFreioTests (ápice em (0, 0.0005); 100 km/h; passos de 400 ms).
    private static TrechoSegmento Curva() =>
        new("c0", "Curva 0",
            new LinhaGps(new PontoGps(-0.001, 0), new PontoGps(0.001, 0)),
            new PontoGps(0, 0.0005),
            new LinhaGps(new PontoGps(-0.001, 0.001), new PontoGps(0.001, 0.001)));

    private static List<AmostraGps> Aproximacao(double lngInicio = -0.0040, double passoMs = 400)
    {
        var path = new List<AmostraGps>();
        var t = 0.0;
        var dLng = 0.0001 * passoMs / 400;   // 100 km/h: ~11 m a cada 400 ms
        for (var lng = lngInicio; lng <= 0.0004; lng += dLng) { path.Add(new AmostraGps(0, lng, 100, t)); t += passoMs; }
        return path;
    }

    private static JsonElement Recado(CockpitState c)
        => JsonDocument.Parse(RecadoMonitorCentral.Montar(1, c.Get(), new MolduraReducao(), 0)).RootElement;

    [Fact]
    public void AN_01_GPS_mudo_apaga_a_luz_do_freio_e_os_deltas_e_devolve_a_troca()
    {
        var c = new CockpitState();
        var orq = new CockpitOrchestrator(c, new[] { Curva() });
        orq.IngestMotor(5200, new AmostraAlerta { Rpm = 5200 });
        foreach (var g in Aproximacao()) { orq.IngestGps(g); if (c.Get().Freio.Lit > 0) break; }
        Assert.True(c.Get().Freio.Lit > 0, "controle: a aproximação acende a luz do freio");
        Assert.Equal(ShiftMode.Off, c.Get().Shift.Mode);                                // regra troca × freio
        c.SetDeltaTrecho(DeltaVoltaInfo.DaDiferenca(1750));                                // números que estavam na tela
        c.SetDeltaVolta(DeltaVoltaInfo.DaDiferenca(-420));

        orq.VigiarFontes(motorSilencioso: false, gpsSilencioso: true);

        var st = c.Get();
        Assert.Equal(0, st.Freio.Lit);
        Assert.Null(st.DeltaTrecho.Centesimos);
        Assert.Null(st.DeltaVolta.Centesimos);
        Assert.Equal(ShiftMode.Lit, st.Shift.Mode);                                       // o motor segue vivo: a troca volta
        var r = Recado(c);
        Assert.Equal(JsonValueKind.Null, r.GetProperty("delta").GetProperty("cs").ValueKind);
        Assert.Equal(0, r.GetProperty("freio").GetProperty("lit").GetInt32());
    }

    [Fact]
    public void AN_02_GPS_que_volta_depois_do_ponto_nao_pisca_atrasado()
    {
        FreioFill? Passar(bool avisarSemGps)
        {
            var k = new ContagemFreio();
            k.DefinirPontos(new[] { 20_000.0 }, 60_000);
            Assert.True(k.Atualizar(15_000)!.Lit > 0);                                     // contando para o ponto dos 20 s
            if (avisarSemGps) k.SemGps();
            return k.Atualizar(24_000);                                                    // GPS volta 4 s depois do ponto
        }
        Assert.True(Passar(false)!.Flash, "controle: sem o aviso de GPS mudo, o fix novo «cruza» o ponto e pisca atrasado");
        Assert.False(Passar(true)!.Flash);
    }

    [Fact]
    public void AN_03_A_luz_do_freio_sobe_uma_de_cada_vez_e_desce_e_pisca_na_hora()
    {
        var s = new SubidaDeUmaLuz();
        Assert.Equal(1, s.Limitar(new FreioFill(5, false), 0).Lit);        // queria 5 de uma vez: mostra 1
        Assert.Equal(1, s.Limitar(new FreioFill(6, false), 100).Lit);      // 100 ms depois: ainda 1
        Assert.Equal(2, s.Limitar(new FreioFill(6, false), 200).Lit);      // 200 ms: a 2ª
        Assert.Equal(3, s.Limitar(new FreioFill(9, false), 400).Lit);
        Assert.Equal(2, s.Limitar(new FreioFill(2, false), 450).Lit);      // descer: na hora
        var pisca = s.Limitar(new FreioFill(9, true), 460);
        Assert.True(pisca.Flash);                                          // o pisca do ponto passa na hora, inteiro
        Assert.Equal(9, pisca.Lit);
        Assert.Equal(0, s.Limitar(new FreioFill(0, false), 500).Lit);
        Assert.Equal(1, s.Limitar(new FreioFill(4, false), 100).Lit);      // relógio voltou (replay): recomeça de 1
    }

    [Theory]
    [InlineData(400)]   // GPS a 2,5 Hz
    [InlineData(40)]    // GPS a 25 Hz (RaceBox)
    public void AN_04_Luz_de_reserva_que_comecaria_com_varias_luzes_comeca_com_1(double passoMs)
    {
        // Começa a 100 m do ápice (50 m do ponto de partida da reserva) a 100 km/h: a LuzFreio sozinha acende ~5 luzes no 1º fix.
        var semLimite = new LuzFreio(new[] { Curva() });
        var primeiraSemLimite = Aproximacao(-0.0004, passoMs).Select(g => semLimite.Atualizar(g.Lat, g.Lng, g.Kmh, false).Lit)
            .First(l => l > 0);
        Assert.True(primeiraSemLimite > 1, $"controle: a reserva sozinha começa com {primeiraSemLimite} luzes");

        var c = new CockpitState();
        var orq = new CockpitOrchestrator(c, new[] { Curva() });
        int anterior = 0, primeira = 0;
        double tSubiu = double.NegativeInfinity;
        foreach (var g in Aproximacao(-0.0004, passoMs))
        {
            orq.IngestGps(g);
            var f = c.Get().Freio;
            if (f.Lit > anterior && f.Lit < LuzFreio.FreioN)
            {
                if (primeira == 0) primeira = f.Lit;
                Assert.Equal(anterior + 1, f.Lit);                                       // uma de cada vez
                Assert.True(g.T - tSubiu >= SubidaDeUmaLuz.PassoMinMs, $"subiu de novo {g.T - tSubiu} ms depois");
                tSubiu = g.T;
            }
            anterior = f.Lit;
        }
        Assert.Equal(1, primeira);
    }

    [Fact]
    public void AN_05_Sem_posicao_nova_no_calculo_apaga_freio_e_deltas_sem_alerta_de_GPS()
    {
        // Reconferência da auditoria (06/12 ~20h10): fix 3D impreciso conta como GPS vivo, mas não chega ao cálculo — a vigia
        // do GPS nunca disparava e o freio/delta ficavam congelados sem limite. A vigia da POSIÇÃO apaga, sem levantar SEM GPS.
        var c = new CockpitState();
        var orq = new CockpitOrchestrator(c, new[] { Curva() });
        orq.IngestMotor(5200, new AmostraAlerta { Rpm = 5200 });
        var caminho = Aproximacao();
        var k = 0;
        while (c.Get().Freio.Lit == 0) orq.IngestGps(caminho[k++]);
        c.SetDeltaTrecho(DeltaVoltaInfo.DaDiferenca(1750));
        c.SetDeltaVolta(DeltaVoltaInfo.DaDiferenca(-420));
        var msgAntes = c.Get().Message;

        orq.VigiarPosicao(semPosicao: false);                                           // controle: com posição, nada muda
        Assert.True(c.Get().Freio.Lit > 0);
        Assert.NotNull(c.Get().DeltaTrecho.Centesimos);

        orq.VigiarPosicao(semPosicao: true);
        Assert.Equal(0, c.Get().Freio.Lit);
        Assert.Null(c.Get().DeltaTrecho.Centesimos);
        Assert.Null(c.Get().DeltaVolta.Centesimos);
        Assert.Equal(ShiftMode.Lit, c.Get().Shift.Mode);                                // o motor vivo devolve a troca
        Assert.Equal(msgAntes, c.Get().Message);                                        // sem alerta (carro parado também cai aqui)

        orq.IngestGps(caminho[k] with { T = caminho[k - 1].T + 400 });                   // a posição voltou: conta de novo
        orq.IngestGps(caminho[k + 1] with { T = caminho[k - 1].T + 800 });
        Assert.True(c.Get().Freio.Lit > 0);
    }
}
