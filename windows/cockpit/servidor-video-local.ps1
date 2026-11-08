# ============================================================================
#  Servidor local do vídeo da pista (p1tv) — roda no PRÓPRIO notebook.
#  Serve a página corrigida de web/teste-aparelhos/ em http://localhost:8765/
#  e REPASSA o POST /api/room pro backend de vídeo (porta de room.js).
#  Com isso o vídeo roda sem depender do deploy no Vercel (Mac).
#  localhost é "contexto seguro" -> a câmera funciona normalmente.
# ============================================================================
# v6 (08/11/2026): -Canal diz em que canal a pagina da camera reabre sozinha. O icone P1 FAST - AO VIVO
# passa -Canal cockpit-bubi-live (o canal do carro); o TESTE AO VIVO passa o de teste. Sem -Canal = teste.
param([string]$Canal = 'cockpit-bubi-dev-teste')
$ErrorActionPreference = 'SilentlyContinue'
if ($Canal -notmatch '^cockpit-bubi-[a-z0-9-]{1,40}$') { $Canal = 'cockpit-bubi-dev-teste' }
$root = (Resolve-Path (Join-Path $PSScriptRoot '..\..')).Path
$prefix = 'http://localhost:8765/'
$ROOM_BACKEND = 'https://fam-racing.vercel.app/api/video/room'
$EVENT_ID = 'p1-teste-aparelhos'
# Versao deste servidor (auditoria 2026-07-11): exposta em /api/vivo. Quando um servidor
# NOVO acha a porta ocupada por um VELHO (sem /api/vivo ou ver menor), ele encerra o velho
# e assume — senao um servidor de dias atras seguraria a porta com codigo antigo pra sempre
# (aconteceu de verdade: servidor de 07/07 vivo na auditoria de 11/07).
$VERSAO = 6

# Gravacao do video transmitido (28/10/2026, pedido do Flavio): a pagina manda pedacos .webm em
# POST /api/gravar/<arquivo> e este servidor ACRESCENTA no fim do arquivo, em ordem, aqui:
$PASTA_VIDEO = Join-Path $env:USERPROFILE 'p1fast-sessoes\video'
# Abaixo disto de espaco livre o servidor recusa (507) e a pagina para de gravar — o notebook
# nunca enche o disco por causa do video (a transmissao continua).
$LIVRE_MINIMO = 2GB
try { [void](New-Item -ItemType Directory -Force -Path $PASTA_VIDEO) } catch { }

# Notebook acordado (E3 da TV do box ao vivo, 27/10/2026): enquanto este servidor roda, o Windows
# NAO dorme nem apaga a tela (ES_CONTINUOUS | ES_SYSTEM_REQUIRED | ES_DISPLAY_REQUIRED). Vale so
# para esta thread (o laco abaixo): fechou a janela do servidor, o Windows volta ao normal.
try {
  Add-Type -Namespace P1Fast -Name Energia -MemberDefinition '[DllImport("kernel32.dll")] public static extern uint SetThreadExecutionState(uint esFlags);'
  [void][P1Fast.Energia]::SetThreadExecutionState([uint32]2147483651)  # 0x80000003
} catch { Write-Output "Aviso: nao consegui impedir o notebook de dormir ($($_.Exception.Message))." }

$listener = New-Object System.Net.HttpListener
$listener.Prefixes.Add($prefix)
try { $listener.Start() } catch {
  # Porta ocupada: se o dono e desta versao (ou mais novo), sai — ja tem servidor bom.
  $verDoDono = $null
  try { $verDoDono = (Invoke-RestMethod 'http://localhost:8765/api/vivo' -TimeoutSec 3).ver } catch { $verDoDono = $null }
  if ($null -ne $verDoDono -and [int]$verDoDono -ge $VERSAO) {
    Write-Output "Porta 8765 ja em uso por um servidor atual (v$verDoDono). Saindo."
    return
  }
  Write-Output "Porta 8765 em uso por um servidor ANTIGO -> encerrando o antigo e assumindo..."
  Get-CimInstance Win32_Process -Filter "Name='powershell.exe'" |
    Where-Object { $_.ProcessId -ne $PID -and $_.CommandLine -match 'servidor-video-local' } |
    ForEach-Object { Stop-Process -Id $_.ProcessId -Force -ErrorAction SilentlyContinue }
  Start-Sleep -Seconds 2
  # HttpListener que falhou no Start() fica DESCARTADO (.NET) — a nova tentativa
  # precisa de uma instancia NOVA, senao falha sempre (provado em bancada 11/07).
  $listener = New-Object System.Net.HttpListener
  $listener.Prefixes.Add($prefix)
  try { $listener.Start() } catch {
    Write-Output "Nao consegui assumir a porta 8765 (dono nao identificado). Saindo."
    return
  }
}
Write-Output "Servidor de video local em $prefix (raiz: $root). Feche esta janela para parar."

