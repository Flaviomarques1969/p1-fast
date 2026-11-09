# OBRA — TV web: clicar em AO VIVO abre pesquisa por data → replay de stint/volta/trecho na visão geral + comparação (08/11/2026 ~20h30)

Pedido do Flávio (janela «P1BOX - replay por data na TV web», ttys005, sessão imac-ca), literal:
«crie uma função clicando em ao vivo para abrir uma janela com pesquisa por data onde a gente possa clicar em um stint, em uma volta,
ou um trecho e fazer o replay dela no visão geral. permita também escolher outra volta, outro stint ou um trecho (para stint ou volta
sempre será uma volta para comparação com o stint completo ou com alguma outra volta somente. Se for um trecho, sempre será o mesmo
tipo de trecho em alguma volta de algum stint. permita acelecar ou reduzir a velocidade de play do vídeo ou pausar.»
Alvo: TV do NAVEGADOR (mockup → p1box.vercel.app/tv), porque ele disse «clicando» (a Apple TV não tem clique; o app é da imac-54).
P1 Fast publica sem frase (carimbo-ambiente.py l.843) — publicar faz parte da obra, com cópia do ar antes + conferência depois.

## Levantado nesta rodada (NÃO reler; conferido no código)
- Replay JÁ EXISTE (obra 30/10), dirigido pela URL: mockup l.~9588 `?replay-tv=<sessão>` (&volta=N &speed=N &video= &ajuste=) →
  import('/web/command-box/replay-tv.js').iniciarReplayTvDaUrl({busca, criarCerebro, bloco, aoPasso}). Selo «REPLAY dd/mm · hh:mm».
- web/command-box/cerebro/cerebro-replay.js (272 l.): VELOCIDADES [0.25,0.5,1,2,4,8]; indexarSessao(pontos, criarCerebro) →
  {t0,tFim,tMovimento,voltas:[{n,inicioT,fimT,tempoS,descarte,trechos:[{i,nome,inicioT,fimT}]}]}; criarReplay(o) com o.volta
  (abre na volta com loop) → api: estado(), passo, tocar/pausar/alternar, pular, irPara, irParaVolta(n), mudarVelocidade(±1),
  loopVolta(), loopTrecho() (trecho em que o carro está), marcarAB, tirarLoop, definirLoop interno (a,b,tipo,rotulo).
  FALTA: abrir direto num TRECHO de uma volta (o.trecho = i → definirLoop(tr.inicioT, tr.fimT,'trecho',…)).
- replay-tv.js (325 l.): barra de controles no pé (já tem pausa/velocidade/±pulo; conferir se é clicável com mouse), vídeo gravado
  no bloco [data-block-id="video"], carregarSessaoReplay(id) (FIXTURES_DEV '21-06' ou nuvem via ../cockpit/arquivo-sessoes.js).
- web/cockpit/arquivo-sessoes.js = PORTA ÚNICA de leitura da nuvem (GET anon, sessao_dumps): listarSessoes({limite}) →
  {sessaoId, criadoEm, partes, nGps, inicioT, fimT}; baixarSessao(id). Arquitetura: tela NÃO abre conexão própria; ler só por aqui.
- Nuvem hoje (listarSessoes limite 200, 20h30): 56 sessões; datas 21/06, 26–28/06, 30/06, 27/10, 28/10, 31/10 (31/10: 4 sessões,
  a de 14h19 UTC = 14 min/21026 gps é a do replay de prova). Há lixo de teste (RESUME-TEST…, UPLOAD-TESTE…, BRASILIA-…-REAL) e
  sessões de 0–1 min → a pesquisa deve mostrar só sessao-AAAA-MM-DDTHH-… e esconder as sem volta fechada. Nome em UTC → Brasília −3 h.
- Comparação: o cérebro (cerebro-gps-tv.js snapshot l.~693-790) monta s.referencia = melhor volta VÁLIDA da própria sessão
  {n,tempoS,nome,idealS,idealComo,trechos:[{n,tempoS}],fora} e s.melhorVolta {n,tempoS}. Os blocos (cerebro-tv-blocos-gps.js
  l.670 referenciaDe) acham o OBJETO da volta pelo número em s.voltas (daVolta(n)); quadro/faixa/fantasma/coach leem isso.
  PLANO: módulo novo de cérebro `cerebro/comparacao-replay.js` (puro) que transforma o snapshot: referencia.volta = objeto da volta
  de comparação (rodada do MESMO cérebro sobre a outra sessão, guardarVoltas) e referencia.trechos[i].volta; melhorVolta = {n:null,
  tempoS, externa:true, rotulo}. Trecho: só o trecho escolhido entra na referência. Em referenciaDe: `ref.volta || daVolta(ref.n)` e
  `r.volta || daVolta(r.n)` (mudança pequena nos blocos). Conferir quem mais lê melhorVolta/referencia no mockup (grep) antes.
- «Stint»: ver como a camada «ARRANJO DO APP 08/11» monta o cartão «Stint N voltas · sem parada» (grep aq-stint) — stint = trecho
  da sessão entre paradas (box); sessão sem parada = 1 stint.

## PLANO (a próxima janela executa)
1. Território: reivindicar mockup + web/command-box/replay-escolha.js (novo) + cerebro/catalogo-replay.js (novo) +
   cerebro/comparacao-replay.js (novo) + esta pasta; cerebro-replay.js/replay-tv.js/cerebro-tv-blocos-gps.js só nos trechos citados
   (conferir dono antes — a imac-54 mexe em ios/ e package.json, NÃO tocar package.json dela; catraca nova vai em tests/ e roda com node).
2. Cérebro puro `catalogo-replay.js`: sessões → datas (Brasília); sessão indexada → stints (entre paradas) → voltas → trechos;
   regras de comparação: principal stint/volta ⇒ comparação = 1 volta (de qualquer stint/data); principal trecho ⇒ comparação = o
   MESMO trecho (mesmo i/nome) em outra volta. Catraca tests/node-smoke-tv-replay-escolha.mjs (com controles que devem reprovar).
3. Tela `replay-escolha.js`: clicar na pílula «AO VIVO» (modo TV) abre janela escura (padrão da casa, sem emoji): calendário com as
   datas que têm sessão → lista de stints → voltas (tempo, descarte) → trechos; botão «Replay» e bloco «Comparar com» (respeita as
   regras); «Voltar ao vivo». Escolha = recarrega com ?replay-tv=<sessão>&volta=N[&trecho=i][&stint=k][&comparar=<sessão>:<volta>[:<trecho>]].
4. Replay: o.trecho e o.stint em criarReplay (loop do trecho / faixa do stint); comparação: baixar a sessão de comparação, rodar o
   cérebro, pegar o objeto da volta, aplicar comparacao-replay em cada snapshot antes de desenhar; selo «COMPARANDO COM V3 · 31/10 11h19».
5. Velocidade/pausa: barra existente (0,25×–8×) clicável; conferir no navegador.
6. Prova: foto 1920×1080 local (servidor 5207 da worktree) com replay-tv + comparação; smoke:tv-* + arquitetura + montar-p1box-tv;
   commit só dos meus arquivos; pacote/prévia/conferir/(promoção pode ser barrada → linha «!» para ele)/foto do ar; aba; liberar.

## RETOMADA 1108-2114 (08/11 ~21h20)
- Passe diz: levantamento feito, nenhum código alterado; território p1box-replay-data-1108 (ttys005).
- Conferido agora: território listado com os 5 caminhos desta obra, mesma janela ttys005; git status = só ios/TelaGeral.swift,
  package.json e tests/node-smoke-tv-nuvem-sentido.mjs (de OUTRA sessão — não tocar) + esta pasta. Nenhum arquivo meu ainda. Sigo do passo 2.

## FEITO 08/11 21h26 (janela da retomada 1108-2114) — DEV, nada no ar
- NOVO web/command-box/cerebro/catalogo-replay.js: quandoDaSessao (UTC−3), sessoesPorData (≥120 s, só sessao-…), stintsDaSessao
  (parada fecha o stint; aquecimento depois de box na linha abre), trechosDaVolta, tipoDaComparacao/comparacaoAceita (regra literal),
  montarBusca/lerEscolha (?replay-tv&volta&trecho&stint&comparar=<sessão>:<volta>[:<trecho>]), rotuloDaVolta.
- NOVO web/command-box/cerebro/comparacao-replay.js: voltaDaGravacao, aplicarComparacao (volta ⇒ referência inteira; trecho ⇒ só o
  trecho), prepararComparacao (chaveCache para volta de outra sessão), comComparacao (embrulha o cérebro).
- cerebro-replay.js: o.trecho/o.stint, loopTrechoDaVolta(n,i), loopStint(k) (cópia antes: scratchpad 338472fa…/cerebro-replay.js.antes).
- cerebro-tv-blocos-gps.js: referenciaDe usa ref.volta||daVolta; ehRef por objeto; caches por kv(v) (chaveCache) (cópia antes no scratchpad).
- replay-tv.js: lê &trecho/&stint/&comparar, carrega a comparação, botões vel−/vel+ e «Escolher» (aoEscolher), selo COMPARANDO COM.
- NOVA catraca tests/node-smoke-tv-replay-escolha.mjs: 55 ok (controle com blocos antigos: 2 falhas — pega a regressão).
- FALTA: replay-escolha.js (janela) + ligar no mockup (clique em #cb-live-selo e aoEscolher no import do replay-tv, l.~9613);
  foto 5207; travas smoke:tv-* + arquitetura + montar; commit só meus arquivos; publicar; foto do ar; aba; liberar território.

## RETOMADA 1108-2125b (08/11 ~21h35)
- Passe diz: cérebro (catalogo/comparacao), cerebro-replay, blocos, replay-tv prontos; catraca 55 ok; falta janela + mockup.
- Conferido agora: território p1box-replay-data-1108 com os 9 caminhos, mesma janela ttys005; git status = os 5 arquivos meus
  modificados + 2 novos (catraca, comparacao-replay.js); catalogo-replay.js entrou no auto-save das 21:19 (398910921) e foi
  modificado depois. Sigo do passo 2 do passe (replay-escolha.js).

## FEITO 08/11 21h38 (janela da retomada 1108-2125b) — DEV, nada no ar, nada commitado
- NOVO web/command-box/replay-escolha.js: abrirEscolhaReplay({criarCerebro, busca, ir, listar, carregar, incluirDev}) — janela escura
  3 colunas (1 Data: calendário do mês com dias dourados + sessões do dia · 2 Tocar: stints → voltas (melhor/descarte) → trechos da volta ·
  3 Comparar com: regra escrita, «Sem comparação», chips de dia/sessão, voltas julgadas por linhasDaComparacao) + pé (resumo, motivo,
  Voltar ao vivo [só em replay], Fechar, Replay). Esc fecha; teclas não vazam para o replay. Puros exportados: calendarioDoMes,
  mesesComSessao, fmtTempo, fmtDuracao, rotuloDoPrincipal. Cópia de antes: não existia.
- catalogo-replay.js: + melhorVoltaDoIndice, linhasDaComparacao, ajustarComparacao (cópia antes: scratchpad 58cb3947…/catalogo-replay.js.antes-2135).
- replay-tv.js: rótulo da comparação de trecho com o NOME da curva (pelo índice do replay).
- mockup: abrirEscolhaDoReplay antes de `var mRepTv` (clique em #cb-live-selo no modo TV + window.__tvAbrirEscolha), aoEscolher no
  import do replay-tv, cursor:pointer no selo (cópia antes: scratchpad 58cb3947…/mockup-vista-piloto.antes-2140.html).
- Catraca tests/node-smoke-tv-replay-escolha.mjs: 76 ok, 0 falha; controle (melhor pela volta em vez do trecho) = 75/1, arquivo restaurado (md5 igual).
- FALTA: prova no navegador (servidor 5207 JÁ NO AR, pid 93798, desta worktree; robô chrome-dev porta 9340): abrir
  ?tv=1&canal=cockpit-bubi-dev-appletv, clicar no selo, ver a janela (foto 1920×1080), escolher 21-06 → volta → comparar → Replay;
  depois ?tv=1&replay-tv=21-06&volta=2&comparar=21-06:1 (foto) e trecho; travas smoke:tv-* + arquitetura + montar-p1box-tv
  (CONFERIR que o montador leva replay-escolha.js e os imports relativos dele: lição 08/11 da foto do carro); commit só meus arquivos;
  publicar (P1 Fast sem frase), foto do ar, aba no Chrome dele, liberar território.

## RETOMADA 1108-2137 (08/11 ~21h45)
- Passe diz: janela replay-escolha.js + catálogo + mockup prontos, catraca 76/0, falta prova no navegador, travas, commit, publicar.
- Conferido agora: território p1box-replay-data-1108 com os caminhos da obra (mesma janela ttys005); git status = FICHA, mockup,
  catraca e replay-tv.js modificados; replay-escolha.js e catalogo-replay.js já no auto-save das 21:35 (2c8012cad). Sigo da prova no navegador.

## FEITO 08/11 ~22h15 (janela da retomada 1108-2137) — PROVADO NO NAVEGADOR, nada commitado ainda, nada no ar
- Prova no Chrome de controle (porta 9340, 1920×1080, servidor 5207 desta worktree), roteiros e fotos em
  /private/tmp/claude-501/-Users-imac/468b5506-a8e4-4c82-84c5-1e2cbe28a7d7/scratchpad/prova/ (fluxo.cjs volta|trecho <Vn>):
  * clique no selo «AO VIVO» abre a janela (01-janela.png: out/2026 com 27, 28, 31 dourados; 3 sessões de 31/10);
  * 11h19 → Stint 1 (4 voltas, 3 válidas), V3 «melhor», V4 «resfriamento»; V2 → 15 trechos (fluxo-volta.txt);
  * comparar: V2 consigo mesma BLOQUEADA («é a mesma volta» / «é a mesma passagem») = controle que deve faltar;
  * volta: V2 × V3 → Replay → endereço ?…&replay-tv=sessao-2026-10-31T14-19-34-408&volta=2&comparar=…%3A3 → selo
    «COMPARANDO COM V3 · 31/10 11h19», LOOP volta 2 (05-volta-replay.png);
  * trecho: «Reta → CURVA 2» da V2 × mesmo trecho da V1 → &trecho=3&comparar=…%3A1%3A3 → selo «COMPARANDO COM Reta → CURVA 2 ·
    V1 · 31/10 11h19», LOOP só no trecho (05-trecho-replay.png); barra com tocar/pausar, −, 2×, +, Escolher.
  * console: só «[TV-VIDEO] sala respondeu 404» (vídeo local inexistente, antigo); nenhum erro de página.
  * replay nasce PAUSADO — comportamento antigo (let tocando = false já em 821e0efe6), não mexi.
  * falso alarme anotado: «&amp;» no endereço era só do aviso de fundo; arquivo de saída tem «&».
- Travas: 19 catracas tv-* → 18 verdes + replay-escolha 76/0; tv-lado-do-g 15/1: a régua velha do APP (TelaGeral.swift) espera
  -l*kG, mas a obra «carro suave e G invertido» (janela fechada) inverteu por ordem dele («acelerar desce, frear sobe», auto-save
  398910921); a parte da TV web da mesma régua passa. NÃO é meu arquivo → não mexi; avisar quem retomar aquela obra.
  arquitetura 65/0; montar-p1box-tv 17/0; montador real (saída no scratchpad dist-p1box-tv) LEVA replay-escolha.js, catalogo,
  comparacao, cerebro-replay, replay-tv e ../cockpit/arquivo-sessoes.js; tv/index.html aponta para /tv/web/command-box/replay-escolha.js.
- FALTA: commit só dos meus (mockup, replay-tv.js, tests/node-smoke-tv-replay-escolha.mjs, esta FICHA); pacote de `git archive`
  + montar-p1box-tv + prévia `npx vercel deploy` em dist/p1box-tv + `node tools/conferir-p1box-no-ar.mjs` + promover (AR de antes =
  dpl_9gp7ZqFBqhNmBU5ozmVnKJbCtxQG; filtro pode barrar → linha «!» para ele) — roteiro: obra-tv-web-igual-app-20261108/FICHA.md
  «Como publicar» e «1108-2009»; conferir no AR que listarSessoes responde fora do localhost; foto do ar; PLANO-MIGRACAO; aba;
  liberar território p1box-replay-data-1108.

## RETOMADA 1108-2222 (08/11 ~22h25) — conferido agora × passe
- Passe bate: território p1box-replay-data-1108 vivo nesta janela (ttys005); git status = só os 4 meus (mockup, replay-tv.js,
  catraca replay-escolha, esta FICHA); package.json/ios/ultima-tarefa NÃO aparecem modificados; último commit 2c8012cad (auto-save 21:35).
- Sigo do item 2 do passe: commit dos 4 → git archive → montar → prévia → conferir → promover → no ar: lista de sessões + foto + PLANO + aba.

### 1108-2222 — publicação
- Commit 2ed335e5e (os 4). Pacote `git archive 2ed335e5e` → montar-p1box-tv: 111 arquivos (base do ar 41 idênticos);
  × pacote do ar (pacote-novo-dpl_7yoche): entram 3 (replay-escolha.js, cerebro/catalogo-replay.js, cerebro/comparacao-replay.js),
  mudam 4 (tv/index.html, cerebro-replay.js, cerebro-tv-blocos-gps.js, replay-tv.js), saem 0 — = git diff b4e1f5cb5..2ed335e5e (7 arquivos, todos meus).
  Pasta: scratchpad 1cf1ede0…/arq-2ed335e5e/dist/p1box-tv; lista copiada em p1box-tv-LISTA-dpl_G97f.sha256 (nesta pasta).
- PRÉVIA dpl_G97fXL86A56Ch62t9Fw7qEZSQwVV (https://p1box-dtms17d2p-flaviomarques-6007s-projects.vercel.app, protegida):
  conferir-p1box-no-ar 111/111 sha1, 2 controles reprovaram → APROVADO.
- AR de antes = dpl_9gp7ZqFBqhNmBU5ozmVnKJbCtxQG (inspect p1box.vercel.app 22h3x). Voltar:
  `npx vercel promote dpl_9gp7ZqFBqhNmBU5ozmVnKJbCtxQG --yes` em dist/p1box-tv.
- PROMOÇÃO barrada pelo filtro do Claude Code («Production Deploy») → linha «!» para ele.
- 23h01 PROMOVIDO por ele com «!» → a Vercel criou dpl_EgQvDBqbnsYDYGsSFyFP1BduibeL (inspect p1box.vercel.app = production, Ready).
  conferir-p1box-no-ar: 111/111 sha1 = pacote de 2ed335e5e, 2 controles reprovaram → APROVADO. Endereços: replay-escolha.js,
  catalogo-replay.js, comparacao-replay.js, arquivo-sessoes.js, /tv/, /tv/?tv=1, / = 200; controle inexistente = 404.
- Prova NO AR (Chrome de controle 9340, 1920×1080, https://p1box.vercel.app/tv/?tv=1; fotos e saída em prova-ar/):
  volta: V2 × V3 → selo «COMPARANDO COM V3 · 31/10 11h19 LOOP · volta 2», V2 consigo mesma bloqueada («é a mesma volta»), console 0;
  trecho: «Reta → CURVA 2» V2 × V1 → selo «COMPARANDO COM Reta → CURVA 2 · V1 · 31/10 11h19», controle «é a mesma passagem», console 0.
  Lista de sessões lida no ar (31/10: 11h11, 11h19, 13h35); leitura direta com origem p1box.vercel.app = 200 e allow-origin do site.
- Voltar: `npx vercel promote dpl_9gp7ZqFBqhNmBU5ozmVnKJbCtxQG --yes` em dist/p1box-tv. OBRA ENCERRADA.
