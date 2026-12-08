// CockpitOrchestrator — o "maestro" que junta as 5 peças do cérebro e comanda
// o CockpitState a partir do dado real, ao vivo:
//   motor  -> luz de marcha (Bubi) + alertas (mensagem)
//   GPS    -> em qual curva está (TrechoDetector) + bolinha do ápice (Ghost) +
//            ao fechar a curva: diferença de tempo vs a passagem de referência
//            (a MELHOR passagem por aquela curva) -> frase do coach (acao)
//
// É a cola que o MainWindow (a tela) usa: a tela só observa o CockpitState; o
// maestro é quem o muta com dado real. Mesma lógica que rodará na pista.

namespace P1Fast.Cockpit.Domain;

public sealed class CockpitOrchestrator
{
    private readonly CockpitState _cockpit;
    private readonly LiveLimits _limites;
    private readonly AlertasCriticos _alertas;
    // Detector/luz de freio/mapa de segmentos: não-readonly porque uma PISTA NOVA aprendida injeta
    // seus segmentos em runtime (AplicarSegmentosAprendidos), recriando o detector interno.
    private TrechoDetector? _detector;
    private LuzFreio? _luzFreio;
    private Dictionary<string, TrechoSegmento> _segPorId;
    private bool _segmentosAprendidosAplicados;   // já injetou trechos de pista nova? (idempotente)
    private bool _gpsJaAlimentado;                // IngestGps já rodou? (catraca: detector ativo nunca é substituído)

    // Buffer da passagem atual (pra fechar a curva e comparar com a referência).
    // Referência por curva = a MELHOR passagem histórica (menor tempo), atualizada
    // quando uma passagem mais rápida acontece (decisão Flávio 25/06).
    private readonly Dictionary<string, Passagem> _referencias = new();
    private readonly Dictionary<string, double> _refTempos = new(); // tempo (s) da melhor passagem por curva
    private readonly List<(double Lat, double Lng, double Kmh, double T, double CumDist, string Sub)> _buf = new();
    private string? _segAtual;
    private string _subAtual = "entrada";
    private double _cumDist;
    private AmostraGps? _lastGps;

    // Marcos REAIS da passagem: instantes da freada e do ápice (mesmo relógio do buffer, gps.T).
    // Usados pra (H4) re-etiquetar os subs no fechamento — o sub 'saida' passa a existir de
    // verdade (port do "conserto 11/06" web, retagSubsPorEventos/acharVminBuffer) — e pra
    // (M2) congelar o ângulo do ápice NO cruzamento, não no instante da saída.
    private double? _freadaT, _apiceT;
    // Item 4 (ordem de 27/10): ápice REAL = pico do G lateral (evento "apice-pelo-g"). Quando existe, é ele que
    // separa freio/ápice no H4; sem G segue o cruzamento geométrico. A bolinha (_apiceAngulo/_apiceDist) não muda.
    private double? _apiceGT;
    private TrechoEvento? _saidaComResumo; // "saida-cruzou" da passagem (traz o resumo da curva pelo G)
    private double? _apiceAngulo, _apiceDist;

    // Velocidades/medidas reais de referência por curva (da melhor passagem), pra comparar e colorir.
    private readonly Dictionary<string, (double? Ent, double? Fre, double? Api, double? Sai)> _refPontos = new();
    private double? _pEnt, _pFre, _pApi, _pSai; // o que está sendo medido na passagem atual

    // Vmin por curva (Flávio 2026-07-03): velocidade MÍNIMA carregada no trecho. _vminCorrente =
    // menor kmh da passagem ATUAL (ao vivo); _refVmin = o vmin da MELHOR passagem (referência de
    // cor — verde se carregou >= a melhor, vermelho se menos).
    private double _vminCorrente = double.PositiveInfinity;
    private readonly Dictionary<string, double> _refVmin = new();

    // Resultado real por curva (pra barra de stint): "faster"/"slower"/"neutral".
    private readonly Dictionary<string, string> _estadoTrecho = new();

    // RECORDE ABSOLUTO (histórico, persistido) por trecho — em SEGUNDOS. Semeado pela UI a partir do
    // ArmazemRecordes local no início da sessão (item 3.6). Distingue "Recorde" (bateu o histórico) de
    // "Melhor Stint" (bateu só o melhor DESTA sessão): sem esta semente o coach só sabia o melhor da
    // sessão e a frase "Melhor Stint" era código morto. No replay a semente vem vazia (armazém em
    // memória) → sem recorde absoluto → 1º grande ganho vira "Recorde", como antes.
    private readonly Dictionary<string, double> _recordeAbsolutoTrechoS = new();

    // Os 2 números grandes do painel do notebook comparam com a MESMA curva na MELHOR VOLTA
    // (Flávio 2026-10-28): freada (m) à esquerda, saída (km/h) à direita. A UI semeia a referência
    // gravada ao abrir e fecha cada volta no cruzamento da linha (FecharVolta).
    private readonly ReferenciaMelhorVolta _melhorVolta = new();

    /// <summary>Referência da melhor volta em uso (tempo + curvas) — a UI grava quando muda.</summary>
    public ReferenciaMelhorVolta MelhorVolta => _melhorVolta;

    // Cartão do delta (Flávio 2026-10-30): o número contínuo (volta corrente × melhor volta no mesmo
    // ponto do traçado) e a hora do GPS em que a volta começou, no cruzamento interpolado da linha
    // (null = ainda não cruzou nesta sessão: volta de saída do box, sem delta).
    private readonly DeltaAoVivo _deltaAoVivo = new();
    // Linha de chegada do cruzamento interpolado: Brasília; na pista nova a linha aprendida não chega
    // ao maestro e a volta começa no último fix (AplicarSegmentosAprendidos zera).
    private LinhaGps? _linhaChegada = new(PistaBrasilia.ChegadaA, PistaBrasilia.ChegadaB);

    /// <summary>Traço da melhor volta em uso (a régua do delta ao vivo) — a UI grava quando muda;
    /// null = referência sem traço (o cartão usa a régua provisória ou cai no delta por fim de curva).</summary>
    public TracoVolta? TracoMelhorVolta { get; private set; }

    /// <summary>Régua provisória do delta (DeltaAoVivo.Escalado): o tempo da volta da sessão cujo traço, esticado
    /// para o tempo da melhor volta, faz o número andar enquanto a melhor volta não tem traço. Nunca é gravada
    /// (não é o traço da melhor volta). null = nenhuma.</summary>
    public double? ReguaProvisoriaMs { get; private set; }

