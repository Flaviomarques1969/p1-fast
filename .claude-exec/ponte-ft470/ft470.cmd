@echo off
REM P1 Fast - instala no notebook a LEITURA DA FUELTECH FT470 pela rede CAN (27/11/2026, pelo manual; teste no carro 07/12):
REM o cockpit le a FT470 (FTCAN 2.0) com --central=ft470 nos 4 icones, a moldura da reducao do cambio conta a 100 leituras
REM por segundo, a TV recebe avanco/injecao/oleo/combustivel/marcha, e vem a SONDA-FT470.cmd para o dia do teste.
REM Leva junto tudo do painel do Bruno, do um clique (08/11) e da aba Cambio da TV (26/11).
REM compila, abre a DEMONSTRACAO e manda o resultado de volta para o iMac. Baixado de http://192.168.31.180:8080
REM Nao apaga nada: se o notebook tiver alteracao local, o git recusa a troca e o relatorio diz.
setlocal EnableDelayedExpansion
title P1 Fast - leitura da FuelTech FT470
set "SRV=http://192.168.31.180:8080"
set "BR=claude/ft470-fueltech-20261126"
set "LOG=%TEMP%\p1fast-gps-%RANDOM%.txt"
echo ==== P1 Fast COCKPIT FT470 - %DATE% %TIME% - %COMPUTERNAME% ==== > "%LOG%"

echo Conferindo as gravacoes do GPS neste notebook...
echo --- gravacoes no notebook (mais novas primeiro) >> "%LOG%"
set "SES=%USERPROFILE%\p1fast-sessoes"
set "N=0"
set "ULT="
for /f "delims=" %%s in ('dir /b /o-d "%SES%\*.jsonl" 2^>nul') do (
  if !N! LSS 5 for %%z in ("%SES%\%%s") do echo %%~tz  %%~zz bytes  %%s >> "%LOG%"
  if !N!==0 set "ULT=%SES%\%%s"
  set /a N+=1
)
echo total de gravacoes: !N! >> "%LOG%"
if defined ULT (
  for /f %%c in ('findstr /i /c:"gps" "!ULT!" ^| find /c /v ""') do echo linhas com gps na mais nova: %%c >> "%LOG%"
  for /f %%c in ('findstr /c:"b562ff01" "!ULT!" ^| find /c /v ""') do echo linhas com pacote completo b562ff01: %%c >> "%LOG%"
)
tasklist /fi "imagename eq P1Fast.Cockpit.UI.exe" | find /i "P1Fast.Cockpit.UI.exe" >nul && echo cockpit ABERTO agora (a sessao so sobe ao fechar) >> "%LOG%"

echo Procurando a pasta do P1 Fast neste notebook...
set "SLN="
for /f "delims=" %%q in ('dir /s /b "%USERPROFILE%\P1Fast.Cockpit.sln" 2^>nul') do (
  echo achado: %%q >> "%LOG%"
  if not defined SLN if exist "%%~dpqIR-AO-VIVO-TESTE.cmd" set "SLN=%%q"
)
if not defined SLN (
  echo [ERRO] Nao achei o P1 Fast dentro de %USERPROFILE% >> "%LOG%"
  goto :enviar
)
for %%w in ("%SLN%") do set "COCK=%%~dpw"
pushd "%COCK%..\.."
echo pasta do projeto: %CD% >> "%LOG%"
echo --- conferencia do ensaio >> "%LOG%"
if defined P1FAST_SUPABASE_ANON (echo chave da nuvem: CONFIGURADA >> "%LOG%") else (echo chave da nuvem: FALTA - a gravacao fica so no notebook >> "%LOG%")
set "UIEXE=%COCK%P1Fast.Cockpit.UI\bin\x64\Debug\net8.0-windows10.0.19041.0\P1Fast.Cockpit.UI.exe"
if exist "%UIEXE%" (for %%e in ("%UIEXE%") do echo cockpit do ensaio: %%~te >> "%LOG%") else (echo cockpit do ensaio: NAO ACHEI >> "%LOG%")
set "UPOK="
for %%c in (Debug Release) do if exist "%COCK%P1Fast.Cockpit.Upload\bin\%%c\net8.0\p1fast-upload.exe" (set "UPOK=1" & for %%e in ("%COCK%P1Fast.Cockpit.Upload\bin\%%c\net8.0\p1fast-upload.exe") do echo programa de subida %%c: %%~te >> "%LOG%")
if not defined UPOK echo programa de subida: NAO ACHEI >> "%LOG%"
if exist "%COCK%..\..\web" (echo pasta web: ok >> "%LOG%") else (echo pasta web: FALTA - o cockpit nao acha o programa de subida >> "%LOG%")

