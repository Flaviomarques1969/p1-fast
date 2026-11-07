// node-smoke-tv-sessao-nova.mjs — ERRO 5 da TV (07/11/2026): «sessão nova» é regra ÚNICA do cérebro.
//
// A TV fica ligada (P1FastTVApp.swift) e nunca recomeçava: ligada de ontem, mediria hoje contra a melhor de ontem.
// Regra (criarVigiaSessao, web/command-box/cerebro/cerebro-gps-tv.js): o 1º ponto de um DIA DA PISTA (fuso de Brasília)
// diferente do último ponto visto abre sessão nova; buraco no MESMO dia não (a TV mede contra a melhor volta DO DIA,
// decisão do Flávio 07/11). O app da Apple TV é provado em ios/p1fast-tv/tools/provar-cerebro.mjs (comportamento, com
// controle de pacote sem a regra). Aqui: a regra em si, a conta do dia ser UMA só (volta-sozinha.js usa a do cérebro) e
// a TV do navegador perguntar ao MESMO vigia antes de dar o ponto ao cérebro. Toda régua tem controle que morde.

import { readFileSync } from 'node:fs';
import { criarVigiaSessao, diaDaPista, FUSO_PISTA } from '../web/command-box/cerebro/cerebro-gps-tv.js';
import { diaDe, FUSO } from '../web/command-box/cerebro/volta-sozinha.js';

let ok = 0, fail = 0;
const t = (nome, cond, extra) => {
  if (cond) { ok++; console.log('  ok  ', nome); } else { fail++; console.log('  FALHA', nome, extra ?? ''); }
};
const br = (iso) => Date.parse(iso + '-03:00');   // horário de Brasília → ms

// 1. o dia da pista (fuso de Brasília, sem horário de verão desde 2019)
t('dia: 23h30 de Brasília (02h30 UTC do dia seguinte) ainda é o mesmo dia', diaDaPista(Date.parse('2026-11-01T02:30:00Z')) === '2026-10-31');
t('dia: 00h00 de Brasília (03h00 UTC) já é o dia seguinte', diaDaPista(Date.parse('2026-11-01T03:00:00Z')) === '2026-11-01');
t('dia: sem instante → null (não decide nada)', diaDaPista(undefined) === null && diaDaPista(NaN) === null && diaDaPista('x') === null);

// 2. UMA conta do dia: volta-sozinha.js (função da nuvem) usa a do cérebro — mesmo fuso, mesmo resultado, sem 2ª fórmula
{
  let iguais = 0, total = 0;
  for (let ms = Date.parse('2026-10-30T00:00:00Z'); ms < Date.parse('2026-11-03T00:00:00Z'); ms += 37 * 60_000) {
    total++; if (diaDe(ms) === diaDaPista(ms)) iguais++;
  }
  t('casa única: diaDe (volta-sozinha) = diaDaPista (cérebro) em ' + total + ' instantes de 4 dias', iguais === total, iguais + '/' + total);
  t('casa única: o fuso da volta-sozinha é o do cérebro', FUSO === FUSO_PISTA && FUSO_PISTA === 'America/Sao_Paulo');
  const vs = readFileSync(new URL('../web/command-box/cerebro/volta-sozinha.js', import.meta.url), 'utf8');
  t('casa única: volta-sozinha.js não tem fórmula de dia própria (sem Intl.DateTimeFormat)', !/Intl\.DateTimeFormat/.test(vs));
  t('controle: a régua acha a fórmula quando ela existe', /Intl\.DateTimeFormat/.test(vs + "\nnew Intl.DateTimeFormat('en-CA')"));
}

