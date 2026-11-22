#!/bin/bash
# Mede o app da TV na Apple TV do box: para cada visão, abre o app nela (com ou sem a gravação real de 31/10 11h19
# tocando), espera assentar e grava 20 s de Time Profiler. Só leitura do app (nada muda no app nem no canal).
# uso: medir.sh <modo: parado|replay> <visao> [visao...]
# 22/11: o xctrace NÃO acha a TV pelo udid nem pelo id CoreDevice («Timed out waiting for device to boot» / «No devices
# found»); pelo NOME do aparelho funciona. Anexa pelo número do processo lido no devicectl.
S=$(cd "$(dirname "$0")" && pwd)
DEV=1141E663-769C-5786-B3B1-58146AD26722; NOME="Apple Cinema (4)"; BUNDLE=com.flaviomarques.p1fast.tv
MODO=$1; shift
for V in "$@"; do
  if [ "$MODO" = replay ]; then EXTRA=(-replay-prova 2026-10-31 11h19); ESPERA=70; else EXTRA=(); ESPERA=20; fi
  xcrun devicectl device process launch --device $DEV --terminate-existing $BUNDLE -- -visao $V "${EXTRA[@]}" >/dev/null 2>&1 || { echo "FALHA abrir $V"; continue; }
  /bin/sleep $ESPERA
  PID=$(xcrun devicectl device info processes --device $DEV 2>/dev/null | awk '/p1fast-tv\.app\/p1fast-tv/{print $1}' | head -1)
  [ -n "$PID" ] || { echo "FALHA $V: processo não achado"; continue; }
  OUT=$S/$MODO-$V.trace; rm -rf "$OUT"
  xcrun xctrace record --device "$NOME" --template 'Time Profiler' --attach $PID --time-limit 20s --output "$OUT" >"$S/$MODO-$V.rec.txt" 2>&1
  echo "$(date +%T) $V (pid $PID): $(tail -1 $S/$MODO-$V.rec.txt)"
done
