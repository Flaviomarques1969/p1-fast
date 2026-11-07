# Laudo do revisor independente — item 4 (acelerar × rolar + zero do box guardado), 06/11/2026

VEREDITO: APROVADO COM RESSALVAS

A parte A (cor do rastro) está certa e bem provada: nenhum consumidor copia o rastro antes do acerto, a freada não muda e os
números batem na fonte. A parte B (zero guardado) funciona na tarde de 31/10, mas confia no arquivo sem conferir o aparelho
nem o relógio, e a catraca não prova que a tela chama a carga do zero. Nenhum achado de gravidade alta.

Revisado: branch `claude/acelerar-rolar-20261106`, `8346198e4..019706113` (9 arquivos), numa cópia minha (`git worktree add
--detach` de 019706113 e de 8346198e4 no scratchpad, node_modules emprestado; as duas já removidas). Nada do projeto foi
alterado. Scripts do revisor (para reproduzir): `/private/tmp/claude-501/-Users-imac-Projetos-P1-Fast/87ed13de-c392-43e8-9a8b-f2fa1ef6ffa3/scratchpad/scripts/`
(`zero.py`, `cai.mjs`, `flip.mjs`, `regua-centrada.mjs`).

## Achados

### 1. Zero herdado não é conferido contra o aparelho — gravidade MÉDIA — bug de desenho do sistema
- Onde: `windows/cockpit/P1Fast.Cockpit.Domain/AceleracaoCarro.cs:129-144` (Herdar; `Plausivel` = só |v| ≤ 2 G por eixo);
  `P1Fast.Cockpit.UI/MainWindow.ZeroDoBox.cs:35`; caixa que deixa aprender `PistaBrasilia.cs:23` (−16,1…−15,4 / −48,3…−47,6,
  ≈ 78 × 75 km = o DF inteiro).
- O problema: qualquer parada de 1 s com fix 3D e precisão < 50 m em qualquer lugar do DF, com o programa ao vivo, guarda um zero
  (bancada, aparelho na mesa carregando, carro na carreta/rampa, aparelho remontado). Até 12 h depois esse zero é herdado com
  `zeroOk=true` desde o 1º ponto. Nada o compara com o que o aparelho lê. O canal não leva `zeroHerdado` (`MainWindow.Live.cs:612-640`,
  dicionário do canal), então a TV não tem como saber.
- Prova (conta com valores medidos na fonte, não execução): o aparelho montado lê gx −0,504 parado (fonte 11h19, 11:33:35;
  `zero.py`) e −0,453 no 1º ponto da tarde a 130,8 km/h. Um zero de mesa (gx ≈ 0) passa no `Plausivel`. Com ele, o gLong em velocidade
  constante fica ≈ −0,45…−0,50 G, abaixo de −0,10. Resultado: rastro inteiro «freio» na TV. A mesma conta também entra no cockpit
  do piloto: `TrechoDetector.cs:190` usa `peloG` quando `ZeroOk`. Isso vale até a 1ª parada válida (em 31/10 à tarde: 10.722 pontos,
  ~7 min). Antes do item, o erro só vivia na execução em que nasceu. Agora ele atravessa para a próxima saída.
- Caminho sugerido (decisão da dona): antes de confiar no herdado, compará-lo com o aparelho. Opções: (a) na 1ª leitura parada,
  mesmo sem posição boa, se a média crua fugir mais de ~0,05 G do herdado, descarta a herança (não aprende, só rejeita);
  (b) guardar a direção da gravidade e conferir |(X,Y,Z)| e o ângulo; (c) levar `zeroHerdado` no canal para a TV poder marcar.

### 2. A idade do zero depende do relógio do Windows, que pula entre boots — MÉDIA — bug de desenho do sistema
- Onde: `MainWindow.ZeroDoBox.cs:26` (`AgoraNotebookMs = UtcNow`), `:35` (Herdar) e `:47` (Salvar). Teste
  `GpsZeroDoBoxItem4Tests.cs:61` (Z4) só cobre um atraso CONSTANTE nas duas pontas.
