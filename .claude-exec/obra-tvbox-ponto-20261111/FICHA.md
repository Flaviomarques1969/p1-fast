# OBRA — TV box: Ponto ideal novo na Apple TV (e no p1box) — 11/11/2026

Pedido dele (11/11 ~10h, depois de ver a entrega dos botões): «mas na tv box está uma versão antiga totalmente
desatualizada» + «me refiro ao tv box». TV box = o app NATIVO na Apple TV do box (decisão de 06/11; ios/p1fast-tv) e a
TV web do p1box (/tv/). No P1 não existe produção nem frase (regra 07/11): publicar é parte do trabalho.

## Estado conferido (11/11 ~10h30)
- Código da tela nova: commit 192b9f20f (botões «5 melhores» | «5 últimas» na tela única «Curva inteira»), provado em DEV
  (medição 9 VALE, catracas 166/0 · 127/0 · 70/0 · tv-app rc 0).
- APPLE TV («Apple Cinema (4)», devicectl 1141E663-769C-5786-B3B1-58146AD26722, available/paired): último build
  10/11 17:18 (/var/folders/ss/dwyhpt3x077377bznnz3ftpm0000gn/T/p1fast-tv-dd-build.txt). O app desenha o Ponto ideal em
  SwiftUI (ios/p1fast-tv/Sources/TelaPontoIdeal.swift, 828 linhas) = ESPELHO da tela ANTIGA (mapa, Calor, camadas, G ideal).
  Perfil grátis vence ~13/11 (instalar de novo renova).
- O que o app NÃO tem (medido por git diff do último commit do app 4f88b3eb7 até HEAD): só o Ponto ideal — a web mudou
  curva-inteira-tela.js (+354) e o mockup (+23). As outras visões não mudaram na web desde então.
- O pacote do cérebro do app (ios/p1fast-tv/Resources/cerebro-tv.js, gerado por ios/p1fast-tv/tools/empacotar-cerebro.mjs a
  partir de ios/p1fast-tv/tools/entrada-cerebro.js) NÃO leva cerebro-curva-inteira.js. A web monta assim
  (mockup linha ~11344): C = curvaInteiraDoPacote(pagina, FRci, P) e htmlCurvaInteira(C, i, { ponto: P, modo: ciModo }).
