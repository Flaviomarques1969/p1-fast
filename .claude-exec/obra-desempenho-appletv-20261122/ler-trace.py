#!/usr/bin/env python3
"""Lê uma gravação Time Profiler do app da TV (xctrace) e resume onde o tempo vai.

uso: ler-trace.py <arquivo.trace> [--json saida.json]

Saída (texto): duração, ms de processador por thread, % da thread principal ocupada, travamentos (potential-hangs),
fatias da thread principal por assunto (cérebro JS, decodificação, SwiftUI, SceneKit, Core Animation, vídeo) e as
funções do app que mais pesam (tempo inclusivo, contado 1 vez por amostra).
Fonte de cada número: a própria gravação (tabelas time-profile e potential-hangs exportadas pelo xctrace).
"""
import collections
import json
import subprocess
import sys
import xml.etree.ElementTree as ET


def exportar(trace, schema):
    xp = f'/trace-toc/run[@number="1"]/data/table[@schema="{schema}"]'
    r = subprocess.run(['xcrun', 'xctrace', 'export', '--input', trace, '--xpath', xp],
                       capture_output=True, text=True)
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


# Causa de cada amostra da thread principal: a 1ª regra que bater, olhando a pilha inteira (cada amostra conta 1 vez).
APP_GENERICO = ('main', '<deduplicated_symbol>')


def causa(q):
    nomes = [n for n, l in q]
    libs = [l for n, l in q]
    app = [n for n, l in q if l == 'p1fast-tv' and n not in APP_GENERICO]
    if 'JavaScriptCore' in libs or any(n.startswith('Cerebro.') or 'Cerebro.decodificar' in n for n in nomes):
        return 'Cérebro (JS + decodificar)'
    if 'SceneKit' in libs:
        return 'SceneKit (3D)'
    if any('desenhar' in n or 'Canvas' in n for n in app):
        return 'Desenho próprio (Canvas)'
    if app:
        return 'Código das telas (body e cálculos)'
    # 22/11: a árvore de ACESSIBILIDADE (o que um leitor de tela leria), refeita a cada quadro — apareceu com 76% do tempo
    # na Visão geral com replay; separada para a triagem régua × sistema.
    if any('AccessibilityViewGraph' in n or n.startswith('Accessibility') or 'AccessibilityNode' in n for n in nomes):
        return 'SwiftUI: árvore de acessibilidade'
    if any('explicitAlignment' in n for n in nomes):
        return 'SwiftUI: alinhamento de camadas (ZStack)'
    # 22/11: «render» sozinho pegava ViewGraphRootValueUpdater.render (a entrada de TODA atualização) — régua errada,
    # trocada por nomes do desenho de fato (lista de exibição, RenderBox, Core Animation desenhando camadas).
    if any('renderDisplayList' in n or 'DisplayList.ViewUpdater' in n for n in nomes) or 'RenderBox' in libs:
        return 'Desenhar (lista de exibição/RenderBox)'
    if any('ResolvedTextFilter' in n or 'ResolvedStyledText' in n or 'Text.resolve' in n for n in nomes) or 'CoreText' in libs:
        return 'Textos: reconferir/medir cada texto'
    if any('sizeThatFits' in n or 'placement' in n or 'StackLayout' in n for n in nomes):
        return 'SwiftUI: medir e posicionar'
    if 'SwiftUICore' in libs or 'AttributeGraph' in libs:
        return 'SwiftUI: refazer o grafo (comparar o que mudou)'
    return 'Outros (sistema)'


def ler(trace):
    root = exportar(trace, 'time-profile')
    R = indexar(root)
    amostras = []  # (thread_fmt, peso_ns, [(nome, lib)...] folha primeiro)
    tmin, tmax = None, None
    for row in root.iter('row'):
        thread = peso = t = None
        quadros = []
        for c in row:
            c = R(c)
            if c.tag == 'sample-time':
                t = int(c.text)
                tmin = t if tmin is None else min(tmin, t)
                tmax = t if tmax is None else max(tmax, t)
            elif c.tag == 'thread':
                thread = c.get('fmt')
            elif c.tag == 'weight':
                peso = int(c.text)
            elif c.tag in ('tagged-backtrace', 'backtrace'):
                bt = c if c.tag == 'backtrace' else next((R(x) for x in c if x.tag == 'backtrace'), None)
                if bt is None:
                    continue
                for f in bt:
                    f = R(f)
                    if f.tag != 'frame':
                        continue
                    lib = ''
                    for b in f:
                        b = R(b)
                        if b.tag == 'binary':
                            lib = b.get('name') or ''
                    quadros.append((f.get('name') or '?', lib))
        if thread and peso:
            amostras.append((thread, peso, quadros, t))
    dur_ns = (tmax - tmin) if tmin is not None else 0

    trav = []
    hr = exportar(trace, 'potential-hangs')
    HR = indexar(hr)
    for row in hr.iter('row'):
        d = {}
        for c in row:
            c = HR(c)
            d[c.tag] = c.get('fmt') or c.text
        trav.append(d)
    return amostras, dur_ns, trav


