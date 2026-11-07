const { chromium } = require('playwright');
(async () => {
  const b = await chromium.connectOverCDP('http://127.0.0.1:9340');
  const ctx = b.contexts()[0] || await b.newContext();
  const pg = await ctx.newPage();
  await pg.setViewportSize({ width: 1920, height: 1080 });
  await pg.goto('http://localhost:5199/_design-reference/mockup-command-box-vista-piloto.html?tv=1&x=' + Date.now(), { waitUntil: 'load' });
  await pg.waitForTimeout(3000);
  const info = await pg.evaluate(() => {
    const svg = document.querySelector('.b-map svg'), grp = document.querySelector('.b-map .track-transformed');
    const path = document.getElementById('track');
    const m = grp.getCTM();   // grupo → coordenadas do viewBox (user space do svg)
    const L = path.getTotalLength(); let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9;
    for (let i = 0; i <= 2000; i++) { const p = path.getPointAtLength(L * i / 2000); const q = p.matrixTransform(m);
      x0 = Math.min(x0, q.x); x1 = Math.max(x1, q.x); y0 = Math.min(y0, q.y); y1 = Math.max(y1, q.y); }
    const sc = Math.hypot(m.a, m.b);   // escala do grupo (largura do traço)
    const strokes = [...grp.querySelectorAll('use')].map(u => +u.getAttribute('stroke-width') || 0);
    const R = svg.getBoundingClientRect(); return { svgPx: [Math.round(R.width), Math.round(R.height)], vbPista: [x0, y0, x1, y1].map(v => +v.toFixed(1)), escalaGrupo: +sc.toFixed(3), maiorTraco: Math.max(...strokes), viewBox: svg.getAttribute('viewBox'),
      outros: [...document.querySelectorAll('.b-map svg > :not(defs):not(.track-transformed)')].map(e => e.tagName + '.' + (e.getAttribute('class') || '')).slice(0, 12) };
  });
  console.log(JSON.stringify(info));
  await pg.close(); await b.close();
})().catch(e => { console.error('FALHOU', e.message); process.exit(1); });