- P1BOX: PRÉVIA pronta e conferida (dpl_E61ZiMD58s5BzerfgyfKV6D11o1t, https://p1box-8m2smfb1z-flaviomarques-6007s-projects.vercel.app):
  119/119 sha1 = pacote de 192b9f20f, 2 controles reprovaram → APROVADO. Promoção BARRADA pelo filtro do Claude Code
  («Production Deploy») → linha «!» para ele. AR DE ANTES = dpl_AH8P51r8NbJvFSau4SQzkfkxzQN8 (a mesma para a qual ELE voltou
  em 10/11 17h3x, motivo não registrado). Pasta do pacote: /private/tmp/claude-501/-Users-imac/7b97f9ff-828f-4739-9acd-de3c7c487fa6/scratchpad/arq-192b9f20f/dist/p1box-tv
  (tem .vercel). Anotado em .claude-exec/PLANO-MIGRACAO-PRODUCAO.md.
  Linha para ele: ! cd /private/tmp/claude-501/-Users-imac/7b97f9ff-828f-4739-9acd-de3c7c487fa6/scratchpad/arq-192b9f20f/dist/p1box-tv && npx vercel promote https://p1box-8m2smfb1z-flaviomarques-6007s-projects.vercel.app --yes
  Depois que ele promover: conferir-p1box-no-ar.mjs <dpl novo> <pasta> (119/119) + GET /tv/web/command-box/curva-inteira-tela.js = 200.

## Plano do app (próximos passos)
1. Cérebro: em entrada-cerebro.js, a resposta de ponto() passa a levar `curva` = curvaInteiraDoPacote(pagina da frenagem,
   frenagem, P) (no dia sem carro: as fontes do dia, como fontesDoPontoDoDia da web); regerar cerebro-tv.js com
   empacotar-cerebro.mjs; provar com ios/p1fast-tv/tools/provar-cerebro.mjs + npm run smoke:tv-app.
2. Swift: TelaPontoIdeal.swift vira o espelho de curva-inteira-tela.js (3 colunas: ESQUERDA formato da freada 3D melhor ×
   feita + 5 números + ideal teórico; MEIO onde freou × quanto custou, curva rápida × saída forte, passagens; DIREITA onde o
   tempo vaza + ROLAGEM) + botões «5 melhores» | «5 últimas» (regra alternarModo: o único ligado não desliga; só últimas =
   melhor na 1ª coluna). Guardar o arquivo antigo em _versoes/ antes. Ler curva-inteira-tela.js inteiro (lido até a linha 359).
3. Simulador tvOS sem janela: foto × foto da web (mesma sessão 31/10), controle remoto (XCUITest, molde em
   .claude-exec/obra-appletv-replay-20261109/prova-controle-remoto/).
4. Instalar: .claude-exec/obra-appletv-20261102/instalar-na-appletv.sh 1141E663-769C-5786-B3B1-58146AD26722 <udid>
   (udid: xcrun devicectl list devices --json-output). Se «no Info.plist» em LiveKit: apagar p1fast-tv-dd INTEIRO.
5. NÃO apagar web/command-box/layout-ponto-ideal.json (o app ainda o leva no pacote).

## RETOMADA 1111-1023 (11/11, após /clear)
- Passe diz: promote do p1box com ele (linha «!»); app não mexido. Conferido agora: `vercel inspect p1box.vercel.app` = dpl_AH8P51… (ar de antes) → ele ainda não rodou. Território p1fast-tvbox-ponto-1111 vivo nesta janela (ttys008). Sigo do passo 1 do plano do app (cérebro).
- 11/11 ~11h: CÉREBRO FEITO E PROVADO — entrada-cerebro.js: ponto() e replayTique 'ponto=' devolvem { versao, pacote, curva } (comVersaoECurva; curva = curvaInteiraDoPacote(fr.pagina(), FR, P)); pontoRecente com guardarFontes + curvaDoDia (fontesDoPontoDoDia). Pacote regerado (impressão 9b2308f9ca19bef4; 3 ocorrências de curvaInteiraDoPacote; antes em cerebro-tv.js.antes-20261111). provar-cerebro.mjs +4 provas (Curva inteira do app = fonte, versão vista não reenvia, controle menos voltas) → RESULTADO 102/102 APROVADO.
- SWIFT ESCRITO, AINDA NÃO COMPILADO: Sources/CurvaInteira.swift (decodificação provada com o pacote real 31/10 via swiftc: 7 curvas, top 3, rolagem 7; pacote vazio também), Cerebro.swift (RespostaPonto/RespostaPontoRecente.curva), ModeloTV.swift (curva/curvaViva/curvaRecente; cópia em _versoes/ModeloTV-antes-20261111.swift), TelaVisoes.swift (passa curva:), TelaPontoIdeal.swift REESCRITO = espelho de curva-inteira-tela.js (antiga em _versoes/TelaPontoIdeal-camadas-antes-20261111.swift).
- CATRACA A REFAZER: tests/node-smoke-tv-ponto-ideal.mjs mede o app pela tela ANTIGA (appInvertido l.236, appModos l.305, appRolagem l.378, appUlt l.428, appTeo l.461, corIdeal l.478 — todos leem swiftB/swiftTela12 = TelaPontoIdeal.swift). Trocar por seção nova «app = tela única» (botões 5 melhores/5 últimas abrem ligados, único ligado não desliga, eixo B invertido (e.sAte - v)/(e.sAte - e.sDe), vermelho FF5A4E igual a curva-inteira-tela.js, sem Calor/mapa/CamadasPonto, lê curva do pacote) com controles. Cópia da catraca em _versoes/node-smoke-tv-ponto-ideal-antes-20261111.mjs. Checagens de Cerebro.swift (GIdeal) e ModeloTV (l.626) seguem valendo.
- Amostra real do pacote: /private/tmp/claude-501/-Users-imac/9d44cea5-60cf-4c1a-8d59-8fa3066fcb1a/scratchpad/curva-31-10.json (gerador amostra-curva.mjs ao lado).

## RETOMADA 1111-1040 (11/11, após /clear)
- Passe diz: cérebro provado 102/102; Swift escrito e não compilado; p1box ainda no ar de antes. Conferido agora: `vercel inspect p1box.vercel.app` = dpl_AH8P51… (ele ainda não promoveu); auto-save 4bb9c2de1 (10:39:57) levou cérebro/Swift, só TelaPontoIdeal.swift e esta FICHA modificados depois; território p1fast-tvbox-ponto-1111 vivo nesta janela (ttys008). Sigo do passo 1 do PRÓXIMO PASSO: compilar para o simulador tvOS.
- 11/11 ~11h10: SIMULADOR — compila (build3 e build4 em scratchpad b62118bb…/build*.txt: BUILD SUCCEEDED; script $S/compilar-sim.sh com destino id A12A773C-9F2D-4A33-AAA8-EB64FE92C42C, porque o «generic/platform» compila x86_64 e o LiveKit do simulador só tem arm64). Conserto: struct Quadro da tela renomeado QuadroCI (colidia com Quadro do Cerebro.swift).
- CATRACA node-smoke-tv-ponto-ideal.mjs: a janela «P1FAST - rolagem × força lateral» (imac-80, território p1fast-rolagem-lateral-1111) reservou o arquivo e depois SOLTOU para mim; tirei as 15 checagens do desenho antigo do app (5 reprovavam + 10 controles delas), mantendo as mudanças dela (painelBate com RL, RLcheio). Resultado: 113 ok, 0 falhas. Cópia antes: _versoes/node-smoke-tv-ponto-ideal-com-rolagem-lateral-1105.mjs.
- ROLAGEM PONDERADA (conta e web da imac-80, fechadas) espelhada no app: CurvaInteira.Rolagem ganhou somaTotalS, ponderada, Curva.medianaTotalS; PainelRolagem: «custando» no topo, faixa hachurada (struct Hachura) até medianaTotalS, escala com medianaTotalS, item «▨ apontando na força lateral (não custa)» no rodapé; «de X s» (.cif-x4) fica fora porque a web o esconde na caixa estreita da TV. Cópias antes: _versoes/*-antes-rolagem-lateral.swift. Números dela p/ conferir no app (31/10): 1º "S" 0,34 s de 1,8; Placar 0,24 de 2,0; soma 1,42 s de 9,72 s.
- RÉGUA NOVA DO APP (a escrever): tests/node-smoke-tv-app-ponto-tela-unica.mjs (reservado; entra em smoke:tv-app no package.json, livre). Desenho: (a) swiftc (molde node-smoke-tv-seguidor-suave.mjs) roda ModoVoltas/voltasDaPisada/papelDe extraídos do TelaPontoIdeal.swift (sem «private») + struct PontoIdeal do Cerebro.swift + CurvaInteira.swift, contra alternarModo/MODO_PADRAO (import da web) e voltasDaPisada/papelDe da web (fatia + new Function, com modoDe), com P (31/10) e P60 (multiplicarParaTeste), 3 modos × feitas [null, melhor, última fora das 5, válida fora das duas, inválida, 9999]; inicial() rodando o binário com -ponto-modo cinco|ultimas; decodificação da Curva inteira real (curvaInteiraDoPacote) comparada com o JS; controles como variantes renomeadas no MESMO binário (alternando sem a trava, frente sempre as 5, abre só cinco, chave trechos trocada). (b) da FONTE web: cores (VERDE/LARANJA/OURO/IDEAL/CEU/FUNDO → CI.verde/laranja/ouro/teorico/ceu/fundo, e COR_PAPEL), rótulos dos botões de botoesDasVoltas, eixo B (e.sAte - v)/(e.sAte - e.sDe), textos visíveis (literais da web depois de «>», tirando os que o CSS esconde com {display:none} nas regras @container — .cif-x4 e .cif-nota de [data-ci='freada'|'vaza']: triagem 11/11 = 3 «régua errada» escondidos na TV + 2 «app atrás» custando/apontando, já espelhados), campos que painelRolagem lê de RL/c declarados no Swift; sem CamadasPonto/"calor"/"Ideal teórico"; TelaVisoes passa curva: modelo.curva. Cada régua com controle.
## RETOMADA 1111-1103 (11/11, após /clear)
- Passe diz: régua nova do app não escrita; cérebro não regerado; p1box no ar de antes; nada commitado. Conferido agora: `vercel inspect p1box.vercel.app` = dpl_AH8P51… (ele não promoveu); tests/node-smoke-tv-app-ponto-tela-unica.mjs não existe; auto-save ed324f25f (10:59) levou CurvaInteira/catraca, só TelaPontoIdeal.swift e esta FICHA modificados depois; território p1fast-tvbox-ponto-1111 vivo (ttys008). Sigo do passo 1: escrever a régua nova.
- 11h1x: aviso da imac-80 (foto dele 11h07: a Apple TV da sala ainda mostra Calor/mapa/A/B) → INSTALAR passa à frente. Cérebro regerado (impressão 6d1af8796f1d5e8d; antes em _versoes/cerebro-tv.js.antes-rolagem-lateral) → provar-cerebro 102/102 APROVADO. 1ª instalação: BUILD FAILED «no Info.plist» no LiveKit (o caso anotado) → apaguei p1fast-tv-dd inteiro (831 MB de cache) e rodei de novo (scratchpad d1c677de…/instalar2.txt).
- RÉGUA NOVA escrita: tests/node-smoke-tv-app-ponto-tela-unica.mjs. 1ª rodada 36 ok/6 falha → triagem: 6 «régua errada» (4 ordem das chaves do dicionário Swift; 1 «pista» só dentro dos textos; 1 a Curva sintética de 60 não traz freada passagem a passagem → papéis só em 31/10), 0 «app errado». Depois: 43 ok, 0 falha (scratchpad d1c677de…/regua2.txt). Entrou em smoke:tv-app (package.json).
- 11h1x INSTALADO na Apple TV «Apple Cinema (4)» (instalar2.txt: BUILD SUCCEEDED Release · perfil inclui a TV · instalado · aberto). Conferência do .app instalado: sha1 cerebro-tv.js = repositório (f1c64505…); binário com «Onde o tempo vaza» e «apontando na for…» (string curta ≤15 bytes o Swift guarda dentro da instrução, `strings` não acha — não é ausência). imac-80 avisada.
- 11h2x pergunta dele: «o app do celular / tela do piloto, você não mexeu?» → conferido: git diff 192b9f20f.. em ios/p1fast-ios, web/cockpit e _design-reference/versions = vazio; nenhum commit de 11/11 ali (último 07/11 19:09); as 2 peças web que mudaram hoje só são importadas pela TV (command-box + p1fast-tv). Provas do cockpit rodadas: 16/0, 17/0, 23/0, 13/0, 24/0, 45/0, 4/0, 11/0, curva pela linha APROVADO, rotação rc 0, celular-só-transmite 11/0.

- FALTA DEPOIS: regerar ios/p1fast-tv/Resources/cerebro-tv.js (tools/empacotar-cerebro.mjs; a conta da rolagem mudou) e rodar provar-cerebro + npm run smoke:tv-app; foto no simulador × web; XCUITest do controle; instalar na Apple TV; commit; responder imac-80 que o app espelhou.
