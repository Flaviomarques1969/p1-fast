# Revisor independente — painel p1fast-item6-nuvem-segura-v5-1112 (06/11) — VEREDITO: APROVADO COM AJUSTES
(resumo fiel do relatório do agente, chegado depois do ponto de parada 1106-1120; nenhuma senha escrita aqui.
Antes de abrir: aplicar M1–M3 e B1–B5.) Senha 0 no JSON e 0 no HTML; e-mail e PIN antigo 0; JSON embutido = arquivo (4 perguntas).
Fato novo da P1 conferido: é a MESMA string (6 dígitos, isolada) — Bolão project_bolao_do_fam.md l.42 (chave mestra admin aplicada
em produção 14/06, 2 ocorrências) e CDAI project_cdai_voz_separacao_aovivo_estado_2026-06-15.md l.21.

## MÉDIO
M1 P4 — contagem/motor de 21/06 errados (contradiz a P3). Nuvem: 6 gravações de 21/06 = 5 do resgate enviadas 21/06 (uma vazia,
   14-37-52) + 1 BRASILIA-2026-06-21-REAL enviada 27/06. Motor em 5: 4 do resgate (86+684+10+1.942) + REAL (1.942) = 4.664 (bate P3).
   A sessão de pista aparece 2×: bruta resgate 14-40-01 (27.310 GPS + 1.942 motor) e REAL (3.499 GPS + 1.942 motor, mesmo início/fim).
   Cópia no projeto web/command-box/fixtures/replay-hoje-2026-06-21.json = 26.815 GPS + 1.942 motor.
   Texto: «…e as 6 de 21/06 (5 resgatadas no próprio dia, uma vazia, e 1 montada em 27/06). 21/06 é o único dia com motor (Injepro),
   presente em 5 delas; a sessão de pista desse dia aparece duas vezes (a bruta e a montada), com a velocidade gravada errada. Todas
   saem do ar nas duas opções (uma cópia enxuta da sessão de pista já existe no projeto).» P4-A: «as de 21/06, as únicas com motor,
   ficam só nas cópias»; título: «…e a de pista de 21/06, guardada duas vezes»; contexto: «Se quiser manter as de 21/06 no ar».
M2 P1 contexto — CDAI DEV já recusou essa senha (project_cdai_embalagem_compra_unidade_estoque.md l.37 em 19/08; MEMORY.md.bak-20260923-senha
   l.70 «recusada em 28/08»). Texto: «e como o seu login no CDAI de desenvolvimento em junho (anotação de 15/06; em 19/08 e 28/08 ela
   já foi recusada ali). Não conferi se ainda vale no Bolão nem no CDAI do ar.»
M3 «te» visível no HTML: linha 170 `<h2>Por que estou te trazendo isto</h2>` vem do modelo global ~/.claude/skills/perguntar/template.html:170
   → «Por que estou trazendo isto a você» (no HTML e, de preferência, no modelo global, com cópia .bak).

## BAIXO
B1 Título P1: «está pública no GitHub desde 06/05» → «está no GitHub (hoje público) desde 06/05».
B2 Subtítulo: «que robôs já copiaram» → «copiada 297 vezes em 14 dias, provavelmente por robôs».
B3 P1-A porque: usar auth.users.last_sign_in_at = 11/07 15:57 UTC → «Não há sinal de que alguém tenha entrado com ela: a última entrada
   com senha na conta é de 11/07, as 26 conexões são do app e das provas de maio; 1 usuário, 1 membro, 0 convites.» Evidência: trocar
   «antes disso não dá para saber» por «e a última entrada com senha registrada na própria conta é de 11/07».
B4 P4 evidência: «4 voltas de 31/10 já calculadas» errado → «o cálculo de voltas das 4 gravações de 31/10, já feito na nuvem (5 voltas ao todo)».
B5 P1 evidência: PR 131 = 06/05 23:28 Brasília → «de 06/05» (não «06 e 07/05»).
B6 (opcional) P2-B: a trava barraria também .claude-exec/voltas-bubi-20261031/fonte/sessao-2026-10-31T14-19-34-408.json (coincidência
   numérica) → 5 arquivos, não 4.
B7 Fora do painel: senha ainda em 2 .bak da memória do P1 Fast (feedback_p1fast_sem_senha_na_entrada.md.bak-antes-ponto-0058-20261101 e
   .bak-antes-estado-0111-20261101) e na memória global (bolão 2×, 2 fichas CDAI, 4 cópias de MEMORY.md, feedback_app_navegador_nao_png.md.bak-20260828).

## Achados do v4: aplicados (A1, M1, M2, M4, B2–B8, B10–B12); com resíduo: M3 (erro de contagem acima), B1 (título), B9 («4 voltas»).

## CONFERE (resumo): GitHub público 0 forks/estrelas/chaves/webhooks/deployments; 297/123 clones 23/10–05/11; 2 visitas 1 pessoa;
CI 24/06 ramo t3000; senha em 106/189 versões (só LoginView), commits b55a388d1/e165e9356, PRs 126/131; nuvem 1 usuário/1 membro/0
convites/audit vazio; 26 conexões (18 linha de comando 07–09/05 1 endereço; 8 app até 02/11); 51 tabelas, anon lê 19 grava 9, membro
+30/34; 56 gravações/1.496 partes; fora: 5.051.701 telemetry_samples, 144 voltas, 68 sessões; motor 4.664 em 5 de 21/06; registro desde
26/10 19:22 UTC; iPhone dele até 13/11 00:56; tela «Primeira entrada…» LoginView.swift:351; 0 página de troca de senha; notebook 13/37
relatórios; Injepro na oficial; resposta 0725 às 09:36:24. NÃO reconferido: perfil do Bruno 01h08, Daily pago, FT470 imprensa, Vercel,
cada dia 26/10–06/11, tipo de embaralhamento do PIN, troca encerra conexões (v3).
