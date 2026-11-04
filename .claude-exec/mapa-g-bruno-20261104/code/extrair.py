# Mapa de G do Bruno (4 voltas da manhã 31/10). Só leitura da fonte (cópia da nuvem em voltas-bubi-20261031/fonte).
# Relógio = hora do GPS (iTOW, bytes 6-9 do RawHex), nunca TWall (tremor p99 ~0,3 s). Metro = projeção no traçado
# da melhor volta (grade 5 m de dados-voltas.json). Saída: pontos.json (por volta, grade de 2 m + 25 Hz cru).
import json, math, os, bisect
BASE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SRC = os.path.join(os.path.dirname(BASE), 'voltas-bubi-20261031')
DV = json.load(open(os.path.join(SRC, 'dados-voltas.json')))
DB = json.load(open(os.path.join(SRC, 'dados-brutos.json')))
ref = next(v for v in DV['voltas'] if v['id'] == DV['melhor'])
k = math.pi / 180; LAT0 = ref['lat'][0]
cx, cy = math.cos(LAT0 * k) * 6371000 * k, 6371000 * k
xy = lambda la, lo: ((lo - ref['lng'][0]) * cx, (la - ref['lat'][0]) * cy)
R = [xy(a, b) for a, b in zip(ref['lat'], ref['lng'])]; G = DV['grade']; NR = len(R)
def projetar(px, py, i0, janela=40):
    best = (1e18, None)
    for i in range(max(0, i0 - 5), min(NR - 1, i0 + janela)):
        ax, ay = R[i]; bx, by = R[i + 1]; dx, dy = bx - ax, by - ay; L2 = dx * dx + dy * dy or 1e-9
        f = max(0, min(1, ((px - ax) * dx + (py - ay) * dy) / L2)); qx, qy = ax + f * dx, ay + f * dy
        e = (px - qx) ** 2 + (py - qy) ** 2
        if e < best[0]:
            lado = (dx * (py - ay) - dy * (px - ax)) / math.sqrt(L2)   # + = à esquerda do traçado de referência
            best = (e, i, G[i] + f * (G[i + 1] - G[i]), lado)
    return best
f = os.path.join(SRC, 'fonte', 'sessao-2026-10-31T14-19-34-408.json')
am = []
for l in json.load(open(f)):
    if l.get('parte') == 0: continue
    a = l['amostras']; am += json.loads(a) if isinstance(a, str) else a
am = sorted((a for a in am if a['Tipo'] == 'gps'), key=lambda a: a['Seq'])
itow = lambda a: int.from_bytes(bytes.fromhex(a['RawHex'][12:20]), 'little') / 1000
saida = {'fonte': os.path.basename(f), 'voltas': []}
voltas_cer = [v for v in DB['voltas'] if v['sessao'] == 1]
for v in voltas_cer:
    pts = [a for a in am if v['inicioT'] - 2000 <= a['TWall'] <= v['fimT'] + 2000]
    # cruzamento da linha pelo metro projetado: começo = último ponto com metro alto antes do zero; fim idem
    lista, i0 = [], 0
    for a in pts:
        D = a['Dados']; px, py = xy(D['lat'], D['lon'])
        # janela larga: a volta pode começar perto do fim do traçado
        cands = [projetar(px, py, i0, 80)] if lista else [projetar(px, py, j, 80) for j in (0, NR - 80)]
        if lista and i0 > NR - 90: cands.append(projetar(px, py, 0, 40))
        e, i, m, lado = min(cands, key=lambda r: r[0])
        lista.append({'tg': itow(a), 'tw': a['TWall'], 'm': m, 'i': i, 'lado': lado, 'kmh': D['kmh'], 'gl': D['gLong'], 'ga': D['gLat'], 'ok': D['zeroOk'], 'lat': D['lat'], 'lng': D['lon']})
        i0 = i
    # corta da passagem pela linha (metro dá a volta de ~5340 para ~0) até a próxima
    cortes = [j for j in range(1, len(lista)) if lista[j - 1]['m'] > G[-1] - 100 and lista[j]['m'] < 100]
    a0 = cortes[0]; a1 = cortes[-1] if len(cortes) > 1 else None
    def cruz(j):   # hora do GPS interpolada no metro 0 (ponto j-1 perto do fim, j perto do começo)
        p, q = lista[j - 1], lista[j]; dp = G[-1] - p['m']; dist = dp + q['m'] or 1e-9
        return p['tg'] + (q['tg'] - p['tg']) * dp / dist
    t0 = cruz(a0)
    seq = lista[a0:a1] if a1 else lista[a0:]
    tfim = cruz(a1) if a1 else None
    # monotônico em metro
    mono, mx = [], -1
    for q in seq:
        if q['m'] > mx: mono.append(q); mx = q['m']
    ms = [q['m'] for q in mono]
    def em(campo, m):
        j = bisect.bisect_left(ms, m)
        if j <= 0: return mono[0][campo]
        if j >= len(ms): return mono[-1][campo]
        a, b = mono[j - 1], mono[j]; fr = (m - a['m']) / (b['m'] - a['m'])
        return a[campo] + (b[campo] - a[campo]) * fr
    PASSO = 2; grade = [x * PASSO for x in range(int(G[-1] // PASSO) + 1)]
    o = {'id': f"manha-{v['n']}", 'n': v['n'], 'inicio': v['inicio'], 'tempoCerebroS': v['tempoS'], 'tempoGpsS': round(tfim - t0, 3) if tfim else None,
         'entrouBox': v['n'] == 4, 'zeroOk': sum(q['ok'] for q in seq) / len(seq),
         'grade': grade, 't': [round(em('tg', m) - t0, 3) for m in grade], 'kmh': [round(em('kmh', m), 1) for m in grade],
         'gl': [round(em('gl', m), 3) for m in grade], 'ga': [round(em('ga', m), 3) for m in grade], 'lado': [round(em('lado', m), 2) for m in grade],
         'lat': [round(em('lat', m), 6) for m in grade], 'lng': [round(em('lng', m), 6) for m in grade],
         'cru': [[round(q['tg'] - t0, 3), round(q['m'], 1), q['kmh'], q['gl'], q['ga']] for q in seq]}
    saida['voltas'].append(o)
    print(o['id'], 'cérebro', v['tempoS'], 'GPS', o['tempoGpsS'], 'pontos', len(seq), 'zeroOk', round(o['zeroOk'], 3), 'desvio lateral máx', max(abs(x) for x in o['lado']))
saida['trechos'] = DV['trechos']; saida['refLat'] = ref['lat']; saida['refLng'] = ref['lng']; saida['refGrade'] = G
json.dump(saida, open(os.path.join(BASE, 'pontos.json'), 'w'), separators=(',', ':'))
