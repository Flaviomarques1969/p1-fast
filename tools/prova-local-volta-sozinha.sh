#!/bin/bash
# prova-local-volta-sozinha.sh — PROVA DE PONTA A PONTA da volta sozinha (mig 0055 + supabase/functions/volta-sozinha)
# num Supabase LOCAL montado do zero no docker (colima). Nada sai desta máquina:
#   · Postgres (supabase/postgres 17.6.1.121, com pg_cron e pg_net) SÓ na rede docker --internal (não alcança a internet);
#   · o relógio da migration é reapontado para a função LOCAL e desligado ANTES de qualquer dado entrar;
#   · PostgREST v12.2.12 e edge-runtime v1.77.8 locais, chave de serviço gerada aqui (segredo de prova).
# Etapas: A) migrations 0001..0058 (A2: 0058 conferida contra a casa da pista) · B) carga (time/carro/sessão do app copiados do ar + 3 gravações de 31/10 do git)
#         C) orquestra direto contra a API local (tests/e2e-local-volta-sozinha.mjs)
#         D) zera, liga o relógio e espera pg_cron → pg_net → função → banco fazerem sozinhos (VS_MODO=relogio)
# Uso: bash tools/prova-local-volta-sozinha.sh [--manter]   (--manter deixa os containers de pé para olhar)
set -u
RAIZ="$(cd "$(dirname "$0")/.." && pwd)"
cd "$RAIZ" || exit 1
MANTER=0; [ "${1:-}" = "--manter" ] && MANTER=1
OK=0; TOT=0
passo() { TOT=$((TOT+1)); if [ "$1" = 0 ]; then OK=$((OK+1)); echo "  ok   $2"; else echo "  FAIL $2 ${3:-}"; fi; }
fim() { echo; if [ "$OK" = "$TOT" ]; then echo "RESULTADO: $OK/$TOT — APROVADO"; else echo "RESULTADO: $OK/$TOT — REPROVADO"; fi
  if [ "$MANTER" = 0 ]; then docker rm -f vs-edge vs-rest vs-pg >/dev/null 2>&1; docker network rm vs-prova-interna vs-prova-porta >/dev/null 2>&1; fi
  [ "$OK" = "$TOT" ]; exit $?; }
PSQL() { docker exec -i vs-pg psql -U postgres -h localhost -v ON_ERROR_STOP=1 -tA "$@"; }

IMG_PG=public.ecr.aws/supabase/postgres:17.6.1.121
IMG_REST=postgrest/postgrest:v12.2.12
IMG_EDGE=public.ecr.aws/supabase/edge-runtime:v1.77.8
for i in $IMG_PG $IMG_REST $IMG_EDGE; do docker image inspect "$i" >/dev/null 2>&1 || { passo 1 "imagem $i presente (docker pull antes)"; fim; }; done
docker rm -f vs-edge vs-rest vs-pg >/dev/null 2>&1; docker network rm vs-prova-interna vs-prova-porta >/dev/null 2>&1
docker network create --internal vs-prova-interna >/dev/null && docker network create vs-prova-porta >/dev/null || { passo 1 "redes docker"; fim; }

# ── A) banco + migrations ──
docker run -d --name vs-pg --network vs-prova-interna -e POSTGRES_PASSWORD=prova-local-vs "$IMG_PG" >/dev/null || { passo 1 "subir Postgres"; fim; }
for i in $(seq 1 60); do docker exec vs-pg pg_isready -U postgres -h localhost >/dev/null 2>&1 && PSQL -c "select 1" >/dev/null 2>&1 && break; sleep 1; done
# getent achou o endereço do ar = a rede vaza (reprova); qualquer falha do getent (rc 1, 2…) = isolado (passa)
if docker exec vs-pg sh -c 'getent hosts fvhwltzhytpnhlqbttmd.supabase.co' >/dev/null 2>&1; then DNS_VAZA=1; else DNS_VAZA=0; fi
passo $DNS_VAZA "CONTROLE: banco da prova não enxerga a internet (sem DNS externo)"
TMP=$(mktemp -d)
cp supabase/migrations/00[0-4]*.sql supabase/migrations/005[5-9]_*.sql "$TMP"/
# 0049..0054 estão no ar mas não nesta linha do git: vêm das branches onde nasceram (mesma 0049 nas três)
git show backup-pre-limpeza-20260711:supabase/migrations/0049_multiaparelho_equipe_checklist.sql > "$TMP"/0049_multiaparelho_equipe_checklist.sql
for f in 0050_sessao_dumps_permanente 0051_cleanup_video_teste_2026-07-01 0052_convite_equipe 0053_melhores_passagens_uniq; do
  git show "consolida-notebook-2026-06-30:supabase/migrations/${f}.sql" > "$TMP/${f}.sql"; done
