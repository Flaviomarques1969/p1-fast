# Obra: P1 Fast GPS — item 1 (BASE) da ordem aprovada em 27/10/2026

Decisão do Flávio (painel p1fast-gps-funcoes-0850, resposta em ~/Downloads/resposta-perguntar-p1fast-gps-funcoes-0850.txt):
ordem sugerida aprovada SEM mudança — 1 base · 2 fonte única no canal · 3 freada pelo acelerômetro · 4 ápice/frear na curva ·
5 TV mapa+G+setores · 6 celular página da volta · 7 pancadas/consistência · 8 troca de marcha · 9 traseira/frente.
Análise entregue: ~/Projetos/P1 Fast/relatorios/analise-gps-desempenho-20261027.html (+ -ANEXO.html), revisada por 2 revisores.

## Onde
- Cópia de trabalho: /Users/imac/Projetos/p1fast-worktrees/gps-base-g (branch claude/gps-base-g-racebox-20261027, a partir de 6d7815d7c da etapa4)
- Território: sessão `p1fast-gps` reservou a pasta acima.
- Código: windows/cockpit/P1Fast.Cockpit.Domain (testável no Mac) + P1Fast.Cockpit.UI (WinUI, só compila no notebook).
- Testes no Mac: `cd .../windows/cockpit && DOTNET_ROLL_FORWARD=Major dotnet test P1Fast.Cockpit.Domain.Tests/P1Fast.Cockpit.Domain.Tests.csproj`
  LINHA DE BASE antes de mexer: 556/556 aprovados (27/10).

## Provado na gravação de 27/10 00h24 (script .claude-exec/analise-gps-20261027/eixos.py → eixos.txt)
- Frente/trás = +gx (correlação 0,96 com a derivada da velocidade do GPS); lateral = −gy (−0,93 com v×giro do rumo); gz não correlaciona (controle).
- Zero parado: gx −0,048 · gy +0,035 · gz 1,013 (190 leituras).
- km/h do aparelho − km/h pela posição: média −0,12, desvio 0,45 (n=4543) → usar o km/h do RaceBox é seguro.

## Desenho do item 1 (a implementar)
1. Domain/AceleracaoCarro.cs (novo): zero no box automático = média de gx/gy nas leituras paradas (kmh<0,5, mínimo 25 seguidas = 1 s,
   janela móvel até ~5 s, refaz a cada parada); GLong = +(gx−z0x), GLat = −(gy−z0y) (padrão provado 27/10; sinais configuráveis);
   expõe ZeroOk. Sem zero ainda → valores crus marcados ZeroOk=false.
2. Domain/RelogioGps.cs (novo): relógio pelo iTOW em TODOS os fixes (âncora na 1ª chegada; t = âncoraWall + (iTOW−iTOW0));
   reancora se iTOW volta, pula >1 s ou deriva >1 s da chegada. Substitui o EspacarTimestamps no RaceBoxBleReader.cs:259 (UI).
3. GpsFiltroAoVivo: parâmetro opcional kmhAparelho — quando vem, é a velocidade da amostra (dist/dt fica só como guarda de salto
   de posição e como reserva para fonte sem velocidade: replay antigo, iPhone). Chamadores: MainWindow.Live.cs:600,
   MainWindow.Pista.cs:82, SessaoReplay.cs:136 (replay tem de passar pela MESMA peça — regra H3).
4. AmostraGps: novos campos AccelLongG/AccelLatG (zerados) + ZeroOk; AccelXg/Yg/Zg crus continuam.
5. Testes novos (catraca) em Domain.Tests: zero no box, mapeamento de eixos, relógio GPS (rollover, salto, deriva),
   filtro usa kmh do aparelho; + prova sobre a gravação real (eixos/zero batendo com eixos.txt).
6. O detector de freada (TrechoDetector avgDecel) NÃO muda no item 1 — é o item 3.
7. Compilar o .exe é no notebook (WinUI); entregar o pacote pelo canal claude-comms quando o item 1 estiver verde.

## Segundo plano desta janela
- Escuta da 2ª volta: `until ls ~/Projetos/p1fast-ponte-notebook/recebidos | grep -q txt` (rearmar após /clear). Ao chegar:
  `/opt/homebrew/bin/python3 -I ferramentas/painel_volta.py <jsonl> relatorios/volta-<data>.html` (pasta p1fast-ponte-notebook);
  se rot_ok → concluir pendência p1fast-gps-ensaio-pacote-bruto-conferir.

## Ponto de parada 27/10 09h02 (RETOMAR 1027-0902)
Nenhum código alterado ainda na worktree; próximo = implementar o desenho acima (passos 1–5) e rodar a bateria.

## RETOMADA 1027-0902 (27/10, conversa nova após /clear)
Continua do passo 1 do desenho (nada de código feito antes). Mesma janela ttys001, território p1fast-gps ainda dela.
Escuta da 2ª volta rearmada. Produção: nada a tocar (código só na branch).

