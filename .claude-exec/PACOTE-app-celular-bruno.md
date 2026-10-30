# MIGRAR PARA PRODUÇÃO: P1 Fast app no celular do Bruno

> Status: PRONTO E PROVADO EM DESENVOLVIMENTO (29/10/2026 ~23h50). Nada foi instalado no celular dele.
> Pedido do Flávio, 29/10/2026 ~23h4x: "como atualiza o celular do bruno para o p1 fast?" → "o celular dele está conectado".

## O que é
Pôr no iPhone do Bruno o MESMO app P1 Fast que está no iPhone do Flávio (o compilado de 26/10, linha oficial).
Medido em 29/10 (devicectl + banco do celular dele copiado às 23h41, lido só em modo leitura):
- Aparelho: "iPhone 15" (iPhone 15 Pro Max, iOS 26.1), id `A89E6EDD-277A-524A-A088-1D24D5703CF7`,
  udid `00008130-000A394C0C2A001C`; ligado por cabo, pareado e com Modo Desenvolvedor ligado.
- Ele JÁ TEM um P1 Fast antigo (banco na versão v24; a de hoje é v41), sem uso desde 12/05/2026.
- Tudo o que está nesse app nasceu entre 22h56 e 23h12 de 12/05 e é dado de teste: sessões "Massa de teste" e
  "Telemetria demo (MS-2.1)", 3 eventos "mock", pilotos "piloto-mock-flavio"/"piloto-mock-bruno", carros de teste
  "Celta 1.4" (`seed-test-carro-celta`) e "Honda Civic" (`seed-test-carro-civic`) e o "Celtinha" (`9D8B2EAC…`) — o carro
  que saiu da nuvem em 09/10 ("só o Bolinha"). Não há Bolinha, nem sessão real, nem volta real.
- Fila de envio para a nuvem: 218 itens presos desde 12/05; 166 ainda dentro do limite de tentativas (2 carros de teste,
  4 sessões de teste, 40 voltas, 120 execuções de curva). O app novo tentaria mandá-los ao abrir.

## Por que instalação LIMPA (apagar o app antigo antes)
Instalar por cima mantém o banco antigo: (1) os 166 itens de teste iriam para a nuvem e desceriam para o iPhone do
Flávio (Honda Civic, Celta de teste, sessões e eventos "mock") — desfaz o "só o Bolinha" de 09/10; (2) a limpeza v41
não roda nele (ela só age quando o Bolinha já está no celular), então o Celtinha ficaria para sempre.
Com o app apagado antes, o celular dele começa vazio e recebe da nuvem só o que o time tem (o Bolinha e o resto).
Nada se perde: a cópia inteira do app antigo está em
`/Users/imac/Projetos/p1fast-backups/celular-bruno-20261029-antes-da-instalacao/` (1,9 MB; `Documents/p1fast.sqlite`).

## Origem em desenvolvimento
- Linha oficial `claude/fase2-ia-temperatura`, checkout principal `~/Projetos/P1 Fast`, em `02c510791`; `ios/` sem
  nenhuma mudança desde `822251820` (09/10 20:00, "só o Bolinha") — `git diff 822251820 HEAD -- ios/` vazio e árvore
  limpa. É a mesma base do compilado de 26/10 que está no iPhone do Flávio.
- Compilado assinado em `~/Library/Caches/p1fast-dd-bruno-20261029` (29/10 23:40, `** BUILD SUCCEEDED **`):
  `xcodebuild build … -configuration Debug -destination 'platform=iOS,id=00008130-000A394C0C2A001C'
  -allowProvisioningUpdates -allowProvisioningDeviceRegistration DEVELOPMENT_TEAM=K3MU9U9952`.
- Assinatura: certificado "Apple Development: flaviomarques@me.com" serial `3C7599DF…` (o MESMO do compilado de 26/10);
  perfil gratuito só para o udid do Bruno, vence **05/11/2026 23h40** (2026-11-06T02:40:33Z).

## ENTRA
1. Apagar o P1 Fast antigo do iPhone do Bruno:
   `xcrun devicectl device uninstall app --device A89E6EDD-277A-524A-A088-1D24D5703CF7 com.flaviomarques.p1fast`
2. Instalar o compilado novo:
   `xcrun devicectl device install app --device A89E6EDD-277A-524A-A088-1D24D5703CF7 ~/Library/Caches/p1fast-dd-bruno-20261029/Build/Products/Debug-iphoneos/p1fast-ios.app`
3. No iPhone dele (passo físico): Ajustes → Geral → VPN e Gerenciamento de Dispositivos →
   "Apple Development: flaviomarques@me.com" → Confiar; abrir o P1 Fast e entrar (e-mail e senha, Apple ou Google).

## NÃO ENTRA
- Nuvem (nenhuma tabela, função ou dado muda).
- iPhone do Flávio (o app dele continua o de 26/10, vence 02/11 ~16h04 — renovar é outra frase).
- Código do app (nenhum arquivo muda) e qualquer outro celular.
- Devolver ao celular do Bruno os dados de teste da cópia.
- As 12 sessões "Telemetria demo (MS-2.1)", sem carro, que já estão na nuvem e no iPhone do Flávio (duas saíram do
  celular do Bruno em 12/05): descem para o celular dele também. Limpá-las é outro pedido.

