// Só leitura (GET anon): duplicatas (sessao_id,parte) na tabela inteira; track/carro por sessão;
// e se as tabelas de resultado (sessoes, voltas, segment_executions, melhores_passagens_trecho) têm algo de 31/10.
import fs from 'node:fs';
const URL = 'https://fvhwltzhytpnhlqbttmd.supabase.co';
const ANON = fs.readFileSync('/Users/imac/Projetos/P1 Fast/tools/auditor-sessao-dumps.mjs', 'utf8').match(/const ANON = '([^']+)'/)[1];
const H = { apikey: ANON, Authorization: `Bearer ${ANON}`, Prefer: 'count=exact' };
async function get(p) { const r = await fetch(`${URL}/rest/v1/${p}`, { headers: H }); const t = await r.text(); return { status: r.status, range: r.headers.get('content-range'), body: t.length < 4000 ? t : t.slice(0, 4000) + '…', json: (() => { try { return JSON.parse(t); } catch { return null; } })() }; }
const out = {};
let todas = [];
for (let off = 0; ; off += 1000) { const g = await get(`sessao_dumps?select=sessao_id,parte,envio&order=sessao_id,parte&offset=${off}&limit=1000`); todas = todas.concat(g.json); if (g.json.length < 1000) break; }
const cont = {}; for (const r of todas) { const k = r.sessao_id + '|' + r.parte; cont[k] = (cont[k] || 0) + 1; }
out.linhas = todas.length; out.pares_duplicados = Object.entries(cont).filter(([, n]) => n > 1).length;
out.envios_por_sessao_mais_de_1 = Object.entries(todas.reduce((a, r) => { (a[r.sessao_id] ||= new Set()).add(r.envio); return a; }, {})).filter(([, s]) => s.size > 1).map(([k, s]) => [k, s.size]);
const h = await get(`sessao_dumps?select=sessao_id,track:sessao_meta->>track_id,carro:sessao_meta->>carro_id&parte=eq.0`);
out.track_carro = h.json.reduce((a, r) => { const k = (r.track || '-') + ' | ' + (r.carro || '-'); a[k] = (a[k] || 0) + 1; return a; }, {});
for (const t of ['sessoes', 'voltas', 'segment_executions', 'melhores_passagens_trecho', 'envelopes_seguranca_stint']) {
  const g = await get(`${t}?select=*&order=created_at.desc&limit=2`);
  out[t] = { status: g.status, range: g.range, amostra: g.body.slice(0, 700) };
}
fs.writeFileSync(process.argv[2], JSON.stringify(out, null, 1));
console.log(JSON.stringify(out, null, 1).slice(0, 6000));
