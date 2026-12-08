// AlertasCriticos — motor de mensagens críticas do cockpit no app nativo.
//
// Port fiel de web/cockpit/alertas-criticos.js (catálogo v2 aprovado por Flávio
// 27/05/2026). Avalia a amostra viva do motor e devolve a mensagem de maior
// gravidade pra tela.
//
// DIFERENÇA-CHAVE em relação ao LiveDataBridge.CheckCriticalAlerts antigo (que
// modela o protocolo T4000-CAN): aqui o óleo é o BIT de alarme (baixaPressaoOleo),
// NÃO um valor de pressão; e todo sensor AUSENTE (null) é "sem dado" — NUNCA
// dispara alerta. Foi o que o dado real de 21/06 revelou: o sensor de óleo veio
// ausente, e tratar ausente como "0 bar" dispararia ÓLEO BAIXO falso.

namespace P1Fast.Cockpit.Domain;

/// <summary>Gravidade do alerta (ordem de prioridade na tela).</summary>
public enum AlertaGravidade
{
    Super,    // escancarado, esconde o painel
    Critico,  // sobrepõe pilotagem, mantém painel
    Atencao,  // informa sem alarme
    Info,     // operacional
}

/// <summary>Um item do catálogo de alertas.</summary>
public sealed record Alerta(string Id, string Texto, AlertaGravidade Gravidade);

/// <summary>
/// Amostra do motor pro avaliador de alertas. Campos null = SENSOR AUSENTE
/// (sem dado) — nunca disparam alerta. Espelha exatamente o que avaliarT4000 lê.
/// </summary>
public sealed record AmostraAlerta
{
    public double? WaterTempC             { get; init; }
    public double? Rpm                    { get; init; }
    public double? TpsPct                 { get; init; } // acelerador % (pro gate de carga)
    public double? Lambda                 { get; init; }
    public double? BatteryV               { get; init; }
    public bool?   BaixaPressaoOleo       { get; init; } // bit de alarme do T3000
    public bool?   AlertaNivelCombustivel { get; init; }
    public bool?   BaixaPressaoCombustivel{ get; init; }
    public bool?   FuelInjectionBalanced  { get; init; }
    public double? TireTempC              { get; init; } // sensor a instalar
    public double? CambioTempC            { get; init; } // sensor a instalar
    // Flávio 07/12/2026 (painel p1fast-tela-meio-alertas-sensores-2312): sensores novos com VALOR.
    public double? OilPressBar            { get; init; } // pressão do óleo do motor (bar)
    public double? OilTempC               { get; init; } // temperatura do óleo do motor (°C)
    public double? TirePressBar           { get; init; } // pressão do pneu (bar) — sensor ainda não escolhido
}

