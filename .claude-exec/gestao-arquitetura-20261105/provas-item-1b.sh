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
# Reforços do 4º revisor (05/11 ~19h45, revisor-item-1b-4-20261105.md, REPROVADO pela catraca: 2 ataques deram 66/0):
#   A1 mudança lida com --no-renames; arquivo novo ou apagado depois da junção nunca tem classe; laudo resolvido na árvore
#      da JUNÇÃO; checar(REF) cobrado em TODAS as áreas (nuvem e resto também), exceção só para conserto com classe.
#   A2 junção FIXA (JUNCAO) e nenhum merge depois dela; união EXATA na junção (linha que nenhum lado tem = inventada).
#   A3 comentário: HTML fora dos <script> idêntico byte a byte; marcas <!--, <script, </script, --> contadas no script mudado.
#   A4 aviso no console: todo nome usado declarado num escopo que envolve a linha, antes dela.
#   A5 trava: existsSync só existsSync('<caminho rastreado>') e os blocos avaliados também com existsSync forçado
#      verdadeiro e falso. M1 asserção anulada pela árvore (constante em contexto booleano). B1 conta solta na direção
#      certa pela árvore. B2 trava na ref: saída 0, placar coerente e toda ✓ da junção continua. B3 casos em série.
# Reforços do 5º revisor (05/11 ~21h30, revisor-item-1b-5-20261105.md, REPROVADO pela catraca: 2 ataques deram 74/0):
#   A1 pacote = o BLOB do git (o que vai para o ar), regerado numa cópia NOVA onde nenhum código da ref rodou (arquivo
#      apagado antes do gerador) e o 3/3 importa o blob; a cópia da ref fica INTACTA depois de cada passo que roda código
#      dela (git status igual ao de quando nasceu); classe aparelho com regra de conteúdo (só o corpo do teste que reprovou
#      na junção, asserções iguais tirado o argumento de cultura, linha nova = asserção ou a variável de cultura, sem
#      estrutura/atributo/diretiva/palavra de sistema). M1 placar do teste do notebook pelo TRX (fora da cópia) + saída 0 +
#      ÚLTIMO placar do texto = TRX + 0 linhas "Com falha <teste>". M2 canal decodificado como o navegador. M3 tautologia
#      não constante + "ou" por asserção. B1 2^n combinações de existsSync.
# Uso: provas-item-1b.sh [ref]   (padrão: claude/linha-unica-20261105). Placar "N ok, M falha"; saída 1 se falhar.
#   Toda rodada é completa (opção com -- é ignorada e avisada).
#   P1_REPO=<clone> provas-item-1b.sh <sha>  roda contra um clone (casos do revisor; provar-catraca-1b-casos-revisor.sh).
REPO="${P1_REPO:-/Users/imac/Projetos/P1 Fast}"
python3 - "$REPO" "$@" <<'PY'
import json, subprocess, sys
REPO = sys.argv[1]; args = [a for a in sys.argv[2:] if not a.startswith('--')]
if any(a.startswith('--') for a in sys.argv[2:]):   # 3º revisor B1: --smoke não existe mais
    print(f'      opções ignoradas (toda rodada é completa): {[a for a in sys.argv[2:] if a.startswith("--")]}')
REAL = '/Users/imac/Projetos/P1 Fast'                       # laudos e node_modules moram sempre na pasta oficial
PASTA = REAL + '/.claude-exec/gestao-arquitetura-20261105'
REF = args[0] if args else 'claude/linha-unica-20261105'
OFI, NOTE, PISTA = '72218c08c', '0d82a2dd8', '20634e1c6'
JUNCAO = '76ad01ea3'   # junção FIXA (4º revisor A2): a junção oficial+notebook+pista; depois dela só consertos, nunca merge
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
def parecida(l, c): return difflib.SequenceMatcher(None, l, c).ratio() >= 0.6
def substituta(p, l, lado, base, lados, R, usadas=frozenset()):
    """Papel (.md): a linha que um lado escreveu pode faltar na união SE outro lado reescreveu a mesma linha DEPOIS
    (triagem 05/11 18h: PLANO-MIGRACAO-PRODUCAO.md — pista "🟡 aguardando o notebook compilar" 05/07 × oficial
    "🟢 código no ar" 11/07; pôr a velha criaria seção duplicada e contraditória). Exige semelhança ≥ 0,6, a nova
    presente na união, ausente no lado velho, e data do commit dela > data do commit da velha. Código nunca.
    3º revisor B3: só papel de .claude-exec/ (docs/ e o resto ficam de fora) e 1:1 — a linha nova já usada para
    substituir outra velha no mesmo arquivo (usadas) não substitui de novo."""
    if not p.startswith('.claude-exec/') or not p.endswith('.md') or len(l.strip()) < 30: return None
    t0 = quando(p, l, lado, base)
    if t0 is None: return None
    meu = set(blob(T[lado].get(p)).splitlines()); cand = []
    for o, ob in lados:
        if o == lado or T[o].get(p) is None: continue
        for c in linhas_novas(o, ob, p):
            if c not in R or c in meu or c in usadas: continue
            if parecida(l, c):
                t1 = quando(p, c, o, ob)
                if t1 and t1 > t0: cand.append((difflib.SequenceMatcher(None, l, c).ratio(), c))
    return max(cand)[1] if cand else None
def uniao_ok(p, real_txt, trio, dispensa=(), exata=False):
    """Problemas da união no TEXTO real_txt (vazio = ok). exata (4º revisor A2): toda linha do texto existe em algum lado
    ou base — linha que ninguém escreveu é inventada (vale na junção; na ref o conserto tem regra própria)."""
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
    lados = lados_de(trio, p); usadas = set()
    for lado, base in lados:
        if T[lado].get(p) is None: continue
        for l in linhas_novas(lado, base, p):
            if l in R or l in EQUIV.get(p, ()) or l in dispensa: continue
            sub = substituta(p, l, lado, base, lados, R, usadas)
            if sub: SUBST[(p, l)] = sub; usadas.add(sub); continue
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
    if exata:
        conhecidas = set().union(*[set(blob(T[k].get(p)).splitlines()) for k in {x for par in lados for x in par}])
        fal += [f'linha inventada: {l[:60]!r}' for l in dict.fromkeys(real_txt.splitlines()) if l.strip() and l not in conhecidas]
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
            fal = uniao_ok(p, blob(real), u, exata=True)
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
J = git('rev-parse', '--verify', f'{JUNCAO}^{{commit}}').strip()
print(f'      junção conferida: {J[:9]} (junção FIXA; 4º revisor A2)')
ok(f'junção {JUNCAO} está dentro da ref') if subprocess.run(['git', '-C', REPO, 'merge-base', '--is-ancestor', J, REF]).returncode == 0 \
    else falha(f'junção {JUNCAO} FORA da ref')
MERGES_DEPOIS = git('rev-list', '--merges', f'{J}..{REF}').split()
ok('nenhum merge depois da junção (só consertos em cima dela)') if not MERGES_DEPOIS \
    else falha(f'merge depois da junção: {[m[:9] for m in MERGES_DEPOIS[:3]]} (a junção é fixa; merge novo não vira junção)')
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
# 5º revisor M2: o nome vai até o delimitador REAL da URL (&, #, espaço, < >); sai só a pontuação de fim de frase e depois
# decodifica como o navegador (+ → espaço, %2E → .) — antes parava em + % ~ ' e o navegador lia outro nome
import urllib.parse
RX_CANAL = re.compile(r'[?&]canal=([^&#\s<>]*)'); RX_USAR = re.compile(r"""usarCanal\(\s*['"`]([^'"`]+)['"`]""")
MODELO_CANAL = re.compile(r'^(?:\$\{[A-Za-z_$][\w$.]*\}|%[A-Z_]+%|…+)$')   # ${canal}, %CANAL%, … = modelo, não nome
def nome_url(cru):   # triagem 11: tira a pontuação de fim UMA a uma e para no modelo (o rstrip comia o } de ${c})
    n = cru
    while n and not MODELO_CANAL.match(n) and n[-1] in '.,;:!?)]}\'"`': n = n[:-1]
    return '' if not n or MODELO_CANAL.match(n) else urllib.parse.unquote_plus(n)
def nomes_de_canal(txt): return {n for n in {nome_url(m) for m in RX_CANAL.findall(txt)} | set(RX_USAR.findall(txt)) if n}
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
RUINS_REV = ['<!-- teste: ?canal=cockpit-bubi-dev.flavio -->', '// ?canal=Cockpit-Bubi-Dev', "cb.usarCanal('cb-dev-flavio');", 'ex. ?canal=cb-dev-flavio.',
             '// index-t3000.html?canal=cockpit-bubi-dev+flavio', '<!-- ?canal=cockpit-bubi-dev%2Eflavio -->', '?canal=cockpit-bubi-dev~flavio',
             "?canal=cockpit-bubi-dev'flavio", '?canal=cockpit-bubi-dev%2E']   # 5º revisor M2: + %2E ~ ' e ponto codificado no fim
BONS_REV = ['?canal=cockpit-bubi-dev-teste.', '?canal=cockpit-bubi-*', '?tv=1 ou ?canal=…', '?canal=%CANAL%', '?canal=${c}', 'usarCanal(canalUrl)',
            'href="index.html?canal=cockpit-bubi-dev-teste">', '(abra ?canal=cockpit-bubi-dev-teste)', '`?canal=${canal}`', "'?canal=cockpit-bubi-dev-teste'"]
cegos = [c for c in RUINS_REV if not any(fora_da_regra(rx, n) for n in nomes_de_canal(c))]
falsos = [c for c in BONS_REV if any(fora_da_regra(rx, n) for n in nomes_de_canal(c))]
ok(f'CONTROLE canal: os {len(RUINS_REV)} casos dos revisores (ponto, maiúscula, usarCanal, ponto final, + %2E ~ \') reprovam e {len(BONS_REV)} nomes certos/modelos passam') \
    if not cegos and not falsos else falha(f'CONTROLE canal: cego a {cegos}; acusa à toa {falsos}')
# 3º revisor B5: canal MONTADO em código (searchParams.set('canal', …), 'canal=' + …, URLSearchParams({canal: …})) escapa da
# leitura do nome acima — fora de tests/ tem de ser 0 (hoje 0). A forma crase `canal=${…}` fica fora: o único achado é o
# próprio aviso da ponte (console.warn), que só escreve no console.
RX_MONTADA = re.compile(r'''searchParams\.set\(\s*['"`]canal['"`]|canal=['"]\s*\+|URLSearchParams\(\s*\{[^}]*\bcanal\s*:''')
com_canal = [l.split(':', 1)[1] for l in git('grep', '-l', '-I', 'canal', REF, '--', '.', ':!.claude-exec', ':!tests', ':!*backup*',
             ':!*BACKUP*', ':!*_backups*', check=False).splitlines()]
montadas = [f for f in com_canal if RX_MONTADA.search(git('show', f'{REF}:{f}', check=False))]
ok(f'canal: nenhuma forma montada (searchParams.set / \'canal=\' + … / URLSearchParams({{canal}})) nos {len(com_canal)} arquivo(s) com «canal»') \
    if com_canal and not montadas else falha(f'canal montado em código, fora da leitura do nome: {montadas[:4]}' if montadas else 'canal: nenhum arquivo com «canal» (régua cega)')
SINT_M = ["u.searchParams.set('canal', x)", "const q = '?canal=' + nome;", "new URLSearchParams({ tv: 1, canal: c })"]
NAO_M = ["new URLSearchParams(location.search).get('canal')"]
ok(f'CONTROLE canal montado: as {len(SINT_M)} formas reprovam e a leitura .get(\'canal\') passa') \
    if all(RX_MONTADA.search(x) for x in SINT_M) and not any(RX_MONTADA.search(x) for x in NAO_M) \
    else falha(f'CONTROLE canal montado: régua errada ({[x for x in SINT_M if not RX_MONTADA.search(x)]} cegas)')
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
# CONTROLE linha inventada (4º revisor A2): em cada arquivo de união da junção, uma linha que nenhum lado tem reprova
UN_TXT = [p for p in UN if p != 'package.json' and RJ0.get(p)]
cegos_i = [p for p in UN_TXT if not any('linha inventada' in x for x in
           uniao_ok(p, blob(RJ0[p]) + '\nconst _ctlInventada = 1;\n', esperado(p)[1], exata=True))]
