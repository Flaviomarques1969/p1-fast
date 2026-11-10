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
import { analisarPontoIdeal, IGUAL_S, MIN_TENDENCIA, PRIORIDADE_FOLGA, MELHORES_NA_TELA } from '../web/command-box/cerebro/cerebro-frenagem-custo.js';
import { criarFrenagemDaSessao, criarPontoIdealDaSessao, VISOES } from '../web/command-box/cerebro/cerebro-tv-visoes.js';
import { carregarSessaoReplay } from '../web/command-box/replay-tv.js';
import { multiplicarParaTeste } from './apoio-ponto-ideal-sintetico.mjs';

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
const fonteLista = (html.match(/function piLista\(t, modo\)\{[^\n]*\}/) || [''])[0];   // ajudante dos modos (Calor | 5 melhores | 5 últimas)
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
const telaSemFiltro = fonteTela.replace("(calor || lista.indexOf(p.volta) >= 0 || p.melhor)", 'true');
t('controle: A desenhando todas no modo 5 melhores reprova', telaSemFiltro !== fonteTela && !telaBate(montarTela(telaSemFiltro)));
const telaTabVelha = fonteTela.replace("'5 DE ' + t.validas", "'VOLTA'");
t('controle: tabela sem «5 DE N» reprova', telaTabVelha !== fonteTela && !tabBate(montarTela(telaTabVelha)));
const telaRotVelho = fonteTela.replace('var dy = (k % 2 ? 1 : -1) * Math.ceil(k / 2) * 16;', 'var dy = 0;').replace("|| bate(a, yy)) return;", ') return;');
t('controle: rótulo sem procurar vaga (fica na altura da bolinha) reprova', telaRotVelho !== fonteTela && !semAtropelo(montarTela(telaRotVelho)));

// o app da Apple TV (fonte): lê cinco/validas/compromisso.cinco do MESMO pacote e espelha os dois modos (a conta não mora lá)
const swiftCerebro = readFileSync(new URL('../ios/p1fast-tv/Sources/Cerebro.swift', import.meta.url), 'utf8');
const appModos = (tela, modelo) => /let cinco: \[Int\]\?; let validas: Int\?/.test(modelo) && /let cinco: Caixa\?/.test(modelo)
  && tela.includes('@State private var modo: String = ["cinco", "ultimas"].contains(UserDefaults.standard.string(forKey: "ponto-modo") ?? "") ? UserDefaults.standard.string(forKey: "ponto-modo")! : "calor"')   // abre no Calor
  && tela.includes('("calor", "Calor"), ("cinco", "5 melhores")') && tela.includes('Button { modo = m }')
  && (tela.match(/calor \|\| cinco\.contains\(\$0\.volta\)/g) || []).length === 2                                         // A e B filtram as 5
  && tela.includes('let e = (modo == "cinco" ? c.cinco : modo == "ultimas" ? c.ultimas : nil) ??')                         // B enquadra as 5
  && tela.includes('let tv = (lista(t, modo) ?? []).compactMap') && tela.includes('modo == "cinco" ? (t.cinco ?? [])') && tela.includes('passagens", bx0 + (CW - 24) / 2')               // mapa: 5 | faixa
  && tela.includes('"5 DE \\(t.validas!)"') && tela.includes('ForEach(linhas, id: \\.volta)')                               // tabela das 5
  && tela.includes('let dy = CGFloat(k % 2 == 1 ? 1 : -1) * CGFloat((k + 1) / 2) * 16');                                   // vaga do rótulo