    // VOLTA IDEAL (Flávio 2026-11-04): a melhor passagem de cada trecho, de qualquer volta, junta numa volta só
    // (VoltaIdeal). Pronta = ELA é a referência das curvas: curvas dos 2 números e ponto das luzes de freio. Sem ela
    // (pista nova, nenhuma volta limpa ainda, ou ideal mais lenta que uma melhor volta antiga gravada sem traço) = a
    // melhor volta, como antes.
    // CARTÃO DO DELTA (Flávio 2026-12-06: «na tela do monitor do cockpit o delta daquela volta com a melhor volta
    // histórica»): a régua do número e o tempo da linha de baixo são SEMPRE a melhor volta real — a ideal não entra
    // mais no cartão.
    private VoltaIdeal? _voltaIdeal;

    // DELTA DO TRECHO do monitor central (Flávio 2026-12-06, painel p1fast-delta-trecho-central-1210): trecho atual × a melhor
    // passagem daquele trecho (a fatia da volta ideal), ao vivo; resultado parado 2 s na saída. Nasce com os trechos da pista.
    private DeltaTrecho? _deltaTrecho;

    /// <summary>A volta ideal deste carro nesta pista (null = pista sem trechos).</summary>
    public VoltaIdeal? VoltaIdeal => _voltaIdeal;

    /// <summary>true = a referência do piloto agora é a volta ideal (tem traço e não é mais lenta que a melhor volta).</summary>
    public bool ReferenciaEhIdeal
        => _voltaIdeal?.Traco is { } t && (_melhorVolta.TempoMs is not { } melhor || t.TempoMs <= melhor + 1);

    /// <summary>Tempo da referência das curvas: o da volta ideal quando ela é a referência; senão o da melhor volta.
    /// NÃO é a régua do cartão do delta (essa é sempre a melhor volta real: TempoMelhorVoltaMs).</summary>
    public double? TempoReferenciaMs => ReferenciaEhIdeal ? _voltaIdeal!.Traco!.TempoMs : _melhorVolta.TempoMs;

    /// <summary>Régua do cartão do delta e tempo da linha de baixo dele: a melhor volta real (Flávio 2026-12-06).</summary>
    public double? TempoMelhorVoltaMs => _melhorVolta.TempoMs;

    /// <summary>true = a última volta fechada melhorou algum trecho da volta ideal (a UI grava).</summary>
    public bool VoltaIdealMudou { get; private set; }

    // Freada/saída da curva na referência: a da fatia vencedora da volta ideal; sem ela, a da melhor volta.
    private ReferenciaCurva? ReferenciaDaCurva(string segId)
        => ReferenciaEhIdeal && _voltaIdeal!.Obter(segId)?.Curva is { } c ? c : _melhorVolta.Obter(segId);

    /// <summary>Carrega a volta ideal gravada (UI, depois de SemearMelhorVolta). A melhor volta com traço também
    /// entra nela (só melhora). Devolve true se a ideal ficou melhor que a gravada (a UI grava de novo).</summary>
    public bool SemearVoltaIdeal(EstadoVoltaIdeal? estado)
    {
        if (_voltaIdeal is null) return false;
        _voltaIdeal.Semear(estado);
        var mudou = TracoMelhorVolta is { } t && _voltaIdeal.AplicarVolta(t.TempoMs, t.Pontos, _melhorVolta.Curvas);
        UsarReguaIdeal();
        AtualizarContagem();
        return mudou;
    }

    // Ideal pronta = ponto das luzes. A régua do cartão do delta NÃO muda: é a melhor volta real (2026-12-06).
    private void UsarReguaIdeal()
    {
        if (!ReferenciaEhIdeal) return;
        MirarLuzNaMelhorVolta();
    }

    /// <summary>Semeia a referência gravada da melhor volta (UI, ao abrir a sessão / trocar de pista).
    /// O traço só vale se é DA volta que é a referência (mesmo tempo).</summary>
    public void SemearMelhorVolta(double? tempoMs, IReadOnlyDictionary<string, ReferenciaCurva>? curvas, TracoVolta? traco = null)
    {
        _melhorVolta.Semear(tempoMs, curvas);
        MirarLuzNaMelhorVolta();
        var daMesmaVolta = traco is not null && _melhorVolta.TempoMs is { } refMs && Math.Abs(traco.TempoMs - refMs) < 1;
        TracoMelhorVolta = _deltaAoVivo.Semear(daMesmaVolta ? traco : null) ? traco : null;
        ReguaProvisoriaMs = null;
        _cockpit.SetDeltaVolta(DeltaVoltaInfo.Vazio());
        AtualizarContagem();
    }

    /// <summary>Fecha a volta no cruzamento da linha (tempoMs null = cruzamento que não fecha volta
    /// válida). Devolve true quando esta volta virou a nova referência — a UI então grava (o tempo, as
    /// curvas e o traço). O cartão do delta mostra o tempo desta volta × o da melhor (antes de ela virar
    /// a referência), e a volta seguinte começa a contar do cruzamento.</summary>
    public bool FecharVolta(double? tempoMs)
    {
        var traco = _deltaAoVivo.FecharVolta(_linhaChegada);
        _posContagem.FecharVolta(_linhaChegada);
        // Instante interpolado da linha: o DeltaTrecho fecha nele o último trecho e começa a LARGADA (lá embaixo, DEPOIS de
        // esta volta entrar na ideal — 06/12: antes daqui, a largada comparava com a melhor de ANTES desta volta).
        var tLinhaTrecho = _deltaAoVivo.InicioVoltaT;
        // Freada/saída das curvas DESTA volta (a volta ideal guarda as da fatia que vencer) — antes de fechar, que zera.
        var curvasDaVolta = _melhorVolta.VoltaCorrente.ToDictionary(kv => kv.Key, kv => kv.Value);
        if (tempoMs is { } t && TempoMelhorVoltaMs is { } melhor)
        {
            var delta = DeltaVoltaInfo.Comparar(t, melhor);
            if (delta.Centesimos is not null) _cockpit.SetDeltaVolta(delta);
        }
        var virou = _melhorVolta.FecharVolta(tempoMs);
        if (virou)
        {
            MirarLuzNaMelhorVolta();
            // O traço desta volta vira a régua; traço ruim (buraco de GPS, volta sem início) = referência
            // SEM traço — nunca o traço da volta antiga, que é de outro tempo.
            var nova = traco is not null && tempoMs is { } tv ? new TracoVolta(tv, traco) : null;
            TracoMelhorVolta = _deltaAoVivo.TrocarReferencia(nova) ? nova : null;
            ReguaProvisoriaMs = null;
        }
        else if (TracoMelhorVolta is null && traco is not null && tempoMs is { } tv
                 && tv >= ArmazemRecordes.VoltaMinimaPlausivelMs && (ReguaProvisoriaMs is not { } rp || tv < rp)
                 && _melhorVolta.TempoMs is { } melhorMs && DeltaAoVivo.Escalado(new TracoVolta(tv, traco), melhorMs) is { } provisoria)
        {
            // A melhor volta não tem traço: a volta mais rápida da sessão empresta o desenho até ela ganhar o seu.
            _deltaAoVivo.TrocarReferencia(provisoria);
            ReguaProvisoriaMs = tv;
        }

        // Volta ideal: cada trecho desta volta mais rápido que o melhor daquele trecho entra nela.
        VoltaIdealMudou = _voltaIdeal is not null && traco is not null && tempoMs is { } ti
                          && ti >= ArmazemRecordes.VoltaMinimaPlausivelMs && _voltaIdeal.AplicarVolta(ti, traco, curvasDaVolta);
        UsarReguaIdeal();
        // A linha fecha o último trecho (resultado parado 2 s; a melhor passagem dele já estava guardada na entrada, e a
        // ideal troca o objeto, nunca o altera) e começa a LARGADA contra a melhor largada de TODAS as voltas, esta inclusive
        // (painel 1210 = 1A). Achado da prova ponta a ponta com a sessão real de Brasília (21/06); teste VI_11.
        if (tLinhaTrecho is { } tLinha) _deltaTrecho?.CruzouLinha(tLinha);
        AtualizarContagem();
        return virou;
    }

