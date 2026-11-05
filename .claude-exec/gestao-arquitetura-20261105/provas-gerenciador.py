#!/usr/bin/env python3
"""Catraca do gerenciador da fila (05/11/2026). Roda o gerenciador numa pasta temporária e confere cada trava.
Controle: a mesma bateria contra uma cópia SABOTADA (recusa desligada) TEM de reprovar.
Saída: 'N ok, M falha' e código 1 se falhar."""
import json, os, re, shutil, subprocess, sys, tempfile
AQUI = os.path.dirname(os.path.abspath(__file__))
GER = os.path.join(AQUI, "gerenciador.py")

def bateria(ger):
    tmp = tempfile.mkdtemp()
    d = {"itens": [{"id": x, "titulo": x, "estado": "AGUARDANDO", "fase": None, "historico": []} for x in ("1a", "1b", "2")]}
    json.dump(d, open(os.path.join(tmp, "fila.json"), "w"))
    open(os.path.join(tmp, "PLANO.md"), "w").write("# plano\n")
    cat = os.path.join(tmp, "catraca.txt"); open(cat, "w").write("x")
    env = dict(os.environ, FILA_DIR=tmp)
    def run(*a):
        return subprocess.run([sys.executable, ger, *a], env=env, capture_output=True, text=True).returncode
    casos = [
        ("abrir 1b antes de 1a fechar é recusado", run("abrir", "1b") != 0),
        ("abrir 1a é aceito", run("abrir", "1a") == 0),
        ("segundo item aberto ao mesmo tempo é recusado", run("abrir", "2") != 0),
        ("pular F1 direto para F3 é recusado", run("fase", "1a", "F3", "p") != 0),
        ("F1 com prova é aceita", run("fase", "1a", "F1", "critério") == 0),
        ("fase sem prova é recusada", run("fase", "1a", "F2", " ") != 0),
        ("F2 e F3 aceitas em ordem", run("fase", "1a", "F2", "plano") == 0 and run("fase", "1a", "F3", "build") == 0),
        ("fechar PRONTO antes de F5 é recusado", run("fechar", "1a", "PRONTO-ESPERANDO-FRASE", "x") != 0),
        ("F4 sem catraca é recusada", run("fase", "1a", "F4", "aud", "--revisor", "ok") != 0),
        ("F4 sem revisor é recusada", run("fase", "1a", "F4", "aud", "--catraca", cat) != 0),
        ("F4 com catraca inexistente é recusada", run("fase", "1a", "F4", "aud", "--catraca", cat + ".nao", "--revisor", "ok") != 0),
        ("F4 completa é aceita", run("fase", "1a", "F4", "aud", "--catraca", cat, "--revisor", "aprovado") == 0),
        ("F5 aceita", run("fase", "1a", "F5", "pacote") == 0),
        ("fechar com estado inventado é recusado", run("fechar", "1a", "FEITO", "x") != 0),
        ("fechar PRONTO-ESPERANDO-FRASE após F5 é aceito", run("fechar", "1a", "PRONTO-ESPERANDO-FRASE", "pacote ok") == 0),
        ("abrir 1b depois de 1a fechado é aceito", run("abrir", "1b") == 0),
        ("BLOQUEADO sem motivo é recusado", run("fechar", "1b", "BLOQUEADO", "") != 0),
        ("BLOQUEADO com motivo em F0 é aceito", run("fechar", "1b", "BLOQUEADO", "espera decisão") == 0),
        ("abrir 2 depois de 1b fechado é aceito", run("abrir", "2") == 0),
        ("CONCLUIDO-SEM-PRODUCAO antes de F5 é recusado", run("fechar", "2", "CONCLUIDO-SEM-PRODUCAO", "nada no ar") != 0),
        ("2 percorre F1..F5 com auditoria", all(run("fase", "2", f, "p", *(["--catraca", cat, "--revisor", "ok"] if f == "F4" else [])) == 0
                                               for f in ("F1", "F2", "F3", "F4", "F5"))),
        ("CONCLUIDO-SEM-PRODUCAO sem dizer «nada no ar» é recusado", run("fechar", "2", "CONCLUIDO-SEM-PRODUCAO", "linha juntada") != 0),
        ("CONCLUIDO-SEM-PRODUCAO com «nada no ar» após F5 é aceito", run("fechar", "2", "CONCLUIDO-SEM-PRODUCAO", "linha juntada; nada no ar") == 0),
    ]
    plano = open(os.path.join(tmp, "PLANO.md")).read()
    casos.append(("placar reescrito no PLANO com os 3 itens", "<!-- PLACAR-GERENCIADOR -->" in plano and plano.count("\n| ") >= 4))
    fila = json.load(open(os.path.join(tmp, "fila.json")))
    casos.append(("fila.json guarda a auditoria do 1a", fila["itens"][0].get("auditoria", {}).get("revisor") == "aprovado"))
    shutil.rmtree(tmp)
    return casos

def contar(casos):
    return sum(1 for _, ok in casos if ok), sum(1 for _, ok in casos if not ok)

casos = bateria(GER)
for nome, ok in casos:
    print(("ok    " if ok else "FALHA ") + nome)
ok, falha = contar(casos)
# controle: versão sabotada (recusa não bloqueia) tem de reprovar
tmpd = tempfile.mkdtemp(); sab = os.path.join(tmpd, "gerenciador.py")
src = open(GER).read()
src2 = re.sub(r'def recusa\(msg\):\n    print\("RECUSADO: " \+ msg\)\n    sys.exit\(1\)', 'def recusa(msg):\n    print("RECUSADO: " + msg)', src)
assert src2 != src, "sabotagem não aplicada"
open(sab, "w").write(src2)
okc, falhac = contar(bateria(sab)); shutil.rmtree(tmpd)
controle_ok = falhac > 0
print(("ok    " if controle_ok else "FALHA ") + f"controle: gerenciador sabotado reprova ({falhac} falhas)")
ok += controle_ok; falha += (not controle_ok)
print(f"{ok} ok, {falha} falha")
sys.exit(1 if falha else 0)
