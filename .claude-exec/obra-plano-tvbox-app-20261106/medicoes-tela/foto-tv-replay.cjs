// foto da TV Box web em REPLAY da gravação 31/10 (servida do arquivo local por interceptação — a nuvem não é chamada)
// node foto-tv-replay.cjs <saida.png> [espera_s] [volta]
const { chromium } = require('playwright');
const { readFileSync } = require('fs'); const { gunzipSync } = require('zlib');
const RAIZ = '/Users/imac/Projetos/p1fast-worktrees/tv-box-aovivo/';
const SESSAO = 'sessao-2026-10-31T14-19-34-408';
const partes = JSON.parse(gunzipSync(readFileSync(RAIZ + 'web/command-box/fixtures/volta-sozinha-2026-10-31/' + SESSAO + '.json.gz')).toString('utf8'));
const total = Math.max(...partes.map(p => p.parte)) + 1;
(async () => {
  const saida = process.argv[2], espera = Number(process.argv[3] || 30), volta = process.argv[4] || '4';
  const b = await chromium.connectOverCDP('http://127.0.0.1:9340');
  const ctx = b.contexts()[0] || await b.newContext();
  const pg = await ctx.newPage();
  let pedidos = 0;
  await pg.route(/\/rest\/v1\/sessao_dumps/, async (r) => {
    pedidos++;
    const u = new URL(r.request().url()), q = u.searchParams;
    if (q.get('parte') === 'eq.0') return r.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify([{ total }]) });
    const ps = q.getAll('parte'); const de = +ps.find(x => x.startsWith('gte.')).slice(4), ate = +ps.find(x => x.startsWith('lte.')).slice(4);
    const bl = partes.filter(p => p.parte >= de && p.parte <= ate).sort((a, b) => a.parte - b.parte)
      .map(p => ({ parte: p.parte, amostras: typeof p.amostras === 'string' ? JSON.parse(p.amostras) : p.amostras }));
    return r.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify(bl) });
  });
  await pg.route(/\/api\/(gravar|video)/, r => r.fulfill({ status: 404, body: '' }));
  await pg.setViewportSize({ width: 1920, height: 1080 });
  const erros = [];
  pg.on('pageerror', e => erros.push(String(e.message || e)));
  pg.on('console', m => { if (m.type() === 'error' || m.type() === 'warning') erros.push(m.type() + ': ' + m.text().slice(0, 160)); });
  await pg.goto('http://localhost:5199/_design-reference/mockup-command-box-vista-piloto.html?tv=1&replay-tv=' + SESSAO + '&speed=8&volta=' + volta + '&x=' + Date.now(), { waitUntil: 'load' });
  await pg.waitForTimeout(4000);
  await pg.keyboard.press('k');   // tocar
  await pg.waitForTimeout(espera * 1000);
  if (process.argv[5] !== 'tocando') await pg.keyboard.press('k');   // pausa para a foto (com 'tocando' a barra do replay some)
  await pg.waitForTimeout(800);
  await pg.screenshot({ path: saida });
  const info = await pg.evaluate(() => {
    const q = (s) => { const e = document.querySelector(s); if (!e) return null; const r = e.getBoundingClientRect(); return [Math.round(r.left), Math.round(r.top), Math.round(r.width), Math.round(r.height), getComputedStyle(e).display]; };
    return { video: q('.b-video'), mapa: q('.b-map'), faixa: q('.tv-faixa'), quadro: q('.tv-quadro'), gap: q('.b-header .gap-fill'),
      nuvem: q('.tv-nuvem'), posicao: q('.tv-posicao'), glass: q('.tv-glass'), selo: (document.querySelector('#cb-live-selo') || {}).textContent };
  });
  console.log('pedidos à nuvem (interceptados):', pedidos, JSON.stringify(info));
  const med = await pg.evaluate(() => {
    const esc = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--tv-escala')) || 1;
    const cortes = [];
    document.querySelectorAll('.tv-posicao *, .tv-glass *, .tv-faixa .fx-pe, .tv-faixa .fx-h, .tv-quadro .qc-topo > div, .tv-quadro .qc-plano, .tv-quadro .qc-perda, .tv-quadro .qc-pe, .tv-quadro .qc-l, .tv-quadro .qc-cab > div, .tv-quadro .qc-nome span').forEach(e => {
      if (getComputedStyle(e).display === 'none' || e.closest('svg')) return;
      if (e.scrollWidth > e.clientWidth + 1 && getComputedStyle(e).overflow !== 'visible') cortes.push((e.className || e.tagName) + ' ' + e.scrollWidth + '>' + e.clientWidth + ' «' + e.textContent.slice(0, 50) + '»');
    });
    // conteúdo que passa da caixa do bloco (sem overflow hidden no filho)
    const fora = [];
    ['.tv-posicao', '.tv-glass', '.tv-faixa', '.tv-quadro'].forEach(sel => { const b = document.querySelector(sel); if (!b) return; const R = b.getBoundingClientRect();
      b.querySelectorAll('span,b,i,div').forEach(e => { const r = e.getBoundingClientRect(); if (!r.width || getComputedStyle(e).display === 'none') return;
        if (r.right > R.right + 1 || r.left < R.left - 1 || r.bottom > R.bottom + 1 || r.top < R.top - 1) fora.push(sel + ' ' + (e.className || e.tagName) + ' «' + e.textContent.slice(0, 40) + '» ' + [r.left, r.right, R.left, R.right].map(Math.round)); }); });
    // letra mínima (px do quadro 1280×720): HTML pelo computed, SVG pela escala real do desenho
    let min = 99, quem = '';
    document.querySelectorAll('.tv-posicao *, .tv-glass *, .tv-faixa *, .tv-quadro *').forEach(e => {
      if (e.closest('svg') || !e.childNodes.length || ![...e.childNodes].some(n => n.nodeType === 3 && n.textContent.trim())) return;
      if (getComputedStyle(e).display === 'none' || !e.getBoundingClientRect().width) return;
      const f = parseFloat(getComputedStyle(e).fontSize); if (f < min) { min = f; quem = (e.className || e.tagName) + ' «' + e.textContent.trim().slice(0, 30) + '»'; } });
    document.querySelectorAll('.tv-nuvem svg text').forEach(t => { const r = t.getBoundingClientRect(); const svg = t.ownerSVGElement; const k = svg.getBoundingClientRect().width / 120 / esc;
      const f = parseFloat(t.getAttribute('font-size')) * k; if (f < min) { min = f; quem = 'nuvem «' + t.textContent + '»'; } });
    // sobreposição entre blocos
    const caixas = { video: '.b-video', mapa: '.b-map', posicao: '.tv-posicao', quadro: '.tv-quadro', faixa: '.tv-faixa', glass: '.tv-glass', marca: '.b-header .brand, .b-header .logo, .b-header > :first-child', saude: '.b-header .health', selo: '#cb-live-selo' };
    const R = {}; Object.keys(caixas).forEach(k => { const e = document.querySelector(caixas[k]); if (e && getComputedStyle(e).display !== 'none') { const r = e.getBoundingClientRect(); if (r.width) R[k] = [r.left, r.top, r.right, r.bottom].map(v => Math.round(v / esc)); } });
    const sob = []; const ks = Object.keys(R);
    for (let i = 0; i < ks.length; i++) for (let j = i + 1; j < ks.length; j++) { const a = R[ks[i]], b = R[ks[j]];
      const ox = Math.min(a[2], b[2]) - Math.max(a[0], b[0]), oy = Math.min(a[3], b[3]) - Math.max(a[1], b[1]); if (ox > 1 && oy > 1) sob.push(ks[i] + '×' + ks[j] + ' ' + ox + '×' + oy); }
    return { escala: esc, cortes, fora: fora.slice(0, 12), letraMin: +min.toFixed(2), quem, caixas: R, sobreposicoes: sob };
  });
  console.log('MEDIDA', JSON.stringify(med, null, 1));
  const pos = await pg.evaluate(() => {
    const p = window.__tvGps && window.__tvGps.blocos && window.__tvGps.blocos.posicao; if (!p) return null;
    const lin = document.querySelector('.tv-posicao .ps-linha').getBoundingClientRect();
    const cx = (s) => { const r = document.querySelector(s).getBoundingClientRect(); return r.left + r.width / 2; };
    const m = (s) => +(((cx(s) - (lin.left + lin.width / 2)) / (lin.width / 2)) * p.limiteM).toFixed(2);
    return { carroM: p.carroM, desenhoCarroM: m('.tv-posicao .ps-bola'), ghostM: p.ghost && p.ghost.m, desenhoGhostM: m('.tv-posicao .ps-fant'),
      texto: document.querySelector('.tv-posicao .ps-v').textContent, legenda: document.querySelector('.tv-posicao .ps-dir').textContent };
  });
  console.log('POSICAO', JSON.stringify(pos));
  console.log('avisos/erros:', erros.length, erros.slice(0, 6).join(' | '));
  await pg.close(); await b.close();
})().catch(e => { console.error('FALHOU', e.message); process.exit(1); });
