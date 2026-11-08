// ═══════════════════════════════════════════════════════════
// CATRACA da E3 (TV do box ao vivo, 27/10/2026) — câmera na TV
// ═══════════════════════════════════════════════════════════
// Trava o que a E3 consertou, para não voltar:
//  - TV honesta sobre o vídeo (ao vivo só com quadro novo ≤ 3 s; senão "sem vídeo há X s");
//  - acesso da TV = espectador: sem dono, sem transmitir, e a TV nunca leva o acesso do piloto;
//  - sala do dia pela data de BRASÍLIA nas duas pontas (notebook e ponte do site);
//  - escolha da câmera guardada e refeita em toda religação; teto 720p / 1 Mbps; sala renovada;
//  - biblioteca de vídeo com versão fixa e selo de integridade IGUAL nos 3 lugares (fonte: video-tv.js).
// Cada regra tem controle (o caso que TEM de dar o oposto).
// Roda com: node tests/node-smoke-tv-video.mjs   (e dentro de npm run smoke)
import { readFileSync } from 'node:fs';

let ok = 0, fail = 0;
function t(nome, cond, det = '') { if (cond) { ok++; console.log('  ok ', nome); } else { fail++; console.log('  FAIL', nome, det ? '— ' + det : ''); } }
const ler = (f) => readFileSync(new URL('../' + f, import.meta.url), 'utf8');
// Peça faltando ou seção que quebra = FAIL com o nome (nunca sai calada nem para as seções seguintes).
async function carregar(f) { try { return await import('../' + f); } catch (e) { t(`peça carrega: ${f}`, false, String(e.message).split('\n')[0]); return {}; } }
async function secao(nome, fn) { try { await fn(); } catch (e) { t(`seção inteira: ${nome}`, false, String(e.message).split('\n')[0]); } }
const { estadoVideo, trilhaDoCarro, proximaEspera, DAILY_JS = {}, SEM_QUADRO_MS, ESPERA_MAX_MS } = await carregar('web/command-box/video-tv.js');
const { default: ponte, dataSalaBrasilia } = await carregar('web/teste-aparelhos/api/room.js');

await secao('1) estado do bloco', () => {
const A = 1_000_000;
t('vídeo: quadro de 1 s atrás = CÂMERA AO VIVO', estadoVideo({ fase: 'sala', ultimoQuadroEm: A - 1000, agora: A }).codigo === 'ao-vivo');
t('controle: quadro de 3,1 s atrás NÃO é ao vivo (sem vídeo há 3 s)',
  (() => { const e = estadoVideo({ fase: 'sala', ultimoQuadroEm: A - SEM_QUADRO_MS - 100, agora: A }); return e.codigo === 'sem-video' && e.texto === 'SEM VÍDEO HÁ 3 s'; })());
t('vídeo: parado há 2 min = "SEM VÍDEO HÁ 2 min"', estadoVideo({ fase: 'sala', ultimoQuadroEm: A - 125000, agora: A }).texto === 'SEM VÍDEO HÁ 2 min');
t('vídeo: na sala sem imagem nunca = AGUARDANDO A CÂMERA', estadoVideo({ fase: 'sala', ultimoQuadroEm: null, agora: A }).codigo === 'aguardando');
t('vídeo: ponte fora sem imagem nunca = SEM CONEXÃO', estadoVideo({ fase: 'sem-ponte', ultimoQuadroEm: null, agora: A }).codigo === 'sem-ponte');
t('controle: ponte fora com quadro recente NÃO é ao vivo (religando)',
  (() => { const e = estadoVideo({ fase: 'sem-ponte', ultimoQuadroEm: A - 500, agora: A }); return e.codigo === 'sem-video' && /religando/.test(e.texto); })());

});

await secao('2) trilha do carro', () => {
const tr = (n) => ({ id: n });
const P = (nome, track, state = 'playable', local = false) => ({ user_name: nome, local, tracks: { video: { persistentTrack: track, state } } });
t('trilha: prefere quem entrou como Piloto', trilhaDoCarro({ local: P('Box', tr('tv'), 'playable', true), a: P('Outro', tr('x')), b: P('Piloto', tr('p')) }).id === 'p');
t('trilha: sem Piloto, qualquer remoto com vídeo', trilhaDoCarro({ a: P('', tr('x')) }).id === 'x');
t('controle: nunca a própria TV (local)', trilhaDoCarro({ local: P('Box', tr('tv'), 'playable', true) }) === null);
t('controle: vídeo desligado não conta', trilhaDoCarro({ a: P('Piloto', tr('p'), 'off') }) === null);

});

