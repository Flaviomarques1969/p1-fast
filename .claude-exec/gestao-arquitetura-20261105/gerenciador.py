#!/usr/bin/env python3
"""Gerenciador da fila das pendências da arquitetura do P1 Fast (pedido do Flávio, 05/11/2026, painel
p1fast-fila-arquitetura-1540: "criar um gerenciador dessas nove tarefas, fazer uma por vez, auditar quando terminar,
e aí passar para a próxima").

Fonte única do estado: fila.json (nesta pasta). O placar do PLANO.md é REESCRITO a partir dela a cada comando.
Travas (fail-closed):
  - só um item aberto por vez; item N só abre com todos os anteriores FECHADOS;
  - fases em ordem F1 -> F2 -> F3 -> F4 -> F5, sem pular;
  - F4 (auditoria) exige --catraca <arquivo que existe> E --revisor "<veredito do revisor independente>";
  - fechar como MIGRADO / PRONTO-ESPERANDO-FRASE / CONCLUIDO-SEM-PRODUCAO exige F5 feita; BLOQUEADO exige motivo (pode
    fechar em qualquer fase). CONCLUIDO-SEM-PRODUCAO = item feito e auditado que não tem nada para o ar (05/11, item 1b:
    juntar versões em desenvolvimento); a prova tem de dizer "nada no ar".
Uso:
  gerenciador.py status
  gerenciador.py abrir <id>
  gerenciador.py fase <id> <F1..F5> "<prova>" [--catraca ARQ --revisor TEXTO]
  gerenciador.py fechar <id> <MIGRADO|PRONTO-ESPERANDO-FRASE|CONCLUIDO-SEM-PRODUCAO|BLOQUEADO> "<prova ou motivo>"
Variável FILA_DIR troca a pasta (usada só pela catraca de provas).
"""
import json, os, sys, datetime

PASTA = os.environ.get("FILA_DIR") or os.path.dirname(os.path.abspath(__file__))
FILA = os.path.join(PASTA, "fila.json")
PLANO = os.path.join(PASTA, "PLANO.md")
FASES = ["F1", "F2", "F3", "F4", "F5"]
FECHADOS = {"MIGRADO", "PRONTO-ESPERANDO-FRASE", "CONCLUIDO-SEM-PRODUCAO", "BLOQUEADO"}
INI, FIM = "<!-- PLACAR-GERENCIADOR -->", "<!-- /PLACAR-GERENCIADOR -->"


def agora():
    return datetime.datetime.now().strftime("%d/%m %H:%M")


def ler():
    with open(FILA) as f:
        return json.load(f)


def gravar(d):
    tmp = FILA + ".tmp"
    with open(tmp, "w") as f:
        json.dump(d, f, ensure_ascii=False, indent=1)
    os.replace(tmp, FILA)
    placar(d)


def recusa(msg):
    print("RECUSADO: " + msg)
    sys.exit(1)


def achar(d, ident):
    for i, it in enumerate(d["itens"]):
        if it["id"] == ident:
            return i, it
    recusa(f"item {ident} não existe na fila")


def linha_placar(it):
    fase = it.get("fase") or "—"
    aud = it.get("auditoria") or {}
    a = "—"
    if aud:
        a = f"catraca {os.path.basename(aud['catraca'])} + revisor: {aud['revisor']}"
    ult = it["historico"][-1]["texto"] if it.get("historico") else "—"
    return f"| {it['id']} | {it['titulo']} | {it['estado']} · {fase} | {a} | {ult} |"


def placar(d):
    corpo = [INI, f"Placar gerado por gerenciador.py em {agora()} (fonte: fila.json).",
             "| # | item | estado · fase | auditoria (F4) | última prova |", "|---|---|---|---|---|"]
    corpo += [linha_placar(it) for it in d["itens"]]
    corpo.append(FIM)
    bloco = "\n".join(corpo)
    if not os.path.exists(PLANO):
        return
    s = open(PLANO).read()
    if INI in s and FIM in s:
        s = s[:s.index(INI)] + bloco + s[s.index(FIM) + len(FIM):]
    else:
        s = s.rstrip("\n") + "\n\n" + bloco + "\n"
    open(PLANO, "w").write(s)


