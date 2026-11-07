// node-smoke-curvas-da-casa.mjs — CATRACA da 5ª peça da PISTA ÚNICA (Flávio, painel p1fast-semente-iphone-1359,
// 07/11/2026 14h03, decisão B: "alinhar AGORA" a lista de curvas do iPhone à casa).
// Ida e volta pela peça que julga: a casa (_design-reference/BARRAS-BRASILIA-FLAVIO-APROVADO-2026-05-27.json) entra no
// gerador (tools/curvas-da-casa.mjs) → os 2 arquivos gerados têm que ser IGUAIS ao que está no disco → o seed web
// (src/domain/seed-tracks.js, rodado de verdade no Dexie de teste) e o seed do iPhone (SeedBrasilia.swift, lido como
// texto; a conta Swift é provada pelo TRK-06 do P1FastSmoke) têm que mostrar as curvas com o NOME da casa, na ORDEM DA
// VOLTA, com os ids antigos. Nenhum nome de curva digitado aqui: a lista sai da casa.
// Controles (resultado oposto obrigatório): casa com um nome mudado → gerado no disco fica desatualizado (reprova);
// casa com duas curvas trocadas de lugar no traçado → ordem muda (reprova); seed do iPhone com id que a casa não tem → reprova.
import 'fake-indexeddb/auto';
import Dexie from 'dexie';
import { readFileSync } from 'node:fs';
import { CASA_PISTA } from '../tools/gerar-entradas-pista.mjs';
import { gerarCurvasDaCasa, curvasNaOrdemDaVolta, SAIDA_CURVAS_JS, SAIDA_CURVAS_SWIFT } from '../tools/curvas-da-casa.mjs';
import { criarCerebroGpsTv } from '../web/command-box/cerebro/cerebro-gps-tv.js';
import { TIPO_POR_CURVA } from '../web/command-box/tipos-curva-brasilia.js';
globalThis.Dexie = Dexie;
if (typeof window === 'undefined') globalThis.window = { screen: { width: 390, height: 844 }, devicePixelRatio: 3 };
if (typeof localStorage === 'undefined') globalThis.localStorage = { _s: new Map(), getItem(k) { return this._s.get(k) ?? null; }, setItem(k, v) { this._s.set(k, String(v)); }, removeItem(k) { this._s.delete(k); }, clear() { this._s.clear(); } };

const RAIZ = new URL('../', import.meta.url).pathname;
const ler = (p) => readFileSync(RAIZ + p, 'utf8');
let ok = 0, fail = 0;
const t = (nome, cond, extra) => { if (cond) { ok++; console.log('  ok ', nome); } else { fail++; console.log('  FAIL', nome, extra ?? ''); } };

const casaJson = JSON.parse(ler(CASA_PISTA));
const casa = casaJson.trechos;
const G = gerarCurvasDaCasa(casaJson, CASA_PISTA);

// ── 1. gerados em dia ──
t(`gerado JS em dia: ${SAIDA_CURVAS_JS} == gerador(casa)`, ler(SAIDA_CURVAS_JS) === G.js, 'rode node tools/gerar-trechos-brasilia.mjs');
t(`gerado Swift em dia: ${SAIDA_CURVAS_SWIFT} == gerador(casa)`, ler(SAIDA_CURVAS_SWIFT) === G.swift, 'rode node tools/gerar-trechos-brasilia.mjs');
t('gerado tem TODAS as curvas da casa (id e nome), cada uma uma vez', G.curvas.length === casa.length
  && casa.every(c => G.curvas.filter(g => g.id === c.id && g.nome === c.nome).length === 1));
console.log('     · ordem da volta: ' + G.curvas.map(c => c.nome).join(' → '));

// ── 2. a ordem é a da volta (conferência independente: o corte que a TV usa, com a curva de pé embaixo fora) ──
const tv = criarCerebroGpsTv({ trechos: casa, tipoPorCurva: TIPO_POR_CURVA }).snapshot().trechos.lista.filter(x => x.tipo === 'curva').map(x => x.nome);
const subseq = (a, b) => { let i = 0; for (const x of b) if (x === a[i]) i++; return i === a.length; };
t(`ordem do gerado contém, na mesma sequência, as ${tv.length} curvas de freada do corte da TV`, tv.length >= casa.length - 1 && subseq(tv, G.curvas.map(c => c.nome)), tv.join(' → '));
t('ordem do gerado NÃO é a do campo "ordem" da casa (que é de cadastro) — senão a régua não distingue', JSON.stringify(G.curvas.map(c => c.id)) !== JSON.stringify([...casa].sort((a, b) => a.ordem - b.ordem).map(c => c.id)));

// ── 3. controles do gerador ──
const mexida = JSON.parse(JSON.stringify(casaJson)); mexida.trechos[1].nome = mexida.trechos[1].nome + ' X';
t('controle: casa com um nome mudado → o gerado no disco fica desatualizado (reprova)', gerarCurvasDaCasa(mexida, CASA_PISTA).js !== ler(SAIDA_CURVAS_JS)
  && gerarCurvasDaCasa(mexida, CASA_PISTA).swift !== ler(SAIDA_CURVAS_SWIFT));
