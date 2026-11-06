-- 0055: VOLTA SOZINHA — item 1 do plano aprovado pelo Flávio em 31/10/2026 (painel p1fast-ideias-positivas-1840):
-- "pouco depois de o carro parar, o app do celular avisa: tempo de cada volta, volta ideal e onde perdeu — sem ninguém
-- abrir e escolher a sessão". É o "consumidor na nuvem" do docs/PLANO_ENVIO_DADOS_NUVEM.md passo 2 (nunca feito até aqui).
--
-- Caminho: o notebook sobe a gravação inteira em sessao_dumps (parte 0 = metadados, 1..N = amostras) →
--   o relógio (pg_cron, 1 em 1 min) chama volta_sozinha_disparar() → SÓ se houver gravação nova COMPLETA, pg_net chama a
--   função volta-sozinha (supabase/functions/volta-sozinha) → ela baixa as partes, roda o cálculo
--   (web/command-box/cerebro/volta-sozinha.js, a MESMA conta da página da volta) e grava aqui + nas voltas da sessão do app.
--
-- O que esta migration cria (e só isso):
--   1. extensões pg_net e pg_cron (disponíveis no projeto, não instaladas até aqui);
--   2. tabela volta_sozinha (uma linha por gravação: situação, resultado e resumo do dia) — leitura aberta como sessao_dumps,
--      escrita só pelas funções abaixo;
--   3. funções do banco que SÓ a função da nuvem chama (service_role): pendentes · reivindicar · partes · contexto · gravar ·
--      falhou;
--   4. volta_sozinha_disparar() + o agendamento 'volta-sozinha' no pg_cron.
-- Não altera nenhuma tabela existente. Nas voltas, só acrescenta/atualiza/apaga as linhas que ELA gravou (marcadas em
-- tempos_por_parcial: fonte = 'volta-sozinha' e gravacao = <sessao_id da gravação>).
--
-- Desligar sem apagar nada: select cron.unschedule('volta-sozinha');

create extension if not exists pg_net with schema extensions;
create extension if not exists pg_cron with schema pg_catalog;

-- ── 1) tabela de controle ──────────────────────────────────────────────────────────────────────────────────────────
create table if not exists public.volta_sozinha (
  gravacao        text primary key,                 -- = sessao_dumps.sessao_id
  status          text not null default 'processando'
                  check (status in ('processando','pronta','sem-sessao','incompleta','pista-sem-cadastro','erro')),
  tentativas      int  not null default 0,
  carro_id        uuid,
  time_id         uuid,                             -- time REAL do carro (não o padrão do uploader)
  sessao_app_id   uuid references public.sessoes(id) on delete set null,
  dia             date,                             -- dia da pista em Brasília
  inicio_at       timestamptz,
  n_voltas        int,
  n_voltas_gravadas int,
  melhor_ms       int,
  ideal_ms        int,
  pacote          jsonb,                            -- voltas, setores e trechos da gravação (enxuto, sem rastro)
  saida           jsonb,                            -- resumo SÓ desta gravação (melhor, ideal, onde perdeu)
  resumo_dia      jsonb,                            -- resumo do dia do carro (todas as gravações dele no dia)
  versao          text,
  erro            text,
  criado_em       timestamptz not null default now(),
  atualizado_em   timestamptz not null default now(),
  processado_em   timestamptz
);
comment on table public.volta_sozinha is
  'Volta calculada sozinha na nuvem (mig 0055, 31/10/2026): uma linha por gravação de sessao_dumps. Escrita só pelas funções volta_sozinha_* (service_role). status: processando · pronta (voltas gravadas na sessão do app) · sem-sessao (calculada, sem sessão do app para gravar) · incompleta · pista-sem-cadastro · erro.';
create index if not exists volta_sozinha_carro_dia_idx on public.volta_sozinha (carro_id, dia);

alter table public.volta_sozinha enable row level security;
drop policy if exists volta_sozinha_select on public.volta_sozinha;
create policy volta_sozinha_select on public.volta_sozinha for select to anon, authenticated using (true);
revoke insert, update, delete, truncate on public.volta_sozinha from anon, authenticated;

-- ── 2) funções que só a nuvem chama ────────────────────────────────────────────────────────────────────────────────

