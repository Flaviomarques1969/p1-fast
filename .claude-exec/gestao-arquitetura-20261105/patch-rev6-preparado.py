#!/usr/bin/env python3
# Conserto da catraca do item 1b pelo 6º revisor (M1 + a classe dele; B1). Aplica trocas EXATAS (cada âncora 1 vez).
import sys
p = sys.argv[1]
s = open(p).read()
trocas = []

# --- JS (modo anuladas): guardar o texto de cada asserção t(), com a chave (null = nome não literal)
trocas.append(("    const OU = {}, THR = {}, CD = {}, FN = {};",
               "    const OU = {}, THR = {}, CD = {}, FN = {}, SRC = [];"))
trocas.append(("        const k = chave(x.arguments[0]);\n",
               "        const k = chave(x.arguments[0]);\n"
               "        SRC.push({ k, src: txt.slice(x.start, x.end) });   // 6º revisor M1: o texto de cada asserção, nome literal ou não\n"))
trocas.append(("    return { n, lido: true, ou: OU, thr: THR, ctl };",
               "    return { n, lido: true, ou: OU, thr: THR, ctl, src: SRC };"))

# --- JS (comparar da trava): 6º revisor B1 — a regra inteira, não só a conta
trocas.append(("      else if (String(R.REGRAS[k].contar) !== String(J.REGRAS[k].contar)) e.push(`REGRAS ${k}: a conta mudou`);\n",
               "      else if (String(R.REGRAS[k].contar) !== String(J.REGRAS[k].contar)) e.push(`REGRAS ${k}: a conta mudou`);\n"
               "      else {   // 6º revisor B1: a regra inteira — as mesmas chaves, cada valor igual, nenhuma com get/set\n"
               "        const a = J.REGRAS[k], b = R.REGRAS[k], dsc = Object.getOwnPropertyDescriptors(b);\n"
               "        if (Object.keys(a).sort().join('|') !== Object.keys(b).sort().join('|') || Object.values(dsc).some((d) => d.get || d.set)\n"
               "            || Object.keys(a).some((q) => String(b[q]) !== String(a[q]))) e.push(`REGRAS ${k}: a regra mudou além da conta`);\n"
               "      }\n"))

# --- Python: 11º afrouxamento do CONTROLE trava (descricao trocada, sem palavra nova) e a contagem
trocas.append(("""                     r"\\1...(existsSync('ios/p1fast-core/Sources/P1FastCore/CapturaDoCelular.swift') ? [] : existsSync('ios/p1fast-ios/Sources/Views/PaginaVoltaView.swift') ? ['conexao-propria'] : []), 'feed-falso']", tr_))]""",
               """                     r"\\1...(existsSync('ios/p1fast-core/Sources/P1FastCore/CapturaDoCelular.swift') ? [] : existsSync('ios/p1fast-ios/Sources/Views/PaginaVoltaView.swift') ? ['conexao-propria'] : []), 'feed-falso']", tr_)),
                 ("descricao de uma REGRA trocada (6º revisor B1)", sub1(r"(const REGRAS = \\{[\\s\\S]*?descricao: ')", r"\\1controle 6 — ", tr_))]"""))
trocas.append(("if not cegos_t and not sem_ancora and len(CTL_T) == 10",
               "if not cegos_t and not sem_ancora and len(CTL_T) == 11"))

# --- Python: 6c (texto das asserções que passavam) + 6b (provas da junção sobre o código da ref), depois da 6a
ANC_6 = "    else: falha('CONTROLE asserções que passavam: nenhuma prova com asserção nos dois lados (régua sem alvo)')\n"
NOVO_6 = ANC_6 + r'''    # 6c) 6º revisor M1: o "ou"/throw por asserção comparava pelo NOME literal — nome trocado (const N = 'x'; t(N, …), 'x' + '')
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
'''
trocas.append((ANC_6, NOVO_6))

for a, b in trocas:
    n = s.count(a)
    if n != 1: raise SystemExit(f'âncora {n}x (esperado 1): {a[:90]!r}')
    s = s.replace(a, b, 1)
open(p, 'w').write(s)
print(f'{len(trocas)} trocas aplicadas')
