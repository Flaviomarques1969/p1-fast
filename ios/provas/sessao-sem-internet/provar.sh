#!/bin/bash
# Catraca (30/10/2026): conta da nuvem vencida + sem internet não cai na tela de senha.
# 1) arquivo ATUAL do app  → tem de APROVAR (3/3).
# 2) controle: o SessionManager.swift de antes do conserto (commit 253586b4a) → tem de REPROVAR
#    no 1º cenário. Se o controle aprovar, a régua está cega e a prova reprova.
# Saída 0 = aprovado; 1 = reprovado.
set -u
AQUI="$(cd "$(dirname "$0")" && pwd)"
RAIZ="$(git -C "$AQUI" rev-parse --show-toplevel)"
ANTES="${ANTES:-253586b4a}"
TMP="$(mktemp -d)"
trap 'rm -rf "$TMP"' EXIT

echo "== 1) arquivo atual do app"
swift run -q --package-path "$AQUI" ProvaSessao 2>"$TMP/err1"; ATUAL=$?
[ $ATUAL -gt 1 ] && tail -20 "$TMP/err1"

echo "== 2) controle: SessionManager.swift de $ANTES"
mkdir -p "$TMP/pkg/Sources/ProvaSessao"
cp "$AQUI/Package.swift" "$TMP/pkg/"
[ -f "$AQUI/Package.resolved" ] && cp "$AQUI/Package.resolved" "$TMP/pkg/"
cp "$AQUI/Sources/ProvaSessao/main.swift" "$AQUI/Sources/ProvaSessao/Stubs.swift" "$TMP/pkg/Sources/ProvaSessao/"
git -C "$RAIZ" show "$ANTES:ios/p1fast-ios/Sources/Auth/SessionManager.swift" > "$TMP/pkg/Sources/ProvaSessao/SessionManager.swift"
swift run -q --package-path "$TMP/pkg" ProvaSessao 2>"$TMP/err2"; CONTROLE=$?
[ $CONTROLE -gt 1 ] && tail -20 "$TMP/err2"

echo
if [ $ATUAL -eq 0 ] && [ $CONTROLE -eq 1 ]; then
  echo "RESULTADO: APROVADO (atual aprova, controle de $ANTES reprova)"
  exit 0
fi
echo "RESULTADO: REPROVADO (atual=$ATUAL esperado 0; controle=$CONTROLE esperado 1)"
exit 1