-- Gravações COMPLETAS (partes 0..total-1, todas com o mesmo total) com alguma parte nos últimos 3 dias, ainda sem
-- resultado — ou presas em 'processando' há mais de 10 min, 'erro' com menos de 3 tentativas há mais de 5 min,
-- 'incompleta' há mais de 1 min. Mais antiga primeiro.
create or replace function public.volta_sozinha_pendentes(p_limite int default 1)
returns table (gravacao text, partes int, ultima timestamptz)
language sql stable security definer set search_path = public as $$
  with recentes as (
    select distinct d.sessao_id from public.sessao_dumps d where d.criado_em > now() - interval '3 days'
  ), g as (
    select d.sessao_id, count(*)::int n, min(d.total) tmin, max(d.total) tmax, min(d.parte) pmin, max(d.parte) pmax,
           max(d.criado_em) ultima
    from public.sessao_dumps d join recentes r on r.sessao_id = d.sessao_id
    group by d.sessao_id
  )
  select g.sessao_id, g.n, g.ultima
  from g left join public.volta_sozinha v on v.gravacao = g.sessao_id
  where g.tmin = g.tmax and g.n = g.tmax and g.pmin = 0 and g.pmax = g.tmax - 1
    and (v.gravacao is null
         or (v.status = 'processando' and v.atualizado_em < now() - interval '10 minutes')
         or (v.status = 'erro' and v.tentativas < 3 and v.atualizado_em < now() - interval '5 minutes')
         or (v.status = 'incompleta' and v.atualizado_em < now() - interval '1 minute'))
  order by g.ultima, g.sessao_id   -- empate (partes no mesmo instante): o nome da gravação traz a hora de início
  limit greatest(coalesce(p_limite, 1), 1);
$$;

-- Marca a gravação como 'processando' (uma função de cada vez). true = é sua; false = outra chamada já pegou.
-- p_forcar = reprocessar mesmo pronta (só quem tem a chave de serviço chega aqui).
create or replace function public.volta_sozinha_reivindicar(p_gravacao text, p_forcar boolean default false)
returns boolean
language plpgsql security definer set search_path = public as $$
declare v_ok boolean;
begin
  insert into public.volta_sozinha as v (gravacao, status, tentativas)
  values (p_gravacao, 'processando', 1)
  on conflict (gravacao) do update
    set status = 'processando', tentativas = v.tentativas + 1, erro = null, atualizado_em = now()
    where p_forcar
       or (v.status = 'processando' and v.atualizado_em < now() - interval '10 minutes')
       or (v.status = 'erro' and v.tentativas < 3 and v.atualizado_em < now() - interval '5 minutes')
       or (v.status = 'incompleta' and v.atualizado_em < now() - interval '1 minute')
  returning true into v_ok;
  return coalesce(v_ok, false);
end $$;

-- Partes da gravação, na ordem (um valor só: a API não corta em 1000 linhas).
create or replace function public.volta_sozinha_partes(p_gravacao text)
returns jsonb
language sql stable security definer set search_path = public as $$
  select coalesce(jsonb_agg(jsonb_build_object('parte', d.parte, 'total', d.total, 'sessao_meta', d.sessao_meta,
                                                'amostras', d.amostras) order by d.parte), '[]'::jsonb)
  from public.sessao_dumps d where d.sessao_id = p_gravacao;
$$;

-- O que o cálculo precisa saber do banco para a gravação: o carro (e o time REAL dele), as sessões do app candidatas
-- (do time do carro, começadas até 12 h antes da gravação, não canceladas), as voltas dessas sessões e os pacotes
-- das outras gravações do mesmo carro no mesmo dia (para o resumo do dia). Lê os metadados da própria parte 0.
create or replace function public.volta_sozinha_contexto(p_gravacao text)
returns jsonb
language plpgsql stable security definer set search_path = public as $$
declare
  v_meta jsonb; v_carro uuid; v_time uuid; v_ini timestamptz; v_dia date; v_ms numeric;