await secao('3) religação', () => {
const esperas = []; let w = 3000; for (let i = 0; i < 7; i++) { esperas.push(w); w = proximaEspera(w); }
t('religação: 3 → 6 → 12 → 24 → 48 → 60 → 60 s', esperas.join(',') === '3000,6000,12000,24000,48000,60000,60000', esperas.join(','));
t('controle: nunca passa do teto', proximaEspera(ESPERA_MAX_MS) === ESPERA_MAX_MS);

});

await secao('4) ponte do site (a mesma que vai no p1box)', async () => {
const as2330Brasilia = Date.parse('2026-10-28T02:30:00Z');   // 27/10 23h30 em Brasília
t('ponte: 23h30 de Brasília = sala do dia 27', dataSalaBrasilia(as2330Brasilia) === '2026-10-27');
t('controle: a conta antiga (UTC) daria o dia 28', new Date(as2330Brasilia).toISOString().slice(0, 10) === '2026-10-28');
t('ponte: 00h10 de Brasília já é o dia seguinte', dataSalaBrasilia(Date.parse('2026-10-28T03:10:00Z')) === '2026-10-28');
async function chamarPonte(body) {
  const pedidos = [];
  const fetchFn = async (url, o) => { pedidos.push({ url, body: JSON.parse(o.body) }); return { ok: true, status: 200, text: async () => JSON.stringify({ ok: true, roomName: 'r', roomUrl: 'u', tokenPiloto: 'TP', tokenBox: 'TB' }) }; };
  const res = { h: {}, code: 0, out: null, setHeader(k, v) { this.h[k] = v; }, status(c) { this.code = c; return this; }, send(x) { this.out = JSON.parse(x); }, json(x) { this.out = x; } };
  await ponte({ method: 'POST', body }, res, { fetchFn, agoraMs: as2330Brasilia });
  return { pedidos, res };
}
{
  const tv = await chamarPonte({ papel: 'tv' });
  t('ponte: papel tv → só o acesso de espectador (sem tokenPiloto)', tv.res.out.tokenBox === 'TB' && !('tokenPiloto' in tv.res.out), JSON.stringify(tv.res.out));
  t('ponte: pede a sala com a data de Brasília e o papel', tv.pedidos[0].body.dateISO === '2026-10-27' && tv.pedidos[0].body.papel === 'tv');
  const str = await chamarPonte(JSON.stringify({ papel: 'tv' }));
  t('ponte: corpo em texto também vale', !('tokenPiloto' in str.res.out));
  const velho = await chamarPonte(undefined);
  t('controle: sem papel = resposta antiga com os dois acessos (iPhone/notebook)', velho.res.out.tokenPiloto === 'TP' && velho.res.out.tokenBox === 'TB');
}

});

