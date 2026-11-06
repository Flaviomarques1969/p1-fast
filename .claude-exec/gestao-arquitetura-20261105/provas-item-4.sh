#!/bin/bash
# Catraca do item 4 da fila da arquitetura (acelerar × rolar + zerar no box em toda saída). 06/11/2026.
# Molde: provas-item-3.sh. Régua nasce da FONTE: o que se mede sai do `git diff BASE REF` (arquivos, eventos públicos,
# chaves novas da gravação), do package.json (lista do smoke), da contagem de [Fact]/[InlineData] nos testes novos e
# da pasta das gravações de 31/10 — nunca de lista digitada aqui. Fail-closed: o que a fonte manda existir e a régua
# não acha = FALHA com o nome. Toda régua tem controle (BASE, cópia sabotada ou mutação) que TEM de reprovar; mutação
# que reprova por compilação / módulo faltando conta como FALHA (motivo errado), nunca como controle bom.
# Tudo roda numa CÓPIA LIMPA do REF (git worktree temporário + node_modules emprestado da oficial, apagados no fim).
# Uso: bash provas-item-4.sh [ref]  (padrão: claude/acelerar-rolar-20261106). Placar "N ok, M falha"; saída 1 se falhar.
# Leva ~20 min, estimativa (dotnet test ~12x + prova real do zero 6x + compilação da tela 2x + smoke inteiro + prova local
# da nuvem no docker ~6 min — colima LIGADO, senão a seção 12 FALHA): no fecho, rodar em 2º plano por
#   python3 ~/.claude/hooks/prova-na-entrega.py --recibo "<esta pasta>/provas-item-4.sh"
# 06/11 rodada 2 (consertos (1)(2)(7) + régua (3)(4) do revisor): MINDOM 803; ouvinte do evento pode ser classe do Domain
# que a tela cria; M10–M15 (zero só no autódromo com hora do GPS, arquivo exige X/Y/hora); M16–M18 (a tela liga o zero);
# M3 também na prova real A; prova real C piso 25 + M11–M13; seção 4 não lê argumento de chamada como chave gravada.
AQUI="$(cd "$(dirname "$0")" && pwd)"
REPO="/Users/imac/Projetos/p1fast-worktrees/acelerar-rolar"  # cópia de trabalho da branch (só o .git dela é usado)
OFICIAL="/Users/imac/Projetos/P1 Fast"                         # de onde vem o node_modules emprestado
FONTE="$OFICIAL/.claude-exec/voltas-bubi-20261031/fonte"      # gravações de 31/10 (sessao_dumps, 25 Hz)
REF="${1:-claude/acelerar-rolar-20261106}"; BASE=8346198e4; MINDOM=803
DOM=windows/cockpit/P1Fast.Cockpit.Domain; DOMT=windows/cockpit/P1Fast.Cockpit.Domain.Tests; UI=windows/cockpit/P1Fast.Cockpit.UI
CER=web/command-box/cerebro/cerebro-gps-tv.js
OK=0; FA=0; ok(){ echo "ok    $1"; OK=$((OK+1)); }; falha(){ echo "FALHA $1"; FA=$((FA+1)); }
# o Mac só tem o .NET 10 e os testes são net8.0: sem ROLL_FORWARD o test host nem abre (item 3, triagem 1);
# saída em inglês porque a régua lê o resumo do compilador (em pt-BR sai «0 Erro(s)»).
export DOTNET_ROLL_FORWARD=Major DOTNET_CLI_UI_LANGUAGE=en
FILA="$HOME/.claude/fila-pesada/na-fila.sh"; [ -x "$FILA" ] || FILA=""
pesado(){ if [ -n "$FILA" ]; then "$FILA" -- "$(printf '%q ' "$@")"; else "$@"; fi; }   # a fila junta os argumentos num texto: vai já citado
cd "$REPO" || { echo "FALHA sem a cópia $REPO"; echo "0 ok, 1 falha"; exit 1; }
REFC=$(git rev-parse --verify -q "$REF^{commit}") || { echo "FALHA ref $REF não existe"; echo "0 ok, 1 falha"; exit 1; }
# pasta de trabalho DENTRO da pasta pessoal: o docker do Mac (colima) só enxerga $HOME (item 3, triagem rodada 3)
mkdir -p "$HOME/.cache"; T=$(mktemp -d "$HOME/.cache/provas-item-4.XXXXXX")
limpa(){ git -C "$REPO" worktree remove --force "$T/ref" 2>/dev/null; git -C "$REPO" worktree remove --force "$T/base" 2>/dev/null
         git -C "$REPO" worktree prune 2>/dev/null; rm -rf "$T"; }
trap limpa EXIT
echo "item 4 · REF $REF = ${REFC:0:9} · BASE $BASE · $(date '+%d/%m %H:%M')"

