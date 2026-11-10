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
