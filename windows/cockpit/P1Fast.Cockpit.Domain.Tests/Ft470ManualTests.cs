// Ft470ManualTests — catraca da leitura da FuelTech FT470 no notebook, escrita PELO MANUAL antes do dado real
// (pedido do Flávio, 26/11/2026 ~23h45: «vai desenvolvendo pelo manual, depois você só valida [...] depois a gente testa com o
// dado real» — testes no carro na segunda 07/12/2026).
//
// Fontes (baixadas do site da FuelTech em 26/11/2026; cópias em docs/hardware/refs/ e o resumo em docs/hardware/FT470_FTCAN_SPEC.md):
//  - Guia Técnico CAN FT700/FT470 v1.2 (13/10/2026, firmware da VCU 00.03.00.01):
//      cap. 6 — porta em FTCAN 2.0 = SEMPRE 1 Mbit/s, ID de 29 bits, sem CAN FD;
//      cap. 7 — «Dados em tempo real FTCAN 2.0»: rotação até 1000/s, marcha até 100/s; sem confirmação (ACK) a VCU para de
//               transmitir (3 falhas → pausa de 1,5 s) — o adaptador do notebook tem de abrir em modo NORMAL;
//      cap. 9 — «Broadcasts legados»: 9 quadros 0x600..0x608 com a identidade FT500/FT600 (padrão)/FT700, +0x4000 por unidade;
//               valores int16 Motorola, temperatura e TPS ×10 (ex.: 90,0 °C = 900 = 03 84; TPS 45,5 % = 455 = 01 C7).
//  - Protocolo FTCAN 2.0 R045 (idêntico ao de refs/ desde 09/10).
// E a gravação REAL de 31/10 (fixture da paridade do câmbio, 100 leituras/s) passada pela central «de mentira» que fala FTCAN
// como o manual manda: prova que o caminho FT470 → adaptador → leitor → conta da redução → moldura acende as MESMAS reduções,
// nas MESMAS cores, que a casa da TV — inclusive as acima de 8.000 rpm (a régua antiga de 8.000 as jogava fora).
using System.IO.Compression;
using System.Text;
using System.Text.Json;
using System.Text.RegularExpressions;
using Xunit;

namespace P1Fast.Cockpit.Domain.Tests;

public class Ft470ManualTests
{
    // ── auxiliares ────────────────────────────────────────────────────────────────────────────────────────────────────────────
    private static byte[] Be(params int[] vals)
    {
        var b = new byte[vals.Length * 2];
        for (int i = 0; i < vals.Length; i++) { b[i * 2] = (byte)((vals[i] >> 8) & 0xFF); b[i * 2 + 1] = (byte)(vals[i] & 0xFF); }
        return b;
    }

    // Identidades da FT470 na rede FTCAN (Guia CAN v1.2, cap. 9, tabela dos broadcasts legados): mensagem 1 (0x600) por identidade.
    private const uint ComoFt500 = 0x14000600, ComoFt600 = 0x14080600, ComoFt700 = 0x14100600, MaisUmaUnidade = 0x4000;

    private static string Raiz()
    {
        for (var d = new DirectoryInfo(AppContext.BaseDirectory); d is not null; d = d.Parent)
            if (File.Exists(Path.Combine(d.FullName, "web", "cockpit", "cloud-bridge.js"))) return d.FullName;
        throw new FileNotFoundException("raiz do repositório não achada subindo de " + AppContext.BaseDirectory);
    }

    /// <summary>A «tomada» do adaptador com RELÓGIO de mentira: cada leitura vazia anda 1 ms e solta os quadros cujo instante chegou.
    /// Mudo aos comandos, como o firmware slcan do CANable. Quando o roteiro acaba, avisa (o teste cancela o leitor).</summary>
    private sealed class CanalComRelogio : IFtCanByteChannel
    {
        private readonly List<(double T, string Linha)> _roteiro;
        private readonly Queue<byte> _pendente = new();
        private readonly Action _aoTerminar;
        private int _i;
        private bool _avisou;
        public double Agora;
        public readonly List<string> Escritos = new();

