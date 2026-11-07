# Contraste WCAG 2.x das cores da linha de posição sobre o fundo #050505 (o mesmo do §5 do ANEXO).
# CONTROLES: #FF5A4E tem de dar 6,6; #3B82F6 5,5; #F5F0E0 17,9 (valores já publicados no ANEXO §5, de avaliador/contas).
def lum(h):
    c = [int(h[i:i+2], 16) / 255 for i in (1, 3, 5)]
    c = [x / 12.92 if x <= 0.04045 else ((x + 0.055) / 1.055) ** 2.4 for x in c]
    return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2]
def contraste(a, b):
    la, lb = sorted((lum(a), lum(b)), reverse=True)
    return (la + 0.05) / (lb + 0.05)
FUNDO = '#050505'
for nome, cor in [('CONTROLE freio', '#FF5A4E'), ('CONTROLE azul antigo', '#3B82F6'), ('CONTROLE texto creme', '#F5F0E0'),
                  ('acelera (linha)', '#38BCFF'), ('alivia (linha)', '#9AA3B2'), ('fantasma creme', '#F5F0E0')]:
    print(f'{nome:24s} {cor}  {contraste(cor, FUNDO):5.1f}:1')
