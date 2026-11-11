import json, sys, collections
d = json.load(open(sys.argv[1]))
L = d['leituras']
print('janela', d['janela'], '| leituras', len(L))
for prop in ('larga', 'media', 'tv'):
    ls = [x for x in L if x['prop'] == prop]
    if not ls: continue
    fm = [x['folgaMin'] for x in ls if x.get('folgaMin') is not None]
    print(f"== {prop}: {len(ls)} leituras, com defeito {sum(1 for x in ls if x['ruins'])}, freada {sorted(set(x['css'] for x in ls))}, escala {sorted(set(x['escala'] for x in ls))}, folgaMin {min(fm) if fm else None}")
    print('   caixas:', sorted(set(x.get('caixas', '') for x in ls))[:3])
    print('   quadros:', sorted(set(json.dumps(x.get('quadros', {})) for x in ls)))
    letra = {}
    for x in ls:
        for k, v in (x.get('letra') or {}).items():
            letra[k] = min(letra.get(k, 99), v)
    print('   menor letra por caixa (px de desenho):', letra)
    print('   a feita nas 3 peças (pontos laranja em A / em B / colunas laranja na faixa):', collections.Counter(str(x.get('feitaPecas')) for x in ls).most_common())
    print('   nomes postos/pontos:', sorted(set(json.dumps(x.get('nomes', {})) for x in ls)), '| lugar do nome do ideal:', collections.Counter(str(x.get('ideal')) for x in ls).most_common())
    cont = collections.Counter(); ex = {}
    for x in ls:
        a = x.get('achados') or {}
        for campo, itens in a.items():
            if not itens: continue
            for it in (itens if isinstance(itens, list) else [itens]):
                chave = campo + ' | ' + ' '.join(str(it).split(' ')[:7])
                cont[chave] += 1
                ex.setdefault(chave, (x['curva'], x['feita'], campo, str(it)))
    for k, n in cont.most_common(40):
        print(f"  {n:2d}x [{ex[k][2]}] {ex[k][3][:210]}   [curva {ex[k][0]} feita {ex[k][1]}]")
print('== por modo (botões «5 melhores» | «5 últimas»)')
for prop in ('larga', 'media', 'tv'):
    for modo in ('os dois', 'só 5 melhores', 'só 5 últimas'):
        ls = [x for x in L if x['prop'] == prop and x.get('modo') == modo]
        if not ls: continue
        sm = sum(len((x.get('achados') or {}).get('semMelhor') or []) for x in ls)
        me = sum(len((x.get('achados') or {}).get('modoErrado') or []) for x in ls)
        print(f"  {prop:5s} {modo:14s}: {len(ls):3d} leituras, com defeito {sum(1 for x in ls if x['ruins'])}, semMelhor {sm}, modoErrado {me}, coluna mostrou {sorted(set(str(x.get('vendo')) for x in ls))}, botões no alto {sorted(set(str(x.get('botoesTopo')) for x in ls))[:3]}")
    semModo = [x for x in L if x['prop'] == prop and not x.get('modo')]
    if semModo: print(f"  {prop}: {len(semModo)} leitura(s) SEM modo (régua antiga?)")
    erros = [x for x in L if x['prop'] == prop and x.get('erro')]
    for x in erros: print('   ERRO', x['curva'], x.get('modo'), x['erro'])
print('== clique único (o único ligado não desliga)')
for c in d.get('cliqueUnico', []):
    print(' ', c['prop'], '| de', c['de'], '| clicou', c['clicou'], '| ficou', c['ficou'], '| botões', c['botoes'])
if not d.get('cliqueUnico'): print('  (sem leitura de clique único)')
print('== controles')
for c in d['controles']:
    print(' ', c['prop'], '|', c['nome'], '| limpaAntes', c['limpaAntes'], '| acusou', c['acusou'], '| depois', c['depois'], '|', c['erro'] or '')
print('== feita5')
for f in d.get('feita5', []):
    print(' ', json.dumps(f, ensure_ascii=False)[:700])
print('== leitura3 (pior caso da coluna da direita)')
for f in d.get('leitura3', []):
    print(' ', json.dumps(f, ensure_ascii=False)[:700])
print('== denso (dia de pista sintético, 30 passagens)')
if d.get('densoErro'): print('  ERRO', d['densoErro'][:600])
for prop in ('larga', 'media', 'tv'):
    ls = [x for x in d.get('denso', []) if x['prop'] == prop]
    if not ls: continue
    print(f"  {prop}: {len(ls)} leituras, com defeito {sum(1 for x in ls if x['ruins'])}, botões {sorted(set(x['botoes'] for x in ls))} em {sorted(set(x['linhasBotoes'] for x in ls))} linha(s), pontos A {sorted(set(x['pontosA'] for x in ls))} B {sorted(set(x['pontosB'] for x in ls))}, colunas {sorted(set(x['colunas'] for x in ls))}, tabela densa {sorted(set(x['denso'] for x in ls))}, folgaMin {min([x['folgaMin'] for x in ls if x['folgaMin'] is not None] or [None])}")
    letra = {}
    for x in ls:
        for k, v in (x.get('letra') or {}).items(): letra[k] = min(letra.get(k, 99), v)
    print('     menor letra:', letra, '| quadros', sorted(set(json.dumps(x.get('quadros', {})) for x in ls)))
    for modo in ('os dois', 'só 5 melhores', 'só 5 últimas'):
        lm = [x for x in ls if x.get('modo') == modo]
        if lm: print(f"     {modo:14s}: {len(lm)} leituras, com defeito {sum(1 for x in lm if x['ruins'])}, coluna mostrou {sorted(set(str(x.get('vendo')) for x in lm))}, pontos A {sorted(set(x['pontosA'] for x in lm))} B {sorted(set(x['pontosB'] for x in lm))}, colunas {sorted(set(x['colunas'] for x in lm))}")
    print('     a feita nas 3 peças (A / B / faixa):', collections.Counter(str(x.get('feitaPecas')) for x in ls).most_common(), '| feita mostrada = a pedida em', sum(1 for x in ls if str(x.get('feitaPedida')) == str(x['feita'])), 'de', len(ls))
    for x in ls: print('      ', (x['curva'] or '')[:22].ljust(22), 'feita', x['feita'], '| peças', x.get('feitaPecas'), '| nomes A', x.get('nomesA'), '/', x['pontosA'], '| nomes B', x.get('nomesB'), '/', x['pontosB'], '| ideal:', x.get('ideal'))
    cont = collections.Counter(); ex = {}
    for x in ls:
        for campo, itens in (x.get('achados') or {}).items():
            if not itens: continue
            for it in (itens if isinstance(itens, list) else [itens]):
                chave = campo + ' | ' + ' '.join(str(it).split(' ')[:6]); cont[chave] += 1; ex.setdefault(chave, (x['curva'], x['feita'], campo, str(it)))
    for k, n in cont.most_common(30):
        print(f"     {n:2d}x [{ex[k][2]}] {ex[k][3][:200]}   [{ex[k][0]} feita {ex[k][1]}]")
