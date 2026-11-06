# Pedido ao revisor independente do item 3 — «relógio do GPS em tudo» (06/11 ~02h4x)
Se o laudo não estiver em revisor-item-3-20261106.md, relançar um Agent general-purpose (nunca fork), SÓ LEITURA, com:
- Branch claude/relogio-gps-20261106 no worktree /Users/imac/Projetos/p1fast-worktrees/relogio-gps, commits
  16aea9986..286b1ac4e (base = oficial claude/fase2-ia-temperatura 16aea9986).
- Catraca /Users/imac/Projetos/P1 Fast/.claude-exec/gestao-arquitetura-20261105/provas-item-3.sh (pode rodar: só cria
  worktree temporário em mktemp e apaga no fim; ~2–4 min) e o PLANO.md da mesma pasta, seções «ITEM 3» e «RETOMADA 1106-*».
- Critério de aceite (PLANO.md «ITEM 3 — F1»): (1) gravação nova e ponto ao vivo na hora do PRÓPRIO GPS (UTC do quadro),
  motor/eventos/nome da sessão no relógio corrigido — notebook 5 dias errado ⇒ gravação com a data certa; (2) página da
  volta, replay e conta da nuvem leem essa hora (antigas: do quadro bruto) — 31/10 cai de 23.838 para ≤ 5 pares com pico;
  (3) TV mede atraso carro→TV e devolve recibo periódico que a gravação do notebook guarda.
- Procurar: hora do fix errada quando a UTC é inválida; diferença aprendida que nunca zera ou zera demais; quadro sem UTC
  no meio da rajada; sessão aberta antes do 1º quadro com UTC; replay/vídeo fora de sincronia; recibo da TV que abre,
  segura ou estica sessão; canal que aceita evento de outro topic; chave nova que quebra leitor antigo; catraca verde por
  cegueira (régua de lista à mão, mutação que «reprova» por compilação/módulo, contagem que não confere).
- Conferir números do PLANO contra a fonte: 38.318 pontos com validade 0x37; 23.838 × 5 pares com pico; UTC do 1º quadro
  da fixture 1793456723720; Domain 763/763; smoke 94/96 (herdadas schema-parity e tv-video — mesmas linhas na base).
- Entregar veredito (APROVADO / APROVADO COM RESSALVAS / REPROVADO) + achados (arquivo:linha, prova, gravidade) + o que não
  deu para verificar; salvar em revisor-item-3-20261106.md (nesta pasta).
