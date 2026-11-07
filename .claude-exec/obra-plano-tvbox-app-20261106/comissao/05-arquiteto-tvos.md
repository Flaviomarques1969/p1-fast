# 05 — ARQUITETO tvOS / DESEMPENHO · comissão do app da TV Box · 06/11/2026

Olhar: fazer tudo rodar liso, a 60 quadros por segundo, numa Apple TV, horas a fio, sem furar "1 entrada, 1 cérebro".
Só leitura. Caminhos relativos à worktree `/Users/imac/Projetos/p1fast-worktrees/tv-box-aovivo`. Números medidos aqui
levam a origem colada; o que é conta minha ou suposição leva a palavra "estimativa".
**O centro deste relatório é a Parte A (arquitetura), depois das visões.** As seções 1 a 7 do briefing estão todas aqui.

Resumo do arquiteto, em 5 linhas:
1. Hoje o app faz tudo na linha que desenha a tela; a conta das freadas é refeita do zero a cada volta e já custa de
   0,4 s a 8,4 s no Mac conforme o modo (tabela A1). Na Apple TV isso vira tela congelada a cada volta. É o problema nº 1.
2. Proposta: três raias separadas (rede, cérebro, tela); o mesmo cérebro JS em duas instâncias (uma leve para o ao vivo,
   uma pesada para estudo/freadas); a tela só lê o pacote pronto e desenha a 60 q/s.
3. 60 q/s sem inventar dado: a tela mostra o carro ~0,3 s atrás e anda ENTRE dois pontos reais do GPS (25 por segundo);
   nunca projeta para frente do último ponto real.
4. Replay: as mesmas peças do navegador entram no pacote do cérebro; a rede fica numa porta Swift só; o pulo para trás
   hoje reconstrói a sessão inteira (6,4 s sem JIT no Mac para 14 min) e precisa de um "estudo pré-montado por volta".
5. Vídeo: não existe SDK da Daily nem WebKit no tvOS. Replay em MP4 pelo AVPlayer é viável já; ao vivo exige escolher
   entre 12–20 s de atraso (HLS da Daily) ou trocar o transporte de vídeo para WebRTC com biblioteca que compila para tvOS.

---

## 1. Leitura do meu olhar

Para quem está no box, a TV só vale se for confiável e fluida: o carro andando liso no mapa, o número que muda no
instante certo, o selo que não mente. Uma tela que trava 5 segundos quando o carro fecha a volta perde a confiança da
equipe exatamente no momento em que ela olha (a volta acabou de fechar). Num estudo, o que decide é pular para a curva
certa, repetir o trecho e ver o vídeo casado sem esperar. Meu trabalho é garantir que nenhuma visão bonita custe
travada, atraso escondido ou memória que cresce até o app cair no meio do dia (o maior dia gravado somou 5,96 h,
`/Users/imac/Projetos/P1 Fast/.claude-exec/gestao-arquitetura-20261105/PLANO.md:2495`).

## 2. Temas da corrida (pelo olhar de desempenho), em ordem

1. **Onde está o carro agora** — "ele está andando, onde, e rápido?" (o movimento liso é a prova de vida da TV).
2. **Esta volta contra a melhor** — "está ganhando ou perdendo, e quanto, neste ponto da pista?"
3. **Curva a curva** — "onde freou, quanto perdeu, em que curva está o tempo?"
4. **A volta inteira** — "em que trechos da volta a velocidade fica abaixo da melhor?"
5. **Confiança no sinal** — "o que estou vendo é de agora? quanto atrasado?" (selo honesto; atraso medido).
6. **Estudo** — "mostre a volta 7 na Bruxa, de novo, com o vídeo" (replay dia → stint → volta → trecho).

## 3. Visões propostas (4 — poucas, viáveis e lisas)

Regra comum às quatro: o fundo, a pista e as molduras não mudam ao trocar de visão (só os blocos trocam), para a troca
custar pouco e não "piscar". Selo do sinal no topo de todas (`web/command-box/cerebro/cerebro-tv-sinal.js:77-103`).

### V1 — PISTA (visão principal do ao vivo)
- Para quem: todos no box. Pergunta em 2 s, a 3 m: "onde está o carro e esta volta está à frente ou atrás da melhor?"
- O que se move: o carro (laranja) anda a 60 q/s pelo mapa; o rastro da volta cresce atrás dele com a cor da fase
  (freia / embala / acelera); um **fantasma ciano** = a melhor volta válida no mesmo tempo de volta; o cronômetro da
  volta corre; o Δ muda de cor quando vira.
- Desenho: mapa grande (2/3 da tela). À direita, grande: Δ agora contra a melhor no mesmo ponto (o maior número da
  tela) e km/h; médio: tempo da volta em curso; pequeno: última, melhor, nº da volta, km da sessão.
- Dados e fonte:
  - posição e km/h do carro: snapshot `agora` de `web/command-box/cerebro/cerebro-gps-tv.js:508`, recortado em
    `ios/p1fast-tv/tools/entrada-cerebro.js:63-64`.
  - rastro com fase: `cerebro-gps-tv.js:421-426` (fase por `faseDe`, `:96-99`, só com zero do box). A porta do app hoje
    DESCARTA a fase (`entrada-cerebro.js:71` manda só x, y, km/h) — muda a porta, não a conta. A cor nova do ramo
    `claude/acelerar-rolar-20261106` (LEVANTAMENTOS.md seção C) entra quando aquele ramo juntar.
  - Δ agora contra a melhor no ponto: `web/command-box/cerebro/cerebro-tv-blocos-gps.js:367-370`, `:379` (`deltaAgoraS`) e
    `:471`. O pacote do app ainda NÃO inclui este módulo (`entrada-cerebro.js:15-21` não o importa) — entra na porta.
  - última, melhor, Δ da última: `cerebro-gps-tv.js:513-517`.
  - tempo da volta em curso: `cerebro-gps-tv.js:480` (`decorridoS` no instante do último ponto, salta 5×/s). Para o
    cronômetro correr liso o cérebro precisa expor o início da volta (`inicioVoltaT`, interno) — FONTE PARCIAL.
  - fantasma: FONTE NÃO EXISTE — precisa de função no cérebro "posição da melhor volta válida no mesmo tempo
    decorrido", a partir do perfil que o cérebro já guarda (`cerebro-gps-tv.js:376`, `:277`). Dado real gravado, não inventado.
  - sensores que acendem sozinhos: precisa de um bloco "sinais presentes" no pacote (G, giro, motor…). Hoje existem
    pedaços (`temG` nas freadas, `entrada-cerebro.js:81`; `temGiro` em `cerebro-gps-tv.js:547`) — FONTE PARCIAL.
