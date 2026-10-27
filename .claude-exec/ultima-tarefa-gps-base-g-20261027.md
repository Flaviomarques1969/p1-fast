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
