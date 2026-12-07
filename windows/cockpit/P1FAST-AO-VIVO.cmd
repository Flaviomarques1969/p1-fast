@echo off
REM ============================================================================
REM  P1 FAST - AO VIVO (um clique faz tudo) - VIDEO RODA NO PROPRIO NOTEBOOK
REM   1) sobe o servidor de video LOCAL (serve a pagina corrigida + /api/room).
REM      Nao depende do Vercel/Mac. Se ja estiver rodando, ele se encerra sozinho.
REM   2) abre o video (http://localhost:8765/) - a pagina liga SOZINHA (camera+GPS).
REM      Abre primeiro, entao fica POR TRAS.
REM   3) sobe a tela do piloto (.exe --live --producao) em TELA CHEIA, POR CIMA.
REM  1a vez: o navegador pede "permitir camera?" - faca esse permitir UMA vez com o
REM  ABRIR-VIDEO-PISTA.cmd (video visivel). Depois ele lembra e liga sozinho atras.
REM  Para ENSAIO sem ir ao ar, use IR-AO-VIVO-TESTE.cmd.
REM ============================================================================
setlocal
chcp 65001 >nul
title P1 FAST - AO VIVO

REM UM CLIQUE (08/11/2026, pedido do Flavio: "executar o P1 Fast e tudo funciona sozinho"):
REM  - o servidor de video sobe SEMPRE (se ja roda um atual, ele mesmo sai) e reabre a pagina da
REM    camera sozinho no canal do carro se ela fechar (servidor v6, -Canal);
REM  - a pagina so abre se nenhuma aba estiver batendo (clicar 2x nao empilha abas);
REM  - o cockpit so sobe se ainda nao estiver aberto (o RaceBox conversa com um programa por vez);
REM  - camera e RaceBox podem ser ligados antes ou depois: a pagina re-escolhe a camera quando ela
REM    aparece na USB e o cockpit varre o Bluetooth ate achar o RaceBox.
set "CANAL=cockpit-bubi-live"
set "EXE=%~dp0P1Fast.Cockpit.UI\bin\x64\Release\net8.0-windows10.0.19041.0\P1Fast.Cockpit.UI.exe"

REM 1) servidor de video local (serve a pagina + /api/room; reabre a pagina no canal do carro)
start "Servidor de video P1 Fast" /min powershell -NoProfile -ExecutionPolicy Bypass -File "%~dp0servidor-video-local.ps1" -Canal %CANAL%
timeout /t 4 >nul

REM 2) pagina da camera (video + Apple TV), por tras - so se nenhuma aba estiver viva
powershell -NoProfile -Command "try { $v = Invoke-RestMethod 'http://localhost:8765/api/vivo' -TimeoutSec 3; if ($v.ageMs -ge 0 -and $v.ageMs -lt 15000) { exit 0 } } catch { }; exit 1"
if errorlevel 1 (
  start "" "http://localhost:8765/?canal=%CANAL%"
  timeout /t 3 >nul
) else (
  echo Pagina da camera ja esta aberta.
)

REM 3) cockpit do piloto: se ja esta no ar, pronto (nao sobe outra copia)
tasklist /FI "IMAGENAME eq P1Fast.Cockpit.UI.exe" 2>nul | find /I "P1Fast.Cockpit.UI.exe" >nul
if not errorlevel 1 (
  echo P1 Fast ja esta no ar - video conferido, nada mais a fazer.
  timeout /t 3 >nul
  exit /b 0
)

REM 4) AO VIVO roda o build RELEASE. Se ainda nao existe neste notebook, compila (1a vez leva minutos).
REM    Nunca cai no Debug em silencio.
if not exist "%EXE%" (
  echo.
  echo  Primeira vez: compilando o cockpit RELEASE, aguarde...
  set "MSBUILDDISABLENODEREUSE=1"
  call dotnet build "%~dp0P1Fast.Cockpit.UI\P1Fast.Cockpit.UI.csproj" -c Release -p:Platform=x64 -nologo -v q -nodeReuse:false
  call dotnet build-server shutdown >nul 2>&1
)
if not exist "%EXE%" (
  echo.
  echo [ERRO] O cockpit RELEASE nao compilou e nao existe em:
  echo   %EXE%
  echo O video segue no ar; so a tela do piloto nao subiu.
  echo.
  pause
  exit /b 1
)

REM 5) tela do piloto em TELA CHEIA, POR CIMA, na 2a tela (a do carro).
REM    --display-index usa a MESMA numeracao da Configuracao de Tela do Windows.
REM    Se abrir na tela errada, troque 2 por 1 (ou 3) aqui embaixo.
REM    --central=ft470: a central do Celta e FuelTech (FT470; a FT450 le igual) pela rede CAN,
REM    FTCAN 2.0 - docs\hardware\FT470_FTCAN_SPEC.md. Injepro T4000 (USB) = --central=t4000.
REM --monitor-central: manda o estado da tela ao MONITOR CENTRAL (tela do meio do retrovisor, Raspberry 2),
REM    ~30 por segundo, para o IP do carro (192.168.47.12, rede sem roteador) E o da bancada (192.168.31.179).
REM    Sem a opcao a tela central fica em SEM SINAL DO NOTEBOOK (auditoria 07/12/2026). Entre aspas: a virgula fica.
REM --marchas=5: o cambio F18 tem 5 marchas a frente (Flavio 07/12/2026). Com ela, durante a contagem do freio
REM    a luz de troca so some na 5a marcha (painel 1954 = C). Sem ela, some a contagem inteira (regra antiga).
start "" "%EXE%" --live --producao --central=ft470 --display-index 2 "--monitor-central=192.168.47.12,192.168.31.179" --marchas=5
exit /b 0
