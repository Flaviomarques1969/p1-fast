// node-smoke-tv-faixa-volta.mjs — CATRACA do pedido de 28/10/2026 para a TV do box (Flávio: "a TV ainda está bem
// fraca"): (1) km da sessão no cérebro (o odômetro do velocímetro saiu da tela), (2) a faixa da volta inteira —
// VELOCIDADE do GPS por posição com as FREADAS, volta atual × melhor válida, Δ por posição (refeita 28/10: o G pela
// velocidade saía serrilhado, "frenagem em V") — e (3) o plano do stint aprovado no celular
// × o que o carro fez. Casas: web/command-box/cerebro/cerebro-gps-tv.js e cerebro-tv-blocos-gps.js; porta de
// leitura do plano: web/cockpit/treino-stint.js (lerUltimoPlanoStint). Gravação REAL de 21/06; offline.
import { readFileSync } from 'node:fs';
import { criarCerebroGpsTv } from '../web/command-box/cerebro/cerebro-gps-tv.js';
import { pathToFileURL } from 'node:url';
// Mutação: FAIXA_BLOCOS=<cópia do cerebro-tv-blocos-gps.js> roda a prova contra outra versão (a faixa antiga, de G, reprova)
const { criarCerebroTvBlocosGps, planoDoStint, colunaDasVoltas, FAIXA_BINS, zonasDeFreada } = await import(process.env.FAIXA_BLOCOS
  ? pathToFileURL(process.env.FAIXA_BLOCOS).href : '../web/command-box/cerebro/cerebro-tv-blocos-gps.js');
import { lerUltimoPlanoStint, buscarPlanoStintDaNuvem } from '../web/cockpit/treino-stint.js';

let ok = 0, fail = 0;
const t = (nome, cond, extra) => { if (cond) { ok++; console.log('  ok ', nome); } else { fail++; console.log('  FAIL', nome, extra !== undefined ? JSON.stringify(extra) : ''); } };

const fx = JSON.parse(readFileSync(new URL('../web/command-box/fixtures/replay-hoje-2026-06-21.json', import.meta.url), 'utf8'));
// a gravação de 21/06 tem o km/h 3,6× maior (leitor antigo do RaceBox) — mesma correção da TV
const pts = fx.amostras.filter(a => a.tipo === 'gps').map(a => ({ ...a, lng: a.lon, kmh: a.kmh / 3.6, source: 'racebox' }));

// ── 1) km da sessão: conta independente (haversine) com as mesmas regras ──
{
  const c = criarCerebroGpsTv({ guardarVoltas: true });
  let km = 0, ult = null;
  const R = 6371000, r = Math.PI / 180;
  for (const p of pts) {
    const entrou = c.feedGps(p);
    if (!entrou) continue;
    if (ult && p.tWall - ult.tWall < 2000 && (p.kmh || 0) >= 3 && !(p.hacc > 10)) {
      const dLa = (p.lat - ult.lat) * r, dLo = (p.lng - ult.lng) * r;
      const h = Math.sin(dLa / 2) ** 2 + Math.cos(ult.lat * r) * Math.cos(p.lat * r) * Math.sin(dLo / 2) ** 2;
      const d = 2 * R * Math.asin(Math.min(1, Math.sqrt(h)));
      if (d < 60) km += d / 1000;
    }
    ult = p;
  }
  const s = c.snapshot();
  t('km da sessão = soma independente dos trechos andados (±0,5%)', Math.abs(s.kmSessao - km) <= km * 0.005, [s.kmSessao, km]);
  t('km da sessão ≈ voltas × pista (2 voltas fechadas de 5,384 km e a 3ª em curso: entre 10,8 e 18 km)', s.kmSessao > 10.8 && s.kmSessao < 18, s.kmSessao);
  // controles: parado não soma; buraco de 5 s não soma
  const c2 = criarCerebroGpsTv();
  const base = { source: 'racebox', fix: 3, hacc: 0.3, lat: -15.773, lng: -47.900 };
  c2.feedGps({ ...base, tWall: 1000, kmh: 0 });
  c2.feedGps({ ...base, tWall: 1040, kmh: 0, lat: -15.7731 });
  c2.feedGps({ ...base, tWall: 6040, kmh: 80, lat: -15.7740 });
  t('controle: parado e buraco de 5 s não somam km', c2.snapshot().kmSessao === 0, c2.snapshot().kmSessao);
  c2.feedGps({ ...base, tWall: 6080, kmh: 80, lat: -15.77409 });
  t('controle: andando 10 m em 40 ms soma ~0,010 km', Math.abs(c2.snapshot().kmSessao - 0.010) <= 0.001, c2.snapshot().kmSessao);
}

