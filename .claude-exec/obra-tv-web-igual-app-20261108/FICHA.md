# OBRA — TV do navegador (p1box.vercel.app/tv) igual à Apple TV (08/11/2026 ~18h30)

Pedido do Flávio (janela «P1BOX - TV do navegador desatualizada», ttys005, sessão imac-ca):
«https://p1box.vercel.app/tv/?tv=1&canal=cockpit-bubi-dev-appletv. esta versão no navegador está desatualizada com o tv box. atualize.»

## Regras já conferidas
- P1 Fast publica SEM a frase (carimbo-ambiente.py linha 843: decisão 07/11, painel p1fast-producao-direta-1403). Publicar faz parte da obra.
- Território reservado: p1box-tv-igual-app-1108 (mockup, web/command-box/carro-traseira, esta pasta, dist/p1box-tv).
- imac-77 (ttys004, «força G invertida»): conserto do G FECHADO, pode ir ao site (811827de7 + auto-save 29287db96). Não mexe no mockup.
- imac-54 (ttys009, «carro suave»): mockup e web/ livres para mim; carro de traseira/luzes/piso ESTÁVEIS; SeguidorSuave
  (0,20 s, amortecimento crítico, nunca passa do alvo) ainda em medição, não instalado na Apple TV; avisa se o valor mudar.
  O `M package.json` da worktree é dela (catraca smoke:tv-seguidor-suave) — NÃO tocar.

## Diferenças medidas (fotos em /private/tmp/claude-501/-Users-imac/b9e5bc98-9132-4c21-9298-1912bfb6cb30/scratchpad/comparar/)
- App (simulador F04A1F9D, sim-F04A1F9D-*-p.png) × site no ar (web-ar-p.png, 1920×1080, foto-tv.mjs bloqueia /api/room).
- Site no ar = commit 06011b3e1 (dpl_GavgmXZDvEZ8pniq1XDUamJn5RRJ, 17h25). Depois disso só o app mudou + cérebro do G.
- Arranjo do app (TelaGeral.swift linhas 90-130): quadro base 1468×761, k = min(L/1468, A/761). Blocos (x, y, w, h):
  cabeçalho 2.2,0,1464.7,98 · glass tempo G 176,5,634,88 · VOLTA em vidro 3D 0,102,151,74 · coluna VOLTAS 0,182,151,572 ·
  vídeo 157.6,99.5,512,288 · nuvem G 483,154,178.6,178 · números Força G 414.9,105,250.9,46 ·
  POSIÇÃO NA PISTA 157.6,391,512,29 (SUBIU para entre vídeo e mapa) · mapa 157.6,423,512,331 ·
  quadro curvas 682.4,102,783.6,467 · faixa volta inteira 682.4,577,783.6,177; faixa das visões + cartão Stint embaixo (TelaVisoes.swift).
- No site e NÃO no app: botão VOLTAR por cima da marca «P1 FAST BRASÍLIA» (sobrepõe); linha «ÚLTIMO PLANO» dentro do quadro;
  «ONDE MAIS PERDEU» pequeno; posição embaixo do mapa com cabeçalho/rodapé de texto.
- No app e NÃO no site (grep no mockup = 0): cartão grande «VOLTA N» (VoltaGlass); barra de freada vertical à esquerda do
  mapa + «CURVA / PISOU / FREADA / KM/H» (BarraFreadaView/NumerosFreadaView, linhas 500-616); «Melhor oportunidade de melhorar»
  em vermelho grande; etiqueta «MAIS PERDEU» na curva; colunas do quadro com fundo dourado/cinza inteiro; «CÂMERA AO VIVO»;
  cartão «Stint N voltas · sem parada · data» ao lado das visões; carro de traseira na faixa de posição (foto
  ios/p1fast-tv/Sources/carro-traseira.png + carro-traseira-freio.png, 480×370; luzes/chama em LuzDoCarro linhas 995-1043;
  piso em perspectiva PisoCorrendo 1084-1205; EsteiraDoPiso 1058; SeguidorSuave.swift).
