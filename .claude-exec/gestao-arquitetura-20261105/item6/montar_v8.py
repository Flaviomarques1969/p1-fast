"""Monta o painel v8 do item 6 a partir do v7: trocas exatas (cada uma tem de achar o texto 1 vez) + P1 refeita."""
import json, re, sys, pathlib

RAIZ = pathlib.Path("/Users/imac/Projetos/P1 Fast")
G = RAIZ / ".claude-exec/gestao-arquitetura-20261105"
SLUG = sys.argv[1]
v7 = json.loads((G / "painel-item6-v7-1151.json").read_text(encoding="utf-8"))
d = json.loads(json.dumps(v7))
falhas = []

def troca(obj, campo, velho, novo):
    txt = obj[campo]
    n = txt.count(velho)
    if n != 1:
        falhas.append(f"{campo}: achou {n}x «{velho[:60]}»")
        return
    obj[campo] = txt.replace(velho, novo)

d["origem"] = SLUG
d["subtitulo"] = ("Sua resposta das 09h36 está registrada; sobram a senha (que eu tinha descrito errado; o código foi copiado "
                  "297 vezes em 14 dias, provavelmente por robôs) — agora com um caminho mais curto para trocá-la sem parar o "
                  "seu app —, o GitHub aberto, quando o motor entra e as gravações de pista de 31/10 e 21/06")

p1, p2, p3, p4 = d["perguntas"]

# ---------- P1 ----------
troca(p1, "evidencia",
      "Não consegui separar cópias minhas e do notebook (nos dias em que o notebook buscou a versão, o GitHub marcou 0 cópias); o volume indica robôs que varrem código público.",
      "Não consegui separar cópias minhas e do notebook. Em 30/10 e 05/11 o notebook buscou a versão e o GitHub marcou 0 cópias nesses dias — a busca dele parece não contar como cópia; o volume indica robôs que varrem código público.")
troca(p1, "evidencia",
      "Desde 26/10 (até onde o registro da nuvem vai) nenhuma entrada por senha,",
      "No registro da nuvem (que guarda pelo menos desde 22/10), nos dias conferidos, nenhuma entrada por senha,")
troca(p1, "contexto",
      "nas duas opções eu preparo antes esse caminho, sem que a senha nova passe por mim.",
      "em todas as opções eu preparo antes esse caminho (uma página que vai ao ar com a sua frase), sem que a senha nova passe por mim.")
troca(p1, "contexto",
      "(no ar, anotação de 14/06)",
      "(no ar, anotação de 14/06; em 15/06 você decidiu não trocá-la por ser um app não crítico — agora que ela está pública, recomendo trocar também lá)")

p1["alternativas"] = [
    {
        "rotulo": "A",
        "texto": "Pacote pequeno à parte, antes da fila: a conta do aparelho entra no ar como administradora do time, a versão nova do app vai para o SEU iPhone e você troca a senha — sem esperar os itens 3 a 6",
        "consequencia": "O seu app não para em momento nenhum. A senha continua valendo até a instalação: a obra em desenvolvimento, a sua frase deste pacote (a conta do aparelho e a página para você digitar a senha nova, as duas no ar) e a instalação — sem esperar as frases dos itens 3, 4, 5 e 6. A versão nova do app sai da versão oficial só com a troca da conta (os itens 3 a 6 não mexem no código do iPhone — conferido). Até o item 6 subir, a conta do aparelho tem o mesmo acesso que o app tem hoje com a sua senha (administradora do time), mas a senha dela não fica no código nem no GitHub; quando o item 6 subir, ela desce para «membro». O iPhone do Bruno segue parado até a conta Apple paga. O risco alto é esse: a senha de administrador valendo esses dias a mais.",
        "recomendada": True,
        "porque": "É o caminho mais curto sem parar o seu app. Hoje a função que o app chama a cada entrada só reaproveita o time em que a conta é administradora — uma conta «membro» ganharia um time novo e o dado cairia no lugar errado; por isso, até o item 6, a conta do aparelho entra como administradora (nas regras da nuvem ela passa nos mesmos lugares em que a sua conta passa hoje — conferido). Não há sinal de que alguém tenha entrado com a senha: a última entrada com senha na conta é de 11/07, as 26 conexões guardadas são do app e, provavelmente, das minhas provas de maio; 1 usuário, 1 membro, 0 convites. O que só a senha acrescenta (ler e gravar nas tabelas da equipe e pôr gente no time) fecha no dia da troca; o que já está aberto sem senha fecha no segundo passo da obra do item 6. A cada etapa e antes da troca eu confiro de novo usuários, membros, convites e entradas por senha; se aparecer qualquer coisa nova, aviso na hora e a troca passa a ser imediata.",
        "custo": "R$ 0",
        "prazo": "cerca de 1 dia de obra + a sua frase deste pacote + instalação (estimativa)",
        "risco": "alto",
        "reversivel": True,
    },
    {
        "rotulo": "B",
        "texto": "Esperar a obra do item 6 inteira: a conta do aparelho já nasce «membro», junto com o pacote do item 6, e só então você troca",
        "consequencia": "O seu app também não para, e a conta do aparelho nunca é administradora. Mas a senha segue valendo até o item 6 estar no ar e a versão nova instalada: o pacote do item 6 só sobe depois dos itens 3, 4 e 5, que esperam as suas frases e só chegam ao notebook depois de fechar o GitHub (pergunta 2, A). Com a B da pergunta 2, vira um círculo — os itens 3, 4 e 5 esperam a troca da senha e a troca espera o item 6 —, que só se desfaz se eu refizer o histórico desses ramos sem a senha. O risco alto é o mesmo da A, por mais tempo.",
        "custo": "R$ 0",
        "prazo": "1 a 2 dias de obra + instalação, depois das suas frases dos itens 3, 4, 5 e 6 (estimativa)",
        "risco": "alto",
        "reversivel": True,
    },
    {
        "rotulo": "C",
        "texto": "Trocar assim que a página para você digitar a senha nova estiver no ar, aceitando o app do seu iPhone parado até a versão nova",
        "consequencia": "Fecha o acesso de administrador antes. O app do seu iPhone para (tela «Primeira entrada precisa de internet») até a versão nova estar instalada nele — pelo caminho da A (obra + a sua frase + instalação) ou pelo da B; se houver ida à pista nesses dias, o seu iPhone fica parado e não transmite. O do Bruno já está parado de qualquer jeito. O resto da nuvem continua aberto ao código de acesso do app até a obra do item 6.",
        "custo": "R$ 0",
        "prazo": "a página: a medir (eu) + a sua frase para pô-la no ar; depois 5 min seus",
        "risco": "baixo",
        "reversivel": True,
    },
]

