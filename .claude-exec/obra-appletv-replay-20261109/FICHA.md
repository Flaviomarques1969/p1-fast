# OBRA — Replay por data no APP DA APPLE TV (09/11/2026 ~00h40)

Pedido do Flávio (09/11 00:33, retido pela trava dos 90% da conta CDAI e liberado com «liberar cdai»):
«eu havia pedido em p1 fast para migrar para o apple tv o gerenciador de replay.»
Origem: a janela «P1BOX - replay por data na TV web» publicou o replay por data SÓ na TV do navegador (dpl_EgQv, 08/11 23h01)
e, perguntada «está no apple tv?» (23h04), respondeu que o app da Apple TV não tem e que era obra nova. Esta é a obra.
Alvo: app nativo `ios/p1fast-tv` (worktree tv-box-aovivo). P1 Fast publica sem frase; instalar na Apple TV faz parte.
Território: `p1tv-replay-1109` = ios/p1fast-tv + esta pasta (a reserva antiga tvbox-um-clique era de janela fechada e caiu).

## Levantado (conferido no código 09/11 00h4x — NÃO reler)
- App = SwiftUI + JavaScriptCore rodando o MESMO cérebro da TV web: pacote `Resources/cerebro-tv.js` GERADO de
  `ios/p1fast-tv/tools/entrada-cerebro.js` por `tools/empacotar-cerebro.mjs` (esbuild iife); catraca `tools/provar-cerebro.mjs`
  reprova pacote fora de dia com a fonte. `globalThis.P1TV` = portas que o Swift chama (Cerebro.swift, invokeMethod + JSON).
- GET pelo Swift: JS não tem fetch; padrão já existe em entrada-cerebro.js (lerPlano/lerHistorico): fetchFn → `pedir(id,url,cab)`
  (bloco Swift, URLSession) → Swift devolve por `P1TV.respostaPlano(id,status,corpo)` (mapa pedidosPlano/seqPlano).
- ModeloTV.swift: Timer 10 Hz → quadro/posicao; blocos+mapa 2×/s; visões; tudo com `agoraMs` = relógio do app.
- TelaVisoes.swift `TelaRaiz`: quadro 1468×761·e + `FaixaVisoes` (botões focáveis) embaixo; `SeloCurto(selo: quadro.selo)` no
  canto de cima à direita (NÃO focável hoje). P1FastTVApp: TelaInicio → TelaRaiz; Menu/Voltar volta à inicial.
- Peças da web que entram SEM CÓPIA (todas puras, sem DOM no topo do arquivo — conferir no pacote):
  * `web/cockpit/arquivo-sessoes.js` listarSessoes({limite, fetch}) / baixarSessao(id, {fetch}) — aceitam `fetch` próprio;
  * `web/command-box/replay-tv.js` carregarSessaoReplay(id, {baixarSessao}) (relógio do GPS + conferirKmh);
  * `web/command-box/cerebro/catalogo-replay.js` sessoesPorData, stintsDaSessao, trechosDaVolta, tipoDaComparacao,
    comparacaoAceita, linhasDaComparacao, ajustarComparacao, melhorVoltaDoIndice, rotuloDaVolta, quandoDaSessao;
  * `web/command-box/cerebro/cerebro-replay.js` indexarSessao, criarReplay({pontos, criarCerebro, volta, trecho, stint,
    indice, orcamentoMs}) → passo(dt), estado(), tocar/pausar/alternar, pular, mudarVelocidade(±1), proximaVolta, voltaAnterior,
    loopVolta, loopTrecho; VELOCIDADES 0,25–8×, abre em 2× e PAUSADO;
  * `web/command-box/cerebro/comparacao-replay.js` voltaDaGravacao, prepararComparacao, comComparacao;
  * `web/command-box/replay-escolha.js` rotuloDoPrincipal, calendarioDoMes, mesesComSessao, fmtTempo, fmtDuracao.
