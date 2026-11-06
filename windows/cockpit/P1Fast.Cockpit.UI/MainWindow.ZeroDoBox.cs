// MainWindow.ZeroDoBox — item 4 da fila da arquitetura (06/11/2026, «zerar no box em toda saída»).
//
// O zero do G (AceleracaoCarro, dentro do _gpsFiltro) só se aprende com o carro parado E posição boa. Em 31/10 à
// tarde o programa foi reaberto com o carro já andando: o 1º ponto saiu a 131 km/h sem zero e só 2,2% dos pontos da
// sessão tiveram G. Agora:
//   • carregar: no IniciarLive, logo após a luz de marcha — zero guardado com até 12 h vale desde o 1º ponto
//     (Acel.Herdar, ZeroHerdado = true); a 1ª parada de 1 s desta execução substitui (como sempre).
//   • guardar: cada zero que FECHA nesta execução (Acel.ZeroFechado: na validação da parada e no fim dela) vai para
//     ~/p1fast-sessoes/zero-do-box.json (ZeroDoBoxStore, escrita atômica), fora da thread do leitor do RaceBox.
//   • relógio: guardado e lido pelo relógio do NOTEBOOK (UtcNow) nas duas pontas — um relógio do Windows errado
//     por dias erra igual nas duas; acertado no meio = idade absurda = não herda (comportamento de antes).
// Só o AO VIVO: o replay não chama nada daqui (não carrega nem grava), mesma regra dos recordes.
// Best-effort TOTAL: arquivo ausente/ilegível/sem permissão = comportamento de antes; nunca derruba a tela.

using P1Fast.Cockpit.Domain;

namespace P1Fast.Cockpit.UI;

public sealed partial class MainWindow
{
    private ZeroDoBoxStore? _zeroDoBoxStore;
    private bool _zeroDoBoxLigado;                  // assina o ZeroFechado UMA vez por janela
    private readonly object _zeroDoBoxLock = new();
    private long _zeroDoBoxUltimoMs;                // o mais novo já gravado (gravação fora de ordem não volta atrás)

    private static long AgoraNotebookMs() => DateTimeOffset.UtcNow.ToUnixTimeMilliseconds();

    private void CarregarZeroDoBox()
    {
        if (_zeroDoBoxLigado) return;
        try
        {
            _zeroDoBoxStore = new ZeroDoBoxStore();
            if (_zeroDoBoxStore.Carregar() is { } g)
                _gpsFiltro.Acel.Herdar(g.Zero, g.TNotebookMs, AgoraNotebookMs());
            _gpsFiltro.Acel.ZeroFechado += GuardarZeroDoBox;
            _zeroDoBoxLigado = true;
        }
        catch { /* sem zero guardado: segue como antes (zero só na 1ª parada) */ }
    }

    // Dispara na thread do leitor do RaceBox (OnLiveGps → _gpsFiltro.Aceitar): o disco vai para fora dela.
    private void GuardarZeroDoBox(ZeroDoBox zero)
    {
        var store = _zeroDoBoxStore;
        if (store is null) return;
        long agora = AgoraNotebookMs();
        _ = Task.Run(() =>
        {
            lock (_zeroDoBoxLock)
            {
                if (agora < _zeroDoBoxUltimoMs) return;
                try { store.Salvar(zero, agora); _zeroDoBoxUltimoMs = agora; }
                catch { /* best-effort: o zero desta execução continua valendo na memória */ }
            }
        });
    }
}
