// ContagemFreio — a luz do freio conta os últimos 10 s até o ponto de freada da referência, uma luz de cada vez, e pisca no ponto
// (Flávio 06/12/2026: «piscou um, piscou outro [...] para não ser de repente [...] pega os últimos 10 segundos e distribui ele
// progressivamente até o ponto da pisada no freio»). Na sessão real de Brasília (21/06), antes: 15 de 18 freadas começavam com 2 a 7
// luzes de uma vez; e a Curva 01, 4,7 s depois da linha, começava com 6 luzes (a contagem dela começa ANTES da linha).

using P1Fast.Cockpit.Domain;
using Xunit;

namespace P1Fast.Cockpit.Domain.Tests;

public class ContagemFreioTests
{
    private sealed record Contagem(double InicioMs, int PrimeiraLuz, int MaiorPulo, double PiscouMs);

    // Anda a posição de 100 em 100 ms (com a volta dando a volta no fim) e junta cada contagem: onde começou, com quantas luzes,
    // o maior pulo de luzes entre 2 fixes e onde piscou.
    private static List<Contagem> Andar(ContagemFreio c, IEnumerable<double> posicoes)
    {
        var lista = new List<Contagem>();
        int ant = 0; double ini = double.NaN; int primeira = 0, pulo = 0;
        foreach (var p in posicoes)
        {
            var f = c.Atualizar(p)!;
            if (f.Flash)
            {
                lista.Add(new Contagem(ini, primeira, Math.Max(pulo, f.Lit - ant), p));
                ini = double.NaN; ant = 0; pulo = 0;
                continue;
            }
            if (ant == 0 && f.Lit > 0) { ini = p; primeira = f.Lit; pulo = f.Lit; }
            else if (f.Lit > ant) pulo = Math.Max(pulo, f.Lit - ant);
            ant = f.Lit;
        }
        return lista;
    }

    private static IEnumerable<double> Passos(double de, double ate, double voltaMs = double.PositiveInfinity)
    {
        for (var t = de; t <= ate; t += 100) yield return t % voltaMs;
    }

    [Fact]
    public void CF_01_Conta_10_segundos_uma_luz_de_cada_vez_e_pisca_no_ponto()
    {
        var c = new ContagemFreio();
        c.DefinirPontos(new[] { 30_000.0, 80_000.0 }, 120_000);
        var k = Andar(c, Passos(0, 119_900));
        Assert.Equal(2, k.Count);                                       // pisca 1 vez em cada ponto
        foreach (var (x, alvo) in k.Zip(new[] { 30_000.0, 80_000.0 }))
        {
            Assert.Equal(1, x.PrimeiraLuz);                              // começa com 1 luz
            Assert.Equal(1, x.MaiorPulo);                                // nunca acende 2 de uma vez
            Assert.InRange(x.PiscouMs, alvo, alvo + 100);                // pisca no ponto
            Assert.InRange(x.PiscouMs - x.InicioMs, 9_900, 10_100);      // os últimos 10 s
        }
    }

    [Fact]
    public void CF_02_Ponto_a_menos_de_10_s_do_anterior_conta_desde_ele_sem_pular()
    {
        var c = new ContagemFreio();
        c.DefinirPontos(new[] { 30_000.0, 36_000.0 }, 120_000);
        var k = Andar(c, Passos(0, 40_000));
        Assert.Equal(2, k.Count);
        Assert.Equal(1, k[1].PrimeiraLuz);
        Assert.Equal(1, k[1].MaiorPulo);
        Assert.InRange(k[1].InicioMs, 30_000, 30_200);                  // começa logo depois do pisca anterior, não junto dele
    }

    [Fact]
    public void CF_03_Primeiro_ponto_da_volta_conta_desde_o_fim_da_volta_anterior_sem_pular_na_linha()
    {
        var c = new ContagemFreio();
        c.DefinirPontos(new[] { 4_000.0, 80_000.0 }, 100_000);
        var k = Andar(c, Passos(85_000, 106_000, 100_000));              // passa pela linha (posição volta a 0)
        var largada = Assert.Single(k);
        Assert.Equal(1, largada.PrimeiraLuz);
        Assert.Equal(1, largada.MaiorPulo);
        Assert.InRange(largada.InicioMs, 94_000, 94_200);                // 10 s antes do ponto, ainda na volta anterior
        Assert.InRange(largada.PiscouMs, 4_000, 4_100);
    }

    [Fact]
    public void CF_04_Comecar_no_meio_da_volta_nao_pisca_ponto_que_ja_ficou_para_tras()
    {
        var c = new ContagemFreio();
        c.DefinirPontos(new[] { 30_000.0, 80_000.0 }, 120_000);
        var f = c.Atualizar(50_000)!;
        Assert.False(f.Flash);
        Assert.Equal(0, f.Lit);
    }

