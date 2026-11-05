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
# Uso: provas-item-1b.sh [ref] [--smoke]   (padrão: claude/linha-unica-20261105). Placar "N ok, M falha"; saída 1 se falhar.
REPO="/Users/imac/Projetos/P1 Fast"
python3 - "$REPO" "$@" <<'PY'
import json, subprocess, sys
REPO = sys.argv[1]; args = [a for a in sys.argv[2:] if not a.startswith('--')]
REF = args[0] if args else 'claude/linha-unica-20261105'
SMOKE = '--smoke' in sys.argv
OFI, NOTE, PISTA = '72218c08c', '0d82a2dd8', '20634e1c6'
EXCECAO = {'windows/cockpit/P1Fast.Cockpit.T4000LiveDemo/LivePanel.cs': OFI}   # demo: Invariant da oficial (1ª junção)
FORA_EXTRA = ['69ffaa672', '97550d245']                                         # rastro-sem-bico, quadro UBX bruto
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
    lados = [('ofi', 'b0'), ('note', 'bt'), ('pista', 'bt')] if trio[1] == 'pistaU' else [(trio[0], trio[2]), (trio[1], trio[2])]
    for lado, base in lados:
        if T[lado].get(p) is None: continue
        fal += [f'{lado}: {l[:60]!r}' for l in linhas_novas(lado, base, p) if l not in R]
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
# 2) cada aparelho × referência
P = checar(REF, True)
for area, txt in [('iphone', f'iPhone (ios/) = oficial {OFI}'), ('notebook', f'notebook (windows/ + web/teste-aparelhos) = {NOTE} (+ exceção LivePanel.cs)'),
                  ('nuvem', 'nuvem (supabase/ + api/) = o lado que mudou / união'), ('resto', 'cérebro, provas e papéis = o lado que mudou / união')]:
    ok(txt) if not P.get(area) else falha(f'{txt}: {len(P[area])} diferença(s): ' + '; '.join(P[area][:4]))
# 3) controles: a régua TEM de reprovar a oficial pura e a pista pura, na área certa
C = checar(OFI, False)
ok(f'CONTROLE: oficial pura reprova no notebook ({len(C.get("notebook", []))}) e na nuvem ({len(C.get("nuvem", []))})') if C.get('notebook') and C.get('nuvem') else falha(f'CONTROLE: oficial pura passou (régua cega): {dict((k, len(v)) for k, v in C.items())}')
C = checar(PISTA, False)
ok(f'CONTROLE: pista pura reprova no iPhone ({len(C.get("iphone", []))})') if C.get('iphone') else falha(f'CONTROLE: pista pura passou no iPhone (régua cega): {dict((k, len(v)) for k, v in C.items())}')
# 4) opcional: npm run smoke na linha (cópia de trabalho temporária)
if SMOKE:
    import tempfile, os
    d = tempfile.mkdtemp(); w = os.path.join(d, 'w')
    git('worktree', 'add', '-q', '--detach', w, REF)
    try:
        r = subprocess.run(['npm', 'run', '-s', 'smoke'], cwd=w, capture_output=True, text=True)
        cauda = (r.stdout + r.stderr).strip().splitlines()[-3:]
        ok(f'npm run smoke verde: {" | ".join(cauda)[:200]}') if r.returncode == 0 else falha(f'npm run smoke reprova: {" | ".join(cauda)[:300]}')
    finally:
        git('worktree', 'remove', '--force', w, check=False)
print(f'{OKN[0]} ok, {FAN[0]} falha'); sys.exit(1 if FAN[0] else 0)
PY
