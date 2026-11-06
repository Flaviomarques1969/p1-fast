#!/bin/bash
# Catraca do item 5 da fila da arquitetura («painel do Bruno: o programa não fecha no meio; cada gravação leva o
# plano do stint»). 06/11/2026. Molde: provas-item-4.sh.
# Régua nasce da FONTE: arquivos e membros públicos novos saem do `git diff BASE REF`; as chaves do evento 'plano'
# e da ficha saem do código do REF (SessionRecorder / PlanoNaGravacao / MotivoSemPlano); o esperado da ficha sai do
# envelope real 9503f43b (envelope-9503f43b.json, leitura só-leitura de 06/11); as gravações saem da pasta de 31/10
# pelos nomes que a peça usa; o bloco do instalador sai do próprio .cmd — nunca de lista digitada aqui.
# Fail-closed: o que a fonte manda existir e a régua não acha = FALHA com o nome. Toda régua tem controle (BASE,
# cópia sabotada ou mutação) que TEM de reprovar; mutação que reprova por compilação conta como FALHA (motivo errado).
# A subida da ficha roda numa CÓPIA do p1fast-upload com a URL trocada para um servidor falso em 127.0.0.1 (a cópia
# não pode conter «supabase.co»): NUNCA fala com a nuvem de produção.
# Tudo roda numa CÓPIA LIMPA do REF (git worktree temporário, apagado no fim).
# Uso: bash provas-item-5.sh [ref]  (padrão: claude/painel-bruno-20261106). Placar "N ok, M falha"; saída 1 se falhar.
# Leva ~12 min, estimativa (dotnet test 16x + peça da prova real 5x + 2 compilações do upload + 2 da tela + pwsh 10x):
# Rodada 1 (06/11): o git do Mac não entende \b no -E (régua dava 0 até na BASE) e o Domain tem TreatWarningsAsErrors
# (mutação com aviso reprova por compilação) — régua com controle positivo e mutação sem constante.
# Rodada 3 (06/11): laudo do revisor (revisor-item-5-20261106.md) — a tela grava o que sai de PlanoNaGravacao.ParaGravar
# (pendente e barra de ontem não viram plano), a marca do plano só depois da escrita ok, instalador com -LiteralPath e
# pasta que não lista = recusa (M16–M19 + situações «pasta com colchete» e «acesso negado»).
# no fecho, rodar em 2º plano por  python3 ~/.claude/hooks/prova-na-entrega.py --recibo "<esta pasta>/provas-item-5.sh"
AQUI="$(cd "$(dirname "$0")" && pwd)"
REPO="/Users/imac/Projetos/p1fast-worktrees/painel-bruno"      # cópia de trabalho da branch (só o .git dela é usado)
OFICIAL="/Users/imac/Projetos/P1 Fast"
FONTE="$OFICIAL/.claude-exec/voltas-bubi-20261031/fonte"      # gravações de 31/10 (sessao_dumps, 25 Hz)
PONTE="$OFICIAL/.claude-exec/ponte-painel-bruno/painel-bruno.cmd"
PECA="$AQUI/item5-prova-real-ficha"; ENVJ="$PECA/envelope-9503f43b.json"
RAMO=claude/painel-bruno-20261106
REF="${1:-$RAMO}"; BASE=0a654d6ec; MINDOM=826; MINPECA=22
DOM=windows/cockpit/P1Fast.Cockpit.Domain; DOMT=windows/cockpit/P1Fast.Cockpit.Domain.Tests
UI=windows/cockpit/P1Fast.Cockpit.UI; UP=windows/cockpit/P1Fast.Cockpit.Upload
PWSH="$HOME/.dotnet/tools/pwsh"; PWSH_DOTNET="/opt/homebrew/Cellar/dotnet/10.0.107/libexec"
OK=0; FA=0; ok(){ echo "ok    $1"; OK=$((OK+1)); }; falha(){ echo "FALHA $1"; FA=$((FA+1)); }
# lê as linhas «OK|texto» / «FA|texto» que os juízes em python imprimem (o resto vai para a tela recuado).
# Juiz que não imprime nada ou cai = FALHA (o «JUIZ-FIM» é a última linha de todo juiz).
juiz(){ local fim=0 st tx
  while IFS='|' read -r st tx; do case "$st" in OK) ok "$tx";; FA) falha "$tx";; JUIZ-FIM) fim=1;; *) [ -n "$st" ] && echo "      $st${tx:+|$tx}";; esac; done
  [ $fim = 1 ] || falha "juiz «$1» não terminou (caiu no meio?)"; }
# o Mac só tem o .NET 10 e os testes são net8.0 (item 3, triagem 1); saída em inglês porque a régua lê o compilador
export DOTNET_ROLL_FORWARD=Major DOTNET_CLI_UI_LANGUAGE=en
FILA="$HOME/.claude/fila-pesada/na-fila.sh"; [ -x "$FILA" ] || FILA=""
pesado(){ if [ -n "$FILA" ]; then "$FILA" -- "$(printf '%q ' "$@")"; else "$@"; fi; }
cd "$REPO" || { echo "FALHA sem a cópia $REPO"; echo "0 ok, 1 falha"; exit 1; }
REFC=$(git rev-parse --verify -q "$REF^{commit}") || { echo "FALHA ref $REF não existe"; echo "0 ok, 1 falha"; exit 1; }
mkdir -p "$HOME/.cache"; T=$(mktemp -d "$HOME/.cache/provas-item-5.XXXXXX")
SRVPID=""
limpa(){ [ -n "$SRVPID" ] && kill "$SRVPID" 2>/dev/null
         git -C "$REPO" worktree remove --force "$T/ref" 2>/dev/null; git -C "$REPO" worktree prune 2>/dev/null; rm -rf "$T"; }
trap limpa EXIT
echo "item 5 · REF $REF = ${REFC:0:9} · BASE $BASE · $(date '+%d/%m %H:%M')"

# ── 1) composição ──
git merge-base --is-ancestor $BASE "$REFC" && ok "BASE $BASE (ponta do item 4) é ancestral do REF" || falha "BASE $BASE fora do REF"
N=$(git rev-list --count $BASE.."$REFC"); [ "$N" -ge 1 ] && ok "$N commit(s) do item acima da BASE" || falha "nenhum commit acima da BASE"
[ -z "$(git branch -r --contains "$REFC" 2>/dev/null)" ] && ok "REF não está em nenhum ramo remoto (nada publicado)" || falha "REF já está no remoto: $(git branch -r --contains "$REFC" | tr '\n' ' ')"
for d in ios web supabase tests package.json; do
  git diff --quiet $BASE "$REFC" -- $d && ok "$d intocado (nuvem, telas web e iPhone não mudam neste item)" || falha "$d mudou: $(git diff --name-only $BASE "$REFC" -- $d | tr '\n' ' ')"
