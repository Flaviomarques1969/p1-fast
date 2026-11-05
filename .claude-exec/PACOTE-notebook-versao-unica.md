# MIGRAR PARA PRODUÇÃO: P1 Fast notebook volta ideal e gravação do vídeo

> Status: PRONTO EM DESENVOLVIMENTO 05/11/2026 (16h03) — nada no ar. Item 1a da fila da arquitetura
> (`.claude-exec/gestao-arquitetura-20261105/`, gerenciador: F1–F4 feitas, revisor APROVADO COM RESSALVAS).
> Pedidos do Flávio: gravar o vídeo transmitido no disco do notebook (28/10) + volta ideal no painel (04/11 ~20h20);
> painel p1fast-fila-arquitetura-1540 (05/11 15h37): "notebook: volta ideal + gravador numa versão só".
> **Substitui o PACOTE-volta-ideal-notebook** (worktree volta-ideal): esta versão já contém a volta ideal inteira
> (0335415f4 é ancestral). Com esta frase, a frase "P1 Fast volta ideal no painel do notebook" NÃO é necessária.

## O que muda para o piloto e para o box
- **Tela do piloto:** a volta ideal no cartão do centro, exatamente como no PACOTE-volta-ideal-notebook (código da tela
  idêntico ao de `0335415f4` — conferido pela catraca, item "tela do cockpit intocada").
