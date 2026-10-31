# Só leitura: tempo da volta freando / acelerando / rolando pelo G longitudinal (gl) — ESTIMATIVA com corte de ±0,10 G.
import json
d=json.load(open('dados-voltas.json')); out={}
for v in d['voltas']:
    t,gl=v['t'],v['gl']; f=a=r=0.0
    if not gl: out[v['id']]='sem G'; continue
    for i in range(1,len(t)):
        dt=t[i]-t[i-1]; g=gl[i]
        if g is None or dt is None: continue
        if g<=-0.10: f+=dt
        elif g>=0.10: a+=dt
        else: r+=dt
    tot=f+a+r
    out[v['id']]={'freando_pct':round(100*f/tot,1),'acelerando_pct':round(100*a/tot,1),'rolando_pct':round(100*r/tot,1),'tempo_s':round(tot,2),'freioMaxG':v['picosG']['freioMax'],'acelMaxG':v['picosG']['acelMax']}
print(json.dumps(out,ensure_ascii=False,indent=1))
