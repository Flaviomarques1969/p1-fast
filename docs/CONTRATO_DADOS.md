# Contrato de Dados — UMA entrada, UM cérebro, todos consomem

**Este é o registro único da arquitetura do dado do P1 Fast.** Vale para o Command Box,
o cockpit do app e qualquer tela que mostre dado da pista.

Regra de ouro (Flávio, 2026-06-23 — alinhada a `docs/ARQUITETURA_DEFINITIVA.md`):
**o dado parte de um lugar só, é processado num lugar só, e as telas só EXIBEM o resultado pronto.**
Nenhuma tela conecta na nuvem por conta própria. Nenhuma tela refaz uma conta que já existe.
Garantia mecânica: `tests/node-smoke-arquitetura-dado.mjs` (roda em `npm run smoke`) reprova quem furar.

---

## 1. A ENTRADA (uma só)

| O quê | Onde |
|---|---|
| Canal ao vivo (vindo do notebook do carro) | `cockpit-bubi-live` (Supabase Realtime) |
| Ponte única (a ÚNICA que toca o canal) | `web/cockpit/cloud-bridge.js` |
| Cópia embarcada no app iOS | `ios/p1fast-ios/Resources/Cockpit/cloud-bridge.js` (espelho da de cima) |
| Ponte do app NATIVO da Apple TV (TV do box, 02/11/2026) | `ios/p1fast-tv/Sources/CanalAoVivo.swift` (só OUVE o canal) |

**Quem consome o canal usa a ponte** — `import` de `cloud-bridge.js` e os ganchos
`onSample()` / `onGpsPoint()` / `startCloudBridge()`. **Proibido** `createClient(...)` numa tela.

**App da Apple TV (tvOS, decisão Flávio 02/11/2026 — `docs/ARQUITETURA_DEFINITIVA.md` §7):** a Apple TV não
tem navegador, então a TV do box é um app nativo. A ponte Swift `CanalAoVivo.swift` assina o canal e entrega a
mensagem `gps` CRUA ao **mesmo cérebro da TV web** (`pontosDoGps` + `criarFiltroRepetidos` + `criarSinalTv` +
`criarCerebroGpsTv`), empacotado da fonte em `ios/p1fast-tv/Resources/cerebro-tv.js` por
`ios/p1fast-tv/tools/empacotar-cerebro.mjs` e rodado no JavaScriptCore. A tela SwiftUI (`TelaTV.swift`) só
desenha o quadro pronto — nenhuma regra é reescrita em Swift. Provas: `ios/p1fast-tv/tools/provar-cerebro.mjs`
(pacote em dia com a fonte + cérebro rodando fora do navegador) e a trava abaixo, que olha a pasta inteira
`ios/p1fast-tv/Sources`: fora da ponte, `SupabaseClient(`/`.realtimeV2` reprova.