git show claude/carro-celular-novo-20261030:supabase/migrations/0054_regulagem_nuvem.sql > "$TMP"/0054_regulagem_nuvem.sql
docker cp "$TMP"/. vs-pg:/migs/ >/dev/null
# A história do repositório não refaz o ar em 5 migrations (tabelas criadas antes por fora / dado do ar que não existe aqui):
# nenhuma toca sessao_dumps, voltas nem as colunas de sessoes/carros que a 0055 lê (conferido contra o ar em 31/10).
CONHECIDAS=" 0022_carros_gears_dyno.sql 0033_bootstrap_bubi_e_dyno_curve.sql 0037_gear_ratios_bubi.sql 0038_iphone_sync_compat_preservando.sql 0054_regulagem_nuvem.sql "
RUINS=""
for f in $(ls "$TMP" | sort); do
  docker exec vs-pg psql -U postgres -h localhost -v ON_ERROR_STOP=1 -q -f "/migs/$f" >/dev/null 2>&1 && continue
  case "$CONHECIDAS" in *" $f "*) ;; *) RUINS="$RUINS $f";; esac
done
passo $([ -z "$RUINS" ] && echo 0 || echo 1) "migrations 0001..$(ls "$TMP" | sort | tail -1 | cut -c1-4) (fora as 5 conhecidas da história)" "falharam:$RUINS"
PSQL -c "select count(*) from pg_proc where proname like 'volta_sozinha_%'" | grep -qx 7; passo $? "a 0055 criou as 7 funções volta_sozinha_*"
docker exec vs-pg psql -U postgres -h localhost -v ON_ERROR_STOP=1 -q -f /migs/0055_volta_sozinha.sql >/dev/null 2>&1; passo $? "a 0055 roda de novo sem erro (idempotente)"
M56=$(ls "$TMP" | grep '^0056_'); [ -n "$M56" ]; passo $? "a 0056 (onde perdeu) entrou na lista"
docker exec vs-pg psql -U postgres -h localhost -v ON_ERROR_STOP=1 -q -f "/migs/$M56" >/dev/null 2>&1; passo $? "a 0056 roda de novo sem erro (idempotente)"
# 0057 (item 3, contexto na hora do GPS): roda de novo DEPOIS da 0055/0056 repetidas (elas recriam o contexto (text)) — a
# 0057 tira essa assinatura e deixa UMA função de contexto só, com p_inicio_ms (com duas a API não sabe qual chamar)
M57=$(ls "$TMP" | grep '^0057_'); [ -n "$M57" ]; passo $? "a 0057 (contexto na hora do GPS) entrou na lista"
docker exec vs-pg psql -U postgres -h localhost -v ON_ERROR_STOP=1 -q -f "/migs/$M57" >/dev/null 2>&1; passo $? "a 0057 roda de novo sem erro (idempotente), depois da 0055 e da 0056"
PSQL -c "select string_agg(pg_get_function_identity_arguments(oid), ' | ') from pg_proc where proname = 'volta_sozinha_contexto'" | grep -qx "p_gravacao text, p_inicio_ms numeric"; passo $? "contexto vigente: UMA função só, (p_gravacao, p_inicio_ms) — a (text) da 0056 saiu"
PSQL -c "select count(*) from pg_proc where proname = 'volta_sozinha_contexto' and position('coalesce(p_inicio_ms, nullif(v_meta->>''t_ini_wall''' in prosrc) > 0" | grep -qx 1; passo $? "contexto vigente: o início que a conta manda vence o t_ini_wall do meta"
grep -c "p_inicio_ms" "$TMP/$M56" | grep -qx 0; passo $? "CONTROLE: a 0056 não conhece p_inicio_ms (a régua distingue)"
# gravar/contexto vigentes no banco = os da 0056: trecho exato do código (controle: a 0055 não tem nenhum dos dois)
PSQL -c "select count(*) from pg_proc where proname = 'volta_sozinha_gravar' and position('coalesce(p_resultado->''reescrever''' in prosrc) > 0" | grep -qx 1; passo $? "gravar vigente no banco = o da 0056 (bloco reescrever)"
PSQL -c "select count(*) from pg_proc where proname = 'volta_sozinha_contexto' and position('''sessaoDasGravacoes''' in prosrc) > 0" | grep -qx 1; passo $? "contexto vigente no banco segue com o bloco da 0056 (sessaoDasGravacoes)"
grep -c "coalesce(p_resultado->'reescrever'\|'sessaoDasGravacoes'" "$TMP/0055_volta_sozinha.sql" | grep -qx 0; passo $? "CONTROLE: a 0055 não tem nenhum dos dois trechos (a régua distingue)"
PSQL -c "select count(*) from cron.job where jobname='volta-sozinha'" | grep -qx 1; passo $? "relógio: um agendamento só, mesmo rodando a 0055 duas vezes"
# ANTES de qualquer dado: relógio para a função LOCAL e desligado
PSQL -c "select cron.alter_job(job_id := (select jobid from cron.job where jobname='volta-sozinha'), command := \$\$select public.volta_sozinha_disparar('http://vs-edge:9000/volta-sozinha')\$\$, active := false)" >/dev/null
PSQL -c "select command||'|'||active from cron.job where jobname='volta-sozinha'" | grep -qx "select public.volta_sozinha_disparar('http://vs-edge:9000/volta-sozinha')|false"; passo $? "relógio local apontado para a função local e desligado antes da carga"

