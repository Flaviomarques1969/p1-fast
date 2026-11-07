# Obra: P1 Fast — "onde perdeu tempo" (item 1 do plano de 31/10, 2ª etapa)

Pedido (31/10 ~23h15): "sim pode fazer o trabalho sobre perda de tempo" + "fazer". Plano: painel p1fast-ideias-positivas-1840, item 1
("o app do celular avisa: tempo de cada volta, volta ideal e onde perdeu"). 1ª etapa (nuvem calcula as voltas) NO AR 31/10 23:02.
Janela «P1FAST - volta calculada sozinha na nuvem». Aberta 31/10/2026 23:16. Território p1fast-onde-perdeu.

## Fatos conferidos (31/10 23h1x, ar só leitura + código)
- Ar: relógio 'volta-sozinha' ativo, 7 rodadas 0 falha (23:09); sessão 462866a8 = 5 voltas, cada uma com tempos_por_parcial
  {fonte, versao volta-sozinha/1, gravacao, n, setoresS[3], trechosS[15]}; volta_sozinha.resumo_dia da tarde: idealS 154,942,
  ganhoIdealS 2,399, perdasDaMelhor (3). resumo_dia NÃO desce ao celular (tabela fora do pull).
- voltas tem trg_voltas_upd (0001:285) → update muda updated_at → pull v12 manda de novo.
- App: stint = linha de sessoes; PosStintView(stintId) lista voltas (ContentView:700 ao finalizar; EventoDetalheView:131 ao tocar).
  voltas.tempos_por_parcial = TEXT no banco local (Models.swift:1004).

## Desenho (decisão técnica minha)
1. Nuvem (worktree volta-sozinha, branch claude/onde-perdeu-nuvem-20261031 sobre fd3a6edac): cerebro volta-sozinha.js ganha
   ondePerdeuDaSessao(pacotes) = resumoDoDia dos pacotes da SESSÃO do app + perdas de CADA volta × melhor trecho (3 maiores);
   linhasDeVoltas grava em tempos_por_parcial: ondePerdeu {perdaS, perdas[3]{i,nome,difS}} + sessaoResumo {idealS, melhorS,
   ganhoIdealS, melhorN, versao}. Ao processar uma gravação, as voltas das OUTRAS gravações da mesma sessão são reescritas
   (ideal muda) → migration 0056 (volta_sozinha_gravar aceita 'reescrever' só de linhas fonte=volta-sozinha da mesma sessão).
2. App (worktree onde-perdeu-app, branch claude/onde-perdeu-app-20261031 sobre f40747605 = linha oficial com o app sem senha):
   PosStintView soma cartão "Volta ideal" + "Onde perdeu" (melhor volta) e, em cada volta, o trecho onde mais perdeu. Só exibe.
3. Ar depois (PACOTE, frase dele): 0056 + função v2 + reprocessar as 3 gravações de 31/10 (forcar). App = instalar nos celulares.

## Estado
31/10/2026 23:16 aberta; worktree do app criada; branch da nuvem criada. Nada no ar.

## ESTADO 31/10 23h17 — nenhum código escrito ainda (branches limpas)
- Prova atual da nuvem: node tests/node-smoke-volta-sozinha.mjs = 81/81 APROVADO (worktree volta-sozinha, antes de mexer).
  numeros.json (fixture web/command-box/fixtures/volta-sozinha-2026-10-31) tem perdasDaMelhor/melhorTrecho = régua da fonte.
- Bundle da função: tools/gerar-bundle-volta-sozinha.mjs → supabase/functions/volta-sozinha/cerebro.bundle.mjs.
- Prova local completa: bash tools/prova-local-volta-sozinha.sh (colima; 17/17 em fd3a6edac).

## PRÓXIMO PASSO (nesta ordem)
1. volta-sozinha.js (casa única): ondePerdeuDaSessao(pacotes) = resumoDoDia(pacotes) + por volta VÁLIDA (sem motivoInvalida,
   trechos completos): perdaS = tempoS − idealS; perdas = 3 maiores (trecho − melhorTrecho) > 0 {i,nome,difS}; sessaoResumo
   {versao, idealS, melhorS, ganhoIdealS, melhor{gravacao,n}, nVoltas, nValem}. linhasDeVoltas ganha calc opcional →
   tempos_por_parcial += ondePerdeu (null nas inválidas) + sessaoResumo. Função nova reescreverDaSessao({calc, existentes,
   gravacao, sessao}) → [{id, tempos_por_parcial}] das voltas fonte=volta-sozinha da MESMA sessão de OUTRAS gravações.
   Exportar no default. VERSAO → 'volta-sozinha/2'.
