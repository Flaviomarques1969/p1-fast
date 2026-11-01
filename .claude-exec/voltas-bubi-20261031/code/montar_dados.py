# Monta dados-voltas.json (eixo comum = metros da melhor volta) e numeros.json (os números da análise, com a regra).
# Fonte: dados-brutos.json (code/preparar.mjs sobre fonte/*.json da nuvem). Só leitura de fonte.
import json, bisect, os
PASTA = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
B = json.load(open(os.path.join(PASTA, 'dados-brutos.json')))
V, S, TR = B['voltas'], B['sessoes'], B['trechos']
rot = {(0,1):'S2V1',(1,1):'S2V1'}
nomes_volta = []
for v in V:
    sess = v['sessao']
    v['id'] = f"{'manha' if sess < 2 else 'tarde'}-{v['n']}"
    v['rotulo'] = f"Volta {v['n']} · {v['inicio'][:5].replace(':','h')}" if sess == 1 else f"Volta {v['n']} · {v['inicio'][:5].replace(':','h')}"
# IDs claros: manhã (saída 11h19) voltas 1-4; tarde (saída 13h35) volta 1
for v in V:
    v['saida'] = '11h19' if v['sessao'] == 1 else '13h35'
    v['entrouBox'] = (v['sessao'] == 1 and v['n'] == 4)
best = min((v for v in V if not v['entrouBox']), key=lambda v: v['tempoS'])

def mono(pts):
    out, mx = [], -1
    for q in pts:
        if q['p'] > mx: out.append(q); mx = q['p']
    return out
def interp(xs, ys, x):
    i = bisect.bisect_left(xs, x)
    if i <= 0: return ys[0]
    if i >= len(xs): return ys[-1]
    x0, x1 = xs[i-1], xs[i]; y0, y1 = ys[i-1], ys[i]
    if y0 is None or y1 is None: return y0 if y1 is None else y1
    f = (x - x0) / (x1 - x0) if x1 != x0 else 0
    return y0 + (y1 - y0) * f

