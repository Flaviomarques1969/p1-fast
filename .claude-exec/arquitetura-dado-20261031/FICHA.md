# Arquitetura do dado (transmissão, recebimento, armazenamento) — olhando as sessões de 31/10/2026

Pedido literal (31/10 ~17h25): "com os dados capturados, agora olhando sob o ponto de vista da arquitetura do sistema,
da transmissão, recebimento e armazenamento dos dados o que podemos melhorar?"
Janela «P1FAST - arquitetura do dado (transmissão/nuvem)». Pedido de ANÁLISE = só o documento (sem plano para a equipe).

## RETOMADA 1031-1726
Passe ~/.claude/retomadas/20261031-1726-p1fast.md × conferido agora (31/10 ~17h2x):
- obra anterior (voltas-bubi-20261031) existe com FICHA "ENTREGUE ... ENCERRADA" — conferido (ls + FICHA).
- fonte/ das 3 sessões existe (14, 44 e 23 linhas = parte 0 + 13/43/22 partes de amostras) — conferido.
- território: nenhuma reserva em "P1 Fast" na listagem (só obras do CDAI) — conferido; obra curta de análise, sem reserva.
- "amostras às vezes vem como TEXTO JSON": na cópia local (fonte/) todas as partes vieram como lista — conferir na nuvem.
- NOVO, não estava no passe: sessao_meta das 3 sessões diz n_motor = 0 (só GPS no arquivo).
Nada no ar, nada a migrar (análise).

## MEDIÇÕES FEITAS 31/10 ~17h20–17h34 (tudo só leitura; arquivos em medicoes/, scripts em code/)
Código que o notebook rodava em 31/10 = f73e1d3bc (branch claude/delta-continuo-20261030; relatório do notebook
~/Projetos/p1fast-ponte-notebook/recebidos/20261030-120534.txt "agora em: f73e1d3b"). Citações conferidas por mim com git show.

O QUE FUNCIONA (provado):
- GPS na captura: 38.318 pontos, 25/s, Seq sem buraco nem repetição, 12 quadros perdidos pelo relógio do próprio GPS
  (iTOW do RawHex: 9+1+2) = 0,03%, maior buraco 80 ms, checksum 100% ok, RawHex 100% (medicoes/amostras-31-10.json,
  code/medir-amostras.py). km/h do Dados = km/h do RawHex (dif 0).
- Subida à nuvem: cada sessão subiu inteira, numa rodada só, 20–47 s depois do fim da gravação (11:15:55, 11:34:22,
  13:43:14 × fim 11:15:35, 11:33:35, 13:42:38), partes em ordem, 0 pares (sessao_id,parte) duplicados na tabela inteira
  (1.492 linhas) (medicoes/nuvem-partes-31-10.json, nuvem-extra.json). Trava UNIQUE(sessao_id,parte) = mig 0050
  (MIGRADO 30/06, commit bd12ec965) + uploader on_conflict ignore-duplicates (Program.cs:95). amostras gravada como
  objeto JSON (78/78 partes), não texto.
- Armazenamento NÃO é problema: sessao_dumps = 44 MB no banco para 677.189 amostras (~65 bytes/ponto comprimido)
  (`supabase inspect db table-stats --linked`, 31/10). Transferência = 513 bytes/ponto, 12,9 KB/s, 46 MB/hora de
  pista em JSON (estimativa pela cópia local); RawHex 34%, Dados 41% (quase tudo recalculável do RawHex), SessaoId
  repetido 8,5%. Quadro bruto = 88 bytes.

O QUE FALTA (provado):
1. MOTOR: 0 amostras "t4000" nas 3 sessões (conferido ponto a ponto). Causa do dia NÃO no dado (T4000 não detectada?
   status só no notebook). Contador n_motor do uploader QUEBRADO: procura "Tipo":"motor", o gravador escreve "t4000"
   (f73e1d3bc Program.cs:70 × SessionRecorder.cs:272) → meta sempre 0; o histórico de n_motor=0 NÃO prova ausência.
2. HORA: TWall do arquivo = hora em que o notebook gravou (SessionRecorder.cs:247 _wall()), chega em rajadas:
   2.388 pontos (6,2%) ≤5 ms depois do anterior, p99 95–129 ms, máx 1,5 s (tarde) — o GPS mediu a 40 ms cravados.
   Relógio do notebook atrasado em relação ao GPS: mediana −455 / −473 / −737 ms (mudou 0,28 s entre manhã e tarde).
   O ao vivo usa outra hora (espaçada pelo iTOW, RaceBoxBleReader.cs:256-271) → mesmo ponto com 2 horas diferentes.
   iTOW não é campo próprio (só dentro do RawHex).
3. NUVEM NÃO PROCESSA: nenhuma volta de 31/10 na nuvem (voltas: 139 linhas, a anon vê as 139, última criada 03/07;
   0 desde 01/10) — as 5 voltas existem só porque calculei no Mac. Consumidor do arquivo = "⏳" no CONTRATO_DADOS §6.