## Item 1 FEITO (27/10, retomada 1027-0902)
- Commit 090ac2586 na branch claude/gps-base-g-racebox-20261027 (push feito). Domain.Tests 574/574 (base 556 + 18 da catraca GpsBaseItem1Tests).
- Mutação: sinal lateral, kmh do aparelho e relógio estragados → 7 testes reprovaram; restaurado.
- Prova real (.claude-exec/analise-gps-20261027/prova-item1: Program.cs + correlacao.py + amostras.csv): zero −0,050/+0,032; G long +0,98; G lat +0,90; cruzado +0,09.
  A gravação começa andando (15 km/h) → ZeroOk só vale depois da 1ª parada (única parada longa é no fim). Relógio iTOW NÃO provado em dado real: gravação sem RawHex/iTOW — fica para a 2ª volta.
- Canal: mensagens/…-de-imac-para-notebook.md (commit be593c79a em claude-comms) pedindo build + placar + carro parado 2 s antes de sair.

## Item 2 — fonte única no canal (27/10 09h17)
DECISÃO do Flávio (painel p1fast-gps-fonte-unica-0911, resposta em ~/Downloads/resposta-perguntar-p1fast-gps-fonte-unica-0911.txt):
**C — só RaceBox; o iPhone para de mandar posição no canal** (sem reserva). Parâmetro 5 s não se aplica. Registrada no perguntar-historico.jsonl.
Painel revisado por revisor independente (4 frases corrigidas antes de abrir).
NENHUM código do item 2 alterado ainda. Único artefato: link simbólico node_modules → "/Users/imac/Projetos/P1 Fast/node_modules"
na worktree (NÃO commitar; aparece como ?? node_modules).
Plano a implementar:
1. iOS ios/p1fast-ios/Sources/Telemetry/LiveTelemetryRecorder.swift:75 — cockpitGpsPublisher passa a nil (comentário com a decisão; classe CockpitGpsPublisher preservada). Conferir se compila com xcodebuild no Mac.
2. web/cockpit/cloud-bridge.js:104 — ignorar payload gps com source 'iphone…' (vale já para iPhone com app antigo); função pura exportada + smoke novo (controle: ponto do RaceBox passa).
3. MainWindow.Live.cs (dicionário _liveCloudGps ~linha 574) — acrescentar ["source"]="racebox".
4. web/command-box/cerebro/cerebro-vivo.js:66 — precisão lê s.hacc ?? s.accM (hoje nunca barra nada); smoke com controle.
5. Rodar: npm run smoke (LINHA DE BASE JÁ FALHA antes de mexer: saída 1; a cadeia && para no 1º teste com falha — rodar cada teste do "smoke" do package.json um a um para achar qual), node web/command-box/cerebro/cerebro-vivo*.smoke.mjs (base: verdes), Domain.Tests 574/574.
6. Commit na branch, mensagem ao notebook pelo claude-comms, pedido de build do app do iPhone.

## Ponto de parada 27/10 09h18 (RETOMAR 1027-0917)
Item 1 feito e enviado; item 2 decidido (C), nada codado; próximo = achar o teste web que já falhava e implementar o plano da seção Item 2.

## RETOMADA 1027-0917 (27/10, conversa nova após /clear)
Continua do passo 1 do plano "Item 2" (nada codado antes). Mesma janela ttys001, território p1fast-gps ainda dela.
Escuta da 2ª volta rearmada (recebidos vazio no início). Produção: nada a tocar (código só na branch).

## Item 2 FEITO (27/10, retomada 1027-0917)
- Commit aa16dbb40 na branch (push feito). Peças: web/cockpit/gps-fonte-unica.js (pontoGpsAceito) usada por cloud-bridge.js (+ contador gpsIphoneDescartados) e tools/nuvem-posicao.mjs; cópia idêntica em ios/.../Resources/Cockpit; LiveTelemetryRecorder.swift publicador = nil; MainWindow.Live.cs source=racebox; cerebro-vivo.js hacc ?? accM; docs/CONTRATO_DADOS.md atualizado.
- Provas: catraca tests/node-smoke-gps-fonte-unica.mjs 14/14 (no npm run smoke); cerebro-vivo-gps +2 casos; mutação das 5 peças reprova; smoke 75/76 (schema-parity: 4 falhas de contagem de tabela, já falhava antes); Domain.Tests 574/574; xcodebuild app iPhone BUILD SUCCEEDED.
- Canal: mensagem 2dff68c08 em claude-comms pedindo UM build (aa16dbb40) para os itens 1 e 2.
- App do iPhone novo só entra na próxima atualização do app no aparelho; até lá o app antigo publica e a ponte descarta.
- Próximo: item 3 (freada pelo acelerômetro) + esperar resposta do notebook e a 2ª volta (escuta ligada).

## Item 3 — freada pelo acelerômetro (27/10, retomada 1027-0917)
- Commit 974d10246 (push feito). TrechoDetector: com AccelLongG+ZeroOk confirma no G (média 5, limiar 0,5 G de sempre; ctor ganhou freadaLimiarG opcional só p/ prova) e marca T/Kmh/dist do INÍCIO (1ª amostra contínua ≤ −0,10 G desde a entrada); sem G → conta pela velocidade. Catraca GpsFreadaItem3Tests 7; mutação 4/4 reprova; Domain.Tests 581/581.
- Prova real EM TRIAGEM: .claude-exec/analise-gps-20261027/prova-item3 (Program.cs → saida.txt), limiar 0,12 na rua, 6 freadas de referência:
  modo G percebeu 4/6, atraso mediano 0,28 s / 4,4 m (pior 0,53 s); modo velocidade 3/6, 0,53 s / 9,7 m (pior 0,96 s).
  Triagem feita: duplicadas na régua (corrigido). Falta: f3 "só fora da janela" = régua (trecho sintético casado em outra passagem; pico filtrado −0,05) → tirar ou explicar; f4 modo G "não percebeu" com pico −0,11 < 0,12 = sistema CERTO (abaixo do limiar).
