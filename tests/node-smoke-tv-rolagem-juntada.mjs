// node-smoke-tv-rolagem-juntada.mjs — CATRACA do quadro «Rolagem · onde focar» JUNTADO com «Tempo do trecho por fase» (11/11/2026).
// Pedido do Flávio (~19h48) e painel p1fast-juntar-rolagem-fases-1950: item 1 = A (ranking das curvas em cima; a curva MARCADA
// abre embaixo, no mesmo quadro, as voltas dela com a barra de fases e «custou X de Y s»; só voltas VÁLIDAS, as mesmas do
// ranking) · item 2 = A (o gráfico de fases FICA na Frenagem e troca «rolou X s» por «custou X de Y s»).
// Conta: web/command-box/cerebro/cerebro-frenagem-trecho.js (rankingRolagem → porCurva[].voltas) · desenho web:
// web/command-box/curva-inteira-tela.js (voltasDaCurva, data-ci="rol-voltas") · Frenagem web: _design-reference/
// mockup-command-box-vista-piloto.html (frFases) · app: CurvaInteira.swift (Rolagem.Volta), TelaPontoIdeal.swift (VoltasDaCurva),
// TelaFrenagem.swift (Fases) · pacote do app: ios/p1fast-tv/Resources/cerebro-tv.js.
// Gravação REAL de 31/10 11h19 pelo MESMO caminho da tela do replay. Offline.
// A RÉGUA SAI DA FONTE: as voltas de cada curva são refeitas aqui das PASSAGENS da Frenagem (válida, freou, rolagem que custa
// medida), em ordem de volta; custou/de = rolagemCustaS/rolagemS; fases = as da passagem. A tela mostra o que o pacote manda.
// CONTROLES (a régua tem de REPROVAR): volta inválida entrando no bloco, o total no lugar do custo, bloco sem curva marcada,
// pacote do app de antes (commit 978291a7d) sem as voltas, Frenagem de antes escrevendo «rolou».
import { readFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { gunzipSync } from 'node:zlib';
import { criarFrenagemDaSessao, criarPontoIdealDaSessao } from '../web/command-box/cerebro/cerebro-tv-visoes.js';
import { criarCerebroGpsTv } from '../web/command-box/cerebro/cerebro-gps-tv.js';
import { carregarSessaoReplay } from '../web/command-box/replay-tv.js';
import { indexarSessao } from '../web/command-box/cerebro/cerebro-replay.js';
import { analisarCurvaInteira } from '../web/command-box/cerebro/cerebro-curva-inteira.js';
import { htmlCurvaInteira, VOLTAS_NA_ROLAGEM } from '../web/command-box/curva-inteira-tela.js';

let ok = 0, fail = 0;
const t = (nome, cond, extra) => { if (cond) { ok++; console.log('  ok ', nome); } else { fail++; console.log('  FAIL', nome, extra !== undefined ? JSON.stringify(extra) : ''); } };
const raiz = new URL('../', import.meta.url);
const ler = (p) => readFileSync(new URL(p, raiz), 'utf8');
const TELA_APP = ler('ios/p1fast-tv/Sources/TelaPontoIdeal.swift');
const git = (ref) => { try { return execFileSync('git', ['show', ref], { cwd: new URL('.', raiz), encoding: 'utf8', maxBuffer: 64 << 20 }); } catch { return ''; } };

// ── a gravação de 31/10 pelo caminho da tela do replay ──
const partes = JSON.parse(gunzipSync(readFileSync(new URL('web/command-box/fixtures/volta-sozinha-2026-10-31/sessao-2026-10-31T14-19-34-408.json.gz', raiz))).toString('utf8'));
const linhas = [];
for (const r of [...partes].sort((a, b) => a.parte - b.parte)) {
  if (!r || r.parte === 0) continue;
  const a = typeof r.amostras === 'string' ? JSON.parse(r.amostras) : r.amostras;
  if (Array.isArray(a)) linhas.push(...a);
}
const { pontos } = await carregarSessaoReplay('sessao-2026-10-31T14-19-34-408', { baixarSessao: async () => linhas });
const si = indexarSessao(pontos, () => criarCerebroGpsTv({ guardarVoltas: true, guardarPontos: true })).sessaoInteira;
const casaF = criarFrenagemDaSessao(), casaP = criarPontoIdealDaSessao(casaF);
const P = casaP.ler(si.cerebro, si.snap), FR = casaF.ler(si.cerebro, si.snap), pagina = casaF.pagina();
const C = analisarCurvaInteira(pagina, FR, P);
const RL = C.rolagem;

// a régua: as voltas que a FONTE (passagens da Frenagem) manda existir em cada curva
const esperado = (i) => {
  const tr = FR.trechos.find(x => x.i === i);
  return tr.passagens.filter(p => p.valida && p.freou && p.rolagemCustaS != null).sort((a, b) => a.volta - b.volta)
    .map(p => ({ volta: p.volta, custaS: p.rolagemCustaS, totalS: p.rolagemS, fases: p.fases || null }));
};
/** problemas do bloco de voltas de um pacote contra a fonte (lista vazia = nenhum) */
const conferir = (R) => {
  const erros = [];
  for (const c of R.porCurva) {
    const e = esperado(c.i), v = c.voltas || [];
    if (e.length !== v.length) { erros.push(c.nome + ': ' + v.length + ' voltas × ' + e.length + ' na fonte'); continue; }
    e.forEach((x, k) => {
      const y = v[k];
      if (y.volta !== x.volta || y.custaS !== x.custaS || y.totalS !== x.totalS || JSON.stringify(y.fases) !== JSON.stringify(x.fases)) erros.push(c.nome + ' V' + x.volta + ': ' + JSON.stringify(y));
    });
  }
  return erros;
};
/** as linhas do bloco no HTML: [{ volta, custou, de, semFases }] e a curva do bloco */
const lerBloco = (html) => {
  const b = html.match(/data-ci="rol-voltas" data-ci-rol-voltas-curva="(\d+)" data-ci-rol-voltas-n="(\d+)"/);
  const lin = [...html.matchAll(/data-ci-rol-volta="(\d+)">V\d+<\/span><span class="cif-rv-b">(<em data-ci="rol-volta-sem-fases">)?[\s\S]*?data-ci-rol-custou="([\d.]+)" data-ci-rol-de="([\d.]+)"/g)]
    .map(m => ({ volta: +m[1], semFases: !!m[2], custou: +m[3], de: +m[4] }));
  return { curva: b ? +b[1] : null, n: b ? +b[2] : null, lin };
};

console.log('1. a conta (cérebro) na gravação real');
t('a régua mede de verdade: ranking com 7 curvas e voltas em todas (não é verde por cegueira)', RL && RL.porCurva.length === 7 && RL.porCurva.every(c => esperado(c.i).length >= 2), RL && RL.porCurva.map(c => esperado(c.i).length));
const erros = conferir(RL);
t('voltas de cada curva = as passagens VÁLIDAS que frearam com rolagem medida, em ordem de volta; custou/de/fases = os da passagem', erros.length === 0, erros.slice(0, 5));
t('as voltas são as MESMAS da mediana do ranking (n = quantidade de voltas)', RL.porCurva.every(c => (c.voltas || []).length === c.n), RL.porCurva.map(c => [c.n, (c.voltas || []).length]));
t('só a volta mais recente leva «ultima» e é a mesma de c.ultima', RL.porCurva.every(c => { const u = (c.voltas || []).filter(v => v.ultima); return u.length === 1 && u[0].volta === c.ultima.volta; }));
const c01 = RL.porCurva.find(c => c.nome === 'CURVA 01');
const v01 = (c01.voltas || []).map(v => [v.volta, v.custaS, v.totalS, !!v.fases]);
t('Curva 01 de 31/10: V1 custou 0,35 de 0,68 (sem fases) · V2 0,25 de 0,80 · V3 1,60 de 1,60 · V4 inválida fora', JSON.stringify(v01) === JSON.stringify([[1, 0.35, 0.68, false], [2, 0.25, 0.8, true], [3, 1.6, 1.6, true]]), v01);

console.log('2. a tela do navegador (quadro juntado)');
const iC01 = C.trechos.findIndex(x => x.i === c01.i);
const html = htmlCurvaInteira(C, iC01, {});
const B = lerBloco(html);
t('a curva marcada (01) abre o bloco das voltas dentro do quadro da rolagem', B.curva === c01.i && html.indexOf('data-ci="rol-voltas"') > html.indexOf('data-ci="rol-linhas"') && html.indexOf('data-ci="rol-voltas"') < html.indexOf('data-ci="rol-nota"'), B);
t('uma linha por volta da fonte, com custou/de do pacote', JSON.stringify(B.lin.map(l => [l.volta, l.custou, l.de])) === JSON.stringify(esperado(c01.i).map(v => [v.volta, v.custaS, v.totalS])), B.lin);
t('volta sem fases medidas aparece com o aviso no lugar da barra (V1); as outras com a barra de 5 fases', B.lin.find(l => l.volta === 1)?.semFases === true && B.lin.filter(l => l.volta !== 1).every(l => !l.semFases)
  && /data-ci-rol-volta="2">V2<\/span><span class="cif-rv-b"><i class="chegando"[\s\S]*?class="pressao"[\s\S]*?class="trail"[\s\S]*?class="rolagem"[\s\S]*?class="acelerando"/.test(html), B.lin);
t('o texto é «custou X de Y s» com 2 casas e a cor do nível', /custou <b>0,25<\/b> de 0,80 s/.test(html) && /custou <b>1,60<\/b> de 1,60 s/.test(html));
// cada curva marcada abre o SEU bloco
const porCurva = C.trechos.map((tr, k) => [tr.i, lerBloco(htmlCurvaInteira(C, k, {})).curva]);
t('em cada uma das 7 curvas o bloco é o da curva marcada', porCurva.every(([i, b]) => i === b), porCurva);
// dia longo: só as VOLTAS_NA_ROLAGEM mais recentes, e o título diz quantas
const L = structuredClone(C), cl = L.rolagem.porCurva.find(c => c.i === c01.i);
cl.voltas = Array.from({ length: 9 }, (_, k) => ({ ...c01.voltas[2], volta: k + 1, ultima: k === 8 }));
const BL = lerBloco(htmlCurvaInteira(L, iC01, {})), hL = htmlCurvaInteira(L, iC01, {});
t('dia longo (9 voltas): ' + VOLTAS_NA_ROLAGEM + ' últimas na tela e o título diz «' + VOLTAS_NA_ROLAGEM + ' últimas de 9»', BL.lin.map(l => l.volta).join() === '7,8,9' && hL.includes('data-ci="rol-voltas-corte">· 3<span class="cif-x4"> últimas</span> de 9</em>'), BL.lin.map(l => l.volta));
// dia longo: o aviso do corte toma o lugar da legenda das fases (medido 11/11 no Chrome sem janela: com a legenda o nome
// «RETA OPOSTA» virava «RE…» na TV 16:9); com até 3 voltas a legenda fica
t('dia longo: título com a marca «corte» e o CSS esconde a legenda nele; dia curto sem a marca (legenda visível)',
  hL.includes('<div class="cif-rv-t corte">') && hL.includes('.cif-rv-t.corte .cif-rv-k{display:none}') && html.includes('<div class="cif-rv-t"><span class="cif-rot cif-rv-n">') && html.includes('data-ci-fase="pressao"'));
t('app: no dia longo a legenda das fases sai e o título leva «· 3 DE 29»', TELA_APP.includes('if vs.count <= mostra.count { legendaFases()') && TELA_APP.includes('let corte: String = n > m ? "  · \\(m) DE \\(n)" : ""'));
// CONTROLES
const I = structuredClone(RL), inv = FR.trechos.find(x => x.i === c01.i).passagens.find(p => !p.valida && p.rolagemCustaS != null);
I.porCurva.find(c => c.i === c01.i).voltas.push({ volta: inv.volta, custaS: inv.rolagemCustaS, totalS: inv.rolagemS, fases: inv.fases });
t('CONTROLE: volta inválida (V' + inv.volta + ') entrando no bloco é acusada', conferir(I).length > 0);
const T = structuredClone(RL); T.porCurva.find(c => c.i === c01.i).voltas.forEach(v => { v.custaS = v.totalS; });
t('CONTROLE: o total no lugar do custo é acusado', conferir(T).length > 0);
const S = structuredClone(C); S.rolagem.porCurva = S.rolagem.porCurva.filter(c => c.i !== c01.i);
t('CONTROLE: curva marcada fora do ranking → sem bloco (a régua não acha curva)', lerBloco(htmlCurvaInteira(S, iC01, {})).curva === null && !htmlCurvaInteira(S, iC01, {}).includes('class="cif cif-b com-voltas"'));
t('…e com a curva no ranking o quadro ganha a marca com-voltas (o controle acima não é cego)', html.includes('class="cif cif-b com-voltas"'));

console.log('3. a Frenagem (gráfico de fases fica e escreve «custou X de Y s»)');
const mk = ler('_design-reference/mockup-command-box-vista-piloto.html');
t('mockup frFases: «custou» com rolagemCustaS e rolagemS, 2 casas', mk.includes("'custou ' + numBR(p.rolagemCustaS, 2) + ' de ' + numBR(p.rolagemS, 2) + ' s'"));
t('mockup frFases: coluna do texto alargada para caber (TXT = 304)', /function frFases\(t, F, sel\)\{[\s\S]{0,400}TXT = 304;/.test(mk));
const mkAntes = git('978291a7d:_design-reference/mockup-command-box-vista-piloto.html');
t('CONTROLE: a Frenagem de antes (978291a7d) escrevia «rolou» e não «custou»', mkAntes.length > 100000 && mkAntes.includes("'\">rolou ' + numBR(p.rolagemS, 1)") && !mkAntes.includes("'custou ' + numBR(p.rolagemCustaS"));

console.log('4. o app da Apple TV');
const sw = ler('ios/p1fast-tv/Sources/CurvaInteira.swift'), tela = ler('ios/p1fast-tv/Sources/TelaPontoIdeal.swift'), fr = ler('ios/p1fast-tv/Sources/TelaFrenagem.swift');
t('CurvaInteira.swift decodifica as voltas da curva (opcional, com as fases da Frenagem)', /struct Volta: Decodable \{ let volta: Int; let custaS: Double\?; let totalS: Double\?; let nivel: String\?; let intensidadeG: Double\?; let fases: Fases\?; let ultima: Bool\? \}/.test(sw) && sw.includes('struct Fases: Decodable { let chegando: Double?; let pressao: Double?; let trail: Double?; let rolagem: Double?; let acelerando: Double? }') && sw.includes('let ultima: Ult?; let voltas: [Volta]? }'));
const nApp = +(tela.match(/private let VOLTAS_NA_ROLAGEM = (\d+)/) || [])[1];
t('TelaPontoIdeal: bloco VoltasDaCurva da curva marcada, com o mesmo corte da web (' + VOLTAS_NA_ROLAGEM + ')', /if let marcada \{ VoltasDaCurva\(c: marcada, k: k(, linha: voltasLinha, barra: voltasBarra)?(, melhorV: melhorV, analisadaV: analisada)?\) \}/.test(tela) && nApp === VOLTAS_NA_ROLAGEM, nApp);
t('TelaPontoIdeal: «custou X de Y s» com 2 casas e a barra de 5 fases', tela.includes('Text(n(v.custaS ?? 0, 2)).font(mono(12.5 * k, .bold))') && tela.includes('Text(" de " + n(v.totalS ?? 0, 2) + " s")') && tela.includes('custou(v)') && /\(f\.chegando, FASE\.chegando[\s\S]{0,200}\(f\.acelerando, FASE\.acel/.test(tela));
t('TelaFrenagem: «custou X de Y s» (2 casas) e coluna do texto 304', fr.includes('"custou " + numBR(p.rolagemCustaS, casas: 2) + " de " + numBR(p.rolagemS, casas: 2) + " s"') && fr.includes('TXT: CGFloat = 304'));
const pac = ler('ios/p1fast-tv/Resources/cerebro-tv.js');
// o empacotador reformata o código (uma propriedade por linha): a régua aceita qualquer espaço entre as duas
const VOLTAS_NO_PACOTE = /custaS: p\.rolagemCustaS,\s*totalS: p\.rolagemS/;
t('o pacote do cérebro do app leva as voltas do ranking', VOLTAS_NO_PACOTE.test(pac));
const pacAntes = git('978291a7d:ios/p1fast-tv/Resources/cerebro-tv.js');
t('CONTROLE: o pacote do app de antes (978291a7d) não tem as voltas', pacAntes.length > 100000 && !VOLTAS_NO_PACOTE.test(pacAntes), pacAntes.length);

console.log(`\n${ok} ok, ${fail} falha`);
process.exit(fail ? 1 : 0);
