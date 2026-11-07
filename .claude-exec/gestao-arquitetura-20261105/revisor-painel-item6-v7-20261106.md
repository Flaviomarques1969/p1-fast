# Revisor independente — painel p1fast-item6-nuvem-segura-v7-1151 (06/11) — VEREDITO: APROVADO COM AJUSTES
(resumo fiel do relatório do agente; nenhuma senha, PIN ou e-mail escrito aqui). 0 ALTO, 3 MÉDIO, 9 BAIXO. M1/M2/B1–B5 do v6 aplicados
(diff v6×v7). Sigilo v7: senha 0 / e-mail 0 / PIN 0 (controle na LoginView: 3 senhas, 3 e-mails, 5 PINs); JSON embutido = arquivo; node --check ok.

## MÉDIO
M1 P4 evidencia + B consequencia: há 1 sessão do iPhone do dia de pista 31/10 (sessoes 462866a8…, 13:56–18:23 UTC, time c027, status ativa,
   1.618.683 leituras = 32% do total, 5 voltas) que fica no ar nas duas opções. Evidência: «Fora das 56 gravações, o pacote não mexe nas
   leituras do iPhone (5.051.701, de 09/05 a 31/10), 144 voltas e 68 sessões. Quase tudo é antigo, mas 1 sessão do iPhone é do dia de pista
   de 31/10 (1.618.683 leituras, 5 voltas) e fica no ar nas duas opções; se quiser que essas também saiam, escreva na orientação.»
   B: «Nenhuma gravação de pista do notebook fica no ar até a próxima ida à pista (a sessão do iPhone de 31/10 continua lá)…»
M2 P1 prazo/consequência A e B: o app chama ensure_personal_team a cada entrada → conta do aparelho precisa da função nova da obra do item 6
   no ar; pacote do item 6 depende de 3/4/5 publicados antes (PLANO.md:2603); 3–5 PRONTO-ESPERANDO-FRASE; e pela P2 só chegam ao notebook
   depois de fechar o GitHub (A) ou da obra do item 6 (B). Prazo A: «1 a 2 dias de obra + instalação, depois das suas frases — a do item 6
   só vem depois das dos itens 3, 4 e 5, que dependem da pergunta 2 para chegar ao notebook (estimativa)». B: «…até a versão nova estar
   instalada nele — o mesmo caminho da opção A (obra + as suas frases dos itens 3, 4, 5 e 6)». (Ou: se a conta do aparelho puder subir num
   pacote à parte, dizer isso.)
M3 P2-B (e A): a mudança de 30/10 com a senha na entrada automática (6dcb6e724) é ancestral da oficial e dos ramos 3/4/5/6 (merge-base);
   cada ramo tem a senha em 6 arquivos (git grep -l). Tirar numa versão nova não tira do histórico. B: «…com a trava, nada disso sobe ao
   GitHub enquanto a senha atual valer: tirar a senha numa versão nova não basta, porque as versões antigas desses ramos (desde 30/10) vão
   juntas no envio. Na prática, os itens 3, 4 e 5 só chegam ao notebook depois que você trocar a senha (pergunta 1), ou depois de eu refazer
   o histórico desses ramos sem ela.» A: «…levam a senha em mais arquivos (também nas versões antigas), por isso só sobem ao GitHub depois de fechar.»

## BAIXO
b1 P1 evidencia (B2 do v6): notebook buscou em 27/10, 29/10, 30/10, 05/11 (13 relatórios em ~/Projetos/p1fast-ponte-notebook/recebidos);
   GitHub: 29 cópias 27/10, 60 em 29/10, 0 em 30/10, 0 em 05/11. Texto: «Não consegui separar cópias minhas e do notebook. Em 30/10 e 05/11
   o notebook buscou a versão e o GitHub marcou 0 cópias nesses dias — a busca dele parece não contar como cópia; o volume indica robôs…»
b2 P1 evidencia: registro da nuvem vai pelo menos até 22/10 (query_logs). Texto: «No registro da nuvem (que guarda pelo menos desde 22/10),
   nos dias conferidos, nenhuma entrada por senha…»
b3 P1-A porque: «…o que só a senha acrescenta (ler e gravar nas tabelas da equipe e pôr gente no time) fecha no dia da troca; o que já está
   aberto sem senha fecha no segundo passo da obra do item 6.»
b4 P1-B prazo: «o caminho: a medir (eu) + a sua frase para pôr a página no ar; depois 5 min seus».
b5 P1 contexto Bolão: «…(no ar, anotação de 14/06; em 15/06 você decidiu não trocá-la por ser um app não crítico — agora que ela está
   pública, recomendo trocar também lá)» (fonte: memória global project_bolao_do_fam.md:36).
b6 P2 historico: «No painel das 07h25 a trava vinha dentro da pergunta da senha, que você marcou «não fazer» — em cima do meu erro de que a
   senha ainda não estava no GitHub.»
b7 P4 evidencia: «Entre as 56 há também uma 4ª gravação com data de 31/10 (gravada em 05/11 com o relógio atrasado, sem volta), que sai do
   ar nas duas opções; o cálculo de voltas de 31/10 já feito na nuvem (5 voltas) sai todo na B; na A fica o das 3.»
b8 P1-A consequencia: B3 repete a frase anterior → «O risco alto é esse: a senha de administrador valendo esses dias a mais.»
b9 P4 evidencia: «5 resgatadas no próprio dia (uma delas vazia) e 1 montada em 27/06».

## Fora do painel
E-mail da conta aparece no painel respondido 0725, no JSON do v2 e no HTML SUPERADO-v2 (já público na main). Se .claude-perguntas subir com o
GitHub público, o texto sobre onde mais a senha é usada (Bolão, CDAI) vai junto. O revisor avisou que 2 saídas de comando dele mostraram a
senha/e-mail na tela da sessão (máscara incompleta), nada gravado.

## NÃO RECONFERIDO
troca de senha encerra conexões; Daily parada desde 02/11; FT470 Wi-Fi; FT450 grava sozinha; voltas de 31/10 dos itens 3/4; registro de
entradas nos dias não abertos (6 de 22/10–06/11 conferidos); URL da página de recuperação; login do notebook no GitHub; desde quando o
GitHub é público (pista: franquia paga em 05/05 → provavelmente privado em maio); estimativas «1 a 2 dias».