echo --- versao antes >> "%LOG%"
git branch --show-current >> "%LOG%" 2>&1
git log -1 --format="%%h %%ci %%s" >> "%LOG%" 2>&1
git status --short --untracked-files=no >> "%LOG%" 2>&1

echo --- video e inicio automatico (so leitura) >> "%LOG%"
curl.exe -s -m 3 http://localhost:8765/api/vivo >> "%LOG%" 2>&1 || echo servidor de video: nao respondeu agora >> "%LOG%"
echo.>> "%LOG%"
powershell -NoProfile -Command "$w=New-Object -ComObject WScript.Shell; $s=[Environment]::GetFolderPath('Startup'); $n=0; foreach($f in (Get-ChildItem $s -Filter *.lnk)){ $n++; 'inicio automatico: '+$f.Name+' -> '+$w.CreateShortcut($f.FullName).TargetPath }; if($n -eq 0){'inicio automatico: nenhum atalho'}" >> "%LOG%" 2>&1
REM Item 5 (06/11): NAO fecha o cockpit que esta GRAVANDO de verdade (05/11 17:46 o instalador fechou
REM um cockpit no meio de uma gravacao). Gravacao viva = <id>.meta.json com "Status" gravando e "Sim" false
REM E o <id>.jsonl escrito nos ultimos 2 minutos (gravacao viva escreve varias vezes por segundo; orfa velha
REM de queda fica de fora). Se a conferencia nao rodar, tambem recusa (melhor nao instalar que cortar o stint).
REM -LiteralPath: pasta do usuario com colchete nao vira curinga; pasta que existe mas nao lista (acesso negado) = sem CONFERIDO = recusa.
REM Sem -Filter na listagem: com -Filter o PowerShell engole o acesso negado e devolve lista vazia (medido 06/11); o nome se confere no laco.
set "GRAVANDO="
set "CONF="
tasklist /fi "imagename eq P1Fast.Cockpit.UI.exe" | find /i "P1Fast.Cockpit.UI.exe" >nul
if not errorlevel 1 (
  echo --- conferindo se o cockpit esta gravando >> "%LOG%"
  for /f "usebackq tokens=1,2" %%a in (`powershell -NoProfile -Command "$d=Join-Path $env:USERPROFILE 'p1fast-sessoes'; $lim=(Get-Date).AddMinutes(-2); $ok=$true; if(Test-Path -LiteralPath $d){ try { $ms=Get-ChildItem -LiteralPath $d -ErrorAction Stop } catch { $ok=$false; $ms=@() }; foreach($m in $ms){ if($m.Name -notlike '*.meta.json'){ continue }; try { $j=ConvertFrom-Json (Get-Content -Raw -LiteralPath $m.FullName) } catch { continue }; if($j.Status -eq 'gravando' -and $j.Sim -eq $false){ $l=Join-Path $d ($j.Id+'.jsonl'); if((Test-Path -LiteralPath $l) -and ((Get-Item -LiteralPath $l).LastWriteTime -gt $lim)){ 'GRAVANDO '+$j.Id } } } }; if($ok){'CONFERIDO'}"`) do (
    if "%%a"=="GRAVANDO" set "GRAVANDO=%%b"
    if "%%a"=="CONFERIDO" set "CONF=1"
  )
  if defined GRAVANDO (
    echo [RECUSADO] O cockpit esta GRAVANDO agora - gravacao !GRAVANDO!. Nada foi instalado e o cockpit continua aberto. >> "%LOG%"
    echo Rode de novo com o carro parado no box: a gravacao fecha sozinha depois de 12 s parado. >> "%LOG%"
    goto :enviar
  )
  if not defined CONF (
    echo [RECUSADO] Nao consegui conferir se o cockpit esta gravando. Nada foi instalado e o cockpit continua aberto. >> "%LOG%"
    echo Feche o cockpit pelo X ^(a gravacao fecha certa e sobe^) e rode de novo. >> "%LOG%"
    goto :enviar
  )
  echo nenhuma gravacao viva - pode fechar >> "%LOG%"
)
REM Fecha o cockpit SOZINHO: primeiro pede para fechar (a gravacao fecha certa e sobe),
REM espera ate 30 s; so se nao fechar, forca. O RaceBox so conversa com um programa por vez.
tasklist /fi "imagename eq P1Fast.Cockpit.UI.exe" | find /i "P1Fast.Cockpit.UI.exe" >nul
if not errorlevel 1 (
  echo Fechando o cockpit aberto...
  echo --- fechando o cockpit aberto >> "%LOG%"
  taskkill /im P1Fast.Cockpit.UI.exe >nul 2>&1
  for /l %%i in (1,1,15) do (
    tasklist /fi "imagename eq P1Fast.Cockpit.UI.exe" | find /i "P1Fast.Cockpit.UI.exe" >nul && ping -n 3 127.0.0.1 >nul
  )
  tasklist /fi "imagename eq P1Fast.Cockpit.UI.exe" | find /i "P1Fast.Cockpit.UI.exe" >nul
  if not errorlevel 1 (echo nao fechou pedindo - forcando >> "%LOG%" & taskkill /f /im P1Fast.Cockpit.UI.exe >> "%LOG%" 2>&1 & ping -n 3 127.0.0.1 >nul)
)
tasklist /fi "imagename eq P1Fast.Cockpit.UI.exe" | find /i "P1Fast.Cockpit.UI.exe" >nul
if not errorlevel 1 (
  echo [PARADO] O cockpit continua aberto mesmo forcando. Feche na mao e rode de novo. >> "%LOG%"
  goto :enviar
)
echo cockpit fechado >> "%LOG%"