def status(d):
    for it in d["itens"]:
        print(linha_placar(it))
    abertos = [it["id"] for it in d["itens"] if it["estado"] == "ABERTO"]
    prox = next((it["id"] for it in d["itens"] if it["estado"] not in FECHADOS), None)
    print(f"ABERTO agora: {abertos[0] if abertos else 'nenhum'} · próximo a fechar: {prox or 'fila concluída'}")


def abrir(d, ident):
    i, it = achar(d, ident)
    outro = [x["id"] for x in d["itens"] if x["estado"] == "ABERTO"]
    if outro:
        recusa(f"já há item aberto ({outro[0]}); um por vez")
    pend = [x["id"] for x in d["itens"][:i] if x["estado"] not in FECHADOS]
    if pend:
        recusa(f"itens anteriores ainda não fechados: {', '.join(pend)}")
    if it["estado"] in FECHADOS:
        recusa(f"item {ident} já está fechado ({it['estado']})")
    it["estado"], it["fase"] = "ABERTO", None
    it.setdefault("historico", []).append({"quando": agora(), "texto": "aberto"})
    gravar(d)
    print(f"item {ident} ABERTO")


def fase(d, ident, f, prova, catraca=None, revisor=None):
    _, it = achar(d, ident)
    if it["estado"] != "ABERTO":
        recusa(f"item {ident} não está aberto ({it['estado']})")
    if f not in FASES:
        recusa(f"fase {f} inválida")
    esperada = FASES[0] if not it.get("fase") else (FASES[FASES.index(it["fase"]) + 1] if it["fase"] != "F5" else None)
    if f != esperada:
        recusa(f"fase fora de ordem: item {ident} está em {it.get('fase') or 'nenhuma'}, a próxima é {esperada}")
    if not prova.strip():
        recusa("fase sem prova escrita")
    if f == "F4":
        if not catraca or not os.path.isfile(catraca):
            recusa("F4 exige --catraca com arquivo que existe")
        if not revisor or not revisor.strip():
            recusa("F4 exige --revisor com o veredito do revisor independente")
        it["auditoria"] = {"catraca": catraca, "revisor": revisor}
    it["fase"] = f
    it.setdefault("historico", []).append({"quando": agora(), "texto": f"{f}: {prova}"})
    gravar(d)
    print(f"item {ident} -> {f}")


def fechar(d, ident, estado, prova):
    _, it = achar(d, ident)
    if it["estado"] != "ABERTO":
        recusa(f"item {ident} não está aberto ({it['estado']})")
    if estado not in FECHADOS:
        recusa(f"estado {estado} inválido")
    if not prova.strip():
        recusa("fechamento sem prova/motivo")
    if estado != "BLOQUEADO" and it.get("fase") != "F5":
        recusa(f"{estado} exige F5 feita (item está em {it.get('fase') or 'nenhuma'})")
    if estado != "BLOQUEADO" and not it.get("auditoria"):
        recusa(f"{estado} exige auditoria F4 registrada")
    if estado == "CONCLUIDO-SEM-PRODUCAO" and "nada no ar" not in prova.lower():
        recusa('CONCLUIDO-SEM-PRODUCAO exige a prova dizer "nada no ar"')
    it["estado"] = estado
    it.setdefault("historico", []).append({"quando": agora(), "texto": f"{estado}: {prova}"})
    gravar(d)
    print(f"item {ident} FECHADO como {estado}")


def main(a):
    if not a:
        print(__doc__)
        return 2
    d = ler()
    cmd = a[0]
    if cmd == "status":
        placar(d)
        status(d)
    elif cmd == "abrir" and len(a) == 2:
        abrir(d, a[1])
    elif cmd == "fase" and len(a) >= 4:
        opt = dict(zip(a[4::2], a[5::2]))
        fase(d, a[1], a[2], a[3], opt.get("--catraca"), opt.get("--revisor"))
    elif cmd == "fechar" and len(a) == 4:
        fechar(d, a[1], a[2], a[3])
    else:
        print(__doc__)
        return 2
    return 0


if __name__ == "__main__":
    sys.exit(main(sys.argv[1:]))