- Cérebro: lado-do-g.js (novo) + cerebro-gps-tv.js mudaram depois da publicação (G invertido) — entram no pacote sozinhos (o
  montador segue os imports).

## Como publicar (montador segue imports/fetch/script src; NÃO segue <img src> nem url() de CSS)
- Imagem nova: carregar por `fetch('/web/command-box/carro-traseira/<arq>.png')` (o montador pega pelo padrão fetch e reescreve
  /web/ → /tv/web/) e criar objectURL; ou SVG/canvas.
- Pacote de cópia limpa: `git archive HEAD` numa pasta temporária; `node tools/montar-p1box-tv.mjs` (base padrão
  .claude-exec/p1box-ar-20261027 — a cópia do ar é RECUSADA como base); prévia `npx vercel deploy` em dist/p1box-tv;
  `node tools/conferir-p1box-no-ar.mjs`; promover (antes = dpl_GavgmXZDvEZ8pniq1XDUamJn5RRJ; voltar:
  `npx vercel promote dpl_GavgmXZDvEZ8pniq1XDUamJn5RRJ --yes` em dist/p1box-tv); anotar em .claude-exec/PLANO-MIGRACAO-PRODUCAO.md.
  Se o filtro barrar a promoção, entregar a linha com «!» a ele.
- Travas antes de publicar: os smoke:tv-* um a um + smoke:arquitetura + smoke:montar-p1box-tv (schema-parity falha antiga, triada).

## PRÓXIMO PASSO
1. Ler TelaVisoes.swift (cartão Stint), VoltaGlass/ColunaVoltas (252-358), BarraFreada/NumerosFreada (500-616), QuadroCurvas/LinhaCurva
   (1206-1576) e o bloco pv-arranjo do mockup (grep -n "pv-arranjo"; ~linha 10547) — portar em CSS/JS no mockup, peça por peça,
   começando pelo arranjo (posições do app em % de 1468×761) e pela faixa de posição com carro/luzes/piso/seguidor suave.
