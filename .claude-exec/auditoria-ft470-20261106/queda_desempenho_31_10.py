# Auditoria FT470 (06/11/2026): a perda de potência aparecia no GPS antes do motor parar em 31/10?
# Fonte: ../voltas-bubi-20261031/dados-voltas.json (grade de 5 m, relógio = hora do GPS). Só leitura.
# Índice = aceleração mediana (só acelerando, >0,2 m/s²) na MESMA reta e MESMA faixa de km/h ÷ mediana das 3 voltas da manhã.
import json, statistics as st, os
base = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "voltas-bubi-20261031", "dados-voltas.json")
d = json.load(open(base))
V = {v["id"]: (v["t"], v["kmh"]) for v in d["voltas"] if v["id"] != "manha-4"}
x = d["interrompidas"][0]; V[x["id"]] = (x["t"], x["kmh"])
retas = [tr for tr in d["trechos"] if tr["tipo"] == "reta"]
bins = [(100, 120), (120, 140), (140, 160)]
def amostras(vid, de, ate):
    t, k = V[vid]; out = {b: [] for b in bins}
    for i in range(len(t) - 2):
        m = i * 5
        if not (de <= m <= ate) or None in (t[i], t[i+2], k[i], k[i+1], k[i+2]): continue
        dt = t[i+2] - t[i]
        if dt <= 0: continue
        a = (k[i+2] - k[i]) / 3.6 / dt
        for b in bins:
            if b[0] <= k[i+1] < b[1] and a > 0.2: out[b].append(a)
    return out
print("VELOCIDADE MÁXIMA POR RETA (km/h)")
for tr in retas[:4]:
    a, b = int(tr["deM"] // 5), int(tr["ateM"] // 5)
    print(f'  {tr["nome"][:28]:28s}', " ".join(f'{vid}:{max(q for q in V[vid][1][a:b+1] if q is not None):.0f}' if any(q is not None for q in V[vid][1][a:b+1]) else f'{vid}:-' for vid in V))
print("ÍNDICE DE ACELERAÇÃO × MANHÃ (1,00 = igual)")
for tr in retas[:3]:
    R = {vid: amostras(vid, tr["deM"], tr["ateM"]) for vid in V}
    for b in bins:
        ref = [a for r in ("manha-1", "manha-2", "manha-3") for a in R[r][b]]
        if len(ref) < 20: continue
        mb = st.median(ref)
        cel = [f'{vid}:{st.median(R[vid][b])/mb:.2f}(n{len(R[vid][b])})' for vid in ("tarde-1", "tarde-2") if len(R[vid][b]) >= 8]
        print(f'  {tr["nome"][:28]:28s} {b[0]}-{b[1]} km/h', " ".join(cel))
t, k = V["tarde-2"]
for m in (215, 1145, 1850):
    print(f"  volta da quebra: metro {m} aos {t[m//5]:.1f} s")
print(f'  parada: {x["paradoS"]} s após a linha, metro {x["paradoM"]}, {x["paradoHora"]}')
