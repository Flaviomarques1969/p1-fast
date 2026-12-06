// VoltaIdeal — a referência do piloto passa a ser a volta ideal (Flávio 2026-11-04): a melhor passagem de cada
// trecho, de qualquer volta, somada. Trava: a volta é fatiada nas linhas de entrada das curvas e as fatias somam
// exatamente o tempo dela (VI_01); duas voltas, cada uma boa num trecho, dão uma ideal mais rápida que as duas, com
// o tempo igual à soma dos melhores trechos (VI_02); a ideal segue montada, mas o cartão compara com a MELHOR VOLTA
// REAL (Flávio 2026-12-06; até ali era a ideal) (VI_03); freada/saída de cada curva vêm da volta que venceu aquele trecho (VI_04); volta
// que não serve não entra — curva não cruzada, atalho, buraco de GPS (VI_05); gravação ida e volta, arquivo
// corrompido, estado de outra pista, replay (VI_06); ideal mais lenta que uma melhor volta antiga sem traço não vira
// referência (VI_07); ao abrir, a melhor volta gravada com traço já monta a ideal (VI_08); melhor volta SEM traço e
// ideal pronta: o cartão não usa a ideal — só anda depois da 1ª volta, pela régua provisória (VI_09).

using P1Fast.Cockpit.Domain;
using Xunit;

namespace P1Fast.Cockpit.Domain.Tests;

public class VoltaIdealTests
{
    // ── Pista de teste: o mesmo círculo dos testes do delta (cruza a linha de chegada de Brasília) ──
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

    // 3 curvas: entradas a 300, 900 e 1.500 m → fatias LARGADA (0–300), c1 (300–900), c2 (900–1.500), c3 (1.500–linha).
    private static readonly TrechoSegmento[] Curvas = { Curva("c1", 300), Curva("c2", 900), Curva("c3", 1500) };

    private sealed class Carro
    {
        public double T = 1_000_000, S = -60;
        public readonly List<double> Cruzamentos = new();
        public double NaVolta => ((S % Volta) + Volta) % Volta;

        public AmostraGps Passo(Func<double, double> v)
        {
            var vel = v(NaVolta);
            var s1 = S + vel * 0.040;
            if (Math.Floor(s1 / Volta) > Math.Floor(S / Volta))
                Cruzamentos.Add(T + (Math.Floor(s1 / Volta) * Volta - S) / (s1 - S) * 40);
            S = s1; T += 40;
            var p = Ponto(S);
            return new AmostraGps(p.Lat, p.Lng, vel * 3.6, T);
        }
    }

    private static double V30(double s) => 30;

    private static bool AteALinha(CockpitOrchestrator orq, Carro c, Func<double, double> v)
    {
        var n = c.Cruzamentos.Count;
        while (c.Cruzamentos.Count == n) orq.IngestGps(c.Passo(v));
        double? tempo = c.Cruzamentos.Count >= 2 ? c.Cruzamentos[^1] - c.Cruzamentos[^2] : null;
        return orq.FecharVolta(tempo);
    }

    private static void AteS(CockpitOrchestrator orq, Carro c, Func<double, double> v, double s)
    {
        while (c.NaVolta < s) orq.IngestGps(c.Passo(v));
    }

    // Traço sintético de uma volta (sem maestro): velocidade por metro, 1 ponto a cada 40 ms.
    // escalaM: quanto do caminho andado entra nos metros do traço (1 = tudo; < 1 simula um atalho medido pelo GPS).
    private static List<PontoTraco> Traco(Func<double, double> v, double raioDesvio = 0, Func<double, double>? escalaM = null)
    {
        var pts = new List<PontoTraco>();
        double s = 0, ms = 0, m = 0;
        while (true)
        {
            var p = Ponto(s, R + raioDesvio);
            pts.Add(new PontoTraco(p.Lat, p.Lng, ms, m));
            var s1 = s + v(s) * 0.040;
            if (s1 >= Volta)
            {
                var f = (Volta - s) / (s1 - s);
                var fim = Ponto(Volta, R + raioDesvio);
                pts.Add(new PontoTraco(fim.Lat, fim.Lng, ms + 40 * f, m + (Volta - s) * (escalaM?.Invoke(s) ?? 1)));
                return pts;
            }
            m += (s1 - s) * (escalaM?.Invoke(s) ?? 1);
            s = s1; ms += 40;
        }
    }