/// <summary>Limites calibráveis (ALERTA_LIMITES_DEFAULT). Default = Bubi.</summary>
public sealed record AlertaLimites(
    // MOTOR QUENTE. Bubi opera frio: cai de 80 -> 70 (spec v2, Flávio 04/07). O antigo
    // "Temperatura Motor Subindo" fixo (era 70) SAIU na Fase 1 — volta como IA de padrão
    // histórico na Fase 2 (não é mais limiar fixo), por isso não há mais WaterPredictivoC.
    double WaterMaxC        = 70,
    double LambdaPobre      = 1.0,   // era 1.15 (spec v2, Flávio 04/07)
    double LambdaRica       = 0.74,  // era 0.80
    double BatteryMinV      = 12.5,  // era 11.8
    double TireTempMaxC     = 120,
    double CambioTempMaxC   = 140,
    // Gates de "carro sob carga" (motor puxando). Achado do dado real 21/06: mistura e
    // bateria só fazem sentido puxando (em marcha lenta a lambda lê corte = pobre falso e
    // a bateria cai sozinha). Pós-spec v2 o gate deixou de ser único e virou POR-ALERTA:
    //  • Mistura Pobre: desde 07/12/2026 SÓ acelerador > 50% (PobreCargaRpmMin ficou sem uso; antes giro ≥3500 OU tps ≥50).
    //  • Mistura Rica:  giro >3000 E acelerador >40% (carga real).
    //  • Bateria:       gate antigo (giro ≥3000 OU acelerador ≥15%).
    // Segurança (motor quente, óleo) NÃO depende de carga (vale parado também).
    double PobreCargaRpmMin = 3500,
    double PobreCargaTpsMin = 50,
    double RicaCargaRpmMin  = 3000,
    double RicaCargaTpsMin  = 40,
    double CargaRpmMin      = 3000,
    double CargaTpsPctMin   = 15,
    // Histerese temporal (bloco 2b, spec v2, Flávio 04/07). Precisa de relógio (tSeg).
    //  • Óleo: só alarma depois de ~2s de motor RODANDO (suprime o pico da partida —
    //    a pressão sobe em 1–2s ao ligar). Depois é INSTANTÂNEO em qualquer rpm.
    //  • Rica: só avisa se a mistura rica persistir ≥1s contínuo (ignora pico transitório).
    double MotorLigadoRpmMin     = 500,   // acima = motor rodando; abaixo = off/partida
    double OleoPartidaSupressaoS = 2.0,
    double RicaPersistenciaMinS  = 1.0,
    // Pobre: mesma persistência de 1s da Rica (decisão Flávio 2026-07-10). Sem ela, o freio
    // motor em giro alto (pé fora ⇒ a sonda LÊ pobre de verdade, sem ser defeito) disparava
    // MISTURA_POBRE crítico em UMA amostra — o gate de carga (giro≥3500 OU tps≥50) passa só
    // pelo giro nesse cenário. Problema real de mistura persiste >1s e continua alertando.
    double PobrePersistenciaMinS = 1.0,
    // Flávio 07/12/2026 (painel p1fast-tela-meio-alertas-sensores-2312), sensores novos com valor:
    //  • ÓLEO BAIXO também pelo VALOR: < 0,5 bar acima de 2000 rpm (além do alarme da FT470);
    //  • ÓLEO QUENTE: óleo do motor > 130 °C;  • PRESSÃO PNEU: < 1,6 bar (catálogo 27/05; sensor ainda não escolhido);
    //  • MISTURA POBRE: só com acelerador (TPS) > 50% — o giro alto sem pé (corte) não conta mais.
    double OilPressMinBar        = 0.5,
    double OilPressMinRpm        = 2000,
    double OilTempMaxC           = 130,
    double TirePressMinBar       = 1.6
)
{
    public static AlertaLimites Default { get; } = new();
}

/// <summary>
/// Limites da Fase 2 (a "parte inteligente"): a config de aprendizado de cada canal de
/// temperatura + os limites de PNEU QUENTE por tipo de pneu (2 níveis, spec Flávio 04/07).
/// Motor entra em uso AGORA (sensor de água existe); pneu e câmbio ficam PREPARADOS e só
/// disparam quando o sensor for instalado (a amostra chega null até lá — nada dispara).
/// </summary>
public sealed record AprendizadoLimites(
    AprendizadoConfig Motor,
    AprendizadoConfig Pneu,
    AprendizadoConfig Cambio,
    // PNEU QUENTE — 2 níveis por tipo de pneu (spec Flávio 04/07). PREPARADO: ativa com sensor.
    //   Radial 185:     atenção 95°C  / crítico 105°C
    //   Semi-slick 195: atenção 105°C / crítico 115°C
    double PneuRadial185AtencaoC = 95,
    double PneuRadial185CriticoC = 105,
    double PneuSemiSlick195AtencaoC = 105,
    double PneuSemiSlick195CriticoC = 115
)
{
    public static AprendizadoLimites Default { get; } = new(
        Motor:  AprendizadoConfig.MotorBubi,                                             // água (ativo)
        Pneu:   new AprendizadoConfig(ReferenciaMaximaNormalC: 90, DeltaSubindoC: 5),    // preparado (sem sensor)
        Cambio: new AprendizadoConfig(ReferenciaMaximaNormalC: 110, DeltaSubindoC: 5)    // preparado (sem sensor)
    );
}

