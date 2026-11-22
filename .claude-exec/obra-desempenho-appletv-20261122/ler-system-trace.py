#!/usr/bin/env python3
"""Lê um System Trace (xctrace) do app da TV e responde: quando a thread principal ESPERA, quem a acorda e com que pilha.

uso: ler-system-trace.py <arquivo.trace> [--json saida.json]

Fonte de cada número: as tabelas thread-state, thread-narrative e potential-hangs da própria gravação.
Saída: por thread do app, tempo Rodando / Pronta (esperando núcleo) / Bloqueada; da thread principal, os bloqueios
mais longos, o que a narrativa diz de cada um (quem a liberou) e as funções da pilha no início do bloqueio.
"""
import collections
import json
import subprocess
import sys
import xml.etree.ElementTree as ET

APP = 'P1 Fast TV'


def exportar(trace, schema):
    xp = f'/trace-toc/run[@number="1"]/data/table[@schema="{schema}"]'
    r = subprocess.run(['xcrun', 'xctrace', 'export', '--input', trace, '--xpath', xp], capture_output=True, text=True)
    if r.returncode != 0 or '<trace-query-result' not in r.stdout:
        raise SystemExit(f'FALHA ao exportar {schema} de {trace}: {r.stderr[-300:]}')
    return ET.fromstring(r.stdout)


def indexar(root):
    ids = {}
    for el in root.iter():
        i = el.get('id')
        if i is not None:
            ids[i] = el
    return lambda el: ids[el.get('ref')] if el.get('ref') is not None else el


def linhas(root, colunas):
    R = indexar(root)
    for row in root.iter('row'):
        celulas = [R(c) for c in row]
        yield dict(zip(colunas, celulas)), R


def pilha(bt_el, R):
    if bt_el is None or bt_el.tag == 'sentinel':
        return []
    bt = bt_el if bt_el.tag == 'backtrace' else next((R(x) for x in bt_el if x.tag == 'backtrace'), None)
    if bt is None:
        return []
    out = []
    for f in bt:
        f = R(f)
        if f.tag != 'frame':
            continue
        lib = ''
        for b in f:
            b = R(b)
            if b.tag == 'binary':
                lib = b.get('name') or ''
        out.append((f.get('name') or '?', lib))
    return out


def nome_thread(el):
    return (el.get('fmt') or '') if el is not None else ''


def processo(el):
    return (el.get('fmt') or '') if el is not None else ''


