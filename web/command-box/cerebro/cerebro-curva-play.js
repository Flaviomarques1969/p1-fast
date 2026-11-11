// ============================================================================
// cerebro-curva-play.js — a conta do PLAY da aba Ponto ideal (TV do navegador), 11/11/2026.
//
// Pedido do Flávio (11/11 ~11h27, ditado): «um botão [...] para a gente poder ver esses dados acontecendo na prática do
// ponto ideal de freada em cada curva. [...] não é replay, é um play. Não precisa aumentar a velocidade nem diminuir [...]
// Quando desliga, fica ela full. Quando dá o play, você vem rodando [...] 50 metros antes do ponto de entrada até 50
// metros depois do ponto de saída. [...] quando dá play, ele vira pause [...] quando você clica no pause, ele pausa e o
// botão vira play de novo».
//
// O QUE ENTREGA, por curva: a JANELA do play (de 50 m antes da linha de entrada até 50 m depois da linha de saída do
// trecho — as duas linhas são as da PISTA ÚNICA, `pagina.trechos.lista[i].de/.ate`, nunca cópia) e, para cada passagem
// que o «Formato da freada» desenha (a MELHOR e as comparadas), a passagem LEITURA A LEITURA do GPS da própria volta
// (RaceBox, 25 por segundo): { s, m, kmh, f } — s = segundos desde que a passagem cruzou o começo da janela
// (relógio do próprio GPS), m = metros da linha de entrada (a mesma régua dos marcos da Frenagem; negativo = antes),
// f = força de freada em G (o G longitudinal com o sinal trocado: positivo = freando), MEDIANA de 5 leituras (0,2 s) —
// tira o espinho de uma leitura sem esticar a freada como a média de 12 m da forma antiga; null quando o G não está zerado.
// Os marcos (pisou · pico · soltou) são os MESMOS da Frenagem que o desenho já mostra — aqui só ganham o segundo em que a
// passagem chegou a cada um (o relógio da volta naquele metro).
// Tempo real: a tela anda pelo relógio; cada passagem anda no PRÓPRIO relógio, as duas largam juntas no começo da
// janela — quem chega antes a um metro é quem passou mais rápido por ele.
// Módulo PURO: a tela (curva-play-tela.js) só desenha.
// ============================================================================

export const ANTES_M = 50;     // o play começa 50 m antes da linha de entrada da curva
export const DEPOIS_M = 50;    // e termina 50 m depois da linha de saída

const r1 = (v) => Math.round(v * 10) / 10 + 0;
const r2 = (v) => Math.round(v * 100) / 100 + 0;
const r3 = (v) => Math.round(v * 1000) / 1000 + 0;
const num = (v) => (typeof v === 'number' && Number.isFinite(v) ? v : null);

/** 1º índice do perfil com p ≥ alvo, a partir de `de` (o mesmo critério da casa da Curva inteira) */
function idxP(perfil, alvo, de = 0) { for (let k = Math.max(0, de); k < perfil.length; k++) if (perfil[k].p >= alvo) return k; return -1; }

/** valor de `campo` no metro absoluto d da volta (interpolado entre as duas leituras vizinhas) */
function emD(perfil, d, campo) {
  if (!perfil.length || d < perfil[0].d || d > perfil[perfil.length - 1].d) return null;
  let lo = 0, hi = perfil.length - 1;
  while (hi - lo > 1) { const m = (lo + hi) >> 1; if (perfil[m].d <= d) lo = m; else hi = m; }
  const a = perfil[lo], b = perfil[hi];
  if (a[campo] == null || b[campo] == null) return null;
  const f = b.d > a.d ? Math.min(1, Math.max(0, (d - a.d) / (b.d - a.d))) : 0;
  return a[campo] + (b[campo] - a[campo]) * f;
}

/** onde a volta cruza a linha de entrada e a de saída do trecho (metros absolutos da volta) */
function linhasDaVolta(v, tr) {
  const perfil = v && Array.isArray(v.perfil) ? v.perfil : null;
  if (!perfil || perfil.length < 3) return null;
  const iE = idxP(perfil, tr.de); if (iE < 0) return null;
  const iS = idxP(perfil, tr.ate, iE); if (iS < 0) return null;
  return { perfil, dEnt: perfil[iE].d, dSai: perfil[iS].d };
}

/**
 * A passagem de UMA volta na janela [deM, ateM] (metros da linha de entrada DELA): as leituras do GPS dentro da janela,
 * mais as duas pontas interpoladas (para a passagem começar exatamente no 1º metro e acabar no último).
 */
