// SlcanLineParser — lê o protocolo de TEXTO "slcan" (LAWICEL CAN232), o que os
// adaptadores USB-CAN abertos (CANable, CANtact e clones) falam pela porta serial.
//
// Cada quadro recebido é UMA linha terminada em '\r':
//   T iiiiiiii l dd…dd [tttt]  quadro estendido (29 bits): 8 hex de ID, 1 hex de DLC,
//                              2 hex por byte de dado, carimbo opcional (4 hex, ms)
//   t iii l dd…dd [tttt]       quadro padrão (11 bits): 3 hex de ID
//   r / R                      pedidos remotos (RTR) — ignorados
// Comandos que mandamos ao adaptador: "C\r" fecha · "S8\r" = 1 Mbps (S0..S8 = 10 k..1 M)
// · "Z0\r" sem carimbo · "O\r" abre. Resposta: '\r' = ok; '\a' (BEL, 0x07) = erro.
// Referências: canable.io (firmware slcan); "SLCAN Protocol Command Guide" (DFRobot);
// CAN232 (LAWICEL). NENHUMA lógica FuelTech aqui — só transporte de texto → quadro.

using System.Globalization;
using System.Text;

namespace P1Fast.Cockpit.Domain;

public static class SlcanLineParser
{
    public static readonly byte[] CmdClose        = Encoding.ASCII.GetBytes("C\r");
    public static readonly byte[] CmdBitrate1Mbps = Encoding.ASCII.GetBytes("S8\r");
    public static readonly byte[] CmdTimestampOff = Encoding.ASCII.GetBytes("Z0\r");
    public static readonly byte[] CmdOpen         = Encoding.ASCII.GetBytes("O\r");

    public const byte Ok   = 0x0D; // '\r'
    public const byte Bell = 0x07; // '\a' — erro do adaptador

    /// <summary>Decodifica uma linha (sem o '\r'). Retorna null para linha que não é
    /// quadro de dados (resposta de comando, RTR, lixo, hex inválido, DLC &gt; 8).</summary>
    public static FtCanFrame? ParseLine(string line)
    {
        if (string.IsNullOrEmpty(line)) return null;
        char k = line[0];
        bool ext = k == 'T';
        if (!ext && k != 't') return null;

        int idLen = ext ? 8 : 3;
        if (line.Length < 1 + idLen + 1) return null;
        if (!uint.TryParse(line.AsSpan(1, idLen), NumberStyles.HexNumber, CultureInfo.InvariantCulture, out uint id)) return null;
        if (ext && id > 0x1FFFFFFF) return null;
        if (!ext && id > 0x7FF) return null;

        if (!TryHexDigit(line[1 + idLen], out int dlc) || dlc > 8) return null;
        int dataStart = 1 + idLen + 1;
        if (line.Length < dataStart + dlc * 2) return null;

        var data = new byte[dlc];
        for (int i = 0; i < dlc; i++)
        {
            if (!TryHexDigit(line[dataStart + i * 2], out int hi)) return null;
            if (!TryHexDigit(line[dataStart + i * 2 + 1], out int lo)) return null;
            data[i] = (byte)((hi << 4) | lo);
        }

        double? ts = null;
        int tsStart = dataStart + dlc * 2;
        if (line.Length - tsStart >= 4
            && uint.TryParse(line.AsSpan(tsStart, 4), NumberStyles.HexNumber, CultureInfo.InvariantCulture, out uint t))
            ts = t;

        return new FtCanFrame(id, ext, data, ts);
    }

    /// <summary>Formata um quadro no texto slcan (sem o '\r'). Usado nos testes e no simulador.</summary>
    public static string FormatLine(FtCanFrame f)
    {
        var sb = new StringBuilder(32);
        sb.Append(f.Extended ? 'T' : 't');
        sb.Append(f.Extended ? f.Id.ToString("X8", CultureInfo.InvariantCulture) : f.Id.ToString("X3", CultureInfo.InvariantCulture));
        sb.Append(f.Dlc.ToString("X1", CultureInfo.InvariantCulture));
        foreach (var b in f.Data) sb.Append(b.ToString("X2", CultureInfo.InvariantCulture));
        return sb.ToString();
    }

    private static bool TryHexDigit(char c, out int v)
    {
        if (c >= '0' && c <= '9') { v = c - '0'; return true; }
        if (c >= 'A' && c <= 'F') { v = c - 'A' + 10; return true; }
        if (c >= 'a' && c <= 'f') { v = c - 'a' + 10; return true; }
        v = 0; return false;
    }
}

/// <summary>Junta os bytes que chegam em pedaços da serial e devolve linhas inteiras
/// (sem o '\r'). Conta os BEL (erro do adaptador) e descarta linha longa demais (lixo).</summary>
public sealed class SlcanLineSplitter
{
    private readonly StringBuilder _cur = new();
    private bool _descartandoAteFim;
    private const int MaxLine = 40; // T(1)+id(8)+dlc(1)+dados(16)+carimbo(4) = 30; folga

    /// <summary>BEL recebidos (o adaptador recusou um comando).</summary>
    public long Bells { get; private set; }
    /// <summary>Linhas longas demais jogadas fora (lixo na serial).</summary>
    public long Discarded { get; private set; }
    /// <summary>'\r' sozinhos (sem texto antes) = "ok" do adaptador a um comando.</summary>
    public long Acks { get; private set; }

    public IReadOnlyList<string> Feed(byte[] buf, int n)
    {
        var linhas = new List<string>();
        for (int i = 0; i < n; i++)
        {
            byte b = buf[i];
            if (b == SlcanLineParser.Bell) { Bells++; _cur.Clear(); _descartandoAteFim = false; continue; }
            if (b == SlcanLineParser.Ok || b == (byte)'\n')
            {
                if (_descartandoAteFim) { _descartandoAteFim = false; _cur.Clear(); continue; }
                if (_cur.Length > 0) { linhas.Add(_cur.ToString()); _cur.Clear(); }
                else Acks++;
                continue;
            }
            if (_descartandoAteFim) continue;         // resto da linha-lixo até o próximo fim
            if (b < 0x20 || b > 0x7E) continue;       // byte fora do texto: ignora
            _cur.Append((char)b);
            if (_cur.Length > MaxLine) { Discarded++; _cur.Clear(); _descartandoAteFim = true; }
        }
        return linhas;
    }

    public void Reset() { _cur.Clear(); _descartandoAteFim = false; }
}
