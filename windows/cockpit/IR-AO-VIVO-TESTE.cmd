@echo off
REM ============================================================================
REM  ENSAIO (TESTE) - cockpit do piloto
REM  Abre o .exe lendo o hardware (FT450 pela CAN + RaceBox), mas publicando no canal de
REM  TESTE (seguro) - o app/Command Box de producao NAO recebem.
REM  Equivale a:  P1Fast.Cockpit.UI.exe --live
REM  Para ir AO VIVO de verdade, use IR-AO-VIVO-PRODUCAO.cmd.
REM ============================================================================
setlocal
chcp 65001 >nul
title ENSAIO (TESTE) - P1 Fast Cockpit

set "EXE=%~dp0P1Fast.Cockpit.UI\bin\x64\Debug\net8.0-windows10.0.19041.0\P1Fast.Cockpit.UI.exe"

if not exist "%EXE%" (
  echo.
  echo [ERRO] Nao encontrei o cockpit em:
  echo   %EXE%
  echo.
  pause
  exit /b 1
)

echo.
echo  Modo ENSAIO (canal de TESTE - seguro, nao vai ao ar).
echo  Subindo o cockpit...
REM Abre na 2a tela (a do carro). Se cair na tela errada, troque 2 por 1 (ou 3).
REM --central=ft470: central FuelTech (FT470; a FT450 le igual) pela rede CAN (T4000 = --central=t4000).
REM --monitor-central: manda o estado da tela ao MONITOR CENTRAL (tela do meio do retrovisor, Raspberry 2),
REM    ~30 por segundo, para o IP do carro (192.168.47.12, rede sem roteador) E o da bancada (192.168.31.179).
REM    Sem a opcao a tela central fica em SEM SINAL DO NOTEBOOK (auditoria 07/12/2026). Entre aspas: a virgula fica.
REM --marchas=5: o cambio F18 tem 5 marchas a frente (Flavio 07/12/2026). Com ela, durante a contagem do freio
REM    a luz de troca so some na 5a marcha (painel 1954 = C). Sem ela, some a contagem inteira (regra antiga).
start "" "%EXE%" --live --central=ft470 --display-index 2 "--monitor-central=192.168.47.12,192.168.31.179" --marchas=5
exit /b 0
