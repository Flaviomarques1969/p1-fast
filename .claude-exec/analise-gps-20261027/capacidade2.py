import json, math, statistics as st, sys
L = [json.loads(l) for l in open(sys.argv[1]) if l.strip()]
g = [l for l in L if l.get("Tipo") == "gps"]
t = [(l["TMono"] - g[0]["TMono"]) / 1000 for l in g]; d = [l["Dados"] for l in g]
v = [x["kmh"] for x in d]; n = len(g)
parado = [i for i in range(n) if v[i] < 0.5]
z0x = st.mean(d[i]["gx"] for i in parado); z0y = st.mean(-d[i]["gy"] for i in parado)
gx = [x["gx"] - z0x for x in d]; gy = [-x["gy"] - z0y for x in d]
print("zero parado: gx %.3f  lateral %.3f  (%d leituras)" % (z0x, z0y, len(parado)))
def med(a, i, w=6): s = a[max(0, i - w):i + w + 1]; return sum(s) / len(s)
gl = [med(gx, i) for i in range(n)]
# conferência: G do GPS (derivada da velocidade) contra o RaceBox com e sem zero
dv = [None]*n
for i in range(6, n-6):
    if v[i] > 18: dv[i] = (v[i+6]-v[i-6])/3.6/(t[i+6]-t[i-6])/9.80665
par = [i for i in range(n) if dv[i] is not None]
print("desvio médio GPS - RaceBox: sem zero %.3f, com zero %.3f" % (st.mean(dv[i] - med([x["gx"] for x in d], i) for i in par), st.mean(dv[i]-gl[i] for i in par)))
fase = dict(acel=0, freio=0, embalo=0)
for i in range(n):
    if v[i] < 20: continue
    fase["acel" if gl[i] > 0.05 else "freio" if gl[i] < -0.05 else "embalo"] += 1
tot = sum(fase.values()); print("tempo acima de 20 km/h (com zero):", {k: "%.0f%%" % (100*x/tot) for k, x in fase.items()})
print("maior aceleração %.2f G, maior frenagem %.2f G" % (max(gl[i] for i in range(n) if v[i]>18), min(gl[i] for i in range(n) if v[i]>18)))
# troca de marcha: durante aceleração (gl>0.06), G curto (3 leituras) cai abaixo de 35% do anterior por 0,15-0,8 s e volta
gl1 = [med(gx, i, 1) for i in range(n)]
tr = []; i = 10
while i < n - 25:
    antes = st.mean(gl1[i-8:i])
    if antes > 0.08 and v[i] > 12 and gl1[i] < antes * 0.35:
        k = next((k for k in range(i+1, min(n, i+20)) if gl1[k] > antes*0.6), None)
        if k and 0.12 <= t[k]-t[i] <= 0.8: tr.append((i, k, antes)); i = k + 10; continue
    i += 1
print("trocas de marcha prováveis:", len(tr))
for a, b, ant in tr: print("  %6.1fs  %3.0f km/h  G antes %.2f  buraco %.2fs" % (t[a], v[a], ant, t[b]-t[a]))
