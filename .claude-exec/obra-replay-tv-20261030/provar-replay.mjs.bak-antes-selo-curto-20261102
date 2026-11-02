// Prova de tela do REPLAY DA TV (obra 30/10): a TV real (mockup, modo TV) tocando a gravação de 21/06 com o vídeo de
// teste (gerado pelo MESMO gravador do notebook, com o relógio da gravação e o km/h do GPS desenhados em cada quadro).
// Mede: pausa, −5 s/+5 s, loop da volta (com troca de arquivo de vídeo na virada), loop da curva, A–B, próxima volta,
// erro de sincronia vídeo × dado, e se o webm do MediaRecorder (sem índice de busca) aceita pular dentro do arquivo.
// Salva o QUADRO do vídeo em PNG (resolução do arquivo) para conferir o relógio desenhado × o relógio do replay.
// Impressão digital dos arquivos medidos ANTES e DEPOIS: mudou no meio = NÃO VALE.
// Uso: node provar-replay.mjs [porta=5207] [--controle-sem-video]
import { createRequire } from 'node:module';
import { createHash } from 'node:crypto';
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const require = createRequire('/Users/imac/Documents/Sistemas/cdai/frontend/package.json');
const { chromium } = require('playwright');

const aqui = path.dirname(fileURLToPath(import.meta.url));
const RAIZ = path.resolve(aqui, '../..');
const porta = +(process.argv[2] || 5207);
const SAIDA = path.join(aqui, 'prova-tela');
mkdirSync(SAIDA, { recursive: true });
const ALVOS = ['_design-reference/mockup-command-box-vista-piloto.html', 'web/command-box/replay-tv.js',
  'web/command-box/cerebro/cerebro-replay.js', 'web/command-box/cerebro/cerebro-gps-tv.js'];
const digital = () => ALVOS.map(f => f + ' ' + createHash('sha1').update(readFileSync(path.join(RAIZ, f))).digest('hex').slice(0, 12));
const antes = digital();

let ok = 0, falha = 0;
const linhas = [];
function t(nome, cond, det = '') { (cond ? ok++ : falha++); const l = (cond ? 'ok   ' : 'FALHA') + ' ' + nome + (det ? ' — ' + det : ''); linhas.push(l); console.log(l); }

