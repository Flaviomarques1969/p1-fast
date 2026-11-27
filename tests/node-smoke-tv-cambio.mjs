// node-smoke-tv-cambio.mjs — CATRACA da aba «Câmbio» da TV do box (Flávio, 26/11/2026 ~21h38: «vamos criar uma aba câmbio [...] para
// analisar o comportamento do câmbio ao longo das voltas [...] mostrar como foi a redução que ele fez, se foi dentro do envelope
// aceitável [...]»). REGRA DAS CORES trocada por ele em 26/11 ~22h55: «se ele botar até 15% abaixo desse limite, é verde, se botar
// abaixo de 15% é amarelo, e se botar acima do limite, qualquer percentual é vermelho, então adequa todos os painéis, os gráficos,
// rotação, envelope, curva a curva» (a de 90%/110% saiu).
// Casa da conta: web/command-box/cerebro/cambio-reducoes.js · pacote da tela: pacoteCambio (cerebro-tv-visoes.js).
// A régua sai da FONTE: o limite é o de motor-faixas.js; as reduções «de verdade» são as do roteiro do emissor de teste
// (tools/emissor-cambio-teste.mjs, simularMotor sobre a gravação REAL do RaceBox de 31/10) — a conta tem de achar cada uma com o pico
// exato da 1ª leitura na marcha nova; a marcha na mínima de cada curva é conferida pelos instantes de cada trecho que o cérebro do
// GPS carimba (inicioT/fimT da volta), não pela própria conta. Controles: cópias mutadas da casa TÊM de reprovar.
import { readFileSync, writeFileSync, mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { FAIXAS_MOTOR } from '../web/command-box/cerebro/motor-faixas.js';
import { criarCerebroGpsTv } from '../web/command-box/cerebro/cerebro-gps-tv.js';
import { VISOES, visaoComPiloto, pacoteCambio, pacoteMotor, criarLeitorMotor, REDUCOES_NA_TELA } from '../web/command-box/cerebro/cerebro-tv-visoes.js';
import { SEM_AMOSTRA_MS } from '../web/command-box/cerebro/cerebro-tv-equipamentos.js';
import { pontosDaGravacao31, simularMotor } from '../tools/emissor-cambio-teste.mjs';

let ok = 0, fail = 0;
const t = (nome, cond, extra) => { if (cond) { ok++; console.log('  ok ', nome); } else { fail++; console.log('  FAIL', nome, extra !== undefined ? JSON.stringify(extra) : ''); } };

const CASA = new URL('../web/command-box/cerebro/cambio-reducoes.js', import.meta.url);
const FONTE_CASA = readFileSync(CASA, 'utf8');
const TMP = mkdtempSync(join(tmpdir(), 'cambio-'));
let nMut = 0;
/** Cópia da casa com uma troca de texto (a troca TEM de existir), importada ao lado de nada: o import da faixa vira absoluto. */
async function mutante(de, para) {
  if (!FONTE_CASA.includes(de)) throw new Error('mutação sem efeito: ' + de);
  const txt = FONTE_CASA.replace(de, para).replace("from './motor-faixas.js'", "from '" + new URL('../web/command-box/cerebro/motor-faixas.js', import.meta.url).href + "'");
  const p = join(TMP, 'cambio-mut-' + (++nMut) + '.mjs');
  writeFileSync(p, txt);
  return import(pathToFileURL(p).href);
}
const REAL = await import(CASA.href);

// ── 1. envelope do Flávio, com o limite da casa das faixas ──
console.log('1. envelope (verde de 85% do limite até o limite · amarelo abaixo de 85% · vermelho acima do limite de motor-faixas.js)');
{
  const { LIMITE_RPM, envelopeRpm, corDaReducao, pctNaTela, ENVELOPE_REDUCAO, piorReducao, curvaDaReducao } = REAL;
  const L = FAIXAS_MOTOR.rpm.limite.valor;
  t('limite = o do conta-giros (motor-faixas.js, casa única)', LIMITE_RPM === L && FAIXAS_MOTOR.rpm.limite.lado === 'superior', { LIMITE_RPM, L });
  t('frações da decisão dele (26/11 ~22h55): verde desde 0,85; vermelho acima de 1 (o limite)', ENVELOPE_REDUCAO.verdeDesde === 0.85 && ENVELOPE_REDUCAO.vermelhoAcimaDe === 1, ENVELOPE_REDUCAO);
  const e = envelopeRpm(L);
  t('faixas em rpm saem do limite (85% e o limite)', e.verdeDesde === Math.round(0.85 * L) && e.vermelhoAcimaDe === L, e);
  t('bordas: logo abaixo de 85% amarelo, 85% já verde', corDaReducao(e.verdeDesde - 1) === 'amarelo' && corDaReducao(e.verdeDesde) === 'verde');
  t('bordas: no limite ainda verde, 1 rpm acima vermelho', corDaReducao(L) === 'verde' && corDaReducao(L + 1) === 'vermelho');
  t('acima do limite, QUALQUER percentual é vermelho; bem abaixo, amarelo', corDaReducao(L * 1.001) === 'vermelho' && corDaReducao(L * 1.5) === 'vermelho'
    && corDaReducao(3000) === 'amarelo' && corDaReducao(1) === 'amarelo');
  t('caminho infeliz: sem pico, pico não numérico ou limite zero = sem cor', corDaReducao(null) === null && corDaReducao('7000') === null && corDaReducao(7000, 0) === null);
  // o número na tela concorda com a cor (84,6% é amarelo e não aparece «85%»; 100,4% é vermelho e não aparece «100%»)
  const p846 = Math.round(0.846 * L), p1004 = Math.round(1.004 * L);
  t('% na tela concorda com a cor nas bordas', corDaReducao(p846) === 'amarelo' && pctNaTela(p846) === 84 && corDaReducao(p1004) === 'vermelho' && pctNaTela(p1004) === 101
    && pctNaTela(e.verdeDesde) === 85 && pctNaTela(L) === 100, { p846: [p846, pctNaTela(p846)], p1004: [p1004, pctNaTela(p1004)] });
  const M = await mutante('verdeDesde: 0.85', 'verdeDesde: 0.80');
  t('controle: com o verde começando em 80% a régua reprova', M.corDaReducao(Math.round(0.82 * L)) === 'verde' && corDaReducao(Math.round(0.82 * L)) === 'amarelo');
  const Mv = await mutante('if (f > ENVELOPE_REDUCAO.vermelhoAcimaDe) return', 'if (f > 1.1) return');
  t('controle: com o vermelho só acima de 110% (a regra antiga) a régua reprova', Mv.corDaReducao(Math.round(1.05 * L)) !== 'vermelho');
  // a PIOR: acima do limite a mais grave (pico maior); abaixo dele, a mais longe do limite (pico menor)
  const lst = (...pp) => pp.map((pico, k) => ({ seq: k + 1, pico }));
  t('pior: vermelho vence amarelo e verde; entre vermelhos, o pico maior', piorReducao(lst(6500, 5000, 7300, 7250)).pico === 7300);
  t('pior: sem vermelho, o amarelo mais longe do limite (pico menor)', piorReducao(lst(6500, 5000, 5900, 7100)).pico === 5000);
  t('pior: só verdes, o mais longe do limite (pico menor)', piorReducao(lst(6500, 7100, 6200)).pico === 6200);
  t('pior: empate = a mais antiga; lista vazia ou sem pico = nenhuma', piorReducao(lst(5000, 5000)).seq === 1 && piorReducao([]) === null && piorReducao([{ seq: 1, pico: null }]) === null);
  const Mp = await mutante('return cor === \'vermelho\' ? 2 + f : cor === \'amarelo\' ? 1 + (1 - f) : 1 - f;', 'return f;');
  t('controle: com a pior = a de pico maior (a regra antiga) a régua reprova', Mp.piorReducao(lst(6500, 5000, 5900, 7100)).pico !== 5000);
  // a curva que a redução serviu: a do trecho dela, ou a 1ª curva depois da reta; passou do fim = a 1ª curva da volta seguinte
  const pista = [{ tipo: 'reta' }, { tipo: 'curva' }, { tipo: 'reta' }, { tipo: 'curva' }, { tipo: 'reta' }];
  const cv = (i) => curvaDaReducao({ volta: 3, trechoI: i }, pista);
  t('curva da redução: no trecho de curva = ela; na reta = a curva seguinte', JSON.stringify(cv(2)) === '{"volta":3,"i":2}' && JSON.stringify(cv(1)) === '{"volta":3,"i":2}'
    && JSON.stringify(cv(3)) === '{"volta":3,"i":4}');
  t('curva da redução: reta do fim da volta = 1ª curva da volta SEGUINTE', JSON.stringify(cv(5)) === '{"volta":4,"i":2}', cv(5));
  t('caminho infeliz: sem volta, sem trecho, sem lista ou pista sem curva = nenhuma', curvaDaReducao({ volta: null, trechoI: 2 }, pista) === null
    && curvaDaReducao({ volta: 3, trechoI: null }, pista) === null && curvaDaReducao({ volta: 3, trechoI: 2 }, null) === null
    && curvaDaReducao({ volta: 3, trechoI: 1 }, [{ tipo: 'reta' }]) === null);
}

// ── 2. detector, leitura a leitura (caminho feliz e infeliz) ──
console.log('2. detector da redução');
const passar = (mod, seq, ctx) => {   // seq: [ms, marcha, rpm, extra?]
  const L = mod.criarLeitorCambio();
  for (const [ms, g, rpm, x] of seq) L.amostra({ marcha: g, rpm, ...(x || {}) }, 1e6 + ms, ctx === undefined ? { fresco: true, agora: { kmh: 120 } } : ctx);
  return L.estado(1e6 + seq[seq.length - 1][0] + 5000);
};
{
  const a = passar(REAL, [[0, 4, 6000], [200, 4, 6100], [400, 3, 6900], [600, 3, 6700], [800, 3, 6500]]);
  t('4ª→3ª: o pico é a maior leitura na marcha nova', a.reducoes.length === 1 && a.reducoes[0].de === 4 && a.reducoes[0].para === 3 && a.reducoes[0].pico === 6900 && a.reducoes[0].cor === 'verde', a.reducoes);
  const b = passar(REAL, [[0, 4, 6000], [200, 0, 7900], [400, 3, 6300], [600, 3, 6100]]);
  t('neutro no meio (punta-tacco no vazio) não entra no pico', b.reducoes.length === 1 && b.reducoes[0].de === 4 && b.reducoes[0].pico === 6300 && b.reducoes[0].cor === 'verde', b.reducoes);
  const b2 = passar(REAL, [[0, 4, 6000], [200, 3, 6000], [400, 3, 5800]]);
  t('redução que cai abaixo de 85% do limite = amarela (sobrou freio-motor)', b2.reducoes[0].pico === 6000 && b2.reducoes[0].cor === 'amarelo', b2.reducoes);
  const Mb = await mutante('const embreagem = g != null && g < 1;', 'const embreagem = false;');
  const bm = passar(Mb, [[0, 4, 6000], [400, 3, 6300], [500, 0, 7900], [600, 3, 6100]]);
  t('controle: sem a regra do neutro a embreagem de volta entra no pico (régua reprova)', bm.reducoes[0].pico !== 6300, bm.reducoes);
  // a rotação sobe SEM cair 3% antes (6200 → 6300 → 6800): só a borboleta pode fechar aqui — a regra «caiu e subiu» não dispara
  // (26/11 22h5x: o caso antigo 6200 → 6000 → 6800 também fechava por ela e o teste ficava verde mesmo sem a borboleta)
  const SEQ_BORBOLETA = [[0, 4, 6000], [200, 3, 6200, { tpsPct: 0 }], [400, 3, 6300, { tpsPct: 0 }], [600, 3, 6800, { tpsPct: 80 }]];
  const c = passar(REAL, SEQ_BORBOLETA);
  t('borboleta aberta de novo fecha o pico (a retomada não entra)', c.reducoes[0].pico === 6300, c.reducoes);
  const Mt = await mutante('const acelerou = tps != null && tps >= TPS_RETOMADA;', 'const acelerou = false;');
  t('controle: sem a regra da borboleta a retomada entra no pico (régua reprova)', passar(Mt, SEQ_BORBOLETA).reducoes[0].pico === 6800);
  const d = passar(REAL, [[0, 4, 6000], [200, 3, 6400], [400, 3, 6100], [600, 3, 6300]]);
  t('sem borboleta: caiu e subiu de novo = retomada, o pico fica no de antes', d.reducoes[0].pico === 6400, d.reducoes);
  const Md = await mutante('aberta.minDepois < aberta.pico * (1 - QUEDA_RETOMADA) && rpm > aberta.minDepois * 1.01', 'false');
  t('controle: sem a regra da retomada a subida entra no pico (régua reprova)', passar(Md, [[0, 4, 6000], [200, 3, 6400], [400, 3, 6100], [600, 3, 6500]]).reducoes[0].pico !== 6400);
  const e = passar(REAL, [[0, 4, 6000], [100, 3, 6500], [1000, 3, 7000]]);
  t('janela de ' + REAL.JANELA_PICO_MS + ' ms: leitura depois dela não entra', e.reducoes[0].pico === 6500, e.reducoes);
  const f = passar(REAL, [[0, 5, 6000], [200, 4, 6600], [400, 3, 6900], [600, 3, 6700]]);
  t('redução dupla (5ª→4ª→3ª) = duas reduções', f.reducoes.length === 2 && f.reducoes[0].pico === 6600 && f.reducoes[1].de === 4 && f.reducoes[1].pico === 6900, f.reducoes);
  // 100 leituras por segundo: a subida do tranco até o pico não fecha a janela (só a queda seguida de subida)
  const g100 = [[0, 3, 6000]];
  [6200, 6600, 7000, 7300, 7250, 7100, 6950, 6900].forEach((r, i) => g100.push([10 * (i + 1), 2, r]));
  const g = passar(REAL, g100);
  t('100 por segundo: o pico do tranco é achado inteiro (7.300)', g.reducoes[0].pico === 7300 && g.reducoes[0].leituras === 8, g.reducoes);
  const h = passar(REAL, [[0, 3, 5000], [200, 2, 6000]], { fresco: true, agora: { kmh: 15 } });
  t('abaixo de ' + REAL.KMH_MIN_REDUCAO + ' km/h (pit) a redução não conta', h.reducoes.length === 0, h.reducoes);
  const h2 = passar(REAL, [[0, 3, 5000], [200, 2, 6000]], null);
  t('sem velocidade nenhuma (sem GPS) a redução conta', h2.reducoes.length === 1);
  const i = passar(REAL, [[0, null, 6000], [200, null, 7000], [400, null, 6500]]);
  t('caminho infeliz: só rotação, sem marcha = nenhuma redução inventada', i.reducoes.length === 0 && i.nRpm === 3 && i.nMarcha === 0, i);
  const j = passar(REAL, [[0, 4, null], [200, 3, null]]);
  t('caminho infeliz: marcha sem rotação = redução sem pico e sem cor', j.reducoes.length === 1 && j.reducoes[0].pico === null && j.reducoes[0].cor === null, j.reducoes);
  const L = REAL.criarLeitorCambio();
  L.amostra({ marcha: 4, rpm: 6000 }, 1000, null); L.amostra({ marcha: 3, rpm: 6600 }, 1200, null);
  t('a transmissão parou com a janela aberta: o estado fecha pelo relógio', L.estado(1300).reducoes.length === 0 && L.estado(1200 + REAL.JANELA_PICO_MS + 1).reducoes.length === 1);
  const k = passar(REAL, [[0, 3, 6200], [200, 3, 6350], [400, 4, 4700]]);
  t('troca para cima: a rotação é a última lida na marcha de antes', k.subidas.length === 1 && k.subidas[0].rpm === 6350 && k.subidas[0].de === 3, k.subidas);
  // erro de 26/11 (a maior da janela pegava leitura velha com o giro caindo: 7.011 no lugar de 6.854, gravação de 31/10)
  const k2 = passar(REAL, [[0, 2, 7100], [200, 2, 7000], [400, 2, 6850], [600, 3, 4450]]);
  t('troca para cima com o giro caindo: a última leitura (6.850), não a maior da janela', k2.subidas[0].rpm === 6850, k2.subidas);
  const Mk = await mutante('if (h.g === marcha && h.rpm != null) { rpmTroca = h.rpm; break; }', 'if (h.g === marcha && h.rpm != null && (rpmTroca == null || h.rpm > rpmTroca)) rpmTroca = h.rpm;');
  t('controle: a regra antiga (a maior da janela) reprova', passar(Mk, [[0, 2, 7100], [200, 2, 7000], [400, 2, 6850], [600, 3, 4450]]).subidas[0].rpm !== 6850);
  const k3 = passar(REAL, [[0, 3, 6200], [900, 4, 4700]]);
  t('caminho infeliz: troca para cima sem leitura recente da marcha de antes = sem rotação', k3.subidas[0].rpm === null, k3.subidas);
  const L2 = REAL.criarLeitorCambio();
  t('caminho infeliz: amostra vazia, nula ou sem relógio não conta', !L2.amostra(null, 1) && !L2.amostra({}, 1) && !L2.amostra({ rpm: 5000 }, null) && L2.estado(2).n === 0);
}

// ── 3. gravação REAL de 31/10 + o motor do emissor de teste: a conta acha o roteiro inteiro, na volta e no trecho certos ──
console.log('3. gravação real de 31/10 com o motor do emissor de teste');
const P = pontosDaGravacao31();
const { amostras, reducoes: plano } = simularMotor(P);
function rodar(mod) {
  const cer = criarCerebroGpsTv({ guardarVoltas: true, guardarPontos: true }), L = mod.criarLeitorCambio(), LM = criarLeitorMotor();
  let ip = 0, snap = null, prox = -Infinity;
  for (const a of amostras) {
    while (ip < P.length && P[ip].tWall <= a.t) cer.feedGps(P[ip++]);
    if (a.t >= prox) { snap = cer.snapshot(a.t); prox = a.t + 250; }   // a TV web tira o snapshot no quadro, 4 por segundo
    L.amostra(a, a.t, snap); LM.amostra(a, a.t);
  }
  while (ip < P.length) cer.feedGps(P[ip++]);
  const fim = P[P.length - 1].tWall + 5000;
  return { E: L.estado(fim), S: cer.snapshot(fim), LM, fim, L };
}
const R = rodar(REAL);
{
  const { E, S } = R;
  t('o roteiro tem as três cores (a prova não é verde por cegueira)', ['verde', 'amarelo', 'vermelho'].every((c) => plano.some((r) => REAL.corDaReducao(r.pico) === c)), plano.length);
  const iguais = plano.filter((p, i) => { const d = E.reducoes[i]; return d && d.t === p.t && d.de === p.de && d.para === p.para && d.pico === p.pico; }).length;
  t('cada redução do roteiro achada, com marcha e pico exatos (' + plano.length + ')', E.reducoes.length === plano.length && iguais === plano.length, { achadas: E.reducoes.length, plano: plano.length, iguais });
  const cores = (lst, f) => ['verde', 'amarelo', 'vermelho'].map((c) => lst.filter((r) => f(r) === c).length).join('/');
  t('as cores batem com a regra sobre o roteiro', cores(E.reducoes, (r) => r.cor) === cores(plano, (r) => REAL.corDaReducao(r.pico)), cores(plano, (r) => REAL.corDaReducao(r.pico)));
  const Mn = await mutante('const embreagem = g != null && g < 1;', 'const embreagem = false;');
  const Rn = rodar(Mn);
  t('controle: sem a regra do neutro a gravação real reprova (o punta-tacco vira pico)', Rn.E.reducoes.filter((d, i) => plano[i] && d.pico === plano[i].pico).length < plano.length);
  // onde: a volta e o trecho da redução = os do cérebro do GPS no instante (inicioT/fimT de cada trecho da volta, outra casa)
  const ondeDeVerdade = (tt) => {
    for (const v of S.voltas) if (v.trechos && tt >= v.inicioT && tt < v.fimT) {
      const k = v.trechos.findIndex((x) => tt >= x.inicioT && tt < x.fimT);
      return { volta: v.n, i: k >= 0 ? k + 1 : null };
    }
    return null;
  };
  const conferidas = E.reducoes.map((d) => ({ d, o: ondeDeVerdade(d.t) })).filter((x) => x.o);
  const certas = conferidas.filter((x) => x.d.volta === x.o.volta && x.d.trechoI === x.o.i).length;
  // o snapshot da TV é de até 250 ms antes da amostra: perto de uma linha de trecho a redução pode cair no trecho de antes
  t('volta e trecho de cada redução = os carimbados pelo cérebro do GPS (≥ 90%)', conferidas.length >= 30 && certas / conferidas.length >= 0.9, { conferidas: conferidas.length, certas });
  t('a maioria das reduções cai dentro de uma CURVA (entrada 25 m antes da 1ª freada, pista única)', E.reducoes.filter((d) => d.tipo === 'curva').length >= 0.7 * E.reducoes.filter((d) => d.volta != null).length);
  // marcha na mínima de cada curva: pela régua, a amostra de menor km/h dentro do trecho (instantes do cérebro do GPS)
  let celulas = 0, batem = 0;
  for (const v of S.voltas) {
    if (!v.trechos) continue;
    S.trechos.lista.forEach((tr, k) => {
      if (tr.tipo !== 'curva' || !v.trechos[k]) return;
      const den = amostras.filter((a) => a.t >= v.trechos[k].inicioT && a.t < v.trechos[k].fimT && a.marcha >= 1);
      if (!den.length) return;
      const m = den.reduce((x, a) => (a.speedKmh < x.speedKmh ? a : x));
      const c = E.curvas.find((q) => q.volta === v.n && q.i === k + 1);
      celulas++; if (c && c.marcha === m.marcha) batem++;
    });
  }
  t('marcha na mínima de cada curva = a da régua (≥ 95% das células)', celulas >= 20 && batem / celulas >= 0.95, { celulas, batem });
  t('troca para cima medida em todas as voltas', E.subidas.length >= 20 && E.subidas.every((s) => s.rpm == null || (s.rpm > 5000 && s.rpm < 7000)), E.subidas.length);
  t('cadência medida = a do canal (5 por segundo)', E.cadenciaHz === 5, E.cadenciaHz);
}

// ── 4. o pacote da tela ──
console.log('4. pacoteCambio (o que as telas desenham)');
{
  const { E, S, LM, fim } = R;
  const C = pacoteCambio(S, E, LM.estado(), fim - 4000);
  t('nome, central e fonte', C.nome === 'Câmbio' && C.injecao === 'FuelTech FT470' && C.temFonte && C.temMarcha && /SIMULACAO/.test(C.fonte), C.fonte);
  // o conta-giros: o MESMO canal da Vision (valor, escala, ponteirinho, alerta) com as FAIXAS e o ESTADO do envelope (pedido 26/11 22h55)
  {
    const RV = pacoteMotor(S, LM.estado(), fim - 4000).canais.find((c) => c.chave === 'rpm');
    const semFaixa = (o) => JSON.stringify({ ...o, faixa: null, estado: null });
    t('conta-giros: o MESMO canal da Vision fora as faixas e o estado', semFaixa(C.rpm) === semFaixa(RV));
    const Lr = FAIXAS_MOTOR.rpm.limite.valor, fr = (v) => Math.round(1000 * (v - RV.min) / (RV.max - RV.min)) / 1000;
    t('conta-giros: faixas do envelope (amarelo até 85%, verde até o limite, vermelho acima)',
      JSON.stringify(C.rpm.faixa.atencao) === JSON.stringify([[0, fr(Math.round(0.85 * Lr))]]) && JSON.stringify(C.rpm.faixa.otima) === JSON.stringify([fr(Math.round(0.85 * Lr)), fr(Lr)])
      && JSON.stringify(C.rpm.faixa.risco) === JSON.stringify([[fr(Lr), 1]]) && C.rpm.faixa.limite.valor === Lr, C.rpm.faixa);
    const est = { verde: 'otima', amarelo: 'atencao', vermelho: 'risco' }[REAL.corDaReducao(C.rpm.valor)];
    t('conta-giros: estado do ponteiro = a cor do envelope para a rotação de agora', C.rpm.valor != null && C.rpm.estado === est, [C.rpm.valor, C.rpm.estado]);
    t('controle: as faixas da Vision (motor) NÃO são as do envelope (a régua vê a troca)', JSON.stringify(RV.faixa.otima) !== JSON.stringify(C.rpm.faixa.otima));
  }
  t('vivo até ' + SEM_AMOSTRA_MS / 1000 + ' s depois da última amostra, apagado depois',
    pacoteCambio(S, E, LM.estado(), E.ultimaT + SEM_AMOSTRA_MS).vivo === true && pacoteCambio(S, E, LM.estado(), E.ultimaT + SEM_AMOSTRA_MS + 1).vivo === false);
  t('contagem = as reduções da sessão por cor', C.contagem.total === E.reducoes.length && C.contagem.verde + C.contagem.amarelo + C.contagem.vermelho === E.reducoes.filter((r) => r.cor).length, C.contagem);
  t('tabela: as ' + REDUCOES_NA_TELA + ' mais novas, a mais nova primeiro', C.reducoes.length === REDUCOES_NA_TELA && C.reducoes[0].seq === E.reducoes[E.reducoes.length - 1].seq && C.reducoes[0].seq > C.reducoes[1].seq);
  t('cada linha: % na tela concorda com a cor e com a régua', C.reducoes.every((r) => r.cor === REAL.corDaReducao(r.pico) && r.pctTexto === REAL.pctNaTela(r.pico) + '%'));
  const piorPico = Math.max(...E.reducoes.filter((r) => r.cor === 'vermelho').map((r) => r.pico));
  t('pior redução da sessão = o vermelho de maior pico (há vermelho no roteiro)', C.pior && C.pior.pico === piorPico && C.pior.cor === 'vermelho', C.pior);
  const semVermelho = pacoteCambio(S, { ...E, reducoes: E.reducoes.filter((r) => r.cor !== 'vermelho') }, LM.estado(), fim - 4000).pior;
  const menorAmarelo = Math.min(...E.reducoes.filter((r) => r.cor === 'amarelo').map((r) => r.pico));
  t('sem vermelho, a pior é o amarelo mais longe do limite (pico menor)', semVermelho && semVermelho.cor === 'amarelo' && semVermelho.pico === menorAmarelo, semVermelho);
  t('última redução = a mais nova', C.ultima && C.ultima.seq === E.reducoes[E.reducoes.length - 1].seq);
  const r0 = C.reducoes.find((r) => r.volta != null && r.trecho), rAntes = pacoteCambio(S, { ...E, reducoes: E.reducoes.filter((r) => r.volta == null) }, null, fim).ultima;
  t('resumo pronto: marcha · trecho · volta · km/h', r0 && r0.resumo === r0.marchaTexto + ' · ' + r0.trecho + ' · V' + r0.volta + ' · ' + r0.kmhTexto + ' km/h', r0 && r0.resumo);
  t('antes da 1ª volta: diz isso, sem «—» solto', rAntes && rAntes.ondeTexto === 'antes da 1ª volta' && !/ — /.test(rAntes.resumo) && /antes da 1ª volta/.test(rAntes.resumo), rAntes && rAntes.resumo);
  // 26/11 22h3x (foto da TV web): a coluna ONDE da tabela escrevia «—» na web e «antes da 1ª volta» no app — as 2 telas iguais
  {
    const web = readFileSync(new URL('../_design-reference/mockup-command-box-vista-piloto.html', import.meta.url), 'utf8');
    const app = readFileSync(new URL('../ios/p1fast-tv/Sources/TelaCambio.swift', import.meta.url), 'utf8');
    const ondeWeb = (m) => /<td class="tvc-onde">' \+ esc\(r\.trecho \|\| \(r\.volta == null \? 'antes da 1ª volta' : '—'\)\) \+ '<\/td>/.test(m);
    const ondeApp = (s) => /cel\(r\.trecho \?\? \(r\.volta == nil \? "antes da 1ª volta" : "—"\), nil, nome: true\)/.test(s);
    t('tabela, coluna ONDE: sem volta = «antes da 1ª volta» nas 2 telas (TV web e app)', ondeWeb(web) && ondeApp(app));
    t('controle: a célula de antes na web («—» solto) reprova',
      !ondeWeb(web.replace("esc(r.trecho || (r.volta == null ? 'antes da 1ª volta' : '—'))", "esc(r.trecho || '—')")));
  }
  const env = C.envelope, L = FAIXAS_MOTOR.rpm.limite.valor;
  t('envelope: a barra amarelo · verde · vermelho em frações da escala (50%–125% do limite)', env.limite === L && env.escala[0] === 0.5 * L && env.escala[1] === 1.25 * L
    && env.faixas.map((f) => f.cor).join(',') === 'amarelo,verde,vermelho'
    && Math.abs(env.faixas[0].ate - (0.85 * L - 0.5 * L) / (0.75 * L)) < 0.002 && Math.abs(env.faixas[1].ate - (L - 0.5 * L) / (0.75 * L)) < 0.002
    && Math.abs(env.fracLimite - 0.5 / 0.75) < 0.002 && env.fracVerde === env.faixas[0].ate, env);
  t('textos do envelope saem dos números (pt-BR), achados pela COR', env.faixas.map((f) => f.texto).join('|') === 'abaixo de 6.120|6.120 a 7.200|acima de 7.200'
    && env.porCor.verde === '6.120 a 7.200' && env.porCor.amarelo === 'abaixo de 6.120' && env.porCor.vermelho === 'acima de 7.200' && env.limiteTexto === '7.200'
    && env.verdeDesdeTexto === '6.120', env.porCor);
  const VV = C.voltaAVolta;
  t('volta a volta: as últimas ' + VV.voltas.length + ' voltas com leitura, as 7 curvas da pista', VV.voltas.length === 4 && VV.curvas.length === S.trechos.lista.filter((x) => x.tipo === 'curva').length
    && VV.curvas.every((c) => c.marchas.length === VV.voltas.length), { voltas: VV.voltas.map((v) => v.n), curvas: VV.curvas.length });
  t('volta a volta: cada célula = a marcha na mínima lida', VV.curvas.every((c) => c.marchas.every((m, k) => { const x = E.curvas.find((q) => q.volta === VV.voltas[k].n && q.i === c.i); return x ? m && m.marcha === x.marcha : !m || m.marcha === null; })));
  t('volta a volta: reduções da volta e a pior dela', VV.voltas.every((v) => v.total === E.reducoes.filter((r) => r.volta === v.n).length
    && (v.pior ? v.pior.cor === REAL.piorReducao(E.reducoes.filter((r) => r.volta === v.n)).cor : !E.reducoes.some((r) => r.volta === v.n && r.cor))));
  // curva a curva NA COR da redução: régua independente — a curva que serviu cada redução sai dos INSTANTES dos trechos que o cérebro do
  // GPS carimba (inicioT/fimT de cada volta) e da ordem da pista, não de curvaDaReducao nem do trechoI da própria conta
  {
    const lista = S.trechos.lista;
    const curvaPelaRegua = (tt) => {
      for (let q = 0; q < S.voltas.length; q++) {
        const v = S.voltas[q];
        if (!v.trechos || !(tt >= v.inicioT && tt < v.fimT)) continue;
        const k = v.trechos.findIndex((x) => tt >= x.inicioT && tt < x.fimT);
        if (k < 0) return null;
        for (let d = 0; d < lista.length; d++) {
          const j = (k + d) % lista.length;
          if (lista[j].tipo === 'curva') return { volta: k + d >= lista.length ? v.n + 1 : v.n, i: j + 1 };
        }
      }
      return null;
    };
    let celulas = 0, certas = 0, coloridas = 0;
    VV.curvas.forEach((c) => c.marchas.forEach((m, k) => {
      const n = VV.voltas[k].n;
      const rs = E.reducoes.filter((r) => { const cv = curvaPelaRegua(r.t); return cv && cv.volta === n && cv.i === c.i; });
      const esperada = rs.length ? REAL.piorReducao(rs).cor : null;
      celulas++; if ((m && m.cor || null) === esperada) certas++; if (esperada) coloridas++;
    }));
    // o snapshot da TV é de até 250 ms antes da amostra: perto de uma linha de trecho a redução pode cair no trecho de antes
    console.log('    [régua curva a curva]', JSON.stringify({ celulas, certas, coloridas, porCor: ['verde','amarelo','vermelho'].map((cor) => VV.curvas.reduce((s, c) => s + c.marchas.filter((m) => m && m.cor === cor).length, 0)) }));
    t('curva a curva: cada célula na cor da pior redução feita para a curva (≥ 90%, régua pelos instantes do GPS)', coloridas >= 8 && certas / celulas >= 0.9, { celulas, certas, coloridas });
    t('curva a curva: as três cores aparecem nas células (a régua não é verde por cegueira)', ['verde', 'amarelo', 'vermelho'].every((cor) => VV.curvas.some((c) => c.marchas.some((m) => m && m.cor === cor))),
      VV.curvas.map((c) => c.marchas.map((m) => m && m.cor)));
    const semCurva = pacoteCambio(S, { ...E, reducoes: [] }, LM.estado(), fim - 4000).voltaAVolta;
    t('controle: sem reduções nenhuma célula tem cor (a cor vem da redução, não da marcha)', semCurva.curvas.every((c) => c.marchas.every((m) => !m || m.cor === null)));
  }
  t('cadência dita na tela (o pico pode ter sido maior)', /5 leituras por segundo — o pico real pode ter sido maior/.test(C.cadenciaTexto || ''), C.cadenciaTexto);
  // sem fonte: o aviso, nenhum número
  const V0 = pacoteCambio(S, null, null, fim);
  t('sem amostra nenhuma: aviso honesto, nenhum número', !V0.temFonte && /item 10/.test(V0.semFonteTexto) && V0.contagem.total === 0 && !V0.reducoes.length && V0.ultima === null
    && V0.marcha.valor === null && V0.rpm.valor === null && V0.voltaAVolta.voltas.length === 0);
  const Ls = REAL.criarLeitorCambio(); Ls.amostra({ rpm: 6000, source: 'x' }, 1000, null);
  const Vs = pacoteCambio(null, Ls.estado(1100), null, 1100);
  t('rotação sem marcha: o aviso diz que a redução não é medida', Vs.temFonte && !Vs.temMarcha && /sem a marcha a redução não é medida/.test(Vs.semMarchaTexto || ''), Vs.semMarchaTexto);
  t('sem o snapshot (sem trechos da pista) a grade não quebra', Array.isArray(pacoteCambio(null, E, null, fim).voltaAVolta.curvas));
}

// ── 5. o botão da aba e a coluna do piloto (registro único das visões) ──
console.log('5. registro das visões');
{
  const cb = VISOES.find((v) => v.id === 'cambio');
  t('«Câmbio» é a 7ª visão, tecla 7, por último', cb && cb.nome === 'Câmbio' && cb.tecla === '7' && VISOES[VISOES.length - 1] === cb);
  t('a coluna do piloto: Vision e Câmbio, só elas (marca comPiloto na fonte)', VISOES.filter((v) => visaoComPiloto(v.id)).map((v) => v.id).join(',') === 'motor,cambio');
  t('visão desconhecida não tem a coluna', visaoComPiloto('xyz') === false && visaoComPiloto(null) === false);
}

rmSync(TMP, { recursive: true, force: true });
console.log(`\nRESULTADO: ${ok} ok, ${fail} falha${fail === 1 ? '' : 's'}`);
process.exit(fail ? 1 : 0);
