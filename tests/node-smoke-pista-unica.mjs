// node-smoke-pista-unica.mjs — CATRACA da PISTA ÚNICA (Flávio, 07/11/2026): "ponto de entrada, ponto de saída, ápice,
// tudo tem que estar num componente só, que todas as telas consultam" e "vamos fixar o ponto de entrada. mas ele precisa
// ser antes do ponto de frenagem".
// Casa única: _design-reference/BARRAS-BRASILIA-FLAVIO-APROVADO-2026-05-27.json (CASA_PISTA de tools/gerar-entradas-pista.mjs).
// Offline, só leitura. A lista do que conferir nasce da FONTE (a casa, a versão anterior citada na "origem" dela, a árvore
// de arquivos do git e as gravações da fixture), nunca de nomes de curva digitados aqui.
//
// (A) VARREDURA — toda cópia do cadastro no repositório (git ls-files -co, fora .claude-exec) cai numa classe; o resto REPROVA:
//     detector 1 = "peça" da casa ou da versão anterior: linha inteira (os 4 números de a/b) ou o par do ápice;
//     detector 2 = metade ou mais dos nomes de curva da casa + 4 coordenadas dentro do retângulo da pista, com 5+ casas
//                  decimais (precisão de ponto de cadastro; ponto sintético redondo de teste, como -15.77, não conta).
//     Classes: casa · cópia idêntica (md5 da casa) · GERADA (tem TODAS as peças da casa e nenhuma entrada antiga) · histórico
//     (versions/, _history/, docs/_archive/) · migration superada (a de número maior manda na nuvem) · dado medido ·
//     DÍVIDA conhecida (BASELINE que só encolhe: dívida que sumiu REPROVA "tire da baseline").
//     Arquivo novo com peça da pista fora dessas classes REPROVA ("cópia nova da pista fora da casa").
//     PONTO CEGO declarado: cópia SEM coordenada (fração do traçado, x/y de SVG, raio do ápice) não aparece nos detectores;
//     as conhecidas estão na BASELINE pelo texto que as prova (DIVIDAS_SEM_COORDENADA).
// (B) A ENTRADA NAS VOLTAS (todas as gravações .json.gz da fixture de 31/10), com o mesmo cérebro e a mesma medida da TV:
//     R1 o corte da volta fecha e toda curva de freada da casa aparece nele;
//     R2 em toda volta medida a freada começa ≥ RECUO_M depois da entrada (entrada antes da frenagem); curva sem nenhuma
//        freada medida em nenhuma gravação REPROVA (fail-closed);
//     R3 nenhuma passagem perdida: a linha nova é cruzada em todo lugar onde a anterior era (caminhoCruzaLinha do carro);
//     R4 só a entrada mudou desde a versão anterior (saída, ápice, nome, id, ordem iguais);
//     R5 a entrada só RECUA: o início de cada curva no traçado (de) nunca anda para depois do que era.
// (C) CONTROLES (resultado oposto obrigatório): a versão anterior reprova R2; a casa é achada pela varredura; uma cópia
//     sintética da casa num arquivo novo reprova; uma gerada sem uma peça reprova; uma dívida que sumiu reprova.
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { execFileSync } from 'node:child_process';
import { CASA_PISTA, RECUO_M, lerGravacao, medirFreadas } from '../tools/gerar-entradas-pista.mjs';
import { TIPO_POR_CURVA } from '../web/command-box/tipos-curva-brasilia.js';
import { caminhoCruzaLinha } from '../web/cockpit/trecho-detector.js';

const RAIZ = new URL('../', import.meta.url).pathname;
let ok = 0, fail = 0;
const t = (nome, cond, extra) => { if (cond) { ok++; console.log('  ok ', nome); } else { fail++; console.log('  FAIL', nome, extra ?? ''); } };
const ler = (p) => readFileSync(RAIZ + p, 'utf8');
const md5 = (b) => createHash('md5').update(b).digest('hex');

