// emissor-cambio-teste.mjs — DESENVOLVIMENTO: toca a gravação REAL do RaceBox de 31/10/2026 11h19 num canal de TESTE e, junto, a
// amostra do motor que a FuelTech FT470 mandaria (rotação e marcha CALCULADAS da velocidade do GPS pelas relações do câmbio), para a
// aba «Câmbio» da TV do box aparecer funcionando antes de a FT470 ser lida pelo notebook (fila da arquitetura, item 10).
// NÃO é dado do carro: a fonte de cada amostra diz «SIMULACAO», e o roteiro das reduções é escolhido aqui (ALVOS) para mostrar as
// três cores do envelope do Flávio (regra de 26/11 ~22h55: verde de 85% do limite até o limite, amarelo abaixo de 85%, vermelho
// acima do limite — com os ALVOS abaixo o roteiro de 31/10 dá 19 verdes, 16 amarelas e 7 vermelhas).
//
// Modelo (só para a simulação): rotação = km/h × relação da marcha × diferencial × 1000/60 ÷ circunferência do pneu.
// Câmbio F17 Wide Ratio do Bubi (3,91 / 2,16 / 1,40 / 1,04 / 0,87, diferencial 3,94 — migration 0037_gear_ratios_bubi.sql);
// pneu de 1,80 m de volta (suposição da simulação, não medida). O «piloto» sobe a marcha a 6.300 rpm acelerando e, freando, reduz
// quando a marcha de baixo daria no máximo o ALVO da freada (um alvo por freada, em rodízio); antes de engatar, uma leitura em
// NEUTRO com a rotação alta (o punta-tacco no vazio — a conta tem de ignorar) e, na 1ª leitura da marcha nova, o tranco de +2%.
//
// SEGURANÇA (regra dura): só emite com CANAL=cockpit-bubi-dev-<algo>; o canal do carro (cockpit-bubi-live) é RECUSADO sempre.
// Uso:  CANAL=cockpit-bubi-dev-simula node tools/emissor-cambio-teste.mjs [minutos=30] [inicioS=0]
// A parte pura (simularMotor) é a régua da catraca tests/node-smoke-tv-cambio.mjs.
import { readFileSync, realpathSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import { fileURLToPath } from 'node:url';

export const RELACOES = Object.freeze([3.91, 2.16, 1.40, 1.04, 0.87]);
export const DIFERENCIAL = 3.94;
export const CIRCUNFERENCIA_M = 1.80;
export const SOBE_RPM = 6300;
/** Alvo de rotação de cada freada, em rodízio (limite 7.200: 84%, 88%, 93%, 82%, 104%, 113%, 86%, 96% — as três cores da regra). */
export const ALVOS = Object.freeze([6100, 6350, 6700, 5900, 7500, 8150, 6200, 6900]);
export const PASSO_MS = 200;          // 5 leituras por segundo, como o notebook publica (LivePublisher.cs)
export const MARCHA_MIN = 2;
export const TRANCO = 0.02;
export const FONTE = 'SIMULACAO cambio (gravação 31/10 + rotação calculada)';
const FIXTURE = new URL('../web/command-box/fixtures/volta-sozinha-2026-10-31/sessao-2026-10-31T14-19-34-408.json.gz', import.meta.url);

/** rpm por km/h de cada marcha (índice 1..5). */
export function rpmPorKmh(g) { return (RELACOES[g - 1] * DIFERENCIAL * 1000 / 60) / CIRCUNFERENCIA_M; }

/** Os pontos do GPS da gravação de 31/10 no formato do canal (o mesmo da catraca tv-visoes). */
export function pontosDaGravacao31() {
  const partes = JSON.parse(gunzipSync(readFileSync(FIXTURE)).toString('utf8'));
  const linhas = [];
  for (const r of [...partes].sort((a, b) => a.parte - b.parte)) {
    if (!r || r.parte === 0) continue;
    const a = typeof r.amostras === 'string' ? JSON.parse(r.amostras) : r.amostras;
    if (Array.isArray(a)) linhas.push(...a);
  }
  return linhas.filter((l) => (l.Tipo ?? l.tipo) === 'gps' && l.Dados).map((l) => ({
    lat: l.Dados.lat, lng: l.Dados.lon ?? l.Dados.lng, kmh: l.Dados.kmh, fix: l.Dados.fix, accM: l.Dados.hacc,
    tWall: l.TWall, source: 'racebox', gLong: l.Dados.gLong, gLat: l.Dados.gLat, zeroOk: l.Dados.zeroOk === true,
    ...(Number.isFinite(l.Dados.gVert) ? { gVert: l.Dados.gVert } : {}), ...(Number.isFinite(l.Dados.giroZ) ? { giroZ: l.Dados.giroZ } : {}),
  })).filter((p) => Number.isFinite(p.lat) && Number.isFinite(p.lng) && Number.isFinite(p.tWall)).sort((a, b) => a.tWall - b.tWall);
}

/**
 * O motor simulado sobre os pontos do GPS (tWall crescente). → { amostras: [{ t, rpm, marcha, tpsPct, pedalFreioPct, speedKmh, source }],
 * reducoes: [{ t, de, para, alvo, pico }] } — pico = a rotação EXATA da 1ª leitura na marcha nova (a régua da catraca).
 */
export function simularMotor(pontos, { passoMs = PASSO_MS, alvos = ALVOS } = {}) {
  const ps = pontos.filter((p) => Number.isFinite(p.kmh));
  const amostras = [], reducoes = [];
  if (ps.length < 2) return { amostras, reducoes };
  let j = 0;
  const em = (t) => {   // km/h e G longitudinal no instante t (linear entre os 2 pontos vizinhos)
    while (j < ps.length - 2 && ps[j + 1].tWall <= t) j++;
    const a = ps[j], b = ps[j + 1], f = b.tWall > a.tWall ? Math.max(0, Math.min(1, (t - a.tWall) / (b.tWall - a.tWall))) : 0;
    const gl = (p) => (Number.isFinite(p.gLong) ? p.gLong : 0);
    return { kmh: a.kmh + (b.kmh - a.kmh) * f, g: gl(a) + (gl(b) - gl(a)) * f };
  };
  let g = null, zona = -1, freandoAte = -Infinity, pendente = null;
  for (let t = ps[0].tWall; t <= ps[ps.length - 1].tWall; t += passoMs) {
    const { kmh, g: gLong } = em(t);
    const freando = gLong < -0.2;
    const tps = gLong > 0.05 ? 100 : gLong < -0.15 ? 0 : 25;
    const freio = gLong < -0.15 ? Math.min(100, Math.round(-gLong * 80)) : 0;
    const base = { t, tpsPct: tps, pedalFreioPct: freio, speedKmh: Math.round(kmh * 10) / 10, source: FONTE };
    if (kmh < 5) { g = null; pendente = null; amostras.push({ ...base, rpm: 950, marcha: 0 }); continue; }   // parado: neutro, marcha lenta
    if (g == null) { g = MARCHA_MIN; while (g < 5 && rpmPorKmh(g) * kmh > SOBE_RPM) g++; }
    if (pendente) {   // a leitura depois do neutro: engata a marcha de baixo, com o tranco
      g = pendente.para;
      const rpm = Math.round(rpmPorKmh(g) * kmh * (1 + TRANCO));
      reducoes.push({ t, de: pendente.de, para: g, alvo: pendente.alvo, pico: rpm });
      pendente = null;
      amostras.push({ ...base, rpm, marcha: g });
      continue;
    }
    if (freando) {
      if (t - freandoAte > 1000) zona++;   // freada nova = mais de 1 s sem frear
      freandoAte = t;
      const alvo = alvos[((zona % alvos.length) + alvos.length) % alvos.length];
      if (g > MARCHA_MIN && rpmPorKmh(g - 1) * kmh <= alvo) {
        pendente = { de: g, para: g - 1, alvo };
        amostras.push({ ...base, rpm: Math.round(alvo + 500), marcha: 0 });   // neutro com a borboleta aberta no vazio
        continue;
      }
    } else if (gLong > 0.03 && g < 5 && rpmPorKmh(g) * kmh >= SOBE_RPM) g++;
    amostras.push({ ...base, rpm: Math.round(rpmPorKmh(g) * kmh), marcha: g });
  }
  return { amostras, reducoes };
}

// ── parte de rede: só quando rodado direto ──
let direto = false;
try { direto = !!process.argv[1] && realpathSync(fileURLToPath(import.meta.url)) === realpathSync(process.argv[1]); } catch {}
if (direto) {
  const CANAL = process.env.CANAL || '';
  if (!/^cockpit-bubi-dev-[a-z0-9-]+$/.test(CANAL)) {
    console.error('[emissor-câmbio] RECUSADO: defina CANAL=cockpit-bubi-dev-<algo>. O canal do carro (cockpit-bubi-live) nunca recebe simulação.');
    process.exit(2);
  }
  const minutos = Math.max(1, +(process.argv[2] || 30)), inicioS = Math.max(0, +(process.argv[3] || 0));
  const pontos = pontosDaGravacao31();
  const { amostras, reducoes } = simularMotor(pontos);
  const t0g = pontos[0].tWall + inicioS * 1000, durG = pontos[pontos.length - 1].tWall - t0g;
  console.log(`[emissor-câmbio] ${pontos.length} pontos do GPS, ${amostras.length} amostras do motor, ${reducoes.length} reduções no roteiro; passada de ${(durG / 60000).toFixed(1)} min`);
  const { createClient } = await import('@supabase/supabase-js');
  const URL = 'https://fvhwltzhytpnhlqbttmd.supabase.co';
  const ANON = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImZ2aHdsdHpoeXRwbmhscWJ0dG1kIiwicm9sZSI6ImFub24iLCJpYXQiOjE3Nzc4MTExNDAsImV4cCI6MjA5MzM4NzE0MH0._ZpxksUnuVFhLzCB5x7bBiZ_VLQQR5cH4A1T-0-mvrA';
  const client = createClient(URL, ANON, { realtime: { params: { eventsPerSecond: 20 } } });
  const ch = client.channel(CANAL, { config: { broadcast: { ack: false, self: false } } });
  await new Promise((res, rej) => ch.subscribe((s) => { if (s === 'SUBSCRIBED') res(); if (s === 'CHANNEL_ERROR' || s === 'TIMED_OUT') rej(new Error(s)); }));
  console.log(`[emissor-câmbio] canal ${CANAL}: conectado; ${minutos} min`);
  const inicioReal = Date.now(), fimReal = inicioReal + minutos * 60000;
  let ig = pontos.findIndex((p) => p.tWall >= t0g), im = amostras.findIndex((a) => a.t >= t0g), passada = 0, nGps = 0, nMot = 0;
  const desloc = () => inicioReal + passada * durG - t0g;   // relógio da gravação → agora (cada passada recomeça)
  const timer = setInterval(async () => {
    const agora = Date.now();
    if (agora >= fimReal) { clearInterval(timer); await ch.unsubscribe(); console.log(`[emissor-câmbio] fim: ${nGps} mensagens gps, ${nMot} amostras`); process.exit(0); }
    let tG = agora - desloc();
    if (tG > pontos[pontos.length - 1].tWall) { passada++; ig = pontos.findIndex((p) => p.tWall >= t0g); im = amostras.findIndex((a) => a.t >= t0g); tG = agora - desloc(); }
    const d = desloc(), lote = [];
    while (ig < pontos.length && pontos[ig].tWall <= tG) { lote.push({ ...pontos[ig], tWall: pontos[ig].tWall + d, relogio: 'gps' }); ig++; }
    if (lote.length) {   // formato do Cockpit: o topo é o fix mais novo; «lote» = os anteriores do intervalo, em ordem
      const topo = lote[lote.length - 1];
      ch.send({ type: 'broadcast', event: 'gps', payload: { ...topo, lote: lote.slice(0, -1) } }); nGps++;
    }
    while (im < amostras.length && amostras[im].t <= tG) {
      const a = amostras[im++], { t, ...resto } = a;
      ch.send({ type: 'broadcast', event: 'sample', payload: { ...resto, tWall: t + d } }); nMot++;
    }
  }, PASSO_MS);
}
