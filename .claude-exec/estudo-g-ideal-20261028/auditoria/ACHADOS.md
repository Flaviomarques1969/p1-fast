# Auditoria G ideal / Vmin × ápice — achados (28/10/2026) — fonte: saida.txt (vmin_vs_apice.py sobre replay 21/06)
Pista: autódromo reformado, reaberto nov/2025, traçado novo 5.384 m (Correio Braziliense). Volta rápida 21/06 = 159,552 s, 5.351 m → cadastro é do traçado NOVO.
Volta 2 (válida), mínima × ápice (positivo = antes):
- 5 de 6 curvas com ápice confiável (passou ≤ 10,4 m dele) têm a mínima antes ou no ápice: Curva 2 (no ápice), Junção (28–42 m antes), Bruxa (29–44), Reta Oposta (32–42), S (no ápice).
- PLACAR = exceção: mínima 28–57 m DEPOIS do ápice (km/h do aparelho) / ~6 m depois (controle pela distância); entra 123, sai 98; retomada 80 m após o ápice só +2,5 km/h (Bruxa +11,7, Reta Oposta +10,8, S +14,4). Suspeita de passar do ponto. Reta depois: ~430 m.
- Curva 01 e Vitória: passou a 15,0 e 22,6 m do ápice cadastrado → conferir o cadastro do ápice antes de usar a métrica nelas; Vitória quase não freia (mín = entrada 115).
- Junção: retomada só +3,6 km/h (controle +8,0) antes da MAIOR reta (~696 m) — prioridade de saída nº 1 pela boa prática.
- Precisão: as duas fontes de km/h divergem até ~30 m na posição da mínima (Curva 01, Placar) → usar a ZONA ±1 km/h e, quando houver, o G do RaceBox (pico do G lateral acha ápice a ≤ 6 m em 10 de 12, memória GPS).
Boas práticas (fontes no chat): resultado = saída/reta seguinte, não G pico; G sustentado > pico; mínima no ápice ou pouco antes; tração dianteira: peso na frente na entrada, acelerador progressivo, evitar "power understeer"; priorizar a curva antes da reta mais longa; em sequência (S → Vitória, 58 m) sacrificar a 1ª.
PRÓXIMO PASSO: montar relatório 1 página (molde ~/.claude/templates/relatorio-arquitetura.html) + anexo com a tabela; revisor independente (Agent general-purpose) confere números contra saida.txt; abrir no Chrome.