// ───────────────────────── fonte ─────────────────────────
const casaBruta = readFileSync(RAIZ + CASA_PISTA);
const casaJson = JSON.parse(casaBruta.toString('utf8'));
const casa = casaJson.trechos;
const refCaminho = (String(casaJson.origem || '').match(/versão anterior:\s*(\S+\.json)/) || [])[1];
t('fonte: a casa cita na "origem" a versão anterior guardada (a corrente de versões não se perde)', !!refCaminho, casaJson.origem);
const ref = refCaminho ? JSON.parse(ler(refCaminho)).trechos : [];
t('fonte: casa e versão anterior têm o mesmo conjunto de curvas (id)', casa.length > 0 && casa.length === ref.length
  && casa.every(c => ref.some(r => r.id === c.id)), `${casa.length} × ${ref.length}`);

// ─────────────────────── (A) varredura ───────────────────────
const norm = (s) => String(Number(s));
const numsLinha = (l) => [l.a.lat, l.a.lng, l.b.lat, l.b.lng].map(norm);
const PECAS = [];
for (const c of casa) PECAS.push(
  { id: 'entrada ' + c.nome, tipo: 'entrada', n: numsLinha(c.entrada_line_gps) },
  { id: 'saida ' + c.nome, tipo: 'saida', n: numsLinha(c.saida_line_gps) },
  { id: 'apice ' + c.nome, tipo: 'apice', n: [c.apice_gps.lat, c.apice_gps.lng].map(norm) });
for (const r of ref) {
  const c = casa.find(x => x.id === r.id);
  if (c && JSON.stringify(c.entrada_line_gps) !== JSON.stringify(r.entrada_line_gps))
    PECAS.push({ id: 'entrada ANTIGA ' + r.nome, tipo: 'antiga', n: numsLinha(r.entrada_line_gps) });
}
const NOMES = casa.map(c => c.nome);
const MIN_NOMES = Math.ceil(NOMES.length / 2);
const lats = casa.flatMap(c => [c.entrada_line_gps.a.lat, c.entrada_line_gps.b.lat, c.saida_line_gps.a.lat, c.saida_line_gps.b.lat, c.apice_gps.lat]);
const lngs = casa.flatMap(c => [c.entrada_line_gps.a.lng, c.entrada_line_gps.b.lng, c.saida_line_gps.a.lng, c.saida_line_gps.b.lng, c.apice_gps.lng]);
const BOX = { la0: Math.min(...lats) - 0.005, la1: Math.max(...lats) + 0.005, lo0: Math.min(...lngs) - 0.005, lo1: Math.max(...lngs) + 0.005 };

/** Lê um texto e diz o que ele tem da pista. Pura (os controles chamam com texto sintético). */
export function examinar(texto) {
  const nums = texto.match(/-?\d+\.\d+/g) || [];
  const toks = new Set(nums.map(norm));
  const pecas = PECAS.filter(p => p.n.every(x => toks.has(x))).map(p => p);
  const nomes = NOMES.filter(n => texto.includes(n));
  let coords = 0;   // só coordenada com precisão de ponto de cadastro (5+ casas, ~1 m); -15.77 de teste sintético não conta
  for (const x of nums) { const v = +x; if (/\.\d{5,}$/.test(norm(x)) && ((v >= BOX.la0 && v <= BOX.la1) || (v >= BOX.lo0 && v <= BOX.lo1))) coords++; }
  return { pecas, nomes: nomes.length, coords, achado: pecas.length > 0 || (nomes.length >= MIN_NOMES && coords >= 4) };
}

