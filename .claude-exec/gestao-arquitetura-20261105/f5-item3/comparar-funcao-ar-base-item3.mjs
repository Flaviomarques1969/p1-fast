import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { createHash } from 'node:crypto';
const [,, dirB, dirG] = process.argv;
const grav = readdirSync(dirG).filter(f => f.endsWith('.json')).sort().map(f => ({ id: f.slice(0, -5), linhas: JSON.parse(readFileSync(join(dirG, f), 'utf8')) }));
const h = o => createHash('sha1').update(JSON.stringify(o)).digest('hex').slice(0, 10);
const R = {};
for (const nome of ['ar', 'base', 'item3']) {
  const VS = (await import(join(dirB, nome + '.mjs'))).default;
  const res = grav.map(g => VS.processarGravacao(g.id, g.linhas));
  const pac = res.map(r => r.pacote).filter(Boolean);
  const dia = VS.resumoDoDia(pac); const op = VS.ondePerdeuDaSessao(pac);
  R[nome] = { res, pac, dia, op };
  const voltas = res.map(r => r.pacote.voltas.map(v => `${v.n}:${v.tempoS}${v.entradaBox ? 'b' : ''}`).join(' ')).join(' | ');
  console.log(`${nome.padEnd(6)} ${VS.VERSAO} voltas [${voltas}] melhor ${dia.melhor?.tempoS} ideal ${dia.idealS} ganho ${dia.ganhoIdealS}`);
  console.log(`       inicio ${res.map(r => new Date(r.inicioMs).toISOString().slice(11, 23)).join(' ')} · rel ${res.map(r => r.relogio ?? '-').join(',')}`);
  console.log(`       hash: pacotes ${h(pac.map(p => p.voltas))} trechos ${h(pac.map(p => p.voltas.map(v => v.trechos ?? v.setores ?? null)))} dia ${h(dia)} ondePerdeu ${h(op)}`);
  console.log(`       ondePerdeu da melhor: ${JSON.stringify(op.porVolta?.find?.(x => x && x.tempoS === dia.melhor?.tempoS)?.maiores ?? op.resumo ?? '').slice(0, 220)}`);
}
// diferença ar × base nas voltas (tempo e trechos)
const cmp = (a, b, rot) => { let n = 0, max = 0; a.pac.forEach((p, i) => p.voltas.forEach((v, j) => { const w = b.pac[i].voltas[j]; if (!w) { n++; return; } const d = Math.abs(v.tempoS - w.tempoS); max = Math.max(max, d); if (JSON.stringify(v) !== JSON.stringify(w)) n++; })); console.log(`${rot}: ${n} volta(s) com algum campo diferente; maior diferença de tempo ${max.toFixed(3)} s`); };
cmp(R.ar, R.base, 'ar × base '); cmp(R.base, R.item3, 'base × item3'); cmp(R.ar, R.item3, 'ar × item3');
const v0 = R.ar.pac[1].voltas[0], v1 = R.base.pac[1].voltas[0];
console.log('campos da volta:', Object.keys(v0).join(','));
for (const k of Object.keys(v0)) if (JSON.stringify(v0[k]) !== JSON.stringify(v1[k])) console.log('  difere ar×base em', k, JSON.stringify(v0[k]).slice(0, 120), '→', JSON.stringify(v1[k]).slice(0, 120));