    // Tempo exato (ms) de a até b a velocidade v constante por faixa.
    private static double Ms(double metros, double vel) => metros / vel * 1000;

    // O gerador anda em passos de 40 ms e só troca de velocidade no passo seguinte à marca: cada troca erra até
    // 40 ms × |1 − v_antes/v_depois| (≤ 12,3 ms entre 25 e 36 m/s). A fórmula física confere com essa folga;
    // a conta exata da ideal confere com as fatias medidas de cada volta (MelhoresFatias).
    private const double FolgaPorTrocaMs = 13;

    private static double MelhoresFatias(params List<PontoTraco>[] voltas)
        => voltas.Select(v => VoltaIdeal.Fatiar(v, Curvas)!).SelectMany(f => f).GroupBy(f => f.Id).Sum(g => g.Min(f => f.TempoMs));

    // ── VI_01: fatias somam a volta ──────────────────────────────────

    [Fact]
    public void VI_01_Fatia_nas_entradas_das_curvas_e_as_fatias_somam_a_volta()
    {
        var t = Traco(V30);
        var fatias = VoltaIdeal.Fatiar(t, Curvas);
        Assert.NotNull(fatias);
        Assert.Equal(new[] { VoltaIdeal.Largada, "c1", "c2", "c3" }, fatias!.Select(f => f.Id));
        Assert.Equal(t[^1].Ms, fatias.Sum(f => f.TempoMs), 3);
        Assert.Equal(Ms(300, 30), fatias[0].TempoMs, 0);
        Assert.Equal(Ms(600, 30), fatias[1].TempoMs, 0);
        Assert.Equal(Ms(600, 30), fatias[2].TempoMs, 0);
        Assert.Equal(Ms(Volta - 1500, 30), fatias[3].TempoMs, 0);
        Assert.Equal(Volta, fatias.Sum(f => f.DistanciaM), 0);
        Assert.All(fatias, f => { Assert.Equal(0, f.Pontos[0].Ms); Assert.Equal(f.TempoMs, f.Pontos[^1].Ms, 3); });
    }

    // ── VI_02: duas voltas, cada uma boa num trecho ──────────────────

    [Fact]
    public void VI_02_Ideal_junta_o_melhor_trecho_de_cada_volta_e_soma_os_melhores()
    {
        var ideal = new VoltaIdeal(Curvas);
        // Volta A: rápida (36) na c1, lenta (25) na c3. Volta B: o contrário.
        Func<double, double> a = s => s >= 300 && s < 900 ? 36 : s >= 1500 ? 25 : 30;
        Func<double, double> b = s => s >= 300 && s < 900 ? 25 : s >= 1500 ? 36 : 30;
        var ta = Traco(a); var tb = Traco(b);
        Assert.True(ideal.AplicarVolta(ta[^1].Ms, ta, null));
        Assert.False(ideal.Completa && ideal.TempoMs < ta[^1].Ms);   // só uma volta: ideal = ela
        Assert.True(ideal.AplicarVolta(tb[^1].Ms, tb, null));        // c3 dela é melhor

        var esperado = MelhoresFatias(ta, tb);
        var fisico = Ms(300, 30) + Ms(600, 36) + Ms(600, 30) + Ms(Volta - 1500, 36);
        Assert.True(ideal.Completa);
        Assert.Equal(esperado, ideal.TempoMs!.Value, 3);
        Assert.InRange(esperado, fisico - 3 * FolgaPorTrocaMs, fisico + 3 * FolgaPorTrocaMs);
        Assert.True(ideal.TempoMs < ta[^1].Ms && ideal.TempoMs < tb[^1].Ms);
        Assert.Equal(VoltaIdeal.Fatiar(ta, Curvas)![1].TempoMs, ideal.Obter("c1")!.TempoMs, 3);   // da volta A
        Assert.Equal(VoltaIdeal.Fatiar(tb, Curvas)![3].TempoMs, ideal.Obter("c3")!.TempoMs, 3);   // da volta B
        Assert.InRange(ideal.Obter("c1")!.TempoMs, Ms(600, 36) - 2 * FolgaPorTrocaMs, Ms(600, 36) + 2 * FolgaPorTrocaMs);

        var traco = ideal.Traco;
        Assert.NotNull(traco);
        Assert.True(DeltaAoVivo.TracoValido(traco!.Pontos, traco.TempoMs));
        Assert.Equal(esperado, traco.TempoMs, 3);
        Assert.Equal(Volta, traco.Pontos[^1].M, 0);

        // Volta pior em tudo não muda nada.
        var lenta = Traco(s => 28);
        Assert.False(ideal.AplicarVolta(lenta[^1].Ms, lenta, null));
        Assert.Equal(esperado, ideal.TempoMs!.Value, 3);
    }