def main():
    if len(sys.argv) < 2:
        raise SystemExit(__doc__)
    trace = sys.argv[1]

    # 1) thread-state: tempo por estado, por thread do app
    st = exportar(trace, 'thread-state')
    cols = ['start', 'thread', 'state', 'duration', 'process', 'core', 'cputime', 'waittime', 'priority', 'note', 'summary']
    por_estado = collections.defaultdict(collections.Counter)
    bloqueios_principal = []
    for d, R in linhas(st, cols):
        th = nome_thread(d.get('thread'))
        if APP not in th and APP not in processo(d.get('process')):
            continue
        estado = d['state'].get('fmt') if d.get('state') is not None and d['state'].tag != 'sentinel' else '?'
        dur = int(d['duration'].text) if d.get('duration') is not None and d['duration'].tag == 'duration' else 0
        nome = th.split(' (0x')[0] if th else '?'
        por_estado[nome][estado] += dur
        if th.startswith('Main Thread') and estado == 'Blocked':
            nota = d.get('note')
            bloqueios_principal.append((dur, int(d['start'].text), (nota.get('fmt') if nota is not None and nota.tag != 'sentinel' else '')))

    # 2) thread-narrative: o que a narrativa diz dos bloqueios da principal + pilha
    nr = exportar(trace, 'thread-narrative')
    cols = ['start', 'process', 'thread', 'duration', 'significance', 'narrative', 'certainty', 'backtrace']
    narr_principal = []
    # 22/11 (revisor): o desenho 3D NÃO roda só na thread «scnview-renderer» (essa fica ociosa); roda em sequência em
    # várias threads de trabalho do app. Régua nova: toda espera, em qualquer thread do app menos a principal, cuja
    # pilha passa por nextDrawable (esperar uma tela livre para desenhar), com a trava da cena na mão.
    espera_tela = collections.Counter()
    for d, R in linhas(nr, cols):
        th = nome_thread(d.get('thread'))
        if APP in th and not th.startswith('Main Thread'):
            t2 = d['narrative'].get('fmt') if d.get('narrative') is not None and d['narrative'].tag != 'sentinel' else ''
            du2 = int(d['duration'].text) if d.get('duration') is not None and d['duration'].tag == 'duration' else 0
            if 'Blocked' in t2 and any('nextDrawable' in n for n, l in pilha(d.get('backtrace'), R)):
                espera_tela[th.split(' (P1')[0]] += du2
            continue
        if not th.startswith('Main Thread') or APP not in th:
            continue
        txt = d['narrative'].get('fmt') if d.get('narrative') is not None and d['narrative'].tag != 'sentinel' else ''
        dur = int(d['duration'].text) if d.get('duration') is not None and d['duration'].tag == 'duration' else 0
        ini = int(d['start'].text) if d.get('start') is not None and d['start'].tag == 'start-time' else 0
        narr_principal.append((ini, dur, txt, pilha(d.get('backtrace'), R)))

    # 3) travamentos
    hg = exportar(trace, 'potential-hangs')
    HR = indexar(hg)
    trav = []
    for row in hg.iter('row'):
        dd = {}
        for c in row:
            c = HR(c)
            dd[c.tag] = c.get('fmt') or c.text
        trav.append(dd)

    total = {n: sum(c.values()) for n, c in por_estado.items()}
    res = {
        'trace': trace,
        'threads': [
            {'thread': n, **{k: round(v / 1e6) for k, v in por_estado[n].most_common()}}
            for n, _ in sorted(total.items(), key=lambda x: -x[1])[:10]
        ],
        'principal_bloqueios_ms': [round(b[0] / 1e6, 1) for b in sorted(bloqueios_principal, reverse=True)[:30]],
        'principal_bloqueios_10ms_ou_mais': sum(1 for b in bloqueios_principal if b[0] >= 10e6),
        'principal_bloqueado_total_ms': round(sum(b[0] for b in bloqueios_principal) / 1e6),
        'travamentos': trav,
    }
    # narrativa dos bloqueios mais longos da principal (≥ 5 ms), com as funções do app e as 6 primeiras da pilha
    longos = sorted([x for x in narr_principal if x[1] >= 5e6 and 'Blocked' in x[2]], key=lambda x: -x[1])[:25]
    res['principal_bloqueios_narrativa'] = [
        {'inicio_ms': round(i / 1e6, 1), 'dur_ms': round(du / 1e6, 1), 'narrativa': t,
         'pilha_topo': [f'{n} [{l}]' for n, l in p[:6]],
         'funcoes_app': [n for n, l in p if l == 'p1fast-tv'][:6]}
        for i, du, t, p in longos
    ]
    quem = collections.Counter()
    for i, du, t, p in narr_principal:
        if 'Blocked' in t and du >= 1e6:
            chave = ' > '.join(n for n, l in p[:4]) if p else '(sem pilha)'
            quem[chave] += du
    res['principal_bloqueio_por_pilha_ms'] = [(k[:200], round(v / 1e6)) for k, v in quem.most_common(12)]
    res['desenho_3d_esperando_tela_ms_por_thread'] = {k: round(v / 1e6) for k, v in espera_tela.most_common()}
    res['desenho_3d_esperando_tela_total_ms'] = round(sum(espera_tela.values()) / 1e6)
    # onde a principal espera: trava da cena dentro de projectPoint (perguntar ao 3D onde um ponto aparece na tela)
    # × trava de transação (gravar mudanças na cena) × resto
    onde = collections.Counter(); onde_n = collections.Counter()
    for i, du, t, p in narr_principal:
        if 'Blocked' not in t:
            continue
        nomes = [n for n, l in p]
        if 'C3DSceneLock' in nomes and any('projectPoint' in n for n in nomes):
            k = 'trava da cena dentro de projectPoint'
        elif 'C3DSceneLock' in nomes:
            k = 'trava da cena (outro lugar)'
        elif any('C3DTransactionFlush' in n for n in nomes):
            k = 'trava de transação (C3DTransactionFlush)'
        else:
            k = 'resto (inclui esperar o controle/relógio)'
        onde[k] += du; onde_n[k] += 1
    res['principal_espera_por_motivo'] = {k: {'ms': round(v / 1e6), 'vezes': onde_n[k]} for k, v in onde.most_common()}
    if '--json' in sys.argv:
        with open(sys.argv[sys.argv.index('--json') + 1], 'w') as f:
            json.dump(res, f, ensure_ascii=False, indent=1)
    print(f"{trace}")
    for t in res['threads']:
        print('  thread', t)
    print('  principal: bloqueada total', res['principal_bloqueado_total_ms'], 'ms · bloqueios ≥10 ms:',
          res['principal_bloqueios_10ms_ou_mais'], '· maiores:', res['principal_bloqueios_ms'][:12])
    print('  principal bloqueada por pilha (≥1 ms cada):')
    for k, v in res['principal_bloqueio_por_pilha_ms']:
        print(f'    {v:6d} ms  {k}')
    print('  principal esperando, por motivo:', res['principal_espera_por_motivo'])
    print('  desenho 3D esperando tela livre (nextDrawable):', res['desenho_3d_esperando_tela_total_ms'], 'ms ·',
          res['desenho_3d_esperando_tela_ms_por_thread'])
    print('  bloqueios mais longos (narrativa):')
    for x in res['principal_bloqueios_narrativa'][:12]:
        print(f"    {x['inicio_ms']:8.1f} ms +{x['dur_ms']:6.1f} ms  {x['narrativa'][:140]}")
        print(f"        app: {x['funcoes_app'][:4]}  topo: {x['pilha_topo'][:3]}")
    for t in trav:
        print('  TRAVAMENTO:', t)


if __name__ == '__main__':
    main()