t('app: mesmos dois modos (abre no Calor; A, B, mapa e tabela pelas 5 da conta; rótulo do A procura vaga)', appModos(swiftB, swiftCerebro));
t('controle: app com a tabela de TODAS as passagens reprova', !appModos(swiftB.replace('ForEach(linhas, id: \\.volta)', 'ForEach(t.passagens, id: \\.volta)'), swiftCerebro));
t('controle: app abrindo em «5 melhores» reprova', !appModos(swiftB.replace('UserDefaults.standard.string(forKey: "ponto-modo")! : "calor"', 'UserDefaults.standard.string(forKey: "ponto-modo")! : "cinco"'), swiftCerebro));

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
const painelBate = (T) => { if (!T) return false; const svg = T.piRolagem(P.rolagem, 0, 0, 1, null, P.trechos);
  const nomes = [...svg.matchAll(/data-rol-curva="(.*?)">/g)].map(m => m[1]),   // (.*?)">: no teste esc = String, e o nome "S" tem aspas
    barras = [...svg.matchAll(/data-rol-barra="[^"]*" x="([\d.]+)" y="[\d.]+" width="([\d.]+)"/g)].map(m => +m[1] + +m[2]);
  const tracos = [...svg.matchAll(/<line x1="([\d.]+)" y1="[\d.]+" x2="[\d.]+" y2="[\d.]+" stroke="#F5F0E0"/g)].map(m => +m[1]);
  const inicioNum = 360 - 14 - 'x,xx s'.length * 9;   // número alinhado à direita, mono 15 ≈ 9 por letra
  return nomes.slice(0, RR.length).join() === RR.map(x => curtoR(x.nome)).join() && barras.length === RR.length
    && barras.every((b, k) => k === 0 || b <= barras[k - 1] + 1e-6) && tracos.length === RR.length
    && Math.max(...barras, ...tracos) + 8 <= inicioNum && svg.includes('meta ' + numBRt(P.rolagem.metaS, 2)); };
t('painel: uma linha por curva na ordem do ranking, barra maior em cima, meta desenhada, traço longe do número', painelBate(tela));
const telaColada = fonteTela.replace('bw = RW - 128 - 84,', 'bw = RW - 128 - 72,');
t('controle: escala que encosta no número (versão de 10/11 00h40) reprova', telaColada !== fonteTela && !painelBate(montarTela(telaColada)));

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
t('botões: Calor | 5 melhores | 5 últimas', html.includes("[['calor', 'Calor'], ['cinco', '5 melhores'], ['ultimas', '5 últimas']]") && html.includes("piModo = mm === 'cinco' || mm === 'ultimas' ? mm : 'calor'"));
const telaTabMelhores = fonteTela.replace('((ult ? t.ultimas : t.cinco) || [])', '(t.cinco || [])');
t('controle: tabela das 5 melhores no modo 5 últimas reprova', telaTabMelhores !== fonteTela && !ultTela(montarTela(telaTabMelhores)));

// app: o mesmo 3º modo, pelas listas da conta (a conta não mora lá)
const appUlt = (tela, modelo) => /let ultimas: \[Int\]\?/.test(modelo) && /let cinco: Caixa\?; let ultimas: Caixa\?/.test(modelo)
  && tela.includes('("calor", "Calor"), ("cinco", "5 melhores"), ("ultimas", "5 últimas")') && tela.includes('modo == "ultimas" ? (t.ultimas ?? [])')
  && (tela.match(/calor \|\| cinco\.contains\(\$0\.volta\) \|\| \$0\.melhor/g) || []).length === 2                         // A e B: as 5 + a melhor
  && tela.includes('let titulo = ult ? "ÚLTIMAS"') && tela.includes('let linhas = ((ult ? t.ultimas : t.cinco) ?? [])');
t('app: botão «5 últimas»; A e B com as 5 últimas + a melhor; quadros e tabela «ÚLTIMAS» pela lista da conta', appUlt(swiftB, swiftCerebro));
t('controle: app com a tabela das 5 melhores no modo 5 últimas reprova', !appUlt(swiftB.replace('let linhas = ((ult ? t.ultimas : t.cinco) ?? [])', 'let linhas = (t.cinco ?? [])'), swiftCerebro));

// ── 14. FORA DE DIA DE PISTA (10/11, Flávio: «clicou lá em ponto ideal, se não está em dia de corrida, você pega as 5 melhores
// passagens e as 5 últimas passagens, se não tiver tudo isso, é o que tiver»): sem conta ao vivo, a aba abre na sessão gravada
// MAIS RECENTE que dá conta (web/command-box/cerebro/ponto-recente.js, a mesma peça da TV web e do app).
// Régua própria: cada gravação real de 31/10 passa SOZINHA pela conta (analisarPontoIdeal) e a esperada é a mais nova que
// dá conta, pela hora do NOME da sessão (não pela ordem que a peça usa).
console.log('\n14. fora de dia de pista: a sessão gravada mais recente');
{
  const { criarPontoRecente, ordemDoPontoRecente, rotuloDoPontoRecente } = await import('../web/command-box/cerebro/ponto-recente.js');
  const { sessoesPorData } = await import('../web/command-box/cerebro/catalogo-replay.js');
  const { indexarSessao } = await import('../web/command-box/cerebro/cerebro-replay.js');
  const FIX = new URL('../web/command-box/fixtures/volta-sozinha-2026-10-31/', import.meta.url);
  const ids = ['sessao-2026-10-31T14-11-22-032', 'sessao-2026-10-31T14-19-34-408', 'sessao-2026-10-31T16-35-20-358'];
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
  const criarC = () => criarCerebroGpsTv({ guardarVoltas: true, guardarPontos: true });
  // régua: conta de cada sessão sozinha (o caminho do replay: página da sessão inteira) e a hora do nome
  const contaSozinha = new Map(ids.map((id) => {
    const cc = criarC(); for (const q of pontosDe.get(id)) cc.feedGps(q);
    const pg = criarPaginaAoVivo().ler(cc, { transmissaoAcabou: true });
    return [id, analisarPontoIdeal(pg, analisarFrenagemPorTrecho(pg))];
  }));
  const daConta = (Q) => !!(Q && Q.ok && Q.trechos.length);
  const esperada = ids.slice().sort((a, b) => (a < b ? 1 : -1)).find((id) => daConta(contaSozinha.get(id)));
  t('régua: pelo menos uma gravação de 31/10 dá conta', !!esperada, [...contaSozinha].map(([id, Q]) => id.slice(17, 22) + ':' + daConta(Q)));
  const lista = ids.map((id) => ({ sessaoId: id, inicioT: 0, fimT: 600000 }));
  const dias = sessoesPorData(lista);
  const baixadas = [];
  const sessaoInteira = (id) => { baixadas.push(id); const px = pontosDe.get(id); return px ? indexarSessao(px, criarC).sessaoInteira : null; };
  async function rodar(mod, opc = {}) {
    const r = mod.criarPontoRecente({ dias: () => dias, sessaoInteira: opc.sessaoInteira || sessaoInteira, criarCasa: () => criarPontoIdealDaSessao(), ...opc.extra });
    await r.pedir();
    return r;
  }
  const r = await rodar({ criarPontoRecente });
  const e = r.ler(null);
  t('abre na sessão gravada MAIS RECENTE que dá conta (a régua diz ' + (esperada || '?').slice(17, 22) + ' UTC)', e.fase === 'pronto' && e.sessao === esperada, { fase: e.fase, sessao: e.sessao });
  const Pe = contaSozinha.get(esperada);
  t('o pacote = a conta da sessão inteira (mesmas curvas, mesmas 5 melhores e 5 últimas)', !!e.pacote && e.pacote.trechos.length === Pe.trechos.length
    && e.pacote.trechos.every((tr, j) => tr.nome === Pe.trechos[j].nome && tr.cinco.join() === Pe.trechos[j].cinco.join() && tr.ultimas.join() === Pe.trechos[j].ultimas.join()));
  t('«é o que tiver»: com menos de 5 passagens, as 5 últimas e as 5 melhores são as que existem', !!e.pacote && e.pacote.trechos.every((tr) =>
    tr.ultimas.length === Math.min(5, tr.validas) && tr.cinco.length <= Math.min(5, tr.validas)));
  t('selo de onde veio: «31/10 · HHhMM» (hora de Brasília, do nome)', e.rotulo === rotuloDoPontoRecente(esperada) && /^31\/10 · \d\dh\d\d$/.test(e.rotulo), e.rotulo);
  t('ordem da procura: a mais nova primeiro (16h35 UTC = 13h35 de Brasília → 14h19 → 14h11)', ordemDoPontoRecente(dias).join() === ids.slice().reverse().join());
  t('não baixa além do necessário: para na 1ª que dá conta', baixadas[baixadas.length - 1] === esperada && baixadas.length === ids.slice().reverse().indexOf(esperada) + 1, baixadas);
  t('versão: lida com a mesma versão não traz o pacote de novo', !('pacote' in r.ler(e.versao)) && 'pacote' in r.ler(null));
  // caminho infeliz: a mais nova falha no download → segue para a seguinte, não trava
  const semNova = await rodar({ criarPontoRecente }, { sessaoInteira: (id) => (id === ids[2] ? Promise.reject(new Error('rede')) : sessaoInteira(id)) });
  const esperada2 = ids.slice(0, 2).reverse().find((id) => daConta(contaSozinha.get(id)));
  t('a mais nova não baixa: abre na seguinte que dá conta', semNova.ler(null).sessao === esperada2 && semNova.ler(null).fase === 'pronto', semNova.ler(null).sessao);
  const nenhuma = await rodar({ criarPontoRecente }, { sessaoInteira: () => null });
  t('nenhuma sessão dá conta: fase «nada» com o motivo (a tela diz, não fica «aguardando» para sempre)', nenhuma.ler(null).fase === 'nada' && /nenhuma das 3/.test(nenhuma.ler(null).motivo || ''));
  // CONTROLE: procura da mais ANTIGA para a mais nova (mutação na cópia) → abre outra sessão e a régua reprova
  const fonteRec = readFileSync(new URL('ponto-recente.js', DIR), 'utf8');
  const de = 'for (let k = ss.length - 1; k >= 0; k--)', para = 'for (let k = 0; k < ss.length; k++)';
  const arq = new URL('.mut-ponto-recente-' + process.pid + '.js', DIR);
  writeFileSync(arq, fonteRec.replace(de, para));
  let modAntiga; try { modAntiga = await import(arq.href); } finally { unlinkSync(arq); }
  const rAnt = await rodar(modAntiga);
  const pegaAntiga = ids.find((id) => daConta(contaSozinha.get(id)));
  t('controle: procura da mais ANTIGA para a mais nova abre outra sessão → a régua reprova', fonteRec.includes(de) && pegaAntiga !== esperada
    && rAnt.ler(null).sessao !== esperada, { antiga: pegaAntiga, esperada });
  // APP (10/11 ~15h): o motor do arquivo PRÉ-CARREGA as sessões do dia mais recente ao ligar; o Ponto ideal pede a mesma
  // sessão no meio do caminho. A pedida tem de ESPERAR a que já está chegando (antes: voltava «sem sessão» e o app abria
  // na 11h19 de 31/10 enquanto a TV web abria na 13h35). Nuvem de mentira servindo as 3 gravações reais, fatiadas como
  // no sessao_dumps; régua = a mesma `esperada` lá de cima.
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
  async function appComPreCarga(modArquivo) {
    const arq = modArquivo.criarArquivoReplay({ criarCerebro: criarC });
    arq.ligar(nuvem);
    const pre = arq.preCarregar();                      // como no arranque do motor de fundo
    await new Promise((r) => setTimeout(r, 30));        // a 1ª sessão (a mais nova) já está «carregando»
    const rr = criarPontoRecente({ dias: () => arq.dias(), sessaoInteira: (id) => arq.sessaoInteira(id), criarCasa: () => criarPontoIdealDaSessao() });
    await rr.pedir(); await pre;
    return rr.ler(null);
  }
  const RDA = new URL('../ios/p1fast-tv/tools/', import.meta.url);
  const eApp = await appComPreCarga(await import(new URL('replay-do-app.js', RDA).href));
  t('app: com o pré-carregamento em curso, abre na MESMA sessão da TV web (' + (esperada || '?').slice(17, 22) + ' UTC)', eApp.fase === 'pronto' && eApp.sessao === esperada, { fase: eApp.fase, sessao: eApp.sessao });
  // CONTROLE: o buscarIndice de antes (devolvia na hora a sessão ainda «carregando») → pula para outra sessão
  const fonteRda = readFileSync(new URL('replay-do-app.js', RDA), 'utf8');
  const deR = '    if (id && chegando.has(id)) return chegando.get(id);\n';
  const arqR = new URL('.mut-replay-do-app-' + process.pid + '.js', RDA);
  writeFileSync(arqR, fonteRda.replace(deR, ''));
  let modRdaAntigo; try { modRdaAntigo = await import(arqR.href); } finally { unlinkSync(arqR); }
  const eAntigo = await appComPreCarga(modRdaAntigo);
  t('controle: sem esperar a sessão que já está chegando, o app abre outra sessão → a régua reprova', fonteRda.includes(deR) && eAntigo.sessao !== esperada, { antigo: eAntigo.sessao, esperada });
  // as duas telas usam a peça (nenhuma refaz a regra) e só caem nela sem conta ao vivo
  const tvWeb = readFileSync(new URL('../_design-reference/mockup-command-box-vista-piloto.html', import.meta.url), 'utf8');
  const ponte = readFileSync(new URL('../ios/p1fast-tv/tools/entrada-cerebro.js', import.meta.url), 'utf8');
  const modelo = readFileSync(new URL('../ios/p1fast-tv/Sources/ModeloTV.swift', import.meta.url), 'utf8');
  t('TV web: sem conta ao vivo e fora do replay, usa criarPontoRecente e mostra «SESSÃO … · sem carro na pista»',
    tvWeb.includes("import('/web/command-box/cerebro/ponto-recente.js')") && tvWeb.includes('if(!si && !replay && (!P.ok || !P.trechos.length))')
    && tvWeb.includes("origem = 'SESSÃO ' + RR.rotulo") && tvWeb.includes("if(!snap && visao !== 'ponto')"));
  t('app: motor de fundo expõe pontoRecente pela MESMA peça; modelo usa o ao vivo quando tem conta e senão a sessão recente',
    ponte.includes("import { criarPontoRecente } from '../../../web/command-box/cerebro/ponto-recente.js'") && /pontoRecente\(versaoVista\)/.test(ponte)
    && modelo.includes('case "ponto": lerPontoVivoOuRecente(c)') && modelo.includes('if let v = pontoVivo, v.ok, !v.trechos.isEmpty')
    && modelo.includes('origem: rotuloRecente.map { "SESSÃO " + $0 }'));
}

console.log(`\n${ok} ok, ${fail} falha${fail === 1 ? '' : 's'}`);
process.exit(fail ? 1 : 0);
