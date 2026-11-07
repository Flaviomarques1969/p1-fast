# Revisor independente 1 — PROPOSTA-app-tvbox.html + ANEXO-app-tvbox.html (terminou 06/11 23h00, antes do /clear)
Agente general-purpose, só leitura. Placar dele: ≈119 itens conferidos, 28 problemas (4 ERROS: 5, 16, 17, 18; 2 SEM ORIGEM: 8, 13;
22 imprecisões/omissões/estrutura). NENHUM NÚMERO MEDIDO ERRADO; erros de interpretação/atribuição.
Refez e bateu: ideal-sem-v4 (155,172/156,651; 2,169/0,690; S 0,818), contas de cor (rodar/candidatos/ambar-perda), pixels da foto
(sips → bmp + amostrar.py: 12/10/13 · 0/53/180 · 0/57/186 · 1/25/115), todas as saídas conferente/*.txt e medir-3110*, 784 grupos
de pancada (recontou), fim da gravação (abaixo de 5 km/h 6,6 s após a linha; gravação acaba 10,7 s depois), placar do 07
(117+10+6+4=137), memória ~13/11, código citado, 27 visões (01:6 02:6 03:5 04:6 05:4; nomes 22 ou 23), sem "tu".

## A CORRIGIR (P = PROPOSTA, A = ANEXO)
1. P frase: "a referência 'melhor' usa a volta do box" → a volta do box conta como válida e a MELHOR PASSAGEM por curva e a IDEAL
   saem dela; a melhor VOLTA e a ref. das freadas seguem na V3 (07 #7, medir-3110-b.saida.txt:7-8).
2. P frase: "fechou o desenho… com o estado do carro escolhendo a tela" → "propôs" (troca automática é decisão dele, 06 §6 p.2).
3. P frase: "deve deixar a TV parada" → pôr "(estimativa; no Mac sem acelerador, 3,4 a 8,8 s)".
4. P cartão 1: explicar "tempo escondido" (= melhor volta − ideal pelos melhores trechos; número proposto pelo 02, não existe em
   tela hoje); "dos 1,48 s de diferença, 0,82 s vêm só da curva S"; "sem freada detectada" no lugar de "sem frear".
5. P cartão 2: "é como o código roda dentro de um app da Apple TV" → "melhor aproximação no Mac; nenhum documento da Apple confirma"
   (07 #80 = NÃO VERIFICÁVEL).
6. P cartão 3: "a TV do box apaga toda semana" → "o app para de abrir a cada 7 dias, até alguém reinstalar pelo Mac".
7. P e A: pancadas repetidas = causa PROVÁVEL (07 §3 item 1), não "lida"/certa.
8. P: "execução nota 7" → "as visões propostas levaram de 4 a 8, a maioria 7" (08 §2 dá nota por visão, sobre 01–05).
9. P: fantasma "até ~0,7 s de diferença (estimativa)"; azul = "na foto o fundo saiu azul, causa ainda não provada" (TV do box pode ser outra, 08:290).
10. P: o 07 conferiu só 01–05 e o briefing; 06 e 08 não passaram pelo conferente (só números do 06 e contas de cor refeitos na síntese).
11. P: "10 erros" → "11 erros de fonte (10 do crítico + 1 do conferente)".
12. P "Depende de você": incluir "porta só de leitura para plano e gravações" (06 §6 p.4).
13. P "tudo no painel"/"painel ao lado": o painel tem de EXISTIR antes de abrir a página.
14. P estrutura: "O caminho" tem 6 frases (padrão: até 3 curtas); veredito ~65 palavras → cortar.
15. P e A: falta a LINHA DE POSIÇÃO NA PISTA (ordem dele 22h49, FICHA.md); as cores pedidas por ele (vermelha freando, azul acelerando)
    chocam com A §5 (acelera verde-água; "nada azul em área grande") e com "vermelho só crítico" (licoes-globais:327-329).
16. A:93 "a Apple não deixa o acelerador ligar ali" → indício de fórum, sem documento oficial; só o aparelho confirma.
17. A:74 tirar "conferida pelo 07".
18. A:63 "a tela deduz o estado comparando quadros (ModeloTV.swift:56)" → ERRADO: a linha 56 só refaz as freadas quando muda o nº de
    voltas; hoje não há troca automática (2 abas fixas, App/P1FastTVApp.swift:14-17).
19. A:78 ideal → "5 números circulam: 155,172 (cérebro, trechos), 157,263 (cérebro, setores), 154,942 e 154,124 (fichas de outro ramo),
    156,651 (conta do crítico sem a V4)".
20. A:115 âmbar: "fica pela regra de 09/07; separa melhor do ganhou (27,2 × 23,6), mas quase some ao lado do carro e do ouro (3,8 e
    3,2), por isso a forma é obrigatória".
21. A:116 freio vermelho fura "vermelho só crítico" (06:31) → declarar o conflito; "só FREADA e CURVA" → "só FREADA".
22. A:142 o argumento dos 18% do rastro é da sessão inteira; o forte é: o azul foi medido no FUNDO, onde não há rastro.
23. A:123 e 140-141: ressalva "a foto parece numa sala; a TV do box pode ser outra" (o 1 pt = 0,71 px depende disso).
24. A:102 memória 17,7 MB = heapUsed do processo, inclui o contexto (07 #118).
25. A:49 "aprovado pelo avaliador" → "aprovado com correções".
26. A:152 "~1,3 vez por segundo" e A:87 "sairia por acaso" → pôr "estimativa".
27. A:56 CARRO rastro 1,5 s: o cérebro tem RASTRO_G_S = 3 (cerebro-gps-tv.js:70) → é mudança, não "pronto".
28. A:141 amostrar.py lê BMP: anotar "sips -s format bmp" antes.
Nota: p99, gVert, giroZ sem explicação no anexo (aceitável).
Scripts do revisor (scratchpad da sessão cb8de9c1, somem): pancadas.mjs, fim.mjs, foto/foto.bmp.
