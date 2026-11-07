# Conta da síntese (06/11): perda em ÂMBAR (regra do Flávio de 09/07) × FRAMBOESA (avaliador), contra os vizinhos da tela.
import sys; sys.path.insert(0, sys.argv[1])
from cores import *
bg=hx('#050505')
def linha(a,b,na,nb):
    A,B=hx(a),hx(b)
    v=[de2000(lab(A),lab(B))]+[de2000(lab(sim(A,k)),lab(sim(B,k))) for k in ('protan','deutan','tritan')]
    print('%-40s'%(na+' '+a+' x '+nb+' '+b)+''.join('%8.1f'%x for x in v)+'   contraste %.1f / %.1f'%(cr(A,bg),cr(B,bg)))
print('%-40s%8s%8s%8s%8s'%('par','normal','protan','deutan','tritan'))
for p,np in (('#F59E0B','perdeu-ambar'),('#E8475F','perdeu-framboesa')):
    linha('#4DE8C4',p,'ganhou','%s'%np)
    linha('#FF7A1A',p,'carro','%s'%np)
    linha('#D4AF37',p,'ouro','%s'%np)
    linha('#7DD3FC',p,'ciano','%s'%np)