        public CanalComRelogio(List<(double T, string Linha)> roteiro, double inicio, Action aoTerminar)
        { _roteiro = roteiro; Agora = inicio; _aoTerminar = aoTerminar; }

        public Task OpenAsync(CancellationToken ct) => Task.CompletedTask;
        public Task CloseAsync() => Task.CompletedTask;
        public Task WriteAsync(byte[] data, CancellationToken ct) { Escritos.Add(Encoding.ASCII.GetString(data).TrimEnd('\r')); return Task.CompletedTask; }

        public Task<int> ReadAsync(byte[] buffer, CancellationToken ct)
        {
            ct.ThrowIfCancellationRequested();
            if (_pendente.Count == 0)
            {
                Agora += 1;
                while (_i < _roteiro.Count && _roteiro[_i].T <= Agora)
                {
                    foreach (var b in Encoding.ASCII.GetBytes(_roteiro[_i].Linha)) _pendente.Enqueue(b);
                    _pendente.Enqueue(SlcanLineParser.Ok);
                    _i++;
                }
                if (_pendente.Count == 0)
                {
                    if (_i >= _roteiro.Count && !_avisou) { _avisou = true; _aoTerminar(); }
                    return Task.FromResult(0);
                }
            }
            int n = Math.Min(buffer.Length, _pendente.Count);
            for (int k = 0; k < n; k++) buffer[k] = _pendente.Dequeue();
            return Task.FromResult(n);
        }
    }

    private static readonly Ft450CanLiveReaderConfig SemEspera = new(IdleDelayMs: 0, ReplyTimeoutMs: 20, ReconnectIntervalMs: 1);

    private static async Task<(Ft450CanLiveReader Leitor, CanalComRelogio Canal)> Rodar(
        List<(double T, string Linha)> roteiro, double inicio, Action<T3000Sample>? onSample, Action<LeituraCambio>? onCambio)
    {
        var cts = new CancellationTokenSource(TimeSpan.FromMinutes(2));
        var canal = new CanalComRelogio(roteiro, inicio, () => cts.Cancel());
        var leitor = new Ft450CanLiveReader(canal, SemEspera, onSample: onSample, clock: () => canal.Agora, onCambio: onCambio);
        await leitor.RunAsync(cts.Token);
        return (leitor, canal);
    }

    // ── 1. escalas do manual ──────────────────────────────────────────────────────────────────────────────────────────────────
    [Fact]
    public void FT470_01_exemplos_do_guia_tps_45_5_e_motor_90_0()
    {
        // Guia CAN v1.2, cap. 9: «temperatura do motor de 90,0 °C vai como 900 (bytes 03 84); TPS de 45,5% vai como 455 (01 C7)».
        var d = new FtcanDecoder();
        var dados = new byte[] { 0x01, 0xC7, 0x00, 0x00, 0x00, 0xFA, 0x03, 0x84 };   // TPS · MAP 0 · ar 25,0 °C · motor 90,0 °C
        Assert.True(d.Ingest(new FtCanFrame(ComoFt600, true, dados)));
        var s = d.Snapshot(1)!;
        Assert.Equal(45.5, s.TpsPct, 3);
        Assert.Equal(90, s.WaterTempC);
        Assert.Equal(25, s.AirTempC);
    }