2. orquestra.mjs: pacotes da sessão = r.pacote + ctx.pacotesDoDia cujas gravações têm voltas fonte=volta-sozinha em ctx.voltas
   com sessao_id = sessao.id; resultado.reescrever = reescreverDaSessao(...).
3. Migration 0056 (conferir número livre em todas as worktrees): create or replace volta_sozinha_gravar = cópia da 0055 + bloco
   que aplica p_resultado->'reescrever' SÓ onde id bate, sessao_id = v_sessao, fonte='volta-sozinha', gravacao ≠ p_gravacao e
   fonte/gravacao/n do novo = do antigo; retorna 'reescritas'.
4. Catraca node-smoke-volta-sozinha.mjs: + perdas da melhor por volta = dia.perdasDaMelhor (régua numeros.json); + controle
   (volta inválida sem ondePerdeu); + reescrever só mexe em outra gravação da mesma sessão (controle: outra sessão fica fora).
   Regerar bundle; prova local completa (+ caso reescrita); commit.
5. App (worktree onde-perdeu-app): PosStintView soma cartão "Volta ideal / Onde perdeu" lendo sessaoResumo/ondePerdeu do
   temposPorParcial (só exibe; decodificador em P1FastCore com teste); compilar; prova; commit.
6. PACOTE-onde-perdeu.md (0056 + função v2 + reprocessar 3 gravações de 31/10 com forcar + app nos celulares) + frase.

## PONTO DE PARADA 1031-2317 (31/10 23h17)
Passe ~/.claude/retomadas/20261031-2317-p1fast.md. Nenhum código escrito; seguir do PRÓXIMO PASSO 1 acima (cérebro volta-sozinha.js). Nada no ar.

## RETOMADA 1031-2317 (31/10 23h20)
Passe diz × conferido agora: território p1fast-onde-perdeu desta janela (ttys011) — confere; branches limpas (nuvem fd3a6edac,
app f40747605) — confere; 0056 livre em todas as worktrees e no histórico — confere. Backup dos 5 arquivos que vou mexer:
volta-sozinha/.claude-exec/backup-onde-perdeu/. Desenho ajustado: a sessão de cada gravação vem de volta_sozinha.sessao_app_id
(contexto da 0056 ganha 'sessaoDasGravacoes', sem mudar o formato de pacotesDoDia — a função v1 segue funcionando com a 0056).

## ESTADO 31/10 23h26 — nuvem ESCRITA, catraca 110/110; prova local rodando; app não começado
Feito (worktree volta-sozinha, branch claude/onde-perdeu-nuvem-20261031, SEM commit ainda):
- web/command-box/cerebro/volta-sozinha.js: VERSAO volta-sozinha/2; ondePerdeuDaSessao, reescreverDaSessao (compara sem
  depender da ordem das chaves do jsonb), PERDAS_POR_VOLTA=3; linhasDeVoltas aceita calc.
- supabase/functions/volta-sozinha/orquestra.mjs: pacotes da sessão por ctx.sessaoDasGravacoes; resultado.reescrever.
- supabase/migrations/0056_volta_sozinha_onde_perdeu.sql: contexto + sessaoDasGravacoes; gravar + bloco reescrever (trava:
  mesma sessão, fonte volta-sozinha, outra gravação, fonte/gravacao/n iguais) + 'reescritas'. Gerada da 0055 por script.
- bundle regerado (tools/gerar-bundle-volta-sozinha.mjs, 14 fontes).
- tests/node-smoke-volta-sozinha.mjs: 110/110 APROVADO (era 81/81). Régua da tarde = tardeMenosMelhorPorTrecho + perdasDaMelhor.
- tests/e2e-local-volta-sozinha.mjs + tools/prova-local-volta-sozinha.sh: casos de onde perdeu, reescrita, 3 controles de
  recusa no banco, "reprocessar sem mudança não reescreve".
- Números (conta, 31/10): ideal 154,942; melhor 157,341 (manhã 3) perde Curva do Placar +0,725 | Reta→Junção +0,364 |
  Reta→Placar +0,331; tarde perde Curva 01 +1,188 | Reta→Bruxa +0,835 | Reta→Junção +0,728; volta do box = sem onde perdeu.
