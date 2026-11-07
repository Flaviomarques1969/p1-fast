# Mapa da força G — 4 voltas do Bruno (manhã 31/10) — janela «P1FAST - mapa força G Bruno», 04/11/2026
Pedido: "mapa do uso da força G nas quatro voltas que o Bruno deu na semana passada; você já tem o mapa (círculo de G
dos gráficos de 31/10), quero dinâmico e melhor, vinculando com eficiência e possibilidade de ganho na pilotagem".

## FEITO (provado)
- code/extrair.py → pontos.json: sessão 11h19 (fonte = ../voltas-bubi-20261031/fonte), relógio do GPS (iTOW), metro
  projetado no traçado da V3. Tempos GPS × cérebro: 162,600/162,586 · 158,640/158,672 · 157,320/157,341 · V4 box.
- code/analisar.py → analise.json: envelope p98 por direção, fases, 7 curvas (janela, perda, freada, sem carga, lateral,
  vmin, saída), resumo por volta, estimativa freio 0,7 G. Números-chave: V3 freio médio 0,45 G · lateral sust. 1,05 G ·
  sem carga 9,3 s (V1 14,3) · ganho medido 0,477 s · estimativa freio 0,77 s.
- code/mapa-g.tpl.html + code/montar_pagina.py → mapa-g-bruno-20261104.html (625 KB). Teste Chrome sem janela
  (scratchpad testar.mjs): console limpo, 390 px sem rolagem lateral, zoom/tocar/camadas ok; caixas da leitura corrigidas.

## FALTA
1. Revisor independente (Agent general-purpose, não fork, só leitura): conferir cada número/afirmação da página
   contra analise.json/pontos.json e a regra dos scripts. Corrigir o que achar.
2. Abrir com ~/.claude/abrir-sem-foco.sh file:///Users/imac/Projetos/P1%20Fast/.claude-exec/mapa-g-bruno-20261104/mapa-g-bruno-20261104.html
   e colocar o link no chat; fecho "nada a migrar" (página local).

## RETOMADA 1104-2004 (04/11, depois do /clear)
Passe × conferido: página, analise.json, pontos.json e code/*.py existem com os horários do passe (19:54–20:03); nada
mudou depois. Sigo do item 1 do FALTA (revisor).
- 04/11 ~20h20 REVISOR (general-purpose, só leitura) terminou: 1 ERRADO (Placar na frase da V4), 3 ENGANOSOS (0,48 "levar a V4
  para as 7"; "Mais 0,77"; pico cru 0,91 G), 6 MENORES. Tudo corrigido no tpl (backup code/mapa-g.tpl.html.bak-antes-revisor):
  pico → contorno 0,75 G (D.freioEnv), 0,77 "não se soma", 4 m por ponto, 98% "com 0,3 G ou mais", área âmbar = hipótese,
  "freia leve", veredito sem causa direta, sem "injeção"/"no box", RITMO4 4560→4350, nota da coluna freando+virando.
  Reteste Chrome sem janela: 8 textos errados sumiram, 6 novos aparecem, console limpo, 390 px sem rolagem lateral.
