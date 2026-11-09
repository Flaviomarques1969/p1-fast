// node-smoke-tv-faixa-fina.mjs — CATRACA da LINHA FINA da faixa «VOLTA INTEIRA · VELOCIDADE» (pedido do Flávio 09/11/2026:
// «a aceleração como a frenagem [...] são muito estáveis, não correspondem com a realidade, especialmente a frenagem [...]
// ela desce sempre reta, audita isso e coloca ela mostrando a realidade»).
// Auditoria (gravação real de 31/10): o RaceBox grava 85–113 pontos em cada freada, a faixa juntava a freada em 4–7 casas de
// ~27 m ligadas por reta e a força não aparecia. Casa do conserto: faixa.fina de cerebro-tv-blocos-gps.js (FAIXA_FINA casas
// de km/h e G médio da melhor e da atual) — desenhada igual na TV web (mockup fxLinhaForca) e no app (TelaGeral linhaForca).
// Mutação: FAIXA_BLOCOS=<cópia antiga do cerebro-tv-blocos-gps.js> tem que REPROVAR.
import { readFileSync, readdirSync, existsSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { dirname, join } from 'node:path';
import { criarCerebroGpsTv } from '../web/command-box/cerebro/cerebro-gps-tv.js';
import { amostrasDasPartes } from '../web/command-box/cerebro/volta-sozinha.js';
import { pontosDaGravacao } from '../web/command-box/cerebro/cerebro-pagina-volta.js';

const AQUI = dirname(fileURLToPath(import.meta.url));
const M = await import(process.env.FAIXA_BLOCOS ? pathToFileURL(process.env.FAIXA_BLOCOS).href : '../web/command-box/cerebro/cerebro-tv-blocos-gps.js');
let ok = 0, fail = 0;
const t = (nome, cond, extra) => { if (cond) { ok++; console.log('  ok ', nome); } else { fail++; console.log('  FAIL', nome, extra !== undefined ? JSON.stringify(extra) : ''); } };

const FIX = join(AQUI, '../web/command-box/fixtures/volta-sozinha-2026-10-31');
const arqs = existsSync(FIX) ? readdirSync(FIX).filter(f => f.endsWith('.json.gz')).sort() : [];
t('gravações reais de 31/10 presentes (3)', arqs.length === 3, arqs.length);
function rodar(arq) {
  const pts = pontosDaGravacao(amostrasDasPartes(JSON.parse(gunzipSync(readFileSync(join(FIX, arq))).toString('utf8'))));
  const c = criarCerebroGpsTv({ guardarVoltas: true });
  for (const p of pts) c.feedGps({ ...p, tWall: p.t });
  const s = c.snapshot();
  return { s, f: M.criarCerebroTvBlocosGps().pacote(s).faixa };
}

// ── 1) manhã de 31/10 (com o zero do box): resolução, força e conta independente ──
{
  const { s, f } = rodar(arqs[1]);
  const fi = f && f.fina;
  t('faixa traz a linha fina (fina.casas = FAIXA_FINA = 1000)', !!fi && fi.casas === 1000 && M.FAIXA_FINA === 1000, fi && fi.casas);
  if (fi && fi.melhor) {
    const N = fi.casas, v = s.voltas.find(x => x.n === f.melhor.n), per = v.perfil;
    t('melhor fina cobre ≥ 98% da volta em km/h e em G', fi.melhor.kmh.filter(x => x != null).length >= N * 0.98 && fi.melhor.g.filter(x => x != null).length >= N * 0.98);
    t('G da manhã vem do acelerômetro (zero do box)', fi.melhor.gFonte === 'acelerometro', fi.melhor.gFonte);
    t('régua do traço vem do cérebro: gCheio 1,2 e freioG = SOLTOU_G (−0,1)', fi.gCheio === 1.2 && fi.freioG === -0.1, [fi.gCheio, fi.freioG]);
    // conta independente: média do km/h e do G dos pontos do perfil em casas sorteadas (longe da chegada)
    let difK = 0, difG = 0, conf = 0;
    for (let k = 40; k < N - 40; k += 37) {
      const naCasa = per.filter(q => q.p != null && Math.floor(q.p * N) === k && q.d > 300);
      if (naCasa.length < 2) continue;
      const mk = naCasa.reduce((a, q) => a + q.kmh, 0) / naCasa.length, mg = naCasa.reduce((a, q) => a + q.gl, 0) / naCasa.length;
      difK = Math.max(difK, Math.abs(mk - fi.melhor.kmh[k])); difG = Math.max(difG, Math.abs(mg - fi.melhor.g[k])); conf++;
    }
    t('km/h e G de cada casa = média dos pontos do RaceBox nela (≥ 20 casas, ±0,1 km/h e ±0,01 G)', conf >= 20 && difK <= 0.1 && difG <= 0.011, { conf, difK, difG });
    // cada freada: ≥ 3× mais casas que a faixa grossa e a força VARIANDO dentro dela (a realidade que a reta escondia)
    let res = 0, varia = 0, rev = [];
    for (const z of f.melhor.freadas) {
      const g0 = Math.floor(z.de * M.FAIXA_BINS), g1 = Math.floor(z.ate * M.FAIXA_BINS);
      const f0 = Math.floor(z.de * N), f1 = Math.floor(z.ate * N);
      const gs = fi.melhor.g.slice(f0, f1 + 1).filter(x => x != null);
      if (f1 - f0 + 1 >= 3 * (g1 - g0 + 1)) res++;
      const amp = Math.max(...gs) - Math.min(...gs);
      if (amp >= 0.3 && Math.min(...gs) <= -0.5) varia++;
      rev.push({ casasGrossas: g1 - g0 + 1, casasFinas: f1 - f0 + 1, gMin: Math.min(...gs), gMax: Math.max(...gs) });
    }
    t('7 freadas da melhor volta', f.melhor.freadas.length === 7, f.melhor.freadas.length);
    t('toda freada tem ≥ 3× mais pontos na linha fina que na faixa grossa', res === f.melhor.freadas.length, rev);
    t('em toda freada a força varia (pico ≤ −0,5 G e variação ≥ 0,3 G) — não é reta', varia === f.melhor.freadas.length, rev);
  }
  // meio da volta: a atual fina vai só até o carro
  const c = criarCerebroGpsTv({ guardarVoltas: true });
  const pts = pontosDaGravacao(amostrasDasPartes(JSON.parse(gunzipSync(readFileSync(join(FIX, arqs[1]))).toString('utf8'))));
  const b = M.criarCerebroTvBlocosGps();
  let meio = null;
  for (const p of pts) {
    c.feedGps({ ...p, tWall: p.t });
    const sn = c.snapshot();
    if (!meio && sn.voltas.length >= 3 && sn.perfilAtual && sn.perfilAtual.length > 1500) meio = b.pacote(sn).faixa;
  }
  const fa = meio && meio.fina && meio.fina.atual;
  t('meio da volta: atual fina só até o carro (casas depois de ate vazias) e ate ≈ cursor',
    !!fa && fa.kmh.slice(fa.ate + 1).every(x => x == null) && Math.abs(fa.ate / 1000 - meio.cursor) < 0.002, fa && [fa.ate, meio.cursor]);
}

// ── 2) CONTROLE: tarde de 31/10 sem o zero do box na melhor → G pela velocidade, dito na fonte ──
{
  const { f } = rodar(arqs[2]);
  const fm = f && f.fina && f.fina.melhor;
  t('CONTROLE tarde sem zero: G da melhor vem da velocidade (gFonte = velocidade) e ainda varia na freada', !!fm && fm.gFonte === 'velocidade'
    && fm.g.filter(x => x != null && x < -0.5).length > 10, fm && fm.gFonte);
}

// ── 3) buraco curto vira reta; buraco longo continua buraco (CONTROLE) ──
if (M.linhaFina) {
  const per = [];
  let t0 = 0;
  const casa = (k, kmh) => { for (let j = 0; j < 3; j++) per.push({ t: t0 += 0.04, p: (k + 0.2 + j * 0.2) / 1000, d: 400 + k * 5, kmh, gl: -0.5, z: true }); };
  for (let k = 100; k <= 110; k++) casa(k, 100);
  for (let k = 113; k <= 120; k++) casa(k, 130);      // buraco de 2 casas (111–112)
  for (let k = 131; k <= 140; k++) casa(k, 130);      // buraco de 10 casas (121–130)
  const L = M.linhaFina(per, false);
  t('buraco de 2 casas: reta entre os vizinhos (110 → 120 km/h, 120)', L.kmh[111] === 110 && L.kmh[112] === 120, [L.kmh[111], L.kmh[112]]);
  t('CONTROLE: buraco de 10 casas fica vazio (não inventa linha)', L.kmh.slice(121, 131).every(x => x == null));
} else t('linhaFina exportada', false);

// ── 4) as duas telas desenham pela linha fina, com a MESMA régua de largura ──
{
  const mock = readFileSync(join(AQUI, '../_design-reference/mockup-command-box-vista-piloto.html'), 'utf8');
  const sw = readFileSync(join(AQUI, '../ios/p1fast-tv/Sources/TelaGeral.swift'), 'utf8');
  const cs = readFileSync(join(AQUI, '../ios/p1fast-tv/Sources/Cerebro.swift'), 'utf8');
  t('TV web: atual desenhada por fxLinhaForca(fi.atual) e melhor por fi.melhor', /fxLinhaForca\(fi\.atual, fi, e\)/.test(mock) && /fi\.melhor\.kmh/.test(mock));
  t('TV web: largura 1,9 + 3,6 × |G|/gCheio em estilo inline (o CSS não passa por cima)', /FX_BASE = 1\.9, FX_EXTRA = 3\.6/.test(mock) && /style="stroke-width:/.test(mock));
  t('app: Cerebro.swift decodifica fina (casas, gCheio, freioG, melhor, atual)', /struct Fina: Decodable/.test(cs) && /let fina: Fina\?/.test(cs));
  t('app: TelaGeral desenha linhaForca(fa, fi) com 1.9 + 3.6 × |G|/gCheio', /linhaForca\(fa, fi\)/.test(sw) && /1\.9 \+ 3\.6 \* CGFloat\(\(min\(1, abs\(g \?\? 0\) \/ fi\.gCheio\)/.test(sw));
  const pac = readFileSync(join(AQUI, '../ios/p1fast-tv/Resources/cerebro-tv.js'), 'utf8');
  t('pacote do cérebro do app já leva a linha fina (reempacotado)', /FAIXA_FINA/.test(pac) && /function linhaFina/.test(pac));
}

// ── 5) FORÇA DO FREIO (Flávio 09/11, 2º pedido: «a linha de frenagem [...] sempre está com o mesmo ângulo [...] a frenagem
// varia, aperta mais [...] aperta menos [...] oscila»). Na manhã de 31/10 a força oscila de −0,3 a −0,8 G dentro de uma
// freada, mas a velocidade cai 2 a 4 km/h a cada 5 m — na escala da volta inteira isso parece reta. As 2 barrinhas de altura
// fixa (FM/FA) viraram a força casa a casa (altura −G/gCheio): atual em área vermelha, melhor em contorno dourado. ──
{
  const mock = readFileSync(join(AQUI, '../_design-reference/mockup-command-box-vista-piloto.html'), 'utf8');
  const sw = readFileSync(join(AQUI, '../ios/p1fast-tv/Sources/TelaGeral.swift'), 'utf8');
  const ini = mock.indexOf('function fxCorridasFreio(L, fi){'), fim = mock.indexOf('\n  function fxForca(', ini);
  t('TV web: fxCorridasFreio existe e as barrinhas fixas (fxFreadas/FM0/FA0) saíram', ini > 0 && fim > ini && !/fxFreadas|FM0|FA0/.test(mock));
  t('TV web: atual em área (fxForca(fi.atual, fi, true)) e melhor em contorno (fxForca(fi.melhor, fi, false))',
    /fxForca\(fi\.atual, fi, true\)/.test(mock) && /fxForca\(fi\.melhor, fi, false\)/.test(mock));
  t('app: a MESMA régua (G ≤ freioG sobe −G/gCheio, teto 1) em corridasDoFreio, atual em área e melhor em contorno',
    /static func corridasDoFreio/.test(sw) && sw.includes('g <= fi.freioG ? min(1, -g / fi.gCheio) : 0')
    && /forca\(fi\.atual, fi, area: CorG\.freio/.test(sw) && /forca\(fi\.melhor, fi, area: nil, contorno: Cor\.ouro/.test(sw) && !/FM0|FA0|FA1/.test(sw));
  t('app e TV web: mesma faixa vertical da força (FR0 57, FR1 75)', /FR0 = 57\.0, FR1 = 75\.0/.test(sw) && /FR0: 57, FR1: 75/.test(mock));
  let corridas = null;
  try { const FX = { W: 200, FR0: 57, FR1: 75 }; corridas = new Function('FX', mock.slice(ini, fim) + '\nreturn fxCorridasFreio;')(FX); } catch (e) { t('fxCorridasFreio roda', false, String(e)); }
  const { f } = rodar(arqs[1]);
  const fi = f && f.fina;
  if (corridas && fi && fi.melhor) {
    const runs = corridas(fi.melhor, fi);
    const alt = r => r.map(q => (75 - q[1]) / 18);                      // 0 = sem freio … 1 = gCheio
    const viradas = a => { let n = 0, dir = 0; for (let i = 1; i < a.length; i++) { const d = a[i] - a[i - 1]; if (Math.abs(d) < 0.04) continue; const s = Math.sign(d); if (dir && s !== dir) n++; dir = s; } return n; };
    // cada freada da melhor (zonasDeFreada) tem a sua força desenhada
    const cobre = f.melhor.freadas.every(z => runs.some(r => r[0][0] <= z.ate * 200 + 1 && r[r.length - 1][0] >= z.de * 200 - 1));
    t('cada freada da melhor volta tem a força desenhada', f.melhor.freadas.length >= 5 && cobre, { freadas: f.melhor.freadas.length, pedacos: runs.length });
    const grandes = runs.filter(r => r.length >= 15);
    const osc = grandes.map(r => ({ casas: r.length, max: +Math.max(...alt(r)).toFixed(2), viradas: viradas(alt(r)) }));
    t('a força OSCILA dentro das freadas (≥ 4 freadas com 2+ viradas aperta/alivia)', osc.filter(o => o.viradas >= 2).length >= 4, osc);
    t('freada forte de verdade aparece (pico ≥ 0,5 da altura = 0,6 G)', osc.some(o => o.max >= 0.5), osc);
    t('CONTROLE: barra de altura fixa (o desenho antigo) tem 0 viradas — a régua distingue', viradas(new Array(30).fill(0.5)) === 0);
    const vazio = corridas({ kmh: [1, 2, 3], g: [0.1, 0.2, 0.1], ate: 2 }, { casas: 3, freioG: -0.1, gCheio: 1.2 });
    t('CONTROLE: acelerando o tempo todo não desenha força', vazio.length === 0, vazio);
  } else t('fina.melhor da manhã de 31/10', false);
}

console.log(`\nnode-smoke-tv-faixa-fina: ${ok} ok, ${fail} falha(s)`);
process.exit(fail ? 1 : 0);
