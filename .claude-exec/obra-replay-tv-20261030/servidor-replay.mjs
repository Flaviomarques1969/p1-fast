// Servidor de DESENVOLVIMENTO do replay da TV (obra 30/10/2026). Serve a worktree inteira com suporte a
// Range (sem Range o Chrome não pula dentro do vídeo) e imita o servidor do notebook (windows/cockpit/
// servidor-video-local.ps1) na gravação do vídeo:
//   POST /api/gravar/<arquivo>.webm  acrescenta o pedaço no fim do arquivo (como o notebook);
//   GET  /api/gravar                  lista {pasta, arquivos:[{nome, bytes}]} (mesmo formato do notebook);
//   GET  /api/gravar/<arquivo>.webm   devolve o arquivo (com Range).
//   POST /api/layout-ponto-ideal       grava as posições dos painéis do Ponto ideal em web/command-box/layout-ponto-ideal.json.
//   POST /api/layout-equipamentos      grava as posições ajustadas da visão Equipamentos em web/command-box/layout-equipamentos.json.
// /api/room NUNCA vai para a sala de vídeo de verdade (robô não ocupa vaga: reference_p1fast_robo_ocupa_vaga_sala_video).
// Uso: node servidor-replay.mjs [porta=5207] [pastaDoVideo=./video-teste]
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { layoutValido as layoutEquipamentosValido } from '../../web/command-box/equipamentos-3d.js';

const aqui = path.dirname(fileURLToPath(import.meta.url));
const RAIZ = path.resolve(aqui, '../..');
const PORTA = +(process.argv[2] || 5207);
const PASTA = path.resolve(process.argv[3] || path.join(aqui, 'video-teste'));
fs.mkdirSync(PASTA, { recursive: true });
const TIPOS = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.mjs': 'text/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8', '.css': 'text/css; charset=utf-8', '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg',
  '.webm': 'video/webm', '.mp4': 'video/mp4', '.woff2': 'font/woff2' };

function servirArquivo(req, res, arq) {
  let st;
  try { st = fs.statSync(arq); } catch { res.writeHead(404); return res.end(); }
  if (!st.isFile()) { res.writeHead(404); return res.end(); }
  const tipo = TIPOS[path.extname(arq).toLowerCase()] || 'application/octet-stream';
  const m = /^bytes=(\d*)-(\d*)$/.exec(req.headers.range || '');
  const base = { 'Content-Type': tipo, 'Accept-Ranges': 'bytes', 'Cache-Control': 'no-store', 'Access-Control-Allow-Origin': '*' };
  if (m) {
    let ini = m[1] === '' ? st.size - +m[2] : +m[1];
    let fim = m[1] !== '' && m[2] !== '' ? +m[2] : st.size - 1;
    fim = Math.min(fim, st.size - 1);
    if (!(ini >= 0) || ini > fim) { res.writeHead(416, { 'Content-Range': 'bytes */' + st.size }); return res.end(); }
    res.writeHead(206, { ...base, 'Content-Range': `bytes ${ini}-${fim}/${st.size}`, 'Content-Length': fim - ini + 1 });
    return fs.createReadStream(arq, { start: ini, end: fim }).pipe(res);
  }
  res.writeHead(200, { ...base, 'Content-Length': st.size });
  if (req.method === 'HEAD') return res.end();
  fs.createReadStream(arq).pipe(res);
}

