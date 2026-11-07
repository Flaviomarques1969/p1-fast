# Voltas do Bubi 31/10/2026 — análise + gráficos + replay (pedido do Flávio, janela «P1FAST - análise das voltas do Bruno»)

Pedido literal: "Hoje, nós fizemos lá várias voltas, faz uma análise dos dados e me mostra graficamente como foram as
voltas do Bruno e faz o replay também, são três coisas que eu quero que você faça, abra cada um no HTML" → depois
"p1 fast" e "Bubi deu as voltas" (Bubi = o carro). Entrega = 3 HTMLs, cada um aberto no navegador dele.

## FEITO (provado)
- Fonte: nuvem P1 Fast `sessao_dumps` (leitura anon, GET), 3 sessões de hoje copiadas em `fonte/`:
  11h11–11h15 (253 s, 5,3 km), 11h19–11h33 (841 s, 26,4 km), 13h35–13h42 (438 s, 12,8 km). 25 pontos/s, fix 3D 100%,
  km/h ÷ distância = 1,00. G zerado desde o 1º ponto só nas da manhã (as duas da manhã começaram com o carro a 15,3 km/h, não parado) (tarde: zeroOk 2,2% — gravação começou a 131 km/h).
- Voltas pelo cérebro da TV (`/Users/imac/Projetos/p1fast-worktrees/tv-box-aovivo/web/command-box/cerebro/cerebro-gps-tv.js`,
  só leitura — território da janela «P1FAST - replay de volta/stint na TV box», NÃO escrever lá):
  `node code/rodar-cerebro.mjs` → voltas.json; `node code/preparar.mjs` → dados-brutos.json;
  `python3 code/montar_dados.py` → dados-voltas.json (eixo comum = metros da melhor volta, passo 5 m; t, kmh, lat, lng,
  gl, ga, delta por volta; trechos deM/ateM; sessões com série 10 Hz para o replay) + numeros.json (todos os números).
- Números (numeros.json): manhã V1 162,586 · V2 158,672 · **V3 157,341 (11h27:43, melhor)** · V4 177,037 (entrou no
  box: reta final a 28 km/h, 100 m mais curta — fora da comparação) · tarde V1 159,367 (13h37:43).
  Ideal (melhor de cada um dos 15 trechos, sem os 3 últimos da V4) = 154,942 → 2,399 s escondidos na melhor volta.
  Maiores perdas da melhor: Curva do Placar 0,725 (tarde fez melhor) · Reta→Junção 0,364 (V4) · Reta→Placar 0,331 ·
  Curva Reta Oposta 0,316 · Junção 0,230. Tarde × melhor: perdeu 1,134 na Curva 01, 0,835 na Reta→Bruxa, 0,71 na
  Reta→S; ganhou no Placar/Reta Oposta/Junção. Vmax 164,9 (manhã 11h19), 158,2 (tarde). Freada mais forte −0,91 G (V2).
- Sessão 11h11 = volta de instalação (cruzou a linha 1x, a 38 km/h no box). Sessão da tarde: depois da volta 1 o carro
  perdeu velocidade aos poucos por ~45 s (73→28 km/h) e parou na entrada da Curva da Bruxa (metro 2.865 da pista, 2.881 m andados, 125,9 s depois de fechar a volta; 402 m da linha e 281 m do box em LINHA RETA) (box = ponto onde
  terminam 11h11 e começa 11h19). Motivo NÃO está no dado — não inferir.
- Histórico para comparar (memória): 23/05 melhor 157 s (GPS do celular), 21/06 159,597 (fixture da TV).
- Plano do stint de hoje (envelopes_seguranca_stint, 10h56): 5 voltas, agressivo, semi-slick 195/50 R15.

## FALTA (próximo passo)
1. `analise-voltas-bubi-20261031.html` — molde `~/.claude/templates/relatorio-arquitetura.html` (1 página, 4 peças:
   frase, 3 números [2:37,34 · 2,4 s · 0,7 s no Placar], até 6 linhas, até 3 frases de oportunidade; sem plano para equipe).
