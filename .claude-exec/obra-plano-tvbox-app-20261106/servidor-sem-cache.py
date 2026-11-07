# servidor-sem-cache.py — servidor de DESENVOLVIMENTO da TV no navegador (porta 5199, só 127.0.0.1), servindo a raiz da
# worktree. Igual ao `python -m http.server`, mais `Cache-Control: no-cache`: o navegador confere cada arquivo a cada carga
# (arquivo igual volta 304, rápido). Motivo (07/11 02h07): a aba aberta 5 min depois de mudar o cérebro carregou o cérebro
# VELHO do cache (snapshot sem a chave pontoAgora), e uma aba nova parecia «a versão nova» sem ser.
# Uso (da raiz da worktree): python3 .claude-exec/obra-plano-tvbox-app-20261106/servidor-sem-cache.py [porta]
import sys, http.server, functools
class SemCache(http.server.SimpleHTTPRequestHandler):
    def end_headers(self):
        self.send_header('Cache-Control', 'no-cache')
        super().end_headers()
porta = int(sys.argv[1]) if len(sys.argv) > 1 else 5199
http.server.ThreadingHTTPServer(('127.0.0.1', porta), functools.partial(SemCache, directory='.')).serve_forever()
