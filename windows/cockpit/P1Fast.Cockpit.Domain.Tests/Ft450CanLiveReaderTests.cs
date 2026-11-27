// Prova FORA DO CARRO do leitor ao vivo da FT450 pela CAN (Ft450CanLiveReader): a
// saudação com o adaptador USB-CAN (C/S8/Z0/O), a entrega da amostra a partir dos
// quadros, as travas (amostra fora de faixa não entregue; N seguidas → religa; queda
// na serial → religa) e a captura crua. A tomada física real (porta COM) é provada
// na bancada (notebook + adaptador + carro), fora do CI.

using System;
using System.Collections.Generic;
using System.Linq;
using System.Threading;
using System.Threading.Tasks;
using P1Fast.Cockpit.Domain;
using Xunit;

namespace P1Fast.Cockpit.Domain.Tests;

public class Ft450CanLiveReaderTests
{
    private static readonly Ft450CanLiveReaderConfig Fast =
        new(EmitIntervalMs: 1, IdleDelayMs: 1, ReconnectIntervalMs: 1, ReplyTimeoutMs: 50, SilenceMs: 50);

    private static byte[] Be(params int[] vals)
    {
        var b = new byte[vals.Length * 2];
        for (int i = 0; i < vals.Length; i++) { b[i * 2] = (byte)((vals[i] >> 8) & 0xFF); b[i * 2 + 1] = (byte)(vals[i] & 0xFF); }
        return b;
    }

    // Um "ciclo" de pacotes simplificados da FT450 (ID único 0) com RPM dado.
    private static void EnfileirarCiclo(InMemoryFtCanByteChannel c, int rpm = 5200)
    {
        c.EnqueueFrame(new FtCanFrame(0x14080600, true, Be(70, 400, 280, 520)));
        c.EnqueueFrame(new FtCanFrame(0x14080601, true, Be(3000, 3200, 0, 3)));
        c.EnqueueFrame(new FtCanFrame(0x14080602, true, Be(896, rpm, 950, 0)));
    }

    private static async Task<(List<T3000Sample> Amostras, Ft450CanLiveReader Reader, List<string> Logs)> Rodar(
        InMemoryFtCanByteChannel canal,
        int alvoAmostras,
        Ft450CanLiveReaderConfig? cfg = null,
        int tetoMs = 5000,
        Action<string>? onRaw = null)
    {
        var amostras = new List<T3000Sample>();
        var logs = new List<string>();
        var cts = new CancellationTokenSource();
        cts.CancelAfter(tetoMs);
        var reader = new Ft450CanLiveReader(
            canal, cfg ?? Fast,
            onSample: s => { lock (amostras) { amostras.Add(s); if (amostras.Count >= alvoAmostras) cts.Cancel(); } },
            onLog: l => { lock (logs) logs.Add(l); },
            onRawLine: onRaw);
        await reader.RunAsync(cts.Token);
        return (amostras, reader, logs);
    }

    [Fact]
    public async Task Saudacao_com_o_adaptador_e_amostra_a_partir_dos_quadros()
    {
        var canal = new InMemoryFtCanByteChannel();
        EnfileirarCiclo(canal, rpm: 5200);
        var (amostras, reader, _) = await Rodar(canal, alvoAmostras: 1);

        Assert.Equal(new[] { "C", "S8", "Z0", "O" }, canal.Escritos.Take(4).ToArray());
        Assert.Single(amostras);
        Assert.Equal(5200, amostras[0].Rpm);
        Assert.Equal(7.0, amostras[0].TpsPct, 3);
        Assert.Equal("ft450-ftcan", amostras[0].Source);
        var st = reader.GetStats();
        Assert.Equal(3, st.FramesEcu);
        Assert.Equal(1, st.SamplesEmitted);
        Assert.Equal(0x5020, st.EcuProductId);
        Assert.Equal(0, st.AdapterErrors);
        // ao encerrar, fecha o CAN no adaptador
        Assert.Equal("C", canal.Escritos.Last());
    }

    [Fact]
    public async Task Adaptador_mudo_como_o_CANable_abre_e_entrega_sem_esperar_ack()
    {
        // O firmware oficial do CANable (1.0 e 2.0) não responde a comando nenhum ("does not provide
        // any ACK/NACK feedback"): silêncio tem de valer como "ok" — só o BEL recusa.
        var canal = new InMemoryFtCanByteChannel { Mudo = true };
        EnfileirarCiclo(canal, rpm: 4100);
        var (amostras, reader, logs) = await Rodar(canal, alvoAmostras: 1);

        Assert.Equal(new[] { "C", "S8", "Z0", "O" }, canal.Escritos.Take(4).ToArray());
        Assert.Single(amostras);
        Assert.Equal(4100, amostras[0].Rpm);
        var st = reader.GetStats();
        Assert.Equal(0, st.OpenFailures);
        Assert.Equal(0, st.AdapterErrors);
        Assert.Contains(logs, l => l.Contains("não respondeu"));
    }

    [Fact]
    public async Task Adaptador_que_recusa_abrir_nao_entra_no_laco()
    {
        var canal = new InMemoryFtCanByteChannel { RecusarAbrir = true };
        EnfileirarCiclo(canal);
        var (amostras, reader, logs) = await Rodar(canal, alvoAmostras: 1, tetoMs: 1000);
        Assert.Empty(amostras);
        Assert.Equal(1, reader.GetStats().OpenFailures);
        Assert.Contains(logs, l => l.Contains("recusou O"));
    }