/// <summary>Estado persistível do aprendizado dos 3 canais (a "história gravada" pra salvar/restaurar).</summary>
public sealed record AprendizadoSnapshot(AprendizadoEstado Motor, AprendizadoEstado Pneu, AprendizadoEstado Cambio);

/// <summary>Mensagem principal pra tela (o alerta de maior gravidade).</summary>
public sealed record AlertaMensagem(string Id, string Texto, AlertaGravidade Gravidade, MsgTipo Tipo, int CountOutros);

public static class CatalogoAlertas
{
    /// <summary>
    /// Catálogo v2 — 16 alertas. Spec v2 (Flávio 04/07) removeu Combustível Baixo (os 2,
    /// sem medição de combustível) e Motor Esfriando (virou a chuva térmica azul, §12).
    /// Os outros 6 removidos da spec (Óleo Quente, Escape Quente, Detonação, Roda Travou,
    /// Freio Quente, Pista Suja) nunca foram portados pro .exe — não existiam aqui.
    /// </summary>
    public static readonly IReadOnlyDictionary<string, Alerta> Todos = new Dictionary<string, Alerta>
    {
        // Super crítico (8)
        ["MOTOR_AQUECENDO"]           = new("MOTOR_AQUECENDO", "Temperatura Motor Subindo", AlertaGravidade.Super),
        ["MOTOR_QUENTE"]              = new("MOTOR_QUENTE", "Motor Quente", AlertaGravidade.Super),
        ["OLEO_BAIXO"]                = new("OLEO_BAIXO", "Óleo Baixo", AlertaGravidade.Super),
        ["OLEO_QUENTE"]               = new("OLEO_QUENTE", "Óleo Quente", AlertaGravidade.Super),   // volta 07/12 (sensor novo)
        ["PNEU_AQUECENDO"]            = new("PNEU_AQUECENDO", "Pneu Aquecendo", AlertaGravidade.Super),
        ["PRESSAO_PNEU"]              = new("PRESSAO_PNEU", "Pressão Pneu", AlertaGravidade.Super),
        ["PNEU_QUENTE"]               = new("PNEU_QUENTE", "Pneu Quente", AlertaGravidade.Super),
        ["CAMBIO_AQUECENDO"]          = new("CAMBIO_AQUECENDO", "Câmbio Aquecendo", AlertaGravidade.Super),
        ["CAMBIO_QUENTE"]             = new("CAMBIO_QUENTE", "Câmbio Quente", AlertaGravidade.Super),
        // Crítico (3)
        ["MISTURA_POBRE"]             = new("MISTURA_POBRE", "Mistura Pobre", AlertaGravidade.Critico),
        ["SEM_DADOS"]                 = new("SEM_DADOS", "Desconectou", AlertaGravidade.Critico),
        ["FALHANDO"]                  = new("FALHANDO", "Falha Cilindros", AlertaGravidade.Critico),
        // Atenção (2)
        ["MISTURA_RICA"]              = new("MISTURA_RICA", "Mistura Rica", AlertaGravidade.Atencao),
        ["BATERIA"]                   = new("BATERIA", "Bateria", AlertaGravidade.Atencao),
        // Informação (3)
        ["BOX"]                       = new("BOX", "Box", AlertaGravidade.Info),
        ["ULTIMA_VOLTA"]              = new("ULTIMA_VOLTA", "Última Volta", AlertaGravidade.Info),
        ["SEM_GPS"]                   = new("SEM_GPS", "Sem GPS", AlertaGravidade.Info),
    };

    /// <summary>Ids automáticos que avaliarT4000 pode gerar (pra o _set substituir só esses).</summary>
    public static readonly IReadOnlyList<string> Automaticos = new[]
    {
        "MOTOR_AQUECENDO", "MOTOR_QUENTE",
        "OLEO_BAIXO", "OLEO_QUENTE", "MISTURA_POBRE", "MISTURA_RICA", "FALHANDO", "BATERIA",
        "PNEU_AQUECENDO", "PNEU_QUENTE", "PRESSAO_PNEU",
        "CAMBIO_AQUECENDO", "CAMBIO_QUENTE",
    };

