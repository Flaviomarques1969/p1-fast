# OBRA — aba «Ponto ideal» de freada (P1 Fast TV web + app Apple TV)
Pedido 09/11 ~22h: juntar ponto × saída e ponto × tempo num gráfico só. Estudo (31/10 11h19) → painel
p1fast-frenagem-grafico-unico-2232 (revisado por agente) → resposta: C ALTERADA = aba nova premium com A (ponto × custo total)
e B (mapa de compromisso) à vista + tendência por trecho NO MAPA da pista, do tamanho da visão geral. Pergunta dele depois:
reta curta depois → priorizar tempo (a conta já pondera: peso da saída = reta medida); janela estendida até a 1ª pisada da
curva seguinte (a diferença de saída chega viva ao fim da reta). Território p1fast-ponto-ideal (ttys010). Janela «P1FAST - aba nova: ponto ideal de freada».

## FEITO (09/11 ~23h)
- web/command-box/cerebro/cerebro-frenagem-custo.js NOVO (analisarPontoIdeal: janela, custo, peso, prioridade ±15% da
  mediana, empate 0,04 s, tendência parábola só com 8, isócronas, mapa ideal/faixa, resumo deixouS). Rodado em 31/10 11h19:
  Placar V2 menor custo com V3 em empate; Bruxa e Reta Oposta = «tempo manda»; demais equilíbrio. Sonda: scratchpad
  0f47703f…/sonda.mjs.
- cerebro-tv-visoes.js: VISOES ganhou {id:'ponto', nome:'Ponto ideal', tecla:'3'} (motor 4, suspensão 5); casa
  criarPontoIdealDaSessao(frenagemCasa) reaproveita a página (criarFrenagemDaSessao.pagina()). Backup scratchpad
  0f47703f…/cerebro-tv-visoes.js.antes-ponto.
- mockup (TV web): CSS .pix-* + htmlPontoIdeal/piMapa/piGraficoA/piGraficoB/piCartao; pintar → 'ponto'. Backup scratchpad
  0f47703f…/mockup-antes-ponto-ideal.html. 1ª foto web-ponto-1.png (mapa pequeno, encavalado) → refeito: mapa coluna esquerda
  inteira, cartões maiores e sem encavalar, viewBox que cabe tudo; foto web-ponto-2.png AINDA NÃO OLHADA.

## PRÓXIMO
1. Olhar web-ponto-2.png (meu controle: 127.0.0.1:5207 …replay-tv=sessao-2026-10-31T14-19-34-408&stint=1&visao=ponto); ajustar até premium.
2. tests/node-smoke-tv-visoes.mjs linhas 31–33 esperam 4 visões/teclas 1234 → atualizar para 5 (geral,frenagem,ponto,motor,suspensao; 12345).
3. Catraca nova tests/node-smoke-tv-ponto-ideal.mjs (fonte = gravação 31/10; números do estudo; controles que reprovam:
   janela só até a linha de entrada; prioridade por terços) + entrar no smoke:tv-app.
4. App Apple TV: entrada-cerebro.js porta pontoIdeal; Cerebro.swift structs; ModeloTV; TelaPontoIdeal.swift; TelaVisoes case "ponto";
   empacotar-cerebro + provar-cerebro (provar-cerebro compara visões com a web); compilar simulador; Apple TV; commit; abrir aba 5207 no Chrome dele.
Nada a migrar (TV web de DEV + app local).

## PONTO DE PARADA 1109-2255
- Passe /Users/imac/.claude/retomadas/20261109-2255-p1fast.md; seguir do PRÓXIMO (olhar web-ponto-2.png → teste das visões → catraca → app).

## RETOMADA 1109-2255 (09/11 após /clear)
- Conferido agora: git status = 3 arquivos M (mockup, cerebro-frenagem-custo.js, cerebro-tv-visoes.js) + pasta da ficha, nada commitado — bate com o passe. Território p1fast-ponto-ideal segue desta janela (ttys010).
- 1 FEITO: 3ª–9ª versão visual (fotos scratchpad eea3834a…/web-ponto-3…9.png): gráficos A e B desenhados no tamanho real da caixa (antes 87% e 67% → letra miúda), mapa 660 px com cartões compactos (nome + «Vn na melhor/+x s» em 2 linhas), etiqueta de prioridade com estilo (seletor .pix-ver .pr não casava), etiqueta curta, «melhor» na tabela, nomes curtos nos botões, legendas de A e B sem encavalar (pontos são obstáculos). Backup mockup-antes-v3.html no scratchpad eea3834a….
- 2 FEITO: node-smoke-tv-visoes.mjs 5 visões/12345 → 120 ok 0 falha; controle (visões do HEAD) 115 ok 5 falhas.
- 3 FEITO: tests/node-smoke-tv-ponto-ideal.mjs 35 ok 0 falha, 5 controles; no smoke:tv-app. Triagem: 1ª régua do B reprovou por arredondamento do peso (r4 × km/h ≤ 0,0056 s) = régua errada; tolerância ajustada + controle de sinal trocado.
- 4 EM ANDAMENTO (app Apple TV): ESCRITO entrada-cerebro.js (casasDeFreada: frenagem+ponto da MESMA casa; porta ponto(agoraMs,versao); replayTique 'ponto=<v>'),
  provar-cerebro.mjs (5 visões + seção PONTO IDEAL), Cerebro.swift (struct PontoIdeal, RespostaPonto, func ponto), ArquivoReplay.swift (tique.ponto),
  ModeloTV.swift (ponto/versaoPonto, lerVisao case "ponto", replay 'ponto=', zera com a frenagem), TelaPontoIdeal.swift NOVO (espelho da web v9),
  TelaVisoes.swift case "ponto"; xcodegen gerado (pbxproj eb753d98→6e7d441c, 4 linhas TelaPontoIdeal). Backups scratchpad eea3834a…/antes-app/.