    // Regra do Flávio (06/12/2026, olhando a tela central): «a troca de marcha, no ponto máximo de potência, ela nunca acontece
    // quando a gente freia [...] para a troca de marcha avançando, nunca é junto com shift light de freio». Com a contagem de 10 s
    // do freio, a troca sumia o fim da reta inteiro (auditoria 06/12 ~19h50: freio aceso 56% do tempo; em 5 retas a troca acesa
    // apagou no início da contagem). DECISÃO DELE, painel p1fast-troca-na-contagem-freio-1954 = C (06/12 ~20h25): «a troca some só
    // quando o carro já está na última marcha (não há para onde subir) e no pisca do ponto». Então:
    //   - no PISCA do ponto de freada (os 540 ms em que as telas piscam o freio) a troca de avanço some sempre;
    //   - durante a CONTAGEM, a troca some só na última marcha; com marcha para subir, ela aparece junto;
    //   - sem a marcha da FuelTech ou sem o número de marchas do câmbio (--marchas=N), fica como antes: some a contagem inteira.
    // A sirene de giro acima do limite (Overrev) não é troca de avanço: segue. Testes TF_01–TF_07.
    private (ShiftMode Modo, int Nivel) _trocaCalculada = (ShiftMode.Off, 0);

    /// <summary>Marchas à frente do câmbio do carro (--marchas=N). null = não informado: a troca some a contagem inteira.</summary>
    public int? UltimaMarcha { get; set; }

    /// <summary>Duração do pisca do ponto de freada nas duas telas (BeginBrakeRealFlash: 90 ms × 6 passos).</summary>
    public const double PiscaFreioMs = 540;

    private int? _marchaAtual;
    private bool _piscando;
    private double _tPiscaMs;

    /// <summary>A marcha engatada que a FuelTech manda (1..10 à frente; N, R, P ou sem leitura = null).</summary>
    public void InformarMarcha(int? marcha)
    {
        var m = marcha is >= 1 and <= 10 ? marcha : null;
        if (m == _marchaAtual) return;
        _marchaAtual = m;
        AplicarTroca();
    }

    private bool TemMarchaParaSubir => UltimaMarcha is int u && _marchaAtual is int m && m < u;

    private void AplicarTroca()
    {
        var (modo, nivel) = _trocaCalculada;
        var avanco = modo is ShiftMode.Lit or ShiftMode.Fire;
        var esconde = avanco && (_piscando || (_cockpit.Get().Freio.Lit > 0 && !TemMarchaParaSubir));
        if (esconde) _cockpit.ApplyShift(ShiftMode.Off, 0);
        else _cockpit.ApplyShift(modo, nivel);
    }

    // As luzes laterais miram o MESMO ponto que o número da esquerda compara.
    // Contagem da luz do freio (Flávio 06/12/2026, ContagemFreio): a linha do tempo é a da referência das curvas — a volta ideal
    // (melhor passagem de cada trecho) quando pronta, senão a melhor volta com traço — e os pontos de freada são os mesmos que a
    // LuzFreio mira (MirarLuzNaMelhorVolta). Chamada sempre que a referência pode ter mudado.
    private readonly DeltaAoVivo _posContagem = new();
    private readonly ContagemFreio _contagem = new();
    private readonly SubidaDeUmaLuz _subidaFreio = new();

    private void AtualizarContagem()
    {
        if (_luzFreio is null) { _contagem.Definir(null, Array.Empty<TrechoSegmento>(), new Dictionary<string, ReferenciaCurva>(), _ => 0); return; }
        // O ponto de cada curva é o MESMO que a LuzFreio mira (PontoMirado: melhor volta/ideal → melhor passagem → 50 m do ápice):
        // curva sem freada gravada na referência continua tendo luz (achado na sessão real: a volta que saiu do box não tinha a da Curva 01).
        var curvas = _segPorId.Keys.ToDictionary(id => id, id => new ReferenciaCurva(_luzFreio.PontoMirado(id), null));
        var traco = ReferenciaEhIdeal ? _voltaIdeal!.Traco : TracoMelhorVolta;
        if (!_posContagem.TrocarReferencia(traco)) traco = null;
        _contagem.Definir(traco, _segPorId.Values.ToList(), curvas, _luzFreio.ReacaoS);
    }

    private void MirarLuzNaMelhorVolta()
    {
        if (_luzFreio is null) return;
        foreach (var (seg, c) in _melhorVolta.Curvas)
            if (c.FreadaM is { } f) _luzFreio.DefinirPontoMelhorVolta(seg, f);
        if (ReferenciaEhIdeal)
            foreach (var (seg, c) in _voltaIdeal!.Curvas)
                if (c.FreadaM is { } f) _luzFreio.DefinirPontoMelhorVolta(seg, f);
    }

    /// <summary>Semeia o recorde ABSOLUTO (histórico) de um trecho, em segundos — a UI chama uma vez,
    /// no início da sessão, a partir do ArmazemRecordes local. Só a UI conhece a persistência; o
    /// cérebro segue puro. (Flávio 2026-07-09, item 3.6.)</summary>
    public void SemearRecordeTrecho(string segId, double tempoS)
    {
        if (string.IsNullOrEmpty(segId) || double.IsNaN(tempoS) || double.IsInfinity(tempoS) || tempoS <= 0) return;
        _recordeAbsolutoTrechoS[segId] = tempoS;
    }

    // Vigia das FONTES (H2/M1): lembra o estado de silêncio do motor/GPS pra agir só na
    // TRANSIÇÃO (não a cada tick) — evita re-emitir mensagem sem mudança.
    private bool _motorMudo, _gpsMudo;
    public string EstadoDoTrecho(string segId) => _estadoTrecho.GetValueOrDefault(segId, "");
    public string? CurvaAtualId => _segAtual;