    // ── VI_03: a ideal segue montada (curvas e luzes), mas o cartão compara com a MELHOR VOLTA REAL ──
    // Flávio 2026-12-06: «na tela do monitor do cockpit o delta daquela volta com a melhor volta histórica».
    // Até 06/12 o cartão usava a ideal (04/11); este teste é o que distingue as duas réguas.

    [Fact]
    public void VI_03_Ideal_segue_montada_mas_o_cartao_compara_com_a_melhor_volta_real()
    {
        var c = new CockpitState();
        var orq = new CockpitOrchestrator(c, Curvas);
        var carro = new Carro();
        Func<double, double> a = s => s >= 300 && s < 900 ? 36 : s >= 1500 ? 25 : 30;
        Func<double, double> b = s => s >= 300 && s < 900 ? 25 : s >= 1500 ? 36 : 30;
        Assert.False(AteALinha(orq, carro, V30));          // saída do box
        Assert.True(AteALinha(orq, carro, a));             // volta A vira a melhor
        Assert.True(orq.VoltaIdealMudou);
        var tA = carro.Cruzamentos[^1] - carro.Cruzamentos[^2];
        AteALinha(orq, carro, b);                          // volta B: entra a c3 dela na ideal
        Assert.True(orq.VoltaIdealMudou);

        // A ideal continua montada e é a referência das CURVAS (2 números e luzes de freio).
        var esperado = Ms(300, 30) + Ms(600, 36) + Ms(600, 30) + Ms(Volta - 1500, 36);
        Assert.True(orq.ReferenciaEhIdeal);
        Assert.Equal(orq.VoltaIdeal!.TempoMs!.Value, orq.TempoReferenciaMs!.Value, 3);
        Assert.InRange(orq.TempoReferenciaMs!.Value, esperado - 3 * FolgaPorTrocaMs, esperado + 3 * FolgaPorTrocaMs);
        // O CARTÃO: a melhor volta real (A), nunca a ideal.
        Assert.Equal(tA, orq.MelhorVolta.TempoMs);
        Assert.Equal(tA, orq.TempoMelhorVoltaMs);
        Assert.True(orq.TempoMelhorVoltaMs > orq.TempoReferenciaMs);

        // Volta no ritmo da ideal (36 na c1 e na c3): igual à A até a c3 → cartão perto de zero, verde.
        Func<double, double> idealV = s => s >= 300 && s < 900 ? 36 : s >= 1500 ? 36 : 30;
        AteS(orq, carro, idealV, 1200);
        var d = c.Get().DeltaVolta;
        Assert.NotNull(d.Centesimos);
        Assert.InRange(d.Centesimos!.Value, 0, 3);
        // Na c3 a volta A fazia 25 m/s; esta faz 36: contra a melhor volta REAL o cartão mostra o ganho (~3,7 s aos
        // 1.800 m). Contra a ideal (régua antiga) ficaria perto de zero — é aqui que as duas réguas se separam.
        AteS(orq, carro, idealV, 1800);
        d = c.Get().DeltaVolta;
        Assert.Equal(Tone.Bom, d.Tom);
        Assert.InRange(d.Centesimos!.Value, 330, 400);
        // Na linha: tempo desta volta × o da melhor volta real (verde, ~ (385/25 − 385/36) s = 4,7 s).
        Assert.True(AteALinha(orq, carro, idealV));        // e esta volta vira a nova melhor
        d = c.Get().DeltaVolta;
        Assert.Equal(Tone.Bom, d.Tom);
        Assert.InRange(d.Centesimos!.Value, 440, 480);
    }

