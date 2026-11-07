# REVISOR-5 — PROPOSTA + ANEXO + painel (Agent general-purpose, só leitura) · chegou 07/11 ~02h3x, depois do ponto de parada 1107-0227
Revisou os textos DEPOIS do aplicar-revisor4.py. Temporários dele: scratchpad/rev5.dAsu/ (nada escrito na worktree).

Placar: 2 ERROS, 6 AJUSTES. Os 4 ERROS e 8 AJUSTES do REVISOR-4 resolvidos, menos o AJUSTE 2 na PROPOSTA (AJUSTE 2 abaixo).
ERRO 1 do REVISOR-4 bem resolvido: a linha do cockpit (_design-reference/PISTA-OFICIAL-brasilia.txt = PONTOS_DESENHO) é a linha de 17/05
do _history só girada/esticada (ajuste afim, sobra 0,00 u) → «aquela é a do cockpit» com 1,65 / 8,9 u está certo.

## ERROS
1. 70,4 s e 2,4 s em relógios diferentes. PROPOSTA rodapé («2,4 s depois de abrir a tela, contra 70,4 s antes»), ANEXO 1b e a linha
   «Ao vivo, TV recém-aberta». Fonte: espera-bolinha-antes.saida.txt:3 «início 01:57:35 (aba carregada 01:57:14)» — o roteiro antigo conta
   do início da medição (21 s depois da carga); depois.saida.txt conta da carga (bolinhaDesdeACargaS 2.4). Mesma base: antes ≈ 91 s desde a
   carga (estimativa 21 + 70,4). Texto certo: «numa aba recém-aberta, a bolinha já estava na tela 2,4 s depois da carga; antes do conserto,
   ficava ~91 s em «aguardando» (estimativa: a medição começou 21 s depois de a aba abrir e esperou mais 70,4 s)»; no ANEXO «~91 s desde a
   carga (70,4 s medidos, a partir de 21 s depois da carga)».
2. ANEXO item 4b: «o agrupamento em cerebro-gps-tv.js:106-121, chamado em :535» → hoje a chamada lugaresRepetidos(pancadas) está em :552
   (o conserto pontoAgora somou 17 linhas). Texto certo: «chamado em :552».

## AJUSTES
1. ANEXO 1b frase quebrada: «…até 8,9 unidades (≈14 m) (comparar-track-x-1705.saida.txt) e as pontas são as bordas…» → fechar com ponto e
   «As pontas da pílula são as bordas do asfalto do desenho (traço de 22 unidades, meia largura 11, …)».
2. PROPOSTA rodapé ainda diz «sem nuvem e sem a Apple TV» → «…sem a Apple TV; as medições ao vivo de 07/11 passaram pelo canal de TESTE
   da nuvem, nenhuma pelo de produção».
3. «assim que a tela abre» (PROPOSTA e painel contexto) promete mais que o código: só com o 1º ponto do carro e a até 15 u da linha
   (cerebro-tv-blocos-gps.js:484-488); no box mostra «fora da pista do mapa (box ou saída)». Texto: «a bolinha aparece assim que a tela recebe
   o carro na pista, sem esperar a chegada».
4. A «2ª aba» não tem arquivo de origem (só FICHA.md:545-547, 7,8 s) e o 2,4 s é teto (jaEstavaNa1aLeitura true, medição começou em 2,3 s).
   Texto: «bolinha já na tela na 1ª leitura (em até 2,4 s); numa 2ª aba, em endereço novo, também na 1ª leitura (em até 7,8 s; anotado em
   FICHA.md, sem arquivo de saída)» — ou gravar a saída dessa 2ª medição.
5. Carro × fantasma «~0,5 m gravação × ~0,9–1,0 m ao vivo» vem do TIPO de volta, não de ser ao vivo: o fantasma v1 da 6min foi medido
   durante a v2 (entrada no box); a 6min-b pegou saída do box; na gravação a volta 4 (box) dá 0,046 → 2,3% ≈ 0,8 m (olhar-posicao.saida.txt);
   0,5 m é metade do leque 1,07 m. Texto: «~0,5 m nas voltas normais da gravação (2 e 3); ~0,8 a 1,0 m nas voltas de entrada e saída do box,
   na gravação e ao vivo (estimativa); as duas até o tamanho do leque entre as voltas válidas (1,07 m)».
6. «medido ao vivo: 5,0 por segundo» — o 5,0 é de 30 s na pista (medir-pos-aovivo.saida.txt); as de 6 min dão 4,0 e 3,9 (mud/360 inclui
   39–44 s no box). Texto: «5,0 por segundo em 30 s na pista; 4,0 e 3,9 nas medições de 6 min, que incluem o tempo no box».

## Rodei e bate (resumo)
72/72 saída 0; contraprovas 63/72 · 61/72 · ambos antigos 61/72 · antes-pista-do-mapa quebra (TypeError ladoNaPista) — saída 1; prova de 57
itens: 57/57, 54/57, 56/57 («reprova 3 e 1» bate; com a de 72 dariam 60/72 e 62/72); comparar-track 1,65/6,49/8,90, controle 2,77;
linhas blocos :34-41 :85 :88 :90 :93 :369 :534 · gps :65 :66 :70 :76 :79-80 :106-121 :209 :379-381 · mockup :9022 :9025 :8572; espera
70,4 s/349/2,4 s/1ª leitura/voltaAtual null/versaoNova; 6min 23,2 m (14,6 u), 2,45%, 24,2%, −0,03 a −0,58 s; 6min-b 2,76/2,70%,
21,8/22,7%, 1108 (44,3 s), 364, 86; asfalto v1 e diferença máx 2 u, escala ÷ 3354,6; olhar-posicao 0,030/0,027, p90 0,088/0,082; P2 do
painel (TelaTV.swift:89, Cerebro.swift:23, cerebro-gps-tv.js:473-474; freadas :103-104); pacote do app 0 nas buscas, medirFrenagem 2,
pontoAgora 14; .swift 0 / freadas 4; canal de teste pid 51814; foto 00:30; JSON válido; HTML sem tag fora de ordem.
## Não conferi
17,8 px do carro e anel verde × texto (não abriu a página); «5 pacotes × 5 pontos» (não abriu a ponte); onde estava o carro quando a aba
de antes abriu; a 2ª aba (7,8 s) só na FICHA; cores/contraste (sem mudança); smoke:tv-app (npm ci proibido a ele).
