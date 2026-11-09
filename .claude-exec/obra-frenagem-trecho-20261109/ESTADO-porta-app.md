# Frenagem por trecho → app da Apple TV — estado (09/11, retomada 1109-1839)

## Feito nesta rodada
- Backups de todos os arquivos do app a mexer: _versoes/*.antes-porta-app-1109 (entrada-cerebro.js, provar-cerebro.mjs,
  Cerebro.swift, ModeloTV.swift, TelaVisoes.swift, ArquivoReplay.swift, TelaFreadas.swift).
- ios/p1fast-tv/tools/entrada-cerebro.js: importa criarFrenagemDaSessao; comVersao(casa) devolve {versao, pacote?}
  (pacote só quando a casa refez a conta); frenagemSessao nasce em reiniciar() e recomecarSessao(); porta
  P1TV.frenagem(agoraMs, versaoVista); replayTique aceita 'frenagem' ou 'frenagem=<versão>' (doReplay.frenagem).
  Porta antiga `freadas` mantida. `node --check` = SINTAXE-OK. Pacote Resources/cerebro-tv.js AINDA NÃO refeito.

## Medidas lidas (para a TelaFrenagem.swift)
- Aba no navegador: caixa 1280×720, padding 24/40/20 (.tv-visao); grid .frx-meio 800px + 1fr (gap 16);
  gráfico 800×446; .frx-baixo 262 + 262 + 1fr (gap 16); dispersão 262×162; fases W 640.
- Desenho: mockup linhas ~10472-10712 (frGrafico, frDispersao, frFases, frCartao, htmlFrenagem); cores FR_COR.
- App: quadro 1468×761·e (TelaRaiz); TelaGeral usa k = min(W/1468, H/761) e fg(px, k). Usar base 1280×720 × k.

## Falta (em ordem)
1. provar-cerebro.mjs: prova da porta frenagem (régua = criarFrenagemDaSessao direto da fonte sobre criarCerebroGpsTv
   alimentado com `comG`/`canal`, snapshot no mesmo agoraMs = JSON igual a P1TV.frenagem(fim).pacote; controles:
   versaoVista igual → sem pacote; reiniciar → ok false). Lugar: depois do teste «pedir de novo sem volta nova» (~linha 310).
2. node tools/empacotar-cerebro.mjs; npm run smoke:tv-app até 84/84 + corrente inteira.
3. Swift: struct Frenagem (Cerebro.swift) + func frenagem(agoraMs:versao:); TiqueReplay.frenagem; ModeloTV pede só com
   visao=="frenagem" a 2 Hz guardando a versão; TelaFrenagem.swift nova; TelaVisoes case "frenagem".
4. Simulador (replay 31/10, V3 Curva 2: pisou 38 m, saída 112,0, rolagem 1,72, 9,60 s) e abrir a aba web no Chrome dele.

## RETOMADA 1109-1843 (conferido 09/11 ~19h)
- Passo 1 FEITO: provar-cerebro.mjs ganhou a prova da porta frenagem (pacote = criarFrenagemDaSessao direto da fonte,
  versão igual → sem pacote, versão diferente → pacote, controle «menos voltas → pacote diferente», reiniciar → «nenhuma
  volta fechada»). Pacote Resources/cerebro-tv.js REFEITO (impressão 49f511290a4d22dc). Resultado: RESULTADO: 90/90 APROVADO.
- tests/node-smoke-tv-app-replay.mjs: +3 provas (frenagem do replay = casa da web; versão igual sem pacote; sem pedir não
  vem) — 60-62 «ok» na saída; a prova inteira ainda rodava (saída em scratchpad replay.txt da sessão b2208226). Backup em
  _versoes/node-smoke-tv-app-replay.mjs.antes-porta-app-1109. Placar final: RESULTADO: 115 ok, 0 falhas — APROVADO (replay.txt).
- DEFEITO ACHADO, A CORRIGIR ANTES DO SWIFT: em entrada-cerebro.js o contador `versao` mora dentro de comVersao(); sessão
  nova/replay novo recria a casa e a versão volta a 1 → o Swift que já tem versão 1 da sessão antiga NÃO recebe o pacote
  novo. Conserto: contador no nível do módulo (let versaoFrenagem = 0 fora da função) + prova (reiniciar com o Swift
  segurando a versão antiga → pacote vem). Depois reempacotar.
- Plano Swift decidido: Cerebro.swift struct Frenagem (campos do analisarFrenagemPorTrecho: ok,motivo,temG,ref,voltas[n,
  tempoS,valida,descarte,deltaMelhorS], trechos[i,nome,eixo,apiceM,saidaM,melhorSaida{volta,kmh,freou,vale,tempoS},
  melhorTempo{volta,s,freou},igual{m,kmh,s},passagens[...],series[{volta,pts[{m,kmh,g}]}],tendencia]) + RespostaFrenagem
  {versao, pacote?} + func frenagem(agoraMs:versao:) (versão nil = NSNull). ModeloTV: @Published frenagem + versaoFrenagem;
  lerVisao case "frenagem" (2 Hz); tiqueDoReplay pede "frenagem=\(versao ?? -1)" com visao=="frenagem"; zerar no início
  do replay e no voltarAoVivo. TiqueReplay: campo frenagem (RespostaFrenagem). TelaVisoes: case "frenagem" →
  TelaFrenagem(frenagem:). TelaFrenagem.swift nova com Canvas (escala k = min(W/1280, H/720); gráfico 800×446·k, cartão
  no resto; baixo 262/262/resto) espelhando frGrafico/frCartao/frDispersao/frFases do mockup 10472-10711 (cores FR_COR).
  Manter a lógica antiga de freadas no ModeloTV (TelaFreadas sai da troca de visão, arquivo fica). Projeto: conferir
  project.yml (xcodegen) se lista arquivos ou pasta.

## RETOMADA 1109-1849 (conferido 09/11 ~20h)
- Conserto do contador FEITO: entrada-cerebro.js usa `let versaoFrenagem` no nível do módulo (comVersao só guarda a versão
  dela). provar-cerebro.mjs +2 provas (reiniciar com o Swift segurando a versão antiga → versão inédita e pacote vem; versões
  só crescem — esta reprova no código antigo). Pacote reempacotado (impressão 466135eb53ca59cb). provar-cerebro: RESULTADO:
  92/92 APROVADO. node-smoke-tv-app-replay: RESULTADO: 115 ok, 0 falhas — APROVADO.
- Swift ESCRITO, AINDA NÃO COMPILADO:
  - Cerebro.swift: struct Frenagem (+ Trecho, Passagem, Serie, Tendencia…), RespostaFrenagem {versao, pacote?, veioPacote},
    func frenagem(agoraMs:versao:) (nil → NSNull).
  - ArquivoReplay.swift: TiqueReplay.frenagem (RespostaFrenagem) + chave no CodingKey.
  - ModeloTV.swift: @Published frenagem + versaoFrenagem; lerVisao case "frenagem" (2 Hz pelo tiques%5); guardarFrenagem()
    (veio e não leu = não guarda a versão); tiqueDoReplay pede "frenagem=<v ou -1>"; zera no iniciarReplay e no voltarAoVivo.
  - TelaVisoes.swift: case "frenagem" → TelaFrenagem(frenagem: modelo.frenagem) (TelaFreadas fica no projeto, sem uso).
  - TelaFrenagem.swift NOVA (Canvas, caixa 1280×720·k): topo+trechos, voltas (ScrollView)+legenda, GraficoTrecho 800×446,
    CartaoTrecho 384, Dispersao 262×162 ×2, Fases 644 (max 162). Foco do controle = escolha (onChange foco).
    Sub-textos do cartão em CAIXA-ALTA/600/.07em e aviso em caixa-alta/700 — igual ao navegador (colisão das classes
    .frx-sub/.frx-aviso antigas do bloco VMIN no mockup). Cópia: _versoes/TelaFrenagem.swift.rascunho-1109-2000.
- Foto da aba web (meu Chrome sem janela, replay 31/10 até a volta 4): scratchpad da sessão d753004f…/web-frenagem.png
  (medidas: topo 35, voltas 24, meio 446, baixo 162 em unidades de 1280).
- PRÓXIMO: compilar como antes (cópia limpa via git write-tree/archive → xcodegen → xcodebuild simulador id=8867B2A6…,
  ver linhas 271/302 deste diretório: .claude-exec/obra-appletv-replay-20261109/); consertar erros de compilação;
  simctl launch … -visao frenagem -replay-prova 2026-10-31 11h19 (sem 3ª hora) e foto; comparar com a web (V3 Curva 2:
  pisou 38 m, saída 112,0, rolagem 1,72, 9,60 s); npm run smoke:tv-app inteiro; abrir a aba web no Chrome dele
  (chrome-dev.sh abrir …?tv=1&replay-tv=sessao-2026-10-31T14-19-34-408&speed=40&visao=frenagem); atualizar a memória
  project_p1fast_frenagem_por_trecho_20261109.md (2 caminhos).