    // ── VI_04: freada/saída da curva = as da volta que venceu o trecho ──

    [Fact]
    public void VI_04_Curva_da_ideal_vem_da_volta_que_venceu_aquele_trecho()
    {
        var ideal = new VoltaIdeal(Curvas);
        Func<double, double> a = s => s >= 300 && s < 900 ? 36 : 30;
        Func<double, double> b = s => s >= 900 && s < 1500 ? 36 : 28;
        var curvasA = new Dictionary<string, ReferenciaCurva>
        { ["c1"] = new(80, 110, 20000), ["c2"] = new(70, 100, 40000), ["c3"] = new(60, 90, 55000) };
        var curvasB = new Dictionary<string, ReferenciaCurva>
        { ["c1"] = new(81, 101, 20000), ["c2"] = new(72, 120, 40000), ["c3"] = new(61, 91, 55000) };
        ideal.AplicarVolta(Traco(a)[^1].Ms, Traco(a), curvasA);
        ideal.AplicarVolta(Traco(b)[^1].Ms, Traco(b), curvasB);
        Assert.Equal(new ReferenciaCurva(80, 110), ideal.Obter("c1")!.Curva);   // c1 da A (tempo de volta tirado)
        Assert.Equal(new ReferenciaCurva(72, 120), ideal.Obter("c2")!.Curva);   // c2 da B
        Assert.Equal(new ReferenciaCurva(60, 90), ideal.Obter("c3")!.Curva);    // c3 da A (B foi mais lenta lá)
        Assert.Null(ideal.Obter(VoltaIdeal.Largada)!.Curva);
        Assert.Equal(3, ideal.Curvas.Count);
    }

    // ── VI_05: volta que não serve não entra ─────────────────────────

    [Fact]
    public void VI_05_Volta_que_nao_serve_nunca_entra_na_ideal()
    {
        var ideal = new VoltaIdeal(Curvas);
        var boa = Traco(V30);
        Assert.True(ideal.AplicarVolta(boa[^1].Ms, boa, null));
        var antes = ideal.TempoMs;

        // Passou por fora das linhas de entrada (desvio de 50 m: a barra tem ±20 m e o detector aceita até ±40 m
        // do centro dela, de propósito) — curva não cruzada.
        var fora = Traco(s => 40, raioDesvio: 50);
        Assert.Null(VoltaIdeal.Fatiar(fora, Curvas));
        Assert.False(ideal.AplicarVolta(fora[^1].Ms, fora, null));

        // Buraco de GPS de 4 s no meio: traço inválido.
        var buraco = Traco(s => 40);
        var i = buraco.Count / 2;
        buraco = buraco.Take(i).Concat(buraco.Skip(i + 100)).ToList();
        Assert.False(ideal.AplicarVolta(buraco[^1].Ms, buraco, null));

        // Atalho: na c1 o caminho medido encolhe para 60% (GPS pulou / cortou) e o tempo cai — mais rápida, mas não vale.
        var atalho = Traco(s => s >= 300 && s < 900 ? 36 : 30, escalaM: s => s >= 300 && s < 900 ? 0.6 : 1);
        Assert.Equal(360, VoltaIdeal.Fatiar(atalho, Curvas)![1].DistanciaM, 0);
        // A c1 do atalho não entra; as outras fatias da mesma volta são limpas e podem entrar (a c2 começa embalada
        // a 36 m/s e sai alguns ms melhor — é melhora de verdade).
        ideal.AplicarVolta(atalho[^1].Ms, atalho, null);
        Assert.Equal(Ms(600, 30), ideal.Obter("c1")!.TempoMs, 0);
        Assert.Equal(600, ideal.Obter("c1")!.DistanciaM, 0);
        Assert.True(ideal.TempoMs <= antes);
        Assert.InRange(ideal.TempoMs!.Value, antes!.Value - 2 * FolgaPorTrocaMs, antes.Value);   // nada do ganho da c1 (~6,7 s)
    }