2. `graficos-voltas-bubi-20261031.html` — fundo escuro, sem emoji: tempos por volta; velocidade × metros (faixas de
   curva, cursor com dica); diferença para a melhor × metros (âmbar perde / verde ganha); mapa SVG lat/lng com ponto do
   cursor; círculo de G (só manhã); tabela trecho × volta. Cores por volta fixas (paleta dataviz escura #3987e5 #d95926
   #199e70 #c98500 #d55181). V4 desligada por padrão.
3. `replay-voltas-bubi-20261031.html` — Leaflet 1.9.4 (cdnjs) + Esri World_Imagery (funciona de file://; sem tile, a
   pista desenha igual), carro + fantasma da melhor volta, play/pausa, 1×–16×, régua, escolha de volta/sessão, HUD
   km/h, cronômetro, Δ ao vivo, trecho atual, G (manhã).
4. Dados entram embutidos em cada HTML (dados-voltas.json, ~950 KB). Revisor independente (Agent general-purpose,
   não fork) confere a análise contra numeros.json ANTES de abrir; abrir as 3 com `~/.claude/abrir-sem-foco.sh`;
   conferir no navegador (render + console). Nada a migrar (só páginas locais, nada no ar).

## RETOMADA 1031-1656
Passe ~/.claude/retomadas/20261031-1656-p1fast.md. Seguir da seção FALTA (itens 1–4); dados e números já prontos.

## ESTADO 31/10 ~17h10 (conversa da RETOMADA 1031-1656)
- FEITAS as 3 páginas na pasta da obra: `analise-voltas-bubi-20261031.html` (molde 1 página), `graficos-voltas-bubi-20261031.html`
  e `replay-voltas-bubi-20261031.html` (geradas por `python3 code/embutir.py` a partir de `code/graficos.tpl.html` e
  `code/replay.tpl.html`; Leaflet 1.9.4 cdnjs com integrity sha384). `code/numeros_extra.py` → `numeros-extra.json`
  (vmax por volta a 25/s: 165,0 na M4, 164,3 na M3, 158,2 na T1; Placar por volta).
- Paleta validada (dataviz, escuro, superfície #07090d): M1 #3987e5 · M2 #d95926 · M3 #199e70 · M4 #c98500 · T1 #d55181 — ALL PASS.
- Teste em Chrome sem janela (scratchpad testar.mjs, playwright da worktree revisao-treino-freio, só leitura): console
  limpo nas 3; ideal calculada na página 154,942 = numeros.json; dica do gráfico, mapa (4 pontos), zoom no Placar e
  HUD do replay (tarde 70%: Placar, +1,80 s, G sem calibração) conferidos; satélite Esri carregou.
- Correções pós-foto já aplicadas e retestadas: barra da volta 4 cortada em 76%; linha de diferença suavizada (mediana 35 m,
  só desenho); no replay carro/fantasma num painel acima dos nomes das curvas e nomes afastados do traçado.
- EM ANDAMENTO: revisor independente (Agent general-purpose) conferindo a análise contra numeros.json/numeros-extra.json.
## FALTA
1. Ler o resultado do revisor; corrigir a análise se ele achar algo.
2. Abrir as 3 com `~/.claude/abrir-sem-foco.sh` (análise, gráficos, replay), conferir que abriram e colocar o link
   file:// de cada no chat antes do Resumo; fecho "nada a migrar" (páginas locais, nada no ar).

## RETOMADA 1031-1709
Passe ~/.claude/retomadas/20261031-1709-p1fast.md × conferido agora: as 3 páginas existem na pasta (ls), território livre.
A conversa NÃO foi limpa (o contexto anterior continua), então o revisor lançado antes ainda pode entregar: espero o
resultado dele em vez de lançar um segundo (não duplicar).

- Revisor independente 31/10 ~17h15: 52 itens batem; corrigidos na análise (cópia antes: code/analise-antes-revisor-20261031.html):
  manhã NÃO começou parada (15,3 km/h), parada da tarde = entrada da Bruxa 2,9 km após a linha (não "~400 m"), tarde × melhor
  com a perda de 0,7 s na reta até o S e totais 3,8/1,8, "estimativa" colada nos 2,4 s e 0,7 s, seção dos 2,4 s refeita sem soma falsa.

## ENTREGUE 31/10 ~17h20 — 3 páginas abertas no Chrome dele (pós-revisor). Obra das voltas ENCERRADA.
Pedido seguinte dele (arquitetura de transmissão/recebimento/armazenamento) segue no passe ~/.claude/retomadas/20261031-1726-p1fast.md.

## 31/10 ~23h10 — volta 2 da tarde (a que parou) entrou nos GRÁFICOS (pedido do Flávio: "sim. pode incluir")
- Dúvida dele: "o motor morreu na T1 antes da Bruxa, por que ela continua?" → T1 é a volta COMPLETA anterior (13h37:43–13h40:22,
  159,367 s); o carro parou na volta SEGUINTE (abriu 13h40:22, parou 13h42:28, 2.882 m), que não fechou e por isso não aparecia.
- Novo: `code/volta_interrompida.mjs` (perfilAtual do mesmo cérebro, só leitura; entra só se terminou PARADO e a ≥1.000 m da linha —
  controles: tarde ENTRA, manhã 11h19 com 33 m até o box FICA FORA) → `interrompidas.json` → `montar_dados.py` (chave `interrompidas`,
  vazio depois da parada) → `embutir.py` (só nos gráficos; replay tira a chave).
- Página: T2 cinza claro TRACEJADO (#c3c2b7, validado contra as 5 cores: CVD e visão normal passam) na velocidade, mapa e dica;
  marca "T2 parou"; fora da diferença acumulada (44,9 s atrás ao parar — nota embaixo), dos tempos de volta, da tabela e da ideal.
- Prova: numeros.json e replay IDÊNTICOS (cmp); voltas antigas em dados-voltas.json iguais; teste em Chrome sem janela: console limpo,
  ideal 154,942, dica no m 2.500 (T2 57 km/h, +20,3 s) e m 4.000 ("já tinha parado"), T2 desligada → eixo volta a 80–160.
- Cópia antes: `code/antes-volta-interrompida-20261031/`.
