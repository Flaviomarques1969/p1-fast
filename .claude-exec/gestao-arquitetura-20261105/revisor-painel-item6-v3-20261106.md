# Revisor independente — painel p1fast-item6-nuvem-segura-v3-0949 (06/11 ~10h) — VEREDITO: REPROVADO
(resumo fiel do relatório do agente; nenhuma senha escrita aqui; HTML = JSON, comparado por Python)

## ALTO
A1 P1: troca de senha VAI encerrar as sessões, não «pode» — código do supabase/auth internal/models/user.go 499–527: UpdatePassword
   → LogoutAllExceptMe (api/user.go:214); pelo administrador → Logout (api/user.go:268). Doc diz «depending on configuration», código não tem opção.
   Texto: «a troca ENCERRA todas as conexões guardadas dessa conta».
A2 P1: o app do Bruno JÁ está parado (perfil de 30/10 venceu 06/11 01h08; perfil novo só cobre o iPhone do Flávio, até 13/11; registro
   de acessos sem renovação do app depois de 02/11; painel do item 3 já disse «já não abre»). Erradas: B «o seu e o do Bruno podem cair»;
   A «no iPhone do Bruno, até a conta Apple paga»; A «Nada para de funcionar». Impacto real de B = só o iPhone do Flávio, 1–2 dias.
A3 P1-A «trocar só a senha fecha pouco» é FALSO pelos números: conta = admin (usuarios_time 1 linha, admin); com senha entra em +35
   tabelas só de membros (carros, eventos, pilotos, equipe_membros com PINs, estoque) e pode escrever em usuarios_time/convites_time =
   pôr outra pessoa no time, acesso que SOBREVIVE à troca. Hoje sem sinal (1 usuário, 1 membro, 0 convites).
   Texto: «A senha dá mais que a chave pública: entra como administrador em mais 35 tabelas e pode pôr outra pessoa no time — acesso
   que sobreviveria à troca. Hoje não há sinal disso (1 usuário, 1 membro, 0 convites).»
A4 P1-B (e A): o caminho de troca descrito NÃO funciona hoje — recuperação por e-mail precisa de página «trocar senha» do sistema e o
   P1 Fast não tem (git grep resetPasswordForEmail/updateUser/PASSWORD_RECOVERY = 0; controle signIn(email achado); site_url local
   localhost:5173 em supabase/config.toml:44; o da nuvem não verificado; entrega do e-mail padrão não verificada). «5 min seus» não se
   sustenta → «eu preparo antes o caminho para você digitar a senha nova (hoje não existe), prazo a medir; depois 5 min seus».
A5 P1-A prazo se contradiz: «no dia em que a nuvem fecha» depende do notebook, 2 frases e do app da Apple TV (nada instalado, TV nunca
   pareada, pendência só reabre 12/11 — tv-box-aovivo/.claude-exec/obra-appletv-20261102/FICHA.md). Texto: «Trocar assim que a versão nova
   do app (conta própria do aparelho) estiver no SEU iPhone — sem esperar o Bruno nem a nuvem fechar. Prazo: 1–2 dias de obra + instalação (estimativa).»
A6 Contexto: «outra janela está montando» o vídeo esconde passo DELE — código pronto em DEV (room.js 113/125/148, provas 60/0 e 65/0)
   mas PARADO desde 02/11 esperando ele copiar a chave da Daily (vigias esgotaram, arquivo de chave inválido — FICHA replay-tv l.237–273);
   gravação Daily = «Paid plans only» (docs.daily.co recording-calls-with-the-daily-api); plano do fam-racing não conferido.
   Texto: «O vídeo na nuvem segue a sua decisão de 30/10; a outra janela já escreveu isso em desenvolvimento, mas está parada desde 02/11
   esperando você copiar a chave da Daily, e gravar na Daily é só em plano pago — não sabemos se a conta do FAM Racing tem. Não reabro aqui.»

## MÉDIO
M1 «não guarda registro de tentativas (0 linhas)»: audit_log vazio, MAS edge_logs guarda ~8 dias (desde 29/10): 0 entradas por senha; só
   renovações do app (6 em 30/10, 9 em 31/10, 3 em 01/11, 1 em 02/11; nada de 03/11 até hoje). Texto: «Desde 29/10 (até onde o registro da
   nuvem vai), nenhuma entrada por senha; antes disso não dá para saber.»
