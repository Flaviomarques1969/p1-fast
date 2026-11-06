# Revisor independente — item 3 «relógio do GPS em tudo» (06/11/2026)

**VEREDITO: APROVADO COM RESSALVAS** — nenhum bug de gravidade alta. Os critérios 1 e 3 estão atendidos e o 2 também, na página da volta, no replay e na conta. Há duas ressalvas médias para resolver (ou declarar) antes do PACOTE: (a) na nuvem, a escolha da sessão do app e do "dia" ainda usa o relógio do notebook; (b) a TV aberta em DEV passa a PUBLICAR no canal de produção.

Escopo lido: `git diff 16aea9986 286b1ac4e` (29 arquivos) no worktree `relogio-gps`, o PLANO.md (seções «ITEM 3» e «RETOMADA 1106-»), a catraca `provas-item-3.sh`, a migration `0056` (função `volta_sozinha_contexto`), `orquestra.mjs`, o enviador `P1Fast.Cockpit.Upload/Program.cs` e os leitores C# da gravação.
Rodei a catraca, `tests/node-smoke-hora-do-gps.mjs` e três experimentos próprios, todos no scratchpad. Os arquivos estão em
`/private/tmp/claude-501/-Users-imac-Projetos-P1-Fast/b651a041-2118-4aaa-a8e5-07876daf1acb/scratchpad/rev/`.

---

## Achados

### 1. Nuvem: o contexto do banco escolhe sessões candidatas e "dia" pelo relógio do NOTEBOOK — MÉDIA · bug do sistema + régua cega
- `supabase/migrations/0056_volta_sozinha_onde_perdeu.sql:27`: `v_ms := coalesce(t_ini_wall, started_at)` do meta. As linhas `:39/:45` (candidatas `between v_ini - 12h and v_ini`) e `:49/:55` (`pacotesDoDia`/`sessaoDasGravacoes` com `vs.dia = v_dia`) saem desse valor.
- O `t_ini_wall` é o TWall da 1ª linha do .jsonl (`windows/cockpit/P1Fast.Cockpit.Upload/Program.cs:58/73/157`). A orquestra chama o contexto só com o id da gravação (`supabase/functions/volta-sozinha/orquestra.mjs:44`). Já a conta (`web/command-box/cerebro/volta-sozinha.js:171-174`) passou a calcular `inicioMs`/`dia` pela hora do GPS.
- Consequência: na gravação antiga com o relógio errado e o quadro bruto guardado, ou na gravação nova que abriu antes do 1º quadro com UTC (ou que caiu antes de fechar), o JS acerta o dia, mas o banco entrega as candidatas do dia errado → **`sem-sessao`**. Esse é justamente o sintoma que o PLANO cita como motivo do item. Além disso, o `dia` gravado (certo) fica diferente do dia usado para buscar `pacotesDoDia` (errado), e o `resumo_dia` dessa gravação pode misturar saídas de outro dia.
- Prova: `rev/sql-x-js.mjs`. Ele roda a `orquestra.mjs` real com um fetch falso que imita a regra SQL, sobre a fixture 14-19-34:
  - notebook certo: `status=pronta sessao_app=sessao-app-3110 dia(JS)=2026-10-31 | v_dia=2026-10-31`;
  - notebook 5 d 4 h atrás: `status=sem-sessao sessao_app=null dia(JS)=2026-10-31 | v_dia=2026-10-26`.
- Régua: o teste «relógio do notebook 5 d atrás» (`tests/node-smoke-hora-do-gps.mjs:153-165`) só confere `processarGravacao`. Nada testa orquestra + contexto nesse cenário, então esse verde é por cegueira.
- Gravação NOVA que abre já com a diferença conhecida (caso normal com AutoCaptura): o 1º registro é o evento `relogio`, com TWall já corrigido, e o banco acerta.
- Conserto sugerido: passar `p_inicio` (o `r.inicioMs` do JS) para `volta_sozinha_contexto`, ou fazer o enviador gravar `t_ini_wall` pela hora corrigida (InicioWall do .meta.json fechado). As duas saídas exigem PACOTE de nuvem.

