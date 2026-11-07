// node-smoke-tv-tempo-nuvem-posicao.mjs — CATRACA do pedido de 06/11/2026 para a TV Box (Flávio, olhando a TV do
// navegador): (1) a faixa «volta inteira · velocidade» com as 3 últimas voltas em linha sólida, "vai sumindo com uma e
// trazendo outra"; (2) o quadro «glass cockpit» do tempo acelerando e do tempo freando; (3) a nuvem ACUMULADA de força G
// sobre o vídeo; (4) a linha de posição ABAIXO do quadro da pista, "zoom da pista" (bolinha = o carro de lado agora,
// vermelha freando / azul acelerando; fantasma = onde a MELHOR volta passou naquele ponto; meio da linha = média das
// voltas válidas ali — Flávio 06/11 ~23h55). Casa: web/command-box/cerebro/cerebro-tv-blocos-gps.js (faixa.anteriores, tempoG,
// nuvemG, posicao). Gravação REAL de 31/10 11h19 (G do RaceBox com o zero do box); offline.
// A régua de cada conta sai DIRETO das linhas da gravação (lat/lng/G/tempo de cada fix), não do perfil do cérebro:
//   tempo por fase = soma dos intervalos entre os fixes da janela da volta; nuvem = contagem dos fixes com zero do box;
//   de lado = distância em METROS no chão (lat/lng), sem passar pelo desenho do Command Box — confere escala e lado.
import { readFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import { pathToFileURL } from 'node:url';
import { criarCerebroGpsTv, G_FREIO, G_ACEL } from '../web/command-box/cerebro/cerebro-gps-tv.js';
// Mutação: BLOCOS=<cópia do cerebro-tv-blocos-gps.js> roda a prova contra outra versão
const B = await import(process.env.BLOCOS ? pathToFileURL(process.env.BLOCOS).href : '../web/command-box/cerebro/cerebro-tv-blocos-gps.js');
const { criarCerebroTvBlocosGps, FAIXA_BINS, ANTERIORES_N, TEMPO_ACEL_G, TEMPO_G_TETO_S, NUVEM_G_PASSO, NUVEM_G_LIMITE,
  desvioLateral, somarNuvemG, faseG } = B;

let ok = 0, fail = 0;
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

const amostras = [];   // posição a cada 25 pontos (≈ 1 s)
const viuAnteriores = [];
// o snapshot entrega o perfil da volta em curso por REFERÊNCIA (o array segue crescendo até a volta fechar): a amostra
// guarda a cópia e a fase do último ponto daquele instante, senão a conta de depois veria a volta inteira
const R = rodar(canal, 25, (s, b, p) => {
  const pa = s.perfilAtual ? s.perfilAtual.slice() : null;
  if (b.posicao && b.posicao.desvioM != null) amostras.push({ s, b, p, pa, faseUlt: pa && pa.length ? faseG(pa[pa.length - 1]) : null });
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

// ════ 3) nuvemG ════
{
  const nv = PAC.nuvemG;
  const L = Math.round(NUVEM_G_LIMITE / NUVEM_G_PASSO), cs = (g) => Math.max(-L, Math.min(L, Math.round(g / NUVEM_G_PASSO)));
  // régua da fonte: fixes aceitos desde a 1ª chegada, com zero do box
  const ini = V[0].inicioT;
  const fonte = R.aceitos.filter(p => p.tWall > ini && p.zeroOk && typeof p.gLong === 'number' && typeof p.gLat === 'number');
  const hist = new Map();
  for (const p of fonte) { const k = cs(p.gLong) + ',' + cs(p.gLat); hist.set(k, (hist.get(k) || 0) + 1); }
  const pico = [...hist.entries()].sort((a, b) => b[1] - a[1])[0];
  const picoNv = nv.celulas.slice().sort((a, b) => b[2] - a[2])[0];
  t('nuvem acumulada = todos os pontos com zero do box da sessão (±1%)', Math.abs(nv.total - fonte.length) <= fonte.length * 0.01, [nv.total, fonte.length]);
  t('soma das casas = total, e o total cobre as 4 voltas e a em curso', nv.celulas.reduce((a, c) => a + c[2], 0) === nv.total && nv.voltas === 5, [nv.voltas]);
  t('a casa mais cheia é a mesma da contagem direta dos fixes', picoNv && Math.round(picoNv[0] / NUVEM_G_PASSO) + ',' + Math.round(picoNv[1] / NUVEM_G_PASSO) === pico[0]
    && Math.abs(picoNv[2] - pico[1]) <= pico[1] * 0.02, [picoNv, pico]);
  t('intensidade de cada casa = raiz(pontos ÷ casa mais cheia), a mais cheia = 1 (a tela só pinta)',
    nv.celulas.every(c => c.length === 4 && Math.abs(c[3] - Math.sqrt(c[2] / nv.maxN)) <= 0.006) && picoNv[3] === 1
    && nv.celulas.some(c => c[3] < 0.5), [picoNv, nv.celulas.length]);
  t('ponto ao vivo e rastro curto vêm do círculo de G do cérebro', nv.vivo && nv.vivo.l === S.circuloG.vivo.l && nv.rastro.length === S.circuloG.rastro.length);
  // acumula: no meio da volta 2 a nuvem tem menos pontos que no fim
  const cedo = amostras.find(a => a.s.voltaAtual.n === 2);
  t('acumula ao longo da sessão (volta 2 < fim)', cedo.b.nuvemG.total < nv.total && cedo.b.nuvemG.total > 0, [cedo.b.nuvemG.total, nv.total]);
  // pedir o pacote só no fim = pedir a cada segundo
  const casa3 = criarCerebroTvBlocosGps();
  t('nuvem pedida só no fim = pedida a cada segundo', JSON.stringify(casa3.pacote(S).nuvemG.celulas.slice().sort()) === JSON.stringify(nv.celulas.slice().sort()));
  // controles
  const Z = rodar(canal.map(p => ({ ...p, zeroOk: false })), 0);
  t('controle: sem o zero do box → nuvem vazia', Z.b.nuvemG === null || (Z.b.nuvemG.total === 0 && Z.b.nuvemG.celulas.length === 0), Z.b.nuvemG && Z.b.nuvemG.total);
  const borda = somarNuvemG([{ gl: -3, ga: 2.2, z: true }, { gl: 0.02, ga: -0.01, z: true }, { gl: 0.5, ga: 0.5, z: false }]);
  t('controle: G além de ±' + NUVEM_G_LIMITE + ' entra na casa da borda; ponto sem zero não conta',
    borda.total === 2 && borda.casas.get(-L * 1000 + L) === 1 && borda.casas.get(0) === 1, [...borda.casas.entries()]);
}

// ════ 4) posicao ════
{
  // controles de lado com uma linha reta conhecida (traçado do Command Box: y para baixo)
  const reta = { pts: Array.from({ length: 11 }, (_, i) => ({ x: i * 10, y: 0, p: i / 10 })), mPorXy: 1 };
  const volta = { pts: reta.pts.map((q, i) => ({ x: 100 - i * 10, y: 0, p: i / 10 })), mPorXy: 1 };
  const e = desvioLateral(reta, 50, -2, 0.5), d = desvioLateral(reta, 50, 3, 0.5), r = desvioLateral(volta, 50, -2, 0.5);
  t('controle: andando para a direita da tela, ponto acima = ESQUERDA (−2 m), abaixo = direita (+3 m)', e.m === -2 && d.m === 3, [e.m, d.m]);
  t('controle: andando ao contrário, o mesmo ponto troca de lado (+2 m)', r.m === 2, r.m);
  t('controle: fora da janela de ±2% da volta não acha linha', desvioLateral(reta, 50, -2, 0.95) === null || Math.abs(desvioLateral(reta, 50, -2, 0.95).m) > 2);

  // régua da fonte: de lado em METROS no chão (lat/lng → metros locais, norte para cima), contra os fixes da melhor
  // volta (3), sem passar pelo desenho do Command Box. Esquerda de quem anda = produto vetorial positivo (y para cima).
  const melhor = V[2];
  const fx3 = R.aceitos.filter(p => p.tWall >= melhor.inicioT && p.tWall <= melhor.fimT);
  const lat0 = fx3[0].lat, kLat = 110540, kLng = 111320 * Math.cos(lat0 * Math.PI / 180);
  const m = (p) => ({ x: (p.lng - fx3[0].lng) * kLng, y: (p.lat - lat0) * kLat });
  const L3 = fx3.map(m);
  // ponto mais perto de q numa trajetória em metros (projeção no segmento)
  function projetar(L, q) {
    let best = null;
    for (let i = 0; i < L.length - 1; i++) {
      const a = L[i], b = L[i + 1], dx = b.x - a.x, dy = b.y - a.y, l2 = dx * dx + dy * dy;
      if (!l2) continue;
      const u = Math.max(0, Math.min(1, ((q.x - a.x) * dx + (q.y - a.y) * dy) / l2));
      const px = a.x + u * dx, py = a.y + u * dy, dd = Math.hypot(q.x - px, q.y - py);
      if (best == null || dd < best.d) best = { d: dd, cruz: dx * (q.y - py) - dy * (q.x - px), x: px, y: py };
    }
    return best;
  }
  const ladoNoChaoXY = (q) => { const b = projetar(L3, q); return b.cruz > 0 ? -b.d : b.d; };   // negativo = esquerda (mesma convenção do pacote)
  const ladoNoChao = (p) => ladoNoChaoXY(m(p));
  const da4 = amostras.filter(a => a.s.voltaAtual.n === 4 && a.b.posicao.refVolta === 3);
  const pares = da4.map(a => ({ tv: a.b.posicao.desvioM, chao: ladoNoChao(a.p) })).filter(x => Math.abs(x.chao) < 8);
  const difs = pares.map(x => Math.abs(x.tv - x.chao)).sort((a, b) => a - b);
  const mesmoLado = pares.filter(x => Math.abs(x.chao) > 0.6).every(x => Math.sign(x.tv) === Math.sign(x.chao));
  t('volta 4 × linha da volta 3: de lado igual à conta no chão (mediana ≤ 0,3 m, p90 ≤ 0,6 m; ≥ 100 amostras)',
    pares.length >= 100 && difs[difs.length >> 1] <= 0.3 && difs[Math.floor(difs.length * 0.9)] <= 0.6,
    [pares.length, difs[difs.length >> 1], difs[Math.floor(difs.length * 0.9)]]);
  t('volta 4: o lado (esquerda/direita) bate com a conta no chão sempre que passa de 0,6 m', mesmoLado,
    pares.filter(x => Math.abs(x.chao) > 0.6 && Math.sign(x.tv) !== Math.sign(x.chao)).slice(0, 3));
  t('controle: a bolinha anda dos dois lados (esquerda e direita aparecem na volta 4)',
    da4.some(a => a.b.posicao.lado === 'esquerda') && da4.some(a => a.b.posicao.lado === 'direita'));
  t('fase da bolinha = fase do G do último ponto (freio/acel/alivio)', amostras.every(a => a.b.posicao.fase === a.faseUlt));
  t('controle: a bolinha fica vermelha (freio) e azul (acel) em algum momento', amostras.some(a => a.b.posicao.fase === 'freio') && amostras.some(a => a.b.posicao.fase === 'acel'));
  // FANTASMA = a melhor volta naquele ponto; MEIO da linha = média das voltas válidas ali (a melhor conta 0)
  t('fantasma é sempre a melhor volta válida (ghost.volta = refVolta)', amostras.every(a => a.b.posicao.ghost && a.b.posicao.ghost.volta === a.b.posicao.refVolta));
  t('bolinha − fantasma = de lado contra a melhor (carroM − ghost.m = desvioM, ±0,1 m do arredondamento)',
    amostras.every(a => Math.abs(a.b.posicao.carroM - a.b.posicao.ghost.m - a.b.posicao.desvioM) <= 0.1001));
  const da2 = amostras.filter(a => a.s.voltaAtual.n === 2);
  t('controle: volta 2 em curso (só a volta 1 válida) → o meio é a própria melhor: fantasma em 0 e bolinha = desvio',
    da2.length > 0 && da2.every(a => a.b.posicao.ghost.m === 0 && a.b.posicao.carroM === a.b.posicao.desvioM && a.b.posicao.meio.voltas.join() === '1'),
    da2.slice(0, 2).map(a => a.b.posicao));
  t('controle: volta 4 em curso (voltas 1, 2 e 3 válidas) → o fantasma sai do meio (> 0,3 m) em algum ponto',
    da4.some(a => Math.abs(a.b.posicao.ghost.m) > 0.3), da4.length);
  // régua da fonte do fantasma: no chão, a passagem das voltas 1 e 2 mais perto do carro, medida contra a linha da 3;
  // meio = MEDIANA das passagens no traçado (até 5 m; com a 3 = 0); fantasma no chão = −meio
  const fxDe = (v) => R.aceitos.filter(p => p.tWall >= v.inicioT && p.tWall <= v.fimT).map(m);
  const L1 = fxDe(V[0]), L2 = fxDe(V[1]);
  const paresG = da4.map(a => {
    const q = m(a.p), lados = [0];
    for (const L of [L1, L2]) { const pr = projetar(L, q); if (pr.d < 8) { const o = ladoNoChaoXY(pr); if (Math.abs(o) <= 5) lados.push(o); } }
    const ord = lados.slice().sort((x, y) => x - y), k = ord.length >> 1, med = ord.length % 2 ? ord[k] : (ord[k - 1] + ord[k]) / 2;
    return { tv: a.b.posicao.ghost.m, chao: -med, n: lados.length, tvN: a.b.posicao.meio.voltas.length };
  }).filter(x => x.n === 3 && x.tvN === 3);
  const difG = paresG.map(x => Math.abs(x.tv - x.chao)).sort((a, b) => a - b);
  t('volta 4: fantasma igual à conta no chão (mediana ≤ 0,3 m, p90 ≤ 0,6 m; ≥ 100 amostras)',
    paresG.length >= 100 && difG[difG.length >> 1] <= 0.3 && difG[Math.floor(difG.length * 0.9)] <= 0.6,
    [paresG.length, difG[difG.length >> 1], difG[Math.floor(difG.length * 0.9)]]);
  t('controle: antes de existir melhor volta (volta 1) não há posição', amostras.every(a => a.s.voltaAtual.n >= 2));
  // controle: carro empurrado de lado por metros conhecidos (perpendicular ao rumo; escala = metros do GPS ÷ desenho da
  // melhor volta). 10 m → mede ~10 m a mais (deve aparecer); 40 m → além do POSICAO_LONGE_M, não mede e diz o motivo (deve faltar)
  const pf3 = melhor.perfil;
  let xy3 = 0;
  for (let i = 1; i < pf3.length; i++) xy3 += Math.hypot(pf3[i].x - pf3[i - 1].x, pf3[i].y - pf3[i - 1].y);
  const uPorM = xy3 / melhor.distM;
  const a0 = da4.find(a => a.pa.length > 20 && a.b.posicao.p > 0.3 && a.b.posicao.p < 0.7 && Math.abs(a.b.posicao.desvioM) < 2);
  const empurrar = (metros) => {
    const pa = a0.pa.slice(), ul = pa[pa.length - 1], an = pa[pa.length - 6];
    const dx = ul.x - an.x, dy = ul.y - an.y, l = Math.hypot(dx, dy);
    pa[pa.length - 1] = { ...ul, x: ul.x - dy / l * metros * uPorM, y: ul.y + dx / l * metros * uPorM };
    return criarCerebroTvBlocosGps().pacote({ ...a0.s, perfilAtual: pa }).posicao;
  };
  const dez = empurrar(10), longe = empurrar(40);
  t('controle: carro empurrado 10 m de lado → mede ~10 m a mais (±1,5 m)', dez.desvioM != null && Math.abs(Math.abs(dez.desvioM - a0.b.posicao.desvioM) - 10) <= 1.5,
    [a0.b.posicao.desvioM, dez.desvioM]);
  // Flávio 07/11 («a linha [...] com a bolinha [...] não está funcionando»): na TV, a volta de entrada/saída do box (faixa do box,
  // 10–20 m fora do traçado) contava como válida e entrava na MÉDIA do meio → meio ~4 m torto, bolinha e fantasma presos na ponta.
  // Caso: uma volta «válida» a mais, cópia da volta 1 empurrada 15 m de lado. O meio NÃO pode mudar (com a média até 25 m, muda ~5 m).
  const v1 = V[0], pf1 = v1.perfil;
  const pfTorto = pf1.map((q, i) => {
    const an = pf1[Math.max(0, i - 3)], de = pf1[Math.min(pf1.length - 1, i + 3)], dx = de.x - an.x, dy = de.y - an.y, l = Math.hypot(dx, dy) || 1;
    return { ...q, x: q.x - dy / l * 15 * uPorM, y: q.y + dx / l * 15 * uPorM };
  });
  const torta = { ...v1, n: 99, tempoS: v1.tempoS + 30, perfil: pfTorto, descarte: null, valida: true };
  const comTorta = criarCerebroTvBlocosGps().pacote({ ...a0.s, perfilAtual: a0.pa, voltas: [...a0.s.voltas, torta] }).posicao;
  const semTorta = criarCerebroTvBlocosGps().pacote({ ...a0.s, perfilAtual: a0.pa }).posicao;
  t('volta torta (15 m de lado, como a faixa do box) não entra no meio nem mexe na bolinha',
    comTorta && semTorta && !comTorta.meio.voltas.includes(99) && comTorta.carroM === semTorta.carroM && comTorta.ghost.m === semTorta.ghost.m,
    [semTorta && semTorta.meio, comTorta && comTorta.meio, semTorta && semTorta.carroM, comTorta && comTorta.carroM]);
  const perto = pf1.map((q, i) => {
    const an = pf1[Math.max(0, i - 3)], de = pf1[Math.min(pf1.length - 1, i + 3)], dx = de.x - an.x, dy = de.y - an.y, l = Math.hypot(dx, dy) || 1;
    return { ...q, x: q.x - dy / l * 2 * uPorM, y: q.y + dx / l * 2 * uPorM };
  });
  const comPerto = criarCerebroTvBlocosGps().pacote({ ...a0.s, perfilAtual: a0.pa, voltas: [...a0.s.voltas, { ...torta, perfil: perto }] }).posicao;
  t('controle: volta a 2 m de lado (no traçado) ENTRA no meio', comPerto && comPerto.meio.voltas.includes(99), comPerto && comPerto.meio);
  t('controle: carro empurrado 40 m de lado → desvio, bolinha e fantasma null com motivo', longe.desvioM === null && longe.carroM === null && longe.ghost === null && /fora da linha/.test(longe.motivo), longe);
}

console.log(`\nRESULTADO: ${ok}/${ok + fail} ${fail ? 'REPROVADO' : 'APROVADO'}`);
process.exit(fail ? 1 : 0);
