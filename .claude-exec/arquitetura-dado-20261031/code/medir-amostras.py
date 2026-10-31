# Mede, nas 3 sessões de 31/10 (cópia local da nuvem, só leitura), o que a arquitetura entregou:
# continuidade (Seq, relógio do GPS iTOW dentro do RawHex), ritmo de chegada no notebook (TWall), atraso
# notebook × hora do GPS, ordem das partes, tamanho por amostra/segundo, quanto do volume é repetido.
# Uso: python3 -I medir-amostras.py <pasta-fonte> <saida.json>
import json, sys, glob, os, struct, statistics as st, datetime as dt
fonte, saida = sys.argv[1], sys.argv[2]
def pct(v, p):
    v = sorted(v); k = (len(v) - 1) * p; f = int(k); c = min(f + 1, len(v) - 1); return v[f] + (v[c] - v[f]) * (k - f)
def decod(hx):
    b = bytes.fromhex(hx)
    if b[:4] != b'\xb5\x62\xff\x01': return None
    n = struct.unpack_from('<H', b, 4)[0]; p = b[6:6 + n]
    if len(p) < 80: return None
    ck_a = ck_b = 0
    for x in b[2:6 + n]: ck_a = (ck_a + x) & 255; ck_b = (ck_b + ck_a) & 255
    ok = len(b) >= 8 + n and b[6 + n] == ck_a and b[7 + n] == ck_b
    itow = struct.unpack_from('<I', p, 0)[0]
    ano, mes, dia, h, mi, s = struct.unpack_from('<HBBBBB', p, 4)
    nano = struct.unpack_from('<i', p, 16)[0]
    t = dt.datetime(ano, mes, dia, h, mi, s, tzinfo=dt.timezone.utc).timestamp() * 1000 + nano / 1e6
    vel = struct.unpack_from('<i', p, 48)[0] * 0.0036
    lon, lat = struct.unpack_from('<ii', p, 24)
    return dict(itow=itow, utc_ms=t, kmh=vel, lat=lat * 1e-7, lon=lon * 1e-7, ck=ok, nbytes=len(b))
