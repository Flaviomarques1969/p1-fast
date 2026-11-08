# OBRA — Planejamento do app da TV Box (Apple TV) · aberta 06/11/2026 ~21h45
Pedido dele (06/11 ~21h55), depois de ver na TV o app inicial (pista + velocidade + Freadas, fundo azul):
"faça um planejamento sério de como deve ser este app da tv box. considere tudo que já conversamos a respeito e tudo
que já foi implantado no navegador em várias fases e faça uma proposta com várias visões."
Janela: «P1FAST - plano do app da TV Box». Só planejamento: nenhum código do app muda nesta obra.

## Estado
- 06/11 21h46: app inicial instalado e aberto na Apple TV (obra-appletv-20261102/FICHA.md, seção PAREADA E INSTALADA).
- 06/11 ~21h45: 3 levantamentos (só leitura) em paralelo: telas/blocos da TV Box web; decisões dele (memória+docs); estado do app
  tvOS + obras abertas. Saída: proposta (página de 1 folha + anexo) + painel clicável para ele escolher visões e ordem.
- 06/11 ~21h50: levantamento B (decisões dele) recebido — guardado em levantamento-decisoes.md desta pasta.
- 06/11 ~21h55: os 3 levantamentos voltaram e estão resumidos em LEVANTAMENTOS.md (A navegador · B decisões dele · C app tvOS).
- 06/11 ~21h55 — DIREÇÃO NOVA DELE (vale por cima do pedido anterior): "crie uma comissão... já conversamos muito e já criamos
  muitos elementos e componentes. use apenas as idéias e faça algo melhor... com várias visões mas de forma organizada, limpa,
  de alto desempenho, [com] várias visões a partir de temas importantes de uma corrida."
  → NÃO portar a TV do navegador. Comissão = agentes independentes (Agent; NUNCA a ferramenta Workflow) com olhares
  diferentes (ex.: engenheiro de pista, chefe de equipe/estratégia, piloto/coach, diretor de transmissão de TV/visual,
  arquiteto tvOS/desempenho), cada um com LEVANTAMENTOS.md + regras duras; propõem visões por TEMA da corrida; eu sintetizo.
  Entrega: proposta (página de 1 folha + anexo, fundo escuro) + painel clicável (perguntar) para ele escolher/ordenar visões.
- Ponto de parada 06/11 ~21h55 (RETOMAR 1106-2156). Nada de código mudou nesta obra.
- 06/11 ~21h58 — MAIS 5 ORDENS DELE (mesma direção): "não quero telas estáticas. teremos duas situações: ao vivo na corrida,
  ou replays para estudo com mecanismo que também já conversamos." · "vá fundo." · "critique." · "cheque" · "avalie se os
  recursos visuais são os melhores do mundo. o máximo que vc consegue em qualidade."
  → O app tem DOIS MODOS: AO VIVO (corrida) e REPLAY DE ESTUDO (mecanismo já conversado: cerebro-replay.js — dia→stint→volta→
  trecho, tocar/pausar, ±5 s, 0,25–8×, repetir curva/volta/A–B, vídeo casado; vídeo = gravação na nuvem da transmissão ao vivo,
  decisão 30/10). Visões VIVAS (movimento, reagem ao carro), nunca quadro estático. Comissão inclui um CRÍTICO que ataca as
  propostas, um CONFERENTE que checa cada afirmação contra a fonte, e um AVALIADOR VISUAL contra a referência mundial
  (transmissão de F1/WEC, telemetria de equipe tipo MoTeC/Pi/Atlas, design de Apple TV) — padrão: o máximo de qualidade.

## RETOMADA 1106-2156 (06/11 ~22h, conversa nova depois do /clear)
- Passe × conferido agora: FICHA.md e LEVANTAMENTOS.md existem (3.076 B e 9.923 B); `levantamento-decisoes.md` citado acima NÃO
  existe na pasta (só os 2 arquivos) — o conteúdo do levantamento B está na seção B do LEVANTAMENTOS.md. Território: nenhuma
  reserva sobre ios/p1fast-tv nem sobre esta worktree (única reserva viva é de outra obra, CDAI treino). Emissor de teste
  (pid 51814) e servidor :5199 (pid 77825) seguem vivos. Nada de código mudou.
- Agora: COMISSÃO em 2 ondas (Agent general-purpose; nunca Workflow). Onda 1 = 5 olhares em paralelo, cada um grava em
  comissao/0N-<olhar>.md. Onda 2 = CRÍTICO + CONFERENTE + AVALIADOR VISUAL sobre os 5 relatórios. Depois: síntese (1 folha +
  anexo), revisor independente, painel clicável.
- 06/11 22h12–22h20: ONDA 1 entregue — comissao/01-engenheiro.md (358 l), 02-chefe-equipe.md (352), 03-piloto-coach.md (395),
  04-diretor-tv.md (450), 05-arquiteto-tvos.md (457) (wc -l). 22h2x: ONDA 2 disparada (06-critico, 07-conferente,
  08-avaliador-visual). Medições do arquiteto (scratchpad/bench, Mac, gravação 31/10): conta das freadas refeita do zero a
  cada volta na linha da tela (388→946 ms com JIT; 3,3→8,4 s sem JIT) — risco de tela congelar na Apple TV, NÃO medido no aparelho.
- À parte (ambiente): teto do foco 5.578 → 3.968 B (3 obras CDAI concluídas movidas para baixo do marcador; backup
  ~/.claude/FOCO-ATUAL.md.bak-antes-teto-20261106-2202; 150 entradas antes e depois).
- 06/11 ~22h31: 06-critico.md entregue (265 l). Núcleo: 27 visões/23 nomes nos 5 → cabe em 5 (VOLTA, CURVAS, FREADA, STINT,
  CARRO; MOTOR só quando a FuelTech publicar); estado do carro escolhe a tela; 1 corte por volta (CURVAS ~10 s); mão no
  controle trava 90 s; estudo nunca começa sozinho. Medido (Mac, gravação 31/10, scripts em comissao/medicoes/): nenhuma
  das 4 voltas descartada; V4 (box) faz o S em 8,403 s sem frear; ideal 155,172 s com V4 × 156,651 s sem; tempo escondido
  2,169 × 0,690 s. 10 erros de fonte a consertar ANTES de tela nova (tabela §5 do 06) + 5 perguntas para ele (§6).
  Scripts dos agentes copiados do scratchpad para comissao/medicoes/ (bench, critico, piloto, contas, foto da TV 21h48).
- PENDENTE em 2º plano (22h3x): 07-conferente.md e 08-avaliador-visual.md (agentes rodando). Quando chegarem: copiar
  scratchpad/conferente/ para comissao/medicoes/conferente/; síntese = 1 folha (molde relatorio-arquitetura.html) +
  ANEXO.html em obra-plano-tvbox-app-20261106/; revisor; abrir; painel perguntar (ordenar visões + 5 perguntas do 06 §6).
- 06/11 22h37: ponto de parada RETOMAR 1106-2237 (passe ~/.claude/retomadas/20261106-2237-p1fast.md).

## RETOMADA 1106-2237 (06/11 ~22h5x, conversa nova depois do /clear)
- Passe × conferido agora: os 8 relatórios existem em comissao/ (01–08, wc -l: 358/352/395/450/457/265/297/381); 07 e 08
  entregues 22h41 e 22h38. Território: nenhuma reserva sobre esta worktree (listar só mostra obra CDAI treino). Nada de código.
- Agora: copiar scripts do conferente (scratchpad/conferente → comissao/medicoes/conferente) e do avaliador (hig/ e contas/ →
  comissao/medicoes/avaliador), ler 07 §3 e 08 §1–3, depois síntese PROPOSTA.html + ANEXO.html, revisor, painel.
- 06/11 22h49 — ORDEM NOVA DELE (no meio da síntese), palavras dele: "onde você for colocar o mapa [...] na tela principal,
  inclusive, o mapa embaixo na esquerda, é botar uma linha embaixo [...] só uma linha com uma bolinha na linha [...] embaixo do
  mapa, de um lado ao outro, só que isso é como se fosse um zoom da pista [...] você bota os limites dos dois lados, da esquerda
  e do lado de dentro da pista, e uma bolinha no meio [...] é como a gente pega a posição dele dentro da pista, por exemplo, ele
  veio pelo lado esquerdo, lá por fora, aí foi fazer a tangente, aí entrou no ápice, aí a bolinha vai lá pro outro lado, lá de
  dentro [...] quando ele freia ela fica vermelha, quando ele acelera ela fica azul, e em volta dela [...] um círculo [...] que é
  quando ele faz a melhor passagem daquele [stint]."
  → LINHA DE POSIÇÃO NA PISTA: sob todo mapa, de borda a borda; limite de fora × limite de dentro; bolinha = posição lateral do
  carro agora; vermelha freando, azul acelerando; anel = posição da melhor passagem do stint no mesmo ponto da pista.
  Antes de pôr na proposta: conferir se há bordas da pista no projeto e o erro lateral do GPS na gravação 31/10 (revisor da
  proposta rodando; HTML só se mexe depois que ele terminar).
- 06/11 22h50: ponto de parada RETOMAR 1106-2249 (passe ~/.claude/retomadas/20261106-2249-p1fast.md). PROPOSTA-app-tvbox.html e ANEXO-app-tvbox.html escritos, revisor a relançar, linha de posição a conferir.
- 06/11 23h00: revisor 1 entregou (28 problemas, nenhum número medido errado) → REVISOR-1-proposta.md; passe 1106-2249 atualizado.

## RETOMADA 1106-2249 (06/11 ~23h1x, conversa nova depois do /clear)
- Passe × conferido agora: PROPOSTA (87 l) e ANEXO (188 l) existem, sem a linha de posição; REVISOR-1-proposta.md tem as 28
  correções; território sem reserva sobre esta worktree; emissor de teste (pid 51814) e servidor :5199 (pid 77825) vivos;
  PAINEL-SEM-REVISOR existe. Nada de código do projeto mudou.
- Agora: (1) viabilidade da linha de posição (bordas da pista no projeto? erro lateral do GPS na 31/10?) → script e saída em
  comissao/medicoes/linha-posicao/; (2) linha de posição + 28 correções na PROPOSTA e no ANEXO; (3) revisor 2; (4) painel; abrir.
- 06/11 23h09 — FEITO nesta retomada: (1) linha de posição conferida, só leitura: projeto NÃO tem bordas (só a linha central de 495 pts);
  RaceBox declara 0,47 m; leque das 3 voltas válidas no mesmo ponto 1,07 m (mediana), p95 2,43; carro a 9,3–9,7 m da linha central
  do desenho oficial; V4 p95 24 m; controles 0,00 e 5,00 m. Cores: azul #3B82F6 × anel ciano 23,0 (deutan), × freio 58,4; controle 51,0.
  Tudo em comissao/medicoes/linha-posicao/ (LEIA-ME.md, medir-linha-posicao.mjs/.saida.txt, cores-bolinha.py/.saida.txt).
  (2) As 28 correções do revisor 1 + a linha de posição aplicadas na PROPOSTA e no ANEXO (seção 1b nova); cópias de antes em _versoes/.
  (3) Painel montado, NÃO aberto: .claude-perguntas/pendentes/p1fast-tvbox-visoes-2307.html (8 perguntas; JSON em
  .claude-exec/obra-plano-tvbox-app-20261106/painel-p1fast-tvbox-visoes-2307.json; sintaxe conferida).
  FALTA: revisor 2 (Agent general-purpose, nunca fork) sobre PROPOSTA + ANEXO + painel (só as mudanças e a linha de posição) →
  corrigir → abrir painel e as duas páginas por ~/.claude/abrir-sem-foco.sh → monitorar.sh p1fast-tvbox-visoes-2307 em 2º plano.

## RETOMADA 1106-2309 (06/11 ~23h1x, conversa nova depois do /clear)
- Passe × conferido agora: PROPOSTA (23h05) e ANEXO (23h07) existem; cópias de antes em _versoes/ (23h04); JSON do painel (23h08) e
  .claude-perguntas/pendentes/p1fast-tvbox-visoes-2307.html existem; território sem reserva sobre esta worktree; emissor de teste
  (pid 51814) e servidor :5199 (pid 77825) vivos. Nada de código do projeto mudou.
- Agora: revisor 2 (Agent general-purpose, só leitura) sobre PROPOSTA + ANEXO + painel → corrigir → abrir → escuta do painel.
- 06/11 23h2x: revisor 2 entregou (7 erros, 12 ajustes, nenhum número medido errado) → REVISOR-2-proposta.md; cópias
  *-antes-revisor2-20261106-2324.* em _versoes/. Correções AINDA NÃO aplicadas (veio ordem nova dele, abaixo).
- 06/11 ~23h25 — ORDEM NOVA DELE sobre a TV Box do navegador (localhost:5199, mockup-command-box-vista-piloto.html?tv=1),
  palavras dele: "No painel volta inteira velocidade [...] quando ele conclui e começa uma nova, você pode ir deixando as
  marcações em cores diferentes, em linha sólida [...] pra gente ver a constância das últimas três voltas, aí você vai
  sumindo com uma e trazendo outra" · "a pista [...] você não tá aproveitando ali o espaço [...] proporcionalmente ali ocupar
  um espaço bem melhor" · "a mesma coisa o vídeo tem um espaço à direita ali e você pode aproveitar melhor" · "você não
  colocou a linha [...] embaixo da pista, você pode colocar lá de um lado ao outro" · "lá em cima, onde nós temos um espaço à
  direita ali, você pode colocar um quadro, um glass cockpit bem bonito, do tempo que ele ficou com o pé acelerando no fundo,
  e do tempo que ele ficou freando."
  → 5 itens na TELA DE DEV: (1) faixa da volta inteira com as 3 últimas voltas em cores, linha sólida, rodando; (2) mapa maior;
  (3) vídeo maior à direita; (4) linha de posição sob a pista, de ponta a ponta; (5) quadro no alto à direita: tempo acelerando
  e tempo freando. ATENÇÃO: não há sensor de pedal no canal (só G do RaceBox): «pé no fundo» de verdade só com a FuelTech.
- 06/11 ~23h27 — e mais, palavras dele: "no mapa onde está o vídeo, eu gostaria que você colocasse sobre o vídeo um mapa
  acumulativo de força G, que a gente conseguisse ver o vídeo, mas que a gente visse esse mapa acumulativo da distribuição
  da força G." → item (6): nuvem acumulada de G (G lateral × G longitudinal) translúcida POR CIMA do vídeo.
- 06/11 ~23h45 — LEVANTADO para os 6 itens (nenhum código mudou ainda):
  · Tela = _design-reference/mockup-command-box-vista-piloto.html?tv=1 (quadro 1280×720 escalado; modo TV em html.modo-tv).
    Janela dele: Chrome 1920×958 (osascript JXA) → quadro 16:9 com faixas vazias dos lados. Foto 1920×1080:
    scratchpad/tv-1080.png (script scratchpad/foto-tv.cjs, NODE_PATH=~/Documents/Sistemas/cdai/frontend/node_modules).
  · Posições hoje: vídeo .b-video left 4.5% top 8.12% w 30% h 45%; mapa .b-map left 4.5% top 53% w 25% h 36%
    (sobra 89–100% embaixo e 29,5–35,6% à direita); quadro de curvas .tv-quadro left 35.6% top 8.5% w 63.9% h 64.8%;
    faixa .tv-faixa left 35.6% top 74.4% w 63.9% h 24.6%; cabeçalho .b-header 0–7.98% com .gap-fill vazio entre marca e
    células BAT/GPS (que mostram só "—" no modo RaceBox).
  · Faixa: desenharFaixa(f) linha ~8936 do mockup pinta blocos.faixa de web/command-box/cerebro/cerebro-tv-blocos-gps.js
    (pacote(), ~l.356: casasDaVolta(perfil,fechada) → {kmh[200],t,ate,freadas}; cache casasMelhor por n).
    s.voltas[i].perfil = {t,p,d,kmh,x,y,gl,ga,z} (guardarVoltas). Gravação 31/10 traz gLong/gLat/zeroOk do RaceBox.
  · Régua de fase = a do rastro: G_FREIO −0,10 / G_ACEL +0,10 e faseDe() em cerebro-gps-tv.js:65-66, :96-99 (NÃO usar
    FREIO_G −0,25 / RETOMADA_G 0,08, que são de detectar freada — erro 2 do revisor 2).
  · Círculo de G já existe no cérebro: snapshot.circuloG {vivo, rastro (3 s), volta (10 Hz), ultima}.
  · Linha de base das provas (antes de mexer): tv-faixa-volta 37/0, tv-blocos-gps 26/0, gps-tv 106/0, tv-quadro-curvas
    35/0, arquitetura-dado 48/0, tv-honesta 47/0. Falta rodar smoke:tv-app (cérebro empacotado no app) no fim.
  PLANO DE EXECUÇÃO (decidido, sem painel — é ordem dele):
  (1) cérebro blocos: faixa.anteriores = 3 últimas voltas fechadas {n,tempoS,valida,kmh[200]} (cache por n);
      tempoG = {atual, ultima, melhor} cada {acelS, freioS, embaloS} pela régua do rastro (dt entre pontos, teto 0,5 s,
      só z=zeroOk); nuvemG acumulada da sessão (grade ±1,5 G, cache por volta fechada) + vivo + rastro 3 s;
      posicao = desvio lateral (m) do carro × linha da melhor volta válida no mesmo ponto (projeção no segmento,
      sinal pelo produto vetorial, escala xy→m = comprimento xy da volta ÷ distM), fase pela régua do rastro.
      Provas novas em tests/ (controle que deve aparecer e que deve faltar).
  (2) tela (só CSS/JS do modo TV, cópia .bak antes): vídeo 16:9 left 4.5% top 8.12% w 30.6% h 30.6% (sem tarja);
      nuvem de G translúcida sobre o vídeo (quadrado à direita do vídeo); mapa left 4.5% top 39.5% w 30.6% h ~51%;
      linha de posição 91–99% de ponta a ponta sob o mapa, rótulos honestos ("sem as bordas da pista: o meio é a linha
      da melhor volta vN"; bolinha vermelha freando / azul acelerando / cinza embalo; anel = melhor passagem no meio);
      faixa: 3 últimas voltas em linha sólida com cores próprias (violeta/rosa/verde-água, a mais velha mais apagada),
      legenda com o nº de cada; quadro «glass cockpit» no .gap-fill do cabeçalho: ACELERANDO e FREANDO (tempo e % da
      volta atual × última), rótulo "pela força G — pé no fundo de verdade só com o sensor da FuelTech".
  (3) provas + foto 1920×1080 + abrir a aba por chrome-dev.sh abrir; depois voltar às correções do revisor 2 (PROPOSTA,
      ANEXO, painel) incluindo estes 6 itens, e abrir painel + páginas.
- 06/11 23h3x: ponto de parada RETOMAR 1106-2331 (passe ~/.claude/retomadas/20261106-2331-p1fast.md). Próximo: passo (1) do PLANO DE EXECUÇÃO acima.

## RETOMADA 1106-2331 (06/11 ~23h5x, conversa nova depois do /clear)
- Passe × conferido agora: FICHA com o PLANO DE EXECUÇÃO (6 itens) no fim; REVISOR-2-proposta.md existe; território sem
  reserva sobre esta worktree (p1fast-gestao-1105 tem outras worktrees, não esta); emissor (pid 51814) e servidor :5199
  (pid 77825) vivos; código do projeto intacto (só a FICHA modificada no git). cerebro-tv-blocos-gps.js 483 l,
  cerebro-gps-tv.js 559 l, mockup 9492 l.
- Agora: passo (1) do PLANO DE EXECUÇÃO (cérebro blocos: anteriores, tempoG, nuvemG, posicao + prova nova).
- 06/11 ~00h1x — PASSO (1) ESCRITO, prova 32/36 (NÃO pronto):
  · web/command-box/cerebro/cerebro-tv-blocos-gps.js (antes = git HEAD bb307b46e): faixa.anteriores (3 últimas fechadas, a mais
    nova primeiro), tempoG {atual, ultima, melhor} (acelS/forteS/freioS/alivioS/semGS + %), nuvemG (casas 0,05 G até ±1,5 G, só zero
    do box, + vivo/rastro do circuloG), posicao (desvioM negativo = esquerda; fase; anel = melhor passagem do trecho; longe > 25 m = null).
    node --check ok. NÃO mexi em cerebro-gps-tv.js (o app da Apple TV não empacota os blocos: entrada-cerebro.js não importa).
  · DECISÃO TÉCNICA (contar a ele): «acelerando» = G ≥ 0 (TEMPO_ACEL_G), não o +0,10 do mapa. Medido 31/10: acima de 120 km/h a
    mediana do G é +0,065; 0 a +0,10 = 36% da melhor volta com o km/h subindo em 54 de 68 s. Melhor volta 3: acelerando 121,9 s (78%),
    freando 23,3 s (15%), aliviando 11,9 s (8%); verde do mapa (≥ +0,10) 64,6 s (41%). (fonte: scratchpad explorar2/3.mjs, refazer)
  · Prova nova tests/node-smoke-tv-tempo-nuvem-posicao.mjs: 32/36. As 4 que falham (triagem a fazer — suspeita forte de RÉGUA):
    (a) «somar aos poucos = de uma vez» e (b) «fase da bolinha = último ponto»: o snapshot antigo guarda o MESMO array perfilAtual,
    que continua crescendo até a volta fechar → comparar com pacote novo de snapshot velho vê a volta inteira. Conserto na prova:
    guardar cópia (perfilAtual.slice()) / a fase do último ponto NO MOMENTO da amostra.
    (c) «carro longe → null»: deslocar +30,+30 no traçado deu −13,1 m (não >25): conferir (a janela ±2% pode achar outro segmento;
    usar deslocamento perpendicular maior, ex. 60 unidades, ou conferir a conta).
    (d) «parada antes da volta 1 → aquecimento»: os 750 pontos parados no mesmo lat/lng antes do canal — conferir por que não marcou
    (talvez filtro de repetido/fora de ordem do feedGps ou p0 fora da pista); usar o fixture 21/06 (volta 1 = aquecimento) como controle.
  · Falta: fechar as 4, pôr em package.json (smoke:tv-tempo-nuvem-posicao + cadeia smoke), linha no docs/CONTRATO_DADOS.md,
    rodar a linha de base (tv-faixa-volta 37/0, tv-blocos-gps 26/0, gps-tv 106/0, tv-quadro-curvas 35/0, arquitetura-dado 48/0,
    tv-honesta 47/0) e seguir para o passo (2) tela.
- 06/11 23h4x: ponto de parada RETOMAR 1106-2340 (passe ~/.claude/retomadas/20261106-2340-p1fast.md). Próximo: fechar as 4 falhas da prova nova (bloco acima).

## RETOMADA 1106-2340 (06/11 23h41, conversa nova depois do /clear)
- Passe × conferido agora: cerebro-tv-blocos-gps.js 695 l e a prova nova 223 l já estão no commit auto-save 512a8a892
  (23:39:42); emissor pid 51814 e servidor :5199 pid 77825 vivos; território sem reserva sobre esta worktree.
  Obs.: o bloco «06/11 ~00h1x» acima foi escrito por volta de 23h3x (hora errada na anotação).
- Agora: triar e fechar as 4 falhas da prova nova (a, b, c, d) e seguir o PRÓXIMO PASSO do passe.
- 06/11 23h5x — PASSO (1) FECHADO E PROVADO:
  · Triagem das 4 falhas = 4 de RÉGUA (a prova estava errada, o cérebro não): (a)(b) o snapshot entrega perfilAtual por
    referência → a amostra guarda cópia e a fase do último ponto daquele instante; (c) o +30,+30 era diagonal no desenho →
    agora empurra o carro 10 m (deve medir ~10 m a mais) e 40 m (deve sumir) perpendicular ao rumo, escala da melhor volta;
    (d) o cérebro marca a volta 1 como aquecimento certo, mas no fim da sessão ela já saiu das 3 anteriores → a prova olha
    enquanto a volta 2 corre. Cópia da prova antes: scratchpad (sessão 3f8b25fb) prova-antes-triagem.mjs.
  · tests/node-smoke-tv-tempo-nuvem-posicao.mjs 37/37; mutações (BLOCOS=cópia): acelerando +0,10 → 35/37, lado trocado →
    33/37, escala ×1,5 → 33/37 (a prova pega).
  · package.json: smoke:tv-tempo-nuvem-posicao + cadeia smoke; docs/CONTRATO_DADOS.md: linha da casa ganhou os 4 blocos.
  · Linha de base: tv-faixa-volta 37 ok/0, tv-blocos-gps 26/0, gps-tv 106/0, tv-quadro-curvas 35/0, tv-honesta 47/0,
    arquitetura 48/0.
  · CORREÇÃO da anotação anterior: o app da Apple TV EMPACOTA os blocos (cerebro-freadas.js importa cerebro-tv-blocos-gps.js).
    smoke:tv-app deu 38/40 (pacote atrás da fonte) → node ios/p1fast-tv/tools/empacotar-cerebro.mjs (impressão
    408b566426e62899) → 40/40. O app instalado na Apple TV só muda quando for reinstalado.
- Agora: PASSO (2) tela.
- 07/11 ~00h0x — PASSO (2) TELA: levantado e DECIDIDO, nenhum código da tela mexido ainda (mockup intacto, 9492 l):
  · Foto COM DADO: scratchpad da sessão 3f8b25fb, foto-tv-replay.cjs (replay da gravação 31/10 servido do .json.gz local por
    interceptação de /rest/v1/sessao_dumps — a nuvem NÃO é chamada; &speed=8&volta=4, aperta «k» para tocar). Uso:
    cd <scratchpad> && NODE_PATH=~/Documents/Sistemas/cdai/frontend/node_modules node foto-tv-replay.cjs <saida.png> 20 4
    «Antes»: tv-antes-replay.png (volta 4: anteriores 3,2,1). Foto ao vivo: foto-tv.cjs (canal dev-appletv).
  · Câmera = 1280×720 deitada (teto do vídeo 1280 em node-smoke-tv-video; object-fit contain em video-tv.js) → no bloco
    atual 30%×45% sobra preto em cima/embaixo.
  · DIVISÃO NOVA (quadro 1280×720, %): coluna esquerda left 4.5% w 40% — vídeo 16:9 top 8.12% h 40%; nuvem de G translúcida
    no lado direito do vídeo (quadrado ~62% da altura do vídeo, anéis 0,5/1,0 G, FREIO embaixo / ACEL em cima, ponto vivo +
    rastro); mapa top 48.6% h 43.5% (pista ~1,4× maior); linha de posição 92.5–99% de ponta a ponta sob o mapa.
    Coluna direita left 45.5% w 54.4%: quadro de curvas (top 8.5% h 64.8%) e faixa (top 74.4% h 24.6%) só mais estreitos
    (conferir que as 5 colunas cabem). Glass cockpit no vão do cabeçalho (x 178–712 do quadro, entre a marca e BAT/GPS):
    barra ACELERANDO (azul) / FREANDO (vermelho) / aliviando (cinza) com tempo e % da volta atual × última × melhor e o
    rótulo «pela força G — pé no fundo de verdade só com o sensor da FuelTech». O selo REPLAY (hoje x 360 do mesmo vão;
    catraca tv-honesta só trava o tamanho 11px×escala) vai para o canto de cima à esquerda do VÍDEO no modo replay.
  · Faixa: anteriores em linha sólida violeta/rosa/verde-água (a mais velha mais apagada), legenda com o nº de cada.
  · Código: CSS do modo TV perto das l. 8419–8460 (faixa/quadro) e 9421–9437 (selo); pintura em quadro() l. 8768
    (window.__tvGps.blocos = blocos.pacote(...)), desenharFaixa l. 8936, FX l. 8914. Cópia .bak do mockup ANTES de mexer.
- 07/11 ~00h1x: ponto de parada RETOMAR 1106-2350 (passe ~/.claude/retomadas/20261106-2350-p1fast.md). Próximo: aplicar a divisão nova na tela (bloco acima).

## RETOMADA 1106-2350 (06/11 23h52, conversa nova depois do /clear)
- Passe × conferido agora: mockup intacto (9492 l, último commit bfa3f3d33 de 02/11, sem diff); scratchpad da sessão 3f8b25fb
  existe com foto-tv-replay.cjs, foto-tv.cjs, tv-antes-replay.png; emissor pid 51814 e servidor :5199 pid 77825 vivos;
  território sem reserva sobre esta worktree. Obs.: os blocos «07/11 ~00h0x/00h1x» acima foram escritos 06/11 ~23h4x (hora errada).
- Agora: PASSO (2) tela — cópia .bak-20261107-6itens do mockup e divisão nova só no CSS/JS do modo TV.
- 06/11 ~23h55 — CORREÇÃO DELE sobre a linha de posição, palavras dele: "você botou a linha dentro do desenho da pista, não
  precisa [...] esquece o quadro da pista, embaixo dele, você vai fazer uma linha que vai pegar de um lado ao outro ali do
  quadro da pista, mas embaixo, sem interferir no quadro [...] é como se fosse um zoom da pista, no meio você bota uma bola
  pequena, do tamanho da bolinha que você está usando na pista [...] ela desliza na horizontal [...] e aí você bota um Ghost
  [...] na melhor volta, não na última, na melhor volta, onde ele estava naquele ponto da pista".
  (A tela ainda não tinha a linha; o traço dentro da pista é o rastro da volta, que já existia.)
  → ANEL SAI, entra FANTASMA = a melhor volta naquele ponto. Meio da linha = média das voltas válidas ali (sem bordas da pista
  no projeto; com 1 volta válida o fantasma fica no meio). cerebro-tv-blocos-gps.js: posicao.carroM (bolinha), ghost {volta,m},
  meio {voltas, mediaContraMelhorM}; desvioM (carro × melhor) mantido. Cópias antes: scratchpad 8e0f9ee9
  (cerebro-tv-blocos-gps.js.antes-fantasma, prova.antes-fantasma.mjs, CONTRATO.antes-fantasma.md).
  Prova 41/41 (sai o teste do anel; entram fantasma=melhor, bolinha−fantasma=desvio, volta 2 com 1 válida → fantasma 0,
  volta 4 fantasma sai do meio, fantasma × conta no chão). Mutações: fantasma sempre 0 → 38/41; média com sinal trocado → 40/41.
- 06/11 ~00h0x (real ~23h58) — MEDIDO para a tela (scratchpad 8e0f9ee9: medir-mapa.cjs, medir-pista.cjs; Chrome sem janela 9340):
  · bolinha do carro no mapa hoje = live-core 19,9 px na tela 1920 (13,3 px do quadro 1280; escala 1,5); ponto branco 7,3 px.
    → a bolinha da linha nova usa ~13 px de diâmetro no quadro (pedido dele: "do tamanho da bolinha que você está usando na pista").
  · pista (tinta, com o traço de 30 × 0,448) dentro do mapa atual 320×259 px: x 22–286, y 29–250 (264×220 px).
    Em unidades do viewBox (130 110 580 660, meet → k 0,39273, sobra x 46,1): x 68,6–741,4, y 184,9–745,8.
    Mapa novo 512×313 → viewBox do modo TV ≈ "-81.3 168.05 972.6 594.6" (3% de folga) = pista 1,35× maior.
    RISCO a conferir na foto: .track-transformed usa transform-origin em px com transform-box:view-box — trocar o viewBox pode
    deslocar o giro; medir de novo a caixa da pista depois da troca (medir-pista.cjs) antes de seguir.
  · Mockup AINDA intacto (cópia em _versoes/mockup-command-box-vista-piloto.bak-20261107-6itens.html).
- 06/11 23h59: ponto de parada RETOMAR 1106-2359 (passe ~/.claude/retomadas/20261106-2359-p1fast.md). Próximo: empacotar o cérebro do app + smoke:tv-app, depois a tela (CSS/JS do modo TV).

## RETOMADA 1106-2359 (07/11, conversa nova depois do /clear)
- Passe × conferido agora: mockup intacto (9492 l, último commit bfa3f3d33 de 02/11; cópia _versoes/…bak-20261107-6itens
  idêntica pelo cmp); fonte do cérebro + prova + contrato + package.json ainda fora de commit (diff de 7 arquivos);
  scratchpads 8e0f9ee9 e 3f8b25fb existem com as réguas de foto/medida; emissor pid 51814 e servidor :5199 pid 77825 vivos;
  território sem reserva sobre esta worktree.
- Agora: PASSO 1 (empacotar o cérebro do app + smoke:tv-app) e PASSO 2 (tela).
- 07/11 — PASSO 1 FECHADO: node ios/p1fast-tv/tools/empacotar-cerebro.mjs (impressão 4664c7804d228963) → smoke:tv-app 40/40;
  tests/node-smoke-tv-tempo-nuvem-posicao.mjs 41/41.
- 07/11 — PASSO 2 TELA ESCRITA no mockup (só modo TV; cópia antes = _versoes/…bak-20261107-6itens.html):
  · CSS: vídeo 4.5/8.12/40/40 e mapa 4.5/48.6/40/43.5 (!important só em html.modo-tv); quadro e faixa left 45.5% w 54.4%;
    qc-topo gap 12px; qc-pe com quebra de linha (o «Soma · Ideal pelos trechos» passava 41 px da borda — medido); CSS novo de
    .tv-posicao / .tv-nuvem / .tv-glass / .fx-ant; selo REPLAY no canto do vídeo (x 66, y 66; catraca 11px×escala mantida).
  · JS: viewBox do mapa só na TV = "-81.3 168.05 972.6 594.6" — medido (medir-pista.cjs, cache-buster): svg 511×313 do quadro,
    pista x 88,4–423,9 · y 18,2–295 (centrada, escala 0,599 = 1,34× a de antes, traço inteiro dentro) → o giro NÃO deslocou.
    Pintura nova no módulo TV-GPS: desenharPosicao (bolinha/fantasma fixos no DOM, deslizam), desenharNuvem, desenharGlass;
    desenharFaixa com as anteriores (cor por n%3, opacidade 0,9/0,62/0,38, legenda «vN», «*não vale»). Nenhuma conta nova.
  · Foto replay volta 4 (scratchpad 17d160f5: tv-depois-replay.png; foto-tv-replay.cjs agora mede cortes, letra e sobreposição):
    0 cortes, letra mínima 6,5 px, única sobreposição = selo×vídeo (de propósito); fora da caixa só o qc-pe (corrigido acima,
    NÃO refotografado ainda). Glass, nuvem, selo, mapa maior e quadro estreito OK na foto; a linha de posição e a legenda das
    anteriores ficam sob a barra do replay PAUSADO → conferir com o replay tocando (barra some) ou ao vivo (foto-tv.cjs).
- Próximo: refotografar (qc-pe + linha de posição + legenda da faixa), rodar as 6 catracas do passo 3 do passe, abrir a aba dele.
- 07/11 00h0x: ponto de parada RETOMAR 1107-0008 (passe ~/.claude/retomadas/20261107-0008-p1fast.md). Próximo: refotografar (qc-pe, linha de posição, legenda da faixa), 6 catracas, abrir a aba dele.

## RETOMADA 1107-0008 (07/11 00h10, conversa nova depois do /clear)
- Passe × conferido agora: mockup com a tela escrita (9684 l, fora de commit; último commit dele bfa3f3d33 de 02/11);
  scratchpad 17d160f5 existe com foto-tv-replay.cjs, foto-tv.cjs, medir-pista.cjs, tv-depois-replay.png; emissor pid 51814 e
  servidor :5199 pid 77825 vivos; território sem reserva sobre esta worktree.
- Agora: refotografar (qc-pe, linha de posição, legenda da faixa), 6 catracas, abrir a aba dele.
- 07/11 00h1x–00h2x — TELA DOS 6 ITENS FECHADA E PROVADA (TV web de DEV):
  · Foto replay volta 4 TOCANDO (foto-tv-replay.cjs ganhou 5º arg «tocando» e a medida POSICAO; cópia em medicoes-tela/):
    0 cortes, 0 fora da caixa (qc-pe agora dentro), letra mín 6,5 px, única sobreposição selo×vídeo (de propósito); linha de
    posição e legenda V3/V2/V1 da faixa vistas. Pausado: desenho = número do cérebro (carro 1,6→1,6 m; fantasma 0→0).
  · Etiqueta «v3» sobre o fantasma encostava no texto de cima → saiu; a palavra «fantasma» da legenda leva a cor do fantasma.
  · Fantasma DOURADO → CREME #F5F0E0: freio × dourado = 7,8 para daltônico (deutan); creme ≥ 23,4 contra freia/acelera/alivia
    (comissao/medicoes/linha-posicao/cores-fantasma.py + .saida.txt; controle repete 7,8 e par igual = 0). Achado aberto:
    acelera #38BCFF × alivia #9AA3B2 = 15,6 (pior tipo), abaixo de ~20 — declarar no anexo, não mexido.
  · Catraca gps-tv REPROVOU (105/1: «camada não conta… Math.sqrt») → triagem = SISTEMA (a tela fazia raiz para a opacidade
    da nuvem). Conserto: o cérebro entrega a intensidade 0–1 em cada casa (celulas[i][3]); a tela só pinta. Cópias antes:
    scratchpad 90a17e4b/antes-intensidade/. Prova nova na tv-tempo-nuvem-posicao (42/42); mutações linear e sem-campo → 41/42;
    cópia sem mutação 42/42. App reempacotado (impressão 997f6698c87b092e) → smoke:tv-app 40/40.
  · Linha de base 07/11 00h2x: arquitetura 48/0, gps-tv 106/0, tv-tempo-nuvem-posicao 42/42, tv-app 40/40, tv-faixa-volta 37/0,
    tv-quadro-curvas 35/0, tv-video 60/0, tv-replay 65/0, tv-blocos-gps 26/0, tv-apice 16/0, tv-honesta 47/0.
  · Aba dele aberta (chrome-dev.sh abrir …?tv=1&canal=cockpit-bubi-dev-appletv&x=…).
  · PRÓXIMO: revisão da PROPOSTA/ANEXO/painel p1fast-tvbox-visoes-2307 pelos 19 apontamentos do REVISOR-2 + o que ele decidiu
    23h55 (fantasma = melhor VOLTA válida, linha FORA do mapa, sem bordas → P7 recomendar C; P6 origem certa = painel
    p1fast-item3-decisoes-0353 P2, TV do navegador, recibo em DEV no ramo claude/relogio-gps-20261106 — conferido na fonte;
    P8/§5/1b: «pedal» → G longitudinal; fantasma creme na TV web; «barras de 12 m» = entrada/saída do trecho, 30 m do ápice,
    docs/_archive/backup-migrations-pre-renumeracao-2026-06-14/0029_seed_brasilia_segments_v2.sql:2-4; 1b reescrita inteira;
    contexto do painel «Nada de código mudou» ficou FALSO — a TV web mudou). Depois REVISOR-3, abrir painel + páginas, monitorar.
- 07/11 00h2x: ponto de parada RETOMAR 1107-0023 (passe ~/.claude/retomadas/20261107-0023-p1fast.md). Próximo: revisão PROPOSTA/ANEXO/painel pelos 19 itens do REVISOR-2, REVISOR-3, abrir painel.

## RETOMADA 1107-0023 (07/11, conversa nova depois do /clear)
- Passe × conferido agora: mockup com a tela dos 6 itens (9685 l, fora de commit; último commit dele bfa3f3d33 de 02/11);
  PROPOSTA/ANEXO/painel ainda nas versões de 06/11 23h05–23h08 (antes do REVISOR-2 das 23h24); emissor pid 51814 e servidor
  :5199 pid 77825 vivos; território sem reserva sobre esta worktree.
- Agora: corrigir PROPOSTA, ANEXO e painel pelos 19 itens do REVISOR-2 + decisões dele 23h55 (cópias em _versoes/ antes).
- 07/11 ~00h4x — FEITO: cópias *.bak-20261107-0024-antes-rev2.* em _versoes/; PROPOSTA-app-tvbox.html REESCRITA (veredito com a TV do
  navegador; 6 linhas de 1 frase; cartão 2 sem «no Mac» duplo; «Depende de você» separa conta própria × porta; rodapé com origem
  de 137/6 (07 §1), notas 4–8 mais comum 7 (08 §2), ~0,7 s (08 §1), 6 itens (esta ficha + provas de 07/11)).
  Provas rodadas 07/11: smoke:tv-app 40/40 (impressão 997f6698c87b092e), smoke:tv-tempo-nuvem-posicao 42/42; Swift do app lê 0 dos
  blocos novos (controle «freadas» = 4 arquivos). Foto refeita: medicoes-tela/foto-tv-replay-tocando-20261107.saida.txt
  (avisos/erros 0; única sobreposição vídeo×selo; POSICAO carro 21,9 m → desenho 5 m na ponta, fantasma 0,2 m).
- FALTA (roteiro pronto, conferido na fonte nesta rodada):
  ANEXO: kicker «6 e 7 de novembro»; l.45 tirar «Nada de código mudou» → «em 07/11 a TV do navegador de DEV ganhou os seus 6 itens
  (item 1c); nada no ar»; 1b REESCRITA: embaixo do quadro do mapa sem tocar nele (23h55), esquerda/direita de quem anda, fixas
  (sem bordas não há por fora/dentro), bolinha 13 px = carro, FANTASMA = melhor volta VÁLIDA no mesmo ponto, meio = média das
  válidas, pontas ±5 m (POSICAO_LIMITE_M), >25 m não entra (POSICAO_LONGE_M); cor pelo G LONGITUDINAL (sem sensor de pedal):
  vermelha #FF5A4E G≤−0,10 (G_FREIO cerebro-gps-tv.js:65), azul #38BCFF G≥0 (TEMPO_ACEL_G cerebro-tv-blocos-gps.js:78, porquê
  :34-41), cinza #9AA3B2 entre; verde do rastro só de +0,10 (declarar); fantasma creme #F5F0E0 vazado; no app só sob o mapa da
  VOLTA (CARRO = mapa das pancadas, sem linha). Tabela: barras de 12 m = entrada/saída do trecho, 30 m do ápice
  (docs/_archive/backup-migrations-pre-renumeracao-2026-06-14/0029_seed_brasilia_segments_v2.sql:2-4); leque 1,07 m = teto do
  erro relativo (soma piloto+GPS); V4 → «média e fantasma só de volta válida»; cores (pior tipo, cores-fantasma.saida.txt):
  creme × freio/acel/alivio 26,5/31,6/23,4, controle freio×dourado 7,8, acel×freio 45,8, ACEL×ALIVIO 15,6 (<~20, declarar).
  Honestidade: sem bordas não diz distância do muro; deriva entre dias não medida; vermelho fura 09/07 → P8.
  NOVO 1c (tabela 6 itens: como ficou na TV web × onde entra no app: faixa 3 voltas violeta/rosa/verde-água → VOLTA; mapa 1,34×;
  vídeo 16:9 40% → app sem vídeo (item 10); linha → VOLTA; quadro «Tempo da volta · pela força G» → VOLTA ou STINT; nuvem G →
  CARRO). Erro 1 «sem frear» → «sem freada detectada». §5: origem + cores-bolinha.py/cores-fantasma.py; linha Freio/acelera →
  #FF5A4E/#38BCFF/#9AA3B2 «família do G longitudinal»; linha nova fantasma creme; declarar «uma família de cor por tela» (08:137-139)
  mantida no mapa e a linha de posição fora do mapa por ordem dele; ciano #7DD3FC × azul #38BCFF = 4,4 → no app escolher um azul só.
  §9: passo 1 + porta só de leitura; base fluida DENTRO da VOLTA; VOLTA com a linha «como na TV do navegador, sem bordas (P7)».
  Rodapé: «cópias de cada versão antes de cada revisor: _versoes/».
  PAINEL (json): contexto sem «Nada de código mudou» (TV web mudou, nada no ar); P1 B consequência «linha como na TV do navegador»,
  C «(se a pergunta 3 for Sim)»; P2 contexto «três melhor no cérebro, o app mostra duas» + «fantasma da linha»; P6 historico =
  painel p1fast-item3-decisoes-0353 P2 (perguntar-historico.jsonl:2914), TV do NAVEGADOR, recibo já em DEV no ramo
  claude/relogio-gps-20261106 (fora do main), Apple TV ficou fora; pergunta = o APP também manda? A sim/B só navegador/C adiar (rec.);
  P7 recomendar C (já é assim na TV web), evidência «1,07 m soma piloto+GPS», A/B sem «recomendada»; P8 «pedal»→G longitudinal,
  evidência cores novas (acel #38BCFF × freio 45,8; creme ≥23,4; acel×alivio 15,6), consequência «linha, quadro de tempo, FREADA».
  Depois: REVISOR-3 (general-purpose, só leitura) → corrigir → abrir painel+PROPOSTA+ANEXO → monitorar.sh p1fast-tvbox-visoes-2307.

## RETOMADA 1107-0030 (07/11, conversa nova depois do /clear)
- Passe × conferido agora: ANEXO (23h07) e painel (23h08) idênticos às cópias _versoes/*.bak-20261107-0024-antes-rev2.* (cmp);
  PROPOSTA reescrita 00h28; emissor pid 51814 e servidor :5199 pid 77825 vivos; território sem reserva sobre esta worktree.
- Agora: aplicar o bloco «FALTA» no ANEXO e no painel → REVISOR-3 → abrir painel + PROPOSTA + ANEXO → monitorar.
- 07/11 00h3x — FEITO o bloco «FALTA»: ANEXO (kicker, l.45, 1b reescrita com fonte de cada régua — fantasma = melhor VÁLIDA
  cerebro-tv-blocos-gps.js:521/601; cores de COR_FASE do mockup:8960; 1c nova com os 6 itens; erro 1; §5 com «pior tipo» declarado
  e linha nova do fantasma creme; §9 com porta só de leitura no passo 1 e base fluida dentro da VOLTA; rodapé) e painel (contexto,
  P1 B/C, P2, P6 reescrita — recibo conferido em git show claude/relogio-gps-20261106:web/cockpit/cloud-bridge.js:242-258, fora do
  main e deste ramo; histórico jsonl:2914 —, P7 recomenda C, P8 sem «pedal»). PROPOSTA: caminho diz quais itens moram na VOLTA.
  Medição nova: comissao/medicoes/linha-posicao/contraste-linha.py + .saida.txt (controles 6,6/5,5/17,9 repetiram; azul 9,5, cinza 8,0).
  Achado declarado: sem o zero do G a bolinha fica creme como o fantasma (só a forma separa). Provas de novo: tv-app 40/40, 42/42.
  Cópias antes do revisor 3: _versoes/*-antes-revisor3-20261107-0037.*. REVISOR-3 lançado (general-purpose, só leitura).
- 07/11 00h4x — QUEIXA DELE (palavras): "a linha embaixo que é o zoom da pista com a bolinha mostrado exatamente onde ele está
  na pista naquele momento não está funcionando." → a linha de posição da TV do navegador NÃO está aceita; «pronta e provada»
  na PROPOSTA (linha TV do navegador), no ANEXO (1b/1c) e no painel (contexto, P1 B, P7 C) fica SUSPENSO até o conserto.
  Pista de partida (não investigada): a foto de 07/11 já mostrava POSICAO carroM 21,9 m → desenho preso na ponta (5 m), o que
  não cabe numa pista (leque entre voltas válidas 1,07 m) — suspeita de casamento errado do ponto (desvioLateral/linhaDe com q.p)
  em cerebro-tv-blocos-gps.js:455-479, ou volta 4 do box. Página dele: localhost:5199/…mockup…?tv=1&canal=cockpit-bubi-dev-appletv;
  meu controle (chrome-dev.sh, porta 9340) tem a mesma página aberta. REVISOR-3 foi lançado ANTES da queixa (resultado fica na
  conversa antiga): depois do conserto, rodar o REVISOR-3 de novo sobre as 3 peças.
- 07/11 01h06 — ELE CORRIGIU O CONCEITO (com foto da TV do navegador; palavras dele, essenciais): "é como se tirasse uma faixa na
  perpendicular da pista onde o carro está naquele momento [...] se ele está lá na reta do box e ele está no centro da pista a bolinha
  fica no centro; se o carro vai um pouquinho para a direita, a bolinha vai para a direita [...] um zoom da pista, mas só na faixinha
  [...] se ele está freando a bolinha fica vermelha, se ele acelera a bolinha fica azul. Se ele passou o melhor trecho, a parte exterior
  dela pisca em verde. Então ele está ligado com o mapa da pista: na medida em que ele está fazendo uma curva, que ele vai mais para a
  esquerda, a bolinha vai lá na esquerda [...] metade esquerda [...] mais para fora ela vai andando para a esquerda. Não precisa dessa
  linha cinza que você está colocando na pista. Além disso, um outro ponto pequeno, não é nem uma bola, um bullet, que representa o
  ghost, onde ele estava, ele fica atrás dessa bola, na melhor passagem, naquele ponto [...] tirando os slides da pista [...] na
  velocidade de 25 Hz / 20 Hz do GPS."
  → O QUE EU TINHA FEITO ESTAVA ERRADO NO CONCEITO: eu media o lado contra o traçado das outras voltas (meio = mediana das válidas).
    O certo é a posição ABSOLUTA na largura da PISTA DESENHADA NO MAPA.
  → FONTES CONFERIDAS: pista do mapa = #track (linha central oficial) com asfalto stroke 22 e zebra/escape 30 (mockup:3559-3561);
    o GPS já vira unidades do mapa no cérebro (geoParaCommandBox, cerebro-gps-tv.js:44; fracDe de ../pista-cb-polyline.js:45).
    «linha cinza» do mapa = path .tv-ultima (última volta, branco 30%, mockup:8340 e 8661); a reta que corta o miolo na foto dele é o
    salto do emissor quando a gravação recomeça.
  → PLANO (DEV, uma peça por vez, cópias antes):
    1. CÉREBRO (blocoPosicao): projetar o último ponto do carro (x,y do mapa) na linha central oficial (a MESMA de #track: conferir
       que pista-cb-polyline.js = o d do #track) → desvio com sinal (esquerda/direita de quem anda) em unidades do mapa → posição
       −1..+1 = desvio ÷ meia largura do ASFALTO (11 unidades; constante única com catraca contra mockup:3561) + metros (escala da
       volta, uPorM). FANTASMA = desvio, no mesmo ponto da linha central, da MELHOR PASSAGEM daquele trecho (palavra dele hoje:
       «melhor passagem»; antes, 23h55, «melhor volta» — trocar é uma linha; dizer qual ficou). PISCA VERDE = trecho que acabou de
       fechar com tempo melhor que o melhor trecho (trechos.melhoresS no snapshot, cerebro-gps-tv.js:520) → campo verdeAte (ms).
       Fase (cor) continua faseG. Tirar POSICAO_MEIO_M/mediana (conceito errado) — cópia em _versoes/antes-meio-mediana-20261107/.
    2. TELA (só modo TV): faixa = a largura do asfalto (pílula como na foto dele), SEM linha cinza no meio; bolinha (18 px) vermelha/
       azul/cinza pela fase, anel externo pisca verde enquanto verdeAte; fantasma = PONTO pequeno (bullet ~6 px) ATRÁS da bolinha;
       legenda «esquerda / centro / direita» da pista. Mapa: tirar o path .tv-ultima.
    3. PROVA: casos com o carro empurrado de lado (centro → 0; +5 m → lado certo e proporcional); controle: o mesmo ponto na outra
       mão inverte o lado; contraprova reprova no código antigo; catracas da linha de base; app reempacotado + smoke:tv-app.
    4. MEDIR AO VIVO na página dele (chrome-dev.sh js, amostra rápida — cada leitura ~14 s, usar Promise com setInterval DENTRO da
       página como na 1ª amostra) e abrir a aba dele (chrome-dev.sh abrir).
    5. Depois: textos da PROPOSTA/ANEXO 1b/painel (P7 perde sentido: a linha usa a pista do mapa) → REVISOR-4 → painel → abrir.
  → Ressalva a declarar: a posição vale o quanto o desenho oficial casa com o GPS (o carro ficava a ~9,5 m da linha central na medida
    de 06/11, linha-posicao/medir-linha-posicao.saida.txt (2)) — medir isso nas unidades do mapa antes de prometer «exatamente».

## RETOMADA 1107-0111 (07/11, conversa nova depois do /clear)
- Passe × conferido agora: emissor pid 51814 e servidor :5199 pid 77825 vivos; território sem reserva sobre esta worktree; a polilinha
  oficial (pista-cb-polyline.js) regenerada do #track ATUAL do mockup dá o MESMO md5 (f4041eee…) — a linha central do cérebro = a do mapa.
- Cópias antes desta rodada: _versoes/antes-pista-do-mapa-20261107/ (cérebro, prova, mockup, cerebro-tv.js do app).
- MEDIÇÃO nova (medicoes-tela/pista-do-mapa/medir-asfalto.mjs + .saida.txt, gravação 31/10): 1 unidade do mapa = 1,59 m no chão
  (comprimento do #track 3354,6 u × volta de 5341 m); o asfalto DESENHADO (traço 22) tem ~35 m de largura no chão; nas voltas 1–3
  100% dos pontos do carro caem dentro do asfalto desenhado (|lado| mediana 3,5 u, p90 7,9 u, máx 10,7 u de 11); volta 4 (box) 78%.
  O padrão de lado por 1/20 da volta se REPETE nas 3 voltas (−5 −5 … +6 −6 −7): é o traçado do piloto somado ao erro do desenho —
  sem as bordas reais não dá para separar os dois. Entre voltas o carro muda ~0,7 u (1,07 m): o fantasma vai ficar quase atrás da bolinha.
- 07/11 01h3x — PASSO 1 (CÉREBRO) FEITO E PROVADO: cerebro-tv-blocos-gps.js — blocoPosicao reescrito (posição = lado do último ponto
  contra a linha central OFICIAL POLILINHA ÷ ASFALTO_MEIA_U=11 → carro {u, frac −1..+1, m, lado, alem}; fora de ESCAPE_MEIA_U=15 =
  sem bolinha, motivo «fora da pista do mapa (box ou saída)»; fantasma = MELHOR PASSAGEM do trecho em curso (ghost {volta, como,
  trecho, u, frac, m}; sem trechos = melhor volta) no mesmo corte p (pontoNoCorte, janela 0,005); verde {trecho, nome, ganhouS, desdeS}
  por VERDE_S=4 s depois de fechar trecho melhor que s.trechos.validas.melhoresS). Saíram POSICAO_*/desvioLateral/mediana (cópia em
  _versoes/antes-pista-do-mapa-20261107/). Novo: casa.posicao(s) = só este bloco, para a TV pintar no compasso do GPS (lê o último
  ponto do MESMO array perfilAtual; 0,013 ms por chamada no node — medicoes-tela/pista-do-mapa/olhar-posicao.mjs).
  Prova tests/node-smoke-tv-tempo-nuvem-posicao.mjs seção 4 reescrita: 54/54 (régua da fonte = <path id="track"> e traços 22/30 do
  mockup lidos pela prova; lado conferido NO CHÃO com fix empurrado 5 m esq./dir.; fantasma × ponto mais perto da volta; verde ×
  tempos das voltas; controles que devem faltar: box, +20 u, volta 1 sem fantasma/verde, buraco no GPS). Triagem de 2 reprovações:
  as 2 eram régua minha (igualdade exata de ponto flutuante; controle do verde contava instantes no box sem bolinha). Contraprova:
  BLOCOS=<cópia antiga> → saída 1 (quebra). Arquitetura 48/0.
  Na gravação de 31/10: carro × fantasma |Δfrac| mediana 0,03 (o fantasma fica quase atrás da bolinha, como ele descreveu).
- FALTA (na ordem): (2) TELA do modo TV no mockup (desenharPosicao ~l.8985: pílula = asfalto, sem linha cinza/tics; bolinha 18 px
  pela fase com anel verde piscando enquanto posicao.verde; fantasma = bullet ~6 px ATRÁS (z-index menor); legenda «esquerda · centro
  · direita da pista do mapa»; laço próprio setInterval 40 ms chamando blocos.posicao(sDoUltimoQuadro) — guardar s no quadro();
  tirar o path .tv-ultima do desenharRastro SÓ no modo TV) → (3) catracas da linha de base + reempacotar o app (npm run smoke:tv-app)
  → (4) medir ao vivo na página dele + chrome-dev.sh abrir … → (5) textos PROPOSTA/ANEXO 1b/painel (P7 perde sentido) → REVISOR-4 →
  painel → abrir → monitorar.sh p1fast-tvbox-visoes-2307.

## RETOMADA 1107-0120 (07/11, conversa nova depois do /clear)
- Passe × conferido agora: prova do cérebro 54/54 (rodada de novo); emissor pid 51814 e servidor :5199 pid 77825 vivos (curl 200);
  território sem reserva sobre esta worktree; mockup e cerebro-tv.js do app idênticos às cópias de 01:15 (_versoes/antes-pista-do-mapa-20261107/,
  cmp) — a TELA ainda desenha a versão antiga e o app ainda leva o cérebro antigo.
- Agora: PASSO 2 (tela do modo TV) → catracas + reempacotar → medir ao vivo → textos → REVISOR-4 → painel.
- 07/11 — PASSO 2 (TELA) FEITO EM DEV: mockup-command-box-vista-piloto.html (só modo TV) — CSS .tv-posicao: pílula .ps-pista = asfalto
  (gradiente do #asphalt), sem .ps-linha/.ps-tic; bolinha 18 px pela fase; fantasma = bullet 6 px creme cheio, z-index 1 (atrás);
  anel verde ::after pisca (.ps-verde, 0,5 s) enquanto posicao.verde; deslize .2s (o canal entrega 5 pacotes de 5 pontos/s).
  desenharPosicao nova (x = 50 + frac×50; legenda «fantasma = <como> <trecho> (vN)»; texto pelo carro.lado/carro.m; vazio = motivo;
  rodapé «esquerda · centro · largura da pista desenhada no mapa · direita»); laço setInterval 40 ms → blocos.posicao(sPos) (sPos e
  cerebroDoPos guardados no quadro()); desenharRastro sem o path .tv-ultima SÓ no modo TV.
  Catracas da linha de base, todas sem falha: arquitetura 48 · gps-tv 106 · posição 54 · faixa 37 · quadro 35 · vídeo 60 · replay 65 ·
  blocos 26 · ápice 16 · honesta 47. App: empacotar-cerebro (impressão b8a188aa6ddf924b; só a linha da impressão mudou) → smoke:tv-app 40/40.
  O app NÃO recebe a posição: o pacote tem 0 blocoPosicao (controle medirFrenagem 2) — entrada-cerebro.js não importa os blocos.
- MEDIDO AO VIVO (meu controle, aba x=1794025530, versão com deslize .08s): carro apareceu 57,8 s depois de abrir (cruzou a linha);
  20 s: 501 leituras, 0 sem bolinha, 0 lado incoerente com o texto, cores azul 391 / cinza 36 / vermelho 74, .tv-ultima 0, linhas cinza 0,
  bolinha muda 5,0 vezes/s (= 5 pacotes/s) → deslize virou .2s. Fantasma/verde ainda não vistos (falta volta fechada na aba).
  EM SEGUNDO PLANO: medição longa (scratchpad desta sessão, medir-pos3.js → medida3.txt; aba x=1794025733 com o deslize .2s) espera
  o fantasma aparecer (até 420 s) e amostra 30 s: fantasma visível / escondido atrás da bolinha, anel verde.
- TEXTOS (passo 5) — cópias feitas: _versoes/*-antes-linha-do-mapa-20261107.* (PROPOSTA, ANEXO, painel). Ainda NÃO editados. A fazer:
  PROPOSTA l.63 ainda diz «as contas deles já vão no cérebro que o app empacota» (FALSO; o rodapé l.82 já diz o contrário — sobra do
  erro 1 do REVISOR-3); ANEXO 1b (l.61-77) inteira no conceito antigo (meio = mediana, ±5 m, fantasma vazado) → reescrever pela pista
  do mapa; tabela: trocar a linha (2) pela medida nova (|lado| mediana 3,4–3,6 u ≈ 5,6 m, p90 ~7,9 u, máx 10,7 u, 100% no asfalto
  nas voltas 1–3; volta 4 78% — medicoes-tela/pista-do-mapa/medir-asfalto.saida.txt) e declarar que os 9,3–9,7 m antigos são contra
  OUTRO desenho (pista-oficial-brasilia.js do cockpit, geoParaDesenho), não o mapa da TV; escala 1 u = 1,59 m, asfalto ~35 m.
  Painel: contexto (l.6), P1 B consequência, P7 reescrita «as bordas reais entram depois?» (A satélite · B aprender · C ficar com a
  pista do mapa, recomendada — é o conceito dele de 07/11). olhar-posicao.mjs falhou ao rodar sem argumento (raiz undefined): ver
  como a sessão anterior chamou (precisa do caminho da worktree) e guardar .saida.txt para citar o |Δfrac| 0,03.
- 07/11 01h31 — ponto de parada RETOMAR 1107-0131 (passe ~/.claude/retomadas/20261107-0131-p1fast.md). Próximo: item 1 do passe.

## RETOMADA 1107-0131 (07/11, conversa nova depois do /clear; escrita antes das 01h38)
- Passe × conferido agora: medida3.txt VAZIO (a medição longa morreu com a conversa anterior); emissor pid 51814 e servidor :5199
  pid 77825 vivos (curl 200); aba x=1794025733 segue aberta no meu controle; território sem reserva sobre esta worktree.
  Impressão: mockup 4d63053e…, cérebro 0821577f…, cerebro-tv.js do app 29d9f4f9… (tudo ainda fora de commit: auto-save f1a571be6 00:51).
- Agora: rodar a medição de novo (fantasma/anel verde) → textos → REVISOR-4 → painel → abrir.
- 07/11 até 01h42 — FEITO NESTA RETOMADA:
  · medição ao vivo refeita (aba x=1794025733, versão de antes do conserto): 751 leituras/30 s, 0 sem bolinha, 0 lado incoerente,
    5,0 mudanças/s, fantasma visível 395, escondido 0, anel verde 100 — medicoes-tela/pista-do-mapa/medir-pos-aovivo.saida.txt.
    TRIAGEM: (a) verde «−16,51 s» = erro 1 já listado (a v1 da aba era a saída do box, 185,227 s, contada como válida; trecho 1 = 21,894 s);
    (b) legenda «sem fantasma: falta uma volta válida fechada» com volta válida guardada = ERRO MEU → CONSERTADO: cérebro devolve
    semFantasma (cerebro-tv-blocos-gps.js:492-509), tela mostra o motivo (mockup:9018); prova 56/56 (2 controles novos; contra a cópia
    _versoes/antes-legenda-fantasma-20261107/ reprova 54/56, saída 1). Catracas da linha de base todas sem falha (arquitetura 48 · gps-tv 106 ·
    blocos 26 · faixa 37 · ápice 16 · quadro 35 · vídeo 60 · replay 65 · honesta 47); app reempacotado (impressão fed617f9ef2a9f82, só a linha
    da impressão mudou) → smoke:tv-app 40/40; pacote segue com 0 blocoPosicao (controle medirFrenagem 2).
  · olhar-posicao.saida.txt refeito com a chamada certa (node olhar-posicao.mjs <raiz>) e o roteiro agora sai 2 sem argumento.
  · PROPOSTA: frase falsa do pacote do app corrigida + rodapé 56/56. Painel: contexto, P2 (fantasma da linha fica na melhor passagem,
    palavra dele) e P7 reescrita «as bordas REAIS entram depois?» (C recomendada = ficar com a pista do mapa). JSON válido.
  · Registro de correções: entrada da mediana marcada SUPERADA; entrada de conduta do pacote completada; entrada nova da legenda.
  · ANEXO 1b: texto novo PRONTO num roteiro (.claude-exec/obra-plano-tvbox-app-20261106/anexo-1b-texto-novo.py; rodar da raiz da worktree, recebe 1 arquivo com a(s) linha(s) <tr> da medição
    ao vivo nova) — AINDA NÃO APLICADO, o ANEXO segue com o texto antigo.
  · EM SEGUNDO PLANO: medição de 6 min da versão NOVA (aba x=1794026270, só no meu controle; roteiro medicoes-tela/pista-do-mapa/
    medir-pos-aovivo-6min.js) gravando em /private/tmp/claude-501/-Users-imac-Projetos-p1fast-worktrees-tv-box-aovivo/ec344780-b5f8-4934-bcbf-75c4892736a7/scratchpad/medida4.txt — fantasma × bolinha com referência de volta de pista,
    legendas vistas, voltas do cérebro. A versão medida difere da atual só no comentário da linha 505 do cérebro.

## RETOMADA 1107-0142 (07/11, conversa nova depois do /clear; escrita 01h43)
- Passe × conferido agora: medida4.txt VAZIO (0 bytes — a medição de 6 min morreu com a conversa anterior); emissor pid 51814 e
  servidor :5199 pid 77825 vivos (curl 200); aba x=1794026270 segue aberta no meu controle; território sem reserva sobre esta worktree.
  Impressão: mockup 5e53605f…, cérebro 0b7f6ebb…, cerebro-tv.js do app 083f190a….
- Agora: medição de 6 min de novo, na aba x=1794026270 (já com voltas fechadas) → linha(s) <tr> → anexo-1b-texto-novo.py → REVISOR-4 → painel → abrir.
- 01h46 CORREÇÃO desta retomada: a medição de 6 min NÃO tinha morrido — às 01h43 ela ainda rodava; terminou 01h45 e gravou medida4.txt
  (7179 bytes). Guardada em medicoes-tela/pista-do-mapa/medir-pos-aovivo-6min.saida.txt. Versão da aba conferida na própria aba
  (chave semFantasma presente; controle x=1794025733 sem ela). Uma 2ª medição de 6 min (mesma aba) roda agora para pegar a v4.
- 01h53 2ª medição de 6 min (mesma aba, 01h43→01h49) guardada em medir-pos-aovivo-6min-b.saida.txt: legenda «a v3 passou fora da pista do
  mapa neste ponto» vista (364 leituras; v3 = saída do box contada como válida) e «a v2 não tem GPS neste ponto» (86) — FALSO: a v2 tinha
  GPS e era a entrada no box → CONSERTADO: texto «a vN não registrou passagem neste ponto» (cérebro, cópia em _versoes/antes-legenda-passagem-20261107/);
  prova 57/57 (controle novo), contraprova 56/57 saída 1; linha de base sem falha (arquitetura 48 · gps-tv 106 · blocos 26 · faixa 37 · ápice 16 ·
  quadro 35 · vídeo 60 · replay 65 · honesta 47); app reempacotado (impressão a26501a9ad140469, só a linha da impressão) → smoke:tv-app 40/40;
  pacote do app segue com 0 blocoPosicao (controle medirFrenagem 2). Registro de correções: entrada nova.
- 01h54 TEXTOS: ANEXO 1b APLICADO (anexo-1b-texto-novo.py com 3 linhas ao vivo: 30 s + 6 min + 6 min-b; exemplos trocados por casos vistos ao vivo:
  «Reta → CURVA 2 (v1)», «CURVA DO PLACAR melhor −0,58 s»; o «−0,23 s» antigo não tinha fonte achada). Cópia: _versoes/ANEXO-antes-1b-novo-20261107.html.
  PROPOSTA: rodapé 57/57 (cópia _versoes/PROPOSTA-antes-57-20261107.html). REVISOR-4 (Agent general-purpose, só leitura) RODANDO.
  Depois: corrigir o que ele achar → montar painel (montar-painel.py) → abrir aba nova + painel + PROPOSTA + ANEXO → monitorar.sh.
- 01h58 QUEIXA DELE: «porque a bolinha não está on line mostrando em que parte da pista ela está? está aparecendo aguardando o carro na pista».
  Conferido: (1) a aba DELE (Chrome pid 935, lida por JXA) era x=1794023877 = carregada 00:57:57, ANTES da linha nova → abri a nova
  (chrome-dev.sh abrir … x=1794027434; entra como aba quando ele for ao Chrome); (2) DEFEITO REAL na versão nova: blocoPosicao lê só
  s.perfilAtual, que o cérebro só cria depois de o carro cruzar a linha de chegada (cerebro-gps-tv.js:512 «inicioVoltaT != null»; push em :371-376)
  → página recém-aberta fica «aguardando o carro na pista» até 1 volta (medido 51–71 s nas 3 aberturas: esperouS das .saida.txt).
  Medição em 2º plano: scratchpad desta sessão (f6e3e1d7…/scratchpad/espera.txt) — tempo até a bolinha na aba x=1794027434.
  CONSERTO A FAZER (NÃO começado; esperar o REVISOR-4 acabar ou dar por perdido — medir e mexer no mesmo componente nunca juntos):
  cerebro-gps-tv.js: guardar pontoAgora {p,kmh,x,y,gl,ga,z} a cada ponto com pos, sem depender de inicioVoltaT; snapshot pontoAgora
  (só com guardarVoltas). cerebro-tv-blocos-gps.js blocoPosicao: q = último de perfilAtual OU s.pontoAgora; sem voltaAtual = só carro
  (ghost null, semFantasma «falta uma volta válida fechada», verde null). Prova: controle novo «antes da 1ª chegada a bolinha já mede»
  + contraprova no cérebro de hoje (cópia antes!) + linha de base + empacotar + smoke:tv-app; medir ao vivo numa aba recém-aberta.
  Depois: ANEXO 1b (dizer que a bolinha aparece antes da chegada; fantasma só com volta fechada) → REVISOR-4 DE NOVO (o 1º viu o cérebro
  antes deste conserto; se o relatório dele não estiver salvo em REVISOR-4-proposta.md, ele se perdeu) → painel → abrir → monitorar.sh.

## RETOMADA 1107-0158 (07/11, conversa nova depois do /clear; escrita antes da 1ª escrita de código)
- Passe × conferido agora: medição de espera TERMINOU (espera.txt: bolinha apareceu 70,4 s depois de abrir; canal com carro fresco
  em 0,2 s; 349 leituras «aguardando o carro na pista») → guardada em medicoes-tela/pista-do-mapa/espera-bolinha-antes.saida.txt
  (roteiro copiado em espera-bolinha.js). REVISOR-4: relatório NÃO salvo (sem REVISOR-4-proposta.md) → perdido, refazer no passo 4.
  Emissor pid 51814 e servidor :5199 pid 77825 vivos (curl 200). Território: nenhuma reserva sobre esta worktree.
  Impressão antes do conserto: cerebro-gps-tv.js 748f97b6…, cerebro-tv-blocos-gps.js 2fc4ef2c…, app cerebro-tv.js ba23453a…, mockup 5e53605f….
- Agora: conserto «bolinha antes da 1ª chegada» (cópia em _versoes/antes-bolinha-sem-volta-20261107/).
- 07/11 até 02h12 — FEITO NESTA RETOMADA (conserto «bolinha antes da 1ª chegada»):
  · cerebro-gps-tv.js: pontoAgora {p,kmh,x,y,gl,ga,z} (objeto ÚNICO mudado no lugar, como o perfil) a cada ponto com pos, sem
    depender de inicioVoltaT; ponto fora do mapa de Brasília zera p/x/y; snapshot.pontoAgora (só com guardarVoltas, senão null).
    Cópia idêntica no app do iPhone (ios/p1fast-ios/Resources/Cockpit/web/command-box/cerebro/cerebro-gps-tv.js, md5 54576184…).
  · cerebro-tv-blocos-gps.js blocoPosicao: q = último do perfilAtual (com volta em curso) OU s.pontoAgora; sem volta em curso =
    só o carro (ghost/verde null, «falta uma volta válida fechada»; com volta válida e sem volta em curso — não acontece — diz
    «o carro ainda não cruzou a chegada nesta tela», nunca «falta volta»).
  · PROVA tests/node-smoke-tv-tempo-nuvem-posicao.mjs 72/72 (15 controles novos, seção 4b: TV aberta a 30% da v3 só veria a
    chegada 110,10 s depois; bolinha ≤ 1 s; ≥ 400 leituras; lado = conta da fonte no lat/lng do canal ≤ 0,13 u; cor; anda; sem
    fantasma/verde; ponto vivo; fora do mapa some; ponto de agora = último do perfil; sem guardarVoltas = null; desde o box).
    Chave nova CEREBRO=<cópia> para mutação. TRIAGEM de 2 reprovações iniciais = RÉGUA (tolerância 0,1 < arredondamento 0,12;
    posição lida depois do laço). CONTRAPROVA: blocos antigos 63/72, cérebro antigo 61/72, ambos saída 1 (os 57 antigos passam).
  · Linha de base sem falha nova: arquitetura 48 · gps-tv 106 · blocos 26 · faixa 37 · ápice 16 · quadro 35 · vídeo 60 · replay 65 ·
    honesta 47 · gps-fonte-unica 28. pagina-volta 45/46 = a MESMA falha de antes (cerebro-pagina-volta.js do iPhone desatualizado
    desde 05/11, outra obra — não mexi). App reempacotado (impressão 540842060e8f0b92; diff = só pontoAgora + impressão) →
    smoke:tv-app 40/40; pacote segue com 0 blocoPosicao.
  · MEDIÇÃO AO VIVO NÃO VALEU: aba x=1794028022 (só no meu controle) carregou o cérebro VELHO do cache (snapshot sem pontoAgora;
    servidor já entregava o novo). Causa: python -m http.server sem Cache-Control. CONSERTO: servidor-sem-cache.py (nesta pasta),
    religado 02h11 (pid 35349, nohup; Cache-Control: no-cache, 304 conferido). As 3 abas velhas da TV no meu controle fechadas.
    A aba x=1794028022 segue aberta no meu controle (versão velha — fechar ou recarregar).
  · REVISOR-4 CHEGOU (da conversa anterior; revisou ANTES deste conserto): 4 ERROS + 8 AJUSTES de texto → REVISOR-4-proposta.md.
- PRÓXIMO: (1) abrir aba NOVA só no meu controle (CHROME_DEV_SEM_ABA=1 chrome-dev.sh abrir …&x=$(date +%s)) e rodar na hora
  medicoes-tela/pista-do-mapa/espera-bolinha-2.js (confere versaoNova=true) → guardar espera-bolinha-depois.saida.txt; repetir até
  pegar uma abertura com voltaAtual null (carro antes da chegada). (2) Aplicar os 4 ERROS + 8 AJUSTES do REVISOR-4 + ANEXO 1b
  «bolinha antes da 1ª chegada» + contagens novas (72/72; 63/72 e 61/72) — cópias antes em _versoes/. (3) REVISOR-5 (Agent
  general-purpose, só leitura) → corrigir → montar-painel.py → abrir aba nova da TV no Chrome dele + painel + PROPOSTA + ANEXO →
  monitorar.sh p1fast-tvbox-visoes-2307. Registro de correções: entrada do cache do servidor (CÓDIGO, ambiente de DEV).
- 07/11 02h14 — ponto de parada RETOMAR 1107-0209 (passe ~/.claude/retomadas/20261107-0209-p1fast.md). Próximo: item 1 do passe (medição ao vivo da versão nova).

## RETOMADA 1107-0209 (07/11, conversa nova depois do /clear; escrita antes da 1ª escrita)
- Passe × conferido agora: emissor pid 51814 vivo; servidor :5199 pid 35349 (servidor-sem-cache.py) entrega Cache-Control: no-cache e o
  cérebro com pontoAgora (7 ocorrências); aba velha x=1794028022 ainda aberta no meu controle (id 3998C4CC…) — fechar.
  Impressão: cerebro-gps-tv.js 54576184… (= cópia do iPhone), cerebro-tv-blocos-gps.js 10841e42…, app cerebro-tv.js c6d1a492…,
  mockup 5e53605f…. Território: nenhuma reserva sobre esta worktree. REVISOR-4-proposta.md existe (8.114 B).
- Agora: passo 1 do passe (medição ao vivo da versão nova numa aba recém-aberta) → textos → registro → REVISOR-5 → painel → abrir.
- 07/11 02h10–02h16 — FEITO NESTA RETOMADA:
  · MEDIÇÃO AO VIVO da versão nova: 1ª tentativa NÃO VALEU (aba x=1794028251 de novo com o cérebro do CACHE do Chrome: transferSize 0,
    snapshot sem pontoAgora; servidor sem cache sozinho não apaga a cópia já guardada) → renovada com fetch {cache:'reload'} dos 54 arquivos.
    2ª (x=1794028416): bolinha 2,4 s depois da carga, já na 1ª leitura, versaoNova=true, voltaAtual null (antes da 1ª chegada).
    Saída: medicoes-tela/pista-do-mapa/espera-bolinha-depois.saida.txt. Antes do conserto: 70,4 s.
  · Servidor 2 na porta 5198 (servidor-sem-cache.py 5198, pid 68114): origem nova = nada guardado no Chrome dele. Aberta no Chrome DELE
    (chrome-dev.sh abrir … :5198 … x=1794028477; foco preservado) e medida no meu controle: bolinha na 1ª leitura (7,8 s da carga),
    versaoNova=true, voltaAtual null. Fechadas no Chrome dele as 2 abas velhas abertas por esta janela (x=1794023877 e x=1794027434).
  · 02h1x PERGUNTA DELE: «qual a sua dificuldade de fazer a barra de posição na pista?» → respondida (lógica da 1ª chegada; conferência
    furada pelo cache/aba velha; volta de box válida = erro 1 aberto; pista sem bordas; conduta: medição/relatório demais antes de mostrar).
  · Registro de correções: 2 entradas novas (bolinha antes da 1ª chegada; cache do servidor de DEV). Cópia antes em _versoes/.
- 07/11 02h17–02h2x — TEXTOS (passo 2 do passe) APLICADOS por aplicar-revisor4.py (troca exata, para se não achar 1 vez):
  ANEXO 17 trocas (os 4 ERROS + 8 AJUSTES do REVISOR-4; bolinha antes da 1ª chegada com a medição nova; linha nova na tabela; 72/72 e
  contraprovas 63/72 · 61/72; linhas de hoje: posicao(s) :534, `cedo > 5` :369), PROPOSTA 3 trocas, painel 3 (contexto, P2, P7).
  Cópias antes: _versoes/*-antes-revisor4-20261107.*. Fontes reconferidas nesta rodada: smoke 72/72 (saída 0); contraprovas rodadas
  de novo 63/72 e 61/72 (saída 1, cópia de web/ no scratchpad); #track × linha de 17/05 rodado de novo e guardado em
  medicoes-tela/pista-do-mapa/comparar-track-x-1705.saida.txt (mediana 1,65 u, p95 6,49, máx 8,90; controle +5 u → 2,77);
  sequências v1/v2/v3 de medir-asfalto.saida.txt (diferença máx 2 u); «23,2 m (fora do asfalto)» na amostra 310 s da 6min;
  foto-tv-replay-tocando-20261107.saida.txt é das 00h30; pacote do app: blocoPosicao/tempoG/nuvemG/ladoNaPista 0, medirFrenagem 2,
  pontoAgora 13 (cérebro do GPS entra no pacote; a posição não). HTML sem tag fora de ordem; JSON válido.
  REVISOR-5 (Agent general-purpose, só leitura) RODANDO. Depois: corrigir → montar-painel.py → abrir painel + PROPOSTA + ANEXO
  (+ a aba da TV :5198 já está no Chrome dele) → monitorar.sh p1fast-tvbox-visoes-2307.

## ORDEM NOVA DELE — 07/11 ~02h25 (antes de ir dormir): «não pare e conclua essa atividade»
Texto dele (íntegra): «Você precisa criar um botão que seja uma forma da gente ver as abas, que pode ser lá na esquerda, que tem bastante
espaço, pode ser na direita também, lá no extremo direito, tem uma vertical ali com bastante espaço, você pode colocar uns botões ali que são
as visões, isso aqui é a visão geral que nós estamos olhando. A gente pode olhar uma visão da saúde do motor, uma visão de suspensão, uma
visão da frenagem, uma tela inteira só das disciplinas da frenagem, então nós vamos ter vários botões ali que depois a gente conversa sobre
isso, mas lá na direita você bota o botão. Então o que eu quero que você faça? Eu quero que você coloque os botões ali do lado direito, que a
gente possa navegar, quando muda o botão lá, clica no botão, a gente muda aqui a página que a gente está olhando, a visão que a gente está
olhando. Quero que você audite o que você fez aqui, se realmente está certo, se está tudo funcionando, corrija o que não tiver e implemente
lá na TV Box, no app no Apple TV. Eu vou agora dormir, você não pare e conclua essa atividade.»
O QUE ENTREGAR (leitura minha da ordem; os conteúdos das visões novas «depois a gente conversa»):
 1. TV do navegador (DEV, mockup ?tv=1 — a tela que ele olha, aba :5198): COLUNA VERTICAL DE BOTÕES no EXTREMO DIREITO (a faixa vazia
    vertical), um botão por visão: VISÃO GERAL (a tela de hoje) · FRENAGEM (tela inteira só das disciplinas da frenagem, com o dado que já
    existe: cerebro-freadas.js / blocos de frenagem) · MOTOR (saúde do motor: sem dado da injeção FuelTech no canal → tela honesta dizendo
    isso e o que já existe, NUNCA dado fictício) · SUSPENSÃO (sem sensor de suspensão → tela honesta com o que existe do G/pancadas).
    Clicar troca a visão; a visão ativa fica marcada. Visões novas sem conteúdo dizem o que falta. Regras: telas só EXIBEM o pacote do
    cérebro (smoke:arquitetura), sem emoji/ícone, fundo escuro, «você».
 2. AUDITAR o que foi feito na TV (linha de posição, fantasma, anel verde, legendas, 6 itens de 06/11): console sem erro, cada bloco com
    dado, medição; corrigir o que estiver errado. Defeito aberto conhecido que afeta a barra: ERRO 1 (voltas de entrada/saída do box
    contadas como válidas → fantasma e anel verde «−16,51 s» falsos) — avaliar conserto no cérebro (descarte 'box') com prova.
 3. APP DA APPLE TV (ios/p1fast-tv, tvOS): mesma navegação — coluna de botões à direita, foco do controle remoto; hoje há 2 abas fixas
    (App/P1FastTVApp.swift:14-17 «Ao vivo» e «Freadas»). Empacotar cérebro (smoke:tv-app), compilar, INSTALAR na Apple TV pareada
    (como em .claude-exec/obra-appletv-20261102/FICHA.md), abrir e provar. Perfil grátis vence ~13/11.
 4. Fechar o que estava no meio: REVISOR-5 dos textos → corrigir → montar painel → abrir de manhã (painel + PROPOSTA + ANEXO) + monitorar.sh.
Território reservado: sessão tvbox-visoes-1107 (ios/p1fast-tv, mockup, web/command-box/cerebro, a prova da posição).
Tudo DEV; nada a migrar. Ponto de parada 02h2x logo depois desta anotação (janela em 202 mil).
- 07/11 02h3x — REVISOR-5 chegou depois do ponto de parada 1107-0227: 2 ERROS + 6 AJUSTES, salvo em REVISOR-5-proposta.md (não aplicado).

## RETOMADA 1107-0227 (07/11 02h33, depois do /clear)
Passe × conferido agora: território tvbox-visoes-1107 nesta janela («TVBOX - botões de visões (navegador + Apple TV)») — confere; emissor do canal de TESTE pid 51814 vivo (4h46);
servidores sem cache :5199 pid 35349 e :5198 pid 68114 vivos e ouvindo; REVISOR-5 salvo (2 ERROS + 6 AJUSTES), não aplicado — confere.
Ordem 02h25 (botões de visões) não começada — confere. Sigo: (1) aplicar REVISOR-5 nos textos; (2) coluna de visões na TV do navegador;
(3) auditoria + ERRO 1; (4) app da Apple TV; (5) painel.
- 07/11 02h33–02h38 (retomada 1107-0227):
  · REVISOR-5 APLICADO por aplicar-revisor5.py (troca exata 1 vez): ANEXO 7 (relógios 70,4×2,4 → «~91 s desde a carga, estimativa»;
    :535→:552; frase do 1b fechada; carro×fantasma por tipo de volta, volta 4 = 0,046 ≈ 0,8 m conferido em olhar-posicao.saida.txt:5;
    5,0/s em 30 s na pista, 4,0 e 3,9 nas de 6 min; 2ª aba 7,8 s «anotado na FICHA, sem arquivo»), PROPOSTA 3 (relógios; «sem nuvem» →
    canal de TESTE; «assim que a tela recebe o carro na pista»), painel 1. Cópias: _versoes/*-antes-revisor5-20261107.*. HTML 0 tag fora
    de ordem, JSON válido. Fontes reconferidas: espera-bolinha-antes.saida.txt:3 (aba 01:57:14, início 01:57:35), depois (2,4 s,
    medicaoComecouS 2,3), cerebro-gps-tv.js:552, cerebro-tv-blocos-gps.js:484-488 (15 u), medir-pos-aovivo*.saida.txt (5,0/4,0/3,9).
  · VISÕES — levantamento feito, NADA escrito ainda no código. Decisões (seguir sem refazer o levantamento):
    1. Foto da TV atual (scratchpad 4178b4b9…/tv-antes-visoes.png): quadro 1280×720 escalado pelo menor lado; a faixa vazia à direita
       é sobra da janela (numa TV 16:9 não existe) → RESERVAR a coluna: escalar() (mockup ~:9650) passa a usar largura útil
       innerWidth − 176 px e centro --tv-cx = útil/2 (o selo do replay :9633-9640 usa «50% −» → trocar por var(--tv-cx)).
    2. cerebro-gps-tv.js: opção nova guardarPontos (array dos pontos aceitos, push antes do return true :461; expor pontosAceitos()
       no return :573) e viuGVert (setar onde gVert != null, :339) → snapshot.pancadas.temGVert. Padrão desligado = nada muda.
    3. Módulo novo web/command-box/cerebro/cerebro-tv-visoes.js (casa ÚNICA das visões, TV web + app): VISOES [geral, frenagem,
       motor, suspensao]; freadasEnxuto MOVIDO de ios/p1fast-tv/tools/entrada-cerebro.js (+ criarFreadasDaSessao com cache por nº de
       voltas e identidade do array); pacoteMotor(s) = honesto: nenhum dado da FuelTech chega à TV; lista do que a central manda
       (guia 04/11, memória p1-fast-fueltech-sonda-potencia-guia linha 55: rpm, pedal/TPS, MAP, lambda real/alvo, óleo pressão/temp,
       combustível, água/ar, bateria, marcha) com «sem fonte»; o que já existe = trocas de marcha PROVÁVEIS pelo G por volta (v.trocas,
       v.trocaBuracoMedioS). pacoteSuspensao(s) = sem sensor de curso; pancadas do G vertical por volta (v.pancadas, v.pancadaMaxG),
       lugaresRepetidos (frac, voltas, maxG), traseira pelo giro (v.traseira, v.traseiraMaxDps, temGiro, sinalAprendido).
    4. Mockup: guardarPontos:true em novoCerebro (:8831) e criarCerebro do replay (:9225); window.__tvGps.pontos = () =>
       cerebro.pontosAceitos(); bloco novo «VISÕES DA TV» no fim do body: coluna .tv-visoes fixa à direita (abaixo do selo AO VIVO),
       4 botões, ativo em ouro; painel .tv-visao 1280×720 com a mesma escala; .stage visibility:hidden fora da visão geral; ?visao=
       na URL (replaceState), setas ↑↓ e teclas 1-4. FRENAGEM = o mesmo da TelaFreadas.swift (lista de curvas com faixa m, tabela
       VOLTA/PISOU/×REF/FREANDO/PERDEU/PICO G/G MÉDIO/CURVA/×REF, referência ouro).
    5. Prova nova (tests/): clicar troca a visão, ativa marcada, pacotes das visões sobre a gravação de 31/10 (o .json.gz NÃO tem a chave
       «amostras» no topo — o teste rápido quebrou ao ler; conferir o formato como o emissor-canal-teste.mjs lê) + smoke:arquitetura.
    6. App: Sources/App/P1FastTVApp.swift (TabView 2 abas) → coluna de botões à direita com foco do controle; entrada-cerebro.js
       importa cerebro-tv-visoes.js; reempacotar (empacotar-cerebro.mjs) + provar-cerebro.mjs; compilar e instalar (obra-appletv-20261102/FICHA.md).
    Referência para a conversa «depois a gente conversa»: já existem desenhos _design-reference/mockup-command-box-engenharia-motor-saude.html
    e -saude-carro.html (com dado de exemplo — não entram na TV).

## RETOMADA 1107-0238 (07/11 ~02h4x, depois do /clear; escrita antes da 1ª escrita de código)
Passe × conferido agora: território tvbox-visoes-1107 em /dev/ttys002 = esta janela — confere; emissor TESTE pid 51814 vivo (4h53),
:5199 pid 35349 e :5198 pid 68114 ouvindo — confere; git sem commit novo depois de 348b7da19 (02:08) — confere. Código das visões: nada
escrito — sigo do item 1 do bloco «07/11 02h33–02h38».
- 07/11 02h40–02h47 (retomada 1107-0238) — FEITO E PROVADO:
  · ITEM 1 FEITO: cerebro-gps-tv.js ganhou opção guardarPontos + pontosAceitos() + pancadas.temGVert + pancadas.leituras/leiturasAcima
    (gVert com kmh ≥ PARADO_KMH). Padrão desligado. Provas: node tests/node-smoke-gps-tv.mjs 106 ok/0 fail; smoke:tv-tempo-nuvem-posicao 72/72.
    Cópia antes: _versoes/cerebro-gps-tv-antes-visoes-20261107.js (+ mockup, entrada-cerebro.js, P1FastTVApp.swift e emissor copiados).
  · ITEM 2 FEITO (falta a prova em tests/): web/command-box/cerebro/cerebro-tv-visoes.js — VISOES, visaoDe, visaoVizinha, freadasEnxuto
    (cópia da de entrada-cerebro.js; o app AINDA usa a dele — trocar no item 5), criarFreadasDaSessao().ler(cerebro, snap), CANAIS_MOTOR
    (formato stripSample do cloud-bridge.js), MOTOR_SEM_LUGAR_NO_CANAL, criarLeitorMotor (conta 'sample' do canal), pacoteMotor,
    pacoteSuspensao. Rodado na gravação 31/10 (scratchpad olhar-visoes.mjs): 20697 aceitos, 4 voltas, freadas ok ref V3 157,341 s 7 curvas;
    motor sem amostra; trocas 104 (20/24/23/14 por volta); pancadas 778 (161/167/152/147), 15,4% das leituras de gVert acima de 0,15 G
    (zero certo: parado p50 0,002) = vibração da montagem de 31/10, a visão MOSTRA a % (sem regra nova); traseira 0 com giro e sinal aprendido.
  · AUDITORIA — 2 defeitos do EMISSOR DE TESTE (.claude-exec/obra-appletv-20261102/emissor-canal-teste.mjs, cópia em _versoes/), consertados:
    (a) não mandava gVert/giroZ (o notebook manda: MainWindow.Live.cs ["gVert"], ["giroZ"]) → TV de teste sem pancada/traseira;
    (b) ERRO 1 = artefato do emissor: a gravação acaba 10,7 s depois de parar no box (PARADA_S = 20) e a repetição emendava na saída do
    box → volta de 185,4 s válida. Agora manda o último ponto parado 30 s entre repetições (CAIXA_S). (c) --so-converter cortava a saída
    no cano (69 de 4206 linhas) → sai depois da escrita. PROVA: medicoes-tela/erro1-box/prova-erro1-box.mjs (.saida.txt): contraprova sem
    box = nada descartado (v5 185,4 s válida); prova = v4 resfriamento, v5 215,4 s parada, v6 aquecimento → RESULTADO: APROVADO.
    Limite que fica: 1ª volta de sessão que começa com o carro andando (sem parada vista) não vira aquecimento — regra dele («quem marca é a parada»).
  · O EMISSOR VIVO (pid 51814) AINDA RODA O CÓDIGO VELHO → reiniciar: kill 51814; nohup node .claude-exec/obra-appletv-20261102/emissor-canal-teste.mjs
    web/command-box/fixtures/volta-sozinha-2026-10-31/sessao-2026-10-31T14-19-34-408.json.gz cockpit-bubi-dev-appletv > <scratchpad>/emissor.log 2>&1 &
  · PRÓXIMO: prova tests/node-smoke-tv-visoes.mjs (+ no "smoke") → ITEM 3 mockup. Atenção: replay-tv.js:189-190 usa ↑↓ (velocidade) e ←→
    (botões) → no replay as visões trocam só por 1-4 e clique; ↑↓ só fora do replay. Mockup: novoCerebro :8831 e criarCerebro :9225 →
    guardarPontos:true; window.__tvGps (:8833) + cerebroAtual(); .stage (:9626) left:var(--tv-cx,50%); selo replay :9636 50% → var(--tv-cx,50%);
    escalar() :9655 → útil = innerWidth − 176. Motor: cb.onSample(leitor.amostra) pela MESMA ponte.

## RETOMADA 1107-0247 (07/11 02h48, depois do /clear; escrita antes da 1ª escrita)
Passe × conferido agora: território tvbox-visoes-1107 em /dev/ttys002 = esta janela — confere; emissor pid 51814 (código VELHO), :5199 pid 35349,
:5198 pid 68114 vivos — confere; itens 1 e 2 + conserto do emissor dados como provados no bloco 02h40–02h47 (não refaço).
Sigo: (1) reiniciar emissor; (2) tests/node-smoke-tv-visoes.mjs; (3) mockup; (4) app; (5) painel.
- 07/11 02h49–03h0x (retomada 1107-0247) — FEITO E PROVADO:
  · Emissor de TESTE reiniciado com o código novo: pid 66256 (log: scratchpad desta sessão 0d9ec0f3…/scratchpad/emissor.log —
    «conectado 02:49:00», «rodada 1 … enviadas 1, recusadas 0»). O velho 51814 morto (saída 143 = eu que encerrei).
  · cerebro-tv-visoes.js: comentário corrigido (citava web/volta/freadas.html, que NÃO existe; agora aponta TelaFreadas.swift) e furo
    consertado: sem guardarPontos o cérebro devolve [] (não null) → antes contava a frenagem sobre lista vazia; agora diz o motivo.
    Cópia antes: _versoes/cerebro-tv-visoes-antes-prova-20261107.js.
  · PROVA tests/node-smoke-tv-visoes.mjs 57/57 (saída 0; ~4 s) — botões/teclas/setas; frenagem = mesma conta, voltas = as da TV (≤1 ms),
    ref = válida mais rápida, 7 curvas, cache (mesma volta / volta nova / cérebro novo), sem guardarPontos; motor sem e com amostra;
    suspensão com régua própria (leituras, % acima), controle «limite 0,10 G NÃO bate», lugares = os do cérebro; sem gVert/giroZ.
    Chave VISOES=<cópia> para mutação. CONTRAPROVAS (cópia de web/ no scratchpad web-mut/): m1 = módulo de antes 56/57 saída 1;
    m3 = canal do motor com 0 fictício 55/57 saída 1; m4 = % com 50 leituras a mais 56/57 saída 1 (15,3 × 15,4); m6 = 6 lugares 56/57.
    Mutações SEM efeito (triadas, verde de verdade): m2 = +1 leitura (some no arredondamento de 0,1%); m5 = filtro «>2 voltas»
    (os 8 primeiros lugares têm 4 voltas cada; o cérebro dá 65 lugares repetidos nesta gravação).
  · package.json: "smoke:tv-visoes" novo + somado no "smoke" logo depois de tv-tempo-nuvem-posicao (cópia _versoes/package-antes-visoes-20261107.json).
- PRÓXIMO = ITEM 3 (mockup, NADA escrito ainda — impressão 5e53605f…). DESENHO DECIDIDO (não refazer o levantamento):
  · Escala: e = min(innerWidth/(1280+132), innerHeight/720); COL = 132·e (coluna à DIREITA, extremo); --tv-cx = (innerWidth − COL)/2 px.
    escalar() fica no script SINAL DA TV (~:9655). CSS html.modo-tv .stage (~:9626) left:var(--tv-cx,50%); selo replay (~:9636)
    «50% −» → var(--tv-cx,50%). Coluna .tv-visoes position:fixed right:0 width COL, começa abaixo do selo AO VIVO (top ~80px), fontes calc(Npx·e).
  · Painel .tv-visao 1280×720 com o MESMO left/top/transform do .stage; fora da visão geral: .stage visibility:hidden (vídeo e cérebro seguem).
  · TV-GPS (~:8831 novoCerebro e ~:9225 criarCerebro do replay): guardarPontos:true. window.__tvGps (~:8833) + cerebroAtual(){return cerebro}.
  · Bloco novo «VISÕES DA TV» (script module no fim do body, só com window.__modoTv): importa cerebro-tv-visoes.js; a 2 Hz, só a visão
    ativa: snap = window.__tvGps.snapshot(); frenagem F.ler(__tvGps.cerebroAtual(), snap); motor pacoteMotor(snap, leitor.estado(), Date.now())
    com leitor = criarLeitorMotor() e cb.onSample(s => leitor.amostra(s, Date.now())) pela MESMA ponte (fora do replay; não chamar
    startCloudBridge); suspensão pacoteSuspensao(snap). innerHTML só quando muda. ?visao= lido por visaoDe e gravado com replaceState.
    Teclas: 1-4 sempre; ↑↓ só fora do replay (replay-tv.js:179-190 usa ↑↓ velocidade, ←→ botões, espaço/k/j/l/[ ]). Clique nos botões.
  · FRENAGEM = TelaFreadas.swift: cabeçalho «FRENAGEM · VOLTA A VOLTA» + chips das voltas (ref ouro, PALETA 38BCFF B48CFF 5EEAD4 F59EC0
    9AE66E 7DD3FC E8C3FF FFD08A, descarte apagado, +Δ vermelho); lista CURVAS clicável (faixa m; padrão = maior faixaM); zoom da curva em SVG
    com o d do <path id="track"> (:3554) e o transform de .track-transformed (CSS :315 → ler a matriz pelo DOM), pisou (cheio), soltou (anel),
    trecho freando; tabela VOLTA/PISOU/×REF/FREANDO/PERDEU/PICO G/G MÉDIO/CURVA/×REF (×REF pisou: <3 m sem cor) + rodapé de legenda.
  · MOTOR: semFonteTexto em destaque, 7 canais com «—» sem amostra, lista semLugarNoCanal, trocas PROVÁVEIS por volta (tempo, trocas, buraco médio).
  · SUSPENSÃO: semSensorTexto; pancadas (total, leituras andando, % acima de 0,15 G — dizer que % alto = o G vertical vibra muito, a
    pancada sozinha não separa buraco de vibração), por volta (pancadas, maior G), lugares (trecho, m, voltas, maior G) + mapa da pista
    com os lugares; traseira provável (giro a conferir) por volta.
  · Prova do item 3: clicar troca, ativa marcada, console sem erro, chrome-dev.sh foto (aba :5198 sem cache, canal cockpit-bubi-dev-appletv),
    smoke:arquitetura (não usar createClient/preview-local/FAKE_LAPS), smoke:tv-honesta. Depois itens 4 (app) e 5 (painel) do passe 0247.
- 07/11 02h56: ponto de parada RETOMAR 1107-0256 (passe ~/.claude/retomadas/20261107-0256-tvbox.md). Próximo: item 1 do passe (mockup).

## RETOMADA 1107-0256 (07/11 02h57, depois do /clear; escrita antes da 1ª escrita)
Passe × conferido agora: território tvbox-visoes-1107 em /dev/ttys002 = esta janela — confere; emissor TESTE pid 66256 (código novo, rodada 1
450 s de 871, recusadas 0), :5199 pid 35349 e :5198 pid 68114 ouvindo — confere; mockup impressão md5 5e53605f… (9701 linhas) = NÃO tocado — confere;
git sem commit depois de 60d0b5518 (02:43). Sigo do ITEM 3 (mockup) pelo desenho decidido acima; cópia antes em _versoes/.
- 07/11 02h58–03h1x (retomada 1107-0256) — ITEM 3 ESCRITO E PARCIALMENTE PROVADO (mockup; cópia antes _versoes/mockup-antes-visoes-item3-20261107.html):
  · Trocas exatas: novoCerebro e criarCerebro do replay com guardarPontos:true; window.__tvGps.cerebroAtual() e window.__tvGps.ultimo (snapshot
    do quadro); escalar() com e = min(W/(1280+132), H/720), --tv-col = 132·e, --tv-cx = (W − col)/2; .stage e selo do replay por var(--tv-cx).
  · Bloco novo «VISÕES DA TV» antes de </body> (fonte: scratchpad d3dd8805…/scratchpad/bloco-visoes.html): coluna .tv-visoes (4 botões, ativa
    em ouro), painel .tv-visao 1280×720, html.tv-fora-geral esconde o .stage, selo do replay sobe para o alto da coluna; FRENAGEM = TelaFreadas
    (chips, curvas clicáveis data-curva, zoom SVG com a matriz lida do mapa por getCTM, tabela 9 colunas, corte ref + 7 últimas), MOTOR
    (aviso, 7 canais, sem lugar no canal, trocas prováveis; no replay diz que não ouve o canal), SUSPENSÃO (pancadas, % acima, por volta com
    traseira, mapa dos lugares numerados + tabela). window.__tvVisoes {atual, ir, pintar}.
  · PROVADO no meu controle (aba :5198 canal TESTE): coluna à direita (foto scratchpad d3dd8805…/v-geral.png), clique Motor troca/ativa/URL
    ?visao=motor/.stage hidden (v-motor.png); Suspensão ao vivo com gVert (83 pancadas, 2223 leituras, 13,3%); teclas ao vivo 1/↓↓↓↓/↑/4/1
    certas e no limite; replay 21-06: ↓ e ↑ NÃO trocam visão, «3» troca. Matriz getCTM linear = CSS (−0,3142 −1,0958 1,0958 −0,3142).
    Travas: smoke:arquitetura 48/0, smoke:tv-visoes 57/0, node tests/node-smoke-tv-honesta.mjs (ver saída abaixo; NÃO existe script npm smoke:tv-honesta).
  · FALTA do item 3: FRENAGEM e SUSPENSÃO com volta fechada (canal TESTE rodada 2 começou 03:03:31; replay 21-06 dá 0 voltas no cérebro —
    não investigado, é anterior); ler window.__avisos nas 2 abas (coletor instalado ~03h06) = console sem erro; foto de cada visão.
  · node tests/node-smoke-tv-honesta.mjs = 47 ok, 0 falha. Mockup agora md5 73a20c55… (10095 linhas). Abas de prova no meu controle: x=v1794031413 (ao vivo) e x=r1794031459 (replay 21-06).
- 07/11 03h06: ponto de parada RETOMAR 1107-0306 (passe ~/.claude/retomadas/20261107-0306-tvbox.md). Próximo: item 1 do passe (Frenagem/Suspensão com volta fechada + console).

## RETOMADA 1107-0306 (07/11 03h07, depois do /clear; escrita antes da 1ª escrita)
Passe × conferido agora: território tvbox-visoes-1107 em /dev/ttys002 = esta janela — confere; emissor TESTE pid 66256 (18 min), :5199 pid 35349,
:5198 pid 68114 vivos — confere; mockup md5 73a20c55… (10095 linhas) — confere; git último c95940614 (03:03). Sigo do item 1 do passe
(Frenagem/Suspensão com volta fechada + console nas abas x=v1794031413 e x=r1794031459), depois item 5 (app) e item 6 (painel).
- 07/11 03h08–03h1x (retomada 1107-0306) — ITEM 3 CONFERIDO COM VOLTA FECHADA + 1 DEFEITO CONSERTADO:
  · Aba ao vivo x=v1794031413 (aberta 03:03:33): V1 2:42,586 fechou (descarte null — a aba abriu depois da caixa de 30 s, limite já anotado).
    FRENAGEM: 7 curvas, tabela V1 −53 m · 0 m · 109 m · 48 km/h · −0,73 · −0,39 · 8,09 s; zoom com pisou/soltou dentro da faixa da pista
    (foto scratchpad 524cd338…/scratchpad/v-frenagem-1volta.png). SUSPENSÃO: 338 pancadas, 8965 leituras, 15,6%, V1 161 / 0,49; mapa com os
    lugares numerados sobre a pista (v-suspensao-1volta.png). window.__avisos: ao vivo só «[TV-VIDEO] sala respondeu 501» ×3 = o servidor de
    prova sem-cache (python) não tem a rota POST da sala de vídeo (web/command-box/video-tv.js:152) — régua/ambiente, não a tela; replay = [].
  · DEFEITO (Suspensão): mostrava os 8 PRIMEIROS da lista do cérebro (empate em voltas = ordem da pista) → na gravação 31/10 (65 lugares) só
    frações 0,03–0,18 da volta; as maiores pancadas (0,593 G em 0,527; 0,575 G em 0,632) ficavam de fora. CONSERTO em cerebro-tv-visoes.js:
    lugaresDaTela() = mais voltas, depois maior |G|, mostrados na ordem da pista + lugaresTotal; mockup: rótulo «· os 8 de maior pancada, de N».
    Lista do cérebro (cerebro-gps-tv.js) intacta (a visão geral usa). Cópias: _versoes/*-antes-lugares-20261107.*.
    PROVA node tests/node-smoke-tv-visoes.mjs 60 ok/0 (saída 0); CONTRAPROVA módulo antigo em scratchpad 524cd338…/web-mut → 57/3 saída 1
    (contraprova-lugares.txt). Falta: reempacotar o app (o cérebro mudou) e smoke:arquitetura/tv-app de novo.
  · Replay 21-06 (aba r1794031459): 0 voltas, kmSessao 0,007, kmh 1,7 — carro quase parado no replay; NÃO investigado (anterior às visões).
  · PRÓXIMO: item 5 (app Apple TV) — desenho: entrada-cerebro.js importa freadasEnxuto/criarFreadasDaSessao/pacoteMotor/pacoteSuspensao/
    criarLeitorMotor/VISOES de cerebro-tv-visoes.js (cérebro com guardarPontos:true; apagar aceitosGps e a freadasEnxuto local) e expõe
    P1TV.visoes(), P1TV.motor(agoraMs), P1TV.suspensao(agoraMs), P1TV.amostra(payloadJson, agoraMs); CanalAoVivo.swift ouve também 'sample';
    Cerebro.swift decodifica Motor/Suspensao; ModeloTV publica motor/suspensao; P1FastTVApp.swift: TabView → HStack(conteúdo, coluna de 4
    botões à direita ~220 pt com foco do controle; ativa em ouro); telas novas TelaMotor/TelaSuspensao (só desenham). provar-cerebro.mjs
    (smoke:tv-app) confere P1TV.freadas — manter a porta. Receita de compilar/instalar: .claude-exec/obra-appletv-20261102/FICHA.md.
- 07/11 03h12: ponto de parada RETOMAR 1107-0312 (passe ~/.claude/retomadas/20261107-0312-tvbox.md). Próximo: reempacotar o cérebro do app + smoke:tv-app, depois item 5 (app).

## RETOMADA 1107-0312 (07/11 03h13, depois do /clear; escrita antes da 1ª escrita)
Passe × conferido agora: território tvbox-visoes-1107 em /dev/ttys002 = esta janela — confere; emissor TESTE pid 66256 (24 min, rodada 2 550/871 s,
recusadas 0), :5199 pid 35349 e :5198 pid 68114 vivos — confere; git último c95940614 (03:03); cerebro-tv-visoes.js md5 452d3f52…, mockup md5 76d52d4a….
Sigo: (1) reempacotar cérebro do app + smoke:tv-app + smoke:arquitetura; (2) item 5 app Apple TV; (3) item 6 painel.
- 07/11 03h14–03h2x (retomada 1107-0312) — ITEM 5 (app) ESCRITO, AINDA NÃO COMPILADO:
  · JS: tools/entrada-cerebro.js importa VISOES/criarFreadasDaSessao/criarLeitorMotor/pacoteMotor/pacoteSuspensao de cerebro-tv-visoes.js;
    cérebro com guardarPontos:true (sai aceitosGps e a freadasEnxuto local); portas novas P1TV.visoes/amostra/motor/suspensao.
    Pacote refeito (impressão 2c226911789891dd, 115 KB, 19 fontes). provar-cerebro.mjs + seção 5 (10 provas novas): 50/50 saída 0
    (scratchpad 585d99c1…/scratchpad/prova-app-visoes.txt); CONTRAPROVA pacote com a regra antiga dos lugares → 48/50 saída 1
    (contraprova-app-lugares.txt); pacote restaurado (md5 igual).
  · Swift: Cerebro.swift (Visao/Motor/Suspensao + visoes()/amostra()/motor()/suspensao()); CanalAoVivo.swift ouve 'sample'
    (aoChegarAmostra); ModeloTV.swift (visoes, visao, motor, suspensao, escolher(), lerVisao() a 2 Hz só da visão aberta);
    NOVOS TelaVisoes.swift (TelaRaiz: conteúdo + ColunaVisoes 250 pt à direita, focusSection, defaultFocus, SeloCurto, peças comuns),
    TelaMotor.swift, TelaSuspensao.swift (MapaLugares); P1FastTVApp.swift TabView → TelaRaiz; TelaFreadas.swift «FRENAGEM», larguras
    menores, ref + 5 mais recentes (voltasNaTela). Cópias antes: _versoes/*-antes-visoes-20261107.* (Cerebro, CanalAoVivo, ModeloTV,
    TelaFreadas, provar-cerebro, pacote).
  · PRÓXIMO: xcodegen --spec project.yml (arquivos novos) → compilar (xcodebuild -target … appletvos, ver FICHA appletv) — atenção ao
    aviso do SourceKit «unable to type-check in reasonable time» em TelaMotor.swift:43 (cartao: quebrar a expressão se o compilador
    reclamar) → instalar (instalar-na-appletv.sh 8608a76f34388fab00e2bcb636da9fb5fe33f523 8608a76f34388fab00e2bcb636da9fb5fe33f523;
    launch pelo 1141E663-769C-5786-B3B1-58146AD26722) → provar (foto pela bancada do Mac ou devicectl) → npm run smoke:arquitetura +
    smoke:tv-app → item 6 (painel).
- 07/11 03h21: ponto de parada RETOMAR 1107-0321 (passe ~/.claude/retomadas/20261107-0321-tvbox.md). Próximo: xcodegen + compilar o app.

## RETOMADA 1107-0321 (07/11 ~03h25, depois do /clear; escrita antes da 1ª escrita)
Passe × conferido agora: território tvbox-visoes-1107 em /dev/ttys002 = esta janela — confere; emissor TESTE pid 66256 (33 min, rodada 3 200/871 s,
recusadas 0), :5199 pid 35349 e :5198 pid 68114 vivos — confere; pacote cerebro-tv.js md5 9af0e087…, cerebro-tv-visoes.js md5 452d3f52…;
git último 400dd7d2e (03:20; TelaVisoes.swift já no auto-save; TelaMotor/TelaSuspensao ainda fora do git). Sigo do passo 1: xcodegen + compilar.
- 07/11 03h22–03h3x (retomada 1107-0321) — ITEM 5 (app) COMPILADO, INSTALADO E PROVADO NO SIMULADOR:
  · xcodegen OK; xcodebuild -target appletvos26.4 sem assinatura → BUILD SUCCEEDED, 0 aviso em Sources (scratchpad 3e68e4a7…/build-visoes1.txt);
    cerebro-tv.js dentro do .app md5 9af0e087… = Resources.
  · instalar-na-appletv.sh 8608… 8608… → BUILD assinado + perfil inclui a TV + «App installed» (instalar-visoes.txt); ABRIR FALHOU:
    «System is asleeping - foreground app launch forbidden» = a Apple TV estava DORMINDO (03h23). Não acordei a TV de madrugada (liga a tela da casa/box).
  · ACHADO: o Mac TEM simulador tvOS 26.4 (Apple TV 4K 3ª geração 1080p, 89F5D023…) — a anotação «sem simulador» da memória está velha.
    Prova pelo simulador SEM janela (simctl boot/install/launch/io screenshot; não abre o app Simulator, não tira foco).
  · Entrada nova ModeloTV.ligar: argumento de abertura «-visao <id>» (papel do ?visao= da TV do navegador), para fotografar cada visão.
  · 2 DEFEITOS achados na foto e consertados: (a) foco com .plain = placa bege do tvOS vazando até a borda e apagando o ouro → EstiloSemPlaca
    (TelaVisoes.swift) na coluna e na lista de curvas (TelaFreadas), foco = moldura branca + 1,04×; (b) coluna andava 62 px para a esquerda
    na Frenagem (filete 1608 × 1670 na geral) → TelaRaiz com GeometryReader e larguras fixas; refoto: filete 1670 na Frenagem (corte-espera.png).
  · Travas: smoke:arquitetura 51 ok/0; smoke:tv-app 50/50 APROVADO; node tests/node-smoke-tv-visoes.mjs 60 ok/0 (smoke-*.txt no scratchpad).
  · 03h39 FRENAGEM no simulador com volta fechada: V1 2:42.586, −53 m · 0 m · 109 m · 48 km/h · −0,73 · −0,39 · 8,09 s = MESMOS números da TV do
    navegador às 03h08 (app = navegador); coluna fixa (filete 1670), nada cortado (scratchpad 3e68e4a7…/prova-app-frenagem.png).
  · Relançar com «simctl launch --terminate-running-process» deixa o app ATRÁS da tela inicial (corrida do PineBoard, log 03:39:26 — não é queda,
    processo vivo). Receita certa: simctl terminate → 3 s → simctl launch.
  · 03h40 MOTOR no simulador: aviso honesto, 7 canais «—» sem leitura, sem lugar no canal, trocas prováveis (sim-motor.png). DEFEITO de texto
    «1 trocas» → função contagem() (TelaVisoes.swift) em TelaMotor (2) e TelaSuspensao (1); TV do navegador: qtd() no bloco VISÕES do mockup
    (3 trocas). Conferido no navegador (meu controle, x=q1794033732): «… · 3 trocas na volta atual.», página desenhou.
  · Afirmação da PROPOSTA/ANEXO reconferida no pacote NOVO: tempoG/nuvemG/anteriores 0, medirFrenagem 2 (antigo = novo) — continua valendo.
  · PAINEL: evidência da pergunta 3 está VELHA («o app tem duas abas fixas … P1FastTVApp.swift:14-17») → trocar por «a tela só muda quando alguém
    aperta um botão da coluna de visões (TelaVisoes.swift, 07/11)»; procurar outras citações de «duas abas»/«Freadas» no painel/PROPOSTA/ANEXO
    (a busca com ugrep estourou complexidade — usar python). Contexto do painel: somar 1 frase das visões entregues + pergunta nova (ordenar)
    «quais visões ficam na coluna e em que ordem» (as 4 dele + VOLTA/CURVAS/STINT/CARRO da comissão).
  · 03h41:58 SUSPENSÃO aberta no simulador (pid 62832), esperando volta fechar (~03h47).
- 07/11 03h43: ponto de parada RETOMAR 1107-0343 (passe ~/.claude/retomadas/20261107-0343-tvbox.md). Próximo: foto da Suspensão, travas de novo, reinstalar, painel.

## RETOMADA 1107-0343 (07/11 03h45, depois do /clear; escrita antes da 1ª escrita)
Passe × conferido agora: território tvbox-visoes-1107 em /dev/ttys002 = esta janela — confere; emissor TESTE pid 66256 (55 min, rodada 4 700/871 s,
recusadas 0), :5199 pid 35349 e :5198 pid 68114 vivos — confere; simulador 89F5D023… ligado — confere; pacote cerebro-tv.js md5 9af0e087… (igual),
mockup md5 aeabdcea… (mudou desde 03h12 = conserto qtd()), git último 400dd7d2e (03:20). Sigo do passo 1: foto da Suspensão → travas → reinstalar → painel.
- 07/11 03h44–03h50 (retomada 1107-0343):
  · Travas de novo (mockup e Swift mudaram depois das 03h27): smoke:arquitetura 51 ok/0, smoke:tv-app 50/50 APROVADO, node-smoke-tv-visoes 60 ok/0
    (scratchpad dde91f32…/smoke-*.txt).
  · REINSTALADO na Apple TV 03h45 (build assinado das fontes de 03h45, cerebro-tv.js md5 9af0e087…, 0 aviso em Sources): «App installed» e
    ABERTO desta vez (devicectl: processo p1fast-tv pid 884 vivo na TV). Não traz ainda o conserto das colunas abaixo → reinstalar de novo.
  · 03h48 SUSPENSÃO no simulador com volta fechada: 297 pancadas, 7893 leituras, 14,8%, V1·resfriamento 147 pancadas maior G 0,57, 8 lugares de 19
    no mapa e na tabela (sim-suspensao-b.png). DEFEITO: «Reta → CURVA DA JUNÇÃO» espremido encostando no metro → colunas da tabela de lugares
    50/290/110/190/100 (eram 50/230/130/200/120; cópia _versoes/TelaSuspensao-antes-colunas-0350.swift). Compilado p/ simulador (0 aviso em
    Sources), instalado, aberto 03h50 com -visao suspensao; a volta fecha ~04h02.
  · PAINEL: cópias _versoes/*-antes-retomada0343.*; contexto do topo + 1 frase das visões; pergunta 2 «abas» → «visões»; evidência da pergunta 3
    trocada (TelaVisoes.swift:67); pergunta 9 nova (ordenar: quais visões na coluna, 4 existentes + 4 da comissão); ANEXO: frase das abas e
    TelaFreadas.swift:186 → :208. Revisor (Agent general-purpose, só leitura) conferindo os textos novos.
  · Revisor dos textos novos (Agent general-purpose, só leitura): tudo CONFERE, 3 correções aplicadas — P9-A deixa claro que os blocos de 06/11 e a
    linha de posição estão só na TV do navegador (app: tempo, melhor e mapa); ANEXO «MOTOR não é visão… CanalAoVivo.swift:62» reescrito (Motor já é
    botão; app ouve também `sample`, CanalAoVivo.swift:73); P6 evidência → CanalAoVivo.swift:65-78. PROPOSTA: «MOTOR já tem botão desde 07/11…».
    Painel remontado (9 perguntas, 0 «duas abas»), carregado no meu Chrome sem janela via :5198: 9 cartões, pergunta 9 desenhada.
  · REINSTALADO na Apple TV 03h51 COM o conserto das colunas (build assinado 03:51:37, 0 aviso em Sources), aberto: processo pid 887 vivo.
  · SUSPENSÃO app × navegador (mesma volta do emissor): V1 resfriamento 147 pancadas, maior G 0,57, traseira 0 nas DUAS telas (navegador lido às
    03h5x pelo meu controle, x=q1794033732; app sim-suspensao-b.png 03h48).
  · 04h02 SUSPENSÃO no simulador COM o conserto: «Reta → CURVA DA JUNÇÃO» cabe com folga antes de «1846 m» (sim-suspensao-c.png); V1 167/0,59,
    V2 152/0,56, V3 resfriamento 147/0,57 (= navegador 147/0,57), 677 pancadas, 8 de 64 lugares.
  · Travas finais (Swift mudou): smoke:arquitetura 51 ok/0, smoke:tv-app 50/50 APROVADO, node-smoke-tv-visoes 60 ok/0 (smoke-*2.txt).
  · Memória atualizada: reference_p1fast_appletv_freadas_e_bancada_mac.md (coluna de visões 07/11; receita do simulador com -derivedDataPath).
  · 04h0x ABERTOS painel p1fast-tvbox-visoes-2307 (9 perguntas) + PROPOSTA + ANEXO + aba da TV :5198 (canal cockpit-bubi-dev-appletv): o Mac
    estava na tela de bloqueio, o abridor ENFILEIROU as 4 abas para quando ele for ao Chrome. Escuta monitorar.sh ligada em 2º plano.
  · Simulador desligado. FICAM LIGADOS de propósito: emissor do canal de TESTE pid 66256 (alimenta a TV do navegador e o app da Apple TV, que
    ouve cockpit-bubi-dev-appletv pelo project.yml) e servidores :5199/:5198. Território tvbox-visoes-1107 liberado.
  · ITEM 5 (app) CONCLUÍDO. ITEM 6 (painel) ABERTO esperando a resposta dele. Nada a migrar (só DEV).

## ORDEM NOVA DELE — 07/11 08h09 (foto da visão geral da TV do navegador, mapa poluído)
Palavras dele: «estes textos vermelhos na pista têm de sumir, e as bolinhas brancas e os círculos. o que são eles? estão poluindo a pista».
Lido no código (mockup-command-box-vista-piloto.html), nada alterado ainda:
  · desenharPancadas (~8724): anel laranja #FF8C66 r=15 + texto «N voltas» = lugar onde o G vertical bate em 2+ voltas (item 7, 27/10);
    bolinha branca forte = pancada da volta atual, apagada = da volta anterior. «110 voltas» = o emissor de teste repetiu a mesma volta a noite toda.
  · desenharTrocas (~8737): losango azul = troca de marcha (item 8). Item 9 (~8743): marca onde a traseira saiu. Bolinhas VERDES e riscos
    amarelos: origem AINDA NÃO CONFERIDA.
PRÓXIMO: tirar da visão geral (navegador; o app não desenha nada disso) as pancadas, os anéis e os textos «N voltas» — a Suspensão já mostra
os lugares numerados no mapa dela —; conferir de onde vêm as bolinhas verdes, os losangos e os riscos e mostrar a ele antes de tirar o resto;
rodar smoke:arquitetura, node tests/node-smoke-tv-visoes.mjs e as provas do item 7 (procurar teste que exija o anel na visão geral) e mostrar a aba :5198.
- 07/11 08h1x: ponto de parada RETOMAR 1107-0810 (passe ~/.claude/retomadas/20261107-0810-tvbox.md). Próximo: limpar a pista da visão geral (anéis, «N voltas», bolinhas brancas).

## RETOMADA 1107-0810 (07/11, depois do /clear; escrita antes da 1ª escrita)
Passe × conferido agora: emissor TESTE pid 66256, :5199 pid 35349 e :5198 pid 68114 vivos — confere; mockup md5 aeabdcea… (igual ao das 03h5x —
nada mexido desde a ordem das 08h09) — confere; território: só video-imuno-1105 (CDAI, outra janela), nada nesta worktree; resposta do painel
p1fast-tvbox-visoes-2307 AINDA NÃO chegou (~/Downloads sem arquivo). Lido agora no código: desenharTrechosMapa (~8754) = anel DOURADO na entrada,
ponto dourado na saída e cruz branca no ápice de cada curva (trechos da metodologia, 27–28/10). Sigo do passo 1: tirar da visão geral anéis laranja,
«N voltas» e bolinhas brancas (desenharPancadas), sem mexer na visão Suspensão.
- 07/11 08h1x (retomada 1107-0810) PISTA DA VISÃO GERAL LIMPA (TV do navegador; o app da Apple TV não desenha nada disso):
  · Cópia antes: _versoes/mockup-antes-pista-limpa-0810.html (md5 aeabdcea…).
  · desenharPancadas: modo TV sai vazio (sem bolinha branca, anel laranja, «N voltas»); coluna segue «pancadas N / repetidas».
  · ACHADO: as bolinhas VERDES e os riscos AMARELOS eram a camada de DEMONSTRAÇÃO do mockup ([data-points]: 8 curvas inventadas,
    alfinete de ápice pintado por FAKE_LAPS.apexOffsetM) — dado fictício na TV. Escondida no modo TV (CSS) e updateReveal desligado no modo TV.
  · FICAM na pista (dado de verdade): anel dourado pequeno (entrada), ponto dourado (saída), cruz branca (ápice) das 7 curvas do cadastro;
    losango azul (troca provável, item 8); triângulo lilás (traseira, item 9, só com giro); rastro colorido; linha de chegada.
  · Provas: node-smoke-gps-tv 108 ok/0 (+2 novos; controle com a cópia antiga 106/2 fail), smoke:arquitetura 51 ok/0, node-smoke-tv-visoes
    60 ok/0, smoke:tv-app 50/50 APROVADO (scratchpad 321a8c43…/smoke-*.txt). Tela (meu controle, depois de location.reload): pancadas na pista 0,
    alfinete verde 0, [data-points] display none, trocas 1, trechos 21, coluna «pancadas 9». Fotos antes-pista.png / depois-pista.png.
  · Aba :5198 recarregada no Chrome dele (abridor: já estava aberta, recarregou no fundo). Registro de correções: entrada 2026-11-07.

## ORDEM NOVA DELE — 07/11 (antes das 08h21): APPLE TV IGUAL À TV DO NAVEGADOR
Palavras dele: «http://localhost:5198/…?tv=1&canal=cockpit-bubi-dev-appletv está tela não tem nada a ver com o que está no apple tv. no apple tv
tem de ser igual a esta tela.» → VIRA a ordem de 06/11 ~21h55 («não portar o navegador; comissão desenha algo melhor»). Sigo a de hoje; aviso a ele.
Caminho: o app recebe do MESMO cérebro o pacote dos blocos (cerebro-tv-blocos-gps.js → pacote(s,{plano}): quadro, faixa, posicao, nuvemG, tempoG,
plano) por uma porta nova P1TV.blocos no tools/entrada-cerebro.js (sem conta nova no Swift) e o SwiftUI desenha a VISÃO GERAL com o mesmo arranjo
da TV do navegador (cabeçalho, coluna de voltas, vídeo + nuvem G, mapa com rastro/trechos/carro/trocas, posição, quadro das curvas, faixa, coluna
de visões). Vídeo: a Daily não tem kit de tvOS (A CONFERIR) → caixa com o aviso honesto até resolver. Território tvbox-igual-1107.
- 07/11 até 08h21 LEVANTAMENTO (nada de código escrito ainda nesta ordem):
  · Arranjo MEDIDO na TV do navegador (meu controle, janela 1920×831): header 148,0 1475×66 · tv-glass (tempo pela força G) 350,6 616×55 ·
    selo AO VIVO 1735,14 167×44 · stint-bar (coluna VOLTAS) 145,71 59×673 · video 212,67 591×332 · tv-nuvem (nuvem G sobre o vídeo) 587,131 206×206 ·
    mapa 212,404 591×361 · tv-posicao 212,769 591×54 · tv-quadro 817,71 804×538 · tv-faixa 817,618 804×204 · tv-visoes 1768,74 152×272.
  · Dados: TODOS os blocos saem de blocos.pacote(s,{plano}) (web/command-box/cerebro/cerebro-tv-blocos-gps.js:541, conta pura) com o cérebro
    criarCerebroGpsTv({guardarVoltas:true, guardarPontos:true}) — o MESMO que o app já cria (tools/entrada-cerebro.js). Desenho no mockup:
    desenharQuadro 8918, pinta 8984, desenharPosicao 9002, desenharNuvem 9046, desenharGlass 9077, desenharFaixa 9136, cabeçalho RaceBox 9343+
    (pintarCabecalho, odômetro), mapa: desenharRastro 8666 / desenharTrechosMapa 8760 / desenharTrocas 8743 (cores COR/corKmh 8607-8626).
  · Plano do stint: navegador lê por lerUltimoPlanoStint({carroId}) (web/cockpit/treino-stint.js:115, fetch à envelopes_seguranca_stint;
    carro padrão Bubi 641a81e7-3192-4e68-8183-b8401f105574). JavaScriptCore não tem fetch → Swift faz o GET e entrega a resposta à MESMA função
    por um fetchFn (Promise resolvida pelo Swift), sem copiar regra.
  PRÓXIMO: (1) porta P1TV.blocos(agoraMs) + P1TV.lerPlano no tools/entrada-cerebro.js → empacotar-cerebro.mjs → provar-cerebro.mjs (+ item novo:
  blocos do app = blocos do navegador na mesma gravação); (2) SwiftUI da VISÃO GERAL no arranjo medido acima (nova TelaGeral.swift; Visão geral
  da coluna passa a abrir ela); (3) simulador tvOS: foto do app × foto do navegador na mesma volta; (4) reinstalar na Apple TV; (5) memória:
  ordem de 07/11 vira a de 06/11 (feedback_p1fast_tvbox_app_comissao_2026-11-06.md). Vídeo: conferir se a Daily tem kit de tvOS.
- 07/11 08h22: ponto de parada RETOMAR 1107-0821 (passe ~/.claude/retomadas/20261107-0821-tvbox.md). Próximo: porta P1TV.blocos + lerPlano no entrada-cerebro.js. Memória: decisão de 07/11 gravada (feedback_p1fast_tvbox_app_comissao_2026-11-06.md).

## RETOMADA 1107-0821 (07/11, depois do /clear; escrita antes da 1ª escrita)
Passe × conferido agora: emissor TESTE pid 66256, :5199 pid 35349, :5198 pid 68114 vivos — confere; território tvbox-igual-1107 nesta janela
(ttys002: ios/p1fast-tv + pasta da obra) — confere; resposta do painel p1fast-tvbox-visoes-2307 NÃO chegou (~/Downloads vazio); mockup md5 agora
e433215a… (depois da limpeza da pista das 08h1x — esperado). Sigo do passo 1: porta P1TV.blocos + P1TV.lerPlano no tools/entrada-cerebro.js.
- 07/11 ~08h2x (retomada 1107-0821) PASSO 1 FEITO EM PARTE — porta nova no cérebro do app (tools/entrada-cerebro.js; cópias antes em
  _versoes/*-antes-blocos-0821.*): P1TV.blocos(agoraMs) = JSON de blocos.pacote(snapshot, {plano}) (casa nasce no reiniciar(), como
  novoCerebro() do mockup), P1TV.posicao(agoraMs), P1TV.lerPlano(carroId, pedir, agoraIso) → lerUltimoPlanoStint com fetchFn que chama
  `pedir(id,url,cabecalhosJson)` do Swift, P1TV.respostaPlano(id,status,corpo) resolve a Promise, P1TV.planoLido(). Pacote refeito
  (155 KB, 23 fontes, impressão 97a402ea…) e provar-cerebro 50/50 APROVADO — AINDA SEM o item novo «blocos do app = blocos do navegador».
  FALTA no passo 1: (a) item na catraca: P1TV.blocos(fim) === JSON.stringify(criarCerebroTvBlocosGps().pacote(direto.snapshot(fim),{plano:undefined}))
  na gravação de 31/10 + controle (cérebro sem voltas ≠); plano: fetchFn falso → respostaPlano(200,'[{"plano_stint":{...},"created_at":...}]')
  → blocos().plano.tem === true; controle status 500 guarda o último. (b) rastro com a FASE: quadro().rastro hoje = [x,y,kmh];
  o navegador pinta corPonto(p) = p.fase ? COR[fase] (freio #FF5A4E, acel #3FE08C, embalo #D4AF37) : corKmh → acrescentar 4º número
  (0 nada,1 freio,2 acel,3 embalo) e o Swift usar. (c) porta P1TV.mapa(agoraMs): trechos (lista: tipo, i, entrada/saida/apice x,y) +
  trechoAtual, trocas {volta,ultima} (losango #7DD3FC), traseira {temGiro, volta, ultima} (triângulo #C4A1FF) — desenhos em
  mockup 8743-8796. Mapa do modo TV: viewBox '-81.3 168.05 972.6 594.6' (mockup 9664).
  ARRANJO para o SwiftUI (base 1280×720 do quadro da TV; escala = min(W/1280,H/720) na área sem a coluna das visões):
  header x2 y0 1277×57 · glass x177 y5 533×48 · coluna VOLTAS x0 y61 51×583 · vídeo x57.6 y58.5 512×288 · nuvem G x382 y113 178×178 ·
  mapa x57.6 y350 512×313 · posição x57.6 y666 512×47 · quadro x582 y61 696×467 · faixa x582 y536 696×177. CSS e formatos: mockup
  8425-8600 (qc-*, fx-*, ps-*, gl-*), desenharQuadro 8918, Posicao 9002, Nuvem 9046 (G_ESCALA 1,5; k=55/1,5), Glass 9077, Faixa 9136
  (FX W200 V0 2 V1 54 FM 57,5-61 FA 62,5-66 D 70-96; escala fixa 60–180 km/h; anteriores #A78BFA/#F472B6/#2DD4BF op .9/.62/.38),
  coluna voltas 9523 (v.n, «melhor» verde ou ±delta). Cabeçalho: «P1·FAST / BRASÍLIA / 5.384 m» é texto FIXO do mockup (3476-3502);
  células BAT GPS T4000 5G RT / TEMP ALT HPa REC TIER: no modo TV só GPS = satélites, o resto «—».
- 07/11 ~08h2x: ponto de parada (janela passou de 200 mil). Próximo: (a)(b)(c) acima → TelaGeral.swift.
- 07/11 08h26: ponto de parada RETOMAR 1107-0826 (passe ~/.claude/retomadas/20261107-0826-tvbox.md). Próximo: item (a) na catraca, (b) fase do rastro, (c) porta P1TV.mapa → TelaGeral.swift.

## RETOMADA 1107-0826 (07/11, depois do /clear; escrita antes da 1ª escrita)
Passe × conferido agora: emissor TESTE pid 66256, :5199 pid 35349, :5198 pid 68114 vivos — confere; território tvbox-igual-1107 nesta janela
(ttys002) — confere; painel p1fast-tvbox-visoes-2307 sem resposta (~/Downloads vazio); provar-cerebro 50/50 APROVADO, impressão 97a402ea — confere.
Sigo do item (a) catraca blocos app = navegador, (b) fase no rastro, (c) porta P1TV.mapa → TelaGeral.swift.
- 07/11 ~08h3x (retomada 1107-0826) (a)(b)(c) FEITOS E PROVADOS no cérebro do app (tools/entrada-cerebro.js; cópia antes = _versoes/*-antes-blocos-0821.*):
  · (b) quadro().rastro = [x, y, kmh, fase] (0 sem G, 1 freio, 2 acel, 3 embalo — FASE_NUM sobre p.fase do cérebro).
  · (c) P1TV.mapa(agoraMs) = { trechoAtual, curvas[{i,nome,entrada,saida,apice}], trocas{volta,ultima}, traseira{volta,ultima} (vazia sem giro) };
    pista() ganhou viewBoxTv [-81.3,168.05,972.6,594.6] (VIEWBOX_TV; a catraca lê do mockup svgMapa.setAttribute).
  · Pacote refeito: 157 KB, 23 fontes, impressão 44e95dda1c827251. provar-cerebro 71/71 APROVADO (era 50; +21 itens: blocos app = régua no
    fim e em 6 pontos no meio de voltas com o app lido a cada mensagem; posicao; fase do rastro = cérebro + régua ligada (as 3 fases) + controle
    sem G; mapa curvas/trecho/trocas/traseira + controle sem giro; viewBoxTv + controle; plano: URL+chave, 200 → plano = lerUltimoPlanoStint
    da fonte, blocos.plano de hoje, controle 500 guarda o último, id desconhecido ignorado; controle cérebro sem voltas ≠).
  · 2 reprovações no caminho, ambas RÉGUA ERRADA (triadas): fase medida no fim da gravação (7 pontos, carro entrando no box) → medida no
    meio da volta (msg 1300); rastro guardado por referência (array vivo cresceu 675→1166) → cópia na hora.
  PRÓXIMO: TelaGeral.swift no arranjo medido + Cerebro.swift (blocos/mapa/posicao/pedir plano) + ModeloTV (blocos 4 Hz, plano 60 s).
- 07/11 ~08h3x LEITURA para a TelaGeral.swift (nada de Swift escrito ainda): foto da TV do navegador = scratchpad 612904a9…/nav-geral-0845.png
  (1920×831). Mockup: quadro 8880-9001 (QC colunas Entrada/Freada/Mínima/Saída/Tempo, qcSinal, qcRelogio m:ss,d, qcPlano, trilha), posição 9002,
  nuvem 9046 (k=55/1,5, anéis 0,5/1/1,5, celulas [l,a,n,int] op .14+.76·int), glass 9077 (barras acel #38BCFF/alív #5B6270/freio #FF5A4E),
  faixa 9136 (FX, escala 60–180, anteriores, freadas, delta, cursor, nomes), CSS 8425-8600 (tv-quadro/qc-*, fx-*, ps-*, gl-*, tv-nuvem),
  coluna VOLTAS = renderizador 'stint-bar' 9523, cabeçalho pintarCabecalho 9358, asfalto <linearGradient id="asphalt"> 3529, #track 3554
  (NÃO dar grep com saída nessa linha: o path inteiro tem ~25 KB). Plano do Swift: desenhar em base 1280×720 com fator k = min(W/1280,H/720)
  multiplicando posições e fontes (sem scaleEffect, para o texto não borrar).
- 07/11 08h36: ponto de parada RETOMAR 1107-0836 (passe ~/.claude/retomadas/20261107-0836-tvbox.md). Próximo: Cerebro.swift/ModeloTV + TelaGeral.swift.

## RETOMADA 1107-0836 (07/11, depois do /clear; escrita antes da 1ª escrita)
Passe × conferido agora: emissor TESTE pid 66256, :5199 pid 35349, :5198 pid 68114 vivos — confere; território tvbox-igual-1107 nesta janela
(ttys002) — confere; painel p1fast-tvbox-visoes-2307 sem resposta (~/Downloads vazio); pacote Resources/cerebro-tv.js impressão 44e95dda1c827251 — confere.
Sigo do passo 2: Cerebro.swift (blocos/mapa/posicao/plano) + ModeloTV + TelaGeral.swift.
- 07/11 ~08h4x (retomada 1107-0836) LEITURA CONCLUÍDA, NADA de Swift escrito ainda (janela chegou a 200 mil):
  · Amostra REAL do que o cérebro do app devolve: amostra-blocos-msg2500.json nesta pasta (gerada por amostra-blocos.mjs: `node amostra-blocos.mjs 2500 <saida>`,
    roda o pacote Resources/cerebro-tv.js num contexto pelado sobre a gravação de 31/10). Foto-alvo copiada para nav-geral-0845.png nesta pasta.
  · Formatos p/ os struct Swift (todos opcionais onde pode vir null): blocos = {stint{voltas[{n,tempoS,deltaS,melhor,ultima,descarte}],melhor,...},
    quadro{perda{volta,frase,...}|null, volta{n,decorridoS,deltaAgoraS}, kmh, ultimaS, melhor{n,tempoS}, refVolta, voltasFechadas, idealTrechosS,
    somaDeltaS, curvas[{i,nome,estado('agora'|'feita'|'aguardando'),ultimaVolta,ehRef,aoVivo,maisPerdeu,melhor/ultima/delta{entrada,freadaM,vmin,saida,tempoS}|null,
    progresso|null, trilha[{de,tom('freia'|'acelera')}]|null}]}, plano (null=lendo | {tem:false} | {tem,deHoje,dia,voltas,paradas[{volta,motivo}],
    feitas,faltam,proximaParada{volta,emVoltas}}), faixa{casas,melhor{n,tempoS,kmh[],freadas[{de,ate}]},atual{n,kmh[],ate,freadas},
    anteriores[{n,tempoS,valida,descarte,kmh[]}],cursor,delta[],deltaAgoraS,curvas[{nome,de,ate}]} (kmh/delta podem ter null),
    posicao{fase,carro{frac,m,alem,lado}|null,ghost{volta,como,trecho{i,nome,tempoS},frac,alem}|null,semFantasma,verde{trecho,nome,ganhouS}|null,motivo},
    nuvemG{passo,limiteG,total,maxN,voltas,celulas[[c0,c1,n,int]],vivo{l,a,zeroOk}|null,rastro[{l,a}]} (x=a·k ou c1·k, y=−l·k ou −c0·k, k=55/1,5 no viewBox −60..60),
    tempoG{atual/ultima/melhor{n,ok,motivo,acelS,alivioS,freioS,acelPct,alivioPct,freioPct}}. mapa = {trechoAtual,curvas[{i,nome,entrada,saida,apice}],trocas{volta,ultima},traseira{volta,ultima}}.
  · Desenho (mockup): rastro corPonto = fase? COR[freio #FF5A4E, acel #3FE08C, embalo #D4AF37] : corKmh, traço 6 no espaço girado; curvas: anel entrada r5 (aceso r7)
    #D4AF37 op .55/1, ponto saída r3,2/4,5, cruz branca ápice r4/5; trocas losango #7DD3FC r5 op.35 (última)/r7 op.9; traseira triângulo #C4A1FF r6/8;
    asfalto: runoff traço 30 (#3A3328→#1F1B14, op .85) + asfalto traço 22 gradiente vertical #707684/#42464E/#282D34 + linha central branca .4 tracejada 3 9 op .10;
    largada: 2 linhas #D4AF37 1,5 em x407/423 y695–720 (espaço do traçado). Enquadramento: pontos girados → viewBoxTv [-81.3,168.05,972.6,594.6] meet.
    Cabeçalho: brand 13% (P 1 · F A S T 8px .32em #D4AF37 op.7; B R A S Í L I A 13px peso 200 .20em; 5.384 m 15px peso 300 ouro); células x716–1150 (5×2,
    chave 7px .20em rgba(212,175,55,.55), valor 13px peso 500 #F5F0E0); linha de baixo rgba(212,175,55,.18). Coluna VOLTAS: «voltas» 7px .12em ouro .78;
    por volta «v1» 6px ouro .62 e valor 8px (melhor #3FE08C «melhor»; ±delta: ≤0 #3FE08C, <0,1 #EAD9A0, senão #FFB347). Fontes/cores do quadro, faixa, posição,
    nuvem e glass: CSS do mockup 8425-8600 (tamanhos em px do quadro 1280×720 → multiplicar por k).
  PRÓXIMO (sem mudança): Cerebro.swift (structs acima + blocos/mapa/posicao + lerPlano com `pedir` @convention(block) → URLSession → respostaPlano no MainActor;
  Pista ganha viewBoxTv opcional) → ModeloTV (blocos+mapa nos tiques %5 ∈ {0,2} = 4 Hz, posição 10 Hz, plano a cada 60 s, carro Bubi) → TelaGeral.swift → TelaRaiz «geral».
- 07/11 08h41: ponto de parada RETOMAR 1107-0841 (passe ~/.claude/retomadas/20261107-0841-tvbox.md). Próximo: Cerebro.swift/ModeloTV + TelaGeral.swift (formatos no bloco LEITURA CONCLUÍDA acima).

## RETOMADA 1107-0841 (07/11, depois do /clear; escrita antes da 1ª escrita)
Passe × conferido agora: emissor TESTE pid 66256, :5199 pid 35349, :5198 pid 68114 vivos — confere; território tvbox-igual-1107 nesta janela
(ttys002) — confere; painel p1fast-tvbox-visoes-2307 sem resposta (~/Downloads sem arquivo); pacote impressão 44e95dda1c827251 — confere.
Sigo do passo 2: Cerebro.swift (structs + blocos/mapa/posicao/plano) → ModeloTV → TelaGeral.swift. Leitura econômica (janela anterior estourou lendo).
- 07/11 ~09h0x (retomada 1107-0841) SWIFT ESCRITO, AINDA NÃO COMPILADO (cópias antes: _versoes/{Cerebro,ModeloTV,TelaVisoes,TelaTV}-antes-geral-0841.swift):
  · Cerebro.swift: structs Blocos (stint, quadro=Curvas, plano, faixa, posicao, nuvemG, tempoG; cada bloco com try? próprio), MapaExtra; Pista.viewBoxTv;
    blocos/mapa/posicao(agoraMs); lerPlano(carroId) com `pedir` @convention(block) → URLSession → respostaPlano no MainActor; planoLido() texto cru.
  · ModeloTV.swift: @Published blocos/mapaExtra/posicao; na visão geral posição a cada tique (10 Hz), blocos+mapa nos tiques %5 ∈ {0,2}; plano a cada
    60 s (carro padrão Bubi; «-carro <id>» na abertura); lerVisao «geral» lê na hora.
  · TelaGeral.swift NOVO: base 1280×720 × k (arranjo medido), CabecalhoGeral, GlassTempoG, ColunaVoltas, CaixaVideo (aviso «vídeo ainda não chega no app
    da Apple TV»), NuvemForcaG, MapaGeral (viewBoxTv, asfalto, rastro pela fase, curvas/trocas/traseira, carro vermelho como na foto), PosicaoNaPista,
    QuadroCurvas+LinhaCurva, FaixaVolta. TelaVisoes.swift: default → TelaGeral (TelaTV.swift preservado, não usado na geral).
  PRÓXIMO: xcodegen --spec project.yml → compilar (receita do simulador com -derivedDataPath na memória reference_p1fast_appletv_freadas_e_bancada_mac.md)
  → consertar erros → simulador: foto × nav-geral-0845.png → travas (smoke:tv-app, smoke:arquitetura, node-smoke-tv-visoes, node-smoke-gps-tv)
  → conferir o plano chegando no JavaScriptCore (microtarefas da Promise) → reinstalar na Apple TV → painel p1fast-tvbox-visoes-2307.

## RETOMADA 1107-0850 (07/11, depois do /clear; escrita antes da 1ª escrita)
Passe × conferido agora: emissor TESTE pid 66256, :5199 pid 35349, :5198 pid 68114 vivos — confere; território tvbox-igual-1107 nesta janela
(ttys002) — confere; painel p1fast-tvbox-visoes-2307 sem resposta (~/Downloads sem arquivo); git status: Cerebro/ModeloTV/TelaVisoes modificados +
TelaGeral.swift novo — confere. Sigo do passo 1: xcodegen → compilar no simulador tvOS → consertar erros.
- 07/11 ~08h5x (retomada 1107-0850) COMPILADO E ABERTO NO SIMULADOR:
  · 1º build: 1 erro (TelaGeral.swift:214, Text concatenado longo estoura o type-check) → função textoTempos em partes → BUILD SUCCEEDED
    (log scratchpad build-sim-2.txt). Simulador 89F5D023: abre na Visão geral; plano do stint CHEGA dentro do app («31/10 · 5 voltas · sem parada ·
    não é de hoje», igual ao navegador) → passo 3 do passe (microtarefas da Promise) dispensado: funciona sem drenar.
  · Acertos × foto nav-geral-0845.png: marca com espaços literais do mockup («P 1 · F A S T», «B R A S Í L I A»), à esquerda, linha fina à direita,
    5.384 m com .06em; nuvem G: letter-spacing só em ACEL/FREIO/FORÇA G (o «sem G do RaceBox» encostava no ACEL).
  · Travas: smoke:tv-app 71/71 APROVADO · smoke:arquitetura 52 ok/0 fail · node-smoke-tv-visoes 60 ok/0 · node-smoke-gps-tv 108 ok/0.
  · Em curso: 6 fotos de minuto em minuto (scratchpad sim-geral-t1..t6.png) para ver voltas/faixa/coluna VOLTAS/rastro pela fase preenchidos.
  · Foto t3 (08h58, 1:01 de volta 1): rastro do mapa PELA FASE (verde/vermelho/ouro) como no navegador, nuvem com células, glass com barras,
    quadro das curvas com valores e «passando agora · ao vivo», faixa com a velocidade e as freadas — tudo vivo no app.
  · Acertos da rodada (cópia antes: _versoes/TelaVisoes-antes-coluna-igual-0905.swift): coluna de visões = .tv-visoes do mockup (e = min(W/1412, H/720),
    largura 132·e, topo 64·e, número da tecla em cima do nome, ativa ouro .14 + borda ouro, foco = borda ouro .45); selo = #cb-live-selo do modo TV
    (pílula 22 px no canto); tela ignora a margem de segurança da TV (como o navegador); etiquetas «Melhor/Última/Ao vivo» sem maiúsculas (mockup).
  · Foto t6 (09h01, volta 2): IGUAL ao navegador com dado real — volta 2 1:24,2 Δ −1,05, última/melhor 2:38,7, glass 3 linhas, coluna VOLTAS «v1 melhor»,
    quadro com diferenças e REF, «Soma · última − melhor −0,71 s · Ideal pelos trechos 2:38,7», faixa v2 × v1 com ganha/freadas, linha de posição com
    fantasma. Foto da coluna nova: scratchpad sim-coluna-1.png (selo em pílula, VISÕES numeradas) — confere com nav-geral-0845.png.
  · 09h02 INSTALADO E ABERTO NA APPLE TV: instalar-na-appletv.sh 8608… 8608… → BUILD assinado, perfil inclui a TV, «App installed», «Launched»
    (log scratchpad instalar-geral.txt); devicectl processes: p1fast-tv rodando (pid 1005) às 09:02:47.
  · Escolha minha (ambiente da tela): foco do controle = borda ouro .45 do :focus-visible do navegador (antes era moldura branca 1,04×) — «igual».
    Se na TV o foco ficar difícil de ver, voltar a moldura branca (cópia _versoes/TelaVisoes-antes-coluna-igual-0905.swift).
  PRÓXIMO: (1) painel p1fast-tvbox-visoes-2307 tem 3 frases VELHAS: contexto «o app ainda não recebe essas contas»; Q4-A porque «porta de leitura do
    plano no app, que ainda não existe»; Q5-C porque «o STINT do app não tem plano» → hoje o app lê o plano pela MESMA leitura do navegador
    (lerUltimoPlanoStint via pedir/URLSession, entrada-cerebro.js:60-86) e mostra a Visão geral igual; cópia antes: _versoes/painel-…-antes-app-igual-0900.json;
    editar JSON → montar-painel.py <template> <json> .claude-perguntas/pendentes/p1fast-tvbox-visoes-2307.html → reabrir (abrir-sem-foco.sh) → monitorar.sh
    em 2º plano (há 2 escutas órfãs de conversas antigas: pids 8124 e 36653). (2) abrir a aba :5198 ?tv=1&canal=cockpit-bubi-dev-appletv para ele comparar
    com a Apple TV. (3) commit não pedido — o auto-save leva.

## RETOMADA 1107-0903b (07/11 ~09h1x, depois do /clear; escrita antes da 1ª escrita)
Passe × conferido agora: território tvbox-igual-1107 em ttys002 (esta janela) — confere; emissor 66256, :5199 35349, :5198 68114 vivos — confere;
painel p1fast-tvbox-visoes-2307 sem resposta em ~/Downloads — confere; escutas órfãs 8124 e 36653 vivas (mesmo slug, conversas anteriores desta
janela) → encerro e religo UMA escuta desta conversa; git status igual ao passe. Sigo do passo 1: corrigir as 3 frases velhas do painel.
- 07/11 ~09h0x (retomada 1107-0903b) PAINEL p1fast-tvbox-visoes-2307 ATUALIZADO (cópia antes: _versoes/painel-…-antes-app-igual-0900.json, idêntica ao
  JSON antes da edição — cmp): contexto «o app ainda não recebe essas contas» → «desde 07/11 o app mostra a mesma Visão geral, com as mesmas contas
  (inclusive a linha de posição) e o plano do stint lido pela mesma leitura»; Q4-A porque → «não depende de nada novo: o plano não diz se o dia é
  corrida»; Q4-B → «depende de o plano passar a dizer que é corrida (hoje não diz)»; Q5-C → «Porta só de leitura para as GRAVAÇÕES» (o plano já é
  lido); Q5-B porque + «a leitura do plano também usa o acesso anônimo»; Q2-C → «o plano passe a dizer qual pneu (hoje não diz)». Fontes:
  entrada-cerebro.js:60-86 + Cerebro.swift:330-349 (app lê o plano); treino-stint.js:115-124 (chave anônima; sem campo corrida/pneu — grep vazio);
  ios/p1fast-tv/Sources sem leitura de gravação (grep vazio). Remontado (9 perguntas), recarregado no Chrome dele, escutas órfãs 8124/36653
  encerradas, UMA escuta nova desta conversa ligada.

## OBRA «11 ERROS DO CÉREBRO» — autorizada pelo Flávio 07/11 ~09h1x («sim. pode corrigir os 11 erros»)
Lista e ordem: ANEXO-app-tvbox.html §3 (= comissao/06-critico.md §5 + 4b do conferente). Território tvbox-igual-1107 ampliado (web/command-box/cerebro,
tests, mockup-command-box-vista-piloto.html, ios/p1fast-tv). NENHUM código mexido ainda (só leitura). Números citados nas linhas do crítico são de
versão antiga — conferir no arquivo atual (cerebro-gps-tv.js 595 l.; cerebro-tv-blocos-gps.js 760 l.).
DESENHO (decidido, seguir):
- Erros 1+2+6 juntos, casa cerebro-gps-tv.js:
  · 6: parada conta também quando a TRANSMISSÃO ACABA com o carro parado (snapshot(nowMs): nowMs − agora.t > SEM_DADO_MS e paradoDesdeT != null e
    !paradaContada → mesma marcação do verParada, idempotente); expor snapshot.parado {desdeT, s, contada}. Testes que passam o fim da gravação devem
    chamar snapshot(últimoT + SEM_DADO_MS + 1) (conferir montarPaginaVolta em cerebro-pagina-volta.js:146-190).
  · 1: a volta 'resfriamento' (= parou antes de RESFRIA_FRAC depois da linha = entrou no box) ganha validade POR TRECHO, regra ÚNICA adotada do
    volta-sozinha.js do outro ramo (commit 1801238ed, resumoDoDia): varre do ÚLTIMO trecho para trás; sai o trecho cujo tempo foge > 8% (DESVIO_TRECHO_BOX)
    da mediana das voltas válidas; para no 1º que não foge; sem volta válida, sai a volta inteira. Aquecimento/parada: nenhum trecho vale (regra 28/10).
    Campo por volta: v.trechosValem (nº de trechos do início que valem) ou equivalente.
  · 2: UMA função de referência no cérebro: snapshot.referencia = { n, tempoS, nome «melhor válida do dia · V3», idealS, idealComo 'trechos'|'setores',
    trechos[i] = {n, tempoS} melhor passagem VÁLIDA }; melhorVolta/deltaUltimaS/melhoresSetores/voltaIdealS passam a ser só de válidas (voltaIdealS = a
    ideal única: trechos se houver, senão setores); trechos.melhoresS/voltaIdealS/perdasUltima = os mesmos números das válidas; consistência e média só
    válidas; Δ acumulado soma só válidas. Blocos (curva, coach, posicao/fantasma, quadro, verde) usam s.referencia.trechos[i].n em vez dos laços próprios.
    Consumidores a conferir: mockup :8714-8823, :9511-9519; entrada-cerebro.js:131-132; cerebro-pagina-volta.js:170-185; web/volta/pagina-volta.html.
    Testes que hoje afirmam a DIFERENÇA (node-smoke-gps-tv.mjs:393 «ideal com todas é outro número») viram «mesmo número» + controle que reprova.
  · Prova: gravação 31/10 (fixture volta-sozinha-2026-10-31) → V4 'resfriamento', S/reta final fora; ideal ≠ 155,172 (com V4 inteira); referência V3.
- 3: chegada-gps.js:51-60 — buraco entre os 2 pontos da linha > KM_BURACO_MS → volta(s) com tempo não confiável, fora da referência (motivo no pacote).
- 4b: lugaresRepetidos(pancadas) só refaz quando FECHA um grupo (cache pelo nº de grupos fechados). 4: freadas incrementais fora da linha da tela
  (entrada-cerebro.js ~99-107 + ModeloTV.swift; conferir).
- 5: regra «sessão nova» no cérebro (dia de Brasília diferente ou buraco longo sem dado) → reiniciar; app e TV do navegador usam a mesma.
- 7: LUGAR_FRAC → LUGAR_M = 13 m ÷ 5.476 m (traçado oficial, provar-cerebro.mjs:155); comentário certo; faixa diz «velocidade» (casa ~27 m).
- 8: cerebro-replay.js (~241-245) janela da curva começa na pisada (inicioFreadaM), senão ANTES_DA_ENTRADA_M.
- 9: cerebro-pagina-volta.js pontosDaGravacao repassa gVert e giroZ.
- 10: régua única «freou no ponto» = 5 m exportada do cérebro; TelaFreadas.swift (~208, 3 m) lê do pacote.
Cada um: catraca + controle que reprova; no fim todas as travas (smoke:gps-tv, tv-blocos-gps, tv-quadro-curvas, tv-faixa-volta, tv-tempo-nuvem-posicao,
trechos-volta, tv-visoes, tv-replay, pagina-volta, arquitetura, tv-app) + reempacotar o cérebro do app (ios/p1fast-tv/Resources/cerebro-tv.js) + simulador.

### RETOMADA 1107-0918 (07/11, conversa nova depois do /clear)
- Passe diz: nada de código mexido; território tvbox-igual-1107 ampliado. CONFERIDO: território vivo nesta janela (ttys002) com os 5 caminhos;
  git status mostra ios/p1fast-tv/* modificados (obra anterior «app igual ao navegador»), cérebro web sem modificação. Painel 2307 sem resposta
  em ~/Downloads; escuta velha encerrada e rearmada nesta conversa. Segundo plano vivo: emissor 66256, :5199 (35349), :5198 (68114).
- Pedido NOVO (via janela imac-78, palavras dele ~09h20): NUVEM DE G sobre o vídeo — sai o rastro branco; fica bolinha viva; nova bolinha
  FANTASMA = G da melhor passagem válida do trecho em curso na mesma fração; casas amarelas = só passagens do trecho em curso (histórico +
  volta atual); trocou de trecho, limpa; rótulo «Curva 01 · N passagens». Vale TV web e app. ASSUMIDO por esta janela, entra logo depois do erro 2.
- 07/11 ~09h3x (conversa 1107-0918) — AINDA NENHUM CÓDIGO MEXIDO. Feito: cópias em _versoes/*-antes-11erros-1107.js (cerebro-gps-tv,
  cerebro-tv-blocos-gps, cerebro-pagina-volta, entrada-cerebro). LINHA DE BASE das travas (antes de mexer): gps-tv 108/0, tv-blocos-gps 26/0,
  tv-faixa-volta 37/0, tv-quadro-curvas 35/0, tv-tempo-nuvem-posicao 72/72, tv-visoes 60/0, tv-replay 65/0, trechos-volta 24/0, arquitetura 52/0,
  pagina-volta 45/1 — a falha JÁ EXISTIA: «iPhone: os 16 arquivos da página têm cópia idêntica no app» (ios/p1fast-ios/Resources/Cockpit/web
  desatualizado em cerebro-pagina-volta.js e cerebro-gps-tv.js; fora do território — só anotar, não recopiar o app do iPhone).
- Detalhes de desenho fechados nesta leitura (seguir):
  · erro 6: montarPaginaVolta (cerebro-pagina-volta.js:155) passa a chamar snapshot(último t + SEM_DADO_MS + 1) — gravação acabada = transmissão
    acabou. TV web chama snapshot(relogio()), app snapshot(agoraMs): os dois já passam o relógio; __aplicarPainelStint chama sem nowMs (não marca).
  · erro 2: deltaUltimaS = última VÁLIDA − melhor válida (expor ultimaValidaN); overlay da TV (mockup desenharTempos ~8816) mostra o Δ com o nº.
    stint.voltas continua com todas (cada uma com descarte), deltaS contra a melhor válida; média/total/consistência/Δ acumulado só válidas.
    melhoresSetores só de voltas sem descarte. Quadro: MELHOR por curva = s.referencia.trechos[i] (n por linha) → mudar o rótulo
    «MELHOR = volta nº X» no mockup (~8937, ~8964) e TelaGeral.swift (~675, ~776) para «MELHOR = sua melhor passagem válida em cada curva»;
    somaDeltaS passa a ser «quanto falta para a ideal». Faixa (volta inteira) segue com a melhor volta válida (referencia.n).
  · Consumidores conferidos por grep: mockup 8714-8720 (setores/ideal), 8778-8792 (linhasTrechos lê s.trechos.validas — manter o campo), 8816-8823,
    8937/8963/8964/8967, 9505-9519; entrada-cerebro.js:131-132; cerebro-pagina-volta.js:170-185; web/volta/pagina-volta.html:150-176,302-311;
    TelaGeral.swift 675/763/776/798; TelaTV.swift:88; Cerebro.swift:24,156. Testes que mudam: node-smoke-gps-tv.mjs:56-58,366-396;
    node-smoke-trechos-volta.mjs:84-94; tv-quadro-curvas:79-101,203; tv-blocos-gps:69-86; tv-faixa-volta:158; tv-tempo-nuvem-posicao:71,298.
- Combinados com outras janelas (07/11 ~09h3x): imac-78 passou a NUVEM DE G para esta janela e encerrou (não escreve aqui). imac-54 («P1FAST -
  estudo freada no mapa da TV», worktree tv-freada-mapa) faz estudo do mapa (ápice, pisou/soltou, linha da melhor passagem) SEM tocar aqui;
  avisei que esta janela não mexe em desenharTrechosMapa/desenharTrocas/mapa do TelaGeral, e que a melhor passagem mora em
  s.referencia.trechos[i].n — prometi avisar quando a referência estiver commitada.

### RETOMADA 1107-0924 (07/11, conversa nova depois do /clear; escrita antes da 1ª escrita de código)
- Passe × conferido: território tvbox-igual-1107 vivo em ttys002 (esta janela) com os 5 caminhos — confere; emissor 66256, :5199 35349,
  :5198 68114 vivos — confere; painel 2307 sem resposta em ~/Downloads — confere; escuta órfã 36338 (conversa anterior) encerrada, UMA nova
  desta conversa; git status igual ao passe (cérebro web sem modificação). Sigo do passo 2: erros 1+2+6 em cerebro-gps-tv.js.
- 07/11 até 09h31 (conversa 1107-0924) — AINDA NENHUM CÓDIGO MEXIDO. Li inteiros cerebro-gps-tv.js, cerebro-tv-blocos-gps.js, cerebro-replay.js
  (:55-215), entrada-cerebro.js:88-180, Cerebro.swift, TelaTV.swift:75-100, mockup 3604-3626/8706-8830/8925-8975/9495-9525. Desenho FECHADO (escrever direto):
  · cerebro-gps-tv.js: export DESVIO_TRECHO_BOX = 0.08 + mediana(); marcarParada() tirada do verParada (mesmo corpo); no snapshot, ANTES das contas:
    if (nowMs != null && agora && nowMs − agora.t > SEM_DADO_MS && paradoDesdeT != null && !paradaContada) marcarParada(); expor
    snapshot.parado = {desdeT, s, contada} | null. marcarValidade(validas) a cada snapshot: sem descarte → v.trechosValem = nº de trechos;
    'resfriamento' com trechos → varre do último para trás contra a mediana das válidas com todos os trechos (> 8% sai; para no 1º que não foge;
    sem válidas = 0); aquecimento/parada/sem trechos → 0. referencia SEMPRE objeto: {n, tempoS, nome 'melhor volta válida · V<n>', idealS,
    idealComo 'trechos'|'setores'|null, trechos[i] = {n, tempoS}|null (só i < v.trechosValem, empate = a 1ª), fora[{n, motivo, trechosValem}]}.
    melhorVolta/ultimaValidaN/deltaUltimaS (última VÁLIDA − melhor válida)/melhoresSetores (só sem descarte)/voltaIdealS (= referencia.idealS)/
    trechos.melhoresS = validas.melhoresS = referencia.trechos[i].tempoS; trechos.voltaIdealS = validas.voltaIdealS; perdasUltima = perdasValida;
    consistencia = consistenciaDe(validas). Atualizar o cabeçalho (parágrafo dos descartes + referência única).
  · cerebro-replay.js: indexarSessao → c.snapshot(tFim + SEM_DADO_MS + 1); no passo(), quando vira fim (t >= TFIM) chamar UMA vez
    exibido.c.snapshot(TFIM + SEM_DADO_MS + 1) (marca a parada sem mudar o tCerebro da tela — a TV do replay continua "fresca" no fim).
  · cerebro-pagina-volta.js:155 snapshot(null) → snapshot(último t + SEM_DADO_MS + 1).
  · blocos: validasEMelhor → melhorV = a volta de s.referencia.n; refDoTrecho(i) = a volta de s.referencia.trechos[i].n (curva, coach, posicao/
    fantasma, quadro por linha com refVolta próprio); stint.mediaS/totalS/nValidas só válidas, deltaS de cada volta contra a melhor válida,
    idealS = s.referencia.idealS + idealComo; deltaAcum soma só válidas, contra 'melhor volta válida'; quadro.melhor/refVolta = melhor volta
    (faixa e cabeçalho), MELHOR de cada linha = melhor passagem válida da curva.
  · telas: mockup desenharTempos mostra o Δ com «· V<ultimaValidaN>» quando a última volta não é a válida; stint «média» com «N válidas» e «ideal
    pelos trechos|setores»; quadro rodapé «MELHOR = sua melhor passagem válida em cada curva» e soma = «quanto falta para a ideal»; entrada-cerebro
    quadro() ganha deltaN = s.ultimaValidaN; TelaTV.swift mostra «· v<deltaN>» no Δ quando deltaN ≠ ultima.n; TelaGeral.swift 675/776/794-799 iguais
    ao mockup. web/volta/pagina-volta.html está FORA do território: conferir (territorio.sh conferir) antes de mexer; se só lê os campos, não muda.

### RETOMADA 1107-0930 (07/11, conversa nova depois do /clear; escrita antes da 1ª escrita de código)
- Passe × conferido: território tvbox-igual-1107 vivo em ttys002 com os 5 caminhos — confere; emissor 66256, :5199 35349, :5198 68114 vivos —
  confere; painel 2307 sem resposta em ~/Downloads — confere; escuta órfã 86509 (conversa anterior) encerrada, UMA nova desta conversa;
  git status igual ao passe (cérebro web sem modificação). Sigo do passo 2: escrever erros 1+2+6 pelo desenho fechado em «(conversa 1107-0924)».
- 07/11 ~09h5x (conversa 1107-0930) — ERROS 1+2+6 ESCRITOS no cérebro (sintaxe ok, node --check), telas AINDA NÃO:
  · cerebro-gps-tv.js (595→658 l.): DESVIO_TRECHO_BOX 0.08 + mediana; marcarParada() tirada do verParada; snapshot marca a parada quando
    nowMs − agora.t > SEM_DADO_MS com carro parado; snapshot.parado; marcarValidade → v.trechosValem; snapshot.referencia (sempre objeto);
    melhorVolta/ultimaValidaN/deltaUltimaS/melhoresSetores/voltaIdealS/trechos.melhoresS/voltaIdealS/perdasUltima/consistencia só válidas; cabeçalho.
  · cerebro-replay.js: import SEM_DADO_MS; indexarSessao snapshot(tFim+SEM_DADO_MS+1); alimentar() marca o fim UMA vez (b.fimVisto).
  · cerebro-pagina-volta.js: snapshot(último t + SEM_DADO_MS + 1).
  · cerebro-tv-blocos-gps.js: referenciaDe(s) {melhorV, refDoTrecho(i)} no lugar dos laços próprios (curva, coach, posicao/fantasma,
    quadro por linha com refVolta, perda por curva); stint nValidas/média/total só válidas, idealS/idealComo da referência; deltaAcum
    contra 'melhor volta válida', soma só válidas (lista com valida), ultimaN; cabeçalho.
  · PROVA 31/10 (script /private/tmp/claude-501/-Users-imac-Projetos-p1fast-worktrees-tv-box-aovivo/3b412a6f-b501-4b88-a50d-93a7c5a0fd3f/scratchpad/prova-31-10.mjs,
    antes = cópia _versoes): ANTES V4 177,037 valendo, ideal trechos 155,172, consistência 4 voltas; DEPOIS com fim da transmissão:
    V4 [resfriamento] trechosValem 12/15, ideal 155,990 (trechos), referência V3 157,341, Δ 0 (última válida V3), consistência 3 voltas.
  · TRAVAS depois (linha de base entre parênteses): gps-tv 105/3 (108/0), tv-blocos-gps 23/3 (26/0), trechos-volta 22/2 (24/0),
    tv-visoes 58/2 (60/0), pagina-volta 45/1 (45/1 igual), faixa 37/0, quadro 35/0, nuvem-posicao 72/72, replay 65/0, arquitetura 52/0.
    TRIAGEM: 9 = régua velha (afirmam melhor/ideal/perdas/Δ acum/consistência com TODAS as voltas — mudança do desenho): gps-tv «as outras
    contas não mudam», «21/06 perdeu sem aquecimento», «controle ideal com todas é outro número»; tv-blocos-gps «Δ acumulado soma as voltas»,
    «coach aponta o trecho» e «coach vírgula» (21/06 só V2 válida → sem perda: trocar a fixture/afirmação), trechos-volta «ideal 158,172» e
    «a última perdeu». 2 = SISTEMA (tv-visoes «mesma conta da tela Freadas» e «cache: cérebro novo»): criarFreadasDaSessao (cerebro-tv-visoes.js:80)
    guarda o cache só por nº de voltas e montarPaginaVolta agora trata o fim dos pontos como fim da transmissão → V4 resfriamento num, não no outro.
  · CONSERTO DECIDIDO (fazer já na próxima conversa): (a) feedGps: antes do detector.ingestGps, if (agora && t − agora.t > SEM_DADO_MS &&
    paradoDesdeT != null && !paradaContada) marcarParada() — buraco na transmissão com carro parado conta igual ao vivo e no replay/página;
    (b) montarPaginaVolta(linhas, opts): opção transmissaoAcabou (padrão true; tirar do spread para o cérebro) → snapshot(último t + SEM_DADO_MS + 1)
    só se true, senão snapshot(último t); (c) criarFreadasDaSessao.ler: chave do cache = nº de voltas + assinatura dos descartes
    (snap.voltas.map(v => v.descarte||'').join(',')) e montarPaginaVolta(pontos, { transmissaoAcabou: snap.fresco === false });
    (d) tv-visoes:77 comparar com montarPaginaVolta(pontos, { transmissaoAcabou: false }) + caso novo: snapshot(último+SEM_DADO_MS+1) → Freadas
    refeitas, V4 não vale = montarPaginaVolta(pontos) padrão. Depois: atualizar as 9 réguas velhas com controle que reprova; seguir o passo 2
    do passe (telas: mockup, entrada-cerebro deltaN, TelaTV.swift, TelaGeral.swift; pagina-volta.html fora do território → conferir).

### RETOMADA 1107-0941 (07/11, conversa nova depois do /clear; escrita antes da 1ª escrita de código)
- Passe × conferido: território tvbox-igual-1107 vivo em ttys002 com os 5 caminhos — confere; emissor 66256, :5199 35349, :5198 68114 vivos —
  confere; painel 2307 sem resposta em ~/Downloads — confere; escuta órfã 36040 (conversa anterior) encerrada, UMA nova desta conversa;
  git status = cérebro web modificado em 4 arquivos (erros 1+2+6) — confere. Sigo do passo 2: conserto (a)-(d) da tela Freadas.
- 07/11 até 09h57 (conversa 1107-0941) — CONSERTO (a)-(d) FEITO E PROVADO + 8 RÉGUAS VELHAS ATUALIZADAS:
  · (a) cerebro-gps-tv.js feedGps: buraco > SEM_DADO_MS com carro parado no último ponto → marcarParada() antes do detector.ingestGps.
  · (b) cerebro-pagina-volta.js: opção transmissaoAcabou (padrão true, fora do spread do cérebro).
  · (c) cerebro-tv-visoes.js criarFreadasDaSessao: chave = nº voltas + descartes + fim/vivo; acabou = snap.fresco === false || snap.parado.contada
    (a parada em curso que já contou na TV conta na página); montarPaginaVolta(pontos, { transmissaoAcabou: acabou }).
  · (d) tv-visoes: «mesma conta ao vivo» com transmissaoAcabou:false + 4 casos novos do fim da transmissão (depois das réguas do cache).
  · Réguas velhas trocadas (erro 2 = só válidas): gps-tv 3 (+3 controles: consistência ≠ 6 voltas, CURVA 01 +1,379 à mão, ideal com todas à mão);
    tv-blocos-gps: atalho semDescarte (apagava v.descarte) trocado por rodar(…, semBox) = a mesma gravação a partir do 1º ponto andando
    (PARADO_KMH) — as 2 voltas valem pelo próprio cérebro; Δ acum só válidas + controle soma as 2 sem box; trechos-volta: ideal 159,597
    (só V2) + controle 158,172 à mão; «a última perdeu» vazio com 1 válida, conta provada na gravação sem box.
  · TRAVAS: gps-tv 111/0, tv-blocos-gps 28/0, trechos-volta 26/0, tv-visoes 64/0, faixa 37/0, quadro 35/0, nuvem-posicao 72/72, replay 65/0,
    arquitetura 52/0, pagina-volta 45/1 (a falha antiga do app do iPhone, fora do território — igual à linha de base).
  · CONTROLE (espelho fora do repositório em scratchpad/controle-antes, cérebro = git HEAD = cópias _versoes): gps-tv 5 FAIL, tv-blocos-gps 1,
    trechos-volta 3, tv-visoes 3 (e 5 só com o cache velho em scratchpad/controle-visoes) — as réguas novas reprovam o cérebro antigo.
  · Prova 31/10 rerodada: igual (V4 resfriamento 12/15, ideal 155,172→155,990, referência V3, consistência 3).
  · PRÓXIMO: telas (passo 4 do passe 1107-0941).
- 07/11 até 09h57 (conversa 1107-0941) — TELAS ESCRITAS (ainda NÃO provadas na tela nem no simulador; smoke:tv-app e reempacote NÃO rodados):
  · mockup (cópia _versoes/mockup-antes-telas-11erros-1107.html): desenharTempos rótulo «delta · V<ultimaValidaN>» quando a última fechada
    não vale; stint «N válidas» (st.nValidas) + ideal «pelos trechos|pelos setores» (st.idealComo); quadro rodapé «MELHOR = sua melhor
    passagem válida em cada curva» e soma «Falta para a ideal nas curvas». Referência do topo (melhor volta válida · nº) mantida.
  · app: entrada-cerebro.js quadro() deltaN = s.ultimaValidaN; Cerebro.swift Quadro.deltaN; TelaTV.swift Δ «· v<n>» quando deltaN ≠ ultima.n
    (cópias _versoes/TelaTV-antes-11erros-1107.swift, Cerebro-antes-telas-11erros-1107.swift); TelaGeral.swift 777/797 iguais ao mockup
    (cópia _versoes/TelaGeral-antes-telas-11erros-1107.swift); 675 já igual (não mexido).
  · web/volta/pagina-volta.html: território LIVRE, só lê os campos — não muda.
  · Travas depois das telas: gps-tv 111/0, quadro 35/0, arquitetura 52/0 (as demais não tocadas por esta etapa).
  · Git: auto-save não commitou desde 08:45 → a referência ainda NÃO está commitada; aviso à imac-54 (passo 5) fica para quando estiver.
  · PRÓXIMO: npm run smoke:tv-app + reempacotar cerebro-tv.js + build/simulador tvOS; foto do meu controle da TV do navegador
    (:5199/:5198) conferindo os 3 textos; avisar imac-54; depois NUVEM DE G e erros 3, 4b, 4, 5, 7, 8, 9, 10.
- 07/11 09h57 PONTO DE PARADA gravado: passe /Users/imac/.claude/retomadas/20261107-0956-tvbox.md (RETOMAR 1107-0956); seguir do PRÓXIMO do bloco acima.

### RETOMADA 1107-0956 (07/11 09h59, conversa nova depois do /clear; escrita antes da 1ª escrita)
- Passe × conferido: território tvbox-igual-1107 vivo em ttys002 com os 5 caminhos — confere; emissor 66256, :5199 35349, :5198 68114 vivos —
  confere; painel 2307 sem resposta em ~/Downloads — confere; escuta órfã 1265 (conversa anterior) encerrada, UMA nova desta conversa;
  git status = cérebro + telas modificados, último auto-save 08:45 (referência ainda NÃO commitada) — confere. Sigo do passo 2: smoke:tv-app,
  reempacote, build/simulador.
- 07/11 até 10h20 (conversa 1107-0956) — APP E TV PROVADOS COM O CÉREBRO NOVO:
  · smoke:tv-app ANTES do reempacote 67/71 (controle: pacote velho reprova — impressão 44e95dda × fonte fc09007a; Visão geral ≠); pacote
    refeito (cópia _versoes/cerebro-tv-pacote-antes-11erros-1107.js; impressão fc09007a24de55ea, 160 KB, 23 fontes); DEPOIS 71/71 APROVADO
    (provar-cerebro.mjs, 3 min 52 s).
  · build simulador tvOS BUILD SUCCEEDED (0 erro); app instalado e aberto no simulador 89F5D023 (10h13). Foto 10h19 (scratchpad
    sim-geral-2.png): V1 2:37,3 melhor, V2 2:57,0 marcada «não vale» na faixa (v2*), rodapé «MELHOR = sua melhor passagem válida em cada
    curva» + «Falta para a ideal nas curvas +0,73 s · Ideal pelos trechos 2:36,1», referência «melhor volta válida · nº 1».
  · TV do navegador, replay 31/10 no meu controle (:5199, 8×, pulado ao fim): stint nValidas 3, V4[resfriamento], ideal 155,99, falta +0,86;
    «delta · V3» certo no overlay (escondido no modo TV — só Command Box); bloco «média N válidas / ideal pelos trechos» = disposição antiga
    da TV (não aparece na Visão geral). TV ao vivo (:5198, recarregada 10h13): V1[resfriamento] 177,037 = a volta de box entre repetições.
  · ACHADO (ambiente de prova, não sistema): o replay no meu controle usou cerebro-replay.js VELHO (transferSize 0 = cache do navegador sem
    perguntar ao servidor; fetch no-store traz o novo). Limpei com CDP Network.clearBrowserCache (script scratchpad/limpar-cache.cjs, NODE_PATH
    do cdai/frontend) → fim certo. Risco: a aba do Chrome DELE em :5199 pode ter a mesma cópia velha do replay — ao abrir para ele, avisar
    «recarregar com Cmd+Shift+R» ou trocar a porta. Prova em node do mesmo caminho (scratchpad/replay-fim.mjs): tocar até o fim e pular 99,9%
    + tocar → V4[resfriamento] 12/15, ideal 155,99 nos dois.
  · TelaTV.swift (Δ «· v<n>») NÃO é aberta por ninguém (TelaRaiz → TelaVisoes/TelaGeral): mudança inofensiva, sem prova de tela.
  · PRÓXIMO: (1) foto do app × TV ao vivo no MESMO instante (as duas ouvem o emissor; conferir V e números iguais); (2) abrir a aba
    :5198 no Chrome dele (chrome-dev.sh abrir); (3) git log — se o auto-save commitou o cérebro, avisar imac-54 (s.referencia.trechos[i].n);
    (4) NUVEM DE G; depois erros 3, 4b, 4, 5, 7, 8, 9, 10.
- 07/11 10h2x PONTO DE PARADA gravado: passe /Users/imac/.claude/retomadas/20261107-1019-tvbox.md (RETOMAR 1107-1019); seguir do PRÓXIMO do bloco «(conversa 1107-0956)».

### RETOMADA 1107-1019 (07/11 ~10h2x, conversa nova depois do /clear; escrita antes da 1ª escrita)
- Passe × conferido: território tvbox-igual-1107 vivo em ttys002 com os 5 caminhos — confere; emissor 66256, :5199 35349, :5198 68114 vivos —
  confere; simulador 89F5D023 ligado — confere; painel 2307 sem resposta em ~/Downloads — confere; escuta órfã 13356 (conversa anterior)
  encerrada, UMA nova desta conversa; git log: último auto-save 08:45 → cérebro ainda NÃO commitado (aviso à imac-54 segue esperando).
  Sigo do PRÓXIMO (1): foto do app × TV ao vivo no mesmo instante.
- 07/11 até 10h4x (conversa 1107-1019):
  · APP × TV AO VIVO APROVADO (religados juntos 10:23:41): V1 158,672 · V2 157,341 melhor/referência nº 2 · V3 177,037 resfriamento ·
    ideal 155,99 (2:36,0) · falta −0,32 s — iguais na foto do simulador (scratchpad desta conversa app-b-p.png) e no __tvGps da :5198.
    A foto do simulador leva até 39 s (memória do Mac apertada): comparar só o que não muda a cada segundo. Relógio do app em dia (1:01,9 ≈ TV).
    Observação (não é dos 11): a volta que sai do box mostra a passagem da CURVA 01 (53 km/h, 6,46 s, −1,13) e puxa «falta» para negativo.
  · NUVEM DE G — CÉREBRO + RÉGUA FEITOS (telas AINDA NÃO): cópias _versoes/*-antes-nuvem-1107.* (blocos, mockup, TelaGeral, Cerebro.swift,
    régua). cerebro-tv-blocos-gps.js: blocoNuvemG(s, voltas, refDoTrecho) só do trecho em curso (passagens com i < trechosValem + volta em
    curso desde a entrada no trecho; trocou, recomeça), carro < PARADO_KMH fora, sem rastro, ghost {volta, l, a} = gNoCorte(linhaGDaVolta(ref),
    p do carro), semFantasma com motivo verdadeiro, rotulo «<trecho> · N passagens», trecho {i, nome}, passagens. Exports novos gNoCorte,
    linhaGDaVolta. Decisão minha: passagem de volta descartada (box/aquecimento/parada) não entra na nuvem (o box enchia a casa do zero).
  · Régua tests/node-smoke-tv-tempo-nuvem-posicao.mjs seção 3 refeita: 79/79 APROVADO. Triagem 1 reprova (régua): 20 amostras V4 trecho 15,
    3 fixes fora do mapa na casa mais cheia → folga = diferença do total. CONTROLE com o cérebro antigo (BLOCOS=cópia) NÃO rodado ainda.
  · PRÓXIMO: (1) controle: copiar _versoes/cerebro-tv-blocos-gps-antes-nuvem-1107.js para web/command-box/cerebro/_mut-nuvem.js e rodar
    BLOCOS=…/_mut-nuvem.js node tests/node-smoke-tv-tempo-nuvem-posicao.mjs (deve reprovar), apagar o _mut; (2) telas: mockup desenharNuvem
    (tira rastro, fantasma creme r≈2 atrás do vivo, linha 2 = n.rotulo, legenda «fantasma = melhor passagem v<N>» ou semFantasma) e app
    (Cerebro.swift NuvemG + ghost/rotulo/semFantasma; TelaGeral NuvemForcaG igual); (3) smoke:gps-tv, tv-blocos-gps, arquitetura, tv-app
    (reempacotar cerebro-tv.js), build simulador, foto; (4) abrir :5198 no Chrome dele (Cmd+Shift+R); (5) erros 3, 4b, 4, 5, 7, 8, 9, 10.
- 07/11 10h4x PONTO DE PARADA gravado: passe /Users/imac/.claude/retomadas/20261107-1038-tvbox.md (RETOMAR 1107-1038); seguir do PRÓXIMO do bloco «(conversa 1107-1019)».

### RETOMADA 1107-1038 (07/11 ~10h4x, conversa nova depois do /clear; escrita antes da 1ª escrita)
- Passe × conferido: território tvbox-igual-1107 vivo em ttys002 com os 5 caminhos — confere; emissor 66256, :5199 35349, :5198 68114 vivos —
  confere; simulador 89F5D023 ligado — confere; painel 2307 sem resposta em ~/Downloads — confere; escuta órfã 93893 (conversa anterior)
  encerrada, UMA nova desta conversa; git log: auto-save 10:27 COMMITOU o cérebro (gps-tv com referencia.trechos[i].n) → aviso à imac-54 sai
  agora; blocos/régua da nuvem ainda só no disco (git status M). Sigo do PRÓXIMO (1): controle da régua com o cérebro antigo.
- 07/11 até 11h0x (conversa 1107-1038) — NUVEM DE G NAS TELAS:
  · Controle da régua com o cérebro antigo (_versoes/cerebro-tv-blocos-gps-antes-nuvem-1107.js como _mut-nuvem.js, apagado): 1ª rodada
    QUEBROU no meio (TypeError com 0 amostras) → régua corrigida para reprovar item a item (ultNv + «n > 200 &&» nos testes que passariam
    com lista vazia) → 66/79 REPROVADO; com o cérebro novo 79/79 APROVADO.
  · Motivo «falta uma passagem válida fechada neste trecho» → «falta uma passagem válida fechada» (o trecho já está no rótulo; cabe em
    1 linha do quadro). Continua verdadeiro: só sai quando refDoTrecho(i) é nulo. Cérebro + régua (2 lugares).
  · TV web (mockup desenharNuvem, cópia _versoes/mockup-command-box-vista-piloto-antes-nuvem-1107.html): sem rastro; fantasma creme r=2
    com borda escura ATRÁS da bolinha viva (classe nv-fant); linha 2 = n.rotulo (nv-rot); «anéis» foi para o alto à direita; ACEL y −38,5 e
    FREIO y 44,5 (abrem espaço); legenda embaixo: «● fantasma = melhor passagem v<N>» ou «○ sem fantasma:» + motivo (nv-leg/nv-leg2).
  · App (cópias _versoes/Cerebro-antes-nuvem-1107.swift, TelaGeral-antes-nuvem-1107.swift, provar-cerebro-antes-nuvem-1107.mjs,
    cerebro-tv-pacote-antes-nuvem-1107.js): Cerebro.swift NuvemG + Ghost{volta,l,a}, Trecho, passagens, semFantasma, rotulo (sai
    rastro/voltas); TelaGeral NuvemForcaG com a MESMA disposição da TV. provar-cerebro.mjs +2 provas lidas da FONTE (campos da struct
    NuvemG existem no pacote; NuvemForcaG sem rastro e com ghost/rotulo/semFantasma) — controle com os .swift antigos: as 2 reprovam.
  · Travas: tv-tempo-nuvem-posicao 79/79, gps-tv 111/0, tv-blocos-gps 28/0, arquitetura 52/0, smoke:tv-app 73/73 (pacote fa847fb1cb382f85,
    163 KB, 23 fontes), build simulador BUILD SUCCEEDED; app instalado e aberto 10:54:06; TV :5198 recarregada sem cache 10:54:10.
  · Ao vivo (:5198, meu controle, 1ª volta depois de recarregar): rotulo «Reta → CURVA 01 · 1 passagem», sem polyline, legenda «sem
    fantasma: / falta uma passagem válida fechada» — certo (nada fechado ainda).
  · Ao vivo com fantasma (11:03-11:05): TV «CURVA DA RETA OPOSTA · 3 passagens», legenda «fantasma = melhor passagem v2», nv-fant
    presente, 0 polyline; app (simulador, foto scratchpad cda8710c…/sim-nuvem-corte.png) «CURVA DA BRUXA · 3 passagens», «fantasma =
    melhor passagem v1». Fotos com segundos de diferença (Bruxa vem antes da Reta Oposta); fantasma de cada uma = s.referencia.trechos
    [2,2,1,1,2,2,1,1,2,2,1,2,1,1,1] (índice 7 → v1, índice 9 → v2) — confere. Igualdade de dado app × TV = smoke:tv-app 73/73.
  · Aba :5198 aberta no Chrome DELE 11:05 (chrome-dev.sh abrir; foco preservado). Avisar: se a aba antiga mostrar o desenho velho,
    recarregar com Cmd+Shift+R (cache do navegador).
  · imac-54 avisada por SendMessage 10:4x: referência commitada no auto-save 821e0efe6 (10:27) — s.referencia.trechos[i] = {n, tempoS},
    ideal = idealS. NUVEM DE G = FEITA (cérebro, régua, TV, app, travas, ao vivo).
  · PRÓXIMO: erros 3, 4b, 4, 5, 7, 8, 9, 10 (lista «OBRA 11 ERROS» nesta ficha); painel p1fast-tvbox-visoes-2307 segue sem resposta
    (escuta bo6iyb65i desta conversa).
- 07/11 11h0x PONTO DE PARADA gravado: passe /Users/imac/.claude/retomadas/20261107-1106-tvbox.md (RETOMAR 1107-1106); seguir do PRÓXIMO do bloco «(conversa 1107-1038)».

### RETOMADA 1107-1106 (07/11 ~11h1x, conversa nova depois do /clear; escrita antes da 1ª escrita)
- Passe × conferido: território tvbox-igual-1107 vivo em ttys002 com os 5 caminhos — confere; emissor 66256, :5199 35349, :5198 68114 vivos —
  confere; simulador 89F5D023 ligado — confere; painel 2307 sem resposta em ~/Downloads — confere; escuta órfã 5224 (conversa anterior)
  encerrada, UMA nova desta conversa; git status = nuvem de G no disco (blocos, régua, mockup, app), último auto-save 10:27 — confere.
  Sigo do PRÓXIMO: erro 3 (chegada-gps.js buraco na linha).
- 07/11 até 11h3x (conversa 1107-1106) — ERRO 3 (buraco de sinal na linha) NO CÉREBRO + RÉGUA; FALTAM controle com o cérebro antigo, travas,
  reempacote do app e simulador:
  · Medição (scratchpad 8430d50f…/medir-buracos.mjs): 8 cruzamentos reais com 10–52 ms entre os pontos; intervalo > 250 ms = 39/20.697
    (31/10) e 13/26.780 (21/06); máx 673 e 920 ms → BURACO_LINHA_MS = 250 (decisão minha, comentada no código).
  · cerebro-gps-tv.js (cópia _versoes/cerebro-gps-tv-antes-erro3-1107.js): no callback do detector, `agora` = ponto antes da linha →
    buracoS; fecharVolta(t, buracoFimS); v.buracoIniS/v.buracoFimS; descarte MOTIVO_SINAL «sinal falhou» (parada/aquecimento vencem;
    'resfriamento' vence 'sinal falhou' em marcarParada, buraco fica guardado); marcarValidade: v.trechosDesde = 1 se buracoIni,
    trechosValem ≤ nT−1 se buracoFim; export trechoVale(v,i) usado em refTrechos; referencia.fora + trechosDesde + buracoS. chegada-gps.js
    NÃO mexido (regra de cruzamento igual ao espelho do cockpit). Sem buraco, 31/10 igual (V3 157,341, ideal 155,99).
  · cerebro-tv-blocos-gps.js (cópia _versoes/…-antes-erro3-1107.js): nuvem usa trechoVale(v,i) (import do cérebro).
  · Régua tests/node-smoke-gps-tv.mjs seção 3g (cópia _versoes/node-smoke-gps-tv-antes-erro3-1107.mjs): 31/10 com buraco −0,3/+1,0 s na
    linha V2→V3 → V2 >159, V3 <156,5 (o dano), ambas «sinal falhou», referência = V1, trechos V2 0..13 / V3 1..14, ideal = conta à mão;
    controles: buraco ≤250 ms medido não marca; 1,3 s no meio da V3 não marca; buraco na linha V3→V4 = V4 segue resfriamento + desde 1;
    fonte: blocos usam trechoVale. gps-tv 124/0. Triagem 1 reprova = régua (janela de 160 ms dava buraco real > 250 ms; agora mede o buraco).
  · NÃO FEITO: «cortar o rastro no buraco» (desenho do mapa = estudo da imac-54; anotado como pendência).
  · PRÓXIMO: (1) controle: copiar _versoes/cerebro-gps-tv-antes-erro3-1107.js para web/command-box/cerebro/_mut-gps.js, cópia da régua em
    tests/_mut-gps-tv.mjs com o import trocado para _mut-gps.js → tem de REPROVAR a seção 3g; apagar os 2 _mut; (2) régua da nuvem
    tests/node-smoke-tv-tempo-nuvem-posicao.mjs:169 trocar `i < (v.trechosValem||0)` pela regra com trechosDesde (cópia já em _versoes);
    (3) travas: tv-blocos-gps, tv-quadro-curvas, tv-faixa-volta, tv-tempo-nuvem-posicao, trechos-volta, tv-visoes, tv-replay, pagina-volta,
    arquitetura; (4) reempacotar cerebro-tv.js + npm run smoke:tv-app + build simulador; (5) erros 4b, 4, 5, 7, 8, 9, 10.
- 07/11 11h1x PONTO DE PARADA gravado: passe /Users/imac/.claude/retomadas/20261107-1114-tvbox.md (RETOMAR 1107-1114); seguir do PRÓXIMO do bloco «(conversa 1107-1106)».

### RETOMADA 1107-1114 (07/11 ~11h2x, conversa nova depois do /clear; escrita antes da 1ª escrita)
- Passe × conferido: território tvbox-igual-1107 vivo em ttys002 com os 5 caminhos — confere; emissor 66256, :5199 35349, :5198 68114 vivos —
  confere; simulador 89F5D023 ligado — confere; painel 2307 sem resposta em ~/Downloads — confere; escuta órfã 67404 (conversa anterior)
  encerrada, UMA nova desta conversa; git: auto-save 11:11 levou as cópias _versoes/*-antes-erro3-1107.* e parte do cérebro; gps-tv, blocos
  e régua seguem M no disco — confere. Sem _mut no disco. Sigo do PRÓXIMO (1): controle da seção 3g com o cérebro antigo.
- 07/11 até 11h2x (conversa 1107-1114) — ERRO 3 FECHADO (cérebro, régua, travas, app):
  · Controle com o cérebro antigo (_versoes/cerebro-gps-tv-antes-erro3-1107.js como _mut-gps.js + régua cópia _mut-gps-tv.mjs; apagados):
    gps-tv 118/6 REPROVADO — as 6 falhas são todas do erro 3 (constantes, V2/V3 «sinal falhou», referência V1, trechos 0..13/1..14, ideal,
    V3→V4). Com o cérebro novo 124/0.
  · Régua da nuvem tests/node-smoke-tv-tempo-nuvem-posicao.mjs:169 → regra à mão `i >= trechosDesde && i < trechosValem` (sem importar do
    cérebro): 79/79 APROVADO.
  · Travas: tv-blocos-gps 28/0, tv-quadro-curvas 35/0, tv-faixa-volta 37/0, trechos-volta 26/0, tv-visoes 64/0, tv-replay 65/0,
    arquitetura 52/0, pagina-volta 45/1 (a MESMA falha da linha de base: cópia do app do iPhone desatualizada, fora do território — igual).
  · smoke:tv-app com o pacote velho 71/73 REPROVADO (só impressão; sem buraco na gravação de 31/10 a Visão geral é igual); cópia
    _versoes/cerebro-tv-pacote-antes-erro3-1107.js; pacote refeito impressão a8f05b5e06fb151c (164 KB, 23 fontes) → 73/73 APROVADO.
  · Build simulador BUILD SUCCEEDED (scratchpad 7b438f5b…/build-sim-erro3.txt), app instalado = pacote novo (cmp), aberto 11:21:13; foto
    sim-erro3-p.png: AO VIVO, 132 km/h, aguardando a 1ª chegada.
  · PRÓXIMO: erros 4b, 4, 5, 7, 8, 9, 10 (um por vez, mesma receita).
- 07/11 até 11h4x (conversa 1107-1114) — ERRO 4b NO CÉREBRO + RÉGUA; PEDIDO NOVO «nuvem sem textos» (parte 1) NAS TELAS; FALTAM travas, reempacote, simulador:
  · Medição ANTES (medicoes-tela/erro4b/medir-lugares.mjs = cópia do bench do conferente com pacote por argumento; antes.saida.txt):
    quadro() mediana 0,08 ms nos 200 primeiros × 9,15 ms nos 200 últimos (31/10 com gVert, pacote a8f05b5e). DEPOIS: NÃO medido ainda.
  · cerebro-gps-tv.js (cópia _versoes/cerebro-gps-tv-antes-erro4b-1107.js): lugaresDaSessao() guarda a lista; chave = nº de pancadas + g|p
    da ÚLTIMA pancada (só ela muda). Decisão minha, diferente do desenho da ficha («só grupos fechados»): resultado IDÊNTICO ao de antes
    em todo quadro. 1ª chave (com «em curso») refazia ao terminar a pancada — a régua pegou (31/1.288), corrigido.
  · Régua tests/node-smoke-gps-tv.mjs seção 3h (cópia _versoes/node-smoke-gps-tv-antes-erro4b-1107.mjs): 31/10 real com gVert, quadro a cada
    10 pontos: sem ponto acima do limite entre 2 quadros = MESMA lista (===); listas ≤ quadros com pancada + 1; lista = cérebro do zero em
    4 marcos + 2 com pancada em curso + fim. gps-tv 128/0. CONTROLE com o cérebro antigo: 126/2 (1.288 de 1.288 refaziam; 2.102 listas
    em 2.102 quadros).
  · PEDIDO NOVO do Flávio via janela imac-18 (uds:/tmp/cc-socks/84588.sock, ttys000, ~11h20, ditado): «no mapa de força G pode tirar [...]
    força G, reta, curva três passagens embaixo lá o ícone do legenda do fantasma [...] o ponto de entrada do trecho, pode colocar ele a
    25 metros antes da primeira frenagem que você tem aí nessas voltas, daquele trecho». Respondi «recebi, faço».
    PARTE 1 FEITA nas telas (cópias _versoes/*-antes-nuvem-textos-1107.*): mockup desenharNuvem sem «FORÇA G», nv-rot e legenda
    (nv-leg/nv-leg2); TelaGeral NuvemForcaG idem (fantasma() simplificado, sem o ramo vazio). Cérebro NÃO mexido (rotulo/semFantasma
    seguem no pacote). Régua tv-tempo-nuvem-posicao seção 3b (lê o mockup sem comentários; MOCKUP=<arquivo> para controle): 81/81;
    controle com o mockup antigo 80/81. Triagem 1 reprova = régua (casava o meu comentário). provar-cerebro.mjs: prova da NuvemForcaG
    trocada (sem «FORÇA G»/rotulo/semFantasma/legenda) — AINDA NÃO RODADA.
    PARTE 2 (entrada 25 m antes da 1ª freada): a entrada do trecho = linha de entrada do cadastro BARRAS aprovado 27/05
    (trechos-brasilia.js → trechos-volta.js), a mesma do cockpit, tempo por trecho e ideal. Mudar só a janela da nuvem × o sistema todo
    = decisão DELE → PAINEL (recomendação: só a janela da nuvem/TV). NÃO aberto ainda.
  · PRÓXIMO: (1) travas: gps-tv, tv-blocos-gps, tv-quadro-curvas, tv-faixa-volta, tv-tempo-nuvem-posicao, trechos-volta, tv-visoes,
    tv-replay, pagina-volta (45/1 = base), arquitetura; (2) controle da prova do app com TelaGeral antiga (cópia _versoes) → tem de
    reprovar; reempacotar cerebro-tv.js (node empacotar-cerebro.mjs em ios/p1fast-tv/tools) + npm run smoke:tv-app; (3) build simulador
    (xcodebuild -project p1fast-tv.xcodeproj -scheme p1fast-tv -configuration Debug -destination "platform=tvOS Simulator,id=89F5D023-…"
    -derivedDataPath /var/folders/ss/dwyhpt3x077377bznnz3ftpm0000gn/T/p1fast-tv-dd CODE_SIGNING_ALLOWED=NO build; simctl install +
    terminate + 3 s + launch), foto da nuvem no app e na :5198 (recarregar sem cache); (4) medir DEPOIS do 4b (COM_GVERT=1 node
    medicoes-tela/erro4b/medir-lugares.mjs $PWD > depois.saida.txt); (5) painel da parte 2 (skill perguntar) + responder imac-18 com o que
    mudou e a prova; (6) erros 4, 5, 7, 8, 9, 10.
- 07/11 11h3x PONTO DE PARADA gravado: passe /Users/imac/.claude/retomadas/20261107-1129b-tvbox.md (RETOMAR 1107-1129b); seguir do PRÓXIMO do 2º bloco «(conversa 1107-1114)».
### RETOMADA 1107-1129b (07/11 ~11h4x, conversa nova depois do /clear; escrita antes da 1ª escrita)
- Passe × conferido: território tvbox-igual-1107 vivo em ttys002 com os 5 caminhos — confere; emissor 66256, :5199 35349, :5198 68114 vivos —
  confere; simulador 89F5D023 Booted — confere; painel 2307 sem resposta em ~/Downloads — confere; escuta órfã 54965 (conversa anterior)
  encerrada (o aviso «failed 144» é dela), UMA nova desta conversa; git: auto-save 11:27 levou cérebro 4b, régua gps-tv 3h, mockup sem textos
  e as cópias _versoes; seguem M no disco TelaGeral.swift, provar-cerebro.mjs, régua nuvem, FICHA — confere. Pacote cerebro-tv.js
  (e09156ca…) ainda SEM o 4b (0 «lugaresDaSessao») — confere «falta reempacotar». Sem _mut no disco. Sigo do PRÓXIMO (1): travas.
- 07/11 11h32 RESPOSTA DO PAINEL p1fast-tvbox-visoes-2307 (~/Downloads/resposta-perguntar-p1fast-tvbox-visoes-2307.txt, lida inteira 11h5x):
  · Item 1 ORDEM: (1) 11 erros do cérebro com prova; (2) VOLTA viva (diferença, fantasma, linha de posição); (3) CURVAS com corte ~10 s/volta;
    (4) STINT com o carro no box rodando a melhor volta em replay + «pronto para sair»; (5) FREADA e estudo sem vídeo; (6) CARRO (G com rastro).
  · Item 2 EXCLUÍDO, orientação: TV mede contra a MELHOR VOLTA DO DIA; no cockpit do piloto a passagem compara com a melhor passagem daquele
    carro naquele trecho com aquele pneu, e o delta é contra a melhor volta de SEMPRE daquele carro.
  · Item 3 A: o estado do carro escolhe a tela, um corte por volta, mão no controle trava 90 s.
  · Item 4 EXCLUÍDO: não há corrida de posição; a corrida é contra o próprio tempo.
  · Item 5 ORDEM: (1) conta Apple paga (passo DELE); (2) conta própria da TV na nuvem; (3) porta só de leitura para as gravações.
  · Item 6 C: recibo do atraso no app adiado até a fonte estar consertada.
  · Item 7 C: fica a pista desenhada no mapa (sem bordas reais).
  · Item 8 B ÂMBAR no freio (regra 09/07); EMERGÊNCIA/risco no carro → todas as bolinhas da faixa longitudinal abaixo da pista VERMELHO PISCANDO.
  · Item 9 ORDEM da coluna: Visão geral, Frenagem, Motor, Suspensão, VOLTA, CURVAS, STINT, CARRO.
  · Efeito agora: nenhum desvio — sigo nos 11 erros (item 1 passo 1). Itens 3/8/9 entram nas etapas seguintes do item 1.
- 07/11 até 11h4x (conversa 1107-1129b) — ERRO 4b FECHADO + PARTE 1 da nuvem FECHADA (app e TV); PARTE 2 decidida por ele (via imac-18):
  · (correção: a resposta do painel foi lida ~11h3x, não 11h5x.)
  · Travas (scratchpad 7b6fce96…/travas-4b/): gps-tv 128/0, tv-blocos-gps 28/0, tv-quadro-curvas 35/0, tv-faixa-volta 37/0,
    tv-tempo-nuvem-posicao 81/81, trechos-volta 26/0, tv-visoes 64/0, tv-replay 65/0, arquitetura 52/0, pagina-volta 45/1 (a MESMA falha
    da linha de base: cerebro-pagina-volta.js e cerebro-gps-tv.js desatualizados em ios/p1fast-ios/Resources/Cockpit — fora do território).
  · Prova do app: 1ª rodada 72/73 — TRIAGEM = régua (casava o meu comentário em TelaGeral.swift:347). provar-cerebro.mjs agora tira os
    comentários «//» da NuvemForcaG antes de procurar e aceita TELA_GERAL=<arquivo> para o controle. Novo 73/73; CONTROLE com
    _versoes/TelaGeral-antes-nuvem-textos-1107.swift 72/73 (sobra «FORÇA G», rotulo, semFantasma, «fantasma = », «sem fantasma», «sem G do RaceBox»).
  · Pacote refeito: impressão 78fd5f753c835607 (165 KB, 23 fontes; 2 «lugaresDaSessao»); smoke:tv-app 73/73.
  · Build simulador BUILD SUCCEEDED (scratchpad build-sim-4b.txt); instalado, pacote no simulador = pacote novo (cmp); aberto 11:39:41.
    Foto sim-nuvem-4b-a.png: nuvem só com ACEL, FREIO e «anéis 0,5 · 1 · 1,5 G».
  · TV :5198 recarregada no meu controle 11:40:19; DOM da .tv-nuvem: textos ACEL / FREIO / «anéis 0,5 · 1 · 1,5 G», 0 nv-rot/nv-leg —
    IGUAL ao app. O «FORÇA G» que sobra na página é o título da faixa «TEMPO DA VOLTA · PELA FORÇA G» (não é a nuvem; fica). Foto tv5198-nuvem-4b.png.
  · Medição 4b (medicoes-tela/erro4b/): depois.saida.txt sozinho = quadro do fim 9,15 → 0,24 ms, mas p99/freadas piores → triado com
    pareado.saida.txt (antes/depois intercalados, 2 rodadas, Mac com 7,5 de 8 GB de troca usados): quadro mediana 4,50→0,14 e 3,24→0,09 ms;
    p99 46,25→18,94 e 15,21→11,19; total 24,8→13,9 e 13,4→7,9 s. A piora da 1ª rodada era carga da máquina. freadas() ao fechar volta
    0,4–4,5 s varia com a carga nos DOIS pacotes (não é do 4b; anotar para o erro da freada).
  · PARTE 2 DECIDIDA POR ELE (imac-18, ~11h35, palavras dele): pista ÚNICA — entrada, saída, ápice num componente só que todas as telas
    consultam; os 25 m antes da 1ª freada valem para o sistema todo. A obra do componente é da imac-18 (terreno livre); ela me chama antes
    de tocar o meu território. Eu NÃO crio corte de entrada próprio na nuvem. Painel da parte 2: NÃO abrir (cancelado).
    Respondi à imac-18 com as 7 cópias da pista que a TV lê (trechos-brasilia/trechos-volta, tipos-curva, pista-cb-polyline+entrada-cerebro,
    path #track do mockup:3554, MARCO_CHEGADA/SETORES em cerebro-gps-tv, ANTES_DA_ENTRADA_M=150 e larguras em cerebro-tv-blocos-gps,
    pista-oficial/pista-commandbox) + apices-semente-brasilia do cockpit.
  · PRÓXIMO: erros 4, 5, 7, 8, 9, 10 (um por vez, mesma receita).
- 07/11 ~11h5x (conversa 1107-1129b) — ERRO 4 (freadas travam a tela ao fechar volta): LEVANTADO E DESENHADO, NENHUM CÓDIGO MEXIDO ainda.
  · Perfil medido (scratchpad 7b6fce96…/perfil-freadas.mjs, 31/10 com gVert, 20.697 aceitos, 4 voltas, 3 rodadas): montarPaginaVolta
    408/618/929 ms × analisarFreadas 8/20/35 ms — o peso é a REMONTAGEM (criarFreadasDaSessao.ler cria cérebro novo e passa a sessão inteira).
  · Fato do código: o cérebro ao vivo do app já nasce com guardarVoltas+guardarPontos (entrada-cerebro.js:51); v.perfil de volta fechada =
    o MESMO array para sempre (cerebro-gps-tv.js:342/359 — perfilVolta novo a cada volta) → dá para guardar a medida por volta (WeakMap no perfil).
    O snapshot NÃO traz temG da sessão (montarPaginaVolta calcula: algum aceito com zeroOk && gLong != null).
  · DESENHO (decisão minha, técnica): (1) cerebro-pagina-volta.js: separar paginaDoSnapshot(snap, sessao) de montarPaginaVolta (refator puro;
    a página da gravação sai idêntica); (2) cerebro-freadas.js: analisarFreadas(pacote, { memo }) reaproveita medirPassagem por (perfil, i)
    — deltaS/vsRef/consistência/voltas se refazem sempre; (3) cerebro-tv-visoes.js criarFreadasDaSessao.ler usa o snap AO VIVO
    (paginaDoSnapshot) + temG incremental pelos pontos novos, sem cérebro novo; cache novo se o cérebro for outro (replay).
    A «linha separada» (2ª máquina JS, arquiteto A2) fica para a obra do estudo/replay se a medição mostrar que a conta ficou em poucos ms.
  · Prova a montar: régua em tests/node-smoke-tv-visoes.mjs (ou nova seção) — no 31/10 com gVert e no 21/06 sem G, a cada volta fechada
    freadasEnxuto(caminho antigo montarPaginaVolta) === caminho novo (JSON igual; diferença = triar); controle: tirar o memo/forçar perfil
    trocado → tem de pegar; medir de novo (medir-lugares.mjs DEPOIS, intercalado com o pacote antes, igual ao 4b).
  · PRÓXIMO: cópias _versoes/*-antes-erro4-1107.* (cerebro-pagina-volta, cerebro-freadas, cerebro-tv-visoes, régua) → escrever (1)(2)(3) →
    régua + controle → travas → reempacotar + smoke:tv-app → simulador → medir. Depois erros 5, 7, 8, 9, 10.
- 07/11 11h4x PONTO DE PARADA gravado: passe /Users/imac/.claude/retomadas/20261107-1146-tvbox.md (RETOMAR 1107-1146); seguir do PRÓXIMO do último bloco «(conversa 1107-1129b)» (erro 4).
### RETOMADA 1107-1146 (07/11 ~11h5x, conversa nova depois do /clear; escrita antes da 1ª escrita)
- Passe × conferido: território tvbox-igual-1107 vivo em ttys002 com os 5 caminhos — confere; emissor 66256, :5199 35349, :5198 68114 vivos —
  confere; simulador 89F5D023 Booted — confere; resposta do painel 2307 em ~/Downloads (lida) e nenhuma escuta viva — confere; git: último
  auto-save 11:27; seguem M no disco cerebro-tv.js (pacote 4b), TelaGeral.swift, provar-cerebro.mjs, régua nuvem, FICHA — confere. Sem _mut
  no disco; nenhuma cópia *-antes-erro4-1107 ainda. Sigo do PRÓXIMO: erro 4 (cópias → código (1)(2)(3) → régua + controle → travas → app → medir).
- 07/11 ~12h0x (conversa 1107-1146) — ERRO 4, PASSO (1) FEITO (refator puro); (2) e (3) NÃO escritos ainda:
  · Cópias _versoes/*-antes-erro4-1107.* (cerebro-pagina-volta, cerebro-freadas, cerebro-tv-visoes, node-smoke-tv-visoes, pacote do app).
  · cerebro-pagina-volta.js: conferirKmh agora passa por criarConferenciaKmh() (a MESMA conta, ponto a ponto: janela fecha no 1º ponto
    ≥ 1 s; resultado() inclui a janela em curso como a conta da lista inteira) + conclusaoKmh; montarPaginaVolta monta o resumo da sessão e
    chama paginaDoSnapshot(snap, sessao, memo) (export novo; memo WeakMap opcional da faixa de km/h por perfil). Travas: pagina-volta 45/1
    (= base), tv-visoes 64/0.
  · Fatos conferidos: app (entrada-cerebro.js:50) e TV web (mockup:8838 e :9239) criam o cérebro com {guardarVoltas, guardarPontos} e
    nada mais = mesmas opções do cérebro que montarPaginaVolta recria; snap.voltas = voltas.slice() (mesmos objetos v); perfil/rastro de
    volta fechada nunca mudam (fecharVolta guarda o array e o detector cria outro); v.trechos nasce no fechamento e não muda; o mockup
    passa window.__tvGps.ultimo (pode ser de 1 quadro antes) — o app passa snapshot fresco; replay-tv.js já corrige o ×3,6 antes do cérebro.
  · DESENHO do que falta (seguir):
    (2) cerebro-pagina-volta.js: export criarPaginaAoVivo() → ler(cerebro, snap, { transmissaoAcabou }): lê só os pontos NOVOS de
        cerebro.pontosAceitos() (array trocou = cérebro novo = zera); por ponto: conferência (criarConferenciaKmh com {t: tWall, lat, lng,
        kmh: num}), temG (zeroOk === true && gLong finito), kmhMax, 1º/último t, contagem; TRAVA «mesmo ponto na página»: Tipo/tipo nulo
        ou 'gps', sem Dados/TWall, lat e tWall finitos, lng finito (ou lng nulo e lon finito), kmh/gLong/gLat número só se finito,
        precisão accM??hacc === num(hacc??accM) (ou as duas nulas). Trava falhou, fator ≠ 1 ou alguma volta sem perfil → caminho antigo
        montarPaginaVolta(pontos, { transmissaoAcabou }); senão paginaDoSnapshot(snap, sessao igual à de montarPaginaVolta, memo).
    (2b) cerebro-freadas.js: analisarFreadas(pacote, { memo }) — memo WeakMap perfil → Map(i → {passagem, serie}) de medirPassagem;
        devolve CÓPIA rasa da passagem (deltaS/vsRef são escritos nela); ref/deltaS/vsRef/consistência/voltas/mapa sempre refeitos.
    (3) cerebro-tv-visoes.js criarFreadasDaSessao: pagina = criarPaginaAoVivo(), memo = new WeakMap(); chave do cache ganha a
        IDENTIDADE da última volta do snap (snap de outro cérebro/quadro velho não fica preso); cache = freadasEnxuto(analisarFreadas(
        pagina.ler(cerebro, snap, { transmissaoAcabou: acabou }), { memo })). Comentário do topo (linhas 11-13) atualizar.
  · PRÓXIMO: escrever (2)(2b)(3) → régua nova em tests/node-smoke-tv-visoes.mjs: 31/10 com gVert e 21/06 (replay-hoje-2026-06-21.json,
    ×3,6 = cai no caminho antigo, dizer) — a cada volta fechada e a cada ~2.000 pontos, JSON(montarPaginaVolta(aceitos,{transmissaoAcabou}))
    === JSON(criarPaginaAoVivo.ler) e freadasEnxuto iguais; conferirKmh novo === conferirKmh da cópia _versoes nas 2 gravações; controles:
    memo com perfil trocado pega; ponto com kmh NaN cai no caminho antigo → depois travas, reempacotar + smoke:tv-app, simulador, medir.
- 07/11 ~12h0x PONTO DE PARADA gravado: passe /Users/imac/.claude/retomadas/20261107-1155-tvbox.md (RETOMAR 1107-1155); seguir do PRÓXIMO do último bloco «(conversa 1107-1146)» (erro 4, passos 2/2b/3).
### RETOMADA 1107-1155 (07/11 antes de 12h04, conversa nova depois do /clear; escrita antes da 1ª escrita)
- Passe × conferido: território tvbox-igual-1107 vivo em ttys002 com os 5 caminhos — confere; emissor 66256, :5199 35349, :5198 68114 vivos —
  confere; simulador 89F5D023 Booted — confere; git: último auto-save 11:54 (levou o passo (1)); M no disco cerebro-pagina-volta.js e FICHA —
  confere; as 5 cópias _versoes/*-antes-erro4-1107.* estão em .claude-exec/obra-plano-tvbox-app-20261106/_versoes/ — confere. Sigo do PRÓXIMO:
  passos (2)(2b)(3) do erro 4.
- 07/11 até 12h04 (conversa 1107-1155; carimbo corrigido, era «~12h3x» estimado) — ERRO 4, PASSOS (2)(2b)(3) ESCRITOS; régua NOVA ainda NÃO escrita:
  · (2) cerebro-pagina-volta.js: motivoPontoFora(g) (trava «mesmo ponto na página»: tipo, Dados, TWall, tWall/lat/lng-lon, kmh/gLong/gLat
    finitos, precisão accM×hacc) + export criarPaginaAoVivo() → { ler(cerebro, {transmissaoAcabou}), caminho() }: lê só os pontos novos
    de pontosAceitos() (array outro = zera), conferência/kmhMax/temG/1º-último t incrementais; snapshot do PRÓPRIO cérebro em fimT (sem
    efeito: a parada só se marca com relógio > SEM_DADO_MS); caminho antigo montarPaginaVolta quando: ponto fora, sem pontos, fator ≠ 1,
    snap.agora.t ≠ fimT, volta sem perfil, ou transmissaoAcabou com snap.parado.contada === false. default export ganhou as 3 novas.
  · (2b) cerebro-freadas.js: medirPassagemGuardada(v, tr, i, memo) (WeakMap perfil → Map(i → {tr, trechos, n, passagem, serie}); confere
    tr/trechos/n; devolve cópia rasa) + analisarFreadas(pacote, { memo }).
  · (3) cerebro-tv-visoes.js: criarFreadasDaSessao usa criarPaginaAoVivo + memo; chave do cache ganhou a IDENTIDADE da última volta do
    snap (ultimaVista); novo caminho() p/ régua; comentário do topo atualizado.
  · Travas já rodadas: tv-visoes 64/0 (as 2 réguas «mesma conta de montarPaginaVolta» — ao vivo e fim da transmissão — já passam pelo
    caminho NOVO), pagina-volta 45/1 (= base).
  · ACHADO a conferir (NÃO VERIFICADO): o replay (cerebro-replay.js + replay-tv.js carregarSessaoReplay) alimenta o cérebro com pontos de
    pontosDaGravacao = {lat, lng, t, ...} SEM tWall. Então (a) na página nova → motivo «sem tWall» → caminho antigo (comportamento de antes,
    sem regressão); (b) suspeita: o caminho ANTIGO com esses pontos dá página VAZIA (pontosDaGravacao lê t de TWall/tWall, não de t) →
    Freadas do replay mostrariam «nenhuma volta fechada». Conferir no node antes de decidir (se confirmar: erro antigo do replay; aceitar
    `t` na trava conserta, mas aí a régua compara com montarPaginaVolta de pontos com tWall = t).
  · PRÓXIMO: régua nova = seção 5 em tests/node-smoke-tv-visoes.mjs: gravações 31/10 (canal, com gVert/giroZ), 21/06 corrigida ÷3,6
    (tipo 'gps', sem G) e 21/06 crua (×3,6 → caminho antigo, motivo «fator»); a cada volta fechada e a cada ~2.000 aceitos:
    JSON(P.ler(c,{transmissaoAcabou:false})) === JSON(montarPaginaVolta(aceitos,{transmissaoAcabou:false})) e JSON(analisarFreadas(nova,
    {memo})) === JSON(analisarFreadas(antiga)); no fim snapshot(último+SEM_DADO_MS+1) e transmissaoAcabou true; caminho().aoVivo true
    nas 2 primeiras; conferirKmh === laço antigo (copiar o laço da cópia _versoes como régua de fora); controles: memo da faixa com perfil
    trocado entre V1/V2 → régua pega; memo das passagens trocado → pega; ponto com kmh NaN aceito → caminho antigo; hacc≠accM → antigo;
    cérebro sem guardarVoltas → antigo; cache: snap de cérebro velho com mesmo n não prende (rodar a régua com VISOES=<cópia com o
    cerebro-tv-visoes da _versoes> no scratchpad → esse teste TEM de falhar); tempo antiga × nova somado nas voltas (nova ≥ 5× mais rápida).
    Depois: conferir o achado do replay → travas (lista do passe 1107-1155) → reempacotar + smoke:tv-app → simulador → medir. Depois 5,7,8,9,10.
- 07/11 12h04 PONTO DE PARADA gravado: passe /Users/imac/.claude/retomadas/20261107-1203-tvbox.md (RETOMAR 1107-1203); seguir do PRÓXIMO do último bloco «(conversa 1107-1155)» (erro 4: régua nova seção 5 → achado do replay → travas → app → medir).
### RETOMADA 1107-1203 (07/11, conversa nova depois do /clear; escrita antes da 1ª escrita)
- Passe × conferido: território tvbox-igual-1107 vivo em ttys002 com os 5 caminhos — confere; emissor 66256, :5199 35349, :5198 68114 vivos —
  confere; simulador 89F5D023 Booted — confere; git: último auto-save 11:54; M no disco cerebro-freadas.js, cerebro-pagina-volta.js,
  cerebro-tv-visoes.js e FICHA (passos 2/2b/3 do erro 4 ainda não auto-salvos) — confere; cópias _versoes/*-antes-erro4-1107.* (5) — confere.
  Sigo do PRÓXIMO: régua nova (seção 5 de tests/node-smoke-tv-visoes.mjs) → achado do replay → travas → app → medir.
- 07/11 ~12h4x (conversa 1107-1203) — ERRO 4: RÉGUA NOVA ESCRITA E PROVADA; ACHADO DO REPLAY CONFIRMADO E CONSERTADO:
  · Achado do replay CONFIRMADO no node (scratchpad achado-replay.mjs): replay da TV web (mockup:9242 cerebro = rp.cerebro()) dá ao cérebro
    pontos de pontosDaGravacao {lat,lng,t} SEM tWall → cérebro aceita 20.697 e fecha 4 voltas, montarPaginaVolta lia 0 pontos → Frenagem do
    replay = «nenhuma volta fechada», ANTES e depois do erro 4 (defeito antigo). Conserto na raiz: pontosDaGravacao lê o t do ponto plano
    sem TWall/tWall (mesma leitura do feedGps; linha com Dados continua sem t solto) + motivoPontoFora/criarPaginaAoVivo aceitam o mesmo
    instante (tWall, senão t). Depois: página do replay 20.697 pontos / 4 voltas, Frenagem ok pelo caminho ao vivo.
  · Régua: seção 5 de tests/node-smoke-tv-visoes.mjs (4 gravações: 31/10 canal, 31/10 replay só t, 21/06 replay ÷3,6, 21/06 crua ×3,6 →
    caminho antigo «fator»), página ao vivo === montarPaginaVolta e freadas iguais a cada volta + fim (+ meio da volta a cada 4.000 na
    31/10 canal), conferirKmh === laço antigo copiado na régua, pacote entregue não muda depois, controles (faixa trocada, passagem
    adulterada, guarda do memo, kmh NaN, accM≠hacc, sem guardarVoltas, canal sem mexer = ao vivo), cérebro trocado recomeça, cache não
    prende com snapshot de cérebro velho, replay mostra as voltas. 101 ok / 0 falhas; tempo 31/10 nas 5 leituras: antiga ~1,1–8,7 s ×
    nova 8–66 ms (65–131×; máquina sob pressão de memória). Régua da página: +3 testes do ponto só-t (48 ok / 1 falha = a da base, cópia
    do app do iPhone desatualizada — linha do iPhone, fora desta obra). Cópia _versoes/node-smoke-pagina-volta-antes-erro4-1107.mjs.
  · Mutações em cópia (scratchpad m1..m6, web+tests): m1 visões de antes (cache) → 1 falha; m2 trava desligada → 2; m3 não recomeça com
    cérebro novo → 1; m4 guarda do memo desligada → 1; m5 memo sem cópia rasa → 0 no 1º desenho (PONTO CEGO), +teste «pacote entregue
    não muda» → 3; m6 pontosDaGravacao sem t → 5 (+1 na régua da página). Todas reprovam.
  · PRÓXIMO: travas (10) → reempacotar app (ios/p1fast-tv/tools: node empacotar-cerebro.mjs) + npm run smoke:tv-app → simulador 89F5D023
    → medir intercalado com _versoes/cerebro-tv-pacote-antes-erro4-1107.js (medicoes-tela/erro4b/medir-lugares.mjs). Depois 5,7,8,9,10.
  · 07/11 ~12h5x: as 10 travas rodando em 2º plano → saída em /private/tmp/claude-501/-Users-imac-Projetos-p1fast-worktrees-tv-box-aovivo/8158aed6-9e8a-444f-9439-f14c3cb54670/scratchpad/travas-erro4.txt
    (uma linha por trava; base esperada: pagina-volta 48/1 = a falha da cópia do iPhone; tv-visoes 101/0). Se o arquivo estiver
    incompleto, rodar de novo. Medição do app: medicoes-tela/erro4b/medir-lugares.mjs <raiz> [pacote] (freadas() ao fechar volta;
    base pareado.saida.txt: v1..v4 = 430–1997 ms) — rodar ANTES (_versoes/cerebro-tv-pacote-antes-erro4-1107.js) × DEPOIS intercalado.
  · 07/11 12h2x travas terminaram (scratchpad/travas-erro4.txt): gps-tv 128/0, tv-blocos-gps 28/0, tv-quadro-curvas 35/0, tv-faixa-volta 37/0,
    trechos-volta 26/0, tv-visoes 102/0, tv-replay 65/0, pagina-volta 48/1 (= base), arquitetura 52/0; tv-tempo-nuvem-posicao SEM placar no
    filtro — conferir. PONTO DE PARADA: passe /Users/imac/.claude/retomadas/20261107-1222-tvbox.md (RETOMAR 1107-1222); seguir do PRÓXIMO deste bloco.
### RETOMADA 1107-1222 (07/11, conversa nova depois do /clear; escrita antes da 1ª escrita)
- Passe × conferido: território tvbox-igual-1107 vivo em ttys002 com os 5 caminhos — confere; emissor 66256, :5199 35349, :5198 68114 vivos —
  confere; simulador 89F5D023 Booted — confere; git: último auto-save 11:54; M no disco freadas, pagina-volta, tv-visoes, 2 smokes e FICHA +
  _versoes/node-smoke-pagina-volta-antes-erro4-1107.mjs novo — confere; travas-erro4.txt com tv-tempo-nuvem-posicao vazio — confere.
  Sigo do PRÓXIMO: rodar tv-tempo-nuvem-posicao → reempacotar app + smoke:tv-app → simulador → medir intercalado.
- 07/11 12h2x–12h4x (conversa 1107-1222) — ERRO 4 FECHADO NO APP; ERRO 9 ESCRITO E PROVADO:
  · tv-tempo-nuvem-posicao 81/81 (a 10ª trava sem placar). Pacote reempacotado: cerebro-tv.js 89e401a8… → 438d9006… (impressão 2a626aee…),
    npm run smoke:tv-app 73/73. Medição intercalada (medicoes-tela/erro4/intercalado.saida.txt, COM JIT, 2 rodadas): freadas() ao fechar
    volta ANTES 437–1682 ms × DEPOIS 9–25 ms; SEM JIT (semjit.saida.txt, como o JavaScriptCore do app): ANTES 4.447–13.069 ms × DEPOIS
    18–31 ms; total da sessão 50,2 s → 17,6 s. Impressão (2 pacotes + medidor) igual antes × depois nas duas — vale.
  · Simulador: xcodebuild Debug simulador BUILD SUCCEEDED 0 aviso (scratchpad a3a5da88…/build-erro4.txt), app com o pacote 438d9006…,
    instalado e aberto em -visao frenagem 12h29; fotos a cada 2,5 min em 2º plano (scratchpad frenagem-erro4-{1,2,3}.png).
  · ERRO 9 (replay perdia gVert/giroZ): pontosDaGravacao repassa gVert e giroZ (null quando a gravação não tem); comentário da trava
    motivoPontoFora atualizado. Cópias _versoes/cerebro-pagina-volta-antes-erro9-1107.js e node-smoke-pagina-volta-antes-erro9-1107.mjs.
    Régua: seção 6 de tests/node-smoke-tv-visoes.mjs (replay 31/10 leva o mesmo gVert/giroZ de cada linha; Suspensão do replay = a do
    canal; controle sem os 2 campos → «sem gVert»; 21/06 null e «sem gVert», não «pista lisa»). 1ª rodada 107/1 → triagem: RÉGUA (minha
    chave sem km/h; a gravação tem 3 pares no mesmo instante e lugar) → 108/0. Mutação com a cópia antiga (scratchpad m9) → 105/3
    (replay 0 pancadas × canal 778). Travas do cérebro rodando em 2º plano → scratchpad a3a5da88…/travas-erro9.txt.
  · Foto do simulador (scratchpad a3a5da88…/frenagem-erro4-3.png, pacote do erro 4): Frenagem abre com V1 2:42,586, curva 01, tabela e mapa — ok.
  · ERRO 9: travas (scratchpad a3a5da88…/travas-erro9.txt) pagina-volta 48/1 (= base, cópia do iPhone), tv-replay 65/0, arquitetura 52/0,
    gps-tv 128/0, trechos-volta 26/0, tv-tempo-nuvem-posicao 81/81, tv-blocos-gps 28/0, tv-quadro-curvas 35/0, tv-faixa-volta 37/0.
- 07/11 ~13h0x (conversa 1107-1222) — ERRO 10 ESCRITO E PROVADO NO NODE (régua única «freou no ponto» = 5 m):
  · cerebro-tv-blocos-gps.js: export FREOU_NO_PONTO_M = 5 + freouForaDoPonto(dM) (|d| > 5 = fora; null sem medida); motivosDaPerda
    (agora exportada p/ catraca) usa a régua (cedo > 0 && fora). cerebro-tv-visoes.js: pacote da Frenagem leva noPontoM e, por passagem,
    foraDoPonto (SEM_VOLTA também leva noPontoM). Mockup (TV do navegador): coluna × REF pinta só com p.foraDoPonto === true; legenda
    «até {F.noPontoM} m = no ponto, sem cor». App: Cerebro.swift decodifica foraDoPonto/noPontoM; TelaFreadas.swift pinta pelo foraDoPonto e
    escreve a régua do pacote. Cópias _versoes/*-antes-erro10-1107.* (6 arquivos).
  · Régua: seção 7 de tests/node-smoke-tv-visoes.mjs (10 testes; controle = as cópias de antes reprovam) → 118/0. Mutações (scratchpad m10a/b/c):
    régua 3 → 5 falhas; foraDoPonto ≥ 3 na tela → 1; motivo cedo > 3 → 1. Efeito na gravação 31/10 (scratchpad contar-erro10.mjs):
    27 freadas medidas, 20 fora da volta de referência; pintavam com 3 m 14, pintam com 5 m 12 (−4,9 e −3,8 m deixam de pintar).
  · EM 2º PLANO (13h0x): reempacote (cópia antes: _versoes/cerebro-tv-pacote-antes-erro9-10-1107.js) + 9 travas + smoke:tv-app →
    scratchpad a3a5da88…/travas-erro10.txt. Se incompleto, rodar de novo.
  · PRÓXIMO: conferir travas-erro10.txt (base pagina-volta 48/1) → xcodebuild simulador + install + terminate/3 s/launch -visao frenagem →
    foto (legenda «até 5 m») → foto da TV do navegador :5198 Frenagem (chrome-dev.sh, recarregar sem cache) → erros 5, 7, 8 (lista OBRA 11 ERROS).
  · 07/11 12h4x travas-erro10.txt: tv-blocos-gps 28/0, tv-quadro-curvas 35/0, gps-tv 128/0, tv-faixa-volta 37/0, tv-tempo-nuvem-posicao 81/81, trechos-volta 26/0, tv-replay 65/0, pagina-volta 48/1 (= base), arquitetura 52/0, tv-app 73/73 (pacote com erros 9+10). PONTO DE PARADA: passe /Users/imac/.claude/retomadas/20261107-1238-tvbox.md (RETOMAR 1107-1238); seguir: recompilar app no simulador → fotos (legenda «até 5 m») → erros 5, 7, 8.

### RETOMADA 1107-1238 (07/11, conversa nova depois do /clear; escrita antes da 1ª escrita)
- Passe × conferido: território tvbox-igual-1107 vivo em ttys002 com os 5 caminhos — confere; emissor 66256, :5199 35349, :5198 68114 vivos —
  confere; simulador 89F5D023 Booted — confere; git: último auto-save 12:30, M no disco os 9 arquivos do passe + 7 cópias _versoes erro10 — confere;
  placar travas-erro10.txt já anotado acima (12h4x) — confere. Sigo do PRÓXIMO: xcodebuild simulador com erro 10 → fotos → erros 5, 7, 8.
- 07/11 12h4x (conversa 1107-1238) — ERRO 10 NO APP: xcodebuild simulador BUILD SUCCEEDED, 0 aviso de código (só o appintents de sempre)
  (scratchpad f102d69e…/build-erro10.txt); app instalado com o pacote 1be181cb (= Resources, tem noPontoM), aberto -visao frenagem 12h41.
  1ª foto 12h45 (app e TV do navegador): «nenhuma volta fechada» ainda — fotos de novo a cada 2 min em 2º plano (frenagem-erro10-*-N.png).
- 07/11 12h4x — PEDIDO DA JANELA imac-18 (PISTA ÚNICA, decisão do Flávio 07/11 ~11h35 na memória p1fast-tvbox-decisoes-painel-visoes):
  trazer claude/pista-unica-20261107 (33616c392; 138 commits deles × 30 meus desde b0c3f1d2a). Antes: commit 1a9e2f60a (erros 9+10) e
  marcador de volta backup/tv-box-antes-pista-unica-1107 (= 1a9e2f60a; desfazer = git reset --hard nele).
  Junção --no-commit, 9 conflitos resolvidos: registro-correcoes e CONTRATO_DADOS = os dois blocos; room.js = só comentário, fica o meu
  (30/10, gravação na nuvem); cerebro-tv-blocos-gps e cerebro-pagina-volta = imports dos dois + msParaKmh na minha conta incremental
  (erro 4) e faixaKmh meu; package.json smoke = união (100 etapas, 0 repetida) + smoke:tv-app e smoke:canal-recusa;
  node-smoke-gps-tv e node-smoke-trechos-volta = regra do erro 2 (só voltas que valem) com os CONTROLES nos números novos da pista única
  (com a volta de aquecimento: só CURVA DA BRUXA +0,112 e ideal 159,485; antes CURVA 01 +1,379 e 158,172);
  cópia do iPhone cerebro-gps-tv.js = APAGADA como na linha oficial (a pasta ios/p1fast-ios/Resources/Cockpit/web/command-box saiu
  na linha única 76ad01ea3; a prova da página trata como PENDENTE). Pacote do app regerado: 1be181cb → 3d8cd64c (impressão
  d816fed0cdf3e689; cópia antes _versoes/cerebro-tv-pacote-antes-pista-unica-1107.js). Smoke etapa por etapa em 2º plano
  (scratchpad f102d69e…/smoke-juncao/placar.txt).
- 07/11 12h47 — ERRO 10 FECHADO NAS DUAS TELAS: foto do simulador (scratchpad f102d69e…/frenagem-erro10-app-1.png, app 1be181cb) mostra a
  Frenagem com V1 3:35,228 (descarte), CURVA 01 e o rodapé «(até 5 m = no ponto, sem cor)»; TV do navegador :5198 (frenagem-erro10-web-1.png)
  com o mesmo texto lido da página («× REF = − pisou mais cedo que a referência (até 5 m = no ponto, sem cor)»).
- 07/11 12h5x ESTADO SEGURO: junção da pista única com conflitos RESOLVIDOS e marcados, NÃO commitada (MERGE_HEAD aberto); smoke das 100
  etapas rodando em 2º plano → scratchpad f102d69e…/smoke-juncao/placar.txt (linha RESULTADO no fim; logs por etapa NNN.log).
  PRÓXIMO: ler placar (base deles: 94/96, falhas conhecidas schema-parity e tv-video «versão 3 do servidor» — iguais em 1e82cd26a;
  conferir também tv-visoes, tv-tempo-nuvem-posicao, tv-replay, tv-app, pista-unica, pagina-volta) → triar falha nova régua × sistema →
  git commit da junção → responder à janela imac-18 (SendMessage) com o resultado → recompilar app no simulador com o pacote 3d8cd64c →
  erro 8 (com a pista única a entrada já vem antes da pisada: provar no replay que o loop da curva contém a pisada nas passagens de 31/10,
  controle = versão anterior _design-reference/versions/BARRAS-BRASILIA-ANTES-DE-2026-11-07.json; SEM corte próprio de entrada, decisão
  pista única) → erro 7 (LUGAR_M em metros: o cérebro só tem fração; pista-cb-polyline COMPRIMENTO é em unidade do mapa — usar a distância
  medida da volta, distM, para converter) → erro 5.
- 07/11 12h5x smoke da junção: 97 ok / 3 falha (schema-parity = dívida conhecida; arquitetura-dado 57/1 e volta-sozinha 107/111 = NOVAS, triar antes do commit). Ponto de parada RETOMAR 1107-1248.

### RETOMADA 1107-1248 (07/11, conversa nova depois do /clear; escrita antes da 1ª escrita)
- Passe × conferido: passe diz «junção NÃO commitada (MERGE_HEAD aberto)» — NÃO confere: o auto-save das 12:49:15 commitou a junção
  (82b9dcb21, pais 1a9e2f60a + 33616c392; sem MERGE_HEAD; `git grep` sem marcador de conflito fora de .md). A junção está registrada,
  com mensagem «auto-save». Placar smoke 97/3 (025, 075, 085) — confere com smoke-juncao/placar.txt. Território tvbox-igual-1107 vivo em
  ttys002 — confere. Sigo: triar 075 arquitetura-dado e 085 volta-sozinha (régua × sistema) → conserto se for o caso → avisar imac-18 →
  recompilar app (3d8cd64c) → erros 8, 7, 5.
- 07/11 13h0x TRIAGEM das 2 falhas novas da junção (régua × sistema) — as duas são RÉGUA, o sistema está certo:
  · 075 arquitetura-dado (57/1): a regra 6 (fórmula de distância só em geo.js) veio da linha oficial e não conhecia o pacote
    GERADO do app da TV (ios/p1fast-tv/Resources/cerebro-tv.js), que traz geo.js empacotado. Conserto: o pacote é lido por
    SEÇÃO (comentário «// <origem>.js» do empacotador) e a regra vale para cada origem; regra 7 (3,6) usa a mesma leitura.
    3 controles: pacote real passa; fórmula enxertada na seção do cerebro-gps-tv reprova nomeando a seção; pacote sem
    seção reprova. Resultado 60/0. Cópia antes: _versoes/node-smoke-arquitetura-dado-antes-pacote-por-secao-1107.mjs.
  · 085 volta-sozinha (107/111): (a) 2 falhas = a simulação «sem a regra do box» só tirava entradaBox; desde 07/11 o cérebro
    da TV também marca a volta do box (manha-4, 177,037) como 'resfriamento' (a minha regra do erro 2), e a volta sumia
    inteira → ideal 155,14 em vez de 154,705. Ideal real do dia segue 154,705 e a linha na nuvem segue «entrou no box».
    Conserto: «sem a regra» tira as DUAS marcas + prova nova «as duas regras do box concordam». (b) 2 falhas = pacote da
    função supabase/functions/volta-sozinha/cerebro.bundle.mjs atrás das fontes (cerebro-gps-tv/pagina-volta mudaram):
    regerado com tools/gerar-bundle-volta-sozinha.mjs (cópia antes: _versoes/volta-sozinha-cerebro.bundle-antes-juncao-1107.mjs).
    Resultado 112/112. A FUNÇÃO NO AR NÃO FOI TOCADA (publicar o pacote novo = MIGRAR; ver se VERSAO sobe para reprocessar).
  · smoke inteiro de novo em 2º plano → scratchpad ab954941…/smoke-juncao2/placar.txt.
- 07/11 13h0x smoke de novo (scratchpad ab954941…/smoke-juncao2/placar.txt): 99 ok / 1 falha — só 025 schema-parity 11/4, IGUAL no lado
  da pista única (33616c392, rodado agora num worktree temporário, mesmas 4 linhas: PG 53 × 51, GRDB 46 × 44) = dívida da linha oficial.
  arquitetura 60/0, volta-sozinha 112/112, pista-unica APROVADO, gps-tv 128/0, pagina-volta 47/0, trechos-volta 26/0, tv-video 60/0,
  tv-visoes 118/0, tv-tempo-nuvem-posicao 81/81, tv-app 73/73.
- 07/11 13h0x ERRO 8 FECHADO (prova, sem código novo no replay — decisão pista única: sem corte próprio de entrada): tests/node-smoke-tv-replay.mjs
  bloco «ERRO 8» — nas 3 gravações de 31/10, 27 pisadas medidas (recorte + medirFrenagem, a medida da TV) nas 7 curvas de freada da casa;
  em todas, replay.irPara(pisada) + loopTrecho() liga o loop DAQUELA curva e o loop começa antes da pisada. CONTROLE: com a versão anterior
  (_design-reference/versions/BARRAS-BRASILIA-ANTES-DE-2026-11-07.json) alguma pisada fica fora → morde. tv-replay 68/0 (era 65/0).
  Cópia antes: _versoes/node-smoke-tv-replay-antes-erro8-1107.mjs.
- 07/11 13h0x avisada a janela imac-18 (SendMessage) com junção, conflitos, réguas e pacote da função. Resposta dela: o
  cerebro.bundle.mjs fica COMIGO (ela não regera). Próximo pacote dela (para a próxima junção): 7acc38b73 web/cockpit/apices-semente-brasilia.js
  GERADO por tools/gerar-trechos-brasilia.mjs (trechos-brasilia.js sai igual byte a byte); re-etiquetar-passagens-offline.js lê a casa; 3 arquivos
  de 28/05 vão por git mv para _design-reference/_history/pista-2026-05-28/; tests/node-smoke-pista-unica.mjs mudou (conflito = fica a dela).
  Ela não toca trechos-volta, cerebro-gps-tv, cerebro-tv-blocos-gps, mockup nem ios/p1fast-tv.
- 07/11 13h0x app recompilado com o pacote da junção (impressão d816fed0cdf3e689): BUILD SUCCEEDED, 0 aviso (scratchpad ab954941…/build-juncao.txt).
- 07/11 13h0x app instalado no simulador 89F5D023 (pacote 3d8cd64c = Resources, conferido pelo sha) e aberto -visao frenagem (pid 15938);
  fotos em 2º plano a cada 75 s → scratchpad ab954941…/frenagem-juncao-app-1..4.png (olhar: Frenagem com volta fechada, rodapé «até 5 m»).
- 07/11 13h0x ERRO 7 — SÓ LEITURA, nenhum código mexido: LUGAR_FRAC = 0.006 em cerebro-gps-tv.js:94 (comentário «±13 m em 2,1 km» errado;
  pista = 5.476 m pelo provar-cerebro.mjs:155 → 0,006 = ±33 m, estimativa do crítico). Usos: só lugaresRepetidos (cerebro-gps-tv.js:140-157)
  e o teste node-smoke-gps-tv.mjs:158 (perto(frac, 0.505, LUGAR_FRAC)). Pancada tem p (fração); para metros usar a distância medida da volta
  (v.distM, guardarVoltas) ou d do perfil. Faixa: FAIXA_BINS = 200 (cerebro-tv-blocos-gps.js:86) → casa ≈ 27 m; texto da faixa tem de dizer
  que mostra VELOCIDADE, não freada (crítico 06-critico.md:220). PRÓXIMO: LUGAR_M = 13 com conversão pela distância da volta + controle;
  depois ERRO 5 (sessão nova no cérebro).
- 07/11 13h01 PONTO DE PARADA: passe /Users/imac/.claude/retomadas/20261107-1300-tvbox.md (RETOMAR 1107-1300). Seguir: fotos do simulador
  (scratchpad ab954941…/frenagem-juncao-app-1..4.png) → erro 7 → erro 5. Memória nova: reference_p1fast_bundle_volta_sozinha_e_pacote_tv.md.
  (Carimbos «13h1x/13h2x» desta conversa estavam adiantados; corrigidos para 13h0x pelo relógio.)

### RETOMADA 1107-1300 (07/11 13h02, conversa nova depois do /clear; escrita antes da 1ª escrita)
- Passe × conferido agora: território tvbox-igual-1107 é desta janela (ttys002) ✔; HEAD 55b8a9ca3 ✔; só FICHA modificada ✔;
  emissor 66256 e servidores 35349/68114 vivos ✔; simulador 89F5D023 Booted ✔. Fotos: só 1 e 2 existiam às 13h02 (2º plano
  a cada 75 s) e as duas mostram «Ainda sem freadas: nenhuma volta fechada» — app aberto às 13h00, a 1ª volta do emissor
  ainda não fechou; esperar 3 e 4. Seguir: erro 7 → erro 5.
- 07/11 13h05 fotos do simulador (scratchpad ab954941…/frenagem-juncao-app-1..4.png): 1–3 iguais (md5 3ca8ebb0…, «nenhuma volta
  fechada», app aberto antes de a 1ª volta do emissor fechar); 4 (13h04) = FRENAGEM · VOLTA A VOLTA com V1 2:42.586 fechada, 7 curvas,
  Curva 01 «Referência = V1 (mais rápida válida)», tabela PISOU +26 m · FREANDO 109 m · PERDEU 48 km/h, rodapé «(até 5 m = no ponto,
  sem cor)» ✔. App da junção conferido em tela.
- 07/11 13h2x ERRO 7 — CÓDIGO FEITO, travas parciais (NÃO commitado ainda):
  · cerebro-gps-tv.js: LUGAR_FRAC 0,006 saiu → LUGAR_M = 13 (metros); lugaresRepetidos(pancadas, voltaM) converte pela MEDIANA dos
    metros medidos das voltas fechadas (metrosVolta, sempre — com ou sem guardarVoltas, sem teto); sem volta medida → nenhum lugar;
    chave do cache inclui voltaMedidaM; pacote pancadas.lugarM e pancadas.voltaMedidaM. Comentário certo (5.476 m, provar-cerebro.mjs).
  · cerebro-tv-blocos-gps.js: faixa.casaM = round(distM da melhor ÷ 200) (21/06: 27 m). Legenda nas DUAS telas: «melhor e freadas
    (casa N m)» (mockup linha ~9486 e TelaGeral.swift:976; Cerebro.swift Faixa.casaM).
  · Provas: gps-tv 137/0 (bloco 3b2 «ERRO 7»: mundos de ~5,4 km e ~1,4 km, régua haversine independente, 2 CONTROLES; erro 4b aceita
    o quadro da volta nova como motivo); contraprova no cérebro antigo 129/8. tv-faixa-volta 42/0 (bloco 5); contraprova 41/1.
    Medida 31/10 manhã (scratchpad e4cf0f7d…/erro7-31-10-antes-depois.txt): voltas 5354/5343/5341/5242 m, lugares 65 → 107
    (tolerância ±32,1 m → ±13 m).
  · Pacotes regerados: ios/p1fast-tv/Resources/cerebro-tv.js 3d8cd64c → d47355c8 (impressão 792beb517e27ebeb);
    supabase/functions/volta-sozinha/cerebro.bundle.mjs 7ab7a2e4 → a1c1e087 (função no ar intocada). Cópias antes em _versoes/*-antes-erro7-1107.*.
  · FALTA (próximo passo): travas tv-blocos-gps, tv-quadro-curvas, tv-tempo-nuvem-posicao, trechos-volta, tv-visoes, tv-replay,
    pagina-volta, arquitetura, volta-sozinha, smoke:tv-app → xcodebuild simulador → foto da Visão geral (legenda da faixa cabe?) → commit.
    Depois ERRO 5 (sessão nova).
- 07/11 13h12 PONTO DE PARADA: passe /Users/imac/.claude/retomadas/20261107-1312-tvbox.md (RETOMAR 1107-1312). Seguir: travas restantes do erro 7 → app no simulador + foto da legenda → commit → erro 5.

### RETOMADA 1107-1312 (07/11, conversa nova depois do /clear; escrita antes da 1ª escrita)
- Passe × conferido agora: território tvbox-igual-1107 desta janela (ttys002) ✔; HEAD 55b8a9ca3 ✔; erro 7 NÃO commitado — 10 arquivos M
  + 7 cópias _versoes/*-antes-erro7-1107.* ✔; pacotes d47355c8 (app) e a1c1e087 (função) pelo sha256 ✔; emissor 66256, servidores
  35349/68114 vivos ✔; simulador 89F5D023 Booted ✔; tests/zz-* já não existem (provas temporárias apagadas). Sigo: travas restantes do
  erro 7 → app no simulador + foto da legenda → commit → erro 5.
- 07/11 13h3x Mac REINICIOU (13:26): scratchpad, derivedData, emissor, servidores e simulador caíram. Religados: simulador 89F5D023, emissor
  TESTE (pid 23701, canal cockpit-bubi-dev-appletv). Servidores :5198/:5199 NÃO religados.
- 07/11 13h4x ERRO 7 FECHADO: 16 travas 0 falha (tv-blocos-gps 28, tv-quadro-curvas 36, tv-tempo-nuvem-posicao 81, trechos-volta 26, tv-visoes 118,
  tv-replay 68, pagina-volta 47, arquitetura 60, volta-sozinha 112, gps-tv 137, tv-faixa-volta 42, tv-apice 16, tv-honesta 47, tv-video 60,
  tv-envio-lote 18, tv-app 73/73); app BUILD SUCCEEDED (pacote d47355c8 dentro do .app); foto do simulador 13:46 = Visão geral com legenda
  «MELHOR E FREADAS (CASA 27 M)» cabendo na linha da faixa ✔. COMMIT: o auto-save 3b7f08e42 (13:44:21) levou o erro 7 inteiro (+ cópias e a
  1ª parte do erro 5 no cerebro-gps-tv.js) com a mensagem «auto-save» — nada perdido.
- 07/11 13h5x ERRO 5 — CÓDIGO FEITO, travas em 2º plano, NÃO commitado:
  · cerebro-gps-tv.js: FUSO_PISTA + diaDaPista(ms) (casa única do dia; Intl conferido no jsc do Mac) + criarVigiaSessao() {ponto(p) → true no
    1º ponto de DIA DA PISTA diferente; estado() {dia, recomecos}}. Buraco no MESMO dia NÃO recomeça (decisão «melhor do dia» 07/11).
  · volta-sozinha.js: FUSO = FUSO_PISTA; diaDe = diaDaPista (sem fórmula própria). Pacote da função regerado 17ea8b30 (no ar intocada).
  · entrada-cerebro.js (app): vigia nasce no reiniciar; gps() pergunta ao vigia depois do filtro de repetidos → recomecarSessao() (cérebro,
    freadas, motor, blocos; selo, filtro, plano lido e vigia ficam); P1TV.sessao(). Pacote do app a6ba6151 (impressão 07ffe1fe50b9e817).
  · mockup (TV do navegador): import criarVigiaSessao; ao vivo onGpsPoint pergunta ao vigia → cerebro = novoCerebro() + __tvGps.sessaoN;
    visões: conferirSessao() antes de freadas.ler, pacoteMotor e leitor.amostra (recomeça freadas e motor).
  · Plano do stint NÃO recomeça (a foto mostra que a leitura a cada minuto já diz «não é de hoje»).
  · Provas: provar-cerebro.mjs 83/83 (10 novas: manhã 96 s, tarde mesmo dia mantém, dia seguinte 1 volta 103 s, sessao(), freadas, motor,
    plano segue; 3 CONTROLES com pacote montado com a regra desligada → reprovam). tests/node-smoke-tv-sessao-nova.mjs 23/0 (dia, casa única
    com volta-sozinha, vigia, controle UTC, navegador por texto + 2 controles; 1 falha triada = RÉGUA lia o 1º dos 3 onGpsPoint → corrigida).
    No smoke do package.json (depois do tv-visoes) + script smoke:tv-sessao-nova.
  · Cópias antes: _versoes/{cerebro-gps-tv,volta-sozinha,entrada-cerebro,mockup}-antes-erro5-1107.*, volta-sozinha-cerebro.bundle-antes-erro5-1107.mjs.
  · EM 2º PLANO: todas as travas → scratchpad 51e4ed96…/travas-erro5/placar.txt; xcodebuild → scratchpad 51e4ed96…/build-erro5.txt.
  · PRÓXIMO: ler placar e build → instalar no simulador + foto → commit do erro 5 (arquivos: cerebro-gps-tv.js, volta-sozinha.js, entrada-cerebro.js,
    provar-cerebro.mjs, mockup, tests/node-smoke-tv-sessao-nova.mjs, package.json, 2 pacotes, FICHA, _versoes) → junção da pista única
    2f78992b0 (package.json "smoke": manter as duas pontas; node-smoke-pista-unica.mjs = a dela) → avisar a janela da pista única (agora «imac-21»).
  · 07/11 13h5x build do erro 5: [exited with code 0] (ver build-erro5.txt; conferir sha do cerebro-tv.js no .app = a6ba6151).
- 07/11 13h51 PONTO DE PARADA: passe /Users/imac/.claude/retomadas/20261107-1351-tvbox.md (RETOMAR 1107-1351). Seguir: placar travas-erro5 → simulador + foto → commit erro 5 → junção pista única 2f78992b0.

### RETOMADA 1107-1351 (07/11, conversa nova depois do /clear; escrita antes da 1ª escrita)
- Passe × conferido agora: território tvbox-igual-1107 tinha sumido da lista → reivindicado de novo (7 caminhos, janela ttys010) ✔;
  HEAD 3b7f08e42 ✔ (cerebro-gps-tv.js com criarVigiaSessao já está nele, pelo auto-save); 8 arquivos M + 2 novos do erro 5 ✔;
  placar das travas do erro 5: 17/17 saida=0 (tasks/b2lv9gnmp.output) ✔; .app no derivedData com cerebro-tv.js a6ba6151 = fonte ✔;
  simulador 89F5D023 Booted ✔; emissor TESTE 23701 vivo ✔. Sigo: simulador + foto → commit erro 5 → junção pista única.
- 07/11 RETOMADA 1351: app do erro 5 instalado no simulador 89F5D023 (pid 78749) + foto da Visão geral: ao vivo, 101 km/h, carro no mapa,
  «aguardando a 1ª volta», plano «31/10 · não é de hoje» ✔ (foto no scratchpad ce660ec6…/erro5-visao-geral.png). Commit do erro 5 a seguir.
- 07/11 RETOMADA 1351: commit do erro 5 = f2776ac44. Os 11 erros estão fechados (1+2+6, 3, 4b, 4, 10, 9, 8, 7, 5). Junção pista única 2f78992b0 em curso:
  conflito só na linha "smoke" do package.json → as duas pontas (102 itens, 0 repetido); pista-unica, cockpit-curva-pela-linha, tv-sessao-nova,
  arquitetura-dado saída 0. npm run smoke para na schema-parity 11/4 (dívida conhecida: igual sem a junção; main 15/0) → placar teste a teste
  em 2º plano (scratchpad ce660ec6…/smoke-juncao3/placar.txt). Recado da imac-21: 1ddef2342 + 6198b7355 (cockpit do iPhone pela linha) ficam
  FORA desta junção (próxima rodada).
- 07/11 placar da junção teste a teste (scratchpad ce660ec6…/smoke-juncao3/placar.txt): 102 itens, 101 saída 0, 1 falha = 25 schema-parity 11/4
  (dívida conhecida, igual sem a junção). tv-video passou aqui. Junção gravada (commit abaixo) e janela da pista única avisada.
- 07/11 ~14h1x DECISÃO DELE (painel p1fast-producao-direta-1403): item 1 = A «P1 Fast publica sem a frase, de vez» (proibidos: apagar dado
  da nuvem e dado de teste no cockpit-bubi-live); item 2 = ordem TV p1box /tv/ → função volta-sozinha → app Apple TV. Gravado no
  ~/.claude-decisoes/perguntar-historico.jsonl. TRAVA: hoje barra o p1box como "tela do CDAI" e deixa passar apagar dado/emissor no canal vivo
  (medido: scratchpad ce660ec6…/testar-trava.py + casos-trava.json, 7 casos). Cópia ~/.claude/hooks/carimbo-ambiente.py.bak-antes-p1fast-livre-20261107.
  Bloco P1 FAST (modo_p1fast antes de modo_pretooluse) ESCRITO no passe, AINDA NÃO aplicado (Edit falhou por falta de Read).
- 07/11 14h1x PONTO DE PARADA: passe ~/.claude/retomadas/20261107-1411b-tvbox.md (RETOMAR 1107-1411b). Seguir: aplicar trava P1 FAST → provar → publicar na ordem dele.

## RETOMADA 1107-1411b (07/11, janela «TVBOX - publicar P1 Fast sem a frase»)
- Passe dizia: bloco P1 FAST escrito e NÃO aplicado; nada publicado. Conferido agora: trava igual à cópia .bak-antes-p1fast-livre-20261107 (diff vazio) = não aplicado.
- Aplicar o bloco pela minha mão foi NEGADO pelo filtro do Claude Code (auto-modificação). Entregue a ele: scratchpad/aplicar-p1fast-livre.py (aplica, prova 7 casos, volta a cópia se falhar).
- Antes (trava atual, testar-trava.py): p1box vercel = deny; função deploy = passa; apple tv = passa; CONTROLES cdai = deny; P1 apaga dado = PASSA e P1 canal ao vivo = PASSA (hoje sem proteção — o bloco novo fecha).
- Ar do p1box agora (API Vercel, GET): produção e alias = dpl_F3jLYeJ2NmS9g7xQb3Y68mpp4we5 (27/10 22:06 UTC).
- Cópia do ar ANTES: .claude-exec/p1box-ar-20261107-antes/arquivos (baixada da publicação, conferir-p1box-no-ar = 82/82 APROVADO).
- Pacote novo: dist/p1box-tv (98 arquivos), catraca montador 17/17; × ar: 14 mudam, 16 novos, 0 saem, todos em /tv/. TV não chama publishSample/publishEvento.
- Rollback: npx vercel promote dpl_F3jLYeJ2NmS9g7xQb3Y68mpp4we5 --yes (dentro de dist/p1box-tv vinculado).
- 07/11 junção pista única 8e619d4d4 = commit 30769d156 (conflito só na linha smoke do package.json → 103 etapas, 0 repetida). Placar uma a uma (scratchpad f0079752…/smoke-juncao4/placar.txt): 102/103, falha só 25 schema-parity 11/4 (dívida conhecida). imac-21 avisada.
- 07/11 ~15h JUNÇÃO 2 da pista única (c92730f74, traz acelerar-rolar + relógio do GPS + 0058) EM CURSO, NÃO GRAVADA (git merge aberto):
  8 conflitos resolvidos somando os dois lados (cerebro-gps-tv, cerebro-pagina-volta [t = horaDaLinha ?? l.t], volta-sozinha imports,
  replay-tv [vídeo da nuvem NÃO passa por videosNaHoraDoGps], tv-honesta [seção do ramo vira 10)], CONTRATO [mapa+selo+hora do ramo, blocos do HEAD],
  package.json smoke 104). Pacote da função regerado (volta-sozinha/3). Régua hora-do-gps pegou TWall na página da volta → nova
  hora-do-gps.temCarimboDaGravacao (43/43). Régua tv-visoes seção 6 (erro 9) casava pelo TWall → passa a usar horaDaLinha nos 2 lados (119/119;
  cópia antes em $TMPDIR/tv-visoes.antes.mjs). Provas ok: volta-sozinha 124, gps-tv 153, tv-honesta 61, pagina-volta 47, tv-sessao-nova 23,
  arquitetura 61, canal-recusa 31, pista-unica, curvas-da-casa. FALTA: app Apple TV provar-cerebro 81/83 depois de reempacotar (2 falhas a triar),
  smoke inteiro, commit da junção, avisar imac-21. Pacote p1box (dist/p1box-tv) ficou VELHO: remontar depois da junção.

## RETOMADA 1107-1444 (07/11, janela «TVBOX - publicar P1 Fast sem a frase»)
- Passe: junção 2 (c92730f74) com merge aberto, 8 UU resolvidos e não commitados; trava P1 FAST não aplicada. Conferido: MERGE_HEAD = c92730f74, 8 UU no status, `def modo_p1fast` ausente (comando dele ainda não rodado). Território tvbox-publicar-1107 meu.
- Segue: triar 2 falhas do provar-cerebro (81/83).
- 07/11 RETOMADA 1107-1444 feito: provar-cerebro 81/83 → triagem = RÉGUA (canal simulado levava TWall antigo; notebook manda hora do GPS desde o item 3, MainWindow.Live.cs:575) → régua usa horaDaLinha (cópia antes $TMPDIR/provar-cerebro.antes.mjs) → 83/83. Smoke uma a uma 103/104 (só schema-parity 11/4, igual junção 1; placar scratchpad c684a3e1…/smoke-juncao5/placar.txt). Junção 2 gravada = bc466b2a8 (pais 30769d156 + c92730f74); imac-21 avisada. dist/p1box-tv remontado: 99 arquivos, montador 17/17; × ar 82: 17 novos + 15 mudam, todos /tv/, 0 saem.
- PARADO ESPERANDO ELE: rodar `! python3 …/f0079752…/scratchpad/aplicar-p1fast-livre.py` (pontos de colagem conferidos 1/1 agora). Depois: TV p1box → volta-sozinha (0057 = drop de assinatura → frase do dia) → app Apple TV.
- 07/11 ordem dele: «não existe produção no P1, o P1 é direto». Bloco da trava refeito: só para apagar DADO e teste no canal do carro (drop/recria de função livre → 0057 sobe sem frase); conserto da marca genérica «--prod» que barrava o p1box. Ensaio em cópia 10/10. Aplicador novo: scratchpad c684a3e1…/aplicar-p1fast-direto.py (ele roda com `!`). Memória reescrita.
- 07/11 ~15h trava nova APLICADA por ele (10/10 APROVADO). PUBLICADO:
  1) TV p1box: dpl_FsLz787568RZM5so3dciLiQyH6FY promovido (antes dpl_F3jLYeJ2NmS9g7xQb3Y68mpp4we5, cópia .claude-exec/p1box-ar-20261107-antes/arquivos 82/82); no ar 99/99 sha1 = pacote, 2 controles reprovaram; /, /tv/, /tv/?tv=1, mockup = 200, controle 404; ensaio ENSAIO_URL 17/17 (canal cockpit-bubi-dev-ensaio-e5). Voltar: npx vercel promote dpl_F3jLYeJ2NmS9g7xQb3Y68mpp4we5 --yes em dist/p1box-tv.
  2) volta-sozinha v4 (15:05:32, junção bc466b2a8). Antes: v3 de imac-21 15:02 (= c92730f74), cópia em volta-sozinha-v3-no-ar-antes/; 0057+0058 JÁ no ar pela pista única (contexto(text,numeric); 8/8 curvas casa-unica); 144 voltas, 5 da função, fila 4 prontas. imac-21 liberou e NÃO republica. v3×v4 nas 3 gravações de 31/10 (scratchpad c684a3e1…/comparar-v3-v4.mjs): única diferença = volta 4 da manhã descarte null → "resfriamento" (app mostra «volta de resfriamento» em vez de «entrou no box»); tempos, melhor, ideal iguais.
  PENDENTE: (a) VERSAO segue "volta-sozinha/3" nas duas contas → subir para /4 em web/command-box/cerebro/volta-sozinha.js, regerar bundle, provas, republicar; (b) reprocessar a gravação da manhã de 31/10 com a v4 (.claude-exec/obra-pista-unica-20261107/reprocessar-31-10.mjs no P1 Fast, forcar); (c) conferir a v4 no ar (GET 405 + relógio); (d) anotar em PLANO-MIGRACAO-PRODUCAO.md; (e) 3º: app Apple TV.
- 07/11 15h07 PONTO DE PARADA: passe ~/.claude/retomadas/20261107-1507-tvbox.md (RETOMAR 1107-1507). Seguir: VERSAO /4 → republicar → reprocessar 31/10 manhã → conferir → app Apple TV.

## RETOMADA 1107-1507 (07/11, janela «TVBOX - publicar P1 Fast sem a frase»)
- Passe × fonte: VERSAO estava /3 na fonte e no pacote (conferido) → /4 (89a8787a3 + 855f7132a), smoke 124/124, mutação /3 = 121/124 reprova, app TV 83/83; e2e local NÃO rodado (pede Supabase local).
- Função publicada: versão 6 da nuvem 18:13 UTC; GET 405; cron ok. Reprocesso 31/10 (5/5) 18:11 UTC: ideal 155,92, melhor 157,32, voltas 4+1, total 144.
- CORREÇÃO do passe: «o app mostra volta de resfriamento» era FALSO — motivoInvalida dá prioridade a entradaBox; no banco a volta 4 segue motivo «entrou no box», só pacote.voltas[4].descarte = resfriamento. Comentário da fonte corrigido.
- Pedido dele (via imac-21, 15h1x): «lá na Apple TV não tá rodando, põe lá pra rodar com dados reais» → assumido; próximo: app Apple TV.
- 07/11 15h16 (pedido dele via imac-21: «lá na Apple TV não tá rodando, põe lá pra rodar com dados reais»): canal cockpit-bubi-dev-appletv recebia (73 msgs/15 s, emissor pid 23701 desde 13:36 com a manhã de 31/10); o app no aparelho era de antes das junções. Pacote do cérebro conferido = fonte (reempacotar não mudou nada). instalar-na-appletv.sh → BUILD SUCCEEDED, instalado e aberto 15:16:44 (pid 1111 no aparelho). Perfil vence 14/11 00:45 UTC (13/11 21h45). Mesma versão no simulador: foto 1 = AO VIVO, 0 km/h no box (pausa do emissor); foto 2 (40 s depois) = 128 km/h, carro no mapa, rastro acelera/freia (scratchpad af5eaf70…/appletv-geral2.jpg). Simulador desligado depois. Emissor depende do Mac ligado.

## PEDIDO 07/11 ~15h30 — FREADA DESENHADA NA PISTA DA VISÃO GERAL (território tvbox-freada-pista-1107)
Ditado dele: «na pista não está mostrando o desenho da frenagem, o trajeto da frenagem: a hora que ele freia, a intensidade, ao final,
e o trajeto (curva freando não é reta) — com cuidado com o GPS». Nada editado ainda; levantamento feito:
- Hoje o mapa só pinta o rastro por fase (vermelho = G ≤ −0,10, largura fixa 6): cerebro-gps-tv.js passo 3 (PASSO_RASTRO_M 4 m);
  TV web desenharRastro (_design-reference/mockup-command-box-vista-piloto.html:8952); app MapaGeral (ios/p1fast-tv/Sources/TelaGeral.swift:431).
- Pacote de freadas (cerebro-freadas.js) já tem trilha {x,y,g} por curva, mas freadasEnxuto (cerebro-tv-visoes.js:58) a descarta e nada a desenha.
- Régua da freada = medirFrenagem (cerebro-tv-blocos-gps.js:122): começa com 2 pontos seguidos < FREIO_G (−0,25), solta no 1º > −0,1.
PLANO (decidido, padrão da tela mantido, só soma):
1. Módulo novo web/command-box/cerebro/freadas-mapa.js: FREIO_G (move de blocos; blocos reexporta), SOLTOU_G = −0,1 (medirFrenagem passa a usar),
   PASSO_FREADA_M 2, JUNTAR_FREADA_M 15 (alívio e volta = mesma freada), tetos; criarFreadasDoMapa({distM}) → ponto({x,y,kmh,g,geo}), novaVolta(), snapshot().
   Zona = {ini{x,y,kmh}, fim{x,y,kmh}|null (em curso), picoG, pts[{x,y,g}]} — TODO ponto do GPS aceito (não o rastro de 4 m), sem colar na linha.
2. cerebro-gps-tv.js: chamar em cada ponto (g = zeroOk ? gLong : null), novaVolta() no callback da chegada, snapshot mapa.freadas {volta, ultima}.
3. Telas só desenham: largura 4→12 u e cor âmbar→vermelho pela |G| (0,25→1,2), marca de INÍCIO (anel + «0,9 G» do pico) e de FIM (ponto branco);
   volta atual forte, última apagada. TV web (desenharRastro/novo grupo) + app (entrada-cerebro.js mapa() leva freadas; MapaExtra + MapaGeral).
4. Provas: smoke novo da freadas-mapa (início/fim/junção/controle sem zeroOk), smoke:tv-app, arquitetura, tv-visoes; regerar bundle volta-sozinha
   e cerebro-tv.js do app; foto simulador; publicar p1box (montar-p1box-tv + conferir) e função; reinstalar Apple TV; anotar PLANO-MIGRACAO-PRODUCAO.md.

## RETOMADA 1107-1530 (07/11, depois do /clear)
Passe × conferido: plano da seção acima confere; nenhum código editado (git status só PNGs de ensaio + pasta p1box-ar-20261107-antes);
HEAD a19e79662. Território tvbox-freada-pista-1107 não estava na lista → reivindicado de novo. Segue do passo 1 (freadas-mapa.js).
- 07/11 ~16h FEITO (código, não publicado): freadas-mapa.js (régua + desenho único desenhoDasFreadas; sem texto/bolinha por causa da ordem 08h09),
  ligado no cerebro-gps-tv.js (snapshot.mapa.freadas), medirFrenagem lê FREIO_G/SOLTOU_G de lá; TV web desenharFreadas (cópia
  mockup-antes-freada-mapa-20261107.html); app: entrada-cerebro.js mapa().freadas + MapaExtra.Freadas + TelaGeral (cópia TelaGeral-antes-freada-20261107.swift);
  pacote do app reempacotado (impressão 1faf16db), bundle volta-sozinha regerado. PROVAS: freadas-mapa 47/47 (real 31/10: 7 freadas/volta, tarde sem zero = 0),
  tv-app 83/83, tv-visoes 119, blocos 28, gps-tv 153, arquitetura 62, pagina-volta 47, quadro-curvas 36, volta-sozinha 124/124.
  npm run smoke inteiro: SAIDA=1 — o último bloco impresso termina «11 ok / 4 fail» (ENTITIES) — TRIAR se é desta obra (log no scratchpad d9a153e6…/smoke-total.log).
  FALTA: triagem do smoke inteiro → build + foto no simulador 89F5D023 → commit → publicar p1box, função volta-sozinha, Apple TV → PLANO-MIGRACAO.
  TRIADO: os 4 vermelhos do smoke inteiro são do node-smoke-schema-parity (tabelas da nuvem × banco do iPhone: volta_sozinha
  e checklist_* fora do GRDB) — NÃO são desta obra (nenhuma tabela mexida aqui); a bateria para nele, então as provas depois
  dele na lista não rodaram pela bateria (as desta obra rodaram uma a uma, acima). Auto-save já levou o código (HEAD 6f02c8e23).

## RETOMADA 1107-1540 (07/11, depois do /clear)
Passe × conferido: git status = os 13 arquivos da obra modificados + 3 novos (smoke e 2 cópias de antes), HEAD 6f02c8e23; território
tvbox-freada-pista-1107 vivo (freadas-mapa.js, cerebro-gps-tv.js, blocos). Segue do PRÓXIMO PASSO 1 (simulador + fotos).
- 07/11 15h4x FEITO E NO AR (RETOMADA 1107-1540): simulador BUILD SUCCEEDED, foto 40 s/80 s com freadas (scratchpad 3737617e…/freada-2.png); TV web local 88 traços em #tv-freadas (tvweb-freada.png).
  Commit dd1b78e9b. Publicado: p1box dpl_UAHMmf7XhJX3fwSw6p1xfQN9CkvG (100/100; antes dpl_FsLz…, cópia p1box-ar-20261107-antes-freada), função volta-sozinha v7 (GET 405; antes v6 = 855f7132a, cópia volta-sozinha-v6-no-ar-antes-freada/),
  Apple TV reinstalada e aberta 15:48. Detalhe em PLANO-MIGRACAO-PRODUCAO.md. Falta só ele olhar na TV.

## PEDIDO 07/11 ~15h55 — PISTA SÓ COM O ÁPICE, E O ÁPICE CERTO (território tvbox-apice-1107: mockup TV + TelaGeral.swift)
Ditado: «pode retirar os losangos, as bolas e os quadrados da pista na tela, pode deixar só o ápice, mas o ápice aí está todo errado».
- Marcas a tirar (só desenho; o cérebro segue contando): losango azul = trocas (desenharTrocas / marcas(extra.trocas)); bolas douradas = anel
  de ENTRADA e ponto de SAÍDA de cada curva (desenharTrechosMapa / extra.curvas entrada/saida); triângulo lilás = traseira. Fica: cruz do ápice,
  freada, rastro, carro. Provas que citam: node-smoke-gps-tv.mjs:723/730 (desenharTrocas/Traseira no quadro()), provar-cerebro.mjs:440 (dado, não desenho).
- ÁPICE: vem do cadastro aprovado _design-reference/BARRAS-BRASILIA-FLAVIO-APROVADO-2026-05-27.json → trechos-brasilia.js (gerado) — o MESMO
  que o cockpit do carro, o iPhone (curvas-da-casa) e a nuvem leem. MEDIÇÃO (scripts e saídas em apice-20261107/): nas 3 gravações de 31/10,
  a cruz fica por FORA da trajetória do carro em CURVA 01 (13–17 m), CURVA 2 (6–9), JUNÇÃO (2–13), BRUXA (5–8), «S» (10–16), toda volta;
  RETA OPOSTA e PLACAR ok (0–2 m). No desenho: 6 de 8 cruzes do lado de fora da curva (medicao-geometria.txt). Ao longo da pista estão perto
  do ponto mais curvo (2–17 m; JUNÇÃO 42 m) — o erro é o LADO (fora em vez de dentro), não o lugar ao longo da curva.
- PRÓXIMO: (1) tirar as marcas na TV web (modo TV) e no app → provas → publicar p1box + app; (2) ápice: o conserto mexe na casa única
  (cockpit do carro, iPhone, nuvem, «N m do ápice») = decisão dele → painel perguntar com recomendação: ápice recalculado do GPS real
  (ponto mais curvo da trajetória do carro nas voltas válidas, por DENTRO), aplicado na casa e regerado em todos.

## RETOMADA 1107-1555 (07/11, depois do /clear)
- Passe diz: nada editado do pedido «só o ápice»; ar = dpl_UAHMmf7XhJX3fwSw6p1xfQN9CkvG. Conferido agora: git limpo (só a pasta de cópia do ar
  p1box-ar-20261107-antes-freada/ sem registro), HEAD 133159f4f; território tvbox-apice-1107 não estava mais na lista → reservado de novo.
- 07/11 ~16h10 PARTE 1 FEITA E NO AR (pista só com o ápice): mockup (desenharTrocas/desenharTraseira vazios e sem anel/ponto em modo TV;
  demonstração fora da TV igual) + TelaGeral.swift (sem entrada/saída/marcas). Cópias antes: apice-20261107/copias-antes-so-apice/.
  Provas: gps-tv 155/155 (2 travas novas; controle com os arquivos antigos = 2 FAIL), tv-app 83/83, freadas-mapa 47/47, arquitetura 62/62,
  tv-visoes 119/119; xcodebuild simulador SUCCEEDED + foto (só cruz, freada, rastro, carro); TV web no meu controle: 0 losango, 0 anel/ponto
  dourado, 7 cruzes, 68 traços de freada. No ar: p1box dpl_DWczdNmiwkAoQ3skfQ7qX7wDkHfE 100/100; Apple TV 16:09. Falta: PARTE 2 (ápice) = painel.
- 07/11 ~16h15 PEDIDO via janela imac-21 (Flávio): «Vmin maior = delta verde, menor = vermelho». CONFERIDO: já é assim. Código: QC vmin bom:+1
  (mockup :9196/9263; TelaGeral.swift :587/869) e tomKmh (bloco Vmin, :9784). Ao vivo (meu controle, :5199): CURVA 01 109→106 «−3» qc-perdeu
  rgb(255,90,82); CURVA 2 92→98 «+6» qc-ganhou rgb(52,210,127); JUNÇÃO 91→96 «+4» verde. Nada alterado. Detalhe: |Δ| < 0,5 km/h fica cinza no
  quadro, e no bloco Vmin Δ entre −1 e 0 fica «perto» (âmbar) — só mudar se ele pedir.
- PRÓXIMO: PARTE 2 (ápice) = painel perguntar (evidência: apice-20261107/medicao-*.txt; casa = BARRAS-…-2026-05-27.json, apice_gps, lido por
  trechos-brasilia.js, apices-semente (cockpit), CurvasDaCasaBrasilia.swift (iPhone), volta-sozinha bundle (nuvem), cerebro-tv.js) → revisor → abrir
  → monitorar.sh. Recomendação: recalcular do GPS real (ponto mais curvo da trajetória, por dentro) e regerar todos.

## RETOMADA 1107-1611b (07/11, depois do /clear)
- Passe × conferido: HEAD be60b42d8 (= passe), git só com a pasta de cópia do ar p1box-ar-20261107-antes-so-apice/ sem registro; território
  tvbox-apice-1107 não aparece mais na lista (só sessões do CDAI). Segue do PRÓXIMO PASSO 1: painel do ápice.
- 07/11 16h1x PAINEL DO ÁPICE montado: .claude-perguntas/pendentes/p1fast-apice-certo-1613.html (1 pergunta, A recalcular do GPS real fixo /
  B ápice vivo da melhor volta / C ele marca à mão; renderizado sem janela: 1 cartão). Achado: a nuvem (0030) já define ápice = «lugar mais dentro
  da curva na melhor passagem» e o cockpit web (main-t3000.js:638) usa o da melhor passagem, com a marca de 27/05 só como reserva. Revisor rodando.
- 07/11 16h2x REVISOR do painel: 8 correções aplicadas no mesmo arquivo (5 de 8 pelo carro, não 6; JUNÇÃO 42 m e VITÓRIA 29 m fora do lugar ao longo;
  cockpit Windows do carro lê apice_gps DIRETO (MainWindow.Live.cs:90 → SessaoReplay.cs:183; bolinha, distância, luz de freio), não como reserva;
  regra 27/05 = menor raio (web/cockpit/apice-calculator.js); entradas às 12h06 = 25 m antes da freada (14h19); iPhone lê cópia em
  ios/p1fast-ios/Resources/Cockpit/BARRAS-…json). Re-renderizado: 1 cartão. Aba ENFILEIRADA 16:18 (ele no Terminal); escuta ligada.
- 07/11 16h4x RESPOSTA DO PAINEL p1fast-apice-certo-1613: C ALTERADA — ele marca à mão no editor com o rastro real por baixo; ponto TOTALMENTE
  LIVRE e PODE TER MAIS DE UM ÁPICE NA MESMA CURVA (gravado em perguntar-historico.jsonl).
- 07/11 16h5x EDITOR FEITO (DEV, nada no ar): web/editor-pista/apices.html (mapa no espaço da TV, geoParaCommandBox; rastro
  web/editor-pista/rastro-editor.js gerado por tools/gerar-rastro-editor-apices.mjs das 3 gravações de 31/10; clicar põe, arrastar move,
  Remover/Desfazer, zoom) + tools/servidor-editor-apices.py (porta 5198, POST /api/salvar-apices → casa: apices_gps lista + apice_gps = 1º,
  cópia em _design-reference/versions/BARRAS-BRASILIA-ANTES-APICES-<data>.json, log versions/editor-apices.log). Prova do servidor numa
  CÓPIA (scratchpad/prova-servidor): grava 2 ápices + cópia; recusa curva vazia, curva desconhecida, ponto fora de Brasília (4/4). Página
  sem janela: 8 cruzes, 8 curvas, 3 rastros. Servidor 5198 ligado com nohup. Aberto para ele.
- FALTA (depois que ele salvar): TV web e Apple TV desenharem TODAS as cruzes (apices_gps) e «N m do ápice» = o mais perto; gerar-trechos-brasilia
  levar apices_gps; copiar a casa para ios/p1fast-ios/Resources/Cockpit/; regerar bundle volta-sozinha e cerebro-tv.js; provas; publicar
  p1box + volta-sozinha + Apple TV; avisar que iPhone e notebook (página da ponte) atualizam quando ligados. Catraca nova para o editor/servidor.

## RETOMADA 1107-1650 (07/11, depois do /clear)
- Passe × conferido: HEAD d83867e4b; git com FICHA + apices.html (botão «Tudo») sem commit; servidor 5198 VIVO (pid 74942); editor-apices.log
  NÃO existe e nenhuma cópia BARRAS-BRASILIA-ANTES-APICES-* → ele ainda NÃO salvou. Território tvbox-apice-1107 é desta janela (ttys010).
  Segue do PRÓXIMO PASSO 2: consumidores com vários ápices enquanto ele marca.
- 07/11 17h0x VÁRIOS ÁPICES POR CURVA — consumidores prontos e provados em DEV (nada no ar; casa ainda sem apices_gps porque ele não salvou).
  Cópias antes: apice-20261107/copias-antes-varios-apices/ (7 arquivos). Mudou: trechos-volta.js (curva leva apices x,y + apicesGps; apice/apiceGps
  = 1º; qualquer ápice fora do traçado = sem trechos), cerebro-gps-tv.js medirApice = o MAIS PERTO de todos, mockup desenharTrechosMapa = uma cruz
  por ápice, entrada-cerebro.js mapa leva apices, Cerebro.swift MapaExtra.Curva.apices, TelaGeral.swift uma cruz por ápice,
  gerar-trechos-brasilia.mjs copia apices_gps quando a casa tiver. Catraca NOVA tests/node-smoke-varios-apices.mjs (npm run smoke:varios-apices e no
  smoke geral) 15/15; mutação com o cérebro antigo 14/15 (reprova). Triagem: 1 régua minha errada (achava que «o mais perto» seria sempre o
  original; na última curva o deslocado 30 m cai no caminho do carro, 0,6 m) → régua = o menor dos dois medidos sozinhos. gps-tv: trava do app
  procurava o texto antigo «if let a = c.apice» → régua atualizada para «for a in (c.apices»; com a TelaGeral antiga reprova (154/155).
  Provas: varios-apices 15/15, tv-apice 16/16, trechos-volta 26/26 (régua ganhou apices_gps), pista-unica APROVADO, gps-tv 155/155,
  volta-sozinha 124/124, arquitetura 62/62, tv-app 84/84 (nova: mapa leva todos os ápices), curvas-da-casa APROVADO, tv-visoes 119/119,
  freadas-mapa 47/47; xcodebuild tvOS simulador BUILD SUCCEEDED. Editor exercitado com mouse real no meu controle (sem salvar): pôr 8→9 cruzes
  (Salvar acende), arrastar 60 px, Remover, Desfazer até o estado salvo (Salvar apaga); casa intocada (0 cópias ANTES-APICES).
  FALTA: ele marcar e salvar → regerar + copiar casa para o iPhone + provas + publicar p1box, volta-sozinha, Apple TV. Escuta do salvamento ligada.
- 07/11 17h09 ELE SALVOU no editor: 8 curvas, 1 ápice cada (cópia _design-reference/versions/BARRAS-BRASILIA-ANTES-APICES-20261107-170958.json;
  log versions/editor-apices.log, ignorado pelo git). Só ápices mudaram (entrada/saída intactas). Quanto andou: CURVA 01 18,2 m · RETA OPOSTA 0,9 ·
  CURVA 2 12,3 · JUNÇÃO 73,9 · BRUXA 8,7 · PLACAR 45,1 · «S» 11,4 · VITÓRIA 25,9 (conta plana, scratch). Regerado: trechos-brasilia, apices-semente,
  curvas-da-casa (JS+Swift), cópia do iPhone (Resources/Cockpit/BARRAS…), bundle volta-sozinha, cerebro-tv.js. Triagem de 6 falhas = 6 réguas
  (controles que mexiam só no apice_gps; R4 «ápice fixo» → R4b «ápice só pelo editor» com controle; sim-gps.json saiu da DADO_MEDIDO por ordem da
  própria régua). Provas todas verdes (varios-apices 15/15, tv-apice 16/16, trechos-volta 26/26, pista-unica APROVADO, curvas-da-casa, gps-tv 155,
  volta-sozinha 124, arquitetura 62, tv-app 84, tv-visoes 119, freadas-mapa 47). Commit 50af62cbe. NADA PUBLICADO AINDA.
- PRÓXIMO 1: publicar como às 16h10 (PLANO-MIGRACAO-PRODUCAO.md linha «~16h10»): cópia do ar dpl_DWczdNmiwkAoQ3skfQ7qX7wDkHfE → montar-p1box-tv →
  vercel → conferir-p1box-no-ar → função volta-sozinha (cópia da v7 antes) → Apple TV reinstalar → anotar PLANO.
- PRÓXIMO 2 — PEDIDO NOVO 07/11 ~17h15 (ditado): o DESENHO CINZA da pista está fora do lugar em alguns pontos (RETA OPOSTA «bem fora», JUNÇÃO
  «bem ruim»); regra dele: o carro anda pelo lado de FORA antes da curva (curva p/ esquerda → lado direito; p/ direita → lado esquerdo); na CURVA 01
  o ápice marcado é o canto DIREITO da pista no sentido do carro; na BRUXA o ápice é o lado INTERNO = ESQUERDO. Pede PROPOSTA reajustando o cinza
  pelas passagens reais. Atenção: pista oficial é «NÃO SUAVIZAR» e a tela do iPhone tem a pista intocável → é PROPOSTA (camada ao lado no editor,
  oficial intocada) + painel perguntar para ele aprovar. Base: rastro das 3 gravações de 31/10 (web/editor-pista/rastro-editor.js), memória
  p1fast-pista-sem-bordas (carro ~9,5 m da linha central; sem bordas).

## RETOMADA 1107-1713 (07/11, depois do /clear)
- Passe × conferido: HEAD 3116662e4 (= passe), git limpo; ar p1box = dpl_DWczdNmiwkAoQ3skfQ7qX7wDkHfE (= passe). Segue do PRÓXIMO 1.
- 07/11 17h2x PRÓXIMO 1 FEITO E NO AR: p1box dpl_ptoimdwde72oNbwSymmDdNbDsk6b (100/100; 4 mudaram, todos em /tv/; cópia antes p1box-ar-20261107-antes-apices),
  função volta-sozinha v8 (GET 405; 3/3 = fonte; cópia antes volta-sozinha-v7-no-ar-antes-apices/), Apple TV reinstalada e aberta 17:18. PLANO anotado.
- PRÓXIMO: PRÓXIMO 2 (proposta do desenho cinza da pista).
- 07/11 17h4x PRÓXIMO 2 (desenho cinza) — MEDIDO E PROPOSTA PRONTA EM DEV, nada no ar, linha oficial intocada.
  Medição (desenho-pista-20261107/medir-lado.mjs → medicao-lado.txt/.json): carro×linha cinza (#track/POLILINHA) mediana 5,7 m, máx 16 m;
  2.180 de 5.300 m da volta com o carro a mais de 7 m; piores = JUNÇÃO 16,0 e RETA OPOSTA 15,1 (as duas que ele citou), PLACAR 13,6, «S» 13,4,
  BRUXA 12,4. Lados conferem com o ditado (CURVA 01 = DIREITA, BRUXA = ESQUERDA). Linha cinza tem 5.299 m (oficial 5.476).
  Largura oficial da pista NÃO achada na web (só kartódromo 10 m) → proposta em 4 larguras (10/12/14/16).
  Gerador tools/gerar-proposta-desenho-pista.mjs → web/editor-pista/proposta-desenho.js (regra dele: entrada/saída na borda de fora, ápice
  marcado = borda de dentro; entre pontos-chave o afastamento varia em linha reta; recusa carro fora do asfalto, laço, buraco > 60 m).
  W=12: proposta 5.377 m, anda típico 5,7 m, máx 20,8 m (RETA OPOSTA 20,5 · JUNÇÃO 18,9 · BRUXA 17,7 · S 17,0 · PLACAR 15,8 · VITÓRIA 12,8 ·
  CURVA 01 11,2 · CURVA 2 8,3). Tela web/editor-pista/desenho.html (servidor 5198; fotos scratchpad dfa04a31…/desenho-*.png; 0 erro de console).
  Catraca tests/node-smoke-proposta-desenho.mjs (npm run smoke:proposta-desenho e no smoke geral) 45/45; controles reprovam (proposta
  deslocada 12 m; linha de hoje = carro a 16 m); arquivo estragado 27/45; gerador com regra do ápice invertida RECUSA sozinho.
  Quem usa a linha cinza (se ele adotar): mockup #track (TV web), pista-cb-polyline.js (gerada do #track por tools/gerar-polilinha-cb.mjs) →
  cerebro-tv-blocos-gps.js (posição na pista), entrada-cerebro.js (Apple TV desenha «pontos: POLILINHA»), pagina-volta.html (desenho),
  bundle volta-sozinha e cerebro-tv.js. NÃO tocam: cockpit do iPhone/notebook (pista-oficial-brasilia.js, «NÃO SUAVIZAR», intocável).
- PRÓXIMO: painel perguntar (slug p1fast-desenho-pista-HHMM; PAINEL-SEM-REVISOR existe → abre direto): P1 adotar a proposta (A em todas as telas
  da TV com cópia da linha antiga / B só nos trechos ruins / C ajusta à mão no editor / D manter) + P2 largura (10/12/14/16, recomendar 12);
  abrir com abrir-sem-foco.sh + monitorar.sh; abrir também desenho.html no Chrome dele (chrome-dev.sh abrir http://127.0.0.1:5198/web/editor-pista/desenho.html).

## RETOMADA 1107-1726b (07/11, depois do /clear)
- Passe × conferido: HEAD 39f4d6a06 (= passe), git limpo, servidor 5198 responde 200. Segue do PRÓXIMO: painel da decisão do desenho cinza + abrir desenho.html.
- 07/11 17h3x painel p1fast-desenho-pista-1727 montado (P1 adotar A/B/C/D, rec. A; P2 largura 10/12/14/16, rec. 12), renderizado sem janela (2 cartões = 2
  perguntas); abridor segurou painel e desenho.html até ele ir ao Chrome (ele estava no Terminal); escuta ligada. Nada no ar mudou.
- 07/11 17h4x RESPOSTA do painel p1fast-desenho-pista-1727: 1 = A (adotar em todas as telas da TV, cópia da antiga), 2 = 12 m. Levantamento de quem usa
  o #track feito (mockup #track + CURVES do simulador em fração; posicao usa ASFALTO_MEIA_U=11 u ≈ 35 m desenhados, não 12 m — ponto a decidir).
  PEDIDO NOVO ~17h45 (antes da troca): «coloca na proposta de pista os dois lados da pista para a gente ver considerando 12 metros» → desenho.html
  ganhou as 2 bordas (linhas brancas, ±meia largura na perpendicular; muda com o botão da largura; camada própria). Conferido no meu controle:
  2 linhas, largura 12,00 m em todos os 1.060 pontos; caminho do carro 1.059/1.059 pontos dentro das bordas (maior 6,02 m do meio; scratchpad dentro.mjs);
  foto Junção ok; smoke:proposta-desenho 45/45. Cópia antes: desenho-pista-20261107/desenho.html.bak-antes-bordas. TROCA NAS TVs PARADA até ele olhar.
- 07/11 17h5x PEDIDO (ditado): «na tela [...] do desenho [...] não me permitiu finalizar lá [...] foi respondido lá e foi ajustado» → desenho.html virou
  editor: arrastar linha do meio ou borda (vizinhança acompanha em cosseno, alcance 15–200 m, padrão 50), Desfazer, Voltar à proposta, observação,
  «Finalizar e salvar» → POST /api/salvar-desenho (tools/servidor-editor-apices.py, servidor 5198 religado) grava web/editor-pista/desenho-aprovado.json
  (cópia da anterior em _design-reference/versions/DESENHO-APROVADO-ANTES-*.json; log versions/editor-desenho.log, ignorado pelo git); reabre com a versão dele.
  NÃO toca a linha oficial. Provado em bancada própria (cópia em scratchpad, porta 5207, apagada): arrasto 9,43 = 9,43, 19 pontos mexidos, longe 0;
  finalizar gravou; reabrir mostrou a versão; 2ª gravação guardou cópia; voltar/desfazer ok; arrastar fora da pista move só o mapa. Contador: «Voltar» passou
  a contar ajuste. smoke:proposta-desenho 51/51 (6 novas: servidor aceita/recusa 3 controles, tela); mutação sem trava de salto 50/51.
  Cópias antes: desenho-pista-20261107/desenho.html.bak-antes-finalizar e servidor-editor-apices.py.bak-antes-desenho. Escuta do «Finalizar» ligada.
  DEPOIS QUE ELE FINALIZAR: levar desenho-aprovado.json para o #track da TV (pontos → path), regerar pista-cb-polyline, bundle volta-sozinha, cerebro-tv.js,
  provas (proposta-desenho tem a regra «oficial intocada» → mudar para «oficial = desenho aprovado»), publicar como às 17h20; decidir ASFALTO_MEIA_U (35 m × 12 m).
- 07/11 ~17h55 PEDIDO NOVO (via janela imac-21 «P1FAST - notebook», palavras dele: «sim. faça o vídeo aparecer»): VÍDEO da câmera do carro no APP DA
  APPLE TV (ios/p1fast-tv, TelaGeral.swift:277 CaixaVideo com «VÍDEO AINDA NÃO CHEGA NO APP DA APPLE TV»). Fatos da imac-21: notebook transmite
  (servidor de vídeo v4; p1fast-ponte-notebook/recebidos/20261107-1741*.txt); TV do navegador recebe às 17:50 (<video> 1280x720); caminho web =
  web/command-box/video-tv.js → POST /api/room do p1box {papel:'tv'} → sala Daily do dia (api/video/room.js, EVENT_ID p1-teste-aparelhos), só assiste,
  renova a cada 30 min. Achado meu (não verificado ainda): tvOS não tem WebKit; o daily-client-ios está em ios/p1fast-core/Package.resolved — CONFERIR
  se o pacote declara tvOS (Package.swift platforms); se não, caminho alternativo (HLS/AVPlayer, ou outro player WebRTC que rode no tvOS). Escuta do
  «Finalizar» do desenho segue ligada (arquivo web/editor-pista/desenho-aprovado.json). Avisar o Flávio NA MINHA janela quando o vídeo estiver no app.
- 07/11 17h48 PONTO DE PARADA 1107-1748 (passe ~/.claude/retomadas/20261107-1748-tvbox.md): esperando ele finalizar o desenho; vídeo na Apple TV não iniciado.
- 07/11 17h5x mockup e TelaGeral.swift LIBERADOS para imac-d6 (pedido Força G/velocidades); combinar antes de mexer no #track e na CaixaVideo.

## RETOMADA 1107-1748 (07/11, depois do /clear)
- Passe × conferido: HEAD 9fae5224f (= passe), desenho-aprovado.json NÃO existe (ele não finalizou), servidor 5198 no ar. Escuta religada.
  Sigo no vídeo do app da Apple TV enquanto ele não finaliza.

## RETOMADA 1107-1755 (07/11, janela «TVBOX - pedido Força G e velocidades», sessão tvbox-velocidades-1107)
- Passe × conferido: árvore limpa; o auto-save fa39fdd6e (17:55) já gravou o hunk do #track (mockup 2 linhas) e cerebro-tv.js da outra janela.
  Território tvbox-velocidades-1107 vivo (mockup, TelaGeral.swift, cerebro-tv-blocos-gps.js). Nenhuma linha minha escrita antes. Sigo do passo 1.
- 07/11 17h5x–18h1x LINHA DO DESENHO ADOTADA NO PROJETO (DEV; nada publicado): ele finalizou 17:50:57 e de novo 17:59:50 (12 m, 0 ajuste, pontos iguais).
  imac-d6 (dona do mockup) rodou tools/aplicar-desenho-aprovado.mjs: #track = 1059 pontos M/L/Z (cópia desenho-pista-20261107/mockup...bak-antes-desenho-aprovado).
  Gerador gerar-polilinha-cb.mjs e catraca tv-tempo-nuvem-posicao aprendem «L» (controle: linha antiga gera polilinha idêntica). Regerados: pista-cb-polyline (1060),
  bundle volta-sozinha, cerebro-tv.js (provar-cerebro 84/84). Catraca proposta-desenho: «oficial intocada» → «oficial = desenho aprovado» 54/54 (controle: linha anterior reprova).
  GROSSURA DO TRAÇO NÃO MUDOU (22 u = 34,8 m desenhados; 12 m = 7,6 u; PXM 0,6331 u/m) → decisão visual dele (painel) + ASFALTO_MEIA_U junto (ver regra 07/11 01h06: posição na largura DESENHADA).
  Bateria separada (107 provas): schema-parity já reprovava antes (base 9fae5224f); 4 reprovam por causa da linha: volta-sozinha (ideal 31/10 154,705 → 154,914),
  gps-tv (1 controle Bruxa +0,112 → 0,106), trechos-volta (controle 159,485 → 159,491), tv-tempo-nuvem-posicao (controle «bolinha usa a largura |frac|>0,5»).
  TRIAGEM volta-sozinha = RÉGUA VELHA: numeros.json é saída do próprio cérebro na linha antiga (regra da análise). Régua independente (portões GPS, 3 gravações,
  analise-linha-nova/medir-portoes.mjs): |erro médio| somado 0,538 s (antiga) → 0,368 s (nova); CURVA 2 saída pior 0,438 → 0,036 s. Roteiro da análise rodado
  numa cópia: analise-linha-nova/numeros-linha-nova.json (ideal 154,914, ganho 2,427). PRÓXIMO: levar para a fixture (cópia antes = numeros-fixture-antes.json),
  triar os 3 controles restantes, bateria verde, commit, publicar a TV web/app; painel da grossura; depois o vídeo na Apple TV (Daily 0.41 só tem iOS — conferido).

## RETOMADA 1107-1801 (07/11, janela «TVBOX - desenho da pista e vídeo na Apple TV», ttys010)
- Passe × conferido: HEAD 27f1b057c (= passe); fixture numeros.json = numeros-fixture-antes.json (md5 3860…); numeros-linha-nova.json existe.
  Árvore com alterações da janela «TVBOX - pedido Força G e velocidades» (território tvbox-velocidades-1107: cerebro-tv-blocos-gps.js, entrada-cerebro.js,
  cerebro-pagina-volta.js e 2 novos) — não são minhas, não entram no meu commit. Sigo do passo 1 (régua da volta-sozinha).
- 07/11 18h0x (tvbox-velocidades-1107) CÓDIGO ESCRITO, NÃO PROVADO, NÃO COMMITADO: migration 0059_regulagem_vigente_publica.sql (função
  regulagem_vigente(p_carro) security definer, só id/nome/desde; NÃO aplicada na nuvem — hoje rpc dá 404, a porta trata como «do carro»);
  web/command-box/cerebro/velocidades-extremas.js (casa da conta; usa faixaKmh, agora exportada de cerebro-pagina-volta.js — bundle
  volta-sozinha só mudou o carimbo, já no commit 27f1b057c da f5); web/cockpit/historico-velocidades.js (porta GET); blocos → quadro.velocidades;
  mockup (anéis sem texto, .tv-forca-num, qcVelocidades no lugar da .qc-ref, lerHistoricoVel); entrada-cerebro.js lerHistorico separado
  (lerPlano intocado); Cerebro.swift (Velocidades + chama lerHistorico); TelaGeral.swift (NumerosForcaG bloco 315,64,251,46; quadranteVelocidades).
  cerebro-tv.js regerado (impressão 2d5ec1b07ca310b4). Cópias antes: scratchpad 84b8e7c8…/ (mockup, TelaGeral, Cerebro, cerebro-pagina-volta).
  A f5 já trocou a régua 3b (anéis) de node-smoke-tv-tempo-nuvem-posicao.mjs.
- 07/11 18h05 PONTO DE PARADA 1107-1805 (passe ~/.claude/retomadas/20261107-1805-tvbox.md): seguir do smoke:tv-app.

## RETOMADA 1107-1805 (07/11, janela «TVBOX - pedido Força G e velocidades», sessão tvbox-velocidades-1107)
- Passe × conferido: arquivos do passe todos presentes e não commitados (git status); território tvbox-velocidades-1107 vivo no ttys004.
  Os 4 tests/node-smoke-* e a fixture volta-sozinha modificados são da f5 — não entram no meu commit. Sigo do passo 1 (smoke:tv-app).
- 07/11 18h1x LINHA DO DESENHO NO AR (detalhe em PLANO-MIGRACAO-PRODUCAO): réguas triadas (volta-sozinha numeros.json regerado; gps-tv Bruxa +0,106; trechos-volta 159,491;
  nuvem |frac|>0,3 porque a linha nova passa mais perto do carro — maior |frac| 0,44), bateria 106/107 (só schema-parity, antigo). Ajuste dos anéis (pedido imac-d6) aplicado.
  Publicado da cópia limpa do git: p1box dpl_GEjh8emYS7Jf2xpknmjbyNHfrx4f, volta-sozinha v9, Apple TV 18:14. Trabalho sem gravar da imac-d6 NÃO subiu.
  PRÓXIMO: painel da GROSSURA do traço (34,8 m desenhados × 12 m reais) e o vídeo no app da Apple TV.
- 07/11 18h2x PAINEL DA GROSSURA montado: .claude-perguntas/pendentes/p1fast-grossura-pista-1815.html (2 perguntas: bolinha 12 m reais [rec. A] × traço
  do mapa [rec. manter]; renderizado headless: 2 cartões, 5 opções). Revisor independente LANÇADO 18h2x (só leitura) — esperar terminar, corrigir, abrir
  com abrir-sem-foco.sh pelo caminho por extenso e ligar monitorar.sh p1fast-grossura-pista-1815. NÃO ABERTO AINDA.
- 07/11 18h2x VÍDEO NA APPLE TV — pesquisa (fontes na web, conferidas hoje): (a) Daily HLS: só grava no S3 da AWS do cliente (Daily não hospeda),
  atraso 12–20 s (docs.daily.co/guides/products/live-streaming-recording/hls); preço HLS US$ 0,03/min codificado, RTMP US$ 0,015/min (daily.co/pricing/video-sdk).
  (b) Cloudflare Stream: entrada RTMP grátis, entrega US$ 1 por 1.000 min, gravação US$ 5/mês por 1.000 min; toca HLS no AVPlayer do tvOS.
  Caminho candidato: sala Daily do notebook → RTMP do Daily (US$ 0,015/min) → Cloudflare Stream → HLS no AVPlayer do app (atraso ~10–20 s, não medido).
  (c) LiveKit Swift SDK declara tvOS (17+, conferir Package.swift) mas exigiria trocar o transmissor do notebook. PRÓXIMO: painel do fornecedor/custo.
- 07/11 18h18 PONTO DE PARADA 1107-1818 (passe ~/.claude/retomadas/20261107-1818-tvbox.md): linha no ar; painel da grossura montado, não aberto (revisor a relançar).
- 07/11 18h3x (tvbox-velocidades-1107) PROVADO EM CÓDIGO, NADA NO AR: smoke:tv-app 84/84; catraca nova tests/node-smoke-tv-velocidades.mjs 36/36
  (no package.json: smoke:tv-velocidades e dentro do smoke); vizinhas verdes (arquitetura, quadro, blocos, tempo-nuvem 81/81, volta-sozinha 124/124...).
  Foto replay 31/10 (scratchpad 42585f42…/depois3.png): anéis sem texto; 2:23,0 · +0,24 · 82 grandes no canto do vídeo; quadrante refeito em colunas
  (1ª versão cortava «TO…»). xcodebuild tvOS: BUILD SUCCEEDED. Commits: auto-save + o do quadrante em colunas.
  0059 NÃO aplicada: o filtro automático do Claude Code barrou `supabase db query --linked -f` («Production Deploy»); rpc segue 404 → a TV mostra
  «Todas · do carro». Vínculo local: copiei project-ref/pooler-url da pasta «P1 Fast» para supabase/.temp (ignorado no git).
  FALTA: aplicar 0059 (ele autoriza o comando no filtro ou roda com `!`), publicar p1box + Apple TV a partir do HEAD, abrir no Chrome dele, liberar território.
  TelaGeral.swift liberado para imac-5e (barra de freada no MapaGeral).
- 07/11 18h2x PONTO DE PARADA 1107-1820 (passe ~/.claude/retomadas/20261107-1820-tvbox.md): seguir da 0059 + publicação.
- 07/11 RETOMADA 1107-1818: passe conferido — revisor já tinha terminado (todos os números conferem); aplicadas as 4 correções dele no painel p1fast-grossura-pista-1815 (porque/histórico de 01h06 = largura DESENHADA na época; zebra de 30 no app só na visão geral; 1-A quebra 2 provas e revê ESCAPE_MEIA_U 15). JSON válido; cópia de antes no scratchpad da sessão (painel-antes-revisor.html). Painel entregue ao abridor (entra como aba quando ele for ao Chrome); escuta ligada.

## RETOMADA 1107-1820 (07/11, janela «TVBOX - pedido Força G e velocidades»)
- Passe × conferido: HEAD 4d795a02b (= passe); ar p1box = dpl_GEjh8 (= passe); f5 sem publicação em andamento (mensagem). Ordem dele 17:02/17:54 «P1 é direto» conferida no histórico.
- 0059: filtro barrou de novo. TV p1box: prévia dpl_CSAPx5VSx2ay5LtaCAq5nu99ur3M 102/102, promoção barrada pelo filtro. Apple TV: instalada e aberta do 4d795a02b. Detalhe no PLANO.
- FALTA (dele, com `!`): promover a prévia e aplicar a 0059 + linha em schema_migrations.
- 07/11 ~18h5x ele rodou as 2 linhas com `!`: TV p1box no ar dpl_DuTodC4hFAfcjUKGkfGnPJNUnru8 (102/102), 0059 aplicada e registrada; porta da TV acha a regulagem (5 voltas, 4 gravações). Obra das velocidades ENCERRADA.

## RETOMADA/PARADA 1107-1854 (07/11, janela «TVBOX - delta do trecho, freada e bordas»)
- Pedido novo ~18h5x (delta do trecho × melhor de todos os tempos na regulagem; barra de freada fixa, números grandes, de baixo para cima, melhor em verde, vermelho afinando = trail braking; bordas cortadas na Apple TV). Nada alterado. Passe ~/.claude/retomadas/20261107-1854-tvbox.md.
- 07/11 ~18h5x BOLINHA 12 m NO AR: ele respondeu «pode fazer agora» (sem salvar o painel) → apliquei a recomendação (1-A, 2-A). Medida na volta de teste (voltas 2-3): 311 leituras, 44 além da borda real (6 m) → bolinha encosta na borda; maior afastamento 4,80 u ≈ 7,6 m. Publicado: p1box dpl_5JLdNZVMsYVDyhmgMUZ7beMQrsUU, Apple TV 18:58 (detalhe no PLANO-MIGRACAO-PRODUCAO). Pendência p1fast-tvbox-grossura-pista-resposta concluída. FALTA: painel do vídeo na Apple TV (fornecedor/custo).

## RETOMADA 1107-1854 — andamento (07/11 ~19h3x, janela «TVBOX - delta do trecho, freada e bordas»)
- FEITO, NÃO GRAVADO EM COMMIT: delta do trecho. Casa nova web/command-box/cerebro/delta-trecho-historico.js (última curva FECHADA × menor tempo válido dela: nuvem pela regra resumoDoDia, casada por NOME, sem a própria volta ±MESMA_VOLTA_MS; + sessão por trechoVale sem a própria volta); historico-velocidades.js lê trechosNomes e devolve `pacotes`; cerebro-tv-blocos-gps.js põe quadro.deltaTrecho; Cerebro.swift struct Curvas.DeltaTrecho; NumerosForcaG e desenharForcaNum (mockup) mostram SÓ o Δ + «Δ <curva>» + base. Catraca nova tests/node-smoke-tv-delta-trecho.mjs 34/34 (manhã real 31/10: 330 deltas, |Δ| máx 0,84 s, 7 curvas). Pacote cerebro-tv.js regerado (impressão 55b1ea1a42d454c2). Cópias de antes: _versoes/antes-delta-trecho-20261107/.
- FALTA: package.json (smoke:tv-delta-trecho + entrar no smoke), smoke:tv-app/provar-cerebro, barra de freada (fixa/menor, números grandes, de baixo p/ cima, melhor verde, vermelho com largura ∝ G), overscan (TelaVisoes = imac-54), xcodebuild, Apple TV, p1box.
- ATENÇÃO build: HEAD 615388e21 (imac-54) usa TelaPista mas o .xcodeproj não lista TelaPista.swift → xcodebuild falha «cannot find TelaPista» até rodar `xcodegen --spec project.yml` (em cópia limpa em scratchpad, nunca no projeto dela sem combinar).

## RETOMADA 1107-1905 (07/11 ~19h1x, janela «TVBOX - delta do trecho, freada e bordas», ttys004)
- Passe × conferido: HEAD 615388e21 (= passe); git status = os 7 arquivos do item 1 + 2 novos, nada commitado; território tvbox-delta-freada-1107 vivo nesta janela. Sigo do passo 1 (package.json + bateria).
- 07/11 19h1x (RETOMADA 1107-1905) FEITO EM CÓDIGO, NÃO COMMITADO: package.json (smoke:tv-delta-trecho + no smoke, cópia antes em _versoes/antes-delta-trecho-20261107/package.json);
  BARRA: TelaGeral.swift — largura FIXA 26 (base 1280; saiu o 3× asfalto), eixo de BAIXO PARA CIMA, fundo da faixa da melhor em CorG.melhor 0,30, vermelho com
  LARGURA = min(1, −G/1,2) centrado (larguraDaForca), números saíram da barra para NumerosFreadaView (22/16/7/9) no canto de cima à esquerda do mapa (vazio
  visto na foto scratchpad b8840b68…/antes-p.png). BORDAS: TelaVisoes.swift TelaRaiz com margemLado 4,6% de cada lado (= TelaInicio 88 px), fundo até a borda.
  Território TelaVisoes/TelaInicio estava LIVRE (reserva da pista 3D já solta) → reservado. Cópias antes: _versoes/antes-barra-fixa-20261107/ (TelaGeral, TelaVisoes, catraca).
  Catraca tv-barra-freada 23 → 34 (trail braking em dado real: largura lida do gCheio do Swift, controle com largura antiga = 0 afinam; 6 regras do desenho +
  CONTROLE com a tela de antes reprovando as 6). Vizinhas verdes: delta 34, velocidades 36, visoes 119, arquitetura 64, blocos 28, quadro 36, tempo-nuvem 84, tv-app 84.
  xcodebuild (cópia limpa scratchpad b8840b68…/limpo + xcodegen; simulador próprio F04A1F9D): BUILD SUCCEEDED.
- 07/11 19h16 estado ao fechar a vez: o auto-save fbfca7247 (19h09) gravou o trabalho do delta; NÃO COMMITADO ainda: TelaGeral.swift (barra), TelaVisoes.swift (margem), catraca da barra.
  Bateria `npm run smoke` = rc 1 parada no schema-parity (4 falhas ANTIGAS, triadas: tabelas GRDB × PG, nada meu toca banco) → rodando cada prova da corrente em separado
  (placar em scratchpad b8840b68…/placar.txt; «0 cmd» = passou). Fotos do app novo no simulador F04A1F9D saindo em scratchpad b8840b68…/depois1-p.png e depois2-p.png.
  PRÓXIMO: ver placar (só schema-parity pode falhar) → ver fotos (barra fixa, de baixo p/ cima, verde, vermelho afinando, números grandes sem cobrir a pista, margens) →
  commit só dos meus 3 arquivos → Apple TV (instalar-na-appletv.sh de cópia limpa do HEAD + xcodegen) → p1box (tools/montar-p1box-tv.mjs; cópia do ar antes; o mockup do
  delta mudou; «P1 é direto», promote barrado pelo filtro → linha com `!` para ele) → PLANO-MIGRACAO-PRODUCAO → liberar território.
- 07/11 19h16 PONTO DE PARADA 1107-1916 (passe ~/.claude/retomadas/20261107-1916-tvbox.md): seguir das fotos + placar.

## RETOMADA 1107-1916 (07/11 ~19h2x, janela «TVBOX - delta do trecho, freada e bordas», ttys004)
- Passe × conferido: HEAD fbfca7247 (= passe); git status = TelaGeral, TelaVisoes, catraca da barra, FICHA + 2 cópias _versoes; território tvbox-delta-freada-1107 vivo.
- Placar (scratchpad b8840b68…/placar.txt): 109 passaram, 1 falhou = node-smoke-schema-parity (antigo, triado). Corrente = 110 linhas.
- Foto depois1-p.png (simulador F04A1F9D) × antes-p.png: barra estreita fixa, fundo verde da melhor, vermelho afinando (trail braking) de baixo para cima até o ápice,
  números grandes 211/99/158 no canto de cima à esquerda do mapa SEM cobrir a pista, margem lateral visível dos dois lados. Nenhum ajuste necessário.
- 07/11 ~19h4x: commit 4e0cfe956 (barra + margem + catraca). Apple TV instalada do HEAD (abrir falhou: TV em repouso). p1box: prévia dpl_GER3GtHpSU7hf7jBTgcN2Qpp121K 104/104; promoção barrada pelo filtro → linha `!` para ele. Cópia do ar de antes: .claude-exec/p1box-ar-20261107-antes-barra. Detalhe no PLANO.
- 07/11 ~19h5x p1box NO AR dpl_8r66haJUfhag8QLXFQhV9tCBf61P (104/104 = pacote). Obra «delta do trecho, freada e bordas» ENCERRADA.
- 07/11 ~19h2x QUEIXA DELE: «A imagem continua não aparecendo no vídeo do tv box». Causa conferida: o app da Apple TV NÃO tem receptor de vídeo
  (HEAD TelaGeral.swift:287 «VÍDEO AINDA NÃO CHEGA NO APP DA APPLE TV»); a TV do navegador recebe pela sala Daily (WebRTC), mas a Daily não tem kit
  de tvOS (0.41 só iOS, conferido 18h). Fornecedores conferidos AGORA na fonte: LiveKit Swift SDK declara .tvOS(.v17) (Package.swift main; Apple TV
  está em 26.6.1); LiveKit Cloud grátis «Build» = 5.000 min WebRTC, 50 GB, 100 conexões, 60 min de importação (ingress) — pago «Ship» a partir de
  US$ 50/mês (livekit.com/pricing). Cloudflare Stream: entrada e codificação grátis, entrega US$ 1 por 1.000 min, guarda US$ 5/mês por 1.000 min
  (developers.cloudflare.com/stream/pricing). Daily RTMP US$ 0,015/min, HLS US$ 0,03/min (18h2x).
  PRÓXIMO: painel (perguntar) com 3 caminhos: (A) Daily → RTMP → Cloudflare Stream → HLS no AVPlayer: notebook intocado, atraso ~10–20 s (NÃO
  medido; vídeo atrasado em relação aos números), ~US$ 1/h estimativa; (B) notebook transmite também para LiveKit → app com LiveKit Swift: tempo
  real (<1 s, NÃO medido), grátis até 5.000 min/mês, mexe no transmissor do notebook (risco no carro); (C) Daily RTMP → LiveKit ingress (60 min grátis
  só — estoura). Recomendação a pesar: B se o notebook aguenta 2 envios; senão A. Depois do «sim» dele: implementar, provar no simulador, instalar.
- 07/11 20h22 PONTO DE PARADA 1107-2022 (passe ~/.claude/retomadas/20261107-2022-tvbox.md): bolinha 12 m no ar; vídeo na Apple TV = causa achada, painel do fornecedor a montar.
- RETOMADA 1107-2022 (07/11, janela nova): passe diz «painel do vídeo a montar, nenhum aberto» × conferido: HEAD a18e78e5c, nota 19h2x na linha 1996, sem painel aberto; sigo do PRÓXIMO PASSO 1 (conferir notebook antes de recomendar B).
- 07/11 ~20h3x PAINEL p1fast-video-appletv-2025 montado (A Daily→Cloudflare recomendado / B notebook manda 2º vídeo à LiveKit / C trocar Daily por LiveKit).
  Revisor independente: tudo confere; achou que o repasse RTMP da Daily é SÓ plano pago (mesma trava do replay parado desde 02/11 — conta fam-racing sem
  login/chave conhecidos); Cloudflare tem mínimo US$ 5/mês e grava toda transmissão; LiveKit conta minutos por aparelho (B ~41 h/mês, C ~27 h/mês, estimativa).
  Painel corrigido, renderizado (1 cartão, 3 opções), entregue ao abridor (entra como aba quando ele for ao Chrome), escuta ligada.
- 08/11 01h34 RESPOSTA DO PAINEL p1fast-video-appletv-2025 = B (trocou a recomendação A): notebook manda 2º vídeo à LiveKit, Apple TV assiste ao vivo.
  Conferido: fam-racing (backend da Daily) está no MESMO time do Vercel mas o último deploy é de 26/04 (código de outro repositório) → NÃO mexer nele.
  Desenho: a chave da LiveKit nasce na PONTE do p1box (web/teste-aparelhos/api/room.js, já entra no pacote pelo montador), papel 'livekit' + quem 'carro'|'tv';
  sala p1-tvbox-AAAAMMDD (Brasília); JWT HS256 sem biblioteca; identidade com sufixo aleatório; CORS só p/ localhost:8765 (notebook manda text/plain).
  FEITO 01h4x: ponte escrita (backup _versoes/ponte-room-antes-livekit-20261108.js), assinatura conferida (HMAC confere). SEM catraca ainda.
  Conta LiveKit: lk 2.19.3 instalado (brew); `lk cloud auth` vivo (PID 84191, script -q) esperando ELE aprovar em
  https://cloud.livekit.io/cli/confirm-auth?t=22e8c6fa-99c0-43da-8e14-ca7ffa297616 (aba aberta no Chrome dele 01h4x, aviso com som). Depois: `lk project list`
  e as 3 variáveis LIVEKIT_URL/API_KEY/API_SECRET no projeto p1box do Vercel.
  Biblioteca do notebook escolhida: livekit-client@2.22.4 UMD (global LivekitClient), sha384-5qI/UmLG0CvuWCt6vqjMW1oRwzXu+MNhbw4x6yo9NARdlqi94LwQfq9wvDTIcfrD.
  FALTA: (1) catraca da ponte em tests/node-smoke-tv-video.mjs (carro publica / tv só assiste / sem chave 503 / quem inválido 400 / CORS só localhost:8765);
  (2) notebook web/teste-aparelhos/index.html: espelho LiveKit ISOLADO (erro nunca toca a Daily), mesma trilha da câmera (persistentTrack clonado) com teto
  1 Mbps/24 q/720p, sem simulcast, religa sozinho, renova sala do dia; atualizar notebook pela ponte 192.168.31.180:8080;
  (3) app Apple TV: pacote LiveKit Swift (project.yml, tvOS 17) + CaixaVideo com VideoView, pede {papel:'livekit',quem:'tv'} em https://p1box.vercel.app/api/room;
  (4) publicar p1box (montador de cópia limpa, conferir 10x/10x), instalar Apple TV com pasta própria; avisar ele nesta janela.
- 08/11 01h4x PONTO DE PARADA 1108-0141 (passe ~/.claude/retomadas/20261108-0141-tvbox.md): ponte LiveKit gravada (53e1c2270), aprovação da conta LiveKit pendente dele.

## RETOMADA 1108-0141 (08/11 01h43, janela «TVBOX - vídeo na Apple TV (LiveKit)», ttys010)
- Passe × conferido: HEAD a8eab48ce (ficha) sobre 53e1c2270 (ponte) = passe; `lk cloud auth` PID 84191 VIVO (início 01:39:14), `lk project list` = nenhum projeto → aprovação dele ainda pendente.
  Território tvbox-video-livekit vivo nesta janela (ttys010). Sigo pelos itens 3–5 (catraca, notebook, app) enquanto a conta não chega.
- 08/11 01h4x–01h5x FEITO E PROVADO (commit abaixo): catraca da ponte LiveKit (seção 4b de tests/node-smoke-tv-video.mjs: 77/0; ponte antiga reprova 15 das 17);
  espelho LiveKit no notebook (web/teste-aparelhos/index.html, trecho «ESPELHO PARA A APPLE TV», fora do trecho da Daily; placa APPLE TV) + catraca nova
  tests/node-smoke-espelho-livekit.mjs 35/0 (página de antes reprova 4; 4 mutações acusadas) no package.json; cérebro do app ganhou P1TV.video/esperaVideo
  (casa video-tv.js), pacote d87cfcc4829836a8, provar-cerebro 84/84. Cópias de antes: _versoes/antes-video-appletv-20261108/ e notebook-index-antes-livekit-20261108.html.
  Kit escolhido p/ Apple TV: LiveKit Swift 2.18.0 exato (16/10, tvOS 17; 2.19.0 tem 12 dias), API conferida no clone em scratchpad 190b3547…/lkswift.
  FALTA: Cerebro.swift (EstadoVideo + video()/esperaVideo()), VideoAoVivo.swift (pede {papel:'livekit',quem:'tv'}, conecta, acha trilha de «carro-*», conta quadros
  por VideoRenderer, religa, 503 = 5 min, troca de dia), CaixaVideo com SwiftUIVideoView .fit e selo, project.yml (pacote LiveKit) + xcodegen em cópia limpa,
  xcodebuild; conta LiveKit (lk auth PID 84191 ainda esperando ele às 01h51); chaves no Vercel p1box; publicar p1box; notebook pela ponte; Apple TV.
- 08/11 01h51 PONTO DE PARADA 1108-0150 (passe ~/.claude/retomadas/20261108-0150-tvbox.md): notebook + catracas em d8f620afb; falta o lado Swift e a conta LiveKit.

## RETOMADA 1108-0150 (08/11 01h52, janela «TVBOX - vídeo na Apple TV (LiveKit)», ttys010)
- Passe × conferido: HEAD f86206218 (ficha) sobre d8f620afb (notebook+catracas) = passe; `lk cloud auth` PID 84191 VIVO, `lk project list` = nenhum projeto (aprovação dele pendente).
  Território tvbox-video-livekit vivo (ttys010). Sigo pelos itens 2–5 (Swift do app) enquanto a conta não chega.
- 08/11 ~01h55–02h1x: conta LiveKit LIGADA — 1º link venceu («session expired» 01h54); link novo, ele já logado, eu cliquei «Allow access» no Chrome dele
  (pedido dele «vá lá e opere»). `lk project list` = p1-fast (p_4s0twx9rb3b, wss://p1-fast-hnmlkz1x.livekit.cloud); chave e segredo em ~/.livekit/cli-config.yaml (nunca imprimir).
  Lado Swift ESCRITO: Cerebro.swift (EstadoVideo, video(), esperaVideo()), ModeloTV.swift (video, leitorVideo, esperaVideo; SAIU a visão Pista 3D a pedido da
  janela «P1FAST - pista 3D», painel p1fast-pista-acabamento-0145), VideoAoVivo.swift (novo), CaixaVideo em TelaGeral.swift, P1FastTVApp.swift (scenePhase),
  project.yml (LiveKit exactVersion 2.18.0). Commits e82ed4170 (caixa) e 1762d450e (resto). TelaGeral/TelaVisoes/TelaPista/TelaInicio LIBERADOS à imac-54 (pista 3D);
  combinado: um instala por vez na Apple TV, avisando antes, quem instala por último parte do HEAD com as duas obras.
  EM CURSO: xcodebuild da cópia limpa (git archive 1762d450e) no scratchpad 8b4c69b5…/limpo, simulador F04A1F9D, log em scratchpad 8b4c69b5…/build.log.
  p1box no Vercel: NENHUMA variável ainda (`vercel env ls` vazio). FALTA: ver build → corrigir → foto no simulador; `vercel env add` LIVEKIT_URL/API_KEY/API_SECRET
  (production, valor por stdin a partir do cli-config.yaml) → montar p1box de cópia limpa → prévia → promoção (filtro barra → linha `!` para ele) → notebook pela
  ponte 192.168.31.180:8080 → avisar imac-54 e instalar na Apple TV.

## RETOMADA 1108-0200 (08/11 02:01)
- Passe dizia: build em curso. Conferido agora: build.log da cópia limpa 1762d450e = BUILD SUCCEEDED, nenhum "error:".
- Território: a pedido da imac-54 (pista 3D), a reserva saiu da pasta ios/p1fast-tv inteira e ficou só com os meus arquivos (11 caminhos); TelaGeral/TelaVisoes/TelaPista/TelaInicio ficaram com ela.
- 08/11 02:03 foto no simulador (app 1762d450e, visão geral): a caixa do vídeo mostra «SEM CONEXÃO COM A SALA DE VÍDEO · tentando de novo», como esperado sem a chave no p1box. Smoke espelho-livekit 35 ok / 0 falha.
- Gravar LIVEKIT_* no Vercel p1box: o filtro do Claude Code barrou (Secret-Store Writes). Roteiro pronto para ele rodar com «!»: .claude-exec/obra-plano-tvbox-app-20261106/gravar-chave-livekit-no-p1box.sh (production + preview, valores sem eco).
- dist/p1box-tv/api/room.js ainda é a versão SEM LiveKit (diff com web/teste-aparelhos/api/room.js): depois da chave, falta montar o p1box de novo e publicar (passo 4 do passe).
- 08/11 02h06 p1box NO AR dpl_Cfg4WdgPgKAF7Jqp57QxyMLbPpK4 (só api/room.js trocado; ver PLANO-MIGRACAO-PRODUCAO.md); POST livekit tv = 200, quem inválido = 400. Simulador agora mostra «AGUARDANDO A CÂMERA DO CARRO» (entra na sala, ninguém transmitindo).
- 08/11 02h1x ponte do notebook: botão novo «Mandar o vídeo também para a Apple TV» (pagina/video-appletv.cmd + .ps1; serve notebook-pagina-video-appletv.html = web/teste-aparelhos/index.html do HEAD, sha256 d4ba56ad…). Troca SÓ a página da câmera, guarda .bak ao lado, confere sha, relata ao iMac. Provado no Mac (pwsh, perfil de teste): troca + .bak + 2ª rodada «ja estava». Cópia da página da ponte antes: index.html.bak-antes-video-appletv-20261108.
- imac-54 instala na Apple TV do HEAD 41132ca1b (LiveKit + pista premium) — combinado, eu não instalo por cima.
- FALTA: ele clicar no botão da ponte no notebook + abrir P1 FAST - TESTE AO VIVO com a câmera; ver a imagem na Apple TV.
- 08/11 02:12 imac-54 instalou e abriu na Apple TV «Apple Cinema (4)» do HEAD d2bc29067 (contém LiveKit 1762d450e + pista premium 41132ca1b). Não reinstalo.
- 08/11 02h18 notebook rodou o botão: página nova TROCADA nas 2 pastas (relatório recebidos/20261108-021830.txt; .bak ao lado). Ele apertou F5, mas a sala p1-tvbox-20261108 segue sem «carro-*» (02h2x: 3 tv, 0 transmissor).
  Conferido de fora: ponte p1box livekit carro = 200 com CORS http://localhost:8765; selo sha384 da biblioteca unpkg = o da página; sala Daily (fam-racing) = 200.
  Causa provável: o espelho só liga com a transmissão principal da Daily ativa (lkTrilhaDaily: souLider && videoQuero && videoNaSala) — placa «APPLE TV · espera a transmissão» até ele clicar «▶ Iniciar transmissão». Não consigo ver a tela do notebook.
  PRÓXIMO (ele pediu «vá lá e resolva»): fazer a PÁGINA da câmera mandar sozinha o estado da placa APPLE TV + linhas «Apple TV (LiveKit):» do registro para a ponte (POST text/plain no-cors em http://192.168.31.180:8080/resposta a cada mudança), reinstalar pelo mesmo botão (novo sha no video-appletv.ps1), e diagnosticar pelos relatórios sem depender dele; se a placa disser «espera a transmissão», o conserto é o espelho NÃO depender de «Iniciar transmissão» (pegar a câmera direto quando a Daily não estiver no ar) — decidir olhando o relatório.
  Vigia em 2º plano (bfxsqqzhz) olha a sala a cada 10 s até 02h40.

### RETOMADA 1108-0222 (02h23)
- Passe × fonte: sala p1-tvbox-20261108 = 3 tv, 0 carro (lk, 02:23); notebook vivo (ageMs 2936 no relatório 02:19:26); vigia bfxsqqzhz sem saída.
- 02h3x página da câmera ganha RELATO AO iMAC (só em localhost:8765): manda placas que mudam + linhas do registro + lider/quer/naSala/call/lk à ponte 192.168.31.180:8080/resposta, lote 4 s, teto 150. Catraca espelho-livekit 42/0 (seção 6; 1 reprova era régua minha — temporizador velho disparado de novo; controle página antiga reprova pelo nome). religação 8/8, teste-ao-vivo 31/0, gravador 39/0, tv-video 77/0, arquitetura 64/0.
- Ponte: pagina/notebook-pagina-video-appletv.html trocada (bak -20261108-antes-relato), $SHA 4d801fea… no video-appletv.ps1 (bak idem), selo servido confere. Falta: ele clicar o botão de novo + F5; eu leio recebidos/.
- 08/11 02h29 PROVA DO LADO DA TV: `lk room join --publish-demo` como carro-teste-imac → simulador F04A1F9D (visão geral) mostrou o vídeo no quadro CÂMERA AO VIVO.
- 08/11 02h31 PROVA PONTA A PONTA NO iMAC: página real servida em localhost:8765 (imitação do servidor do notebook, scratchpad) + Chrome headless com câmera falsa → Daily no ar 02:31:50, LiveKit no ar 02:31:51, carro-d83b0d tracks 1, simulador mostrou a imagem falsa; relato chegou à ponte (recebidos/20261108-023148 e -023154). Desligado e participante removido 02:32:42.
- CAUSA no notebook: página da câmera FECHADA desde ~02h20 (ageMs 441261 no relatório 02:27:33); a VIGIA-T4000 só reabre com T4000 na USB (injeção agora FuelTech) → ninguém reabre.
- CONSERTO: servidor-video-local.ps1 v5 reabre a página sozinho (90 s sem batimento, 5 min entre tentativas, volta no último ?canal=). Prova no Mac (pwsh, Start-Process trocado por arquivo, janela 3 s): sem batimento reabriu; com batimento 12 s não; reabriu no canal novo; /api/room 200; sintaxe 0 erro nos 2 roteiros. Botão azul (video-appletv.ps1) agora também baixa o v5 (SHA 828b5751…), troca nas 2 pastas com .bak-antes-v5, sobe o v5 e abre a página se estiver fechada.
- 08/11 02h36 FUNCIONANDO NO NOTEBOOK (ele confirmou «deu certo»): botão azul instalou o servidor v5 nas 2 pastas (bak-antes-v5-20261108-023622), v5 no ar, página estava FECHADA (ageMs 969724) e foi aberta; Daily no ar 02:36:37, LiveKit no ar 02:36:39 na p1-tvbox-20261108 (carro-cc44e5 tracks 1, lk 02:36:58); câmera usada = Webcam SC-13HDL11624N (embutida, a DJI não estava ligada); gravação no disco ligada. Relatos em recebidos/20261108-0236*.

### PEDIDO NOVO 08/11 ~02h40 — «P1 Fast liga tudo sozinho»
Ele: ao executar o P1 Fast (o app do notebook) tudo funciona sem apertar botão: vídeo, câmera, GPS; os aparelhos podem ser ligados antes ou depois e o sistema conecta sozinho. O único botão é executar o P1 Fast.
Levantamento começado: ícones de windows/cockpit/INSTALAR-ICONE.cmd = «P1 FAST - AO VIVO» (P1FAST-AO-VIVO.cmd, canal de produção cockpit-bubi-live) e «P1 FAST - TESTE AO VIVO» (TESTE-AO-VIVO.cmd, canal de teste); VIGIA-T4000.ps1 só dispara com a T4000 (obsoleta, injeção FuelTech). Falta: ler P1FAST-AO-VIVO.cmd/TESTE-AO-VIVO.cmd, o que o .exe faz com RaceBox (religa sozinho?), DJI (página já escolhe a Osmo e re-pica câmera), e desenhar o «um clique» (exe sobe servidor v5 + página; reconexão de câmera/RaceBox quando o aparelho aparece depois). Nada alterado ainda.

### RETOMADA 1108-0238 (08/11 02h4x)
Passe: levantamento, nada alterado. Conferido agora: relato da página 02:39:57 = VÍDEO no ar, APPLE TV no ar, GPS «aguardando cockpit» (o .exe não está aberto).
Furos medidos na fonte: (1) app da Apple TV ouve cockpit-bubi-dev-appletv (ios/p1fast-tv/project.yml:36), o .exe AO VIVO publica cockpit-bubi-live (MainWindow.Live.cs) → GPS nunca chega à Apple TV;
(2) servidor v5 só guarda o canal se a URL tiver ?canal= (linha 193) e o padrão é dev-teste (linha 89) → o ícone AO VIVO abre «/» e a reabertura cai no canal de teste;
(3) P1FAST-AO-VIVO.cmd sai sem fazer nada se o .exe já roda (não garante servidor nem página); (4) sem Release, para com erro.
RaceBox: .exe varre com BluetoothLEAdvertisementWatcher e religa sozinho (RaceBoxBleReader.cs). Câmera: página re-escolhe a Osmo no devicechange (index.html:584).
Plano: servidor v6 com -Canal; ícone AO VIVO = servidor sempre + página só sem batimento + compila se faltar Release; Apple TV → cockpit-bubi-live; entrega pela ponte.
- 08/11 02h50 FEITO E PROVADO NO MAC (commit abaixo): servidor v6 (-Canal; «/» sem canal reabre no do carro; /api/vivo diz o canal) — pwsh no Mac 9 casos ok;
  P1FAST-AO-VIVO.cmd = um clique (servidor sempre → página só sem batimento → trava de 2ª cópia → compila Release se faltar → exe --live --producao);
  TESTE-AO-VIVO passa -Canal de teste; trecho «página viva?» do .cmd rodado no pwsh: sem servidor 1, sem aba 1, aba batendo 0.
  Apple TV: project.yml P1TV_CANAL = canal do carro + xcodegen (o pbxproj guardado estava sem LiveKit/VideoAoVivo); instalada 02h48 e aberta
  (processo 1333 vivo; Info.plist do .app = canal do carro; LiveKitWebRTC.framework dentro). Catracas: teste-ao-vivo 52/52, tv-video 77/77,
  gravador-video 39/39 (2 réguas «$VERSAO = 4» fixas reprovavam desde o v5 — régua errada, virou ≥ 4 com controle v3), espelho 42/42,
  religação 8/8, canal-recusa 31/31, montar-p1box 17/17.
  NO MEIO: entrega ao notebook. Na ponte (pagina/) já estão um-clique-P1FAST-AO-VIVO.cmd (CRLF, sha bfeda348…bc38), um-clique-TESTE-AO-VIVO.cmd
  (CRLF, 97c748a5…092e), servidor-video-local-v6.ps1 (fb6fc03f…d12e). FALTA: um-clique.cmd + um-clique.ps1 (troca os 3 nas raízes P1fast,
  p1fast-video e a do ícone da área de trabalho, .bak, raio-x: alvo dos .lnk, Release existe?, dotnet, política da câmera, cockpit aberto,
  /api/vivo) + botão no topo do index.html da ponte; depois ele clica o botão e em seguida o ícone P1 FAST - AO VIVO (essa é a prova real).
  Emissor da gravação de 31/10 (pid 23701, canal dev-appletv) segue rodando mas a Apple TV não o ouve mais.

### RETOMADA 1108-0249 (08/11 02h5x)
Passe × conferido: os 3 arquivos na ponte batem com o repositório (bfeda348… / 97c748a5… / fb6fc03f…); território tvbox-um-clique segue desta janela.
- 08/11 02h53 FEITO NA PONTE: pagina/um-clique.ps1 (ASCII, PS 5.1) + um-clique.cmd (CRLF) + cartão novo no topo do index.html (bak index.html.bak-antes-um-clique-20261108).
  O .ps1 baixa os 3, confere sha (diferente = nada mexido), troca só arquivo que já existe na pasta dos 2 ícones (.lnk) + P1fast e p1fast-video\windows\cockpit (.bak-antes-um-clique-<carimbo>, volta o antigo se não conferir) e manda raio-x (alvo dos .lnk, Release e data, dotnet, navegador padrão, política VideoCaptureAllowedUrls Chrome/Edge, cockpit aberto + linha de comando, /api/vivo). Não abre nem fecha nada.
  Prova no Mac (pwsh, USERPROFILE de teste, ponte imitada em 127.0.0.1:8799 — nada chegou à ponte real): troca normal 2 trocados + bak; 2ª vez 0 trocados/4 iguais; arquivo adulterado → ERRO nada mexido; sem pasta → ERRO; controle com servidor v5 → trocado por v6 ($VERSAO 6, bak = 5); sintaxe 0 erro. Leitura do .lnk (WScript.Shell) só prova no notebook.
  Ponte serve os 6 arquivos com o mesmo sha do disco. FALTA: ele clicar «Instalar o um clique» e depois o ícone P1 FAST - AO VIVO; eu leio recebidos/.
- 08/11 03h23 escuta de 30 min em recebidos/ deu TIMEOUT: o notebook não buscou o botão (acessos.log só tem 192.168.31.180 = iMac). Pendência p1fast-um-clique-conferir-20261108 criada (horário 08/11 10h, retomada completa), mas o vigia está PAUSADO e o slug NÃO está em LIBERADAS-NA-PAUSA.txt → só dispara se ele liberar. Território tvbox-um-clique segue reservado.
- 08/11 12h08 NOTEBOOK RODOU O BOTÃO (recebidos/20261108-120620.txt, 12:05:25, FAM-RACING): 5 trocados (P1fast: 3; p1fast-video: 2), ícones apontam para C:\Users\flavi\P1fast\windows\cockpit (leitura do .lnk OK no Windows), Release de 07/11 15:52 existe, dotnet 8.0.422, navegador Edge, política de câmera não configurada (a permissão do navegador segue valendo: a câmera ligou sozinha), cockpit ABERTO (--live --producao --display-index 2), servidor ainda ver 5 às 12:05:52.
  Relatos da página 12:03–12:07: VÍDEO no ar e APPLE TV no ar desde 12:03:39 (sala p1-tvbox-20261108; lk: carro-e77269 tracks 1, entrou 12:03:36), gravando; câmera = Webcam SC-13HDL11624N (embutida, DJI desligada). GPS «aguardando cockpit» (sem GPS no canal).
  Espectadores: tv-090c62 entrou 02:48:08 = hora em que a Apple TV real foi instalada e aberta (ficha 02h50; inferência pelo horário); processo p1fast-tv vivo no aparelho Apple Cinema (devicectl). tv-935015 e tv-d82f83 entraram juntos 02:51:40 (simuladores do Mac, canal dev-appletv).
  ACHADO: 2ª aba desde 12:04:48 (reserva). A reserva «Nuvem caiu» 61× × líder 1× (relatos 12:03–12:07). Causa provável, NÃO confirmada: connectCloud agenda uma religação por status (TIMED_OUT + CHANNEL_ERROR + CLOSED) sem cancelar a anterior → religações se acumulam. Não consertado. FALTA: abrir o ícone novo (v6), RaceBox para o GPS, ele olhar a Apple TV.

### PEDIDO NOVO 08/11 ~12h15 — «deu certo. rode com os dados de pista no tv box»
Ele confirmou o um clique («excelente. deu certo»). Decisão: NÃO publicar no canal do carro; o emissor da gravação de 31/10 (pid 23701) já publica no canal de teste (ouvido do Mac 12h2x: 48 mensagens gps em 10 s, 97 km/h, source racebox).
- ModeloTV.swift ganhou `-canal <nome>` na abertura (só aquela abertura; aberto pelo ícone da TV volta ao canal do carro). Salvo, AINDA NÃO compilado.
- Instalação falhou 2×: cache temporário do LiveKit em $TMPDIR/p1fast-tv-dd/SourcePackages/artifacts sem os arquivos (as subpastas ficaram vazias, 13 MB); movi para artifacts.quebrado-*, mas o xcodebuild não baixou de novo. A Apple TV segue com o app de 02h48 (canal do carro).
- PRÓXIMO: mover TODA a pasta $TMPDIR/p1fast-tv-dd/SourcePackages para .quebrado (ou derivedData novo) → instalar-na-appletv.sh 1141E663-769C-5786-B3B1-58146AD26722 8608a76f34388fab00e2bcb636da9fb5fe33f523 → `xcrun devicectl device process launch --device 1141E663-769C-5786-B3B1-58146AD26722 --terminate-existing com.flaviomarques.p1fast.tv -canal cockpit-bubi-dev-appletv -visao geral` → npm run smoke:tv-app, conferir processo vivo → ele olha a TV.
- 08/11 12h2x ponto de parada: passe 20261108-1220 (RETOMAR 1108-1220), continua do item «PRÓXIMO» acima.

### RETOMADA 1108-1220 (08/11 12h2x)
Passe × conferido: emissor 23701 vivo (ps); `-canal` em ModeloTV.swift:63 já commitado pelo auto-save f34e38435; Apple TV «Apple Cinema (4)» available (paired); SourcePackages/artifacts vazio + artifacts.quebrado-121950 como o passe diz; território tvbox-um-clique segue desta janela.
- 08/11 12h24 APPLE TV COM GRAVAÇÃO DE PISTA: mover SourcePackages inteira resolveu o cache (artifacts rebaixados 12:22; 2 frameworks no .app; BUILD SUCCEEDED 12:22:51). Instalada e aberta com `devicectl ... --terminate-existing <bundle> -- -canal cockpit-bubi-dev-appletv -visao geral` (o `--` antes dos argumentos é obrigatório: sem ele devicectl responde «Unknown option -c»). Processo 1489 vivo no aparelho; emissor 23701 vivo; smoke:tv-app 84/84.
  Prova de dado andando = simulador tvOS F04A1F9D no mesmo canal: faixa de dados muda em 4 s (md5 435b74… × f9f54c…), controle fixo «VISÕES» igual (551ba3…). Tela do aparelho real NÃO vista pelo terminal: depende do olho dele.
  Perfil grátis do app instalado vence 2026-11-14T00:45:57Z (13/11 21h45 Brasília): a reinstalação de hoje não renovou.
  ABERTO: raio-x com servidor v6 e GPS real (nenhum relato novo em recebidos/ até 12h24, GPS «aguardando cockpit»); reserva religou 61× (achado, não consertado). Território tvbox-um-clique e pendência p1fast-um-clique-conferir-20261108 seguem abertos por isso.
- 08/11 12h31 ORDEM DELE «dobre a largura da faixa vertical de frenagem; diminua em 30% os números ao lado»: TelaGeral.swift larguraBarraFixa 26 → 52; números 22 → 15,4 (agora) e 16 → 11,2 (melhor); rótulos ficaram. BUILD SUCCEEDED simulador e aparelho; Apple TV reinstalada, processo 1491, canal de teste. Foto do simulador (12:31): faixa dobrada, números sem encostar na pista.
  smoke:tv-barra-freada: régua numerosGrandes baixada de ≥ 20 para ≥ 15 pela ordem dele; 33 ok, 1 falha = margemDeTv, ANTERIOR a esta mudança (`.offset(x: mx)` saiu de TelaVisoes.swift no commit 41132ca1b, 08/11 02h10; a margem segue nas linhas 13/23/24). Não consertada.

### PEDIDO 08/11 ~12h5x — foto da TV (IMG_3525.JPG), lista grande de ajustes da Visão geral
APLICADO no código, AINDA NÃO COMPILADO (cópia de antes: _versoes/antes-ajustes-visao-geral-20261108/): margem lateral 4,6% → 2,8%; quadro 1412×720 → 1468×761 (TelaGeral e TelaRaiz); +56 largura = coluna voltas 95 → 151 (letras ~1,6×, 12 últimas em vez de 16); +41 altura = cabeçalho 57 → 98 (tempo pela força G e dados maiores); bolinha do selo pisca ao vivo; sai AO VIVO do quadro da pista; saem zebras do desenho; ZebraDaFaixa nos 2 lados da faixa de posição, que subiu para cima da pista; saem textos «POSIÇÃO NA PISTA/carro/fantasma» e «centro · largura…»; saem legenda MELHOR=/ÚLTIMA= e «volta N» dos trechos; linha «Melhor oportunidade de melhorar» em dobro com marca vermelha; números saem dos botões; VoltaGlass (3D) em cima da coluna das voltas; títulos com fundo intercalado; VMin; sem unidades nos 4 títulos; QuadroStint na faixa dos botões, à direita, só na Visão geral. Régua margemDeTv corrigida (`.offset(x: mx,`).
MANTIDO POR NÃO TER SIDO CITADO (avisar): «esquerda»/«direita», «s» do TEMPO, acelera/freia, «Falta para a ideal», «passando agora», «é a referência», «mais perdeu».
PRÓXIMO: compilar simulador F04A1F9D (xcodebuild -scheme p1fast-tv CODE_SIGNING_ALLOWED=NO -derivedDataPath $TMPDIR/p1fast-tv-dd), simctl terminate/install/launch `-canal cockpit-bubi-dev-appletv -visao geral`, foto após ~150 s (e `-visao frenagem` para ver se as outras visões aguentaram 1468×761); npm run smoke:tv-barra-freada e os demais smoke:tv-*; instalar-na-appletv.sh 1141E663-769C-5786-B3B1-58146AD26722 8608a76f34388fab00e2bcb636da9fb5fe33f523; relançar `devicectl ... --terminate-existing com.flaviomarques.p1fast.tv -- -canal cockpit-bubi-dev-appletv -visao geral`. Risco: margem 2,8% pode cortar na TV (overscan estimado ~2% pela foto).

### RETOMADA 1108-1311
Passe diz: lista da foto escrita em TelaGeral/TelaVisoes + régua, não compilada; TV na versão anterior. Conferido agora: diff presente no git (ver status), próxima etapa = compilar no simulador.

08/11 13h45 AJUSTES DA FOTO NA TV: compilado, 14/14 smoke:tv-* (régua smoke:tv-velocidades estava com posição antiga digitada: corrigida), fotos no simulador com voltas fechadas sem corte (Visão geral e Frenagem; Motor e Suspensão sem sobreposição). Três cortes achados nas fotos e corrigidos: aviso «sensor da FuelTech», «freio 23,3…» (coluna 306→344) e legenda do gráfico (espaço 14→7). Instalado na Apple TV 1141E663 às 13:45, processo vivo. Auto-save a1ca74090. PosicaoNaPista liberada à janela «P1FAST - carro no lugar da bolinha» (foto do carro de traseira).

### PEDIDO 08/11 ~13h55 — 3 ajustes na Visão geral (nada escrito ainda; desenho fechado)
Ordem dele: (1) MÁX/MÍN do topo do quadro anotados JÁ na 1ª volta, subindo conforme o carro anda, sem esperar fechar a volta; (2) embaixo do carrinho, na faixa perpendicular, indicação «ultra premium» de acelerando × freando; (3) fundo dourado/cinza dos títulos ENTRADA/FREADA/VMin/SAÍDA na COLUNA INTEIRA, em cima e embaixo.
Medido com a gravação de 31/10 pelo cérebro (scratchpad sim.mjs/box.mjs): V1 máx 154,0 mín 79,9 · V2 164,0/82,4 · V3 164,3/81,7 · V4 (entra no box) 165,0/28,3 · volta em curso no box: mín 0. Sessão 14-11-22: a V1 começa na linha a 38 km/h saindo do box, logo a volta em curso cobre a 1ª volta (não precisa de conta antes da linha). Entrada do box fica DENTRO da margem da pista (u≈10, ESCAPE 15, p>0,95 a ~50 km/h): filtro «na pista» NÃO separa o box; separa a CURVA (7 curvas, a última «S» acaba em p=0,91452).
(1) Casa = web/command-box/cerebro/velocidades-extremas.js: nova faixaEmCurso(perfil, curvas): máx = qualquer ponto; mín = só ponto com p dentro de [de,ate] de uma curva. velocidadesExtremas ganha {emCurso, curvas}: se n===0 (nenhuma volta válida fechada nem histórico), soma também as fechadas descartadas pelo MESMO filtro (senão a V1 de aquecimento apagaria o número ao fechar); depois soma emCurso sempre. Só com `curvas` informado (régua antiga segue valendo). todas = {max,min,nVoltas:n} se n ou parcial. cerebro-tv-blocos-gps.js:786 passa emCurso: s.perfilAtual, curvas: lista.filter(tipo curva). MELHOR continua só da volta fechada. Catraca nova em tests/node-smoke-tv-velocidades.mjs (controles: box/0 km/h não entra; aquecimento não apaga; volta válida fecha igual). Regerar: cd ios/p1fast-tv/tools && node empacotar-cerebro.mjs && node provar-cerebro.mjs.
(2) blocoPosicao base ganha gl (G longitudinal, 2 casas, só com z); Swift Blocos.Posicao `gl: Double?`. PosicaoNaPista (TelaGeral.swift, avisar a janela imac-f8 antes de escrever): troca a Ellipse chapada por: linha de luz sob as rodas (gradiente transparente→cor→branco→cor→transparente, largura 30→90·k pela intensidade, sombra da cor) + reflexo radial no asfalto; LANTERNAS do carro acendem em vermelho com brilho ao frear (centros na foto 480×362: (55,165) e (432,165)); ESCAPES com chama azul ao acelerar ((37,270),(36,297),(444,286),(445,314)). Intensidade: freio |G|/0,9; acel G/0,35, teto 1; alívio = linha fina creme; fase nil = nada. Animação 0,12 s. Sem texto nem ícone.
(3) TabelaCurvas: fundoColuna(i) hoje só no cabecalho (TelaGeral ~linha 1048). Tirar o fundo da célula e pôr camada atrás de cabecalho + linhas: mesma geometria (padding 12·k, 150+46·k de CURVA/gap, 5 colunas iguais), do topo do título até o fim da última curva, sem invadir «Melhor oportunidade».
Depois: compilar simulador F04A1F9D, foto com voltas fechadas (~9 min), 14 smoke:tv-*, instalar-na-appletv.sh e RELANÇAR com -canal cockpit-bubi-dev-appletv -visao geral (o script abre sem canal).

### RETOMADA 1108-1356 (08/11 ~14h00, janela «TVBOX - app Apple TV ao vivo»)
Passe diz: pedido 13h55 com desenho fechado, nada escrito. Conferido: nada dos 3 itens no código (velocidades-extremas.js sem faixaEmCurso; Posicao sem gl; fundoColuna só no cabeçalho); emissor 23701 vivo; território tvbox-um-clique segue nesta janela; a janela «P1FAST - carro no lugar da bolinha» liberou PosicaoNaPista às 13h58 e pediu preservar a altura explícita da foto e o .zIndex(1) (sem commit, vai junto).

08/11 14h17 PEDIDO 13h55 — CÓDIGO PRONTO, SÓ NO SIMULADOR (Apple TV segue na versão 13:45). Máx/mín desde a saída do box (s.perfilAntesDaLinha + faixaEmCurso com regra de redução ≥5 km/h; o desenho original supunha a 1ª volta começando na linha, falso nesta gravação: 170 s antes da chegada), LuzDoCarro em PosicaoNaPista (linha/reflexo, lanternas, escapes) e fundoColunas. 14/14 smoke:tv-*, arquitetura 64/64, velocidades 57/57, provar-cerebro 84/84. Fotos do simulador: números e colunas ok, luz azul ok; lanternas numa freada AINDA NÃO VISTAS (rajada em scratchpad/b). Próximo: passe 20261108-1417.

## RETOMADA 1108-1417 (08/11 ~14h2x, janela «TVBOX - app Apple TV ao vivo»)
Passe × conferido: 9 arquivos modificados sem commit batem com o passe; rajada de telas terminou (200 linhas em b/lista.txt); maior vermelho = quadro 138 (15 pixels). Emissor de teste pid 23701 vivo. Apple TV «Apple Cinema (4)» disponível/pareada. Próximo: conferir lanternas, instalar na TV, relançar no canal de teste.
08/11 14h2x — INSTALADO na Apple TV real (devicectl: «RESULTADO: instalado e aberto»; processo 1529 p1fast-tv vivo; cérebro do pacote idêntico à fonte por cmp) e relançado no canal cockpit-bubi-dev-appletv. Provas: 14 smoke:tv-* + smoke:arquitetura = 15/15 (rodados 14h2x). Lanternas conferidas no simulador (quadro 138 da rajada, ampliado): acendem sobre as lanternas da foto + linha vermelha no asfalto; azul dos escapes já visto (c-25/c-150). Reconferido pela gravação 31/10 (d3.mjs sobre msgs.jsonl): V1 fecha máx 159,4/mín 79,9; V4 (entra no box) derruba a mínima para 28,3. Perfil vence 2026-11-14T00:45:57Z (13/11 21h45). NÃO visto: a tela da TV real (sem como capturar daqui). Falta: resposta do Flávio sobre filtro de curva nas voltas fechadas; v6 e GPS real.
08/11 16h2x — Flávio: carro e luz de baixo desincronizados na faixa de posição. Causa: .animation(0,12 s) dentro de LuzDoCarro comandava também o deslocamento herdado (foto em 0,2 s). Conserto em TelaGeral.swift: luzes como background/overlay da foto + .geometryGroup() antes do .position. Medição no simulador (scratchpad 580c9f22 antes.txt/depois.txt, compara.mjs; carro x entre 110 e 520): ANTES 61 quadros, média 2,11 px, máx 20,9, 14 acima de 3 px, luz à frente em 16 de 55 em movimento; DEPOIS 46 quadros, média 0,38, máx 0,9, 0 acima de 3 px, 0 à frente. 15/15 smokes. Instalado na Apple TV real (processo 1559), canal de teste. NÃO visto: tela da TV real.
08/11 16h4x — Flávio: coluna VOLTAS com stint programado já numerada e preenchendo; sem stint, modelo atual. Código escrito (colunaDasVoltas no cérebro, Cerebro.swift, TelaGeral.swift, TV web); smoke:tv-faixa-volta 52/0, provar-cerebro 84/84, TV web 8/8. Falta foto no simulador (cópia descartável com plano de 8 voltas instalada), 15 smokes, instalar na Apple TV. Passe 20261108-1643.

## RETOMADA 1108-1643 (08/11 ~16h5x, janela «TVBOX - app Apple TV ao vivo»)
Passe × conferido: 7 arquivos sem commit batem com o passe; HEAD e5e754c79; TelaGeral.swift sem dono no território; simulador F04A1F9D ligado; emissor 23701 vivo. Sigo: foto da coluna (cópia descartável), build real, travas, Apple TV.
08/11 16h48 — Coluna VOLTAS com stint: foto no simulador (cópia descartável, plano falso de 8) = V1..V8 numeradas, V1 preenche 2:42,6 «melhor», demais linhas sem pular. Build real BUILD SUCCEEDED, simulador devolvido à versão real (sem plano de hoje = modelo atual). 15/15 smokes (14 smoke:tv-* + arquitetura). INSTALADO na Apple TV 1141E663 (devicectl «instalado e aberto», processo 1570, binário 16:48 com ColunaVoltas=5, controle 0; cérebro do pacote = fonte) e relançado no canal cockpit-bubi-dev-appletv.
08/11 16h5x — Conferido no ar: p1box mockup = pacote local de 07/11 17h16 (md5 igual), sem pv-afazer (controle VOLTAS=4), logo a coluna nova não subiu para a TV web. Recalculado na sessão 14-19-34: V1 79,9 · V2 82,4 · V3 81,7 · V4 28,3; TODAS mín 28,3 (sem V4 = 79,9; máx 165,0 → 164,3). Painel p1fast-tv-coluna-3-decisoes-1651 aberto: publicar TV web, mínima da entrada do box, margem 2,8%.
08/11 17h1x — Painel p1fast-tv-coluna-3-decisoes-1651 respondido: 1-A publicar o site da TV agora; 2-B tirar a volta do box inteira do MÁX/MÍN; 3-A margem 2,8% fica.
2-B FEITO (sem commit): entrouNoBox(v, curvas) em web/command-box/cerebro/velocidades-extremas.js (ponto mais lento depois da última curva; backup _versoes/antes-minima-box-20261108/); cerebro-tv.js reempacotado (provar-cerebro 84/84); smoke:tv-velocidades 62/62 com gravação real 31/10 14-19-34 (só V4 = box; TODAS 164,3/79,9 em 3 voltas; controle sem curvas 165/28,3). Travas: 16 ok, 1 falha.
FALHA a triar: smoke:volta-sozinha 123/124 «pacote da função em dia com as fontes» por cerebro-gps-tv.js (arquivo NÃO modificado nesta rodada; receita do teste: node tools/gerar-bundle-volta-sozinha.mjs; memória reference_p1fast_bundle_volta_sozinha_e_pacote_tv.md).
CORREÇÃO: a conferência do site olhou /mockup-command-box-vista-piloto.html (sobra antiga, = dist 07/11 17h16); a TV real é p1box.vercel.app/tv/. Refeito em /tv/: 200, 541279 bytes, controle VOLTAS=4, pv-afazer=0, colunaDasVoltas=0, faixaEmCurso=0 (controle velocidadesExtremas=2): a conclusão «não subiu» vale; a data 07/11 17h16 do painel estava errada.
PRÓXIMO: (a) triar a falha do pacote da função; (b) commit dos 8 arquivos + velocidades-extremas + teste; (c) Apple TV: build real + instalar-na-appletv.sh 1141E663-769C-5786-B3B1-58146AD26722 8608a76f34388fab00e2bcb636da9fb5fe33f523 + relançar com -canal cockpit-bubi-dev-appletv -visao geral; (d) publicar p1box: cópia do ar (.claude-exec/p1box-ar-20261108-antes-coluna), git archive HEAD, node tools/montar-p1box-tv.mjs com --base da cópia, prévia, node tools/conferir-p1box-no-ar.mjs, promover (ar de antes dpl_Cfg4WdgPgKAF7Jqp57QxyMLbPpK4), conferir /tv/ e anotar em PLANO-MIGRACAO-PRODUCAO.md. Se o filtro barrar a promoção, entregar a linha com «!» a ele.
08/11 17h09 — ponto de parada, passe 20261108-1709-tvbox.md (RETOMAR 1108-1709); PRÓXIMO da entrada acima segue valendo.

## RETOMADA 1108-1709 (08/11 ~17h2x, janela «TVBOX - coluna voltas e publicar site»)
Passe × conferido: arquivos sem commit batem; HEAD e5e754c79. Falha triada = RÉGUA CERTA, pacote defasado desde b5588b62d (perfilAntesDaLinha em cerebro-gps-tv.js, 7 linhas): regerado supabase/functions/volta-sozinha/cerebro.bundle.mjs (diff = carimbo + 5 linhas do perfilAntes, sem mudar conta da função). Travas: 17/17 (14 smoke:tv-* + arquitetura 64/0 + montar-p1box-tv 17/0 + volta-sozinha 124/124). Função NÃO publicada (nada muda no resultado dela).
08/11 17h2x — Fechado o PRÓXIMO do passe 1108-1709. Commit 06011b3e1. Apple TV 1141E663 instalada 17:13 do HEAD e relançada no canal de teste (binário com colunaVoltas; cerebro-tv.js = fonte por cmp; entrouNoBox presente, controle 0). Site p1box NO AR dpl_GavgmXZDvEZ8pniq1XDUamJn5RRJ (104/104, antes dpl_Cfg4WdgPgKAF7Jqp57QxyMLbPpK4, cópia p1box-ar-20261108-antes-coluna; detalhe no PLANO). Tela no ar lida no controle: modo-tv pv-arranjo proposta-premium; «ÚLTIMO PLANO 31/10 · 5 voltas · sem parada · não é de hoje» = sem plano de hoje, modelo atual. CORREÇÃO do roteiro do passe: o montador recusa como --base a cópia do ar (colisão tv/ api/ package.json); a base certa é a padrão p1box-ar-20261027. Perfil do app vence 13/11 21h45 (ExpirationDate do pacote recém-assinado: 2026-11-14T00:45:57Z).
Seguem ABERTOS (não fechados aqui): raio-x do um clique com servidor v6 + GPS real (depende de abrir o ícone com o RaceBox), reserva «Nuvem caiu» 61× (causa não confirmada), território tvbox-um-clique e pendência p1fast-um-clique-conferir-20261108.

08/11 17h2x — PEDIDO: «use o ícone que você usou para o app no notebook» no app da Apple TV (a 1ª leitura, «cor dourada», estava errada; painel p1fast-tv-dourado-1724 apagado, nenhuma cor mudou). Arte = windows/cockpit/P1Fast.Cockpit.UI/Assets/P1Fast.ico (placa dourada escovada com P1 em baixo-relevo, cantos arredondados; máx 256×256, sem transparência; PNG extraído em scratchpad/icone/ico.png). Hoje o app da TV NÃO tem ícone (ios/p1fast-tv/Resources só tem cerebro-tv.js; project.yml sem assets).
PLANO: (1) conferir se _design-reference/icons/master-upscaled-3120.png é a MESMA arte (256 px fica borrado em 800×480); se for, usar ela. (2) Criar ios/p1fast-tv/Resources/Assets.xcassets com «App Icon & Top Shelf Image.brandassets»: App Icon 400×240 @1x/@2x, App Store 1280×768 (imagestack com 2+ camadas: fundo opaco + placa), Top Shelf 1920×720 @1x/@2x e Wide 2320×720 @1x/@2x; só sips disponível (sem PIL/magick), composição por script Swift/CoreGraphics. (3) project.yml (território desta janela): incluir o catálogo em Resources e ASSETCATALOG_COMPILER_APPICON_NAME; xcodegen. (4) A janela «P1FAST - carro no lugar da bolinha» tem TelaGeral.swift e os PNGs do carro SEM commit: compilar de cópia limpa (git archive HEAD + os arquivos do ícone) ou combinar com ela para não instalar trabalho pela metade. (5) instalar-na-appletv.sh, relançar com -canal cockpit-bubi-dev-appletv -visao geral; provar: Assets.car no .app e CFBundleIcons/ícone no Info.plist compilado; ele confere na tela inicial da TV.
08/11 17h26 — ponto de parada, passe 20261108-1726-tvbox.md (RETOMAR 1108-1726); PRÓXIMO: ícone do notebook no app da Apple TV, plano na entrada 17h2x.

## RETOMADA 1108-1726 (08/11 ~17h4x, janela «TVBOX - app Apple TV (retomada)»)
Passe × conferido: HEAD agora a4b508d92 (carro novo já commitado pela janela «P1FAST - carro no lugar da bolinha»; o passe dizia sem commit). project.yml sem catálogo, sem Assets.xcassets (bate). Território tvbox-um-clique continua nesta janela; p1fast-carro-piso ainda reservado pela outra. Sigo: conferir a arte, montar o catálogo do ícone, combinar a instalação com a outra janela.
08/11 17h3x — ÍCONE do notebook no app da TV FEITO. Arte: master-upscaled-3120.png (conferida visualmente = mesma placa do P1Fast.ico, em alta). Catálogo ios/p1fast-tv/Resources/Assets.xcassets (ícone em 2 camadas 400×240 @1x/@2x, App Store 1280×768, Top Shelf 1920×720 e Wide 2320×720), project.yml + xcodegen. Instalado na Apple TV 1141E663 às 17:33 do HEAD a4b508d92 + ícone (janela do carro liberou), relançado em -canal cockpit-bubi-dev-appletv -visao geral. Provas: Assets.car 9 MB no .app; Info.plist CFBundlePrimaryIcon=App Icon e TVTopShelfImage; assetutil lista App Icon/Front/Back e Top Shelf; cantos alfa 0, centro 255; provar-cerebro 84/84, smoke:arquitetura 64/0. Achado: o pbxproj do commit a4b508d92 não listava carro-traseira-freio.png (0 ocorrências); o xcodegen desta rodada incluiu e o PNG está no .app. Não verificável daqui: a tela inicial da TV (Flávio olha).