2. Foto 1920×1080 local (servidor 5207 da imac-77 serve a worktree: http://127.0.0.1:5207/_design-reference/mockup-command-box-vista-piloto.html?tv=1&canal=cockpit-bubi-dev-appletv)
   × foto do simulador F04A1F9D (xcrun simctl io F04A1F9D-698E-442A-B1D2-21BBDC638C00 screenshot) até bater.
3. Commit só dos meus arquivos (nunca package.json da imac-54), travas, publicar, abrir a aba do site no Chrome dele.

## RETOMADA 1108-1845 (08/11 ~19h) — conferido agora × passe
- Passe bate: território p1box-tv-igual-app-1108 vivo (ttys005); nenhum código alterado; auto-save do repo segue commitando (a7c30a6b9 18:44).
- Dados vazios no site ≠ defeito: o app guarda as voltas desde que abriu; a página web zera ao recarregar. Comparar só desenho.
- Travas smoke:tv-* que leem o mockup são de TEXTO (imports, nomes de função); nenhuma confere data-qc="volta", qc-plano, qc-perda nem posição em %.

### Mapa do mockup (linhas de hoje)
- Seleção de modo: linhas 21-36 (padrão TV = premium + pv-arranjo). escalar(): ~10070-10092 (pv-arranjo: 1412 × (720+52)).
- CSS núcleo TV: ~8715-8960 (.tv-faixa, .tv-quadro/.qc-*, .tv-posicao/.ps-*, .tv-nuvem, .tv-forca-num, .tv-glass). pv-arranjo: ~10544-10580.
- Laço de pintura quadro(): ~9178-9218 (s = snapshot; window.__tvGps.blocos = blocos.pacote(...); desenharQuadro/Posicao/Nuvem/ForcaNum/Glass).
- desenharQuadro: ~9284-9330 (topo tem célula VOLTA; linha qc-plano; qc-perda «Onde mais perdeu»; qc-pe com legenda MELHOR=…).

### PLANO DE PORTE (decidido): UMA camada nova no FIM do mockup («ARRANJO DO APP 08/11»), style + script, só em html.modo-tv.pv-arranjo
1. Palco 1468×761 (escalar novo: k = min(W/1468, (H−hb−faixa visões)/(761+faixa))); blocos em % de 1468×761 com os números da seção «Diferenças medidas».
2. Some o VOLTAR na TV (grep "VOLTAR" no mockup — ainda não achei de onde vem).
3. Cabeçalho do app: marca 166 de largura (P 1 · F A S T 8 · B R A S Í L I A 13 fino · 5.384 m 15 ouro), células a partir de x 817,8, 96×49, rótulo 11,5 / valor 21.
4. Glass tempo G: rótulo 11, linhas 13,5 (altura 21), barra 8, texto 344 à direita.
5. VOLTA em vidro (novo, 0,102,151,74): «VOLTA» 11 semibold ouro .85 + número 48 heavy com 6 cópias descendo (0,45/0,7 por passo; escuras #33270E, perto #8A6E33), gradiente branco→#F0DCA0→ouro; fundo vidro (branco .14 → #0E1118 .9 → #05070B .96, reflexo metade de cima), fio ouro .95→.25, raio 10, sombra. Lê blocos.quadro.volta.n.
6. VOLTAS: V 12 mono ouro .7 (.38 a fazer), tempo 18 semibold (melhor #3FE08C; descarte creme .45 riscado), Δ 13,5 embaixo à direita (verde ≤0, creme #EAD9A0 <0,1, laranja #FFB347).
7. Quadro das curvas (app): topo SEM célula VOLTA (Tempo 108 · Δ 112 · Velocidade 86 com «km/h» 10 · Última 72 · Melhor 72 · quadrante vel), SEM linha do plano;
   cabeçalho CURVA + ENTRADA/FREADA/VMin/SAÍDA/TEMPO s (sem unidades), 28 alto, 8,5 #A7ADB8; geometria margem 12 · nome 172 · tag 42 · vaga Δ 46 · recuo 6;
   fundo das colunas atrás de cabeçalho+linhas: ENTRADA e VMin ouro .13, FREADA e SAÍDA branco .045, fio ouro .4 à esquerda de TEMPO;
   linha: nome 12 bold, sub 9,5 só «passando agora[ · ao vivo]» / «aguardando» / «é a referência», cápsula «MAIS PERDEU» 7,5 bold vermelha (fundo .16);
   Melhor 12,5 medium #86C9A2 (altura 15) / Última 16,5 semibold (TEMPO 18) (altura 21); Δ em cápsula 10,5 bold com fundo da cor .15 (REF = chip contornado);
   brilho da esquerda (agora ouro .13→.04→0; mais perdeu vermelho ×0,7); barra 3 px à esquerda; barrinha deitada do Δ na coluna TEMPO (centro; esquerda verde ganhou, direita vermelho perdeu; comprimento |Δ|/maior Δ × metade).
   «Melhor oportunidade de melhorar» (54 alto): traço vermelho 2 px + título 15 semibold vermelho + frase 17 (negrito até «:»).
   pé: acelera/freia + «Falta para a ideal nas curvas X s · Ideal pelos trechos m:ss,d» (8,5) — SEM a legenda MELHOR=/ÚLTIMA=.
8. Barra de freada: importar barraDaFreada de /web/command-box/cerebro/barra-freada.js, rodar sobre o mesmo snapshot s do quadro(); barra 52 de largura à esquerda do mapa,
   altura toda (padding 6/2); eixo de baixo p/ cima (300 m + 30 m depois do ápice), faixa esquerda = melhor (fundo #86C9A2 .30), direita = agora (#282D34 .85),
   réguas a cada 100 m, ápice ouro, vermelho com largura = min(1, −G/1,2), risco grosso pisou / fino soltou, contorno vermelho freando.
   Números (canto de cima à esquerda do mapa, 8 de folga): nome da curva 9 bold #7D8491; PISOU / FREADA / KM/H rótulo 7 bold, agora 15,4 bold branco, melhor 11,2 #86C9A2.
   FALTA LER: barraFreadaVisivel em MapaGeral (TelaGeral.swift ~660-790).
9. Posição na pista (157,6,391,512,29): carro de traseira (fotos ios/p1fast-tv/Sources/carro-traseira.png e -freio.png, 480×370) com 36,65 de altura × 47,55,
   piso em perspectiva (zebra 12, topo 0,70, altura 27, rodas em 26,5), luzes (lanternas e chama), seguidor suave 0,20 s (SeguidorSuave.swift, mola crítica).
   Fotos copiar para web/command-box/carro-traseira/ e carregar por fetch() → objectURL (o montador só segue fetch).
10. FALTA LER: FaixaVolta (TelaGeral.swift 1577-1741), TelaVisoes.swift (FaixaVisoes 59-117 e QuadroStint 118-175, cartão Stint ao lado das visões).

## RETOMADA 1108-1851 (08/11 ~19h) — conferido agora × passe
- Passe bate: território p1box-tv-igual-app-1108 vivo (ttys005); NENHUM código meu alterado ainda.
- NOVO: `M ios/p1fast-tv/Sources/TelaGeral.swift` é da janela «carro suave» (imac-54, 18:53, sem reserva): pista proporcional ao carro
  e piso em METROS. Portar o carro/piso da versão do ARQUIVO no momento do porte e avisá-la no fim. Números de hoje:
  PisoCorrendo.margem 12 (era zebra) · escalaNoTopo .70 · altura 27 · linhaDasRodas 26,5 · larguraPistaM 12 · zebraM 1 · blocoZebraM 1,2 ·
  cameraM 17 · CarroTraseira.aumento 1,35 (altura 27,15×1,35, largura ×480/370) · larguraM 1,608 · pontosPorMetroNasRodas = largura/1,608 ·
  meiaPistaNasRodas = 6 m × essa régua → x(frac) = largura/2 + frac·meiaPistaNasRodas·k · fantasma 6·k em y 24·k · carro em y (26,5 − altura/2)·k ·
  grama #14241A→#1B3022→#21392A com cortes de 3 m (preto .16) · zebra branca #F4F4F2 + blocos #D7262E · asfalto #5C616D→#42464E→#30353C,
  faixas alternadas preto .13, 360 grãos (claro .13 / escuro .22, esticam com km/h/3,6/60), 10 marcas de pneu (preto .14, volta 15 m),
  emendas a cada 3,6 m (branco .14); máscara: transparente no topo até 24%. Esteira: metros += (kmh_ant + kmh)/2/3,6·dt (dt ≤ 0,1 s), km/h
  seguido pelo SeguidorSuave. Legenda «esquerda/direita» 6,5 mono .5 nos cantos de CIMA (offset −18). Pisca 0,25 s (verde e chama).
  LuzDoCarro: foto -freio por cima ao frear; halos vermelhos (57.4,169.4,13·1,35)(421,169.8,13·1,35)(135.6,36.8,9·1,35)(341.8,36.8,9·1,35);
  chamas azuis (45.7,279.8)(45.7,307.1)(434.5,279.9)(435.1,307) 6,8·1,35; força: freio |gl|/0,9, acel gl/0,35, senão .25 (mín .35 aceso).
- SeguidorSuave (JS a portar): omega = 2/0,20; buraco > 1 s ou sem valor = pula para o alvo; temp = (vel + ω·dif)·dt; decai = e^(−ω·dt);
  novo = alvo + (dif + temp)·decai; vel = (vel − ω·temp)·decai; passou do alvo = alvo e vel 0; assentou = |v−alvo|<0,0005 e |vel|<0,0005.
- LIDO E RESOLVIDO (era FALTA LER):
  · MapaGeral: barra da freada só existe com pista desenhada (pontos > 1); números da freada com 8 de folga no canto de cima à esquerda do
    mapa; bolinha do carro no mapa também anda por SeguidorSuave; mapa premium SEM zebras (saíram 08/11) — o site no ar ainda mostra
    zebras vermelhas/brancas na pista do mapa e o rótulo verde «AO VIVO» dentro do mapa: tirar os dois na TV.
  · FaixaVolta do app = a FX do mockup (mesmas constantes 200×100, V0 2…D1 96, 60–180 km/h, cabeçalho 20, nomes 11, pé 8): só posição muda.
  · TelaRaiz (TelaVisoes.swift): margemLado 2,8% de CADA lado; e = min((W − 2·0,028·W)/1468, H/(761+52)); quadro no topo centrado na
    altura que sobra; faixa das visões 6·e abaixo, 42·e de altura. FaixaVisoes: «VISÕES» 9 semibold tracking .18 #texto3, pílulas mín 168,
    padding 10×22, texto 13 (ativa semibold #F0DCA0, senão medium), SEM o número da tecla; QuadroStint encostado à direita (máx 336·e), só na
    visão geral: «Stint» 13 semibold ouro + conteúdo 12 #A7ADB8 (voltas em negrito #EEF1F5; «dd/mm · não é de hoje» itálico #7D8491;
    hoje: «volta N de M · faltam F» + «box na volta X» #F2B33D), altura 42, raio 10, fundo branco .07→.015, fio ouro .30.
  · VOLTAR do site = `<a class="cb-voltar" id="cbVoltar">` (mockup ~8585-8600), position:fixed, sem regra de TV → `html.modo-tv .cb-voltar{display:none}`.
- Mapa do palco do site: `html.modo-tv .stage` (~10040) = fixed, translate(-50%,-50%) scale(--tv-escala); pv-arranjo (10544) só troca a
  largura para 1412 e top --tv-cy; escalar() em ~10073. Blocos: header = .b-header [data-block-id="header"] (3525); VOLTAS =
  [data-block-id="stint-bar"] (3953); vídeo/mapa por data-block-id; .tv-quadro/.tv-faixa/.tv-posicao/.tv-nuvem/.tv-forca-num/.tv-glass
  criados por elTv() como irmãos do hud. Laço quadro() a cada 250 ms publica window.__tvGps.blocos (pacote) e window.__tvGps.ultimo
  (snapshot); laço de 40 ms chama desenharPosicao(blocos.posicao(sPos)).
- DECISÃO DE CÓDIGO (minha): a camada nova (fim do arquivo) lê window.__tvGps.blocos / .ultimo num setInterval próprio de 250 ms e
  pinta peças NOVAS (quadro do app, VOLTA em vidro, coluna, barra da freada via barraDaFreada(window.__tvGps.ultimo), Stint); as velhas
  somem por CSS só em html.modo-tv.pv-arranjo. Para a faixa de posição no compasso do GPS: UMA linha no laço de 40 ms
  (`window.__tvGps.posicao = p`) e um requestAnimationFrame na camada nova (carro + piso + seguidor). Palco: 1468×761 com a margem 2,8%.

## RETOMADA 1108-1902 (08/11 ~19h05) — conferido agora × passe
- Passe bate: território p1box-tv-igual-app-1108 vivo (ttys005); NENHUM código meu alterado ainda; `M TelaGeral.swift` segue da janela «carro suave».
- Sigo do PRÓXIMO PASSO item 2: escrever a camada «ARRANJO DO APP 08/11» no fim do mockup.
