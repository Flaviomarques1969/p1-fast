# Escolhe 250 pontos seguidos (10 s) de 31/10 com mais picos de velocidade pelo TWall e gera o C# do teste.
import json, sys, struct, math, datetime
f=sys.argv[1]; out=sys.argv[2]
partes=json.load(open(f)); am=[]
for p in partes:
    a=p.get('amostras'); a=json.loads(a) if isinstance(a,str) else a
    if a: am+=[x for x in a if x.get('Tipo')=='gps' and x.get('RawHex')]
am.sort(key=lambda x:x['Seq'])
def utc(h):
    p=bytes.fromhex(h)[6:]
    y,mo,d,hh,mi,s,val=struct.unpack_from('<HBBBBBB',p,4); nano=struct.unpack_from('<i',p,16)[0]
    return datetime.datetime(y,mo,d,hh,mi,s,tzinfo=datetime.timezone.utc).timestamp()*1000+nano/1e6
def dist(a,b):
    R=6371008.8; la1,lo1,la2,lo2=map(math.radians,(a['Dados']['lat'],a['Dados']['lon'],b['Dados']['lat'],b['Dados']['lon']))
    return R*math.hypot((lo2-lo1)*math.cos((la1+la2)/2),la2-la1)
def erro(a,b,t):
    dt=(t(b)-t(a))/1000
    if b['Dados']['kmh']<=30: return 0
    if dt<=0: return 1
    return 1 if abs(dist(a,b)/dt*3.6-(a['Dados']['kmh']+b['Dados']['kmh'])/2)>20 else 0
N=250; tw=lambda x:x['TWall']; tu=lambda x:utc(x['RawHex'])
e=[erro(am[i-1],am[i],tw) for i in range(1,len(am))]
best=max(range(0,len(e)-N), key=lambda i: sum(e[i:i+N-1]))
jan=am[best:best+N]
ew=sum(erro(jan[i-1],jan[i],tw) for i in range(1,N)); eu=sum(erro(jan[i-1],jan[i],tu) for i in range(1,N))
print('inicio seq',jan[0]['Seq'],'picos TWall',ew,'picos UTC',eu, 'kmh', min(x['Dados']['kmh'] for x in jan), max(x['Dados']['kmh'] for x in jan))
with open(out,'w') as o:
    o.write('// GERADO por escolher-janela.py (item 3, 06/11/2026) a partir de .claude-exec/voltas-bubi-20261031/fonte/\n')
    o.write('// %s: 250 quadros seguidos (Seq %d..%d), a janela de 10 s com mais picos de velocidade pelo TWall\n' % (f.split('/')[-1], jan[0]['Seq'], jan[-1]['Seq']))
    o.write('// (%d pares com erro > 20 km/h pelo TWall × %d pela UTC do quadro). RawHex = quadro UBX inteiro; TWall = gravado.\n' % (ew, eu))
    o.write('namespace P1Fast.Cockpit.Domain.Tests;\n\ninternal static class QuadrosReais3110\n{\n    public const int PicosPeloTWall = %d;\n    public const int PicosPelaUtc = %d;\n' % (ew,eu))
    o.write('    public static readonly (string RawHex, long TWall, double Kmh, double Lat, double Lon)[] Pontos =\n    {\n')
    for x in jan:
        o.write('        ("%s", %d, %r, %r, %r),\n' % (x['RawHex'], x['TWall'], x['Dados']['kmh'], x['Dados']['lat'], x['Dados']['lon']))
    o.write('    };\n}\n')