# ── 1) composição ──
git merge-base --is-ancestor $BASE "$REFC" && ok "BASE $BASE (ponta do item 3) é ancestral do REF" || falha "BASE $BASE fora do REF"
N=$(git rev-list --count $BASE.."$REFC"); [ "$N" -ge 4 ] && ok "$N commits do item acima da BASE" || falha "só $N commits acima da BASE"
[ -z "$(git branch -r --contains "$REFC" 2>/dev/null)" ] && ok "REF não está em nenhum ramo remoto (nada publicado)" || falha "REF já está no remoto: $(git branch -r --contains "$REFC" | tr '\n' ' ')"
git diff --quiet $BASE "$REFC" -- ios && ok "ios/ intocado (a cópia da Apple TV mora na worktree tv-box-aovivo: aviso à janela dona na F5)" || falha "ios/ mudou: $(git diff --name-only $BASE "$REFC" -- ios | tr '\n' ' ')"
git diff --name-only $BASE "$REFC" > "$T/mudou"
git diff --name-only --diff-filter=A $BASE "$REFC" > "$T/novos"
grep -E '^tests/.*\.mjs$' "$T/mudou" > "$T/testes-js" || true
grep -E "^$DOMT/.*\.cs$" "$T/mudou" > "$T/testes-cs" || true
[ -s "$T/testes-js" ] && [ -s "$T/testes-cs" ] && ok "testes mudados na branch: $(wc -l < "$T/testes-js" | tr -d ' ') JS + $(wc -l < "$T/testes-cs" | tr -d ' ') C#" || falha "branch sem teste JS ou C# mudado"
ls "$FONTE"/sessao-*.json > "$T/gravacoes" 2>/dev/null
NG=$(wc -l < "$T/gravacoes" | tr -d ' '); [ "$NG" -ge 3 ] && ok "gravações de 31/10 na fonte: $NG" || falha "gravações de 31/10: só $NG em $FONTE"

# ── 2) todo arquivo de código mudado é citado pelo NOME num teste mudado (tela da UI = compila no Mac, seção 8;
#        pacote da função = carimbo sha que o smoke volta-sozinha confere, provado pela mutação M-PACOTE) ──
cita(){ while read -r t; do git show "$REFC:$t" | grep -qF -- "$1" && return 0; done < "$2"; return 1; }
cat "$T/testes-js" "$T/testes-cs" > "$T/todos"
NCOD=0
while read -r f; do
  case "$f" in
    tests/*|$DOMT/*|*.md|package.json|package-lock.json) continue;;
    $UI/*.cs) NCOD=$((NCOD+1)); echo "      (tela) $f → prova = compilação no Mac (seção 8)"; continue;;
    supabase/functions/*/cerebro.bundle.mjs) NCOD=$((NCOD+1))
      git grep -qF "$(basename "$(dirname "$f")")/cerebro.bundle.mjs" "$REFC" -- tests && ok "pacote $f conferido por um teste do smoke (carimbo sha; M-PACOTE na seção 9)" || falha "nenhum teste confere o pacote $f"; continue;;
    *.cs) chave=$(basename "$f" .cs); lista="$T/testes-cs";;
    *) chave=$(basename "$f"); lista="$T/testes-js";;
  esac
  NCOD=$((NCOD+1))
  cita "$chave" "$lista" && ok "citado num teste mudado: $chave" || falha "ninguém testa $f (nome «$chave» não aparece em teste mudado)"
done < "$T/mudou"
[ "$NCOD" -ge 5 ] && ok "régua viu $NCOD arquivos de código" || falha "régua viu só $NCOD arquivos de código (cega?)"
cita "arquivo-que-nao-existe-item4.js" "$T/testes-js" && falha "CONTROLE: a régua de citação acha nome inventado (cega)" || ok "CONTROLE: nome inventado não é achado"

