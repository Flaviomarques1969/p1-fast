#!/bin/bash
# Catraca do item 1a (notebook numa versão só: volta ideal + vídeo). 05/11/2026.
# Régua nasce da FONTE: os arquivos esperados saem dos commits de origem (git show), não de lista digitada.
# Controle: a volta ideal sozinha (0335415f4) TEM de reprovar nas provas de vídeo — e pelo motivo CERTO (a página
# não grava), nunca por módulo faltando. O notebook roda hoje f73e1d3bc (sem volta ideal); para o vídeo dá no mesmo.
# v3 05/11 ~16h: ressalvas do revisor (revisor-item-1a-20261105.md) — gravador-video.js copiado no controle e guarda de
# "Cannot find module"/ERR_MODULE_NOT_FOUND nas duas provas. Cópia da v2 em $TMPDIR/provas-item-1a.sh.v2-antes-ressalvas.
# Uso: provas-item-1a.sh [ref]   (padrão: claude/notebook-versao-unica-20261105). Placar "N ok, M falha"; saída 1 se falhar.
REPO="/Users/imac/Projetos/P1 Fast"; REF="${1:-claude/notebook-versao-unica-20261105}"
BASE=0335415f4; ORIG="c399a9fc3 47558b64a 5d0c5886d"
OK=0; FA=0; ok(){ echo "ok    $1"; OK=$((OK+1)); }; falha(){ echo "FALHA $1"; FA=$((FA+1)); }
cd "$REPO" || exit 1
T=$(mktemp -d); trap 'rm -rf "$T"' EXIT
# 1) composição: base é ancestral; exatamente 3 commits acima dela
git merge-base --is-ancestor $BASE $REF && ok "volta ideal ($BASE) está dentro" || falha "volta ideal fora da versão"
N=$(git rev-list --count $BASE..$REF); [ "$N" = 3 ] && ok "3 commits acima da volta ideal" || falha "commits acima da volta ideal = $N (esperado 3)"
# 2) arquivos mudados = união dos arquivos dos commits de origem (fonte), nem mais nem menos
for c in $ORIG; do git show --name-only --format= $c; done | sort -u > "$T/esperado"
git diff --name-only $BASE $REF | sort -u > "$T/real"
if diff -q "$T/esperado" "$T/real" >/dev/null; then ok "arquivos mudados = os dos 3 commits de origem ($(wc -l < "$T/real" | tr -d ' '))"; else falha "arquivos diferem da fonte: $(diff "$T/esperado" "$T/real" | grep '^[<>]' | tr '\n' ' ')"; fi
# 3) conteúdo das peças de vídeo = o da linha do gravador (5d0c5886d)
git diff --quiet 5d0c5886d $REF -- $(grep -v "^package.json$" "$T/esperado") && ok "peças de vídeo idênticas às da linha do gravador (package.json fora: cada linha tem o seu)" || falha "peças de vídeo diferem de 5d0c5886d"
# 4) tela do cockpit intocada
git diff --quiet $BASE $REF -- windows/cockpit/P1Fast.Cockpit.Domain windows/cockpit/P1Fast.Cockpit.UI windows/cockpit/P1Fast.Cockpit.Domain.Tests && ok "tela do cockpit = volta ideal (intocada)" || falha "tela do cockpit mudou"
# 5) nada do que NÃO ENTRA
for x in 69ffaa672 97550d245 eb4621845 c0d1d1801 4b866482f; do git merge-base --is-ancestor $x $REF 2>/dev/null && falha "entrou $x (não devia)" || ok "fora: $x"; done
# 6) provas de vídeo na versão nova (verde) e na de hoje (tem de reprovar) — dentro de cópias de trabalho do git,
#    porque a prova da religação roda o próprio controle com git show (fora do repo ela falha pelo motivo errado)
git worktree add -q --detach "$T/novo" $REF && git worktree add -q --detach "$T/hoje" $BASE || { falha "não criei as cópias de trabalho"; }
trap 'git -C "$REPO" worktree remove --force "$T/novo" 2>/dev/null; git -C "$REPO" worktree remove --force "$T/hoje" 2>/dev/null; rm -rf "$T"' EXIT
cp "$T/novo/tests/node-smoke-gravador-video.mjs" "$T/novo/tests/node-smoke-religacao-video-notebook.mjs" "$T/hoje/tests/"
# o módulo do gravador vai junto: sem ele o controle cai por ERR_MODULE_NOT_FOUND (motivo errado); com ele, quem reprova é a página
cp "$T/novo/web/teste-aparelhos/gravador-video.js" "$T/hoje/web/teste-aparelhos/"
AMB="not a git repository\|Command failed\|Cannot find module\|ERR_MODULE_NOT_FOUND"
roda(){ (cd "$1" && node tests/node-smoke-gravador-video.mjs > "$1.grav.txt" 2>&1; echo $?; node tests/node-smoke-religacao-video-notebook.mjs > "$1.rel.txt" 2>&1; echo $?); }
set -- $(roda "$T/novo"); [ "$1" = 0 ] && ok "gravador verde na versão nova ($(tail -1 "$T/novo.grav.txt"))" || falha "gravador reprova na versão nova"; [ "$2" = 0 ] && ok "religação verde na versão nova ($(tail -1 "$T/novo.rel.txt"))" || falha "religação reprova na versão nova"
set -- $(roda "$T/hoje")
grep -q "$AMB" "$T/hoje.grav.txt" && falha "CONTROLE do gravador reprovou por erro de ambiente, não pela página" || { [ "$1" != 0 ] && ok "CONTROLE: gravador reprova na volta ideal sozinha ($(tail -1 "$T/hoje.grav.txt"))" || falha "CONTROLE: gravador passou na volta ideal sozinha (régua cega)"; }
grep -q "$AMB" "$T/hoje.rel.txt" && falha "CONTROLE da religação reprovou por erro de ambiente, não pela página" || { [ "$2" != 0 ] && ok "CONTROLE: religação reprova na volta ideal sozinha ($(tail -1 "$T/hoje.rel.txt"))" || falha "CONTROLE: religação passou na volta ideal sozinha (régua cega)"; }
echo "$OK ok, $FA falha"; [ $FA = 0 ]
