# aplicar-revisor4.py — aplica os 4 ERROS + 8 AJUSTES do REVISOR-4 e o conserto «bolinha antes da 1ª chegada» (07/11)
# nos textos da obra. Cada troca exige achar o trecho EXATAMENTE 1 vez; senão para sem gravar nada. Rodar da raiz da worktree.
import json, sys
D = '.claude-exec/obra-plano-tvbox-app-20261106/'
M = 'medicoes-tela/pista-do-mapa/'
def trocar(txt, velho, novo, nome):
    n = txt.count(velho)
    if n != 1: sys.exit(f'PAROU: «{nome}» achado {n} vezes')
    return txt.replace(velho, novo)

# ---------------- ANEXO ----------------
a = open(D + 'ANEXO-app-tvbox.html', encoding='utf-8').read()
a = trocar(a, '(<code>web/command-box/fixtures/volta-sozinha-2026-10-31/</code>), sem nuvem e sem a Apple TV;',
  '(<code>web/command-box/fixtures/volta-sozinha-2026-10-31/</code>), sem a Apple TV; as medições ao vivo de 07/11 passaram pelo canal de TESTE da nuvem (<code>cockpit-bubi-dev-appletv</code>, com um emissor repetindo a gravação), nenhuma pelo canal de produção;', 'A2 cabeçalho')
a = trocar(a, 'Nada foi medido na Apple TV, na nuvem ou no canal de produção.',
  'Nada foi medido na Apple TV nem no canal de produção; as medições ao vivo passaram pelo canal de TESTE da nuvem.', 'A2 rodapé')
a = trocar(a, 'o centro dela é a linha central oficial (a que você corrigiu em 17/05; a prova lê o <code>&lt;path id="track"&gt;</code> do próprio mapa e confere a conta contra ele)',
  'o centro dela é a linha central do desenho do mapa da TV (o <code>&lt;path id="track"&gt;</code> do Command Box; a prova lê esse traço do próprio mapa e confere a conta contra ele). Ela é parecida com a linha de 495 pontos que você corrigiu em 17/05, mas não é a mesma: aquela é a do cockpit, e as duas diferem 1,65 unidade de mediana (≈2,6 m) e até 8,9 unidades (≈14 m) (<code>' + M + 'comparar-track-x-1705.saida.txt</code>)', 'E1 centro')
a = trocar(a, 'Fora da zebra/escape desenhada (15 unidades, <code>ESCAPE_MEIA_U</code>, <code>:90</code>), no box ou numa saída, a linha não mede e escreve «fora da pista do mapa (box ou saída)».',
  'A zebra/escape desenhada tem 30 unidades (~48 m), meia largura 15 (<code>ESCAPE_MEIA_U</code>, <code>:90</code>). Entre 11 e 15 unidades do centro o carro está fora do asfalto desenhado: a bolinha fica presa na ponta, esmaecida, e o texto diz «(fora do asfalto)» (mockup <code>:9022</code> e <code>:9025</code>; visto ao vivo na entrada do box, amostras de 310 a 330 s de <code>medir-pos-aovivo-6min.saida.txt</code>: «carro 23,2 m à direita (fora do asfalto)» com a bolinha em 100%). Além de 15 unidades, no box ou numa saída, a linha não mede e escreve «fora da pista do mapa (box ou saída)».', 'A3 escape')
a = trocar(a, '(<code>posicao(s)</code>, <code>:527</code>;', '(<code>posicao(s)</code>, <code>:534</code>;', 'E4 linha')
a = trocar(a, 'então a bolinha muda 5 vezes por segundo, não 25 (medido ao vivo: 5,0 por segundo).',
  'então a bolinha muda 5 vezes por segundo, não 25 (medido ao vivo: 5,0 por segundo). <b>Ela aparece assim que a TV recebe o carro</b>, mesmo antes de ele cruzar a chegada com a tela aberta: o cérebro guarda o ponto de agora desde o 1º ponto (<code>pontoAgora</code>, <code>cerebro-gps-tv.js:209</code> e <code>:379-381</code>). Antes desse conserto (07/11, madrugada), a TV aberta no meio da volta ficou 70,4 s em «aguardando o carro na pista»; depois, a bolinha apareceu 2,4 s depois de abrir a tela, já na 1ª leitura, com o carro ainda antes da chegada (<code>' + M + 'espera-bolinha-antes.saida.txt</code> e <code>espera-bolinha-depois.saida.txt</code>). Até a 1ª chegada não há fantasma nem anel verde.', 'bolinha 1ª chegada')
