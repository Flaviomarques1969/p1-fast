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

## RETOMADA 1109-1904 → FEITO 09/11 19h0x–19h3x (app da Apple TV COMPILADO E PROVADO)
- Passe × conferido: Swift escrito estava no auto-save 33686851a; território livre (nenhuma reserva nesta pasta).
- Compilação (cópia limpa: índice temporário → write-tree 0c97280d → archive → xcodegen; simulador 8867B2A6…): 1 erro só
  (TelaFrenagem.swift:615, soma longa de String no cartão estourava o tempo de checagem) → montada em lets. BUILD SUCCEEDED.
- Acrescentado: `-frenagem-volta <n>` na abertura escolhe a volta analisada (UserDefaults; só para prova no simulador).
- Simulador -visao frenagem -replay-prova 2026-10-31 11h19: aba mostra V1 e V2 da Curva 2. «Tocar V3» liga o LOOP da volta 3
  (cerebro-replay.js linha 285), então a V3 nunca fecha e não aparece — correto, igual à web; por isso a régua virou V1/V2.
- Comparação app × web (web = meu Chrome sem janela, mesma sessão, botão da volta clicado, texto do cartão lido):
  V2: 25 m · −0,45 G · pico −0,78 · 58% hesitante · ataque 1,64 tímida · 3,92 s/137 m · pressão 1,84 · trail 2,08 · 162→95 ·
  rolagem 0,64/16 m perda · 0,24 s meio de curva · saída 110,0 · 9,88 s — IGUAIS. V1: 33 m · −0,39 · −0,55 · 71% média · 1,68 ·
  3,56/116 · 2,00 · 1,56 · 146→93 · 0,76/19 m · 108,6 · 10,48 — IGUAIS. Fases V1/V2 iguais. No app a melhor é a V2 (web tem V3):
  V1 × V2 = 7 m mais tarde, −1,4 km/h, +0,60 s (fecha com 108,6−110,0 e 10,48−9,88).
- npm run smoke:tv-app: rc 0, 398 linhas ok, 0 falha (provar-cerebro 92/92, tv-app-replay 115/0, frenagem-trecho 23/0).
- Apple TV «Apple Cinema (4)»: instalar-na-appletv.sh → Release BUILD SUCCEEDED, instalado e aberto (19:27:57). pbxproj
  regenerado pelo instalador (entra TelaFrenagem.swift): md5 8eee507b → eb753d98.
- Aba web aberta no Chrome dele (chrome-dev.sh abrir). Memória atualizada (ficha P1 Fast + 2 mapas, backups .bak-20261109-1930).
- Fotos: scratchpad 84aecb26…/app-frenagem-45s.png (V2) e app-v1.png (V1).

## DEFEITO 09/11 19h4x — Flávio: «selecionei o stint do dia 31 e não apareceu nada» (DIAGNOSTICADO, nada alterado ainda)
- Sonda (scratchpad 84aecb26…/sonda/stint.mjs, casas da web, mesma conta do app): replay por STINT alimenta o cérebro desde o
  começo do stint → a aba Frenagem só tem volta FECHADA naquele instante.
  - 11h19 (voltas 1,2,3,4*; stint 1 = [1,2,3,4]): vazio até +163 s de gravação (~80 s na tela a 2×); +322 2 voltas; +479 3;
    no fim do stint o LOOP volta ao começo e a aba APAGA de novo (ok=false «nenhuma volta fechada»).
  - 13h35 (1 volta; stint 1 = [1]): o loop termina antes da volta fechar → VAZIO PARA SEMPRE.
  - Vale para a TV do navegador também (mesma casa, mockup 10686 lê window.__tvGps.cerebroAtual() = rp.cerebro()).
- CONSERTO PLANEJADO (decisão de ambiente DEV, sem painel): no REPLAY a frenagem lê a SESSÃO INTEIRA, não o instante.
  1. cerebro-replay.js: indexarSessao guarda o cérebro completo NÃO-enumerável (Object.defineProperty(ix,'cerebro',…)) e o
     snapshot final (tFim+SEM_DADO_MS+1, guardado uma vez para o cache da casa não refazer); api nova
     `sessaoInteira()` → { cerebro, snap } (sem o cérebro no índice = alimenta um novo com pts uma vez, fallback).
  2. entrada-cerebro.js replayTique: frenagem lê f.rp.replay.sessaoInteira() em vez de f.cerebro/s.
  3. mockup: __tvGps ganha sessaoDoReplay (aoPasso guarda rp) e htmlFrenagem usa ela quando posDoReplay.
  4. Catracas: node-smoke-tv-app-replay (stint 13h35 → frenagem ok com 1 volta já no 1º tique; controle = código antigo
     reprova) + provar-cerebro; reempacotar (empacotar-cerebro.mjs); npm run smoke:tv-app; simulador; aparelho (instalador).
