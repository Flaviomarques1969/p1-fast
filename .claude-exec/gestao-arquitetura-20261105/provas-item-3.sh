#!/bin/bash
# Catraca do item 3 da fila da arquitetura (relógio do GPS em tudo). 06/11/2026.
# Régua nasce da FONTE: o que se mede sai do `git diff BASE REF` (arquivos, eventos públicos, nomes de evento gravados,
# casas novas do cérebro), do package.json (lista do smoke) e da contagem de [Fact]/[InlineData] nos testes novos —
# nunca de lista digitada aqui. Fail-closed: o que a fonte manda existir e a régua não acha = FALHA com o nome.
# Toda régua tem controle: a mesma checagem rodada na BASE (ou numa cópia sabotada) TEM de reprovar, e mutação que
# reprova por módulo faltando / erro de compilação conta como FALHA (motivo errado), nunca como controle bom.
# Tudo roda numa CÓPIA LIMPA do REF (git worktree temporário + node_modules emprestado da oficial, apagados no fim).
# Uso: bash provas-item-3.sh [ref]  (padrão: claude/relogio-gps-20261106). Placar "N ok, M falha"; saída 1 se falhar.
# Leva ~12–15 min (dotnet test ~8x + compilação da tela 2x + smoke inteiro + gerador da cópia 2x + prova local da
# nuvem no docker ~6 min — colima LIGADO, senão a seção 12 FALHA): no fecho, rodar em 2º plano por
#   python3 ~/.claude/hooks/prova-na-entrega.py --recibo "<esta pasta>/provas-item-3.sh"
AQUI="$(cd "$(dirname "$0")" && pwd)"
REPO="/Users/imac/Projetos/p1fast-worktrees/relogio-gps"     # cópia de trabalho da branch (só o .git dela é usado)
OFICIAL="/Users/imac/Projetos/P1 Fast"                         # de onde vem o node_modules emprestado
REF="${1:-claude/relogio-gps-20261106}"; BASE=16aea9986; MINDOM=765
DOM=windows/cockpit/P1Fast.Cockpit.Domain; DOMT=windows/cockpit/P1Fast.Cockpit.Domain.Tests; UI=windows/cockpit/P1Fast.Cockpit.UI
OK=0; FA=0; ok(){ echo "ok    $1"; OK=$((OK+1)); }; falha(){ echo "FALHA $1"; FA=$((FA+1)); }
# o Mac só tem o .NET 10 e os testes são net8.0: sem ROLL_FORWARD o test host nem abre (triagem 1, 06/11 02:3x = régua);
# saída em inglês porque a régua lê o resumo do compilador (em pt-BR sai «0 Erro(s)»).
export DOTNET_ROLL_FORWARD=Major DOTNET_CLI_UI_LANGUAGE=en
FILA="$HOME/.claude/fila-pesada/na-fila.sh"; [ -x "$FILA" ] || FILA=""
pesado(){ if [ -n "$FILA" ]; then "$FILA" -- "$(printf '%q ' "$@")"; else "$@"; fi; }   # a fila junta os argumentos num texto: vai já citado
cd "$REPO" || { echo "FALHA sem a cópia $REPO"; echo "0 ok, 1 falha"; exit 1; }
REFC=$(git rev-parse --verify -q "$REF^{commit}") || { echo "FALHA ref $REF não existe"; echo "0 ok, 1 falha"; exit 1; }
# pasta de trabalho DENTRO da pasta pessoal: o docker do Mac (colima, mounts: []) só enxerga $HOME — numa pasta do
# mktemp (/var/folders) a função da seção 12 chegava VAZIA no edge-runtime (triagem rodada 3, 06/11 03h5x: régua errada).
mkdir -p "$HOME/.cache"; T=$(mktemp -d "$HOME/.cache/provas-item-3.XXXXXX")
limpa(){ git -C "$REPO" worktree remove --force "$T/ref" 2>/dev/null; git -C "$REPO" worktree remove --force "$T/base" 2>/dev/null
         git -C "$REPO" worktree prune 2>/dev/null; rm -rf "$T"; }
trap limpa EXIT
echo "item 3 · REF $REF = ${REFC:0:9} · BASE $BASE · $(date '+%d/%m %H:%M')"