- A premissa «erra igual nas duas pontas» não vale para o relógio medido. Pelo PLANO (linhas 394 e 1309), o relógio estava 5 d 4 h
  atrás às 17:46 de 05/11 e certo de novo às 19:43 do mesmo dia: ele muda entre boots.
- Prova (construção): zero salvo com o relógio certo e programa reaberto num boot com o relógio 5 d 4 h atrás → idade = E − 5 d 4 h
  (E = tempo real decorrido). Herda quando E ∈ [5 d 3 h 50 min; 5 d 16 h], ou seja, um zero de ~5 dias passa como «≤ 12 h».
  No sentido contrário (salvo com o relógio errado, aberto com o certo) a idade fica absurda e não herda: o lado seguro funciona.
- Agravante do achado 1 (aparelho remontado entre dias). A janela já tem o relógio do GPS do item 3 (`MainWindow.Live.cs:44`,
  `RelogioGps`, com `TemDiferenca`). Sugestão: carimbar o arquivo com a hora do GPS e validar a idade no 1º fix com hora do GPS,
  antes do 1º Converter. Outra saída: deixar a conferência do achado 1 cobrir isso.

### 3. Nada prova que a tela CHAMA a carga do zero — MÉDIA — régua cega
- Onde: `MainWindow.Live.cs:118` (`CarregarZeroDoBox();`); catraca `provas-item-4.sh`, seções 3, 4 e 8.
- Prova (mutação na minha cópia): troquei a linha 118 por um comentário. `git grep -E "\.ZeroFechado *\+="` continua achando o `+=`
  em `MainWindow.ZeroDoBox.cs:36` (seção 3 verde). A chave `zeroHerdado` continua no diff (seção 4 verde). `node
  tests/node-smoke-gps-tv.mjs` deu 117 ok / 0 fail. A compilação da tela (seção 8) deve continuar verde, porque método privado sem
  uso não gera aviso no C#, mas não rodei. Ou seja: a tela pode nunca herdar nem guardar o zero e a catraca segue 61/0.
- O mesmo vale para `GuardarZeroDoBox`, ordem e lock (`MainWindow.ZeroDoBox.cs:43-57`): só compila, nenhum teste.
- Sugestão: um teste de fonte no molde dos «Cockpit: …» que já existem em `tests/node-smoke-gps-tv.mjs`. Ele confere três coisas:
  que `IniciarLive` chama `CarregarZeroDoBox()` antes de `_raceBox.Start`, que `CarregarZeroDoBox` chama `Acel.Herdar` e
  assina `ZeroFechado`, e que `GuardarZeroDoBox` chama `Salvar`. Na catraca entra uma mutação que apaga a chamada e TEM de reprovar.

### 4. A prova real A não prova o acerto pela janela centrada — BAIXA/MÉDIA — régua cega
- Onde: `item4-prova-real-fase.mjs` (versão de 04:49:46). O acerto mora em `cerebro-gps-tv.js:363-367`.
- Prova: com a mutação M3 (linha 366 trocada por `/* sem acerto */`), a prova real A com as 3 gravações deu **RESULTADO: APROVADO,
  rc 0**: 11h11 com 428/461 = 92,8% e 11h19 com 2118/2183 = 97,0%, as duas acima de 90%. Só o teste sintético (gps-tv, 116/1) pega a
  M3. A escolha da F2 (janela centrada porque a de trás atrasa a troca) não é medida em dado real.
- Régua candidata, testada por mim (`regua-centrada.mjs`): na faixa do meio do G, contar os pontos finais «acel» com a derivada
  centrada ±0,5 s (feita direto dos pontos da gravação) ≤ −1,05 km/h/s e os «embalo» com > −0,95.
  REF: 0 e 0 na 11h11 (732 pts na faixa) e 0 e 0 na 11h19 (2.814). M3: 30 e 54 na 11h11, 105 e 98 na 11h19 → reprova.

