# Registro de correções — P1 Fast

Formato: data · CATEGORIA · arquivo/sintoma · o que era · correção · teste/prova. Consultar ANTES de editar.

## 2026-07-05 · CONDUTA · harness temporário de preview foi parar num commit (auto-save)
Sintoma: pra fotografar a tela "Alertas" no simulador, modifiquei TEMPORARIAMENTE o entry point
(P1FastApp.swift) e o .task da SetupAvancadoView. O auto-save da IDE COMMITOU o harness sem eu pedir.
Correção: restaurei os 2 arquivos do backup + `git commit` de reversão; conferi `git show HEAD:...`
= 0 marcas de harness e a seção Alertas real intacta. Prova: harness no HEAD dos 2 arquivos = 0.
Lição: ao fazer harness/modificação temporária em projeto com auto-save, SEMPRE reverter E conferir
o HEAD (não só o working tree) antes de fechar — o auto-save pode ter versionado o temporário.

## 2026-07-05 · CÓDIGO · dotnet test dá "exit 0" mesmo sem rodar os testes
Sintoma: `dotnet test` do domínio retornou exit 0, mas NÃO rodou os testes — abortou com "You must install
or update .NET to run this application" (testhost é net8.0; neste iMac só há runtime .NET 10).
Correção: rodar com `DOTNET_ROLL_FORWARD=Major dotnet test ...` (roll-forward do net8 pro runtime 10). NÃO
alterei o .csproj (é compartilhado com o notebook). Prova: passou de "Anulada" pra 396/396 aprovados.
Lição: nunca confiar só no exit code do `dotnet test` — conferir a linha "Aprovado/Com falha" na saída.

## 2026-07-05 · CÓDIGO · AprendizadoTemperatura.cs · salto no padrão após pausa longa
Sintoma (achado na auto-auditoria): intervalo grande entre amostras (box, religada, buraco na captura) fazia
`dt` gigante → aprendizado dava um salto e podia erodir a máxima normal com temperatura de box frio →
alarme falso na volta seguinte. Correção: teto `DtMaxS=5s` no dt do aprendizado (configurável). Prova:
396/396 verdes (ATP_06 reescrito pra amostras reais em vez do atalho dt=300).

## 2026-10-27 · CÓDIGO · MainWindow.Live.cs + T4000Capture/Program.cs · religação derrubava a conexão do celular
Sintoma: teste de rua — no Wi-Fi o ao-vivo funcionava, no celular nunca voltou. Causa: o laço marcava a hora da
tentativa ANTES do ConnectAsync, que volta antes do phx_reply; conectar no celular > 2 s → o giro seguinte via
"offline há > 2 s" e derrubava a conexão nova antes da entrada, em laço. Correção 42535e946: Domain/ReligacaoNuvem.cs
(regra única; espera do FIM da tentativa; socket aberto sem join até 10 s). Prova: ReligacaoNuvemTests 3/3, controle
com a regra antiga reprova 2; Domain.Tests 609/609. Prova de campo (notebook, troca Wi-Fi → celular): NÃO VERIFICADO.
Lição: laço de religação nunca conta prazo a partir do INÍCIO de uma tentativa assíncrona que não terminou de verdade.

## 2026-10-27 — CÓDIGO — web/teste-aparelhos/index.html (vídeo do notebook: laço entra/sai na sala, 429, sala lotada)
Sintoma: "câmera não entrou no TV box", Meeting is full + /api/room 429. Causa: daily-js 0.93.0 emite 'left-meeting' quando a própria página
destrói a chamada velha; onVideoDown tratava como queda nova (laço), e 'error' + join rejeitado agendavam 2 religações. Correção c399a9fc3:
geração por chamada + uma religação marcada. Prova: tests/node-smoke-religacao-video-notebook.mjs 8/8 (558→4 e 202→2 entradas; controle 1b9857db6
reprova). Prova de campo no notebook: NÃO VERIFICADO. Lição: aviso de "saí da sala" de chamada que EU destruí nunca é queda.

## 2026-10-28 · CÓDIGO · TV do box (_design-reference/mockup-command-box-vista-piloto.html, coluna do mapa) · "ACEL"/"FREIO" do círculo G com 3,9 px
O que era: ao levar o círculo G para a coluna (52 px), os rótulos de dentro do desenho caíram de ~7,5 para 3,9 px na tela; a régua provar-coluna.mjs dava 9 px porque media letra de SVG pela escala da coluna, não do desenho (régua cega).
Correção: na coluna os rótulos saem do desenho e ficam ao lado (::before/::after, 9,76 px); régua mede SVG pela escala real e mede os ::before/::after.
Prova: provar-coluna.mjs fim e --pior: 0 letras < 9,7 px, 0 cobertos/cortes/fora; controle --controle-antigo acusa ACEL/FREIO 3,9 px.

