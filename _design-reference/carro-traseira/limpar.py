# Limpa o recorte do carro (saída do Vision): tira a fita laranja de reboque, o para-barro amarelo das bordas
# e escurece o vão embaixo do para-choque (onde aparecia a carreta/papelão). Depois apara e gera os tamanhos.
# uso: python -I limpar.py <carro-caixa.png> <pasta-saida>
import sys
import numpy as np
from PIL import Image

src, out = sys.argv[1], sys.argv[2]
im = np.array(Image.open(src).convert("RGBA")).astype(np.int32)
h, w = im.shape[:2]
R, G, B, A = im[..., 0], im[..., 1], im[..., 2], im[..., 3]
yy, xx = np.mgrid[0:h, 0:w]

verde = (G > R + 30) & (G > B + 20)
laranja = (R > 150) & (R - G > 50) & (G - B > 20) & (B < 120)
amarelo = (R > 130) & (G > 130) & (B < 120) & (np.abs(R - G) < 70) & ~verde

# faixas medidas na vista ampliada (recorte de 3370x2540)
X0, X1 = 620, 2900          # entre as faces de dentro dos dois pneus
Y_VAO0, Y_VAO1 = 2040, 2215  # vão embaixo do para-choque

antes = int((A > 0).sum())
# 1) para-barro amarelo nas bordas
borda = (xx < 160) | (xx > w - 160)
A[amarelo & borda] = 0
# 2) vão embaixo do para-choque: o que não é carroceria verde vira sombra escura
vao = (yy >= Y_VAO0) & (yy <= Y_VAO1) & (xx >= X0) & (xx <= X1) & (A > 0) & ~verde
im[..., 0][vao] = 16; im[..., 1][vao] = 17; im[..., 2][vao] = 20
# 3) abaixo do vão, entre os pneus: só sobrava a ponta da fita laranja -> sai
A[(yy > Y_VAO1) & (xx >= X0) & (xx <= X1)] = 0
# 4) qualquer laranja que restou fora do vão (fita) -> sai
A[laranja & ~((yy >= Y_VAO0) & (yy <= Y_VAO1))] = 0
im[..., 3] = A
depois = int((A > 0).sum())

# apara na caixa do que sobrou + folga de 1%
ys, xs = np.where(A > 8)
y0, y1, x0, x1 = ys.min(), ys.max(), xs.min(), xs.max()
f = int(0.01 * (x1 - x0))
y0, x0 = max(0, y0 - f), max(0, x0 - f)
y1, x1 = min(h - 1, y1 + f), min(w - 1, x1 + f)
car = Image.fromarray(im[y0:y1 + 1, x0:x1 + 1].astype(np.uint8), "RGBA")
car.save(f"{out}/carro-traseira-mestre.png")
app = car.resize((480, round(480 * car.height / car.width)), Image.LANCZOS)
app.save(f"{out}/carro-traseira.png", optimize=True)
print(f"pixels do carro antes {antes} depois {depois} (tirados {antes - depois})")
print(f"mestre {car.size}  app {app.size}  proporcao largura/altura {car.width / car.height:.3f}")