// ── 2) faixa da volta inteira (21/06). A volta 1 é de aquecimento e NÃO é referência
// (Flávio 28/10, item 6 de p1fast-mapa-tv-2045): na volta 2 a faixa só desenha a volta em curso; a comparação começa na
// volta 3 contra a volta 2 (a primeira válida) ──
{
  const c = criarCerebroGpsTv({ guardarVoltas: true });
  const casa = criarCerebroTvBlocosGps();
  let ultimaDaVolta3 = null, meioVolta2 = null, saida = null;
  for (const p of pts) {
    c.feedGps(p);
    const s = c.snapshot();
    if (!s.voltaAtual && !saida && s.agora) saida = casa.pacote(s);
    if (s.voltaAtual && s.voltaAtual.n === 2 && !meioVolta2 && s.voltaAtual.decorridoS > 70) meioVolta2 = { s, b: casa.pacote(s) };
    if (s.voltaAtual && s.voltaAtual.n === 3) ultimaDaVolta3 = s;
  }
  const sF = c.snapshot();
  const fx3 = casa.pacote(ultimaDaVolta3).faixa;
  const m = meioVolta2.b.faixa;
  t('saída do box (ainda sem volta) → sem faixa', saida && saida.faixa === null, saida && saida.faixa);
  t('controle: a volta 1 de 21/06 é aquecimento', sF.voltas[0].descarte === 'aquecimento' && !sF.voltas[1].descarte, sF.voltas.map(v => v.descarte));
  t('volta 2: a faixa desenha a volta em curso, mas SEM referência (a volta 1 é aquecimento) e sem Δ',
    m && m.atual && m.atual.n === 2 && m.melhor === null && m.delta === null && m.deltaAgoraS === null, m && [m.melhor, m.deltaAgoraS]);
  t('faixa: fonte = GPS (velocidade do RaceBox)', fx3 && fx3.fonte === 'gps', fx3 && fx3.fonte);
  t('faixa: melhor = a primeira volta válida (2), atual = 3', fx3.melhor && fx3.melhor.n === 2 && fx3.atual.n === 3, fx3.melhor && [fx3.melhor.n, fx3.atual.n]);
  t('faixa: ' + FAIXA_BINS + ' casas de km/h e a melhor cobre ≥ 95% da volta', fx3.melhor.kmh && fx3.melhor.kmh.length === FAIXA_BINS
    && fx3.melhor.kmh.filter(x => x != null).length >= FAIXA_BINS * 0.95, fx3.melhor.kmh && fx3.melhor.kmh.filter(x => x != null).length);
  // Δ no ponto do carro, conta independente: tempo da volta 3 até aqui − tempo da volta 2 no mesmo ponto da volta
  const pa = ultimaDaVolta3.perfilAtual, pAgora = pa[pa.length - 1].p, pr = sF.voltas[1].perfil;
  const k = pr.findIndex(q => q.p >= pAgora), q0 = pr[k - 1], q1 = pr[k];
  const tRef = (q0.t + (q1.t - q0.t) * (pAgora - q0.p) / (q1.p - q0.p)) / (pr[pr.length - 1].t > 1000 ? 1000 : 1);
  const tAt = pa[pa.length - 1].t / (pr[pr.length - 1].t > 1000 ? 1000 : 1);
  t('Δ no carro (volta 3, ' + Math.round(pAgora * 100) + '% da volta) ≈ tempo da volta 3 − tempo da volta 2 no mesmo ponto (±0,3 s)',
    Math.abs(fx3.deltaAgoraS - (tAt - tRef)) <= 0.3, [fx3.deltaAgoraS, tAt - tRef]);
  t('meio da volta: atual só até o carro (casas depois do cursor vazias)', m.atual.ate < FAIXA_BINS - 20 && !!m.atual.kmh && m.atual.kmh.slice(m.atual.ate + 1).every(x => x == null), m.atual.ate);
  t('meio da volta: cursor na casa do carro', Math.floor(m.cursor * FAIXA_BINS) === m.atual.ate, [m.cursor, m.atual.ate]);
  // km/h de cada casa, conta independente: média do km/h dos pontos da volta 2 que caem na casa (longe da chegada)
  const perf = sF.voltas[1].perfil;
  let casasOk = 0, casasTot = 0;
  for (let k = 10; k < FAIXA_BINS - 10; k += 17) {
    const naCasa = perf.filter(q => q.p != null && Math.floor(q.p * FAIXA_BINS) === k && q.d > 300 && q.kmh != null);
    if (!naCasa.length) continue;
    casasTot++;
    if (Math.abs(fx3.melhor.kmh[k] - naCasa.reduce((a, q) => a + q.kmh, 0) / naCasa.length) <= 0.06) casasOk++;
  }
  t('km/h de cada casa = média dos pontos da volta naquela casa (conta independente, ' + casasTot + ' casas)', casasTot >= 10 && casasOk === casasTot, [casasOk, casasTot]);
  // freadas da melhor válida (volta 2): uma por curva, e a velocidade cai de verdade em cada uma
  const fr = fx3.melhor.freadas || [], curvas = fx3.curvas;
  t('freadas da melhor válida: uma por curva (' + curvas.length + '), sem freada a mais', fr.length === curvas.length, fr.map(z => [z.de, z.ate]));
  // PISTA ÚNICA (Flávio 07/11/2026: "vamos fixar o ponto de entrada. mas ele precisa ser antes do ponto de frenagem"):
  // a entrada fica 25 m antes da freada mais cedo, então a freada de cada curva COMEÇA depois da entrada e perto dela.
  // Medido em 21/06 (volta 2): começa 4 a 34 m depois. A régua antiga ("freada TERMINA perto da entrada") era do
  // cadastro de 27/05, em que a freada começava 34 a 100 m ANTES da entrada.
  const freadaDaCurva = (frs, cv) => frs.some(z => z.de >= cv.de && z.de <= cv.de + 0.02);
  t('cada curva tem a sua freada COMEÇANDO depois da entrada e perto dela (até 2% da volta) — entrada antes da frenagem',
    curvas.every(cv => freadaDaCurva(fr, cv)), curvas.map(cv => [cv.nome, cv.de, (fr.find(z => z.ate >= cv.de) || {}).de]));
  {
    // CONTROLE: o cadastro anterior (27/05, guardado em _design-reference/versions/) tem de REPROVAR esta régua
    const antiga = JSON.parse(readFileSync(new URL('../_design-reference/versions/BARRAS-BRASILIA-ANTES-DE-2026-11-07.json', import.meta.url), 'utf8'));
    const { TIPO_POR_CURVA } = await import('../web/command-box/tipos-curva-brasilia.js');
    const cA = criarCerebroGpsTv({ guardarVoltas: true, trechos: antiga.trechos, tipoPorCurva: TIPO_POR_CURVA });
    let u3A = null;
    for (const p of pts) { cA.feedGps(p); const sA = cA.snapshot(); if (sA.voltaAtual && sA.voltaAtual.n === 3) u3A = sA; }
    const fA = criarCerebroTvBlocosGps().pacote(u3A).faixa;
    const ruins = fA.curvas.filter(cv => !freadaDaCurva(fA.melhor.freadas || [], cv)).map(cv => cv.nome);
    t('controle: com o cadastro de 27/05 a régua reprova (freada começando antes da entrada)', ruins.length >= 5, ruins);
  }
  const quedaReal = (z) => { const pz = perf.filter(q => q.p >= z.de && q.p <= z.ate && !(q.d < 300 && q.p > 0.5) && q.kmh != null); return pz.length > 1 ? [pz[0].kmh - pz[pz.length - 1].kmh, Math.max(...pz.map(q => q.kmh)) - pz[0].kmh] : null; };
  t('em cada freada a velocidade do GPS cai ≥ 8 km/h do começo ao fim e não sobe no meio (≤ 2 km/h)',
    fr.length > 0 && fr.every(z => { const r = quedaReal(z); return r && r[0] >= 8 && r[1] <= 2; }), fr.map(quedaReal));
  // o tirar o pé da reta oposta (21/06, ~2,5 km: 151 → 141 km/h a 0,09 G) não é freada
  t('controle: tirar o pé (151 → 141 km/h, 47–50% da volta) NÃO vira freada', !fr.some(z => z.de > 0.465 && z.de < 0.5), fr.map(z => z.de));
  t('freadas da volta em curso só até o carro', !!m.atual.freadas && m.atual.freadas.every(z => Math.floor(z.ate * FAIXA_BINS) <= m.atual.ate), [m.atual.freadas, m.atual.ate]);
  t('curvas do cadastro vão junto (marcas da faixa)', fx3.curvas.length > 5 && fx3.curvas.every(cv => cv.de >= 0 && cv.de < 1), fx3.curvas.length);
}