- Trava de arquitetura reprovou 2 (×3.6 à mão na conta nova) = SISTEMA → conserto: msParaKmh de src/domain/velocidade.js; cérebro reempacotado.
- Compilação simulador Debug (build1.log no scratchpad eea3834a…) disparada ANTES desse conserto (só JS mudou depois; Swift igual).
- Compilação simulador Debug (build1.log): BUILD SUCCEEDED. Próximo: recompilar (cérebro reempacotado), simulador -visao ponto -replay-prova 2026-10-31 11h19 + foto, npm run smoke:tv-app, Apple TV (instalar-na-appletv.sh 1141E663-769C-5786-B3B1-58146AD26722 8608a76f34388fab00e2bcb636da9fb5fe33f523, dangerouslyDisableSandbox), commit, abrir aba 5207 visao=ponto no Chrome dele.

## PONTO DE PARADA 1109-2313
- Passe /Users/imac/.claude/retomadas/20261109-2313-p1fast.md; seguir do PRÓXIMO (recompilar → simulador visao=ponto → smoke:tv-app → Apple TV → commit → aba 5207).

## RETOMADA 1109-2313 (09/11 após /clear)
- Conferido agora: território p1fast-ponto-ideal segue desta janela (ttys010); git status = app Apple TV (Swift, pbxproj, entrada-cerebro, provar-cerebro, cerebro-tv.js, TelaPontoIdeal.swift novo) + package.json + catraca ponto-ideal + cerebro-frenagem-custo.js M; web/visões/mockup já guardados pelo auto-save 610f39786 (23:05). Bate com o passe.
- 23h1x simulador (build2 BUILD SUCCEEDED com o cérebro reempacotado): -visao ponto -replay-prova 2026-10-31 11h19 → foto sim-ponto-2 espelha a web v9 (mapa, A, B, cartão, tabela), MAS o selo «REPLAY 31/10 · 11h19» (dentro do quadro no app) cobria o resumo «a V3 deixou 0,04 s…» do topo. Conserto: resumo vai ao pé do mapa no app (resumo(_:_:) em TelaPontoIdeal.swift; backup scratchpad 477fe1f0…/TelaPontoIdeal.swift.antes-resumo); build3 SUCCEEDED; foto sim-ponto-3 limpa.
- smoke:tv-app SAIDA=0 (provar-cerebro 146 ok 0 falhas; ponto-ideal 35 ok 0 falhas; demais verdes).
- Apple TV: instalar-na-appletv.sh SAIDA=0 «instalado e aberto».
## CONCLUÍDA 09/11 ~23h2x — nada a migrar (TV web de DEV + app local).