- Próximo: fechar a triagem do f3, anotar o veredito, mensagem ao notebook (build do 974d10246) e seguir para o item 4 (ápice/frear na curva pelo G lateral).

## Ponto de parada 27/10 09h32 (RETOMAR 1027-0932)
Itens 1–2 prontos; item 3 codado (974d10246), prova real em triagem; próximo = fechar triagem f3, pedir build do 974d10246, item 4.

## RETOMADA 1027-0932 (27/10, conversa nova após /clear)
Continua do passo 1 do PRÓXIMO PASSO (fechar triagem f3 da prova do item 3). Mesma janela ttys001, território p1fast-gps ainda dela.
Recebidos vazio no início. Produção: nada a tocar (código só na branch).

## Item 3 — prova real FECHADA (27/10, retomada 1027-0932)
Triagem: os 2 casos ruins eram RÉGUA, nenhum do sistema (código do detector NÃO mudou; só Program.cs da prova).
- f3 (84→43 km/h): 7 s de alívio antes da freada firme; ancorar no −0,03 punha o trecho sintético ANTES da freada.
  → âncora = início firme (recua do gatilho enquanto G médio 0,28 s ≤ −0,10, mesmo critério do detector); dedup = freada nova só se o G voltou acima de −0,03.
- f4: a linha sintética (60 m) casou numa passagem 22 s antes; o detector entrou cedo e pegou a cauda do f3.
  → um detector por freada, só com as amostras da própria passagem (−4..+8 s).
- Janela de acerto −1,5..+3 s do início firme (fora = "cedo/tarde demais").
- Controle que DEVE reprovar: G com sinal trocado → 0 de 6 (antes do aperto da janela: 1 de 6 a −2,37 s, aceleração da curva anterior).
RESULTADO (saida.txt; backup da régua antiga em Program.cs.bak-antes-ancora-firme / saida.bak-antes-ancora-firme.txt):
  modo G 6/6, mediana −0,02 s / −0,2 m, pior 0,97 s (f4, 26 km/h) · modo velocidade 4/6, mediana 0,60 s / 11,4 m, pior 2,15 s, f3 marcado 1,71 s cedo · controle 0/6.
VEREDITO: item 3 aprovado em dado real (limiar 0,12 só na prova; na pista vale 0,5 G).

## Item 4 FEITO (27/10, retomada 1027-0932) — commit 81dbe96ce (push feito)
- TrechoDetector: "apice-pelo-g" (pico da média de 5 do |G lateral|, confirma a 80%, limiar 0,3 G; KmhMin = menor km/h da entrada ATÉ o ápice)
  + resumo na "saida-cruzou" (FreioNaCurvaS/M: ≤ −0,10 G com ≥ 0,15 G lateral, intervalo ≤ 0,5 s; GCombinadoMax; GLatPico).
- Orquestrador: H4 usa _apiceGT ?? _apiceT; DadosPassagem + ApiceT/ApicePeloG/resumo (opcionais; recordes leem só os campos antigos).
- Catraca GpsCurvaItem4Tests 12; mutação 8/8; Domain.Tests 593/593; SessaoReplay e Analise compilam; prova item 3 rodada de novo = idêntica.
- Prova real prova-item4 (saida.txt; v1 em Program.cs.v1/saida.v1.txt; diagnóstico Program.cs.diag): 17 curvas na régua, 5 abaixo do limiar
  no fluxo filtrado (sistema certo); das 12 vistas marcou 12, acertou 10 a ≤ 6 m (mediana −1,0 m). Fora: c9 (rotatória, platô 0,26–0,38 G por 4 s;
  o sistema marcou na menor velocidade, a régua no fim do platô = ambíguo) e c13 (6,2 m, no limite). Controle lateral zerado: 0.
  Triagem v1→v2: critério em s era abaixo da resolução do fluxo a 15–24 km/h (~1 ponto/0,5 s) → metros. KmhMin contava até a confirmação (sistema) → corrigido.
- Canal: pedido de build 81dbe96ce (substitui c5c8be51e). Tela NÃO mostra "frear na curva" ainda — mostrar no cockpit = mudar a tela aprovada → decisão dele.
- Próximo: item 5 (TV do box: mapa ao vivo com velocidade e G, círculo de G, tempos de volta e setores) — web, cérebro + contrato de dados.

## Item 5 — começo (27/10, ordem dele: "siga até o final. não pare" = itens 5 a 9 em sequência)
Levantado, NADA codado ainda:
- Canal leva só G CRU (gx/gy/gz) — MainWindow.Live.cs:573; G do carro (zero + eixos) mora no C# AceleracaoCarro.
  Desenho: notebook publica chaves ADITIVAS gLong/gLat/zeroOk no fix (uma conta, um lugar); cloud-bridge.js stripSample deixa passar;
  docs/CONTRATO_DADOS.md §1 lista os campos novos. Cérebro web (web/command-box/cerebro/cerebro-vivo.js) monta o pacote da TV:
  velocidade + G no mapa ao vivo, círculo de G (ao vivo e por volta), tempos de volta e setores (ver chegada-gps.js, passagem-real.js).
