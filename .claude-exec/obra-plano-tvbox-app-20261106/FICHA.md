# OBRA — Planejamento do app da TV Box (Apple TV) · aberta 06/11/2026 ~21h45
Pedido dele (06/11 ~21h55), depois de ver na TV o app inicial (pista + velocidade + Freadas, fundo azul):
"faça um planejamento sério de como deve ser este app da tv box. considere tudo que já conversamos a respeito e tudo
que já foi implantado no navegador em várias fases e faça uma proposta com várias visões."
Janela: «P1FAST - plano do app da TV Box». Só planejamento: nenhum código do app muda nesta obra.

## Estado
- 06/11 21h46: app inicial instalado e aberto na Apple TV (obra-appletv-20261102/FICHA.md, seção PAREADA E INSTALADA).
- 06/11 ~21h45: 3 levantamentos (só leitura) em paralelo: telas/blocos da TV Box web; decisões dele (memória+docs); estado do app
  tvOS + obras abertas. Saída: proposta (página de 1 folha + anexo) + painel clicável para ele escolher visões e ordem.
- 06/11 ~21h50: levantamento B (decisões dele) recebido — guardado em levantamento-decisoes.md desta pasta.
- 06/11 ~21h55: os 3 levantamentos voltaram e estão resumidos em LEVANTAMENTOS.md (A navegador · B decisões dele · C app tvOS).
- 06/11 ~21h55 — DIREÇÃO NOVA DELE (vale por cima do pedido anterior): "crie uma comissão... já conversamos muito e já criamos
  muitos elementos e componentes. use apenas as idéias e faça algo melhor... com várias visões mas de forma organizada, limpa,
  de alto desempenho, [com] várias visões a partir de temas importantes de uma corrida."
  → NÃO portar a TV do navegador. Comissão = agentes independentes (Agent; NUNCA a ferramenta Workflow) com olhares
  diferentes (ex.: engenheiro de pista, chefe de equipe/estratégia, piloto/coach, diretor de transmissão de TV/visual,
  arquiteto tvOS/desempenho), cada um com LEVANTAMENTOS.md + regras duras; propõem visões por TEMA da corrida; eu sintetizo.
  Entrega: proposta (página de 1 folha + anexo, fundo escuro) + painel clicável (perguntar) para ele escolher/ordenar visões.
- Ponto de parada 06/11 ~21h55 (RETOMAR 1106-2156). Nada de código mudou nesta obra.
- 06/11 ~21h58 — MAIS 5 ORDENS DELE (mesma direção): "não quero telas estáticas. teremos duas situações: ao vivo na corrida,
  ou replays para estudo com mecanismo que também já conversamos." · "vá fundo." · "critique." · "cheque" · "avalie se os
  recursos visuais são os melhores do mundo. o máximo que vc consegue em qualidade."
  → O app tem DOIS MODOS: AO VIVO (corrida) e REPLAY DE ESTUDO (mecanismo já conversado: cerebro-replay.js — dia→stint→volta→
  trecho, tocar/pausar, ±5 s, 0,25–8×, repetir curva/volta/A–B, vídeo casado; vídeo = gravação na nuvem da transmissão ao vivo,
  decisão 30/10). Visões VIVAS (movimento, reagem ao carro), nunca quadro estático. Comissão inclui um CRÍTICO que ataca as
  propostas, um CONFERENTE que checa cada afirmação contra a fonte, e um AVALIADOR VISUAL contra a referência mundial
  (transmissão de F1/WEC, telemetria de equipe tipo MoTeC/Pi/Atlas, design de Apple TV) — padrão: o máximo de qualidade.

## RETOMADA 1106-2156 (06/11 ~22h, conversa nova depois do /clear)
- Passe × conferido agora: FICHA.md e LEVANTAMENTOS.md existem (3.076 B e 9.923 B); `levantamento-decisoes.md` citado acima NÃO
  existe na pasta (só os 2 arquivos) — o conteúdo do levantamento B está na seção B do LEVANTAMENTOS.md. Território: nenhuma
  reserva sobre ios/p1fast-tv nem sobre esta worktree (única reserva viva é de outra obra, CDAI treino). Emissor de teste
  (pid 51814) e servidor :5199 (pid 77825) seguem vivos. Nada de código mudou.
