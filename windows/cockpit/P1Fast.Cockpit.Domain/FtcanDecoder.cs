// FtcanDecoder — traduz os quadros CAN da FuelTech (FTCAN 2.0) na MESMA amostra de
// motor (T3000Sample) que o resto do cockpit já consome: gravador, nuvem, alertas,
// luz de marcha. Troca-se a central (Injepro T4000 → FuelTech FT450) sem mexer no
// que está depois da amostra.
//
// Fonte oficial: "FTCAN 2.0 protocol", FuelTech, R044 (EN, 17/09/2026) e R045 (PT,
// 09/10/2026) — docs/hardware/FT450_FTCAN_SPEC.md resume; PDFs em docs/hardware/refs/.
//
// O que a ECU publica na rede CAN (1 Mbps, 29 bits):
//  (a) PACOTES SIMPLIFICADOS — MessageID 0x600..0x608, campo de dados CAN padrão
//      (DataFieldID 0), 4 valores int16 big-endian por quadro, posição FIXA, 100 Hz.
//      Ligados no FTManager por "Comunicação CAN → Pacote fixo de dados".
//      Ex.: 0x600 = TPS · MAP · temp. ar · temp. motor; 0x602 = O2 escape · RPM · temp. óleo · pit limit.
//  (b) TRANSMISSÃO DE TEMPO REAL — MessageID 0x0FF/0x1FF/0x2FF/0x3FF (prioridades),
//      cada medida = 4 bytes (MeasureID + valor int16 BE), em quadro CAN padrão (2 medidas
//      por quadro) OU em quadro FTCAN 2.0 (DataFieldID 2): byte 0 = 0xFF pacote único, ou
//      0x00 primeiro segmento (2 bytes de tamanho + 5 de carga), 0x01.. continuação (7 de carga).
//      Ligada por "Comunicação CAN → Enviar dados de tempo real". Traz o que o simplificado
//      não tem: tensão da bateria, avanço, duty dos bicos, flags de alerta, pedal, corte.
//  Os dois caminhos alimentam o MESMO estado (último valor por DataID); a amostra sai
//  de uma "foto" desse estado (Snapshot), a ~10 Hz, pelo Ft450CanLiveReader.
//
// Produtos: só quadros de ECU PowerFT (ProductTypeID 0x0280..0x02E4) entram na amostra do
// motor. Nano/EGT/SwitchPanel na mesma rede são contados e ignorados (a ECU já repassa a
// leitura deles nos seus próprios canais, ex.: "Exhaust O2").
//
// Paridade com o Injepro: campos que a FuelTech NÃO fornece ficam no valor "sem dado"
// que o resto do cockpit já trata (null / chave ausente) — regra dura: alerta falso NUNCA.

using System.Collections.Generic;

namespace P1Fast.Cockpit.Domain;

/// <summary>Constantes do FTCAN 2.0 (tabelas "ProductID's list", "MessageID's list" e "MeasureIDs").</summary>
public static class FtcanIds
{
    // ── ProductTypeID (10 bits altos do ProductID) ──────────────────────────────
    public const int ProductTypeFt500 = 0x0280;   // ProductID 0x5000..0x501F
    /// <summary>FT600 ECU — a tabela "Simplified packets" usa esta faixa para FT600/FT550/FT450
    /// (ID 0x14080600 = ProductID 0x5020 = 0x0281 &lt;&lt; 5).</summary>
    public const int ProductTypeFt600 = 0x0281;   // ProductID 0x5020..0x503F
    public const int ProductTypeFt700 = 0x0282;
    public const int ProductTypeEcuReservedFirst = 0x0283;
    public const int ProductTypeEcuReservedLast  = 0x02E4;
    public const int ProductTypeWbO2Nano = 0x0240;

    public static bool IsPowerFtEcu(int productTypeId)
        => productTypeId >= ProductTypeFt500 && productTypeId <= ProductTypeEcuReservedLast;

    // ── DataFieldID ────────────────────────────────────────────────────────────
    public const int DataFieldStandard = 0, DataFieldStandardBridge = 1, DataFieldFtcan = 2, DataFieldFtcanBridge = 3;