    /// <summary>Disparado ao FECHAR uma passagem por um trecho, com os dados dela (tempo +
    /// entrada/frenagem/ápice/saída/Vmin). A UI monta os metadados (sessão/pista/relógio) e tenta
    /// bater cada recorde independente no ArmazemRecordes local (Flávio 2026-07-06). Aditivo: o
    /// cérebro segue PURO (sem I/O nem relógio); quem persiste é a UI.</summary>
    public event Action<DadosPassagem>? PassagemFechada;

    // Cortes da chuva térmica (parametrizáveis por carro — default Bubi).
    private readonly CortesChuvaTermica _cortesChuva;

    // Antecipação da luz de marcha pelo tempo de reação do piloto (Onda 7, Flávio 2026-07-07).
    // A luz mira 6.050 (potência máxima); o PilotReaction adianta o ponto VISUAL pela reação
    // aprendida, e aprende observando as trocas (queda do giro — o USB não dá a marcha).
    private readonly LuzMarchaAntecipacao _antecipacao = new();
    private static readonly double AlvoTrocaRpm = ShiftLightModos.PerfilBubi.PicoPotenciaRpm; // 6.050

    public CockpitOrchestrator(CockpitState cockpit, IReadOnlyList<TrechoSegmento>? segments = null, LiveLimits? limites = null, CortesChuvaTermica? cortesChuva = null,
        AlertaLimites? alertaLimites = null, AprendizadoLimites? aprendizadoLimites = null)
    {
        // alertaLimites/aprendizadoLimites: limites DESTE carro (item 4 da Fase 2). O notebook os obtém
        // com LimitesDoCarro.De(configuracoes.overrides) ao abrir a sessão; null = defaults do sistema.
        _cockpit = cockpit ?? throw new ArgumentNullException(nameof(cockpit));
        _limites = limites ?? LiveLimits.Bubi;
        _cortesChuva = cortesChuva ?? CortesChuvaTermica.Bubi;
        _alertas = new AlertasCriticos(alertaLimites, aprendizadoLimites);
        _segPorId = segments?.ToDictionary(s => s.Id, s => s) ?? new();
        if (segments is { Count: > 0 })
        {
            _detector = new TrechoDetector(segments, OnTrechoEvento);
            _luzFreio = new LuzFreio(segments);
            _voltaIdeal = new VoltaIdeal(segments);
            _deltaTrecho = new DeltaTrecho(segments, id => _voltaIdeal?.Obter(id));
        }
    }

    /// <summary>
    /// Injeta os segmentos APRENDIDOS de uma pista nova (mapeamento automático) OU carregados de
    /// uma pista já conhecida (D2), recriando o TrechoDetector/LuzFreio internos — a mesma ORIGEM
    /// que o construtor usa, só que em runtime. A partir daí delta/bolinha/luz de freio/recordes de
    /// trecho ligam sozinhos quando o GPS entra (é o que já acontece quando há segmentos).
    ///
    /// SEGURANÇA (Brasília hardcoded VENCE) — DUAS travas:
    /// 1) disciplina de chamador: a fiação da UI só aciona isto FORA da caixa de Brasília (o
    ///    PistaCoordenador é INERTE dentro dela — nunca emite SegmentosProntos lá);
    /// 2) CATRACA MECÂNICA: se o maestro JÁ recebeu GPS (IngestGps rodou = o detector da pista
    ///    configurada está ATIVO, estamos rodando NELA), a injeção é RECUSADA — nenhum chamador,
    ///    hoje ou futuro, substitui os trechos validados no meio de uma sessão em Brasília. Fora
    ///    de Brasília nenhum fix chega ao maestro antes da injeção (o filtro barra), então a
    ///    trava não atrapalha o caso legítimo.
    /// E é IDEMPOTENTE: injeta uma vez só (nunca re-substitui). Chamar na thread do maestro (a da UI).
    /// Devolve true se injetou; false se recusou (detector ativo, já injetado ou lista vazia).
    /// </summary>
    public bool AplicarSegmentosAprendidos(IReadOnlyList<TrechoSegmento> segmentos)
    {
        if (segmentos is null || segmentos.Count == 0) return false;
        if (_gpsJaAlimentado) return false;                // detector ATIVO (pista configurada em uso) — nunca substitui
        if (_segmentosAprendidosAplicados) return false;   // já aprendeu — não re-substitui
        _segmentosAprendidosAplicados = true;
        _segPorId = segmentos.ToDictionary(s => s.Id, s => s);
        _detector = new TrechoDetector(segmentos, OnTrechoEvento);
        _luzFreio = new LuzFreio(segmentos);
        _voltaIdeal = new VoltaIdeal(segmentos);   // pista nova: a ideal é dela (a UI semeia a gravada, se houver)
        _deltaTrecho = new DeltaTrecho(segmentos, id => _voltaIdeal?.Obter(id));
        MirarLuzNaMelhorVolta();   // luz nova nasce já mirando a melhor volta (se houver)
        AtualizarContagem();       // pista nova: a contagem do freio é dela
        _linhaChegada = null;      // pista nova: a linha de Brasília não vale; a volta começa no último fix
        return true;
    }

    /// <summary>Quantas curvas já têm passagem de referência (1ª volta registrada).</summary>
    public int CurvasComReferencia => _referencias.Count;

    /// <summary>Nome da curva em que o carro está agora (ou null fora de curva).</summary>
    public string? CurvaAtualNome => _segAtual is not null && _segPorId.TryGetValue(_segAtual, out var s) ? s.Nome : null;

    private static string FormatDelta(double s)
    {
        var v = s.ToString("0.00", System.Globalization.CultureInfo.InvariantCulture);
        return s >= 0 ? "+" + v : v;
    }

    // ── Motor ──────────────────────────────────────────────────────

