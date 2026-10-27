# variante: carimbo ideal do GPS (25 Hz exatos), como a etapa4 faz pelo iTOW
# Quanto o jeito atual do cockpit (velocidade por distância/tempo, ponto aceito a cada >=3 m,
# desaceleração média de 5 amostras) atrasa o início da freada em relação ao acelerômetro do RaceBox.
import json, math, statistics as st, sys
L = [json.loads(l) for l in open(sys.argv[1]) if l.strip()]
g = [l for l in L if l.get("Tipo") == "gps"]
t = [k * 0.04 for k in range(len(g))]; d = [l["Dados"] for l in g]; v = [x["kmh"] for x in d]; n = len(g)
z0 = st.mean(x["gx"] for x in d if x["kmh"] < 0.5)
gx = [x["gx"] - z0 for x in d]
gl = [sum(gx[max(0,i-3):i+4]) / len(gx[max(0,i-3):i+4]) for i in range(n)]   # 0,28 s centrado (só pós-volta)
gl_vivo = [sum(gx[max(0,i-6):i+1]) / len(gx[max(0,i-6):i+1]) for i in range(n)]  # 0,28 s só passado (ao vivo)
R = 6371000.0
def dist(a, b):
    la, lb = math.radians(d[a]["lat"]), math.radians(d[b]["lat"])
    return 2*R*math.asin(math.sqrt(math.sin((lb-la)/2)**2 + math.cos(la)*math.cos(lb)*math.sin(math.radians(d[b]["lon"]-d[a]["lon"])/2)**2))
# simula o filtro do cockpit: aceita ponto se andou >= 3 m; kmh = dist/dt; desacel média de 5
acc, prev, ult = [], None, []
dec_vivo = [None]*n; kprev = None
for i in range(n):
    if prev is not None and dist(prev, i) < 3: continue
    kmh = 0 if prev is None else dist(prev, i) / max(0.001, t[i]-t[prev]) * 3.6
    if kprev is not None:
        ult.append((kmh - kprev[0]) / 3.6 / max(0.001, t[i]-kprev[1]) / 9.80665); ult = ult[-5:]
        dec_vivo[i] = sum(ult)/len(ult)
    kprev = (kmh, t[i]); prev = i
for lim_cockpit in (0.5, 0.2, 0.15):
    res = []
    i = 0
    while i < n:
        if v[i] > 25 and gl_vivo[i] < -0.12:
            # início pelo acelerômetro = último instante antes em que gl_vivo estava acima de -0.03
            a = i
            while a > 0 and gl_vivo[a] < -0.03: a -= 1
            # quando o método atual percebe (desacel <= -lim)
            b = next((k for k in range(a, min(n, a + 125)) if dec_vivo[k] is not None and dec_vivo[k] <= -lim_cockpit), None)
            res.append((a, b)); i += 125; continue
        i += 1
    det = [(a, b) for a, b in res if b is not None]
    atr = [(t[b]-t[a], (t[b]-t[a]) * v[a]/3.6) for a, b in det]
    print("limiar %.2f G: freadas fortes %d, percebidas pelo método atual %d" % (lim_cockpit, len(res), len(det)),
          ("; atraso mediano %.2f s = %.1f m (máx %.2f s)" % (st.median(x[0] for x in atr), st.median(x[1] for x in atr), max(x[0] for x in atr))) if atr else "")
# ruído do km/h por distância (o que o cockpit usa) contra o km/h do RaceBox
# alarmes falsos: o método atual marca freada (<= -0,5 G) com o acelerômetro dizendo que NÃO está freando
falsos, ini = 0, False
for i in range(n):
    marca = dec_vivo[i] is not None and dec_vivo[i] <= -0.5 and v[i] > 15
    if marca and not ini and gl_vivo[i] > -0.05: falsos += 1
    ini = marca
print("marcações de freada (-0,5 G) com o acelerômetro sem frear:", falsos)
vals = [x for x in dec_vivo if x is not None]
print("desaceleração calculada pelo método atual: mín %.2f G, máx %.2f G (acelerômetro: mín %.2f, máx %.2f)" % (min(vals), max(vals), min(gl_vivo), max(gl_vivo)))
