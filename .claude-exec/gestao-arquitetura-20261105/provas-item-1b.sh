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
# Reforços do 2º revisor (05/11 17h37, revisor-item-1b-reconf-20261105.md, REPROVADO pela catraca):
#   A1 iPhone e notebook conferidos também na REF (não só na junção); o laudo como fonte vira LISTA DE CAMINHOS (só o
#      arquivo do título de cada achado) e nunca em ios/, windows/, web/teste-aparelhos/; controle com os arquivos de
#      aparelho que o laudo cita. Ma casa do NÃO ENTRA = linhas que o commit ACRESCENTOU (git show -U0), perda do
#      achado b declarada + controle. Mb canal lido em TODO arquivo (não só nos que citam a ponte), nome com ponto/
#      maiúscula e usarCanal('…') + controle com os 3 casos dele. Mc teste do notebook: Ignorado/Skipped reprova,
#      contagem de asserção sem comentário, asserção anulada (true ||) conta, .cs mudada exige controle (painel demo
#      mexido → o teste reprova). Bb pacote: comparação distingue NaN/null; controles no resultado, na ENTRADA
#      (×(1+1e-6), resolução medida) e NaN. Bc prova que quebra sem item ✗/FAIL só é herdada com a mesma assinatura;
#      número e parêntese do rótulo continuam fora (declarado; mitigado: prova mudada exige controle — com controle).
#      Bd package.json confere VALOR e item do smoke inventado; união: controle de todos os arquivos e de "apagou e voltou".
# Reforços do 3º revisor (05/11 18h26, revisor-item-1b-3-20261105.md, REPROVADO pela catraca: arquivo liberado depois da
#   junção ficava LIVRE — a ponte perdia o painel, a Vista Piloto abria conexão própria e a trava ganhava a dívida no
#   BASELINE, e a catraca dava 54/0). Agora o conserto depois da junção é DESPACHADO POR CLASSE e cada classe tem a sua
#   regra junção→ref, com controle que reprova (nenhuma classe libera o arquivo inteiro):
#   trava (caminho = package.json scripts["smoke:arquitetura"]): os blocos TELAS, REGRAS, BASELINE, CASAS, GEO_*, VEL_*,
#      DELTA_HOME são AVALIADOS (cwd = cópia da ref) — BASELINE, GEO_EXCLUI, GEO_BASELINE e VEL_BASELINE só encolhem;
#      CASAS, REGRAS (mesma conta) e TELAS só crescem (sai só tela cujo arquivo não existe na ref); regex e HOME iguais;
#      o resto do arquivo idêntico token a token; bloco sem palavra, chamada, colchete ou atribuição nova (fecha o truque
#      []['constructor']); import novo só de leitura de arquivo (node:fs).
#   comentário (arquivo que documentava canal fora da regra na junção): mesmo código em cada <script> (lido pelo leitor de
#      JavaScript, comentário fora), mesmo nº de <script>, HTML igual fora de <!-- comentário -->.
#   laudo: nada sai; só entra comentário ou aviso console.warn/error/log (com if de nomes, ${nome} simples) no lugar de
#      uma instrução — o código sem os avisos tem de ser IGUAL ao da junção. Conserto de CÓDIGO pedido por laudo exige
#      regra nova nesta catraca (fail-closed: arquivo do laudo que não é .js/.mjs reprova).
#   união conferida também na REF para todos os arquivos de união (dispensa = a linha da tela que a trava aceitou tirar).
#   conta solta linha por linha: a que entra = a que sai com a conta trocada pela casa única (nome, número ou operador
#      novo reprova). Linha reescrita depois (papel): só em .claude-exec/ e 1:1. Forma montada de canal reprova.
#   Leitor de JavaScript = o acorn que vem dentro do node (node --expose-internals); peça escrita no TMP da rodada.
# Uso: provas-item-1b.sh [ref]   (padrão: claude/linha-unica-20261105). Placar "N ok, M falha"; saída 1 se falhar.
#   Toda rodada é completa (opção com -- é ignorada e avisada).
#   P1_REPO=<clone> provas-item-1b.sh <sha>  roda contra um clone (casos do revisor; provar-catraca-1b-casos-revisor.sh).
REPO="${P1_REPO:-/Users/imac/Projetos/P1 Fast}"
python3 - "$REPO" "$@" <<'PY'
import json, subprocess, sys
REPO = sys.argv[1]; args = [a for a in sys.argv[2:] if not a.startswith('--')]
REAL = '/Users/imac/Projetos/P1 Fast'                       # laudos e node_modules moram sempre na pasta oficial
PASTA = REAL + '/.claude-exec/gestao-arquitetura-20261105'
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
# Perda DECLARADA (2º revisor Ma): a gravação do vídeo na nuvem que a oficial pôs no painel de teste (d1a8aa45d, 11/07)
# fica fora porque web/teste-aparelhos = notebook. Vai ao painel da F5 (achado b). Casa = linhas que ESSE commit acrescentou.
PERDA_DECLARADA = {'d1a8aa45d': 'achado b — gravação do vídeo na nuvem no painel de teste (painel da F5)'}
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
# lado da PISTA já resolvido (notebook×pista com base bt) — triagem 05/11 17h57: em 4 arquivos a pista só mudou ANTES de
# bt (n = t = bt) e comparar pista × bt não exigia nada dela; o lado da pista se compara com b0 (base oficial×pista)
T['pv'] = {p: lado_pista(p)[0] for p in set(T['note']) | set(T['pista']) | set(T['bt']) if lado_pista(p)[0] is not None}
def lados_de(trio, p=None):
    if trio[1] == 'pistaU': return [('ofi', 'b0'), ('pv', 'b0')]
    l = [(trio[0], trio[2]), (trio[1], trio[2])]          # união dentro da pista (notebook e pista mudaram desde bt)
    if p is not None and T['ofi'].get(p) != T['b0'].get(p): l.append(('ofi', 'b0'))   # ... e a oficial também mudou
    return l
