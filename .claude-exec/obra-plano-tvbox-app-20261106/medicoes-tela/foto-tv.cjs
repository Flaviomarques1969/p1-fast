// foto da TV Box web no meu controle (Chrome sem janela, porta 9340): node foto-tv.cjs <saida.png> [espera_s]
const { chromium } = require('playwright');
(async () => {
  const saida = process.argv[2], espera = Number(process.argv[3] || 20);
  const b = await chromium.connectOverCDP('http://127.0.0.1:9340');
  const ctx = b.contexts()[0] || await b.newContext();
  const pg = await ctx.newPage();
  await pg.setViewportSize({ width: 1920, height: 1080 });
  const erros = [];
  pg.on('pageerror', e => erros.push(String(e.message || e)));
  pg.on('console', m => { if (m.type() === 'error') erros.push('console: ' + m.text()); });
  await pg.goto('http://localhost:5199/_design-reference/mockup-command-box-vista-piloto.html?tv=1&canal=cockpit-bubi-dev-appletv', { waitUntil: 'load' });
  await pg.waitForTimeout(espera * 1000);
  await pg.screenshot({ path: saida });
  const info = await pg.evaluate(() => {
    const q = (s) => { const e = document.querySelector(s); if (!e) return null; const r = e.getBoundingClientRect(); return [Math.round(r.left), Math.round(r.top), Math.round(r.width), Math.round(r.height), getComputedStyle(e).display]; };
    return { video: q('.b-video'), mapa: q('.b-map'), faixa: q('.tv-faixa'), quadro: q('.tv-quadro'), header: q('.b-header'), gap: q('.b-header .gap-fill'),
      nuvem: q('.tv-nuvem'), posicao: q('.tv-posicao'), glass: q('.tv-glass'), selo: (document.querySelector('#cb-live-selo') || {}).textContent };
  });
  console.log(JSON.stringify(info));
  console.log('erros:', erros.length, erros.slice(0, 5).join(' | '));
  await pg.close(); await b.close();
})().catch(e => { console.error('FALHOU', e.message); process.exit(1); });