function passagemNaJanela(L, deM, ateM) {
  const { perfil, dEnt } = L;
  const t0 = emD(perfil, dEnt + deM, 't'), t1 = emD(perfil, dEnt + ateM, 't');
  if (t0 == null || t1 == null || !(t1 > t0)) return null;
  const ponto = (d) => {
    const kmh = emD(perfil, d, 'kmh'), gl = emD(perfil, d, 'gl'), z = zeradoEm(perfil, d);
    let kp = 0; for (let j = 1; j < perfil.length; j++) if (Math.abs(perfil[j].d - d) < Math.abs(perfil[kp].d - d)) kp = j;
    return { s: r3(emD(perfil, d, 't') - t0), m: r1(d - dEnt), kmh: kmh == null ? null : r1(kmh), f: gl == null || !z ? null : forcaMediana(perfil, kp) };
  };
  const pts = [ponto(dEnt + deM)];
  for (let k = 0; k < perfil.length; k++) {
    const q = perfil[k];
    if (q.d <= dEnt + deM || q.d >= dEnt + ateM) continue;
    pts.push({ s: r3(q.t - t0), m: r1(q.d - dEnt), kmh: q.kmh == null ? null : r1(q.kmh), f: forcaMediana(perfil, k) });
  }
  pts.push(ponto(dEnt + ateM));
  return { duracaoS: r3(t1 - t0), pts };
}
/**
 * força de freada na leitura k = MEDIANA das MEDIANA_N leituras em volta (k−2 … k+2, 0,2 s a 25 por segundo): tira o
 * espinho de uma leitura só sem esticar a freada (a média de 12 m da forma antiga engordava e atrasava as pontas).
 * Leitura sem G zerado (z = false) não entra; menos de 3 leituras boas = sem força.
 */
export const MEDIANA_N = 5;
function forcaMediana(perfil, k) {
  const meio = MEDIANA_N >> 1, xs = [];
  for (let j = k - meio; j <= k + meio; j++) { const q = perfil[j]; if (q && q.gl != null && q.z !== false) xs.push(-q.gl); }
  if (xs.length < 3) return null;
  xs.sort((a, b) => a - b);
  const c = xs.length >> 1;
  return r3(xs.length % 2 ? xs[c] : (xs[c - 1] + xs[c]) / 2);
}
function zeradoEm(perfil, d) {
  let lo = 0, hi = perfil.length - 1;
  while (hi - lo > 1) { const m = (lo + hi) >> 1; if (perfil[m].d <= d) lo = m; else hi = m; }
  return perfil[lo].z !== false && perfil[hi].z !== false;
}

/** o segundo em que a passagem chegou ao metro m (pelas leituras da própria passagem) */
function segundoNoMetro(pts, m) {
  if (m == null || !pts.length || m < pts[0].m || m > pts[pts.length - 1].m) return null;
  for (let k = 1; k < pts.length; k++) {
    const a = pts[k - 1], b = pts[k];
    if (m >= a.m && m <= b.m) return r2(b.m > a.m ? a.s + (b.s - a.s) * (m - a.m) / (b.m - a.m) : a.s);
  }
  return null;
}

/**
 * O play de UMA curva do pacote da Curva inteira.
 * @param {object} pagina  PacoteVolta (a MESMA página que gerou a Curva inteira: voltas com perfil + trechos.lista)
 * @param {object} t       um trecho de curvaInteiraDoPacote(...).trechos (ok, com `freada`)
 * @returns {{ ok, motivo, i, nome, deM, ateM, saidaM, passagens: [{ volta, ref, duracaoS, pts, marcos }] , fMax, kmhMin, kmhMax }}
 */