// ── 2b) freadas: casos montados à mão (velocidade a 25 Hz em linha reta de 1 km); sinal de "V" não abre freada ──
{
  const perfil = (kmhDe) => { const out = []; let d = 400; for (let i = 0; i < 1000; i++) { const kmh = kmhDe(i * 0.04); d += kmh / 3.6 * 0.04; out.push({ t: i * 0.04, d, p: d / 5384, kmh }); } return out; };
  const reto = perfil(() => 120), ruido = perfil(t => 120 + 3 * Math.sin(t * 2.1)), lift = perfil(t => (t < 10 ? 120 : t < 13 ? 120 - 2 * (t - 10) : 114));
  const freada = perfil(t => (t < 10 ? 140 : t < 13 ? 140 - 20 * (t - 10) : 80));
  t('reto a 120 km/h: nenhuma freada', zonasDeFreada(reto, true).length === 0);
  t('ondulação de ±3 km/h a cada 3 s (o que fazia o "V"): nenhuma freada', zonasDeFreada(ruido, true).length === 0, zonasDeFreada(ruido, true));
  t('tirar o pé 120 → 114 km/h: nenhuma freada', zonasDeFreada(lift, true).length === 0, zonasDeFreada(lift, true));
  const z = zonasDeFreada(freada, true);
  t('freada 140 → 80 km/h em 3 s: UMA freada de ~60 km/h que começa e acaba onde a velocidade cai', z.length === 1 && Math.abs(z[0].quedaKmh - 60) <= 1
    && Math.abs(z[0].kmhDe - 140) <= 6 && Math.abs(z[0].kmhAte - 80) <= 6 && z[0].aberta === false, z);
  const aberta = zonasDeFreada(perfil(t => (t < 30 ? 140 : 140 - 20 * (t - 30))).slice(0, 875), false);
  t('volta em curso no meio da freada → a freada sai aberta', aberta.length === 1 && aberta[0].aberta === true, aberta);
}

