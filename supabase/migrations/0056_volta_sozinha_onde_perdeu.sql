-- 0056: VOLTA SOZINHA /2 — "ONDE PERDEU" (2ª etapa do item 1 do plano aprovado pelo Flávio em 31/10/2026, painel
-- p1fast-ideias-positivas-1840: "o app do celular avisa: tempo de cada volta, volta ideal e onde perdeu").
--
-- A conta mora em web/command-box/cerebro/volta-sozinha.js (ondePerdeuDaSessao): cada volta que a função grava leva, em
-- tempos_por_parcial, ondePerdeu {perdaS, melhor, perdas[3]} e sessaoResumo {idealS, melhorS, ganhoIdealS, ...} da SESSÃO
-- do app (o stint). Quando chega outra gravação da mesma sessão, a ideal muda e as voltas das gravações anteriores são
-- reescritas (p_resultado->'reescrever').
--
-- O que esta migration troca (e só isso), sem mexer em tabela nenhuma:
--   1. volta_sozinha_contexto: + 'sessaoDasGravacoes' {gravacao: sessao_app_id} das gravações do mesmo carro/dia
--      (o resto do retorno igual — a função v1 segue funcionando com esta migration);
--   2. volta_sozinha_gravar: + bloco 'reescrever' (só tempos_por_parcial, só voltas desta função, da mesma sessão, de outra
--      gravação, mantendo fonte/gravacao/n) e 'reescritas' no retorno. Sem 'reescrever' = igual à 0055.
-- Permissões: create or replace mantém as da 0055; reaplicadas abaixo por garantia (idempotente).
-- Voltar atrás: rodar de novo os dois blocos da 0055 (as voltas reescritas só ganharam chaves novas em tempos_por_parcial).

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
        and vs.status in ('pronta', 'sem-sessao') and vs.pacote is not null), '[]'::jsonb),
    -- 0056: de qual sessão do app é cada uma dessas gravações (a volta ideal do stint junta só as da mesma sessão)
    'sessaoDasGravacoes', coalesce((
      select jsonb_object_agg(vs.gravacao, vs.sessao_app_id)
      from public.volta_sozinha vs
      where v_carro is not null and vs.carro_id = v_carro and vs.dia = v_dia and vs.gravacao <> p_gravacao
        and vs.status in ('pronta', 'sem-sessao') and vs.pacote is not null and vs.sessao_app_id is not null), '{}'::jsonb)
  );
end $$;

create or replace function public.volta_sozinha_gravar(p_gravacao text, p_resultado jsonb)
returns jsonb
language plpgsql security definer set search_path = public as $$
declare
  v_status text; v_sessao uuid; v_time uuid; v_ruins int; v_atual int := 0; v_novas int := 0; v_saem int := 0;
  v_reesc int := 0;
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

  -- 0056: voltas de OUTRAS gravações da MESMA sessão ganham o "onde perdeu" novo (a volta ideal da sessão mudou).
  -- Só tempos_por_parcial muda; só volta desta função (fonte volta-sozinha), da sessão desta gravação, de outra gravação,
  -- e o novo conteúdo mantém fonte/gravacao/n do antigo. Uma fora disso = nada gravado.
  drop table if exists pg_temp._vs_reescrever;
  create temporary table _vs_reescrever on commit drop as
    select x.* from jsonb_to_recordset(coalesce(p_resultado->'reescrever', '[]'::jsonb)) as x(id uuid, tempos_por_parcial jsonb);
  select count(*) into v_ruins from _vs_reescrever r left join public.voltas vo on vo.id = r.id
   where vo.id is null or v_sessao is null or vo.sessao_id is distinct from v_sessao
      or vo.tempos_por_parcial->>'fonte' is distinct from 'volta-sozinha'
      or vo.tempos_por_parcial->>'gravacao' is null or vo.tempos_por_parcial->>'gravacao' = p_gravacao
      or r.tempos_por_parcial->>'fonte' is distinct from vo.tempos_por_parcial->>'fonte'
      or r.tempos_por_parcial->>'gravacao' is distinct from vo.tempos_por_parcial->>'gravacao'
      or r.tempos_por_parcial->>'n' is distinct from vo.tempos_por_parcial->>'n';
  if v_ruins > 0 then
    raise exception 'volta_sozinha: % volta(s) a reescrever fora da sessão/gravação — nada gravado', v_ruins;
  end if;
  update public.voltas vo set tempos_por_parcial = r.tempos_por_parcial
    from _vs_reescrever r
   where vo.id = r.id and vo.tempos_por_parcial is distinct from r.tempos_por_parcial;
  get diagnostics v_reesc = row_count;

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

  return jsonb_build_object('atualizadas', v_atual, 'inseridas', v_novas, 'apagadas', v_saem, 'reescritas', v_reesc);
end $$;

revoke all on function public.volta_sozinha_contexto(text) from public, anon, authenticated;
revoke all on function public.volta_sozinha_gravar(text, jsonb) from public, anon, authenticated;
grant execute on function public.volta_sozinha_contexto(text) to service_role;
grant execute on function public.volta_sozinha_gravar(text, jsonb) to service_role;
