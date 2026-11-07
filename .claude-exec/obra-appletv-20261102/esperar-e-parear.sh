#!/bin/bash
# Espera a Apple TV entrar na tela de pareamento; aí PEDE o pareamento pelo Mac (devicectl, sem abrir o Xcode),
# deixa o pedido esperando o código num FIFO e sai avisando. Se a TV já estiver pareada, sai dizendo PAREADA.
# Uso: esperar-e-parear.sh  (em 2º plano). Quando sair com "pedido de pareamento enviado", o código de 6 números que
# a TV mostrar vai por: echo <código> > "${TMPDIR:-/tmp}/p1fast-appletv-parear/codigo.fifo". NÃO VERIFICADO em 06/11:
# se o devicectl não ler o código pela entrada (ver pair.log), o caminho é o Xcode > Window > Devices and Simulators > Pair.
S="${TMPDIR:-/tmp}/p1fast-appletv-parear"; mkdir -p "$S"; LIM=$(( $(date +%s) + 7200 )); FIFO="$S/codigo.fifo"
tv(){ xcrun devicectl list devices --json-output "$S/devs.json" >/dev/null 2>&1
python3 -I - "$S/devs.json" <<'PY'
import json,sys
d=json.load(open(sys.argv[1]))
for x in d.get("result",{}).get("devices",[]):
    hp=x.get("hardwareProperties",{}); dp=x.get("deviceProperties",{}); cp=x.get("connectionProperties",{})
    if hp.get("deviceType")=="appleTV" or "AppleTV" in str(hp.get("productType","")) or "Cinema" in str(dp.get("name","")):
        print(f'{x.get("identifier")}|{hp.get("udid")}|{dp.get("name")}|{cp.get("pairingState")}|{cp.get("tunnelState")}')
PY
}
while [ $(date +%s) -lt $LIM ]; do
  r=$(tv)
  if echo "$r" | grep -q "|paired|"; then echo "PAREADA $(date +%H:%M:%S): $r"; exit 0; fi
  m=$(perl -e 'alarm 3; exec @ARGV' dns-sd -B _remotepairing-manual-pairing._tcp local 2>/dev/null | grep -c " Add ")
  if [ "$m" -gt 0 ]; then
    echo "TV em modo de pareamento $(date +%H:%M:%S) · devicectl vê: ${r:-nada}"
    perl -e 'alarm 3; exec @ARGV' dns-sd -B _remotepairing-manual-pairing._tcp local 2>/dev/null | grep " Add " | head -2
    alvo=$(echo "$r" | head -1 | cut -d'|' -f1); [ -z "$alvo" ] && alvo="Apple Cinema (4)"
    rm -f "$FIFO"; mkfifo "$FIFO"
    nohup sleep 1800 > "$FIFO" 2>/dev/null &   # segura o FIFO aberto até o código chegar
    nohup xcrun devicectl manage pair --device "$alvo" --timeout 900 --json-output "$S/pair.json" < "$FIFO" > "$S/pair.log" 2>&1 &
    echo "pedido de pareamento enviado para «$alvo» (log: $S/pair.log)"
    . "$HOME/.claude/modo-reuniao.sh" 2>/dev/null && reuniao_agora || osascript -e 'display notification "A TV vai mostrar um código de 6 números: mande ele no chat" with title "P1 Fast - Apple TV" sound name "Glass"' 2>/dev/null
    sleep 8; echo "--- pair.log até agora ---"; cat "$S/pair.log"; exit 0
  fi
  sleep 4
done
echo "LIMITE 2h sem a tela de pareamento"; exit 1
