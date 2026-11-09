// CATRACA da visão FRENAGEM POR TRECHO (pedido do Flávio 09/11/2026: «comissão de consultores» de frenagem e a visão refeita
// do zero — gráfico grande do perfil da freada, ponto de frenagem × melhor saída × melhor tempo, intensidade, duração e rolagem).
// Conta: web/command-box/cerebro/cerebro-frenagem-trecho.js (analisarFrenagemPorTrecho); casa da TV: criarFrenagemDaSessao.
// Gravação real: 31/10 14h19 UTC (11h19 de Brasília), lida pelo MESMO caminho do replay (carregarSessaoReplay: relógio do
// próprio GPS — pelo relógio do notebook a rolagem sai 0,01 s diferente; triagem 09/11, a régua estava errada, não a tela).
// Controles (mutação feita aqui mesmo, numa cópia ao lado da conta, apagada no fim):
//   - sem o filtro de mediana, o tranco injetado VIRA pico (a régua do item 2 reprova);
//   - com a conta comparando a pisada com 3 m em vez da régua única, o item 3 reprova.
// Triagem 09/11 (3 FAIL na 1ª versão, as 3 eram da RÉGUA): (a) a casa recebia a foto «ainda ao vivo» (sinal fresco,
// parada não contada) e era comparada com a conta da gravação ACABADA; (b) a V2 da Curva 2 não tem tranco de 1 leitura:
// é um pulso de 5 leituras (−0,67/−0,78/−0,83/−0,79/−0,65) que a mediana de 5 mantém, e nas 27 freadas de 31/10 o filtro
// só apara 0,03 a 0,14 G — o tranco agora é INJETADO nos pontos reais; (c) 31/10 não tem diferença de pisada entre 3 e
// 5 m — a fronteira (5 no ponto, 5,1 fora) é provada na régua única que a conta chama.
// Uso: node tests/node-smoke-tv-frenagem-trecho.mjs
import { readFileSync, writeFileSync, unlinkSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import { criarCerebroGpsTv, SEM_DADO_MS } from '../web/command-box/cerebro/cerebro-gps-tv.js';
import { criarPaginaAoVivo } from '../web/command-box/cerebro/cerebro-pagina-volta.js';
import { criarFrenagemDaSessao } from '../web/command-box/cerebro/cerebro-tv-visoes.js';
import { FREOU_NO_PONTO_M, freouForaDoPonto } from '../web/command-box/cerebro/cerebro-tv-blocos-gps.js';
import { carregarSessaoReplay } from '../web/command-box/replay-tv.js';

let ok = 0, fail = 0;
const t = (nome, cond, extra) => { if (cond) { ok++; console.log('  ok ', nome); } else { fail++; console.log('  FAIL', nome, extra !== undefined ? JSON.stringify(extra) : ''); } };

const DIR = new URL('../web/command-box/cerebro/', import.meta.url);
const FONTE = new URL('cerebro-frenagem-trecho.js', DIR);
const partes = JSON.parse(gunzipSync(readFileSync(new URL('../web/command-box/fixtures/volta-sozinha-2026-10-31/sessao-2026-10-31T14-19-34-408.json.gz', import.meta.url))).toString('utf8'));
const linhas = [];
for (const r of [...partes].sort((a, b) => a.parte - b.parte)) {
  if (!r || r.parte === 0) continue;
  const a = typeof r.amostras === 'string' ? JSON.parse(r.amostras) : r.amostras;
  if (Array.isArray(a)) linhas.push(...a);
}
const { pontos } = await carregarSessaoReplay('sessao-2026-10-31T14-19-34-408', { baixarSessao: async () => linhas });
const c = criarCerebroGpsTv({ guardarVoltas: true, guardarPontos: true });
let ult = null; for (const p of pontos) { if (c.feedGps(p)) ult = p; }
const snapAcabou = c.snapshot(ult.tWall + SEM_DADO_MS + 1);   // a gravação acabou: o relógio passa do «sem dado»
const snapVivo = c.snapshot(ult.tWall);                       // ainda ao vivo: sinal fresco, parada não contada
const pacote = criarPaginaAoVivo().ler(c, { transmissaoAcabou: true });

// conta sob prova (a do repositório ou uma cópia mutada ao lado dela, para os controles)
async function contaDe(troca) {
  if (!troca) return import(FONTE.href);
  let s = readFileSync(FONTE, 'utf8');
  const [de, para] = troca; if (!s.includes(de)) throw new Error('mutação não achou: ' + de);
  s = s.split(de).join(para);
  const arq = new URL('.mut-frenagem-' + process.pid + '-' + Math.random().toString(36).slice(2, 7) + '.js', DIR);
  writeFileSync(arq, s);
  try { return await import(arq.href); } finally { unlinkSync(arq); }
}
const trecho = (fr, nome) => fr.trechos.find(x => x.nome === nome);
const pas = (tr, v) => tr && tr.passagens.find(p => p.volta === v);

const M = await contaDe(null);
const fr = M.analisarFrenagemPorTrecho(pacote);

console.log('1. a casa da TV e a conta dão o mesmo pacote; números da gravação de 31/10 (Curva 2, V3)');
const daCasa = criarFrenagemDaSessao().ler(c, snapAcabou);
t('pacote ok, 7 curvas na ordem da pista', fr.ok && fr.trechos.map(x => x.nome).join('|') === 'CURVA 01|CURVA 2|CURVA DA JUNÇÃO|CURVA DA BRUXA|CURVA DA RETA OPOSTA|CURVA DO PLACAR|CURVA "S"', fr.trechos.map(x => x.nome));
t('criarFrenagemDaSessao = analisarFrenagemPorTrecho(página da gravação acabada)', JSON.stringify(daCasa) === JSON.stringify(fr));
const vivoConta = M.analisarFrenagemPorTrecho(criarPaginaAoVivo().ler(c, { transmissaoAcabou: false }));
t('ao vivo (parada de 10,7 s ainda não contada): casa = conta ao vivo, e V4 ainda não é resfriamento', snapVivo.fresco === true
  && JSON.stringify(criarFrenagemDaSessao().ler(c, snapVivo)) === JSON.stringify(vivoConta) && vivoConta.voltas[3].descarte == null
  && fr.voltas[3].descarte === 'resfriamento', [snapVivo.fresco, vivoConta.voltas[3].descarte, fr.voltas[3].descarte]);
const v3 = pas(trecho(fr, 'CURVA 2'), 3);
t('V3 Curva 2: pisou 38,2 m a 162,7 km/h (a TV mostra 38 m · 163 km/h)', v3 && v3.pisou.m === 38.2 && v3.pisou.kmh === 162.7, v3 && v3.pisou);
t('V3 Curva 2: rolagem 1,72 s em 47 m, nível perda (a TV mostra 1,72 em vermelho)', v3 && v3.rolagemS === 1.72 && v3.rolagemM === 47 && v3.nivelRolagem === 'perda', v3 && [v3.rolagemS, v3.rolagemM, v3.nivelRolagem]);
t('V3 Curva 2: saída 112,0 km/h e 9,60 s = melhor saída e melhor tempo do trecho', v3 && v3.kmhSaida === 112 && v3.tempoS === 9.6
  && trecho(fr, 'CURVA 2').melhorSaida.volta === 3 && trecho(fr, 'CURVA 2').melhorTempo.volta === 3, v3 && [v3.kmhSaida, v3.tempoS]);
t('V4 (resfriamento) não vira «melhor» em trecho nenhum', fr.trechos.every(x => (!x.melhorSaida || x.melhorSaida.volta !== 4) && (!x.melhorTempo || x.melhorTempo.volta !== 4)));

console.log('2. tranco de 1–2 leituras não vira pico (mediana de 5)');
const v2 = pas(trecho(fr, 'CURVA 2'), 2);
t('V2 Curva 2 real: pico filtrado −0,78 G, cru −0,83 G (pulso de 5 leituras, não tranco)', v2 && v2.picoG === -0.78 && v2.trancoG === -0.83, v2 && [v2.picoG, v2.trancoG]);
// tranco sintético: 1 e 2 leituras de −1,20 G injetadas no patamar de −0,46 a −0,50 G da V2 (≈ 85 m depois da entrada)
function comTranco(nLeituras) {
  const pk = structuredClone(pacote);
  const vt = pk.voltas.find(v => v.n === 2), tr = pk.trechos.lista.find(x => x.nome === 'CURVA 2');
  const iEnt = vt.perfil.findIndex(q => q.p >= tr.de), dEnt = vt.perfil[iEnt].d;
  let i = vt.perfil.findIndex(q => q.gl != null && q.d - dEnt >= 85);
  for (let k = 0; k < nLeituras; i++) if (vt.perfil[i].gl != null) { vt.perfil[i].gl = -1.2; k++; }
  return pk;
}
for (const n of [1, 2]) {
  const p = pas(trecho(M.analisarFrenagemPorTrecho(comTranco(n)), 'CURVA 2'), 2);
  t('tranco de ' + n + ' leitura(s) a −1,20 G: entra no cru, o pico filtrado não muda (−0,78)', p && p.trancoG === -1.2 && p.picoG === -0.78, p && [p.trancoG, p.picoG]);
}
const semFiltro = await contaDe(['comG.slice(Math.max(0, k - 2), k + 3)', 'comG.slice(k, k + 1)']);
const v2m = pas(trecho(semFiltro.analisarFrenagemPorTrecho(comTranco(1)), 'CURVA 2'), 2);
t('controle: sem a mediana o tranco de 1 leitura vira o pico (−1,20) — a régua de cima reprovaria', v2m && v2m.picoG === -1.2, v2m && v2m.picoG);

console.log('3. ponto de frenagem: régua única da casa (FREOU_NO_PONTO_M = 5 m, erro 10 de 07/11)');
t('IGUAL_M = FREOU_NO_PONTO_M = 5 e o pacote leva igual.m = 5', M.IGUAL_M === 5 && FREOU_NO_PONTO_M === 5 && fr.trechos.every(x => x.igual && x.igual.m === 5));
const comps = fr.trechos.flatMap(x => x.passagens.flatMap(p => [p.vsTempo, p.vsSaida].filter(Boolean)));
t('toda comparação: foraDoPonto = |Δ pisada| > 5 m', comps.length > 0 && comps.every(d => d.foraDoPonto === (Math.abs(d.pisouM) > 5)),
  comps.filter(d => d.foraDoPonto !== (Math.abs(d.pisouM) > 5)).slice(0, 3));
t('régua ligada em 31/10: há comparação fora do ponto e há no ponto', comps.some(d => d.foraDoPonto) && comps.some(d => d.foraDoPonto === false), { n: comps.length });
const com3m = await contaDe(['export const IGUAL_M = FREOU_NO_PONTO_M,', 'export const IGUAL_M = 3,']);
t('controle: com 3 m o pacote diz igual.m = 3 (a régua de cima reprova)', com3m.analisarFrenagemPorTrecho(pacote).trechos.every(x => x.igual.m === 3));
t('fronteira da régua única: 5 m e −5 m no ponto, 5,1 m e −5,1 m fora, sem número = sem veredito',
  freouForaDoPonto(5) === false && freouForaDoPonto(-5) === false && freouForaDoPonto(5.1) === true && freouForaDoPonto(-5.1) === true && freouForaDoPonto(null) === null);
const fonteConta = readFileSync(FONTE, 'utf8');
const usaRegua = (src) => (src.match(/foraDoPonto: freouForaDoPonto\(p\.pisou\.m - p(Saida|Tempo)\.pisou\.m\)/g) || []).length === 2;
t('a conta decide vsSaida e vsTempo pela régua única (freouForaDoPonto), nas 2 comparações', usaRegua(fonteConta));
const conta3 = fonteConta.split('foraDoPonto: freouForaDoPonto(p.pisou.m - pTempo.pisou.m)').join('foraDoPonto: Math.abs(p.pisou.m - pTempo.pisou.m) > 3');
t('controle: conta com 3 m escrito à mão no vsTempo reprova a régua de cima', conta3 !== fonteConta && !usaRegua(conta3));

console.log('4. tendência só com 8 passagens válidas (comissão: abaixo disso é observação)');
t('31/10 (3 válidas): sem tendência, sem número', fr.trechos.every(x => x.tendencia.vale === false && x.tendencia.saidaPor10m == null && x.tendencia.tempoPor10m == null && x.tendencia.minimo === 8));
const validas = pacote.voltas.filter(v => !v.descarte);
const comN = (n) => { const vs = []; for (let k = 0; vs.length < n; k++) { const v = validas[k % validas.length]; vs.push({ ...v, n: 100 + vs.length }); } return M.analisarFrenagemPorTrecho({ ...pacote, voltas: vs }); };
const com7 = comN(7), com8 = comN(8);
const tr7 = trecho(com7, 'CURVA 2'), tr8 = trecho(com8, 'CURVA 2');
t('7 passagens válidas: ainda observação', tr7 && tr7.tendencia.n === 7 && tr7.tendencia.vale === false && tr7.tendencia.saidaPor10m == null, tr7 && tr7.tendencia);
t('8 passagens válidas: tendência com número', tr8 && tr8.tendencia.n === 8 && tr8.tendencia.vale === true && Number.isFinite(tr8.tendencia.saidaPor10m) && Number.isFinite(tr8.tendencia.tempoPor10m), tr8 && tr8.tendencia);

console.log('5. a TV do navegador só pinta o que o pacote diz');
const tela = readFileSync(new URL('../_design-reference/mockup-command-box-vista-piloto.html', import.meta.url), 'utf8');
const telaOk = (h) => /criarFrenagemDaSessao/.test(h) && /frDifM\(p\.vsTempo\.pisouM, p\.vsTempo\.foraDoPonto, I\.m\)/.test(h) && /'observação · ' \+ td\.n \+ ' de ' \+ td\.minimo/.test(h);
t('Frenagem da TV: pisada pelo foraDoPonto, régua e tendência do pacote', telaOk(tela));
t('controle: a TV de antes da régua única (09/11, 3 m na tela) reprova', !telaOk(readFileSync(new URL('../.claude-exec/obra-frenagem-trecho-20261109/_versoes/mockup-antes-regua5m-1109.html', import.meta.url), 'utf8')));

console.log(`\n${ok} ok, ${fail} falha${fail === 1 ? '' : 's'}`);
process.exit(fail ? 1 : 0);
