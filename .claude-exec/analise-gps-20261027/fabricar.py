# Controle: pega a volta real e acrescenta um RawHex fabricado. modo "certo": G em 68/70/72 e rotação Z em 78
# = MENOS o giro do rumo do GPS (para provar a inversão). modo "errado": G deslocado 2 bytes.
import json, math, sys
ent, sai, modo = sys.argv[1:4]
L = [json.loads(l) for l in open(ent) if l.strip()]
g = [l for l in L if l.get("Tipo") == "gps"]
R = 6371000.0; lat0, lon0 = g[0]["Dados"]["lat"], g[0]["Dados"]["lon"]
xy = [(math.radians(l["Dados"]["lon"] - lon0) * R * math.cos(math.radians(lat0)), math.radians(l["Dados"]["lat"] - lat0) * R) for l in g]
def i16(v): return int(max(-32768, min(32767, round(v)))).to_bytes(2, "little", signed=True)
out = open(sai, "w")
for i, l in enumerate(g):
    d = l["Dados"]; yaw = 0.0
    if 6 <= i < len(g) - 6:
        a, p, b = xy[i - 6], xy[i], xy[i + 6]
        h1, h2 = math.atan2(p[0] - a[0], p[1] - a[1]), math.atan2(b[0] - p[0], b[1] - p[1])
        dt = (g[i + 6]["TMono"] - g[i - 6]["TMono"]) / 1000
        if dt > 0: yaw = math.degrees((h2 - h1 + math.pi) % (2 * math.pi) - math.pi) / (dt / 2)
    pay = bytearray(80); o = 68 if modo == "certo" else 70
    pay[o:o + 2], pay[o + 2:o + 4], pay[o + 4:o + 6] = i16(d["gx"] * 1000), i16(d["gy"] * 1000), i16(d["gz"] * 1000)
    pay[78:80] = i16(-yaw * 100)
    l = dict(l); l["RawHex"] = (b"\xb5\x62\xff\x01" + (80).to_bytes(2, "little") + bytes(pay) + b"\0\0").hex()
    out.write(json.dumps(l) + "\n")
