# BRIEFING DA COMISSÃO — app da TV Box (Apple TV do box) · P1 Fast · 06/11/2026

Você é membro de uma comissão independente que vai desenhar o app da **TV Box**: o app nativo tvOS que roda na Apple TV
ligada à TV de 32" do box da equipe de corrida (carro Celta de pista, autódromo de Brasília). Quem assiste: engenheiro,
chefe de equipe, mecânicos e, no estudo, o próprio piloto. Cada membro tem um OLHAR diferente (está no seu pedido).
Depois de vocês, outro trio (crítico, conferente, avaliador visual) vai atacar e checar o que vocês escreverem.

## Ordens do dono (Flávio, 06/11 ~21h55–21h58), textuais
- "crie uma comissão... já conversamos muito e já criamos muitos elementos e componentes. use apenas as idéias e faça
  algo melhor... com várias visões mas de forma organizada, limpa, de alto desempenho, [com] várias visões a partir de
  temas importantes de uma corrida."
- "não quero telas estáticas. teremos duas situações: ao vivo na corrida, ou replays para estudo com mecanismo que também
  já conversamos."
- "vá fundo." · "critique." · "cheque" · "avalie se os recursos visuais são os melhores do mundo. o máximo que vc consegue
  em qualidade."

Tradução: NÃO portar a TV do navegador (ela acumulou blocos de várias fases). Aproveitar só as IDEIAS e desenhar algo
melhor, organizado por TEMAS da corrida (uma visão por tema), sempre VIVO (movimento, reage ao carro), com dois MODOS:
**AO VIVO** (o carro na pista agora) e **REPLAY DE ESTUDO** (depois, para estudar: dia → stint → volta → trecho).

## Leia antes de propor (obrigatório — não invente nada)
1. `.claude-exec/obra-plano-tvbox-app-20261106/LEVANTAMENTOS.md` — inventário do que já existe (TV do navegador, decisões
   do dono, estado do app tvOS). Caminhos relativos à worktree `/Users/imac/Projetos/p1fast-worktrees/tv-box-aovivo`.
2. `.claude-exec/obra-plano-tvbox-app-20261106/FICHA.md` — a obra e as ordens.
3. `docs/ARQUITETURA_DEFINITIVA.md` (§5 e §7) e `docs/CONTRATO_DADOS.md` — regra de dado (1 entrada, 1 cérebro, telas só exibem).
4. O app atual: `ios/p1fast-tv/Sources/*.swift`, `ios/p1fast-tv/tools/entrada-cerebro.js`, `ios/p1fast-tv/project.yml`.
5. O cérebro: `web/command-box/cerebro/*.js` (em especial `cerebro-gps-tv.js`, `cerebro-tv-blocos-gps.js`, `cerebro-freadas.js`,
   `cerebro-pagina-volta.js`, `cerebro-replay.js`, `cerebro-tv-sinal.js`, `trechos-volta.js`, `troca-marcha-g.js`, `traseira-giro.js`).
6. Memória do projeto, quando o tema tocar: `/Users/imac/.claude/projects/-Users-imac-Projetos-P1-Fast/memory/`
   (índice `MEMORY.md`; fichas citadas no LEVANTAMENTOS.md seção B; motor: `p1-fast-fueltech-sonda-potencia-guia-2026-11-04.md`;
   vídeo: `p1fast-video-nao-sobe-para-nuvem-conceito-2026-11-06.md`; trechos: `p1-fast-trechos-metodologia-ordem-da-volta-2026-10-27.md`).
Abra o arquivo antes de citá-lo. Toda afirmação sobre o que existe vem com `caminho:linha`. Se não achou, escreva
"NÃO ENCONTREI [X]" — nunca suponha.

## Regras duras (não se discutem)
- A TV **só exibe**: nenhum botão que age sobre o carro, o piloto ou o plano (sem Aplicar/Aprovar/Enviar). O controle
  remoto só NAVEGA (trocar visão, escolher curva/volta, tocar/pausar replay).
- **Dado 100% real.** Elemento sem fonte mostra "—" ou fica coberto com a razão; nunca número inventado, nunca demo.
  Estimativa vem marcada como estimativa. Selo honesto do sinal (AO VIVO / ATRASADO / SEM SINAL).
- Sensores **acendem sozinhos** quando aparecem (não hardcodar "sem sensor").
- **1 entrada, 1 cérebro**: na Apple TV só `CanalAoVivo.swift` conecta; as contas são do cérebro JS empacotado
  (`ios/p1fast-tv/Resources/cerebro-tv.js`, gerado da fonte `web/command-box/cerebro/`). Nenhuma regra de cálculo reescrita
  em Swift. Conta nova nasce no cérebro, nunca na tela. O canal `cockpit-bubi-live` é PRODUÇÃO (só escutar).
- Visual da casa: **fundo escuro**, paisagem, estilo «atelier» (champanhe/ouro, laranja = ao vivo/carro, ciano = fantasma/
  referência, números em fonte mono). **Sem ícones e sem emoji** na interface. Português, tratamento "você".
- tvOS: sem WebKit (não dá para embutir a página web); o SDK de vídeo da Daily não existe para tvOS; AVPlayer toca MP4/HLS,
  não .webm (a conferir).
- Sensores HOJE: GPS (iPhone e RaceBox Mini S 25 Hz) + G e giro do RaceBox. Injeção = **FuelTech FT450 → FT470**
  (NÃO é T4000; leitura ainda não ligada). Sem rpm, pedal, temperatura, pneu, combustível ainda. Vídeo: ao vivo pela Daily
  só no navegador; gravado só no disco do notebook (não sobe para a nuvem ainda).

## O que você entrega
Grave UM arquivo markdown no caminho que seu pedido indicar (só esse arquivo; não altere mais nada no projeto; não rode
nada contra a nuvem; não use a ferramenta Workflow). Estrutura:
1. **Leitura do seu olhar** (5–8 linhas): o que, para quem você representa, decide uma corrida e um estudo.
2. **Temas da corrida** que você considera essenciais, em ordem de importância, cada um com a pergunta que ele responde.
3. **Visões propostas** (de 3 a 7). Para cada uma:
   - nome curto; para quem; a pergunta que ela responde em 2 segundos de olhar, a 3 metros;
   - o que SE MOVE (é viva, não quadro estático) e o desenho em palavras (hierarquia: o que é grande, o que é pequeno);
   - dados e FONTE: para cada número, `arquivo:linha` da função que já calcula, ou "FONTE NÃO EXISTE — precisa de [X]";
   - comportamento AO VIVO e comportamento no REPLAY DE ESTUDO (mesma visão nos dois modos, ou diferente? por quê?);
   - quando entra e sai sozinha (gatilho de troca automática), se você recomenda troca automática.
4. **Os dois modos**: como a TV sabe que está ao vivo × replay; como se entra no replay pelo controle; o que muda na tela.
5. **O que fica de fora** (do que já existe no navegador) e por quê.
6. **Riscos e dúvidas** que só o dono pode decidir (no máximo 5).
7. **Ordem de construção** que você recomenda (3–6 passos, cada um entregando algo vivo na TV).
Vá fundo, mas escreva para um gestor ler: frase curta, consequência prática, sem jargão gratuito. Sem emoji.
