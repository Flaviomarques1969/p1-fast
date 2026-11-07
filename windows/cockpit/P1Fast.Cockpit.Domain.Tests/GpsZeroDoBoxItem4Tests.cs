// CATRACA do item 4 da fila da arquitetura (06/11/2026), parte B — «zerar no box em toda saída»:
// o zero aprendido numa parada é guardado (ZeroFechado + ZeroDoBoxStore) e, com o programa reaberto, um zero guardado
// de até 12 h vale desde o 1º ponto (AceleracaoCarro.Herdar). Cada regra tem um controle que TEM de dar o oposto.
// Consertos do revisor (06/11, Z13–Z20): a herança espera o 1º fix com HORA DO GPS e a idade é medida nela (o relógio do
// Windows pulou 5 dias entre boots em 05/11); só se GUARDA zero que fecha dentro do autódromo (PistaBrasilia.NoAutodromo)
// num fix com hora do GPS (ZeroDoBoxAoVivo); o arquivo sem X, Y ou TGpsMs não vale.

using P1Fast.Cockpit.Domain;
using Xunit;

namespace P1Fast.Cockpit.Domain.Tests;

public class GpsZeroDoBoxItem4Tests
{
    private const double Lat = -15.77, Lon = -47.90;   // dentro da caixa de Brasília
    // Zero medido na parada das 11:33 de 31/10 (PLANO da gestão, item 4 F1).
    private const double Zx = -0.504, Zy = 0.061, Zz = -0.86;
    private const long Agora = 1_761_924_000_000;       // 31/10/2026 ~13h30 (Brasília), hora do GPS
    private const long Hora = 3_600_000;
    // Paradas REAIS de 31/10 (meio de cada parada nas gravações, .claude-exec/voltas-bubi-20261031/fonte):
    private const double ParadaLat = -15.7729071, ParadaLon = -47.8998055;     // 11h19, a 41 m da linha de chegada
    private const double ParadaTardeLat = -15.774166, ParadaTardeLon = -47.8966875;   // tarde, a 402 m
    private const double LongeLat = -15.7796655, LongeLon = -47.8959235;     // ponto da pista mais longe da linha (894 m)
    private const double ForaLat = -15.80, ForaLon = -47.90;                 // ~3 km ao sul: dentro do DF, fora do autódromo

    private static void Parar(AceleracaoCarro a, int n, double gx = Zx, double gy = Zy, double? gz = Zz)
    {
        for (int i = 0; i < n; i++) a.Ler(0, gx, gy, gz);
    }

    [Fact]
    public void Z1_zero_guardado_de_2h_vale_desde_o_1o_ponto()
    {
        var a = new AceleracaoCarro();
        Assert.True(a.Herdar(new ZeroDoBox(Zx, Zy, Zz), Agora - 2 * Hora, Agora));
        Assert.True(a.ZeroOk);
        Assert.True(a.ZeroHerdado);
        // 1º ponto já andando a 131 km/h (31/10 à tarde): sai zerado e marcado zeroOk
        var g = a.Converter(Zx + 0.30, Zy - 0.20, Zz + 0.05)!.Value;
        Assert.True(g.ZeroOk);
        Assert.Equal(0.30, g.Long, 6);
        Assert.Equal(0.20, g.Lat, 6);
        Assert.Equal(0.05, g.Vert!.Value, 6);
    }

    [Fact]
    public void Z2_controle_sem_heranca_o_1o_ponto_sai_sem_zero()
    {
        var a = new AceleracaoCarro();
        var g = a.Converter(Zx + 0.30, Zy - 0.20)!.Value;
        Assert.False(g.ZeroOk);
        Assert.Equal(Zx + 0.30, g.Long, 6);   // orientado, NÃO descontado
    }

