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
  t('TV web: atual e melhor desenhadas por fxLinhaForca (fi.atual / fi.melhor)', /fxLinhaForca\(fi\.atual, fi, e, 'atual'\)/.test(mock) && /fxLinhaForca\(fi\.melhor, fi, e, 'melhor'\)/.test(mock));
  t('TV web: largura e opacidade do traço em estilo inline (o CSS não passa por cima)', /style="stroke-width:' \+ chave\.w\.toFixed\(2\) \+ 'px;stroke-opacity:/.test(mock));
  t('app: Cerebro.swift decodifica fina (casas, gCheio, freioG, melhor, atual)', /struct Fina: Decodable/.test(cs) && /let fina: Fina\?/.test(cs));
  t('app: TelaGeral desenha linhaForca(fa, fi, tracoAtual) e linhaForca(fm, fi, tracoMelhor), q = |G|/gCheio em oitavos',
    /linhaForca\(fa, fi, Self\.tracoAtual\)/.test(sw) && /linhaForca\(fm, fi, Self\.tracoMelhor\)/.test(sw) && sw.includes('(min(1, abs(g!) / fi.gCheio) * 8).rounded() / 8'));
  const pac = readFileSync(join(AQUI, '../ios/p1fast-tv/Resources/cerebro-tv.js'), 'utf8');
  t('pacote do cérebro do app já leva a linha fina (reempacotado)', /FAIXA_FINA/.test(pac) && /function linhaFina/.test(pac));
}