- Ao vivo × replay: mesma visão. No replay o relógio é o do replay e o selo diz "REPLAY dd/mm · hh:mm".
- Troca automática: é a visão de repouso; volta para ela sozinha quando o carro sai do box (ver abaixo).
- Custo na Apple TV: baixo, se a pista for desenhada uma vez e só o carro for redesenhado a cada quadro (Parte A5).

### V2 — CURVA A CURVA
- Para quem: engenheiro e piloto (estudo). Pergunta: "em que curva está o tempo, e a freada mudou?"
- O que se move: a curva em curso acende sozinha e uma barra de progresso enche enquanto o carro passa; a passagem
  AO VIVO (entrada e mínima até agora) aparece na linha da curva; quando o carro sai, a linha ÚLTIMA desliza para o
  lugar; no zoom da curva, os pontos onde pisou/soltou de cada volta.
- Desenho: lista vertical das curvas na ordem da volta (grande: nome e Δ da curva; pequeno: entrada, freada, mínima,
  saída); à direita, zoom da curva escolhida com os pontos de freada por volta (o desenho de `TelaFreadas.swift:221-295`).
- Dados e fonte: quadro de curvas `cerebro-tv-blocos-gps.js:391-477` (progresso `:429-432`); passagem ao vivo
  `cerebro-gps-tv.js:484-486`; freadas por curva × volta `cerebro-freadas.js` via `entrada-cerebro.js:99-107`.
- Ao vivo × replay: igual nos dois. No replay, a curva escolhida pelo controle vira atalho para "repetir esta curva".
- Troca automática: não troca de visão sozinha; dentro dela, a curva em curso se destaca sozinha.
- Custo na Apple TV: ALTO HOJE — a conta das freadas refaz a sessão inteira a cada volta (tabela A1). Só entra na
  tela depois de a conta ficar incremental e sair da linha da tela (Parte A6).

### V3 — VOLTA INTEIRA
- Para quem: engenheiro. Pergunta: "em que trechos da volta a velocidade fica abaixo da melhor?"
- O que se move: um cursor anda pela faixa no ritmo do carro (a 60 q/s, entre pontos reais); a linha da volta em curso
  cresce sobre a linha dourada da melhor; o Δ por posição se pinta conforme o carro avança.
- Desenho: faixa larga, na largura da tela (velocidade × posição na volta), curvas marcadas embaixo; Δ por posição
  numa tira fina abaixo; à esquerda, grande, o Δ agora.
- Dados e fonte: `faixa` de `cerebro-tv-blocos-gps.js:356-381` (200 casas, `:48`; melhor × atual, freadas, Δ, cursor).
- Ao vivo × replay: igual. No replay, a faixa da volta escolhida inteira e o cursor no instante do replay.
- Troca automática: nenhuma. Custo: baixíssimo (200 casas por linha; medido em A1: pacote de blocos 0,15–1,19 ms no Mac).

### V4 — ESTUDO (o modo replay com vídeo)
- Para quem: piloto, engenheiro, chefe, depois da sessão. Pergunta: "o que aconteceu nesta curva nesta volta?"
- O que se move: tudo de V1–V3, tocado pelo relógio do replay (0,25× a 8×, `cerebro-replay.js:24`), com o vídeo
  gravado num quadro lateral e a linha do tempo com as voltas e os trechos marcados.
- Desenho: o vídeo e o mapa lado a lado (vídeo à esquerda quando existe; sem vídeo, o mapa ocupa a tela); barra do
  tempo no pé, que some em 5 s (`web/command-box/replay-tv.js:21`).
- Dados e fonte: `web/command-box/cerebro/cerebro-replay.js` (estado `:171-183`, pulos `:212-226`, loops `:234-252`,
  vídeo como relógio-mestre `:19-21`, `:189-196`); arquivo `web/cockpit/arquivo-sessoes.js:30-66`; km/h corrigido
  `cerebro-pagina-volta.js:45`, `:78` (usados em `replay-tv.js:29-41`).
- Ao vivo × replay: é o modo replay; ver seção 4.
- Troca automática: nunca puxa a pessoa para fora do estudo; se o carro entrar na pista, aparece um aviso pequeno.

## 4. Os dois modos

- **Como a TV sabe.** O app abre sempre em AO VIVO. Replay só existe quando alguém escolhe pelo controle. O ao vivo
  NUNCA para: a instância "vivo" do cérebro continua ouvindo o canal enquanto o estudo roda na outra (Parte A2). Assim,
  ao voltar para o AO VIVO, voltas e tempos estão em dia, e durante o estudo um aviso discreto diz "carro na pista AO VIVO
  — Menu volta" quando o selo do vivo fica verde.
- **Como se entra.** Botão Menu/voltar abre "Estudo": dia → stint (lista de `listarSessoes`, `arquivo-sessoes.js:30-42`,
  com início, fim e nº de pontos; quando o item 6 criar o tipo da gravação, só "pista" por padrão — PLANO.md:2563) →
  volta (do índice, `cerebro-replay.js:61-76`) → toca. Controle do Siri Remote: Play/Pause = tocar/pausar; clique
  esquerda/direita = −10/+10 s (o mesmo `PULO_REMOTO_MS`, `replay-tv.js:20`); cima/baixo = velocidade; deslizar no
  trackpad = andar na linha do tempo; segurar o clique central = menu de repetir (curva / volta / A–B). Menu na raiz do
  estudo volta ao AO VIVO (Menu na raiz do app, pela regra da Apple, volta à tela inicial da Apple TV).
