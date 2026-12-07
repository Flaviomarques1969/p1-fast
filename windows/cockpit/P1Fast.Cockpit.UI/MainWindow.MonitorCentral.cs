using System;
using System.Net;
using System.Net.Sockets;
using P1Fast.Cockpit.Domain;

namespace P1Fast.Cockpit.UI;

// MONITOR CENTRAL (Flávio 06/12/2026, 04h07–04h20): a tela do meio do retrovisor (Raspberry 2) é uma versão simplificada desta
// tela — só o delta (do TRECHO desde 06/12 ~12h, painel 1210), a luz de troca, a luz do freio e a moldura da redução, com as mesmas piscadas. A conta fica AQUI
// (regra de 13/11/2026): ~30 vezes por segundo o notebook manda pela rede do carro o estado que esta tela pinta
// (RecadoMonitorCentral, contrato v1, UDP 47470); o Raspberry só pinta. Sem recado por 0,4 s, o Raspberry apaga tudo.
// Ligado SÓ com --monitor-central=<ip>[,<ip>…] (sem a opção, nada muda nesta tela). Erro de rede nunca derruba a tela do piloto:
// registra as 3 primeiras falhas e depois 1 a cada ~30 s, e segue.
public sealed partial class MainWindow
{
    // Auditoria 07/12/2026: --monitor-central aceita mais de um IP (carro e bancada, ex. «192.168.47.12,192.168.31.179»;
    // RecadoMonitorCentral.Destinos) e manda o MESMO recado a cada um — o que não existe naquela rede só se perde, e a falha
    // de um nunca impede o outro. Falha registrada nas 3 primeiras vezes e depois 1 a cada ~30 s (antes: calava para sempre).
    private readonly List<(UdpClient Udp, IPEndPoint Destino)> _monitorCentralDestinos = new();
    private Microsoft.UI.Dispatching.DispatcherQueueTimer? _monitorCentralTimer;
    private long _monitorCentralSeq;
    private long _monitorCentralFalhas;

    private void IniciarMonitorCentral(string? ips)
    {
        if (string.IsNullOrWhiteSpace(ips)) return;
        var destinos = RecadoMonitorCentral.Destinos(ips, out var invalidos);
        foreach (var ruim in invalidos)
            RegistrarErro(new ArgumentException($"--monitor-central com IP inválido: «{ruim}»"), "monitor central");
        foreach (var ip in destinos)
        {
            try
            {
                _monitorCentralDestinos.Add((new UdpClient(ip.AddressFamily), new IPEndPoint(ip, RecadoMonitorCentral.Porta)));
            }
            catch (Exception e)
            {
                RegistrarErro(e, $"monitor central {ip}");
            }
        }
        if (_monitorCentralDestinos.Count == 0) return;
        _monitorCentralTimer = DispatcherQueue.CreateTimer();
        _monitorCentralTimer.Interval = TimeSpan.FromMilliseconds(33);   // ~30 recados por segundo
        _monitorCentralTimer.Tick += (_, _) => EnviarMonitorCentral();
        _monitorCentralTimer.Start();
        this.Closed += (_, _) =>
        {
            _monitorCentralTimer?.Stop();
            foreach (var (udp, _) in _monitorCentralDestinos) udp.Dispose();
        };
    }

    // Roda na thread da tela de propósito: se a tela do piloto travar, o recado para e a central mostra «sem sinal» em 0,4 s
    // (nunca dado velho como vivo — auditoria 07/12, achado 10 do Raspberry, conferido e mantido).
    private void EnviarMonitorCentral()
    {
        if (_monitorCentralDestinos.Count == 0) return;
        byte[] recado;
        try
        {
            recado = RecadoMonitorCentral.Montar(_monitorCentralSeq++, _cockpitState.Get(), _sinalReducao.Moldura,
                                                 Environment.TickCount64);
        }
        catch (Exception e)
        {
            MonitorCentralFalhou(e, "montar");
            return;
        }
        foreach (var (udp, destino) in _monitorCentralDestinos)
        {
            try
            {
                udp.Send(recado, recado.Length, destino);
            }
            catch (Exception e)
            {
                MonitorCentralFalhou(e, destino.Address.ToString());
            }
        }
    }

    private void MonitorCentralFalhou(Exception e, string onde)
    {
        var n = ++_monitorCentralFalhas;
        if (n <= 3 || n % 900 == 0) RegistrarErro(e, $"monitor central {onde} (falha nº {n})");
    }
}
