# Desempenho de toda a arquitetura do P1 Fast — dados e vídeo, nas 3 frentes (análise, só leitura)

Pedido literal (01/11/2026 ~11h50): "como melhoramos o desempenho de toda a arquitetura do p1 fast. em espeical com relação
aos dados e aos vídeos. nas três palataformas: monitor piloto monitor de 10.7, tc box e app celular."
Janela «P1FAST - desempenho de dados e vídeo». Pedido de ANÁLISE = documento (precedente 31/10 "o que podemos melhorar" =
relatório de 1 página + anexo, sem painel; memória feedback_analise_e_so_analise). Obra curta de análise: sem reserva de território.
Estudo anterior que esta obra COMPLEMENTA (não repetir): .claude-exec/arquitetura-dado-20261031/ (hora do notebook, nuvem, plano×gravação).
Obras de OUTRAS janelas na mesa (só ler): p1fast-gps (gravar vídeo do notebook), p1fast-replay-tv (replay), p1fast-sem-pin (app no iPhone do Bruno).

## ESTADO 01/11 12h09 — medições e as 3 leituras PRONTAS; falta escrever a página
Arquivos em medicoes/:
- nuvem-20261101.md (eu, só leitura no ar): banco 3.540 MB; telemetry_samples 3.478 MB/5.053.212 linhas; 31/10 = 1.618.683 linhas, 4 h 27 min,
  101,1/s, 99% iphone-imu, 831 MB; Pro 8 GB incluídos + US$ 0,125/GB (custo NÃO é o problema); laço em sessoes PAROU (+18 em ~18 h);
  TV no ar 411.122 bytes / 117.667 comprimido, max-age=0, cérebros rodando no navegador da TV.
- leitura-notebook-piloto.md, leitura-tv-box-video.md, leitura-app-iphone-nuvem.md (3 agentes de leitura).
Conferido por mim na fonte (01/11 12h09): f73e1d3bc está 121 commits à frente da 547f69e78 E a oficial está 48 à frente da f73 (git rev-list);
backup do iPhone 2.548.961.280 bytes (ls, 25/05); TelemetryUploader.swift:90-99 filtra uploaded_at IS NULL com limit (sed).
Gravação do vídeo na nuvem (Daily) NÃO está no ar: obra do replay espera autorização dele (FICHA do replay, "Plano da medição real 31/10 23h19").

## OS ACHADOS QUE VÃO PARA A PÁGINA (rascunho da hierarquia)
Veredito: o caminho do dado é robusto (nada se perde sem internet), mas o sistema carrega peso morto — o sensor do celular a 100/s que ninguém lê
(banco do celular 2,5 GB, nuvem 3,5 GB, disputa a internet da pista com o vídeo), a TV que roda a demonstração e faz conta, e versões de código
fora da linha oficial — e nada disso foi medido nos aparelhos reais (Fire TV, notebook, iPhone).
3 números candidatos: 99% (do que o celular mandou em 31/10 é sensor de movimento que ninguém lê) · 121 (alterações que o notebook roda fora da
linha oficial) · 17 cópias / 4 versões do cérebro da TV (ou 0 medições no Fire TV).
Frentes (≤6 linhas): Celular (sensor 100/s em 2 tabelas, varredura de 60 s 4,5–12,6 s, "onde perdeu" até ~10 min estimativa) · Nuvem (3,5 GB sem
leitor; sessao_dumps −80% com gzip) · Notebook (versão fora da oficial; usa 19–41% dos pontos; disco no caminho da tela; vídeo 720p/1 Mbps 1 camada)
· TV (1 MB/47 peças com demonstração, relógio 30/s redesenhando blocos cobertos, cérebros no navegador = contra a arquitetura) · Vídeo (sem
camadas → congela; sala única por dia, 4 vagas; gravação na nuvem desenhada para nunca desligar) · Código (17 cópias, linha oficial sem o que está no ar).
Caminho (≤3 frases): 1º parar o peso morto do celular (desligar/rarefazer o sensor bruto + índice) — decisão dele por ADR-014; 2º juntar na linha
oficial o que roda no notebook e no ar + cópia única do cérebro; 3º TV enxuta + vídeo com camadas, medindo no Fire TV e no notebook.
SEM motor/FuelTech/injeção (memória feedback_p1fast_motor_fora_ate_fueltech_ligar). NÃO propor processar no navegador (CLAUDE.md do projeto).

