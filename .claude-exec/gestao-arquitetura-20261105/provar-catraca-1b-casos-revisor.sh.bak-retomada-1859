#!/bin/bash
# Prova DA catraca do item 1b (05/11/2026): os 2 casos com que o 2º revisor fez a catraca dar verde por cegueira
# (revisor-item-1b-reconf-20261105.md, 17h37) TÊM de reprovar agora, cada um pelo motivo certo.
# Fonte dos casos: os diffs que o revisor gravou (casos-revisor2/*.diff, copiados da pasta dele), aplicados sobre a
# linha única num clone --bare --shared no scratchpad — o repositório oficial não ganha commit, ref nem worktree.
#   caso 1 (5 estragos): tela congelada do iPhone, watchdog do RaceBox, sala de vídeo do painel, comentário com canal
#           fora da regra na página que publica, Skip no PAN_04  → reprova no iPhone, notebook, canal e teste do notebook
#   caso 2 (provas anuladas): `true ||` em 5 asserções + filtro do GPS sempre true → reprova por conserto fora do que a
#           fonte acusou e por prova afrouxada
# Placar "N ok, M falha"; saída 1 se algum caso passar ou reprovar pelo motivo errado.
set -u
REAL='/Users/imac/Projetos/P1 Fast'
PASTA="$REAL/.claude-exec/gestao-arquitetura-20261105"
BASE="${1:-claude/linha-unica-20261105}"
TMP="$(mktemp -d "${TMPDIR:-/tmp}/provar-catraca-1b-XXXX")"
trap 'rm -rf "$TMP"' EXIT
OKN=0; FAN=0
ok()    { echo "ok    $*"; OKN=$((OKN+1)); }
falha() { echo "FALHA $*"; FAN=$((FAN+1)); }

git clone -q --bare --shared "$REAL" "$TMP/clone.git" || { echo "FALHA clone"; exit 1; }
G="git -C $TMP/clone.git"
$G worktree add -q --detach "$TMP/wt" "$BASE" || { echo "FALHA worktree no clone"; exit 1; }

declare -a SHAS NOMES
i=0
for caso in caso1-cinco-estragos caso2-provas-anuladas; do
  git -C "$TMP/wt" checkout -q --detach "$BASE"
  if git -C "$TMP/wt" apply --3way "$PASTA/casos-revisor2/$caso.diff" 2>"$TMP/apply-$caso.txt"; then
    git -C "$TMP/wt" -c user.name=prova -c user.email=prova@local commit -qam "caso do 2º revisor: $caso"
    SHAS[$i]="$(git -C "$TMP/wt" rev-parse HEAD)"; NOMES[$i]="$caso"
    ok "$caso aplicado sobre $(git -C "$REAL" rev-parse --short "$BASE") ($(git -C "$TMP/wt" diff --name-only HEAD~1 | wc -l | tr -d ' ') arquivos)"
  else
    falha "$caso não aplica sobre $BASE: $(tail -2 "$TMP/apply-$caso.txt")"; SHAS[$i]=""; NOMES[$i]="$caso"
  fi
  i=$((i+1))
done
$G worktree remove --force "$TMP/wt"

# os 2 casos rodam em paralelo (o teste do notebook entra na fila pesada sozinho)
for j in 0 1; do
  [ -n "${SHAS[$j]}" ] || continue
  ( P1_REPO="$TMP/clone.git" bash "$PASTA/provas-item-1b.sh" "${SHAS[$j]}" --smoke > "$TMP/saida-$j.txt" 2>&1; echo "saida=$?" >> "$TMP/saida-$j.txt" ) &
done
wait

espera() {   # $1 = arquivo de saída, $2 = rótulo, $3 = trecho que TEM de estar numa linha FALHA
  if grep -q "^FALHA.*$3" "$1"; then ok "$2 reprova por: $3"; else falha "$2 NÃO reprovou por: $3"; fi
}
for j in 0 1; do
  [ -n "${SHAS[$j]}" ] || continue
  S="$TMP/saida-$j.txt"; N="${NOMES[$j]}"
  echo "      --- $N: $(grep -E '^[0-9]+ ok, [0-9]+ falha' "$S") ($(tail -1 "$S"))"
  grep '^FALHA' "$S" | cut -c1-220 | sed 's/^/      /'
  if grep -q '^saida=1$' "$S"; then ok "$N: catraca sai 1"; else falha "$N: catraca NÃO reprovou ($(tail -1 "$S"))"; fi
  if [ "$j" = 0 ]; then
    espera "$S" "$N" 'na ref: iPhone (ios/) difere'
    espera "$S" "$N" 'na ref: notebook difere'
    espera "$S" "$N" 'canal fora da regra'
    espera "$S" "$N" 'teste do notebook (Domain) na ref'
  else
    espera "$S" "$N" 'conserto fora do que a fonte acusou'
    espera "$S" "$N" 'prova afrouxada'
  fi
  cp "$S" "$PASTA/casos-revisor2/saida-$N.txt"
done
echo "$OKN ok, $FAN falha"
[ "$FAN" = 0 ]
