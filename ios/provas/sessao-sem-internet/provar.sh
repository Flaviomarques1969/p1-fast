#!/bin/bash
# Catraca (30/10/2026): o app P1 Fast não pede senha.
#   - conta da nuvem vencida + sem internet não cai na tela de senha;
#   - celular novo entra sozinho na conta única (nuvem falsa local, nuvem_falsa.py);
#   - conta encerrada na nuvem entra sozinha de novo.
# 1) arquivo ATUAL do app  → tem de APROVAR (todos os cenários).
# 2) controle: o SessionManager.swift de antes do conserto (commit 253586b4a) → tem de REPROVAR
#    (saída 1, nunca erro de compilação). Se o controle aprovar, a régua está cega e a prova reprova.
# Saída 0 = aprovado; 1 = reprovado.
set -u
AQUI="$(cd "$(dirname "$0")" && pwd)"
RAIZ="$(git -C "$AQUI" rev-parse --show-toplevel)"
ANTES="${ANTES:-253586b4a}"
TMP="$(mktemp -d)"
NUVEM_PID=""
trap '[ -n "$NUVEM_PID" ] && kill "$NUVEM_PID" 2>/dev/null; rm -rf "$TMP"' EXIT

python3 -I "$AQUI/nuvem_falsa.py" "$TMP/porta" "$TMP/diario" & NUVEM_PID=$!
for _ in $(seq 1 50); do [ -s "$TMP/porta" ] && break; sleep 0.1; done
if [ ! -s "$TMP/porta" ]; then
  echo "RESULTADO: REPROVADO (nuvem falsa não subiu)"
  exit 1
fi
export NUVEM_FALSA="http://127.0.0.1:$(cat "$TMP/porta")"
echo "nuvem falsa em $NUVEM_FALSA"

echo "== 1) arquivo atual do app"
swift run -q --package-path "$AQUI" ProvaSessao 2>"$TMP/err1"; ATUAL=$?
[ $ATUAL -gt 1 ] && tail -20 "$TMP/err1"
echo "-- pedidos que a nuvem falsa recebeu:"; sed 's/^/   /' "$TMP/diario" 2>/dev/null; : > "$TMP/diario"

echo "== 2) controle: SessionManager.swift de $ANTES"
mkdir -p "$TMP/pkg/Sources/ProvaSessao"
cp "$AQUI/Package.swift" "$TMP/pkg/"
[ -f "$AQUI/Package.resolved" ] && cp "$AQUI/Package.resolved" "$TMP/pkg/"
cp "$AQUI/Sources/ProvaSessao/main.swift" "$AQUI/Sources/ProvaSessao/Stubs.swift" "$TMP/pkg/Sources/ProvaSessao/"
git -C "$RAIZ" show "$ANTES:ios/p1fast-ios/Sources/Auth/SessionManager.swift" > "$TMP/pkg/Sources/ProvaSessao/SessionManager.swift"
swift run -q --package-path "$TMP/pkg" ProvaSessao 2>"$TMP/err2"; CONTROLE=$?
[ $CONTROLE -gt 1 ] && tail -20 "$TMP/err2"
# Erro de compilação também sai 1: só vale como controle se o programa rodou (imprimiu RESULTADO).
grep -q "error:" "$TMP/err2" && { echo "controle NÃO compilou:"; grep "error:" "$TMP/err2" | head -5; CONTROLE=9; }
echo "-- pedidos que a nuvem falsa recebeu:"; sed 's/^/   /' "$TMP/diario" 2>/dev/null

echo
if [ $ATUAL -eq 0 ] && [ $CONTROLE -eq 1 ]; then
  echo "RESULTADO: APROVADO (atual aprova, controle de $ANTES reprova)"
  exit 0
fi
echo "RESULTADO: REPROVADO (atual=$ATUAL esperado 0; controle=$CONTROLE esperado 1)"
exit 1