- Agora: COMISSÃO em 2 ondas (Agent general-purpose; nunca Workflow). Onda 1 = 5 olhares em paralelo, cada um grava em
  comissao/0N-<olhar>.md. Onda 2 = CRÍTICO + CONFERENTE + AVALIADOR VISUAL sobre os 5 relatórios. Depois: síntese (1 folha +
  anexo), revisor independente, painel clicável.
- 06/11 22h12–22h20: ONDA 1 entregue — comissao/01-engenheiro.md (358 l), 02-chefe-equipe.md (352), 03-piloto-coach.md (395),
  04-diretor-tv.md (450), 05-arquiteto-tvos.md (457) (wc -l). 22h2x: ONDA 2 disparada (06-critico, 07-conferente,
  08-avaliador-visual). Medições do arquiteto (scratchpad/bench, Mac, gravação 31/10): conta das freadas refeita do zero a
  cada volta na linha da tela (388→946 ms com JIT; 3,3→8,4 s sem JIT) — risco de tela congelar na Apple TV, NÃO medido no aparelho.
- À parte (ambiente): teto do foco 5.578 → 3.968 B (3 obras CDAI concluídas movidas para baixo do marcador; backup
  ~/.claude/FOCO-ATUAL.md.bak-antes-teto-20261106-2202; 150 entradas antes e depois).
- 06/11 ~22h31: 06-critico.md entregue (265 l). Núcleo: 27 visões/23 nomes nos 5 → cabe em 5 (VOLTA, CURVAS, FREADA, STINT,
  CARRO; MOTOR só quando a FuelTech publicar); estado do carro escolhe a tela; 1 corte por volta (CURVAS ~10 s); mão no
  controle trava 90 s; estudo nunca começa sozinho. Medido (Mac, gravação 31/10, scripts em comissao/medicoes/): nenhuma
  das 4 voltas descartada; V4 (box) faz o S em 8,403 s sem frear; ideal 155,172 s com V4 × 156,651 s sem; tempo escondido
  2,169 × 0,690 s. 10 erros de fonte a consertar ANTES de tela nova (tabela §5 do 06) + 5 perguntas para ele (§6).
  Scripts dos agentes copiados do scratchpad para comissao/medicoes/ (bench, critico, piloto, contas, foto da TV 21h48).
- PENDENTE em 2º plano (22h3x): 07-conferente.md e 08-avaliador-visual.md (agentes rodando). Quando chegarem: copiar
  scratchpad/conferente/ para comissao/medicoes/conferente/; síntese = 1 folha (molde relatorio-arquitetura.html) +
  ANEXO.html em obra-plano-tvbox-app-20261106/; revisor; abrir; painel perguntar (ordenar visões + 5 perguntas do 06 §6).
- 06/11 22h37: ponto de parada RETOMAR 1106-2237 (passe ~/.claude/retomadas/20261106-2237-p1fast.md).

## RETOMADA 1106-2237 (06/11 ~22h5x, conversa nova depois do /clear)
- Passe × conferido agora: os 8 relatórios existem em comissao/ (01–08, wc -l: 358/352/395/450/457/265/297/381); 07 e 08
  entregues 22h41 e 22h38. Território: nenhuma reserva sobre esta worktree (listar só mostra obra CDAI treino). Nada de código.
- Agora: copiar scripts do conferente (scratchpad/conferente → comissao/medicoes/conferente) e do avaliador (hig/ e contas/ →
  comissao/medicoes/avaliador), ler 07 §3 e 08 §1–3, depois síntese PROPOSTA.html + ANEXO.html, revisor, painel.