    [Theory]
    [InlineData(13.0, false)]   // passou de 12 h → não herda
    [InlineData(11.9, true)]
    [InlineData(-0.5, false)]   // 30 min «no futuro» → não herda (relógio trocado)
    [InlineData(-0.1, true)]    // 6 min no futuro → herda (folga de 10 min)
    public void Z3_idade_do_zero_guardado(double idadeHoras, bool herda)
    {
        var a = new AceleracaoCarro();
        Assert.Equal(herda, a.Herdar(new ZeroDoBox(Zx, Zy, Zz), Agora - (long)(idadeHoras * Hora), Agora));
        Assert.Equal(herda, a.ZeroOk);
        Assert.Equal(herda, a.ZeroHerdado);
    }

    [Fact]
    public void Z4_herdar_so_compara_as_duas_horas_e_sem_gz_vale_a_gravidade_nominal()
    {
        // Herdar mede a idade só pelas duas horas que recebe (quem passa as do GPS é o ZeroDoBoxAoVivo, Z13–Z14).
        long outroDia = Agora - 5 * 24 * Hora;
        var a = new AceleracaoCarro();
        Assert.True(a.Herdar(new ZeroDoBox(Zx, Zy, null), outroDia - 2 * Hora, outroDia));
        Assert.Equal(AceleracaoCarro.GravidadeNominal, a.ZeroZ, 9);   // sem gz guardado: gravidade nominal
    }

    [Theory]
    [InlineData(double.NaN, 0.0)]
    [InlineData(0.0, double.PositiveInfinity)]
    [InlineData(2.5, 0.0)]
    public void Z5_controle_zero_absurdo_no_arquivo_nao_herda(double x, double y)
    {
        var a = new AceleracaoCarro();
        Assert.False(a.Herdar(new ZeroDoBox(x, y, null), Agora - Hora, Agora));
        Assert.False(a.ZeroOk);
    }

    [Fact]
    public void Z6_zero_desta_execucao_nao_e_trocado_pelo_guardado()
    {
        var a = new AceleracaoCarro();
        Parar(a, AceleracaoCarro.LeiturasMinZero, gx: -0.40, gy: 0.02);
        Assert.False(a.Herdar(new ZeroDoBox(Zx, Zy, Zz), Agora - Hora, Agora));
        Assert.Equal(-0.40, a.ZeroX, 6);
        Assert.False(a.ZeroHerdado);
    }

    [Fact]
    public void Z7_primeira_parada_de_1s_substitui_o_herdado()
    {
        var a = new AceleracaoCarro();
        a.Herdar(new ZeroDoBox(Zx, Zy, Zz), Agora - Hora, Agora);
        Parar(a, AceleracaoCarro.LeiturasMinZero - 1, gx: -0.49, gy: 0.05);
        Assert.True(a.ZeroHerdado);                     // 24 leituras ainda não valem
        Assert.Equal(Zx, a.ZeroX, 6);
        a.Ler(0, -0.49, 0.05, Zz);
        Assert.False(a.ZeroHerdado);
        Assert.Equal(-0.49, a.ZeroX, 6);
        Assert.Equal(0.05, a.ZeroY, 6);
    }

    [Fact]
    public void Z8_zero_fechado_avisa_na_validacao_e_no_fim_da_parada_uma_vez_cada()
    {
        var a = new AceleracaoCarro();
        var avisos = new List<ZeroDoBox>();
        a.ZeroFechado += z => avisos.Add(z);
        Parar(a, AceleracaoCarro.LeiturasMinZero - 1);
        Assert.Empty(avisos);                           // controle: menos de 1 s parado não avisa
        Parar(a, 1);
        Assert.Single(avisos);                          // validou
        Parar(a, 60, gx: Zx + 0.01);                    // segue parado: não avisa a cada leitura
        Assert.Single(avisos);
        a.Ler(40, 0.3, 0.0, Zz);                        // andou: fim da parada → média final
        Assert.Equal(2, avisos.Count);
        Assert.Equal(a.ZeroX, avisos[1].X, 9);
        Assert.NotEqual(avisos[0].X, avisos[1].X);
        Assert.Equal(a.ZeroZ, avisos[1].Z!.Value, 9);
        a.Ler(60, 0.3, 0.0, Zz);                        // andando: nada novo
        Assert.Equal(2, avisos.Count);
        // controle: parada curta (10 leituras) depois de andar → não avisa
        Parar(a, 10); a.Ler(40, 0.3, 0.0);
        Assert.Equal(2, avisos.Count);
    }