4. PLANO × GRAVAÇÃO SEM LIGAÇÃO: o celular criou sessoes 462866a8 (10:56, 5 voltas, status "ativa" até agora,
   carro_id null, time c027a716) e envelopes_seguranca_stint (sessao_id null); as gravações levam time_id
   0000…0001 e nenhum campo de plano/stint/pneu (meta: carro, track, time, n_*, t_ini/fim, origem).
5. COMEÇO/FIM: abre só a ≥15 km/h, sem pré-gravação (SessionRecorder.cs:118-120, :229) → manhã começa a 15,3 km/h;
   tarde começou a 130,8 km/h sem zero do G (zeroOk 2,2%) — perdeu saída do box/começo; motivo de fim (MotivoFim) só
   no .meta.json do notebook, não sobe; sessão com <100 pontos nunca sobe (PendenciasUpload.cs MinAmostrasDefault=100);
   parada no box parte a saída em "sessões" separadas sem identificador comum.
6. AO VIVO SEM RASTRO: canal efêmero; nada registra o que a TV/celular recebeu em 31/10 → impossível medir. GPS sai em
   lote a cada 200 ms, só últimos 10 s, reenvio até 30 s (GpsLivePublisher.cs:57-60); motor 5 Hz.
7. TABELA MISTURADA E ABERTA: 55 "sessões" = testes (UPLOAD-TESTE x2, RESUME-TESTE, RESUME-TEST), cópias
   (RESUME-TESTE-…-07-01 = 28/06 14-05, 28.975 pontos; BRASILIA-21-06-REAL = 21/06 14-40), bancada/rua e pista sem
   campo de tipo. Regras de acesso de 0048 seguem: anon INSERT check(true) + SELECT using(true) (0050 não mexeu) →
   quem tem a chave pública lê tudo e acrescenta; não apaga/altera (sem política). Escrita NÃO testada (seria produção).
- Achado lateral (não é do pedido, só citar no anexo): telemetry_samples = 3,5 GB / 5,05 M linhas (fluxo antigo do
  iOS), consulta simples dá timeout (57014); sessoes com 2,2 M leituras completas (alguém consulta em laço).

## PRÓXIMO PASSO
Escrever analise no molde ~/.claude/templates/relatorio-arquitetura.html (frase; 3 números sugeridos: 0 pontos de motor ·
0,03% de GPS perdido · 0 voltas calculadas pela nuvem; ≤6 linhas; ≤3 frases de caminho) + ANEXO com as medições acima;
revisor independente (Agent general-purpose) → corrigir → abrir com ~/.claude/abrir-sem-foco.sh; nada a migrar.

## PONTO DE PARADA 1031-1734
Passe ~/.claude/retomadas/20261031-1734-p1fast.md. Medições prontas; falta escrever relatório + anexo, revisor, abrir.

## RETOMADA 1031-1734
Passe ~/.claude/retomadas/20261031-1734-p1fast.md × conferido agora (31/10, nova conversa):
- medicoes/*.json e code/ existem (7 json, 5 scripts) — conferido (ls).
- números do passe batem com medicoes/amostras-31-10.json: 6.333+21.026+10.959 = 38.318 pontos; n_motor 0/0/0;
  quadros perdidos 9+1+2 = 12; ≤5 ms 435+1.389+564 = 2.388; atraso −454,6/−473,4/−737,5 ms — conferido (cat).
- nuvem-app-31-10.json: sessoes 462866a8 "ativa", carro_id null; voltas 139, última 03/07; envelope sessao_id null — conferido.
- território: nenhuma reserva sobre "P1 Fast/.claude-exec/arquitetura-dado-20261031" — conferido (listar); obra de análise, sem reserva.
- 44 MB / 3,5 GB / 2,2 M leituras: sem arquivo em medicoes/ → refazer a leitura (table-stats, só leitura) e salvar.
Falta: relatório + anexo, revisor, abrir. Nada no ar, nada a migrar.
- CORREÇÃO (reconferido agora): "n_motor sempre 0" vale só para gravação ao vivo (.jsonl). A sessão
  BRASILIA-2026-06-21-REAL (arquivo .json de replay) tem n_motor 1.942: no ramo .json o próprio uploader escreve
  Tipo "motor" (Program.cs:56-57), no ramo .jsonl conta "motor" mas o gravador escreve "t4000" (Program.cs:70 ×
  SessionRecorder.cs:272). Consequência extra: a mesma tabela guarda motor com 2 nomes ("motor" e "t4000").
- table-stats refeito 17:35 → medicoes/table-stats-1735.txt: sessao_dumps 44 MB/1.492; telemetry_samples 3.478 MB/
  5.053.212; sessoes 2.209.287 leituras completas (seq scans); voltas 139.
