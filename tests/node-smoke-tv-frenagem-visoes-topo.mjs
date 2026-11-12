// ============================================================================
// node-smoke-tv-frenagem-visoes-topo.mjs — FRENAGEM: visões em cima, voltas embaixo (Flávio 12/11 ~10h12, captura da TV web)
//
// Pedido: (1) os botões das visões sobem para a linha de cima da Frenagem, logo depois do PLAY, sem o rótulo «VISÕES»;
// (2) sai a legenda melhor tempo / melhor saída; (3) a linha «VOLTA ANALISADA» + barrinhas desce para o pé (onde ficava a
// faixa das visões), 60% maior, com o rótulo + a volta num objeto de largura FIXA e as barrinhas no resto; (4) o selo
// AO VIVO/REPLAY menor, combinando com as pílulas, na mesma linha de cima.
//
// O que prova (web = fonte, app = espelho), cada bloco com controle (um caso que TEM de reprovar):
//   1. Web: ordem do topo (trechos → PLAY → visões → vaga do selo), sem rótulo, sem legenda, voltas DEPOIS da grade;
//      a faixa de baixo some só quando as visões estão no topo; o selo encosta na vaga; o clique da pílula troca a visão.
//   2. Geometria: a visão da Frenagem cresce até o fim da faixa que saiu (720 + 48 ÷ 1,05694 = 765,4; topo no mesmo lugar).
//   3. App: TelaRaiz sem a faixa na Frenagem (quadro + 48), pílulas ao lado do selo compacto, canto medido somando as duas;
//      TelaFrenagem com 765,4 de altura, grade 623 pela conta, voltas no pé.
// ============================================================================
import { readFileSync } from 'node:fs';

let ok = 0, falha = 0;
const t = (nome, cond, info) => { if (cond) { ok++; console.log('  ok   ' + nome); } else { falha++; console.log('  FALHA ' + nome + (info !== undefined ? ' ' + JSON.stringify(info) : '')); } };
const ler = (p) => readFileSync(new URL('../' + p, import.meta.url), 'utf8');
const MOCK = ler('_design-reference/mockup-command-box-vista-piloto.html');
const RAIZ = ler('ios/p1fast-tv/Sources/TelaVisoes.swift');
const FREN = ler('ios/p1fast-tv/Sources/TelaFrenagem.swift');
const REP = ler('ios/p1fast-tv/Sources/TelaReplay.swift');

/** o corpo de uma função JS do mockup (da assinatura até a próxima `    function ` no mesmo nível) */
const funcao = (src, nome) => { const i = src.indexOf('    function ' + nome); if (i < 0) return '';
  const j = src.indexOf('\n    function ', i + 10); return src.slice(i, j < 0 ? i + 6000 : j); };