    [Fact]
    public void Z9_parada_sem_gz_avisa_Z_nulo()
    {
        var a = new AceleracaoCarro();
        ZeroDoBox? ultimo = null;
        a.ZeroFechado += z => ultimo = z;
        for (int i = 0; i < AceleracaoCarro.LeiturasMinZero; i++) a.Ler(0, Zx, Zy);
        Assert.NotNull(ultimo);
        Assert.Null(ultimo!.Value.Z);
    }

    [Fact]
    public void Z10_quem_ouve_e_falha_nao_derruba_a_leitura()
    {
        var a = new AceleracaoCarro();
        a.ZeroFechado += _ => throw new IOException("disco cheio");
        Parar(a, AceleracaoCarro.LeiturasMinZero);
        Assert.True(a.ZeroOk);
    }

    [Fact]
    public void Z11_filtro_ao_vivo_herdado_sai_com_zero_ok_no_1o_ponto_andando()
    {
        // Mesmo fluxo do OnLiveGps: Converter (para o disco e a nuvem) e depois Aceitar (cérebro, aprende).
        var f = new GpsFiltroAoVivo();
        f.Acel.Herdar(new ZeroDoBox(Zx, Zy, Zz), Agora - 2 * Hora, Agora);
        var g = f.Acel.Converter(Zx - 0.5, Zy, Zz)!.Value;
        Assert.True(g.ZeroOk);
        Assert.Equal(-0.5, g.Long, 6);
        var am = f.Aceitar(Lat, Lon, 3, 0.5, 1000, null, Zx - 0.5, Zy, Zz, kmhAparelho: 131);
        Assert.NotNull(am);
        Assert.True(am!.ZeroOk);
        // controle: filtro novo sem herança → o mesmo ponto sai sem zero
        var f2 = new GpsFiltroAoVivo();
        Assert.False(f2.Acel.Converter(Zx - 0.5, Zy, Zz)!.Value.ZeroOk);
        Assert.False(f2.Aceitar(Lat, Lon, 3, 0.5, 1000, null, Zx - 0.5, Zy, Zz, kmhAparelho: 131)!.ZeroOk);
    }

    [Fact]
    public void Z12_arquivo_ida_e_volta_atomico_e_tolerante()
    {
        var dir = Path.Combine(Path.GetTempPath(), "p1fast-zero-" + Guid.NewGuid().ToString("N"));
        try
        {
            var st = new ZeroDoBoxStore(dir);
            Assert.Null(st.Carregar());                                   // ausente → null
            st.Salvar(new ZeroDoBox(Zx, Zy, Zz), Agora);
            var g = st.Carregar()!;
            Assert.Equal(Zx, g.X, 9); Assert.Equal(Zy, g.Y, 9); Assert.Equal(Zz, g.Z!.Value, 9);
            Assert.Equal(Agora, g.TGpsMs);
            Assert.False(File.Exists(st.Caminho + ".tmp"));             // não sobra meio arquivo
            st.Salvar(new ZeroDoBox(-0.49, 0.05, null), Agora + Hora);    // reescreve por cima
            Assert.Equal(-0.49, st.Carregar()!.X, 9);
            Assert.Null(st.Carregar()!.Z);
            File.WriteAllText(st.Caminho, "{ quebrado");                  // ilegível → null
            Assert.Null(st.Carregar());
            File.WriteAllText(st.Caminho, "{\"X\":-0.5,\"Y\":0.06}");     // sem hora → null (não herda «de sempre»)
            Assert.Null(st.Carregar());
        }
        finally { try { Directory.Delete(dir, true); } catch { } }
    }