$mime = @{
  '.html'='text/html; charset=utf-8'; '.htm'='text/html; charset=utf-8';
  '.js'='text/javascript; charset=utf-8'; '.mjs'='text/javascript; charset=utf-8';
  '.css'='text/css; charset=utf-8'; '.json'='application/json; charset=utf-8';
  '.svg'='image/svg+xml'; '.ico'='image/x-icon'; '.png'='image/png';
  '.jpg'='image/jpeg'; '.jpeg'='image/jpeg'; '.gif'='image/gif';
  '.woff'='font/woff'; '.woff2'='font/woff2'; '.ttf'='font/ttf'; '.map'='application/json'
}

Add-Type -AssemblyName System.Net.Http
$http = New-Object System.Net.Http.HttpClient
# Timeout CURTO no proxy (auditoria 2026-07-11): o default de 100 s deixava este
# servidor (single-thread) preso atras de uma internet de pista morta — e ai nem
# os arquivos da propria pagina eram mais servidos. 15 s e folga suficiente.
$http.Timeout = [TimeSpan]::FromSeconds(15)

# Batimento da pagina (auditoria 2026-07-11): a pagina POSTa /api/vivo a cada 5 s;
# a VIGIA-T4000 pergunta (GET) e, se nao ha batimento (aba fechada/navegador caiu),
# reabre a pagina sozinha. -1 = nenhum batimento desde que o servidor subiu.
$vivoTs = $null

# REABRE A PAGINA SOZINHO (v5, 08/11/2026): a pagina da camera fechou as 02h20 e ninguem a reabriu —
# a VIGIA-T4000 so age com a T4000 na USB (a injecao agora e FuelTech). Agora o PROPRIO servidor confere
# o batimento: 90 s sem batimento (ou sem nenhum desde que subiu) -> abre a pagina de novo, no mesmo
# endereco (canal) que foi aberto por ultimo; depois espera 5 min antes de tentar outra vez (nunca martela).
# Desligar: P1FAST_SEM_REABRIR=1 no ambiente.
$subiuEm = [DateTime]::UtcNow
$ultimaReabertura = [DateTime]::MinValue
$enderecoPagina = $prefix + '?canal=' + $Canal
$SEM_BATIMENTO_S = 90
$ENTRE_REABERTURAS_S = 300
if ($env:P1FAST_SEM_REABRIR_S) { $SEM_BATIMENTO_S = [int]$env:P1FAST_SEM_REABRIR_S; $ENTRE_REABERTURAS_S = [int]$env:P1FAST_SEM_REABRIR_S * 3 }
function Conferir-Pagina {
  if ($env:P1FAST_SEM_REABRIR -eq '1') { return }
  $agora = [DateTime]::UtcNow
  $ref = $subiuEm; if ($null -ne $script:vivoTs) { $ref = $script:vivoTs }
  if (($agora - $ref).TotalSeconds -lt $SEM_BATIMENTO_S) { return }
  if (($agora - $script:ultimaReabertura).TotalSeconds -lt $ENTRE_REABERTURAS_S) { return }
  $script:ultimaReabertura = $agora
  Write-Output ((Get-Date -Format 'HH:mm:ss') + ' pagina da camera sem batimento -> reabrindo ' + $script:enderecoPagina)
  try { Start-Process $script:enderecoPagina } catch { Write-Output ('nao consegui reabrir: ' + $_.Exception.Message) }
}