import difflib
REV = {'ofi': OFI, 'pv': PISTA, 'pista': PISTA, 'note': NOTE, 'b0': B0, 'bt': BT}
_QUANDO = {}
def quando(p, l, lado, base):
    """Data (epoch) do 1º commit em base..lado que pôs a linha l em p (git log -S): a fonte do "escrita depois"."""
    k = (p, l, lado, base)
    if k not in _QUANDO:
        out = git('log', '--reverse', '--format=%ct', f'-S{l}', f'{REV[base]}..{REV[lado]}', '--', p, check=False).split()
        _QUANDO[k] = int(out[0]) if out else None
    return _QUANDO[k]
SUBST = {}   # (caminho, linha velha) -> linha que a substitui na união
def substituta(p, l, lado, base, lados, R):
    """Papel (.md): a linha que um lado escreveu pode faltar na união SE outro lado reescreveu a mesma linha DEPOIS
    (triagem 05/11 18h: PLANO-MIGRACAO-PRODUCAO.md — pista "🟡 aguardando o notebook compilar" 05/07 × oficial
    "🟢 código no ar" 11/07; pôr a velha criaria seção duplicada e contraditória). Exige semelhança ≥ 0,6, a nova
    presente na união, ausente no lado velho, e data do commit dela > data do commit da velha. Código nunca."""
    if not p.endswith('.md') or len(l.strip()) < 30: return None
    t0 = quando(p, l, lado, base)
    if t0 is None: return None
    meu = set(blob(T[lado].get(p)).splitlines()); cand = []
    for o, ob in lados:
        if o == lado or T[o].get(p) is None: continue
        for c in linhas_novas(o, ob, p):
            if c not in R or c in meu: continue
            r = difflib.SequenceMatcher(None, l, c).ratio()
            if r >= 0.6:
                t1 = quando(p, c, o, ob)
                if t1 and t1 > t0: cand.append((r, c))
    return max(cand)[1] if cand else None
def uniao_ok(p, real_txt, trio):
    """Problemas da união no TEXTO real_txt (vazio = ok)."""
    if p == 'package.json':
        R = json.loads(real_txt)['scripts']; fal = []
        bases = {'ofi': 'b0', 'note': 'bt', 'pista': 'bt'}
        S = {l: json.loads(blob(T[l].get(p)))['scripts'] for l in bases}
        SB = {b: json.loads(blob(T[b].get(p)))['scripts'] for b in set(bases.values())}
        todas = set().union(*map(set, S.values()))
        fal += [f'{l}:{k}' for l in bases for k in S[l] if k not in R]
        fal += [f'chave inventada: {k}' for k in R if k not in todas]
        # VALOR (2º revisor Bd): o da chave na união = o do lado que mudou desde a base; ninguém mudou = o comum
        for k in sorted(todas - {'smoke'}):
            if k not in R: continue
            mud = {S[l][k] for l in bases if k in S[l] and S[l][k] != SB[bases[l]].get(k)}
            ok_ = mud or {S[l][k] for l in bases if k in S[l]}
            if R[k] not in ok_: fal.append(f'valor de {k}: {R[k][:40]!r}')
        rs = R['smoke'].split(' && '); itens = set().union(*[set(S[l]['smoke'].split(' && ')) for l in bases])
        fal += [f'{l}:smoke:{x}' for l in bases for x in S[l]['smoke'].split(' && ') if x not in rs]
        fal += [f'smoke: item inventado {x!r}' for x in rs if x not in itens]
        return fal
    R = set(real_txt.splitlines()); fal = []
    if p in EQUIV and not any('CANAL_VALIDO.test(c)' in l for l in R):
        fal.append('equivalência sem o substituto (CANAL_VALIDO) — a exceção não vale mais')
    lados = lados_de(trio, p)
    for lado, base in lados:
        if T[lado].get(p) is None: continue
        for l in linhas_novas(lado, base, p):
            if l in R or l in EQUIV.get(p, ()): continue
            sub = substituta(p, l, lado, base, lados, R)
            if sub: SUBST[(p, l)] = sub; continue
            fal.append(f'{lado}: {l[:60]!r}')
    # linha que um lado APAGOU não pode voltar (conta repetições: real ≤ lado + Σ acréscimos dos outros) — revisor B3
    C = {k: Counter(blob(T[k].get(p)).splitlines()) for k in {x for par in lados for x in par}}
    CR = Counter(real_txt.splitlines())
    for lado, base in lados:
        if T[lado].get(p) is None: continue
        for l, nb in C[base].items():
            if not l.strip() or C[lado][l] >= nb: continue
            pode = C[lado][l] + sum(max(0, C[o][l] - C[ob][l]) for o, ob in lados if o != lado and T[o].get(p) is not None)
            if CR[l] > pode: fal.append(f'{lado} apagou e voltou: {l[:60]!r}')
    return fal
def area_de(p):
    return 'iphone' if p.startswith('ios/') else 'notebook' if (p.startswith('windows/') or p.startswith('web/teste-aparelhos/')) \
        else 'nuvem' if (p.startswith('supabase/') or p.startswith('api/')) else 'resto'
def checar(rev, falar):
    """Devolve {área: [(caminho, motivo)]}; falar=True imprime a união conferida."""
    R = arvore(rev); prob = {}
    caminhos = set(R) | set(T['ofi']) | set(T['note']) | set(T['pista'])
    for p in sorted(caminhos):
        area = area_de(p)
        esp, u = esperado(p); real = R.get(p)
        if u is None:
            if real != esp: prob.setdefault(area, []).append((p, "falta" if real is None else "sobra" if esp is None else "conteúdo"))
        else:
            if real is None: prob.setdefault(area, []).append((p, 'união: arquivo sumiu')); continue
            fal = uniao_ok(p, blob(real), u)
            if fal: prob.setdefault(area, []).append((p, f'união perdeu {len(fal)}: {fal[0]}'))
            elif falar: print(f'      união conferida: {p}')
    return prob
