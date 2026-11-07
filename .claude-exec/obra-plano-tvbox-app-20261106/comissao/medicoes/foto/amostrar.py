import struct, sys
p = sys.argv[1]
d = open(p,'rb').read()
off = struct.unpack_from('<I', d, 10)[0]
w, h = struct.unpack_from('<ii', d, 18)
bpp = struct.unpack_from('<H', d, 28)[0]
bypp = bpp // 8
row = ((w * bypp + 3) // 4) * 4
top_down = h < 0; h = abs(h)
def px(x, y):
    yy = y if top_down else (h - 1 - y)
    i = off + yy * row + x * bypp
    b, g, r = d[i], d[i+1], d[i+2]
    return r, g, b
def media(x0, y0, x1, y1):
    n = 0; s = [0,0,0]
    for y in range(y0, y1):
        for x in range(x0, x1):
            c = px(x, y); s[0]+=c[0]; s[1]+=c[1]; s[2]+=c[2]; n+=1
    return tuple(round(v/n) for v in s)
print('tamanho', w, h, 'bpp', bpp)
regioes = {
 'fundo TV meio (entre mapa e painel)': (700, 450, 760, 520),
 'fundo TV direita baixo': (950, 690, 1050, 730),
 'fundo TV esquerda alto': (180, 330, 240, 370),
 'fundo TV dentro do laco do mapa': (450, 520, 480, 560),
 'parede (acima da TV)': (300, 120, 500, 180),
 'parede (direita)': (1200, 300, 1250, 400),
 'borda preta da TV (moldura)': (600, 812, 680, 822),
 'texto 145 (miolo do 1)': (826, 385, 834, 435),
 'carro laranja (centro)': (406, 620, 414, 628),
}
for k, r in regioes.items():
    print(k, media(*r))
