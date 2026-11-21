---
name: reference_p1fast_tv_visao_equipamentos_3d
description: P1 Fast TV do box — visão «Equipamentos» (tecla 6): Celta 3D com status dos 14 equipamentos; arquivos, catraca, exportador do app Apple TV e armadilhas do robô de prova (21/11/2026)
metadata:
  type: reference
---
- Pedido dele 21/11: aba com status dos 14 equipamentos + 3D premium do Celta; vale no navegador E no app da Apple TV (regra 11/11).
- Worktree `~/Projetos/p1fast-worktrees/tv-box-aovivo`. Status = `web/command-box/cerebro/cerebro-tv-equipamentos.js` (casa única;
  `tPonto` = hora do último ponto, só GPS/força G transmitindo). Carro = `web/command-box/celta-3d.js` (PINTURA = regras únicas da
  pintura; `texturasDaPintura(doc)`). Tela = `web/command-box/equipamentos-3d.js` (exporta VISTAS, CAMADAS, CORES, NOME_ESTADO, DESENHO).
  Three.js r128 em `vendor/three`. Ligação no `_design-reference/mockup-command-box-vista-piloto.html` (`?tv=1&visao=equipamentos`).
- Catraca `tests/node-smoke-tv-equipamentos.mjs` (55/55 em 21/11; `npm run smoke:tv-equipamentos`; dentro do `smoke`). Envs de mutação:
  `CELTA=<cópia>` e `EQUIPAMENTOS=<cópia>`.
- Armadilha corrigida 21/11: a lataria tinha faces para DENTRO (só se via o carro por dentro) — a catraca mede ≥95% para fora.
- App Apple TV: `ios/p1fast-tv/tools/exportar-celta.mjs` (gera `Resources/celta/celta-3d.json/.bin`; `--conferir`) e
  `tools/gravar-texturas-celta.mjs` (PNGs tirados do navegador). Porta `P1TV.equipamentos(agoraMs, videoJson)` no `entrada-cerebro.js`.
  Tela do app: `ios/p1fast-tv/Sources/TelaEquipamentos.swift` (SceneKit; `DiretorEquipamentos` único, cores tomadas como LINEARES
  para bater com o Three r128 da web; lê `Resources/celta` como pasta — project.yml `type: folder`). Em 21/11 18h ESCRITA, compilação
  em curso (passe RETOMAR 1121-1801). Catraca seção 6 (app): 70/70.
  Compilar em cópia limpa: índice temporário (GIT_INDEX_FILE) + `git archive` de ios/p1fast-tv, web/command-box/layout-ponto-ideal.json
  e _design-reference/bubi.jpg; derivedData `$TMPDIR/p1fast-tv-dd` (sem cache antigo em 21/11: baixa Supabase/LiveKit do zero).
- Robô de prova (`chrome-dev.sh`, Chrome sem janela e sem placa de vídeo): DUAS abas 3D abertas ao mesmo tempo travam o robô inteiro
  (fechar a sobra por `curl 127.0.0.1:9340/json/close/<id>`); cada comando do robô leva ~9 s (muitas abas de outras janelas) — dar
  limite de 40 s, não 10 s.
Ver [[mapa-p1fast]], [[reference_p1fast_tv_app_tela_inicial]].
