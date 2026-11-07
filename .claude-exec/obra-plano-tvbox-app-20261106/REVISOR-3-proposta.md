# REVISOR 3 — PROPOSTA + ANEXO + painel p1fast-tvbox-visoes-2307 (07/11 ~00h5x, só leitura)

Revisou as versões de _versoes/*-antes-revisor3-20261107-0037.* (ANTES da queixa dele sobre a linha de posição).
Placar: 4 ERROS, 12 AJUSTES. Rodou de novo e bate: ideal-sem-v4 (155,172 / 156,651 / 2,169 / 0,690 / S 0,818), 6 saídas de bench,
medir-3110(-b), linha-posicao, rodar.py/candidatos.py/ambar-perda.py, provar-cerebro 40/40, tempo/nuvem/posição 42/42, busca .swift
(0, controle 4), 07 §1 (137/127/6/4), 08 §2 (4 a 8, mais comum 7), memória linha 22 (~13/11), jsonl:2914, cloud-bridge do ramo
relogio-gps. Bench sem JIT hoje com o pacote de 07/11: 8,4 s na v4 (3,5 s na v1), dentro de 5% dos 8,8 s de 06/11. JSON válido.

## ERROS
1. PROPOSTA (linha «TV do navegador»: «as contas deles já vão no cérebro que o app empacota»), ANEXO cabeçalho («só o cérebro que
   ele empacota ganhou as contas novas») e ANEXO 1c: FALSO. ios/p1fast-tv/Resources/cerebro-tv.js (07/11 00:16, impressão
   997f6698c87b092e) tem 0 ocorrências de blocoPosicao, tempoG, nuvemG, anteriores, montarQuadro, faseG; controle medirFrenagem 2,
   serieDistancia 3. git diff debebbb08 HEAD -- cerebro-tv.js = só impressão + 3 constantes NUVEM_G_* sem uso. Causa: esbuild só
   leva o que entrada-cerebro.js alcança (cerebro-freadas.js:28 importa só recorte, medirFrenagem, serieDistancia, ANTES_DA_ENTRADA_M;
   P1TV.quadro() em entrada-cerebro.js:55-73 não chama blocos.pacote). A 42/42 roda contra web/ (tests/…posicao.mjs:16); a 40/40 não
   testa bloco. Certo: falta abrir a porta do app, reempacotar e desenhar. Origem do engano: FICHA, «CORREÇÃO… o app EMPACOTA os blocos».
2. ANEXO 1b «bolinha de 13 px (o tamanho da bolinha do carro no mapa)»: desatualizado. Com o mapa 1,34×, o carro no mapa (live-core
   r=12, mockup:3588) mede 26,7 px na tela 1920 = 17,8 px do quadro 1280; bolinha 13 px (mockup:8557). Script do revisor:
   scratchpad ed558f5a…/medir-bolinhas.cjs (sessão antiga).
3. ANEXO §3 erro 10 «5 m em cerebro-tv-blocos-gps.js:231»: hoje está em :343 (`if (cedo > 5)`); :231 era no debebbb08.
4. ANEXO §5 linha Freia/acelera/alivia «o verde-água que o avaliador dava ao acelerador»: fura acelerador ≠ aceleração; o avaliador
   deu verde-água à fase «Acelera» do G (08-avaliador-visual.md:126).

## AJUSTES
1. PROPOSTA «Fonte a consertar» «a volta do box fora da referência» lê-se ao contrário (o erro é ela estar DENTRO).
2. «Acelerador de JavaScript» (PROPOSTA) e «Com/Sem acelerador» (ANEXO §4) confundem com o pedal → «JIT (compilador rápido)».
3. ANEXO §5 «Mantida a regra uma família de cor por tela»: a VOLTA do app terá resultado no mapa + G na linha + cores das anteriores
   na faixa → é EXCEÇÃO pedida por ele, não regra mantida.
4. ANEXO §5 «(duas linhas abaixo)»: são cinco.
5. ANEXO 1b «pontas 5 m de cada lado do meio (:82)»: comentário de :82 diz «da linha da melhor volta»; citar :473-476 e mockup:9002.
6. ANEXO 1b «diferenças de 1 m ou mais»: leque p95 2,43, máx 3,80 → dizer que 1 m é a mediana.
7. Fantasma «creme vazado»: miolo 30%, borda 90% (mockup:8561); 17,9 e 26,5/31,6/23,4 são da cor cheia.
8. Painel P4 A e P5 C «porta de leitura do plano ainda não existe / STINT sem plano»: a TV do navegador já lê o plano
   (mockup:9074-9084, treino-stint.js lerUltimoPlanoStint) → escrever «no app».
9. Painel P1 E e ANEXO §9 FREADA «precisa da porta só de leitura»: o estudo do dia sai da memória do app (06:202, ANEXO §2); a
   porta só para estudo de outro dia (P5 C).
10. Painel P6 não explica em palavra simples o «recibo do atraso» (a TV devolve, a cada 10 s, quanto o dado demorou do carro até ela).
11. Painel P8 A «como a telemetria de equipe costuma mostrar o freio»: sem fonte.
12. ANEXO 1b «o porquê, medido em 31/10, em :34-41»: origem é comentário de código; scripts explorar2/3.mjs ficaram em scratchpad.

Itens do revisor 2 ainda abertos: só o 6, em parte (AJUSTE 3).
Não verificado: 784 grupos (07 §4); 1,34× (não rodou medir-pista); pixels da foto (08 §6.1); 154,942/154,124 s; tvOS (Menu, Daily,
JIT) na doc da Apple; ~1,1 GB/h (PLANO.md:2496); páginas/painel não renderizados; CONTRATO_DADOS do ramo relogio-gps não aberto.