- ORDEM DO FLÁVIO 09/11 19h33: «não faz sentido rodar a volta como se fosse real quando estou vendo coisa passada; jogou na nuvem, processa e já deixa o dado disponível». Análise no replay = sessão já processada inteira, na hora.

## RETOMADA 1109-1932 + CONSERTO 09/11 ~19h40–20h00 (sessão inteira no replay)
- FEITO E PROVADO (JS): cerebro-replay.js indexarSessao guarda `sessaoInteira` {cerebro, snap} NÃO-enumerável; export
  sessaoInteiraDoIndice (reserva: índice sem cérebro → 1 passada); api replay.sessaoInteira(). entrada-cerebro.js replayTique:
  frenagem lê f.rp.replay.sessaoInteira(). Mockup: aoPasso guarda window.__tvGps.sessaoInteira; htmlFrenagem usa quando existe.
  Backups: scratchpad 8c093cd1…/mockup.bak-20261109, smoke-app-replay.bak-20261109, cerebro-tv.ANTES.js (pacote antigo).
- Pacote reempacotado (impressão f36d82ea0cf7d06a; «sessaoInteira» 7× no novo, 0× no antigo).
- Catraca tests/node-smoke-tv-app-replay.mjs: régua da seção 7 = sessão inteira (+controle instante < inteira); seção 13 nova
  (stint 13h35 de 1 volta: frenagem ok no 1º quadro, = casa da web, 10 min sem apagar, controle conta antiga = «nenhuma volta
  fechada», controle índice JSON). Pacote novo 123 ok/0; pacote ANTIGO (P1TV_PACOTE_CONTROLE) 119 ok/4 falhas = enxerga a queixa.
  smoke:tv-app verde (92/92 etc.), smoke:tv-replay 68/0, smoke:tv-visoes 120/0, smoke:arquitetura 69/0, provar-cerebro 92/92.
- TV web (chrome-dev, 127.0.0.1:5207 …?tv=1&replay-tv=sessao-2026-10-31T16-35-20-358&stint=1&visao=frenagem): «Frenagem · por
  trecho» preenchida já no começo (V1 2:39.360, trechos). Aba aberta no Chrome dele.
- SEGUNDO DEFEITO ACHADO (app, antigo): simulador seguiu «Aguardando o cérebro». Causa (leitor Swift sobre o pacote real):
  passagem ok:false («sem o zero do box (G não vale)») vem SEM `freou`; Frenagem.Passagem exigia `freou: Bool` → try? descarta
  o pacote inteiro. CONSERTO aplicado, NÃO COMPILADO AINDA: Cerebro.swift `freou: Bool?` (só Frenagem.Passagem, linha ~107);
  TelaFrenagem.swift 6 usos → `freou == true`. Backups: scratchpad 8c093cd1…/Cerebro.swift.antes-freou, TelaFrenagem.swift.antes-freou.
  Freadas (Cerebro.swift:69 `freou: Bool`) tem o MESMO risco: cerebro-freadas.js linhas 52 e 59 mandam passagem ok:false sem freou.
- FALTA: (1) Freadas.Passagem freou Bool? + usos em TelaFreadas.swift (206,256,289,303) e TelaGeral 559 já usa == true;
  (2) catraca seção 11: incluir frenagem (e freadas) no leitor Swift + amostra do tique 13h35 (régua cega hoje: não lê frenagem);
  controle = Cerebro.swift.antes-freou reprova; (3) xcodebuild simulador (dd em scratchpad 8c093cd1…/dd) + launch
  `-visao frenagem -replay-prova 2026-10-31 13h35` + foto; (4) aparelho: bash .claude-exec/obra-appletv-20261102/instalar-na-appletv.sh
  1141E663-769C-5786-B3B1-58146AD26722 8608a76f34388fab00e2bcb636da9fb5fe33f523 (dangerouslyDisableSandbox); (5) registro de
  correções (CÓDIGO: freou ausente derruba a aba) + memória project_p1fast_frenagem_por_trecho_20261109.md; (6) commit.