// Classes declaradas (cada uma é conferida nos dois sentidos: listada e não achada também REPROVA).
const GERADAS = {
  'web/command-box/trechos-brasilia.js': { gerador: 'tools/gerar-trechos-brasilia.mjs' },
  'supabase/functions/volta-sozinha/cerebro.bundle.mjs': { gerador: 'tools/gerar-bundle-volta-sozinha.mjs' },
  // só os ápices (pecas): reserva do cockpit web e do mockup comparar-voltas; era dívida até 07/11 (ápices de 27/05)
  'web/cockpit/apices-semente-brasilia.js': { gerador: 'tools/gerar-trechos-brasilia.mjs', pecas: ['apice'] },
  // nome e ORDEM DA VOLTA das curvas para o seed do iPhone e o seed web (5ª peça, painel p1fast-semente-iphone-1359)
  'src/domain/curvas-da-casa-brasilia.js': { gerador: 'tools/gerar-trechos-brasilia.mjs' },
  'ios/p1fast-core/Sources/P1FastCore/CurvasDaCasaBrasilia.swift': { gerador: 'tools/gerar-trechos-brasilia.mjs' },
  // só no ramo da TV (tv-box-aovivo); quando chegarem aqui, valem as mesmas regras
  'ios/p1fast-tv/Resources/cerebro-tv.js': { gerador: 'ios/p1fast-tv/tools/empacotar-cerebro.mjs', opcional: true },
  'ios/p1fast-ios/Resources/Cockpit/web/command-box/trechos-brasilia.js': { gerador: 'cópia de web/command-box/trechos-brasilia.js', opcional: true },
};
const HISTORICO = ['_design-reference/versions/', '_design-reference/_history/', 'docs/_archive/'];
const DADO_MEDIDO = {   // GPS/passagens gravados na pista: coincidem com a casa porque o ápice saiu deles, não o contrário
  'ios/p1fast-ios/Resources/Cockpit/passagens-bubi-brasilia.v1.json': 'passagens medidas por curva',
  'web/command-box/fixtures/passagens-bubi-brasilia.v1.json': 'passagens medidas por curva',
  'relatorios/_passagens-bubi-ORIGINAL-snapshot-2026-06-14.json': 'passagens medidas (foto de 14/06)',
  'relatorios/passagens-bubi-reetiquetadas-2026-06-14.json': 'passagens medidas re-etiquetadas (14/06)',
};
const BASELINE_DIVIDAS = {   // SÓ ENCOLHE: consertou → tire daqui (a catraca reprova enquanto a linha ficar)
  // (07/11: os PONTOS de 28/05, o SQL avulso e o editor visual foram para _design-reference/_history/pista-2026-05-28/;
  //  o re-etiquetador offline passou a ler a casa)
};
// A nuvem (track_segments) é escrita por migration: a de número MAIOR que tem a pista é a que vale lá; as outras são histórico.
// Enquanto a vigente não tiver a casa (entrada e saída de todas as curvas, nenhuma entrada antiga) é dívida desta chave:
const DIVIDA_NUVEM = 'NUVEM track_segments';
// 07/11: dívida da nuvem RESOLVIDA pela 0058 (gerada da casa por tools/gerar-migration-pista-nuvem.mjs) — saiu da BASELINE.
const TEXTO_DIVIDA_NUVEM = 'migration vigente da pista ainda com a entrada de 27/05 — sai com a migration nova (pacote de produção)';
const DIVIDAS_SEM_COORDENADA = [   // ponto cego dos detectores: a prova é o texto da cópia
  { arquivo: '_design-reference/mockup-command-box-vista-piloto.html', marca: 'var CURVES = [', o: 'CURVES do mockup da TV (frações à mão)' },
  // 07/11: nome e ordem das curvas já saem da casa (curvas-da-casa-brasilia.*); sobra o DESENHO (x/y/t/ápice da "volta 5", parcial)
  { arquivo: 'ios/p1fast-core/Sources/P1FastCore/SeedBrasilia.swift', marca: 'apex: (', o: 'Seed do iPhone (desenho x/y/t/ápice da "volta 5"; nome e ordem já da casa)' },
  { arquivo: 'src/domain/seed-tracks.js', marca: 'apexReference: { x: 145, y: 645 }', o: 'seed-tracks (desenho x/y/t/ápice da "volta 5"; nome e ordem já da casa)' },
  { arquivo: 'ios/p1fast-ios/Resources/Cockpit/cockpit-app-replay.html', marca: 'const RAIO = 40, SAIR = 60;', o: 'backup do replay do iPhone (obra do giro 24–30/06; nenhuma tela abre — preservado, não mexer)' },
];