// --- 1. web --------------------------------------------------------------------------------------------------------------
const web = (mock) => { const e = [], hf = funcao(mock, 'htmlFrenagem'), pin = funcao(mock, 'pintar(forcar)');   // a pintar() das visões da TV (o arquivo tem outras pintar() de outras camadas)
  if (!hf) return ['sem htmlFrenagem'];
  const iPlay = hf.indexOf('botaoPlay(PGf, CIf, iC)'), iVis = hf.indexOf('data-frx="visoes"'), iVaga = hf.indexOf('data-frx="selo-vaga"');
  const iGrade = hf.indexOf('data-frx="grade"'), iVoltas = hf.indexOf('data-frx="voltas"');
  if (!(iPlay > 0 && iVis > iPlay && iVaga > iVis)) e.push('o topo não é trechos → PLAY → visões → vaga do selo');
  if (!(iGrade > 0 && iVoltas > iGrade)) e.push('a linha das voltas não está DEPOIS da grade (no pé)');
  if (!/VISOES\.map\(function\(v\)\{[^]*?data-visao="' \+ v\.id/.test(hf)) e.push('as pílulas não vêm da lista VISOES do cérebro');
  if (/>Visões</i.test(hf)) e.push('o rótulo «Visões» voltou para o topo');
  if (/frx-leg|melhor tempo no trecho/.test(hf)) e.push('a legenda melhor tempo/melhor saída voltou');
  if (!/data-frx="volta-obj"/.test(hf)) e.push('sem o objeto fixo «Volta analisada» + volta');
  if (!/raiz\.classList\.toggle\('tv-visao-frenagem', visao === 'frenagem' && !!painel\.querySelector\('\[data-frx="visoes"\]'\)\)/.test(pin))
    e.push('a faixa de baixo some sem as visões no topo (ou não some)');
  if (!/posicionarSelo\(\);/.test(pin) || !/function posicionarSelo\(\)/.test(mock)) e.push('o selo não encosta na vaga');
  if (!/var bvi = ev\.target\.closest\('\[data-visao\]'\); if\(bvi\)\{ ir\(bvi\.getAttribute\('data-visao'\)\); return; \}/.test(mock)) e.push('a pílula não troca a visão');
  if (!/html\.modo-tv\.pv-arranjo\.tv-visao-frenagem \.tv-visoes\{display:none!important;\}/.test(mock)) e.push('a faixa de baixo não some na Frenagem');
  if (!/\.frx-vobj\{flex:none;width:520px/.test(mock)) e.push('o objeto da volta sem largura fixa');
  return e; };
t('web: visões depois do PLAY, vaga do selo no fim, voltas no pé, sem rótulo nem legenda; selo e clique ligados', web(MOCK).length === 0, web(MOCK));
t('controle: as voltas de volta no alto (antes da grade) reprova', web(MOCK.replace(`h += '<div class="frx-grade3" data-frx="grade">'`,
  `h += '<div class="frx-voltas" data-frx="voltas"></div><div class="frx-grade3" data-frx="grade">'`)).length > 0);
t('controle: a faixa de baixo sumindo sem conferir as visões no topo reprova', web(MOCK.replace(` && !!painel.querySelector('[data-frx="visoes"]')`, '')).length > 0);
t('controle: a legenda de volta reprova', web(MOCK.replace(`h += '<div class="frx-voltas" data-frx="voltas">`, `h += '<span class="frx-leg">melhor tempo no trecho</span><div class="frx-voltas" data-frx="voltas">`)).length > 0);

// --- 2. geometria --------------------------------------------------------------------------------------------------------
const geo = (mock, fren) => { const e = [];
  const m = mock.match(/tv-visao-frenagem \.tv-visao\{height:([\d.]+)px;top:calc\(var\(--tv-cy,50%\) \+ ([\d.]+)px \* var\(--tv-escala,1\)\)/);
  const a = fren.match(/static let altura: CGFloat = ([\d.]+)/), g = fren.match(/private let ALTURA_GRADE: CGFloat = (\d+)/);
  if (!m) return ['web sem a altura/topo da visão da Frenagem'];
  const H = +m[1], dy = +m[2], S = 1.05694;
  // a caixa começa onde começava (cy − 360·1,05694·e = cy − 380,5·e) e termina no fim da faixa que saiu (cy + 386,5·e + 42·e)
  if (Math.abs((dy - H * S / 2) - (-720 * S / 2)) > 0.6) e.push('o alto da visão mudou de lugar: ' + (dy - H * S / 2).toFixed(1));
  if (Math.abs((dy + H * S / 2) - (386.5 + 42)) > 0.6) e.push('o pé da visão não é o fim da faixa: ' + (dy + H * S / 2).toFixed(1));
  if (!a || +a[1] !== H) e.push('app com altura ' + (a && a[1]) + ' ≠ web ' + H);
  // app: quadro 761 + 48 = 809 na escala e; 809 / 1,05694 = a altura do desenho
  if (Math.abs((761 + 48) / S - H) > 0.6) e.push('765,4 ≠ (761 + 48) ÷ 1,05694');
  if (!g || +g[1] !== Math.floor(H - 24 - 38 - 8 - 8 - 44.8 - 19)) e.push('ALTURA_GRADE ' + (g && g[1]) + ' ≠ conta ' + Math.floor(H - 24 - 38 - 8 - 8 - 44.8 - 19));
  return e; };
t('geometria: a Frenagem cresce até o fim da faixa que saiu (765,4), o alto no mesmo lugar, web = app, grade pela conta', geo(MOCK, FREN).length === 0, geo(MOCK, FREN));
t('controle: altura sem a faixa (720) reprova', geo(MOCK.replace('.tv-visao{height:765.4px;', '.tv-visao{height:720px;'), FREN).length > 0);
t('controle: grade fora da conta (598) reprova', geo(MOCK, FREN.replace('ALTURA_GRADE: CGFloat = 623', 'ALTURA_GRADE: CGFloat = 598')).length > 0);

// --- 3. app --------------------------------------------------------------------------------------------------------------
const app = (raiz, fren, rep) => { const e = [];
  if (!/let naFrenagem = modelo\.visao == "frenagem"/.test(raiz)) e.push('TelaRaiz não sabe que está na Frenagem');
  if (!/let hv = naFrenagem \? hq \+ 48 \* e : hq/.test(raiz)) e.push('o quadro da Frenagem não cresce 48 (a faixa)');
  if (!/if !naFrenagem \{\s*FaixaVisoes\(modelo: modelo, e: e\)/.test(raiz)) e.push('a faixa de baixo não sai na Frenagem');
  if (!/if naFrenagem \{\s*PilulasVisoes\(modelo: modelo, k: kF\)[\s\S]{0,200}LarguraDasPilulas[\s\S]{0,200}BotaoDoSelo\(modelo: modelo\)/.test(raiz)) e.push('as pílulas não moram ao lado do selo');
  if (!/larguraDasPilulas \+ 6 \* kF/.test(raiz)) e.push('o canto não soma as pílulas');
  if (!/\.defaultFocus\(\$foco, modelo\.visao\)/.test((raiz.match(/struct PilulasVisoes[\s\S]*?\n\}\n/) || [''])[0])) e.push('o foco das pílulas não nasce na visão aberta');
  if (!/\.environment\(\\\.seloCompacto, naFrenagem \? kF : 0\)/.test(raiz) || !/SeloCurto\(selo: modelo\.quadro\?\.selo, compacto: compacto\)/.test(rep)) e.push('o selo não fica compacto na Frenagem');
  if (/Text\("VISÕES"\)/.test((raiz.match(/struct PilulasVisoes[\s\S]*?\n\}\n/) || [''])[0])) e.push('as pílulas com o rótulo «VISÕES»');
  if (!/topo\(f, e\.i, e\.t, k, reserva\)\s*grade\(e\.t, e\.sel, k\)[\s\S]{0,260}linhaVoltas\(f, e\.t, e\.sel, k\)/.test(fren)) e.push('a ordem não é topo → grade → voltas no pé');
  if (/legenda\(t, k\)/.test(fren)) e.push('a legenda voltou no app');
  if (!/\.frame\(width: VOBJ \* k, alignment: \.leading\)/.test(fren)) e.push('o objeto da volta sem largura fixa no app');
  if (!/g\.size\.height \/ TelaFrenagem\.altura\)/.test(fren)) e.push('a escala da Frenagem não usa a altura nova');
  return e; };
t('app: Frenagem sem a faixa de baixo, pílulas compactas ao lado do selo compacto, voltas no pé com objeto fixo', app(RAIZ, FREN, REP).length === 0, app(RAIZ, FREN, REP));
t('controle: a faixa de baixo de volta na Frenagem reprova', app(RAIZ.replace('if !naFrenagem {\n                    FaixaVisoes', 'if true {\n                    FaixaVisoes'), FREN, REP).length > 0);
t('controle: as voltas de volta no alto reprova', app(RAIZ, FREN.replace(/topo\(f, e\.i, e\.t, k, reserva\)\n/, 'topo(f, e.i, e.t, k, reserva)\n            linhaVoltas(f, e.t, e.sel, k)\n').replace(/\n            \/\/ 12\/11 ~10h15: a linha da volta analisada no PÉ[^\n]*\n            linhaVoltas\(f, e\.t, e\.sel, k\)/, ''), REP).length > 0);
t('controle: as pílulas sem o foco na visão aberta reprova', app(RAIZ.replace(/(struct PilulasVisoes[\s\S]*?)\.defaultFocus\(\$foco, modelo\.visao\)/, '$1'), FREN, REP).length > 0);
t('controle: o canto sem somar as pílulas reprova', app(RAIZ.replace('larguraDasPilulas + 6 * kF', '0'), FREN, REP).length > 0);

console.log(`\nFRENAGEM · VISÕES EM CIMA, VOLTAS EMBAIXO: ${ok} ok, ${falha} falha`);
process.exit(falha ? 1 : 0);
