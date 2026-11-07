// Só leitura (GET anon): nomes do motor na tabela sessao_dumps — resgate de 21/06 × replay BRASILIA (controle +/−).
import fs from 'node:fs';
const URL = 'https://fvhwltzhytpnhlqbttmd.supabase.co';
const ANON = fs.readFileSync('/Users/imac/Projetos/P1 Fast/tools/auditor-sessao-dumps.mjs', 'utf8').match(/const ANON = '([^']+)'/)[1];
const H = { apikey: ANON, Authorization: `Bearer ${ANON}`, Prefer: 'count=exact' };
const cs = (o) => 'amostras=cs.' + encodeURIComponent(JSON.stringify([o]));
async function n(f) { const r = await fetch(`${URL}/rest/v1/sessao_dumps?select=parte&${f}&limit=1`, { headers: H }); return { status: r.status, range: r.headers.get('content-range') }; }
const R = 'envio=eq.r1782068155784-433089', B = 'sessao_id=eq.BRASILIA-2026-06-21-REAL';
const out = {
  resgate_partes: await n(`${R}&parte=gt.0`),
  resgate_tipo_t4000_minusculo: await n(`${R}&${cs({ tipo: 't4000' })}`),
  resgate_Tipo_motor: await n(`${R}&${cs({ Tipo: 'motor' })}`),
  brasilia_Tipo_motor: await n(`${B}&${cs({ Tipo: 'motor' })}`),
  brasilia_Tipo_t4000: await n(`${B}&${cs({ Tipo: 't4000' })}`),
};
const a = await (await fetch(`${URL}/rest/v1/sessao_dumps?select=sessao_id,a0:amostras->0&${R}&parte=gt.0&limit=1`, { headers: H })).json();
out.resgate_chaves_1o_ponto = a.map(x => ({ sessao_id: x.sessao_id, chaves: x.a0 && Object.keys(x.a0) }));
fs.writeFileSync(process.argv[2], JSON.stringify(out, null, 1));
console.log(JSON.stringify(out, null, 1));