const ehMigration = (f) => /^supabase\/migrations\/\d+_.*\.sql$/.test(f);
const numMigration = (f) => Number(f.split('/').pop().split('_')[0]);
const PECAS_CASA = PECAS.filter(p => p.tipo !== 'antiga');
const PECAS_NUVEM = PECAS.filter(p => p.tipo === 'entrada' || p.tipo === 'saida');

/** Julga a varredura. achados: Map caminho → {md5, exame}. existe(caminho) diz se o arquivo está na árvore. Pura. */
export function julgar(achados, existe) {
  const falhas = [], relato = [];
  const md5Casa = md5(casaBruta);
  const dividasVistas = new Set();
  const migs = [...achados.keys()].filter(ehMigration).sort((a, b) => numMigration(a) - numMigration(b));
  const vigente = migs[migs.length - 1];
  for (const [f, { md5: h, exame: e }] of achados) {
    const ids = e.pecas.map(p => p.id), antigas = e.pecas.filter(p => p.tipo === 'antiga');
    if (f === CASA_PISTA) { relato.push(`casa: ${f}`); continue; }
    if (h === md5Casa) { relato.push(`cópia idêntica: ${f}`); continue; }
    if (GERADAS[f]) {
      const deve = GERADAS[f].pecas ? PECAS_CASA.filter(p => GERADAS[f].pecas.includes(p.tipo)) : PECAS_CASA;
      const falta = deve.filter(p => !ids.includes(p.id)).map(p => p.id);
      if (falta.length || antigas.length) falhas.push(`GERADA desatualizada ${f} (rode ${GERADAS[f].gerador}): falta ${falta.join(', ') || '—'}; antiga ${antigas.map(p => p.id).join(', ') || '—'}`);
      else relato.push(`gerada em dia: ${f} (${deve.length} peças${GERADAS[f].pecas ? ' ' + GERADAS[f].pecas.join('/') : ''}, nenhuma antiga)`);
      continue;
    }
    if (HISTORICO.some(p => f.startsWith(p))) { relato.push(`histórico: ${f}`); continue; }
    if (ehMigration(f)) {
      if (f !== vigente) { relato.push(`migration superada: ${f}`); continue; }
      const falta = PECAS_NUVEM.filter(p => !ids.includes(p.id));
      if (falta.length || antigas.length) { dividasVistas.add(DIVIDA_NUVEM); relato.push(`DÍVIDA ${DIVIDA_NUVEM}: ${f} (${antigas.length} entradas antigas, faltam ${falta.length})`);
        if (!BASELINE_DIVIDAS[DIVIDA_NUVEM]) falhas.push(`NUVEM desatualizada: a migration vigente ${f} não tem a pista da casa (${antigas.length} entradas antigas, faltam ${falta.length}) — rode node tools/gerar-migration-pista-nuvem.mjs`); }
      else relato.push(`migration vigente em dia: ${f}`);
      continue;
    }
    if (DADO_MEDIDO[f]) { relato.push(`dado medido: ${f}`); continue; }
    if (BASELINE_DIVIDAS[f]) { dividasVistas.add(f); relato.push(`DÍVIDA conhecida: ${f} — ${BASELINE_DIVIDAS[f]}`); continue; }
    falhas.push(`cópia nova da pista fora da casa: ${f} (${ids.join(', ') || `${e.nomes} nomes de curva + ${e.coords} coordenadas`}) — leia de ${CASA_PISTA} ou gere a partir dela`);
  }
  if (!achados.has(CASA_PISTA)) falhas.push(`a casa ${CASA_PISTA} NÃO foi achada pela varredura (detector cego)`);
  for (const [f, g] of Object.entries(GERADAS)) if (!achados.has(f) && (existe(f) || !g.opcional)) falhas.push(`GERADA ${f} sem nenhuma peça da casa (ou sumiu): rode ${g.gerador}`);
  for (const f of Object.keys(DADO_MEDIDO)) if (!achados.has(f)) falhas.push(`dado medido ${f} não aparece mais na varredura: tire da lista DADO_MEDIDO`);
  for (const f of Object.keys(BASELINE_DIVIDAS)) if (!dividasVistas.has(f)) falhas.push(`dívida resolvida: tire "${f}" da BASELINE_DIVIDAS`);
  return { falhas, relato };
}

