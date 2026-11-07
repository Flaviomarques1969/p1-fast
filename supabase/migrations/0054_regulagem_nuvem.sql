-- ═══════════════════════════════════════════════════════════
-- 0054_regulagem_nuvem — Regulagens de suspensão NA NUVEM (09/10/2026)
-- ═══════════════════════════════════════════════════════════
-- Flávio, 09/10/2026: "esses dados do P1 Fast ficam na nuvem, não é no
-- telefone; o telefone pode ser dois, três que estão usando."
--
-- 1) Cria `regulagem_avaliacoes` (desempenho de cada VERSÃO de regulagem:
--    tempo de volta + percepção do piloto). Espelho da tabela local v40 do
--    app. A versão em si já é uma linha de `configuracoes` (fonte única).
--    Padrão de 0049: time_id + RLS public.is_member, trigger set_updated_at,
--    *_at em timestamptz. `data` fica BIGINT (ms): a função `sync` só
--    converte colunas `_at`/`data_*`. `synced_at` é só do celular (não existe
--    aqui). FKs para carro e versão: a nuvem nunca guarda desempenho órfão
--    (no celular a FK existe; um órfão vindo da nuvem travaria a leitura).
--
-- 2) Grava NA NUVEM as 2 versões do alinhamento de 07/10/2026 do carro
--    "Bolinha" (fotos da alinhadora 16:34 e 17:05), para todos os celulares
--    da equipe verem — antes elas só nasciam quando um celular abria a tela.
--    `overrides` vai como texto JSON dentro do jsonb (é como o app grava e
--    lê); o texto é gerado pelo código do app e conferido letra por letra na
--    prova REG-NUVEM-01 do p1fast-smoke. created_at/updated_at = now() de
--    propósito: o celular só baixa o que mudou depois da última leitura dele.
--    Falha FECHADA: sem exatamente 1 carro "Bolinha", ou se ele já tiver
--    versão de regulagem, a migration para e nada é gravado.
--
-- Idempotente: create if not exists + on conflict do nothing.
-- NÃO aplicar manualmente — só com "MIGRAR PARA PRODUÇÃO" do Flávio.

begin;

create table if not exists public.regulagem_avaliacoes (
  id                  uuid primary key default gen_random_uuid(),
  time_id             uuid not null references public.times(id) on delete cascade,
  carro_id            uuid not null references public.carros(id) on delete cascade,
  configuracao_id     uuid not null references public.configuracoes(id) on delete cascade,
  data                bigint not null,
  pista               text,
  evento_id           text,
  sessao_id           text,
  pneu_id             text,
  piloto              text,
  melhor_volta_ms     bigint check (melhor_volta_ms is null or melhor_volta_ms > 0),
  media_volta_ms      bigint check (media_volta_ms is null or media_volta_ms > 0),
  voltas              integer check (voltas is null or voltas >= 0),
  nota_curva          integer check (nota_curva is null or nota_curva between 1 and 5),
  nota_reta           integer check (nota_reta is null or nota_reta between 1 and 5),
  nota_frenagem       integer check (nota_frenagem is null or nota_frenagem between 1 and 5),
  nota_aceleracao     integer check (nota_aceleracao is null or nota_aceleracao between 1 and 5),
  texto_curva         text,
  texto_reta          text,
  texto_frenagem      text,
  texto_aceleracao    text,
  equilibrio_entrada  text check (equilibrio_entrada is null or equilibrio_entrada in ('frente','neutro','traseira')),
  equilibrio_meio     text check (equilibrio_meio is null or equilibrio_meio in ('frente','neutro','traseira')),
  equilibrio_saida    text check (equilibrio_saida is null or equilibrio_saida in ('frente','neutro','traseira')),
  temperaturas_pneu   text,
  observacao          text,
  registrado_por      text,
  created_at          timestamptz not null default now(),
  updated_at          timestamptz not null default now()
);
create index if not exists idx_regulagem_aval_time on public.regulagem_avaliacoes (time_id);
create index if not exists idx_regulagem_aval_config on public.regulagem_avaliacoes (configuracao_id);
create index if not exists idx_regulagem_aval_carro on public.regulagem_avaliacoes (carro_id, data);

