// Ponte interna do teste de aparelhos.
// O navegador (notebook e celular) chama ESTE endereço (mesmo site, sem trava).
// Aqui dentro, no servidor, a gente chama o backend de vídeo do fam-racing
// (que bloqueia chamada de outro site, mas libera chamada de servidor pra servidor).
// Retorna a mesma sala + acessos pros dois lados (transmite / assiste).
//
// E3 da TV do box ao vivo (27/10/2026): esta MESMA ponte vai no pacote do p1box (a TV chama
// /api/room do próprio site — a TV não pode chamar o fam-racing direto, a trava de origem barra).
//  • data da sala em BRASÍLIA (antes UTC: das 21h às 24h o notebook caía na sala de "amanhã" e a
//    TV/celular na de "hoje" — salas diferentes, vídeo preto). O notebook manda a mesma data.
//  • { papel: 'tv' } no corpo → só o acesso de espectador volta (a TV nunca leva o tokenPiloto),
//    mesmo com o backend antigo no ar.

const ROOM_BACKEND = 'https://fam-racing.vercel.app/api/video/room';

// ── VÍDEO NA APPLE TV pela LiveKit (08/11/2026, painel p1fast-video-appletv-2025 = B) ──────────
// A Daily não tem kit para Apple TV. O notebook passa a mandar a MESMA câmera também para a LiveKit
// (segundo envio, a Daily fica intocada) e o app da Apple TV assiste de lá.
//  • { papel: 'livekit', quem: 'carro' } → acesso que TRANSMITE (o notebook); só câmera, sem dados.
//  • { papel: 'livekit', quem: 'tv' }    → acesso que só ASSISTE (Apple TV): canPublish=false.
// Sala do dia em Brasília (a mesma conta da Daily). Não chama o fam-racing (a Daily não entra).
// A chave mora no Vercel: LIVEKIT_URL (wss://…), LIVEKIT_API_KEY, LIVEKIT_API_SECRET. Sem ela → 503.
// Exposição igual à da Daily de hoje: quem chama sem papel recebe o tokenPiloto. Identidade do carro
// leva sufixo aleatório para um 2º pedido não derrubar o carro (mesma identidade = LiveKit expulsa o 1º).
// O notebook chama daqui de http://localhost:8765 com corpo text/plain (pedido simples, sem preflight).
import { createHmac, randomBytes } from 'node:crypto';

export const LIVEKIT_TTL_S = 6 * 3600;
export const LIVEKIT_ORIGENS = ['http://localhost:8765', 'http://127.0.0.1:8765'];

export function salaLiveKit(dateISO) {
  return `p1-tvbox-${String(dateISO).replace(/-/g, '')}`;
}

const b64url = (buf) => Buffer.from(buf).toString('base64').replace(/=+$/, '').replace(/\+/g, '-').replace(/\//g, '_');

// JWT HS256 no formato da LiveKit (iss = chave, sub = identidade, video = permissões da sala).
export function tokenLiveKit({ apiKey, apiSecret, sala, identidade, transmite, agoraS }) {
  const cab = { alg: 'HS256', typ: 'JWT' };
  const corpo = {
    iss: apiKey, sub: identidade, name: identidade, nbf: agoraS - 10, exp: agoraS + LIVEKIT_TTL_S,
    video: { room: sala, roomJoin: true, canSubscribe: !transmite, canPublish: !!transmite, canPublishData: false,
      ...(transmite ? { canPublishSources: ['camera'] } : {}) },
  };
  const base = `${b64url(JSON.stringify(cab))}.${b64url(JSON.stringify(corpo))}`;
  return `${base}.${b64url(createHmac('sha256', apiSecret).update(base).digest())}`;
}

function corpoDoPedido(req) {
  let b = req && req.body;
  if (typeof b === 'string') { try { b = JSON.parse(b); } catch { b = null; } }
  return b && typeof b === 'object' ? b : {};
}

function respostaLiveKit(req, res, { env = process.env, agoraMs } = {}) {
  const origem = req.headers && req.headers.origin;
  if (origem && LIVEKIT_ORIGENS.includes(origem)) { res.setHeader('Access-Control-Allow-Origin', origem); res.setHeader('Vary', 'Origin'); }
  const quem = corpoDoPedido(req).quem;
  if (quem !== 'carro' && quem !== 'tv') return res.status(400).json({ ok: false, error: "quem: 'carro' ou 'tv'" });
  const { LIVEKIT_URL: url, LIVEKIT_API_KEY: apiKey, LIVEKIT_API_SECRET: apiSecret } = env;
  if (!url || !apiKey || !apiSecret) return res.status(503).json({ ok: false, error: 'LiveKit não configurada no servidor' });
  const ms = agoraMs ?? Date.now();
  const sala = salaLiveKit(dataSalaBrasilia(ms));
  const identidade = quem === 'carro' ? `carro-${randomBytes(3).toString('hex')}` : `tv-${randomBytes(3).toString('hex')}`;
  const token = tokenLiveKit({ apiKey, apiSecret, sala, identidade, transmite: quem === 'carro', agoraS: Math.floor(ms / 1000) });
  res.setHeader('Content-Type', 'application/json');
  return res.status(200).json({ ok: true, url, sala, identidade, token, exp: Math.floor(ms / 1000) + LIVEKIT_TTL_S });
}
const EVENT_ID = 'p1-teste-aparelhos';

// Brasília = UTC−3 o ano todo (sem horário de verão desde 2019).
export function dataSalaBrasilia(agoraMs = Date.now()) {
  return new Date(agoraMs - 3 * 3600 * 1000).toISOString().slice(0, 10);
}

function papelDoPedido(req) {
  let b = req && req.body;
  if (typeof b === 'string') { try { b = JSON.parse(b); } catch { b = null; } }
  const p = b && typeof b === 'object' ? b.papel : null;
  return p === 'tv' || p === 'box' ? 'tv' : null;
}

export default async function handler(req, res, { fetchFn = fetch, agoraMs, env } = {}) {
  try {
    if (corpoDoPedido(req).papel === 'livekit') return respostaLiveKit(req, res, { env, agoraMs });
    const papel = papelDoPedido(req);
    // sala determinística por evento+dia: notebook, TV e celular caem na MESMA sala.
    const dateISO = dataSalaBrasilia(agoraMs);
    const r = await fetchFn(ROOM_BACKEND, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(papel ? { eventId: EVENT_ID, dateISO, papel } : { eventId: EVENT_ID, dateISO }),
    });
    let text = await r.text();
    if (papel && r.ok) {
      const j = JSON.parse(text);
      delete j.tokenPiloto;
      text = JSON.stringify(j);
    }
    res.setHeader('Content-Type', 'application/json');
    res.status(r.status).send(text);
  } catch (e) {
    res.status(502).json({ ok: false, error: String(e && e.message || e) });
  }
}
