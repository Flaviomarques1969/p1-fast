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
// 11/11: seção 9 = rolagem ponderada pela força lateral (controles: sem G lateral, sem o peso, limite 0,5) — medida com a
//   cobrança «perdendo velocidade» DESLIGADA (cópia com a folga em 99 G), para os números da ponderação pura ficarem.
// 11/11: seção 10 = LINHA DO TEMPO da freada (marcos e décimos refeitos das leituras cruas do recorte, outro caminho), a
//   série `gf` (mediana de 5 refeita das leituras) e a rolagem PERDENDO VELOCIDADE (fórmula refeita: base, folga, cheio).
//   Controles: tirou-o-pé com −0,10 G; décimo pela 1ª leitura no lugar da média; mediana de 1 leitura; cobrança desligada.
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
// 11/11 (rolagem ponderada pela força lateral, ordem do Flávio): a V3 rolou 1,72 s em 47 m, mas com o carro de lado
// (pneu quase todo em uso virando) — só 0,07 s / 1,9 m custam; antes do 11/11 o nível era «perda» (corte seco de 85%)
t('V3 Curva 2: rolou 1,72 s em 47 m; custa 0,07 s / 1,9 m, apontando 1,65 s, nível normal', v3 && v3.rolagemS === 1.72 && v3.rolagemM === 47
  && v3.rolagemCustaS === 0.07 && v3.rolagemCustaM === 1.9 && v3.rolagemApontandoS === 1.65 && v3.nivelRolagem === 'normal',
  v3 && [v3.rolagemS, v3.rolagemM, v3.rolagemCustaS, v3.rolagemCustaM, v3.rolagemApontandoS, v3.nivelRolagem]);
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
const semFiltro = await contaDe(['export const FILTRO_LEITURAS = 5;', 'export const FILTRO_LEITURAS = 1;']);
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

// mínimo para virar regra = M.MIN_TENDENCIA da fonte (25 desde 09/11 23h4x, ordem do Flávio; era 8) — a régua lê a fonte, não um número à mão
const MIN = M.MIN_TENDENCIA;
console.log('4. tendência só com ' + MIN + ' passagens válidas (abaixo disso é observação)');
t('mínimo da regra = 25 voltas válidas (ordem do Flávio, 09/11)', MIN === 25, MIN);
t('31/10 (3 válidas): sem tendência, sem número', fr.trechos.every(x => x.tendencia.vale === false && x.tendencia.saidaPor10m == null && x.tendencia.tempoPor10m == null && x.tendencia.minimo === MIN));
const validas = pacote.voltas.filter(v => !v.descarte);
const comN = (n) => { const vs = []; for (let k = 0; vs.length < n; k++) { const v = validas[k % validas.length]; vs.push({ ...v, n: 100 + vs.length }); } return M.analisarFrenagemPorTrecho({ ...pacote, voltas: vs }); };
const com7 = comN(MIN - 1), com8 = comN(MIN);   // nomes antigos: «7» = uma a menos que o mínimo, «8» = o mínimo
const tr7 = trecho(com7, 'CURVA 2'), tr8 = trecho(com8, 'CURVA 2');
t((MIN - 1) + ' passagens válidas: ainda observação', tr7 && tr7.tendencia.n === MIN - 1 && tr7.tendencia.vale === false && tr7.tendencia.saidaPor10m == null, tr7 && tr7.tendencia);
t(MIN + ' passagens válidas: tendência com número', tr8 && tr8.tendencia.n === MIN && tr8.tendencia.vale === true && Number.isFinite(tr8.tendencia.saidaPor10m) && Number.isFinite(tr8.tendencia.tempoPor10m), tr8 && tr8.tendencia);

console.log('6. leitura dos 2 gráficos de ponto (painel p1fast-frenagem-graficos-2105): veredito, faixa-alvo, comparação, força, pior rolagem, banda');
// régua derivada do PRÓPRIO pacote: refs = passagens de melhor tempo e de melhor saída que frearam (fonte = passagens)
const refsDe = (x) => [x.melhorTempo, x.melhorSaida].filter(r => r && r.freou).map(r => pas(x, r.volta));
const faixaOk = (f) => f.trechos.every(x => {
  const refs = refsDe(x); if (!refs.length) return x.faixaAlvo == null;
  const de = Math.round((Math.min(...refs.map(q => q.pisou.m)) - FREOU_NO_PONTO_M) * 10) / 10, ate = Math.round((Math.max(...refs.map(q => q.pisou.m)) + FREOU_NO_PONTO_M) * 10) / 10;
  return x.faixaAlvo && x.faixaAlvo.deM === de && x.faixaAlvo.ateM === ate
    && x.passagens.every(p => p.freou ? p.naFaixa === (p.pisou.m >= de - 1e-9 && p.pisou.m <= ate + 1e-9) : p.naFaixa == null);
});
t('faixa-alvo = pisada do melhor tempo e da melhor saída ± 5 m (régua única), e naFaixa bate com ela', faixaOk(fr), fr.trechos.map(x => x.faixaAlvo));
t('Curva 2 de 31/10: faixa 33,2 a 43,2 m (V3); Curva do Placar junta V3 e V2: 20,9 a 48,8 m',
  trecho(fr, 'CURVA 2').faixaAlvo.deM === 33.2 && trecho(fr, 'CURVA 2').faixaAlvo.ateM === 43.2
  && trecho(fr, 'CURVA DO PLACAR').faixaAlvo.deM === 20.9 && trecho(fr, 'CURVA DO PLACAR').faixaAlvo.ateM === 48.8);
