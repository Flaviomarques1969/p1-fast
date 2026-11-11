// PROVA «a imagem não muda» do PLAY (11/11): fotografa a caixa do Formato da freada PARADA e TOCANDO (anéis dos carros
// escondidos só no instante da foto) e compara PIXEL A PIXEL dentro do Chrome do meu controle (porta 9340).
// Controles: parado × parado = 0 (a régua não inventa diferença); tocando COM os anéis = diferença > 0 (a régua enxerga).
// uso: node igual.mjs <prefixo-id-da-aba> <pasta-das-fotos>
import fs from 'node:fs';
const [, , pref, pasta, LW = '1920', LH = '1080'] = process.argv;
const lista = await (await fetch('http://127.0.0.1:9340/json/list')).json();
const alvo = lista.filter(t => t.type === 'page' && t.id.startsWith(pref));
if (alvo.length !== 1) { console.error('aba não única'); process.exit(2); }
const ws = new WebSocket(alvo[0].webSocketDebuggerUrl);
let n = 0; const pend = new Map();
ws.onmessage = e => { const m = JSON.parse(e.data); if (m.id && pend.has(m.id)) { pend.get(m.id)(m); pend.delete(m.id); } };
await new Promise(r => ws.onopen = r);
const call = (method, params = {}) => new Promise(r => { const id = ++n; pend.set(id, r); ws.send(JSON.stringify({ id, method, params })); });
const ev = async (expr) => { const r = await call('Runtime.evaluate', { expression: expr, awaitPromise: true, returnByValue: true }); if (r.result.exceptionDetails) throw new Error(JSON.stringify(r.result.exceptionDetails).slice(0, 600)); return r.result.result.value; };
const dorme = (ms) => new Promise(r => setTimeout(r, ms));
setTimeout(() => { console.error('tempo esgotado'); process.exit(3); }, 120000);

await call('Page.enable'); await call('Page.bringToFront');
await call('Emulation.setDeviceMetricsOverride', { width: +LW, height: +LH, deviceScaleFactor: 1, mobile: false });
await call('Page.reload', { ignoreCache: true }); await dorme(7000);
// a geometria de TODAS as peças da caixa (posição e tamanho de cada elemento + fonte e tamanho de letra dos textos)
const GEO = `(()=>{const b=document.querySelector('[data-ci=freada]');return [...b.querySelectorAll('*')].filter(e=>!e.closest('[data-cp-carro],[data-cp-forca]')&&!e.hasAttribute('data-cp-carro')&&!e.hasAttribute('data-cp-forca')).map(e=>{const r=e.getBoundingClientRect(),c=getComputedStyle(e);return [e.tagName,Math.round(r.x*10),Math.round(r.y*10),Math.round(r.width*10),Math.round(r.height*10),c.fontSize,c.fontWeight,c.fontFamily.slice(0,20),c.opacity,c.visibility,c.display].join(',')}).join('\\n')})()`;
const caixa = await ev(`(()=>{const r=document.querySelector('[data-ci=freada]').getBoundingClientRect();return [r.x,r.y,r.width,r.height]})()`);
const clip = { x: caixa[0], y: caixa[1], width: caixa[2], height: caixa[3], scale: 1 };
const foto = async (nome) => { const r = await call('Page.captureScreenshot', { format: 'png', clip }); fs.writeFileSync(pasta + '/' + nome + '.png', Buffer.from(r.result.data, 'base64')); return r.result.data; };
const ESC = `(()=>{let s=document.getElementById('prova-esconde');if(!s){s=document.createElement('style');s.id='prova-esconde';s.textContent='[data-cp-carro],[data-cp-forca]{visibility:hidden!important}';document.head.appendChild(s)}return 1})()`;
const MOS = `(()=>{const s=document.getElementById('prova-esconde');if(s)s.remove();return 1})()`;
const compara = (a, b) => ev(`(async()=>{const ld=(d)=>new Promise((ok,er)=>{const i=new Image();i.onload=()=>ok(i);i.onerror=er;i.src='data:image/png;base64,'+d});
  const [A,B]=await Promise.all([ld(${JSON.stringify(a)}),ld(${JSON.stringify(b)})]);if(A.width!==B.width||A.height!==B.height)return {tam:[A.width,A.height,B.width,B.height]};
  const px=(I)=>{const c=document.createElement('canvas');c.width=I.width;c.height=I.height;const g=c.getContext('2d');g.drawImage(I,0,0);return g.getImageData(0,0,I.width,I.height).data};
  const da=px(A),db=px(B);let max=0,dif=0,x0=1e9,y0=1e9,x1=-1,y1=-1;for(let k=0;k<da.length;k+=4){const dd=Math.max(Math.abs(da[k]-db[k]),Math.abs(da[k+1]-db[k+1]),Math.abs(da[k+2]-db[k+2]));if(dd>max)max=dd;if(dd){dif++;const p=k/4,x=p%A.width,y=(p/A.width)|0;x0=Math.min(x0,x);y0=Math.min(y0,y);x1=Math.max(x1,x);y1=Math.max(y1,y)}}
  return {dif,max,total:da.length/4,area:dif?[x0,y0,x1,y1]:null}})()`);