# ── 3) todo `public event` novo do Domain tem quem ouça: a tela (+=), ou uma classe do Domain (+=) que a tela cria
#        (new Classe() — o ZeroFechado é ouvido pelo ZeroDoBoxAoVivo, que a tela cria no CarregarZeroDoBox) ──
# nome do evento = o último identificador antes de «;», «{» ou «=» (o tipo pode ter espaço: Action<ZeroDoBox, long>? — rodada 2 leu «long»)
NOME_EV='s/.*public event //; s/[[:space:]]*(;|\{|=).*//; s/.*[^A-Za-z0-9_]//'
git diff $BASE "$REFC" -- $DOM | grep -E '^\+[^+].*public event ' | sed -E "$NOME_EV" | sort -u > "$T/eventos"
NDECL=$(git diff $BASE "$REFC" -- $DOM | grep -E '^\+[^+].*public event ' | sort -u | wc -l | tr -d ' ')
CEV=$(printf '%s\n' '+ public event Action<A, long>? NomeComEspaco;' '+ public event Action Acessor { add { } remove { } }' | sed -E "$NOME_EV" | tr '\n' ' ')
[ "$CEV" = "NomeComEspaco Acessor " ] && ok "CONTROLE: régua do nome do evento lê tipo com espaço e evento com acessor ($CEV)" || falha "CONTROLE: régua do nome do evento leu «$CEV» (esperado «NomeComEspaco Acessor»)"
[ "$(wc -l < "$T/eventos" | tr -d ' ')" = "$NDECL" ] && ! grep -qxE 'long|int|bool|double|string|object|remove|add' "$T/eventos" && ok "régua leu um nome por declaração nova ($NDECL)" || falha "régua dos eventos: $NDECL declaração(ões), nomes lidos «$(tr '\n' ' ' < "$T/eventos")»"
[ -s "$T/eventos" ] && ok "eventos públicos novos no Domain: $(tr '\n' ' ' < "$T/eventos")" || falha "nenhum public event novo achado (o item cria ZeroFechado — régua cega?)"
ouve(){ # $1 commit, $2 evento → imprime quem ouve e volta 0; nada → volta 1
  git grep -qE "\.$2 *\+=" "$1" -- "$UI/*.cs" && { echo "a tela"; return 0; }
  local f c
  for f in $(git grep -lE "\.$2 *\+=" "$1" -- "$DOM/*.cs" 2>/dev/null); do
    for c in $(git show "$1:${f#*:}" | grep -oE 'public (sealed |static |abstract )*(partial )?class [A-Za-z0-9_]+' | awk '{print $NF}'); do
      git grep -qE "new $c\(" "$1" -- "$UI/*.cs" && { echo "$c (Domain, criado pela tela com new $c()"; return 0; }
    done
  done
  return 1
}
while read -r e; do
  q=$(ouve "$REFC" "$e") && ok "$e tem quem ouça (+=): $q" || falha "ninguém ouve $e (nem a tela, nem classe do Domain que a tela cria)"
  q=$(ouve $BASE "$e") && falha "CONTROLE: $e já era ouvido na BASE por $q (régua não vê a mudança)" || ok "CONTROLE: na BASE ninguém ouve $e"
done < "$T/eventos"
ouve "$REFC" "EventoInventadoItem4" > /dev/null && falha "CONTROLE: a régua acha ouvinte de evento inventado (cega)" || ok "CONTROLE: evento inventado não tem ouvinte"

# ── 4) chaves NOVAS que a tela passa a gravar (objeto do .jsonl / dicionário do canal) estão no CONTRATO_DADOS ──
git diff $BASE "$REFC" -- $UI > "$T/diff-ui"
python3 - "$T/diff-ui" > "$T/chaves" <<'PY'
import sys, re
mais, menos = set(), set()
obj = re.compile(r'(?:^|[{,])\s*([a-z][A-Za-z0-9]*)\s*(?==(?![=>])|,|\})')   # chave de objeto anônimo: «x = …», «x,», «x }»
dic = re.compile(r'\["([a-z][A-Za-z0-9]*)"\]\s*=')                          # chave de dicionário: ["x"] =
par = re.compile(r'\([^(){}]*\)')
def chaves(corpo):
    # argumento de chamada NÃO é chave gravada (rodada 2: «_zeroDoBox?.Fix(f.Lat, f.Lng, tWall, …)» dava 'tWall'):
    # tira os parênteses fechados SEM chaves dentro antes de procurar; «Gps(new { x = … })» continua lido
    while par.search(corpo): corpo = par.sub(' ', corpo)
    return set(obj.findall(corpo)) | set(dic.findall(corpo))
ctl = (chaves('        _x?.Fix(f.Lat, argInventado, f.Hora && f.T > 0);') | chaves('  new { lat = f.Lat, kmh = M.R(a, 1), zeroOk,')
       | chaves('  _r?.Gps(new { zeroX = M.R(b, 2), dentro });'))
print('CONTROLE_ARG', 'ok' if ctl == {'lat', 'kmh', 'zeroOk', 'zeroX', 'dentro'} else 'ERRO ' + ' '.join(sorted(ctl)))
for l in open(sys.argv[1], encoding='utf-8'):
    if l.startswith(('+++', '---')) or l[:1] not in '+-': continue
    corpo = l[1:].split('//')[0]
    if not corpo.strip(): continue
    (mais if l[0] == '+' else menos).update(chaves(corpo))
print('NOVAS', *sorted(mais - menos)); print('VELHAS', *sorted(mais & menos))
PY
NOVAS=$(sed -n 's/^NOVAS *//p' "$T/chaves"); VELHAS=$(sed -n 's/^VELHAS *//p' "$T/chaves")
grep -qx 'CONTROLE_ARG ok' "$T/chaves" && ok "CONTROLE: argumento de chamada não vira chave; chave do objeto (com chamada dentro) continua lida" || falha "CONTROLE da leitura de chaves: $(grep '^CONTROLE_ARG' "$T/chaves")"
[ -n "$NOVAS" ] && ok "chaves novas gravadas pela tela: $NOVAS" || falha "nenhuma chave nova achada (o item grava zeroHerdado — régua cega?)"
[ -n "$VELHAS" ] && ok "CONTROLE: a régua lê o objeto gravado (chaves de antes na mesma linha: $VELHAS)" || falha "CONTROLE: a régua não viu nenhuma chave de antes (não lê o objeto?)"
for k in $NOVAS; do
  git show "$REFC:docs/CONTRATO_DADOS.md" | grep -qE "[\`']$k[\`']" && ok "CONTRATO_DADOS registra '$k'" || falha "CONTRATO_DADOS não registra '$k'"
  git show "$BASE:docs/CONTRATO_DADOS.md" | grep -qE "[\`']$k[\`']" && falha "CONTROLE: '$k' já estava no contrato da BASE" || ok "CONTROLE: '$k' não estava no contrato da BASE"
