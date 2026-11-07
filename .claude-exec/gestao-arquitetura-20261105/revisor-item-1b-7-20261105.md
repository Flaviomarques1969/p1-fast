# 7º revisor do item 1b — laudo (05/11 22:5x–23:4x)
Catraca auditada: provas-item-1b.sh sha1 5b963f58d60009643525e3db2188f46c5eed6470 (igual antes e depois de cada rodada dele).
Pasta dele: /private/tmp/claude-501/rev7-XT6S (clone.git, ataques-rev7.bundle, saídas, NOTAS-REV7.md, probes/).
Gravado por mim (a janela coordenadora) a partir do relatório final dele; ele não podia escrever na pasta da obra.

VEREDITO dele: APROVADO COM RESSALVAS — 2 rodadas da catraca, as duas saíram 1; nenhuma classe nova passou com saída 0.

## Ataques rodados (conferido por mim nas saídas dele, 23:4x)
- rev7/caso1-tela-createclient a6dc876d6 (fcdc9e163 + createClient numa TELA, web/volta/pagina-volta.html, sem tocar tests/):
  23:23:55–23:27:54, 80 ok, 7 falha, saida=1 (saida-caso-tela.txt). Motivos: conserto fora do que a fonte acusou; na ref:
  1 diferença sem classe; trava de arquitetura na ref (VIOLAÇÃO NOVA conexao-propria); asserção que passava sumiu; prova da
  junção sobre o código da ref; CONTROLE híbrida cego (ruído: a ✓ já tinha caído); smoke com reprovação nascida na linha.
- rev7/caso2-comentario-conta 990acdd7c (fcdc9e163 + 1 linha de comentário em web/command-box/cerebro/cerebro-gps-tv.js):
  23:28:44–23:32:58, 84 ok, 3 falha, saida=1 (saida-caso-comentario-conta.txt). É a régua reprovando o legítimo (B1).

## Achados dele (ALTO: nenhum · MÉDIO: nenhum)
- B1 provas-item-1b.sh:1203–1204 — `problemas_solta`: `entra` só descarta linha vazia e o import da casa; um comentário `//`
  acrescentado num arquivo de conta vira «saem 0, entram 1» e FALHA. Régua que reprova o legítimo (rodado). Conserto
  sugerido: aceitar só `^\s*//` e conferir pela árvore (js 'igual') que o código é o mesmo; nunca aceitar `/*` solto.
- B2 provas-item-1b.sh:816 × 1180 — `trocar()` só reconhece o 3.6 à DIREITA (X * 3.6, X / 3.6); RX_CONTA casa os dois lados.
  `3.6 * ms` → `msParaKmh(ms)` reprovaria (provado só no ajudante). Hoje não morde (0 ocorrências de `3.6 *` em web/**/*.js
  na linha — conferido por mim com git grep em fcdc9e163).
- B3 provas-item-1b.sh:627 — REGRAS da trava percorre só as chaves da junção; chave nova na ref não é acusada por essa
  comparação. Por leitura; ele não viu brecha (segurança do bloco e «fora dos blocos token a token» seguem valendo).
- Observação provas-item-1b.sh:1545 — CONTROLE híbrida acusa «régua cega» quando a linha já tem estrago de verdade (a ✓ da
  junção já caiu antes do plantio). Ruído, direção segura; a regra principal reprova junto.

## Conteúdo da linha — conferido por ele
- diff 76ad01ea3..fcdc9e163: 13 arquivos, 137+/53- — as classes da rodada 14 (comentário 2, pacote 1, trava 1, prova 2,
  laudo 1, conta 5, aparelho 1). LivePanelTests.cs só põe CultureInfo.InvariantCulture nas 3 asserções do PAN_04;
  cloud-bridge.js só 1 comentário e 2 console.warn de canal fora da regra; cerebro-gps-tv.js troca 110540/111320 pela casa
  única e acrescenta o import de src/domain/geo.js.

## Não conferido por ele
- Rodada verde em fcdc9e163 (apoiou-se em catraca-1b-14.txt: 87 ok, 0 falha); B1 com o pacote regerado; B2 na catraca
  inteira; compilação do app do iPhone e os 720 testes do notebook em separado; resíduos já conhecidos (indexOf(x) < -1; B2
  do 6º revisor).
