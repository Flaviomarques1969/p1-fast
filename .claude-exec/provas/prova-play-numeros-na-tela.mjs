// prova-play-numeros-na-tela.mjs — PROVA (11/11 13h4x) dos números do instante do PLAY na TELA INTEIRA da TV (1920×1080):
// dentro da tela, na faixa acima do título, sem cair por cima de nenhum texto visível. A prova-play-imagem-igual.mjs só
// olha a caixa da freada — por isso não pegou os números vazando da borda ao lado do botão.
// Uso: node prova-play-numeros-na-tela.mjs <prefixo-da-aba-9340> <foto.png> [largura] [altura]  (aba do Ponto ideal no meu controle)
import fs from 'node:fs';
const [, , pref, saida, W = '1920', H = '1080'] = process.argv;
const lista = await (await fetch('http://127.0.0.1:9340/json/list')).json();
const t = lista.find(x => x.type === 'page' && x.id.startsWith(pref));
const ws = new WebSocket(t.webSocketDebuggerUrl); let n = 0; const pend = new Map();
ws.onmessage = e => { const m = JSON.parse(e.data); if (m.id && pend.has(m.id)) { pend.get(m.id)(m); pend.delete(m.id); } };
await new Promise(r => ws.onopen = r);
const call = (method, params = {}) => new Promise(r => { const id = ++n; pend.set(id, r); ws.send(JSON.stringify({ id, method, params })); });
const ev = async (e) => (await call('Runtime.evaluate', { expression: e, awaitPromise: true, returnByValue: true })).result.result.value;
await call('Page.enable'); await call('Page.bringToFront'); await call('Emulation.setDeviceMetricsOverride', { width: +W, height: +H, deviceScaleFactor: 1, mobile: false });
await call('Page.reload', { ignoreCache: true }); for (let k = 0; k < 90; k++) { await new Promise(r => setTimeout(r, 1000)); if (await ev(`!!document.querySelector('[data-cp-play]')`)) { console.log('botão em', k + 1, 's'); break; } }
await ev(`document.querySelector('[data-cp-play]').click(),1`); await new Promise(r => setTimeout(r, 2500));
const m = await ev(`(()=>{const nu=document.querySelector("[data-cp='numeros']");if(!nu)return {erro:'sem números'};const a=nu.getBoundingClientRect();
 const bate=[];for(const e of document.querySelectorAll('body *')){if(e===nu||nu.contains(e)||e.contains(nu))continue;if(!e.childNodes.length||![...e.childNodes].some(c=>c.nodeType===3&&c.textContent.trim()))continue;
 const c=getComputedStyle(e);if(c.visibility==='hidden'||c.display==='none'||+c.opacity===0)continue;const b=e.getBoundingClientRect();if(!b.width||!b.height)continue;
 const x=Math.min(a.right,b.right)-Math.max(a.left,b.left),y=Math.min(a.bottom,b.bottom)-Math.max(a.top,b.top);if(x>1&&y>1)bate.push((e.getAttribute('data-pix')||e.tagName)+' «'+e.textContent.trim().slice(0,40)+'» '+Math.round(x)+'×'+Math.round(y)+'px')}
 const sec=nu.closest('section').getBoundingClientRect(),tit=nu.parentElement.parentElement.firstElementChild.getBoundingClientRect();const pl=nu.parentElement.parentElement.getBoundingClientRect();return {dentroDaTela:a.left>=sec.left&&a.right<=sec.right&&a.top>=sec.top&&a.right<=innerWidth,acimaDoTitulo:a.bottom<=tit.top,beiradaDoTitulo:Math.round(a.left-tit.left),texto:nu.textContent,numeros:[a.left,a.top,a.right,a.bottom].map(Math.round),bate,barra:[pl.left,pl.top,pl.right,pl.bottom].map(Math.round)}})()`);
console.log(JSON.stringify(m));
const passou = m && !m.erro && m.dentroDaTela && m.acimaDoTitulo && m.bate.length === 0 && /igual|atrás|à frente/.test(m.texto);
console.log(passou ? 'RESULTADO: APROVADO — números inteiros (com a diferença), dentro da tela, acima do título, sem cobrir nada' : 'REPROVADO');
const r = await ev(`(()=>{const nu=document.querySelector("[data-cp='numeros']").getBoundingClientRect();return [0,0,${W},140]})()`);
const sh = await call('Page.captureScreenshot', { format: 'png', clip: { x: r[0], y: r[1], width: r[2], height: r[3], scale: 1 } });
fs.writeFileSync(saida, Buffer.from(sh.result.data, 'base64'));
await ev(`document.querySelector('[data-cp-play]').click(),1`);
ws.close(); process.exit(passou ? 0 : 1);
