# Linha de posição (06/11): bolinha VERMELHA freando e AZUL acelerando (cores pedidas pelo Flávio), anel da melhor passagem.
# Conta: separação CIEDE2000 normal e com daltonismo simulado, contra o anel (ciano = referência no sistema), o freio e o fundo.
# Controle: o par carro × ciano TEM de repetir 51,0 em deutan (número do avaliador, 08 §5) e o mesmo par repetido TEM de dar 0.
import sys; sys.path.insert(0, sys.argv[1])
from cores import *
bg=hx('#050505')
def linha(a,b,na,nb):
    A,B=hx(a),hx(b)
    v=[de2000(lab(A),lab(B))]+[de2000(lab(sim(A,k)),lab(sim(B,k))) for k in ('protan','deutan','tritan')]
    print('%-46s'%(na+' '+a+' x '+nb+' '+b)+''.join('%8.1f'%x for x in v)+'   contraste %.1f / %.1f'%(cr(A,bg),cr(B,bg)))
print('%-46s%8s%8s%8s%8s'%('par','normal','protan','deutan','tritan'))
linha('#FF7A1A','#7DD3FC','CONTROLE carro','ciano')
linha('#7DD3FC','#7DD3FC','CONTROLE ciano','ciano')
for azul in ('#3B82F6','#2F6BFF','#4F7BFF','#1E5BFF'):
    linha(azul,'#7DD3FC','acel-azul','anel-ciano')
    linha(azul,'#FF5A4E','acel-azul','freio')
for anel in ('#F5F0E0','#D4AF37'):
    linha('#3B82F6',anel,'acel-azul','anel')
    linha('#FF5A4E',anel,'freio','anel')
linha('#FF5A4E','#7DD3FC','freio','anel-ciano')
linha('#8B98AD','#7DD3FC','embalo-cinza','anel-ciano')
