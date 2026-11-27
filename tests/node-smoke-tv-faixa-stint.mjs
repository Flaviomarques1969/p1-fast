// ============================================================================
// node-smoke-tv-faixa-stint.mjs — APP DA APPLE TV: o quadro do Stint NUNCA por cima dos botões das visões (22/11/2026)
//
// Erro achado em 22/11 (foto do simulador no replay da Visão geral): o QuadroStint ficava SOBREPOSTO à faixa dos botões
// (ZStack, alinhado à direita) e, com o 6º botão («Telemetria», 21/11), os botões centrados chegavam embaixo dele — o
// botão Telemetria ficava tampado. O Stint na faixa de baixo é pedido do Flávio (08/11, lista da foto da TV) e fica lá.
//
// O conserto e o que esta catraca prova (lê o código; cada bloco com controle que TEM de reprovar):
//   1. A faixa é uma linha (HStack): botões numa parte, o Stint numa VAGA PRÓPRIA à direita, sem ZStack por cima.
//   2. A vaga tem largura fixa e existe em todas as visões (só o conteúdo depende de «geral») — os botões não pulam de
//      lugar ao trocar de visão.
//   3. Os botões são flexíveis (mín. 120, ideal/máx. 168) e, pela conta, cabem no que sobra ao lado da vaga com o número
//      de visões que o cérebro manda (VISOES de cerebro-tv-visoes.js — a fonte, não uma lista digitada aqui).
// ============================================================================
import { readFileSync } from 'node:fs';

let ok = 0, falha = 0;
const t = (nome, cond, info) => { if (cond) { ok++; console.log('  ok   ' + nome); } else { falha++; console.log('  FALHA ' + nome + (info !== undefined ? ' ' + JSON.stringify(info) : '')); } };
const ler = (p) => readFileSync(new URL('../' + p, import.meta.url), 'utf8');
const RAIZ = ler('ios/p1fast-tv/Sources/TelaVisoes.swift');
const VIS = ler('web/command-box/cerebro/cerebro-tv-visoes.js');

/** o texto da struct FaixaVisoes (até a próxima struct do arquivo) */
const faixaDe = (src) => { const i = src.indexOf('struct FaixaVisoes'); if (i < 0) return '';
  const j = src.indexOf('\nstruct ', i + 10); return src.slice(i, j < 0 ? undefined : j); };
/** o corpo (var body) da faixa, até a função do botão */
const corpoDe = (fx) => { const i = fx.indexOf('var body: some View'), j = fx.indexOf('private func botao'); return i < 0 || j < 0 ? '' : fx.slice(i, j); };
const botaoDe = (fx) => { const i = fx.indexOf('private func botao'); return i < 0 ? '' : fx.slice(i); };

