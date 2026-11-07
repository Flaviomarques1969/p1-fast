# REVISOR-4 — PROPOSTA + ANEXO + painel (Agent general-purpose, só leitura)

Lançado na conversa de 07/11 ~01h55 (antes do /clear 1107-0158); o relatório chegou à conversa nova às ~02h10 e foi
salvo aqui como chegou. ATENÇÃO: ele revisou a versão de ANTES do conserto «bolinha antes da 1ª chegada» (prova 57 itens;
hoje 72). Os achados de TEXTO continuam valendo; os números de prova (57/57, 56/57, 54/57) são da prova de 57 itens.
Transcrição bruta: /private/tmp/claude-501/-Users-imac-Projetos-p1fast-worktrees-tv-box-aovivo/ec90a802-c453-4d3d-9625-139daf39cf63/tasks/a6b624ec0fd8363c7.output

---

Placar: 4 ERROS, 8 AJUSTES. Rodei e bate: `npm run smoke:tv-tempo-nuvem-posicao` 57/57. As contraprovas rodei com a prova de hoje sobre cópias do `web/` no meu scratchpad (BLOCOS=…): antes-legenda-passagem dá 56/57, antes-pista-do-mapa quebra (`TypeError: ladoNaPista is not a function`), antes-legenda-fantasma dá **54/57**; as três saem com código 1. Rodei `ios/p1fast-tv/tools/provar-cerebro.mjs` direto (é o `smoke:tv-app` sem o `npm ci`, que reinstalaria `node_modules` dentro do repositório): 40/40. `ideal-sem-v4.mjs` refeito dá 155,172 / 156,651 / 2,169 / 0,690 / S 0,818. Pacote do app (`ios/p1fast-tv/Resources/cerebro-tv.js`): blocoPosicao, tempoG, nuvemG, anteriores, ladoNaPista, pontoNoCorte e ASFALTO_MEIA_U dão 0; controle medirFrenagem 2. Nos .swift: 0 arquivos; controle "freadas" em 4 arquivos.

Medições refeitas a partir dos .saida.txt, todas batem:
- medir-pos-aovivo: 751 leituras, 5,0 mudanças/s, fantasma visível em 395, anel verde em 100, «−16,51 s».
- medir-pos-aovivo-6min: 8975 leituras; 981 × 40 ms = 39,2 s; 3925 × 40 ms = 157,0 s; 13,7/558,6 px = 2,45%; 957/3955 = 24,2%; anel verde em 707.
- medir-pos-aovivo-6min-b: 1108 × 40 ms = 44,3 s; 2,76% e 2,70%; 21,8% e 22,7%; 364; 86; «falta volta» 0.
- medir-asfalto: escala 1,592 a 1,596; 22 u × 1,59 = 35,0 m; mediana 3,4 a 3,6 u; p90 7,8 a 7,9; máximo 10,7; 100%; volta 4 com 78% e máximo 46,9.
- olhar-posicao: mediana 0,030 / 0,027; p90 0,088 / 0,082; 0,013 ms.
- medir-linha-posicao: 0,47 / 0,51 m; 1,07 / 2,43 / 3,80 m; 9,26 a 9,74 m.
- cores: 26,5 / 31,6 / 23,4 / 7,8 / 0 / 45,8 / 15,6 / 4,4. Contraste: 9,5 / 8,0 / 17,9, controles 6,6 / 5,5 / 17,9.

Linhas de código conferidas: blocos-gps :85, :88, :90, :93, :34-41; cerebro-gps-tv.js :65, :66, :70, :76, :79-80, :106-121, :535. CSS do mockup: bolinha 18 px com borda branca, fantasma 6 px creme cheio, deslize de 0,2 s, laço de 40 ms. O JSON do painel é válido. Do REVISOR-3 estão resolvidos os 4 ERROS e os 12 AJUSTES, menos o ERRO 3: a linha mudou de número, mas continua errada (ERRO 3 abaixo).

## ERROS