def txt_prob(lst): return '; '.join(f'{p} ({m})' for p, m in lst[:4])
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
SUBST.clear(); P = checar(J, True); SUBST_J = dict(SUBST)
for (p_, l_), s_ in SUBST_J.items():
    print(f'      linha reescrita DEPOIS pelo outro lado (papel): {p_.split("/")[-1]}: {l_[:45]!r} -> {s_[:45]!r}')
for area, txt in [('iphone', f'iPhone (ios/) = oficial {OFI}'), ('notebook', f'notebook (windows/ + web/teste-aparelhos) = {NOTE} (+ exceção LivePanel.cs)'),
                  ('nuvem', 'nuvem (supabase/ + api/) = o lado que mudou / união'), ('resto', 'cérebro, provas e papéis = o lado que mudou / união')]:
    ok(f'na junção: {txt}') if not P.get(area) else falha(f'na junção: {txt}: {len(P[area])} diferença(s): ' + txt_prob(P[area]))
# 2b) o que a OFICIAL acrescentou no notebook desde a base e a junção não tem: só pode faltar se mora num commit do
#     NÃO ENTRA (FORA_EXTRA) ou numa perda DECLARADA — confere CONTEÚDO, não ancestralidade (revisor M2). A casa é o que
#     o commit ACRESCENTOU (git show -U0), não o arquivo inteiro (2º revisor Ma: 97550d245 nasce da oficial e carregava
#     o painel.html de julho sem tocá-lo).
ACRESC = {}
def acrescentadas(c, p):
    if (c, p) not in ACRESC:
        ACRESC[(c, p)] = {l[1:] for l in git('show', '-U0', '--format=', c, '--', p, check=False).splitlines()
                          if l.startswith('+') and not l.startswith('+++')}
    return ACRESC[(c, p)]
def sem_casa(rev, casas_c):
    R = arvore(rev); perd = {}; sc = {}; cob = Counter()
    for p in T['ofi']:
        if area_de(p) != 'notebook' or p in EXCECAO: continue
        if T['ofi'].get(p) == T['b0'].get(p): continue
        rl = set(blob(R.get(p)).splitlines())
        falt = [l for l in linhas_novas('ofi', 'b0', p) if l not in rl]
        if not falt: continue
        perd[p] = falt; x = []
        for l in falt:
            dono = next((c for c in casas_c if l in acrescentadas(c, p)), None)
            if dono: cob[dono] += 1
            else: x.append(l)
        if x: sc[p] = x
    return perd, sc, cob
CASAS = FORA_EXTRA + list(PERDA_DECLARADA)
PERD, SC, COB = sem_casa(J, CASAS)
ok(f'notebook: {sum(map(len, PERD.values()))} linha(s) da oficial fora da linha, todas acrescentadas por commit do NÃO ENTRA ou perda declarada ('
   + ', '.join(f'{c[:9]} {COB[c]}' + (' = ' + PERDA_DECLARADA[c] if c in PERDA_DECLARADA else '') for c in CASAS) + '): '
   + '; '.join(f'{p.split("/")[-1]} {len(v)}' for p, v in PERD.items())) if not SC else falha('notebook: linha da oficial sumiu sem casa: ' + '; '.join(f'{p}: {v[0][:50]!r}' for p, v in SC.items()))
_, SC0, _ = sem_casa(J, [])
ok(f'CONTROLE NÃO ENTRA por conteúdo: sem os commits de fora, {sum(map(len, SC0.values()))} linha(s) ficam sem casa') if SC0 \
    else falha('CONTROLE NÃO ENTRA por conteúdo: régua cega (nada sem casa mesmo sem os commits de fora)')
_, SC1, _ = sem_casa(J, FORA_EXTRA)   # sem a perda declarada: o que só ela cobre TEM de ficar sem casa (casa ≠ arquivo inteiro)
ok(f'CONTROLE casa = o que o commit acrescentou: sem a perda declarada, {sum(map(len, SC1.values()))} linha(s) ficam sem casa ('
   + '; '.join(f'{p.split("/")[-1]} {len(v)}' for p, v in SC1.items()) + ')') if sum(map(len, SC1.values())) == sum(COB[c] for c in PERDA_DECLARADA) > 0 \
    else falha(f'CONTROLE casa por acréscimo: régua cega ({sum(map(len, SC1.values()))} sem casa sem a perda declarada)')
# 2c) canal da ponte (revisor M1; 2º revisor Mb): a regra sai da própria ponte da ref; QUALQUER arquivo (não só os que
#     citam a ponte — a página que publica carrega main-t3000.js e não cita) só documenta ?canal= / usarCanal('…') que
#     caiba nela; o nome inteiro é lido (ponto, maiúscula); provas (tests/) ficam fora: lá o nome ruim é de propósito
import re
RX_CANAL = re.compile(r'[?&]canal=([A-Za-z0-9_.*-]+)'); RX_USAR = re.compile(r"""usarCanal\(\s*['"`]([^'"`]+)['"`]""")
def nomes_de_canal(txt): return {n for n in {m.rstrip('.') for m in RX_CANAL.findall(txt)} | set(RX_USAR.findall(txt)) if n}
def fora_da_regra(rx, nome): return not rx or not rx.search(nome.replace('*', 'x'))   # curinga cockpit-bubi-* = regra
def canais_fora(rev):
    ponte = git('show', f'{rev}:web/cockpit/cloud-bridge.js')
    m = re.search(r'CANAL_VALIDO\s*=\s*/(.+)/;', ponte)
    rx = re.compile(m.group(1)) if m else None
    lidos = [l.split(':', 1)[1] for l in git('grep', '-l', '-E', r'canal=|usarCanal\(', rev, '--', '.', ':!.claude-exec', ':!tests',
             ':!*backup*', ':!*BACKUP*', ':!*_backups*', check=False).splitlines()]
    ruins = []; arqs = set()
    for f in lidos:
        for nome in sorted(nomes_de_canal(git('show', f'{rev}:{f}'))):
            if fora_da_regra(rx, nome): ruins.append(f'{f.split("/")[-1]}: {nome}'); arqs.add(f)
    return rx, lidos, ruins, ponte, arqs