    [Theory]
    [InlineData("{\"X\":-0.5,\"Y\":0.06,\"TGpsMs\":1761924000000}", true)]                 // controle: completo vale (Z é opcional)
    [InlineData("{\"Y\":0.06,\"TGpsMs\":1761924000000}", false)]                           // sem X: antes virava zero (0, …) herdado
    [InlineData("{\"X\":-0.5,\"TGpsMs\":1761924000000}", false)]                           // sem Y
    [InlineData("{\"X\":-0.5,\"Y\":0.06,\"TGpsMs\":0}", false)]                            // hora zerada
    [InlineData("{\"X\":-0.5,\"Y\":0.06,\"TNotebookMs\":1761924000000}", false)]           // formato velho (hora do Windows)
    public void Z13_arquivo_exige_X_Y_e_hora_do_GPS(string json, bool vale)
    {
        var dir = Path.Combine(Path.GetTempPath(), "p1fast-zero-" + Guid.NewGuid().ToString("N"));
        try
        {
            var st = new ZeroDoBoxStore(dir);
            File.WriteAllText(st.Caminho, json);
            Assert.Equal(vale, st.Carregar() is not null);
        }
        finally { try { Directory.Delete(dir, true); } catch { } }
    }

    private static ZeroDoBoxGuardado Guardado(long tGpsMs) => new() { X = Zx, Y = Zy, Z = Zz, TGpsMs = tGpsMs };

    [Fact]
    public void Z14_heranca_espera_o_1o_fix_com_hora_do_GPS_e_vale_nele()
    {
        var f = new GpsFiltroAoVivo();
        var zb = new ZeroDoBoxAoVivo(f.Acel, Guardado(Agora - 2 * Hora));
        Assert.True(zb.HerancaPendente);
        // fix sem hora do GPS (aparelho ainda sem data): não herda — a idade não dá para medir
        Assert.False(zb.Fix(ParadaLat, ParadaLon, Agora - 5 * 24 * Hora, horaGps: false));
        Assert.False(f.Acel.ZeroOk);
        Assert.True(zb.HerancaPendente);
        Assert.False(f.Acel.Converter(Zx - 0.5, Zy, Zz)!.Value.ZeroOk);
        // 1º fix com hora do GPS: herda NELE, antes do Converter → este ponto já sai zerado
        Assert.True(zb.Fix(ParadaLat, ParadaLon, Agora, horaGps: true));
        Assert.False(zb.HerancaPendente);
        var g = f.Acel.Converter(Zx - 0.5, Zy, Zz)!.Value;
        Assert.True(g.ZeroOk);
        Assert.Equal(-0.5, g.Long, 6);
        Assert.True(f.Acel.ZeroHerdado);
    }

    [Theory]
    [InlineData(2.0, true)]
    [InlineData(11.9, true)]
    [InlineData(13.0, false)]
    [InlineData(124.0, false)]   // 05/11: relógio do Windows 5 d 4 h atrás num boot — pela hora do GPS a idade é a real
    public void Z15_idade_da_heranca_pela_hora_do_GPS(double idadeHoras, bool herda)
    {
        var f = new GpsFiltroAoVivo();
        var zb = new ZeroDoBoxAoVivo(f.Acel, Guardado(Agora - (long)(idadeHoras * Hora)));
        Assert.Equal(herda, zb.Fix(Lat, Lon, Agora, horaGps: true));
        Assert.Equal(herda, f.Acel.ZeroOk);
        Assert.False(zb.HerancaPendente);   // uma tentativa só
        Assert.False(zb.Fix(Lat, Lon, Agora + Hora, horaGps: true));
    }

    [Fact]
    public void Z16_sem_arquivo_nada_pendente_e_nada_herdado()
    {
        var f = new GpsFiltroAoVivo();
        var zb = new ZeroDoBoxAoVivo(f.Acel, null);
        Assert.False(zb.HerancaPendente);
        Assert.False(zb.Fix(Lat, Lon, Agora, horaGps: true));
        Assert.False(f.Acel.ZeroOk);
    }