    [Fact]
    public async Task Quadros_de_outro_aparelho_nao_viram_amostra()
    {
        var canal = new InMemoryFtCanByteChannel();
        uint nano = FtCanFrame.BuildId(FtcanIds.ProductTypeWbO2Nano, 0, 2, 0x1FF);
        for (int i = 0; i < 5; i++) canal.EnqueueFrame(new FtCanFrame(nano, true, new byte[] { 0xFF, 0x00, 0x4E, 0x03, 0x80 }));
        var (amostras, reader, _) = await Rodar(canal, alvoAmostras: 1, tetoMs: 300);
        Assert.Empty(amostras);
        Assert.Equal(5, reader.GetStats().FramesIgnored);
        Assert.Equal(0, reader.GetStats().FramesEcu);
    }

    [Fact]
    public async Task Amostra_fora_de_faixa_nao_e_entregue_e_apos_N_seguidas_religa()
    {
        var canal = new InMemoryFtCanByteChannel();
        var cfg = Fast with { MaxBadSnapshots = 3 };
        // 3 quadros impossíveis (rpm 20000; o teto físico é 12000 desde 26/11/2026) em leituras separadas → 3 fotos ruins → religa; depois 1 quadro bom
        var amostras = new List<T3000Sample>();
        var cts = new CancellationTokenSource(5000);
        var reader = new Ft450CanLiveReader(canal, cfg, onSample: s => { lock (amostras) { amostras.Add(s); cts.Cancel(); } });
        var tarefa = reader.RunAsync(cts.Token);
        for (int i = 0; i < 3; i++)
        {
            await Task.Delay(20);
            canal.EnqueueFrame(new FtCanFrame(0x14080602, true, Be(0, 20000, 0, 0)));
        }
        // religou (OpenAsync de novo). Agora dado bom:
        await Task.Delay(40);
        canal.EnqueueFrame(new FtCanFrame(0x14080602, true, Be(0, 4000, 0, 0)));
        await tarefa;

        Assert.Single(amostras);
        Assert.Equal(4000, amostras[0].Rpm);
        var st = reader.GetStats();
        Assert.Equal(3, st.BadSnapshots);
        Assert.Equal(1, st.Reconnects);
        Assert.Equal(2, canal.OpenCount);
    }

    [Fact]
    public async Task Queda_na_serial_religa_sozinho_e_continua_entregando()
    {
        // A amostra é "o último valor de cada campo" e a serial entrega o ciclo em pedaços
        // (64 bytes por leitura no canal-fake, como uma porta COM faria). Com emissão a cada
        // 1 ms, pode sair uma amostra entre o 2º e o 3º quadro do ciclo novo — ainda com o RPM
        // antigo. Por isso a prova espera o DADO NOVO chegar (RPM 3500), em vez de exigir que
        // a 2ª amostra já o tenha: o que se prova é que religou e continua entregando.
        var canal = new InMemoryFtCanByteChannel();
        EnfileirarCiclo(canal, rpm: 3000);
        var amostras = new List<T3000Sample>();
        var cts = new CancellationTokenSource(5000);
        var reader = new Ft450CanLiveReader(canal, Fast, onSample: s => { lock (amostras) { amostras.Add(s); if (s.Rpm == 3500) cts.Cancel(); } });
        var tarefa = reader.RunAsync(cts.Token);
        await Task.Delay(30);                 // 1ª amostra entregue
        canal.FailNextReads = 1;              // o próximo Read cai (cabo solto)
        canal.FailNextOpens = 1;              // a 1ª tentativa de religar ainda não acha o adaptador
        await Task.Delay(30);
        EnfileirarCiclo(canal, rpm: 3500);    // depois de religar, dado novo
        await tarefa;

        Assert.True(amostras.Count >= 2, $"esperava ao menos 2 amostras, veio {amostras.Count}");
        Assert.Equal(3000, amostras[0].Rpm);  // antes da queda
        Assert.Equal(3500, amostras[^1].Rpm); // depois de religar: o dado novo chegou
        var st = reader.GetStats();
        Assert.Equal(1, st.ReadErrors);
        Assert.Equal(1, st.Reconnects);
        Assert.Equal(3, canal.OpenAttempts);  // inicial + 1 tentativa que falhou + 1 que abriu
        Assert.Equal(2, canal.OpenCount);     // só as que abriram de verdade
    }

    [Fact]
    public async Task Linhas_cruas_chegam_na_captura_para_analise_offline()
    {
        var canal = new InMemoryFtCanByteChannel();
        EnfileirarCiclo(canal);
        var cruas = new List<string>();
        var (amostras, _, _) = await Rodar(canal, alvoAmostras: 1, onRaw: l => { lock (cruas) cruas.Add(l); });
        Assert.Single(amostras);
        Assert.Contains("T14080602803801450" + "03B60000", cruas);
        Assert.Equal(3, cruas.Count(l => l.StartsWith("T1408060", StringComparison.Ordinal)));
    }

    [Fact]
    public async Task Sem_comandos_de_abertura_quando_o_adaptador_ja_vem_configurado()
    {
        var canal = new InMemoryFtCanByteChannel();
        EnfileirarCiclo(canal);
        var (amostras, _, _) = await Rodar(canal, alvoAmostras: 1, cfg: Fast with { SendInitCommands = false });
        Assert.Single(amostras);
        Assert.DoesNotContain("S8", canal.Escritos.Take(canal.Escritos.Count - 1));
    }
}