function varrerArvore() {
  const arqs = execFileSync('git', ['ls-files', '-co', '--exclude-standard', '-z'], { cwd: RAIZ }).toString().split('\0')
    .filter(f => f && !f.startsWith('.claude-exec/'));
  const achados = new Map();
  let lidos = 0;
  for (const f of arqs) {
    let b;
    try { if (statSync(RAIZ + f).size > 30e6) continue; b = readFileSync(RAIZ + f); } catch { continue; }
    if (b.includes(0)) continue;   // binário
    lidos++;
    const e = examinar(b.toString('utf8'));
    if (e.achado) achados.set(f, { md5: md5(b), exame: e });
  }
  return { achados, lidos, total: arqs.length };
}

console.log('(A) varredura das cópias da pista');
const { achados, lidos, total } = varrerArvore();
const existe = (f) => { try { statSync(RAIZ + f); return true; } catch { return false; } };
const J = julgar(achados, existe);
for (const r of J.relato) console.log('     · ' + r);
console.log(`     (${lidos} arquivos de texto lidos de ${total}; ${achados.size} com peça da pista)`);
t(`varredura: toda cópia da pista está numa classe conhecida e toda gerada está em dia (${achados.size} achadas)`, J.falhas.length === 0, '\n   - ' + J.falhas.join('\n   - '));
for (const d of DIVIDAS_SEM_COORDENADA) {
  const segue = existe(d.arquivo) && ler(d.arquivo).includes(d.marca);
  t(`dívida sem coordenada ainda presente (senão tire da lista): ${d.o} — ${d.arquivo}`, segue, `marca "${d.marca}" não está mais lá`);
}

// controles da varredura
t('controle: a casa é achada pelo detector 1 com todas as peças', achados.has(CASA_PISTA)
  && PECAS_CASA.every(p => achados.get(CASA_PISTA).exame.pecas.some(x => x.id === p.id)));
const comSintetico = (f, texto) => { const m = new Map(achados); m.set(f, { md5: md5(texto), exame: examinar(texto) }); return julgar(m, existe).falhas; };
const sint1 = comSintetico('web/tela-nova/minha-pista.js', 'export const P = ' + JSON.stringify(casa[2]) + ';');
t('controle: cópia sintética de UMA curva da casa num arquivo novo → reprova "cópia nova"', sint1.some(x => x.includes('cópia nova') && x.includes('minha-pista.js')), sint1.join(' | '));
const sint2 = comSintetico('web/tela-nova/apices.js', 'const A = {' + NOMES.slice(0, MIN_NOMES).map((n, i) => `"${n}": [${BOX.la0 + 0.001 * (i + 1)}, ${BOX.lo0 + 0.001}]`).join(', ') + '};');
t('controle: detector 2 (nomes + coordenadas próprias, sem número da casa) → reprova "cópia nova"', sint2.some(x => x.includes('cópia nova') && x.includes('apices.js')), sint2.join(' | '));
const gerada = 'web/command-box/trechos-brasilia.js';
const semUma = (() => { const m = new Map(achados); const g = m.get(gerada); if (!g) return ['(gerada não achada)'];
  m.set(gerada, { md5: 'x', exame: { ...g.exame, pecas: g.exame.pecas.filter(p => p.tipo !== 'apice' || p !== g.exame.pecas.find(q => q.tipo === 'apice')) } }); return julgar(m, existe).falhas; })();
