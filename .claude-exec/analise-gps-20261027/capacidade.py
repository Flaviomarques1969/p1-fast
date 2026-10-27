# Mede, na volta real de 27/10, o que o RaceBox sustenta para cada função candidata do P1 Fast.
import json, math, statistics as st, sys
L = [json.loads(l) for l in open(sys.argv[1]) if l.strip()]
g = [l for l in L if l.get("Tipo") == "gps"]
t = [(l["TMono"] - g[0]["TMono"]) / 1000 for l in g]; d = [l["Dados"] for l in g]
v = [x["kmh"] for x in d]; gx = [x["gx"] for x in d]; gy = [-x["gy"] for x in d]; gz = [x["gz"] for x in d]
n = len(g)
def med(a, i, w=6): s = a[max(0, i - w):i + w + 1]; return sum(s) / len(s)
parado = [i for i in range(n) if v[i] < 0.5]
print("leituras", n, "parado", len(parado))
if parado:
    print("ruído G parado (desvio): gx %.3f gy %.3f gz %.3f" % (st.pstdev([gx[i] for i in parado]), st.pstdev([gy[i] for i in parado]), st.pstdev([gz[i] for i in parado])))
mov = [i for i in range(n) if v[i] > 30]
print("ruído G bruto rodando >30 km/h (desvio do bruto menos média 0,5 s): gx %.3f gy %.3f gz %.3f" % tuple(st.pstdev([a[i] - med(a, i) for i in mov]) for a in (gx, gy, gz)))
# distância percorrida entre leituras a 100 km/h e na vmax
print("metros entre leituras: a 60 km/h %.2f, a 100 km/h %.2f, a 150 km/h %.2f" % (60/3.6/25, 100/3.6/25, 150/3.6/25))
# precisão
hacc = [x["hacc"] for x in d]; print("precisão mediana %.2f m, p95 %.2f m" % (st.median(hacc), sorted(hacc)[int(.95*n)]))
# freadas: glong médio < -0.12 por >= 0.4 s com v > 25
gl = [med(gx, i) for i in range(n)]; gt = [med(gy, i) for i in range(n)]
def eventos(cond, minimo):
    ev, ini = [], None
    for i in range(n):
        if cond(i):
            ini = i if ini is None else ini
        elif ini is not None:
            if t[i - 1] - t[ini] >= minimo: ev.append((ini, i - 1))
            ini = None
    return ev
fr = eventos(lambda i: gl[i] < -0.12 and v[i] > 20, 0.4)
print("freadas detectadas:", len(fr))
for a, b in fr: print("  %6.1fs dur %.1fs  %3.0f->%3.0f km/h  pico %.2f G  dist %.0f m" % (t[a], t[b]-t[a], v[a], v[b], min(gl[a:b+1]), sum(v[k]/3.6*(t[k+1]-t[k]) for k in range(a, b))))
cv = eventos(lambda i: abs(gt[i]) > 0.15 and v[i] > 15, 0.8)
print("curvas detectadas (|lateral|>0,15 G por 0,8 s):", len(cv))
for a, b in cv:
    j = min(range(a, b + 1), key=lambda k: v[k])
    print("  %6.1fs %s  pico %.2f G  Vmin %3.0f km/h em %+.1fs do início" % (t[a], "dir" if gt[a] > 0 else "esq", max(abs(x) for x in gt[a:b+1]), v[j], t[j]-t[a]))
# troca de marcha: em aceleração, queda do G longitudinal (bruto suavizado curto) para perto de zero e volta
gl3 = [med(gx, i, 2) for i in range(n)]
trocas = []
i = 0
while i < n - 30:
    if gl3[i] > 0.12 and v[i] > 15:
        # procura queda abaixo de 0.03 nos próximos 0,6 s e recuperação acima de 0.08 em até 1,2 s
        for j in range(i + 1, min(n, i + 15)):
            if gl3[j] < 0.03:
                for k in range(j + 1, min(n, j + 30)):
                    if gl3[k] > 0.08:
                        trocas.append((i, j, k)); i = k; break
                break
    i += 1
print("trocas de marcha prováveis (G cai ~0 e volta durante aceleração):", len(trocas))
for a, b, c in trocas[:15]: print("  %6.1fs  %3.0f km/h  buraco de G %.2fs" % (t[b], v[b], t[c] - t[b]))
# zebra/lombada: gz bruto fora de 1±0.15
picos = sum(1 for i in range(1, n) if abs(gz[i] - 1) > 0.15 and abs(gz[i-1] - 1) <= 0.15)
print("pancadas verticais (>0,15 G):", picos)
# G combinado
comb = [math.hypot(gl[i], gt[i]) for i in range(n) if v[i] > 20]
print("G combinado: máx %.2f, p95 %.2f" % (max(comb), sorted(comb)[int(.95*len(comb))]))
# fases: acelerando / freando / embalo / curva
fase = dict(acel=0, freio=0, embalo=0)
for i in range(n):
    if v[i] < 20: continue
    if gl[i] > 0.05: fase["acel"] += 1
    elif gl[i] < -0.05: fase["freio"] += 1
    else: fase["embalo"] += 1
tot = sum(fase.values()); print("tempo acima de 20 km/h:", {k: "%.0f%%" % (100 * x / tot) for k, x in fase.items()})