// ── 3) plano do stint × o que o carro fez ──
{
  const plano = { proposito: 'livre', voltas: 10, paradas: [{ volta: 4, motivo: 'box' }], tipoPneu: 'radial 195 50 r 15' };
  const p2 = planoDoStint({ plano, dia: '2026-10-28', deHoje: true }, { feitas: 2 });
  t('plano de hoje: 10 voltas, feitas 2, faltam 8, box na 4 (daqui a 2)', p2.tem && p2.feitas === 2 && p2.faltam === 8 && p2.proximaParada.volta === 4 && p2.proximaParada.emVoltas === 2, p2);
  const p5 = planoDoStint({ plano, dia: '2026-10-28', deHoje: true }, { feitas: 5 });
  t('depois da parada planejada → sem próxima parada', p5.proximaParada === null && p5.faltam === 5, p5);
  const velho = planoDoStint({ plano, dia: '2026-07-10', deHoje: false }, { feitas: 2 });
  t('controle: plano de outro dia NÃO se compara com o stint de hoje (sem feitas/faltam)', velho.tem && !velho.deHoje && velho.dia === '2026-07-10' && !('faltam' in velho), velho);
  t('nenhum plano gravado → tem: false', planoDoStint({ plano: null }, { feitas: 0 }).tem === false);
  t('ainda não leu → null (a TV não afirma "sem plano")', planoDoStint(undefined, { feitas: 0 }) === null);
  // coluna VOLTAS (Flávio 08/11): com stint programado hoje, já nasce numerada e vai preenchendo; sem plano, o modelo de sempre
  const stV = (ns) => ({ voltas: ns.map(n => ({ n, tempoS: 100 + n, deltaS: n, melhor: false, descarte: null })) });
  const hoje = (v) => ({ tem: true, deHoje: true, voltas: v });
  const c0 = colunaDasVoltas(stV([]), hoje(8));
  t('programado 8 e nenhuma feita → 8 linhas numeradas, vazias', c0.programado && c0.linhas.length === 8 && c0.linhas[0].n === 1 && c0.linhas[7].n === 8 && c0.linhas.every(l => !l.feita));
  const c3 = colunaDasVoltas(stV([1, 2, 3]), hoje(8));
  t('programado 8 e 3 feitas → preenche as 3, as outras seguem numeradas', c3.linhas.length === 8 && c3.linhas.filter(l => l.feita).length === 3 && c3.linhas[2].tempoS === 103 && c3.linhas[3].n === 4 && c3.linhas[3].feita === false && c3.linhas[3].tempoS === undefined);
  const cMais = colunaDasVoltas(stV([1, 2, 3, 4, 5, 6, 7, 8, 9]), hoje(8));
  t('volta além do programado continua entrando', cMais.total === 9 && cMais.linhas.at(-1).n === 9 && cMais.linhas.at(-1).feita);
  const c20 = colunaDasVoltas(stV([1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15]), hoje(20));
  t('stint de 20 não cabe: mostra 12, com a volta em curso e 3 à frente', c20.linhas.length === 12 && c20.linhas[0].n === 8 && c20.linhas.at(-1).n === 19 && c20.linhas.find(l => l.n === 16).feita === false);
  const c20i = colunaDasVoltas(stV([1]), hoje(20));
  t('stint de 20 no começo: as 12 primeiras', c20i.linhas.length === 12 && c20i.linhas[0].n === 1 && c20i.linhas.at(-1).n === 12);
  const ns14 = Array.from({ length: 14 }, (_, i) => i + 1);
  // controles: o que NÃO pode virar coluna programada
  const cOntem = colunaDasVoltas(stV([1, 2]), { tem: true, deHoje: false, voltas: 8 });
  t('plano de outro dia → modelo de sempre', cOntem.programado === false && cOntem.linhas.length === 2);
  t('sem plano gravado → modelo de sempre', colunaDasVoltas(stV([1]), { tem: false }).programado === false);
  t('plano ainda não lido → modelo de sempre', colunaDasVoltas(stV([1]), null).programado === false);
  t('plano sem número de voltas → modelo de sempre', colunaDasVoltas(stV([1]), { tem: true, deHoje: true, voltas: null }).programado === false);
  const cSem = colunaDasVoltas(stV(ns14), { tem: false });
  t('modelo de sempre: últimas 12 feitas', cSem.linhas.length === 12 && cSem.linhas[0].n === 3 && cSem.linhas.every(l => l.feita));
}

