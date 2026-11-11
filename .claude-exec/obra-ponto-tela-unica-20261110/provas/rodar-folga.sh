#!/bin/bash
# mede a folga entre os números da faixa «Passagens» no Chrome sem janela, com impressão digital antes e depois
# uso: rodar-folga.sh <rotulo>
set -u
S="$(cd "$(dirname "$0")" && pwd)"; R=/Users/imac/Projetos/p1fast-worktrees/tv-box-aovivo; K="$1"
U='5207/_design-reference/mockup-command-box-vista-piloto.html?tv=1&replay-tv=sessao-2026-10-31T14-19-34-408&stint=1&visao=ponto'; CD=~/.claude/chrome-dev/chrome-dev.sh
digital() { ( cd "$R" && git rev-parse HEAD && git status --short -- . ':(exclude).claude-exec/obra-ponto-tela-unica-20261110/provas' | wc -l && md5 -q web/command-box/curva-inteira-tela.js _design-reference/mockup-command-box-vista-piloto.html tests/apoio-ponto-ideal-sintetico.mjs "$S/medir-folga-faixa.js" ); }
digital > "$S/digital-folga-$K-antes.txt"
"$CD" js 'location.reload(true), "recarregando"' "$U" 2>&1 | tail -1
for k in $(seq 1 40); do pronto="$("$CD" js '!!(document.querySelector("[data-pix=\"curva-inteira\"] [data-ci=\"tab-grade\"]")) && document.readyState' "$U" 2>/dev/null)"; case "$pronto" in *complete*) break;; esac; perl -e 'select(undef,undef,undef,0.5)'; done; echo "pronta depois de $k consulta(s): $pronto"
perl -e 'select(undef,undef,undef,2.5)'
"$CD" js "$(cat "$S/medir-folga-faixa.js")" "$U" > "$S/folga-faixa-$K.json" 2> "$S/folga-faixa-$K.err"; echo "rc do js: $?"
digital > "$S/digital-folga-$K-depois.txt"
cmp -s "$S/digital-folga-$K-antes.txt" "$S/digital-folga-$K-depois.txt" && echo "IMPRESSAO DIGITAL: igual antes e depois (VALE)" || echo "IMPRESSAO DIGITAL: MUDOU (NAO VALE)"
cat "$S/digital-folga-$K-antes.txt" | head -2; wc -c "$S/folga-faixa-$K.json" "$S/folga-faixa-$K.err" | head -2
"$CD" js 'location.reload(true), "recarregada (sem dia simulado)"' "$U" 2>&1 | tail -1