REM FT470 (27/11): o "um clique" de 08/11 gravou os icones novos (video, camera, Apple TV) por cima dos arquivos do git.
REM A versao nova JA TRAZ esse mesmo conteudo (+ --central=ft470). So devolve ao git o arquivo que for EXATAMENTE o do
REM um clique (sha256 conferido), guardando uma copia; qualquer outra alteracao local fica e o git recusa a troca.
REM Se a troca falhar, a copia do um clique volta para o lugar (o icone nunca fica com a versao antiga).
echo --- icones do um clique (08/11) >> "%LOG%"
set "VOLTAR="
for %%f in (P1FAST-AO-VIVO.cmd TESTE-AO-VIVO.cmd) do (
  set "H="
  if exist "%COCK%%%f" for /f "skip=1 delims=" %%h in ('certutil -hashfile "%COCK%%%f" SHA256 ^| findstr /v ":"') do if not defined H set "H=%%h"
  if defined H set "H=!H: =!"
  set "UMC="
  if /i "!H!"=="bfeda348b10126fbb6060a5c67c3f3d922d9910116c448da08d6b5a9b0d4bc38" set "UMC=1"
  if /i "!H!"=="97c748a54b82d11b685fea46ca549f00a7a16553e8b533d64bb36f30e8a2092e" set "UMC=1"
  if defined UMC (
    copy /y "%COCK%%%f" "%TEMP%\p1fast-um-clique-%%f" >nul
    git checkout -- "windows/cockpit/%%f" >> "%LOG%" 2>&1
    set "VOLTAR=!VOLTAR! %%f"
    echo %%f: era o do um clique - devolvido ao git, copia em %TEMP%\p1fast-um-clique-%%f >> "%LOG%"
  ) else (
    echo %%f: nao e o do um clique [!H!] - fica como esta >> "%LOG%"
  )
)

echo Baixando a versao nova...
echo --- git fetch / checkout >> "%LOG%"
git fetch origin %BR% >> "%LOG%" 2>&1
git checkout %BR% >> "%LOG%" 2>&1
if errorlevel 1 (
  for %%f in (!VOLTAR!) do (copy /y "%TEMP%\p1fast-um-clique-%%f" "%COCK%%%f" >nul & echo %%f: o do um clique voltou para o lugar >> "%LOG%")
  echo [ERRO] O git recusou trocar de versao - veja acima. Nada foi apagado. >> "%LOG%"
  goto :enviar
)
git pull --ff-only >> "%LOG%" 2>&1
git log -1 --format="agora em: %%h %%s" >> "%LOG%" 2>&1

