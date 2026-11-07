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

## REVISOR INDEPENDENTE 31/10 (Agent general-purpose, só leitura) — ~110 itens: 91 ok, 4 erro, 8 impreciso, 7 obs.
Conferido por mim na fonte e corrigido nas duas páginas (cópias antes: scratchpad analise-v1/anexo-v1/anexo-v2):
- E3 (o maior): n_amostras = n_gps nas 48 fichas .jsonl (45 gravações distintas, 26/06–31/10) → NENHUMA gravação ao
  vivo na nuvem teve motor. A anotação acima "histórico n_motor=0 NÃO prova ausência" estava ERRADA (n_gps prova).
- E1/E2: segment_executions (17 linhas) e t4000_live_events (2.582) NÃO estão vazias — fechadas à chave pública
  (table-stats-1735.txt). E4: subida inteira 24–61 s (última parte), não "menos de 1 min".
- Nomes do motor (code/ler-nuvem-5.mjs → medicoes/nuvem-nomes-motor.json): resgate 21/06 "tipo":"t4000" em 34/50
  partes, chaves minúsculas; BRASILIA "Tipo":"motor" 7 partes; controles 0.
- Tarde 130,8 km/h: 1º ponto TMono 309.128 ms, numSV 5 → indício de programa religado andando (causa não provada).
- <100 pontos: só fora da varredura automática (MainWindow.Live.cs:388/:442); fim de sessão sobe sem mínimo (:335).

## ENTREGUE 31/10 — página + anexo abertos no Chrome (abrir-sem-foco, foco preservado). Só análise: nada no ar, nada a migrar. OBRA ENCERRADA.

## CORREÇÃO DO FLÁVIO 31/10 (depois da entrega): "só estamos colhendo os dados do gps. não estamos ligados ainda na injeção".
Motor ausente = ESPERADO nesta fase, não falha. Página: motor saiu dos 3 números (entrou 0,74 s da hora) e virou linha "Motor (injeção)" = contador a acertar antes de ligar; caminho reordenado (nuvem 1º). Anexo: falta 1 → "latente", faltas renumeradas 1–6. Cópias antes: scratchpad analise-v2 / anexo-v3.

## PONTO DE PARADA 1031-1803
Passe ~/.claude/retomadas/20261031-1803-p1fast.md. Obra ENCERRADA; nada pendente.

## RETOMADA 1031-1803 (conversa nova)
Passe × conferido: as 2 páginas existem (18:02), FICHA diz ENTREGUE + correção da injeção; território livre. Bate.

## PEDIDO NOVO 31/10 ~18h07 — "resume pra mim, interface mais amigável"
Ele achou o relatório técnico demais. Quer o básico, em interface amigável: arquitetura/o que subiu, latência/tempos,
vídeo gravado ou não, GPS gravado, freada/aceleração/rolar, a "linhazinha do carro dando picos" e como deixar redonda,
estabilidade/qualidade/performance, celular, painel do Bruno, nuvem, TV Box + o que ele não pensou.
Medições novas (só leitura, 31/10 18h11–18h14, hora dos arquivos):
- Picos: voltas-bubi-20261031/code/medir_picos.py → voltas-bubi-20261031/numeros-picos.json. Velocidade ponto a ponto
  pela hora do notebook erra >20 km/h em 23.842 de 36.650 pares (65%); pela hora do GPS (iTOW do RawHex) em 5.
  Traçado lateral p99 2–3 cm, máx 17 cm (GPS liso). Tremor da hora do notebook p99 230–303 ms, máx 0,78–1,42 s
  (numeros-picos-relogio.txt). NÃO achei a conversa em que ele falou dos picos (busca nas transcrições de 28–31/10).
- Fases: code/fases_volta.py → numeros-fases.json (corte ±0,10 G, ESTIMATIVA): freando ~15% da volta; "rolando"
  43% mas numeros-rolando.txt mostra 75–77% desse tempo com velocidade SUBINDO a ~135 km/h → GPS só não separa
  acelerar de rolar; precisa do pedal (injeção).
