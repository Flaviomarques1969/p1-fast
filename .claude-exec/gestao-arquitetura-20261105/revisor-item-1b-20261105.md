# Revisor independente — item 1b (05/11/2026 ~16h55, Agent general-purpose, só leitura) — laudo NA ÍNTEGRA
VEREDITO: APROVADO COM RESSALVAS

Nenhum achado ALTO. Os 4 aparelhos batem com a referência e os números alegados se confirmam. Os achados médios estão em uma alegação de equivalência que é falsa, em uma diferença que ninguém listou e em pontos cegos da régua.

Só leitura. As árvores ficaram em cópias `git archive` na minha pasta temporária, que já apaguei. A worktree segue limpa (`git status` vazio), o repositório principal está igual ao do início e há 48 worktrees, antes e depois da catraca.

ACHADOS MÉDIOS
M1. cloud-bridge.js: a "equivalência das 5 linhas" é falsa.
- A oficial aceitava qualquer `?canal=`. O `CANAL_VALIDO` da pista só aceita `^cockpit-bubi-[a-z0-9-]{1,40}$`. Qualquer outro nome cai em silêncio no `cockpit-bubi-live`, que é PRODUÇÃO.
- O canal de desenvolvimento documentado é `cb-dev-flavio`: 33 ocorrências. `node -e` com essa regex dá `cb-dev-flavio → false`.
- A tela da oficial `_design-reference/mockup-command-box-comparar-voltas.html` (linhas 211 e 263) só ouve pela ponte e manda testar com `?canal=cb-dev-flavio`. Na linha única, esse teste ouve produção.
- Risco maior: `web/cockpit/main-t3000.js` (publishSample/publishEvento, aberto por `index-t3000.html`) com um `?canal=` fora do padrão publicaria em produção. Não achei ninguém usando assim hoje (suposição de risco, não de uso).
- A catraca autoriza a falta dessas 5 linhas (`EQUIV`, provas-item-1b.sh:28-33).

M2. Uma diferença ficou sem estar listada: a área do notebook perde o que a oficial tinha do RawHex/rumo do RaceBox.
- Isso entrou na oficial pelos auto-saves 1a66a8f7d e abd39fa26, de 26/10, em `RaceBoxBleReader.cs` e `MainWindow.Live.cs`.
- Sair está coerente com o NÃO ENTRA "quadro UBX bruto 97550d245". Mas nem o PLANO nem a mensagem de d965d3e6d listam isso.
- PLANO.md:161 atribui o lado da oficial a "05/07 limites da Garagem". Só a683e1cbd é de 05/07; os outros dois são de 26/10.
- A regra de NÃO ENTRA da catraca olha só a ancestralidade dos commits (`merge-base --is-ancestor`). Conteúdo que entrou por auto-save passa sem ser visto; aqui saiu por acaso, porque windows/ é inteiro do notebook.

M3. A regra "consertos só onde a fonte acusou" aceita QUALQUER edição nas provas que reprovaram na junção.
- São 6 arquivos, incluindo schema-parity, tv-video e volta-sozinha. Afrouxar uma prova passa.
- Os 6 controles cobrem só os 3 afrouxamentos do iPhone. Provei dois casos verdes por cegueira, numa cópia minha, com `node tests/node-smoke-gps-fonte-unica.mjs` dando 26 ok / 0 fail:
  (a) um `func startSemChave(){ running = true; startGps(); pub.start() }` fora de `start()` passa;
  (b) `cockpit-app.html` importando `./gps-fonte-unica.js` sem o arquivo existir passa (a trava de arquitetura também: 44/0).
- O código atual está correto (ver item 4). O ponto cego é da régua.

ACHADOS BAIXOS / RÉGUA
B1. Contas de distância: não dão o mesmo número exato, só o mesmo depois de arredondar.
- Antigo: `111320*Math.cos((lat*Math.PI)/180)`. Casa única: `Math.cos(lat*D2R)`. Em 2.000.000 de latitudes de Brasília, o argumento muda em 389.695 e o kLng muda em 44.859 (1 casa decimal na 16ª posição).
- O pacote também troca `distMeters` (sqrt) por `distanciaPontos` (hypot).
- As contas de velocidade (3,6) são idênticas, porque a ordem das operações é a mesma.
- Na prática as 3 gravações saem iguais, mas um empate exato num limite pode virar.
B2. O controle "×(1+1e-12)" existe só no texto do PLANO:266, não na catraca (`grep 1e-12` acha só o PLANO). Reproduzi por fora e ele funciona.
B3. A herança das falhas é julgada prova por prova, não item por item dentro da prova.
- schema-parity reprova 4 itens na linha e 3 na oficial. O item a mais ("faltam no GRDB: volta_sozinha") vem da pista, então está certo desta vez.
- A união é conferida por conjunto de linhas, sem olhar o que cada lado apagou e sem controle que prove que ela reprova. Conferi à parte, contando repetições: nenhuma linha apagada por um lado voltou.
B4. A catraca não usa só cópias.
- Faz `git worktree add` no repositório principal e `git worktree prune` global no fim. O prune apagaria registros parados de outras sessões.
- Hoje não há nenhum (`git worktree prune --dry-run` vazio).
B5. api/video/room.js virou uma união que se contradiz: o comentário da oficial diz "o Box (owner) inicia a gravação", e a pista tirou o `is_owner` do Box (`canSend:false`).
- Se publicado, a gravação na nuvem pode falhar (suposição sobre a Daily).
- Hoje o backend é o do fam-racing (web/teste-aparelhos/api/room.js:14), não verificado no ar.
B6. A oficial já andou para 1d614082e (auto-save 16:21). Só tem papéis em .claude-exec; a F5 precisa incluí-lo.
B7. O pacote volta-sozinha da linha não é o do ar byte a byte.
- Traz src/domain/geo.js, src/domain/velocidade.js, web/cockpit/geo.js e web/cockpit/velocidade.js, e as versões da oficial de trecho-detector.js e chegada-gps.js.
- Está listado. Mas o próximo deploy dessa função leva essa diferença, com equivalência provada só em 3 gravações.

