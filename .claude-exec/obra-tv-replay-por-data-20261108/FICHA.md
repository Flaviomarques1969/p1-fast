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