done
git show "$REFC:docs/CONTRATO_DADOS.md" | grep -qE "[\`']chaveInventadaItem4[\`']" && falha "CONTROLE: o contrato «registra» chave inventada (régua cega)" || ok "CONTROLE: chave inventada não está no contrato"
grep -E '^web/command-box/cerebro/.*\.js$' "$T/novos" > "$T/casas" || true
if [ -s "$T/casas" ]; then while read -r c; do b=$(basename "$c")
  git show "$REFC:docs/CONTRATO_DADOS.md" | grep -qF "$b" && ok "CONTRATO_DADOS tem a casa $b" || falha "CONTRATO_DADOS sem a casa $b"
  git show "$REFC:tests/node-smoke-arquitetura-dado.mjs" | grep -qF "$b" && ok "trava da arquitetura conhece $b" || falha "trava da arquitetura não conhece $b"
done < "$T/casas"; else echo "      (nenhuma casa nova no cérebro: a conta do item mora em $CER, já registrada)"; fi
git show "$REFC:docs/CONTRATO_DADOS.md" | grep -F "$(basename $CER)" | grep -qE 'velocidade do GPS' && ok "CONTRATO_DADOS descreve a regra nova da cor do rastro ($(basename $CER))" || falha "CONTRATO_DADOS não descreve a regra nova da cor do rastro"
git show "$BASE:docs/CONTRATO_DADOS.md" | grep -F "$(basename $CER)" | grep -qE 'velocidade do GPS' && falha "CONTROLE: a regra já estava descrita na BASE" || ok "CONTROLE: a regra não estava descrita na BASE"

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
  [ "$2" = 0 ] && [ "$1" -ge $MINDOM ] && ok "Domain $1 passaram, 0 falha (piso $MINDOM medido em 9968ab0a1)" || falha "Domain: $1 passaram, $2 falharam (piso $MINDOM)"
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
  local r; r=$(contar_trx "$T/mut.trx" "$5"); set -- "$1" "$5" $r
  if grep -qE 'error CS[0-9]+' "$T/mut.txt"; then falha "MUTAÇÃO $1 reprovou por COMPILAÇÃO (motivo errado): $(grep -m1 -oE 'error CS[0-9]+[^[]*' "$T/mut.txt")"
  elif [ "$3" = ERRO ] || [ -z "$3" ] || [ $(( $3 + $4 )) = 0 ]; then falha "MUTAÇÃO $1: nenhum teste rodou (ambiente): $(grep -m1 -iE 'framework|error|anulad|aborted' "$T/mut.txt" | cut -c1-120)"
  elif [ "$4" -gt 0 ]; then ok "MUTAÇÃO $1 reprova $2 ($4 falha(m), $3 passa(m))"
  else falha "MUTAÇÃO $1 passou em $2 ($3 passaram, régua cega)"; fi
}
AC="$DOM/AceleracaoCarro.cs"; ZS="$DOM/ZeroDoBoxStore.cs"; ZA="$DOM/ZeroDoBoxAoVivo.cs"; PB="$DOM/PistaBrasilia.cs"
# M6/M7 também rodam na prova real B (seção 10): mesmos trechos, guardados aqui
M6A='        if (ZeroOk) return false;'; M6B='        if (ZeroOk || guardadoEmMs != long.MinValue) return false;'
M7A=$'                ZeroHerdado = false;\n'; M7B=''
mut_cs "M6 Herdar nunca herda" "$AC" "$M6A" "$M6B" GpsZeroDoBoxItem4Tests
mut_cs "M7 parada de 1 s não solta o herdado" "$AC" "$M7A" "$M7B" GpsZeroDoBoxItem4Tests
mut_cs "M8 zero que fecha na validação da parada não avisa" "$AC" "if (!_paradaValeu) { _paradaValeu = true; AvisarZero(); }" "if (!_paradaValeu) { _paradaValeu = true; }" GpsZeroDoBoxItem4Tests
mut_cs "M9 herda zero absurdo do arquivo" "$AC" $'        if (!Plausivel(zero.X) || !Plausivel(zero.Y)) return false;\n' '' GpsZeroDoBoxItem4Tests
mut_cs "M10 arquivo com hora do GPS zerada vale" "$ZS" "return g is { TGpsMs: > 0 } ? g : null;" "return g;" GpsZeroDoBoxItem4Tests
# M11–M13 também rodam na prova real C (seção 10): mesmos trechos, guardados aqui
M11A='if (!_horaGps || !PistaBrasilia.NoAutodromo(_lat, _lon)) return;'; M11B='if (!_horaGps) return;'
M12B='if (!PistaBrasilia.NoAutodromo(_lat, _lon)) return;'
M13A='if (!horaGps || _pendente is not { } g) return false;'; M13B='if (_pendente is not { } g) return false;'
mut_cs "M11 guarda zero fechado fora do autódromo" "$ZA" "$M11A" "$M11B" GpsZeroDoBoxItem4Tests
mut_cs "M12 guarda zero fechado sem hora do GPS" "$ZA" "$M11A" "$M12B" GpsZeroDoBoxItem4Tests
mut_cs "M13 herda no fix sem hora do GPS" "$ZA" "$M13A" "$M13B" GpsZeroDoBoxItem4Tests
mut_cs "M14 arquivo sem X vale" "$ZS" "[JsonRequired] public double X" "public double X" GpsZeroDoBoxItem4Tests
mut_cs "M15 raio do autódromo 1.200 → 300 m" "$PB" "AutodromoRaioM = 1200;" "AutodromoRaioM = 300;" GpsZeroDoBoxItem4Tests
[ -z "$(git -C "$T/ref" status --porcelain)" ] && ok "cópia limpa de novo depois das mutações C#" || falha "mutação ficou na cópia: $(git -C "$T/ref" status --porcelain | tr '\n' ' ')"

