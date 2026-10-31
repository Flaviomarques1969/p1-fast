# Só leitura: mede "picos" na linha do carro em 31/10 — velocidade do aparelho × velocidade
# calculada pela posição com a hora do notebook (TWall) × com a hora do GPS (iTOW do quadro bruto).
import json,math,sys,statistics as st
def R(lat1,lon1,lat2,lon2):
    k=math.pi/180; x=(lon2-lon1)*k*math.cos((lat1+lat2)/2*k); y=(lat2-lat1)*k; return 6371000*math.hypot(x,y)
res={}
for f in sys.argv[1:]:
    d=json.load(open(f)); pts=[a for p in d for a in (p.get('amostras') or [])]; pts.sort(key=lambda a:a['Seq'])
    def itow(a): h=a['RawHex']; return int.from_bytes(bytes.fromhex(h[12:20]),'little')
    picW=picG=0; difW=[];difG=[]; n=0; jit=[]
    for i in range(1,len(pts)-1):
        a,b=pts[i-1],pts[i]; A,B=a['Dados'],b['Dados']
        if B['kmh']<30: continue
        dist=R(A['lat'],A['lon'],B['lat'],B['lon'])
        dtW=(b['TWall']-a['TWall'])/1000; dtG=(itow(b)-itow(a))/1000
        n+=1
        vW=dist/dtW*3.6 if dtW>0.0005 else 999
        vG=dist/dtG*3.6 if dtG>0 else 999
        eW=abs(vW-B['kmh']); eG=abs(vG-B['kmh']); difW.append(min(eW,999)); difG.append(min(eG,999))
        if eW>20: picW+=1
        if eG>20: picG+=1
        # desvio lateral do ponto em relação à reta entre vizinhos (pico no traçado)
        C=pts[i+1]['Dados']; dab=R(A['lat'],A['lon'],C['lat'],C['lon'])
        if dab>0.5:
            # área do triângulo / base
            x1,y1=0,0
            k=math.pi/180;cx=math.cos(A['lat']*k)*6371000*k;cy=6371000*k
            xb,yb=(B['lon']-A['lon'])*cx,(B['lat']-A['lat'])*cy; xc,yc=(C['lon']-A['lon'])*cx,(C['lat']-A['lat'])*cy
            jit.append(abs(xb*yc-xc*yb)/dab)
    dur=(pts[-1]['TWall']-pts[0]['TWall'])/1000
    res[f.split('/')[-1]]={'pares_acima_30kmh':n,'picos_hora_notebook_>20kmh':picW,'pct_notebook':round(100*picW/n,2),
      'picos_hora_gps_>20kmh':picG,'pct_gps':round(100*picG/n,3),'erro_mediano_notebook_kmh':round(st.median(difW),2),
      'erro_mediano_gps_kmh':round(st.median(difG),2),'picos_por_minuto_notebook':round(picW/(dur/60),1),
      'desvio_lateral_tracado_m_p50':round(st.median(jit),3),'desvio_lateral_tracado_m_p99':round(sorted(jit)[int(len(jit)*.99)],3),'desvio_lateral_max_m':round(max(jit),3)}
print(json.dumps(res,indent=1,ensure_ascii=False))
