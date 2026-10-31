#!/usr/bin/env python3
# PECA-DE-PROVA: chamado por provar.sh
# Nuvem falsa (30/10/2026) para a prova da entrada sem senha. Responde só o que o
# SessionManager do app pede:
#   POST /auth/v1/token?grant_type=password      → entra (devolve conta com o e-mail recebido)
#   POST /auth/v1/token?grant_type=refresh_token → recusa (conta encerrada na nuvem)
#   POST /rest/v1/rpc/ensure_personal_team       → uuid do time
# Uso: nuvem_falsa.py <arquivo-da-porta> <arquivo-do-diario>
import json
import sys
import time
import uuid
from http.server import BaseHTTPRequestHandler, HTTPServer
from urllib.parse import parse_qs, urlparse

PORTA_ARQ, DIARIO = sys.argv[1], sys.argv[2]


def iso(t):
    return time.strftime("%Y-%m-%dT%H:%M:%SZ", time.gmtime(t))


class Nuvem(BaseHTTPRequestHandler):
    def log_message(self, *_):
        pass

    def responder(self, codigo, corpo):
        dados = json.dumps(corpo).encode()
        self.send_response(codigo)
        self.send_header("Content-Type", "application/json")
        self.send_header("Content-Length", str(len(dados)))
        self.end_headers()
        self.wfile.write(dados)

    def do_POST(self):
        url = urlparse(self.path)
        tamanho = int(self.headers.get("Content-Length") or 0)
        corpo = json.loads(self.rfile.read(tamanho) or b"{}")
        grant = parse_qs(url.query).get("grant_type", [""])[0]
        with open(DIARIO, "a") as f:
            f.write(f"{url.path} {grant} {corpo.get('email', '')}\n")
        if url.path == "/auth/v1/token" and grant == "password":
            agora = time.time()
            self.responder(200, {
                "access_token": "prova-acesso", "token_type": "bearer",
                "expires_in": 3600, "expires_at": int(agora + 3600),
                "refresh_token": "prova-renova",
                "user": {
                    "id": str(uuid.uuid4()), "aud": "authenticated",
                    "email": corpo.get("email"), "app_metadata": {}, "user_metadata": {},
                    "created_at": iso(agora), "updated_at": iso(agora),
                    "email_confirmed_at": iso(agora),
                },
            })
        elif url.path == "/auth/v1/token" and grant == "refresh_token":
            self.responder(400, {"code": 400, "error_code": "refresh_token_not_found",
                                 "msg": "Invalid Refresh Token: Refresh Token Not Found"})
        elif url.path == "/rest/v1/rpc/ensure_personal_team":
            self.responder(200, "c027a716-dc05-4d3c-9b8f-59f288d5e12c")
        else:
            self.responder(404, {"msg": "nuvem falsa: rota desconhecida"})


servidor = HTTPServer(("127.0.0.1", 0), Nuvem)
with open(PORTA_ARQ, "w") as f:
    f.write(str(servidor.server_address[1]))
servidor.serve_forever()
