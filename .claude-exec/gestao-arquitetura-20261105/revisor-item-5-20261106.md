VEREDITO: APROVADO COM RESSALVAS — nenhum defeito grave; 1 defeito médio (motivo «sem-rede» inventado quando o plano está pendente) e 5 baixos/latentes; os números do PLANO batem com a fonte.

# Laudo do revisor independente — item 5 «painel do Bruno» (06/11/2026)

Escopo revisado (só leitura): branch `claude/painel-bruno-20261106`, ponta `ef5a45490`, base `0a654d6ec`
(1 commit, 10 arquivos, nada no remoto: `git branch -r --contains ef5a45490` vazio; worktree limpo);
o instalador `.claude-exec/ponte-painel-bruno/painel-bruno.cmd` (comparado com `ponte-acelerar-rolar/acelerar-rolar.cmd`)
e o cartão; a catraca `provas-item-5.sh` + rodadas 1 e 2; o PLANO (seções «ITEM 5»); a peça `item5-prova-real-ficha/`;
os leitores do `.jsonl` e da `sessao_meta` (web/, supabase/, windows/).

O que eu rodei, numa cópia própria em
`/private/tmp/claude-501/-Users-imac-Projetos-P1-Fast/04d57f4c-0489-4fd1-aa7d-770beb33c513/scratchpad/revisor5/`
(`git archive ef5a45490`, nunca no worktree):
- `dotnet test` do Domain: **824 passaram, 0 falharam** = os 822 do item + 2 testes meus (`RevisorItem5Tests.cs`, só na cópia).
- Peça da prova real contra o Domain da cópia: **22 ok, 0 falha, RESULTADO: APROVADO**.
- Tela da UI compilada no Mac (molde `compilar-ui-item3`): **0 Warning(s), 0 Error(s)**.
- Bloco PowerShell do instalador extraído do próprio `.cmd` e rodado no `pwsh` em 2 pastas (achado 4).
- Uma leitura SELECT na nuvem (MCP, projeto fvhwltzhytpnhlqbttmd, só leitura) do envelope 9503f43b.

## Achados

**1. Motivo «sem-rede» inventado quando o plano do dia está PENDENTE e a barra ainda está vazia** — MÉDIA — defeito do SISTEMA
(e a régua não vê).
- Onde: `windows/cockpit/P1Fast.Cockpit.UI/MainWindow.Live.cs:786`
  `_liveRecorder?.DefinirPlano(emVigor, emVigor is null ? leitura.Motivo : null)` + `P1Fast.Cockpit.Domain/SessionRecorder.cs:308`
  `_motivoSemPlano = plano is null ? (motivoSemPlano ?? MotivoSemPlano.SemRede) : null;`
- Situação: o 1º plano do dia é aprovado no celular mais de 3 min depois de o carro sair (`TrocaPlanoStint.JanelaSaida`) com o
  programa já aberto. A leitura TEM plano (`leitura.Motivo == null`), mas ele fica pendente (`Atual` continua null). A tela passa
  `DefinirPlano(null, null)` e o gravador escreve o motivo padrão **«sem-rede»**. A rede respondeu: o motivo é inventado, contra o
  critério 1 do PLANO («plano null COM o motivo… nunca inventado»). A ficha na nuvem sai com `plano_motivo = "sem-rede"`.
- Prova: teste `R1_plano_pendente_com_barra_vazia_vira_motivo_sem_rede` na minha cópia (mesmas chamadas das linhas 782–786):
  **passa**, ou seja, o 2º evento 'plano' da gravação sai com `motivo = "sem-rede"`.
- Por que a catraca não pega: a régua da tela (seção 7, `em_vigor`) só confere o 1º argumento do `DefinirPlano` (Atual ou null).
  O teste G6 cobre o pendente só com uma barra que já tinha plano (`Atual` não nulo). A mutação M11 testa o caminho inverso.
- Conserto sugerido (1 linha + contrato): plano lido e pendente → motivo próprio (por exemplo `plano-pendente` em
  `MotivoSemPlano` e no parágrafo do CONTRATO_DADOS), e um teste no molde do G6 com a barra vazia.
- Frequência: baixa (o celular costuma aprovar na saída, e aí o plano entra na hora). Não perde dado nenhum, só deixa o
  diagnóstico errado.

**2. O plano em vigor nunca expira: programa aberto de um dia para o outro grava com o envelope de ONTEM** — BAIXA — SISTEMA.
- Onde: `P1Fast.Cockpit.Domain/TrocaPlanoStint.cs:44/71` (`Atual` só muda quando um plano novo entra; leitura vazia ou
  «fora-do-dia» = mantém) + `MainWindow.Live.cs:785–786`.
