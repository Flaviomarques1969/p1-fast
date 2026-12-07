using System;
using System.Net;
using System.Net.Sockets;
using P1Fast.Cockpit.Domain;

namespace P1Fast.Cockpit.UI;

// MONITOR CENTRAL (Flávio 06/12/2026, 04h07–04h20): a tela do meio do retrovisor (Raspberry 2) é uma versão simplificada desta
// tela — só o delta (do TRECHO desde 06/12 ~12h, painel 1210), a luz de troca, a luz do freio e a moldura da redução, com as mesmas piscadas. A conta fica AQUI
// (regra de 13/11/2026): ~30 vezes por segundo o notebook manda pela rede do carro o estado que esta tela pinta
// (RecadoMonitorCentral, contrato v1, UDP 47470); o Raspberry só pinta. Sem recado por 0,4 s, o Raspberry apaga tudo.
// Ligado SÓ com --monitor-central=<ip> (sem a opção, nada muda nesta tela). Erro de rede nunca derruba a tela do piloto:
// registra as 3 primeiras falhas e segue.
public sealed partial class MainWindow
{
    private UdpClient? _monitorCentralUdp;
    private IPEndPoint? _monitorCentralDestino;
    private Microsoft.UI.Dispatching.DispatcherQueueTimer? _monitorCentralTimer;
    private long _monitorCentralSeq;
    private int _monitorCentralFalhas;

    private void IniciarMonitorCentral(string? ip)
    {
        if (string.IsNullOrWhiteSpace(ip)) return;
        if (!IPAddress.TryParse(ip.Trim(), out var endereco))
        {
            RegistrarErro(new ArgumentException($"--monitor-central com IP inválido: «{ip}»"), "monitor central");
            return;
        }
        try
        {
            _monitorCentralUdp = new UdpClient(endereco.AddressFamily);
            _monitorCentralDestino = new IPEndPoint(endereco, RecadoMonitorCentral.Porta);
        }
        catch (Exception e)
        {
            RegistrarErro(e, "monitor central");
            return;
        }
        _monitorCentralTimer = DispatcherQueue.CreateTimer();
        _monitorCentralTimer.Interval = TimeSpan.FromMilliseconds(33);   // ~30 recados por segundo
        _monitorCentralTimer.Tick += (_, _) => EnviarMonitorCentral();
        _monitorCentralTimer.Start();
        this.Closed += (_, _) =>
        {
            _monitorCentralTimer?.Stop();
            _monitorCentralUdp?.Dispose();
        };
    }

    private void EnviarMonitorCentral()
    {
        if (_monitorCentralUdp is null || _monitorCentralDestino is null) return;
        try
        {
            var recado = RecadoMonitorCentral.Montar(_monitorCentralSeq++, _cockpitState.Get(), _sinalReducao.Moldura,
                                                     Environment.TickCount64);
            _monitorCentralUdp.Send(recado, recado.Length, _monitorCentralDestino);
        }
        catch (Exception e)
        {
            if (_monitorCentralFalhas++ < 3) RegistrarErro(e, "monitor central");
        }
    }
}
