# Última tarefa — checklist do stint editável na Garagem — 2026-07-11

## TASK_INIT — 2026-07-11
- Pedido original (Flávio): "em garagem os itens da realção de pré stint e poós stint devem ser editáveis e configuração, ser possível incluir e excluir itens ou reorganiza-los"
- Objetivo (1 frase): na Garagem do app iOS, a relação de itens do Pré-stint e do Pós-stint vira configurável — incluir, excluir, editar e reordenar — gravada no banco local e valendo nas telas que usam o checklist (execução do stint, pendências, visão do chefe).
- Critérios objetivos de conclusão:
  1. Garagem → Checklist permite incluir item novo, editar, excluir e mudar a ordem.
  2. Alterações persistem no banco local (sobrevivem a fechar o app).
  3. Telas de execução do checklist do stint leem a lista editada (não mais a fixa).
  4. Testes automáticos do núcleo (P1FastSmoke) passando, incluindo teste novo do catálogo editável.
- Leitura obrigatória confirmada: ~/.claude/CLAUDE.md ✅ · ~/.claude-decisoes/padroes.md ✅ · FLAVIO_EXECUTION_PROTOCOL.md ✅ · FLAVIO_DONE_CHECKLIST.md ✅ · FLAVIO_ENVIRONMENT_RULES.md ✅ · FLAVIO_COMMUNICATION_RULES.md ✅
- Plano (≤5 passos):
  1. Migration v39 `stint_catalogo_item` + módulo novo no núcleo (semeia a lista aprovada 23-24/06, CRUD + reordenação + "catálogo atual").
  2. Distribuição do checklist passa a usar o catálogo atual (fallback = lista padrão).
  3. Tela Garagem → Checklist ganha incluir/editar/excluir/reordenar (padrão escuro, sem emoji, âmbar pra exclusão).
  4. Carregar catálogo do banco na subida do app (ReadyRoot).
  5. Teste automático novo no P1FastSmoke + empacotamento + validação no simulador.
- Arquivos/áreas: ios/p1fast-core/…/Persistence/{Migrations,ChecklistStint}.swift + novo CatalogoStint.swift; ios/p1fast-ios/Sources/Views/{GaragemView,ContentView}.swift; P1FastSmoke/main.swift.
- Ambiente alvo: desenvolvimento (app iOS local; nada de nuvem/produção).
- Produção protegida: sim.
- Autorização para produção: não (não necessária).
- Evidência da autorização: não recebida (não aplicável).
- Riscos: testes com contagens fixas (17 pré/8 pós) — lista padrão fica intacta como semente; excluir = desativar (reversível), marcações históricas (`stint_check`) preservadas.
- Base de trabalho: linha `claude/fase2-ia-temperatura` (ponta oficial atual do dia, commit 51f313bdf). Tarefa anterior (bug barra de voltas, já TASK_DONE) preservada em backup no scratchpad.
- Status inicial: iniciado.

## 08/11 02:04 · pista PREMIUM no app da Apple TV (painel p1fast-pista-acabamento-0145: premium, sem Ápice, Pista 3D sai)
Escrito em TelaVisoes/TelaGeral/TelaInicio, TelaPista removida; NÃO compilado ainda. Passe ~/.claude/retomadas/20261108-0204-p1fast.md.

## 08/11 19:15 · pista proporcional e chão na velocidade do GPS (Apple TV)
TelaGeral.swift (régua em metros + EsteiraDoPiso.paradoKmh 3) + catraca tests/node-smoke-tv-piso-real.mjs 36/36; falta compilar no simulador 8867B2A6 (cópia limpa + xcodegen), foto, commit, Apple TV. Passe ~/.claude/retomadas/20261108-1913-p1fast.md.

## RETOMADA 1108-1913 (08/11 ~19h20)
Passe × conferido: régua em metros e catraca já estavam no auto-save 3e3216180 (19:09); faltavam no git só o paradoKmh e o ajuste da catraca (conferido no git diff). Simulador 8867B2A6 ligado desde 07/11 18:20, sem outra janela usando na última hora (só listagens). Emissor do canal de teste vivo (desde 07/11 13:36).
Feito: simulador BUILD SUCCEEDED (cópia limpa), catracas seguidor-suave 21/0, velocidades 62/62, piso-real 36/0; catraca no smoke:tv-app; foto no simulador a 121 km/h com o chão andando (2 fotos com 0,4 s, zebras em posições diferentes); commit e266a007e (só TelaGeral, catraca, package.json); imac-54 avisada.
Apple TV «Apple Cinema (4)»: instalada e aberta 19:37 a partir de cópia limpa do e266a007e (BUILD SUCCEEDED; prova do cérebro 84/84). Obra encerrada; nada a migrar (Apple TV = desenvolvimento).