# ── A2) 0058 pista única: a nuvem com a MESMA entrada/saída da casa (régua nasce da casa, nenhuma coordenada digitada aqui) ──
M58=$(ls "$TMP" | grep '^0058_'); [ -n "$M58" ]; passo $? "a 0058 (pista única na nuvem) entrou na lista"
CASA_SQL=$(node -e 'import("./tools/gerar-entradas-pista.mjs").then(({CASA_PISTA})=>{const c=JSON.parse(require("fs").readFileSync(CASA_PISTA,"utf8"));const q=s=>"'"'"'"+String(s).replace(/'"'"'/g,"'"'"''"'"'")+"'"'"'";process.stdout.write(c.trechos.length+"\t"+c.trechos[0].id+"\t"+c.trechos.map(t=>"("+q(t.id)+","+q(JSON.stringify(t.entrada_line_gps))+"::jsonb,"+q(JSON.stringify(t.saida_line_gps))+"::jsonb)").join(","))})')
N58=$(printf '%s' "$CASA_SQL" | cut -f1); ID1=$(printf '%s' "$CASA_SQL" | cut -f2); VAL58=$(printf '%s' "$CASA_SQL" | cut -f3-)
[ "$N58" -ge 1 ] 2>/dev/null; passo $? "régua da 0058 lida da casa ($N58 curvas)"
IGUAIS58="select count(*) from public.track_segments t join (values $VAL58) c(id,e,s) on t.id::text = c.id where t.geometria->'entrada_line_gps' = c.e and t.geometria->'saida_line_gps' = c.s and t.geometria->>'entrada_origem' = 'casa-unica-pista-2026-11-07'"
PSQL -c "$IGUAIS58" | grep -qx "$N58"; passo $? "0058: as $N58 curvas do banco têm entrada e saída IGUAIS às da casa"
TOT58=$(PSQL -c "select count(*)||'|'||string_agg(id::text||':'||coalesce(nome,'')||':'||coalesce(ordem::text,''), ',' order by id) from public.track_segments")
docker exec vs-pg psql -U postgres -h localhost -v ON_ERROR_STOP=1 -q -f "/migs/$M58" >/dev/null 2>&1; passo $? "a 0058 roda de novo sem erro (idempotente)"
[ "$(PSQL -c "select count(*)||'|'||string_agg(id::text||':'||coalesce(nome,'')||':'||coalesce(ordem::text,''), ',' order by id) from public.track_segments")" = "$TOT58" ]; passo $? "0058 repetida não cria/apaga linha nem mexe em nome e ordem"
PSQL -c "$IGUAIS58" | grep -qx "$N58"; passo $? "0058 repetida: segue igual à casa"
# CONTROLE da régua: tirar a entrada de UMA curva (dentro de transação desfeita) → a régua acusa N-1
R58=$(printf "begin;\nupdate public.track_segments set geometria = geometria - 'entrada_line_gps' where id::text = '%s';\n%s;\nrollback;\n" "$ID1" "$IGUAIS58" | PSQL -q 2>&1 | grep -E '^[0-9]+$' | tail -1)
[ "$R58" = "$((N58-1))" ]; passo $? "CONTROLE: com uma entrada tirada, a régua da 0058 acusa $((N58-1)) (achou: $R58)"
# CONTROLE da trava: faltando UMA curva da casa no banco, a 0058 recusa inteira (e nada muda)
F58=$(printf "begin;\ndelete from public.track_segments where id::text = '%s';\n\\\\i /migs/%s\nrollback;\n" "$ID1" "$M58" | docker exec -i vs-pg psql -U postgres -h localhost -v ON_ERROR_STOP=1 -q 2>&1)
printf '%s' "$F58" | grep -q "curva(s) da casa não existem em track_segments"; passo $? "CONTROLE: faltando 1 curva no banco, a 0058 recusa (raise)"
PSQL -c "$IGUAIS58" | grep -qx "$N58"; passo $? "depois do controle desfeito, o banco segue com as $N58 curvas da casa"