const trocada = JSON.parse(JSON.stringify(casaJson));
{ const [a, b] = [trocada.trechos.find(c => c.id === G.curvas[0].id), trocada.trechos.find(c => c.id === G.curvas[1].id)];
  for (const k of ['entrada_line_gps', 'saida_line_gps', 'apice_gps']) [a[k], b[k]] = [b[k], a[k]]; }
const ordTrocada = curvasNaOrdemDaVolta(trocada.trechos).map(c => c.id);
t('controle: duas curvas trocadas de lugar no traçado → a ordem da volta muda', ordTrocada[0] === G.curvas[1].id && ordTrocada[1] === G.curvas[0].id, ordTrocada.join(','));
let quebrou = null; try { curvasNaOrdemDaVolta([...casa, { ...casa[0] }]); } catch (e) { quebrou = e.message; }
t('controle: casa com curva repetida → gerador recusa (nunca lista pela metade)', !!quebrou, quebrou);

// ── 4. seed web rodado de verdade (Dexie de teste) ──
const { seedBrasilia, LUGARES_DE_CURVA } = await import('../src/domain/seed-tracks.js');
const { TrackSegments } = await import('../src/domain/track-segment.js');
const r = await seedBrasilia();
const segs = (await TrackSegments.listByLayout(r.layout.id)).sort((a, b) => a.ordem - b.ordem);
const curvasWeb = segs.filter(s => s.ehTrecho);
t('seed web: curvas na ordem da lista = nomes da casa na ordem da volta', JSON.stringify(curvasWeb.map(s => s.nome)) === JSON.stringify(G.curvas.map(c => c.nome)), curvasWeb.map(s => s.nome).join(' → '));
t('seed web: cada curva no lugar LUGARES_DE_CURVA[ordem da volta − 1]; retas nos lugares delas', JSON.stringify(curvasWeb.map(s => s.ordem)) === JSON.stringify(LUGARES_DE_CURVA)
  && segs.filter(s => !s.ehTrecho).every(s => !LUGARES_DE_CURVA.includes(s.ordem)) && new Set(segs.map(s => s.ordem)).size === segs.length, segs.map(s => s.ordem + ' ' + s.nome).join(' | '));
t('seed web: nenhum segmento guarda o campo auxiliar "casa"', segs.every(s => !('casa' in s)));

// ── 5. seed do iPhone (texto) gêmeo do web ──
const swift = ler('ios/p1fast-core/Sources/P1FastCore/SeedBrasilia.swift');
const jsTxt = ler('src/domain/seed-tracks.js');
const idsSwift = [...swift.matchAll(/curva\(layoutId, n: (\d+), casa: "([0-9a-f-]{36})"/g)].map(m => ({ n: +m[1], casa: m[2] }));
const idsJs = [...jsTxt.matchAll(/\{ casa: '([0-9a-f-]{36})'/g)].map(m => m[1]);
const julgarSwift = (lista) => lista.length === casa.length && new Set(lista.map(x => x.casa)).size === lista.length && lista.every(x => casa.some(c => c.id === x.casa));
t('seed do iPhone: as 8 curvas apontam para ids da casa, cada uma uma vez', julgarSwift(idsSwift), JSON.stringify(idsSwift));
t('controle: seed do iPhone com um id que a casa não tem → reprova', !julgarSwift([...idsSwift.slice(1), { n: 0, casa: '00000000-0000-0000-0000-000000000000' }]));
t('seed do iPhone e seed web: a mesma curva da casa em cada posição antiga (id seg_brasilia_<n> preservado)', JSON.stringify(idsSwift.map(x => x.casa)) === JSON.stringify(idsJs), `${idsSwift.map(x => x.casa)} × ${idsJs}`);
const lugaresSwift = (swift.match(/lugaresDeCurva: \[Int\] = \[([^\]]+)\]/) || [])[1];
t('seed do iPhone e seed web: mesmos lugares de curva', lugaresSwift && JSON.stringify(lugaresSwift.split(',').map(Number)) === JSON.stringify(LUGARES_DE_CURVA), lugaresSwift);
const nomesCasa = casa.map(c => c.nome);
const nomesDigitados = (txt) => nomesCasa.filter(n => txt.includes(JSON.stringify(n)) || txt.includes(`'${n}'`));
t('nenhum dos dois seeds digita nome de curva (o nome vem da casa)', nomesDigitados(swift).length === 0 && nomesDigitados(jsTxt).length === 0, `${nomesDigitados(swift)} | ${nomesDigitados(jsTxt)}`);

console.log(`\nPLACAR: ${ok}/${ok + fail}`);
if (fail) { console.log(`RESULTADO: REPROVADO (${fail} falha${fail > 1 ? 's' : ''})`); process.exit(1); }
console.log('RESULTADO: APROVADO');
process.exit(0);