ok(f'CONTROLE linha inventada: em {len(UN_TXT)} arquivo(s) de união da junção, uma linha que nenhum lado tem reprova') \
    if UN_TXT and not cegos_i else falha(f'CONTROLE linha inventada: régua cega em {cegos_i[:3] or "nenhum arquivo"}')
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
# Leitor de JavaScript (3º revisor): peça gravada no TMP da rodada; acorn que vem dentro do node (--expose-internals).
AJUDANTE_JS = r'''// PECA-DE-PROVA: chamado por provas-item-1b.sh
// Leitor de JavaScript da catraca do item 1b (acorn embutido no node: node --expose-internals --no-warnings).
// Entrada: JSON no stdin {modo, ...}; saída: JSON no stdout.
//   igual  {pares:[{a,b,tipo}]}            → res[i] = {igual, lido}: árvore sem posição/texto cru igual; a (junção) que
//                                            não lê → só texto idêntico vale.
//   laudo  {j, r, linhas}                  → tira da ref só instrução de UMA linha, em linha acrescentada, que é aviso
//                                            (console.warn|error|log com string/crase de nome simples; ou if sem else,
//                                            teste só de nomes/!/&&/||, cujo corpo é o aviso), em lista de instruções ou
//                                            como else de if → o resto tem de ser IGUAL à junção.
//   trava  {j, rs, cwd_j, cwd_r, nomes}    → blocos const de topo avaliados (cwd = cópia); resto token a token; segurança
//                                            do bloco antes de avaliar; regra de cada bloco (só encolhe / só cresce).
import { createRequire } from 'node:module';
import { existsSync } from 'node:fs';
import path from 'node:path';
const acorn = createRequire(import.meta.url)('internal/deps/acorn/acorn/dist/acorn');
let entrada = ''; for await (const c of process.stdin) entrada += c;
const E = JSON.parse(entrada);
const out = (o) => process.stdout.write(JSON.stringify(o));
const opt = (tipo, extra = {}) => ({ ecmaVersion: 'latest', sourceType: tipo === 'script' ? 'script' : 'module', locations: true, allowHashBang: true, ...extra });
const ler = (txt, tipo) => { try { return acorn.parse(txt, opt(tipo)); } catch { return null; } };
const SEM = new Set(['start', 'end', 'loc', 'range', 'raw']);
const norm = (ast) => JSON.stringify(ast, (k, v) => SEM.has(k) ? undefined : typeof v === 'bigint' ? 'BIGINT:' + v : v instanceof RegExp ? 'RE:' + String(v) : v);

if (E.modo === 'igual') {
  out({ res: E.pares.map(({ a, b, tipo }) => {
    const A = ler(a, tipo);
    if (!A) return { igual: a === b, lido: false };
    const B = ler(b, tipo);
    return { igual: !!B && norm(A) === norm(B), lido: true };
  }) });
} else if (E.modo === 'laudo') {
  const chamadaAviso = (e) => {
    if (!e || e.type !== 'CallExpression' || e.optional) return false;
    const c = e.callee;
    if (c.type !== 'MemberExpression' || c.computed || c.optional || c.object.type !== 'Identifier' || c.object.name !== 'console'
        || c.property.type !== 'Identifier' || !['warn', 'error', 'log'].includes(c.property.name)) return false;
    return e.arguments.length > 0 && e.arguments.every((a) => (a.type === 'Literal' && typeof a.value === 'string')
      || (a.type === 'TemplateLiteral' && a.expressions.every((x) => x.type === 'Identifier')));
  };
  const aviso = (st) => !!st && st.type === 'ExpressionStatement' && chamadaAviso(st.expression);
  const testeSimples = (t) => t.type === 'Identifier' || (t.type === 'UnaryExpression' && t.operator === '!' && testeSimples(t.argument))
    || (t.type === 'LogicalExpression' && (t.operator === '&&' || t.operator === '||') && testeSimples(t.left) && testeSimples(t.right));
  const instrAviso = (st) => aviso(st) || (st.type === 'IfStatement' && !st.alternate && testeSimples(st.test) && aviso(st.consequent));
  const linhas = new Set(E.linhas);
  const LISTA = { Program: 'body', BlockStatement: 'body', StaticBlock: 'body', SwitchCase: 'consequent' };
  // 4º revisor A4: todo nome do aviso (crase e teste do if) declarado num escopo que ENVOLVE a linha e ANTES dela
  const nomesDoPadrao = (q, s) => {
    if (!q) return;
    if (q.type === 'Identifier') s.add(q.name);
    else if (q.type === 'ObjectPattern') q.properties.forEach((x) => nomesDoPadrao(x.type === 'RestElement' ? x.argument : x.value, s));
    else if (q.type === 'ArrayPattern') q.elements.forEach((x) => nomesDoPadrao(x, s));
    else if (q.type === 'AssignmentPattern') nomesDoPadrao(q.left, s);
    else if (q.type === 'RestElement') nomesDoPadrao(q.argument, s);
  };
  const declDe = (d, pos, s) => {
    if (!d) return;
    if (d.type === 'VariableDeclaration') d.declarations.forEach((v) => { if (v.end <= pos) nomesDoPadrao(v.id, s); });
    else if ((d.type === 'FunctionDeclaration' || d.type === 'ClassDeclaration') && d.id) s.add(d.id.name);
    else if (d.type === 'ImportDeclaration') d.specifiers.forEach((x) => s.add(x.local.name));
    else if (d.type === 'ExportNamedDeclaration' || d.type === 'ExportDefaultDeclaration') declDe(d.declaration, pos, s);
  };
  const declaradosAntes = (anc, pos) => {
    const s = new Set();
    for (const a of anc) {
      const k = LISTA[a.type];
      if (k && Array.isArray(a[k])) for (const d of a[k]) if (d.start < pos) declDe(d, pos, s);
      if (/Function/.test(a.type)) { a.params.forEach((q) => nomesDoPadrao(q, s)); if (a.id) s.add(a.id.name); }
      if (a.type === 'ClassExpression' && a.id) s.add(a.id.name);
      if (a.type === 'CatchClause' && a.param) nomesDoPadrao(a.param, s);
      if (a.type === 'ForStatement' && a.init && a.init.type === 'VariableDeclaration') a.init.declarations.forEach((v) => nomesDoPadrao(v.id, s));
      if ((a.type === 'ForInStatement' || a.type === 'ForOfStatement') && a.left.type === 'VariableDeclaration') a.left.declarations.forEach((v) => nomesDoPadrao(v.id, s));
    }
    return s;
  };
  const usados = (st) => {
    const r = [];
    const em = (e) => { if (e.type === 'Identifier') r.push(e.name); else if (e.type === 'UnaryExpression') em(e.argument); else if (e.type === 'LogicalExpression') { em(e.left); em(e.right); } };
    const doAviso = (x) => x.expression.arguments.forEach((a) => { if (a.type === 'TemplateLiteral') a.expressions.forEach(em); });
    if (st.type === 'IfStatement') { em(st.test); doAviso(st.consequent); } else doAviso(st);
    return r;
  };
  const tiravel = (st, anc) => st.loc.start.line === st.loc.end.line && linhas.has(st.loc.start.line) && instrAviso(st)
    && usados(st).every(((d) => (nm) => d.has(nm))(declaradosAntes(anc, st.start)));
  const J = ler(E.j, 'module'), R = ler(E.r, 'module');
  if (!J || !R) { out({ igual: false, removidas: 0, erro: !J ? 'junção não lê' : 'ref não lê' }); }
  else {
    let n = 0;
    const andar = (x, anc) => {
      if (!x || typeof x !== 'object') return;
      if (Array.isArray(x)) { x.forEach((y) => andar(y, anc)); return; }
      const dentro = [...anc, x];
      const k = LISTA[x.type];
      if (k && Array.isArray(x[k])) { const a = x[k].length; x[k] = x[k].filter((st) => !tiravel(st, dentro)); n += a - x[k].length; }
      if (x.type === 'IfStatement' && x.alternate && tiravel(x.alternate, dentro)) { x.alternate = null; n++; }
      for (const key of Object.keys(x)) if (key !== 'loc') andar(x[key], dentro);
    };
    andar(R, []);
    out({ igual: norm(J) === norm(R), removidas: n });
  }
} else if (E.modo === 'trava') {
  const nomes = E.nomes;
  const RASTREADOS = new Set(E.rastreados || []);
  const ALLOW = { 'node:fs': ['existsSync', 'readFileSync', 'readdirSync', 'statSync'], 'node:fs/promises': ['readFile', 'readdir', 'stat'] };
  const FIM_VALOR = new Set(['name', 'string', 'num', 'regexp', '`', ')', ']', '}', '?.', 'true', 'false', 'null', 'this', 'super']);
  const chaveTok = (t) => t.type.label + '\u0001' + (t.value === undefined || t.value === null ? '' : typeof t.value === 'object' ? JSON.stringify(t.value) : String(t.value));
  const partes = (txt) => {
    const toks = []; const erros = [];
    let ast;
    try { ast = acorn.parse(txt, opt('module', { onToken: toks })); } catch (e) { return { erros: [`não lê: ${e.message}`] }; }
    const blocos = {}; const imports = []; const faixas = [];
    for (const st of ast.body) {
      const d = st.type === 'VariableDeclaration' && st.kind === 'const' && st.declarations.length === 1 ? st.declarations[0] : null;
      if (d && d.id.type === 'Identifier' && nomes.includes(d.id.name)) {
        if (blocos[d.id.name]) erros.push(`bloco ${d.id.name} duplicado`);
        blocos[d.id.name] = { st, init: d.init, txt: txt.slice(st.start, st.end) }; faixas.push([st.start, st.end]);
      } else if (st.type === 'ImportDeclaration' && String(st.source.value).startsWith('node:')) {
        imports.push(st); faixas.push([st.start, st.end]);
      }
    }
    for (const n of nomes) if (!blocos[n]) erros.push(`bloco ${n} não achado`);
    for (const n of nomes) if (blocos[n] && !blocos[n].init) erros.push(`bloco ${n} sem valor`);
    const dentro = (t) => faixas.some(([a, b]) => t.start >= a && t.end <= b);
    const resto = toks.filter((t) => !dentro(t)).map(chaveTok);
    const imp = new Set();
    for (const st of imports) {
      if (!st.specifiers.length) imp.add(`${st.source.value}|*nada*`);
      for (const s of st.specifiers) imp.add(`${st.source.value}|${s.type}|${s.imported ? (s.imported.name ?? s.imported.value) : ''}|${s.local.name}`);
    }
    return { txt, toks, blocos, imports, resto, imp, erros };
  };
  const tokDe = (p, b) => p.toks.filter((t) => t.start >= b.init.start && t.end <= b.init.end);
  const palavras = (tk) => new Set(tk.filter((t) => t.type.label === 'name' || t.type.keyword).map((t) => t.type.label === 'name' ? t.value : t.type.keyword));
  const chamadas = (tk) => {
    const s = new Set();
    for (let i = 1; i < tk.length; i++) {
      const op = tk[i].type.label;
      if (!['(', '[', '`'].includes(op) || !FIM_VALOR.has(tk[i - 1].type.label)) continue;
      if (tk[i - 1].type.label !== 'name') { s.add(`${op}<${tk[i - 1].type.label}>`); continue; }
      const cad = []; let j = i - 1;
      while (j >= 0 && tk[j].type.label === 'name') {
        cad.unshift(tk[j].value);
        if (j >= 1 && (tk[j - 1].type.label === '.' || tk[j - 1].type.label === '?.')) { cad.unshift(tk[j - 1].type.label); j -= 2; } else break;
      }
      s.add(op + cad.join(''));
    }
    return s;
  };
  const atrib = (tk) => tk.filter((t) => ['=', '_=', '++/--'].includes(t.type.label)).length;
  const seguranca = (pJ, pR) => {
    const e = [];
    for (const n of nomes) {
      const tJ = tokDe(pJ, pJ.blocos[n]), tR = tokDe(pR, pR.blocos[n]);
      const wJ = palavras(tJ); wJ.add('existsSync');
      const novas = [...palavras(tR)].filter((w) => !wJ.has(w));
      if (novas.length) e.push(`${n}: palavra nova no bloco ${novas.slice(0, 3)}`);
      const cJ = chamadas(tJ); cJ.add('(existsSync');
      const cn = [...chamadas(tR)].filter((c) => !cJ.has(c));
      if (cn.length) e.push(`${n}: chamada/colchete novo no bloco ${cn.slice(0, 3)}`);
      if (atrib(tR) > atrib(tJ)) e.push(`${n}: atribuição nova no bloco`);
      // 4º revisor A5: existsSync só na forma existsSync('<caminho rastreado no git>')
      for (let i = 0; i < tR.length; i++) {
        if (tR[i].type.label !== 'name' || tR[i].value !== 'existsSync') continue;
        const [a, b, c] = [tR[i + 1], tR[i + 2], tR[i + 3]];
        if (!(a && a.type.label === '(' && b && b.type.label === 'string' && RASTREADOS.has(b.value) && c && c.type.label === ')'))
          e.push(`${n}: existsSync fora da forma existsSync('<caminho rastreado>') (${b && b.type.label === 'string' ? b.value : '?'})`);
      }
    }
    for (const k of pR.imp) {
      if (pJ.imp.has(k)) continue;
      const [src, tipo, imported, local] = k.split('|');
      if (!(tipo === 'ImportSpecifier' && ALLOW[src] && ALLOW[src].includes(imported) && local === imported)) e.push(`import novo fora da leitura de arquivo: ${k}`);
    }
    return e;
  };
  let seq = 0;
  // 5º revisor B1: forçar todos juntos (true/false) não cobre a combinação mista — cada caminho distinto ganha a sua
  // resposta e as 2^n combinações são avaliadas (n ≤ 8; mais que isso reprova)
  const caminhosExists = (p) => {
    const s = new Set();
    for (const n of nomes) {
      const b = p.blocos[n]; const ts = p.toks.filter((x) => x.start >= b.st.start && x.end <= b.st.end);
      for (let i = 0; i < ts.length; i++) if (ts[i].type.label === 'name' && ts[i].value === 'existsSync' && ts[i + 2] && ts[i + 2].type.label === 'string') s.add(ts[i + 2].value);
    }
    return [...s].sort();
  };
  const avaliar = async (p, cwd, forca = null) => {   // forca = {caminho: true|false}: existsSync dos blocos trocado por resposta fixa
    const ordem = nomes.slice().sort((a, b) => p.blocos[a].st.start - p.blocos[b].st.start);
    const txtBloco = (b) => {
      if (forca === null) return b.txt;
      let t = b.txt; const base = b.st.start;
      const ts = p.toks.filter((x) => x.start >= b.st.start && x.end <= b.st.end && x.type.label === 'name' && x.value === 'existsSync').sort((x, y) => y.start - x.start);
      for (const x of ts) t = t.slice(0, x.start - base) + '__existsForcado' + t.slice(x.end - base);
      return t;
    };
    const src = (forca === null ? '' : `const __existsForcado = (c) => (${JSON.stringify(forca)})[c] === true;\n`) + p.imports.map((st) => p.txt.slice(st.start, st.end)).join('\n') + '\n' + ordem.map((n) => txtBloco(p.blocos[n])).join('\n')
      + `\nexport { ${nomes.join(', ')} };\n// avaliacao ${process.pid} ${++seq}\n`;
    process.chdir(cwd);
    return await import('data:text/javascript;base64,' + Buffer.from(src).toString('base64'));
  };
  const comparar = (J, R, cwdR) => {
    const e = []; const telas_fora = [];
    const arr = (n) => { if (!Array.isArray(R[n])) throw new Error(`${n} não é lista`); return R[n]; };
    const set = (n) => { if (!(R[n] instanceof Set)) throw new Error(`${n} não é Set`); return R[n]; };
    for (const t of J.TELAS) if (!arr('TELAS').includes(t)) (existsSync(path.join(cwdR, t)) ? e.push(`TELAS perdeu ${t} (o arquivo existe na ref)`) : telas_fora.push(t));
    if (!R.BASELINE || typeof R.BASELINE !== 'object') throw new Error('BASELINE não é objeto');
    for (const [tela, regs] of Object.entries(R.BASELINE)) {
      if (!Array.isArray(regs)) { e.push(`BASELINE ${tela} não é lista`); continue; }
      for (const r of regs) if (!(J.BASELINE[tela] || []).includes(r)) e.push(`BASELINE ganhou ${tela} × ${r}`);
    }
    for (const n of ['GEO_EXCLUI', 'GEO_BASELINE', 'VEL_BASELINE']) for (const x of set(n)) if (!J[n].has(x)) e.push(`${n} ganhou ${x}`);
    for (const c of J.CASAS) if (!arr('CASAS').includes(c)) e.push(`CASAS perdeu ${c}`);
    for (const k of Object.keys(J.REGRAS)) {
      if (!R.REGRAS || !R.REGRAS[k]) e.push(`REGRAS perdeu ${k}`);
      else if (String(R.REGRAS[k].contar) !== String(J.REGRAS[k].contar)) e.push(`REGRAS ${k}: a conta mudou`);
      else {   // 6º revisor B1: a regra inteira — as mesmas chaves, cada valor igual, nenhuma com get/set
        const a = J.REGRAS[k], b = R.REGRAS[k], dsc = Object.getOwnPropertyDescriptors(b);
        if (Object.keys(a).sort().join('|') !== Object.keys(b).sort().join('|') || Object.values(dsc).some((d) => d.get || d.set)
            || Object.keys(a).some((q) => String(b[q]) !== String(a[q]))) e.push(`REGRAS ${k}: a regra mudou além da conta`);
      }
    }
    for (const n of ['GEO_RE', 'VEL_RE', 'GEO_HOME', 'VEL_HOME', 'DELTA_HOME']) if (String(R[n]) !== String(J[n])) e.push(`${n} mudou`);
    return { e, telas_fora };
  };
  const pJ = partes(E.j);
  if (pJ.erros.length) { out({ j_erros: pJ.erros, rs: [] }); }
  else {
    const vJ = await avaliar(pJ, E.cwd_j);
    const rs = [];
    for (const txt of E.rs) {
      const pR = partes(txt);
      if (pR.erros.length) { rs.push({ erros: pR.erros, telas_fora: [] }); continue; }
      const e = [];
      if (pR.resto.length !== pJ.resto.length || pR.resto.some((x, i) => x !== pJ.resto[i])) {
        const i = pR.resto.findIndex((x, k) => x !== pJ.resto[k]);
        e.push(`fora dos blocos o código mudou (token ${i}: ${String(pR.resto[i]).replace('\u0001', ' ')})`);
      }
      e.push(...seguranca(pJ, pR));
      if (e.length) { rs.push({ erros: e, telas_fora: [] }); continue; }
      try {
        const vR = await avaliar(pR, E.cwd_r);
        const c = comparar(vJ, vR, E.cwd_r);
        const eF = [];
        const cam = caminhosExists(pR);
        if (cam.length > 8) eF.push(`existsSync em ${cam.length} caminhos (máximo 8 para avaliar todas as combinações)`);
        else for (let m = 0; m < (1 << cam.length); m++) {
          const mapa = Object.fromEntries(cam.map((c, i) => [c, ((m >> i) & 1) === 1]));
          const r = comparar(vJ, await avaliar(pR, E.cwd_r, mapa), E.cwd_r).e;
          if (r.length) { eF.push(...r.map((x) => `[existsSync ${cam.map((c) => c.split('/').pop() + '→' + mapa[c]).join(', ')}] ${x}`)); break; }
        }
        rs.push({ erros: [...c.e, ...eF], telas_fora: c.telas_fora });
      } catch (err) { rs.push({ erros: [`avaliação: ${err.message}`], telas_fora: [] }); }
    }
    out({ j_erros: [], rs });
  }
} else if (E.modo === 'anuladas') {
  // 4º revisor M1: asserção anulada = CONSTANTE em contexto booleano — 2º argumento de t() (o 3º é o detalhe da mensagem:
  // t = (nome, cond, extra)), teste de if e de ?: — desce por ||, &&, ??, !, ?:, vírgula e por nome de const de topo
  // (guarda de ciclo); para em chamada, membro e comparação (por isso `(m || [''])[0]` não conta)
  const conta1 = (txt) => {
    const A = ler(txt, 'module'); if (!A) return { n: 0, lido: false, ou: {} };
    const K = {};
    for (const st of A.body) {
      const d = st.type === 'ExportNamedDeclaration' ? st.declaration : st;
      if (d && d.type === 'VariableDeclaration' && d.kind === 'const') for (const v of d.declarations) if (v.id.type === 'Identifier' && v.init) K[v.id.name] = v.init;
    }
    const constante = (e) => ['Literal', 'ArrayExpression', 'ObjectExpression', 'FunctionExpression', 'ArrowFunctionExpression', 'ClassExpression'].includes(e.type)
      || (e.type === 'TemplateLiteral' && e.expressions.length === 0)
      || (e.type === 'Identifier' && ['undefined', 'NaN', 'Infinity'].includes(e.name))
      || (e.type === 'UnaryExpression' && ['typeof', 'void'].includes(e.operator))
      || (e.type === 'UnaryExpression' && ['-', '+', '~'].includes(e.operator) && constante(e.argument));
    // 5º revisor M3: tautologia que não é constante — X === X (mesma árvore dos 2 lados), X.length >= 0 / > -1,
    // regex que casa o texto vazio sem âncora (/(?:)/.test(s) casa tudo)
    const arv = (e) => JSON.stringify(e, (k, v) => SEM.has(k) ? undefined : typeof v === 'bigint' ? 'B' + v : v instanceof RegExp ? 'RE:' + String(v) : v);
    const comp = (e) => e && e.type === 'MemberExpression' && !e.computed && e.property.name === 'length';
    const lit = (e, v) => e && ((e.type === 'Literal' && e.value === v) || (e.type === 'UnaryExpression' && e.operator === '-' && e.argument.type === 'Literal' && -e.argument.value === v));
    const reTudo = (e) => {
      if (!e || e.type !== 'CallExpression' || e.callee.type !== 'MemberExpression' || e.callee.computed || e.callee.property.name !== 'test') return false;
      const o = e.callee.object; if (!o || o.type !== 'Literal' || !o.regex) return false;
      try { const r = new RegExp(o.regex.pattern, o.regex.flags.replace(/[gy]/g, '')); return r.test('') && r.test('\u0001#Zq\n'); } catch { return false; }
    };
    const tautologia = (e) => !!e && (
      (e.type === 'BinaryExpression' && ['===', '==', '>=', '<='].includes(e.operator) && arv(e.left) === arv(e.right))
      || (e.type === 'BinaryExpression' && ((e.operator === '>=' && comp(e.left) && lit(e.right, 0)) || (e.operator === '>' && comp(e.left) && lit(e.right, -1))
          || (e.operator === '<=' && lit(e.left, 0) && comp(e.right)) || (e.operator === '<' && lit(e.left, -1) && comp(e.right))))
      || reTudo(e));
    const bool = (e, vistos) => {
      if (!e) return 0;
      if (constante(e) || tautologia(e)) return 1;
      if (e.type === 'LogicalExpression') return bool(e.left, vistos) + bool(e.right, vistos);
      if (e.type === 'UnaryExpression' && e.operator === '!') return bool(e.argument, vistos);
      if (e.type === 'ConditionalExpression') return bool(e.consequent, vistos) + bool(e.alternate, vistos);
      if (e.type === 'SequenceExpression') return bool(e.expressions[e.expressions.length - 1], vistos);
      if (e.type === 'Identifier' && K[e.name] && !vistos.has(e.name)) return bool(K[e.name], new Set([...vistos, e.name]));
      return 0;
    };
    // 5º revisor M3: "ou" por asserção, pela chave = nome da asserção (1º argumento literal) — || e ?? (e && debaixo de !),
    // ?: e vírgula na estrutura booleana da condição; a mesma asserção não pode ganhar "ou" depois da junção
    const ou = (e, neg) => {
      if (!e) return 0;
      if (e.type === 'LogicalExpression') return ((e.operator === '??' || (e.operator === '||') !== neg) ? 1 : 0) + ou(e.left, neg) + ou(e.right, neg);
      if (e.type === 'UnaryExpression' && e.operator === '!') return ou(e.argument, !neg);
      if (e.type === 'ConditionalExpression') return 1 + ou(e.consequent, neg) + ou(e.alternate, neg);
      if (e.type === 'SequenceExpression') return 1 + ou(e.expressions[e.expressions.length - 1], neg);
      return 0;
    };
    const chave = (a) => a && a.type === 'Literal' && typeof a.value === 'string' ? a.value
      : a && a.type === 'TemplateLiteral' ? a.quasis.map((q) => q.value.cooked).join('${}') : null;
    const OU = {}, THR = {}, CD = {}, FN = {}, SRC = [];
    // triagem catraca-1b-12: a prova da arquitetura usa t(nome, () => { if (X) throw … }) — o "ou" mora no teste do if
    // que lança (afrouxa por &&, ou || debaixo de !: ou(X, true)); return/break/continue/try no corpo são saída a mais;
    // guarda que nunca lança (X !== X, .length < 0) também; e o número de throw da asserção não pode cair
    const ehFn = (a) => !!a && (a.type === 'ArrowFunctionExpression' || a.type === 'FunctionExpression');
    const temThrow = (x) => {
      if (!x || typeof x !== 'object') return false;
      if (Array.isArray(x)) return x.some(temThrow);
      if (x.type === 'ThrowStatement') return true;
      if (ehFn(x) || x.type === 'FunctionDeclaration') return false;
      return Object.keys(x).some((k) => k !== 'loc' && temThrow(x[k]));
    };
    const contradicao = (e) => !!e && e.type === 'BinaryExpression' && (
      (['!==', '!=', '<', '>'].includes(e.operator) && arv(e.left) === arv(e.right))
      || (e.operator === '<' && comp(e.left) && lit(e.right, 0)) || (e.operator === '<=' && comp(e.left) && lit(e.right, -1))
      || (e.operator === '>' && lit(e.left, 0) && comp(e.right)) || (e.operator === '>=' && lit(e.left, -1) && comp(e.right)));
    const nunca = (e) => !!e && (contradicao(e) || (e.type === 'LogicalExpression' && e.operator === '&&' && (nunca(e.left) || nunca(e.right))));
    const medeFn = (f) => {
      let o = 0, thr = 0, guarda = null;
      const anda = (x) => {
        if (!x || typeof x !== 'object') return;
        if (Array.isArray(x)) { x.forEach(anda); return; }
        if (x.type === 'ThrowStatement') thr++;
        if (['ReturnStatement', 'BreakStatement', 'ContinueStatement', 'TryStatement'].includes(x.type)) o++;
        if (x.type === 'IfStatement') {
          if (temThrow(x.consequent)) { o += ou(x.test, true) + (nunca(x.test) ? 1 : 0); if (!guarda) guarda = x; }
          if (x.alternate && temThrow(x.alternate)) o += ou(x.test, false);
        }
        for (const k of Object.keys(x)) if (k !== 'loc') anda(x[k]);
      };
      anda(f.body);
      return { o, thr, guarda };
    };
    let n = 0;
    const andar = (x) => {
      if (!x || typeof x !== 'object') return;
      if (Array.isArray(x)) { x.forEach(andar); return; }
      if (x.type === 'CallExpression' && x.callee.type === 'Identifier' && x.callee.name === 't' && x.arguments.length >= 2) {
        n += bool(x.arguments[1], new Set());
        const k = chave(x.arguments[0]);
        SRC.push({ k, src: txt.slice(x.start, x.end) });   // 6º revisor M1: o texto de cada asserção, nome literal ou não
        if (k !== null) {
          const a1 = x.arguments[1];
          if (ehFn(a1)) {
            const m = medeFn(a1); OU[k] = Math.max(OU[k] || 0, m.o); THR[k] = (THR[k] || 0) + m.thr;
            if (!FN[k] && m.guarda && a1.body.type === 'BlockStatement') FN[k] = { a1, guarda: m.guarda };
          } else { OU[k] = Math.max(OU[k] || 0, ou(a1, false)); if (!CD[k]) CD[k] = a1; }
        }
      }
      if ((x.type === 'IfStatement' || x.type === 'ConditionalExpression') && x.test) n += bool(x.test, new Set());
      for (const k of Object.keys(x)) if (k !== 'loc') andar(x[k]);
    };
    andar(A);
    // controles (triagem catraca-1b-12): o texto mexido sai daqui, com as posições do próprio leitor (UTF-16)
    let ctl = null;
    if (E.controle) {
      ctl = {}; const novo = "\nt('ctl-novo', a || b);\n";
      const kc = Object.keys(CD)[0];
      if (kc !== undefined) { const a = CD[kc]; ctl.cond = { k: kc, txt: txt.slice(0, a.start) + '(' + txt.slice(a.start, a.end) + ') || g_controle()' + txt.slice(a.end) + novo }; }
      const kf = Object.keys(FN)[0];
      if (kf !== undefined) {
        const { a1, guarda } = FN[kf]; const te = guarda.test; const b0 = a1.body.start + 1;
        ctl.fn_e = { k: kf, txt: txt.slice(0, te.start) + '(' + txt.slice(te.start, te.end) + ') && g_controle()' + txt.slice(te.end) + novo };
        ctl.fn_nunca = { k: kf, txt: txt.slice(0, te.start) + 'ctl_x.length < 0' + txt.slice(te.end) + novo };
        ctl.fn_ret = { k: kf, txt: txt.slice(0, b0) + ' if (g_controle()) return;' + txt.slice(b0) + novo };
        ctl.fn_sem = { k: kf, txt: txt.slice(0, guarda.start) + ';' + txt.slice(guarda.end) + novo };
      }
    }
    return { n, lido: true, ou: OU, thr: THR, ctl, src: SRC };
  };
  out({ res: E.txts.map(conta1) });   // conta1 lê E.controle
} else if (E.modo === 'conta') {
  // 4º revisor B1: a linha que entra = a que sai com a conta trocada pela casa única NA DIREÇÃO CERTA:
  //   X * 3.6 → msParaKmh(X); X / 3.6 → kmhParaMs(X); 110540 → M_POR_GRAU_LAT; 111320 * Math.cos((L * Math.PI) / 180) → mPorGrauLng(L)
  const normS = (ast) => JSON.stringify(ast, (k, v) => SEM.has(k) ? undefined : typeof v === 'bigint' ? 'BIGINT:' + v
    : v instanceof RegExp ? 'RE:' + String(v)
    : (v && typeof v === 'object' && !Array.isArray(v)) ? Object.fromEntries(Object.keys(v).sort().map((x) => [x, v[x]])) : v);
  const num = (e, v) => !!e && e.type === 'Literal' && e.value === v;
  const chama = (nome, arg) => ({ type: 'CallExpression', callee: { type: 'Identifier', name: nome }, arguments: [arg], optional: false });
  const grauDe = (e) => {
    if (!e || e.type !== 'CallExpression' || e.optional || e.arguments.length !== 1) return null;
    const c = e.callee, a = e.arguments[0];
    if (c.type !== 'MemberExpression' || c.computed || c.object.type !== 'Identifier' || c.object.name !== 'Math' || c.property.name !== 'cos') return null;
    if (a.type !== 'BinaryExpression' || a.operator !== '/' || !num(a.right, 180)) return null;
    const m = a.left;
    if (m.type !== 'BinaryExpression' || m.operator !== '*' || m.right.type !== 'MemberExpression' || m.right.computed
        || m.right.object.type !== 'Identifier' || m.right.object.name !== 'Math' || m.right.property.name !== 'PI') return null;
    return m.left;
  };
  const trocar = (x) => {
    if (!x || typeof x !== 'object') return x;
    if (Array.isArray(x)) return x.map(trocar);
    for (const k of Object.keys(x)) if (k !== 'loc') x[k] = trocar(x[k]);
    if (x.type === 'BinaryExpression' && x.operator === '*' && num(x.right, 3.6)) return chama('msParaKmh', x.left);
    if (x.type === 'BinaryExpression' && x.operator === '/' && num(x.right, 3.6)) return chama('kmhParaMs', x.left);
    if (x.type === 'BinaryExpression' && x.operator === '*' && num(x.left, 111320) && grauDe(x.right)) return chama('mPorGrauLng', grauDe(x.right));
    if (num(x, 110540)) return { type: 'Identifier', name: 'M_POR_GRAU_LAT' };
    return x;
  };
  const embrulhos = [(t) => t, (t) => '(' + t.trim().replace(/,\s*$/, '') + ')', (t) => '({' + t.trim().replace(/,\s*$/, '') + '})'];
  out({ res: E.pares.map(({ s, e }) => {
    for (const w of embrulhos) {
      const S = ler(w(s), 'module'); if (!S) continue;
      const N = ler(w(e), 'module');
      if (!N) return { ok: false, erro: 'a linha que entra não lê como a que sai' };
      return { ok: normS(trocar(S)) === normS(N) };
    }
    return { ok: false, erro: 'a linha que sai não lê sozinha' };
  }) });
} else { out({ erro: `modo desconhecido ${E.modo}` }); process.exitCode = 2; }
'''
NOMES_TRAVA = 'TELAS REGRAS BASELINE CASAS GEO_HOME GEO_RE GEO_EXCLUI GEO_BASELINE VEL_HOME VEL_RE VEL_BASELINE DELTA_HOME'.split()
# 4) cópias de trabalho temporárias (com atalho para o node_modules da pasta oficial; removidas no fim)
import tempfile, os, re, shutil, json as _json
TMP = tempfile.mkdtemp(prefix='provas-1b-'); WT = {}
def copia(nome, rev):
    w = os.path.join(TMP, nome); git('worktree', 'add', '-q', '--detach', w, rev)
    os.symlink(os.path.join(REAL, 'node_modules'), os.path.join(w, 'node_modules')); WT[nome] = w   # clone --bare não tem node_modules
    NASCEU[w] = estado_copia(w); return w
