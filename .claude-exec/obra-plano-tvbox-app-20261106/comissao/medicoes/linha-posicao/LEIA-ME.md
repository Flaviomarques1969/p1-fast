# Linha de posição na pista — dá para fazer? (06/11 23h04, só leitura)

Ordem do Flávio 06/11 22h49 (palavras na FICHA.md): sob todo mapa, uma linha de borda a borda; bolinha = lado da pista
em que o carro está agora; vermelha freando, azul acelerando; anel = lado da melhor passagem do stint no mesmo ponto.

## O que existe no projeto
- Só a LINHA CENTRAL oficial (495 pontos, `ios/p1fast-ios/Resources/Cockpit/web/cockpit/pista-oficial-brasilia.js`,
  amarração GPS→desenho com escala 0,5908 px/m). Nenhuma borda nem largura da pista: buscas por borda/largura em
  web/command-box/cerebro, ios, assets e docs só acharam a barra de trecho de 12 m (`barra_largura_m`, o tamanho da linha
  desenhada no editor de trechos, não a pista) e o traço de ~22 px do desenho do command box. Controle positivo da busca:
  `svgPath` em SeedBrasilia.swift apareceu (2).
- `_design-reference/mapa-brasilia-editor.html` não tem foto de satélite (0 ocorrências de satélite/tile/esri/google).

## Medido (`medir-linha-posicao.mjs` → `medir-linha-posicao.saida.txt`, gravação 31/10, pontos acima de 30 km/h)
- Erro horizontal que o RaceBox declara (hacc): mediana 0,47 m, p95 0,51 m (as 4 voltas iguais).
- Carro × linha central do desenho oficial: mediana 9,3–9,7 m, p95 ~21 m (V1–V3) → o desenho serve para o mapa,
  NÃO para medir o lado da pista.
- Mesmo ponto da pista, contra a trajetória da V3: V1 0,76 m (p95 2,26), V2 0,50 m (p95 1,67); leque das 3 voltas
  válidas (máx − mín) mediana 1,07 m, p95 2,43 m, máx 3,80 m. Isso SOMA a linha real do piloto e o erro do GPS.
- V4 (entrou no box) × V3: p95 24,06 m, máx 66,56 m → o anel tem de vir só de passagem válida.
- Controles: V3 contra ela mesma = 0,00 m; ponto da V3 empurrado 5 m de lado = 5,00 m.
- NÃO medido: deriva do GPS entre dias diferentes (só há 1 gravação com RaceBox nesta pista nesta pasta).

## Cores (`cores-bolinha.py` → `cores-bolinha.saida.txt`, conta do avaliador `avaliador/contas/cores.py`)
- Azul acelerando #3B82F6 × anel ciano #7DD3FC: 23,0 (deutan); × freio #FF5A4E: 58,4; contraste 5,5:1 no #050505.
- Controle: carro × ciano repete 51,0 (número do 08 §5); ciano × ciano = 0,0.
