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

## RETOMADA 1109-0038 (09/11, depois do /clear)
- Passe diz: nada de código alterado; próximo = PLANO item 1. Conferido agora: território p1tv-replay-1109 é desta janela
  (viva, «P1FAST - replay no Apple TV»); ficha lida; seguir do item 1.

## MEDIDO 09/11 ~01h (PLANO item 2 FEITO) — bancada /private/tmp/claude-501/-Users-imac/bdaf8a9a-22ec-4fcb-b4e0-dd7283556a67/scratchpad/bench/bench.js
`jsc` = /System/Library/Frameworks/JavaScriptCore.framework/Versions/A/Helpers/jsc; sessão local (44 partes cruas do
sessao_dumps, 21.026 gps): .claude-exec/voltas-bubi-20261031/fonte/sessao-2026-10-31T14-19-34-408.json (lista de {parte,total,amostras}).
| etapa | com JIT | SEM JIT (Apple TV) |
| carregarSessaoReplay (relógio+pontos+kmh) | 77 ms | 201 ms |
| indexarSessao (4 voltas) | 231 ms | 3.896 ms |
| reconstruir até a V4 (1 passo sem limite) | 269 ms | 5.858 ms |
| 100 passos tocando 2× | 4 ms | 82 ms |
| 20 snapshot+stringify | 261 ms | 259 ms |
=> tocar é leve; INDEXAR e voltaDaGravacao (comparação) travam ~4 s (mais na Apple TV) => NÃO podem rodar no motor da tela.

## DECISÃO DE ARQUITETURA (minha, ambiente técnico)
- DOIS motores JS com o MESMO pacote cerebro-tv.js: (1) o da tela (Cerebro.swift, @MainActor, como hoje) toca o replay;
  (2) motor NOVO «arquivo» em JSVirtualMachine própria numa DispatchQueue serial de fundo: lista sessões, baixa, indexa,
  monta a janela de escolha e calcula a volta de comparação (voltaDaGravacao). Ao apertar Replay, o de fundo entrega ao
  da tela: pontos (JSON), índice (JSON), volta de comparação (JSON) + rótulos; o da tela faz criarReplay({pontos, indice,
  orcamentoMs ~40}) — sem indexar de novo. A catraca prova que pontos/volta em JSON dão o MESMO pacote que os originais.
- Estado da janela de escolha mora no JS do motor de fundo (cópia FIEL da cola de replay-escolha.js abrirEscolhaReplay:
  S = {dias, mes, dia, sessao, principal, voltaFoco, compDia, compSessao, comp, status, erro}; escolherDia/escolherSessao/
  mudarPrincipal/pedirIndice; ações 'mes','dia','sessao','stint','volta','trecho','sem-comp','comp-dia','comp-sessao','comp-volta')
  e devolve uma VISTA pronta (textos já formatados com fmtTempo/fmtDuracao/rotuloDoPrincipal/rotuloDaVolta/calendarioDoMes/
  mesesComSessao/linhasDaComparacao); o Swift só pinta. Regras = as funções puras exportadas (nenhuma regra nova).
- listarSessoes({limite: LIMITE_SESSOES=200, fetch}) e carregarSessaoReplay(id, {baixarSessao: id => baixarSessao(id, {fetch})})
  com fetch = o `pedir` do Swift (mesmo padrão de lerPlano/respostaPlano). NÃO usar lerEscolha/montarBusca (URLSearchParams
  não existe no JavaScriptCore).
- Replay no motor da tela: portas quadro/blocos/mapa/posicao/freadas/motor/suspensao leem rp.replay.cerebro() em
  rp.replay.tCerebro() quando há replay; blocos = criarCerebroTvBlocosGps() NOVO por replay; freadas = criarFreadasDaSessao()
  NOVO (refazer quando o objeto cerebro() trocar); leitorMotor vazio; plano/historicoVel = os mesmos do vivo (a web passa
  planoLido/historicoVel também no replay, mockup 9211). O canal ao vivo continua alimentando o cérebro do vivo por baixo.
  Selo no replay = {codigo:'replay', texto: rotuloCurtoDoReplay} (mockup 9620: 'REPLAY dd/mm · hhHmm' de Brasília; '21-06' →
  'REPLAY 21/06'; fora do padrão → 'REPLAY'). Comparação: criarDaTela = () => comComparacao(criarCerebro(),
  prepararComparacao({volta, trecho, sessao, mesmaSessao, rotulo: rotuloDaVolta(sessao, volta, nomeDoTrecho)})).
