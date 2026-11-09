import { readFileSync } from 'node:fs';
import { indexarSessao, criarReplay } from '../web/command-box/cerebro/cerebro-replay.js';
import { criarCerebroGpsTv } from '../web/command-box/cerebro/cerebro-gps-tv.js';
import { carregarSessaoReplay } from '../web/command-box/replay-tv.js';
import { baixarSessao } from '../web/cockpit/arquivo-sessoes.js';
const j = JSON.parse(readFileSync(new URL('../.claude-exec/voltas-bubi-20261031/fonte/sessao-2026-10-31T14-19-34-408.json', import.meta.url), 'utf8'));
const servir = url => { const q = new URL(url).searchParams, partes = q.getAll('parte');
  if (partes.join() === 'eq.0') return [{ total: j.find(x => x.parte === 0).total }];
  const de = +(partes.find(p => p.startsWith('gte.')) || 'gte.0').slice(4), ate = +(partes.find(p => p.startsWith('lte.')) || 'lte.0').slice(4);
  return j.filter(x => x.parte >= de && x.parte <= ate).sort((a, b) => a.parte - b.parte).map(x => ({ parte: x.parte, amostras: x.amostras })); };
const f = async url => ({ ok: true, status: 200, json: async () => servir(url) });
const criar = () => criarCerebroGpsTv({ guardarVoltas: true, guardarPontos: true });
const pts = (await carregarSessaoReplay('x', { fetchFn: f, baixarSessao: sid => baixarSessao(sid, { fetch: f }) })).pontos;
const ix = indexarSessao(pts, criar);
const volta = +(process.argv[2] || 3);
const r = criarReplay({ pontos: pts, criarCerebro: criar, indice: ix, orcamentoMs: 60, volta });
r.tocar();
let antes = r.tCerebro(), maior = 0, quadros = [];
for (let k = 0; k < 400; k++) {
  const e = r.passo(100);
  const tc = r.tCerebro(), salto = tc - antes; antes = tc;
  if (salto > maior) maior = salto;
  if (k < 25 || k % 50 === 0) quadros.push(`q${k} salto=${salto.toFixed(0)}ms emDia=${e.reconstruindo == null} rec=${e.reconstruindo == null ? '-' : e.reconstruindo.toFixed(2)} t-T0=${((e.t - e.t0)/1000).toFixed(1)}s`);
}
console.log(quadros.join('\n'));
console.log('volta', volta, 'MAIOR SALTO POR QUADRO (dt=100ms, vel 2 => esperado <=200):', maior.toFixed(0), 'ms');
