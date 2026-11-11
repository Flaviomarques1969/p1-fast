// CATRACA da visão «PONTO IDEAL» de freada (Flávio, 09/11/2026 ~22h30, painel p1fast-frenagem-grafico-unico-2232 = C
// alterada: aba premium com A ponto × custo total e B mapa de compromisso + tendência por trecho no mapa da pista).
// Conta: web/command-box/cerebro/cerebro-frenagem-custo.js (analisarPontoIdeal); casa da TV: criarPontoIdealDaSessao
// (cerebro-tv-visoes.js), a MESMA página e o MESMO pacote da Frenagem.
// Gravação real: 31/10 14h19 UTC (11h19 de Brasília), lida pelo MESMO caminho do replay (carregarSessaoReplay).
// A régua sai da FONTE: o custo de cada passagem é refeito aqui, com código próprio, do PERFIL da volta (d, t, p) e das
// pisadas do pacote da Frenagem — nunca lido da própria conta. Prioridade = mediana do peso refeita aqui.
// Controles (mutação numa cópia ao lado da conta, apagada no fim — mesmo molde da catraca da Frenagem):
//   - janela que para na LINHA DE ENTRADA da seguinte (sem a pisada mais cedo dela): a régua do custo reprova;
//   - prioridade por TERÇOS puros (1ª versão, 09/11): a régua da prioridade reprova;
//   - empate escrito com 0,1 s à mão (em vez de IGUAL_S): a régua do empate reprova.
// Tendência (8 passagens) provada numa página SINTÉTICA de custo conhecido (parábola com vale em 40 m; e reta que cai =
// «ainda ganha freando mais tarde»), porque 31/10 só tem 3 voltas válidas.
// Uso: node tests/node-smoke-tv-ponto-ideal.mjs
import { readFileSync, writeFileSync, unlinkSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import { criarCerebroGpsTv } from '../web/command-box/cerebro/cerebro-gps-tv.js';
import { criarPaginaAoVivo } from '../web/command-box/cerebro/cerebro-pagina-volta.js';
import { analisarFrenagemPorTrecho } from '../web/command-box/cerebro/cerebro-frenagem-trecho.js';
import { analisarPontoIdeal, IGUAL_S, MIN_TENDENCIA, PRIORIDADE_FOLGA, MELHORES_NA_TELA, PONTOS_DA_PARABOLA } from '../web/command-box/cerebro/cerebro-frenagem-custo.js';
import { criarFrenagemDaSessao, criarPontoIdealDaSessao, VISOES } from '../web/command-box/cerebro/cerebro-tv-visoes.js';
import { carregarSessaoReplay } from '../web/command-box/replay-tv.js';
import { multiplicarParaTeste } from './apoio-ponto-ideal-sintetico.mjs';
import { telaUnicaDoPonto, plantarNaVisaoPonto } from './apoio-ponto-tela-unica.mjs';

let ok = 0, fail = 0;
const t = (nome, cond, extra) => { if (cond) { ok++; console.log('  ok ', nome); } else { fail++; console.log('  FAIL', nome, extra !== undefined ? JSON.stringify(extra) : ''); } };

const DIR = new URL('../web/command-box/cerebro/', import.meta.url);
const FONTE = new URL('cerebro-frenagem-custo.js', DIR);
const fonteConta = readFileSync(FONTE, 'utf8');
async function contaDe(trocas) {
  let s = fonteConta;
  for (const [de, para] of trocas) { if (!s.includes(de)) throw new Error('mutação não achou: ' + de); s = s.replace(de, para); }
  const arq = new URL('.mut-ponto-ideal-' + process.pid + '-' + Math.random().toString(36).slice(2) + '.js', DIR);
  writeFileSync(arq, s);
  try { return await import(arq.href); } finally { unlinkSync(arq); }
}

// ── a gravação de 31/10 pelo caminho do replay ──
const partes = JSON.parse(gunzipSync(readFileSync(new URL('../web/command-box/fixtures/volta-sozinha-2026-10-31/sessao-2026-10-31T14-19-34-408.json.gz', import.meta.url))).toString('utf8'));
const linhas = [];
for (const r of [...partes].sort((a, b) => a.parte - b.parte)) {
  if (!r || r.parte === 0) continue;
  const a = typeof r.amostras === 'string' ? JSON.parse(r.amostras) : r.amostras;
  if (Array.isArray(a)) linhas.push(...a);
}
const { pontos } = await carregarSessaoReplay('sessao-2026-10-31T14-19-34-408', { baixarSessao: async () => linhas });
const c = criarCerebroGpsTv({ guardarVoltas: true, guardarPontos: true });
for (const p of pontos) c.feedGps(p);
const pagina = criarPaginaAoVivo().ler(c, { transmissaoAcabou: true });
const fr = analisarFrenagemPorTrecho(pagina);
const P = analisarPontoIdeal(pagina, fr);

// ── régua própria: tempo e km/h no perfil por distância ──
function interp(perfil, d, campo) {
  if (d < perfil[0].d - 0.5 || d > perfil[perfil.length - 1].d + 0.5) return null;
  let k = 1; while (k < perfil.length - 1 && perfil[k].d < d) k++;
  const a = perfil[k - 1], b = perfil[k];
  if (a[campo] == null || b[campo] == null) return null;
  const f = b.d > a.d ? Math.min(1, Math.max(0, (d - a.d) / (b.d - a.d))) : 0;
  return a[campo] + (b[campo] - a[campo]) * f;
}
const linhaD = (perfil, fracao, de = 0) => { for (let k = de; k < perfil.length; k++) if (perfil[k].p >= fracao) return k; return -1; };
const lista = pagina.trechos.lista;
const cedo = (tf) => { const ps = tf.passagens.filter(p => p.valida && p.freou && p.pisou).map(p => p.pisou.m); return ps.length ? Math.min(...ps) : null; };
/** custo (s) da passagem pela régua: entrada (ou pisada mais cedo antes dela) → pisada mais cedo da curva seguinte */
function custoRegua(k, volta) {
  const tf = fr.trechos[k], seg = fr.trechos[k + 1] || null, tr = lista[tf.i], prox = seg ? lista[seg.i] : null;
  const v = pagina.voltas.find(q => q.n === volta); if (!v || !v.perfil || v.perfil.length < 3) return null;
  const pf = v.perfil, iE = linhaD(pf, tr.de); if (iE < 0) return null;
  const iS = linhaD(pf, tr.ate, iE); if (iS < 0) return null;
  const c0 = cedo(tf), ini = pf[iE].d + (c0 != null && c0 < 0 ? c0 : 0);
  let fim;
  if (prox) { const iP = linhaD(pf, prox.de, iS); if (iP < 0) return null; const cp = cedo(seg); fim = pf[iP].d + (cp != null ? cp : 0); }
  else fim = pf[pf.length - 1].d;
  const t0 = interp(pf, ini, 't'), t1 = interp(pf, fim, 't');
  return t0 == null || t1 == null ? null : t1 - t0;
}
const ACHA = (Pk, nome) => Pk.trechos.find(x => x.nome === nome);

// ── 1. a conta lê a gravação inteira ──
console.log('1. gravação 31/10: uma curva por trecho da Frenagem, custo em segundos');
t('pacote ok, sem motivo', P.ok === true && P.motivo == null, P.motivo);
t('uma curva por trecho da Frenagem, na mesma ordem', P.trechos.map(x => x.nome).join('|') === fr.trechos.map(x => x.nome).join('|'), P.trechos.map(x => x.nome));
t('régua de empate = IGUAL_S da Frenagem (0,04 s, uma leitura do RaceBox)', P.igualS === IGUAL_S && IGUAL_S === 0.04);
t('régua viva: a gravação tem passagens medidas em todas as curvas', P.trechos.every(x => x.passagens.some(p => p.totalS != null)));

// ── 2. custo refeito do perfil (régua própria) ──
console.log('2. custo de cada passagem = tempo da entrada até a pisada mais cedo da seguinte (refeito do perfil)');
function custoBate(Pk) {
  const erros = [];
  Pk.trechos.forEach((x, k) => x.passagens.forEach(p => {
    if (p.totalS == null) return;
    const r = custoRegua(k, p.volta);
    if (r == null || Math.abs(r - p.totalS) > 0.002) erros.push(x.nome + ' V' + p.volta + ' conta ' + p.totalS + ' régua ' + (r == null ? null : r.toFixed(3)));
  }));
  return erros;
}
const nMedidas = P.trechos.reduce((s, x) => s + x.passagens.filter(p => p.totalS != null).length, 0);
const errosCusto = custoBate(P);
t('custo de todas as ' + nMedidas + ' passagens medidas bate com a régua (±0,002 s)', nMedidas >= 14 && errosCusto.length === 0, errosCusto.slice(0, 4));
t('curva + reta = custo total (±0,002 s)', P.trechos.every(x => x.passagens.every(p => p.totalS == null || Math.abs(p.curvaS + p.retaS - p.totalS) <= 0.002)));
t('última curva vai até a linha de chegada', P.trechos[P.trechos.length - 1].ateNome === 'CHEGADA' && P.trechos[P.trechos.length - 1].janela.fimProxM == null);
const Pjanela = (await contaDe([['const fimProxM = cedoProx != null ? cedoProx : 0;', 'const fimProxM = 0;']])).analisarPontoIdeal(pagina, fr);
t('controle: janela que para na linha de entrada da seguinte → a régua do custo reprova', custoBate(Pjanela).length > 0);

// ── 3. melhor, empate e «deixou na pista» ──
console.log('3. menor custo, empate (≤ 0,04 s) e quanto a última volta deixou');
function empateBate(Pk) {
  return Pk.trechos.every(x => {
    const val = x.passagens.filter(p => p.valida && p.totalS != null);
    if (!val.length) return true;
    const min = Math.min(...val.map(p => p.totalS)), m = val.find(p => p.totalS === min);
    return x.melhor && x.melhor.volta === m.volta && val.every(p => Math.abs(p.deltaS - (p.totalS - min)) <= 0.0015
      && p.empate === (p !== m && p.totalS - min <= IGUAL_S + 1e-9) && p.melhor === (p === m));
  });
}
t('menor custo e diferença de cada volta = régua; descartada nunca é «melhor»', empateBate(P) && P.trechos.every(x => x.passagens.every(p => p.valida || !p.melhor)));
const Pemp = (await contaDe([['p.deltaS <= IGUAL_S + 1e-9;', 'p.deltaS <= 0.1;']])).analisarPontoIdeal(pagina, fr);
const temEntre = P.trechos.some(x => x.passagens.some(p => p.valida && p.deltaS > IGUAL_S && p.deltaS <= 0.1));
t('régua viva: 31/10 tem passagem entre 0,04 e 0,1 s acima da melhor', temEntre);
t('controle: empate escrito com 0,1 s à mão → a régua do empate reprova', !empateBate(Pemp));
const somaRegua = P.trechos.reduce((s, x) => {
  const val = x.passagens.filter(p => p.valida && p.totalS != null); if (!val.length) return s;
  const ult = val.reduce((a, p) => (p.volta > a.volta ? p : a)); return s + ult.totalS - Math.min(...val.map(p => p.totalS));
}, 0);
t('«a última volta deixou X s» = soma da régua (±0,01 s)', P.resumo && Math.abs(P.resumo.deixouS - somaRegua) <= 0.01, [P.resumo && P.resumo.deixouS, somaRegua]);

// ── 4. prioridade pela mediana do peso da saída ──
console.log('4. prioridade: peso da saída × mediana das curvas da pista (folga ±15%)');
function prioridadeBate(Pk) {
  const pesos = Pk.trechos.filter(x => x.peso != null).map(x => x.peso).sort((a, b) => a - b);
  const n = pesos.length, med = n % 2 ? pesos[(n - 1) / 2] : (pesos[n / 2 - 1] + pesos[n / 2]) / 2;
  return Pk.trechos.filter(x => x.peso != null).every(x => x.prioridade === (x.peso >= med * (1 + PRIORIDADE_FOLGA) ? 'saida' : x.peso <= med * (1 - PRIORIDADE_FOLGA) ? 'tempo' : 'equilibrio'));
}
t('peso da saída medido em todas as curvas com volta válida', P.trechos.every(x => x.peso != null && x.peso > 0));
t('peso = tempo da reta ÷ km/h média da reta (V da melhor, ordem de grandeza 0,01–0,3 s por km/h)', P.trechos.every(x => x.peso > 0.01 && x.peso < 0.3), P.trechos.map(x => x.peso));
t('prioridade = régua da mediana ±15%', prioridadeBate(P), P.trechos.map(x => x.nome + ':' + x.prioridade));
const Pter = (await contaDe([["t.prioridade = comPeso.length < 3 ? 'equilibrio' : t.peso >= med * (1 + PRIORIDADE_FOLGA) ? 'saida'\n      : t.peso <= med * (1 - PRIORIDADE_FOLGA) ? 'tempo' : 'equilibrio';",
  "const ix = comPeso.indexOf(t); t.prioridade = ix < comPeso.length / 3 ? 'tempo' : ix >= comPeso.length * 2 / 3 ? 'saida' : 'equilibrio';"]])).analisarPontoIdeal(pagina, fr);
t('controle: prioridade por terços puros (1ª versão) → a régua reprova', !prioridadeBate(Pter));

// ── 5. números do estudo de 31/10 (rodado na conversa de 09/11 ~23h, ficha da obra) ──
console.log('5. estudo 31/10: o que a tela mostra');
const placar = ACHA(P, 'CURVA DO PLACAR'), bruxa = ACHA(P, 'CURVA DA BRUXA'), oposta = ACHA(P, 'CURVA DA RETA OPOSTA');
t('Placar: V2 menor custo, V3 em empate', placar && placar.melhor.volta === 2 && placar.passagens.find(p => p.volta === 3).empate === true, placar && placar.passagens.map(p => [p.volta, p.deltaS, p.empate]));
t('Bruxa e Reta Oposta = «o tempo na curva manda»', bruxa && oposta && bruxa.prioridade === 'tempo' && oposta.prioridade === 'tempo');
t('demais curvas = equilíbrio', P.trechos.filter(x => x !== bruxa && x !== oposta).every(x => x.prioridade === 'equilibrio'), P.trechos.map(x => x.prioridade));
t('3 voltas válidas < ' + MIN_TENDENCIA + ': «observação, não regra», sem curva de tendência', P.trechos.every(x => !x.tendencia.vale && x.tendencia.curva == null && x.tendencia.faltam === MIN_TENDENCIA - x.tendencia.n && /Observação, não regra/.test(x.veredito)));
t('faixa observada = pisada da melhor ± 5 m', P.trechos.every(x => !x.melhor || x.melhor.pisouM == null || (Math.abs(x.faixa.deM - (x.melhor.pisouM - 5)) < 0.06 && Math.abs(x.faixa.ateM - (x.melhor.pisouM + 5)) < 0.06)));

// ── 6. mapa: o ponto ideal fica NO traçado da volta de menor custo ──
console.log('6. mapa da pista');
const mapaErros = [];
P.trechos.forEach((x, k) => {
  if (!x.melhor || x.melhor.pisouM == null) return;
  const tr = lista[fr.trechos[k].i], v = pagina.voltas.find(q => q.n === x.melhor.volta), pf = v.perfil, d = pf[linhaD(pf, tr.de)].d + x.melhor.pisouM;
  const ex = interp(pf, d, 'x'), ey = interp(pf, d, 'y');
  if (!x.mapa.ideal || Math.hypot(ex - x.mapa.ideal.x, ey - x.mapa.ideal.y) > 0.2) mapaErros.push(x.nome);
});
t('ponto ideal no mapa = posição da pisada da melhor no perfil (±0,2)', mapaErros.length === 0, mapaErros);
t('cada curva tem cartão de tendência com as voltas válidas em ordem', P.trechos.every(x => x.tendenciaVoltas.map(q => q.volta).join() === x.passagens.filter(p => p.valida && p.totalS != null).map(p => p.volta).sort((a, b) => a - b).join()));

// ── 7. B: linhas de custo igual ──
console.log('7. B · mapa de compromisso');
// tolerância: o pacote publica o peso com 4 casas (r4) e a conta usa o inteiro → até 0,00005 × km/h de saída (≈ 0,006 s a
// 125 km/h; triagem 09/11: a 1ª régua com 0,002 s reprovou 6 de 7 curvas por esse arredondamento, máx. 0,0056 s)
const linhaZeroBate = (Pk) => Pk.trechos.every(x => {
  if (!x.compromisso) return false; const z = x.compromisso.linhas.find(l => l.deltaS === 0);
  return z && Math.abs(x.melhor.curvaS - (z.c + x.peso * x.melhor.kmhSaida)) <= 0.00005 * x.melhor.kmhSaida + 0.001;
});
t('linha zero passa pela melhor: curvaS = c + peso × saída', linhaZeroBate(P));
const Psinal = (await contaDe([['melhor.curvaS - peso * melhor.kmhSaida', 'melhor.curvaS + peso * melhor.kmhSaida']])).analisarPontoIdeal(pagina, fr);
t('controle: linha de custo com o sinal da saída trocado → a régua reprova', !linhaZeroBate(Psinal));
t('km/h que pagam 1 s = 1 ÷ peso', P.trechos.every(x => Math.abs(x.compromisso.kmhPorS - 1 / x.peso) <= 0.06));

// ── 8. tendência numa página sintética de custo conhecido ──
console.log('8. tendência (' + MIN_TENDENCIA + ' passagens) numa página sintética');
t('mínimo da regra = 25 voltas válidas (ordem do Flávio, 09/11 23h4x; era 8)', MIN_TENDENCIA === 25, MIN_TENDENCIA);
function paginaSintetica(custoDe) {
  const VEL = 30;   // m/s constantes; a única diferença entre voltas é o atraso «perdido» logo depois da entrada da curva 1
  // pisadas de 20 a 60 m, MIN_TENDENCIA + 1 voltas (com 8 eram 9 de 5 em 5 m)
  const pisadas = Array.from({ length: MIN_TENDENCIA + 1 }, (_, k) => Math.round((20 + k * 40 / MIN_TENDENCIA) * 10) / 10);
  const voltas = pisadas.map((m, k) => {
    const extra = custoDe(m), perfil = [];
    for (let d = 0; d <= 1000; d += 1) perfil.push({ d, p: d / 1000, t: d / VEL + (d > 120 ? extra : 0), kmh: VEL * 3.6, x: d, y: 0 });
    return { n: k + 1, perfil };
  });
  const lista = [{ de: 0.1, ate: 0.2, entrada: { x: 100, y: 0 }, apice: { x: 150, y: 0 } }, { de: 0.5, ate: 0.6, entrada: { x: 500, y: 0 }, apice: { x: 550, y: 0 } }];
  const trechos = [0, 1].map(i => ({ i, nome: 'CURVA ' + (i + 1), passagens: voltas.map((v, k) => ({ volta: v.n, valida: true, freou: true, pisou: { m: i === 0 ? pisadas[k] : 30 }, kmhSaida: VEL * 3.6 })) }));
  return { pagina: { trechos: { lista }, voltas }, fr: { ok: true, trechos } };
}
const vale = paginaSintetica(m => 0.002 * (m - 40) ** 2), Sv = analisarPontoIdeal(vale.pagina, vale.fr).trechos[0];
t('vale em 40 m: tendência vale, forma «vale», ponto ideal 40 m', Sv.tendencia.vale && Sv.tendencia.forma === 'vale' && Math.abs(Sv.tendencia.idealM - 40) <= 2, Sv.tendencia);
t('faixa ideal cerca os 40 m e fica dentro das pisadas', Sv.faixa.deM < 40 && Sv.faixa.ateM > 40 && Sv.faixa.deM >= 20 && Sv.faixa.ateM <= 60, Sv.faixa);
t('veredito diz «Ponto ideal 40 m»', /^Ponto ideal 4[0-1] m/.test(Sv.veredito), Sv.veredito);
const tarde = paginaSintetica(m => 0.01 * (60 - m)), St = analisarPontoIdeal(tarde.pagina, tarde.fr).trechos[0];
t('custo que só cai com pisada mais tarde: «ainda ganha freando mais tarde»', St.tendencia.forma === 'mais-tarde' && /^Ainda ganha freando mais tarde/.test(St.veredito), [St.tendencia.forma, St.veredito]);
const sete = paginaSintetica(m => 0.002 * (m - 40) ** 2); sete.fr.trechos[0].passagens.slice(MIN_TENDENCIA - 1).forEach(p => { p.valida = false; });
t('controle: com ' + (MIN_TENDENCIA - 1) + ' válidas a tendência NÃO vale (regra da casa, ' + MIN_TENDENCIA + ')', analisarPontoIdeal(sete.pagina, sete.fr).trechos[0].tendencia.vale === false);

// ── 9. casa da TV ──
console.log('9. casa da TV (criarPontoIdealDaSessao) e o botão');
const casaF = criarFrenagemDaSessao(), casaP = criarPontoIdealDaSessao(casaF);
const snapFim = c.snapshot(pontos[pontos.length - 1].tWall + 60000);
const L1 = casaP.ler(c, snapFim), L2 = casaP.ler(c, snapFim);
t('a casa entrega a mesma conta da gravação (menor custo e prioridade por curva)', L1.ok && L1.trechos.map(x => x.nome + x.melhor.volta + x.prioridade).join() === P.trechos.map(x => x.nome + x.melhor.volta + x.prioridade).join());
t('sem frenagem nova, a casa devolve o mesmo pacote (não refaz a conta)', L1 === L2);
t('botão «Ponto ideal» = tecla 3, logo depois da Frenagem', VISOES.findIndex(v => v.id === 'ponto') === VISOES.findIndex(v => v.id === 'frenagem') + 1 && VISOES.find(v => v.id === 'ponto').tecla === '3');
const vazio = analisarPontoIdeal({ trechos: { lista: [] }, voltas: [] }, { ok: false, motivo: 'nenhuma volta fechada' });
t('sem frenagem: pacote vazio com o motivo, sem número inventado', vazio.ok === false && vazio.motivo === 'nenhuma volta fechada' && vazio.trechos.length === 0);

// ── 10. quadro B: melhor no canto de CIMA À DIREITA (Flávio 09/11 ~23h5x: «o mesmo critério dos outros quadros») ──
console.log('10. quadro B: curva mais rápida à direita, saída mais forte em cima (web desenhada de verdade + app pela fonte)');
const html = readFileSync(new URL('../_design-reference/mockup-command-box-vista-piloto.html', import.meta.url), 'utf8');
const ini = html.indexOf('function piGraficoB(t, modo){'), fim = html.indexOf('function piCartao(', ini);
const fonteB = html.slice(ini, fim);
const numBRt = (v, c) => (c == null ? String(v) : Number(v).toFixed(c)).replace('.', ',');
// ajudantes das camadas (piLista, piCam, piVoltas, cores, piLosango): do HTML, entre piLista e piPasso
const fonteLista = html.slice(html.indexOf('function piLista(t, modo){'), html.indexOf('function piPasso('));
const montarB = (src) => new Function('numBR', 'MONO', 'esc', fonteLista + '\n' + src + '; return piGraficoB;')(numBRt, '', String);
// desenha o B de cada curva da gravação e lê onde cada bolinha caiu
const bolinhas = (fn, tr) => { const svg = fn(tr, 'cinco'); const out = [];   // 31/10 tem ≤ 5 válidas: as 5 = todas
  for (const m of svg.matchAll(/<circle cx="([\d.-]+)" cy="([\d.-]+)"/g)) out.push({ x: +m[1], y: +m[2] }); return out; };
const direcaoOk = (fn) => P.trechos.every(tr => {
  const ps = tr.passagens.filter(p => p.valida && p.curvaS != null && p.kmhSaida != null), b = bolinhas(fn, tr);
  if (b.length !== ps.length || ps.length < 2) return false;
  return ps.every((p, i) => ps.every((q, j) => (p.curvaS < q.curvaS ? b[i].x > b[j].x : true) && (p.kmhSaida > q.kmhSaida ? b[i].y < b[j].y : true)));
});
t('web: em toda curva, quem passou mais rápido na curva fica mais à DIREITA e quem saiu mais forte fica mais em CIMA', ini > 0 && direcaoOk(montarB(fonteB)));
t('web: a frase «melhor ↗» fica no canto de cima à direita e o eixo diz «curva rápida →»', /text-anchor="end" fill="#3FE08C" font-size="11.5">melhor: curva rápida e saída forte ↗/.test(fonteB) && fonteB.includes('>curva rápida →</text>') && !fonteB.includes('↖'));
const fonteBvelha = fonteB.replace('L + (e.sAte - v) / (e.sAte - e.sDe)', 'L + (v - e.sDe) / (e.sAte - e.sDe)');
t('controle: o eixo antigo (curva rápida à esquerda) reprova a régua de cima', fonteBvelha !== fonteB && !direcaoOk(montarB(fonteBvelha)));
const swiftB = readFileSync(new URL('../ios/p1fast-tv/Sources/TelaPontoIdeal.swift', import.meta.url), 'utf8');
const appInvertido = (src) => /func X\(_ v: Double\) -> CGFloat \{ L \+ \(e\.sAte - v\) \/ \(e\.sAte - e\.sDe\) \* \(W - L - R\) \}/.test(src)
  && src.includes('"melhor: curva rápida e saída forte ↗", W - R - 6') && src.includes('"curva rápida →"') && !src.includes('↖');
t('app: o mesmo eixo invertido e as mesmas frases da web', appInvertido(swiftB));
t('controle: o app com o eixo antigo reprova', !appInvertido(swiftB.replace('L + (e.sAte - v) / (e.sAte - e.sDe)', 'L + (v - e.sDe) / (e.sAte - e.sDe)')));

// ── 11. CALOR | 5 MELHORES (Flávio 10/11 ~00h: «com 30, 40, 50, 100 voltas vira bagunça») ──
// 60 passagens por curva SINTÉTICAS (tests/apoio-ponto-ideal-sintetico.mjs — só teste, nunca tela do produto), e a tela web
// DESENHADA de verdade (piMapa, A, B e cartão tirados do HTML, com a mesma conta).
console.log('11. Calor (todas) | 5 melhores (as de menor custo): conta + tela web com 60 passagens sintéticas');
const N60 = 60, m60 = multiplicarParaTeste(pagina, fr, N60), P60 = analisarPontoIdeal(m60.pagina, m60.fr);
t('5 melhores = ' + MELHORES_NA_TELA + ' (fonte única na conta)', MELHORES_NA_TELA === 5);
// régua própria: ordena as válidas medidas pelo custo (empate → volta mais antiga) e pega as 5
const cincoRegua = (tr) => tr.passagens.filter(p => p.valida && p.totalS != null).sort((a, b) => a.totalS - b.totalS || a.volta - b.volta).slice(0, 5).map(p => p.volta);
const cincoBate = (PP) => PP.ok && PP.trechos.length > 0 && PP.trechos.every(tr => Array.isArray(tr.cinco) && tr.cinco.join() === cincoRegua(tr).join());
t('cada curva com ' + N60 + ' passagens: a conta entrega as 5 de MENOR custo, da melhor para a 5ª, e conta as válidas',
  cincoBate(P60) && P60.trechos.every(tr => tr.validas === tr.passagens.filter(p => p.valida && p.totalS != null).length && tr.validas >= 50 && tr.cinco[0] === tr.melhor.volta),
  P60.trechos.map(tr => [tr.nome, tr.validas, tr.cinco]));
const contaPior = await contaDe([['a.totalS - b.totalS || a.volta - b.volta', 'b.totalS - a.totalS || a.volta - b.volta']]);
t('controle: a conta pegando as 5 PIORES reprova a régua das 5', !cincoBate(contaPior.analisarPontoIdeal(m60.pagina, m60.fr)));
// enquadramento do B das 5: cerca as 5 (e é mais justo que o de todas)
t('B das 5: enquadramento só delas, cercando as 5', P60.trechos.every(tr => { const c5 = tr.compromisso && tr.compromisso.cinco; if(!c5) return false;
  return tr.cinco.every(v => { const p = tr.passagens.find(q => q.volta === v); return p.curvaS >= c5.sDe && p.curvaS <= c5.sAte && p.kmhSaida >= c5.kDe && p.kmhSaida <= c5.kAte; })
    && c5.sAte - c5.sDe <= tr.compromisso.sAte - tr.compromisso.sDe + 1e-9; }));

// a tela web: as funções do Ponto ideal tiradas do HTML (piCurto … piCartao), com o mínimo de apoio de fora
const iniT = html.indexOf('function piCurto('), fimT = html.indexOf('function htmlPontoIdeal(', iniT);
const montarTela = (src, layout) => new Function('numBR', 'MONO', 'esc', 'PI_COR', 'PI_PR', 'lerMatriz', 'trackD', 'aplicar', 'VB_TV', 'piLayout', 'PI_NIVEL',
  src + '; return { piMapa, piGraficoA, piGraficoB, piCartao, piRolagem };')(numBRt, '', String, { curva: '#D4AF37', reta: '#38BDF8', ruim: '#FF8A7A', equilibrio: '#aaa' }, {},
  () => ({ a: 1, b: 0, c: 0, d: 1, e: 0, f: 0 }), () => 'M0 0 L1000 1000', (m, x, y) => [x, y], '0 0 1000 1000',
  layout || { cartoes: {}, rolagem: null, em: null }, { normal: '#3FE08C', atencao: '#D4AF37', perda: '#FF8A7A' });
const fonteTela = html.slice(iniT, fimT), tela = iniT > 0 && fimT > iniT ? montarTela(fonteTela) : null;
const conta = (svg, re) => (svg.match(re) || []).length;
const elegA = (tr) => tr.passagens.filter(p => p.valida && p.freou && p.pisouM != null && p.deltaS != null);
const elegB = (tr) => tr.passagens.filter(p => p.valida && p.curvaS != null && p.kmhSaida != null);
const telaBate = (T) => !!T && P60.trechos.every(tr => {
  const aC = T.piGraficoA(tr, P60, 'calor'), a5 = T.piGraficoA(tr, P60, 'cinco'), bC = T.piGraficoB(tr, 'calor'), b5 = T.piGraficoB(tr, 'cinco');
  const voltasA5 = [...a5.matchAll(/data-pix-volta="(\d+)"/g)].map(m => +m[1]).sort((x, y) => x - y).join();
  const cincoA = tr.cinco.filter(v => elegA(tr).some(p => p.volta === v)).sort((x, y) => x - y).join();
  return conta(aC, /data-pix-calor="/g) === elegA(tr).filter(p => !p.melhor).length && conta(aC, /data-pix-volta="/g) === 1   // calor: todas + a melhor
    && conta(a5, /data-pix-calor="/g) === 0 && voltasA5 === cincoA                                                         // 5: só as 5
    && conta(bC, /data-pix-calor="/g) === elegB(tr).filter(p => !p.melhor).length && conta(bC, /<circle cx="/g) === 1
    && conta(b5, /data-pix-calor="/g) === 0 && conta(b5, /<circle cx="/g) === tr.cinco.filter(v => elegB(tr).some(p => p.volta === v)).length;
});
t('A e B: Calor desenha TODAS as passagens (+ a melhor cheia); 5 melhores desenha só as 5', telaBate(tela));
const mapaBate = (T) => !!T && ['calor', 'cinco'].every(modo => { const svg = T.piMapa(P60, 0, modo);
  return (modo === 'calor'
    ? conta(svg, /data-pix-calor="/g) === P60.trechos.reduce((a, tr) => a + tr.tendenciaVoltas.length, 0) && svg.includes(P60.trechos[0].tendenciaVoltas.length + ' passagens')
    : conta(svg, /data-pix-calor="/g) === 0 && P60.trechos.every(tr => tr.cinco.every(v => svg.includes('>V' + v + '</text>')))); });
t('cartões do mapa: Calor = faixa com todas as passagens («N passagens»); 5 melhores = as 5 voltas', mapaBate(tela));
const tabBate = (T) => !!T && P60.trechos.every(tr => { const h = T.piCartao(tr, P60), linhas = [...h.matchAll(/<tr class="[^"]*"><td>V(\d+)<\/td>/g)].map(m => +m[1]);
  return h.includes('>5 DE ' + tr.validas + '<') && linhas.join() === tr.cinco.join(); });
t('tabela: as 5 melhores em ordem, título «5 DE ' + N60 + '»', tabBate(tela) && P60.trechos.some(tr => tr.validas === N60), P60.trechos.map(tr => tr.validas));
// rótulos do A (5 melhores): nenhum por cima de outro (mesma conta de largura da tela: 7,6 por letra + 4)
const rotA = (svg) => [...svg.matchAll(/<text x="([\d.-]+)" y="([\d.-]+)" text-anchor="(start|end)" font-size="12.5"[^>]*>([^<]+)<\/text>/g)]
  .map(m => { const w = m[4].length * 7.6 + 4, x = +m[1]; return { x0: m[3] === 'start' ? x : x - w, w, y: +m[2] }; });
const semAtropelo = (T) => !!T && P60.trechos.every(tr => { const r = rotA(T.piGraficoA(tr, P60, 'cinco'));
  return r.length === tr.cinco.filter(v => elegA(tr).some(p => p.volta === v)).length
    && r.every((a, i) => r.every((b, j) => i >= j || !(a.x0 < b.x0 + b.w && a.x0 + a.w > b.x0 && Math.abs(a.y - b.y) < 15))); });
t('A (5 melhores): nenhum rótulo por cima de outro, em nenhuma curva', semAtropelo(tela));
// controles: cada régua de tela reprova a tela errada
const telaSemFiltro = fonteTela.split("todas.filter(function(p){ return lista.indexOf(p.volta) >= 0 || p.melhor; })").join('todas');
t('controle: A desenhando todas no modo 5 melhores reprova', telaSemFiltro !== fonteTela && !telaBate(montarTela(telaSemFiltro)));
const telaTabVelha = fonteTela.replace("'5 DE ' + t.validas", "'VOLTA'");
t('controle: tabela sem «5 DE N» reprova', telaTabVelha !== fonteTela && !tabBate(montarTela(telaTabVelha)));
const telaRotVelho = fonteTela.replace('var dy = (k % 2 ? 1 : -1) * Math.ceil(k / 2) * 16;', 'var dy = 0;').replace("|| bate(a, yy)) return;", ') return;');
t('controle: rótulo sem procurar vaga (fica na altura da bolinha) reprova', telaRotVelho !== fonteTela && !semAtropelo(montarTela(telaRotVelho)));

// o app da Apple TV (fonte): lê cinco/validas/compromisso.cinco do MESMO pacote e espelha os dois modos (a conta não mora lá)
const swiftCerebro = readFileSync(new URL('../ios/p1fast-tv/Sources/Cerebro.swift', import.meta.url), 'utf8');
const appModos = (tela, modelo) => /let cinco: \[Int\]\?; let validas: Int\?/.test(modelo) && /let cinco: Caixa\?/.test(modelo)
  && tela.includes('@State private var cam = CamadasPonto.inicial()')
  && tela.includes('CamadasPonto(calor: l.isEmpty || l.contains("calor"), cinco: l.contains("cinco")') && tela.includes('if !(c.calor || c.cinco || c.ultimas) { c.calor = true }')   // abre no Calor
  && tela.includes('("calor", "Calor"), ("cinco", "5 melhores")') && tela.includes('Button { cam = cam.trocando(m) }')
  && tela.includes('var v = cam.cinco ? (t.cinco ?? []) : []')                                                              // pontos = as 5 da conta
  && (tela.match(/lista = voltas\(t, cam\)/g) || []).length === 2 && tela.includes('todas.filter { lista.contains($0.volta) || $0.melhor }')   // A e B filtram as 5
  && tela.includes('if !calor && cam.cinco { cxs.append(c.cinco ?? tudo) }')                                               // B enquadra as 5
  && tela.includes('let vsC = voltas(t, cam)') && tela.includes('if cam.calor || vsC.isEmpty {') && tela.includes('passagens", bx0 + (CW - 24) / 2')   // mapa: 5 | faixa
  && tela.includes('"5 DE \\(t.validas!)"') && tela.includes('ForEach(linhas, id: \\.volta)')                               // tabela das 5
  && tela.includes('let dy = CGFloat(k % 2 == 1 ? 1 : -1) * CGFloat((k + 1) / 2) * 16');                                   // vaga do rótulo
t('app: camadas (abre no Calor; A, B, mapa e tabela pelas 5 da conta; rótulo do A procura vaga)', appModos(swiftB, swiftCerebro));
t('controle: app com a tabela de TODAS as passagens reprova', !appModos(swiftB.replace('ForEach(linhas, id: \\.volta)', 'ForEach(t.passagens, id: \\.volta)'), swiftCerebro));
t('controle: app abrindo em «5 melhores» reprova', !appModos(swiftB.replace('CamadasPonto(calor: l.isEmpty || l.contains("calor"), cinco: l.contains("cinco")', 'CamadasPonto(calor: l.contains("calor"), cinco: l.isEmpty || l.contains("cinco")'), swiftCerebro));

// ── 12. ROLAGEM · ONDE FOCAR + painéis arrastáveis (Flávio 10/11 manhã) ──
// Ranking refeito aqui das passagens da Frenagem (mediana própria) e o painel/mapa DESENHADOS de verdade (funções do HTML).
console.log('12. Rolagem · onde focar (ranking pela mediana) + posições arrastadas no mapa');
const FONTE_TR = new URL('cerebro-frenagem-trecho.js', DIR), fonteTr = readFileSync(FONTE_TR, 'utf8');
async function trechoDe(de, para) {
  if (!fonteTr.includes(de)) throw new Error('mutação não achou: ' + de);
  const arq = new URL('.mut-rolagem-' + process.pid + '-' + Math.random().toString(36).slice(2) + '.js', DIR);
  writeFileSync(arq, fonteTr.replace(de, para));
  try { return await import(arq.href); } finally { unlinkSync(arq); }
}
const medR = (xs) => { const a = xs.slice().sort((x, y) => x - y), k = Math.floor(a.length / 2); return a.length % 2 ? a[k] : (a[k - 1] + a[k]) / 2; };
const reguaRol = () => fr.trechos.map(tf => { const ps = tf.passagens.filter(p => p.valida && p.freou && p.rolagemCustaS != null);
    return { nome: tf.nome, med: ps.length ? Math.round(medR(ps.map(p => p.rolagemCustaS)) * 100) / 100 : null,
      ult: ps.length ? ps.reduce((a, p) => (p.volta > a.volta ? p : a)).rolagemCustaS : null }; })
  .filter(x => x.med != null).sort((a, b) => b.med - a.med);
const RR = reguaRol();
const rolBate = (RL) => !!RL && RL.ok && RR.length >= 3 && RL.porCurva.filter(c => c.medianaS != null).map(c => c.nome + '=' + c.medianaS + '/' + (c.ultima ? c.ultima.s : '-')).join()
  === RR.map(x => x.nome + '=' + x.med + '/' + x.ult).join() && Math.abs(RL.somaS - RR.reduce((a, x) => a + x.med, 0)) < 0.011;
t('ranking: por curva a MEDIANA da rolagem das válidas que frearam, maior primeiro, traço = última volta; soma = volta típica',
  rolBate(P.rolagem), { conta: P.rolagem && P.rolagem.porCurva.map(c => [c.nome, c.medianaS]), regua: RR.map(x => [x.nome, x.med]) });
t('31/10: o pacote do Ponto ideal leva o ranking (' + RR.length + ' curvas medidas, a maior = ' + (RR[0] && RR[0].nome) + ')', P.rolagem === undefined ? false : P.rolagem.metaS > 0);
const trMedia = await trechoDe('ps.length ? r2(med(ps.map(p => p.rolagemCustaS))) : null', 'ps.length ? r2(ps.reduce((a, p) => a + p.rolagemCustaS, 0) / ps.length) : null');
t('controle: ranking pela MÉDIA (em vez da mediana) reprova', !rolBate(trMedia.rankingRolagem(fr)));
const trCresc = await trechoDe('porCurva.sort((a, b) => (b.medianaS', 'porCurva.sort((b, a) => (b.medianaS');
t('controle: ranking com a MENOR rolagem em cima reprova', !rolBate(trCresc.rankingRolagem(fr)));

// o painel desenhado: linhas na ordem do ranking, barra cresce com a mediana, traço da última nunca encosta no número
const curtoR = (n) => String(n || '').replace(/^CURVA\s+(DA\s+|DO\s+)?/i, '');
const painelBate = (T, RL = P.rolagem) => { if (!T) return false; const svg = T.piRolagem(RL, 0, 0, 1, null, P.trechos);
  const nomes = [...svg.matchAll(/data-rol-curva="(.*?)">/g)].map(m => m[1]),   // (.*?)">: no teste esc = String, e o nome "S" tem aspas
    barras = [...svg.matchAll(/data-rol-barra="[^"]*" x="([\d.]+)" y="[\d.]+" width="([\d.]+)"/g)].map(m => +m[1] + +m[2]);
  const tracos = [...svg.matchAll(/<line x1="([\d.]+)" y1="[\d.]+" x2="[\d.]+" y2="[\d.]+" stroke="#F5F0E0"/g)].map(m => +m[1]);
  const inicioNum = 360 - 14 - 'x,xx s'.length * 9;   // número alinhado à direita, mono 15 ≈ 9 por letra
  return nomes.slice(0, RR.length).join() === RR.map(x => curtoR(x.nome)).join() && barras.length === RR.length
    && barras.every((b, k) => k === 0 || b <= barras[k - 1] + 1e-6) && tracos.length === RR.length
    && Math.max(...barras, ...tracos) + 8 <= inicioNum && svg.includes('meta ' + numBRt(RL.metaS, 2)); };
t('painel: uma linha por curva na ordem do ranking, barra maior em cima, meta desenhada, traço longe do número', painelBate(tela));
// 11/11 (rolagem ponderada): em 31/10 nenhum traço chega mais ao fim da escala (o maior custo caiu de 1,68 para 0,34 s) e o
// controle abaixo ficava verde por cegueira. A régua da escala usa um ranking com a última volta de uma curva no FIM da
// escala (2,0 s, como a Junção da versão antiga): a tela do repositório passa e a escala colada reprova.
const RLcheio = structuredClone(P.rolagem); RLcheio.porCurva[1].ultima.s = 2;
t('painel com a última volta no fim da escala: traço longe do número', painelBate(tela, RLcheio));
const telaColada = fonteTela.replace('bw = RW - 128 - 84,', 'bw = RW - 128 - 72,');
t('controle: escala que encosta no número (versão de 10/11 00h40) reprova', telaColada !== fonteTela && !painelBate(montarTela(telaColada), RLcheio));

// posições arrastadas: o mapa usa a posição salva (deslocamento do ápice) e o QUADRO não muda com o arrasto
const nm0 = curtoR(P.trechos[0].nome), ap0 = P.trechos[0].mapa.apice || P.trechos[0].mapa.entrada;
const layArr = { cartoes: { [nm0]: [37, -41] }, rolagem: [120, 140], em: '2026-11-10T00:00:00Z' };
const attr = (svg, k, a) => { const m = svg.match(new RegExp('data-arrastar="' + k.replace(/[.*+?^${}()|[\]\\"]/g, '\\$&') + '"[^>]*?' + a + '="([\\d.-]+)"')); return m ? +m[1] : NaN; };
const caixaDe = (svg) => (svg.match(/data-caixa="([^"]+)"/) || [])[1];
const posBate = (src) => { const T0 = montarTela(src), T1 = montarTela(src, layArr), s0 = T0.piMapa(P, 0, 'calor'), s1 = T1.piMapa(P, 0, 'calor');
  return Math.abs(attr(s1, 'cartao:' + nm0, 'data-x0') - (ap0.x + 37)) < 0.11 && Math.abs(attr(s1, 'cartao:' + nm0, 'data-y0') - (ap0.y - 41)) < 0.11
    && attr(s1, 'rolagem', 'data-x0') === 120 && attr(s1, 'rolagem', 'data-y0') === 140
    && attr(s0, 'rolagem', 'data-x0') < 0 && !!caixaDe(s0) && caixaDe(s0) === caixaDe(s1); };
t('mapa: cartão e painel ficam onde ele soltou e o enquadramento é o MESMO de antes do arrasto (o mapa não reescala)', posBate(fonteTela));
const telaQuadroVelho = fonteTela.replace('var auto = arrumar({}, null)', 'var auto = arrumar(LAY.cartoes || {}, LAY.rolagem)');
t('controle: quadro calculado das posições arrastadas (o mapa pulava ao soltar) reprova', telaQuadroVelho !== fonteTela && !posBate(telaQuadroVelho));
t('fonte única das posições: web/command-box/layout-ponto-ideal.json no formato {cartoes, rolagem, em}', (() => { try { const j = JSON.parse(readFileSync(new URL('../web/command-box/layout-ponto-ideal.json', import.meta.url), 'utf8'));
  return j && typeof j.cartoes === 'object' && 'rolagem' in j && 'em' in j; } catch (e) { return false; } })());

// o app da Apple TV (fonte): lê P.rolagem do MESMO pacote, desenha o painel com a mesma escala e o mesmo quadro fixo, e leva
// no pacote o MESMO arquivo de posições que a TV web grava
const swiftTela12 = readFileSync(new URL('../ios/p1fast-tv/Sources/TelaPontoIdeal.swift', import.meta.url), 'utf8');
const projYml = readFileSync(new URL('../ios/p1fast-tv/project.yml', import.meta.url), 'utf8');
const appRolagem = (tela, modelo, yml) => /let rolagem: Rolagem\?/.test(modelo) && /let ok: Bool; let porCurva: \[Curva\]; let somaS: Double\?; let metaS: Double/.test(modelo)
  && tela.includes('let auto = arrumar([:], nil), lay = LayoutPontoIdeal.doPacote, feito = arrumar(lay?.cartoes ?? [:], lay?.rolagem)')
  && tela.includes('bw = RW - 128 - 84') && tela.includes('PainelRolagem(RL: RL, iSel: p.trechos[sel].i)')
  && tela.includes('forResource: "layout-ponto-ideal", withExtension: "json"') && yml.includes('- path: ../../web/command-box/layout-ponto-ideal.json');
t('app: painel da rolagem pelo pacote, mesmo quadro fixo da web e posições do MESMO arquivo (levado no pacote do app)', appRolagem(swiftTela12, swiftCerebro, projYml));
t('controle: app com o quadro das posições arrastadas reprova', !appRolagem(swiftTela12.replace('let auto = arrumar([:], nil)', 'let auto = arrumar(lay?.cartoes ?? [:], lay?.rolagem)'), swiftCerebro, projYml));
t('controle: app sem o arquivo de posições no pacote reprova', !appRolagem(swiftTela12, swiftCerebro, projYml.replace('- path: ../../web/command-box/layout-ponto-ideal.json', '')));

// o p1box só leva ao ar o arquivo achado no fetch POR EXTENSO (tools/montar-p1box-tv.mjs, padrão fetch('...')): sem isso a
// TV do site abriria sem as posições que ele acertou (10/11 13h: o 1º pacote saiu sem o arquivo)
const fetchPosicoes = (h) => /fetch\(\s*'\/web\/command-box\/layout-ponto-ideal\.json'/.test(h);
t('TV web: posições buscadas pelo endereço por extenso (o montador do p1box leva o arquivo)', fetchPosicoes(html));
t('controle: fetch por variável (como no 1º pacote de 10/11) reprova', !fetchPosicoes(html.replace("fetch('/web/command-box/layout-ponto-ideal.json'", 'fetch(PI_LAY_ARQ')));

// ── 13. 5 ÚLTIMAS (Flávio 10/11 manhã: «coloca no ponto ideal as cinco melhores passagens e as cinco últimas passagens») ──
console.log('13. 5 últimas: conta (régua própria) + tela web com 60 passagens sintéticas');
const ultRegua = (tr) => tr.passagens.filter(p => p.valida && p.totalS != null).map(p => p.volta).sort((a, b) => a - b).slice(-5);
const ultBate = (PP) => PP.ok && PP.trechos.length > 0 && PP.trechos.every(tr => Array.isArray(tr.ultimas) && tr.ultimas.join() === ultRegua(tr).join());
t('cada curva com ' + N60 + ' passagens: as 5 últimas VÁLIDAS medidas, da mais antiga para a mais recente', ultBate(P60) && P60.trechos.every(tr => tr.ultimas.length === 5), P60.trechos.map(tr => [tr.nome, tr.ultimas]));
t('31/10 (3 válidas): as últimas = as que existem', ultBate(P) && P.trechos.every(tr => tr.ultimas.length === tr.validas));
const contaPrimeiras = await contaDe([['.sort((a, b) => a.volta - b.volta).slice(-MELHORES_NA_TELA)', '.sort((a, b) => a.volta - b.volta).slice(0, MELHORES_NA_TELA)']]);
t('controle: a conta pegando as 5 PRIMEIRAS reprova', !ultBate(contaPrimeiras.analisarPontoIdeal(m60.pagina, m60.fr)));
t('B das 5 últimas: enquadramento cerca as 5 e a melhor', P60.trechos.every(tr => { const u = tr.compromisso && tr.compromisso.ultimas; if (!u) return false;
  return tr.passagens.filter(p => (tr.ultimas.includes(p.volta) || p.melhor) && p.curvaS != null && p.kmhSaida != null)
    .every(p => p.curvaS >= u.sDe && p.curvaS <= u.sAte && p.kmhSaida >= u.kDe && p.kmhSaida <= u.kAte); }));
const ultTela = (T) => !!T && P60.trechos.every(tr => {
  const a = T.piGraficoA(tr, P60, 'ultimas'), b = T.piGraficoB(tr, 'ultimas'), tab = T.piCartao(tr, P60, 'ultimas');
  const esperaA = elegA(tr).filter(p => tr.ultimas.includes(p.volta) || p.melhor).map(p => p.volta).sort((x, y) => x - y).join();
  const linhas = [...tab.matchAll(/<tr class="[^"]*"><td>V(\d+)<\/td>/g)].map(m => +m[1]);
  return [...a.matchAll(/data-pix-volta="(\d+)"/g)].map(m => +m[1]).sort((x, y) => x - y).join() === esperaA && conta(a, /data-pix-calor="/g) === 0
    && conta(b, /<circle cx="/g) === elegB(tr).filter(p => tr.ultimas.includes(p.volta) || p.melhor).length
    && tab.includes('>ÚLTIMAS<') && linhas.join() === tr.ultimas.join(); });
t('A e B: as 5 últimas + a melhor (referência verde); tabela «ÚLTIMAS» com as 5 da mais antiga para a mais recente', ultTela(tela));
const mapaUlt = (T) => !!T && (() => { const svg = T.piMapa(P60, 0, 'ultimas'); return conta(svg, /data-pix-calor="/g) === 0 && P60.trechos.every(tr => tr.ultimas.every(v => svg.includes('>V' + v + '</text>'))); })();
t('quadros do mapa no modo 5 últimas: as 5 voltas de cada curva', mapaUlt(tela));
// TELA ÚNICA (Flávio 10/11 18h15: «a função de calor não faz sentido como está nem o mapa da pista. pede excluir desta visão
// ponto ideal de freada. o que vc chama hoje de curva inteira. criando uma tela única.»): os botões das camadas e o mapa
// SAÍRAM da visão da TV web. Régua única (a mesma da catraca da Curva inteira): tests/apoio-ponto-tela-unica.mjs.
// O app da Apple TV segue com as camadas dele (checagens do Swift, acima e abaixo) até ele aprovar a tela única na TV web.
// As seções desta catraca que desenham piMapa / piGraficoA / piGraficoB / piCartao provam peças que SEGUEM NO ARQUIVO sem
// estar na tela, até ele decidir (painel p1fast-ponto-tela-unica-1832) se os gráficos da pisada entram na tela única.
t('TV web: tela única — a visão não oferece mais as camadas (Calor | 5 melhores | 5 últimas | Ideal teórico) nem o mapa da pista', telaUnicaDoPonto(html).length === 0, telaUnicaDoPonto(html));
const camadasDeVolta = plantarNaVisaoPonto(html, "      h += [['calor', 'Calor'], ['cinco', '5 melhores'], ['ultimas', '5 últimas'], ['ideal', 'Ideal teórico']].map(function(m){ return '<button type=\"button\" data-pi-modo=\"' + m[0] + '\">' + m[1] + '</button>'; }).join('');");
t('controle: a lista de camadas de volta na visão da TV web reprova', !!camadasDeVolta && telaUnicaDoPonto(camadasDeVolta).some(e => /camadas/.test(e)));
const mapaDeVolta = plantarNaVisaoPonto(html, "      h += '<div class=\"pix-caixa pix-mapa\">' + piMapa(P, i, piModo) + '</div>';");
t('controle: o mapa da pista de volta na visão da TV web reprova', !!mapaDeVolta && telaUnicaDoPonto(mapaDeVolta).some(e => /mapa da pista/.test(e)));
const telaTabMelhores = fonteTela.replace('var vsT = ult ? (t.ultimas || []) : (t.cinco || []).slice();', 'var vsT = (t.cinco || []).slice();');
t('controle: tabela das 5 melhores no modo 5 últimas reprova', telaTabMelhores !== fonteTela && !ultTela(montarTela(telaTabMelhores)));

// app: o mesmo 3º modo, pelas listas da conta (a conta não mora lá)
const appUlt = (tela, modelo) => /let ultimas: \[Int\]\?/.test(modelo) && /let cinco: Caixa\?; let ultimas: Caixa\?/.test(modelo)
  && tela.includes('("calor", "Calor"), ("cinco", "5 melhores"), ("ultimas", "5 últimas"), ("ideal", "Ideal teórico")')
  && tela.includes('if cam.ultimas { for x in t.ultimas ?? [] where !v.contains(x) { v.append(x) } }')                       // as 5 últimas, sem repetir
  && tela.includes('todas.filter { lista.contains($0.volta) || $0.melhor }')                                               // A: as listas + a melhor
  && tela.includes('if !calor && cam.ultimas { cxs.append(c.ultimas ?? tudo) }')                                           // B enquadra as últimas
  && tela.includes('return n.calor || n.cinco || n.ultimas ? n : self')                                                    // sempre 1 das 3 de passagens
  && tela.includes('let titulo = ult ? "ÚLTIMAS"') && tela.includes('var vsT = ult ? (t.ultimas ?? []) : (t.cinco ?? [])')
  && tela.includes('if ambas { for v in t.ultimas ?? [] where !vsT.contains(v) { vsT.append(v) } }');                      // juntas: melhores + últimas
t('app: botão «5 últimas» como camada; A e B com as listas + a melhor; tabela «ÚLTIMAS» ou «MELHORES + ÚLT.» pela lista da conta', appUlt(swiftB, swiftCerebro));
t('controle: app com a tabela das 5 melhores no modo 5 últimas reprova', !appUlt(swiftB.replace('var vsT = ult ? (t.ultimas ?? []) : (t.cinco ?? [])', 'var vsT = (t.cinco ?? [])'), swiftCerebro));
t('controle: app que deixa desligar as 3 camadas de passagens reprova', !appUlt(swiftB.replace('return n.calor || n.cinco || n.ultimas ? n : self', 'return n'), swiftCerebro));

// app: camada IDEAL TEÓRICO = t.gIdeal da conta (painel p1fast-ponto-ideal-teorico-1551 = A, 10/11 ~16h). A régua dos CAMPOS
// nasce da FONTE: roda gIdealDoTrecho (a conta) com 6 passagens plantadas e exige que CADA chave que ela devolve (e as de
// ultima/pontos/curva) esteja declarada no struct GIdeal do Cerebro.swift; e que o teorico velho (pedaços reais) tenha sumido.
// Desenho = o da web: nada no A; B linha «SAÍDA IDEAL x · G y»; mapa «◆ G x» ou «◆ n/5»; cartão G/saída/faixa/onde ou
// «aprendendo: n de 5»; tabela IDEAL (— / saída / G).
const { gIdealDoTrecho: gIdealFonte } = await import('../web/command-box/cerebro/cerebro-frenagem-custo.js');
const GF = gIdealFonte([1.0, 1.05, 1.1, 1.15, 1.2, 1.25].map((g, k) => ({ volta: k + 1, gMiolo: g, kmhSaida: 90 + 40 * g - 16 * g * g })), { volta: 6 });
const chavesG = { GIdeal: Object.keys(GF), Ultima: GF.ultima ? Object.keys(GF.ultima) : ['__sem_ultima__'], Ponto: Object.keys(GF.pontos[0] || { __sem_ponto__: 1 }),
  GK: Object.keys((GF.curva || [])[0] || { __sem_curva__: 1 }) };
const structSwift = (src, nome) => { const m = src.match(new RegExp('struct ' + nome + ': Decodable \\{([\\s\\S]*?)\\n {4}\\}')); return m ? m[1] : ''; };
const faltamNoSwift = (src) => { const corpo = structSwift(src, 'GIdeal'), falta = [];
  if (!corpo) return ['struct GIdeal'];
  for (const [sub, ks] of Object.entries(chavesG)) {
    const alvo = sub === 'GIdeal' ? corpo : ((corpo.match(new RegExp('struct ' + sub + ': Decodable \\{[^}]*\\}')) || [''])[0]);
    for (const k of ks) if (!new RegExp('let ' + k + '\\s*:').test(alvo)) falta.push(sub + '.' + k);
  }
  return falta; };
t('fonte da régua: a conta devolveu um G ideal que vale (topo, faixa, curva, última)', GF.vale && GF.gTopo != null && GF.ultima && GF.curva.length > 2, GF);
t('app: struct GIdeal declara cada campo que a conta devolve (' + Object.values(chavesG).flat().length + ' campos)', faltamNoSwift(swiftCerebro).length === 0, faltamNoSwift(swiftCerebro));
t('controle: GIdeal sem o campo kmhTopo reprova', faltamNoSwift(swiftCerebro.replace('let kmhTopo: Double?;', '')).includes('GIdeal.kmhTopo'));
t('controle: Ultima sem o campo ganhoKmh reprova', faltamNoSwift(swiftCerebro.replace('let ganhoKmh: Double }', '}')).includes('Ultima.ganhoKmh'));
const appTeo = (tela, modelo) => /let gIdeal: GIdeal\?/.test(modelo) && !/struct Teorico|let teorico:/.test(modelo)
  && !/t\.teorico|mapa\.teorico|c\.teorico/.test(tela)
  && (tela.match(/P\.losango\(/g) || []).length === 1                                                                          // só o da ponta da linha no B
  && (tela.match(/let TE: PontoIdeal\.GIdeal\? = cam\.ideal && t\.gIdeal\?\.vale == true \? t\.gIdeal : nil/g) || []).length === 2   // B e tabela: só com topo
  && tela.includes('"SAÍDA IDEAL " + numBR(kt, casas: 1) + " · G " + numBR(gt, casas: 2)') && tela.includes('P.linha(L, yt, W - R, yt, PI.teorico, 1.6, traco: [6, 4])')
  && tela.includes('if cam.ideal, let gi = t.gIdeal {') && tela.includes('gi.vale ? "◆ G " + numBR(gi.gTopo, casas: 2) : "◆ \\(gi.n)/\\(gi.minimo)"')
  && tela.includes('"aprendendo: \\(gi?.n ?? 0) de \\(gi?.minimo ?? 5) voltas válidas com G nesta curva"')
  && tela.includes('Text("G no miolo " + numBR(gt, casas: 2))') && tela.includes('"faixa " + numBR(fx[0], casas: 2) + "–" + numBR(fx[1], casas: 2) + " G"')
  && tela.includes('Text("G " + numBR(te.gTopo, casas: 2))') && tela.includes('Text(numBR(te.kmhTopo, casas: 1))');
const parteA = (tela) => tela.slice(tela.indexOf('struct GraficoA'), tela.indexOf('struct GraficoB'));
t('app: camada Ideal = G × saída (nada no A; B linha da saída ideal; mapa ◆ G ou ◆ n/5; cartão; linha IDEAL)', appTeo(swiftB, swiftCerebro) && !/cam\.ideal|gIdeal|teorico/.test(parteA(swiftB)));
t('controle: app que ainda lê t.teorico reprova', !appTeo(swiftB.replace('if cam.ideal, let gi = t.gIdeal {', 'if cam.ideal, let gi = t.teorico {'), swiftCerebro));
t('controle: losango de volta no A reprova', !appTeo(swiftB.replace('P.texto("A · ONDE FREOU', 'P.losango(0, 0, 9, PI.teorico)\n        P.texto("A · ONDE FREOU'), swiftCerebro));
t('controle: B com a linha mesmo aprendendo (sem exigir vale) reprova', !appTeo(swiftB.replaceAll('let TE: PontoIdeal.GIdeal? = cam.ideal && t.gIdeal?.vale == true ? t.gIdeal : nil', 'let TE: PontoIdeal.GIdeal? = cam.ideal ? t.gIdeal : nil'), swiftCerebro));

// COR do ideal teórico = VERMELHO (Flávio 10/11 ~17h: «a cor tem de ser vermelha»): a web (PI_IDEAL + CSS do cartão e da
// linha IDEAL) e o app (PI.teorico) com o MESMO vermelho; nenhum dourado sobrando no ideal
const corIdeal = (web, app) => { const w = (web.match(/PI_IDEAL = '#([0-9A-F]{6})'/) || [])[1], m = app.match(/static let teorico = rgb\(0x([0-9A-F]{2}), 0x([0-9A-F]{2}), 0x([0-9A-F]{2})\)/);
  return w === 'FF5A4E' && m && m.slice(1).join('') === w && web.includes('.pix-tab tr.ideal td{color:#' + w) && web.includes('.pix-teor b{grid-column:1/-1;color:#' + w); };
const webFonte = readFileSync(new URL('../_design-reference/mockup-command-box-vista-piloto.html', import.meta.url), 'utf8');
t('cor do ideal teórico: vermelho #FF5A4E igual na web e no app', corIdeal(webFonte, swiftB));
t('controle: app que volta ao dourado reprova', !corIdeal(webFonte, swiftB.replace('rgb(0xFF, 0x5A, 0x4E)', 'rgb(0xD4, 0xAF, 0x37)')));
t('controle: linha IDEAL da tabela web em dourado reprova', !corIdeal(webFonte.replace('.pix-tab tr.ideal td{color:#FF5A4E', '.pix-tab tr.ideal td{color:#D4AF37'), swiftB));

// ── 14. FORA DE DIA DE PISTA (10/11, Flávio: «clicou lá em ponto ideal, se não está em dia de corrida, você pega as 5 melhores
// passagens e as 5 últimas passagens, se não tiver tudo isso, é o que tiver»; 10/11 ~15h, painel p1fast-ponto-ideal-camadas-1456
// item 3 = A: «juntar todas as sessões do último dia de pista»): sem conta ao vivo, a aba abre no ÚLTIMO DIA gravado que dá
// conta, com todas as sessões dele juntas (web/command-box/cerebro/ponto-recente.js + cerebro-tv-visoes.js pontoIdealDoDia,
// as mesmas peças da TV web e do app).
// Régua própria: cada gravação real de 31/10 passa SOZINHA pela conta (analisarPontoIdeal); o dia junto tem de ter, por curva,
// a SOMA das passagens válidas de cada sessão sozinha, e o selo conta as sessões que têm volta. Um dia FICTÍCIO mais antigo
// (24/10, mesmos pontos da 14h19) prova «dia mais novo primeiro» sem baixar o dia antigo.
console.log('\n14. fora de dia de pista: o último dia gravado, sessões juntas');
let pacoteDia31 = null;
{
  const { criarPontoRecente, diasDoPontoRecente, rotuloDoPontoRecente } = await import('../web/command-box/cerebro/ponto-recente.js');
  const { sessoesPorData } = await import('../web/command-box/cerebro/catalogo-replay.js');
  const { indexarSessao } = await import('../web/command-box/cerebro/cerebro-replay.js');
  const { pontoIdealDoDia } = await import('../web/command-box/cerebro/cerebro-tv-visoes.js');
  const FIX = new URL('../web/command-box/fixtures/volta-sozinha-2026-10-31/', import.meta.url);
  const ids = ['sessao-2026-10-31T14-11-22-032', 'sessao-2026-10-31T14-19-34-408', 'sessao-2026-10-31T16-35-20-358'];
  const ANTIGA = 'sessao-2026-10-24T14-19-34-408';                       // dia fictício: os pontos da 14h19
  const pontosDe = new Map();
  for (const id of ids) {
    const pp = JSON.parse(gunzipSync(readFileSync(new URL(id + '.json.gz', FIX))).toString('utf8'));
    const ls = [];
    for (const r of [...pp].sort((a, b) => a.parte - b.parte)) {
      if (!r || r.parte === 0) continue;
      const a = typeof r.amostras === 'string' ? JSON.parse(r.amostras) : r.amostras;
      if (Array.isArray(a)) ls.push(...a);
    }
    pontosDe.set(id, (await carregarSessaoReplay(id, { baixarSessao: async () => ls })).pontos);
  }
  pontosDe.set(ANTIGA, pontosDe.get(ids[1]));
  const criarC = () => criarCerebroGpsTv({ guardarVoltas: true, guardarPontos: true });
  // régua: cada sessão sozinha (o caminho do replay: página da sessão inteira, transmissão acabada)
  const sozinha = new Map(ids.map((id) => {
    const cc = criarC(); for (const q of pontosDe.get(id)) cc.feedGps(q);
    const pg = criarPaginaAoVivo().ler(cc, { transmissaoAcabou: true });
    return [id, { voltas: (pg.voltas || []).length, Q: analisarPontoIdeal(pg, analisarFrenagemPorTrecho(pg)) }];
  }));
  const comVolta = ids.filter((id) => sozinha.get(id).voltas > 0);
  const somaVoltas = comVolta.reduce((s, id) => s + sozinha.get(id).voltas, 0);
  const validasSomadas = (nome) => comVolta.reduce((s, id) => { const tr = (sozinha.get(id).Q.trechos || []).find((x) => x.nome === nome); return s + (tr ? tr.validas : 0); }, 0);
  t('régua: 31/10 tem sessão com volta fechada', comVolta.length > 0, ids.map((id) => id.slice(17, 22) + ':' + sozinha.get(id).voltas));
  const rotuloEsperado = comVolta.length > 1 ? 'DIA 31/10 · ' + comVolta.length + ' sessões' : rotuloDoPontoRecente(comVolta);
  const lista = [...ids, ANTIGA].map((id) => ({ sessaoId: id, inicioT: 0, fimT: 600000 }));
  const dias = sessoesPorData(lista);
  const baixadas = [];
  const sessaoInteira = (id) => { baixadas.push(id); const px = pontosDe.get(id); return px ? indexarSessao(px, criarC).sessaoInteira : null; };
  async function rodar(mod, opc = {}) {
    const r = mod.criarPontoRecente({ dias: () => opc.dias || dias, sessaoInteira: opc.sessaoInteira || sessaoInteira, pacoteDoDia: opc.pacoteDoDia || pontoIdealDoDia });
    await r.pedir();
    return r;
  }
  const r = await rodar({ criarPontoRecente });
  const e = r.ler(null);
  pacoteDia31 = e.pacote;
  t('abre no DIA mais recente com as sessões que têm volta (régua: ' + rotuloEsperado + ')', e.fase === 'pronto' && e.rotulo === rotuloEsperado
    && (e.sessoes || []).join() === comVolta.join() && e.sessao === comVolta[comVolta.length - 1], { fase: e.fase, rotulo: e.rotulo, sessoes: e.sessoes });
  t('o dia junta as voltas de todas as sessões (régua: ' + somaVoltas + ' voltas, renumeradas V1…Vn sem repetir)', !!e.pacote && !!e.pacote.dia
    && e.pacote.dia.voltas === somaVoltas && e.pacote.dia.sessoes === comVolta.length
    && e.pacote.trechos.every((tr) => { const vs = tr.passagens.map((p) => p.volta); return new Set(vs).size === vs.length && vs.every((v) => v >= 1 && v <= somaVoltas); }), e.pacote && e.pacote.dia);
  const porCurva = e.pacote ? e.pacote.trechos.map((tr) => [tr.nome, tr.validas, validasSomadas(tr.nome)]) : [];
  t('cada curva tem a SOMA das passagens válidas de cada sessão sozinha', porCurva.length > 0 && porCurva.every(([, a, b]) => a === b), porCurva);
  t('«é o que tiver»: com menos de 5 passagens, as 5 últimas e as 5 melhores são as que existem', !!e.pacote && e.pacote.trechos.every((tr) =>
    tr.ultimas.length === Math.min(5, tr.validas) && tr.cinco.length === Math.min(5, tr.validas)));
  t('dia mais novo primeiro: a lista da procura começa em 31/10 e o 24/10 (fictício) vem depois', diasDoPontoRecente(dias).map((d) => d.dia).join() === '2026-10-31,2026-10-24', diasDoPontoRecente(dias).map((d) => d.dia));
  t('não baixa além do necessário: só as sessões de 31/10, nenhuma do dia antigo', baixadas.length === ids.length && baixadas.every((id) => ids.includes(id)) && !baixadas.includes(ANTIGA), baixadas);
  t('versão: lida com a mesma versão não traz o pacote de novo', !('pacote' in r.ler(e.versao)) && 'pacote' in r.ler(null));
  // caminho infeliz: a sessão mais nova do dia falha no download → o dia abre com as outras, não trava
  const semNova = await rodar({ criarPontoRecente }, { sessaoInteira: (id) => (id === ids[2] ? Promise.reject(new Error('rede')) : sessaoInteira(id)) });
  const restam = comVolta.filter((id) => id !== ids[2]);
  t('a mais nova não baixa: o dia abre com as que restam (' + restam.map((id) => id.slice(17, 22)).join('+') + ')', semNova.ler(null).fase === 'pronto'
    && (semNova.ler(null).sessoes || []).join() === restam.join() && semNova.ler(null).rotulo === rotuloDoPontoRecente(restam), semNova.ler(null).rotulo);
  // o dia inteiro sem conta → passa para o dia anterior (24/10 fictício = pontos da 14h19)
  const soAntigo = await rodar({ criarPontoRecente }, { sessaoInteira: (id) => (id === ANTIGA ? sessaoInteira(id) : null) });
  t('dia mais novo sem conta: abre no dia anterior («SESSÃO 24/10 · 11h19»)', soAntigo.ler(null).fase === 'pronto' && soAntigo.ler(null).sessao === ANTIGA
    && soAntigo.ler(null).rotulo === 'SESSÃO 24/10 · 11h19', soAntigo.ler(null).rotulo);
  const nenhuma = await rodar({ criarPontoRecente }, { sessaoInteira: () => null });
  t('nenhum dia dá conta: fase «nada» com o motivo (a tela diz, não fica «aguardando» para sempre)', nenhuma.ler(null).fase === 'nada' && /nenhum dos 2 dias/.test(nenhuma.ler(null).motivo || ''), nenhuma.ler(null).motivo);
  // CONTROLE 1: procura do dia mais ANTIGO para o mais novo (mutação na cópia) → abre o 24/10 e a régua reprova
  const fonteRec = readFileSync(new URL('ponto-recente.js', DIR), 'utf8');
  const de = '  for (const d of dias || []) {', para = '  for (const d of (dias || []).slice().reverse()) {';
  const arq = new URL('.mut-ponto-recente-' + process.pid + '.js', DIR);
  writeFileSync(arq, fonteRec.replace(de, para));
  let modAntiga; try { modAntiga = await import(arq.href); } finally { unlinkSync(arq); }
  const rAnt = (await rodar(modAntiga)).ler(null);
  t('controle: procura do dia mais ANTIGO primeiro abre o 24/10 → a régua reprova', fonteRec.includes(de) && rAnt.rotulo !== rotuloEsperado, { rotulo: rAnt.rotulo });
  // CONTROLE 2: o dia que só usa a ÚLTIMA sessão (a 1ª versão, antes do painel) → a soma por curva não bate
  const fonteVis = readFileSync(new URL('cerebro-tv-visoes.js', DIR), 'utf8');
  const deV = '  const pg = juntarPaginasDoDia(paginas);', paraV = '  const pg = juntarPaginasDoDia(paginas.slice(-1));';
  const arqV = new URL('.mut-cerebro-tv-visoes-' + process.pid + '.js', DIR);
  writeFileSync(arqV, fonteVis.replace(deV, paraV));
  let modVis; try { modVis = await import(arqV.href); } finally { unlinkSync(arqV); }
  const eUlt = (await rodar({ criarPontoRecente }, { pacoteDoDia: modVis.pontoIdealDoDia })).ler(null);
  const somaUlt = eUlt.pacote && eUlt.pacote.ok ? eUlt.pacote.trechos.every((tr) => tr.validas === validasSomadas(tr.nome)) : false;
  t('controle: o dia só com a última sessão (sem juntar) → a soma por curva não bate e a régua reprova', fonteVis.includes(deV) && comVolta.length > 1 && !somaUlt);
  // APP (10/11 ~15h): o motor do arquivo PRÉ-CARREGA as sessões do dia mais recente ao ligar; o Ponto ideal pede as mesmas
  // sessões no meio do caminho. A pedida tem de ESPERAR a que já está chegando (antes: voltava «sem sessão» e o app abria
  // outra coisa que a TV web). Nuvem de mentira servindo as 3 gravações reais, fatiadas como no sessao_dumps; régua = o mesmo
  // dia lá de cima.
  const brutas = new Map(ids.map((id) => [id, JSON.parse(gunzipSync(readFileSync(new URL(id + '.json.gz', FIX))).toString('utf8'))]));
  const nuvem = async (url) => {
    const u = decodeURIComponent(url), resp = (j) => ({ ok: true, status: 200, json: async () => j });
    await new Promise((r) => setTimeout(r, 15));        // rede «lenta»: a sessão fica chegando por uns 45 ms
    if (/parte=eq\.0&select=sessao_id/.test(u)) return resp(ids.map((id) => { const z = brutas.get(id).find((x) => x.parte === 0);
      return { sessao_id: id, criado_em: id.slice(7), total: z.total, sessao_meta: z.sessao_meta }; }).reverse());
    const id = (u.match(/sessao_id=eq\.([^&]+)/) || [])[1], pp = brutas.get(id) || [];
    if (/parte=eq\.0&select=total/.test(u)) return resp(pp.filter((x) => x.parte === 0).map((x) => ({ total: x.total })));
    const de = +(u.match(/parte=gte\.(\d+)/) || [])[1], ate = +(u.match(/parte=lte\.(\d+)/) || [])[1];
    return resp(pp.filter((x) => x.parte >= de && x.parte <= ate).sort((a, b) => a.parte - b.parte)
      .map((x) => ({ parte: x.parte, amostras: typeof x.amostras === 'string' ? JSON.parse(x.amostras) : x.amostras })));
  };
  async function appComPreCarga(modArquivo, maxSessoes) {
    const arq = modArquivo.criarArquivoReplay({ criarCerebro: criarC });
    arq.ligar(nuvem);
    const pre = arq.preCarregar();                      // como no arranque do motor de fundo
    await new Promise((r) => setTimeout(r, 30));        // a 1ª sessão (a mais nova) já está «carregando»
    const rr = criarPontoRecente({ dias: () => arq.dias(), sessaoInteira: (id) => arq.sessaoInteira(id), pacoteDoDia: pontoIdealDoDia, ...(maxSessoes ? { maxSessoes } : {}) });
    await rr.pedir(); await pre;
    return rr.ler(null);
  }
  const RDA = new URL('../ios/p1fast-tv/tools/', import.meta.url);
  const eApp = await appComPreCarga(await import(new URL('replay-do-app.js', RDA).href));
  t('app: com o pré-carregamento em curso, abre no MESMO dia da TV web (' + rotuloEsperado + ', mesmas passagens por curva)', eApp.fase === 'pronto'
    && eApp.rotulo === rotuloEsperado && !!eApp.pacote && eApp.pacote.trechos.every((tr) => tr.validas === validasSomadas(tr.nome)), { fase: eApp.fase, rotulo: eApp.rotulo });
  // a sessão que o pré-carregamento está trazendo NA HORA do pedido (a mais nova, a 1ª da fila dele): a procura limitada a ela
  // pede exatamente essa — determinístico, sem depender da corrida entre as duas filas
  const soNova = ids[2], rotuloNova = rotuloDoPontoRecente([soNova]);
  t('régua: a sessão mais nova de 31/10 tem volta (é a que o pré-carregamento traz primeiro)', sozinha.get(soNova).voltas > 0);
  const eAppNova = await appComPreCarga(await import(new URL('replay-do-app.js', RDA).href), 1);
  t('app: pedida no meio do pré-carregamento, a sessão que está chegando é ESPERADA (' + rotuloNova + ')', eAppNova.fase === 'pronto' && eAppNova.rotulo === rotuloNova, { fase: eAppNova.fase, rotulo: eAppNova.rotulo });
  // CONTROLE: o buscarIndice de antes (devolvia na hora a sessão ainda «carregando») → a sessão some e a régua reprova
  const fonteRda = readFileSync(new URL('replay-do-app.js', RDA), 'utf8');
  const deR = '    if (id && chegando.has(id)) return chegando.get(id);\n';
  const arqR = new URL('.mut-replay-do-app-' + process.pid + '.js', RDA);
  writeFileSync(arqR, fonteRda.replace(deR, ''));
  let modRdaAntigo; try { modRdaAntigo = await import(arqR.href); } finally { unlinkSync(arqR); }
  const eAntigo = await appComPreCarga(modRdaAntigo, 1);
  t('controle: sem esperar a sessão que já está chegando, o app não abre ' + rotuloNova + ' → a régua reprova', fonteRda.includes(deR)
    && eAntigo.rotulo !== rotuloNova, { antigo: eAntigo.rotulo, fase: eAntigo.fase });
  // as duas telas usam as peças (nenhuma refaz a regra) e só caem nelas sem conta ao vivo
  const tvWeb = readFileSync(new URL('../_design-reference/mockup-command-box-vista-piloto.html', import.meta.url), 'utf8');
  const ponte = readFileSync(new URL('../ios/p1fast-tv/tools/entrada-cerebro.js', import.meta.url), 'utf8');
  const modelo = readFileSync(new URL('../ios/p1fast-tv/Sources/ModeloTV.swift', import.meta.url), 'utf8');
  t('TV web: sem conta ao vivo e fora do replay, usa criarPontoRecente com pontoIdealDoDia e o selo vem pronto da peça',
    tvWeb.includes("import('/web/command-box/cerebro/ponto-recente.js')") && tvWeb.includes('if(!si && !replay && (!P.ok || !P.trechos.length))')
    && /pacoteDoDia:\s*function\(s\)\{\s*return pontoIdealDoDia\(s, \{ guardarFontes: true \}\);\s*\}/.test(tvWeb) && tvWeb.includes('origem = RR.rotulo;') && !tvWeb.includes("'SESSÃO ' + RR.rotulo")
    && !/criarCasa:\s*function\(\)\{\s*return criarPontoIdealDaSessao/.test(tvWeb) && tvWeb.includes("if(!snap && visao !== 'ponto')"));
  t('app: motor de fundo expõe pontoRecente pela MESMA peça e pontoIdealDoDia; modelo usa o ao vivo quando tem conta e senão o dia recente',
    ponte.includes("import { criarPontoRecente } from '../../../web/command-box/cerebro/ponto-recente.js'") && /pontoRecente\(versaoVista\)/.test(ponte)
    && /pacoteDoDia:\s*\(?\w*\)?\s*=>\s*pontoIdealDoDia\(/.test(ponte) && !/criarCasa:/.test(ponte.slice(ponte.indexOf('criarPontoRecente({')))
    && modelo.includes('case "ponto": lerPontoVivoOuRecente(c)') && modelo.includes('if let v = pontoVivo, v.ok, !v.trechos.isEmpty')
    && modelo.includes('origem: rotuloRecente,') && !modelo.includes('"SESSÃO " + $0'));
}

// ── 15. IDEAL TEÓRICO (10/11 ~16h, painel p1fast-ponto-ideal-teorico-1551: 1 = A, mínimo 5 voltas). O Flávio, 15h48: «ponto
// ideal é um ponto teórico» (não o melhor já passado); 15h51: «o melhor que o piloto já fez está na aba 5 melhores». Conta:
// cerebro-frenagem-custo.js gIdealDoTrecho = parábola saída × G lateral no miolo (gMioloDaCurva, Frenagem); topo = G ideal.
// Régua própria do G no miolo: direto do PERFIL da volta (linha de entrada → saída, |G lateral| ≥ 85% do maior, média).
// Controles: G no miolo pelo MAIOR em vez da média → reprova; 4 voltas → «aprendendo»; parábola para cima → sem topo.
console.log('\n15. ideal teórico: topo da parábola saída × G no miolo');
{
  const reguaG = (pg, frx, k, volta) => {
    const tf = frx.trechos[k], tr = pg.trechos.lista[tf.i], v = pg.voltas.find((q) => q.n === volta);
    if (!v || !v.perfil) return null;
    const pf = v.perfil, iE = linhaD(pf, tr.de); if (iE < 0) return null;
    const iS = linhaD(pf, tr.ate, iE); if (iS < 0) return null;
    const pts = pf.slice(iE, iS + 1).filter((q) => q.ga != null);
    const mx = Math.max(0, ...pts.map((q) => Math.abs(q.ga))); if (!(mx > 0)) return null;
    const mi = pts.filter((q) => Math.abs(q.ga) >= mx * 0.85);
    return mi.reduce((s, q) => s + Math.abs(q.ga), 0) / mi.length;
  };
  const errosG = (Pk, frx) => Pk.trechos.flatMap((tr) => { const k = frx.trechos.findIndex((x) => x.i === tr.i);
    return tr.passagens.filter((p) => p.valida).flatMap((p) => { const r = reguaG(pagina, frx, k, p.volta);
      return r == null && p.gMiolo == null ? [] : r != null && p.gMiolo != null && Math.abs(r - p.gMiolo) <= 0.03 ? [] : [tr.nome + ' V' + p.volta + ' ' + p.gMiolo + ' × régua ' + (r && r.toFixed(3))]; }); });
  const eG = errosG(P, fr);
  t('G no miolo de cada passagem válida de 31/10 = a régua (média do |G lateral| ≥ 85% do maior, ±0,03)', eG.length === 0 && P.trechos.some((tr) => tr.passagens.some((p) => p.gMiolo != null)), eG.slice(0, 6));
  // controle: G no miolo pelo MAIOR (não a média) → a régua reprova
  const fonteTr = readFileSync(new URL('cerebro-frenagem-trecho.js', DIR), 'utf8');
  const deM = 'return r2(miolo.reduce((s, q) => s + Math.abs(q.ga), 0) / miolo.length);', paraM = 'return r2(maior);';
  const arqM = new URL('.mut-frenagem-trecho-gmiolo-' + process.pid + '.js', DIR);
  writeFileSync(arqM, fonteTr.replace(deM, paraM));
  let modM; try { modM = await import(arqM.href); } finally { unlinkSync(arqM); }
  const PM = analisarPontoIdeal(pagina, modM.analisarFrenagemPorTrecho(pagina));
  t('controle: G no miolo pelo MAIOR → a régua reprova', fonteTr.includes(deM) && errosG(PM, fr).length > 0);
  t('o pacote não traz mais a conta de pedaços reais (campo teorico some)', P.trechos.every((tr) => !('teorico' in tr)) && P.trechos.every((tr) => !(tr.mapa && 'teorico' in tr.mapa)));
  // 31/10: 4 passagens válidas por curva (dia inteiro) < 5 → «aprendendo», com os pontos e quantas faltam
  const PD = pacoteDia31;
  const dia = PD ? PD.trechos.map((tr) => { const n = tr.passagens.filter((p) => p.valida && p.gMiolo != null && p.kmhSaida != null).length;
    return { nome: tr.nome, n, G: tr.gIdeal }; }) : [];
  t('dia 31/10: cada curva conta as passagens válidas com G e saída; com menos de 5 = «aprendendo» (faltam 5 − n), sem topo', dia.length > 0
    && dia.every((d) => d.G && d.G.n === d.n && d.G.minimo === 5 && (d.n >= 5 || (!d.G.vale && d.G.motivo === 'aprendendo' && d.G.faltam === 5 - d.n && d.G.gTopo == null))),
    dia.map((d) => d.nome + ' n' + d.n + ' ' + (d.G && d.G.motivo)));
  // ideal PLANTADO: saída = 98 − 200·(G − 1,12)²  → topo 1,12 G / 98 km/h; faixa ±√(1/200); última em 1,25 G = passou
  const modC = await import('../web/command-box/cerebro/cerebro-frenagem-custo.js');
  const plant = (gs, sinal = -1) => gs.map((g, q) => ({ volta: q + 1, gMiolo: g, kmhSaida: 98 + sinal * 200 * (g - 1.12) ** 2 }));
  const ok7 = plant([1.0, 1.05, 1.1, 1.15, 1.2, 1.08, 1.25]);
  const G7 = modC.gIdealDoTrecho(ok7, { volta: 7 });
  t('ideal plantado (topo 1,12 G, 98 km/h): a conta acha o topo, a faixa ±0,07 G e diz que a última (1,25 G) passou do ponto',
    G7.vale && Math.abs(G7.gTopo - 1.12) <= 0.005 && Math.abs(G7.kmhTopo - 98) <= 0.05 && Math.abs(G7.faixa[0] - 1.05) <= 0.005 && Math.abs(G7.faixa[1] - 1.19) <= 0.005
    && G7.ultima.onde === 'passou' && Math.abs(G7.ultima.ganhoKmh - 3.4) <= 0.05 && G7.curva.length === PONTOS_DA_PARABOLA, G7);
  const G4 = modC.gIdealDoTrecho(ok7.slice(0, 4), { volta: 4 });
  t('controle: 4 voltas → «aprendendo», sem topo (o mínimo é 5)', !G4.vale && G4.motivo === 'aprendendo' && G4.faltam === 1 && G4.gTopo == null);
  const GU = modC.gIdealDoTrecho(plant([1.0, 1.05, 1.1, 1.15, 1.2], 1), { volta: 5 });
  t('controle: parábola que abre para cima (sem topo) → não inventa ideal', !GU.vale && GU.motivo === 'sem topo' && GU.gTopo == null);
  t('caminho infeliz: sem passagens → aprendendo, nunca quebra', modC.gIdealDoTrecho([], null).motivo === 'aprendendo' && modC.gIdealDoTrecho(null, null).n === 0);
}

// ── 16. CAMADAS JUNTAS na tela web (10/11 ~15h, painel p1fast-ponto-ideal-camadas-1456 item 2 = B: o Calor vira a 4ª camada,
// combinável). Funções do HTML desenhadas de verdade com as 60 passagens sintéticas (P60) e com o dia real de 31/10.
// Régua: com Calor + 5 melhores, A e B têm as bolinhas de calor de TODAS e os pontos cheios das 5 (+ a melhor); com
// 5 melhores + 5 últimas, os pontos = a união das duas listas; com Ideal, o losango ouro aparece em A, B, no mapa e na tabela.
console.log('\n16. camadas juntas na tela web (Calor + listas + Ideal teórico)');
{
  const camadas = (o) => ({ calor: false, cinco: false, ultimas: false, ideal: false, ...o });
  const voltasDe = (svg) => [...svg.matchAll(/data-pix-volta="(\d+)"/g)].map(m => +m[1]).sort((x, y) => x - y).join();
  const juntas = (T) => !!T && P60.trechos.every(tr => {
    const c5 = camadas({ calor: true, cinco: true }), a = T.piGraficoA(tr, P60, c5), b = T.piGraficoB(tr, c5);
    const espA = elegA(tr).filter(p => tr.cinco.includes(p.volta) || p.melhor).map(p => p.volta).sort((x, y) => x - y).join();
    const uni = [...new Set([...tr.cinco, ...tr.ultimas])], cu = camadas({ cinco: true, ultimas: true }), a2 = T.piGraficoA(tr, P60, cu), b2 = T.piGraficoB(tr, cu);
    const espA2 = elegA(tr).filter(p => uni.includes(p.volta) || p.melhor).map(p => p.volta).sort((x, y) => x - y).join();
    return conta(a, /data-pix-calor="/g) === elegA(tr).filter(p => !p.melhor).length && voltasDe(a) === espA
      && conta(b, /data-pix-calor="/g) === elegB(tr).filter(p => !p.melhor).length && conta(b, /<circle cx="/g) === elegB(tr).filter(p => tr.cinco.includes(p.volta) || p.melhor).length
      && conta(a2, /data-pix-calor="/g) === 0 && voltasDe(a2) === espA2 && conta(b2, /<circle cx="/g) === elegB(tr).filter(p => uni.includes(p.volta) || p.melhor).length;
  });
  t('Calor + 5 melhores: calor de todas + pontos das 5; 5 melhores + 5 últimas: pontos da união (A e B, 60 passagens)', juntas(tela));
  const fonteSoUma = fonteTela.replace("function piVoltas(t, cam){ var v = (cam.cinco ? (t.cinco || []) : []).slice(); if(cam.ultimas)", "function piVoltas(t, cam){ var v = (cam.cinco ? (t.cinco || []) : []).slice(); if(cam.ultimas && !cam.cinco)");
  t('controle: com 5 melhores ligada, as 5 últimas ignoradas → a régua reprova', fonteSoUma !== fonteTela && !juntas(montarTela(fonteSoUma)));
  // tabela juntas: as 5 melhores e depois as últimas que não estão nelas
  const tabJ = P60.trechos.every(tr => { const h = tela.piCartao(tr, P60, camadas({ cinco: true, ultimas: true }));
    const linhas = [...h.matchAll(/<tr class="[^"]*"><td>V(\d+)<\/td>/g)].map(m => +m[1]), esp = [...tr.cinco, ...tr.ultimas.filter(v => !tr.cinco.includes(v))];
    return h.includes('>MELHORES + ÚLT.<') && linhas.join() === esp.join(); });
  t('tabela com 5 melhores + 5 últimas: as 5 melhores e as últimas que faltam, sem repetir', tabJ);
  // IDEAL (painel p1fast-ponto-ideal-teorico-1551 = A): um G calculado, não uma pisada — nunca no A; no B, a linha da saída ideal;
  // no cartão, G/saída/faixa e onde a última ficou; na tabela, a linha IDEAL (saída e G); no mapa, «◆ G x» ou «◆ n/5»
  const PD = pacoteDia31, ci = camadas({ calor: true, ideal: true }), c0 = camadas({ calor: true });
  const modC16 = await import('../web/command-box/cerebro/cerebro-frenagem-custo.js');
  const gsP = [1.0, 1.05, 1.1, 1.15, 1.2, 1.08, 1.25];
  const GP = modC16.gIdealDoTrecho(gsP.map((g, q) => ({ volta: q + 1, gMiolo: g, kmhSaida: 98 - 200 * (g - 1.12) ** 2 })), { volta: 7 });
  const idealOk = (T) => {
    if (!PD || !PD.trechos.length) return false;
    // dia real 31/10: 4 voltas por curva → «aprendendo: n de 5», nada desenhado em A/B, sem linha IDEAL
    const apr = PD.trechos.every(tr => { const h = T.piCartao(tr, PD, ci), a = T.piGraficoA(tr, PD, ci), b = T.piGraficoB(tr, ci);
      return !tr.gIdeal.vale && h.includes('aprendendo: ' + tr.gIdeal.n + ' de 5 voltas válidas com G nesta curva') && !h.includes('linha-ideal')
        && !a.includes('data-pix="teorico"') && !b.includes('data-pix="teorico"'); });
    // ideal plantado (topo 1,12 G / 98 km/h; V7 em 1,25 G passou do ponto)
    const trV = { ...PD.trechos[0], gIdeal: GP }, PV = { ...PD, trechos: [trV] };
    const b = T.piGraficoB(trV, ci), h = T.piCartao(trV, PV, ci), a = T.piGraficoA(trV, PV, ci);
    const vale = b.includes('data-pix="teorico"') && b.includes('SAÍDA IDEAL 98,0 · G 1,12') && !a.includes('data-pix="teorico"')
      && h.includes('G no miolo 1,12') && h.includes('saída 98,0 km/h') && h.includes('faixa 1,05–1,19 G') && h.includes('V7 1,25 G: passou do ponto')
      && /data-pix="linha-ideal"><td>IDEAL<\/td><td>—<\/td><td>98,0<\/td><td>G 1,12</.test(h);
    const desl = !T.piGraficoB(trV, c0).includes('data-pix="teorico"') && !T.piCartao(trV, PV, c0).includes('teorico-pecas');
    return apr && vale && desl;
  };
  t('Ideal ligado: 31/10 «aprendendo: n de 5» (nada no A/B); ideal plantado → linha da saída ideal no B, G/saída/faixa/onde a última ficou e linha IDEAL; desligado, nada', idealOk(tela));
  const svgM = tela.piMapa(PD, 0, ci), svgM0 = tela.piMapa(PD, 0, c0);
  t('mapa: «◆ n/5» em cada curva aprendendo (nenhum losango no traçado); desligado, nenhum', conta(svgM, /data-pix-teorico="aprendendo"/g) === PD.trechos.length
    && !svgM.includes('teorico-mapa') && !svgM0.includes('teorico'));
  const fonteSemLinha = fonteTela.replace("'<line data-pix=\"teorico\" x1=", "'<line data-pix=\"x\" x1=");
  t('controle: B sem a linha da saída ideal → a régua reprova', fonteSemLinha !== fonteTela && !idealOk(montarTela(fonteSemLinha)));
  t('a conta de pedaços reais saiu da tela (nenhuma peça «pisada/entrada/freio» com volta de origem)', !fonteTela.includes('TE.pisada') && !fonteTela.includes("pc('freio'"));
}

console.log(`\n${ok} ok, ${fail} falha${fail === 1 ? '' : 's'}`);
process.exit(fail ? 1 : 0);