### 5. Pontos «embalo→acel» com a velocidade caindo não são julgados — BAIXA — régua (informativo)
- Na saída da prova A (`trocas`): `embalo>acel:cai` = 79 na 11h11 e 133 na 11h19 (régua da F1: ±6 leituras, < −0,01 G). Nenhum
  critério reprova esses pontos. Medido com `cai.mjs`: dos pontos com queda > 0,35 km/h/s em ±0,24 s, só 11 (11h11) e 23 (11h19)
  caem mais de 1 km/h/s na janela de ±1 s. O resto é ruído de janela curta. Isso bate com o corte −1 km/h/s escolhido na F2. A régua
  do achado 4 cobre o caso com a janela da própria regra.

### 6. A ponta do rastro na TV muda de cor 0,5 s depois — BAIXA — comportamento de desenho, declarar ao Flávio
- A TV redesenha o rastro a cada quadro a partir das referências vivas (`_design-reference/mockup-command-box-vista-piloto.html:9070`),
  então mostra o acerto. Medido com `flip.mjs`: nascem com uma cor e terminam com outra 88/1.177 = 7,5% dos pontos (11h11) e
  208/5.746 = 3,6% (11h19), entre embalo e acel nos dois sentidos. Na tela, isso é a ponta do rastro piscando uma vez. Não é bug.

### 7. Pequenos do arquivo do zero — BAIXA — sistema
- `ZeroDoBoxStore.cs:45`: JSON válido sem X/Y (ex.: `{"TNotebookMs":1793…}`) vira X=Y=0, que passa no `Plausivel` e é herdado. Escrita
  atômica impede meio arquivo, então só acontece com arquivo editado ou de outra origem. Z5 e Z12 não cobrem.
- `MainWindow.ZeroDoBox.cs:52`: com o relógio voltando no meio da execução (NTP acertando um relógio adiantado), `agora <
  _zeroDoBoxUltimoMs` impede salvar os zeros seguintes nesta execução. O lado é seguro: o arquivo fica «no futuro» e não herda. Sem teste.

### 8. Rodada 1 da catraca feita antes da edição das 04:49:46 — BAIXA — régua, já triada pela dona
- A rodada 1 (61 ok / 0 falha) contou a tarde (0 ponto de cor) como gravação aprovada, e o placar da M-PACOTE saiu «()». A dona já
  triou os dois (PLANO, 04h50).
- Reproduzi: a M-PACOTE reprova pelo motivo certo (`FAIL pacote da função em dia com as fontes … cerebro-gps-tv.js`, 121/122). A prova A
  nova imprime «2 gravação(ões) com dado de 3». Falta a rodada 2 para o placar valer para a catraca atual.

### Fora do escopo (anterior ao item, só registro)
- `cerebro-gps-tv.js:429`: as pancadas usam `gVert` sem olhar `zeroOk`. Sem zero, gVert = gz − 1,0 nominal = −1,921 no 1º ponto da
  tarde (fonte), porque este aparelho lê gz ≈ −0,86 parado. A herança com Z conserta isso desde o 1º ponto. Herança com Z nulo mantém
  o nominal.

## Verificado sem achado
- **Consumidores do rastro (pergunta 1):**
  - TV do box: redesenha a cada quadro e mostra a última volta em branco, sem cor.
  - Página da volta: `montarPaginaVolta` monta depois da gravação inteira.
  - Nuvem: `voltaEnxuta` não leva rastro. O pacote foi regerado na minha cópia e saiu idêntico.
  - Replay: alimenta o mesmo cérebro; o índice usa só voltas e trechos.
  - Blocos e recibo-tv: não leem fase nem rastro.
  - Cópia da Apple TV (worktree tv-box-aovivo): só leitura; manda `[x,y,kmh]` e pinta por km/h.
  - Ninguém copia, publica, serializa ou carimba o rastro antes do acerto. Os testes copiam de propósito.
- **Freada (pergunta 2):**
  - Pelo código: `faseDe` dá freio só com gLong ≤ −0,10 (`:113`); o acerto só entra na faixa do meio (`:472`) e nunca devolve freio.
  - Em dado real: freioDif 0 (231 pontos na 11h11, 861 na 11h19).
  - Virada da volta, buraco (0,9–1,5×), km/h ausente e início: conferidos no código e nos testes.
  - Troca de relógio no meio (tWall pula): a derivada vira nula e o ponto fica com a cor provisória.
