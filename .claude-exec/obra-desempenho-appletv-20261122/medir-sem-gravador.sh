#!/bin/bash
# Mede o app da TV na Apple TV do box SEM o gravador da Apple (22/11): abre o app com `-medir` (MedidorDesempenho.swift),
# deixa ele percorrer TODAS as visões sozinho e guarda o console («[medidor] …») num arquivo.
# uso: medir-sem-gravador.sh <rotulo> <parado|replay> <segundos de gravação> [segundos por visão]
# Saída: medidor-<rotulo>-<modo>.txt nesta pasta. Só leitura do canal; nada muda no app além de abrir com os argumentos.
S=$(cd "$(dirname "$0")" && pwd)
DEV=1141E663-769C-5786-B3B1-58146AD26722; BUNDLE=com.flaviomarques.p1fast.tv
ROT=$1; MODO=$2; DUR=$3; PASSO=${4:-10}
OUT=$S/medidor-$ROT-$MODO.txt
if [ "$MODO" = replay ]; then EXTRA=(-replay-prova 2026-10-31 11h19); else EXTRA=(); fi
echo "# $(date '+%F %T') rotulo=$ROT modo=$MODO duracao=${DUR}s passo=${PASSO}s" > "$OUT"
xcrun devicectl device process launch --console --terminate-existing --device $DEV $BUNDLE -- \
  -visao geral -medir -medir-percorrer $PASSO "${EXTRA[@]}" >> "$OUT" 2>&1 &
PID=$!
/bin/sleep "$DUR"
kill $PID 2>/dev/null; /bin/sleep 1; kill -9 $PID 2>/dev/null
echo "# fim $(date '+%T') · linhas do medidor: $(grep -c '\[medidor\]' "$OUT")" >> "$OUT"
echo "$(date +%T) $ROT $MODO: $(grep -c '\[medidor\]' "$OUT") linhas do medidor → $OUT"
