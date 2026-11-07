// Só leitura: em cada trecho, a freada mais cedo das voltas da gravação de 31/10 e onde ficaria a entrada (25 m antes).
import { readFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
const W = process.argv[2];               // raiz da cópia do código
const GRAV = process.argv[3];            // gravação .json.gz
const { criarCerebroGpsTv } = await import(W + '/web/command-box/cerebro/cerebro-gps-tv.js');
const { recorte, medirFrenagem, ANTES_DA_ENTRADA_M } = await import(W + '/web/command-box/cerebro/cerebro-tv-blocos-gps.js');
const { fracDe, COMPRIMENTO } = await import(W + '/web/command-box/pista-cb-polyline.js');
const partes = JSON.parse(gunzipSync(readFileSync(GRAV)).toString('utf8'));
const linhas = [];
for (const r of [...partes].sort((a, b) => a.parte - b.parte)) {
  if (!r || r.parte === 0) continue;
  const a = typeof r.amostras === 'string' ? JSON.parse(r.amostras) : r.amostras;
  if (Array.isArray(a)) linhas.push(...a);
}
const canal = linhas.filter(l => (l.Tipo ?? l.tipo) === 'gps' && l.Dados).map(l => ({
  lat: l.Dados.lat, lng: l.Dados.lon ?? l.Dados.lng, kmh: l.Dados.kmh, fix: l.Dados.fix, accM: l.Dados.hacc,
  tWall: l.TWall, source: 'racebox', gLong: l.Dados.gLong, gLat: l.Dados.gLat, zeroOk: l.Dados.zeroOk === true,
})).filter(p => Number.isFinite(p.lat) && Number.isFinite(p.lng) && Number.isFinite(p.tWall)).sort((a, b) => a.tWall - b.tWall);
const c = criarCerebroGpsTv({ guardarVoltas: true });
for (const p of canal) c.feedGps(p);
const S = c.snapshot(), V = S.voltas, lista = S.trechos.lista;
console.log('voltas:', V.map(v => `v${v.n} ${v.tempoS}s${v.descarte ? ' (' + v.descarte + ')' : ''} perfil=${(v.perfil || []).length}`).join(' · '));
console.log('comprimento da linha central (m):', Math.round(COMPRIMENTO), '· janela antes da entrada (m):', ANTES_DA_ENTRADA_M);
const xyEm = (perfil, d) => { for (let i = 1; i < perfil.length; i++) if (perfil[i].d >= d) { const a = perfil[i - 1], b = perfil[i], f = (d - a.d) / ((b.d - a.d) || 1); return { x: a.x + (b.x - a.x) * f, y: a.y + (b.y - a.y) * f }; } return null; };
const linhasOut = [];
lista.forEach((tr, i) => {
  const med = [];
  for (const v of V) {
    const rc = recorte(v.perfil, tr.de, tr.ate, ANTES_DA_ENTRADA_M); if (!rc) continue;
    const m = medirFrenagem(rc.pts, rc.dEnt);
    if (!m || !m.ok || !m.freou) { med.push({ v: v.n, sem: m && m.motivo || (m && m.ok ? 'não freou' : 'sem medida') }); continue; }
    const cortado = m.inicioFreadaM <= -(ANTES_DA_ENTRADA_M - 2);
    const xy = xyEm(v.perfil, rc.dEnt + m.inicioFreadaM - 25);
    med.push({ v: v.n, pisouM: m.inicioFreadaM, cortado, novaFrac: xy ? fracDe(xy.x, xy.y) : null });
  }
  const freou = med.filter(x => x.pisouM != null);
  const cedo = freou.reduce((a, b) => (a == null || b.pisouM < a.pisouM ? b : a), null);
  linhasOut.push({ i: i + 1, nome: tr.nome || ('T' + (i + 1)), tipo: tr.tipo, de: tr.de, ate: tr.ate, cedo, med });
});
for (const L of linhasOut) {
  const lst = L.med.map(x => x.pisouM != null ? `v${x.v} ${x.pisouM} m${x.cortado ? '(CORTADO NA JANELA)' : ''}` : `v${x.v} ${x.sem}`).join(' | ');
  const nova = L.cedo ? `freada mais cedo v${L.cedo.v} ${L.cedo.pisouM} m → entrada nova ${(L.cedo.pisouM - 25).toFixed(1)} m da atual (fração ${L.cedo.novaFrac != null ? L.cedo.novaFrac.toFixed(4) : '?'} × atual ${Number(L.de).toFixed(4)})` : 'sem freada medida';
  console.log(`T${L.i} ${L.nome} [${L.tipo}] de=${Number(L.de).toFixed(4)} ate=${Number(L.ate).toFixed(4)} :: ${nova}\n     ${lst}`);
}
