# Gera as imagens do carro de traseira da faixa de posição a partir do recorte do Vision (recortar.swift).
# Sai: mestre (luzes apagadas), mestre de freio (4 luzes acesas) e as duas cópias de 480 px do app.
# uso: python gerar-carro.py <todos.png> <pasta-saida>
# Luzes: só a parte VERMELHA das duas lanternas e os dois círculos atrás do vidro (Flávio, 08/11).
import sys, json
import numpy as np
from PIL import Image
from scipy import ndimage as nd

src, out = sys.argv[1], sys.argv[2]
orig = np.array(Image.open(src).convert("RGBA")).astype(np.float32)
A0 = orig[..., 3]
ys, xs = np.where(A0 > 8)
y0, y1, x0, x1 = ys.min(), ys.max(), xs.min(), xs.max()
f = int(0.01 * (x1 - x0))
y0, x0 = max(0, y0 - f), max(0, x0 - f)
y1, x1 = min(A0.shape[0] - 1, y1 + f), min(A0.shape[1] - 1, x1 + f)
SX0, SY0 = int(x0), int(y0)
im = orig[y0:y1 + 1, x0:x1 + 1].copy()
h, w = im.shape[:2]
R, G, B, A = im[..., 0], im[..., 1], im[..., 2], im[..., 3]

# caixas de procura, na imagem original de 1448x1086 (só para limitar onde a cor vermelha conta)
LUZES = {"lanterna_e": (170, 305, 350, 625), "lanterna_d": (1143, 1275, 350, 625),
         "circulo_e": (405, 505, 105, 175), "circulo_d": (940, 1040, 105, 175)}
verm = (R > 60) & (R > G * 1.55) & (R > B * 1.55) & (A > 200)
yy, xx = np.mgrid[0:h, 0:w]
mascara, centros = np.zeros((h, w), bool), {}
for nome, (a, b, c, d) in LUZES.items():
    caixa = (xx >= a - SX0) & (xx <= b - SX0) & (yy >= c - SY0) & (yy <= d - SY0)
    m = nd.binary_closing(verm & caixa, iterations=3)
    l, n = nd.label(m)
    tam = nd.sum(m, l, range(1, n + 1))
    m = l == (int(np.argmax(tam)) + 1)        # só o maior bloco: fora ele é reflexo
    m = nd.binary_fill_holes(m) if nome.startswith("circulo") else m
    mascara |= m
    py, px = np.where(m)
    centros[nome] = {"x": float(px.mean()), "y": float(py.mean()), "larg": int(px.max() - px.min()), "alt": int(py.max() - py.min()), "area": int(m.sum())}
if any(c["area"] < 400 for c in centros.values()):
    sys.exit("REPROVA: luz sem área suficiente: %s" % centros)

m = nd.gaussian_filter(mascara.astype(np.float32), 1.6)
miolo = nd.distance_transform_edt(mascara)
miolo = np.clip(nd.gaussian_filter(miolo / max(np.percentile(miolo[mascara], 96), 1), 3), 0, 1)
textura = np.clip(R / 255, 0, 1)
quente = (miolo ** 1.6) * (0.45 + 0.55 * textura)
alvo = np.stack([np.full_like(R, 255), 26 + 205 * quente, 18 + 190 * quente], -1)
rgb = im[..., :3] * (1 - m[..., None] * 0.92) + alvo * m[..., None] * 0.92
# brilho que escorre pela lataria e pelo vidro, sem sair do contorno do carro (a transparência não muda)
brilho = nd.gaussian_filter(mascara.astype(np.float32), 16)
brilho = np.clip(brilho * 1.5, 0, 1) * (1 - m)
rgb[..., 0] = np.clip(rgb[..., 0] + 150 * brilho, 0, 255)
rgb[..., 1] = rgb[..., 1] * (1 - 0.25 * brilho)
rgb[..., 2] = rgb[..., 2] * (1 - 0.25 * brilho)
freio = np.dstack([rgb, A])

# anéis dos escapes: componentes brancos na faixa do para-choque
branco = (R > 205) & (G > 205) & (B > 205) & (A > 200)
ESC = {"e": (160, 260, 730, 900), "d": (1190, 1290, 730, 900)}
escapes = []
for lado, (a, b, c, d) in ESC.items():
    caixa = (xx >= a - SX0) & (xx <= b - SX0) & (yy >= c - SY0) & (yy <= d - SY0)
    l, n = nd.label(branco & caixa)
    tam = nd.sum(branco & caixa, l, range(1, n + 1))
    for i in sorted(np.argsort(tam)[-2:]):
        py, px = np.where(l == i + 1)
        escapes.append({"lado": lado, "x": float((px.min() + px.max()) / 2), "y": float((py.min() + py.max()) / 2), "larg": int(px.max() - px.min())})
if len(escapes) != 4:
    sys.exit("REPROVA: achei %d escapes" % len(escapes))

def salvar(arr, nome):
    Image.fromarray(np.clip(arr, 0, 255).astype(np.uint8), "RGBA").save(f"{out}/{nome}", optimize=True)
def app(arr, nome):
    i = Image.fromarray(np.clip(arr, 0, 255).astype(np.uint8), "RGBA")
    i.resize((480, H), Image.LANCZOS).save(f"{out}/{nome}", optimize=True)
H = round(480 * h / w)
salvar(im, "carro-traseira-mestre.png"); salvar(freio, "carro-traseira-freio-mestre.png")
app(im, "carro-traseira.png"); app(freio, "carro-traseira-freio.png")
e = 480 / w
print(json.dumps({"mestre": [w, h], "app": [480, H], "luzes": {k: [round(v["x"] * e, 1), round(v["y"] * e, 1), v["area"]] for k, v in centros.items()},
                  "escapes": [[round(c["x"] * e, 1), round(c["y"] * e, 1)] for c in escapes], "pixels_mudados_alfa": int((freio[..., 3] != im[..., 3]).sum())}, ensure_ascii=False))
