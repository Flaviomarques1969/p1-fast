import json, math, statistics as st
P = json.load(open('pontos.json')); V = P['voltas']; TR = P['trechos']; g = V[0]['grade']
def suav(a, n=3):
    return [sum(a[max(0,i-n):i+n+1])/len(a[max(0,i-n):i+n+1]) for i in range(len(a))]
# envelope por direção (bins de 15°) a partir do cru 25 Hz das 4 voltas
bins = {}
for v in V:
    for t, m, kmh, gl, ga in v['cru']:
        c = math.hypot(gl, ga)
        if c < 0.3: continue
        b = int((math.degrees(math.atan2(gl, ga)) + 360) % 360 // 15); bins.setdefault(b, []).append(c)
env = {b: sorted(x)[int(len(x)*0.98)] for b, x in bins.items()}
print('envelope p98 por direção (graus: G, n):', {b*15: (round(e,2), len(bins[b])) for b, e in sorted(env.items())})
curvas = [(i, t) for i, t in enumerate(TR) if t['tipo'] == 'curva']
for i, t in curvas:
    a0 = TR[i-1]['deM'] if i else 0
    print('\n==', t['nome'], 'curva', t['deM'], '-', t['ateM'], 'reta antes desde', a0)
    for v in V:
        gl = suav(v['gl']); ga = suav(v['ga']); kmh = v['kmh']
        idx = [j for j, m in enumerate(g) if a0 + 0.4*(t['deM']-a0) <= m <= t['ateM']]
        fre = next((g[j] for j in idx if gl[j] < -0.3), None)
        pf = min(gl[j] for j in idx)
        ic = [j for j in idx if g[j] >= t['deM']]
        lat = max(abs(ga[j]) for j in ic)
        sust = st.median(sorted(abs(ga[j]) for j in ic)[-max(1,len(ic)//3):])
        jm = min(ic, key=lambda j: kmh[j])
        print(f"  {v['id']}: freia m{fre} pico {pf:.2f} | lat máx {lat:.2f} sust {sust:.2f} | vmin {kmh[jm]:.1f} @m{g[jm]} | saída {kmh[ic[-1]]:.1f}")
