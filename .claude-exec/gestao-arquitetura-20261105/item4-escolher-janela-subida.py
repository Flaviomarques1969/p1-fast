# Só leitura (item 4, F2): janela e limiar de «velocidade do GPS subindo» que separam acelerar de rolar sem cair no ruído.
# Referência = derivada CENTRADA de ±1 s da velocidade do GPS (vê o futuro: só serve de régua, não roda ao vivo).
# Candidata = diferença PARA TRÁS (o que o cérebro pode fazer ao vivo): kmh(agora) − kmh(agora − J ms) ≥ L km/h.
import json,sys
G=9.80665
def carregar(f):
    partes=json.load(open(f)); am=[]
    for p in partes:
        if p['parte']==0: continue
        a=p['amostras']; a=json.loads(a) if isinstance(a,str) else a; am+=a
    am.sort(key=lambda s:s['Seq']); return [s for s in am if s.get('Tipo')=='gps']
import bisect
for f in sys.argv[1:]:
    g=carregar(f); t=[s['TWall'] for s in g]; v=[s['Dados'].get('kmh') or 0 for s in g]
    gl=[s['Dados'].get('gLong') if s['Dados'].get('zeroOk') else None for s in g]
    def kmh_em(ms):
        i=bisect.bisect_left(t,ms); i=min(max(i,0),len(t)-1); return v[i], t[i]
    print(f[7:26])
    for J in (500,1000):
        for L in (0.1,0.2,0.3,0.5):
            sub_ok=sub_tot=cai_fp=cai_tot=0
            for i in range(len(g)):
                if gl[i] is None or v[i]<30 or abs(gl[i])>=0.10: continue   # só o que hoje é «embalo»
                va,ta=kmh_em(t[i]-1000); vf,tf=kmh_em(t[i]+1000)
                if tf-ta<1500: continue
                aref=(vf-va)/((tf-ta)/1000)/3.6/G
                vb,tb=kmh_em(t[i]-J)
                if t[i]-tb<J*0.6: continue
                cand=(v[i]-vb)>=L
                if aref>0.01: sub_tot+=1; sub_ok+=cand
                elif aref<-0.01: cai_tot+=1; cai_fp+=cand
            print(f'   janela {J} ms limiar +{L} km/h: embalo-subindo que vira acel {100*sub_ok/max(1,sub_tot):.0f}% de {sub_tot} · embalo-caindo que vira acel (erro) {100*cai_fp/max(1,cai_tot):.0f}% de {cai_tot}')
