# REVISOR 2 — PROPOSTA + ANEXO + painel p1fast-tvbox-visoes-2307 (06/11 ~23h2x, só leitura)

Placar: 7 ERROS, 12 AJUSTES. Nenhum número medido errado (scripts rodados de novo, diff vazio).
Painel como arquivo: JSON embutido = .json; node --check passa; Chrome headless mostra as 8 perguntas sem "Uncaught".

## ERROS
1. Painel P6 (historico/contexto): origem errada — a decisão é do painel p1fast-item3-decisoes-0353, pergunta 2
   (~/.claude-decisoes/perguntar-historico.jsonl:2914, "A — esperar: sobe junto com a tela nova da TV"), sobre a TV do
   NAVEGADOR; a obra excluiu a Apple TV ("/Users/imac/Projetos/P1 Fast/.claude-exec/gestao-arquitetura-20261105/PLANO.md:1326-1331").
   O recibo já existe em DEV no ramo claude/relogio-gps-20261106 (relogio-gps/web/cockpit/cloud-bridge.js:242-258,
   publishReciboTv, evento 'recibo-tv', trava que recusa cockpit-bubi-live fora de p1box.vercel.app; CONTRATO_DADOS.md:51
   daquele ramo: "o ÚNICO dado que vai da TV para o canal"). Ramo fora de main e deste ramo. App Apple TV só ouve
   (CanalAoVivo.swift:62).
2. ANEXO 1b: régua da bolinha FREIO_G −0,25 / RETOMADA_G +0,08 (cerebro-tv-blocos-gps.js:42,44) é de detectar EVENTO de
   freada; o rastro do mesmo mapa usa G_FREIO −0,10 / G_ACEL +0,10 (cerebro-gps-tv.js:65-66, faseDe :96-99). Bolinha e
   rastro discordariam. Correção: usar a régua do rastro. [CONFERIDO na fonte pela sessão principal 23h24.]
3. Painel P2 diz que o anel usa a melhor VOLTA do DIA; ANEXO/PROPOSTA/pedido dizem melhor PASSAGEM do STINT.
4. Leque 1,07 m SOMA linha do piloto + erro do GPS (LEIA-ME.md:19): é teto do erro relativo, não "o GPS repete ~1 m";
   "por fora/meio/dentro" exige bordas; deriva entre dias não medida (LEIA-ME.md:22).
5. "pedal" (painel P8, ANEXO 1b e §5) — a bolinha sai do G longitudinal; regra dura Acelerador ≠ Aceleração.
6. ANEXO §5 trocou "Uma família de cor por tela" (08:137-139) por regra mais fraca sem dizer; declarar a linha de posição
   como exceção pedida por ele, fora do mapa.
7. Painel P2 "três «melhor»": o app usa duas (quadro().melhor e freadas.ref); a terceira (melhor passagem) mora nos blocos.

## AJUSTES
8. Orientação da linha (esquerda/direita fixas × fora/dentro) é escolha não declarada.
9. PROPOSTA "números refeitos" exagera (notas 4–8 e ~0,7 s não refeitos).
10. PROPOSTA forma: "Linha de posição" (2 frases, 64 palavras) e "Comissão entregue" (2 frases).
11. Rodapé sem origem: 137 afirmações/6 derrubadas (07 §1), notas 4–8 (08 §2), ~0,7 s (08 §1); "a maioria 7" → "a nota mais comum, 7".
12. Ordem não bate: traçar bordas fora da ordem (P1, §9, caminho); §9 passo 1 sem porta só de leitura (P5 inclui); base
    fluida separada no §9 e embutida na VOLTA no painel/PROPOSTA.
13. Painel P1 C: corte automático ~10 s depende da P3 → "(se a pergunta 3 for Sim)".
14. ANEXO §5: origem sem cores-bolinha.py; falta embalo cinza #8B98AD × anel ciano 15,7 deutan (cores-bolinha.saida.txt:17),
    abaixo do limiar ~20; cor da bolinha no embalo indefinida.
15. ANEXO 1b: barras de 12 m são de entrada/saída do trecho (0029_seed_brasilia_segments_v2.sql:2-4), não "tamanho da linha".
16. ANEXO erro 1: "sem frear" → "sem freada detectada".
17. PROPOSTA "Depende de você": conta própria e porta só de leitura são duas coisas (P5 B e C).
18. ANEXO 1b: "sob todo mapa" lista 3; a CARRO tem mapa pequeno das pancadas — dizer se entra.
19. PROPOSTA cartão 2: "no Mac" duas vezes.

Não verificado pelo revisor: critério do hacc do RaceBox; se "tela nova da TV" (06/11 03h53) incluía a Apple TV na cabeça dele.
