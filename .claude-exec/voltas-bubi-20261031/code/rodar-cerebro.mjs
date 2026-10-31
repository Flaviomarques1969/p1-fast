// Roda o cérebro de voltas da TV (cerebro-gps-tv.js, worktree tv-box-aovivo, SÓ LEITURA) sobre as
// sessões de 31/10/2026 baixadas da nuvem (sessao_dumps). Saída: voltas.json nesta pasta.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const W = '/Users/imac/Projetos/p1fast-worktrees/tv-box-aovivo';
const { criarCerebroGpsTv } = await import(W + '/web/command-box/cerebro/cerebro-gps-tv.js');
const { TRECHOS_BRASILIA } = await import(W + '/web/command-box/trechos-brasilia.js');
const pasta = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const arqs = fs.readdirSync(pasta + '/fonte').filter(f => f.endsWith('.json')).sort();
const saida = { geradoEm: new Date().toISOString(), cerebro: W + '/web/command-box/cerebro/cerebro-gps-tv.js', sessoes: [] };
for (const f of arqs) {
  const linhas = JSON.parse(fs.readFileSync(pasta + '/fonte/' + f, 'utf8'));
  const meta = linhas.find(l => l.parte === 0).sessao_meta;
  let am = [];
  for (const l of linhas) { if (l.parte === 0) continue; let a = l.amostras; if (typeof a === 'string') a = JSON.parse(a); am = am.concat(a); }
  am.sort((a, b) => a.Seq - b.Seq);
  const c = criarCerebroGpsTv({ guardarVoltas: true });
  let aceitos = 0;
  const pontos = [];
  for (const s of am) {
    if (s.Tipo !== 'gps') continue;
    const d = s.Dados;
    const ok = c.feedGps({ ...d, lng: d.lon, tWall: s.TWall, source: 'racebox' });
    if (ok) aceitos++;
    pontos.push({ t: s.TWall, lat: d.lat, lng: d.lon, kmh: d.kmh, gl: d.gLong, ga: d.gLat, gv: d.gVert, z: d.zeroOk, hd: d.heading, fix: d.fix, sv: d.numSV, hacc: d.hacc, ok });
  }
  const snap = c.snapshot();
  saida.sessoes.push({ id: meta.sessao_id_origem, meta, nAmostras: am.length, aceitos,
    voltas: snap.voltas, melhorVolta: snap.melhorVolta, melhoresSetores: snap.melhoresSetores, voltaIdealS: snap.voltaIdealS,
    trechos: { nomes: snap.trechos.lista.map(t => ({ nome: t.nome, tipo: t.tipo, apice: t.apiceGps || null })), melhoresS: snap.trechos.melhoresS,
      voltaIdealS: snap.trechos.voltaIdealS, validas: snap.trechos.validas, erro: snap.trechos.erro },
    consistencia: snap.consistencia, kmSessao: snap.kmSessao, pancadasTotal: snap.pancadas.total, trocasTotal: snap.trocas.total, traseiraTotal: snap.traseira.total,
    pontos });
}
fs.writeFileSync(pasta + '/voltas.json', JSON.stringify(saida));
for (const s of saida.sessoes) {
  console.log(s.id, 'amostras', s.nAmostras, 'aceitos', s.aceitos, 'km', s.kmSessao, 'voltas fechadas', s.voltas.length);
  for (const v of s.voltas) console.log('   volta', v.n, v.tempoS, 's', 'setores', JSON.stringify(v.setoresS), 'descarte', v.descarte, 'dist', v.distM, 'trechos', v.trechos ? v.trechos.length : null, 'pancadas', v.pancadas, 'trocas', v.trocas);
  console.log('   melhor', JSON.stringify(s.melhorVolta), 'ideal setores', s.voltaIdealS, 'ideal trechos', s.trechos.voltaIdealS, 'erro trechos', s.trechos.erro, 'n trechos', s.trechos.nomes.length);
}
