// Conferente — 2ª rodada: ideal sem a volta 4, coach × quadro a cada volta fechada, 3 referências no fim.
import { readFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import { pathToFileURL } from 'node:url';
import path from 'node:path';
const RAIZ = process.argv[2];
const imp = (rel) => import(pathToFileURL(path.join(RAIZ, rel)).href);
const { montarPaginaVolta, pontosDaGravacao } = await imp('web/command-box/cerebro/cerebro-pagina-volta.js');
const { criarCerebroGpsTv } = await imp('web/command-box/cerebro/cerebro-gps-tv.js');
const { criarCerebroTvBlocosGps } = await imp('web/command-box/cerebro/cerebro-tv-blocos-gps.js');
const partes = JSON.parse(gunzipSync(readFileSync(path.join(RAIZ,
  'web/command-box/fixtures/volta-sozinha-2026-10-31/sessao-2026-10-31T14-19-34-408.json.gz'))).toString('utf8'));
const linhas = partes.flatMap(p => p.amostras || []);
const pac = montarPaginaVolta(linhas);
const lista = pac.trechos.lista;
const ideal = (vs) => {
  let s = 0;
  for (let i = 0; i < lista.length; i++) s += Math.min(...vs.map(v => v.trechos[i].tempoS));
  return s.toFixed(3);
};
console.log('ideal pelos trechos, voltas 1-4:', ideal(pac.voltas), '| sem a volta 4:', ideal(pac.voltas.filter(v => v.n !== 4)));
console.log('tempo do último trecho (reta → chegada) por volta:', pac.voltas.map(v => `v${v.n}=${v.trechos[lista.length - 1].tempoS}`).join(' '));

// coach × quadro × curva da vez a cada volta fechada (ao vivo, ponto a ponto)
const pts = pontosDaGravacao(linhas);
const c = criarCerebroGpsTv({ guardarVoltas: true });
const blocos = criarCerebroTvBlocosGps();
let n = 0;
for (const p of pts) {
  c.feedGps({ ...p, tWall: p.t });
  const s = c.snapshot(p.t);
  if (s.voltas.length !== n) {
    n = s.voltas.length;
    const B = blocos.pacote(s);
    console.log(`volta ${n} fechou: quadro.perda = ${B.quadro && B.quadro.perda ? B.quadro.perda.frase : '—'} | coach = ${B.coach ? B.coach.frase + ' (ref v' + B.coach.refVolta + ')' : '—'} | melhor(todas) v${s.melhorVolta.n} | quadro.ref v${B.quadro && B.quadro.refVolta}`);
  }
}
// curva da vez: referência por curva no fim
const s = c.snapshot(null);
const validas = s.voltas.filter(v => !v.descarte);
for (const tr of lista) {
  if (tr.tipo !== 'curva') continue;
  const i = tr.i - 1;
  let ref = null;
  for (const v of validas) if (ref == null || v.trechos[i].tempoS < ref.trechos[i].tempoS) ref = v;
  process.stdout.write(`${tr.nome}: ref curva-da-vez v${ref.n}; `);
}
console.log('\nreferências no fim: melhor(todas, app) v' + s.melhorVolta.n + ' · melhor válida (quadro/freadas) v' + validas.reduce((m, v) => (m == null || v.tempoS < m.tempoS ? v : m), null).n);