- Backup dos 5 arquivos antes de mexer: volta-sozinha/.claude-exec/backup-onde-perdeu/.
EM SEGUNDO PLANO: colima start + bash tools/prova-local-volta-sozinha.sh → saída em
  /private/tmp/claude-501/-Users-imac/003febf2-27f3-469b-b6ec-3dac56e72aa7/scratchpad/prova-local.log (linha PROVA=<código>).
PRÓXIMO: ler prova-local.log (RESULTADO N/M); triar falha régua × sistema; commit na branch da nuvem. Depois o app:
  PosStintView.swift (378 linhas) + decodificador em P1FastCore (Volta.temposPorParcial é TEXT; conferir em
  PullExecutor.swift:457 toDatabaseValue como o objeto jsonb vira texto) → cartão "Volta ideal / Onde perdeu".

## PONTO DE PARADA 1031-2326 (31/10 23h26)
Passe ~/.claude/retomadas/20261031-2326-p1fast.md. Seguir do PRÓXIMO PASSO 1 do passe (ler prova-local.log). Nada no ar.

## RETOMADA 1031-2326 (31/10 23h28)
Passe diz × conferido agora: território p1fast-onde-perdeu (ttys011) — confere. Prova local: ainda RODANDO (pid 12793, etapa do
relógio pg_cron, espera até 5 min); parte direta da prova 33/33 APROVADO + 403 ok já no log; PROVA= sai no shell da conversa
antiga, então a régua aqui é a linha "RESULTADO:" final do log. App: segue do passo 4 (PullExecutor.swift:457).

## ESTADO 31/10 23h33 — nuvem COMMITADA; app ESCRITO pela metade (sem compilar)
- Prova local da nuvem terminou: RESULTADO 22/22 APROVADO (direta 33/33, relógio 8/8; log
  /private/tmp/claude-501/-Users-imac/003febf2-27f3-469b-b6ec-3dac56e72aa7/scratchpad/prova-local.log); catraca node 110/110.
  Commit 20634e1c6 na branch claude/onde-perdeu-nuvem-20261031.
- ACHADO (código + ar só leitura, 31/10 23h3x): o celular DESCARTAVA objeto JSON no pull (PullRow.init ignora objetos;
  AnyCodable não aceita) e voltas é só-acrescenta (volta que o celular já tem nunca muda). No ar: voltas.tempos_por_parcial
  = 5 objetos (volta sozinha) + 139 vazias; sessoes.paradas_box = 14 listas + 54 textos (fica DE FORA de propósito).
  O app não reenvia volta vinda da nuvem (pull marca synced_at; SyncBackfill só pega synced_at NULL).
- App (worktree onde-perdeu-app, backup em .claude-exec/backup-onde-perdeu-app/): ESCRITO, NÃO COMPILADO:
  * NOVO ios/p1fast-core/Sources/P1FastCore/OndePerdeu.swift (ValorJSON, JSONAninhado, OndePerdeu.ler/resumoDaSessao/eDaNuvem).
  * PullExecutor.swift: objeto/lista vira JSONAninhado; grava só em PullTabelas.jsonQueChegaComoObjeto
    ["voltas.tempos_por_parcial"]; exceção ao só-acrescenta PullTabelas.nuvemReescreveAPropria (volta da nuvem com local vazio
    ou também da nuvem); toDatabaseValue trata JSONAninhado.  SyncDrainer.swift: AnyCodable.encode trata JSONAninhado.
- Risco conhecido (não consertado): se um celular editasse uma volta da nuvem, a nuvem receberia texto e a 0056 recusaria a
  reescrita da sessão inteira; hoje o app não edita volta.
PRÓXIMO: (a) gerar fixture com o tempos_por_parcial REAL das 5 voltas (rodar o cérebro da worktree volta-sozinha sobre
  web/command-box/fixtures/volta-sozinha-2026-10-31 com ondePerdeuDaSessao + linhasDeVoltas; gravar JSON no app, ex.
  ios/p1fast-core/Sources/P1FastSmoke/ ou docs fixture lido por lerRepo); (b) smoke Swift: PULLEX-18 (objeto chega como texto;
  CONTROLE paradas_box lista não grava), PULLEX-19 (reescrita chega; CONTROLE volta do celular {"cp1":..} não muda; CONTROLE
  objeto sem fonte volta-sozinha não muda), ONDE-PERDEU-01 (ler/resumoDaSessao com números da fixture; volta do box = nil);
  (c) swift build + rodar p1fast-smoke (via na-fila.sh se a fila pedir); (d) PosStintView: cartão "Volta ideal / Onde perdeu"
  (só exibe; formato tempo M:SS.mmm do formatTempoMs; perdas "+0.725s") + 2ª linha por volta; compilar o app iOS; commit;
  (e) PACOTE-onde-perdeu.md (0056 + função v2 + reprocessar 3 gravações de 31/10 com forcar + app nos celulares) + frase.