- Prova: teste `R2_dia_seguinte_sem_plano_novo_gravacao_leva_o_envelope_de_ontem` na minha cópia **passa**: leitura de 01/11
  dá `fora-do-dia`, mas a gravação de 01/11 fecha com `EnvelopeId = 9503f43b` (plano de 31/10). Isso junta na nuvem
  gravações de dias diferentes pelo mesmo envelope.
- Contexto: hoje só acontece se o cockpit ficar aberto atravessando a meia-noite. Mas o próprio item 5 agora impede o notebook
  de dormir com o cockpit ao vivo, o que torna isso um pouco mais provável. A barra já tinha esse comportamento antes. Conferido
  na nuvem: 9503f43b ainda é o último envelope do carro (`max(created_at)` = 2026-10-31 13:56:29).
- Conserto sugerido: o gravador não leva um `Atual` cujo dia (`EnvelopeCriadoEm` pela hora do GPS) não é o de hoje.

**3. Evento 'plano' que falha na escrita nunca é regravado, e o meta.json diz um envelope que o .jsonl (e a ficha) não tem** —
BAIXA — SISTEMA.
- Onde: `SessionRecorder.cs:267` (`_chavePlanoGravada = chave;` antes da escrita), `:269` (`_ultimoPlanoDaSessao = p` antes da
  escrita) e `:294` (`try { _store.Gravar(reg) } catch { _dropped++ }`).
- Efeito: uma falha passageira de disco exatamente nesse registro deixa a gravação inteira sem o evento. O `.meta.json` fechado
  leva `EnvelopeId`, mas a subida lê o `.jsonl` (`PlanoNaGravacao.Resumir`) e a ficha sai sem `envelope_id`. O 'relogio' do
  item 3 tem o mesmo molde (`MarcarRelogio`).
- Prova: só leitura do código, sem teste (o caso exige um store que falha numa escrita só).

**4. A conferência do instalador libera o fechamento quando não acha a pasta (colchete no caminho do usuário, outro usuário,
acesso negado)** — BAIXA — SISTEMA (latente).
- Onde: `.claude-exec/ponte-painel-bruno/painel-bruno.cmd:70`: `Get-ChildItem -Path $d … -ErrorAction SilentlyContinue`,
  `Test-Path $l`, `Get-Item $l`. Todos usam `-Path`, que trata `[` `]` como curinga.
- Prova (pwsh 7.6.2 no Mac, bloco extraído do próprio `.cmd`; a mesma gravação viva em 2 pastas):
  `USERPROFILE=…/home normal` → `GRAVANDO sessao-viva` + `CONFERIDO`;
  `USERPROFILE=…/home [colchete]` → **só `CONFERIDO`**, e o instalador seguiria para o taskkill com a gravação aberta.
- Hoje não acontece: o notebook usa `C:\Users\flavi` (relatório `p1fast-ponte-notebook/recebidos/20261105-174819.txt`, linha 12).
  O mesmo vale para o instalador rodado com outro usuário (`USERPROFILE` diferente) e para a pasta com acesso negado: os três
  caem em «nenhuma gravação viva». Conserto: `-LiteralPath` nas três chamadas.
  A catraca encoda «sem pasta → CONFERIDO» como esperado, então não vê o caso.

**5. A régua do instalador prova a gravação viva por construção, não pelo jeito do Windows** — BAIXA — RÉGUA.
- Onde: `provas-item-5.sh`, seção 9 (`pasta(...)`: copia o `.jsonl` e põe a hora de modificação com `os.utime(j, (t0, t0))`)
  e `pwsh` 7 no Mac (APFS).
- O que fica sem prova:
  - (a) O gravador real mantém o `.jsonl` aberto (`FileSessionStore.Gravar`, StreamWriter persistente) e a regra usa
    `LastWriteTime` < 2 min. No NTFS a hora de modificação de um arquivo aberto pode atrasar. Indício A FAVOR no relatório
    real de 05/11: às 13:46:51 (relógio do notebook) a gravação `sessao-2026-10-31T16-45-17` (aberta 13:45:17) aparecia no
    `dir` com 13:46, ou seja, a hora andou com o arquivo aberto (provável efeito do `Flush(true)` a cada 10 registros).
    Mesmo assim isso não foi provado por mais de 2 min.
  - (b) O notebook roda o Windows PowerShell 5.1 (`powershell`), não o pwsh 7.
  - (c) O invólucro cmd (já declarado no PLANO).
