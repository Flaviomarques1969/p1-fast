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

### 1108-1902 — lido nesta rodada (NÃO reler o Swift; tudo que falta para escrever está aqui e nas seções acima)
- Palco do site HOJE: `.stage` 1280×720 base; pv-arranjo (linha ~10544) só troca width 1412 e top --tv-cy; escalar() linhas ~10073-10092
  (pv-arranjo: ev = min(W/1412, (H−hb)/(720+52)); --tv-cx = W/2; --tv-cy = (H−hb−52ev)/2). Posições dos blocos vêm do objeto de
  layout (linha ~3986, "header": {x:0,y:0,w:100,h:8}) como estilo em linha → sobrescrever com !important.
- DECISÃO: editar o escalar() NO LUGAR (ramo pv-arranjo): e = min((W − 2·0,028·W)/1468, (H−hb)/(761+52)); cx = W/2; cy = (H−hb−52e)/2
  (bate com o app: topo = (H − 761e − 52e)/2). `.stage` pv-arranjo = 1468×761. Na camada nova, posições em PX do palco (left:157.6px…),
  não em %. Visões: left cx−734e, width 1468e, top cy+380,5e+6e, altura 42e. Selo AO VIVO do app (SeloCurto) fica DENTRO do quadro,
  canto de cima à direita, 14 pt do topo e 18 da direita → right: calc(2,8vw + 18px), top: cy − 380,5e + 14px. Replay: 706/360 → 734/380,5.
- Tamanhos atuais (px do palco) que já batem com o app e só mudam de lugar: vídeo 512×288, quadro 783,6×467, faixa 783,6×177, nuvem
  178,6×178. Muda de tamanho: cabeçalho 1412×57 → 1464,7×98; glass 534×47,5 → 634×88; VOLTAS 95 → 151×572; mapa 512×313 → 512×331.
