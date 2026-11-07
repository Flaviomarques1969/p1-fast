// node-smoke-hora-do-gps.mjs — CATRACA do item 3 da fila da arquitetura (06/11/2026, «relógio do GPS em tudo»):
// página da volta, replay (vídeo junto) e conta da nuvem leem a hora do PRÓPRIO GPS, não a do notebook.
// Casa da conta: web/command-box/cerebro/hora-do-gps.js. Offline, sem rede.
//
// RÉGUA DA FONTE (nada digitado à mão como "esperado" do sistema):
//  - gravações reais de 31/10 (cópia compacta do git, com o quadro bruto cortado no pedaço da data/hora — o gerador
//    tools/gerar-fixture-volta-sozinha.mjs só grava se o resultado for idêntico ao da gravação inteira);
//    P1_VOLTAS_31_10=<pasta da análise> roda sobre as gravações inteiras;
//  - a data/hora do quadro é lida aqui por um decodificador PRÓPRIO desta prova (DataView), independente do módulo;
//  - o tempo de cada trecho é conferido contra a VELOCIDADE DOPPLER do GPS (Σ distância ÷ velocidade gravada), que
//    não depende de carimbo de hora nenhum;
//  - voltas: numeros.json da análise de 31/10 (tempo de volta quase não depende do relógio; trecho depende).
// Cada regra tem um CONTROLE que tem de dar o resultado oposto (o mesmo dado no relógio do notebook).
import { readFileSync, existsSync, readdirSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { dirname, join } from 'node:path';

const AQUI = dirname(fileURLToPath(import.meta.url));
const RAIZ = join(AQUI, '..');
const H = await import(pathToFileURL(join(RAIZ, 'web/command-box/cerebro/hora-do-gps.js')).href);
const PV = await import(pathToFileURL(join(RAIZ, 'web/command-box/cerebro/cerebro-pagina-volta.js')).href);
const VS = await import(pathToFileURL(join(RAIZ, 'web/command-box/cerebro/volta-sozinha.js')).href);
const RT = await import(pathToFileURL(join(RAIZ, 'web/command-box/replay-tv.js')).href);

let ok = 0, fail = 0;
const t = (nome, cond, extra) => { if (cond) { ok++; console.log('  ok ', nome); } else { fail++; console.log('  FAIL', nome, extra ?? ''); } };
const fim = () => { console.log(`\nRESULTADO: ${ok}/${ok + fail} — ${fail ? 'REPROVADO' : 'APROVADO'}`); process.exit(fail ? 1 : 0); };

// ── gravações ──
const FIXTURE = join(RAIZ, 'web/command-box/fixtures/volta-sozinha-2026-10-31');
const PASTA = process.env.P1_VOLTAS_31_10 || FIXTURE;
const DIR = existsSync(join(PASTA, 'fonte')) ? join(PASTA, 'fonte') : PASTA;
const EXT = DIR === PASTA ? '.json.gz' : '.json';
const arquivos = existsSync(DIR) ? readdirSync(DIR).filter(f => f.endsWith(EXT)).sort() : [];
if (arquivos.length !== 3 || !existsSync(join(PASTA, 'numeros.json'))) {
  t(`gravações reais de 31/10 (${PASTA}: numeros.json + 3 gravações ${EXT}; achei ${arquivos.length})`, false);
  fim();
}
console.log(`  (gravações: ${EXT === '.json.gz' ? 'cópia compacta do git' : 'inteiras'} — ${DIR})`);
const ler = f => { const b = readFileSync(join(DIR, f)); return JSON.parse(EXT === '.json.gz' ? gunzipSync(b).toString('utf8') : b.toString('utf8')); };
const N = JSON.parse(readFileSync(join(PASTA, 'numeros.json'), 'utf8'));
const G = arquivos.map(f => { const linhas = ler(f); return { id: f.slice(0, -EXT.length), linhas, am: VS.amostrasDasPartes(linhas) }; });
// o MESMO dado no relógio do notebook: sem o quadro bruto (é o que a conta fazia até o item 3)
const semQuadroAm = am => am.map(a => { if (!a || !('RawHex' in a)) return a; const { RawHex, ...b } = a; return b; });
const semQuadroLinhas = linhas => linhas.map(r => (Array.isArray(r.amostras) ? { ...r, amostras: semQuadroAm(r.amostras) } : r));

// ── decodificador PRÓPRIO da prova (independente do módulo): payload @6, ano@4 mês@6 dia@7 h@8 min@9 s@10 val@11 nano@16 ──
function utcIndependente(hex) {
  if (typeof hex !== 'string' || hex.length < 52) return null;
  const b = Uint8Array.from(hex.slice(0, 52).match(/../g).map(x => parseInt(x, 16)));
  if (b[0] !== 0xb5 || b[1] !== 0x62) return null;
  const dv = new DataView(b.buffer), o = 6;
  if ((dv.getUint8(o + 11) & 7) !== 7) return null;
  const ms = Date.UTC(dv.getUint16(o + 4, true), dv.getUint8(o + 6) - 1, dv.getUint8(o + 7), dv.getUint8(o + 8), dv.getUint8(o + 9), dv.getUint8(o + 10));
  return ms + Math.round(dv.getInt32(o + 16, true) / 1e6);
}

// ── 1) data/hora do quadro ──
const gpsDe = am => am.filter(a => a && a.Tipo === 'gps');
let nQuadros = 0, iguais = 0, difsMod = [];
for (const g of G) for (const a of gpsDe(g.am)) {
  if (!a.RawHex) continue;
  nQuadros++;
  const u = H.utcDoRawHex(a.RawHex), v = utcIndependente(a.RawHex);
  if (u != null && u === v) iguais++; else if (difsMod.length < 3) difsMod.push({ Seq: a.Seq, modulo: u, prova: v });
}
t(`quadro: a hora UTC do módulo = a do decodificador da prova em todos os ${nQuadros} quadros`, nQuadros > 30000 && iguais === nQuadros, JSON.stringify(difsMod));
const g2 = G.find(g => g.id.includes('14-19-34'));
const q8722 = g2 && g2.am.find(a => a.Seq === 8722), q8971 = g2 && g2.am.find(a => a.Seq === 8971);
// valores da conta python independente da F3 (PLANO.md, «RETOMADA 1106-0139»; mesmos quadros da fixture C# QuadrosReais3110.cs)
t('quadro: Seq 8722 e 8971 da saída 14-19-34 = 1793456723720 e 1793456733680 (conta python da F3)',
  q8722 && q8971 && H.utcDoRawHex(q8722.RawHex) === 1793456723720 && H.utcDoRawHex(q8971.RawHex) === 1793456733680);
const hx = q8722 ? q8722.RawHex : '';
const trocaByte = (s, i, v) => s.slice(0, i * 2) + v.toString(16).padStart(2, '0') + s.slice(i * 2 + 2);
t('CONTROLE quadro: validade 0 → sem hora', H.utcDoRawHex(trocaByte(hx, 6 + 11, 0)) === null);
t('CONTROLE quadro: cabeçalho errado → sem hora', H.utcDoRawHex(trocaByte(hx, 0, 0xb4)) === null);
t('CONTROLE quadro: quadro curto → sem hora', H.utcDoRawHex(hx.slice(0, 50)) === null);
t('CONTROLE quadro: 30 de fevereiro → sem hora', H.utcDoRawHex(trocaByte(trocaByte(hx, 6 + 6, 2), 6 + 7, 30)) === null);
// byte @22 (achado 7 do revisor): confirmação disponível (bit 5) exige data E hora confirmadas (bits 6-7)
let n22 = 0, conf22 = 0;
for (const g of G) for (const a of gpsDe(g.am)) if (a.RawHex) { n22++; if ((parseInt(a.RawHex.substr((6 + 22) * 2, 2), 16) & 0xe0) === 0xe0) conf22++; }
t(`quadro @22: dado real de 31/10 tem confirmação disponível + data e hora confirmadas em ${conf22} de ${n22}`, n22 > 30000 && conf22 === n22);
t('CONTROLE quadro @22: confirmação disponível sem nada confirmado (0x20) → sem hora', H.utcDoRawHex(trocaByte(hx, 6 + 22, 0x20)) === null);
t('CONTROLE quadro @22: só a data confirmada (0x60) → sem hora', H.utcDoRawHex(trocaByte(hx, 6 + 22, 0x60)) === null);
t('CONTROLE quadro @22: só a hora confirmada (0xA0) → sem hora', H.utcDoRawHex(trocaByte(hx, 6 + 22, 0xa0)) === null);
t('quadro @22: sem confirmação disponível (0x00) → vale a validade @11', H.utcDoRawHex(trocaByte(hx, 6 + 22, 0x00)) === 1793456723720);
t('quadro @22: controle 0xEA e 0xFA → hora do quadro', H.utcDoRawHex(trocaByte(hx, 6 + 22, 0xea)) === 1793456723720 && H.utcDoRawHex(trocaByte(hx, 6 + 22, 0xfa)) === 1793456723720);
t('CONTROLE quadro: curto, falta o @22 → sem hora', H.utcDoRawHex(hx.slice(0, (6 + 22) * 2)) === null);

// ── 2) picos de velocidade ponto a ponto (definição da medição item3-medir-hora-gps.py: pares seguidos por Seq, >30 km/h,
//        dist/dt × velocidade média do aparelho erra > 20 km/h ou dt ≤ 0) ──
const R = 6371008.8, rad = x => x * Math.PI / 180;
const distM = (a, b) => { const la1 = rad(a.lat), la2 = rad(b.lat); return R * Math.hypot((rad(b.lng) - rad(a.lng)) * Math.cos((la1 + la2) / 2), la2 - la1); };
function picos(am, horaDe) {
  const p = gpsDe(am).filter(a => a.RawHex && utcIndependente(a.RawHex) != null).sort((x, y) => x.Seq - y.Seq)
    .map(a => ({ t: horaDe(a), lat: a.Dados.lat, lng: a.Dados.lon, kmh: a.Dados.kmh }));
  let e = 0;
  for (let i = 1; i < p.length; i++) {
    const a = p[i - 1], b = p[i];
    if (!(b.kmh > 30)) continue;
    const dt = (b.t - a.t) / 1000;
    if (dt <= 0) { e++; continue; }
    if (Math.abs(distM(a, b) / dt * 3.6 - (a.kmh + b.kmh) / 2) > 20) e++;
  }
  return e;
}
const picoGps = G.map(g => { const rel = H.relogioDaGravacao(g.am); return picos(g.am, a => H.horaDaLinha(a, rel)); });
const picoNb = G.map(g => picos(g.am, a => a.TWall));
// a medição python de 06/11 (item3-medicao-hora-gps-3110.json) deu 0+0+5 pela UTC e 2.996+14.124+6.718 = 23.838 pelo TWall
t(`picos pela hora do GPS ≤ 5 nas 3 saídas (deu ${picoGps.join('+')}; medição python 0+0+5)`, picoGps.reduce((s, x) => s + x, 0) <= 5);
t(`CONTROLE picos: pelo relógio do notebook = 23.838 (deu ${picoNb.join('+')}; medição python 2.996+14.124+6.718)`,
  picoNb.reduce((s, x) => s + x, 0) === 23838);

// ── 3) o que a página da volta e o replay usam (pontosDaGravacao) ──
const pontosGps = G.map(g => PV.pontosDaGravacao(g.am));
const pontosNb = G.map(g => PV.pontosDaGravacao(semQuadroAm(g.am)));
const picosPontos = ps => ps.reduce((n, p) => { for (let i = 1; i < p.length; i++) { const a = p[i - 1], b = p[i]; if (!(b.kmh > 30)) continue; const dt = (b.t - a.t) / 1000; if (dt <= 0 || Math.abs(distM(a, b) / dt * 3.6 - (a.kmh + b.kmh) / 2) > 20) n++; } return n; }, 0);
const ppG = picosPontos(pontosGps), ppN = picosPontos(pontosNb);
t(`página/replay: pontos na hora do GPS, ≤ 5 pares com pico (deu ${ppG})`, ppG <= 5);
t(`CONTROLE página/replay: mesmos pontos sem o quadro = relógio do notebook, milhares de picos (deu ${ppN})`, ppN > 20000);
t('página/replay: ponto com quadro sai na hora do quadro (1º ponto da saída 14-19-34)',
  (() => { const a = gpsDe(g2.am).find(x => x.RawHex); return pontosGps[1].some(p => p.t === utcIndependente(a.RawHex) && p.lat === a.Dados.lat); })());

// ── 4) trechos × velocidade Doppler (régua que não depende de relógio) ──
function tempoDoppler(p, i0, i1) { let s = 0; for (let i = i0; i < i1; i++) { const v = ((p[i].kmh || 0) + (p[i + 1].kmh || 0)) / 7.2; if (v > 1) s += distM(p[i], p[i + 1]) / v; } return s; }
// Tolerância por trecho (07/11/2026, obra pista única): a Doppler (Σ distância ÷ velocidade) tem viés PRÓPRIO por pedaço de pista
// (tremor da posição soma distância): no trecho 3 mediu −0,47% na pista antiga (−0,090 s) e −0,69% na nova (−0,104 s), sempre o
// mesmo sinal. O tempo oficial é diferença de dois carimbos de hora do GPS (25 Hz), exato. Régua = 0,1 s OU 1% do trecho, o maior.
const TOL_TRECHO = s => Math.max(0.1, 0.01 * s);
function trechosContraDoppler(amDe) {
  const lista = [], porK = {};
  for (const g of G) {
    const am = amDe(g.am), pts = PV.pontosDaGravacao(am), pv = PV.montarPaginaVolta(am);
    const idx = x => { let lo = 0, hi = pts.length - 1; while (lo < hi) { const m = (lo + hi) >> 1; if (pts[m].t < x) lo = m + 1; else hi = m; } return lo; };
    const boxN = (() => { const r = VS.processarGravacao(g.id, g.linhas === undefined ? [] : (amDe === semQuadroAm ? semQuadroLinhas(g.linhas) : g.linhas)); return r.pacote ? (r.pacote.voltas.find(v => v.entradaBox) || {}).n : null; })();
    for (const v of pv.voltas) (v.trechos || []).forEach((tr, k) => {
      if (tr.inicioT == null || tr.fimT == null) return;
      const dop = tempoDoppler(pts, idx(tr.inicioT), idx(tr.fimT));
      lista.push({ g: g.id.slice(18, 26), n: v.n, k: k + 1, rel: tr.tempoS, dop: +dop.toFixed(3), dif: +(tr.tempoS - dop).toFixed(3) });
      if (!v.descarte && !(v.n === boxN && k >= 12)) (porK[k] ||= []).push({ rel: tr.tempoS, dop });   // regra do box da análise
    });
  }
  const ks = Object.keys(porK);
  const ideal = c => ks.reduce((s, k) => s + Math.min(...porK[k].map(x => x[c])), 0);
  return { lista, maxAbs: Math.max(...lista.map(x => Math.abs(x.dif))), acima100: lista.filter(x => Math.abs(x.dif) > 0.1).length,
    acimaTol: lista.filter(x => Math.abs(x.dif) > TOL_TRECHO(x.rel)).length,
    idealRel: ideal('rel'), idealDop: ideal('dop'), nK: ks.length };
}
const TG = trechosContraDoppler(a => a), TN = trechosContraDoppler(semQuadroAm);
t(`trechos: ${TG.lista.length} trechos pela hora do GPS batem com a Doppler (máx ${TG.maxAbs.toFixed(3)} s; acima de 0,1 s ou 1% do trecho: ${TG.acimaTol})`,
  TG.lista.length >= 70 && TG.acimaTol === 0);
t(`CONTROLE trechos: pelo relógio do notebook erram (máx ${TN.maxAbs.toFixed(3)} s; acima de 0,1 s ou 1% do trecho: ${TN.acimaTol})`, TN.acimaTol >= 3 && TN.maxAbs > 0.5);
t(`volta ideal pela hora do GPS perto da Doppler (${TG.idealRel.toFixed(3)} × ${TG.idealDop.toFixed(3)} s, ≤ 0,3 s)`,
  TG.nK === 15 && Math.abs(TG.idealRel - TG.idealDop) <= 0.3);
t(`CONTROLE ideal: pelo relógio do notebook fica longe (${TN.idealRel.toFixed(3)} × ${TN.idealDop.toFixed(3)} s, > 1 s)`, Math.abs(TN.idealRel - TN.idealDop) > 1);

// ── 5) voltas da análise de 31/10 (tempo de volta quase não depende do relógio) ──
const res = G.map(g => VS.processarGravacao(g.id, g.linhas));
const voltas = res.flatMap(r => (r.pacote ? r.pacote.voltas : []));
const nAnalise = N.voltas.length;
const casadas = N.voltas.map(([rot, , tempo, , , box]) => ({ rot, tempo, box, v: voltas.find(v => Math.abs(v.tempoS - tempo) <= 0.05) }));
t(`voltas: as ${nAnalise} voltas da análise saem pela hora do GPS, cada uma a ≤ 0,05 s`, voltas.length === nAnalise && casadas.every(c => c.v),
  JSON.stringify(casadas.map(c => [c.rot, c.tempo, c.v && c.v.tempoS])));
t('voltas: a que entrou no box é a mesma da análise', casadas.every(c => c.v && !!c.v.entradaBox === !!c.box));
t('conta da nuvem: gravação diz que contou pela hora do GPS', res.every(r => r.relogio === 'gps'), res.map(r => r.relogio).join());

// ── 6) relógio do notebook 5 dias e 4 horas atrás (como em 05/11) ──
const ATRAS = (5 * 24 + 4) * 3600e3;
const atrasar = linhas => linhas.map(r => {
  if (r.parte === 0 && r.sessao_meta) { const m = { ...r.sessao_meta }; for (const k of ['t_ini_wall', 't_fim_wall', 'started_at']) if (typeof m[k] === 'number') m[k] -= ATRAS; return { ...r, sessao_meta: m }; }
  return Array.isArray(r.amostras) ? { ...r, amostras: r.amostras.map(a => (a && typeof a.TWall === 'number' ? { ...a, TWall: a.TWall - ATRAS } : a)) } : r;
});
const resAtras = G.map(g => VS.processarGravacao(g.id, atrasar(g.linhas)));
t('relógio do notebook 5 d atrás: dia, início e voltas IGUAIS aos da gravação com o relógio certo',
  resAtras.every((r, i) => r.dia === '2026-10-31' && r.inicioMs === res[i].inicioMs && JSON.stringify(r.pacote.voltas) === JSON.stringify(res[i].pacote.voltas)),
  resAtras.map(r => r.dia).join());
const resAtrasNb = G.map(g => VS.processarGravacao(g.id, semQuadroLinhas(atrasar(g.linhas))));
t('CONTROLE 5 d atrás: sem o quadro a gravação cai em 26/10 (a data errada que não casava com a sessão do app)',
  resAtrasNb.every(r => r.dia === '2026-10-26'), resAtrasNb.map(r => r.dia).join());
t('início da saída = hora do 1º quadro (não a do notebook)',
  (() => { const a = G[0].am[0]; return a.Tipo === 'gps' && res[0].inicioMs === utcIndependente(a.RawHex) && res[0].inicioMs !== a.TWall; })());

// ── 7) gravação NOVA (formato do gravador do item 3, montado com quadros reais) ──
const D = 446400490;                  // diferença notebook→GPS do teste C# (notebook 5 d 4 h atrás + 490 ms)
const reais = gpsDe(g2.am).filter(a => a.RawHex).slice(0, 50);
const ev = (seq, tw, fonte, dif) => ({ Seq: seq, Tipo: 'evento', TWall: tw, Dados: { nome: 'relogio', dados: { fonte, diferencaMs: dif, fixesPelaUtc: 0 } } });
const u0 = utcIndependente(reais[0].RawHex);
const nova = [ev(1, u0 - D - 3000, 'notebook', null), { Seq: 2, Tipo: 't4000', TWall: u0 - D - 2000, Dados: { rpm: 900 } },
  ev(3, u0 - 5, 'gps', D), ...reais.map((a, i) => ({ ...a, Seq: 4 + i, TWall: utcIndependente(a.RawHex) })),
  { Seq: 60, Tipo: 't4000', TWall: u0 + 2500, Dados: { rpm: 5000 } }];
const relN = H.relogioDaGravacao(nova);
t('gravação nova: época nova, fonte gps, diferença do evento', relN.epoca === 'nova' && relN.fonte === 'gps' && relN.difMs === D && relN.seqGps === 3, JSON.stringify(relN));
t('gravação nova: motor de antes do 1º quadro (relógio do notebook) vai para a hora do GPS', H.horaDaLinha(nova[1], relN) === u0 - 2000);
t('gravação nova: ponto e motor depois do evento gps ficam como gravados', H.horaDaLinha(nova[3], relN) === u0 && H.horaDaLinha(nova[nova.length - 1], relN) === u0 + 2500);
const novaJaGps = [ev(1, u0 - 5, 'gps', D), { Seq: 2, Tipo: 't4000', TWall: u0 - 2, Dados: {} }];
t('CONTROLE gravação nova: abriu já na hora do GPS → nada se soma', H.horaDaLinha(novaJaGps[1], H.relogioDaGravacao(novaJaGps)) === u0 - 2);
const antigaSemQuadro = [{ Seq: 1, Tipo: 'gps', TWall: 1000, Dados: { lat: 1, lon: 1 } }];
t('CONTROLE gravação sem quadro e sem evento: relógio do notebook, nada se soma',
  (() => { const r = H.relogioDaGravacao(antigaSemQuadro); return r.fonte === 'notebook' && r.difMs === null && H.horaDaLinha(antigaSemQuadro[0], r) === 1000; })());

// ── 8) vídeo do replay (gravado no relógio do notebook) ──
const relG2 = H.relogioDaGravacao(g2.am);
// a medição python de 06/11 deu TWall − UTC = −473,4 ms (mediana) nesta saída → diferença notebook→GPS ≈ +473
t(`replay: diferença notebook→GPS da saída 14-19-34 = mediana medida (${relG2.difMs} ms; python −473,4 → +473)`, Math.abs(relG2.difMs - 473.4) <= 2);
const vids = RT.videosNaHoraDoGps([{ nome: 'v-t1793456700000.webm', inicioT: 1793456700000 }], relG2);
t('replay: vídeo vai para a hora do GPS (início + diferença)', vids[0].inicioT === 1793456700000 + relG2.difMs && vids[0].nome === 'v-t1793456700000.webm');
t('CONTROLE replay: sem diferença conhecida o vídeo fica como está', RT.videosNaHoraDoGps([{ nome: 'x', inicioT: 5 }], H.relogioDaGravacao(antigaSemQuadro))[0].inicioT === 5);
const rep = await RT.carregarSessaoReplay('qualquer', { baixarSessao: async () => g2.am });
t('replay: carregarSessaoReplay devolve os pontos na hora do GPS e o relógio da gravação',
  rep.relogio && rep.relogio.difMs === relG2.difMs && rep.pontos.length === pontosGps[1].length && rep.pontos[0].t === pontosGps[1][0].t);

// ── 9) pacote da função da nuvem = a mesma conta, também na hora do GPS ──
const BUNDLE = join(RAIZ, 'supabase/functions/volta-sozinha/cerebro.bundle.mjs');
const VSB = (await import(pathToFileURL(BUNDLE).href)).default;
t('pacote da função dá o MESMO resultado da casa da conta, na hora do GPS, nas 3 gravações',
  G.every((g, i) => JSON.stringify(VSB.processarGravacao(g.id, g.linhas)) === JSON.stringify(res[i])));

// ── 10) grafo nascido da fonte: todo arquivo do site que lê o carimbo da gravação passa pela casa da hora ──
const lerTxt = p => readFileSync(join(RAIZ, p), 'utf8');
const semComentario = s => s.replace(/\/\*[\s\S]*?\*\//g, '').replace(/(^|[^:])\/\/.*$/gm, '$1');
function jsDe(dir) { const out = []; for (const e of readdirSync(join(RAIZ, dir), { withFileTypes: true })) {
  const p = dir + '/' + e.name; if (e.isDirectory()) { if (!/node_modules|fixtures/.test(e.name)) out.push(...jsDe(p)); } else if (/\.m?js$/.test(e.name)) out.push(p); } return out; }
const leitores = [...jsDe('web'), ...jsDe('src')].filter(p => /\bTWall\b/.test(semComentario(lerTxt(p))));
const fora = leitores.filter(p => !p.endsWith('/hora-do-gps.js'));
t(`grafo: só a casa da hora lê o TWall da gravação no site (achados: ${leitores.join(', ') || 'nenhum'})`,
  leitores.length >= 1 && fora.length === 0, 'fora da casa: ' + fora.join(', '));
for (const p of ['web/command-box/cerebro/cerebro-pagina-volta.js', 'web/command-box/cerebro/volta-sozinha.js', 'web/command-box/replay-tv.js'])
  t(`grafo: ${p.split('/').pop()} usa hora-do-gps.js`, /from '\.\/(cerebro\/)?hora-do-gps\.js'/.test(lerTxt(p)));
t('CONTROLE grafo: a régua acha leitor de TWall fora da casa', /\bTWall\b/.test(semComentario('const t = l.TWall; // x')) && !/\bTWall\b/.test(semComentario('// l.TWall só no comentário')));

fim();
