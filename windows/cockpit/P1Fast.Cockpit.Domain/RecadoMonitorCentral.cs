// RecadoMonitorCentral — o recado do notebook para o MONITOR CENTRAL (a tela do meio do retrovisor, Raspberry 2, 1024x600).
//
// Pedido do Flávio, 06/12/2026 04h07–04h20 (nome «monitor central» dele): uma versão SIMPLIFICADA do monitor do piloto, só com o
// delta no centro, a luz de troca, a luz do freio e a moldura da redução, com as mesmas piscadas. Desde 06/12 ~12h (painel
// p1fast-delta-trecho-central-1210) o delta do centro é o do TRECHO (CockpitState.DeltaTrecho), não o da volta. A conta continua
// SÓ aqui no notebook (regra de 13/11/2026): este recado leva o ESTADO que o monitor do piloto já pinta — o Raspberry só pinta
// igual. Contrato v1 (UDP 47470, ~30 por segundo, validade 0,4 s): P1Fast-retrovisor-suporte/software/RECADO-NOTEBOOK-MONITOR-CENTRAL.md.
// Puro: recebe o estado e devolve os bytes do JSON. Quem manda pela rede é MainWindow.MonitorCentral.cs.

using System.Text.Json;

namespace P1Fast.Cockpit.Domain;

public static class RecadoMonitorCentral
{
    /// <summary>Porta UDP em que o monitor central escuta.</summary>
    public const int Porta = 47470;

    /// <summary>Versão do contrato (o monitor ignora outra).</summary>
    public const int Versao = 1;

    /// <summary>Monta o recado com a moldura da redução lida no instante <paramref name="agoraTelaMs"/> (relógio da tela).</summary>
    public static byte[] Montar(long seq, CockpitStateModel estado, MolduraReducao moldura, double agoraTelaMs)
        => Montar(seq, estado, moldura.Estado(agoraTelaMs), moldura.DecorridoMs(agoraTelaMs));

    /// <summary>Monta o recado (JSON UTF-8) do estado do cockpit e da moldura da redução.</summary>
    public static byte[] Montar(long seq, CockpitStateModel estado, EstadoMoldura moldura, double? reducaoMs)
    {
        ArgumentNullException.ThrowIfNull(estado);
        using var ms = new MemoryStream(256);
        using (var w = new Utf8JsonWriter(ms))
        {
            w.WriteStartObject();
            w.WriteNumber("v", Versao);
            w.WriteNumber("seq", seq);

            // delta: o DO TRECHO (06/12) — centésimos sem sinal + o lado (DeltaVoltaInfo); sem delta = null
            w.WriteStartObject("delta");
            if (estado.DeltaTrecho.Centesimos is int cs)
            {
                w.WriteNumber("cs", Math.Abs(cs));
                w.WriteString("tom", estado.DeltaTrecho.Tom == Tone.Erro ? "erro" : "bom");
            }
            else
            {
                w.WriteNull("cs");
                w.WriteNull("tom");
            }
            w.WriteEndObject();

            // freio: degraus acesos (0..9) e o contador do ponto de freada
            w.WriteStartObject("freio");
            w.WriteNumber("lit", Math.Clamp(estado.Freio.Lit, 0, LuzFreio.FreioN));
            w.WriteNumber("flashSeq", estado.Freio.FlashSeq);
            w.WriteEndObject();

            // troca: modo do shift light e o nível (0..6)
            w.WriteStartObject("troca");
            w.WriteString("modo", estado.Shift.Mode switch
            {
                ShiftMode.Lit => "lit",
                ShiftMode.Fire => "fire",
                ShiftMode.Overrev => "overrev",
                _ => "off",
            });
            w.WriteNumber("nivel", estado.Shift.Mode == ShiftMode.Lit
                ? Math.Clamp(estado.Shift.Level, CockpitState.ShiftLevelMin, CockpitState.ShiftLevelMax)
                : 0);
            w.WriteEndObject();

            // redução: a moldura acesa, a cor e há quanto tempo acendeu (o pisca anda no relógio do monitor)
            w.WriteStartObject("reducao");
            if (moldura.Ativa && moldura.Cor is CorReducao cor && reducaoMs is double dt && double.IsFinite(dt))
            {
                w.WriteBoolean("ativa", true);
                w.WriteString("cor", cor switch
                {
                    CorReducao.Verde => "verde",
                    CorReducao.Amarelo => "amarelo",
                    _ => "vermelho",
                });
                w.WriteNumber("ms", (int)Math.Floor(Math.Clamp(dt, 0, MolduraReducao.DuracaoMs)));
            }
            else
            {
                w.WriteBoolean("ativa", false);
                w.WriteNull("cor");
                w.WriteNumber("ms", 0);
            }
            w.WriteEndObject();

            w.WriteEndObject();
        }
        return ms.ToArray();
    }
}
