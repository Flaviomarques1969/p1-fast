# MIGRAR PARA PRODUÇÃO: P1 Fast TV do box com a Frenagem nova e o Ponto ideal de 10 a 12/11 no p1box

> Status: MIGRADO 12/11/2026 11h32 — NO AR dpl_3LPegSZaiBjXGupwCCWvc1bNhjmw (antes dpl_AH8P51r8NbJvFSau4SQzkfkxzQN8). Pronto em DEV 11h19. Flávio aprovou a tela em 12/11 10h4x
> («aprovado. pode migrar») — isso NÃO é a frase literal; publicar só com a frase acima escrita por ele, no dia.

## O que é
A TV do box (`https://p1box.vercel.app/tv/?tv=1`) passa a ser a mesma que está no DEV e na Apple TV do box hoje.
O ar está parado na versão de 10/11 10h26 (`dpl_AH8P51r8NbJvFSau4SQzkfkxzQN8` = commit `82f1105cc`, conferido 116/116
sha1 em 12/11). Este pacote leva TUDO da TV feito depois disso (commit `d6ccd1b1e`), não só a Frenagem:
- **Frenagem (12/11):** visões na linha de cima depois do PLAY, sem rótulo; selo AO VIVO/REPLAY menor ao lado; volta
  analisada no pé, 60% maior, objeto de largura fixa, sem a legenda; stint de até 50 voltas (faixa de barrinhas, voltas
  da curva com MELHOR · ANALISADA · ÚLTIMA); bloco «Voltas da <curva>» maior; formato da freada 60% × rolagem 40%; sai o
  gráfico do trecho da coluna do meio.
- **Ponto ideal (10–11/11):** tela única «Curva inteira» (freada em 3D, ideal teórico em vermelho, botões «5 melhores» |
  «5 últimas»), PLAY ↔ PAUSE da curva com marcos e força G, linha do tempo da freada (TIROU O PÉ · TOQUE · PISOU · PICO ·
  SOLTOU), faixa PÉ → FREIO, «Rolagem · onde focar» juntada com o tempo por fase, troca de quadros Ponto ideal × Frenagem
  e busca por data/TODAS.
- **Visão geral no padrão Ponto ideal** vira a padrão da TV (ordem dele 11/11 17h10); a antiga só com `?estudo=antigo`.
- **Cartão da volta:** BOX / AQUECIMENTO (chuva vermelha) / RESFRIAMENTO (chuva azul) e faixa da pista parada com o
  replay pausado (pedido dele 11/11 17h11); no replay, o plano do stint vale para o dia da gravação.

## O que muda para a operação
- Só a tela da TV em `/tv/`. O endereço da TV continua o mesmo.
- As 41 telas do ar (menu, Vista Piloto, Frenagem & Aceleração etc.) seguem byte a byte iguais.
- A Apple TV do box NÃO depende desta publicação (o app já foi instalado com `d6ccd1b1e` em 12/11 10h4x).

## Origem em desenvolvimento
- Worktree `~/Projetos/p1fast-worktrees/tv-box-aovivo`, branch `claude/tv-box-aovivo-e2-20261027`, commit `d6ccd1b1e`
  (94 commits desde `82f1105cc`, 27 deles auto-save).
- `node tools/montar-p1box-tv.mjs` → `dist/p1box-tv` (122 arquivos; base do ar 41 idênticos + 81 da TV);
  lista `dist/p1box-tv-LISTA.sha256` (sha256 da lista: `b46f90d3300c11c5…`).

