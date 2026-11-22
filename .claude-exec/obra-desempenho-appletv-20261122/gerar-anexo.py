#!/usr/bin/env python3
"""Gera ANEXO-antes-depois-appletv.html DIRETO de resumos/antes-depois.json (saída de antes-depois.py) — nenhum número
digitado à mão. uso: python3 antes-depois.py --json resumos/antes-depois.json && python3 gerar-anexo.py"""
import html, json, os

AQUI = os.path.dirname(os.path.abspath(__file__))
D = json.load(open(os.path.join(AQUI, 'resumos', 'antes-depois.json'), encoding='utf-8'))
NOMES = {'geral': 'Visão geral', 'frenagem': 'Frenagem', 'ponto': 'Ponto ideal', 'equipamentos': 'Telemetria',
         'motor': 'Motor', 'suspensao': 'Suspensão'}
CAMPOS = [('espera_media_ms', 'Espera média (ms)'), ('pior_ms', 'Pior espera (ms)'),
          ('esperas_100ms_ou_mais_por_min', 'Esperas ≥ 0,1 s por minuto'),
          ('esperas_250ms_ou_mais_por_min', 'Travadas ≥ 0,25 s por minuto'), ('troca_ms', 'Troca para esta tela (ms, cada vez)')]
ROT = {'base': 'antes', 'a': 'A', 'cd': 'A+C+D', 'e': '+E', 'f': '+F'}


def num(v):
    if v is None: return '—'
    if isinstance(v, list): return ' · '.join(str(x) for x in v)
    return f'{v:g}'.replace('.', ',')


def tabela(modo):
    rots = list(next(iter(D[modo].values()))['espera_media_ms'].keys())
    cab = ''.join(f'<th>{ROT[r]}</th>' for r in rots)
    linhas = []
    for tid, nome in NOMES.items():
        for i, (cid, cnome) in enumerate(CAMPOS):
            vals = D[modo][tid][cid]
            celulas = ''.join(f'<td>{html.escape(num(vals.get(r)))}</td>' for r in rots)
            tela = f'<td class="tela" rowspan="{len(CAMPOS)}">{nome}</td>' if i == 0 else ''
            linhas.append(f'<tr class="{"g" if i == 0 else ""}">{tela}<td class="c">{cnome}</td>{celulas}</tr>')
    arquivos = ', '.join(f'resumos/medidor-{r}-{modo}.json' for r in rots)
    return f'<table><thead><tr><th>Tela</th><th>Medida</th>{cab}</tr></thead><tbody>{"".join(linhas)}</tbody></table>' \
           f'<p class="orig">Origem: {arquivos} (lidos por ler-medidor.py a partir de medidor-&lt;rótulo&gt;-{modo}.txt).</p>'


PAGINA = f'''<!DOCTYPE html>
<html lang="pt-BR"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>Anexo — app da TV na Apple TV: antes × depois de cada conserto</title>
<style>
  :root{{--bg:#07090d;--card:#11151d;--line:#1f2733;--txt:#e8edf5;--mut:#8b98ad;--mut2:#5f6c80}}
  *{{box-sizing:border-box;margin:0;padding:0}}
  body{{background:var(--bg);color:var(--txt);font-family:'Inter',-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif;font-size:15px;line-height:1.55}}
  .wrap{{width:100%;padding:44px 44px 80px}}
  .kicker{{font-size:11px;letter-spacing:.2em;text-transform:uppercase;color:var(--mut2);font-weight:700}}
  h1{{font-size:30px;font-weight:750;letter-spacing:-.02em;margin:10px 0 18px}}
  h2{{font-size:11px;letter-spacing:.18em;text-transform:uppercase;color:var(--mut2);font-weight:800;margin:40px 0 14px}}
  p{{color:var(--mut);max-width:1200px}} p + p{{margin-top:8px}} b{{color:var(--txt)}}
  table{{width:100%;border-collapse:collapse;font-variant-numeric:tabular-nums;background:var(--card);border:1px solid var(--line);border-radius:12px;overflow:hidden}}
  th,td{{padding:7px 12px;text-align:right;border-bottom:1px solid var(--line);font-size:14px}}
  th{{color:var(--mut2);font-size:11px;letter-spacing:.12em;text-transform:uppercase;font-weight:800}}
  th:nth-child(-n+2),td.tela,td.c{{text-align:left}} td.tela{{font-weight:650;vertical-align:top}} td.c{{color:var(--mut)}}
  tr.g td{{border-top:1px solid #2a3442}}
  .orig{{font-size:12.5px;color:var(--mut2);margin-top:8px}}
</style></head><body><div class="wrap">
<div class="kicker">P1 Fast · app da TV na Apple TV do box · anexo do resultado · 22 de novembro de 2026</div>
<h1>Antes × depois de cada conserto, tela por tela</h1>
<p><b>Como foi medido.</b> Na Apple TV do box, sem o gravador da Apple, com o medidor do próprio app (MedidorDesempenho.swift, só liga com
-medir): de 20 em 20 ms ele pergunta à parte do app que atende o controle se ela está livre; a <b>espera</b> é quanto um clique do controle
chegando naquele instante esperaria. O app passa sozinho pelas 6 telas. <b>Replay</b> = a corrida de 31/10 11h19 (240 s de gravação, ~210 s com ela tocando — os primeiros ~30 s, escolhendo a corrida, ficam fora; 12 s por tela);
<b>parado</b> = sem corrida (140 s, 10 s por tela). O 1º segundo de cada tela e o segundo seguinte ao aviso de troca ficam fora da conta da tela; a
<b>troca</b> tem medida própria (quanto a tela nova levou para voltar a responder em menos de 50 ms).</p>
<p>Colunas na ordem em que os consertos entraram na TV, cada uma somando os anteriores: <b>antes</b> (nada) · <b>A</b> (desenho sem botão fora
da descrição para leitor de voz) · <b>A+C+D</b> (placas da Telemetria sem esperar o 3D; 5 das 6 telas só se refazem quando o dado delas muda — a Visão geral fica com o F) ·
<b>+E</b> (arquivo da corrida em prioridade baixa) · <b>+F</b> (pista da Visão geral numa camada própria). Parado não foi medido no «A».</p>
<h2>Com a corrida andando (replay)</h2>
{tabela('replay')}
<h2>Parado</h2>
{tabela('parado')}
</div></body></html>
'''
open(os.path.join(AQUI, 'ANEXO-antes-depois-appletv.html'), 'w', encoding='utf-8').write(PAGINA)
print('gravado ANEXO-antes-depois-appletv.html')
