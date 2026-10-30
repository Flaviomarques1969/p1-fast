# MIGRAR PARA PRODUÇÃO: P1 Fast conserto do carro no celular do Bruno

> Status: PRONTO E PROVADO EM DESENVOLVIMENTO (30/10/2026 01h2x). Nada foi instalado no celular de ninguém.
> Origem: foto do Bruno, 30/10 ~00h4x — "Cadastrar carro" dá erro FOREIGN KEY e o Bolinha não aparece no celular novo.
> Ficha da obra: `~/Projetos/p1fast-worktrees/carro-celular-novo/.claude-exec/ultima-tarefa-carro-celular-novo-20261030.md`.

## O que é
O app do iPhone do Bruno entrou na conta certa, mas o banco do celular ficou sem o registro interno dessa conta (tabela
`times`, id `c027a716…` — é só a "pasta" interna que guarda o carro). Tudo o que desce da nuvem pendurado nela
(carros, pilotos, regulagens) é recusado, e o "Cadastrar carro" também:
`INSERT INTO carros … FOREIGN KEY constraint failed`. Só acontece em celular NOVO (o do Flávio já tinha o registro).
Causa provada: a lista de tabelas que descem não inclui `times`; o registro local só nascia na SUBIDA, que no 1º login
roda antes de a nuvem devolver o id da conta. Teste automático reproduz o mesmo erro da foto SEM o conserto e passa COM ele.

## O conserto (commit `92ce56129`, branch `claude/carro-celular-novo-20261030`, base `822251820`)
1. Núcleo `Time.garantirLocal` — cria o registro do time no banco do celular se faltar (nunca duplica).
2. Na descida: carro/piloto/regulagem de um time que não existe no celular → cria o time antes; o Bolinha desce.
3. No "Cadastrar carro": garante o time antes de gravar.
4. Tela inicial: quando o login troca o time, recarrega tudo e puxa a nuvem; quando a descida grava algo, a lista
   de carros se atualiza (antes só aparecia ao fechar e abrir o app).
- Bateria do núcleo: SEM conserto 612 ok / 3 falhas (CARRONOVO-01 = o erro da foto); COM conserto 614 ok / 1 falha
  (PERSIST-03, que já falhava antes — não é deste assunto). Entra na linha oficial sem conflito (merge-tree limpo
  contra `claude/fase2-ia-temperatura` @ `bb041fc39`, conferido 30/10 01h2x).

## Compilado (30/10 01:21, `** BUILD SUCCEEDED **`)
`~/Library/Caches/p1fast-dd-carro-novo-20261030/Build/Products/Debug-iphoneos/p1fast-ios.app`
- Chave da nuvem embutida: `SUPABASE_URL` = `https://fvhwltzhytpnhlqbttmd.supabase.co` (`reassinar.sh --tem-chave` = 0).
  A 1ª compilação (01:02) saiu SEM a chave (example.supabase.co) — pega antes de instalar; ver "Riscos".
- Assinatura "Apple Development: flaviomarques@me.com"; perfil com os 2 iPhones (Bruno `00008130-000A394C0C2A001C`,
  Flávio `00008140-000E2D611E6A801C`); vence **06/11/2026 01h08** (2026-11-06T04:08:41Z).

## ENTRA
1. Cópia do banco do app do Bruno ANTES (só leitura):
   `xcrun devicectl device copy from --device A89E6EDD-277A-524A-A088-1D24D5703CF7 --domain-type appDataContainer --domain-identifier com.flaviomarques.p1fast --source Documents --destination /Users/imac/Projetos/p1fast-backups/celular-bruno-20261030-antes-do-conserto/Documents`
2. Conferir a chave do compilado: `/Users/imac/Projetos/p1fast-reassinar-celular/reassinar.sh --tem-chave ~/Library/Caches/p1fast-dd-carro-novo-20261030/Build/Products/Debug-iphoneos/p1fast-ios.app` = saída 0.
3. Instalar POR CIMA no iPhone do Bruno (sem apagar o app — o banco dele só tem o registro interno, nenhum dado):
   `xcrun devicectl device install app --device A89E6EDD-277A-524A-A088-1D24D5703CF7 ~/Library/Caches/p1fast-dd-carro-novo-20261030/Build/Products/Debug-iphoneos/p1fast-ios.app`
4. Passo físico do Bruno: abrir o P1 Fast (o login continua; se pedir, entrar de novo).
5. Versão oficial nova para o iPhone do Flávio, pela rotina automática de renovação:
   `echo 92ce56129 > /Users/imac/Projetos/p1fast-reassinar-celular/COMMIT-OFICIAL` e
   `git -C /Users/imac/Projetos/p1fast-reassinar-celular/fonte checkout --detach 92ce56129`.
   A rotina reinstala no iPhone dele a partir de **31/10 16h04** (48 h antes de vencer em 02/11 16h04), já com o conserto.
