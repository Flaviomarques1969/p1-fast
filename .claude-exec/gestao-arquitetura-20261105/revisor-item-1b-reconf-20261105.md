# Revisor independente (2º) — reconferência do item 1b (05/11/2026 ~17h37, Agent general-purpose, só leitura) — laudo NA ÍNTEGRA
VEREDITO: REPROVADO

O que reprovo é a catraca reforçada. O conteúdo da linha-unica 9fd5ccf02 confere: os consertos de M1, M3 e PAN_04 estão certos, nas duas telas só mudou comentário e o canal escolhido não mudou. Mas a catraca deu "39 ok, 0 falha" num commit meu com 5 estragos, um deles na tela congelada do iPhone. Como prova de entrada para a F5, ela ainda não serve.

Como provei, sem tocar no repositório:
- Fiz um `git clone --bare --shared` na minha pasta e os commits ficaram só lá. É um desvio do "só git archive", porque precisava de um commit para servir de ref.
- Usei uma cópia da catraca com 3 linhas trocadas (REPO, PASTA e atalho do node_modules).
- No fim, o repositório principal estava como antes: 48 worktrees antes e depois, linha-unica em 9fd5ccf02, worktree linha-unica limpa, nenhuma pasta provas-1b sobrando.
- Não rodei a catraca original na ref real. O 39/0 dela é a rodada de vocês (catraca-1b-3.txt).
- Clone, worktree e cópias já foram apagados.

## ALTO

**A1. Consertos depois da junção: o laudo como fonte libera arquivos do iPhone e do notebook, e a área de cada aparelho só é conferida na junção.**
- As linhas "iPhone (ios/) = oficial" e "notebook = 0d82a2dd8" saem de `checar(J)`, com J = 76ad01ea3 (provas-item-1b.sh:134-139). A ref nunca é comparada com a referência de cada aparelho.
- A regra `no_laudo` casa só pelo nome do arquivo (provas:219). Rodei a mesma função sobre o `git ls-tree` da ref: ela aceita 37 de 2477 arquivos.
  - iPhone: `ios/p1fast-ios/Resources/Cockpit/cockpit-app.html` (tela congelada em 24/06), mais o `cloud-bridge.js` e o `trecho-detector.js` do app.
  - Notebook: `MainWindow.Live.cs`, `RaceBoxBleReader.cs` e `web/teste-aparelhos/api/room.js`.
  - Nuvem e cockpit: `api/video/room.js`, `web/cockpit/main-t3000.js`, `web/cockpit/index-t3000.html`, `src/domain/geo.js`, `src/domain/velocidade.js` e `web/cockpit/gps-fonte-unica.js`.
  - O laudo cita esses nomes como contexto ou risco, não como conserto pedido.
- Caso concreto: commit 9532cebcb na minha cópia, com 5 mudanças.
  - Fonte do HUD do iPhone de 18px para 28px (cockpit-app.html).
  - `WatchdogSemFixMs` de 5000 para 50000 (RaceBoxBleReader.cs).
  - `EVENT_ID` da sala de vídeo de 'p1-teste-aparelhos' para 'p1-teste-aparelhos-2' (web/teste-aparelhos/api/room.js). Com isso notebook, TV e celular caem em salas diferentes, e o tv-video não confere o EVENT_ID.
  - index-t3000.html, que é a página que publica, ganhou um comentário ensinando `?canal=cb-dev-flavio`.
  - `[Fact(Skip=…)]` no PAN_04.
- Resultado: `bash catraca-copia.sh evil --smoke` deu "39 ok, 0 falha", saída 0, das 17:30:42 às 17:34:01. Imprimiu "ok iPhone (ios/) = oficial 72218c08c", "ok notebook … = 0d82a2dd8", "consertos depois da junção (17 arquivos) só no que a fonte acusou" e "teste do notebook (Domain) na ref: 719/720".
- Hoje está limpo: `git diff --name-only 76ad01ea3 9fd5ccf02` dá 13 arquivos, nada em ios/ e, em windows/, só LivePanelTests.cs.
- Mesmo assim, a linha "notebook = 0d82a2dd8 (+ exceção LivePanel.cs)" já não descreve a ref, porque LivePanelTests.cs também difere. O PLANO declara isso; a catraca não.
- Sugestão: rodar `checar` também na ref, com exceção só para os caminhos inteiros dos consertos. O laudo deve virar uma lista de caminhos, e nenhum deles em ios/, windows/ ou web/teste-aparelhos/.