- **O que muda na tela.** O selo troca para "REPLAY dd/mm · hh:mm" (nunca verde, nunca "AO VIVO"); a barra do tempo
  aparece; aparece a velocidade (2×) e o repetir ligado; "reconstruindo 40%" honesto quando um pulo exige refazer conta
  (`cerebro-replay.js:176-177`).

---

## PARTE A — ARQUITETURA PARA RODAR LISO (o centro deste olhar)

### A1. O que a medição mostrou hoje

Medido em 06/11 ~22h30 no iMac (Apple M2 Pro, `sysctl machdep.cpu.brand_string`), Node v26, com a gravação REAL de
31/10 (`web/command-box/fixtures/volta-sozinha-2026-10-31/sessao-2026-10-31T14-19-34-408.json.gz`: 21.026 pontos de GPS,
14 min, 4 voltas) entrando pelo MESMO pacote do app (`ios/p1fast-tv/Resources/cerebro-tv.js`, 105 KB), no formato do
canal (lotes de 5, como `provar-cerebro.mjs:251-260`). "Sem JIT" = Node com `--jitless` (o acelerador do JavaScript
desligado), que APROXIMA o JavaScriptCore dentro de um app, onde a Apple não deixa o acelerador ligar (fontes web no fim).
Scripts na pasta temporária desta sessão (somem com ela; o método está em cada linha para refazer):
`/private/tmp/claude-501/-Users-imac-Projetos-p1fast-worktrees-tv-box-aovivo/7d55a478-15ed-493d-a07e-6b42881776d3/scratchpad/bench/`.

| O que | Mac, com JIT | Mac, sem JIT | Origem |
|---|---|---|---|
| `P1TV.gps()` por mensagem (5 pontos) | mediana 0,24 ms · p99 0,41 | mediana 2,03 · p99 4,39 · pior 80 ms | `bench-cerebro.mjs <raiz> 1` |
| `P1TV.quadro()` (o que a tela pede 10×/s) | 0,05 · p99 0,16 ms; texto de 10–20 KB | 0,11 · p99 0,29 ms | idem |
| `P1TV.freadas()` ao fechar a volta 1, 2, 3, 4 | 388 · 561 · 872 · 946 ms | 3.335 · 5.219 · 6.842 · 8.395 ms | idem |
| `freadas()` voltas 1→19 (a gravação repetida 4×, 56 min, SINTÉTICA, só para ver o crescimento) | 390 → 3.974 ms (≈ +190 ms por volta) | não medido | `bench-cerebro.mjs <raiz> 4` |
| Memória JS que fica (depois da limpeza) | +12,7 MB em 14 min · +50,9 MB em 56 min | — | `bench-cerebro-gc.mjs` com `--expose-gc` |
| Pacote de blocos (quadro de curvas + faixa), 2.102 pedidos | 0,15 · p99 1,11 ms; 11–12 KB | 1,19 · p99 4,13 ms | `bench-blocos.mjs` |
| Replay: índice da sessão (uma passada) | 272 ms | 8.062 ms | `bench-replay.mjs` |
| Replay: voltar para o início da última volta (refaz do zero) | 199 ms | 6.410 ms | idem |
| Tamanho da sessão no arquivo da nuvem | 4,76 MB de texto para 14 min (44 partes) | — | `node -e` sobre o mesmo arquivo |

Leitura para gestor:
- O que a tela pede 10 vezes por segundo é barato. O que trava é a conta das freadas: refeita sobre TODOS os pontos da
  sessão a cada volta (`entrada-cerebro.js:99-107`, com `aceitosGps` crescendo sem fim, `:43`, `:121`), na linha que
  desenha a tela (`ios/p1fast-tv/Sources/Cerebro.swift:6`, `:96`; chamada em `ModeloTV.swift:56-57`). Consequência
  provável na TV de hoje: a tela congela alguns segundos a cada volta fechada, cada vez mais (NÃO MEDIDO no aparelho).
- A memória do cérebro cresce ~0,9 MB por minuto (a partir da linha acima: 50,9 MB em 56 min) → num dia de 6 h,
  ~320 MB só no JavaScript (estimativa, medida no motor do Node; o da Apple TV difere).
- A Apple TV do box é a `AppleTV6,2` com tvOS 26.6.1 (memória `reference_p1fast_appletv_freadas_e_bancada_mac.md:21-22`),
  que pelo nome do modelo é a Apple TV 4K de 1ª geração (2017, chip A10X) — conhecimento geral, a conferir em Ajustes.
  É mais lenta que o M2 Pro e roda o JavaScript sem acelerador. **Nada da tabela foi medido na Apple TV**: estimativa,
  freadas de dezenas de segundos no fim de um dia longo se nada mudar.

### A2. Três raias separadas (rede, cérebro, tela)

```
REDE (porta Swift, fila própria)     CÉREBRO (linha própria, JavaScriptCore)          TELA (linha principal, 60 q/s)
CanalAoVivo   ── texto cru ────────► instância VIVO: gps() → pacote pronto ──────────► lê o último pacote (sem esperar)
ArquivoNuvem  ── partes da sessão ─► instância ESTUDO: freadas, índice, replay        anda o carro entre 2 pontos reais
ContaAparelho (entrada, renovação)   (pesada, prioridade baixa; nunca segura a tela)   desenha em camadas (A5)
VideoNuvem (AVPlayer) ─────────── tempo do vídeo (replay: o vídeo manda) ────────────► quadro do vídeo na tela
```

- Hoje tudo isso roda na linha principal: o canal entrega cada mensagem nela (`CanalAoVivo.swift:68`), o cérebro mora
  nela (`Cerebro.swift:96`), o relógio de 0,1 s também (`ModeloTV.swift:43-45`). Qualquer conta lenta vira quadro perdido.