const faixa3 = await contaDe(['ateM: r1(Math.max(...refs.map(q => q.pisou.m)) + FREOU_NO_PONTO_M)', 'ateM: r1(Math.max(...refs.map(q => q.pisou.m)) + 3)']);
t('controle: faixa com 3 m escritos à mão reprova a régua de cima', !faixaOk(faixa3.analisarFrenagemPorTrecho(pacote)));
const todasComp = fr.trechos.flatMap(x => x.passagens.filter(p => p.comparacao).map(p => ({ x, p })));
const compOk = (lista) => lista.every(({ x, p }) => {
  const c = p.comparacao, ref = pas(x, c.contra);
  const refEsperada = x.melhorTempo && x.melhorTempo.freou && p.volta !== x.melhorTempo.volta ? x.melhorTempo.volta : x.melhorSaida && x.melhorSaida.volta;
  return c.contra === refEsperada && c.pisouM === Math.round((p.pisou.m - ref.pisou.m) * 10) / 10 && c.foraDoPonto === freouForaDoPonto(c.pisouM)
    && c.texto.startsWith('V' + p.volta + ' × V' + c.contra + ': ') && (c.foraDoPonto ? /freou \d+ m (antes|depois)/.test(c.texto) : c.texto.includes('freou no ponto'));
});
t('comparação de cada volta: contra o melhor tempo (o próprio melhor tempo contra a melhor saída), pela régua única', todasComp.length >= 20 && compOk(todasComp), todasComp.length);
t('Curva 2: «V2 × V3: freou 13 m antes · −2,0 km/h · +0,28 s» (o exemplo do painel)', pas(trecho(fr, 'CURVA 2'), 2).comparacao.texto === 'V2 × V3: freou 13 m antes · −2,0 km/h · +0,28 s', pas(trecho(fr, 'CURVA 2'), 2).comparacao);
t('régua ligada: há comparação «no ponto» e «fora do ponto»', todasComp.some(({ p }) => p.comparacao.foraDoPonto) && todasComp.some(({ p }) => p.comparacao.foraDoPonto === false));
t('a conta da comparação chama a régua única (freouForaDoPonto(dm))', /fora = freouForaDoPonto\(dm\)/.test(fonteConta));
t('controle: comparação com 3 m escritos à mão reprova a régua de cima', !/fora = freouForaDoPonto\(dm\)/.test(fonteConta.replace('fora = freouForaDoPonto(dm)', 'fora = Math.abs(dm) > 3')));
const forcaOk = (f) => f.trechos.every(x => x.passagens.every(p => p.freou && p.intensidadeG != null
  ? p.forca === Math.round(Math.min(1, Math.abs(p.intensidadeG) / 0.8) * 100) / 100 : p.forca == null));
t('força da bolinha = |intensidade| ÷ 0,8 G (0 a 1)', M.FORCA_CHEIA_G === 0.8 && forcaOk(fr));
const piorOk = (f) => f.trechos.every(x => {
  const rol = x.passagens.filter(p => p.freou && (p.nivelRolagem === 'atencao' || p.nivelRolagem === 'perda'));
  if (!rol.length) return x.piorRolagem == null;
  const max = Math.max(...rol.map(p => p.rolagemCustaS ?? 0));
  return x.piorRolagem && (x.piorRolagem.nivel === 'atencao' || x.piorRolagem.nivel === 'perda') && x.piorRolagem.s === max;
});
// 11/11 (cobrança «perdendo velocidade»): o Placar passa a ser a V2 (1,00 s: 0,76 s voltaram a custar por perder velocidade
// rolando) e a Curva 2 volta a ter anel, a V4 (0,93 s); os números da ponderação pura (V1 0,35 s; Curva 2 sem anel) ficam
// provados na seção 9, com a cobrança desligada
t('pior rolagem = a que mais custou entre atenção/perda (Placar: V2 1,00 s; Curva 2: V4 0,93 s — com a perda de velocidade de 11/11)', piorOk(fr)
  && trecho(fr, 'CURVA DO PLACAR').piorRolagem && trecho(fr, 'CURVA DO PLACAR').piorRolagem.volta === 2 && trecho(fr, 'CURVA DO PLACAR').piorRolagem.s === 1
  && trecho(fr, 'CURVA 2').piorRolagem && trecho(fr, 'CURVA 2').piorRolagem.volta === 4 && trecho(fr, 'CURVA 2').piorRolagem.s === 0.93, [trecho(fr, 'CURVA DO PLACAR').piorRolagem, trecho(fr, 'CURVA 2').piorRolagem]);
const ROL = 'export const ROLAGEM_NORMAL_S = 0.3, ROLAGEM_PERDA_S = 0.6, ROLAGEM_PERDA_M = 15;';
const tudoNormal = await contaDe([ROL, 'export const ROLAGEM_NORMAL_S = 99, ROLAGEM_PERDA_S = 99, ROLAGEM_PERDA_M = 999;']);
const frN = tudoNormal.analisarFrenagemPorTrecho(pacote);
t('rolagens todas normais (troca de pedal): nenhum anel vermelho', piorOk(frN) && frN.trechos.every(x => x.piorRolagem == null));
const fonteNormal = fonteConta.replace(ROL, 'export const ROLAGEM_NORMAL_S = 99, ROLAGEM_PERDA_S = 99, ROLAGEM_PERDA_M = 999;')
  .replace("p.nivelRolagem === 'atencao' || p.nivelRolagem === 'perda'", 'p.nivelRolagem != null');
const arqN = new URL('.mut-frenagem-n-' + process.pid + '.js', DIR); writeFileSync(arqN, fonteNormal);
let frNN; try { frNN = (await import(arqN.href)).analisarFrenagemPorTrecho(pacote); } finally { unlinkSync(arqN); }
t('controle: anel também na rolagem normal reprova a régua de cima', !piorOk(frNN));
t('última volta do trecho = a maior volta que freou nele (Curva "S" de 31/10: V3)', fr.trechos.every(x => x.ultimaVolta === Math.max(...x.passagens.filter(p => p.freou).map(p => p.volta)))
  && trecho(fr, 'CURVA "S"').ultimaVolta === 3);
