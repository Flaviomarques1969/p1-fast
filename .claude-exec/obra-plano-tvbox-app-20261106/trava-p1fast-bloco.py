# BLOCO A COLAR em ~/.claude/hooks/carimbo-ambiente.py IMEDIATAMENTE ANTES de "def modo_pretooluse(payload):"
# e, dentro de modo_pretooluse, logo depois de `comando = entrada.get("command") or ""`:
#     resposta_p1 = modo_p1fast(payload, comando)
#     if resposta_p1 is not None:
#         return resposta_p1
# Cópia da trava antes: ~/.claude/hooks/carimbo-ambiente.py.bak-antes-p1fast-livre-20261107
# Prova: scratchpad testar-trava.py + casos-trava.json (copiados para esta pasta) — esperado depois:
#   p1box vercel prod = passa (com aviso P1 FAST) · p1fast funcao deploy = passa (aviso) · apple tv install = passa
#   CONTROLE cdai vercel prod = deny · CONTROLE cdai funcao = deny · CONTROLE p1 apaga dado = deny · CONTROLE p1 canal ao vivo = deny
# Depois: virar catraca ~/.claude/hooks/provas-p1fast-producao-livre.py (placar N/M, saída 1 se falha).

# ---------------------------------------------------------------------------
# 07/11/2026 — P1 FAST PUBLICA SEM A FRASE. Decisão dele no painel p1fast-producao-direta-1403, item 1 = A
# («Vale para o P1 Fast de vez: publico sem pedir a frase», marcada como irreversível e confirmada), depois de ele
# escrever: "o P1 Fast não tem ambiente de desenvolvimento, pode fazer tudo da produção". Fato conferido: o P1 Fast
# tem UMA nuvem só (fvhwltzhytpnhlqbttmd); "desenvolvimento" = código no Mac, simulador e canais cockpit-bubi-dev-*.
# 07/11/2026 (mais tarde, ordem dele): "não existe produção no P1, o P1 é direto, a gente desenvolve lá". Então no
# P1 Fast não há "produção", "migrar" nem frase para publicar: publicar faz parte do trabalho. Estrutura que se
# recria (função, regra de acesso, vista, índice, gatilho, tipo) troca livre numa migration.
# Só param, por serem perda irreversível ou o carro real: 1) APAGAR DADO da nuvem (delete, truncate, drop de tabela,
# esquema ou coluna, reset, apagar arquivo/projeto); 2) dado de teste/replay no canal ao vivo do carro (cockpit-bubi-live).
P1FAST_PASTAS = tuple(os.path.join(CASA, "Projetos", n) for n in
                      ("P1 Fast", "p1fast-worktrees", "p1fast-ponte-notebook", "p1fast-reassinar-celular", "p1fast-comms"))
P1FAST_REF = "fvhwltzhytpnhlqbttmd"
P1FAST_APAGA = re.compile(
    r"(?i)\bdelete\s+from\b|\bdrop\s+(?:table|schema|column)\b|"
    r"\btruncate\b|\bdb\s+reset\b|functions\s+delete\b|storage\s+rm\b|secrets\s+unset\b|projects\s+delete\b|"
    r"\bvercel\s+(?:rm|remove)\b|\bbranches\s+delete\b")
P1FAST_CANAL_VIVO = "cockpit-bubi-live"
P1FAST_MARCAS_GENERICAS = {"vercel --prod", "vercel promote", "--prod"}
P1FAST_ENVIA = re.compile(r"(?i)emissor|replay|publica|envia|transmit|send|broadcast|simula|injeta")
P1FAST_SO_LEITURA = {"grep", "rg", "cat", "sed", "head", "tail", "less", "git", "ls", "find", "wc", "awk", "echo",
                     "printf", "diff", "cut", "sort", "uniq", "stat", "file", "shasum", "md5", "jq"}


def _p1fast_alvos(comando, cwd):
    alvos = [os.path.realpath(os.path.expanduser(m.strip("\"'")))
             for m in re.findall(r"(?:^|[;&|(]\s*)cd\s+(\"[^\"]+\"|'[^']+'|[^\s;&|]+)", comando or "")]
    return alvos or ([os.path.realpath(cwd)] if cwd else [])


def _p1fast_dentro(caminho):
    return any(caminho == p or caminho.startswith(p + os.sep) for p in (os.path.realpath(x) for x in P1FAST_PASTAS))


