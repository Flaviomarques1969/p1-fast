// /api/video/gravacoes — gravações da transmissão ao vivo guardadas na nuvem pela Daily.
// 30/10/2026, decisão do Flávio no painel p1fast-replay-video-onde-1802 = B: "gravar na nuvem a própria
// transmissão ao vivo (o vídeo que já vai para a nuvem durante o stint)".
//
// A sala grava sozinha quando o acesso do Piloto entra (room.js: enable_recording + start_cloud_recording).
// A Daily só entrega o arquivo DEPOIS que a gravação para — com o notebook ainda transmitindo no box ela não
// para sozinha. Por isso o POST "fechar" para a gravação em curso e liga uma nova: o trecho até ali vira
// arquivo e o replay do stint abre minutos depois, sem tirar o notebook da sala.
//
//   GET  ?eventId=&dateISO=                    → { ok, roomName, emCurso, gravacoes:[{ id, inicioMs, duracaoS, url, expira }] }
//   POST { eventId, dateISO, acao: 'fechar' }  → { ok, roomName, parou, religou }
//
// inicioMs = start_ts da Daily × 1000 (relógio da Daily, em segundos). O GPS usa o relógio do notebook (tWall):
// a diferença entre os dois se acerta no replay pelo ajuste de sincronia (&ajuste=ms).

import { guardRequest } from '../_lib/security.js';
import { dailyFetch, deterministicRoomName } from './room.js';

const LINK_VALIDO_S = 12 * 60 * 60;   // máximo da Daily (43200 s): a TV toca o stint sem pedir link de novo

function parametros(req) {
  if (req.method === 'POST') {
    try { return typeof req.body === 'string' ? JSON.parse(req.body) : (req.body || {}); } catch { return null; }
  }
  if (req.query) return req.query;
  try { return Object.fromEntries(new URL(req.url || '', 'http://x').searchParams); } catch { return {}; }
}

/** Lista crua da Daily → gravações prontas (finished), em ordem de início; e se há uma em curso. */
export function gravacoesProntas(lista) {
  const itens = (lista && Array.isArray(lista.data)) ? lista.data : [];
  const prontas = itens
    .filter(g => g && g.status === 'finished' && g.id && Number.isFinite(+g.start_ts) && +g.start_ts > 0)
    .map(g => ({ id: String(g.id), inicioMs: +g.start_ts * 1000, duracaoS: Number.isFinite(+g.duration) ? +g.duration : null }))
    .sort((a, b) => a.inicioMs - b.inicioMs);
  return { prontas, emCurso: itens.some(g => g && g.status === 'in-progress') };
}

export default async function handler(req, res) {
  if (!guardRequest(req, res, { endpoint: 'video-gravacoes' })) return;
  if (req.method !== 'GET' && req.method !== 'POST') return res.status(405).json({ error: 'use GET ou POST' });
  if (!process.env.DAILY_API_KEY) return res.status(500).json({ error: 'DAILY_API_KEY não configurada' });

  const p = parametros(req);
  if (!p) return res.status(400).json({ error: 'body JSON inválido' });
  const roomName = deterministicRoomName({ eventId: p.eventId, dateISO: p.dateISO });
  if (!roomName) return res.status(400).json({ error: 'eventId e dateISO (AAAA-MM-DD) são obrigatórios' });

  try {
    if (req.method === 'POST') {
      if (p.acao !== 'fechar') return res.status(400).json({ error: "acao desconhecida (só 'fechar')" });
      let parou = false, religou = false;
      try { await dailyFetch(`/rooms/${roomName}/recordings/stop`, { method: 'POST', body: {} }); parou = true; }
      catch (e) { /* nada gravando agora: segue e liga uma nova */ }
      try { await dailyFetch(`/rooms/${roomName}/recordings/start`, { method: 'POST', body: { type: 'cloud' } }); religou = true; }
      catch (e) { /* sala vazia (notebook fora): a próxima entrada do Piloto liga sozinha */ }
      return res.status(200).json({ ok: true, roomName, parou, religou });
    }

    const lista = await dailyFetch(`/recordings?room_name=${encodeURIComponent(roomName)}&limit=100`);
    const { prontas, emCurso } = gravacoesProntas(lista);
    const gravacoes = await Promise.all(prontas.map(async g => {
      const l = await dailyFetch(`/recordings/${encodeURIComponent(g.id)}/access-link?valid_for_secs=${LINK_VALIDO_S}`);
      return { ...g, url: l.download_link, expira: l.expires };
    }));
    return res.status(200).json({ ok: true, roomName, emCurso, gravacoes });
  } catch (err) {
    return res.status(502).json({ error: 'Daily upstream', detail: String(err.message || err).slice(0, 300) });
  }
}