while ($listener.IsListening) {
  try {
    # espera o proximo pedido em fatias de 5 s; sem pedido (pagina fechada = ninguem bate) confere o batimento
    $pedido = $listener.BeginGetContext($null, $null)
    while (-not $pedido.AsyncWaitHandle.WaitOne(5000)) { Conferir-Pagina }
    $ctx = $listener.EndGetContext($pedido)
    $req = $ctx.Request
    $res = $ctx.Response
    $res.Headers.Add('Access-Control-Allow-Origin','*')
    $path = [System.Uri]::UnescapeDataString($req.Url.AbsolutePath)

    if ($path -eq '/api/vivo') {
      if ($req.HttpMethod -eq 'POST') { $vivoTs = [DateTime]::UtcNow }
      $age = -1
      if ($null -ne $vivoTs) { $age = [int64](([DateTime]::UtcNow - $vivoTs).TotalMilliseconds) }
      $bytes = [System.Text.Encoding]::UTF8.GetBytes('{"ageMs":' + $age + ',"ver":' + $VERSAO + ',"canal":"' + ($enderecoPagina -replace '^.*canal=','') + '"}')
      $res.ContentType = 'application/json; charset=utf-8'
      $res.ContentLength64 = $bytes.Length
      $res.OutputStream.Write($bytes, 0, $bytes.Length)
      $res.Close()
      continue
    }

    if ($path -eq '/api/gravar' -or $path.StartsWith('/api/gravar/')) {
      # GET /api/gravar = lista dos arquivos gravados + espaco livre (conferencia).
      # POST /api/gravar/<arquivo> = acrescenta o pedaco no fim do arquivo. Nome so com
      # letras/numeros/._- e terminando em .webm (nada de sair da pasta).
      $code = 200
      $text = ''
      try {
        $livre = (New-Object System.IO.DriveInfo ([System.IO.Path]::GetPathRoot($PASTA_VIDEO))).AvailableFreeSpace
        if ($req.HttpMethod -eq 'POST') {
          $nome = $path.Substring('/api/gravar/'.Length)
          if ($nome -notmatch '^[A-Za-z0-9_.-]{1,120}\.webm$') {
            $code = 400; $text = '{"error":"nome de arquivo invalido"}'
          } elseif ($livre -lt $LIVRE_MINIMO) {
            $code = 507; $text = '{"error":"disco quase cheio","livreBytes":' + $livre + '}'
          } else {
            $fs = [System.IO.File]::Open((Join-Path $PASTA_VIDEO $nome), [System.IO.FileMode]::Append, [System.IO.FileAccess]::Write, [System.IO.FileShare]::Read)
            try { $req.InputStream.CopyTo($fs) } finally { $fs.Close() }
            $tam = (Get-Item (Join-Path $PASTA_VIDEO $nome)).Length
            $text = '{"ok":true,"bytes":' + $tam + '}'
          }
        } else {
          $lista = @(Get-ChildItem -Path $PASTA_VIDEO -Filter '*.webm' | Sort-Object Name | ForEach-Object { @{ nome = $_.Name; bytes = $_.Length } })
          $text = (@{ pasta = $PASTA_VIDEO; livreBytes = $livre; arquivos = $lista } | ConvertTo-Json -Compress -Depth 4)
        }
      } catch {
        $code = 500; $text = '{"error":"falha ao gravar no disco"}'
      }
      $res.StatusCode = $code
      $res.ContentType = 'application/json; charset=utf-8'
      $bytes = [System.Text.Encoding]::UTF8.GetBytes($text)
      $res.ContentLength64 = $bytes.Length
      $res.OutputStream.Write($bytes, 0, $bytes.Length)
      $res.Close()
      continue
    }

    if ($path -eq '/api/room') {
      # porta de room.js: cria/recupera a sala do dia no backend de video (server-to-server).
      # Backend inacessivel = 502 com corpo claro (a pagina ja trata como falha e religa
      # com backoff) — antes a excecao derrubava a resposta no meio (reset sem status).
      # Data da sala em BRASILIA (UTC-3, sem horario de verao), a mesma conta da ponte do site
      # (web/teste-aparelhos/api/room.js) — antes o relogio local x UTC da ponte separava as salas
      # das 21h as 24h. Nao depende do fuso configurado no notebook.
      $dateISO = [DateTime]::UtcNow.AddHours(-3).ToString('yyyy-MM-dd')
      $payload = (@{ eventId=$EVENT_ID; dateISO=$dateISO } | ConvertTo-Json -Compress)
      $content = New-Object System.Net.Http.StringContent($payload, [System.Text.Encoding]::UTF8, 'application/json')
      $code = 502
      $text = '{"error":"backend de video inacessivel (internet da pista fora?)"}'
      try {
        $r = $http.PostAsync($ROOM_BACKEND, $content).Result
        if ($null -ne $r) {
          $code = [int]$r.StatusCode
          $text = $r.Content.ReadAsStringAsync().Result
        }
      } catch { }
      $res.StatusCode = $code
      $res.ContentType = 'application/json; charset=utf-8'
      $bytes = [System.Text.Encoding]::UTF8.GetBytes($text)
      $res.ContentLength64 = $bytes.Length
      $res.OutputStream.Write($bytes, 0, $bytes.Length)
      $res.Close()
      continue
    }

    if ($path -eq '/') {
      # guarda o endereco (com o canal) da pagina aberta por ultimo: a reabertura volta nele
      # v6: sem ?canal a pagina ouve o canal do carro (canalDaPagina) -> a reabertura tambem volta nele
      $q = $req.Url.Query
      if ($q -match '^\?canal=cockpit-bubi-[a-z0-9-]{1,40}$') { $enderecoPagina = $prefix + $q }
      elseif ([string]::IsNullOrEmpty($q)) { $enderecoPagina = $prefix + '?canal=cockpit-bubi-live' }
      $path = '/web/teste-aparelhos/index.html'
    }
    $file = Join-Path $root ($path.TrimStart('/'))
    if (Test-Path $file -PathType Leaf) {
      $ext = [System.IO.Path]::GetExtension($file).ToLower()
      $ct = $mime[$ext]; if (-not $ct) { $ct = 'application/octet-stream' }
      $bytes = [System.IO.File]::ReadAllBytes($file)
      $res.Headers.Add('Cache-Control','no-store, no-cache, must-revalidate')
      $res.ContentType = $ct
      $res.ContentLength64 = $bytes.Length
      $res.OutputStream.Write($bytes, 0, $bytes.Length)
    } else {
      $res.StatusCode = 404
    }
    $res.Close()
  } catch { try { $ctx.Response.Close() } catch {} }
}