const geo0 = await ev(GEO);
const p0 = await foto('igual-parado');
await dorme(600);
const p0b = await foto('igual-parado-2');
const c0 = await compara(p0, p0b);
console.log('CONTROLE parado × parado:', JSON.stringify(c0), '(entra na oscilação natural da página)');
// CONTROLE 3: a página PARADA, sem play, por 8 s — se já muda sozinha, a diferença não é do play
let soz = [], tetoPagina = 0;
for (let k = 0; k < 8; k++) { await dorme(1000); const q = await foto('igual-parado-sozinho-' + k); const c = await compara(p0, q); soz.push(c.dif + 'px/máx ' + c.max); tetoPagina = Math.max(tetoPagina, c.max); }
console.log('CONTROLE parado 8 s sem play (muda sozinha?):', soz.join(' · '), '→ a página parada varia até', tetoPagina, 'de 255');
const TETO = Math.max(tetoPagina, c0.max, 4);
await ev(`document.querySelector('[data-cp-play]').click(),1`);
let falhas = 0, tocou = 0, viuCarro = false;
for (let k = 1; k <= 13; k++) {
  await dorme(1000);
  const rel = await ev(`(document.querySelector('[data-cp=relogio]')||{}).textContent||'—'`);
  if (k === 2) { const pc = await foto('igual-tocando-com-aneis-' + LW); const cc = await compara(p0, pc); viuCarro = cc.dif > 0; console.log('CONTROLE com os anéis visíveis:', JSON.stringify(cc), viuCarro ? 'ok (enxerga)' : 'FALHA (régua cega)'); }
  await ev(ESC); await dorme(120);
  const pk = await foto('igual-tocando-' + k);
  const geo = await ev(GEO);
  await ev(MOS);
  const c = await compara(p0, pk);
  const geoIgual = geo === geo0;
  if (c.max > TETO || !geoIgual) falhas++;
  if (rel !== '—') tocou++;
  console.log('tocando ' + rel.padEnd(7) + ' pixels com qualquer diferença: ' + c.dif + ' · maior diferença de cor ' + c.max + '/255' + (c.max > TETO ? ' ACIMA do que a página parada varia' : '') + ' · geometria/letras de todas as peças ' + (geoIgual ? 'IGUAIS' : 'MUDARAM'));
  if (!geoIgual) { const a = geo0.split('\n'), b = geo.split('\n'); for (let i = 0; i < Math.max(a.length, b.length); i++) if (a[i] !== b[i]) { console.log('   antes ', a[i]); console.log('   depois', b[i]); break; } }
}
console.log((falhas === 0 && c0.max <= TETO && viuCarro && tocou >= 10) ? 'RESULTADO: APROVADO — em ' + tocou + ' instantes do play: posição, tamanho e letra de todas as peças idênticos e nenhum pixel varia mais do que a página parada já varia sozinha (' + TETO + '/255)' : 'REPROVADO — ' + falhas + ' instantes diferentes; tocou ' + tocou);
await ev(`document.querySelector('[data-cp-play]').click(),1`);
ws.close(); process.exit(0);
