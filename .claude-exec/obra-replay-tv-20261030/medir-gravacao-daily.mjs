// Medição REAL da sincronia da gravação na nuvem (Daily) — obra replay TV, autorizada pelo Flávio 01/11/2026 ("siga em frente"
// ao teste de 5 min na sala SEPARADA, ~US$ 0,07). Nunca usa a sala do evento (robô ocupa vaga): sala evento-dev-gravacao-<dia>.
//
// O robô (Chrome sem janela) entra com acesso de Piloto (start_cloud_recording, como api/video/room.js) transmitindo um quadro
// que DESENHA o relógio do computador (Date.now, o mesmo tipo de relógio do tWall do GPS). A nuvem grava; o robô para a gravação,
// baixa o MP4 e lê o relógio desenhado em 3 instantes do arquivo. Erro = relógio lido − (start_ts × 1000 + segundo do arquivo × 1000):
// é o acerto que o replay precisa somar ao start_ts. Também mede a hora do evento recording-started no robô × start_ts.
//
// Uso: DAILY_API_KEY=... node medir-gravacao-daily.mjs [segundos=180]
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';

const require = createRequire('/Users/imac/Documents/Sistemas/cdai/frontend/package.json');
const { chromium } = require('playwright');
const aqui = path.dirname(fileURLToPath(import.meta.url));
const SAIDA = path.join(aqui, 'medicao-daily');
fs.mkdirSync(SAIDA, { recursive: true });
const SEM_CUSTO = process.argv.includes('--sem-custo');   // só testa navegador + Daily, sem chave, sem sala, sem gravação
const KEY = process.env.DAILY_API_KEY;
if (!KEY && !SEM_CUSTO) { console.error('sem DAILY_API_KEY'); process.exit(2); }
const DURACAO_S = +(process.argv.find(a => /^\d+$/.test(a)) || 180);
const DAILY_JS = 'https://unpkg.com/@daily-co/daily-js@0.93.0/dist/daily.js';   // mesma versão fixada da TV (video-tv.js)
const dia = new Date().toISOString().slice(0, 10).replace(/-/g, '');
const SALA = `evento-dev-gravacao-${dia}`;
const log = (...a) => console.log(new Date().toISOString().slice(11, 23), ...a);

async function daily(p, { method = 'GET', body } = {}) {
  const r = await fetch((process.env.DAILY_API_BASE_TESTE || 'https://api.daily.co/v1') + p, { method, headers: { Authorization: 'Bearer ' + KEY, 'Content-Type': 'application/json' }, body: body ? JSON.stringify(body) : undefined });
  const txt = await r.text();
  if (!r.ok) throw new Error(`Daily ${method} ${p} → ${r.status}: ${txt.slice(0, 200)}`);
  return txt ? JSON.parse(txt) : {};
}
const espera = ms => new Promise(r => setTimeout(r, ms));

// 02/11 TRAVA DE ISOLAMENTO (regra do Flávio 02/07: P1 Fast nunca encosta na Daily da clínica): antes de QUALQUER coisa, a Daily
// diz de qual conta é a chave; só segue se for a do P1 Fast (fam-racing). Medido 02/11: o login pelo Google caiu em cdai.daily.co.
if (!SEM_CUSTO) {
  let dominio = '';
  try { dominio = String((await daily('/')).domain_name || ''); } catch (e) { console.error('ROBO PARADO: não consegui conferir a conta da chave —', String(e).slice(0, 120), '— nada foi criado'); process.exit(4); }
  log('conta da chave:', dominio);
  if (dominio !== 'fam-racing') { console.error(`ROBO PARADO: a chave é da conta "${dominio}", não da fam-racing (P1 Fast) — nada foi criado`); process.exit(4); }
}

// 02/11: navegador e Daily conferidos ANTES de criar a sala (o setContent em about:blank não é contexto seguro: sem
// navigator.mediaDevices a Daily recusa com "WebRTC not supported or suppressed" — achado no teste sem custo).
const nav = await chromium.launch({ args: ['--use-fake-ui-for-media-stream', '--autoplay-policy=no-user-gesture-required'] });
const pag = await nav.newPage();
pag.on('console', m => { if (/REC|erro|error/i.test(m.text())) log('[robô]', m.text().slice(0, 160)); });
const PAGINA = 'https://robo-medicao.test/';
await pag.route(PAGINA + '**', r => r.fulfill({ contentType: 'text/html', body: `<!doctype html><canvas id=c width=1280 height=720></canvas><script src="${DAILY_JS}"></script>` }));
await pag.goto(PAGINA);
await pag.waitForFunction(() => !!window.Daily, null, { timeout: 30000 });
const apto = await pag.evaluate(() => {
  const t = document.getElementById('c').captureStream(24).getVideoTracks()[0];
  let call = null, erro = null;
  try { call = window.Daily.createCallObject({ videoSource: t, audioSource: false }); } catch (e) { erro = String(e).slice(0, 120); }
  if (call) call.destroy();
  return { seguro: window.isSecureContext, suportado: window.Daily.supportedBrowser().supported, callObject: !!call, erro };
});
log('navegador', JSON.stringify(apto));
if (!apto.seguro || !apto.suportado || !apto.callObject) { console.error('ROBO REPROVADO: navegador não transmite pela Daily — nada foi criado na Daily'); await nav.close(); process.exit(3); }
if (SEM_CUSTO) { console.log('ROBO OK SEM CUSTO: navegador + Daily prontos (nenhuma sala criada)'); await nav.close(); process.exit(0); }