rx, lidos, ruins, ponte, _ = canais_fora(REF)
ok(f'canal: {len(lidos)} arquivo(s) que documentam canal só usam nome dentro da regra {rx.pattern if rx else "?"}') if rx and not ruins \
    else falha(f'canal fora da regra da ponte (cai no ao vivo): {ruins[:4]}')
ok('canal: nome fora da regra avisa no console (endereço e usarCanal)') if ponte.count('console.warn(`[cloud-bridge]') >= 2 \
    else falha('canal: a ponte recusa nome fora da regra sem avisar')
_, _, ruins0, _, _ = canais_fora(OFI)
ok(f'CONTROLE canal: a oficial pura documenta canal fora da regra ({", ".join(ruins0[:2])})') if ruins0 \
    else falha('CONTROLE canal: régua cega (a oficial pura passou)')
RUINS_REV = ['<!-- teste: ?canal=cockpit-bubi-dev.flavio -->', '// ?canal=Cockpit-Bubi-Dev', "cb.usarCanal('cb-dev-flavio');", 'ex. ?canal=cb-dev-flavio.']
BONS_REV = ['?canal=cockpit-bubi-dev-teste.', '?canal=cockpit-bubi-*', '?tv=1 ou ?canal=…', '?canal=%CANAL%', '?canal=${c}', 'usarCanal(canalUrl)']
cegos = [c for c in RUINS_REV if not any(fora_da_regra(rx, n) for n in nomes_de_canal(c))]
falsos = [c for c in BONS_REV if any(fora_da_regra(rx, n) for n in nomes_de_canal(c))]
ok(f'CONTROLE canal: os {len(RUINS_REV)} casos do revisor (ponto, maiúscula, usarCanal, ponto final) reprovam e {len(BONS_REV)} nomes certos/modelos passam') \
    if not cegos and not falsos else falha(f'CONTROLE canal: cego a {cegos}; acusa à toa {falsos}')
# 3) controles: a régua TEM de reprovar a oficial pura e a pista pura, na área certa
C = checar(OFI, False)
ok(f'CONTROLE: oficial pura reprova no notebook ({len(C.get("notebook", []))}) e na nuvem ({len(C.get("nuvem", []))})') if C.get('notebook') and C.get('nuvem') else falha(f'CONTROLE: oficial pura passou (régua cega): {dict((k, len(v)) for k, v in C.items())}')
# união (2º revisor Bd): TODO arquivo de união, com a versão pura de CADA lado no lugar, TEM de reprovar
UN = sorted(p for p in set(T['ofi']) | set(T['note']) | set(T['pista']) if esperado(p)[1])
# triagem 05/11 18h: lado cuja versão pura JÁ contém tudo o que os outros acrescentaram (CONTINUAR-FASE2-MENSAGENS.md: as
# 4 linhas da pista estão todas na oficial) É a união — não é cegueira; conta-se à parte, pela fonte (linhas literais).
cegos, contem, so_subst, nrep, nlad = [], [], [], 0, 0
for p in UN:
    tr = esperado(p)[1]; lds = lados_de(tr, p)
    for lado, _ in lds:
        if not T[lado].get(p): continue
        nlad += 1; txt = blob(T[lado][p])
        if uniao_ok(p, txt, tr): nrep += 1; continue
        S_ = set(txt.splitlines())
        faltam = [l for o, ob in lds if o != lado and T[o].get(p) for l in linhas_novas(o, ob, p) if l not in S_]
        if p != 'package.json' and not faltam: contem.append(f'{p.split("/")[-1]}:{lado}')
        elif p != 'package.json' and all((p, l) in SUBST for l in faltam): so_subst.append(f'{p.split("/")[-1]}:{lado}')
        else: cegos.append(f'{p}:{lado}')
ok(f'CONTROLE união: {len(UN)} arquivo(s) de união, a versão pura de cada lado reprova ({nrep}/{nlad}); já contêm o outro '
   f'inteiro: {len(contem)} {contem[:3]}; só por linha reescrita depois: {len(so_subst)} {so_subst[:3]}') if UN and nrep and not cegos \
    else falha(f'CONTROLE união: régua cega ({nrep}/{nlad}): {cegos[:4]}')
# controle da linha reescrita depois: (a) sem a linha NOVA na união reprova; (b) a VELHA no lugar da nova reprova (a direção
# vem da data do commit — a velha não substitui a nova)
RJ0 = arvore(J); fa, fb = [], []
for (p_, l_), s_ in SUBST_J.items():
    linhas = blob(RJ0[p_]).splitlines(); tr = esperado(p_)[1]
    if not uniao_ok(p_, '\n'.join(x for x in linhas if x != s_) + '\n', tr): fa.append(p_)
    if not uniao_ok(p_, '\n'.join(l_ if x == s_ else x for x in linhas) + '\n', tr): fb.append(p_)
