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

# 07/11 ~17h50 (Flávio: «na tela [...] do desenho [...] não me permitiu finalizar lá [...] foi respondido lá e foi ajustado»):
# a tela web/editor-pista/desenho.html deixa ele AJUSTAR o desenho e FINALIZAR ali. POST /api/salvar-desenho grava a escolha
# dele em web/editor-pista/desenho-aprovado.json (largura, linha do meio no espaço do mapa da TV, quantos ajustes, observação).
# NÃO toca a linha oficial da TV (#track / pista-cb-polyline.js): quem leva para as TVs é o Claude, depois, com provas.
# Antes de gravar por cima, guarda a anterior em _design-reference/versions/DESENHO-APROVADO-ANTES-<data-hora>.json.
DESENHO = 'web/editor-pista/desenho-aprovado.json'

def validar_desenho(pedido):
    larg = float(pedido.get('largura_m'))
    if not (6 <= larg <= 30): raise ValueError('largura fora de 6–30 m')
    pts = pedido.get('pontos')
    if not isinstance(pts, list) or not (500 <= len(pts) <= 5000): raise ValueError('linha do meio com quantidade de pontos estranha')
    limpos = []
    for p in pts:
        x, y = float(p[0]), float(p[1])
        if not (100 <= x <= 740 and 80 <= y <= 800): raise ValueError('ponto fora do mapa da pista')
        limpos.append([round(x, 2), round(y, 2)])
    for i in range(1, len(limpos)):
        if ((limpos[i][0] - limpos[i-1][0]) ** 2 + (limpos[i][1] - limpos[i-1][1]) ** 2) ** 0.5 > 40: raise ValueError('linha com salto (ponto arrastado longe demais)')
    return {'largura_m': larg, 'pontos': limpos, 'ajustes': int(pedido.get('ajustes', 0)),
            'observacao': str(pedido.get('observacao', ''))[:2000], 'base': str(pedido.get('base', ''))[:200]}

class Editor(http.server.SimpleHTTPRequestHandler):
    def end_headers(self):
        self.send_header('Cache-Control', 'no-cache')
        super().end_headers()
    def responder(self, cod, obj):
        b = json.dumps(obj, ensure_ascii=False).encode('utf-8')
        self.send_response(cod); self.send_header('Content-Type', 'application/json; charset=utf-8')
        self.send_header('Content-Length', str(len(b))); self.end_headers(); self.wfile.write(b)
    def do_POST(self):
        if self.path == '/api/salvar-desenho': return self.salvar_desenho()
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

def _salvar_desenho(self):
    try:
        d = validar_desenho(json.loads(self.rfile.read(int(self.headers.get('Content-Length', '0'))).decode('utf-8')))
        agora = datetime.datetime.now()
        copia = None
        if os.path.exists(DESENHO):
            copia = '_design-reference/versions/DESENHO-APROVADO-ANTES-' + agora.strftime('%Y%m%d-%H%M%S') + '.json'
            shutil.copyfile(DESENHO, copia)
        d['salvo_em'] = agora.isoformat(timespec='seconds')
        d['origem'] = 'tela desenho.html do Flávio (' + agora.strftime('%d/%m/%Y %H:%M') + '): proposta das passagens reais de 31/10 + ajustes dele'
        tmp = DESENHO + '.tmp'
        with open(tmp, 'w', encoding='utf-8') as f: json.dump(d, f, ensure_ascii=False); f.write('\n')
        os.replace(tmp, DESENHO)
        with open('_design-reference/versions/editor-desenho.log', 'a', encoding='utf-8') as f:
            f.write(agora.isoformat(timespec='seconds') + ' finalizou: largura ' + str(d['largura_m']) + ' m, ' + str(d['ajustes']) + ' ajuste(s) | cópia: ' + str(copia) + '\n')
        return self.responder(200, {'ok': True, 'arquivo': DESENHO, 'copia': copia})
    except Exception as e:
        return self.responder(400, {'ok': False, 'erro': str(e)})
Editor.salvar_desenho = _salvar_desenho

if __name__ == '__main__':
    porta = int(sys.argv[1]) if len(sys.argv) > 1 else 5198
    http.server.ThreadingHTTPServer(('127.0.0.1', porta), functools.partial(Editor, directory='.')).serve_forever()