M2 «se perder a conexão»: sem internet NÃO derruba (SessionManager.swift:76–77 mantém a sessão); a tela parada (ContentView.swift:197 →
   EntradaSemSenhaView, LoginView.swift:339–384) aparece quando a NUVEM encerra a sessão (l.79 entrarSozinho com senha antiga). Texto:
   «se a nuvem encerrar a conta guardada nele (é o que a troca de senha faz)».
M3 Contexto (1) «como você pediu»: dizer a leitura — «você marcou "não fazer" e escreveu "veja a melhor forma"; li como "decida você"».
   «digitada uma vez na instalação» bate com a regra de 30/10 (sem senha nem PIN no app) → deixar claro que EU ponho a conta na
   instalação e o iPhone nunca pede senha.
M4 Contexto (3) 56 gravações: confere (50+5+1), mas inclui 31/10 (4 começam em 31/10) e ele mandou às 09h30 (item 3, 1-A) refazer as 3 de
   31/10; 31/10 = único dia de pista; 21/06 = único motor. Pedir confirmação de que o «refazer» também fica só como massa de teste.
M5 P3: falta fato da ficha FT450 (ponte .claude-exec/ultima-tarefa-ft450-usb-20261105.md l.148–154): 05/11 21h03 memória do datalogger
   0,0% (31/10 sem motor em lugar nenhum); ~21h10 ele LIGOU o registro (início manual, gravando); início automático não conferido. Pesa na C.
M6 P2-B: ramos dos itens 3/4/5 (relogio-gps, acelerar-rolar, painel-bruno) carregam a senha em SessionManager, LoginView e 3 anotações
   .claude-exec (4ª = JSON coincidência). Com trava, esses itens ficam barrados até limpar; sem trava e público, publicar espalha em +4
   arquivos. E P2-A «aí eu fecho» não diz se fechar o repositório leva frase — deixar explícito.

## BAIXO
B1 «107 dos 190» → 106 de 189 (git ls-remote --heads = 189; o 190º é o apelido HEAD). B2 «de 21/06 a 31/10 só GPS» → «fora essas 5
gravações de 21/06, até 31/10 só há GPS». B3 «guardo uma cópia» / «já apliquei» → «vou guardar»; aplicado = registro da decisão.
B4 P2-A CI: só roda em pedido de junção ao main; privado consome primeiro a franquia grátis, depois o orçamento (franquia não conferida).
B5 FT470 (imprensa out/2026, autopapo.com.br e omecanico.com.br): sem tela, conversa por Wi-Fi com o app FuelTech Vision — caminho do
dado pode ser outro; reforça 3-A; marcar «não conferido no manual». B6 jargão: «chave pública», «PR #126», «rede CAN», «USB-CAN»,
«FTManager». B7 evidência P2 que pode entrar: 0 chaves de leitura (deploy keys) hoje; 0 webhooks; nenhum projeto Vercel ligado ao
repositório (fechar não afeta a Vercel); único colaborador = ele; .claude-exec e .claude-perguntas também públicos no main.
B8 «provavelmente provas no Mac»: hoje o Mac sai por 179.x, não 187.91.x — manter «não consegui provar».

## CONFERE
GitHub público, 0 forks, 0 estrelas, CI último 24/06; notebook busca no GitHub (13/37 relatórios 27/10→05/11; .cmd de pagina/ usam git
fetch origin); repositório voicedict 0 ocorrências. Senha: só LoginView.swift (3×/ramo), 1ª em b55a388d1/PR #126 06/05; = SessionManager:91,
6 caracteres; SessionManager com senha em nenhum ramo público; «6 meses» e histórico do 0725 conferem. Nuvem: 26 sessões (8 app, 18
curl 07–09/05 um endereço), nenhum aparelho de outro tipo, 1 usuário; 13 leitura / 9 gravação abertas (pg_policy). App: tela sem campo
de senha. Motor: 4.664 em 5 gravações (2.722+1.942) de 21/06; GPS 720.278 em 55 (21/06–31/10); oficial e f73e1d3b Injepro; leitor CAN
09/10 fora (claude/ft450-fueltech-ftcan); botão USB não lê motor; «item 10» coerente. Resposta 0725 itens (2) e (3) fiéis; 30/10 = B fiel.
Revisor v2: 1, 2, 3, 5, A1, A2 corrigidos; o 8 sobrevive no A6.
