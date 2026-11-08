// ═══════════════════════════════════════════════════════════
// CATRACA do ESPELHO para a APPLE TV (LiveKit) no notebook — 08/11/2026
// ═══════════════════════════════════════════════════════════
// Decisão do Flávio (painel p1fast-video-appletv-2025 = B): o notebook manda a MESMA câmera também
// para a LiveKit, e o app da Apple TV assiste de lá. Esta catraca roda o TRECHO REAL da página
// (web/teste-aparelhos/index.html, do marcador «ESPELHO PARA A APPLE TV» até o do GPS) com a Daily e
// a LiveKit FALSAS, e trava:
//  - só liga com a transmissão da Daily no ar (aba líder, na sala, trilha viva) e desliga junto;
//  - pede o acesso de quem TRANSMITE à ponte, em texto puro; publica UMA camada, 1 Mbps, 24 quadros, câmera;
//  - manda uma CÓPIA da trilha (a da Daily nunca é parada por ele) e troca a cópia quando a Daily troca a câmera;
//  - queda / erro = religa sozinho com espera crescente; site sem chave (503) = pergunta só a cada 5 min;
//  - dia virou = religa na sala nova;
//  - ISOLADO: nunca escreve no estado da Daily (call, videoQuero, videoNaSala, souLider).
// Controle: a página de ANTES (sem o espelho) reprova pelo nome.
// Roda com: node tests/node-smoke-espelho-livekit.mjs   (e dentro de npm run smoke)
import { readFileSync } from 'node:fs';
import vm from 'node:vm';

let ok = 0, fail = 0;
function t(nome, cond, det = '') { if (cond) { ok++; console.log('  ok ', nome); } else { fail++; console.log('  FAIL', nome, det ? '— ' + det : ''); } }
const PAGINA = process.argv[2] || new URL('../web/teste-aparelhos/index.html', import.meta.url);
const html = readFileSync(PAGINA, 'utf8');
const INI = '// ════════ ESPELHO PARA A APPLE TV (LiveKit)';
const FIM = '// ════════════════ GPS (RaceBox)';
const i0 = html.indexOf(INI), i1 = html.indexOf(FIM);
const trecho = i0 >= 0 && i1 > i0 ? html.slice(i0, i1) : '';
t('página tem o trecho do espelho para a Apple TV', !!trecho, 'marcador «ESPELHO PARA A APPLE TV» não achado');
t('página tem a placa APPLE TV no quadro de cima', /<span id="bAppleTv" class="pill idle">/.test(html));

const flush = async (n = 12) => { for (let i = 0; i < n; i++) await new Promise(r => setImmediate(r)); };
const salaHoje = () => 'p1-tvbox-' + new Date(Date.now() - 3 * 3600 * 1000).toISOString().slice(0, 10).replace(/-/g, '');

function montar({ resposta = () => ({ status: 200, json: { ok: true, url: 'wss://falso', sala: salaHoje(), identidade: 'carro-abc123', token: 'TOK' } }), conectar = async () => {} } = {}) {
  let agora = 0;
  const ticks = [], logs = [], placas = {}, pedidos = [], salas = [];
  let nTrilha = 0;
  const trilha = (id) => ({ id, readyState: 'live', paradas: 0, clones: [],
    clone() { const c = trilha(id + '-copia' + (++nTrilha)); this.clones.push(c); return c; }, stop() { this.paradas++; this.readyState = 'ended'; } });
  const escritasNaDaily = [];
  const dailyLocal = { tracks: { video: { persistentTrack: trilha('daily-1') } } };
  const call = new Proxy({ participants: () => ({ local: dailyLocal }) }, {
    get(o, k) { if (k !== 'participants') escritasNaDaily.push('call.' + String(k)); return o[k]; } });
  class Room {
    constructor(op) { this.op = op; this.ev = {}; this.desligou = 0; this.publicadas = []; salas.push(this);
      this.localParticipant = { publishTrack: async (tr, o) => { this.publicadas.push({ tr, o }); return { trackSid: 'TR1' }; } }; }
    on(n, f) { this.ev[n] = f; return this; }
    async connect(url, token, o) { this.url = url; this.token = token; this.conOp = o; await conectar(this); }
    disconnect() { this.desligou++; }
  }
  class LocalVideoTrack { constructor(m, c, prop) { this.m = m; this.prop = prop; this.trocas = []; } async replaceTrack(m, prop) { this.trocas.push({ m, prop }); this.m = m; } }
  const LivekitClient = { Room, LocalVideoTrack, RoomEvent: { Disconnected: 'disconnected', Reconnecting: 'reconnecting', Reconnected: 'reconnected' }, Track: { Source: { Camera: 'camera' } } };
  const scripts = [];
  const ctx = {
    console, Promise, JSON, Math, Object, Error, String, Date,
    location: { hostname: 'localhost' },
    performance: { now: () => agora },
    setInterval: (f, ms) => { ticks.push({ f, ms }); return ticks.length; },
    setTimeout: (f) => { f(); return 0; },
    fetch: async (url, o) => { pedidos.push({ url, o }); const r = resposta(pedidos.length); return { ok: r.status >= 200 && r.status < 300, status: r.status, json: async () => r.json }; },
    document: { head: { appendChild(s) { scripts.push(s); ctx.window.LivekitClient = LivekitClient; s.onload(); } }, createElement: () => ({ remove() {} }) },
    log: (m) => logs.push(m),
    boardPill: (el, txt, cls) => { placas[el] = { txt, cls }; },
    $: (id) => id,
    souLider: true, videoQuero: true, videoNaSala: true, call,
  };
  ctx.window = ctx;
  vm.createContext(ctx);
  vm.runInContext(trecho + '\n;globalThis.__lk = lk;', ctx);
  const vigia = ticks.find(x => x.ms === 3000);
  return { ctx, ticks, vigia, logs, placas, pedidos, salas, scripts, dailyLocal, trilha, escritasNaDaily,
    andar: (ms) => { agora += ms; }, async tique() { await vigia.f(); await flush(); } };
}