    // Uma parada de 1 s + a saída, pela mesma ordem do OnLiveGps (Fix → Converter → Aceitar). Devolve os zeros a guardar.
    private static List<(ZeroDoBox Zero, long TMs)> PararEAndar(GpsFiltroAoVivo f, ZeroDoBoxAoVivo zb, double lat, double lon, bool horaGps)
    {
        var guardar = new List<(ZeroDoBox, long)>();
        zb.ZeroParaGuardar += (z, t) => guardar.Add((z, t));
        long t = Agora;
        for (int i = 0; i < AceleracaoCarro.LeiturasMinZero + 10; i++, t += 40)
        {
            zb.Fix(lat, lon, t, horaGps);
            f.Acel.Converter(Zx, Zy, Zz);
            f.Aceitar(lat, lon, 3, 0.5, t, null, Zx, Zy, Zz, kmhAparelho: 0);
        }
        zb.Fix(lat + 0.0001, lon, t, horaGps);   // andou ~11 m: fim da parada
        f.Aceitar(lat + 0.0001, lon, 3, 0.5, t, null, Zx + 0.2, Zy, Zz, kmhAparelho: 20);
        return guardar;
    }

    [Fact]
    public void Z17_zero_que_fecha_no_autodromo_com_hora_do_GPS_e_guardado_com_a_hora_do_fix()
    {
        var f = new GpsFiltroAoVivo();
        var zb = new ZeroDoBoxAoVivo(f.Acel, null);
        var g = PararEAndar(f, zb, ParadaLat, ParadaLon, horaGps: true);
        Assert.Equal(2, g.Count);                                                   // validação + fim da parada
        Assert.Equal(Agora + (AceleracaoCarro.LeiturasMinZero - 1) * 40, g[0].TMs);  // hora do GPS da 25ª leitura parada
        Assert.Equal(Zx, g[0].Zero.X, 6);
        Assert.True(f.Acel.ZeroOk);
    }

    [Fact]
    public void Z18_controle_zero_que_fecha_fora_do_autodromo_vale_na_memoria_mas_nao_e_guardado()
    {
        var f = new GpsFiltroAoVivo();
        var zb = new ZeroDoBoxAoVivo(f.Acel, null);
        Assert.Empty(PararEAndar(f, zb, ForaLat, ForaLon, horaGps: true));
        Assert.True(f.Acel.ZeroOk);    // o zero desta execução continua valendo (só não vira arquivo)
    }

    [Fact]
    public void Z19_controle_zero_que_fecha_sem_hora_do_GPS_nao_e_guardado()
    {
        var f = new GpsFiltroAoVivo();
        var zb = new ZeroDoBoxAoVivo(f.Acel, null);
        Assert.Empty(PararEAndar(f, zb, ParadaLat, ParadaLon, horaGps: false));
        Assert.True(f.Acel.ZeroOk);
    }

    [Theory]
    [InlineData(ParadaLat, ParadaLon, true)]                 // parada da 11h19 (41 m)
    [InlineData(-15.7723432, -47.8985375, true)]             // parada da 11h11 (176 m)
    [InlineData(ParadaTardeLat, ParadaTardeLon, true)]       // parada da tarde (402 m)
    [InlineData(LongeLat, LongeLon, true)]                   // o ponto da pista mais longe da linha (894 m)
    [InlineData(ForaLat, ForaLon, false)]                    // ~3 km: dentro da caixa do DF, fora do autódromo
    [InlineData(-15.7835, -47.8960, false)]                  // ~1,3 km da linha, já fora do raio
    [InlineData(double.NaN, ParadaLon, false)]
    public void Z20_PistaBrasilia_NoAutodromo_pelas_paradas_reais_de_31_10(double lat, double lon, bool dentro)
    {
        Assert.Equal(dentro, PistaBrasilia.NoAutodromo(lat, lon));
        Assert.True(GpsFiltroAoVivo.QualidadeOk(ForaLat, ForaLon, 3, 0.5));   // o «fora» é um fix bom do DF (o filtro aceitaria)
    }
}
