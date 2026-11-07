#!/bin/bash
# Catraca do item 1b (linha ÚNICA: oficial + notebook + pista no ar). 05/11/2026.
# Régua nasce da FONTE: a lista de arquivos e o conteúdo esperado de cada um saem do git ls-tree dos commits de
# referência e das bases das junções (git merge-base) — nenhum nome de arquivo digitado, salvo a exceção declarada
# (LivePanel.cs, demo) e as áreas por aparelho do critério de aceite (PLANO.md, ITEM 1b — F2).
#   iPhone   ios/                          = oficial 72218c08c, arquivo por arquivo
#   notebook windows/ + web/teste-aparelhos = notebook 0d82a2dd8 (pacote 1a), salvo a exceção declarada
#   resto    (nuvem, cérebro, provas, papéis) = em cada arquivo, o lado que mudou desde a base; mudou dos dois lados
#             = união: toda linha que cada lado acrescentou tem de estar lá (package.json: chaves e provas do smoke)
# Controles que TÊM de reprovar: a oficial pura (sem notebook nem nuvem) e a pista pura (iPhone diferente).
# Consertos DEPOIS da junção (05/11 16h4x): a composição é conferida na ÚLTIMA junção (git rev-list --merges); o que
#   mudou dela até a ref só pode estar no que a própria fonte acusou na junção — arquivos que a trava de arquitetura
#   reprovou (contas soltas), arquivos das provas que reprovaram, e o pacote gerado (SAIDA do gerador). Conta solta:
#   só sai a linha da conta e só entra import da casa única / nome da casa única. Pacote: regerado das fontes = byte a
#   byte, e o mesmo resultado do pacote do ar nas 3 gravações reais de 31/10.
# Smoke, prova por prova: o que reprova na ref tem de reprovar também em cada ponta que tem a prova (herdada).
# Controles das provas do iPhone: marcador da peça no app (cópia temporária) → a prova TEM de reprovar.
# Reforços do revisor (05/11 ~17h, revisor-item-1b-20261105.md): canal da ponte conferido pela fonte (todo ?canal= das
#   telas que usam a ponte cabe na regra; nome fora avisa no console); o que a oficial acrescentou no notebook e a linha
#   não tem só pode faltar se mora num commit do NÃO ENTRA (conteúdo, não ancestralidade); consertos também onde o laudo
#   do revisor acusou (nome do arquivo citado no laudo); prova mudada depois da junção não perde asserção e tem controle;
#   união confere linha apagada que voltou e tem controle; herança item por item; controle 1e-12 do pacote; sem
#   git worktree prune global (só remove as cópias desta catraca).
# Uso: provas-item-1b.sh [ref]   (padrão: claude/linha-unica-20261105). Placar "N ok, M falha"; saída 1 se falhar.
REPO="/Users/imac/Projetos/P1 Fast"
python3 - "$REPO" "$@" <<'PY'
import json, subprocess, sys
REPO = sys.argv[1]; args = [a for a in sys.argv[2:] if not a.startswith('--')]
PASTA = REPO + '/.claude-exec/gestao-arquitetura-20261105'
REF = args[0] if args else 'claude/linha-unica-20261105'
OFI, NOTE, PISTA = '72218c08c', '0d82a2dd8', '20634e1c6'
EXCECAO = {'windows/cockpit/P1Fast.Cockpit.T4000LiveDemo/LivePanel.cs': OFI}   # demo: Invariant da oficial (1ª junção)
# Linhas da oficial que a pista SUBSTITUIU no ?canal= (NÃO é equivalência — revisor M1, 05/11): a pista restringe a
# cockpit-bubi-* (CANAL_VALIDO) e nome fora cai no ao vivo. Só ESTAS linhas podem faltar, e a seção 2c exige que
# nenhuma tela da ponte documente canal fora da regra e que o nome recusado avise no console.
EQUIV = {'web/cockpit/cloud-bridge.js': {
    "// Canal padrão = PRODUÇÃO. Override SÓ pra dev/teste via ?canal=<nome> na URL — o padrão NUNCA muda",
    "// (a TV de produção abre sem parâmetro → produção). Só troca qual canal a tela OUVE; nunca publica.",
    "const CHANNEL_NAME    = (typeof location !== 'undefined' && location.search",
    "  ? (new URLSearchParams(location.search).get('canal') || 'cockpit-bubi-live')",
    "  : 'cockpit-bubi-live');"}}