## PONTO DE PARADA 1031-2333 (31/10 23h35)
Passe ~/.claude/retomadas/20261031-2333-p1fast.md. Seguir do PRÓXIMO PASSO 1 do passe (fixture real das 5 voltas → smoke Swift). Nada no ar.

## RETOMADA 1031-2333 (31/10 23h4x)
Passe diz × conferido agora: território p1fast-onde-perdeu (ttys011) — confere; nuvem commit 20634e1c6 — confere; app:
OndePerdeu.swift já entrou no auto-save 407b534ea (23:32), PullExecutor/SyncDrainer modificados sem commit — confere.
Package.resolved do p1fast-core aparece modificado (pins daily/supabase sumiram: efeito do swift build do pacote core) — NÃO
entra no commit (restaurar antes). Segue do passo 1 do passe (fixture real das 5 voltas).

## ESTADO 31/10 23h5x — smoke Swift APROVADO nos 3 novos; tela escrita; app compilando (sem commit)
- Fixture REAL: tools/gerar-fixture-onde-perdeu-app.mjs (worktree app; lê o cérebro da worktree volta-sozinha @ 20634e1c6,
  recusa se o cérebro estiver sujo) → ios/p1fast-core/fixtures/onde-perdeu-2026-10-31.json (5 voltas manha-1..4, tarde-1 =
  números 1..5; tempos_por_parcial v2 + regua = numeros.json). Ideal 154,942 · melhor 157,341 · ganho 2,399.
- Smoke (ios/p1fast-core/Sources/P1FastSmoke/main.swift, depois do PULL-CONTRATO-01): PULLEX-18 ✓, PULLEX-19 ✓,
  ONDE-PERDEU-01 ✓. swift build ok; .build/debug/p1fast-smoke = 617 ok / 1 fail (PERSIST-03 = falha ANTIGA, já registrada
  como pré-existente em 26/06; Migrations.swift e o teste não mudaram desde f40747605). Log: /private/tmp/claude-501/-Users-imac/42988133-f41f-469d-8f2b-671a6b91b5c0/scratchpad/smoke.log.