## Validação pós-instalação
1. `devicectl device info apps --device A89E6EDD…` mostra `com.flaviomarques.p1fast`.
2. Depois que ele abrir e entrar: copiar o banco do app de novo (só leitura) e rodar
   `bash /Users/imac/Projetos/p1fast-backups/conferir-celular-bruno.sh <pasta-da-cópia>` — APROVADO = `v41_so_o_bolinha`
   aplicada; carros = só o Bolinha (`641a81e7…`); nenhum `seed-test-*`, `*mock*`, "Massa de teste" nem `9D8B2EAC…`;
   `sync_queue` sem item de teste.
3. Controles da régua (rodados 29/10 ~23h50): cópia do iPhone do Flávio (tirada 23h44) = APROVADO (saída 0); cópia de
   antes do Bruno = REPROVADO nas 5 checagens (saída 1). 1ª versão da régua reprovava o Flávio por 12 sessões
   "Telemetria demo (MS-2.1)" — triagem: régua errada (essas já estão na nuvem), retiradas da régua.

## Desfazer
- Apagar o app novo: `xcrun devicectl device uninstall app --device A89E6EDD… com.flaviomarques.p1fast`.
- Se algum dia quiser os dados de teste de volta: reinstalar e copiar `Documents/p1fast.sqlite` da cópia de antes
  com `devicectl device copy to --domain-type appDataContainer`.

## Riscos e limites
- Conta gratuita da Apple: o app dele para de abrir em 05/11 23h40 e o do Flávio em 02/11 ~16h04; a cada vez,
  recompilar e reinstalar pelo cabo. A saída definitiva continua a conta paga + TestFlight (decisão de 15/06, não ativa).
- O Mac agora guarda o perfil do Bruno no lugar do do Flávio; o iPhone do Flávio segue com o perfil próprio, que
  continua valendo até 02/11 (mesmo certificado). Não abri o app no aparelho do Flávio para provar isso.

## PROD_RELEASE_PLAN — 29/10/2026 23h47 (frase do Flávio no chat desta janela, 29/10/2026)
- O que será migrado: o app P1 Fast (linha oficial, mesma base do iPhone do Flávio) no iPhone 15 do Bruno, instalação limpa.
- Origem em desenvolvimento: checkout principal `~/Projetos/P1 Fast`, `claude/fase2-ia-temperatura` em `02c510791`
  (ios/ = `822251820`); compilado `~/Library/Caches/p1fast-dd-bruno-20261029` (29/10 23:40).
- Destino em produção: iPhone 15 do Bruno, devicectl `A89E6EDD-277A-524A-A088-1D24D5703CF7`, udid `00008130-000A394C0C2A001C`
  (mapa `mapa-publicacao-p1fast.md`, seção "App do iPhone" — "Outros celulares da equipe: mesma instalação pelo Mac").
- Arquivos/serviços afetados: só o app `com.flaviomarques.p1fast` nesse aparelho. Nuvem, código e iPhone do Flávio: não.
- Banco afetado: o banco LOCAL do app no celular dele é apagado (só teste); nuvem não. Migration: não. Risco de perda de
  dados: não — cópia integral em `~/Projetos/p1fast-backups/celular-bruno-20261029-antes-da-instalacao/` (reconferida
  23h47: sha256 `2c75fcbc…` igual nas duas cópias).
- Plano de rollback: `devicectl device uninstall app`; se quiser os dados de teste de volta, `devicectl device copy to` da cópia.
- Teste feito em desenvolvimento: BUILD SUCCEEDED; régua `conferir-celular-bruno.sh` com 2 controles (Flávio APROVADO,
  Bruno-antes REPROVADO 5/5); guarda-das-mudancas.py APROVADO (nada a conferir).
- Validação pós-deploy: `info apps` mostra o app; depois do Confiar + login, cópia do banco e régua = APROVADO.
- Janela/restrição operacional: celular no cabo e desbloqueado; Confiar e login = passo físico do Bruno.
- Backup do escopo: a cópia acima; foto dos apps de desenvolvedor do aparelho antes (5 linhas) no scratchpad da sessão.

## Resultado — 29/10/2026 (em andamento)
- 23:47:45 app antigo apagado ("App uninstalled."); 23:47:53 app novo instalado (installationURL D284BB86…).
- Conferência de escopo: lista de apps de desenvolvedor do aparelho idêntica antes × depois (só muda a linha de horário);
  nuvem e iPhone do Flávio não tocados; nenhum vínculo de nuvem trocado.
- 23:48 abrir pelo Mac recusado: "its profile has not been explicitly trusted by the user" — falta o Confiar do Bruno.
- Vigia ligada (40 min): copia o banco a cada 30 s e roda conferir-celular-bruno.sh até APROVADO.
- 00:27 (30/10): o app ABRIU no aparelho (banco `p1fast.sqlite` criado 00:27) — o Confiar foi feito. Régua 00:29: v41 aplicada 1,
  0 linha de teste, 0 outro carro, mas Bolinha 0 → REPROVADO; todas as tabelas vazias e `sync_meta` sem sincronização recente
  = ele ainda NÃO ENTROU com o login (o Bolinha desce da nuvem só depois do login). 1ª vigia (40 min) esgotou 00:28.
- 00:30: vigia religada por 60 min (`vigia-celular-bruno-2.sh` no scratchpad da sessão 0fa8a46e).

**MIGRADO EM PRODUÇÃO 29/10/2026 23:47:53 (app instalado no iPhone do Bruno; frase já usada).** A conferência final não
fechou: o Bolinha não desceu e o "Cadastrar carro" deu FOREIGN KEY (celular novo sem o registro da conta). O conserto e a
nova conferência seguem em `PACOTE-carro-celular-novo.md` (30/10). Vigia de 00:30 (60 min, até 01:30) sem APROVADO até 01:26.