- BARRA (igual replay-tv.js ligarReplayTv): botões anterior · −5 s · tocar/pausar · +5 s · próxima · mais devagar ·
  velocidade (toque = próxima; 8× → 0,25×) · mais rápido · Loop curva · Loop volta · A–B · Escolher (+ «Ao vivo» no app).
  Controle: Play/Pause = alternar; ←/→ escolhe botão; pulo do controle ±10 s (PULO_REMOTO_MS). Info:
  «REPLAY 2×|pausado» · «Volta N · m:ss,s» | «fora de volta» · nome do trecho · «COMPARANDO COM …» · «LOOP · rótulo» | «A marcado ·
  aperte A–B no fim do trecho» · «preparando N%» · «m:ss,s / m:ss,s» (fmtRel: m + ':' + ss,s). Linha do tempo com marcas
  das voltas (descarte esmaecida), faixa do loop, marca A, cursor. Barra some após 5 s tocando sem mexer (BARRA_SOME_MS).
- Janela de escolha (cores da web): fundo #0d1016, borda #262a33, ouro #D4AF37, comparação #86c9a2, fraco #7d828c,
  âmbar #f0b35a; título «REPLAY · ESCOLHER»; colunas «1 · Data» (mês ‹ › só meses com sessão, calendário D S T Q Q S S,
  dias com sessão em ouro, lista «Sessões de dd/mm» hora + duração), «2 · Tocar» (Stint k + «N voltas · M válidas · tempo ·
  com parada», voltas «V3 1:12,345» + melhor/descarte, «Trechos da V3» com tempo 2 casas), «3 · Comparar com» (aviso da
  regra, Sem comparação, chips de dias, chips de sessões se >1, voltas julgadas, recusada = desabilitada com motivo);
  pé: «Tocar: …» ouro, «Comparar com: …» verde, motivo âmbar, botões [Voltar ao vivo se em replay] Fechar Replay(ouro).
- Bancada do Mac: tests/node-harness-api.mjs e tests/node-harness-funcional.mjs (achar como compilam ModeloTV antes de mexer).

## RETOMADA 1109-0043b (09/11, depois do /clear)
- Passe diz: item 2 (medição) FEITO; nenhum código do app alterado; próximo = PLANO item 1 com a arquitetura de 2 motores.
  Conferido agora: território p1tv-replay-1109 desta janela (/dev/ttys006, viva); ficha lida inteira; seguir do item 1.

## DECISÃO REVISTA 09/11 00h50 (minha, técnica) — o replay TOCA no motor de FUNDO, não no da tela
- Motivo: reconstruir após voltar no tempo = 5,9 s de CPU sem JIT; no motor da tela (thread principal, 10 Hz) isso vira
  ~17 s de engasgo do foco da Apple TV (fatias de 35 ms > 16 ms do quadro). No motor de fundo não engasga nada, e a volta de
  comparação / pontos / índice NÃO precisam atravessar entre motores em JSON (somem o risco e a prova de ida-e-volta).
- Ficou assim: motor da TELA = só o ao vivo (sem mudança de comportamento). Motor do ARQUIVO (2º JSContext, fila serial de
  fundo, o MESMO pacote) = lista, baixa, indexa, janela de escolha, comparação E toca: replayTique(dt, quais) devolve num
  JSON só a barra + quadro/posicao/blocos/mapa/freadas/motor/suspensao (MESMOS formatos das portas do vivo, um snapshot só).
  Plano do stint no replay: o Swift repassa o planoLido/historicoVel do motor da tela (a web usa o mesmo plano no replay).
- Peça nova: ios/p1fast-tv/tools/replay-do-app.js (estado da janela = cópia fiel da cola de abrirEscolhaReplay; regras só das
  casas puras). Web: só `export` no fmtRel de replay-tv.js (sem mudar comportamento) — território somado a p1tv-replay-1109.

## RETOMADA 1109-0049 (09/11, depois do /clear)
- Passe diz: decisão revista (replay toca no motor de fundo) gravada; nenhum código alterado; território somou replay-tv.js.
  Conferido agora: território p1tv-replay-1109 desta janela (/dev/ttys006, viva) cobre replay-tv.js, ios/p1fast-tv e esta
  pasta; ficha lida; seguir do item 2 do passe (export fmtRel) → replay-do-app.js → entrada-cerebro.js → catraca.