# permissões, direto no banco
neg() { docker exec vs-pg psql -U postgres -h localhost -tA -c "set role $1; $2" 2>&1 | grep -q "permission denied"; }
neg anon "select * from public.volta_sozinha_pendentes(1)"; passo $? "CONTROLE: público não chama a fila"
neg authenticated "select public.volta_sozinha_contexto('x', 1)"; passo $? "CONTROLE: login do app não chama o contexto novo (0057)"
neg authenticated "select public.volta_sozinha_gravar('x','{}')"; passo $? "CONTROLE: login do app não grava resultado"
neg service_role "select public.volta_sozinha_disparar('http://x')"; passo $? "CONTROLE: nem a chave de serviço aciona o relógio"
neg anon "insert into public.volta_sozinha (gravacao) values ('x')"; passo $? "CONTROLE: público não escreve na tabela"

# ── B) carga ──
node tools/carregar-prova-local-volta-sozinha.mjs web/command-box/fixtures/volta-sozinha-2026-10-31 | PSQL -q >/dev/null; passo $? "carga: time, carro, sessão do app e 3 gravações"
PSQL -c "select string_agg(n::text, ',' order by g) from (select sessao_id g, count(*) n from sessao_dumps group by 1) x" | grep -qx "14,44,23"; passo $? "carga: 14 + 44 + 23 partes (as do ar)"