## 11/11 ~23h · TROCA DE QUADROS Ponto ideal × Frenagem + busca por data (janela «P1FAST - Ponto ideal × Frenagem: trocar quadros»)
Pedido: Ponto ideal fica com Onde freou×Quanto custou e Curva rápida×Saída forte, recebe da Frenagem Ponto×saída e Ponto×tempo no
trecho, e ganha no alto busca por DATA (todas as voltas daquela data) e botão TODAS (todo o histórico); topo mantém curvas e
5 melhores/5 últimas. Frenagem recebe do Ponto ideal o Formato da freada completo (com o PLAY), a Rolagem com as voltas embaixo
(troca de pedal/atenção/perda/última volta) e as Passagens; tela reorganizada. Topo das curvas da Frenagem fica como está.
Decisões minhas (DEV): «Onde o tempo vaza» não foi citado → FICA no Ponto ideal (preservar). «Tempo do trecho por fase» da
Frenagem é o mesmo quadro que a Rolagem juntou em 8a9cf013a → a Rolagem toma o lugar dele (sem duplicar). O botão «todas as
voltas» (mapa de calor) sai junto com os gráficos de ponto; no Ponto ideal o papel dele é do TODAS (conta inteira, não fundo).
FEITA do formato na Frenagem = a «volta analisada». Base: 8a9cf013a. Território p1fast-trocar-quadros.
### Estado 11/11 ~23h50 (NÃO commitado; base 8a9cf013a; backup do mockup antes: scratchpad 96fc658a…/mockup-antes.html)
FEITO: (1) conta — cerebro-tv-visoes.js ganhou paginaDaSessao + pontoIdealDasPaginas (pontoIdealDoDia usa); peça NOVA
cerebro/ponto-escolhido.js (data/TODAS) + catraca NOVA tests/node-smoke-tv-ponto-escolhido.mjs 27/27 APROVADO (2 controles).
(2) web — curva-inteira-tela.js ganhou htmlPontoIdealGrade, htmlFrenagemPecas, voltasNaTela, feitaDaCurva (htmlCurvaInteira
intacta); mockup: imports, clique [data-pi-escolha], linhaDatas/lerEscolhido/escolherPonto, htmlPontoIdeal sem PLAY + datas +
grade nova (frPontos com semOutras/naTela), htmlFrenagem com PLAY no topo e grade frx-grade3 (formato | gráfico+rolagem |
cartão+passagens), CSS frx-grade3/pix-datas, frenagem também tvv-largo. Fotos sem erro de console: scratchpad n-ponto.png,
n-fren.png — AINDA NÃO OLHADAS.
FALTA: olhar as fotos e acertar a grade; testar clique de data/Todas (foto2.cjs aceita seletor); catracas curva-inteira,
frenagem-trecho, rolagem-juntada, ponto-ideal, smoke:tv-app, arquitetura (ajustar as que medem o arranjo antigo, sem afrouxar);
APP da Apple TV inteiro (entrada-cerebro.js: frenagem enxuta na resposta do ponto + portas da escolha; Cerebro/ArquivoReplay/
ModeloTV; TelaPontoIdeal sem play + datas + 2×2 com Dispersao; TelaFrenagem com CaixaFreada/PainelRolagem/FaixaPassagens + play);
compilar simulador, foto, commit, instalar Apple TV.
## RETOMADA 1111-2324 (11/11 ~23h3x)
Passe × conferido: git status bate (mockup, curva-inteira-tela.js modificados; ponto-escolhido.js e catraca novos, não rastreados); HEAD é auto-save c5f18027d (23:17), diff vs base 8a9cf013a só auto-save. Território p1fast-trocar-quadros segue desta janela. Sigo do item 1 (olhar fotos).
