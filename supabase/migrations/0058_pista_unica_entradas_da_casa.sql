-- 0058_pista_unica_entradas_da_casa.sql
-- GERADO por tools/gerar-migration-pista-nuvem.mjs — NÃO EDITAR À MÃO.
-- Fonte: _design-reference/BARRAS-BRASILIA-FLAVIO-APROVADO-2026-05-27.json (a casa única da pista; salvo_em 2026-11-07T15:06:27.894Z).
-- Origem das entradas: editor visual Flávio (27/05) + entrada = 25 m antes da freada mais cedo (tools/gerar-entradas-pista.mjs, sessao-2026-10-31T14-19-34-408.json.gz); versão anterior: _design-reference/versions/BARRAS-BRASILIA-ANTES-DE-2026-11-07.json
-- PISTA ÚNICA (Flávio, 07/11/2026): a nuvem passa a ter a MESMA entrada e saída de cada curva que a casa.
-- Muda só geometria.entrada_line_gps, geometria.saida_line_gps e geometria.entrada_origem (merge ||);
-- nome, ordem, ápice calculado e demais chaves ficam. Não cria nem apaga linha. Supera a 0030 (27/05).

do $$
declare faltam int;
begin
  select 8 - count(*) into faltam from public.track_segments where id in ('ce78dc3a-ceb4-53b7-8481-d38b62cf1f22', 'bb99ec7c-cc04-5f0d-9c38-494d72558815', 'c175d6f2-366d-52fc-aa72-f3254202b9b2', 'cf329fd2-6698-5b6b-a687-a5f551a47ece', '3a4a6027-55d7-50b8-b338-72c4e556afdd', '5dfc81d1-041c-5047-b84d-0be051b14dcd', '96baf23c-1b45-5bd6-8d07-a4d3c1670161', '6c64bc49-bea4-5013-8de8-b858189ee425');
  if faltam <> 0 then raise exception 'pista única: % curva(s) da casa não existem em track_segments', faltam; end if;
end $$;

-- CURVA 01
UPDATE public.track_segments
   SET geometria = coalesce(geometria, '{}'::jsonb) || '{"entrada_line_gps":{"a":{"lat":-15.772147,"lng":-47.898942},"b":{"lat":-15.7723863,"lng":-47.8988498}},"saida_line_gps":{"a":{"lat":-15.7727385,"lng":-47.8965379},"b":{"lat":-15.7726759,"lng":-47.8961678}},"entrada_origem":"casa-unica-pista-2026-11-07"}'::jsonb
 WHERE id = 'ce78dc3a-ceb4-53b7-8481-d38b62cf1f22';

-- CURVA DA RETA OPOSTA
UPDATE public.track_segments
   SET geometria = coalesce(geometria, '{}'::jsonb) || '{"entrada_line_gps":{"a":{"lat":-15.7738283,"lng":-47.9004248},"b":{"lat":-15.7735953,"lng":-47.9004402}},"saida_line_gps":{"a":{"lat":-15.77505,"lng":-47.9018049},"b":{"lat":-15.7748252,"lng":-47.9015794}},"entrada_origem":"casa-unica-pista-2026-11-07"}'::jsonb
 WHERE id = 'bb99ec7c-cc04-5f0d-9c38-494d72558815';

-- CURVA 2
UPDATE public.track_segments
   SET geometria = coalesce(geometria, '{}'::jsonb) || '{"entrada_line_gps":{"a":{"lat":-15.7777681,"lng":-47.8956002},"b":{"lat":-15.7777931,"lng":-47.8959171}},"saida_line_gps":{"a":{"lat":-15.7796307,"lng":-47.8967418},"b":{"lat":-15.7800343,"lng":-47.8969349}},"entrada_origem":"casa-unica-pista-2026-11-07"}'::jsonb
 WHERE id = 'c175d6f2-366d-52fc-aa72-f3254202b9b2';

-- CURVA DA JUNÇÃO
UPDATE public.track_segments
   SET geometria = coalesce(geometria, '{}'::jsonb) || '{"entrada_line_gps":{"a":{"lat":-15.7789217,"lng":-47.9004853},"b":{"lat":-15.7786759,"lng":-47.9005409}},"saida_line_gps":{"a":{"lat":-15.777667,"lng":-47.9011385},"b":{"lat":-15.7774058,"lng":-47.9011026}},"entrada_origem":"casa-unica-pista-2026-11-07"}'::jsonb
 WHERE id = 'cf329fd2-6698-5b6b-a687-a5f551a47ece';

-- CURVA DA BRUXA
UPDATE public.track_segments
   SET geometria = coalesce(geometria, '{}'::jsonb) || '{"entrada_line_gps":{"a":{"lat":-15.7751628,"lng":-47.896941},"b":{"lat":-15.7751769,"lng":-47.8966992}},"saida_line_gps":{"a":{"lat":-15.7732317,"lng":-47.8979449},"b":{"lat":-15.773637,"lng":-47.8978742}},"entrada_origem":"casa-unica-pista-2026-11-07"}'::jsonb
 WHERE id = '3a4a6027-55d7-50b8-b338-72c4e556afdd';

-- CURVA DO PLACAR
UPDATE public.track_segments
   SET geometria = coalesce(geometria, '{}'::jsonb) || '{"entrada_line_gps":{"a":{"lat":-15.7748094,"lng":-47.8991685},"b":{"lat":-15.7749891,"lng":-47.8989902}},"saida_line_gps":{"a":{"lat":-15.775169,"lng":-47.897642},"b":{"lat":-15.7753822,"lng":-47.8973866}},"entrada_origem":"casa-unica-pista-2026-11-07"}'::jsonb
 WHERE id = '5dfc81d1-041c-5047-b84d-0be051b14dcd';

-- CURVA "S"
UPDATE public.track_segments
   SET geometria = coalesce(geometria, '{}'::jsonb) || '{"entrada_line_gps":{"a":{"lat":-15.7770507,"lng":-47.9008287},"b":{"lat":-15.7767558,"lng":-47.9008015}},"saida_line_gps":{"a":{"lat":-15.7750309,"lng":-47.9025097},"b":{"lat":-15.7752271,"lng":-47.9027001}},"entrada_origem":"casa-unica-pista-2026-11-07"}'::jsonb
 WHERE id = '96baf23c-1b45-5bd6-8d07-a4d3c1670161';

-- CURVA DA VITÓRIA
UPDATE public.track_segments
   SET geometria = coalesce(geometria, '{}'::jsonb) || '{"entrada_line_gps":{"a":{"lat":-15.7748812,"lng":-47.9026011},"b":{"lat":-15.7751267,"lng":-47.9029175}},"saida_line_gps":{"a":{"lat":-15.7735485,"lng":-47.9022087},"b":{"lat":-15.7732967,"lng":-47.9023204}},"entrada_origem":"casa-unica-pista-2026-11-07"}'::jsonb
 WHERE id = '6c64bc49-bea4-5013-8de8-b858189ee425';
