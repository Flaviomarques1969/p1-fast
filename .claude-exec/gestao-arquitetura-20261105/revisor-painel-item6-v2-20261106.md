# Revisor independente — painel p1fast-item6-nuvem-segura-v2-0925 + acréscimo P6 (06/11 ~09h50) — VEREDITO: REPROVADO
(resumo fiel dos achados; nenhuma senha escrita aqui)
1 CRÍTICO P2: senha JÁ PÚBLICA — origin/main ios/p1fast-ios/Sources/Auth/LoginView.swift l.302/310/312 (botão de teste), commit
  b55a388d1/PR #126, desde 06/05 (eu reconferi 09h5x: email 3×, mesma senha do SessionManager 3×, também pela API do GitHub; 15725995d 06/05).
  Conta = ADMIN do time → chave anon pública + senha = entra como admin; fechar a nuvem (P1) é inútil enquanto a senha valer.
  P2-A errada na ordem: trocar a senha JÁ (e onde mais se repetir), custo = app perde a entrada automática até a versão nova; P2-B «publicaria» → «já publicou».
  Pacotes esperando frase (ramos relogio-gps, acelerar-rolar, painel-bruno: senha em LoginView+SessionManager; notebook-versao-unica: 1) fazem
  git push → com trava ficam bloqueados até sair dos 2 arquivos. Credencial de aparelho NUNCA no código.
2 CRÍTICO contexto/P3: o notebook NÃO grava vídeo hoje — versão no notebook f73e1d3b (ponte recebidos/20261105-174819.txt) não tem
  gravador-video.js (0a16fef36 não é ancestral); o gravador está no PACOTE-notebook-versao-unica (1a), esperando frase. P3-A depende do 1a/3 subir + teste ao vivo.
3 ALTO P3: historico vazio, mas em 30/10 21h59 (painel p1fast-replay-video-onde-1802, resposta em ~/Downloads) ele escolheu B «gravar na nuvem a
  própria transmissão ao vivo», rejeitando exatamente a A de agora. Outra janela já construiu a B (worktree tv-box-aovivo, FICHA obra-replay-tv-20261030
  l.159–235: room.js enable_recording 'cloud', api/video/gravacoes.js; provas tv-video 60/0, tv-replay 65/0); a TV toca pelo link da Daily (não precisa copiar).
4 ALTO P3-A: notebook fica NO CARRO e sobe por 5G/Starlink (ARQUITETURA_DEFINITIVA l.10/53), não «internet do box»; 2,5 Mbps disputam a linha com o
  ao vivo (teto 1 Mbps, index.html:428) → risco de degradar o ao vivo + custo do pacote de dados.
5 ALTO: 26/06 (5,96 h) e 30/06 (3,73 h) foram BANCADA (mesmo ponto, máx 12,6 e 3,0 km/h); único dia de pista na nuvem = 31/10, 0,44 h, máx 165 km/h → «5 h» sem base.
6 MÉDIO armazenamento: CDAI cresce 5,6–8 GB/mês (folga some em ~5 meses, estimativa); teto de gasto do Pro vem ligado por padrão → passar de 100 GB
  pode RESTRINGIR a organização inteira (inclui CDAI); estado do teto não verificável; saída 250 GB compartilhada.
8 MÉDIO: gravação da Daily é só plano pago (docs.daily.co …recording-calls-with-the-daily-api) → P3-B exige cartão; P5-A «destrava o replay» não confere
  (robô da obra recusa conta ≠ fam-racing; conta grátis não grava; com P3-A o replay pela Daily deixa de existir).
9 fam-racing.daily.co é a conta do próprio FAM Racing dele (descontinuado), não «deles»; ninguém sabe o login.
10 só 1a/3/4/5 esperam frase (1b e 2 = concluído sem produção). 11 P4: 27/06–05/11 são datas de SUBIDA; gravações 21/06–31/10.
12 nome do arquivo de vídeo leva o relógio do notebook (Date.now), não o do GPS (o GPS vem com o item 3).
A1 ALTO P6: o botão «Ligar FT450 ao vivo» NÃO lê motor (vigia USB/FTManager, foto, encaminha datalogger — ficha p1fast-ponte-notebook
  ultima-tarefa-ft450-usb-20261105.md l.127); FT450 ao vivo só pela CAN (adaptador USB-CAN + pinos 15/16 + terra + 120 Ω, l.98); 05/11 havia 0 portas COM.
  P6-B parte de premissa falsa; falta opção «datalogger interno da FT450 baixado depois da sessão» como ponte até a FT470. Memória guia FuelTech l.78–79 tem o mesmo erro.
A2 MÉDIO P6: «motor é o único sem caminho» falso — o vídeo também não tem (só GPS sobe). A3: números da P6 CONFEREM.
CONFERE: P1 inteira; P2 SessionManager 90–91, 6dcb6e724 fora do remoto, último push 31/10; P3 números e preços; P5 contas; P4 56 = 50+5+1.