begin
  select d.sessao_meta into v_meta from public.sessao_dumps d where d.sessao_id = p_gravacao and d.parte = 0;
  if v_meta is null then return jsonb_build_object('carro', null, 'candidatas', '[]'::jsonb, 'voltas', '[]'::jsonb,
                                                   'pacotesDoDia', '[]'::jsonb); end if;
  begin v_carro := nullif(v_meta->>'carro_id', '')::uuid; exception when others then v_carro := null; end;
  v_ms := coalesce(nullif(v_meta->>'t_ini_wall', '')::numeric, nullif(v_meta->>'started_at', '')::numeric);
  v_ini := case when v_ms is null then null else to_timestamp(v_ms / 1000.0) end;
  v_dia := (v_ini at time zone 'America/Sao_Paulo')::date;
  select c.time_id into v_time from public.carros c where c.id = v_carro;
  return jsonb_build_object(
    'carro', case when v_time is null then null else jsonb_build_object('id', v_carro, 'time_id', v_time) end,
    'candidatas', coalesce((
      select jsonb_agg(jsonb_build_object('id', s.id, 'time_id', s.time_id, 'carro_id', s.carro_id,
                                          'data_inicio', s.data_inicio, 'data_fim', s.data_fim, 'created_at', s.created_at)
                       order by coalesce(s.data_inicio, s.created_at))
      from public.sessoes s
      where v_time is not null and v_ini is not null and s.time_id = v_time and s.cancelado_em is null
        and coalesce(s.data_inicio, s.created_at) between v_ini - interval '12 hours' and v_ini), '[]'::jsonb),
    'voltas', coalesce((
      select jsonb_agg(jsonb_build_object('id', vo.id, 'sessao_id', vo.sessao_id, 'numero', vo.numero,
                                          'inicio_at', vo.inicio_at, 'tempos_por_parcial', vo.tempos_por_parcial))
      from public.voltas vo join public.sessoes s on s.id = vo.sessao_id
      where v_time is not null and v_ini is not null and s.time_id = v_time and s.cancelado_em is null
        and coalesce(s.data_inicio, s.created_at) between v_ini - interval '12 hours' and v_ini), '[]'::jsonb),
    'pacotesDoDia', coalesce((
      select jsonb_agg(vs.pacote order by vs.inicio_at)
      from public.volta_sozinha vs
      where v_carro is not null and vs.carro_id = v_carro and vs.dia = v_dia and vs.gravacao <> p_gravacao
        and vs.status in ('pronta', 'sem-sessao') and vs.pacote is not null), '[]'::jsonb)
  );
end $$;

-- Grava o resultado de UMA gravação, tudo ou nada. Só aceita gravação reivindicada ('processando') e só mexe nas
-- voltas que ESTA gravação gravou: as que voltam (mesmo n) são atualizadas, as novas entram, as que não voltam saem.
create or replace function public.volta_sozinha_gravar(p_gravacao text, p_resultado jsonb)
returns jsonb
language plpgsql security definer set search_path = public as $$
declare
  v_status text; v_sessao uuid; v_time uuid; v_ruins int; v_atual int := 0; v_novas int := 0; v_saem int := 0;
begin
  select status into v_status from public.volta_sozinha where gravacao = p_gravacao for update;
  if v_status is distinct from 'processando' then
    raise exception 'volta_sozinha: gravação % não está reivindicada (status %)', p_gravacao, coalesce(v_status, 'nenhum');
  end if;
  if (p_resultado->>'status') not in ('pronta','sem-sessao','incompleta','pista-sem-cadastro') then
    raise exception 'volta_sozinha: status inválido %', p_resultado->>'status';
  end if;
  v_sessao := nullif(p_resultado->>'sessao_app_id', '')::uuid;
  if v_sessao is not null then
    select s.time_id into v_time from public.sessoes s where s.id = v_sessao;
    if v_time is null then raise exception 'volta_sozinha: sessão % não existe', v_sessao; end if;
  end if;

  drop table if exists pg_temp._vs_novas;
  create temporary table _vs_novas on commit drop as
    select x.* from jsonb_to_recordset(coalesce(p_resultado->'voltas', '[]'::jsonb)) as x(
      time_id uuid, sessao_id uuid, numero int, tempo_ms int, valida boolean, motivo_invalidacao text,
      inicio_at timestamptz, origem text, tempos_por_parcial jsonb);
  select count(*) into v_ruins from _vs_novas n
   where n.sessao_id is distinct from v_sessao or n.time_id is distinct from v_time
      or n.tempos_por_parcial->>'fonte' is distinct from 'volta-sozinha'
      or n.tempos_por_parcial->>'gravacao' is distinct from p_gravacao
      or (n.tempos_por_parcial->>'n') is null or n.numero is null;
  if v_ruins > 0 then
    raise exception 'volta_sozinha: % volta(s) fora da gravação/sessão % — nada gravado', v_ruins, p_gravacao;
  end if;

  update public.voltas vo
     set sessao_id = n.sessao_id, time_id = n.time_id, numero = n.numero, tempo_ms = n.tempo_ms, valida = n.valida,
         motivo_invalidacao = n.motivo_invalidacao, inicio_at = n.inicio_at,
         origem = coalesce(n.origem, 'painel-ao-vivo'), tempos_por_parcial = n.tempos_por_parcial
    from _vs_novas n
   where vo.tempos_por_parcial->>'fonte' = 'volta-sozinha' and vo.tempos_por_parcial->>'gravacao' = p_gravacao
     and vo.tempos_por_parcial->>'n' = n.tempos_por_parcial->>'n';
  get diagnostics v_atual = row_count;

  insert into public.voltas (time_id, sessao_id, numero, tempo_ms, valida, motivo_invalidacao, inicio_at, origem,
                             tempos_por_parcial)
  select n.time_id, n.sessao_id, n.numero, n.tempo_ms, n.valida, n.motivo_invalidacao, n.inicio_at,
         coalesce(n.origem, 'painel-ao-vivo'), n.tempos_por_parcial
    from _vs_novas n
   where not exists (select 1 from public.voltas vo
                      where vo.tempos_por_parcial->>'fonte' = 'volta-sozinha' and vo.tempos_por_parcial->>'gravacao' = p_gravacao
                        and vo.tempos_por_parcial->>'n' = n.tempos_por_parcial->>'n');
  get diagnostics v_novas = row_count;

  delete from public.voltas vo
   where vo.tempos_por_parcial->>'fonte' = 'volta-sozinha' and vo.tempos_por_parcial->>'gravacao' = p_gravacao
     and not exists (select 1 from _vs_novas n where n.tempos_por_parcial->>'n' = vo.tempos_por_parcial->>'n');
  get diagnostics v_saem = row_count;

  update public.volta_sozinha set
    status = p_resultado->>'status',
    carro_id = nullif(p_resultado->>'carro_id', '')::uuid,
    time_id = nullif(p_resultado->>'time_id', '')::uuid,
    sessao_app_id = v_sessao,
    dia = nullif(p_resultado->>'dia', '')::date,
    inicio_at = nullif(p_resultado->>'inicio_at', '')::timestamptz,
    n_voltas = nullif(p_resultado->>'n_voltas', '')::int,
    n_voltas_gravadas = v_atual + v_novas,
    melhor_ms = nullif(p_resultado->>'melhor_ms', '')::int,
    ideal_ms = nullif(p_resultado->>'ideal_ms', '')::int,
    pacote = p_resultado->'pacote', saida = p_resultado->'saida', resumo_dia = p_resultado->'resumo_dia',
    versao = p_resultado->>'versao', erro = null, atualizado_em = now(), processado_em = now()
  where gravacao = p_gravacao;

  return jsonb_build_object('atualizadas', v_atual, 'inseridas', v_novas, 'apagadas', v_saem);
