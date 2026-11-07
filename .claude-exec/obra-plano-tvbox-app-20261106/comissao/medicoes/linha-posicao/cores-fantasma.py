# Fantasma da linha de posição (07/11): cores REAIS da tela (COR_FASE do mockup) × candidatos ao fantasma.
# Controle: freio × dourado TEM de repetir 7,8 em deutan (cores-bolinha.saida.txt) e o mesmo par repetido TEM de dar 0.
import sys; sys.path.insert(0, sys.argv[1])
from cores import *
bg=hx('#02030A')
def linha(a,b,na,nb):
    A,B=hx(a),hx(b)
    v=[de2000(lab(A),lab(B))]+[de2000(lab(sim(A,k)),lab(sim(B,k))) for k in ('protan','deutan','tritan')]
    print('%-44s'%(na+' '+a+' x '+nb+' '+b)+''.join('%8.1f'%x for x in v)+'   min %.1f'%min(v[1:]))
print('%-44s%8s%8s%8s%8s'%('par','normal','protan','deutan','tritan'))
linha('#FF5A4E','#D4AF37','CONTROLE freio','dourado')
linha('#D4AF37','#D4AF37','CONTROLE dourado','dourado')
for nome,f in (('dourado','#D4AF37'),('creme','#F5F0E0'),('branco','#FFFFFF'),('ciano','#7DD3FC'),('violeta','#A78BFA'),('magenta','#E879F9')):
    for fn,c in (('freio','#FF5A4E'),('acel','#38BCFF'),('alivio','#9AA3B2')):
        linha(c,f,fn,'fant-'+nome)
# a bolinha entre si (cores reais da tela)
linha('#38BCFF','#FF5A4E','acel','freio')
linha('#9AA3B2','#FF5A4E','alivio','freio')
linha('#38BCFF','#9AA3B2','acel','alivio')