# ── 1) composição ──
git merge-base --is-ancestor $BASE "$REFC" && ok "BASE $BASE é ancestral do REF" || falha "BASE $BASE fora do REF"
N=$(git rev-list --count $BASE.."$REFC"); [ "$N" -ge 5 ] && ok "$N commits do item acima da BASE" || falha "só $N commits acima da BASE"
[ -z "$(git branch -r --contains "$REFC" 2>/dev/null)" ] && ok "REF não está em nenhum ramo remoto (nada publicado)" || falha "REF já está no remoto: $(git branch -r --contains "$REFC" | tr '\n' ' ')"
git diff --quiet $BASE "$REFC" -- ios && ok "iPhone (ios/) intocado — iPhone não é TV, cópia da ponte fica" || falha "ios/ mudou: $(git diff --name-only $BASE "$REFC" -- ios | tr '\n' ' ')"

git diff --name-only $BASE "$REFC" > "$T/mudou"
git diff --name-only --diff-filter=A $BASE "$REFC" > "$T/novos"
grep -E '^tests/.*\.mjs$' "$T/mudou" > "$T/testes-js" || true
grep -E "^$DOMT/.*\.cs$" "$T/mudou" > "$T/testes-cs" || true
[ -s "$T/testes-js" ] && [ -s "$T/testes-cs" ] && ok "testes mudados na branch: $(wc -l < "$T/testes-js" | tr -d ' ') JS + $(wc -l < "$T/testes-cs" | tr -d ' ') C#" || falha "branch sem teste JS ou C# mudado"

# ── 2) todo arquivo de código mudado é citado pelo NOME num teste mudado (tela da UI = compila no Mac, item 6) ──
cita(){ # $1 = nome; $2 = lista de testes; procura no REF
  while read -r t; do git show "$REFC:$t" | grep -qF -- "$1" && return 0; done < "$2"; return 1; }
cat "$T/testes-js" "$T/testes-cs" > "$T/todos"
NCOD=0
while read -r f; do
  case "$f" in
    tests/*|$DOMT/*|*.md|package.json|package-lock.json) continue;;
    $UI/*.cs) NCOD=$((NCOD+1)); echo "      (tela) $f → prova = compilação no Mac (item 6)"; continue;;
    *.gz|*/fixtures/*) chave=$(basename "$(dirname "$f")"); lista="$T/todos";;
    supabase/migrations/[0-9][0-9][0-9][0-9]_*.sql) chave="mig $(basename "$f" | cut -c1-4)"; lista="$T/testes-js";;  # o smoke lê a pasta inteira; M-MIG (seção 9) prova
    *.cs) chave=$(basename "$f" .cs); lista="$T/testes-cs";;
    *) chave=$(basename "$f"); lista="$T/testes-js";;
  esac
  NCOD=$((NCOD+1))
  cita "$chave" "$lista" && ok "citado num teste mudado: $chave" || falha "ninguém testa $f (nome «$chave» não aparece em teste mudado)"
done < "$T/mudou"
[ "$NCOD" -ge 5 ] && ok "régua viu $NCOD arquivos de código" || falha "régua viu só $NCOD arquivos de código (cega?)"
cita "arquivo-que-nao-existe-item3.js" "$T/testes-js" && falha "CONTROLE: a régua de citação acha nome inventado (cega)" || ok "CONTROLE: nome inventado não é achado"

# ── 3) todo `public event` novo do Domain tem quem ouça na tela (+=) ──
git diff $BASE "$REFC" -- $DOM | grep -E '^\+[^+].*public event ' | sed -E 's/.*public event [^ ]+ +([A-Za-z0-9_]+).*/\1/' | sort -u > "$T/eventos"
[ -s "$T/eventos" ] && ok "eventos públicos novos no Domain: $(tr '\n' ' ' < "$T/eventos")" || falha "nenhum public event novo achado (o item cria ReciboTvRecebido — régua cega?)"
ouve(){ git grep -qE "\.$2 *\+=" "$1" -- "$UI/*.cs"; }
while read -r e; do
  ouve "$REFC" "$e" && ok "a tela ouve $e (+=)" || falha "ninguém na tela ouve $e"
  ouve $BASE "$e" && falha "CONTROLE: $e já era ouvido na BASE (régua não vê a mudança)" || ok "CONTROLE: na BASE ninguém ouve $e"
done < "$T/eventos"

# ── 4) nomes de evento que a branch passa a gravar/mandar estão no CONTRATO_DADOS; casas novas do cérebro registradas ──
git diff $BASE "$REFC" -- web windows | grep -E '^\+[^+]' \
  | grep -oE "nome = \"[a-z][a-z-]+\"|Evento(DeFora)?\(\"[a-z][a-z-]+\"|event: *'[a-z][a-z-]+'" \
  | grep -oE "[\"'][a-z][a-z-]+[\"']" | tr -d "\"'" | sort -u > "$T/nomes"