## MÉDIO

**Ma. NÃO ENTRA por conteúdo (2b): a "casa" é o arquivo inteiro do commit, não o que o commit acrescentou (provas:150).**
- 97550d245 nasce da oficial (pai 51f313bdf, avô d1a8aa45d), então carrega a oficial de julho.
- Na saída real, "painel.html 26 … com casa no NÃO ENTRA (69ffaa672, 97550d245)" é falso: nenhum dos dois toca painel.html (`git show --name-only`).
- Essas 26 linhas são a gravação na nuvem da oficial (d1a8aa45d, 11/07). No harness:
  - `sem_casa(J, ['97550d245'])` dá 0 linhas sem casa;
  - linhas acrescentadas pelo próprio 97550d245: 0 de 26.
- A perda está declarada no PLANO (achado b), então o conteúdo está certo. O verde é que vem por cegueira, e o CONTROLE (lista vazia, 30 sem casa) não pega isso.
- Sugestão: a casa passa a ser as linhas acrescentadas por `git show -U0 <commit>`, e o achado b vira exceção declarada.

**Mb. Canal da ponte (2c) e o que sobra do M1.**
- A ponte só avisa: nome fora da regra continua indo para o ao vivo. Isso vale para a página que publica: index-t3000 carrega main-t3000.js, que chama `publishSample` (:1051) e `publishEvento` (:483, :486, :741).
- A régua só lê arquivos que contêm a palavra "cloud-bridge" (provas:166). index-t3000.html tem 0 ocorrências, por isso o caso E4 passou.
- O extrator `[?&]canal=([a-z0-9_*-]+)` tem três pontos cegos:
  - `?canal=cockpit-bubi-dev.flavio` vira `cockpit-bubi-dev` e passa, mas a ponte manda esse nome para o ao vivo;
  - `?canal=Cockpit-Bubi-Dev` não é capturado;
  - `usarCanal('cb-dev-flavio')` não é visto.

**Mc. Teste do notebook (dotnet).**
- "Ignorado" conta como aprovado. A regex lê só "Com falha / Aprovado / Total"; a saída real é "Com falha: 0, Aprovado: 720, Ignorado: 0, Total: 720".
- O arquivo acusado pode mudar por inteiro:
  - a contagem `\bt\(|\bAssert\.` conta também linha comentada;
  - .cs não precisa de controle (provas:373 olha só .mjs).
- Caso: Skip no PAN_04 deu "ok … 719/720" (rodada evil acima).

## BAIXO

**Ba. M3 ainda escapa por variação (iPhone).**
- Numa cópia git archive da ref, `func religarRapido() { self.running = !false; startGps(); if let p = cockpitGpsPublisher { Task.detached { [p] in await p.start() } } }` dá gps-fonte-unica 26 ok / 0 fail.
- "Prova mudada não perde asserção" é cega a `true ||`. No 2º caso, commit b293964f5 (pontoGpsAceito sempre true e 5 asserções do descarte com `true ||`), a prova passou e essa regra deu ok.
- A catraca reprovou por dois outros caminhos: o pacote volta-sozinha não bate com as fontes, porque o gerador carimba gps-fonte-unica.js; e o gps-tv "iPhone descartado" nasceu. Placar: 37 ok, 2 falha, das 17:34:19 às 17:36:17.

**Bb. O controle do pacote (B2) virou tautologia.**
- Mexer no RESULTADO só prova que o JSON.stringify enxerga um número diferente.
- A 1ª rodada (catraca-1b-1.txt) mostrou que mexer na entrada ×(1+1e-12) dava 3/3 iguais.
- Medi a resolução (resol.mjs, entrada inteira ×(1+ε)):
  - 3/3 iguais até ε = 1e-9;
  - 1/3 igual com ε = 1e-8, 1e-7 e 1e-6.
- No stringify, NaN e null saem iguais (campo .partes.motivo).
- Ou seja, "3/3 idênticas" quer dizer idênticas depois do arredondamento; o B1 segue sem controle que o enxergue.

**Bc. Herança item por item.**
- Prova que quebra sem imprimir ✗/FAIL passa como herdada, porque itens_falhos fica vazio (harness H4, com a saída real da pista).
- O tv-video não tem " — " no item, então a conferência de nomes fica vazia para ele.
- Número e parêntese somem do rótulo: "PG com 99 tabelas" e "volta_sozinha excluída no parêntese" passam como herdadas (H5). Hoje isso é mitigado porque mudar a prova exige controle e supabase/ não está entre os aceitos.