    /// <summary>Ingere uma amostra de motor: atualiza luz de marcha + alertas + chuva térmica.
    /// <paramref name="tSeg"/> = relógio monotônico em segundos (ao vivo: Stopwatch; replay:
    /// tempo da sessão). Liga a histerese temporal do óleo/rica (bloco 2b); se null, avalia cru.</summary>
    public void IngestMotor(double rpm, AmostraAlerta alerta, double? tSeg = null)
    {
        if (_motorMudo) { _motorMudo = false; _alertas.ClearManual("SEM_DADOS"); } // motor voltou (M1)

        // Luz de marcha ANTECIPADA (Onda 7): o alvo é a potência máxima (6.050); o PilotReaction
        // adianta o ponto visual pela reação do piloto quando há relógio (tSeg) e o giro sobe. Sem
        // relógio → mapa cru (sem antecipação). A sirene (Overrev) NÃO se antecipa — segue no redline.
        var limites = _limites;
        if (tSeg is { } ts)
        {
            // Velocidade do RaceBox (25 Hz) alimenta o detector de marcha (razão giro÷km/h);
            // sem GPS ainda → 0 (aprende perfil genérico). A marcha refina a antecipação por marcha.
            var kmh = _lastGps?.Kmh ?? 0;
            // TPS (acelerador %) confirma a troca (troca vs lift/freada). Ausente → gate desligado.
            var visual = _antecipacao.IngerirEObterVisual(rpm, kmh, ts, AlvoTrocaRpm, _segAtual, tpsPct: alerta.TpsPct);
            limites = _limites with { FireThresholdRatio = visual / _limites.RedlineRpm };
        }
        var dec = LiveDataBridge.RpmToShift(rpm, limites);
        _trocaCalculada = (dec.Mode, dec.Level);
        AplicarTroca();

        // Chuva térmica (spec 2026-07-04): a fase segue a ÁGUA DO MOTOR desta amostra.
        // Sem água (sensor ausente) → Off. O escandaloso ≥70/≥80 é do AlertasCriticos.
        _cockpit.SetChuva(ChuvaTermica.Avaliar(alerta.WaterTempC, _cortesChuva));

        _alertas.IngestT4000(alerta, tSeg);
        AtualizarMensagem();
    }

    private void AtualizarMensagem()
    {
        var principal = _alertas.GetMensagemPrincipal();
        if (principal is not null) _cockpit.ShowMessage(principal.Tipo, principal.Texto);
        else _cockpit.HideMessage();
        _cockpit.SetParada(AlertasParada.Textos(_alertas.GetAtivos()));   // tela do meio toda vermelha (07/12/2026)
    }

    // ── Fase 2: história gravada do aprendizado (persistir entre sessões) ──────────
    // A "memória do que é normal naquele carro". O app (notebook) chama ImportarAprendizado
    // ao abrir a sessão (com o snapshot salvo) e ExportarAprendizado ao fechar (pra gravar).
    // A gravação em disco mora na camada do app (SessionRecorder/arquivo) — aqui é só a ponte.

    /// <summary>Snapshot do aprendizado dos canais de temperatura, pra gravar entre sessões.</summary>
    public AprendizadoSnapshot ExportarAprendizado() => _alertas.ExportarAprendizado();

    /// <summary>Restaura o aprendizado gravado (chamar ao abrir a sessão).</summary>
    public void ImportarAprendizado(AprendizadoSnapshot? snap) => _alertas.ImportarAprendizado(snap);

    // ── Onda 7: história gravada da luz de marcha (reação por marcha, entre sessões) ──────
    // O tempo de reação por marcha leva ≥10 trocas pra amadurecer; sem persistir, o piloto
    // reensina tudo a cada sessão. Mesma ponte da temperatura: o app grava/lê o snapshot.

    /// <summary>Snapshot da antecipação da luz de marcha (reação por marcha), pra gravar entre sessões.</summary>
    public PilotReactionSnapshot ExportarLuzMarcha() => _antecipacao.ExportarReacao();

    /// <summary>Restaura o aprendizado da luz de marcha (chamar ao abrir a sessão, com o snapshot salvo).</summary>
    public void ImportarLuzMarcha(PilotReactionSnapshot? snap) => _antecipacao.ImportarReacao(snap);

    /// <summary>Perfis de reação por marcha aprendidos agora (telemetria/diagnóstico).</summary>
    public IReadOnlyDictionary<string, PerfilReacao> LuzMarchaPerfis => _antecipacao.Perfis;

    /// <summary>Máxima normal da água aprendida agora (°C) — pra telemetria/diagnóstico.</summary>
    public double MotorMaximaNormalC => _alertas.MotorMaximaNormalC;

    /// <summary>Confiança 0..1 do aprendizado da temperatura da água.</summary>
    public double MotorConfianca => _alertas.MotorConfianca;

    /// <summary>Vigia ~1 Hz das FONTES (H2/M1). Quando o motor EMUDECE (sem amostra há N s),
    /// limpa os alertas automáticos do motor — senão um GRAVE (ex.: MOTOR QUENTE) CONGELA na
    /// tela sem dado vivo por trás — e levanta SEM DADOS (honesto); a luz de marcha apaga.
    /// GPS silencioso → SEM GPS. Age só na TRANSIÇÃO. Chamar na thread do maestro (a da UI).</summary>
    public void VigiarFontes(bool motorSilencioso, bool gpsSilencioso)
    {
        var mudou = false;
        if (motorSilencioso != _motorMudo)
        {
            _motorMudo = motorSilencioso;
            if (motorSilencioso)
            {
                _alertas.IngestT4000(new AmostraAlerta()); // amostra vazia → remove os automáticos do motor
                _alertas.RaiseManual("SEM_DADOS");
                _trocaCalculada = (ShiftMode.Off, 0);       // o freio apagando não devolve luz velha de motor calado
                _marchaAtual = null;                        // a marcha vem da mesma central: calada = desconhecida
                _cockpit.ApplyShift(ShiftMode.Off, 0);      // sem RPM vivo → luz de marcha apaga
                _antecipacao.Reset();                       // zera o histórico de giro (sem troca-fantasma ao voltar)
                _cockpit.SetChuva(FaseChuva.Off);           // chuva nunca cai por água VELHA (§9)
            }
            else _alertas.ClearManual("SEM_DADOS");
            mudou = true;
        }
        if (gpsSilencioso != _gpsMudo)
        {
            _gpsMudo = gpsSilencioso;
            if (gpsSilencioso)
            {
                _alertas.RaiseManual("SEM_GPS");
                // Bolinha do ápice NUNCA pulsa com dado morto (§9): sem GPS vivo, volta a
                // pendente (satélite cinza, "—", sem pulso) e o mínimo zera pra a próxima
                // passagem recomeçar limpo quando o GPS voltar.
                _bolinhaMinDist = double.PositiveInfinity;
                _cockpit.SetApexPonto("apice", estado: ApexEstado.Pendente);
                ApagarSemPosicao();
            }
            else _alertas.ClearManual("SEM_GPS");
            mudou = true;
        }
        if (mudou) AtualizarMensagem();
    }

    /// <summary>Vigia ~1 Hz da POSIÇÃO que chega ao cálculo (o fluxo filtrado). Reconferência da auditoria 06/12 ~20h10: o GPS
    /// conta como vivo com qualquer fix 3D, mas o fix impreciso (hacc ≥ 50 m) ou fora da caixa não chega aqui — sem esta vigia,
    /// a luz do freio e os deltas ficavam congelados sem limite. Sem posição nova → apaga (age só na transição, sem alerta:
    /// carro parado no box também cai aqui, e aí não há o que contar).</summary>
    public void VigiarPosicao(bool semPosicao)
    {
        if (semPosicao == _semPosicao) return;
        _semPosicao = semPosicao;
        if (semPosicao) ApagarSemPosicao();
    }