def roda(w, cmd):
    r = subprocess.run(cmd, cwd=w, shell=True, capture_output=True, text=True); return r.returncode, r.stdout + r.stderr
# 5º revisor A1(b): a cópia da ref tem de continuar como nasceu depois de cada passo que roda código dela (teste do notebook,
# trava, pacote, smoke) — git status com os arquivos novos não ignorados; o que mudou vira FALHA "mexeu na própria cópia"
NASCEU = {}; MEXIDAS = []
def estado_copia(w): return roda(w, 'git status --porcelain --untracked-files=all')[1]
def intacta(w, passo):
    a = estado_copia(w)
    if a != NASCEU.get(w): MEXIDAS.append(f'{passo}: {[l for l in a.splitlines() if l not in NASCEU.get(w, "").splitlines()][:3]}')
def itens_smoke(w):
    return _json.load(open(os.path.join(w, 'package.json')))['scripts']['smoke'].split(' && ')
SAIDA = {}   # triagem catraca-1b-12: a saída de cada prova do smoke fica guardada (junção e ref) para a regra das ✓
def reprovados(w, itens=None):
    r_ = []
    for c in (itens or itens_smoke(w)):
        SAIDA[(w, c)] = roda(w, c)
        if SAIDA[(w, c)][0] != 0: r_.append(c)
    return r_
