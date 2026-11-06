# Revisor independente do painel p1fast-linha-unica-achados-2344 (terminou 06/11 ~00:00; só leitura)
Fonte: relatório do agente revisor (general-purpose), copiado aqui pela janela «P1FAST - gestão das pendências (item 1b)».
O painel NÃO foi aberto. HTML = JSON do scratchpad (painel-1b-f5.json; cópia do JSON abaixo não existe — o HTML em
.claude-perguntas/pendentes/p1fast-linha-unica-achados-2344.html é a fonte).

## Conferiu
- 87 ok/0 falha catraca 5b963f58 (catraca-1b-14.txt); 7º revisor 2 rodadas saída 1; Vercel sem deploy novo
  (p1box 27/10 19:06:55, p1-teste-aparelhos 21/06 18:44:53, p1t4000 21/06 18:04:58); decisão 30/10 = B (jsonl l.2818).
- P1 inteira (PaginaVoltaView só em 20634e1c6, b3bc7a394 27/10 10:56; nenhuma versão instalada pela rotina teve a tela:
  253586b4a 822251820 92ce56129 837dc761c 81b5cd890 b3de3f934 8e82a251c = 0). Ressalva: página WEB continua na linha.
- P2: p1box e p1-teste-aparelhos /api/room → fam-racing.vercel.app/api/video/room; p1tv fora da equipe; fam-racing está
  na MESMA equipe do Vercel.
- P3: no ar (p1t4000) canal fixo cockpit-bubi-live (cloud-bridge 14b9abefb 19/06); main-t3000 do ar = da linha; só
  main-t3000 publica; notebook Windows: canal de TESTE é o padrão, AO VIVO só com --producao (LivePublisher.cs 99–102,
  MainWindow.Live.cs 155–160).

## CORREÇÕES OBRIGATÓRIAS (a aplicar no painel)
1. Contexto: notebook sai igual ao PACOTE pronto do 1a (volta ideal + gravação, espera a frase), não «ao que roda hoje».
   iPhone = 8e82a251c (diff ios/ vazio). Nuvem: volta-sozinha regerada = mesmo resultado nas 3 gravações, não byte a byte (B7).
2. Contexto: «a janela da TV está fazendo o resto» ERRADO. Obra do replay (FICHA obra-replay-tv-20261030) PARADA desde
   02/11 esperando a chave da Daily (medicao-daily.log 02/11 14:43 erro 401) — depende do Flávio. Janela da TV hoje = Apple
   TV (f01e20c14 16:08, c4e6311f8 18:07). Sala do ar = projeto fam-racing (deploy 26/04 18:20, api/video/room.js sha1
   1507b27268d5 ≠ todas as versões do P1 Fast: oficial 968ec570ec9a, linha e59488dd8ed2, pista 92fa52b04f92, TV cdf9ab735879).
   A versão única também deixa fora as 26 linhas do painel.html da oficial que ligavam startRecording (d1a8aa45d) —
   catraca registra como «perda declarada achado b (painel da F5)», o painel tem de contar.
3. P2: «janela da TV mexendo agora» ERRADO → mexeu 30/10–01/11 (b12ace7ee, 103b1d594), parada desde 02/11. P2 A e C:
   dizer que o replay de 30/10 não vai ao ar antes do item, salvo publicar mudança no site do FAM Racing. Histórico de P2:
   decisão 30/10 (B) + isolamento 30/04 + PLANO l.60 (vídeo previsto no item 3 ou 6).
4. P3 (o mais sério): ?canal= existe na OFICIAL desde 24/06 com QUALQUER nome (478a77053, d1a8aa45d); a regra
   «só cockpit-bubi-*, fora cai no AO VIVO» veio da pista 27/10 (d60fdb9aa). A página de DEV usa a ÚNICA nuvem
   (supabase-config.js → fvhwltzhytpnhlqbttmd = produção). Na oficial de hoje nome errado vai para canal errado; quando a
   linha virar a oficial (F5), nome errado — ex.: o antigo de teste cb-dev-flavio (PLANO l.296) — cai no AO VIVO.
   Fere a REGRA DURA de 18/06 (memória feedback-cockpit-bubi-live-e-producao-nao-publicar-dev). Recomendação do revisor:
   fechar a porta JÁ, em DEV, como decisão técnica (sem painel), ANTES da F5.
5. Fora do painel, urgente: log da rotina do iPhone 05/11 23:12:54 «INSTALADO no iPhone; vale até 06/11 01:08»;
   reinstalação de hora em hora não estende a validade = item 2 (app sem vencer). NÃO conferido ainda por esta janela.

## Opcionais
- Contexto: «aprovou com 3 ressalvas, todas do lado de reprovar a mais»; npm run smoke na linha = 92/94 (2 herdadas:
  schema-parity e tv-video). P1: ideia 1 de 31/10 = «página da volta roda sozinha (aviso no app)», o aviso no celular
  (3ª etapa) também não está na fila; página lê gravações com a chave pública (arquivo-sessoes.js) — item 6 pode exigir ajuste.
