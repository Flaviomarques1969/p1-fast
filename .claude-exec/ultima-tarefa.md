# Última tarefa — checklist do stint editável na Garagem — 2026-07-11

## TASK_INIT — 2026-07-11
- Pedido original (Flávio): "em garagem os itens da realção de pré stint e poós stint devem ser editáveis e configuração, ser possível incluir e excluir itens ou reorganiza-los"
- Objetivo (1 frase): na Garagem do app iOS, a relação de itens do Pré-stint e do Pós-stint vira configurável — incluir, excluir, editar e reordenar — gravada no banco local e valendo nas telas que usam o checklist (execução do stint, pendências, visão do chefe).
- Critérios objetivos de conclusão:
  1. Garagem → Checklist permite incluir item novo, editar, excluir e mudar a ordem.
  2. Alterações persistem no banco local (sobrevivem a fechar o app).
  3. Telas de execução do checklist do stint leem a lista editada (não mais a fixa).
  4. Testes automáticos do núcleo (P1FastSmoke) passando, incluindo teste novo do catálogo editável.
- Leitura obrigatória confirmada: ~/.claude/CLAUDE.md ✅ · ~/.claude-decisoes/padroes.md ✅ · FLAVIO_EXECUTION_PROTOCOL.md ✅ · FLAVIO_DONE_CHECKLIST.md ✅ · FLAVIO_ENVIRONMENT_RULES.md ✅ · FLAVIO_COMMUNICATION_RULES.md ✅
- Plano (≤5 passos):
  1. Migration v39 `stint_catalogo_item` + módulo novo no núcleo (semeia a lista aprovada 23-24/06, CRUD + reordenação + "catálogo atual").
  2. Distribuição do checklist passa a usar o catálogo atual (fallback = lista padrão).
  3. Tela Garagem → Checklist ganha incluir/editar/excluir/reordenar (padrão escuro, sem emoji, âmbar pra exclusão).
  4. Carregar catálogo do banco na subida do app (ReadyRoot).
  5. Teste automático novo no P1FastSmoke + empacotamento + validação no simulador.
- Arquivos/áreas: ios/p1fast-core/…/Persistence/{Migrations,ChecklistStint}.swift + novo CatalogoStint.swift; ios/p1fast-ios/Sources/Views/{GaragemView,ContentView}.swift; P1FastSmoke/main.swift.
- Ambiente alvo: desenvolvimento (app iOS local; nada de nuvem/produção).
- Produção protegida: sim.
- Autorização para produção: não (não necessária).
- Evidência da autorização: não recebida (não aplicável).
- Riscos: testes com contagens fixas (17 pré/8 pós) — lista padrão fica intacta como semente; excluir = desativar (reversível), marcações históricas (`stint_check`) preservadas.
- Base de trabalho: linha `claude/fase2-ia-temperatura` (ponta oficial atual do dia, commit 51f313bdf). Tarefa anterior (bug barra de voltas, já TASK_DONE) preservada em backup no scratchpad.
- Status inicial: iniciado.

## 08/11 02:04 · pista PREMIUM no app da Apple TV (painel p1fast-pista-acabamento-0145: premium, sem Ápice, Pista 3D sai)
Escrito em TelaVisoes/TelaGeral/TelaInicio, TelaPista removida; NÃO compilado ainda. Passe ~/.claude/retomadas/20261108-0204-p1fast.md.

## 08/11 19:15 · pista proporcional e chão na velocidade do GPS (Apple TV)
TelaGeral.swift (régua em metros + EsteiraDoPiso.paradoKmh 3) + catraca tests/node-smoke-tv-piso-real.mjs 36/36; falta compilar no simulador 8867B2A6 (cópia limpa + xcodegen), foto, commit, Apple TV. Passe ~/.claude/retomadas/20261108-1913-p1fast.md.

## RETOMADA 1108-1913 (08/11 ~19h20)
Passe × conferido: régua em metros e catraca já estavam no auto-save 3e3216180 (19:09); faltavam no git só o paradoKmh e o ajuste da catraca (conferido no git diff). Simulador 8867B2A6 ligado desde 07/11 18:20, sem outra janela usando na última hora (só listagens). Emissor do canal de teste vivo (desde 07/11 13:36).
Feito: simulador BUILD SUCCEEDED (cópia limpa), catracas seguidor-suave 21/0, velocidades 62/62, piso-real 36/0; catraca no smoke:tv-app; foto no simulador a 121 km/h com o chão andando (2 fotos com 0,4 s, zebras em posições diferentes); commit e266a007e (só TelaGeral, catraca, package.json); imac-54 avisada.
Apple TV «Apple Cinema (4)»: instalada e aberta 19:37 a partir de cópia limpa do e266a007e (BUILD SUCCEEDED; prova do cérebro 84/84). Obra encerrada; nada a migrar (Apple TV = desenvolvimento).

## 11/11 ~23h · TROCA DE QUADROS Ponto ideal × Frenagem + busca por data (janela «P1FAST - Ponto ideal × Frenagem: trocar quadros»)
Pedido: Ponto ideal fica com Onde freou×Quanto custou e Curva rápida×Saída forte, recebe da Frenagem Ponto×saída e Ponto×tempo no
trecho, e ganha no alto busca por DATA (todas as voltas daquela data) e botão TODAS (todo o histórico); topo mantém curvas e
5 melhores/5 últimas. Frenagem recebe do Ponto ideal o Formato da freada completo (com o PLAY), a Rolagem com as voltas embaixo
(troca de pedal/atenção/perda/última volta) e as Passagens; tela reorganizada. Topo das curvas da Frenagem fica como está.
Decisões minhas (DEV): «Onde o tempo vaza» não foi citado → FICA no Ponto ideal (preservar). «Tempo do trecho por fase» da
Frenagem é o mesmo quadro que a Rolagem juntou em 8a9cf013a → a Rolagem toma o lugar dele (sem duplicar). O botão «todas as
voltas» (mapa de calor) sai junto com os gráficos de ponto; no Ponto ideal o papel dele é do TODAS (conta inteira, não fundo).
FEITA do formato na Frenagem = a «volta analisada». Base: 8a9cf013a. Território p1fast-trocar-quadros.
### Estado 11/11 ~23h50 (NÃO commitado; base 8a9cf013a; backup do mockup antes: scratchpad 96fc658a…/mockup-antes.html)
FEITO: (1) conta — cerebro-tv-visoes.js ganhou paginaDaSessao + pontoIdealDasPaginas (pontoIdealDoDia usa); peça NOVA
cerebro/ponto-escolhido.js (data/TODAS) + catraca NOVA tests/node-smoke-tv-ponto-escolhido.mjs 27/27 APROVADO (2 controles).
(2) web — curva-inteira-tela.js ganhou htmlPontoIdealGrade, htmlFrenagemPecas, voltasNaTela, feitaDaCurva (htmlCurvaInteira
intacta); mockup: imports, clique [data-pi-escolha], linhaDatas/lerEscolhido/escolherPonto, htmlPontoIdeal sem PLAY + datas +
grade nova (frPontos com semOutras/naTela), htmlFrenagem com PLAY no topo e grade frx-grade3 (formato | gráfico+rolagem |
cartão+passagens), CSS frx-grade3/pix-datas, frenagem também tvv-largo. Fotos sem erro de console: scratchpad n-ponto.png,
n-fren.png — AINDA NÃO OLHADAS.
FALTA: olhar as fotos e acertar a grade; testar clique de data/Todas (foto2.cjs aceita seletor); catracas curva-inteira,
frenagem-trecho, rolagem-juntada, ponto-ideal, smoke:tv-app, arquitetura (ajustar as que medem o arranjo antigo, sem afrouxar);
APP da Apple TV inteiro (entrada-cerebro.js: frenagem enxuta na resposta do ponto + portas da escolha; Cerebro/ArquivoReplay/
ModeloTV; TelaPontoIdeal sem play + datas + 2×2 com Dispersao; TelaFrenagem com CaixaFreada/PainelRolagem/FaixaPassagens + play);
compilar simulador, foto, commit, instalar Apple TV.
## RETOMADA 1111-2324 (11/11 ~23h3x)
Passe × conferido: git status bate (mockup, curva-inteira-tela.js modificados; ponto-escolhido.js e catraca novos, não rastreados); HEAD é auto-save c5f18027d (23:17), diff vs base 8a9cf013a só auto-save. Território p1fast-trocar-quadros segue desta janela. Sigo do item 1 (olhar fotos).
### Estado 12/11 ~00h (retomada 1111-2324)
WEB PRONTA E COMMITADA d1b1b08f5: Frenagem grade 580|meio|320 + gráfico desenhado na largura real (FRX_GRAF_MEIO 526×300); Ponto ideal datas/Todas
testados por clique (31/10 = DIA · 2 sessões; 28/10, 27/10, 30/06 = «nenhuma volta medida» — conferido: 30/06 carro parado máx 2,8 km/h, 28/10 na rua fora
do autódromo). Catracas: curva-inteira 192/0 (seção 12 nova), curva-play 44/0 (PLAY cobrado na Frenagem), ponto-ideal 113/0, ponto-escolhido 27/27,
arquitetura 71/0; apoio-ponto-tela-unica.mjs mede a grade nova. package.json: ponto-escolhido no smoke e smoke:tv-app. Backups: scratchpad 74a0ff8f…/bak-testes/.
APP EM ANDAMENTO (NÃO compilado, NÃO commitado): entrada-cerebro.js (frenagemEnxuta, curvaDoDia c/ WeakMap + frenagem, portas pontoEscolhaPedir/pontoEscolha);
Cerebro.swift (RespostaPontoRecente.frenagem, RespostaPontoEscolha); ArquivoReplay.swift (pontoEscolhaPedir/pontoEscolha); ModeloTV.swift (pontoVivo/curvaViva
@Published = da sessão, frenagemDoPonto, escolhaPonto/datasPonto/textoEscolha, escolherPonto, lerEscolhaPonto, Frenagem e Ponto pedem os 2 pacotes ao vivo e no
replay); TelaPontoIdeal.swift: Tocando/QuadroDoPlay/Papeis/papeis/CaixaFreada/IconePlay/NumerosDoPlay/FaixaPassagens/PainelRolagem sem private + tocandoDa/chaveDoPlay/relogioDoPlay.
FALTA: BotaoPlay como struct (tirar de TelaPontoIdeal.botaoPlay), TelaPontoIdeal nova (datas + 2×2 + PontosTrecho com naTela, sem play/formato/rolagem),
TelaFrenagem nova (formato 485 | gráfico + PainelRolagem | cartão + FaixaPassagens, PLAY no topo, FEITA = volta analisada; PontosTrecho internal + naTela),
TelaVisoes.swift (passar ponto/curva da sessão à Frenagem; frenagem/datas/escolha ao Ponto ideal), catracas do app (app-ponto-tela-unica grade 3 colunas, app-replay),
empacotar cérebro e conferir que o pacote leva pontoEscolha, smoke:tv-app via na-fila, simulador 8867B2A6, foto, commit, Apple TV.
## RETOMADA 1111-2342 (12/11 ~00h)
Passe × conferido: git status bate (6 arquivos do app mudados, não commitados; HEAD d1b1b08f5). Território p1fast-trocar-quadros segue nesta janela (ttys007). Sigo do item 1 (BotaoPlay + TelaPontoIdeal nova).
### Estado 12/11 00h04 (retomada 1111-2342)
APP ESCRITO E COMPILADO (BUILD SUCCEEDED simulador 8867B2A6, derivedData e7dc75d4…/dd; log scratchpad 5d2882d3…/build-sim.txt), NÃO commitado:
BotaoPlay struct + rotuloVista/rotuloFeita (TelaPontoIdeal.swift); TelaPontoIdeal nova (linha VOLTAS DE c/ datas/Todas, 927 = OndeFreou|Compromisso + PontosTrecho naTela, 370 = CaixaVaza c/ nota nova, sem PLAY);
TelaFrenagem nova (485 CaixaFreada FEITA=voltaSel + PLAY no topo + números na linha de cima | 500 Grafico 500×285 + PainelRolagem | 300 Cartao compacto + FaixaPassagens; PontosTrecho/Dispersao internos c/ naTela; botaoOutras/Fases saíram da tela);
TelaVisoes liga tudo. Cérebro reempacotado (Resources/cerebro-tv.js leva pontoEscolha; provar-cerebro 106/106). Backups: scratchpad 5d2882d3…/bak-1111-2342/.
CATRACA app-ponto-tela-unica ajustada ao arranjo novo (seções 3, 5, 6 e 7 nova): 110 ok / 4 falha — faltam 4 consertos DE RÉGUA:
(a) controle .cif-x4: plantar() acha a rolagem em telas[0] (agora telaDe) — conferir se a classe com-voltas/rolagem está no html e se colunaDe('rolagem') dá largura;
(b) «sem passar a curva»: VISOES agora tem 'curva: modelo.curvaViva' também → replace troca o 1º; usar regex do TelaPontoIdeal(...);
(c) «topo sem .padding(.trailing, reserva)»: replace troca só a 1ª ocorrência? (usar split/join em TELA);
(d) datasWeb: o regex pega '' + padrao + '' — filtrar literais só com letras (sem '+').
DEPOIS: app-replay (14: «todas as voltas» saiu da tela — trocar a régua por capacidade + fora da tela, com controles) e frenagem-trecho (outrasAppOk idem, linha ~219);
npm run smoke:tv-app pela fila; recompilar; simulador fotos das 2 abas; commit; instalar na Apple TV; abrir aba web e fechar.
## RETOMADA 1112-0004 (12/11)
Passe × conferido: git status bate (app + cérebro + catraca mudados, não commitados; HEAD d1b1b08f5). Sigo do item 1 (4 falhas de régua em app-ponto-tela-unica).
### Estado 12/11 (retomada 1112-0004)
Réguas consertadas (triagem: 6 de régua, 0 do app): app-ponto-tela-unica 115/0 (.cif-x4 planta na «vaza» estreita + novo controle «na rolagem larga É cobrado»; curva do Ponto ideal por nome; topo olha só o topo(); datas por literais pareados + linha «lendo» inteira; controle «Todas» tira a palavra), frenagem-trecho 94/0 e app-replay 148/0 («todas as voltas» = capacidade + fora da tela, com controles), ponto-ideal 114/0 (case "ponto" virou bloco). smoke:tv-app pela fila rc=0 (scratchpad ce53b2d7…/smoke-app3.txt).
Simulador 8867B2A6 com -replay-prova 2026-10-31 11h19 (hora LOCAL na lista): Ponto ideal e Frenagem montadas certas. Achado e consertado: no app o título «PONTO × TEMPO NO TRECHO (S)» encostava no «faltam 22 voltas» (web sobra 9 px, medido no meu controle) → Pincel.largura + encolher juntos. FEITA=V2 com V3 analisada = regra papeis() igual à web (a melhor não se compara com ela mesma).
FECHADO 12/11: commit 4c7d4f7ea (local, sem push); Apple TV 1141E663 instalada em Release e aberta (cerebro-tv.js do .app md5 40da4efe… = HEAD); perfil grátis vence 14/11 00:45 UTC (13/11 21h45 de Brasília). Aba web da Frenagem aberta para ele.
### 12/11 ~01h — Frenagem SEM o gráfico do trecho (Flávio 00h40, 2 capturas: «este quadro não precisa»)
Web (frx-c2 = só a rolagem, .frx-c2 1 linha; FRX_GRAF_MEIO saiu, frGrafico fica sem chamada) e app (grade() sem GraficoTrecho; GRAF_MEIO_H saiu). Réguas: tela-unica 117/0 (nova «sem o gráfico» + 2 controles), curva-inteira 192/0. Web: visoes 120/0, curva-play 44/0, rolagem-juntada 26/0, ponto-escolhido 27/27, tv-replay 68/0, arquitetura 71/0; smoke:tv-app rc 0; BUILD SUCCEEDED. Fotos simulador e web (meu controle, depois de limpar cache): coluna do meio = rolagem inteira.
### 12/11 ~01h20 — Frenagem: formato da freada 60% × rolagem 40% (Flávio)
Web .frx-grade3 = minmax(0,3fr) minmax(0,2fr) 320px (medido no meu controle: 874,5 | 583,0 | 320); app COL_FREADA 591 | COL_MEIO 394 | 300. Régua nova na tela-unica (60/40 web+app, controle = divisão antiga reprova) 119/0; a rolagem estreita esconde o .cif-x4 (controle ajustado). Web 7 provas rc 0, smoke:tv-app rc 0, BUILD SUCCEEDED; fotos simulador e web conferidas.
### 12/11 ~01h40 — Rolagem da Frenagem: bloco «Voltas da <curva>» +35% (Flávio)
Peça da web com --rv-l/--rv-b (padrão 13/10 = Curva inteira igual); Frenagem web .frx-c2 .cif 20/15; app PainelRolagem(voltasLinha/voltasBarra) 20/15 só na Frenagem. Medido no meu controle: bloco 60 → 81 px, ranking 471 → 450, caixa 599. Régua nova tela-unica 121/0 (web = app, controle); rolagem-juntada 26/0 (chamada nova aceita, controle). Web 7 provas rc 0 (rolagem-juntada depois do ajuste), smoke:tv-app rc 0, BUILD SUCCEEDED, foto do app conferida.
### 12/11 ~02h — «aumente o objeto em mais 50%» (bloco Voltas da curva 81 → 121,5 px) — ESCRITO E PROVADO, NÃO COMMITADO
Web .frx-c2 .cif --rv-l:33.5px --rv-b:25px; app TelaFrenagem voltasLinha 33.5 / voltasBarra 25; régua tela-unica aceita decimais (121/0, controle 33.5→20 reprova). Fila: web 7 provas rc 0, smoke:tv-app rc 0, BUILD SUCCEEDED (simulador). Backups scratchpad ce53b2d7…/bak-voltas50/. Território p1fast-voltas-50.
FALTA: medir na TV web (recarregar aba v=1112c no meu controle: esperado .cif-rv 121–122 px, ranking ~409), foto do simulador, commit, instalar-na-appletv.sh 1141E663… 8608a76f…, abrir aba &v=1112d, liberar território, fecho.
## RETOMADA 1112-0149 (12/11)
Passe × conferido: git status bate (5 arquivos, não commitados; HEAD 06f9d2fcc). Território p1fast-voltas-50 nesta janela.
Medido no meu controle (script scratchpad 3cb45e23…/medir1080.cjs, tela 1920×863 = mesma escala da rodada anterior, caixa 599,6): .cif-rv 121,8 px (era 81), ranking 409,9, --rv-l 33.5px. Atenção: o controle estava em 1920×831 (caixa 577, bloco 117,2) — números da web dependem da altura da tela; comparar sempre pela caixa.
Simulador 8867B2A6 (-replay-prova 2026-10-31 11h19, argumentos SEPARADOS): Frenagem com o bloco das 3 voltas maior, igual à web (foto scratchpad 3cb45e23…/sim-v50.png).
### 12/11 ~02h15 — «o stint pode ter até 50 voltas» (Flávio): proposta em painel p1fast-50-voltas-0219
Medido (meu controle, 1920×1080, 50 voltas simuladas só no navegador): .frx-voltas 28 → 170 px (5 linhas), formato da freada com números sobrepostos. App: linha rola de lado. Bloco Voltas da curva = 3 últimas (VOLTAS_NA_ROLAGEM).
ERRO achado (corrigir junto, qualquer escolha): papeis() só acha a FEITA entre as 5 últimas comparadas (cerebro-curva-inteira.js l.257 slice(-MELHORES_NA_TELA)); volta analisada mais velha → FEITA cai na última sem avisar.
Recomendado: 1-A faixa de barrinhas (1 por volta, altura = tempo) + escolhida por extenso; 2-A MELHOR · ANALISADA · ÚLTIMA. Nada de código mexido nesta rodada.
### 12/11 ~02h50 — decisão 1-A + 2-A (painel p1fast-50-voltas-0219): EM ANDAMENTO, NÃO commitado
FEITO E MEDIDO NA WEB (meu controle, 1920×1080, 50 voltas sintéticas plantadas por scratchpad 3cb45e23…/plantar50.cjs + tests/.tmp-medir-50.mjs):
- cerebro-curva-inteira.js: curvaComVolta(C, volta) + _validas/_comVolta escondidos por trecho (volta analisada antiga entra na freada; 3 ms; JSON igual).
- curva-inteira-tela.js: voltasComPapel (MELHOR = refVolta, ANALISADA, ÚLTIMA; vaga dupla → ANTERIOR) exportada; voltasDaCurva(c, melhorV, analisadaV) com .cif-rv-p; painelRolagem(..., analisada) (Frenagem passa ctx.feita; htmlCurvaInteira segue sem); título «· 3 de 50»; faixaPassagens(..., estreita) + pisadaEstreita (5 melhores + FEITA + ÚLTIMA, máx 7 colunas) só na Frenagem.
- mockup: frFaixaVoltas (barrinhas, altura = tempo, verde melhor, cinza descartada, laranja analisada, ponto ouro/azul) + CSS .frx-vsel/.frx-faixa/.frx-b; CIf = curvaComVolta(…, sel).
- Medido: linha 33 px com 51 voltas (antes 170), faixa 686–825 px, FEITA=7, papéis MELHOR V27 | ANALISADA V7 | ÚLTIMA V51, 0 colado no bloco, Passagens 7 colunas 0 colado folga 5,9 px.
APP: entrada-cerebro.js porta curvaComVolta(volta) (comVersaoECurva.comVolta; replay usa fonteDoReplay().ponto); Cerebro.swift RespostaCurvaVolta + curvaComVolta; ArquivoReplay.curvaComVolta async.
FALTA: ModeloTV (curvaDaVolta (volta,curva) publicado, pedirCurvaDaVolta, didSet em curvaViva limpa e repede), TelaVisoes passa, TelaFrenagem (faixa de barrinhas igual à web na linhaVoltas, curva efetiva, onChange voltaSel pede), TelaPontoIdeal (VoltasDaCurva com papéis igual voltasComPapel, PainelRolagem analisada:, FaixaPassagens estreita igual pisadaEstreita), empacotar cérebro, réguas (rolagem-juntada, tela-unica, frenagem-trecho, curva-inteira + régua nova 50 voltas c/ controles), smoke:tv-app e web pela fila, simulador, commit, Apple TV.
Backups: scratchpad 3cb45e23…/bak-50voltas/ (10 arquivos antes da obra).

