# OBRA — FT470: leitor da FuelTech no notebook pelo manual (testes com dado real na segunda 07/12/2026)

Pedido dele (26/11/2026 ~23h45, janela «FUELTECH - FT470 no notebook pelo manual»):
«na segunda-feira, sem ser a próxima, na outra [= 07/12], nós já devemos começar a fazer os testes com a FuelTech, então pode ir
no manual, vai desenvolvendo, depois você só valida [...] agora você baixa os manuais da FuelTech 470, e já faz os ajustes, depois
a gente testa com o dado real.»

Território: ft470-fueltech-1126 · worktree ~/Projetos/p1fast-worktrees/ft470-fueltech · branch claude/ft470-fueltech-20261126
Base: claude/tv-box-aovivo-e2-20261027 @ 398dc6a62 (câmbio + moldura) + merge claude/ft450-fueltech-ftcan (leitor FTCAN 2.0 de 09/10)
+ merge claude/painel-bruno-20261106 (a linha que o notebook roda; 2 commits).

## Manuais baixados (26/11 23h5x, site oficial, scratchpad e0a5f602…/ft470-manuais/pdf)
- CAN_Technical_Guide_PT/EN_v1.2 (13/10/2026, VCU fw 00.03.00.01) — o documento que decide
- FTCAN20_Protocolo_PT_R045 / Protocol_EN_R045 (PT idêntico ao refs/ do repo, sha fcc98568…)
- MANUAL_FT470_BR-EN-ES (guia rápido, pinagem) · Guia_Rapido-chicote_adaptador_FT450-FT470 · USB-CAN

## Achados do manual (fonte → consequência)
1. Guia CAN cap. 6: porta em FTCAN 2.0 = SEMPRE 1 Mbit/s, ID 29 bits, SEM CAN FD (FD só em Modo RAW) → adaptador clássico serve.
2. Guia cap. 7: FT470 tem Porta A e B; «Porta CAN vem DESLIGADA»; terminador 120 Ω por software VEM LIGADO; mudanças só valem
   depois de Gravar na VCU + desligar/ligar.
3. Guia cap. 7 «Dados em tempo real FTCAN 2.0»: críticos (rotação, avanço, 2-step) até 1000/s; alta (velocidades, pressões, sondas,
   MARCHA) até 100/s; média (temperaturas) até 10/s; unidades a cada 2 s; SÓ canais com fonte ativa.
4. Guia cap. 9 «Broadcasts legados»: 9 quadros 0x600..0x608 (mesmo conteúdo dos simplificados); ID pela identidade FT500/FT600
   (padrão)/FT700 → 0x14080600.. como FT600; +0x4000 por unidade; Intervalo de envio da porta 0,005–60 s, PADRÃO 0,5 s (2/s!).
5. Guia cap. 7 «erros»: sem confirmação (ninguém dá ACK) o quadro é abandonado e depois de 3 falhas a porta pausa 1,5 s →
   o adaptador do notebook tem de abrir em modo NORMAL (slcan «O»), nunca só-escuta.
6. Manual FT470: CAN A + = pino 7 (branco/vermelho), − = pino 29 (amarelo/azul); CAN B 8/30. Chicote adaptador FT450→FT470:
   FT450.16 → FT470.7 (CAN A HI), FT450.15 → FT470.29 (CAN A LOW) — mesmos fios. Sonda Nano passa a ligar direto na sonda
   integrada (pinos 27/5/26/6/11/28) → provavelmente nenhum outro aparelho na CAN além do notebook.
7. Manual (guia rápido) diz CAN A = CAN 2.0 e CAN B = CAN FD; o Guia CAN v1.2 diz FD só na Porta A — divergem; para FTCAN 2.0
   (clássico) as duas servem. Usar a Porta A (a do chicote).

## Andamento
