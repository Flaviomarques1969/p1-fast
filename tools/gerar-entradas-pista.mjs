// gerar-entradas-pista.mjs — RECÁLCULO da linha de entrada de cada curva na PISTA ÚNICA (Flávio, 07/11/2026).
//
// Regra dele: "ponto de entrada, ponto de saída, ápice, tudo tem que estar num componente só, que todas as telas consultam
// [...] os 25 metros antes da primeira freada que nós temos em cada trecho" e "vamos fixar o ponto de entrada. mas ele
// precisa ser antes do ponto de frenagem".
//  - Casa única = _design-reference/BARRAS-BRASILIA-FLAVIO-APROVADO-2026-05-27.json (docs/CONTRATO_DADOS.md, "Pista").
//  - Entrada FIXA: só muda quando alguém roda esta ferramenta com as voltas escolhidas (nunca sozinha a cada volta nova).
//  - Entrada = RECUO_M (25 m) antes da freada mais cedo das voltas dadas, medida como a TV mede (medirFrenagem: 2 pontos
//    seguidos abaixo de FREIO_G), na linha perpendicular ao rumo do carro, com a largura da linha atual daquela curva.
//  - SÓ RECUA: se a entrada calculada cair DEPOIS da atual (ou a menos de 0,5 m dela), a atual fica.
//  - Curva sem freada medida (SF, pé embaixo) fica como está. Saída e ápice nunca mudam aqui.
//  - Ajuste fino: a projeção no traçado da TV erra ~1,5 m; a ferramenta mede de novo com o cadastro novo e recua o que
//    faltar até a freada mais cedo ficar ≥ RECUO_M (até 4 rodadas).
// Antes de gravar, guarda a versão atual em _design-reference/versions/ (nunca perde a anterior).
// Catraca: tests/node-smoke-pista-unica.mjs. Depois de rodar: node tools/gerar-trechos-brasilia.mjs, copiar a casa para
// ios/p1fast-ios/Resources/Cockpit/ e regerar o bundle da nuvem (node tools/gerar-bundle-volta-sozinha.mjs).
//
// Uso: node tools/gerar-entradas-pista.mjs [--gravar] <gravacao.json.gz> [mais gravações...]
//   sem --gravar = só mostra o que mudaria.
import { readFileSync, writeFileSync, copyFileSync, existsSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import { criarCerebroGpsTv } from '../web/command-box/cerebro/cerebro-gps-tv.js';
import { recorte, medirFrenagem, ANTES_DA_ENTRADA_M } from '../web/command-box/cerebro/cerebro-tv-blocos-gps.js';
import { TIPO_POR_CURVA } from '../web/command-box/tipos-curva-brasilia.js';

export const CASA_PISTA = '_design-reference/BARRAS-BRASILIA-FLAVIO-APROVADO-2026-05-27.json';
export const RECUO_M = 25;

/** Lê uma gravação de sessão (.json.gz, formato do dump do notebook) e devolve o canal de GPS do RaceBox. */
export function lerGravacao(caminho) {
  const partes = JSON.parse(gunzipSync(readFileSync(caminho)).toString('utf8'));
  const linhas = [];
  for (const r of [...partes].sort((a, b) => a.parte - b.parte)) {
    if (!r || r.parte === 0) continue;
    const a = typeof r.amostras === 'string' ? JSON.parse(r.amostras) : r.amostras;
    if (Array.isArray(a)) linhas.push(...a);
  }
  return linhas.filter(l => (l.Tipo ?? l.tipo) === 'gps' && l.Dados).map(l => ({
    lat: l.Dados.lat, lng: l.Dados.lon ?? l.Dados.lng, kmh: l.Dados.kmh, fix: l.Dados.fix, accM: l.Dados.hacc,
    tWall: l.TWall, source: 'racebox', gLong: l.Dados.gLong, gLat: l.Dados.gLat, zeroOk: l.Dados.zeroOk === true,
  })).filter(p => Number.isFinite(p.lat) && Number.isFinite(p.lng) && Number.isFinite(p.tWall)).sort((a, b) => a.tWall - b.tWall);
}

/** Roda o cérebro da TV com um cadastro e devolve, por curva, a freada de cada volta (m da entrada; − = antes). */
export function medirFreadas(canais, cadastro) {
  const porCurva = {};
  let erro = null;
  const voltas = [];
  canais.forEach((canal, iG) => {
    const c = criarCerebroGpsTv({ guardarVoltas: true, trechos: cadastro, tipoPorCurva: TIPO_POR_CURVA });
    for (const p of canal) c.feedGps(p);
    const S = c.snapshot();
    if (S.trechos.erro) erro = S.trechos.erro;
    for (const v of S.voltas) voltas.push({ g: iG, v });
    for (const tr of S.trechos.lista.filter(t => t.tipo === 'curva')) {
      const lst = porCurva[tr.nome] || (porCurva[tr.nome] = { de: tr.de, ate: tr.ate, voltas: [] });
      for (const v of S.voltas) {
        const rc = recorte(v.perfil, tr.de, tr.ate, ANTES_DA_ENTRADA_M);
        const m = rc ? medirFrenagem(rc.pts, rc.dEnt) : null;
        lst.voltas.push({ g: iG, n: v.n, v, dEnt: rc ? rc.dEnt : null,
          pisouM: m && m.ok && m.freou ? m.inicioFreadaM : null,
          motivo: !rc ? 'sem recorte' : (!m || !m.ok ? (m && m.motivo) || 'sem medida' : (m.freou ? null : 'não freou')) });
      }
    }
  });
  return { porCurva, erro, voltas };
}

const R = 6371000, rad = Math.PI / 180;
export const metros = (a, b) => { const la = (a.lat + b.lat) / 2 * rad; return Math.hypot((b.lat - a.lat) * rad * R, (b.lng - a.lng) * rad * R * Math.cos(la)); };

/** Calcula o cadastro novo (não grava). Devolve { cadastro, relato }. */
export function calcularEntradas(canais, casa) {
  const geoEm = (canal, tw) => {
    let lo = 0, hi = canal.length - 1;
    while (hi - lo > 1) { const m = (lo + hi) >> 1; if (canal[m].tWall <= tw) lo = m; else hi = m; }
    const a = canal[lo], b = canal[hi], f = (tw - a.tWall) / ((b.tWall - a.tWall) || 1);
    return { lat: a.lat + (b.lat - a.lat) * f, lng: a.lng + (b.lng - a.lng) * f };
  };
  const tEmD = (perfil, d) => { for (let i = 1; i < perfil.length; i++) if (perfil[i].d >= d) { const a = perfil[i - 1], b = perfil[i], f = (d - a.d) / ((b.d - a.d) || 1); return a.t + (b.t - a.t) * f; } return null; };
  const geoNaVolta = (canal, v, d) => { const t = tEmD(v.perfil, d); return t == null ? null : geoEm(canal, v.inicioT + t * 1000); };
  const deslocar = (g, brgDeg, m) => {
    const b = brgDeg * rad, la = g.lat * rad;
    return { lat: +(g.lat + (m * Math.cos(b)) / R / rad).toFixed(7), lng: +(g.lng + (m * Math.sin(b)) / (R * Math.cos(la)) / rad).toFixed(7) };
  };
  const base = medirFreadas(canais, casa.trechos);
  if (base.erro) throw new Error('a casa atual não fecha o corte da volta: ' + base.erro);
  const extra = {};
  let cadastro = null, relato = [];
  for (let rodada = 0; rodada < 4; rodada++) {
    cadastro = JSON.parse(JSON.stringify(casa.trechos));
    relato = [];
    for (const [nome, cur] of Object.entries(base.porCurva)) {
      const freou = cur.voltas.filter(x => x.pisouM != null);
      const cedo = freou.reduce((a, b) => (a == null || b.pisouM < a.pisouM ? b : a), null);
      const item = cadastro.find(x => x.nome === nome);
      if (!item) throw new Error(`curva ${nome} do corte não está na casa`);
      if (!cedo) { relato.push({ nome, fica: 'sem freada medida' }); continue; }
      const recuo = cedo.pisouM - RECUO_M - (extra[nome] || 0);       // m em relação à entrada atual (− = antes)
      if (recuo > -0.5) { relato.push({ nome, fica: `freada mais cedo já está ${cedo.pisouM} m depois da entrada (só recua)` }); continue; }
      const dAlvo = cedo.dEnt + recuo, canal = canais[cedo.g];
      const centro = geoNaVolta(canal, cedo.v, dAlvo), g1 = geoNaVolta(canal, cedo.v, dAlvo - 8), g2 = geoNaVolta(canal, cedo.v, dAlvo + 8);
      if (!centro || !g1 || !g2) throw new Error(`${nome}: ponto ${dAlvo} m fora do perfil da volta ${cedo.n}`);
      const brg = Math.atan2((g2.lng - g1.lng) * Math.cos((g1.lat + g2.lat) / 2 * rad), g2.lat - g1.lat) / rad;
      const larg = metros(item.entrada_line_gps.a, item.entrada_line_gps.b);
      item.entrada_line_gps = { a: deslocar(centro, brg - 90, larg / 2), b: deslocar(centro, brg + 90, larg / 2) };
      relato.push({ nome, volta: cedo.n, pisouM: cedo.pisouM, recuoM: +recuo.toFixed(1), ajusteFinoM: +(extra[nome] || 0).toFixed(1), larguraM: +larg.toFixed(1) });
    }
    const conf = medirFreadas(canais, cadastro);
    if (conf.erro) throw new Error('cadastro novo não fecha o corte da volta: ' + conf.erro);
    const curtas = Object.entries(conf.porCurva).map(([n, c]) => [n, Math.min(...c.voltas.filter(x => x.pisouM != null).map(x => x.pisouM))])
      .filter(([n, v]) => Number.isFinite(v) && v < RECUO_M && relato.find(r => r.nome === n && !r.fica));
    if (!curtas.length) break;
    for (const [n, v] of curtas) extra[n] = (extra[n] || 0) + (RECUO_M - v) + 0.3;
  }
  return { cadastro, relato };
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const args = process.argv.slice(2), gravar = args.includes('--gravar');
  const gravacoes = args.filter(a => a !== '--gravar');
  if (!gravacoes.length) { console.error('Uso: node tools/gerar-entradas-pista.mjs [--gravar] <gravacao.json.gz> [...]'); process.exit(2); }
  const casa = JSON.parse(readFileSync(CASA_PISTA, 'utf8'));
  const canais = gravacoes.map(lerGravacao);
  const { cadastro, relato } = calcularEntradas(canais, casa);
  for (const t of casa.trechos) if (!relato.find(r => r.nome === t.nome)) relato.push({ nome: t.nome, fica: `tipo ${TIPO_POR_CURVA[t.nome] || '?'}: não é trecho de freada no corte da volta` });
  for (const r of relato) console.log(r.fica ? `${r.nome}: fica (${r.fica})` : `${r.nome}: entrada recua ${-r.recuoM} m (freada mais cedo v${r.volta} ${r.pisouM} m; ajuste fino ${r.ajusteFinoM} m; largura ${r.larguraM} m)`);
  if (!gravar) { console.log('\n(sem --gravar: nada gravado)'); process.exit(0); }
  const hoje = new Date().toISOString().slice(0, 10);
  const bak = `_design-reference/versions/BARRAS-BRASILIA-ANTES-DE-${hoje}.json`;
  if (!existsSync(bak)) copyFileSync(CASA_PISTA, bak);
  const nova = { salvo_em: new Date().toISOString(),
    origem: `editor visual Flávio (27/05) + entrada = ${RECUO_M} m antes da freada mais cedo (tools/gerar-entradas-pista.mjs, ${gravacoes.map(g => g.split('/').pop()).join(', ')}); versão anterior: ${bak}`,
    trechos: cadastro };
  writeFileSync(CASA_PISTA, JSON.stringify(nova, null, 2));
  console.log(`\ngravado ${CASA_PISTA} (anterior guardada em ${bak})`);
}