# ---------- P2 ----------
p2["historico"] = "No painel das 07h25 a trava vinha dentro da pergunta da senha, que você marcou «não fazer» — em cima do meu erro de que a senha ainda não estava no GitHub."
a2, b2 = p2["alternativas"]
troca(a2, "consequencia",
      "Os pacotes dos itens 3, 4 e 5 levam a senha em mais arquivos, por isso só sobem ao GitHub depois de fechar.",
      "Os pacotes dos itens 3, 4 e 5 levam a senha em mais arquivos (também nas versões antigas, desde 30/10), por isso só sobem ao GitHub depois de fechar.")
troca(b2, "consequencia",
      ": com a trava, nada disso sobe ao GitHub até eu tirar a senha deles — e, como o notebook busca as versões no GitHub, os pacotes dos itens 3, 4 e 5 só chegam ao notebook depois que a obra do item 6 tirar a senha da entrada automática do app.",
      ". Com a trava, nada disso sobe ao GitHub enquanto a senha atual valer: tirar a senha numa versão nova não basta, porque as versões antigas desses ramos (desde 30/10) vão juntas no envio. Na prática, como o notebook busca as versões no GitHub, os itens 3, 4 e 5 só chegam ao notebook depois que você trocar a senha (pergunta 1), ou depois de eu refazer o histórico desses ramos sem ela.")

# ---------- P4 ----------
troca(p4, "evidencia", "(5 resgatadas no próprio dia, uma vazia, e 1 montada em 27/06)",
      "(5 resgatadas no próprio dia, uma delas vazia, e 1 montada em 27/06)")
troca(p4, "evidencia",
      "Há ainda uma 4ª gravação com data de 31/10, gravada em 05/11 com o relógio do notebook atrasado, e o cálculo de voltas das 4 gravações de 31/10, já feito na nuvem (5 voltas ao todo), que sai junto na opção B.",
      "Entre as 56 há também uma 4ª gravação com data de 31/10 (gravada em 05/11 com o relógio do notebook atrasado, sem volta), que sai do ar nas duas opções; o cálculo de voltas de 31/10 já feito na nuvem (5 voltas) sai todo na B; na A fica o das 3.")
troca(p4, "evidencia",
      "Fora das 56 gravações, o pacote não mexe em 5.051.701 leituras antigas do iPhone (09/05 a 31/10), 144 voltas e 68 sessões — também antigas; se quiser que essas também saiam, escreva na orientação.",
      "Fora das 56 gravações, o pacote não mexe nas leituras do iPhone (5.051.701, de 09/05 a 31/10), 144 voltas e 68 sessões. Quase tudo é antigo, mas 1 sessão do iPhone é do dia de pista de 31/10 (1.618.683 leituras, 32% do total, e 5 voltas) e fica no ar nas duas opções; se quiser que essas também saiam, escreva na orientação.")
b4 = p4["alternativas"][1]
troca(b4, "consequencia",
      "Nenhuma gravação de pista no ar até a próxima ida à pista,",
      "Nenhuma gravação de pista do notebook fica no ar até a próxima ida à pista (a sessão do iPhone de 31/10 continua lá),")

if falhas:
    print("TROCAS QUE FALHARAM:", *falhas, sep="\n  ")
    sys.exit(1)

(G / f"painel-item6-v8-{SLUG.rsplit('-',1)[1]}.json").write_text(json.dumps(d, ensure_ascii=False, indent=1), encoding="utf-8")
js = json.dumps(d, ensure_ascii=False, indent=1).replace("</", "<\\/")
assert "*/" not in js
tpl = pathlib.Path("/Users/imac/.claude/skills/perguntar/template.html").read_text(encoding="utf-8")
html, n = re.subn(r"/\*__INJECT__\*/.*?/\*__/INJECT__\*/", lambda m: js, tpl, flags=re.S)
assert n == 1, n
out = RAIZ / ".claude-perguntas/pendentes" / f"{SLUG}.html"
out.write_text(html, encoding="utf-8")
print("ok:", out)
print("trocas exatas aplicadas: 11; P1 alternativas:", [a["rotulo"] for a in p1["alternativas"]])