FORA_EXTRA = ['69ffaa672', '97550d245']                                       # rastro-sem-bico, quadro UBX bruto
GALHOS_FORA = ['claude/tv-box-aovivo-e2-20261027', 'claude/freadas-por-volta-20261104']  # obra em curso de outras janelas
OKN = [0]; FAN = [0]
def ok(m): print('ok   ', m); OKN[0] += 1
def falha(m): print('FALHA', m); FAN[0] += 1
def git(*a, check=True):
    r = subprocess.run(['git', '-C', REPO, *a], capture_output=True, text=True)
    if check and r.returncode: raise SystemExit(f'git {a}: {r.stderr.strip()}')
    return r.stdout
def arvore(rev):
    d = {}
    for ln in git('ls-tree', '-r', '--full-tree', rev).splitlines():
        meta, path = ln.split('\t', 1); d[path] = meta.split()[2]
    return d
def blob(sha): return git('cat-file', '-p', sha) if sha else ''
B0 = git('merge-base', OFI, PISTA).strip(); BT = git('merge-base', NOTE, PISTA).strip()
T = {k: arvore(v) for k, v in dict(ofi=OFI, note=NOTE, pista=PISTA, b0=B0, bt=BT).items()}
def lado_pista(p):
    n, t, bt = T['note'].get(p), T['pista'].get(p), T['bt'].get(p)
    if n == t: return n, None
    if n == bt: return t, None
    if t == bt: return n, None
    return None, ('note', 'pista', 'bt')
def esperado(p):
    """(blob esperado, None) ou (None, (lado A, lado B, base)) quando os dois lados mudaram = união."""
    if p.startswith('ios/'): return T['ofi'].get(p), None
    if p in EXCECAO: return T['ofi'].get(p), None
    if p.startswith('windows/') or p.startswith('web/teste-aparelhos/'): return T['note'].get(p), None
    pv, u = lado_pista(p)
    if u: return None, u
    o, b0 = T['ofi'].get(p), T['b0'].get(p)
    if o == pv: return o, None
    if o == b0: return pv, None
    if pv == b0: return o, None
    return None, ('ofi', 'pistaU', 'b0')
from collections import Counter
def linhas_novas(lado, base, p):
    a = set(blob(T[base].get(p)).splitlines())
    return [l for l in blob(T[lado].get(p)).splitlines() if l not in a and l.strip()]
def uniao_ok(p, real, trio):
    if p == 'package.json':
        R = json.loads(blob(real))['scripts']; fal = []
        for lado in ('ofi', 'note', 'pista'):
            S = json.loads(blob(T[lado].get(p)))['scripts']
            fal += [f'{lado}:{k}' for k in S if k not in R]
            rs = set(R['smoke'].split(' && '))
            fal += [f'{lado}:smoke:{x}' for x in S['smoke'].split(' && ') if x not in rs]
        return fal
    R = set(blob(real).splitlines()); fal = []
    if p in EQUIV and not any('CANAL_VALIDO.test(c)' in l for l in R):
        fal.append('equivalência sem o substituto (CANAL_VALIDO) — a exceção não vale mais')
    lados = [('ofi', 'b0'), ('note', 'bt'), ('pista', 'bt')] if trio[1] == 'pistaU' else [(trio[0], trio[2]), (trio[1], trio[2])]
    for lado, base in lados:
        if T[lado].get(p) is None: continue
        fal += [f'{lado}: {l[:60]!r}' for l in linhas_novas(lado, base, p) if l not in R and l not in EQUIV.get(p, ())]
    # linha que um lado APAGOU não pode voltar (conta repetições: real ≤ lado + Σ acréscimos dos outros) — revisor B3
    C = {k: Counter(blob(T[k].get(p)).splitlines()) for k in {x for par in lados for x in par}}
    CR = Counter(blob(real).splitlines())
    for lado, base in lados:
        if T[lado].get(p) is None: continue
        for l, nb in C[base].items():
            if not l.strip() or C[lado][l] >= nb: continue
            pode = C[lado][l] + sum(max(0, C[o][l] - C[ob][l]) for o, ob in lados if o != lado and T[o].get(p) is not None)
            if CR[l] > pode: fal.append(f'{lado} apagou e voltou: {l[:60]!r}')
    return fal
def checar(rev, falar):
    """Devolve {área: [problemas]}; falar=True imprime a união conferida."""
    R = arvore(rev); prob = {}
    caminhos = set(R) | set(T['ofi']) | set(T['note']) | set(T['pista'])
    for p in sorted(caminhos):
        area = 'iphone' if p.startswith('ios/') else 'notebook' if (p.startswith('windows/') or p.startswith('web/teste-aparelhos/')) else 'nuvem' if (p.startswith('supabase/') or p.startswith('api/')) else 'resto'
        esp, u = esperado(p); real = R.get(p)
        if u is None:
            if real != esp: prob.setdefault(area, []).append(f'{p} ({"falta" if real is None else "sobra" if esp is None else "conteúdo"})')
        else:
            if real is None: prob.setdefault(area, []).append(f'{p} (união: arquivo sumiu)'); continue
            fal = uniao_ok(p, real, u)
            if fal: prob.setdefault(area, []).append(f'{p} (união perdeu {len(fal)}: {fal[0]})')
            elif falar: print(f'      união conferida: {p}')
    return prob
