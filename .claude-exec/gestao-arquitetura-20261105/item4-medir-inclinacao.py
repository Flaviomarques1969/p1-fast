# Só leitura: zero por SUBTRAÇÃO (o de hoje) × zero por ROTAÇÃO (direção da gravidade aprendida parado), contra a
# aceleração pela velocidade do GPS. 31/10, sessão 11h19 (zero = parada final da 11h11, a anterior no box).
import json,math,statistics as st
G=9.80665
def carregar(f):
    partes=json.load(open(f)); am=[]
    for p in partes:
        if p['parte']==0: continue
        a=p['amostras']; a=json.loads(a) if isinstance(a,str) else a; am+=a
    am.sort(key=lambda s:s['Seq']); return [s for s in am if s.get('Tipo')=='gps']
def zero(g):
    par=[s for s in g if s['Dados'].get('kmh') is not None and s['Dados']['kmh']<0.5][-125:]
    return [sum(s['Dados'][k] for s in par)/len(par) for k in ('gx','gy','gz')]
def norm(v): n=math.sqrt(sum(x*x for x in v)); return [x/n for x in v]
def dot(a,b): return sum(x*y for x,y in zip(a,b))
def cross(a,b): return [a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]]
def reg(pares):
    xa=[p[0] for p in pares]; yg=[p[1] for p in pares]; mx,my=st.mean(xa),st.mean(yg)
    cov=sum((x-mx)*(y-my) for x,y in pares); vx=sum((x-mx)**2 for x in xa); vy=sum((y-my)**2 for y in yg)
    rms=math.sqrt(st.mean([(y-x)**2 for x,y in pares]))
    return round(cov/(vx*vy)**.5,3), round(cov/vx,3), round(rms,3)
z0=zero(carregar('sessao-2026-10-31T14-11-22-032.json'))
d=norm(z0); ex=[1,0,0]
f=norm([ex[i]-dot(ex,d)*d[i] for i in range(3)])
l=cross(d,f)
print('zero',[round(x,4) for x in z0],'|zero|',round(math.sqrt(dot(z0,z0)),3),'inclinação do aparelho',round(math.degrees(math.acos(abs(d[2]))),1),'graus')
g=carregar('sessao-2026-10-31T14-19-34-408.json'); W=6
t=[s['TWall']/1000 for s in g]; v=[(s['Dados'].get('kmh') or 0)/3.6 for s in g]
ps=[];pr=[];lat_s=[];lat_r=[]
for i in range(W,len(g)-W):
    dt=t[i+W]-t[i-W]
    if dt<=0.1 or dt>1.0 or v[i]*3.6<30: continue
    a=(v[i+W]-v[i-W])/dt/G; D=g[i]['Dados']; m=[D['gx'],D['gy'],D['gz']]
    sub=m[0]-z0[0]; rot=dot(m,f)
    ps.append((a,sub)); pr.append((a,rot))
    lat_s.append(-(m[1]-z0[1])); lat_r.append(dot(m,l))
print('SUBTRAÇÃO (hoje): corr, inclinação, erro rms G =',reg(ps))
print('ROTAÇÃO (gravidade): corr, inclinação, erro rms G =',reg(pr))
c=reg(list(zip(lat_s,lat_r))); print('lateral sub × rot: corr, incl =',c[:2])
print('pico de freada sub',round(min(p[1] for p in ps),3),'rot',round(min(p[1] for p in pr),3),'GPS',round(min(p[0] for p in ps),3))