1. **A linha central da TV não é a de 17/05.** Onde aparece: ANEXO 1b, «o centro dela é a linha central oficial (a que você corrigiu em 17/05; a prova lê o `<path id="track">`…)»; painel P7, contexto, «o centro é a linha central oficial que você corrigiu em 17/05».
   - O #track do mapa da TV é outro desenho. `tools/recalibrar-mapa-command-box.mjs:4-6` diz: «traço DESENHADO da pista do Command Box (SVG próprio…), espaço diferente do desenho oficial usado no cockpit». A linha de 17/05 é a do cockpit (`web/cockpit/pista-oficial-brasilia.js:2`: «selo DEFINITIVO, Flávio 17/05, 495 pts»).
   - O #track tem 280 curvas (2241 pontos), não 495 pontos. Medi o #track contra `_design-reference/_history/brasilia-track-base/PISTA-OFICIAL-brasilia-flavio-aprovado.txt`, que está nas mesmas coordenadas: afastamento mediano 1,65 u (≈2,6 m), p95 6,5 u, máximo 8,9 u (≈14 m); 166 dos 495 pontos ficam a mais de 3 u. Scripts: `/private/tmp/claude-501/-Users-imac-Projetos-p1fast-worktrees-tv-box-aovivo/3e440e1c-0986-410e-b184-01897460d4e4/scratchpad/cmp-track.mjs` e `.../where-track.mjs`.
   - O próprio ANEXO se contradiz: na linha «Os 9,3 a 9,7 m de antes», a pista do cockpit é «OUTRO desenho».
   - Texto certo: «o centro é a linha central do desenho do mapa da TV (o #track do Command Box). Ela é parecida com a de 495 pontos que você corrigiu em 17/05, que é a do cockpit, mas não é igual: difere até ~14 m.»
   - Na linha «Bordas REAIS», dizer que a TV não usa essa linha de 495 pontos.

2. **A contraprova da 1ª correção da legenda dá 54/57, não 54/56.** Onde aparece: ANEXO, linha «Controles da prova automática»: «57/57 (contra os cérebros de antes de cada conserto da legenda: 54/56 e 56/57…)»; PROPOSTA, rodapé: «contra o de antes do 1º conserto da legenda reprova 2».
   - Com a prova de hoje (57 itens), a cópia `_versoes/antes-legenda-fantasma-20261107` dá **54/57 e reprova 3**: «sem fantasma na volta 1…», «passou fora» e «não registrou passagem». O 54/56 foi medido com a prova antiga, de 56 itens (FICHA.md:452).
   - Texto certo: «54/57 (reprova 3) e 56/57 (reprova 1), saída 1».

3. **Linha errada no ANEXO §3, erro 10** (é o ERRO 3 do REVISOR-3, ainda aberto). Trecho: «5 m em cerebro-tv-blocos-gps.js:347». A linha 347 é `pontoNoCorte`; o `if (cedo > 5)` está em **:369**.

4. **Linha errada no ANEXO 1b.** Trecho: «posicao(s), :527». A linha 527 é o fim do comentário; a função `posicao(s)` está em **:528**.

## AJUSTES

1. **ANEXO, linha «O lado no mesmo ponto».** «−5 −5 … +6 −6 −7, igual nas 3 voltas válidas»: a sequência citada é só a da v1. A v2 e a v3 diferem dela em até 2 u (~3 m) por casa (medir-asfalto.saida.txt). Trocar «igual» por «mesmo padrão, diferença de até 2 u (~3 m)».
2. **ANEXO: cabeçalho e rodapé dizem «sem nuvem».** Cabeçalho: «Toda medição… sem nuvem». Rodapé: «Nada foi medido… na nuvem». Mas as 3 medições ao vivo de 07/11 passaram pelo Realtime da nuvem: o processo 51814 é o `emissor-canal-teste.mjs` no canal `cockpit-bubi-dev-appletv`, no projeto fvhwltzhytpnhlqbttmd (`supabase-config.js:2`). Escrever: «as medições ao vivo passaram pelo canal de TESTE da nuvem; nenhuma pelo canal de produção».
3. **ANEXO 1b: o escape e a zona entre 11 e 15 u.** «Fora da zebra/escape desenhada (15 unidades…)»: 15 u é a meia largura; o traço tem 30 u (~48 m). Falta a zona entre 11 e 15 u. Nela a bolinha fica presa na ponta, esmaecida, com «(fora do asfalto)» (mockup:9022 e :9025). Isso aconteceu ao vivo na entrada do box: amostras de 310 a 330 s da 6min, «carro 23,2 m à direita (fora do asfalto)» com a bolinha em 100%.
4. **ANEXO 1b, distância entre carro e fantasma.** «Entre o carro e o fantasma a diferença típica é ~0,5 m» vale só para a gravação offline, voltas 2 e 3. Ao vivo, as medianas de 2,5 a 2,8% da pílula dão ≈0,9 a 1,0 m (2,5% × 22 u × 1,59 m), quase o leque de 1,07 m. Dizer os dois. O p90 offline é 0,08 a 0,09, não só 0,09.
5. **ANEXO 1c, foto de prova desatualizada.** `foto-tv-replay-tocando-20261107.saida.txt` é de 00h30, antes da linha nova: ela mostra «carro 21,9 m à dir. · melhor 0,2 m à dir.» e «fantasma = melhor volta nº 3». A linha atual não tem foto conferindo cortes e caixas. Declarar isso.
6. **Painel P2, contexto.** «o app mostra duas delas ao mesmo tempo»: são duas abas diferentes. A aba Ao vivo mostra «MELHOR» = a melhor de todas as voltas (TelaTV.swift:89; cerebro-gps-tv.js:473-474). A aba Freadas usa a melhor válida (cerebro-freadas.js:104). Escrever «em abas diferentes».
7. **PROPOSTA, item Visual.** «o fantasma some embaixo do carro (até ~0,7 s…)» fala do fantasma do MAPA (avaliador). O fantasma da linha tem número próprio (escondido 22 a 24% do tempo). Escrever «o fantasma do mapa» para o gestor não juntar os dois.
8. **ANEXO, linha «Escala».** «(comprimento do #track, 3354,6 u, × a distância de cada volta)»: a conta é distância da volta ÷ 3354,6 (medir-asfalto.mjs). Trocar «×» por «÷».

## Não conferi
- Os 17,8 px do carro no mapa: é conta do revisor 3 e depende da escala do mapa, que não refiz.
- A tela renderizada: o anel verde (28 px) pode sair do trilho de 18 px e encostar nas linhas de texto, mas não abri a página.
- O `cloud-bridge.js` do ramo relogio-gps citado no P6: não abri.
