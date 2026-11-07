// node-smoke-gps-tv.mjs — CATRACA do item 5 do GPS (Flávio 27/10/2026, painel p1fast-gps-funcoes-0850):
// TV do box com mapa ao vivo (velocidade + G), círculo de G e tempos de volta e setores.
// Casa da conta: web/command-box/cerebro/cerebro-gps-tv.js. Offline, sem rede.
// Cada regra tem um CONTROLE que tem de dar o resultado oposto.
import { readFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import * as GPS from '../web/command-box/cerebro/cerebro-gps-tv.js';
const { criarCerebroGpsTv, SEM_DADO_MS, PANCADA_G, LUGAR_M, PARADO_KMH, PARADA_S, RESFRIA_FRAC } = GPS;
import { criarDetectorTrocaMarcha } from '../web/command-box/cerebro/troca-marcha-g.js';
import { criarDetectorTraseira, giroEsperadoDps, APRENDER_MIN } from '../web/command-box/cerebro/traseira-giro.js';

let ok = 0, fail = 0;
const t = (nome, cond, extra) => { if (cond) { ok++; console.log('  ok ', nome); } else { fail++; console.log('  FAIL', nome, extra ?? ''); } };
const ler = (p) => readFileSync(new URL('../' + p, import.meta.url), 'utf8');
const perto = (a, b, tol) => a != null && b != null && Math.abs(a - b) <= tol;

// ── Pista de teste: círculo em volta de um centro em Brasília; fração = ângulo/2π ──
const C = { lat: -15.77, lng: -47.90 }, RAIO = 0.002;
const projetar = (lat, lng) => {
  const ang = Math.atan2(lat - C.lat, lng - C.lng);
  return { x: (lng - C.lng) * 1e5, y: (lat - C.lat) * 1e5, frac: ((ang / (2 * Math.PI)) % 1 + 1) % 1 };
};
const MARCO = { a_gps: { lat: C.lat, lng: C.lng + RAIO * 0.75 }, b_gps: { lat: C.lat, lng: C.lng + RAIO * 1.25 } };
function ponto(fr, tWall, extra = {}) {
  const ang = 2 * Math.PI * fr;
  return { lat: C.lat + RAIO * Math.sin(ang), lng: C.lng + RAIO * Math.cos(ang), kmh: 80, fix: 3, accM: 0.4,
    tWall, source: 'racebox', ...extra };
}
/** Anda `voltas` voltas a 25 Hz; cada volta dura tempos[i] s; setor k anda uniformemente na fração. */
function rodar(cerebro, tempos, { inicioFrac = 0.9, extra = () => ({}), pularEm = null } = {}) {
  let tw = 1_000_000;
  // volta de saída: de inicioFrac até a chegada (fração 1)
  for (let fr = inicioFrac; fr < 1; fr += 0.002) { tw += 40; cerebro.feedGps(ponto(fr, tw, extra(tw, fr, 0))); }
  for (let v = 0; v < tempos.length; v++) {
    const n = Math.round(tempos[v] * 25);
    for (let i = 1; i <= n; i++) {
      const fr = (i / n) % 1;
      tw += 40;
      if (pularEm != null && v === pularEm.volta && fr > pularEm.de && fr < pularEm.ate) continue;
      cerebro.feedGps(ponto(fr + 1e-6, tw, extra(tw, fr, v + 1)));
    }
  }
  // um pouco além da chegada
  for (let i = 1; i <= 25; i++) { tw += 40; cerebro.feedGps(ponto(i / 2000, tw, extra(tw, i / 2000, tempos.length + 1))); }
  return tw;
}

// 1) Voltas e setores
{
  const c = criarCerebroGpsTv({ marcoChegada: MARCO, projetar });
  rodar(c, [60, 58, 61]);
  const s = c.snapshot();
  t('3 voltas fechadas (volta de saída não conta)', s.voltas.length === 3, s.voltas.length);
  t('tempo da volta bate (±0,08 s)', s.voltas.every((v, i) => perto(v.tempoS, [60, 58, 61][i], 0.08)), JSON.stringify(s.voltas.map(v => v.tempoS)));
  t('3 setores por volta, cada ~1/3 (±0,1 s)', s.voltas.every((v, i) => v.setoresS && v.setoresS.length === 3
    && v.setoresS.every(x => perto(x, [60, 58, 61][i] / 3, 0.1))), JSON.stringify(s.voltas.map(v => v.setoresS)));
  t('soma dos setores = tempo da volta (exato)', s.voltas.every(v => v.setoresS && perto(v.setoresS.reduce((a, b) => a + b, 0), v.tempoS, 0.002)));
  t('melhor volta = a 2ª (58 s)', s.melhorVolta && s.melhorVolta.n === 2);
  t('delta da última contra a melhor = +3 s', perto(s.deltaUltimaS, 3, 0.1), s.deltaUltimaS);
  t('volta ideal = soma dos melhores setores (≈58 s)', perto(s.voltaIdealS, 58, 0.15), s.voltaIdealS);
  t('volta em curso: nº 4, setor 1', s.voltaAtual && s.voltaAtual.n === 4 && s.voltaAtual.setorAtual === 1);
  t('mapa: rastro da última volta tem pontos com x/y/kmh', s.mapa.ultima.length > 50 && s.mapa.ultima.every(p => p.x != null && p.kmh === 80));
}
// controle: sentido trocado → voltas contam, setores NÃO (linha nunca é cruzada "para a frente")
{
  const c = criarCerebroGpsTv({ marcoChegada: MARCO, projetar, sentido: -1 });
  rodar(c, [60, 58]);
  const s = c.snapshot();
  t('controle: sentido trocado → voltas contam e setores ficam vazios', s.voltas.length === 2 && s.voltas.every(v => v.setoresS === null));
}
// buraco no GPS que pula a linha do setor 2 → a volta fica sem setores (não inventa)
{
  const c = criarCerebroGpsTv({ marcoChegada: MARCO, projetar });
  rodar(c, [60, 60], { pularEm: { volta: 0, de: 0.62, ate: 0.72 } });
  const s = c.snapshot();
  t('salto de projeção sobre a linha do setor → setores null só naquela volta',
    s.voltas[0].setoresS === null && Array.isArray(s.voltas[1].setoresS), JSON.stringify(s.voltas.map(v => v.setoresS)));
}
// portas de qualidade
{
  const c = criarCerebroGpsTv({ marcoChegada: MARCO, projetar });
  t('iPhone descartado', c.feedGps(ponto(0.5, 10, { source: 'iphone-gps' })) === false);
  t('fix 2D descartado', c.feedGps(ponto(0.5, 11, { fix: 2 })) === false);
  t('precisão ≥ 50 m descartada', c.feedGps(ponto(0.5, 12, { accM: 50 })) === false);
  t('controle: ponto bom entra', c.feedGps(ponto(0.5, 13)) === true);
  t('repetido/fora de ordem descartado (fila reenviada)', c.feedGps(ponto(0.5, 13)) === false && c.feedGps(ponto(0.5, 5)) === false);
  t('aceita "lon" (formato da gravação)', (() => { const p = ponto(0.5, 20); p.lon = p.lng; delete p.lng; return c.feedGps(p); })());
  t('fresco até 2,5 s sem ponto; depois não', c.snapshot(20 + SEM_DADO_MS).fresco === true && c.snapshot(21 + SEM_DADO_MS).fresco === false);
}

// 2) Círculo de G e cor do mapa
{
  const c = criarCerebroGpsTv({ marcoChegada: MARCO, projetar });
  // G do notebook: freando forte na 1ª metade de cada volta, curva à esquerda na 2ª. A velocidade do GPS acompanha
  // (item 4: fora da freada a fase vem dela): freio 150→70, aceleração 70→150, curva rolando a −2 km/h por s
  const extra = (tw) => {
    const fase = Math.floor((tw - 1_000_000) / 40) % 1500;
    return fase < 400 ? { gLong: -0.8, gLat: 0.1, zeroOk: true, kmh: 150 - fase * 0.2 }
      : fase < 800 ? { gLong: 0.3, gLat: 0.0, zeroOk: true, kmh: 70 + (fase - 400) * 0.2 }
      : { gLong: 0.0, gLat: -1.1, zeroOk: true, kmh: 150 - (fase - 800) * 0.08 };
  };
  rodar(c, [60, 60], { extra });
  const s = c.snapshot();
  const p = s.voltas[0].picosG;
  t('picos da volta: freio −0,8 / aceleração +0,3 / lateral −1,1', p && perto(p.freioMax, -0.8, 1e-9) && perto(p.acelMax, 0.3, 1e-9) && perto(p.latMax, -1.1, 1e-9), JSON.stringify(p));
  t('G combinado máximo = 1,1 (curva) e não 0,81 (freio)', perto(p.combinadoMax, 1.1, 1e-9), p.combinadoMax);
  t('rastro do círculo = só os últimos 3 s (≤ 76 pontos a 25 Hz)', s.circuloG.rastro.length > 60 && s.circuloG.rastro.length <= 76, s.circuloG.rastro.length);
  t('nuvem da volta a 10 Hz (~600 pontos numa volta de 60 s)', s.circuloG.ultima.length >= 590 && s.circuloG.ultima.length <= 610, s.circuloG.ultima.length);
  const fases = new Set(s.mapa.ultima.map(q => q.fase));
  t('mapa colore freio / aceleração / embalo (freio pelo G, o resto pela velocidade do GPS)', fases.has('freio') && fases.has('acel') && fases.has('embalo'), [...fases].join(','));
}
// 2a) item 4 (06/11): acelerar × rolar pela VELOCIDADE DO GPS — cada regra com o controle da regra antiga (só G)
{
  // anda 30 s na pista de teste a 25 Hz com G e km/h dados por funções do tempo (s); devolve cópias do rastro nos
  // instantes pedidos (a chegada fica em 18 s: o rastro final é só a volta de 18 a 30 s)
  const andar = (gLongDe, kmhDe, { s = 30, copiarEm = [] } = {}) => {
    const c = criarCerebroGpsTv({ marcoChegada: MARCO, projetar });
    let tw = 2_000_000;
    const copias = copiarEm.map(() => null);
    for (let i = 0; i < s * 25; i++) {
      tw += 40;
      const seg = i / 25;
      c.feedGps(ponto(0.1 + i * 0.002, tw, { gLong: gLongDe(seg), gLat: 0, zeroOk: true, kmh: kmhDe(seg) }));
      copiarEm.forEach((em, k) => { if (copias[k] == null && seg >= em) copias[k] = JSON.parse(JSON.stringify(c.snapshot().mapa.volta)); });
    }
    return { rastro: c.snapshot().mapa.volta, copias };
  };
  const conta = (r) => r.reduce((m, q) => { m[q.fase] = (m[q.fase] || 0) + 1; return m; }, {});
  const meio = (r) => r.slice(Math.floor(r.length * 0.1), Math.floor(r.length * 0.9));   // fora das pontas

  // ganha velocidade devagar (+0,5 km/h por s ≈ 0,014 G) com G abaixo de 0,10 → aceleração (era embalo)
  const sobe = conta(meio(andar(() => 0.05, s => 120 + 0.5 * s).rastro));
  t('item 4: velocidade subindo devagar (G +0,05) = aceleração', sobe.acel > 0 && !sobe.embalo, JSON.stringify(sobe));
  const sobeSemKmh = conta(meio(andar(() => 0.05, () => null).rastro));
  t('item 4 controle: mesmo G sem velocidade do GPS = embalo (regra antiga)', sobeSemKmh.embalo > 0 && !sobeSemKmh.acel, JSON.stringify(sobeSemKmh));
  // segurando a velocidade (fim de reta no giro) → aceleração
  const segura = conta(meio(andar(() => -0.05, () => 135).rastro));
  t('item 4: velocidade segurando (G −0,05) = aceleração', segura.acel > 0 && !segura.embalo, JSON.stringify(segura));
  // rolando: a velocidade cai 2,5 km/h por s com G −0,05 → embalo
  const rola = conta(meio(andar(() => -0.05, s => 130 - 2.5 * s).rastro));
  t('item 4: velocidade caindo 2,5 km/h por s = embalo', rola.embalo > 0 && !rola.acel, JSON.stringify(rola));
  // caindo menos que o limite (0,5 km/h por s) → aceleração (vento a meia carga)
  const caiPouco = conta(meio(andar(() => -0.05, s => 130 - 0.5 * s).rastro));
  t('item 4 controle: caindo só 0,5 km/h por s = aceleração', caiPouco.acel > 0 && !caiPouco.embalo, JSON.stringify(caiPouco));
  // freio continua só pelo G: G −0,3 com a velocidade (mal medida) subindo = freio
  const freia = conta(meio(andar(() => -0.3, s => 100 + s).rastro));
  t('item 4: freio continua pelo G (−0,3 G = freio mesmo com velocidade subindo)', freia.freio > 0 && !freia.acel && !freia.embalo, JSON.stringify(freia));
  // aceleração pelo G continua: G +0,15 com a velocidade (da janela de 1 s) ainda caindo = aceleração (triagem 06/11:
  // na transição saindo do embalo a janela ainda vê a queda de antes)
  const gManda = conta(meio(andar(() => 0.15, s => 130 - 2.5 * s).rastro));
  t('item 4: G ≥ +0,10 = aceleração mesmo com a velocidade caindo (as pontas são do G)', gManda.acel > 0 && !gManda.embalo, JSON.stringify(gManda));
  // derivada CENTRADA: velocidade parada em 130 até 15 s, depois cai 3 km/h por s. O ponto logo depois da virada nasce
  // «acel» (janela para trás ainda vê quase só o reto) e vira «embalo» quando chegam os 0,5 s da frente.
  // As duas cópias (15,25 s e 16 s) são da MESMA volta (a chegada só vem em 18 s).
  const vira = andar(() => -0.05, s => (s < 15 ? 130 : 130 - 3 * (s - 15)), { copiarEm: [15.25, 16] });
  const [cedo, depois] = vira.copias;
  const iVira = cedo.length - 1;
  t('item 4: ponto logo depois da virada nasce aceleração (janela para trás)', cedo[iVira].fase === 'acel', cedo[iVira].fase);
  t('item 4: o MESMO ponto vira embalo 0,5 s depois (janela centrada)', depois.length > iVira && depois[iVira].x === cedo[iVira].x
    && depois[iVira].fase === 'embalo', JSON.stringify(depois[iVira]));
  // buraco no GPS de 1,2 s: a derivada não atravessa o buraco (o ponto fica com a fase que tinha). 1,2 s e não 3 s: um
  // buraco de 3 s já some da história (ela guarda 3 s) e o teste ficaria verde sem a trava (mutação M2, 06/11)
  const c = criarCerebroGpsTv({ marcoChegada: MARCO, projetar });
  let tw = 3_000_000;
  for (let i = 0; i < 100; i++) { tw += 40; c.feedGps(ponto(0.1 + i * 0.002, tw, { gLong: -0.05, gLat: 0, zeroOk: true, kmh: 130 })); }
  const nAntes = c.snapshot().mapa.volta.length;   // pontos do rastro antes do buraco
  tw += 1200;
  for (let i = 100; i < 200; i++) { tw += 40; c.feedGps(ponto(0.1 + i * 0.002, tw, { gLong: -0.05, gLat: 0, zeroOk: true, kmh: 100 })); }
  const r = c.snapshot().mapa.volta;
  // início da gravação: sem 0,5 s de história para trás não há derivada → o ponto fica na regra antiga (só G = embalo)
  const inicio = r.slice(0, 5);
  t('item 4: início da gravação sem história = regra antiga (só G)', inicio.every(q => q.fase === 'embalo'), JSON.stringify(conta(inicio)));
  // do 1º segundo até o buraco: os pontos cuja janela da frente cairia depois do buraco NÃO viram «queda» de 30 km/h
  const antes = r.slice(13, nAntes);
  t('item 4: buraco de 1,2 s no GPS não vira «queda» de 30 km/h (pontos de antes seguem aceleração)', nAntes > 40 && antes.every(q => q.fase === 'acel'), JSON.stringify(conta(antes)));
}
// controle: G sem zero do box → mostra o ponto vivo, mas não soma pico nem colore o mapa
{
  const c = criarCerebroGpsTv({ marcoChegada: MARCO, projetar });
  rodar(c, [60], { extra: () => ({ gLong: -0.9, gLat: 0.2, zeroOk: false }) });
  const s = c.snapshot();
  t('controle: sem zero do box → sem picos e sem cor de fase', s.voltas[0].picosG === null && s.mapa.ultima.every(q => q.fase === null));
  t('controle: sem zero do box → ponto vivo aparece marcado zeroOk=false', s.circuloG.vivo && s.circuloG.vivo.zeroOk === false);
}
// controle: gravação sem G (Cockpit antigo) → círculo vazio, voltas continuam
{
  const c = criarCerebroGpsTv({ marcoChegada: MARCO, projetar });
  rodar(c, [60]);
  const s = c.snapshot();
  t('controle: sem gLong/gLat → círculo vazio e volta contada', s.circuloG.vivo === null && s.circuloG.rastro.length === 0 && s.voltas.length === 1);
}

// 3) Sessão REAL de pista (21/06, RaceBox 25 Hz, sem G) com a geometria real de Brasília
{
  const j = JSON.parse(ler('web/command-box/fixtures/replay-hoje-2026-06-21.json'));
  const m = JSON.parse(ler('web/command-box/fixtures/replay-hoje-mapa.json'));
  const c = criarCerebroGpsTv();
  for (const a of j.amostras) if (a.tipo === 'gps') c.feedGps(a);
  const s = c.snapshot();
  t('real 21/06: 2 voltas, como o recorte gravado do mapa', s.voltas.length === m.voltas.length, s.voltas.length);
  t('real 21/06: tempos batem com o recorte (±0,1 s)', s.voltas.every((v, i) => perto(v.tempoS, m.voltas[i].lapSec, 0.1)),
    JSON.stringify(s.voltas.map(v => v.tempoS)) + ' × ' + JSON.stringify(m.voltas.map(v => v.lapSec)));
  t('real 21/06: as 2 voltas têm os 3 setores e somam a volta', s.voltas.every(v => v.setoresS && v.setoresS.length === 3
    && perto(v.setoresS.reduce((a, b) => a + b, 0), v.tempoS, 0.002)), JSON.stringify(s.voltas.map(v => v.setoresS)));
  t('real 21/06: rastro do mapa no espaço do desenho (viewBox 130..710 × 110..770)',
    s.mapa.ultima.length > 300 && s.mapa.ultima.every(p => p.x > 100 && p.x < 740 && p.y > 80 && p.y < 800), s.mapa.ultima.length);
}

// 3b) Item 7 — pancadas (gVert) e consistência das voltas
{
  // pancada de 0,6 G em 0,500–0,510 nas voltas 1 e 2 (mesmo lugar); na volta 3, uma em 0,200 (lugar só dela)
  const bate = (fr, v) => (v === 1 || v === 2) && fr > 0.500 && fr < 0.510 ? 0.3 + 30 * Math.min(fr - 0.500, 0.510 - fr)
    : (v === 3 && fr > 0.200 && fr < 0.204 ? -0.4 : 0.02);
  const c = criarCerebroGpsTv({ marcoChegada: MARCO, projetar });
  rodar(c, [60, 58, 61], { extra: (tw, fr, v) => ({ gVert: bate(fr, v) }) });
  const s = c.snapshot();
  t('item 7: 1 pancada por volta (grupo acima do limite conta 1 vez)', s.voltas.map(v => v.pancadas).join() === '1,1,1',
    JSON.stringify(s.voltas.map(v => v.pancadas)));
  const picoEsperado = 0.3 + 30 * 0.005;   // pico da rampa no meio do trecho
  t('item 7: pancada vale o PICO do grupo, com sinal', perto(s.voltas[0].pancadaMaxG, picoEsperado, 0.02) && s.voltas[2].pancadaMaxG === -0.4,
    JSON.stringify(s.voltas.map(v => v.pancadaMaxG)));
  const L = s.pancadas.lugaresRepetidos;
  t('item 7: lugar repetido = o de 0,505 nas voltas 1 e 2 (o da volta 3 sozinho não entra)',
    L.length === 1 && L[0].voltas.join() === '1,2' && perto(L[0].frac, 0.505, LUGAR_M / s.pancadas.voltaMedidaM), JSON.stringify(L));
  t('item 7: pancadas da última volta no mapa (x/y/g)', s.pancadas.ultima.length === 1 && s.pancadas.ultima[0].x != null);
  // consistência: esperado DERIVADO das voltas que o próprio cérebro fechou
  const ts = s.voltas.map(v => v.tempoS), m = ts.reduce((a, b) => a + b, 0) / ts.length;
  const dp = Math.sqrt(ts.reduce((a, b) => a + (b - m) ** 2, 0) / ts.length);
  const fora = s.voltas.reduce((a, v) => (Math.abs(v.tempoS - m) > Math.abs(a.tempoS - m) ? v : a));
  const k = s.consistencia;
  t('item 7: consistência = média, desvio e amplitude das voltas fechadas',
    k && k.nVoltas === 3 && perto(k.mediaS, m, 0.001) && perto(k.desvioS, dp, 0.001)
      && perto(k.amplitudeS, Math.max(...ts) - Math.min(...ts), 0.001), JSON.stringify(k));
  t('item 7: volta mais longe da média e desvio por setor', k && k.voltaMaisFora.n === fora.n
    && perto(k.voltaMaisFora.difS, fora.tempoS - m, 0.001) && k.desvioSetoresS.length === 3 && k.desvioSetoresS.every(x => x != null));
}
// controles do item 7: G vertical abaixo do limite / sem gVert → 0 pancadas; 2 batidas separadas → 2; 1 volta → sem consistência
{
  const c0 = criarCerebroGpsTv({ marcoChegada: MARCO, projetar });
  rodar(c0, [60, 58], { extra: () => ({ gVert: PANCADA_G - 0.001 }) });
  const c1 = criarCerebroGpsTv({ marcoChegada: MARCO, projetar });
  rodar(c1, [60, 58]);
  const c2 = criarCerebroGpsTv({ marcoChegada: MARCO, projetar });
  rodar(c2, [60], { extra: (tw, fr, v) => ({ gVert: v === 1 && ((fr > 0.3 && fr < 0.31) || (fr > 0.32 && fr < 0.33)) ? 0.5 : 0 }) });
  t('controle item 7: abaixo do limite e sem gVert = 0 pancadas', c0.snapshot().pancadas.total === 0 && c1.snapshot().pancadas.total === 0);
  t('controle item 7: 2 batidas separadas = 2 pancadas', c2.snapshot().voltas[0].pancadas === 2, c2.snapshot().voltas[0].pancadas);
  t('controle item 7: 1 volta fechada = sem consistência (null)', c2.snapshot().consistencia === null);
  const fonte = ler('web/command-box/cerebro/cerebro-gps-tv.js').replace(/\/\/.*$/gm, '');
  t('item 7: sem regra de corte inventada (107%) no cérebro', !/1\.07|107/.test(fonte));
}
// 3b2) ERRO 7 (07/11) — «mesmo lugar» de pancada é em METROS (LUGAR_M), convertido pela volta MEDIDA, não fração fixa.
// Antes: LUGAR_FRAC 0,006 com «±13 m em 2,1 km»; em Brasília (5.476 m) valia ±33 m. Dois mundos de tamanhos diferentes:
// a régua em metros dá a mesma resposta nos dois; a fração fixa erra um de cada lado (CONTROLE = a versão anterior reprova).
{
  // régua independente: perímetro pela haversine (raio médio da Terra), não pela conta do cérebro
  const hav = (a, b) => { const R = 6371008.8, r = Math.PI / 180, dLa = (b.lat - a.lat) * r, dLo = (b.lng - a.lng) * r;
    const h = Math.sin(dLa / 2) ** 2 + Math.cos(a.lat * r) * Math.cos(b.lat * r) * Math.sin(dLo / 2) ** 2; return 2 * R * Math.asin(Math.sqrt(h)); };
  const noCirculo = (R, fr) => ({ lat: C.lat + R * Math.sin(2 * Math.PI * fr), lng: C.lng + R * Math.cos(2 * Math.PI * fr) });
  const perimetro = (R) => { let m = 0; for (let i = 0; i < 20000; i++) m += hav(noCirculo(R, i / 20000), noCirculo(R, (i + 1) / 20000)); return m; };
  /** 3 voltas num círculo de raio R (graus), ~1 m entre pontos a 25 Hz; pancada curta nas voltas 1 e 2 separadas por `sepM`. */
  function mundo(R, sepM, criar = (o) => criarCerebroGpsTv(o)) {
    const per = perimetro(R), marco = { a_gps: { lat: C.lat, lng: C.lng + R * 0.75 }, b_gps: { lat: C.lat, lng: C.lng + R * 1.25 } };
    const c = criar({ marcoChegada: marco, projetar });
    const passo = 1 / Math.round(per);            // ~1 m por ponto
    const centro = { 1: 0.40, 2: 0.40 + sepM / per };
    let tw = 1_000_000;
    const manda = (fr, v) => { tw += 40; const p = noCirculo(R, fr);
      const bate = centro[v] != null && Math.abs(fr - centro[v]) < passo * 1.5 ? 0.5 : 0.02;
      c.feedGps({ ...p, kmh: 90, fix: 3, accM: 0.4, tWall: tw, source: 'racebox', gVert: bate }); };
    for (let fr = 0.97; fr < 1; fr += passo) manda(fr, 0);
    for (let v = 1; v <= 3; v++) for (let i = 1; i <= Math.round(per); i++) manda((i * passo) % 1 + 1e-7, v);
    for (let i = 1; i <= 30; i++) manda(i * passo, 4);
    return { s: c.snapshot(), per };
  }
  const G = 0.008, P = 0.002;   // ~5,4 km (o tamanho de Brasília) e ~1,4 km
  const g20 = mundo(G, 20), g10 = mundo(G, 10), p10 = mundo(P, 10), p20 = mundo(P, 20);
  t('erro 7: a volta medida pelo cérebro bate com o perímetro (régua independente, ±1%)',
    [g20, p10].every(m => m.s.voltas.length === 3 && perto(m.s.pancadas.voltaMedidaM, m.per, m.per * 0.01)),
    JSON.stringify([g20, p10].map(m => [m.s.voltas.length, m.s.pancadas.voltaMedidaM, Math.round(m.per)])));
  t('erro 7: o pacote diz a régua (lugarM = ' + LUGAR_M + ' m)', g20.s.pancadas.lugarM === LUGAR_M && LUGAR_M === 13);
  t('erro 7: pista de ~5,4 km, pancadas a 10 m nas voltas 1 e 2 = MESMO lugar', g10.s.pancadas.lugaresRepetidos.length === 1
    && g10.s.pancadas.lugaresRepetidos[0].voltas.join() === '1,2', JSON.stringify(g10.s.pancadas.lugaresRepetidos));
  t('erro 7 CONTROLE: pista de ~5,4 km, a 20 m = lugares DIFERENTES (fração fixa 0,006 = ±33 m juntava)',
    g20.s.pancadas.total === 2 && g20.s.pancadas.lugaresRepetidos.length === 0, JSON.stringify(g20.s.pancadas));
  t('erro 7: pista de ~1,4 km, a 10 m = MESMO lugar (fração fixa 0,006 = ±8 m separava)',
    p10.s.pancadas.total === 2 && p10.s.pancadas.lugaresRepetidos.length === 1, JSON.stringify(p10.s.pancadas.lugaresRepetidos));
  t('erro 7 CONTROLE: pista de ~1,4 km, a 20 m = lugares DIFERENTES', p20.s.pancadas.lugaresRepetidos.length === 0,
    JSON.stringify(p20.s.pancadas.lugaresRepetidos));
  // sem volta medida (nenhuma volta fechada) não se compara lugar — nem com 2 pancadas
  const so1 = criarCerebroGpsTv({ marcoChegada: MARCO, projetar });
  rodar(so1, [], { extra: (tw, fr) => ({ gVert: fr > 0.95 ? 0.5 : 0 }) });
  t('erro 7: sem volta fechada = volta medida null e nenhum lugar repetido', so1.snapshot().pancadas.voltaMedidaM === null
    && so1.snapshot().pancadas.lugaresRepetidos.length === 0, JSON.stringify(so1.snapshot().pancadas));
  const fonte7 = ler('web/command-box/cerebro/cerebro-gps-tv.js');
  t('erro 7: nenhuma fração fixa de «mesmo lugar» no cérebro (LUGAR_FRAC saiu)', !/LUGAR_FRAC/.test(fonte7) && /export const LUGAR_M = 13;/.test(fonte7));
}
// 3c) Item 7 na gravação REAL de 27/10 (rua, 7.345 leituras; recorte só de gz/km/h): o cérebro conta as
// MESMAS pancadas que a régua independente da análise (capacidade.py: borda de subida de |gz−1| > 0,15).
{
  const r = JSON.parse(ler('web/command-box/fixtures/gz-rua-2026-10-27.json'));
  let esperado = 0;
  for (let i = 1; i < r.gz.length; i++) if (Math.abs(r.gz[i] - 1) > PANCADA_G && Math.abs(r.gz[i - 1] - 1) <= PANCADA_G) esperado++;
  const c = criarCerebroGpsTv({ marcoChegada: MARCO, projetar });
  r.gz.forEach((gz, i) => c.feedGps(ponto(0.25, 1_000_000 + i * 40, { kmh: r.kmh[i], gVert: gz - 1 })));
  const s = c.snapshot();
  t('real 27/10: pancadas do cérebro = régua da análise', r.gz.length === r._meta.n && esperado > 0 && s.pancadas.total === esperado,
    s.pancadas.total + ' × ' + esperado);
  const sem = criarCerebroGpsTv({ marcoChegada: MARCO, projetar });
  r.gz.forEach((gz, i) => sem.feedGps(ponto(0.25, 1_000_000 + i * 40, { kmh: r.kmh[i] })));
  t('controle real 27/10: mesma gravação sem gVert = 0 pancadas', sem.snapshot().pancadas.total === 0);
}

// 3d) Item 8 — troca de marcha pelo G (provável). Régua = capacidade2.py da análise de 27/10, copiada
// em LOTE aqui (zero = média do gx parado; G curto = média de 3; mesma busca); o detector em FLUXO
// da casa troca-marcha-g.js tem de achar as MESMAS trocas. Análise em Python deu: 2 trocas,
// 163,4 s/33 km/h e 235,2 s/26 km/h (".claude-exec/analise-gps-20261027/capacidade2.txt").
{
  const r = JSON.parse(ler('web/command-box/fixtures/gz-rua-2026-10-27.json'));
  const n = r.gx.length;
  const parado = r.kmh.map((v, i) => (v < 0.5 ? i : -1)).filter(i => i >= 0);
  const z0 = parado.reduce((s, i) => s + r.gx[i], 0) / parado.length;
  const gx = r.gx.map(v => v - z0);
  const med1 = (i) => { const sl = gx.slice(Math.max(0, i - 1), i + 2); return sl.reduce((a, b) => a + b, 0) / sl.length; };
  const gl1 = gx.map((_, i) => med1(i));
  const lote = [];
  for (let i = 10; i < n - 25;) {
    const antes = gl1.slice(i - 8, i).reduce((a, b) => a + b, 0) / 8;
    if (antes > 0.08 && r.kmh[i] > 12 && gl1[i] < antes * 0.35) {
      let k = null;
      for (let j = i + 1; j < Math.min(n, i + 20); j++) if (gl1[j] > antes * 0.6) { k = j; break; }
      if (k && (r.t[k] - r.t[i]) / 1000 >= 0.12 && (r.t[k] - r.t[i]) / 1000 <= 0.8) { lote.push({ t: r.t[i], kmh: r.kmh[i] }); i = k + 10; continue; }
    }
    i++;
  }
  t('real 27/10 (régua em lote): 2 trocas em 163,4 s/33 km/h e 235,2 s/26 km/h, igual à análise em Python',
    r.t.length === n && r.kmh.length === n && lote.length === 2
    && perto(lote[0].t / 1000, 163.4, 0.05) && Math.round(lote[0].kmh) === 33
    && perto(lote[1].t / 1000, 235.2, 0.05) && Math.round(lote[1].kmh) === 26, JSON.stringify(lote));
  const det = criarDetectorTrocaMarcha();
  const fluxo = [];
  for (let i = 0; i < n; i++) fluxo.push(...det.ler({ t: r.t[i], gLong: gx[i], kmh: r.kmh[i] }));
  t('real 27/10: detector em fluxo = régua em lote (mesmos instantes)', fluxo.length === lote.length
    && fluxo.every((f, i) => f.t === lote[i].t && f.provavel === true), JSON.stringify(fluxo));
  const c = criarCerebroGpsTv({ marcoChegada: MARCO, projetar });
  for (let i = 0; i < n; i++) c.feedGps(ponto(0.25, 1_000_000 + r.t[i], { kmh: r.kmh[i], gLong: gx[i], gLat: 0, zeroOk: true }));
  const sc = c.snapshot();
  t('real 27/10: cérebro da TV conta as 2 trocas, marcadas "provável"', sc.trocas.total === 2 && sc.trocas.provavel === true
    && sc.trocas.volta.length === 2 && sc.trocas.volta.every(x => x.buracoS >= 0.12 && x.buracoS <= 0.8), JSON.stringify(sc.trocas));
  const sz = criarCerebroGpsTv({ marcoChegada: MARCO, projetar });
  for (let i = 0; i < n; i++) sz.feedGps(ponto(0.25, 1_000_000 + r.t[i], { kmh: r.kmh[i], gLong: gx[i], gLat: 0, zeroOk: false }));
  t('controle real 27/10: mesmo G sem zero do box = 0 trocas', sz.snapshot().trocas.total === 0);
}
// sintético: G 0,20 constante a 80 km/h com um buraco de G ≈0 de `dur` s → só o buraco de 0,12–0,8 s conta
{
  const buraco = (dur, gBuraco = 0) => {
    const d = criarDetectorTrocaMarcha(); const out = [];
    for (let i = 0; i < 200; i++) { const ts = i * 40; const g = ts >= 3000 && ts < 3000 + dur * 1000 ? gBuraco : 0.2;
      out.push(...d.ler({ t: ts, gLong: g, kmh: 80 })); }
    return out;
  };
  t('buraco de 0,3 s = 1 troca', buraco(0.3).length === 1, JSON.stringify(buraco(0.3)));
  t('controle: buraco de 1,2 s (embalo, não troca) = 0', buraco(1.2).length === 0);
  t('controle: buraco de 0,08 s (ruído) = 0', buraco(0.08).length === 0);
  t('controle: G que só cai para 60% (sem buraco) = 0', buraco(0.3, 0.12).length === 0);
  const parado = criarDetectorTrocaMarcha(); let np = 0;
  for (let i = 0; i < 200; i++) { const ts = i * 40; np += parado.ler({ t: ts, gLong: ts >= 3000 && ts < 3300 ? 0 : 0.2, kmh: 8 }).length; }
  t('controle: mesmo buraco a 8 km/h (abaixo de 12) = 0', np === 0);
  // a 10 Hz (RaceBox caindo de taxa) 1,2 s cabe nas 20 leituras da busca: quem barra a borda é o teto de
  // 0,8 s. LIMITE do critério da análise (copiado fiel): a cauda do buraco longo ainda passa com 0,7 s.
  const d10 = criarDetectorTrocaMarcha(); const a10 = [];
  const d10b = criarDetectorTrocaMarcha(); let n10ok = 0;
  for (let i = 0; i < 120; i++) { const ts = i * 100;
    a10.push(...d10.ler({ t: ts, gLong: ts >= 3000 && ts < 4200 ? 0 : 0.2, kmh: 80 }));
    n10ok += d10b.ler({ t: ts, gLong: ts >= 3000 && ts < 3400 ? 0 : 0.2, kmh: 80 }).length; }
  t('controle: a 10 Hz, nenhuma troca aceita passa de 0,8 s (borda do buraco de 1,2 s recusada); buraco de 0,4 s = 1',
    a10.length <= 1 && a10.every(x => x.buracoS <= 0.8 && x.t > 3000) && n10ok === 1, JSON.stringify(a10) + ' / ' + n10ok);
  // leitura sem G no meio (zero do box perdido) zera o histórico: o G de ANTES do vão não vale para depois
  const dv = criarDetectorTrocaMarcha(); let nv = 0;
  for (let i = 0; i < 200; i++) { const ts = i * 40;
    const g = ts < 2000 ? 0.2 : ts < 3000 ? null : ts < 3300 ? 0 : 0.2;
    nv += dv.ler({ t: ts, gLong: g, kmh: 80 }).length; }
  t('controle: vão sem G seguido de G baixo não vira troca (histórico zerado)', nv === 0, nv);
}
// troca logo antes da chegada: o detector confirma ~1 s depois, com a volta já fechada → conta na volta da queda
{
  const c = criarCerebroGpsTv({ marcoChegada: MARCO, projetar });
  rodar(c, [60, 60, 60], { extra: (tw, fr, v) => ({ gLong: v === 2 && fr > 0.99 && fr < 0.995 ? 0 : 0.2, gLat: 0, zeroOk: true }) });
  const s = c.snapshot();
  t('troca que confirma depois da chegada conta na volta 2 (e só nela)', s.voltas.length === 3
    && s.voltas[0].trocas === 0 && s.voltas[1].trocas === 1 && s.voltas[2].trocas === 0
    && s.voltas[1].trocaBuracoMedioS >= 0.12 && s.voltas[1].trocaBuracoMedioS <= 0.8 && s.trocas.total === 1,
    JSON.stringify(s.voltas.map(v => [v.trocas, v.trocaBuracoMedioS])));
  t('mapa da última volta fechada (a 3) não herda a troca da volta 2', s.trocas.ultima.length === 0);
}

// 3e) Item 9 — traseira saiu pelo giro (provável). Curva firme a 80 km/h com G lateral 0,8: o giro que a
// curva explica é gLat×g÷v ≈ 20 °/s. Aparelho montado "de cabeça para baixo" (giro com sinal −1): o
// detector tem de APRENDER o sinal e só julgar depois. Saída = giro 60% acima do esperado (≈ +12 °/s).
{
  const ESP = giroEsperadoDps(0.8, 80);
  t('física: giro esperado a 80 km/h com 0,8 G ≈ 20,2 °/s', perto(ESP, 20.2, 0.1), ESP);
  // anda `ms` de curva a 25 Hz; `giro(ts)` devolve o fator sobre o esperado (1 = curva limpa) ou null (sem giro)
  const curva = ({ ms = 8000, montagem = -1, kmh = () => 80, gLat = 0.8, giro = () => 1 } = {}) => {
    const d = criarDetectorTraseira(); const out = [];
    for (let ts = 0; ts < ms; ts += 40) {
      const f = giro(ts); const k = kmh(ts); const gl = typeof gLat === 'function' ? gLat(ts) : gLat;
      out.push(...d.ler({ t: ts, giroZ: f == null ? null : montagem * f * giroEsperadoDps(gl, k), gLat: gl, kmh: k }));
    }
    return { d, out };
  };
  const janela = (de, dur, fator = 1.6) => (ts) => (ts >= de && ts < de + dur ? fator : 1);
  const est = curva();
  t('sinal do giro aprendido = −1 (aparelho invertido) depois de 2 s de curva', est.d.sinal() === -1 && est.d.aprendido() >= APRENDER_MIN, est.d.sinal());
  t('curva estável de 8 s = 0 saídas', est.out.length === 0, JSON.stringify(est.out));
  const s04 = curva({ giro: janela(5000, 400) }).out;
  t('saída de 0,4 s com giro 60% acima = 1, "provável", excesso ≈ 12 °/s',
    s04.length === 1 && s04[0].provavel === true && s04[0].t === 5000 && s04[0].duracaoMs >= 320 && s04[0].duracaoMs <= 400
    && perto(s04[0].excessoDps, 0.6 * ESP, 0.2), JSON.stringify(s04));
  t('montagem normal (sinal +1) acha a mesma saída', curva({ montagem: 1, giro: janela(5000, 400) }).out.length === 1);
  t('controle: a mesma saída ANTES de aprender o sinal (1 s de curva) = 0', curva({ giro: janela(1000, 400) }).out.length === 0);
  t('controle: saída de 0,12 s (ruído) = 0', curva({ giro: janela(5000, 120) }).out.length === 0);
  // folga de 30%: curva fechada a 40 km/h com 1,2 G (≈ 61 °/s esperado) — 20% acima já passa de 5 °/s
  t('controle: giro só 20% acima (≈ +12 °/s, dentro da folga de 30%) = 0; 40% acima = 1',
    curva({ kmh: () => 40, gLat: 1.2, giro: janela(5000, 400, 1.2) }).out.length === 0
    && curva({ kmh: () => 40, gLat: 1.2, giro: janela(5000, 400, 1.4) }).out.length === 1);
  t('controle: a mesma saída a 20 km/h (abaixo de 30) = 0',
    curva({ kmh: (ts) => (ts >= 4500 && ts < 6000 ? 20 : 80), giro: janela(5000, 400) }).out.length === 0);
  // depois de aprender a 0,8 G, o G lateral cai na janela da saída
  const gCai = (gl) => (ts) => (ts >= 4500 && ts < 6000 ? gl : 0.8);
  t('controle: curva leve (0,25 G → 6 °/s esperado) com 60% acima = 0 (excesso < 5 °/s); com 2× = 1',
    curva({ gLat: gCai(0.25), giro: janela(5000, 400) }).out.length === 0
    && curva({ gLat: gCai(0.25), giro: janela(5000, 400, 2) }).out.length === 1);
  t('controle: quase reta (0,15 G, abaixo de 0,2) com giro 4× = 0; a 0,25 G com 4× = 1',
    curva({ gLat: gCai(0.15), giro: janela(5000, 400, 4) }).out.length === 0
    && curva({ gLat: gCai(0.25), giro: janela(5000, 400, 4) }).out.length === 1);
  t('controle: giro no sentido OPOSTO à curva = 0', curva({ giro: janela(5000, 400, -1.6) }).out.length === 0);
  const semGiro = curva({ giro: () => null });
  t('controle: sem giro = 0 saídas e sinal não aprendido', semGiro.out.length === 0 && semGiro.d.sinal() === 0);
  t('controle: vão sem giro no meio não emenda duas metades curtas (0,16 s + 0,16 s = 0)',
    curva({ giro: (ts) => (ts >= 5160 && ts < 5240 ? null : janela(5000, 400)(ts)) }).out.length === 0);
}
// cérebro da TV: saída que começa antes da chegada e só fecha depois conta na volta em que COMEÇOU
{
  const gl = 0.8, giro = (fator) => -fator * giroEsperadoDps(gl, 80);
  const saida = (v, fr) => (v === 2 && fr > 0.99) || (v === 3 && fr < 0.003);
  const montar = (extra) => { const c = criarCerebroGpsTv({ marcoChegada: MARCO, projetar }); rodar(c, [60, 60, 60], { extra }); return c.snapshot(); };
  const s = montar((tw, fr, v) => ({ gLat: gl, gLong: 0, zeroOk: true, giroZ: giro(saida(v, fr) ? 1.6 : 1) }));
  t('cérebro: traseira atravessando a chegada conta na volta 2 (e só nela)', s.voltas.length === 3
    && s.voltas.map(v => v.traseira).join() === '0,1,0' && perto(s.voltas[1].traseiraMaxDps, 0.6 * giroEsperadoDps(gl, 80), 0.3)
    && s.traseira.total === 1, JSON.stringify(s.voltas.map(v => [v.traseira, v.traseiraMaxDps])));
  t('cérebro: pacote marca "provável", "a conferir", tem giro e sinal aprendido',
    s.traseira.provavel === true && s.traseira.aConferir === true && s.traseira.temGiro === true && s.traseira.sinalAprendido === true);
  t('cérebro: mapa da última volta fechada (a 3) não herda a saída da volta 2', s.traseira.ultima.length === 0);
  const sz = montar((tw, fr, v) => ({ gLat: gl, gLong: 0, zeroOk: false, giroZ: giro(saida(v, fr) ? 1.6 : 1) }));
  t('controle cérebro: mesmo giro sem zero do box = 0 saídas', sz.traseira.total === 0 && sz.voltas.every(v => v.traseira === 0));
  const sg = montar(() => ({ gLat: gl, gLong: 0, zeroOk: true }));
  t('controle cérebro: gravação sem giroZ (como a de 27/10) = temGiro falso e 0 saídas',
    sg.traseira.temGiro === false && sg.traseira.total === 0);
}

// 3f) Voltas descartadas da linha do trecho e de "a última perdeu" (Flávio 28/10, painel p1fast-mapa-tv-2045):
// a 1ª depois de uma parada (aquecimento), a que tem a parada dentro e a que fecha logo antes de uma parada
// que começa antes de RESFRIA_FRAC da volta seguinte (resfriamento, box depois da linha). Quem marca é a parada.
{
  // cada passo = [fração inicial, fração final (pode passar de 1), segundos, km/h]; km/h 0 = parado no lugar
  const sessao = (passos) => {
    const c = criarCerebroGpsTv({ marcoChegada: MARCO, projetar }); let tw = 1_000_000;
    for (const [de, ate, seg, kmh] of passos) {
      const n = Math.round(seg * 25);
      for (let i = 1; i <= n; i++) { tw += 40; const fr = (de + (ate - de) * i / n) % 1; c.feedGps(ponto(fr + 1e-6, tw, { kmh })); }
    }
    return c.snapshot();
  };
  const motivos = (s) => s.voltas.map(v => v.descarte);
  t('constantes da parada: abaixo de 5 km/h por 20 s; resfriamento antes de 1/4 da volta seguinte',
    PARADO_KMH === 5 && PARADA_S === 20 && RESFRIA_FRAC === 0.25);
  // box ANTES da linha (como Brasília em 21/06: parado a 0,4% da chegada): a volta de entrada nunca fecha
  const a = sessao([[0.996, 0.996, 30, 0], [0.996, 1, 0.2, 40], [0, 1, 70, 80], [0, 1, 60, 80], [0, 1, 61, 80], [0, 0.95, 55, 80], [0.95, 0.95, 30, 0]]);
  t('box antes da linha: 1ª volta = aquecimento, as outras valem', JSON.stringify(motivos(a)) === JSON.stringify(['aquecimento', null, null]), JSON.stringify(motivos(a)));
  t('controle: parada a 95% da volta NÃO descarta a volta anterior (ela foi lançada)', a.trechos.validas.ultimaN === 3, a.trechos.validas.ultimaN);
  t('lista de descartadas no pacote', JSON.stringify(a.trechos.validas.descartadas) === JSON.stringify([{ n: 1, motivo: 'aquecimento' }]));
  // box DEPOIS da linha (o carro já entra andando: a 1ª volta vale): a volta de resfriamento fecha e o carro para logo depois da chegada; sai de novo e volta à pista
  const b = sessao([[0.5, 1, 30, 80], [0, 1, 62, 80], [0, 1, 60, 80], [0, 1, 75, 80], [0, 0.05, 4, 40], [0.05, 0.05, 30, 0],
    [0.05, 1, 60, 80], [0, 1, 66, 80], [0, 1, 61, 80], [0, 0.3, 18, 80]]);
  t('box depois da linha: resfriamento, a volta com a parada e a 1ª depois dela saem; o resto vale',
    JSON.stringify(motivos(b)) === JSON.stringify([null, null, 'resfriamento', 'parada', 'aquecimento', null]), JSON.stringify(motivos(b)));
  t('última que vale = a 6ª (não a de aquecimento nem a de resfriamento)', b.trechos.validas.ultimaN === 6, b.trechos.validas.ultimaN);
  // controle: lentidão abaixo de 5 km/h por 10 s (menos que a parada) não descarta nada
  const c = sessao([[0.5, 1, 30, 80], [0, 0.4, 24, 80], [0.4, 0.401, 10, 3], [0.401, 1, 36, 80], [0, 1, 60, 80], [0, 0.2, 12, 80]]);
  t('controle: 10 s devagar não é parada — nenhuma volta descartada', JSON.stringify(motivos(c)) === JSON.stringify([null, null]), JSON.stringify(motivos(c)));
  // erro 2 (07/11): melhor volta, referência e consistência só com as voltas que valem (1, 2 e 6: 62, 60 e 61 s);
  // controle: com todas as voltas a consistência contaria 6 (a régua velha de 28/10)
  t('melhor volta, referência e consistência só com as voltas que valem (1, 2 e 6)',
    b.melhorVolta && b.melhorVolta.n === 2 && b.referencia && b.referencia.n === 2 && b.voltas.length === 6 && b.consistencia
      && b.consistencia.nVoltas === 3 && b.consistencia.mediaS === 61 && b.ultimaValidaN === 6, JSON.stringify(b.consistencia));
  t('controle: com todas as voltas a consistência seria de 6 (régua velha) — aqui não é', !!b.consistencia && b.consistencia.nVoltas !== b.voltas.length);
  // gravação REAL de 21/06 (a mesma da TV, km/h ÷ 3,6): a 1ª volta (3:14,95) é a de aquecimento e o "perdeu
  // CURVA 01 +1,38" que a TV mostrava vinha dela; com uma só volta que vale não há perda a mostrar
  const j = JSON.parse(ler('web/command-box/fixtures/replay-hoje-2026-06-21.json'));
  const r = criarCerebroGpsTv();
  for (const p of j.amostras) if (p.tipo === 'gps') r.feedGps(typeof p.kmh === 'number' ? { ...p, kmh: p.kmh / 3.6 } : p);
  const sr = r.snapshot();
  t('21/06: volta 1 = aquecimento, volta 2 vale', JSON.stringify(motivos(sr)) === JSON.stringify(['aquecimento', null]), JSON.stringify(motivos(sr)));
  // erro 2 (07/11): o "perdeu" da TV (trechos.perdasUltima) também é só das voltas que valem — um número só.
  // PISTA ÚNICA (07/11/2026, entrada 25 m antes da freada mais cedo): contando a volta de aquecimento, o único trecho em que
  // ela "ganha" da volta 2 é a CURVA DA BRUXA (+0,112 na linha antiga; +0,106 na linha do desenho finalizado pelo Flávio, 07/11 — a fronteira dos trechos se projeta na linha nova); no cadastro de 27/05 era a CURVA 01 +1,379 (falso
  // ganho da entrada antiga). Controle: com a volta de aquecimento junto HÁ perda a mostrar; sem ela, nenhuma.
  const perdasTodas = sr.trechos.lista.map((x, i) => ({ nome: x.nome,
    difS: Math.round((sr.voltas[1].trechos[i].tempoS - sr.voltas[0].trechos[i].tempoS) * 1000) / 1000 })).filter(x => x.difS > 0);
  t('21/06: "perdeu" sem a volta de aquecimento = nenhuma, nos dois campos', sr.trechos.validas.perdasUltima.length === 0
    && sr.trechos.perdasUltima.length === 0, JSON.stringify(sr.trechos.perdasUltima));
  t('controle: com a volta de aquecimento junto, só a CURVA DA BRUXA mostraria perda, +0,106 (V2 − V1, conta à mão; CURVA 01 +1,379 no cadastro de 27/05)',
    perdasTodas.length === 1 && perdasTodas[0].nome === 'CURVA DA BRUXA' && Math.abs(perdasTodas[0].difS - 0.106) <= 0.002, JSON.stringify(perdasTodas));
  t('21/06: melhor de cada trecho = o da volta 2', sr.trechos.validas.melhoresS.every((m, i) => m === sr.voltas[1].trechos[i].tempoS));
  // "ideal pelos trechos" (rodapé do quadro de curvas) = soma dos melhores das voltas que valem
  const somaV2 = Math.round(sr.voltas[1].trechos.reduce((x, m) => x + m.tempoS, 0) * 1000) / 1000;
  t('21/06: ideal pelos trechos que valem = soma dos trechos da volta 2', sr.trechos.validas.voltaIdealS === somaV2,
    sr.trechos.validas.voltaIdealS + ' x ' + somaV2);
  // erro 2 (07/11): ideal da TV = ideal das voltas que valem = o da referência (um número só)
  const idealTodas = Math.round(sr.voltas[0].trechos.reduce((x, m, i) => x + Math.min(m.tempoS, sr.voltas[1].trechos[i].tempoS), 0) * 1000) / 1000;
  t('21/06: ideal da TV = ideal das voltas que valem = ideal da referência', sr.trechos.voltaIdealS === sr.trechos.validas.voltaIdealS
    && !!sr.referencia && sr.referencia.idealS === sr.trechos.voltaIdealS && sr.referencia.idealComo === 'trechos', sr.trechos.voltaIdealS + ' x ' + sr.trechos.validas.voltaIdealS);
  t('controle: o ideal com todas as voltas (aquecimento junto, conta à mão) é outro número', idealTodas < sr.trechos.voltaIdealS,
    idealTodas + ' x ' + sr.trechos.voltaIdealS);
  t('controle: sem trechos no circuito o ideal é nulo, nunca zero', a.trechos.lista.length === 0 && a.trechos.validas.voltaIdealS === null,
    a.trechos.lista.length + ' trechos, ideal ' + a.trechos.validas.voltaIdealS);
}
t('TV: linha do trecho e "perdeu" leem só as voltas que valem (s.trechos.validas)',
  /function linhasTrechos\(s\)[\s\S]*?var va = tr && tr\.validas;[\s\S]*?va\.ultimaTrechos[\s\S]*?va\.melhoresS[\s\S]*?va\.perdasUltima/.test(ler('_design-reference/mockup-command-box-vista-piloto.html')));

// 3g) Erro 3 (07/11, comissao/06-critico.md §5): BURACO DE SINAL EM CIMA DA LINHA DE CHEGADA. O detector carimba a volta
// com o 1º ponto depois da linha; buraco ali empurra a hora do cruzamento — a volta que fecha ganha tempo e a que abre
// perde (falsa «nova melhor»). Prova na gravação REAL de 31/10 (V1 162,586 · V2 158,672 · V3 157,341 melhor · V4 box):
// tiro os pontos de 0,3 s antes a 1,0 s depois da linha V2→V3. Conta à mão do que tem de sair: V2 e V3 fora da referência,
// a V2 vale até o penúltimo trecho, a V3 do 2º em diante.
{
  const partes = JSON.parse(gunzipSync(readFileSync(new URL('../web/command-box/fixtures/volta-sozinha-2026-10-31/sessao-2026-10-31T14-19-34-408.json.gz', import.meta.url))).toString('utf8'));
  const linhas = [];
  for (const r of [...partes].sort((a, b) => a.parte - b.parte)) {
    if (!r || r.parte === 0) continue;
    const a = typeof r.amostras === 'string' ? JSON.parse(r.amostras) : r.amostras;
    if (Array.isArray(a)) linhas.push(...a);
  }
  const pts = linhas.filter(l => (l.Tipo ?? l.tipo) === 'gps' && l.Dados).map(l => ({ lat: l.Dados.lat, lng: l.Dados.lon ?? l.Dados.lng,
    kmh: l.Dados.kmh, fix: l.Dados.fix, accM: l.Dados.hacc, tWall: l.TWall, source: 'racebox' }))
    .filter(p => Number.isFinite(p.lat) && Number.isFinite(p.lng) && Number.isFinite(p.tWall)).sort((a, b) => a.tWall - b.tWall);
  const fim = pts[pts.length - 1].tWall + SEM_DADO_MS + 1;
  const rodarSem = (de, ate) => { const c = criarCerebroGpsTv(); for (const p of pts) if (!(p.tWall >= de && p.tWall < ate)) c.feedGps(p); return c.snapshot(fim); };
  const s0 = rodarSem(0, 0);
  const v0 = s0.voltas, nT = s0.trechos.lista.length;
  const linha = v0[2] && v0[2].inicioT;   // cruzamento V2→V3 sem buraco
  t('erro 3: constantes — buraco na linha acima de 250 ms; motivo «sinal falhou»',
    GPS.BURACO_LINHA_MS === 250 && GPS.MOTIVO_SINAL === 'sinal falhou', [GPS.BURACO_LINHA_MS, GPS.MOTIVO_SINAL]);
  t('erro 3: sem buraco, 31/10 = 4 voltas, V3 157,341 é a melhor, nenhuma «sinal falhou», 15 trechos',
    v0.length === 4 && s0.referencia.n === 3 && s0.referencia.tempoS === 157.341 && v0.every(v => v.descarte !== 'sinal falhou') && nT === 15,
    v0.map(v => v.n + ':' + v.tempoS + ':' + v.descarte));
  const s1 = rodarSem(linha - 300, linha + 1000);
  const v1 = s1.voltas;
  // o fenômeno existe na gravação (a régua enxerga o dano): V2 mais longa e V3 mais curta que a melhor real
  t('erro 3: o buraco empurra a hora da linha — V2 fica > 159 s e V3 < 156,5 s (seria «nova melhor» falsa)',
    v1.length === 4 && v1[1].tempoS > 159 && v1[2].tempoS < 156.5, v1.map(v => v.n + ':' + v.tempoS));
  t('erro 3: V2 e V3 marcadas «sinal falhou», com o buraco (> 0,25 s) no fim da V2 e no início da V3',
    v1[1].descarte === 'sinal falhou' && v1[2].descarte === 'sinal falhou' && v1[1].buracoFimS > 0.25 && v1[1].buracoFimS === v1[2].buracoIniS
      && v1[1].buracoIniS == null && v1[2].buracoFimS == null, v1.map(v => [v.n, v.descarte, v.buracoIniS, v.buracoFimS]));
  t('erro 3: V1 segue valendo e V4 segue de box (resfriamento)', !v1[0].descarte && v1[3].descarte === 'resfriamento', v1.map(v => v.descarte));
  t('erro 3: a falsa melhor NÃO vira referência — melhor volta = V1 (a única limpa), Δ só das válidas',
    s1.referencia.n === 1 && s1.melhorVolta.n === 1 && s1.ultimaValidaN === 1 && s1.deltaUltimaS === 0
      && s1.referencia.fora.some(f => f.n === 3 && f.motivo === 'sinal falhou' && f.buracoS > 0.25), JSON.stringify(s1.referencia.fora));
  t('erro 3: validade por trecho — V2 vale 0..13 (perde o trecho que acaba na linha), V3 vale 1..14 (perde o que começa nela)',
    v1[1].trechosDesde === 0 && v1[1].trechosValem === nT - 1 && v1[2].trechosDesde === 1 && v1[2].trechosValem === nT
      && GPS.trechoVale(v1[1], nT - 2) && !GPS.trechoVale(v1[1], nT - 1) && !GPS.trechoVale(v1[2], 0) && GPS.trechoVale(v1[2], 1),
    v1.map(v => [v.n, v.trechosDesde, v.trechosValem]));
  // conta à mão da melhor passagem de cada trecho: V1 todos; V2 0..13; V3 1..14; V4 os do resfriamento (iguais ao sem buraco)
  const valeMao = [[0, nT], [0, nT - 1], [1, nT], [0, v0[3].trechosValem]];
  const refMao = s1.trechos.lista.map((_, i) => {
    let m = null;
    v1.forEach((v, k) => { if (i >= valeMao[k][0] && i < valeMao[k][1]) { const x = v.trechos[i].tempoS; if (m == null || x < m.tempoS) m = { n: v.n, tempoS: x }; } });
    return m;
  });
  const idealMao = Math.round(refMao.reduce((a, r) => a + r.tempoS, 0) * 1000) / 1000;
  t('erro 3: melhor passagem de cada trecho e ideal = conta à mão (sem o trecho da linha de V2 e V3)',
    JSON.stringify(s1.referencia.trechos) === JSON.stringify(refMao) && s1.referencia.idealS === idealMao && s1.referencia.idealComo === 'trechos',
    [s1.referencia.idealS, idealMao]);
  t('controle: com o trecho da linha de V3 junto, a ideal seria menor (o buraco «ganhava» tempo na Reta)',
    v1[2].trechos[0].tempoS < refMao[0].tempoS, [v1[2].trechos[0].tempoS, refMao[0].tempoS]);
  // controles: buraco pequeno na linha (≤ 250 ms) e buraco grande longe da linha não marcam nada
  // buraco medido na própria gravação (os pontos de 31/10 não são a 40 ms certinhos): o último antes e o 1º depois da janela
  const buracoReal = (de, ate) => { const antes = pts.filter(p => p.tWall < de).pop(), depois = pts.find(p => p.tWall >= ate); return depois.tWall - antes.tWall; };
  const g2 = buracoReal(linha - 40, linha + 40);
  const s2 = rodarSem(linha - 40, linha + 40);
  t('controle: buraco pequeno na linha (≤ 250 ms, medido) não marca (V3 continua a melhor)',
    g2 <= 250 && g2 > 40 && s2.voltas.every(v => v.descarte !== 'sinal falhou') && s2.referencia.n === 3,
    [g2, s2.voltas.map(v => v.n + ':' + v.tempoS + ':' + v.descarte)]);
  const meio = Math.round((v0[2].inicioT + v0[2].fimT) / 2);
  const s3 = rodarSem(meio - 300, meio + 1000);
  t('controle: o mesmo buraco de 1,3 s no MEIO da V3 (longe da linha) não marca e não muda o tempo da volta',
    s3.voltas.every(v => v.descarte !== 'sinal falhou') && s3.voltas[2].tempoS === v0[2].tempoS && s3.referencia.n === 3,
    s3.voltas.map(v => v.n + ':' + v.tempoS + ':' + v.descarte));
  // a volta de box continua de box: buraco na linha da V4 (que fecha antes do box) — resfriamento vence, sem perder o buraco
  const l4 = v0[3].inicioT;
  const s4 = rodarSem(l4 - 300, l4 + 1000);
  t('erro 3 + erro 1: buraco na linha V3→V4 — V4 segue «resfriamento» com o buraco guardado e sem o 1º trecho',
    s4.voltas[3].descarte === 'resfriamento' && s4.voltas[3].buracoIniS > 0.25 && s4.voltas[3].trechosDesde === 1
      && s4.voltas[2].descarte === 'sinal falhou', s4.voltas.map(v => [v.n, v.descarte, v.buracoIniS, v.trechosDesde, v.trechosValem]));
}
t('erro 3: os blocos da TV (nuvem de G) usam a MESMA regra de trecho que vale (trechoVale do cérebro)',
  /import \{[^}]*\btrechoVale\b[^}]*\} from '\.\/cerebro-gps-tv\.js'/.test(ler('web/command-box/cerebro/cerebro-tv-blocos-gps.js'))
  && /trechoVale\(v, i\)/.test(ler('web/command-box/cerebro/cerebro-tv-blocos-gps.js'))
  && !/i < \(v\.trechosValem/.test(ler('web/command-box/cerebro/cerebro-tv-blocos-gps.js')));