    private bool _semPosicao;

    // Auditoria 06/12 19h50: com o GPS mudo, a luz do freio e os números do delta CONGELAVAM no último valor e o notebook seguia
    // mandando isso ~30 vezes por segundo à tela central como dado vivo. Sem posição não há contagem nem delta: tudo apaga (§9,
    // nunca dado velho aceso) e a troca volta a seguir só o motor. A contagem esquece a posição (GPS que volta depois do ponto
    // não pisca atrasado).
    private void ApagarSemPosicao()
    {
        _piscando = false;
        _contagem.SemGps();
        _subidaFreio.Zerar();
        _cockpit.SetFreioFill(0, flash: false);
        _cockpit.SetDeltaTrecho(DeltaVoltaInfo.Vazio());
        _cockpit.SetDeltaVolta(DeltaVoltaInfo.Vazio());
        AplicarTroca();
    }

    // ── GPS ────────────────────────────────────────────────────────

    /// <summary>Ingere uma amostra de GPS: curva atual + bolinha + buffer da passagem.</summary>
    public void IngestGps(AmostraGps gps)
    {
        _gpsJaAlimentado = true;   // catraca: com GPS fluindo, AplicarSegmentosAprendidos recusa (Brasília vence)
        _semPosicao = false;       // posição chegou: a vigia da posição volta a armar
        _detector?.IngestGps(gps);

        if (_segAtual is not null)
        {
            if (_lastGps is not null)
                _cumDist += Ghost.DistMeters(new PontoGps(_lastGps.Lat, _lastGps.Lng), new PontoGps(gps.Lat, gps.Lng));
            _buf.Add((gps.Lat, gps.Lng, gps.Kmh, gps.T, _cumDist, _subAtual));

            // Vmin AO VIVO: menor velocidade carregada na curva até agora, colorida vs a melhor.
            if (gps.Kmh > 0 && gps.Kmh < _vminCorrente) { _vminCorrente = gps.Kmh; AtualizarVmin(); }
        }

        AtualizarBolinha(gps);

        // Luz de freio lateral: enche por tempo na aproximação do ponto de freada
        // da melhor passagem; pisca a tela ao chegar. modoCritico = mensagem GRAVE na tela.
        // Na 1ª versão da tela (TelaPrimeiraVersao) nenhuma mensagem aparece, então o GRAVE
        // não pode apagar o aviso de freio: ele é a única coisa além dos 2 números.
        if (_luzFreio is not null)
        {
            var critico = TelaPrimeiraVersao.MensagensNaTela() && _cockpit.Get().Message is { Tipo: MsgTipo.Grave };
            var f = _luzFreio.Atualizar(gps.Lat, gps.Lng, gps.Kmh, critico);   // segue medindo onde ele freou (resultado)
            _posContagem.Ingerir(gps);
            var fc = _contagem.Atualizar(_posContagem.PosicaoRefMs, critico) ?? f;   // contagem de 10 s; sem referência = LuzFreio
            fc = _subidaFreio.Limitar(fc, gps.T);                                     // qualquer fonte: sobe 1 luz de cada vez
            if (fc.Flash) { _piscando = true; _tPiscaMs = gps.T; }                      // o pisca do ponto: a troca some 540 ms
            else if (_piscando && (gps.T - _tPiscaMs >= PiscaFreioMs || gps.T < _tPiscaMs)) _piscando = false;
            _cockpit.SetFreioFill(fc.Lit, fc.Flash);
            AplicarTroca();   // a luz do freio mudou: a de troca segue a regra (nunca as duas juntas)
        }

        // Cartão do delta, momento a momento: a volta corrente × a melhor volta no mesmo ponto do traçado.
        if (_deltaAoVivo.Ingerir(gps) is { } deltaAoVivo) _cockpit.SetDeltaVolta(deltaAoVivo);

        // Monitor central: o trecho atual × a melhor passagem daquele trecho (DeltaTrecho).
        if (_deltaTrecho is not null) _cockpit.SetDeltaTrecho(_deltaTrecho.Ingerir(gps));

        _lastGps = gps;
    }

    // ── Eventos do detector ─────────────────────────────────────────

    private void OnTrechoEvento(TrechoEvento ev)
    {
        switch (ev.Type)
        {
            case "entrada-cruzou":
                IniciarPassagem(ev.SegmentId);
                _pEnt = ev.Kmh;
                PontoVelocidade("entrada", ev.Kmh, r => r.Ent);
                break;
            case "freada-iniciou":
                _subAtual = "freio";
                _pFre = ev.DistFromEntradaM;
                _freadaT ??= ev.T;
                if (ev.DistFromEntradaM is { } dm) PontoFreio(dm);
                break;
            case "apice-cruzou":
                _subAtual = "apice";
                _pApi = ev.Kmh; // guardado só p/ referência da passagem (refPontos), NÃO pra tela
                // Congela o marco do ápice na 1ª passagem pelo ápice (M2): ângulo/dist do
                // CRUZAMENTO, não o da bolinha ao vivo lida perto da saída (que gira p/ ~180°).
                if (_apiceT is null) { _apiceT = ev.T; _apiceAngulo = ev.AngleFromIdealDeg; _apiceDist = ev.DistFromIdealM; }
                // NÃO escreve velocidade no ponto "apice": a BOLINHA (AtualizarBolinha) é a
                // dona única dessa célula (Flávio 2026-07-04). Antes, PontoVelocidade("apice")
                // sobrescrevia o estado da bolinha (distância) pelo estado de VELOCIDADE no
                // cruzamento → cor errada. A velocidade do ápice vira só _pApi (referência).
                break;
            case "apice-pelo-g":
                _subAtual = "apice";
                _apiceGT ??= ev.T;
                break;
            case "saida-cruzou":
                _saidaComResumo = ev;
                _pSai = ev.Kmh;
                PontoVelocidade("saida", ev.Kmh, r => r.Sai);
                FecharPassagem(ev.SegmentId);
                break;
            case "resync":
                IniciarPassagem(ev.ParaSegmentId ?? ev.SegmentId);
                _pEnt = ev.Kmh;
                PontoVelocidade("entrada", ev.Kmh, r => r.Ent);
                break;
        }
    }