ok(f'CONTROLE linha reescrita: {len(SUBST_J)} na junção; sem a nova reprova e a velha no lugar da nova reprova') if SUBST_J and not fa and not fb \
    else ok('CONTROLE linha reescrita: nenhuma na junção (regra não usada)') if not SUBST_J \
    else falha(f'CONTROLE linha reescrita cego: sem a nova passou em {fa[:2]}; velha no lugar passou em {fb[:2]}')
RJ = arvore(J); volta = None
for p in UN:
    tr = esperado(p)[1]
    if p == 'package.json' or not RJ.get(p): continue
    real = blob(RJ[p]); CRj = Counter(real.splitlines())
    for lado, base in lados_de(tr, p):
        if not T[lado].get(p): continue
        Cl, Cb = Counter(blob(T[lado][p]).splitlines()), Counter(blob(T[base][p]).splitlines())
        l = next((x for x in Cb if x.strip() and Cl[x] < Cb[x] and CRj[x] < Cb[x]), None)
        if l and volta is None: volta = (p, lado, l, uniao_ok(p, real + '\n' + l + '\n', tr))
ok(f'CONTROLE união: linha que {volta[1]} apagou devolvida em {volta[0].split("/")[-1]} reprova ({volta[2].strip()[:40]!r})') if volta and any('apagou e voltou' in x for x in volta[3]) \
    else falha(f'CONTROLE união "apagou e voltou": régua cega ou sem linha apagada para controlar ({volta and volta[:3]})')
pj = blob(RJ['package.json']); PJ = json.loads(pj); k = sorted(x for x in PJ['scripts'] if x != 'smoke')[0]
PJ['scripts'][k] = 'true'; v1 = uniao_ok('package.json', json.dumps(PJ), esperado('package.json')[1])
PJ = json.loads(pj); PJ['scripts']['smoke'] += ' && true'; v2 = uniao_ok('package.json', json.dumps(PJ), esperado('package.json')[1])
ok(f'CONTROLE package.json: valor de "{k}" trocado por "true" e item "true" no smoke reprovam') if v1 and v2 \
    else falha(f'CONTROLE package.json: régua cega (valor {bool(v1)}, item {bool(v2)})')
