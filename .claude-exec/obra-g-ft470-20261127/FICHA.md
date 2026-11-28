# OBRA — G da FT470 EM PARALELO ao do RaceBox + comparação de qualidade (pedido 27/11/2026 ~19h4x)

Janela «FUELTECH - G da FT470 × RaceBox lado a lado» (ttys003). Território: o de `ft470-fueltech-1126` (mesma janela; soltar e
reservar com nome novo foi barrado pelo classificador de permissões em 27/11 ~19h45 — não contornado).

## Pedido dele (literal)
1. ~19h40: «os acelerômetros, nós vamos usar os acelerômetros da FT470, né, não vamos usar os acelerômetros do Racebox, porque a
   FT470 parece que faz a 100 Hz, 4 vezes mais que o Racebox, mas parece que ela grava em 200 Hz, como é que a gente acessa esses 200 Hz?»
2. ~19h45: «Então vamos também fazer em paralelo, nós já temos o da RaceBox, vamos fazer da FT e vamos entender como é que está a
   qualidade dos dados, como é que melhora para a gente.»

## Fatos de partida (com fonte)
- Manual FT470 (~/Downloads/MANUAL_FT470_BR-EN-ES.pdf, ficha técnica): «Taxa máxima de gravação: 100Hz»; «Acelerômetro (integrado)».
  Nenhum dos 3 manuais fala em 200 Hz.
- Guia Técnico CAN v1.2 (docs/hardware/refs/…_v1.2_PT.pdf): «Intervalo de envio CAN A/B/C» 0,005–60 s (padrão 0,5 s) = até 200
  quadros/s dos broadcasts legados e pacotes customizados; msg. 7 do legado = aceleração longitudinal, lateral, inclinação frontal,
  inclinação lateral; multiplicador da aceleração ×100. Tempo real FTCAN 2.0: 4 grupos (1000/100/10/s); o G não está listado em nenhum.
- Protocolo FTCAN 2.0 R045: 0x0218 lateral / 0x0219 longitudinal, «G», multiplicador TBD, «PowerFT ECU 10 Hz».
- RaceBox: 25/s na gravação de 31/10 (21.026 pontos em 14,0 min — log do emissor de teste).
- Leitor hoje: FtcanDecoder.cs:287 decodifica o 0x606 e guarda CRU; não publica («o G vem do RaceBox»).

## Plano
1. Mapa factual do caminho dos dados (agente de leitura) — FT470 → valor; RaceBox → G; publicação; gravação local/nuvem.
2. Leitor: G da FT470 como campos PRÓPRIOS (ao lado do RaceBox, nada do RaceBox muda), escala do Guia (×100), carimbo de chegada,
   contagem de valores NOVOS por segundo.
3. Gravação das duas fontes na mesma linha do tempo (para comparar depois da sessão).
4. Comparador (Mac): taxa real, ruído, atraso (correlação cruzada), concordância, picos, eixo/sinal (caixa montada girada/invertida).
   Provado ANTES do carro com uma FT simulada a partir da gravação de 31/10 (controles: atraso conhecido, eixo trocado, ruído).
5. Roteiro de 07/12: FTManager (porta A em FTCAN 2.0, broadcasts legados ligados, Intervalo de envio 0,005 s) + o que olhar.

## Andamento
- 27/11 ~20h0x MAPA (agente de leitura) + desenho decidido, NENHUM código mexido ainda:
  · FtcanDecoder: 0x606 e tempo real 0x0218/0x0219 gravam nas MESMAS chaves cruas (_valor); Snapshot põe AccelXg/Yg = null (:410).
    NÃO preencher accelXg/accelYg: a TV usa accelYg na regra do óleo (motor-faixas.js:118/:145, |accelYg| ≥ 0,9).
  · Nuvem ao vivo: motor a 5 Hz (LivePublisher.cs:47) — inútil p/ qualidade. Disco: SessionRecorder (%USERPROFILE%\p1fast-sessoes\
    <id>.jsonl), RaceBox «gps» a 25 Hz com TWall = hora do fix; motor «t4000» ~10 Hz; grava só andando (>15 km/h abre, 12 s <6 km/h fecha);
    sobe inteiro ao sessao_dumps (Upload/Program.cs).
  · DESENHO: decoder ganha LeituraGFt(TMono, Fonte "606"|"tr", LongCru, LatCru, IncFrontalCru, IncLateralCru) anotada no Ingest (relógio do
    leitor passado em Ingest(f, tMono)), só com ColetarG ligado (sem consumidor não junta nada); leitor entrega LoteGFt a cada GFtLoteMs=100
    (T0 = relógio do leitor; dt de cada leitura ≤ 0) por onGFt; MainWindow.OnLiveGFt → SessionRecorder.GFt → registro «gft» (só disco).
    Comparador tools/comparar-g-ft470-racebox.mjs: taxa (quadros/s e valores NOVOS/s), eixo+sinal+escala (correlação por eixo, regressão),
    atraso (correlação cruzada ±500 ms), ruído (resíduo de média móvel 200 ms), concordância (RMS), picos. Catraca com FT simulada da gravação
    de 31/10 (atraso 60 ms, eixo invertido, ×100, ruído) + controles. Testes C#: Ft470GParaleloTests (606, tempo real, sem consumidor = nada,
    gravador só com sessão aberta, accelXg/Yg seguem null). Roteiro 07/12: Vision (não FTManager) — Intervalo 0,01 s e depois 0,005 s.
  · PAUSADA 27/11 ~20h1x: ele pediu o redesenho da aba Câmbio (prioridade da conversa). Retomar daqui.
