# Embute dados-voltas.json nas páginas de gráficos e replay (templates em code/*.tpl.html → pasta da obra).
# Gráficos não precisam da série das sessões; o replay não precisa da nuvem de G nem do delta por metro.
import json, os, copy
PASTA = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
D = json.load(open(os.path.join(PASTA, 'dados-voltas.json')))
gr = copy.deepcopy(D); gr.pop('sessoes')
rp = copy.deepcopy(D); rp.pop('interrompidas', None)   # o replay já mostra a parada pela sessão inteira
for v in rp['voltas']: v.pop('nuvemG', None); v.pop('delta', None)
for nome, dados in (('graficos', gr), ('replay', rp)):
    tpl = open(os.path.join(PASTA, 'code', f'{nome}.tpl.html')).read()
    assert tpl.count('/*__DADOS__*/null') == 1, nome
    js = json.dumps(dados, ensure_ascii=False, separators=(',', ':'))
    assert '</script' not in js
    out = os.path.join(PASTA, f'{nome}-voltas-bubi-20261031.html')
    open(out, 'w').write(tpl.replace('/*__DADOS__*/null', js))
    print(out, os.path.getsize(out), 'bytes')