// ── 5) BARRINHAS POR FASE + TRAÇO PELA FORÇA (Flávio 09/11 ~20h3x: «volta com o gráfico de barrinha, pode colocar freada,
// aceleração e rolagem» e «melhore o desenho da linha contínua [...] especialmente na freada»). A área «força do freio» das
// 15h24 saiu; as 2 barrinhas (melhor FM, atual FA) voltaram, pintadas casa a casa pela fase do CÉREBRO (fina.*.fase, régua
// faseDe); a força da freada mora no traço da linha (largura e opacidade por |G|), com a MESMA tabela na TV web e no app. ──
{
  const mock = readFileSync(join(AQUI, '../_design-reference/mockup-command-box-vista-piloto.html'), 'utf8');
  const sw = readFileSync(join(AQUI, '../ios/p1fast-tv/Sources/TelaGeral.swift'), 'utf8');
  const cs = readFileSync(join(AQUI, '../ios/p1fast-tv/Sources/Cerebro.swift'), 'utf8');
  const { faseDe, G_FREIO } = await import('../web/command-box/cerebro/cerebro-gps-tv.js');
  const { f } = rodar(arqs[1]);
  const fi = f && f.fina, fm = fi && fi.melhor;
  // 5a) cérebro: a fase existe, tem só F/A/R/. e é a régua faseDe
  t('cérebro: fina.melhor.fase com 1000 letras F/A/R/.', !!fm && typeof fm.fase === 'string' && fm.fase.length === 1000 && /^[FAR.]+$/.test(fm.fase), fm && typeof fm.fase);
  if (fm && typeof fm.fase === 'string') {
    const runs = fm.fase.match(/(.)\1*/g) || [], F = runs.filter(r => r[0] === 'F');
    let pos = 0; const pedF = []; for (const r of runs) { if (r[0] === 'F') pedF.push([pos, pos + r.length - 1]); pos += r.length; }
    const cobre = f.melhor.freadas.every(z => pedF.some(([a, b]) => a <= z.ate * 1000 + 2 && b >= z.de * 1000 - 2));
    t('cada freada da melhor volta cai num pedaço F da barrinha', cobre && F.length >= f.melhor.freadas.length - 1, { freadas: f.melhor.freadas.length, pedacosF: F.length });
    const cnt = { F: 0, A: 0, R: 0 }; for (const ch of fm.fase) if (cnt[ch] != null) cnt[ch]++;
    t('volta real: aceleração domina, freada aparece, rolagem existe mas é pouca (reta em alta NÃO é rolagem)', cnt.A > 500 && cnt.F > 80 && cnt.R > 0 && cnt.R < 150, cnt);
    let conf = 0, bate = 0;
    for (let k = 0; k < 1000; k++) { const g = fm.g[k]; if (g == null || g > G_FREIO - 0.05) continue; conf++; if (fm.fase[k] === 'F') bate++; }
    t('freio claro (G ≤ −0,15) é F em ≥ 97% das casas (régua faseDe)', conf > 50 && bate / conf >= 0.97, { conf, bate });
  }
  const atl = fi && fi.atual;
  t('cérebro: fina.atual.fase também vem', !atl || (typeof atl.fase === 'string' && atl.fase.length === 1000));
  // 5b) fasesDaLinha: controles sintéticos
  if (M.fasesDaLinha) {
    const N = 40, tm = Array.from({ length: N }, (_, k) => k * 0.15);
    const pl = (v) => new Array(N).fill(v);
    t('CONTROLE: G +0,3 o tempo todo = só A', M.fasesDaLinha(pl(0.3), N - 1, pl(150), tm) === 'A'.repeat(N));
    t('CONTROLE: G 0 com velocidade parada (reta em alta) = A, não rolagem', /^A+$/.test(M.fasesDaLinha(pl(0), N - 1, pl(160), tm)));
    t('CONTROLE: G 0 com a velocidade caindo 5 km/h/s = R (rolagem)', /^R+$/.test(M.fasesDaLinha(pl(0), N - 1, tm.map(x => 160 - 5 * x), tm).slice(2, N - 2)));
    const um = pl(0.3); um[20] = -0.5;
    t('CONTROLE: 1 casa de freio solta no meio da aceleração (ruído) fica A', M.fasesDaLinha(um, N - 1, pl(150), tm) === 'A'.repeat(N));
    const lg = pl(0.3); for (let k = 15; k < 25; k++) lg[k] = -0.6;
    t('CONTROLE: 10 casas de freio = F de verdade', M.fasesDaLinha(lg, N - 1, pl(150), tm).slice(15, 25) === 'F'.repeat(10));
    t('CONTROLE: sem leitura = «.»', M.fasesDaLinha([null, null, 0.3], 2, null, null).startsWith('..'));
    t('régua única: fasesDaLinha usa faseDe (freio −0,10 = F)', faseDe(-0.1) === 'freio' && M.fasesDaLinha(pl(-0.1), N - 1, pl(150), tm) === 'F'.repeat(N));
  } else t('fasesDaLinha exportada pelo cérebro', false);
  // 5c) telas: a área da força saiu, as barrinhas voltaram com a fase, mesma geometria
  t('TV web: área da força saiu (fxForca/fxCorridasFreio/FR0/fx-forca)', !/fxForca|fxCorridasFreio|FR0|FR1|fx-forca/.test(mock));
  t('TV web: barrinhas fxBarraFase(fi.melhor, FM) e fxBarraFase(fi.atual, FA)', /fxBarraFase\(fi\.melhor, fi, FX\.FM0, FX\.FM1\)/.test(mock) && /fxBarraFase\(fi\.atual, fi, FX\.FA0, FX\.FA1\)/.test(mock));
  t('app: área da força saiu (corridasDoFreio/FR0)', !/corridasDoFreio|FR0|FR1/.test(sw));
  t('app: barraFase(fi.melhor, FM) e barraFase(fi.atual, FA) pela fase do cérebro', /barraFase\(fi\.melhor, fi, Self\.FM0, Self\.FM1/.test(sw) && /barraFase\(fi\.atual, fi, Self\.FA0, Self\.FA1/.test(sw) && /pedacosDaFase\(L\?\.fase\)/.test(sw));
  t('app: Cerebro.swift decodifica a fase', /let fase: String\? \}/.test(cs));
  t('app e TV web: mesma geometria (V1 64, FM 66,5–70,5, FA 72–76, D 78–97)',
    sw.includes('V0 = 2.0, V1 = 64.0, FM0 = 66.5, FM1 = 70.5, FA0 = 72.0, FA1 = 76.0, D0 = 78.0, D1 = 97.0')
    && mock.includes('var FX = { W: 200, V0: 2, V1: 64, FM0: 66.5, FM1: 70.5, FA0: 72, FA1: 76, D0: 78, D1: 97 };'));
  // mesma tabela do traço nos dois
  const nums = (txt) => (txt.match(/(?<![\w.])-?\d+(?:\.\d+)?/g) || []).map(Number);   // só número solto (não o 0 de «w0»)
  const tw = mock.slice(mock.indexOf('var FX_TRACO = {'), mock.indexOf('};', mock.indexOf('var FX_TRACO = {')));
  const ta = sw.slice(sw.indexOf('static let tracoAtual'), sw.indexOf('\n', sw.indexOf('static let tracoMelhor')));
  const nw = nums(tw.replace(/#[0-9A-Fa-f]{6}/g, '')), na = nums(ta.replace(/0x[0-9A-Fa-f]+/g, ''));
  t('traço: a MESMA tabela (largura e opacidade, freada e fora) na TV web e no app', nw.length === 16 && JSON.stringify(nw) === JSON.stringify(na), { web: nw, app: na });
  // 5d) roda o desenho da TV web nos dados reais
  const pega = (nome, ate) => { const i = mock.indexOf('function ' + nome + '('); return mock.slice(i, mock.indexOf(ate, i)); };
  let barra = null, linha = null;
  try {
    const FX = { W: 200, V0: 2, V1: 64, FM0: 66.5, FM1: 70.5, FA0: 72, FA1: 76 };
    barra = new Function('FX', pega('fxBarraFase', '\n  function fxS(') + '\nreturn fxBarraFase;')(FX);
    const corpo = mock.slice(mock.indexOf('var FX_TRACO = {'), mock.indexOf('  // barrinha da fase (09/11'));
    linha = new Function('FX', 'function fxX(k, n){ return ((k + 0.5) / n * FX.W).toFixed(1); }\nfunction fxY(v, e){ return (FX.V1 - (Math.max(e.lo, Math.min(e.hi, v)) - e.lo) / (e.hi - e.lo) * (FX.V1 - FX.V0)).toFixed(1); }\n'
      + corpo + '\nreturn fxLinhaForca;')(FX);
  } catch (e) { t('desenho da TV web roda fora da página', false, String(e)); }
  if (barra && fm) {
    const svg = barra(fm, fi, 66.5, 70.5);
    const nF = (svg.match(/data-fx-fase="F"/g) || []).length, nA = (svg.match(/data-fx-fase="A"/g) || []).length;
    t('TV web: barrinha da melhor desenha os pedaços de freada e aceleração', nF >= 5 && nA >= 5, { nF, nA });
    t('CONTROLE: barrinha sem fase não desenha nada', barra({ kmh: [] }, fi, 0, 1) === '' && barra({ fase: '....' }, { casas: 4 }, 0, 1) === '');
  }
  if (linha && fm) {
    const svg = linha(fm, fi, { lo: 60, hi: 180 }, 'melhor');
    // dentro de cada freada: a sequência de larguras do traço sobe e desce (aperta/alivia) — não é traço uniforme
    const pls = [...svg.matchAll(/stroke-width:([\d.]+)px;stroke-opacity:([\d.]+)" data-fx-g="(\w+)"/g)].map(m => ({ w: +m[1], o: +m[2], t: m[3] }));
    const blocos = []; let cur = [];
    for (const p of pls) { if (p.t === 'freio') cur.push(p.w); else { if (cur.length) blocos.push(cur); cur = []; } }
    if (cur.length) blocos.push(cur);
    const viradas = a => { let n = 0, dir = 0; for (let i = 1; i < a.length; i++) { const d = a[i] - a[i - 1]; if (!d) continue; const sg = Math.sign(d); if (dir && sg !== dir) n++; dir = sg; } return n; };
    const osc = blocos.map(b => ({ trechos: b.length, viradas: viradas(b), max: Math.max(...b) }));
    t('melhor: o traço da freada engrossa e afina (≥ 4 freadas com 2+ viradas aperta/alivia)', osc.filter(o => o.viradas >= 2).length >= 4, osc);
    t('melhor: freada forte engrossa de verdade (≥ 2,9 px = 1,4 + 3,0 × ½)', osc.some(o => o.max >= 2.9), osc);
    const fora = pls.filter(p => p.t !== 'freio');
    t('CONTROLE: fora da freada a melhor é uniforme (1,4 px, 0,8)', fora.length > 0 && fora.every(p => p.w === 1.4 && p.o === 0.8), fora.slice(0, 3));
    const sAt = linha({ kmh: [150, 149, 148, 147], g: [-1.2, -0.12, -1.2, -0.12], ate: 3 }, { casas: 4, freioG: -0.1, gCheio: 1.2 }, { lo: 60, hi: 180 }, 'atual');
    const ws = [...sAt.matchAll(/stroke-width:([\d.]+)px;stroke-opacity:([\d.]+)/g)].map(m => [+m[1], +m[2]]);
    t('atual: freio cheio = 7,0 px e opacidade 1; freio leve (0,12 G) ≈ 2,3 px e ≈ 0,52', ws.some(([w, o]) => w === 7 && o === 1) && ws.some(([w, o]) => w < 2.4 && o < 0.6), ws);
  }
}

console.log(`\nnode-smoke-tv-faixa-fina: ${ok} ok, ${fail} falha(s)`);
process.exit(fail ? 1 : 0);