// ── 4b) VÍDEO NA APPLE TV pela LiveKit (08/11/2026, painel p1fast-video-appletv-2025 = B) ──
// A ponte entrega o acesso: o carro (notebook) TRANSMITE só a câmera; a TV só ASSISTE. Chave só no servidor.
await secao('4b) ponte da LiveKit (carro transmite / TV só assiste)', async () => {
  const { createHmac } = await import('node:crypto');
  const ENV = { LIVEKIT_URL: 'wss://p1-teste.livekit.cloud', LIVEKIT_API_KEY: 'APIchaveFalsa', LIVEKIT_API_SECRET: 'segredo-falso-de-teste-0123456789' };
  const as2330 = Date.parse('2026-10-28T02:30:00Z');   // 27/10 23h30 em Brasília
  let chamouFora = 0;
  const fetchFn = async () => { chamouFora++; throw new Error('a LiveKit não pode chamar o fam-racing'); };
  async function lk(body, { env = ENV, origin } = {}) {
    const res = { h: {}, code: 0, out: null, setHeader(k, v) { this.h[k] = v; }, status(c) { this.code = c; return this; }, send(x) { this.out = JSON.parse(x); }, json(x) { this.out = x; } };
    await ponte({ method: 'POST', headers: origin ? { origin } : {}, body }, res, { fetchFn, agoraMs: as2330, env });
    return res;
  }
  const abrir = (tok) => { const [c, p, s] = String(tok).split('.'); return { cab: JSON.parse(Buffer.from(c, 'base64url')), corpo: JSON.parse(Buffer.from(p, 'base64url')), base: `${c}.${p}`, s }; };
  const assina = (base, seg) => createHmac('sha256', seg).update(base).digest('base64url');

  const carro = await lk({ papel: 'livekit', quem: 'carro' });
  const C = carro.out && carro.out.token ? abrir(carro.out.token) : null;
  t('livekit: carro recebe 200 com endereço, sala e acesso', carro.code === 200 && carro.out.url === ENV.LIVEKIT_URL && !!C, JSON.stringify(carro.out));
  t('livekit: sala do dia em Brasília (23h30 do dia 27 = p1-tvbox-20261027)', carro.out.sala === 'p1-tvbox-20261027' && C && C.corpo.video.room === 'p1-tvbox-20261027');
  t('livekit: acesso assinado HS256 com o segredo do servidor', C && C.cab.alg === 'HS256' && C.s === assina(C.base, ENV.LIVEKIT_API_SECRET));
  t('controle: com outro segredo a assinatura NÃO confere', C && C.s !== assina(C.base, 'outro-segredo'));
  t('livekit: carro transmite SÓ a câmera, sem dados e sem assistir', C && C.corpo.video.canPublish === true && C.corpo.video.canSubscribe === false
    && C.corpo.video.canPublishData === false && JSON.stringify(C.corpo.video.canPublishSources) === '["camera"]', JSON.stringify(C && C.corpo.video));
  t('livekit: acesso vale 6 h e é emitido em nome da chave', C && C.corpo.iss === ENV.LIVEKIT_API_KEY && C.corpo.exp - Math.floor(as2330 / 1000) === 6 * 3600);

  const tv = await lk(JSON.stringify({ papel: 'livekit', quem: 'tv' }));   // corpo em texto (pedido simples do navegador)
  const T = tv.out && tv.out.token ? abrir(tv.out.token) : null;
  t('livekit: TV só ASSISTE (canPublish falso, canSubscribe verdadeiro)', tv.code === 200 && T && T.corpo.video.canPublish === false && T.corpo.video.canSubscribe === true, JSON.stringify(T && T.corpo.video));
  t('controle: TV não leva fonte de transmissão nenhuma', T && !('canPublishSources' in T.corpo.video));
  t('livekit: a mesma sala para carro e TV', T && T.corpo.video.room === C.corpo.video.room);

  const carro2 = await lk({ papel: 'livekit', quem: 'carro' });
  t('livekit: 2º pedido do carro ganha OUTRA identidade (não derruba o 1º)', carro2.out.identidade !== carro.out.identidade && /^carro-[0-9a-f]{6}$/.test(carro2.out.identidade));
  t('livekit: o segredo nunca sai na resposta', ![carro, tv].some(r => JSON.stringify(r.out).includes(ENV.LIVEKIT_API_SECRET)));
  t('livekit: não passa pelo fam-racing (nenhuma chamada de fora)', chamouFora === 0, String(chamouFora));

  const semChave = await lk({ papel: 'livekit', quem: 'tv' }, { env: { LIVEKIT_URL: ENV.LIVEKIT_URL } });
  t('livekit: servidor sem a chave = 503 (sem acesso inventado)', semChave.code === 503 && !semChave.out.token, String(semChave.code));
  const dono = await lk({ papel: 'livekit', quem: 'dono' });
  t('livekit: quem inválido = 400', dono.code === 400 && !dono.out.token, String(dono.code));
  const semQuem = await lk({ papel: 'livekit' });
  t('controle: sem dizer quem = 400', semQuem.code === 400, String(semQuem.code));

  const doNotebook = await lk({ papel: 'livekit', quem: 'carro' }, { origin: 'http://localhost:8765' });
  t('livekit: notebook (localhost:8765) recebe a liberação de origem', doNotebook.h['Access-Control-Allow-Origin'] === 'http://localhost:8765');
  const deFora = await lk({ papel: 'livekit', quem: 'carro' }, { origin: 'https://site-qualquer.com' });
  t('controle: outro site NÃO recebe a liberação de origem', !('Access-Control-Allow-Origin' in deFora.h));
});

