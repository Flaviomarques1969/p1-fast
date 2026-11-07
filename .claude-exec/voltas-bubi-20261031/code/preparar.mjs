// Prepara dados.json para as 3 páginas (análise, gráficos, replay) a partir das sessões de 31/10
// (fonte/*.json, baixadas da nuvem sessao_dumps, só leitura) e do cérebro de voltas da TV (só leitura).
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const W = '/Users/imac/Projetos/p1fast-worktrees/tv-box-aovivo';
const { criarCerebroGpsTv } = await import(W + '/web/command-box/cerebro/cerebro-gps-tv.js');
const pasta = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const arqs = fs.readdirSync(pasta + '/fonte').filter(f => f.endsWith('.json')).sort();
const r1 = v => Math.round(v * 10) / 10, r3 = v => Math.round(v * 1000) / 1000, r6 = v => Math.round(v * 1e6) / 1e6;
const fuso = ms => new Date(ms - 3 * 3600e3).toISOString().slice(11, 19);   // horário de Brasília
const sessoes = [], voltas = [];
let listaTrechos = null;
for (const f of arqs) {
  const linhas = JSON.parse(fs.readFileSync(pasta + '/fonte/' + f, 'utf8'));
  const meta = linhas.find(l => l.parte === 0).sessao_meta;
  let am = [];
  for (const l of linhas) { if (l.parte === 0) continue; let a = l.amostras; if (typeof a === 'string') a = JSON.parse(a); am = am.concat(a); }
  am.sort((a, b) => a.Seq - b.Seq);
  const c = criarCerebroGpsTv({ guardarVoltas: true });
  const porT = new Map();
  const serie = [];   // replay: 10 Hz
  let ultSerie = -1e9;
  for (const s of am) {
    if (s.Tipo !== 'gps') continue;
    const d = s.Dados;
    const ok = c.feedGps({ ...d, lng: d.lon, tWall: s.TWall, source: 'racebox' });
    if (!ok) continue;
    porT.set(s.TWall, d);
    if (s.TWall - ultSerie >= 100) {
      ultSerie = s.TWall;
      serie.push([s.TWall, r6(d.lat), r6(d.lon), r1(d.kmh), d.zeroOk ? r3(d.gLong) : null, d.zeroOk ? r3(d.gLat) : null]);
    }
  }
  const sn = c.snapshot();
  if (!listaTrechos) listaTrechos = sn.trechos.lista.map(t => ({ nome: t.nome, tipo: t.tipo, de: t.de, ate: t.ate, apice: t.apiceGps || null }));
  const t0 = serie[0][0];
  const si = sessoes.length;
  sessoes.push({ id: meta.sessao_id_origem, inicio: fuso(t0), fim: fuso(serie[serie.length - 1][0]), t0,
    durS: r1((serie[serie.length - 1][0] - t0) / 1000), km: sn.kmSessao, nAmostras: am.length,
    zeroG: am.filter(s => s.Dados && s.Dados.zeroOk).length / am.length,
    serie: serie.map(p => [p[0] - t0, p[1], p[2], p[3], p[4], p[5]]) });
  for (const v of sn.voltas) {
    const pts = v.perfil.map(q => {
      const tw = v.inicioT + Math.round(q.t * 1000);
      const d = porT.get(tw);
      return { t: q.t, p: q.p, d: q.d, kmh: q.kmh, gl: q.z ? q.gl : null, ga: q.z ? q.ga : null, lat: d ? d.lat : null, lng: d ? d.lon : null };
    });
    voltas.push({ sessao: si, n: v.n, inicioT: v.inicioT, fimT: v.fimT, inicio: fuso(v.inicioT), tempoS: v.tempoS, setoresS: v.setoresS,
      distM: v.distM, picosG: v.picosG, trechos: v.trechos.map(t => ({ tempoS: t.tempoS, kmhEntrada: t.kmhEntrada, kmhMin: t.kmhMin, kmhSaida: t.kmhSaida, apiceM: t.apiceM })),
      semLatLng: pts.filter(q => q.lat == null).length, pts });
  }
}
fs.writeFileSync(pasta + '/dados-brutos.json', JSON.stringify({ sessoes, voltas, trechos: listaTrechos }));
console.log('trechos', JSON.stringify(listaTrechos.map(t => [t.nome, t.tipo, t.de, t.ate])));
for (const v of voltas) console.log('volta', v.sessao, v.n, v.inicio, v.tempoS, 'pts', v.pts.length, 'semLatLng', v.semLatLng, 'p ini/fim', v.pts[0].p, v.pts[v.pts.length - 1].p);
for (const s of sessoes) console.log(s.id, s.inicio, s.fim, s.durS, 's', s.km, 'km', 'serie', s.serie.length, 'zeroG', s.zeroG.toFixed(3));
