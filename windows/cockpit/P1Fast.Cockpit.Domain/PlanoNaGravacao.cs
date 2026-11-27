// PlanoNaGravacao — item 5 da fila da arquitetura (06/11/2026, «painel do Bruno: a gravação leva o
// plano»). Lê os eventos 'plano' que o SessionRecorder escreve no .jsonl e devolve o que a ficha
// da gravação na nuvem (sessao_dumps parte 0, sessao_meta jsonb) leva: o envelope do plano do stint
// em vigor, o piloto, o plano bruto, todos os envelopes vistos na gravação e, sem plano, o motivo.
// Uma conta, um lugar: o p1fast-upload só chama isto. Puro, sem rede, nunca lança.
//
// Por que importa: a parada de 12 s no box parte o stint em várias gravações (31/10: manhã 1, manhã 2
// e tarde) sem nada em comum. O envelope do plano é o identificador comum do stint.

using System.Globalization;
using System.Text.Json;

namespace P1Fast.Cockpit.Domain;

/// <summary>O plano que uma gravação levou. TemEvento = a gravação tem pelo menos um evento 'plano'
/// (gravação antiga, ou sem leitor de plano, não tem — e a ficha fica como antes).</summary>
public sealed record PlanoDaGravacao(
    bool TemEvento,
    string? EnvelopeId,
    string? PilotoId,
    JsonElement? PlanoStint,
    IReadOnlyList<string> Envelopes,
    string? Motivo);

public static class PlanoNaGravacao
{
    /// <summary>O que a gravação leva a cada leitura da nuvem (laudo do revisor, 06/11/2026, achados 1 e 2).
    /// `atual` = o plano da barra (TrocaPlanoStint.Atual); `leitura` = o que a nuvem disse agora; `agoraIso` = a hora
    /// do GPS (null = agora, como no PlanoStintParser). Regras, nesta ordem:
    ///   • plano da barra do DIA (Brasília) → ele, sem motivo. Sem como julgar o dia (hora ou data ilegível) → ele;
    ///   • a nuvem tem plano, mas ele espera o carro parar para entrar na barra → nenhum, «plano-pendente»
    ///     (antes saía «sem-rede», que é inventado: a rede respondeu);
    ///   • a barra ficou com o plano de OUTRO dia (programa aberto de um dia para o outro) → nenhum, «fora-do-dia»
    ///     (antes a gravação de hoje levava o envelope de ontem e juntava dias diferentes na nuvem);
    ///   • senão → nenhum, com o motivo da leitura.
    /// A barra não muda (continua mostrando o que mostrava). Puro, nunca lança.</summary>
    public static (PlanoStint? Plano, string? Motivo) ParaGravar(PlanoStint? atual, LeituraPlanoStint leitura, string? agoraIso)
    {
        if (atual is not null)
        {
            var hoje = PlanoStintParser.DiaBrasilia(agoraIso ?? DateTimeOffset.UtcNow.ToString("O", CultureInfo.InvariantCulture));
            var dia = PlanoStintParser.DiaBrasilia(atual.EnvelopeCriadoEm ?? atual.AprovadoEm);
            if (hoje is null || dia is null || dia == hoje) return (atual, null);
        }
        if (leitura.Plano is not null) return (null, MotivoSemPlano.PlanoPendente);
        if (atual is not null) return (null, MotivoSemPlano.ForaDoDia);
        return (null, leitura.Motivo ?? MotivoSemPlano.SemRede);
    }

    /// <summary>Resume os eventos 'plano' das linhas cruas do .jsonl. O plano que vale é o ÚLTIMO
    /// com envelope (o que estava em vigor no fim); Envelopes = todos os envelopes vistos, em ordem,
    /// sem repetir; Motivo só quando a gravação inteira ficou sem plano (o último motivo).</summary>
    public static PlanoDaGravacao Resumir(IEnumerable<string> linhasJsonl)
    {
        bool tem = false;
        string? envelope = null, piloto = null, motivo = null;
        JsonElement? plano = null;
        var envelopes = new List<string>();
        foreach (var linha in linhasJsonl)
        {
            // filtro barato antes do parse: a gravação tem dezenas de milhares de linhas de GPS/motor
            if (string.IsNullOrEmpty(linha) || !linha.Contains("\"plano\"", StringComparison.Ordinal)) continue;
            try
            {
                using var doc = JsonDocument.Parse(linha);
                var r = doc.RootElement;
                if (!Texto(r, "Tipo").Equals("evento", StringComparison.Ordinal)) continue;
                if (!r.TryGetProperty("Dados", out var dados) || dados.ValueKind != JsonValueKind.Object) continue;
                if (!Texto(dados, "nome").Equals("plano", StringComparison.Ordinal)) continue;
                if (!dados.TryGetProperty("dados", out var d) || d.ValueKind != JsonValueKind.Object) continue;
                tem = true;
                var env = TextoOuNull(d, "envelopeId");
                if (env is null)
                {
                    motivo = TextoOuNull(d, "motivo");
                    continue;
                }
                envelope = env;
                piloto = TextoOuNull(d, "pilotoId");
                plano = d.TryGetProperty("plano", out var p) && p.ValueKind == JsonValueKind.Object ? p.Clone() : null;
                if (!envelopes.Contains(env)) envelopes.Add(env);
            }
            catch { /* linha torta: ignora, a gravação segue valendo */ }
        }
        return new PlanoDaGravacao(tem, envelope, piloto, plano, envelopes, envelope is null ? motivo : null);
    }

    /// <summary>Acrescenta à ficha (sessao_meta) o plano da gravação: envelope_id, piloto_id,
    /// plano_stint, envelopes e plano_motivo. Gravação sem evento 'plano' → não mexe (ficha como antes).</summary>
    public static void PreencherMeta(IDictionary<string, object?> meta, PlanoDaGravacao plano)
    {
        if (!plano.TemEvento) return;
        meta["envelope_id"] = plano.EnvelopeId;
        meta["piloto_id"] = plano.PilotoId;
        meta["plano_stint"] = plano.PlanoStint;
        meta["envelopes"] = plano.Envelopes;
        meta["plano_motivo"] = plano.Motivo;
    }

    private static string Texto(JsonElement obj, string prop) => TextoOuNull(obj, prop) ?? "";

    private static string? TextoOuNull(JsonElement obj, string prop)
        => obj.ValueKind == JsonValueKind.Object && obj.TryGetProperty(prop, out var el) && el.ValueKind == JsonValueKind.String
            ? el.GetString()
            : null;
}
