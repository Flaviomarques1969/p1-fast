-- 0057: VOLTA SOZINHA — o contexto do banco na HORA DO GPS (item 3 da fila da arquitetura, «relógio do GPS em tudo»,
-- 06/11/2026; achado 1 do revisor independente, revisor-item-3-20261106.md).
--
-- O problema: a conta (web/command-box/cerebro/volta-sozinha.js) já calcula o início da gravação pela hora do PRÓPRIO GPS
-- (hora-do-gps.js), mas volta_sozinha_contexto (0056) escolhia as sessões candidatas do app e o "dia" pelo t_ini_wall do
-- meta — o relógio do NOTEBOOK. Com o Windows 5 dias atrás (05/11), a conta acertava o dia e o banco entregava as candidatas
-- do dia errado: a gravação ficava «sem-sessao» e o resumo do dia juntava saídas de outro dia.
--
-- O que esta migration troca (e só isso), sem mexer em tabela nenhuma:
--   volta_sozinha_contexto ganha p_inicio_ms (o início que a conta calculou, em ms). Veio = é ele que escolhe candidatas e
--   dia; não veio (ou nulo) = igual à 0056 (meta). O retorno é o mesmo da 0056, chave por chave.
-- Por que trocar a assinatura em vez de criar outra: com duas versões (text) e (text, numeric default null) a API não sabe
-- qual chamar quando só vem p_gravacao. Por isso a (text) sai ANTES de a nova nascer (rodar de novo é idempotente).
-- Compatível com a função v2 que está no ar: ela chama só com p_gravacao → p_inicio_ms nulo → mesma conta da 0056.
-- Ordem de publicação: ESTA migration ANTES da função nova (a nova manda p_inicio_ms; a 0056 não o conhece).
-- Voltar atrás (nesta ordem): função volta à v2; depois
--   drop function if exists public.volta_sozinha_contexto(text, numeric); e rodar de novo o bloco do contexto da 0056
--   (create + revoke/grant da (text)).

drop function if exists public.volta_sozinha_contexto(text);

create or replace function public.volta_sozinha_contexto(p_gravacao text, p_inicio_ms numeric default null)
returns jsonb
language plpgsql stable security definer set search_path = public as $$
declare
  v_meta jsonb; v_carro uuid; v_time uuid; v_ini timestamptz; v_dia date; v_ms numeric;
begin
  select d.sessao_meta into v_meta from public.sessao_dumps d where d.sessao_id = p_gravacao and d.parte = 0;
  if v_meta is null then return jsonb_build_object('carro', null, 'candidatas', '[]'::jsonb, 'voltas', '[]'::jsonb,
                                                   'pacotesDoDia', '[]'::jsonb); end if;
  begin v_carro := nullif(v_meta->>'carro_id', '')::uuid; exception when others then v_carro := null; end;
  -- 0057: o início que a conta calculou na hora do GPS vence o relógio do notebook gravado no meta
  v_ms := coalesce(p_inicio_ms, nullif(v_meta->>'t_ini_wall', '')::numeric, nullif(v_meta->>'started_at', '')::numeric);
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
    'sessaoDasGravacoes', coalesce((
      select jsonb_object_agg(vs.gravacao, vs.sessao_app_id)
      from public.volta_sozinha vs
      where v_carro is not null and vs.carro_id = v_carro and vs.dia = v_dia and vs.gravacao <> p_gravacao
        and vs.status in ('pronta', 'sem-sessao') and vs.pacote is not null and vs.sessao_app_id is not null), '{}'::jsonb)
  );
end $$;

revoke all on function public.volta_sozinha_contexto(text, numeric) from public, anon, authenticated;
grant execute on function public.volta_sozinha_contexto(text, numeric) to service_role;