    // ── MessageID ──────────────────────────────────────────────────────────────
    public const int MsgRealTimeCritical = 0x0FF, MsgRealTimeHigh = 0x1FF, MsgRealTimeMedium = 0x2FF, MsgRealTimeLow = 0x3FF;
    public const int MsgSimplifiedFirst = 0x600, MsgSimplifiedLast = 0x608;
    public static bool IsRealTimeBroadcast(int messageId) => messageId is MsgRealTimeCritical or MsgRealTimeHigh or MsgRealTimeMedium or MsgRealTimeLow;
    public static bool IsSimplified(int messageId) => messageId >= MsgSimplifiedFirst && messageId <= MsgSimplifiedLast;

    // ── DataIDs (MeasureID = DataID << 1; bit 0 do MeasureID = 1 quando é STATUS) ──
    public const int Tps = 0x0001;              // %      ×0.1    100 Hz
    public const int Map = 0x0002;              // bar    ×0.001  100 Hz
    public const int AirTemp = 0x0003;          // °C     ×0.1    10 Hz
    public const int EngineTemp = 0x0004;       // °C     ×0.1    10 Hz
    public const int OilPress = 0x0005;         // bar    ×0.001  100 Hz
    public const int FuelPress = 0x0006;        // bar    ×0.001  100 Hz
    public const int WaterPress = 0x0007;       // bar    ×0.001  100 Hz
    public const int LaunchMode = 0x0008;       // nota 1
    public const int BatteryV = 0x0009;         // V      ×0.01   100 Hz
    public const int TractionSpeed = 0x000A;    // km/h   ×0.1    100 Hz
    public const int DragSpeed = 0x000B;        // km/h   ×0.1    100 Hz
    public const int WheelFL = 0x000C, WheelFR = 0x000D, WheelRL = 0x000E, WheelRR = 0x000F; // km/h ×0.1
    public const int DriveshaftRpm = 0x0010;
    public const int Gear = 0x0011;             // nota 2: -2 P, -1 R, 0 N, 1..10
    public const int ExhaustO2 = 0x0027;        // λ      ×0.001  100 Hz
    public const int ExhaustEgt = 0x003D;       // °C     ×0.1    100 Hz
    public const int Rpm = 0x0042;              // rpm    ×1      1 kHz
    public const int InjTimeA = 0x0043;         // ms     ×0.01   100 Hz
    public const int InjTimeB = 0x0044;         // ms     ×0.01   100 Hz
    public const int InjDutyA = 0x0045;         // %      ×0.1    100 Hz
    public const int InjDutyB = 0x0046;         // %      ×0.1    100 Hz
    public const int IgnAdvance = 0x0047;       // °      ×0.1    1 kHz
    public const int TwoStep = 0x0048;          // nota 7 (0 off / 1 on)
    public const int ThreeStep = 0x0049;
    public const int Burnout = 0x004A;
    public const int EcuCut = 0x004B;           // %      ×1      100 Hz
    public const int AverageO2 = 0x0051;        // λ      ×0.001  100 Hz
    public const int TransmissionTemp = 0x008A; // °C     ×0.1    10 Hz
    public const int OilTemp = 0x008C;          // °C     ×0.1    10 Hz
    public const int PitLimitSwitch = 0x008D;   // nota 7 (uso interno)
    public const int InjDutyA1 = 0x011F, InjDutyA2 = 0x0120, InjDutyA3 = 0x0121, InjDutyA4 = 0x0122; // % ×0.1 10 Hz
    public const int TotalFuelFlow = 0x0150;    // L/min  ×0.01   10 Hz
    public const int BrakePress = 0x0151;       // bar    ×0.001  10 Hz
    public const int ShockFR = 0x0171, ShockFL = 0x0172, ShockRR = 0x0173, ShockRL = 0x0174; // ×0.001 10 Hz
    public const int YawRate = 0x017D;          // unidade não documentada
    public const int FuelTotalConsumption = 0x01B3; // L
    public const int LateralG = 0x0218;         // G      multiplicador "TBD" no documento
    public const int LongitudinalG = 0x0219;    // G      multiplicador "TBD" no documento
    public const int FuelConsumeAvg = 0x021D;   // km/L   ×0.1
    public const int FuelConsumeInstant = 0x021E; // km/L ×0.1
    public const int LambdaCorrection = 0x021F; // -      ×0.001  10 Hz
    public const int RpmShiftAlert = 0x0221;    // rpm    ×1      10 Hz (limiar da luz de troca configurado na ECU)
    public const int AlertFlags1 = 0x0225;      // nota 15
    public const int AlertFlags2 = 0x0226;      // nota 14
    public const int AdjustNumber = 0x0280;     // nº do ajuste (mapa) ativo
    public const int Pedal1 = 0x0284;           // %      ×0.1    100 Hz
    public const int Pedal2 = 0x0285;           // %      ×0.1    100 Hz
    public const int FuelTemp = 0x028D;         // °C     ×0.1    100 Hz
    public const int VehicleSpeed = 0x0290;     // km/h   ×0.1    10 Hz

