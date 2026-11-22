#!/bin/bash
# Igual ao medir.sh, com o modelo de gravação escolhido e a tela inicial («inicio» = abre o app sem -visao).
# uso: [LIMITE=10s] medir2.sh '<modelo>' <rotulo> <modo: parado|replay> <visao|inicio> [visao...]   (LIMITE padrão 20s)
# Só leitura do app (nada muda no app nem no canal). Mesmo aparelho e mesma forma de achar a TV (pelo NOME) do medir.sh.
S=$(cd "$(dirname "$0")" && pwd)
DEV=1141E663-769C-5786-B3B1-58146AD26722; NOME="Apple Cinema (4)"; BUNDLE=com.flaviomarques.p1fast.tv
MODELO=$1; ROT=$2; MODO=$3; shift 3
for V in "$@"; do
  if [ "$MODO" = replay ]; then EXTRA=(-replay-prova 2026-10-31 11h19); ESPERA=70; else EXTRA=(); ESPERA=20; fi
  if [ "$V" = inicio ]; then ARGS=("${EXTRA[@]}"); else ARGS=(-visao $V "${EXTRA[@]}"); fi
  xcrun devicectl device process launch --device $DEV --terminate-existing $BUNDLE -- "${ARGS[@]}" >/dev/null 2>&1 || { echo "FALHA abrir $V"; continue; }
  /bin/sleep $ESPERA
  PID=$(xcrun devicectl device info processes --device $DEV 2>/dev/null | awk '/p1fast-tv\.app\/p1fast-tv/{print $1}' | head -1)
  [ -n "$PID" ] || { echo "FALHA $V: processo não achado"; continue; }
  OUT=$S/$ROT-$MODO-$V.trace; rm -rf "$OUT"
  xcrun xctrace record --device "$NOME" --template "$MODELO" --attach $PID --time-limit ${LIMITE:-20s} --output "$OUT" >"$S/$ROT-$MODO-$V.rec.txt" 2>&1
  echo "$(date +%T) $ROT $MODO $V (pid $PID): $(tail -1 $S/$ROT-$MODO-$V.rec.txt)"
done
