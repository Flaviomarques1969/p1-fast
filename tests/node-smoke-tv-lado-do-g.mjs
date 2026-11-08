// node-smoke-tv-lado-do-g.mjs — CATRACA do pedido de 08/11/2026 (Flávio, olhando a TV do box): «a força G no TV box
// está com a esquerda e a direita invertida». Casa: web/command-box/cerebro/lado-do-g.js, ligada no cerebro-gps-tv.js.
// Convenção do contrato: gLat + = curva à DIREITA; as duas telas (TV do navegador desenharNuvem e app da Apple TV
// NuvemForcaG) põem o lateral no eixo x com + para a DIREITA.
// Régua INDEPENDENTE do cérebro: o lado de cada curva sai das linhas da gravação (lat/lon/km/h de cada fix, janela
// CENTRADA de ±12 fixes como a prova dos eixos de 27/10), não do lado-do-g.js (que usa janela para trás).
// Mutação: CEREBRO=<cópia do cerebro-gps-tv.js na mesma pasta> roda a prova contra outra versão (a antiga REPROVA).
import { readFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import { pathToFileURL } from 'node:url';
const { criarCerebroGpsTv } = await import(process.env.CEREBRO ? pathToFileURL(process.env.CEREBRO).href : '../web/command-box/cerebro/cerebro-gps-tv.js');
const { criarLadoDoG, APRENDER_MIN } = await import('../web/command-box/cerebro/lado-do-g.js');

let ok = 0, fail = 0;
const t = (nome, cond, extra) => { if (cond) { ok++; console.log('  ok ', nome); } else { fail++; console.log('  FAIL', nome, extra !== undefined ? JSON.stringify(extra) : ''); } };

// ── a gravação de 31/10 (manhã), no formato do canal (mesma leitura das outras catracas da TV) ──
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
  gzCru: l.Dados.gz,
})).filter(p => Number.isFinite(p.lat) && Number.isFinite(p.lng) && Number.isFinite(p.tWall)).sort((a, b) => a.tWall - b.tWall);

// ── régua: lado de cada fix pela geometria (rumo de bússola, + = virando à direita), janela centrada ──
const brg = (a, b) => {
  const r = Math.PI / 180, la = a.lat * r, lb = b.lat * r, dl = (b.lng - a.lng) * r;
  return Math.atan2(Math.sin(dl) * Math.cos(lb), Math.cos(la) * Math.sin(lb) - Math.sin(la) * Math.cos(lb) * Math.cos(dl)) / r;
};
const curvaDoFix = new Map();   // tWall → G lateral pela geometria (+ = direita)
for (let i = 12; i < canal.length - 12; i++) {
  const p = canal[i];
  if (!(p.kmh >= 30)) continue;
  const dh = ((brg(canal[i + 1], canal[i + 12]) - brg(canal[i - 12], canal[i - 1])) + 540) % 360 - 180;
  const dtS = (canal[i + 6].tWall - canal[i - 6].tWall) / 1000;
  if (!(dtS > 0)) continue;
  curvaDoFix.set(p.tWall, (p.kmh / 3.6) * (dh * Math.PI / 180) / dtS / 9.80665);
}
const corr = (xs, ys) => {
  const n = xs.length, mx = xs.reduce((s, v) => s + v, 0) / n, my = ys.reduce((s, v) => s + v, 0) / n;
  let sxy = 0, sx = 0, sy = 0;
  for (let i = 0; i < n; i++) { sxy += (xs[i] - mx) * (ys[i] - my); sx += (xs[i] - mx) ** 2; sy += (ys[i] - my) ** 2; }
  return sxy / Math.sqrt(sx * sy);
};

// ════ 0) régua ligada: a gravação de 31/10 tem o lado TROCADO (RaceBox de cabeça para baixo) ════
{
  const xs = [], ys = [];
  for (const p of canal) if (p.zeroOk && typeof p.gLat === 'number' && curvaDoFix.has(p.tWall)) { xs.push(p.gLat); ys.push(curvaDoFix.get(p.tWall)); }
  const c = corr(xs, ys);
  t('régua ligada: na gravação de 31/10 o gLat publicado vai CONTRA a curva do GPS (correlação < −0,9)', xs.length > 5000 && c < -0.9, [xs.length, Math.round(c * 1000) / 1000]);
  const parados = canal.filter(p => p.kmh < 0.5 && typeof p.gzCru === 'number');
  const gz = parados.reduce((s, p) => s + p.gzCru, 0) / parados.length;
  t('a causa: aparelho de cabeça para baixo (gz parado negativo; em 27/10, de pé, era +1,01)', parados.length > 100 && gz < -0.5, Math.round(gz * 1000) / 1000);
}

