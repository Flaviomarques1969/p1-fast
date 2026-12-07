using System;
using Microsoft.UI.Xaml;
using Microsoft.UI.Xaml.Media;
using P1Fast.Cockpit.Domain;

namespace P1Fast.Cockpit.UI;

// SINAL DA REDUÇÃO na tela do piloto (Flávio 26/11/2026, painel p1fast-sinal-reducao-piloto-2232, item 1 = C): «a MOLDURA da tela
// inteira acende PISCANDO na cor da redução por 1,5 s». Cores pela regra dele de 26/11 ~22h55: verde = pico de 85% do limite até o
// limite, amarelo = abaixo de 85%, vermelho = acima do limite. É a única peça nova da tela do piloto além dos 2 deltas e da luz do
// freio (1ª versão, 29/10) — autorização dele só para este sinal.
// Aqui só a FIAÇÃO e a PINTURA: a conta da redução é a da TV do box (Domain/ReducaoCambio.cs, paridade provada com a casa JS) e o
// tempo/cor do sinal moram em Domain/MolduraReducao.cs (SinalReducao). A moldura (MolduraReducaoBorda no XAML) fica ACIMA do lavado
// do freio/troca e ABAIXO da borda do modo crítico; com o modo crítico no ar ela não aparece (a tela é dele).
// DE ONDE VEM: a marcha e a rotação da central. Com a FuelTech (FT450/FT470, --central=ft470) a leitura RÁPIDA do câmbio chega a
// ~100 por segundo por OnLiveCambio (Ft450CanLiveReader, onCambio — 27/11/2026, docs/hardware/FT470_FTCAN_SPEC.md) e a amostra de
// ~10 Hz fica fora da conta. A T3000 NÃO manda a marcha (T3000Sample.Marcha = null): sem marcha nada acende — nenhum sinal
// inventado. km/h = o do GPS (RaceBox) com até 1 s; sem GPS, sem km/h (nunca 0).
public sealed partial class MainWindow
{
    private readonly SinalReducao _sinalReducao = new();
    private DispatcherTimer? _molduraTimer;
    private double? _kmhGpsTela;          // último km/h do RaceBox (fix bom), na thread da UI
    private long _kmhGpsTelaTick;          // quando chegou (Environment.TickCount64)
    private volatile bool _cambioRapido;   // a FuelTech está mandando a leitura rápida (~100/s): a amostra de ~10 Hz não entra na conta

    // Thread da UI, a cada fix BOM do GPS (OnLiveGps): guarda o km/h para a regra dos 20 km/h da redução.
    private void GuardarKmhParaReducao(double kmh)
    {
        _kmhGpsTela = double.IsFinite(kmh) ? kmh : null;
        _kmhGpsTelaTick = Environment.TickCount64;
    }

    // Thread do LEITOR da FuelTech, ~100 vezes por segundo (Ft450CanLiveReader, onCambio): leva a leitura à thread da UI.
    // A conta da redução foi provada a 100 leituras por segundo; a amostra do cockpit sai a ~10 Hz e deixaria o pico escapar.
    private void OnLiveCambio(LeituraCambio l)
    {
        _cambioRapido = true;
        DispatcherQueue.TryEnqueue(() =>
        {
            _orquestrador?.InformarMarcha(l.Marcha);   // a luz de troca sabe se ainda há marcha para subir (painel 1954 = C)
            if (l.Marcha is null) return;
            long agora = Environment.TickCount64;
            double? kmh = _kmhGpsTela is double k && agora - _kmhGpsTelaTick <= 1000 ? k : null;
            _sinalReducao.Amostra(l.TMono, agora, l.Rpm, l.Marcha, l.TpsPct, kmh);
            LigarQuadroDaMoldura();
        });
    }

    // Thread da UI, a cada amostra do motor (OnLiveMotor): passa a leitura pela conta; redução fechada acende a moldura.
    // Com a leitura rápida da FuelTech chegando, esta (~10 Hz) fica de fora — uma conta só, com uma fonte só.
    private void AlimentarSinalReducao(T3000Sample s)
    {
        if (_cambioRapido) return;
        _orquestrador?.InformarMarcha(s.Marcha);   // painel 1954 = C (sem marcha = null: regra antiga)
        if (s.Marcha is null) return;      // T3000 não manda a marcha; a FuelTech manda
        long agora = Environment.TickCount64;
        double? kmh = _kmhGpsTela is double k && agora - _kmhGpsTelaTick <= 1000 ? k : null;
        _sinalReducao.Amostra(s.TMono, agora, s.Rpm, s.Marcha, s.TpsPct, kmh);
        LigarQuadroDaMoldura();
    }

    private void LigarQuadroDaMoldura()
    {
        if (_molduraTimer is null)
        {
            _molduraTimer = new DispatcherTimer { Interval = TimeSpan.FromMilliseconds(33) };   // ~30 quadros por segundo
            _molduraTimer.Tick += (_, _) => QuadroDaMoldura();
        }
        QuadroDaMoldura();
        if (_sinalReducao.Detector.Medindo || MolduraReducaoBorda.Visibility == Visibility.Visible)
        {
            if (!_molduraTimer.IsEnabled) _molduraTimer.Start();
        }
    }

    // Um quadro: fecha pelo relógio a janela vencida, pinta a moldura e desliga o relógio quando não há mais nada a mostrar.
    private void QuadroDaMoldura()
    {
        var e = _sinalReducao.Quadro(Environment.TickCount64);
        if (e.Ativa && e.Cor is CorReducao cor && !_criticoAtivo)
        {
            var (r, g, b) = MolduraReducao.Rgb(cor);
            if (MolduraReducaoBorda.BorderBrush is not SolidColorBrush atual || atual.Color.R != r || atual.Color.G != g || atual.Color.B != b)
                MolduraReducaoBorda.BorderBrush = new SolidColorBrush(Windows.UI.Color.FromArgb(255, r, g, b));
            MolduraReducaoBorda.Opacity = e.Acesa ? 1 : 0;
            MolduraReducaoBorda.Visibility = Visibility.Visible;
        }
        else
        {
            MolduraReducaoBorda.Visibility = Visibility.Collapsed;
        }
        if (!_sinalReducao.PrecisaDeQuadro(e)) _molduraTimer?.Stop();
    }
}
