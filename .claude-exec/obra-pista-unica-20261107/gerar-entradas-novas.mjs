// Só leitura do código; grava SÓ nesta pasta da obra. Gera a entrada nova de cada curva com freada:
// ponto da volta que pisou mais cedo − 25 m (lat/lng pela gravação, por tWall), linha perpendicular ao rumo,
// largura = a da linha de entrada de 27/05 da mesma curva. Curva sem freada medida (VITÓRIA, SF) = entrada fica.
// Uso: node gerar-entradas-novas.mjs <raiz-do-codigo> <gravacao.json.gz> <BARRAS.json> <saida.json>
import { readFileSync, writeFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
const [W, GRAV, BARRAS, SAIDA] = process.argv.slice(2);
const RECUO_M = 25;
const { criarCerebroGpsTv } = await import(W + '/web/command-box/cerebro/cerebro-gps-tv.js');
const { recorte, medirFrenagem, ANTES_DA_ENTRADA_M } = await import(W + '/web/command-box/cerebro/cerebro-tv-blocos-gps.js');
const { TIPO_POR_CURVA } = await import(W + '/web/command-box/tipos-curva-brasilia.js');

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

const barras = JSON.parse(readFileSync(BARRAS, 'utf8'));
const cadastro = barras.trechos;

// medir com o cadastro de 27/05 (o mesmo que o cérebro usa por padrão)
const c = criarCerebroGpsTv({ guardarVoltas: true, trechos: cadastro, tipoPorCurva: TIPO_POR_CURVA });
for (const p of canal) c.feedGps(p);
const S = c.snapshot(), V = S.voltas, lista = S.trechos.lista;
if (S.trechos.erro) { console.error('cadastro 27/05 não fecha: ' + S.trechos.erro); process.exit(1); }

const R = 6371000, rad = Math.PI / 180;
const metros = (a, b) => { const la = (a.lat + b.lat) / 2 * rad; return Math.hypot((b.lat - a.lat) * rad * R, (b.lng - a.lng) * rad * R * Math.cos(la)); };
const geoEm = (tw) => { // lat/lng do canal no instante tw (interpolado)
  let lo = 0, hi = canal.length - 1;
  while (hi - lo > 1) { const m = (lo + hi) >> 1; if (canal[m].tWall <= tw) lo = m; else hi = m; }
  const a = canal[lo], b = canal[hi], f = (tw - a.tWall) / ((b.tWall - a.tWall) || 1);
  return { lat: a.lat + (b.lat - a.lat) * f, lng: a.lng + (b.lng - a.lng) * f, iA: lo };
};
const tEmD = (perfil, d) => { for (let i = 1; i < perfil.length; i++) if (perfil[i].d >= d) { const a = perfil[i - 1], b = perfil[i], f = (d - a.d) / ((b.d - a.d) || 1); return a.t + (b.t - a.t) * f; } return null; };
// rumo (graus, 0 = norte) entre o ponto 8 m antes e 8 m depois no perfil da mesma volta
const rumo = (v, d) => {
  const g1 = geoEm(v.inicioT + tEmD(v.perfil, d - 8) * 1000), g2 = geoEm(v.inicioT + tEmD(v.perfil, d + 8) * 1000);
  const la = (g1.lat + g2.lat) / 2 * rad;
  return Math.atan2((g2.lng - g1.lng) * Math.cos(la), g2.lat - g1.lat) / rad;
};
const deslocar = (g, brgDeg, m) => {
  const b = brgDeg * rad, la = g.lat * rad;
  return { lat: +(g.lat + (m * Math.cos(b)) / R / rad).toFixed(7), lng: +(g.lng + (m * Math.sin(b)) / (R * Math.cos(la)) / rad).toFixed(7) };
};

const relato = [];
const novo = JSON.parse(JSON.stringify(cadastro));
for (const tr of lista.filter(t => t.tipo === 'curva')) {
  const med = [];
  for (const v of V) {
    const rc = recorte(v.perfil, tr.de, tr.ate, ANTES_DA_ENTRADA_M); if (!rc) continue;
    const m = medirFrenagem(rc.pts, rc.dEnt);
    if (m && m.ok && m.freou) med.push({ v, n: v.n, pisouM: m.inicioFreadaM, dEnt: rc.dEnt });
  }
  const cedo = med.reduce((a, b) => (a == null || b.pisouM < a.pisouM ? b : a), null);
  const item = novo.find(x => x.nome === tr.nome);
  if (!cedo || !item) { relato.push({ nome: tr.nome, fica: true, motivo: 'sem freada medida' }); continue; }
  const dAlvo = cedo.dEnt + cedo.pisouM - RECUO_M;
  const tw = cedo.v.inicioT + tEmD(cedo.v.perfil, dAlvo) * 1000;
  const centro = geoEm(tw);
  const brg = rumo(cedo.v, dAlvo);
  const larg = metros(item.entrada_line_gps.a, item.entrada_line_gps.b);
  const meioAntigo = { lat: (item.entrada_line_gps.a.lat + item.entrada_line_gps.b.lat) / 2, lng: (item.entrada_line_gps.a.lng + item.entrada_line_gps.b.lng) / 2 };
  // a = lado esquerdo do rumo, b = direito (mesma convenção de quem desenhou? conferido abaixo pelo produto vetorial)
  const a = deslocar(centro, brg - 90, larg / 2), b = deslocar(centro, brg + 90, larg / 2);
  item.entrada_line_gps = { a, b };
  relato.push({ nome: tr.nome, volta: cedo.n, pisouM: cedo.pisouM, recuoTotalM: +(cedo.pisouM - RECUO_M).toFixed(1),
    centro: { lat: +centro.lat.toFixed(7), lng: +centro.lng.toFixed(7) }, rumoGraus: +brg.toFixed(1), larguraM: +larg.toFixed(1),
    distLinhaAntigaM: +metros(meioAntigo, centro).toFixed(1), a, b });
}
writeFileSync(SAIDA, JSON.stringify({ salvo_em: new Date().toISOString(),
  origem: `entrada = ${RECUO_M} m antes da freada mais cedo (gravação ${GRAV.split('/').pop()}, voltas ${V.map(v => v.n + ':' + v.tempoS + 's').join(' ')}); demais campos = BARRAS 27/05`,
  trechos: novo }, null, 1));
console.log(JSON.stringify(relato, null, 1));