**Bd. União.**
- No package.json a régua confere só chaves, não valores: `"smoke:celular-so-transmite": "true"` passa (H2), e essa é a trava citada no CLAUDE.md.
- "Apagou e voltou" funciona (H3 acusa `const CHANNEL_NAME = 'cockpit-bubi-live';`), mas não tem controle próprio.
- O controle da união cobre 2 dos 9 arquivos de união.

**Be. O controle dos consertos usa 6 arquivos das freadas.** Nenhum está em ios/ ou windows/, então ele não exercita o A1.

**Bf. A oficial já está em 1ce74e0ad** (auto-save 17:19:34, só .claude-exec; o diff fora de .claude-exec está vazio). A F5 tem de juntar o topo.

## Algum conserto mudou comportamento além do declarado? Não.

- **cloud-bridge.js:** o canal é o mesmo em todos os casos (canal.mjs, com o trecho real executado à parte, sem rede):

  | ?canal= na página | canal usado |
  |---|---|
  | sem ?canal | ao vivo |
  | cb-dev-flavio | ao vivo |
  | cockpit-bubi-dev-flavio | o próprio |
  | nome com ponto ou maiúscula | ao vivo |

  Só entrou o console.warn. Na Vista Piloto, um nome ruim gera 2 avisos: o do endereço e o do usarCanal da linha 9325.
- **Vista Piloto:** a alegação do commit 9fd5ccf02 se confirma. A tela assina pela ponte (linhas 8179 e 8443); o `CHANNEL` local só alimenta `__cbCanalCfg`, usado como guarda na linha 8425.
- **Provas:** mesma contagem de `t(` (gps-fonte-unica 28 em c1ef0880e e em 9fd5ccf02; pagina-volta 47 e 47) e mesmo resultado na minha cópia (26/0 e 44/0).
- **LivePanelTests:** só o teste mudou. LivePanel.cs:67-68 usa `FormattableString.Invariant`. Na minha cópia, pela fila, `dotnet test` deu 720/720 (17:28–17:29:50).
- **Mockups:** só linhas de comentário.

## Status do laudo anterior

| Achado | Status | Motivo |
|---|---|---|
| M1 | RESOLVE COM RESSALVA | Equivalência retirada; 2 telas corrigidas; aviso no console. Ainda cai no ao vivo, inclusive na página que publica, e a régua 2c é cega (Mb). |
| M2 | RESOLVE | Os 2 arquivos têm o mesmo conteúdo na oficial e em 97550d245 (bfac659180 e 5df99ed06a). As 4 linhas distintas que faltam foram acrescentadas pelo próprio 97550d245. A régua 2b tem ressalva (Ma). |
| M3 | RESOLVE COM RESSALVA | Os 3 casos do laudo reprovam, mas variações passam (Ba). |
| B1 | NÃO RESOLVE | Anotado, por desenho. Resolução medida de 1e-9 (Bb). |
| B2 | RESOLVE COM RESSALVA | O controle existe, mas é tautológico (Bb). |
| B3 | RESOLVE COM RESSALVA | Ver Bc e Bd. |
| B4 | RESOLVE | Sem prune global (provas:378). Ainda faz `worktree add` no repositório principal: se o processo for morto à força, o registro fica. |
| B5 | NÃO RESOLVE | Anotado; vai ao painel da F5. |
| B6 | ANOTADO | Topo da oficial agora em 1ce74e0ad. |
| B7 | ANOTADO | Resultado igual ao do ar nas 3 gravações, até a resolução de 1e-9. |
| PAN_04 | RESOLVE | 720/720. A catraca aceitaria Skip (Mc). |

## Arquivos de prova

Pasta: `/private/tmp/claude-501/-Users-imac-Projetos-P1-Fast/1c14dcba-d4f0-41fd-b05d-ae781d538e40/scratchpad/rev2/`
- `evil-saida.txt` (39/0) e `evil-diff.txt`
- `evil2-saida.txt` (37/2) e `evil2-diff.txt`
- `harness-saida.txt` (H1–H5)
- `resolucao-saida.txt`
- `canal-saida.txt`
- `catraca-copia.sh` (a cópia com as 3 linhas trocadas)
- `harness.py`, `resol.mjs`, `canal.mjs` e `e7.py` (scripts que geraram as saídas)