// passa a gravação pelo cérebro; a cada 5 pontos aceitos olha o G ao vivo do círculo (o que a nuvem desenha)
function rodar(pts) {
  const c = criarCerebroGpsTv({ guardarVoltas: true });
  const amostras = [];
  let k = 0, aprendeuT = null, voltasAoAprender = null;
  for (const p of pts) {
    if (!c.feedGps(p)) continue;
    if (++k % 5) continue;
    const s = c.snapshot(p.tWall);
    const lado = s.circuloG && s.circuloG.lado;
    if (aprendeuT == null && lado && lado.sinal !== 0) { aprendeuT = p.tWall; voltasAoAprender = s.voltas.length; }
    const v = s.circuloG && s.circuloG.vivo;
    if (v && v.zeroOk && typeof v.a === 'number' && curvaDoFix.has(p.tWall)) amostras.push({ t: p.tWall, a: v.a, curva: curvaDoFix.get(p.tWall), aprendido: lado && lado.sinal !== 0 });
  }
  return { s: c.snapshot(), amostras, aprendeuT, voltasAoAprender };
}
// curva firme (|G lateral pela geometria| ≥ 0,4) depois de aprender: o G ao vivo tem o lado da curva?
const placar = (am) => { const f = am.filter(x => x.aprendido && Math.abs(x.curva) >= 0.4 && Math.abs(x.a) >= 0.15);
  const certo = f.filter(x => Math.sign(x.a) === Math.sign(x.curva)).length; return { n: f.length, certo, frac: f.length ? certo / f.length : 0 }; };

// ════ 1) a gravação real: o cérebro aprende que veio trocado e desvira ════
const R = rodar(canal);
{
  const lado = R.s.circuloG.lado;
  t('cérebro aprendeu o lado: sinal −1 (veio trocado), concordância ≥ 0,9', lado && lado.sinal === -1 && lado.concordancia >= 0.9 && lado.leituras >= APRENDER_MIN, lado);
  t('aprende cedo: antes de a 1ª volta fechar (na volta de saída do box)', R.aprendeuT != null && R.voltasAoAprender === 0, [R.aprendeuT, R.voltasAoAprender]);
  const p = placar(R.amostras);
  t('curva à DIREITA vira + e à ESQUERDA vira − no G ao vivo (≥ 97% das leituras de curva firme)', p.n > 300 && p.frac >= 0.97, p);
  const dir = R.amostras.filter(x => x.aprendido && x.curva >= 0.4 && Math.abs(x.a) >= 0.15), esq = R.amostras.filter(x => x.aprendido && x.curva <= -0.4 && Math.abs(x.a) >= 0.15);
  t('tem curva dos dois lados na régua (senão o placar não prova os dois sentidos)', dir.length > 100 && esq.length > 100, [dir.length, esq.length]);
  // volta guardada (fantasma, nuvem da melhor, comparação): o ga de cada ponto do perfil tem o lado da curva do GPS.
  // 08/11 (mutação): a versão anterior desta checagem só contava pontos e passava no cérebro antigo — régua cega.
  const v3 = R.s.voltas.find(v => v.n === 3) || {};
  const perfil = v3.perfil || [], t0 = v3.trechos && v3.trechos[0] ? v3.trechos[0].inicioT : null;
  const tsCurva = [...curvaDoFix.keys()].sort((a, b) => a - b);
  const curvaPerto = (alvo) => { let lo = 0, hi = tsCurva.length - 1;
    while (lo < hi) { const m = (lo + hi) >> 1; if (tsCurva[m] < alvo) lo = m + 1; else hi = m; }
    const cand = [tsCurva[lo], tsCurva[lo - 1]].filter(x => x != null && Math.abs(x - alvo) <= 15);
    cand.sort((a, b) => Math.abs(a - alvo) - Math.abs(b - alvo)); return cand.length ? curvaDoFix.get(cand[0]) : null; };
  const gxs = [], gys = [];
  if (t0 != null) for (const q of perfil) {
    if (!q.z || typeof q.ga !== 'number') continue;
    const c = curvaPerto(t0 + q.t * 1000); if (c != null) { gxs.push(q.ga); gys.push(c); }
  }
  const cp = gxs.length > 2 ? corr(gxs, gys) : 0;
  t('perfil da volta 3 guardado com o lateral desvirado (correlação ga × curva do GPS > +0,9)', gxs.length > 1000 && cp > 0.9,
    [perfil.length, gxs.length, Math.round(cp * 1000) / 1000]);
}