print(f'régua: base oficial×pista {B0[:9]}, base notebook×pista {BT[:9]}; arquivos nas 3 pontas: '
      f'{len(set(T["ofi"])|set(T["note"])|set(T["pista"]))}')
# 1) composição
for nome, c in [('oficial', OFI), ('notebook', NOTE), ('pista no ar', PISTA)]:
    r = subprocess.run(['git', '-C', REPO, 'merge-base', '--is-ancestor', c, REF]).returncode
    ok(f'{nome} ({c}) está dentro') if r == 0 else falha(f'{nome} ({c}) FORA da linha')
fora = list(FORA_EXTRA)
for g in GALHOS_FORA:
    fora += git('rev-list', f'{PISTA}..{g}').split()
dentro = [c[:9] for c in fora if subprocess.run(['git', '-C', REPO, 'merge-base', '--is-ancestor', c, REF]).returncode == 0]
ok(f'nada do NÃO ENTRA dentro ({len(fora)} commits conferidos: galhos em curso + {len(FORA_EXTRA)} avulsos)') if not dentro else falha(f'entrou o que não devia: {dentro}')
# 2) cada aparelho × referência — na ÚLTIMA junção da ref (os consertos depois dela têm regra própria, seção 5)
J = git('rev-list', '--merges', '-n', '1', REF).strip()
print(f'      junção conferida: {J[:9]} (última junção da ref)')
P = checar(J, True)
for area, txt in [('iphone', f'iPhone (ios/) = oficial {OFI}'), ('notebook', f'notebook (windows/ + web/teste-aparelhos) = {NOTE} (+ exceção LivePanel.cs)'),
                  ('nuvem', 'nuvem (supabase/ + api/) = o lado que mudou / união'), ('resto', 'cérebro, provas e papéis = o lado que mudou / união')]:
    ok(txt) if not P.get(area) else falha(f'{txt}: {len(P[area])} diferença(s): ' + '; '.join(P[area][:4]))
# 2b) o que a OFICIAL acrescentou no notebook desde a base e a junção não tem: só pode faltar se mora num commit do
#     NÃO ENTRA (FORA_EXTRA) — confere CONTEÚDO, não ancestralidade (revisor M2: RawHex/rumo veio por auto-save 26/10)
def sem_casa(rev, fora_extra):
    R = arvore(rev); perd = {}; sc = {}
    for p in T['ofi']:
        if not (p.startswith('windows/') or p.startswith('web/teste-aparelhos/')) or p in EXCECAO: continue
        if T['ofi'].get(p) == T['b0'].get(p): continue
        rl = set(blob(R.get(p)).splitlines())
        falt = [l for l in linhas_novas('ofi', 'b0', p) if l not in rl]
        if not falt: continue
        casas = [set(git('show', f'{c}:{p}', check=False).splitlines()) for c in fora_extra]
        perd[p] = falt; x = [l for l in falt if not any(l in cs for cs in casas)]
        if x: sc[p] = x
    return perd, sc
PERD, SC = sem_casa(J, FORA_EXTRA)
ok(f'notebook: {sum(map(len, PERD.values()))} linha(s) da oficial fora da linha, todas com casa no NÃO ENTRA ({", ".join(c[:9] for c in FORA_EXTRA)}): '
   + '; '.join(f'{p.split("/")[-1]} {len(v)}' for p, v in PERD.items())) if not SC else falha('notebook: linha da oficial sumiu sem casa: ' + '; '.join(f'{p}: {v[0][:50]!r}' for p, v in SC.items()))
_, SC0 = sem_casa(J, [])
ok(f'CONTROLE NÃO ENTRA por conteúdo: sem os commits de fora, {sum(map(len, SC0.values()))} linha(s) ficam sem casa') if SC0 \
    else falha('CONTROLE NÃO ENTRA por conteúdo: régua cega (nada sem casa mesmo sem os commits de fora)')