- Vídeo: gravador 47558b64a NÃO é ancestral de f73e1d3bc (notebook); 090ac2586/974d10246/aa16dbb40 (G, freada, fonte
  única) SIM; controle 2a58c1847 NÃO. Sem relatório do notebook em 31/10 (último 30/10 12:05).
- Celular: p1fast-reassinar-celular/log.txt — reinstalado sozinho 31/10 17:39 (2 falhas de compilação antes), vale até 06/11 01:08.
- TV no ar (GET 18h14): data-tv-mapa-dados/quadro/faixa = 0 no ar × presentes na worktree; tv-racebox presente nos dois
  (controle) → no ar segue a de 27/10.
Entrega: resumo-simples-20261031.html (esta pasta), revisor antes de abrir.
## ESTADO 31/10 18h16 — rascunho escrito, FALTA enxugar
- resumo-simples-20261031.html existe (rascunho v1, 10 cartões + "não perguntou" + caminho), mas o gancho do relatório
  mediu 14.388 caracteres (teto 9.000; a análise aprovada tem ~6.900 bytes) e os ícones SVG contam como diagrama.
FALTA:
1. Enxugar para < 9.000 bytes: tirar os SVG; juntar "GPS gravado" + "Subida" num cartão; 1 frase por cartão + "o que fazer"
   curto; "não perguntou" em 2 linhas; rodapé curto. Manter fundo escuro, chips por cor, vermelho nenhum (ruim = âmbar).
2. Revisor independente (Agent general-purpose, não fork) confere cada número contra: numeros-picos.json,
   numeros-picos-relogio.txt, numeros-fases.json, numeros-rolando.txt (pasta voltas-bubi-20261031), medicoes/ desta
   pasta, p1fast-reassinar-celular/log.txt, auditoria-profunda-anexo-20261030.md; corrigir o que ele achar.
3. Abrir com ~/.claude/abrir-sem-foco.sh; link file:// com espaço literal "P1 Fast" no chat; dizer a ele que NÃO achei a
   conversa em que ele falou dos picos (medi a linha de velocidade/diferença no dado). Nada a migrar (página local).

## PONTO DE PARADA 1031-1816
Passe ~/.claude/retomadas/20261031-1816-p1fast.md. Seguir do FALTA de 18h16 (enxugar → revisor → abrir).

## RETOMADA 1031-1816 (conversa nova, 31/10)
Passe ~/.claude/retomadas/20261031-1816-p1fast.md × conferido agora:
- rascunho resumo-simples-20261031.html existe (14.555 bytes, 18:16) com SVG — bate; cópia em scratchpad resumo-simples-v1.html.
- numeros-picos/-relogio/-fases/-rolando existem (18:11–18:12) — bate.
- território: reservas P1 Fast de outras janelas (p1fast-gps, p1fast-replay-tv, p1fast-sem-pin) NÃO cobrem esta pasta — livre;
  p1fast-reassinar-celular é da p1fast-sem-pin: só leio o log.
- NOVO na fonte: "rolando com velocidade subindo" = 77/77/75% nas manhãs 1–3, mas 51% na manhã 4 → "3 de cada 4" vira
  "de metade a 3 de cada 4". Picos: 23.842/36.650 = 65% (não "2 em 3" seco). Freando 14,8–17,6%.
- 31/10 (retomada): resumo enxuto reescrito — 7.381 caracteres, 4 seções, 2 itens de lista, 0 SVG, 0 tabela (medido com
  python len()); 9 cartões (GPS+subida juntos). Revisor independente (Agent general-purpose) LANÇADO; aguardar, corrigir, abrir.
- 31/10 CORREÇÃO DO FLÁVIO (2ª sobre motor): "nós estamos pegando do GPS a velocidade, a frenagem e a aceleração, a nova
  central vai ser uma FuelTech". Motor tirado das 3 páginas (resumo: cartão da freada sem "pedal da injeção"; análise: linha
  Motor + passo do contador saíram; anexo: linha "pontos de motor" e cartão latente viraram nota "fora deste estudo").
  Cópias antes: scratchpad resumo-simples-v2 / analise-antes-fueltech / anexo-antes-fueltech. Memória + registro gravados.
  Revisor avisado do texto novo do cartão. Falta: resultado do revisor → corrigir → abrir.
