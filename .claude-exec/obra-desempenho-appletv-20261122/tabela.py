#!/usr/bin/env python3
"""Tabela das medições na Apple TV, lida dos resumos/*.json (saída do ler-trace.py). Fonte de cada número: o .trace homônimo."""
import json, glob, os
NOMES = {'geral': 'Visão geral', 'frenagem': 'Frenagem', 'ponto': 'Ponto ideal', 'motor': 'Motor', 'suspensao': 'Suspensão',
         'equipamentos': 'Equipamentos (Telemetria)', 'inicio': 'Tela inicial',
         'telemetria-cd70': 'Telemetria nova (cd7029110)'}
linhas = []
for f in sorted(glob.glob(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'resumos', '*.json'))):
    base = os.path.basename(f)[:-5]
    if base.startswith(('t1', 'sim-')):
        continue
    modo, visao = base.replace('tp-', '').split('-', 1)
    if base.startswith('sys-'):
        continue
    r = json.load(open(f))
    ax = dict(r['assuntos_principal_ms']).get('SwiftUI: árvore de acessibilidade', 0)
    fundo = r['cpu_total_ms'] - r['principal_ms']
    linhas.append(dict(visao=visao, nome=NOMES.get(visao, visao), modo=modo, pct=r['principal_pct_ocupada'], maior=r['maior_trecho_ocupado_ms'],
                       trav=len(r['travamentos']), ax_pct=round(100 * ax / r['duracao_ms'], 1), fundo_pct=round(100 * fundo / r['duracao_ms'], 1),
                       dur=r['duracao_ms'], trace=base + '.trace'))
ordem = list(NOMES)
linhas.sort(key=lambda x: (x['modo'] != 'parado', ordem.index(x['visao']) if x['visao'] in ordem else 99))
if __name__ == '__main__':
    import sys
    if '--json' in sys.argv:
        print(json.dumps(linhas, ensure_ascii=False))
    else:
        print('modo   visão                       principal  maior_trecho  travamentos  acessib.%  fundo%   gravação')
        for l in linhas:
            print(f"{l['modo']:6s} {l['nome']:27s} {l['pct']:6.1f}%  {l['maior']:7d} ms  {l['trav']:8d}     {l['ax_pct']:6.1f}%  {l['fundo_pct']:6.1f}%  {l['trace']}")