http.createServer((req, res) => {
  const u = new URL(req.url, 'http://x');
  const p = decodeURIComponent(u.pathname);
  if (p === '/api/room') { res.writeHead(404, { 'Content-Type': 'application/json' }); return res.end('{"error":"servidor de DEV: sem sala de vídeo"}'); }
  // imita api/video/gravacoes.js (transmissão gravada na nuvem pela Daily): só POST, acao 'listar'; o MP4 sai de video-nuvem/.
  // NUVEM_SEGUNDOS=1 corta o início em segundos inteiros, como o start_ts da Daily.
  if (p === '/api/video/gravacoes') {
    const lista = JSON.parse(fs.readFileSync(path.join(aqui, 'video-nuvem', 'gravacoes.json'), 'utf8'));
    const corta = process.env.NUVEM_SEGUNDOS === '1';
    const gravacoes = req.method === 'POST' ? lista.map(g => ({ id: g.id, inicioMs: corta ? Math.floor(g.inicioMs / 1000) * 1000 : g.inicioMs, duracaoS: g.duracaoS, url: '/video-nuvem/' + g.arquivo })) : null;
    res.writeHead(gravacoes ? 200 : 405, { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' });
    return res.end(JSON.stringify(gravacoes ? { ok: true, roomName: 'bancada', emCurso: false, gravacoes } : { error: 'POST only' }));
  }
  if (p.startsWith('/video-nuvem/')) return servirArquivo(req, res, path.join(aqui, 'video-nuvem', path.basename(p)));
  // POSIÇÕES DOS PAINÉIS do Ponto ideal (10/11): a TV web manda o que ele arrastou; grava na fonte única que o app também leva.
  // Só aceita o formato {cartoes:{nome:[dx,dy]}, rolagem:null|[x,y], em} com números finitos; até 20 KB.
  if (p === '/api/layout-ponto-ideal' && req.method === 'POST') {
    let corpo = '';
    req.on('data', (b) => { corpo += b; if (corpo.length > 20000) req.destroy(); });
    req.on('end', () => {
      let j = null;
      try { j = JSON.parse(corpo); } catch {}
      const par = (v) => Array.isArray(v) && v.length === 2 && v.every(Number.isFinite);
      const ok = j && typeof j === 'object' && j.cartoes && typeof j.cartoes === 'object' && !Array.isArray(j.cartoes)
        && Object.entries(j.cartoes).every(([k, v]) => k.length <= 40 && par(v)) && (j.rolagem == null || par(j.rolagem))
        && (j.em == null || typeof j.em === 'string');
      if (!ok) { res.writeHead(400, { 'Content-Type': 'application/json' }); return res.end('{"error":"formato invalido"}'); }
      const limpo = { cartoes: Object.fromEntries(Object.entries(j.cartoes).map(([k, v]) => [k, v.map(Math.round)])), rolagem: j.rolagem ? j.rolagem.map(Math.round) : null, em: j.em || null };
      fs.writeFileSync(path.join(RAIZ, 'web/command-box/layout-ponto-ideal.json'), JSON.stringify(limpo, null, 2) + '\n');
      res.writeHead(200, { 'Content-Type': 'application/json' }); res.end('{"ok":true}');
    });
    return;
  }
  // POSIÇÕES DA VISÃO EQUIPAMENTOS (21/11): placas e pontos dos sensores que ele arrastou; a régua é a MESMA da TV
  // (layoutValido de equipamentos-3d.js); grava em metros com 3 casas; até 20 KB.
  if (p === '/api/layout-equipamentos' && req.method === 'POST') {
    let corpo = '';
    req.on('data', (b) => { corpo += b; if (corpo.length > 20000) req.destroy(); });
    req.on('end', () => {
      let j = null;
      try { j = layoutEquipamentosValido(JSON.parse(corpo)); } catch {}
      if (!j) { res.writeHead(400, { 'Content-Type': 'application/json' }); return res.end('{"error":"formato invalido"}'); }
      const r3 = (v) => v.map((n) => Math.round(n * 1000) / 1000);
      const limpo = { pontos: Object.fromEntries(Object.entries(j.pontos).map(([k, l]) => [k, l.map(r3)])),
        placas: Object.fromEntries(Object.entries(j.placas).map(([k, v]) => [k, r3(v)])), em: j.em };
      fs.writeFileSync(path.join(RAIZ, 'web/command-box/layout-equipamentos.json'), JSON.stringify(limpo, null, 2) + '\n');
      res.writeHead(200, { 'Content-Type': 'application/json' }); res.end('{"ok":true}');
    });
    return;
  }
  if (p === '/api/gravar' || p.startsWith('/api/gravar/')) {
    const nome = p.slice('/api/gravar/'.length);
    if (req.method === 'POST') {
      if (!/^[A-Za-z0-9_.-]{1,120}\.webm$/.test(nome)) { res.writeHead(400); return res.end('{"error":"nome de arquivo invalido"}'); }
      const out = fs.createWriteStream(path.join(PASTA, nome), { flags: 'a' });
      req.pipe(out);
      out.on('finish', () => { res.writeHead(200, { 'Content-Type': 'application/json' }); res.end(JSON.stringify({ ok: true, bytes: fs.statSync(path.join(PASTA, nome)).size })); });
      return;
    }
    if (nome) return servirArquivo(req, res, path.join(PASTA, path.basename(nome)));
    const arquivos = fs.readdirSync(PASTA).filter(n => n.endsWith('.webm')).sort().map(n => ({ nome: n, bytes: fs.statSync(path.join(PASTA, n)).size }));
    res.writeHead(200, { 'Content-Type': 'application/json; charset=utf-8', 'Access-Control-Allow-Origin': '*', 'Cache-Control': 'no-store' });
    return res.end(JSON.stringify({ pasta: PASTA, arquivos }));
  }
  const arq = path.join(RAIZ, path.normalize(p === '/' ? '/index.html' : p));
  if (!arq.startsWith(RAIZ)) { res.writeHead(403); return res.end(); }
  servirArquivo(req, res, arq);
}).listen(PORTA, '127.0.0.1', () => console.log('servidor do replay em http://127.0.0.1:' + PORTA + ' (raiz ' + RAIZ + ', vídeo ' + PASTA + ')'));
