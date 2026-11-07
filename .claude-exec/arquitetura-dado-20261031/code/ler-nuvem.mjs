// Lê da nuvem P1 Fast (sessao_dumps) SÓ METADADOS — GET anon, nenhuma escrita.
// Saída: medicoes/nuvem-partes-31-10.json (criado_em/envio/origem por parte das 3 sessões)
//        medicoes/nuvem-historico.json (todas as linhas parte=0: sessões já enviadas)
//        medicoes/nuvem-tipo-amostras.json (amostras guardada como texto ou como objeto, por parte)
import fs from 'node:fs';
const URL = 'https://fvhwltzhytpnhlqbttmd.supabase.co';
const src = fs.readFileSync('/Users/imac/Projetos/P1 Fast/tools/auditor-sessao-dumps.mjs', 'utf8');
const ANON = src.match(/const ANON = '([^']+)'/)[1];
const H = { apikey: ANON, Authorization: `Bearer ${ANON}`, Prefer: 'count=exact' };
const out = process.argv[2];
async function get(p) { const r = await fetch(`${URL}/rest/v1/${p}`, { headers: H }); if (!r.ok) throw new Error(r.status + ' ' + await r.text()); return { rows: await r.json(), range: r.headers.get('content-range') }; }
const ids = ['sessao-2026-10-31T14-11-22-032', 'sessao-2026-10-31T14-19-34-408', 'sessao-2026-10-31T16-35-20-358'];
const partes = await get(`sessao_dumps?select=id,sessao_id,parte,total,criado_em,envio,origem&sessao_id=in.(${ids.join(',')})&order=sessao_id,parte,criado_em`);
fs.writeFileSync(out + '/nuvem-partes-31-10.json', JSON.stringify(partes, null, 1));
const hist = await get(`sessao_dumps?select=sessao_id,parte,total,criado_em,envio,origem,sessao_meta&parte=eq.0&order=criado_em`);
fs.writeFileSync(out + '/nuvem-historico.json', JSON.stringify(hist, null, 1));
// tipo do campo amostras: jsonb_typeof não está disponível no REST; pede o 1º elemento (amostras->0) — texto JSON devolve null
const tipo = await get(`sessao_dumps?select=sessao_id,parte,primeiro:amostras->0->>Seq,txt:amostras->>0&sessao_id=in.(${ids.join(',')})&parte=gt.0&order=sessao_id,parte`);
fs.writeFileSync(out + '/nuvem-tipo-amostras.json', JSON.stringify(tipo, null, 1));
const total = await get(`sessao_dumps?select=id&limit=1`);
console.log('partes 31/10:', partes.rows.length, partes.range, '| sessões (parte 0) na tabela:', hist.rows.length, '| linhas na tabela:', total.range);
