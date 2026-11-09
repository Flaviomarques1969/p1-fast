// node-smoke-tv-tempo-nuvem-posicao.mjs — CATRACA do pedido de 06/11/2026 para a TV Box (Flávio, olhando a TV do
// navegador): (1) a faixa «volta inteira · velocidade» com as 3 últimas voltas em linha sólida, "vai sumindo com uma e
// trazendo outra"; (2) o quadro «glass cockpit» do tempo acelerando e do tempo freando; (3) a nuvem ACUMULADA de força G
// sobre o vídeo; (4) a linha de posição ABAIXO do quadro da pista, "zoom da pista" — conceito CORRIGIDO por ele em 07/11
// 01h06: a posição do carro na LARGURA DO ASFALTO DESENHADO NO MAPA, no corte perpendicular onde ele está (bolinha vermelha
// freando / azul acelerando; fantasma = a MELHOR PASSAGEM do trecho no mesmo corte; anel verde = fechou o trecho melhor que
// o melhor). Casa: web/command-box/cerebro/cerebro-tv-blocos-gps.js (faixa.anteriores, tempoG,
// nuvemG, posicao). Gravação REAL de 31/10 11h19 (G do RaceBox com o zero do box); offline.
// A régua de cada conta sai DIRETO das linhas da gravação (lat/lng/G/tempo de cada fix), não do perfil do cérebro:
//   tempo por fase = soma dos intervalos entre os fixes da janela da volta; nuvem = contagem dos fixes com zero do box;
//   posição = conta própria contra a linha central lida do <path id="track"> do mockup (não da polilinha do cérebro) e o
//   lado conferido em METROS no chão (lat/lng, ponto empurrado para a esquerda/direita de quem anda).
import { readFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import { pathToFileURL } from 'node:url';
// Mutação: BLOCOS=<cópia do cerebro-tv-blocos-gps.js> e/ou CEREBRO=<cópia do cerebro-gps-tv.js> rodam a prova contra outra versão
// (a cópia precisa morar na mesma pasta do original, por causa dos imports relativos — ex.: <pasta>/_mut-*.js)
const { criarCerebroGpsTv, G_FREIO, G_ACEL } = await import(process.env.CEREBRO ? pathToFileURL(process.env.CEREBRO).href : '../web/command-box/cerebro/cerebro-gps-tv.js');
const B = await import(process.env.BLOCOS ? pathToFileURL(process.env.BLOCOS).href : '../web/command-box/cerebro/cerebro-tv-blocos-gps.js');
const { criarCerebroTvBlocosGps, FAIXA_BINS, ANTERIORES_N, TEMPO_ACEL_G, TEMPO_G_TETO_S, NUVEM_G_PASSO, NUVEM_G_LIMITE,
  ladoNaPista, pontoNoCorte, ASFALTO_MEIA_U, POSICAO_LIMITE_U, ESCAPE_MEIA_U, VERDE_S, somarNuvemG, faseG } = B;
import { geoParaCommandBox } from '../web/cockpit/pista-brasilia-commandbox.js';

let ok = 0, fail = 0;
const virgula = (x) => x.toFixed(2).replace('.', ',');
const t = (nome, cond, extra) => { if (cond) { ok++; console.log('  ok ', nome); } else { fail++; console.log('  FAIL', nome, extra !== undefined ? JSON.stringify(extra) : ''); } };

// ── a gravação de 31/10, no formato do canal (mesma leitura de ios/p1fast-tv/tools/provar-cerebro.mjs) ──
const partes = JSON.parse(gunzipSync(readFileSync(new URL('../web/command-box/fixtures/volta-sozinha-2026-10-31/sessao-2026-10-31T14-19-34-408.json.gz', import.meta.url))).toString('utf8'));
const linhas = [];
for (const r of [...partes].sort((a, b) => a.parte - b.parte)) {
  if (!r || r.parte === 0) continue;
  const a = typeof r.amostras === 'string' ? JSON.parse(r.amostras) : r.amostras;
  if (Array.isArray(a)) linhas.push(...a);
}
const canal = linhas.filter(l => (l.Tipo ?? l.tipo) === 'gps' && l.Dados).map(l => ({
  lat: l.Dados.lat, lng: l.Dados.lon ?? l.Dados.lng, kmh: l.Dados.kmh, fix: l.Dados.fix, accM: l.Dados.hacc,
  tWall: l.TWall, source: 'racebox', gLong: l.Dados.gLong, gLat: l.Dados.gLat, zeroOk: l.Dados.zeroOk === true,
})).filter(p => Number.isFinite(p.lat) && Number.isFinite(p.lng) && Number.isFinite(p.tWall)).sort((a, b) => a.tWall - b.tWall);

// passa a gravação; `cada` = de quantos em quantos pontos aceitos o pacote é pedido (como a TV a ~1 Hz)
function rodar(pts, cada, aoPacote) {
  const c = criarCerebroGpsTv({ guardarVoltas: true }), casa = criarCerebroTvBlocosGps();
  const aceitos = [];
  let k = 0;
  for (const p of pts) {
    if (!c.feedGps(p)) continue;
    aceitos.push(p);
    if (cada && ++k % cada === 0) { const s = c.snapshot(p.tWall); aoPacote(s, casa.pacote(s), p); }
  }
  const s = c.snapshot();
  return { c, casa, s, b: casa.pacote(s), aceitos };
}

const amostras = [];   // posição a cada 25 pontos (≈ 1 s), com volta em curso
const antesR = [];     // idem, antes da 1ª chegada
const casaRapida = (s) => criarCerebroTvBlocosGps().posicao ? criarCerebroTvBlocosGps().posicao(s) : null;   // o caminho da TV a 25 Hz
const viuAnteriores = [];
// o snapshot entrega o perfil da volta em curso por REFERÊNCIA (o array segue crescendo até a volta fechar): a amostra
// guarda a cópia e a fase do último ponto daquele instante, senão a conta de depois veria a volta inteira
const R = rodar(canal, 25, (s, b, p) => {
  const pa = s.perfilAtual ? s.perfilAtual.slice() : null;
  // antes da 1ª chegada (saída do box) já há posição desde 07/11 — essas leituras vão para `antesR` (seção 4b)
  if (b.posicao && !s.voltaAtual) antesR.push({ s, b, q: s.pontoAgora ? { ...s.pontoAgora } : null, rapida: casaRapida(s) });
  else if (b.posicao) amostras.push({ s, b, p, pa, faseUlt: pa && pa.length ? faseG(pa[pa.length - 1]) : null,
    va: s.voltaAtual ? { ...s.voltaAtual, trechos: s.voltaAtual.trechos ? s.voltaAtual.trechos.slice() : null } : null,
    rapida: casaRapida(s) });
  if (b.faixa && s.voltaAtual) viuAnteriores.push({ n: s.voltaAtual.n, ant: b.faixa.anteriores.map(a => a.n) });
});
const S = R.s, PAC = R.b, V = S.voltas;
t('régua ligada: a gravação de 31/10 fecha 4 voltas e a melhor é a 3', V.length === 4 && S.melhorVolta.n === 3, V.map(v => v.tempoS));

// ════ 1) faixa.anteriores ════
{
  const naVolta = (n) => viuAnteriores.filter(x => x.n === n).map(x => x.ant.join(','));
  t('volta 1 em curso: nenhuma anterior (ainda não fechou volta)', naVolta(1).every(x => x === ''), [...new Set(naVolta(1))]);
  t('volta 2 em curso: a anterior é a 1', naVolta(2).every(x => x === '1'), [...new Set(naVolta(2))]);
  t('volta 4 em curso: as ' + ANTERIORES_N + ' últimas, a mais nova primeiro = 3,2,1', naVolta(4).every(x => x === '3,2,1'), [...new Set(naVolta(4))]);
  t('volta 5 em curso: a 1 SAIU e a 4 entrou = 4,3,2 ("vai sumindo com uma e trazendo outra")', naVolta(5).length > 0 && naVolta(5).every(x => x === '4,3,2'), [...new Set(naVolta(5))]);
  const ant = PAC.faixa.anteriores;
  t('cada anterior traz ' + FAIXA_BINS + ' casas de km/h cobrindo ≥ 95% da volta e o tempo da volta',
    ant.every(a => a.kmh.length === FAIXA_BINS && a.kmh.filter(x => x != null).length >= FAIXA_BINS * 0.95
      && a.tempoS === V.find(v => v.n === a.n).tempoS), ant.map(a => a.kmh.filter(x => x != null).length));
  // régua da fonte: a maior velocidade das casas fica até 3 km/h abaixo da maior velocidade dos fixes da janela da volta
  // (a casa é a média de ~20 pontos) e nunca acima dela
  const difs = ant.map(a => {
    const v = V.find(x => x.n === a.n);
    const vmaxFix = Math.max(...canal.filter(p => p.tWall >= v.inicioT && p.tWall <= v.fimT).map(p => p.kmh || 0));
    return Math.round((vmaxFix - Math.max(...a.kmh.filter(x => x != null))) * 10) / 10;
  });
  t('velocidade das anteriores bate com os fixes da gravação (máxima da casa 0 a 3 km/h abaixo da máxima dos fixes)',
    difs.every(d => d >= 0 && d <= 3), difs);
  t('as 4 voltas de 31/10 valem (nenhuma parada no meio)', ant.every(a => a.valida && a.descarte === null), ant.map(a => a.descarte));
  // controle: volta descartada vem marcada (aquecimento = 1ª volta depois de uma parada: os 30 s parados no começo)
  const parado = [];
  const p0 = canal[0];
  for (let i = 0; i < 30 * 25; i++) parado.push({ ...p0, kmh: 0, tWall: p0.tWall - (30 * 25 - i) * 40 });
  // a volta 1 só fica nas anteriores enquanto as voltas 2 a 4 correm (no fim da sessão já saiu: 4,3,2)
  let da1 = null;
  rodar([...parado, ...canal], 25, (s, b) => { if (!da1 && s.voltaAtual && s.voltaAtual.n === 2 && b.faixa) da1 = b.faixa.anteriores.find(a => a.n === 1) || null; });
  t('controle: com parada antes da 1ª volta, a volta 1 vem como «aquecimento», não válida',
    da1 && da1.valida === false && da1.descarte === 'aquecimento', da1 && [da1.valida, da1.descarte]);
}

// ════ 2) tempoG (glass cockpit) ════
{
  // régua da fonte: os fixes da janela da volta, intervalo até o fix (com o mesmo teto), fase pelo G do fix
  function tempoDaFonte(v, pts) {
    const js = pts.filter(p => p.tWall > v.inicioT && p.tWall <= v.fimT);
    const out = { acel: 0, forte: 0, freio: 0, alivio: 0, semG: 0 };
    let ant = pts.filter(p => p.tWall <= v.inicioT).pop();
    for (const p of js) {
      const dt = Math.min(TEMPO_G_TETO_S, (p.tWall - ant.tWall) / 1000); ant = p;
      if (!(dt > 0)) continue;
      if (!p.zeroOk || typeof p.gLong !== 'number') out.semG += dt;
      else if (p.gLong <= G_FREIO) out.freio += dt;
      else if (p.gLong >= TEMPO_ACEL_G) { out.acel += dt; if (p.gLong >= G_ACEL) out.forte += dt; }
      else out.alivio += dt;
    }
    return out;
  }
  const tg = PAC.tempoG;
  const m = tg.melhor, f3 = tempoDaFonte(V[2], R.aceitos);
  const perto = (a, b) => Math.abs(a - b) <= 0.6;
  t('melhor = volta 3; acelerando, freando, aliviando e o verde do mapa batem com a soma direta dos fixes (±0,6 s)',
    m.n === 3 && perto(m.acelS, f3.acel) && perto(m.freioS, f3.freio) && perto(m.alivioS, f3.alivio) && perto(m.forteS, f3.forte),
    [m.acelS, f3.acel, m.freioS, f3.freio, m.alivioS, f3.alivio, m.forteS, f3.forte].map(x => Math.round(x * 10) / 10));
  const fu = tempoDaFonte(V[3], R.aceitos);
  t('última válida = volta 4 e bate com a soma direta (±0,6 s)', tg.ultima.n === 4 && perto(tg.ultima.acelS, fu.acel) && perto(tg.ultima.freioS, fu.freio),
    [tg.ultima.acelS, fu.acel, tg.ultima.freioS, fu.freio]);
  t('o tempo medido fecha com o tempo da volta (diferença ≤ 1 s: só o teto de ' + TEMPO_G_TETO_S + ' s nos buracos)',
    Math.abs(m.medidoS + m.semGS - V[2].tempoS) <= 1, [m.medidoS, V[2].tempoS]);
  t('percentuais somam ~100 e o verde do mapa (≥ +0,10 G) é parte do acelerando', Math.abs(m.acelPct + m.freioPct + m.alivioPct - 100) <= 1
    && m.forteS < m.acelS, [m.acelPct, m.freioPct, m.alivioPct, m.forteS, m.acelS]);
  // controle de régua: com o +0,10 do mapa o "acelerando" encolheria para o verde — é o que a régua de 0 corrige
  t('controle: acelerando (G ≥ 0) é bem maior que o verde do mapa (G ≥ +0,10) na melhor volta (reta rápida fica de fora do verde)',
    m.acelS - m.forteS > 30, [m.acelS, m.forteS]);
  t('régua declarada no pacote: freio ' + G_FREIO + ', acelerando ' + TEMPO_ACEL_G + ', verde ' + G_ACEL + ', fonte sem pedal',
    tg.regua.freioG === G_FREIO && tg.regua.acelG === TEMPO_ACEL_G && tg.regua.forteG === G_ACEL && /sem sensor de pedal/.test(tg.fonte), tg.regua);
  // a volta em curso, somada aos poucos, dá o mesmo que somar tudo de uma vez
  const meio = amostras.find(a => a.s.voltaAtual.n === 3 && a.s.voltaAtual.decorridoS > 80);
  const casa2 = criarCerebroTvBlocosGps();
  const deUmaVez = casa2.pacote({ ...meio.s, perfilAtual: meio.pa }).tempoG.atual;
  t('volta em curso: somar aos poucos = somar de uma vez', JSON.stringify(meio.b.tempoG.atual) === JSON.stringify(deUmaVez), [meio.b.tempoG.atual, deUmaVez]);
  // controle: sem o zero do box o G não vale
  const Z = rodar(canal.map(p => ({ ...p, zeroOk: false })), 0);
  t('controle: sem o zero do box → tempo por fase NÃO sai, com motivo', Z.b.tempoG.melhor.ok === false && /zero do box/.test(Z.b.tempoG.melhor.motivo)
    && Z.b.tempoG.atual.ok === false, Z.b.tempoG.melhor);
}

// ════ 3) nuvemG — SÓ DO TRECHO EM CURSO (Flávio 07/11 ~09h20, pela janela imac-78) ════
// «sai o rastro branco; fica a bolinha viva; bolinha FANTASMA = G da melhor passagem válida do trecho em curso no mesmo
// ponto; casas amarelas = só as passagens do trecho em curso (histórico + volta atual); trocou de trecho, limpa; rótulo
// "Curva 01 · N passagens"». Régua da FONTE: os fixes da gravação (G, zero do box, km/h) dentro da janela de tempo do
// trecho de cada passagem que vale; fantasma = o fix da volta de referência mais PERTO NO CHÃO (lat/lng) do carro agora.
{
  const L = Math.round(NUVEM_G_LIMITE / NUVEM_G_PASSO), cs = (g) => Math.max(-L, Math.min(L, Math.round(g / NUVEM_G_PASSO)));
  const comG = (p) => p.zeroOk && typeof p.gLong === 'number' && typeof p.gLat === 'number' && !(typeof p.kmh === 'number' && p.kmh < 5);
  // 08/11 (lado-do-g.js): em 31/10 o RaceBox estava de cabeça para baixo e o gLat da gravação veio com o lado TROCADO; o
  // cérebro agora desvira. A régua tira o lado da PRÓPRIA gravação, pela geometria do GPS (rumo de bússola, janela centrada
  // de ±12 fixes, a mesma da prova dos eixos de 27/10), independente do lado-do-g.js — e reprova se a gravação não decidir.
  const brg = (a, b) => { const r = Math.PI / 180, la = a.lat * r, lb = b.lat * r, dl = (b.lng - a.lng) * r;
    return Math.atan2(Math.sin(dl) * Math.cos(lb), Math.cos(la) * Math.sin(lb) - Math.sin(la) * Math.cos(lb) * Math.cos(dl)) / r; };
  let sxy = 0, sxx = 0, syy = 0, nLado = 0;
  for (let i = 12; i < canal.length - 12; i++) {
    const p = canal[i], dtS = (canal[i + 6].tWall - canal[i - 6].tWall) / 1000;
    if (!(p.kmh >= 30) || !p.zeroOk || typeof p.gLat !== 'number' || !(dtS > 0)) continue;
    const dh = ((brg(canal[i + 1], canal[i + 12]) - brg(canal[i - 12], canal[i - 1])) + 540) % 360 - 180;
    const curva = (p.kmh / 3.6) * (dh * Math.PI / 180) / dtS / 9.80665;   // + = curva à direita
    sxy += p.gLat * curva; sxx += p.gLat ** 2; syy += curva ** 2; nLado++;
  }
  const corrLado = sxy / Math.sqrt(sxx * syy), LADO_FONTE = corrLado < -0.9 ? -1 : corrLado > 0.9 ? 1 : 0;
  t('régua: lado do G lateral decidido pela própria gravação (|correlação gLat × curva do GPS| > 0,9)', nLado > 5000 && LADO_FONTE !== 0,
    [nLado, Math.round(corrLado * 1000) / 1000]);
  const fixes = R.aceitos.map(p => (typeof p.gLat === 'number' ? { ...p, gLat: p.gLat * LADO_FONTE } : p));
  const naJanela = (a, b) => fixes.filter(p => p.tWall >= a && p.tWall < b && comG(p));
  const distChao = (a, b) => Math.hypot((a.lat - b.lat) * 111320, (a.lng - b.lng) * 111320 * Math.cos(a.lat * Math.PI / 180));
  // régua de uma amostra: passagens fechadas que valem no trecho (janela de cada uma) + a volta em curso desde que entrou nele
  function regua(a) {
    const va = a.va, i = va && va.trechoAtual != null ? va.trechoAtual - 1 : null;
    if (i == null) return null;
    const pts = [];
    let passagens = 0;
    for (const v of a.s.voltas) {
      // trecho vale = depois do buraco do início (trechosDesde) e antes do corte do fim (trechosValem) — erro 3, 07/11
      if (!v.trechos || !(i >= (v.trechosDesde || 0) && i < (v.trechosValem || 0)) || !v.trechos[i]) continue;
      const fim = i === v.trechos.length - 1 ? v.trechos[i].fimT + 1 : v.trechos[i].fimT;
      const js = naJanela(v.trechos[i].inicioT, fim);
      if (js.length) { passagens++; pts.push(...js); }
    }
    const daVolta = V.find(v => v.n === va.n);   // a volta em curso fechou depois: o início dela vem do pacote final
    if (!daVolta) return null;
    const desde = daVolta.inicioT + (va.trechos || []).reduce((x, tr) => x + tr.tempoS, 0) * 1000;
    const ec = naJanela(desde - 0.5, a.p.tWall + 0.5);
    if (ec.length) passagens++;
    pts.push(...ec);
    const hist = new Map();
    for (const p of pts) { const k = cs(p.gLong) + ',' + cs(p.gLat); hist.set(k, (hist.get(k) || 0) + 1); }
    return { i, total: pts.length, passagens, hist };
  }
  // amostras em volta que fechou depois (régua precisa do início dela) e com trecho em curso
  const comTrecho = amostras.filter(a => a.va && a.va.trechoAtual != null && V.some(v => v.n === a.va.n) && a.b.nuvemG && a.b.nuvemG.trecho);
  t('régua ligada: há amostras com trecho em curso em várias voltas', comTrecho.length > 200 && new Set(comTrecho.map(a => a.va.n)).size >= 3,
    [comTrecho.length, [...new Set(comTrecho.map(a => a.va.n))]]);
  let erroTotal = 0, erroPass = 0, erroPico = 0, erroRot = 0, n = 0, maiorDif = 0;
  for (const a of comTrecho) {
    const r = regua(a), nv = a.b.nuvemG;
    if (!r) continue;
    n++;
    const dif = Math.abs(nv.total - r.total);
    if (dif > maiorDif) maiorDif = dif;
    if (dif > Math.max(3, r.total * 0.01)) erroTotal++;
    if (nv.passagens !== r.passagens) erroPass++;
    if (nv.trecho.i !== r.i + 1) erroTotal++;
    const nome = a.s.trechos.lista[r.i].nome;
    if (nv.rotulo !== nome + ' · ' + r.passagens + (r.passagens === 1 ? ' passagem' : ' passagens')) erroRot++;
    if (r.total > 50) {
      const pico = [...r.hist.entries()].sort((x, y) => y[1] - x[1])[0];
      const pNv = nv.celulas.slice().sort((x, y) => y[2] - x[2])[0];
      // triagem 07/11: a régua conta TODO fix da janela; o cérebro só os que caem no mapa (o perfil). Na V4, trecho 15 (entrada
      // do box), 3 fixes fora do mapa caem justo na casa mais cheia — a folga é a mesma diferença do total, nada além
      if (!pNv || Math.abs(pNv[2] - pico[1]) > Math.max(2, pico[1] * 0.03, Math.abs(nv.total - r.total))) erroPico++;
    }
  }
  t('nuvem = só os fixes com zero do box do TRECHO EM CURSO (passagens que valem + volta em curso), ±1% em cada amostra',
    n > 200 && erroTotal === 0, [n, erroTotal, 'maior diferença', maiorDif]);
  t('passagens = as que valem com G no trecho + a volta em curso', n > 200 && erroPass === 0, erroPass);
  // cérebro sem nuvem por trecho (controle com o cérebro antigo): a régua REPROVA item a item, sem quebrar no meio
  const ultNv = comTrecho.length ? comTrecho[comTrecho.length - 1].b.nuvemG : { celulas: [], total: -1, rotulo: null };
  t('rótulo pronto «<trecho> · N passagens» (TV e app escrevem o mesmo)', n > 200 && erroRot === 0, [erroRot, ultNv.rotulo]);
  t('a casa mais cheia tem a contagem da fonte (±3%)', n > 200 && erroPico === 0, erroPico);
  const nv = ultNv;
  t('intensidade de cada casa = raiz(pontos ÷ casa mais cheia), a mais cheia = 1 (a tela só pinta)',
    comTrecho.length > 200 && comTrecho.every(a => { const c = a.b.nuvemG; return !c.maxN || (c.celulas.every(x => x.length === 4 && Math.abs(x[3] - Math.sqrt(x[2] / c.maxN)) <= 0.006)
      && c.celulas.some(x => x[3] === 1)); }) && nv.celulas.reduce((x, c) => x + c[2], 0) === nv.total);
  // trocou de trecho, limpa: na mesma volta, o 1º segundo de um trecho novo não carrega nada do anterior
  let trocas = 0, sujou = 0;
  for (let k = 1; k < comTrecho.length; k++) {
    const a0 = comTrecho[k - 1], a1 = comTrecho[k];
    if (a0.va.n !== a1.va.n || a0.va.trechoAtual === a1.va.trechoAtual) continue;
    trocas++;
    const r = regua(a1);
    if (!r || Math.abs(a1.b.nuvemG.total - r.total) > Math.max(3, r.total * 0.01) || a1.b.nuvemG.trecho.i !== a1.va.trechoAtual) sujou++;
  }
  t('trocou de trecho → a nuvem recomeça só com o trecho novo', trocas > 20 && sujou === 0, [trocas, sujou]);
  t('o rastro branco saiu; o ponto ao vivo continua vindo do círculo de G do cérebro',
    comTrecho.length > 200 && comTrecho.every(a => a.b.nuvemG.rastro === undefined) && PAC.nuvemG && PAC.nuvemG.rastro === undefined
    && comTrecho.every(a => (a.b.nuvemG.vivo && a.s.circuloG.vivo && a.b.nuvemG.vivo.l === a.s.circuloG.vivo.l) || (!a.b.nuvemG.vivo && !a.s.circuloG.vivo)));
  // fantasma: a volta da melhor passagem válida do trecho (s.referencia) e o G dela no mesmo ponto da pista
  let comFant = 0, voltaErrada = 0, gLonge = 0, semJust = 0, maiorG = 0;
  for (const a of comTrecho) {
    const nvA = a.b.nuvemG, i = a.va.trechoAtual - 1;
    const refN = a.s.referencia && a.s.referencia.trechos && a.s.referencia.trechos[i] ? a.s.referencia.trechos[i].n : null;
    if (refN == null) { if (nvA.ghost || nvA.semFantasma !== 'falta uma passagem válida fechada') semJust++; continue; }
    if (!nvA.ghost) { if (!/^a v\d+ não registrou G neste ponto$/.test(nvA.semFantasma || '')) semJust++; continue; }
    comFant++;
    if (nvA.ghost.volta !== refN) voltaErrada++;
    const vr = V.find(v => v.n === refN);
    const fimR = vr.trechos[vr.trechos.length - 1].fimT;
    let melhor = null, dm = Infinity;
    for (const p of fixes) {
      if (p.tWall < vr.inicioT || p.tWall > fimR || !comG(p)) continue;
      const d = distChao(p, a.p);
      if (d < dm) { dm = d; melhor = p; }
    }
    if (!melhor || dm > 15) continue;   // longe no chão (ex.: o carro de agora fora do traçado da referência): não mede
    const dg = Math.max(Math.abs(melhor.gLong - nvA.ghost.l), Math.abs(melhor.gLat - nvA.ghost.a));
    if (dg > maiorG) maiorG = dg;
    if (dg > 0.15) gLonge++;
  }
  t('fantasma em quase toda amostra com passagem válida, sempre da volta da referência do trecho', comFant > 150 && voltaErrada === 0, [comFant, voltaErrada]);
  t('G do fantasma = G do fix da volta de referência mais perto no chão (±0,15 G)', gLonge <= comFant * 0.02, [gLonge, comFant, 'maior', maiorG]);
  t('sem fantasma só com o motivo verdadeiro', comTrecho.length > 200 && semJust === 0, semJust);
  const cedo = amostras.find(a => a.va && a.va.n === 1 && a.b.nuvemG && a.b.nuvemG.trecho);
  t('volta 1 (nada fechado): sem fantasma, «falta uma passagem válida fechada», 1 passagem (a volta em curso)',
    cedo && !cedo.b.nuvemG.ghost && cedo.b.nuvemG.semFantasma === 'falta uma passagem válida fechada' && cedo.b.nuvemG.passagens <= 1,
    cedo && [cedo.b.nuvemG.semFantasma, cedo.b.nuvemG.passagens]);
  // pedir o pacote só no fim = pedir a cada segundo
  const casa3 = criarCerebroTvBlocosGps();
  t('nuvem pedida só no fim = pedida a cada segundo', JSON.stringify(casa3.pacote(S).nuvemG) === JSON.stringify(PAC.nuvemG));
  // controles
  const Z = rodar(canal.map(p => ({ ...p, zeroOk: false })), 0);
  t('controle: sem o zero do box → nuvem vazia', Z.b.nuvemG === null || (Z.b.nuvemG.total === 0 && Z.b.nuvemG.celulas.length === 0), Z.b.nuvemG && Z.b.nuvemG.total);
  const borda = somarNuvemG([{ gl: -3, ga: 2.2, z: true }, { gl: 0.02, ga: -0.01, z: true }, { gl: 0.5, ga: 0.5, z: false },
    { gl: 0.3, ga: 0.3, z: true, kmh: 2 }]);
  t('controle: G além de ±' + NUVEM_G_LIMITE + ' entra na casa da borda; ponto sem zero e carro parado não contam',
    borda.total === 2 && borda.casas.get(-L * 1000 + L) === 1 && borda.casas.get(0) === 1, [...borda.casas.entries()]);
  const jan = somarNuvemG([{ t: 1, gl: 0, ga: 0, z: true }, { t: 2, gl: 0.5, ga: 0, z: true }, { t: 3, gl: 1, ga: 0, z: true }], null, 2, 3);
  t('controle: a janela do trecho conta desdeS ≤ t < ateS', jan.total === 1 && jan.casas.get(10 * 1000) === 1, [...jan.casas.entries()]);
}

// ════ 3b) nuvem na TELA — Flávio 07/11 ~11h20: «pode tirar [...] força G, reta, curva três passagens embaixo lá o ícone do
// legenda do fantasma, pode deixar as outras coisas». A TV do navegador (desenharNuvem) não escreve mais «FORÇA G», o rótulo
// do trecho nem a legenda do fantasma (Flávio 07/11 ~17h47: sai também o texto dos anéis); ficam anéis, ACEL, FREIO, casas, bolinha viva e o fantasma. (O app: provar-cerebro.mjs.)
// MOCKUP=<outro arquivo> roda a mesma régua noutra versão (controle com a cópia de antes).
{
  const HTML = readFileSync(process.env.MOCKUP || new URL('../_design-reference/mockup-command-box-vista-piloto.html', import.meta.url), 'utf8');
  // sem os comentários (o comentário cita o que saiu; só o código desenha)
  const corpo = (HTML.match(/function desenharNuvem\(n, pos\)\{[\s\S]*?\n  \}\n/) || [''])[0].replace(/^\s*\/\/.*$/gm, '');
  t('nuvem na TV: régua ligada — achou desenharNuvem com anéis, ACEL, FREIO, casas e o fantasma',
    corpo.length > 800 && /\[0\.5, 1\.0, 1\.5\]\.forEach/.test(corpo) && />ACEL</.test(corpo) && />FREIO</.test(corpo)
      && /n\.celulas\.forEach/.test(corpo) && /class="nv-fant"/.test(corpo) && /n\.vivo/.test(corpo), corpo.length);
  const sobra = ['anéis', 'FORÇA G', 'n.rotulo', 'semFantasma', 'fantasma = ', 'sem fantasma', 'nv-rot', 'nv-leg', 'sem G do RaceBox']
    .filter(x => corpo.includes(x));
  t('nuvem na TV: sem título «FORÇA G», sem rótulo «<trecho> · N passagens», sem legenda do fantasma', sobra.length === 0, sobra);
}

// ════ 4) posicao — a posição na LARGURA REAL DO ASFALTO, 12 m (Flávio 07/11 01h06; 07/11 ~19h painel p1fast-grossura-pista-1815
//      item 1 = A: contra os 12 m reais, não contra o traço desenhado de ~35 m) ════
{
  // régua da FONTE: o desenho da pista no mockup (o mesmo que a TV mostra), lido aqui sem passar pelo cérebro
  const HTML = readFileSync(new URL('../_design-reference/mockup-command-box-vista-piloto.html', import.meta.url), 'utf8');
  const asf = /<use href="#track"[^>]*stroke="url\(#asphalt\)"[^>]*stroke-width="(\d+(?:\.\d+)?)"/.exec(HTML);
  const esc = /<use href="#track"[^>]*stroke="url\(#runoff\)"[^>]*stroke-width="(\d+(?:\.\d+)?)"/.exec(HTML);
  // régua da FONTE para a meia largura: a largura do desenho adotado (desenho-aprovado.json) × a escala do mapa, refeita aqui
  // pelo conversor geo → mapa (a mesma conta do editor desenho.html), sem passar pelo cérebro
  const { geoParaCommandBox: GEO } = await import('../web/cockpit/pista-brasilia-commandbox.js');
  const LARG_M = JSON.parse(readFileSync(new URL('../web/editor-pista/desenho-aprovado.json', import.meta.url), 'utf8')).largura_m;
  const g0 = GEO(-15.775, -47.899), gx = GEO(-15.775, -47.898), gy = GEO(-15.774, -47.899);
  const UPM = (Math.hypot(gx.x - g0.x, gx.y - g0.y) / 107.127 + Math.hypot(gy.x - g0.x, gy.y - g0.y) / 110.540) / 2;
  t('fonte: meia largura do asfalto do cérebro = metade da largura do desenho adotado (12 m) × escala do mapa (±0,01 u)',
    LARG_M === 12 && Math.abs(ASFALTO_MEIA_U - LARG_M / 2 * UPM) <= 0.01, [LARG_M, UPM, ASFALTO_MEIA_U]);
  t('controle: a meia largura NÃO é mais a metade do traço desenhado (22 u ≈ 35 m)', asf && Math.abs(+asf[1] / 2 - ASFALTO_MEIA_U) > 5, [asf && asf[1], ASFALTO_MEIA_U]);
  t('fonte: meia largura do escape do cérebro = metade do traço da zebra/escape no mockup', esc && +esc[1] === 2 * ESCAPE_MEIA_U, [esc && esc[1], ESCAPE_MEIA_U]);
  const D = /<path[^>]*id="track"[^>]*\sd="([^"]+)"/.exec(HTML)[1];
  const toks = D.replace(/,/g, ' ').trim().split(/\s+/), TR = [];
  let i = 0, cx = 0, cy = 0, sx = 0, sy = 0;
  while (i < toks.length) {
    const c = toks[i];
    if (c === 'M') { cx = +toks[i + 1]; cy = +toks[i + 2]; sx = cx; sy = cy; TR.push([cx, cy]); i += 3; }
    else if (c === 'C') {
      const p1 = [+toks[i + 1], +toks[i + 2]], p2 = [+toks[i + 3], +toks[i + 4]], p3 = [+toks[i + 5], +toks[i + 6]];
      for (let k = 1; k <= 8; k++) { const q = k / 8, w = 1 - q;
        TR.push([w * w * w * cx + 3 * w * w * q * p1[0] + 3 * w * q * q * p2[0] + q * q * q * p3[0], w * w * w * cy + 3 * w * w * q * p1[1] + 3 * w * q * q * p2[1] + q * q * q * p3[1]]); }
      cx = p3[0]; cy = p3[1]; i += 7;
    } else if (c === 'L') { cx = +toks[i + 1]; cy = +toks[i + 2]; TR.push([cx, cy]); i += 3;   // reta (desenho aprovado do Flávio, 07/11)
    } else if (c === 'Z' || c === 'z') { if (cx !== sx || cy !== sy) TR.push([sx, sy]); i += 1; } else i += 1;
  }
  // lado contra a linha central do mockup: segmento mais perto, produto vetorial (y para baixo: negativo = esquerda)
  const ladoFonte = (x, y) => { let m = Infinity, cr = 0;
    for (let k = 1; k < TR.length; k++) { const a = TR[k - 1], b = TR[k], vx = b[0] - a[0], vy = b[1] - a[1], sq = vx * vx + vy * vy; if (!sq) continue;
      let q = ((x - a[0]) * vx + (y - a[1]) * vy) / sq; q = q < 0 ? 0 : q > 1 ? 1 : q;
      const px = a[0] + q * vx, py = a[1] + q * vy, d = Math.hypot(x - px, y - py); if (d < m) { m = d; cr = vx * (y - py) - vy * (x - px); } }
    return cr < 0 ? -m : m; };
  const N_FONTE = (D.match(/[MCL]/g) || []).length;   // régua da FONTE: um ponto por M/L, 8 por C (07/11: a linha passou a ser retas do desenho aprovado)
  t('fonte: a linha central lida do mockup tem todos os pontos do traço (régua ligada)', N_FONTE > 500 && TR.length >= N_FONTE, [TR.length, N_FONTE]);

  // controles de geometria na própria linha central: em cima = centro; empurrado 5,5 u para a esquerda de quem anda = −5,5
  const k0 = 700, a = TR[k0], b = TR[k0 + 1], l = Math.hypot(b[0] - a[0], b[1] - a[1]), nx = (b[1] - a[1]) / l, ny = -(b[0] - a[0]) / l;   // (nx,ny) = esquerda (y para baixo)
  const meioSeg = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
  t('controle: ponto em cima da linha central → 0', Math.abs(ladoNaPista(meioSeg[0], meioSeg[1])) < 0.05, ladoNaPista(meioSeg[0], meioSeg[1]));
  const e55 = ladoNaPista(meioSeg[0] + nx * 5.5, meioSeg[1] + ny * 5.5), d55 = ladoNaPista(meioSeg[0] - nx * 5.5, meioSeg[1] - ny * 5.5);
  t('controle: 5,5 u à esquerda de quem anda → −5,5 (metade do asfalto); à direita → +5,5', Math.abs(e55 + 5.5) < 0.1 && Math.abs(d55 - 5.5) < 0.1, [e55, d55]);

  // lado conferido NO CHÃO: um fix real da volta 3 empurrado 5 m para a esquerda de quem anda (rumo pelos fixes, norte
  // para cima, metros locais) → no mapa vai para a esquerda ~5 m ÷ (metros por unidade); para a direita, o contrário
  const melhor = V[2];
  const fx3 = R.aceitos.filter(p => p.tWall >= melhor.inicioT && p.tWall <= melhor.fimT);
  const kLat = 110540, kLng = (lat) => 111320 * Math.cos(lat * Math.PI / 180);
  const mPorU = melhor.distM / TR.reduce((acc, p, k) => k ? acc + Math.hypot(p[0] - TR[k - 1][0], p[1] - TR[k - 1][1]) : 0, 0);
  const empurrarNoChao = (f0, f1, metros) => {   // metros > 0 = esquerda de quem anda
    const ex = (f1.lng - f0.lng) * kLng(f0.lat), ny_ = (f1.lat - f0.lat) * kLat, l2 = Math.hypot(ex, ny_);
    const lx = -ny_ / l2, ly = ex / l2;   // esquerda com norte para cima
    return { lat: f1.lat + ly * metros / kLat, lng: f1.lng + lx * metros / kLng(f1.lat) };
  };
  const provasChao = [];
  for (let k = 200; k < fx3.length - 10 && provasChao.length < 40; k += 97) {
    const f0 = fx3[k - 5], f1 = fx3[k], base = geoParaCommandBox(f1.lat, f1.lng);
    const e = empurrarNoChao(f0, f1, 5), d = empurrarNoChao(f0, f1, -5);
    const pe = geoParaCommandBox(e.lat, e.lng), pd = geoParaCommandBox(d.lat, d.lng);
    const u0 = ladoNaPista(base.x, base.y), ue = ladoNaPista(pe.x, pe.y), ud = ladoNaPista(pd.x, pd.y);
    if (Math.abs(u0) < 8) provasChao.push({ dE: ue - u0, dD: ud - u0 });
  }
  const esperado = 5 / mPorU;
  t('NO CHÃO: 5 m para a esquerda de quem anda → a bolinha vai para a esquerda; para a direita → direita (≥ 30 pontos da volta 3)',
    provasChao.length >= 30 && provasChao.every(x => x.dE < 0 && x.dD > 0), [provasChao.length, provasChao.find(x => !(x.dE < 0 && x.dD > 0))]);
  const errosEsc = provasChao.map(x => Math.abs(Math.abs(x.dE) - esperado) / esperado).sort((p, q) => p - q);
  t(`NO CHÃO: 5 m viram ${virgula(esperado)} u no mapa (mediana do erro ≤ 15%)`, errosEsc[errosEsc.length >> 1] <= 0.15, errosEsc[errosEsc.length >> 1]);

  // a posição do pacote × a conta da fonte, no último ponto de cada amostra
  const comCarro = amostras.filter(x => x.b.posicao.carro);
  const difFonte = comCarro.map(x => { const q = x.pa[x.pa.length - 1]; return Math.abs(x.b.posicao.carro.u - ladoFonte(q.x, q.y)); }).sort((p, q) => p - q);
  t('bolinha = a conta da fonte (linha central do mockup) no ponto do carro (máx ≤ 0,06 u do arredondamento; ≥ 400 amostras)',
    comCarro.length >= 400 && difFonte[difFonte.length - 1] <= 0.06, [comCarro.length, difFonte[difFonte.length - 1]]);
  t('frac = lado ÷ limite da posição (POSICAO_LIMITE_M, medido 09/11), preso em −1..+1',
    // tolerância = o arredondamento do u (0,05) ÷ meia largura + o do frac (0,0005)
    comCarro.every(x => { const c = x.b.posicao.carro; return Math.abs(c.frac - Math.max(-1, Math.min(1, c.u / POSICAO_LIMITE_U))) <= 0.05 / POSICAO_LIMITE_U + 0.0006; }));
  const v23 = comCarro.filter(x => x.va.n === 2 || x.va.n === 3);
  const v23alem = v23.filter(x => x.b.posicao.carro.alem);
  console.log('  (medida) voltas 2-3: ' + v23.length + ' leituras, ' + v23alem.length + ' além do limite da posição (11,5 m); maior afastamento '
    + Math.max(...v23.map(x => Math.abs(x.b.posicao.carro.u))).toFixed(2) + ' u');
  // (a 0,002 u da borda o frac já arredonda para ±1 sem estar além: por isso «≤ 1» do lado de dentro)
  t('voltas 2 e 3 (válidas): além da borda real a bolinha encosta na borda (|frac| = 1, alem) e nunca passa dela',
    v23.length >= 250 && v23.every(x => { const c = x.b.posicao.carro; return c.alem ? Math.abs(c.frac) === 1 : Math.abs(c.frac) <= 1; }), v23alem.length);
  t('voltas 2 e 3: a maior parte da volta fica dentro dos 12 m reais (≥ 80% das leituras)', v23.length - v23alem.length >= 0.8 * v23.length,
    [v23.length, v23alem.length]);
  t('controle: a bolinha anda dos dois lados (esquerda e direita aparecem na volta 3)',
    v23.some(x => x.b.posicao.carro.lado === 'esquerda') && v23.some(x => x.b.posicao.carro.lado === 'direita'));
  // 07/11: com a linha do desenho finalizado (passa mais perto do caminho do carro) o maior |frac| da volta 3 caiu de > 0,5 para 0,44;
  // o controle continua sendo «não fica parada no meio»: |frac| > 0,3.
  t('controle: a bolinha usa a largura (|frac| > 0,55 em algum ponto da volta 3 — com o traço de 35 m o máximo era 0,44; com o limite de 11,5 m, 09/11, é ~0,66)', v23.some(x => Math.abs(x.b.posicao.carro.frac) > 0.55),
    Math.max(...v23.map(x => Math.abs(x.b.posicao.carro.frac))));
  t('fase da bolinha = fase do G do último ponto (freio/acel/alivio)', amostras.every(x => x.b.posicao.fase === x.faseUlt));
  t('controle: a bolinha fica vermelha (freio) e azul (acel) em algum momento', amostras.some(x => x.b.posicao.fase === 'freio') && amostras.some(x => x.b.posicao.fase === 'acel'));
  t('a posição já vale na volta 1 (só precisa do mapa) — sem fantasma, porque ainda não há volta válida',
    amostras.some(x => x.va.n === 1 && x.b.posicao.carro) && amostras.filter(x => x.va.n === 1).every(x => x.b.posicao.ghost === null));
  t('sem fantasma na volta 1 o motivo é «falta uma volta válida fechada»; com fantasma, sem motivo',
    amostras.filter(x => x.va.n === 1 && x.b.posicao.carro).every(x => x.b.posicao.semFantasma === 'falta uma volta válida fechada')
    && amostras.filter(x => x.b.posicao.ghost).every(x => x.b.posicao.semFantasma === null));

  // box/saída: fora do escape desenhado não se mede (deve faltar) — e o motivo diz isso
  const fora = amostras.filter(x => !x.b.posicao.carro);
  t('controle: na entrada do box (volta 4/5) o carro sai da pista do mapa → sem bolinha, com motivo',
    fora.length > 0 && fora.every(x => { const q = x.pa[x.pa.length - 1]; return Math.abs(ladoFonte(q.x, q.y)) > ESCAPE_MEIA_U && /fora da pista do mapa/.test(x.b.posicao.motivo); }),
    fora.length);

  // FANTASMA = a melhor passagem do trecho em curso (volta válida com o menor tempo daquele trecho), no MESMO corte da pista
  const comG = amostras.filter(x => x.b.posicao.ghost);
  const refDe = (x) => { const iT = x.va.trechoAtual - 1; let r = null;
    for (const v of x.s.voltas) if (!v.descarte && v.trechos && v.trechos[iT] && (r == null || v.trechos[iT].tempoS < r.trechos[iT].tempoS)) r = v; return r; };
  t('fantasma = a volta da melhor passagem do trecho em curso (≥ 400 amostras)', comG.length >= 400 && comG.every(x => x.b.posicao.ghost.volta === refDe(x).n),
    comG.filter(x => x.b.posicao.ghost.volta !== refDe(x).n).slice(0, 2).map(x => [x.va.n, x.va.trechoAtual, x.b.posicao.ghost.volta]));
  t('controle: na volta 4 o fantasma troca de volta conforme o trecho (vem da 2 e da 3)',
    new Set(comG.filter(x => x.va.n === 4).map(x => x.b.posicao.ghost.volta)).size >= 2, [...new Set(comG.filter(x => x.va.n === 4).map(x => x.b.posicao.ghost.volta))]);
  t('controle: na volta 2 só a 1 é válida → o fantasma é sempre a volta 1', comG.filter(x => x.va.n === 2).length > 0 && comG.filter(x => x.va.n === 2).every(x => x.b.posicao.ghost.volta === 1));
  // a régua do corte: o ponto da volta do fantasma com a fração mais perto do carro, medido contra a linha do mockup
  const difCorte = comG.map(x => { const v = x.s.voltas.find(w => w.n === x.b.posicao.ghost.volta), p = x.b.posicao.p;
    let best = null; for (const q of v.perfil) if (q.x != null && q.p != null && (best == null || Math.abs(q.p - p) < Math.abs(best.p - p))) best = q;
    return Math.abs(x.b.posicao.ghost.u - ladoFonte(best.x, best.y)); }).sort((p, q) => p - q);
  t('fantasma = onde aquela volta passou no mesmo corte (× ponto do GPS mais perto: mediana ≤ 0,3 u, p95 ≤ 1 u)',
    difCorte[difCorte.length >> 1] <= 0.3 && difCorte[Math.floor(difCorte.length * 0.95)] <= 1, [difCorte[difCorte.length >> 1], difCorte[Math.floor(difCorte.length * 0.95)]]);
  t('controle: buraco no GPS maior que a janela não inventa o fantasma', pontoNoCorte({ pts: [{ p: 0.1, x: 0, y: 0 }, { p: 0.2, x: 10, y: 0 }] }, 0.15) === null
    && Math.abs(pontoNoCorte({ pts: [{ p: 0.1, x: 0, y: 0 }, { p: 0.102, x: 10, y: 0 }] }, 0.101).x - 5) < 1e-6);

  // VERDE = o último trecho fechado nesta volta saiu melhor que a melhor passagem dele (régua: os tempos das voltas fechadas)
  const comV = amostras.filter(x => x.b.posicao.verde);
  const verdeCerto = (x) => { const vd = x.b.posicao.verde, j = vd.trecho - 1, feitos = x.va.trechos;
    if (!feitos || feitos.length !== j + 1) return false;
    let m = null; for (const v of x.s.voltas) if (!v.descarte && v.trechos && v.trechos[j] && (m == null || v.trechos[j].tempoS < m)) m = v.trechos[j].tempoS;
    const desde = x.va.decorridoS - feitos.reduce((acc, f) => acc + f.tempoS, 0);
    return m != null && feitos[j].tempoS < m && Math.abs(vd.ganhouS - (m - feitos[j].tempoS)) < 0.002 && desde <= VERDE_S + 0.05; };
  t('verde só quando o trecho que acabou de fechar foi melhor que a melhor passagem, por até VERDE_S', comV.length > 0 && comV.every(verdeCerto), comV.filter(x => !verdeCerto(x)).slice(0, 2).map(x => x.b.posicao.verde));
  t('controle: na volta 1 nunca há verde (não existe melhor passagem antes)', amostras.filter(x => x.va.n === 1).every(x => !x.b.posicao.verde));
  const semVerdeErrado = amostras.filter(x => x.b.posicao.carro && !x.b.posicao.verde && x.va.trechos && x.va.trechos.length && x.s.trechos.validas.melhoresS).filter(x => {
    const j = x.va.trechos.length - 1, m = x.s.trechos.validas.melhoresS[j], desde = x.va.decorridoS - x.va.trechos.reduce((acc, f) => acc + f.tempoS, 0);
    return m != null && x.va.trechos[j].tempoS < m && desde <= VERDE_S - 0.05; });
  // (com o carro fora da pista do mapa — box — não há bolinha nem anel: esses instantes não contam)
  t('controle: trecho melhor que o melhor, ainda dentro de VERDE_S, nunca fica sem verde (com a bolinha na pista)', semVerdeErrado.length === 0, semVerdeErrado.map(x => ({ n: x.va.n, feitos: x.va.trechos.length, dec: x.va.decorridoS, soma: x.va.trechos.reduce((a, f) => a + f.tempoS, 0), tr: x.va.trechos[x.va.trechos.length - 1].tempoS, m: x.s.trechos.validas.melhoresS[x.va.trechos.length - 1], pos: x.b.posicao })));

  // carro empurrado no mapa (perpendicular à linha central): +2 u → 2 u para a direita; +20 u → fora da pista (deve faltar)
  const a0 = comCarro.find(x => x.va.n === 3 && Math.abs(x.b.posicao.carro.u) < 2 && x.pa.length > 50);
  const empurrarMapa = (w) => { const pa = a0.pa.slice(), q = pa[pa.length - 1];
    let kk = 1, m = Infinity; for (let k = 1; k < TR.length; k++) { const d = Math.hypot((TR[k][0] + TR[k - 1][0]) / 2 - q.x, (TR[k][1] + TR[k - 1][1]) / 2 - q.y); if (d < m) { m = d; kk = k; } }
    const A = TR[kk - 1], Bp = TR[kk], L = Math.hypot(Bp[0] - A[0], Bp[1] - A[1]), rx = -(Bp[1] - A[1]) / L, ry = (Bp[0] - A[0]) / L;   // direita (y para baixo)
    pa[pa.length - 1] = { ...q, x: q.x + rx * w, y: q.y + ry * w };
    return criarCerebroTvBlocosGps().pacote({ ...a0.s, perfilAtual: pa }).posicao; };
  const mais5 = empurrarMapa(2), mais20 = empurrarMapa(20), mais8 = empurrarMapa(10);
  t('controle: carro empurrado 2 u (≈ 3,2 m) para a direita → +2 u (±0,3) e frac +0,27', mais5.carro && Math.abs(mais5.carro.u - a0.b.posicao.carro.u - 2) <= 0.3
    && Math.abs(mais5.carro.frac - a0.b.posicao.carro.frac - 2 / POSICAO_LIMITE_U) <= 0.08, [a0.b.posicao.carro, mais5.carro]);
  t('controle: carro empurrado 10 u (≈ 15,8 m, além do limite de 11,5 m e dentro do escape de 23,7 m) → bolinha na borda direita (frac +1, alem)',
    mais8.carro && mais8.carro.frac === 1 && mais8.carro.alem === true, mais8.carro);
  t('controle: carro empurrado 20 u → fora da pista do mapa: sem bolinha e sem fantasma, com motivo', mais20.carro === null && mais20.ghost === null && /fora da pista/.test(mais20.motivo), mais20);
  // há volta válida, mas a passagem dela neste corte ficou fora da pista do mapa (ao vivo: a saída do box contando como válida,
  // 07/11): o fantasma falta e o motivo NÃO pode dizer «falta uma volta válida» (era o que a TV escrevia)
  const voltasLonge = a0.s.voltas.map(v => ({ ...v, perfil: (v.perfil || []).map(q => (q.x == null ? q : { ...q, x: q.x + 5000 })) }));
  const longe = criarCerebroTvBlocosGps().pacote({ ...a0.s, voltas: voltasLonge }).posicao;
  t('controle: volta válida que passou fora da pista do mapa neste ponto → sem fantasma, motivo diz a volta (não «falta volta»)',
    longe.carro && longe.ghost === null && /^a v\d+ passou fora da pista do mapa neste ponto$/.test(longe.semFantasma), [longe.ghost, longe.semFantasma]);
  // a volta de referência não tem ponto neste corte (buraco no GPS, ou ela entrou no box antes daqui — ao vivo 07/11 era a v2,
  // com GPS): o motivo não pode dizer «não tem GPS» nem «falta volta»; diz que ela não registrou passagem aqui
  const pAqui = a0.pa[a0.pa.length - 1].p;
  const voltasBuraco = a0.s.voltas.map(v => ({ ...v, perfil: (v.perfil || []).filter(q => q.p == null || Math.abs(q.p - pAqui) > 0.02) }));
  const buraco = criarCerebroTvBlocosGps().pacote({ ...a0.s, perfilAtual: a0.pa, voltas: voltasBuraco }).posicao;   // a0.pa = o perfil congelado (o de a0.s cresceu depois)
  t('controle: volta válida sem ponto neste corte → sem fantasma, motivo «a vN não registrou passagem neste ponto»',
    buraco.carro && buraco.ghost === null && /^a v\d+ não registrou passagem neste ponto$/.test(buraco.semFantasma), [buraco.ghost, buraco.semFantasma]);

  // o caminho rápido da TV (posicao(s), no compasso do GPS) = o mesmo bloco do pacote, e acompanha o carro entre pacotes
  t('posicao(s) = pacote(s).posicao (o mesmo cérebro)', amostras.every(x => JSON.stringify(x.rapida) === JSON.stringify(x.b.posicao)));
  {
    const c = criarCerebroGpsTv({ guardarVoltas: true }), casa = criarCerebroTvBlocosGps();
    let k = 0, s0 = null, depois = 0, ultimoP = null;
    for (const p of canal) {
      if (!c.feedGps(p)) continue;
      if (++k === 9000) s0 = c.snapshot(p.tWall);
      else if (s0 && depois < 10) { depois++; }
      if (s0 && depois === 10) { ultimoP = s0.perfilAtual[s0.perfilAtual.length - 1].p; break; }
    }
    const pr = casa.posicao(s0);
    t('posicao(s) segue o carro: 10 pontos depois do snapshot, mede o ponto mais novo (mesmo array do perfil)', pr && pr.p === ultimoP && s0.perfilAtual.length > 10, [pr && pr.p, ultimoP]);
  }

  // ════ 4b) ANTES DA 1ª CHEGADA (queixa dele 07/11 01h58: «porque a bolinha não está on line mostrando em que parte da pista
  // ela está? está aparecendo aguardando o carro na pista»): a TV aberta no meio da sessão ainda não viu a chegada e esperava
  // por ela (51–71 s ao abrir, medido ao vivo). Agora a bolinha sai do ponto de agora do cérebro do GPS (s.pontoAgora).
  // Régua: a conta da fonte (linha do mockup) sobre o lat/lng do PRÓPRIO ponto do canal; a chegada = 1º snapshot com voltaAtual.
  {
    const r3 = (x) => Math.round(x * 1000) / 1000;
    const v3 = V.find(v => v.n === 3);
    const abreT = v3.inicioT + (v3.fimT - v3.inicioT) * 0.3;   // TV aberta a 30% da volta 3
    const resto = canal.filter(p => p.tWall >= abreT);
    const c = criarCerebroGpsTv({ guardarVoltas: true }), casa = criarCerebroTvBlocosGps();
    let primeiraBolaT = null, chegadaT = null, s0 = null, depois = 0, pVivo = null, pS0 = null, pr0 = null;
    const lidas = [];
    for (const p of resto) {
      if (!c.feedGps(p)) continue;
      const s = c.snapshot(p.tWall);
      if (s.voltaAtual) { chegadaT = p.tWall; break; }
      const pos = casa.posicao(s);
      if (pos && pos.carro && primeiraBolaT == null) primeiraBolaT = p.tWall;
      lidas.push({ p, pos, pac: casa.pacote(s).posicao });
      if (lidas.length === 200) { s0 = s; pS0 = pos && pos.p; }
      else if (s0 && depois < 10 && ++depois === 10) { pVivo = s.pontoAgora && s.pontoAgora.p; pr0 = casa.posicao(s0); }   // o snapshot velho, lido AGORA
    }
    const esperaAntigaS = chegadaT != null ? (chegadaT - resto[0].tWall) / 1000 : null;
    t(`régua ligada: a TV aberta a 30% da volta 3 só vê a chegada ${esperaAntigaS != null ? virgula(esperaAntigaS) : '?'} s depois (≥ 20 s)`,
      esperaAntigaS != null && esperaAntigaS >= 20, esperaAntigaS);
    t('ANTES DA 1ª CHEGADA: a bolinha aparece ≤ 1 s depois de abrir (antes: só na chegada)',
      primeiraBolaT != null && primeiraBolaT - resto[0].tWall <= 1000, primeiraBolaT != null ? (primeiraBolaT - resto[0].tWall) / 1000 : null);
    t('antes da chegada: bolinha em toda leitura (≥ 400; a volta 3 é dentro da pista)', lidas.length >= 400 && lidas.every(x => x.pos && x.pos.carro),
      [lidas.length, lidas.filter(x => !(x.pos && x.pos.carro)).length]);
    const difSrc = lidas.filter(x => x.pos && x.pos.carro).map(x => { const g = geoParaCommandBox(x.p.lat, x.p.lng); return Math.abs(x.pos.carro.u - ladoFonte(g.x, g.y)); }).sort((p, q) => p - q);
    // tolerância: o cérebro guarda x e y com 0,1 u (até 0,071 u de erro no ponto) e o lado com 0,1 u (0,05) → teto 0,13 u
    t('antes da chegada: bolinha = a conta da fonte no lat/lng do ponto do canal (máx ≤ 0,13 u do arredondamento; mediana ≤ 0,05)',
      difSrc.length > 0 && difSrc[difSrc.length - 1] <= 0.13 && difSrc[difSrc.length >> 1] <= 0.05, [difSrc[difSrc.length >> 1], difSrc[difSrc.length - 1]]);
    t('antes da chegada: cor = fase do G do ponto do canal (freio/acel/alivio, com o zero do box)',
      lidas.length > 0 && lidas.every(x => x.pos && x.pos.fase === faseG({ gl: typeof x.p.gLong === 'number' ? r3(x.p.gLong) : null, z: x.p.zeroOk === true })));
    t('controle: antes da chegada a bolinha anda (≥ 20 posições diferentes na largura)', new Set(lidas.map(x => x.pos && x.pos.carro && x.pos.carro.frac)).size >= 20);
    t('antes da chegada: sem fantasma e sem verde, motivo «falta uma volta válida fechada»',
      lidas.length > 0 && lidas.every(x => x.pos && x.pos.ghost === null && x.pos.verde === null && x.pos.semFantasma === 'falta uma volta válida fechada'));
    t('antes da chegada: posicao(s) = pacote(s).posicao', lidas.every(x => JSON.stringify(x.pos) === JSON.stringify(x.pac)));
    t('antes da chegada: posicao(s) segue o carro — 10 pontos depois do snapshot mede o ponto mais novo (mesmo objeto)',
      pr0 && pVivo != null && pr0.p === pVivo && pVivo !== pS0, [pr0 && pr0.p, pVivo, pS0]);
    // deve faltar: ponto fora do mapa de Brasília → o carro não fica preso no último lugar
    const c2 = criarCerebroGpsTv({ guardarVoltas: true });
    let ult = null;
    for (const p of resto.slice(0, 300)) if (c2.feedGps(p)) ult = p;
    const comBola = casa.posicao(c2.snapshot(ult.tWall));
    c2.feedGps({ ...ult, lat: ult.lat + 1, tWall: ult.tWall + 40 });
    const longe = casa.posicao(c2.snapshot(ult.tWall + 40));
    t('controle: ponto fora do mapa de Brasília → sem bolinha, com motivo (não congela no último lugar)',
      comBola && comBola.carro && longe && longe.carro === null && /fora da pista do mapa/.test(longe.motivo), [comBola && !!comBola.carro, longe]);
    // formato: com volta em curso, o ponto de agora = o último ponto do perfil (mesmos campos e arredondamento)
    const c3 = criarCerebroGpsTv({ guardarVoltas: true });
    let iguais = 0, diferentes = 0, kk = 0;
    for (const p of canal) {
      if (!c3.feedGps(p) || ++kk % 50) continue;
      const s = c3.snapshot(p.tWall), pa = s.perfilAtual;
      if (!pa || !pa.length || !s.pontoAgora) continue;
      const u = pa[pa.length - 1], q = s.pontoAgora;
      if (['p', 'kmh', 'x', 'y', 'gl', 'ga', 'z'].every(k => u[k] === q[k])) iguais++; else diferentes++;
    }
    t('com volta em curso: ponto de agora = último ponto do perfil (p, km/h, x, y, G, zero; ≥ 300 conferências)', iguais >= 300 && diferentes === 0, [iguais, diferentes]);
    const semGuardar = criarCerebroGpsTv();
    for (const p of resto.slice(0, 50)) semGuardar.feedGps(p);
    t('controle: sem guardarVoltas o snapshot não leva ponto de agora (os outros usos do cérebro não mudam)', semGuardar.snapshot().pontoAgora === null);
    // a gravação desde o box: antes da 1ª chegada (saída do box) há posição — dentro da pista com bolinha, no box com motivo
    t('gravação desde o box: antes da 1ª chegada já há posição (régua ligada)', antesR.length > 0, antesR.length);
    t('gravação desde o box: antes da 1ª chegada nunca há fantasma nem verde; bolinha com «falta volta», sem bolinha com motivo',
      antesR.every(x => x.b.posicao.ghost === null && x.b.posicao.verde === null
        && (x.b.posicao.carro ? x.b.posicao.semFantasma === 'falta uma volta válida fechada' : /fora da pista do mapa/.test(x.b.posicao.motivo))));
    t('gravação desde o box: posicao(s) = pacote(s).posicao também antes da chegada', antesR.every(x => JSON.stringify(x.rapida) === JSON.stringify(x.b.posicao)));
  }
}

console.log(`\nRESULTADO: ${ok}/${ok + fail} ${fail ? 'REPROVADO' : 'APROVADO'}`);
process.exit(fail ? 1 : 0);