## 2026-10-28 · CÓDIGO · TV do box (mockup, desenharTrechosMapa) · «N,N m do ápice» cortado na borda direita do mapa
O que era: texto sempre à direita da cruz; curva encostada na beira direita (giro da pista) saía cortada. medir-apice.mjs só olhava UM instante (fim do 21/06), onde não acontecia — régua cega.
Correção: texto que passa da borda da .b-map vai para a esquerda da cruz (text-anchor end). Prova: medir-perda-vivo.mjs seção C (cena sintética da volta 4 reproduz o corte) APROVADO; TV anterior REPROVA («15,1 m do ápice» sai do mapa). CORRIGIDO.

## 2026-10-28 · CÓDIGO · TV do box (mockup, faixa da volta inteira + topo do quadro) · tela "mudava de posição em operação"
O que era: fxEscala recalculava a escala de km/h a cada quadro pela volta em curso (17 trocas em 200 s da 21/06 → linha já desenhada pulava); o «Δ» de 15 px empurrava o gráfico 9 px; no topo do quadro cada número que mudava de largura empurrava os vizinhos (60+ mudanças) e a referência saía do quadro.
Correção: escala FIXA 60–180 km/h (fora encosta na borda), cabeçalho da faixa com 20 px fixos, casas do topo com largura fixa e referência em 2 linhas de altura fixa. Prova: faixa-fixa/medir-faixa-fixa.mjs e medir-topo-fixo.mjs APROVADO, TV anterior REPROVA nas duas. CORRIGIDO.

## 2026-10-28 · CONDUTA · auditoria TV fixa (revisor na retomada 1028-1813) · revisor parado e relançado
O que era: na retomada lancei um revisor novo; o da conversa anterior devolveu o laudo e eu PAREI o novo — mas a trava revisor-antes-da-entrega não enxerga revisor de antes do /clear (ficha reference_trava_revisor_nao_ve_revisor_de_antes_do_clear.md), então a abertura foi negada e precisei de um 3º revisor.
Lição: na retomada, revisor da conversa velha serve para corrigir, mas a trava só aceita o desta conversa; NÃO parar o revisor desta conversa. NÃO VERIFICADO além da negação da trava.

## 2026-10-30 · CÓDIGO · web/command-box/replay-tv.js (replay da TV) · vídeo parado 1–3 quadros à frente do dado
O que era: com o replay pausado a tela só re-buscava o vídeo se a diferença passasse de 60 ms; pausar depois de tocar deixava o quadro 44–119 ms à frente do número da TV. A régua antiga ("0 ms tocando") era tautológica (o relógio segue o próprio vídeo).
Correção: parado = busca exata (tol 0.001). Prova: provar-replay.mjs (lê o tWall desenhado no quadro) 35/0, pausado −20..+17 ms; tela antiga REPROVA 2 (69/119 ms); catraca tests/node-smoke-tv-video.mjs 49/0 (antiga 47/2). CORRIGIDO.

## 2026-10-30 · CONDUTA · bancada servidor-replay.mjs (replay da TV) · bancada com recurso que o notebook real não tem
O que era: escrevi na ficha que a bancada "imita POST/GET /api/gravar do notebook", sem abrir o servidor-video-local.ps1; o notebook real só escuta localhost e o GET devolve a lista, não o vídeo — a prova de tela passou contra um recurso que não existe no aparelho.
Lição: bancada que "imita" um aparelho se confere contra a fonte do aparelho ANTES de virar prova; a diferença vai para a ficha e para a decisão dele. Corrigido na ficha e dito no painel p1fast-replay-video-onde-1802.

## 2026-11-02 · CONDUTA · obra-replay-tv-20261030/medir-gravacao-daily.mjs (medição real na Daily) · robô dado como "pronto" sem testar o navegador
O que era: em 01/11 escrevi "robô pronto" só com sintaxe + leitura do relógio; a página do robô (setContent = about:blank) não é contexto seguro e a Daily recusa ("WebRTC not supported or suppressed") — a medição paga criaria a sala e quebraria logo depois.
Correção: página servida por https (rota falsa), navegador conferido ANTES de criar a sala, modo --sem-custo. Prova: --sem-custo APROVA (saída 0); controle com about:blank REPROVA (saída 3, nada criado na Daily). CORRIGIDO no robô; medição real ainda NÃO feita (falta a chave).