// ── 3b) porta de leitura (fetch falso) ──
{
  const resp = (status, rows) => async () => ({ ok: status === 200, json: async () => rows });
  const hojeIso = '2026-10-28T15:00:00Z';
  const env = (created_at) => [{ created_at, plano_stint: { proposito: 'livre', voltas: 10, paradas: [] } }];
  const a = await lerUltimoPlanoStint({ carroId: 'x', fetchFn: resp(200, env('2026-10-28T12:00:00Z')), agoraIso: hojeIso });
  t('porta: plano aprovado hoje → deHoje', a && a.deHoje === true && a.dia === '2026-10-28', a);
  const b = await lerUltimoPlanoStint({ carroId: 'x', fetchFn: resp(200, env('2026-07-10T23:37:36Z')), agoraIso: hojeIso });
  t('porta: plano de 10/07 → último plano com o dia, não é de hoje', b && b.deHoje === false && b.dia === '2026-07-10', b);
  t('porta: sem envelope → { plano: null }', (await lerUltimoPlanoStint({ carroId: 'x', fetchFn: resp(200, []), agoraIso: hojeIso })).plano === null);
  t('controle: erro HTTP → null (não lido, não "sem plano")', (await lerUltimoPlanoStint({ carroId: 'x', fetchFn: resp(500, null), agoraIso: hojeIso })) === null);
  t('painel da pista segue igual: plano de 10/07 não arma treino hoje', (await buscarPlanoStintDaNuvem({ carroId: 'x', fetchFn: resp(200, env('2026-07-10T23:37:36Z')), agoraIso: hojeIso })) === null);
}

