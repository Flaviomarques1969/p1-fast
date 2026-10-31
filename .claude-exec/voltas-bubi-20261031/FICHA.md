# Voltas do Bubi 31/10/2026 — análise + gráficos + replay (pedido do Flávio, janela «P1FAST - análise das voltas do Bruno»)

Pedido literal: "Hoje, nós fizemos lá várias voltas, faz uma análise dos dados e me mostra graficamente como foram as
voltas do Bruno e faz o replay também, são três coisas que eu quero que você faça, abra cada um no HTML" → depois
"p1 fast" e "Bubi deu as voltas" (Bubi = o carro). Entrega = 3 HTMLs, cada um aberto no navegador dele.

## FEITO (provado)
- Fonte: nuvem P1 Fast `sessao_dumps` (leitura anon, GET), 3 sessões de hoje copiadas em `fonte/`:
  11h11–11h15 (253 s, 5,3 km), 11h19–11h33 (841 s, 26,4 km), 13h35–13h42 (438 s, 12,8 km). 25 pontos/s, fix 3D 100%,
  km/h ÷ distância = 1,00. G zerado no box só nas da manhã (tarde: zeroOk 2,2% — gravação começou a 131 km/h).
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
  perdeu velocidade aos poucos por ~45 s (73→28 km/h) e parou na pista a ~400 m da linha, fora do box (box = ponto onde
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
