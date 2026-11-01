# Leitura do código — TV DO BOX e VÍDEO (agente de leitura, 01/11/2026 ~12h; só leitura)
Base: worktree tv-box-aovivo (HEAD b12ace7ee + alterações não salvas da obra do replay). Aparelho = Fire TV Stick 4K Max
(docs/ARQUITETURA_DEFINITIVA.md:69). NENHUMA medição no aparelho; FICHA do replay: "Fire TV (Silk) NÃO testado".
1. Peso: HTML 456 KB (270 KB JS embutido, 140 KB CSS), 129 KB gzip; 47 peças locais = 998 KB brutos / ~300 KB gzip (MEDIDO no Mac).
   No modo TV baixa 16 módulos só de demonstração (91 KB) + 3 arquivos de exemplo (125 KB), 7 pedidos (HTML:8014,8035,8056,8121,8165,8181,8206).
   6 sites de fora: Google Fonts (2), esm.sh (supabase-js), unpkg (daily-js), Supabase, Daily. Sem vercel.json/regra de cache (tools/montar-p1box-tv.mjs).
   [ar, medido por mim 11:58: HTML 411.122 bytes / 117.667 comprimido; cache-control max-age=0 must-revalidate]
2. Laço: relógio de 30 q/s (HTML:6810/7163) chama ~15 funções por quadro; Δ acumulado redesenha todo quadro (5829-5875, 7139) mesmo coberto
   (9187-9188); luz de troca 10×/s (7888) coberta; fantasma calculado escondido (7116/7119 × 9417); rastro do mapa refeito do zero 4×/s (8599, 8785);
   ~13 temporizadores, 45 animações infinitas, 46 sombras de brilho, 1 desfoque; palco 1280×720 ampliado.
   Cérebro MEDIDO no iMac (21/06, 26.805 pontos, 17,9 min): 66 µs por ponto; quadro de 4 Hz 1,6–1,9 ms. Custo no Fire TV INFERIDO.
3. Ao vivo: 1 conexão, lotes de 200 ms (gps-fonte-unica.js:18-24), espera 2–15 s. Furos: tempo-limite 8 s não cancela a assinatura
   (cloud-bridge.js:149 × 152-157); recarga em 15 s (HTML:9455-9457) sem sair da sala de vídeo (video-tv.js sem pagehide/leave). INFERIDO o efeito.
4. Vídeo: TV só assiste (video-tv.js:168; room.js:152-163); notebook 1 camada 720p/24/1 Mbps (teste-aparelhos/index.html:427-428), sem simulcast;
   codec não fixado; latência não medida em lugar nenhum; entrada p1box→fam-racing→Daily com 3 chamadas em sequência (room.js:118-166) a cada
   religação e a cada 30 min; acesso de Piloto criado mesmo quando quem pede é a TV; sala 1 por dia com evento fixo 'p1-teste-aparelhos'
   (teste-aparelhos/api/room.js:15) → teste/robô/aba ocupa vaga (máx 4). Gravação na nuvem: liga quando o Piloto entra (room.js:148), ninguém chama
   "fechar" (0 chamadas em web/) → grava todo o tempo do notebook na sala. Custo US$ 0,01349/min + US$ 0,003/min (FICHA replay:175; não conferido
   na rede) ≈ US$ 0,81/h, ~US$ 6,5/dia com 8 h (ESTIMATIVA). Gravação sai 1080p/30/5 Mbps (FICHA:174) para fonte 720p/1 Mbps.
   Replay: servidor do notebook só local e não entrega o vídeo (FICHA:150-152); .webm sem índice (FICHA:102); início em segundos inteiros
   → 505–923 ms de desencontro na bancada (FICHA:204-205); p1box só leva api/room.js (sem /api/video/gravacoes). Replay = obra de outra janela.
5. Duplicação: cerebro-gps-tv.js = 17 cópias em 8 worktrees, 4 versões (shasum); linha oficial não tem cerebro-gps-tv.js nem video-tv.js;
   iPhone 24 cópias idênticas hoje (cmp), catraca só cobre a página de volta (tests/node-smoke-pagina-volta.mjs:166-171); conserto no cérebro =
   republicar TV + web + build do app.
Bem feito: 1 conexão p/ todos os blocos, lotes, descarte de repetido; selo honesto; religação crescente; TV nunca recebe acesso de Piloto; teto 720p/1 Mbps;
SRI no daily-js; montador com manifesto sha256; cache por volta no cérebro; "ao vivo" medido por quadro de vídeo novo.
Rascunhos do agente: scratchpad/build/p1box-tv, bench-cerebro.mjs, fecho.mjs, profundidade.mjs.
