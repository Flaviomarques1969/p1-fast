#!/usr/bin/env python3
"""Tabela antes × depois dos consertos (22/11), lida dos resumos do medidor na Apple TV (sem o gravador da Apple).
Fonte: resumos/medidor-<rotulo>-<modo>.json (gerados por ler-medidor.py a partir de medidor-<rotulo>-<modo>.txt).
Rótulos na ordem em que entraram na TV: base (nada) · a · cd · e · f — cada um acumula os anteriores.
uso: python3 antes-depois.py [--json saida.json]   (rótulo sem arquivo = coluna «—»)"""
import json, os, sys

AQUI = os.path.dirname(os.path.abspath(__file__))
ROTULOS = ['base', 'a', 'cd', 'e', 'f']
TELAS = [('geral', 'Visão geral'), ('frenagem', 'Frenagem'), ('ponto', 'Ponto ideal'),
         ('equipamentos', 'Telemetria'), ('motor', 'Motor'), ('suspensao', 'Suspensão')]
CAMPOS = [('espera_media_ms', 'espera média (ms)'), ('pior_ms', 'pior espera (ms)'),
          ('esperas_100ms_ou_mais_por_min', 'esperas ≥100 ms por minuto'),
          ('esperas_250ms_ou_mais_por_min', 'travadas ≥250 ms por minuto')]


def ler(rot, modo):
    c = os.path.join(AQUI, 'resumos', f'medidor-{rot}-{modo}.json')
    return json.load(open(c, encoding='utf-8')) if os.path.exists(c) else None


def main():
    saida = {}
    for modo in ['replay', 'parado']:
        dados = {r: ler(r, modo) for r in ROTULOS}
        tem = [r for r in ROTULOS if dados[r]]
        print(f'\n=== {modo.upper()} · colunas: {" → ".join(tem)} · arquivos: ' +
              ', '.join(f'resumos/medidor-{r}-{modo}.json' for r in tem))
        saida[modo] = {}
        for tid, nome in TELAS:
            saida[modo][tid] = {}
            print(f'  {nome}')
            for cid, cnome in CAMPOS:
                vals = [dados[r]['visoes'].get(tid, {}).get(cid) for r in tem]
                saida[modo][tid][cid] = dict(zip(tem, vals))
                print(f'    {cnome:30} ' + ' → '.join('—' if v is None else f'{v:g}' for v in vals))
            trocas = [dados[r].get('trocas', {}).get(tid, {}).get('ms') for r in tem]
            saida[modo][tid]['troca_ms'] = dict(zip(tem, trocas))
            print(f'    {"troca de tela até responder (ms)":30} ' + ' → '.join('—' if v is None else str(v) for v in trocas))
    if '--json' in sys.argv:
        json.dump(saida, open(sys.argv[sys.argv.index('--json') + 1], 'w', encoding='utf-8'), ensure_ascii=False, indent=1)


if __name__ == '__main__':
    main()
