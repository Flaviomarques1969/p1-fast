// comparar-g-ft470-racebox.mjs — COMPARADOR do G da FuelTech FT470 × o G do RaceBox, depois da sessão.
//
// Pedido do Flávio, 27/11/2026 ~19h40–19h45: «nós vamos usar os acelerômetros da FT470 [...] parece que faz a 100 Hz, 4 vezes mais que o
// Racebox, mas parece que ela grava em 200 Hz, como é que a gente acessa esses 200 Hz?» e «Então vamos também fazer em paralelo, nós já
// temos o da RaceBox, vamos fazer da FT e vamos entender como é que está a qualidade dos dados, como é que melhora para a gente.»
//
// Entrada: a gravação do notebook (.jsonl do SessionRecorder: registros «gps» do RaceBox com gLong/gLat e registros «gft» com as leituras
// cruas da central — Ft470GParaleloTests prova o formato) ou o formato das partes do sessao_dumps (JSON, .json.gz). Nada é enviado a
// lugar nenhum: só lê o arquivo e escreve o laudo no terminal.
//
// O que mede, por fonte da FT («606» = mensagem 7 dos broadcasts legados; «tr» = transmissão de tempo real):
//  - TAXA REAL: quadros por segundo e valores NOVOS por segundo (com o «Intervalo de envio» em 0,005 s a FT manda 200 quadros/s, mas
//    se o sensor só mede 100 vezes por segundo, metade repete o valor — é isso que responde «como a gente acessa esses 200 Hz»);
//  - EIXO, SINAL e ESCALA: qual canal da FT acompanha o G longitudinal e o lateral do RaceBox (correlação), se o sinal está invertido
//    (caixa montada virada) e quantas unidades cruas valem 1 G (regressão; o Guia CAN v1.2 diz «aceleração ×100» — aqui se MEDE);
//  - ATRASO: quanto depois do RaceBox a FT mostra o mesmo movimento, na linha do tempo do notebook (correlação cruzada ±500 ms);
//  - TREMIDA (ruído): o quanto cada sinal treme em volta da própria média de 200 ms, em G;
//  - CONCORDÂNCIA: diferença típica (RMS) entre a FT já convertida em G e o RaceBox, no atraso medido;
//  - PICOS: frenagem mais forte e maior lateral de cada um (média de 100 ms).
// Recusa (fail-closed): sem leitura da FT, sem G do RaceBox, sobreposição curta ou nenhum canal que acompanhe o RaceBox = REPROVA, com o
// motivo — nunca um número inventado.
//
// Linha do tempo: base «mono» (o relógio do gravador, quando os registros trazem TMono): FT = TMono do lote + dt de cada leitura; RaceBox =
// hora do fix (TWall, espaçada pelo GPS) − a diferença típica (mediana) entre hora do fix e chegada — o RaceBox fica onde ele costuma
// chegar ao notebook. Sem TMono (formato antigo das partes): base «wall» (hora do GPS), e o atraso passa a incluir a viagem do Bluetooth.
//
// Uso: node tools/comparar-g-ft470-racebox.mjs <arquivo.jsonl|.json|.json.gz> [--json]
// Saída 0 = comparável · 1 = REPROVA (motivo no laudo) · 2 = uso errado.
import { readFileSync, realpathSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import { fileURLToPath } from 'node:url';

export const CANAIS_FT = Object.freeze(['long', 'lat', 'incF', 'incL']);
export const NOME_CANAL = Object.freeze({ long: 'longitudinal', lat: 'lateral', incF: 'inclinação frontal', incL: 'inclinação lateral' });
export const ESCALA_GUIA = 100;          // Guia Técnico CAN FT700/FT470 v1.2, p.34: «aceleração 100» — hipótese a conferir
export const GRADE_MS = 10;              // grade comum de 100 pontos por segundo
export const ATRASO_MAX_MS = 500;
export const VAO_MAX_MS = 200;           // sem leitura vizinha a menos disto, o ponto da grade fica vazio (não inventa)
export const CASA_MIN = 0.7;             // |correlação| a partir da qual o canal da FT «casa» com o eixo do RaceBox
export const FRACO_MIN = 0.4;            // entre 0,4 e 0,7 = «fraco»; abaixo = «não casa»
export const SOBREPOSICAO_MIN_S = 10;
export const JANELA_TREMIDA_MS = 200;
export const JANELA_PICO_MS = 100;

const num = (v) => (typeof v === 'number' && Number.isFinite(v) ? v : null);
const campo = (r, a, b) => (r[a] !== undefined ? r[a] : r[b]);
export function mediana(xs) {
  const a = xs.filter((x) => Number.isFinite(x)).sort((p, q) => p - q);
  if (!a.length) return null;
  const m = a.length >> 1;
  return a.length % 2 ? a[m] : (a[m - 1] + a[m]) / 2;
}

/** Texto do arquivo → registros {Tipo, TWall, TMono, Dados}. Aceita .jsonl (1 por linha) e as partes do sessao_dumps (array JSON). */
export function lerRegistros(texto) {
  const s = texto.trim();
  if (!s) return [];
  let crus;
  if (s[0] === '[') {
    const arr = JSON.parse(s);
    crus = [];
    if (arr.some((p) => p && typeof p === 'object' && 'parte' in p && 'amostras' in p)) {
      for (const p of [...arr].sort((a, b) => a.parte - b.parte)) {
        if (!p || p.parte === 0) continue;
        const a = typeof p.amostras === 'string' ? JSON.parse(p.amostras) : p.amostras;
        if (Array.isArray(a)) crus.push(...a);
      }
    } else crus = arr;
  } else {
    crus = [];
    for (const linha of s.split(/\r?\n/)) {
      if (!linha.trim()) continue;
      try { crus.push(JSON.parse(linha)); } catch { /* linha cortada no meio (queda): o gravador também a ignora */ }
    }
  }
  return crus.filter((r) => r && typeof r === 'object').map((r) => ({
    Tipo: campo(r, 'Tipo', 'tipo'), TWall: num(campo(r, 'TWall', 'tWall')), TMono: num(campo(r, 'TMono', 'tMono')), Dados: campo(r, 'Dados', 'dados'),
  }));
}

export function lerArquivo(caminho) {
  let buf = readFileSync(caminho);
  if (buf[0] === 0x1f && buf[1] === 0x8b) buf = gunzipSync(buf);
  return lerRegistros(buf.toString('utf8'));
}

/** Registros → séries na mesma linha do tempo. */
export function seriesDaGravacao(regs) {
  const gps = regs.filter((r) => r.Tipo === 'gps' && r.Dados && r.TWall != null && (num(r.Dados.gLong) != null || num(r.Dados.gLat) != null));
  const gft = regs.filter((r) => r.Tipo === 'gft' && r.Dados && Array.isArray(r.Dados.l));
  const base = gps.length && gft.length && gps.every((r) => r.TMono != null) && gft.every((r) => r.TMono != null) ? 'mono' : 'wall';
  // hora do fix − chegada no relógio do gravador: a mediana põe o RaceBox onde ele costuma chegar (é a diferença entre os DOIS relógios,
  // não a viagem do Bluetooth — essa não se separa daqui)
  const chegadaTipicaMs = base === 'mono' ? mediana(gps.map((r) => r.TWall - r.TMono)) : 0;
  const rb = gps.map((r) => ({ t: r.TWall - chegadaTipicaMs, long: num(r.Dados.gLong), lat: num(r.Dados.gLat), zeroOk: r.Dados.zeroOk === true }))
    .sort((a, b) => a.t - b.t);
  const racebox = { t: rb.map((p) => p.t), long: rb.map((p) => p.long), lat: rb.map((p) => p.lat), n: rb.length, zeroOk: rb.filter((p) => p.zeroOk).length };
  const ft = {};
  let descartadas = 0, semHora = 0;
  for (const r of gft) {
    const t0 = base === 'mono' ? r.TMono : r.TWall;
    if (t0 == null) continue;
    descartadas = Math.max(descartadas, num(r.Dados.descartadas) ?? 0);
    semHora += num(r.Dados.semHora) ?? 0;
    for (const l of r.Dados.l) {
      if (!Array.isArray(l) || num(l[0]) == null) continue;
      const f = String(l[1] ?? '?');
      const s = (ft[f] ??= { t: [], long: [], lat: [], incF: [], incL: [] });
      s.t.push(t0 + l[0]); s.long.push(num(l[2])); s.lat.push(num(l[3])); s.incF.push(num(l[4])); s.incL.push(num(l[5]));
    }
  }
  for (const s of Object.values(ft)) {   // em ordem de chegada (lotes já vêm em ordem; garante)
    const idx = s.t.map((_, i) => i).sort((a, b) => s.t[a] - s.t[b]);
    for (const k of ['t', ...CANAIS_FT]) s[k] = idx.map((i) => s[k][i]);
  }
  return { base, chegadaTipicaMs, racebox, ft, descartadas, semHora, nGps: gps.length, nGft: gft.length };
}

/** Taxa: mediana dos segundos inteiros (o 1º e o último, pela metade, ficam de fora). Valor NOVO = algum canal mudou em relação à anterior. */
export function taxa(t, canais) {
  if (t.length < 2) return { quadrosPorS: t.length ? 0 : null, novosPorS: null, intervaloTipicoMs: null, maiorBuracoMs: null };
  const t0 = t[0];
  const q = new Map(), nv = new Map();
  for (let i = 0; i < t.length; i++) {
    const b = Math.floor((t[i] - t0) / 1000);
    q.set(b, (q.get(b) ?? 0) + 1);
    const novo = i === 0 || canais.some((c) => c[i] !== c[i - 1]);
    if (novo) nv.set(b, (nv.get(b) ?? 0) + 1);
  }
  const ult = Math.floor((t[t.length - 1] - t0) / 1000);
  const inteiros = [...q.keys()].filter((b) => b > 0 && b < ult);
  const dts = [];
  let buraco = 0;
  for (let i = 1; i < t.length; i++) { const d = t[i] - t[i - 1]; dts.push(d); if (d > buraco) buraco = d; }
  return {
    quadrosPorS: mediana(inteiros.map((b) => q.get(b))),
    novosPorS: mediana(inteiros.map((b) => nv.get(b) ?? 0)),
    intervaloTipicoMs: mediana(dts),
    maiorBuracoMs: buraco,
  };
}

/** Série (t, x) → valores na grade, por interpolação linear entre vizinhos a menos de VAO_MAX_MS; sem vizinho = NaN. */
export function naGrade(t, x, g0, n, passo = GRADE_MS, vaoMax = VAO_MAX_MS) {
  const ts = [], xs = [];
  for (let i = 0; i < t.length; i++) if (x[i] != null && Number.isFinite(x[i])) { ts.push(t[i]); xs.push(x[i]); }
  const out = new Float64Array(n).fill(NaN);
  let j = 0;
  for (let k = 0; k < n; k++) {
    const tg = g0 + k * passo;
    while (j < ts.length - 2 && ts[j + 1] <= tg) j++;
    if (ts.length < 2) break;
    const a = ts[j], b = ts[j + 1];
    if (tg < a || tg > b) continue;
    if (b - a > vaoMax) continue;
    out[k] = b > a ? xs[j] + (xs[j + 1] - xs[j]) * ((tg - a) / (b - a)) : (xs[j] + xs[j + 1]) / 2;
  }
  return out;
}

/** Pearson de F[i+k] contra R[i] + reta F = escala·R + zero. */
function par(F, R, k) {
  let n = 0, sf = 0, sr = 0, sff = 0, srr = 0, sfr = 0;
  for (let i = Math.max(0, -k); i < R.length && i + k < F.length; i++) {
    const f = F[i + k], r = R[i];
    if (Number.isNaN(f) || Number.isNaN(r)) continue;
    n++; sf += f; sr += r; sff += f * f; srr += r * r; sfr += f * r;
  }
  if (n < 50) return { r: 0, n, escala: null, zero: null };
  const cov = sfr - (sf * sr) / n, vf = sff - (sf * sf) / n, vr = srr - (sr * sr) / n;
  if (vf <= 1e-12 || vr <= 1e-12) return { r: 0, n, escala: null, zero: null };
  const escala = cov / vr;
  return { r: cov / Math.sqrt(vf * vr), n, escala, zero: (sf - escala * sr) / n };
}

/** Melhor atraso (passo da grade + refino pela parábola em volta do pico de |r|). Atraso positivo = a FT mostra DEPOIS do RaceBox. */
export function melhorAtraso(F, R, passo = GRADE_MS, maxMs = ATRASO_MAX_MS) {
  const K = Math.round(maxMs / passo);
  const rs = [];
  let best = null;
  for (let k = -K; k <= K; k++) {
    const p = par(F, R, k);
    rs.push(Math.abs(p.r));
    if (!best || Math.abs(p.r) > Math.abs(best.p.r)) best = { k, p };
  }
  let kf = best.k;
  const i = best.k + K;
  if (i > 0 && i < rs.length - 1) {
    const a = rs[i - 1], b = rs[i], c = rs[i + 1], den = a - 2 * b + c;
    if (den < 0) kf = best.k + Math.max(-0.5, Math.min(0.5, (0.5 * (a - c)) / den));
  }
  return { atrasoMs: Math.round(kf * passo * 10) / 10, k: best.k, ...best.p };
}

/** Tremida: RMS do resíduo de cada leitura em volta da média das leituras a ±janela/2 (em unidades da série). */
export function tremida(t, x, janelaMs = JANELA_TREMIDA_MS) {
  const ts = [], xs = [];
  for (let i = 0; i < t.length; i++) if (x[i] != null && Number.isFinite(x[i])) { ts.push(t[i]); xs.push(x[i]); }
  if (ts.length < 10) return null;
  const h = janelaMs / 2;
  let a = 0, b = 0, soma = 0, n = 0, q = 0, m = 0;
  for (let i = 0; i < ts.length; i++) {
    while (b < ts.length && ts[b] <= ts[i] + h) { soma += xs[b]; b++; }
    while (ts[a] < ts[i] - h) { soma -= xs[a]; a++; }
    const cont = b - a;
    if (cont < 3) continue;
    const r = xs[i] - soma / cont;
    q += r * r; m++;
  }
  return m ? Math.sqrt(q / m) : null;
}

/** Picos pela média de 100 ms: mais negativo e mais positivo (em unidades da série). */
export function picos(t, x, janelaMs = JANELA_PICO_MS) {
  const ts = [], xs = [];
  for (let i = 0; i < t.length; i++) if (x[i] != null && Number.isFinite(x[i])) { ts.push(t[i]); xs.push(x[i]); }
  if (!ts.length) return null;
  let a = 0, soma = 0, min = Infinity, max = -Infinity;
  for (let b = 0; b < ts.length; b++) {
    soma += xs[b];
    while (ts[a] < ts[b] - janelaMs) { soma -= xs[a]; a++; }
    const v = soma / (b - a + 1);
    if (v < min) min = v;
    if (v > max) max = v;
  }
  return { min, max };
}

const r3 = (v) => (v == null || !Number.isFinite(v) ? null : Math.round(v * 1000) / 1000);
const r1 = (v) => (v == null || !Number.isFinite(v) ? null : Math.round(v * 10) / 10);

/** O laudo completo de uma gravação (registros já lidos). */
export function comparar(regs) {
  const S = seriesDaGravacao(regs);
  const motivos = [];
  const fontes = Object.keys(S.ft).sort();
  if (!fontes.length) motivos.push('sem leitura da FT na gravação (nenhum registro «gft» com leituras)');
  if (S.racebox.n < 50) motivos.push(`sem G do RaceBox na gravação (${S.racebox.n} pontos com gLong/gLat)`);
  const laudo = {
    base: S.base, relogioGpsMenosNotebookMs: r1(S.chegadaTipicaMs), descartadasNoLeitor: S.descartadas, semHora: S.semHora,
    racebox: { pontos: S.racebox.n, comZero: S.racebox.zeroOk, ...taxa(S.racebox.t, [S.racebox.long, S.racebox.lat]) },
    fontes: {}, motivos, veredito: null,
  };
  if (S.racebox.n >= 2) {
    laudo.racebox.tremidaG = { long: r3(tremida(S.racebox.t, S.racebox.long)), lat: r3(tremida(S.racebox.t, S.racebox.lat)) };
    const pl = picos(S.racebox.t, S.racebox.long), pa = picos(S.racebox.t, S.racebox.lat);
    laudo.racebox.picosG = { frenagem: r3(pl?.min), aceleracao: r3(pl?.max), lateral: r3(pa ? Math.max(Math.abs(pa.min), Math.abs(pa.max)) : null) };
  }
  if (motivos.length) { laudo.veredito = 'REPROVA'; return laudo; }

  let algumCasou = false;
  for (const f of fontes) {
    const s = S.ft[f];
    const L = { leituras: s.t.length, ...taxa(s.t, CANAIS_FT.map((c) => s[c])), eixos: {}, motivos: [] };
    laudo.fontes[f] = L;
    const ini = Math.max(s.t[0], S.racebox.t[0]), fim = Math.min(s.t[s.t.length - 1], S.racebox.t[S.racebox.t.length - 1]);
    L.sobreposicaoS = r1(Math.max(0, fim - ini) / 1000);
    if (!(fim - ini >= SOBREPOSICAO_MIN_S * 1000)) { L.motivos.push(`sobreposição com o RaceBox de ${L.sobreposicaoS} s (mínimo ${SOBREPOSICAO_MIN_S} s)`); continue; }
    const n = Math.floor((fim - ini) / GRADE_MS) + 1;
    const R = { long: naGrade(S.racebox.t, S.racebox.long, ini, n), lat: naGrade(S.racebox.t, S.racebox.lat, ini, n) };
    const F = {};
    for (const c of CANAIS_FT) F[c] = s[c].some((v) => v != null) ? naGrade(s.t, s[c], ini, n) : null;
    // todos os pares canal da FT × eixo do RaceBox, cada um no seu melhor atraso
    const M = {};
    for (const e of ['long', 'lat']) for (const c of CANAIS_FT) M[e + '|' + c] = F[c] ? melhorAtraso(F[c], R[e]) : { r: 0, n: 0, escala: null, zero: null, atrasoMs: null };
    // a combinação (canal do longitudinal ≠ canal do lateral) com a maior soma de |r|
    let melhor = null;
    for (const cl of CANAIS_FT) for (const ca of CANAIS_FT) {
      if (cl === ca) continue;
      const soma = Math.abs(M['long|' + cl].r) + Math.abs(M['lat|' + ca].r);
      if (!melhor || soma > melhor.soma) melhor = { soma, long: cl, lat: ca };
    }
    for (const e of ['long', 'lat']) {
      const c = melhor[e], m = M[e + '|' + c], ar = Math.abs(m.r);
      const veredito = ar >= CASA_MIN ? 'casa' : ar >= FRACO_MIN ? 'fraco' : 'não casa';
      const E = { canalFt: c, correlacao: r3(m.r), veredito };
      if (veredito !== 'não casa' && m.escala) {
        algumCasou = algumCasou || veredito === 'casa';
        const k = m.escala, zero = m.zero;
        E.sinal = k > 0 ? 'mesmo sinal' : 'invertido';
        E.unidadesPorG = r1(k);
        E.bateComOGuia = Math.abs(Math.abs(k) - ESCALA_GUIA) <= 0.1 * ESCALA_GUIA;
        E.zeroDaFtG = r3(zero / k);
        E.atrasoMs = m.atrasoMs;
        // concordância e tremida já em G (FT convertida pela própria reta medida)
        let q = 0, nq = 0;
        const Fc = F[c], Re = R[e];
        for (let i = Math.max(0, -m.k); i < Re.length && i + m.k < Fc.length; i++) {
          const fv = Fc[i + m.k], rv = Re[i];
          if (Number.isNaN(fv) || Number.isNaN(rv)) continue;
          const d = (fv - zero) / k - rv; q += d * d; nq++;
        }
        E.concordanciaG = nq ? r3(Math.sqrt(q / nq)) : null;
        const emG = s[c].map((v) => (v == null ? null : (v - zero) / k));
        E.tremidaG = r3(tremida(s.t, emG));
        const p = picos(s.t, emG);
        E.picosG = e === 'long' ? { frenagem: r3(p?.min), aceleracao: r3(p?.max) } : { lateral: r3(p ? Math.max(Math.abs(p.min), Math.abs(p.max)) : null) };
      }
      L.eixos[e] = E;
    }
    L.eixosTrocados = melhor.long === 'lat' && melhor.lat === 'long';
    if (!['long', 'lat'].some((e) => L.eixos[e].veredito === 'casa')) L.motivos.push('nenhum canal desta fonte acompanha o G do RaceBox (|correlação| < ' + CASA_MIN + ')');
  }
  if (!algumCasou) motivos.push('nenhum canal da FT acompanha o G do RaceBox — não dá para medir atraso, escala nem ruído');
  laudo.veredito = motivos.length ? 'REPROVA' : 'COMPARÁVEL';
  return laudo;
}

const br = (v, casas = 2) => (v == null ? '—' : v.toLocaleString('pt-BR', { minimumFractionDigits: casas, maximumFractionDigits: casas }));

/** O laudo em texto curto, para o terminal. */
export function textoDoLaudo(L) {
  const o = [];
  o.push(`G da FT470 × RaceBox — ${L.veredito}`);
  if (L.motivos.length) for (const m of L.motivos) o.push(`  motivo: ${m}`);
  const rb = L.racebox;
  o.push(`RaceBox: ${rb.pontos} pontos · ${br(rb.quadrosPorS, 0)} por segundo · tremida ${br(rb.tremidaG?.long, 3)} G (long) / ${br(rb.tremidaG?.lat, 3)} G (lat) · frenagem mais forte ${br(rb.picosG?.frenagem)} G · maior lateral ${br(rb.picosG?.lateral)} G`);
  o.push(`linha do tempo: ${L.base === 'mono' ? 'relógio do notebook (cada um onde costuma chegar)' : 'hora do GPS (gravação sem TMono: o atraso inclui a viagem do Bluetooth)'}`);
  if (L.descartadasNoLeitor || L.semHora) o.push(`perdas no leitor: ${L.descartadasNoLeitor} descartadas · ${L.semHora} sem hora`);
  for (const [f, F] of Object.entries(L.fontes)) {
    const nome = f === '606' ? 'FT «606» (broadcast legado, msg. 7)' : f === 'tr' ? 'FT «tr» (tempo real)' : `FT «${f}»`;
    o.push(`${nome}: ${F.leituras} leituras · ${br(F.quadrosPorS, 0)} quadros/s · ${br(F.novosPorS, 0)} valores novos/s · maior buraco ${br(F.maiorBuracoMs, 0)} ms`);
    for (const m of F.motivos) o.push(`  motivo: ${m}`);
    for (const e of ['long', 'lat']) {
      const E = F.eixos[e];
      if (!E) continue;
      const nomeE = e === 'long' ? 'longitudinal' : 'lateral';
      if (E.veredito === 'não casa' || E.unidadesPorG == null) { o.push(`  ${nomeE} do RaceBox: nenhum canal da FT acompanha (melhor: ${NOME_CANAL[E.canalFt]}, correlação ${br(E.correlacao)})`); continue; }
      o.push(`  ${nomeE} do RaceBox ← ${NOME_CANAL[E.canalFt]} da FT: ${E.veredito} (correlação ${br(E.correlacao)}), ${E.sinal}, ${br(Math.abs(E.unidadesPorG), 1)} unidades por G${E.bateComOGuia ? ' (bate com o ×100 do Guia)' : ' (NÃO bate com o ×100 do Guia)'}, zero ${br(E.zeroDaFtG, 3)} G`);
      o.push(`    atraso ${br(E.atrasoMs, 0)} ms (${E.atrasoMs > 0 ? 'a FT mostra depois do RaceBox' : E.atrasoMs < 0 ? 'a FT mostra ANTES do RaceBox' : 'juntos'}) · diferença típica ${br(E.concordanciaG, 3)} G · tremida ${br(E.tremidaG, 3)} G · ${e === 'long' ? `frenagem mais forte ${br(E.picosG.frenagem)} G` : `maior lateral ${br(E.picosG.lateral)} G`}`);
    }
    if (F.eixosTrocados) o.push('  atenção: os eixos da FT estão TROCADOS em relação ao carro (longitudinal da FT = lateral do carro)');
  }
  return o.join('\n');
}

let direto = false;
try { direto = !!process.argv[1] && realpathSync(fileURLToPath(import.meta.url)) === realpathSync(process.argv[1]); } catch {}
if (direto) {
  const args = process.argv.slice(2);
  const arq = args.find((a) => !a.startsWith('--'));
  if (!arq) { console.error('uso: node tools/comparar-g-ft470-racebox.mjs <arquivo.jsonl|.json|.json.gz> [--json]'); process.exit(2); }
  const L = comparar(lerArquivo(arq));
  console.log(args.includes('--json') ? JSON.stringify(L, null, 2) : textoDoLaudo(L));
  process.exit(L.veredito === 'COMPARÁVEL' ? 0 : 1);
}
