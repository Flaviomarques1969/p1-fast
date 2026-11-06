# Revisor independente — painel p1fast-item6-nuvem-segura-v4-1044 (06/11) — VEREDITO: APROVADO COM AJUSTES
(resumo fiel do relatório do agente; nenhuma senha escrita aqui. Não abrir antes de aplicar o ALTO e os 4 MÉDIOS.)
Senha no painel: 0 no JSON, 0 no HTML (contagem com a senha em variável); senha antiga de 4 dígitos também 0. HTML × JSON idênticos.
Todos os achados do v3 aplicados. P4 honesta (não escolhe por ele).

## ALTO
A1 Fato omitido (P1 evidencia + porque da A; P2 evidencia): gh api repos/Flaviomarques1969/p1-fast/traffic/clones = 297 cópias (clones)
   de 123 origens entre 23/10 e 05/11 (picos logo após envios: 28/10 168 de 66; 29/10 60; 31/10 19); traffic/views = 2 visitas, 1 pessoa
   (1 pela busca do Bing). Sem Pages/Dependabot/chave/Vercel que explique. Notebook e Mac entram na conta; volume típico de robôs que
   varrem código público. Ninguém entrou com a senha. Texto: «Nos últimos 14 dias o GitHub registrou 297 cópias do código, feitas por 123
   origens diferentes, e só 2 visitas pela página. Parte são o notebook e este Mac; o volume indica robôs que varrem código público. Não dá
   para saber quem — trate a senha como conhecida. Mesmo assim, ninguém entrou com ela até hoje.» P1-A ainda se sustenta (0 login por
   senha), mas o porque não pode dizer «ninguém olhou»; rever risco da A para «alto» ou dizer por que 1–2 dias ainda valem.

## MÉDIO
M1 «mais 35 tabelas» ERRADO: 51 tabelas; 19 já leem com a chave pública (13 carro + 6 referência); como membro lê +30, grava/altera 34
   (35 = total com regra de membro, 6 delas já abertas à leitura). PINs guardados em SHA-256 (PIN curto se descobre em segundos).
   Texto: «com a senha, lê mais 30 tabelas que só membros veem (...) e grava ou altera em 34; pode pôr outra pessoa no time…»
M2 Senha também no texto de 2 commits públicos (b55a388d1, e165e9356, 06/05) e no corpo de 2 PRs (#126 06/05, #131 07/05). Tirar do
   código não apaga; só fechar esconde. Texto: «…e também no texto de duas mudanças de 06 e 07/05 no GitHub — tirar do código não apaga isso.»
M3 21/06 também é PISTA: BRASILIA-2026-06-21-REAL na mesma posição de 31/10 (−15,776; −47,899), 3.499 GPS + 1.942 motor; memória
   p1-fast-gravacao-21-06-kmh-x3-6 = «Gravação de pista 21/06» (velocidade ×3,6). Sai do ar nas duas opções da P4 sem ele saber; único
   replay com motor (liga à P3). Cópia: web/command-box/fixtures/replay-hoje-2026-06-21.json. Texto P4 evidencia: «…e as 5 de 21/06 — uma
   delas é pista de verdade, a única com motor (Injepro), com a velocidade gravada errada; ela sai do ar nas duas opções (a cópia já existe
   no projeto).» Ajustar A («um dia de pista real») e B («nenhuma gravação de pista no ar»).
M4 «te» na P2-A texto («que eu te entrego pronta») → «que eu entrego pronta para você copiar». REGRA DURA.

## BAIXO
B1 «pública desde 06/05»/«6 meses»: a senha está lá desde 06/05, mas não há prova de desde quando o repositório é PÚBLICO (eventos só
   26–31/10; memória feedback_ci_actions_budget: franquia paga estourada 05/05 = só em privado). → «está no GitHub desde 06/05; não consegui
   ver desde quando o GitHub está aberto».
B2 Registro da nuvem vai até 26/10 19h22 UTC (não 29/10); 0 entradas por senha nas janelas conferidas. → «desde 26/10».
B3 As 18 por linha de comando: memória project_p1fast_auth_decisao.md l.18 «senha verificada via curl 2026-05-09» → «provavelmente provas
   minhas de maio (anotação de 09/05), sem prova do endereço». ATENÇÃO: esse arquivo de memória TEM A SENHA ESCRITA (limpar).
B4 As 4 cópias a mais (SessionManager + 3 anotações) também estão na oficial local claude/fase2-ia-temperatura e no ramo do item 6 → com
   a trava, nada da oficial desde 30/10 sobe até limpar.
B5 P2-B prazo «na hora» falso: a trava foi barrada pela permissão automática (PLANO.md:2467) → precisa da autorização dele.
B6 P2-A franquia: memória registra teto US$ 10/mês (05/05), provas no Mac custam 10×; ramos antigos (ex. claude/t3000-t4000-live-stream-tdrk70)
   disparam a cada envio; ativos não.
B7 P3 «Pela USB, a FT450 só entrega o registro interno» forte demais (fonte só memória/ficha) → «pela USB o P1 Fast não lê o motor ao vivo;
   só baixa o registro interno…».
B8 P4-A «(o pacote do item 3, com frase própria)» → «(o pacote à parte que você aprovou às 09h30)» (PLANO.md:2504).
B9 4ª gravação com data 31/10: sessao-2026-10-31T16-45-17-306 gravada em 05/11 com relógio do notebook atrasado; volta_sozinha tem 4 linhas
   do dia 31/10 (voltas já calculadas também saem na B). Fora das 56: 5.051.701 leituras antigas do iPhone (09/05–31/10), 144 voltas,
   68 sessões não entram no pacote. Uma linha.
B10 «ramos» sem tradução → «versões de trabalho».
B11 P1 contexto: dizer o que acontece se ele excluir de novo (senha segue valendo, com acesso de administrador).
B12 P1-B: se houver pista nos 1–2 dias, o iPhone fica parado e não transmite. Uma frase.

## CONFERE (resumo)
Supabase Auth user.go 521–527: troca de senha derruba sessões. Nuvem: 1 usuário, 1 membro admin, 0 convites; 26 sessões (18 curl 07–09/05
um endereço 187.91.x; 8 app 07/05–11/07, última renovação 02/11 14h07); audit_log 0; último login por senha 11/07; 13 leitura/9 gravação
anon; 56 gravações/1.496 partes sem tipo; motor 4.664 em 5 (2.722+1.942) de 21/06; GPS 720.278 em 55; 3 de 31/10 só GPS na pista.
GitHub: público, 0 forks/estrelas, 1 colaborador, 0 chaves, 0 webhooks, sem Vercel; .claude-exec (28) e .claude-perguntas (26) no main;
CI 24/06; senha 106/189 ramos só LoginView; «mais 4 arquivos» confere. Apple: perfil 30/10 venceu 06/11 01h08:41; novo só iPhone do
Flávio até 13/11 00h56. App: tela parada sem campo de senha; 0 página de troca de senha. FT450, notebook, vídeo parado 02/11, respostas
09h30/09h36 e historico da P1 conferem. NÃO reconferido: Daily só plano pago; imprensa FT470.
