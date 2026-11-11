import json, sys
t = open(sys.argv[1], encoding='utf-8').read().strip()
d = json.loads(t)
if isinstance(d, str): d = json.loads(d)
print("janela", d["janela"], "| largura que a página calcula:", d.get("larguraDaPagina"))
def linha(g):
    L = g["linhas"]
    return "col %2d letra %s grade %s rótulo %s (%s) casa %5.1f | folga em px de desenho: volta %5.2f · freou %5.2f · saída %5.2f («%s») · custo %5.2f | saída na tela %.2f | fora da casa %d" % (
        g["colunas"], g["letra"], g.get("grade"), g.get("rotulo"), g.get("rotulos"), L["tsaida"]["celula"], L["tvolta"]["folgaDesenho"], L["tfreou"]["folgaDesenho"],
        L["tsaida"]["folgaDesenho"], L["tsaida"]["par"], L["tcusto"]["folgaDesenho"], L["tsaida"]["folgaTela"], sum(v["vaza"] for v in L.values()))
print("== gravação 31/10 (3 voltas)")
for g in d["gravacao"]: print("  %-5s escala %.3f %s" % (g["prop"], g["escala"], linha(g)))
print("== dia de pista simulado (30 passagens por curva): %d leituras" % len(d["denso"]))
por, fora, letra = {}, 0, None
for g in d["denso"]:
    if g.get("semFaixa"): print("  %-5s %-14s SEM FAIXA" % (g["prop"], g["curva"])); continue
    print("  %-5s %-16s %s" % (g["prop"], g["curva"][:16], linha(g)))
    por.setdefault(g["prop"], []).append(min(v["folgaDesenho"] for v in g["linhas"].values())); fora += sum(v["vaza"] for v in g["linhas"].values()); letra = g["linhas"]["tsaida"]["letraLarg"]
print("== menor folga por proporção (px de desenho; todas as linhas; nº de curvas):", {k: (min(v), len(v)) for k, v in por.items()}, "| largura de uma letra:", letra)
print("== números fora da própria casa no dia simulado:", fora)
print("== controles")
for c in d["controles"]: print("  ", c)