    /// <summary>
    /// Avalia uma amostra do motor e devolve os ids de alerta ativos.
    /// Sensor ausente (null) NÃO dispara nada (port fiel do typeof===number do JS).
    /// </summary>
    public static List<string> AvaliarT4000(AmostraAlerta s, AlertaLimites? limits = null)
    {
        var l = limits ?? AlertaLimites.Default;
        var ativos = new List<string>();
        if (s is null) return ativos;

        // Carro "sob carga"? (motor puxando). Pós-spec v2 cada alerta tem seu gate:
        // Pobre = giro≥3500 OU tps≥50; Rica = giro>3000 E tps>40 (carga real); Bateria =
        // gate antigo (giro≥3000 OU tps≥15). Segurança (água, óleo) NÃO depende disto.
        // 07/12/2026 (Flávio, painel p1fast-tela-meio-alertas-sensores-2312): pobre SÓ com o pé embaixo (TPS > 50%).
        // O giro alto sem pé (corte de combustível) lê pobre de verdade sem defeito — não conta mais. Sem TPS = não dispara.
        var cargaPobre = s.TpsPct is { } tpp && tpp > l.PobreCargaTpsMin;
        var cargaRica = (s.Rpm is { } rr && rr > l.RicaCargaRpmMin)
                     && (s.TpsPct is { } trr && trr > l.RicaCargaTpsMin);
        var cargaBateria = (s.Rpm is { } rb && rb >= l.CargaRpmMin)
                        || (s.TpsPct is { } tb && tb >= l.CargaTpsPctMin);

        // Motor (água da refrigeração) — sempre vale (superaquece parado também).
        // "Temperatura Motor Subindo" (aquecendo) fixo saiu na Fase 1 (spec v2, Flávio 04/07);
        // volta como IA de padrão histórico na Fase 2. Aqui só o QUENTE fixo (Bubi opera frio, 70).
        if (s.WaterTempC is { } water && water >= l.WaterMaxC) ativos.Add("MOTOR_QUENTE");

        // Óleo — BIT de alarme em QUALQUER rpm (spec v2: gate de rpm removido; NÃO é valor de
        // pressão). A salvaguarda de PARTIDA (suprime o pico dos ~2s ao ligar) vem no bloco 2b.
        if (s.BaixaPressaoOleo == true
            || (s.OilPressBar is { } op && s.Rpm is { } rpo && rpo > l.OilPressMinRpm && op < l.OilPressMinBar))
            ativos.Add("OLEO_BAIXO");
        if (s.OilTempC is { } ot && ot > l.OilTempMaxC) ativos.Add("OLEO_QUENTE");

        // Lambda (mistura) — só com leitura FISICAMENTE plausível (0.3–1.6). Lambda 0.0 (ou fora
        // da faixa) = sonda WB ausente/em falha, NÃO 0.0 de mistura — nunca dispara falso (§9;
        // M3 da auditoria 2026-07-02). Pobre e rica têm gates de carga distintos (spec v2).
        if (s.Lambda is { } lambda && lambda is >= 0.3 and <= 1.6)
        {
            if (cargaPobre && lambda > l.LambdaPobre) ativos.Add("MISTURA_POBRE");
            if (cargaRica  && lambda < l.LambdaRica)  ativos.Add("MISTURA_RICA");
        }

        // Cilindros desbalanceados → FALHANDO
        if (s.FuelInjectionBalanced == false) ativos.Add("FALHANDO");

        // Bateria — só sob carga (em marcha lenta/parado cai sozinha)
        if (cargaBateria && s.BatteryV is { } bat && bat < l.BatteryMinV) ativos.Add("BATERIA");

        // Combustível: os 2 alertas SAÍRAM na spec v2 (Flávio 04/07) — não há medição real de
        // combustível na injeção, nunca teriam base. Os bits do T4000 continuam sendo lidos em
        // AmostraAlerta (plumbing do parser), mas não levantam mais alerta.

        // Pneu / câmbio (sensores a instalar)
        if (s.TireTempC is { } tt && tt > l.TireTempMaxC) ativos.Add("PNEU_QUENTE");
        if (s.CambioTempC is { } ct && ct > l.CambioTempMaxC) ativos.Add("CAMBIO_QUENTE");
        if (s.TirePressBar is { } tp && tp < l.TirePressMinBar) ativos.Add("PRESSAO_PNEU");

        return ativos;
    }
}