- Antes de codar: achar a tela da TV do box (Command Box) e o que já mostra; trava npm run smoke:arquitetura (tela só exibe).
- Ordem seguinte: 6 celular página da volta · 7 pancadas/consistência · 8 troca de marcha · 9 traseira/frente.

## Ponto de parada 27/10 09h52 (RETOMAR 1027-0952)
Itens 1–4 prontos (último 81dbe96ce); item 5 levantado, nada codado; próximo = passo 1 do passe (tela da TV do box + G do carro no canal).

## RETOMADA 1027-0952 (27/10, conversa nova após /clear)
Continua do passo 1 do PRÓXIMO PASSO (item 5: achar a tela da TV do box + G do carro no canal). Mesma janela ttys001, território p1fast-gps ainda dela.
Produção: nada a tocar (código só na branch).

## Item 5 — em curso (retomada 1027-0952), NADA commitado ainda
Feito (arquivos salvos na worktree):
- Domain/AceleracaoCarro.cs: Converter(gx,gy) = G com o zero vigente SEM aprender (Ler usa o mesmo Orientar).
- UI/MainWindow.Live.cs (~572-598): canal 'gps' ganha gLong/gLat/zeroOk via _gpsFiltro.Acel.Converter(f.GX,f.GY).
- web/command-box/cerebro/cerebro-gps-tv.js (NOVO, casa única): voltas pela chegada (chegada-gps), 3 setores de 1/3 do traçado
  (SETORES_FRAC_PADRAO, configurável; sentido +1 medido 21/06), rastro do mapa a cada 4 m com fase do G (freio ≤ −0,10 / acel ≥ +0,10),
  círculo de G (vivo, rastro 3 s, nuvem 10 Hz por volta, picos só com zeroOk), melhor volta, delta, ideal, volta em curso.
- tests/node-smoke-gps-tv.mjs (NOVO): 32/35 ok — real 21/06: 2 voltas batem com replay-hoje-mapa.json (±0,1 s), 3 setores somam.
  Os 3 FAIL são o que falta: contrato + camada da tela.