// ── 4) painel de voltas ──
{
  const c = criarCerebroGpsTv({ guardarVoltas: true });
  for (const p of pts) c.feedGps(p);
  const s = c.snapshot(), st = criarCerebroTvBlocosGps().pacote(s).stint;
  t('voltas: só a última marcada como última', st.voltas.filter(v => v.ultima).length === 1 && st.voltas[st.voltas.length - 1].ultima, st.voltas);
  t('voltas: ideal = soma dos melhores setores do cérebro', st.idealS === s.voltaIdealS, [st.idealS, s.voltaIdealS]);
}

// ── 5) erro 7 (07/11): a faixa diz o tamanho da casa em metros (a freada nela é aproximada a esse tanto) ──
// Régua independente: distância da melhor volta pela haversine dos pontos do perfil, não pela conta do cérebro.
{
  const c = criarCerebroGpsTv({ guardarVoltas: true });
  for (const p of pts) c.feedGps(p);
  const s = c.snapshot(), f = criarCerebroTvBlocosGps().pacote(s).faixa;
  const vm = s.voltas.find(v => f && f.melhor && v.n === f.melhor.n);
  const R = 6371000, r = Math.PI / 180;
  let m = 0;
  const pp = (pts.filter(p => vm && p.tWall >= vm.inicioT && p.tWall <= vm.fimT));
  for (let i = 1; i < pp.length; i++) { const a = pp[i - 1], b = pp[i];
    const h = Math.sin((b.lat - a.lat) * r / 2) ** 2 + Math.cos(a.lat * r) * Math.cos(b.lat * r) * Math.sin((b.lng - a.lng) * r / 2) ** 2;
    m += 2 * R * Math.asin(Math.min(1, Math.sqrt(h))); }
  const esperado = vm && vm.distM ? Math.round(vm.distM / FAIXA_BINS) : null;
  t('erro 7: faixa.casaM = metros da melhor volta ÷ casas (21/06: ~27 m)', f && f.casaM === esperado && f.casaM >= 25 && f.casaM <= 29,
    [f && f.casaM, esperado, vm && vm.distM]);
  t('erro 7: a distância da volta que dá a casa bate com a régua independente (±2%)',
    vm && pp.length >= 100 && Math.abs(m - vm.distM) <= vm.distM * 0.02, [Math.round(m), vm && vm.distM, pp.length]);
  // CONTROLE: sem volta válida não há casa em metros (null, não um número inventado)
  const c0 = criarCerebroGpsTv({ guardarVoltas: true });
  for (const p of pts.slice(0, 400)) c0.feedGps(p);
  const f0 = criarCerebroTvBlocosGps().pacote(c0.snapshot()).faixa;
  t('erro 7 CONTROLE: sem melhor volta → casaM null', !f0 || f0.casaM === null, f0 && f0.casaM);
  // as duas telas mostram a casa na legenda e só pintam o número do cérebro
  const tela = readFileSync(new URL('../_design-reference/mockup-command-box-vista-piloto.html', import.meta.url), 'utf8');
  const sw = readFileSync(new URL('../ios/p1fast-tv/Sources/TelaGeral.swift', import.meta.url), 'utf8');
  t('erro 7: TV do navegador e app escrevem «melhor e freadas (casa N m)» com o f.casaM do cérebro',
    /melhor e freadas' \+ \(f\.casaM \? ' \(casa ' \+ f\.casaM \+ ' m\)' : ''\)/.test(tela)
    && /"melhor e freadas" \+ \(f\.casaM\.map \{ " \(casa \\\(Int\(\$0\.rounded\(\)\)\) m\)" \} \?\? ""\)/.test(sw));
}

console.log(`\ntv-faixa-volta: ${ok} ok / ${fail} fail`);
process.exit(fail ? 1 : 0);