const bandaOk = (tr) => ['bandaSaida', 'bandaTempo'].every(k => {
  const b = tr.tendencia[k];
  if (!tr.tendencia.vale) return b == null;
  return Array.isArray(b) && b.length === M.PONTOS_DA_BANDA && b.every(q => q.lo <= q.y && q.y <= q.hi);
});
t('31/10 (3 válidas): sem banda, faltam ' + (MIN - 3) + ', veredito «observação, não regra»', fr.trechos.every(x => bandaOk(x) && x.tendencia.faltam === MIN - 3
  && (x.veredito.tipo === 'observacao' ? x.veredito.texto.startsWith('Observação, não regra (3 de ' + MIN + ' voltas).') : x.veredito.tipo === 'sem')));
t((MIN - 1) + ' válidas: sem banda, faltam 1, observação', bandaOk(tr7) && tr7.tendencia.faltam === 1 && tr7.veredito.tipo === 'observacao');
t(MIN + ' válidas: banda de 13 pontos (lo ≤ reta ≤ hi), faltam 0, veredito «Tendência (' + MIN + ' voltas)»', bandaOk(tr8) && tr8.tendencia.bandaSaida && tr8.tendencia.faltam === 0
  && tr8.veredito.tipo === 'tendencia' && tr8.veredito.texto.startsWith('Tendência (' + MIN + ' voltas)'), tr8 && tr8.veredito);
const banda2 = await contaDe(['bandaSaida: amostra.length >= MIN_TENDENCIA ? bandaDaReta', 'bandaSaida: amostra.length >= 2 ? bandaDaReta']);
t('controle: banda com 3 voltas (sem a trava do mínimo) reprova a régua de cima', !banda2.analisarFrenagemPorTrecho(pacote).trechos.every(bandaOk));

console.log('5. a TV do navegador só pinta o que o pacote diz');
const tela = readFileSync(new URL('../_design-reference/mockup-command-box-vista-piloto.html', import.meta.url), 'utf8');
const telaOk = (h) => /criarFrenagemDaSessao/.test(h) && /frDifM\(p\.vsTempo\.pisouM, p\.vsTempo\.foraDoPonto, I\.m\)/.test(h);
t('Frenagem da TV: pisada pelo foraDoPonto e régua do pacote', telaOk(tela));
t('controle: a TV de antes da régua única (09/11, 3 m na tela) reprova', !telaOk(readFileSync(new URL('../.claude-exec/obra-frenagem-trecho-20261109/_versoes/mockup-antes-regua5m-1109.html', import.meta.url), 'utf8')));
// os 2 gráficos do ponto (painel p1fast-frenagem-graficos-2105): tudo do pacote — veredito, faixa-alvo, pior rolagem,
// força da bolinha, comparação amarrada, banda da tendência e «faltam N»; nenhum número decidido na tela
const graficos = readFileSync(new URL('../.claude-exec/obra-frenagem-graficos-20261109/_versoes/mockup-antes-graficos-ponto-1109.html', import.meta.url), 'utf8');
const pontosWebOk = (h) => [/t\.veredito/, /t\.faixaAlvo/, /t\.piorRolagem\.volta === p\.volta/, /p\.forca/, /pSel\.comparacao\.contra/,
  /td\.vale \? \(campo === 'tempoS' \? td\.bandaTempo : td\.bandaSaida\)/, /td\.faltam/, /t\.ultimaVolta/].every(r => r.test(h));
t('TV web: os 2 gráficos do ponto pintam veredito, faixa, pior rolagem, força, comparação, banda e «faltam» do pacote', pontosWebOk(tela));
t('controle: a TV web de antes dos gráficos novos (09/11 ~21h) reprova', !pontosWebOk(graficos));
const app = readFileSync(new URL('../ios/p1fast-tv/Sources/TelaFrenagem.swift', import.meta.url), 'utf8');
const appAntes = readFileSync(new URL('../.claude-exec/obra-frenagem-graficos-20261109/_versoes/TelaFrenagem-antes-graficos-ponto-1109.swift', import.meta.url), 'utf8');
const pontosAppOk = (h) => [/let v = t\.veredito/, /fx = t\.faixaAlvo/, /t\.piorRolagem\?\.volta == p\.volta/, /p\.forca \?\? 0/, /c\.contra/,
  /td\.vale \? \(campoTempo \? td\.bandaTempo : td\.bandaSaida\)/, /\.faltam/, /ultimaVolta/].every(r => r.test(h));
