# Gera as duas imagens do carro da faixa de posição a partir das artes do Flávio (fundo magenta #FF00FF, 08/11).
# uso: /usr/bin/python3 gerar-carro-magenta.py <apagado.png> <aceso.png> <pasta-mestres> <pasta-Sources>
# Sai: mestres de 1648 px e cópias de 480 px do app, com o MESMO recorte nas duas. Imprime os centros das luzes e escapes
# já na escala de 480 px (são as posições de LuzDoCarro em TelaGeral.swift).
import sys
import numpy as np
from PIL import Image
from scipy import ndimage as nd

apagado, aceso, mestres, app = sys.argv[1:5]
A = np.asarray(Image.open(apagado).convert("RGB")).astype(np.float32)
B = np.asarray(Image.open(aceso).convert("RGB")).astype(np.float32)
if A.shape != B.shape: sys.exit("REPROVA: tamanhos diferentes")
M = np.array([255, 0, 255], np.float32)

def e_fundo(a):
    r, g, b = a[..., 0], a[..., 1], a[..., 2]
    return (r > 200) & (b > 200) & (g < 80)

fundo = e_fundo(A)
if not np.array_equal(fundo, e_fundo(B)): sys.exit("REPROVA: fundos diferentes entre as duas artes")
# faixa de transição: 4 px em volta do fundo; dentro dela o alfa sai da mistura real entre o magenta e a cor sólida mais próxima
perto = nd.binary_dilation(fundo, iterations=4)
solido = ~perto
_, (iy, ix) = nd.distance_transform_edt(~solido, return_indices=True)

def recortar(a):
    F = a[iy, ix]
    d = F - M
    alfa = np.clip(((a - M) * d).sum(2) / np.maximum((d * d).sum(2), 1), 0, 1)
    alfa[solido] = 1
    alfa[fundo] = 0
    rgb = a.copy()
    rgb[perto] = F[perto]     # na transição, a cor é a do carro: nenhum resto de magenta
    return np.dstack([rgb, alfa * 255])

ra, rb = recortar(A), recortar(B)
ys, xs = np.where(ra[..., 3] > 8)
x0, x1, y0, y1 = max(xs.min() - 8, 0), min(xs.max() + 9, A.shape[1]), max(ys.min() - 8, 0), ys.max() + 1
ra, rb = ra[y0:y1, x0:x1], rb[y0:y1, x0:x1]
h, w = ra.shape[:2]

# prova: resto de magenta visível e diferença fora das 4 luzes
for nome, r in (("apagado", ra), ("aceso", rb)):
    v = r[r[..., 3] > 40]
    resto = int(((v[:, 0] - v[:, 1] > 70) & (v[:, 2] - v[:, 1] > 70)).sum())
    print(f"{nome}: pixels ainda magenta (alfa>40) = {resto}")
    if resto: sys.exit("REPROVA: sobrou magenta")
dif = np.abs(ra[..., :3] - rb[..., :3]).max(2) > 12
l, n = nd.label(nd.binary_dilation(dif, iterations=2))
print("blocos diferentes entre as duas:", n, "; alfa idêntico:", np.array_equal(ra[..., 3], rb[..., 3]))
if n != 4 or not np.array_equal(ra[..., 3], rb[..., 3]): sys.exit("REPROVA: as duas não diferem só nas 4 luzes")
e = 480 / w
H = round(h * e)
print(f"recorte {w}x{h} (origem x{x0} y{y0}); app 480x{H}")
for c in nd.find_objects(l):
    print("luz centro x=%.1f y=%.1f larg=%.1f alt=%.1f" % ((c[1].start + c[1].stop) / 2 * e, (c[0].start + c[0].stop) / 2 * e, (c[1].stop - c[1].start) * e, (c[0].stop - c[0].start) * e))
# escapes: miolo preto cercado por anel branco, na faixa baixa do carro
g = ra[..., :3].min(2)
anel = nd.binary_closing(g > 215, iterations=2)
miolo = nd.binary_fill_holes(anel) & ~anel
l2, n2 = nd.label(miolo)
for i, c in enumerate(nd.find_objects(l2), 1):
    a, b = c[0].stop - c[0].start, c[1].stop - c[1].start
    if nd.sum(l2 == i) > 6000 and 0.8 < a / b < 1.25 and (c[0].start + c[0].stop) / 2 > h * 0.65:
        print("escape centro x=%.1f y=%.1f diam=%.1f" % ((c[1].start + c[1].stop) / 2 * e, (c[0].start + c[0].stop) / 2 * e, b * e))

def salvar(arr, caminho, largura):
    im = Image.fromarray(np.uint8(np.round(arr)), "RGBA")
    # reduz em alfa pré-multiplicado para a borda não escurecer
    p = im.convert("RGBa").resize((largura, round(h * largura / w)), Image.LANCZOS).convert("RGBA")
    p.save(caminho, optimize=True)

salvar(ra, f"{mestres}/carro-traseira-mestre.png", 1648)
salvar(rb, f"{mestres}/carro-traseira-freio-mestre.png", 1648)
salvar(ra, f"{app}/carro-traseira.png", 480)
salvar(rb, f"{app}/carro-traseira-freio.png", 480)
