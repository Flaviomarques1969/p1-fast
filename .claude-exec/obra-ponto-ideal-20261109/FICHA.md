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
