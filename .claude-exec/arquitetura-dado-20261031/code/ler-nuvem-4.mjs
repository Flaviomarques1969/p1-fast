// Só leitura (GET anon): o que é a telemetry_samples (3,5 GB) e a t4000_live_events — última linha e colunas.
import fs from 'node:fs';
const URL = 'https://fvhwltzhytpnhlqbttmd.supabase.co';
const ANON = fs.readFileSync('/Users/imac/Projetos/P1 Fast/tools/auditor-sessao-dumps.mjs', 'utf8').match(/const ANON = '([^']+)'/)[1];
const H = { apikey: ANON, Authorization: `Bearer ${ANON}` };
async function get(p) { const r = await fetch(`${URL}/rest/v1/${p}`, { headers: H }); return { status: r.status, body: (await r.text()).slice(0, 900) }; }
const out = {};
for (const [t, ord] of [['telemetry_samples', 'id'], ['t4000_live_events', 'id']]) {
  out[t + '_1'] = await get(`${t}?select=*&limit=1`);
  for (const c of ['created_at', 'recorded_at', 'captured_at', 'ts']) { const g = await get(`${t}?select=${c}&order=${c}.desc&limit=1`); if (g.status === 200) { out[t + '_ultimo_' + c] = g.body; break; } }
}
fs.writeFileSync(process.argv[2], JSON.stringify(out, null, 1)); console.log(JSON.stringify(out, null, 1));