    // ── Nota 15 — bits de "Flags de Alerta 1" (0x0225) ──
    public const int Flag1RpmReadError = 0, Flag1FlexFuelSensor = 1, Flag1FlexFuelMaxPress = 2, Flag1ClLimits = 3,
        Flag1EgtLo = 4, Flag1EgtHi = 5, Flag1InjectorsFail = 6, Flag1DifferentialFuelPressure = 7,
        Flag1HighEngineTemp = 8, Flag1LowFuelPressure = 9, Flag1LowOilPressure = 10, Flag1HighOilPressure = 11,
        Flag1ExcessMapPressure = 12, Flag1MinOilPressureRpm = 13, Flag1InjectorOpen = 14, Flag1ExcessRpm = 15;
    // ── Nota 14 — bits de "Flags de Alerta 2" (0x0226) ──
    public const int Flag2WmiLevelAlert = 4, Flag2EGatePositionError = 5, Flag2IncompleteMap = 6, Flag2HBridgeFail = 7,
        Flag2EgtCylOverHeat = 13, Flag2PanVacuumPressLost = 14, Flag2TurboOverSpeed = 15;
}

public sealed record FtcanDecoderStats(
    long FramesTotal,
    long FramesEcu,
    long FramesIgnored,
    long FramesSimplified,
    long FramesMeasures,
    long SegmentsCompleted,
    long SegmentsDiscarded,
    long MeasuresDecoded,
    int? EcuProductId);

/// <summary>Leitura RÁPIDA para a conta da redução do câmbio: a última rotação, marcha e borboleta que a central mandou.
/// Por que existe (FT470, 26/11/2026): a FT470 publica a rotação até 1000 vezes por segundo e a marcha até 100 (Guia Técnico CAN
/// FT700/FT470 v1.2, cap. 7, «Dados em tempo real FTCAN 2.0»), mas a amostra do cockpit sai a ~10 Hz. A conta da redução (pico
/// da rotação na marcha nova, janela de 800 ms) foi feita e provada a 100 leituras por segundo (paridade com a TV) — a 10 Hz o pico
/// escapa. Esta leitura vai SÓ para a conta da redução; o resto do cockpit segue a 10 Hz.</summary>
public sealed record LeituraCambio(double TMono, int? Rpm, int? Marcha, double? TpsPct);

/// <summary>Uma leitura CRUA do acelerômetro da central, com a hora de CHEGADA no relógio do leitor (ms).
/// Por que existe (27/11/2026, pedido do Flávio: «vamos também fazer em paralelo, nós já temos o da RaceBox, vamos fazer da FT e
/// vamos entender como é que está a qualidade dos dados»): gravar o G da FT470 AO LADO do RaceBox para comparar depois da sessão
/// (tools/comparar-g-ft470-racebox.mjs) — taxa real, ruído, atraso, eixo e escala. Nada disto vira G do carro: o G do carro
/// continua sendo o do RaceBox (AceleracaoCarro) e AccelXg/AccelYg da amostra seguem null (a TV usa accelYg na regra do óleo).
/// Fonte "606" = mensagem 7 dos broadcasts legados (Guia Técnico CAN FT700/FT470 v1.2, p.36: aceleração longitudinal · lateral ·
/// inclinação frontal · inclinação lateral; o Protocolo FTCAN 2.0 R045 chama os bytes 4–5 de «yaw rate»). Fonte "tr" = medidas
/// 0x0219 (longitudinal) / 0x0218 (lateral) da transmissão de tempo real (só os dois eixos). Valores como vieram (int16): a escala
/// «aceleração ×100» do Guia é hipótese até o comparador medir contra o RaceBox.</summary>
public sealed record LeituraGFt(double TMono, string Fonte, short? LongCru, short? LatCru, short? IncFrontalCru = null, short? IncLateralCru = null)
{
    public const string FonteLegado = "606";
    public const string FonteTempoReal = "tr";
}

public sealed class FtcanDecoder
{
    public const string ParserVersionFt450 = "ft450-ftcan-1.0.0";
    public const string SourceName = "ft450-ftcan";

    private readonly Dictionary<int, short> _valor = new();    // DataID → último VALOR (int16)
    private readonly Dictionary<int, ushort> _status = new();  // DataID → último STATUS
    private readonly Dictionary<(int prod, int msg), Segmento> _seg = new();