    // ── 2. identidades na rede ────────────────────────────────────────────────────────────────────────────────────────────────
    [Theory]
    [InlineData(ComoFt500)]
    [InlineData(ComoFt600)]                       // o padrão de fábrica da FT470
    [InlineData(ComoFt700)]
    [InlineData(ComoFt600 + MaisUmaUnidade)]      // «Identificador único» 1 (automático pode escolher outro número)
    [InlineData(ComoFt600 + 31 * MaisUmaUnidade)] // o último número possível (0 a 31)
    public void FT470_02_qualquer_identidade_que_o_Vision_escolher_vira_motor(uint idMsg1)
    {
        var d = new FtcanDecoder();
        Assert.True(d.Ingest(new FtCanFrame(idMsg1 + 1, true, Be(3000, 3500, 0, 3))));   // msg 2: óleo · combustível · água · MARCHA
        Assert.True(d.Ingest(new FtCanFrame(idMsg1 + 2, true, Be(980, 6100, 900, 0))));  // msg 3: O2 · RPM · óleo · pit limit
        var s = d.Snapshot(1)!;
        Assert.Equal(3, s.Marcha);
        Assert.Equal(6100, s.Rpm);
        Assert.Equal(3.0, s.OilPressBar!.Value, 3);
        Assert.Equal(90, s.OilTempC);
    }

    [Fact]
    public void FT470_02b_controle_outro_aparelho_FuelTech_nao_vira_motor()
    {
        // WB-O2 Nano (ProductTypeID 0x0240): mesmo MessageID, outro produto — não pode virar amostra do motor
        var d = new FtcanDecoder();
        uint nano = (0x0240u << 5) << 14;
        Assert.False(d.Ingest(new FtCanFrame(nano | 0x602, true, Be(980, 6100, 900, 0))));
        Assert.Null(d.Snapshot(1));
    }

    // ── 3. o adaptador confirma os quadros (modo normal) ──────────────────────────────────────────────────────────────────────
    [Fact]
    public async Task FT470_03_adaptador_abre_em_modo_NORMAL_nunca_so_escuta()
    {
        // Guia CAN v1.2, cap. 7: sem confirmação a VCU abandona o quadro e, depois de 3 falhas, pausa 1,5 s. Com o notebook como
        // único outro aparelho na CAN A (a sonda Nano passa a ligar direto na FT470), quem confirma é o adaptador: «O» (normal),
        // nunca «L» (só escuta) nem «M1» (modo silencioso).
        var roteiro = new List<(double, string)> { (100, SlcanLineParser.FormatLine(new FtCanFrame(ComoFt600 + 2, true, Be(980, 3000, 900, 0)))) };
        var (_, canal) = await Rodar(roteiro, 0, null, null);
        Assert.Equal(new[] { "C", "S8", "Z0", "O" }, canal.Escritos.Take(4).ToArray());
        Assert.DoesNotContain("L", canal.Escritos);
        Assert.DoesNotContain("M1", canal.Escritos);
        Assert.Contains("S8", canal.Escritos);   // 1 Mbit/s: a única taxa do FTCAN 2.0
    }

    // ── 4. ritmo: câmbio a ~100/s, cockpit a ~10/s ────────────────────────────────────────────────────────────────────────────
    [Fact]
    public async Task FT470_04_leitura_do_cambio_a_100_por_segundo_e_amostra_do_cockpit_a_10()
    {
        // 2 s de FT470: rotação a 1000/s (crítico) e marcha a 100/s (alta) — Guia CAN v1.2, cap. 7.
        var roteiro = new List<(double, string)>();
        for (int ms = 1000; ms < 3000; ms++)
        {
            roteiro.Add((ms, SlcanLineParser.FormatLine(new FtCanFrame(ComoFt600 + 2, true, Be(980, 4000 + (ms - 1000), 900, 0)))));
            if (ms % 10 == 0) roteiro.Add((ms, SlcanLineParser.FormatLine(new FtCanFrame(ComoFt600 + 1, true, Be(3000, 3500, 0, 4)))));
        }
        var amostras = new List<T3000Sample>();
        var cambio = new List<LeituraCambio>();
        var (leitor, _) = await Rodar(roteiro, 0, amostras.Add, cambio.Add);

        Assert.InRange(cambio.Count, 190, 201);                  // ~100 por segundo
        Assert.InRange(amostras.Count, 18, 21);                  // ~10 por segundo (o cockpit não muda de ritmo)
        Assert.All(cambio, l => Assert.Equal(4, l.Marcha));
        Assert.True(cambio.Zip(cambio.Skip(1)).All(p => p.Second.TMono - p.First.TMono >= 10));
        var ultima = cambio[^1];
        Assert.InRange(ultima.Rpm!.Value, 5980, 5999);            // a rotação mais nova, não a da foto de 10 Hz
        Assert.Equal((cambio.Count, 0L), (leitor.CambioStats.Entregues, leitor.CambioStats.Descartadas));
    }