- Como a web liga (mockup ~9628–9645 + replay-tv.js iniciarReplayTvDaUrl): cérebro da tela = replay.cerebro(), relógio =
  replay.tCerebro(); comparação = comComparacao(criarCerebro(), prepararComparacao({volta: voltaDaGravacao(ptsComp,…)…}));
  selo = «REPLAY dd/mm · hhHmm» (rotuloCurtoDoReplay do mockup = quandoDaSessao); rótulo da comparação de trecho ganha o nome
  da curva pelo índice. Sem vídeo gravado no app (fora desta obra).

## PLANO (a próxima janela executa)
1. JS (`tools/entrada-cerebro.js`): separar VIVO × REPLAY — o canal continua alimentando o cérebro/blocos/freadas do vivo; no
   replay as portas quadro/blocos/mapa/posicao/freadas/motor/suspensao leem `replay.cerebro()` com `replay.tCerebro()` (ignoram o
   agoraMs) e blocos/freadas PRÓPRIOS do replay; quadro.selo = {codigo:'replay', texto:'REPLAY dd/mm · hhHmm'}.
   Portas novas: replayListar(pedir, pronto) → dias (sessoesPorData, limite 200); replayCarregar(id, pedir, pronto) → resumo do
   índice {stints, voltas[{n,tempoS,descarte,trechos}], melhor} (pontos+índice em cache por sessão); replayLinhasComp(principal,
   sessaoComp); replayAjustarComp; replayAceita; replayRotulo; replayCalendario(anoMes); replayIniciar(escolha, pedir, pronto)
   (passa `indice` do cache para não indexar 2×; orcamentoMs ~35); replayPasso(dtMs) → estado + rótulos; replayComando(acao);
   replaySair(). `pedir` genérico reaproveitando pedidosPlano/respostaPlano.
2. Medir velocidade SEM JIT (a Apple TV não tem JIT para app): `jsc --useJIT=false` no pacote com a sessão 31/10 11h19
   (sessao-2026-10-31T14-19-34-408): tempo de indexarSessao e de reconstruir até a V4; se lento, aviso «preparando N%» já cobre.
3. Swift: Cerebro.swift (portas novas + pedir genérico), ModeloTV (modo replay: tique chama replayPasso; publicar EstadoReplay),
   `TelaReplay.swift` NOVA: janela de escolha 3 colunas igual à web (1·Data: calendário com dias dourados + sessões; 2·Tocar:
   stints/voltas/trechos; 3·Comparar com: sem comparação/dias/sessões/voltas julgadas) + rodapé (resumo, Voltar ao vivo,
   Fechar, Replay) e BARRA do replay sobre o pé do quadro (linha do tempo com marcas das voltas, Escolher, −10 s,
   tocar/pausar, +10 s, mais devagar, 2×, mais rápido, Ao vivo; info REPLAY/volta/trecho/COMPARANDO COM/LOOP/preparando).
   SeloCurto vira BOTÃO focável (= «clicar em AO VIVO» da web); Play/Pause do controle = tocar/pausar no replay.
   Ícones de traço (SF Symbols sem .fill), fundo escuro, sem emoji.
4. Catraca nova `tests/node-smoke-tv-app-replay.mjs` (roda o PACOTE em node com fetch falso: lista, carrega, compara, toca,
   controle que deve reprovar: mesma volta), dentro do smoke:tv-app; `node tools/provar-cerebro.mjs` verde.
5. Compilar: cópia limpa (`git archive <commit> ios/p1fast-tv _design-reference/bubi.jpg`) + `xcodegen generate` NELA +
   simulador por id (não generic); foto do simulador com a janela e com o replay comparando; depois aparelho «Apple Cinema (4)»
   (devicectl 1141E663-769C-5786-B3B1-58146AD26722, ~8 min, dangerouslyDisableSandbox) — roteiro na ficha
   reference_p1fast_tv_app_tela_inicial da memória.
6. Avisar no fecho: a régua tests/node-smoke-tv-lado-do-g.mjs segue 15/1 por obra alheia (G invertido, ordem dele) — não mexer.
