// historico-velocidades.js — porta de LEITURA (só GET, chave pública) das voltas gravadas do carro na regulagem atual.
//
// Para a TV do box (Flávio 07/11/2026: maior/menor velocidade "de todos os tempos naquela configuração de carro").
// A conta (máx/mín) mora em web/command-box/cerebro/velocidades-extremas.js; aqui só se lê, no molde de
// lerUltimoPlanoStint (web/cockpit/treino-stint.js): fetchFn injetável (o app da Apple TV pede o GET ao Swift).
//
//   1. regulagem vigente do carro: GET /rest/v1/rpc/regulagem_vigente?p_carro=<id> (migration 0059). Função ausente
//      (404) = segue sem regulagem: todas as gravações do carro, e o rótulo da tela diz isso.
//   2. voltas gravadas: volta_sozinha do carro (leitura aberta) desde que a regulagem começou a valer; de cada volta só
//      n, tempoS, kmhMax, kmhMin e descarte (pacote->voltas, a conta da nuvem).
//
// Devolve null se não deu para ler (sem rede, erro HTTP), ou { regulagem: { id, nome, desde } | null, voltas, gravacoes }.

import { SUPABASE_URL, SUPABASE_ANON_KEY } from './supabase-config.js';

export async function lerHistoricoVelocidades({ carroId, fetchFn, url, anonKey } = {}) {
  if (!carroId) return null;
  const f = fetchFn ?? (typeof fetch !== 'undefined' ? fetch : null);
  if (!f) return null;
  try {
    const base = url ?? SUPABASE_URL;
    const key = anonKey ?? SUPABASE_ANON_KEY;
    const headers = { 'apikey': key, 'Authorization': `Bearer ${key}` };
    const id = encodeURIComponent(carroId);
    let regulagem = null;
    const rr = await f(`${base}/rest/v1/rpc/regulagem_vigente?p_carro=${id}`, { headers });
    if (rr.ok) {
      const linhas = await rr.json();
      const l = Array.isArray(linhas) ? linhas[0] : null;
      if (l && l.desde) regulagem = { id: l.configuracao_id || null, nome: l.nome || null, desde: l.desde };
    } else if (rr.status !== 404) {
      return null;
    }
    const desde = regulagem ? `&inicio_at=gte.${encodeURIComponent(regulagem.desde)}` : '';
    const rv = await f(`${base}/rest/v1/volta_sozinha?carro_id=eq.${id}${desde}` +
      '&select=gravacao,inicio_at,voltas:pacote->voltas&order=inicio_at.desc', { headers });
    if (!rv.ok) return null;
    const gravs = await rv.json();
    if (!Array.isArray(gravs)) return null;
    const voltas = [];
    for (const g of gravs) {
      for (const v of (Array.isArray(g.voltas) ? g.voltas : [])) {
        voltas.push({ gravacao: g.gravacao, n: v.n ?? null, tempoS: v.tempoS ?? null,
          kmhMax: v.kmhMax ?? null, kmhMin: v.kmhMin ?? null, descarte: v.descarte || null });
      }
    }
    return { regulagem, voltas, gravacoes: gravs.length };
  } catch {
    return null;
  }
}

export default { lerHistoricoVelocidades };