- 31/10 REVISOR do resumo (41 afirmações: 30 ok, 1 erro, 9 impreciso, 1 sem fonte). Conferido na fonte e corrigido:
  ERRO TV "pronta, aguardando você" → PACOTE-tv-box-coluna-mapa.md linha 3 = SEGURADO por ele ("a tela ainda está bem
  fraca"); pacote não cobre a versão atual → "em desenvolvimento". Sala 27/10 = robôs de teste lotaram (memória robo_ocupa_vaga).
  Demais: 12 perdidos PARA 38.318; 0 vídeos "esperados" (disco não lido); 65% dos pontos acima de 30 km/h; "causa provável";
  "aparelho do GPS"; "três quartos do tempo"; nuvem "não calcula volta" (03/07 veio do app; corrigido também na análise);
  queda de internet sem o número 30 s. Script do numeros-rolando.txt não está em code/ — revisor refez: 70–74%/50% (subindo
  estrito), mesma ordem. Endereço da TV = p1box.vercel.app/tv/?tv=1 (p1tv é a Central de Pista). Resumo: 7.753 caracteres.

## ENTREGUE 31/10 — resumo simples aberto (revisor 41 itens, corrigido). Ele: "ok".

## PEDIDO NOVO 31/10 ~18h4x — ANÁLISE POSITIVA: "conhecendo as falhas, vá além: quais ideias incríveis deveríamos implementar"
FORMATO DECIDIDO: ideias = painel CLICÁVEL `perguntar` (regra global do CLAUDE.md: ideias/sugestões sempre clicáveis),
1 pergunta tipo "ordenar" com 8 itens (sem recomendada, ordem = minha sugestão, `porque` em cada), contexto curto com
"o que já é forte". Linguagem de gestor, 2 linhas do que ele/o box vê por item (memória feedback_painel_curto_e_simples).
SEM motor/FuelTech/injeção (memória feedback_p1fast_motor_fora_ate_fueltech_ligar). Sem prazo/custo inventado.
Slug sugerido: p1fast-ideias-positivas-HHMM; pasta: "/Users/imac/Projetos/P1 Fast/.claude-perguntas/pendentes/".
Revisor independente ANTES de abrir (skill perguntar 4b: painel com afirmação sobre o sistema), depois escuta monitorar.sh.
JÁ CONFERIDO NA FONTE (31/10, esta conversa):
- Volta ideal 31/10 = 154,942 s × melhor 157,341 s → 2,399 s escondidos (voltas-bubi-20261031/numeros.json: ideal, ganhoIdeal).
  Maiores perdas da melhor: Placar 0,725 s (a tarde fez melhor) — voltas-bubi FICHA.
- "Volta ideal" existe só como CAMPO no modelo docs/domain/POST_STINT_REVIEW_TEMPLATE.md:37 (ninguém calcula sozinho;
  nuvem não calcula volta). Ghost.cs existe no cockpit Windows (referência do delta); replay local de 31/10 já tem fantasma.
- TrechoDetector.cs (cockpit Windows) detecta curva por barras CADASTRADAS; Brasília barras/marcos aprovados à mão 27/05
  (memória reference_p1fast_barras/marcos). G ideal por curva = ideia DELE 28/10, protótipo SIMULADO em
  .claude-exec/estudo-g-ideal-20261028 (memória project_p1fast_g_ideal_por_curva) — creditar a ele.
- Coach IA de stint: design fechado 09/07, aguarda "vai" (mapa-p1fast) — não duplicar; replay TV com vídeo = território
  de outra janela (p1fast-replay-tv) — não propor como novo.
OS 8 ITENS (ordem sugerida):
 1 Raio-X automático 1 min depois de parar (nuvem calcula voltas, volta ideal, 3 curvas onde perdeu; celular do box; +
   "missão da próxima saída" = 1 curva) — evidência 2,4 s escondidos em 31/10; vira a maior falha (nuvem parada) em virada.
 2 Regulagem × tempo: o que cada acerto rendeu por curva (regulagens versionadas NO AR desde 09/10 — memória).
 3 Pneu caindo no stint: G lateral máx. por curva volta a volta (freada −0,91 G medida de manhã; precisa zerar no box).
 4 Consistência por curva: ponto de freada volta a volta em metros (NÃO medido ainda).
 5 Duelo de pilotos no mesmo carro (carro único, qualquer piloto; hoje a gravação não diz quem pilotava → depende do plano ligado).
 6 G ideal por curva (ideia dele 28/10; ligar com o dado real da manhã de 31/10).
 7 Clipe da melhor volta com números por cima (depende do gravador 47558b64a entrar no notebook + hora do GPS).
 8 Pista nova sem trabalho manual (desenhar pista e achar curvas pelo GPS em autódromo novo).
PRÓXIMO PASSO: montar o painel (template ~/.claude/skills/perguntar/template.html, injetar só o objeto JSON; escapar </),
contar cartões renderizados, revisor general-purpose citando o slug, abrir pelo caminho por extenso com
~/.claude/abrir-sem-foco.sh, escuta em 2º plano, linha 🪟 JANELA + link file:// no chat. Nada a migrar.

## PONTO DE PARADA 1031-1837
Passe ~/.claude/retomadas/20261031-1837-p1fast.md. Seguir do PRÓXIMO PASSO da seção ANÁLISE POSITIVA (montar painel → revisor → abrir + escuta).

## RETOMADA 1031-1837 (31/10, janela nova depois do /clear)
Passe × fonte conferido agora: ideal 154,942 / ganho 2,399 / melhor manha-3 157,341 / Placar 0,725 (tarde-1) = numeros.json;
POST_STINT_REVIEW_TEMPLATE.md:37 só campo "Volta ideal"; Ghost.cs e TrechoDetector.cs existem em windows/cockpit/P1Fast.Cockpit.Domain;
estudo-g-ideal-20261028 existe; 47558b64a só em branches claude/* (não main); sessões 31/10 só têm sessao_meta.carro_id (sem piloto);
zeroOk manhã 100% / tarde 2,2% (memória sessões 31/10). Território: pasta .claude-perguntas livre. Segue: montar painel → revisor → abrir + escuta.

## PAINEL ABERTO 31/10 ~18h5x — p1fast-ideias-positivas-1840 (escuta ligada)
Revisor achou 8 frases erradas; conferi as principais na fonte e corrigi: coach Fase 1 JÁ construída 10/07 (merge 15908e48 local);
piloto JÁ está no plano_stint (mig 0042), falta ligar plano↔gravação; vídeo = decisão 30/10 B (nuvem/Daily) → item do clipe SAIU
(recorte do replay da outra janela); item 1 virou "página da volta roda sozinha" (pagina-volta.html já tem ideal/onde perdeu);
lateral 1,32–1,41 G (não 0,91 de freada); zero é automático parado; G ideal pede MIN_VOLTAS=5; "estimativa" colada no 2,4 s/0,7 s.
Ficaram 7 itens. Cópia antes: p1fast-ideias-positivas-1840.html.bak-antes-revisao-1853. Memória: linha do coach no mapa-p1fast.md
corrigida (cópia .bak-antes-coach-20261031). Próximo: resposta dele → confirmar 1 linha/item, gravar perguntar-historico.jsonl.

## RESPOSTA DELE 31/10 (painel p1fast-ideias-positivas-1840, ~/Downloads/resposta-perguntar-p1fast-ideias-positivas-1840.txt)
Aprovou os 7 na ordem sugerida, sem mudança: 1 página da volta sozinha · 2 consistência de freada · 3 pneu caindo (TV box) ·
4 regulagem×tempo · 5 G ideal · 6 comparar pilotos · 7 pista nova. ORIENTAÇÃO no 7: "acrescentar também na pista nova, marcar os
indicadores: ponto de entrada (antes da frenada), ponto de frenagem, vmin, ápice, ponto de saída". Gravado em perguntar-historico.jsonl.