[ -s "$T/nomes" ] && ok "nomes de evento novos na fonte: $(tr '\n' ' ' < "$T/nomes")" || falha "nenhum nome de evento novo achado (régua cega?)"
while read -r n; do
  # o contrato escreve o nome entre crases ou aspas simples (triagem 1: a régua só aceitava aspas = régua errada)
  git show "$REFC:docs/CONTRATO_DADOS.md" | grep -qE "[\`']$n[\`']" && ok "CONTRATO_DADOS registra '$n'" || falha "CONTRATO_DADOS não registra '$n'"
  git show "$BASE:docs/CONTRATO_DADOS.md" | grep -qE "[\`']$n[\`']" && echo "      (aviso) '$n' já estava no contrato da BASE" || ok "CONTROLE: '$n' não estava no contrato da BASE"
done < "$T/nomes"
grep -E '^web/command-box/cerebro/.*\.js$' "$T/novos" > "$T/casas" || true
[ -s "$T/casas" ] && ok "casas novas do cérebro: $(tr '\n' ' ' < "$T/casas")" || falha "nenhuma casa nova no cérebro (o item cria hora-do-gps.js — régua cega?)"
while read -r c; do b=$(basename "$c")
  git show "$REFC:docs/CONTRATO_DADOS.md" | grep -qF "$b" && ok "CONTRATO_DADOS tem a casa $b" || falha "CONTRATO_DADOS sem a casa $b"
  git show "$REFC:tests/node-smoke-arquitetura-dado.mjs" | grep -qF "$b" && ok "trava da arquitetura conhece $b" || falha "trava da arquitetura não conhece $b"
  git show "$BASE:docs/CONTRATO_DADOS.md" | grep -qF "$b" && falha "CONTROLE: $b já estava no contrato da BASE" || ok "CONTROLE: $b não estava no contrato da BASE"
done < "$T/casas"

# ── 5) cópias limpas ──
if git worktree add -q --detach "$T/ref" "$REFC" && git worktree add -q --detach "$T/base" $BASE; then ok "cópias limpas do REF e da BASE criadas"
else falha "não criei as cópias limpas"; echo "$OK ok, $FA falha"; exit 1; fi
for d in "$T/ref" "$T/base"; do ln -s "$OFICIAL/node_modules" "$d/node_modules"; done
[ -z "$(git -C "$T/ref" status --porcelain)" ] && ok "node_modules emprestado não suja a cópia (ignorado)" || falha "cópia suja: $(git -C "$T/ref" status --porcelain | head -3 | tr '\n' ' ')"