# ── 8) tela da UI: C# compila no Mac contra o Domain do REF; controle sabotado (no arquivo que tem o +=) dá CS1061 ──
compila(){ # $1 pasta da UI; $2 saída
  rm -rf "$T/cui"; mkdir -p "$T/cui/gerado"; cp "$AQUI/compilar-ui-item3/compilar-ui.csproj.molde" "$T/cui/CompilarUi.csproj"
  python3 "$AQUI/compilar-ui-item3/gerar-stubs-ui.py" "$1" "$T/cui/gerado" > "$2" 2>&1 || return 3
  pesado dotnet build "$T/cui/CompilarUi.csproj" -p:UiDir="$1" -p:DomainProj="$T/ref/$DOM/P1Fast.Cockpit.Domain.csproj" >> "$2" 2>&1
}
compila "$T/ref/$UI" "$T/ui.txt"; RC=$?
NUI=$(ls "$T/ref/$UI"/*.cs | wc -l | tr -d ' ')
[ $RC = 0 ] && grep -qE ' 0 (Error|Erro)' "$T/ui.txt" && ok "tela da UI compila no Mac: $NUI arquivos da UI, $(grep -m1 -oE '[0-9]+ (Warning|Aviso)' "$T/ui.txt"), 0 erro" || falha "tela da UI não compila (rc $RC): $(grep -m1 -oE 'error [A-Z]+[0-9]+[^[]*' "$T/ui.txt")"
EV=""; ARQEV=""   # 1º evento novo que a TELA ouve direto (o ZeroFechado é ouvido no Domain; o ZeroParaGuardar, na tela)
while read -r e; do ARQEV=$(cd "$T/ref" && git grep -lE "\.$e *\+=" -- "$UI/*.cs" | head -1); [ -n "$ARQEV" ] && { EV=$e; break; }; done < "$T/eventos"
if [ -z "$ARQEV" ]; then falha "CONTROLE da tela: nenhum evento novo com «+=» num arquivo da UI para sabotar ($(tr '\n' ' ' < "$T/eventos"))"
else
  rm -rf "$T/uisab"; cp -R "$T/ref/$UI" "$T/uisab"
  S=$(python3 - "$T/uisab/$(basename "$ARQEV")" "$EV" <<'PY'
import sys
p, ev = sys.argv[1], sys.argv[2]
s = open(p, encoding='utf-8').read()
s2 = s.replace('.' + ev + ' +=', '.' + ev + 'QueNaoExiste +=', 1)
open(p, 'w', encoding='utf-8').write(s2); print('sabotado' if s2 != s else 'NADA')
PY
)
  compila "$T/uisab" "$T/uisab.txt"; RC=$?
  [ "$S" = sabotado ] && [ $RC != 0 ] && grep -qE 'error CS1061' "$T/uisab.txt" && ok "CONTROLE: tela sabotada ($EV inexistente em $(basename "$ARQEV")) NÃO compila (CS1061)" || falha "CONTROLE: tela sabotada ($S) compilou ou falhou por outro motivo (rc $RC) — compilação cega"
fi

# ── 9) JS: todo teste mudado está no smoke e passa; mutações JS TÊM de reprovar ──
python3 - "$T/ref/package.json" "$T/testes-js" "$T/ref" > "$T/lista.txt" <<'PY'
import json, sys, os
s = json.load(open(sys.argv[1]))['scripts']['smoke']
cmds = [c.strip() for c in s.split('&&')]
arqs = [c.split()[1] for c in cmds if c.startswith('node ')]
for t in open(sys.argv[2]).read().split():
    if t.startswith('tests/e2e-local-'): print('LOCAL', t); continue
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
julga_js(){ # $1 rótulo, $2 arquivo (já mutado na cópia), $3 teste, $4 (opcional) regex que TEM de aparecer numa linha FAIL
  (cd "$T/ref" && node "$3" > "$T/mutjs.txt" 2>&1); local rc=$?
  git -C "$T/ref" checkout -q -- "$2"
  if grep -qE "$AMB" "$T/mutjs.txt"; then falha "MUTAÇÃO $1 reprovou por erro de módulo/sintaxe (motivo errado)"
  elif [ $rc != 0 ] && [ -n "${4:-}" ] && ! grep -E '^\s*(FAIL|FALHA|✗)' "$T/mutjs.txt" | grep -qE "$4"; then falha "MUTAÇÃO $1 reprovou, mas nenhuma linha FAIL fala de «$4» (motivo errado)"
  elif [ $rc != 0 ]; then ok "MUTAÇÃO $1 reprova $3 ($(grep -E '[0-9]+ *(ok|fail|falha)|^RESULTADO: [0-9]+/[0-9]+' "$T/mutjs.txt" | tail -1 | tr -s ' ' | cut -c1-50))"
  else falha "MUTAÇÃO $1 passou em $3 (régua cega)"; fi
}
mut_js(){ # $1 rótulo, $2 arquivo, $3 de, $4 para, $5 teste, $6 (opcional) regex que TEM de aparecer numa linha FAIL
  mutar "$T/ref/$2" "$3" "$4" || { git -C "$T/ref" checkout -q -- "$2"; falha "MUTAÇÃO $1: trecho não achado (régua velha)"; return; }
  julga_js "$1" "$2" "$5" "${6:-}"
}
GT=tests/node-smoke-gps-tv.mjs
M5A=$'  if (gLong >= G_ACEL) return \'acel\';\n  if (typeof dvKmhS === \'number\' && Number.isFinite(dvKmhS)) return dvKmhS <= EMBALO_KMH_S ? \'embalo\' : \'acel\';\n'
M5B=$'  if (typeof dvKmhS === \'number\' && Number.isFinite(dvKmhS)) return dvKmhS <= EMBALO_KMH_S ? \'embalo\' : \'acel\';\n  if (gLong >= G_ACEL) return \'acel\';\n'
mut_js "M1 cor só pelo G (regra antiga)" $CER $'  if (typeof dvKmhS === \'number\' && Number.isFinite(dvKmhS)) return dvKmhS <= EMBALO_KMH_S ? \'embalo\' : \'acel\';\n' '' $GT 'item 4'
mut_js "M2 sem a trava de buraco no GPS" $CER $'    if (dt < 0.9 * pedido || dt > 1.5 * pedido) return null;\n' '' $GT 'buraco'
M3A="      if (dv != null) q.p.fase = faseDe(q.gLong, dv);"; M3B="      /* sem acerto */"   # M3 também na prova real A (seção 10)
mut_js "M3 sem o acerto pela janela centrada" $CER "$M3A" "$M3B" $GT 'centrada'
mut_js "M4 limite do embalo em 0 km/h/s" $CER "export const EMBALO_KMH_S = -1.0;" "export const EMBALO_KMH_S = 0;" $GT 'item 4'
mut_js "M5 velocidade manda também na ponta do G (+0,10)" $CER "$M5A" "$M5B" $GT 'pontas são do G'
mut_js "M-PACOTE fonte da cor mudou e o pacote da nuvem não" $CER "export const JANELA_FASE_MS = 500;" "export const JANELA_FASE_MS = 500; /* mudou */" tests/node-smoke-volta-sozinha.mjs 'pacote da função em dia'
# M16–M18: a TELA liga o zero do box (régua (3) do revisor) — o smoke lê a fonte da tela; a linha FAIL tem de ser «Cockpit (item 4)»
LIVE="$UI/MainWindow.Live.cs"; ZT="$UI/MainWindow.ZeroDoBox.cs"; CK='Cockpit \(item 4\)'
mut_js "M16 IniciarLive não carrega o zero do box" "$LIVE" "CarregarZeroDoBox();" "" $GT "$CK"
M17F=$'        _zeroDoBox?.Fix(f.Lat, f.Lng, tWall, f.HoraGps && f.TWallMs > 0);\n'
M17C=$'        var gCarro = _gpsFiltro.Acel.Converter(f.GX, f.GY, f.GZ);\n'
if mutar "$T/ref/$LIVE" "$M17F" "" && mutar "$T/ref/$LIVE" "$M17C" "$M17C$M17F"; then julga_js "M17 Fix do zero depois do Converter" "$LIVE" $GT "$CK"
else git -C "$T/ref" checkout -q -- "$LIVE"; falha "MUTAÇÃO M17: trecho não achado (régua velha)"; fi
mut_js "M18 gravação fora de ordem volta atrás" "$ZT" "if (tGpsMs < _zeroDoBoxUltimoMs) return;" "" $GT "$CK"
[ -z "$(git -C "$T/ref" status --porcelain)" ] && ok "cópia limpa de novo depois das mutações JS" || falha "mutação JS ficou na cópia"

# ── 10) provas REAIS com as gravações de 31/10 ──
GRAV=(); while IFS= read -r g; do GRAV+=("$g"); done < "$T/gravacoes"   # bash 3.2 do Mac não tem mapfile
# A) acelerar × rolar: ≥ 90% do «embalo com velocidade subindo» vira aceleração, freio idêntico, nada acel→embalo subindo
node "$AQUI/item4-prova-real-fase.mjs" "$T/ref" "$T/base" "${GRAV[@]}" > "$T/pa.txt" 2>&1; rc=$?
python3 - "$T/pa.txt" <<'PY'
import sys, json
for l in open(sys.argv[1], encoding='utf-8'):
    if not l.startswith('{'): continue
    r = json.loads(l)
    print(f"      {r['arq']}: embalo subindo {r['embaloSubindo']} -> acel {r['viraramAcel']} ({r['pctVirou']}%), freio igual {r['freioIgual']} dif {r['freioDif']}, acel->embalo subindo {r['acelViraEmbaloSubindo']}; meio centrado {r.get('meioCentrado')}: acel caindo {r.get('acelCaindo')}, embalo sem queda {r.get('embaloSemQueda')}")
PY
grep '^sem dado' "$T/pa.txt" | sed 's/^/      /'
[ $rc = 0 ] && grep -q 'RESULTADO: APROVADO' "$T/pa.txt" && ok "prova real A (cor do rastro, REF × BASE): $(grep RESULTADO "$T/pa.txt" | cut -c1-80)" || falha "prova real A: rc $rc, $(grep RESULTADO "$T/pa.txt" | cut -c1-120)"
node "$AQUI/item4-prova-real-fase.mjs" "$T/base" "$T/base" "${GRAV[@]}" > "$T/pac.txt" 2>&1; rc=$?
[ $rc != 0 ] && grep -q 'RESULTADO: REPROVADO' "$T/pac.txt" && ok "CONTROLE prova real A: regra antiga (BASE × BASE) REPROVA" || falha "CONTROLE prova real A: BASE × BASE não reprovou (rc $rc) — régua cega"
if mutar "$T/ref/$CER" "$M5A" "$M5B"; then
  node "$AQUI/item4-prova-real-fase.mjs" "$T/ref" "$T/base" "${GRAV[@]}" > "$T/pam.txt" 2>&1; rc=$?; git -C "$T/ref" checkout -q -- $CER
  [ $rc != 0 ] && grep -q 'RESULTADO: REPROVADO' "$T/pam.txt" && ok "MUTAÇÃO M5 também reprova a prova real A" || falha "MUTAÇÃO M5 passou na prova real A (rc $rc)"
else falha "MUTAÇÃO M5 (prova real): trecho não achado"; fi
# régua (4) do revisor: sem o acerto pela janela centrada a faixa do meio do G erra nas gravações reais (medido 30/54 e 105/98)
if mutar "$T/ref/$CER" "$M3A" "$M3B"; then
  node "$AQUI/item4-prova-real-fase.mjs" "$T/ref" "$T/base" "${GRAV[@]}" > "$T/pam3.txt" 2>&1; rc=$?; git -C "$T/ref" checkout -q -- $CER
  python3 - "$T/pam3.txt" <<'PY3'
import sys, json
for l in open(sys.argv[1], encoding='utf-8'):
    if l.startswith('{'):
        r = json.loads(l)
        print(f"      M3 {r['arq']}: meio centrado {r.get('meioCentrado')}, acel caindo {r.get('acelCaindo')}, embalo sem queda {r.get('embaloSemQueda')}")
PY3
  [ $rc != 0 ] && grep -q 'RESULTADO: REPROVADO' "$T/pam3.txt" && ok "MUTAÇÃO M3 também reprova a prova real A (faixa do meio, derivada centrada)" || falha "MUTAÇÃO M3 passou na prova real A (rc $rc) — régua centrada cega"
else falha "MUTAÇÃO M3 (prova real): trecho não achado"; fi
# B) nada mais muda: TV do box, página da volta e nuvem iguais sem a cor
node "$AQUI/item4-prova-real-igual.mjs" "$T/ref" "$T/base" "${GRAV[@]}" > "$T/pi.txt" 2>&1; rc=$?
grep -E '^(ok|FALHA)' "$T/pi.txt" | sed 's/^/      /'
[ $rc = 0 ] && grep -q 'RESULTADO: APROVADO' "$T/pi.txt" && ok "prova real «nada mais muda» (voltas, ideal, trechos, freada, trocas, traseira): $(grep -E '^[0-9]+ ok' "$T/pi.txt")" || falha "prova real «nada mais muda»: rc $rc, $(grep -E '^[0-9]+ ok' "$T/pi.txt")"
if mutar "$T/ref/$CER" "export const PASSO_RASTRO_M = 4;" "export const PASSO_RASTRO_M = 5;"; then
  node "$AQUI/item4-prova-real-igual.mjs" "$T/ref" "$T/base" "${GRAV[@]}" > "$T/pim.txt" 2>&1; rc=$?; git -C "$T/ref" checkout -q -- $CER
  [ $rc != 0 ] && grep -q 'RESULTADO: REPROVADO' "$T/pim.txt" && ok "CONTROLE «nada muda»: rastro de 5 m em vez de 4 REPROVA ($(grep -E '^[0-9]+ ok' "$T/pim.txt"))" || falha "CONTROLE «nada muda»: sabotagem passou (rc $rc) — comparador cego"
else falha "CONTROLE «nada muda»: trecho PASSO_RASTRO_M não achado"; fi
# C) zero guardado: a tarde de 31/10 com o zero da manhã (peça de verdade do Domain do REF)
rm -rf "$T/pz"; cp -R "$AQUI/item4-prova-real-zero" "$T/pz"; rm -rf "$T/pz/bin" "$T/pz/obj"
pz(){ pesado dotnet run --project "$T/pz/ProvaZero.csproj" -p:DomainProj="$T/ref/$DOM/P1Fast.Cockpit.Domain.csproj" -- "$FONTE" > "$1" 2>&1; }
pz "$T/pz.txt"; rc=$?
grep -E '^(ok|FALHA|      )' "$T/pz.txt" | head -30 | sed 's/^/      /'
NPZ=$(sed -nE 's/^([0-9]+) ok, ([0-9]+) falha$/\1 \2/p' "$T/pz.txt"); set -- $NPZ
[ $rc = 0 ] && grep -q 'RESULTADO: APROVADO' "$T/pz.txt" && [ "${1:-0}" -ge 25 ] && [ "${2:-1}" = 0 ] && ok "prova real C (zero guardado com a hora do GPS, tarde de 31/10): $1 ok, 0 falha (piso 25 medido em 9968ab0a1)" || falha "prova real C: rc $rc, «${1:-?} ok, ${2:-?} falha»: $(grep -m2 '^FALHA' "$T/pz.txt" | tr '\n' ' ' | cut -c1-200)"
mut_pz(){ # $1 rótulo, $2 arquivo, $3 de, $4 para
  mutar "$T/ref/$2" "$3" "$4" || { git -C "$T/ref" checkout -q -- "$2"; falha "MUTAÇÃO $1 (prova real C): trecho não achado"; return; }
  pz "$T/pzm.txt"; local rc=$?; git -C "$T/ref" checkout -q -- "$2"
  if grep -qE 'error CS[0-9]+' "$T/pzm.txt"; then falha "MUTAÇÃO $1 na prova real C reprovou por COMPILAÇÃO: $(grep -m1 -oE 'error CS[0-9]+[^[]*' "$T/pzm.txt")"
  elif [ $rc != 0 ] && grep -q 'RESULTADO: REPROVADO' "$T/pzm.txt"; then ok "MUTAÇÃO $1 reprova a prova real C ($(grep -E '^[0-9]+ ok' "$T/pzm.txt"))"
  else falha "MUTAÇÃO $1 passou na prova real C (rc $rc) — régua cega"; fi
}
mut_pz "M6 Herdar nunca herda" "$AC" "$M6A" "$M6B"
mut_pz "M7 parada de 1 s não solta o herdado" "$AC" "$M7A" "$M7B"
mut_pz "M11 guarda zero fechado fora do autódromo" "$ZA" "$M11A" "$M11B"
mut_pz "M12 guarda zero fechado sem hora do GPS" "$ZA" "$M11A" "$M12B"
mut_pz "M13 herda no fix sem hora do GPS" "$ZA" "$M13A" "$M13B"
[ -z "$(git -C "$T/ref" status --porcelain)" ] && ok "cópia limpa depois das provas reais" || falha "provas reais sujaram a cópia: $(git -C "$T/ref" status --porcelain | head -3 | tr '\n' ' ')"

# ── 11) smoke inteiro no REF, um por um; quem reprova TEM de reprovar igual na BASE (herdada), senão é regressão ──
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

# ── 12) prova local da nuvem NO REF: o pacote regerado dá o MESMO resultado da do item 3 (piso 28) ──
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
  [ $rcn = 0 ] && [ -n "${1:-}" ] && [ "$1" = "$2" ] && [ "$2" -ge 28 ] && ok "prova local da nuvem no REF: $FIN (piso 28 = a do item 3)" || falha "prova local da nuvem no REF: rc $rcn, «$FIN»: $(grep -E '^\s*FAIL' "$T/nuvem.txt" | head -3 | tr -s ' ' | tr '\n' ' ' | cut -c1-200)"
  for e in "orquestra contra a API local (tests/e2e-local-volta-sozinha.mjs)" "notebook 5 d 4 h atrás: pronta na sessão do app de 31/10" "roda de novo sem erro (idempotente), depois da 0055 e da 0056"; do
    grep -E '^\s*ok ' "$T/nuvem.txt" | grep -qF "$e" && ok "prova local cobriu: $e" || falha "prova local NÃO mostrou ok para: $e"; done
fi
[ -z "$(docker ps -q --filter name=vs-pg 2>/dev/null)" ] && ok "prova local removeu os containers" || falha "containers da prova local ficaram de pé"

echo "$OK ok, $FA falha"; [ $FA = 0 ]
