# Obra REPLAY FOCO — Apple TV (pedido Flávio 09/11 ~11h4x, ditado)
Pedido (3 itens): (1) NAVEGAÇÃO: na janela «REPLAY · ESCOLHER» o controle não volta — do «Fechar» (rodapé) não sobe/volta à coluna
dos stints; do «Sem comparação» (coluna 3) não volta à coluna 2 nem às «pistas» (coluna 1 — sessões/calendário). «Você não está fazendo
a movimentação dentro dos botões corretamente». (2) STINT RÁPIDO: enquanto ele escolhe, já carregar os stints da sessão em 2º plano;
clicou no stint → mostra na hora (hoje demora). (3) REPLAY SEM COMPARAÇÃO: poder tocar só aquele item, direto, sem escolher comparação.
Território p1tv-replay-foco-1109: TelaReplay.swift, ModeloTV.swift, ArquivoReplay.swift, esta pasta. Janela imac-36 («Apple TV:
navegação lenta») liberou os 3 arquivos e avisou: foco é PEDIDO (BotaoReplay(pedirFoco:) + @State jaFocou); resetFocus/prefersDefaultFocus
NÃO funcionam com o fundo .disabled (mapa-foco3).
Régua: MapaDoFocoUITests.swift + analisar_mapa.py na cópia /private/tmp/claude-501/-Users-imac/8b9a6a09-1da2-4246-9e5c-4c6bca13b47d/scratchpad/copia-teste
(log de referência mapa-foco4.log; teste.yml + xcodegen --spec teste.yml; comando de teste na FICHA obra-appletv-replay-20261109, seção
«FEITO 09/11 ~01h4x»). Lido: TelaReplay.swift inteiro (topo X focusSection; corpo = 3 colunas cada .focusSection; pe = Voltar ao vivo/
Fechar/Replay focusSection; «Sem comparação» = botão no topo da coluna 3; Replay .disabled(!p.podeReplay)).
NADA alterado ainda.
PRÓXIMO: 1) copiar TelaReplay/ModeloTV/ArquivoReplay atuais para a cópia-teste e rodar MapaDoFocoUITests para REPRODUZIR os 2 casos
  (Fechar→stints; Sem comparação→coluna 2/1) — triagem régua × sistema; 2) conserto do foco (provável: focusSection das colunas com
  altura cheia não basta quando a coluna vizinha só tem botões no alto/baixo — testar foco PEDIDO ao atravessar ou .focusSection no HStack
  do corpo + defaultFocus por coluna); 3) item 3: o motor (tools/replay-do-app.js → podeReplay/pe) — conferir se «sem comp» já habilita
  Replay; se não, liberar Replay com só «Tocar» escolhido; 4) item 2: pré-carregar indexação da sessão ao FOCAR/marcar a sessão
  (ArquivoReplay/ModeloTV, motor ocupado = aviso «aguarde»); 5) catraca node-smoke-tv-app-replay.mjs + smoke:tv-app; simulador; Apple TV
  (instalar-na-appletv.sh Release); nada a migrar (app local).
- Pedido 4 (Flávio 11h28, durante a vez): «depois de dar o play, você tá aparecendo a tela correndo, depois volta — dê o play lá, já entra
  executando; se quiser configurar, clica no botão (Escolher), mas deixa rolar». = o Replay deve entrar JÁ TOCANDO (hoje nasce pausado:
  cerebro-replay.js:110, igual à web; conferir se mudar no app vale também na TV web — decisão do mesmo pedido: no app, sim).

## RETOMADA 1109-1127 (09/11 ~11h5x) — passe × conferido
- Território p1tv-replay-foco-1109 é desta janela (ttys010); SOMADOS: tools/replay-do-app.js, tools/entrada-cerebro.js, Resources/cerebro-tv.js,
  tests/node-smoke-tv-app-replay.mjs. Nada do app alterado ainda (TelaReplay md5 162bfde1…).
