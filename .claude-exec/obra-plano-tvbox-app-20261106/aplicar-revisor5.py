# aplicar-revisor5.py — aplica os 2 ERROS + 6 AJUSTES do REVISOR-5 (07/11 02h3x) nos textos da obra.
# Cada troca exige achar o trecho EXATAMENTE 1 vez; senão para sem gravar nada. Rodar da raiz da worktree.
import json, sys
D = '.claude-exec/obra-plano-tvbox-app-20261106/'
def trocar(txt, velho, novo, nome):
    n = txt.count(velho)
    if n != 1: sys.exit(f'PAROU: «{nome}» achado {n} vezes')
    return txt.replace(velho, novo)

a = open(D + 'ANEXO-app-tvbox.html', encoding='utf-8').read()
a = trocar(a, 'a TV aberta no meio da volta ficou 70,4 s em «aguardando o carro na pista»; depois, a bolinha apareceu 2,4 s depois de abrir a tela, já na 1ª leitura, com o carro ainda antes da chegada',
  'a TV aberta no meio da volta ficou ~91 s desde a carga em «aguardando o carro na pista» (estimativa: 70,4 s medidos, a partir de 21 s depois da carga); depois, numa aba recém-aberta, a bolinha já estava na tela na 1ª leitura (em até 2,4 s da carga), com o carro ainda antes da chegada; numa 2ª aba, em endereço novo, também na 1ª leitura (em até 7,8 s; anotado na <code>FICHA.md</code> da obra, sem arquivo de saída)', 'E1 texto 1b')
a = trocar(a, 'antes do conserto: 70,4 s em «aguardando o carro na pista» (349 leituras) · depois: bolinha 2,4 s após abrir, na 1ª leitura, sem volta em curso · numa 2ª aba, em endereço novo: bolinha na 1ª leitura',
  'antes do conserto: ~91 s desde a carga em «aguardando o carro na pista» (estimativa: 70,4 s medidos a partir de 21 s depois da carga, 349 leituras) · depois: bolinha na 1ª leitura, em até 2,4 s da carga, sem volta em curso · numa 2ª aba, em endereço novo: bolinha na 1ª leitura, em até 7,8 s (anotado na <code>FICHA.md</code>, sem arquivo de saída)', 'E1 tabela')
a = trocar(a, 'chamado em <code>:535</code>', 'chamado em <code>:552</code>', 'E2 linha')
a = trocar(a, '(<code>medicoes-tela/pista-do-mapa/comparar-track-x-1705.saida.txt</code>) e as pontas são as bordas do asfalto do desenho',
  '(<code>medicoes-tela/pista-do-mapa/comparar-track-x-1705.saida.txt</code>). As pontas da pílula são as bordas do asfalto do desenho', 'A1 frase')
a = trocar(a, 'gravação, voltas 2 e 3: mediana 0,03 da meia largura (0,3 u, ~0,5 m) · p90 0,08 a 0,09 · ao vivo: mediana 2,5 a 2,8% da pílula, ≈0,9 a 1,0 m (estimativa: % × 22 u × 1,59 m)',
  'voltas normais da gravação (2 e 3): mediana 0,03 da meia largura (0,3 u, ~0,5 m) · p90 0,08 a 0,09 · volta de box da gravação (4): mediana 0,046 (≈0,8 m) · ao vivo, em medições que pegaram voltas de entrada e saída do box: mediana 2,5 a 2,8% da pílula, ≈0,9 a 1,0 m (estimativa: % × 22 u × 1,59 m)', 'A5 tabela')
a = trocar(a, 'a diferença típica é ~0,5 m na gravação e ~0,9 a 1,0 m ao vivo (estimativa), as duas no tamanho do leque',
  'a diferença típica é ~0,5 m nas voltas normais da gravação (2 e 3) e ~0,8 a 1,0 m nas voltas de entrada e saída do box, na gravação e ao vivo (estimativa), as duas até o tamanho do leque', 'A5 texto')
a = trocar(a, '(medido ao vivo: 5,0 por segundo)',
  '(medido ao vivo: 5,0 por segundo em 30 s na pista; 4,0 e 3,9 nas medições de 6 min, que incluem o tempo no box)', 'A6 taxa')

p = open(D + 'PROPOSTA-app-tvbox.html', encoding='utf-8').read()
p = trocar(p, 'ao vivo, a bolinha apareceu 2,4 s depois de abrir a tela, contra 70,4 s antes:',
  'ao vivo, numa aba recém-aberta, a bolinha já estava na tela 2,4 s depois da carga; antes do conserto, ficava ~91 s em «aguardando» (estimativa: a medição começou 21 s depois de a aba abrir e esperou mais 70,4 s):', 'E1 rodapé')
p = trocar(p, '(21.026 pontos, 14 min, 4 voltas), sem nuvem e sem a Apple TV.',
  '(21.026 pontos, 14 min, 4 voltas), sem a Apple TV; as medições ao vivo de 07/11 passaram pelo canal de TESTE da nuvem, nenhuma pelo de produção.', 'A2 nuvem')
p = trocar(p, 'e a bolinha aparecendo assim que a tela abre)',
  'e a bolinha aparecendo assim que a tela recebe o carro na pista, sem esperar a chegada)', 'A3 PROPOSTA')

j = open(D + 'painel-p1fast-tvbox-visoes-2307.json', encoding='utf-8').read()
j = trocar(j, 'a bolinha aparece assim que a tela abre e anda',
  'a bolinha aparece assim que a tela recebe o carro na pista, sem esperar a chegada, e anda', 'A3 painel')
json.loads(j)

open(D + 'ANEXO-app-tvbox.html', 'w', encoding='utf-8').write(a)
open(D + 'PROPOSTA-app-tvbox.html', 'w', encoding='utf-8').write(p)
open(D + 'painel-p1fast-tvbox-visoes-2307.json', 'w', encoding='utf-8').write(j)
print('OK: ANEXO 7 trocas, PROPOSTA 3, painel 1; JSON válido')
