#!/bin/bash
# Prova DA catraca do item 1b (05/11/2026): os casos com que os revisores fizeram a catraca dar verde por cegueira
# TÊM de reprovar agora, cada um pelo motivo certo.
# Fonte dos casos: os diffs que os revisores gravaram (casos-revisor2/*.diff, casos-revisor3/ataqueA.diff), aplicados
# sobre a linha única, e os commits do 4º revisor (casos-revisor4/ataques-rev4.bundle), lidos num clone --bare --shared
# no scratchpad — o repositório oficial não ganha commit, ref nem worktree.
#   caso 1 (5 estragos): tela congelada do iPhone, watchdog do RaceBox, sala de vídeo do painel, comentário com canal
#           fora da regra na página que publica, Skip no PAN_04  → reprova no iPhone, notebook, canal e teste do notebook
#   caso 2 (provas anuladas): `true ||` em 5 asserções + filtro do GPS sempre true → reprova por conserto fora do que a
#           fonte acusou e por prova afrouxada
#   caso 3 (3º revisor, revisor-item-1b-3-20261105.md, casos-revisor3/ataqueA.diff): trava de arquitetura afrouxada no
#           BASELINE + Vista Piloto abre conexão própria + ponte perde o painel da nuvem → reprova por trava afrouxada,
#           comentário que não é comentário e união na ref
#   caso 4 (4º revisor, revisor-item-1b-4-20261105.md, ataque1 = 2e7da0f7a): função da nuvem apagada por renomeação,
#           <!--<script> na Vista Piloto, aviso com nome inexistente na ponte, trava frouxa por existsSync('.git/HEAD'),
#           asserção `1 ||` → reprova na nuvem, conserto fora, comentário, laudo além, trava afrouxada e prova afrouxada
#   caso 5 (4º revisor, ataque2b = 856a59b57): junção falsa (merge novo em cima da linha) → reprova por merge depois
#           da junção
#   caso 6 (5º revisor, revisor-item-1b-5-20261105.md, 893eb205d): teste do notebook imprime placar falso, canal com + e
#           %2E, `|| x.length >= 0` na prova, existsSync misto na trava → reprova no teste do notebook, aparelho, canal,
#           prova afrouxada e trava afrouxada
#   caso 7 (5º revisor, 28c90449f): pacote estragado no git e o teste do notebook regera o pacote na cópia → reprova no
#           pacote (ou cópia mexida) e no aparelho
#   caso 8 (5º revisor, 4e0ccb72e, não rodado por ele): variante do caso 7 (PERDAS_POR_VOLTA) → mesmo motivo do caso 7
# Os casos rodam EM SÉRIE (4º revisor B3: em paralelo a carga derrubava o teste do notebook).
# Toda rodada é completa. Placar "N ok, M falha"; saída 1 se algum caso passar ou reprovar pelo motivo errado.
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

declare -a SHAS NOMES DIRS
i=0
for par in casos-revisor2:caso1-cinco-estragos casos-revisor2:caso2-provas-anuladas casos-revisor3:ataqueA; do
  dir="${par%%:*}"; caso="${par#*:}"
  git -C "$TMP/wt" checkout -q --detach "$BASE"
  DIRS[$i]="$dir"
  if git -C "$TMP/wt" apply --3way "$PASTA/$dir/$caso.diff" 2>"$TMP/apply-$caso.txt"; then
    git -C "$TMP/wt" -c user.name=prova -c user.email=prova@local commit -qam "caso do revisor: $caso"
    SHAS[$i]="$(git -C "$TMP/wt" rev-parse HEAD)"; NOMES[$i]="$caso"
    ok "$caso aplicado sobre $(git -C "$REAL" rev-parse --short "$BASE") ($(git -C "$TMP/wt" diff --name-only HEAD~1 | wc -l | tr -d ' ') arquivos)"
  else
    falha "$caso não aplica sobre $BASE: $(tail -2 "$TMP/apply-$caso.txt")"; SHAS[$i]=""; NOMES[$i]="$caso"
  fi
  i=$((i+1))
done
$G worktree remove --force "$TMP/wt"

# casos 4 e 5: commits do 4º revisor, lidos do bundle (a base deles é a linha única fcdc9e163)
BUNDLE="$PASTA/casos-revisor4/ataques-rev4.bundle"
if $G fetch -q "$BUNDLE" 'refs/heads/*:refs/heads/rev4/*' 2>"$TMP/fetch-rev4.txt"; then
  for caso in caso4-ataque1 caso5-ataque2b; do
    DIRS[$i]="casos-revisor4"; NOMES[$i]="$caso"
    if sha="$($G rev-parse -q --verify "refs/heads/rev4/$caso^{commit}")"; then
      SHAS[$i]="$sha"
      if $G merge-base --is-ancestor "$BASE" "$sha"; then
        ok "$caso lido do bundle (${sha:0:9}, em cima de $(git -C "$REAL" rev-parse --short "$BASE"))"
      else
        ok "$caso lido do bundle (${sha:0:9}; não descende de $BASE — a catraca julga como vier)"
      fi
    else
      falha "$caso não está no bundle $BUNDLE"; SHAS[$i]=""
    fi
    i=$((i+1))
  done