- Sugestão: provar no notebook com uma gravação aberta há mais de 3 min. Ou trocar o sinal por um que não depende de hora:
  tentar abrir o `.jsonl` com `[IO.File]::Open($l,'Open','Read','Read')` dá erro de compartilhamento enquanto o cockpit escreve
  (o gravador abre com `FileShare.Read`) e passa numa órfã de queda.

**6. Partes da tela que a catraca prova só pelo texto, não pelo comportamento** — BAIXA — RÉGUA (declarar).
- A seção 7 confere que `SegurarWindowsAcordado(true/false)`, os dois `UnhandledException` e o `Encerrar("erro")` ESTÃO no
  código. Não prova que funcionam.
  - `SetThreadExecutionState` (`MainWindow.Live.cs:123/359/374`) só impede o sono por inatividade. Tampa fechada, botão de
    energia e bateria crítica continuam dormindo. O cartão diz «o notebook não dorme com o cockpit ao vivo», o que promete mais
    do que o código faz. Além disso o `ES_DISPLAY_REQUIRED` mantém a tela acesa o tempo todo com o carro parado (gasta bateria).
  - Em WinUI 3, erro nativo do XAML, StackOverflow e FailFast não passam por `App.xaml.cs:26–28`.
- Nada disso é defeito do código: é o limite do que o Mac prova. Sugiro declarar no PACOTE junto com o «invólucro cmd».

**7. A peça calcula a «hora do GPS» com o relógio verdadeiro, não com o `RelogioGps` da tela** — BAIXA — RÉGUA (informativo).
- Onde: `item5-prova-real-ficha/Program.cs`, `Ler()`: `long agora = agoraPeloNotebook ? Notebook() : Real();`
- Efeito: o C3 «pela hora do GPS» acerta por construção, e a passagem do relógio do notebook para o do GPS no começo do dia não
  é exercitada pela peça. A conversão em si é coberta pelo teste `I5_R1` e pela régua de texto da seção 7, e o efeito na tela é
  só passageiro: 1 evento «fora-do-dia» até a 1ª leitura com a diferença aprendida, depois o envelope. Não muda o veredito.

## Itens do pedido conferidos sem defeito
- **Plano gravado errado:** a tela passa o plano DA BARRA (`_trocaPlanoStint.Atual`), nunca o lido cru (linhas 140, 759, 785–786).
  O pendente só entra quando vai para a barra. A troca no meio vira evento na hora (`DefinirPlano` → `MarcarPlano` sob `_lock`).
  A gravação nova escreve o evento no Seq 2 (depois do 'relogio'): confirmado na peça para as 3 gravações.
- **«Do dia» pelo relógio do notebook:** o único caminho da tela é `LerAsync(..., agoraIso)` com `_relogioGps.AgoraMs()`.
  `DaRespostaNuvem`/`BuscarAsync`/`BuscarBarraAsync` sem hora não têm chamador fora dos testes (`git grep`). Antes do 1º quadro com
  UTC o `AgoraMs()` é o relógio do notebook: inevitável e passageiro (ver achado 7).
- **Leitores antigos do .jsonl:** página da volta (`cerebro-pagina-volta.js` `pontosDaGravacao`: só `Tipo==='gps'`), volta-sozinha
  (`pontos` exige lat/lng; o evento não tem), `hora-do-gps.js` (só lê o evento 'relogio'), replay da TV (`replay-tv.js` →
  `pontosDaGravacao`), `SessaoReplay.cs` (só `gps`/`t4000`), `auditor-sessao-dumps.mjs` (só `gps`), `ResumirSessao`/`ListarSessoes`
  (tolerantes). Nenhum quebra. As migrations 0055–0057 só leem `carro_id`, `t_ini_wall`, `started_at` da `sessao_meta`, e
  `arquivo-sessoes.js` só lê `n_gps`, `started_at`, `t_fim_wall`.
- **Subida:** as chaves novas só entram com evento (`PreencherMeta` sai cedo sem evento), e a gravação antiga sobe igual (catraca:
  «sem-leitor» sem nenhuma chave nova). Não duplica: a parte 0 é única por `UNIQUE(sessao_id, parte)` e a sessão já completa é
  pulada. O envelope é imutável (o celular só faz POST: `StintRepository.swift:727`, `configuracao-stint.js:208`), então a
  chave por `EnvelopeId` é segura.
