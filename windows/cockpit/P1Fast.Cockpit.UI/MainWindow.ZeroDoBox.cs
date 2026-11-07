// MainWindow.ZeroDoBox — item 4 da fila da arquitetura (06/11/2026, «zerar no box em toda saída»).
//
// O zero do G (AceleracaoCarro, dentro do _gpsFiltro) só se aprende com o carro parado E posição boa. Em 31/10 à
// tarde o programa foi reaberto com o carro já andando: o 1º ponto saiu a 131 km/h sem zero e só 2,2% dos pontos da
// sessão tiveram G. A REGRA (o que herda, quando, o que se guarda) mora no Domain, em ZeroDoBoxAoVivo; aqui só se ligam
// as pontas:
//   • carregar: no IniciarLive, logo após a luz de marcha — lê ~/p1fast-sessoes/zero-do-box.json e entrega ao
//     ZeroDoBoxAoVivo, que deixa a herança PENDENTE até o 1º fix com hora do GPS (OnLiveGps chama _zeroDoBox.Fix antes
//     do Converter). Idade pela hora do GPS nas duas pontas — o relógio do Windows pulou 5 dias entre boots em 05/11.
//   • guardar: cada zero que fecha DENTRO do autódromo num fix com hora do GPS (ZeroParaGuardar) vai para o arquivo
//     (ZeroDoBoxStore, escrita atômica), fora da thread do leitor do RaceBox, carimbado com a hora do GPS do fix.
// Só o AO VIVO: o replay não chama nada daqui (não carrega nem grava), mesma regra dos recordes.
// Best-effort TOTAL: arquivo ausente/ilegível/sem permissão = comportamento de antes; nunca derruba a tela.

using P1Fast.Cockpit.Domain;

namespace P1Fast.Cockpit.UI;

public sealed partial class MainWindow
{
    private ZeroDoBoxStore? _zeroDoBoxStore;
    private volatile ZeroDoBoxAoVivo? _zeroDoBox;   // criado UMA vez por janela (o _gpsFiltro também é um só)
    private readonly object _zeroDoBoxLock = new();
    private long _zeroDoBoxUltimoMs;                // hora do GPS do mais novo já gravado (gravação fora de ordem não volta atrás)

    private void CarregarZeroDoBox()
    {
        if (_zeroDoBox is not null) return;
        try
        {
            _zeroDoBoxStore = new ZeroDoBoxStore();
            var zb = new ZeroDoBoxAoVivo(_gpsFiltro.Acel, _zeroDoBoxStore.Carregar());
            zb.ZeroParaGuardar += GuardarZeroDoBox;
            _zeroDoBox = zb;
        }
        catch { /* sem zero guardado: segue como antes (zero só na 1ª parada) */ }
    }

    // Dispara na thread do leitor do RaceBox (OnLiveGps → _gpsFiltro.Aceitar): o disco vai para fora dela.
    private void GuardarZeroDoBox(ZeroDoBox zero, long tGpsMs)
    {
        var store = _zeroDoBoxStore;
        if (store is null) return;
        _ = Task.Run(() =>
        {
            lock (_zeroDoBoxLock)
            {
                if (tGpsMs < _zeroDoBoxUltimoMs) return;
                try { store.Salvar(zero, tGpsMs); _zeroDoBoxUltimoMs = tGpsMs; }
                catch { /* best-effort: o zero desta execução continua valendo na memória */ }
            }
        });
    }
}