echo Compilando o cockpit (leva alguns minutos)...
echo --- dotnet build >> "%LOG%"
pushd "%COCK%P1Fast.Cockpit.UI"
REM a compilacao escreve num arquivo SO DELA e sem processos auxiliares (nodeReuse): os
REM auxiliares do MSBuild seguravam o relatorio e as linhas seguintes nao entravam nele
set "MSBUILDDISABLENODEREUSE=1"
set "BLOG=%TEMP%\p1fast-build-%RANDOM%.txt"
call dotnet build P1Fast.Cockpit.UI.csproj -p:Platform=x64 -nologo -v q -nodeReuse:false > "%BLOG%" 2>&1
set "RC=!ERRORLEVEL!"
popd
call dotnet build-server shutdown >nul 2>&1
type "%BLOG%" >> "%LOG%"
echo --- programa de subida (p1fast-upload) >> "%LOG%"
set "BLOG2=%TEMP%\p1fast-build-up-%RANDOM%.txt"
call dotnet build "%COCK%P1Fast.Cockpit.Upload\P1Fast.Cockpit.Upload.csproj" -nologo -v q -nodeReuse:false > "%BLOG2%" 2>&1
set "RCU=!ERRORLEVEL!"
call dotnet build-server shutdown >nul 2>&1
type "%BLOG2%" >> "%LOG%"
if "!RCU!"=="0" (echo [OK] programa de subida compilado >> "%LOG%") else (echo [ERRO] programa de subida NAO compilou - codigo !RCU! >> "%LOG%")
REM o sucesso tambem se confirma pela frase do compilador (pt ou en), nao so pelo codigo
set "ZERO="
findstr /r /c:" 0 Erro" /c:" 0 Error" "%BLOG%" >nul && set "ZERO=1"
if "!RC!"=="0" if defined ZERO (echo [OK] COMPILOU >> "%LOG%") else (echo [ERRO] NAO COMPILOU - codigo !RC! >> "%LOG%")
if not "!RC!"=="0" echo [ERRO] NAO COMPILOU - codigo !RC! >> "%LOG%"

REM RELEASE tambem: os atalhos AO VIVO e TESTE AO VIVO abrem o Release. Relatorio proprio:
REM a falha de um nao esconde a do outro.
echo Compilando o cockpit RELEASE...
echo --- dotnet build RELEASE >> "%LOG%"
pushd "%COCK%P1Fast.Cockpit.UI"
set "BLOG3=%TEMP%\p1fast-build-rel-%RANDOM%.txt"
call dotnet build P1Fast.Cockpit.UI.csproj -c Release -p:Platform=x64 -nologo -v q -nodeReuse:false > "%BLOG3%" 2>&1
set "RCR=!ERRORLEVEL!"
popd
call dotnet build-server shutdown >nul 2>&1
type "%BLOG3%" >> "%LOG%"
set "ZEROR="
findstr /r /c:" 0 Erro" /c:" 0 Error" "%BLOG3%" >nul && set "ZEROR=1"
if "!RCR!"=="0" if defined ZEROR (echo [OK] RELEASE COMPILOU >> "%LOG%") else (echo [ERRO] RELEASE NAO COMPILOU - codigo !RCR! >> "%LOG%")
if not "!RCR!"=="0" echo [ERRO] RELEASE NAO COMPILOU - codigo !RCR! >> "%LOG%"
set "RELEXE=%COCK%P1Fast.Cockpit.UI\bin\x64\Release\net8.0-windows10.0.19041.0\P1Fast.Cockpit.UI.exe"
if exist "%RELEXE%" (for %%e in ("%RELEXE%") do echo cockpit RELEASE: %%~te >> "%LOG%") else (echo cockpit RELEASE: NAO ACHEI >> "%LOG%")

REM Icones AO VIVO e TESTE AO VIVO: uma vez, so se as DUAS compilacoes passaram.
set "ICOK="
findstr /c:"[OK] COMPILOU" "%LOG%" >nul && findstr /c:"[OK] RELEASE COMPILOU" "%LOG%" >nul && set "ICOK=1"
if defined ICOK (
  echo --- icones - INSTALAR-ICONE >> "%LOG%"
  call "%COCK%INSTALAR-ICONE.cmd" < nul >> "%LOG%" 2>&1
) else (
  echo icones: NAO instalados - alguma compilacao falhou >> "%LOG%"
)

:enviar
echo.
type "%LOG%"
echo.
echo Enviando o resultado para o iMac...
curl.exe -s -m 20 -X POST -H "Content-Type: text/plain" --data-binary "@%LOG%" %SRV%/resposta
if errorlevel 1 echo [AVISO] Nao consegui enviar ao iMac. O relatorio esta em %LOG%
echo.
findstr /c:"[OK] COMPILOU" "%LOG%" >nul
if errorlevel 1 (
  echo Pode fechar esta janela.
  pause
  exit /b 1
)
echo Abrindo a DEMONSTRACAO (dados de mentira, nao vai ao ar)...
curl.exe -s -m 10 -X POST -H "Content-Type: text/plain" --data-binary "COCKPIT FT470: DEMONSTRACAO ABERTA PELO ATUALIZADOR %DATE% %TIME%" %SRV%/resposta >nul
REM --demo = cenas fixas sinteticas, sem hardware e sem publicar. Release se compilou; senao o Debug.
set "DEMOEXE=%UIEXE%"
findstr /c:"[OK] RELEASE COMPILOU" "%LOG%" >nul
if not errorlevel 1 if exist "%RELEXE%" set "DEMOEXE=%RELEXE%"
start "" "%DEMOEXE%" --demo
exit /b 0
