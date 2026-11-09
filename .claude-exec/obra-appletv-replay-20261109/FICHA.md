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

## FEITO 09/11 ~01h (depois da retomada 1109-0049) — passe item 2, 3 e 4 do JS
- web/command-box/replay-tv.js: só `export function fmtRel` (git diff = 1 linha).
- NOVO ios/p1fast-tv/tools/replay-do-app.js: criarArquivoReplay({criarCerebro, orcamentoMs:60, relogio, incluirDev}) →
  ligar(fetch) · abrir() · fechar() · acao(a,v,n,i) · vista() · iniciar() · tique(dt) · comando(a) · sair() · atual() ·
  marcas() · cache(); + rotuloCurtoDoReplay, barraDoReplay, marcasDoReplay, MAX_SESSOES_EM_CACHE=6. Reabrir reaproveita a
  última lista da nuvem (mostra na hora e atualiza por baixo) — única diferença consciente da web.
- ios/p1fast-tv/tools/entrada-cerebro.js (cópia de antes: scratchpad 13e1594c…/entrada-cerebro.js.antes): fetchPeloSwift
  (helper único p/ plano, histórico e arquivo), mapa→mapaDe(s), quadro→quadroDe(s, selo) (ao vivo igual), portas novas
  arquivoLigar, escolhaAbrir/Acao/Vista/Fechar/Replay, replayAtual, replayTique(dt,'quadro,posicao,blocos,mapa,freadas,
  motor,suspensao'), replayComando, replayMarcas, replaySair, usarPlano. Pacote refeito (246 KB, 43 fontes, impressão
  6ccd9525712dd577); `node tools/provar-cerebro.mjs` = 84/84 APROVADO (ao vivo sem regressão).
- FALTA (próximo): catraca tests/node-smoke-tv-app-replay.mjs (passe item 5) → ligar no smoke:tv-app → PLANO itens 3–5
  (Swift: 2º motor em fila de fundo, TelaReplay.swift, barra, selo focável; compilar; Apple TV).

## RETOMADA 1109-0056b (09/11 00h57, depois do /clear)
- Passe diz: JS escrito (replay-do-app.js, portas em entrada-cerebro.js, export fmtRel), pacote refeito, provar-cerebro 84/84;
  falta a catraca node-smoke-tv-app-replay.mjs. Conferido agora: território p1tv-replay-1109 desta janela (/dev/ttys006);
  git status = FICHA, cerebro-tv.js, entrada-cerebro.js, replay-do-app.js modificados desde o auto-save 00:54:31; seguir da catraca.

## CATRACA 09/11 ~01h1x — tests/node-smoke-tv-app-replay.mjs ESCRITA, 1ª rodada 67 ok / 4 falhas (4,8 s), NÃO ligada no smoke:tv-app ainda
Triagem das 4 (régua × sistema), conserto ainda NÃO feito:
- «mais rápido ×3: 0,5× → 2×» e «mais devagar 2× → 1×»: RÉGUA errada (0,5→1→2→4 = 3 toques dá 4×; são 2 toques). Trocar para 2× vel-mais.
- «mesma volta recusada»: RÉGUA errada — a 1ª sessão clicada foi a 11h11 (que falha), então compSessao ficou na 11h11
  (igual à web, escolherSessao só preenche compSessao vazio). Antes do controle: escolhaAcao('comp-sessao', S_MANHA) + esperar.
- «o 1º GET é a lista…»: AINDA NÃO TRIADA — imprimir app.pedidos[0] (url/cab) e ver se é régua (ex.: cab) ou sistema.
Depois: rodar de novo até APROVADO, ligar no "smoke:tv-app" do package.json, `node ios/p1fast-tv/tools/provar-cerebro.mjs` verde,
e seguir PLANO itens 3–5 (Swift).

## RETOMADA 1109-0102 (09/11, depois do /clear)
- Passe diz: catraca escrita, 67 ok / 4 falhas, 3 de régua triadas, 1 («1º GET é a lista») não triada; não ligada no smoke.
  Conferido agora: território p1tv-replay-1109 desta janela (/dev/ttys006); ficha lida; seguir: triar a 4ª, consertar as 3 de régua.

## CATRACA APROVADA 09/11 (retomada 1109-0102) — PLANO item 4 FEITO
- Triagem final das 4 falhas: 4 RÉGUA, 0 sistema. A 4ª («1º GET») = o app pede a lista num microtask (Promise.resolve().then),
  que o JavaScriptCore drena no fim da chamada; a régua conferia dentro da chamada. Régua agora: 0 pedidos na chamada → 1 tique
  → 1 GET (parte 0, limit 200, apikey). «mesma volta»: comp-sessao S_MANHA antes (web igual: replay-escolha.js:227). vel-mais ×2.
- `node tests/node-smoke-tv-app-replay.mjs` = 72 ok, 0 falhas (cópia de antes: scratchpad 962559c1…/node-smoke-tv-app-replay.mjs.antes).
- Verde triado: 2 sabotagens no pacote (texto «é a mesma volta»; selo codigo replay→vivo) = 71/1 REPROVADO cada, falha com o
  nome certo; pacote restaurado com md5 igual.
- Ligada no "smoke:tv-app" (package.json, 1 linha; cópia scratchpad …/package.json.antes). `npm run smoke:tv-app` rc 0:
  provar-cerebro 84/84 · seguidor 21/0 · piso 36/0 · nuvem-sentido 7/0 · app-replay 72/0.
- PRÓXIMO: PLANO item 3 (Swift).

## DESENHO DO SWIFT (09/11, lido nesta janela — NÃO reler Cerebro/ModeloTV/TelaVisoes/replay-tv/replay-escolha, está aqui)
- MotorArquivo (arquivo novo, ex. Sources/ArquivoReplay.swift): JSContext(virtualMachine: JSVirtualMachine()) PRÓPRIO (VM separada
  = a indexação de ~4 s não trava o lock do motor da tela), mesmo cerebro-tv.js, DispatchQueue serial .userInitiated; todo
  invokeMethod e o JSONDecoder rodam na fila; resultado volta ao MainActor. `pedir` = cópia do bloco de Cerebro.lerPlano
  (URLSession → fila → P1TV.respostaPlano). JSC drena microtasks no fim de cada chamada (lerPlano já depende disso no aparelho).
  Portas: arquivoLigar, escolhaAbrir/Acao(a,v,n,i)/Vista/Fechar/Replay, replayAtual, replayTique(dt,quais), replayComando,
  replayMarcas, replaySair, usarPlano(planoJson, historicoJson) — Cerebro ganha historicoLido() (porta P1TV.historicoVel existe).
- ModeloTV: @Published escolha (vista; nil = fechada; poll escolhaVista ~4 Hz só com janela aberta, publica se versao mudou) e
  @Published replay (barra + marcas + rotuloCurto). Com replay: o canal SEGUE alimentando o motor da tela (gps/amostra), mas
  quadro/posicao/blocos/mapaExtra/freadas/motor/suspensao passam a vir do replayTique (MESMOS formatos → TODAS as telas servem
  sem mudança). Tique 10 Hz: se o anterior ainda está na fila, pula (dt acumula; o JS corta em 250 ms). quais: sempre
  quadro,posicao; geral → blocos,mapa em tiques%5∈{0,2}; frenagem ou nVoltas mudou → freadas; motor/suspensao a cada 5 tiques
  com a visão aberta. usarPlano(planoLido, historicoLido) ao iniciar e a cada 60 s. video no replay = EstadoVideo(codigo
  "replay", texto "replay sem vídeo") (texto da web replay-tv.js:264) e CaixaVideo esconde ImagemDoCarro com codigo "replay".