    [Fact]
    public async Task FT470_04b_sem_quem_ouca_o_cambio_nada_muda_no_leitor()
    {
        // controle: sem onCambio o leitor é o de 09/10 (amostra ~10 Hz) e não conta leitura rápida
        var roteiro = new List<(double, string)>();
        for (int ms = 1000; ms < 2000; ms += 10)
            roteiro.Add((ms, SlcanLineParser.FormatLine(new FtCanFrame(ComoFt600 + 2, true, Be(980, 5000, 900, 0)))));
        var amostras = new List<T3000Sample>();
        var (leitor, _) = await Rodar(roteiro, 0, amostras.Add, null);
        Assert.InRange(amostras.Count, 8, 11);
        Assert.Equal((0L, 0L), (leitor.CambioStats.Entregues, leitor.CambioStats.Descartadas));
    }

    // ── 5. o excesso de rotação do 2.2 não é jogado fora ──────────────────────────────────────────────────────────────────────
    [Fact]
    public async Task FT470_05_reducao_acima_de_8000_rpm_chega_a_tela_e_a_conta()
    {
        // 31/10 (rotação calculada): 3ª→2ª a 103 km/h = pico de 8.296 rpm. Com o teto antigo de 8.000 (motor 1.4) a amostra era
        // descartada como «fora de faixa» — justo a redução mais grave. Teto físico agora: 12.000.
        var roteiro = new List<(double, string)>();
        for (int ms = 1000; ms < 1500; ms += 10)
            roteiro.Add((ms, SlcanLineParser.FormatLine(new FtCanFrame(ComoFt600 + 2, true, Be(980, 8296, 900, 0)))));
        var amostras = new List<T3000Sample>();
        var cambio = new List<LeituraCambio>();
        var (leitor, _) = await Rodar(roteiro, 0, amostras.Add, cambio.Add);
        Assert.NotEmpty(amostras);
        Assert.All(amostras, s => Assert.True(s.LeituraPlausivel));
        Assert.All(amostras, s => Assert.Equal(8296, s.Rpm));
        Assert.NotEmpty(cambio);
        Assert.Equal(0L, leitor.CambioStats.Descartadas);
        Assert.Equal(0L, leitor.GetStats().BadSnapshots);
    }

    [Fact]
    public async Task FT470_05b_controle_lixo_acima_do_teto_continua_fora()
    {
        var roteiro = new List<(double, string)>();
        for (int ms = 1000; ms < 1300; ms += 10)
            roteiro.Add((ms, SlcanLineParser.FormatLine(new FtCanFrame(ComoFt600 + 2, true, Be(980, 20000, 900, 0)))));
        var amostras = new List<T3000Sample>();
        var cambio = new List<LeituraCambio>();
        var (leitor, _) = await Rodar(roteiro, 0, amostras.Add, cambio.Add);
        Assert.Empty(amostras);
        Assert.Empty(cambio);
        Assert.True(leitor.CambioStats.Descartadas > 0);
    }

