// FtCanFrame — um quadro CAN cru e a leitura dos campos do FTCAN 2.0 (FuelTech).
//
// Fonte oficial: "FTCAN 2.0 protocol", FuelTech, revisão 044 (17/09/2026, inglês,
// files.fueltech.net/manual/Ingles/Protocol_FTCAN20.pdf) e revisão 045 (09/10/2026,
// português). Cópias locais em docs/hardware/refs/. Camada física: CAN 2.0B
// estendido (29 bits), 1 Mbps. Identificação (29 bits):
//   bits 28..14  ProductID (15)  = ProductTypeID (10 bits) << 5 | ID único (5 bits)
//   bits 13..11  DataFieldID (3) = 0 CAN padrão · 1 padrão via ponte · 2 FTCAN 2.0 · 3 FTCAN via ponte
//   bits 10..0   MessageID (11)  = bit 10 resposta · bits 9..0 código da mensagem
// Todos os valores do campo de dados são big-endian (confirmado nos exemplos 1-4 do documento).

namespace P1Fast.Cockpit.Domain;

/// <summary>Um quadro CAN como chegou do adaptador: ID, se é estendido (29 bits), os
/// bytes de dados (0 a 8) e, se o adaptador mandou, o carimbo de tempo dele (ms).</summary>
public readonly record struct FtCanFrame(uint Id, bool Extended, byte[] Data, double? TimestampMs = null)
{
    public int Dlc => Data?.Length ?? 0;

    /// <summary>ProductID (15 bits): identifica o aparelho que mandou o quadro.</summary>
    public int ProductId => (int)((Id >> 14) & 0x7FFF);

    /// <summary>ProductTypeID (10 bits altos do ProductID): o TIPO do aparelho (FT500, FT600/550/450, Nano…).</summary>
    public int ProductTypeId => (int)((Id >> 19) & 0x3FF);

    /// <summary>ID único (5 bits baixos do ProductID): distingue dois aparelhos do mesmo tipo (0..31).</summary>
    public int UniqueId => (int)((Id >> 14) & 0x1F);

    /// <summary>DataFieldID (3 bits): layout do campo de dados.</summary>
    public int DataFieldId => (int)((Id >> 11) & 0x7);

    /// <summary>MessageID (11 bits): o que vem no campo de dados.</summary>
    public int MessageId => (int)(Id & 0x7FF);

    public bool IsResponse => ((Id >> 10) & 0x1) == 1;

    public int MessageCode => (int)(Id & 0x3FF);

    /// <summary>Monta o ID de 29 bits a partir dos campos (inverso da leitura acima).
    /// Ex.: FT600/550/450 com ID único 0, pacote simplificado 0x600 → 0x14080600.</summary>
    public static uint BuildId(int productTypeId, int uniqueId, int dataFieldId, int messageId)
        => ((uint)(productTypeId & 0x3FF) << 19)
         | ((uint)(uniqueId & 0x1F) << 14)
         | ((uint)(dataFieldId & 0x7) << 11)
         | ((uint)messageId & 0x7FF);
}