6. Juntar o conserto à linha oficial no checkout principal (local, sem enviar ao GitHub):
   `git -C "/Users/imac/Projetos/P1 Fast" merge --no-ff claude/carro-celular-novo-20261030` (na hora, reconferir que o
   checkout principal está em `claude/fase2-ia-temperatura` e que nenhuma janela mexe em `ios/` — 30/10 01h2x: nenhuma).

## NÃO ENTRA
- Nuvem (nenhuma tabela, função ou dado muda).
- Instalar à mão no iPhone do Flávio agora (vai pela rotina, item 5).
- Pilotos/eventos/combustíveis DE EXEMPLO que o app cria em banco novo (achado abaixo) — outro pedido.
- Cartão do delta (obra seguinte desta janela).
- Enviar branch ao GitHub; outros celulares.

## Validação pós-instalação
1. `xcrun devicectl device info apps --device A89E6EDD…` mostra `com.flaviomarques.p1fast`.
2. Depois que o Bruno abrir o app: copiar o banco de novo (comando do item 1, pasta `…-depois-do-conserto`) e rodar
   `bash /Users/imac/Projetos/p1fast-backups/conferir-carro-celular-novo.sh <pasta-da-cópia>` — APROVADO = o time dele
   no banco, o Bolinha ligado a esse time, nenhum outro carro, nenhum vínculo quebrado (`PRAGMA foreign_key_check`).
   Controles da régua (30/10 01h1x): cópia atual do Bruno = REPROVADO (saída 1); cópia montada com time + Bolinha =
   APROVADO (saída 0); Bolinha sem o time (o erro da foto) = REPROVADO (saída 1).
   **Não usar** `conferir-celular-bruno.sh` aqui: ele reprova pelos itens de exemplo, que nascem com ou sem o conserto.
3. Não cadastrar carro de teste no celular dele: a frota fica só com o Bolinha ("só o Bolinha", 09/10); a régua já
   prova o vínculo com o time, que é o mesmo que o "Cadastrar carro" usa.
4. iPhone do Flávio: depois de 31/10 16h04, `log.txt` da rotina mostra `INSTALADO … vale até …`; catraca
   `reassinar.sh --testar` = 15/15.

## Desfazer
- Reinstalar por cima o compilado anterior (`~/Library/Caches/p1fast-dd-bruno-20261029/…/p1fast-ios.app`, perfil até
  05/11 23h40) e, se precisar, devolver o banco da cópia do item 1 com `devicectl device copy to`.
- Rotina do Flávio: `echo 822251820 > COMMIT-OFICIAL` + `git -C fonte checkout --detach 822251820`.
- Merge: `git -C "/Users/imac/Projetos/P1 Fast" revert -m 1 <merge>`.

## Riscos e limites
- **Achado e corrigido nesta obra (30/10):** a rotina de renovação do iPhone do Flávio compilaria em 31/10 um app SEM a
  chave da nuvem (a fonte dela nunca teve o `.env.xcconfig`) — o app dele abriria e não entraria na nuvem. Agora a rotina
  copia a chave do checkout principal e RECUSA instalar app sem chave (catraca 15/15; compilação de teste 01h2x com a
  chave e os 2 aparelhos). Novo gancho `~/.claude/hooks/p1fast-app-com-chave.py` barra qualquer instalação manual de
  app sem chave (catraca 12/12, com os 2 controles reais).
- **Achado NÃO corrigido (já existe no app oficial):** com time real e banco vazio, o app cria pilotos/eventos/
  combustíveis de exemplo (ids "piloto-mock-*", "evt-mock-*", "combustivel-mock-*") antes de a nuvem trazer os de
  verdade. A nuvem só aceita id no formato uuid → esses itens nunca sobem, ficam presos na fila, e uma sessão real
  gravada com piloto de exemplo também não subiria. Acontece no Bruno com ou sem este conserto (31 pontos em 9 arquivos).
- Conta gratuita da Apple: o app do Bruno instalado por este pacote para de abrir em **06/11 01h08** — o celular dele
  não tem rotina automática; renovar é instalar de novo pelo cabo.
- Contorno sem instalar (NÃO provado): fechar e abrir o app 2× pode criar o registro do time pela subida e destravar a
  descida. Não testei no aparelho; o conserto é o caminho seguro.

