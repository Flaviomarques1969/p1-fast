// carregar-prova-local-volta-sozinha.mjs — SQL de carga do banco LOCAL da prova (nunca o ar). Chamado por
// tools/prova-local-volta-sozinha.sh. Time/carro/sessão do app = cópia por LEITURA do ar (31/10/2026 ~19h4x, MCP)
// + as 3 gravações da cópia compacta do git, com criado_em = now().
import fs from 'node:fs'; import zlib from 'node:zlib'; import path from 'node:path';
const F = process.argv[2];
const q = s => (s == null ? 'null' : `'${String(s).replace(/'/g, "''")}'`);
const out = [];
out.push('begin;');
out.push(`insert into public.times (id,nome,criado_por,created_at,updated_at) values
 ('c027a716-dc05-4d3c-9b8f-59f288d5e12c','Flavio P1 Fast',null,'2026-05-03T18:00:17.899334+00:00','2026-05-03T18:00:17.899334+00:00'),
 ('00000000-0000-4000-9000-000000000001','P1 Fast — Padrão',null,'2026-05-28T23:17:51.928399+00:00','2026-05-28T23:17:51.928399+00:00')
 on conflict (id) do nothing;`);
out.push(`insert into public.carros (id,time_id,apelido,modelo,categoria,cor,fonte_temperatura,created_at,updated_at) values
 ('641a81e7-3192-4e68-8183-b8401f105574','c027a716-dc05-4d3c-9b8f-59f288d5e12c','Bolinha','Celta 1.4 Chevrolet','Turismo','#f5c400','motor','2026-05-09T12:50:20.249+00:00','2026-06-19T15:37:41.768+00:00')
 on conflict (id) do nothing;`);
// evento/piloto/pneu/combustível ficam nulos aqui (tabelas não copiadas; a conta não lê esses campos)
out.push(`insert into public.sessoes (id,time_id,carro_id,status,data_inicio,data_fim,voltas_planejadas,objetivo,created_at,updated_at,cancelado_em) values
 ('462866a8-d6c3-47b5-982d-dc6212fc9908','c027a716-dc05-4d3c-9b8f-59f288d5e12c',null,'ativa','2026-10-31T13:56:29.986+00:00',null,5,'Rodar livre','2026-10-31T13:56:29.986+00:00','2026-10-31T13:56:48.335473+00:00',null)
 on conflict (id) do nothing;`);
for (const f of fs.readdirSync(F).filter(n => n.endsWith('.json.gz')).sort()) {
  const g = f.replace(/\.json\.gz$/, '');
  // Item 3 (06/11): a régua da prova (numeros.json, análise de 31/10) foi medida no relógio do NOTEBOOK. As 3 gravações
  // entram SEM o quadro bruto (RawHex) — a conta cai no TWall, como em 31/10 (o mesmo que tests/node-smoke-volta-sozinha.mjs
  // faz). O caminho COM o quadro (hora do GPS, notebook 5 d atrás) é a etapa 6 de tests/e2e-local-volta-sozinha.mjs.
  const partes = JSON.parse(zlib.gunzipSync(fs.readFileSync(path.join(F, f))).toString('utf8')).map(p => (Array.isArray(p.amostras)
    ? { ...p, amostras: p.amostras.map(a => { if (!a || !('RawHex' in a)) return a; const { RawHex, ...b } = a; return b; }) } : p));
  for (const p of partes) {
    out.push(`insert into public.sessao_dumps (sessao_id,parte,total,origem,envio,sessao_meta,amostras) values (${q(g)},${p.parte},${p.total},'prova-local','prova-local',${p.sessao_meta == null ? 'null' : q(JSON.stringify(p.sessao_meta)) + '::jsonb'},${p.amostras == null ? 'null' : q(JSON.stringify(p.amostras)) + '::jsonb'}) on conflict (sessao_id,parte) do nothing;`);
  }
}
out.push('commit;');
process.stdout.write(out.join('\n') + '\n');
