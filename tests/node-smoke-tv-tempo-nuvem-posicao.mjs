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
  ladoNaPista, pontoNoCorte, ASFALTO_MEIA_U, ESCAPE_MEIA_U, VERDE_S, somarNuvemG, faseG } = B;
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

// ════ 4) posicao — a posição na LARGURA DO ASFALTO DESENHADO NO MAPA (Flávio 07/11 01h06) ════
{
  // régua da FONTE: o desenho da pista no mockup (o mesmo que a TV mostra), lido aqui sem passar pelo cérebro
  const HTML = readFileSync(new URL('../_design-reference/mockup-command-box-vista-piloto.html', import.meta.url), 'utf8');
  const asf = /<use href="#track"[^>]*stroke="url\(#asphalt\)"[^>]*stroke-width="(\d+(?:\.\d+)?)"/.exec(HTML);
  const esc = /<use href="#track"[^>]*stroke="url\(#runoff\)"[^>]*stroke-width="(\d+(?:\.\d+)?)"/.exec(HTML);
  t('fonte: meia largura do asfalto do cérebro = metade do traço do asfalto no mockup', asf && +asf[1] === 2 * ASFALTO_MEIA_U, [asf && asf[1], ASFALTO_MEIA_U]);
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
    } else if (c === 'Z' || c === 'z') { if (cx !== sx || cy !== sy) TR.push([sx, sy]); i += 1; } else i += 1;
  }
  // lado contra a linha central do mockup: segmento mais perto, produto vetorial (y para baixo: negativo = esquerda)
  const ladoFonte = (x, y) => { let m = Infinity, cr = 0;
    for (let k = 1; k < TR.length; k++) { const a = TR[k - 1], b = TR[k], vx = b[0] - a[0], vy = b[1] - a[1], sq = vx * vx + vy * vy; if (!sq) continue;
      let q = ((x - a[0]) * vx + (y - a[1]) * vy) / sq; q = q < 0 ? 0 : q > 1 ? 1 : q;
      const px = a[0] + q * vx, py = a[1] + q * vy, d = Math.hypot(x - px, y - py); if (d < m) { m = d; cr = vx * (y - py) - vy * (x - px); } }
    return cr < 0 ? -m : m; };
  t('fonte: a linha central lida do mockup tem pontos (régua ligada)', TR.length > 2000, TR.length);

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
  t('frac = lado ÷ meia largura do asfalto, preso em −1..+1',
    comCarro.every(x => { const c = x.b.posicao.carro; return Math.abs(c.frac - Math.max(-1, Math.min(1, c.u / ASFALTO_MEIA_U))) <= 0.006; }));
  const v23 = comCarro.filter(x => x.va.n === 2 || x.va.n === 3);
  t('voltas 2 e 3 (válidas): o carro sempre dentro do asfalto desenhado (|frac| < 1)', v23.length >= 250 && v23.every(x => !x.b.posicao.carro.alem), v23.length);
  t('controle: a bolinha anda dos dois lados (esquerda e direita aparecem na volta 3)',
    v23.some(x => x.b.posicao.carro.lado === 'esquerda') && v23.some(x => x.b.posicao.carro.lado === 'direita'));
  t('controle: a bolinha usa a largura (|frac| > 0,5 em algum ponto da volta 3)', v23.some(x => Math.abs(x.b.posicao.carro.frac) > 0.5));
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

  // carro empurrado no mapa (perpendicular à linha central): +5 u → 5 u para a direita; +20 u → fora da pista (deve faltar)
  const a0 = comCarro.find(x => x.va.n === 3 && Math.abs(x.b.posicao.carro.u) < 2 && x.pa.length > 50);
  const empurrarMapa = (w) => { const pa = a0.pa.slice(), q = pa[pa.length - 1];
    let kk = 1, m = Infinity; for (let k = 1; k < TR.length; k++) { const d = Math.hypot((TR[k][0] + TR[k - 1][0]) / 2 - q.x, (TR[k][1] + TR[k - 1][1]) / 2 - q.y); if (d < m) { m = d; kk = k; } }
    const A = TR[kk - 1], Bp = TR[kk], L = Math.hypot(Bp[0] - A[0], Bp[1] - A[1]), rx = -(Bp[1] - A[1]) / L, ry = (Bp[0] - A[0]) / L;   // direita (y para baixo)
    pa[pa.length - 1] = { ...q, x: q.x + rx * w, y: q.y + ry * w };
    return criarCerebroTvBlocosGps().pacote({ ...a0.s, perfilAtual: pa }).posicao; };
  const mais5 = empurrarMapa(5), mais20 = empurrarMapa(20);
  t('controle: carro empurrado 5 u para a direita → +5 u (±0,3) e frac +0,45', mais5.carro && Math.abs(mais5.carro.u - a0.b.posicao.carro.u - 5) <= 0.3
    && Math.abs(mais5.carro.frac - a0.b.posicao.carro.frac - 5 / ASFALTO_MEIA_U) <= 0.03, [a0.b.posicao.carro, mais5.carro]);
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
