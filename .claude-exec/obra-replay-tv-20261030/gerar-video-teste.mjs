// Roda o gerador do vídeo de teste num Chrome sem janela (tempo real: DURACAO_S segundos). Uso:
// node gerar-video-teste.mjs [porta=5207] [inicio=600] [duracao=480] [rotacao=200]
import { createRequire } from 'node:module';
const require = createRequire('/Users/imac/Documents/Sistemas/cdai/frontend/package.json');
const { chromium } = require('playwright');
const [porta = 5207, inicio = 600, duracao = 480, rotacao = 200] = process.argv.slice(2);
const nav = await chromium.launch();
const pg = await nav.newPage();
await pg.route('**/api/room', r => r.abort());
pg.on('console', m => { if (m.type() === 'error') console.log('[console]', m.text()); });
await pg.goto(`http://127.0.0.1:${porta}/.claude-exec/obra-replay-tv-20261030/gerar-video-teste.html?inicio=${inicio}&duracao=${duracao}&rotacao=${rotacao}`);
await pg.waitForFunction(() => window.__pronto, null, { timeout: (+duracao + 120) * 1000, polling: 2000 });
console.log(JSON.stringify(await pg.evaluate(() => window.__pronto), null, 1));
await nav.close();