### RETOMADA 1112-0250 (12/11, janela nova após /clear)
Passe × conferido agora: git status bate (7 arquivos M + tests/.tmp-medir-50.mjs + painel ??); território p1fast-50-voltas ativo; segue do item 1 do PRÓXIMO PASSO (ModeloTV.swift).
12/11 ~03h3x APP FEITO: ModeloTV curvaDaVolta/pedirCurvaDaVolta (ao vivo cérebro, replay motor de fundo; versão confere), TelaFrenagem faixa de barrinhas (contas da web: 0,35+0,65, teto 48%, 3–12 px) + curvaEf, TelaPontoIdeal voltasComPapel/PainelRolagem(melhorV, analisada)/FaixaPassagens estreita, CurvaInteira.Trecho.refVolta. Réguas: nova tests/node-smoke-tv-frenagem-50-voltas.mjs 26/0 (controles; no smoke:tv-app); provar-cerebro porta curvaComVolta (108/108); 4 réguas lendo texto antigo ajustadas (tela-unica 121/0, rolagem-juntada 26/0, curva-play 44/0) — triagem: 5 falhas, 5 régua, 0 sistema. Web visoes 120, curva-inteira 192, ponto-escolhido 27/27, replay e arquitetura rc 0; smoke:tv-app rc 0; BUILD SUCCEEDED; foto simulador conferida. auto-save 5b2a4dc94 juntado no commit.

### 12/11 ~10h15 — PEDIDO NOVO (captura 10h12 da TV web, aba Frenagem): visões em cima, voltas embaixo — NADA DE CÓDIGO AINDA
Pedido: (1) botões das visões sobem para a linha de cima da Frenagem, logo após o PLAY, à direita; sai o rótulo «VISÕES»;
(2) a legenda «melhor tempo no trecho / melhor saída» sai; (3) a linha «VOLTA ANALISADA» + barrinhas desce para o pé (onde
ficava a faixa das visões), espaço todo para as voltas; rótulo + volta escolhida = objeto SEPARADO de largura FIXA (não muda com
a largura das colunas das voltas); tudo 60% maior (fonte 9,5→15,2 / 12,5→20; faixa 26→41,6; barrinha 12→19,2, mín 3→4,8, vão
2→3,2; ponto 4→6,4; linha 28→44,8); (4) o selo AO VIVO/REPLAY menor, combinando com as pílulas, na mesma linha de cima.
Decisão minha: só na visão FRENAGEM (o PLAY só existe nela); as outras visões seguem com a faixa embaixo — perguntar no fecho se estende.
Território p1fast-visoes-topo (Sources, mockup, web/command-box, tests, Resources). Foto «antes» 1920×1080: scratchpad 7377bf56…/web-antes.png
(roteiro de foto: scratchpad 7377bf56…/foto-tv.cjs, NODE_PATH=~/Documents/Sistemas/cdai/frontend/node_modules; aba só no meu controle via CHROME_DEV_SEM_ABA=1).
PLANO WEB (mockup): htmlFrenagem ~l.10945: topo = título, trechos, PLAY, depois <span class="frx-visoes"> com VISOES (data-visao,
ativa), margin-left:auto, e <span data-frx="selo-vaga" style="width:<largura do selo em px sem escala>">; ordem nova do .frx: topo, grade3,
.frx-voltas (sem .frx-leg; .frx-vobj fixo = rótulo + .frx-vsel width fixa ~330 ellipsis; .frx-faixa flex:1, sem max-width 48%).
pintar() ~l.11586: raiz.classList.toggle('tv-visao-frenagem', visao==='frenagem'); depois do innerHTML, posicionar #cb-live-selo
inline (left/top = retângulo da vaga; right auto) e limpar o inline fora da Frenagem. Clique: painel listener ~l.10513 trata [data-visao] → ir().
CSS: html.modo-tv.pv-arranjo.tv-visao-frenagem .tv-visoes{display:none}; .tv-visao{height:765.4px;top:calc(var(--tv-cy,50%) + 24px*var(--tv-escala,1))}
(caixa vai de cy−380,5·e a cy+428,5·e = o espaço da faixa); selo menor: font/padding em calc(px * var(--tv-escala) * 1.05694).
PLANO APP: TelaRaiz (TelaVisoes.swift): na frenagem sem FaixaVisoes embaixo, quadro hq + 48e; pílulas compactas das visões ao lado do
selo no canto (medido junto em LarguraDoSelo → cantoDoSelo, que o topo da Frenagem já reserva); selo menor. TelaFrenagem: altura base
765.4 (k = min(w/1389, h/765.4)); VStack topo, grade (626 = 765−24−35−8−8−45−19), linhaVoltas embaixo ×1,6, sem legenda(), objeto fixo.
Réguas: tests/node-smoke-tv-frenagem-50-voltas.mjs (48% e 0.48 mudam → atualizar com o pedido novo), tela-unica (ALTURA_GRADE?), curva-play
(gancho do topo). Depois: smoke:tv-app + web pela fila, build, simulador, foto web, commit, Apple TV, abrir aba &v=1112f.

### RETOMADA 1112-1020 (12/11 ~10h25) — passe × conferido
Passe: nada de código ainda; território p1fast-visoes-topo desta janela. Conferido: git limpo além da ficha (só .claude-exec/ultima-tarefa.md M),
território p1fast-visoes-topo JANELA /dev/ttys007 = esta. Backup do mockup antes: scratchpad 26ca6110…/mockup-antes-1112f.html (+ cópias dos .swift/.mjs).
FEITO nesta retomada:
- WEB (mockup): topo da Frenagem = título em 2 linhas · trechos · PLAY · pílulas das visões (VISOES do cérebro, sem rótulo) · vaga do selo;
  grade; linha das voltas no PÉ (sem legenda; .frx-vobj 520 fixo; tudo ×1,6). Medido: a linha de cima precisava ~1640 em 1309 úteis
  (TV 1920×1080 = caixa 1389) → compactado (título 2 linhas 13 px, vão 12, trechos folga 6, pílulas 11,5 / 4×9, selo 10,5) → 1 linha.
  Selo encosta na vaga (posicionarSelo; medido 1678–1827 = vaga 1678–1827). Faixa de baixo some só se a Frenagem desenhou as visões
  (Frenagem vazia mantém a faixa). Pílula Motor → faixa volta e selo volta; faixa → Frenagem ok (meu controle, 12/11).
- APP: TelaRaiz (quadro +48 na Frenagem, sem FaixaVisoes, PilulasVisoes ao lado do BotaoDoSelo compacto, canto = selo + pílulas + 6k + 18);
  SeloCurto(compacto:); TelaFrenagem altura 765,4, ALTURA_GRADE 623, ordem topo → grade → voltas, objeto fixo VOBJ 520, barrinha 4,8–19,2,
  legenda() removida (estava em 999451a7a); reserva desconta a margem de 40.
- RÉGUAS: frenagem-50-voltas atualizada (27/0), tela-unica (topo 30k; 121/0), curva-play 44/0, NOVA node-smoke-tv-frenagem-visoes-topo.mjs
  11/0 com 7 controles (no smoke:tv-app). Em curso: smoke:tv-app + smoke pela fila; build do simulador.

### 12/11 10h4x — ENTREGUE + Flávio: «aprovado. pode migrar» (NÃO é a frase literal → sem autorização de produção)
Entregue: commit d6ccd1b1e; Apple TV 1141E663 instalada (cache LiveKit do instalador estava pela metade → posto de lado em
…/T/p1fast-tv-dd/SourcePackages/artifacts.quebrado-20261112 e copiado o do simulador, mesmos checksums) e relançada -canal
cockpit-bubi-dev-appletv -visao frenagem; território p1fast-visoes-topo liberado. Pergunta de estender às outras abas: sem resposta.
MIGRAÇÃO (montando o pacote): ar do p1box = dpl_AH8P51r8NbJvFSau4SQzkfkxzQN8 (criado 10/11 10:26, lido 12/11 via vercel inspect).
PRÓXIMO: montar dist/p1box-tv do HEAD (tools/montar-p1box-tv.mjs + smoke:montar-p1box-tv), conferir × ar
(tools/conferir-p1box-no-ar.mjs dpl_AH8P51… dist/p1box-tv) → listar os arquivos que mudam (inclui tudo da TV desde 10/11, não só
a Frenagem: ver git log desde a publicação de 10/11) → escrever .claude-exec/PACOTE-tv-frenagem-visoes-topo.md no molde
PACOTE-tv-box-coluna-mapa.md (ENTRA/NÃO ENTRA, passos com deploy --prod --skip-domain + conferir + promote, validação, desvincular)
→ entregar a frase pronta para ele copiar.

### RETOMADA 1112-1114 (12/11 11h20) — passe × conferido
Passe: falta montar o PACOTE da TV web. Conferido: HEAD d6ccd1b1e, git limpo além da ficha; ar = dpl_AH8P51… (inspect 12/11, production, 10/11 10:26).
FEITO: montar-p1box-tv → 122 arquivos (smoke 17/0); conferir × ar = 110 idênticos, 12 diferentes (todos /tv/); pacote de git archive 82f1105cc × ar = 116/116
APROVADO (ar = 82f1105cc exato); ensaio do pacote 17/0; arquitetura 71/0; régua Frenagem 12/0. PACOTE-tv-frenagem-visoes-topo.md escrito.
Falta: a frase dele, no dia. Pergunta aberta: estender «visões em cima» às outras abas.