// 3h) Erro 4b (07/11, comissao/07-conferente.md §3 item 1): os LUGARES REPETIDOS das pancadas eram refeitos do zero a cada
// quadro, sobre todas as pancadas da sessão (custo crescia sem teto). Regra: entre dois quadros sem NENHUM ponto acima do
// limite de pancada (nada nasce, nenhum pico sobe), o quadro devolve a MESMA lista; e a lista é sempre igual à de um
// cérebro novo que faz a conta do zero com os mesmos pontos. Prova na gravação REAL de 31/10, com o G vertical.
{
  const partes = JSON.parse(gunzipSync(readFileSync(new URL('../web/command-box/fixtures/volta-sozinha-2026-10-31/sessao-2026-10-31T14-19-34-408.json.gz', import.meta.url))).toString('utf8'));
  const linhas = [];
  for (const r of [...partes].sort((a, b) => a.parte - b.parte)) {
    if (!r || r.parte === 0) continue;
    const a = typeof r.amostras === 'string' ? JSON.parse(r.amostras) : r.amostras;
    if (Array.isArray(a)) linhas.push(...a);
  }
  const pts = linhas.filter(l => (l.Tipo ?? l.tipo) === 'gps' && l.Dados).map(l => ({ lat: l.Dados.lat, lng: l.Dados.lon ?? l.Dados.lng,
    kmh: l.Dados.kmh, fix: l.Dados.fix, accM: l.Dados.hacc, tWall: l.TWall, source: 'racebox', gVert: l.Dados.gVert }))
    .filter(p => Number.isFinite(p.lat) && Number.isFinite(p.lng) && Number.isFinite(p.tWall)).sort((a, b) => a.tWall - b.tWall);
  const PASSO = 10;   // um quadro a cada 10 pontos (0,4 s a 25 Hz)
  const acima = (p) => typeof p.gVert === 'number' && Math.abs(p.gVert) > PANCADA_G;
  // 4 pontos espalhados + 2 com pancada EM CURSO (último ponto acima do limite) no meio da sessão
  const emCurso = pts.map((p, i) => (acima(p) && i % PASSO === PASSO - 1 ? i : -1)).filter(i => i > 0);
  const marcos = new Set([Math.floor(pts.length * 0.25), Math.floor(pts.length * 0.5), Math.floor(pts.length * 0.75), pts.length - 1,
    emCurso[Math.floor(emCurso.length / 3)], emCurso[Math.floor(emCurso.length * 2 / 3)]].filter(i => i != null).map(i => i - (i % PASSO) + PASSO - 1).filter(i => i < pts.length));
  const doZero = (ate, agoraMs) => { const c = criarCerebroGpsTv(); for (let i = 0; i <= ate; i++) c.feedGps(pts[i]); return c.snapshot(agoraMs).pancadas.lugaresRepetidos; };
  const c = criarCerebroGpsTv();
  let quadros = 0, semPancadaEntre = 0, mudouSemPancada = 0, anterior = null, houvePancada = false;
  // erro 7 (07/11): a volta fechada muda a volta medida (a régua em metros) — é motivo legítimo para refazer a lista
  let vmAnterior = null, quadrosVoltaNova = 0;
  const listas = new Set(), divergentes = [];
  let comEmCurso = 0;
  for (let i = 0; i < pts.length; i++) {
    c.feedGps(pts[i]);
    if (acima(pts[i])) houvePancada = true;
    if (i % PASSO !== PASSO - 1) continue;
    const sq = c.snapshot(pts[i].tWall + 300), L = sq.pancadas.lugaresRepetidos, vm = sq.pancadas.voltaMedidaM;
    quadros++; listas.add(L);
    if (anterior && vm !== vmAnterior) quadrosVoltaNova++;
    else if (anterior && !houvePancada) { semPancadaEntre++; if (L !== anterior) mudouSemPancada++; }
    vmAnterior = vm;
    if (marcos.has(i)) {
      if (acima(pts[i])) comEmCurso++;
      const z = doZero(i, pts[i].tWall + 300);
      if (JSON.stringify(z) !== JSON.stringify(L)) divergentes.push(i);
    }
    anterior = L; houvePancada = false;
  }
  const sFim = c.snapshot(pts[pts.length - 1].tWall + SEM_DADO_MS + 1);
  const zFim = doZero(pts.length - 1, pts[pts.length - 1].tWall + SEM_DADO_MS + 1);
  t('erro 4b: régua ligada — 31/10 traz pancadas e lugares repetidos (G vertical lido)',
    sFim.pancadas.total > 100 && sFim.pancadas.lugaresRepetidos.length > 0 && semPancadaEntre > 300,
    [sFim.pancadas.total, sFim.pancadas.lugaresRepetidos.length, semPancadaEntre]);
  t('erro 4b: quadro sem pancada nova nem pico subindo devolve a MESMA lista (não refaz a conta)',
    mudouSemPancada === 0, `${mudouSemPancada} de ${semPancadaEntre} quadros refizeram sem motivo`);
  t('erro 7: só o quadro da volta que mudou a volta medida refaz por esse motivo (≤ nº de voltas fechadas)',
    quadrosVoltaNova >= 1 && quadrosVoltaNova <= sFim.voltas.length, [quadrosVoltaNova, sFim.voltas.length]);
  t('erro 4b: a conta é refeita só quando há pancada — listas diferentes bem abaixo do nº de quadros',
    listas.size <= quadros - semPancadaEntre + 1, `${listas.size} listas em ${quadros} quadros (${quadros - semPancadaEntre} com pancada)`);
  t('erro 4b: lista guardada = conta do zero com os mesmos pontos (4 marcos + 2 com pancada em curso) e no fim',
    marcos.size >= 5 && comEmCurso >= 2 && divergentes.length === 0 && JSON.stringify(sFim.pancadas.lugaresRepetidos) === JSON.stringify(zFim),
    { marcos: [...marcos], comEmCurso, divergentes });
}