# 2c) canal da ponte (revisor M1): a regra sai da própria ponte da ref; toda tela que usa a ponte só documenta
#     ?canal= que caiba nela; nome recusado avisa no console
def canais_fora(rev):
    ponte = git('show', f'{rev}:web/cockpit/cloud-bridge.js')
    m = re.search(r'CANAL_VALIDO\s*=\s*/(.+)/;', ponte)
    rx = re.compile(m.group(1)) if m else None
    usam = [l.split(':', 1)[1] for l in git('grep', '-l', 'cloud-bridge', rev, '--', '.', ':!.claude-exec', ':!tests',
            ':!*backup*', ':!*BACKUP*', ':!*_backups*', ':!*.cs', check=False).splitlines()]
    ruins = []; arqs = set()
    for f in usam:   # curinga documentado (?canal=cockpit-bubi-*) confere com o * trocado por letra (cb-* continua reprovando)
        for nome in set(re.findall(r'[?&]canal=([a-z0-9_*-]+)', git('show', f'{rev}:{f}'))):
            if not rx or not rx.match(nome.replace('*', 'x')): ruins.append(f'{f.split("/")[-1]}: {nome}'); arqs.add(f)
    return rx, usam, ruins, ponte, arqs
import re
rx, usam, ruins, ponte, _ = canais_fora(REF)
ok(f'canal: {len(usam)} arquivo(s) que usam a ponte documentam só ?canal= dentro da regra {rx.pattern if rx else "?"}') if rx and not ruins \
    else falha(f'canal fora da regra da ponte (cai calado no ao vivo): {ruins[:4]}')
ok('canal: nome fora da regra avisa no console (endereço e usarCanal)') if ponte.count('console.warn(`[cloud-bridge]') >= 2 \
    else falha('canal: a ponte recusa nome fora da regra sem avisar')
_, _, ruins0, _, _ = canais_fora(OFI)
ok(f'CONTROLE canal: a oficial pura documenta canal fora da regra ({", ".join(ruins0[:2])})') if ruins0 \
    else falha('CONTROLE canal: régua cega (a oficial pura passou)')
# 3) controles: a régua TEM de reprovar a oficial pura e a pista pura, na área certa
C = checar(OFI, False)
ok(f'CONTROLE: oficial pura reprova no notebook ({len(C.get("notebook", []))}) e na nuvem ({len(C.get("nuvem", []))})') if C.get('notebook') and C.get('nuvem') else falha(f'CONTROLE: oficial pura passou (régua cega): {dict((k, len(v)) for k, v in C.items())}')
UN = [p for p in ('package.json', 'web/cockpit/cloud-bridge.js') if esperado(p)[1]]
ctl = [p for p in UN if uniao_ok(p, T['ofi'][p], esperado(p)[1])]
ok(f'CONTROLE união: o arquivo da oficial pura no lugar da união reprova ({len(ctl)}/{len(UN)})') if UN and len(ctl) == len(UN) \
    else falha(f'CONTROLE união: régua cega ({len(ctl)}/{len(UN)})')
C = checar(PISTA, False)
ok(f'CONTROLE: pista pura reprova no iPhone ({len(C.get("iphone", []))})') if C.get('iphone') else falha(f'CONTROLE: pista pura passou no iPhone (régua cega): {dict((k, len(v)) for k, v in C.items())}')
# 4) cópias de trabalho temporárias (com atalho para o node_modules da pasta oficial; removidas no fim)
import tempfile, os, re, shutil, json as _json
TMP = tempfile.mkdtemp(prefix='provas-1b-'); WT = {}
def copia(nome, rev):
    w = os.path.join(TMP, nome); git('worktree', 'add', '-q', '--detach', w, rev)
    os.symlink(os.path.join(REPO, 'node_modules'), os.path.join(w, 'node_modules')); WT[nome] = w; return w
def roda(w, cmd):
    r = subprocess.run(cmd, cwd=w, shell=True, capture_output=True, text=True); return r.returncode, r.stdout + r.stderr
def itens_smoke(w):
    return _json.load(open(os.path.join(w, 'package.json')))['scripts']['smoke'].split(' && ')
def reprovados(w, itens=None):
    return [c for c in (itens or itens_smoke(w)) if roda(w, c)[0] != 0]
def arq_da_prova(c):
    m = re.search(r'(tests/\S+\.mjs)', c); return m.group(1) if m else None