const exp = Math.floor(Date.now() / 1000) + 30 * 60;
let sala;
try { sala = await daily('/rooms', { method: 'POST', body: { name: SALA, properties: { exp, max_participants: 2, enable_chat: false, eject_at_room_exp: true, enable_recording: 'cloud' } } }); }
catch (e) { if (!/409|exists/.test(String(e))) throw e; sala = await daily('/rooms/' + SALA, { method: 'POST', body: { properties: { exp, enable_recording: 'cloud' } } }); }
log('sala', sala.name, sala.url);
const tok = await daily('/meeting-tokens', { method: 'POST', body: { properties: { room_name: SALA, user_name: 'Piloto-teste', exp, start_audio_off: true, start_video_off: false, start_cloud_recording: true } } });

await pag.evaluate(async ({ url, token }) => {
  const c = document.getElementById('c'), g = c.getContext('2d');
  // relógio grande, branco no preto, nada mais no quadro (o tesseract lê o quadro inteiro)
  const pinta = () => { g.fillStyle = '#000'; g.fillRect(0, 0, 1280, 720); g.fillStyle = '#fff'; g.font = 'bold 120px Menlo, monospace'; g.fillText(String(Date.now()), 120, 400); };
  pinta(); setInterval(pinta, 1000 / 48);
  const trilha = c.captureStream(24).getVideoTracks()[0];
  window.__rec = { eventos: [] };
  const call = window.Daily.createCallObject({ videoSource: trilha, audioSource: false });
  call.on('recording-started', e => { window.__rec.eventos.push({ tipo: 'started', t: Date.now(), e }); console.log('REC started', Date.now()); });
  call.on('recording-stopped', e => { window.__rec.eventos.push({ tipo: 'stopped', t: Date.now(), e }); console.log('REC stopped', Date.now()); });
  call.on('recording-error', e => { window.__rec.eventos.push({ tipo: 'error', t: Date.now(), e }); console.log('REC error', JSON.stringify(e).slice(0, 150)); });
  window.__call = call;
  await call.join({ url, token });
}, { url: sala.url, token: tok.token });
log('robô entrou; transmitindo', DURACAO_S, 's');
await espera(DURACAO_S * 1000);
try { await daily(`/rooms/${SALA}/recordings/stop`, { method: 'POST', body: {} }); log('gravação parada'); } catch (e) { log('stop:', String(e).slice(0, 160)); }
await espera(5000);
const eventos = await pag.evaluate(() => window.__rec.eventos.map(x => ({ tipo: x.tipo, t: x.t })));
await pag.evaluate(() => window.__call.leave()).catch(() => {});
await nav.close();

let g = null;
for (let i = 0; i < 60 && !g; i++) {   // até 10 min para a Daily fechar o arquivo
  const l = await daily('/recordings?room_name=' + SALA + '&limit=10');
  g = (l.data || []).filter(x => x.status === 'finished').sort((a, b) => b.start_ts - a.start_ts)[0] || null;
  if (!g) { log('esperando o arquivo…', (l.data || []).map(x => x.status).join(',')); await espera(10000); }
}
if (!g) { console.error('a Daily não entregou o arquivo em 10 min'); process.exit(1); }
const link = await daily(`/recordings/${g.id}/access-link?valid_for_secs=900`);
const mp4 = path.join(SAIDA, `gravacao-${g.id}.mp4`);
fs.writeFileSync(mp4, Buffer.from(await (await fetch(link.download_link)).arrayBuffer()));
const dur = +execFileSync('/opt/homebrew/bin/ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', mp4], { encoding: 'utf8' }).trim();
log('arquivo', g.id, 'start_ts', g.start_ts, 'duração Daily', g.duration, 's · ffprobe', dur, 's ·', fs.statSync(mp4).size, 'bytes');

const leituras = [];
for (const s of [2, Math.round(dur / 2), Math.max(3, Math.floor(dur - 3))]) {
  const png = path.join(SAIDA, `quadro-${s}s.png`);
  execFileSync('/opt/homebrew/bin/ffmpeg', ['-loglevel', 'error', '-y', '-ss', String(s), '-i', mp4, '-frames:v', '1', png]);
  const lido = execFileSync('tesseract', [png, '-', '--psm', '6', '-c', 'tessedit_char_whitelist=0123456789'], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }).replace(/\D/g, '');
  const relogio = /^\d{13}$/.test(lido) ? +lido : null;
  const esperado = g.start_ts * 1000 + s * 1000;
  leituras.push({ s, lido, erroMs: relogio == null ? null : relogio - esperado });
}
const ev = eventos.find(x => x.tipo === 'started');
const res = { sala: SALA, gravacao: g.id, start_ts: g.start_ts, duracaoDaily: g.duration, duracaoArquivo: dur, leituras,
  eventoStartedMenosStartTsMs: ev ? ev.t - g.start_ts * 1000 : null, eventos };
fs.writeFileSync(path.join(SAIDA, 'resultado.json'), JSON.stringify(res, null, 1));
console.log(JSON.stringify(res));
try { await daily('/rooms/' + SALA, { method: 'DELETE' }); log('sala de teste apagada'); } catch (e) { log('apagar sala:', String(e).slice(0, 120)); }