drop trigger if exists trg_regulagem_avaliacoes_upd on public.regulagem_avaliacoes;
create trigger trg_regulagem_avaliacoes_upd before update on public.regulagem_avaliacoes
  for each row execute function public.set_updated_at();

alter table public.regulagem_avaliacoes enable row level security;
drop policy if exists regulagem_avaliacoes_all on public.regulagem_avaliacoes;
create policy regulagem_avaliacoes_all on public.regulagem_avaliacoes for all
  using (public.is_member(time_id)) with check (public.is_member(time_id));

do $$
declare
  v_carro uuid;
  v_time  uuid;
  n       integer;
begin
  select count(*) into n from public.carros where lower(btrim(apelido)) = 'bolinha';
  if n <> 1 then
    raise exception '0054: esperava exatamente 1 carro "Bolinha" na nuvem, achei %', n;
  end if;
  select id, time_id into v_carro, v_time from public.carros where lower(btrim(apelido)) = 'bolinha';

  select count(*) into n from public.configuracoes
   where carro_id = v_carro
     and id not in ('b6f1c2a4-0710-4a1e-9c51-0a1b2c3d1634', 'b6f1c2a4-0710-4a1e-9c51-0a1b2c3d1705')
     and position('regulagem_versao' in coalesce(overrides::text, '')) > 0;
  if n > 0 then
    raise exception '0054: o Bolinha já tem % versão(ões) de regulagem na nuvem — a numeração V1/V2 de 07/10 conflitaria', n;
  end if;

  insert into public.configuracoes (id, time_id, carro_id, nome, data_aplicacao, overrides)
  values ('b6f1c2a4-0710-4a1e-9c51-0a1b2c3d1634', v_time, v_carro,
          'Antes do alinhamento · 07/10', '2026-10-07T19:34:26Z',
          to_jsonb($ov${"cambagem_dd":-5.7,"cambagem_de":-5.8,"caster_dd":0.9,"caster_de":-0.5,"convergencia_dd":-0.1,"convergencia_de":-0.15,"o_que_mudou":"Medição ANTES do alinhamento de 07\/10\/2026 (tela da alinhadora, 16:34). Só a dianteira foi fotografada; a traseira de antes não foi registrada. Cáster esquerdo fora da faixa de fábrica (0°50' a 2°50').","origem":"medido","regulado_por":"Alinhadora Visualiner Pro32 (tabela GM Celta 2014)","regulagem_versao":1}$ov$::text))
  on conflict (id) do nothing;

  insert into public.configuracoes (id, time_id, carro_id, nome, data_aplicacao, overrides)
  values ('b6f1c2a4-0710-4a1e-9c51-0a1b2c3d1705', v_time, v_carro,
          'Alinhamento 07/10 · cambagem diant. -5°', '2026-10-07T20:05:40Z',
          to_jsonb($ov${"cambagem_dd":-5,"cambagem_de":-5,"cambagem_td":-1.8,"cambagem_te":-1.7,"convergencia_td":0.25,"convergencia_te":0.15,"o_que_mudou":"Alinhamento de 07\/10\/2026. Traseira medida na folha impressa (17:05): convergência total 0°24', ângulo de impulso 0°03'. Dianteira: cambagem de -5° informada (não veio na foto) — o kit atual não permite menos que -5°. Cáster e convergência dianteira depois do alinhamento: não informados.","origem":"misto","regulado_por":"Alinhadora Visualiner Pro32 (tabela GM Celta 2014)","regulagem_versao":2}$ov$::text))
  on conflict (id) do nothing;
end
$$;

commit;

-- ═══════════════════════════════════════════════════════════
-- ROLLBACK (se necessário)
-- ═══════════════════════════════════════════════════════════
-- begin;
--   drop table if exists public.regulagem_avaliacoes;
--   delete from public.configuracoes
--    where id in ('b6f1c2a4-0710-4a1e-9c51-0a1b2c3d1634', 'b6f1c2a4-0710-4a1e-9c51-0a1b2c3d1705');
-- commit;