## ENTRA (site p1box.vercel.app — projeto Vercel `p1box`, `prj_EE2vFPmwyKxRtvdmVNykAgRPtudi`)
Medido em 12/11 com `node tools/conferir-p1box-no-ar.mjs dpl_AH8P51r8NbJvFSau4SQzkfkxzQN8 dist/p1box-tv`:
116 no ar × 122 no pacote, 110 idênticos (sha1); só estes 12, todos em `/tv/`:
1. `tv/index.html` — a TV (fonte `_design-reference/mockup-command-box-vista-piloto.html`, 20 commits).
2. `tv/web/command-box/curva-inteira-tela.js` — NOVO: tela única do Ponto ideal e as partes da Frenagem que ela desenha.
3. `tv/web/command-box/curva-play-tela.js` — NOVO: PLAY ↔ PAUSE da curva.
4. `tv/web/command-box/cerebro/cerebro-curva-inteira.js` — NOVO: contas da Curva inteira (stint de 50 voltas, linha do tempo).
5. `tv/web/command-box/cerebro/cerebro-curva-play.js` — NOVO: contas do PLAY.
6. `tv/web/command-box/cerebro/ponto-escolhido.js` — NOVO: troca de quadros e busca por data/TODAS.
7. `tv/web/command-box/cerebro/ponto-recente.js` — NOVO: junção do último dia de pista.
8. `tv/web/command-box/cerebro/cerebro-frenagem-custo.js` — ideal teórico (G × saída) e 5 últimas.
9. `tv/web/command-box/cerebro/cerebro-frenagem-trecho.js` — marcos TIROU O PÉ, faixa PÉ → FREIO.
10. `tv/web/command-box/cerebro/cerebro-tv-visoes.js` — Ponto ideal fora de dia de pista usa o último dia.
11. `tv/web/command-box/cerebro/cerebro-gps-tv.js` — marca de saída do box (AQUECIMENTO).
12. `tv/web/command-box/cerebro/cerebro-tv-blocos-gps.js` — plano do stint no dia da gravação (replay).

## NÃO ENTRA (explícito)
- As 41 telas do ar e os outros 110 arquivos (idênticos ao ar).
- O app da Apple TV (`ios/p1fast-tv/`) — instalado à parte, já está com `d6ccd1b1e`.
- `web/teste-aparelhos/`, sites `p1tv`, `fam-racing`, `p1-teste-aparelhos`, `p1t4000`, `command-box-tv`; configurações
  do projeto p1box; Cockpit do notebook; canal `cockpit-bubi-live`; nuvem Supabase (nenhuma tabela, função ou migration);
  função volta-sozinha.
- Estender o arranjo «visões em cima» às outras abas (pergunta aberta com ele; hoje só a Frenagem).
- As prévias antigas guardadas (`dpl_3NatSdj…`, `dpl_E61Z…`) — superadas, não se promovem.

## Provas em desenvolvimento (12/11)
- `node tools/conferir-p1box-no-ar.mjs dpl_AH8P51… <pacote de git archive 82f1105cc>` = APROVADO 116/116 (o ar é
  exatamente `82f1105cc`; 2 controles reprovaram, certo) → a lista de 12 acima é a diferença real.
- `node tests/node-smoke-montar-p1box-tv.mjs` 17 ok / 0 falha.
- `node .claude-exec/ensaio-pacote-p1box/ensaio-pacote.mjs` (pacote montado em servidor local): 17 ok / 0 falha —
  nenhum 404 nem erro de script na TV, telas do ar sem nada de `/tv/`, sala de espectador sem acesso do piloto.
- `npm run smoke:arquitetura` 71 ok / 0 fail · `tests/node-smoke-tv-frenagem-visoes-topo.mjs` 12 ok / 0 falha
  (7 controles) · `smoke:tv-app` verde (sessão de 12/11 10h4x, ficha `.claude-exec/ultima-tarefa.md`).
- Tela conferida no meu controle (Chrome sem janela) e na Apple TV 1141E663, aprovada por ele 12/11 10h4x.

## Passos (só depois da frase dele, no dia)
0. Conferir que o ar não mudou: `npx vercel inspect p1box.vercel.app` (dentro de `"/Users/imac/Projetos/P1 Fast/dist/p1box"`)
   = `dpl_AH8P51r8NbJvFSau4SQzkfkxzQN8`, e `node tools/conferir-p1box-no-ar.mjs dpl_AH8P51… dist/p1box-tv` lista SÓ os 12
   do ENTRA. Mudou → PARAR.
1. `git status` limpo em `_design-reference` e `web/command-box` (ou HEAD posterior a `d6ccd1b1e` que só mexa fora dos
   12 arquivos: `git diff d6ccd1b1e -- _design-reference web/command-box`); `node tools/montar-p1box-tv.mjs &&
   node tests/node-smoke-montar-p1box-tv.mjs`.
