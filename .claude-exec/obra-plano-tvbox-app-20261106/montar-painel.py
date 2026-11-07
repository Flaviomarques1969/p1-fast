# Monta o painel a partir do template da skill perguntar e do JSON da obra (injeção só do objeto, com lambda e </ escapado).
import sys, json, re
tpl, js_path, out = sys.argv[1:4]
html = open(tpl, encoding='utf-8').read()
dados = json.load(open(js_path, encoding='utf-8'))
js = json.dumps(dados, ensure_ascii=False).replace('</', '<\\/')
assert '*/' not in js, 'sequência */ solta no texto'
pad = r'/\*__INJECT__\*/.*?/\*__/INJECT__\*/'
assert len(re.findall(pad, html, flags=re.S)) == 1
html2 = re.sub(pad, lambda m: js, html, flags=re.S)
assert 'const DADOS = {' in html2, 'injeção fora do formato'
open(out, 'w', encoding='utf-8').write(html2)
print('montado', out, len(dados['perguntas']), 'perguntas')