    private sealed class Segmento
    {
        public byte[] Buf = Array.Empty<byte>();
        public int Pos;
        public int Esperado; // próximo nº de sequência (0x01..0xFE)
    }

    private long _framesTotal, _framesEcu, _framesIgnored, _framesSimplified, _framesMeasures, _segCompleted, _segDiscarded, _measuresDecoded;
    private int? _ecuProductId;
    private int _measuresSinceSnapshot;
    private int _cambioDesdeLeitura;   // rotação/marcha/borboleta novas desde a última LeituraCambio
    private long _bytesSinceSnapshot;

    // G da FT470 em paralelo ao RaceBox (27/11/2026) — ver LeituraGFt. Só junta com ColetarG ligado (quem liga é o leitor,
    // quando alguém ouve); desligado, nada muda no decodificador.
    /// <summary>Teto da fila de leituras do G sem ninguém drenar (~20 s a 200 por segundo). Passou = conta como descartada.</summary>
    public const int GFtMaxPendentes = 4000;
    private readonly List<LeituraGFt> _gft = new();
    private long _gftDescartadas;
    private double _tIngest = double.NaN;   // hora de chegada do quadro em curso (relógio do leitor)

    public FtcanDecoderStats GetStats() => new(
        _framesTotal, _framesEcu, _framesIgnored, _framesSimplified, _framesMeasures,
        _segCompleted, _segDiscarded, _measuresDecoded, _ecuProductId);

    /// <summary>ProductID da primeira ECU PowerFT vista na rede (null até chegar quadro dela).</summary>
    public int? EcuProductId => _ecuProductId;

    /// <summary>Quantas medidas novas chegaram desde a última foto — 0 = nada a emitir.</summary>
    public int MeasuresSinceSnapshot => _measuresSinceSnapshot;

    /// <summary>Último valor cru de um DataID (int16 big-endian como veio da rede).</summary>
    public bool TryGetRaw(int dataId, out short valor) => _valor.TryGetValue(dataId, out valor);

    public bool TryGetStatus(int dataId, out ushort status) => _status.TryGetValue(dataId, out status);

    /// <summary>Liga a coleta das leituras cruas do G (<see cref="LeituraGFt"/>). Desligada (padrão) = nada é juntado.</summary>
    public bool ColetarG { get; set; }

    /// <summary>Leituras do G esperando <see cref="DrenarGFt"/>.</summary>
    public int GFtPendentes => _gft.Count;

    /// <summary>Leituras do G perdidas: fila cheia (<see cref="GFtMaxPendentes"/>) ou quadro sem hora de chegada. Acumulado.</summary>
    public long GFtDescartadas => _gftDescartadas;

    /// <summary>Entrega as leituras do G juntadas desde a última chamada, na ordem de chegada, e esvazia a fila.</summary>
    public IReadOnlyList<LeituraGFt> DrenarGFt()
    {
        if (_gft.Count == 0) return Array.Empty<LeituraGFt>();
        var r = _gft.ToArray();
        _gft.Clear();
        return r;
    }

    private void GuardarGFt(string fonte, short? lon, short? lat, short? incF = null, short? incL = null)
    {
        // sem hora de chegada não há como pôr a leitura na linha do tempo (e NaN derruba a escrita em JSON): descarta, contado
        if (!double.IsFinite(_tIngest) || _gft.Count >= GFtMaxPendentes) { _gftDescartadas++; return; }
        _gft.Add(new LeituraGFt(_tIngest, fonte, lon, lat, incF, incL));
    }