t('controle: gerada sem um ápice → reprova "GERADA desatualizada"', semUma.some(x => x.includes('GERADA desatualizada') && x.includes(gerada)), semUma.join(' | '));
const geradaApices = 'web/cockpit/apices-semente-brasilia.js';
const apicesSemUm = (() => { const m = new Map(achados); const g = m.get(geradaApices); if (!g) return ['(gerada de ápices não achada)'];
  const fora = g.exame.pecas.find(p => p.tipo === 'apice');
  m.set(geradaApices, { md5: 'z', exame: { ...g.exame, pecas: g.exame.pecas.filter(p => p !== fora) } }); return julgar(m, existe).falhas; })();
t('controle: gerada só de ápices sem um ápice → reprova "GERADA desatualizada"', apicesSemUm.some(x => x.includes('GERADA desatualizada') && x.includes(geradaApices)), apicesSemUm.join(' | '));
const apicesComAntiga = (() => { const m = new Map(achados); m.set(geradaApices, { md5: 'w', exame: examinar(ler(geradaApices) + '\n' + JSON.stringify(ref)) }); return julgar(m, existe).falhas; })();
t('controle: gerada de ápices com uma entrada antiga dentro → reprova "GERADA desatualizada"', apicesComAntiga.some(x => x.includes('GERADA desatualizada') && x.includes(geradaApices) && x.includes('ANTIGA')), apicesComAntiga.join(' | '));
const dividaControle = 'web/tela-fantasma/pista-velha.json';   // dívida sintética: listada na baseline e ausente da árvore
const semDivida = (() => { BASELINE_DIVIDAS[dividaControle] = 'controle'; try { return julgar(new Map(achados), existe).falhas; } finally { delete BASELINE_DIVIDAS[dividaControle]; } })();
t('controle: dívida que some da varredura → reprova "tire da BASELINE"', semDivida.some(x => x.includes('dívida resolvida') && x.includes(dividaControle)), semDivida.join(' | '));
const nuvemEmDia = (() => { BASELINE_DIVIDAS[DIVIDA_NUVEM] = TEXTO_DIVIDA_NUVEM; try { const m = new Map(achados); m.set('supabase/migrations/9999_pista_unica.sql', { md5: 'y', exame: examinar(JSON.stringify(casa)) }); return julgar(m, existe).falhas; } finally { delete BASELINE_DIVIDAS[DIVIDA_NUVEM]; } })();
// controle: migration nova com a entrada ANTIGA de 27/05 volta a ser dívida (a vigente manda) → reprova sem estar na BASELINE
const nuvemVelha = (() => { const m = new Map(achados); m.set('supabase/migrations/9999_pista_velha.sql', { md5: 'z', exame: examinar(readFileSync(RAIZ + 'supabase/migrations/0030_barras_aprovadas_flavio.sql', 'utf8')) }); return julgar(m, existe).falhas; })();
t('controle: migration nova com a entrada de 27/05 → a nuvem volta a reprovar', nuvemVelha.some(x => x.includes('dívida') || x.includes('NUVEM') || x.includes('9999_pista_velha')), nuvemVelha.join(' | '));
t('controle: migration nova com a casa → dívida da nuvem resolvida pede "tire da BASELINE"', nuvemEmDia.some(x => x.includes('dívida resolvida') && x.includes(DIVIDA_NUVEM)), nuvemEmDia.join(' | '));

// ─────────────────────── (B) a entrada nas voltas ───────────────────────
console.log('(B) a entrada nas voltas gravadas');
const PASTA_GRAV = 'web/command-box/fixtures/volta-sozinha-2026-10-31/';
const gravacoes = readdirSync(RAIZ + PASTA_GRAV).filter(f => f.endsWith('.json.gz')).sort();
t('gravações: a fixture tem gravação de sessão', gravacoes.length > 0, PASTA_GRAV);
const canais = gravacoes.map(g => lerGravacao(RAIZ + PASTA_GRAV + g));
const curvasFreada = casa.filter(c => TIPO_POR_CURVA[c.nome] !== 'SF');
t('fonte: todo nome da casa tem tipo de curva definido', casa.every(c => TIPO_POR_CURVA[c.nome]), casa.filter(c => !TIPO_POR_CURVA[c.nome]).map(c => c.nome).join(', '));

