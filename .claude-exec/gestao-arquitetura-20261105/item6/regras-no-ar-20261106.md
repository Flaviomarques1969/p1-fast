# Regras de acesso NO AR das 13 tabelas — 06/11 10h50 (MCP execute_sql, SELECT em pg_policies, projeto fvhwltzhytpnhlqbttmd; nada escrito)
tabela | regra | operação | papel | using | check
envelopes_seguranca_stint | envelopes_insert_anon | INSERT | anon | - | true
envelopes_seguranca_stint | envelopes_select_anon | SELECT | anon | true | -
manutencoes | manutencoes_all | ALL | public | is_member(time_id) | is_member(time_id)
manutencoes | manutencoes_select_anon | SELECT | anon | true | -
melhores_passagens_trecho | melhores_write_team | ALL | public | EXISTS(carros c ...) | -
melhores_passagens_trecho | melhores_insert_anon | INSERT | anon | - | true
melhores_passagens_trecho | melhores_select_all | SELECT | public | true | -
padroes_telemetria_por_volta | padroes_write_team | ALL | public | EXISTS(carros c ...) | -
padroes_telemetria_por_volta | padroes_insert_anon | INSERT | anon | - | true
padroes_telemetria_por_volta | padroes_select_all | SELECT | public | true | -
padroes_telemetria_por_volta | padroes_update_anon | UPDATE | anon | true | true
perfis_reacao_piloto | perfis_insert_anon | INSERT | anon | - | true
perfis_reacao_piloto | perfis_select_anon | SELECT | anon | true | -
perfis_reacao_piloto | perfis_update_anon | UPDATE | anon | true | true
pneus | pneus_all | ALL | public | is_member(time_id) | is_member(time_id)
pneus | pneus_select_anon | SELECT | anon | true | -
pontos_troca_aprendidos | pontos_troca_insert_anon | INSERT | anon | - | true
pontos_troca_aprendidos | pontos_troca_select_anon | SELECT | anon | true | -
pontos_troca_aprendidos | pontos_troca_update_anon | UPDATE | anon | true | true
qualidade_troca_marcha | qualidade_insert_anon | INSERT | anon | - | true
qualidade_troca_marcha | qualidade_select_anon | SELECT | anon | true | -
sessao_dumps | sessao_dumps_insert_anon | INSERT | anon | - | true
sessao_dumps | sessao_dumps_select_anon | SELECT | anon | true | -
sessoes | sessoes_all | ALL | public | is_member(time_id) | is_member(time_id)
sessoes | sessoes_select_anon | SELECT | anon | true | -
tipos_curva_vivos | tipos_curva_vivos_insert_anon | INSERT | anon | - | true
tipos_curva_vivos | tipos_curva_vivos_select_anon | SELECT | anon | true | -
tipos_curva_vivos | tipos_curva_vivos_update_anon | UPDATE | anon | true | true
volta_sozinha | volta_sozinha_select | SELECT | anon,authenticated | true | -
voltas | voltas_all | ALL | public | is_member(time_id) | is_member(time_id)
voltas | voltas_insert_anon | INSERT | anon | - | true
voltas | voltas_select_anon | SELECT | anon | true | -

Diferenças repositório × ar: perfis_reacao_all («for all using(true)», nas migrations) NÃO existe no ar; tipos_curva_vivos existe no ar
sem create table nas migrations. → a migration do item 6 é escrita contra ESTE retrato, não contra as migrations.
Leitura: «public» com is_member(time_id) só vale para linha com time_id do time; o que o notebook grava pela chave pública pode ir sem
time_id → a regra nova do passo (a) usa «membro da equipe» (há 1 time), não is_member(time_id).