mb = mono(best['pts'])
bd = [q['d'] for q in mb]; bp = [q['p'] for q in mb]
L = bd[-1] + (best['distM'] - bd[-1]) if best['distM'] else bd[-1]
PASSO = 5
grade = [k * PASSO for k in range(int(bd[-1] // PASSO) + 1)]
p_ref = [interp(bd, bp, x) for x in grade]
saida = {'passoM': PASSO, 'grade': grade, 'melhor': best['id'], 'voltas': [], 'trechos': [], 'sessoes': []}
for t in TR:
    saida['trechos'].append({'nome': t['nome'], 'tipo': t['tipo'], 'deM': round(interp(bp, bd, t['de']), 1), 'ateM': round(interp(bp, bd, t['ate']), 1) if t['ate'] < 1 else round(bd[-1], 1), 'apice': t['apice']})
for v in V:
    m = mono(v['pts'])
    ps = [q['p'] for q in m]
    col = lambda k: [q[k] for q in m]
    tt, kk, la, ln, gl, ga = col('t'), col('kmh'), col('lat'), col('lng'), col('gl'), col('ga')
    temG = any(x is not None for x in gl)
    o = {'id': v['id'], 'saida': v['saida'], 'n': v['n'], 'inicio': v['inicio'], 'tempoS': v['tempoS'], 'setoresS': v['setoresS'], 'entrouBox': v['entrouBox'],
         'distM': v['distM'], 'picosG': v['picosG'], 'trechos': v['trechos'], 'sessao': v['sessao'], 'inicioRelS': round((v['inicioT'] - S[v['sessao']]['t0']) / 1000, 3),
         't': [round(interp(ps, tt, p), 3) for p in p_ref], 'kmh': [round(interp(ps, kk, p), 1) for p in p_ref],
         'lat': [round(interp(ps, la, p), 6) for p in p_ref], 'lng': [round(interp(ps, ln, p), 6) for p in p_ref],
         'gl': [round(interp(ps, gl, p), 3) for p in p_ref] if temG else None, 'ga': [round(interp(ps, ga, p), 3) for p in p_ref] if temG else None}
    # G cru da volta (nuvem do círculo): 10 Hz
    if temG:
        nuvem, ult = [], -1
        for q in v['pts']:
            if q['gl'] is not None and q['t'] - ult >= 0.1: nuvem.append([q['gl'], q['ga']]); ult = q['t']
        o['nuvemG'] = nuvem
    saida['voltas'].append(o)
# delta para a melhor (s) em cada ponto
tb = next(o for o in saida['voltas'] if o['id'] == best['id'])['t']
for o in saida['voltas']: o['delta'] = [round(a - b, 3) for a, b in zip(o['t'], tb)]
# volta que NÃO fechou (code/volta_interrompida.mjs → interrompidas.json, pedido do Flávio 31/10 23h):
# mesmo alinhamento pela fração da volta; depois do ponto em que parou, vazio (nunca repete o último valor).
# Fica FORA de numeros.json, da tabela por trecho e da volta ideal — só desenho.
arq_int = os.path.join(PASTA, 'interrompidas.json')
saida['interrompidas'] = []
if os.path.exists(arq_int):
    for v in json.load(open(arq_int)):
        m = mono(v['pts']); ps = [q['p'] for q in m]; pfim = ps[-1]
        col = lambda k: [q[k] for q in m]
        tt, kk, la, ln = col('t'), col('kmh'), col('lat'), col('lng')
        dentro = lambda p: ps[0] <= p <= pfim
        o = {'id': f"tarde-{v['n']}" if v['sessao'] == 2 else f"s{v['sessao']}-{v['n']}", 'parcial': True, 'sessao': v['sessao'], 'n': v['n'],
             'inicio': v['inicio'], 'paradoS': v['paradoS'], 'paradoHora': v['paradoHora'], 'distM': v['distM'],
             't': [round(interp(ps, tt, p), 3) if dentro(p) else None for p in p_ref],
             'kmh': [round(interp(ps, kk, p), 1) if dentro(p) else None for p in p_ref],
             'lat': [round(interp(ps, la, p), 6) if dentro(p) else None for p in p_ref],
             'lng': [round(interp(ps, ln, p), 6) if dentro(p) else None for p in p_ref]}
        ult = max(i for i, x in enumerate(o['kmh']) if x is not None)
        o['ultimoI'] = ult; o['paradoM'] = grade[ult]; o['atrasNoFimS'] = round(o['t'][ult] - tb[ult], 3)
        saida['interrompidas'].append(o)
        print('interrompida', o['id'], 'parou no metro', o['paradoM'], 'da melhor volta;', 'km/h no último ponto', o['kmh'][ult], '; atrás da melhor ali:', o['atrasNoFimS'], 's')
for s in S:
    saida['sessoes'].append({k: s[k] for k in ('id', 'inicio', 'fim', 'durS', 'km', 'nAmostras', 'zeroG', 't0', 'serie')})
json.dump(saida, open(os.path.join(PASTA, 'dados-voltas.json'), 'w'), separators=(',', ':'))

# ---------- números da análise ----------
nT = len(TR)
validas_trecho = {}   # trecho i -> lista (volta id, tempo)
for v in V:
    for i, t in enumerate(v['trechos']):
        if v['entrouBox'] and i >= 12: continue   # volta 4: do "Reta → S" em diante o carro já ia para o box
        validas_trecho.setdefault(i, []).append((v['id'], t['tempoS']))
melhor_trecho = [min(validas_trecho[i], key=lambda x: x[1]) for i in range(nT)]
ideal = round(sum(x[1] for x in melhor_trecho), 3)
perdas = sorted(([TR[i]['nome'], round(best['trechos'][i]['tempoS'] - melhor_trecho[i][1], 3), melhor_trecho[i][0]] for i in range(nT)), key=lambda x: -x[1])
tarde = next(v for v in V if v['sessao'] == 2)
tarde_x_melhor = [[TR[i]['nome'], round(tarde['trechos'][i]['tempoS'] - best['trechos'][i]['tempoS'], 3)] for i in range(nT)]
vmax = {s['id']: max(p[3] for p in s['serie']) for s in S}
num = {
  'regra': 'voltas = cruzamentos da linha de chegada pelo cerebro-gps-tv.js; volta 4 da manhã entrou no box (reta final a 28 km/h, 100 m mais curta) e fica fora da comparação; ideal = soma do melhor tempo de cada um dos 15 trechos entre as 5 voltas, sem os 3 últimos trechos da volta 4',
  'voltas': [[v['id'], v['inicio'], v['tempoS'], v['setoresS'], v['distM'], v['entrouBox']] for v in V],
  'melhor': [best['id'], best['inicio'], best['tempoS']],
  'ideal': ideal, 'ganhoIdeal': round(best['tempoS'] - ideal, 3),
  'melhorTrecho': [[TR[i]['nome'], melhor_trecho[i][0], melhor_trecho[i][1]] for i in range(nT)],
  'perdasDaMelhor': perdas,
  'tardeMenosMelhorPorTrecho': tarde_x_melhor,
  'vmaxSerie10Hz': vmax,
  'picosGManha': {v['id']: v['picosG'] for v in V if v['picosG']},
  'sessoes': [[s['id'], s['inicio'], s['fim'], s['durS'], s['km'], s['nAmostras'], round(s['zeroG'], 3)] for s in S],
}
json.dump(num, open(os.path.join(PASTA, 'numeros.json'), 'w'), ensure_ascii=False, indent=1)
print('melhor', num['melhor'], 'ideal', ideal, 'ganho', num['ganhoIdeal'])
print('perdas da melhor:', [p for p in perdas if p[1] > 0])
print('tarde - melhor:', tarde_x_melhor)
print('vmax', vmax)
print('tamanho dados-voltas.json', os.path.getsize(os.path.join(PASTA, 'dados-voltas.json')))
