"""Mostra trechos de arquivo trocando a senha e o e-mail da conta (lidos do SessionManager ORIGINAL do commit 10644b604) por marcadores.
Uso: ler_mascarado.py <arquivo> <ini> <fim> [<ini> <fim> ...]"""
import re, subprocess, sys

W = "/Users/imac/Projetos/p1fast-worktrees/nuvem-segura"
orig = subprocess.run(["git", "-C", W, "show", "10644b604:ios/p1fast-ios/Sources/Auth/SessionManager.swift"],
                      capture_output=True, text=True, check=True).stdout
pw = re.search(r'static let contaSenha\s*=\s*"([^"]+)"', orig).group(1)
em = re.search(r'static let contaEmail\s*=\s*"([^"]+)"', orig).group(1)
assert len(pw) >= 4 and "@" in em


def mask(s: str) -> str:
    s = s.replace(pw, "[SENHA]").replace(em, "[EMAIL]")
    s = re.sub(r"[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[a-z]{2,}", "[email]", s)
    s = re.sub(r"[0-9]{4,}", "[num]", s)
    return s


linhas = open(sys.argv[1], encoding="utf-8").read().splitlines()
args = list(map(int, sys.argv[2:]))
for i in range(0, len(args), 2):
    a, b = args[i], min(args[i + 1], len(linhas))
    for n in range(a, b + 1):
        print(f"{n:4d}  {mask(linhas[n - 1])}")
    print("     ----")
