# Levantamentos para o plano do app da TV Box (06/11/2026 ~22h, 3 agentes só leitura)
Resumo fiel dos 3 relatórios (os originais morreram com o /clear). Caminhos relativos à worktree tv-box-aovivo.

## A. Inventário da TV Box no NAVEGADOR
- Fonte viva = `_design-reference/mockup-command-box-vista-piloto.html` (9.492 linhas). Cópia publicada (p1box, `.claude-exec/p1box-ar-20261027/arquivos/` e `dist/p1box-tv/`)
  tem 8.560 linhas = ATRÁS (quadro de curvas, faixa, plano e replay de 28–30/10 provavelmente só na _design-reference).
- Telas: Vista Piloto (= TV; ?tv=1 GPS real; fora da TV atelier com demo FAKE_LAPS :4731) · Comparar Voltas (`arquivos/mockup-command-box-comparar-voltas.html`,
  ao vivo pela ponte :211/:267, freio/acel ESTIMADOS pela física do GPS, selo "provisório"; ?demo :225) · Menu (`menu-command-box.html`: "Visão do Piloto: Pronta",
  "Frenagem & Aceleração: Em construção") · Vista Engenheiro (toda fictícia, FAKE_LAPS :4580) · Engenharia Lambda/PAce/Motor-Saúde/Saúde-do-Carro (só desenho) ·
  replay-hoje.html (gravação fixa 21/06).
- Vista Piloto em modo TV — o que APARECE:
  1. Selo AO VIVO/ATRASADO/SEM SINAL/AGUARDANDO/SEM CONEXÃO — `cerebro/cerebro-tv-sinal.js` (idade pelo tWall, fix≥3). Funciona.
  2. Topo BAT GPS T4000 5G RT TEMP ALT HPa REC TIER (:3476-3510) — na TV só satélites do GPS são reais; o resto "—" (sem fonte).
  3. Vídeo ao vivo — `web/command-box/video-tv.js` (Daily, sala via /api/room, papel tv; "ao vivo" só com quadro ≤3 s). Funciona no navegador.
  4. Mapa com rastro — `cerebro-gps-tv.js`; cor por freio/acel/embalo quando há G com zero do box (zeroOk), senão por km/h; marcas: pancadas (gVert),
     troca provável (troca-marcha-g.js), traseira provável (traseira-giro.js, "a conferir"), entrada/saída/ápice (trechos-brasilia.js). Precisa RaceBox.
  5. Tempos sobre o mapa (mo-laps :3602): última, melhor do stint, Δ, volta em curso; melhor histórica "—" de propósito.
  6. Quadro de curvas (:8806-8895) — `cerebro-tv-blocos-gps.js` pacote `quadro`: topo volta/tempo/Δ vs melhor no ponto/km/h/última/melhor/referência;
     linha do plano; por curva MELHOR × ÚLTIMA × diferença em Entrada, Freada (m da entrada), Mínima, Saída, Tempo; barra de progresso da curva em curso;
     "Onde mais perdeu" + ideal pelos trechos. Funciona (Freada precisa zeroOk).
  7. Faixa da volta inteira — pacote `faixa`: velocidade por posição atual × melhor (dourado), freadas, Δ, cursor, escala 60–180. Funciona.
  8. Plano do stint — `web/cockpit/treino-stint.js` lerUltimoPlanoStint (Supabase a cada 60 s, ?carro=). Funciona.
- Calculado mas ESCONDIDO na TV: stint, Δ acumulado, curva da vez (passagem/frenagem/vmin), coach.
- Depende de sensor que não existe: shift light/marcha (marcha-real.js, rpm), combustível, pneus, carro, TEMP/BAT, preditivo.
- Replay: `cerebro/cerebro-replay.js` (tocar/pausar, ±5 s, 0,25–8×, volta ant/próx, loops curva/volta/A–B, vídeo casado pelo nome video-…-t<ms>.webm);
  `replay-tv.js` (barra no pé some em 5 s; controle Fire TV); sessões da nuvem (arquivo-sessoes.js, sessao_dumps); vídeo do notebook ou gravado na Daily
  (api/video/gravacoes.js). URL: ?replay-tv=<sessão>&video=&volta=&ajuste=&speed= — selo "REPLAY dd/mm · hhmm".