## 2026-11-02 · CONDUTA · passo a passo da chave da Daily (obra replay TV) · instrução que se anulava
O que era: pedi "copie a chave" e depois "copie e cole este comando com pbpaste" — copiar o comando trocou a chave na área de transferência; o arquivo ficou com o próprio comando (76 caracteres = o comando) e a Daily devolveu 401 (o robô parou sem criar nada).
Lição: passo que lê a área de transferência nunca pode pedir a ele para copiar outra coisa no meio; agora uma vigia pega a chave pelo formato assim que ele clica em copiar. NÃO VERIFICADO até a chave chegar.

## 2026-11-07 · CONDUTA · ios/p1fast-tv/Resources/cerebro-tv.js (cérebro empacotado no app da TV) · «o app já leva as contas» sem abrir o pacote
O que era: na PROPOSTA/ANEXO/painel escrevi que as contas dos 6 itens (posicao, tempoG, nuvemG, faixa.anteriores) «já vão no cérebro que o app empacota», copiando uma nota da FICHA; o empacotador só leva o que entrada-cerebro.js alcança e o pacote tinha 0 ocorrências (controle medirFrenagem: 2). O 3º revisor pegou.
Correção: as 3 peças dizem «o app ainda não recebe; falta abrir a porta, reempacotar e desenhar». Lição: «está no pacote» se prova com busca NO PACOTE e controle positivo, nunca com a prova da fonte web (42/42 roda contra web/). CORRIGIDO no texto (busca refeita 07/11: 0 × controle 2). Na retomada 1107-0131 a frase ainda estava na PROPOSTA (item «TV do navegador»): a correção tinha pego o rodapé e não o item. Corrigida; busca da frase nas 3 peças: 0.

## 2026-11-07 · CÓDIGO · web/command-box/cerebro/cerebro-tv-blocos-gps.js (blocoPosicao, meio da linha de posição) · bolinha e fantasma presos na ponta
O que era: o meio da linha era a MÉDIA de todas as passagens até 25 m; as voltas de box (contadas como válidas) ficam 10–20 m fora na faixa do box e puxavam o meio ~4 m → na TV do navegador a bolinha e o fantasma ficavam a 3–15% da linha (medido ao vivo, 15 amostras). Ele: «não está funcionando».
Correção: meio = MEDIANA das passagens até 5 m (POSICAO_MEIO_M). Prova: tests/node-smoke-tv-tempo-nuvem-posicao.mjs 44/44; contraprova no cérebro antigo 43/44 (volta torta 15 m move o meio −0,8→+2,9 m); controle 2 m entra. Medição ao vivo depois: medicoes-tela/linha-posicao-aovivo-depois-20261107.jsonl.
SUPERADA em 07/11 01h06 pelo conceito dele (linha = largura da pista DESENHADA no mapa, não o traçado das outras voltas): o meio agora é a linha central oficial do mapa e não há mais mediana nem POSICAO_*; prova 56/56 (seção 4 reescrita).

## 2026-11-07 · CÓDIGO · web/command-box/cerebro/cerebro-tv-blocos-gps.js (blocoPosicao) + mockup (desenharPosicao) · legenda «sem fantasma: falta uma volta válida fechada» mentindo
O que era: com volta válida guardada, mas a passagem dela naquele ponto fora da pista do mapa (ao vivo: a saída do box de 185,2 s contando como válida, erro 1), o fantasma some e a tela escrevia «falta uma volta válida fechada» — falso. Medido ao vivo na aba do meu controle (medicoes-tela/pista-do-mapa/medir-pos-aovivo.saida.txt).
Correção: o cérebro devolve semFantasma («falta uma volta válida fechada» só sem volta; senão «a vN passou fora da pista do mapa neste ponto» ou «não tem GPS neste ponto») e a tela mostra esse motivo. Prova: npm run smoke:tv-tempo-nuvem-posicao 56/56; contra o cérebro de antes reprova os 2 controles novos (54/56, saída 1).


## 2026-11-07 · CÓDIGO · web/command-box/cerebro/cerebro-tv-blocos-gps.js (blocoPosicao, semFantasma) · legenda «a vN não tem GPS neste ponto» mentindo
O que era: quando a volta de referência não tem ponto no corte do carro, a TV escrevia «a v2 não tem GPS neste ponto»; ao vivo (medicoes-tela/pista-do-mapa/medir-pos-aovivo-6min-b.saida.txt, 86 leituras) a v2 tinha GPS — ela era a volta de ENTRADA no box (contada como válida, erro 1) e não passou por ali.
Correção: texto «a vN não registrou passagem neste ponto» (vale para buraco no GPS e para volta que saiu da pista). Prova: npm run smoke:tv-tempo-nuvem-posicao 57/57 (controle novo: voltas sem ponto a ±0,02 do carro); contra o cérebro de antes 56/57, saída 1, com o texto antigo. Lição: na prova, usar a0.pa (perfil congelado), não a0.s.perfilAtual (cresce depois da amostra) — o 1º controle passou pelo ponto errado.

