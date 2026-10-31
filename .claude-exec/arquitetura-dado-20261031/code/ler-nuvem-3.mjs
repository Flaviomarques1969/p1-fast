// Só leitura (GET anon): o que o app (celular) gravou em 31/10 e se há volta de outubro na nuvem.
import fs from 'node:fs';
const URL = 'https://fvhwltzhytpnhlqbttmd.supabase.co';
const ANON = fs.readFileSync('/Users/imac/Projetos/P1 Fast/tools/auditor-sessao-dumps.mjs', 'utf8').match(/const ANON = '([^']+)'/)[1];
const H = { apikey: ANON, Authorization: `Bearer ${ANON}`, Prefer: 'count=exact' };
async function get(p) { const r = await fetch(`${URL}/rest/v1/${p}`, { headers: H }); return { status: r.status, range: r.headers.get('content-range'), json: await r.json() }; }
const out = {};
out.sessoes_31 = await get(`sessoes?select=id,time_id,carro_id,status,data_inicio,data_fim,voltas_planejadas,objetivo,created_at,updated_at&created_at=gte.2026-10-30T00:00:00Z&order=created_at`);
out.voltas_out = await get(`voltas?select=id,sessao_id,numero,tempo_ms,origem,created_at&created_at=gte.2026-10-01T00:00:00Z`);
out.voltas_ult = await get(`voltas?select=created_at,origem,sessao_id&order=created_at.desc&limit=1`);
out.voltas_por_time = (await get(`voltas?select=time_id`)).json.reduce((a, r) => (a[r.time_id] = (a[r.time_id] || 0) + 1, a), {});
out.env_31 = await get(`envelopes_seguranca_stint?select=id,sessao_id,carro_id,created_at&created_at=gte.2026-10-31T00:00:00Z`);
fs.writeFileSync(process.argv[2], JSON.stringify(out, null, 1));
console.log(JSON.stringify(out, null, 1).slice(0, 5000));