- Cabeçalho do site: .b-header > .brand(.b-mark/.b-name/.b-track-len) · .messages (some na TV com racebox) · .gap-fill · .health
  (grid 5×2, position absolute left 56% right 10%, .h-cell .h-key 7px/.h-val 13px; classes ok/warn/bad pintam verde/laranja) ·
  .vista-toggle (some na TV). App: marca 166 de largura (padding-left 8, fio ouro .18 à direita; P 1 · F A S T 8 medium tracking .32
  ouro .7 · B R A S Í L I A 13 thin .20 #F5F0E0 · 5.384 m 15 light .06 ouro; espaço 2), células a partir de x 817,8, 5 por linha,
  96×49 cada, padding-left 6, fio ouro .12 à ESQUERDA, chave 11,5 mono tracking .2 ouro .55, valor 21 medium mono #F5F0E0;
  fio de baixo ouro .18 1px. Chaves do app: BAT GPS T4000 5G RT / TEMP ALT HPA REC TIER (app mostra «—» menos GPS «Nsat»).
- Glass (app GlassTempoG): caixaOuro (fundo ouro .06→.012, raio 6, fio ouro .22), padding 3×10; cabeçalho 15 alto fonte 11 mono:
  «TEMPO DA VOLTA · PELA FORÇA G» tracking .2 ouro .8 + à direita «pé no fundo…FuelTech» creme .5; linhas 21 alto fonte 13,5 mono:
  rótulo 108 de largura (ATUAL/ÚLTIMA/MELHOR creme .62 + « V38» semibold creme, tracking .1), barra 8 alto raio 2 (acel #38BCFF, alívio
  #5B6270, freio #FF5A4E sobre creme .08), texto 344 à direita «acel N · alív N · freio N s» (cores acel/#9AA3B2/freio, números medium,
  « · » creme .7); sem linha: itálico creme .4. Vazio: «aguardando a 1ª volta com G do RaceBox» itálico 13,5 creme .4.
- VOLTA em vidro e COLUNA: ver item 5/6 do plano; coluna = caixaOuro fundo .03; «VOLTAS» 11 mono tracking .12 ouro .78, padding-top 8,
  gap 4, padding lateral 7; cada volta: linha 1 «V n» 12 mono ouro .70 (.38 a fazer) + tempo 18 semibold mono (d=round(s·10):
  m:ss,d) à direita; linha 2 à direita 13,5 mono: «melhor» se melhor, senão qcSinal(deltaS,2); padding-bottom 3, fio creme .07.
  Cor linha 2: melhor/≤0 #3FE08C, <0,1 #EAD9A0, senão #FFB347, sem delta creme .38. Dado = window.__tvGps.blocos.colunaVoltas.linhas
  (mesmo cérebro do app; {n, feita, tempoS, melhor, descarte, deltaS}).
- QUADRO do app (lido inteiro): fundo #0F1217→#0A0C10, raio 10, borda branco .16→.05 0,75; topo 60 alto, padding 0 17 9, gap 12,
  células (rótulo 7,5 semibold .22 #7D8491 + valor em caixa 36 alto alinhada embaixo): Tempo 108 (30 light) · Δ vs melhor (aqui) 112
  (30 light, cor ganhou ≤0/perdeu/rot) · Velocidade 86 (20 semibold + «km/h» 10 medium rot) · Última 72 (20 semibold) · Melhor 72
  (20 semibold #34D27F) · quadrante (igual ao do site, padding-top 6). Filete branco .11. Cabeçalho 28 alto, padding lateral 12:
  «CURVA» 8,5 semibold .2 #A7ADB8 padding-left 5 largura 214 (172+42); colunas ENTRADA FREADA VMin SAÍDA «TEMPO s» (un 8 medium rot)
  alinhadas à direita com padding-right 52 (46+6). Fundo das colunas atrás de cabeçalho+linhas (padding 12): 214 vazio, depois 5
  colunas iguais: 0 e 2 ouro .13, 1 e 3 branco .045, 4 transparente com fio ouro .4 (0,75) à esquerda. Linha (altura = repartida):
  nome 172 (padding 5/10; nome 12 bold .06 maiúsc., aguardando #AAB0BB; sub 9,5 — agora #F2B33D, sem última rot .7; cápsula
  «MAIS PERDEU» 7,5 bold .1 vermelho, 12 alto, padding 5, fundo vermelho .16); tag 42 («Melhor» #86C9A2 .85 15 alto / «Última» ou
  «Ao vivo»(#F2B33D) #A7ADB8 21 alto, 8 semibold .08, gap 1,5); 5 colunas: melhor 12,5 medium #86C9A2 (vazio regular #454B56) +
  vaga 46, altura 15; última 16,5 (TEMPO 18) semibold #EEF1F5 + vaga Δ 46 (Δ 10,5 bold em cápsula padding 4, 15 alto, fundo cor .15;
  REF = 8 bold .12 contorno ganhou .6), altura 21; recuo 6. Δ: ehRef→REF só no TEMPO; senão qcSinal; cor rot se bom 0 ou |dl| < (0,05
  se c>0 senão 0,5), senão bom·dl>0 ganhou / perdeu. Brilho: agora ouro(#F2B33D) .13→.04(42%)→0(80%); mais perdeu vermelho ×0,7.
  Barra 3 px raio 1,5 na esquerda (offset −12, vertical 6), sombra da cor .6 r5. Base: agora = trilho branco .07 2,5 alto + trilha
  (freia #FF5A4E / acel #38BCFF, sem pedaços = #F2B33D) × progresso; senão fio branco .07 0,5. Barrinha do Δ no TEMPO (não agora, não
  ref, |dl| ≥ 0,05, escala = maior |delta.tempoS| sem ref): 2 alto, padding lateral 8, metade = largura/2, n = max(4, min(1,|dl|/escala)
  ·metade), ganhou à esquerda do centro / perdeu à direita, sombra r3. Perda: filete + 54 alto padding 17: traço 2 vermelho (vertical 7),
  gap 12, título 15 semibold .04 vermelho, frase 17 #A7ADB8 com negrito #EEF1F5 até «:» (vazio itálico rot). Pé: filete + padding 17/5,
  8,5 rot: traço acel 10×2 «acelera» · traço freio «freia» … à direita somaIdeal (igual ao site, sem a legenda MELHOR=/ÚLTIMA=).
- Freada: import { barraDaFreada } de /web/command-box/cerebro/barra-freada.js sobre window.__tvGps.ultimo (o cérebro do site já
  guarda perfil: guardarVoltas true). Campos: escalaM, curva{nome}, agora/melhor {ok, freou, freando, pisouAntesM, soltouAntesM,
  distanciaM, kmhPisou, trilha[{a,g}]}. Barra (canvas 52 de largura à esquerda do mapa, padding 6 vertical/2 lateral): total = escalaM+30;
  y(a) = (clamp(a,−30,escalaM)+30)/total·altura; folga 3; melhor = metade esquerda fundo #86C9A2 .30, agora = direita #282D34 .85,
  raio min(3, l/2); réguas a cada 100 m branco .10; ápice y(0) ouro .75 1,2 alto; freio: pedaços #FF5A4E .95 largura l·min(1,−g/1,2)
  centrada; pisou risco 2 #EEF1F5; soltou (se não freando) 1 alto .7; freando = contorno vermelho 1,2. Números (8,8 do canto de cima à
  esquerda do mapa, depois da barra, gap 5): nome da curva maiúsc. 9 bold mono rot («FREADA» sem curva); PISOU/FREADA/KM/H: rótulo 7 bold
  mono rot + agora 15,4 bold mono #EEF1F5 e melhor 11,2 semibold mono #86C9A2 (gap 6); vazio «–»; FREADA agora = nil se freando.
  Só aparecem com pista desenhada. Mapa do app: fundo PlacaCarbono + radial escurecendo, raio 12, fio ouro .30, sombra.
- Números Força G (app): fundo rgb(2,3,10) .55 raio 8, padding 3×8; à direita: coluna (rótulo «Δ <CURVA sem "CURVA DA/DO ">» ou
  «Δ TRECHO» 6,5 semibold .18 creme .62; base «× melhor da regulagem|do carro|da sessão» ou motivo 5,5 .12 creme .42) + Δ 26 semibold
  (ganhou ≤0 / perdeu / rot) — dado q.deltaTrecho {ok, deltaS, curva{nome}, base, motivo}.
- Vídeo (app): fio ouro .12; selo em cápsula preta .7 (borda creme .18) 12 da esquerda/14 de baixo, bolinha 6, texto 8,5 medium mono .12.
- Visões/Stint: ver «TelaRaiz» na seção 1851 (já completo). Stint padding lateral 16, gap 10.

## RETOMADA 1108-1912 (08/11 ~19h15) — conferido agora × passe
- Passe bate: território p1box-tv-igual-app-1108 vivo (ttys005); nenhum código meu alterado; `M TelaGeral.swift` e
  `M tests/node-smoke-tv-piso-real.mjs` são da janela «carro suave» (não tocar). Sigo do item 2: escalar() + camada nova.

### 1108-1912 — feito nesta rodada (estado SEGURO, nada publicado)
- FEITO: escalar() do mockup editado no lugar (ramo pv-arranjo): ev = min((W − 2·0,028·W)/1468, (H−hb)/(761+52)); cy segue (H−hb−52ev)/2.
  ATENÇÃO: o CSS `.stage{width:1412px}` (linha ~10545) AINDA não virou 1468×761 — vai na camada nova (abaixo). Até lá o quadro sai um pouco menor.
- FEITO: fotos copiadas → web/command-box/carro-traseira/carro-traseira.png e carro-traseira-freio.png (480×370).
- Foto local COM DADO: `?tv=1&proposta=premium&replay-gps=21-06&speed=8` (gravação 21/06, linha ~9589); servidor 5207 vivo.
- Lido (não reler): header CSS linhas 106-240 (.b-header absolute, .brand width 13% / b-mark 8 / b-name 13 / b-track-len 15; .health absolute
  left 56% right 10% grid 5×2; .h-cell padding 0 11px, ::before barra verde ok; .h-key 7px; .h-val 13px margin-top 5; ok/warn/bad pintam cor).
  Coluna velha = [data-block-id="stint-bar"] pintada em ~9921 (pv-voltas) → ESCONDER e pintar a minha de blocos.colunaVoltas.linhas
  (já vem cortada em COLUNA_VOLTAS_LINHAS pelo cérebro, cerebro-tv-blocos-gps.js:474). barra-freada.js: export barraDaFreada(s), ESCALA_BARRA_M 300.
  KM_KMH_MIN = 3 exportado em cerebro-gps-tv.js:119 (piso parado abaixo disso). gLong em s.agora.gLong (cerebro-gps-tv.js:680) → força das luzes.
  Botões das visões: `<span class="k">` = número → `display:none`. Zebras do mapa premium = `g.pm-zebras` (fim do arquivo) → `display:none`.
  «AO VIVO» verde dentro do mapa: NÃO achei por grep — achar na foto local com JS (texto dentro de [data-block-id="mapa"]).
- DECISÕES DO CÓDIGO (prontas para escrever, camada no FIM do arquivo antes de </body>):
  · CSS px: header 2.2,0,1464.7,98 · video 157.6,99.5,512,288 · mapa 157.6,423,512,331 · glass 176,5,634,88 · nuvem 483,154,178.6,178 ·
    forca-num 414.9,105,250.9,46 · faixa 682.4,577,783.6,177 (blocos com !important; .tv-* sem). Somem: stint-bar, .tv-quadro, .tv-posicao, .cb-voltar.
  · .health: left 815.6px right auto width 480 grid 5×96 / 2×49, h-key 11.5 / h-val 21 #F5F0E0 (app não pinta ok/warn), fio ouro .12 à esquerda, sem ::before.
  · Glass por CSS só: .gl-h 15 alto fonte 11 · .gl-l 21 alto fonte 13,5 · .gl-n 108 · .gl-b 8 alto · .gl-s 344.
  · Selo ao vivo: top calc(cy − 380,5e + 14px), right calc(100vw − cx − 734e + 18px). Replay: left cx − 734e + 166e, top cy − 380,5e + 107e.
  · Visões: left cx−734e, width 1468e, top cy+386,5e, altura 42e; Stint = elemento fixo novo encostado à direita (right = 100vw − cx − 734e), máx 336e, some com .tv-fora-geral.
  · VOLTA em vidro: número em 2 camadas (sombra com text-shadow 6 cópias 0,45/0,7 + face com gradiente background-clip) — gradiente+text-shadow no mesmo span não funciona.
    Borda ouro: `background: <vidro> padding-box, linear-gradient(ouro .95→.25) border-box; border:1px solid transparent`.
  · Posição: canvas 512×29 (×dpr×e). ppm = 47,55/1,608 = 29,57 pt/m; pista ±6 m nas rodas, zebra +1 m; perspectiva pinhole D0 = 17 m:
    s(z) = D0/(D0+z), y = (s − 0,70)/0,30 · 26,5; listras no mundo (metros mod período) → y. Máscara alfa 0→1 até 24% da altura.
    Carro 47,55×36,65 centro y 8,17 (passa 10 pt para cima do vídeo — como no app). Seguidor suave ω = 10 no x e no km/h.
    Sem carro: texto p.motivo no meio (ex.: «fora da pista do mapa (box ou saída)»); «esquerda/direita» 6,5 mono .5 nos cantos de baixo (foto do app).
  · Freada: canvas 48×319 em (159,6, 429) + números em (217,6, 431); y(a) de baixo para cima.

## RETOMADA 1108-1921 (08/11 ~19h30) — conferido agora × passe
- Passe bate: território p1box-tv-igual-app-1108 vivo (ttys005); meu diff = só escalar() (1 linha) + fotos em web/command-box/carro-traseira/.
- NOVO: a janela «carro suave» já commitou (e266a007e 19:23): EsteiraDoPiso.paradoKmh = 3 (alvo < 3 km/h = 0 para o piso). Porto igual.
  TelaGeral.swift e o smoke do piso não estão mais modificados. `M .claude-exec/ultima-tarefa.md` é dela (não tocar).
- Sigo do item 2: camada «ARRANJO DO APP 08/11» no fim do mockup.

### 1108-1921 — lido nesta rodada (NÃO reler o Swift; a próxima janela ESCREVE a camada direto)
- Nenhum código novo nesta rodada (só esta ficha). Fotos de referência: comparar/sim-F04A1F9D-…-p.png (app) e web-ar-p.png (site no ar).
- PISO (PisoCorrendo, TelaGeral.swift 1108-1280, porte LITERAL para canvas 512×27): topo .70; meio = W/2; L = ppmBase = (47,549/1,608)/escalaNasRodas
  (escalaNasRodas = .70 + .30·26,5/27 = 0,99444); cam 17; alcance = cam·(1/.70 − 1); meiaM 6; foraM 7; bordaM = meio/(L·.70) + 1;
  escala(z) = cam/(cam + clamp(z,0,alcance)); linha(s) = H·(s − .70)/.30; resto(v,m) positivo; chao(z1,z2,xa,xb) = quadrilátero
  (meio + xa·L·s1, linha(s1)) → (xb,s1) → (xb,s2) → (xa,s2). Ordem: (1) grama nos 2 lados chao(0,alcance,±foraM,±bordaM) degradê vertical
  #14241A→#1B3022→#21392A + cortes de 3 m (z = −resto(andou, 6); passo 6) preto .16; (2) zebra branca #F4F4F2 chao(0,alcance,±meiaM,±foraM)
  + blocos vermelhos #D7262E de 1,2 m (z = −resto(andou, 2,4); passo 2,4); (3) asfalto chao(0,alcance,−6,6) degradê #5C616D→#42464E→#30353C;
  clip no asfalto: faixas 1,2 m preto .13 no mesmo compasso das zebras; 360 grãos (semente 20261108, r = r·1664525 + 1013904223 mod 2^32,
  prox = (r>>>8)/2^24; ordem x, y, claro>.5): z = resto(g.y·12,75 − andou, 12,75), pula z ≥ alcance; ret (meio + (2x−1)·6·L·s, linha(s),
  max(.6,.6k·s), (.55k + (H/.30/17)·(kmh/3,6/60))·s²) claro branco .13 / escuro preto .22; 10 marcas de pneu [(.07,.10,9)(.16,.62,13)
  (.29,.34,7)(.38,.85,11)(.47,.18,8)(.58,.55,12)(.66,.05,9)(.77,.74,14)(.86,.30,8)(.94,.90,10)]: comp = l·0,2; z = −comp + resto(y·15 − andou, 15);
  xc = (2x−1)·6; meia largura max(.4,.45k)/L; chao(z, z+comp, xc−l, xc+l) preto .14; emendas: ze = resto(−andou, 3,6) passo 3,6: ret
  (meio − 6·L·s, linha(s), 12·L·s, max(.6,.9k·s²)) branco .14; contorno do asfalto creme .10 max(.5,k); POR ÚLTIMO máscara alfa 0→1 até 24%
  da altura (destination-in). Esteira: alvo = parado ? 0 : max(0, kmh); alvoReal = alvo < 3 ? 0 : alvo; v = seguidor(alvoReal); metros +=
  (kmh_ant + v)/2/3,6·min(dt, 0,1); kmh = alvoReal ≤ 0 && v < .5 ? 0 : v. kmh = window.__tvGps.kmh (null sem dado fresco).
- FAIXA DE POSIÇÃO (PosicaoNaPista 881-997): piso 512×27 no topo do bloco; fileira do carro 18 alto com margem 12 dos 2 lados; x = 256 +
  frac·177,42 (6 m × 29,57); carro 47,55×36,65 centro y 8,174; sombra de contato elipse 51,35×4,9 preto .55 blur 1,6, centro y 25,9;
  sombra do carro preto .6 r3 (verde aceso = p.verde && pisca 0,25 s → sombra #3FE08C r4 + r8); opacidade .55 se c.alem; fantasma
  círculo 6 creme, contorno #02030A .85 1 px, y 24, .55 se alem (desenhado ANTES do carro); sem carro: texto (p ? p.motivo || 'sem posição'
  : 'aguardando o carro na pista') 7 mono tracking .1em creme .5, centrado na fileira; legenda «esquerda»/«direita» 6,5 mono tracking .08em
  creme .5 nos cantos de CIMA (y 0..9), atrás do carro; parado (sem dado fresco) = fileira inteira .45. Luzes (ponto(px,py) = ((px−240),
  (py−185))·36,65/370 a partir do centro do carro): foto -freio por cima com opacidade 1 quando fase 'freio'; halos vermelhos radiais
  #FF2A1F .85→0 nos diâmetros 17,55 (57.4,169.4)(421,169.8) e 12,15 (135.6,36.8)(341.8,36.8), opacidade .55 + .45·freando; chamas
  (45.7,279.8)(45.7,307.1)(434.5,279.9)(435.1,307) diâmetro 9,18 radial branco→#3FA9FF→#1560FF 0, sombra #3FA9FF r5,4, escala 1/.82 no
  pisca, opacidade = acelerando. freando = fase 'freio' ? max(.35, min(1,|gl|/.9)) : 0; acelerando = fase 'acel' ? max(.35, min(1, gl/.35)) : 0;
  sem gl = .35; parado = sem luz. Transição .12 s. Dado: p = blocos.posicao (p.carro{frac,alem}, p.ghost{frac,alem}, p.fase, p.verde, p.gl, p.motivo).
- BARRA DA FREADA (509-583): canvas 48×319 (bloco 52 com padding 6/2); total = escalaM + 30; y(a) = (clamp(a,−30,escalaM)+30)/total·H
  (0 em cima = 30 m DEPOIS do ápice… conferir: no app y cresce para baixo → o alto da barra é −30 m e a base é 300 m? NÃO: a foto do app mostra
  o ápice dourado perto de baixo → desenhar com y invertido se a foto não bater); folga 3; melhor = x 0, l (W−3)/2, fundo #86C9A2 .30; agora =
  x l+3, fundo #282D34 .85; raio min(3, l/2); réguas a cada 100 m branco .10 .5 alto; ápice y(0) ouro .75 1,2 alto; trilha: pedaço i..i+1
  largura l·min(1,max(0,−g/1,2)) centrada #FF5A4E .95; pisou risco 2 alto #EEF1F5; soltou (não freando) 1 alto #EEF1F5 .7; freando = contorno
  #FF5A4E 1,2. Só com pista desenhada. Números (canto de cima à esquerda da área da pista, +8/+8): nome da curva maiúsc. ('FREADA' sem curva)
  9 bold mono #7D8491; 3 linhas gap 5: rótulo 7 bold mono rot; agora 15,4 bold mono #EEF1F5 + melhor 11,2 semibold mono #86C9A2 gap 6,
  inteiro arredondado, vazio «–»; PISOU = pisouAntesM, FREADA = distanciaM (agora nil se freando), KM/H = kmhPisou.
  Mapa do app: pista no resto (W − 52) com o mesmo viewBox «meet» → no site: svg do .b-map com margin-left 52px e width calc(100% − 52px).
- VOLTA em vidro / COLUNA / STINT: lidos, batem com os itens 5/6 e «TelaRaiz» da ficha. Stint: «Stint» 13 semibold tracking .06em ouro +
  conteúdo 12 #A7ADB8: sem plano 'lendo…'; !tem 'nenhum plano gravado para este carro'; senão <b #EEF1F5>N voltas</b> · (box na a, b | sem
  parada) + (não é de hoje: «dd/mm · não é de hoje» itálico #7D8491 | hoje: «volta N de M» (ou «feitas F de M») + « · faltam F» e, com
  proximaParada, <b #F2B33D>box na volta X</b> + « (próxima)» ou « (em N)»). Peças separadas por gap 10.
- CSS do site a sobrescrever (lido): .tv-glass (8898-8914: .gl-h 8 alto 6,5 · .gl-l 11 alto 7,5 · .gl-n 66 · .gl-b 5 alto · .gl-s 204) →
  app 15/11 · 21/13,5 · 108 · 8 · 344. Cabeçalho (106-240): .brand width 13% padding 0 8 + border-right hairline; .health absolute left 56%
  right 10% grid 5×2 com bordas .13/.09 entre células e ::before verde nas ok; .h-key 7 / .h-val 13 margin-top 5; ok/warn/bad pintam.
- DECISÃO NOVA: as outras visões (Frenagem/Motor/Suspensão, .tv-visao 1280×720) passam a escalar por --tv-escala × 761/720 (ocupam a altura
  do quadro; sem isso cobririam a faixa das visões): `html.modo-tv.pv-arranjo.tv-fora-geral .tv-visao{transform:translate(-50%,-50%)
  scale(calc(var(--tv-escala,1) * 1.05694))}`. O Stint (fixo, fora do .stage) some com .tv-fora-geral (o .stage some por visibility).
- Fontes do site: 'Helvetica Neue',sans-serif e 'JetBrains Mono','SF Mono',Menlo,monospace (o app usa SF; a TV do navegador não tem SF).

## RETOMADA 1108-1935 (08/11 ~19h40) — conferido agora × passe
- Passe bate: território p1box-tv-igual-app-1108 vivo (ttys005); meu diff no mockup = só o escalar() (1 linha); fotos em
  web/command-box/carro-traseira/ (2 × 480×370); servidor 5207 responde 200. Sigo do item 2: escrever a camada «ARRANJO DO APP 08/11».

### 1108-1935 — lido nesta rodada (NADA de código novo; a próxima janela ESCREVE direto, sem reler o mockup)
- «AO VIVO» verde do mapa = `.cb-vivo::after` (mockup linha 8013, classe posta em 8082) → `html.modo-tv.pv-arranjo [data-block-id="mapa"].cb-vivo::after{display:none}`.
- Legenda esquerda/direita CONFIRMADA no Swift (TelaGeral.swift 966-969): linha de 9 alto abaixo da fileira de 18, com offset −18 → cantos de CIMA (y 0..9).
- Barra da freada CONFIRMADA pela foto do app: y(a) = (clamp(a,−30,escalaM)+30)/(escalaM+30)·H com 0 EM CIMA (ápice dourado a 9% do topo; «pisou 127» a 47%).
  NÃO inverter. Coluna ESQUERDA = melhor (verde .30), direita = agora. `a` = metros ANTES do ápice (barra-freada.js medir()).
- Helpers do script da TV (qcSinal, qcRelogio, QC, esc…) são de MÓDULO (script type=module linha 8919) → copiar na camada nova.
  Relógio sem «2:60,0»: d = round(s·10); m = floor(d/600); r = ((d%600)/10).toFixed(1) com zero à esquerda.
- Pai dos blocos = `.stage` (linha 3522). `.b-map svg{width:100%;height:100%}` (linha 318) → pv-arranjo: svg margin-left 52px e width calc(100% − 52px).
- Cabeçalho HTML (3525-3558): .brand(.b-mark/.b-name/.b-track-len) · .messages · .gap-fill · .health(10 .h-cell com .h-key/.h-val) · .vista-toggle → esconder .messages e .vista-toggle.
- Glass do site (8898-8914): sobrescrever só .gl-h{height:15px;font-size:11px} .gl-l{height:21px;font-size:13.5px} .gl-n{flex-basis:108px} .gl-b{height:8px} .gl-s{flex-basis:344px}.
- Selo (não replay): top calc(cy − 366.5e), right calc(50vw − 716e), padding 9e×16e, fonte 17e, bolinha 12e. Replay: left calc(cx − 568e), top calc(cy − 273.5e).
- Quadrante de velocidades do site é .tv-quadro .qc-vel (8776-8783: grid 18px 1fr 1fr, b 16px 650) → copiar como .aq-vel na camada.
- Coluna TEMPO do quadro do app em px (quadro 783,6 − 24 − 214 = 545,6 / 5 = 109,12 por coluna): início 650,48 da linha; barrinha do Δ:
  centro = 705,04, metade 46,56, n = max(4, min(1,|dl|/escala)·46,56), 2 alto, embaixo (bottom 3), ganhou à esquerda, perdeu à direita.
- Altura do quadro: topo 60 + tabela (cab 28 + 7 linhas ~43) + perda 54 + pé 22 = 467.
- Foto local: speed=8 com 20 s ainda está na volta de saída («aguardando») → usar &speed=40 e espera 45000. Roteiro com sonda JS:
  node /private/tmp/claude-501/-Users-imac/24c933e8-d7a2-48a8-8880-412cb2bcc33c/scratchpad/foto2.mjs '<url>' <saida.png> 45000 [sonda.js]
  (imprime o JSON da sonda e os erros da página; as 3 falhas de rede «ERR_FAILED» são a sala de vídeo bloqueada de propósito).
- Foto de partida (antes da camada): /private/tmp/claude-501/-Users-imac/24c933e8-d7a2-48a8-8880-412cb2bcc33c/scratchpad/local-antes.png.

## RETOMADA 1108-1944 (08/11 ~19h50) — conferido agora × passe
- Passe bate: território p1box-tv-igual-app-1108 vivo (ttys005); meu diff no mockup = só o escalar() (3 linhas); fotos 2 × 480×370 em
  web/command-box/carro-traseira/; servidor 5207 responde 200; último commit e266a007e 19:23 (janela «carro suave»), nada novo depois.
- Sigo do item 2: escrever a camada «ARRANJO DO APP 08/11» no fim do mockup (lendo só os trechos com nomes de campo que a ficha não guarda).

### 1108-1944 — feito nesta rodada (estado SEGURO, nada publicado, nada commitado)
- FEITO: camada «ARRANJO DO APP 08/11» ESCRITA e inserida antes do </body> final do mockup (+557 linhas: <style> + <script type=module>
  com barraDaFreada; peças .aq-volta/.aq-voltas/.aq-quadro/.aq-freada/.aq-fnum/.aq-pos/.aq-stint; window.__tvArranjoApp.pintar para sonda).
  Fonte da camada: /private/tmp/claude-501/-Users-imac/84c968b6-9335-4543-9041-7b45d583f55d/scratchpad/camada-arranjo-app.html · mockup ANTES da camada: /private/tmp/claude-501/-Users-imac/84c968b6-9335-4543-9041-7b45d583f55d/scratchpad/mockup-antes-camada.html (voltar = copiar de volta).
- FEITO: laço de 40 ms agora publica window.__tvGps.posicao (1 linha). Sintaxe do script da camada: node --check OK.
- Halos das lanternas conferidos no Swift (linha 1028): opacidade freando > 0 ? .55 + .45·freando : 0; foto -freio 1/0.
- FALTA (próximo passo): foto local 1920×1080 (foto2.mjs, speed=40, 45 s) × foto do app e acertos finos; travas smoke:tv-* +
  smoke:arquitetura + smoke:montar-p1box-tv; commit só dos meus arquivos; pacote/prévia/conferir/promover; abrir aba; avisar janelas; liberar território.

## RETOMADA 1108-1953 (08/11 ~20h) — conferido agora × passe
- Passe bate: território p1box-tv-igual-app-1108 vivo (ttys005); camada «ARRANJO DO APP 08/11» presente no mockup (1 ocorrência);
  backup e fonte da camada no scratchpad 84c968b6 (3 arquivos 19:53); foto2.mjs e foto do simulador existem; 5207 responde 200.
- Auto-save 06b38b371 (19:53) já levou ao histórico a ficha, as 2 fotos carro-traseira e o escalar(); a camada (+558) segue só no disco.
- Sigo do item 1: foto local 1920×1080 × foto do app.

### 1108-1953 — feito nesta rodada (estado SEGURO, nada publicado, nada commitado além do auto-save)
- FOTOGRAFADO: local × app (sim-F04A1F9D) — arranjo bate (VOLTA, VOLTAS, vídeo, faixa, mapa, quadro, volta inteira, visões, Stint
  nas mesmas frações da tela). Com dados (replay-tv=sessao-2026-10-31T14-19-34-408, pulo p/ fim da V2 + 22 s): VOLTA 3, coluna
  V1/V2, quadro Melhor/Última com etiquetas e REF, barra da freada desenhada (pisou 183 · freada 137 · km/h 162), carro c/ luz de freio.
  Fotos: /private/tmp/claude-501/-Users-imac/0d904d56-9780-4c42-bcb4-fc987425954f/scratchpad/local-{1,3,5,6}.png. Erros JS: 0 (só ERR_FAILED da sala de vídeo).
- ACERTOS (do Swift): marca alinhada à esquerda + filete 0,5 (CabecalhoGeral 137-155); cabeçalho do quadro «ENTRADA FREADA VMin
  SAÍDA TEMPO» sem caixa-alta forçada, tracking .16 (linha ~1409); nome da curva ENCOLHE até 75 % em vez de «…» (LinhaCurva
  minimumScaleFactor 0,75 → encolherNomes(); RETA OPOSTA = 11,56 px); subtítulo do glass 10 px (app encolhe, 0,7) — cabe, folga 27.
- NÃO é defeito: selo longo «DEV · VOLTA GRAVADA…» por cima das células só no replay-gps (o app usa o mesmo texto e posição);
  replay-tv deixa faixa vazia embaixo (barra do replay) — comportamento antigo. Linhas 0,07 entre curvas existem no app (1538-1544).
- TRAVAS: 17/17 verdes (smoke:tv-* 15 + montar-p1box-tv + arquitetura; logs smoke-*.log no scratchpad acima). Elas testam o cérebro,
  NÃO a camada visual — a prova da camada são as fotos.
- FALTA: commit só do mockup + ficha; pacote (git archive + montar-p1box-tv) + prévia + conferir-p1box-no-ar + promover; PLANO-MIGRACAO;
  abrir a aba; avisar «força G invertida» e «carro suave»; liberar território.

## RETOMADA 1108-2009 (08/11 ~20h15) — conferido agora × passe
- Passe bate: território p1box-tv-igual-app-1108 vivo (ttys005); git status = só mockup (+570/−1) e esta ficha; último commit 06b38b371
  (auto-save 19:53), nada de outra janela depois; package.json da «carro suave» não aparece mais modificado (auto-save levou).
- Sigo do item 1 do passe: commit dos 2 arquivos → pacote → prévia → conferir → promover → foto do ar → PLANO-MIGRACAO → aba → avisos → liberar.

### 1108-2009 — feito nesta rodada (prévia PRONTA e conferida; promoção barrada pelo filtro → linha com «!» para ele)
- Commit 100ceb37e (camada + ficha). Ao montar, a foto do carro FICOU FORA do pacote: o fetch montava o endereço por partes
  ('/web/.../carro-traseira/' + nome + '.png') e o montador só segue endereço completo → no ar o carro sumiria. Corrigido com os
  2 endereços por inteiro (auto-save ee171064b) + comentário sem «fetch('...')» (o montador leu como peça; b4e1f5cb5).
- Pacote de `git archive b4e1f5cb5`: 108 arquivos; × ar (diff das listas): entram 4 (2 fotos do carro, cerebro/barra-freada.js, cerebro/lado-do-g.js) e mudam 2 (tv/index.html, cerebro-gps-tv.js), todos em /tv/;
  fotos no pacote com sha1 = origem. Lista: pacote-novo-dpl_7yoche/p1box-tv-LISTA.sha256.
- PRÉVIA dpl_7yocheiP7YTb6dFkxgt9GPvw81W1 (https://p1box-am4i1316h-flaviomarques-6007s-projects.vercel.app, protegida por login
  da Vercel — 302): conferir-p1box-no-ar 108/108 sha1 = pacote, 2 controles reprovaram → APROVADO.
- AR de antes = dpl_GavgmXZDvEZ8pniq1XDUamJn5RRJ (inspect 20h1x); cópia remontada de 06011b3e1 conferida 104/104 = ar →
  ar-antes-dpl_Gavgm/arquivos. Voltar: `npx vercel promote dpl_GavgmXZDvEZ8pniq1XDUamJn5RRJ --yes` em dist/p1box-tv.
- PROMOÇÃO barrada pelo filtro do Claude Code («Production Deploy»). Linha para ele:
  `! cd ~/Projetos/p1fast-worktrees/tv-box-aovivo/dist/p1box-tv && npx vercel promote dpl_7yocheiP7YTb6dFkxgt9GPvw81W1 --yes`
- FALTA depois da promoção: inspect (alias = dpl novo) + conferir-p1box-no-ar no dpl do ar + foto 1920×1080 do ar (carro visível,
  foto3.mjs no scratchpad 0d904d56) + PLANO-MIGRACAO (fechar a linha) + abrir a aba + avisar «força G invertida» e «carro suave» + liberar território.
- 20h17 PROMOVIDO por ele com «!» → NO AR dpl_9gp7ZqFBqhNmBU5ozmVnKJbCtxQG; conferido 108/108 = pacote, 2 controles reprovaram; endereços
  200 e controle 404; foto do ar /private/tmp/claude-501/-Users-imac/52b19f98-bb47-4ea9-8bef-5543060750a2/scratchpad/ar-depois.png
  (carro visível; sonda: fotos 200, 6 peças .aq-*). Aba entregue pelo abridor (entra no Chrome dele quando ele for ao Chrome).
  Aviso mandado a imac-54 (ttys009, «P1FAST - carro suave e G invertido»; a janela «força G invertida» não está mais viva). OBRA ENCERRADA.