## 2026-11-07 · CÓDIGO · web/command-box/cerebro/cerebro-gps-tv.js + cerebro-tv-blocos-gps.js (blocoPosicao) · bolinha só aparecia depois da 1ª passagem pela chegada
O que era: a posição lia só s.perfilAtual, que o cérebro só cria depois de o carro cruzar a chegada desde que a tela abriu → TV aberta no meio da volta ficava em «aguardando o carro na pista» (medido 70,4 s, medicoes-tela/pista-do-mapa/espera-bolinha-antes.saida.txt). Ele 07/11 01h58: «a bolinha não está on line».
Correção: pontoAgora a cada ponto com posição, sem depender da chegada; blocoPosicao usa perfilAtual OU pontoAgora. Prova: tests/node-smoke-tv-tempo-nuvem-posicao.mjs 72/72; contraprovas 63/72 e 61/72 (saída 1); ao vivo 2,4 s e 7,8 s com voltaAtual null (espera-bolinha-depois.saida.txt).

## 2026-11-07 · CÓDIGO (ambiente de DEV) · servidor da TV no navegador (:5199) · aba nova carregava o cérebro VELHO
O que era: `python -m http.server` sem Cache-Control → o Chrome guarda o arquivo por estimativa e uma aba aberta depois da mudança usa a cópia velha (02:10, aba x=1794028251: cerebro-gps-tv.js transferSize 0 / deliveryType cache, sem pontoAgora). Servidor sem cache sozinho NÃO basta: a cópia já guardada continua valendo.
Correção: servidor-sem-cache.py (Cache-Control: no-cache) + renovar a cópia guardada (fetch {cache:'reload'}) ou usar porta nova (:5198, nada guardado). Prova: x=1794028416 e x=1794028477 com versaoNova=true. Lição: toda medição de tela confere a versão NA aba (chave nova presente) antes de valer.

## 2026-11-07 · CÓDIGO · .claude-exec/obra-appletv-20261102/emissor-canal-teste.mjs · voltas de box válidas na TV de teste (erro 1) + sem gVert/giroZ
O que era: a gravação de 31/10 acaba 10,7 s depois de parar no box (o cérebro pede 20 s) e a repetição emendava direto na saída do box → volta de 185 s válida, fantasma e anel verde «−16,51 s» falsos; o emissor também descartava gVert/giroZ que o notebook manda; --so-converter cortava a saída no cano.
Correção: 30 s parado no box entre repetições (CAIXA_S), gVert/giroZ repassados, saída só depois da escrita. Prova: medicoes-tela/erro1-box/prova-erro1-box.mjs — contraprova sem box nada descartado; prova = resfriamento + parada + aquecimento → APROVADO. Lição: defeito visto só na TV de teste se tria primeiro no emissor antes de mexer no cérebro.

## 2026-11-07 · CÓDIGO · TV do box (_design-reference/mockup-command-box-vista-piloto.html, pista da visão geral) · pista poluída + alfinetes de ápice da volta FICTÍCIA na TV
O que era: no modo TV a pista desenhava pancadas (bolinhas brancas), anéis laranja e «N voltas» (Flávio 07/11 08h09: «estão poluindo a pista») e ainda mostrava a camada de DEMONSTRAÇÃO do mockup ([data-points]: 8 curvas inventadas, riscos dourados e alfinetes de ápice pintados de verde/vermelho por FAKE_LAPS) — dado fictício na tela da TV.
Correção: desenharPancadas sai vazia no modo TV (contagem segue na coluna; lugares numerados na visão Suspensão); CSS html.modo-tv esconde [data-points]/[data-signs]; updateReveal não roda no modo TV.
Prova: node tests/node-smoke-gps-tv.mjs 108 ok/0 (2 itens novos «TV (07/11)»); controle com a cópia antiga (_versoes/mockup-antes-pista-limpa-0810.html) = 106 ok/2 fail nesses 2; tela do meu controle: pancadas na pista 0, alfinete verde 0, trocas 1 e trechos reais 21 seguem, coluna «pancadas 9».