### 2. TV em DEV passa a publicar no canal de PRODUÇÃO — MÉDIA · bug do sistema (regra dura do projeto)
- A ponte usa o canal de produção quando a página não traz `?canal`: `web/cockpit/cloud-bridge.js:32` (`return 'cockpit-bubi-live'`). A Vista Piloto em modo TV abre com `?tv=1` (`_design-reference/mockup-command-box-vista-piloto.html:26`) e agora chama `publishReciboTv` a cada 10 s (`:9711-9714`). Essa função não tem trava de canal (`cloud-bridge.js:239`).
- Antes deste item a página só OUVIA o canal. Agora, se alguém abrir a Vista Piloto `?tv=1` no iMac, em DEV, durante um dia de pista real, ela publica `recibo-tv` em `cockpit-bubi-live`, e o notebook de produção grava esses recibos na sessão real. Isso fere a regra da memória do projeto («`cockpit-bubi-live` é PRODUÇÃO — ouvir ok; publicar replay/dev nele NÃO»).
- O padrão "página que publica usa o canal do ar por padrão" já existia no cockpit web. O que é novo é a TV virar publicadora.
- Nenhuma prova cobre isso.
- Sugestão: só publicar o recibo quando a página estiver servida pela origem da TV do box no ar, ou exigir um sinal explícito (`?recibo=1`), ou recusar `publishReciboTv` em `cockpit-bubi-live` fora dessa origem.

### 3. Atraso do Bluetooth acima de 2 s é tratado como "pulo do relógio do notebook" — BAIXA/MÉDIA · bug do sistema
- `windows/cockpit/P1Fast.Cockpit.Domain/RelogioGps.cs:112`: quando `dif < maior − 2000` a janela é zerada. Um aviso BLE que chega com 2,5 s de atraso basta para zerá-la e baixar a diferença aprendida em 2,45 s. Uma fila drenando mantém o relógio corrigido errado durante toda a drenagem.
- Os pontos de GPS NÃO são afetados (usam a UTC do quadro). Motor, eventos e o próximo evento `relogio` saem carimbados até 2,45 s adiantados em relação ao GPS.
- Prova: `rev/cs/Exp` (cópia do Domain no scratchpad):
  - `A) diferença antes=-50 ms | depois da rajada atrasada=-2500 ms | erro=-2450 ms`;
  - `backlog drenando 60 quadros: pior erro = 2450 ms`;
  - volta ao normal no 1º quadro em dia.
- Sugestão: detectar o pulo do relógio do Windows pelo relógio monotônico (delta parede × delta Stopwatch), e não pela queda de `dif`. Outra saída: exigir que a queda se repita em N quadros.

### 4. A diferença aprendida nunca expira — BAIXA · bug do sistema
- `MainWindow.Live.cs:44` cria UM `RelogioGps` por janela, e `TemDiferenca` não volta a falso nunca (`RelogioGps.cs:57/60`). O comentário da classe (`:26`) ainda diz "uma instância por conexão".
- Cenário: o Windows acerta a hora com o RaceBox desligado, e o RaceBox volta SEM UTC válida. Os fixes saem pelo iTOW + diferença velha (124 h de erro) e vão ao canal com `relogio:'gps'`. Uma sessão aberta nesse momento nasce com id, InicioWall e TWall 124 h no futuro, e o 1º evento `relogio` diz `fonte:'gps'`, de modo que o leitor confia. `_abriuSemDiferenca` é falso, então o início não é corrigido no fechamento.
- Prova: `rev/cs/Exp`, cenário B: `id=sessao-2026-11-05T18-35-23-670 (data real = 2026-10-31)`, `reg 1 evento ... "fonte":"gps","diferencaMs":446399950`, `reg 2 gps TWall−real=124,0 h`.
- Na prática a AutoCaptura atenua: só abre com ≥ 15 km/h, quando a UTC normalmente já é válida.
- Sugestão: invalidar a diferença quando o desvio parede × monotônico mudar, ou quando ficar N s sem UTC.