await secao('5) backend da sala (api/video/room.js) com a Daily falsa', async () => {
  process.env.DAILY_API_KEY = 'chave-falsa';
  const chamadas = [];
  globalThis.fetch = async (url, o) => {
    const body = o && o.body ? JSON.parse(o.body) : null; chamadas.push({ url, body });
    const j = url.endsWith('/rooms') ? { name: body.name, url: 'https://x.daily.co/' + body.name } : { token: body.properties.user_name === 'Box' ? 'TB' : 'TP' };
    return { ok: true, status: 200, json: async () => j, text: async () => JSON.stringify(j) };
  };
  const { default: room } = await import('../api/video/room.js');
  const rodar = async (body, ip) => {
    const res = { code: 0, out: null, h: {}, setHeader(k, v) { this.h[k] = v; }, status(c) { this.code = c; return this; }, json(x) { this.out = x; return this; }, end() {} };
    await room({ method: 'POST', headers: { 'x-forwarded-for': ip }, socket: { remoteAddress: ip }, body }, res);
    return res;
  };
  const r1 = await rodar({ eventId: 'p1-teste-aparelhos', dateISO: '2026-10-27', papel: 'tv' }, '10.0.0.1');
  const tokBox = chamadas.find(c => c.body && c.body.properties && c.body.properties.user_name === 'Box');
  t('backend: acesso do Box SEM dono', r1.code === 200 && tokBox && !tokBox.body.properties.is_owner, JSON.stringify(r1.out));
  t('backend: acesso do Box sem permissão de transmitir', tokBox && tokBox.body.properties.permissions && tokBox.body.properties.permissions.canSend === false);
  t('backend: papel tv → resposta sem tokenPiloto', r1.out && r1.out.tokenBox === 'TB' && !('tokenPiloto' in r1.out));
  const tokPil = chamadas.find(c => c.body && c.body.properties && c.body.properties.user_name === 'Piloto');
  t('controle: acesso do Piloto continua podendo transmitir', tokPil && !tokPil.body.properties.permissions);
  const r2 = await rodar({ eventId: 'p1-teste-aparelhos', dateISO: '2026-10-27' }, '10.0.0.2');
  t('controle: sem papel = os dois acessos (compat)', r2.out && r2.out.tokenPiloto === 'TP' && r2.out.tokenBox === 'TB');
  const r3 = await rodar({ eventId: 'p1-teste-aparelhos', dateISO: '2026-10-27', papel: 'dono' }, '10.0.0.3');
  t('controle: papel desconhecido é recusado (400)', r3.code === 400, String(r3.code));
  // gravação da transmissão na nuvem (decisão do Flávio 30/10/2026, painel p1fast-replay-video-onde-1802 = B)
  const criaSala = chamadas.find(c => /\/rooms$/.test(c.url) && c.body && c.body.name);
  t('gravação: sala nasce com gravação na nuvem ligada', criaSala && criaSala.body.properties.enable_recording === 'cloud', JSON.stringify(criaSala && criaSala.body.properties));
  t('gravação: acesso do Piloto liga a gravação ao entrar', tokPil && tokPil.body.properties.start_cloud_recording === true);
  t('controle: acesso do Box NÃO liga gravação', tokBox && !tokBox.body.properties.start_cloud_recording);
});