# ── 6) Domain: dotnet test inteiro na cópia limpa ──
contar_trx(){ python3 - "$1" "$2" <<'PY'
import sys, re, xml.etree.ElementTree as ET
trx, classes = sys.argv[1], sys.argv[2].split(',')
try: r = ET.parse(trx).getroot()
except Exception as e: print('ERRO', e); sys.exit(0)
ns = {'t': r.tag.split('}')[0].strip('{')}
res = r.findall('.//t:UnitTestResult', ns)
p = sum(1 for x in res if x.get('outcome') == 'Passed'); f = sum(1 for x in res if x.get('outcome') == 'Failed')
porc = {c: sum(1 for x in res if re.search(r'(^|\.)' + re.escape(c) + r'\.', x.get('testName', '')) and x.get('outcome') == 'Passed') for c in classes}
print(p, f, ' '.join(f'{c}={n}' for c, n in porc.items()))
PY
}
CLASSES=$(while read -r t; do git show "$REFC:$t" | grep -oE 'public (sealed )?class [A-Za-z0-9_]+Tests' | awk '{print $NF}'; done < "$T/testes-cs" | sort -u | paste -sd, -)
pesado dotnet test "$T/ref/$DOMT" --results-directory "$T" --logger "trx;LogFileName=dom.trx" > "$T/dom.txt" 2>&1
set -- $(contar_trx "$T/dom.trx" "$CLASSES")
if [ "$1" = ERRO ] || [ -z "$1" ] || [ $(( $1 + $2 )) = 0 ]; then falha "dotnet test Domain não rodou nenhum teste ($(grep -m1 -iE 'framework|error|anulad|aborted' "$T/dom.txt" | cut -c1-120))"
else
  [ "$2" = 0 ] && [ "$1" -ge $MINDOM ] && ok "Domain $1 passaram, 0 falha (piso $MINDOM medido em 8346198e4)" || falha "Domain: $1 passaram, $2 falharam (piso $MINDOM)"
  shift 2
  for kv in "$@"; do c=${kv%%=*}; n=${kv#*=}; f=$(grep -rlF "class $c" "$T/ref/$DOMT" --include=*.cs | head -1)
    esp=$(( $(grep -cE '^\s*\[Fact' "$f") + $(grep -cE '^\s*\[InlineData' "$f") ))
    [ "$n" = "$esp" ] && [ "$esp" -gt 0 ] && ok "testes novos rodaram: $c $n/$esp (contagem da fonte: [Fact]+[InlineData])" || falha "$c rodou $n, a fonte manda $esp"
  done
fi

# ── 7) mutações no Domain (C#): TÊM de reprovar pelo teste, nunca por compilação ──
mutar(){ python3 - "$1" "$2" "$3" <<'PY'
import sys
p, a, b = sys.argv[1], sys.argv[2], sys.argv[3]
s = open(p, encoding='utf-8').read()
if s.count(a) != 1: print(f'ERRO: trecho aparece {s.count(a)}x em {p}'); sys.exit(2)
open(p, 'w', encoding='utf-8').write(s.replace(a, b))
PY
}
mut_cs(){ # $1 rótulo, $2 arquivo, $3 de, $4 para, $5 classe de teste
  local F="$T/ref/$2"
  mutar "$F" "$3" "$4" || { falha "MUTAÇÃO $1: trecho não achado (régua velha — reescrever a mutação)"; return; }
  rm -f "$T/mut.trx"
  pesado dotnet test "$T/ref/$DOMT" --filter "FullyQualifiedName~$5" --results-directory "$T" --logger "trx;LogFileName=mut.trx" > "$T/mut.txt" 2>&1
  git -C "$T/ref" checkout -q -- "$2"
  # veredito pelo resultado estruturado (trx), não pelo texto: 0 testes rodados = ambiente, nunca "passou"
  local r; r=$(contar_trx "$T/mut.trx" "$5"); set -- "$1" "$5" $r
  if grep -qE 'error CS[0-9]+' "$T/mut.txt"; then falha "MUTAÇÃO $1 reprovou por COMPILAÇÃO (motivo errado): $(grep -m1 -oE 'error CS[0-9]+[^[]*' "$T/mut.txt")"
  elif [ "$3" = ERRO ] || [ -z "$3" ] || [ $(( $3 + $4 )) = 0 ]; then falha "MUTAÇÃO $1: nenhum teste rodou (ambiente): $(grep -m1 -iE 'framework|error|anulad|aborted' "$T/mut.txt" | cut -c1-120)"
  elif [ "$4" -gt 0 ]; then ok "MUTAÇÃO $1 reprova $2 ($4 falha(m), $3 passa(m))"
  else falha "MUTAÇÃO $1 passou em $2 ($3 passaram, régua cega)"; fi
}
mut_cs "M1 fix com UTC carimbado pela chegada" "$DOM/RelogioGps.cs" "{ outp[i] = u; FixesPelaUtc++; }" "{ outp[i] = pelaChegada[i]; FixesPelaUtc++; }" RelogioGpsItem3Tests
mut_cs "M2 ponto do GPS sem a hora do fix" "$DOM/SessionRecorder.cs" "TWall = tWall ?? _wall()," "TWall = _wall()," RelogioGpsItem3Tests
mut_cs "M3 recibo da TV segura a sessão" "$DOM/SessionRecorder.cs" "null, false, seguraSessao: false)" "null, false, seguraSessao: true)" ReciboTvItem3Tests
# consertos do revisor (06/11 03h): (3)+(4) relógio monotônico; (7) byte @22 — mesmas mutações provadas no scratchpad
mut_cs "M7 (3)+(4) diferença do relógio nunca expira" "$DOM/RelogioGps.cs" "return Math.Abs(parede - mono - Interlocked.Read(ref _paredeMenosMono)) <= PuloRelogioMs;" "return Math.Abs(parede - mono - Interlocked.Read(ref _paredeMenosMono)) >= 0;" RelogioGpsItem3Tests
mut_cs "M8 (3)+(4) pulo do relógio não zera a janela" "$DOM/RelogioGps.cs" $'            _janela.Clear();\n            PulosDoRelogio++;' '            PulosDoRelogio++;' RelogioGpsItem3Tests
mut_cs "M9 (7) hora do quadro ignora o byte @22" "$DOM/RaceBoxUbxParser.cs" $'        if ((confirmacao & ConfirmacaoDisponivel) != 0\n            && (confirmacao & DataHoraConfirmadas) != DataHoraConfirmadas) return null;\n' '' RelogioGpsItem3Tests
mut_cs "M10 (7) exige data/hora confirmadas mesmo sem o bit 5" "$DOM/RaceBoxUbxParser.cs" $'        if ((confirmacao & ConfirmacaoDisponivel) != 0\n            && (confirmacao & DataHoraConfirmadas) != DataHoraConfirmadas) return null;\n' $'        if ((confirmacao & DataHoraConfirmadas) != DataHoraConfirmadas) return null;\n' RelogioGpsItem3Tests
[ -z "$(git -C "$T/ref" status --porcelain)" ] && ok "cópia limpa de novo depois das mutações C#" || falha "mutação ficou na cópia: $(git -C "$T/ref" status --porcelain | tr '\n' ' ')"

# ── 8) tela da UI: C# compila no Mac contra o Domain do REF; controle sabotado TEM de dar erro CS ──
compila(){ # $1 pasta da UI; $2 saída
  rm -rf "$T/cui"; mkdir -p "$T/cui/gerado"; cp "$AQUI/compilar-ui-item3/compilar-ui.csproj.molde" "$T/cui/CompilarUi.csproj"
  python3 "$AQUI/compilar-ui-item3/gerar-stubs-ui.py" "$1" "$T/cui/gerado" > "$2" 2>&1 || return 3
  pesado dotnet build "$T/cui/CompilarUi.csproj" -p:UiDir="$1" -p:DomainProj="$T/ref/$DOM/P1Fast.Cockpit.Domain.csproj" >> "$2" 2>&1
}
compila "$T/ref/$UI" "$T/ui.txt"; RC=$?
NUI=$(ls "$T/ref/$UI"/*.cs | wc -l | tr -d ' ')
[ $RC = 0 ] && grep -qE ' 0 (Error|Erro)' "$T/ui.txt" && ok "tela da UI compila no Mac: $NUI arquivos da UI, $(grep -m1 -oE '[0-9]+ (Warning|Aviso)' "$T/ui.txt"), 0 erro" || falha "tela da UI não compila (rc $RC): $(grep -m1 -oE 'error [A-Z]+[0-9]+[^[]*' "$T/ui.txt")"
rm -rf "$T/uisab"; cp -R "$T/ref/$UI" "$T/uisab"
EV=$(head -1 "$T/eventos")
python3 - "$T/uisab/MainWindow.Live.cs" "$EV" <<'PY'
import sys, re
p, ev = sys.argv[1], sys.argv[2]
s = open(p, encoding='utf-8').read()
s2 = s.replace('.' + ev + ' +=', '.' + ev + 'QueNaoExiste +=', 1)
open(p, 'w', encoding='utf-8').write(s2); print('sabotado' if s2 != s else 'NADA')
PY
compila "$T/uisab" "$T/uisab.txt"; RC=$?
[ $RC != 0 ] && grep -qE 'error CS1061' "$T/uisab.txt" && ok "CONTROLE: tela sabotada ($EV inexistente) NÃO compila (CS1061)" || falha "CONTROLE: tela sabotada compilou ou falhou por outro motivo (rc $RC) — compilação cega"

# ── 9) JS: todo teste mudado está no smoke e passa; mutações JS TÊM de reprovar ──
python3 - "$T/ref/package.json" "$T/testes-js" "$T/ref" > "$T/lista.txt" <<'PY'
import json, sys, os
s = json.load(open(sys.argv[1]))['scripts']['smoke']
cmds = [c.strip() for c in s.split('&&')]
arqs = [c.split()[1] for c in cmds if c.startswith('node ')]
for t in open(sys.argv[2]).read().split():
    if t.startswith('tests/e2e-local-'): print('LOCAL', t); continue   # só roda contra a API local: seção 12
    print(('ok' if t in arqs else 'FORA'), t)
for a in arqs:
    if not os.path.exists(os.path.join(sys.argv[3], a)): print('SUMIU', a)
PY
while read -r st t; do case "$st" in ok) ok "teste mudado está no npm run smoke: $t";; LOCAL) echo "      (local) $t → roda na prova local da nuvem (seção 12)";; FORA) falha "teste mudado fora do npm run smoke: $t";; SUMIU) falha "smoke chama arquivo que não existe: $t";; esac; done < "$T/lista.txt"
AMB='Cannot find module|ERR_MODULE_NOT_FOUND|SyntaxError|ReferenceError: .* is not defined'
grep -v '^tests/e2e-local-' "$T/testes-js" > "$T/testes-js-node"
while read -r t; do (cd "$T/ref" && node "$t" > "$T/js.txt" 2>&1); rc=$?
  [ $rc = 0 ] && ok "verde no REF: $t ($(grep -E '[0-9]+ *(ok|passou)|RESULTADO' "$T/js.txt" | tail -1 | tr -s ' ' | cut -c1-60))" || falha "reprova no REF: $t (rc $rc): $(tail -2 "$T/js.txt" | tr '\n' ' ' | cut -c1-160)"
done < "$T/testes-js-node"
mut_js(){ # $1 rótulo, $2 arquivo, $3 de, $4 para, $5 teste, $6 (opcional) regex que TEM de aparecer numa linha FAIL
  mutar "$T/ref/$2" "$3" "$4" || { falha "MUTAÇÃO $1: trecho não achado (régua velha)"; return; }
  (cd "$T/ref" && node "$5" > "$T/mutjs.txt" 2>&1); local rc=$?
  git -C "$T/ref" checkout -q -- "$2"
  if grep -qE "$AMB" "$T/mutjs.txt"; then falha "MUTAÇÃO $1 reprovou por erro de módulo/sintaxe (motivo errado)"
  elif [ $rc != 0 ] && [ -n "${6:-}" ] && ! grep -E '^\s*(FAIL|FALHA|✗)' "$T/mutjs.txt" | grep -qE "$6"; then falha "MUTAÇÃO $1 reprovou, mas nenhuma linha FAIL fala de «$6» (motivo errado)"
  elif [ $rc != 0 ]; then ok "MUTAÇÃO $1 reprova $5 ($(grep -E '[0-9]+ *(ok|fail|falha)' "$T/mutjs.txt" | tail -1 | tr -s ' ' | cut -c1-50))"
  else falha "MUTAÇÃO $1 passou em $5 (régua cega)"; fi
}
mut_js "M4 linha da gravação fica no relógio do notebook" web/command-box/cerebro/hora-do-gps.js "  if (!rel) return t;" "  return t;" tests/node-smoke-hora-do-gps.mjs
mut_js "M5 TV mede atraso absoluto sem conferir relogio:'gps'" web/command-box/cerebro/cerebro-tv-sinal.js "p.relogio === 'gps'" "true" tests/node-smoke-tv-honesta.mjs
mut_js "M6 pacote da nuvem velho (fonte mudou, pacote não)" web/command-box/cerebro/hora-do-gps.js "export function doNotebookParaGps(" "export function doNotebookParaGps( /* mudou */" tests/node-smoke-volta-sozinha.mjs
# consertos do revisor (06/11 03h): (1) nuvem casa pela hora do GPS; (2) recibo fora do AO VIVO; (6) VERSAO /3; (7) @22
mut_js "M11 (1) orquestra não manda a hora do GPS (p_inicio_ms)" supabase/functions/volta-sozinha/orquestra.mjs "{ p_gravacao: gravacao, p_inicio_ms: Number.isFinite(r.inicioMs) ? r.inicioMs : null }" "{ p_gravacao: gravacao }" tests/node-smoke-volta-sozinha.mjs 'p_inicio_ms|hora do GPS'
mut_js "M12 (2) recibo da TV sai no AO VIVO de qualquer página" web/cockpit/cloud-bridge.js "if (CHANNEL_NAME === 'cockpit-bubi-live' && HOST_DA_PAGINA !== HOST_DO_AR) {" "if (CHANNEL_NAME === 'cockpit-bubi-live' && false) {" tests/node-smoke-canal-recusa.mjs 'recibo NÃO sai'
mut_js "M13 (6) carimbo da análise volta a /2" web/command-box/cerebro/volta-sozinha.js "export const VERSAO = 'volta-sozinha/3';" "export const VERSAO = 'volta-sozinha/2';" tests/node-smoke-volta-sozinha.mjs 'sessão: ideal.*versão carimbada'
mut_js "M14 (7) hora do quadro ignora o byte @22 (JS)" web/command-box/cerebro/hora-do-gps.js $'  if (conf == null || ((conf & CONFIRMACAO_DISPONIVEL) && (conf & DATA_HORA_CONFIRMADAS) !== DATA_HORA_CONFIRMADAS)) return null;\n' '' tests/node-smoke-hora-do-gps.mjs '@22'
# M-MIG: sem a migration do item (número da seção 2) na pasta, o smoke TEM de reprovar na seção 10 dele
M57=$(cd "$T/ref" && git diff --name-only --diff-filter=A $BASE "$REFC" -- supabase/migrations | head -1)
if [ -z "$M57" ]; then falha "M-MIG: o item não criou migration (régua cega?)"
else rm "$T/ref/$M57"; (cd "$T/ref" && node tests/node-smoke-volta-sozinha.mjs > "$T/mutmig.txt" 2>&1); rcm=$?; git -C "$T/ref" checkout -q -- "$M57"
  if grep -qE "$AMB" "$T/mutmig.txt"; then falha "M-MIG reprovou por erro de módulo/sintaxe (motivo errado)"
  elif [ $rcm != 0 ] && grep -E '^\s*FAIL' "$T/mutmig.txt" | grep -qE 'p_inicio_ms|hora do GPS|0057'; then ok "M-MIG sem $(basename "$M57") o smoke volta-sozinha reprova pela seção 10 ($(grep RESULTADO "$T/mutmig.txt" | tail -1 | tr -s ' '))"
  else falha "M-MIG sem $(basename "$M57"): smoke rc $rcm sem FAIL da seção 10 (régua cega)"; fi; fi
[ -z "$(git -C "$T/ref" status --porcelain)" ] && ok "cópia limpa de novo depois das mutações JS" || falha "mutação JS ficou na cópia"

# ── 9b) régua da cópia compacta (conserto 7): com o corte velho de 26 bytes o gerador TEM de recusar; com o de 29 regera
#        as 3 gravações byte a byte iguais às do git (gzip sem data) ──
GF=tools/gerar-fixture-volta-sozinha.mjs
(cd "$T/ref" && node "$GF" > "$T/gf29.txt" 2>&1); rc29=$?
[ $rc29 = 0 ] && [ "$(grep -c '^igual' "$T/gf29.txt")" = 4 ] && [ -z "$(git -C "$T/ref" status --porcelain web/command-box/fixtures)" ] \
  && ok "gerador da cópia compacta (29 bytes): 3 gravações + resumo do dia iguais, cópia regerada = a do git byte a byte" \
  || falha "gerador da cópia compacta (29 bytes): rc $rc29, $(grep -c '^igual' "$T/gf29.txt") iguais, fixtures $(git -C "$T/ref" status --porcelain web/command-box/fixtures | wc -l | tr -d ' ') mudadas"
git -C "$T/ref" checkout -q -- web/command-box/fixtures
if mutar "$T/ref/$GF" "const RAWHEX_BYTES = 29;" "const RAWHEX_BYTES = 26;"; then
  (cd "$T/ref" && node "$GF" > "$T/gf26.txt" 2>&1); rc26=$?; git -C "$T/ref" checkout -q -- "$GF"
  [ $rc26 != 0 ] && grep -q 'RECUSADO' "$T/gf26.txt" && [ -z "$(git -C "$T/ref" status --porcelain web/command-box/fixtures)" ] \
    && ok "CONTROLE: corte velho de 26 bytes (sem o @22) = gerador RECUSA e não grava nada" \
    || falha "CONTROLE: corte de 26 bytes não foi recusado (rc $rc26) — régua da cópia cega"
else falha "CONTROLE 26 bytes: trecho RAWHEX_BYTES = 29 não achado (régua velha)"; fi
git -C "$T/ref" checkout -q -- web/command-box/fixtures 2>/dev/null
[ -z "$(git -C "$T/ref" status --porcelain)" ] && ok "cópia limpa depois do gerador" || falha "gerador sujou a cópia: $(git -C "$T/ref" status --porcelain | head -3 | tr '\n' ' ')"

# ── 10) smoke inteiro no REF, um por um; quem reprova TEM de reprovar igual na BASE (herdada), senão é regressão ──
python3 - "$T/ref" "$T/base" <<'PY' > "$T/smoke.txt"
import json, subprocess, sys, os, re, time
ref, base = sys.argv[1], sys.argv[2]
cmds = [c.strip() for c in json.load(open(os.path.join(ref, 'package.json')))['scripts']['smoke'].split('&&')]
FAIL = re.compile(r'^\s*(✗|FAIL\b|FALHA\b|not ok\b)(.*)$')
def roda(cwd, c):
    p = subprocess.run(c, shell=True, cwd=cwd, capture_output=True, text=True)
    out = p.stdout + p.stderr
    return p.returncode, {m.group(0).strip() for l in out.splitlines() if (m := FAIL.match(l))}
t0 = time.time(); ok = 0; her = []; reg = []
for c in cmds:
    rc, f = roda(ref, c)
    if rc == 0: ok += 1; continue
    arq = c.split()[1] if c.startswith('node ') else ''
    if not arq or not os.path.exists(os.path.join(base, arq)): reg.append(f'{c} (não existe na BASE)'); continue
    rcb, fb = roda(base, c)
    if rcb != 0 and f and f <= fb: her.append(f'{arq} ({len(f)} linha(s) iguais na BASE)')
    else: reg.append(f'{c} (BASE rc {rcb}; linhas novas: {sorted(f - fb)[:3]})')
print(f'TOTAL {len(cmds)} OK {ok} SEG {round(time.time()-t0)}')
for h in her: print('HERDADA', h)
for r in reg: print('REGRESSAO', r)
PY
read -r _ TOT _ SOK _ SEG < <(grep '^TOTAL' "$T/smoke.txt")
[ -n "$TOT" ] && [ "$TOT" -ge 90 ] && ok "smoke inteiro no REF: $SOK/$TOT verdes em ${SEG}s (lista lida do package.json)" || falha "smoke não rodou ou lista curta ($TOT)"
grep '^HERDADA' "$T/smoke.txt" | while read -r _ x; do echo "      (herdada) $x"; done
NH=$(grep -c '^HERDADA' "$T/smoke.txt"); NR=$(grep -c '^REGRESSAO' "$T/smoke.txt")
[ "$NR" = 0 ] && ok "nenhuma regressão: $NH reprova(m) igual na BASE (herdadas)" || { falha "$NR regressão(ões) no smoke:"; grep '^REGRESSAO' "$T/smoke.txt"; }
[ -z "$(git -C "$T/ref" status --porcelain)" ] && ok "smoke não sujou a cópia" || falha "smoke sujou a cópia: $(git -C "$T/ref" status --porcelain | head -3 | tr '\n' ' ')"

# ── 12) prova local da nuvem NO REF (conserto 1: a nuvem casa a sessão pela hora do GPS; roda o e2e-local) ──
if ! docker info >/dev/null 2>&1; then falha "prova local da nuvem: docker (colima) desligado — ligar e rodar de novo"
elif ! docker run --rm -v "$T/ref/supabase/functions/volta-sozinha:/x:ro" alpine:3 ls /x 2>/dev/null | grep -qx index.ts; then
  falha "prova local da nuvem: o docker NÃO enxerga a cópia $T/ref (pasta fora do que o colima monta) — a função subiria vazia"
else
  ok "docker enxerga a função da cópia (index.ts visível dentro do container)"
  (cd "$T/ref" && pesado bash tools/prova-local-volta-sozinha.sh) > "$T/nuvem.txt" 2>&1; rcn=$?
  cp "$T/nuvem.txt" "${SAIDA_NUVEM:-/dev/null}" 2>/dev/null || true
  FIN=$(grep -E '^RESULTADO: ' "$T/nuvem.txt" | tail -1)
  NN=$(echo "$FIN" | sed -nE 's/^RESULTADO: ([0-9]+)\/([0-9]+).*/\1 \2/p')
  set -- $NN
  [ $rcn = 0 ] && [ -n "${1:-}" ] && [ "$1" = "$2" ] && [ "$2" -ge 28 ] && ok "prova local da nuvem no REF: $FIN (piso 28 medido em 1801238ed)" || falha "prova local da nuvem no REF: rc $rcn, «$FIN»: $(grep -E '^\s*FAIL' "$T/nuvem.txt" | head -3 | tr -s ' ' | tr '\n' ' ' | cut -c1-200)"
  for e in "orquestra contra a API local (tests/e2e-local-volta-sozinha.mjs)" "notebook 5 d 4 h atrás: pronta na sessão do app de 31/10" "roda de novo sem erro (idempotente), depois da 0055 e da 0056"; do
    grep -E '^\s*ok ' "$T/nuvem.txt" | grep -qF "$e" && ok "prova local cobriu: $e" || falha "prova local NÃO mostrou ok para: $e"; done
fi
[ -z "$(docker ps -q --filter name=vs-pg 2>/dev/null)" ] && ok "prova local removeu os containers" || falha "containers da prova local ficaram de pé"

echo "$OK ok, $FA falha"; [ $FA = 0 ]