def eh_p1fast(comando, cwd):
    texto = comando or ""
    baixo = texto.lower()
    # marca genérica de publicação (vercel --prod, promote) não diz "outro projeto": só nomes/refs de outro projeto contam
    outros = list(REF_PROD) + list(REF_DEV) + [m for m in marcas()
                                                if m.lower() not in (P1FAST_REF, "p1box") and m.lower().strip() not in P1FAST_MARCAS_GENERICAS]
    if any(o.lower() in baixo for o in outros) or "sistemas/cdai" in baixo or any(p.lower() in baixo for p in CASA_PASTAS):
        return False
    alvos = _p1fast_alvos(texto, cwd)
    if alvos and all(_p1fast_dentro(a) for a in alvos):
        return True
    return P1FAST_REF in baixo or "p1box" in baixo


def _p1fast_trechos_que_rodam(comando):
    for trecho in re.split(r"&&|\|\||;|\|", comando or ""):
        palavras = trecho.strip().split()
        while palavras and re.match(r"^[A-Z_][A-Z0-9_]*=", palavras[0]):
            palavras = palavras[1:]
        if palavras and os.path.basename(palavras[0]) not in P1FAST_SO_LEITURA and palavras[0] != "cd":
            yield trecho


def p1fast_proibido(comando):
    for trecho in _p1fast_trechos_que_rodam(comando):
        if P1FAST_APAGA.search(trecho):
            return "apaga dado da nuvem do P1 Fast (%s)" % P1FAST_APAGA.search(trecho).group(0)
    texto = comando or ""
    if P1FAST_CANAL_VIVO in texto and any(P1FAST_CANAL_VIVO in t and P1FAST_ENVIA.search(t)
                                          for t in _p1fast_trechos_que_rodam(texto)):
        return "manda dado no canal AO VIVO do carro (cockpit-bubi-live)"
    return ""


def p1fast_escreve_no_ar(comando):
    texto = com_heredoc_executado(comando, EXECUTA_HEREDOC_FILA) or ""
    return bool(VERCEL_TELAS.search(texto) or ESCRITA_EM_PRODUCAO.search(texto) or
                (P1FAST_REF in texto and re.search(r"(?i)supabase|psql|curl|execute_sql|storage", texto)))


def modo_p1fast(payload, comando):
    """None = segue a regra normal; senão já respondeu (0)."""
    if not eh_p1fast(comando, payload.get("cwd")):
        return None
    proibido = p1fast_proibido(comando)
    if proibido:
        ok, quando, frase, mortas = autorizacao_de_hoje(payload.get("transcript_path"), payload.get("cwd"))
        if ok is True:
            anotar("PreToolUse P1 FAST proibicao AUTORIZADA hoje (%s): %s" % (quando, proibido))
            return None
        anotar("PreToolUse P1 FAST BLOQUEADO: " + proibido)
        print(json.dumps({"hookSpecificOutput": {
            "hookEventName": "PreToolUse", "permissionDecision": "deny",
            "permissionDecisionReason": (
                "PARADO — P1 FAST: o comando %s.\nNo P1 Fast não existe produção: publicar é parte do trabalho (ordem dele "
                "07/11/2026). Só duas coisas param, por serem perda irreversível ou o carro real: apagar dado da nuvem "
                "e mandar dado de teste no canal ao vivo do carro. Diga a ele O QUE vai sumir/entrar e por quê; "
                "só segue se ele escrever no chat, hoje, a linha:\n    MIGRAR PARA PRODUCAO: <o que>\n"
                "(é só a chave da trava; não chame isso de produção nem de migração com ele)." % proibido)}},
            ensure_ascii=False))
        return 0
    if not p1fast_escreve_no_ar(comando):
        return None
    anotar("PreToolUse P1 FAST publicacao LIVRE (painel p1fast-producao-direta-1403): " + (comando or "")[:120])
    print(json.dumps({"hookSpecificOutput": {"hookEventName": "PreToolUse", "additionalContext": (
        "P1 FAST — PUBLICAÇÃO DIRETA: no P1 não existe produção, desenvolve-se no ar (ordem dele 07/11/2026). Com ele, "
        "nada de 'produção', 'migrar' ou frase. Obrigatório só: cópia do que estava no ar ANTES (para voltar atrás), "
        "conferência no ar DEPOIS, anotar em .claude-exec/PLANO-MIGRACAO-PRODUCAO.md e dizer no fecho o que subiu.")}}, ensure_ascii=False))
    return 0