# ── C) API local + orquestra ──
SEC="prova-local-volta-sozinha-$(date +%s)-segredo-de-prova"
CHAVE=$(node -e 'const c=require("crypto");const b=o=>Buffer.from(JSON.stringify(o)).toString("base64url");const h=b({alg:"HS256",typ:"JWT"}),p=b({role:"service_role",iss:"prova-local",exp:1893456000});process.stdout.write(h+"."+p+"."+c.createHmac("sha256",process.argv[1]).update(h+"."+p).digest("base64url"))' "$SEC")
docker exec vs-pg psql -U supabase_admin -h localhost -d postgres -qc "alter role authenticator with password 'prova-local-vs'" >/dev/null 2>&1
docker run -d --name vs-rest --network vs-prova-porta -p 127.0.0.1:3055:3000 -e PGRST_DB_URI="postgres://authenticator:prova-local-vs@vs-pg:5432/postgres" \
  -e PGRST_DB_SCHEMAS=public -e PGRST_DB_ANON_ROLE=anon -e PGRST_JWT_SECRET="$SEC" -e PGRST_SERVER_PORT=3000 "$IMG_REST" >/dev/null && docker network connect vs-prova-interna vs-rest && docker restart vs-rest >/dev/null
for i in $(seq 1 30); do [ "$(curl -s -o /dev/null -w '%{http_code}' -m 2 http://127.0.0.1:3055/)" = 200 ] && break; sleep 1; done
VS_REST=http://127.0.0.1:3055 VS_CHAVE="$CHAVE" node tests/e2e-local-volta-sozinha.mjs | sed 's/^/    /'; passo ${PIPESTATUS[0]} "orquestra contra a API local (tests/e2e-local-volta-sozinha.mjs)"

# ── D) o relógio sozinho ──
PSQL -c "delete from public.voltas where tempos_por_parcial->>'fonte'='volta-sozinha'; delete from public.volta_sozinha;" >/dev/null
docker run -d --name vs-edge --network vs-prova-porta -p 127.0.0.1:9055:9000 -v "$RAIZ/supabase/functions/volta-sozinha:/home/deno/functions/volta-sozinha:ro" \
  -e SUPABASE_URL=http://vs-rest:3000 -e SUPABASE_SERVICE_ROLE_KEY="$CHAVE" -e VOLTA_SOZINHA_REST=http://vs-rest:3000 \
  "$IMG_EDGE" start --main-service /home/deno/functions/volta-sozinha -p 9000 >/dev/null && docker network connect vs-prova-interna vs-edge
for i in $(seq 1 30); do [ "$(curl -s -o /dev/null -w '%{http_code}' -m 2 http://127.0.0.1:9055/volta-sozinha)" = 405 ] && break; sleep 1; done
[ "$(curl -s -o /dev/null -w '%{http_code}' -m 30 -X POST http://127.0.0.1:9055/volta-sozinha -H 'Content-Type: application/json' -d '{"gravacao":"sessao-2026-10-31T14-19-34-408","forcar":true}')" = 403 ]
passo $? "CONTROLE: função servida no edge-runtime recusa reprocessar sem a chave de serviço (403)"
PSQL -c "select cron.alter_job(job_id := (select jobid from cron.job where jobname='volta-sozinha'), active := true)" >/dev/null
N=0; for i in $(seq 1 60); do N=$(PSQL -c "select count(*) from volta_sozinha where status='pronta'"); [ "$N" = 3 ] && break; sleep 5; done
passo $([ "$N" = 3 ] && echo 0 || echo 1) "relógio: pg_cron → pg_net → função → banco processou as 3 sozinho" "(prontas: $N)"
PSQL -c "select count(*) from net._http_response where status_code = 200" | grep -qE '^[3-9]$|^[1-9][0-9]+$'; passo $? "relógio: as chamadas da função voltaram 200"
VS_MODO=relogio VS_REST=http://127.0.0.1:3055 VS_CHAVE="$CHAVE" node tests/e2e-local-volta-sozinha.mjs | sed 's/^/    /'; passo ${PIPESTATUS[0]} "relógio: banco conferido com a mesma régua (VS_MODO=relogio)"
PSQL -c "select cron.alter_job(job_id := (select jobid from cron.job where jobname='volta-sozinha'), active := false)" >/dev/null
fim
