# OBRA — Frenagem: largura total + 8 melhorias nos 2 gráficos de ponto de frenagem (09/11/2026 ~21h)
Janela «P1FAST - frenagem: largura e gráficos do ponto» · território p1fast-frenagem-graficos (cérebro frenagem-trecho, TelaFrenagem.swift, mockup, smoke frenagem-trecho).
Nada editado em código ainda. Nada a migrar (TV web de DEV + app local da Apple TV).

## Pedidos dele
0. (21h1x) «há um espaço dos dois lados da tela na aba frenagem» — usar a largura toda.
1–8. Painel p1fast-frenagem-graficos-2105 (resposta ~/Downloads/resposta-perguntar-p1fast-frenagem-graficos-2105.txt), ORDEM:
 1 frase-veredito em cima dos 2 gráficos (cérebro escreve; <8 = observação) · 2 faixa-alvo de frenagem (pisada da melhor saída e do
 melhor tempo ±5 m, régua única FREOU_NO_PONTO_M) · 3 gráficos amarrados (volta escolhida acende nos 2 + «V2 × V3: freou 13 m antes,
 −2,0 km/h, +0,28 s» — usar vsSaida/vsTempo do cérebro) · 4 bolinha: tamanho = força (intensidadeG), anel vermelho só na PIOR rolagem
 do trecho · 5 «faltam N voltas para virar regra» + linha de tendência com faixa de confiança quando ≥8 · 6 acabamento TV (letras maiores,
 valor ao lado da bolinha, grade fina, «mais tarde →») · 7 ao vivo: bolinha nova entra brilhando com o delta · 8 outras sessões:
 ORIENTAÇÃO DELE = MAPA DE CALOR de pontos de todas as voltas, com BOTÃO na própria tela, ao lado, para ver todas as voltas.
 FORA: referências de pista. Ideia dele p/ depois (não fazer agora): shift light do FREIO no monitor do cockpit piscando no ponto de frear.

## Diagnóstico da largura (medido, nada mudado)
- TV web: .tv-visao = caixa fixa 1280×720 (mockup ~10236) escalada ×1,05694 no pv-arranjo (~11088); conteúdo .frx 1156 px de 1920
  (chrome-dev js: .frx x382 w1156; tv-visao x343 w1233). A composição da visão geral usa 1468 de largura (faixa das visões ~11084).
- App Apple TV: TelaFrenagem.swift:63-75 k = min(w/1280, h/720), caixa 1280×720 centrada; corpo .frame(width 1200k) (l.127);
  foto simulador scratchpad 62332beb…/sim-fren-p.png: moldura escura quase de ponta a ponta, conteúdo só de ~148 a ~1452 de 1600.
- Medidas internas: gráfico 800×446, cartão 384, rodapé 262+262+644 (Swift l.118-124; CSS .frx-meio/.frx-baixo ~10287/10302).
- Desenho dos 2 gráficos: mockup frDispersao ~10600-10627; Swift struct Dispersao TelaFrenagem.swift ~408-466.
- Cérebro: web/command-box/cerebro/cerebro-frenagem-trecho.js (passagens: pisou.m, kmhSaida, tempoS, intensidadeG, nivelRolagem,
  rolagemCustaS, valida, vsSaida/vsTempo; tendencia {n, minimo 8, vale, saidaPor10m, tempoPor10m, rSaida, rTempo}); reta() l.183.
- Catraca existente: node tests/node-smoke-tv-frenagem-trecho.mjs (23/0, revisor 21h0x).

## Plano (ordem)
A. Largura: caixa da Frenagem com a largura da composição (≈1468/1,05694 na web; no app, largura proporcional à tela) e gráfico/rodapé
   crescendo junto — conferir que Motor/Suspensão não mudam (ou mudam igual, se for a mesma caixa).
B. Cérebro: t.veredito (frase), t.faixaAlvo {deM, ateM, voltas}, t.pior rolagem, tendência com faixa (erro padrão) e «faltam N»,
   amarração (comparações por passagem já em vsSaida/vsTempo); mapa de calor = passagens de outras sessões (fonte a definir: sessões do
   dia já pré-carregadas pelo motor — ver smoke-tv-app item 12).