await secao('5b) gravações da nuvem (api/video/gravacoes.js) com a Daily falsa', async () => {
  process.env.DAILY_API_KEY = 'chave-falsa';
  const chamadas = [];
  let semGravacaoEmCurso = false;
  globalThis.fetch = async (url, o) => {
    chamadas.push({ url, metodo: (o && o.method) || 'GET' });
    let j = { status: 'sent' }, ok = true;
    if (/\/recordings\?room_name=/.test(url)) j = { total_count: 4, data: [
      { id: 'g2', start_ts: 1782053700, status: 'finished', duration: 300 },
      { id: 'g1', start_ts: 1782053400, status: 'finished', duration: 277 },
      { id: 'g3', start_ts: 1782054100, status: 'in-progress' },
      { id: 'g0', start_ts: 0, status: 'finished', duration: 9 } ] };
    else if (/\/access-link/.test(url)) { const id = url.split('/recordings/')[1].split('/')[0]; j = { download_link: 'https://s3.falso/' + id + '.mp4', expires: 1782100000 }; }
    else if (/recordings\/stop$/.test(url) && semGravacaoEmCurso) ok = false;
    return { ok, status: ok ? 200 : 400, json: async () => j, text: async () => JSON.stringify(j) };
  };
  const { default: grav } = await import('../api/video/gravacoes.js');
  const rodar = async (req) => {
    const res = { code: 0, out: null, h: {}, setHeader(k, v) { this.h[k] = v; }, status(c) { this.code = c; return this; }, json(x) { this.out = x; return this; }, end() {} };
    await grav({ headers: { 'x-forwarded-for': req.ip }, socket: { remoteAddress: req.ip }, ...req }, res);
    return res;
  };
  const g = await rodar({ method: 'POST', ip: '10.0.1.1', body: { eventId: 'p1-teste-aparelhos', dateISO: '2026-10-27', acao: 'listar' } });
  const ids = g.out && g.out.gravacoes ? g.out.gravacoes.map(x => x.id).join(',') : '';
  t('lista: só as prontas, em ordem de início', g.code === 200 && ids === 'g1,g2', ids + ' ' + JSON.stringify(g.out));
  t('lista: início em ms + duração + endereço do arquivo', g.out && g.out.gravacoes[0].inicioMs === 1782053400000 && g.out.gravacoes[0].duracaoS === 277 && g.out.gravacoes[0].url === 'https://s3.falso/g1.mp4');
  t('lista: avisa que há gravação em curso', g.out && g.out.emCurso === true);
  t('lista: pergunta à Daily pela sala do evento+dia', chamadas.some(c => c.url.includes('room_name=evento-p1-teste-aparelhos-20261027')));
  chamadas.length = 0;
  const f = await rodar({ method: 'POST', ip: '10.0.1.2', body: { eventId: 'p1-teste-aparelhos', dateISO: '2026-10-27', acao: 'fechar' } });
  const ordem = chamadas.map(c => c.metodo + ' ' + c.url.replace(/^.*\/rooms\//, '')).join(' | ');
  t('fechar: para a gravação em curso e liga outra (nessa ordem)', f.code === 200 && f.out.parou && f.out.religou && /recordings\/stop.*recordings\/start/.test(ordem), ordem);
  semGravacaoEmCurso = true;
  const f2 = await rodar({ method: 'POST', ip: '10.0.1.3', body: { eventId: 'p1-teste-aparelhos', dateISO: '2026-10-27', acao: 'fechar' } });
  t('fechar sem nada gravando: não quebra, só liga outra', f2.code === 200 && !f2.out.parou && f2.out.religou);
  const e1 = await rodar({ method: 'POST', ip: '10.0.1.4', body: { eventId: 'p1-teste-aparelhos', acao: 'listar' } });
  t('controle: sem dia = recusado (400)', e1.code === 400, String(e1.code));
  const e2 = await rodar({ method: 'POST', ip: '10.0.1.5', body: { eventId: 'p1-teste-aparelhos', dateISO: '2026-10-27', acao: 'apagar' } });
  t('controle: ação desconhecida = recusada (400)', e2.code === 400, String(e2.code));
});

await secao('6) peças conferidas pelo texto (notebook, roteiro do Windows, TV)', () => {
const idx = ler('web/teste-aparelhos/index.html');
const pai = ler('web/teste-aparelhos/painel.html');
const tag = (h) => (h.match(/<script[^>]*daily-js[^>]*>/) || [''])[0];
for (const [nome, h] of [['notebook (index.html)', idx], ['assistidor p1tv (painel.html)', pai]]) {
  const s = tag(h);
  t(`biblioteca de vídeo: ${nome} usa a MESMA versão e selo da TV`, s.includes(DAILY_JS.src) && s.includes(`integrity="${DAILY_JS.integrity}"`), s);
}
t('controle: nenhuma página com a biblioteca SEM versão', !/daily-js"/.test(idx + pai));
const internaM = idx.match(/const CAM_INTERNA = \/(.+)\/i;/);
const CAM_INTERNA = internaM ? new RegExp(internaM[1], 'i') : null;
t('câmera: "HD Webcam C270" (USB) NÃO é tratada como interna', CAM_INTERNA && !CAM_INTERNA.test('HD Webcam C270 (046d:0825)'));
t('controle: "Integrated Camera" continua interna', CAM_INTERNA && CAM_INTERNA.test('Integrated Camera (0bda:5634)'));
t('câmera: escolha do seletor fica guardada e vale primeiro', /guardarCam\(d\)/.test(idx) && /const g = camGuardada\(\);\s*return \(g &&/.test(idx));
t('câmera: chamada nova zera a marca e fixa a escolhida de novo', /createCallObject\(\);[\s\S]{0,300}camAtualId = null;/.test(idx));
t('qualidade: teto 720p, 24 quadros, 1 Mbps numa camada', /width: \{ ideal: 1280, max: 1280 \}/.test(idx) && /maxBitrate: 1000000/.test(idx) && /await aplicarQualidade\(\);/.test(idx));
t('sala: notebook renova a cada 30 min', /RENOVAR_SALA_MS = 30 \* 60 \* 1000/.test(idx));
t('energia: página pede a tela acesa (Wake Lock)', /navigator\.wakeLock\.request\('screen'\)/.test(idx));
const ps1 = ler('windows/cockpit/servidor-video-local.ps1');
t('notebook: data da sala em Brasília (UTC-3)', /\[DateTime\]::UtcNow\.AddHours\(-3\)\.ToString\('yyyy-MM-dd'\)/.test(ps1));
t('controle: nada de relógio local na data da sala', !/\(Get-Date\)\.ToString\('yyyy-MM-dd'\)/.test(ps1));
t('notebook: servidor segura o Windows acordado', /SetThreadExecutionState\(\[uint32\]2147483651\)/.test(ps1));
// ≥ 4 (não «= 4»): o número sobe a cada versão (v5 reabre a página, v6 canal por parâmetro, 08/11) — régua fixa reprovava o v5
t('notebook: versão do servidor ≥ 4 (troca o antigo sozinho; 4 = grava no disco, 28/10)', Number((ps1.match(/^\$VERSAO = (\d+)/m) || [])[1]) >= 4);
const tv = ler('_design-reference/mockup-command-box-vista-piloto.html');
t('TV: liga o vídeo pela casa única, só no modo TV', /if \(window\.__modoTv && !window\.__modoReplayTv\) \{[^\n]*\n\s*import\('\/web\/command-box\/video-tv\.js'\)/.test(tv));
t('TV: replay (?replay-tv=) não liga o vídeo ao vivo nem a posição ao vivo', /window\.__modoReplayTv = q\.has\('replay-tv'\)/.test(tv) && /if\(window\.__modoReplayTv\) return;[^\n]*\n\s*import\('\/web\/cockpit\/cloud-bridge\.js'\)/.test(tv));
t('TV: bloco com fonte própria (.tvv) não é coberto', /!el\.querySelector\(':scope > \.tvv'\)/.test(tv));
// replay (obra 30/10): com o vídeo PARADO a tela aceitava 60 ms de folga e o quadro ficava 1–3 quadros à frente do dado
// (prova de tela provar-replay.mjs: 69 e 119 ms; com a busca exata 6 e −20 ms, meta 1 quadro = 42 ms).
const rt = ler('web/command-box/replay-tv.js');
t('replay: vídeo parado busca o segundo EXATO do dado', /tol = !e\.tocando \? 0\.001 : !e\.reconstruindo \? 0\.35 : 0\.06;/.test(rt));
t('controle: a folga de 60 ms do vídeo parado não voltou', !/tol = e\.tocando && !e\.reconstruindo \? 0\.35 : 0\.06/.test(rt));
const vt = ler('web/command-box/video-tv.js');
t('TV: entra sem câmera e sem microfone', /videoSource: false, audioSource: false/.test(vt));
t('TV: pede a sala como espectador', /JSON\.stringify\(\{ papel: 'tv' \}\)/.test(vt));
t('controle: a TV não usa o acesso do piloto', !/tokenPiloto/.test(vt));
t('TV: "ao vivo" pelo quadro NOVO pintado (requestVideoFrameCallback), com a contagem de quadros de reserva', /video\.requestVideoFrameCallback\(aCada\)/.test(vt) && /totalVideoFrames/.test(vt));
t('controle: o relógio do vídeo (currentTime) não é régua de "ao vivo" — anda com a câmera travada', !/video\.currentTime/.test(vt));
});

console.log(`\ntv-video: ${ok} ok / ${fail} fail`);
process.exit(fail ? 1 : 0);