async function secao(nome, fn) { try { await fn(); } catch (e) { t(`seção inteira: ${nome}`, false, String(e && e.stack || e).split('\n').slice(0, 2).join(' | ')); } }

if (trecho) {
await secao('1) liga com a Daily no ar', async () => {
  const m = montar();
  t('vigia do espelho a cada 3 s', !!m.vigia);
  m.ctx.videoNaSala = false;
  await m.tique();
  t('Daily fora da sala = espelho NÃO liga (nem pede acesso)', m.pedidos.length === 0 && m.salas.length === 0);
  m.ctx.videoNaSala = true;
  await m.tique();
  t('Daily no ar = carrega a biblioteca com versão fixa e selo', m.scripts.length === 1 && /livekit-client@2\.22\.4\//.test(m.scripts[0].src) && /^sha384-/.test(m.scripts[0].integrity) && m.scripts[0].crossOrigin === 'anonymous');
  const p = m.pedidos[0];
  t('pede o acesso de quem TRANSMITE ao site do box, em texto puro', p && p.url === 'https://p1box.vercel.app/api/room' && p.o.headers['Content-Type'] === 'text/plain'
    && JSON.stringify(JSON.parse(p.o.body)) === '{"papel":"livekit","quem":"carro"}', JSON.stringify(p && p.o));
  const room = m.salas[0];
  t('conecta com o endereço e o acesso da ponte, sem assistir ninguém', room && room.url === 'wss://falso' && room.token === 'TOK' && room.conOp.autoSubscribe === false);
  const pub = room && room.publicadas[0];
  t('publica UMA camada (sem simulcast), 1 Mbps, 24 quadros, como câmera', pub && pub.o.simulcast === false && pub.o.videoEncoding.maxBitrate === 1000000
    && pub.o.videoEncoding.maxFramerate === 24 && pub.o.source === 'camera', JSON.stringify(pub && pub.o));
  const daily = m.dailyLocal.tracks.video.persistentTrack;
  t('manda uma CÓPIA da trilha da Daily (a dele mesmo, «fornecida», nunca a original)', pub && pub.tr.m !== daily && daily.clones[0] === pub.tr.m && pub.tr.prop === true);
  t('placa APPLE TV = no ar', m.placas.bAppleTv && m.placas.bAppleTv.cls === 'ok', JSON.stringify(m.placas.bAppleTv));
  await m.tique(); await m.tique();
  t('controle: no ar, a vigia não reconecta à toa', m.salas.length === 1 && m.pedidos.length === 1);

  // Daily trocou a câmera (trilha nova): o espelho troca a cópia e para a cópia velha
  const copiaVelha = pub.tr.m;
  m.dailyLocal.tracks.video.persistentTrack = m.trilha('daily-2');
  await m.tique();
  const troca = pub.tr.trocas[0];
  t('Daily trocou a câmera = espelho troca para a cópia da trilha NOVA', troca && troca.m.id.startsWith('daily-2-copia') && troca.prop === true, JSON.stringify(troca && troca.m.id));
  t('cópia velha parada; trilha da Daily NUNCA parada pelo espelho', copiaVelha.paradas === 1 && daily.paradas === 0 && m.dailyLocal.tracks.video.persistentTrack.paradas === 0);
  t('troca sem nova conexão', m.salas.length === 1);

  // Daily saiu da sala: espelho desliga junto
  m.ctx.videoNaSala = false;
  await m.tique();
  t('Daily saiu da sala = espelho desconecta e para a cópia', room.desligou === 1 && troca.m.paradas === 1);
  t('isolado: nenhuma escrita no estado da Daily (call/videoQuero/videoNaSala/souLider)',
    m.escritasNaDaily.length === 0 && m.ctx.videoQuero === true && m.ctx.souLider === true && m.ctx.videoNaSala === false, m.escritasNaDaily.join(','));
  m.ctx.videoNaSala = true; m.ctx.souLider = false;
  await m.tique();
  t('controle: aba RESERVA nunca transmite para a Apple TV', m.salas.length === 1 && m.placas.bAppleTv.txt === 'APPLE TV · reserva');
});

await secao('2) quedas e erros religam sozinhos', async () => {
  let falhar = 2;
  const m = montar({ conectar: async () => { if (falhar-- > 0) throw new Error('sem internet'); } });
  await m.tique();
  t('1ª falha = placa «religando» e a Daily intocada', m.placas.bAppleTv.txt === 'APPLE TV · religando…' && m.escritasNaDaily.length === 0);
  await m.tique();
  t('espera antes de tentar de novo (3 s)', m.salas.length === 1);
  m.andar(3001); await m.tique();
  t('tenta de novo depois de 3 s', m.salas.length === 2);
  m.andar(3001); await m.tique();
  t('controle: 2ª falha espera 6 s, não 3', m.salas.length === 2);
  m.andar(3000); await m.tique();
  t('3ª tentativa entra no ar', m.salas.length === 3 && m.placas.bAppleTv.cls === 'ok');
  t('cópias das tentativas que falharam não ficam ligadas', m.salas.slice(0, 2).every(r => r.publicadas.length === 0));
  // queda depois de no ar
  m.salas[2].ev.disconnected();
  t('queda no ar = placa «religando»', m.placas.bAppleTv.txt === 'APPLE TV · religando…');
  m.andar(3001); await m.tique();
  t('religa sozinho depois da queda', m.salas.length === 4 && m.placas.bAppleTv.cls === 'ok');
  t('controle: aviso de queda da conexão VELHA não derruba a nova', (m.salas[2].ev.disconnected(), m.placas.bAppleTv.cls === 'ok'));
});

await secao('3) site sem a chave (503)', async () => {
  const m = montar({ resposta: () => ({ status: 503, json: { ok: false, error: 'LiveKit não configurada no servidor' } }) });
  await m.tique();
  t('sem chave = não conecta, placa diz «site sem a chave»', m.salas.length === 0 && m.placas.bAppleTv.txt === 'APPLE TV · site sem a chave');
  m.andar(60_000); await m.tique();
  t('controle: não martela o site (1 min depois, nenhum pedido novo)', m.pedidos.length === 1);
  m.andar(4 * 60_000 + 1); await m.tique();
  t('pergunta de novo depois de 5 min', m.pedidos.length === 2);
});

await secao('4) virou o dia', async () => {
  const m = montar({ resposta: (n) => ({ status: 200, json: { ok: true, url: 'wss://falso', sala: n === 1 ? 'p1-tvbox-19990101' : salaHoje(), identidade: 'carro-x', token: 'T' + n } }) });
  await m.tique();
  t('no ar na sala de ontem', m.salas.length === 1);
  await m.tique();
  t('dia virou = desliga a sala velha', m.salas[0].desligou === 1);
  await m.tique();
  t('religa na sala de hoje', m.salas.length === 2 && m.salas[1].token === 'T2');
});
}

await secao('5) texto do trecho', () => {
  t('isolado no texto: nada de escrever call/videoQuero/videoNaSala/souLider', !!trecho && !/\b(call|videoQuero|videoNaSala|souLider)\s*=[^=]/.test(trecho));
  t('isolado no texto: da Daily só lê participants()', !!trecho && (trecho.match(/\bcall\.[a-zA-Z]+/g) || []).every(x => x === 'call.participants'));
  t('controle: o trecho da Daily (religação) não chama o espelho', !/lk[A-Z][a-zA-Z]*\(/.test(html.slice(html.indexOf('// ════════════════ VÍDEO (Daily.co)'), html.indexOf('// TELA ACESA'))));
});

console.log(`\nespelho-livekit: ${ok} ok / ${fail} fail`);
process.exit(fail ? 1 : 0);
