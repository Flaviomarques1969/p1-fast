# servidor-editor-apices.py — servidor de DESENVOLVIMENTO do editor de ápices (porta 5198, só 127.0.0.1), servindo a raiz
# da worktree sem cache, mais UMA rota de escrita: POST /api/salvar-apices grava os ápices que o Flávio marcou na CASA
# ÚNICA da pista (_design-reference/BARRAS-BRASILIA-FLAVIO-APROVADO-2026-05-27.json).
# Decisão dele (07/11/2026, painel p1fast-apice-certo-1613 = C): «ele marca à mão no editor, com o rastro real do carro por
# baixo; ponto totalmente livre, pode ter mais de um ápice na mesma curva».
#  - Cada curva ganha `apices_gps` (lista, 1 ou mais) e `apice_gps` = o 1º da lista (quem lê um ápice só — cockpit do
#    notebook, iPhone — segue funcionando).
#  - Antes de gravar, guarda a versão atual em _design-reference/versions/BARRAS-BRASILIA-ANTES-APICES-<data-hora>.json.
#  - Só mexe em apice_gps / apices_gps / apices_origem e no carimbo salvo_em/origem; entrada, saída e o resto ficam.
#  - Recusa: curva desconhecida, curva sem ápice, ponto fora da região de Brasília.
# Uso (da raiz da worktree): python3 tools/servidor-editor-apices.py [porta]
import sys, json, shutil, datetime, http.server, functools, os

CASA = '_design-reference/BARRAS-BRASILIA-FLAVIO-APROVADO-2026-05-27.json'

def validar_e_aplicar(casa, pedido):
    marcados = {t['nome']: t.get('apices_gps') for t in pedido.get('trechos', [])}
    nomes = {t['nome'] for t in casa['trechos']}
    desconhecidas = sorted(set(marcados) - nomes)
    if desconhecidas: raise ValueError('curva desconhecida: ' + ', '.join(desconhecidas))
    mudou = []
    for t in casa['trechos']:
        if t['nome'] not in marcados: continue
        lista = marcados[t['nome']]
        if not isinstance(lista, list) or not lista: raise ValueError(t['nome'] + ': precisa de pelo menos 1 ápice')
        limpos = []
        for p in lista:
            lat, lng = float(p['lat']), float(p['lng'])
            if not (-15.80 < lat < -15.75 and -47.92 < lng < -47.88): raise ValueError(t['nome'] + ': ponto fora de Brasília')
            limpos.append({'lat': round(lat, 7), 'lng': round(lng, 7)})
        if t.get('apices_gps') != limpos or t.get('apice_gps') != limpos[0]: mudou.append(t['nome'])
        t['apices_gps'] = limpos
        t['apice_gps'] = limpos[0]
        t['apices_origem'] = 'editor de ápices do Flávio (07/11/2026, rastro real de 31/10)'
    return mudou

class Editor(http.server.SimpleHTTPRequestHandler):
    def end_headers(self):
        self.send_header('Cache-Control', 'no-cache')
        super().end_headers()
    def responder(self, cod, obj):
        b = json.dumps(obj, ensure_ascii=False).encode('utf-8')
        self.send_response(cod); self.send_header('Content-Type', 'application/json; charset=utf-8')
        self.send_header('Content-Length', str(len(b))); self.end_headers(); self.wfile.write(b)
    def do_POST(self):
        if self.path != '/api/salvar-apices': return self.responder(404, {'ok': False, 'erro': 'rota desconhecida'})
        try:
            pedido = json.loads(self.rfile.read(int(self.headers.get('Content-Length', '0'))).decode('utf-8'))
            with open(CASA, encoding='utf-8') as f: casa = json.load(f)
            mudou = validar_e_aplicar(casa, pedido)
            if not mudou: return self.responder(200, {'ok': True, 'mudou': [], 'copia': None})
            agora = datetime.datetime.now()
            copia = '_design-reference/versions/BARRAS-BRASILIA-ANTES-APICES-' + agora.strftime('%Y%m%d-%H%M%S') + '.json'
            shutil.copyfile(CASA, copia)
            casa['salvo_em'] = datetime.datetime.now(datetime.timezone.utc).isoformat(timespec='milliseconds').replace('+00:00', 'Z')
            base = casa.get('origem', '').split(' · ápices:')[0]
            casa['origem'] = base + ' · ápices: editor de ápices do Flávio (' + agora.strftime('%d/%m/%Y %H:%M') + ')'
            tmp = CASA + '.tmp'
            with open(tmp, 'w', encoding='utf-8') as f: json.dump(casa, f, ensure_ascii=False, indent=2); f.write('\n')
            os.replace(tmp, CASA)
            with open('_design-reference/versions/editor-apices.log', 'a', encoding='utf-8') as f:
                f.write(agora.isoformat(timespec='seconds') + ' salvou: ' + ', '.join(mudou) + ' | cópia: ' + copia + '\n')
            return self.responder(200, {'ok': True, 'mudou': mudou, 'copia': copia})
        except Exception as e:
            return self.responder(400, {'ok': False, 'erro': str(e)})

if __name__ == '__main__':
    porta = int(sys.argv[1]) if len(sys.argv) > 1 else 5198
    http.server.ThreadingHTTPServer(('127.0.0.1', porta), functools.partial(Editor, directory='.')).serve_forever()
