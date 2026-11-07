# Análise "o que o P1 Fast pode fazer com o GPS" — achados de 27/10/2026 (janela P1FAST - o que fazer com o GPS)

Pedido do Flávio (27/10): "desenvolva para o P1 Fast nessa fase inicial, considerar frenagem, aceleração, todos; análise de
tudo que a gente pode utilizar a partir do GPS para análise de desempenho, no celular, no computador (cockpit) e na TV 32"
do box de engenharia". Entrega combinada: análise de UMA página (+ anexo) e painel clicável `tipo: ordenar` para ele
escolher a ordem do que eu desenvolvo. Revisor independente antes de abrir os dois.

## Medido na volta real 27/10 00:24 (gravação ~/Projetos/p1fast-ponte-notebook/gravacoes/20261027-004524-...jsonl)
Scripts nesta pasta; saídas *.txt ao lado (origem de cada número).
- RaceBox: 25 leituras/s; 1,1 m entre leituras a 100 km/h; precisão mediana 0,28 m, p95 0,35 m (capacidade.txt)
- Ruído do G bruto rodando: ~0,015 G; parado gx 0,015 (capacidade.txt)
- Zero do suporte: parado gx −0,048 / lateral −0,035; descontando, desvio GPS×RaceBox cai de 0,049 para 0,001 G (capacidade2.txt)
- Fases acima de 20 km/h com zero: 31% acelerando, 33% freando, 36% embalo (capacidade2.txt). Sem zero dava 53% freando.
- 11 freadas e 8 curvas detectadas pelo G (capacidade.txt); 19 pancadas verticais >0,15 G
- Troca de marcha pelo G: só 2 prováveis na rua (capacidade2.txt) — NÃO PROVADO, provar na pista
- Detector de freada ATUAL do cockpit (velocidade por distância/tempo, ponto a cada >=3 m, média de 5, limiar 0,5 G):
  * com carimbo de chegada (como grava hoje): valores −1,84 a +3,86 G (real −0,28 a +0,31), 11 freadas falsas em 5 min (atraso.txt)
  * com carimbo ideal do GPS (conserto da etapa4, simulado): 0 falsas, mas atrasado: limiar 0,15 → 4 de 8, atraso mediano 2,54 s/49,8 m (atraso-itow.txt)
  * volta de rua com freadas leves; na pista o atraso deve ser menor (estimativa) — medir sábado 31/10

## Código (levantamento do notebook C# e iPhone, conferido por mim nos 2 pontos principais)
- Notebook (branch atual claude/fase2-ia-temperatura): RaceBoxBleReader decodifica só fix/numSV/hacc/kmh/lat/lon/heading; G NÃO.
  GpsFiltroAoVivo.AceitarValido recalcula kmh = dist/dt (velocidade do RaceBox descartada); TrechoDetector.cs:30 FreadaLimiarG 0.5 (CONFERIDO).
  Freada/ápice/Vmin/delta/luz de freio/coach = só posição+velocidade. Volta ao vivo NÃO existe (só SessaoReplay, linha fixa).
- Branch claude/gps-pacote-bruto-etapa4-20261027: RaceBoxUbxParser decodifica G @68/70/72 e iTOW; carimbo espaçado pelo iTOW;
  gx/gy/gz no .jsonl e no evento gps, "ainda não alimenta a tela" (MainWindow.Live.cs:558, CONFERIDO); volta ao vivo RegistrarCruzamentoLive.
- iPhone: GPS próprio (CoreLocation) + IMU própria; NÃO fala com RaceBox; publica evento gps no MESMO canal cockpit-bubi-live
  (até 5 Hz, chave speedKmh × kmh do notebook) — risco de misturar na TV do box.
- Nuvem: notebook só grava sessao_dumps (jsonl cru); voltas reais gravadas pelo painel web (voltas-persister.js).
- Levantamento web/box/docs CHEGOU: INVENTARIO-WEB-BOX.md (nesta pasta).

## Lista de funções candidatas (rascunho para a página e o painel)
Base: zerar sensor no box; cérebro usar G+km/h do RaceBox; carimbo pelo GPS (etapa4); uma fonte só no canal ao vivo; volta ao vivo.
Cockpit: ponto de freada exato pelo acelerômetro; ápice/Vmin pelo pico de G lateral; trail braking (G combinado); tempo de embalo; troca de marcha pelo G (provar).
TV do box: mapa ao vivo + vel + G; círculo de G ao vivo/por volta; tempos de volta/setores; pancadas/zebras (suspensão); consistência entre voltas.
Celular: página da volta (painel_volta.py) no app; comparação de 2 voltas; relatório do stint/coach; rotação → sub/sobresterço (depende da volta 2).
