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