## PROD_RELEASE_PLAN — 30/10/2026 08h4x (frase do Flávio no chat desta janela, 30/10/2026 ~08:47; vale até ~10:47)
- O que será migrado: o conserto `92ce56129` no app do iPhone 15 do Bruno (instalação por cima) + versão oficial da
  rotina do iPhone do Flávio + merge local na linha oficial. Nada de nuvem.
- Origem em desenvolvimento: worktree `~/Projetos/p1fast-worktrees/carro-celular-novo`, branch
  `claude/carro-celular-novo-20261030` (`92ce56129`); compilado `~/Library/Caches/p1fast-dd-carro-novo-20261030` (01:21, com a chave).
- Destino em produção: iPhone 15 do Bruno, devicectl `A89E6EDD-277A-524A-A088-1D24D5703CF7` (mapa, seção "App do
  iPhone"); rotina `~/Projetos/p1fast-reassinar-celular` (iPhone do Flávio, a partir de 31/10 16h04); linha oficial
  `claude/fase2-ia-temperatura` @ `bb041fc39` no checkout principal.
- Arquivos/serviços afetados: app `com.flaviomarques.p1fast` no aparelho do Bruno; `COMMIT-OFICIAL` + `fonte` da rotina;
  5 arquivos de `ios/` + a ficha na linha oficial. Nuvem: não.
- Banco afetado: só o banco LOCAL do app no celular do Bruno (ganha o registro da conta e o Bolinha); nuvem não.
  Migration: não. Risco de perda de dados: não — o banco dele hoje só tem o registro de fábrica (medido 01:27).
- Plano de rollback: seção "Desfazer" acima.
- Teste feito em desenvolvimento: bateria do núcleo 614/1 (falha antiga); régua com 3 controles; rotina 15/15; gancho
  12/12; guarda-das-mudancas APROVADO (nada a conferir); compilado com a chave (`--tem-chave` 0).
- Validação pós-deploy: `info apps` com pasta nova do app; cópia do banco + `conferir-carro-celular-novo.sh` = APROVADO;
  rotina `--testar` 15/15 e fonte em `92ce56129` sem alteração (BATE).
- Janela/restrição operacional: iPhone do Bruno no cabo e desbloqueado — às 08:47 estava DESLIGADO do Mac.
- Backup do escopo: cópia `~/Projetos/p1fast-backups/celular-bruno-20261030-antes-do-conserto/` (feita na hora da
  instalação); foto dos apps do aparelho antes × depois; COMMIT-OFICIAL anterior `822251820`; linha oficial antes `bb041fc39`.

## Resultado — 30/10/2026 (em andamento)
- 08:47 manifesto no chat; guarda-das-mudancas APROVADO (nada a conferir); `--tem-chave` do compilado = 0 (08:48).
- 08:47 iPhone do Bruno DESLIGADO do Mac (`unavailable`) — cópia e instalação esperando o celular.
- 08:48:20 item 6: merge `aeecb05c0` na linha oficial (pais `bb041fc39` + `e5720509e`); diff = os 5 arquivos de `ios/`,
  o teste do núcleo e a ficha — nada fora do manifesto. Local, não enviado ao GitHub.
- 08:4x item 5: `COMMIT-OFICIAL` 822251820 → 92ce56129 (backup `COMMIT-OFICIAL.bak-antes-carro-celular-novo-20261030`);
  fonte em `92ce56129`, sem alteração (BATE), chave presente; `--testar` 15/15; rotina agora = NADA (faltam > 48 h).
- 08:5x espera ligada (até 10:40, antes de a frase vencer): `instalar-quando-bruno-ligar.sh` (scratchpad da sessão
  c6d19d94) — celular aparece → cópia antes → instala por cima → foto dos apps antes × depois → tenta abrir → régua a cada 30 s.
  Aviso com som ao Flávio para ligar o iPhone do Bruno no cabo.
- Conferência de escopo parcial: nuvem não tocada (nenhum comando de nuvem); iPhone do Flávio não tocado; vínculo da
  nuvem no checkout principal inalterado (`fvhwltzhytpnhlqbttmd`, 08:47).
- 08:49 1ª espera parou sem instalar: a checagem "available" casava "unavailable" (régua minha errada); a cópia do banco
  falhou e a espera saiu antes da instalação (fail-closed). Corrigida (palavra inteira; controle: iPhone do Flávio casa,
  o do Bruno desligado não casa) e passa a tentar de novo se o celular aparecer bloqueado. Religada 08:50.
- 10:40:11 espera esgotou: o iPhone do Bruno não apareceu no Mac entre 08:50 e 10:40 (10:40:25 `list devices` =
  `unavailable`) — NADA instalado nele; app dele continua o de 29/10 23:47 (pasta D284BB86, medida 01:27).
- **PARCIAL (10:40):** itens 5 e 6 feitos e conferidos; itens 1–4 (cópia, instalação, abrir, régua) NÃO feitos.
  A frase de 08:47 vence ~10:47 → para os itens 1–4 é preciso a frase de novo. Na próxima execução: SÓ os itens 1–4
  (rodar `instalar-quando-bruno-ligar.sh` com o prazo da frase nova); 5 e 6 não se repetem.
- 10:41–10:45:51 nova espera até o fim da frase (a trava de produção dava a frase de 08:46 por válida): o celular não
  apareceu; 10:45:59 `unavailable` e `info apps` sem o aparelho. Nada instalado no Bruno. A frase vence ~10:46.
- 10:46 FRASE NOVA do Flávio no chat (vale até ~12:46) — só itens 1–4. 10:47 celular do Bruno `unavailable`; espera
  `instalar-quando-bruno-ligar-1240.sh` ligada até 12:40.
- 12:40:00 e 12:46:08 esperas esgotadas: o iPhone do Bruno ficou `unavailable` de 10:47 a 12:46:08 — NADA instalado
  nele. A frase de 10:46 venceu ~12:46. Continua PARCIAL: itens 5 e 6 feitos; itens 1–4 esperam o celular dele no cabo
  + frase nova. Prazo duro: o app que ele tem hoje para de abrir em 05/11 23h40 (perfil de 29/10).
- 15:04 FRASE NOVA do Flávio no chat (janela retomada 1030-1247; vale até ~17:04) — só itens 1–4. PROD_RELEASE_PLAN da
  rodada: mesmo ENTRA 1–4 / NÃO ENTRA de cima (5 e 6 já feitos, não se repetem); alvo = iPhone 15 do Bruno
  (A89E6EDD), 15:04:23 `unavailable`; app compilado com chave (`--tem-chave` saída 0) e perfil até 06/11 01:08;
  pasta `…-antes-do-conserto` vazia (nada a perder no `rm -rf` da cópia). Espera `instalar-quando-bruno-ligar-1659.sh`
  (scratchpad da sessão 4f1158e3) ligada até 16:59 — cópia antes → foto dos apps → instala por cima → abre → régua.
- 15:43–15:46 iPhone do Bruno no cabo (bloqueado até 15:46). 15:46:22 cópia antes (sha c3fde604…); 15:46:29 INSTALADO por
  cima (pasta D284BB86 → 2499C222; apps antes × depois: só o p1fast mudou). Abrir pelo Mac: erro "No provider" (15:46),
  15:47:19 `--terminate-existing` = "Launched". Régua 15:46:30 APROVADO — **verde por cegueira**: a cópia ANTES (app
  velho) já passa (time `c027a716` criado no aparelho 15:42:25 pelo app velho, Bolinha 15:42) = a régua não prova o
  conserto neste aparelho, só que o Bruno está com o time e o Bolinha. Falta: o app novo gravar no banco depois do login
  (vigia `vigia-login-bruno.sh` até 16:59, pasta `…-depois-do-login`).
- 15:4x Flávio: "o bubi está tentando entrar e apareceu senha. nós não usamos senha". Medido: o conserto não toca o login
  (diff 822251820..92ce56129 em `Sources/Auth` = 0); a tela e-mail + senha existe desde 06/05 (`15725995d`); Apple/Google
  dizem "próxima sprint"; no compilado de teste (Debug, igual ao de 29/10) há o botão "Entrar como Flávio (dev)" que entra
  sem digitar senha. Preferências do app: `currentTeamId` c027a716 continua lá (não houve saída de conta pelo app).

**MIGRADO EM PRODUÇÃO 30/10/2026 15:46:29 (instalado no iPhone do Bruno; frase de 15:04 já usada).**
Conferência de escopo: no aparelho só o `com.flaviomarques.p1fast` mudou de pasta (apps antes × depois); nuvem não
tocada; iPhone do Flávio não tocado (recebe pela rotina a partir de 31/10 16h04, itens 5–6 de 08:48). Validação: app novo
gravou no banco 15:55:51 e a régua deu APROVADO (time `c027a716` + Bolinha ligado, 0 outro carro, 0 vínculo quebrado;
cópia em `celular-bruno-20261030-depois-do-login`). Ressalva medida: a cópia ANTES (app velho, 15:45) também passava —
o app velho se acertou sozinho ao abrir de novo às 15:42; o conserto em si está provado pelo teste automático em DEV.
Achado na entrega (fora deste pacote): a porta "Quem está usando?" pede PIN (equipe com PIN desde 25/06) e travou o
Bubi — o Flávio mandou tirar (15:5x); segue em `PACOTE-sem-pin-na-entrada.md`.