### 5. O leitor da gravação nova depende da ordem do Seq — BAIXA · bug do sistema
- `web/command-box/cerebro/hora-do-gps.js:89` só soma a diferença às linhas com `Seq < seqGps`. Um fix carimbado ANTES de a diferença existir, mas escrito DEPOIS do evento `gps`, fica no relógio do notebook. Isso acontece com avisos concorrentes, porque o leitor entrega fora do lock (`RaceBoxBleReader.cs:271/277`) e motor e GPS escrevem de threads diferentes.
- Prova: `rev/corrida.mjs` → `Seq 4 hora − U = -124.0001 h`, enquanto os vizinhos Seq 3 e 5 ficam em 0 h.
- Sugestão: gravar no próprio .jsonl, por linha de GPS, a chave `relogio` (o canal já leva `["relogio"]`; o `Dados` do disco não leva).
- Relacionado: o vídeo e o trecho de antes do GPS usam só a 1ª diferença (`hora-do-gps.js:66/96`). Se o Windows acertar a hora no meio da sessão, os vídeos depois do acerto ficam deslocados pelo tamanho do pulo.

### 6. A nuvem não registra em que relógio a conta foi feita — BAIXA · rastreabilidade
- `volta-sozinha.js:31` continua com `VERSAO = 'volta-sozinha/2'`, embora a conta mude o resultado com o mesmo dado (ideal de 31/10: 154,942 → 155,920). O `info.relogio` não chega ao banco: a orquestra monta `resultado` campo a campo (`orquestra.mjs:37-41`) e o `pacote` não tem `relogio`.
- Na nuvem, um pacote antigo (relógio do notebook) e um novo (GPS) ficam indistinguíveis, e o `resumoDoDia` mistura os dois se 31/10 for reprocessado só em parte.
- Sugestão: subir para `/3` ou pôr `relogio` no pacote. Isso conversa com a decisão do painel «reprocessar 31/10 × não».

### 7. A validade da UTC ignora as confirmações de data/hora — BAIXA · endurecimento
- `RaceBoxUbxParser.cs:119` (e o JS `hora-do-gps.js:33`) só olham a validade @11 & 7. O byte @22 (Date/Time flags: bit 5 = confirmação disponível, bits 6-7 = data/hora confirmadas) vale `0xEA`/`0xFA` em 38.318 de 38.318 quadros de 31/10 (script inline nesta revisão). Exigir esses bits não custa nada no dado real e protege de uma hora só de RTC num início a frio.
- NÃO conferido em início a frio (não há gravação desse caso).

### 8. Leitores C# do notebook seguem no TWall cru — BAIXA · fora do escopo declarado
- `SessaoReplay.cs:158` (replay no notebook) e `SessionIntegrity.cs:72-84` (conferência pós-pista) não aplicam a regra `Seq < seqGps`. Numa gravação nova que abriu antes do 1º quadro com UTC, eles veem o salto de dias como lacuna/duração. Declarar no PACOTE.

### 9. O recibo pode se perder ou ser recusado inteiro — BAIXA · bug do sistema
- `cerebro-tv-sinal.js:123` zera a janela no `recibo()`, antes de saber se `publishReciboTv` conseguiu enviar (ela devolve false com o canal fora do ar). Esse período some.
- `ReciboTv.cs:101`: uma TV com o relógio errado em mais de 1 dia faz o recibo inteiro ser recusado, inclusive a parte do atraso relativo, que ainda seria válida.

### 10. Catraca — BAIXA · régua
- Seção 2 ("citado num teste mudado"): mede só se o NOME aparece num teste mudado, o que vale até para um comentário. Isso não é cobertura.
- M6 é conferência de hash do pacote (útil), não mutação de comportamento.
- Contagem vazia «()» na saída: confirmada como cosmética. O veredito sai do código de saída e do trx. Os filtros de "motivo errado" (CS*, módulo/sintaxe) funcionam.
- O ponto cego real é o do achado 1 (orquestra + contexto não testados com o relógio errado) e do achado 2 (nenhuma trava de "DEV não publica em produção").

