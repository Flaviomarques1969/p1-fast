# Mede, nas gravações reais de 31/10, a hora UTC que vem DENTRO do quadro do RaceBox (ano..seg+nano, offsets 4..19
# do payload 0xFF01) contra o TWall gravado (relógio do notebook) e contra o iTOW. Só leitura.
import json, sys, struct, datetime, statistics, math
def utc_ms(p):
    y, mo, d, h, mi, s, val = struct.unpack_from('<HBBBBBB', p, 4)
    nano = struct.unpack_from('<i', p, 16)[0]
    ok = (val & 0x07) == 0x07
    try: base = datetime.datetime(y, mo, d, h, mi, s, tzinfo=datetime.timezone.utc).timestamp()*1000
    except Exception: return None, val
    return base + nano/1e6, val
def dist(a, b):
    R=6371008.8; la1,lo1,la2,lo2=map(math.radians,(a[0],a[1],b[0],b[1]))
    x=(lo2-lo1)*math.cos((la1+la2)/2); y=la2-la1; return R*math.hypot(x,y)
res={}
for f in sys.argv[1:]:
    partes=json.load(open(f)); am=[]
    for p in partes:
        a=p.get('amostras'); a=json.loads(a) if isinstance(a,str) else a
        if a: am+= [x for x in a if x.get('Tipo')=='gps']
    am.sort(key=lambda x:x['Seq'])
    linhas=[]; vals={}
    for x in am:
        rh=x.get('RawHex');
        if not rh: continue
        b=bytes.fromhex(rh); p=b[6:6+80]
        if len(p)<80: continue
        u,val=utc_ms(p); itow=struct.unpack_from('<I',p,0)[0]
        vals[val]=vals.get(val,0)+1
        linhas.append(dict(u=u,ok=(val&7)==7,itow=itow,tw=x['TWall'],lat=x['Dados']['lat'],lon=x['Dados']['lon'],kmh=x['Dados']['kmh']))
    okl=[l for l in linhas if l['ok'] and l['u']]
    difs=[l['tw']-l['u'] for l in okl]
    # iTOW - UTC (segundo do dia GPS - segundo do dia UTC)
    gu=[((l['itow']-(l['u']%(7*86400000)) + 0 )) for l in okl]
    # dt da UTC entre pontos seguidos
    dts=[okl[i]['u']-okl[i-1]['u'] for i in range(1,len(okl))]
    dtw=[okl[i]['tw']-okl[i-1]['tw'] for i in range(1,len(okl))]
    # velocidade dist/dt pela UTC e pelo TWall vs kmh do aparelho, só >30 km/h
    def erros(campo):
        n=e=0
        for i in range(1,len(okl)):
            a,b=okl[i-1],okl[i]
            if b['kmh']<=30: continue
            dt=(b[campo]-a[campo])/1000
            n+=1
            if dt<=0: e+=1; continue
            v=dist((a['lat'],a['lon']),(b['lat'],b['lon']))/dt*3.6
            if abs(v-(a['kmh']+b['kmh'])/2)>20: e+=1
        return n,e
    q=lambda xs,pp: sorted(xs)[int(pp*(len(xs)-1))]
    res[f.split('/')[-1]]=dict(pontos=len(linhas), validade=vals, validos=len(okl),
        dia_utc_primeiro=datetime.datetime.fromtimestamp(okl[0]['u']/1000,datetime.timezone.utc).isoformat(),
        twall_menos_utc_ms=dict(mediana=round(statistics.median(difs),1), p01=round(q(difs,.01),1), p99=round(q(difs,.99),1)),
        itow_menos_utc_s=sorted(set(round(g/1000) for g in gu))[:5],
        dt_utc_ms=dict(min=round(min(dts),1), max=round(max(dts),1), iguais40=sum(1 for d in dts if abs(d-40)<1)),
        dt_twall_ms=dict(min=min(dtw), max=max(dtw), ate5=sum(1 for d in dtw if d<=5)),
        vel_erro_20kmh_pela_utc=erros('u'), vel_erro_20kmh_pelo_twall=erros('tw'))
print(json.dumps(res, indent=1, ensure_ascii=False))
