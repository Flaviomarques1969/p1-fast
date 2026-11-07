// node-smoke-varios-apices.mjs — CATRACA do pedido de 07/11/2026 (painel p1fast-apice-certo-1613 = C alterada: «ele marca
// à mão no editor, ponto totalmente livre, PODE TER MAIS DE UM ÁPICE NA MESMA CURVA»).
// Prova, offline, as 4 peças que recebem a lista apices_gps da casa (_design-reference/BARRAS-…-2026-05-27.json):
//   1. corte dos trechos (trechos-volta.js): a curva leva apices (x,y) e apicesGps; apice/apiceGps = o 1º (quem lê um só);
//   2. cérebro (cerebro-gps-tv.js): «N m do ápice» = o MAIS PERTO de todos os ápices da curva;
//   3. TV web (mockup desenharTrechosMapa): uma cruz por ápice;
//   4. servidor do editor (tools/servidor-editor-apices.py): grava a lista e recusa o que não presta.
// Controles: ápice só deslocado (sem o original) muda o número; a versão ANTERIOR do desenho (cópia guardada) dá 1 cruz
// onde há 2; cadastro sem apices_gps segue igual ao de antes (1 ápice).
import { readFileSync, writeFileSync, mkdtempSync, mkdirSync, copyFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { criarCerebroGpsTv } from '../web/command-box/cerebro/cerebro-gps-tv.js';
import { TRECHOS_BRASILIA } from '../web/command-box/trechos-brasilia.js';
import { TIPO_POR_CURVA } from '../web/command-box/tipos-curva-brasilia.js';

let ok = 0, fail = 0;
const t = (nome, cond, extra) => { if (cond) { ok++; console.log('  ok ', nome); } else { fail++; console.log('  FAIL', nome, extra !== undefined ? JSON.stringify(extra) : ''); } };
const copia = (o) => JSON.parse(JSON.stringify(o));
const fx = JSON.parse(readFileSync(new URL('../web/command-box/fixtures/replay-hoje-2026-06-21.json', import.meta.url), 'utf8'));
const pts = fx.amostras.filter(a => a.tipo === 'gps').map(a => ({ ...a, lng: a.lon, kmh: a.kmh / 3.6, source: 'racebox' }));
const rodar = (cad) => { const c = criarCerebroGpsTv({ guardarVoltas: true, trechos: cad, tipoPorCurva: TIPO_POR_CURVA }); for (const p of pts) c.feedGps(p); return c.snapshot(); };
const NORTE30 = 30 / 111320;
const desl = (g) => ({ lat: g.lat + NORTE30, lng: g.lng });

// ── 1 e 2: cadastro com 2 ápices em todas as curvas (o deslocado 30 m PRIMEIRO, o original depois) ──
const base = copia(TRECHOS_BRASILIA).map(({ apices_gps, ...c }) => c);   // 1 ápice por curva (a lista da casa sai)
const dois = base.map(c => ({ ...c, apice_gps: desl(c.apice_gps), apices_gps: [desl(c.apice_gps), c.apice_gps] }));
const so1 = base.map(c => ({ ...c, apice_gps: desl(c.apice_gps) }));   // controle: só o deslocado
const sBase = rodar(base), sDois = rodar(dois), sSo1 = rodar(so1);
const curvas = (s) => s.trechos.lista.filter(x => x.tipo === 'curva');
t('corte: as 7 curvas da TV, cada uma com 2 ápices (x,y) e 2 apicesGps', curvas(sDois).length === 7
  && curvas(sDois).every(c => c.apices.length === 2 && c.apicesGps.length === 2), curvas(sDois).map(c => c.apices && c.apices.length));
t('corte: apice/apiceGps = o 1º da lista (quem lê um ápice só não muda de lugar sem querer)', curvas(sDois).every(c =>
  c.apice.x === c.apices[0].x && c.apice.y === c.apices[0].y && c.apiceGps.lat === c.apicesGps[0].lat));
t('compatível: cadastro sem apices_gps → 1 ápice por curva, igual ao apice', curvas(sBase).every(c =>
  c.apices.length === 1 && c.apices[0].x === c.apice.x && c.apices[0].y === c.apice.y));
t('corte: ápice fora do traçado em QUALQUER posição da lista → sem trechos e o motivo', (() => {
  const ruim = copia(dois); ruim[2].apices_gps = [ruim[2].apices_gps[0], { lat: -23.5, lng: -46.6 }];
  const s = criarCerebroGpsTv({ trechos: ruim, tipoPorCurva: TIPO_POR_CURVA }).snapshot(null).trechos;
  return s.lista.length === 0 && /fora do traçado/.test(s.erro || ''); })());
const v2 = (s) => s.voltas.find(v => v.n === 2);
const idx = curvas(sBase).map(c => sBase.trechos.lista.indexOf(c));
const am = (s) => idx.map(i => v2(s).trechos[i].apiceM);
// régua: cada ápice medido sozinho (sBase = só o original, sSo1 = só o deslocado); com os dois vale o MENOR
t('cérebro: com 2 ápices, «N m do ápice» = o menor dos dois medidos sozinhos (nas 7 curvas)',
  am(sDois).every((m, k) => m != null && Math.abs(m - Math.min(am(sBase)[k], am(sSo1)[k])) <= 0.1), [am(sDois), am(sBase), am(sSo1)]);
t('régua ligada: em alguma curva cada um dos dois ápices é o mais perto (não é só «o 1º» nem só «o 2º»)',
  am(sBase).some((m, k) => m < am(sSo1)[k]) && am(sBase).some((m, k) => m > am(sSo1)[k]), [am(sBase), am(sSo1)]);
t('controle: só o ápice deslocado → o número muda (> 3 m) nas 7 curvas',
  am(sSo1).filter((m, k) => Math.abs(m - am(sBase)[k]) > 3).length === 7, am(sSo1));

// ── 3: TV web desenha uma cruz por ápice (a função do mockup roda aqui com um snapshot montado) ──
const fnDe = (arq) => { const h = readFileSync(arq, 'utf8'); const i = h.indexOf('function desenharTrechosMapa(el, s){');
  if (i < 0) return null; let j = h.indexOf('\n  }\n', i); return h.slice(i, j + 4); };
const cruzes = (fonte, lista) => { if (!fonte) return -1;
  const el = {}; const f = new Function('window', fonte + '; return desenharTrechosMapa;')({ __modoTv: true });
  f(el, { trechos: { lista }, voltaAtual: null }); return (el.innerHTML.match(/data-tv-apice=/g) || []).length; };
const MOCK = '_design-reference/mockup-command-box-vista-piloto.html';
const ANTIGO = '.claude-exec/obra-plano-tvbox-app-20261106/apice-20261107/copias-antes-varios-apices/_design-reference_mockup-command-box-vista-piloto.html';
const lDois = curvas(sDois), lBase = curvas(sBase);
t('TV web: 2 ápices por curva → 14 cruzes', cruzes(fnDe(MOCK), lDois) === 14, cruzes(fnDe(MOCK), lDois));
t('TV web: cadastro de hoje (1 por curva) → 7 cruzes', cruzes(fnDe(MOCK), lBase) === 7, cruzes(fnDe(MOCK), lBase));
let antigo = null; try { antigo = fnDe(ANTIGO); } catch {}
t('controle: o desenho de ANTES (cópia guardada) dá só 7 cruzes onde há 14', antigo != null && cruzes(antigo, lDois) === 7, antigo ? cruzes(antigo, lDois) : 'cópia sumiu');

// ── 4: servidor do editor, numa CÓPIA da casa (nunca na casa de verdade) ──
const dir = mkdtempSync(join(tmpdir(), 'editor-apices-'));
mkdirSync(join(dir, '_design-reference', 'versions'), { recursive: true });
mkdirSync(join(dir, 'tools'));
const CASA = '_design-reference/BARRAS-BRASILIA-FLAVIO-APROVADO-2026-05-27.json';
copyFileSync(CASA, join(dir, CASA)); copyFileSync('tools/servidor-editor-apices.py', join(dir, 'tools/servidor-editor-apices.py'));
const casaOrig = JSON.parse(readFileSync(CASA, 'utf8'));
const py = (pedido) => { writeFileSync(join(dir, 'pedido.json'), JSON.stringify(pedido));
  try { return execFileSync('python3', ['-I', '-c', `import sys, json; sys.path.insert(0, 'tools'); import importlib.util as u
s = u.spec_from_file_location('srv', 'tools/servidor-editor-apices.py'); m = u.module_from_spec(s); s.loader.exec_module(m)
casa = json.load(open(m.CASA)); 
try:
    print(json.dumps({'mudou': m.validar_e_aplicar(casa, json.load(open('pedido.json'))), 'casa': casa}))
except ValueError as e:
    print(json.dumps({'erro': str(e)}))`], { cwd: dir, encoding: 'utf8' }); } catch (e) { return JSON.stringify({ erro: 'python: ' + e.message }); } };
const c0 = casaOrig.trechos[0];
const a1 = { lat: c0.apice_gps.lat + 0.00005, lng: c0.apice_gps.lng }, a2 = { lat: c0.apice_gps.lat, lng: c0.apice_gps.lng + 0.00005 };
const r1 = JSON.parse(py({ trechos: [{ nome: c0.nome, apices_gps: [a1, a2] }] }));
const t0 = r1.casa && r1.casa.trechos[0];
t('servidor: grava 2 ápices na curva, apice_gps = o 1º, entrada/saída intactas', t0 && t0.apices_gps.length === 2 && t0.apice_gps.lat === +a1.lat.toFixed(7)
  && JSON.stringify(t0.entrada_line_gps) === JSON.stringify(c0.entrada_line_gps) && JSON.stringify(t0.saida_line_gps) === JSON.stringify(c0.saida_line_gps)
  && r1.mudou.join() === c0.nome, r1.erro || r1.mudou);
t('servidor: outras curvas não mudam', r1.casa && r1.casa.trechos.slice(1).every((x, k) => JSON.stringify(x) === JSON.stringify(casaOrig.trechos[k + 1])));
t('servidor: recusa curva sem ápice', /pelo menos 1/.test(JSON.parse(py({ trechos: [{ nome: c0.nome, apices_gps: [] }] })).erro || ''));
t('servidor: recusa curva desconhecida', /desconhecida/.test(JSON.parse(py({ trechos: [{ nome: 'CURVA X', apices_gps: [a1] }] })).erro || ''));
t('servidor: recusa ponto fora de Brasília', /fora de Bras/.test(JSON.parse(py({ trechos: [{ nome: c0.nome, apices_gps: [{ lat: -23.5, lng: -46.6 }] }] })).erro || ''));

console.log(`\nnode-smoke-varios-apices: ${ok} ok, ${fail} falha`);
process.exit(fail ? 1 : 0);