Conferido e sem achado:
- O recibo não abre sessão, não segura a sessão aberta, não esconde lacuna e não estica a duração (`SessionRecorder.cs`, linhas de Gravar: `seguraSessao`, `_ultimoMono`).
- O canal só aceita `recibo-tv` do próprio topic, e topic nulo é recusado.
- Lock: `_liveRecLock` → `_lock` sem caminho de volta, sem risco de travamento.
- A chave `relogio` no canal é aditiva e passa por `pontosDoGps` (não há leitor com lista fechada de chaves).
- Gravação antiga sem quadro lê igual a antes (`twallDe` equivale à expressão anterior; volta-sozinha 111/111 sem RawHex).
- A conta mora na casa `hora-do-gps.js`. A tela só aplica o resultado e manda o recibo pela ponte; não abre conexão própria.

---

## Números conferidos

| Número | Resultado | Como conferi |
|---|---|---|
| 38.318 pontos com RawHex, todos com validade 0x37 | **BATEU** | Decodificador próprio `rev/conferir.py` sobre `voltas-bubi-20261031/fonte` (3 arquivos) |
| 23.838 pares com pico (notebook) × 5 (UTC do GPS) | **BATEU** | Mesmo script, mesma definição (>30 km/h; dist/dt × média de kmh > 20 ou dt ≤ 0), distância haversine própria: 23.838 e 5 em 36.650 pares; smoke deu 2996+14124+6718 e 0+0+5 |
| UTC do 1º quadro da fixture `QuadrosReais3110.cs` = 1793456723720 | **BATEU** | 1º hex da fixture e Seq 8722 da fonte = 1793456723719,5066 → arredonda para …720 |
| Domain 763/763 | **BATEU** | Minha rodada da catraca (06/11 02:39): «Domain 763 passaram, 0 falha»; ReciboTvItem3Tests 32/32, RelogioGpsItem3Tests 11/11 |
| Smoke inteiro 94/96, falham schema-parity e tv-video (iguais na base) | **BATEU** | Mesma rodada: «94/96 verdes», as 2 como herdadas, «nenhuma regressão» |
| Catraca 64 ok, 0 falha | **BATEU** | Minha rodada (SAIDA=0) |
| Trechos máx 0,090 × 0,913 s; ideal 155,920 × Doppler 156,181; notebook 154,942 | **BATEU** | `node tests/node-smoke-hora-do-gps.mjs` = 36/36 |
| Pacote da nuvem = fonte | **BATEU** | sha256 das 19 fontes do cabeçalho iguais; corpo regerado agora com esbuild@0.28.2 idêntico byte a byte (cmp) |

## O que não consegui verificar e por quê
- **Recibo de ponta a ponta no Supabase Realtime de verdade** (formato do envelope de broadcast que chega ao C#): proibido tocar a nuvem nesta revisão. Só existe a prova com socket falso.
- **Função SQL `volta_sozinha_contexto`**: lida e imitada em JS (achado 1). Não rodei em Postgres.
- **Bluetooth real do Windows** (avisos concorrentes, picos de atraso): achados 3 e 5 vêm de leitura do código e de experimento com a classe do Domain, não do aparelho.
- **Comportamento da validade num início a frio do RaceBox** (achado 7): não há gravação desse caso.
- **Gravações de 05/11 na nuvem com o relógio 5 dias errado** (alcance real do achado 1): conferir exigiria ler a nuvem.

## Estado do worktree no fim
`git -C /Users/imac/Projetos/p1fast-worktrees/relogio-gps status --short` → vazio. `ls node_modules` → «No such file or directory».
O link temporário foi criado e apagado na mesma linha de comando. Nenhum arquivo do projeto foi editado: escrevi só este laudo e o material do scratchpad.