- **Vídeo:** a Central de Pista aberta no notebook (http://localhost:8765/) passa a **gravar no disco do notebook** o mesmo
  vídeo que transmite: `%USERPROFILE%\p1fast-sessoes\video`, um `.webm` a cada 10 minutos. Com menos de 2 GB livres o
  servidor recusa e a gravação para; a transmissão segue. O notebook não apaga vídeo antigo sozinho (~1,1 GB por hora —
  estimativa do revisor).
- **Transmissão (muda, declarado):** a Central de Pista passa a ter **uma religação só** do vídeo quando a sala da Daily
  lota ou recusa (commit `c399a9fc3`; sem ela, a sala lotada virou 558 entradas em 10 min). Nunca rodou com a Daily real —
  só com Daily falsa nas provas. Por isso o TESTE AO VIVO em casa é parte da validação (abaixo).
- **Servidor de vídeo v4** (`servidor-video-local.ps1`, `VERSAO = 4`): ao subir, encerra o v3 que estiver na porta 8765.

## Origem em desenvolvimento
- Branch **`claude/notebook-versao-unica-20261105` = `0d82a2dd8`** (worktree `~/Projetos/p1fast-worktrees/notebook-versao-unica`):
  `0335415f4` (volta ideal) + 3 cherry-picks — `010053fad` (= `c399a9fc3`, religação única), `0a16fef36` (= `47558b64a`,
  gravador), `0d82a2dd8` (= `5d0c5886d`, catraca religação × gravador). Só no iMac: não está no GitHub
  (`git ls-remote origin` 05/11 16h0x: só `main` 28388f235 e `claude/delta-continuo-20261030` f73e1d3bc entre as conferidas).
- O notebook roda `f73e1d3b` (relatório `~/Projetos/p1fast-ponte-notebook/recebidos/20261030-120534.txt`, linha 32; nenhum
  relatório depois). A instalação atualiza `C:\Users\flavi\P1fast` (mesmo relatório, linha 14 — "pasta do projeto"; há uma
  2ª cópia em `C:\Users\flavi\p1fast-video`, linha 13).

## ENTRA
1. Enviar a branch `claude/notebook-versao-unica-20261105` ao GitHub (`Flaviomarques1969/p1-fast`; não toca a `main`).
2. Página-ponte (`~/Projetos/p1fast-ponte-notebook/pagina/`, http://192.168.31.180:8080):
   - `notebook-versao-unica.cmd` NOVO = cópia de `.claude-exec/ponte-notebook-versao-unica/notebook-versao-unica.cmd`
     (o `volta-ideal.cmd` com 5 linhas trocadas — 2, 6, 8, 10, 159: descrição, título, branch, log e aviso da
     demonstração — e 4 linhas novas SÓ DE LEITURA antes de fechar o cockpit: versão do servidor de vídeo rodando agora e
     para onde aponta o início automático; CRLF 165/165).
   - `index.html`: cartão novo no topo (`.claude-exec/ponte-notebook-versao-unica/cartao-index.html`); o cartão do delta
     contínuo perde o "NOVO"/destaque e passa a dizer que é o botão de voltar atrás. Backup antes:
     `index.html.bak-antes-notebook-versao-unica-20261105`.
3. O notebook do Celta (clique do Flávio, injeção desligada, F5 ANTES) baixa a branch, compila o Cockpit (Debug e
   Release, x64), reinstala os ícones e abre a demonstração (`--demo`).
4. Arquivos (os 16 de `git diff --name-only f73e1d3bc 0d82a2dd8`):
   - Volta ideal (7, `windows/cockpit/`): `VoltaIdeal.cs` (novo), `CockpitOrchestrator.cs`, `MelhorVoltaReferencia.cs`,
     `MainWindow.DeltaVolta.cs`, `MainWindow.Recordes.cs`, `VoltaIdealTests.cs` (novo), `TelaPrimeiraVersaoTests.cs`.
   - Vídeo (9): `web/teste-aparelhos/index.html`, `web/teste-aparelhos/gravador-video.js` (novo),
     `windows/cockpit/servidor-video-local.ps1`, `package.json`, `tests/node-smoke-gravador-video.mjs` (novo),
     `tests/node-smoke-religacao-video-notebook.mjs`, `.claude-exec/prova-gravador-video/` (3 arquivos de prova).

## NÃO ENTRA
- `main`, Vercel (p1box, p1tv — a Central de Pista da nuvem NÃO muda e não grava), Supabase (tabela, função, migration),
  canal `cockpit-bubi-live`.
- O resto da branch do gravador (28 commits da TV do box, inclusive a coluna do mapa SEGURADA); `69ffaa672` rastro do mapa
  sem bicos; `97550d245` quadro bruto do RaceBox; FT450/FuelTech; `eb4621845`, `c0d1d1801`, `4b866482f` (a catraca
  `provas-item-1a.sh` confere que nenhum deles está dentro).
- App do celular, iPhone, TV do box, os outros botões da página-ponte, a cópia `C:\Users\flavi\p1fast-video`.
  Este manifesto e os papéis de `.claude-exec/`.
- Peças do FT450 na página-ponte (outra janela, 05/11 17h0x): `ft450.html`, `ft450-cabo.cmd`, `ft450-logs.cmd`,
  `ft450-usb.ps1` e a rota `POST /arquivo` do `servidor.py`. A migração não as toca nem as desfaz. Conferido 05/11 17h2x:
  `index.html` continua com o sha1 `892a450230c8` (o do passo 0) e o último relatório continua dizendo "agora em: f73e1d3b".

## Provas em desenvolvimento (iMac, 05/11/2026)
- **Catraca do item: `provas-item-1a.sh` → 14 ok, 0 falha** (05/11 ~16h00, `.claude-exec/gestao-arquitetura-20261105/`):
  composição (volta ideal dentro, 3 commits acima), arquivos = os dos 3 commits de origem (lidos do git, não de lista),
  peças de vídeo idênticas às de `5d0c5886d`, tela do cockpit idêntica a `0335415f4`, 5 commits proibidos fora, gravador
  **39 ok/0 falha** e religação **8 ok/0 falha** na versão nova.
- **Controles que reprovam (régua viva):** a mesma prova na volta ideal sozinha reprova pelo motivo certo — gravador
  29 ok/10 falha, religação 6 ok/2 falha (a página não grava, não por módulo faltando); `provas-item-1a.sh 0335415f4` →
  7 falhas, saída 1; `provas-item-1a.sh claude/cockpit-numeros-melhor-volta-20261028` → 6 falhas.
- **Navegador de verdade:** `provar-gravador-video` no Chrome 18/0 APROVADO; a página de hoje grava 0 (F3 em
  `PLANO.md`, refeito pelo revisor). Sabotagem do disco cheio (507) pega: gravador 38/1.
- **Domínio do cockpit 720/720** (F3; árvore da tela idêntica à do PACOTE-volta-ideal-notebook, que mediu 720/720 em 04/11).
- **Revisor independente:** APROVADO COM RESSALVAS, nenhum achado alto —
  `.claude-exec/gestao-arquitetura-20261105/revisor-item-1a-20261105.md`. As ressalvas de régua foram aplicadas na
  catraca; as de operação estão nos passos e na validação abaixo.
- **NÃO provado no Mac:** o servidor de vídeo v4 no Windows (o Mac não tem PowerShell; a prova usa servidor falso); a
  gravação da trilha da Daily real; a religação única com a Daily real; o XAML e a compilação no notebook; as 4 linhas
  novas do `.cmd` (só leitura — se falharem, o relatório mostra o erro e a instalação segue).

## Passos (só depois da frase)
0. Conferir que o notebook não mudou: último relatório em `recebidos/` ainda diz "agora em: f73e1d3b" e a página-ponte é a
   de 30/10 11:27 (sha1 `892a450230c8`). Se já estiver em `0335415f` (volta ideal instalada por outra janela), seguir igual:
   esta versão contém a volta ideal; só ajustar o texto do cartão da volta ideal para "versão anterior". Outra mudança →
   PARAR e reempilhar a branch.
1. `git ls-remote origin` antes (foto); `git push origin claude/notebook-versao-unica-20261105`; `ls-remote` depois = só a
   branch nova aparece (`main` 28388f235 e `claude/delta-continuo-20261030` f73e1d3bc intocadas).
2. Backup `index.html.bak-antes-notebook-versao-unica-20261105`; copiar o `.cmd`; inserir o cartão no topo do `index.html`
   e tirar o destaque do cartão do delta contínuo; conferir que a ponte serve o `.cmd` = arquivo (curl local × sha).
3. Flávio no notebook: injeção desligada (senão a vigia religa o AO VIVO no meio da compilação) → F5 na página →
   «Instalar a volta ideal + gravação do vídeo» → abrir o `.cmd`.
4. Flávio: **reiniciar o notebook** (a aba antiga da Central de Pista continua líder com o código velho e a página só
   tenta ligar a gravação uma vez; reiniciar tira o servidor v3 e a aba velha da memória).
5. Flávio, em casa, com a câmera: ícone `P1 FAST - TESTE AO VIVO` (canal de teste, não vai ao ar) — conferências abaixo.

## Validação depois da instalação (no notebook)
- Relatório em `recebidos/` com "agora em: 0d82a2dd", `[OK] COMPILOU` e `[OK] RELEASE COMPILOU` (inclui o XAML);
  `acessos.log` com GET / antes do GET /notebook-versao-unica.cmd; "COCKPIT VERSAO UNICA: DEMONSTRACAO ABERTA".
- Linha "inicio automatico: ... -> C:\Users\flavi\P1fast\windows\cockpit\INICIAR-COM-T4000.cmd". **Se apontar para
  `p1fast-video`**: a vigia do boot sobe o servidor e a página da cópia velha (sem gravação) — avisar o Flávio antes da
  pista; conserto = rodar `LIGAR-INICIO-AUTOMATICO.cmd` da pasta `P1fast` (passo dele, com a frase).
- Conferência de escopo no notebook: `git diff --name-only f73e1d3b 0d82a2dd` = os 16 arquivos do ENTRA.
- TESTE AO VIVO em casa: `http://localhost:8765/api/vivo` mostra `"ver":4`; depois de 1 minuto,
  `http://localhost:8765/api/gravar` lista um `.webm` crescendo; o vídeo chega na Central de Pista do box/celular como
  hoje; Gerenciador de Tarefas: processador do navegador não pode ficar no talo (a gravação VP9 é por software — suposição
  do revisor, conferir aqui).
- Demonstração igual à do delta contínuo (prova de que a tela abre). Na pista: a volta ideal se monta como no
  PACOTE-volta-ideal-notebook; no fim do dia, os `.webm` em `p1fast-sessoes\video`.

## Desfazer
- Botão «Instalar o delta contínuo» na mesma página (volta o notebook a `f73e1d3b`: sem volta ideal, sem gravação, sem a
  religação única). O servidor v4 que estiver rodando continua servindo a página velha do disco até reiniciar o notebook
  (sem efeito na tela do piloto). Os `.webm` gravados e o `<carro>-volta-ideal.json` ficam no disco; a versão anterior
  não os lê. Página: `index.html.bak-antes-notebook-versao-unica-20261105`.
