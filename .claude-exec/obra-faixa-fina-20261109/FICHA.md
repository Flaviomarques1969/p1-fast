# Obra FAIXA FINA — freada/aceleração reais na faixa «VOLTA INTEIRA · VELOCIDADE» (pedido Flávio 09/11/2026)
Auditoria (31/10, scratchpad 0153164d…/auditoria/auditar-faixa.mjs): RaceBox grava 85–113 pts por freada (25/s); faixa juntava
em 4–7 casas de ~27 m ligadas por reta; força G não aparecia. Conserto (DEV, worktree tv-box-aovivo, NADA commitado ainda):
- cerebro-tv-blocos-gps.js: FAIXA_FINA 1000, linhaFina(), faixa.fina {casas,gCheio 1.2,freioG −0.1,melhor{kmh,g,gFonte},atual{…,ate}}.
- mockup (TV web): fxLinhaForca — atual vermelho/azul, largura 1,9+3,6×|G|/1,2 (style inline); melhor pela fina.
- Cerebro.swift (struct Fina) + TelaGeral.swift FaixaVolta (linhaFina/linhaForca); pacote cerebro-tv.js reempacotado (b8ee5c5b…).
Provas: tests/node-smoke-tv-faixa-fina.mjs 18/0 (controle versão antiga: 4 falhas); 11 provas da TV iguais à base; provar-cerebro
84/84; build simulador BUILD SUCCEEDED. Custo: pacote 0,47→0,60 ms, maior 23→44 KB (4×/s).
Backup antes: scratchpad 0153164d…/auditoria/backup/ (4 arquivos).
FALTA: 1) foto no simulador da faixa (freada engrossando/afinando); 2) TV web aberta e conferida; 3) commit só destes arquivos +
  incluir faixa-fina no npm run smoke; 4) conferir se a instalação da janela imac-36 (11h1x) já levou isto à Apple TV — senão
  instalar-na-appletv.sh; 5) liberar território p1fast-faixa-fina-1109. Produção (p1box) não tocada.

## RETOMADA 1109-1111b (09/11 ~11h3x)
- Passe dizia: NADA commitado. Conferido: o auto-save d73775880 (11:00) já gravou os arquivos da obra; restava só o ajuste da catraca.
- Catraca: limite da freada −0,6 → −0,5 G = RÉGUA (triagem: 7 freadas, gMin −0,72/−0,76/−0,66/−0,73/−0,69/−0,59/−0,74; variação ≥ 0,66 G
  em todas; a de −0,59 é freada leve real). 18/0. package.json: smoke:tv-faixa-fina + entrada no npm run smoke (backup scratchpad 962be7c9…/package.json.antes-faixa-fina).
- npm run smoke: PARA no schema-parity 11/4 — falha ANTERIOR à obra (cópia 985abefb1 de 10:18 dá o mesmo 11/4; tabelas volta_sozinha/stint_catalogo_item).
  Resto da corrente rodado um a um (scratchpad 962be7c9…/resto-resultado.txt).
- TV web (servidor-replay 5207, replay 31/10 v3 × melhor v2): 185 trechos, 36 de freio, largura 1,9–4,15 px; foto scratchpad 962be7c9…/faixa-recorte.png.
- Apple TV: build Release 11:11 (instalação da janela «Apple TV: navegação lenta») tem cerebro-tv.js md5 f7c1baa7… = worktree; arquivos da obra mudaram
  pela última vez 10:59 → a TV JÁ tem a faixa fina; não reinstalar.
- Observação (não feita): legenda «melhor e freadas (casa 27 m)» — a linha da melhor agora é ~5 m; texto subestima, não engana a favor.
- Simulador (build Release scratchpad 962be7c9…/dd-sim BUILD SUCCEEDED; -replay-prova 2026-10-31 11h19 13h): faixa do app com freadas curvas, vermelho
  engrossando/afinando, atual até o cursor (foto scratchpad 962be7c9…/sim-faixa2-recorte.png). smoke restante 87/88 (lado-do-g 15/1 = igual à cópia 10:18, alheio).
- OBRA ENCERRADA. Território liberado. Nada a migrar (TV publicada p1box segurada; Apple TV é app local já instalado 11:11).

## 09/11 15h1x–15h3x — FORÇA DO FREIO casa a casa + colunas invertidas (pedido 15h10) · RETOMADA 1109-1524
- Pedido: (1) faixa «volta inteira · velocidade» com freada sempre do mesmo ângulo, sem aperta/alivia; (2) quadro das curvas: 1ª cinza, 2ª ouro, 3ª cinza, 4ª ouro.
- Commit 36d4d4f9b (TelaGeral.swift, mockup TV web, 2 catracas). Passe × conferido agora: commit presente no git log; nada além da TelaReplay.swift (da janela do replay) modificado.
- Provas 15h2x (rodadas nesta retomada): smoke:tv-app 106/0 APROVADO (sub-partes todas 0 falha); smoke:arquitetura 68/0; faixa-fina 27/0; velocidades 63/63.
- TV web 5207 (replay 31/10 v3 × v2): legenda «freando · força do freio … freio 0–1,2 G · RaceBox»; 11 contornos da melhor + área da atual; foto scratchpad b9bc6145…/faixa2.png.
  Armadilha: o meu Chrome de controle mostrava a página ANTIGA (cache) até recarregar — servidor servia o arquivo novo (md5 igual 04f888a4…).