- 27/11 ~21h1x RETOMADA (depois do redesenho do Câmbio, commit 4a2cc5234 no worktree freio-pedal-motor): só leitura — confirmados
  FtcanDecoder.cs:287 (0x606 grava cru em 0x0219/0x0218/YawRate) e :410 (AccelXg/Yg/Zg = null). NENHUM código mexido ainda. Próximo: o passo 2
  do Plano (LeituraGFt no decoder + LoteGFt no leitor; achar o leitor que chama Ingest — o grep com --include falhou no zsh, usar grep -r ... | grep .cs).

## RETOMADA 1127-2107 (27/11 ~21h10)
- Passe × conferido agora: painel p1fast-cambio-regulagem-2104 SEM resposta em ~/Downloads (escuta viva, pid 80235); instalação da Apple TV
  ainda esperando o Mac desbloquear (laço xcode-pode-assinar vivo, log ainda não existe); servidor 5208 e emissores vivos. Território
  ft470-fueltech-1126 = esta janela (ttys003). Git do worktree limpo (só a ficha), último commit fe22a7654.
- Conferido na FONTE antes de codar: Guia CAN v1.2 p.35–36 — broadcasts legados = «mesmos IDs e mesmo conteúdo dos pacotes simplificados»;
  msg. 7 (0x606) = aceleração longitudinal · lateral · inclinação frontal · inclinação lateral; multiplicador «aceleração 100» está na tabela
  dos pacotes customizados («o formato e os multiplicadores são os do quadro acima e os do Protocolo FTCAN 2.0») → ×100 é HIPÓTESE; o
  comparador mede a escala por regressão contra o RaceBox.
- Leitores do .jsonl conferidos (tipo desconhecido é ignorado): SessaoReplay.cs:90, SessaoReplay/Program.cs:107, SessionIntegrity.cs:59 (switch
  sem default), SessionRecorder.cs:647/:756 (conta só gps/t4000), cerebro-pagina-volta.js:58, auditor-sessao-dumps.mjs:40, emissor-cambio-teste.
- Gravação de 31/10 (fixture sessao-2026-10-31T14-19-34-408): 21.026 gps, 25,00/s, todos com gLong/gLat e zeroOk; TMono ausente no formato
  das partes; TWall em rajadas (antes do item 3) → tempo verdadeiro pelo iTOW do RawHex.

## 27/11 ~21h45 — PASSOS 2–5 PRONTOS EM DEV E NO GITHUB (branch claude/ft470-fueltech-20261126 = c7b6130bb, remoto = local)
- Passos 2–3 (2c546abef): FtcanDecoder.LeituraGFt/ColetarG/DrenarGFt (teto 4000, perda contada; desligado = amostra idêntica,
  AccelXg/Yg null) · Ft450CanLiveReader onGFt + LoteGFt a cada 100 ms + resto no fim, erro de quem ouve engolido e contado ·
  SessionRecorder.GFt (registro «gft» [dtMs, fonte, long, lat, incF, incL]; só sessão aberta, não abre/segura/esconde lacuna) ·
  MainWindow.Live OnLiveGFt → só disco.
- Passo 4 (cb792a1d3 auto-save + c7b6130bb): tools/comparar-g-ft470-racebox.mjs + tools/simular-g-ft470.mjs + tests/node-smoke-g-ft470-comparador.mjs
  (npm run smoke:g-ft470; entrou também no fim do smoke geral). Desvio do desenho: nenhum. Achado consertado: leitura do formato
  das partes dependia da 1ª parte ter «amostras» (agora qualquer parte); texto mostrava diferença de relógios como «chegada» (tirado).
- Passo 5: docs/hardware/FT470_FTCAN_SPEC.md seção 9 + seções 5/6/7/8; docs/CONTRATO_DADOS.md (registro gft).
- PROVAS: Ft470GParaleloTests 11/11 · sabotagens C# 10/10 (cópia em scratchpad 5db5dbe7…/sabotagem-gft; a S5 1ª versão não compilava
  e foi trocada — não valia) · Domain.Tests 925/925 · tela WinUI compila no Mac 0/0 (sabotada CS0103) · smoke:g-ft470 48/48 (4 sabotagens
  do comparador) · smoke:arquitetura 75/0 · PONTA A PONTA (scratchpad 5db5dbe7…/ponta-a-ponta-gft): 23.973 quadros 0x606 → leitor →
  gravador → .jsonl real (1,45 MB/120 s; gft 6,2 KB/s) → comparador: 0 perdidas, atraso 60 ms, 99,8/100,1 por G, lateral invertida.
- Ponte: http://localhost:8080 responde 200 e serve ft470.cmd (puxa a ponta da branch). Notebook NÃO clicou (último relato em
  p1fast-ponte-notebook/recebidos = 08/11; nenhum «COCKPIT FT470»).
- NÃO feito / só com o carro: o dado real (07/12). Laudo responde a pergunta dos «200 Hz» (quadros/s × valores novos/s).