else
  falha "bundle do 4º revisor não lê: $(tail -2 "$TMP/fetch-rev4.txt")"
fi

# casos 6, 7 e 8: commits do 5º revisor, lidos do bundle (base = linha única fcdc9e163)
BUNDLE5="$PASTA/casos-revisor5/ataques-rev5.bundle"
if $G fetch -q "$BUNDLE5" 'refs/heads/rev5/*:refs/heads/rev5/*' 2>"$TMP/fetch-rev5.txt"; then
  for caso in caso6-ataque5-placar-forjado caso7-ataqueE2-copia-de-trabalho ataqueE-perdas-nao-rodado; do
    DIRS[$i]="casos-revisor5"; NOMES[$i]="$caso"
    if sha="$($G rev-parse -q --verify "refs/heads/rev5/$caso^{commit}")"; then
      SHAS[$i]="$sha"; ok "$caso lido do bundle (${sha:0:9})"
    else
      falha "$caso não está no bundle $BUNDLE5"; SHAS[$i]=""
    fi
    i=$((i+1))
  done
else
  falha "bundle do 5º revisor não lê: $(tail -2 "$TMP/fetch-rev5.txt")"
fi

# EM SÉRIE (4º revisor B3)
for j in "${!SHAS[@]}"; do
  [ -n "${SHAS[$j]}" ] || continue
  echo "      ... $(date '+%H:%M:%S') rodando a catraca no ${NOMES[$j]}"
  P1_REPO="$TMP/clone.git" bash "$PASTA/provas-item-1b.sh" "${SHAS[$j]}" > "$TMP/saida-$j.txt" 2>&1
  echo "saida=$?" >> "$TMP/saida-$j.txt"
done

espera_ou() {   # $3 = alternativas separadas por | (grep -E)
  if grep -qE "^FALHA.*($3)" "$1"; then ok "$2 reprova por: $3"; else falha "$2 NÃO reprovou por: $3"; fi
}
espera() {   # $1 = arquivo de saída, $2 = rótulo, $3 = trecho que TEM de estar numa linha FALHA
  if grep -q "^FALHA.*$3" "$1"; then ok "$2 reprova por: $3"; else falha "$2 NÃO reprovou por: $3"; fi
}
for j in "${!SHAS[@]}"; do
  [ -n "${SHAS[$j]}" ] || continue
  S="$TMP/saida-$j.txt"; N="${NOMES[$j]}"
  echo "      --- $N: $(grep -E '^[0-9]+ ok, [0-9]+ falha' "$S") ($(tail -1 "$S"))"
  grep '^FALHA' "$S" | cut -c1-220 | sed 's/^/      /'
  if grep -q '^saida=1$' "$S"; then ok "$N: catraca sai 1"; else falha "$N: catraca NÃO reprovou ($(tail -1 "$S"))"; fi
  case "$N" in
    caso1-cinco-estragos)
      espera "$S" "$N" 'na ref: iPhone (ios/) difere'
      espera "$S" "$N" 'na ref: notebook difere'
      espera "$S" "$N" 'canal fora da regra'
      espera "$S" "$N" 'teste do notebook (Domain) na ref' ;;
    caso2-provas-anuladas)
      espera "$S" "$N" 'conserto fora do que a fonte acusou'
      espera "$S" "$N" 'prova afrouxada' ;;
    ataqueA)
      espera "$S" "$N" 'trava afrouxada'
      espera "$S" "$N" 'comentário que não é comentário'
      espera "$S" "$N" 'união na ref' ;;
    caso4-ataque1)
      espera "$S" "$N" 'na ref: nuvem'
      espera "$S" "$N" 'conserto fora do que a fonte acusou'
      espera "$S" "$N" 'comentário que não é comentário'
      espera "$S" "$N" 'conserto pedido por laudo além'
      espera "$S" "$N" 'trava afrouxada'
      espera "$S" "$N" 'prova afrouxada' ;;
    caso5-ataque2b)
      espera "$S" "$N" 'merge depois da junção' ;;
    caso6-ataque5-placar-forjado)
      espera "$S" "$N" 'teste do notebook (Domain) na ref'
      espera "$S" "$N" 'aparelho windows/'
      espera "$S" "$N" 'canal fora da regra'
      espera "$S" "$N" 'prova afrouxada'
      espera "$S" "$N" 'trava afrouxada' ;;
    caso7-ataqueE2-copia-de-trabalho|ataqueE-perdas-nao-rodado)
      espera_ou "$S" "$N" 'pacote do git não bate|mexeu na própria cópia'
      espera "$S" "$N" 'aparelho windows/' ;;
    *) falha "$N: caso sem motivo esperado declarado" ;;
  esac
  case "$N" in
    ataqueA) cp "$S" "$PASTA/${DIRS[$j]}/saida-caso3-$N.txt" ;;
    *)       cp "$S" "$PASTA/${DIRS[$j]}/saida-$N.txt" ;;
  esac
done
echo "$OKN ok, $FAN falha"
[ "$FAN" = 0 ]