### Contrato de campos que trafegam (definido em `cloud-bridge.js` → `stripSample`)
Motor: `rpm`, `batteryV`, `mapBar`, `tpsPct`, `airTempC`, `waterTempC`, **`lambda`** (banda larga),
`mapaAtual`, `consumoBorboleta`.
FuelTech (22/11/2026, aba **Vision** da TV — `pacoteMotor` de `web/command-box/cerebro/cerebro-tv-visoes.js`):
`ignicaoAvancoDeg`, `injecaoDutyAPct`, `oilTempC`, `oilPressBar`, `fuelPressBar`, `marcha` — os nomes dos campos que o
leitor da FuelTech já decodifica (`FtcanDecoder.cs`). Desde 27/11/2026 (branch `claude/ft470-fueltech-20261126`, item 10 da
fila — leitura da FT470 no notebook) o `LivePublisher.cs` do notebook MANDA esses 6 campos, com as mesmas chaves e na mesma
ordem do `stripSample` (catraca `Ft470ManualTests.FT470_07` lê esta fonte). Central que não manda (T4000) = null → a Vision
mostra «sem leitura». Spec: `docs/hardware/FT470_FTCAN_SPEC.md`.
Pilotagem: `pedalAceleradorPct`, `pedalFreioPct`, `pressaoFreioBar`, `speedKmh`, `accelXg/Yg/Zg`.
Cilindros: `fuelInjectionBalanced`, `fuelInjectionSpread`, `fuelTimeA`.
Status: `alarmes`, `statusSinais`, `cronometroParcialS`, `cronometroTotalS`.
GPS (evento `gps`): `lat`, `lng`, `kmh`, `tWall` (+ `numSV`, `fix`, `accM`, `gx/gy/gz`, `source`).
G do carro no mesmo evento `gps` (item 5, 27/10/2026): `gLong` (+ acelera / − freia), `gLat` (lateral),
`zeroOk` (zero do box valendo). Calculados UMA vez no notebook pela peça `AceleracaoCarro.Converter`
(zero + eixos provados; não aprende de novo) — nenhuma tela recalcula G a partir de `gx/gy/gz`.
Convenção do LADO (08/11/2026): `gLat` POSITIVO = curva à DIREITA. O cérebro da TV confere o lado pelo rumo do GPS
(casa `web/command-box/cerebro/lado-do-g.js`) e desvira quando o aparelho está montado ao contrário — em 31/10 o RaceBox
estava de cabeça para baixo e o notebook publicou o lado trocado. Só decide o SINAL; não recalcula G. Pacote:
`circuloG.lado` = { sinal +1 certo / −1 veio trocado / 0 aprendendo, leituras, concordância }.
`zeroHerdado` (item 4 da fila da arquitetura, 06/11/2026): o zero vigente veio do arquivo `zero-do-box.json` de uma
saída anterior (true, até 12 h) ou de uma parada desta execução (false) — só no `.jsonl`/gravação (diagnóstico; o
canal ao vivo não leva e nenhuma tela usa).
`gVert` (item 7, 27/10/2026): G vertical (+ para cima, sem a gravidade = gz − zero de gz da mesma parada;
1 G nominal até a 1ª parada) — mesma peça, mesmo evento, também gravado no `.jsonl`; `null` sem gz.
`giroZ` (item 9, 27/10/2026): giro do aparelho em torno do eixo vertical (°/s, CRU do RaceBox; o sinal depende
da montagem e é aprendido em curva pelo cérebro) — mesmo evento, também no `.jsonl`. Offset no pacote vem da
documentação e ainda NÃO foi conferido em gravação (conferir pela 1ª gravação com `rawHex`).
**Fonte única de posição = RaceBox** (publicado pelo Cockpit com `source: 'racebox'`; Flávio 27/10/2026,
painel `p1fast-gps-fonte-unica-0911` = C). O iPhone não publica mais `gps`; ponto `source: 'iphone…'`
é descartado na ponte (`web/cockpit/gps-fonte-unica.js`, catraca `tests/node-smoke-gps-fonte-unica.mjs`).
**Lote** (E2 da obra TV do box ao vivo, 27/10/2026): o Cockpit publica 1 mensagem `gps` a cada ~200 ms (5/s, contra a cota do Supabase). O TOPO é o fix mais novo, com as chaves acima (consumidor antigo vê 5 Hz e não quebra); a chave aditiva `lote` = lista dos fixes anteriores do intervalo, em ordem de tempo (fidelidade 25 Hz). Só a ponte desmonta (`pontosDoGps`) e entrega ponto a ponto a cada ouvinte; reenvio do Cockpit depois de queda repete pontos — a ponte descarta o repetido pelo `tWall` (`criarFiltroRepetidos`). O ao vivo leva só os últimos ~10 s; o passado sobe pela gravação (`sessao_dumps`). Provas: `GpsLivePublisherTests`, `tests/node-smoke-tv-envio-lote.mjs`, `tests/node-smoke-gps-fonte-unica.mjs`.
**Relógio** (item 3 da fila da arquitetura, 06/11/2026, «relógio do GPS em tudo»): chave aditiva `relogio` no
evento `gps` (topo e cada fix do `lote`). `'gps'` = o `tWall` é a hora UTC do PRÓPRIO quadro do RaceBox
(`RaceBoxUbxParser` lê a data/hora do quadro; `RelogioGps.cs` aprende a diferença notebook × GPS); `'notebook'`
ou ausente (Cockpit antigo) = relógio do notebook. Na gravação (`.jsonl`): ponto `gps` grava a hora do quadro;
motor, eventos, início e nome da sessão = relógio do notebook + a diferença aprendida; evento `relogio`
{`fonte`, `diferencaMs`, `fixesPelaUtc`} no 1º registro e a cada mudança > 500 ms. O vídeo do notebook fica no
relógio dele (vídeo + `diferencaMs` = hora do GPS). Provas: `RelogioGpsItem3Tests` (250 quadros reais de 31/10),
`tests/node-smoke-hora-do-gps.mjs`.
**Recibo da TV** (evento `recibo-tv`, item 3, 06/11/2026) — o ÚNICO dado que vai da TV para o canal: a cada
10 s a Vista Piloto (modo TV) publica pela ponte (`publishReciboTv`) o recibo montado pelo cérebro
(`cerebro-tv-sinal.js` → `recibo()`): {`versao` 1, `tv` (id sorteado ao abrir a página), `tvMs`, `desdeMs`,
`recebidos`, `pontos`, `pontosGps`, `atrasoAbsMs` e `atrasoRelMs` {`min`, `mediana`, `max`}, `ultimoTWall`,
`estado`}. `atrasoAbsMs` = chegada no relógio da TV − hora do GPS (só ponto com `relogio:'gps'`; carrega o erro
do relógio da TV e pode sair negativo); nada chegou = não manda. O notebook escuta só esse evento do NOSSO canal,
lê com desconfiança (`ReciboTv.Ler`: só campos conhecidos, números em faixa, texto ≤ 40) e grava na sessão aberta
como evento `recibo-tv` (`SessionRecorder.EventoDeFora`: não abre gravação, não a segura aberta, não esconde
lacuna do carro) → o atraso de cada saída sobe com a gravação. Provas: `ReciboTvItem3Tests`,
`tests/node-smoke-tv-honesta.mjs`.
**G da FT470 em paralelo ao RaceBox** (registro `gft`, 27/11/2026, pedido do Flávio: «vamos fazer da FT e vamos
entender como é que está a qualidade dos dados») — SÓ na gravação do notebook (`.jsonl` → `sessao_dumps`); não vai
ao canal ao vivo, nenhuma tela usa, e o G do carro continua sendo o do RaceBox (`AccelXg`/`AccelYg` da amostra do
motor seguem `null`). O leitor da FuelTech (`Ft450CanLiveReader`, `onGFt`) entrega a cada 100 ms TODAS as leituras
cruas do acelerômetro da central e o gravador escreve uma linha `gft` {`n`, `descartadas` (acumulado no leitor),
`semHora`, `l`: uma lista por leitura `[dtMs, fonte, long, lat, incFrontal, incLateral]`} — `fonte` `606` = msg. 7
dos broadcasts legados (Guia CAN v1.2 p.36; os 4 valores int16 crus), `tr` = medidas 0x0219/0x0218 do tempo real
(só long/lat); `dtMs` ≤ 0 = quanto antes da entrega do lote a leitura chegou (na linha do tempo do gravador:
`TMono + dtMs`). Escala «×100» do Guia é hipótese: quem mede é o comparador. Como o recibo da TV: só com a sessão
aberta, não abre, não segura, não esconde lacuna, não conta como GPS/motor (`SessionRecorder.GFt`). Peso medido na
prova de ponta a ponta (200 quadros/s): 6,2 KB/s (~5,3 MB numa sessão de 14 min). Quem lê: só
`tools/comparar-g-ft470-racebox.mjs` (depois da sessão, no Mac). Provas: `Ft470GParaleloTests`,
`tests/node-smoke-g-ft470-comparador.mjs` (`npm run smoke:g-ft470`).
**Plano do stint na gravação** (evento `plano`, item 5 da fila da arquitetura, 06/11/2026, «painel do Bruno»):
a tela lê o último envelope do carro a cada 15 s (`PlanoStintReader.LerAsync`, «do dia» pela hora do GPS) e diz
ao gravador qual plano está NA BARRA (`SessionRecorder.DefinirPlano`; o plano do próximo stint, lido com o carro
rodando, só vale quando entra na barra, e a barra de outro dia não vai para a gravação — conta única
`PlanoNaGravacao.ParaGravar`). O `.jsonl` grava o evento `plano` {`envelopeId`, `envelopeCriadoEm`,
`pilotoId`, `voltas`, `plano` (o `plano_stint` bruto do envelope), `motivo`} no 1º registro e a cada troca; sem
plano = `envelopeId`/`plano` nulos COM o `motivo` (`ainda-nao-lido`, `sem-chave`, `sem-rede`, `http-N`,
`fora-do-dia`, `sem-envelope`, `envelope-sem-plano`, `plano-invalido`, `carro-vazio`, `resposta-vazia`,
`json-invalido`, `plano-pendente` = a nuvem tem o plano e ele espera o carro parar para entrar na barra), nunca
inventado; evento que falha na escrita é tentado de novo no registro seguinte. O `.meta.json` fechado
leva `EnvelopeId` e `PilotoId` (só de evento que foi escrito). Na subida (`p1fast-upload`) a parte 0 da `sessao_dumps` ganha em `sessao_meta`
`envelope_id`, `piloto_id`, `plano_stint` (o último em vigor), `envelopes` (todos os vistos, em ordem) e
`plano_motivo` — gravação sem evento `plano` (antiga) sobe como antes. É o identificador comum do stint partido
pela parada de 12 s no box. Conta única: `PlanoNaGravacao.cs` (Domain). Provas: `PlanoNaGravacaoItem5Tests`.