Falta (ordem):
1. docs/CONTRATO_DADOS.md §1 (gLong/gLat/zeroOk) e §2 (casa cerebro-gps-tv.js); CASAS em tests/node-smoke-arquitetura-dado.mjs; npm smoke += node-smoke-gps-tv.mjs.
2. Camada da TV na Vista Piloto: bloco `<!-- TV-GPS item 5 ... --> <script type="module">` no fim do body: cloud-bridge onGpsPoint → criarCerebroGpsTv.feedGps;
   a cada 250 ms desenha: rastro colorido no <g class="track-transformed"> do mapa, círculo de G (sobreposto num canto do bloco mapa),
   mo-laps (última/melhor/delta/tempo) + linha de setores S1 S2 S3. Proibido na camada: geoParaCommandBox, fracDe(, criarDetectorChegada, Math.hypot, createClient.
   Modo DEV ?replay-gps=21-06 alimentando com replay-hoje-2026-06-21.json (rótulo honesto "volta gravada").
3. Teste C# do Converter (não aprende; igual ao Ler depois do zero; null sem G) + dotnet test (base 593).
4. npm run smoke:arquitetura + npm run smoke (base: schema-parity já falhava) + node tests/node-smoke-gps-tv.mjs 35/35.
5. Mutação (ex.: sentido, PASSO_G_MS, Converter aprendendo) + prova na tela pelo robô sem janela (Chrome headless) + abrir no navegador.
6. Commit na branch + push + mensagem ao notebook no claude-comms (build do C# do item 5).
Decisão a levar no painel do fim (não trava): posição das linhas de setor (padrão provisório = 1/3 do traçado cada).

## Ponto de parada 27/10 10h01 (RETOMAR 1027-1001)
Item 5 em curso, nada commitado; próximo = contrato + camada da tela (ver "Item 5 — em curso").

## RETOMADA 1027-1001 (27/10, conversa nova após /clear)
Continua do "Falta (ordem)" do item 5, passo 1 (contrato + casas + smoke), depois camada da TV. Território p1fast-gps segue desta janela (ttys001).
Produção: nada a tocar (código só na branch). Auto-save 487c9c343 já levou o Converter do AceleracaoCarro.cs.

## Item 5 — quase pronto (retomada 1027-1001), NADA commitado ainda
Feito e provado:
- Contrato §1 (gLong/gLat/zeroOk) + §2 (casa cerebro-gps-tv.js); CASAS + package.json (smoke += gps-tv, script smoke:gps-tv).
- Camada TV-GPS no fim do body da Vista Piloto (backup antes: scratchpad 98c42dc1…/vista-piloto.antes-item5.html). Tick da demonstração cede os tempos
  (if __tvGps.ativo return); DEP_LIGACAO: mapa sai do cinza com o cérebro ligado, "ao vivo" só carro real fresco; peças fictícias (trechos, traj-live, ghost) somem com .tv-on.
  DEV: ?replay-gps=21-06[&speed=N][&fim=parar]; selo forçado "DEV · VOLTA GRAVADA 21/06".
- ACHADO: gravação 21/06 tem km/h ×3,6 (mediana 3,61 em 412 janelas de 1 s vs distância); leitor de hoje certo (27/10: razão 1,00). Corrigido SÓ no carregador DEV (FATOR_KMH).
  Outras telas que usam essa gravação para velocidade podem mostrar 3,6× — não conferido (fora do escopo; levar no relato).
- Teste C# GpsTvItem5Tests (4) → Domain.Tests 597/597 (DOTNET_ROLL_FORWARD=Major). Mutação C# (Converter→Ler(0,…)) reprova 3. Mutações JS 7/7 reprovam.
- gps-tv 35/35; arquitetura 28/0; smoke 76/77 (só schema-parity, antiga: tabelas PG×GRDB).
- Prova na tela (Chrome sem janela, Playwright do CDAI): scratchpad 98c42dc1…/prova-tv/ver-tv.cjs = 24/24 (servidor: python3 -m http.server 5197 na worktree);
  fotos tv-replay-volta1/2.png e tv-g-sintetico.png na mesma pasta. 2 voltas = recorte (194,953/159,597), setores 82,83/55,96/56,16 e 49,15/54,97/55,47.
Falta: abrir no navegador dele (http://127.0.0.1:5197/_design-reference/mockup-command-box-vista-piloto.html?replay-gps=21-06&speed=8) · commit (git log 81dbe96ce..HEAD; auto-save → reset --soft; não commitar node_modules) + push + msg ao notebook (build do C# item 5) · depois itens 6–9.

## Ponto de parada 27/10 10h20 (RETOMAR 1027-1020)
Item 5 pronto e provado, nada commitado; próximo = abrir no navegador, commit+push, msg ao notebook, itens 6–9.

## RETOMADA 1027-1020 (27/10, conversa nova após /clear)
Continua do PRÓXIMO PASSO: abrir a prova da TV no navegador, commit+push do item 5, msg ao notebook, depois itens 6–9.
Território p1fast-gps segue desta janela (ttys001). Produção: nada a tocar (código só na branch).

## Item 5 FECHADO + item 6 em curso (retomada 1027-1020)
- Item 5: commit 5139bbd0a (push feito; auto-save juntado). Canal: msg 32242ecec pedindo build do 5139bbd0a (597/597). Prova reaberta no navegador dele.
- Item 6 (celular: página da volta + comparar 2 voltas) — NADA commitado. Feito na worktree:
  * cerebro-gps-tv.js: opção guardarVoltas (perfil {t,p,d,kmh,x,y,gl,ga,z} + rastro + distM por volta); desligada na TV (gps-tv 35/35). Backup: scratchpad 2df0b269…/item6/cerebro-gps-tv.antes-item6.js
  * NOVO web/command-box/cerebro/cerebro-pagina-volta.js: pontosDaGravacao (jsonl/replay/canal), conferirKmh (razão 3,6 → corrige e avisa), montarPaginaVolta, compararVoltas (alinhado pela fração do traçado; 20 trechos; setores).
    Real 21/06: V1 194,953 / V2 159,597 (= TV); delta −35,356 = soma trechos = soma setores; razão km/h 3,605. Nuvem 27/10 (rua): razão 1,001, 0 voltas.
  * NOVO web/cockpit/arquivo-sessoes.js (porta única de LEITURA do sessao_dumps, GET anon, blocos de 20 partes, falta parte = erro).
  * NOVO web/volta/pagina-volta.html (sessões → voltas → página da volta + comparar; DEV ?gravacao=21-06).
  * Prova na tela: scratchpad 2df0b269…/item6/prova/ver-volta.cjs (Chrome sem janela 390 px; lê nuvem só leitura) — 19/20 antes do ajuste da tira; rerodar.
- Falta: (1) tests/node-smoke-pagina-volta.mjs (catraca: real 21/06, formatos iguais, kmh, comparação fecha, auto-comparação 0, troca inverte sinal, G com/sem, cópia iOS idêntica pelo grafo de imports) + package.json smoke;
  (2) contrato §2 (casa cerebro-pagina-volta) + §6 (arquivo-sessoes = porta de leitura; consumidor hoje roda no celular) + CASAS e TELAS da trava de arquitetura (incluir web/volta/pagina-volta.html);
  (3) iOS: copiar para ios/p1fast-ios/Resources/Cockpit/web/... mantendo caminhos (pagina-volta.html, cerebro-pagina-volta.js, cerebro-gps-tv.js, chegada-gps.js, pista-cb-polyline.js, cockpit/pista-brasilia-commandbox.js, pista-oficial-brasilia.js, gps-fonte-unica.js, arquivo-sessoes.js, supabase-config.js);
      PaginaVoltaView.swift (WKWebView interativo, CockpitSchemeHandler, cockpit://app/web/volta/pagina-volta.html) + botão VOLTAS GRAVADAS na HomeView (molde AssistirButton; HomeNavTarget novo) + xcodebuild;
  (4) C#: MainWindow.Live.cs OnLiveGps — calcular gCarro ANTES do _liveRecorder.Gps e gravar gLong/gLat/zeroOk também no .jsonl (aditivo) + dotnet test 597;
  (5) mutação, smoke completo, arquitetura, commit+push, msg ao notebook; abrir http://127.0.0.1:5197/web/volta/pagina-volta.html?gravacao=21-06 no navegador dele.

## Ponto de parada 27/10 10h32 (RETOMAR 1027-1032)
Item 5 commitado (5139bbd0a); item 6 em curso, nada commitado; próximo = catraca node-smoke-pagina-volta, contrato/trava, app iOS, G no .jsonl (lista em "Item 5 FECHADO + item 6 em curso").

## RETOMADA 1027-1032 (27/10, conversa nova após /clear)
Continua do PRÓXIMO PASSO: catraca node-smoke-pagina-volta → contrato/trava → iOS → G no .jsonl (C#) → mutação/commit/push/msg → itens 7–9.
Obs.: auto-save 5b50f9a1e (local, não enviado) já levou cerebro-gps-tv.js + cerebro-pagina-volta.js; o commit do item 6 entra por cima.
Território p1fast-gps segue desta janela (ttys001). Produção: nada a tocar.

## Item 6 PRONTO em código, falta só compilar + commit (retomada 1027-1032)
- Catraca NOVA tests/node-smoke-pagina-volta.mjs 38/38 (+ package.json smoke e smoke:pagina-volta). Mutação 8/8 mortas (scratchpad 8e7f62d4…/mut/mutar.py).
  Triagem: 2 vermelhos — régua (eu pus 60–140 km/h "de kart"; carro chega a 160) e sistema (linha repetida com outra do mesmo ms escapava → dedupe por chave em pontosDaGravacao).
- Contrato §2 (casa cerebro-pagina-volta) + §3 (tela) + §6 (porta arquivo-sessoes + exceção registrada: página roda o cérebro no aparelho). Trava arquitetura 34/34 (TELAS + CASAS).
- iOS: 10 arquivos copiados p/ ios/p1fast-ios/Resources/Cockpit/web/... (pasta = folder reference, caminhos mantidos); PaginaVoltaView.swift (WKWebView interativo, cockpit://app/web/volta/pagina-volta.html) + botão VOLTAS GRAVADAS na HomeView (HomeNavTarget.voltasGravadas); xcodegen regenerou (+4 linhas pbxproj).
- C#: MainWindow.Live.cs OnLiveGps calcula gCarro 1x ANTES do disco; .jsonl grava gLong/gLat/zeroOk (catraca confere o objeto gravado, não comentário).
- Prova na tela ver-volta.cjs 20/20. Smoke: 77/77 verdes; schema-parity 11/4 JÁ vermelho no commit anterior 5139bbd0a (sessao_dumps sem GRDB) — fora do escopo.
- EM 2º PLANO (fila pesada): xcodebuild + dotnet test → saída em /private/tmp/claude-501/-Users-imac/8e7f62d4-c525-4302-83c9-a50a992e7c9d/scratchpad/build-ios.txt (tarefa b9qyc94x8). ATENÇÃO: o dotnet test roda com o item 7 C# já no disco (abaixo).
- Commit do item 6 deve levar SÓ: docs/CONTRATO_DADOS.md, HomeView.swift, project.pbxproj, PaginaVoltaView.swift, Resources/Cockpit/web/, package.json, tests/node-smoke-arquitetura-dado.mjs, tests/node-smoke-pagina-volta.mjs, cerebro-pagina-volta.js, arquivo-sessoes.js, web/volta/, MainWindow.Live.cs (mas Live.cs já tem gVert do item 7 → ou commita junto e diz, ou separa por hunk).

## Item 7 — começo (C# só, NADA testado ainda)
- AceleracaoCarro.cs: GCarro ganhou Vert (double?, 4º campo opcional); ZeroZ aprendido na MESMA parada (padrão 1 G nominal); Ler/Converter aceitam gz opcional. Backup: scratchpad 8e7f62d4…/AceleracaoCarro.cs.antes-item7.
- GpsFiltroAoVivo.cs: _acel.Ler(kmhAp, ax, ay, az). Live.cs: Converter(f.GX, f.GY, f.GZ) + gVert no .jsonl e no canal.
- tests/node-smoke-gps-tv.mjs: regex aceita Converter(f.GX, f.GY, f.GZ).
- Falta: testes C# GpsTvItem7Tests (zero Z, Vert, sem gz = null, Long/Lat iguais com e sem gz; prova real na gravação ~/Projetos/p1fast-ponte-notebook/gravacoes/20261027-004524-*.jsonl: análise contou 19 pancadas com |gz−1|>0,15 pela borda de subida — capacidade.py:54);
  cérebro TV (cerebro-gps-tv.js): PANCADA_G 0,15 (borda de subida, pico do grupo, posição/fração/volta), por volta {pancadas, pancadaMaxG}, lugares repetidos em 2+ voltas (frac ±0,006), consistência {nVoltas, média, desvio, amplitude, desvio por setor, volta mais fora}; NÃO inventar regra de 107%;
  camada TV na Vista Piloto (linha 8270+): pontos de pancada no mapa + linha "consistência" sob os setores; catraca node-smoke-gps-tv + contrato §1 (gVert); ponte cloud-bridge repassa payload inteiro (linha 109) — ok.

## Ponto de parada 27/10 10h53 (RETOMAR 1027-1053)
Item 6 pronto e provado, sem commit (espera build-ios.txt da fila); item 7 só C# começado; próximo = conferir build, commit item 6, testes C# do item 7.

## RETOMADA 1027-1053 (27/10, conversa nova após /clear)
Build da fila morreu no /clear (build-ios.txt antigo parou em "esperando a vez"); reenviado: saída em scratchpad c43383b4…/build-ios.txt (xcodebuild simulador + dotnet test, com item 7 C# no disco). Segue: commit item 6 → item 7 → 8 → 9. Produção: nada a tocar.

## Item 6 + item 7 PRONTOS e provados, sem commit (retomada 1027-1053)
- Build (fila, tarefa antiga b9qyc94x8 que sobreviveu ao /clear): scratchpad 8e7f62d4…/build-ios.txt → xcodebuild BUILD SUCCEEDED (linha 10343); dotnet test 604/604 (597 + 7 GpsTvItem7Tests).
- Item 7: GpsTvItem7Tests.cs (V1–V7); cerebro-gps-tv.js (PANCADA_G 0,15 borda de subida, pico com sinal, volta da borda; lugaresRepetidos LUGAR_FRAC 0,006 em 2+ voltas; consistenciaDe sem regra de 107%); cópia iOS idêntica; Vista Piloto: [data-tv-pancadas] (anel laranja "N voltas" + pontos brancos) + [data-tv-consist]; contrato §1 gVert + §2; fixture NOVA web/command-box/fixtures/gz-rua-2026-10-27.json (só gz+kmh, sem posição).
  Provas: gps-tv 51/51; mutação 9/9 (scratchpad c43383b4…/mutar-item7.py); pagina-volta 38/38 (régua do .jsonl aceitava só Converter(f.GX, f.GY) → regex com f.GZ opcional: triagem = régua); arquitetura 34/34; tela item 7 ver-tv-item7.cjs 11/11 (scratchpad c43383b4…/prova-tv7; âncora = ponto de pista mais atravessado com km/h>300 da gravação 21/06 — 2 triagens de régua); tela item 5 ver-tv.cjs 24/24; real 27/10: 19 pancadas = régua da análise.
- Backups: scratchpad c43383b4…/cerebro-gps-tv.antes-item7.js e vista-piloto.antes-item7.html.
## Item 8 — começo (NADA testado)
- NOVO web/command-box/cerebro/troca-marcha-g.js: porta em fluxo do critério capacidade2.py (antes>0,08, >12 km/h, queda <35%, volta >60% em 20 leituras, buraco 0,12–0,8 s, pula 10). Tudo "provável".
- Falta: catraca (port × versão em lote do capacidade2 na fixture com gx — acrescentar gx ao gz-rua-2026-10-27.json; real deu 2 em 163,4 s/33 km/h e 235,2 s/26 km/h); ligar no cerebro-gps-tv (por volta: trocas, buraco médio) + TV + contrato §2 + CASAS da trava; cópia iOS se a página usar.
## Item 9 — decisão técnica (minha): só "traseira saiu" = giro do carro (gyroZ RaceBox @74/76/78 centi-°/s — offsets da doc do protocolo, NÃO conferidos em gravação; conferir na 1ª com rawHex) > G lateral ÷ velocidade; sinal do giro aprendido em curva. "Saída de frente" NÃO se mede sem ângulo de volante → não implementar rótulo; dizer ao Flávio.
## Depois: commit item 6+7 (lista do item 6 + GpsTvItem7Tests.cs, AceleracaoCarro.cs, GpsFiltroAoVivo.cs, node-smoke-gps-tv.mjs, fixture gz-rua, Vista Piloto, cerebro-gps-tv.js e cópia iOS) + push + msg claude-comms; abrir pagina-volta e Vista Piloto no navegador dele.

## Ponto de parada 27/10 11h12 (RETOMAR 1027-1112)
Itens 6 e 7 prontos e provados, sem commit; item 8 só o módulo troca-marcha-g.js; próximo = commit 6+7, abrir telas, catraca do item 8, item 9.

## RETOMADA 1027-1112 (27/10, conversa nova após /clear)
Segue: commit+push itens 6+7 → msg claude-comms → abrir telas → item 8 (catraca troca-marcha-g) → item 9 (só traseira). Território p1fast-gps segue desta janela (ttys001). Produção: nada a tocar.
## Itens 6+7 commitados (63447f667, push) + msg claude-comms 3b3dafb4a (build 604/604). Telas abertas no navegador dele.
## Item 8 FEITO — commit (ver git log) com push
- troca-marcha-g.js ligado no cerebro-gps-tv (trocas por volta, trocaBuracoMedioS, s.trocas; troca confirmada depois da chegada conta na volta da queda); Vista Piloto [data-tv-trocas] losango + linha "trocas (provável)".
- Fixture gz-rua ganhou gx + t (ms relativos). Catraca gps-tv 67/67 (lote = cópia do capacidade2 → 2 trocas 163,4/235,2 = análise Python; fluxo = lote). Mutação 13/13 (scratchpad d8a81e08…/mutar-item8.py); 2 vivas na 1ª rodada → controles novos (10 Hz e vão sem G). Triagem: controle de 10 Hz = régua errada (critério copiado aceita a cauda; anotado como LIMITE no módulo).
- Tela: scratchpad d8a81e08…/prova-tv8/ver-tv-item8.cjs 9/9. Smoke 77/78 (schema-parity já vermelho). C# não mudou → sem build novo.
## Item 9 — em curso (retomada 1027-1112), NADA commitado
- Quadro cru: NENHUMA gravação tem RawHex (27/10 feita com .exe anterior ao 6d7815d7c; 49 sessões da nuvem = 0). Offsets do giro 74/76/78 (doc) NÃO conferidos → régua de conferência a escrever: giroZ somado × mudança do heading na 1ª gravação com rawHex (pendência p1fast-gps-ensaio-pacote-bruto-conferir).
- C# feito: RaceBoxUbxParser lê GiroX/Y/Z (/100 °/s); RaceBoxFix.GiroZ; Live.cs grava giroZ no .jsonl e manda ["giroZ"] no canal. Teste novo Decode_GiroNos74_76_78… em RaceBoxUbxParserTests. Backups: scratchpad d8a81e08…/item9-antes/. dotnet test na fila (tarefa bq261tcv9 → saída scratchpad d8a81e08…/dotnet-item9.txt).
- JS feito: NOVO web/command-box/cerebro/traseira-giro.js (giro × gLat÷v, sinal aprendido, excesso 30%+5°/s por 200 ms, km/h≥30, |gLat|≥0,2); ligado no cerebro-gps-tv (traseira por volta, traseiraMaxDps, s.traseira {provavel, aConferir, temGiro, sinalAprendido, total, volta, ultima}). gps-tv volta a verde após régua do item 7 aceitar chaves depois de gVert (triagem: régua).
- Falta: catraca do item 9 em node-smoke-gps-tv (sinal aprendido -1, curva estável=0, saída 0,4 s=1, controles: antes de aprender, 0,12 s, 20 km/h, sem giroZ, sentido oposto; volta certa com confirmação depois da chegada; regex Live.cs giroZ no canal e .jsonl; contrato giroZ §1 + casa §2); mutação; TV (marca + linha "traseira (provável · giro a conferir)" só com temGiro); cópia iOS (cerebro-gps-tv.js + traseira-giro.js); CASAS da trava; prova de tela; commit+push; msg notebook (build 605+); dizer ao Flávio que "frente" não se mede sem volante; painel do fim (setores 1/3 provisórios + km/h ×3,6 da 21/06).

## Ponto de parada 27/10 11h36 (RETOMAR 1027-1136)
Itens 6+7 (63447f667) e 8 (a64208fab) commitados com push; item 9 no meio (C# + traseira-giro.js ligados, sem catraca/TV/commit); dotnet test na fila → scratchpad d8a81e08…/dotnet-item9.txt.

## RETOMADA 1027-1136 (27/10, conversa nova após /clear)
Sigo do PRÓXIMO PASSO do passe: catraca do item 9 → mutação → TV → commit/push → msg notebook → fecho. dotnet test item 9 ainda na fila (7º) às 11h4x.
## Item 9 — JS/TV/catraca PRONTOS (retomada 1027-1136), falta só o dotnet test + commit
- Catraca node-smoke-gps-tv 90/90 (detector: sinal −1 aprendido, saída 0,4 s=1, controles antes de aprender/0,12 s/20% a 40 km/h 1,2 G/20 km/h/0,25 G <5 °/s/0,15 G/oposto/sem giro/vão; cérebro: volta certa atravessando a chegada, sem zero, sem giroZ; ligações Live.cs canal+.jsonl+BLE; contrato; TV). Mutação 20/20 (scratchpad 8f32af40…/mutar-item9.py; 3 vivas na 1ª rodada = controles cegos, corrigidos).
- TV: triângulo lilás #C4A1FF + linha "traseira (provável · giro a conferir)" só com temGiro. Prova de tela 10/10 (scratchpad 8f32af40…/prova-tv9/ver-tv-item9.cjs; 1ª rodada reprovou por régua: km/h da 21/06 >300 → 60% de ~5 °/s < mínimo 5 °/s).
- gps-fonte-unica reprovou pelo teto de 1200 caracteres da régua (dicionário cresceu); teto 1800 + controle "iphone" reprova. 85/86 catracas node com saída 0; schema-parity vermelha desde 5139bbd0a.
- Contrato §1 giroZ + §2 casa traseira-giro.js; CASAS em node-smoke-arquitetura-dado (36/36). Cópia iOS idêntica.
## Item 9 FEITO — commit 4d76abf8e (push), Domain.Tests 605/605 (DOTNET_ROLL_FORWARD=Major); msg notebook 8cd6e50ef (build 605/605, 1ª gravação confere giro)

## Ponto de parada 27/10 12h3x (RETOMAR 1027-1230b)
Itens 1–9 commitados com push (item 9 = 4d76abf8e); msg notebook 8cd6e50ef; painel p1fast-gps-setores-1228 aberto com escuta (A marcar linhas × B manter 1/3).