// 4) Ligações na fonte (quem desligar reprova aqui)
const live = ler('windows/cockpit/P1Fast.Cockpit.UI/MainWindow.Live.cs');
const dic = (live.match(/_liveCloudGps\.Enqueue\(new Dictionary[\s\S]{0,1800}?\}\);/) || [''])[0];
t('Cockpit: canal leva gLong/gLat/zeroOk', /\["gLong"\]/.test(dic) && /\["gLat"\]/.test(dic) && /\["zeroOk"\]/.test(dic));
t('Cockpit (item 7): canal e .jsonl levam gVert da MESMA peça (Converter com f.GZ)',
  /\["gVert"\]\s*=\s*gVert/.test(dic) && /_gpsFiltro\.Acel\.Converter\(f\.GX, f\.GY, f\.GZ\)/.test(live)
  && /_liveRecorder\?\.Gps\([\s\S]{0,600}?gVert[,\s][\s\S]{0,300}?\}/.test(live));
t('Cockpit: G do canal sai da MESMA peça do cérebro (Acel.Converter), sem aprender de novo',
  /_gpsFiltro\.Acel\.Converter\(f\.GX, f\.GY(, f\.GZ)?\)/.test(live) && !/_gpsFiltro\.Acel\.Ler\(/.test(live));
// Item 4 (06/11): zero do box guardado. A REGRA mora no Domain (ZeroDoBoxAoVivo, com teste C#); a tela só liga as
// pontas — e a tela não roda no Mac, então quem apagar uma ponta reprova aqui (régua (3) do revisor).
const zeroTela = ler('windows/cockpit/P1Fast.Cockpit.UI/MainWindow.ZeroDoBox.cs');
const iniciarLive = (live.match(/private void IniciarLive\([\s\S]*?\n {4}\}\n/) || [''])[0];
const onLiveGps = (live.match(/private void OnLiveGps\(RaceBoxFix f\)[\s\S]*?\n {4}\}\n/) || [''])[0];
t('Cockpit (item 4): IniciarLive carrega o zero do box (CarregarZeroDoBox) logo após a luz de marcha',
  /CarregarLuzMarcha\(\);[^\n]*\n\s*CarregarZeroDoBox\(\);/.test(iniciarLive), iniciarLive.length + ' caracteres no IniciarLive');