    // ── 6. ponta a ponta: gravação real → FT470 pelo manual → leitor → moldura ────────────────────────────────────────────────
    [Fact]
    public async Task FT470_06_gravacao_real_pela_FT470_acende_as_mesmas_reducoes_nas_mesmas_cores_da_TV()
    {
        var p = Path.Combine(Raiz(), "windows", "cockpit", "P1Fast.Cockpit.Domain.Tests", "fixtures", "paridade-cambio.json.gz");
        using var gz = new GZipStream(File.OpenRead(p), CompressionMode.Decompress);
        using var doc = JsonDocument.Parse(gz);
        var caso = doc.RootElement.GetProperty("casos")[0];
        var esperadas = caso.GetProperty("reducoes").EnumerateArray()
            .Where(r => r.GetProperty("cor").ValueKind != JsonValueKind.Null).Select(r => r.GetProperty("cor").GetString()!).ToList();
        Assert.Equal(11, esperadas.Count);                       // 8 verdes, 1 amarela, 2 vermelhas (casa da TV)

        // a central «de mentira»: cada leitura da gravação vira os broadcasts que a FT470 manda (identidade FT600, unidade 0)
        var amostrasGravacao = caso.GetProperty("amostras").EnumerateArray().Select(a => a.EnumerateArray().Select(x => x.GetDouble()).ToArray()).ToList();
        var roteiro = new List<(double, string)>();
        var kmhPorT = new SortedList<double, double>();
        foreach (var v in amostrasGravacao)
        {
            double t = v[0];
            int rpm = (int)Math.Round(v[1]), marcha = (int)Math.Round(v[2]), tps10 = (int)Math.Round(v[3] * 10);
            roteiro.Add((t, SlcanLineParser.FormatLine(new FtCanFrame(ComoFt600 + 0, true, Be(tps10, 0, 250, 600)))));   // TPS · MAP · ar · motor
            roteiro.Add((t, SlcanLineParser.FormatLine(new FtCanFrame(ComoFt600 + 1, true, Be(3000, 3500, 0, marcha))))); // ... · MARCHA
            roteiro.Add((t, SlcanLineParser.FormatLine(new FtCanFrame(ComoFt600 + 2, true, Be(980, rpm, 900, 0)))));      // O2 · RPM · ...
            kmhPorT[t] = v[4];
        }
        double KmhEm(double t)
        {
            // o km/h do GPS que a tela teria naquele instante (último ≤ t)
            int lo = 0, hi = kmhPorT.Count - 1, ach = -1;
            while (lo <= hi) { int m = (lo + hi) / 2; if (kmhPorT.Keys[m] <= t) { ach = m; lo = m + 1; } else hi = m - 1; }
            return ach < 0 ? kmhPorT.Values[0] : kmhPorT.Values[ach];
        }

        static string Nome(CorReducao c) => c.ToString().ToLowerInvariant();
        var s = new SinalReducao();
        var acendidas = new List<string>();
        double ultimoQuadro = double.NegativeInfinity;
        var molduraErrada = new List<string>();   // nada de Assert dentro do leitor: exceção lá vira «queda» e religa
        var (leitor, _) = await Rodar(roteiro, amostrasGravacao[0][0] - 1000, null, l =>
        {
            // a tela: mesma fiação de MainWindow.SinalReducao.OnLiveCambio (relógio da tela = o do leitor aqui)
            var r = s.Amostra(l.TMono, l.TMono, l.Rpm, l.Marcha, l.TpsPct, KmhEm(l.TMono));
            if (r?.Cor is CorReducao c)
            {
                acendidas.Add(Nome(c));
                if (s.Quadro(l.TMono) != new EstadoMoldura(true, true, c)) molduraErrada.Add($"{l.TMono}: {c}");   // acende NA HORA
                ultimoQuadro = l.TMono;
            }
            else if (l.TMono - ultimoQuadro >= 33) { s.Quadro(l.TMono); ultimoQuadro = l.TMono; }
        });
        var antes = s.Detector.Reducoes.Count;
        s.Quadro(caso.GetProperty("fimMs").GetDouble());
        if (s.Detector.Reducoes.Count > antes && s.Detector.Reducoes[^1].Cor is CorReducao cf) acendidas.Add(Nome(cf));

        Assert.Empty(molduraErrada);
        Assert.Equal(esperadas, acendidas);                       // as 11, na ordem, nas cores da casa da TV
        Assert.Equal(0L, leitor.GetStats().Reconnects);
        Assert.Equal(0L, leitor.CambioStats.Descartadas);         // nenhuma leitura de excesso (até 8.650 rpm) jogada fora
        Assert.InRange(leitor.CambioStats.Entregues, 23_500, 24_100);   // ~100 por segundo em 4 min
    }