C = checar(PISTA, False)
ok(f'CONTROLE: pista pura reprova no iPhone ({len(C.get("iphone", []))})') if C.get('iphone') else falha(f'CONTROLE: pista pura passou no iPhone (régua cega): {dict((k, len(v)) for k, v in C.items())}')
# 4) cópias de trabalho temporárias (com atalho para o node_modules da pasta oficial; removidas no fim)
import tempfile, os, re, shutil, json as _json
TMP = tempfile.mkdtemp(prefix='provas-1b-'); WT = {}
def copia(nome, rev):
    w = os.path.join(TMP, nome); git('worktree', 'add', '-q', '--detach', w, rev)
    os.symlink(os.path.join(REAL, 'node_modules'), os.path.join(w, 'node_modules')); WT[nome] = w; return w   # clone --bare não tem node_modules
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
    # laudo do revisor como fonte (2º revisor A1): LISTA DE CAMINHOS = os arquivos citados no TÍTULO (antes do 1º ":") de
    # cada achado ALTO/MÉDIO (A?/M?) de cada laudo do 1b, resolvidos pelo nome na árvore da ref, e NUNCA em área de
    # aparelho (ios/, windows/, web/teste-aparelhos/ — lá só vale a régua do aparelho). Corpo do laudo = contexto/risco,
    # não conserto pedido (o nome solto no corpo liberava 37 de 2477 arquivos, entre eles a tela congelada do iPhone).
    import glob
    AREA_APARELHO = ('ios/', 'windows/', 'web/teste-aparelhos/')
    LAUDOS = sorted(glob.glob(os.path.join(PASTA, 'revisor-item-1b-*.md')))
    RREF = arvore(REF)
    def resolve(nome): return {p for p in RREF if p == nome or p.endswith('/' + nome.split('/')[-1])}
    titulos = [m.group(2).split(':', 1)[0] for lf in LAUDOS for l in open(lf).read().splitlines()
               for m in [re.match(r'^\**([AM][0-9a-z])\.\s+(.*)', l)] if m]
    LAUDO_CAMINHOS = sorted({p for t_ in titulos for n in re.findall(r'[\w./-]+\.[A-Za-z]\w*', t_) for p in resolve(n)
                             if not p.startswith(AREA_APARELHO) and not p.startswith('.claude-exec/') and 'backup' not in p.lower()})
    print(f'      laudos como fonte: {len(LAUDOS)} laudo(s), {len(titulos)} achado(s) ALTO/MÉDIO → caminho(s): {LAUDO_CAMINHOS}')
    def no_laudo(f): return f in LAUDO_CAMINHOS
    # teste do notebook (dotnet, Domain): o arquivo do teste que reprovou na junção é fonte; na ref tem de passar INTEIRO —
    # sem falha, sem Ignorado/Skipped e sem perder teste (2º revisor Mc: Skip no PAN_04 passava como 719/720)
    def teste_net(w):
        rc, out = roda(w, f"{os.path.expanduser('~')}/.claude/fila-pesada/na-fila.sh <<'FILA_CMD'\n"
                          "cd windows/cockpit/P1Fast.Cockpit.Domain.Tests && DOTNET_ROLL_FORWARD=Major dotnet test 2>&1\nFILA_CMD")
        m = re.search(r'Com falha:\s+(\d+), Aprovado:\s+(\d+), Ignorado:\s+(\d+), Total:\s+(\d+)', out) \
            or re.search(r'Failed:\s+(\d+), Passed:\s+(\d+), Skipped:\s+(\d+), Total:\s+(\d+)', out)
        arqs = {os.path.relpath(os.path.realpath(a), os.path.realpath(w)) for a in re.findall(r' in (/\S+?Tests\.cs):line \d+', out)}
        return (tuple(map(int, m.groups())) if m else None), arqs
    net_j, testes_j = teste_net(wj); net_r, _ = teste_net(wr)
    print(f'      teste do notebook na junção: {net_j and f"{net_j[0]} falha, {net_j[2]} ignorado / {net_j[3]}"}; arquivo(s) acusado(s): {sorted(testes_j)}')
    ok(f'teste do notebook (Domain) na ref: {net_r[1]}/{net_r[3]}, 0 ignorado, total ≥ junção ({net_j[3]})') \
        if net_r and net_j and net_r[0] == 0 and net_r[2] == 0 and net_r[1] == net_r[3] > 0 and net_r[3] >= net_j[3] \
        else falha(f'teste do notebook (Domain) na ref: {net_r} (falha, aprovado, ignorado, total; junção {net_j})')
    # A1: cada aparelho conferido também na REF — iPhone sem nenhuma diferença; notebook só o teste que a fonte acusou
    PR = checar(REF, False)
    ok(f'na ref: iPhone (ios/) = oficial {OFI}, nenhuma diferença') if not PR.get('iphone') \
        else falha(f'na ref: iPhone (ios/) difere da oficial: {txt_prob(PR["iphone"])}')
    nb = [(p, m_) for p, m_ in PR.get('notebook', []) if p not in testes_j]
    ok(f'na ref: notebook = {NOTE} (+ exceção LivePanel.cs) salvo o teste acusado na junção {sorted(testes_j)}') if not nb \
        else falha(f'na ref: notebook difere de {NOTE} fora do teste acusado: {txt_prob(nb)}')
    canal_j = canais_fora(J)[4]
    def aceito(f):
        if f.startswith(AREA_APARELHO): return f in testes_j        # aparelho: só o arquivo de teste que reprovou na junção
        return f in soltas or f in provas_j or f == gerado or no_laudo(f) or f in canal_j
    def fora_de(lista): return [f for f in lista if not aceito(f)]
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
    # CONTROLE A1/Be: todo arquivo de APARELHO citado em qualquer parte dos laudos (corpo incluído), fora o teste acusado
    # na junção, TEM de sair como fora — o laudo nunca libera ios/, windows/, web/teste-aparelhos/
    citados = {n for lf in LAUDOS for n in re.findall(r'[\w./-]+\.(?:swift|cs|js|mjs|html|json|csproj|pbxproj)\b', open(lf).read())}
    aparelho = sorted({p for n in citados for p in resolve(n) if p.startswith(AREA_APARELHO)} - set(testes_j))
    ok(f'CONTROLE laudo × aparelho: {len(aparelho)} arquivo(s) de aparelho citados nos laudos saem todos como fora '
       f'(ex.: {", ".join(p.split("/")[-1] for p in aparelho[:4])})') if aparelho and fora_de(aparelho) == aparelho \
        else falha(f'CONTROLE laudo × aparelho: liberou {[p for p in aparelho if p not in fora_de(aparelho)][:4]} ({len(aparelho)} citados)')
    # prova mudada depois da junção não perde asserção nem ganha asserção ANULADA (revisor M3; 2º revisor Mc/Ba):
    # linha de comentário não conta; `true ||`, `|| true`, `false &&`, `Skip =` contam como anulada e não podem crescer
    def sem_coment(t_): return '\n'.join(l for l in t_.splitlines() if not re.match(r'^\s*(//|/\*|\*)', l))
    def conta_assert(t_): return len(re.findall(r'\bt\(|\bAssert\.', sem_coment(t_)))
    def conta_anul(t_): return len(re.findall(r'\btrue\s*\|\||\|\|\s*true\b|\bfalse\s*&&|&&\s*false\b|\bSkip\s*=', sem_coment(t_)))
    def txt_de(rev, f): return git('show', f'{rev}:{f}', check=False)
    provas_mud = [f for f in mud if f.startswith('tests/') or f.endswith('Tests.cs')]
    menos = [f'{f} ({conta_assert(txt_de(J, f))}→{conta_assert(txt_de(REF, f))})' for f in provas_mud if conta_assert(txt_de(REF, f)) < conta_assert(txt_de(J, f))]
    anul = [f'{f} ({conta_anul(txt_de(J, f))}→{conta_anul(txt_de(REF, f))})' for f in provas_mud if conta_anul(txt_de(REF, f)) > conta_anul(txt_de(J, f))]
    ok(f'provas mudadas depois da junção ({len(provas_mud)}) não perderam asserção nem ganharam asserção anulada') if not menos and not anul \
        else falha(f'prova afrouxada: perdeu asserção {menos}; asserção anulada a mais {anul}')
    if provas_mud:
        t0 = txt_de(REF, provas_mud[0]); t1 = t0 + "\nt('x', true || f());\n// t('y', 1)\n  [Fact(Skip = \"z\")]\n"
        ok('CONTROLE asserção: comentário não conta, `true ||` e `Skip =` contam como anulada') \
            if conta_assert(t1) == conta_assert(t0) + 1 and conta_anul(t1) == conta_anul(t0) + 2 \
            else falha(f'CONTROLE asserção: régua cega (assert {conta_assert(t0)}→{conta_assert(t1)}, anulada {conta_anul(t0)}→{conta_anul(t1)})')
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
        # comparação EXATA (2º revisor Bb): o stringify do JS já escreve cada número pelo menor texto que volta ao mesmo
        # double; o substituto marca NaN, ±Infinity e -0, que o JSON.stringify puro confunde com null/0.
        # "Idêntico" vale ATÉ a resolução da conta (medida pelo 2º revisor: entrada ×(1+1e-9) ainda dá 3/3; B1 declarado).
        js = (f"import {{ readFileSync, readdirSync }} from 'node:fs'; import {{ gunzipSync }} from 'node:zlib';"
              f"const A=(await import({ar!r})).default, N=(await import({os.path.join(wr, gerado)!r})).default;"
              "const S=o=>JSON.stringify(o,(k,v)=>typeof v!=='number'?v:Number.isNaN(v)?'«NaN»':v===Infinity?'«+Inf»':v===-Infinity?'«-Inf»':Object.is(v,-0)?'«-0»':v);"
              "const mexIn=(o,e)=>Array.isArray(o)?o.map(x=>mexIn(x,e)):(o&&typeof o==='object')?Object.fromEntries(Object.entries(o).map(([k,x])=>[k,mexIn(x,e)])):(typeof o==='number'&&!Number.isInteger(o))?o*(1+e):o;"
              "const mexNum=o=>{for(const k in o){if(typeof o[k]==='number'&&o[k]!==0&&!Number.isInteger(o[k])){o[k]*=1+1e-12;return true}if(o[k]&&typeof o[k]==='object'&&mexNum(o[k]))return true}return false};"
              "const mexNull=o=>{for(const k in o){if(o[k]===null){o[k]=NaN;return true}if(o[k]&&typeof o[k]==='object'&&mexNull(o[k]))return true}return false};"
              f"const MODO=process.env.MODO||''; const fs=readdirSync({fix!r}).filter(f=>f.endsWith('.json.gz')).sort(); let ig=0, mx=0;"
              f"for (const f of fs) {{ const txt=gunzipSync(readFileSync({fix!r}+'/'+f)).toString();"
              " const a=A.processarGravacao(f,JSON.parse(txt)); const n=N.processarGravacao(f,MODO==='entrada'?mexIn(JSON.parse(txt),1e-6):JSON.parse(txt));"
              " const m=MODO==='resultado'?mexNum(n):MODO==='null'?mexNull(n):MODO==='entrada'; if(m) mx++;"
              " if (a.status==='pronta' && S(a)===S(n)) ig++; }"
              "console.log(fs.length+' '+ig+' '+mx);")
        def cmp_pacote(modo=''):
            r = subprocess.run(['node', '--input-type=module', '-e', js], capture_output=True, text=True, env={**os.environ, 'MODO': modo})
            n_, ig_, mx_ = (r.stdout.split() + ['0', '0', '0'])[:3]
            return r.returncode, int(n_), int(ig_), int(mx_), r.stderr.strip()[-150:]
        rc_, n_, ig_, _, er_ = cmp_pacote()
        ok(f'pacote novo × pacote do ar ({PISTA}): {ig_}/{n_} gravações reais de 31/10 com resultado idêntico (NaN/±Inf/-0 distintos)') if rc_ == 0 and n_ == 3 and ig_ == 3 \
            else falha(f'pacote novo × do ar: {ig_}/{n_} idênticas {er_}')
        # CONTROLES (revisor B2; 2º revisor Bb): (1) 1 número do RESULTADO ×(1+1e-12) é acusado — a comparação não arredonda;
        # (2) a ENTRADA inteira ×(1+1e-6) muda o resultado em pelo menos 1 gravação — a comparação enxerga a conta;
        # (3) null → NaN no resultado é acusado — o JSON.stringify puro dava igual
        rc_, n_, ig_, mx_, er_ = cmp_pacote('resultado')
        ok(f'CONTROLE pacote (resultado ×(1+1e-12)): acusado em {n_ - ig_}/{n_}') if rc_ == 0 and n_ == 3 and mx_ == 3 and ig_ == 0 \
            else falha(f'CONTROLE pacote (resultado): régua cega ({ig_}/{n_} iguais, {mx_} mexidas) {er_}')
        rc_, n_, ig_, mx_, er_ = cmp_pacote('entrada')
        ok(f'CONTROLE pacote (entrada ×(1+1e-6)): {ig_}/{n_} ainda iguais') if rc_ == 0 and n_ == 3 and ig_ < 3 \
            else falha(f'CONTROLE pacote (entrada): régua cega ({ig_}/{n_} iguais) {er_}')
        rc_, n_, ig_, mx_, er_ = cmp_pacote('null')
        ok(f'CONTROLE pacote (null → NaN): acusado nas {mx_} gravação(ões) mexidas') if rc_ == 0 and n_ == 3 and mx_ > 0 and ig_ == n_ - mx_ \
            else falha(f'CONTROLE pacote (null → NaN): régua cega ({ig_}/{n_} iguais, {mx_} mexidas) {er_}')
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
    # 2º revisor Bc: prova que quebra SEM item ✗/FAIL (exceção, import, saída 1) só é herdada se a ASSINATURA for a mesma
    # em toda ponta: as 3 últimas linhas não vazias, dígitos → #, caminho da cópia → <w>
    def assinatura(out, w):
        trocas = sorted({w, os.path.realpath(w), 'file://' + w, 'file://' + os.path.realpath(w)}, key=len, reverse=True)
        ls = []
        for l in out.splitlines():
            if not l.strip(): continue
            for x in trocas: l = l.replace(x, '<w>')
            ls.append(re.sub(r'\d+', '#', l).strip())
        return ls[-3:]
    def novos_itens(ref_out, outs_pontas, w_ref):
        """outs_pontas = [(saída, pasta)]; devolve o que a ref acusa e nenhuma ponta acusa."""
        R, P = itens_falhos(ref_out), {}
        for o, _ in outs_pontas:
            for k, v in itens_falhos(o).items(): P.setdefault(k, set()).update(v)
        nov = [k if k not in P else f'{k} [nomes novos: {sorted(v - P[k])[:3]}]' for k, v in R.items() if k not in P or v - P[k]]
        if not R:
            a = assinatura(ref_out, w_ref)
            nov += [f'quebra sem item ✗/FAIL com assinatura diferente: {a[-1:]}' for o, w in outs_pontas if assinatura(o, w) != a][:1]
        return nov
    ctl_heranca = None
    for c in rr:
        arq = arq_da_prova(c); onde = [k for k, w in pontas.items() if arq and os.path.exists(os.path.join(w, arq))]
        res = {k: roda(pontas[k], c) for k in onde}
        passa = [k for k in onde if res[k][0] == 0]
        out_ref = roda(wr, c)[1]
        novos = novos_itens(out_ref, [(res[k][1], pontas[k]) for k in onde], wr) if onde else []
        if passa or not onde or novos:
            nasceu.append(f'{arq} (passa em: {passa if onde else "nenhuma ponta tem a prova"}; item novo: {novos[:2]})')
        else:
            herd.append(f'{arq} (reprova em {", ".join(onde)}, item por item)')
            if ctl_heranca is None:   # CONTROLE: um nome a mais no detalhe de um item herdado TEM de virar item novo
                linhas = out_ref.splitlines(); i = next((j for j, l in enumerate(linhas) if re.match(r'^\s*(?:✗|FAIL)\s+.* — ', l)), None)
                if i is not None:
                    linhas[i] += ', tabela_do_controle'
                    ctl_heranca = (arq, bool(novos_itens('\n'.join(linhas), [(res[k][1], pontas[k]) for k in onde], wr)))
    ok(f'CONTROLE herança: nome a mais no detalhe de um item herdado ({ctl_heranca[0]}) vira item novo') if ctl_heranca and ctl_heranca[1] \
        else falha(f'CONTROLE herança: régua cega ou sem item herdado para controlar ({ctl_heranca})')
    # CONTROLE assinatura: mesma quebra com outro número/caminho = herdada; outra quebra = nasceu
    q_ref = f'file://{wr}/tests/x.mjs:12\nTypeError: boom em 31 pontos\n    at {wr}/tests/x.mjs:12:5\n'
    q_mesma = f'file://{pontas["oficial"]}/tests/x.mjs:40\nTypeError: boom em 7 pontos\n    at {pontas["oficial"]}/tests/x.mjs:40:9\n'
    q_outra = f'file://{pontas["oficial"]}/tests/x.mjs:12\nSyntaxError: outra coisa\n    at {pontas["oficial"]}/tests/x.mjs:12:5\n'
    c1, c2 = novos_itens(q_ref, [(q_mesma, pontas['oficial'])], wr), novos_itens(q_ref, [(q_outra, pontas['oficial'])], wr)
    ok('CONTROLE assinatura: quebra sem item ✗/FAIL — a mesma com outro número/caminho é herdada, outra quebra nasce') if not c1 and c2 \
        else falha(f'CONTROLE assinatura: régua errada (mesma → {c1}; outra → {c2})')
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
    controle('religarRapido(): running = !false + publicador fora de start() → prova do GPS (2º revisor Ba)', troca_em(REC, '\n    func start() {',
             '\n    func religarRapido() { self.running = !false; startGps(); if let p = cockpitGpsPublisher { Task.detached { [p] in await p.start() } } }\n    func start() {'),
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
    # CONTROLE .cs (2º revisor Mc): o painel demo com as casas F1 em F0 TEM de derrubar o teste do notebook,
    # no arquivo de teste mudado depois da junção — prova que o teste consertado continua mordendo
    PAINEL = 'windows/cockpit/P1Fast.Cockpit.T4000LiveDemo/LivePanel.cs'
    testes_mud = [f for f in provas_mud if f.endswith('.cs')]
    if testes_mud:
        troca_em(PAINEL, '5:F1}', '5:F0}')(wr)   # TODAS as casas F1 (o exemplo tem óleo E água a 90 — mexer só na água deixava "90.0")
        net_c, arqs_c = teste_net(wr); roda(wr, 'git checkout -q -- .')
        mordeu = [f for f in testes_mud if f in arqs_c]
        CONTROLADAS.update(mordeu)
        ok(f'CONTROLE .cs: painel demo em F0 derruba o teste do notebook ({net_c and net_c[0]} falha em {mordeu})') if net_c and net_c[0] > 0 and mordeu \
            else falha(f'CONTROLE .cs: régua cega (painel mexido, teste {net_c}, arquivos {sorted(arqs_c)})')
    sem_ctl = [f for f in provas_mud if f.endswith(('.mjs', '.cs')) and f not in CONTROLADAS]
    ok(f'toda prova (.mjs/.cs) mudada depois da junção tem controle que reprova ({len(provas_mud) - len(sem_ctl)} com controle)') if not sem_ctl \
        else falha(f'prova mudada sem controle: {sem_ctl}')
    tirada = next((f for f in provas_mud if f in CONTROLADAS), None)   # CONTROLE: sem o controle de uma prova, a regra acusa
    ok(f'CONTROLE "prova sem controle": sem o controle de {tirada.split("/")[-1]}, a regra acusa') \
        if tirada and tirada in [f for f in provas_mud if f.endswith(('.mjs', '.cs')) and f not in CONTROLADAS - {tirada}] \
        else falha('CONTROLE "prova sem controle": régua cega ou nenhuma prova controlada')
finally:
    for w in WT.values(): git('worktree', 'remove', '--force', w, check=False)
    shutil.rmtree(TMP, ignore_errors=True)   # sem prune global (revisor B4): só as cópias desta catraca
    restos = [l for l in git('worktree', 'list', '--porcelain').splitlines() if l.startswith('worktree ') and TMP in l]
    ok('cópias temporárias removidas do git (sem mexer nas de outras sessões)') if not restos else falha(f'cópia temporária ficou registrada: {restos}')
print(f'{OKN[0]} ok, {FAN[0]} falha'); sys.exit(1 if FAN[0] else 0)
PY
