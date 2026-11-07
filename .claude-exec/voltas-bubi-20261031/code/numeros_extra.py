# Números complementares para a página de análise (fonte: dados-brutos.json e dados-voltas.json; só leitura).
# vmax por volta a 25 pontos/s (o numeros.json traz a vmax da série de 10 Hz da sessão inteira) e o detalhe
# de cada trecho (tempo, km/h de entrada, mínima e saída) por volta.
import json, os
PASTA = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
B = json.load(open(os.path.join(PASTA, 'dados-brutos.json')))
DV = json.load(open(os.path.join(PASTA, 'dados-voltas.json')))
ids = [v['id'] for v in DV['voltas']]
out = {
  'vmaxVolta25Hz': {ids[i]: max(q['kmh'] for q in v['pts'] if q['kmh'] is not None) for i, v in enumerate(B['voltas'])},
  'trechoPorVolta': {t['nome']: {v['id']: v['trechos'][i] for v in DV['voltas']} for i, t in enumerate(DV['trechos'])},
  'manhaMelhorouDa1aPara3a': round(DV['voltas'][0]['tempoS'] - DV['voltas'][2]['tempoS'], 3),
  'tardeMenosMelhor': round(DV['voltas'][4]['tempoS'] - DV['voltas'][2]['tempoS'], 3),
}
json.dump(out, open(os.path.join(PASTA, 'numeros-extra.json'), 'w'), ensure_ascii=False, indent=1)
print(out['vmaxVolta25Hz'], out['manhaMelhorouDa1aPara3a'], out['tardeMenosMelhor'])
print('Placar:', {k: (x['tempoS'], x['kmhEntrada'], x['kmhMin']) for k, x in out['trechoPorVolta']['CURVA DO PLACAR'].items()})
