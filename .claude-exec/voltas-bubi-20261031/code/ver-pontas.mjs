import fs from 'node:fs';
const W = '/Users/imac/Projetos/p1fast-worktrees/tv-box-aovivo';
const { criarCerebroGpsTv } = await import(W + '/web/command-box/cerebro/cerebro-gps-tv.js');
const d = JSON.parse(fs.readFileSync('voltas.json', 'utf8'));
for (const s of d.sessoes) {
  const c = criarCerebroGpsTv({ guardarVoltas: true });
  const t0 = s.pontos[0].t; let ultN = -1;
  for (const p of s.pontos) {
    c.feedGps({ lat: p.lat, lng: p.lng, kmh: p.kmh, gLong: p.gl, gLat: p.ga, gVert: p.gv, zeroOk: p.z, fix: p.fix, hacc: p.hacc, tWall: p.t, source: 'racebox' });
    const sn = c.snapshot(); const n = sn.voltaAtual ? sn.voltaAtual.n : 0;
    if (n !== ultN) { console.log(s.id.slice(17), 'cruzou chegada -> volta', n, 'em', ((p.t - t0) / 1000).toFixed(1), 's', 'km/h', p.kmh.toFixed(1)); ultN = n; }
  }
  const sn = c.snapshot();
  console.log('   fim: volta em curso', sn.voltaAtual && sn.voltaAtual.n, 'decorrido', sn.voltaAtual && sn.voltaAtual.decorridoS, 'trechos feitos', sn.voltaAtual && sn.voltaAtual.trechos && sn.voltaAtual.trechos.length, 'frac', sn.agora.frac);
  if (sn.voltaAtual && sn.voltaAtual.trechos) console.log('   trechos da volta incompleta', sn.voltaAtual.trechos.map(t => t.tempoS).join(' '));
}