C. Desenho igual na TV web e no app; catraca nova (fonte = pacote; controle que reprova); smoke:tv-app; simulador; Apple TV; commit.

## PONTO DE PARADA 1109-2114
- Passe /Users/imac/.claude/retomadas/20261109-2114-p1fast.md; seguir do PRÓXIMO PASSO (A largura → B cérebro → C desenho/provas/Apple TV/commit).

## RETOMADA 1109-2114 (09/11 ~21h3x) — passe × conferido: território p1fast-frenagem-graficos ainda desta janela (ttys010), nada em código antes; seguiu A → B.
### A. LARGURA — FEITA (web provada; app escrito, compila na etapa C)
- Web: mockup l.~11088 `.tv-visao{width:1389px}` no pv-arranjo; .frx-meio `1fr 384px`; .frx-graf width 100% aspect 909/446; frGrafico W=909.
  Medido (chrome-dev js, recarga forçada): .tv-visao x291 w1338 = mesma largura da faixa .tv-visoes (291/1338); antes x343 w1233.
- App TelaFrenagem.swift: `static let largura = 1389`, k = min(w/1389, h/720), corpo largura−80, GraficoTrecho.W = 909, fases = 1309−32−524.
- Backups: /private/tmp/claude-501/-Users-imac/61d015b9-4f42-401c-89b6-ba444bfab175/scratchpad/mockup-antes-largura.html · /private/tmp/claude-501/-Users-imac/61d015b9-4f42-401c-89b6-ba444bfab175/scratchpad/TelaFrenagem-antes-largura.swift
### B. CÉREBRO — itens 1,2,3,4,5,7 FEITOS em cerebro-frenagem-trecho.js (backup /private/tmp/claude-501/-Users-imac/61d015b9-4f42-401c-89b6-ba444bfab175/scratchpad/cerebro-frenagem-trecho-antes.js)
- por trecho: veredito {tipo sem|observacao|tendencia, texto}, faixaAlvo {deM, ateM, voltas} (pisada melhor tempo e melhor saída ± 5 m),
  piorRolagem {volta,s,m,nivel} (só atenção/perda), ultimaVolta; tendencia.faltam, bandaSaida/bandaTempo [{m,y,lo,hi}] 95% (t95) quando ≥ 8.
- por passagem: forca 0–1 (|intensidadeG| ÷ 0,8), naFaixa, comparacao {contra, rotulo, pisouM, foraDoPonto, kmhSaida, tempoS, texto}.
- Catraca antiga node tests/node-smoke-tv-frenagem-trecho.mjs: 23 ok, 0 falhas depois da mudança. Leitura de 31/10: /private/tmp/claude-501/-Users-imac/61d015b9-4f42-401c-89b6-ba444bfab175/scratchpad/ver-leitura.mjs
  (ex.: Curva 2 «V2 × V3: freou 13 m antes · −2,0 km/h · +0,28 s»; faixa 33–43 m; pior rolagem V4 1,44 s).
### FALTA
- B: catraca NOVA dos itens (seção 6 no smoke frenagem-trecho: faixa = refs ± 5; comparação = régua única; banda com 8+; pior só atenção/perda; controles que reprovam).
- C: desenho dos 2 gráficos na web (frDispersao) e no app (struct Dispersao): veredito em cima, faixa-alvo, bolinha = força, anel vermelho da pior rolagem,
  valor ao lado, grade fina, «mais tarde →», «faltam N voltas para virar regra» / reta + banda, comparação da volta escolhida, brilho da última ao vivo;
  rodapé: dar mais largura às dispersões (hoje 262+262). Atualizar o item 5 da catraca (tela usa 'observação · ' — texto vai mudar).
