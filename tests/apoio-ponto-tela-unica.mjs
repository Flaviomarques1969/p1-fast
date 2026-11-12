// apoio-ponto-tela-unica.mjs — RÉGUA ÚNICA da «tela única» da visão Ponto ideal da TV web.
// Ordem do Flávio, 10/11/2026 18h15, ao ver o mapa «Tendência por trecho»: «a função de calor não faz sentido como está
// nem o mapa da pista. pede excluir desta visão ponto ideal de freada. o que vc chama hoje de curva inteira. criando uma
// tela única.» → a visão Ponto ideal é UMA tela (a que nasceu como «Curva inteira»): sem as camadas (Calor | 5 melhores |
// 5 últimas | Ideal teórico), sem o mapa da pista, sem botão para alternar e sem ?curva= no endereço.
//
// Uma régua, duas catracas: node-smoke-tv-curva-inteira.mjs e node-smoke-tv-ponto-ideal.mjs importam daqui.
// A régua lê a FUNÇÃO da visão (de «function htmlPontoIdeal(snap){» até «// ── MOTOR ──»), sem as linhas de comentário:
// peça antiga que segue no arquivo SEM ser chamada pela visão não conta. Devolve a lista do que fura a ordem
// (lista vazia = tela única). Os gráficos da pisada (piGraficoA, piGraficoB) e a tabela (piCartao) antigos NÃO entram
// nesta régua: a resposta dele no painel p1fast-ponto-tela-unica-1832 foi B («Entram na tela única») e, ~19h15, «no
// mesmo padrão gráfico do formato da freada» — as 3 peças entraram REDESENHADAS na coluna do meio da Curva inteira
// (web/command-box/curva-inteira-tela.js), e quem as mede é a seção 10 de node-smoke-tv-curva-inteira.mjs.
// 10/11 ~21h45, ao ver a tela única: «ficou faltando o botão dos últimos 5 passagens e as 5 melhores passagens com a
// possibilidade de aplicar os dois. sendo que nos último 5 sempre fica a referência da melhor passagem.» → os botões
// «5 melhores» e «5 últimas» VOLTAM, ao lado das curvas, desenhados por botoesDasVoltas (curva-inteira-tela.js, atributo
// data-ci-modo); Calor e Ideal teórico seguem fora. A régua cobra que a visão os traga (a regra deles é medida na seção 10).
// 11/11 ~23h (TROCA DE QUADROS: «o formato da freada com o play, a rolagem e as passagens vão para a Frenagem; os gráficos
// de ponto vêm para o Ponto ideal») → a visão termina na grade NOVA (htmlPontoIdealGrade, um caminho só) e NÃO chama mais
// o formato da freada (htmlCurvaInteira) nem o PLAY (botaoPlay): os dois moram na Frenagem (cobrados em curva-play).

const INICIO = 'function htmlPontoIdeal(snap){', FIM = '// ── MOTOR ──';

// o código da função da visão, sem as linhas que são só comentário; null quando a função não é achada
export function funcaoDaVisaoPonto(src) {
  const a = src.indexOf(INICIO), b = a < 0 ? -1 : src.indexOf(FIM, a);
  if (a < 0 || b < 0) return null;
  return src.slice(a, b).split('\n').filter(l => !/^\s*\/\//.test(l)).join('\n');
}

export function telaUnicaDoPonto(src) {
  const f = funcaoDaVisaoPonto(src);
  if (f == null) return ['não achei a função da visão Ponto ideal (htmlPontoIdeal … ── MOTOR ──)'];
  const e = [];
  if (/data-pi-modo/.test(f)) e.push('a visão ainda oferece as camadas (Calor | 5 melhores | 5 últimas | Ideal teórico)');
  if (!/botoesDasVoltas\(\s*ciModo\s*\)/.test(f) || !/modo:\s*ciModo/.test(f)) e.push('a visão perdeu os botões «5 melhores» e «5 últimas» (ordem de 10/11 ~21h45) ou não os repassa à tela');
  if (/piMapa\s*\(/.test(f) || /pix-mapa/.test(f)) e.push('a visão ainda desenha o mapa da pista');
  if (/data-pi-curva|curva-botao/.test(f)) e.push('a visão ainda tem o botão «Curva inteira» (tela única não alterna)');
  if (/curvaNaUrl|curvaLigada/.test(src) || /\.get\(\s*['"]curva['"]\s*\)/.test(src)) e.push('a tela ainda depende de ?curva= no endereço');
  const chamadas = (f.match(/htmlPontoIdealGrade\s*\(/g) || []).length;
  if (chamadas !== 1 || !/return h \+ htmlPontoIdealGrade\(/.test(f)) e.push('a visão não termina na grade do Ponto ideal por um caminho só (' + chamadas + ' chamada(s) de htmlPontoIdealGrade)');
  if (/htmlCurvaInteira\s*\(/.test(f)) e.push('a visão voltou a desenhar o formato da freada (htmlCurvaInteira) — ele foi para a Frenagem (11/11 ~23h)');
  if (/botaoPlay\s*\(/.test(f)) e.push('a visão voltou a ter o PLAY — ele foi com o formato da freada para a Frenagem (11/11 ~23h)');
  return e;
}

// para os CONTROLES das catracas: devolve a fonte com um trecho plantado DENTRO da função da visão, logo antes de a tela
// buscar a página e a Frenagem; null quando o ponto de plantio não existe exatamente uma vez (a catraca reprova o controle)
const ANCORA = '      var FD = origem ? fontesDoPontoDoDia(P) : null;';
export function plantarNaVisaoPonto(src, trecho) {
  return src.split(ANCORA).length === 2 ? src.replace(ANCORA, trecho + '\n' + ANCORA) : null;
}