    // ── VI_06: gravação ──────────────────────────────────────────────

    [Fact]
    public void VI_06_Gravacao_ida_e_volta_corrompido_outra_pista_e_replay()
    {
        var dir = Path.Combine(Path.GetTempPath(), "p1fast-vi06-" + Guid.NewGuid().ToString("N"));
        try
        {
            var ideal = new VoltaIdeal(Curvas);
            var t = Traco(s => s >= 300 && s < 900 ? 36 : 30);
            ideal.AplicarVolta(t[^1].Ms, t, new Dictionary<string, ReferenciaCurva> { ["c1"] = new(80, 110, 1) });
            var store = new FileVoltaIdealStore(dir);
            store.Salvar("bubi", ideal.Exportar()!);

            var lida = new VoltaIdeal(Curvas);
            Assert.True(lida.Semear(store.Carregar("bubi")));
            Assert.Equal(ideal.TempoMs!.Value, lida.TempoMs!.Value, 0);
            Assert.Equal(new ReferenciaCurva(80, 110), lida.Obter("c1")!.Curva);
            Assert.Null(lida.Obter("c2")!.Curva);
            Assert.NotNull(lida.Traco);

            // Outro desenho de pista (curva c9 que não existe aqui): recusa inteiro.
            var outra = new VoltaIdeal(new[] { Curva("c1", 300), Curva("c9", 900), Curva("c3", 1500) });
            Assert.False(outra.Semear(store.Carregar("bubi")));
            Assert.Null(outra.TempoMs);

            // Arquivo corrompido = sem ideal, sem exceção.
            File.WriteAllText(store.Caminho("bubi"), "{ isto não é json");
            Assert.Null(store.Carregar("bubi"));
            Assert.Null(store.Carregar("nunca-gravado"));

            // Replay: não lê nem grava.
            var mem = new MemoriaVoltaIdealStore();
            mem.Salvar("bubi", ideal.Exportar()!);
            Assert.Null(mem.Carregar("bubi"));
        }
        finally { try { Directory.Delete(dir, true); } catch { } }
    }

    // ── VI_07: ideal mais lenta que melhor volta antiga (sem traço) não vira referência ──

    [Fact]
    public void VI_07_Ideal_mais_lenta_que_a_melhor_volta_gravada_nao_vira_referencia()
    {
        var c = new CockpitState();
        var orq = new CockpitOrchestrator(c, Curvas);
        // Melhor volta antiga de 50 s, sem traço (gravada antes do cartão do delta).
        orq.SemearMelhorVolta(50_000, new Dictionary<string, ReferenciaCurva> { ["c1"] = new(80, 110) });
        Assert.False(orq.SemearVoltaIdeal(null));
        var carro = new Carro();
        AteALinha(orq, carro, V30);
        AteALinha(orq, carro, V30);                         // volta de ~62,8 s: monta uma ideal de 62,8 s
        Assert.True(orq.VoltaIdeal!.Completa);
        Assert.False(orq.ReferenciaEhIdeal);
        Assert.Equal(50_000, orq.TempoReferenciaMs);
    }

    // ── VI_08: ao abrir, a melhor volta gravada com traço já monta a ideal ──