def resumir(trace):
    amostras, dur_ns, trav = ler(trace)
    por_thread = collections.Counter()
    for th, p, _, _t in amostras:
        nome = th.split(' (0x')[0]
        por_thread[nome] += p
    principal = [(p, q) for th, p, q, _t in amostras if th.startswith('Main Thread')]
    tempos = sorted((_t, p) for th, p, q, _t in amostras if th.startswith('Main Thread'))
    # maior trecho contínuo ocupado: amostras seguidas da thread principal com folga <= 1,5 × o intervalo
    maior = atual = 0
    fim_ant = None
    trechos = []
    for t0, p in tempos:
        if fim_ant is not None and t0 - fim_ant <= p * 0.5:
            atual += p
        else:
            if atual:
                trechos.append(atual)
            atual = p
        fim_ant = t0 + p
        maior = max(maior, atual)
    if atual:
        trechos.append(atual)
    trechos.sort(reverse=True)
    # rajadas: blocos de trabalho separados por >= 4 ms de folga (≈10/s = relógio de 0,1 s; ≈60/s = animação por quadro)
    rajadas = []
    fim_ant = None
    for t0, p in tempos:
        if fim_ant is not None and t0 - fim_ant < 4e6:
            rajadas[-1] += p
        else:
            rajadas.append(p)
        fim_ant = t0 + p
    ms_principal = sum(p for p, _ in principal) / 1e6
    dur_ms = dur_ns / 1e6 if dur_ns else 0
    assuntos = collections.Counter()
    funcs_app = collections.Counter()
    folha_lib = collections.Counter()
    for p, q in principal:
        assuntos[causa(q)] += p
        app_vistos = set()
        for nome, lib in q:
            if lib == 'p1fast-tv' and nome not in app_vistos:
                app_vistos.add(nome)
                funcs_app[nome] += p
        if q:
            folha_lib[q[0][1] or '?'] += p
    total_ms = sum(por_thread.values()) / 1e6
    return {
        'trace': trace,
        'duracao_ms': round(dur_ms),
        'cpu_total_ms': round(total_ms),
        'cpu_total_pct_de_1_nucleo': round(100 * total_ms / dur_ms, 1) if dur_ms else None,
        'principal_ms': round(ms_principal),
        'principal_pct_ocupada': round(100 * ms_principal / dur_ms, 1) if dur_ms else None,
        'threads_top': [(n, round(p / 1e6)) for n, p in por_thread.most_common(8)],
        'maior_trecho_ocupado_ms': round(maior / 1e6),
        'rajadas_por_s': round(len(rajadas) / (dur_ms / 1000), 1) if dur_ms else None,
        'rajada_media_ms': round(sum(rajadas) / len(rajadas) / 1e6, 1) if rajadas else None,
        'trechos_acima_50ms': sum(1 for x in trechos if x >= 50e6),
        'trechos_acima_100ms': sum(1 for x in trechos if x >= 100e6),
        'assuntos_principal_ms': [(n, round(p / 1e6)) for n, p in assuntos.most_common()],
        'funcoes_app_principal_ms': [(n, round(p / 1e6)) for n, p in funcs_app.most_common(25)],
        'folha_por_biblioteca_ms': [(n, round(p / 1e6)) for n, p in folha_lib.most_common(10)],
        'travamentos': trav,
    }


def main():
    if len(sys.argv) < 2:
        raise SystemExit(__doc__)
    r = resumir(sys.argv[1])
    if '--json' in sys.argv:
        with open(sys.argv[sys.argv.index('--json') + 1], 'w') as f:
            json.dump(r, f, ensure_ascii=False, indent=1)
    print(f"{r['trace']}: duração {r['duracao_ms']} ms · thread principal ocupada {r['principal_pct_ocupada']}% "
          f"({r['principal_ms']} ms) · processador total {r['cpu_total_pct_de_1_nucleo']}% de 1 núcleo · "
          f"travamentos {len(r['travamentos'])}")
    print(f"  maior trecho ocupado sem respiro: {r['maior_trecho_ocupado_ms']} ms · trechos ≥50 ms: {r['trechos_acima_50ms']} · "
          f"≥100 ms: {r['trechos_acima_100ms']} · rajadas {r['rajadas_por_s']}/s de {r['rajada_media_ms']} ms em média")
    print('  threads:', '; '.join(f'{n} {ms} ms' for n, ms in r['threads_top']))
    print('  principal por causa:', '; '.join(f'{n} {ms} ms' for n, ms in r['assuntos_principal_ms']))
    print('  principal por biblioteca (folha):', '; '.join(f'{n} {ms}' for n, ms in r['folha_por_biblioteca_ms']))
    print('  funções do app (inclusivo, principal):')
    for n, ms in r['funcoes_app_principal_ms'][:18]:
        print(f'    {ms:6d} ms  {n[:120]}')
    for t in r['travamentos']:
        print('  TRAVAMENTO:', t)


if __name__ == '__main__':
    main()