    /// <summary>Consome um quadro. Retorna true se era de uma ECU PowerFT e foi usado.
    /// <paramref name="tMono"/> = hora de chegada no relógio do leitor (ms); só é usada pelas leituras do G (<see cref="ColetarG"/>).</summary>
    public bool Ingest(FtCanFrame f, double tMono = double.NaN)
    {
        _tIngest = tMono;
        _framesTotal++;
        if (!f.Extended || f.Data is null) { _framesIgnored++; return false; }            // FTCAN é só 29 bits
        if (!FtcanIds.IsPowerFtEcu(f.ProductTypeId)) { _framesIgnored++; return false; } // Nano/EGT/painel: fora da amostra do motor
        _framesEcu++;
        _ecuProductId ??= f.ProductId;

        int dfi = f.DataFieldId;
        if (dfi is FtcanIds.DataFieldStandard or FtcanIds.DataFieldStandardBridge)
        {
            if (FtcanIds.IsSimplified(f.MessageId)) { _framesSimplified++; IngestSimplified(f.MessageId, f.Data); return true; }
            if (FtcanIds.IsRealTimeBroadcast(f.MessageId)) { _framesMeasures++; IngestMeasures(f.Data, 0, f.Dlc); return true; }
            return true; // comandos/configuração: não nos interessam
        }

        // FTCAN 2.0 (segmentado ou pacote único) — só a transmissão de tempo real
        if (!FtcanIds.IsRealTimeBroadcast(f.MessageId) || f.Dlc < 1) return true;
        byte b0 = f.Data[0];
        var chave = (f.ProductId, f.MessageId);
        if (b0 == 0xFF)
        {
            _framesMeasures++;
            IngestMeasures(f.Data, 1, f.Dlc - 1);
            return true;
        }
        if (b0 == 0x00)
        {
            // primeiro segmento: bytes 1-2 = tamanho total da carga (11 bits baixos), bytes 3-7 = carga
            if (f.Dlc < 3) { _segDiscarded++; return true; }
            if (_seg.ContainsKey(chave)) _segDiscarded++; // um anterior ficou pela metade
            int len = ((f.Data[1] << 8) | f.Data[2]) & 0x7FF;
            var s = new Segmento { Buf = new byte[len], Pos = 0, Esperado = 1 };
            Copiar(s, f.Data, 3, f.Dlc - 3);
            if (s.Pos >= len) Concluir(chave, s); else _seg[chave] = s;
            return true;
        }
        // continuação 0x01..0xFE
        if (!_seg.TryGetValue(chave, out var seg)) { _segDiscarded++; return true; }
        if (seg.Esperado != b0) { _seg.Remove(chave); _segDiscarded++; return true; }
        seg.Esperado = b0 + 1;
        Copiar(seg, f.Data, 1, f.Dlc - 1);
        if (seg.Pos >= seg.Buf.Length) { _seg.Remove(chave); Concluir(chave, seg); }
        return true;
    }

    private static void Copiar(Segmento s, byte[] src, int off, int n)
    {
        int resta = s.Buf.Length - s.Pos;
        if (n > resta) n = resta;
        if (n <= 0) return;
        Array.Copy(src, off, s.Buf, s.Pos, n);
        s.Pos += n;
    }

    private void Concluir((int prod, int msg) chave, Segmento s)
    {
        _segCompleted++;
        _framesMeasures++;
        IngestMeasures(s.Buf, 0, s.Buf.Length);
    }

    /// <summary>Lê pares (MeasureID, valor) de 4 bytes big-endian. Sobra de menos de 4 bytes é ignorada.</summary>
    private void IngestMeasures(byte[] b, int off, int n)
    {
        int fim = off + n;
        short? gLong = null, gLat = null;   // G da FT470 neste pacote (tempo real) — só para a coleta paralela
        for (int i = off; i + 4 <= fim; i += 4)
        {
            int measureId = (b[i] << 8) | b[i + 1];
            int raw = (b[i + 2] << 8) | b[i + 3];
            int dataId = measureId >> 1;
            if (dataId == 0) continue; // "Unknown"
            if ((measureId & 1) == 1) _status[dataId] = (ushort)raw;
            else
            {
                _valor[dataId] = unchecked((short)raw); MarcarCambio(dataId);
                if (dataId == FtcanIds.LongitudinalG) gLong = unchecked((short)raw);
                else if (dataId == FtcanIds.LateralG) gLat = unchecked((short)raw);
            }
            _measuresDecoded++;
            _measuresSinceSnapshot++;
            _bytesSinceSnapshot += 4;
        }
        if (ColetarG && (gLong.HasValue || gLat.HasValue)) GuardarGFt(LeituraGFt.FonteTempoReal, gLong, gLat);
    }

    private static short I16be(byte[] b, int o) => unchecked((short)((b[o] << 8) | b[o + 1]));

    private void Set(int dataId, short v) { _valor[dataId] = v; _measuresDecoded++; _measuresSinceSnapshot++; _bytesSinceSnapshot += 2; MarcarCambio(dataId); }

    private void MarcarCambio(int dataId) { if (dataId is FtcanIds.Rpm or FtcanIds.Gear or FtcanIds.Tps) _cambioDesdeLeitura++; }

