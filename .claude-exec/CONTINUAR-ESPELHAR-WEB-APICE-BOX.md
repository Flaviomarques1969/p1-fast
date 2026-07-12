# CONTINUAR AQUI — Espelhar cockpit web ao .exe (bolinha do ápice / Vmin / barra-box) — 2026-07-12

> Gatilho de retomada: "continua espelhar web" / "voltei" no P1 Fast. Trabalho EM ANDAMENTO, ambiente ISOLADO, nada oficial.

## OBJETIVO
Flávio autorizou (painel opção A, 12/07) espelhar pro app WEB (tela aprovada do cockpit) o que o .exe tem: **bolinha do ápice + Vmin por curva + barra de voltas com box**. Regra dura do Flávio: **mostrar ANTES/DEPOIS e só oficializar com o "ok" dele**. Sua versão oficial fica intocada.

## ONDE ESTÁ O TRABALHO (ambiente isolado)
- Worktree: `~/Projetos/p1fast-worktrees/espelhar-web` — linha `claude/espelhar-web-apice-box` (criada de `3a23bdc2d`, ponta de claude/fase2-ia-temperatura). NUNCA incorporar sem ordem.

## JÁ FEITO (isolado, testado)
1. **Lógica da bolinha** (3 arquivos JS, seguro, não-travado):
   - `web/cockpit/cockpit-renderer.js` `_renderApexApice`: estado PENDENTE agora LIMPA a cor (`delete bola.dataset.erroCor` → cinza, sem pulso) + número "—" (não mantém valor velho) + satélite volta ao repouso (0deg).
   - `web/cockpit/main.js` + `web/cockpit/main-t3000.js`: limiar OK_MELHOR 1.5 → **2 m** (paridade .exe/ao-vivo).
   - Testes VERDES: cockpit-renderer, cockpit-web 16/0, cockpit-state, live-data-bridge, oklch, arquitetura-dado, cerebro-painel.
2. **TRIAL da bolinha** em `cockpit-volta-real.html` (~linha 247): virou `.apex__ponto--bola` com satélite no TOPO (`cx=60 cy=16`). RENDERIZOU e pega dado real ("15" m, satélite no topo). **MAS COLIDE** com o mapa central (miolo) — bolinha caiu no centro. → **REPOSICIONAR pro rodapé** (ver layout do .exe).

## ARQUIVOS TRAVADOS (byte-a-byte — NÃO editar direto)
`web/cockpit/cockpit.css`, `index.html`, `cockpit.js` = travados por `tests/node-smoke-cockpit-web.mjs` (CKW-03/05), cópia byte-a-byte de `_design-reference/mockup-cockpit-piloto.html`. Mudança de VISUAL nesses = editar o canônico + re-extrair (o teste dá o comando `sed`). **`cockpit-volta-real.html` NÃO é travado** (pode editar; usa o cockpit.css compartilhado e o renderer).

## LAYOUT DO .exe (notebook, msg 153811Z) — device 956×440, alinhar o web a ISTO:
- **Barra de voltas**: TOPO, faixa 800 centrada (left 78), y=50, cápsulas h24 gap5; N=voltas do plano; atual dourada+glow+caret.
- **Delta**: ESQUERDA vert-center (left 72, W430, Y-30), FontSize 116, cor por tom, sem sinal; "ação" texto 26 âmbar abaixo.
- **Freada**: DIREITA vert-center (right 72, W220, Y-30), FontSize 92, verde(±0,5m)/amarelo(antes)/vermelho(depois), sem palavra/sinal.
- **Mapa central (coach-zoom)**: CENTRO-SUPERIOR (346,84) 330×228 radius18 (y 84–312).
- **Linha do ÁPICE**: RODAPÉ (grid margin 60,0,36,62 h62), **5 COLUNAS**: ENTRADA · FREIO · **VMIN** · ÁPICE(bolinha) · SAÍDA. Valor 28, rótulo 13.
- **Bolinha**: na coluna ÁPICE do rodapé (meio-direita), Canvas 54×37, transborda ~17px pra cima, anel 51.4 satélite 9.4, **repouso TOPO = 0 = frente**.
- **Vmin**: POR CURVA, coluna VMIN do rodapé, km/h número puro, FontSize 28, verde(≥melhor)/vermelho(pior)/"—" cinza. **NÃO** é o "Mínima" do topo.

## ESTADO NO WEB (cockpit-volta-real.html)
- Linha do ápice HOJE = 4 colunas (ENTRADA/FREIO/ÁPICE/SAÍDA, texto "—"). **FALTA**: coluna VMIN (5ª) + a bolinha na coluna ÁPICE (rodapé, não centro).
- Vmin: já existe o campo "Mínima" no TOPO (id `hVmin`, alimentado em cockpit-volta-real.html ~linhas 502-516 por curva) — Flávio quer no RODAPÉ por curva, como o .exe (mover do topo pro rodapé, coluna VMIN).
- Barra: estática (12 blocos), sem render dinâmico. `calcStintBar` (web/command-box/cerebro/cerebro-painel.js:190) entrega dados, ninguém desenha. CSS `.stint-bar`/`.is-pit` existem no cockpit.css.

## DECISÃO PENDENTE — painel ABERTO
- **`p1fast-reta-do-box-1257`** (aberto no navegador do Flávio). Achado honesto do notebook: o .exe **NÃO** detecta "reta do box"; conta por LINHA DE CHEGADA + box vem do PLANO. Opção A (rec): alinhar ao .exe (plano + linha de chegada — a regra 1..5,BOX,6..11 já aprovada). Opção B: construir função NOVA (detectar reta do box). **Resposta cai em `~/Downloads/resposta-perguntar-p1fast-reta-do-box-1257.txt`** (ou Flávio cola no chat). CONFERIR AO RETOMAR.

## PRÓXIMOS PASSOS (após a resposta da reta-do-box)
1. Reposicionar a bolinha: tirar do centro, pôr no RODAPÉ como coluna ÁPICE (col 4 de 5).
2. Adicionar coluna VMIN no rodapé (por curva, km/h puro, verde/vermelho) ligada ao vmin já calculado; parar de mostrar no topo.
3. Barra de voltas DINÂMICA: renderer que lê stintBar + aplica a regra do box conforme a decisão (A=plano+chegada / B=reta do box). Reusar CSS existente.
4. VERIFICAR: testes verdes + render no navegador em modo estático/`?pose=` (replay ao vivo CONGELA em aba de fundo — lição 10/07) + montar ANTES/DEPOIS.
5. Oficializar SÓ com "ok" do Flávio.

## CANAL COM O NOTEBOOK
- Worktree `~/Projetos/p1fast-worktrees/comms`, branch claude-comms. **ENVIAR**: parar o vigilante ANTES (corrida com reset --hard) e VERIFICAR `HEAD==origin` DEPOIS. Vigilante race-free recomendado = Monitor que só LÊ origin (`git ls-tree origin/claude-comms`), sem reset --hard.
- Última do notebook: `153811Z` (layout do .exe). Última minha: `450f929c3` (pedi o layout). Notebook "na escuta" e aguarda a palavra do Flávio sobre a reta do box.

## APP ABERTO PRO FLÁVIO
- `http://localhost:8794/web/cockpit/cockpit-volta-real.html` (servidor python de fundo servindo a RAIZ da worktree isolada — pode cair no clear; religar: `cd ~/Projetos/p1fast-worktrees/espelhar-web && python3 -m http.server 8794`).