## PRÓXIMO PASSO
1. Escrever analise-desempenho-20261101.html (molde: ../arquitetura-dado-20261031/analise-arquitetura-dado-20261031.html, fundo escuro, 1 página,
   4 peças) + anexo-desempenho-20261101.html (as 4 leituras de medicoes/ organizadas por frente, com origem de cada número).
2. Revisor independente (Agent general-purpose, NÃO fork): conferir cada número/afirmação das duas páginas contra medicoes/*.md e os arquivos citados;
   corrigir o que achar.
3. Abrir com ~/.claude/abrir-sem-foco.sh; linha "Abri no navegador — a aba mostra «...»: file:///..." no chat; fecho com Resumo, nada a migrar.

## PONTO DE PARADA 1101-1209 (12h10)
Passe ~/.claude/retomadas/20261101-1209-p1fast.md. Seguir do PRÓXIMO PASSO acima (página + anexo → revisor → abrir).

## RETOMADA 1101-1209 (12h14)
Passe diz: medições e 3 leituras prontas; falta página + anexo + revisor + abrir. Conferido agora: os 4 arquivos de medicoes/ e o HTML
da TV no ar existem (ls); FICHA íntegra. Território: obra curta de análise, sem reserva (nenhuma reserva de outra janela em P1 Fast).
Conferências novas na fonte (só leitura):
- TV no ar (tv-no-ar-20261101-1158.html): 5 módulos estáticos + 9 import() = 14 JS; 3 arquivos de exemplo referenciados
  (stint-brasilia-3-laps, passagens-bubi-brasilia, volta-real-gps-23-05-rodando); FAKE_LAPS 24 ocorrências (corrigido pelo revisor; 17 era só a forma sem sufixo), preview-local 1; fps: 30 (linha 6808).
- sessao_dumps 31/10 (nuvem, ~12h2x): 14-11-22 = 14 partes 0,90 MB; 14-19-34 = 44 partes 3,11 MB; 16-35-20 = 23 partes 1,60 MB
  (pg_column_size, já compactado pelo banco). => o "11,77 MB/44 partes/14 min" da leitura do iPhone é UMA gravação (manhã 2), não 3;
  o ganho do gzip é na subida/descida pela internet, não no disco da nuvem.

## ESTADO 12h17 — página e anexo ESCRITOS; revisor independente rodando
- analise-desempenho-20261101.html (1 folha: 99% · 121/48 · 0 medições nos aparelhos; 6 linhas; caminho em 3)
- anexo-desempenho-20261101.html (A nuvem · B celular · C notebook · D TV publicada × em obra · E vídeo · F código · G funciona · H não medido)
Falta: corrigir o que o revisor achar → abrir com abrir-sem-foco.sh → fecho (nada a migrar).

## ESTADO 12h34 — revisor terminou (14 apontamentos), corrigidos e conferidos na fonte
Conferidos por mim antes de corrigir: cópia de maio 104.670/3.197.378 brutas pendentes (3,3%) e Kalman 3.197.276/3.197.276 nunca enviadas (sqlite3 -readonly);
FAKE_LAPS 24 (grep -o | wc -l); f73 × 547: 121/48 brutos, 96/13 sem junções nem auto-save (git log --no-merges | grep -vic auto-save);
linha oficial = claude/fase2-ia-temperatura (git branch --contains); cópia do iPhone de 01/11 = 2,4 GB (PACOTE-onde-perdeu.md:190).
Página: número 2 virou 96 (121 com automáticos); número 3 = "0 medições de processador, tela e atraso do vídeo"; rótulos inferido onde faltavam.
Próximo: abrir as duas páginas; fecho, nada a migrar.

## PONTO DE PARADA 1101-1235 — obra ENCERRADA (página + anexo entregues e abertos 12h35; nada a migrar)

## RETOMADA 1101-1235 (12h36)
Passe diz: obra encerrada, nada a fazer. Conferido agora: página (8.218 B) e anexo (24.483 B) existem na pasta da obra; nenhum território desta obra na lista; nada no ar, nada a migrar. Janela parada aguardando pergunta dele sobre a análise.
- 13h2x: anexo seção B corrigido (Bruno 0,8 MB em 30/10 → 1.359 MB em 01/11 12h51, medido ls -l nas cópias); backup anexo-desempenho-20261101.html.bak-antes-bruno-1320. Painel p1fast-proximo-passo-desempenho-1304 montado; revisor 17 apontamentos.
