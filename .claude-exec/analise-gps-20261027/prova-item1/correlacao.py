# Confere o G do carro que saiu da peça C# (amostras.csv) contra o próprio GPS, no método do eixos.py:
# longitudinal = derivada da velocidade; lateral = velocidade x giro do rumo pela posição.
import csv, math, statistics as st, sys
R = list(csv.DictReader(open(sys.argv[1]))); n = len(R)
t = [float(r["t"])/1000 for r in R]; v = [float(r["kmh"]) for r in R]
la = [float(r["lat"]) for r in R]; lo = [float(r["lng"]) for r in R]
gl = [float(r["long"]) for r in R]; gt = [float(r["lat_g"]) for r in R]
def brg(a, b):
    x, y = math.radians(la[a]), math.radians(la[b]); dl = math.radians(lo[b]-lo[a])
    return math.degrees(math.atan2(math.sin(dl)*math.cos(y), math.cos(x)*math.sin(y)-math.sin(x)*math.cos(y)*math.cos(dl)))
def corr(a, b):
    ma, mb = st.mean(a), st.mean(b)
    return sum((x-ma)*(y-mb) for x, y in zip(a, b)) / math.sqrt(sum((x-ma)**2 for x in a)*sum((y-mb)**2 for y in b))
W = 3
lon_gps, lat_gps, sl, st_ = [], [], [], []
for i in range(2*W, n-2*W):
    dt = t[i+W]-t[i-W]
    if v[i] < 18 or dt <= 0: continue
    lon_gps.append((v[i+W]-v[i-W])/3.6/dt/9.80665)
    dh = (brg(i+1, i+2*W) - brg(i-2*W, i-1) + 540) % 360 - 180
    lat_gps.append(v[i]/3.6*math.radians(dh)/dt/9.80665)
    sl.append(st.mean(gl[i-W:i+W+1])); st_.append(st.mean(gt[i-W:i+W+1]))
print("amostras usadas", len(sl))
print("G long da peça x longitudinal do GPS: %+.2f (esperado positivo, ~+0,9)" % corr(sl, lon_gps))
print("G lat  da peça x lateral do GPS:      %+.2f (esperado positivo, ~+0,9)" % corr(st_, lat_gps))
print("controle cruzado long x lateral:      %+.2f (esperado perto de 0)" % corr(sl, lat_gps))
