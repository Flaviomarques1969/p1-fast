#!/bin/zsh
# Grava as 3 variáveis da LiveKit (endereço, chave, segredo) no projeto p1box do Vercel,
# para "production" e "preview". Os valores saem de ~/.livekit/cli-config.yaml e NUNCA aparecem na tela.
# Roda uma vez. Se a variável já existir, o Vercel recusa aquela linha e o resto segue.
cd /Users/imac/Projetos/p1fast-worktrees/tv-box-aovivo/dist/p1box-tv || exit 1
val() {
  python3 -c '
import re,sys,os
t=open(os.path.expanduser("~/.livekit/cli-config.yaml")).read()
m=re.search(r"^\s*"+sys.argv[1]+r":\s*(\S+)\s*$",t,re.M)
sys.stdout.write(m.group(1).strip("\""))' "$1"
}
for amb in production preview; do
  for par in "LIVEKIT_URL url" "LIVEKIT_API_KEY api_key" "LIVEKIT_API_SECRET api_secret"; do
    set -- ${=par}
    echo "== $1 ($amb)"
    val $2 | npx vercel env add $1 $amb 2>&1 | grep -v -i -E "secret|api_key" | tail -1
  done
done
echo "== conferência (só nomes):"
npx vercel env ls 2>&1 | grep -E "LIVEKIT"