/** R1+R2 de um cadastro: devolve as falhas. */
function r1r2(cadastro) {
  const M = medirFreadas(canais, cadastro), f = [], linhas = [];
  if (M.erro) f.push('R1 o corte da volta não fecha: ' + M.erro);
  for (const c of cadastro.filter(x => TIPO_POR_CURVA[x.nome] !== 'SF')) {
    const pc = M.porCurva[c.nome];
    if (!pc) { f.push(`R1 ${c.nome}: curva de freada da casa NÃO aparece no corte da volta`); continue; }
    const med = pc.voltas.filter(v => v.pisouM != null);
    if (!med.length) f.push(`R2 ${c.nome}: nenhuma freada medida em nenhuma gravação (sem prova de que a entrada está antes)`);
    for (const v of med) if (v.pisouM < RECUO_M) f.push(`R2 ${c.nome} ${gravacoes[v.g]} v${v.n}: freada a ${v.pisouM} m da entrada (precisa ≥ ${RECUO_M})`);
    linhas.push(`${c.nome}: de=${pc.de.toFixed(4)} · freada mais cedo ${med.length ? Math.min(...med.map(v => v.pisouM)) + ' m' : '—'} (${med.length} voltas medidas)`);
  }
  return { falhas: f, linhas, M };
}
const novo = r1r2(casa);
for (const l of novo.linhas) console.log('     · ' + l);
console.log(`     (voltas: ${novo.M.voltas.map(({ g, v }) => gravacoes[g].slice(7, 26) + ' v' + v.n + ' ' + v.tempoS + 's').join(' · ')})`);
t(`R1+R2 casa: corte fecha, ${curvasFreada.length} curvas de freada, toda freada medida começa ≥ ${RECUO_M} m depois da entrada`, novo.falhas.length === 0, '\n   - ' + novo.falhas.join('\n   - '));
const antigo = r1r2(ref);
t(`controle R2: a versão anterior (${refCaminho}) tem freada antes de ${RECUO_M} m → reprova`, antigo.falhas.some(x => x.startsWith('R2 ')), antigo.falhas.length + ' falhas');

// R3 nenhuma passagem perdida (mesma regra de cruzamento do carro)
const ondeNaSessao = (g, tw) => {
  const vs = novo.M.voltas.filter(x => x.g === g).map(x => x.v);
  const v = vs.find(v => tw >= v.inicioT && tw < v.fimT);
  return v ? 'v' + v.n : (!vs.length ? 'sem volta' : (tw < vs[0].inicioT ? 'box' : 'fim'));
};
const cruzamentos = (linha) => {
  const o = [];
  canais.forEach((canal, g) => { for (let i = 1; i < canal.length; i++) if (caminhoCruzaLinha(canal[i - 1], canal[i], linha.a, linha.b)) o.push(gravacoes[g].slice(7, 26) + ' ' + ondeNaSessao(g, canal[i].tWall)); });
  return o;
};
const perdidasDe = (a, b) => { const resto = [...b]; return a.filter(x => { const i = resto.indexOf(x); if (i < 0) return true; resto.splice(i, 1); return false; }); };
const r3 = [], aMais = [];
for (const c of casa) {
  const r = ref.find(x => x.id === c.id);
  const cN = cruzamentos(c.entrada_line_gps), cR = cruzamentos(r.entrada_line_gps);
  const perdidas = perdidasDe(cR, cN);
  if (!cN.length || perdidas.length) r3.push(`R3 ${c.nome}: ${cN.length ? 'passagem PERDIDA: ' + perdidas.join(', ') : 'a linha nova não é cruzada nenhuma vez'}`);
  const mais = perdidasDe(cN, cR);
  if (mais.length) aMais.push(`${c.nome}: ${mais.join(', ')}`);
}
if (aMais.length) console.log('     · passagem a MAIS na linha nova (ganho): ' + aMais.join(' | '));
t('R3 nenhuma passagem perdida: a linha nova é cruzada em todo lugar onde a anterior era', r3.length === 0, '\n   - ' + r3.join('\n   - '));

