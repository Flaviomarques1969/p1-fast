#!/bin/bash
# roda a medição da tela única no Chrome sem janela, com impressão digital antes e depois (mudou no meio = NÃO VALE)
# uso: rodar-medicao.sh <numero>
set -u
N="$(cd "$(dirname "$0")" && pwd)"; R=/Users/imac/Projetos/p1fast-worktrees/tv-box-aovivo; K="$1"
U='5207/_design-reference/mockup-command-box-vista-piloto.html?tv=1&replay-tv=sessao-2026-10-31T14-19-34-408&stint=1&visao=ponto'
CD=~/.claude/chrome-dev/chrome-dev.sh
digital() { ( cd "$R" && git rev-parse HEAD && git status --short -- . ':(exclude).claude-exec/obra-ponto-tela-unica-20261110/provas' | wc -l && md5 -q web/command-box/curva-inteira-tela.js web/command-box/cerebro/cerebro-curva-inteira.js web/command-box/cerebro/cerebro-frenagem-custo.js web/command-box/cerebro/cerebro-frenagem-trecho.js _design-reference/mockup-command-box-vista-piloto.html tests/apoio-ponto-ideal-sintetico.mjs "$N/medir-tela-unica.js" ); }
digital > "$N/digital-$K-antes.txt"
date '+inicio %d/%m %H:%M:%S' > "$N/medicao-$K.log"
"$CD" js 'location.reload(true), "recarregando"' "$U" >> "$N/medicao-$K.log" 2>&1
for k in $(seq 1 40); do
  pronto="$("$CD" js '!!(document.querySelector("[data-pix=\"curva-inteira\"] [data-ci=\"freada\"]")) && document.readyState' "$U" 2>/dev/null)"
  case "$pronto" in *complete*) break;; esac
  perl -e 'select(undef,undef,undef,0.5)'
done
echo "pronta depois de $k consulta(s): $pronto" >> "$N/medicao-$K.log"
perl -e 'select(undef,undef,undef,2.5)'
"$CD" js "$(cat "$N/medir-tela-unica.js")" "$U" > "$N/medicao-$K.txt" 2> "$N/medicao-$K.err"
echo "rc do js: $?" >> "$N/medicao-$K.log"
digital > "$N/digital-$K-depois.txt"
date '+fim %d/%m %H:%M:%S' >> "$N/medicao-$K.log"
if cmp -s "$N/digital-$K-antes.txt" "$N/digital-$K-depois.txt"; then echo "IMPRESSAO DIGITAL: igual antes e depois (VALE)" >> "$N/medicao-$K.log"; else echo "IMPRESSAO DIGITAL: MUDOU NO MEIO (NAO VALE)" >> "$N/medicao-$K.log"; fi
cat "$N/medicao-$K.log"; wc -c "$N/medicao-$K.txt" "$N/medicao-$K.err"; cat "$N/digital-$K-antes.txt"
