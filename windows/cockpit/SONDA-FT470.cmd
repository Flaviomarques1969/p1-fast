@echo off
REM P1 Fast - SONDA DA FT470 (FuelTech) PELA REDE CAN - teste no carro (07/12/2026)
REM O que faz: fecha o cockpit (ele segura a porta do adaptador), escuta a CAN A por 30 s com o
REM adaptador USB-CAN, mostra o veredito e guarda TODA linha crua num arquivo. Depois tenta mandar
REM o relatorio e a captura para o iMac (ponte da casa). Nao muda nada na FT470 nem no notebook.
REM Antes (no FuelTech Vision): Minha VCU > Portas CAN > Porta A LIGADA, FTCAN 2.0, Dados em tempo
REM real FTCAN 2.0 ligado, Broadcasts legados CAN A ligado, Intervalo de envio 0,01 s; Gravar na VCU
REM e DESLIGAR/LIGAR a FT470. Fios: pino 7 = CAN A+, pino 29 = CAN A-, GND do adaptador no negativo.
REM Spec: docs\hardware\FT470_FTCAN_SPEC.md
setlocal EnableDelayedExpansion
title P1 Fast - sonda da FT470
set "SRV=http://192.168.31.180:8080"
set "COCK=%~dp0"
set "PASTA=%USERPROFILE%\p1fast-sonda-ft470"
if not exist "%PASTA%" mkdir "%PASTA%"
for /f "tokens=1-3 delims=/" %%a in ("%DATE%") do set "DIA=%%c%%b%%a"
set "HORA=%TIME: =0%"
set "CARIMBO=%DIA%-%HORA:~0,2%%HORA:~3,2%%HORA:~6,2%"
set "LOG=%PASTA%\sonda-ft470-%CARIMBO%.txt"
set "BRUTO=%PASTA%\ft470-can-%CARIMBO%.txt"
echo ==== P1 Fast SONDA FT470 - %DATE% %TIME% - %COMPUTERNAME% ==== > "%LOG%"
pushd "%COCK%"
git log -1 --format="versao: %%h %%s" >> "%LOG%" 2>&1
popd

tasklist /fi "imagename eq P1Fast.Cockpit.UI.exe" | find /i "P1Fast.Cockpit.UI.exe" >nul
if not errorlevel 1 (
  echo Fechando o cockpit para liberar a porta do adaptador...
  echo --- fechando o cockpit >> "%LOG%"
  taskkill /im P1Fast.Cockpit.UI.exe >nul 2>&1
  for /l %%i in (1,1,15) do (
    tasklist /fi "imagename eq P1Fast.Cockpit.UI.exe" | find /i "P1Fast.Cockpit.UI.exe" >nul && ping -n 3 127.0.0.1 >nul
  )
  tasklist /fi "imagename eq P1Fast.Cockpit.UI.exe" | find /i "P1Fast.Cockpit.UI.exe" >nul
  if not errorlevel 1 (taskkill /f /im P1Fast.Cockpit.UI.exe >> "%LOG%" 2>&1 & ping -n 3 127.0.0.1 >nul)
)

echo --- portas COM presentes >> "%LOG%"
powershell -NoProfile -Command "[System.IO.Ports.SerialPort]::GetPortNames() -join ' '" >> "%LOG%" 2>&1

echo Compilando e rodando a sonda (escuta a CAN por 30 s)...
echo --- sonda >> "%LOG%"
set "MSBUILDDISABLENODEREUSE=1"
call dotnet run --project "%COCK%P1Fast.Cockpit.MotorProbe" -nologo -- --central=ft470 --espera=600 --leitura=30 --bruto="%BRUTO%" >> "%LOG%" 2>&1
call dotnet build-server shutdown >nul 2>&1

echo.
type "%LOG%"
echo.
echo Enviando o relatorio para o iMac...
curl.exe -s -m 20 -X POST -H "Content-Type: text/plain" --data-binary "@%LOG%" %SRV%/resposta
if errorlevel 1 echo [AVISO] Nao consegui enviar ao iMac (fora da rede de casa?). O relatorio esta em %LOG%
if exist "%BRUTO%" (
  curl.exe -s -m 60 -X POST -H "Content-Type: text/plain" --data-binary "@%BRUTO%" %SRV%/resposta
  if errorlevel 1 echo [AVISO] A captura crua ficou em %BRUTO%
)
echo.
echo Relatorio: %LOG%
echo Captura crua: %BRUTO%
pause
