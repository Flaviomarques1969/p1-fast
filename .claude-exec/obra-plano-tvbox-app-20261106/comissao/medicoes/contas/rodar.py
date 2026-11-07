import sys; sys.path.insert(0, sys.argv[1])
from cores import *
fundos={'#02030A (04)':hx('#02030A'),'#0A0E18 (app hoje)':hx('#0A0E18'),'#050505 (neutro)':hx('#050505')}
T1=hx('#F5F0E0')
cores={'texto1 F5F0E0':T1,'texto2 62%':None,'texto3 38%':None,'texto3 45%':None,'ouro D4AF37':hx('#D4AF37'),'brilho F0DCA0':hx('#F0DCA0'),
 'champanhe C9A961':hx('#C9A961'),'laranja FF7A1A':hx('#FF7A1A'),'ciano 7DD3FC':hx('#7DD3FC'),'freio FF5A4E':hx('#FF5A4E'),'acel 3FE08C':hx('#3FE08C'),
 'ganhou 6BCF6B':hx('#6BCF6B'),'perdeu FF5555':hx('#FF5555'),'ambar F59E0B':hx('#F59E0B'),'erro EF4444':hx('#EF4444'),'seloOn 22C55E':hx('#22C55E'),
 'rampa 5A5649':hx('#5A5649'),'rampa 9A927E':hx('#9A927E'),'embalo 35%':None}
alfa={'texto2 62%':.62,'texto3 38%':.38,'texto3 45%':.45,'embalo 35%':.35}
print('CONTRASTE WCAG (cor sobre fundo)')
print('%-20s'%'cor'+''.join('%18s'%k for k in fundos))
for n,c in cores.items():
    linha='%-20s'%n
    for fk,f in fundos.items():
        cc=sobre(T1,alfa[n],f) if c is None else c
        linha+='%18.1f'%cr(cc,f)
    print(linha)
print()
pares=[('laranja FF7A1A','ouro D4AF37'),('laranja FF7A1A','ciano 7DD3FC'),('laranja FF7A1A','ambar F59E0B'),('ouro D4AF37','ambar F59E0B'),
 ('freio FF5A4E','acel 3FE08C'),('ganhou 6BCF6B','perdeu FF5555'),('laranja FF7A1A','freio FF5A4E'),('laranja FF7A1A','perdeu FF5555'),
 ('ouro D4AF37','acel 3FE08C'),('ouro D4AF37','ganhou 6BCF6B'),('seloOn 22C55E','ambar F59E0B'),('ciano 7DD3FC','texto1 F5F0E0'),('ouro D4AF37','texto1 F5F0E0')]
print('DIFERENCA DE COR CIEDE2000 (>= ~20 = facil de separar num traco; < ~10 = confunde)')
print('%-34s%9s%9s%9s%9s'%('par','normal','protan','deutan','tritan'))
for a,b in pares:
    A,B=cores[a],cores[b]
    v=[de2000(lab(A),lab(B))]+[de2000(lab(sim(A,k)),lab(sim(B,k))) for k in ('protan','deutan','tritan')]
    print('%-34s'%(a+' x '+b)+''.join('%9.1f'%x for x in v))
print()
for n in ('laranja FF7A1A','ouro D4AF37','freio FF5A4E','acel 3FE08C','ganhou 6BCF6B','perdeu FF5555'):
    c=cores[n]; print(n,'L*=%.0f'%lab(c)[0],'deutan->#%02X%02X%02X'%tuple(round(x) for x in sim(c,'deutan')))