- 8: mapa de calor de outras sessões + botão (web: listarSessoes + carregarSessaoReplay + indexarSessao; app: sessões do dia pré-carregadas, arquivoPreCarregar).
- Provas: smoke:tv-app, simulador (-visao frenagem -replay-prova 2026-10-31 11h19 13h), Apple TV, commit, aba 5207.
- 09/11 21h2x ponto de parada 1109-2123: largura feita (web provada), cérebro com os itens 1–5 e 7; falta catraca nova, desenho, item 8, provas.

## RETOMADA 1109-2123 (09/11 ~21h3x) — passe × conferido: git status mostra só mockup, TelaFrenagem.swift e cérebro modificados (bate com o passe); território p1fast-frenagem-graficos segue registrado; segue do FALTA (catraca nova → desenho → item 8 → provas).
### Andamento 1109-2123 → (09/11 ~22h)
- B catraca NOVA FEITA: seção 6 em tests/node-smoke-tv-frenagem-trecho.mjs (faixa ±5 da fonte, comparação régua única, força, pior só atenção/perda,
  banda só ≥8, veredito; 5 controles que reprovam) → `node tests/node-smoke-tv-frenagem-trecho.mjs` = 40 ok, 0 falhas (ANTES de mexer na tela).
  Backup da catraca: /private/tmp/claude-501/-Users-imac/8c9c1214-eec7-4e98-be1c-afbadebd9a9c/scratchpad/node-smoke-tv-frenagem-trecho-antes-secao6.mjs
- C WEB FEITA (não provada pela catraca ainda): mockup frPontos + frDispersao novos (380×128 cada, veredito + comparação em cima), .frx-baixo 1fr 520,
  frFases W 520/TXT 246, legenda «força». Foto chrome-dev: scratchpad 8c9c1214…/fren-1-baixo.png (ok; depois disso só ajustes TXT e rótulo da faixa embaixo).
  Backup: .claude-exec/obra-frenagem-graficos-20261109/_versoes/mockup-antes-graficos-ponto-1109.html (md5 59d172fd…)
- C APP ESCRITO, NÃO COMPILADO: Cerebro.swift (Comparacao/Veredito/FaixaAlvo/PiorRolagem/Banda opcionais), TelaVisoes.swift (aoVivo: modelo.replay == nil),
  TelaFrenagem.swift (PontosTrecho + Dispersao 380×128, Fases W 520). Backups _versoes/TelaFrenagem-antes-graficos-ponto-1109.swift e scratchpad 8c9c1214…/{Cerebro,TelaVisoes}-antes-dispersao.swift
