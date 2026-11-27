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
- 27/11 00h0x–01h0x FEITO E PROVADO (commits 0f0490f5b junção ft450 · 2b8a48e9f junção painel-bruno · eb80b21de leitura pelo manual ·
  23be36eb3 spec/sonda/SONDA-FT470.cmd · 4531e6b01 4 ícones --central=ft470):
  · LeituraCambio ~100/s (CambioIntervalMs 10) só p/ a conta da redução; cockpit segue ~10 Hz; MainWindow.SinalReducao.OnLiveCambio.
  · Teto físico rpm 8000 → 12000 (C#, web/cockpit/t3000-usb-parser.js, cópia iOS idêntica, smoke): no 2.2 a redução errada passa de
    8000 (gravação 31/10 até 8.650 calculados) e a leitura era DESCARTADA.
  · LivePublisher manda os 6 campos da FuelTech (chaves/ordem = cloud-bridge.js stripSample).
  · --central=ft470/--ft470/fueltech; sonda p1fast-motor-probe --central=ft470 (avisa marcha ausente, câmbio/s); SONDA-FT470.cmd.
  · docs/hardware/FT470_FTCAN_SPEC.md + refs (Guia CAN v1.2 PT, chicote FT450→FT470); CONTRATO_DADOS atualizado.
  · Achado de segurança no manual: Alertas > Erro nas portas CAN pode DESLIGAR O MOTOR se a Porta A for vigiada e o adaptador soltar.
  · Achado: TESTE-AO-VIVO.cmd não passava --central (procuraria a T4000) → corrigido + catraca FT470_08.
  · Achado: «à» no P1FAST-AO-VIVO.cmd (veio da ft450) reprovava teste-ao-vivo → tirado.
  PROVAS: Domain.Tests 914/914 · Ft470ManualTests 15 (01..08) · sabotagens 4/4 reprovaram + controle FT470_08 reprovou com o ícone antigo ·
  tela WinUI compila no Mac 0/0 (molde 5ae1f7494 em scratchpad e0a5f602…/compilar-ui-mac; sabotada = CS0103) · MotorProbe 0 aviso ·
  JS um a um (node_modules ligado por atalho): 121 testes, 7 falhas = as MESMAS da linha da TV antes (nenhuma nova).
- P1 FAST NÃO TEM PRODUÇÃO (memória feedback_p1fast_publica_sem_frase_2026-11-07, painel p1fast-producao-direta-1403 = A): subir ao
  notebook = enviar a branch ao GitHub + botão na página-ponte; sem frase, sem bloco MIGRAR.
- PREPARADO, NÃO SUBIU: .claude-exec/ponte-ft470/ft470.cmd (cópia do painel-bruno.cmd; BR = esta branch; devolve ao git os 2 ícones
  do um clique SÓ se o sha256 bater — bfeda348…/97c748a5… — e recoloca se a troca falhar). NÃO VERIFICADO no Windows (sem cmd.exe no Mac).
- FALTA (próximo passo): cartão na página-ponte (index.html, backup antes) + copiar ft470.cmd para pagina/ + git push da branch
  (origin; remoto hoje: painel-bruno d77114eef, tv-box-aovivo-e2 e096cc868) + conferir a página servida; pendência com gatilho
  para segunda 07/12 (roteiro FT470_FTCAN_SPEC seção 6); 2º adaptador CAN se TPMS e FT470 forem juntos (decisão dele).

## RETOMADA 1127-0014 (27/11, conversa nova depois do /clear)
- Passe diz: HEAD 283bd25bd, árvore limpa, falta ponte + push + pendência 07/12. Conferido agora: HEAD 283bd25bd ✓, git status limpo ✓,
  território ft470-fueltech-1126 desta janela (ttys003) ✓. Segue do PRÓXIMO PASSO 1 (página-ponte).
- 27/11 (retomada 1127-0014) ACHADO + CONSERTO no atualizador da ponte (72c6a091f): o notebook (C:\Users\flavi\P1fast, d77114ee) tem 4
  arquivos trocados em 08/11 por cima do git (2 ícones do um clique, servidor-video-local.ps1 v6, web/teste-aparelhos/index.html da
  Apple TV — relatos recebidos/20261108-120620 e 0218..0236); o ft470.cmd só tratava os 2 ícones → git recusaria. E o certutil com
  skip=1 pulava a própria linha do código (H nunca preenchido). Agora: lista de 4 (caminho|sha256), sem skip, git com «/».
  ENSAIO (clone --shared em scratchpad 2e6b7902…/sim-notebook, lista lida do .cmd): controle sem devolver = git recusa os 4;
  notebook como está = troca para 283bd25bd, 0 arquivo sujo, --central=ft470 nos 2 ícones, v6 e página Apple TV iguais;
  servidor mexido à mão = recusa, mexida preservada, os outros 3 voltam. NÃO VERIFICADO no Windows: o certutil/for do cmd.exe
  (falha = git recusa + arquivos voltam + relatório ao iMac; nada se perde).
- Conferido no código: sem adaptador, --central=ft470 espera o USB-CAN e o GPS (RaceBox BLE, sem COM) segue → nenhum prejuízo
  nos ícones antes de 07/12 (hoje sem --central = T4000, que não existe mais no carro). Porta = COM de MAIOR número sem --port.
- Spec seção 6 ganhou o passo 0 (adaptador vira COM? firmware slcan; --port com mais de uma COM).
- Página-ponte: backup index.html.bak-antes-ft470-20261127, cartão NOVO 27/11 no topo, pagina/ft470.cmd = .claude-exec/ponte-ft470/ft470.cmd.
- Domain.Tests 914/914 de novo (DOTNET_ROLL_FORWARD=Major; o Mac só tem o .NET 10).
- 27/11 00h2x SUBIU À PONTE: git push da branch (remoto = 9f670cfe4 = local; main intocada). Servidor da ponte estava DESLIGADO
  (nada na 8080) → religado com nohup (python3 servidor.py, padrão de 05/11). Página servida: 200, botão novo 1×, ft470.cmd servido
  = arquivo da ponte (sha256 igual), controle inexistente 404, cartões antigos intactos.
- Pendência p1fast-ft470-teste-carro-07dez criada (07/12 07:30) e testada (gatilho: ainda não) — BARRADA pela pausa do vigia
  (PAUSADO-PELO-FLAVIO.txt); só dispara se ele liberar o slug. Perguntado a ele no fecho.
- FALTA: o notebook clicar no botão (relato «COCKPIT FT470» em recebidos/); firmware do adaptador (passo 0); teste 07/12.