t('app da Apple TV: os mesmos 2 gráficos, com os mesmos campos do pacote', pontosAppOk(app));
t('controle: o app de antes dos gráficos novos reprova', !pontosAppOk(appAntes));
// botão «todas as voltas» (item 8): a tela só liga a peça frenagem-outras-sessoes.js e pinta juntas.porTrecho como bolhas de fundo
const outrasWebOk = (h) => /data-frx-acao="outras"/.test(h) && /data-frx="calor"/.test(h) && /m\[0\]\.criarOutrasSessoes\(/.test(h)
  && /eo\.juntas\.porTrecho\[t\.nome\]/.test(h) && /outras\.mod\.textoDasOutras\(eo\)/.test(h);
const outrasAntes = readFileSync(new URL('../.claude-exec/obra-frenagem-graficos-20261109/_versoes/mockup-antes-outras-1109.html', import.meta.url), 'utf8');
t('TV web: botão «todas as voltas» liga a peça única e pinta o calor do pacote dela', outrasWebOk(tela));
t('controle: a TV web de antes do botão reprova', !outrasWebOk(outrasAntes));
// TROCA DE QUADROS (11/11 ~23h, Flávio): o «todas as voltas» SAIU DA TELA nas duas abas (Frenagem e Ponto ideal), web e app —
// a peça e o desenho do calor ficam no código (capacidade), mas nenhum botão o liga e o gráfico do ponto da web vai com semOutras
const corpoWeb = (h, nome) => { const i = h.indexOf('function ' + nome + '('), j = i < 0 ? -1 : h.indexOf('\n    function ', i + 10); return i < 0 ? '' : h.slice(i, j < 0 ? undefined : j); };
const foraDaTelaWeb = (h) => { const chamadas = [...h.matchAll(/frPontos\(([^\n]*)/g)].filter((m) => !/^t, F, sel/.test(m[1]));
  return chamadas.length >= 1 && chamadas.every((m) => /semOutras: true/.test(m[1])) && !/frPontos\(/.test(corpoWeb(h, 'htmlFrenagem')); };
t('TV web: o «todas as voltas» fora da tela (o gráfico do ponto vai com semOutras; a Frenagem não desenha o frPontos)', foraDaTelaWeb(tela));
t('controle: o gráfico do ponto sem semOutras reprova', !foraDaTelaWeb(tela.replace('{ semOutras: true, naTela', '{ naTela')));
const appPI = readFileSync(new URL('../ios/p1fast-tv/Sources/TelaPontoIdeal.swift', import.meta.url), 'utf8');
const outrasAppOk = (h) => /var calor: \[OutrasFrenagem\.Ponto\] = \[\]/.test(h) && /for q in quente/.test(h) && /0xFF, 0x8C, 0x42, 0\.24/.test(h);
const foraDaTelaApp = (fr, pi) => !/alternarOutras\(\)/.test(fr + pi) && !/equals: \.outras\b/.test(fr + pi);
t('app da Apple TV: o desenho do calor segue no gráfico (capacidade)', outrasAppOk(app));
t('controle: o app de antes do calor reprova', !outrasAppOk(readFileSync(new URL('../.claude-exec/obra-frenagem-graficos-20261109/_versoes/TelaFrenagem.swift.antes-outras-app-1109', import.meta.url), 'utf8')));
t('app da Apple TV: o «todas as voltas» fora da tela (nenhum botão nas abas Frenagem e Ponto ideal)', foraDaTelaApp(app, appPI));
t('controle: o botão de volta na Frenagem reprova', !foraDaTelaApp(app + '\nButton { alternarOutras() }', appPI));

console.log('7. botão «todas as voltas» (item 8): outras sessões viram MAPA DE CALOR, sem mexer na leitura da sessão da tela');
{
  const { criarOutrasSessoes, textoDasOutras, rotuloDaSessao } = await import('../web/command-box/cerebro/frenagem-outras-sessoes.js');
  const FIX = '../web/command-box/fixtures/volta-sozinha-2026-10-31/';
  const IDS = ['sessao-2026-10-31T16-35-20-358', 'sessao-2026-10-31T14-19-34-408', 'sessao-2026-10-31T14-11-22-032'];  // mais nova primeiro
  // a sessão da TELA é a de 13h35 (1 volta, sem freada): as outras gravações da pasta são a de 11h19 (27 freadas) e a de 11h11
  // (nenhuma volta fechada). Triagem 09/11: com a 11h19 na tela o mapa saía vazio de verdade (régua errada, não a conta).
  const ATUAL = 'sessao-2026-10-31T16-35-20-358';
  const linhasDe = (id) => {
    const ps = JSON.parse(gunzipSync(readFileSync(new URL(FIX + id + '.json.gz', import.meta.url))).toString('utf8')), out = [];
    for (const r of [...ps].sort((a, b) => a.parte - b.parte)) {
      if (!r || r.parte === 0) continue;
      const a = typeof r.amostras === 'string' ? JSON.parse(r.amostras) : r.amostras;
      if (Array.isArray(a)) out.push(...a);
    }
    return out;
  };
  const pedidos = [];
  const listar = async () => [...IDS.map(sessaoId => ({ sessaoId })), { sessaoId: '21-06' }];   // a gravação de DEV nunca entra
  const carregar = async (id) => { pedidos.push(id); if (id === 'quebrada') throw new Error('arquivo quebrado'); return carregarSessaoReplay(id, { baixarSessao: async () => linhasDe(id) }); };
  const criarCerebro = () => criarCerebroGpsTv({ guardarVoltas: true, guardarPontos: true });
  const frAntes = JSON.stringify(M.analisarFrenagemPorTrecho(pacote));
  const espera = async (o) => { for (let i = 0; i < 400 && (!o.estado().pedido || o.estado().carregando); i++) await new Promise(r => setTimeout(r, 25)); return o.estado(); };
  let mudancas = 0;
  const o = criarOutrasSessoes({ listar, carregar, criarCerebro, aoMudar: () => mudancas++ });
  t('antes do botão: nada baixado, texto vazio', pedidos.length === 0 && textoDasOutras(o.estado()) === '' && o.estado().pedido === false);
  o.pedir(ATUAL);
  const e1 = await espera(o);
  t('baixou as 3 sessões do arquivo, a mais nova primeiro; a gravação de DEV (21-06) ficou de fora', JSON.stringify(pedidos) === JSON.stringify(IDS), pedidos);
  t('a sessão da tela NÃO entra no mapa de calor', e1.juntas.sessoes.every(s => s.id !== ATUAL)
    && Object.values(e1.juntas.porTrecho).every(ps => ps.every(p => p.sessao !== ATUAL)), e1.juntas.sessoes.map(s => s.id));
  // conta de referência: o MESMO caminho da tela (cérebro comendo a gravação inteira → casa da TV → extrato), feito aqui à mão
  const extratoDireto = (id) => {
    const cc = criarCerebro(); let u = null;
    return carregarSessaoReplay(id, { baixarSessao: async () => linhasDe(id) }).then(({ pontos: pp }) => {
      for (const p of pp) { if (cc.feedGps(p)) u = p; }
      return M.extratoFrenagem(criarFrenagemDaSessao().ler(cc, cc.snapshot(pp[pp.length - 1].tWall + SEM_DADO_MS + 1)));
    });
  };
  const outras = IDS.filter(id => id !== ATUAL);
  const refs = {}; for (const id of outras) refs[id] = await extratoDireto(id);
  const porSessao = (j, id) => { const out = {}; for (const [nome, ps] of Object.entries(j.porTrecho)) { const f = ps.filter(p => p.sessao === id)
    .map(({ volta, m, kmhSaida, tempoS, valida }) => ({ volta, m, kmhSaida, tempoS, valida })); if (f.length) out[nome] = f; } return out; };
  t('cada ponto do mapa = a pisada que a própria tela daria naquela sessão (mesma conta)', outras.every(id => JSON.stringify(porSessao(e1.juntas, id)) === JSON.stringify(refs[id])),
    outras.map(id => Object.keys(refs[id]).length));
  const nRef = outras.reduce((a, id) => a + Object.values(refs[id]).reduce((b, ps) => b + ps.length, 0), 0);
  t('contagem: ' + nRef + ' passagens que freiaram, em ' + outras.filter(id => Object.keys(refs[id]).length).length + ' sessões; texto do botão bate',
    nRef === 27 && e1.juntas.voltas === 27 && e1.juntas.nSessoes === 1 && textoDasOutras(e1) === 'mapa de calor: 27 passagens de 1 sessão', textoDasOutras(e1));
  t('Curva 2 no mapa: V3 da 11h19 pisou em 38,2 m (o mesmo número que a tela dá quando a 11h19 está na tela)',
    (e1.juntas.porTrecho['CURVA 2'] || []).some(p => p.sessao === 'sessao-2026-10-31T14-19-34-408' && p.volta === 3 && p.m === 38.2 && p.rotulo === '31/10 11h19'));
  t('só quem freou entra (toda pisada é número)', Object.values(e1.juntas.porTrecho).every(ps => ps.every(p => Number.isFinite(p.m))));
  t('rótulo da sessão em Brasília: «31/10 13h35»', rotuloDaSessao('sessao-2026-10-31T16-35-20-358') === '31/10 13h35', rotuloDaSessao('sessao-2026-10-31T16-35-20-358'));
  t('a leitura da sessão da tela (tendência, veredito, faixa, melhor) não muda nada com as outras carregadas', JSON.stringify(M.analisarFrenagemPorTrecho(pacote)) === frAntes);
  const nPed = pedidos.length; o.pedir(ATUAL); await espera(o);
  t('apertar de novo não baixa nada outra vez', pedidos.length === nPed);
  o.usarAtual('sessao-2026-10-31T14-19-34-408');
  const e2 = o.estado();
  t('trocou a sessão da tela: a nova sai do mapa, sem baixar de novo', e2.juntas.voltas === 0
    && e2.juntas.sessoes.every(s => s.id !== 'sessao-2026-10-31T14-19-34-408') && pedidos.length === nPed && e2.versao > e1.versao);
  t('sem freada nas outras: o texto diz «nenhuma outra sessão do arquivo freou na pista (3 lidas)»', textoDasOutras(e2) === 'nenhuma outra sessão do arquivo freou na pista (3 lidas)', textoDasOutras(e2));
  // caminho infeliz: uma sessão quebrada não derruba as outras; lista que falha vira aviso honesto
  pedidos.length = 0;
  const oq = criarOutrasSessoes({ listar: async () => [{ sessaoId: 'quebrada' }, { sessaoId: 'sessao-2026-10-31T14-19-34-408' }], carregar, criarCerebro });
  oq.pedir(ATUAL); const eq = await espera(oq);
  t('sessão quebrada: as outras seguem, o erro fica registrado', eq.feitas === 2 && eq.juntas.nSessoes === 1 && /quebrado/.test(eq.erro || ''), [eq.feitas, eq.juntas.nSessoes, eq.erro]);
  const of = criarOutrasSessoes({ listar: async () => { throw new Error('sem rede'); }, carregar, criarCerebro });
  of.pedir(ATUAL); const ef = await espera(of);
  t('lista do arquivo falhou: texto «não deu para ler o arquivo: sem rede»', textoDasOutras(ef) === 'não deu para ler o arquivo: sem rede', textoDasOutras(ef));
  // controles (cópia mutada da conta, apagada no fim)
  const mapaOk = (J) => { const j = J.juntarOutrasSessoes(IDS.map(id => ({ id, extrato: id === ATUAL ? M.extratoFrenagem(fr) : refs[id] })), ATUAL);
    return j.sessoes.every(s => s.id !== ATUAL); };
  t('régua do «sessão da tela fora»: conta do repositório passa', mapaOk(M));
  t('controle: sem o filtro da sessão da tela, a régua reprova', !mapaOk(await contaDe(['(idAtual && x.id === idAtual)', '(false)'])));
  // na gravação real quem não freou já vem sem pisada; a régua usa uma passagem que diz «não freou» COM pisada preenchida
  const frNao = structuredClone(fr); const alvoNao = trecho(frNao, 'CURVA 2').passagens.find(p => p.volta === 2); alvoNao.freou = false;
  const soFreou = (J) => { const x = J.extratoFrenagem(frNao)['CURVA 2'] || [];
    return x.length === trecho(fr, 'CURVA 2').passagens.filter(p => p.freou).length - 1 && x.every(p => p.volta !== 2); };
  t('régua do «só quem freou»: conta do repositório passa', soFreou(M));
  t('controle: extrato sem o filtro «freou» reprova', !soFreou(await contaDe(['.filter(p => p.freou && p.pisou && Number.isFinite(p.pisou.m))', '.filter(p => p.pisou && Number.isFinite(p.pisou.m))'])));
  t('o botão repinta a tela a cada sessão lida', mudancas >= IDS.length);
}

console.log('9. rolagem PONDERADA pela força lateral (Flávio 11/11: «a rolagem [...] é feita de propósito por conta do deslocamento lateral»)');
const PERD = 'export const PERDENDO_FOLGA_G = 0.02, PERDENDO_CHEIO_G = 0.05;';
const M9 = await contaDe([PERD, 'export const PERDENDO_FOLGA_G = 99, PERDENDO_CHEIO_G = 0.05;']), fr9 = M9.analisarFrenagemPorTrecho(pacote);
{
  const M = M9, fr = fr9;   // a ponderação pura, sem a cobrança «perdendo velocidade» (seção 10)
  t('ponderação pura: pior rolagem do Placar = V1 0,35 s e a Curva 2 sem anel (os números de antes da cobrança de 11/11)',
    trecho(fr, 'CURVA DO PLACAR').piorRolagem && trecho(fr, 'CURVA DO PLACAR').piorRolagem.volta === 1 && trecho(fr, 'CURVA DO PLACAR').piorRolagem.s === 0.35 && trecho(fr, 'CURVA 2').piorRolagem == null);
  const ehOk = (f) => f.trechos.every(x => x.passagens.every(p => !(p.freou && p.rolagemS != null) || (
    p.rolagemCustaS >= 0 && p.rolagemCustaS <= p.rolagemS && p.rolagemCustaM >= 0 && p.rolagemCustaM <= p.rolagemM
    && Math.abs(p.rolagemApontandoS - (p.rolagemS - p.rolagemCustaS)) < 0.011)));
  t('toda passagem: 0 ≤ custa ≤ rolou (s e m) e apontando = rolou − custa', ehOk(fr));
  t('aderência de referência por curva = a maior G total das válidas (31/10: 1,14 a 1,30 G)', fr.trechos.every(x => x.aderenciaG >= 1.14 && x.aderenciaG <= 1.3)
    && trecho(fr, 'CURVA 2').aderenciaG === 1.3 && trecho(fr, 'CURVA DO PLACAR').aderenciaG === 1.26, fr.trechos.map(x => x.aderenciaG));
  const RL = M.rankingRolagem(fr), pl = RL.porCurva.find(c => c.nome === 'CURVA DO PLACAR');
  t('Placar: rolou 2,00 s (mediana) mas só 0,24 s custam — 1,78 s apontando com o carro de lado', pl && pl.medianaTotalS === 2 && pl.medianaS === 0.24 && pl.medianaApontandoS === 1.78, pl);
  t('ranking ordena pela rolagem que CUSTA: "S" em 1º (0,34 s), soma 1,42 s de 9,72 s rolando', RL.ponderada === true && RL.porCurva[0].nome === 'CURVA "S"'
    && RL.porCurva[0].medianaS === 0.34 && RL.somaS === 1.42 && RL.somaTotalS === 9.72, [RL.porCurva[0].nome, RL.somaS, RL.somaTotalS]);
  // controle 1: sem força lateral (ga apagado) o pneu fica «livre» ao rolar e a rolagem volta a custar quase toda
  const semLat = structuredClone(pacote); for (const v of semLat.voltas) for (const q of v.perfil || []) q.ga = null;
  const v3s = pas(trecho(M.analisarFrenagemPorTrecho(semLat), 'CURVA 2'), 3);
  t('controle: sem G lateral a V3 da Curva 2 custa ≥ 90% do que rolou e volta a «perda»', v3s && v3s.rolagemCustaS >= 0.9 * v3s.rolagemS && v3s.nivelRolagem === 'perda',
    v3s && [v3s.rolagemS, v3s.rolagemCustaS, v3s.nivelRolagem]);
  // controle 2: conta sem o peso (todo instante custa cheio) reprova a régua da V3 e do Placar
  const semPeso = await contaDe(['const peso = refG > 0 ? 1 - Math.min(1, g / (refG * USO_DO_PNEU_CHEIO)) : 1;', 'const peso = 1;']);
  const frSP = semPeso.analisarFrenagemPorTrecho(pacote), v3sp = pas(trecho(frSP, 'CURVA 2'), 3);
  t('controle: sem o peso a V3 da Curva 2 custa 1,72 s (a régua de cima reprovaria)', v3sp && v3sp.rolagemCustaS === 1.72 && v3sp.nivelRolagem === 'perda', v3sp && v3sp.rolagemCustaS);
  // controle 3: limite de uso do pneu na fonte (0,85) — com 0,5 quase tudo vira «apontando»; a régua lê a constante
  t('limite de pneu cheio = 0,85 (USO_DO_PNEU_CHEIO, mesmo número do meio de curva antigo)', M.USO_DO_PNEU_CHEIO === 0.85);
  const meio = await contaDe(['export const USO_DO_PNEU_CHEIO = 0.85;', 'export const USO_DO_PNEU_CHEIO = 0.5;']);
  const v3m = pas(trecho(meio.analisarFrenagemPorTrecho(pacote), 'CURVA 2'), 3);
  t('controle: com 0,5 a V3 custa menos (0 s) — a régua de 0,07 s reprovaria', v3m && v3m.rolagemCustaS < 0.07, v3m && v3m.rolagemCustaS);
}

console.log('10. linha do tempo da freada, forma pela mediana de 5 leituras e rolagem perdendo velocidade (11/11)');
{
  const B = await import('../web/command-box/cerebro/cerebro-tv-blocos-gps.js');
  const lista = pacote.trechos.lista;
  // as leituras cruas de cada passagem, pelo recorte da casa (o mesmo que a conta recebe), e a mediana de 5 refeita aqui
  const med5 = (xs) => xs.map((_, k) => { const j = xs.slice(Math.max(0, k - 2), k + 3).sort((a, b) => a - b); return j[Math.floor(j.length / 2)]; });
  const leituras = (volta, nome) => { const v = pacote.voltas.find(x => x.n === volta), tl = lista.find(x => x.nome === nome);
    const rc = v && v.perfil ? B.recorte(v.perfil, tl.de, tl.ate, B.ANTES_DA_ENTRADA_M) : null; if (!rc) return null;
    const pts = rc.pts.filter(q => q.gl != null).map(q => ({ t: q.t, m: q.d - rc.dEnt, gl: q.gl, z: q.z, kmh: q.kmh })); const gF = med5(pts.map(q => q.gl)); pts.forEach((q, k) => { q.gF = gF[k]; }); return { pts, rc }; };
  const erros = [];
  let nPas = 0, nDec = 0;
  const regua = (F) => { const er = [];
    for (const tr of F.trechos) for (const p of tr.passagens.filter(p => p.freou)) {
      const L = leituras(p.volta, tr.nome), T = p.tempo, onde = tr.nome + ' V' + p.volta;
      if (!L || !T) { er.push(onde + ': sem tempo'); continue; }
      const mk = T.marcos, pts = L.pts, emM = (m) => pts.reduce((a, q) => (Math.abs(q.m - m) < Math.abs(a.m - m) ? q : a));
      // toque = início da ação (acao.m) e pisou/pico/soltou = os metros da Frenagem
      if (mk.toque.m !== p.acao.m || mk.pisou.m !== p.pisou.m || mk.soltou.m !== p.soltou.m || (p.pico && mk.pico.m !== p.pico.m)) er.push(onde + ': metro de marco ≠ o da Frenagem');
      // tirou o pé: a leitura do «tirou» tem a mediana ≥ −0,03 e todas entre ela e o toque têm a mediana < −0,03
      const kT = pts.indexOf(emM(mk.tirouPe.m)), kQ = pts.indexOf(emM(mk.toque.m));
      if (!(pts[kT].gF >= -0.03) || pts.slice(kT + 1, kQ).some(q => q.gF >= -0.03) || pts[kQ].t - pts[kT].t > 3 + 1e-9) er.push(onde + ': tirou o pé em ' + mk.tirouPe.m + ' m não é o último G ≥ −0,03 antes do toque');
      // o km/h do «tirou o pé» (11/11: o Formato da freada mostra «TIROU O PÉ … a X km/h») = a velocidade da MESMA leitura
      const kmhT = pts[kT].kmh == null ? null : Math.round(pts[kT].kmh * 10) / 10;
      if (mk.tirouPe.kmh !== kmhT) er.push(onde + ': km/h do tirou o pé ' + mk.tirouPe.kmh + ' ≠ ' + kmhT + ' da leitura');
      // os segundos de cada marco contados do «tirou o pé»
      const t0 = pts[kT].t;
      if (Math.abs(mk.toque.s - (pts[kQ].t - t0)) > 0.006) er.push(onde + ': toque ' + mk.toque.s + ' s ≠ ' + (pts[kQ].t - t0).toFixed(3));
      // a linha: um décimo a cada 0,1 s de −0,5 s até soltou + 0,3 s; f = −média das leituras cruas do décimo
      if (T.linha[0].s !== -0.5 || Math.abs(T.ateS - (mk.soltou.s + 0.3)) > 0.051) er.push(onde + ': a linha vai de ' + T.linha[0].s + ' a ' + T.ateS + ' s');
      for (const d of T.linha) {
        const no = pts.filter(q => q.t >= t0 + d.s - 1e-9 && q.t < t0 + d.s + 0.1 - 1e-9), e = no.length ? -no.reduce((x, q) => x + q.gl, 0) / no.length : null;
        nDec++;
        if (e == null ? d.f != null : d.f == null || Math.abs(d.f - e) > 0.0011) { er.push(onde + ' décimo ' + d.s + ' s: ' + d.f + ' ≠ ' + (e == null ? e : e.toFixed(3))); break; }
      }
      nPas++;
    }
    return er; };
  erros.push(...regua(fr));
  t('linha do tempo em toda passagem que freou (' + nPas + ' passagens, ' + nDec + ' décimos): marcos e décimos = as leituras cruas, alinhados no «tirou o pé»', nPas >= 27 && erros.length === 0, erros.slice(0, 4));
  const c01 = trecho(fr, 'CURVA 01'), v3 = pas(c01, 3), v2 = pas(c01, 2);
  t('Curva 01: V3 toque 45,8 m e pisou 49,3 m; V2 toque 22,9 m e pisou 35,2 m (a referência medida na janela antes)', v3.tempo.marcos.toque.m === 45.8 && v3.tempo.marcos.pisou.m === 49.3 && v2.tempo.marcos.toque.m === 22.9 && v2.tempo.marcos.pisou.m === 35.2,
    [v3.tempo.marcos, v2.tempo.marcos]);
  const mT1 = await contaDe(['export const TIROU_PE_G = -0.03;', 'export const TIROU_PE_G = -0.10;']);
  t('CONTROLE «tirou o pé» com −0,10 G → reprova', regua(mT1.analisarFrenagemPorTrecho(pacote)).some(e => /tirou o pé/.test(e)));
  const mT3 = await contaDe(['kmh: comG[kTirou].kmh == null ? null : r1(comG[kTirou].kmh)', 'kmh: comG[kToque].kmh == null ? null : r1(comG[kToque].kmh)']);
  t('CONTROLE km/h do «tirou o pé» lido no toque (outra leitura) → reprova', regua(mT3.analisarFrenagemPorTrecho(pacote)).some(e => /km\/h do tirou o pé/.test(e)));
  const mT2 = await contaDe(['r3(-no.reduce((x, q) => x + q.gl, 0) / no.length)', 'r3(-no[0].gl)']);
  t('CONTROLE décimo pela 1ª leitura no lugar da média → reprova', regua(mT2.analisarFrenagemPorTrecho(pacote)).some(e => /décimo/.test(e)));
  // a forma: gf de cada ponto da série = a mediana de 5 refeita das leituras com o zero do box, no metro do ponto
  const reguaGf = (F) => { const er = []; let n = 0;
    for (const tr of F.trechos) for (const se of tr.series) {
      const L = leituras(se.volta, tr.nome); if (!L) continue;
      const cz = L.pts.filter(q => q.z === true), gz = med5(cz.map(q => q.gl));
      for (const q of se.pts) {
        let e = null;
        for (let k = 0; k < cz.length - 1; k++) if (cz[k].m <= q.m + 1e-9 && cz[k + 1].m >= q.m - 1e-9) { const f = cz[k + 1].m > cz[k].m ? Math.min(1, Math.max(0, (q.m - cz[k].m) / (cz[k + 1].m - cz[k].m))) : 0; e = gz[k] + (gz[k + 1] - gz[k]) * f; break; }
        if (e == null || q.gf == null) continue;
        n++;
        if (Math.abs(q.gf - e) > 0.0011) { er.push(tr.nome + ' V' + se.volta + ' ' + q.m + ' m: gf ' + q.gf + ' ≠ ' + e.toFixed(3)); break; }
      }
    }
    return { er, n }; };
  const G1 = reguaGf(fr);
  t('forma: gf de cada ponto da série (' + G1.n + ') = a mediana de 5 leituras refeita das leituras cruas', G1.n > 2000 && G1.er.length === 0, G1.er.slice(0, 3));
  const mG = await contaDe(['export const FILTRO_LEITURAS = 5;', 'export const FILTRO_LEITURAS = 1;']);
  t('CONTROLE mediana de 1 leitura (sem filtro) → reprova', reguaGf(mG.analisarFrenagemPorTrecho(pacote)).er.length > 0);
  // rolagem perdendo velocidade: perda = (km/h no soltou − km/h na retomada) ÷ s rolando ÷ G; base = a menor das válidas
  const reguaPerd = (F, F9) => { const er = [];
    for (const tr of F.trechos) {
      const ps = tr.passagens.filter(p => p.freou && p.rolagemS != null), cp = ps.filter(p => p.perdaRolG != null);
      const base = cp.some(p => p.valida) ? Math.min(...cp.filter(p => p.valida).map(p => p.perdaRolG)) : null;
      for (const p of ps) {
        const p9 = pas(trecho(F9, tr.nome), p.volta), onde = tr.nome + ' V' + p.volta;
        const espPerda = p.rolagemS > 0.3 && p.soltou.kmh != null && p.retomada && p.retomada.kmh != null ? (p.soltou.kmh - p.retomada.kmh) / 3.6 / p.rolagemS / 9.80665 : null;
        if (espPerda == null ? p.perdaRolG != null : p.perdaRolG == null || Math.abs(p.perdaRolG - espPerda) > 0.0011) er.push(onde + ': perda ' + p.perdaRolG + ' ≠ ' + espPerda);
        const fator = p.perdaRolG != null && base != null ? Math.max(0, Math.min(1, (p.perdaRolG - base - 0.02) / 0.05)) : 0;
        const espS = Math.min(p.rolagemS, p9.rolagemCustaS + (p.rolagemS - p9.rolagemCustaS) * fator);
        if (Math.abs(p.rolagemCustaS - espS) > 0.011) er.push(onde + ': custa ' + p.rolagemCustaS + ' ≠ ' + espS.toFixed(2) + ' (fator ' + fator.toFixed(2) + ')');
      }
    }
    return er; };
  const eP = reguaPerd(fr, fr9);
  t('perdendo velocidade: em toda passagem a perda e o custo = a fórmula refeita (base = menor perda das válidas, folga 0,02 G, cheio em +0,05 G)', eP.length === 0, eP.slice(0, 4));
  const c2 = trecho(fr, 'CURVA 2'), pl = trecho(fr, 'CURVA DO PLACAR');
  t('31/10: Curva 01 V3 +0,087 G acima da base → a rolagem inteira custa (1,60 s); Curva 2 V1 +0,106 G → custa 0,76 s de 0,76 s; Placar V2 +0,045 G → metade da parte apontando volta',
    v3.perdaRolAcimaG === 0.087 && v3.rolagemCustaS === 1.6 && pas(c2, 1).perdaRolAcimaG === 0.106 && pas(c2, 1).rolagemCustaS === 0.76 && pas(pl, 2).perdaRolAcimaG === 0.045 && pas(pl, 2).rolagemPerdendoS === 0.76,
    [v3.perdaRolAcimaG, v3.rolagemCustaS, pas(c2, 1).perdaRolAcimaG, pas(c2, 1).rolagemCustaS, pas(pl, 2).perdaRolAcimaG, pas(pl, 2).rolagemPerdendoS]);
  t('quem está na base da curva não paga nada (V2 da Curva 01, V3 da Curva 2)', v2.rolagemPerdendoS === 0 && pas(c2, 3).rolagemPerdendoS === 0);
  t('rolagem até 0,3 s não mede perda (ruído do GPS)', fr.trechos.every(x => x.passagens.every(p => !(p.rolagemS != null && p.rolagemS <= 0.3) || p.perdaRolG === null)));
  t('CONTROLE cobrança desligada → a régua reprova (o custo fica o da ponderação pura)', reguaPerd(fr9, fr9).some(e => /custa/.test(e)));
  const RL = M.rankingRolagem(fr);
  t('ranking: a mediana do que voltou a custar por perder velocidade vai ao painel (Curva 2: 0,57 s)', RL.porCurva.find(c => c.nome === 'CURVA 2').medianaPerdendoS === 0.57, RL.porCurva.map(c => [c.nome, c.medianaPerdendoS]));
}

console.log(`\n${ok} ok, ${fail} falha${fail === 1 ? '' : 's'}`);
process.exit(fail ? 1 : 0);
