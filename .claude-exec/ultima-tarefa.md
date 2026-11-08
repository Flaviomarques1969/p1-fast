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
