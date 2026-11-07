# Números do mapa de G (só leitura de pontos.json). Regras de cada número ao lado. Saída: analise.json.
import json, math, statistics as st
P = json.load(open('pontos.json')); V = P['voltas']; TR = P['trechos']; g = V[0]['grade']; N = len(g)
G9 = 9.80665
def suav(a, n=2):   # média móvel ±n pontos (±4 m) — só para achar início de freada / fases
    return [sum(a[max(0, i-n):i+n+1]) / len(a[max(0, i-n):i+n+1]) for i in range(len(a))]
# 1) ENVELOPE DEMONSTRADO: p98 do G combinado por direção (24 setores de 15°), 25 Hz cru, 4 voltas
bins = [[] for _ in range(24)]
for v in V:
    for t, m, kmh, gl, ga in v['cru']:
        c = math.hypot(gl, ga)
        if c >= 0.3: bins[int((math.degrees(math.atan2(gl, ga)) + 360) % 360 // 15)].append(c)
envB = [sorted(b)[int(len(b) * .98)] if len(b) >= 30 else None for b in bins]
for i in range(24):   # setor com pouco ponto (aceleração forte não existe no Celta): menor vizinho válido
    if envB[i] is None:
        viz = [envB[(i + d) % 24] for d in (-1, 1, -2, 2) if envB[(i + d) % 24] is not None]
        envB[i] = min(viz) if viz else 0.3
def env(gl, ga):
    a = (math.degrees(math.atan2(gl, ga)) + 360) % 360; i = int(a // 15); f = (a - i * 15 - 7.5) / 15
    j = (i + (1 if f > 0 else -1)) % 24; return envB[i] + (envB[j] - envB[i]) * abs(f)
latMax = max(envB[0], envB[12]); freioEnv = min(envB[17], envB[18], envB[19])  # 255–300° = freio quase puro
# 2) FASE por ponto (G suavizado ±4 m): freio, freio+curva, curva, saida (curva + acelerando), reta
def fase(gl, ga):
    if gl <= -0.25: return 'freio' if abs(ga) < 0.4 else 'freiocurva'
    if abs(ga) >= 0.4: return 'curva' if gl < 0.08 else 'saida'
    return 'reta'
curvasI = [i for i, t in enumerate(TR) if t['tipo'] == 'curva']
res = {'envelope': [round(x, 3) for x in envB], 'latMaxDemonstrado': round(latMax, 3), 'freioEnvDemonstrado': round(freioEnv, 3), 'voltas': [], 'curvas': []}
SV = {}
for v in V:
    gl, ga = suav(v['gl']), suav(v['ga']); c = [math.hypot(a, b) for a, b in zip(gl, ga)]
    uso = [min(1.2, x / env(a, b)) for x, a, b in zip(c, gl, ga)]
    fs = [fase(a, b) for a, b in zip(gl, ga)]
    SV[v['id']] = (gl, ga, c, uso, fs)
    dt = [v['t'][i+1] - v['t'][i] for i in range(N - 1)] + [0]
    tf = {}
    for f, d in zip(fs, dt): tf[f] = tf.get(f, 0) + d
    res['voltas'].append({'id': v['id'], 'tempoGpsS': v['tempoGpsS'], 'tempoCerebroS': v['tempoCerebroS'], 'entrouBox': v['entrouBox'],
                          'tempoPorFaseS': {k: round(x, 2) for k, x in tf.items()}, 'gCombMax': round(max(math.hypot(q[3], q[4]) for q in v['cru']), 2),
                          'freioPicoCru': round(min(q[3] for q in v['cru']), 2), 'latPicoCru': round(max(abs(q[4]) for q in v['cru']), 2),
                          'uso': [round(x, 3) for x in uso], 'fase': fs, 'gcomb': [round(x, 3) for x in c]})
# 3) POR CURVA: janela comum a todas as voltas = do início de freada mais cedo − 40 m até o fim da curva + 100 m
validas = [v for v in V if not v['entrouBox']]   # volta 4: ia para o box no fim; entra só onde ainda estava em ritmo
ritmo4 = lambda m: m < 4560   # V4: depois do metro 4560 (início do Reta→S, freada da volta normal) já tirava o pé — conferido em explorar.py
def idx(m): return min(N - 1, max(0, int(round(m / 2))))
for ci in curvasI:
    t = TR[ci]; a0 = TR[ci - 1]['deM'] if ci else 0
    linhas = {}
    for v in V:
        gl, ga, c, uso, fs = SV[v['id']]
        if v['entrouBox'] and not ritmo4(t['ateM']): continue
        busca = [j for j in range(N) if a0 + 0.4 * (t['deM'] - a0) <= g[j] <= t['ateM']]
        jF = next((j for j in busca if gl[j] <= -0.3), None)
        ic = [j for j in busca if g[j] >= t['deM']]
        jM = min(ic, key=lambda j: v['kmh'][j])
        entrada = list(range(jF, jM + 1)) if jF is not None else []
        dtE = [v['t'][j+1] - v['t'][j] for j in entrada]
        usoE = sum(uso[j] * d for j, d in zip(entrada, dtE)) / sum(dtE) if dtE else None
        vazio = sum(d for j, d in zip(entrada, dtE) if c[j] < 0.5)
        fr = [gl[j] for j in entrada if gl[j] <= -0.25]
        cr = [q for q in v['cru'] if g[jF] <= q[1] <= t['ateM']] if jF is not None else []
        top = sorted(abs(ga[j]) for j in ic)[-max(1, len(ic) // 3):]
        linhas[v['id']] = {'freioM': g[jF] if jF is not None else None, 'freioMedioG': round(st.mean(fr), 2) if fr else None,
                           'freioPicoG': round(min(q[3] for q in cr), 2) if cr else None,
                           'freioS': round(sum(v['t'][j+1]-v['t'][j] for j in entrada if gl[j] <= -0.25), 2),
                           'latSustG': round(st.median(top), 2), 'latPicoG': round(max(abs(q[4]) for q in cr), 2) if cr else None,
                           'vmin': v['kmh'][jM], 'vminM': g[jM], 'saida': v['kmh'][idx(t['ateM'])], 'entradaKmh': v['kmh'][jF] if jF is not None else None,
                           'usoEntrada': round(usoE, 3) if usoE else None, 'vazioS': round(vazio, 2)}
    w0 = min(l['freioM'] for l in linhas.values() if l['freioM'] is not None) - 40
    prox = TR[ci + 2]['deM'] if ci + 2 < len(TR) else g[-1]
    w1 = min(t['ateM'] + 100, prox - 60, g[-1])
    for vid, l in linhas.items():
        v = next(x for x in V if x['id'] == vid)
        l['janelaS'] = round(v['t'][idx(w1)] - v['t'][idx(w0)], 3)
    melhorJ = min(l['janelaS'] for l in linhas.values())
    quem = min(linhas, key=lambda k: linhas[k]['janelaS'])
    for l in linhas.values(): l['perdaS'] = round(l['janelaS'] - melhorJ, 3)
    res['curvas'].append({'nome': t['nome'], 'trechoI': ci, 'deM': t['deM'], 'ateM': t['ateM'], 'janelaDeM': w0, 'janelaAteM': w1,
                          'melhorJanelaS': melhorJ, 'melhorVolta': quem, 'voltas': linhas})
# 4) GANHO MEDIDO na melhor volta (manha-3) = soma, nas 8 janelas, de (janela da V3 − melhor janela entre as voltas)
b = 'manha-3'
res['ganhoMedidoV3S'] = round(sum(c['voltas'][b]['perdaS'] for c in res['curvas']), 3)
res['ganhoMedidoPorCurvaV3'] = [[c['nome'], c['voltas'][b]['perdaS'], c['melhorVolta']] for c in res['curvas']]
json.dump(res, open('analise.json', 'w'), ensure_ascii=False, separators=(',', ':'))
print('envelope', [round(x, 2) for x in envB]); print('latMax', latMax, 'freioEnv', freioEnv)
for vv in res['voltas']: print(vv['id'], vv['tempoGpsS'], vv['tempoPorFaseS'], 'pico freio', vv['freioPicoCru'], 'lat', vv['latPicoCru'], 'comb', vv['gCombMax'])
for c in res['curvas']:
    print('\n', c['nome'], 'janela', c['janelaDeM'], '-', c['janelaAteM'], 'melhor', c['melhorVolta'], c['melhorJanelaS'])
    for k, l in c['voltas'].items(): print('  ', k, l)
print('\nganho medido V3', res['ganhoMedidoV3S'], res['ganhoMedidoPorCurvaV3'])

# 5) ESTIMATIVA (física simples, não medição): freada média subindo para A_ALVO G no mesmo Δv; ganho = tempo velho − (reta extra a v1 + freada nova)
A_ALVO = 0.70
def ganho_freio(l):
    if not l['freioMedioG'] or not l['entradaKmh']: return 0
    a = abs(l['freioMedioG']) * G9; tb = l['freioS']; v1 = l['entradaKmh'] / 3.6; dv = min(a * tb, v1 * 0.6); v2 = v1 - dv
    if abs(l['freioMedioG']) >= A_ALVO: return 0
    a2 = A_ALVO * G9; d = (v1**2 - v2**2) / (2 * a); d2 = (v1**2 - v2**2) / (2 * a2)
    return max(0, tb - ((d - d2) / v1 + dv / a2))
for c in res['curvas']:
    for k, l in c['voltas'].items(): l['estGanhoFreioS'] = round(ganho_freio(l), 3)
res['estAlvoFreioG'] = A_ALVO
res['resumo'] = {}
for vv in res['voltas']:
    k = vv['id']; ls = [c['voltas'][k] for c in res['curvas'] if k in c['voltas']]
    res['resumo'][k] = {'nCurvas': len(ls), 'vazioS': round(sum(l['vazioS'] for l in ls), 2), 'freioMedioG': round(st.mean(l['freioMedioG'] for l in ls if l['freioMedioG']), 2),
                        'latSustG': round(st.mean(l['latSustG'] for l in ls), 2), 'usoEntrada': round(st.mean(l['usoEntrada'] for l in ls if l['usoEntrada']), 3),
                        'perdaS': round(sum(l['perdaS'] for l in ls), 3), 'estGanhoFreioS': round(sum(l['estGanhoFreioS'] for l in ls), 2),
                        'tempoFreioS': round(sum(l['freioS'] for l in ls), 2)}
json.dump(res, open('analise.json', 'w'), ensure_ascii=False, separators=(',', ':'))
print('\nRESUMO', json.dumps(res['resumo'], ensure_ascii=False, indent=0))
for c in res['curvas']: print(c['nome'], {k: (l['estGanhoFreioS'], l['freioMedioG']) for k, l in c['voltas'].items()})