- URL: ?tv=1, ?canal= (padrão cockpit-bubi-live), ?carro=, ?replay-gps=, ?replay=, ?preview, ?reset=1. Quadro TV escalado 1280×720 (:9446).

## B. Decisões dele (memória /Users/imac/.claude/projects/-Users-imac-Projetos-P1-Fast/memory/ + docs)
- Papel: TV 32" do box para engenheiro/chefe/equipe; SÓ exibe (ARQ §5/§7; p1-fast-papeis-celular-vs-command-box-2026-06-16.md). 02/11: app nativo Apple TV
  ("não pode ser página web"), só ouve o canal; sem AirPlay/espelhamento. 06/11: nome «TV Box». Três superfícies: cockpit (notebook 10,5"), TV Box, celular.
- Várias visões, principal = Visão do Piloto; outras planejadas: Vista Engenheiro, Lambda, PAce, Motor, Saúde do Carro, Comparar Voltas
  (p1-fast-arquitetura-cockpit-vs-command-box.md); troca de visão mantém layout e muda blocos (project_command_box_decisoes_rodada3_2026-05-08.md).
- Regras: só visualização — nenhum Aplicar/Aprovar/Enviar (p1-fast-command-box-eh-so-visualizacao-ORIENTACAO-OBRIGATORIA.md); dado 100% real, bloco sem
  fonte coberto, "—" (p1-fast-command-box-producao-conceito-real-2026-06-16.md, p1-fast-tv-box-canal-e-modo-racebox-2026-10-27.md); selo honesto
  (auditoria 27/10: TV "mentia"); sensores acendem sozinhos (…deteccao-automatica-sensor-2026-06-13.md); fundo escuro + paisagem fixos, estilo «atelier»
  (champanhe/ouro, laranja ao vivo, ciano fantasma, números mono; NÃO é Padrão B) (project_command_box_decisao_2026-05-08.md, rodada2 2.3/2.4); "máximo
  de visualização gráfica elegante, bater o olho e saber" (rodada2 3.3); sem ícones/emoji; português "você".
- Layout 40/60 com 12 blocos (project_command_box_layout_2026-05-08.md): vídeo em cima/mapa embaixo à esquerda; HUD telemetria + HUD trecho; Coach; Stint;
  checklist; Δ acumulado sparkline; cabeçalho mensagens + Saúde dos Sinais (9). Vista Piloto v04 aprovada 15/05.
- Conteúdo: frenagem redesenho 15/06 (±8%, histerese 2, "faltam X m", 2-de-2); VMIN bloco dedicado (ref. melhor passagem por carro+pneu+trecho);
  trechos = onde se freia, ordem C01, C2, Junção, Bruxa, Reta Oposta, Placar, "S", Vitória (p1-fast-trechos-metodologia-ordem-da-volta-2026-10-27.md);
  barra do stint = plano (AQUECE/RESFRIA/BOX) (feedback_barra_stint_reflete_planejamento.md); Comparar Voltas premium 27/06; vídeo PiP 1–2 câmeras mudo;
  conceito 06/11 vídeo+telemetria na nuvem, assistir por dia→stint→volta→trecho, HOJE o vídeo NÃO sobe (p1fast-video-nao-sobe-para-nuvem-conceito-2026-11-06.md);
  só no papel: abas de Engenharia, fase térmica, alerta banner tela cheia + som, faixa OFFLINE.
- Painéis dele (~/.claude-decisoes/perguntar-historico.jsonl): 09/07 nova demanda "tela de Aprendizagem no Command Box (vídeo+mapa+acompanhamento,
  controlada pelo app)"; 27/10 ordem GPS item 5 "TV mapa+G+setores"; 30/10 replay: vídeo = gravar na nuvem a transmissão ao vivo (Daily), aceita
  qualidade menor; 31/10 7 ideias: 1 página da volta roda sozinha após cada saída, 2 consistência de freada por curva, 3 aviso de pneu caindo na TV do box,
  4 regulagem×tempo por curva, 5 G ideal por curva, 6 comparar pilotos, 7 pista nova sem trabalho manual; 05/11 fila 9 itens (8 = TV acompanhar);
  06/11 FT470 TV do box: E1 desempenho contra ele mesmo (motor e freio) → E2 saúde do motor → E3 mistura sonda×alvo → E4 motor×trecho (patinagem) →
  E5 troca real×ideal; 06/11 item 3: TV devolve ao notebook o atraso = "esperar, sobe junto com a tela nova da TV"; 06/11 item 6: conta própria por
  aparelho (inclui TV Box), sala de vídeo fica na conta FAM Racing.