export function playDaCurva(pagina, t) {
  const fora = (motivo) => ({ ok: false, motivo, i: t ? t.i : null, nome: t ? t.nome : null, passagens: [] });
  if (!t || !t.ok) return fora(t && t.motivo ? t.motivo : 'curva sem pacote');
  if (!t.freada || !Array.isArray(t.freada.passagens) || !t.freada.passagens.length) return fora('curva sem a freada medida');
  const tr = pagina && pagina.trechos && Array.isArray(pagina.trechos.lista) ? pagina.trechos.lista[t.i] : null;
  if (!tr) return fora('trecho fora da pista única');
  const voltas = pagina && Array.isArray(pagina.voltas) ? pagina.voltas : [];
  const ref = t.freada.passagens.find((p) => p.ref) || t.freada.passagens[0];
  const linhas = new Map();
  for (const p of t.freada.passagens) { const L = linhasDaVolta(voltas.find((v) => v.n === p.volta), tr); if (L) linhas.set(p.volta, L); }
  const LR = linhas.get(ref.volta);
  if (!LR) return fora('sem o GPS da melhor passagem (V' + ref.volta + ')');
  // a janela: 50 m antes da entrada até 50 m depois da saída da MELHOR; se alguma volta não tem os 50 m de antes
  // (curva logo depois da largada da volta), a janela começa onde todas têm leitura
  const saidaM = LR.dSai - LR.dEnt;
  let deM = -ANTES_M, ateM = saidaM + DEPOIS_M;
  for (const L of linhas.values()) {
    deM = Math.max(deM, L.perfil[0].d - L.dEnt);
    ateM = Math.min(ateM, L.perfil[L.perfil.length - 1].d - L.dEnt);
  }
  // décimos de metro, por dentro; a folga de 1e-6 segura o erro do ponto flutuante (444,7 viraria 444,6999… → 444,6)
  deM = r1(Math.ceil(deM * 10 - 1e-6) / 10); ateM = r1(Math.floor(ateM * 10 + 1e-6) / 10);
  if (!(ateM > deM + 10)) return fora('janela do play curta demais');
  const passagens = [];
  let fMax = null, kmhMin = null, kmhMax = null;
  for (const p of t.freada.passagens) {
    const L = linhas.get(p.volta); if (!L) continue;
    const x = passagemNaJanela(L, deM, ateM); if (!x) continue;
    for (const q of x.pts) {
      if (q.f != null) fMax = fMax == null ? q.f : Math.max(fMax, q.f);
      if (q.kmh != null) { kmhMin = kmhMin == null ? q.kmh : Math.min(kmhMin, q.kmh); kmhMax = kmhMax == null ? q.kmh : Math.max(kmhMax, q.kmh); }
    }
    const mk = p.marcos || {}, marco = (o, extra) => (o && num(o.m) != null ? { m: o.m, s: segundoNoMetro(x.pts, o.m), ...extra } : null);
    passagens.push({ volta: p.volta, ref: !!p.ref, duracaoS: x.duracaoS, pts: x.pts,
      marcos: { pisou: marco(mk.pisou, { kmh: mk.pisou ? num(mk.pisou.kmh) : null }), pico: marco(mk.pico, { f: mk.pico ? num(mk.pico.f) : null }),
        soltou: marco(mk.soltou, { kmh: mk.soltou ? num(mk.soltou.kmh) : null }), minima: marco(mk.minima, { kmh: mk.minima ? num(mk.minima.kmh) : null }) } });
  }
  if (!passagens.some((p) => p.volta === ref.volta)) return fora('sem o GPS da melhor passagem na janela');
  return { ok: true, motivo: null, i: t.i, nome: t.nome, deM, ateM, entradaM: 0, saidaM: r1(saidaM), fMax, kmhMin, kmhMax, passagens };
}

// a tela pede a cada repintura; a conta só roda quando o trecho é outro objeto (o pacote da casa é o mesmo enquanto nada mudou)
const memo = new WeakMap();
export function playDoTrecho(pagina, t) {
  if (!t || typeof t !== 'object') return playDaCurva(pagina, t);
  const visto = memo.get(t);
  if (visto && visto.pagina === pagina) return visto.pacote;
  const pacote = playDaCurva(pagina, t);
  memo.set(t, { pagina, pacote });
  return pacote;
}

/** onde cada passagem está no segundo `s` do play: {m, kmh, f, chegou} (chegou = já passou do fim da janela) */
export function ondeNoSegundo(passagem, s) {
  const pts = passagem.pts;
  if (s <= 0) return { ...pts[0], k: 0, chegou: false };
  if (s >= passagem.duracaoS) return { ...pts[pts.length - 1], k: pts.length - 1, chegou: true };
  let lo = 0, hi = pts.length - 1;
  while (hi - lo > 1) { const md = (lo + hi) >> 1; if (pts[md].s <= s) lo = md; else hi = md; }
  const a = pts[lo], b = pts[hi], fr = b.s > a.s ? (s - a.s) / (b.s - a.s) : 0;
  const mix = (x, y) => (x == null || y == null ? (fr < 0.5 ? x : y) : x + (y - x) * fr);
  return { s, m: mix(a.m, b.m), kmh: mix(a.kmh, b.kmh), f: mix(a.f, b.f), k: lo, chegou: false };
}

/** o segundo em que a passagem passou pelo metro m (null fora da janela) — para a diferença de tempo no mesmo metro */
export function segundoNoMetroDa(passagem, m) { return segundoNoMetro(passagem.pts, m); }

export default { playDaCurva, playDoTrecho, ondeNoSegundo, segundoNoMetroDa, ANTES_M, DEPOIS_M, MEDIANA_N };