const nav = await chromium.launch({ headless: true });
const pg = await nav.newPage({ viewport: { width: 1920, height: 1080 } });
await pg.route('**/api/room', r => r.abort());   // robô nunca ocupa vaga na sala de vídeo
const erros = []; pg.on('pageerror', e => erros.push(String(e).slice(0, 200)));
const avisos = []; pg.on('console', m => { if (/REPLAY TV|TV-GPS|TV-VIDEO/.test(m.text())) avisos.push(m.type() + ': ' + m.text().slice(0, 200)); });
const pedidosVideo = []; pg.on('request', r => { if (/\/api\/gravar\//.test(r.url())) pedidosVideo.push((r.headers().range || 'sem-range') + ' ' + decodeURIComponent(r.url().split('/').pop()).slice(-30)); });

const semVideo = process.argv.includes('--controle-sem-video');
const nuvem = process.argv.includes('--nuvem');   // vídeo = transmissão gravada na nuvem (MP4 pela bancada /api/video/gravacoes)
const url = `http://127.0.0.1:${porta}/_design-reference/mockup-command-box-vista-piloto.html?tv=1&replay-tv=21-06` + (semVideo ? '' : nuvem ? '&video=nuvem&evento=bancada&dia=2026-06-21' : '&video=local');
await pg.goto(url);

const est = () => pg.evaluate(() => {
  const r = window.__tvReplay; if (!r) return null;
  const e = r.replay.estado(), m = r.medir(), v = r.video, s = window.__tvGps.snapshot();
  return { t: e.t, t0: e.t0, tFim: e.tFim, tocando: e.tocando, vel: e.velocidade, rec: e.reconstruindo, loop: e.loop, marcaA: e.marcaA,
    volta: e.volta, trecho: e.trecho, video: e.video, tC: r.replay.tCerebro(), agoraT: s.agora ? s.agora.t : null,
    kmhTv: window.__tvGps.kmh, erroMs: m.erroMs, arquivo: m.arquivo, seg: v ? v.currentTime : null, rs: v ? v.readyState : null,
    seeking: v ? v.seeking : null, paused: v ? v.paused : null, dur: v ? v.duration : null,
    selo: (document.querySelector('#cb-live-selo .cb-txt') || {}).textContent || null,
    fase: (document.querySelector('.tvr-video') || { getAttribute: () => null }).getAttribute('data-tvr-video'),
    barra: !!document.querySelector('[data-tvr-barra]'), info: (document.querySelector('[data-tvr-info]') || {}).textContent || '',
    voltas: r.replay.indice.voltas.map(x => ({ n: x.n, a: x.inicioT, b: x.fimT, tr: x.trechos.map(y => ({ nome: y.nome, a: y.inicioT, b: y.fimT })) })) };
});
async function esperar(cond, ms, passo = 100) {
  const ini = Date.now(); let e;
  while (Date.now() - ini < ms) { e = await est(); if (e && cond(e)) return { e, ms: Date.now() - ini }; await pg.waitForTimeout(passo); }
  return { e: await est(), ms: null };
}
const pronto = e => e.rec == null && (semVideo || (e.rs >= 2 && !e.seeking));
const rel = (e, x) => ((x - e.t0) / 1000).toFixed(1) + ' s';
// O quadro que o vídeo mostra + o instante que a TV desenha, lidos NA MESMA chamada (atômico). Tocando: espera o próximo
// quadro APRESENTADO (requestVideoFrameCallback) e lê, dentro do mesmo callback, o instante dos dados (tCerebro).
// Depois lê o "tWall <ms>" desenhado no rodapé do quadro (gerar-video-teste.html) com o tesseract: é o relógio REAL daquele
// quadro, independente da conta do replay. erroMs = tQuadro − tCérebro (+ = o vídeo mostra um instante mais tarde que o dado).
const quadros = [];
async function quadroAtomico(nome) {
  const q = await pg.evaluate(() => new Promise(ok => {
    const r = window.__tvReplay, v = r.video;
    if (!v || v.readyState < 2) return ok(null);
    const ler = meta => {
      const c = document.createElement('canvas'); c.width = v.videoWidth; c.height = v.videoHeight;
      c.getContext('2d').drawImage(v, 0, 0);
      const e = r.replay.estado();
      ok({ b64: c.toDataURL('image/png').split(',')[1], w: v.videoWidth, h: v.videoHeight, t: e.t, tC: r.replay.tCerebro(),
        tocando: e.tocando, vel: e.velocidade, ajusteMs: e.ajusteMs, seg: v.currentTime, mediaTime: meta ? meta.mediaTime : null,
        arquivo: r.medir().arquivo, kmhTv: window.__tvGps.kmh });
    };
    if (v.paused) ler(null);
    else if (v.requestVideoFrameCallback) v.requestVideoFrameCallback((_, meta) => {
      // o quadro tem de ser copiado AQUI (é o que acabou de aparecer); o dado é o que a TV pinta NESTE passo de tela —
      // o requestAnimationFrame pedido aqui roda neste mesmo passo, depois do quadro() do replay
      const c = document.createElement('canvas'); c.width = v.videoWidth; c.height = v.videoHeight;
      c.getContext('2d').drawImage(v, 0, 0);
      requestAnimationFrame(() => {
        const e = r.replay.estado();
        ok({ b64: c.toDataURL('image/png').split(',')[1], w: v.videoWidth, h: v.videoHeight, t: e.t, tC: r.replay.tCerebro(),
          tocando: e.tocando, vel: e.velocidade, ajusteMs: e.ajusteMs, seg: v.currentTime, mediaTime: meta.mediaTime,
          arquivo: r.medir().arquivo, kmhTv: window.__tvGps.kmh });
      });
    });
    else ok({ semRvfc: true });
  }));
  if (!q || q.semRvfc) { quadros.push({ nome, falta: q ? 'navegador sem requestVideoFrameCallback' : 'vídeo não carregado' }); return null; }
  const png = path.join(SAIDA, nome + '.png'), recorte = path.join(SAIDA, nome + '-twall.png');
  writeFileSync(png, Buffer.from(q.b64, 'base64')); delete q.b64;
  let lido = '';
  try {
    execFileSync('sips', ['-c', '40', '300', '--cropOffset', '662', '30', png, '--out', recorte], { stdio: 'ignore' });
    execFileSync('sips', ['-z', '160', '1200', recorte, '--out', recorte], { stdio: 'ignore' });
    lido = execFileSync('tesseract', [recorte, '-', '--psm', '7'], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }).trim();
  } catch (er) { lido = 'ERRO ' + String(er.message).slice(0, 80); }
  const m = /tWall\s+(\d{13})\b/.exec(lido);
  Object.assign(q, { nome, lido, tQuadro: m ? +m[1] : null });
  q.erroMs = q.tQuadro != null ? q.tQuadro - q.tC : null;
  quadros.push(q);
  return q;
}
const META_QUADRO_MS = 1000 / 24;   // 1 quadro do vídeo (gravado a 24 q/s)
const fmtQ = q => q ? (q.erroMs == null ? 'quadro ilegível («' + q.lido + '»)' : 'quadro ' + q.tQuadro + ' − dado ' + q.tC + ' = ' + q.erroMs + ' ms') : 'sem quadro';
const apertar = a => pg.evaluate(x => window.__tvReplay.apertar(x), a);

// ── 0) abriu ──
let r = await esperar(e => e.barra && e.voltas.length > 0, 20000);
t('abre: barra do replay e índice da sessão', r.ms != null, r.e ? r.e.voltas.length + ' voltas' : 'nada');
let e = r.e;
t('selo diz REPLAY (nunca "ao vivo")', /REPLAY · GRAVAÇÃO 21\/06 \(não é ao vivo\)/.test(e.selo || ''), e.selo);
t('vídeo ao vivo NÃO ligou (sem sala de vídeo pedida)', !(await pg.evaluate(() => !!document.querySelector('[data-block-id="video"] .tvv:not(.tvr-video)'))));
r = await esperar(pronto, 15000);
e = r.e;
t('abre pausado e pronto (cérebro em dia' + (semVideo ? ')' : ', vídeo carregado)'), r.ms != null && !e.tocando, 'em ' + r.ms + ' ms, t = ' + rel(e, e.t));
t('TV desenha o MESMO instante do replay (cérebro em dia)', e.tC === e.t && e.agoraT != null && e.t - e.agoraT < 200, 'tCérebro−t = ' + (e.tC - e.t) + ' ms, último ponto ' + (e.t - e.agoraT) + ' ms antes');
await pg.screenshot({ path: path.join(SAIDA, '1-abre-pausado.png') });
const res = { url, inicio: e };
if (!semVideo) {
  t('vídeo: arquivo e segundo certos para o instante', e.video && e.arquivo === e.video.nome && Math.abs(e.seg - e.video.segundos) < 0.1,
    e.arquivo ? e.arquivo.slice(-30) + ' @ ' + e.seg.toFixed(3) + ' s (pedido ' + e.video.segundos + ')' : 'sem arquivo');
  t('webm do gravador (sem índice) aceita pular para o meio do arquivo', e.seg > 5 && e.rs >= 2, 'pulou para ' + (e.seg || 0).toFixed(2) + ' s, readyState ' + e.rs + ', duração ' + e.dur);
  const q1 = await quadroAtomico('q1-abre');
  t('abre pausado: quadro do vídeo × dado da TV ≤ 1 quadro (42 ms)', q1 && q1.erroMs != null && Math.abs(q1.erroMs) <= META_QUADRO_MS, fmtQ(q1));
}

// ── 1) tocar 6 s reais a 2× e medir a sincronia ──
await apertar('tocar');
const amostras = [], tocandoQ = []; const t1 = (await est()).t, ini1 = Date.now();
while (Date.now() - ini1 < 6000) {
  await pg.waitForTimeout(250); const x = await est();
  if (x.erroMs != null && x.tocando && x.rec == null) amostras.push(x.erroMs);
  if (!semVideo && tocandoQ.length < 2 && Date.now() - ini1 > 2000 * (tocandoQ.length + 1) && x.tocando && pronto(x)) tocandoQ.push(await quadroAtomico('q-tocando-' + (tocandoQ.length + 1)));
}
e = await est();
const andou = (e.t - t1) / 1000, real = (Date.now() - ini1) / 1000;
t('tocar: o replay anda a 2×', e.tocando && andou > real * 2 * 0.8 && andou < real * 2 * 1.2, andou.toFixed(1) + ' s de gravação em ' + real.toFixed(1) + ' s reais');
if (!semVideo) {
  const abs = amostras.map(Math.abs).sort((a, b) => a - b);
  const med = abs[Math.floor(abs.length / 2)], pior = abs[abs.length - 1];
  // TAUTOLÓGICA: tocando, o relógio do replay SEGUE o próprio vídeo (tDoVideo) — guardada só como informação, não é prova.
  res.sincroniaPeloRelogioDoVideo = { n: abs.length, medianaMs: med, piorMs: pior, obs: 'tautológica (o relógio segue o vídeo) — só informativa' };
  t('tocando: 2 quadros capturados no meio da reprodução', tocandoQ.length === 2 && tocandoQ.every(Boolean), tocandoQ.length + ' quadros');
  for (const q of tocandoQ) {
    const meta = META_QUADRO_MS + (1000 / 60) * (q ? q.vel : 1);   // 1 quadro do vídeo + 1 quadro da tela (60 Hz) na velocidade
    t(`tocando ${q ? q.vel : '?'}×: quadro × dado ≤ 1 quadro do vídeo + 1 da tela (${Math.round(meta)} ms)`, q && q.erroMs != null && Math.abs(q.erroMs) <= meta, fmtQ(q));
  }
  t('vídeo tocando junto (não pausado)', !e.paused);
}

// ── 2) pausa ──
await apertar('tocar');
await pg.waitForTimeout(300);
const p0 = await est(); await pg.waitForTimeout(2000); const p1 = await est();
t('pausa: o relógio para', !p1.tocando && p1.t === p0.t, 't parado em ' + rel(p1, p1.t));
if (!semVideo) {
  t('pausa: o vídeo para', p1.paused && Math.abs(p1.seg - p0.seg) < 0.01, 'vídeo em ' + p1.seg.toFixed(3) + ' s');
  r = await esperar(pronto, 5000); e = r.e;
  res.pausadoCurrentTimeMenosAlvoMs = e.erroMs;   // só informação: o vídeo parado no segundo pedido (tolerância de busca 60 ms)
  const q2 = await quadroAtomico('q2-pausado');
  t('pausado: quadro do vídeo × dado da TV ≤ 1 quadro (42 ms)', q2 && q2.erroMs != null && Math.abs(q2.erroMs) <= META_QUADRO_MS, fmtQ(q2));
  await pg.screenshot({ path: path.join(SAIDA, '2-pausado.png') });
}

// ── 3) −5 s e +5 s (pausado) ──
for (const [acao, delta] of [['menos', -5000], ['mais', 5000]]) {
  const a = await est();
  await apertar(acao);
  r = await esperar(x => x.t === a.t + delta && pronto(x) && x.tC === x.t, 8000);
  e = r.e;
  t(`${acao === 'menos' ? '−5 s' : '+5 s'}: relógio, mapa/dados${semVideo ? '' : ' e vídeo'} no instante novo`, r.ms != null,
    (e.t - a.t) + ' ms, pronto em ' + r.ms + ' ms, último ponto ' + (e.t - e.agoraT) + ' ms antes' + (semVideo ? '' : ', vídeo ' + e.erroMs + ' ms'));
  if (!semVideo) {
    const q = await quadroAtomico('q-' + acao + '5');
    t(`${acao === 'menos' ? '−5 s' : '+5 s'}: quadro do vídeo × dado da TV ≤ 1 quadro (42 ms)`, q && q.erroMs != null && Math.abs(q.erroMs) <= META_QUADRO_MS, fmtQ(q));
  }
}

// ── 4) próxima volta (V1 → V2) ──
const v1 = e.voltas.find(v => v.n === 1), v2 = e.voltas.find(v => v.n === 2);
await pg.evaluate(a => window.__tvReplay.replay.irPara(a + 10000), v1.a);
r = await esperar(x => x.t === v1.a + 10000 && pronto(x), 8000);
t('carro posto dentro da volta 1 (10 s depois do começo)', r.ms != null && r.e.volta && r.e.volta.n === 1, 't = ' + rel(r.e, r.e.t));
await apertar('proxima');
r = await esperar(x => x.t === v2.a && pronto(x), 10000); e = r.e;
t('próxima volta: vai ao começo da volta 2', r.ms != null && e.volta && e.volta.n === 2, 't = ' + rel(e, e.t) + ' em ' + r.ms + ' ms');

// ── 5) loop da volta com troca de arquivo na virada ──
await apertar('loop-volta');
e = await est();
t('loop da volta liga na volta 2', e.loop && e.loop.tipo === 'volta' && e.loop.a === v2.a && e.loop.b === v2.b, e.loop ? e.loop.rotulo : 'sem loop');
await pg.evaluate(b => window.__tvReplay.replay.irPara(b - 3000), v2.b);
r = await esperar(x => x.t === v2.b - 3000 && pronto(x), 10000);
const arqAntes = r.e.arquivo;
await apertar('tocar');
let maxT = 0, virou = null; const ini5 = Date.now();
while (Date.now() - ini5 < 8000) {
  const x = await est(); maxT = Math.max(maxT, x.t);
  if (x.t < v2.a + 10000) { virou = { x, ms: Date.now() - ini5 }; break; }
  await pg.waitForTimeout(50);
}
t('loop: na virada volta ao começo da volta (não passa do fim)', virou && maxT <= v2.b + 300, virou ? 'virou em ' + virou.ms + ' ms; máximo ' + (maxT - v2.b) + ' ms além do fim' : 'não virou');
r = await esperar(x => x.t > v2.a && x.tocando && pronto(x) && x.tC === x.t, 10000); e = r.e;
t('loop: depois da virada o cérebro está em dia (reserva pronta)', r.ms != null, 'em dia ' + r.ms + ' ms depois; t = ' + rel(e, e.t));
if (!semVideo) {
  t('loop: troca de arquivo de vídeo na virada', arqAntes && e.arquivo && e.arquivo !== arqAntes, (arqAntes || '').slice(-22) + ' → ' + (e.arquivo || '').slice(-22));
  await apertar('tocar'); r = await esperar(pronto, 5000); e = r.e;
  const q3 = await quadroAtomico('q3-depois-da-virada');
  t('depois da troca de arquivo: quadro do vídeo × dado da TV ≤ 1 quadro (42 ms)', q3 && q3.erroMs != null && Math.abs(q3.erroMs) <= META_QUADRO_MS, fmtQ(q3));
  // CONTROLE da régua: atrasar a sincronia em 500 ms TEM de aparecer no quadro lido como +500 ms (régua cega daria 0)
  await pg.evaluate(() => window.__tvReplay.replay.ajustarSincronia(500));
  r = await esperar(x => x.video && Math.abs(x.seg - x.video.segundos) < 0.06 && pronto(x), 8000);
  const qc = await quadroAtomico('q-controle-ajuste-mais500');
  await pg.evaluate(() => window.__tvReplay.replay.ajustarSincronia(-500));
  await esperar(x => x.video && Math.abs(x.seg - x.video.segundos) < 0.06 && pronto(x), 8000);
  t('CONTROLE: com a sincronia atrasada 500 ms o quadro lido acusa +500 ms (±42)', qc && qc.erroMs != null && Math.abs(qc.erroMs - 500) <= META_QUADRO_MS, fmtQ(qc));
  await pg.screenshot({ path: path.join(SAIDA, '3-loop-volta.png') });
} else await apertar('tocar');

// ── 6) loop da curva ──
await apertar('loop-volta');   // desliga o da volta
const curva = v2.tr.find(x => /^CURVA/.test(x.nome) && x.b - x.a > 2000);
await pg.evaluate(a => window.__tvReplay.replay.irPara(a + 500), curva.a);
await esperar(x => x.t === curva.a + 500 && pronto(x), 8000);
await apertar('loop-trecho');
e = await est();
t('loop da curva: repete exatamente o trecho', e.loop && e.loop.tipo === 'trecho' && e.loop.a === curva.a && e.loop.b === curva.b, e.loop ? e.loop.rotulo + ' (' + ((curva.b - curva.a) / 1000).toFixed(1) + ' s)' : 'sem loop');
await apertar('tocar');
let virouC = false; const ini6 = Date.now(); let ultT = e.t, maxC = 0;
while (Date.now() - ini6 < (curva.b - curva.a) / 2 + 4000) { const x = await est(); maxC = Math.max(maxC, x.t); if (x.t < ultT - 1000) { virouC = true; break; } ultT = x.t; await pg.waitForTimeout(50); }
t('loop da curva: volta ao começo da curva', virouC && maxC <= curva.b + 300, 'máximo ' + (maxC - curva.b) + ' ms além do fim');
await apertar('tocar'); await apertar('loop-trecho');

// ── 7) A–B ──
await pg.evaluate(a => window.__tvReplay.replay.irPara(a + 20000), v2.a);
await esperar(x => x.t === v2.a + 20000 && pronto(x), 8000);
await apertar('ab');
await pg.evaluate(a => window.__tvReplay.replay.irPara(a + 26000), v2.a);
await esperar(x => x.t === v2.a + 26000 && pronto(x), 8000);
await apertar('ab');
e = await est();
t('A–B: marca A, marca B e repete o trecho marcado', e.loop && e.loop.tipo === 'ab' && e.loop.a === v2.a + 20000 && e.loop.b === v2.a + 26000, e.loop ? rel(e, e.loop.a) + ' → ' + rel(e, e.loop.b) : 'sem loop');
await apertar('ab');
e = await est();
t('A–B: 3º toque desliga', !e.loop);

// ── 8) controle remoto (teclas do Fire TV) ──
const k0 = await est();
await pg.keyboard.press('MediaPlayPause').catch(() => {});
await pg.waitForTimeout(400);
const k1 = await est();
await pg.keyboard.press('MediaPlayPause').catch(() => {});
await pg.keyboard.press('j'); await pg.waitForTimeout(100);
const k2 = await est();
t('controle remoto: Play/Pause liga e desliga', !k0.tocando && k1.tocando, '');
t('controle remoto: voltar 10 s (Rewind / J)', Math.abs((k2.t - k1.t) + 10000) < 2500, ((k2.t - k1.t) / 1000).toFixed(1) + ' s');

await pg.screenshot({ path: path.join(SAIDA, '4-fim.png') });
t('nenhum erro de página', erros.length === 0, erros.join(' | '));
const depois = digital();
const vale = JSON.stringify(antes) === JSON.stringify(depois);
await nav.close();
res.quadros = quadros;
res.ok = ok; res.falha = falha; res.vale = vale; res.digital = antes; res.avisos = avisos; res.pedidosVideo = pedidosVideo.slice(0, 40); res.linhas = linhas;
writeFileSync(path.join(SAIDA, semVideo ? 'resultado-sem-video.json' : 'resultado.json'), JSON.stringify(res, null, 2));
console.log('\npedidos de vídeo (primeiros 12):\n  ' + pedidosVideo.slice(0, 12).join('\n  '));
console.log('\nquadros lidos (tQuadro − tCérebro; + = vídeo mais tarde que o dado):\n  ' + quadros.map(q => q.nome.padEnd(26) + (q.falta ? 'FALTA: ' + q.falta : (q.erroMs == null ? 'ILEGÍVEL «' + q.lido + '»' : String(q.erroMs).padStart(5) + ' ms') + (q.tocando ? '  tocando ' + q.vel + '×' : '  pausado') + '  ' + (q.arquivo || '').slice(-22))).join('\n  '));
console.log('avisos da página:', avisos.length ? '\n  ' + avisos.join('\n  ') : 'nenhum');
console.log(`\n${ok} ok, ${falha} falha` + (vale ? '' : ' — NÃO VALE: arquivo medido mudou no meio da prova'));
process.exit(falha === 0 && vale ? 0 : 1);