res = {}
for f in sorted(glob.glob(os.path.join(fonte, '*.json'))):
    linhas = json.load(open(f))
    meta = [l for l in linhas if l['parte'] == 0][0]['sessao_meta']
    partes = sorted([l for l in linhas if l['parte'] > 0], key=lambda l: l['parte'])
    am = []; ordem_ok = True; ultimo = 0; fronteira = []
    for l in partes:
        a = l['amostras']; a = json.loads(a) if isinstance(a, str) else a
        seqs = [x['Seq'] for x in a]
        if seqs != sorted(seqs) or seqs[0] <= ultimo: ordem_ok = False
        fronteira.append((l['parte'], seqs[0], seqs[-1])); ultimo = seqs[-1]; am += a
    seq = [x['Seq'] for x in am]
    falta_seq = sum(b - a - 1 for a, b in zip(seq, seq[1:]) if b - a > 1)
    dup_seq = len(seq) - len(set(seq))
    tw = [x['TWall'] for x in am]; dtw = [b - a for a, b in zip(tw, tw[1:])]
    tm = [x['TMono'] for x in am]; dtm = [b - a for a, b in zip(tm, tm[1:])]
    dec = [decod(x['RawHex']) if x.get('RawHex') else None for x in am]
    sem_raw = sum(1 for d in dec if d is None)
    ck_ruim = sum(1 for d in dec if d and not d['ck'])
    it = [d['itow'] for d in dec if d]; dit = [b - a for a, b in zip(it, it[1:])]
    perdidos_gps = sum(round(d / 40) - 1 for d in dit if d > 40)          # quadros que o GPS fez e não chegaram
    buracos_gps = [d for d in dit if d > 40]
    repetidos_gps = sum(1 for d in dit if d == 0)
    atraso = [x['TWall'] - d['utc_ms'] for x, d in zip(am, dec) if d]     # chegada no notebook − hora do GPS (inclui erro do relógio do notebook)
    kmh_dif = [abs(x['Dados']['kmh'] - d['kmh']) for x, d in zip(am, dec) if d]
    # tamanho: JSON compacto por amostra e de cada pedaço
    tam = [len(json.dumps(x, separators=(',', ':'), ensure_ascii=False)) for x in am]
    raw = [len(x.get('RawHex') or '') for x in am]
    dados = [len(json.dumps(x['Dados'], separators=(',', ':'))) for x in am]
    sid = [len(json.dumps(x.get('SessaoId', ''))) + len('"SessaoId":,') for x in am]
    dur = (tw[-1] - tw[0]) / 1000
    d0, d1 = am[0]['Dados'], am[-1]['Dados']
    res[meta['sessao_id_origem']] = dict(
        n=len(am), n_meta=meta['n_amostras'], n_motor=meta['n_motor'], partes=len(partes), tam_parte=sorted(set(len(json.loads(l['amostras']) if isinstance(l['amostras'], str) else l['amostras']) for l in partes)),
        ordem_partes_ok=ordem_ok, seq_falta=falta_seq, seq_dup=dup_seq, dur_s=round(dur, 1), pontos_s=round(len(am) / dur, 2),
        twall_ms=dict(med=st.median(dtw), p05=pct(dtw, .05), p95=pct(dtw, .95), p99=pct(dtw, .99), max=max(dtw), n_gt_100=sum(d > 100 for d in dtw), n_gt_200=sum(d > 200 for d in dtw), n_gt_1000=sum(d > 1000 for d in dtw), n_le_5=sum(d <= 5 for d in dtw)),
        tmono_ms=dict(med=st.median(dtm), max=max(dtm), dif_twall_max=max(abs(a - b) for a, b in zip(dtw, dtm))),
        gps_itow=dict(med=st.median(dit), max=max(dit), quadros_perdidos=perdidos_gps, buracos=len(buracos_gps), maior_buraco_ms=max(buracos_gps) if buracos_gps else 0, repetidos=repetidos_gps, sem_rawhex=sem_raw, checksum_ruim=ck_ruim),
        atraso_notebook_ms=dict(med=round(st.median(atraso), 1), p05=round(pct(atraso, .05), 1), p95=round(pct(atraso, .95), 1), p99=round(pct(atraso, .99), 1), max=round(max(atraso), 1), espalhamento_p05_p95=round(pct(atraso, .95) - pct(atraso, .05), 1)),
        kmh_dados_vs_raw=dict(max_dif=round(max(kmh_dif), 4)),
        bytes=dict(por_amostra_med=st.median(tam), rawhex_med=st.median(raw), dados_med=st.median(dados), sessaoid_med=st.median(sid), total_json=sum(tam), por_segundo=round(sum(tam) / dur), por_hora_MB=round(sum(tam) / dur * 3600 / 1e6, 1),
                   pct_rawhex=round(100 * sum(raw) / sum(tam), 1), pct_dados=round(100 * sum(dados) / sum(tam), 1), pct_sessaoid=round(100 * sum(sid) / sum(tam), 1), raw_binario_bytes=dec[0]['nbytes'] if dec[0] else None),
        inicio=dict(kmh=round(d0['kmh'], 1), zeroOk=d0.get('zeroOk'), hora=dt.datetime.fromtimestamp(tw[0] / 1000, dt.timezone(dt.timedelta(hours=-3))).strftime('%H:%M:%S')),
        fim=dict(kmh=round(d1['kmh'], 1), hora=dt.datetime.fromtimestamp(tw[-1] / 1000, dt.timezone(dt.timedelta(hours=-3))).strftime('%H:%M:%S')),
        zeroOk_pct=round(100 * sum(1 for x in am if x['Dados'].get('zeroOk')) / len(am), 1),
        meta_campos=sorted(meta.keys()))
json.dump(res, open(saida, 'w'), indent=1, ensure_ascii=False)
for k, v in res.items():
    print('=====', k); [print(' ', a, ':', b) for a, b in v.items()]