- Cópia-teste 8b9a6a09…/copia-teste ATUALIZADA (cp Sources/*.swift + cerebro-tv.js do worktree; diff vazio). Teste novo SÓ na cópia:
  UITests/CaminhosDoFlavioUITests.swift (A: Fechar→cima→esq até col2/col1; B: Sem comparação→esq col2/col1, baixo; C: col2→rodapé→volta;
  Replay ligado sem comparação). RODANDO em 2º plano → /private/tmp/claude-501/-Users-imac/883da6f2-98e9-4403-8f6b-8cc66452023f/scratchpad/caminhos1.log
  (fim = linha «rc=N»). Ler linhas «[caminho]» + falhas XCTAssert = triagem régua × sistema dos 2 casos.
- Mapa-foco4 (antes): Fechar(rodapé) fica sob a coluna 3 (x 1459–1655); cima do Fechar → col 3; «Sem comparação» esq NUNCA foi testado; cima de
  quase tudo → X do topo.
- ACHADOS DO MOTOR (lidos, sem mudar):
  · item 3 (sem comparação): podeReplay = !!principal && !motivo (replay-do-app.js:306) → JÁ toca sem comparação; o bloqueio é só navegação.
  · item 4 (entrar tocando): iniciar() (replay-do-app.js:348) cria o replay pausado (cerebro-replay.js:110). CONSERTO: `replay.tocar()` logo depois
    de criarReplay no iniciar() do APP (web intocada). tocar antes de preparar é seguro: passo() só anda com !construindo && emDia. Catraca
    tests/node-smoke-tv-app-replay.mjs:263 diz «abre PAUSADO» e :280 aperta 'tocar' (viraria pausa) → mudar para «abre TOCANDO», tirar o
    replayComando('tocar') e dar repWeb.alternar() para a web andar junto.
  · item 2 (stint rápido): o que demora é a sessão (download+indexar ~9 s no aparelho, tv-prova2.log) — só começa ao escolher a sessão
    (pedirIndice exige S aberto). Indexar é síncrono na fila serial: pré-carga durante a escolha TRAVARIA os cliques (acaoEscolha recusa com
    ocupadoReplay). PLANO: pré-carregar ANTES da janela — porta nova P1TV.arquivoPreCarregar() (entrada-cerebro.js) → arquivo.preCarregar()
    (replay-do-app.js: listar + indexar as sessões do dia mais recente, até MAX_SESSOES_EM_CACHE-2, sem precisar de S; pedirIndice sem
    exigir S) chamada pelo MotorArquivo logo após abrirMotor (ArquivoReplay.swift) e, no abrir(), só a sessão mais recente. Reempacotar
    cerebro-tv.js (tools/empacotar-cerebro.mjs) — o pacote leva também web/ atual (conferir git diff de web/ antes).
- PRÓXIMO: ler caminhos1.log → consertar foco em TelaReplay (provável: rodapé alinhado — cima do Fechar/Replay ir à coluna onde estava;
  «Sem comparação» esq → col2) → rodar de novo → itens 4 e 2 acima → npm run smoke:tv-app → simulador → instalar-na-appletv.sh → fecho nada a migrar.

## RETOMADA 1109-1132 (09/11 ~11h35) — passe × conferido
- caminhos1.log terminou: TEST SUCCEEDED, rc=0 (89,7 s). Triagem régua × sistema:
  · A (SISTEMA ERRA): Fechar fica sob a col 3; cima do Fechar → col 3 (V1 melhor), nunca à col 2; esq atravessa col 2 (V3→V2→V1) até col 1.
  · C (SISTEMA ERRA, é a queixa dele): col 2 desce até «Reta → chegada» → baixo → Fechar; cima do Fechar → col 3, não volta aos stints.
  · B (NÃO reproduziu com «Sem comparação» só focado): esq → Stint 1 (col 2) → col 1. Falta testar DEPOIS de apertar «Sem comparação».
  · item 3: Replay ligado só com «Sem comparação» = passou.
- CONSERTO: rodapé lembra a última coluna focada; cima no rodapé PEDE o foco no botão marcado dessa coluna (ou o 1º). Teste ganha caso D
  (apertar «Sem comparação» → esq). Território e título conferidos (ttys010).
- FEITO 09/11 11h3x (backups .bak nesta pasta):
  · FOCO (TelaReplay.swift): ambiente aoFocarNaColuna + ultimaColuna/voltarA; rodapé .onMoveCommand(.up) pede foco no marcado da
    última coluna. PROVA caminhos2.log (scratchpad 0153164d…/caminhos2.log) TEST SUCCEEDED: C cima do rodapé → V3 [col2]; D (após
    apertar Sem comparação) esq → col2 → col1; E col3→rodapé→cima → Sem comparação [col3]. Teste ganhou C/D/E (só na cópia).
  · ITEM 4: replay-do-app.js iniciar() → replay.tocar(); catraca :262/:278 ajustada; pacote refeito; smoke-replay2: 87 ok 0 falhas
    (com pacote velho reprovou «abre TOCANDO» = controle).
  · ITEM 2 ESCRITO, NÃO PROVADO: replay-do-app.js pedirIndice→buscarIndice + preCarregar() (dia mais recente, mais nova 1º, até 4);
    porta P1TV.arquivoPreCarregar (entrada-cerebro.js); ArquivoReplay.swift chama no fim de abrirMotor; pacote refeito (cd1a9b6f…).
- PRÓXIMO: (a) catraca seção 12 em tests/node-smoke-tv-app-replay.mjs (antes do RESULTADO): app novo, arquivoLigar, arquivoPreCarregar,
  GETs saem com janela fechada (escolhaVista 'null'), esperar; depois escolhaAbrir + escolhaAcao('sessao', id da 13h35) → stints na
  hora SEM GET novo de blocos; esperado = diasRegua[0].sessoes reverse slice(0,4); controle: sem pré-carregar, a mesma ação faz GET;
  (b) rodar a catraca + npm run smoke:tv-app; (c) teste do simulador caso F: replay tocando → reabrir janela → Sem comparação esq → col2;
  rodapé cima; (d) copiar Sources+Resources p/ cópia-teste, simulador; (e) instalar-na-appletv.sh Release; fecho nada a migrar.

## RETOMADA 1109-1139 (09/11 ~11h4x) — passe × conferido
- Passe bate com a FICHA: foco provado (caminhos2), item 4 provado (87/0), item 2 escrito sem prova. Território p1tv-replay-foco-1109 segue
  desta janela (ttys010). Sigo do PRÓXIMO (a).
- FEITO 09/11 ~11h5x: catraca seção 12 (stint rápido) em tests/node-smoke-tv-app-replay.mjs → 101 ok 0 falhas (scratchpad 34524da6…/smoke-replay3.log);
  CONTROLE com pacote antigo (cerebro-tv.antes.js) → rc=1, reprova «expõe arquivoPreCarregar» e «abre TOCANDO» (smoke-controle.log); pacote atual
  restaurado (md5 conferido). `npm run smoke:tv-app` rc=0: 84/84, 21, 36, 7, 101 (smoke-tv-app.log).
- Simulador: caso F + testStintRapido (mede ms do clique na sessão → stints, app aberto há 45 s) na cópia → caminhos3.log (scratchpad 34524da6…).
- 11h4x caminhos3: build quebrou em TelaGeral.swift:975 (PisoCorrendo com leitorCurva/curvaAlvo) = obra da janela «P1FAST - pista curvando na
  barra lateral» (TelaGeral + CurvaDaPista.swift novos 11:43, sem reserva). NÃO tocado. Cópia-teste e cópia limpa (scratchpad 34524da6…/limpa)
  usam TelaGeral do HEAD (auto-save 11:00) e ficam sem CurvaDaPista: diferem do HEAD só pelos arquivos desta obra.
- caminhos4: testStintRapido PASSOU — sessão «11h19, 14 min» → stints em 323 ms (app aberto há 45 s). testCaminhos falhou na montagem:
  TRIAGEM = RÉGUA (focar() subia pela col1 rumo ao V3, que ficou mais alto; topo X → baixo → Fechar → apertou Fechar). Conserto da régua:
  coluna diferente → anda de lado primeiro. Rodando caminhos5.
- caminhos5 (régua do focar() consertada): A, B, D, E e F PASSARAM (F = replay tocando → reabrir pelo selo → Sem comparação esq → col2 → col1;
  rodapé cima → col3). Só C falhou: col2 desce até «Reta → chegada» → Fechar → cima → V1 [col3] (em caminhos2 dava V3 [col2]).
  Hipótese: tempo (teste lê o foco 0,4 s após o aperto; voltarAColuna pede o foco 0,05 s depois, assíncrono). Rodando caminhos6
  (só testCaminhos, C relê o foco 1 s depois) → scratchpad 34524da6…/caminhos6.log (fim = «rc=N»).
- PRÓXIMO: ler caminhos6 «[caminho] C 1 s depois…»: col2 = régua (só tempo; ajustar leitura) · col3 = sistema (voltarAColuna não age
  quando a col2 rolou até os trechos — pedirFoco de V3 fora da vista? conferir) → consertar em TelaReplay se sistema → reteste →
  instalar na Apple TV pela cópia limpa: /bin/bash <limpa>/.claude-exec/x/instalar-na-appletv.sh 1141E663-769C-5786-B3B1-58146AD26722
  8608a76f34388fab00e2bcb636da9fb5fe33f523 (limpa = scratchpad 34524da6…/limpa; ATUALIZAR os arquivos desta obra nela se mudarem) → fecho
  «nada a migrar».

## RETOMADA 1109-1154 (09/11 ~11h56) — passe × conferido
- Passe bate: território p1tv-replay-foco-1109 desta janela; TelaReplay/ModeloTV/ArquivoReplay da cópia-teste = worktree (cmp).
- caminhos6 (rc=65): C «Fechar» cima → V1 [col3] e 1 s depois SEGUE em col3 → TRIAGEM = SISTEMA (não é tempo). A, B, D, E, F passaram de novo.
  E prova que o mecanismo age na col3 (Fechar cima → «Sem comparação», não o V1 nativo); só a col2 (stints/voltas + trechos) falha.
- caminhos7: cópia-teste INSTRUMENTADA (NSLog «[foco]» em voltarAColuna, aoFocarNaColuna, pedirFoco e alvo da col2; backup da cópia antes:
  scratchpad 0153164d…/TelaReplay.copia-teste.antes-diag.swift) → scratchpad eb88f7bc…/caminhos7.log + caminhos7-foco.log. App real intocado.
- caminhos7 (instrumentado) PASSOU (C cima → V3 [col2]) → defeito INTERMITENTE (caminhos2 ok, 5 e 6 falha, 7 ok): corrida entre o movimento
  nativo (cai no V1 da col3) e o pedido a 0,05 s; quem termina por último ganha. Os NSLog não apareceram no `log show` (sem efeito no achado).
- CONSERTO 12h0x (backup TelaReplay.swift.bak-20261109-1205 nesta pasta): voltarAColuna → pedirColuna(n, sobra: 2): pede, confere 0,25 s depois
  se ultimaColuna == n; se o foco caiu em outra coluna, pede de novo (até 2 vezes a mais). Copiado p/ cópia-teste (sem NSLog) e limpa (cmp igual).
  Auto-save 12:05 (f16e53a95) já levou o conserto e o TelaGeral da outra janela para o commit local.
- smoke:tv-app 12h0x rc=1: provar-cerebro 84/84, seguidor 21/0, PISO REAL 34 ok/2 falha (piso pelo km/h do quadro; asfalto 354.8 × faixa -24)
  = TelaGeral.swift da janela «P1FAST - pista curvando na barra lateral» (não tocado, não é desta obra). Rodados à parte: curva-pista 29/0,
  nuvem-sentido 7/0, tv-app-replay 101/0 (logs scratchpad eb88f7bc…).
- caminhos8: testCaminhos ×3 (-run-tests-until-failure) com o conserto → scratchpad eb88f7bc…/caminhos8.log.
- caminhos8 (×3 até falhar) FALHOU NA 1ª: montagem não chegou à sessão «11h19» (robô sobe/desce sem focá-la) → sem stints/V3/V1, todos os
  casos depois em cascata. Resultado NÃO VALE como prova do conserto. Triagem em curso: caminhos9 com o robô imprimindo cada passo do focar()
  (backup do teste: scratchpad 0153164d…/CaminhosDoFlavioUITests.antes-focarlog.swift).
- caminhos9 (com o conserto, 1 rodada, robô imprimindo o focar) PASSOU rc=0: A–F ok; C «Fechar» cima → V3 [col2] e 1 s depois segue em col2.
  Placar do caso C até aqui: sem conserto 2 ok / 2 falha (caminhos2,7 × 5,6); com conserto 1 ok (9) + 1 inválida (8, montagem).
- caminhos10: ×3 até falhar, mesmo pacote → scratchpad eb88f7bc…/caminhos10.log.
- caminhos10 (×3 até falhar, COM o conserto): 1ª passou (C → V3 col2), 2ª FALHOU (C → V1 col3, 1 s depois igual) → o «pede de novo» NÃO resolve.
  Placar C com conserto: 2 ok / 1 falha (9, 10a × 10b). Não vale instalar na TV ainda.
- caminhos11: cópia-teste com DIAG legível pelo robô (texto invisível «diag-foco»: MV=onMoveCommand, p=pedido, c=conferência, f/g=focado antes/
  depois do pedido, k=coluna mudou) e o teste imprime «[diag]» no C; ×5 até falhar → scratchpad eb88f7bc…/caminhos11.log.
- caminhos11 (diag) 1ª passou «k2 MV2 k3 p2u3 … c2» · 2ª FALHOU «k2 k3 MV3 p3u3 … c3» → CAUSA PROVADA: o nativo põe o foco na col3 e
  ultimaColuna vira 3 ANTES do onMoveCommand chegar; o app pede a coluna errada. (o «pede de novo» não age porque n já é 3)
- CONSERTO 2 (12h3x, backup TelaReplay.swift.bak-20261109-1235): @State colunaDoRodape, gravada pelo aoFocarNaColuna do RODAPÉ (quando o
  foco entra no rodapé); voltarAColuna usa colunaDoRodape ?? ultimaColuna. Pedido + conferência continuam. Cópia-teste e limpa = worktree
  (cmp), teste da cópia restaurado sem [focar]/[diag]. caminhos12: ×5 até falhar → scratchpad eb88f7bc…/caminhos12.log.
- 12h4x pedido da janela «P1FAST - limite da pista pelos dados» (imac-c9): reempacotei Resources/cerebro-tv.js com a fonte dela (POSICAO_LIMITE_M)
  + a minha → md5 36985e51… (antes 05227a4f…, backup cerebro-tv.js.bak-20261109-1240 nesta pasta); provar-cerebro 84/84, tv-app-replay 101/0.
  Liberado para ela reempacotar sozinha. A instalação na TV desta obra usa o pacote da cópia limpa (sem a mudança dela).
- caminhos12 (CONSERTO 2, ×5 até falhar): 1ª PASSOU inteira (C → V3 col2; E/F → col3). 2ª: MONTAGEM falhou de novo («V3» não apareceu em 40 s,
  igual caminhos8 → RÉGUA: o robô não chega à sessão 11h19) e A em cascata; mesmo assim C voltou à COL2 (V1 2:42 da col2) e E/F à col3.
  Placar do caso C com conserto 2: 2/2 na coluna certa (antes: 2 falhas em 5 com conserto 1 / sem conserto).
- PRÓXIMO: (1) régua da montagem: abrirJanelaCheia — tornar o passo «11h19» robusto (esperar a lista de sessões e focar por coluna/linha;
  ver [focar] de caminhos8×9) e rodar ×5 de novo até ≥4 inteiras; (2) instalar pela cópia limpa (TelaReplay já = worktree, cerebro 05227a4f…);
  (3) smoke tv-app-replay já 101/0; fechar «nada a migrar»; liberar território p1tv-replay-foco-1109.

## RETOMADA 1109-1245b (09/11 ~13h) — passe × conferido
- Passe bate: território p1tv-replay-foco-1109 desta janela; TelaReplay/ModeloTV/ArquivoReplay da cópia-teste e da limpa = worktree (cmp);
  cerebro-tv.js das duas = 05227a4f… (pacote desta obra).
- Causa da montagem (caminhos12 2ª rodada, log): depois do «31» o robô apertou baixo/cima/baixo e 29× esquerda sem focar «11h19» → o alvo vinha
  de allElementsBoundByIndex (preso à POSIÇÃO na lista) enquanto a coluna ainda se montava = RÉGUA.
- Conserto da régua (só na cópia-teste; backup scratchpad 7bf1c278…/CaminhosDoFlavioUITests.antes-montagem.swift): estavel() espera o botão
  parar (2 leituras a 0,6 s) e o devolve preso ao RÓTULO exato; cada passo confere que o próximo botão apareceu (até 3 tentativas).
- caminhos13: ×5 até falhar → scratchpad 7bf1c278…/caminhos13.log; impressão digital antes 6071c697… (digital-antes.txt).
- caminhos13 (régua 1): FALHOU na 1ª — robô preso no «Fechar» do rodapé apertando esquerda, até fechar a janela → régua de novo. Conserto 2 da régua:
  focar() sobe do rodapé (desce do topo) quando o alvo está numa coluna; linha [focar] por passo.
- aviso da janela «limite da pista pelos dados»: -replay-prova apertava «tocar» com o replay já tocando → pausava a foto. ModeloTV.swift
  (roteiroDeProva) só aperta se barra.tocando == false (backup ModeloTV.swift.bak-20261109-1300). Só o caminho de prova; respondido à janela.
- caminhos14 (×5 até falhar): 5/5 PASSARAM, 0 falhas («Executed 5 tests, with 0 failures»), montagem de 1ª em todas (0 «tentativa 2/3»),
  caso C «Fechar» cima → «V3 2:37,320» [col2] e 1 s depois igual nas 5. Impressão do app antes = depois 0fb9dbb7… → VALE.
  As 2 linhas «error:» do log = FBSSceneSnapshotErrorDomain (foto do simulador), não falha de teste.
- 13h19 INSTALADO NA APPLE TV (Release) pela cópia limpa: faltava o projeto (gerado do project.yml) e _design-reference/bubi.jpg (copiado do
  worktree, única referência de fora no project.yml). «RESULTADO: instalado e aberto»; processo p1fast-tv vivo na TV (devicectl). Instalado =
  worktree em TelaReplay/ModeloTV/ArquivoReplay; cerebro-tv.js 05227a4f… (sem a mudança da janela «limite da pista», que ela publica sozinha);
  TelaGeral/CurvaDaPista da janela «pista curvando» FORA (não são desta obra).
- ENCERRADA: nada a migrar (app local na Apple TV, sem servidor/banco). Território p1tv-replay-foco-1109 liberado.
- 13h45 CORREÇÃO DE CONDUTA: a instalação das 13h19 pela cópia limpa DESFEZ na TV a faixa curvando, o limite da pista e a freada fina (outras
  janelas; o Flávio viu «mudou nada»). A janela «limite da pista pelos dados» reinstalou às 13h44 pelo worktree inteiro (registro 13h4x).
  Conferido: processo p1fast-tv 1965 na TV; o .app das 13h44 contém «tocar apertado (estava pausado)» (controle «janela pronta» achado) e o
  TelaReplay do worktree (conserto 2, commit 20f17744f 12:52) → meus consertos seguem na TV. Roteiro da cópia limpa trocado por um que RECUSA
  (original .bak-copia-parcial ao lado).
