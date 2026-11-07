// ReciboTv — o recibo que a TV do box devolve pelo canal ao vivo (item 3 da fila da arquitetura, 06/11/2026,
// «relógio do GPS em tudo»).
//
// A TV (web/command-box/cerebro/cerebro-tv-sinal.js → recibo(), publicado a cada 10 s pela ponte cloud-bridge.js
// no evento 'recibo-tv') resume quanto o dado demorou do carro até ela: chegada no relógio da TV − hora do PRÓPRIO
// GPS (ponto com relogio:'gps'). O notebook escuta o evento (SupabaseRealtimeChannel.ReciboTvRecebido) e grava na
// sessão como evento 'recibo-tv' (SessionRecorder.EventoDeFora) → o atraso de cada saída vira número na gravação
// que sobe para a nuvem.
//
// O recibo vem de FORA do carro (qualquer um com a chave anon do canal pode publicar): só entram os campos
// conhecidos, números dentro de faixa e textos curtos. Fora disso = null (ignorado, não grava nada).

using System.Text.Json;

namespace P1Fast.Cockpit.Domain;

/// <summary>Menor / mediana / maior atraso da janela, em ms.</summary>
public sealed record ResumoAtraso(long Min, long Mediana, long Max);

public sealed record ReciboTv(
    string? Tv,
    long TvMs,
    long? DesdeMs,
    int Recebidos,
    int Pontos,
    int PontosGps,
    ResumoAtraso? AtrasoAbsMs,
    ResumoAtraso? AtrasoRelMs,
    long? UltimoTWall,
    string? Estado)
{
    public const int Versao = 1;
    /// <summary>Além de 1 dia não é atraso, é relógio quebrado — o recibo é recusado.</summary>
    public const long AtrasoMaxMs = 86_400_000;
    public const int ContagemMax = 1_000_000;
    public const int TextoMax = 40;

    /// <summary>Lê o payload do evento 'recibo-tv'. Devolve null se não for um recibo válido da versão 1.</summary>
    public static ReciboTv? Ler(JsonElement p)
    {
        try
        {
            if (p.ValueKind != JsonValueKind.Object) return null;
            if (!Inteiro(p, "versao", out var versao) || versao != Versao) return null;
            if (!Inteiro(p, "tvMs", out var tvMs) || tvMs <= 0) return null;
            if (!Contagem(p, "recebidos", out var recebidos) || !Contagem(p, "pontos", out var pontos)
                || !Contagem(p, "pontosGps", out var pontosGps)) return null;
            if (pontos > recebidos || pontosGps > pontos) return null;
            if (!ResumoOpcional(p, "atrasoAbsMs", out var abs) || !ResumoOpcional(p, "atrasoRelMs", out var rel)) return null;
            if (!InteiroOpcional(p, "desdeMs", out var desde) || !InteiroOpcional(p, "ultimoTWall", out var ultimo)) return null;
            return new ReciboTv(Texto(p, "tv"), tvMs, desde, recebidos, pontos, pontosGps, abs, rel, ultimo, Texto(p, "estado"));
        }
        catch { return null; }
    }

    /// <summary>O que vai para a gravação (nomes iguais aos do recibo da TV).</summary>
    public object Dados() => new
    {
        versao = Versao,
        tv = Tv,
        tvMs = TvMs,
        desdeMs = DesdeMs,
        recebidos = Recebidos,
        pontos = Pontos,
        pontosGps = PontosGps,
        atrasoAbsMs = AtrasoAbsMs is { } a ? new { min = a.Min, mediana = a.Mediana, max = a.Max } : null,
        atrasoRelMs = AtrasoRelMs is { } r ? new { min = r.Min, mediana = r.Mediana, max = r.Max } : null,
        ultimoTWall = UltimoTWall,
        estado = Estado,
    };

    private static bool Inteiro(JsonElement p, string nome, out long v)
    {
        v = 0;
        return p.TryGetProperty(nome, out var e) && e.ValueKind == JsonValueKind.Number && e.TryGetInt64(out v);
    }

    private static bool InteiroOpcional(JsonElement p, string nome, out long? v)
    {
        v = null;
        if (!p.TryGetProperty(nome, out var e) || e.ValueKind == JsonValueKind.Null) return true;
        if (e.ValueKind != JsonValueKind.Number || !e.TryGetInt64(out var x)) return false;
        v = x;
        return true;
    }

    private static bool Contagem(JsonElement p, string nome, out int v)
    {
        v = 0;
        if (!Inteiro(p, nome, out var x) || x < 0 || x > ContagemMax) return false;
        v = (int)x;
        return true;
    }

    private static bool ResumoOpcional(JsonElement p, string nome, out ResumoAtraso? v)
    {
        v = null;
        if (!p.TryGetProperty(nome, out var e) || e.ValueKind == JsonValueKind.Null) return true;
        if (e.ValueKind != JsonValueKind.Object) return false;
        if (!Inteiro(e, "min", out var min) || !Inteiro(e, "mediana", out var med) || !Inteiro(e, "max", out var max)) return false;
        if (Math.Abs(min) > AtrasoMaxMs || Math.Abs(med) > AtrasoMaxMs || Math.Abs(max) > AtrasoMaxMs) return false;
        if (min > med || med > max) return false;
        v = new ResumoAtraso(min, med, max);
        return true;
    }

    private static string? Texto(JsonElement p, string nome)
    {
        if (!p.TryGetProperty(nome, out var e) || e.ValueKind != JsonValueKind.String) return null;
        var s = e.GetString();
        return s is null ? null : (s.Length > TextoMax ? s[..TextoMax] : s);
    }
}
