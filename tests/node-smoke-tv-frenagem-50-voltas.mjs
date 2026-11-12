// ============================================================================
// node-smoke-tv-frenagem-50-voltas.mjs — STINT DE ATÉ 50 VOLTAS na aba Frenagem (Flávio 12/11 ~02h15; painel
// p1fast-50-voltas-0219: 1 = A faixa de barrinhas, 2 = A bloco «Voltas da curva» com MELHOR · ANALISADA · ÚLTIMA).
//
// O que prova (web = fonte, app = espelho):
//   1. curvaComVolta: a volta analisada mais antiga que as 5 últimas ENTRA na freada (a FEITA não cai mais na última sem avisar);
//      volta já comparada devolve o MESMO pacote; não muda o pacote original (JSON igual); memo.
//   2. htmlFrenagemPecas com a curva da volta: FEITA = a volta analisada; rolagem com os papéis; Passagens estreita (máx. 7 colunas,
//      5 melhores + FEITA + ÚLTIMA).
//   3. voltasComPapel: MELHOR/ANALISADA/ÚLTIMA; vaga dupla → ANTERIOR; sem analisada → as 3 últimas.
//   4. TV do navegador (mockup): faixa de barrinhas no lugar dos botões «V1 1:02,3».
//   5. App: a mesma faixa (mesmas contas: altura 0,35 + 0,65, teto 48%, barrinha 3–12), os mesmos papéis, a Passagens estreita, a
//      curva da volta pedida ao cérebro (ModeloTV → Cerebro/ArquivoReplay → porta curvaComVolta → pacote cerebro-tv.js).
// Cada bloco tem controle (um caso que TEM de reprovar). Voltas sintéticas: tests/apoio-ponto-ideal-sintetico.mjs (só prova).
// ============================================================================
import { readFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import { criarFrenagemDaSessao, criarPontoIdealDaSessao } from '../web/command-box/cerebro/cerebro-tv-visoes.js';
import { criarCerebroGpsTv } from '../web/command-box/cerebro/cerebro-gps-tv.js';
import { carregarSessaoReplay } from '../web/command-box/replay-tv.js';
import { indexarSessao } from '../web/command-box/cerebro/cerebro-replay.js';
import { analisarFrenagemPorTrecho } from '../web/command-box/cerebro/cerebro-frenagem-trecho.js';
import { analisarPontoIdeal } from '../web/command-box/cerebro/cerebro-frenagem-custo.js';
import { analisarCurvaInteira, curvaComVolta } from '../web/command-box/cerebro/cerebro-curva-inteira.js';
import { htmlFrenagemPecas, voltasComPapel } from '../web/command-box/curva-inteira-tela.js';
import { multiplicarParaTeste } from './apoio-ponto-ideal-sintetico.mjs';

let ok = 0, falha = 0;
const t = (nome, cond, info) => { if (cond) { ok++; console.log('  ok   ' + nome); } else { falha++; console.log('  FALHA ' + nome + (info !== undefined ? ' ' + JSON.stringify(info) : '')); } };
const ler = (p) => readFileSync(new URL('../' + p, import.meta.url), 'utf8');

// --- a sessão gravada 31/10, multiplicada para 50 voltas ---------------------------------------------------------------------
const partes = JSON.parse(gunzipSync(readFileSync(new URL('../web/command-box/fixtures/volta-sozinha-2026-10-31/sessao-2026-10-31T14-19-34-408.json.gz', import.meta.url))).toString('utf8'));
const linhas = []; for (const r of [...partes].sort((a, b) => a.parte - b.parte)) { if (!r || r.parte === 0) continue; const a = typeof r.amostras === 'string' ? JSON.parse(r.amostras) : r.amostras; if (Array.isArray(a)) linhas.push(...a); }
const { pontos } = await carregarSessaoReplay('sessao-2026-10-31T14-19-34-408', { baixarSessao: async () => linhas });
const si = indexarSessao(pontos, () => criarCerebroGpsTv({ guardarVoltas: true, guardarPontos: true })).sessaoInteira;
const casaF = criarFrenagemDaSessao();
casaF.ler(si.cerebro, si.snap);
const m = multiplicarParaTeste(casaF.pagina(), casaF.ler(si.cerebro, si.snap), 50);
m.fr = analisarFrenagemPorTrecho(m.pagina);
const pi = analisarPontoIdeal(m.pagina, m.fr);
const C = analisarCurvaInteira(m.pagina, m.fr, pi);
const comFreada = C.trechos.filter((x) => x.ok && x.freada);
t('régua ligada: 50 voltas sintéticas e curvas com a freada desenhável', m.pagina.voltas.length >= 50 && comFreada.length > 0, [m.pagina.voltas.length, comFreada.length]);

// --- 1. curvaComVolta ------------------------------------------------------------------------------------------------------------
const tr0 = comFreada[0], antes = tr0.freada.passagens.map((p) => p.volta);
const validas0 = tr0.passagens.filter((p) => !p.ref).map((p) => p.volta);
const antiga = validas0.find((v) => !antes.includes(v));
t('régua ligada: há volta válida antiga fora da freada (o caso do stint longo)', antiga != null, { freada: antes, antiga });
const jsonAntes = JSON.stringify(C);
const C2 = curvaComVolta(C, antiga);
const tr2 = C2.trechos[C.trechos.indexOf(tr0)];
const depois = tr2.freada.passagens.map((p) => p.volta);
// a 1ª passagem da freada é a de REFERÊNCIA (a melhor); as comparadas vêm depois, em ordem de volta
const comp = depois.slice(1);
t('curvaComVolta: a volta analisada antiga ENTRA na freada (referência na frente, comparadas em ordem de volta)',
  depois[0] === antes[0] && comp.includes(antiga) && depois.length === antes.length + 1 && comp.every((v, k) => k === 0 || comp[k - 1] < v), { antes, depois });
t('controle: sem curvaComVolta a volta antiga não está na freada (a FEITA caía na última)', !antes.includes(antiga));
t('curvaComVolta: o pacote original não muda (JSON igual) e o pedido repetido devolve a mesma cópia',
  JSON.stringify(C) === jsonAntes && curvaComVolta(C, antiga) === C2);
const ultimaComp = antes[antes.length - 1];
t('curvaComVolta: volta já comparada → o MESMO pacote (nada a trocar)', curvaComVolta(C, ultimaComp) === C);
t('controle: volta que não existe → o MESMO pacote', curvaComVolta(C, 9999) === C);

// --- 2. as peças da Frenagem com a curva da volta ---------------------------------------------------------------------------------
const iT = C2.trechos.indexOf(tr2);
const pc = htmlFrenagemPecas(C2, iT, { ponto: pi, feita: antiga });
const feitaDe = (h) => +((h.match(/data-ci-feita-volta="(\d*)"/) || [])[1] || 0);
t('Frenagem: o formato da freada mostra a FEITA = a volta analisada antiga', feitaDe(pc.freada) === antiga, feitaDe(pc.freada));
const pcSem = htmlFrenagemPecas(C, C.trechos.indexOf(tr0), { ponto: pi, feita: antiga });
t('controle: com a curva sem a volta, a FEITA não é a analisada (o defeito antigo)', feitaDe(pcSem.freada) !== antiga, feitaDe(pcSem.freada));
const papeisHtml = [...pc.rolagem.matchAll(/data-ci-rol-papel="([^"]*)"/g)].map((x) => x[1]);
const voltasHtml = [...pc.rolagem.matchAll(/data-ci-rol-volta="(\d+)"/g)].map((x) => +x[1]);
t('Rolagem: o bloco «Voltas da curva» tem 3 linhas com papel, uma delas a ANALISADA com a volta escolhida',
  papeisHtml.length === 3 && papeisHtml.some((p) => p.split(' ').includes('analisada')) && voltasHtml.includes(antiga), { papeisHtml, voltasHtml });
t('Rolagem: o título diz «· 3 de N» sem «últimas» (as 3 não são as últimas)', /data-ci="rol-voltas-corte">· 3 de \d+<\/em>/.test(pc.rolagem));
const colunas = [...pc.passagens.matchAll(/data-ci-tfreou="(\d+)"/g)].map((x) => +x[1]);
const ultimaVolta = Math.max(...validas0);
t('Passagens (coluna estreita): no máximo 7 colunas — 5 melhores + a FEITA + a ÚLTIMA',
  colunas.length > 0 && colunas.length <= 7 && colunas.includes(antiga) && colunas.includes(ultimaVolta), { colunas, antiga, ultimaVolta });
const pcLarga = htmlFrenagemPecas(C2, iT, { ponto: pi, feita: antiga }).passagens;
t('Passagens: o subtítulo diz «5 melhores de N + a última»', /5 melhores de \d+ \+ a última/.test(pc.passagens) && pcLarga === pc.passagens);

// --- 3. voltasComPapel -------------------------------------------------------------------------------------------------------------
const vs = Array.from({ length: 12 }, (_, k) => ({ volta: k + 1, custaS: k === 3 ? 0.1 : 1 + k / 10 }));
const L1 = voltasComPapel(vs, 4, 7);
t('voltasComPapel: MELHOR V4 · ANALISADA V7 · ÚLTIMA V12, nesta ordem',
  L1.map((l) => l.volta + ':' + l.papeis.join('+')).join(' ') === '4:melhor 7:analisada 12:ultima', L1.map((l) => l.volta + ':' + l.papeis.join('+')));
const L2 = voltasComPapel(vs, 4, 4);
t('voltasComPapel: analisada = melhor ocupa uma linha só e a vaga vai para a volta ANTERIOR à analisada',
  L2.map((l) => l.volta + ':' + l.papeis.join('+')).join(' ') === '4:melhor+analisada 3:anterior 12:ultima'
  || L2.map((l) => l.volta + ':' + l.papeis.join('+')).join(' ') === '3:anterior 4:melhor+analisada 12:ultima', L2.map((l) => l.volta + ':' + l.papeis.join('+')));
const L3 = voltasComPapel(vs, 4, null);
t('controle: sem volta analisada → as 3 últimas, como sempre', L3.map((l) => l.volta).join() === '10,11,12', L3.map((l) => l.volta));
const L4 = voltasComPapel(vs, 4, 99);
t('voltasComPapel: analisada sem rolagem medida nesta curva entra com o aviso (sem volta do pacote)', L4.some((l) => l.volta === 99 && l.v === null));

// --- 4. TV do navegador: a faixa de barrinhas -----------------------------------------------------------------------------------------
const MOCK = ler('_design-reference/mockup-command-box-vista-piloto.html');
const faixaWeb = (mock) => { const e = [];
  if (!/function frFaixaVoltas\(F, t, sel\)/.test(mock)) e.push('sem frFaixaVoltas');
  if (!/h \+= frFaixaVoltas\(F, t, sel\)/.test(mock)) e.push('a linha das voltas não usa a faixa');
  if (/F\.voltas\.forEach\(function\(v\)\{\s*var cor = frCorVolta/.test(mock)) e.push('os botões «V1 1:02,3» ainda estão na linha');
  // 12/11 ~10h15 (Flávio): a faixa fica com o RESTO da linha, depois do objeto fixo «Volta analisada» + volta (520), tudo 60% maior
  if (!/\.frx-faixa\{flex:1 1 auto;[^}]*gap:3\.2px;height:41\.6px/.test(mock)) e.push('a faixa não fica com o resto da linha (60% maior)');
  if (!/\.frx-vobj\{flex:none;width:520px/.test(mock)) e.push('o objeto «Volta analisada» + volta sem a largura fixa de 520');
  if (/class="frx-leg"/.test(mock)) e.push('a legenda melhor tempo/melhor saída voltou');
  if (!/0\.35 \+ 0\.65 \* \(v\.tempoS - lo\) \/ \(hi - lo\)/.test(mock)) e.push('a altura da barrinha não é 0,35 + 0,65 × tempo');
  if (!/curvaComVolta\(curvaInteiraDoPacote\(PGf, F, Pf\), sel\)/.test(mock)) e.push('a Frenagem não pede a curva com a volta analisada');
  return e; };
t('TV do navegador: a linha das voltas é a faixa de barrinhas e a Frenagem usa a curva da volta analisada', faixaWeb(MOCK).length === 0, faixaWeb(MOCK));
t('controle: a linha antiga (um botão por volta) reprova', faixaWeb(MOCK.replace('h += frFaixaVoltas(F, t, sel)', "F.voltas.forEach(function(v){\n        var cor = frCorVolta(v.n, t, sel);")).length > 0);
t('controle: a faixa com o teto antigo de 48% reprova', faixaWeb(MOCK.replace('.frx-faixa{flex:1 1 auto;', '.frx-faixa{flex:0 0 auto;max-width:48%;')).length > 0);

// --- 5. o app -----------------------------------------------------------------------------------------------------------------------
const FREN = ler('ios/p1fast-tv/Sources/TelaFrenagem.swift');
const TELA = ler('ios/p1fast-tv/Sources/TelaPontoIdeal.swift');
const MOD = ler('ios/p1fast-tv/Sources/ModeloTV.swift');
const VIS = ler('ios/p1fast-tv/Sources/TelaVisoes.swift');
const CER = ler('ios/p1fast-tv/Sources/Cerebro.swift');
const ARQ = ler('ios/p1fast-tv/Sources/ArquivoReplay.swift');
const ENT = ler('ios/p1fast-tv/tools/entrada-cerebro.js');
const PAC = ler('ios/p1fast-tv/Resources/cerebro-tv.js');
const WEB = ler('web/command-box/curva-inteira-tela.js');
const faixaApp = (fren) => { const e = [];
  if (!/private func barrinha\(/.test(fren)) e.push('sem barrinha');
  if (!/ForEach\(vs, id: \\\.n\) \{ v in barrinha\(/.test(fren)) e.push('a linha não desenha as barrinhas');
  if (/botaoVolta\(v, t, sel, k\)/.test(fren)) e.push('os botões «V1 1:02,3» ainda estão na linha');
  if (!/maxW = \(TelaFrenagem\.largura - 80\) - VOBJ - 16/.test(fren) || !/private let VOBJ: CGFloat = 520/.test(fren)) e.push('a faixa não fica com o resto da linha depois do objeto fixo de 520 (web)');
  if (!/max\(4\.8, min\(19\.2, \(maxW - 3\.2 \* \(n - 1\)\) \/ n\)\)/.test(fren)) e.push('barrinha fora de 4,8–19,2 com vão 3,2 (web)');
  if (/legenda\(t, k\)/.test(fren)) e.push('a legenda melhor tempo/melhor saída voltou');
  if (!/0\.35 \+ 0\.65 \* \(tv - lo\) \/ \(hi - lo\)/.test(fren)) e.push('altura ≠ 0,35 + 0,65 × tempo (web)');
  if (!/frame\(height: 41\.6 \* k \* h \* 0\.78\)/.test(fren)) e.push('altura da barrinha ≠ 78% de 41,6 (web)');
  return e; };
t('App: a linha das voltas é a mesma faixa de barrinhas da web (mesmas contas)', faixaApp(FREN).length === 0, faixaApp(FREN));
t('controle: o app com o teto da faixa diferente reprova', faixaApp(FREN.replace('maxW = (TelaFrenagem.largura - 80) - VOBJ - 16', 'maxW = 0.48 * (TelaFrenagem.largura - 80)')).length > 0);
const ordemWeb = (WEB.match(/const ORDEM_PAPEL = \[([^\]]*)\]/) || [])[1], ordemApp = (TELA.match(/private let ORDEM_PAPEL = \[([^\]]*)\]/) || [])[1];
const nomesWeb = [...(WEB.match(/const PAPEL = \{([^}]*)\}/) || ['', ''])[1].matchAll(/'([A-ZÚ]+)'/g)].map((x) => x[1]).sort().join();
const nomesApp = [...(TELA.match(/private let PAPEL: \[String: \(String, Color\)\] = \[(.*)\]/) || ['', ''])[1].matchAll(/"([A-ZÚ]+)"/g)].map((x) => x[1]).sort().join();
const papelApp = (ow, oa, nw, na, tela) => { const e = [];
  if (!ow || !oa || ow.replace(/'/g, '"') !== oa) e.push('ordem dos papéis web ' + ow + ' × app ' + oa);
  if (!nw || nw !== na) e.push('nomes web ' + nw + ' × app ' + na);
  if (!/if let marcada \{ VoltasDaCurva\(c: marcada, k: k, linha: voltasLinha, barra: voltasBarra, melhorV: melhorV, analisadaV: analisada\) \}/.test(tela)) e.push('a rolagem não passa os papéis às voltas da curva');
  if (!/linhas = voltasComPapel\(vs, melhorV, analisadaV\)/.test(tela)) e.push('VoltasDaCurva não usa voltasComPapel');
  return e; };
t('App: as voltas da curva com os MESMOS papéis e a mesma ordem da web', papelApp(ordemWeb, ordemApp, nomesWeb, nomesApp, TELA).length === 0, papelApp(ordemWeb, ordemApp, nomesWeb, nomesApp, TELA));
t('controle: o app com outra ordem de papéis reprova', papelApp(ordemWeb, '"analisada", "melhor", "anterior", "ultima"', nomesWeb, nomesApp, TELA).length > 0);
const ligacao = (fren, mod, vis, cer, arq, ent, pac) => { const e = [];
  if (!/PainelRolagem\(RL: C\.rolagem, iSel: t\.i, k: k, voltasLinha: [\d.]+, voltasBarra: [\d.]+,\s*melhorV: tc\.flatMap \{ \$0\.ok \? \$0\.refVolta : nil \}, analisada: sel\)/.test(fren)) e.push('a Frenagem não passa melhor/analisada à rolagem');
  if (!/FaixaPassagens\([^\n]*estreita: true\)/.test(fren)) e.push('a Frenagem não usa a Passagens estreita');
  if ((fren.match(/curvaEf/g) || []).length < 4 || /guard let C = curva, C\.ok/.test(fren)) e.push('a Frenagem não desenha com a curva da volta (curvaEf)');
  if (!/\.onChange\(of: selAgora\) \{ _, n in pedirVolta\(n\) \}/.test(fren)) e.push('a Frenagem não pede a curva quando a volta muda');
  if (!/func pedirCurvaDaVolta\(_ v: Int\?\)/.test(mod) || !/arquivo\?\.curvaComVolta\(v\)/.test(mod) || !/c\.curvaComVolta\(v\)/.test(mod)) e.push('o ModeloTV não pede ao cérebro (ao vivo e replay)');
  if (!/pedirVolta: \{ modelo\.pedirCurvaDaVolta\(\$0\) \}/.test(vis)) e.push('TelaVisoes não liga a Frenagem ao ModeloTV');
  if (!/invokeMethod\("curvaComVolta"/.test(cer) || !/invokeMethod\("curvaComVolta"/.test(arq)) e.push('Cerebro/ArquivoReplay sem a porta');
  if (!/curvaComVolta\(volta\) \{/.test(ent)) e.push('entrada-cerebro sem a porta');
  if (!/curvaComVolta\(volta\)/.test(pac) || !/_comVolta/.test(pac)) e.push('o pacote cerebro-tv.js não foi empacotado com a porta');
  return e; };
t('App: a Frenagem pede ao cérebro a curva com a volta analisada e desenha com ela (porta empacotada)', ligacao(FREN, MOD, VIS, CER, ARQ, ENT, PAC).length === 0, ligacao(FREN, MOD, VIS, CER, ARQ, ENT, PAC));
t('controle: pacote sem a porta reprova', ligacao(FREN, MOD, VIS, CER, ARQ, ENT, PAC.replace(/curvaComVolta\(volta\)/g, 'x()')).length > 0);
t('App: a Passagens estreita = 5 melhores + a FEITA + a ÚLTIMA (pisadaEstreita, igual à web)',
  /private func pisadaEstreita\(/.test(TELA) && /voltasDaPisada\(tp, feitaV, ModoVoltas\(cinco: true, ultimas: false\)\)/.test(TELA) && /tp\.ultimas\?\.last/.test(TELA)
  && /"5 melhores de \\\(validas\) \+ a última"/.test(TELA));

console.log('\nFRENAGEM · 50 VOLTAS: ' + ok + ' ok, ' + falha + ' falha');
process.exit(falha ? 1 : 0);