    // Escreve o ponto do ápice com a velocidade REAL do cruzamento e colore
    // comparando com a 1ª passagem (mais rápido = melhor; sem referência = pendente).
    private void PontoVelocidade(string papel, double kmh, Func<(double? Ent, double? Fre, double? Api, double? Sai), double?> sel)
    {
        ApexEstado estado = ApexEstado.Pendente;
        if (_segAtual is not null && _refPontos.TryGetValue(_segAtual, out var r) && sel(r) is { } refKmh && refKmh > 0)
            estado = kmh >= refKmh ? ApexEstado.OkMelhor : ApexEstado.OkPior;
        _cockpit.SetApexPonto(papel, estado: estado, valorKmh: kmh);
    }

    private void PontoFreio(double atualM)
    {
        double? refM = _segAtual is not null && _refPontos.TryGetValue(_segAtual, out var r) ? r.Fre : null;
        var estado = refM is { } rm && rm > 0 ? CockpitState.ClassifyFreio(atualM, rm) : ApexEstado.Pendente;
        _cockpit.SetApexPonto("freio", estado: estado, atualM: atualM, refM: refM);
    }

    private void IniciarPassagem(string segId)
    {
        _segAtual = segId;
        _subAtual = "entrada";
        _cumDist = 0;
        _buf.Clear();
        _pEnt = _pFre = _pApi = _pSai = null;
        _freadaT = _apiceT = _apiceAngulo = _apiceDist = _apiceGT = null;
        _saidaComResumo = null;
        _vminCorrente = double.PositiveInfinity;
        _bolinhaMinDist = double.PositiveInfinity; // registro da bolinha zera POR PASSAGEM (mesma curva re-entrada inclusa)
    }

    // Atualiza a célula Vmin ao vivo: o menor kmh carregado no trecho até agora, verde se >=
    // a melhor passagem histórica (carregou mais/igual), vermelho se menos, pendente sem referência.
    private void AtualizarVmin()
    {
        if (_segAtual is null || double.IsInfinity(_vminCorrente)) return;
        var estado = _refVmin.TryGetValue(_segAtual, out var rv) && rv > 0
            ? (_vminCorrente >= rv ? ApexEstado.OkMelhor : ApexEstado.OkPior)
            : ApexEstado.Pendente;
        _cockpit.SetApexPonto("vmin", estado: estado, valorKmh: _vminCorrente);
    }

    /// <summary>
    /// Re-etiqueta os subs de uma passagem pelos marcos REAIS (instante da freada e do
    /// ápice), fazendo o sub 'saida' existir de verdade (H4). Port fiel de
    /// retagSubsPorEventos + acharVminBuffer (web/cockpit/live-data-bridge.js:174-211):
    /// a Vmin (ponto mais lento) separa a desaceleração da aceleração — nunca se inventa
    /// pedaço de ápice. SEM nenhum marco (nem freada nem ápice) devolve a lista intacta.
    /// Puro e estático → testável direto (paridade com o web).
    /// </summary>
    public static IReadOnlyList<PontoPassagem> RetagSubs(IReadOnlyList<PontoPassagem> pts, double? freadaT, double? apiceT)
    {
        if (pts is null || pts.Count == 0) return pts ?? Array.Empty<PontoPassagem>();
        if (freadaT is null && apiceT is null) return pts;

        int vminIdx = -1; double vminKmh = double.NaN;
        for (var i = 0; i < pts.Count; i++)
        {
            var v = pts[i].Kmh;
            if (!double.IsNaN(v) && v > 0 && (double.IsNaN(vminKmh) || v < vminKmh)) { vminKmh = v; vminIdx = i; }
        }
        double? vminT = vminIdx >= 0 ? pts[vminIdx].T : null;

        var outp = new List<PontoPassagem>(pts.Count);
        for (var i = 0; i < pts.Count; i++)
        {
            var p = pts[i];
            var t = p.T;
            string sub;
            if (freadaT is { } fT && t <= fT)
                sub = "entrada";
            else if (apiceT is { } aT)
            {
                if (t <= aT) sub = freadaT is null ? "entrada" : "freio";
                else if (vminT is { } vT && t <= vT && i <= vminIdx) sub = "apice";
                else sub = "saida";
            }
            else if (vminT is { } vT2)
            {
                if (t <= vT2 || i <= vminIdx) sub = freadaT is null ? "entrada" : "freio";
                else sub = "saida";
            }
            else sub = freadaT is null ? "entrada" : "freio";

            outp.Add(p with { Sub = sub });
        }
        return outp;
    }