    /// <summary>Quantas leituras de rotação/marcha/borboleta chegaram desde a última <see cref="LerCambio"/> — 0 = nada novo.</summary>
    public int CambioDesdeLeitura => _cambioDesdeLeitura;

    /// <summary>A leitura rápida do câmbio (ver <see cref="LeituraCambio"/>). null enquanto não chegou rotação nem marcha.
    /// Zera só o contador do câmbio — a foto de ~10 Hz (<see cref="Snapshot"/>) não muda.</summary>
    public LeituraCambio? LerCambio(double tMono)
    {
        if (!_valor.ContainsKey(FtcanIds.Rpm) && !_valor.ContainsKey(FtcanIds.Gear)) return null;
        _cambioDesdeLeitura = 0;
        return new LeituraCambio(tMono, Int(FtcanIds.Rpm), Int(FtcanIds.Gear), Esc(FtcanIds.Tps, 0.1));
    }

    /// <summary>Tabela "Simplified packets" (R044 p.30 / R045 p.24): posição fixa, 4 int16 BE.</summary>
    private void IngestSimplified(int msg, byte[] d)
    {
        if (d.Length < 8) return;
        short v0 = I16be(d, 0), v1 = I16be(d, 2), v2 = I16be(d, 4), v3 = I16be(d, 6);
        switch (msg)
        {
            case 0x600: Set(FtcanIds.Tps, v0); Set(FtcanIds.Map, v1); Set(FtcanIds.AirTemp, v2); Set(FtcanIds.EngineTemp, v3); break;
            case 0x601: Set(FtcanIds.OilPress, v0); Set(FtcanIds.FuelPress, v1); Set(FtcanIds.WaterPress, v2); Set(FtcanIds.Gear, v3); break;
            case 0x602: Set(FtcanIds.ExhaustO2, v0); Set(FtcanIds.Rpm, v1); Set(FtcanIds.OilTemp, v2); Set(FtcanIds.PitLimitSwitch, v3); break;
            case 0x603: Set(FtcanIds.WheelFR, v0); Set(FtcanIds.WheelFL, v1); Set(FtcanIds.WheelRR, v2); Set(FtcanIds.WheelRL, v3); break;
            case 0x604: break; // controle de tração (slip/retardo/corte) + rumo: sem DataID documentado — não usado
            case 0x605: Set(FtcanIds.ShockFR, v0); Set(FtcanIds.ShockFL, v1); Set(FtcanIds.ShockRR, v2); Set(FtcanIds.ShockRL, v3); break;
            case 0x606: Set(FtcanIds.LongitudinalG, v0); Set(FtcanIds.LateralG, v1); Set(FtcanIds.YawRate, v2); // multiplicador "TBD" no documento: guardado cru, não vira g.
                // FT470: o Guia Técnico CAN v1.2 (cap. 9, msg. 7) põe aqui «inclinação frontal» e «inclinação lateral» nos bytes 4–7 (não yaw)
                // e diz «aceleração ×100». Nada disto é publicado: o G do carro vem do RaceBox (AceleracaoCarro).
                // 27/11/2026: com ColetarG, a leitura crua inteira vai para a gravação em paralelo ao RaceBox (LeituraGFt).
                if (ColetarG) GuardarGFt(LeituraGFt.FonteLegado, v0, v1, v2, v3);
                break;
            case 0x607: Set(FtcanIds.LambdaCorrection, v0); Set(FtcanIds.TotalFuelFlow, v1); Set(FtcanIds.InjTimeA, v2); Set(FtcanIds.InjTimeB, v3); break;
            case 0x608: Set(FtcanIds.OilTemp, v0); Set(FtcanIds.TransmissionTemp, v1); /* v2 = "consumo de combustível", unidade não definida no documento */ Set(FtcanIds.BrakePress, v3); break;
        }
    }

    private double? Esc(int dataId, double mult) => _valor.TryGetValue(dataId, out var v) ? v * mult : (double?)null;
    private int? Int(int dataId) => _valor.TryGetValue(dataId, out var v) ? v : (int?)null;
    private static int? Arred(double? v) => v.HasValue ? (int?)(int)Math.Round(v.Value, MidpointRounding.AwayFromZero) : null;
    private static bool Bit(int v, int n) => ((v >> n) & 1) == 1;

    /// <summary>Tem o mínimo para uma amostra de motor (RPM ou TPS já chegaram)?</summary>
    public bool TemAmostra => _valor.ContainsKey(FtcanIds.Rpm) || _valor.ContainsKey(FtcanIds.Tps);