2. Vincular: `mkdir dist/p1box-tv/.vercel && cp "/Users/imac/Projetos/P1 Fast/dist/p1box/.vercel/project.json" dist/p1box-tv/.vercel/`.
3. `cd dist/p1box-tv && npx vercel deploy --prod --skip-domain --yes` → publicação nova sem o endereço oficial (dpl_NOVO).
4. `node tools/conferir-p1box-no-ar.mjs <dpl_NOVO> dist/p1box-tv` = APROVADO (122/122; senão PARAR, não promover).
5. `npx vercel promote <dpl_NOVO> --yes` (dentro de `dist/p1box-tv`). Se o filtro do Claude Code barrar a promoção
   (aconteceu em 10 e 11/11), entregar a ele a linha `! cd …/dist/p1box-tv && npx vercel promote <dpl_NOVO> --yes`.

## Validação no ar
- `npx vercel inspect p1box.vercel.app` = dpl_NOVO, production, Ready.
- `node tools/conferir-p1box-no-ar.mjs <dpl_NOVO> dist/p1box-tv` = APROVADO; contra `dpl_AH8P51…` = só os 12.
- `ENSAIO_URL=https://p1box.vercel.app node .claude-exec/ensaio-pacote-p1box/ensaio-pacote.mjs` = 17/17.
- Abrir `https://p1box.vercel.app/tv/?tv=1` na aba Frenagem (meu controle): visões na linha de cima, volta analisada no pé.
- Remover o vínculo `dist/p1box-tv/.vercel` no fim (devolver para desenvolvimento) e registrar em
  `.claude-exec/PLANO-MIGRACAO-PRODUCAO.md`.

## Volta atrás (rollback)
`npx vercel promote dpl_AH8P51r8NbJvFSau4SQzkfkxzQN8 --yes` (dentro de `dist/p1box-tv` vinculado) → a TV volta a ser a
de 10/11 10h26. Nada mais a desfazer (nenhum dado, configuração ou nuvem muda).

## PROD_RELEASE_PLAN — 11:26:27
Frase dele no chat em 12/11/2026 11:25 («MIGRAR PARA PRODUÇÃO: P1 Fast TV do box com a Frenagem nova e o Ponto ideal de 10 a 12/11 no p1box»).
- O que será migrado: a TV do box em /tv/ do p1box — os 12 arquivos do ENTRA (6 alterados: tv/index.html + 5 cérebros; 6 novos).
- Origem em desenvolvimento: worktree tv-box-aovivo, commit d6ccd1b1e (git limpo, diff 0 em _design-reference e web/command-box), dist/p1box-tv montado 12/11 (122 arquivos, smoke 17/0).
- Destino em produção: Vercel projeto p1box (prj_EE2vFPmwyKxRtvdmVNykAgRPtudi, team_v8bzBpeGglwgy67eZGGIPhoM) → p1box.vercel.app; ar agora dpl_AH8P51r8NbJvFSau4SQzkfkxzQN8 (inspect 11:25, production, Ready).
- Arquivos/serviços afetados: só os 12 de /tv/; as 41 telas do ar e os outros 110 arquivos idênticos (conferir × ar reconferido 11:25 = os mesmos 12).
- Banco afetado: não.
- Migration necessária: não.
- Risco de perda de dados: não (site estático; nenhum dado, configuração ou canal muda).
- Plano de rollback: npx vercel promote dpl_AH8P51r8NbJvFSau4SQzkfkxzQN8 --yes (em dist/p1box-tv vinculado); cópia do ar dos 6 alterados em .claude-exec/obra-tv-frenagem-20261112/ar-antes-dpl_AH8P (o ar inteiro = git archive 82f1105cc, conferido 116/116).
- Teste feito em desenvolvimento: ensaio do pacote 17/0, arquitetura 71/0, régua Frenagem 12/0, montador 17/0, tela aprovada por ele 10h4x (web e Apple TV).
- Validação pós-deploy: inspect = dpl_NOVO production Ready; conferir-p1box-no-ar dpl_NOVO = 122/122 APROVADO e × dpl_AH8P = só os 12; ENSAIO_URL=https://p1box.vercel.app ensaio 17/17; aba Frenagem no ar pelo meu controle; vínculo .vercel removido.
- Janela/restrição operacional: nenhuma registrada (troca da TV é instantânea; quem estiver com a TV aberta pega a nova ao recarregar); promoção pode ser barrada pelo filtro do Claude Code → linha «!» para ele.
