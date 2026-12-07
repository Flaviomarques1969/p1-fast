@echo off
REM ============================================================================
REM  IR AO VIVO (PRODUCAO) - cockpit do piloto
REM  Abre o .exe lendo o hardware (FT450 pela CAN + RaceBox) e PUBLICANDO no canal de
REM  PRODUCAO (cockpit-bubi-live) que o app e o Command Box assistem.
REM  Equivale a:  P1Fast.Cockpit.UI.exe --live --producao
REM  Para SO TESTAR sem ir ao ar, use IR-AO-VIVO-TESTE.cmd (canal seguro).
REM ============================================================================
setlocal
chcp 65001 >nul
title IR AO VIVO (PRODUCAO) - P1 Fast Cockpit

REM Producao roda o build RELEASE (otimizado). Nunca subir um binario velho de Debug em
REM silencio: se o Release nao existir, PARA com mensagem clara (nao cai pro Debug).
set "EXE=%~dp0P1Fast.Cockpit.UI\bin\x64\Release\net8.0-windows10.0.19041.0\P1Fast.Cockpit.UI.exe"

if not exist "%EXE%" (
  echo.
  echo [ERRO] Nao encontrei o cockpit RELEASE em:
  echo   %EXE%
  echo.
  echo Provavel: o .exe ainda nao foi buildado em RELEASE neste notebook.
  echo   Build:  dotnet build P1Fast.Cockpit.UI\P1Fast.Cockpit.UI.csproj -c Release -p:Platform=x64
  echo.
  pause
  exit /b 1
)

echo.
echo  ============================================================
echo     ATENCAO: isto vai AO VIVO em PRODUCAO.
echo     O app e o Command Box vao receber os dados deste cockpit.
echo     (canal cockpit-bubi-live)
echo  ============================================================
echo.
echo  Antes de continuar, confira:
echo    [ ] FT450: adaptador USB-CAN no notebook + central ligada (FTCAN 2.0 + pacote fixo no FTManager)
echo    [ ] RaceBox ligado (Bluetooth)
echo    [ ] internet do notebook (hotspot do iPhone) ativa
echo.
choice /c SN /n /m "Ir ao vivo agora? (S = sim / N = nao): "
if errorlevel 2 (
  echo Cancelado. Nada foi ao ar.
  timeout /t 2 >nul
  exit /b 0
)

echo.
echo Subindo o cockpit AO VIVO (producao)...
REM Abre na 2a tela (a do carro). Se cair na tela errada, troque 2 por 1 (ou 3).
REM --central=ft470: central FuelTech (FT470; a FT450 le igual) pela rede CAN (T4000 = --central=t4000).
REM --monitor-central: manda o estado da tela ao MONITOR CENTRAL (tela do meio do retrovisor, Raspberry 2),
REM    ~30 por segundo, para o IP do carro (192.168.47.12, rede sem roteador) E o da bancada (192.168.31.179).
REM    Sem a opcao a tela central fica em SEM SINAL DO NOTEBOOK (auditoria 07/12/2026). Entre aspas: a virgula fica.
REM --marchas=5: o cambio F18 tem 5 marchas a frente (Flavio 07/12/2026). Com ela, durante a contagem do freio
REM    a luz de troca so some na 5a marcha (painel 1954 = C). Sem ela, some a contagem inteira (regra antiga).
start "" "%EXE%" --live --producao --central=ft470 --display-index 2 "--monitor-central=192.168.47.12,192.168.31.179" --marchas=5
exit /b 0