- **Erro que trava:** `EncerrarGravacaoPorErro` espera no máximo 2 s pela trava externa. Toda chamada da tela pega a trava externa
  antes da interna, então não há impasse. `Encerrar` não lança. `SalvarAprendizado`/`SalvarLuzMarcha` têm try/catch, então o
  `StopLive` chega ao `SegurarWindowsAcordado(false)`. O liga e o desliga rodam na mesma thread da UI, e se o processo cair a
  trava cai junto.
- **Instalador:** `setlocal EnableDelayedExpansion` existe (linha 6), então `!GRAVANDO!` sai certo dentro do bloco. Os parênteses
  do PowerShell estão entre aspas. PowerShell que não roda = sem «CONFERIDO» = recusa (fecha com segurança). Simulada
  (`Sim:true`) não recusa. A órfã velha de queda não recusa. O diff contra o `acelerar-rolar.cmd` é só cabeçalho, título,
  `BR`, linha do relatório, recado da demonstração e o bloco de recusa (linhas 61–85), antes do 1º `taskkill` (linha 92).
  Cartão: `href="painel-bruno.cmd"`, `download="P1Fast-painel-do-bruno.cmd"`, coerente com o texto.

## Conferência dos números do PLANO contra a fonte
| Número do PLANO | Fonte que conferi | Bate? |
|---|---|---|
| Domain 822/822 | meu `dotnet test` na cópia de ef5a45490: 824 = 822 + 2 meus, 0 falha | sim |
| testes do item 19/19 (12 Fact + 7 InlineData) | contagem no `PlanoNaGravacaoItem5Tests.cs` + execução filtrada: 19 passaram | sim |
| peça 22/0 | meu `dotnet run` da peça contra o Domain da cópia: «22 ok, 0 falha · RESULTADO: APROVADO» | sim |
| 6333 / 21026 / 10959 pontos | contei `Tipo=='gps'` nos 3 JSON de `voltas-bubi-20261031/fonte/` (e `n_gps` da parte 0 é igual); t4000 = 0 nos três | sim |
| leituras 694 sem-envelope + 150 com plano; tarde 52 | saída da minha rodada da peça | sim |
| envelope 9503f43b-a02d-4186-b65a-2016f4d31f50, created_at 2026-10-31 13:56:29.959007+00, sessao_id null | SELECT na nuvem (só leitura, MCP, 06/11) e `envelope-9503f43b.json` idênticos | sim |
| piloto 0bcf68ea-1898-474f-ae18-a51002e937c2 = «Bubi Marques» | mesmo SELECT, `join pilotos` | sim |
| voltas 5, paradas [], tipoPneu semi-slick 195/50 r15 | mesmo SELECT | sim |
| catraca 99 ok / 0 falha (rodada 2) e 91/8 (rodada 1) | `grep -c '^ok '` / `'^FALHA'` nos 2 .txt: 99/0 e 91/8 | sim |
| 10 arquivos, 1 commit, nada no remoto | `git diff --stat`, `git rev-list`, `git branch -r --contains` | sim |
| UI compila 0 aviso 0 erro | minha compilação com o molde `compilar-ui-item3` | sim |
| achado fora do escopo: Upload conta `"Tipo":"motor"`, gravador escreve `"t4000"` | `Upload/Program.cs` (contagem de `nMotor`) × `SessionRecorder.Motor` → `Gravar("t4000")`; 31/10 sem t4000 = sem exemplo real | sim (como o PLANO corrigiu) |

## O que NÃO consegui verificar, e por quê
- **Comportamento no Windows:**
  - o `SetThreadExecutionState` de fato segura o sono;
  - o `Application.UnhandledException` do WinUI dispara nos erros reais da tela;
  - o `LastWriteTime` do NTFS anda com o `.jsonl` aberto por mais de 2 min;
  - o Windows PowerShell 5.1 e o invólucro cmd (`for /f`, `if`, `goto`) se comportam como o pwsh 7.

  Motivo: só existe Mac aqui. Tenho indício a favor do NTFS (achado 5), não prova.
- **A tela WinUI de verdade:** só compilei com stubs (a mesma receita da catraca), sem rodar a interface.
- **Não rodei a catraca inteira de novo** (≈12 min, e ela usa `git worktree add` no repositório, que é escrita). Conferi a saída
  da rodada 2, que roda sobre a versão atual da catraca (catraca 06:29 < rodada 06:30), e refiz por fora as partes de maior
  peso: Domain, peça e compilação da tela.