end $$;

-- A função da nuvem falhou nesta gravação: fica 'erro' (o relógio tenta de novo até 3 vezes, 5 min depois).
create or replace function public.volta_sozinha_falhou(p_gravacao text, p_erro text)
returns boolean
language plpgsql security definer set search_path = public as $$
begin
  update public.volta_sozinha set status = 'erro', erro = left(coalesce(p_erro, '?'), 2000), atualizado_em = now()
   where gravacao = p_gravacao and status = 'processando';
  return found;
end $$;

-- ── 3) o relógio ───────────────────────────────────────────────────────────────────────────────────────────────────
-- Acorda a função da nuvem SÓ se houver gravação pendente (sem pendente, não chama nada). Devolve o id do pedido do
-- pg_net ou null. O endereço padrão é a função deste projeto; a prova local passa outro.
create or replace function public.volta_sozinha_disparar(
  p_url text default 'https://fvhwltzhytpnhlqbttmd.supabase.co/functions/v1/volta-sozinha')
returns bigint
language plpgsql security definer set search_path = public, extensions as $$
declare v_n int; v_id bigint;
begin
  select count(*) into v_n from public.volta_sozinha_pendentes(50);
  if v_n = 0 then return null; end if;
  select net.http_post(url := p_url, body := jsonb_build_object('origem', 'relogio', 'pendentes', v_n),
                       headers := '{"Content-Type": "application/json"}'::jsonb, timeout_milliseconds := 120000)
    into v_id;
  return v_id;
end $$;

-- Permissões: nenhuma destas funções fica aberta para o app nem para o público.
revoke all on function public.volta_sozinha_pendentes(int) from public, anon, authenticated;
revoke all on function public.volta_sozinha_reivindicar(text, boolean) from public, anon, authenticated;
revoke all on function public.volta_sozinha_partes(text) from public, anon, authenticated;
revoke all on function public.volta_sozinha_contexto(text) from public, anon, authenticated;
revoke all on function public.volta_sozinha_gravar(text, jsonb) from public, anon, authenticated;
revoke all on function public.volta_sozinha_falhou(text, text) from public, anon, authenticated;
revoke all on function public.volta_sozinha_disparar(text) from public, anon, authenticated, service_role;
grant execute on function public.volta_sozinha_pendentes(int) to service_role;
grant execute on function public.volta_sozinha_reivindicar(text, boolean) to service_role;
grant execute on function public.volta_sozinha_partes(text) to service_role;
grant execute on function public.volta_sozinha_contexto(text) to service_role;
grant execute on function public.volta_sozinha_gravar(text, jsonb) to service_role;
grant execute on function public.volta_sozinha_falhou(text, text) to service_role;

-- Agendamento (mesmo nome = substitui, roda de novo sem duplicar).
select cron.schedule('volta-sozinha', '* * * * *', 'select public.volta_sozinha_disparar()');