- PosStintView.swift: cartão "Volta ideal" (tempo ideal em azul, "A ganhar" X.XXXs, "Soma dos melhores trechos do stint ·
  N voltas valem", "Onde a melhor volta perdeu" com 3 trechos +X.XXXs em âmbar) entre o resumo e a lista; cada volta ganha
  2ª linha "+X.XXXs da ideal · mais em <trecho> +X.XXXs" (nil = sem linha). Só exibe (OndePerdeu.ler/resumoDaSessao).
- EM SEGUNDO PLANO: xcodebuild simulador iPhone 17 (derivedData /private/tmp/claude-501/-Users-imac/42988133-f41f-469d-8f2b-671a6b91b5c0/scratchpad/dd) → /private/tmp/claude-501/-Users-imac/42988133-f41f-469d-8f2b-671a6b91b5c0/scratchpad/xcode.log (procurar "BUILD SUCCEEDED").
- Package.resolved do p1fast-core aparece modificado pelo swift build: restaurar (git checkout --) antes do commit.
- App nos celulares (modelo PACOTE-carro-celular-novo.md): compilar Debug-iphoneos COM a chave (reassinar.sh --tem-chave),
  instalar por cima (devicectl) + rotina do iPhone do Flávio (COMMIT-OFICIAL hoje 81b5cd890 = app sem senha) + merge local.
PRÓXIMO: (a) ler /private/tmp/claude-501/-Users-imac/42988133-f41f-469d-8f2b-671a6b91b5c0/scratchpad/xcode.log; erro → corrigir PosStintView; (b) restaurar Package.resolved; commit na branch
  claude/onde-perdeu-app-20261031 (OndePerdeu.swift já em 407b534ea; PullExecutor, SyncDrainer, main.swift, PosStintView,
  tools/gerar-fixture…, fixtures/…); (c) foto da tela no simulador com a fixture (opcional, prova visual); (d) PACOTE-onde-perdeu.md
  (nuvem: 0056 + função v2 + reprocessar 3 gravações de 31/10 com forcar; app: compilado com chave + instalar + rotina) + frase.

## PONTO DE PARADA 1031-2341 (31/10 23h5x)
Passe ~/.claude/retomadas/20261031-2341-p1fast.md. Seguir do PRÓXIMO PASSO 1 do passe (ler xcode.log da compilação de fundo). Nada no ar.

## RETOMADA 1031-2341 (01/11 00h0x)
Passe diz × conferido agora: território p1fast-onde-perdeu (ttys011) — confere. Compilação do app em 2º plano: NÃO deu
"BUILD SUCCEEDED" — xcode.log termina em SAIDA=70 "Unable to find a device ... iPhone 17": o Mac não tem NENHUM simulador
criado (simctl list devices available = vazio; runtime iOS 26.4 instalado). Não é erro do código. Próximo: criar simulador
iPhone 17 (iOS 26.4) e recompilar o mesmo comando.

## ESTADO 31/10 23h55 — app COMMITADO e com prova de tela; compilado do iPhone RODANDO; falta o PACOTE
- Simulador: criado "iPhone 17" (6C0132F7-4A61-4E6A-B1C2-747EE1949E5D, iOS 26.4); xcodebuild simulador = BUILD SUCCEEDED
  (log copiado em .claude-exec/prova-onde-perdeu-app/xcodebuild-simulador.log).
- PROVA DE TELA (simulador, banco em memória, SEM nuvem — o atalho --p1-pos-stint exige login real, recusado): prova
  temporária em HubMockLauncher.swift (--p1-hub-mock --p1-onde-perdeu + P1_FIXTURE_ONDE_PERDEU) → foto
  .claude-exec/prova-onde-perdeu-app/tela-pos-stint-onde-perdeu-20261031.png: Volta ideal 2:34.942 · A ganhar 2.399s ·
  "4 voltas valem" · melhor 2:37.341 · perdeu CURVA DO PLACAR +0.725 / Reta→JUNÇÃO +0.364 / Reta→PLACAR +0.331 · volta #1
  "+7.644s da ideal · mais em Reta → CURVA 2 +1.487s" = régua. Prova DESFEITA: git checkout; sha256 do arquivo = o original
  02e890156f30… (conferido). Voltas 2–5 não fotografadas (não dá rolar sem mexer no simulador).
- Package.resolved restaurado; COMMIT b3de3f934 na branch claude/onde-perdeu-app-20261031 (6 arquivos, sobre 407b534ea).
- Catraca da nuvem reconferida 23h5x: node-smoke-volta-sozinha 110/110; prova local 22/22 (log 003febf2…/prova-local.log).
- AR lido 23h53 (só leitura, MCP + functions list): migrations até 0055 (sem 0056); volta-sozinha v1 (02:02 UTC); 14 funções
  ativas; 144 voltas, 5 da volta-sozinha (versão /1), 0 com ondePerdeu; fila pronta:3 = gravações
  sessao-2026-10-31T14-11-22-032 / T14-19-34-408 / T16-35-20-358 (sessão 462866a8, time c027a716). Linha oficial
  claude/fase2-ia-temperatura @ f40747605 (= base do app). Rotina do iPhone: COMMIT-OFICIAL 81b5cd890; último INSTALADO 31/10
  17:39 vale até 06/11 01:08 → rotina só reinstala a partir de ~04/11 01h. iPhone do Flávio (2D6E7A3B…) LIGADO no Mac;
  Bruno (A89E6EDD…) unavailable.
- DECISÃO TÉCNICA (minha): NÃO zerar o cursor de descida das voltas no app (resolveria a ordem, mas uma volta com sessão
  ausente no celular travaria a tabela inteira — transação por tabela). Em vez disso o PACOTE fixa a ORDEM: app novo no
  celular ANTES de reprocessar na nuvem; celular que descer as voltas reprocessadas ainda com o app velho perde o "onde
  perdeu" de 31/10 (sessões futuras funcionam). Ordem da nuvem: 0056 ANTES da função v2 (v1 roda com a 0056).
- EM SEGUNDO PLANO (task bl1hgdtd4): xcodebuild Debug-iphoneos COM a chave (Config/.env.xcconfig copiado do checkout
  principal, gitignored) → ~/Library/Caches/p1fast-dd-onde-perdeu-20261031; log
  /private/tmp/claude-501/-Users-imac/42988133-f41f-469d-8f2b-671a6b91b5c0/scratchpad/xcode-iphone.log; saída tem SAIDA= e
  TEM_CHAVE= (reassinar.sh --tem-chave).
PRÓXIMO: (a) ler xcode-iphone.log (BUILD SUCCEEDED + TEM_CHAVE=0; vence da assinatura); (b) escrever PACOTE-onde-perdeu.md
  (modelos PACOTE-volta-sozinha.md + PACOTE-carro-celular-novo.md): ENTRA 1 foto do ar antes; 2 instalar por cima no iPhone
  do Flávio (devicectl 2D6E7A3B…) [+ Bruno se ligado]; 3 COMMIT-OFICIAL → b3de3f934 + fonte checkout; 4 merge local na linha
  oficial; 5 0056 (sha c0fa94a9…) pelo checkout principal + schema_migrations; 6 deploy volta-sozinha v2 (worktree
  volta-sozinha @ 20634e1c6); 7 reprocessar as 3 gravações (POST {gravacao, forcar:true} com chave de serviço), em ordem
  cronológica. Validação: 5 voltas com versao /2, ondePerdeu nas 4 válidas, sessaoResumo idealS 154.942; celular mostra o
  cartão. NÃO ENTRA: nuvem ↔ linha oficial do git, outras funções, notebook/TV. (c) frase pronta no fecho.

## PONTO DE PARADA 1031-2354 (31/10 23h58)
Compilado do iPhone FALHOU (SAIDA=70, "developer disk image could not be mounted" no iPhone do Flávio) — não é o código.
Passe ~/.claude/retomadas/20261031-2354-p1fast.md: seguir do PRÓXIMO PASSO 1 (recompilar para iPhone) e depois o PACOTE. Nada no ar.

## RETOMADA 1031-2354 (01/11 00h1x)
Passe diz × conferido agora: território p1fast-onde-perdeu (ttys011) — confere; iPhone do Flávio (2D6E7A3B…) "available
(paired)", Bruno unavailable — confere. Segue do PRÓXIMO PASSO 1 do passe: recompilar Debug-iphoneos com a chave
(mesmo comando da rotina; se repetir o erro do developer disk image → generic/platform=iOS), depois o PACOTE.

## ESTADO 01/11 00h0x — compilado do iPhone PRONTO; PACOTE escrito; frase entregue
- Compilação apontada ao iPhone do Flávio repetiu "developer disk image could not be mounted" (SAIDA=70, 23:56) → compilado
  para generic/platform=iOS: BUILD SUCCEEDED 23:57; --tem-chave 0; perfil com os 2 iPhones; vence 06/11 01:08; textos
  novos no binário (controle 0). Logs em .claude-exec/prova-onde-perdeu-app/. Worktree do app limpa (Package.resolved ok).
- Ar lido 23:58 (só leitura): 0055/55 migrations; volta-sozinha v1; 14 ativas; 144 voltas, 5 /1, 0 ondePerdeu; fila 3 prontas.
- PACOTE-onde-perdeu.md escrito. Bruno NÃO ENTRA (instalação do sem senha nele é da janela «P1FAST - app sem senha nem PIN»).
  Item 3 (COMMIT-OFICIAL) depende da reserva dessa janela sobre p1fast-reassinar-celular: na hora, mensagem direta a ela.
PRÓXIMO: frase do Flávio → skill migrar-producao com este PACOTE (ordem app → rotina → merge → 0056 → v2 → reprocessar).

## MIGRADO 01/11/2026 10:49 (frase dele ~10:38, já usada) — obra CONCLUÍDA
App no iPhone do Flávio 10:41:48; rotina b3de3f934; merge 547f69e78; 0056 10:42:47; volta-sozinha v2 10:43:33; 3 gravações
reprocessadas 10:46 (pelo código da v2 em Node — o POST com chave deu 403, ver PACOTE); celular desceu as 5 voltas com onde
perdeu 10:47:03. Detalhe e conferência de escopo: PACOTE-onde-perdeu.md. Pendência fora do pacote: app novo no iPhone do Bruno (frase nova).