- 06/11 22h49 — ORDEM NOVA DELE (no meio da síntese), palavras dele: "onde você for colocar o mapa [...] na tela principal,
  inclusive, o mapa embaixo na esquerda, é botar uma linha embaixo [...] só uma linha com uma bolinha na linha [...] embaixo do
  mapa, de um lado ao outro, só que isso é como se fosse um zoom da pista [...] você bota os limites dos dois lados, da esquerda
  e do lado de dentro da pista, e uma bolinha no meio [...] é como a gente pega a posição dele dentro da pista, por exemplo, ele
  veio pelo lado esquerdo, lá por fora, aí foi fazer a tangente, aí entrou no ápice, aí a bolinha vai lá pro outro lado, lá de
  dentro [...] quando ele freia ela fica vermelha, quando ele acelera ela fica azul, e em volta dela [...] um círculo [...] que é
  quando ele faz a melhor passagem daquele [stint]."
  → LINHA DE POSIÇÃO NA PISTA: sob todo mapa, de borda a borda; limite de fora × limite de dentro; bolinha = posição lateral do
  carro agora; vermelha freando, azul acelerando; anel = posição da melhor passagem do stint no mesmo ponto da pista.
  Antes de pôr na proposta: conferir se há bordas da pista no projeto e o erro lateral do GPS na gravação 31/10 (revisor da
  proposta rodando; HTML só se mexe depois que ele terminar).
- 06/11 22h50: ponto de parada RETOMAR 1106-2249 (passe ~/.claude/retomadas/20261106-2249-p1fast.md). PROPOSTA-app-tvbox.html e ANEXO-app-tvbox.html escritos, revisor a relançar, linha de posição a conferir.
- 06/11 23h00: revisor 1 entregou (28 problemas, nenhum número medido errado) → REVISOR-1-proposta.md; passe 1106-2249 atualizado.

## RETOMADA 1106-2249 (06/11 ~23h1x, conversa nova depois do /clear)
- Passe × conferido agora: PROPOSTA (87 l) e ANEXO (188 l) existem, sem a linha de posição; REVISOR-1-proposta.md tem as 28
  correções; território sem reserva sobre esta worktree; emissor de teste (pid 51814) e servidor :5199 (pid 77825) vivos;
  PAINEL-SEM-REVISOR existe. Nada de código do projeto mudou.
- Agora: (1) viabilidade da linha de posição (bordas da pista no projeto? erro lateral do GPS na 31/10?) → script e saída em
  comissao/medicoes/linha-posicao/; (2) linha de posição + 28 correções na PROPOSTA e no ANEXO; (3) revisor 2; (4) painel; abrir.
- 06/11 23h09 — FEITO nesta retomada: (1) linha de posição conferida, só leitura: projeto NÃO tem bordas (só a linha central de 495 pts);
  RaceBox declara 0,47 m; leque das 3 voltas válidas no mesmo ponto 1,07 m (mediana), p95 2,43; carro a 9,3–9,7 m da linha central
  do desenho oficial; V4 p95 24 m; controles 0,00 e 5,00 m. Cores: azul #3B82F6 × anel ciano 23,0 (deutan), × freio 58,4; controle 51,0.
  Tudo em comissao/medicoes/linha-posicao/ (LEIA-ME.md, medir-linha-posicao.mjs/.saida.txt, cores-bolinha.py/.saida.txt).
  (2) As 28 correções do revisor 1 + a linha de posição aplicadas na PROPOSTA e no ANEXO (seção 1b nova); cópias de antes em _versoes/.
  (3) Painel montado, NÃO aberto: .claude-perguntas/pendentes/p1fast-tvbox-visoes-2307.html (8 perguntas; JSON em
  .claude-exec/obra-plano-tvbox-app-20261106/painel-p1fast-tvbox-visoes-2307.json; sintaxe conferida).
  FALTA: revisor 2 (Agent general-purpose, nunca fork) sobre PROPOSTA + ANEXO + painel (só as mudanças e a linha de posição) →
  corrigir → abrir painel e as duas páginas por ~/.claude/abrir-sem-foco.sh → monitorar.sh p1fast-tvbox-visoes-2307 em 2º plano.

## RETOMADA 1106-2309 (06/11 ~23h1x, conversa nova depois do /clear)
- Passe × conferido agora: PROPOSTA (23h05) e ANEXO (23h07) existem; cópias de antes em _versoes/ (23h04); JSON do painel (23h08) e
  .claude-perguntas/pendentes/p1fast-tvbox-visoes-2307.html existem; território sem reserva sobre esta worktree; emissor de teste
  (pid 51814) e servidor :5199 (pid 77825) vivos. Nada de código do projeto mudou.
- Agora: revisor 2 (Agent general-purpose, só leitura) sobre PROPOSTA + ANEXO + painel → corrigir → abrir → escuta do painel.