// 3. o vigia
{
  const v = criarVigiaSessao();
  t('vigia: 1º ponto não é sessão nova (o cérebro já nasce vazio)', v.ponto({ tWall: br('2026-10-31T09:00:00') }) === false);
  t('vigia: 6 h depois, mesmo dia (almoço) → não recomeça', v.ponto({ tWall: br('2026-10-31T15:00:00') }) === false);
  t('vigia: ponto sem tWall não decide nem muda o dia', v.ponto({}) === false && v.estado().dia === '2026-10-31');
  t('vigia: 23h50 do mesmo dia → não recomeça', v.ponto({ tWall: br('2026-10-31T23:50:00') }) === false);
  t('vigia: 00h10 do dia seguinte → SESSÃO NOVA', v.ponto({ tWall: br('2026-11-01T00:10:00') }) === true);
  t('vigia: o ponto seguinte do mesmo dia novo não recomeça de novo', v.ponto({ tWall: br('2026-11-01T00:10:01') }) === false);
  t('vigia: estado diz o dia e quantas vezes recomeçou', v.estado().dia === '2026-11-01' && v.estado().recomecos === 1, JSON.stringify(v.estado()));
  // controle: uma regra pelo dia UTC erraria aqui — 21h30 de Brasília já é outro dia em UTC
  const u = criarVigiaSessao();
  u.ponto({ tWall: br('2026-10-31T20:00:00') });
  const r = u.ponto({ tWall: br('2026-10-31T21:30:00') });
  const diaUtc = (ms) => new Date(ms).toISOString().slice(0, 10);
  t('vigia: 20h00 → 21h30 de Brasília é o mesmo dia (não recomeça)', r === false);
  t('controle: pelo dia UTC esses 2 pontos seriam dias diferentes (a régua de fuso morde)',
    diaUtc(br('2026-10-31T20:00:00')) !== diaUtc(br('2026-10-31T21:30:00')));
}

// 4. a TV do navegador pergunta ao MESMO vigia (mockup = TV do navegador; régua de texto, com controle)
{
  const M = readFileSync(new URL('../_design-reference/mockup-command-box-vista-piloto.html', import.meta.url), 'utf8');
  const regua = (m) => {
    const imp = /import \{[^}]*\bcriarVigiaSessao\b[^}]*\} from '\/web\/command-box\/cerebro\/cerebro-gps-tv\.js'/.test(m);
    // o mockup tem 3 onGpsPoint (orquestrador ~8447, cérebro da TV, selo ~9999): o do cérebro é o que vem logo após o vigia
    const iv0 = m.indexOf('var vigia = criarVigiaSessao();');
    const i = iv0 < 0 ? -1 : m.indexOf('cb.onGpsPoint(function(p){', iv0), corpo = i < 0 ? '' : m.slice(i, i + 400);
    const iv = corpo.indexOf('vigia.ponto(p)'), ic = corpo.indexOf('cerebro.feedGps(p)');
    const ordem = iv >= 0 && ic > iv && /vigia\.ponto\(p\)\)\{\s*cerebro = novoCerebro\(\)/.test(corpo);
    const criou = /var vigia = criarVigiaSessao\(\);/.test(m);
    const conferir = (alvo) => { const k = m.indexOf(alvo); return k > 0 && m.slice(Math.max(0, k - 120), k).includes('conferirSessao();'); };
    const visoes = conferir('var F = freadas.ler(') && conferir('var M = pacoteMotor(snap, leitor.estado()') && conferir('leitor.amostra(s, Date.now())');
    const recomeca = /function conferirSessao\(\)\{[\s\S]{0,200}freadas = criarFreadasDaSessao\(\); leitor = criarLeitorMotor\(\);/.test(m);
    return { imp, ordem, criou, visoes, recomeca };
  };
  const r = regua(M);
  t('navegador: importa criarVigiaSessao do cérebro (nenhuma regra própria)', r.imp);
  t('navegador: cria o vigia no ao vivo', r.criou);
  t('navegador: pergunta ao vigia ANTES de dar o ponto ao cérebro e recomeça o cérebro', r.ordem);
  t('navegador: as visões (freadas e motor) conferem a sessão antes de ler', r.visoes);
  t('navegador: sessão nova recomeça freadas e motor das visões', r.recomeca);
  const sem = regua(M.replace('if(vigia.ponto(p)){ cerebro = novoCerebro();', 'if(false){ cerebro = novoCerebro();'));
  t('controle: ponto dado ao cérebro sem perguntar ao vigia → REPROVA', !sem.ordem);
  const semVis = regua(M.replace('conferirSessao();\n      var M = pacoteMotor', 'var M = pacoteMotor'));
  t('controle: visão do motor sem conferir a sessão → REPROVA', !semVis.visoes);
}

console.log(`\ntv-sessao-nova: ${ok} ok / ${fail} fail`);
process.exit(fail ? 1 : 0);