// --- 1 e 2: arranjo -------------------------------------------------------------------------------------------------------
const arranjo = (src) => { const e = [], fx = faixaDe(src), corpo = corpoDe(fx);
  if (!corpo) return ['sem FaixaVisoes/body'];
  if (!/^\s*HStack\(/m.test(corpo.split('\n').slice(1).find((l) => l.trim() && !l.trim().startsWith('//')) || ''))
    e.push('a faixa não começa por uma linha (HStack) — o Stint pode voltar a ser sobreposto');
  if (/ZStack\(alignment: \.trailing\) \{\s*HStack/.test(corpo)) e.push('ZStack com os botões dentro: o Stint por cima da faixa');
  const iSt = corpo.indexOf('QuadroStint('), iBot = corpo.indexOf('ForEach(modelo.visoes');
  if (iSt < 0 || iBot < 0 || iSt < iBot) e.push('o Stint não vem DEPOIS dos botões na linha');
  const m = /static let larguraStint: CGFloat = (\d+(?:\.\d+)?)/.exec(fx);
  if (!m) e.push('sem a largura fixa da vaga (larguraStint)');
  // a vaga: o .frame(width: larguraStint) fecha o bloco que contém o Stint, FORA do «if geral»
  const vaga = /ZStack\(alignment: \.trailing\) \{\s*if modelo\.visao == "geral" \{\s*QuadroStint\([^\n]*\n\s*\}\s*\}\s*\.frame\(width: Self\.larguraStint \* e/.test(corpo);
  if (!vaga) e.push('a vaga do Stint não é fixa (frame da vaga dentro do «if geral» ou ausente)');
  if (/QuadroStint\([^\n]*\)\.frame\(maxWidth/.test(corpo)) e.push('o Stint voltou a se medir sozinho (frame no próprio quadro)');
  return e;
};
t('1-2. faixa em linha: botões + vaga FIXA do Stint à direita, sem sobrepor', arranjo(RAIZ).length === 0, arranjo(RAIZ));
const ANTIGO = `    var body: some View {
        ZStack(alignment: .trailing) {
        HStack(alignment: .center, spacing: 12 * e) {
            ForEach(modelo.visoes, id: \\.id) { v in
                botao(v)
            }
        }
        .frame(maxWidth: .infinity, maxHeight: .infinity, alignment: .center)
            if modelo.visao == "geral" {
                QuadroStint(e: e, plano: modelo.blocos?.plano, q: modelo.blocos?.quadro).frame(maxWidth: 336 * e, alignment: .trailing)
            }
        }
        .focusSection()
    }

    private func botao(`;
const comAntigo = RAIZ.replace(/    var body: some View \{[^]*?    private func botao\(/, ANTIGO);
t('controle: o arranjo de antes (ZStack, Stint por cima) reprova', comAntigo !== RAIZ && arranjo(comAntigo).length > 0, arranjo(comAntigo));
const vagaSoNaGeral = RAIZ.replace(/ZStack\(alignment: \.trailing\) \{\s*if modelo\.visao == "geral" \{\s*(QuadroStint\([^\n]*)\n\s*\}\s*\}\s*\.frame\(width: Self\.larguraStint \* e, alignment: \.trailing\)/,
  'if modelo.visao == "geral" {\n                $1.frame(width: Self.larguraStint * e, alignment: .trailing)\n            }');
t('controle: vaga só na Visão geral (botões pulam ao trocar) reprova', vagaSoNaGeral !== RAIZ && arranjo(vagaSoNaGeral).length > 0, arranjo(vagaSoNaGeral));

// --- 3: os botões cabem ao lado da vaga -----------------------------------------------------------------------------------
// 26/11 (aba Câmbio): a contagem vem da LISTA REAL do cérebro (import do módulo), não de texto casado — o casamento antigo
// (`{ id, nome, tecla }` fechando logo depois da tecla) deixou de contar as visões com a marca comPiloto (Vision e Câmbio) e viu 5 de 7.
const { VISOES } = await import(new URL('../web/command-box/cerebro/cerebro-tv-visoes.js', import.meta.url));
const nVisoes = VISOES.length;
t('controle: a contagem bate com as entradas do registro na fonte (id + tecla de cada uma)',
  nVisoes === (VIS.match(/Object\.freeze\(\{ id: '[a-z]+', nome: '[^']+', tecla: '\d'/g) || []).length, { nVisoes });
const cabem = (src, n) => { const e = [], fx = faixaDe(src), bt = botaoDe(fx), corpo = corpoDe(fx);
  const W = Number((/static let largura: CGFloat = (\d+)/.exec(src) || [])[1]);
  const vaga = Number((/static let larguraStint: CGFloat = (\d+)/.exec(fx) || [])[1]);
  const gap = Number((/HStack\(alignment: \.center, spacing: (\d+) \* e\)/.exec(corpo) || [])[1]);
  const fr = /\.frame\(minWidth: (\d+) \* e, idealWidth: (\d+) \* e, maxWidth: (\d+) \* e\)/.exec(bt);
  if (!W || !vaga || !gap) return ['medidas não achadas', { W, vaga, gap }];
  if (!fr) return ['o botão não é flexível (mín/ideal/máx)'];
  const [mn, id, mx] = fr.slice(1).map(Number);
  if (!(mn < id && id <= mx)) e.push('mín/ideal/máx fora de ordem');
  const ROTULO = 70;   // «VISÕES» 9 pt + folga 6 = ~55 pt; 70 dá margem (conta, não medida)
  const sobra = W - vaga - gap, precisa = ROTULO + n * (mn + gap);
  if (!(n > 0)) e.push('não achei as visões do cérebro');
  if (precisa > sobra) e.push(`com ${n} visões o mínimo (${precisa}) não cabe ao lado da vaga (${sobra})`);
  return e;
};
t(`3. com as ${nVisoes} visões do cérebro os botões cabem ao lado da vaga`, nVisoes >= 6 && cabem(RAIZ, nVisoes).length === 0, cabem(RAIZ, nVisoes));
t('controle: 9 visões não cabem (a conta está viva)', cabem(RAIZ, 9).length > 0, cabem(RAIZ, 9));
const botaoFixo = RAIZ.replace(/\.frame\(minWidth: 120 \* e, idealWidth: 168 \* e, maxWidth: 168 \* e\)/, '.frame(minWidth: 168 * e)');
t('controle: botão com mínimo fixo de 168 (o de antes) reprova', botaoFixo !== RAIZ && cabem(botaoFixo, nVisoes).length > 0, cabem(botaoFixo, nVisoes));

console.log(`\nfaixa do Stint (app da TV): ${ok} ok, ${falha} falha`);
process.exit(falha ? 1 : 0);
