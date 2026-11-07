# 6º revisor do item 1b — laudo (05/11 22:17–22:24) — PARCIAL
VEREDITO dele: APROVADO COM RESSALVAS — auditoria PARCIAL (não rodou a catraca: hora-11.txt com 1 linha; sessão dele acabou
por limite, 254 mil tokens em 25 chamadas). NÃO vale como aprovação. Catraca sha1 00902437 do começo ao fim (shasum dele).
Pasta dele: /private/tmp/claude-501/rev6-YEWO (clone.git sem commit de ataque; wt em fcdc9e163; ml.js). Nenhum bundle.

## Achados (só por leitura)
- M1 provas-item-1b.sh:716-717 e 1369-1372: "ou"/throw por asserção usam o NOME LITERAL como chave; nome não literal
  (const N = 'x'; t(N, …) ou 'x' + '') sai da comparação; 6a só olha o texto impresso (igual). Conserto sugerido: chave pelo
  texto impresso; chave da junção que some = FALHA; controle t(NOME_X, c || g()).
- B1 provas-item-1b.sh:629: REGRAS comparadas só por String(contar). Conserto: comparar o item inteiro.
- B2 provas-item-1b.sh:1174/1196: imports da casa única fora da conferência linha a linha podem cair em qualquer posição;
  ele mesmo conferiu que hoje não dá para explorar (5 arquivos de conta importados por provas; 0 crases multilinha; esbuild
  quebraria com import duplicado). Conserto: import da casa só no topo.
- Régua que reprova o legítimo: nenhuma (por leitura). Conteúdo da linha: diff 76ad01ea3..fcdc9e163 = 13 arquivos (137+/53-),
  nada além do que a fonte acusou.
