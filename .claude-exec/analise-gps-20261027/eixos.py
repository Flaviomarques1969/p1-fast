# Confere o mapeamento dos eixos do RaceBox na volta de 27/10 contra o GPS:
# longitudinal = derivada da velocidade; lateral = velocidade x taxa de giro do rumo (pela posição).
import json, math, statistics as st, sys
L = [json.loads(l) for l in open(sys.argv[1]) if l.strip()]
g = [l for l in L if l.get("Tipo") == "gps"]; d = [l["Dados"] for l in g]; n = len(d)
t = [(l["TMono"] - g[0]["TMono"]) / 1000 for l in g]
# relógio por índice (25 Hz medido) para não depender do carimbo de chegada
tt = [i * 0.04 for i in range(n)]
v = [x["kmh"] for x in d]
par = [i for i in range(n) if v[i] < 0.5]
z = {k: st.mean(d[i][k] for i in par) for k in ("gx", "gy", "gz")}
def med(a, i, w=6): s = a[max(0, i-w):i+w+1]; return sum(s)/len(s)
def corr(a, b):
    ma, mb = st.mean(a), st.mean(b); sa = math.sqrt(sum((x-ma)**2 for x in a)); sb = math.sqrt(sum((y-mb)**2 for y in b))
    return sum((x-ma)*(y-mb) for x, y in zip(a, b)) / (sa*sb)
R = 6371000.0
def brg(a, b):
    la, lb = math.radians(d[a]["lat"]), math.radians(d[b]["lat"]); dl = math.radians(d[b]["lon"]-d[a]["lon"])
    return math.degrees(math.atan2(math.sin(dl)*math.cos(lb), math.cos(la)*math.sin(lb)-math.sin(la)*math.cos(lb)*math.cos(dl)))
lon_gps, lat_gps, idx = [], [], []
for i in range(12, n-12):
    if v[i] < 18: continue
    lon_gps.append((v[i+6]-v[i-6])/3.6/(tt[i+6]-tt[i-6])/9.80665)
    h1, h2 = brg(i-12, i-1), brg(i+1, i+12)
    dh = (h2 - h1 + 540) % 360 - 180          # graus, positivo = virando à direita
    w = math.radians(dh) / (tt[i+6]-tt[i-6])
    lat_gps.append(v[i]/3.6 * w / 9.80665)    # positivo = força para a direita do giro
    idx.append(i)
for k in ("gx", "gy", "gz"):
    s = [med([x[k]-z[k] for x in d], i) for i in idx]
    print("%s: corr com longitudinal do GPS %+.2f | corr com lateral do GPS %+.2f" % (k, corr(s, lon_gps), corr(s, lat_gps)))
print("zero parado:", {k: round(z[k], 3) for k in z}, "leituras paradas", len(par))
# velocidade do aparelho x velocidade pela posição (relógio por índice, janela 0,48 s)
def dist(a, b):
    la, lb = math.radians(d[a]["lat"]), math.radians(d[b]["lat"])
    return 2*R*math.asin(math.sqrt(math.sin((lb-la)/2)**2 + math.cos(la)*math.cos(lb)*math.sin(math.radians(d[b]["lon"]-d[a]["lon"])/2)**2))
dif = [v[i] - dist(i-6, i+6)/(tt[i+6]-tt[i-6])*3.6 for i in range(6, n-6) if v[i] > 18]
print("km/h do aparelho - km/h pela posição: média %+.2f, desvio %.2f (n=%d)" % (st.mean(dif), st.pstdev(dif), len(dif)))
print("relógio: duração por carimbo %.1f s, por índice x 40 ms %.1f s" % (t[-1], tt[-1]))