    // ── 8. os ícones do notebook abrem o cockpit lendo a FuelTech ──────────────────────────────────────────────────────────────
    [Fact]
    public void FT470_08_todo_lancador_ao_vivo_le_a_FuelTech()
    {
        // A régua nasce da FONTE: todo .cmd de windows/cockpit que abre o cockpit ao vivo («start "" "%EXE%" --live»).
        // Antes de 27/11 o ícone de TESTE (TESTE-AO-VIVO.cmd) não passava --central e procuraria a T4000 no dia do teste.
        var pasta = Path.Combine(Raiz(), "windows", "cockpit");
        var lancadores = Directory.GetFiles(pasta, "*.cmd")
            .SelectMany(f => File.ReadAllLines(f).Select(l => (Arquivo: Path.GetFileName(f), Linha: l.Trim())))
            .Where(x => x.Linha.StartsWith("start \"\" \"%EXE%\" --live", StringComparison.Ordinal))
            .ToList();
        Assert.True(lancadores.Count >= 4, "lançadores ao vivo achados: " + lancadores.Count);   // controle: a régua enxerga os ícones
        Assert.Contains(lancadores, x => x.Arquivo == "TESTE-AO-VIVO.cmd");
        Assert.Contains(lancadores, x => x.Arquivo == "P1FAST-AO-VIVO.cmd");
        var semFuelTech = lancadores.Where(x => !x.Linha.Contains("--central=ft470", StringComparison.Ordinal)).Select(x => x.Arquivo).ToList();
        Assert.Empty(semFuelTech);
    }

    // ── 7. o que o notebook publica = o que a TV espera ───────────────────────────────────────────────────────────────────────
    [Fact]
    public async Task FT470_07_publicador_do_notebook_manda_as_mesmas_chaves_do_cloud_bridge()
    {
        // A régua nasce da FONTE: as chaves de stripSample() no cloud-bridge.js (o contrato da TV), na mesma ordem.
        var js = File.ReadAllText(Path.Combine(Raiz(), "web", "cockpit", "cloud-bridge.js"));
        int ini = js.IndexOf("function stripSample(", StringComparison.Ordinal);
        Assert.True(ini > 0, "stripSample não achado no cloud-bridge.js");
        int abre = js.IndexOf("return {", ini, StringComparison.Ordinal), fecha = js.IndexOf("};", abre, StringComparison.Ordinal);
        var corpo = Regex.Replace(js[abre..fecha], @"//[^\n]*", "");
        var chavesJs = Regex.Matches(corpo, @"^\s*([A-Za-z][A-Za-z0-9]*)\s*:", RegexOptions.Multiline).Select(m => m.Groups[1].Value).ToList();
        Assert.Contains("marcha", chavesJs);                     // controle: a régua enxerga os campos da FuelTech

        var canal = new InMemoryLiveChannel();
        var pub = new LivePublisher(canal, "teste");
        pub.Oferecer(new T3000Sample { Rpm = 6100, Marcha = 3, OilTempC = 95, OilPressBar = 4.2, FuelPressBar = 3.5, IgnicaoAvancoDeg = 18.5, InjecaoDutyAPct = 62.0 }, 0);
        await pub.DrenarAsync(CancellationToken.None);
        var payload = canal.Publicadas[0].Payload;
        Assert.Equal(chavesJs, payload.Keys.ToList());
        Assert.Equal(3, payload["marcha"]);
        Assert.Equal(95, payload["oilTempC"]);
        Assert.Equal(18.5, payload["ignicaoAvancoDeg"]);
    }
}