/// <summary>
/// Orquestrador: mantém o conjunto de alertas ativos e entrega a mensagem de
/// maior gravidade pra tela. Port fiel da classe AlertasCriticos do JS
/// (ingestT4000 / getAtivos com ordem de gravidade + estágio / getMensagemPrincipal).
/// </summary>
public sealed class AlertasCriticos
{
    private readonly AlertaLimites _limits;
    private readonly HashSet<string> _ativos = new();
    private readonly HashSet<string> _manuais = new();

    // Fase 2 — aprendizes de padrão histórico por canal de temperatura. O teto de aprendizado
    // de cada um é ligado à trava dura correspondente do AvaliarT4000 (o superaquecimento real
    // que a trava pega não pode se ensinar como "normal"), sem duplicar o número.
    private readonly AprendizadoTemperatura _aprMotor;
    private readonly AprendizadoTemperatura _aprPneu;
    private readonly AprendizadoTemperatura _aprCambio;

    public AlertasCriticos(AlertaLimites? limits = null, AprendizadoLimites? aprendizado = null)
    {
        _limits = limits ?? AlertaLimites.Default;
        var apr = aprendizado ?? AprendizadoLimites.Default;
        _aprMotor  = new AprendizadoTemperatura(apr.Motor  with { TetoAprendidoC = _limits.WaterMaxC });
        _aprPneu   = new AprendizadoTemperatura(apr.Pneu   with { TetoAprendidoC = _limits.TireTempMaxC });
        _aprCambio = new AprendizadoTemperatura(apr.Cambio with { TetoAprendidoC = _limits.CambioTempMaxC });
    }

    /// <summary>Máxima normal da água aprendida agora (°C) — pra telemetria/UI.</summary>
    public double MotorMaximaNormalC => _aprMotor.MaximaNormalC;

    /// <summary>Limite atual do aviso "Temperatura Motor Subindo" (°C).</summary>
    public double MotorLimiteSubindoC => _aprMotor.LimiteSubindoC;

    /// <summary>Confiança 0..1 do aprendizado da água.</summary>
    public double MotorConfianca => _aprMotor.Confianca;

    /// <summary>Exporta o estado aprendido dos 3 canais (a "história gravada" pra persistir entre sessões).</summary>
    public AprendizadoSnapshot ExportarAprendizado() =>
        new(_aprMotor.ExportarEstado(), _aprPneu.ExportarEstado(), _aprCambio.ExportarEstado());

    /// <summary>Restaura o estado aprendido (idempotente). Chamar ao abrir a sessão, com o snapshot salvo.</summary>
    public void ImportarAprendizado(AprendizadoSnapshot? snap)
    {
        if (snap is null) return;
        _aprMotor.ImportarEstado(snap.Motor);
        _aprPneu.ImportarEstado(snap.Pneu);
        _aprCambio.ImportarEstado(snap.Cambio);
    }

    // Estado temporal da histerese (bloco 2b). _ligadoDesdeT = instante em que o motor
    // passou a rodar continuamente (pra suprimir o pico de óleo da partida). _ricaDesdeT =
    // instante em que a mistura rica começou (pra exigir ≥1s de persistência).
    private double? _ligadoDesdeT;
    private double? _ricaDesdeT;
    private double? _pobreDesdeT;   // idem pra mistura POBRE (≥1s contínuo — decisão Flávio 2026-07-10)
    // Último tSeg visto pela histerese, pra detectar GAP (motor emudeceu — USB/motor caíram
    // juntos, as amostras PARARAM). Sem isto, a religada pós-stall pula a supressão da partida:
    // _ligadoDesdeT retém o instante ANTIGO ⇒ passouDaPartida já verdadeiro ⇒ ÓLEO BAIXO falso no
    // pico da partida. (A amostra vazia do VigiarFontes chega sem tSeg, então não zera nada aqui.)
    private double? _ultimoTHisterese;