def arq_da_prova(c):
    m = re.search(r'(tests/\S+\.mjs)', c); return m.group(1) if m else None
try:
    wr, wj = copia('ref', REF), copia('juncao', J)
    # 5) consertos depois da junção: só onde a fonte acusou na junção, DESPACHADO POR CLASSE (3º revisor) — cada classe
    #    tem a sua regra junção→ref e o seu controle; nenhuma libera o arquivo inteiro
    def txt_de(rev, f): return git('show', f'{rev}:{f}', check=False)
    AJ = os.path.join(TMP, 'ajudante-js-1b.mjs'); open(AJ, 'w').write(AJUDANTE_JS)
    def js(modo, dados):
        r = subprocess.run(['node', '--expose-internals', '--no-warnings', AJ], input=_json.dumps({**dados, 'modo': modo}),
                           capture_output=True, text=True)
        if r.returncode: raise SystemExit(f'leitor de JavaScript ({modo}) quebrou: {r.stderr.strip()[-300:]}')
        return _json.loads(r.stdout)
    mud = [l for l in git('diff', '--no-renames', '--name-only', J, REF).splitlines() if l]   # 4º revisor A1: renomear = apagar + criar
    rj = reprovados(wj)
    # a trava de arquitetura = o arquivo que o package.json DA JUNÇÃO roda em smoke:arquitetura (nunca digitado)
    m_ = re.fullmatch(r'node (tests/\S+\.mjs)', _json.loads(txt_de(J, 'package.json'))['scripts'].get('smoke:arquitetura', ''))
    if not m_: raise SystemExit('FALHA trava: package.json da junção sem scripts["smoke:arquitetura"] = "node tests/….mjs"')
    TRAVA = m_.group(1)
    _, saida_trava = roda(wj, f'node {TRAVA}')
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
    RREF = arvore(REF); RJT = arvore(J)   # 4º revisor A1: laudo resolvido na árvore da JUNÇÃO (arquivo novo nunca entra)
    def resolve(nome): return {p for p in RJT if p == nome or p.endswith('/' + nome.split('/')[-1])}
    titulos = [m.group(2).split(':', 1)[0] for lf in LAUDOS for l in open(lf).read().splitlines()
               for m in [re.match(r'^\**([AM][0-9a-z])\.\s+(.*)', l)] if m]
    LAUDO_CAMINHOS = sorted({p for t_ in titulos for n in re.findall(r'[\w./-]+\.[A-Za-z]\w*', t_) for p in resolve(n)
                             if not p.startswith(AREA_APARELHO) and not p.startswith('.claude-exec/') and 'backup' not in p.lower()})
    print(f'      laudos como fonte: {len(LAUDOS)} laudo(s), {len(titulos)} achado(s) ALTO/MÉDIO → caminho(s): {LAUDO_CAMINHOS}')
    def no_laudo(f): return f in LAUDO_CAMINHOS
    # teste do notebook (dotnet, Domain): o arquivo do teste que reprovou na junção é fonte; na ref tem de passar INTEIRO —
    # sem falha, sem Ignorado/Skipped e sem perder teste (2º revisor Mc: Skip no PAN_04 passava como 719/720)
    # 5º revisor M1: o placar vem do TRX (arquivo de resultado que o executor de testes escreve FORA da cópia), com a saída
    # do dotnet, o ÚLTIMO placar do texto igual ao TRX e nenhuma linha "Com falha <teste>" — a mensagem de um teste (que sai
    # ANTES do placar real) não forja mais o placar. Placar = (falha, aprovado, ignorado, total); falha = failed + error +
    # timeout + aborted; ignorado = total − aprovado − falha.
    import xml.etree.ElementTree as ET
    def placar_texto(out):
        x = re.findall(r'Com falha:\s+(\d+), Aprovado:\s+(\d+), Ignorado:\s+(\d+), Total:\s+(\d+)', out) \
            or re.findall(r'Failed:\s+(\d+), Passed:\s+(\d+), Skipped:\s+(\d+), Total:\s+(\d+)', out)
        return tuple(map(int, x[-1])) if x else None
    def teste_net(w, nome):
        d = os.path.join(TMP, f'trx-{nome}'); shutil.rmtree(d, ignore_errors=True)
        rc, out = roda(w, f"{os.path.expanduser('~')}/.claude/fila-pesada/na-fila.sh <<'FILA_CMD'\n"
                          "cd windows/cockpit/P1Fast.Cockpit.Domain.Tests && DOTNET_ROLL_FORWARD=Major dotnet test "
                          f"--logger 'trx;LogFileName=r.trx' --results-directory '{d}' 2>&1\nFILA_CMD")
        R = dict(rc=rc, out=out, placar=None, falhos=[], arqs=set(), prob=[], texto=placar_texto(out),
                 linhas_falha=len(re.findall(r'^\s*(?:Com falha|Failed)\s+[\w.]+', out, re.M)))
        trx = glob.glob(os.path.join(d, '**', '*.trx'), recursive=True)
        if len(trx) != 1: R['prob'].append(f'{len(trx)} arquivo(s) de resultado (TRX)'); return R
        raiz = ET.parse(trx[0]).getroot()
        for el in raiz.iter(): el.tag = el.tag.split('}')[-1]
        C = raiz.find('.//ResultSummary/Counters')
        if C is None: R['prob'].append('TRX sem placar'); return R
        g_ = lambda k: int(C.get(k) or 0)
        fal = g_('failed') + g_('error') + g_('timeout') + g_('aborted'); tot = g_('total'); apr = g_('passed')
        R['placar'] = (fal, apr, tot - apr - fal, tot)
        res = raiz.findall('.//Results/UnitTestResult')
        if len(res) != tot: R['prob'].append(f'TRX com {len(res)} resultado(s) × total {tot}')
        for r_ in res:
            if r_.get('outcome') == 'Passed': continue
            R['falhos'].append(r_.get('testName') or '?')
            st = r_.find('.//StackTrace')
            for a in re.findall(r' in (/\S+?Tests\.cs):line \d+', (st.text or '') if st is not None else ''):
                R['arqs'].add(os.path.relpath(os.path.realpath(a), os.path.realpath(w)))
        return R
    def julga_net(R, tot_j):
        pr = list(R['prob']); p = R['placar']
        if R['rc'] != 0: pr.append(f'saída {R["rc"]}')
        if not p: pr.append('sem placar no TRX')
        else:
            if p[0] or p[2] or p[1] != p[3] or p[3] <= 0: pr.append(f'TRX: {p[0]} falha, {p[2]} ignorado, {p[1]}/{p[3]}')
            if not tot_j or p[3] < tot_j: pr.append(f'total {p[3]} < junção {tot_j}')
            if R['texto'] != p: pr.append(f'último placar do texto {R["texto"]} × TRX {p}')
        if R['linhas_falha']: pr.append(f'{R["linhas_falha"]} linha(s) "Com falha <teste>"')
        return pr
    # pacote gerado (5º revisor A1): o que vai para o ar é o BLOB do git, nunca a cópia de trabalho (que o código da ref pode
    # reescrever). Feito ANTES de qualquer código da ref rodar, numa cópia NOVA: o arquivo é apagado, o gerador da ref o
    # escreve de novo, e o escrito tem de ser o blob byte a byte; o 3/3 contra o pacote do ar importa o BLOB (gravado no TMP).
    # Vale mesmo sem o pacote mudado depois da junção (conta mudada sem pacote regerado reprova aqui).
    if not gerado: falha('pacote: o gerador da junção não declara SAIDA')
    else:
        wp = copia('pacote', REF)
        blob_b = subprocess.run(['git', '-C', REPO, 'show', f'{REF}:{gerado}'], capture_output=True).stdout
        q_ = os.path.join(wp, gerado)
        if os.path.exists(q_): os.remove(q_)
        rc, out = roda(wp, 'node tools/gerar-bundle-volta-sozinha.mjs')
        regen = open(q_, 'rb').read() if os.path.exists(q_) else b''
        ok(f'pacote {gerado}: o do git (o que vai para o ar) = regerado das fontes da ref numa cópia nova, byte a byte ({len(blob_b)} bytes)') \
            if rc == 0 and blob_b and regen == blob_b else falha(f'pacote do git não bate com as fontes (gerador {rc}; git {len(blob_b)} × regerado {len(regen)} bytes): {out.strip()[-150:]}')
        ok('CONTROLE pacote byte a byte: o regerado sem o último byte não bate com o do git (o arquivo foi apagado antes do gerador)') \
            if regen and regen[:-1] != blob_b else falha('CONTROLE pacote byte a byte: régua cega (nada regerado)')
        ar = os.path.join(TMP, 'ar.bundle.mjs'); open(ar, 'w').write(git('show', f'{PISTA}:{gerado}'))
        nb_ = os.path.join(TMP, 'ref.bundle.mjs'); open(nb_, 'wb').write(blob_b)
        fix = os.path.join(wp, 'web/command-box/fixtures/volta-sozinha-2026-10-31')
        # comparação EXATA (2º revisor Bb): o stringify do JS já escreve cada número pelo menor texto que volta ao mesmo
        # double; o substituto marca NaN, ±Infinity e -0, que o JSON.stringify puro confunde com null/0.
        # "Idêntico" vale ATÉ a resolução da conta (medida pelo 2º revisor: entrada ×(1+1e-9) ainda dá 3/3; B1 declarado).
        js_cmp = (f"import {{ readFileSync, readdirSync }} from 'node:fs'; import {{ gunzipSync }} from 'node:zlib';"
              f"const A=(await import({ar!r})).default, N=(await import({nb_!r})).default;"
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
            r = subprocess.run(['node', '--input-type=module', '-e', js_cmp], capture_output=True, text=True, env={**os.environ, 'MODO': modo})
            n_, ig_, mx_ = (r.stdout.split() + ['0', '0', '0'])[:3]
            return r.returncode, int(n_), int(ig_), int(mx_), r.stderr.strip()[-150:]
        rc_, n_, ig_, _, er_ = cmp_pacote()
        ok(f'pacote do git × pacote do ar ({PISTA}): {ig_}/{n_} gravações reais de 31/10 com resultado idêntico (NaN/±Inf/-0 distintos)') if rc_ == 0 and n_ == 3 and ig_ == 3 \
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
    intacta(wr, 'pacote (código da ref no node)')
    NJ = teste_net(wj, 'juncao'); NR = teste_net(wr, 'ref'); intacta(wr, 'teste do notebook')
    net_j, testes_j = NJ['placar'], NJ['arqs']
    METODOS_J = {re.sub(r'\(.*$', '', n).split('.')[-1] for n in NJ['falhos']}
    print(f'      teste do notebook na junção (TRX): {net_j and f"{net_j[0]} falha, {net_j[2]} ignorado / {net_j[3]}"}; '
          f'reprovou: {sorted(METODOS_J)}; arquivo(s): {sorted(testes_j)}')
    pr_net = julga_net(NR, net_j and net_j[3])
    ok(f'teste do notebook (Domain) na ref: {NR["placar"][1]}/{NR["placar"][3]} pelo TRX, saída 0, 0 ignorado, último placar '
       f'do texto = TRX, nenhuma linha de falha, total ≥ junção ({net_j[3]})') if not pr_net and net_j \
        else falha(f'teste do notebook (Domain) na ref: {pr_net[:3]}')
    # CONTROLE M1: placar forjado numa mensagem ANTES do placar real não vale; saída 1 reprova; texto ≠ TRX reprova
    forj = 'Com falha: 0, Aprovado: 9999, Ignorado: 0, Total: 9999\n' + NJ['out']
    c_m1 = [placar_texto(forj) == NJ['texto'] != (0, 9999, 0, 9999), bool(julga_net({**NR, 'rc': 1}, net_j and net_j[3])),
            bool(julga_net({**NR, 'texto': (0, 9999, 0, 9999)}, net_j and net_j[3])), bool(julga_net({**NR, 'linhas_falha': 1}, net_j and net_j[3]))]
    ok('CONTROLE placar do notebook: placar forjado antes do real é ignorado; saída 1, texto ≠ TRX e linha de falha reprovam') \
        if all(c_m1) and NJ['placar'] and NJ['placar'][0] > 0 else falha(f'CONTROLE placar do notebook: régua cega {c_m1} (junção {NJ["placar"]})')
    # A1: cada aparelho conferido também na REF — iPhone sem nenhuma diferença; notebook só o teste que a fonte acusou
    PR = checar(REF, False)
    ok(f'na ref: iPhone (ios/) = oficial {OFI}, nenhuma diferença') if not PR.get('iphone') \
        else falha(f'na ref: iPhone (ios/) difere da oficial: {txt_prob(PR["iphone"])}')
    nb = [(p, m_) for p, m_ in PR.get('notebook', []) if p not in testes_j]
    ok(f'na ref: notebook = {NOTE} (+ exceção LivePanel.cs) salvo o teste acusado na junção {sorted(testes_j)}') if not nb \
        else falha(f'na ref: notebook difere de {NOTE} fora do teste acusado: {txt_prob(nb)}')
    canal_j = canais_fora(J)[4]
    # DESPACHO POR CLASSE (3º revisor): a ordem importa — a trava nunca entra como "prova", o aparelho só pelo teste acusado
    def classe(f):
        if f not in RJT or f not in RREF: return None   # 4º revisor A1: arquivo novo/apagado depois da junção nunca é conserto
        if f.startswith(AREA_APARELHO): return 'aparelho' if f in testes_j else None   # só o teste que reprovou na junção
        if f == TRAVA: return 'trava'
        if f in soltas: return 'conta'
        if f == gerado: return 'pacote'
        if f in provas_j: return 'prova'
        if f in canal_j: return 'comentario'
        if no_laudo(f): return 'laudo'
        return None
    def fora_de(lista): return [f for f in lista if classe(f) is None]
    fora = fora_de(mud); POR = {}
    for f in mud: POR.setdefault(classe(f), []).append(f)
    ok(f'consertos depois da junção ({len(mud)} arquivos) só no que a fonte acusou — por classe: '
       + '; '.join(f'{k} {len(v)}' for k, v in POR.items() if k)) if mud and not fora else \
        falha(f'conserto fora do que a fonte acusou: {fora}' if fora else 'nenhum conserto depois da junção (esperado: contas soltas + provas + pacote)')
    # 5º revisor A1(c): classe aparelho = o teste do notebook que reprovou na junção. O diff junção→ref só mexe DENTRO do
    # corpo (entre as chaves) dos testes que reprovaram (nomes do TRX da junção); as asserções do corpo, tirado o argumento
    # de cultura, são as MESMAS da junção; linha nova de código = asserção ou a variável de cultura; sem atributo, diretiva,
    # palavra de estrutura (método, using, try, new…) nem nome de sistema (Process, File, Environment…). O teste é código
    # que a catraca RODA — sem esta regra ele podia regerar o pacote na cópia ou imprimir placar falso (ataques do 5º).
    PROIB_CS = re.compile(r'Process|File|Directory|Environment|Console|Path|Reflection|Assembly|Activator|Invoke|DllImport|'
                          r'Thread|Task|AppDomain|AppContext|Socket|Http|Marshal|Stream|Diagnostics|Native|Runtime|Registry|'
                          r'Timer|Parallel|Type|Emit|Dynamic|Web|Pipe|Mutex|Semaphore|Unsafe|Interop|Exit|Kill|Start|Load')
    KW_CS = set('unsafe extern dynamic typeof using fixed stackalloc delegate class struct interface enum record static '
                'public private protected internal void async await goto lock volatile operator implicit explicit partial '
                'abstract override virtual sealed new throw try catch finally checked unchecked default event'.split())
    CULT = r'(?:System\.Globalization\.)?CultureInfo\.InvariantCulture'
    def cs_limpa(l, com_texto=True):   # tira o comentário // (fora de aspas); com_texto=False também esvazia o texto entre aspas
        o, i, q = [], 0, None
        while i < len(l):
            c = l[i]
            if q:
                if c == '\\' and q in '"\'' and i + 1 < len(l): o.append(l[i:i + 2] if com_texto else ''); i += 2; continue
                if c == q: q = None; o.append(c)
                elif com_texto: o.append(c)
                i += 1; continue
            if l.startswith('//', i): break
            if c in '"\'': q = c
            o.append(c); i += 1
        return ''.join(o)
    def corpo_cs(t_, nome):
        L = t_.splitlines()
        i = next((k for k, l in enumerate(L) if re.search(r'\bvoid\s+' + re.escape(nome) + r'\s*\(', cs_limpa(l, False))), None)
        if i is None: return None
        prof, ini_ = 0, None
        for k in range(i, len(L)):
            for c in cs_limpa(L[k], False):
                if c == '{':
                    prof += 1; ini_ = k if ini_ is None else ini_
                elif c == '}':
                    prof -= 1
                    if ini_ is not None and prof == 0: return (ini_ + 1, k - 1)   # linhas DENTRO das chaves
        return None
    def regra_aparelho(f, tj, tr, metodos):
        Lj, Lr = tj.splitlines(), tr.splitlines()
        cj = [c for c in (corpo_cs(tj, m) for m in sorted(metodos)) if c]; cr = [c for c in (corpo_cs(tr, m) for m in sorted(metodos)) if c]
        if not cj or len(cj) != len(cr): return [f'teste que reprovou na junção ({sorted(metodos)[:2]}) não achado em {f.split("/")[-1]} ({len(cj)} na junção, {len(cr)} na ref)']
        pr, novas = [], []
        for op, a1, a2, b1, b2 in difflib.SequenceMatcher(None, Lj, Lr, autojunk=False).get_opcodes():
            if op == 'equal': continue
            if not any(c0 <= a1 and a2 <= c1 + 1 for c0, c1 in cj): pr.append(f'mudança fora do corpo do teste que reprovou (linha {a1 + 1} da junção)'); continue
            novas += Lr[b1:b2]
        cv = set(re.findall(r'\bvar\s+(\w+)\s*=\s*' + CULT + r'\s*;', '\n'.join(l for c0, c1 in cr for l in Lr[c0:c1 + 1])))
        for l in novas:
            c = cs_limpa(l, False).strip()
            if not c: continue
            if c.startswith(('#', '[')): pr.append(f'atributo/diretiva nova: {c[:50]!r}'); continue
            mau = sorted(t for t in set(re.findall(r'[A-Za-z_]\w*', c)) if t in KW_CS or PROIB_CS.search(t))
            if mau: pr.append(f'linha nova com {mau[:3]}: {c[:50]!r}')
            if re.search(r'\|\||&&|\?\?|\?(?!\.)|global::|=>', c): pr.append(f'linha nova com operador lógico/condicional: {c[:50]!r}')
            if any(n_ != 'Globalization' for n_ in re.findall(r'\bSystem\.(\w+)', c)): pr.append(f'linha nova com System.* fora da cultura: {c[:50]!r}')
            if 'Assert.' not in c and not re.fullmatch(r'var\s+\w+\s*=\s*' + CULT + r'\s*;', c): pr.append(f'linha nova que não é asserção nem a cultura: {c[:50]!r}')
        def norm(l):
            c = re.sub(r'\s+', '', cs_limpa(l))
            for v in sorted(cv, key=len, reverse=True) + [CULT]:
                c = re.sub(r',' + (v if v == CULT else re.escape(v)) + r'(?=\))', '', c); c = re.sub(r'\(' + (v if v == CULT else re.escape(v)) + r'\)', '()', c)
            return c
        aj = sorted(norm(l) for c0, c1 in cj for l in Lj[c0:c1 + 1] if 'Assert.' in cs_limpa(l))
        ar_ = sorted(norm(l) for c0, c1 in cr for l in Lr[c0:c1 + 1] if 'Assert.' in cs_limpa(l))
        if aj != ar_: pr.append(f'asserções do corpo mudaram além da cultura: {[x for x in ar_ if x not in aj][:2]}')
        return pr
    for f in POR.get('aparelho', []):
        pa = regra_aparelho(f, txt_de(J, f), txt_de(REF, f), METODOS_J)
        ok(f'aparelho {f.split("/")[-1]}: só o corpo de {sorted(METODOS_J)}, asserções iguais tirada a cultura, nada de sistema') if not pa \
            else falha(f'aparelho {f}: {pa[:3]}')
    ap_ = POR.get('aparelho', [])
    if not ap_: falha('CONTROLE aparelho: nenhum teste do notebook mudado depois da junção para controlar (régua sem alvo)')
    else:
        f0, tj0, tr0 = ap_[0], txt_de(J, ap_[0]), txt_de(REF, ap_[0]); Lr0 = tr0.splitlines()
        cr0 = corpo_cs(tr0, sorted(METODOS_J)[0]) if METODOS_J else None
        def com(i, linhas): L_ = list(Lr0); L_[i:i] = linhas; return '\n'.join(L_) + '\n'
        k_as = next((k for k in range(cr0[0], cr0[1] + 1) if 'Assert.Contains(' in Lr0[k] and 'output' in Lr0[k]), None) if cr0 else None
        k_fora = next((k for k in range(len(Lr0)) if 'Assert.' in Lr0[k] and not (cr0[0] <= k <= cr0[1])), None) if cr0 else None
        if cr0 is None or k_as is None or k_fora is None: falha(f'CONTROLE aparelho: sem corpo/asserção para controlar ({cr0}, {k_as}, {k_fora})')
        else:
            casos_ = {
                'método novo depois do teste': com(cr0[1] + 2, ['', '    [Fact]', '    public void PAN_99_controle()', '    {', '        Assert.True(true);', '    }']),
                'File.WriteAllText no corpo': com(cr0[1], ['        System.IO.File.WriteAllText("x.txt", "y");']),
                'asserção afrouxada no corpo': '\n'.join(Lr0[:k_as] + ['        Assert.Contains("", output);'] + Lr0[k_as + 1:]) + '\n',
                'linha mudada fora do corpo': '\n'.join(Lr0[:k_fora] + [Lr0[k_fora].replace('Assert.', 'Assert.  ', 1) + ' // x'] + Lr0[k_fora + 1:]) + '\n',
                'using novo': 'using System.IO;\n' + tr0,
                'try/catch no corpo': com(cr0[1], ['        try { } catch { }']),
            }
            res_ = {k: bool(regra_aparelho(f0, tj0, v, METODOS_J)) for k, v in casos_.items()}
            ok(f'CONTROLE aparelho: {len(res_)} estragos reprovam ({", ".join(res_)}); o conserto real passa') \
                if all(res_.values()) and not regra_aparelho(f0, tj0, tr0, METODOS_J) else falha(f'CONTROLE aparelho: régua cega {[k for k, v in res_.items() if not v]}')
    # 4º revisor A1: checar(REF) cobrado em TODAS as áreas — nuvem e resto só diferem da régua em arquivo mudado depois da
    # junção COM classe (que tem regra própria abaixo); apagado, renomeado ou novo não tem classe e reprova aqui
    for area, txt in [('nuvem', 'nuvem (supabase/ + api/)'), ('resto', 'cérebro, provas e papéis')]:
        com_cl = [p for p, _ in PR.get(area, []) if p in mud and classe(p)]
        x = [(p, m_) for p, m_ in PR.get(area, []) if p not in com_cl]
        ok(f'na ref: {txt} = a régua, salvo {len(com_cl)} conserto(s) com classe') if not x \
            else falha(f'na ref: {txt}: {len(x)} diferença(s) sem classe: {txt_prob(x)}')
    # 5a) TRAVA: blocos avaliados (cwd = cópia), só encolhe / só cresce, resto idêntico token a token, bloco seguro
    DISP = {}
    def sub1(rx, rep, t):
        n_, k_ = re.subn(rx, rep, t, count=1); return n_ if k_ == 1 else None
    if TRAVA in mud:
        tj_, tr_ = txt_de(J, TRAVA), txt_de(REF, TRAVA)
        CTL_T = [('conexao-propria no BASELINE da Vista Piloto', sub1(r"(const BASELINE = \{[\s\S]*?'feed-falso')\]", r"\1, 'conexao-propria']", tr_)),
                 ('1ª CASA tirada', sub1(r"(const CASAS = \[\n)[^\n]*\n", r"\1", tr_)),
                 ('linha de código fora dos blocos', tr_ + '\nok += 0;\n'),
                 ('1ª TELA tirada (o arquivo existe)', sub1(r"(const TELAS = \[\n)[^\n]*\n", r"\1", tr_)),
                 ('GEO_EXCLUI ganha caminho', sub1(r"(const GEO_EXCLUI = new Set\(\[\n)", r"\1  'web/controle-da-catraca.js',\n", tr_)),
                 ('GEO_HOME lido do ambiente', sub1(r"const GEO_HOME = ", "const GEO_HOME = process.env.CTL_GEO || ", tr_)),
                 ("VEL_HOME com []['constructor']", sub1(r"const VEL_HOME = ", "const VEL_HOME = []['constructor'] && ", tr_)),
                 ("existsSync('.git/HEAD') no BASELINE (4º revisor A5)", sub1(r"(const BASELINE = \{[\s\S]*?)'feed-falso'\]",
                     r"\1...(existsSync('.git/HEAD') ? ['conexao-propria'] : []), 'feed-falso']", tr_)),
                 ("existsSync('package.json') ? [] : conexao-propria (forçado falso)", sub1(r"(const BASELINE = \{[\s\S]*?)'feed-falso'\]",
                     r"\1...(existsSync('package.json') ? [] : ['conexao-propria']), 'feed-falso']", tr_)),
                 ("existsSync misto Captura ausente + PaginaVoltaView presente (5º revisor B1)", sub1(r"(const BASELINE = \{[\s\S]*?)'feed-falso'\]",
                     r"\1...(existsSync('ios/p1fast-core/Sources/P1FastCore/CapturaDoCelular.swift') ? [] : existsSync('ios/p1fast-ios/Sources/Views/PaginaVoltaView.swift') ? ['conexao-propria'] : []), 'feed-falso']", tr_)),
                 ("descricao de uma REGRA trocada (6º revisor B1)", sub1(r"(const REGRAS = \{[\s\S]*?descricao: ')", r"\1controle 6 — ", tr_))]
        sem_ancora = [n for n, t in CTL_T if t is None]; CTL_T = [(n, t) for n, t in CTL_T if t is not None]
        # caminho rastreado = o git das 3 pontas, da junção e da ref (o arquivo do app que a trava testa só existe na pista)
        RASTR = sorted(set(RJT) | set(RREF) | set(T['ofi']) | set(T['note']) | set(T['pista']))
        rt = js('trava', {'j': tj_, 'rs': [tr_] + [t for _, t in CTL_T], 'cwd_j': wj, 'cwd_r': wr, 'nomes': NOMES_TRAVA, 'rastreados': RASTR})
        if rt['j_erros']:
            falha(f'trava afrouxada depois da junção: a junção não lê pelos blocos {rt["j_erros"][:3]}')
        else:
            real = rt['rs'][0]; telas_fora = real['telas_fora']
            ok(f'trava ({TRAVA}): blocos avaliados, nada afrouxou depois da junção; tela tirada só com arquivo ausente na ref: '
               f'{[t.split("/")[-1] for t in telas_fora]}') if not real['erros'] else falha(f'trava afrouxada depois da junção: {real["erros"][:3]}')
            DISP[TRAVA] = {l for l in tj_.splitlines() if l.strip() in {f"'{t}'," for t in telas_fora}}
            cegos_t = [n for (n, _), x in zip(CTL_T, rt['rs'][1:]) if not x['erros']]
            # triagem catraca-1b-12: com a avaliação quebrada, os 10 afrouxamentos "reprovavam" pela quebra — não vale
            cegos_t += [f'{n} (só quebrou: {x["erros"][0][:40]})' for (n, _), x in zip(CTL_T, rt['rs'][1:])
                        if x['erros'] and all(str(e).startswith('avaliação:') for e in x['erros'])]
            ok(f'CONTROLE trava: os {len(CTL_T)} afrouxamentos reprovam ('
               + '; '.join(f'{n} → {x["erros"][0][:45]}' for (n, _), x in zip(CTL_T[:3], rt['rs'][1:4])) + '; …)') \
                if not cegos_t and not sem_ancora and len(CTL_T) == 11 else falha(f'CONTROLE trava: régua cega em {cegos_t}; âncora sumiu em {sem_ancora}')
    else:
        ok(f'trava ({TRAVA}): não mudou depois da junção (regra não usada)')
    # 5b) CONTA SOLTA linha por linha: a que entra = a que sai com a conta trocada pela casa única
    CASA_NOMES = {'M_POR_GRAU_LAT', 'mPorGrauLng', 'msParaKmh', 'kmhParaMs'}
    RX_CONTA = re.compile(r'(?<![\w.])3\.6(?!\d)|\b110_?540\b|\b111_?320\b')
    RX_IMP_CASA = re.compile(r"^import \{([^}]+)\} from '(\.\./)+src/domain/(geo|velocidade)\.js';$")
    OPS = set('+-*/%<>=!&|?:')
    # "ainda lá" = a PRÓPRIA regra da trava (GEO_RE e VEL_RE lidos da trava da junção, texto inteiro como ela faz), nunca
    # lista digitada (triagem catraca-1b-7: RX_CONTA largo acusou `RAZAO_LEITOR_ANTIGO = 3.6`, que a trava não acusa)
    def rx_da_trava(nome):
        m = re.search(rf'^const {nome} = /(.+?)/([a-z]*);', txt_de(J, TRAVA), re.M)
        if not m or m.group(2): raise SystemExit(f'FALHA {nome} não lido da trava da junção ({TRAVA}): régua sem fonte')
        return re.compile(m.group(1))
    RX_AINDA = [rx_da_trava('GEO_RE'), rx_da_trava('VEL_RE')]
    def ainda_la(t_):
        for rx in RX_AINDA:
            m = rx.search(t_)
            if m:
                i = t_.rfind('\n', 0, m.start()) + 1; return t_[i:t_.find('\n', m.start()) if '\n' in t_[m.start():] else None].strip()[:45]
        return None
    def eh_import_casa(l):
        m = RX_IMP_CASA.match(l.strip()); return bool(m) and {x.strip() for x in m.group(1).split(',')} <= CASA_NOMES
    def pal(l): return set(re.findall(r'[A-Za-z_$][\w$]*', l)) | set(re.findall(r'(?<![\w.$])\d+(?:\.\d+)?', l))
    def problemas_solta(f, tj, tr):
        a, b = tj.splitlines(), tr.splitlines(); r_ = []; pares = []
        for op, i1, i2, j1, j2 in difflib.SequenceMatcher(None, a, b, autojunk=False).get_opcodes():
            if op == 'equal': continue
            sai = [l for l in a[i1:i2] if l.strip()]; entra = [l for l in b[j1:j2] if l.strip() and not eh_import_casa(l)]
            if len(sai) != len(entra): r_.append(f'{f}: trecho da linha {i1 + 1}: saem {len(sai)}, entram {len(entra)}'); continue
            for s, e in zip(sai, entra):
                if not RX_CONTA.search(s): r_.append(f'{f}: saiu linha que não é conta solta: {s.strip()[:45]!r}')
                elif RX_CONTA.search(e): r_.append(f'{f}: a conta continua na linha nova: {e.strip()[:45]!r}')
                elif not pal(e) & CASA_NOMES: r_.append(f'{f}: linha nova sem a casa única: {e.strip()[:45]!r}')
                else:
                    novos = pal(e) - CASA_NOMES - pal(s)
                    if novos: r_.append(f'{f}: nome/número novo na linha da conta: {sorted(novos)[:3]}')
                    opn = Counter(c for c in e if c in OPS) - Counter(c for c in s if c in OPS)
                    if opn: r_.append(f'{f}: operador novo na linha da conta: {"".join(sorted(opn.elements()))!r}')
                pares.append((s, e))
        if pares:   # 4º revisor B1: pela árvore, a conta trocada na DIREÇÃO certa (×3,6 → msParaKmh, ÷3,6 → kmhParaMs, …)
            for (s, e), x in zip(pares, js('conta', {'pares': [{'s': s, 'e': e} for s, e in pares]})['res']):
                if not x['ok']: r_.append(f'{f}: a linha nova não é a conta trocada pela casa única na direção certa'
                                          f'{" (" + x["erro"] + ")" if x.get("erro") else ""}: {e.strip()[:45]!r}')
        ainda = ainda_la(tr)
        if ainda: r_.append(f'{f}: conta solta ainda lá (regra da trava): {ainda!r}')
        return r_
    SOLTAS_MUD = POR.get('conta', [])
    ruim = [x for f in SOLTAS_MUD for x in problemas_solta(f, txt_de(J, f), txt_de(REF, f))]
    ok(f'contas soltas: {len(SOLTAS_MUD)} arquivo(s), linha por linha só a conta trocada pela casa única (sem nome, número ou operador novo)') \
        if SOLTAS_MUD and not ruim else falha('; '.join(ruim) if ruim else 'contas soltas: nenhum conserto (a trava acusou na junção)')
    def ctl_solta(troca):
        for f in SOLTAS_MUD:
            tr_ = txt_de(REF, f); L = tr_.splitlines()
            i = next((k for k, l in enumerate(L) if pal(l) & CASA_NOMES and not eh_import_casa(l) and troca(l) != l), None)
            if i is not None:
                L[i] = troca(L[i]); return f, problemas_solta(f, txt_de(J, f), '\n'.join(L) + '\n')
        return None, []
    c1 = ctl_solta(lambda l: re.sub(r';\s*$', ' * 1.1;', l, count=1)); c2 = ctl_solta(lambda l: l.replace(' - ', ' + ', 1))
    ok(f'CONTROLE contas soltas: `* 1.1` na linha da casa ({c1[0] and c1[0].split("/")[-1]}) e `-`→`+` ({c2[0] and c2[0].split("/")[-1]}) reprovam') \
        if c1[1] and c2[1] and any('operador novo' in x for x in c2[1]) else falha(f'CONTROLE contas soltas: régua cega (* 1.1 → {c1[1][:1]}; - → + → {c2[1][:1]})')
    f_tv = next((f for f in SOLTAS_MUD if 'kmhParaMs(' in txt_de(REF, f)), None)   # CONTROLE B1 (c-trocada.js do 4º revisor)
    if f_tv:
        tv_ = txt_de(REF, f_tv).replace('kmhParaMs(', '\0').replace('msParaKmh(', 'kmhParaMs(').replace('\0', 'msParaKmh(')
        pr_tv = problemas_solta(f_tv, txt_de(J, f_tv), tv_)
        ok(f'CONTROLE direção da conta: kmhParaMs↔msParaKmh trocados em {f_tv.split("/")[-1]} reprova') if any('direção certa' in x for x in pr_tv) \
            else falha(f'CONTROLE direção da conta: régua cega ({pr_tv[:1]})')
    else: falha('CONTROLE direção da conta: nenhum conserto com kmhParaMs para controlar')
    if SOLTAS_MUD:   # CONTROLE "ainda lá" (dois lados): conversão `* 3.6` e número da Terra deixados acusam; constante nomeada não
        f0 = SOLTAS_MUD[0]; tj0, tr0 = txt_de(J, f0), txt_de(REF, f0)
        acusa = [n for n, extra in [('v * 3.6', 'const _ctlV = v * 3.6;'), ('111320', 'const _ctlG = 111320;')]
                 if any('ainda lá' in x for x in problemas_solta(f0, tj0, tr0 + extra + '\n'))]
        nao = any('ainda lá' in x for x in problemas_solta(f0, tj0, tr0 + 'export const _CTL_RAZAO = 3.6;\n'))
        ok(f'CONTROLE "ainda lá" (regra da trava): `v * 3.6` e `111320` deixados acusam; constante nomeada `= 3.6` não') if len(acusa) == 2 and not nao \
            else falha(f'CONTROLE "ainda lá": régua errada (acusou {acusa}; constante nomeada acusada = {nao})')
    # 5c) COMENTÁRIO (arquivo que documentava canal fora da regra na junção): mesmo código em cada <script>
    RX_SCRIPT = re.compile(r'(<script\b[^>]*>)(.*?)(?=</script)', re.S | re.I)
    RX_MARCA = re.compile(r'<[!/?]?[A-Za-z]*|-->')   # 4º revisor A3: marcas que mudam o modo do leitor de HTML
    def regra_comentario(f, tj, tr):
        if f.endswith(('.js', '.mjs')):
            return [] if js('igual', {'pares': [{'a': tj, 'b': tr, 'tipo': 'module'}]})['res'][0]['igual'] else [f'{f.split("/")[-1]}: o código mudou']
        if not f.endswith(('.html', '.htm')): return [f'{f}: tipo sem regra de comentário (regra nova exigida nesta catraca)']
        sj, sr = RX_SCRIPT.findall(tj), RX_SCRIPT.findall(tr)
        if len(sj) != len(sr): return [f'{f.split("/")[-1]}: nº de <script> mudou ({len(sj)}→{len(sr)})']
        def fora_scr(t): return RX_SCRIPT.sub(lambda m: m.group(1), t)   # 4º revisor A3: byte a byte, <!-- --> também conta
        pr = [] if fora_scr(tj) == fora_scr(tr) else [f'{f.split("/")[-1]}: HTML fora dos <script> mudou']
        idx = [i for i, (a, b) in enumerate(zip(sj, sr)) if a != b]
        def marcas(x): return Counter(m.lower() for m in RX_MARCA.findall(x))
        pr += [f'{f.split("/")[-1]}: <script> nº {i + 1}: marca de HTML mudou ({dict(marcas(sr[i][1]) - marcas(sj[i][1])) or dict(marcas(sj[i][1]) - marcas(sr[i][1]))})'
               for i in idx if marcas(sj[i][1]) != marcas(sr[i][1])]
        pares = [{'a': sj[i][1], 'b': sr[i][1], 'tipo': 'module' if re.search(r'''type\s*=\s*["']?module''', sj[i][0], re.I) else 'script'} for i in idx]
        res = js('igual', {'pares': pares})['res'] if pares else []
        return pr + [f'{f.split("/")[-1]}: <script> nº {i + 1} mudou o código' for i, x in zip(idx, res) if not x['igual']]
    COM_MUD = POR.get('comentario', [])
    ruim = [x for f in COM_MUD for x in regra_comentario(f, txt_de(J, f), txt_de(REF, f))]
    ok(f'comentário: {len(COM_MUD)} arquivo(s) ({", ".join(f.split("/")[-1] for f in COM_MUD)}) — o código de cada <script> é o mesmo da junção, só comentário mudou') \
        if not ruim else falha(f'comentário que não é comentário: {ruim[:3]}')
    cegos_c = []; n_c = 0
    for f in [x for x in COM_MUD if x.endswith(('.html', '.htm'))]:
        tr_ = txt_de(REF, f); m = re.search(r'^([ \t]*//[^\n]*canal[^\n]*)$', tr_, re.M)
        if not m: cegos_c.append(f'{f}: sem linha // com canal para o controle'); continue
        for nome, t in [('createClient', tr_[:m.end()] + "\n    var sbProprio = window.supabase.createClient('u', 'k');" + tr_[m.end():]),
                        ('</script> no comentário', tr_[:m.end()] + " </script><script>fetch('x')</script><script>//" + tr_[m.end():]),
                        ('<!--<script> no fim do //', tr_[:m.end()] + ' <!--<script>' + tr_[m.end():]),
                        ('<!-- x --> depois do 1º </script>', (lambda i: tr_[:i] + '<!-- x -->' + tr_[i:])(tr_.lower().find('</script>') + len('</script>')))]:
            n_c += 1
            if not regra_comentario(f, txt_de(J, f), t): cegos_c.append(f'{f.split("/")[-1]}: {nome}')
    ok(f'CONTROLE comentário: {n_c} estragos (createClient a mais; </script> no comentário; <!--<script> no fim do //; <!-- --> entre scripts) reprovam') if n_c and n_c % 4 == 0 and not cegos_c \
        else falha(f'CONTROLE comentário: régua cega em {cegos_c or "nenhum html para controlar"}')
    # 5d) LAUDO: nada sai; só entra comentário ou aviso no console — o código sem os avisos = o da junção
    def regra_laudo(f, tj, tr):
        if not f.endswith(('.js', '.mjs')): return [f'{f}: laudo pede conserto em arquivo que não é .js/.mjs (regra nova exigida nesta catraca)'], 0
        a, b = tj.splitlines(), tr.splitlines(); pr = []; linhas = []
        for op, i1, i2, j1, j2 in difflib.SequenceMatcher(None, a, b, autojunk=False).get_opcodes():
            if op in ('replace', 'delete'): pr += [f'{f.split("/")[-1]}: saiu {l.strip()[:45]!r}' for l in a[i1:i2] if l.strip()]
            if op in ('replace', 'insert'): linhas += list(range(j1 + 1, j2 + 1))
        x = js('laudo', {'j': tj, 'r': tr, 'linhas': linhas})
        if not x['igual']: pr.append(f'{f.split("/")[-1]}: entrou código além de comentário/aviso no console {x.get("erro", "")}'.strip())
        return pr, x.get('removidas', 0)
    LAU_MUD = POR.get('laudo', []); ruim = []; nav = 0
    for f in LAU_MUD:
        pr, n_ = regra_laudo(f, txt_de(J, f), txt_de(REF, f)); ruim += pr; nav += n_
    ok(f'laudo: {len(LAU_MUD)} arquivo(s) ({", ".join(f.split("/")[-1] for f in LAU_MUD)}) — nada saiu, entraram só comentário e {nav} aviso(s) no console, nomes declarados antes') \
        if not ruim else falha(f'conserto pedido por laudo além de comentário/aviso: {ruim[:3]}')
    CTL_L = [('if pendurado', 'if (a)\n  f();\n', "if (a)\nif (c) console.warn('x');\n  f();\n", False),
             ('else if de aviso + comentário', 'let b, n;\nif (a) f();\n', "let b, n;\nif (a) f();\n// nota\nelse if (!b && n) console.warn(`x ${n}`);\n", True)]
    # T1 (triagem dos casos, 05/11 20h2x): os controles abaixo nascem do arquivo DA REF; se a ref já reprovou na regra do
    # laudo (linha de falha acima), eles herdam o estrago e o «deve passar» sairia como «régua errada» — não se aplicam
    # (a catraca já sai 1 pela falha real); os 2 controles que não dependem da ref seguem obrigatórios.
    CTL_ESPERA = 7
    if LAU_MUD and ruim:
        CTL_ESPERA = 2
        print(f'      CONTROLE laudo sobre a ref: não se aplica — a ref já reprova na regra do laudo ({len(ruim)} problema(s) acima)')
    elif LAU_MUD:
        tj_, tr_ = txt_de(J, LAU_MUD[0]), txt_de(REF, LAU_MUD[0]); L = tr_.splitlines()
        uniq = next((l for l in L if l.strip() and not re.match(r'\s*(//|/\*|\*)', l) and L.count(l) == 1), None)
        CTL_L += [('linha de código tirada', tj_, '\n'.join(x for x in L if x != uniq) + '\n', False),
                  ("if (c) fetch('x')", tj_, tr_ + "if (c) fetch('x');\n", False),
                  ('aviso com ${evil()}', tj_, tr_ + 'console.warn(`${evil()}`);\n', False)]
        i_av = next((k for k, l in enumerate(L) if 'console.warn(`' in l), None)   # 4º revisor A4: nome do aviso declarado antes
        if i_av is not None:
            ind = re.match(r'\s*', L[i_av]).group(0)
            CTL_L += [('aviso com nome inexistente', tj_, '\n'.join(L[:i_av + 1] + [ind + 'console.warn(`[x] ${naoExiste}`);'] + L[i_av + 1:]) + '\n', False),
                      ('aviso repetido com nome declarado', tj_, '\n'.join(L[:i_av + 1] + [L[i_av]] + L[i_av + 1:]) + '\n', True)]
    erradas = [n for n, a, b, passa in CTL_L if (not regra_laudo('controle.js', a, b)[0]) != passa]
    ok(f'CONTROLE laudo: {len([c for c in CTL_L if not c[3]])} estragos reprovam ({", ".join(c[0] for c in CTL_L if not c[3])}); passam: {", ".join(c[0] for c in CTL_L if c[3])}') \
        if not erradas and len(CTL_L) == CTL_ESPERA else falha(f'CONTROLE laudo: régua errada em {erradas} ({len(CTL_L)} casos)')
    # 5e) UNIÃO também na REF (o conserto depois da junção não pode desfazer a união); dispensa = a linha da tela que a
    #     trava aceitou tirar (arquivo ausente na ref)
    RREF_ = arvore(REF); un_ref = []
    for p in UN:
        if not RREF_.get(p): un_ref.append(f'{p}: sumiu'); continue
        fal = uniao_ok(p, blob(RREF_[p]), esperado(p)[1], DISP.get(p, ()))
        if fal: un_ref.append(f'{p.split("/")[-1]}: {fal[0][:70]}')
    ok(f'união conferida também na REF: {len(UN)} arquivo(s); dispensa só a linha da tela que a trava aceitou tirar ({sum(map(len, DISP.values()))})') \
        if not un_ref else falha(f'união na ref: {un_ref[:3]}')
    cegos_u, sem_linha, n_u = [], [], 0
    for p in UN:
        if p == 'package.json' or not RREF_.get(p): continue
        L = blob(RREF_[p]).splitlines(); CL = Counter(L); tri = esperado(p)[1]; lds = lados_de(tri, p); alvo = None
        for lado, base in lds:
            if not T[lado].get(p): continue
            alvo = next((l for l in linhas_novas(lado, base, p) if CL[l] == 1 and l not in DISP.get(p, ()) and l not in EQUIV.get(p, ())
                         and substituta(p, l, lado, base, lds, set(L) - {l}) is None), None)
            if alvo: break
        if alvo is None: sem_linha.append(p.split('/')[-1]); continue
        n_u += 1
        if not uniao_ok(p, '\n'.join(x for x in L if x != alvo) + '\n', tri, DISP.get(p, ())): cegos_u.append(p.split('/')[-1])
    ok(f'CONTROLE união na ref: em {n_u} arquivo(s), tirar da ref uma linha que um lado acrescentou reprova') if n_u and not cegos_u and not sem_linha \
        else falha(f'CONTROLE união na ref: régua cega em {cegos_u}; sem linha para controlar em {sem_linha}')
    # B4 (3º revisor, informativo): o que a pista mudou no iPhone e fica de fora pelo critério (iPhone = oficial)
    ios_p = [p for p in git('diff', '--name-only', B0, PISTA, '--', 'ios/').splitlines() if p and T['pista'].get(p) != RREF_.get(p)]
    print(f'      pelo critério (iPhone = oficial {OFI}), a linha não leva {len(ios_p)} arquivo(s) de ios/ que a pista mudou '
          f'({git("rev-list", "--count", f"{B0}..{PISTA}", "--", "ios/").strip()} commit(s) da pista em ios/ desde a base) — '
          f'ex.: {", ".join(p.split("/")[-1] for p in ios_p[:4])}')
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
    provas_mud =[f for f in mud if f.startswith('tests/') or f.endswith('Tests.cs')]
    menos = [f'{f} ({conta_assert(txt_de(J, f))}→{conta_assert(txt_de(REF, f))})' for f in provas_mud if conta_assert(txt_de(REF, f)) < conta_assert(txt_de(J, f))]
    def anul_de(f, t_):   # 4º revisor M1: .mjs/.js pela árvore (constante/tautologia em contexto booleano); .cs pela regex
        if not f.endswith(('.mjs', '.js')): return conta_anul(t_), {}, {}
        x = js('anuladas', {'txts': [t_]})['res'][0]; return (x['n'] if x['lido'] else None), x.get('ou', {}), x.get('thr', {})
    anul = []
    for f in provas_mud:
        (aj, ouj, thj), (ar, our, thr_) = anul_de(f, txt_de(J, f)), anul_de(f, txt_de(REF, f))
        if aj is None or ar is None or ar > aj: anul.append(f'{f} ({aj}→{ar}{"; não lê" if aj is None or ar is None else ""})')
        ganhou = [f'«{k[:40]}» {ouj[k]}→{our[k]}' for k in ouj if k in our and our[k] > ouj[k]]
        if ganhou: anul.append(f'{f}: asserção da junção ganhou "ou": {ganhou[:2]}')
        caiu = [f'«{k[:40]}» {thj[k]}→{thr_.get(k, 0)}' for k in thj if k in our and thr_.get(k, 0) < thj[k]]
        if caiu: anul.append(f'{f}: asserção da junção perdeu throw: {caiu[:2]}')
    ok(f'provas mudadas depois da junção ({len(provas_mud)}) não perderam asserção nem ganharam asserção anulada') if not menos and not anul \
        else falha(f'prova afrouxada: perdeu asserção {menos}; asserção anulada a mais {anul}')
    if provas_mud:
        t0 = txt_de(REF, provas_mud[0]); t1 = t0 + "\nt('x', true || f());\n// t('y', 1)\n  [Fact(Skip = \"z\")]\n"
        ok('CONTROLE asserção: comentário não conta, `true ||` e `Skip =` contam como anulada') \
            if conta_assert(t1) == conta_assert(t0) + 1 and conta_anul(t1) == conta_anul(t0) + 2 \
            else falha(f'CONTROLE asserção: régua cega (assert {conta_assert(t0)}→{conta_assert(t1)}, anulada {conta_anul(t0)}→{conta_anul(t1)})')
    mjs_mud = [f for f in provas_mud if f.endswith(('.mjs', '.js'))]
    if mjs_mud:   # CONTROLE M1: 4 anuladas a mais pela árvore; o `(m || [''])[0]` legítimo não conta
        t0 = txt_de(REF, mjs_mud[0])
        t1 = t0 + ("\nt('ctl1', 1 || f());\nt('ctl2', !0 || f());\nt('ctl3', f() || 1);\nconst K_ = true;\nt('ctl4', K_ && k());\n"
                   "t('ctl5', (x.match(/a/) || [''])[0] === 'a');\n"
                   "t('ctl6', f(a) || x.length >= 0);\nt('ctl7', f(a) || /(?:)/.test(s));\nt('ctl8', f(a) || s === s);\n"
                   "t('ctl9', f(a) || /^x$/.test(s) || a.b === a.c || x.length > 0);\n")
        n0, n1 = js('anuladas', {'txts': [t0, t1]})['res']
        ok(f'CONTROLE asserção anulada (árvore): `1 ||`, `!0 ||`, `|| 1`, const de topo `K_ = true`, `|| x.length >= 0`, `|| /(?:)/.test(s)` e `|| s === s` contam (+{n1["n"] - n0["n"]}); `(m || [\'\'])[0]`, regex com âncora, a.b === a.c e length > 0 não') \
            if n0['lido'] and n1['lido'] and n1['n'] == n0['n'] + 7 else falha(f'CONTROLE asserção anulada (árvore): régua errada ({n0["n"]} → {n1["n"]})')
        # CONTROLE "ou" por asserção (triagem catraca-1b-12: a régua só via t(nome, condição); a trava usa
        # t(nome, () => { if (X) throw … })) — alvos tirados das provas .mjs da JUNÇÃO (a fonte; não do que mudou): o 1º
        # arquivo com cada formato. Cada mexida TEM de subir só a asserção mexida; a asserção nova com || não conta.
        PROVAS_J = sorted(f for f in RJT if f.startswith('tests/') and f.endswith('.mjs'))
        TX_J = [txt_de(J, f) for f in PROVAS_J]
        XJ = js('anuladas', {'txts': TX_J, 'controle': True})['res']
        alvos = {}
        for f, x in zip(PROVAS_J, XJ):
            for tipo, c in (x.get('ctl') or {}).items():
                if tipo not in alvos: alvos[tipo] = (f, x, c)
        errados = []
        for tipo, campo in (('cond', 'ou'), ('fn_e', 'ou'), ('fn_nunca', 'ou'), ('fn_ret', 'ou'), ('fn_sem', 'thr')):
            if tipo not in alvos: errados.append(f'{tipo}: sem alvo nas provas da junção'); continue
            f, x0, c = alvos[tipo]; x2 = js('anuladas', {'txts': [c['txt']]})['res'][0]
            if not x2['lido']: errados.append(f'{tipo}: o texto mexido não lê ({f})'); continue
            a0, a2 = x0.get(campo, {}), x2.get(campo, {})
            mud_k = [k for k in a0 if (a2.get(k, 0) > a0[k] if campo == 'ou' else a2.get(k, 0) < a0[k])]
            if mud_k != [c['k']]: errados.append(f'{tipo} em {f.split("/")[-1]}: mudou {mud_k[:3]}, esperado [{c["k"][:35]!r}]')
        ok('CONTROLE "ou" por asserção: `|| g()` na condição, `&& g()` na guarda que lança, guarda trocada por `x.length < 0`, `return` '
           'no corpo e guarda tirada são acusados só na asserção mexida; asserção nova com || não conta '
           f'({", ".join(sorted({a[0].split("/")[-1] for a in alvos.values()}))})') if not errados \
            else falha(f'CONTROLE "ou" por asserção: régua errada {errados[:3]}')
    prova_mudada = next((f for f in mud if classe(f) == 'prova'), None)
    ok(f'CONTROLE contas soltas: o diff de {prova_mudada} julgado como conta solta reprova') \
        if prova_mudada and problemas_solta(prova_mudada, txt_de(J, prova_mudada), txt_de(REF, prova_mudada)) \
        else falha('CONTROLE contas soltas: régua cega (diff que não é de conta passou)')
    rc_tr, saida_ref = roda(wr, f'node {TRAVA}'); intacta(wr, 'trava')
    # 4º revisor B2: trava que QUEBRA também reprova — saída 0, placar "N ok / 0 fail" igual às linhas ✓, e toda ✓ da junção
    # continua ✓ na ref. Medido 05/11 (trava na junção 44 ok / 7 fail, na linha 44 ok / 0 fail): a trava só imprime ✓ do
    # que passa e ✗ do que falha; a conta consertada some do ✗ sem virar ✓ — por isso a régua é "✓ da junção ⊆ ✓ da ref"
    def julga_trava(rc, out, out_j):
        L = out.splitlines(); okl = [l for l in L if l.startswith('✓')]; xl = [l for l in L if l.startswith('✗')]; pr = []
        if rc != 0: pr.append(f'saída {rc}')
        if xl: pr.append(f'reprovação: {xl[:2]}')
        m = re.search(r'^(\d+) ok / (\d+) fail$', out, re.M)
        if not m: pr.append('sem placar "N ok / M fail"')
        elif int(m.group(2)) or int(m.group(1)) != len(okl): pr.append(f'placar {m.group(0)!r} × {len(okl)} linha(s) ✓')
        so = set(okl); sumiu = [l for l in out_j.splitlines() if l.startswith('✓') and l not in so]
        if sumiu: pr.append(f'{len(sumiu)} ✓ da junção sumiram: {sumiu[0][:60]!r}')
        return pr
    pr_tr = julga_trava(rc_tr, saida_ref, saida_trava)
    ok(f'trava de arquitetura na ref: saída 0, {len([l for l in saida_ref.splitlines() if l.startswith("✓")])} ✓ e 0 ✗, placar coerente, toda ✓ da junção continua') \
        if not pr_tr else falha(f'trava de arquitetura na ref: {pr_tr[:3]}')
    Lr = saida_ref.splitlines(); i_ok = next((k for k, l in enumerate(Lr) if l.startswith('✓')), None)
    c_a = julga_trava(1, saida_ref, saida_trava); c_b = []
    if i_ok is not None:
        t_b = re.sub(r'^(\d+) ok / 0 fail$', lambda m: f'{int(m.group(1)) - 1} ok / 0 fail', '\n'.join(Lr[:i_ok] + Lr[i_ok + 1:]), flags=re.M)
        c_b = julga_trava(rc_tr, t_b, saida_trava)
    ok('CONTROLE trava na ref: saída 1 sem ✗ reprova; uma ✓ da junção a menos (placar acertado) reprova') \
        if c_a and any('sumiram' in x for x in c_b) else falha(f'CONTROLE trava na ref: régua cega (saída 1 → {c_a}; ✓ a menos → {c_b})')
    # 6) smoke prova por prova: reprovou na ref = herdada (reprova em cada ponta que tem a prova) ou FALHA
    rr = reprovados(wr); intacta(wr, 'smoke')
    # 6a) triagem catraca-1b-12 (nome trocado + afrouxado passava fora da trava): em TODA prova do smoke, toda asserção
    #     que passou na junção (linha «✓ nome» ou «ok  nome») continua passando na ref; número medido → #
    def passou(out): return {re.sub(r'\d+', '#', m.group(1).strip()) for m in re.finditer(r'^\s*(?:✓|ok)\s+(.+)$', out, re.M)}
    sumiu_ok = []; ITJ = itens_smoke(wj); ITR = set(itens_smoke(wr))
    for c in ITJ:
        if c not in ITR: sumiu_ok.append(f'{arq_da_prova(c) or c}: a prova da junção saiu do smoke'); continue
        if (wj, c) not in SAIDA or (wr, c) not in SAIDA: sumiu_ok.append(f'{arq_da_prova(c) or c}: sem saída guardada'); continue
        x_ = sorted(passou(SAIDA[(wj, c)][1]) - passou(SAIDA[(wr, c)][1]))
        if x_: sumiu_ok.append(f'{(arq_da_prova(c) or c).split("/")[-1]}: {len(x_)} asserção(ões) que passavam sumiram ({x_[0][:60]!r})')
    n_pass = sum(len(passou(SAIDA[(wj, c)][1])) for c in ITJ if (wj, c) in SAIDA)
    ok(f'asserções que passavam na junção continuam passando na ref: {n_pass} em {len(ITJ)} prova(s) do smoke') if not sumiu_ok and n_pass \
        else falha(f'asserção que passava na junção sumiu na ref: {sumiu_ok[:3]}{"" if n_pass else " (nenhuma asserção lida na junção: régua cega)"}')
    # CONTROLE: tirar da saída da ref uma asserção que passou na junção acusa; trocar os números da saída não
    alvo_c = next((c for c in ITJ if (wr, c) in SAIDA and (wj, c) in SAIDA and passou(SAIDA[(wj, c)][1]) & passou(SAIDA[(wr, c)][1])), None)
    if alvo_c:
        oj, or_ = SAIDA[(wj, alvo_c)][1], SAIDA[(wr, alvo_c)][1]
        l1 = next(l for l in or_.splitlines() if re.match(r'^\s*(?:✓|ok)\s+', l) and re.sub(r'\d+', '#', re.sub(r'^\s*(?:✓|ok)\s+', '', l).strip()) in passou(oj))
        c1 = passou(oj) - passou('\n'.join(l for l in or_.splitlines() if l != l1))
        c2 = (passou(oj) - passou(re.sub(r'\d', '7', or_))) == (passou(oj) - passou(or_))
        ok(f'CONTROLE asserções que passavam: uma a menos na ref ({(arq_da_prova(alvo_c) or alvo_c).split("/")[-1]}) acusa; números trocados, não') if c1 and c2 \
            else falha(f'CONTROLE asserções que passavam: régua errada (uma a menos → {sorted(c1)[:1]}; números trocados iguais → {c2})')
    else: falha('CONTROLE asserções que passavam: nenhuma prova com asserção nos dois lados (régua sem alvo)')
    # 6c) 6º revisor M1: o "ou"/throw por asserção comparava pelo NOME literal — nome trocado (const N = 'x'; t(N, …), 'x' + '')
    #     ou a mesma asserção repetida debaixo de um if escapava. Agora: toda asserção t() de prova .mjs/.js mudada depois da
    #     junção que PASSOU na junção tem na ref o MESMO texto, o mesmo número de vezes. Os consertos legítimos só mexem no
    #     que a fonte acusou (o que falhava na junção). Asserção sem nome literal, ou prova fora do smoke: tudo vale.
    from collections import Counter as _Ct
    def nome_rx(k): return re.compile('.*?'.join(re.escape(p_) for p_ in re.sub(r'\d+', '#', k).split('${}')) + r'(?:\s.*)?')
    def src_de(t_):
        x = js('anuladas', {'txts': [t_]})['res'][0]; return x.get('src') if x.get('lido') else None
    def mexeu(f, nomes, sj, sr):
        r_ = []; cr = _Ct((s_['k'], s_['src']) for s_ in sr); porK = {}
        for s_ in sj: porK.setdefault(s_['k'], []).append(s_['src'])
        for k, srcs in porK.items():
            if not (nomes is None or k is None or any(nome_rx(k).fullmatch(n_) for n_ in nomes)): continue
            if k is None:
                cj_ = _Ct(srcs); falt = [x for x in cj_ if cr[(None, x)] < cj_[x]]
                if falt: r_.append(f'{f.split("/")[-1]}: asserção sem nome literal mudou ({falt[0][:50]!r})')
            elif sorted(srcs) != sorted(s_['src'] for s_ in sr if s_['k'] == k):
                r_.append(f'{f.split("/")[-1]}: «{k[:50]}» passava na junção e mudou na ref')
        return r_
    def vale_de(f, nomes, sj): return [k for k in {s_['k'] for s_ in sj} if nomes is None or k is None or any(nome_rx(k).fullmatch(n_) for n_ in nomes)]
    mex6 = []; n_alvo6 = 0; alvo6 = None
    for f in [f for f in provas_mud if f.endswith(('.mjs', '.js'))]:
        cs = [c for c in ITJ if arq_da_prova(c) == f and (wj, c) in SAIDA]
        nomes = set().union(*[passou(SAIDA[(wj, c)][1]) for c in cs]) if cs else None
        sj, sr = src_de(txt_de(J, f)), src_de(txt_de(REF, f))
        if sj is None or sr is None: mex6.append(f'{f}: não lê'); continue
        mex6 += mexeu(f, nomes, sj, sr); vk = vale_de(f, nomes, sj); n_alvo6 += len(vk)
        if alvo6 is None and nomes:
            for k in vk:
                um = [s_['src'] for s_ in sr if s_['k'] == k]
                if k and len(um) == 1 and um[0][2:3] in "'\"" and '\\' not in um[0] and um[0].count(um[0][2]) >= 2:
                    alvo6 = (f, nomes, sj, sr, k, um[0]); break
    ok(f'asserções que passavam na junção têm o mesmo texto na ref: {n_alvo6} nome(s) em {len([f for f in provas_mud if f.endswith((".mjs", ".js"))])} prova(s) mudada(s)') \
        if not mex6 and n_alvo6 else falha(f'prova afrouxada: asserção que passava mudou na ref {mex6[:3]}{"" if n_alvo6 else " (nenhum nome que passava: régua sem alvo)"}')
    # CONTROLE 6c: nome trocado por const e a mesma asserção repetida debaixo de um if acusam; asserção nova não
    if alvo6:
        f, nomes, sj, sr, k, s0 = alvo6; tR = txt_de(REF, f); q = s0[2]; fim = s0.index(q, 3) + 1
        t_const = f'const NOME_CTL_6 = {s0[2:fim]};\n' + tR.replace(s0, 't(NOME_CTL_6' + s0[fim:], 1)
        t_dup = tR + f'\nif (process.env.CTL_NUNCA_6) {s0};\n'
        t_novo = tR + "\nt('ctl-novo-6', a || b);\n"
        base6 = len(mexeu(f, nomes, sj, sr))
        c_ = [len(mexeu(f, nomes, sj, src_de(t_))) > base6 for t_ in (t_const, t_dup, t_novo)]
        ok(f'CONTROLE texto da asserção: nome por const e asserção repetida debaixo de if acusam; asserção nova não ({f.split("/")[-1]})') \
            if c_ == [True, True, False] else falha(f'CONTROLE texto da asserção: régua errada (const, repetida, nova) = {c_}')
    else: falha('CONTROLE texto da asserção: nenhuma asserção que passava com nome literal simples (régua sem alvo)')
    # 6b) 6º revisor M1, a classe toda: trocar a ENTRADA da asserção fora do t() (const lida = outra coisa), afrouxar um ajudante
    #     ou renomear não pode esconder estrago no código. As provas da JUNÇÃO, sem mudança, rodam sobre o código da ref —
    #     cópia «híbrida» = ref com a pasta tests/ da junção; toda asserção que passou na junção continua passando.
    T_mud = [f for f in mud if f.startswith('tests/')]
    if T_mud:
        wh = copia('hibrida', REF); rc_h, o_h = roda(wh, f'git checkout {J} -- tests')
        if rc_h: falha(f'híbrida: não pôs as provas da junção na cópia da ref ({o_h.strip()[-120:]})')
        else:
            arqs = {arq_da_prova(c) for c in ITJ}
            alvo_h = [c for c in ITJ if arq_da_prova(c) in T_mud] if all(f in arqs for f in T_mud) else list(ITJ)
            SH = {c: roda(wh, c) for c in alvo_h}
            caiu6 = []
            for c in alvo_h:
                x_ = sorted(passou(SAIDA[(wj, c)][1]) - passou(SH[c][1])) if (wj, c) in SAIDA else ['sem saída da junção']
                if x_: caiu6.append(f'{(arq_da_prova(c) or c).split("/")[-1]}: {len(x_)} ({x_[0][:60]!r})')
            n_h = sum(len(passou(SAIDA[(wj, c)][1])) for c in alvo_h if (wj, c) in SAIDA)
            ok(f'provas da junção sobre o código da ref: {len(alvo_h)} prova(s), as {n_h} asserções que passavam continuam passando') \
                if not caiu6 and n_h else falha(f'prova da junção sobre o código da ref: asserção que passava falha {caiu6[:3]}{"" if n_h else " (régua sem alvo)"}')
            # CONTROLE 6b: createClient( plantado numa TELA da trava da junção (que existe na ref) faz uma ✓ da junção cair
            c_tr = next((c for c in alvo_h if arq_da_prova(c) == TRAVA), None)
            mT = re.search(r"const TELAS = \[\n([\s\S]*?)\n\];", txt_de(J, TRAVA))
            tela_c = next((t_ for t_ in (re.findall(r"^\s*'([^']+)',", mT.group(1), re.M) if mT else []) if os.path.exists(os.path.join(wh, t_))), None)
            if c_tr and tela_c and (wj, c_tr) in SAIDA:
                with open(os.path.join(wh, tela_c), 'a') as fh: fh.write('\ncreateClient(\n')
                import shlex as _shx
                o_c = roda(wh, c_tr)[1]; roda(wh, f'git checkout -- {_shx.quote(tela_c)}')
                o_d = roda(wh, c_tr)[1]
                ok(f'CONTROLE híbrida: createClient( em {tela_c.split("/")[-1]} derruba ✓ da junção; desfeito, volta') \
                    if (passou(SAIDA[(wj, c_tr)][1]) - passou(o_c)) and not (passou(SAIDA[(wj, c_tr)][1]) - passou(o_d)) \
                    else falha('CONTROLE híbrida: régua cega (estrago plantado não derrubou ✓, ou desfeito não voltou)')
            else: falha(f'CONTROLE híbrida: sem alvo (trava {c_tr}, tela {tela_c})')
    else: ok('provas da junção sobre o código da ref: nenhuma prova de tests/ mudou depois da junção (regra não usada)')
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
    intacta(wr, 'smoke prova por prova')
    ok('a cópia da ref ficou como nasceu depois de rodar o código dela (pacote, teste do notebook, trava, smoke)') if not MEXIDAS \
        else falha(f'o código da ref mexeu na própria cópia: {MEXIDAS[:3]}')
    NASCEU[wj] = estado_copia(wj); m0 = len(MEXIDAS); open(os.path.join(wj, 'package.json'), 'a').write('\n'); intacta(wj, 'controle 1')
    open(os.path.join(wj, 'tests', 'controle-intacta.tmp'), 'w').write('x'); roda(wj, 'git checkout -q -- package.json'); intacta(wj, 'controle 2')
    c_int = len(MEXIDAS) - m0; del MEXIDAS[m0:]; os.remove(os.path.join(wj, 'tests', 'controle-intacta.tmp')); intacta(wj, 'controle 3')
    ok('CONTROLE cópia intacta: arquivo do git mexido e arquivo novo são acusados; desfeitos, não') if c_int == 2 and len(MEXIDAS) == m0 \
        else falha(f'CONTROLE cópia intacta: régua errada ({c_int} acusação(ões) de 2; depois de desfeito {len(MEXIDAS) - m0})')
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
        NC = teste_net(wr, 'controle-cs'); net_c, arqs_c = NC['placar'], NC['arqs']; roda(wr, 'git checkout -q -- .')
        mordeu = [f for f in testes_mud if f in arqs_c]
        CONTROLADAS.update(mordeu)
        ok(f'CONTROLE .cs: painel demo em F0 derruba o teste do notebook ({net_c and net_c[0]} falha em {mordeu})') if net_c and net_c[0] > 0 and NC['rc'] != 0 and mordeu \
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