- Apple TV: a janela «P1FAST - stint toca direto no replay da TV» confirmou 15h3x que ainda não instalou e instala a worktree inteira (com 36d4d4f9b) pela fila; esta janela NÃO instala em paralelo.
- Nada a migrar (Apple TV = app local; p1box não mexido).
- 15:44 a janela do replay instalou na Apple TV «Apple Cinema (4)» o e1a821e6c (contém 36d4d4f9b, conferido por git merge-base), Release BUILD SUCCEEDED; app abre quando a TV for ligada (estava dormindo).

## 09/11 ~20h3x — PEDIDO NOVO (janela «P1FAST - frenagem no replay: sessão inteira»), NADA EDITADO AINDA
Flávio: (1) «volta com o gráfico de barrinha, pode colocar freada, aceleração e rolagem» — desfazer a área «força do freio»
(commit 36d4d4f9b, FaixaVolta em TelaGeral.swift + mockup) e voltar as 2 barrinhas (melhor / atual), agora com 3 fases por
casa (freada · aceleração · rolagem), fase vinda do CÉREBRO (faseDe em cerebro-gps-tv.js; faixa fina em
cerebro-tv-blocos-gps.js ~865), nunca conta na tela. (2) «melhore o desenho da linha contínua» (velocidade, de cima da faixa),
«especialmente na freada»: hoje parece reta/estável; mostrar o aperta-mais/aperta-menos na própria linha (resolução fina na
freada e espessura/tom pela força do G), com a altura V0–V1 de volta ao espaço que a área da força ocupava.
Colunas invertidas do quadro (mesmo commit) FICAM — ele não pediu desfazer.

## RETOMADA 1109-2029 (09/11 ~20h4x, depois do /clear)
- Passe × conferido: nada editado para o pedido de ~20h3x (git status só a FICHA) — BATE. Território TelaGeral e mockup LIVRES.
- Feito: cérebro fasesDaLinha (régua faseDe; dv pelas casas; pedaço < 3 casas absorvido) em fina.melhor/atual.fase; TV web e app:
  área da força SAIU, barrinhas FM/FA por fase (F vermelho · A azul · R cinza alívio), traço dourado sobre a melhor, V1 54→64;
  linha pela força com tabela única FX_TRACO / tracoAtual+tracoMelhor (freada: largura e opacidade por |G|, também na melhor).
- Medição 31/10 manhã: melhor F 139 · A 815 · R 46 casas (só pelo G saía R 482 — reta em alta virava rolagem; corrigido com dv).
- Catraca faixa-fina 43/0; mutação com cérebro antigo 30/4 (reprova). Backups no scratchpad 62d4a89a (*.antes-fases.*).
- 20h4x PROVAS: smoke:tv-app rc 0 (replay 130/0) · smoke:arquitetura 69/0 · faixa-fina 43/0 · cerebro-tv.js reempacotado (fasesDaLinha
  dentro). faixa-fina LIGADA no fim do smoke:tv-app (package.json; backup scratchpad 62d4a89a/package.antes-fases.json).
- TV web (meu Chrome, replay 31/10 11h19 &volta=4): barra da melhor 25 pedaços F/A/R, traço da melhor na freada 1,77–3,27 px;
  replay parou no início da v4 (atual 1 pedaço) — FALTA: tocar (botão title «tocar / pausar» ou tecla espaço) e foto com a atual.
- FALTA: simulador (-visao geral -replay-prova 2026-10-31 11h19) foto; instalar Apple TV; aba 5207 no Chrome dele; commit dos 6
  arquivos (cérebro, cerebro-tv.js, Cerebro.swift, TelaGeral.swift, mockup, faixa-fina.mjs, package.json, FICHA).
- PONTO DE PARADA 1109-2039: passe /Users/imac/.claude/retomadas/20261109-2039-p1fast.md (seguir do PRÓXIMO PASSO: foto da atual na TV web → smoke:tv-app → simulador → Apple TV → commit).

## RETOMADA 1109-2039 (09/11 ~20h5x)
- Passe × conferido: git status = 8 arquivos modificados (cérebro, cerebro-tv.js, Cerebro.swift, TelaGeral.swift, mockup, faixa-fina.mjs, package.json, FICHA) — BATE.
- 21h0x PROVAS (retomada 1109-2039): TV web replay 31/10 11h19 v4 tocando — barra da atual com F/A/R e traço vermelho grosso na freada (foto scratchpad 62332beb…/faixa-zoom.png);
  smoke:tv-app rc 0 (replay 130/0, faixa-fina 43/0, nenhuma linha de falha; log scratchpad 62332beb…/smoke-tv-app.log);
  simulador 8867B2A6 Release BUILD SUCCEEDED, -replay-prova 31/10 11h19 v3: barrinhas melhor/atual por fase e traço da freada (foto sim1.png);
  Apple TV «Apple Cinema (4)»: instalar-na-appletv.sh rc 0 (Release, instalado e aberto); md5 cerebro-tv.js no .app = worktree 342881c7….
- OBRA ENCERRADA. Nada a migrar (Apple TV = app local; p1box não mexido).