## 09/11 ~23h5x — ordem dele: «mude a criação da regra para depois de 25 voltas válidas»
- MIN_TENDENCIA 8 → 25 na fonte única (cerebro-frenagem-trecho.js; vale para Frenagem e Ponto ideal — mesma regra da casa). Backups scratchpad 477fe1f0…/*.antes-25.
- Catracas leem o mínimo da fonte (MIN) + teste «mínimo = 25» que reprova se voltar a 8; sintética do Ponto ideal com MIN+1 pisadas. Frenagem 68/0, Ponto ideal 36/0; smoke:tv-app SAIDA=0 (provar-cerebro 146/0). Cérebro reempacotado (impressão bb2382311343bbe7); Apple TV reinstalada (SAIDA=0).

## 09/11 ~00h — pergunta dele: «não seria melhor o mesmo critério dos outros quadros, a direita em cima é melhor?» → sim
- Quadro B (web piGraficoB + app GraficoB): eixo do tempo na curva INVERTIDO (mais rápida à direita); «melhor ↗» no canto de cima à direita com fundo escuro (a linha verde da melhor passa ali) e obstáculo para as legendas; eixo «curva rápida →». Backups scratchpad 477fe1f0…/*.antes-b.
- Catraca: seção 10 de node-smoke-tv-ponto-ideal.mjs desenha o B da web de verdade e confere direção em todas as curvas + fonte do app; 2 controles (eixo antigo reprova web e app). 41/0; smoke:tv-app SAIDA=0; fotos web-b-3 e sim-b (scratchpad 477fe1f0…); Apple TV reinstalada.

## 10/11 ~00h — pedido: «com 30, 40, 50, 100 voltas vira bagunça → Calor (todas, padrão) | 5 melhores passagens por trecho»
FEITO (não commitado; backups scratchpad 477fe1f0…/antes-calor/; território p1fast-calor-cinco):
- cérebro cerebro-frenagem-custo.js: MELHORES_NA_TELA=5; por trecho `cinco` (voltas de menor custo, melhor→5ª), `validas`, `compromisso.cinco` (enquadramento do B só das 5).
- tests/apoio-ponto-ideal-sintetico.mjs: multiplicarParaTeste(pagina, fr, N) — SÓ TESTE (regra dura: tela sem dado fictício; não mora em web/).
- TV web (mockup): botão «Calor | 5 melhores» (piModo, padrão calor, data-pi-modo); cartão do mapa: calor = faixa de todas as passagens (cor = custo), 5 melhores = barras das 5; A e B calor = bolinhas laranja translúcidas (#FF8C42 .24, como a Frenagem «todas as voltas») + melhor verde; 5 melhores = só as 5 (B com c.cinco; A sem esticar a escala pela tendência, curva recortada pixClipA); tabela = as 5 melhores («5 DE N»), td/th padding 2px.
- Fotos com 60 sintéticas: web-calor-60.png, web-cinco-60.png (antes do conserto), web-cinco-60b.png (DEPOIS, AINDA NÃO OLHADA). Medida: tabela termina 622,6 px × caixa 632,5 px = cabe.
- Cópia de foto: python3 .claude-exec/obra-ponto-ideal-20261109/fazer-copia-teste.py 60 → _design-reference/.teste-ponto-calor-TEMP.html (APAGAR depois de fotografar; já apagada).
FALTA: olhar web-cinco-60b; catraca (seção 11 em node-smoke-tv-ponto-ideal.mjs: cinco = 5 menores custos; calor desenha todas; 5 melhores desenha 5; tabela 5; controles) + ajustar seção 10 (passar modo 'cinco'); app (Cerebro.swift campos cinco/validas/compromisso.cinco; TelaPontoIdeal: botão modo focável, cartão, A, B, tabela; reempacotar cérebro; simulador; Apple TV); smoke:tv-app + smoke:arquitetura; commit; liberar território.

## PONTO DE PARADA 1110-0008
- Passe /Users/imac/.claude/retomadas/20261110-0008-p1fast.md; seguir do PRÓXIMO (olhar web-cinco-60b → catraca seção 11 → app → smokes → commit).

## RETOMADA 1110-0008 (10/11 manhã) — passe × conferido
- Conferido: código do passe presente (cérebro via auto-save 35dd83d0d; tela/tests sem commit); território p1fast-calor-cinco = esta janela (ttys010).
- web-cinco-60b OLHADA: rótulos do A se atropelavam (desvio ±15 oscilava no fundo e desistia). Conserto: busca de vaga (2 lados, 0/±16/±32…, dentro do quadro, bolinhas = obstáculo) + rótulo curto «V48 +0,01 s» (empate/saída já na tabela). Foto web-cinco-60d (scratchpad 9328efc7…) limpa.
- Catraca: seção 10 passa modo 'cinco' (eixo e.sAte); seção 11 nova (60 sintéticas): cinco = 5 menores custos; calor/5 no A, B, mapa; tabela «5 DE 60»; rótulos sem atropelo; app pela fonte; 6 controles reprovam. 55 ok, 0 falhas.
- App: Cerebro.swift (Caixa, Compromisso.cinco, Trecho.cinco/validas); TelaPontoIdeal (botão Calor|5 melhores troca ao apertar; -ponto-modo cinco p/ prova; mapa/A/B/tabela). Cérebro reempacotado bd77f7f7670c23fe. Simulador: sim-calor.png e sim-cinco.png (scratchpad 9328efc7…) com 31/10 11h19 — certos.
- smoke:tv-app SAIDA=0; smoke:arquitetura 70/0.

## 10/11 manhã — pedidos novos: (a) arrastar os painéis do mapa; (b) ranking da ROLAGEM no espaço vazio; (c) «tem espaço dos dois lados da tela»; (d) FILA: ao entrar, dia de pista = ao vivo/stint; fora = dados mais recentes; escolher dia/trecho/volta só se ele marcar (próxima obra, não começada)
FEITO EM DEV (NÃO commitado; backups scratchpad 9328efc7…/antes-rolagem/; território p1fast-paineis-rolagem):
- cérebro: rankingRolagem(fr) em cerebro-frenagem-trecho.js (mediana rolagemCustaS das válidas que frearam, última volta, nível, somaS; ordem = maior primeiro); analisarPontoIdeal repassa em P.rolagem. 31/10: Placar 1,68 · Junção 1,64 · "S" 1,48 · Reta Oposta 1,20 · 01 0,80 · 2 0,76 · Bruxa 0,56; soma 8,12 s (rol.mjs no scratchpad).
- web: --tv-larg (largura da janela, mín. 1389) + .tvv-largo só na visão ponto; pix-grade minmax(660px,1fr) 637px; ajustarMapa abre o viewBox na proporção da caixa (data-caixa); arrastar [data-arrastar] (cartão = deslocamento do ápice por nome curto; rolagem = posição) com pointer events, sem repintar no meio; botão «posições automáticas»; piRolagem (local 360 larg., mostrado 1,5×).
- posições: fonte única web/command-box/layout-ponto-ideal.json (criado vazio); servidor 5207 ganhou POST /api/layout-ponto-ideal (valida formato; recusa testada) e foi RELIGADO (log scratchpad servidor-5207.log); navegador guarda cópia em localStorage, vale a mais nova (campo em).
- catraca montarTela recebe piLayout/PI_NIVEL: 55/0 (sem teste novo ainda).
- foto web-rolagem-1 (antes do 1,5×) ok: largura toda, painel à esquerda, 8 arrastáveis; web-rolagem-2.png (depois do 1,5×) AINDA NÃO OLHADA.
FALTA: olhar web-rolagem-2; provar arrasto no meu controle (dispatch pointerdown/move/up num cartão → arquivo gravado → recarregar mantém → «posições automáticas» limpa); catraca seção 12 (ranking = régua própria da mediana + controle; painel desenha 7 linhas na ordem; posição salva usada; largura); app: Cerebro.swift (PontoIdeal.rolagem), TelaPontoIdeal (painel rolagem + ler layout-ponto-ideal.json do pacote; project.yml resource ../../web/command-box/layout-ponto-ideal.json), reempacotar, simulador, Apple TV; smokes; commit; responder a ele sobre rolagem = tempo (não energia), meta ≤ 0,30 s, acelerador parcial conta como rolagem (sem sensor de pedal).

## PONTO DE PARADA 1110-0040
- Passe /Users/imac/.claude/retomadas/20261110-0040-p1fast.md; seguir do PRÓXIMO (olhar web-rolagem-2 → provar arrasto → catraca 12 → app → smokes → commit).

## RETOMADA 1110-0040 — passe × conferido
- git: 6 arquivos modificados + layout-ponto-ideal.json novo, como o passe diz; HEAD fd733d369. Território p1fast-paineis-rolagem ativo (esta janela).
- web-rolagem-2 OLHADA: ok; traço da última encostava no número → escala bw = RW−128−84.
- ARRASTO provado no controle (PointerEvents): achados 2 defeitos — (1) quadro do mapa vinha das posições → reescalava ao soltar; (2) botão «posições automáticas» aparecia e roubava 5 px de altura; (3) os automáticos se rearrumavam em volta do solto. Consertos: quadro = pista + arrumação AUTOMÁTICA (arrumar({},null)), data-extra só cresce se algo sair; botão sempre no lugar (visibility); no 1º arrasto congela todas as posições. Prova: JUNÇÃO +60/+40 exatos, rolagem +40/+120 exatos, viewBox −880,7→−881,1; recarregar sem localStorage mantém (BRUXA 449,0/725,4 do arquivo); «posições automáticas» volta a 661,4/831,8 e esconde. Arquivo devolvido vazio.
- Catraca seção 12: 64 ok, 0 falhas (1 reprovação triada = régua: esc=String no teste quebrava o nome "S").
- APP: Cerebro.swift PontoIdeal.rolagem; TelaPontoIdeal: arrumar() igual à web (quadro = pista + automático; posições do layout-ponto-ideal.json levado no pacote via project.yml), PainelRolagem 1,5×. Cérebro reempacotado b39754b92980b78d (provar 98/98). Simulador: sim-rolagem.png (scratchpad 906ab933…) — painel certo, mesma ordem/números; rodapé 13→12 (encostava). Observação: no app a caixa do mapa é 660 de largura, então com o painel dentro a pista/cartões ficaram menores que antes (a web tem o mapa largo).
- Catraca 67/0 (+3 do app); smoke:tv-app SAIDA=0; smoke:arquitetura 70/0. Apple TV 1141E663… instalada e aberta 00:52.
- 10/11 ~10h3x: posições acertadas por ele (13:21 UTC) gravadas (a784b79cb); fetch por extenso (82f1105cc); p1box NO AR dpl_AH8P… 116/116; Apple TV 10:31 com o mesmo arquivo. Ver PLANO-MIGRACAO-PRODUCAO.md.

## 10/11 ~10h4x — pedido: «coloca no ponto ideal as cinco melhores passagens e as cinco últimas passagens»
Decisão: 3º botão Calor | 5 melhores | 5 últimas. 5 últimas = t.ultimas da conta (5 últimas válidas medidas, da mais antiga p/ a mais recente; compromisso.ultimas = caixa das 5 + melhor). A e B: as 5 + a melhor em verde (referência); quadros do mapa e tabela «ÚLTIMAS» = as 5.
FEITO: conta (cerebro-frenagem-custo.js), web (piLista depois do piCurto; piCartao(t,P,modo)), app (Cerebro.swift ultimas; TelaPontoIdeal lista(), botão, A/B/mapa/tabela). Catraca seção 13 + régua do app atualizada: 79 ok, 0 falhas. Foto web-ultimas.png (scratchpad 906ab933…) certa.
FALTA: reempacotar cérebro do app (empacotar-cerebro + provar) → simulador (-ponto-modo ultimas) → smoke:tv-app + arquitetura → commit → p1box (git archive HEAD, montar-p1box-tv, prévia, conferir, promote, conferir no ar; cópia de antes = ar dpl_AH8P…) → Apple TV (instalar-na-appletv.sh) → registro PLANO-MIGRACAO-PRODUCAO.md.

## RETOMADA 1110-1213 (10/11 ~12h1x–12h2x)
Passe × conferido: commit 254447c9b presente; ar = dpl_AH8P (vercel inspect), layout no ar = HEAD (sha1 db0020f7). Feito: cérebro reempacotado (provar 98/98, commit 6773e2c0c); simulador -ponto-modo ultimas: botão ativo, tabela ÚLTIMAS, melhor em verde (foto sim-ultimas-p.png, scratchpad d528f9b3…); smoke:tv-app rc 0, arquitetura 70/0, ponto-ideal 79/0; prévia dpl_HwW8… 116/116; Apple TV 12:23. BARRADO: vercel promote (filtro do Claude Code) — comando entregue a ele.

## 10/11 ~14h–15h — 2 pedidos: (1) Ponto ideal fora de dia de pista abre sozinho nos dados mais recentes; (2) replay: dia 31 + «baixo» pulava ao rodapé
(1) FEITO, NÃO COMMITADO: peça única web/command-box/cerebro/ponto-recente.js (sessão gravada mais recente que dá conta, mais nova 1º, até 4; refaz a cada 10 min; erro tenta em 30 s); app: replay-do-app.js dias()/sessaoInteira(), entrada-cerebro.js portas pontoRecentePedir/pontoRecente, Cerebro.swift RespostaPontoRecente, ArquivoReplay.swift, ModeloTV.swift lerPontoVivoOuRecente (vivo com conta ganha; senão recente; selo «SESSÃO 31/10 · 13h35»), TelaPontoIdeal (origem ao pé do mapa, aviso na tela vazia), TelaVisoes. Web: mockup lerPontoRecente/htmlPontoIdeal (selo no título do mapa; laço pintar→pedir→pintar travou a aba no 1º ensaio, tirado). Catraca seção 14: 92/0 (controle da ordem reprova). Cérebro reempacotado 13f90f59 (provar 98/98), arquitetura 70/0. Web local conferida: abre em «SESSÃO 31/10 · 13h35» sem carro. ACHADO p/ ele: 13h35 só tem 1 volta (tela magra); 31/10 inteiro teria ~4 → perguntar se junta o último DIA.
(2) Reproduzido no simulador (UITest scratchpad d528f9b3…/teste-foco, DiaParaSessoesUITests; dia1/2/3.log): 31→«Fechar» ERRADO ×4, 27/28→sessão CERTO. Conserto escrito em TelaReplay.swift (descerParaSessoes + onMoveCommand nos dias sem dia clicável embaixo; backup scratchpad d528f9b3…/TelaReplay.swift.antes-31), NÃO PROVADO.
FALTA: copiar fontes p/ teste-foco e rodar DiaParaSessoesUITests (TEST_RUNNER_DIAS=31,28,27,31) → simulador sem replay -visao ponto (vê selo SESSÃO) → node smoke ponto-ideal + smoke:tv-app + arquitetura → commit → p1box (prévia nova; a dpl_HwW8 ficou velha) → Apple TV → registro.

## RETOMADA 1110-1432 (10/11)
Passe × conferido: git status confere (12 arquivos M + ponto-recente.js novo, nada commitado); seguir do passo 1 (provar conserto do dia 31 no simulador).
- 10/11 ~15h: (2) replay provado no simulador (31,28,27,31 CERTO, APROVADO). ACHADO app: abria em 11h19 (web 13h35) — pré-carregamento deixava a 13h35 «carregando» e buscarIndice devolvia na hora; conserto em replay-do-app.js (mesma promessa) + prova com nuvem de mentira e controle (94/0); simulador agora «SESSÃO 31/10 · 13h35». Prévia p1box dpl_4NRd 117/117 (de f472c25a1), promoção = ele com `!`; Apple TV instalada 15:01 (769591d9 = fonte). PEDIDO NOVO (via imac-82, ~14h55): camadas que ligam/desligam (5 melhores, 5 últimas, «a ideal»; sozinha/par/as três) — painel p1fast-ponto-ideal-camadas-1456 (o que é a ideal; Calor vira camada?). imac-15 gravou a «Curva inteira» (8e23ff01d) no mesmo trecho do mockup; camadas entram por cima.

## 10/11 ~15h15 — painel p1fast-ponto-ideal-camadas-1456 RESPONDIDO: 1 = C alterada (IDEAL TEÓRICO: melhor de cada pedaço, observando tempo de frenagem, velocidade no ponto de entrada, força G e velocidade de saída) · 2 = B (Calor vira a 4ª camada, combinável) · 3 = A (fora de dia de pista: juntar todas as sessões do último dia)
FEITO (EM ANDAMENTO, commit WIP; catraca seção 14 ainda no formato antigo → vai reprovar até ser refeita):
- cerebro-frenagem-custo.js: passagem ganha kmhEntrada, pisouKmh, freioS, picoG; teoricoDoTrecho (pisada = mais tarde entre as empatadas com a melhor; entrada = maior; freio = menor tempo; G = mais forte; curva = mais rápida; saída = maior; deltaS = ESTIMATIVA −(ganho curva + peso×ganho saída); voltas de origem); trecho.teorico, mapa.teorico, compromisso.teorico (caixa). Backup scratchpad d528f9b3…/cerebro-frenagem-custo.js.antes-teorico.
- cerebro-tv-visoes.js: juntarPaginasDoDia + pontoIdealDoDia (voltas renumeradas V1…Vn no dia, nNaSessao/sessaoDoDia, dia {sessoes, voltas, de}). Backup …/cerebro-tv-visoes.js.antes-dia.
- ponto-recente.js: procura por DIA (diasDoPontoRecente, MAX_DIAS 3, MAX_SESSOES 8 por dia), opção pacoteDoDia no lugar de criarCasa, rótulo «DIA 31/10 · 2 sessões» / «SESSÃO 31/10 · 13h35» (o rótulo JÁ traz o prefixo). Backup …/ponto-recente.js.antes-dia.
- Medido (scratchpad …/dia31.mjs): 31/10 = DIA · 2 sessões (11h19 + 13h35; 11h11 sem volta), 5 voltas, 4 válidas por curva; teórico ganha −0,25 s Junção, −0,11 Placar, −0,21 "S" (estimativa); 13h35 não tem freada medida.
PRÓXIMO: (1) catraca seção 14 refeita p/ o dia (pacoteDoDia, dia fictício mais antigo p/ provar «dia mais novo primeiro», controle) + seção nova do teórico (régua própria: cada peça = máx/mín das passagens, controle) — e a prova do pré-carregamento do app (appComPreCarga usa criarCasa → trocar por pacoteDoDia); (2) TV web mockup: lerPontoRecente usa pacoteDoDia (import cerebro-tv-visoes pontoIdealDoDia) e origem = RR.rotulo (sem 'SESSÃO '); camadas piCamadas {calor,cinco,ultimas,ideal} (botões toggle; Calor padrão) em piMapa/piGraficoA/piGraficoB/piCartao (cores: melhores creme, últimas azul #7DD3FC, ideal ouro #D4AF37 losango; tabela com linha IDEAL + bloco «ideal teórico» com volta de cada peça); manter as 2 linhas da imac-15 (data-pi-curva) ANTES do tratamento de [data-pi-modo]; (3) app: entrada-cerebro.js pacoteDoDia; ModeloTV.swift origem sem «SESSÃO »; TelaPontoIdeal.swift camadas + teórico; (4) empacotar cérebro, provar, simulador, smoke:tv-app, arquitetura, commit; (5) p1box prévia (levar curva-inteira-*.js — import estático da imac-15) + Apple TV. Prévia dpl_4NRd (de f472c25a1) segue pendente de promoção por ele com `!`.

## RETOMADA 1110-1514 (10/11)
Passe × conferido agora: HEAD = 1462e2103 (WIP) ✔; árvore limpa salvo o HTML do painel respondido ✔; território: nenhuma reserva de outra janela neste worktree ✔. Sigo do item 1 (catraca seção 14 + teórico).

## 10/11 ~16h — estado (janela «P1FAST - ponto ideal: dia, teórico e camadas»)
FEITO E PROVADO (commit 5822c92cf): TV web abre no último DIA (nuvem real: «DIA 31/10 · 2 sessões», conferido no controle após recarregar — o Chrome sem janela guardava o módulo velho); camadas Calor|5 melhores|5 últimas|Ideal teórico combináveis (sempre 1 das 3 de passagens ligada); ideal = losango ouro em A, B, mapa, linha IDEAL na tabela e peças com a volta de origem no lugar da nota do custo. Catraca: seção 14 refeita (dia, dia fictício 24/10, 2 controles + app determinístico com maxSessoes 1), 15 (teórico, régua própria + controle G) e 16 (camadas juntas + controle); 110 ok / 1 falha = só a checagem de texto do app (ponte/modelo), esperada até o app ficar pronto. Fotos: scratchpad bdb19d0b…/web-camadas-*.png.
NO MEIO (commit WIP a seguir): app — Cerebro.swift lê teorico (Trecho.teorico, Mapa.teorico, Compromisso.teorico); entrada-cerebro.js usa pacoteDoDia: pontoIdealDoDia; ModeloTV.swift selo pronto (origem: rotuloRecente); TelaPontoIdeal.swift com CamadasPonto (botões, mapa, A, B, tabela, peças). Cérebro empacotado (impressão 0449466c8ef88284; pontoIdealDoDia/teoricoDoTrecho presentes, controle ausente 0). AINDA NÃO COMPILADO.
PRÓXIMO: compilar o app (xcodebuild do p1fast-tv) e corrigir erros; atualizar na catraca as checagens de texto do app (seção 11 appModos, 13 appUlt, 14 última) para CamadasPonto; provar-cerebro + smoke:tv-app + smoke:arquitetura; simulador com `-ponto-modo calor,ideal`; commit; p1box prévia + Apple TV (passe 1110-1514 item 5).

## RETOMADA 1110-1532 (10/11)
Passe × conferido agora: HEAD 51704f11e (WIP app) e 5822c92cf (TV web) batem; status sujo só no painel html e cerebro-curva-inteira.js (de outra janela, não tocar). Território: nada desta obra listado. Sigo do item 1: compilar o app.
10/11 (retomada 1110-1532) — app COMPILADO: cópia limpa scratchpad 9ef3d16d…/copia (rsync ios/p1fast-tv + layout-ponto-ideal.json + bubi.jpg; xcodegen) → xcodebuild simulador 8867B2A6 BUILD SUCCEEDED de primeira (build1.log). Catraca: seções 11 (appModos) e 13 (appUlt) reescritas para CamadasPonto + nova appTeo (camada Ideal); 5 controles (todas as passagens, abrir em 5 melhores, tabela das melhores no modo últimas, desligar as 3 camadas, Ideal sempre ligado) reprovam → 114 ok, 0 falhas (backup scratchpad 9ef3d16d…/catraca.antes-app-camadas.mjs). provar-cerebro 98/98; smoke:tv-app rc 0 (todas as seções 0 falha); smoke:arquitetura 70/0. Simulador: -visao ponto -ponto-modo calor,ideal.
10/11 ~15h50 — commit e5bf753ec (app compilado + catraca 114/0). PRÉVIA p1box dpl_BhTbVz6EWLsPdQ8r5KT7gpj1rDe5 (git archive e5bf753ec, 119 arquivos = 117 + cerebro-curva-inteira.js + curva-inteira-tela.js) conferida 119/119 sha1, 2 controles reprovaram; NÃO promovida. No ar segue dpl_AH8P (inspect 15h4x); dpl_4NRd superada. Apple TV: instalar-na-appletv.sh rc 0, «instalado e aberto» 15:49 (Release de e5bf753ec).
CONFLITO DE DEFINIÇÃO (recado imac-82, conferido no histórico dela): Flávio 15h48 «mas vc está considerando o ponto ideal como o melhor ponto já passado pelo piloto. e não é isso. ponto ideal é um ponto teórico.»; 15h51 «o melhor que o piloto já fez está na aba 5 melhores.» → a camada Ideal (teoricoDoTrecho = melhor de cada pedaço real) fura a definição. PARADA. Painel p1fast-ponto-ideal-teorico-1551 (1: A = curva G×saída da ideia de 28/10 [memória CDAI project_p1fast_g_ideal_por_curva.md] × B = física da curva; 2: botão sai até a conta nova × fica). imac-15 avisada: Curva inteira chama de IDEAL a melhor passagem real.
15h5x — imac-15 trocou «ideal» por «MELHOR» na Curva inteira (commit c16aa437f, só arquivos dela). PENDENTE MEU: quando o painel p1fast-ponto-ideal-teorico-1551 for respondido, mandar à imac-15 o caminho da resposta + formato novo de P.trechos[].teorico (ela repassa esse campo no gráfico grande).
10/11 ~16h30 — PAINEL p1fast-ponto-ideal-teorico-1551 RESPONDIDO: 1 = A (ideal = topo da parábola saída × G lateral no miolo, mínimo 5 voltas), 2 = B (botão fica até a conta nova).
FEITO E PROVADO: cérebro gMioloDaCurva (Frenagem) + gIdealDoTrecho (custo), campo teorico removido (912f37e1b); TV web: B = linha tracejada «SAÍDA IDEAL x · G y», cartão G/saída/faixa/onde a última ficou ou «aprendendo: n de 5», tabela linha IDEAL (— / saída / G), mapa «◆ G x» ou «◆ n/5», nada no A (03004ce2d). Catraca ponto-ideal 116/0 (seção 15 régua própria do G + plantado + 3 controles; 16 refeita + controle). chrome-dev 5207: 31/10 = «aprendendo: 4 de 5» e «◆ 4/5» nas 7 curvas. cerebro-tv.js reempacotado (10443b3d335bdbd5); smoke:tv-app rc 0; arquitetura 70/0; frenagem-trecho 68/0.
PRÉVIA p1box dpl_kMqmceFG7sQR7QDMmMNsC1jS9fbm (git archive 03004ce2d) 119/119 sha1, 2 controles reprovaram — substitui dpl_BhTb (conta velha). No ar segue dpl_AH8P.
FALTA: APP SWIFT ainda lê t.teorico (some do pacote → Ideal mostra «sem volta válida»): Cerebro.swift struct GIdeal + gMiolo; TelaPontoIdeal.swift = mesmo desenho da web (A sem losango; B linha; mapa texto; cartão; tabela); catraca appTeo (seção 13) refeita p/ gIdeal + controle (hoje verde por cegueira: lê o texto velho); compilar (cópia limpa scratchpad + xcodegen + xcodebuild 8867B2A6), simulador -visao ponto -ponto-modo calor,ideal; instalar-na-appletv.sh. imac-15 avisada do formato novo; a catraca dela tem 2 falhas por causa do teorico (cópia limpa 65/2) + 3 do trabalho não gravado dela.

RETOMADA 1110-1620 (10/11 ~17h) — passe × conferido: commits 912f37e1b/03004ce2d/76172451d batem; app Swift ainda lia t.teorico (confirmado no grep). imac-15 já commitou 3889506ec (Curva inteira com repasse do gIdeal, catraca dela 80/0); ela diz que em 31/10 sozinha o gIdeal vem n = 3 de 5 (a TV web via chrome-dev mostrou 4 de 5 = dia inteiro, 2 sessões — conferir no simulador).
FEITO: Cerebro.swift struct GIdeal (21 campos) em Trecho.gIdeal; Teorico, Mapa.teorico e Compromisso.teorico saíram. TelaPontoIdeal.swift = desenho da web: nada no A; B linha tracejada «SAÍDA IDEAL x · G y» + losango na ponta, enquadramento kmhTopo ± 1; mapa sem losango, cartão «◆ G x» ou «◆ n/5» (apagado); cartão G no miolo/saída/faixa/V n G: onde (+ganho estim.) ou «aprendendo: n de 5…»/«ainda não formam um topo»; tabela IDEAL (— / saída / G). Backups: scratchpad 618be9b0…/Cerebro.antes-gideal.swift, TelaPontoIdeal.antes-gideal.swift, catraca-ponto-ideal.antes-swift.mjs.
CATRACA appTeo refeita: campos do GIdeal saem da FONTE (roda gIdealDoTrecho e exige cada chave no struct Swift) + desenho; 5 controles reprovam (kmhTopo falta, ganhoKmh falta, lê t.teorico, losango no A, linha do B sem exigir vale). ponto-ideal 122/0; smoke:tv-app rc 0; arquitetura 70/0.
10/11 ~17h1x — Flávio: «a cor tem de ser vermelha» → ideal teórico #FF5A4E (vermelho da casa; o salmão #FF8A7A segue = ruim) na web (PI_IDEAL + 2 CSS) e no app (PI.teorico); commit ca2091105; catraca 125/0 (+3: cor igual web×app, 2 controles). Prévia dpl_BP3W 119/119 (Curva inteira na versão de 03004ce2d). imac-15 avisada (linha dourada dela deve seguir). Apple TV: reinstalação na fila.