- **`zeroHerdado` no .jsonl (pergunta 4):**
  - O enviador repassa a linha crua; `SessaoReplay.cs:126-128` lê com JsonDocument; `pontosDaGravacao` pega só as chaves dele.
  - Nenhuma restrição em `sessao_dumps` nas migrations; o canal não leva a chave.
  - `zero-do-box.json` na pasta das sessões não casa com nenhum leitor (`*.jsonl`, `*.meta.json`, `pista-*.json`).
  - Tamanho: estimativa de +20 bytes por linha (≈ +3%).
- **Arquivo do zero:** escrita atômica (.tmp + flush + Move por cima); leitura tolerante; gravação concorrente com FileShare.None + catch,
  e o .cmd barra 2ª cópia do programa. O replay usa filtro próprio (`SessaoReplay.cs:136`), não o da janela.

## Números conferidos (fonte = `.claude-exec/voltas-bubi-20261031/fonte/`, cópia minha de 019706113 × 8346198e4)
| Número do PLANO | Resultado | Origem |
|---|---|---|
| 11h11: 99,6% do «embalo subindo» vira acel | BATE: 459/461 | `node item4-prova-real-fase.mjs x b <3 gravações>` |
| 11h19: 99,2% | BATE: 2165/2183 | idem |
| freio idêntico | BATE: dif 0 (231 / 861) | idem |
| tarde gravada 237/10959 (2,2%) | BATE | `zero.py` direto na fonte |
| 1º ponto 13:35:20, 130,8 km/h, numSV 5; 1º zero 13:42:29 | BATE | `zero.py` |
| zero guardado gx −0,5037 / gy 0,0614 / gz −0,8640 às 11:33:35 | BATE (gx − gLong = −0,504 / 0,061 / −0,864) | `zero.py` |
| \|dgx\| 0,0127 \|dgy\| 0,0115 \|dgz\| 0,0090 | BATE dentro do arredondamento: 0,0123 / 0,0114 / 0,0090 (o gLong gravado tem 3 casas) | `zero.py` |
| tarde com herdado 10959/10959 | NÃO RODEI o C#. Coerente: 10.959 linhas gps, todas com gx | rodada 1 da catraca + `zero.py` |
| Domain 782 testes | BATE: contagem estática REF 672 Fact + 110 InlineData = 782; BASE 765; +17 = 10 Fact + 7 InlineData de GpsZeroDoBoxItem4Tests | grep nas duas cópias; rodada 1 (trx 782/0) |
| catraca 61 ok / 0 falha | BATE: 61 linhas «ok», 0 «FALHA» | `provas-item-4-rodada1-20261106.txt` |
| «nada mais muda» 11 ok | BATE: 11 ok / 0 falha, controle vê 2.390 pontos | `node item4-prova-real-igual.mjs x b <3>` |
| smokes | gps-tv 117/0 · volta-sozinha 122/122 · pagina-volta 44/0 · tv-replay 53/0 · arquitetura 45/0 · tv-blocos-gps 26/0 · tv-faixa-volta 37/0 · hora-do-gps 43/43; schema-parity e tv-video reprovam igual na BASE (herdadas) | node na minha cópia |
| M3 reprova o teste | BATE: 116/1 (`o MESMO ponto vira embalo`) | mutação na minha cópia |

## O que não deu para verificar
- Não rodei nada em C#/dotnet: Domain, prova real C (15/0), mutações M6–M10, compilação da tela e a compilação com a mutação do achado 3.
  Usei a rodada 1 e a contagem estática.
- Comportamento real no Windows: atomicidade do Move no NTFS, threads e o padrão do relógio entre boots (só pela medição do PLANO).
- Efeito da herança no cockpit do piloto (TrechoDetector `peloG`) na tarde de 31/10: nenhuma prova mede isso. O critério 3 («nada
  muda») só foi medido no cérebro JS, com o G gravado.
- Números da F1 (74% / 56%, 9.748 pontos): não refiz.
