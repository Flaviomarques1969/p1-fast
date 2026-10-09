# CONTINUAR AQUI — Espelhar cockpit web ao .exe (bolinha do ápice / Vmin / barra-box) — 2026-07-12

> Gatilho de retomada: "continua espelhar web" / "voltei" no P1 Fast. Trabalho EM ANDAMENTO, ambiente ISOLADO, nada oficial.

## ⛔ REVERTIDO 2026-07-13 — Flávio: "não mexa no notebook; ele estava pronto"
- Flávio decidiu (painel `p1fast-notebook-nao-mexer-1013`, opção A): **o cockpit do notebook (`web/cockpit/cockpit-volta-real.html`) NÃO deve ser mexido** — estava pronto.
- **DESFEITO:** as mudanças da rodada de 12/07 no notebook (coluna VMIN no rodapé + reposicionar a bolinha do ápice + tirar a "Mínima" do topo). `git checkout 5c667ecb5 -- web/cockpit/cockpit-volta-real.html` → notebook byte a byte IGUAL ao original (prova: `git diff 5c667ecb5` vazio + render no navegador com "MÍNIMA" no topo, 4 colunas, bolinha como antes). README do app também revertido.
- **REGRA DURA (nova):** `cockpit-volta-real.html` é a tela do PILOTO (aprovada/"pronta"). NÃO editar sem "ok" explícito DELA. "espelhar pro app" ≠ mexer no notebook.
- **Espelhar-web = EM ESPERA / alvo a redefinir:** o alvo do espelhar (trazer VMIN por curva + barra de voltas com box do .exe) NÃO é o notebook. Antes de retomar, CONFIRMAR com o Flávio ONDE vai (provável: o app do iPhone `ios/.../Cockpit/cockpit-app.html`, cópia à parte — e SEM a bolinha do ápice, que fica só no notebook). Não presumir.
- A seção abaixo (✅ 12/07) fica só como HISTÓRICO do que foi feito e depois desfeito.

## ✅ ATUALIZAÇÃO 2026-07-12 (sessão "continua espelhar web") — passos 1 e 2 [FEITOS E DEPOIS REVERTIDOS em 13/07 — ver bloco acima]
- **Rodapé do cockpit do notebook (`web/cockpit/cockpit-volta-real.html`) agora tem 5 colunas como o .exe:** ENTRADA · FREIO · **VMIN** · **ÁPICE (bolinha)** · SAÍDA.
  - Bolinha do ápice REPOSICIONADA pro rodapé (col ÁPICE), sem colidir com o mapa central (era o "caiu no centro"); ordem do DOM corrigida (rótulo embaixo, bolinha em cima como as outras).
  - Coluna **VMIN** nova por curva (km/h), ligada ao vmin já calculado (`apexVmin`); saiu do slot "Mínima" do topo (escondido).
  - Só o `<style>` local + HTML não-travado. `cockpit.css`/`index.html`/`cockpit.js` (travados byte-a-byte) INTOCADOS. Provado: render no navegador (?pose) + smokes verdes (cockpit-web 16/0, arquitetura-dado 33/0, renderer/state/live-bridge/replay/apex/vmin/trail). git = só 2 arquivos não-travados.
- **DECISÃO Flávio 12/07: a BOLINHA DO ÁPICE fica SÓ no cockpit do notebook — NÃO vai pro app do iPhone.** O app (`ios/.../Cockpit/cockpit-app.html`, cópia à parte) já está sem ela (ápice = texto). Regra travada no README da pasta do app (passo 5) e no registro-correções. Não sincronizar a bolinha do ápice pro app.
- **PENDENTE (passo 3): barra de voltas com box** — CONTINUA travada aguardando a resposta do painel `p1fast-reta-do-box-1257` (ainda em `pendentes/`, sem resposta). Só fazer a barra depois da decisão A/B da reta-do-box.
- **PENDENTE (passo 5): oficializar** — só com o "ok" do Flávio (antes/depois). Nada foi incorporado à versão oficial.
- Painel `p1fast-app-tira-bolinha-2219` foi ABERTO e depois SUPERADO (Flávio esclareceu por texto: era a bolinha do ápice, decisão = só no notebook). Arquivado em `.claude-perguntas/superadas/`.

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
