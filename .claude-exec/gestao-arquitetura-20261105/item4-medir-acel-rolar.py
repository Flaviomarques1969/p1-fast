# Só leitura: G longitudinal do aparelho (gLong, zero do box) × aceleração pela VELOCIDADE DO GPS (dv/dt) — 31/10.
import json,sys,statistics as st
G=9.80665
def carregar(f):
    partes=json.load(open(f)); am=[]
    for p in partes:
        if p['parte']==0: continue
        a=p['amostras']; a=json.loads(a) if isinstance(a,str) else a; am+=a
    am.sort(key=lambda s:s['Seq']); return [s for s in am if s.get('Tipo')=='gps']
def tgps(s):  # hora do GPS quando houver (item 3), senão TWall
    D=s['Dados']; return D.get('tGps') or s['TWall']
for f in sys.argv[1:]:
    g=carregar(f); n=len(g); W=int(sys.argv[0:1] and 6)
    t=[tgps(s)/1000 for s in g]; v=[(s['Dados'].get('kmh') or 0)/3.6 for s in g]
    gl=[s['Dados'].get('gLong') if s['Dados'].get('zeroOk') else None for s in g]
    pares=[];cls={'freio':[0,0,0],'acel':[0,0,0],'embalo':[0,0,0]}
    for i in range(W,n-W):
        dt=t[i+W]-t[i-W]
        if dt<=0.1 or dt>1.0 or v[i]*3.6<30: continue
        a=(v[i+W]-v[i-W])/dt/G
        if gl[i] is None: continue
        pares.append((a,gl[i]))
        c='freio' if gl[i]<=-0.10 else ('acel' if gl[i]>=0.10 else 'embalo')
        cls[c][0 if a>0.01 else (2 if a<-0.01 else 1)]+=1
    if not pares: print(f[7:26],'sem G zerado'); continue
    xa=[p[0] for p in pares]; yg=[p[1] for p in pares]
    mx,my=st.mean(xa),st.mean(yg)
    cov=sum((x-mx)*(y-my) for x,y in pares); vx=sum((x-mx)**2 for x in xa); vy=sum((y-my)**2 for y in yg)
    print(f[7:26],'pares',len(pares),'corr',round(cov/(vx*vy)**.5,3),'inclinação gLong/aGPS',round(cov/vx,3),'desloc',round(my-cov/vx*mx,3))
    for c,(sub,est,cai) in cls.items():
        tot=sub+est+cai
        if tot: print('   ',c,'pts',tot,'vel SUBINDO',round(100*sub/tot),'% · estável',round(100*est/tot),'% · CAINDO',round(100*cai/tot),'%')