    /// <summary>Foto do estado → amostra no formato do cockpit. null enquanto a ECU não mandou nada.
    /// Zera o contador "desde a última foto".</summary>
    public T3000Sample? Snapshot(double tMono)
    {
        if (!TemAmostra) return null;
        int bytes = (int)Math.Min(int.MaxValue, _bytesSinceSnapshot);
        _measuresSinceSnapshot = 0;
        _bytesSinceSnapshot = 0;

        int rpm = Int(FtcanIds.Rpm) ?? 0;
        double batteryV = Esc(FtcanIds.BatteryV, 0.01) ?? 0;
        double mapBar = Esc(FtcanIds.Map, 0.001) ?? 0;
        double tpsPct = Esc(FtcanIds.Tps, 0.1) ?? 0;
        int? airTempC = Arred(Esc(FtcanIds.AirTemp, 0.1));
        int? waterTempC = Arred(Esc(FtcanIds.EngineTemp, 0.1));

        // Sonda: "Exhaust O2" (0x0027) é o que a ECU repassa da sonda geral; se não vier, "ECU Average O2".
        int lambdaRaw = Int(FtcanIds.ExhaustO2) ?? Int(FtcanIds.AverageO2) ?? 0;
        double lambda = lambdaRaw / 1000.0;

        double pedalPct = Esc(FtcanIds.Pedal1, 0.1) ?? 0;

        // Velocidade: a primeira fonte que a ECU publicar — tração (100 Hz), veículo (10 Hz), maior roda.
        double speedKmh = Esc(FtcanIds.TractionSpeed, 0.1)
            ?? Esc(FtcanIds.VehicleSpeed, 0.1)
            ?? MaxRoda();

        // Flags de alerta da ECU (nota 15 / nota 14). Chave AUSENTE = a ECU ainda não publicou
        // as flags → o cockpit lê null = sem dado (nunca alarme falso).
        var alarmes = new Dictionary<string, bool>();
        long ecuErrorBits = 0;
        if (_valor.TryGetValue(FtcanIds.AlertFlags1, out var f1raw))
        {
            int f1 = f1raw & 0xFFFF;
            ecuErrorBits |= (uint)f1;
            alarmes["excessoRotacao"]          = Bit(f1, FtcanIds.Flag1ExcessRpm);
            alarmes["excessoPressao"]          = Bit(f1, FtcanIds.Flag1ExcessMapPressure);
            alarmes["excessoTempMotor"]        = Bit(f1, FtcanIds.Flag1HighEngineTemp);
            alarmes["excessoAberturaInjetor"]  = Bit(f1, FtcanIds.Flag1InjectorOpen);
            alarmes["baixaPressaoOleo"]        = Bit(f1, FtcanIds.Flag1LowOilPressure) || Bit(f1, FtcanIds.Flag1MinOilPressureRpm);
            alarmes["baixaPressaoCombustivel"] = Bit(f1, FtcanIds.Flag1LowFuelPressure);
            alarmes["ecuAltaPressaoOleo"]      = Bit(f1, FtcanIds.Flag1HighOilPressure);
            alarmes["ecuErroLeituraRpm"]       = Bit(f1, FtcanIds.Flag1RpmReadError);
            alarmes["ecuFalhaInjetores"]       = Bit(f1, FtcanIds.Flag1InjectorsFail);
            alarmes["ecuEgtAlto"]              = Bit(f1, FtcanIds.Flag1EgtHi);
        }
        if (_valor.TryGetValue(FtcanIds.AlertFlags2, out var f2raw))
        {
            int f2 = f2raw & 0xFFFF;
            ecuErrorBits |= ((long)(uint)f2) << 16;
            alarmes["ecuMapaIncompleto"] = Bit(f2, FtcanIds.Flag2IncompleteMap);
            alarmes["ecuTurboSobregiro"] = Bit(f2, FtcanIds.Flag2TurboOverSpeed);
        }

        var status = new Dictionary<string, bool>();
        if (_valor.TryGetValue(FtcanIds.TwoStep, out var ts)) status["corteArrancada"] = ts != 0;
        if (_valor.TryGetValue(FtcanIds.PitLimitSwitch, out var pl)) status["pitLimit"] = pl != 0;
        if (_valor.TryGetValue(FtcanIds.Burnout, out var bo)) status["burnout"] = bo != 0;
        if (_valor.TryGetValue(FtcanIds.AlertFlags1, out var af)) status["alarme"] = af != 0;

        // Duty por bico (banco A, 1..4) quando a ECU publica — em décimos de %, cru.
        var dutyA = new List<int>();
        for (int id = FtcanIds.InjDutyA1; id <= FtcanIds.InjDutyA4; id++)
            if (_valor.TryGetValue(id, out var dv)) dutyA.Add(dv);

        var valores = new Dictionary<string, double?>
        {
            ["rpm"] = rpm,
            ["batteryV"] = _valor.ContainsKey(FtcanIds.BatteryV) ? batteryV : null,
            ["waterTempC"] = waterTempC,
            ["airTempC"] = airTempC,
            ["lambda"] = lambdaRaw == 0 ? null : lambda,   // sonda ausente lê 0: não é mistura, é "sem dado"
            ["tpsPct"] = tpsPct,
            ["pedalAceleradorPct"] = _valor.ContainsKey(FtcanIds.Pedal1) ? pedalPct : null,
            ["speedKmh"] = speedKmh,
            ["mapBar"] = mapBar,
        };
        var (ok, motivos) = T3000RIBlockParser.LeituraPlausivel(valores);

        int? egt = Arred(Esc(FtcanIds.ExhaustEgt, 0.1));

        return new T3000Sample
        {
            Source = SourceName,
            ParserVersion = ParserVersionFt450,
            TMono = tMono,
            ChecksumOk = true,          // o CAN tem CRC por hardware; quadro ruim não chega
            BytesLen = bytes,
            Rpm = rpm,
            BatteryV = batteryV,
            MapBar = mapBar,
            TpsPct = tpsPct,
            Tps2Pct = Esc(FtcanIds.Pedal2, 0.1) ?? 0,
            TpsTargetPct = 0,
            AirTempC = airTempC,
            WaterTempC = waterTempC,
            Lambda = lambda,
            LambdaNB = 0,
            LambdaWBRaw = lambdaRaw,
            MapaAtual = Int(FtcanIds.AdjustNumber) ?? 0,
            AnguloInjecao = 0,
            ConsumoBorboleta = 0,
            AtuacaoCorteIgnicao = Int(FtcanIds.EcuCut) ?? 0,
            PedalAceleradorPct = pedalPct,
            PedalFreioPct = 0,
            PressaoFreioBar = Esc(FtcanIds.BrakePress, 0.001),
            SpeedKmh = speedKmh,
            AccelXg = null, AccelYg = null, AccelZg = null,   // 0x606 chega, mas o multiplicador é "TBD" no documento oficial
            FuelInjectionRaw = Array.Empty<int>(),
            FuelInjectionBalanced = true,   // a FuelTech não publica tempo por cilindro; sem régua, não acusa "FALHANDO"
            FuelInjectionSpread = 0,
            FuelInjDutyA = dutyA.ToArray(),
            FuelInjDutyB = Array.Empty<int>(),
            FuelInjDutyC = Array.Empty<int>(),
            FuelTimeA = Array.Empty<int>(),
            Alarmes = alarmes,
            StatusSinais = status,
            CronometroParcialS = null,
            CronometroTotalS = null,
            Marcha = Int(FtcanIds.Gear),
            EgtC = egt,
            EgtOutOfRange = egt.HasValue && egt.Value > 1500,
            EcuErrorBits = ecuErrorBits,
            SensoresExternos = Array.Empty<int>(),
            // extras da FuelTech (aditivos)
            OilPressBar = Esc(FtcanIds.OilPress, 0.001),
            FuelPressBar = Esc(FtcanIds.FuelPress, 0.001),
            OilTempC = Arred(Esc(FtcanIds.OilTemp, 0.1)),
            TransmissionTempC = Arred(Esc(FtcanIds.TransmissionTemp, 0.1)),   // CÂMBIO QUENTE na tela do meio (07/12/2026)
            IgnicaoAvancoDeg = Esc(FtcanIds.IgnAdvance, 0.1),
            InjecaoDutyAPct = Esc(FtcanIds.InjDutyA, 0.1),
            RpmLuzDeMarchaEcu = Int(FtcanIds.RpmShiftAlert),
            LeituraPlausivel = ok,
            SanidadeMotivos = motivos,
        };
    }

    private double MaxRoda()
    {
        double m = 0;
        foreach (var id in new[] { FtcanIds.WheelFL, FtcanIds.WheelFR, FtcanIds.WheelRL, FtcanIds.WheelRR })
            if (_valor.TryGetValue(id, out var v) && v * 0.1 > m) m = v * 0.1;
        return m;
    }
}
