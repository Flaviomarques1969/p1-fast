#!/usr/bin/env python3
"""Lê o console do medidor (medir-sem-gravador.sh) e resume por visão e por troca de tela.

uso: ler-medidor.py <medidor-*.txt> [--json saida.json]

Fonte de cada número: as linhas «[medidor] …» do próprio arquivo (uma por segundo, escritas pelo MedidorDesempenho.swift na
Apple TV). No modo replay só contam as linhas DEPOIS que a corrida começou a tocar («[replay-prova] já tocando» ou «tocar
apertado»); antes disso o app está escolhendo a sessão. O 1º segundo de cada visão depois de uma troca entra na conta da TROCA,
não na da visão parada (a visão é medida no regime). 22/11 13h5x: também a 1ª linha de segundo DEPOIS do aviso «troca …» vai para
a troca — a linha da visão nova pode sair antes do aviso (a troca caiu perto da virada do segundo) e a espera da troca cair na
linha seguinte (medidor-e-replay.txt t=84/85: 264 ms da troca geral→frenagem contados como da Frenagem).
"""
import collections
import json
import re
import sys

SEG = re.compile(r'\[medidor\] t=(\d+) s · visão (\S+) · respostas (\d+) · espera média (\d+) ms · 95% até (\d+) ms · '
                 r'pior (\d+) ms · ≥100 ms: (\d+) · ≥250 ms: (\d+)')
TROCA = re.compile(r'\[medidor\] troca (\S+)→(\S+) · voltou a responder em (\d+) ms · pior espera no caminho (\d+) ms')
ACESS = re.compile(r'\[medidor\] (?:ligado|acessibilidade) · (.*)')


def ler(caminho):
    linhas = open(caminho, encoding='utf-8', errors='replace').read().splitlines()
    replay = any('-replay-prova' in l or 'modo=replay' in l for l in linhas[:3])
    comecou = not replay
    por_visao = collections.defaultdict(list)
    trocas = []
    acess = []
    ultima_visao = None
    depois_da_troca = False   # a 1ª linha de segundo depois do aviso «troca» é da troca
    for l in linhas:
        if not comecou and ('[replay-prova] já tocando' in l or '[replay-prova] tocar apertado' in l):
            comecou = True
            continue
        m = ACESS.search(l)
        if m:
            acess.append(m.group(1))
        if not comecou:
            continue
        m = SEG.search(l)
        if m:
            t, v, n, media, p95, pior, a100, a250 = m.groups()
            if v != ultima_visao:   # 1º segundo da visão = trecho da troca
                ultima_visao = v
                depois_da_troca = False   # aviso antes da linha da visão nova: esta linha já é a da troca
                continue
            if depois_da_troca:     # a espera da troca pode cair na linha seguinte ao aviso
                depois_da_troca = False
                continue
            por_visao[v].append(dict(n=int(n), media=int(media), p95=int(p95), pior=int(pior), a100=int(a100), a250=int(a250)))
            continue
        m = TROCA.search(l)
        if m:
            de, para, ms, pior = m.groups()
            trocas.append(dict(de=de, para=para, ms=int(ms), pior=int(pior)))
            depois_da_troca = True
    res = {'arquivo': caminho, 'modo': 'replay' if replay else 'parado', 'corrida_tocou': comecou,
           'acessibilidade': sorted(set(acess)), 'visoes': {}, 'trocas': {}}
    for v, ss in por_visao.items():
        n = sum(s['n'] for s in ss)
        res['visoes'][v] = {
            'segundos': len(ss),
            'espera_media_ms': round(sum(s['media'] * s['n'] for s in ss) / n) if n else None,
            'p95_mediana_ms': sorted(s['p95'] for s in ss)[len(ss) // 2],
            'pior_ms': max(s['pior'] for s in ss),
            'esperas_100ms_ou_mais_por_min': round(60 * sum(s['a100'] for s in ss) / len(ss), 1),
            'esperas_250ms_ou_mais_por_min': round(60 * sum(s['a250'] for s in ss) / len(ss), 1),
            # respostas por segundo: com a fila livre, ~50 (uma pergunta a cada 20 ms)
            'respostas_por_s': round(n / len(ss), 1),
        }
    por_par = collections.defaultdict(list)
    for t in trocas:
        por_par[t['para']].append(t)
    for v, ts in por_par.items():
        res['trocas'][v] = {'vezes': len(ts), 'ms': [t['ms'] for t in ts], 'pior_espera_ms': max(t['pior'] for t in ts)}
    return res


def main():
    if len(sys.argv) < 2:
        raise SystemExit(__doc__)
    r = ler(sys.argv[1])
    if '--json' in sys.argv:
        json.dump(r, open(sys.argv[sys.argv.index('--json') + 1], 'w'), ensure_ascii=False, indent=1)
    print(f"{r['arquivo']} · modo {r['modo']} · corrida tocou: {r['corrida_tocou']}")
    for a in r['acessibilidade']:
        print('  acessibilidade:', a)
    print('  visão          seg  respostas/s  espera média  95% (mediana)  pior    ≥100ms/min  ≥250ms/min')
    for v, d in sorted(r['visoes'].items()):
        print(f"  {v:13s} {d['segundos']:4d}  {d['respostas_por_s']:9.1f}  {d['espera_media_ms']:9} ms  {d['p95_mediana_ms']:9} ms"
              f"  {d['pior_ms']:5} ms  {d['esperas_100ms_ou_mais_por_min']:8}  {d['esperas_250ms_ou_mais_por_min']:8}")
    print('  troca para     vezes  tempo até responder (ms)          pior espera')
    for v, d in sorted(r['trocas'].items()):
        print(f"  {v:13s} {d['vezes']:4d}   {str(d['ms'])[:40]:40s} {d['pior_espera_ms']} ms")


if __name__ == '__main__':
    main()