    [Fact]
    public void VI_08_Melhor_volta_com_traco_monta_a_ideal_ao_abrir()
    {
        var t = Traco(V30);
        var traco = new TracoVolta(t[^1].Ms, t);
        var c = new CockpitState();
        var orq = new CockpitOrchestrator(c, Curvas);
        orq.SemearMelhorVolta(traco.TempoMs, new Dictionary<string, ReferenciaCurva> { ["c1"] = new(80, 110) }, traco);
        Assert.True(orq.SemearVoltaIdeal(null));            // nada gravado: a melhor volta vira a ideal → grava
        Assert.True(orq.ReferenciaEhIdeal);
        Assert.Equal(traco.TempoMs, orq.TempoReferenciaMs!.Value, 0);
        Assert.False(orq.SemearVoltaIdeal(orq.VoltaIdeal!.Exportar()));   // já gravada: nada a gravar
        // Sem trechos (pista desconhecida) não há ideal.
        var sem = new CockpitOrchestrator(new CockpitState());
        Assert.Null(sem.VoltaIdeal);
        Assert.False(sem.SemearVoltaIdeal(null));
        Assert.Null(sem.TempoReferenciaMs);
    }

    // ── VI_09: melhor volta SEM traço + ideal pronta → o cartão NÃO usa a ideal (auditoria 2026-12-06) ──
    // A melhor volta real é a régua do cartão (Flávio 2026-12-06). Sem o traço dela, o número contínuo só existe pela
    // régua provisória (volta da sessão esticada para o tempo da melhor), que nasce no fechamento da 1ª volta. Até a régua
    // de 06/12, a ideal cobria esse buraco desde a largada — este teste prova que ela não volta para o cartão.

    [Fact]
    public void VI_09_Melhor_volta_sem_traco_e_ideal_pronta_o_cartao_espera_a_regua_provisoria()
    {
        var ideal31 = new VoltaIdeal(Curvas);
        var t31 = Traco(s => 31);
        Assert.True(ideal31.AplicarVolta(t31[^1].Ms, t31, null));          // ideal gravada de ~60,8 s
        var c = new CockpitState();
        var orq = new CockpitOrchestrator(c, Curvas);
        orq.SemearMelhorVolta(62_000, new Dictionary<string, ReferenciaCurva> { ["c1"] = new(80, 110) });   // sem traço
        orq.SemearVoltaIdeal(ideal31.Exportar());
        Assert.True(orq.ReferenciaEhIdeal);                                 // a ideal (60,8 s) é a das curvas
        Assert.Equal(62_000, orq.TempoMelhorVoltaMs);
        Assert.Null(orq.TracoMelhorVolta);

        var carro = new Carro();
        Assert.False(AteALinha(orq, carro, V30));                           // saída do box: a volta começa
        AteS(orq, carro, V30, 1200);
        // 1ª volta: sem traço da melhor e sem provisória ainda → nenhum número contínuo (contra a ideal seria ~1,29 s).
        Assert.Null(c.Get().DeltaVolta.Centesimos);

        Assert.False(AteALinha(orq, carro, V30));                           // ~62,8 s: mais lenta que 62,0 → não vira a melhor
        var d = c.Get().DeltaVolta;
        Assert.Equal(Tone.Erro, d.Tom);
        Assert.InRange(d.Centesimos!.Value, 75, 92);                        // tempo da volta × a melhor real (62,0 s)
        Assert.NotNull(orq.ReguaProvisoriaMs);                              // nasceu a régua provisória

        AteS(orq, carro, V30, 1200);
        d = c.Get().DeltaVolta;
        Assert.Equal(Tone.Erro, d.Tom);
        Assert.InRange(d.Centesimos!.Value, 45, 62);                        // 40 s × 40·(62/62,83) s ≈ 0,53 s
    }

    // ── VI_10: o maestro entrega o DELTA DO TRECHO do monitor central (Flávio 2026-12-06, painel 1210 = 1A, 2A 2 s) ──