- Barra (web replay-tv.js ESTILO/linhas 152–172): fundo degradê rgba(8,10,14,0→.92), mono 600, linha do tempo (trilho #2a2f3a 4px,
  feito #D4AF37, marcas «V n» brancas .35/.55 — descarte .28, loop faixa rgba(212,175,55,.18) com bordas ouro, cursor branco
  3px, A ouro 2px); botões #141821 borda #2a2f3a raio 8, pressionado = borda/texto ouro: anterior, −5 s, tocar/pausar, +5 s,
  próxima, mais devagar, velocidade («2×»), mais rápido, Loop curva, Loop volta, A–B, Escolher (ícones de traço = SF Symbols sem
  .fill); info em pedaços {t,cor ouro|comp #86c9a2|fraco #7d828c, negrito}. barra.some → opacidade 0; foco/botão manda 'mexeu'.
  Controle: Play/Pause = 'alternar'; setas = foco nativo do tvOS (sem interceptar ↑/↓).
- Janela (web replay-escolha.js ESTILO 82–137 + marcação 166–183): fundo rgba(4,5,8,.72); janela #0d1016 borda #262a33 raio 14,
  96%×92%; topo «REPLAY · ESCOLHER» ouro .12em + status (#9aa0aa; erro #f0b35a) + fechar; 3 colunas .9/1.25/1.05 com filete
  #1d2129: 1·Data (mês ‹ › + calendário 7 col, dia com sessão em ouro, sessões hora + sub), 2·Tocar (stints: título + sub,
  grade de voltas n/tempo/marca; Trechos da Vn embaixo), 3·Comparar com (regra em pedaços, «Sem comparação», chips de dias,
  chips de sessões, voltas com ok/motivo — recusada = desabilitada; marcado em verde #86c9a2); rodapé: «Tocar: …»/«Comparar
  com: …»/motivo âmbar + botões [Voltar ao vivo só se pe.aoVivo] Fechar, Replay (ouro cheio; desabilitado se !pe.podeReplay).
- SeloCurto vira Button focável em TelaRaiz: abre a janela (ao vivo e no replay). Menu/Voltar: janela aberta → fecha; senão o de hoje.
- PRÓXIMO: escrever MotorArquivo + ModeloTV + TelaReplay.swift (+ CaixaVideo 1 linha), depois PLANO item 5 (compilar em cópia
  limpa, simulador por id, foto; Apple TV «Apple Cinema (4)»).

## PONTO DE PARADA 1109-0108
- Passe /Users/imac/.claude/retomadas/20261109-0108-p1fast.md; seguir do PRÓXIMO PASSO (Swift pelo «DESENHO DO SWIFT»).

## RETOMADA 1109-0108 (09/11, depois do /clear)
- Passe diz: catraca 72/0 ligada no smoke:tv-app; desenho do Swift fechado; nenhum .swift alterado; nada na Apple TV.
  Conferido agora: território p1tv-replay-1109 desta janela (/dev/ttys006); git status = FICHA, cerebro-tv.js, entrada-cerebro.js,
  replay-do-app.js, package.json modificados + catraca nova; nenhum .swift no diff. Seguir: MotorArquivo → ModeloTV → TelaReplay.

## FEITO 09/11 (retomada 1109-0108) — passe item 2 do Swift
- NOVO ios/p1fast-tv/Sources/ArquivoReplay.swift (NÃO compilado ainda): structs PedacoReplay, BarraReplay, MarcaVoltaReplay,
  ReplayAtual, ResultadoReplay, TiqueReplay (cada pacote `try?`), VistaEscolha (Data/Tocar/Comp/Pe = vista() de replay-do-app.js);
  MotorArquivo (@unchecked Sendable; JSVirtualMachine própria; fila serial .userInitiated; pedirGet URLSession → fila →
  respostaPlano). API: erro{}, abrir{}, vistaAgora{}, acao(a,v:,n:,i:){}, fechar(), iniciar(planoJson:,historicoJson:){r,atual,marcas},
  tique(dtMs:,quais:){}, comando(a), usarPlano(...), sair(). `pronto` volta por DispatchQueue.main + MainActor.assumeIsolated.
- Cerebro.swift: + historicoLido() (porta P1TV.historicoVel).
- ImagemDoCarro (VideoAoVivo.swift:167) = vídeo da LiveKit; CaixaVideo (TelaGeral.swift:362) — no replay esconder ImagemDoCarro.
- `modelo.falha` vira tela de erro (TelaInicio:89, TelaTV:117) → erro do replay NÃO vai em `falha`: @Published erroReplay próprio.
## DESENHO DO ModeloTV (pronto para escrever — não repensar)
- @Published janelaAberta, escolha: VistaEscolha?, avisoReplay: String?, erroReplay: String?, replay: EstadoReplay?
  (struct EstadoReplay: Equatable { atual: ReplayAtual; marcas; var barra: BarraReplay?; var fim }). Privados: arquivo,
  tiqueNaFila, dtGuardado, ultimoTiqueMs, tiquesReplay, nVoltasDasFreadas, vistaNaFila, pedirVisaoJa.
- ligar(): `arquivo = MotorArquivo()` logo depois de criar o Cerebro.
- atualizar(): replay != nil → tiqueDoReplay() no lugar do bloco do ao vivo (quadro/freadas/posicao/geral); plano 60 s segue e,
  em replay, arquivo.usarPlano(c.planoLido(), c.historicoLido()); vídeo em replay = EstadoVideo("replay","replay sem vídeo");
  lerVisao só sem replay (lerVisao/escolher em replay → pedirVisaoJa = true); janelaAberta && tiques%3==0 → lerEscolha();
  tiques%20==0 → arquivo.erro → erroReplay.
- tiqueDoReplay: dt acumula (ultimoTiqueMs), pula se tiqueNaFila; quais = quadro,posicao + (geral && n%5∈{0,2}) blocos,mapa +
  (freadas==nil || quadro.nVoltas != nVoltasDasFreadas) freadas + (motor|suspensao && (n%5==0 || pedirVisaoJa)) visão; resposta
  ignorada se replay?.atual.geracao mudou; aplica só o que veio; barra só se mudou.
- iniciarReplay(): arquivo.iniciar(plano, histórico) → !ok = avisoReplay = motivo; ok = replay = EstadoReplay, avisoReplay = aviso,
  fecha janela, zera freadas/nVoltasDasFreadas/tiquesReplay/ultimoTiqueMs/dtGuardado, tiqueDoReplay().
- voltarAoVivo(): arquivo.sair(); replay/janela/escolha/aviso = nil; freadas/motor/suspensao = nil; atualizar(); lerVisao().
- abrirEscolha() (janelaAberta = true; em replay comando('mexeu'); arquivo.abrir → escolha se ainda aberta), fecharEscolha(),
  acaoEscolha(a,v,n,i) (avisoReplay = nil), lerEscolha() (só troca se versao mudou), comandoReplay(a).
- Depois: TelaReplay.swift (JanelaEscolha + BarraDoReplay + BotaoDoSelo; janela: base mono 20 pt, 96%×92%, colunas .9/1.25/1.05,
  ScrollView por coluna; botão escondido com barra.some → só 'mexeu'), TelaRaiz (selo vira botão, barra sobre o pé do quadro,
  janela por cima, `.disabled(janelaAberta)` no que fica embaixo, onPlayPauseCommand → 'alternar'), P1FastTVApp onExitCommand
  (janela aberta → fecharEscolha; senão tela inicial), CaixaVideo (codigo "replay" → sem ImagemDoCarro).
- Prova antes do simulador: bancada Mac (swiftc -swift-version 5: Cerebro.swift + ArquivoReplay.swift + main.swift, cerebro-tv.js ao
  lado do binário; nuvem real só leitura): lista → sessão 31/10 11h19 → volta + comparação → iniciar → 30 tiques com tudo
  decodificado, selo 'replay', controle «mesma volta» recusada; placar N ok / M falha.

## RETOMADA 1109-0115 (09/11, depois do /clear)
- Passe diz: ArquivoReplay.swift novo (não compilado), Cerebro.swift + historicoLido(); desenho do ModeloTV fechado; nada na TV.
  Conferido agora: território p1tv-replay-1109 desta janela (/dev/ttys006); git status = FICHA + Cerebro.swift modificados
  (ArquivoReplay.swift já no auto-save 87dc0ee19). Seguir: ModeloTV → TelaReplay → TelaRaiz/App/CaixaVideo → bancada Mac.

## FEITO 09/11 (retomada 1109-0115) — passe itens 2 e 3 ESCRITOS, NADA COMPILADO AINDA
- ModeloTV.swift: @Published janelaAberta/escolha/avisoReplay/erroReplay/replay (+ struct EstadoReplay); arquivo = MotorArquivo()
  no ligar(); atualizar() troca o bloco do ao vivo por tiqueDoReplay() com replay; vídeo «replay sem vídeo»; lerEscolha 3×/s;
  arquivo.erro a cada 20 tiques; lerVisao em replay → pedirVisaoJa. Funções: abrirEscolha, fecharEscolha, acaoEscolha,
  iniciarReplay, voltarAoVivo, comandoReplay; geracaoReplay joga fora tique de replay anterior.
- ArquivoReplay.swift: CONSERTO — VistaEscolha.Pe.tocar virou String? (rotuloDoPrincipal(null) = null; sem isso a janela
  vazia não decodificava e nunca abria).
- NOVO TelaReplay.swift: CorReplay, textoDosPedacos, BotaoReplay (foco = moldura ouro 3 pt), BotaoDoSelo, BarraDoReplay
  (12 botões + info; escondida → só 'mexeu'; foco manda 'mexeu'), LinhaDoTempo, JanelaEscolha (3 colunas, rodapé; volta
  recusada mostra o motivo no lugar da marca — na TV não há hover).
- TelaVisoes.swift (TelaRaiz): selo → BotaoDoSelo; BarraDoReplay em overlay no pé do quadro; .disabled(janelaAberta);
  overlay JanelaEscolha; onPlayPauseCommand → 'alternar'. P1FastTVApp: Menu com janela aberta só fecha a janela.
  TelaGeral.swift (CaixaVideo): codigo «replay» esconde ImagemDoCarro.
- FALTA: compilar (bancada Mac swiftc + xcodebuild em cópia limpa), simulador por id + foto, Apple TV, smoke:tv-app.

## RETOMADA 1109-0125 (09/11, depois do /clear)
- Passe diz: ModeloTV/TelaReplay/TelaRaiz/App/CaixaVideo ESCRITOS, nada compilado; próximo = bancada Mac (swiftc) e PLANO item 5.
  Conferido agora: território p1tv-replay-1109 reivindicado de novo por esta janela (/dev/ttys006); git status = FICHA, P1FastTVApp,
  ArquivoReplay, Cerebro, ModeloTV, TelaGeral, TelaVisoes modificados + TelaReplay.swift novo; auto-save 87dc0ee19. Seguir: compilar.

## FEITO 09/11 ~01h3x (retomada 1109-0125) — COMPILA, bancada Mac 24/0, 1 conserto de sistema, catraca 88/0
- xcodebuild simulador (cópia limpa via índice temporário → git write-tree 8c2b8632 → git archive; xcodegen na cópia; destino
  id=8867B2A6…; DerivedData scratchpad 7482c771…/dd): BUILD SUCCEEDED, 0 aviso nos arquivos novos. ATENÇÃO: foi ANTES do conserto
  abaixo (Cerebro.swift/TelaTV.swift mudaram depois) — recompilar.
- Bancada Mac (scratchpad 7482c771…/bancada/main.swift + cópias de Cerebro/ArquivoReplay + cerebro-tv.js; nuvem REAL só GET):
  1ª rodada 19 ok / 4 falha. Triagem: 1 SISTEMA — Quadro.Tempo.n era Int e o JS manda quadro.melhor.n = null quando compara
  com volta de OUTRA sessão (comparacao-replay.js:64, de propósito) → o quadro inteiro sumia no replay; + 1 RÉGUA (30 tiques
  contados durante «preparando»). Conserto: Cerebro.swift Tempo.n → Int? (comentado) + TelaTV.swift:87–89 (n.map). Régua:
  espera a preparação. 2ª rodada 24 ok / 0 falha (11h19 V3 × 13h35 V1; indexou 4,7 s no Mac com JIT; Replay 2,1 s).
- Catraca permanente: tests/node-smoke-tv-app-replay.mjs ganhou capturas cruas (amostras) + seção 11 «ida e volta»: compila
  Cerebro.swift + ArquivoReplay.swift com um leitor e lê as 12 amostras (vistas, resultados, atual, marcas, tique preparando e
  tocando); 2 controles (quadro sem selo; janela sem versao) reprovam como devem. `node tests/node-smoke-tv-app-replay.mjs` =
  88 ok, 0 falhas (cópia de antes: scratchpad 7482c771…/node-smoke-tv-app-replay.mjs.antes-ida-e-volta).
- PRÓXIMO: (a) sabotagem 1× da seção 11 com Tempo.n de volta a Int (tem de reprovar «Swift lê tiqueTocando»; restaurar, md5);
  (b) `npm run smoke:tv-app`; (c) nova cópia limpa + xcodebuild simulador + abrir no simulador e foto (janela de escolha e barra);
  (d) Apple TV «Apple Cinema (4)» (cópia limpa, -destination id do aparelho, devicectl install + launch, dangerouslyDisableSandbox);
  (e) fecho avisa tests/node-smoke-tv-lado-do-g.mjs 15/1 por obra alheia.
## PONTO DE PARADA 1109-0132
- Passe /Users/imac/.claude/retomadas/20261109-0132-p1fast.md; seguir do PRÓXIMO PASSO (sabotagem da seção 11 → smoke:tv-app → simulador → Apple TV).

## RETOMADA 1109-0132 (09/11, depois do /clear)
- Passe diz: compila (antes do conserto), bancada 24/0, catraca 88/0; próximo = sabotagem da seção 11 → smoke:tv-app → simulador → Apple TV.
  Conferido agora: território p1tv-replay-1109 desta janela; git status = FICHA, TelaTV.swift, catraca modificados (Cerebro.swift já
  no auto-save 33b028141, Tempo.n = Int? na linha 18). Seguir: sabotagem.

## FEITO 09/11 (retomada 1109-0132) — sabotagem, smoke, simulador
- Sabotagem 1× (Cerebro.swift:18 Tempo.n → Int): catraca replay 85 ok / 3 falhas (tiquePreparando, tiqueTocando, «melhor sem
  número»), todas «valueNotFound Int … melhor.n null» = régua pega o defeito certo. Restaurado: md5 c0f07ac2… igual ao de antes.
- `node tests/node-smoke-tv-app-replay.mjs` 88/0; `npm run smoke:tv-app` rc 0 (84/84, 21/0, 36/0, 7/0, 88/0).
- NOVO no ModeloTV.swift: argumento de abertura `-replay-prova <dia> <hora> [<hora comp>]` (roteiroDeProva + vista(); padrão do
  `-visao`): faz as escolhas da bancada na janela, 8 s aberta, Replay, 4 s, ▶; log «[replay-prova] …»; passo que não acontece
  = «PAROU: …». Sem o argumento nada roda. Backup: scratchpad ff11fbd1…/ModeloTV.swift.antes-replay-prova (md5 8ada9ed1…).
- Cópia limpa (árvore 89a4a6b0 + ModeloTV novo) → xcodegen → xcodebuild simulador id=8867B2A6… BUILD SUCCEEDED (com o conserto
  Tempo.n e o roteiro). simctl launch -visao geral -replay-prova 2026-10-31 11h19 13h: console = sessão 11h19 → tocar V3 →
  comparar V1 das 13h35 → janela pronta → Replay → tocar. Fotos (scratchpad ff11fbd1…/fotos, fotos2): janela com 3 colunas,
  outubro 27/28/31, rodapé «Tocar: V3 · 31/10 11h19 / Comparar com: V1 · 31/10 13h35»; barra «REPLAY pausado … COMPARANDO COM
  V1 · 31/10 13h35 · LOOP volta 3 8:09,4 / 14:01,0»; depois do ▶ «REPLAY 2× Volta 3 · 0:10,0 … 8:19,4» (andou). Replay nasce
  pausado = cerebro-replay.js:110, igual à web.
- PRÓXIMO: Apple TV «Apple Cinema (4)».

## FEITO 09/11 ~01h4x — Apple TV + teste do CONTROLE REMOTO (achou defeito)
- Aparelho «Apple Cinema (4)»: cópia limpa (mesma de cima) xcodebuild -destination "platform=tvOS,name=Apple Cinema (4)"
  -allowProvisioningUpdates BUILD SUCCEEDED 51 s; devicectl install ok; launch com `-- -visao geral -replay-prova 2026-10-31 11h19 13h`
  (devicectl exige `--` antes dos argumentos do app): 01:48:29 abriu → :32 sessão 11h19 → :41 V3 (indexou ~9 s) → :46 comparar V1
  13h35 → :54 Replay → 01:49:01 tocar. Depois reaberto SEM argumento (processo 1768 rodando = tela inicial normal).
- tests/node-smoke-tv-lado-do-g.mjs 15/1: falha vem do auto-save 398910921 (08/11 21:19, outra obra inverteu o G: «acelerar desce,
  frear sobe» em TelaGeral.swift) — antes desta obra; não mexer, só avisar.
- TESTE DO CONTROLE REMOTO (XCUIRemote, SÓ no scratchpad ff11fbd1…/copia/ios/p1fast-tv: teste.yml + UITests/ControleRemotoReplayUITests.swift;
  `xcodegen generate --spec teste.yml`; `TEST_RUNNER_PASTA_FOTOS=<pasta> xcodebuild test -project p1fast-tv-teste.xcodeproj -scheme
  p1fast-tv-teste -destination id=8867B2A6… -derivedDataPath <scratch>/dd-teste -clonedSourcePackagesDirPath 7482c771…/dd/SourcePackages`).
  REPROVOU no passo 1, 2×; triagem = SISTEMA: ao vivo o foco anda Visão geral → Frenagem → Motor → Suspensão (1331,1011) e subir
  não sai de lá; o selo «AGUARDANDO O CARRO» (1675,75) NUNCA recebe foco → sem replay pelo controle ao vivo. Causa: nada focável
  alinhado embaixo do selo e o selo não está em focusSection.
- CONSERTO PROPOSTO (não aplicado): TelaVisoes.swift, no ZStack do quadro (o `.frame(width: wq, height: hq)` logo depois do
  BotaoDoSelo, ~linha 47) acrescentar `.focusSection()` — subir das visões entra na seção do quadro (largura toda) e cai no selo.
  Depois: recompilar a cópia (cp do arquivo), rodar o teste do controle até o fim (passos 2–5: janela segura o foco, 31 → 11h19 →
  V3 → 13h35 V1 → Replay → ▶/pausa → Escolher → Menu fecha só a janela), fotos em scratchpad ff11fbd1…/fotos-remoto; se passar,
  reinstalar na Apple TV (mesmo roteiro de cima) e reabrir sem argumento.
## PONTO DE PARADA 1109-0154
- Passe /Users/imac/.claude/retomadas/20261109-0154-p1fast.md; seguir do PRÓXIMO PASSO (focusSection → teste do controle → Apple TV).
## RETOMADA 1109-0154 (09/11, depois do /clear)
- Passe × conferido: território p1tv-replay-1109 é desta janela (ttys006); ficha termina no PONTO DE PARADA 1109-0154; conserto
  focusSection ainda NÃO aplicado (conferido no arquivo abaixo). Segue: backup → focusSection → teste do controle → Apple TV.
## FEITO 09/11 ~02h2x (retomada 1109-0154) — CONTROLE REMOTO APROVADO, Apple TV reinstalada · OBRA ENCERRADA
- Conserto 1 (selo inalcançável): TelaVisoes.swift `.focusSection()` no ZStack do quadro. Backup scratchpad ff11fbd1…/TelaVisoes.swift.antes-focusSection (md5 364a2132…).
- Conserto 2 (achado no passo 5): tocando, a barra some em 5 s (BARRA_SOME_MS) com opacidade 0 e os botões dela saem do caminho do foco;
  as setas nunca a traziam de volta (foco pulava selo ↔ Suspensão). Agora foco que chega no selo (TelaReplay.swift BotaoDoSelo) ou anda
  nas visões (TelaVisoes.swift FaixaVisoes) manda «mexeu» (comandoReplay ignora ao vivo) — igual a qualquer tecla na TV do navegador.
  Backups scratchpad ff11fbd1…/TelaReplay.swift.antes-mexeu (58ff3a84…), TelaVisoes.swift.antes-mexeu (0605e315…).
- Régua (teste, só fora do app) — 3 erros dela triados e corrigidos: vaivém cima↔baixo não contava como travado; selo procurado só em
  staticTexts (é botão); ▶ conferido por botão «pause» (o ícone não tem rótulo) → agora pelo texto da barra, com controle antes/depois.
- PROVAS: teste do controle «FIM: tudo pelo controle», 0 falhas, 66 s (teste-remoto9.log); sem o conserto 2, MESMO teste reprova no passo 5
  (teste-remoto8.log); sem o conserto 1 (sabotagem na cópia) reprova em «o foco não chegou em selo» (teste-remoto-sabotagem.log); cópia
  restaurada = worktree (diff -rq vazio). `npm run smoke:tv-app` rc 0 (84/84, 21/0, 36/0, 7/0, 88/0). Apple TV «Apple Cinema (4)»: BUILD
  SUCCEEDED 02:24, devicectl install ok, launch SEM argumento → processo 1785.
- Prova guardada em prova-controle-remoto/ (teste.yml + ControleRemotoReplayUITests.swift + 5 fotos jpg + linhas dos 3 logs). Rodar: copiar
  teste.yml e a pasta UITests/ para uma CÓPIA de ios/p1fast-tv (nunca no app), `xcodegen generate --spec teste.yml`, `xcodebuild test
  -project p1fast-tv-teste.xcodeproj -scheme p1fast-tv-teste -destination id=<simulador Apple TV>`.
- Fora desta obra, só aviso: tests/node-smoke-tv-lado-do-g.mjs 15 ok / 1 falha (auto-save 398910921 de 08/11 21:19 mexeu em TelaGeral.swift).

## NOVA OBRA 09/11 ~02h3x — NAVEGAÇÃO LENTA NO APP DA APPLE TV (território p1tv-nav-1109, janela «P1FAST - Apple TV: navegação lenta»)
- Pedido literal: «audite a função de navegação e melhore a performance. está muito lento e confuso. alguns botões demoram para funcionar.»
  Leitura: navegação do app da Apple TV pelo CONTROLE (setas/foco, barra do replay, janela «REPLAY · ESCOLHER», visões). Nada mexido ainda.
- PLANO (medir antes de mexer; nada no app antes dos números):
  1. Instrumento na CÓPIA do scratchpad ff11fbd1…/copia (nunca no app): (a) atraso do fio principal (timer de 50 ms medindo o atraso →
     p50/p95/máx por cenário), (b) duração de cada chamada JS — motor da tela (Cerebro) e MotorArquivo (comando/tique/acao/vista),
     incluindo o TEMPO NA FILA serial, (c) reavaliações/s do body de TelaRaiz, TelaGeral, BarraDoReplay, JanelaEscolha.
     Cenários: ao vivo parado; replay tocando 2×; janela aberta; apertar botões da janela. Rodar sozinho com `-replay-prova`;
     no aparelho `devicectl device process launch --console … -- <args>`; impressão digital (md5 das Sources) antes e depois.
  2. Suspeitos (do DESENHO acima): ModeloTV é UM ObservableObject com muitos @Published → cada tique de 10 Hz redesenha a tela inteira
     e disputa o fio principal com o foco; lerEscolha 3×/s com a janela aberta; «mexeu» a cada mudança de foco (barra, e desde hoje
     selo/visões) = chamada JS por seta; botões da janela entram na MESMA fila serial atrás da indexação (~4–9 s no aparelho) e do tique.
  3. «Confuso»: percorrer pelo controle e listar onde o foco cai de surpresa (já visto: baixo do selo pula a barra e vai às visões;
     na janela, vaivém «Sem comparação» ↔ «Fechar»; Menu/Voltar).
  4. Conserto só depois dos números; provar antes × depois com o MESMO instrumento + teste do controle (prova-controle-remoto, 0 falhas)
     + `npm run smoke:tv-app`; instalar na «Apple Cinema (4)» e abrir sem argumento.
## PONTO DE PARADA 1109-0938
- Passe /Users/imac/.claude/retomadas/20261109-0938-p1fast.md; seguir do PRÓXIMO PASSO (medir antes de mexer — NAVEGAÇÃO LENTA).
## RETOMADA 1109-0938 (09/11, depois do /clear)
- Passe × conferido: território p1tv-nav-1109 é desta janela (ttys006, ios/p1fast-tv + esta pasta); ficha termina no PONTO DE PARADA
  1109-0938; cópia scratchpad ff11fbd1…/copia/ios/p1fast-tv = worktree (diff -rq Sources e Resources vazio); nada medido nem mexido.
  Segue: instrumento na cópia → medir simulador e Apple TV → triagem do «confuso» → consertar → provar antes × depois.
## INSTRUMENTO ESCRITO 09/11 ~09h5x (retomada 1109-0938) — SÓ NA CÓPIA ff11fbd1…/copia/ios/p1fast-tv, NADA COMPILADO AINDA
- Impressão digital do ALVO (worktree, md5 dos md5 de Sources/*.swift + Sources/App/*.swift + Resources/cerebro-tv.js) ANTES da medição:
  359d89bc187775566c56418b21170798 (guardada em scratchpad 517c2129…/digital-antes.txt). Conferir de novo DEPOIS; mudou = «NÃO VALE».
- Código lido nesta retomada (não reler): ModeloTV UM ObservableObject; TelaRaiz, FaixaVisoes, BotaoDoSelo, BarraDoReplay, JanelaEscolha e
  TelaGeral(linha 91) observam o modelo inteiro. Suspeitos fortes: (1) `quadro` publicado a CADA tique 10 Hz mesmo parado (Quadro não é
  Equatable) → árvore inteira refaz o corpo 10×/s, inclusive a JanelaEscolha aberta (dezenas de BotaoReplay com @FocusState+animação);
  (2) `mensagens += 1` (@Published) a CADA mensagem do canal (5/s com carro, emissor) em main.async próprio → passada extra de desenho por
  mensagem; só a TelaTV (não usada) lê; (3) todas as chamadas do Cerebro (gps, amostra, quadro, posicao, blocos, mapa, freadas, video) são
  JS SÍNCRONO no fio principal, sem JIT na Apple TV; (4) lerEscolha 3×/s decodifica a janela inteira.
- Feito na cópia: Sources/Medidor.swift NOVO (sentinela 50 ms do fio principal → p50/p95/p99/máx, >50/>100 ms; tempos por nome; contas/s;
  relatório por FASE + pulso 5 s; print + Documents/medir.log); Cerebro.swift: todo invokeMethod passa por inv() → «js.<porta>», decodificar
  → «dec.<Tipo>»; ArquivoReplay.swift: invA() → «arq.<porta>», decodificar → «arqdec.<Tipo>»; ModeloTV.swift: didSet «pub.<var>» em todo
  @Published, objectWillChange → «modelo.mudou», ida-e-volta «e2e.tique/abrir/acao.<a>/vista», «cmd.<a>»; roteiro -replay-prova com fases
  aovivo (-medir-aovivo N, padrão 15 s) → janela-abrindo → janela-escolhendo → janela-parada → replay-montando → replay-pausado →
  replay-tocando (20 s) → janela-no-replay (6 cliques em voltas, loga ms de cada) → janela-no-replay-parada → replay-tocando-2 →
  aovivo-final → fim.
- FALTA no instrumento: `let _ = Medidor.um.conta("corpo.<Tela>")` 1ª linha do body de TelaRaiz, FaixaVisoes, BotaoDoSelo (TelaVisoes/
  TelaReplay), BarraDoReplay, JanelaEscolha, TelaGeral (TelaGeral.swift:93). Depois: `xcodegen generate` na cópia (arquivo novo), compilar
  simulador (`xcrun simctl list devices | grep 8867B2A6` p/ id completo; -derivedDataPath scratchpad ff11fbd1…/dd).
- Cenário AO VIVO COM CARRO: emissor .claude-exec/obra-appletv-20261102/emissor-canal-teste.mjs <sessao .json.gz> (só canal de teste
  cockpit-bubi-dev-appletv) + app com `-canal cockpit-bubi-dev-appletv`. Rodar 2 medições: sem carro (só -replay-prova) e com emissor.
## PONTO DE PARADA 1109-0943
- Passe /Users/imac/.claude/retomadas/20261109-0943-p1fast.md; seguir do PRÓXIMO PASSO (contadores de corpo → compilar cópia → medir).
## RETOMADA 1109-0943 (09/11, depois do /clear)
- Passe × conferido: território p1tv-nav-1109 é desta janela (ttys006); impressão digital do worktree AGORA = 359d89bc… (igual à de antes);
  cópia difere do worktree só em Cerebro/ArquivoReplay/ModeloTV + Medidor.swift novo (o instrumento). Segue: contadores de corpo → compilar → medir.
## MEDIDO 09/11 ~10h (retomada 1109-0943) — impressão digital do worktree depois = 359d89bc187775566c56418b21170798 (antes 359d89bc…; igual = medição VALE)
- Instrumento completo na cópia (7 contadores de corpo: TelaRaiz, FaixaVisoes, BotaoReplay, BotaoDoSelo, BarraDoReplay, JanelaEscolha, TelaGeral).
  Logs em scratchpad ff11fbd1…/: medir-sim-semcarro.log, medir-tv-semcarro.log (Debug), medir-tv-semcarro-rel.log (Release),
  medir-tv-comcarro-rel.log (Release + emissor cockpit-bubi-dev-appletv), medir-tv-semcarro-rel2.log (CONTROLE, rodando no fim da vez).
- Simulador (Mac, Debug): espera do fio principal p95 ≤ 21 ms em todas as fases; BotaoReplay refaz o corpo até 584/s com a janela aberta.
- APPLE TV, DEBUG (= como o instalar-na-appletv.sh instala hoje), sem carro: espera p50 49–141 ms, p95 62–212 ms; replay redesenha 3,7–4,9/s.
- APPLE TV, RELEASE, sem carro: espera p50 0–12 ms, p95 23–36 ms; replay redesenha 8,4–10,2/s. => modo de compilação é causa grande.
- APPLE TV, RELEASE, COM CARRO (emissor 5 msg/s): espera p50 45–146 ms, p95 60–170 ms — volta ao nível do Debug. A TRIAR: o controle
  rel2 (Release sem carro, de novo) separa «aparelho aquecido» × «carro». Suspeitos com carro: mensagens += 1 (5/s, invalida a árvore
  inteira; só a TelaTV não usada lê), TimelineView(.animation) 60 fps (TelaGeral.swift 649/908/921/1157) com o carro andando, LiveKit
  com -canal. js.gps só 2,1 ms × 5/s.
- Janela: indexar a sessão segura a fila serial do motor até 7,5–7,8 s (arq.respostaPlano máx) — clique na janela nesse tempo espera.
  replayTique 46–83 ms nos primeiros ~25 s do replay, depois 9–13 ms.
- RÉGUA: «clique → janela marcou 300–430 ms» do roteiro é artefato (vista() lê a cada 300 ms); a medida certa é e2e.acao.* (4–200 ms).
- ATENÇÃO: na Apple TV está instalada a CÓPIA INSTRUMENTADA (Release). Ao fim da obra reinstalar o app REAL (worktree) e abrir sem argumento.
- Conserto 1 candidato: instalar-na-appletv.sh (.claude-exec/obra-appletv-20261102/, fora do território reservado — conferir antes)
  -configuration Debug → Release (+ caminho Release-appletvos). Conserto 2: o que a triagem com carro apontar.
## RETOMADA 1109-0959 (09/11 10h01, depois do /clear)
- Passe × conferido: território p1tv-nav-1109 desta janela (ttys006); controle rel2 TERMINOU («FIM do roteiro», 10:00): Release SEM carro,
  de novo = p50 0,0–15,2 ms, p95 14–42 ms em todas as fases (medir-tv-semcarro-rel2.log) — igual ao rel. => aparelho NÃO estava aquecido;
  a CAUSA do lento em Release é o CARRO (fluxo ao vivo). Segue: ler contadores com × sem carro e isolar o suspeito na CÓPIA.
## TRIAGEM DO CARRO 09/11 10h0x–10h1x (retomada 1109-0959) — impressão digital do worktree 359d89bc… antes (= de sempre); app real intocado
- Cópia ganhou (backup scratchpad a1d56dd5…/copia-sources-antes-chaves.tgz; editor a1d56dd5…/editar_copia.py): contadores anim.* dentro das 3
  TimelineView (carroMapa, fantasma, carroFaixa, piso), tempos cv.* dos Canvas (mapa, carroMapa, piso, barraFreada, faixaVolta), rx.gps.* no
  CanalAoVivo (callback no fundo, encode 0,1 ms, ~0,9 KB/msg) e chaves -sem-anim[-mapa|-faixa|-piso] -sem-msgconta -sem-gps.
- APPLE TV, RELEASE, COM CARRO (emissor 4,9 msg/s chegando, animações 60 quadros/s rodando), 4 rodadas 10:04–10:12 (a1d56dd5…/var-*.log;
  a da base salva como var-release-comcarro.log): espera do fio principal p50 0,0–0,3 / p95 8–25 ms ao vivo e no replay; pior fase
  janela-no-replay p50 13–21 / p95 44–49 ms. As 3 chaves NÃO mudam nada => o carro NÃO é causa. A rodada lenta de 09:56
  (medir-tv-comcarro-rel.log) foi o APARELHO ocupado naquele intervalo (mesmo JS 2,1 ms, tela redesenhando 6,6 × 15/s; controles antes e
  depois rápidos) — régua/ambiente, não sistema. Desligar animação ou contador NÃO entra como conserto.
- O que AINDA demora em Release (var-release-comcarro.log): botões da janela e2e.acao.* 11–28 ms (ok); ESCOLHER A SESSÃO: arq.respostaPlano
  máx 8.039 ms e e2e.vista máx 7.911 ms (indexar a sessão no JS sem JIT segura a fila serial do MotorArquivo; aperto nesse tempo espera
  e a janela não atualiza nem o aviso = «botão demora / confuso»); apertar REPLAY: e2e.vista 3.539 ms; replayTique 49–81 ms no começo.
- Rodando no fim da vez: (a) bg b7dapo7yj = cópia em DEBUG compilada+instalada+medida com carro → a1d56dd5…/var-debug-comcarro.log
  (e variantes-dbg.log) — confirma ou não o Debug lento de novo; (b) emissor bg bo789jqfk (log a1d56dd5…/emissor.log) — PARAR ao fim
  (TaskStop bo789jqfk ou pkill -f emissor-canal-teste).
- PRÓXIMO: 1) ler var-debug-comcarro.log (p50 ≥ 40 = Debug confirmado 2×). 2) conserto A: instalar-na-appletv.sh (.claude-exec/
  obra-appletv-20261102/, fora do território: reivindicar soma) -configuration Debug → Release e Debug-appletvos → Release-appletvos, backup
  antes. 3) conserto B (aviso honesto): MotorArquivo (ArquivoReplay.swift:221 responder) marca «ocupado» enquanto respostaPlano roda
  (contador atômico; voltar{} publica no ModeloTV) e a JanelaEscolha mostra no topo «carregando a sessão…» + colunas apagadas, ignorando
  apertos repetidos; idem «montando o replay…» no iniciar. 4) provar: mesmo instrumento antes × depois + prova-controle-remoto 0 falhas +
  npm run smoke:tv-app; instalar o APP REAL (worktree) em Release na «Apple Cinema (4)» e abrir sem argumento.
## RETOMADA 1109-1014 (09/11 10h15, depois do /clear)
- Passe × conferido: medição Debug com carro AINDA RODANDO às 10:15 (rodar-variantes.sh base, var-base.log, fase janela-no-replay-parada);
  fases já gravadas dão p50 47–150 ms (aovivo 47, janela-escolhendo 88, replay-tocando 96, janela-no-replay 150) => Debug lento confirmado 2×.
  Emissor vivo (pid 22793, 650/871 s). Segue: esperar FIM → parar emissor/simulador → conserto A (instalador Release) → conserto B (aviso).
## FEITO 09/11 10h1x–10h3x (retomada 1109-1014) — Debug confirmado 2×; consertos A e B ESCRITOS, AINDA NÃO COMPILADOS
- Debug COM carro (var-debug-comcarro.log, FIM ok 10:15:49): p50 47–150 ms em todas as fases × Release com carro (var-release-comcarro.log)
  p50 0–14 ms => Debug lento confirmado 2×. Emissor parado (pkill; exit 144 = eu), simulador 8867B2A6 solto.
- Conserto A FEITO: .claude-exec/obra-appletv-20261102/instalar-na-appletv.sh → Release + Release-appletvos + `xcodegen generate` antes do
  build (backup instalar-na-appletv.sh.bak-debug-20261109; `--testar` ok; bash -n ok). Território somado a p1tv-nav-1109.
- ACHADO: o project.pbxproj versionado (08/11 17:31) NÃO tinha ArquivoReplay/TelaReplay/SeguidorSuave → o instalador falharia. Regenerado
  com xcodegen 2.45.4 na pasta real: +12 linhas, só esses 3 arquivos (backup backup-antes-aviso-20261109/project.pbxproj.antes-xcodegen).
- Conserto B ESCRITO (backup .claude-exec/obra-appletv-replay-20261109/backup-antes-aviso-20261109/{ArquivoReplay,ModeloTV,TelaReplay}.swift):
  ArquivoReplay: MotorArquivo(aoOcupar:) + ocupar() em responder (respostaPlano: «preparando a sessão… aguarde») e em iniciar
  («montando o replay… aguarde»). ModeloTV: @Published ocupadoReplay (sobe só se ocupado > 0,3 s, ocupadoVez), motorOcupado(),
  acaoEscolha → Bool (@discardableResult) e recusa com ocupadoReplay != nil; iniciarReplay recusa idem; roteiroDeProva loga
  «aviso «…» na tela N ms … aperto durante o aviso: ignorado|ENTROU NA FILA (falha)», «sessão pronta N ms» e «ao montar: aviso «…»».
  TelaReplay: topo com ProgressView + texto ouro (status do JS · aviso); corpo e pé com opacidade 0,4 durante o aviso (foco não muda).
- 1ª compilação (simulador) FALHOU só por causa do pbxproj velho (cannot find VistaEscolha/MotorArquivo) — ANTES de regenerar.
- PRÓXIMO: 1) recompilar simulador: cd ios/p1fast-tv; xcodebuild -project p1fast-tv.xcodeproj -scheme p1fast-tv -configuration Debug
  -destination "platform=tvOS Simulator,id=8867B2A6-2403-4C37-B6E3-B3AAC70EACA3" -derivedDataPath 63f1a797…/scratchpad/dd-sim build.
  2) node tests/node-smoke-tv-app-replay.mjs + npm run smoke:tv-app. 3) simctl launch -replay-prova 2026-10-31 11h19 13h (log do aviso).
  4) Apple TV: instalar-na-appletv.sh <id 1141E663-769C-5786-B3B1-58146AD26722> <udid 8608a76f34388fab00e2bcb636da9fb5fe33f523> (instala o APP
  REAL em Release e abre sem argumento); antes, rodar o -replay-prova no aparelho (devicectl … -- -visao geral -replay-prova 2026-10-31 11h19 13h)
  e conferir «aperto durante o aviso: ignorado». 5) prova-controle-remoto 0 falhas (cópia + teste.yml). 6) reabrir sem argumento.
## PONTO DE PARADA 1109-1021
- Passe /Users/imac/.claude/retomadas/20261109-1021-p1fast.md; seguir do PRÓXIMO PASSO (compilar simulador → smoke → aparelho → controle → instalar app real).
## RETOMADA 1109-1021 (09/11, depois do /clear)
- Passe × conferido: território p1tv-nav-1109 é desta janela (ttys006); backups backup-antes-aviso-20261109/ presentes (3 .swift + pbxproj);
  diferenças vs backup ArquivoReplay 17 / ModeloTV 44 / TelaReplay 20 linhas; pbxproj com 12 referências aos 3 arquivos novos. Nada compilado
  ainda. Segue do PRÓXIMO: compilar simulador.
## FEITO 09/11 10h2x–10h3x (retomada 1109-1021) — conserto B COMPILADO E PROVADO; app real em Release na Apple TV
- Simulador Debug: BUILD SUCCEEDED (scratchpad 8b9a6a09…/build-sim.log). node tests/node-smoke-tv-app-replay.mjs 88 ok/0 e npm run smoke:tv-app
  rc 0 (88 ok/0 no último bloco). Simulador -replay-prova: caminho inteiro ok, «aviso não subiu» (Mac indexa em 1,2 s — esperado).
- instalar-na-appletv.sh 1141E663… 8608a76f…: xcodegen (pbxproj md5 8ed942a2… igual antes/depois), Release BUILD SUCCEEDED, perfil inclui a TV,
  instalado, aberto. APPLE TV -replay-prova (8b9a6a09…/tv-prova.log): «aviso «preparando a sessão… aguarde» na tela 1256 ms depois do
  aperto; aperto durante o aviso: ignorado» · «sessão pronta 8806 ms; aviso agora: nenhum» · «ao montar: aviso «montando o replay… aguarde»»
  · tocar apertado. Depois reaberto SEM argumento (10:35).
- Prova do controle remoto (cópia 8b9a6a09…/copia-teste/ios/p1fast-tv = worktree, diff -rq Sources vazio): «FIM: tudo pelo controle»,
  1 teste 0 falhas, 69 s (teste-remoto10.log). Limite: no simulador o aviso não sobe, então o aperto ignorado só se prova no aparelho (feito).
- Parte «confuso» (plano item 3) NÃO tinha sido feita: rodando MapaDoFocoUITests (só na cópia) → 8b9a6a09…/mapa-foco.log + analisar_mapa.py.
## MAPA DO FOCO 09/11 10h4x–11h (parte «confuso») — régua MapaDoFocoUITests só na cópia 8b9a6a09…/copia-teste (+ analisar_mapa.py)
- v1 (mapa-foco.log) NÃO VALE: régua parava de explorar depois da 1ª seta que não volta e tratava a mesma moldura ±1 pt como outro botão.
- v2 (mapa-foco2.log, 1 teste por estado): ACHADO REAL — ao abrir a janela o foco fica no selo (desligado, escondido atrás da janela):
  «PASSO janela aberta, foco «AGUARDANDO O CARRO»»; nenhum botão destacado e o caminho das escolhas se desfaz (o teste antigo não via
  porque descia 12× antes). Demais «não volta» (ex. ao vivo: cima de qualquer visão → selo, baixo do selo → Suspensão; janela: cima do
  calendário → X) = geometria normal do tvOS com alvo único naquela direção — não consertado.
- CONSERTO C: TelaReplay.swift JanelaEscolha .focusScope + resetFocus ao abrir e quando a lista chega + prefersDefaultFocus no dia marcado
  (sem marcado: o mais recente com sessões). Backup backup-antes-foco-janela-20261109/TelaReplay.swift (md5 a9559b99…). Simulador BUILD ok.
- 11h0x: janela «P1FAST - frenagem real no mapa horizontal» (imac-65) pediu Cerebro.swift, TelaGeral.swift e o pacote do cérebro → reserva
  ESTREITADA a ModeloTV/ArquivoReplay/TelaReplay/xcodeproj/instalador/pasta da obra; avisada de manter os arquivos dela compilando (vou reinstalar).
  git status às 11h0x: só TelaReplay.swift M (os outros 3 já entraram em commit — auto-save?; conferir com git log antes de instalar).
- RODANDO no fim da vez: bg b3c8e4avp = testMapa2Janela + testMapa3Replay + ControleRemotoReplayUITests (cópia com o conserto C) →
  8b9a6a09…/mapa-foco3.log. Esperado: «PASSO janela aberta, foco «31»» (ou o dia mais recente), fluxo até o replay, controle 0 falhas.
- PRÓXIMO: ler mapa-foco3.log (+ analisar_mapa.py) → se ok, smoke:tv-app → instalar-na-appletv.sh (conferir antes git diff de
  Cerebro/TelaGeral da outra janela) → -replay-prova no aparelho → reabrir sem argumento → fecho.

## RETOMADA 1109-1057 (10h58)
- Passe dizia: conserto C não provado, mapa-foco3 rodando. Conferido agora: mapa-foco3.log «PASSO janela aberta, foco «AGUARDANDO O CARRO»@1490,46»
  → CONSERTO C NÃO FUNCIONA (cópia testada = worktree, md5 7ce3d94f… nas duas). ControleRemotoReplayUITests passou (66 s) na mesma rodada.
- Causa: o selo que abre a janela fica com o foco mesmo com o quadro .disabled; resetFocus(in:) não arranca o foco de fora do escopo.
- CONSERTO D: foco EXPLÍCITO — BotaoReplay ganha pedirFoco (@FocusState = true); X pede enquanto a lista carrega; o dia marcado/mais recente
  pede quando a lista chega; só 1× por abertura (jaFocou ao primeiro foco dentro da janela). Backup backup-antes-foco-explicito-20261109/.
- CONSERTO D PROVADO 11h0x–11h14:
  · simulador (cópia, TelaReplay md5 162bfde1…): mapa-foco4.log «PASSO janela aberta, foco «31»» nos 2 mapas; caminho 31 → 11h19 → V3 → 13h35 → V1
    sem perder o foco; ControleRemotoReplayUITests + testMapa2Janela + testMapa3Replay = 3 testes, 0 falhas, TEST SUCCEEDED. «Não volta» restantes = barra
    do replay/geometria do tvOS (mesma triagem da v2, nada na janela).
  · smoke:tv-app 88 ok 0 falhas (smoke-tv2.log).
  · instalar-na-appletv.sh (Release, worktree com Cerebro/TelaGeral da janela «frenagem real», avisada) → instalado e aberto (instalar-tv2.log).
  · aparelho -replay-prova: aviso 1326 ms, aperto ignorado, sessão 9121 ms, «montando o replay», tocar (tv-prova2.log); console encerrado, app reaberto
    SEM argumento 11:13:51.
- OBRA ENCERRADA. Nada a migrar (app local da TV).

## RETOMADA 1109-1506 → STINT DIRETO ENCERRADO (09/11 15h4x)
- Passe × conferido: ModeloTV.tocarStint já no auto-save a1f190d36; TelaReplay (focarStint) não compilado → compilado (simulador BUILD SUCCEEDED).
- Prova pelo controle (StintDiretoUITests, cópia = worktree): sessão 11h19 → foco «Stint 1» sem setas; Stint 1 toca, sem «COMPARANDO COM»;
  com o replay tocando, Escolher → 13h35 → Stint 1 → selo «REPLAY 31/10 · 13h35» (controle: antes mostrava 11h19). 31/10 não tem sessão com 2 stints.
  TEST SUCCEEDED. CaminhosDoFlavioUITests (2 testes) passou com a mudança. ControleRemotoReplayUITests reprova IGUAL sem a mudança (régua
  antiga, cega desde 12h05) — triagem: régua, não sistema. Arquivos em prova-stint-direto/.
- node-smoke-tv-app-replay 111/0 (5 itens novos, 3 controles); smoke:tv-app rc 0; smoke:arquitetura 68/0. Instalado na TV 15:44 (e1a821e6c,
  inclui 36d4d4f9b da janela «gráfico frenagem»); abrir falhou só por TV dormindo. Nada a migrar.

## 09/11 ~17h45 — STINT DIRETO DESFEITO (pedido do Flávio, janela «P1FAST - replay: stint não toca sozinho»)
- Ele: o stint pode ser comparado com volta, outro stint ou trecho → «volta ao modelo anterior, quiser dar o play tem que ir embaixo e dar o play».
- Commit 36a6e7de0: botão do stint volta a `acao("stint", n: st.k)` (só marca, não apaga a comparação); ModeloTV.tocarStint removido (versão das 15h: a1f190d36).
  Ficou das 15h só o foco (escolheu a sessão → foco no 1º stint).
- Provas: node-smoke-tv-app-replay 112/0 (controles: tocarStint voltando reprova); smoke:tv-app rc 0, 0 FALHA; Apple TV instalada 17:49 em Release pelo
  worktree inteiro (binário sem o símbolo tocarStint, com iniciarReplay). Não provado pelo controle remoto no simulador. Nada a migrar.