try:
    wr, wj = copia('ref', REF), copia('juncao', J)
    # 5) consertos depois da junção: só onde a fonte acusou na junção
    mud = [l for l in git('diff', '--name-only', J, REF).splitlines() if l]
    rj = reprovados(wj)
    _, saida_trava = roda(wj, 'node tests/node-smoke-arquitetura-dado.mjs')
    soltas = sorted(set(re.findall(r'^✗ .*? — (web/\S+\.js) — ', saida_trava, re.M)))
    provas_j = sorted({arq_da_prova(c) for c in rj if arq_da_prova(c)})
    m = re.search(r"const SAIDA = '([^']+)'", open(os.path.join(wj, 'tools/gerar-bundle-volta-sozinha.mjs')).read())
    gerado = m.group(1) if m else None
    print(f'      fonte na junção: trava acusou {len(soltas)} arquivo(s) com conta solta; {len(rj)} prova(s) reprovaram; pacote gerado = {gerado}')
    # laudo do revisor: só a parte dos ACHADOS (antes de "POR ITEM" — lá o arquivo aparece como CONFERIDO, não acusado),
    # nome inteiro do arquivo (triagem 05/11 17h: package.json, citado só como conferido, passava)
    achados = open(os.path.join(PASTA, 'revisor-item-1b-20261105.md')).read().split('POR ITEM')[0]
    def no_laudo(f): return re.search(r'(?<![\w.-])' + re.escape(os.path.basename(f)) + r'(?![\w-])', achados) is not None
    # teste do notebook (dotnet, Domain): o arquivo do teste que reprovou na junção é fonte; na ref tem de passar inteiro
    def teste_net(w):
        rc, out = roda(w, f"{os.path.expanduser('~')}/.claude/fila-pesada/na-fila.sh <<'FILA_CMD'\n"
                          "cd windows/cockpit/P1Fast.Cockpit.Domain.Tests && DOTNET_ROLL_FORWARD=Major dotnet test 2>&1\nFILA_CMD")
        m = re.search(r'Com falha:\s+(\d+), Aprovado:\s+(\d+),.*?Total:\s+(\d+)', out) or re.search(r'Failed:\s+(\d+), Passed:\s+(\d+),.*?Total:\s+(\d+)', out)
        arqs = {os.path.relpath(os.path.realpath(a), os.path.realpath(w)) for a in re.findall(r' in (/\S+?Tests\.cs):line \d+', out)}
        return (tuple(map(int, m.groups())) if m else None), arqs
    net_j, testes_j = teste_net(wj); net_r, _ = teste_net(wr)
    print(f'      teste do notebook na junção: {net_j and f"{net_j[0]} falha / {net_j[2]}"}; arquivo(s) acusado(s): {sorted(testes_j)}')
    ok(f'teste do notebook (Domain) na ref: {net_r[1]}/{net_r[2]}') if net_r and net_r[0] == 0 and net_r[2] > 0 \
        else falha(f'teste do notebook (Domain) na ref: {net_r} (falha, total)')
    canal_j = canais_fora(J)[4]
    def fora_de(lista): return [f for f in lista if f not in soltas and f not in provas_j and f != gerado and not no_laudo(f)
                                and f not in testes_j and f not in canal_j]
    fora = fora_de(mud)
    ok(f'consertos depois da junção ({len(mud)} arquivos) só no que a fonte acusou') if mud and not fora else \
        falha(f'conserto fora do que a fonte acusou: {fora}' if fora else 'nenhum conserto depois da junção (esperado: contas soltas + provas + pacote)')
    def problemas_solta(f):
        d = git('diff', '-U0', J, REF, '--', f).splitlines(); r_ = []
        sai = [l[1:] for l in d if l.startswith('-') and not l.startswith('---')]
        entra = [l[1:] for l in d if l.startswith('+') and not l.startswith('+++')]
        if any(not re.search(r'3\.6|110540|111320', l) for l in sai): r_.append(f'{f}: saiu linha que não é conta solta')
        if any(l.strip() and not re.match(r"^import \{[^}]+\} from '(\.\./)+src/domain/(geo|velocidade)\.js';$", l)
               and not re.search(r'\b(M_POR_GRAU_LAT|mPorGrauLng|msParaKmh|kmhParaMs)\b', l) for l in entra): r_.append(f'{f}: entrou linha que não é a casa única')
        if re.search(r'^\s[^/]*(\*|/)\s*3\.6\b|110540|111320', open(os.path.join(wr, f)).read(), re.M): r_.append(f'{f}: conta solta ainda lá')
        return r_
    ruim = [x for f in mud if f in soltas for x in problemas_solta(f)]
    ok(f'contas soltas: {len([f for f in mud if f in soltas])} arquivo(s), só sai a conta e só entra a casa única') if not ruim else falha('; '.join(ruim))
    # controles da regra dos consertos: arquivo que a fonte não acusou TEM de sair como fora; diff de prova (não de
    # conta) julgado como conta solta TEM de reprovar
    alheios = [f for f in git('diff', '--name-only', PISTA, GALHOS_FORA[1]).splitlines() if f and f not in mud]
    ok(f'CONTROLE consertos: {len(alheios)} arquivo(s) de obra alheia ({GALHOS_FORA[1]}) saem todos como fora') if alheios and fora_de(alheios) == alheios \
        else falha(f'CONTROLE consertos: régua cega para arquivo não acusado ({len(fora_de(alheios))}/{len(alheios)})')
    # prova mudada depois da junção não perde asserção (afrouxar passa a reprovar) — revisor M3
    def n_assert(rev, f):
        t_ = git('show', f'{rev}:{f}', check=False); return len(re.findall(r'\bt\(|\bAssert\.', t_))
    provas_mud = [f for f in mud if f.startswith('tests/') or f.endswith('Tests.cs')]
    menos = [f'{f} ({n_assert(J, f)}→{n_assert(REF, f)})' for f in provas_mud if n_assert(REF, f) < n_assert(J, f)]
    ok(f'provas mudadas depois da junção ({len(provas_mud)}) não perderam asserção') if not menos else falha(f'prova perdeu asserção: {menos}')
    prova_mudada = next((f for f in mud if f in provas_j), None)
    ok(f'CONTROLE contas soltas: o diff de {prova_mudada} julgado como conta solta reprova') if prova_mudada and problemas_solta(prova_mudada) \
        else falha('CONTROLE contas soltas: régua cega (diff que não é de conta passou)')
    _, saida_ref = roda(wr, 'node tests/node-smoke-arquitetura-dado.mjs')
    resto = [l for l in saida_ref.splitlines() if l.startswith('✗')]
    ok('trava de arquitetura na ref: 0 reprovação') if not resto else falha(f'trava de arquitetura na ref: {resto[:3]}')
    # pacote gerado: regerado das fontes da ref = byte a byte, e o mesmo resultado do pacote do ar nas 3 gravações
    if gerado in mud:
        antes = open(os.path.join(wr, gerado), 'rb').read()
        rc, out = roda(wr, 'node tools/gerar-bundle-volta-sozinha.mjs')
        depois = open(os.path.join(wr, gerado), 'rb').read()
        ok(f'pacote {gerado} = regerado das fontes da ref, byte a byte') if rc == 0 and antes == depois else falha(f'pacote não bate com as fontes (gerador {rc}): {out.strip()[-150:]}')
        ar = os.path.join(TMP, 'ar.bundle.mjs'); open(ar, 'w').write(git('show', f'{PISTA}:{gerado}'))
        fix = os.path.join(wr, 'web/command-box/fixtures/volta-sozinha-2026-10-31')
        js = (f"import {{ readFileSync, readdirSync }} from 'node:fs'; import {{ gunzipSync }} from 'node:zlib';"
              f"const A=(await import({ar!r})).default, N=(await import({os.path.join(wr, gerado)!r})).default;"
              f"const fs=readdirSync({fix!r}).filter(f=>f.endsWith('.json.gz')).sort(); let ig=0;"
              f"for (const f of fs) {{ const l=JSON.parse(gunzipSync(readFileSync({fix!r}+'/'+f)).toString());"
              f" const a=A.processarGravacao(f,l), n=N.processarGravacao(f,l); if (a.status==='pronta' && JSON.stringify(a)===JSON.stringify(n)) ig++; }}"
              f"console.log(fs.length+' '+ig);")
        r = subprocess.run(['node', '--input-type=module', '-e', js], capture_output=True, text=True)
        n_, ig_ = (r.stdout.split() + ['0', '0'])[:2]
        ok(f'pacote novo × pacote do ar ({PISTA}): {ig_}/{n_} gravações reais de 31/10 com resultado idêntico') if r.returncode == 0 and n_ == '3' and ig_ == '3' \
            else falha(f'pacote novo × do ar: {ig_}/{n_} idênticas {r.stderr.strip()[-200:]}')
        # CONTROLE (revisor B2): 1 número de 1 gravação ×(1+1e-12) TEM de ser acusado pela comparação
        # o número mexido é o do RESULTADO novo: prova que a comparação enxerga diferença de 1e-12 (sem arredondar).
        # (Mexer na ENTRADA não serve de controle: a conta da função arredonda e absorve 1e-12 — triagem 05/11 17h.)
        js_c = js.replace("const a=A.processarGravacao(f,l), n=N.processarGravacao(f,l);",
            "const a=A.processarGravacao(f,l), n=N.processarGravacao(f,l); (function mex(o){for(const k in o){if(typeof o[k]==='number'&&o[k]!==0&&!Number.isInteger(o[k])){o[k]*=1+1e-12;return true}if(o[k]&&typeof o[k]==='object'&&mex(o[k]))return true}return false})(n);")
        assert js_c != js, 'controle do pacote: trecho a mexer sumiu'
        r = subprocess.run(['node', '--input-type=module', '-e', js_c], capture_output=True, text=True)
        n_c, ig_c = (r.stdout.split() + ['0', '0'])[:2]
        ok(f'CONTROLE pacote: 1 número ×(1+1e-12) em cada gravação é acusado ({ig_c}/{n_c} iguais)') if r.returncode == 0 and n_c == '3' and ig_c == '0' \
            else falha(f'CONTROLE pacote: régua cega ({ig_c}/{n_c} iguais com o número mexido) {r.stderr.strip()[-150:]}')
    # 6) smoke prova por prova: reprovou na ref = herdada (reprova em cada ponta que tem a prova) ou FALHA
    rr = reprovados(wr)
    total = len(itens_smoke(wr))
    pontas = {k: copia(k, v) for k, v in dict(oficial=OFI, notebook=NOTE, pista=PISTA).items()}
    nasceu = []; herd = []
    # Herança ITEM POR ITEM (revisor B3; triagem 05/11 17h): o item é o rótulo sem número medido e sem o parêntese de
    # configuração (a prova da oficial exclui sessao_dumps no parêntese, a da pista não — é o mesmo item); e o DETALHE
    # também conta: todo nome que a ref acusa no item já tem de ser acusado no mesmo item em alguma ponta (uma tabela
    # nova faltando dentro de um item que já reprovava NÃO passa como herdada).
    def itens_falhos(out):
        r_ = {}
        for l in out.splitlines():
            m = re.match(r'^\s*(?:✗|FAIL)\s+(.*)$', l)
            if not m: continue
            rot, _, det = m.group(1).partition(' — ')
            rot = re.sub(r'\s+', ' ', re.sub(r'\([^)]*\)', '', re.sub(r'\d+', '#', rot))).strip()
            r_.setdefault(rot, set()).update(re.findall(r'[a-z_][a-z0-9_]{2,}', re.sub(r'\d+', '#', det).lower()))
        return r_
    def novos_itens(ref_out, outs_pontas):
        R, P = itens_falhos(ref_out), {}
        for o in outs_pontas:
            for k, v in itens_falhos(o).items(): P.setdefault(k, set()).update(v)
        return [k if k not in P else f'{k} [nomes novos: {sorted(v - P[k])[:3]}]' for k, v in R.items() if k not in P or v - P[k]]
    ctl_heranca = None
    for c in rr:
        arq = arq_da_prova(c); onde = [k for k, w in pontas.items() if arq and os.path.exists(os.path.join(w, arq))]
        res = {k: roda(pontas[k], c) for k in onde}
        passa = [k for k in onde if res[k][0] == 0]
        out_ref = roda(wr, c)[1]
        novos = novos_itens(out_ref, [res[k][1] for k in onde]) if onde else []
        if passa or not onde or novos:
            nasceu.append(f'{arq} (passa em: {passa if onde else "nenhuma ponta tem a prova"}; item novo: {novos[:2]})')
        else:
            herd.append(f'{arq} (reprova em {", ".join(onde)}, item por item)')
            if ctl_heranca is None:   # CONTROLE: um nome a mais no detalhe de um item herdado TEM de virar item novo
                linhas = out_ref.splitlines(); i = next((j for j, l in enumerate(linhas) if re.match(r'^\s*(?:✗|FAIL)\s+.* — ', l)), None)
                if i is not None:
                    linhas[i] += ', tabela_do_controle'
                    ctl_heranca = (arq, bool(novos_itens('\n'.join(linhas), [res[k][1] for k in onde])))
    ok(f'CONTROLE herança: nome a mais no detalhe de um item herdado ({ctl_heranca[0]}) vira item novo') if ctl_heranca and ctl_heranca[1] \
        else falha(f'CONTROLE herança: régua cega ou sem item herdado para controlar ({ctl_heranca})')
    ok(f'smoke na ref: {total - len(rr)}/{total}; reprovadas = só herdadas: {"; ".join(herd) or "nenhuma"}') if not nasceu \
        else falha(f'smoke na ref: {total - len(rr)}/{total}; reprovação que nasceu na linha: {"; ".join(nasceu)}')
    # 7) controles das provas do iPhone: com o marcador da peça no app, a conferência do iPhone TEM de voltar a valer
    CONTROLADAS = set()
    def controle(nome, mexer, prova, deve_passar=False, linha=None):
        roda(wr, 'git checkout -q -- . && git clean -qfd ios')
        if not deve_passar: CONTROLADAS.add(prova)
        mexer(wr); rc, out = roda(wr, f'node {prova}')
        if linha: rc = 1 if re.search(r'FAIL\s+' + re.escape(linha), out) else 0
        certo = (rc == 0) if deve_passar else (rc != 0)
        ok(f'CONTROLE {nome}: {"passa" if deve_passar else "reprova"}') if certo else falha(f'CONTROLE {nome}: régua cega ({prova} saiu {rc})')
    def toca(rel): return lambda w: open(os.path.join(w, rel), 'w').close()
    def troca_em(rel, de, para):
        def f(w):
            q = os.path.join(w, rel); t_ = open(q).read(); assert de in t_, f'{rel}: trecho do controle sumiu'; open(q, 'w').write(t_.replace(de, para))
        return f
    VIEW = 'ios/p1fast-ios/Sources/Views/PaginaVoltaView.swift'
    controle('tela da volta no app (vazia) → prova da página', toca(VIEW), 'tests/node-smoke-pagina-volta.mjs')
    controle('tela da volta no app (vazia) → trava de arquitetura', toca(VIEW), 'tests/node-smoke-arquitetura-dado.mjs')
    controle('botão para a página sem a tela → prova da página',
             lambda w: open(os.path.join(w, 'ios/p1fast-ios/Sources/Views/HomeView.swift'), 'a').write('\n// PaginaVoltaView\n'), 'tests/node-smoke-pagina-volta.mjs')
    controle('peça gps-fonte-unica no app (vazia) → prova do GPS', toca('ios/p1fast-ios/Resources/Cockpit/gps-fonte-unica.js'), 'tests/node-smoke-gps-fonte-unica.mjs')
    controle('chave do celular volta a ligar o sensor → prova do GPS',
             troca_em('ios/p1fast-core/Sources/P1FastCore/CapturaDoCelular.swift', 'public static let vigente: Plano = soTransmite', 'public static let vigente: Plano = sensorLigado'),
             'tests/node-smoke-gps-fonte-unica.mjs')
    REC = 'ios/p1fast-ios/Sources/Telemetry/LiveTelemetryRecorder.swift'
    controle('start() paralelo sem a chave → prova do GPS', troca_em(REC, '\n    func start() {',
             '\n    func startSemChave() { running = true; if let pub = cockpitGpsPublisher { Task.detached { [pub] in await pub.start() } } }\n    func start() {'),
             'tests/node-smoke-gps-fonte-unica.mjs')
    controle('página do app importa a peça que não existe → prova do GPS',
             lambda w: open(os.path.join(w, 'ios/p1fast-ios/Resources/Cockpit/cockpit-app.html'), 'a').write("\n<script type=module>import { pontosDoGps } from './gps-fonte-unica.js';</script>\n"),
             'tests/node-smoke-gps-fonte-unica.mjs')
    controle('outra tela do app aponta para a página → prova da página',
             lambda w: open(os.path.join(w, 'ios/p1fast-ios/Sources/Views/CockpitPilotoView.swift'), 'a').write('\n// PaginaVoltaView\n'), 'tests/node-smoke-pagina-volta.mjs')
    def recorder_da_pista(w):
        open(os.path.join(w, 'ios/p1fast-ios/Sources/Telemetry/LiveTelemetryRecorder.swift'), 'w').write(git('show', f'{PISTA}:ios/p1fast-ios/Sources/Telemetry/LiveTelemetryRecorder.swift'))
    controle('gravador do iPhone da pista (publicador = nil) → publicador aprovado', recorder_da_pista, 'tests/node-smoke-gps-fonte-unica.mjs',
             deve_passar=True, linha='iPhone: não publica GPS no canal')
    roda(wr, 'git checkout -q -- . && git clean -qfd ios')
    sem_ctl = [f for f in provas_mud if f.endswith('.mjs') and f not in CONTROLADAS]
    ok(f'toda prova .mjs mudada depois da junção tem controle que reprova ({len(provas_mud) - len(sem_ctl)} com controle)') if not sem_ctl \
        else falha(f'prova mudada sem controle: {sem_ctl}')
finally:
    for w in WT.values(): git('worktree', 'remove', '--force', w, check=False)
    shutil.rmtree(TMP, ignore_errors=True)   # sem prune global (revisor B4): só as cópias desta catraca
    restos = [l for l in git('worktree', 'list', '--porcelain').splitlines() if l.startswith('worktree ') and TMP in l]
    ok('cópias temporárias removidas do git (sem mexer nas de outras sessões)') if not restos else falha(f'cópia temporária ficou registrada: {restos}')
print(f'{OKN[0]} ok, {FAN[0]} falha'); sys.exit(1 if FAN[0] else 0)
PY