    [Fact]
    public void VI_10_Maestro_entrega_o_delta_do_trecho_separado_do_da_volta_e_a_linha_fecha_o_ultimo_trecho()
    {
        var c = new CockpitState();
        var orq = new CockpitOrchestrator(c, Curvas);
        var carro = new Carro();
        Assert.False(AteALinha(orq, carro, V30));          // saída do box
        Assert.True(AteALinha(orq, carro, V30));           // volta a 30 m/s: melhor volta e melhor passagem de cada trecho
        // Volta com a LARGADA lenta (25) e a c1 rápida (36): no meio da c1 a volta perde e o trecho ganha.
        Func<double, double> v = s => s < 300 ? 25 : s < 900 ? 36 : s >= 1500 ? 36 : 30;
        AteS(orq, carro, v, 600);
        var trecho = c.Get().DeltaTrecho;
        var volta = c.Get().DeltaVolta;
        Assert.Equal(Tone.Bom, trecho.Tom);
        Assert.InRange(trecho.Centesimos!.Value, 160, 173);                 // c1: 300/30 − 300/36 = 1,67 s
        Assert.Equal(Tone.Erro, volta.Tom);                                  // volta: +2,00 − 1,67 = 0,33 s
        Assert.InRange(volta.Centesimos!.Value, 28, 38);
        // A linha fecha a c3 (36 contra 30): o resultado do trecho fica parado logo depois dela.
        AteALinha(orq, carro, v);
        orq.IngestGps(carro.Passo(V30));
        var esperado = (int)Math.Round((Ms(Volta - 1500, 30) - Ms(Volta - 1500, 36)) / 10);
        Assert.Equal(Tone.Bom, c.Get().DeltaTrecho.Tom);
        Assert.InRange(c.Get().DeltaTrecho.Centesimos!.Value, esperado - 4, esperado + 4);
        // Passados os 2 s, o número anda na LARGADA (mesmo ritmo da melhor passagem dela): ~00.
        for (var k = 0; k < 70; k++) orq.IngestGps(carro.Passo(V30));
        Assert.InRange(c.Get().DeltaTrecho.Centesimos!.Value, 0, 3);
    }

    // ── VI_11: a LARGADA compara com a melhor largada de TODAS as voltas, inclusive a que acabou de fechar ──
    // Achado da prova ponta a ponta com a sessão real de Brasília (21/06, 06/12 12h55): a linha começava a LARGADA ANTES de a
    // volta fechada entrar na ideal — a volta 2 ficou em branco na largada e a volta 3 mostrou 20,52 s «mais rápido» contra
    // a largada da volta 1, quando a melhor era a da volta 2.

    [Fact]
    public void VI_11_Largada_compara_com_a_melhor_largada_incluindo_a_volta_que_acabou_de_fechar()
    {
        var c = new CockpitState();
        var orq = new CockpitOrchestrator(c, Curvas);
        var carro = new Carro();
        Func<double, double> largadaRapida = s => s < 300 ? 36 : 30;
        Assert.False(AteALinha(orq, carro, V30));          // saída do box
        Assert.True(AteALinha(orq, carro, V30));           // volta A a 30 m/s: a 1ª da ideal
        // Volta B, largada a 36: já compara com a largada da volta A (antes: em branco).
        AteS(orq, carro, largadaRapida, 200);
        var b = c.Get().DeltaTrecho;
        Assert.Equal(Tone.Bom, b.Tom);
        Assert.InRange(b.Centesimos!.Value, 105, 117);                       // 200/30 − 200/36 = 1,11 s
        Assert.True(AteALinha(orq, carro, largadaRapida)); // volta B fecha mais rápida: a largada dela vira a melhor
        // Volta C, mesma largada a 36: contra a largada da volta B = ~00 (antes: 1,11 s contra a da volta A).
        AteS(orq, carro, largadaRapida, 200);
        Assert.InRange(c.Get().DeltaTrecho.Centesimos!.Value, 0, 3);
    }
}
