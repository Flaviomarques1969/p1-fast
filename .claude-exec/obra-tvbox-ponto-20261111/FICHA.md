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
