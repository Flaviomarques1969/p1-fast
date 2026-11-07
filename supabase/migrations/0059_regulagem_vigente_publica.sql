-- 0059_regulagem_vigente_publica.sql — a TV do box sabe qual é a regulagem (configuração) ATUAL do carro.
--
-- Por que (Flávio 07/11/2026, TV do box): "qual a maior velocidade em todas as voltas daquela configuração [...] e
-- qual a menor velocidade [...] de todos os tempos naquela configuração de carro". A TV (navegador e app da Apple TV)
-- lê com a chave pública e a tabela `configuracoes` só abre para membro do time (RLS configuracoes_all / is_member).
-- Em vez de abrir a tabela, esta função devolve SÓ a regulagem vigente de UM carro: id, nome e desde quando vale
-- (data_aplicacao; sem ela, created_at). Nada de overrides, faixas de temperatura nem time.
--
-- Vigente = a de data de aplicação mais recente que já começou (≤ agora).
-- Leitura: GET /rest/v1/rpc/regulagem_vigente?p_carro=<uuid>  (porta web/cockpit/historico-velocidades.js)
--
-- Desfazer:  drop function if exists public.regulagem_vigente(uuid);

create or replace function public.regulagem_vigente(p_carro uuid)
returns table (configuracao_id uuid, nome text, desde timestamptz)
language sql
stable
security definer
set search_path = public, pg_temp
as $$
  select c.id, c.nome, coalesce(c.data_aplicacao, c.created_at)
    from public.configuracoes c
   where c.carro_id = p_carro
     and coalesce(c.data_aplicacao, c.created_at) <= now()
   order by coalesce(c.data_aplicacao, c.created_at) desc
   limit 1;
$$;

revoke all on function public.regulagem_vigente(uuid) from public;
grant execute on function public.regulagem_vigente(uuid) to anon, authenticated;

comment on function public.regulagem_vigente(uuid) is
  'Regulagem (configuração) vigente de um carro: id, nome, desde. Só leitura, para a TV do box (Flávio 07/11/2026).';