> Se um dado NÃO está nesta lista, o carro não transmite hoje → nenhuma tela pode mostrá-lo
> como real (ex.: temperatura de pneu, curso de amortecedor — sensor não existe).

---

## 2. O CÉREBRO (uma casa por conta)

Cada cálculo tem UMA casa. Telas usam a casa; **proibido** recriar a conta dentro da tela.

| Conta | Casa única (arquivo) |
|---|---|
| Caminho ao vivo (canal → pacote pronto) | `web/command-box/cerebro/cerebro-vivo.js` |
| Consolidação do painel (PainelPronto) | `web/command-box/cerebro/cerebro-painel.js` |
| Velocidade | `web/command-box/cerebro/cerebro-velocidade.js` |
| Coach (lições, km/h — Command Box/TV) | `web/command-box/cerebro/cerebro-coach.js` |
| Coach de IA de stint (segundos — cockpit 10,5") | `web/command-box/cerebro/cerebro-coach-stint.js` |
| Alerta preditivo (temperatura) | `web/command-box/cerebro/cerebro-preditivo.js` |
| Chegada / linha por GPS | `web/command-box/cerebro/chegada-gps.js` |
| TV do box: mapa com km/h e G (cor do rastro: freio ≤ −0,10 G e aceleração ≥ +0,10 G pelo G; na faixa do meio, embalo só com a velocidade do GPS caindo ≥ 1 km/h por s, derivada centrada ±0,5 s — item 4 da fila da arquitetura, 06/11), círculo de G, voltas e setores (item 5 do GPS); pancadas, lugares repetidos e consistência das voltas (item 7); km rodados na sessão (`kmSessao`, odômetro do velocímetro — a camada RaceBox não soma mais distância) e o km/h do velocímetro na TV (`agora.kmh`), 28/10 | `web/command-box/cerebro/cerebro-gps-tv.js` |
| TV do box: o selo AO VIVO / ATRASADO / SEM SINAL / AGUARDANDO / SEM CONEXÃO (idade do dado pelo carimbo tWall, ordem, fix ≥ 3; E1 da obra TV do box ao vivo, 27/10) — a TV só pinta o estado; 06/11 (item 3): atraso ABSOLUTO carro→TV (só ponto com `relogio:'gps'`) e o recibo a cada 10 s (`recibo()`, evento `recibo-tv`) | `web/command-box/cerebro/cerebro-tv-sinal.js` |
| Hora de cada linha da gravação no relógio do PRÓPRIO GPS (item 3, 06/11/2026): gravação nova = carimbo do quadro + diferença do evento `relogio`; gravação antiga = UTC do quadro bruto (`RawHex`) e, para motor/vídeo, o desvio da sessão — usada pela página da volta, replay (vídeo junto) e conta da nuvem. Catraca `tests/node-smoke-hora-do-gps.mjs` | `web/command-box/cerebro/hora-do-gps.js` |
| TV do box: blocos que saem do GPS — stint (voltas, tempos, melhor, média), Δ acumulado contra a melhor da sessão, curva da vez (passagem entrada/mínima/saída × melhor passagem, frenagem pelo G MEDIDO do RaceBox: início da freada, pico, trail na mínima, soltou progressivo/de uma vez, retomada; vmin × distância) e coach pela maior perda (E2b da obra TV do box ao vivo, 27/10) — a TV só pinta o pacote; o que não sai do GPS (recorde histórico, pneu, preditivo) fica "—"; 28/10: `faixa` = a volta INTEIRA por posição (G atual × melhor — medido com o zero do box nas duas, senão o G das duas pela velocidade do GPS, fonte escrita na tela —, Δ de tempo por posição, cursor, curvas) e `plano` = plano do stint aprovado no celular × voltas feitas (plano de outro dia só como "último plano, de <dia>"); stint ganhou `idealS`, `voltas[].ultima/descarte`. Catraca `tests/node-smoke-tv-faixa-volta.mjs`; 28/10 (tarde): `quadro` = quadro de curvas da TV (por curva: MELHOR passagem × ÚLTIMA passagem × diferença em entrada/freada/mínima/saída/tempo, curva em curso com o progresso e a trilha acelera/freia, soma das diferenças e ideal pelos trechos), lido de `voltaAtual.trechos` do cérebro do GPS. Catraca `tests/node-smoke-tv-quadro-curvas.mjs`; 06/11 (pedido do Flávio olhando a TV): `faixa.anteriores` = as 3 últimas voltas fechadas (a mais nova primeiro, km/h por posição, tempo, válida/descarte), `tempoG` = tempo acelerando (G ≥ 0) / freando (G ≤ −0,10) / aliviando da volta em curso, da última válida e da melhor (só com o zero do box; sem sensor de pedal), `nuvemG` = nuvem ACUMULADA da sessão de G longitudinal × lateral (casas de 0,05 G, só com o zero do box; cada casa = [G long, G lat, pontos, intensidade 0–1 pronta para pintar]) + ponto ao vivo e rastro do `circuloG`, `posicao` = linha ABAIXO do quadro da pista ("zoom da pista", Flávio 06/11 ~23h55): de lado (m) do carro × linha da melhor volta válida no mesmo ponto (`desvioM`, negativo = esquerda), meio da linha = média das voltas válidas ali, `carroM` = bolinha e `ghost.m` = fantasma da MELHOR volta contra esse meio (fase pelo G; > 25 m = não mede). Catraca `tests/node-smoke-tv-tempo-nuvem-posicao.mjs` | `web/command-box/cerebro/cerebro-tv-blocos-gps.js` |
| Leitura do último plano do stint do carro (com o dia, fuso de Brasília; só leitura de `envelopes_seguranca_stint`) — TV lê a cada 60 s | `web/cockpit/treino-stint.js` → `lerUltimoPlanoStint` |
| TV do box: câmera do carro ao vivo (E3 da obra TV do box ao vivo, 27/10) — o vídeo NÃO passa pelo canal `cockpit-bubi-live`: a TV pede a sala do dia à ponte do próprio site (`/api/room`, papel `tv` = só assiste, sem acesso do piloto), escolhe a trilha do carro e pinta o selo CÂMERA AO VIVO / SEM VÍDEO HÁ X / AGUARDANDO A CÂMERA / SEM CONEXÃO (ao vivo só com quadro novo ≤ 3 s), religa 3→60 s e renova a sala a cada 30 min; biblioteca Daily com versão fixa e selo de integridade (fonte: `DAILY_JS`). Catraca `tests/node-smoke-tv-video.mjs` | `web/command-box/video-tv.js` |
| TV do box: REPLAY de stint ou volta gravada (obra 30/10) — índice da sessão (voltas e trechos com instante de início/fim, o `inicioT`/`fimT` que o `cerebro-gps-tv.js` carimba), relógio do replay (tocar/pausar/±5 s/velocidade 0,25–8×, volta anterior/próxima), loop da curva, da volta e A–B, reconstrução do cérebro em pedaços com reserva no ponto A, e o casamento com o vídeo gravado pelo notebook (arquivo + segundo pelo carimbo `-t<ms>` do nome, ajuste de sincronia em ms). A TV desenha o MESMO cérebro do ao vivo, alimentado pelos pontos da gravação; nada vai ao vivo (nem vídeo nem posição). Tela: barra e controle remoto em `web/command-box/replay-tv.js` (só aperta botão e aplica). Catraca `tests/node-smoke-tv-replay.mjs` | `web/command-box/cerebro/cerebro-replay.js` |
| TV do box: VÍDEO do replay = a transmissão ao vivo gravada NA NUVEM pela Daily (decisão do Flávio 30/10/2026, painel p1fast-replay-video-onde-1802 = B) — lista das gravações prontas (início em ms + duração + endereço do arquivo) e "fechar" a gravação em curso para virar arquivo; a sala liga a gravação quando o acesso do Piloto entra | `api/video/gravacoes.js` (+ `api/video/room.js`: `enable_recording`/`start_cloud_recording`) |
| Página da volta e comparação entre 2 voltas no celular (item 6 do GPS; volta/setor vêm da MESMA peça da TV) | `web/command-box/cerebro/cerebro-pagina-volta.js` |
| Freadas volta a volta (Flávio 04/11/2026): por curva × volta, onde pisou (x/y no mapa e m da linha de entrada), onde soltou, distância de frenagem, km/h perdidos, pico e G médio (G MEDIDO do RaceBox, mesma `medirFrenagem` da TV), Δ de tempo da curva × a volta válida mais rápida, consistência do ponto de freada e séries G/km/h × distância para o gráfico; entra o PacoteVolta da página da volta. Catraca `tests/node-smoke-freadas.mjs` (branch das freadas); no app da Apple TV, aba «Freadas» pela porta `ios/p1fast-tv/tools/entrada-cerebro.js` → `P1TV.freadas()`, catraca `ios/p1fast-tv/tools/provar-cerebro.mjs` §4 | `web/command-box/cerebro/cerebro-freadas.js` |
| Volta calculada SOZINHA na nuvem depois de cada saída (item 1 do plano de 31/10/2026): partes completas da gravação → mesma conta da página da volta → voltas na sessão do app (casada pelo time do carro e horário) + melhor volta, ideal do dia e onde a melhor perdeu; volta que terminou no box fica fora da melhor e só os trechos de antes do box entram na ideal. Encanamento (só lê e grava): `supabase/functions/volta-sozinha`. Catraca `tests/node-smoke-volta-sozinha.mjs`; ponta a ponta em banco local `tools/prova-local-volta-sozinha.sh` | `web/command-box/cerebro/volta-sozinha.js` |
| Troca de marcha PROVÁVEL pelo G longitudinal (item 8 do GPS; critério da análise de 27/10, em fluxo; só com zero do box; a TV recebe por volta `trocas`/`trocaBuracoMedioS` e `s.trocas` do cérebro da TV) | `web/command-box/cerebro/troca-marcha-g.js` |
| Câmbio · REDUÇÕES (aba «Câmbio» da TV do box, pedido do Flávio 26/11/2026): cada redução pela `marcha` da central (FT470, amostra `sample`) — pico de `rpm` NA marcha nova até 800 ms (neutro, borboleta ≥ 30% ou queda+subida fecham; abaixo de 20 km/h não conta), % do limite e a cor do envelope dele (regra de 26/11 ~22h55: verde de 85% do limite até o limite · amarelo abaixo de 85% · vermelho acima do limite, qualquer percentual — LIMITE do conta-giros, lido de `motor-faixas.js`); a PIOR redução (vermelho mais alto; abaixo do limite, a mais longe dele) e a CURVA que cada redução serviu (a do trecho dela ou a 1ª curva depois da reta); a rotação de cada troca para cima; a marcha na mínima de cada curva, volta a volta, na cor da redução feita para ela (volta e trecho saem do snapshot do cérebro do GPS, nenhuma conta de pista aqui). Na aba, o conta-giros é o da Vision com as faixas do envelope. O estado leva a cadência MEDIDA do canal (hoje 5 leituras/s, `LivePublisher.cs` PublishHz = 5: o pico lido pode ser menor que o real — a tela diz). A TV do navegador recebe `pacoteCambio` (`cerebro-tv-visoes.js`) e só pinta; o app da Apple TV recebe o MESMO pacote pelo `cerebro-tv.js` (`cambio`). Catraca `tests/node-smoke-tv-cambio.mjs` | `web/command-box/cerebro/cambio-reducoes.js` |
| Lado do G lateral (08/11/2026): aprende pelo rumo do GPS em curva firme (≥ 0,25 G pelo GPS e ≥ 0,15 G no sensor, só com zero do box) se o `gLat` publicado tem + = direita; trocado = desvira tudo que o cérebro usa (círculo, nuvem, fantasma, perfil da volta). Idempotente: com o lado certo na fonte, nada muda. Catraca `tests/node-smoke-tv-lado-do-g.mjs` | `web/command-box/cerebro/lado-do-g.js` |
| Traseira saiu PROVÁVEL pelo giro (item 9 do GPS; giro do carro acima do que a curva explica = G lateral ÷ velocidade; sinal aprendido em curva; só com zero do box; a TV recebe por volta `traseira`/`traseiraMaxDps` e `s.traseira` do cérebro da TV; saída de FRENTE não se mede sem ângulo do volante) | `web/command-box/cerebro/traseira-giro.js` |
| Freada DESENHADA na pista grande da TV (pedido 07/11): onde pisou (2 pontos seguidos abaixo de −0,25 G), a força ponto a ponto, onde soltou (acima de −0,1 G — a MESMA régua do medirFrenagem, que lê as constantes daqui), trajeto real do GPS a cada 2 m sem colar na linha; alívio até 15 m = a mesma freada; buraco, fora da pista ou G sem o zero do box fecham a zona. A TV recebe `mapa.freadas {volta, ultima}` do cérebro GPS | `web/command-box/cerebro/freadas-mapa.js` |
| Frenagem | `web/command-box/frenagem-real.js` · `frenagem-curvas-reais.js` |
| Passagem (tempo por trecho) | `web/command-box/passagem-real.js` · `passagem-curvas-reais.js` |
| Mínima de curva (vmin) | `web/command-box/vmin-curvas-reais.js` · `vmin-aprendizado.js` |
| Marcha | `web/command-box/marcha-real.js` |
| Forma do trail por tipo de curva | `web/command-box/forma-trail-tipo.js` |
| Traçado da pista | `web/command-box/pista-cb-polyline.js` |
| Tipos de curva de Brasília | `web/command-box/tipos-curva-brasilia.js` |
| **Pista: entrada, saída e ápice de cada curva** (PISTA ÚNICA, Flávio 07/11/2026: "tudo tem que estar num componente só, que todas as telas consultam"). Entrada FIXA = 25 m antes da freada mais cedo das voltas medidas; só muda quando alguém roda `tools/gerar-entradas-pista.mjs` e o recálculo **só recua** (nunca põe a entrada depois de uma freada medida); a versão anterior fica em `_design-reference/versions/` e é citada na "origem" da casa. Cópias só GERADAS da casa: `web/command-box/trechos-brasilia.js` e os ápices de reserva do cockpit web `web/cockpit/apices-semente-brasilia.js` (os dois por `tools/gerar-trechos-brasilia.mjs`), bundle da nuvem `supabase/functions/volta-sozinha/cerebro.bundle.mjs`, cópia idêntica do app iOS. **Em qual curva o carro está** (entrou = cruzou a linha de entrada da casa; saiu = cruzou a de saída; passagem fechada sem cruzar a saída não vale; salto do GPS > 100 m em < 1 s não cruza linha): `web/cockpit/curva-pela-linha.js`, usada pelo `web/cockpit/cockpit-volta-real.html` (notebook) e pelo `ios/p1fast-ios/Resources/Cockpit/cockpit-app.html` (iPhone, cópia idêntica que importa o `trecho-detector.js` da pasta dele) (catraca `npm run smoke:cockpit-curva-linha`). Catraca: `npm run smoke:pista-unica` (varredura de cópias + entrada antes da freada nas voltas gravadas) | `_design-reference/BARRAS-BRASILIA-FLAVIO-APROVADO-2026-05-27.json` |

> Hoje esses módulos ainda rodam no navegador da tela. O passo DEFINITIVO é hospedá-los como
> serviço na nuvem (a TV/celular só exibem). A casa de cada conta é a MESMA nos dois cenários —
> por isso o cérebro é escrito como módulo puro "dado entra → pacote pronto sai".

---

## 3. AS TELAS (só exibem)

Telas cobertas pela trava (lista `TELAS` em `tests/node-smoke-arquitetura-dado.mjs`):
Vista Piloto, Vista Engenheiro, Engenharia Lambda, Engenharia PAce, Engenharia Motor-Saúde,
Engenharia Saúde-do-Carro, Cockpit do app (iOS), Checar-antes-de-rodar, Página da volta do celular
(`web/volta/pagina-volta.html` e a cópia idêntica do app iOS).

Cada tela: **lê o pacote do cérebro**. Não conecta. Não calcula. Não inventa dado.

---

## 4. DÍVIDA LEGADA (a migrar — o baseline só encolhe)

Estado em 2026-06-23 (medido no código):

| Tela | Dívida | A fazer |
|---|---|---|
| Vista Piloto | ~~conexão própria (2x)~~ **QUITADA 23/06** (usa a ponte única) · resta: dado fictício (preview-local, FAKE_LAPS) | trocar o feed de demonstração por dado real/cérebro |
| Vista Engenheiro | dado fictício (FAKE_LAPS, 3 voltas em loop) | ligar no cérebro/pacote pronto |

Quando uma dessas for limpa, **remover do `BASELINE`** em `node-smoke-arquitetura-dado.mjs`.
A trava avisa quando uma linha do baseline já pode ser removida.

**Pista (entrada/saída/ápice) — cópias próprias que ainda não leem da casa** (medido em 07/11/2026 pela varredura de
`tests/node-smoke-pista-unica.mjs`; baseline `BASELINE_DIVIDAS` + `DIVIDAS_SEM_COORDENADA` lá, que só encolhe):

| Onde | Dívida | A fazer |
|---|---|---|
| Nuvem `track_segments` (migration 0030) | entradas de 27/05 (7 de 8) | migration nova com a casa — pacote de produção |
| TV: `CURVES` do mockup | frações do traçado à mão | ler da casa (obra da TV) |
| iPhone: `SeedBrasilia.swift` / `src/domain/seed-tracks.js` | ápice em x/y da "volta 5" | ler da casa |
| ~~Cockpit do iPhone (`cockpit-app.html`)~~ **QUITADA 07/11** (usa `curva-pela-linha.js`, cópia idêntica) · resta o backup `cockpit-app-replay.html` (nenhuma tela abre; preservado) | entrada = chegar a 40 m do ápice (`RAIO = 40, SAIR = 60`) | nada: é backup; sai da lista só se ele for apagado |

Ponto cego declarado: cópia SEM coordenada (fração, x/y de desenho, raio) não aparece na varredura; as conhecidas estão
na lista pelo texto que as prova.

---

## 5. COMO A TRAVA GARANTE (mecânico, não promessa)

`npm run smoke:arquitetura` (e `npm run smoke`) reprova a entrega se:
1. uma tela abrir conexão própria (`createClient`) fora da ponte;
2. uma tela usar dado fictício (`preview-local`, `FAKE_LAPS`) fora do baseline;
3. uma tela nova do Command Box aparecer com conexão/feed falso sem registro;
4. este registro sumir ou perder a citação da fonte única;
5. uma casa-de-conta do cérebro deixar de existir.
6. um arquivo Swift do app da Apple TV (`ios/p1fast-tv/Sources`) abrir conexão fora da ponte
   `CanalAoVivo.swift`, ou este registro deixar de citar essa ponte.

Ficou vermelho = não entra. É a catraca: só aperta, nunca afrouxa.

---

## 6. O ARQUIVO DURÁVEL (à parte do ao-vivo — pro app estudar TODAS as voltas)

A nuvem tem **dois papéis** (`docs/ARQUITETURA_DEFINITIVA.md` §3, `PLANO_ENVIO_DADOS_NUVEM.md`):
o **barramento ao vivo** (seções 1-3 acima, efêmero) **e** a **guarda do arquivo completo**
(durável, pro app rodar as contas sobre o conjunto inteiro). São coisas separadas — o arquivo
durável **NÃO** é um 2º feed ao vivo nem uma 2ª conexão de tela.

| O quê | Onde | Estado |
|---|---|---|
| GPS ao vivo SEM perder fix (fila + reenvio) | `GpsLivePublisher` (espelha o motor) | ✅ Parte A feita (2026-06-30) |
| Upload da gravação `.jsonl` completa | `p1fast-upload` → tabela `sessao_dumps` | ✅ Parte B (produtor) |
| Plano do stint na ficha da gravação (item 5, 06/11/2026): eventos `plano` do `.jsonl` → `sessao_meta` (`envelope_id`, `piloto_id`, `plano_stint`, `envelopes`, `plano_motivo`) | `PlanoNaGravacao.cs` (Domain), chamado pelo `p1fast-upload` | 🧪 pronto em desenvolvimento (06/11/2026), não está no ar |
| Disparo automático no fim da sessão | `MainWindow.Live.cs` `StopLive` (processo destacado, só `--producao`) | ✅ §7.4 feito (2026-06-30) |
| Consumidor: lê o dump → calcula → grava | nuvem (iMac): `cerebro-coach vminKmh` → `segment_executions.vmin_*` / `padroes_telemetria_por_volta` | ⏳ lado do iMac |
| Consumidor automático das voltas (item 1 do plano de 31/10/2026): gravação completa → `volta-sozinha.js` → `voltas` da sessão do app + `volta_sozinha` (resumo da saída e do dia) | função `supabase/functions/volta-sozinha` chamada pelo `pg_cron` a cada 1 min só quando há gravação pendente (mig 0055) | 🧪 pronto em desenvolvimento (31/10/2026), não está no ar |
| Porta ÚNICA de leitura do arquivo (GET com a chave pública, sessão inteira ou erro) | `web/cockpit/arquivo-sessoes.js` | ✅ item 6 do GPS (27/10/2026) |

**Regra que NÃO muda:** as telas continuam só EXIBINDO (seção 3). O arquivo durável é lido pelo
**consumidor da nuvem** (não por uma tela), que grava o resultado nas tabelas que já existem; a tela
do app lê o **resultado pronto**. O uploader sobe **RAW** (fidelidade total); a nuvem normaliza/calcula.
**Exceção registrada (item 6 do GPS, 27/10/2026):** a página da volta do celular
(`web/volta/pagina-volta.html`) ainda lê o arquivo pela porta única `arquivo-sessoes.js` e roda o
cérebro `cerebro-pagina-volta.js` no próprio aparelho — mesma situação dos módulos da seção 2 que
"ainda rodam no navegador". A página não calcula nada (a trava `npm run smoke:pagina-volta` reprova
quem pôr conta nela). Passo definitivo: o consumidor da nuvem roda o MESMO cérebro e a página lê o
pacote pronto — sem mudar a casa da conta.
Visibilidade: o `.exe` avisa no `StatusText` se está em PRODUÇÃO ou TESTE (lição do bug de 28/06).