a = trocar(a, 'Só há a linha central oficial (495 pontos, a que você aprovou em 17/05) e a largura do desenho do mapa;',
  'Só há a linha central oficial de 495 pontos (a que você aprovou em 17/05, usada pelo cockpit; a TV não usa essa, usa o traço do mapa dela, que difere até ~14 m) e a largura do desenho do mapa;', 'E1 bordas')
a = trocar(a, '(comprimento do <code>#track</code>, 3354,6 u, × a distância de cada volta)',
  '(distância de cada volta ÷ comprimento do <code>#track</code>, 3354,6 u)', 'A8 escala')
a = trocar(a, 'mediana por 1/20 da volta: −5 −5 … +6 −6 −7, igual nas 3 voltas válidas',
  'mediana por 1/20 da volta, v1: −5 −5 … +6 −6 −7; a v2 e a v3 no mesmo padrão, com diferença de até 2 u (~3 m) por casa', 'A1 lado')
a = trocar(a, '<tr><td>Carro × fantasma, voltas 2 e 3 da gravação</td><td class="num">mediana 0,03 da meia largura (0,3 u, ~0,5 m) · p90 0,09</td><td><code>medicoes-tela/pista-do-mapa/olhar-posicao.saida.txt</code>: na pílula, ~1,5% da largura; o fantasma fica colado atrás da bolinha</td></tr>',
  '<tr><td>Carro × fantasma</td><td class="num">gravação, voltas 2 e 3: mediana 0,03 da meia largura (0,3 u, ~0,5 m) · p90 0,08 a 0,09 · ao vivo: mediana 2,5 a 2,8% da pílula, ≈0,9 a 1,0 m (estimativa: % × 22 u × 1,59 m)</td><td><code>medicoes-tela/pista-do-mapa/olhar-posicao.saida.txt</code> (gravação; na pílula, ~1,5% da largura) e <code>medir-pos-aovivo-6min.saida.txt</code> / <code>-6min-b.saida.txt</code> (ao vivo; o fantasma fica escondido atrás da bolinha 22 a 24% do tempo)</td></tr>', 'A4 tabela')
a = trocar(a, 'volta válida sem ponto ali → «não registrou passagem»</td><td><code>npm run smoke:tv-tempo-nuvem-posicao</code>: 57/57 (contra os cérebros de antes de cada conserto da legenda: 54/56 e 56/57, saída 1)</td></tr>',
  'volta válida sem ponto ali → «não registrou passagem»; TV aberta antes da 1ª chegada → bolinha em até 1 s, sem fantasma e sem verde; ponto fora do mapa → some</td><td><code>npm run smoke:tv-tempo-nuvem-posicao</code>: 72/72 em 07/11 02h (contra o cérebro de antes do conserto da 1ª chegada: 63/72 com os blocos antigos e 61/72 com o cérebro do GPS antigo; contra os de antes dos consertos da legenda, com a prova de 57 itens daquela hora: 54/57 e 56/57; saída 1 em todos)</td></tr>', 'E2 controles')
linha_nova = ('    <tr><td>Ao vivo, TV recém-aberta, com o carro antes da 1ª chegada</td><td class="num">antes do conserto: 70,4 s em «aguardando o carro na pista» (349 leituras) · depois: bolinha 2,4 s após abrir, na 1ª leitura, sem volta em curso · numa 2ª aba, em endereço novo: bolinha na 1ª leitura</td>'
  '<td><code>' + M + 'espera-bolinha-antes.saida.txt</code> e <code>espera-bolinha-depois.saida.txt</code> (a versão foi conferida na própria aba; a 1ª tentativa pegou o cérebro velho guardado no navegador e não valeu)</td></tr>\n')
