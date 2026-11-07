import sys; sys.path.insert(0, sys.argv[1])
from cores import *
bg=hx('#050505'); T1=hx('#F5F0E0')
def linha(a,b,na,nb):
    A,B=hx(a),hx(b)
    v=[de2000(lab(A),lab(B))]+[de2000(lab(sim(A,k)),lab(sim(B,k))) for k in ('protan','deutan','tritan')]
    print('%-30s'%(na+' '+a+' x '+nb+' '+b)+''.join('%8.1f'%x for x in v)+'   contraste %.1f / %.1f'%(cr(A,bg),cr(B,bg)))
print('%-30s%8s%8s%8s%8s'%('par','normal','protan','deutan','tritan'))
# ganhou x perdeu
for g in ('#6BCF6B','#2FE0B0','#4DE8C4','#7CF0D0','#B6F2A0'):
    for p in ('#FF5555','#FF4D6D','#F0446E','#E8475F','#D9465A'):
        linha(g,p,'ganhou','perdeu')
print()
for a in ('#3FE08C','#4DE8C4','#9BEA6E','#E6F0A0'):
    linha('#FF5A4E',a,'freio','acel')
print()
for c in ('#7DD3FC','#5CC8FF','#8FDFFF'):
    linha('#FF7A1A',c,'carro','ref')
print()
# ouro x ganhou novo / ouro x ref
for g in ('#4DE8C4','#2FE0B0'):
    linha('#D4AF37',g,'ouro','ganhou'); linha('#7DD3FC',g,'ciano','ganhou')
print()
for a in (.35,.42,.45,.50):
    c=sobre(T1,a,bg); print('texto1 a %d%% sobre 050505 -> contraste %.1f'%(a*100,cr(c,bg)))
for h in ('#5A5649','#6E6958','#7A7462','#9A927E','#CDBF9C'):
    print('rampa',h,'contraste %.1f'%cr(hx(h),bg))