t('Cockpit (item 4): OnLiveGps entrega cada fix ao zero do box (posição, hora, «hora do GPS») ANTES do Converter e do Aceitar',
  /_zeroDoBox\?\.Fix\(f\.Lat, f\.Lng, tWall, f\.HoraGps && f\.TWallMs > 0\);[\s\S]*?_gpsFiltro\.Acel\.Converter\(f\.GX[\s\S]*?_gpsFiltro\.Aceitar\(/.test(onLiveGps),
  onLiveGps.length + ' caracteres no OnLiveGps');
t('Cockpit (item 4): o zero do box nasce da peça do Domain com o arquivo e a tela grava o que ela manda guardar',
  /new ZeroDoBoxAoVivo\(_gpsFiltro\.Acel, _zeroDoBoxStore\.Carregar\(\)\)/.test(zeroTela) && /\.ZeroParaGuardar \+= GuardarZeroDoBox;/.test(zeroTela));
t('Cockpit (item 4): guardar o zero sai da thread do RaceBox, com a hora do GPS, e gravação fora de ordem não volta atrás',
  /void GuardarZeroDoBox\(ZeroDoBox zero, long tGpsMs\)[\s\S]*?Task\.Run\([\s\S]*?if \(tGpsMs < _zeroDoBoxUltimoMs\) return;[\s\S]*?store\.Salvar\(zero, tGpsMs\); _zeroDoBoxUltimoMs = tGpsMs;/.test(zeroTela));
t('Cockpit (item 4): .jsonl grava zeroHerdado da MESMA peça (Acel.ZeroHerdado)',
  /bool zeroHerdado = zeroOk && _gpsFiltro\.Acel\.ZeroHerdado;/.test(onLiveGps) && /_liveRecorder\?\.Gps\([\s\S]{0,600}?zeroHerdado[,\s]/.test(onLiveGps));
const contrato = ler('docs/CONTRATO_DADOS.md');
t('contrato: gLong/gLat/zeroOk registrados e casa do cérebro da TV listada',
  /gLong/.test(contrato) && /zeroOk/.test(contrato) && /cerebro-gps-tv\.js/.test(contrato));
t('contrato (item 7): gVert registrado', /gVert/.test(contrato));
t('Cockpit (item 9): canal e .jsonl levam giroZ do RaceBox; leitor BLE repassa d.GiroZ',
  /\["giroZ"\]\s*=\s*f\.GiroZ/.test(dic) && /_liveRecorder\?\.Gps\([\s\S]{0,900}?giroZ\s*=\s*f\.GiroZ[\s\S]{0,100}?\}/.test(live)
  && /tWalls\[k\], d\.RawHex, d\.GiroZ\s*[,)]/.test(ler('windows/cockpit/P1Fast.Cockpit.UI/RaceBoxBleReader.cs')));   // item 3 (06/11): pode vir HoraGps depois
t('contrato (item 9): giroZ registrado e casa da traseira listada', /giroZ/.test(contrato) && /traseira-giro\.js/.test(contrato));
const tela = ler('_design-reference/mockup-command-box-vista-piloto.html');
const camada = (tela.match(/<!-- TV-GPS item 5[\s\S]*?<\/script>/) || [''])[0];
t('TV: Vista Piloto carrega o cérebro da TV pela ponte única', /cerebro-gps-tv\.js/.test(camada) && /cloud-bridge\.js/.test(camada));
t('TV (item 7): camada desenha pancadas, lugares repetidos e consistência do pacote',
  /s\.pancadas/.test(camada) && /lugaresRepetidos/.test(camada) && /s\.consistencia/.test(camada)
  // chamadas DENTRO do quadro da TV (definir a função sem chamar não desenha nada)
  && /function quadro\(\)[\s\S]*?desenharPancadas\(ui\.pancadas, s\.pancadas\);[\s\S]*?desenharConsistencia\(ui, s\);[\s\S]*?\n  \}/.test(camada));
// Flávio 07/11 08h09: «estes textos vermelhos na pista têm de sumir, e as bolinhas brancas e os círculos» — na TV a pista
// fica sem pancada, anel e «N voltas» (a contagem continua na coluna; os lugares numerados, na visão Suspensão).
t('TV (07/11): pista da TV sem pancadas, anéis nem «N voltas» (sai antes de desenhar, só no modo TV)',
  /function desenharPancadas\(el, pc\)\{[\s\S]{0,700}?if\(window\.__modoTv\)\{ el\.innerHTML = ''; return; \}\s*var h = '';/.test(camada)
  && /function desenharConsistencia[\s\S]*?par\('pancadas'/.test(camada));
t('TV (07/11): marcas da volta de DEMONSTRAÇÃO (alfinetes de ápice da volta fictícia, riscos de entrada/saída) fora da pista',
  /html\.modo-tv \.b-map \[data-points\], html\.modo-tv \.b-map \[data-signs\]\{display:none;\}/.test(tela)
  && /if\(!window\.__modoTv\) updateReveal\(liveT\);/.test(tela) && !/\n\s*updateReveal\(liveT\);/.test(tela));
t('TV (item 7): camada não conta pancada nem consistência (sem PANCADA_G/desvio na tela)',
  !/PANCADA_G|gVert\s*[<>]|Math\.sqrt/.test(camada));
t('TV (item 8): camada desenha as trocas do pacote, dentro do quadro, marcadas "provável"',
  /s\.trocas/.test(camada) && /trocas \(provável\)/.test(camada)
  && /function quadro\(\)[\s\S]*?desenharTrocas\(ui\.trocas, s\.trocas\);[\s\S]*?\n  \}/.test(camada));
t('TV (item 8): camada não procura troca (sem detector, BURACO ou QUEDA na tela)',
  !/criarDetectorTrocaMarcha|troca-marcha-g|BURACO_|QUEDA_FRAC/.test(camada));
t('contrato (item 8): casa da troca de marcha registrada', /troca-marcha-g\.js/.test(contrato));
t('TV (item 9): camada desenha a traseira do pacote, dentro do quadro, só com giro, marcada "provável · giro a conferir"',
  /s\.traseira/.test(camada) && /if\(ts && ts\.temGiro\) c\.push\(par\('traseira prov\.'[^;]*giro a conferir/.test(camada)
  && /el\.innerHTML = !ts \|\| !ts\.temGiro \?/.test(camada)
  && /function quadro\(\)[\s\S]*?desenharTraseira\(ui\.traseira, s\.traseira\);[\s\S]*?\n  \}/.test(camada));
t('TV (07/11 ~15h55): pista SÓ com o ápice — sem losango, triângulo, anel de entrada nem ponto de saída no modo TV (fora da TV igual)',
  /function desenharTrocas\(el, tr\)\{\n\s*if\(window\.__modoTv\)\{ el\.innerHTML = ''; return; \}/.test(camada)
  && /function desenharTraseira\(el, ts\)\{\n\s*if\(window\.__modoTv\)\{ el\.innerHTML = ''; return; \}/.test(camada)
  && /if\(!window\.__modoTv\) h \+= '<circle cx="' \+ t\.entrada\.x/.test(camada)
  && /data-tv-apice=/.test(camada) && /function los\(p, r, op\)/.test(camada));
{ const app = ler('ios/p1fast-tv/Sources/TelaGeral.swift');
  t('app Apple TV (07/11 ~15h55): pista SÓ com o ápice — sem anel/ponto/losango/triângulo; cruz e freada ficam',
    !/c\.entrada|c\.saida|marcas\(extra\.|losango:|ellipseIn: CGRect\(x: q\.x/.test(app) && /for a in \(c\.apices/.test(app) && /extra\.freadas/.test(app)); }   // 07/11: uma cruz por ápice (lista apices)
t('TV (item 9): camada não julga giro (sem detector, EXCESSO_ ou giro esperado na tela)',
  !/criarDetectorTraseira|traseira-giro|EXCESSO_|giroEsperado|giroZ/.test(camada));
t('TV: a camada só exibe (não projeta GPS nem refaz G/volta)',
  camada.length > 0 && !/geoParaCommandBox|fracDe\(|criarDetectorChegada|Math\.hypot|createClient/.test(camada));

// 27/10: a camada pendura o rastro DENTRO de .track-transformed; com fill-box, um ponto fora da pista
// (carro no box) aumentava a caixa e a pista inteira saía da tela. O giro tem centro fixo, igual ao dos marcadores.
const cssPista = (tela.match(/\.track-transformed\{[^}]*\}/) || [''])[0].replace(/\/\*[\s\S]*?\*\//g, '');
const cssMarcas = (tela.match(/\.markers-transformed\{[^}]*\}/) || [''])[0];
const origem = (c) => (c.match(/transform-origin:\s*([^;]+);/) || [])[1];
t('TV: pista gira por centro FIXO (view-box), igual aos marcadores — ponto fora da pista não arrasta o mapa',
  /transform-box:\s*view-box/.test(cssPista) && !/fill-box/.test(cssPista)
  && !!origem(cssPista) && origem(cssPista) === origem(cssMarcas));

console.log(`\ngps-tv: ${ok} ok / ${fail} fail`);
process.exit(fail ? 1 : 0);
