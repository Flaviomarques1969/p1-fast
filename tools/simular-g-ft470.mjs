// simular-g-ft470.mjs — uma sessão de pista SIMULADA com o G da FT470 ao lado do RaceBox, no formato EXATO da gravação do notebook
// (registros «gps» e «gft» do SessionRecorder — o formato do «gft» é o que Ft470GParaleloTests prova no C#).
//
// Para que serve: provar o comparador (tools/comparar-g-ft470-racebox.mjs) ANTES do carro (testes da FT470 em 07/12/2026) com respostas
// CONHECIDAS — atraso, escala, sinal, eixos, taxa de quadros e de valores novos, ruído. Quem decide a resposta é esta simulação; o
// comparador não vê os parâmetros.
//
// O movimento do carro é o REAL: o G longitudinal e lateral do RaceBox da gravação de 31/10 (fixture
// web/command-box/fixtures/volta-sozinha-2026-10-31/sessao-2026-10-31T14-19-34-408.json.gz, 21.026 pontos a 25 por segundo), na hora
// verdadeira de cada ponto (iTOW do quadro UBX cru — o TWall daquela gravação é a hora da escrita, em rajadas, de antes de 06/11).
// A FT simulada mede esse mesmo movimento com a escala, o zero, o ruído, a taxa e o atraso pedidos.
import { readFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';

const FIXTURE = new URL('../web/command-box/fixtures/volta-sozinha-2026-10-31/sessao-2026-10-31T14-19-34-408.json.gz', import.meta.url);
export const MONO_INICIO = 1000;
export const WALL_INICIO = 1_796_000_000_000;

/** iTOW (ms da semana GPS) do quadro UBX cru: cabeçalho b5 62 + classe + id + 2 de tamanho, iTOW = 4 bytes little-endian. */
export function itowDoRawHex(hex) {
  if (typeof hex !== 'string' || hex.length < 20 || !hex.startsWith('b562')) return null;
  const b = (i) => parseInt(hex.slice(i * 2, i * 2 + 2), 16);
  return (b(6) | (b(7) << 8) | (b(8) << 16)) + b(9) * 2 ** 24;
}

/** Os pontos do RaceBox de 31/10 na hora verdadeira (ms desde o 1º ponto). Lido uma vez só (cache). */
let _fixes31 = null;
export function fixesDaGravacao31() {
  if (_fixes31) return _fixes31;
  const partes = JSON.parse(gunzipSync(readFileSync(FIXTURE)).toString('utf8'));
  const linhas = [];
  for (const r of [...partes].sort((a, b) => a.parte - b.parte)) {
    if (!r || r.parte === 0) continue;
    const a = typeof r.amostras === 'string' ? JSON.parse(r.amostras) : r.amostras;
    if (Array.isArray(a)) linhas.push(...a);
  }
  const g = linhas.filter((l) => l.Tipo === 'gps' && l.Dados && Number.isFinite(l.Dados.gLong) && Number.isFinite(l.Dados.gLat));
  const SEMANA = 7 * 24 * 3600 * 1000;
  let ant = null, volta = 0;
  const pts = [];
  for (const l of g) {
    let it = itowDoRawHex(l.RawHex);
    if (it == null) continue;
    if (ant != null && it + volta < ant - SEMANA / 2) volta += SEMANA;   // virada da semana GPS
    it += volta;
    if (ant != null && it <= ant) continue;                              // ponto repetido
    ant = it;
    pts.push({ it, gLong: l.Dados.gLong, gLat: l.Dados.gLat, kmh: l.Dados.kmh, lat: l.Dados.lat, lon: l.Dados.lon });
  }
  const t0 = pts[0].it;
  return (_fixes31 = pts.map((p) => ({ t: p.it - t0, gLong: p.gLong, gLat: p.gLat, kmh: p.kmh, lat: p.lat, lon: p.lon })));
}

/** Gerador pseudoaleatório com semente (mulberry32) + normal pela Box–Muller: a mesma semente dá a mesma sessão. */
function sorteio(semente) {
  let s = semente >>> 0;
  const u = () => { s = (s + 0x6d2b79f5) >>> 0; let t = s; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  const normal = () => { let a = 0; while (a === 0) a = u(); return Math.sqrt(-2 * Math.log(a)) * Math.cos(2 * Math.PI * u()); };
  return { u, normal };
}

const mediana = (xs) => { const a = [...xs].sort((p, q) => p - q); const m = a.length >> 1; return a.length % 2 ? a[m] : (a[m - 1] + a[m]) / 2; };

/**
 * A sessão simulada. Opções (todas com padrão):
 *  inicioS / segundos  — trecho da gravação de 31/10 (padrão: 180 s a partir do 120º segundo — curvas e frenagens)
 *  atrasoMs           — quanto DEPOIS do RaceBox a FT mostra o mesmo movimento no notebook (a resposta que o comparador tem de achar)
 *  escala             — unidades cruas por G (o Guia diz 100)
 *  zeroCru            — {long, lat}: o «zero» da caixa da FT em unidades cruas
 *  ruidoG             — desvio do ruído branco da FT, em G
 *  hzQuadros/hzSensor — quadros por segundo na rede × medidas novas por segundo (200/100 = «Intervalo de envio» 0,005 s, sensor a 100)
 *  fonte              — '606' (broadcast legado, com as 2 inclinações) · 'tr' (tempo real, só long/lat) · 'ambas'
 *  eixos              — de onde sai cada canal da FT: {long: ['long', +1], lat: ['lat', -1]} = lateral montada invertida
 *  soRuido            — a FT não mede nada do carro (só ruído + zero): o controle que TEM de reprovar
 *  semFt              — nenhum registro «gft»
 *  latenciaBleMs / jitterBleMs / rajadaBle — a chegada do RaceBox ao notebook (rajada = os pontos chegam de 2 em 2)
 *  comMono            — false = sem TMono (formato antigo das partes do sessao_dumps)
 *  semente
 * → { registros, gabarito, leituras } (leituras = cada quadro da FT na hora de chegada: a matéria-prima de uma «central de mentira»)
 */
export function sessaoSimulada(op = {}) {
  const {
    inicioS = 120, segundos = 180, atrasoMs = 60, escala = 100, zeroCru = { long: 6, lat: -4 }, ruidoG = 0.03, hzQuadros = 200, hzSensor = 100,
    fonte = '606', eixos = { long: ['long', +1], lat: ['lat', -1] }, soRuido = false, semFt = false,
    latenciaBleMs = 40, jitterBleMs = 0, rajadaBle = false, comMono = true, semente = 7,
  } = op;
  const rnd = sorteio(semente);
  const todos = fixesDaGravacao31();
  const pts = todos.filter((p) => p.t >= inicioS * 1000 && p.t < (inicioS + segundos) * 1000);
  const tf0 = pts[0].t;
  const mono = (tf) => MONO_INICIO + (tf - tf0);
  const wall = (m) => WALL_INICIO + (m - MONO_INICIO);

  // RaceBox: hora do fix + chegada ao notebook
  const chegada = pts.map(() => latenciaBleMs + (jitterBleMs ? rnd.u() * jitterBleMs : 0));
  const tChegada = pts.map((p, i) => mono(p.t) + chegada[i]);
  if (rajadaBle) for (let i = 0; i + 1 < pts.length; i += 2) tChegada[i] = tChegada[i + 1];   // o 1º do par espera o 2º
  const atrasoChegadaRb = mediana(tChegada.map((tc, i) => tc - mono(pts[i].t)));
  const regs = pts.map((p, i) => ({
    Tipo: 'gps', TWall: wall(mono(p.t)), TMono: Math.round(tChegada[i]),
    Dados: { lat: p.lat, lon: p.lon, kmh: p.kmh, fix: 3, gLong: p.gLong, gLat: p.gLat, zeroOk: true },
  }));

  // o movimento verdadeiro na linha do tempo do notebook (hora do fix), linear entre os pontos
  const tm = pts.map((p) => mono(p.t));
  let j = 0;
  const verdade = (t) => {
    if (t <= tm[0]) return { long: pts[0].gLong, lat: pts[0].gLat };
    while (j < tm.length - 2 && tm[j + 1] <= t) j++;
    while (j > 0 && tm[j] > t) j--;
    const a = tm[j], b = tm[j + 1] ?? a, f = b > a ? Math.min(1, (t - a) / (b - a)) : 0;
    const pa = pts[j], pb = pts[j + 1] ?? pa;
    return { long: pa.gLong + (pb.gLong - pa.gLong) * f, lat: pa.gLat + (pb.gLat - pa.gLat) * f };
  };

  // FT: a FT mostra no notebook o que aconteceu (atraso + chegada típica do RaceBox) antes — assim, contra o RaceBox, sobra atrasoMs
  const atrasoFt = atrasoMs + atrasoChegadaRb;
  const fim = tm[tm.length - 1];
  const leituras = [];   // {t, fonte, long, lat, incF, incL}
  const medir = (t) => {
    const v = verdade(t - atrasoFt);
    const canal = (c) => {
      const [eixo, sinal] = eixos[c];
      const g = soRuido ? 0 : sinal * v[eixo];
      return Math.round(escala * (g + ruidoG * rnd.normal()) + (soRuido ? 30 * rnd.normal() : 0)) + (zeroCru[c] ?? 0);
    };
    return { long: canal('long'), lat: canal('lat'), incF: 3 + Math.round(0.4 * rnd.normal()), incL: -2 + Math.round(0.4 * rnd.normal()) };
  };
  if (!semFt) {
    const fontes = fonte === 'ambas' ? ['606', 'tr'] : [fonte];
    for (const f of fontes) {
      const hzQ = f === 'tr' && fonte === 'ambas' ? 100 : hzQuadros;
      const passoQ = 1000 / hzQ, passoS = 1000 / hzSensor;
      let ultimaMedida = -Infinity, valor = null;
      for (let t = tm[0] + atrasoFt; t <= fim; t += passoQ) {
        const ts = Math.floor((t - tm[0]) / passoS) * passoS + tm[0];   // instante da medida mais nova do sensor
        if (ts !== ultimaMedida) { ultimaMedida = ts; valor = medir(ts); }
        leituras.push(f === '606'
          ? { t, fonte: '606', long: valor.long, lat: valor.lat, incF: valor.incF, incL: valor.incL }
          : { t, fonte: 'tr', long: valor.long, lat: valor.lat, incF: null, incL: null });
      }
    }
    leituras.sort((a, b) => a.t - b.t);
    // lotes de 100 ms, como o leitor entrega (Ft450CanLiveReader, GFtLoteMs)
    let i = 0;
    for (let L = tm[0] + atrasoFt + 100; i < leituras.length; L += 100) {
      const l = [];
      while (i < leituras.length && leituras[i].t <= L) {
        const x = leituras[i++];
        l.push([Math.round((x.t - L) * 10) / 10, x.fonte, x.long, x.lat, x.incF, x.incL]);
      }
      if (l.length) regs.push({ Tipo: 'gft', TWall: wall(L), TMono: Math.round(L), Dados: { n: l.length, descartadas: 0, semHora: 0, l } });
    }
  }
  regs.sort((a, b) => a.TMono - b.TMono);
  regs.forEach((r, k) => { r.SessaoId = 'sessao-simulada-g-ft470'; r.Seq = k + 1; r.RawHex = null; });   // as chaves do FileSessionStore
  if (!comMono) for (const r of regs) delete r.TMono;
  const gabarito = { atrasoMs, escala, eixos, hzQuadros, hzSensor, ruidoG, fonte, atrasoChegadaRbMs: atrasoChegadaRb, pontosRaceBox: pts.length, leiturasFt: leituras.length };
  return { registros: regs, gabarito, leituras };
}

/** A sessão em texto .jsonl (1 registro por linha), como o FileSessionStore escreve. */
export const emJsonl = (registros) => registros.map((r) => JSON.stringify(r)).join('\n') + '\n';