- **Raia do cérebro.** Duas instâncias do MESMO pacote `cerebro-tv.js`, cada uma na sua máquina virtual do
  JavaScriptCore (duas máquinas podem rodar ao mesmo tempo em linhas diferentes; um contexto só não pode): VIVO (leve:
  ponto entra, pacote sai) e ESTUDO (pesada: freadas, índice do replay, replay). A porta entrega o mesmo texto cru às
  duas. "1 cérebro" é o CÓDIGO (um pacote, uma casa por conta), não o número de cópias rodando — vale registrar isso no
  `docs/CONTRATO_DADOS.md`.
- **Raia da tela.** Lê, sem trava longa, o último pacote pronto (estrutura Swift imutável trocada de uma vez) e desenha.
  Nada de conta nela além das três da lista A4.
- **Estado na tela por ritmo.** Hoje `mensagens += 1` (`ModeloTV.swift:38`) e o quadro a 10 Hz publicam no mesmo objeto
  que o corpo do app lê (`P1FastTVApp.swift:16` lê `modelo.freadas`): pelo modelo do SwiftUI, cada mensagem refaz a
  árvore inteira, inclusive a aba Freadas escondida. Proposta: rastreamento por propriedade (`@Observable`, disponível
  porque o alvo é tvOS 17, `project.yml:17`) e três ritmos — 60 q/s (carro, cursor), ritmo do dado (números), raro
  (voltas, freadas).

### A3. O pacote pronto (contrato Swift ↔ cérebro)

- Hoje `quadro()` devolve o rastro inteiro da volta a cada chamada (10–20 KB de texto, 10×/s, decodificado na linha da
  tela — A1). Proposta: **pacote com versão por bloco** — cada bloco (selo, tempos, rastro, quadro de curvas, faixa,
  freadas) leva um número de versão; o Swift só decodifica o bloco que mudou; o rastro vem só com os pontos NOVOS desde
  o último pedido (mais um aviso "volta nova, recomece").
- O pacote passa a trazer: últimos ~2 s de pontos já em coordenada da pista (x, y, km/h, fase, tempo), a diferença de
  relógio TV × carro (já calculada dentro de `cerebro-tv-sinal.js:48-51`, mas não exportada), o início da volta em curso,
  os blocos de `cerebro-tv-blocos-gps.js` (`:384`) e "sinais presentes". A porta (`entrada-cerebro.js`) só RECORTA;
  cada conta continua na sua casa (`docs/CONTRATO_DADOS.md:59-88`).
- Opcional, só se a medição pedir: entregar o rastro como lista de números crus (vetor do JavaScript lido direto pelo
  Swift), sem texto no meio.

### A4. 25 pontos por segundo → 60 quadros por segundo, sem inventar dado

- O carro manda 1 mensagem a cada ~200 ms com 5 pontos de 40 ms cada (`docs/CONTRATO_DADOS.md:52`). Se a tela mostrar
  o ponto mais novo, o carro anda aos pulos 5 vezes por segundo.
- **Relógio de exibição.** A tela desenha o instante `agora da TV − diferença de relógio − atraso de exibição`. A
  diferença de relógio é a que o selo já usa (menor "chegada − carimbo" dos últimos 10 min, `cerebro-tv-sinal.js:13-16`).
  Atraso de exibição proposto: 300 ms (o intervalo do lote, 200 ms, mais folga), ajustável pela oscilação de chegada que
  o próprio cérebro medir.
- **Interpolar, nunca extrapolar.** Nesse instante, o carro fica no segmento ENTRE os dois pontos reais que o cercam
  (40 ms um do outro; ~2 m a 180 km/h — conta minha: 50 m/s × 0,04 s). Se o instante passar do último ponto real, o
  carro PARA nele (nunca projeta para frente); com 3 s sem nada, o selo já muda sozinho (`cerebro-tv-sinal.js:23`, `:89-102`).
- **Números não se interpolam.** km/h e Δ mostram o valor do ponto real anterior ao instante exibido. O cronômetro da
  volta corre pelo relógio de exibição a partir do início real da volta, travado no último ponto real.
- **As únicas 3 operações do Swift sobre dado** (lista fechada, a registrar no contrato): (1) interpolar posição entre 2
  pontos reais; (2) subtrair relógio para o cronômetro correr; (3) girar/escalar a coordenada da pista para a tela (o
  giro já vem do pacote, `Cerebro.swift:39-50`). Qualquer outra conta no Swift é violação.
- Preço: o box vê ~0,3 s depois da chegada. Alternativa "sem atraso" = carro aos pulos de 200 ms. Decisão técnica minha:
  atraso de exibição, medido e mostrado na tela de teste.
- Proibido o que a TV do navegador fazia na demo: interpolação com "tremida" somada (`_design-reference/mockup-command-box-vista-piloto.html:5272-5283`, `jit`).

### A5. Desenho: Canvas em camadas antes de Metal

- Hoje o `Canvas` refaz a pista inteira e o rastro inteiro a cada atualização (`TelaTV.swift:163-213`), e pinta só por
  km/h (`:195-201`).
- **Camada base** (pista, linhas de curva, nomes): montada uma vez por tamanho de tela, guardada.
- **Camada do rastro**: em pedaços fechados (por ex. 64 pontos) guardados prontos; só o pedaço aberto é refeito. Um
  rastro de volta tem ~1.370 pontos (5.476 m ÷ 4 m por ponto — conta minha a partir de `PASSO_RASTRO_M`,
  `cerebro-gps-tv.js:68`, e da extensão em `provar-cerebro.mjs:155`; teto 6.000, `cerebro-gps-tv.js:87`).
- **Camada viva**: carro, fantasma e halo, redesenhados a cada quadro (`TimelineView` de animação, 60 q/s).
- **Faixa de velocidade**: 200 casas por linha (`cerebro-tv-blocos-gps.js:48`) — nada que peça Metal.
- **Metal só com prova.** Se, no aparelho, 1% dos quadros passar de 16,7 ms com as camadas acima, só o MAPA vai para
  Metal; texto continua em SwiftUI. Antes disso, Metal é custo sem ganho.