    /// <summary>Ingere uma amostra. Passe <paramref name="tSeg"/> (relógio monotônico em
    /// segundos) pra ligar a histerese temporal do óleo e da mistura rica (bloco 2b); sem
    /// ele, avalia cru por amostra (comportamento antigo).</summary>
    public void IngestT4000(AmostraAlerta sample, double? tSeg = null)
    {
        var ids = CatalogoAlertas.AvaliarT4000(sample, _limits);
        if (tSeg is { } t)
        {
            AplicarHisterese(ids, sample, t);
            AplicarAprendizado(ids, sample, t);
        }
        Set(ids);
    }

    // Fase 2 — a "parte inteligente". Alimenta os aprendizes e, quando um canal fica ACIMA do
    // padrão do carro de forma consistente, levanta o aviso ANTECIPADO ("...Subindo/Aquecendo").
    // Motor (água) está ativo; pneu/câmbio só aprendem/disparam quando a amostra tiver o sensor
    // (TireTempC/CambioTempC null hoje → nada muda). O "aquecendo" nunca aparece junto do "quente"
    // do mesmo canal (a trava dura vence). Precisa de relógio (tSeg) — sem ele, não há Fase 2.
    private void AplicarAprendizado(List<string> ids, AmostraAlerta s, double t)
    {
        var rodando = s.Rpm is { } rpm && rpm >= _limits.MotorLigadoRpmMin;

        var motor = _aprMotor.Avaliar(s.WaterTempC, rodando, t);
        if (motor.Subindo && !ids.Contains("MOTOR_QUENTE")) ids.Add("MOTOR_AQUECENDO");

        var pneu = _aprPneu.Avaliar(s.TireTempC, rodando, t);
        if (pneu.Subindo && !ids.Contains("PNEU_QUENTE")) ids.Add("PNEU_AQUECENDO");

        var cambio = _aprCambio.Avaliar(s.CambioTempC, rodando, t);
        if (cambio.Subindo && !ids.Contains("CAMBIO_QUENTE")) ids.Add("CAMBIO_AQUECENDO");
    }

    // Filtra os ids crus pela histerese temporal (spec v2, bloco 2b). Óleo: alarma só depois
    // de ~2s de motor rodando (o pico da partida some; depois é instantâneo em qualquer rpm,
    // sem atrasar alarme real na pista). Rica: exige ≥1s contínuo de mistura rica.
    private void AplicarHisterese(List<string> ids, AmostraAlerta s, double t)
    {
        // GAP de amostras maior que a própria janela de supressão da partida ⇒ não dá pra afirmar
        // que o motor rodou contínuo (ex.: stall + religada, ou USB que caiu junto). REARMA a
        // supressão da partida (e a persistência da rica) — senão a religada dispara ÓLEO BAIXO
        // falso no pico. O silêncio real (motor mudo) chega pelo VigiarFontes sem tSeg, e a volta
        // do motor traz um tSeg bem à frente do último — é isso que este gap pega.
        if (_ultimoTHisterese is { } prev && t - prev > _limits.OleoPartidaSupressaoS)
        {
            _ligadoDesdeT = null;
            _ricaDesdeT   = null;
            _pobreDesdeT  = null;
        }
        _ultimoTHisterese = t;

        var ligado = s.Rpm is { } rpm && rpm >= _limits.MotorLigadoRpmMin;
        if (ligado) _ligadoDesdeT ??= t; else _ligadoDesdeT = null;
        var passouDaPartida = _ligadoDesdeT is { } d && t - d >= _limits.OleoPartidaSupressaoS;
        if (!passouDaPartida) ids.Remove("OLEO_BAIXO");

        if (ids.Contains("MISTURA_RICA"))
        {
            _ricaDesdeT ??= t;
            if (t - _ricaDesdeT.Value < _limits.RicaPersistenciaMinS) ids.Remove("MISTURA_RICA");
        }
        else _ricaDesdeT = null;

        // Pobre: mesma regra da Rica (decisão Flávio 2026-07-10) — mata o falso do freio motor
        // em giro alto (transitório de 1 amostra); mistura pobre REAL persiste e continua subindo.
        if (ids.Contains("MISTURA_POBRE"))
        {
            _pobreDesdeT ??= t;
            if (t - _pobreDesdeT.Value < _limits.PobrePersistenciaMinS) ids.Remove("MISTURA_POBRE");
        }
        else _pobreDesdeT = null;
    }

