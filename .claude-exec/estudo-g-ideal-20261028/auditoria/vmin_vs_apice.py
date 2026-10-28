# Onde caiu a velocidade mínima de cada curva em relação ao ápice cadastrado — gravação REAL de pista 21/06/2026.
# Fonte: web/command-box/fixtures/replay-hoje-2026-06-21.json (RaceBox 25 Hz; km/h do leitor antigo = 3,6× → ÷3,6)
# Cadastro: web/command-box/trechos-brasilia.js (BARRAS aprovadas 27/05). Uso: python3 -I vmin_vs_apice.py <worktree>
import json, math, re, sys, subprocess
W = sys.argv[1]
d = json.load(open(f'{W}/web/command-box/fixtures/replay-hoje-2026-06-21.json'))
cad = json.loads(subprocess.check_output(['node', '-e',
  f'import("{W}/web/command-box/trechos-brasilia.js").then(m=>console.log(JSON.stringify(m.TRECHOS_BRASILIA)))']))
pts = [a for a in d['amostras'] if a.get('tipo') == 'gps' and a.get('fix', 3) >= 3 and a.get('lat')]
pts.sort(key=lambda a: a['tWall'])
def dist(a, b):
    kl = 110540; kg = 111320 * math.cos(math.radians(a[0]))
    return math.hypot((b[0]-a[0])*kl, (b[1]-a[1])*kg)
P = [((a['lat'], a['lon']), a['tWall']/1000, a['kmh']/3.6) for a in pts]
# distância acumulada (para medir "antes/depois do ápice" ao longo do caminho) e km/h pela distância (controle)
acc = [0.0]
for i in range(1, len(P)): acc.append(acc[-1] + dist(P[i-1][0], P[i][0]))
def kmh_dist(i, j=12):
    a, b = max(0, i-j), min(len(P)-1, i+j)
    dt = P[b][1]-P[a][1]
    return (acc[b]-acc[a])/dt*3.6 if dt > 0 else None
# chegada (marco do cérebro): a_gps/b_gps
src = open(f'{W}/web/command-box/cerebro/cerebro-gps-tv.js').read()
la = [float(x) for x in re.findall(r'_gps: \{ lat: (-?[\d.]+), lng: (-?[\d.]+)', src)[0]]
lb = [float(x) for x in re.findall(r'_gps: \{ lat: (-?[\d.]+), lng: (-?[\d.]+)', src)[1]]
cheg = ((la[0]+lb[0])/2, (la[1]+lb[1])/2)
def passagens(alvo, raio):
    out, i = [], 0
    while i < len(P):
        if dist(P[i][0], alvo) < raio and P[i][2] > 20:
            j = i
            while j+1 < len(P) and dist(P[j+1][0], alvo) < raio: j += 1
            k = min(range(i, j+1), key=lambda q: dist(P[q][0], alvo))
            out.append(k); i = j+1
        else: i += 1
    return out
ch = passagens(cheg, 25)
print('passagens pela chegada (t s):', [round(P[k][1]-P[0][1],1) for k in ch])
for a, b in zip(ch, ch[1:]):
    print(f'  volta: {P[b][1]-P[a][1]:.3f} s · {acc[b]-acc[a]:.0f} m · máx {max(P[q][2] for q in range(a,b)):.0f} km/h')
voltas = list(zip(ch, ch[1:]))
def mid(l): return ((l['a']['lat']+l['b']['lat'])/2, (l['a']['lng']+l['b']['lng'])/2)
def zona(m, e, s, k):
    lim = P[m][2] + 1.0
    i = m
    while i > e and P[i-1][2] <= lim: i -= 1
    j = m
    while j < s and P[j+1][2] <= lim: j += 1
    return [round(acc[k]-acc[i]), round(acc[k]-acc[j])]
linhas = []
for c in cad:
    A = (c['apice_gps']['lat'], c['apice_gps']['lng']); E = mid(c['entrada_line_gps']); S = mid(c['saida_line_gps'])
    for k in passagens(A, 30):
        # janela da curva: do ponto mais perto da linha de entrada (antes) ao mais perto da saída (depois)
        ant = range(max(0, k-25*25), k+1); dep = range(k, min(len(P), k+25*25))
        e = min(ant, key=lambda q: dist(P[q][0], E)); s = min(dep, key=lambda q: dist(P[q][0], S))
        if dist(P[e][0], E) > 30 or dist(P[s][0], S) > 30: continue
        m = min(range(e, s+1), key=lambda q: P[q][2])
        m2 = min(range(e, s+1), key=lambda q: kmh_dist(q) or 999)
        v = next((n+1 for n, (a, b) in enumerate(voltas) if a <= k < b), None)
        linhas.append(dict(curva=c['nome'], volta=v, t=round(P[k][1]-P[0][1],1),
          apiceErroM=round(dist(P[k][0], A),1), vEntr=round(P[e][2]), vMin=round(P[m][2],1), vSai=round(P[s][2]),
          minAntesApiceM=round(acc[k]-acc[m],1), minAntesApiceM_ctrl=round(acc[k]-acc[m2],1),
          compCurvaM=round(acc[s]-acc[e]),
          vApice=round(P[k][2],1),
          # zona da mínima: trecho contínuo em volta de m com km/h até 1 acima da mínima (positivo = antes do ápice)
          zona=zona(m, e, s, k)))
linhas.sort(key=lambda r: r['t'])
for r in linhas: print(json.dumps(r, ensure_ascii=False))
json.dump(linhas, open(sys.argv[2], 'w'), ensure_ascii=False, indent=1)
# reta depois de cada curva (volta 2): da linha de saída até a linha de entrada da curva seguinte
v2 = [r for r in linhas if r['volta'] == 2]
print('\nRETA DEPOIS DE CADA CURVA (volta 2):')
for i, r in enumerate(v2):
    nxt = v2[i+1] if i+1 < len(v2) else next(x for x in linhas if x['volta'] is None)
    # t da passagem pelo ápice ≈ meio da curva; reta = distância entre saída desta e entrada da próxima
    ia = min(range(len(P)), key=lambda q: abs((P[q][1]-P[0][1]) - r['t']))
    ib = min(range(len(P)), key=lambda q: abs((P[q][1]-P[0][1]) - nxt['t']))
    entre = acc[ib] - acc[ia]
    reta = entre - r['compCurvaM']/2 - nxt['compCurvaM']/2
    vmax = max(P[q][2] for q in range(ia, ib))
    print(f"  depois de {r['curva']:22} ~{reta:5.0f} m de reta até {nxt['curva']:22} · máx {vmax:.0f} km/h")
# retomada: km/h ganhos do ápice até 80 m depois dele (mesma distância para todas as curvas)
print('\nRETOMADA DEPOIS DO ÁPICE (volta 2, km/h no ápice → 80 m depois):')
for r in v2:
    k = min(range(len(P)), key=lambda q: abs((P[q][1]-P[0][1]) - r['t']))
    j = k
    while j < len(P)-1 and acc[j]-acc[k] < 80: j += 1
    print(f"  {r['curva']:22} {P[k][2]:6.1f} → {P[j][2]:6.1f}  (+{P[j][2]-P[k][2]:.1f} km/h)  ctrl pela distância {kmh_dist(k):.1f} → {kmh_dist(j):.1f}")