- Resolução: a TV de 32" do box NÃO ENCONTREI em nenhum arquivo (marca, se é HD ou 4K). Se a Apple TV estiver
  mandando 4K, ela desenha 4 vezes mais pixels — conferir em Ajustes > Vídeo e Áudio > Formato.
- "Fundo saiu azul forte na foto" (LEVANTAMENTOS.md seção C): tirar uma foto da tela pelo Xcode (Dispositivos) e ler a
  cor do fundo: se for #0A0E18 (`TelaTV.swift:9`), é o modo de imagem da TV; se não, é o app (por exemplo o fundo da
  barra de abas do tvOS). Separa "régua" de "sistema" antes de mexer.

### A6. Sessão longa: memória e contas que crescem

- **Freadas incrementais, no cérebro.** A volta que fechou é medida uma vez e somada; só os agregados (volta de
  referência, Δ contra ela, variação do ponto de freada) se refazem — conta pequena. É mudança na casa
  `cerebro-freadas.js` / porta, nunca no Swift. Mesmo princípio que os blocos já usam ("cada volta fechada é medida UMA
  vez", `cerebro-tv-blocos-gps.js:35`). Roda na instância ESTUDO.
- **Nada guardado sem teto.** `aceitosGps` (`entrada-cerebro.js:43`) cresce para sempre; `guardarVoltas` guarda perfil
  e rastro de cada volta (`cerebro-gps-tv.js:277`, teto por volta `:88`). Proposta: a instância VIVO guarda só o que a
  tela precisa (volta atual, última, melhor); o histórico completo fica na ESTUDO, com teto conhecido.
- **Sessão nova.** O app nunca chama `reiniciar()` (`ModeloTV.swift` não chama; só a catraca chama) e a TV fica ligada
  (`P1FastTVApp.swift:20`): um app aberto de manhã soma o dia inteiro e o dia seguinte. Precisa de regra NO CÉREBRO de
  "sessão nova" (ex.: muito tempo sem dado, troca de dia) — FONTE NÃO EXISTE (o estado de parada é interno,
  `cerebro-gps-tv.js:217`, e o pacote não diz "parado no box").

### A7. Religação e vida longa

- Já existe: religa sozinho de 2 s até 30 s (`CanalAoVivo.swift:101-112`). Falta: ouvir a troca de rede do aparelho e
  religar na hora (a lição de 27/10, "cockpit morria ao trocar de rede", índice da memória do projeto), em vez de esperar
  o próximo intervalo.
- Apple TV dormindo ou app em segundo plano: desligar o canal ao sair e religar ao voltar; o cérebro marca o buraco
  honestamente ("TV fora de 14:03 a 14:20").
- **TV que reinicia no meio do stint perde as voltas anteriores:** o canal ao vivo só leva os últimos ~10 s
  (`docs/CONTRATO_DADOS.md:52`) e a gravação completa só sobe no FIM da sessão (`docs/CONTRATO_DADOS.md:147`). Decisão
  dele (risco 4).
- Com conta própria (A10): a sessão de entrada vence e é renovada (o padrão do Supabase é 1 h — conhecimento geral, a
  conferir); a renovação tem de chegar ao canal também, senão o canal cai na 1ª hora. Prova obrigatória: 6 h seguidas.

### A8. Replay: carregar da nuvem mantendo as contas no cérebro

- **Mesmas peças do navegador, empacotadas.** `cerebro-replay.js` é puro (sem tela, sem rede, sem relógio próprio,
  `cerebro-replay.js:6-8`; sem `performance` ele usa `Date.now`, `:92`), assim como `pontosDaGravacao` e `conferirKmh`
  (`cerebro-pagina-volta.js:45`, `:78`). Entram no `cerebro-tv.js` pela porta, como as freadas entraram.
- **Rede numa porta só.** A leitura do arquivo já é "porta única" (`docs/CONTRATO_DADOS.md:149`) e aceita receber o
  `fetch` de fora (`arquivo-sessoes.js:31`, `:51`). O Swift entrega um `fetch` mínimo, feito na porta de rede; a regra
  de quais partes pedir, em que ordem, e "sessão incompleta = erro" (`arquivo-sessoes.js:58-65`) continua na fonte JS
  única. O texto baixado vai direto para o `JSON.parse` do JavaScript (rápido mesmo sem acelerador), sem passar por
  decodificação Swift.
- **Tamanho.** 4,76 MB de texto para 14 min (A1) → ~20 MB por hora (conta minha). Carregar por STINT, não o dia.
- **O problema do pulo para trás.** O cérebro não anda para trás: voltar = refazer desde o começo
  (`cerebro-replay.js:15-16`). Medido: 6,4 s sem JIT no Mac para 14 min (A1); para 1 h, ~4× (estimativa); na Apple TV,
  mais lento ainda. O "repetir curva/volta" já é bom (cérebro reserva montado no ponto A, `cerebro-replay.js:17-18`); o
  pulo livre para trás não.
- **Proposta em 3 tempos:** (1) agora: usar `cerebro-replay.js` como está, na instância ESTUDO, com "reconstruindo X%"
  honesto (`:176-177`); pulos para frente já são baratos (`:135`). (2) depois: **estudo pré-montado por volta**, no
  cérebro (casa `cerebro-replay.js`): a passada do índice guarda, por volta, o pacote fechado e o que a tela precisa, de
  modo que qualquer pulo custe no máximo refazer uma volta — meta < 300 ms. (3) quando a nuvem processar
  (`docs/CONTRATO_DADOS.md:90-92`), esse pré-montado sai da nuvem junto com a gravação — há precedente: a função da
  nuvem `volta-sozinha` com o cérebro empacotado existe em outros ramos (`git log --all -- supabase/functions/volta-sozinha/cerebro.bundle.mjs`
  lista commits como 2952dd246), NÃO nesta worktree.
- **Dúvida de produto (para a síntese, não para o dono agora):** no estudo, "melhor volta" é a melhor ATÉ aquele
  instante (fiel ao que se via) ou a melhor da sessão inteira (melhor para estudar)? Hoje o replay mostra a primeira,
  porque alimenta o cérebro na ordem.

### A9. Vídeo: caminhos reais, custo e risco

Fatos: tvOS não tem WebKit nem o SDK da Daily (LEVANTAMENTOS.md seção C); o notebook grava .webm VP9/VP8
(`web/teste-aparelhos/gravador-video.js:18`), 1280×720 a 24 q/s (`:97`), ~1,1 GB/h (PLANO.md:2496); a sala da Daily
grava na nuvem quando o Piloto entra (`api/video/room.js:113`, `:148`) e a lista sai por `api/video/gravacoes.js`
(link vale 12 h, `:20`); o replay já sabe casar a gravação da nuvem (`cerebro-replay.js:44-53`). Bloqueio conhecido:
gravação da Daily é de plano pago e ninguém sabe o login da conta fam-racing; a chave da Daily não está em nenhum .env
local (PLANO.md:2530, :2548). Não encontrei em qual site do ar o `/api/video/gravacoes` está publicado (PLANO.md:415
diz que a raiz não tem site ligado neste Mac) — NÃO VERIFICADO.

| Caminho | Atraso | Custo (preço lido; conta minha por hora) | Risco / obra |
|---|---|---|---|
| **Ao vivo A** — Daily gera HLS → AVPlayer | 12–20 s (doc da Daily) | US$ 0,03/min codificado → ~US$ 1,80/h + bucket S3 próprio (a Daily só entrega HLS em S3) | login/chave da Daily; conta S3; vídeo 15 s atrás do dado → selo "CÂMERA · 15 s ATRÁS" |
| **Ao vivo B** — Daily envia RTMP → serviço HLS (ex.: Cloudflare Stream) → AVPlayer | segundos (não achei número na página lida; medir) | RTMP US$ 0,015/min + entrega US$ 1 por 1.000 min | dois fornecedores; mesmo bloqueio da Daily |
| **Ao vivo C** — WebRTC: notebook publica por WHIP (Cloudflare Stream), Apple TV toca por WHEP com a biblioteca WebRTC que compila para tvOS (a do LiveKit) | abaixo de 1 s (doc Cloudflare) | US$ 1 por 1.000 min entregues | troca o transporte de vídeo (a decisão 0725 P3 manteve a sala na FAM Racing); código nosso no tvOS; WebRTC da Cloudflare não grava → replay por outro caminho |
| **Replay 1** — gravação da Daily (decisão dele 30/10) → MP4 H.264 → AVPlayer pelo link | — | US$ 0,01349/min (PLANO.md:2497-2498) → ~US$ 0,81/h | plano pago + login + chave; relógio da Daily ≠ relógio do GPS (`gravacoes.js:14-15`) → ajuste de sincronia (`cerebro-replay.js:254`); qualidade = a da transmissão |
| **Replay 2** — o notebook grava em MP4/H.264 (ou converte o .webm depois) e sobe para o armazenamento da nuvem → AVPlayer | — | armazenamento Supabase: 100 GB incluídos, +US$ 0,0213/GB/mês; saída 250 GB incluídos (PLANO.md:2497) | AVPlayer não toca WebM (a conferir no aparelho); gravar MP4 no Chrome do notebook depende da versão (a conferir); subir ~1,1 GB/h depois da sessão; o casamento por nome hoje só aceita `.webm` (`cerebro-replay.js:33`) → mudança no cérebro |

- Relógio-mestre no replay: o AVPlayer informa o instante do vídeo a cada quadro; vai para `passo(dt, {videoT})`
  (`cerebro-replay.js:189-196`) — o dado espera o vídeo, nunca o contrário.
- Velocidades: acima de 2× o vídeo progressivo pode não acompanhar (a medir no aparelho). Proposta: acima do limite
  medido, o vídeo pausa com aviso e o dado segue sozinho — senão o dado ficaria preso esperando o vídeo.
- Recomendação técnica: Replay primeiro (resolve o estudo, AVPlayer toca MP4 sem obra de vídeo no tvOS); ao vivo
  depois, pelo caminho que ele escolher (risco 1). Vídeo ao vivo atrasado nunca puxa o dado para trás: cada um com o seu selo.

### A10. Conta própria do aparelho (a nuvem segura vai fechar o anon)

- Hoje: chave pública (anon) tirada do pacote (`entrada-cerebro.js:129-130`, `Cerebro.swift:79-83`), canal público
  (`CanalAoVivo.swift:38`, `:58`), sem entrada.
- O item 6 vai fechar o canal (privado) e as tabelas de dado só para membro (PLANO.md:2564-2567), em 2 passos: (a)
  aparelhos entrando com conta, nuvem aceitando os dois jeitos; (b) fechar (PLANO.md:2479). Depois de (b), a TV de hoje
  para de receber o canal E perde a leitura do arquivo do replay. Regra do ar: o que hoje é aberto é "para anon" — aparelho
  com conta perde o acesso se não ganhar regra própria (memória `p1fast-regras-nuvem-ar-diferem-migrations-2026-11-06.md:14`, `:18`).
- Decisão já registrada: conta própria por aparelho, posta uma vez na instalação, guardada no aparelho, nunca no código
  (memória `p1fast-tv-box-app-apple-tv-2026-11-06.md:19-20`). Proposta: o mesmo molde da conta do iPhone (configuração de
  compilação fora do git → app; memória `p1fast-github-publico-senha-no-app-2026-11-06.md`, decisões 12h39), passando
  para o Keychain do tvOS na 1ª abertura. Criar a conta na nuvem é escrita em produção → pacote com a frase dele.
- A entrada e a renovação são rede → moram na porta de rede (A12). O canal passa a assinar como privado e a usar o
  token da conta (a biblioteca supabase-swift 2.x tem essa opção — a conferir na versão travada).
- **Tem de estar pronto antes do passo (b) do item 6.** Se o item 6 andar antes, este passo sobe na ordem (seção 7).
- O recibo do atraso que a TV devolve ao notebook (decisão dele no item 3: "sobe junto com a tela nova da TV",
  LEVANTAMENTOS.md seção B; desenho `PLANO.md:1317-1330`) faz o app PUBLICAR um evento `recibo-tv` (só telemetria do
  enlace, nunca ação sobre o carro). Isso muda o texto "só ouve" (`docs/ARQUITETURA_DEFINITIVA.md:92`) e, no canal
  `cockpit-bubi-live`, é produção.

### A11. Perfil grátis de 7 dias

- O app é assinado pela conta gratuita (`project.yml:25-27`); o perfil vence ~13/11 e a TV deixa de abrir o app
  (memória `reference_p1fast_appletv_freadas_e_bancada_mac.md:22`); reinstalar não estende e sem conta no Xcode não sai
  perfil novo (memória `reference_p1fast_assinatura_gratuita_por_aparelho.md:19-23`). O pareamento com a TV foi difícil
  (memória do app, `:16-21`).
- A conta paga é passo dele, já decidido (LEVANTAMENTOS.md seção C). Com ela: TestFlight para tvOS (atualizar a TV sem
  cabo nem pareamento; validade de cada versão de teste: 90 dias, conhecimento geral, a conferir). Sem ela: a TV do box
  apaga a cada 7 dias — inclusive num fim de semana de corrida longe do Mac (risco 3).

### A12. A trava "1 entrada, 1 cérebro" dentro do app

- A trava de hoje (`tests/node-smoke-arquitetura-dado.mjs:105-133`) só enxerga `SupabaseClient(`, `.realtimeV2` e
  `createClient(` e só permite `CanalAoVivo.swift`. Replay, vídeo e conta abrem rede por OUTROS caminhos (URLSession,
  AVPlayer com endereço, entrada na conta) que a régua de hoje não vê — régua cega para a peça nova.
- Proposta: uma pasta de portas (`Sources/Portas/`: CanalAoVivo, ArquivoNuvem, ContaAparelho, VideoNuvem), a lista de
  portas nascendo dessa pasta, e a régua ampliada para URLSession, AVPlayer/AVURLAsset com endereço, NWConnection e
  entrada de conta; qualquer tela com isso reprova. Controle: um arquivo de tela de teste com URLSession tem de reprovar.

---

## PARTE B — O QUE MEDIR PARA PROVAR "ALTO DESEMPENHO"

Tudo NO APARELHO, com o emissor de teste que já existe (`.claude-exec/obra-appletv-20261102/emissor-canal-teste.mjs`,
publica a gravação de 31/10 no canal de teste e recusa `cockpit-bubi-live` — memória do app, `:27-28`), em laço.
Regra de medição da casa: impressão digital do que está instalado (versão do app + impressão do `cerebro-tv.js`) antes
e depois; mudou no meio, a medida "NÃO VALE". Metas são proposta minha, a confirmar depois da 1ª medição.

1. **Quadros por segundo.** Medidor dentro do app (intervalo entre quadros pelo relógio de tela, contagem dos que
   passam de 16,7 ms e dos que passam de 100 ms), visível numa tela de teste e no Instruments do Xcode. Meta: mediana
   ≥ 59 q/s, 99% dos quadros ≤ 16,7 ms, zero travadas > 100 ms em 1 h — medido também no instante de volta fechada
   (hoje o pior momento).
2. **Atraso.** (a) carro → TV: chegada − hora do GPS, quando o ponto vier com o relógio do GPS (item 3, PLANO.md:1317-1330);
   p50 e p95 por saída. (b) dentro da TV: chegada da mensagem → quadro que a mostra; meta ≤ 50 ms + o atraso de exibição
   escolhido (300 ms, A4).
3. **Memória.** Pegada do app a cada minuto num teste de 6 h (o maior dia gravado: 5,96 h, PLANO.md:2495). Meta: plana
   depois da 1ª hora (crescimento < 10 MB/h).
4. **Cérebro.** Tempo por mensagem na instância VIVO: p99 ≤ 10 ms no aparelho. Freadas e índice: medidos e mostrados
   (não bloqueiam a tela).
5. **Replay.** Abrir um stint de 1 h (baixar + preparar); pulo de ±10 s e "volta anterior" ≤ 300 ms (com o pré-montado);
   deriva vídeo × dado ≤ 1 quadro de vídeo (42 ms a 24 q/s) em 95% do tempo.
6. **Religação.** Rede volta → AO VIVO em ≤ 5 s; 6 h sem queda por conta vencida.

## PARTE C — COMO A CATRACA `smoke:tv-app` DEVE CRESCER

Hoje: `package.json:18` → `provar-cerebro.mjs`, 40/40 em 04/11 (pacote em dia, contexto pelado, voltas, selo,
freadas). Cada peça nova entra com o seu CONTROLE, que tem de reprovar:

1. **Orçamento sem JIT.** Rodar o pacote com `node --jitless` sobre a gravação de 31/10 e reprovar se `gps()` p99 ou
   `pacote()` p99 passarem do teto (calibrado sobre A1). Controle: um pacote com uma espera artificial reprova.
2. **Freadas que não crescem.** Custo da volta N ≤ 2× o da volta 1 (gravação repetida). Controle: a versão de hoje
   (390 → 3.974 ms em 19 voltas, A1) reprova.
3. **Memória com teto.** Memória retida por hora de dado ≤ teto. Controle: a de hoje (+50,9 MB em 56 min) reprova.
4. **Pacote com versão.** Juntar os pedaços incrementais dá exatamente o pacote completo. Controle: perder um pedaço reprova.
5. **Replay no contexto pelado.** O índice e as voltas do replay de 31/10 pelo pacote = os do `cerebro-replay.js`
   rodado direto (a mesma régua do §4 das freadas, `provar-cerebro.mjs:228-298`). Controle: pacote sem a peça do replay reprova.
6. **Interpolação honesta (lado Swift, na bancada macOS que já existe, memória do app `:29-31`).** Para qualquer
   instante, o carro fica entre os 2 pontos reais que o cercam; depois do último ponto, fica parado nele. Controle: uma
   versão que projeta para frente reprova.
7. **Portas.** A régua ampliada de A12, com o controle de A12.

---

## 5. O que fica de fora (do que existe no navegador) e por quê

- Interpolação com "tremida" e qualquer dado da demo (`FAKE_LAPS`, `mockup-command-box-vista-piloto.html:5272-5286`): inventa movimento.
- A faixa do topo BAT / T4000 / 5G / RT / TEMP / HPa / REC / TIER (LEVANTAMENTOS.md seção A, item 2): quase tudo "—"
  hoje; vira uma linha só de "sinais presentes" que acende sozinha.
- O quadro desenhado em 1280×720 e escalado (`mockup-command-box-vista-piloto.html:89-90`): o app desenha nativo, sem
  imagem esticada.
- O controle do Fire TV (`replay-tv.js:10`) e o vídeo pela biblioteca da Daily (`web/command-box/video-tv.js`): não
  existem no tvOS.
- Vista Engenheiro fictícia e as abas de Engenharia só desenhadas: sem fonte (LEVANTAMENTOS.md seção A).
- O hábito de refazer conta a cada quadro: cada volta é medida uma vez.

## 6. Riscos e dúvidas que só o dono decide (5)

1. **Vídeo ao vivo na TV.** (A) por enquanto sem vídeo ao vivo na TV, com aviso honesto · (B) HLS da Daily, 12–20 s
   atrás do dado · (C) WebRTC com outro fornecedor de vídeo, abaixo de 1 s. Minha recomendação: A agora, C quando o
   replay estiver de pé — único caminho em que vídeo e dado ficam juntos ao vivo.
2. **Vídeo do replay.** Manter a decisão de 30/10 (gravação da Daily — hoje travada por login, chave e plano pago) ou o
   notebook subir o próprio arquivo em MP4 (melhor imagem, sem depender da Daily, ~1,1 GB/h para guardar).
3. **Conta Apple paga antes do 1º evento real.** Sem ela o app para de abrir a cada 7 dias (o atual, ~13/11).
4. **TV que reinicia no meio do stint perde as voltas anteriores.** (A) aceitar, com o aviso "TV religou às hh:mm" ·
   (B) o notebook subir a gravação em partes durante a sessão (obra no notebook) e a TV completar o passado. Recomendo A
   agora e B depois. (Guardar na própria TV fere "o app não grava", `project.yml:8`.)
5. **Onde o cérebro roda.** Hoje dentro da TV (`docs/ARQUITETURA_DEFINITIVA.md` §7) × "a TV não calcula, a nuvem
   processa" (§1, linhas 32-35) — contradição já aberta (LEVANTAMENTOS.md seção B, item 4). Recomendo: ao vivo dentro da
   TV (menos atraso, já provado); o estudo pré-montado na nuvem quando ela processar. Ele confirma, e o texto do §7 passa
   a dizer também que a TV devolve o recibo do atraso (A10).

## 7. Ordem de construção (cada passo deixa algo vivo na TV)

1. **Fundação lisa.** Três raias (cérebro fora da linha da tela, freadas na instância ESTUDO), relógio de exibição com o
   carro andando entre pontos reais a 60 q/s, mapa em camadas, medidor de quadros na tela de teste, conferência da cor do
   fundo. Entrega: V1 PISTA lisa com o que já existe; catraca itens 1, 6 e 7. Prova: Parte B, itens 1 e 2b, no aparelho.
2. **Pacote completo.** Blocos (quadro de curvas e faixa) e a fase do rastro na porta; freadas incrementais e "sessão
   nova" no cérebro; pacote com versão. Entrega: V2 e V3 vivas; teste de 6 h com memória plana. Catraca 2, 3 e 4.
3. **Estudo sem vídeo.** Porta do arquivo (o `fetch` entregue ao `arquivo-sessoes.js`), lista dia → stint → volta,
   replay na instância ESTUDO com o Siri Remote. Entrega: V4 com dados. Catraca 5.
4. **Conta própria da TV + canal privado + conta Apple paga/TestFlight** (sobe para antes do passo 2 se o item 6 for
   fechar o anon antes). Criação da conta no ar = pacote com a frase dele.
5. **Vídeo do replay** pelo caminho que ele escolher (risco 2), casado pelo relógio-mestre; estudo pré-montado por volta
   para pulos < 300 ms.
6. **Vídeo ao vivo** pelo caminho que ele escolher (risco 1), com o selo do atraso do vídeo.

---

## Fontes externas consultadas (web, 06/11/2026, só leitura)

- Daily, gravação e HLS: [docs.daily.co — recording](https://docs.daily.co/docs/guides/features/recording) ·
  [docs.daily.co — HLS](https://docs.daily.co/guides/products/live-streaming-recording/hls) ·
  [Daily — preços](https://www.daily.co/pricing/video-sdk/) (MP4 H.264 por padrão; HLS 12–20 s; HLS só em S3 próprio;
  HLS US$ 0,03/min, RTMP US$ 0,015/min).
- WebRTC no tvOS: [LiveKit client-sdk-swift](https://www.mintlify.com/livekit/client-sdk-swift) ·
  [FAQ](https://www.mintlify.com/livekit/client-sdk-swift/resources/faq) ·
  [Swift Package Index — build tvOS do LiveKitWebRTC](https://swiftpackageindex.com/builds/76725A61-B1CD-4A94-AB68-2878F0C434B8)
  (as páginas divergem na versão mínima do tvOS).
- Cloudflare Stream WebRTC: [developers.cloudflare.com/stream/webrtc](https://developers.cloudflare.com/stream/webrtc/) ·
  [preços](https://developers.cloudflare.com/stream/pricing) (abaixo de 1 s; US$ 1 por 1.000 min entregues; WebRTC não grava).
- JavaScriptCore sem JIT dentro de app: [Lucid — JavaScriptCore 10 months later](https://lucid.co/techblog/2019/01/03/javascriptcore-10-months-later) ·
  [Alastair Coote — To JSC or not to JSC](https://dev.to/alastaircoote/to-jsc-or-not-to-jsc-running-javascript-on-ios-in-2020-44ba)
  (fontes de 2019–2020: a regra pode ter mudado; conferir medindo no aparelho).
