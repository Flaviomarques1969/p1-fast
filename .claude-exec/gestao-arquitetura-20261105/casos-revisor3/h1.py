import sys, os
sys.argv = ['x', os.environ.get('P1_REPO', '/Users/imac/Projetos/P1 Fast'), os.environ.get('REF', 'fcdc9e163')]
exec(open(os.path.join(os.path.dirname(__file__), 'catraca-defs.py')).read())
J = '76ad01ea3'; REFX = sys.argv[2]
UN = sorted(p for p in set(T['ofi']) | set(T['note']) | set(T['pista']) if esperado(p)[1])
print('UNIAO:', UN)
# (1) união conferida também na REF (a catraca só confere na junção)
RR = arvore(REFX); RJ = arvore(J)
for p in UN:
    tr = esperado(p)[1]
    if RR.get(p) == RJ.get(p): print('  ref = junção:', p); continue
    SUBST.clear(); f = uniao_ok(p, blob(RR.get(p)), tr)
    print('  REF MUDOU, união na ref:', p, '->', f[:3] or 'ok', '| subst:', len(SUBST))
# (2) tamanho da brecha da linha reescrita: para cada linha nova de cada lado presente na junção, se ela SUMIR da
#     junção, a união ainda passa?
for p in UN:
    if not p.endswith('.md'): continue
    tr = esperado(p)[1]; lds = lados_de(tr, p); txt = blob(RJ[p]); L = txt.splitlines()
    novas = [(lado, l) for lado, base in lds if T[lado].get(p) for l in linhas_novas(lado, base, p) if l in set(L)]
    perdoa = []
    for lado, l in novas:
        if L.count(l) != 1: continue
        t2 = '\n'.join(x for x in L if x != l) + '\n'
        SUBST.clear(); f = uniao_ok(p, t2, tr)
        if not f: perdoa.append((lado, l, SUBST.get((p, l))))
    print(f'\n{p}: {len(novas)} linhas novas presentes; {len(perdoa)} podem SUMIR sem a catraca acusar')
    for lado, l, s in perdoa[:12]:
        print(f'   [{lado}] {l[:90]!r}\n        -> "substituída" por {str(s)[:90]!r}')