## 21/11 · VISÃO «EQUIPAMENTOS» (tecla 6): status dos 14 + Celta 3D, navegador E app Apple TV (janela «P1FAST - aba 3D status dos equipamentos», território p1fast-equip3d-1121)
### RETOMADA 1121-1744 (21/11 ~17h5x) — passe × conferido
Passe: navegador pronto e provado; app no meio (exportador, texturas, porta P1TV.equipamentos, cérebro reempacotado; provar-cerebro 107/108 — falta a lista de visões 5→6); Swift não escrito.
Conferido: git diff = cerebro-tv.js, entrada-cerebro.js, package.json, node-smoke-tv-equipamentos.mjs, celta-3d.js, equipamentos-3d.js (+ Resources/celta/ e 2 tools novos, não rastreados); HEAD auto-save b449d5b3f 17:36; VISOES da fonte = 6 (…,equipamentos tecla 6); provar-cerebro.mjs l.328 ainda espera 5. Território p1fast-equip3d-1121 = /dev/ttys016 = esta janela. Backups em .claude-exec/obra-equipamentos-3d-20261121/.
### Estado 21/11 ~18h3x (retomada 1121-1744)
FEITO: provar-cerebro lista de visões 5→6 + 'equipamentos' na porta (108/108); smoke:tv-app inteiro verde (1:51). Swift ESCRITO, NÃO compilado ainda:
Cerebro.swift (struct Equipamentos; EstadoVideo virou Codable; func equipamentos(agoraMs:video:)); ArquivoReplay.swift (TiqueReplay.equipamentos);
ModeloTV.swift (@Published equipamentos, lerEquipamentos a 5 Hz ao vivo, 'equipamentos' no replay n%2, zerar); TelaVisoes (case "equipamentos");
TelaInicio (ícone "sensor" + frase); TelaEquipamentos.swift NOVA (DiretorEquipamentos único: lê Resources/celta, PBR com cores LINEARES como o Three r128,
CADisplayLink na thread principal, câmeras/camadas/cores do índice, rótulos em 2 colunas no SwiftUI, lista focável, cartão, força G);
project.yml: Resources/celta como pasta (type: folder). Catraca node-smoke-tv-equipamentos.mjs ganhou a seção 6 (app): 70/70 APROVADO.
Backups dos .swift/.yml/.mjs: .claude-exec/obra-equipamentos-3d-20261121/*-antes*.
EM CURSO: compilação do simulador 8867B2A6 numa cópia limpa (árvore 8ea6b0ab6 de índice temporário; scratchpad 8d25053e…/copia; derivedData $TMPDIR/p1fast-tv-dd,
baixando os pacotes do zero; log scratchpad 8d25053e…/build-sim.txt).
FALTA: corrigir erros de compilação se houver; simular com `-visao equipamentos` e fotos (simctl io screenshot), comparar cor/luz com a foto da web
(scratchpad cc3730d9…/r-tocando.png); Release no aparelho 1141E663; abrir a aba web no Chrome dele; ficha de memória; commit.
Ponto de parada 21/11 18h0x: RETOMAR 1121-1801 (compilação do simulador em segundo plano, log scratchpad 8d25053e…/build-sim.txt).
### RETOMADA 1121-1801 (21/11 18h0x) — passe × conferido
Passe: compilação do simulador em segundo plano. Conferido: log build-sim.txt = «BUILD SUCCEEDED» (tarefa de fundo saiu 0); cópia compilada = worktree
(diff -rq só node_modules). Simulador 8867B2A6: instalado e aberto com -visao equipamentos; foto scratchpad 17c814b4…/app-1.png.
Achados × web: (1) bloom do app (bloomIntensity 0,35) lava o amarelo e infla o halo do nó do canal — a web não tem bloom; (2) o carro corta à
esquerda porque o palco do app é mais estreito (≈1,45) e o ângulo da câmera é vertical fixo 30°; a web na TV 16:9 tem o mesmo defeito
(robô mediu palco 1468×616 = 2,38 numa janela 1920×809 — a foto da web era de janela larga). Conserto: ASPECTO_REF no DESENHO (fonte única,
vai ao índice do app pelo exportador); abaixo dele o ângulo abre para manter a largura. Backups *-antes-enquadrar* na pasta da obra.
### Estado 21/11 ~19h (retomada 1121-1801) — app compila, simulado e igualado à web
FEITO (cada um com foto do simulador 8867B2A6 e medida de cor em BMP, scratchpad 17c814b4…/app-N.png):
1. Enquadramento: DESENHO ganhou fov 30 + aspectoRef 2,3; anguloCamera(aspecto) na web (tamanho()) e a mesma conta no app (quadro()).
   Web numa TV 16:9 simulada (CDP 1920×1080, palco 1064×616 = 1,73) e app (palco ≈1,45): carro entre as colunas de rótulos.
2. Bloom do app desligado (a web não tem).
3. Piso: o plano da sombra (shadowOnly 12×12, grava profundidade) escondia o piso 2 mm abaixo → piso com renderingOrder −10 sem ler
   profundidade. Chão perto: app (74,88,112) × web (76,89,110).
4. Cor da pintura: a web faz pow(cLado, 2.2) na arte e usa limão/verde LINEARES → app decodifica a arte como sRGB (imagemSrgb) e o
   exportador grava a cor de vértice do teto LINEAR (tirada a paraSrgb). Curva ACES do three r128 (exposição 1,05) material a material
   (curvaDaWeb/comCurva), câmera sem o HDR do SceneKit. Capô: app (239,241,197) × web (239,240,175).
5. paraLinear robusta (8 bits) + preferredRange .standard nas texturas desenhadas (sem efeito visível medido; protege contra falha muda).
Catraca node-smoke-tv-equipamentos.mjs: 84/84 APROVADO (ângulo, bloom, arte sRGB, vértice linear, curva, piso; cada um com controle).
Tela inicial do app: 6º cartão «Equipamentos» com ícone sensor (foto inicio.png). Web no meu controle roda o módulo novo (cache limpo por CDP).
EM CURSO: npm run smoke:tv-app; build Release assinado para a Apple TV 1141E663 (udid 8608a76f…, log scratchpad 8d25053e…/build-release.txt).
### Fecho 21/11 ~18h5x
smoke:tv-app saída 0 (provar-cerebro 108/108 e as demais seções verdes). Commit 5b02985bb (só arquivos da obra; árvore limpa).
Aba web aberta no Chrome dele (chrome-dev.sh abrir …?tv=1&visao=equipamentos): módulo novo, contagem 0/0/9/5 = app.
BLOQUEADO (passo dele): Release assinado para a Apple TV → «No Accounts» (lista de contas do Xcode vazia, de novo; ver memória
reference_p1fast_xcode_conta_cai_20261112). 1ª tentativa com o aparelho: «Device is busy (Preparing Apple Cinema (4))». Última instalação
registrada na TV: 12/11 18h04, licença grátis até 19/11 18h04 (memória) — nenhuma posterior nas fichas.
Pendência p1fast-appletv-equipamentos-instalar criada (22/11 9h) — NÃO dispara: vigia pausado pelo Flávio desde 16/10 (slug fora de
LIBERADAS-NA-PAUSA). Escuta em 2º plano nesta janela: lista de contas do Xcode a cada 20 s, até 3 h; voltou = instalar e abrir -visao equipamentos.
### PEDIDO NOVO 21/11 ~19h (palavras dele, no chat)
1. «não coloque o desenho sem raio-x.. está muito feio. não vamos usar.. vamos usar somente com o raio x. melhore o resultado e a inteligência.»
2. «está ruim de ver o local onde está o sensor»
Leitura: carro SEMPRE em raio-X (web e app; sai o botão Raio-X das CAMADAS e o estado opaco); melhorar o visual do raio-X e deixar o
LOCAL de cada sensor fácil de ver (marcador maior/destacado, linha até o rótulo, peça do sensor acesa); «inteligência» = a tela guiar o
olhar (ex.: destacar quem não transmite) — dizer a ele como foi lido. Mapa no código: equipamentos-3d.js l.45 (camada raioX), l.384/421
(raioXPedido), l.589-591 (querRx), l.666 (celta.raioX(0)); celta-3d.js l.555 raioX(f); app TelaEquipamentos.swift aplicarRaioX + quadro().
Nada alterado ainda neste pedido. Escuta da conta do Xcode segue em 2º plano (até ~21h50).
3. «me permita ajustar o ponto onde vai ficar a placa mostrando o sensor e onde será o ponto do sensor no carro.» → MODO AJUSTAR: arrastar
placa e ponto, gravar em fonte única JSON (molde layout-ponto-ideal.json), web e app leem dela.
Ponto de parada 21/11 18h5x: RETOMAR 1121-1848b (passe /Users/imac/.claude/retomadas/20261121-1848b-p1fast.md).
### RETOMADA 1121-1848b (21/11 ~19h1x) — passe × conferido
Passe: pedido novo (raio-X sempre, local do sensor, modo ajustar) nada feito; HEAD 5b02985bb. Conferido: HEAD 5b02985bb, árvore limpa além da ficha;
território p1fast-equip3d-1121 = /dev/ttys016 = esta janela; conta do Xcode = 0 (segue caída); servidor 5207 responde 200.
### Estado 21/11 ~19h0x (retomada 1121-1848b) — pedido novo: web PRONTA e provada; app compila, falta o raio-X aparecer no app
FEITO (backups *.antes-raiox-1121 em .claude-exec/obra-equipamentos-3d-20261121/):
- celta-3d.js: RAIOX (fonte única: casca #a9c8ff base .012 borda .42 expoente 3.4; pintura .06 vidro .05 escuro .10 luzes .35) + casca
  (ShaderMaterial de contorno, aditivo) na raioX(f). equipamentos-3d.js: sem camada Raio-X, celta.raioX(1) fixo; alvo SVG por ponto
  (.eq-mk) + linha na cor do status até a placa; placas fixas (lay.placas) ou colunas; modo AJUSTAR (botão, faixa, arrastar placa e
  alvo com captura no palco; alvo cai na peça sob o cursor, senão lataria, senão plano da câmera); layoutValido exportado;
  lista na ordem pac.ordem; subtítulo = pac.resumo. Cérebro: ORDEM_ATENCAO, ordem, resumo {nivel, texto}.
- Servidor DEV 5207: POST /api/layout-equipamentos (régua = layoutValido); religado (log scratchpad c52191ef…/servidor-5207.log).
- web/command-box/layout-equipamentos.json NOVO — ATENÇÃO: está com o layout de TESTE do robô (14 placas + gps) → ZERAR antes do commit
  (clicar Placas automáticas + Pontos do desenho, ou gravar {"pontos":{},"placas":{},"em":null}).
- Prova web (robô, 1920×1080, scratchpad c52191ef…/arrastar.cjs): placa da FT470 +300/−140 exato, 14 placas congeladas, alvo do GPS caiu
  no pixel pedido (254,353), arquivo gravado pelo servidor; fotos rx-2c.png, aj-2c.png.
- App: IndiceCelta.raioX, LayoutEquipamentos (recurso), casca (cópia da lataria com materialCasca), alvos (AlvoSensor), placas fixas,
  linhas por status, resumo e ordem (Cerebro.swift Equipamentos.ordem/resumo); project.yml + xcodegen (pbxproj ganhou TelaEquipamentos,
  celta e layout-equipamentos — o pbxproj gravado estava sem eles). Reempacotado cérebro, exportado Celta, artes regravadas.
  Catraca node-smoke-tv-equipamentos 84/84 (ainda SEM as provas novas). BUILD SUCCEEDED (simulador, cópia scratchpad c52191ef…/copia).
PROBLEMA ABERTO: foto do simulador (app-rx-1p.png) = carro OPACO, sem casca, embora aplicarRaioX(1) rode no quadro. Hipótese: mudar
  SCNMaterial.transparency/writesToDepthBuffer depois do 1º desenho não pega (material com shaderModifier comCurva). PRÓXIMO: trocar por
  SCNNode.opacity por material (juntar nós por p.material no montar; vidro = r.vidro/0.5) e, se a casca seguir invisível, readsFromDepthBuffer
  = false nela; recompilar (rsync p/ copia + xcodebuild igual build-sim.txt), simctl install/launch -visao equipamentos, foto × web.
DEPOIS: provas novas na catraca (seção 7: raio-X fixo sem camada, RAIOX no índice, layoutValido com controle, rota do servidor, alvos,
  resumo/ordem com controle, app lê layout); smoke:tv-app; zerar layout; commit só da obra; abrir aba no Chrome dele (chrome-dev.sh abrir).
Ponto de parada 21/11 19h07: RETOMAR 1121-1907 (passe /Users/imac/.claude/retomadas/20261121-1907-p1fast.md).
### RETOMADA 1121-1907 (21/11 ~19h1x) — passe × conferido
Passe: web pronta e provada; app compila mas raio-X não aparece (carro opaco); próximo = SCNNode.opacity. Conferido: HEAD 9ee71af5a (auto-save 18:54 sobre 5b02985bb);
13 modificados + layout-equipamentos.json novo (layout de TESTE, zerar antes do commit); território p1fast-equip3d-1121 = /dev/ttys016 = esta janela (somados ios/p1fast-tv, layout, servidor-replay).
### Estado 21/11 ~19h2x (retomada 1121-1907) — raio-X do app RESOLVIDO; catraca seção 7; layout zerado
- App: raio-X aplicado NA MONTAGEM (antes do 1º desenho) e pela OPACIDADE DO NÓ (nosPorMaterial; vidro = total/0,5; lataria sem
  gravar profundidade) — backup TelaEquipamentos.swift.antes-opacidade-no-1121. Fotos do simulador (scratchpad c52191ef…):
  app-rx-2p.png (layout de teste: FT470 no alto, onde o robô arrastou) e app-rx-3p.png (layout zerado) = web-final-p.png.
- Catraca node-smoke-tv-equipamentos.mjs seção 7: 110/110 APROVADO (26 novas, cada uma com controle). Triagem das 2 que
  falharam na 1ª rodada: régua minha (FT470 e RPM param juntos → 1º da lista é FT470; frase «pararam»), sistema certo.
- layout-equipamentos.json ZERADO (teste do robô guardado em obra-equipamentos-3d-20261121/layout-equipamentos.teste-do-robo-1121.json);
  cópia do navegador do robô (localStorage) limpa. Web lida no robô: frase do cérebro, lista na ordem de atenção, 20 alvos, botão Ajustar.
- Conta do Xcode: 0 (segue caída) → instalação na Apple TV bloqueada (pendência p1fast-appletv-equipamentos-instalar).
### PEDIDO NOVO 21/11 ~19h4x (4 fotos dele em ~/Downloads: 18042026-IMG_0020.jpg, «WhatsApp Image 2026-05-20 at 20.15.27 2.JPG», «IMG_2077 2.JPG», «19042026-IMG_1079 2.JPG»)
Palavras (ditado): «Faço um desenho da silhueta mais adequado à imagem do carro, e tenta inclusive fazer o desenho agora com o corpo, mas está
muito ruim que desenho anterior, nem parece o carro». Leitura: perfil do Celta pela foto + corpo pintado visível no raio-X.
### Estado 21/11 ~20h1x — silhueta medida e aplicada; NADA commitado desde 5e1bd8f45
FEITO (backups *.antes-silhueta-1121 na pasta da obra):
- Ferramentas no scratchpad c52191ef…/perfil: sobrepor.cjs (foto + linhas, playwright), perfil-modelo.mjs (projeta o Celta na foto pelas 2 rodas,
  184,4 px/m, giro −0,83°), inverso.mjs (px da foto → metros). Fotos copiadas em scratchpad …/fotos (lado.jpg = a do WhatsApp).
- celta-3d.js: MEDIDAS frenteX 1.955 / trasX −1.78; yTopo/yCintura0/yBaixo/ySoleira/largura0 medidos na foto; caixa de roda ARCO_R 0.315
  centro RODA_Y−0.03; janelas PB 0.83/0.17, VT −1.50/−1.70, B_COL −0.52/−0.43, COL_A 0.665→0.235, COL_C −1.36→−1.16, h 0.04–0.87;
  peças reposicionadas (faróis, lanternas, retrovisor 0.47/0.87, grades, reboques, aerofólio −1.48/1.268, gaiola abaixo do teto, painel 0.62/0.76,
  tela, volante, RaceBox 0.55/0.875, câmera 0.24/1.15, servo/mestre 0.70, escape −1.76); pintura nova pela foto: LISTRA exportada
  (faixa, arco, porta −0.42, nome 'AUTDOR' — é o que está escrito no carro, texto −0.58..0.86 y 0.50, placa 80 em 0.99/0.70);
  RAIOX pintura 0.40 vidro 0.15 escuro 0.30 luzes 0.70, casca borda 0.30.
- cerebro-tv-equipamentos.js onde3d: gps/acelerometro (0.55,0.93,∓0.06), camera (0.22,1.15,−0.12), freio (0.98,0.70,−0.42).
- Sobreposição scratchpad …/perfil/novo.png: contorno vermelho bate com a foto. Fotos web: scratchpad …/limpo-lado.png, limpo-frente.png, limpo-3d.png.
FALTA: (1) decalque do anime da foto na lateral traseira (recorte da foto de lado, cor ajustada ao COR.verde, círculo da roda recortado,
vigia vira pintura) — opcional, maior ganho de «parece o carro»; (2) node tests/node-smoke-tv-equipamentos.mjs (caixas/pontos dentro do carro,
RAIOX no índice) e ajustar provas; (3) app: exportar-celta.mjs, gravar texturas (roteiro no cabeçalho de gravar-texturas-celta.mjs), empacotar
cérebro (onde3d mudou), xcodegen se preciso, compilar simulador (molde build-sim-3.txt), foto; (4) smoke:tv-app; (5) commit só da obra;
(6) abrir a aba no Chrome dele.
Ponto de parada 21/11 20h04: RETOMAR 1121-2004 (passe /Users/imac/.claude/retomadas/20261121-2004-p1fast.md).
### RETOMADA 1121-2004 (21/11 ~20h1x) — passe × conferido
Passe: silhueta aplicada em celta-3d.js + onde3d no cérebro, nada commitado. Conferido: HEAD 5e1bd8f45; modificados = ficha, celta-3d.js,
cerebro-tv-equipamentos.js; backups *.antes-silhueta-1121 presentes; território p1fast-equip3d-1121 = /dev/ttys016 = esta janela.
### Estado 21/11 ~20h2x (retomada 1121-2004) — decalque do personagem FEITO e provado (web + app simulador)
- celta-3d.js: DECALQUE (foto web/command-box/celta-lado-foto.jpg = WhatsApp 20/05, md5 6ed2bc7e…; encaixe pelas 2 rodas,
  encaixeDaFoto/matrizFotoNaLateral; chave de verde → COR.verde, gama 0.72; caixa x −1.62..−0.42, y 0.19..1.27, nunca acima de
  yTopo−0.03, roda de trás vazada r 0.335, mão por baixo do nome (x > −0.62 só y < 0.37)); carregarDecalque (async) redesenha
  as laterais no mesmo canvas da textura; vigia lateral = PINTURA (COL_C saiu). Backup celta-3d.js.antes-decalque-1121.
- servidor-replay.mjs: tipo .jpg/.jpeg (religado 20:1x, pid novo, log no scratchpad c52191ef…/servidor-5207.log).
- gravar-texturas-celta.mjs: snippet aguarda carregarDecalque; RECUSA sem decalque; texturas.json guarda sha da foto.
- Artes regravadas, exportar-celta (46 partes), cérebro empacotado (onde3d novo; impressão bc92d5f89a771736).
- Catraca seção 4/6: 123/123 (13 novas: medidas da FOTO, vigia pintura, foto no tamanho, encaixe + controle físico, matriz
  nos 2 lados, corpo no raio-X ≥0,3, artes com a foto, personagem na arte ≥50% fora do verde × porta ≤2%). Triagem das 2
  reprovações da 1ª rodada: régua (vidro traseiro contado como vigia; controle de rodas trocadas tautológico). Verde × cegueira:
  arte antiga rosto 0,000 (reprova), nova 0,846; geometria antiga 1.100 vidros na vigia, nova 0.
- Simulador 8867B2A6: BUILD SUCCEEDED (cópia scratchpad c52191ef…/copia), foto scratchpad 9d34a7cf…/app-dec.png = web.
- smoke:tv-app saída 0 (provar-cerebro 108/108 e demais aprovadas; saída em scratchpad 9d34a7cf…/smoke-tv-app.txt). Commit a seguir.
Commit c779fec62 (21/11 20h3x). Território p1fast-equip3d-1121 liberado. Apple TV: conta do Xcode 0; vigia de pendências PAUSADO por ele e o slug p1fast-appletv-equipamentos-instalar fora de LIBERADAS → não dispara sozinho; lista do git archive da pendência corrigida (layout-equipamentos.json).

## 22/11 · PLACAS E BOLINHAS DO 3D (janela «P1FAST - placas e bolinhas do 3D», território p1fast-placas-1122)
PEDIDO (palavras dele): «no 3D, tente organizar as placas para em qualquer visão elas não atrapalharem, e tente colocar a bolinha no lugar
correto daquele sensor em cada exemplo, mas quando clicar na placa, ativa, deixa mais forte a linha e a bolinha onde está».
DIAGNÓSTICO (nada de código alterado ainda): às 00:15 ele arrastou placas e pontos (layout-equipamentos.json modificado, NÃO commitado;
cópia em obra-equipamentos-3d-20261121/layout-equipamentos.ajuste-do-flavio-20261122-0015.json). (1) Placa arrastada vira ponto FIXO no espaço
do carro e o soltar congela TODAS (equipamentos-3d.js, pointerup do ajuste) → nas outras visões caem em cima do carro, uma sobre a outra e fora
da tela (fotos scratchpad 9d34a7cf…/aj-3d-c.png, aj-lado-c.png). (2) Ponto arrastado cai na CASCA (o raio pega a lataria/peça sob o dedo)
→ profundidade errada nas outras visões (GPS/acelerômetro/câmera foram para o TETO; FT470 caiu no para-brisa). Defaults do cérebro (onde3d)
já batem com as peças do desenho (RaceBox 0.55/0.875/0, cam 0.24/1.15, mestre/servo, borboleta, sensRot, régua, tanque, Nano, ftTela).
Sem registro de onde cada aparelho está instalado (memória P1 Fast e docs: nada). Evidências: foto (haste preta no teto em x≈0,24 = câmera?)
+ arrasto dele (câmera no teto à frente); RaceBox inclinado ~31° (memória) + arrasto ao teto atrás → provável na gaiola atrás do piloto.
PLANO: (1) placas 100% automáticas em espaço de TELA, recalculadas por quadro em qualquer visão: função pura arrumarPlacas (módulo novo sem
DOM, ex.: web/command-box/placas-equipamentos.js): retângulo do carro projetado, lados esq/dir/cima/baixo com capacidade, cada placa no lado
mais perto do seu alvo, ordenadas pela coordenada do alvo (linhas sem cruzar), sem sobrepor, dentro do palco, fugindo do cartão, da força G e
da barra; carro enchendo a tela (cabine/motor/foco) → colunas nas bordas. lay.placas deixa de valer (web e app); arrastar placa sai do
Ajustar (só bolinha); placas do JSON zeradas (backup acima). (2) Clique na placa = selecionar(id): linha e alvo mais fortes (mais grossa,
opaca, alvo maior, anel dourado), os outros esmaecem; conferir pointer-events das .eq-rot. (3) Bolinhas: na peça do desenho; câmera e peça
cam para o teto à frente (2 evidências); RaceBox: decidir (gaiola atrás × painel) e DIZER a ele o que ficou por leitura minha; lay.pontos
zerado (backup); onde/onde3d no cérebro + reempacotar. (4) App: RotulosEquipamentos.arrumar() com a MESMA regra (porta JS no cérebro
empacotado ou Swift + prova por fixture) e o mesmo destaque do escolhido. (5) Catraca: sem sobreposição e fora do carro nas 7 VISTAS
(com controle), placas fixas ignoradas, destaque, pontos nas peças. (6) Fotos web nas 7 vistas + simulador; commit; abrir aba.
Ponto de parada 22/11 00h2x: RETOMAR 1122-0021 (passe /Users/imac/.claude/retomadas/20261122-0021-p1fast.md); nada de código alterado nesta obra.

### RETOMADA 1122-0021 (22/11, conversa nova após /clear)
Passe diz: só diagnóstico e plano; layout-equipamentos.json modificado por ele 00:15 e não commitado; backup feito; território p1fast-placas-1122.
Conferido agora: git status = só ultima-tarefa.md e layout-equipamentos.json modificados + backup não rastreado; cmp backup × atual = IGUAL;
HEAD c779fec62; território p1fast-placas-1122 ainda desta janela (/dev/ttys016). Sigo do item 2 do passe (arrumarPlacas).

### 22/11 ~00h40 — ESTADO (conversa 1122-0021, antes do ponto de parada)
FEITO E PROVADO NA WEB (DEV, nada commitado):
- web/command-box/placas-equipamentos.js (NOVO, puro): arrumarPlacas — colunas esq/dir encostadas no carro, 1 fileira em cima/embaixo
  (2ª só p/ sobra), 3ª rodada colunas nas BORDAS na altura do carro (modo 'misto'), tudo nas bordas só se nada couber; apego 40 px.
- celta-3d.js: contornoDoCarro (64 direções + 6 eixos, 59 pontos) devolvido como celta.contorno; câmera → (0.20,1.20,-0.25) e
  RaceBox → arco da gaiola (-0.42,1.292,0). cérebro: onde/onde3d de gps, acelerometro, camera atualizados.
- equipamentos-3d.js: placas pela conta nova (desliza), clique na placa/alvo = destaca SEM voo (lista ainda voa), linha .sel
  grossa+brilho, alvo .sel scale 1.45 + anel pulsando, outros .esm; Ajustar só alvo, cai só em peça de dentro/roda; sem placa fixa.
- layout-equipamentos.json zerado com em=2026-11-22T03:34:06.904Z (backup do ajuste dele em obra-equipamentos-3d-20261121/).
- Prova: scratchpad 62f6657f…/vistas.mjs (7 vistas, 1205×805 e 923×616 com cartão): 0 sobrepostas, 0 no carro, 0 fora, 0 em barra.
  Navegador (foto-vistas.cjs, palco 923×616): 7 vistas, 14 placas, 0 sobrepostas, 0 fora, 0 erros; fotos em scratchpad 62f6657f…/fotos.
FALTA: (1) conferir foto 3d-sel.png (destaque); (2) APP: P1TV.arrumarPlacas em entrada-cerebro.js (~l.389) + empacotar; contorno no
índice (exportar-celta.mjs) + IndiceCelta.contorno; diretor: carro na tela pelo contorno (trocar cantos l.311/956), canal; tirar
placasTela/layout.placas; RotulosEquipamentos chama a porta (cartão por preference); destaque igual; xcodegen se preciso; build-sim + foto;
(3) catraca seção 8 (7 vistas com controle, destaque, ajuste sem placa) e ajustar provas antigas (appLeLayout exige NÃO usar placas);
(4) npm run smoke:tv-app; commit só da obra; chrome-dev.sh abrir a aba; dizer a ele onde ficaram câmera e RaceBox (leitura minha).
Ponto de parada 22/11 00h4x: RETOMAR 1122-0040 (passe /Users/imac/.claude/retomadas/20261122-0040-p1fast.md).

### RETOMADA 1122-0040 (22/11, conversa nova após /clear)
Passe diz: web pronta e provada (placas automáticas, destaque, contorno, câmera/RaceBox movidos, JSON zerado), nada commitado; falta app, catraca, commit.
Conferido agora: git status = 6 arquivos M (ficha, celta-3d, cérebro equipamentos, equipamentos-3d, layout JSON, placas-equipamentos — este rastreado pelo
auto-save 111f9447a 00:30:59); fotos das 7 vistas (com e sem seleção) em scratchpad 62f6657f…/fotos (00:37–00:39); território p1fast-placas-1122 ainda
desta janela (/dev/ttys016). Sigo do item 1 do passe (conferir foto 3d-sel.png) e depois o APP.
### 22/11 ~01h — APP FEITO E PROVADO; catraca seção 8; commit (retomada 1122-0040)
- Foto web 3d-sel.png conferida: escolhido com linha grossa dourada, alvo 1,45× com anel, outros esmaecidos — sem ajuste de CSS.
- Índice do app leva celta.contorno (exportar-celta.mjs; 59 pontos); Celta e artes regravados (artes pintadas no Chrome de prova sem janela,
  roteiro scratchpad bacae3fc…/texturas.cjs). Porta P1TV.arrumarPlacas (entrada-cerebro.js) + empacotado (impressão 36276eb94b86aa5e).
- TelaEquipamentos.swift: diretor projeta o contorno (carroNaTela) e o nó do canal (canalNaTela), pede o arranjo à porta (static arrumador,
  ligado pelo ModeloTV — não monta o 3D na abertura), anterior (apego) e deslize; o que está por cima medido no palco (PorCimaDoPalco:
  vistas, camadas, cartão/dica, força G); placasTela/layout.placas e as colunas antigas saíram; destaque igual à web (linha 2,8 com brilho,
  alvo 1,45× anel pulsando, outros .22/.35/.5, escolhido por cima). `-equip-prova` = roteiro de prova (7 vistas + escolher câmera, console).
- Simulador (8867B2A6, BUILD SUCCEEDED, log scratchpad bacae3fc…/build-sim.txt): console [equip-prova] nas 7 vistas + escolhido:
  14 placas, 0 sobrepostas, 0 sobre o carro, 0 fora, 0 sobre barra/cartão (palco 1207×850); fotos scratchpad bacae3fc…/sim/f03.png (frente),
  f22.png (câmera escolhida).
- Catraca node-smoke-tv-equipamentos.mjs: 146/146 (seção 8 com 4 palcos × 7 vistas + controle «placa em cima do sensor» que REPROVA,
  apego com controle, porta ida e volta, destaque web/app com controle; provas antigas: app NÃO lê layout?.placas). Triagem da 1 falha na
  1ª rodada: régua minha (alvo a 20 px do meio empata com o apego de 40 px), sistema certo.
- smoke:tv-app (cadeia inteira, última 12/12) e smoke:arquitetura 72/0 aprovados.

## 22/11 · PEDIDO NOVO «adicione o notebook» (depois do commit 678e16e68) — NADA de código alterado ainda
Leitura: o notebook do cockpit vira o 15º equipamento da visão (web + app). Fatos conferidos: tudo do carro chega ao canal pelo notebook
(docs/ARQUITETURA_DEFINITIVA.md §1 «notebook no carro»; CLAUDE.md «Celular SÓ TRANSMITE»: GPS/força G do RaceBox e amostras da FuelTech
vêm do notebook); o desenho JÁ tem a tela do piloto no painel (celta-3d.js l.637: tela 0.475/0.93/−0.22, «P1 FAST · cockpit do piloto»).
Onde fica o CORPO do notebook não está registrado (CLAUDE.md fala em tela 10,5" externa; memória fala «notebook 10,5"») → bolinha na tela
do piloto = leitura minha, dizer a ele (arrasta no Ajustar se for outro lugar).
Ajuste DELE às 10h07 (layout-equipamentos.json, pontos de volante, suspensão, rpm, cambio, ft470; em 13:07:31Z) = PRESERVAR e entrar no commit.
PLANO: (1) cerebro-tv-equipamentos.js: item 15 {id 'notebook', nome 'Notebook do cockpit', curto 'Notebook', grupo 'dados', fonte 'notebook',
onde 'Notebook Windows do cockpit, com a tela de 10,5" do piloto no painel', caminho 'RaceBox, rede CAN e câmera → notebook → canal ao vivo
e sala de vídeo', onde3d [[0.465,0.93,−0.22]]}; estadoNotebook(snap, amostras, agoraMs, replay): ok = snap.fresco OU amostra ≤ SEM_AMOSTRA_MS
(detalhe «Chegando agora: GPS do RaceBox e/ou FuelTech»; replay ignora amostras); parado = chegou e parou (haS = o mais novo); aguardando =
nada; SEM tPonto; «14» → 15 nos comentários (cérebro l.44, ModeloTV l.75, Cerebro.swift l.740, TelaVisoes l.65). (2) catraca: PEDIDO + 'notebook';
vazio '0/0/10/5'; sessão real ok === 3 (GPS, acelerômetro e notebook); app.total === EQUIPAMENTOS.length; seção 8 length === EQUIPAMENTOS.length;
provas novas do notebook com controle (GPS só, amostra só, os dois velhos = parado, nada = aguardando, replay). (3) empacotar cérebro; app sem
mudança de Swift além de comentários; build-sim + `-equip-prova` (15 placas, 0 sobrepostas) + foto; web no Chrome de prova (conferir-web.cjs,
scratchpad bacae3fc…); smoke:tv-app; smoke:arquitetura; commit (com o ajuste dele); recarregar a aba dele (chrome-dev.sh abrir).
Ponto de parada 22/11 10h1x: RETOMAR 1122-1011 (passe /Users/imac/.claude/retomadas/20261122-1011-p1fast.md); notebook ainda sem código.

### RETOMADA 1122-1011 (22/11, conversa nova após /clear)
Passe diz: notebook sem código; plano completo acima; layout dele das 10h07 a preservar; território liberado.
Conferido agora: git status = só ficha e layout-equipamentos.json M (layout mtime 10:07:31, +53/−2); HEAD 678e16e68; nenhum território P1 Fast
ativo → reivindicado p1fast-notebook-1122 (cérebro, catraca, ios/p1fast-tv, ficha). Sigo do item 2 do passe (código do cérebro).
### 22/11 ~10h35 — NOTEBOOK FEITO E PROVADO (retomada 1122-1011), falta só smoke:tv-app/arquitetura + commit + aba dele
- Cérebro: item 15 'notebook' (fonte 'notebook', onde3d na tela do piloto 0.465/0.93/−0.22) + estadoNotebook (ok = GPS fresco OU amostra ≤ 3 s;
  parado = há quanto pelo mais novo; aguardando; replay ignora o canal; sem valores, sem tPonto). Comentários 14→15 (Cerebro/ModeloTV/TelaVisoes).
- Efeito colateral achado e consertado: a LISTA à direita não rola e já cortava o último com 14 (web: conteúdo 708 para 618 de lugar em 1920×1080;
  app: palco 850/909 entrando por baixo da barra de visões). Linha mais justa na web e no app (vão 3→2, espaço interno 6→3), sem mexer em fonte.
- Catraca 161/161 (notebook: 8 provas com controle; régua das placas agora também com as posições AJUSTADAS dele do layout — 4 palcos limpos;
  lista justa com controle). Controle: cérebro de antes → REPROVA (saída 1). 1 falha triada: índice do Celta guarda o sha do equipamentos-3d.js
  (mexi no CSS) = régua certa → exportar-celta.mjs regravou (só o sha mudou).
- Web (Chrome de prova 9340, roteiro scratchpad 924da1b5…/conferir-web.cjs): 15 itens; 7 vistas × 15 placas, 0 sobrepostas; lista sem corte em
  1920×1080, 1280×720 e 1440×900; 0 erros; cartão do notebook certo. Fotos scratchpad 924da1b5…/fotos.
- App (simulador 8867B2A6, BUILD SUCCEEDED com pasta de build nova scratchpad 924da1b5…/dd — a antiga em /var/folders perdeu o Info.plist dos
  pacotes LiveKit): [equip-prova] 7 vistas + escolhido: 15 placas, 0 sobrepostas, 0 sobre o carro, 0 fora, 0 sobre barra (palco 1207×807);
  lista com os 15 (foto scratchpad 924da1b5…/sim/f01.png).
- Auto-save 10:13 (c2925366d) já levou o layout dele das 10h07 + o 1º comentário do cérebro: preservado no git.
### 22/11 11h04 — INSTALADO NA APPLE TV (pedido dele: «eu estava pedindo que você abrisse o TV Box, que está lá no Apple TV»)
Conta do Xcode de volta (DVTDeveloperAccountManagerAppleIDLists com identifier). Cópia limpa (git archive 4c4f37d87 ios/p1fast-tv + bubi.jpg +
layout-equipamentos.json + layout-ponto-ideal.json) → xcodegen → Release assinado (udid 8608a76f…, BUILD SUCCEEDED, log scratchpad
924da1b5…/build-release.txt; pasta de build nova 924da1b5…/dd-release) → perfil inclui a TV, vale até 2026-11-29T14:01Z (29/11 11h01) →
devicectl install + launch -visao equipamentos → processo 686 rodando. cerebro-tv.js do .app md5 3042d0d4… = HEAD. Pendência concluída.

## 22/11 ~11h15 · PEDIDO NOVO (palavras dele): «quando está selecionada uma plaqueta e eu clico em fechar, ela não fecha. E quando clicar numa
## plaqueta, abre a janela com os dados que ela está coletando [...] que faça sentido para o ser humano: cliquei em tanque, mostra como está o
## tanque; cliquei no acelerômetro, mostra a força G». Território p1fast-cartao-1122.
FEITO (web, NÃO commitado ainda — o auto-save grava): «fechar» não fechava porque fechar/selecionar zeravam est.ultimoCard = '' = o cartão
vazio → pintarHtml achava que nada mudou. Agora est.ultimoCard = null (4 lugares, equipamentos-3d.js l.528/552/610/900). Prova (Chrome de prova,
scratchpad 924da1b5…/fechar.cjs, clique real): placa→fechar = fechado; lista→fechar = fechado (antes: «aberto» nos dois). Backup
scratchpad 924da1b5…/equipamentos-3d.antes-cartao.js.
APP: CartaoEquipamento recebe `fechar` mas NENHUM botão usa (TelaEquipamentos.swift l.1255/1376) → no controle não há como fechar.
FALTA (plano):
1. App fechar: .onExitCommand na visão (MENU fecha o cartão se houver escolhido; sem escolhido segue o MENU de sempre p/ a tela inicial) +
   apertar de novo o mesmo item já alterna (selecionar).
2. Cérebro (casa única): campo `mostrador` por item — tipos: forcaG (gLong,gLat,gVert,gTotal,zeroOk; círculo ±1,5 G), velocidade (kmh,kmSessao),
   tacometro (rpm; escala de desenho 0–8000, SEM faixa vermelha inventada), barras (FT470 água 0–120 °C/ar 0–80/MAP 0–2,5/bateria 10–15 V;
   freio pressão + pedal; acelerador borboleta + pedal), lambda (0,7–1,3, rica<1<pobre), video (estado da câmera), fontes (notebook: RaceBox
   e FuelTech com há quanto), e para os SEM LEITURA desenho vazio honesto: tanque (marcador sem ponteiro), quatroRodas (pneus, suspensão),
   volante, cambio — sempre dizendo que o sistema não lê. Nada inventado.
3. Web: cartão desenha o mostrador (SVG) por tipo; app: o MESMO por tipo (SwiftUI) — Cerebro.swift decodifica.
4. Catraca (cada tipo com controle; fechar web + app), empacotar cérebro, simulador (-equip-prova + foto do cartão), smoke:tv-app,
   smoke:arquitetura, commit, INSTALAR NA APPLE TV em Release (entrega = Apple TV, regra cobrada hoje) e abrir -visao equipamentos.
Ponto de parada 22/11 11h1x: RETOMAR 1122-1107 (passe /Users/imac/.claude/retomadas/20261122-1107-p1fast.md); web fechar consertado, app fechar e mostradores por fazer.
### RETOMADA 1122-1107 (22/11, conversa nova)
Passe × conferido agora: git status = só equipamentos-3d.js (4 trocas est.ultimoCard = null, diff conferido) + esta ficha modificados;
HEAD 94e8bfee4 (bate com o passe). Território p1fast-cartao-1122 reivindicado de novo (5 caminhos). Sigo do item 2 do passe:
catraca do fechar (web) + fechar no app, depois os mostradores.
### 22/11 (conversa nova) · FEITO E PROVADO: «fechar» (web + app) e MOSTRADOR legível por equipamento
- Fechar web: est.ultimoCard = null (4 lugares). App: Menu do controle fecha o cartão aberto (P1FastTVApp.onExitCommand; sem
  cartão, volta à tela do Celta como antes); o cartão mostra «MENU FECHA».
- Cérebro (cerebro-tv-equipamentos.js): EQUIPAMENTOS[].mostrador (forcaG, velocidade, tacometro, barras, lambda, video, fontes,
  semLeitura + desenho/mostra), mostradorDe() com UMA frase em português só do número que chegou; parou = «Última leitura: …»;
  ESCALAS dos desenhos (não são limite do carro; conta-giros sem faixa vermelha); notebook com o estado de cada fonte.
- Web: htmlMostrador (SVG por tipo; força G na convenção da TV: frear sobe, direita à direita); cartão troca os números soltos
  pelo mostrador; lista com ponto de milhar. App: Cerebro.swift lê Mostrador (cada campo com try?); MostradorEquipamento +
  DesenhoVazio (SwiftUI Canvas); `-equip-sel <id>` abre já com o cartão (prova no simulador).
- Provas: catraca node-smoke-tv-equipamentos 194 ok / 0 falha (seção 9 com controles); smoke:arquitetura 72/0; smoke:tv-app
  verde (108/108 do pacote, demais 0 falha); web no Chrome de prova (scratchpad 31fe8001…/mostrador.cjs, cérebro e desenho de
  verdade, entrada de prova): 15/15 cartões com mostrador, «fechar» fecha os 15, 0 erro de página, nos modos vivo e parado;
  simulador: canal de TESTE cockpit-bubi-dev-equip (emissor-motor.cjs, recusa canal que não seja cockpit-bubi-dev-*) → rpm
  5.258, FT470, mistura λ 0,86 rica, acelerador, notebook; gravação real 31/10 11h19 (-replay-prova) → força G «Acelerando a
  0,14 G e curva à direita a 0,53 G»; tanque/pneus/câmbio/volante vazios. Fotos em scratchpad 31fe8001…/fotos.
### 22/11 11:55 · ENTREGUE na Apple TV: commit 192b0a98f instalado em Release (cópia limpa) e aberto em Equipamentos
Licença até 29/11 11h01 (embedded.mobileprovision). Conta do Xcode com identifier (1).
### 22/11 ~11h4x · DOIS PEDIDOS NOVOS (palavras dele)
A) «faça uma avaliação profunda no despempenho da aplicação do tv box no apple tv. a nevegação está muito lenta.» →
   levantamento do código PRONTO em .claude-exec/obra-desempenho-appletv-20261122/LEVANTAMENTO-CODIGO.md; FALTA medir no
   aparelho (medir.sh da mesma pasta) e entregar o relatório de uma página (padrão do relatório + revisor) — ANÁLISE, sem
   consertar sem ordem.
B) «no aplicativo equipamentos onde você tem lá a aba equipamentos passa a chamar de telemetria e deixa o carro girando.
   força g sempre ativada.» → renomear a visão Equipamentos para «Telemetria» (cerebro-tv-visoes.js nome + títulos web/app,
   tecla 6 igual), câmera girando sozinha por padrão (camada/botão «Girar» ligado de início) e camada «Força G» sempre ligada
   (sem desligar) — web + app, catraca, simulador, Apple TV. Nada de código ainda.
Ponto de parada 22/11 11:56: RETOMAR 1122-1156 (passe /Users/imac/.claude/retomadas/20261122-1156-p1fast.md): cartão ENTREGUE na Apple TV; pedido A (medir desempenho) e B (Telemetria) por fazer.
### RETOMADA 1122-1156 (22/11, conversa nova após /clear)
Passe × conferido agora: HEAD 192b0a98f (bate); git status = ficha modificada + pasta obra-desempenho-appletv-20261122 (LEVANTAMENTO-CODIGO.md
e medir.sh, ambos presentes). Território p1fast-cartao-1122 vivo nesta janela (ttys016, 5 caminhos; cerebro-tv-visoes.js ainda NÃO está nele —
somar antes do pedido B). Sigo do item 2 do passe: medir no aparelho (pedido A), depois Telemetria (pedido B).
### 22/11 ~12h33 · PEDIDO B (Telemetria) FEITO E PROVADO, commit cd7029110 · PEDIDO A medido (falta relatório)
B: nome «Telemetria» (VISOES; título web; app TELEMETRIA ×2 + AguardandoVisao), CAMADAS girar inicial true, forcaG fixa (web: botão
filtrado + clique ignora; app: Camada.fixa, ForEach filtrado, alternarCamada ignora). Catraca equipamentos 209/0 (seção 10 com 7
controles), visões 121/0, smoke:arquitetura 72/0, smoke:tv-app 108/108 saída 0; web Chrome de prova (sensores andam 351→353 com
Girar, parados com Girar desligado, religa; 0 botão forcaG); simulador 8867B2A6 (fotos scratchpad a694ac19…/fotos/sim-telemetria-1/2,
c1/c2: título TELEMETRIA, botões Rótulos/Dados/Girar, força G na tela, carro girou). Backup _backup-antes-telemetria/ na obra.
FALTA B: instalar na Apple TV — Release de cópia limpa cd7029110 rodando pela fila (scratchpad a694ac19…/build-release.sh → build-release.txt,
dd-release); depois devicectl install + launch -visao equipamentos (SÓ depois da 2ª leva de medição acabar).
A (medição, obra-desempenho-appletv-20261122/): medir.sh e medir2.sh acham a TV pelo NOME «Apple Cinema (4)» (udid/CoreDevice
falham); xctrace às vezes trava (Suspensão 12:05; simulador 2×) → matar e refazer. ler-trace.py (causas; régua corrigida 2× —
«render» pegava tudo; acessibilidade separada) · tabela.py (tabela dos resumos/*.json) · .gitignore (traces fora do git; auto-save
e3d82a3c7 tinha gravado t1.trace/t1-tp.xml/parado-geral.trace — tirados do índice, ficam no disco).
ACHADOS (fonte: resumos/*.json, python3 tabela.py): replay geral 95,4% principal, 46 travamentos ≥250 ms, 78% árvore de ACESSIBILIDADE;
replay frenagem 97,3%, 77,1% acessibilidade; parado ≈0% acessibilidade; simulador sem Instruments (sample, scratchpad
sample-sim-replay-geral.txt) = 0 amostra de acessibilidade e sem AXRuntime/UIAccessibility carregados (na TV estão) → NÃO VERIFICADO
se é ajuste da TV ou o gravador. Equipamentos parado: 19 travamentos 250–384 ms, só 1.398 de 5.669 ms ocupados dentro deles, espera em
__psynch_mutexwait dentro de DiretorEquipamentos.quadro (SceneKit MSAA4x + sombra 2048/8). Frenagem parada: thread de fundo
MotorArquivo (JS no interpretador llint, sem JIT) ~1.000 ms/s até ~35 s após abrir. Parado geral 34,8% (ZStack alinhamento 2.610 ms/20 s).
Levantamento: cérebro JS na principal 0,5–1,6% e Canvas ~1% = NÃO são gargalo. 2ª leva (rodada-2.txt): tp-parado-suspensao 28,4%,
tp-parado-inicio gravado (não lido), sys-parado-equipamentos (System Trace 6 s) gravando 12:32:47.
2ª leva CONCLUÍDA 12:3x (12:33:12 sys parado equipamentos (pid 737): Output file saved as: sys-parado-equ); TV livre para instalar o Release de cd7029110 quando a fila terminar (tarefa de fundo do build-release.sh).
Ponto de parada 22/11 12:3x: RETOMAR 1122-1233 (passe /Users/imac/.claude/retomadas/20261122-1233-p1fast.md): B pronto (cd7029110), falta instalar na TV; A medido, falta relatório + painel.
### RETOMADA 1122-1233 (22/11, conversa nova após /clear)
Passe × conferido agora: HEAD cd7029110 (bate); build-release.txt = BUILD SUCCEEDED + saida 0 (bate; tarefa de fundo terminou saída 0);
território p1fast-cartao-1122 vivo (8 caminhos). Sigo do item 2 do passe: instalar Release na Apple TV, ler 2 traces, relatório + painel.
22/11 12:34:54 · B ENTREGUE na Apple TV: Release cópia limpa cd7029110 (BUILD SUCCEEDED, cerebro-tv.js do .app com nome «Telemetria») instalado (devicectl install → installationURL …/6442935B…/p1fast-tv.app) e aberto em -visao equipamentos (Launched application).
### 22/11 12:54:31 · PEDIDO A: RELATÓRIO + ANEXO + PAINEL entregues (retomada 1122-1233)
- Lidos: tp-parado-inicio (28,9%, 0 engasgo) e sys-parado-equipamentos (System Trace): a principal espera a trava da cena 3D DENTRO de
  -[SCNView projectPoint:] (3.301 ms, 208×; TelaEquipamentos.swift:966/1004/1014/1017, placas) + C3DTransactionFlush 673 ms (63×) = 57,5%
  de 6.907 ms; o desenho 3D roda em 5 filas de trabalho e espera tela livre (nextDrawable) 5.788 ms com a trava na mão.
- Nova gravação na versão cd7029110 (Telemetria girando): tp-parado-telemetria-cd70 = 32,4%, 21 engasgos 250–433 ms (igual à anterior).
- Frenagem parada: MotorArquivo ~1 s/s até ~35 s depois de abrir (amostras por segundo); app pré-carrega sessões em qualquer tela (ArquivoReplay:222).
- Revisor independente (Agent general-purpose): 11 erros + 10 sugestões, TODOS aplicados — os 2 maiores: mecanismo era projectPoint (não
  «mexer no carro») e o desenho 3D roda em 5 filas (o leitor só olhava «scnview-renderer», ociosa) → ler-system-trace.py corrigido (campos
  principal_espera_por_motivo, desenho_3d_esperando_tela_*; controle + 208 projectPoint, controle − scnview-renderer fora). 57%→58% no resumo;
  «6 telas»→5; cérebro só «não é causa no que foi medido» (canal ao vivo não medido).
- Entregue: RELATORIO-desempenho-appletv.html + ANEXO-desempenho-appletv.html (pasta da obra) abertos no Chrome; painel
  p1fast-desempenho-appletv-1241 (ordenar, 7 consertos A–G, G fora do plano inicial) aberto, render 7 itens/6 no plano, escuta ligada.
- NADA de código do app mudou nesta etapa; consertos só com a resposta do painel.
### 22/11 13:02:51 · PAINEL RESPONDIDO (12:57) + recado dele «não está lento só no 3D, está lento na função toda do TV Box»
- Painel p1fast-desempenho-appletv-1241: FAZER NESTA ORDEM A esconder acessibilidade · B medir sem gravador · C placas sem esperar o 3D ·
  D telas só se refazem quando o dado muda · E arquivo da corrida sem ocupar núcleo · F Visão geral menos camadas; G (3D mais leve) FORA.
  Gravado em ~/.claude-decisoes/perguntar-historico.jsonl.
- Régua nova (antes dos consertos, para medir antes × depois em TODAS as telas, sem o gravador): commit 204006a03 =
  Sources/MedidorDesempenho.swift (só liga com -medir; -medir-percorrer <s> troca de visão sozinho) + 1 linha em P1FastTVApp.onAppear.
  Pasta da obra: medir-sem-gravador.sh <rotulo> <parado|replay> <seg> [passo] (console do devicectl → medidor-<rot>-<modo>.txt) e
  ler-medidor.py (provado com arquivo inventado: 1º segundo pós-troca fora, tela com espera alta dentro).
- Em fundo: Release de cópia limpa 204006a03 pela fila (scratchpad 544c911c…/build-release.sh → build-release.txt; dd-release REUSADO
  em scratchpad a694ac19…/dd-release → app em a694ac19…/dd-release/Build/Products/Release-appletvos/p1fast-tv.app; recompilando LiveKit).
- Item A em preparo (nenhuma edição ainda): TelaGeral/TelaMotor/TelaSuspensao NÃO têm botão → .accessibilityHidden(true) na tela toda;
  Frenagem/PontoIdeal/Equipamentos têm botões (foco) → esconder só os desenhos (CaixaFreada? contém botões; PainelRolagem, CartaoTrecho,
  FaixaPassagens, NumerosDoPlay, GraficoTrecho etc.) — conferir na TV que o foco segue andando depois.
- Custo da acessibilidade (replay-geral): 15,7 s de 16,1 s em AccessibilityViewGraph.needsUpdate (confere cada pedaço a cada atualização).
13:04:12 montagem 204006a03 = BUILD FAILED (MedidorDesempenho.log presa à fila principal) → conserto 65c7e3c47 (nonisolated), não remontado. Ponto de parada: RETOMAR 1122-1303 (passe /Users/imac/.claude/retomadas/20261122-1303-p1fast.md).
### RETOMADA 1122-1303 (22/11 13:04:43, conversa nova após /clear)
Passe × conferido agora: HEAD 65c7e3c47 (bate); git status = ficha + ler-medidor.py e medir-sem-gravador.sh não versionados (bate);
território p1fast-cartao-1122 vivo nesta janela (ttys016, 8 caminhos, inclui ios/p1fast-tv). Sigo do item 2 do passe: montar Release de 65c7e3c47.
### 22/11 ~13h2x · itens A, B, C, D (retomada 1122-1303)
- Medidor 65c7e3c47 instalado 13:07 (trava p1fast-app-com-chave.py dava falso alarme no app da TV: consertada — bundle .tv confere a chave no
  cerebro-tv.js; catraca 15/15; registro-correcoes.md).
- B respondido: SEM gravador as bibliotecas de acessibilidade estão carregadas (AXRuntime, UIAccessibility…) com leitor de voz desligado.
- Base (sem gravador): parado → Telemetria 23,3 travadas ≥250 ms/min; replay → Visão geral espera média 97 ms, 390 esperas ≥100 ms/min;
  trocas geral 406–1085 ms, frenagem 682–825 ms (resumos/medidor-base-{parado,replay}.json).
- A (b12ec728e, instalado 13:15): accessibilityHidden em Motor/Suspensão/Geral inteiras e nos desenhos de Frenagem/Ponto/Telemetria.
  Replay: geral 97→12 ms (≥100 ms/min 390→0), frenagem 51→9, ponto 10→3, telemetria 54→31; trocas geral ≤342 ms, frenagem ≤328 ms
  (resumos/medidor-a-replay.json). Catracas: smoke:tv-app saída 0, arquitetura 73/0.
- C+D (527fcd5d4): Projetor no lugar de projectPoint (prova simulador -equip-prova: 0,00 pt contra câmera do quadro anterior, 10/10);
  Equatable por EXTENSÃO no fim de Cerebro/CurvaInteira (sed nas declarações quebrava ~12 réguas que leem «: Decodable {» — desfeito),
  modelo só publica valor novo, .equatable() nas 5 visões; TelaPontoIdeal == sem `pista` (régua: a tela não usa a pista).
  Catracas: smoke:tv-app saída 0 (ponto tela única 121/0), arquitetura 73/0, equipamentos 209/0, visões 121/0. Release em montagem.
- FALTA: instalar C+D, medir (rótulo «cd»), provar no simulador que as telas seguem atualizando; E, F; foco do controle na TV = NÃO VERIFICADO (sem controle automático).
### 22/11 ~13h3x · C+D instalados; E escrito; F analisado (estado para a retomada)
- C+D Release (527fcd5d4, binário 13:31:09) INSTALADO na TV; medição em fundo: `medir-sem-gravador.sh cd replay 240 12 && … cd parado 140 10`
  → medidor-cd-replay.txt / medidor-cd-parado.txt (ler com ler-medidor.py --json resumos/medidor-cd-<modo>.json).
- E ESCRITO, NÃO commitado: ArquivoReplay.swift — fila .utility; entradas de quem espera via naFrente (userInitiated + enforceQoS);
  abrirMotor/responder/erro() ficam em .utility (erro a cada 2 s subiria a fila o tempo todo). Montagem do simulador em fundo
  (build-sim.sh, copia já sincronizada) → conferir build-sim.txt; depois catracas + commit + Release + medir rótulo «e».
- F ANALISADO (nenhum código): MapaGeral (TelaGeral.swift:741) redesenha a pista premium (desenharMaquete, 5 blurs em Canvas = CPU na
  fila principal) a cada mudança de `quadro` (10 Hz) porque o Canvas da pista recebe o quadro inteiro; só usa quadro?.rastro e extra.
  Plano: separar a pista numa vista Equatable (pista, k, tamanho, rastro, extra) com .equatable(); conferir visual igual no simulador
  (foto antes × depois) e medir. Também candidatos: sub-blocos da TelaGeral sem .equatable().
Ponto de parada 22/11 13:3x: RETOMAR 1122-1332b (passe /Users/imac/.claude/retomadas/20261122-1332b-p1fast.md): A provado na TV (97→12 ms), C+D instalados e medindo, E escrito (sem commit), F analisado.
### RETOMADA 1122-1332b (22/11 13:3x, conversa nova após /clear)
Passe × conferido agora: HEAD 527fcd5d4 (bate); ArquivoReplay.swift modificado, sem commit (bate). medidor-cd-replay.txt em t=155 s
às 13:34 (medição ainda rodando; o «parado» vem depois). build-sim.txt de 13:22 era ANTERIOR ao E final (13:31:06) → não valia; a montagem
com o E entrou na fila 13:31:12 e pegou a vez 13:34:12 (rodando). Sigo do item 2 do passe.
### 22/11 13:4x · C+D medido · E commitado · F escrito (retomada 1122-1332b)
- C+D medido na TV (medidor-cd-{replay,parado}.txt, terminou 13:35:25 e 13:37:46; resumos/medidor-cd-*.json). Replay: Telemetria espera
  média 54→31→15 ms (base→a→cd), pior 428→401→65, ≥100 ms/min 150→74→0; frenagem 51→9→4; geral 97→12→12. Parado: Telemetria 22→6 ms,
  pior 371→44, ≥250 ms/min 23,3→0; geral 20→1 ms mas 1 espera de 204 ms (2,3/min ≥100) — conferir na medição do F.
- E: simulador BUILD SUCCEEDED (build-sim.txt 13:34, depois do E final 13:31:06); smoke:tv-app saída 0 + arquitetura 73/0
  (scratchpad 541e9629…/smoke-e.txt; as 5 linhas «REPROVA» são controles «ok»). Commit 431a96653. Release em fila (build-release.sh 431a96653).
- F escrito (sem commit): PistaFixaGeral (View, Equatable; Canvas → MapaGeral.desenharPistaFixa) com .equatable() no MapaGeral, embaixo
  do Canvas do rastro; enquadramento/escalaDoGiro/escala/desenharMaquete viraram static; projecao() devolve (u, p). Foto ANTES no
  simulador (sem replay, canal parado; 2 fotos com 4 s idênticas): scratchpad 541e9629…/fotos-f/antes-{1,2}.png. Montagem com F em fila.
### 22/11 13:5x · F provado no simulador · catraca de desempenho nova
- F simulador: BUILD SUCCEEDED 13:39. Foto parada antes × depois (comparar.swift, scratchpad 541e9629…/fotos-f): 164 de 8.294.400 pixels
  diferem, no máximo 1 nível de 255 (arredondamento de 2 camadas); controle − antes×antes = 0; controle + antes×replay = 880.348 px (máx 255).
  Amostra do replay na Visão geral (sim-amostra.sh + amostra.py, 8 s, thread principal): desenharMaquete 20 → 0 amostras (a pista não foi
  redesenhada nenhuma vez); RenderBox ~31% → ~30% (no simulador o borrão roda na placa de vídeo do Mac) → ganho real só se mede na TV.
- Catraca nova tests/node-smoke-tv-desempenho.mjs (A·C·D·E·F, 21 ok/0 falha, cada item com controle), no fim de smoke:tv-app
  (backup package.json: scratchpad 541e9629…/package.json.antes-desempenho). Triagem das 2 falhas da 1ª rodada = RÉGUA (regex do naFrente
  parava no «()»; «desenhar» homônimo na linha 644 de outra tela) — corrigidas; F agora exige achar o rastro na função (contra verde cego).
- smoke:tv-app com F (antes da régua nova): saída 0; arquitetura 73/0. Rodando de novo com a régua nova (smoke-f2.txt).
- E instalado na TV 13:4x (Release 431a96653, 13:40:30) e medindo (rótulo «e»).
- ACHADO fora do escopo (não mexido): no replay, o QuadroStint da barra de baixo fica por cima do 6º botão («Telemetria») — 6 botões com
  minWidth 168 + o quadro (TelaVisoes.swift:228/256); o 6º botão entrou em 21/11. Foto: fotos-f/replay-antes.png. Decisão de formato = dele.
### 22/11 14:0x · E e F medidos na TV · leitor do medidor corrigido
- F commit 01209f83c (pista em camada própria + catraca tests/node-smoke-tv-desempenho.mjs 21/0); Release cópia limpa 13:53:02 instalado na TV.
- Medições na TV: e (13:4x–13:53:12) e f (13:5x–14:01:07): medidor-{e,f}-{replay,parado}.txt → resumos/*.json; tabela inteira:
  python3 antes-depois.py (resumos/antes-depois.json).
- LEITOR CORRIGIDO (régua errada, não o app): a 1ª linha de segundo depois do aviso «troca» também vai para a troca — a linha da visão
  nova pode sair antes do aviso. Prova com 3 arquivos inventados (scratchpad 541e9629…/prova-leitor: c1/c2 pior 7 ms, leitor antigo c2 =
  270 ms; controle c3 espera longe de troca = 300 ms conta). Backup: scratchpad …/ler-medidor.py.antes-troca e resumos.antes-troca/.
  Todos os resumos refeitos: base replay geral 97→96 ms média, pior 402→191; cd parado geral pior 204→16; e replay frenagem 264→28.
- Resultado base → f (replay): geral 96→9 ms, ≥100 ms/min 393,8→0, troca 406–1085→279–330 ms; frenagem 51→4 ms, troca 682–825→260–313;
  telemetria 54→15 ms, pior 428→61, ≥250 ms/min 26,2→0. Parado: telemetria 22→6, pior 371→39, ≥250/min 23,3→0; geral 20→1.
  E sozinho ≈ neutro (12/4/14 ms ≈ cd); F: geral 12→9 ms no replay.
### 22/11 14:1x · ENTREGA: relatório de resultado + anexo (revisor independente) · app final aberto na TV
- RESULTADO-desempenho-appletv.html (1 página) + ANEXO-antes-depois-appletv.html (gerado por gerar-anexo.py de resumos/antes-depois.json).
  Revisor independente (Agent general-purpose, só leitura): todos os números CONFEREM; anexo se reproduz byte a byte; 4 correções de texto
  aplicadas («5 das 6 telas» no D; ~210 s tocando; rodapé sem rodada parada do A; Stint «na Visão geral, visto no simulador») + sugestões
  (B citado na linha do A; E age nos 1ºs ~35 s; catraca «lê o código»; teste dele inclui números mudando; pergunta do Stint fora do relatório).
- App F (01209f83c) aberto na Apple TV 14:04:10 sem -medir. Página aberta no Chrome dele (abrir-sem-foco.sh).
- PENDENTE DELE: testar com o controle (botões de Frenagem/Ponto/Telemetria e números mudando com a corrida); decidir se quer o Stint fora
  de cima do botão Telemetria (achado fora do plano, não mexido). Nada a migrar (nenhum serviço no ar mudou).
Ponto de parada 22/11 14:1x: RETOMAR 1122-1415 (passe /Users/imac/.claude/retomadas/20261122-1415-p1fast.md): obra A–F ENTREGUE; espera o teste dele com o controle e o sim/não do Stint.
### RETOMADA 1122-1415 (22/11, conversa nova depois do /clear)
- Passe × conferido agora: território p1fast-cartao-1122 vivo nesta janela (ttys016) com ios/p1fast-tv ✔; último commit d06cfcbe9 ✔;
  árvore só com esta ficha modificada ✔; nenhum painel/resposta sobre o Stint em ~/Downloads (a pergunta ficou só no chat).
- Decisão: o Stint por cima do botão «Telemetria» é ERRO (botão escondido), não escolha de negócio → regra «erro achado se corrige»
  (01/10): checagem dobrada independente, corrigir seguindo o arranjo da TV web, provar e instalar. Lentidão: segue esperando o teste dele.
### 22/11 14:3x · Stint fora de cima do botão «Telemetria» (erro achado → corrigido, regra de 01/10)
- TelaVisoes.swift FaixaVisoes: HStack [botões flexíveis 120–168 | vaga fixa 336 do Stint] no lugar do ZStack sobreposto; vaga existe em
  todas as visões (Stint só na geral). Commit 65c312d0e. Backup: scratchpad 0cad1bbb…/TelaVisoes.swift.antes-stint e package.json.antes-faixa-stint.
- Provas: simulador BUILD SUCCEEDED 14:20; fotos replay geral × motor × antes (scratchpad 0cad1bbb…/fotos/faixas-geral-motor-antes.png):
  6 botões inteiros, mesmos lugares nas duas visões; catraca nova tests/node-smoke-tv-faixa-stint.mjs 6/0 no fim do smoke:tv-app
  (saída 0, 14:31), arquitetura 73/0; XCUIRemote (scratchpad copia-teste, FaixaVisoesUITests) TEST SUCCEEDED: Telemetria maxX 1437 < Stint 1491.
- Release da cópia limpa 65c312d0e montando (scratchpad 0cad1bbb…/build-release.sh) → instalar e abrir na TV.
- Release cópia limpa 65c312d0e BUILD SUCCEEDED 14:38:20 → devicectl install «App installed» (…/8E56229B…/p1fast-tv.app) → launch 14:38:41
  (--terminate-existing, sem argumentos, como às 14:04). OBRA ENCERRADA: território p1fast-cartao-1122 liberado. Nada a migrar (só app da
  Apple TV do box; nenhum serviço no ar mudou). Lentidão: se ele ainda sentir, medir a tela citada (medir-sem-gravador.sh) e propor o G.
### 22/11 15:3x · conversa FT470 (sem código) · ponto de parada RETOMAR 1122-1536
- Análise «mapa da injeção por trecho» (.claude-exec/analise-mapa-por-trecho-20261122/, revisada, commit 81bf65d97); texto de WhatsApp do
  dinamômetro (pede horário de cada puxada; datalog fica na FT470). Guia FuelTech da memória atualizado. Perguntas abertas: FT470 no carro? peso?
- Passe: /Users/imac/.claude/retomadas/20261122-1536-p1fast.md. Nada a migrar.

## 22/11 ~16h2x · ABA VISION — dados da FuelTech FT470 na TV (janela «P1FAST - FT470, dinamômetro e Apple TV»)
Pedido (palavras dele, 16h1x): «siga fazendo a implementação da aba Vision, que é a visão dos dados da FuelTech 470 na tela».
Origem: conversa de 15h1x (passe 1122-1536): ele perguntou da tela de visão geral do app FuelTech Vision; eu propus (1) ler a
FT470 no notebook, (2) ampliar o que o canal leva, (3) refazer a tela «Motor» no estilo dos painéis do Vision, só com dado real.
Decisões minhas (DEV): a aba «Motor» passa a se chamar «Vision» (id 'motor' e tecla 4 ficam — mesmo molde do Equipamentos →
Telemetria de 22/11); mostradores de ponteiro por canal; ESCALAS dos desenhos = as da Telemetria (fonte única, cerebro-tv-equipamentos.js),
sem faixa de alerta (limite é regra dele, não inventar); trocas de marcha prováveis (G) FICAM, embaixo.
Canais novos = os que o leitor da FT450 já decodifica (ramo claude/ft450-fueltech-ftcan, FtcanDecoder.cs): oilPressBar, fuelPressBar,
oilTempC, ignicaoAvancoDeg, injecaoDutyAPct, marcha, egtC — entram no contrato (stripSample web + espelho iOS + CONTRATO_DADOS.md).
NÃO entra: o publicador do notebook (LivePublisher.cs) e a leitura da FT470 (item 10, depende da FT470 no carro e do protocolo).
Plano: 1 cérebro (VISOES nome, CANAIS, pacote com mostradores) · 2 ponte (stripSample + espelho + contrato) · 3 app (Cerebro.swift,
TelaMotor → mostradores) · 4 web (htmlMotor) · 5 catracas (tv-visoes com controles, tv-app, arquitetura) · 6 simulador com o
emissor de TESTE (cockpit-bubi-dev-*) + foto · 7 commit + Apple TV Release aberta na Vision. Território p1fast-vision-1122 (11 caminhos).
### Estado 22/11 ~16h4x (NÃO commitado; base 81bf65d97; cópias de antes em scratchpad b5f43e44…/antes-vision/)
FEITO: cérebro (VISOES nome «Vision»; CANAIS_MOTOR 12 + CANAL_MARCHA; pacoteMotor com min/max/passo/frac das ESCALAS da Telemetria,
vivo pela SEM_AMOSTRA_MS); ESCALAS novas em cerebro-tv-equipamentos.js; stripSample (web/cockpit/cloud-bridge.js) + CONTRATO_DADOS.md;
Cerebro.swift (Motor: nome, vivo, Canal com escala, Marcha); TelaMotor.swift refeita (MostradorVision, Canvas 128, pontas da escala
embaixo, Text(verbatim:)); mockup htmlMotor + svgVision + CSS tvv-vision. Pacote cerebro-tv.js reempacotado.
PROVAS: tv-visoes 135/0 (seção 3b nova; controle: cérebro de antes reprova 7+); smoke:tv-app saída 0; smoke:arquitetura 73/0;
tv-equipamentos 209/0. tv-sessao-nova 21/2 = 2 falhas JÁ EXISTENTES no HEAD (régua velha do mockup, conferido), fora desta obra.
Simulador 8867B2A6: Vision com os 12 mostradores e marcha vivos no canal de TESTE cockpit-bubi-dev-vision (fotos scratchpad
b5f43e44…/fotos/app-vision-1/3.png). Achado na foto 3: pontas decimais da escala saíam «0.7» em vez de «0,7» → trocado por
Text(verbatim:) e recompilado (build 3 OK, AINDA NÃO FOTOGRAFADO).
FALTA: (1) instalar o build 3 no simulador e conferir «0,7»/«2,5» (se ainda ponto: investigar; o formatador dá «0,7» em teste Swift);
(2) TV web no Chrome de prova: a página abriu com o botão «4Vision», mas o conteúdo da visão não apareceu em 9 s (n=0 cartões) —
ver por que (parâmetro visao=motor? tela inicial?), roteiro scratchpad b5f43e44…/vision-web.cjs (NODE_PATH do chrome-dev);
(3) commit só da obra; (4) Release cópia limpa → Apple TV (molde 0cad1bbb…/build-release.sh) e abrir -visao motor;
(5) liberar território p1fast-vision-1122; parar servidor 8765 e emissor (sobe 900 s, acaba sozinho).
### RETOMADA 1122-1633 (22/11, conversa nova depois do /clear)
- Passe × conferido agora: território p1fast-vision-1122 vivo nesta janela (ttys016) ✔; HEAD 30ae85c19 = auto-save 16:18:40 que já levou
  cérebro (cerebro-tv-visoes.js, cerebro-tv-equipamentos.js), cloud-bridge.js e parte da ficha — o resto da obra (7 arquivos) segue sem commit ✔;
  servidor 8765 no ar ✔; emissor de TESTE já acabou (1900 amostras). Cópia do app do iPhone (ios/p1fast-ios/…/cloud-bridge.js) já era
  diferente da web antes (catraca gps-fonte-unica no ramo PENDENTE) → não mexo nela.
### 22/11 16:3x–16:4x · pontas da escala com vírgula · TV web sem esperar GPS · milhar
- «0.7» no app: o texto era «0,7» (NSLog numa cópia, scratchpad copia-log) — a cauda da vírgula era CORTADA pela borda do Canvas
  (medir-glifo/medir-lum: separador 2×3 px, sem cauda). TelaMotor: reserva (altura − 24) → (altura − 30). Simulador: foto app-vision-6.png,
  cauda da vírgula visível; «0,7», «1,3», «2,5». Registro de correções anotado (o Text(verbatim:) foi palpite, sem efeito).
- TV web 0 cartões: pintar() punha «Aguardando o carro» em toda visão sem GPS (o emissor manda só amostra do motor). Vision agora desenha sem
  esperar o GPS, como o app (o cérebro já aceita snap nulo). Pontas 9 px → 13 px (SVG 116 → 122, cabe a vírgula), milhar numMilBR (5.625 rpm).
  Chrome de prova: 12 cartões, marcha, 0 erros; pontas «0,7@119/122» (fotos web-vision-2.png).
- Catraca tv-visoes 144/0 (9 provas novas, 4 controles reprovam o de antes); ponto-ideal 114/0; arquitetura 73/0; smoke:tv-app saída 0
  (16:45–16:46). tv-sessao-nova 21/2 = as MESMAS 2 falhas de régua velha (procura criarFreadasDaSessao; a página usa criarFrenagemDaSessao), fora da obra.
- Commit 05b9a9225 (obra; auto-saves 30ae85c19/e267ccb2d já levavam o resto). Release cópia limpa 05b9a9225 BUILD SUCCEEDED 16:50:40 →
  devicectl «App installed» (…/CEA31D21…/p1fast-tv.app) → launch 16:50:54 com «-- -visao motor» (sem «--» o devicectl recusa os argumentos);
  processo 814 rodando da instalação nova. Na TV o canal é o do carro: sem FT470 publicando, a Vision mostra o aviso «nenhuma amostra do motor».
- OBRA ENCERRADA: território p1fast-vision-1122 liberado; servidor 8765 parado; emissor de TESTE acabou sozinho (4461 amostras).
  Nada a migrar (app da Apple TV do box + TV web de DEV; nenhum serviço no ar mudou). Falta do lado do carro: item 10 (notebook ler a FT470 e publicar).

## 22/11 ~16h5x · VISION COM O PILOTO À ESQUERDA (janela «P1FAST - Vision: vídeo, carro, pista e frenagem»)
Pedido (palavras dele): «nesse painel que você fez da aba Vision, coloca do lado esquerdo a imagem dele correndo, aquela sequência,
imagem, vídeo dele correndo, embaixo o carrinho, embaixo a pista, do lado esquerdo, a marcação de frenagem, mas não precisa comparar
ela com a anterior, só bota aí, pode botar ela mais grossa, que é o dobro, que é só ela, com o desenho da frenagem do lado esquerdo, e
lembrando que lá no vídeo tem a força G, né?»
Leitura: a coluna da Visão geral (CaixaVideo + NuvemForcaG por cima · PosicaoNaPista = o carrinho · MapaGeral com a BarraFreadaView à
esquerda) vai para a ESQUERDA da Vision, com as MESMAS peças; a barra da freada só com a passagem de AGORA (sem a faixa verde da
melhor), na largura toda da barra (= o dobro da faixa de agora); os números da freada sem o da melhor. Mostradores à direita.
Plano: 1 app (VisionComPiloto em TelaMotor.swift; MapaGeral/BarraFreadaView/NumerosFreadaView com soAgora; ModeloTV calcula posição,
blocos e mapa também na Vision, ao vivo e no replay) · 2 simulador + foto (replay, que tem GPS/G) · 3 TV web igual · 4 catraca com
controles · 5 smoke:tv-app + arquitetura · 6 commit + Release na Apple TV. Território p1fast-vision-piloto-1122 (7 caminhos).
Cópias de antes: scratchpad b5f43e44…/antes-piloto/.
### Estado 22/11 ~18h2x (NÃO commitado; base 25e83f93d; cópias de antes em scratchpad b5f43e44…/antes-piloto/)
FEITO NO APP (compila: build-sim saída 0): TelaGeral.swift — BarraFreadaView/NumerosFreadaView/MapaGeral ganham `soAgora` (sem a faixa
verde da melhor; agora na largura toda; números sem o da melhor). ModeloTV.swift — posição/blocos/mapa também na visão "motor" (ao vivo
e no replay). TelaMotor.swift — VisionComPiloto (coluna: CaixaVideo + NuvemForcaG no mesmo canto · PosicaoNaPista · MapaGeral soAgora,
mesma escala k da Visão geral, mapa com a altura que sobra) + extensão comColunaDoPiloto; TelaMotor à direita: 6 por linha, desenho
com altura pela largura do cartão, nome em 2 linhas, trocas 580 de largura. TelaVisoes.swift — case "motor": TelaMotor(...).equatable()
.accessibilityHidden(true).comColunaDoPiloto(modelo) (mantém as réguas A e D da catraca de desempenho).
FOTO: simulador travou (simctl terminate preso; disco do Mac 98%, 10 GB livres) → shutdown/boot 18:14; roteiro scratchpad
b5f43e44…/foto-sim.sh vision-piloto-1 motor 14 rodando em 2º plano (replay 31/10 11h19) → fotos/vision-piloto-1.png.
TV WEB (medido no Chrome de prova, ?tv=1, escala 1,2347): coluna = .b-video (248,161 632×356) · .aq-pos (248,521 632×36) · .b-map
(248,560 632×409) · .aq-freada (251,568 59×394, canvas) · .aq-fnum (322,570). Nada mudado na web ainda. Servidor 8765 no ar.
FALTA: (1) ver a foto (coluna, nuvem G no vídeo, barra só agora larga, mostradores cabendo); (2) web: na Vision mostrar essas peças
(visibility visível só nelas, coluna à esquerda) + painel .tv-visao à direita + barra da freada soAgora no desenho do .aq-freada;
(3) catraca tv-visoes com controles (soAgora no app e na web, coluna na Vision, modelo calcula na Vision); (4) smoke:tv-app +
arquitetura + desempenho; (5) commit; Release na Apple TV; liberar território p1fast-vision-piloto-1122; parar servidor 8765.
Ponto de parada 22/11 18h16: RETOMAR 1122-1816 (passe /Users/imac/.claude/retomadas/20261122-1816-p1fast.md): app escrito e compilando, falta foto, TV web, catraca, testes, commit e Apple TV.
### RETOMADA 1122-1816 (22/11 18:17, conversa nova depois do /clear)
- Passe × conferido agora: território p1fast-vision-piloto-1122 vivo nesta janela (ttys016) ✔; HEAD 2f2805fe9 = auto-save 17:53:17 (levou
  parte do TelaGeral + ficha); 4 Swift + ficha seguem sem commit ✔; servidor 8765 no ar ✔; foto-sim ainda no laço (console vazio), mas o app
  já roda no simulador: foto direta fotos/agora-1.png (18:17:31) = coluna à esquerda (vídeo «replay sem vídeo» + nuvem G no canto, carrinho,
  pista com a barra da freada só agora, larga, números PISOU/FREADA/KM/H sem a melhor), 12 mostradores 6 por linha, cabeçalho livre do selo ✔.
### 22/11 18:2x–18:4x · TV web com a coluna · nome «FT470 Vision» · catraca (retomada 1122-1816)
- Pedido dele no meio (18h3x): «no nome da aba nova, você botou Vision, bota FT470, espaço, Vision» → VISOES (cerebro-tv-visoes.js, fonte única
  da web e do app) nome «FT470 Vision»; cerebro-tv.js do app reempacotado (impressão 270a973c…). Cabeçalho da visão segue «VISION · FuelTech FT470».
- TV web (mockup): pintar() liga html.tv-visao-motor; bloco CSS «vision-piloto» no fim do arquivo mostra vídeo, nuvem G, carrinho, pista, barra
  e números da freada (translate −145,6 −87,5 = margem 12 do app), pista 331 → 413,5 e barra 319 → 401,5 (como o app), visão por cima
  transparente começando em 503 do quadro. desenharFreada: soAgora (só agora, largura 48, números sem a melhor; altura pela caixa).
  svgVision(c, vivo, W): o desenho nasce na largura do cartão (112 com a coluna), letra das pontas FIXA em 13 (encolher o SVG dava ~9 px).
- Achado no Chrome de prova: página e módulos vinham da memória (endereço igual) → foto com «&nc=» e Network.clearBrowserCache (web-foto.cjs).
- Catracas: tv-visoes 167/0 (seção 3c nova: peças da coluna derivadas da Visão geral — TelaGeral.swift e CSS do arranjo —, app e web; freada
  da web rodada de verdade num canvas de mentira; modelo calcula na Vision; 9 controles reprovam; réguas do desenho reescritas para as 2
  larguras); smoke:tv-app saída 0; arquitetura 73/0; desempenho 21/0; tv-barra-freada 34/0 (régua dos números aceitou o soAgora).
  Triagem das 42 catracas da TV: faixa-volta (erro 7), lado-do-g e sessao-nova (2) JÁ falhavam na base 81bf65d97 (cópia git archive) — fora.
- Fotos: simulador vision-piloto-2.png (botão FT470 Vision, replay andando: PISOU 172/FREADA 121/KM/H 163 sem a melhor, barra larga) ×
  geral-depois-piloto.png (Visão geral do mesmo instante ainda compara: 172 183 · 121 137 · 163 162); web web-motor-piloto-3.png (0 erros).
- 18:47 commit b251c2707 (obra inteira: web + nome + catracas; Swift já nos auto-saves 2f2805fe9/2eb7f7f4e). Release cópia limpa b251c2707
  RODANDO em 2º plano desde 18:47:14 ($S/build-release.sh b251c2707 → $S/build-release.txt, linha «saida N» no fim) — lenta: Mac com 10 GB
  em troca e disco a 3,2 GB; desliguei o simulador e apaguei dd-sim/base/copia do scratchpad (temporários) → 5,3 GB livres. Servidor 8765 PARADO.
  Memória do projeto atualizada (p1-fast-fueltech-sonda-potencia-guia, cópia .bak-antes-ft470-vision-20261122).
  FALTA: quando a Release sair com «saida 0»: devicectl install na Apple TV 1141E663-769C-5786-B3B1-58146AD26722 + launch «-- -visao motor»,
  anotar aqui; liberar território p1fast-vision-piloto-1122.
Ponto de parada 22/11 19h0x: RETOMAR 1122-1901b (passe /Users/imac/.claude/retomadas/20261122-1901b-p1fast.md): obra pronta e commitada (b251c2707), falta só a Release terminar → instalar na Apple TV, abrir -visao motor, liberar território.
### RETOMADA 1122-1901b (22/11, conversa nova depois do /clear)
- Passe × conferido agora: build-release.txt termina em «** BUILD SUCCEEDED **» + «saida 0», 0 «error:», nenhum xcodebuild vivo ✔; .app
  de 19:02:37 (dd-release) vem da cópia limpa git archive b251c2707 (build-release.sh) e o cerebro-tv.js dele traz «FT470 Vision» (2x) ✔;
  HEAD b251c2707, só a ficha modificada ✔; território p1fast-vision-piloto-1122 ainda desta janela ✔. Segue: instalar + abrir -visao motor.
- 19:04:20 «App installed» na Apple TV 1141E663… (installationURL …/A1CB56A8-3ED4-479D-8CD7-7BB9DCF77935/p1fast-tv.app); 19:04:34 launch
  --terminate-existing «-- -visao motor» → «Launched application»; processo 857 vivo do caminho novo (devicectl info processes). Foto da tela
  da Apple TV física não é possível por aqui (devicectl não fotografa) — a prova visual é a do simulador (vision-piloto-2.png) do mesmo commit.
- Território p1fast-vision-piloto-1122 liberado. OBRA ENCERRADA: aba «FT470 Vision» com a coluna do piloto à esquerda na Apple TV do box e na TV web; nada a migrar (app instalado direto no aparelho, TV web é mockup local).

## 22/11 19h1x · OBRA NOVA — SIMULAÇÃO + FAIXAS, RISCO, LIMITE E REDESENHO PREMIUM DA VISION
Pedidos dele (palavras dele, 19h0x–19h1x):
1. «Coloca pra rodar, pra simular [...] como é que ficaria se fosse real, em cada um lá dos indicadores [...] o carro andando na pista».
2. «em cada relógio lá da telemetria coloca a faixa ótima dele e a faixa de risco. se algum elemento estiver apontando para risco, ou o
   conjunto deles é que aponta para risco, você vai piscar elegantemente, oscilar [...] o fundo dele inteiro oscilando em vermelho, dele e
   do conjunto que ele tem a ver [...] se você tem dois ou três ou quatro itens que ficam numa condição, o carro começa a ficar em risco,
   isso é o estudo que você quer que você faça, e você implemente agora».
3. «para cada item, coloca o limite dele, às vezes é superior, às vezes é inferior [...] aquele ponteirinho que é quando ele bate no limite,
   fica marcadinho lá, mas faz ultra premium para mim, essa tela toda, redesenha ela».
- 19:11 SIMULAÇÃO NO AR (DEV, canal de TESTE cockpit-bubi-dev-simula): emissor scratchpad 3a5d1888…/simulacao-pista.cjs toca a gravação
  REAL do RaceBox de 31/10 11h19 (21.026 pontos, 14 min por passada, formato do Cockpit com lote) + motor CALCULADO da velocidade e do G
  (fonte «SIMULACAO …»), 30 min (até ~19:41). Apple TV aberta com «-- -canal cockpit-bubi-dev-simula -visao motor»; TV web em aba dele
  (localhost:8765 …?canal=cockpit-bubi-dev-simula&visao=motor). Prova no meu controle: AO VIVO, 12 mostradores, marcha, carro e rastro;
  barra da freada por curva a partir da 1ª curva cadastrada (19:14:19 «CURVA 01 pisou 222 freada 109 km/h 152»; 19:15:22 Curva da Bruxa 142/96/147).
- Território p1fast-vision-faixas-1122 (9 caminhos). Plano: casa única nova web/command-box/cerebro/motor-faixas.js (faixas, limites,
  conjuntos de risco, vigia dos extremos e dos toques) → pacoteMotor leva tudo pronto → app (TelaMotor.swift) e web (svgVision) só desenham;
  catraca tv-visoes com controles; reempacotar cerebro-tv.js; emissor com episódios de risco para mostrar; fotos; Release na Apple TV.
- 19:2x–19:3x ESCRITO (sem commit): motor-faixas.js NOVO (faixas/limite/condições/5 conjuntos/vigia; estudo no cabeçalho);
  cerebro-tv-visoes.js (leitor com vigia + extras accelYg/pedalFreioPct; pacoteMotor: faixa/papel/estado/extremo/alerta por canal,
  riscos, emRisco, faixasNota); mockup (svgVision premium, rodapé 2 linhas, faixa de risco, CSS «vision-premium», pulso com fase pelo
  relógio, grade minmax(0,1fr), VISION_W_COM_PILOTO 128); Cerebro.swift (Faixa/Extremo/Alerta/Sinal/Risco); TelaMotor.swift (CorFaixa,
  PulsoVermelho, FaixaDeRisco, MostradorVision novo; altura do desenho +40); cerebro-tv.js reempacotado (impressão 12a73566ae6c09ec);
  catraca tv-visoes seção 3d nova (controles = versões de antes em .claude-exec/obra-vision-faixas-20261122/_versoes/).
- Achado e corrigido: 327 alarmes falsos de lambda na freada (corte) → CONDICOES.carga exige sem freio (pedalFreioPct < 5).
  Gravação 31/10 inteira (scratchpad 3a5d1888…/contar-alertas.mjs): motor normal = 0 alertas; com cenas: detonação só 16–27 s,
  lubrificação 76–87 s, água e giro como próprios. Foto TV web COM alerta: scratchpad 3a5d1888…/seq-4.png (lubrificação, 3 cartões pulsando).
- Emissor com cenas (RISCO=1) rodando até ~20:09 (SEG 2700 desde 19:24:42), log scratchpad 3a5d1888…/simula.txt.
- PRÓXIMO: (1) catraca tv-visoes 2 falhas de RÉGUA (não do sistema): 3b «linha das pontas cabe» ainda usa a fórmula antiga do Swift
  (reserva 30, cy=R+6) → atualizar a régua para (altura−40)/1,5 e cy=R+16; cabeWeb avalia svgVision sozinho e não acha COR_ESTADO →
  pôr COR_ESTADO dentro do svgVision. (2) compilação do simulador em 2º plano: scratchpad 3a5d1888…/build-sim.sh → build-sim.txt
  («saida 0»?). (3) smoke:tv-app, arquitetura, desempenho; foto do simulador com alerta; commit; Release b<novo> na Apple TV com
  «-- -canal cockpit-bubi-dev-simula -visao motor»; liberar território p1fast-vision-faixas-1122.
Ponto de parada 22/11 19h35: RETOMAR 1122-1935 (passe /Users/imac/.claude/retomadas/20261122-1935-p1fast.md): faixas/risco/limite escritos e provados na TV web; falta compilação do app, 2 réguas da catraca, commit e Apple TV.

### RETOMADA 1122-1935 (19:37)
- Passe diz: compilação do simulador em 2º plano; 2 falhas de régua na catraca tv-visoes; falta smoke/commit/Release.
- Conferido agora: xcodebuild (pid 38478) ainda rodando (build-sim.txt no LiveKit, sem «saida»); git: 8 modificados + obra-vision-faixas
  sem commit (bate com o passe); território p1fast-vision-faixas-1122 desta janela (/dev/ttys016), 9 caminhos.
- 19:38–19:50 RETOMADA: catraca tv-visoes 189 ok, 0 falhas (réguas: app lê cyOff/yOff da fonte; TV web leva COR_ESTADO, chamada protegida;
  2 controles novos). Simulador: build-sim «BUILD SUCCEEDED / saida 0»; fotos scratchpad 1b85911c…/sim-{agua,oleo,giro,detonacao,normal}.png
  (água: aviso «acima do limite de 102 °C», cartão vermelho, máx 105 bateu 2×; detonação: aviso + 6 cartões do conjunto vermelhos).
  smoke:arquitetura 73 ok / 0 fail; smoke:tv-app saída 0 (desempenho Apple TV 21/21, provar-cerebro 108/108).
- 19:5x commit a920bbd14 (árvore limpa). Release de cópia limpa (git archive a920bbd14) «BUILD SUCCEEDED / saida 0»; cerebro-tv.js do .app = o do
  commit (cmp). 19:57 devicectl «App installed» na Apple TV 1141E663… (…/4316914C…/p1fast-tv.app) + launch «-- -canal cockpit-bubi-dev-simula
  -visao motor» → processo 871 vivo do caminho novo. Simulador desligado. TV web recarregada na aba dele (abridor: reaproveitou, foco preservado).
- Emissor de teste segue até ~20:09 e para sozinho; servidor local 8765 (http.server) fica ligado para a aba dele não quebrar ao recarregar.
- OBRA ENCERRADA: faixas ótima/atenção/risco, limite, ponteirinho do pior valor e risco por item e por conjunto na Vision (Apple TV e TV web);
  nada a migrar (app instalado direto no aparelho, TV web é mockup local, canal de TESTE do DEV). Território p1fast-vision-faixas-1122 liberado.

### 22/11 20h4x — TELEMETRIA: bolinha do sensor SEMPRE na cor do status (janela «TELEMETRIA - bolinha do sensor na cor do status»)
- Pedido: «a bolinha que marca onde é que está o controle, você deixa ela nas cores do status dela [...] funcionando, conectada, desconectada».
- Antes: o alvo do ESCOLHIDO ficava dourado (anel #D4AF37, miolo #F0DCA0, pulso dourado) e a mira 3D era dourada; arrastando = #F0DCA0.
- Agora (commit 0c13902d3): anel, miolo, pulso, halo do Ajustar, arrastando e a mira 3D na cor do status (web CORES/.est-*, app ind.cores).
  Linha e placa do escolhido seguem como estavam (brilho/borda dourados) — fora do pedido.
- Provas: catraca node-smoke-tv-equipamentos.mjs 213/213 (4 novas, controle dourado REPROVA); 1 falha de RÉGUA na 1ª rodada = hash de
  equipamentos-3d.js no celta-3d.json → reexportado (tools/exportar-celta.mjs). smoke:tv-app saída 0; smoke:arquitetura 73/0.
  TV web no meu controle: cor medida (getComputedStyle) nos 4 estados × escolhido/arrastando/Ajustar = cor do status, 0 dourado;
  foto scratchpad 59763ffd…/tv-web-gps-escolhido.png. Backups: obra-equipamentos-3d-20261121/*.antes-alvo-cor-status-1122.
- Release cópia limpa 0c13902d3 montando (scratchpad 59763ffd…/build-release.sh → build-release.txt) → instalar e abrir -visao equipamentos.
- 20:57:17 Release cópia limpa 0c13902d3 «BUILD SUCCEEDED / saida 0», 0 «error:»; celta-3d.json do .app = o do commit (cmp). 20:57:28 devicectl
  «App installed» na Apple TV 1141E663… (…/C94E19AF…/p1fast-tv.app) → 20:57:34 launch --terminate-existing «-- -visao equipamentos» →
  processo 889 vivo do caminho novo. Foto da Apple TV física não sai por aqui (devicectl não fotografa); prova visual = TV web medida.
- OBRA ENCERRADA. Nada a migrar (app instalado direto no aparelho; TV web é mockup local). Território telemetria-alvo-cor-1122 liberado.

## 26/11 21h40 — obra CÂMBIO (janela «CÂMBIO - aba na TV do box e reduções»)
- Pedido dele: aba «Câmbio» na TV do box (coluna da esquerda igual à da FT470 Vision + infos do câmbio) e depois o sinal da redução no monitor do piloto. Cores: verde < 90% do limite, amarelo 90–110%, vermelho > 110%.
- Estado: nada escrito; árvore limpa em f53b10835; sem território reservado. Passe /Users/imac/.claude/retomadas/20261126-2140-cambio.md.

### RETOMADA 1126-2140 (26/11, conversa nova depois do /clear)
- Passe × conferido agora: HEAD f53b10835 na branch claude/tv-box-aovivo-e2-20261027, só esta ficha modificada ✔; nenhuma reserva de
  outra janela na worktree ✔ (territorio.sh listar); nenhum código escrito ✔. Território p1fast-cambio-1126 reservado (worktree inteira).
- Segue: ler a Vision (b251c2707, a920bbd14), CONTRATO_DADOS, motor-faixas.js e a conta de «trocas prováveis»; conta da redução no cérebro.
- 26/11 ~22h3x ESCRITO (sem commit): casa nova web/command-box/cerebro/cambio-reducoes.js (envelope dele com o limite de motor-faixas.js,
  detector: redução abre na 1ª leitura da marcha menor, pico só na marcha nova até 800 ms, fecha com neutro/borboleta ≥ 30%/queda+subida/
  outra marcha, < 20 km/h não conta; subida = última leitura da marcha de antes; marcha na mínima de cada curva por volta);
  cerebro-tv-visoes.js: VISOES + «Câmbio» tecla 7 e marca comPiloto (motor e cambio), visaoComPiloto, pacoteCambio;
  tools/emissor-cambio-teste.mjs (gravação real 31/10 + rotação/marcha calculadas pelo F17; só aceita canal cockpit-bubi-dev-*,
  o canal do carro é recusado); tests/node-smoke-tv-cambio.mjs 56/56 (42/42 reduções do roteiro com pico exato; mutantes reprovam).
- ACHADO que vai para ele: o notebook publica o motor a 5 leituras/s (LivePublisher.cs PublishHz=5); a FT470 manda a 100/s →
  o pico lido na TV pode ser menor que o real; a tela diz isso. Para o monitor do piloto a conta roda no notebook a 100/s.
- 1 erro de verdade achado e corrigido na própria obra: subida pegava a maior rotação da janela (7.011) em vez da última (6.854).
- 26/11 ~23h ESTADO (sem commit; árvore com mudanças): TV WEB PRONTA e vista no meu controle (foto scratchpad fa69f484…/cambio-1.png:
  coluna do piloto + cartões marcha/conta-giros/envelope + tabelas; resumo «antes da 1ª volta» corrigido depois da foto).
  Catracas: tv-cambio 58/58 · tv-visoes 191/0 (régua atualizada: 7 abas, classe tv-com-piloto, controles mantidos) ·
  provar-cerebro 112/112 (porta cambio do app = módulo da TV web). cerebro-tv.js reempacotado (impressão 1390ff5277500aec).
  APP: escrito, NÃO compilado — Cerebro.swift (Visao.comPiloto, struct Cambio, func cambio), ArquivoReplay.swift (TiqueReplay.cambio),
  ModeloTV.swift (cambio, comColuna pela marca do registro, lerVisao/replay), TelaVisoes.swift (case "cambio"), TelaCambio.swift NOVO.
  Cópias de antes: .claude-exec/obra-cambio-20261126/_versoes/.
- PRÓXIMO: (1) xcodegen --spec ios/p1fast-tv/project.yml (arquivo novo TelaCambio.swift) e compilar no simulador; consertar o que o
  compilador acusar; (2) catraca tv-visoes 3c: régua do app ainda casa «visao == "motor"» no ModeloTV → atualizar para comColuna
  (+ controle) e conferir «case "cambio" … comColunaDoPiloto»; (3) foto do simulador com o canal de teste; (4) npm run smoke:arquitetura,
  smoke:tv-app, CONTRATO_DADOS.md (linha da casa cambio-reducoes.js) + CASAS do smoke de arquitetura + tv-cambio no package.json;
  (5) commit; Release de cópia limpa + devicectl na Apple TV «-- -canal cockpit-bubi-dev-simula -visao cambio»; abrir a TV web na aba
  dele (http://127.0.0.1:5207/_design-reference/mockup-command-box-vista-piloto.html?tv=1&canal=cockpit-bubi-dev-simula&visao=cambio);
  (6) depois: sinal da redução no monitor do piloto (ler docs/COCKPIT_FONTE_DA_VERDADE.md; conta a 100/s no notebook).
- EM 2º PLANO nesta hora: servidor da TV web 127.0.0.1:5207 (servidor-replay.mjs) e emissor de teste no canal de DEV
  cockpit-bubi-dev-simula (40 min a partir de ~22h55, para sozinho).
Ponto de parada 26/11 ~23h: RETOMAR 1126-2209 (passe /Users/imac/.claude/retomadas/20261126-2209-cambio.md): TV web pronta e provada; app escrito, falta xcodegen + compilar + instalar; nada commitado.

### RETOMADA 1126-2209 (26/11 22h11, conversa nova depois do /clear)
- Passe × conferido agora: território p1fast-cambio-1126 desta janela (ttys003) ✔; árvore com as mudanças da obra, sem commit ✔
  (13 modificados + TelaCambio.swift e obra-cambio-20261126/ novos; HEAD 5de3f5f05 = auto-save 21:57:24 por cima de f53b10835);
  servidor 5207 responde 200 ✔; emissor de teste vivo (pid 14879, iniciado 22:01, 40 min → para ~22:41).
- Correção de hora: as anotações «~23h» e «emissor desde ~22h55» da conversa anterior estavam adiantadas; o relógio marca 22:11.
- Segue do PRÓXIMO (1): xcodegen + compilar no simulador.
- 22:12–22:21 APP: xcodegen (só TelaCambio.swift entrou; Info.plist intacto, P1TV_CANAL=2) → simulador 8867B2A6 falhou 1× em
  TelaCambio.swift:127 («unable to type-check… reasonable time») → texto do slot vazio partido em função → BUILD SUCCEEDED, cerebro-tv.js
  do .app = worktree (md5 e50e7caa…). Fotos scratchpad 86b9f378…/fotos/sim-cambio-{2,4,5}.png: 7 abas, coluna do piloto, 8 reduções,
  7 curvas + Reduções/Pior, vermelho 111% pintado. Consertados no app 2 cortes: título «VOLTA A VOLTA · MARCHA NA MÍNIMA DE C…»
  (agora nome em .rotulo() + complemento menor, altura fixa 30) e «3.600»/«9.000» nas pontas do envelope (âncora pela borda da barra).
- Réguas literais que a obra quebrou (consertadas com controle): tv-visoes 3c (comColuna) 194/0; faixa do Stint (VISOES real) 7/0;
  equipamentos (mesmo onSample) 214/0. Contrato: linha da casa cambio-reducoes.js + CASAS do smoke de arquitetura (75/0); tv-cambio no
  `npm run smoke` + smoke:tv-cambio. `npm run smoke` item a item: 114/121; as 7 falhas são ANTIGAS (mesmo placar em f53b10835):
  schema-parity, tv-faixa-volta, volta-sozinha, trechos-volta, tv-lado-do-g, tv-sessao-nova; pista-unica = cópia _versoes de 11/11.
- Commits dae1ae68f (obra) e 6946b11e8 (TV web: coluna ONDE «antes da 1ª volta» igual ao app; tv-cambio 60/0). TV web aberta na aba
  dele (recarregada 22:37) e conferida no meu controle 22:38 (foto fotos/web-cambio-final-3.png).
- APPLE TV: montagem assinada BARRADA pela trava (tela do Mac bloqueada → Xcode apaga a conta Apple, causa 22/11). Em 2º plano, esperando
  ele desbloquear: until xcode-pode-assinar.sh … ; caffeinate … scratchpad 86b9f378…/release-e-instalar.sh dae1ae68f (cópia limpa →
  Release → cmp cerebro-tv.js → perfil com a TV → devicectl install → emissor 30 min → launch -canal cockpit-bubi-dev-simula -visao
  cambio → aviso). Saída: scratchpad 86b9f378…/release-e-instalar.txt. (O app de dae1ae68f = o de 6946b11e8; a 2ª só mexeu na web.)
- 2ª PARTE (monitor do piloto): painel p1fast-sinal-reducao-piloto-2232 ABERTO (onde a cor acende; recomendei A = 2 colunas laterais,
  vazias desde 29/10 — `MainWindow.xaml.cs:368-369` em f73e1d3b; a barra de baixo é do freio, que APAGA no ponto, `LuzFreio.cs:145`).
  Achado: o notebook ainda tem a calibração do motor 1.4 (ShiftLightModos.PerfilBubi 6.300/6.350); o 2.2 usa 7.200 (motor-faixas.js).
  Dependência: o notebook não lê a FT470 (item 10 da fila). Base para o notebook: claude/painel-bruno-20261106 (d77114eef, contém f73e1d3b).
- 22:49:12 APPLE TV: Release de dae1ae68f INSTALADO (cópia limpa; xcodebuild saida 0; cerebro-tv.js do .app = commit; perfil com a TV).
  O launch do roteiro falhou («Unknown option '-c'»: faltou `--` antes dos argumentos do app); 22:50 aberto à mão com
  `devicectl … launch --terminate-existing … com.flaviomarques.p1fast.tv -- -canal cockpit-bubi-dev-simula -visao cambio` → «Launched».
  Emissor de teste 30 min no canal de DEV desde ~22:49 (scratchpad 86b9f378…/emissor-cambio-2.txt). Foto da TV física não sai por aqui.
- PAINEL p1fast-sinal-reducao-piloto-2232 RESPONDIDO: item 1 = C ALTERADA — a MOLDURA da tela inteira acende na cor da redução,
  PISCANDO, por 1,5 s (eu recomendei A). Registrado em ~/.claude-decisoes/perguntar-historico.jsonl.
- 2ª PARTE, conta no notebook (decisão: mora nesta branch, ao lado da casa JS; vai para a linha do notebook por cherry-pick quando a
  FT470 entrar): ESCRITOS e NÃO COMPILADOS/TESTADOS — windows/cockpit/P1Fast.Cockpit.Domain/ReducaoCambio.cs (EnvelopeReducao +
  DetectorReducao, port da parte das reduções), windows/cockpit/P1Fast.Cockpit.Domain.Tests/ReducaoCambioParidadeTests.cs (PRC_00..07),
  tools/gerar-paridade-cambio.mjs + fixture windows/cockpit/P1Fast.Cockpit.Domain.Tests/fixtures/paridade-cambio.json.gz (14 casos:
  100/s 24.001 leituras 11 reduções; 5/s 4.206 leituras 42 reduções; 12 bordas) — `--conferir` = EM DIA. Falta: rodar o teste C#
  (fila pesada, DOTNET_ROLL_FORWARD=Major), node-smoke-cambio-paridade-notebook.mjs (fixture em dia + constantes .cs = JS, com
  controles) no `npm run smoke`, commit; depois a moldura piscando na tela do piloto (WinUI, sinal = devolução de Amostra/Relogio).
Ponto de parada 26/11 22h52: RETOMAR 1126-2250 (passe /Users/imac/.claude/retomadas/20261126-2250-cambio.md): TV pronta e instalada na Apple TV; moldura piscando decidida; conta C# do notebook escrita, falta compilar/testar.

### RETOMADA 1126-2250 (26/11 22h52, conversa nova depois do /clear)
- Passe × conferido agora: território p1fast-cambio-1126 = esta janela (ttys003, «CÂMBIO - aba na TV do box e reduções») ✔;
  HEAD 22b423796 (auto-save 22:47:38 por cima de 6946b11e8; levou ReducaoCambio.cs e o HTML do painel 2232) ✔; sem commit de obra:
  ReducaoCambioParidadeTests.cs, tools/gerar-paridade-cambio.mjs e fixtures/paridade-cambio.json.gz ✔; servidor 5207 = 200 ✔;
  emissor de teste vivo (pid 24130, 30 min) ✔.
- Segue do PRÓXIMO (1): teste C# do domínio pela fila pesada.
- 22:55–23:00 teste C# do domínio: 1ª rodada não compilou (`const marca` sem tipo → `const string`); 2ª: 20/21 — PRC_06 (controle da
  borboleta) reprovou por RÉGUA: o caso 6200 → 6000 → 6800 também fechava pela regra «caiu e subiu», a borboleta nunca decidia. O mesmo
  ponto cego estava na catraca da TV (tv-cambio, sem mutante da borboleta). Consertado nos 3 lugares: caso 6200 → 6300 → 6800 (só a
  borboleta fecha), mutante `acelerou = false` na catraca da TV (61/0), fixture regravada; C# 21/21.
- 22:5x PEDIDO NOVO DELE (no meio da rodada): «se ele botar até 15% abaixo desse limite, é verde, se botar abaixo de 15% é amarelo, e se
  botar acima do limite, qualquer percentual é vermelho, então adequa todos os painéis, os gráficos, rotação, envelope, curva a curva».
  Regra aplicada: verde = pico de 85% do limite até o limite (6.120–7.200) · amarelo < 6.120 · vermelho > 7.200 (borda: 85% e 100% verdes).
  Casa cambio-reducoes.js (ENVELOPE_REDUCAO {verdeDesde 0.85, vermelhoAcimaDe 1}, pctNaTela, gravidadeDaReducao/piorReducao — vermelho
  mais alto; abaixo do limite, a mais longe dele —, curvaDaReducao — curva do trecho ou a 1ª depois da reta, virada = volta seguinte);
  pacoteCambio: conta-giros da Vision com as faixas/estado do envelope, barra amarelo·verde·vermelho, textos por cor (porCor), célula
  curva a curva com a cor da pior redução feita para a curva; TV web (htmlCambio/svgEnvelope) e app (Cerebro.swift + TelaCambio.swift)
  iguais; C# (ReducaoCambio.cs) e a fixture da paridade (bordas 6.119/6.120/7.200/7.201). Cópias de antes:
  .claude-exec/obra-cambio-20261126/_versoes/antes-regra-85-1126/.
- Provas 23:0x: tv-cambio 79/0 (régua curva a curva independente pelos instantes do GPS: 28/28 células, 27 coloridas 10/12/5; mutantes
  85→80%, vermelho só >110% e pior = pico maior REPROVAM); provar-cerebro 113/113 (régua antiga «6.900 amarelo» corrigida: 96% = verde);
  tv-visoes 194/0; arquitetura 75/0; faixa-stint 7/0; equipamentos APROVADO; C# ReducaoCambio 21/21 (sabotagem VerdeDesde 0,80 → 5
  falhas, arquivo restaurado idêntico); simulador BUILD SUCCEEDED 23:07.
- 23:13–23:17 TV: commit bee8140bc (regra nova) · Release de cópia limpa INSTALADO na Apple TV física 23:17:22 e aberto na aba Câmbio
  (`--` antes dos argumentos: «Launched») · emissor de teste religado 23:11:46 (40 min, desde 150 s da gravação, só canal de DEV) ·
  fotos: scratchpad 65cb4076…/fotos/web-cambio-regra85-4.png (TV web: V1+V2, curva a curva com as 3 cores, pior 111%/82%) e
  sim-cambio-regra85-5.png (app: chip vermelho 111% na Curva 01 V2). Smoke inteiro 122 itens: 7 falhas = as MESMAS de 22:29 (antigas).
  Simulador: o app ia para segundo plano 2,4 s depois de abrir (registro do PineBoard) — do simulador, não do app (sem relatório de erro).
- 23:2x MOLDURA (painel 2232 = C): Domain/MolduraReducao.cs (MolduraReducao: 1,5 s, pisca 125/125 começando acesa, redução nova
  recomeça, sem cor não acende, RGB = COR_ENV da TV; SinalReducao: detector + moldura com os 2 relógios, leitor × tela) +
  MolduraReducaoTests 8/8 (gravação real 100/s: cada redução com cor acende 1 vez, na hora, na cor da casa) · UI:
  MainWindow.SinalReducao.cs (marcha null = nada acende; km/h só do RaceBox ≤ 1 s, nunca 0; modo crítico no ar = não aparece) +
  MolduraReducaoBorda no XAML entre o lavado do freio e a borda crítica + ligações em OnLiveMotor/OnLiveGps · catraca
  node-smoke-cambio-paridade-notebook.mjs seção 3 (cores × TV, 1,5 s, camadas, fiação; controles reprovam) 15/0 (2 falhas de RÉGUA na
  1ª rodada: vermelho no ramo «_» → explícito; controle das camadas mal montado → corrigido) · Domain.Tests 832/832 · tela compila no
  Mac 182 x:Name 0/0, sabotada = CS0103 (molde recuperado do git 5ae1f7494 para scratchpad 65cb4076…/compilar-ui-mac).
  LIMITE: XAML só compila no notebook; a moldura só acende com a marcha da central — a T3000 não manda (Marcha = null): liga quando a
  leitura da FT470 entrar (item 10). Ver no notebook = pacote + frase (o notebook roda a linha claude/painel-bruno-20261106).
- 23:4x pedido dele: sugestões (não fazer nada) + simular o monitor do piloto. Simulação PRONTA: _design-reference/simulacao-monitor-piloto-reducao.html
  (commit 9ef149d6e; carrega 4:00 / 11 reduções; NÃO vista tocando). Falta: conferir tocando + painel de sugestões (passe 20261126-2333).
Ponto de parada 26/11 23h50: RETOMAR 1126-2333 (passe /Users/imac/.claude/retomadas/20261126-2333-cambio.md).
- RETOMADA 1126-2333 (26/11 ~23h5x): passe × conferido agora — HEAD 9ef149d6e (= passe), servidor 5207 responde 200 na simulação (= passe),
  território: nenhum desta janela (= passe). Próximo: conferir a simulação tocando + painel de sugestões.
- 23:3x simulação CONFERIDA TOCANDO no meu controle: «Próxima redução» → moldura acende verde e pisca (12 leituras acesas a cada 50 ms em 1,5 s),
  estado «Medindo… → Sinal aceso: redução verde», lista preenchida; foto com a moldura acesa: scratchpad e0a5f602…/sim-aceso-2.png.
  Cores da gravação (node, mesma casa): 11 reduções = 8 verdes · 1 amarela (101 s, 4→3 115 km/h 83%) · 2 vermelhas (123 s 3→2 95 km/h 106%; 144 s 3→2 103 km/h 115%).
- 23:38 painel p1fast-cambio-sugestoes-2337 ABERTO (ordenar, 10 sugestões A–J; nada a construir — pedido dele «não precisa fazer nada»), escuta ligada.
  Fatos conferidos na fonte: PublishHz=5 (LivePublisher.cs:47); relações F17 (supabase/migrations/0037); 2ª passa de 7.200 acima de ~91 km/h e 3ª ~141
  (estimativa, pneu 1,80 m suposto); 6.050 = PicoPotenciaRpm da calibração antiga (ShiftLightModos.cs:39); subidas só contadas no cérebro, sem tela.
- 23:4x RESPOSTA do painel p1fast-cambio-sugestoes-2337 (só prioridade; nada construído): 1) B redução medida a 100/s para a TV · 2) D mapa com as
  reduções na cor · 3) F resumo para o mecânico · 4) G moldura só amarelo/vermelho · 5) H punta-tacco · 6) J cor na troca para cima.
  FORA: A aviso antes de reduzir, C alerta no box, E marcha sugerida por curva, I limite com motor frio. Próximo: só quando ele mandar construir.