    private void FecharPassagem(string segId)
    {
        if (_segAtual is null || _buf.Count < 2) { _segAtual = null; _buf.Clear(); return; }

        // Tempo REAL desta passagem (entrada→saída), em segundos. gps.T vem em ms.
        var tempoAtualS = (_buf[^1].T - _buf[0].T) / 1000.0;

        // Resultado da frenagem: onde freou nesta passagem vs a melhor (estado legado do web).
        double? onsetM = null;
        if (_luzFreio is not null)
        {
            var resultado = _luzFreio.FecharTrecho(segId, tempoAtualS);
            if (resultado is not null)
            {
                _cockpit.SetFreioResultado(resultado.DiffM, resultado.Palavra, resultado.Tom);
                onsetM = resultado.OnsetM;
            }
        }

        // Os 2 números grandes (Flávio 2026-10-28): freada e saída desta passagem vs a mesma curva
        // na referência — a volta ideal quando pronta (Flávio 2026-11-04), senão a melhor volta;
        // na melhor volta; e anota a passagem na volta corrente (vira referência se a volta for a melhor).
        _cockpit.SetNumeros(NumerosInfo.Comparar(onsetM, _pSai, ReferenciaDaCurva(segId)));
        // Cartão do delta: com o traço da melhor volta o número é contínuo (DeltaAoVivo, no IngestGps);
        // sem traço (referência gravada antes dele), cai no tempo de volta no fim desta curva × o da
        // melhor volta no fim da mesma curva. Curva sem referência de tempo deixa o cartão como está.
        double? tempoNaVoltaMs = _deltaAoVivo.InicioVoltaT is { } t0 && _buf[^1].T > t0 ? _buf[^1].T - t0 : null;
        if (!_deltaAoVivo.Ativo)
        {
            var deltaVolta = DeltaVoltaInfo.Comparar(tempoNaVoltaMs, _melhorVolta.Obter(segId)?.TempoNaVoltaMs);
            if (deltaVolta.Centesimos is not null) _cockpit.SetDeltaVolta(deltaVolta);
        }
        _melhorVolta.AnotarPassagem(segId, onsetM, _pSai, tempoNaVoltaMs);

        var total = Math.Max(1, _buf[^1].CumDist);
        var pontosRaw = _buf.Select(b => new PontoPassagem(
            b.Lat, b.Lng, b.Kmh, b.T, Math.Min(1, Math.Max(0, b.CumDist / total)), b.Sub)).ToList();
        // H4: os subs viram entrada/freio/apice/saida pelos marcos reais ANTES do delta.
        var apiceMarco = _apiceGT ?? _apiceT;
        var pontos = RetagSubs(pontosRaw, _freadaT, apiceMarco);
        var passagem = new Passagem(segId, pontos);

        if (_referencias.TryGetValue(segId, out var referencia) && _refTempos.TryGetValue(segId, out var tempoRefS))
        {
            // 2ª volta+ por essa curva: número HÍBRIDO (decisão Flávio 25/06).
            //  - número grande + cor = CRONÔMETRO simples (tempo desta passagem − tempo da
            //    MELHOR passagem histórica): robusto, é o que a tela aprovada 22/06 mostra.
            //  - a integração ghost por sub-trecho serve SÓ pra apontar o pior sub-trecho e
            //    manter as 13 frases pedagógicas (FREOU CEDO, VIROU POUCO…).
            var deltaCronoS = tempoAtualS - tempoRefS;                 // >0 = mais lento que a melhor
            var ghost = DeltaCalculator.Calcular(passagem, referencia);
            // total = cronômetro, distribuição = ghost: ganhou/perdeu pelo relógio, ONDE pelo ghost.
            var delta = ghost with { DeltaTotalS = deltaCronoS, TempoAtualS = tempoAtualS };

            // M2: usa o ângulo/dist CONGELADOS no cruzamento do ápice, não a bolinha ao vivo
            // (que ao sair da curva aponta pra ~180° e envenena a frase p/ VIROU TARDE).
            // Item 3.6: recordeAbsolutoS = o histórico persistido (semeado pela UI), NÃO o melhor da
            // sessão (tempoRefS) — senão "Melhor Stint" nunca aparecia. bateuMelhorStint = mais rápido
            // que o melhor DESTA sessão (tempoRefS ainda não foi atualizado com esta passagem).
            var recordeAbsolutoS = _recordeAbsolutoTrechoS.TryGetValue(segId, out var recAbsS) ? recAbsS : (double?)null;
            var coach = MensagensPedagogicas.Decidir(delta, new ContextoApice(_apiceAngulo, _apiceDist),
                recordeAbsolutoS: recordeAbsolutoS, bateuMelhorStint: tempoAtualS < tempoRefS);
            if (coach is not null)
                _cockpit.SetAcao(coach.Texto, deltaCronoS > 0 ? Tone.Erro : Tone.Bom);

            // Número grande de tempo + halo da curva (resultado real do trecho), banda morta ±0,05 s.
            var tone = deltaCronoS > 0.05 ? Tone.Erro : deltaCronoS < -0.05 ? Tone.Bom : Tone.Neutro;
            _cockpit.SetDelta(FormatDelta(deltaCronoS), tone);
            _cockpit.SetTrechoStatus(deltaCronoS < -0.05 ? TrechoStatus.RecordeStint
                : deltaCronoS > 0.05 ? TrechoStatus.PiorStint : TrechoStatus.Neutro);
            _estadoTrecho[segId] = deltaCronoS < -0.05 ? "faster"
                : deltaCronoS > 0.05 ? "slower" : "neutral";

            // MELHOR histórica: se esta passagem foi mais rápida, ela vira a nova referência.
            if (tempoAtualS < tempoRefS)
            {
                _referencias[segId] = passagem;
                _refTempos[segId] = tempoAtualS;
                _refPontos[segId] = (_pEnt, _pFre, _pApi, _pSai);
                if (!double.IsInfinity(_vminCorrente)) _refVmin[segId] = _vminCorrente; // vmin da nova melhor passagem
            }
        }
        else
        {
            // 1ª passagem: vira a referência inicial (volta + tempo + velocidades); mostra REGISTRANDO.
            _referencias[segId] = passagem;
            _refTempos[segId] = tempoAtualS;
            _refPontos[segId] = (_pEnt, _pFre, _pApi, _pSai);
            if (!double.IsInfinity(_vminCorrente)) _refVmin[segId] = _vminCorrente; // vmin de referência (1ª passagem)
            _estadoTrecho[segId] = "reference"; // marca na barra: curva já gravada como referência (quadriculado)
            var coach = MensagensPedagogicas.Decidir(primeiraPassagem: true);
            if (coach is not null) _cockpit.SetAcao(coach.Texto, Tone.Neutro);
        }

        // Recordes locais persistidos (Flávio 2026-07-06): emite os dados desta passagem — um
        // dado cada, independentes. A UI decide se bateu recorde e persiste (o cérebro não faz I/O).
        PassagemFechada?.Invoke(new DadosPassagem(
            segId, tempoAtualS, _pEnt, _pFre, _pApi, _pSai,
            double.IsInfinity(_vminCorrente) ? null : _vminCorrente,
            ApiceT: apiceMarco, ApicePeloG: _apiceGT is not null,
            GLatPico: _saidaComResumo?.GLatPico, FreioNaCurvaS: _saidaComResumo?.FreioNaCurvaS,
            FreioNaCurvaM: _saidaComResumo?.FreioNaCurvaM, GCombinadoMax: _saidaComResumo?.GCombinadoMax));

        _segAtual = null;
        _buf.Clear();
    }

    // ── Bolinha do ápice (contínua) ─────────────────────────────────

    // Flávio 2026-07-04: o número REGISTRADO da bolinha é o ponto mais PRÓXIMO que o
    // carro passou do ápice GEORREFERENCIADO — o mínimo da passagem, não a distância
    // do instante (que subia de novo depois do ápice e "sujava" o registro). O ângulo
    // continua ao vivo (a correção "siga a bolinha"). O mínimo zera em IniciarPassagem
    // (por PASSAGEM — re-entrar na mesma curva também zera).
    private double _bolinhaMinDist = double.PositiveInfinity;

    private void AtualizarBolinha(AmostraGps gps)
    {
        if (_segAtual is null || !_segPorId.TryGetValue(_segAtual, out var seg)) return;

        double? heading = gps.HeadingDeg;
        if ((heading is null || double.IsNaN(heading.Value)) && _lastGps is not null
            && Ghost.DistMeters(new PontoGps(_lastGps.Lat, _lastGps.Lng), new PontoGps(gps.Lat, gps.Lng)) >= 1)
            heading = Ghost.BearingDeg(new PontoGps(_lastGps.Lat, _lastGps.Lng), new PontoGps(gps.Lat, gps.Lng));

        var b = Ghost.CalcularBolinha(new PontoGps(gps.Lat, gps.Lng), heading, seg.ApicePoint);
        if (b.DistM < _bolinhaMinDist) _bolinhaMinDist = b.DistM;
        var estado = _bolinhaMinDist <= 2 ? ApexEstado.OkMelhor : ApexEstado.OkPior; // mira certa se PASSOU a ≤2 m
        _cockpit.SetApexPonto("apice", estado: estado, distM: _bolinhaMinDist, angleDeg: b.AngleDeg);
    }
}