// ════ 2) controle IDEMPOTENTE: notebook já publicando o lado certo → nada muda (sem virar duas vezes) ════
{
  const certo = canal.map(p => ({ ...p, gLat: typeof p.gLat === 'number' ? -p.gLat : p.gLat }));
  const C = rodar(certo);
  t('controle: com o lado certo na fonte, o aprendido é +1', C.s.circuloG.lado?.sinal === 1, C.s.circuloG.lado);
  const p = placar(C.amostras);
  t('controle: G ao vivo segue com o lado da curva (≥ 97%) — não desvira o que veio certo', p.n > 300 && p.frac >= 0.97, p);
}

// ════ 3) controle SEM CURVA: reta → não aprende, passa como veio ════
{
  const L = criarLadoDoG();
  for (let i = 0; i < 500; i++) L.ler({ t: i * 40, lat: -15.8 + i * 1e-5, lng: -47.9, kmh: 120, gLat: 0.3, zeroOk: true });
  t('controle: reta não decide lado (sinal 0) e o gLat passa como veio', L.sinal() === 0 && L.corrigir(0.7) === 0.7 && L.corrigir(-0.4) === -0.4, L.estado());
  const L2 = criarLadoDoG();
  for (let i = 0; i < 500; i++) L2.ler({ t: i * 40, lat: -15.8 + i * 1e-5, lng: -47.9, kmh: 120, gLat: 0.3, zeroOk: false });
  t('controle: sem zero do box não aprende', L2.estado().leituras === 0, L2.estado());
}

// ════ 4) curva sintética: círculo à direita com o gLat certo (+) e trocado (−) ════
{
  const circulo = (sinalG, gFixo = null) => { const L = criarLadoDoG(); const R0 = 60, v = 20, w = v / R0;   // 72 km/h, 0,68 G
    const lat0 = -15.8, mLat = 110540, mLng = 111320 * Math.cos(lat0 * Math.PI / 180);
    for (let i = 0; i < 400; i++) { const tS = i * 0.04, th = w * tS;   // rumo cresce = virando à direita (sentido horário)
      const e = R0 * (1 - Math.cos(th)), n = R0 * Math.sin(th);
      L.ler({ t: tS * 1000, lat: lat0 + n / mLat, lng: -47.9 + e / mLng, kmh: v * 3.6, gLat: gFixo ?? sinalG * v * w / 9.80665, zeroOk: true }); }
    return L; };
  const a = circulo(+1), b = circulo(-1);
  t('círculo à direita com gLat + → sinal +1', a.sinal() === 1, a.estado());
  t('círculo à direita com gLat − (aparelho virado) → sinal −1 e corrigir devolve +', b.sinal() === -1 && b.corrigir(-0.68) === 0.68, b.estado());
  // 08/11 (triagem do smoke gps-tv): curva firme pelo GPS mas o sensor quase sem força lateral não decide o lado
  const fraco = circulo(+1, -0.1);
  t('controle: curva firme com o sensor em −0,1 G (abaixo do mínimo) não decide lado', fraco.sinal() === 0 && fraco.estado().leituras === 0, fraco.estado());
}

// ════ 5) as duas telas põem o lateral + à DIREITA (a correção vale para o que ele vê) ════
{
  const mock = readFileSync(new URL('../_design-reference/mockup-command-box-vista-piloto.html', import.meta.url), 'utf8');
  const i = mock.indexOf('function desenharNuvem'), corpo = i >= 0 ? mock.slice(i, i + 3000) : '';
  t('TV do navegador: casa da nuvem em x = +lateral (c[1] * k) e ponto ao vivo em x = +a (p.a * k)',
    /x="' \+ \(c\[1\] \* k - w \/ 2\)/.test(corpo) && /return \(p\.a \* k\)/.test(corpo), corpo.length);
  const sw = readFileSync(new URL('../ios/p1fast-tv/Sources/TelaGeral.swift', import.meta.url), 'utf8');
  t('app da Apple TV: casa em p(a * kG, −l * kG) e ponto ao vivo em p(v.a * kG, …) com p(x) = cx + x·s',
    /CGPoint\(x: cx \+ x \* s/.test(sw) && /p\(a \* kG, -l \* kG\)/.test(sw) && /p\(v\.a \* kG, -v\.l \* kG\)/.test(sw));
}

console.log(`\nnode-smoke-tv-lado-do-g: ${ok} ok, ${fail} falha`);
process.exit(fail ? 1 : 0);