marco = '    <tr><td>Cor, no pior tipo de daltonismo: fantasma creme × freio'
a = trocar(a, marco, linha_nova + marco, 'linha nova tabela')
a = trocar(a, 'Entre o carro e o fantasma a diferença típica é ~0,5 m, menor que o leque entre as voltas válidas no mesmo ponto (1,07 m de mediana), então diferença pequena entre os dois pode ser só o GPS.',
  'Entre o carro e o fantasma a diferença típica é ~0,5 m na gravação e ~0,9 a 1,0 m ao vivo (estimativa), as duas no tamanho do leque entre as voltas válidas no mesmo ponto (1,07 m de mediana), então diferença pequena entre os dois pode ser só o GPS.', 'A4 texto')
a = trocar(a, '(57/57 em 07/11, depois da linha nova pela pista do mapa)', '(72/72 em 07/11 02h, depois do conserto da bolinha antes da 1ª chegada)', '1c contagem')
a = trocar(a, 'a única sobreposição é o selo REPLAY sobre o vídeo, de propósito).',
  'a única sobreposição é o selo REPLAY sobre o vídeo, de propósito). Essa foto é de 07/11 00h30, de antes da linha nova pela pista do mapa: a linha atual não tem foto conferindo cortes e caixas.', 'A5 foto')
a = trocar(a, '5 m em <code>cerebro-tv-blocos-gps.js:347</code>', '5 m em <code>cerebro-tv-blocos-gps.js:369</code>', 'E3 linha')

# ---------------- PROPOSTA ----------------
p = open(D + 'PROPOSTA-app-tvbox.html', encoding='utf-8').read()
p = trocar(p, '(a largura da pista desenhada no mapa, com o fantasma na melhor passagem);',
  '(a largura da pista desenhada no mapa, com o fantasma na melhor passagem, e a bolinha aparecendo assim que a tela abre);', 'P linha')
p = trocar(p, 'o fantasma some embaixo do carro (até ~0,7 s', 'o fantasma do mapa some embaixo do carro (até ~0,7 s', 'A7 visual')
p = trocar(p, '(<b>npm run smoke:tv-tempo-nuvem-posicao</b> 57/57; contra o cérebro de antes da linha nova a prova quebra, contra o de antes do 1º conserto da legenda reprova 2 e contra o de antes do 2º reprova 1, saída 1 nos três casos)',
  '(<b>npm run smoke:tv-tempo-nuvem-posicao</b> 72/72 em 07/11 02h, depois do conserto que faz a bolinha aparecer antes da 1ª passagem pela chegada; contra o cérebro de antes desse conserto reprova 9 e 11; contra o de antes da linha nova a prova quebra; contra os de antes dos consertos da legenda, com a prova de 57 itens daquela hora, reprova 3 e 1; saída 1 em todos; ao vivo, a bolinha apareceu 2,4 s depois de abrir a tela, contra 70,4 s antes: <b>medicoes-tela/pista-do-mapa/espera-bolinha-*.saida.txt</b>)', 'E2 rodapé')

# ---------------- PAINEL ----------------
j = json.load(open(D + 'painel-p1fast-tvbox-visoes-2307.json', encoding='utf-8'))
qs = {q['id']: q for q in j['perguntas']}
qs[2]['contexto'] = trocar(qs[2]['contexto'], 'e o app mostra duas delas ao mesmo tempo.',
  'e o app usa duas delas, em abas diferentes: a aba Ao vivo mostra «MELHOR» = a melhor de todas, e a aba Freadas compara com a melhor válida.', 'A6 P2')
qs[7]['contexto'] = trocar(qs[7]['contexto'], 'o centro é a linha central oficial que você corrigiu em 17/05 e as pontas são as bordas do asfalto do desenho.',
  'o centro é a linha central do desenho do mapa da TV e as pontas são as bordas do asfalto do desenho. Essa linha é parecida com a que você corrigiu em 17/05, mas não é a mesma: aquela é a do cockpit, e as duas diferem até ~14 m.', 'E1 P7')
j['contexto'] = trocar(j['contexto'], 'a bolinha anda na largura da pista desenhada no mapa,',
  'a bolinha aparece assim que a tela abre e anda na largura da pista desenhada no mapa,', 'painel contexto')

open(D + 'ANEXO-app-tvbox.html', 'w', encoding='utf-8').write(a)
open(D + 'PROPOSTA-app-tvbox.html', 'w', encoding='utf-8').write(p)
json.dump(j, open(D + 'painel-p1fast-tvbox-visoes-2307.json', 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
print('APLICADO: ANEXO 17 trocas · PROPOSTA 3 · painel 3')