- Arquitetura: 1 entrada/1 cérebro; na Apple TV só CanalAoVivo.swift conecta (trava node-smoke-arquitetura-dado); cérebro JS empacotado (provar-cerebro.mjs),
  nenhuma regra reescrita em Swift (ARQ §7). cockpit-bubi-live = produção, só escuta.
- Contradições abertas: (1) app herda o atelier? nenhum arquivo diz; (2) PLANO_FASE_1 :341/:435 e memórias ainda falam Fire TV/espelhamento;
  (3) FuelTech × T4000 em ARQ §2/§9; "nunca mudar mapa ao vivo"; (4) quem processa: nuvem (ARQ) × cérebro dentro da TV (hoje); (5) botões × controle
  remoto (navegar/replay ok, ação sobre o carro não); (6) Δ acumulado contra melhor de sempre ou da sessão; (7) vídeo no tvOS sem caminho;
  (8) coluna do mapa segurada (fila item 3 F4).

## C. Estado do app tvOS (ios/p1fast-tv) e obras abertas
- project.yml (xcodegen): tvOS 17, bundle com.flaviomarques.p1fast.tv, Personal Team K3MU9U9952, v0.1.0, supabase-swift 2.x; P1TV_CANAL=cockpit-bubi-dev-appletv.
- CanalAoVivo.swift = única porta (broadcast cockpit-bubi-*, evento gps, só ouve, religa 2–30 s), chave anon, sem login.
- Cerebro.swift + tools/entrada-cerebro.js → Resources/cerebro-tv.js (esbuild + sha256 da fonte) com cerebro-gps-tv, cerebro-tv-sinal, gps-fonte-unica,
  cerebro-pagina-volta, cerebro-freadas, pista-cb-polyline. P1TV: reiniciar, conexao, gps, quadro, freadas, pista, nuvem.
  quadro(): selo, fresco, carro, kmh, volta, ultima, melhor, deltaUltimaS, nVoltas, kmSessao, rastro[[x,y,kmh]] (SEM fase). NÃO usa cerebro-tv-blocos-gps.js.
- Telas: TelaTV.swift (cabeçalho+selo, mapa Canvas girado −106°/1,14, rastro por km/h, carro laranja, velocidade 180 pt, VOLTA/ÚLTIMA Δ/MELHOR ouro, rodapé);
  TelaFreadas.swift (lista de curvas focável, zoom, tabela por volta PISOU/×REF/FREANDO/PERDEU/PICO G/G MÉDIO/CURVA/×REF).
- Cores (enum Cor, TelaTV.swift:8): fundo #0A0E18, texto #F5F0E0, ouro #D4AF37, carro #FF7A1A. NA FOTO DELE (06/11 21h48) A TELA SAIU AZUL FORTE — conferir na TV.
- Controle remoto: só TabView «Ao vivo»|«Freadas» + foco nas curvas; sem replay.
- Catracas: tools/provar-cerebro.mjs 40/40 (04/11); package.json:18 smoke:tv-app; bancada macOS tira foto 1920×1080 (scratchpad, recriar).
- Limitações tvOS: sem WebKit; daily-client-ios só iOS (vídeo ao vivo sem caminho); assinatura grátis = perfil 7 dias (paga = passo dele, decidido 06/11
  painel 0353 3-C); AVPlayer não toca .webm (leitura, não testado), tocaria MP4.
- Pendências: etapa 2 (tela completa) e 3 (vídeo) não começaram; cor do rastro nova no ramo claude/acelerar-rolar-20261106 (faseDe(gLong,dvKmhS),
  EMBALO_KMH_S, JANELA_FASE_MS) — app pinta só por km/h, precisa fase no rastro + cores; replay/vídeo só no navegador (obra-replay-tv-20261030, parada
  esperando chave Daily); item 6 nuvem segura vai fechar o anon → app precisa de conta própria antes do passo (b); fila em
  `/Users/imac/Projetos/P1 Fast/.claude-exec/gestao-arquitetura-20261105/fila.json` + PLANO.md (itens 3, 4 PRONTO-ESPERANDO-FRASE; 6 ABERTO; 8 AGUARDANDO).
