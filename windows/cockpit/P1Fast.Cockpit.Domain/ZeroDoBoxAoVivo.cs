// ZeroDoBoxAoVivo — item 4 da fila da arquitetura (06/11/2026), consertos (1) e (2) do revisor. A REGRA do zero do box
// guardado mora aqui (Domain, com teste); a tela só liga as pontas (MainWindow.ZeroDoBox.cs) e grava o arquivo.
//   • herdar: o zero do arquivo fica PENDENTE ao abrir o programa e só vale no 1º fix com hora do GPS — idade = hora
//     do GPS deste fix − hora do GPS em que o zero fechou (AceleracaoCarro.Herdar: até 12 h, no máximo 10 min «no
//     futuro»). O relógio do Windows não entra: em 05/11 ele estava 5 dias atrás num boot e certo no seguinte, e um zero
//     de 5 dias passaria como «2 h». Uma tentativa só (a idade não melhora com o tempo).
//   • guardar: só o zero que FECHA num fix com hora do GPS e dentro do autódromo (PistaBrasilia.NoAutodromo, 1.200 m do
//     meio da linha de chegada). Antes qualquer parada de 1 s no DF inteiro (aparelho na mesa, carro na carreta) virava
//     zero guardado e era herdado na saída seguinte com zeroOk — rastro inteiro «freio» na TV até a 1ª parada.
// Ordem do ao vivo (OnLiveGps): Fix(...) PRIMEIRO, antes do Converter (o 1º ponto já sai com o zero herdado) e do
// Aceitar (que aprende o zero e dispara o ZeroFechado — a posição e a hora usadas são as deste fix).
// Fica de fora (declarado no PACOTE): aparelho remontado no MESMO dia dentro do autódromo continua herdando o zero velho
// até a 1ª parada de 1 s desta saída.

namespace P1Fast.Cockpit.Domain;

public sealed class ZeroDoBoxAoVivo
{
    private readonly AceleracaoCarro _acel;
    private ZeroDoBoxGuardado? _pendente;
    private double _lat = double.NaN, _lon = double.NaN;
    private long _tMs;
    private bool _horaGps;

    /// <summary>Um zero desta execução fechou dentro do autódromo num fix com hora do GPS: (zero, hora do GPS do fix em
    /// ms). Quem ouve grava o arquivo (ZeroDoBoxStore.Salvar).</summary>
    public event Action<ZeroDoBox, long>? ZeroParaGuardar;

    /// <summary>acel = a peça do G do filtro ao vivo; guardado = o que o arquivo tinha (null = nada a herdar).</summary>
    public ZeroDoBoxAoVivo(AceleracaoCarro acel, ZeroDoBoxGuardado? guardado)
    {
        _acel = acel ?? throw new ArgumentNullException(nameof(acel));
        _pendente = guardado;
        _acel.ZeroFechado += AoFecharZero;
    }

    /// <summary>O zero do arquivo ainda espera o 1º fix com hora do GPS.</summary>
    public bool HerancaPendente => _pendente is not null;

    /// <summary>A cada fix do aparelho (inclusive o fraco), ANTES do Converter e do Aceitar. tMs = carimbo do fix;
    /// horaGps = o carimbo está na hora do GPS (RaceBoxFix.HoraGps). true = herdou neste fix.</summary>
    public bool Fix(double lat, double lon, long tMs, bool horaGps)
    {
        _lat = lat; _lon = lon; _tMs = tMs; _horaGps = horaGps;
        if (!horaGps || _pendente is not { } g) return false;
        _pendente = null;
        return _acel.Herdar(g.Zero, g.TGpsMs, tMs);
    }

    private void AoFecharZero(ZeroDoBox z)
    {
        if (!_horaGps || !PistaBrasilia.NoAutodromo(_lat, _lon)) return;
        ZeroParaGuardar?.Invoke(z, _tMs);
    }
}
