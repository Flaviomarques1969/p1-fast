// Volta que NÃO fechou (pedido do Flávio 31/10 23h: "pode incluir" a volta em que o motor morreu).
// Fonte: o MESMO cérebro da TV (cerebro-gps-tv.js, SÓ LEITURA) — perfilAtual = volta em curso quando a gravação acaba.
// Regra para entrar: a sessão terminou com o carro PARADO na pista, longe da linha (não é entrada de box no fim da volta).
// Saída: interrompidas.json nesta pasta (lido por montar_dados.py). Não muda nenhuma volta fechada.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const W = '/Users/imac/Projetos/p1fast-worktrees/tv-box-aovivo';
const { criarCerebroGpsTv } = await import(W + '/web/command-box/cerebro/cerebro-gps-tv.js');
const pasta = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const arqs = fs.readdirSync(pasta + '/fonte').filter(f => f.endsWith('.json')).sort();
const fuso = ms => new Date(ms - 3 * 3600e3).toISOString().slice(11, 19);   // horário de Brasília
const PARADO_KMH = 1, MIN_DIST_M = 1000;
const saida = [];
arqs.forEach((f, si) => {
  const linhas = JSON.parse(fs.readFileSync(pasta + '/fonte/' + f, 'utf8'));
  const meta = linhas.find(l => l.parte === 0).sessao_meta;
  let am = [];
  for (const l of linhas) { if (l.parte === 0) continue; let a = l.amostras; if (typeof a === 'string') a = JSON.parse(a); am = am.concat(a); }
  am.sort((a, b) => a.Seq - b.Seq);
  const c = criarCerebroGpsTv({ guardarVoltas: true });
  const porT = new Map();
  for (const s of am) {
    if (s.Tipo !== 'gps') continue;
    const d = s.Dados;
    if (c.feedGps({ ...d, lng: d.lon, tWall: s.TWall, source: 'racebox' })) porT.set(s.TWall, d);
  }
  const sn = c.snapshot(), pa = sn.perfilAtual, ult = sn.voltas[sn.voltas.length - 1];
  if (!pa || !pa.length || !ult) { console.log(meta.sessao_id_origem, 'sem volta em curso'); return; }
  const fimKmh = pa[pa.length - 1].kmh, distM = pa[pa.length - 1].d;
  const entra = fimKmh != null && fimKmh < PARADO_KMH && distM >= MIN_DIST_M;
  console.log(meta.sessao_id_origem, 'volta em curso: pontos', pa.length, 'dist', distM, 'm', 'km/h no fim', fimKmh, '→', entra ? 'ENTRA (parou na pista)' : 'fica fora');
  if (!entra) return;
  const inicioT = ult.fimT;   // a volta em curso começa no mesmo instante em que a anterior fechou
  const pts = pa.map(q => {
    const d = porT.get(inicioT + Math.round(q.t * 1000));
    return { t: q.t, p: q.p, d: q.d, kmh: q.kmh, lat: d ? d.lat : null, lng: d ? d.lon : null };
  });
  // instante em que parou: 1º ponto a partir do qual a velocidade não volta a passar de 1 km/h
  let k = pts.length - 1; while (k > 0 && pts[k - 1].kmh != null && pts[k - 1].kmh < PARADO_KMH) k--;
  saida.push({ sessao: si, n: ult.n + 1, inicioT, inicio: fuso(inicioT), fimGravacao: fuso(inicioT + Math.round(pts[pts.length - 1].t * 1000)),
    paradoS: pts[k].t, paradoHora: fuso(inicioT + Math.round(pts[k].t * 1000)), distM: Math.round(distM),
    semLatLng: pts.filter(q => q.lat == null).length, pts });
});
fs.writeFileSync(pasta + '/interrompidas.json', JSON.stringify(saida));
for (const v of saida) console.log('interrompida: sessão', v.sessao, 'volta', v.n, 'abriu', v.inicio, 'parou', v.paradoHora, '(' + v.paradoS + ' s)', 'dist', v.distM, 'm', 'pontos', v.pts.length, 'sem lat/lng', v.semLatLng, 'p ini/fim', v.pts[0].p, v.pts[v.pts.length - 1].p);