done
git diff --name-only $BASE "$REFC" > "$T/mudou"
grep -E "^$DOMT/.*\.cs$" "$T/mudou" > "$T/testes-cs" || true
[ -s "$T/testes-cs" ] && ok "testes C# mudados na branch: $(tr '\n' ' ' < "$T/testes-cs")" || falha "branch sem teste C# mudado"
# as gravações de 31/10 que a peça reproduz: nomes lidos da própria peça
sed -nE 's/^const string [A-Za-z0-9]+ = "(sessao-[^"]+\.json)";.*/\1/p' "$PECA/Program.cs" > "$T/gravacoes"
NG=0; while read -r g; do [ -f "$FONTE/$g" ] && NG=$((NG+1)) || falha "gravação de 31/10 que a peça usa não está na fonte: $g"; done < "$T/gravacoes"
[ "$NG" -ge 3 ] && ok "gravações de 31/10 da peça na fonte: $NG ($(tr '\n' ' ' < "$T/gravacoes"))" || falha "a peça cita só $NG gravação(ões) de 31/10 presentes"
python3 - "$ENVJ" > "$T/env.txt" 2>&1 <<'PY'
import json, sys
e = json.load(open(sys.argv[1]))[0]; p = e['plano_stint']
print(e['id'], p['piloto'], p['voltas'])
PY
read -r ENVID ENVPIL ENVVOL < "$T/env.txt"
[ ${#ENVID} = 36 ] && [ ${#ENVPIL} = 36 ] && [ -n "$ENVVOL" ] && ok "envelope real lido da fonte: $ENVID · piloto $ENVPIL · $ENVVOL voltas" || falha "envelope $ENVJ ilegível: $(head -c 200 "$T/env.txt")"

# ── 2) todo arquivo de código mudado tem prova: Domain citado pelo NOME num teste mudado; tela = compila + régua da
#        tela (seção 7); subida = prova real da ficha (seção 8); contrato = seção 3; fora disso = fora do escopo ──
cita(){ while read -r t; do git show "$REFC:$t" | grep -qF -- "$1" && return 0; done < "$2"; return 1; }
NCOD=0
while read -r f; do
  case "$f" in
    $DOMT/*) continue;;
    docs/CONTRATO_DADOS.md) echo "      (contrato) $f → seção 3"; continue;;
    $UI/*.cs) NCOD=$((NCOD+1)); echo "      (tela) $f → compila no Mac + régua da tela (seção 7)"; continue;;
    $UP/Program.cs) NCOD=$((NCOD+1)); echo "      (subida) $f → prova real da ficha contra servidor falso (seção 8)"; continue;;
    $DOM/*.cs) NCOD=$((NCOD+1)); chave=$(basename "$f" .cs)
      cita "$chave" "$T/testes-cs" && ok "citado num teste mudado: $chave" || falha "ninguém testa $f (nome «$chave» não aparece em teste mudado)";;
    *) falha "arquivo fora do escopo do item mudou: $f";;
  esac
done < "$T/mudou"
[ "$NCOD" -ge 5 ] && ok "régua viu $NCOD arquivos de código" || falha "régua viu só $NCOD arquivos de código (cega?)"
cita "ArquivoQueNaoExisteItem5" "$T/testes-cs" && falha "CONTROLE: a régua de citação acha nome inventado (cega)" || ok "CONTROLE: nome inventado não é achado"

# ── 3) contrato: toda chave nova (evento 'plano', ficha sessao_meta, meta.json) e todo motivo de «sem plano» estão no
#        parágrafo do item 5 do CONTRATO_DADOS do REF (que não existe na BASE); todo membro público novo do Domain
#        ganhou uso fora dos testes (conta REF > BASE) ──
git show "$REFC:docs/CONTRATO_DADOS.md" > "$T/contrato-ref.md"; git show "$BASE:docs/CONTRATO_DADOS.md" > "$T/contrato-base.md"
git show "$REFC:$DOM/SessionRecorder.cs" > "$T/sr.cs"; git show "$REFC:$DOM/PlanoNaGravacao.cs" > "$T/pg.cs"
git show "$REFC:$DOM/PlanoStint.cs" > "$T/ps.cs"; git diff $BASE "$REFC" -- $DOM > "$T/diff-dom"
python3 - "$T/sr.cs" "$T/pg.cs" "$T/ps.cs" "$T/diff-dom" "$T/contrato-ref.md" "$T/contrato-base.md" > "$T/j-contrato.txt" 2>&1 <<'PY'
import sys, re
sr, pg, ps, dd, cref, cbase = (open(a, encoding='utf-8').read() for a in sys.argv[1:7])
def bloco(txt, i):          # texto entre a 1ª «{» depois de i e a «}» que a fecha
    a = txt.index('{', i); n = 0
    for j in range(a, len(txt)):
        n += {'{': 1, '}': -1}.get(txt[j], 0)
        if n == 0: return txt[a + 1:j]
    return ''
def paragrafo(md):
    m = re.search(r'^\*\*Plano do stint na gravação\*\*.*?(?=^\s*$)', md, re.M | re.S)
    return m.group(0) if m else None
# chaves do evento: o objeto «dados = new { … }» logo depois de «nome = "plano"»
i = sr.find('nome = "plano"'); ev = []
if i >= 0:
    corpo = bloco(sr, sr.index('dados = new', i))
    ev = [m.group(1) for l in corpo.splitlines() if (m := re.match(r'\s*([a-z]\w*)\s*=(?![=>])', l))]
meta = re.findall(r'meta\["(\w+)"\]\s*=', pg)
cm = bloco(ps, ps.index('class MotivoSemPlano'))
mot = re.findall(r'public const string \w+ = "([a-z0-9-]+)"', cm) + [v + 'N' for v in re.findall(r'=> "([a-z]+-)" \+', cm)]
res = re.findall(r'^\+\s*public string\? (\w+) \{ get; init; \}', dd, re.M)
print(f'OK|régua leu da fonte: evento {ev} · ficha {meta} · meta.json {res} · motivos {mot}' if len(ev) >= 4 and len(meta) >= 4 and res and len(mot) >= 5
      else f'FA|régua das chaves cega: evento {ev} ficha {meta} meta.json {res} motivos {mot}')
pr, pb = paragrafo(cref), paragrafo(cbase)
print('OK|CONTRATO_DADOS do REF tem o parágrafo «Plano do stint na gravação»' if pr else 'FA|CONTRATO_DADOS do REF sem o parágrafo «Plano do stint na gravação»')
print('OK|CONTROLE: a BASE não tem o parágrafo (a régua vê a mudança)' if pb is None else 'FA|CONTROLE: o parágrafo já estava na BASE')
pr = pr or ''
tudo = ev + meta + res + mot
falt = [k for k in tudo if f'`{k}`' not in pr]
print(f'OK|contrato registra as {len(tudo)} chaves/motivos lidos da fonte' if not falt else f'FA|contrato NÃO registra no parágrafo do item 5: {falt}')
print('FA|CONTROLE: o parágrafo «registra» chave inventada (régua cega)' if '`chaveInventadaItem5`' in pr else 'OK|CONTROLE: chave inventada não está no parágrafo')
print('JUIZ-FIM')
PY
juiz contrato < "$T/j-contrato.txt"
# membros públicos novos: nome tirado de cada linha «+ public …» do diff do Domain
python3 - "$T/diff-dom" > "$T/publicos" <<'PY'
import sys, re
for l in open(sys.argv[1], encoding='utf-8'):
    if not l.startswith('+') or l.startswith('+++'): continue
    c = l[1:].split('//')[0]
    if not re.match(r'\s*public\s', c): continue
    m = re.search(r'\b(?:class|record|struct|interface|enum)\s+(\w+)', c)
    if m: print('tipo', m.group(1)); continue
    # retorno em par «public static (A a, B b) Nome(…)»: o par sai antes de procurar o nome (rodada 3 leu «static»)
    c = re.sub(r'^(\s*public(?:\s+\w+)*?)\s*\([^()]*\)\s+(?=[A-Za-z_]\w*\s*[(<])', r'\1 PAR ', c, count=1)
    cut = min([c.index(x) for x in '(={;' if x in c] or [len(c)])
    ids = re.findall(r'[A-Za-z_]\w*', c[:cut])
    if ids: print('membro', ids[-1])
PY
conta_uso(){ # $1 commit, $2 tipo|membro, $3 nome → nº de usos fora dos testes (tipo: palavra inteira; membro: «.Nome»)
  local rx; [ "$2" = tipo ] && rx="(^|[^A-Za-z0-9_])$3([^A-Za-z0-9_]|\$)" || rx="\\.$3([^A-Za-z0-9_]|\$)"
  git grep -hcE "$rx" "$1" -- 'windows/cockpit/*.cs' ":(exclude)$DOMT/*" 2>/dev/null | awk '{s+=$1} END {print s+0}'; }
NPUB=0; SEMUSO=""
while read -r k n; do NPUB=$((NPUB+1))
  r=$(conta_uso "$REFC" "$k" "$n"); b=$(conta_uso $BASE "$k" "$n"); [ "$k" = tipo ] && r=$((r-1))
  [ "$r" -gt "$b" ] || SEMUSO="$SEMUSO $n($k: REF $r, BASE $b)"
done < "$T/publicos"
# fail-closed: nome de membro que é palavra reservada do C# = a régua leu errado (rodada 3: «static»)
RESERV=$(awk '$2 ~ /^(public|static|async|readonly|override|virtual|abstract|sealed|const|new|partial|void|PAR)$/ {printf " %s", $2}' "$T/publicos")
[ -z "$RESERV" ] && ok "régua dos públicos não leu palavra reservada como nome de membro" || falha "régua dos públicos leu palavra reservada como nome:$RESERV"
grep -qx 'membro ParaGravar' "$T/publicos" && ok "régua dos públicos leu ParaGravar (método com retorno em par)" || falha "régua dos públicos NÃO leu ParaGravar (retorno em par)"
CTRLPAR=$(printf '+    public static (int A, string? B) Inventado(int x)\n+    public void Normal(int a) => Outro(a);\n' | python3 -c '
import sys,re
for l in sys.stdin:
    c=l[1:]
    c=re.sub(r"^(\s*public(?:\s+\w+)*?)\s*\([^()]*\)\s+(?=[A-Za-z_]\w*\s*[(<])", r"\1 PAR ", c, count=1)
    cut=min([c.index(x) for x in "(={;" if x in c] or [len(c)]); print(re.findall(r"[A-Za-z_]\w*", c[:cut])[-1])' | tr '\n' ' ')
[ "$CTRLPAR" = "Inventado Normal " ] && ok "CONTROLE: o leitor tira o par do retorno e não estraga método comum («$CTRLPAR»)" || falha "CONTROLE do leitor de públicos: leu «$CTRLPAR» (esperado «Inventado Normal »)"
[ "$NPUB" -ge 10 ] && ok "régua dos públicos leu $NPUB membros/tipos novos do diff do Domain" || falha "régua dos públicos leu só $NPUB (cega?): $(tr '\n' ' ' < "$T/publicos")"
[ -z "$SEMUSO" ] && ok "todo público novo do Domain ganhou uso fora dos testes (REF > BASE)" || falha "público novo sem uso novo fora dos testes:$SEMUSO"
r=$(conta_uso "$REFC" membro MetodoInventadoItem5); [ "$r" = 0 ] && ok "CONTROLE: membro inventado tem 0 uso" || falha "CONTROLE: membro inventado tem $r uso(s) (régua cega)"
# controles que TÊM de aparecer (rodada 1: o \b do git do Mac deixava a régua em 0 até na BASE): tipo e membro antigos, usados na tela
r=$(conta_uso $BASE tipo SessionRecorder); [ "$r" -ge 1 ] && ok "CONTROLE: tipo antigo SessionRecorder tem $r uso(s) fora dos testes na BASE (a régua enxerga)" || falha "CONTROLE: tipo SessionRecorder com 0 uso na BASE (régua cega)"
r=$(conta_uso $BASE membro Gravar); [ "$r" -ge 1 ] && ok "CONTROLE: membro antigo .Gravar tem $r uso(s) fora dos testes na BASE (a régua enxerga)" || falha "CONTROLE: membro .Gravar com 0 uso na BASE (régua cega)"

# ── 4) cópia limpa do REF ──
if git worktree add -q --detach "$T/ref" "$REFC"; then ok "cópia limpa do REF criada"
else falha "não criei a cópia limpa"; echo "$OK ok, $FA falha"; exit 1; fi

# ── 5) Domain: dotnet test inteiro na cópia limpa ──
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
if [ "$1" = ERRO ] || [ -z "$1" ] || [ $(( $1 + $2 )) = 0 ]; then falha "dotnet test Domain não rodou nenhum teste ($(grep -m1 -iE 'framework|error|aborted' "$T/dom.txt" | cut -c1-120))"
else
  [ "$2" = 0 ] && [ "$1" -ge $MINDOM ] && ok "Domain $1 passaram, 0 falha (piso $MINDOM medido no worktree em 06/11)" || falha "Domain: $1 passaram, $2 falharam (piso $MINDOM)"
  shift 2
  for kv in "$@"; do c=${kv%%=*}; n=${kv#*=}; f=$(grep -rlF "class $c" "$T/ref/$DOMT" --include=*.cs | head -1)
    esp=$(( $(grep -cE '^\s*\[Fact' "$f") + $(grep -cE '^\s*\[InlineData' "$f") ))
    [ "$n" = "$esp" ] && [ "$esp" -gt 0 ] && ok "testes novos rodaram: $c $n/$esp (contagem da fonte: [Fact]+[InlineData])" || falha "$c rodou $n, a fonte manda $esp"
  done
fi

# ── 6) mutações no Domain (C#): TÊM de reprovar pelo teste do item, nunca por compilação ──
mutar(){ python3 - "$1" "$2" "$3" <<'PY'
import sys
p, a, b = sys.argv[1], sys.argv[2], sys.argv[3]
s = open(p, encoding='utf-8').read()
if s.count(a) != 1: print(f'ERRO: trecho aparece {s.count(a)}x em {p}'); sys.exit(2)
open(p, 'w', encoding='utf-8').write(s.replace(a, b))
PY
}
TCLS=PlanoNaGravacaoItem5Tests
mut_cs(){ # $1 rótulo, $2 arquivo, $3 de, $4 para
  local F="$T/ref/$2"
  mutar "$F" "$3" "$4" || { git -C "$T/ref" checkout -q -- "$2"; falha "MUTAÇÃO $1: trecho não achado (régua velha — reescrever a mutação)"; return; }
  rm -f "$T/mut.trx"
  pesado dotnet test "$T/ref/$DOMT" --filter "FullyQualifiedName~$TCLS" --results-directory "$T" --logger "trx;LogFileName=mut.trx" > "$T/mut.txt" 2>&1
  git -C "$T/ref" checkout -q -- "$2"
  local r; r=$(contar_trx "$T/mut.trx" "$TCLS"); set -- "$1" "$TCLS" $r
  if grep -qE 'error CS[0-9]+' "$T/mut.txt"; then falha "MUTAÇÃO $1 reprovou por COMPILAÇÃO (motivo errado): $(grep -m1 -oE 'error CS[0-9]+[^[]*' "$T/mut.txt")"
  elif [ "$3" = ERRO ] || [ -z "$3" ] || [ $(( $3 + $4 )) = 0 ]; then falha "MUTAÇÃO $1: nenhum teste rodou (ambiente): $(grep -m1 -iE 'framework|error|aborted' "$T/mut.txt" | cut -c1-120)"
  elif [ "$4" -gt 0 ]; then ok "MUTAÇÃO $1 reprova $2 ($4 falha(m), $3 passa(m))"
  else falha "MUTAÇÃO $1 passou em $2 ($3 passaram, régua cega)"; fi
}
SR="$DOM/SessionRecorder.cs"; PS="$DOM/PlanoStint.cs"; PR="$DOM/PlanoStintReader.cs"; TP="$DOM/TrocaPlanoStint.cs"; PG="$DOM/PlanoNaGravacao.cs"
# trechos guardados: M1, M4, M5 e M12 rodam também na prova real (seção 8)
M1A='MarcarPlano();                     // item 5:'; M1B='/* sem MarcarPlano */           // item 5:'
M4A='resumo.EnvelopeId, resumo.PilotoId };'; M4B='resumo.PilotoId };'
M5A='DiaBrasilia(agoraIso ?? DateTimeOffset.UtcNow.ToString("O", CultureInfo.InvariantCulture))'
M5B='DiaBrasilia(DateTimeOffset.UtcNow.ToString("O", CultureInfo.InvariantCulture))'
M12A='_chavePlanoGravada = null; _ultimoPlanoDaSessao = null;'; M12B='_ultimoPlanoDaSessao = null;'
mut_cs "M1 gravação nova não marca o plano no começo" "$SR" "$M1A" "$M1B"
mut_cs "M2 o mesmo plano regrava a cada registro" "$SR" "if (chave == _chavePlanoGravada) return;" ""
mut_cs "M3 a barra troca e o «em vigor» não acompanha" "$TP" $'        Atual = plano;\n' ""
mut_cs "M4 meta.json fechado sem o envelope" "$SR" "$M4A" "$M4B"
mut_cs "M5 «do dia» ignora a hora do GPS (volta ao relógio do notebook)" "$PS" "$M5A" "$M5B"
mut_cs "M6 ficha fica com o 1º envelope em vez do último em vigor" "$PG" "envelope = env;" "envelope ??= env;"
mut_cs "M7 sem plano grava sem o motivo" "$SR" "motivo = p is null ? _motivoSemPlano : null," "motivo = (string?)null,"
mut_cs "M8 a subida não preenche a ficha" "$PG" "if (!plano.TemEvento) return;" "if (plano.TemEvento || !plano.TemEvento) return;"
mut_cs "M9 rede caída vira «resposta-vazia»" "$PR" "return LeituraPlanoStint.Sem(MotivoSemPlano.SemRede);" "return LeituraPlanoStint.Sem(MotivoSemPlano.RespostaVazia);"
mut_cs "M10 o plano bruto do envelope não vai para a gravação" "$PS" ", PlanoJson = planoEl.GetRawText()" ""
mut_cs "M11 o motivo dito pela tela é trocado por «sem-rede»" "$SR" "_motivoSemPlano = plano is null ? (motivoSemPlano ?? MotivoSemPlano.SemRede) : null;" "_motivoSemPlano = plano is null ? MotivoSemPlano.SemRede : null;"
mut_cs "M12 gravação nova herda a marca da anterior (sem evento)" "$SR" "$M12A" "$M12B"
mut_cs "M13 gravador sem leitor passa a escrever evento" "$SR" "if (!_planoLigado || _sessao is null) return;" "if ((!_planoLigado && _sessao is null) || _sessao is null) return;"
mut_cs "M14 «fora do dia» vira «sem-envelope»" "$PS" "return LeituraPlanoStint.Sem(MotivoSemPlano.ForaDoDia, envelopeId);" "return LeituraPlanoStint.Sem(MotivoSemPlano.SemEnvelope, envelopeId);"
mut_cs "M15 ficha sem o piloto" "$PG" 'piloto = TextoOuNull(d, "pilotoId");' "piloto = null;"
# rodada 3 (laudo do revisor): 3 = marca só depois da escrita; 1 = pendente diz «plano-pendente»; 2 = barra de ontem não vai
M16A='_store.Gravar(reg); _okWrites++;'$'\n''            // laudo do revisor (06/11, achado 3)'
mut_cs "M16 a marca do plano vem ANTES da escrita (falhou, não regrava)" "$SR" "$M16A" "_chavePlanoGravada = chave; $M16A"
mut_cs "M17 o último plano da sessão vem ANTES da escrita (meta.json diz o que o .jsonl não tem)" "$SR" "$M16A" "if (p is not null) _ultimoPlanoDaSessao = p; $M16A"
mut_cs "M18 plano pendente com a barra vazia sai com o motivo da leitura" "$PG" "return (null, MotivoSemPlano.PlanoPendente);" "return (null, leitura.Motivo);"
mut_cs "M19 a barra de ontem vai para a gravação de hoje (sem o dia)" "$PG" "dia == hoje)" "dia.Length > 0)"
[ -z "$(git -C "$T/ref" status --porcelain)" ] && ok "cópia limpa de novo depois das mutações C#" || falha "mutação ficou na cópia: $(git -C "$T/ref" status --porcelain | tr '\n' ' ')"

# ── 7) tela: compila no Mac contra o Domain do REF (controle sabotado dá CS1061) + régua da tela lida da fonte ──
compila(){ # $1 pasta da UI; $2 saída
  rm -rf "$T/cui"; mkdir -p "$T/cui/gerado"; cp "$AQUI/compilar-ui-item3/compilar-ui.csproj.molde" "$T/cui/CompilarUi.csproj"
  python3 "$AQUI/compilar-ui-item3/gerar-stubs-ui.py" "$1" "$T/cui/gerado" > "$2" 2>&1 || return 3
  pesado dotnet build "$T/cui/CompilarUi.csproj" -p:UiDir="$1" -p:DomainProj="$T/ref/$DOM/P1Fast.Cockpit.Domain.csproj" >> "$2" 2>&1
}
compila "$T/ref/$UI" "$T/ui.txt"; RC=$?
NUI=$(ls "$T/ref/$UI"/*.cs | wc -l | tr -d ' ')
[ $RC = 0 ] && grep -qE ' 0 Error' "$T/ui.txt" && ok "tela da UI compila no Mac: $NUI arquivos da UI, $(grep -m1 -oE '[0-9]+ Warning' "$T/ui.txt"), 0 erro" || falha "tela da UI não compila (rc $RC): $(grep -m1 -oE 'error [A-Z]+[0-9]+[^[]*' "$T/ui.txt")"
rm -rf "$T/uisab"; cp -R "$T/ref/$UI" "$T/uisab"
if mutar "$T/uisab/MainWindow.Live.cs" "_liveRecorder.DefinirPlano(" "_liveRecorder.DefinirPlanoQueNaoExiste(" > /dev/null; then
  compila "$T/uisab" "$T/uisab.txt"; RC=$?
  [ $RC != 0 ] && grep -qE 'error CS1061' "$T/uisab.txt" && ok "CONTROLE: tela sabotada (DefinirPlano inexistente) NÃO compila (CS1061)" || falha "CONTROLE: tela sabotada compilou ou falhou por outro motivo (rc $RC) — compilação cega"
else falha "CONTROLE da tela: trecho «_liveRecorder.DefinirPlano(» não achado uma vez só"; fi
# régua da tela: o que o critério de aceite exige da UI, lido do código do REF; cada régua com o seu controle
python3 - "$T/ref/$UI/MainWindow.Live.cs" "$T/ref/$UI/App.xaml.cs" > "$T/j-tela.txt" 2>&1 <<'PY'
import sys, re
live0, app0 = (open(a, encoding='utf-8').read() for a in sys.argv[1:3])
def corpo(txt, nome):       # corpo do método «nome» (da 1ª «{» depois da declaração até a «}» que fecha)
    m = re.search(r'(?:private|internal|public|protected)[^\n;{]*\b' + nome + r'\s*\(', txt)
    if not m: return None
    a = txt.index('{', m.end()); n = 0
    for j in range(a, len(txt)):
        n += {'{': 1, '}': -1}.get(txt[j], 0)
        if n == 0: return txt[a:j + 1]
def acordado(live):
    i, s = corpo(live, 'IniciarLive') or '', corpo(live, 'StopLive') or ''
    return 'SegurarWindowsAcordado(true)' in i and 'SegurarWindowsAcordado(false)' in s
def agora_gps(live):        # LerAsync(…, …, X) e X feito de _relogioGps.AgoraMs()
    m = re.search(r'\.LerAsync\(\s*[^,()]+,\s*[^,()]+,\s*(\w+)\s*\)', live)
    if not m: return False
    a = re.search(r'\bvar\s+' + m.group(1) + r'\s*=([^;]+);', live)
    return bool(a) and '_relogioGps.AgoraMs()' in a.group(1)
def queda(app):             # os dois UnhandledException encerram a gravação
    st = [x for x in app.split(';')]
    ui = [x for x in st if re.search(r'(?<![\w.])UnhandledException\s*\+=', x)]
    ad = [x for x in st if 'AppDomain.CurrentDomain.UnhandledException +=' in x]
    return any('EncerrarGravacaoPorErro' in x for x in ui) and any('EncerrarGravacaoPorErro' in x for x in ad)
def fecha_erro(live):
    c = corpo(live, 'EncerrarGravacaoPorErro') or ''
    return '.Encerrar("erro")' in c
def em_vigor(live):         # DefinirPlano só recebe null ou o par que saiu de PlanoNaGravacao.ParaGravar(_trocaPlanoStint.Atual, …)
    # (rodada 3: a conta «em vigor + do dia + pendente» mora no Domain); ≥3 chamadas; uma no boot
    chamadas = re.findall(r'DefinirPlano\(\s*(\w+)\s*,\s*([^()]+?)\s*\)', live)
    par = {m.group(1): m.group(2) for m in re.finditer(r'\bvar\s*\(\s*(\w+)\s*,\s*(\w+)\s*\)\s*=\s*PlanoNaGravacao\.ParaGravar\(\s*_trocaPlanoStint\.Atual\s*,', live)}
    boa = lambda p, m: p == 'null' or par.get(p) == m
    return len(par) >= 2 and len(chamadas) >= 3 and all(boa(p, m) for p, m in chamadas) and 'DefinirPlano(' in (corpo(live, 'IniciarLive') or '')
def hora_notebook(live):  # a variável que vai no LerAsync passa a ser feita do relógio do notebook
    m = re.search(r'\.LerAsync\(\s*[^,()]+,\s*[^,()]+,\s*(\w+)\s*\)', live)
    a = re.search(r'\bvar\s+' + m.group(1) + r'\s*=([^;]+);', live)
    assert '_relogioGps.AgoraMs()' in a.group(1)
    return live[:a.start(1)] + a.group(1).replace('_relogioGps.AgoraMs()', 'DateTimeOffset.UtcNow.ToUnixTimeMilliseconds()') + live[a.end(1):]
def sub(txt, a, b):
    assert txt.count(a) >= 1, a
    return txt.replace(a, b, 1)
def sub_ultima(txt, a, b):  # troca a ÚLTIMA ocorrência (a leitura vem depois do boot no arquivo)
    i = txt.rindex(a)
    return txt[:i] + b + txt[i + len(a):]
casos = [
  ('o cockpit ao vivo segura o Windows acordado (true no IniciarLive, false no StopLive)', acordado, live0,
     [('sem o true', sub(live0, 'SegurarWindowsAcordado(true);', '')), ('sem o false do StopLive', sub(live0, 'SegurarWindowsAcordado(false);', ''))]),
  ('«plano do dia» pela hora do GPS (LerAsync recebe a hora de _relogioGps.AgoraMs())', agora_gps, live0,
     [('LerAsync sem a hora', re.sub(r'(\.LerAsync\(\s*[^,()]+,\s*[^,()]+),\s*\w+\s*\)', r'\1)', live0, count=1)),
      ('hora do notebook', hora_notebook(live0))]),
  ('erro não tratado (tela e processo) fecha a gravação antes de cair', queda, app0,
     [('sem o da tela', re.sub(r'\n\s*UnhandledException \+=[^;]*;', '\n', app0, count=1)),
      ('sem o do processo', re.sub(r'\n\s*AppDomain\.CurrentDomain\.UnhandledException \+=[^;]*;', '\n', app0, count=1))]),
  ('EncerrarGravacaoPorErro fecha a gravação com motivo «erro»', fecha_erro, live0,
     [('sem o Encerrar', sub(live0, '.Encerrar("erro")', '.Tick()'))]),
  ('a gravação recebe o plano EM VIGOR (o da barra) no boot e a cada leitura', em_vigor, live0,
     [('Atual cru na leitura', sub(live0, 'DefinirPlano(planoGravar, motivoGravar)', 'DefinirPlano(_trocaPlanoStint.Atual, motivoGravar)')),
      ('ParaGravar(plano na leitura', sub_ultima(live0, 'ParaGravar(_trocaPlanoStint.Atual', 'ParaGravar(plano')),
      ('motivo trocado', sub(live0, 'DefinirPlano(planoGravar, motivoGravar)', 'DefinirPlano(planoGravar, MotivoSemPlano.SemRede)')),
      ('sem o boot', sub(live0, '_liveRecorder.DefinirPlano(planoBoot, motivoBoot);', ''))]),
]
for nome, f, txt, ctrls in casos:
    print(('OK|' if f(txt) else 'FA|NÃO: ') + nome)
    for rot, t2 in ctrls:
        print((f'OK|CONTROLE ({rot}): a régua reprova' if t2 != txt and not f(t2) else f'FA|CONTROLE ({rot}): a régua NÃO reprova (cega)'))
print('JUIZ-FIM')
PY
juiz tela < "$T/j-tela.txt"

# ── 8) PROVA REAL DA FICHA: as gravações de 31/10 refeitas pelo gravador do REF com o envelope real; sobem pela CÓPIA do
#        p1fast-upload (URL trocada para o servidor falso em 127.0.0.1) e a ficha (parte 0) leva o envelope ──
rm -rf "$T/pf"; cp -R "$PECA" "$T/pf"; rm -rf "$T/pf/bin" "$T/pf/obj"
pf(){ rm -rf "$2"; pesado dotnet run --project "$T/pf/ProvaFicha.csproj" -p:DomainProj="$T/ref/$DOM/P1Fast.Cockpit.Domain.csproj" -- "$FONTE" "$ENVJ" "$2" > "$1" 2>&1; }
pf "$T/pf.txt" "$T/saida"; rc=$?
grep -E '^(ok|FALHA)' "$T/pf.txt" | sed 's/^/      /'
set -- $(sed -nE 's/^([0-9]+) ok, ([0-9]+) falha$/\1 \2/p' "$T/pf.txt")
[ $rc = 0 ] && grep -q 'RESULTADO: APROVADO' "$T/pf.txt" && [ "${1:-0}" -ge $MINPECA ] && [ "${2:-1}" = 0 ] && ok "prova real das gravações de 31/10 (gravador do REF, envelope real): $1 ok, 0 falha (piso $MINPECA medido em 06/11)" || falha "prova real das gravações: rc $rc, «${1:-?} ok, ${2:-?} falha»: $(grep -m2 '^FALHA' "$T/pf.txt" | tr '\n' ' ' | cut -c1-200)"
mut_pf(){ # $1 rótulo, $2 arquivo, $3 de, $4 para
  mutar "$T/ref/$2" "$3" "$4" > /dev/null || { git -C "$T/ref" checkout -q -- "$2"; falha "MUTAÇÃO $1 (prova real): trecho não achado"; return; }
  pf "$T/pfm.txt" "$T/saida-m"; local rc=$?; git -C "$T/ref" checkout -q -- "$2"
  if grep -qE 'error CS[0-9]+' "$T/pfm.txt"; then falha "MUTAÇÃO $1 na prova real reprovou por COMPILAÇÃO: $(grep -m1 -oE 'error CS[0-9]+[^[]*' "$T/pfm.txt")"
  elif [ $rc != 0 ] && grep -q 'RESULTADO: REPROVADO' "$T/pfm.txt"; then ok "MUTAÇÃO $1 reprova a prova real ($(grep -E '^[0-9]+ ok' "$T/pfm.txt"); 1ª: $(grep -m1 '^FALHA' "$T/pfm.txt" | cut -c7-90))"
  else falha "MUTAÇÃO $1 passou na prova real (rc $rc) — régua cega"; fi
}
mut_pf "M1 gravação nova não marca o plano no começo" "$SR" "$M1A" "$M1B"
mut_pf "M4 meta.json fechado sem o envelope" "$SR" "$M4A" "$M4B"
mut_pf "M5 «do dia» pelo relógio do notebook" "$PS" "$M5A" "$M5B"
mut_pf "M12 gravação nova herda a marca da anterior" "$SR" "$M12A" "$M12B"
# servidor falso: GET devolve as partes já guardadas da sessão; POST guarda (a parte 0 vai para arquivo); resto = 404 + estranhos.txt
mkdir -p "$T/nuvem"
cat > "$T/servidor-falso.py" <<'PY'
import http.server, json, sys, os, urllib.parse
saida, portafile = sys.argv[1], sys.argv[2]
partes = {}
class H(http.server.BaseHTTPRequestHandler):
    def log_message(self, *a): pass
    def anota(self, arq, txt):
        with open(os.path.join(saida, arq), 'a') as f: f.write(txt + '\n')
    def estranho(self):
        self.anota('estranhos.txt', f'{self.command} {self.path}'); self.send_response(404); self.send_header('Content-Length', '0'); self.end_headers()
    def do_GET(self):
        u = urllib.parse.urlparse(self.path); q = urllib.parse.parse_qs(u.query)
        if u.path != '/rest/v1/sessao_dumps' or 'sessao_id' not in q: return self.estranho()
        sid = q['sessao_id'][0][3:] if q['sessao_id'][0].startswith('eq.') else q['sessao_id'][0]
        lim, off = int(q.get('limit', ['1000'])[0]), int(q.get('offset', ['0'])[0])
        corpo = json.dumps([{'parte': p} for p in sorted(partes.get(sid, set()))[off:off + lim]]).encode()
        self.anota('requisicoes.txt', f'GET {sid}')
        self.send_response(200); self.send_header('Content-Type', 'application/json'); self.send_header('Content-Length', str(len(corpo))); self.end_headers(); self.wfile.write(corpo)
    def do_POST(self):
        u = urllib.parse.urlparse(self.path)
        if u.path != '/rest/v1/sessao_dumps' or not self.headers.get('apikey'): return self.estranho()
        linhas = json.loads(self.rfile.read(int(self.headers.get('Content-Length', 0))))
        for r in linhas:
            partes.setdefault(r['sessao_id'], set()).add(r['parte'])
            if r['parte'] == 0:
                with open(os.path.join(saida, 'parte0-' + r['sessao_id'] + '.json'), 'w') as f: json.dump(r, f)
        self.anota('requisicoes.txt', f'POST {len(linhas)}')
        self.send_response(201); self.send_header('Content-Length', '0'); self.end_headers()
srv = http.server.ThreadingHTTPServer(('127.0.0.1', 0), H)
open(portafile, 'w').write(str(srv.server_address[1]))
srv.serve_forever()
PY
python3 "$T/servidor-falso.py" "$T/nuvem" "$T/porta" & SRVPID=$!
for i in 1 2 3 4 5 6 7 8 9 10; do [ -s "$T/porta" ] && break; sleep 0.3; done
PORTA=$(cat "$T/porta" 2>/dev/null)
# cópia do upload: troca a ÚNICA const URL pelo servidor falso; aponta o Domain do REF; sem «supabase.co» na cópia
copia_upload(){ # $1 pasta, $2 tirar a linha do PreencherMeta (sim|nao)
  rm -rf "$1"; cp -R "$T/ref/$UP" "$1"; rm -rf "$1/bin" "$1/obj"
  python3 - "$1/Program.cs" "$1/P1Fast.Cockpit.Upload.csproj" "$PORTA" "$T/ref/$DOM/P1Fast.Cockpit.Domain.csproj" "$2" <<'PY'
import sys, re
prog, proj, porta, dom, tirar = sys.argv[1:6]
s = open(prog, encoding='utf-8').read()
urls = re.findall(r'const string URL = "[^"]*";', s)
if len(urls) != 1: print(f'ERRO const URL aparece {len(urls)}x'); sys.exit(2)
s = s.replace(urls[0], f'const string URL = "http://127.0.0.1:{porta}";')
if tirar == 'sim':
    l = [x for x in s.splitlines(True) if 'PlanoNaGravacao.PreencherMeta(' in x]
    if len(l) != 1: print(f'ERRO PreencherMeta aparece {len(l)}x'); sys.exit(2)
    s = s.replace(l[0], '')
if 'supabase.co' in s: print('ERRO a cópia ainda cita supabase.co'); sys.exit(2)
open(prog, 'w', encoding='utf-8').write(s)
p = open(proj, encoding='utf-8').read()
p2 = re.sub(r'<ProjectReference Include="[^"]*P1Fast\.Cockpit\.Domain\.csproj"', f'<ProjectReference Include="{dom}"', p)
if p2 == p: print('ERRO ProjectReference do Domain não achado'); sys.exit(2)
open(proj, 'w', encoding='utf-8').write(p2); print('copia-ok')
PY
  [ $? = 0 ] || return 2
  pesado dotnet build "$1/P1Fast.Cockpit.Upload.csproj" -o "$1/out" > "$1.build.txt" 2>&1 && [ -f "$1/out/p1fast-upload.dll" ]
}
sobe(){ # $1 pasta do upload, $2 .jsonl, $3 saída, $4.. args
  local u="$1" f="$2" o="$3"; shift 3
  P1FAST_SUPABASE_ANON=chave-falsa-da-prova-item5 dotnet "$u/out/p1fast-upload.dll" "$f" "$@" > "$o" 2>&1
}
if [ -z "$PORTA" ]; then falha "servidor falso não subiu"
elif ! copia_upload "$T/up" nao > "$T/up.txt"; then falha "cópia do p1fast-upload não preparou/compilou: $(cat "$T/up.txt" | head -2) $(grep -m1 -oE 'error [A-Z]+[0-9]+[^[]*' "$T/up.build.txt")"
else
  ok "cópia do p1fast-upload compilada com a URL em http://127.0.0.1:$PORTA (zero «supabase.co» na cópia; Domain do REF)"
  NUP=0; NUPOK=0
  for modo in principal sem-chave sem-leitor; do
    for f in "$T/saida/$modo"/*.jsonl; do [ -f "$f" ] || continue; NUP=$((NUP+1))
      sid=$(basename "$f" .jsonl); [ "$modo" = principal ] || sid="$modo-$sid"
      sobe "$T/up" "$f" "$T/sobe-$NUP.txt" --sessao-id="$sid"; rc=$?
      [ $rc = 0 ] && grep -q 'confirmadas na nuvem' "$T/sobe-$NUP.txt" && grep -q 'COMPLETA\.' "$T/sobe-$NUP.txt" && NUPOK=$((NUPOK+1)) || falha "subida de $modo/$(basename "$f") rc $rc: $(tail -2 "$T/sobe-$NUP.txt" | tr '\n' ' ' | cut -c1-160)"
      echo "$modo $sid" >> "$T/subidas"
    done
  done
  [ "$NUP" -ge 5 ] && [ "$NUPOK" = "$NUP" ] && ok "$NUPOK/$NUP gravações subiram COMPLETAS para o servidor falso (principal + sem-chave + sem-leitor)" || falha "subidas: $NUPOK de $NUP completas (esperado ≥ 5, todas)"
  python3 - "$T/nuvem" "$T/subidas" "$ENVJ" > "$T/j-ficha.txt" 2>&1 <<'PY'
import sys, json, os
pasta, subidas, envj = sys.argv[1:4]
e = json.load(open(envj))[0]; ps = e['plano_stint']
NOVAS = ['envelope_id', 'piloto_id', 'plano_stint', 'envelopes', 'plano_motivo']
porm = {}
for l in open(subidas):
    m, sid = l.split(); porm.setdefault(m, []).append(sid)
def ficha(sid):
    a = os.path.join(pasta, f'parte0-{sid}.json')
    return json.load(open(a))['sessao_meta'] if os.path.exists(a) else None
pr = porm.get('principal', [])
print(f'OK|principal: {len(pr)} fichas (≥ 3: as janelas de 31/10)' if len(pr) >= 3 else f'FA|principal: só {len(pr)} fichas')
for sid in pr:
    m = ficha(sid)
    if m is None: print(f'FA|principal {sid}: parte 0 não chegou ao servidor'); continue
    bom = (m.get('envelope_id') == e['id'] and m.get('piloto_id') == ps['piloto'] and m.get('plano_stint') == ps
           and (m.get('plano_stint') or {}).get('voltas') == ps['voltas'] and m.get('envelopes') == [e['id']]
           and 'plano_motivo' in m and m['plano_motivo'] is None and m.get('carro_id'))
    print(('OK|' if bom else 'FA|') + f'ficha {sid}: envelope_id {m.get("envelope_id")}, piloto_id {m.get("piloto_id")}, plano_stint igual ao envelope {m.get("plano_stint") == ps} (voltas {(m.get("plano_stint") or {}).get("voltas")}), envelopes {m.get("envelopes")}')
sc = porm.get('sem-chave', [])
for sid in sc:
    m = ficha(sid) or {}
    bom = 'envelope_id' in m and m['envelope_id'] is None and m.get('plano_motivo') == 'sem-chave' and m.get('envelopes') == [] and m.get('plano_stint') is None
    print(('OK|' if bom else 'FA|') + f'ficha sem chave {sid}: envelope_id {m.get("envelope_id", "AUSENTE")}, plano_motivo {m.get("plano_motivo")}, envelopes {m.get("envelopes")}')
sl = porm.get('sem-leitor', [])
for sid in sl:
    m = ficha(sid) or {}
    bom = bool(m) and not any(k in m for k in NOVAS) and m.get('carro_id')
    print(('OK|' if bom else 'FA|') + f'ficha da gravação sem evento (antiga) {sid}: sobe como antes, sem as chaves novas ({[k for k in NOVAS if k in m] or "nenhuma"})')
print('OK|sem chave e sem leitor também subiram' if sc and sl else f'FA|faltou subir sem-chave ({len(sc)}) ou sem-leitor ({len(sl)})')
print('JUIZ-FIM')
PY
juiz ficha < "$T/j-ficha.txt"
  [ -s "$T/nuvem/requisicoes.txt" ] && ok "o servidor falso recebeu a subida ($(grep -c '^POST' "$T/nuvem/requisicoes.txt") POST, $(grep -c '^GET' "$T/nuvem/requisicoes.txt") GET)" || falha "o servidor falso não recebeu nada (a cópia falou com quem?)"
  [ ! -s "$T/nuvem/estranhos.txt" ] && ok "nenhuma chamada estranha ao servidor falso" || falha "chamadas estranhas: $(head -3 "$T/nuvem/estranhos.txt" | tr '\n' ' ')"
  # CONTROLE: a mesma subida sem a linha do PreencherMeta → a ficha sai sem o envelope (a régua tem de ver)
  PRI1=$(ls "$T/saida/principal"/*.jsonl | head -1)
  if copia_upload "$T/upc" sim > "$T/upc.txt"; then
    sobe "$T/upc" "$PRI1" "$T/sobe-c.txt" --sessao-id=controle-sem-preencher-meta; rc=$?
    m=$(python3 -c "import json,sys; m=json.load(open(sys.argv[1]))['sessao_meta']; print(m.get('envelope_id','AUSENTE'))" "$T/nuvem/parte0-controle-sem-preencher-meta.json" 2>/dev/null)
    [ $rc = 0 ] && [ "$m" = AUSENTE ] && ok "CONTROLE: upload sem PreencherMeta sobe a ficha SEM envelope_id (a régua da ficha vê)" || falha "CONTROLE: upload sem PreencherMeta deu rc $rc, envelope_id «$m» (esperado AUSENTE)"
  else falha "CONTROLE: cópia do upload sem PreencherMeta não preparou: $(head -2 "$T/upc.txt")"; fi
fi
kill "$SRVPID" 2>/dev/null; wait "$SRVPID" 2>/dev/null; SRVPID=""
[ -z "$(git -C "$T/ref" status --porcelain)" ] && ok "cópia limpa depois da prova real" || falha "prova real sujou a cópia: $(git -C "$T/ref" status --porcelain | head -3 | tr '\n' ' ')"

# ── 9) instalador da ponte: recusa fechar o cockpit que está GRAVANDO; o bloco PowerShell sai do próprio .cmd ──
pf_ab(){ rm -rf "$T/ab"; pesado dotnet run --project "$T/pf/ProvaFicha.csproj" -p:DomainProj="$T/ref/$DOM/P1Fast.Cockpit.Domain.csproj" -- abertas "$T/ab" "$ENVJ" > "$T/ab.txt" 2>&1; }
pf_ab; rc=$?
[ $rc = 0 ] && grep -q 'ABERTAS: APROVADO' "$T/ab.txt" && ok "peça deixou 1 gravação REAL e 1 SIMULADA abertas pelo gravador do REF" || falha "modo «abertas» da peça: rc $rc, $(tail -2 "$T/ab.txt" | tr '\n' ' ')"
if [ ! -x "$PWSH" ]; then falha "pwsh não está em $PWSH (receita reference_p1fast_pwsh_no_mac)"
else
python3 - "$PONTE" "$RAMO" "$T/ab" "$T/sit" "$PWSH" "$PWSH_DOTNET" > "$T/j-instalador.txt" 2>&1 <<'PY'
import sys, re, os, json, shutil, subprocess, time
cmd, ramo, ab, sit, pwsh, droot = sys.argv[1:7]
raw = open(cmd, 'rb').read()
linhas = raw.split(b'\n')
crlf = all(l.endswith(b'\r') for l in linhas[:-1]) and linhas[-1] == b''
print(f'OK|instalador com CRLF em todas as {len(linhas) - 1} linhas' if crlf else 'FA|instalador com linha sem CRLF (o cmd do Windows quebra)')
t = raw.decode('utf-8').replace('\r', '')
L = t.split('\n')
print(f'OK|instalador baixa a branch do item (BR={ramo})' if f'set "BR={ramo}"' in L else f'FA|instalador não aponta BR={ramo}')
i_g = next((i for i, l in enumerate(L) if l.strip() == 'set "GRAVANDO="'), None)
i_k = next((i for i, l in enumerate(L) if 'taskkill' in l and not l.lstrip().upper().startswith('REM')), None)
i_r = next((i for i, l in enumerate(L) if '[RECUSADO]' in l), None)
ordem = None not in (i_g, i_k, i_r) and i_g < i_r < i_k
print(f'OK|bloco de recusa (linha {i_g + 1}) vem ANTES do 1º taskkill (linha {i_k + 1})' if ordem else f'FA|ordem errada ou bloco ausente: GRAVANDO {i_g}, RECUSADO {i_r}, taskkill {i_k}')
ng = sum(1 for l in L[(i_g or 0):(i_k or 0)] if 'goto :enviar' in l)
print(f'OK|as 2 recusas saem sem instalar (2 «goto :enviar» no bloco)' if ng == 2 else f'FA|bloco com {ng} «goto :enviar» (esperado 2)')
m = re.search(r'powershell -NoProfile -Command "(.*?)"`\)', t)
ps = m.group(1) if m else ''
print('OK|bloco PowerShell achado no próprio .cmd' if ps else 'FA|bloco PowerShell não achado no .cmd')
print('OK|bloco PowerShell sem «!» nem «%» (o cmd com EnableDelayedExpansion não come nada)' if ps and '!' not in ps and '%' not in ps else 'FA|bloco PowerShell tem «!» ou «%» (o cmd come)')
nlit = ps.count('-LiteralPath')
solto = lambda x: re.search(r'(?<![\w-])-Path\b', x)   # parâmetro -Path; Test-Path/Join-Path são nomes de comando (rodada 3)
print(f'OK|bloco usa -LiteralPath ({nlit}x) e nenhum -Path (colchete no nome do usuário não vira curinga)' if nlit >= 5 and not solto(ps) else f'FA|bloco com {nlit} -LiteralPath e/ou -Path solto')
print('OK|CONTROLE: um -LiteralPath trocado por -Path a régua vê' if solto(ps.replace('-LiteralPath', '-Path', 1)) else 'FA|CONTROLE: -Path trocado no bloco e a régua não viu')
print('OK|CONTROLE: Test-Path/Join-Path sozinhos não contam como -Path' if not solto('if(Test-Path -LiteralPath $d){ $l=Join-Path $d x }') else 'FA|CONTROLE: a régua confunde Test-Path/Join-Path com -Path')
env = dict(os.environ, DOTNET_ROOT=droot)
def roda(script, home):
    p = subprocess.run([pwsh, '-NoProfile', '-Command', script], env=dict(env, USERPROFILE=home), capture_output=True, text=True, timeout=120)
    out = [x.strip() for x in p.stdout.splitlines() if x.strip()]
    return out, p.stderr.strip()
def pasta(nome, itens):
    home = os.path.join(sit, nome); d = os.path.join(home, 'p1fast-sessoes')
    if itens is None: os.makedirs(home, exist_ok=True); return home
    os.makedirs(d, exist_ok=True)
    for (orig, novo, idade_min, status, quebrado, com_jsonl) in itens:
        meta = json.load(open(os.path.join(ab, orig + '.meta.json')))
        meta['Id'] = novo
        if status: meta['Status'] = status
        txt = json.dumps(meta)
        open(os.path.join(d, novo + '.meta.json'), 'w').write(txt[:len(txt) // 2] if quebrado else txt)
        if com_jsonl:
            j = os.path.join(d, novo + '.jsonl'); shutil.copyfile(os.path.join(ab, orig + '.jsonl'), j)
            t0 = time.time() - idade_min * 60; os.utime(j, (t0, t0))
    return home
R, S = 'sessao-viva-real', 'sessao-viva-sim'
COL, NEG = 'pasta com colchete (usuário «s8[a]»)', 'acesso negado (a pasta existe e não lista)'
situ = [  # (nome, itens, GRAVANDO esperado, CONFERIDO esperado, sufixo do nome do usuário, trancar a pasta)
  ('viva', [(R, R, 0, None, False, True)], {R}, True, '', False),
  ('mista (órfã de 30 min + viva)', [(R, R, 0, None, False, True), (R, 'orfa-30min', 30, None, False, True)], {R}, True, '', False),
  ('simulada aberta', [(S, S, 0, None, False, True)], set(), True, '', False),
  ('órfã de 10 min', [(R, 'orfa-10min', 10, None, False, True)], set(), True, '', False),
  ('fechada', [(R, 'fechada', 0, 'encerrada', False, True)], set(), True, '', False),
  ('meta quebrado', [(R, 'quebrado', 0, None, True, True)], set(), True, '', False),
  ('sem .jsonl', [(R, 'sem-jsonl', 0, None, False, False)], set(), True, '', False),
  ('sem pasta', None, set(), True, '', False),
  (COL, [(R, R, 0, None, False, True)], {R}, True, '[a]', False),
  (NEG, [(R, R, 0, None, False, True)], set(), False, '', True),   # sem CONFERIDO = o .cmd recusa
]
homes, trancada = {}, {}
def roda_em(script, nome):   # pasta trancada (chmod 000) só durante a chamada; destranca sempre (a limpeza precisa)
    d = trancada.get(nome)
    if d: os.chmod(d, 0)
    try: return roda(script, homes[nome])
    finally:
        if d: os.chmod(d, 0o755)
for k, (nome, itens, esp, conf, suf, tranca) in enumerate(situ):
    homes[nome] = pasta(f's{k}{suf}', itens)
    if tranca: trancada[nome] = os.path.join(homes[nome], 'p1fast-sessoes')
    out, err = roda_em(ps, nome)
    grav = {x.split()[1] for x in out if x.startswith('GRAVANDO ')}
    tem = out[-1:] == ['CONFERIDO'] if conf else 'CONFERIDO' not in out
    bom = tem and grav == esp
    print(('OK|' if bom else 'FA|') + f'situação «{nome}»: GRAVANDO {sorted(grav) or "nenhuma"} (esperado {sorted(esp) or "nenhuma"}), CONFERIDO {"CONFERIDO" in out} (esperado {conf})' + ('' if bom else f' · saída {out} · erro {err[:120]}'))
ctrls = [  # (rótulo, de, para, trocar todas, situação, a régua vê se…, efeito)
  ('sem a condição da idade do .jsonl', " -and ((Get-Item -LiteralPath $l).LastWriteTime -gt $lim)", '', False, 'órfã de 10 min', lambda o: 'GRAVANDO orfa-10min' in o, 'passa a recusar'),
  ('sem a condição Sim = false', " -and $j.Sim -eq $false", '', False, 'simulada aberta', lambda o: f'GRAVANDO {S}' in o, 'passa a recusar'),
  ('-Path volta no lugar de -LiteralPath', '-LiteralPath', '-Path', True, COL, lambda o: f'GRAVANDO {R}' not in o, 'deixa de ver a gravação viva'),
  ('-ErrorAction SilentlyContinue volta na listagem', '-ErrorAction Stop', '-ErrorAction SilentlyContinue', False, NEG, lambda o: 'CONFERIDO' in o, 'passa a dar CONFERIDO'),
  ('-Filter volta na listagem', 'Get-ChildItem -LiteralPath $d -ErrorAction Stop', "Get-ChildItem -LiteralPath $d -Filter '*.meta.json' -ErrorAction Stop", False, NEG, lambda o: 'CONFERIDO' in o, 'passa a dar CONFERIDO (pwsh engole o acesso negado com -Filter)'),
]
for rot, de, para, todas, nome, viu, efeito in ctrls:
    n = ps.count(de)
    if n < 1 or (not todas and n != 1): print(f'FA|CONTROLE ({rot}): trecho aparece {n}x no bloco'); continue
    out, err = roda_em(ps.replace(de, para), nome)
    print(f'OK|CONTROLE ({rot}): a «{nome}» {efeito} — a régua vê' if viu(out) else f'FA|CONTROLE ({rot}): a «{nome}» não mudou (régua cega) · {out}')
print('JUIZ-FIM')
PY
juiz instalador < "$T/j-instalador.txt"
fi
echo "      (o invólucro cmd — for /f, if, goto — só se prova no notebook; aqui roda o PowerShell que ele chama)"

# ── 10) fim ──
[ -z "$(git -C "$T/ref" status --porcelain)" ] && ok "cópia limpa no fim" || falha "cópia suja no fim: $(git -C "$T/ref" status --porcelain | head -3 | tr '\n' ' ')"
echo "$OK ok, $FA falha"; [ $FA = 0 ]