    public void RaiseManual(string id) { _manuais.Add(id); _ativos.Add(id); }
    public void ClearManual(string id) { _manuais.Remove(id); _ativos.Remove(id); }

    /// <summary>Ativos em ordem de gravidade; desempate pelo estágio pior (QUENTE antes de AQUECENDO).</summary>
    public IReadOnlyList<string> GetAtivos()
    {
        return _ativos
            .OrderBy(id => OrdemGravidade(id))
            .ThenBy(id => Estagio(id))
            .ToList();
    }

    /// <summary>O alerta de maior gravidade pra tela (ou null).</summary>
    public AlertaMensagem? GetMensagemPrincipal()
    {
        var ativos = GetAtivos();
        if (ativos.Count == 0) return null;
        if (!CatalogoAlertas.Todos.TryGetValue(ativos[0], out var a)) return null;
        var tipo = a.Gravidade is AlertaGravidade.Super or AlertaGravidade.Critico
            ? MsgTipo.Grave
            : MsgTipo.Comunicacao;
        return new AlertaMensagem(a.Id, a.Texto, a.Gravidade, tipo, ativos.Count - 1);
    }

    // ── internos ──

    private void Set(List<string> ids)
    {
        // Substitui só os automáticos conhecidos; não mexe nos manuais.
        foreach (var id in CatalogoAlertas.Automaticos)
        {
            var deveria = ids.Contains(id);
            var ja = _ativos.Contains(id);
            if (deveria && !ja) _ativos.Add(id);
            else if (!deveria && ja && !_manuais.Contains(id)) _ativos.Remove(id);
        }
    }

    private static int OrdemGravidade(string id) =>
        CatalogoAlertas.Todos.TryGetValue(id, out var a)
            ? a.Gravidade switch
            {
                AlertaGravidade.Super   => 0,
                AlertaGravidade.Critico => 1,
                AlertaGravidade.Atencao => 2,
                _                       => 3,
            }
            : 3;

    private static int Estagio(string id) => id switch
    {
        "MOTOR_QUENTE" => 0, "MOTOR_AQUECENDO" => 1,
        "PNEU_QUENTE" => 0, "PNEU_AQUECENDO" => 1,
        "CAMBIO_QUENTE" => 0, "CAMBIO_AQUECENDO" => 1,
        _ => 9,
    };
}

/// <summary>
/// PARADA IMEDIATA na tela do meio (Flávio 07/12/2026, painel p1fast-tela-meio-alertas-sensores-2312): estes alertas deixam
/// o MONITOR CENTRAL todo vermelho com o nome em branco, por cima de tudo, enquanto a condição existir. Os outros (mistura
/// rica, falha cilindros, bateria, desconectou, aquecendo) ficam só no notebook. Ordem = o que quebra mais rápido primeiro.
/// </summary>
public static class AlertasParada
{
    public static readonly IReadOnlyList<(string Id, string Texto)> Ordem = new[]
    {
        ("OLEO_BAIXO", "ÓLEO BAIXO"),
        ("MOTOR_QUENTE", "MOTOR QUENTE"),
        ("OLEO_QUENTE", "ÓLEO QUENTE"),
        ("MISTURA_POBRE", "MISTURA POBRE"),
        ("CAMBIO_QUENTE", "CÂMBIO QUENTE"),
        ("PRESSAO_PNEU", "PRESSÃO PNEU"),
        ("PNEU_QUENTE", "PNEU QUENTE"),
    };

    /// <summary>Textos de parada ativos, na ordem acima (vazio = tela do meio normal).</summary>
    public static IReadOnlyList<string> Textos(IEnumerable<string> ativos)
    {
        var set = new HashSet<string>(ativos ?? Array.Empty<string>());
        return Ordem.Where(o => set.Contains(o.Id)).Select(o => o.Texto).ToList();
    }
}