    [Fact]
    public void CF_05_Sem_posicao_segura_a_ultima_luz_sem_piscar_e_sem_pontos_devolve_a_reserva()
    {
        var c = new ContagemFreio();
        Assert.Null(c.Atualizar(10_000));                                // sem referência: vale a LuzFreio
        c.DefinirPontos(new[] { 30_000.0 }, 120_000);
        Assert.Equal(1, c.Atualizar(20_000)!.Lit);
        Assert.Equal(5, c.Atualizar(25_000)!.Lit);
        var semPos = c.Atualizar(null)!;
        Assert.Equal(5, semPos.Lit);
        Assert.False(semPos.Flash);
        Assert.Equal(0, c.Atualizar(25_000, modoCritico: true)!.Lit);    // modo crítico apaga, como a LuzFreio
    }

    [Fact]
    public void CF_06_Ponto_no_traco_e_o_instante_em_que_a_referencia_estava_a_tantos_metros_do_apice()
    {
        // Reta para leste a 40 m/s, um ponto a cada 100 ms, ápice no fim (x = 2.000 m).
        const double ky = 6_378_137 * Math.PI / 180;
        var kx = ky * Math.Cos(-15.77 * Math.PI / 180);
        var pts = new List<PontoTraco>();
        for (var i = 0; i <= 500; i++) pts.Add(new PontoTraco(-15.77, -47.90 + i * 4.0 / kx, i * 100, i * 4.0));
        var apice = new PontoGps(-15.77, -47.90 + 2000 / kx);
        var ms = ContagemFreio.PontoNoTraco(pts, apice, 120)!.Value;
        Assert.InRange(ms, (2000 - 120) / 40.0 * 1000 - 5, (2000 - 120) / 40.0 * 1000 + 5);   // 47,0 s
        Assert.Null(ContagemFreio.PontoNoTraco(pts, apice, 2500));                             // o traço não começa tão longe
        Assert.Null(ContagemFreio.PontoNoTraco(pts, new PontoGps(-15.78, -47.90), 120));        // curva fora do traço
    }

    [Fact]
    public void CF_07_Contagem_que_comeca_atrasada_comeca_de_1_luz_e_distribui_as_9_no_tempo_que_sobra()
    {
        // Achado na sessão real (21/06): a referência trocou na linha e o ponto da Curva 01 ficou 4,7 s depois dela — a contagem
        // nascia com 6 luzes. Agora começa de 1 e chega a 9 no ponto.
        var c = new ContagemFreio();
        c.DefinirPontos(new[] { 30_000.0 }, 120_000);
        var k = Assert.Single(Andar(c, Passos(26_000, 31_000)));          // 1º fix já 4 s antes do ponto (janela de 10 s)
        Assert.Equal(1, k.PrimeiraLuz);
        Assert.Equal(1, k.MaiorPulo);
        Assert.InRange(k.PiscouMs, 30_000, 30_100);
    }

    [Fact]
    public void CF_08_Referencia_trocada_na_linha_com_o_mesmo_ponto_segue_a_contagem_sem_recomecar()
    {
        var c = new ContagemFreio();
        c.DefinirPontos(new[] { 4_000.0, 80_000.0 }, 100_000);
        foreach (var p in Passos(90_000, 99_900)) c.Atualizar(p);
        var antes = c.Atualizar(99_950)!.Lit;
        c.DefinirPontos(new[] { 4_300.0, 79_000.0 }, 99_000);               // a volta que fechou virou a referência (ponto 0,3 s depois)
        var depois = c.Atualizar(100)!.Lit;
        Assert.InRange(antes, 5, 6);
        Assert.InRange(depois - antes, 0, 1);                                // não volta para 1 nem pula
    }

    [Fact]
    public void CF_09_Muito_tempo_sem_posicao_devolve_a_luz_de_reserva()
    {
        // Achado na sessão real (21/06): a referência era a volta que saiu do box; perto da linha o traço dela passa pela saída dos
        // boxes e o carro fica sem posição — a Curva 01 não piscava. Depois de 10 leituras sem posição, vale a LuzFreio.
        var c = new ContagemFreio();
        c.DefinirPontos(new[] { 30_000.0 }, 120_000);
        c.Atualizar(20_000);
        for (var k = 0; k < 10; k++) Assert.NotNull(c.Atualizar(null));        // 10 leituras (literal: a régua não lê a constante)
        Assert.Null(c.Atualizar(null));
        Assert.NotNull(c.Atualizar(21_000));                                // a posição voltou: a contagem volta
    }
}

