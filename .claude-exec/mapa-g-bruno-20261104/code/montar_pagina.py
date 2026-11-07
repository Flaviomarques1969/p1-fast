# Junta pontos.json + analise.json e embute na página (code/mapa-g.tpl.html → mapa-g-bruno-20261104.html).
import json, os, math
B = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
P = json.load(open(os.path.join(B, 'pontos.json'))); A = json.load(open(os.path.join(B, 'analise.json')))
def suav(a, n=2): return [sum(a[max(0, i-n):i+n+1]) / len(a[max(0, i-n):i+n+1]) for i in range(len(a))]
FC = {'freio': 'f', 'freiocurva': 'c', 'curva': 'k', 'saida': 's', 'reta': 'r'}
D = {'passoM': 2, 'trechos': P['trechos'], 'envelope': A['envelope'], 'latMax': A['latMaxDemonstrado'], 'freioEnv': A['freioEnvDemonstrado'],
     'curvas': A['curvas'], 'resumo': A['resumo'], 'estAlvoFreioG': A['estAlvoFreioG'], 'ganhoMedidoV3S': A['ganhoMedidoV3S'], 'voltas': []}
for v, a in zip(P['voltas'], A['voltas']):
    assert v['id'] == a['id']
    D['voltas'].append({'id': v['id'], 'n': v['n'], 'inicio': v['inicio'], 'tempoS': v['tempoGpsS'], 'tempoCerebroS': v['tempoCerebroS'], 'entrouBox': v['entrouBox'],
        'tempoPorFaseS': a['tempoPorFaseS'], 'freioPicoCru': a['freioPicoCru'], 'latPicoCru': a['latPicoCru'],
        't': v['t'], 'kmh': v['kmh'], 'gl': [round(x, 3) for x in suav(v['gl'])], 'ga': [round(x, 3) for x in suav(v['ga'])],
        'uso': [round(x, 2) for x in a['uso']], 'fase': ''.join(FC[f] for f in a['fase']), 'lat': v['lat'], 'lng': v['lng']})
tpl = open(os.path.join(B, 'code', 'mapa-g.tpl.html')).read()
assert tpl.count('/*__DADOS__*/null') == 1
js = json.dumps(D, ensure_ascii=False, separators=(',', ':')); assert '</script' not in js
out = os.path.join(B, 'mapa-g-bruno-20261104.html'); open(out, 'w').write(tpl.replace('/*__DADOS__*/null', js))
print(out, os.path.getsize(out), 'bytes')