POR ITEM
1. CONFERIDO.
- d965d3e6d tem como pais 72218c08c e 0d82a2dd8. 76ad01ea3 tem d965d3e6d e 20634e1c6. c1ef0880e tem 76ad01ea3.
- `git log c1ef0880e ^ofi ^note ^pista` = só os 3 commits.
- freadas (2 commits) e tv-box-e2 (7) ficaram fora. A TV até 30/10 (b0c3f1d2a, coluna do mapa SEGURADA) entrou pela pista; isso está declarado.
2. DIVERGE (só o M1). Todo o resto confere:
- ios/ vazio.
- windows/ e web/teste-aparelhos diferem do notebook só em LivePanel.cs.
- supabase/ e api/: os dois lados mudaram arquivos diferentes, salvo room.js, que é a união.
- package.json: 65 chaves, 94 provas, 0 perdidas, 0 repetidas. Só a chave `smoke` muda de valor.
3. CONFERIDO COM RESSALVA (B1).
- Os 6 trechos (em 5 arquivos) importam e carregam no Node.
- O p1box-tv segue os imports relativos de `src/`, e a prova montar-p1box-tv passa.
4. CONFERIDO. As provas mostram PENDENTE, conforme alegado.
- start() barra na chave (:177) antes de `running = true` (:182) e antes de `pub.start()` (:203).
- `publish` só roda com `running` ligado (:425 e :434-440). `running` é private(set).
- CapturaDoCelular.swift:50 = soTransmite.
- ios/ de 8e82a251c (o app instalado) = ios/ de 72218c08c.
- Os controles reprovam e passam como dito, mas a régua tem os pontos cegos do M3.
5. CONFERIDO. Foi o PLANO que me levou a essa conferência, não a catraca.
- Regerado offline = byte a byte (sha256 970f6f68…).
- A conta do pacote do ar × a do novo nas 3 gravações de 31/10 (status "pronta") dá o MESMO resultado nas 3.
- O controle de 1e-12 é acusado, mas não está na catraca (B2).
- Que o pacote de 20634e1c6 é o publicado: NÃO VERIFICADO no ar. Pela origem: PACOTE-onde-perdeu, v2 MIGRADO 01/11.
6. CONFERIDO.
- 92/94 na linha. Nas minhas cópias deu 90/94; as 2 a mais dependem do git e passaram rodadas na worktree, só leitura.
- schema-parity reprova nas 3 pontas.
- tv-video tem a mesma falha (versão 3 do servidor) no notebook e na pista; a oficial não tem essa prova.
7. CONFERIDO.
- Linha 719/720, oficial 410/411, a mesma PAN_04. LivePanelTests.cs é o mesmo arquivo (a20323b4) nas 3 pontas; LivePanel.cs da linha = o da oficial (e8f27bae).
- Ressalva: o notebook 0d82a2dd8 passa 720/720. A falha é da oficial, mas é nova em relação à referência do notebook (só no programa de demonstração).
8. CONFERIDO (sem rodar o xcodebuild).
- project.yml:40 e pbxproj:847 apontam só para `../p1fast-core`.
- 0 scripts de build, 0 atalhos de pasta. Única dependência de fora é o GRDB pelo gerenciador de pacotes.
- Diff de ios/ vazio.
9. CONFERIDO: 24 ok, 0 falha, saída 0, 79 s (16:52:09–16:53:28), as worktrees temporárias foram removidas.
- A regra dos consertos é sólida para delimitar QUAIS arquivos mudaram, mas cega para O QUE mudou nas provas (M3).
- Também cega para auto-save (M2), para o controle do pacote (B2) e para a herança item por item (B3).
- O controle do README.md é quase uma tautologia: testa se um nome digitado à mão está numa lista.