// R4 só a entrada mudou desde a versão anterior
// 07/11 17h09: o Flávio remarcou os ápices no editor (web/editor-pista/apices.html, painel p1fast-apice-certo-1613) — o ápice
// pode mudar, mas SÓ pelo editor: apices_origem carimbado, apice_gps = 1º da lista e cópia ANTES-APICES guardada (R4b).
const CAMPOS_FIXOS = ['id', 'ordem', 'nome', 'saida_line_gps'];
const r4 = casa.flatMap(c => { const r = ref.find(x => x.id === c.id); return CAMPOS_FIXOS.filter(k => JSON.stringify(c[k]) !== JSON.stringify(r[k])).map(k => c.nome + '.' + k); });
t('R4 só a entrada mudou desde a versão anterior (saída, nome, id, ordem iguais; ápice = R4b)', r4.length === 0, r4.join(', '));
const apiceMudouSemEditor = (cs, refs) => cs.filter(c => { const r = refs.find(x => x.id === c.id);
  if (JSON.stringify(c.apice_gps) === JSON.stringify(r.apice_gps)) return false;
  return !(/editor de ápices/.test(c.apices_origem || '') && Array.isArray(c.apices_gps) && c.apices_gps.length
    && JSON.stringify(c.apices_gps[0]) === JSON.stringify(c.apice_gps)); }).map(c => c.nome);
const copiasApices = readdirSync('_design-reference/versions').filter(f => /^BARRAS-BRASILIA-ANTES-APICES-\d{8}-\d{6}\.json$/.test(f));
const apiceMudou = casa.some(c => JSON.stringify(c.apice_gps) !== JSON.stringify(ref.find(x => x.id === c.id).apice_gps));
t('R4b ápice só muda pelo editor (carimbo, 1º da lista) e com cópia de antes guardada', apiceMudouSemEditor(casa, ref).length === 0
  && (!apiceMudou || copiasApices.length > 0), [apiceMudouSemEditor(casa, ref), copiasApices.length]);
{ const mexida = JSON.parse(JSON.stringify(casa)); mexida[0].apice_gps = { lat: mexida[0].apice_gps.lat + 1e-4, lng: mexida[0].apice_gps.lng };
  t('controle R4b: ápice mexido fora do editor (≠ 1º da lista) → reprova', apiceMudouSemEditor(mexida, ref).length === 1); }

// R5 a entrada só RECUA no traçado
const deDe = (M) => Object.fromEntries(Object.entries(M.porCurva).map(([n, c]) => [n, c.de]));
const dN = deDe(novo.M), dR = deDe(antigo.M);
const r5 = curvasFreada.filter(c => !(dN[c.nome] <= dR[c.nome] + 1e-9)).map(c => `${c.nome} de ${dR[c.nome]} → ${dN[c.nome]}`);
console.log('     · início no traçado (de) antes → agora: ' + curvasFreada.map(c => `${c.nome} ${dR[c.nome]?.toFixed(4)}→${dN[c.nome]?.toFixed(4)}`).join(' · '));
t('R5 a entrada só recua: nenhuma curva começa depois do que começava na versão anterior', r5.length === 0 && curvasFreada.every(c => Number.isFinite(dN[c.nome])), r5.join(', '));

console.log(`\nPLACAR: ${ok}/${ok + fail}`);
if (fail) { console.log(`RESULTADO: REPROVADO (${fail} falha${fail > 1 ? 's' : ''})`); process.exit(1); }
console.log('RESULTADO: APROVADO');