- FALTA: (1) item 5 da catraca: trocar a regex 'observação · ' pela tela nova (web: frPontos usa t.veredito/faixaAlvo/piorRolagem/forca/comparacao/banda;
  app idem) com controle = _versoes/*-antes-graficos-ponto-1109.*; hoje o item 5 REPROVA (esperado). (2) compilar app (swiftc/xcodebuild cópia limpa,
  roteiro na FICHA obra-appletv-replay-20261109 l.271), simulador, Apple TV. (3) item 8 mapa de calor + botão. (4) smoke:tv-app, commit, aba 5207.

## RETOMADA 1109-2129 (09/11 ~22h) — passe × conferido: git status = mockup, Cerebro.swift, TelaFrenagem.swift, TelaVisoes.swift, catraca e cérebro modificados (bate); território p1fast-frenagem-graficos segue em ttys010; somo Cerebro.swift e TelaVisoes.swift ao território; segue (1) item 5 da catraca → (2) compilar → (3) item 8 → (4) provas.
### Andamento 1109-2129 → (09/11 21h46)
- (1) FEITO: item 5 da catraca reescrito (web frPontos/frDispersao e app PontosTrecho/Dispersao com veredito, faixaAlvo, piorRolagem, forca,
  comparacao.contra, banda, faltam, ultimaVolta; controles = _versoes/*-antes-graficos-ponto-1109.* reprovam) → 44 ok, 0 falhas.
- (2) FEITO: cerebro-tv.js regerado (tools: empacotar-cerebro + provar-cerebro 92/92; backup scratchpad dc9b97b8…/cerebro-tv.js.antes-graficos md5 342881c7…);
  cópia limpa (rsync ios/p1fast-tv + bubi.jpg em scratchpad dc9b97b8…/copia; xcodegen) → xcodebuild simulador id=8867B2A6… BUILD SUCCEEDED (2×).
  Simulador -visao frenagem -replay-prova 2026-10-31 11h19 13h: replay tocou; foto scratchpad dc9b97b8…/sim-fren-3-baixo.png = gráficos ok.
  Ajustes achados na foto (web+app): etiqueta «faixa-alvo» saiu de dentro do gráfico (caía em cima das bolinhas) → a frase do veredito pinta
  «Faixa-alvo: 33 a 43 m.» em verde (web span .frx-faixa; app comFaixaVerde); rótulo da bolinha com anel vermelho afastado (folga r+7).
  Backups _versoes/mockup-antes-faixa-verde-1109.html e TelaFrenagem-antes-faixa-verde-1109.swift. Web conferida no chrome-dev (5207, js: span verde, 0 etiqueta).
  App da folga r+7 ainda NÃO recompilado.
- (3) ITEM 8 EM ANDAMENTO: desenho = botão «todas as voltas» na tela; ao apertar baixa as 20 sessões mais novas (OUTRAS_SESSOES_MAX) uma por vez,
  e pinta os pontos de frenagem delas como MAPA DE CALOR (bolhas translúcidas sobrepostas) atrás das bolinhas da sessão; NÃO entram em tendência,
  veredito, faixa ou melhor. ESCRITO (não testado): cerebro-frenagem-trecho.js extratoFrenagem + juntarOutrasSessoes + OUTRAS_SESSOES_MAX
  (backup _versoes/cerebro-frenagem-trecho-antes-outras-1109.js); NOVO web/command-box/cerebro/frenagem-outras-sessoes.js (criarOutrasSessoes
  {pedir, usarAtual, estado}, rotuloDaSessao, textoDasOutras) — importa sem erro.
  FALTA: catraca seção 7 (fixture 31/10 11h19 em web/command-box/fixtures/volta-sozinha-2026-10-31/; carregador com listar/carregar falsos;
  controle: sessão atual entra no mapa = reprova; tendência não muda com outras); web: botão data-frx-acao="outras" em frPontos + estado
  (criarOutrasSessoes com listarSessoes/carregarSessaoReplay e criarCerebroGpsTv({guardarVoltas,guardarPontos})) + bolhas em frDispersao
  (eixos incluem os pontos quando ligado) + textoDasOutras; app: entrada-cerebro.js portas frenagemOutrasPedir(idAtual)/frenagemOutras(versao)
  no motor de FUNDO (ligar com o mesmo fetchPeloSwift de arquivoLigar), MotorArquivo.swift métodos, ModeloTV polling 1 s com visão frenagem
  ligada, Button focável em PontosTrecho; aviso honesto: no replay, a carga trava a fila do motor de fundo ~8 s por sessão na Apple TV.
- (4) depois: npm run smoke:tv-app, recompilar, simulador, Apple TV (instalar-na-appletv.sh), commit, aba 5207 no Chrome dele.

## PONTO DE PARADA 1109-2146
- Passe /Users/imac/.claude/retomadas/20261109-2146-p1fast.md; seguir do PRÓXIMO PASSO (catraca seção 7 → web botão/mapa de calor → app → provas/Apple TV/commit).

## RETOMADA 1109-2146 (09/11, nova conversa)
- Passe × conferido: git status mostra exatamente os 7 arquivos modificados + frenagem-outras-sessoes.js novo (não commitado) — bate.
  Território reivindicado de novo (soma ModeloTV, ArquivoReplay, entrada-cerebro, cerebro-tv.js, frenagem-outras-sessoes). Segue do passo 1 (catraca seção 7).
### Andamento RETOMADA 1109-2146 (09/11, conversa nova)
- (1) FEITO catraca seção 7 (botão «todas as voltas»): tests/node-smoke-tv-frenagem-trecho.mjs → 63 ok, 0 falhas (backup _versoes/node-smoke-tv-frenagem-trecho-antes-secao7-1109.mjs).
  Triagem 3 FAIL da 1ª versão = 3 da RÉGUA: (a) com a 11h19 na tela as outras 2 gravações da pasta não têm freada (13h35: 1 volta sem freada;
  11h11: nenhuma volta fechada) → tela do teste = 13h35, mapa = 27 freadas da 11h19; (b) idem no caminho infeliz; (c) controle «só quem freou»
  estava cego (quem não freou já vem sem pisada) → passagem com freou=false e pisada preenchida. Controles reprovam (filtro da sessão da tela; filtro freou).
  textoDasOutras sem freada agora diz «nenhuma outra sessão do arquivo freou na pista (N lidas)».
- (2) FEITO TV web (backup _versoes/mockup-antes-outras-1109.html): window.__tvGps.sessaoId no replay; botão data-frx-acao="outras" na linha da comparação
  (todas as voltas ↔ só esta sessão) + texto laranja; bolhas data-frx="calor" r=7 #FF8C42 opacidade .24 atrás das bolinhas; eixos incluem o calor;
  «poucas passagens» só quando sessão+calor < 2. Prova chrome-dev 5207 (?tv=1&replay-tv=sessao-2026-10-31T16-35-20-358&stint=1&visao=frenagem):
  botão → «mapa de calor: 27 passagens de 1 sessão», 8 bolhas na Curva 2; foto scratchpad 0d23bece…/web-calor-curva2.png.
  ACHADO (dado real, leitura da nuvem 09/11): das 25 sessões mais novas do arquivo, só a 31/10 11h19 tem volta fechada na pista; 27/10, 28/10 e 30/06
  = fora da pista/parado («nenhuma volta fechada»). Com a 11h19 na tela, o mapa sai vazio de verdade — dizer isso ao Flávio.
- (3) PRÓXIMO: app. JavaScriptCore NÃO tem setTimeout → na entrada-cerebro passar folga: () => Promise.resolve(). Portas no motor de FUNDO
  (entrada-cerebro.js, perto de arquivoLigar): frenagemOutrasPedir(idAtual) cria criarOutrasSessoes({listar/carregar com o fetchFn de arquivo.ligar —
  replay-do-app.js l.102-105 guarda listar/carregar; expor ou recriar com listarSessoes({limite,fetch})/carregarSessaoReplay(id,{fetchFn,baixarSessao})});
  frenagemOutras(versaoVista) → {versao, estado?}. MotorArquivo (Sources/ArquivoReplay.swift ~l.297) métodos no padrão fila.async/voltar;
  ModeloTV polling 1 s com visão frenagem e botão ligado; Button focável em PontosTrecho (TelaFrenagem.swift) + bolhas; regerar cerebro-tv.js
  (empacotar-cerebro + provar-cerebro); catraca item 5 cobrir botão web+app; depois passo 4 do passe (recompilar, simulador, Apple TV, commit, aba 5207).

## PONTO DE PARADA 1109-2158
- Passe /Users/imac/.claude/retomadas/20261109-2158-p1fast.md; seguir do PRÓXIMO PASSO (app: portas no motor de fundo → Swift → cerebro-tv.js → provas/Apple TV/commit).

## RETOMADA 1109-2158 (09/11, nova conversa)
- Passe × conferido: git status = 7 modificados + frenagem-outras-sessoes.js novo (bate); território p1fast-frenagem-graficos em ttys010 (esta janela). Segue do passo 3 do Andamento (app: portas no motor de fundo).
### Andamento RETOMADA 1109-2158 (09/11 ~22h3x)
- APP item 8 ESCRITO e provado em JS + leitura Swift (NÃO compilado no Xcode ainda): entrada-cerebro.js portas frenagemOutrasPedir()/frenagemOutras(versao)
  (sessão da tela = arquivo.atual().principal.sessao; folga Promise.resolve; listar limite 60 = web); ArquivoReplay.swift MotorArquivo.frenagemOutrasPedir/frenagemOutras;
  Cerebro.swift struct OutrasFrenagem; ModeloTV outrasLigado/outras/alternarOutras/lerOutras (1×/s só com Frenagem + botão); TelaVisoes passa outras/alternarOutras;
  TelaFrenagem botão focável (.outras) + texto laranja + bolhas #FF8C42 .24 + eixos com calor. Backups _versoes/*.antes-outras-app-1109.
- cerebro-tv.js regerado (empacotar-cerebro; provar-cerebro 92/92).
- Catracas: tests/node-smoke-tv-app-replay.mjs seção 14 nova → 146 ok, 0 falhas (app = TV web número a número, 27 pontos lidos pelo Swift, 11h19 sai do mapa no replay dela;
  controles reprovam; pacote antigo P1TV_PACOTE_CONTROLE = reprova). tests/node-smoke-tv-frenagem-trecho.mjs item 5 cobre botão web+app → 67 ok, 0 falhas.
- FALTA (passo 4 do passe): rsync p/ cópia scratchpad dc9b97b8…/copia + xcodegen + xcodebuild simulador 8867B2A6…; simulador -visao frenagem -replay-prova 2026-10-31 13h35 + foto;
  npm run smoke:tv-app; Apple TV (instalar-na-appletv.sh 1141E663-769C-5786-B3B1-58146AD26722 8608a76f34388fab00e2bcb636da9fb5fe33f523, dangerouslyDisableSandbox);
  commit; abrir aba 5207 no Chrome dele (replay 13h35, visao=frenagem); nada a migrar. Avisar: só a 11h19 tem freadas no arquivo; carga trava ~8 s por sessão na Apple TV.

## PONTO DE PARADA 1109-2205
- Passe /Users/imac/.claude/retomadas/20261109-2205-p1fast.md; seguir do PRÓXIMO PASSO (compilar → simulador → smoke:tv-app → Apple TV → commit → aba 5207).

## RETOMADA 1109-2205 (09/11, nova conversa)
- Passe × conferido: git status = 11 modificados + frenagem-outras-sessoes.js novo; território p1fast-frenagem-graficos desta janela (viva). Seguir: compilar.
## FEITO 09/11 ~22h2x (retomada 1109-2205) — item 8 do app COMPILADO E PROVADO; Apple TV instalada
- Cópia scratchpad dc9b97b8…/copia (rsync, diff -rq igual) + xcodegen: simulador Debug BUILD SUCCEEDED (build3.log), 0 aviso nos arquivos mexidos.
- NOVO na prova: ModeloTV roteiroDeProva aceita `-frenagem-outras` (aperta «todas as voltas» depois do replay e loga a contagem; backup
  _versoes/ModeloTV.swift.antes-prova-outras-1109). Recompilado (build4.log) BUILD SUCCEEDED.
- Simulador -visao frenagem -replay-prova 2026-10-31 13h35 -frenagem-outras (sim-outras.log): botão ligado; 1ª leitura «lendo 2 de 20…»;
  foto sim-outras-120s.png: «mapa de calor: 27 passagens de 1 sessão», botão «só esta sessão», bolhas laranja nos 2 gráficos do trecho 01.
- npm run smoke:tv-app rc 0 (app-replay 146/0; frenagem-trecho 67/0; faixa-fina 43/0; demais 0 falha). 
- instalar-na-appletv.sh 1141E663… 8608a76f…: Release BUILD SUCCEEDED, instalado e aberto (scratchpad dc9b97b8…/instalar-tv.log); pbxproj md5 eb753d98… igual antes/depois.
- Commit e062af2e8. TV web 5207 (meu controle): botão alterna; ligado = «mapa de calor: 27 passagens de 1 sessão» (= app). Aba entregue pelo chrome-dev.sh abrir.
- OBRA CONCLUÍDA 09/11 ~22h4x. Nada a migrar (TV web de DEV + app local da Apple TV). Não medido: tempo da carga das 20 sessões no aparelho.
