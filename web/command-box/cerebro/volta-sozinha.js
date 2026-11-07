// ============================================================================
// VOLTA SOZINHA — item 1 do plano aprovado pelo Flávio em 31/10/2026 (painel p1fast-ideias-positivas-1840):
// "pouco depois de o carro parar, o app do celular avisa: tempo de cada volta, volta ideal e onde perdeu —
// sem ninguém abrir e escolher a sessão".
//
// Casa ÚNICA destas contas (docs/CONTRATO_DADOS.md §2 e §6 — é o "consumidor da nuvem" do arquivo durável).
// Módulo PURO: as partes da gravação (linhas de sessao_dumps) entram, o resultado sai. Não fala com a nuvem,
// não toca DOM. Quem lê e grava no banco é a função supabase/functions/volta-sozinha (só encanamento).
//
// De onde vem cada coisa:
//  - volta, setores e trechos: a MESMA peça da página da volta (cerebro-pagina-volta.js → cerebro-gps-tv.js);
//    aqui nada recorta volta de novo;
//  - voltas que não valem (regra do Flávio no cérebro da TV: aquecimento, resfriamento, parada no box): vêm
//    marcadas pelo cérebro em `descarte`;
//  - VOLTA QUE TERMINOU NO BOX (achado de 31/10, análise voltas-bubi-20261031/numeros.json: "volta 4 da manhã
//    entrou no box ... fica fora da comparação; ideal sem os 3 últimos trechos da volta 4"): a última volta
//    fechada cujo carro PARA antes de andar RESFRIA_FRAC de volta depois da linha. O cérebro da TV só marca
//    'resfriamento' com 20 s parado (PARADA_S); em 31/10 a gravação acabou 10 s depois de o carro parar, e o
//    caminho pelo box (100 m mais curto) entrou na ideal como trecho "mais rápido" (154,124 em vez de 154,942).
//    A volta fica fora da melhor volta e, na ideal, só saem os trechos do fim que fogem das outras voltas.
//  - casamento gravação → sessão do app: pelo TIME do carro e pelo horário (a sessão que o app criou em 31/10
//    tem carro vazio — casar por carro, como o painel ao vivo faz, não acha nada). Sem sessão = não grava volta.
// ============================================================================

import { montarPaginaVolta } from './cerebro-pagina-volta.js';
import { relogioDaGravacao, horaDaLinha, doNotebookParaGps } from './hora-do-gps.js';
import { PARADO_KMH, RESFRIA_FRAC, FUSO_PISTA, diaDaPista } from './cerebro-gps-tv.js';
import { M_POR_GRAU_LAT, mPorGrauLng } from '../../../src/domain/geo.js';

// /2 (31/10/2026, 2ª etapa do item 1): cada volta grava ONDE PERDEU para a volta ideal da SESSÃO do app (ondePerdeu) e o
// resumo da sessão (sessaoResumo); as voltas das outras gravações da mesma sessão são reescritas quando a ideal muda.
// /3 (06/11/2026, item 3 da fila da arquitetura, «relógio do GPS em tudo»): a conta corre na hora do PRÓPRIO GPS
// (hora-do-gps.js) e a sessão do app é escolhida pelo início do GPS (migration 0057) — os números mudam de propósito
// (melhor, ideal, tempos e início das voltas); o carimbo separa as voltas novas das gravadas pela /2.
// /4 (07/11/2026, junção da pista única c92730f74): o cérebro da TV passa a contar a parada quando a TRANSMISSÃO ACABA
// com o carro parado, e a volta que terminou no box vem marcada descarte «resfriamento» em vez de null no pacote; o
// texto do app não muda («entrou no box» vence em motivoInvalida). Em 31/10 só a volta 4 da manhã muda; tempos,
// melhor e ideal iguais (reprocessado 07/11 18:11 UTC, conferido no banco).
export const VERSAO = 'volta-sozinha/4';
/** Única pista com linha de chegada e trechos cadastrados no cérebro (marco 0031 + trechos-brasilia.js). */
export const PISTA_BRASILIA_ID = 'e8335412-3312-54fe-b634-db2d02c7fa81';
/** Time que o uploader do notebook carimba quando não sabe o time de verdade (não é time de ninguém). */
export const TIME_PADRAO_UPLOADER = '00000000-0000-4000-9000-000000000001';
/** Sessão do app vale para gravações que começam até estas horas depois dela (mesmo corte do painel ao vivo). */
export const JANELA_SESSAO_H = 12;
/** Volta que o painel ao vivo já gravou: mesmo início, com esta folga. */
export const MESMA_VOLTA_MS = 2000;
/** Volta que terminou no box: trecho do fim que foge mais que isto da mediana das outras voltas sai da ideal. */
export const DESVIO_TRECHO_BOX = 0.08;
/** Fuso do dia da pista — a casa é o cérebro (cerebro-gps-tv.js, FUSO_PISTA; erro 5, 07/11). */
export const FUSO = FUSO_PISTA;

const r3 = v => Math.round(v * 1000) / 1000;
const num = v => (typeof v === 'number' && Number.isFinite(v) ? v : null);
function distM(a, b) {
  const kLat = M_POR_GRAU_LAT, kLng = mPorGrauLng(a.lat);
  return Math.hypot((b.lat - a.lat) * kLat, (b.lng - a.lng) * kLng);
}
function mediana(xs) {
  const s = xs.filter(x => x != null).sort((a, b) => a - b);
  if (!s.length) return null;
  const m = s.length >> 1;
  return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2;
}
/** Igualdade de valor sem depender da ordem das chaves (o banco devolve jsonb com as chaves em outra ordem). */
function canon(v) {
  if (Array.isArray(v)) return v.map(canon);
  if (v && typeof v === 'object') return Object.keys(v).sort().reduce((o, k) => { if (v[k] !== undefined) o[k] = canon(v[k]); return o; }, {});
  return v === undefined ? null : v;
}
const igual = (a, b) => JSON.stringify(canon(a)) === JSON.stringify(canon(b));
function json(v) {
  if (typeof v !== 'string') return v;
  try { return JSON.parse(v); } catch { return null; }
}

/** Dia da pista (AAAA-MM-DD, fuso de Brasília) de um instante em ms — a MESMA conta do cérebro da TV (diaDaPista). */
export function diaDe(ms) { return diaDaPista(num(ms)); }

/**
 * Confere se a gravação chegou inteira: partes 0..total-1, cada uma uma vez, todas com o mesmo total.
 * O uploader não marca o fim no banco e a retomada reenvia faltantes — a última parte que chega não é sinal.
 */
export function conferirPartes(linhas) {
  const rows = (linhas || []).filter(r => r && Number.isInteger(r.parte));
  const totais = [...new Set(rows.map(r => r.total))];
  const total = totais.length === 1 && Number.isInteger(totais[0]) ? totais[0] : null;
  const vistas = new Set(rows.map(r => r.parte));
  const faltando = [];
  if (total != null) for (let p = 0; p < total; p++) if (!vistas.has(p)) faltando.push(p);
  const p0 = rows.find(r => r.parte === 0);
  const meta = p0 ? json(p0.sessao_meta) : null;
  const completa = total != null && total >= 1 && faltando.length === 0 && vistas.size === total && !!meta;
  const motivo = completa ? null
    : total == null ? (totais.length > 1 ? 'partes com total diferente' : 'sem partes')
      : !meta ? 'sem a parte 0 (metadados)'
        : faltando.length ? 'faltam ' + faltando.length + ' de ' + total + ' partes' : 'partes a mais';
  return { completa, total, recebidas: vistas.size, faltando, meta, motivo };
}

/** Amostras de todas as partes (1..N), na ordem em que o notebook gravou. */
export function amostrasDasPartes(linhas) {
  const out = [];
  for (const r of [...(linhas || [])].sort((a, b) => a.parte - b.parte)) {
    if (!r || r.parte === 0) continue;
    const a = json(r.amostras);
    if (Array.isArray(a)) for (const x of a) out.push(x);
  }
  const temSeq = out.length && out.every(x => x && Number.isFinite(x.Seq));
  if (temSeq) out.sort((a, b) => a.Seq - b.Seq);
  return out;
}

/**
 * Sessão do app à qual a gravação pertence. Regra (decisão técnica 31/10, mesma ideia do voltas-persister):
 * do time do carro, começou ANTES da gravação e no máximo JANELA_SESSAO_H horas antes, não estava fechada
 * quando a gravação começou, sem carro ou com o mesmo carro. Preferência: mesmo carro; depois, a mais recente.
 * Sem candidata = null (não se inventa sessão).
 */
export function escolherSessaoDoApp({ inicioMs, carroId, timeId }, candidatas) {
  if (num(inicioMs) == null || !timeId) return null;
  const ok = [];
  for (const s of candidatas || []) {
    if (!s || !s.id || s.time_id !== timeId) continue;
    if (s.carro_id != null && s.carro_id !== carroId) continue;
    const ini = Date.parse(s.data_inicio ?? s.created_at);
    if (!Number.isFinite(ini) || ini > inicioMs || ini < inicioMs - JANELA_SESSAO_H * 3600e3) continue;
    if (s.data_fim != null) {
      const fim = Date.parse(s.data_fim);
      if (Number.isFinite(fim) && fim < inicioMs) continue;
    }
    ok.push({ s, ini, mesmoCarro: s.carro_id === carroId });
  }
  ok.sort((a, b) => (b.mesmoCarro - a.mesmoCarro) || (b.ini - a.ini));
  return ok.length ? ok[0].s : null;
}

/** Distância andada da chegada (fimT) até o carro parar (abaixo de PARADO_KMH). null = não parou na gravação. */
function metrosAteParar(pontos, desdeT) {
  let d = 0, ant = null;
  for (const p of pontos) {
    if (p.t <= desdeT) continue;
    if (ant) d += distM(ant, p);
    if (p.kmh != null && p.kmh < PARADO_KMH) return d;
    ant = p;
  }
  return null;
}

/** Volta do pacote da página → volta enxuta que vai para a nuvem (sem perfil nem rastro). */
function voltaEnxuta(v, entradaBox) {
  return {
    n: v.n, inicioT: v.inicioT ?? null, fimT: v.fimT ?? null, tempoS: v.tempoS, setoresS: v.setoresS || null,
    distM: v.distM ?? null, kmhMax: v.kmhMax ?? null, kmhMin: v.kmhMin ?? null,
    descarte: v.descarte || null, entradaBox: !!entradaBox,
    trechos: Array.isArray(v.trechos) ? v.trechos.map(t => ({ tempoS: t.tempoS, kmhMin: t.kmhMin ?? null })) : null,
  };
}

/**
 * Gravação inteira (linhas de sessao_dumps de UM sessao_id) → resultado da saída.
 * status: 'pronta' | 'incompleta' | 'pista-sem-cadastro'.
 */
export function processarGravacao(gravacao, linhas) {
  const partes = conferirPartes(linhas);
  const base = { gravacao, versao: VERSAO, partes: { total: partes.total, recebidas: partes.recebidas, motivo: partes.motivo } };
  if (!partes.completa) return { ...base, status: 'incompleta' };
  const meta = partes.meta;
  const amostras = amostrasDasPartes(linhas);
  // item 3 (06/11): início, fim e dia no relógio do PRÓPRIO GPS (hora-do-gps.js). O meta do enviador traz o
  // TWall da 1ª e da última linha — com o relógio do Windows 5 d atrás (05/11), a data saía errada e a
  // gravação não casava com a sessão do app. Hora da 1ª/última linha corrigida; sem linha, meta + diferença.
  const rel = relogioDaGravacao(amostras);
  const horas = amostras.map(a => num(horaDaLinha(a, rel))).filter(t => t != null);
  const inicioMs = horas.length ? horas[0] : doNotebookParaGps(num(meta.t_ini_wall) ?? num(meta.started_at), rel);
  const fimMs = horas.length ? horas[horas.length - 1] : doNotebookParaGps(num(meta.t_fim_wall), rel);
  const info = { carroId: meta.carro_id || null, trackId: meta.track_id || null, timeGravado: meta.time_id || null,
    inicioMs, fimMs, dia: diaDe(inicioMs), relogio: rel.fonte };
  if (info.trackId !== PISTA_BRASILIA_ID) return { ...base, ...info, status: 'pista-sem-cadastro' };

  // a MESMA conta da página da volta — e os voltas com inicioT/fimT/descarte que ela ainda não repassa
  const pv = montarPaginaVolta(amostras);
  const pontos = (() => { const o = []; for (const a of amostras) {
    const d = a && (a.Dados || a); const t = num(horaDaLinha(a, rel));
    const lat = num(d && d.lat), lng = num(d && (d.lng ?? d.lon));
    if (t != null && lat != null && lng != null) o.push({ t, lat, lng, kmh: num(d.kmh) });
  } return o.sort((x, y) => x.t - y.t); })();

  const ultima = pv.voltas.length ? pv.voltas[pv.voltas.length - 1] : null;
  let boxN = null;
  if (ultima && num(ultima.fimT) != null) {
    const m = metrosAteParar(pontos, ultima.fimT);
    if (m != null && m < RESFRIA_FRAC * (ultima.distM || 0)) boxN = ultima.n;
  }
  const voltas = pv.voltas.map(v => voltaEnxuta(v, v.n === boxN));
  const lista = (pv.trechos && pv.trechos.lista) || [];
  const pacote = {
    versao: VERSAO, gravacao, dia: info.dia, inicioMs, fimMs: info.fimMs,
    duracaoS: pv.sessao.duracaoS, nPontos: pv.sessao.nPontos, kmhMax: pv.sessao.kmhMax, avisoKmh: pv.sessao.avisoKmh,
    trechosNomes: lista.map(t => t.nome),
    voltas,
  };
  return { ...base, ...info, status: 'pronta', pacote, saida: resumoDoDia([pacote]) };
}

/** Motivo (texto do app) de a volta não valer para a melhor volta. null = vale. */
export function motivoInvalida(v) {
  if (v.entradaBox) return 'entrou no box';
  if (v.descarte === 'aquecimento') return 'volta de aquecimento';
  if (v.descarte === 'resfriamento') return 'volta de resfriamento';
  if (v.descarte === 'parada') return 'parou no box durante a volta';
  return v.descarte ? String(v.descarte) : null;
}

/**
 * Resumo do dia (ou de uma saída só): melhor volta, volta ideal = soma do melhor tempo de cada trecho, e onde a
 * melhor volta perdeu para a ideal. Voltas com descarte ficam fora; a volta que terminou no box entra na ideal
 * só com os trechos de antes do box (os do fim que fogem da mediana das outras voltas saem; sem outras voltas
 * para comparar, sai a volta inteira).
 * @param {object[]} pacotes  pacotes das gravações (processarGravacao().pacote), de um carro, num dia
 */
export function resumoDoDia(pacotes) {
  const lista = [];
  for (const p of pacotes || []) for (const v of (p && p.voltas) || []) lista.push({ g: p.gravacao, v, nomes: p.trechosNomes || [] });
  lista.sort((a, b) => (a.v.inicioT ?? 0) - (b.v.inicioT ?? 0));
  const nomes = (lista.find(x => x.nomes.length) || { nomes: [] }).nomes;
  const nT = nomes.length;
  const valem = lista.filter(x => !motivoInvalida(x.v));
  const melhor = valem.reduce((m, x) => (m == null || x.v.tempoS < m.v.tempoS ? x : m), null);

  // trechos que entram na ideal, por volta
  const comTrechos = x => Array.isArray(x.v.trechos) && x.v.trechos.length === nT && nT > 0;
  const refs = valem.filter(comTrechos);
  const foraDaIdeal = [];
  const elegiveis = [];
  for (const x of lista) {
    if (!comTrechos(x) || (x.v.descarte && !x.v.entradaBox)) continue;
    let ate = nT;                                   // trechos 0..ate-1 entram
    if (x.v.entradaBox) {
      if (!refs.length) ate = 0;
      else {
        for (let i = nT - 1; i >= 0; i--) {
          const med = mediana(refs.map(r => r.v.trechos[i].tempoS));
          if (med == null || Math.abs(x.v.trechos[i].tempoS / med - 1) > DESVIO_TRECHO_BOX) ate = i; else break;
        }
      }
      if (ate < nT) foraDaIdeal.push({ gravacao: x.g, n: x.v.n, deTrecho: ate + 1, nomes: nomes.slice(ate) });
    }
    if (ate > 0) elegiveis.push({ ...x, ate });
  }
  const melhorTrecho = nomes.map((nome, i) => {
    let m = null;
    for (const x of elegiveis) {
      if (i >= x.ate) continue;
      const t = x.v.trechos[i].tempoS;
      if (num(t) != null && (m == null || t < m.tempoS)) m = { i: i + 1, nome, tempoS: t, gravacao: x.g, n: x.v.n, inicioT: x.v.inicioT };
    }
    return m || { i: i + 1, nome, tempoS: null };
  });
  const idealS = nT && melhorTrecho.every(t => t.tempoS != null) ? r3(melhorTrecho.reduce((s, t) => s + t.tempoS, 0)) : null;
  let perdasDaMelhor = [];
  if (melhor && comTrechos(melhor) && idealS != null) {
    perdasDaMelhor = melhorTrecho.map((t, i) => ({ i: i + 1, nome: t.nome, difS: r3(melhor.v.trechos[i].tempoS - t.tempoS),
      quemFez: { gravacao: t.gravacao, n: t.n } }))
      .filter(t => t.difS > 0).sort((a, b) => b.difS - a.difS).slice(0, 3);
  }
  return {
    nVoltas: lista.length,
    nValem: valem.length,
    voltas: lista.map(x => ({ gravacao: x.g, n: x.v.n, inicioT: x.v.inicioT, tempoS: x.v.tempoS, motivo: motivoInvalida(x.v) })),
    melhor: melhor ? { gravacao: melhor.g, n: melhor.v.n, inicioT: melhor.v.inicioT, tempoS: melhor.v.tempoS } : null,
    idealS,
    ganhoIdealS: melhor && idealS != null ? r3(melhor.v.tempoS - idealS) : null,
    melhorTrecho,
    perdasDaMelhor,
    foraDaIdeal,
  };
}

/** Quantos trechos entram no "onde perdeu" de cada volta (os de maior perda). */
export const PERDAS_POR_VOLTA = 3;
const chaveVolta = (gravacao, n) => gravacao + '#' + n;

/**
 * Onde cada volta perdeu tempo, dentro da SESSÃO do app (o stint que o app mostra). A volta ideal é a da sessão:
 * resumoDoDia() sobre os pacotes das gravações dessa sessão — a MESMA conta da ideal do dia, só que com as voltas do stint.
 * Por volta que vale (sem motivoInvalida, com todos os trechos): perdaS = tempo − ideal; perdas = os PERDAS_POR_VOLTA
 * trechos em que ela foi mais lenta que o melhor trecho da sessão (só diferença > 0). A melhor volta da sessão sai com as
 * mesmas perdas de resumoDoDia().perdasDaMelhor. Volta que não vale = null (não entra na comparação).
 * @param {object[]} pacotes  pacotes (processarGravacao().pacote) das gravações da mesma sessão do app
 * @returns {{ sessaoResumo: object, porVolta: Object<string, object|null>, resumo: object }}  porVolta: chave "gravacao#n"
 */
export function ondePerdeuDaSessao(pacotes) {
  const lista = (pacotes || []).filter(p => p && Array.isArray(p.voltas));
  const resumo = resumoDoDia(lista);
  const mt = resumo.melhorTrecho;
  const sessaoResumo = {
    versao: VERSAO,
    idealS: resumo.idealS,
    melhorS: resumo.melhor ? resumo.melhor.tempoS : null,
    ganhoIdealS: resumo.ganhoIdealS,
    melhor: resumo.melhor ? { gravacao: resumo.melhor.gravacao, n: resumo.melhor.n } : null,
    nVoltas: resumo.nVoltas,
    nValem: resumo.nValem,
    perdasDaMelhor: resumo.perdasDaMelhor.map(p => ({ i: p.i, nome: p.nome, difS: p.difS })),
  };
  const porVolta = {};
  for (const p of lista) for (const v of p.voltas) {
    const k = chaveVolta(p.gravacao, v.n);
    const trechos = Array.isArray(v.trechos) ? v.trechos.map(t => num(t && t.tempoS)) : [];
    if (motivoInvalida(v) || resumo.idealS == null || num(v.tempoS) == null || trechos.length !== mt.length
      || trechos.some(x => x == null)) { porVolta[k] = null; continue; }
    const perdas = mt.map((t, i) => ({ i: i + 1, nome: t.nome, difS: r3(trechos[i] - t.tempoS) }))
      .filter(x => x.difS > 0).sort((a, b) => b.difS - a.difS).slice(0, PERDAS_POR_VOLTA);
    porVolta[k] = {
      perdaS: r3(v.tempoS - resumo.idealS),
      melhor: !!(resumo.melhor && resumo.melhor.gravacao === p.gravacao && resumo.melhor.n === v.n),
      perdas,
    };
  }
  return { sessaoResumo, porVolta, resumo };
}

/** tempos_por_parcial de uma volta com o "onde perdeu" da sessão (calc = ondePerdeuDaSessao). */
function comOndePerdeu(tp, calc) {
  if (!calc) return tp;
  const k = chaveVolta(tp.gravacao, tp.n);
  return { ...tp, ondePerdeu: Object.prototype.hasOwnProperty.call(calc.porVolta, k) ? calc.porVolta[k] : null,
    sessaoResumo: calc.sessaoResumo };
}

/**
 * Voltas de OUTRAS gravações da mesma sessão (gravadas por esta função) que precisam ganhar o "onde perdeu" novo — a
 * ideal da sessão muda quando chega uma gravação. Só reescreve tempos_por_parcial, mantendo fonte/gravacao/n; volta
 * cuja gravação não está no cálculo (pacote ausente) fica como está; volta já igual não sai (não acorda o celular à toa).
 * @returns {{ id: string, tempos_por_parcial: object }[]}
 */
export function reescreverDaSessao({ calc, gravacao, sessao, existentes }) {
  const out = [];
  if (!calc || !sessao) return out;
  for (const e of existentes || []) {
    if (!e || !e.id || (e.sessao_id != null && e.sessao_id !== sessao.id)) continue;
    const tp = json(e.tempos_por_parcial);
    if (!tp || tp.fonte !== 'volta-sozinha' || !tp.gravacao || tp.gravacao === gravacao || tp.n == null) continue;
    if (!Object.prototype.hasOwnProperty.call(calc.porVolta, chaveVolta(tp.gravacao, tp.n))) continue;
    const novo = comOndePerdeu(tp, calc);
    if (igual(novo.ondePerdeu, tp.ondePerdeu) && igual(novo.sessaoResumo, tp.sessaoResumo)) continue;
    out.push({ id: e.id, tempos_por_parcial: novo });
  }
  return out;
}

/**
 * Linhas da tabela voltas para a sessão do app. Idempotente: as voltas que ESTA gravação gravou antes saem
 * (ids em `apagar`) e entram de novo; volta que o painel ao vivo já gravou (mesmo início ± MESMA_VOLTA_MS)
 * não se duplica. Número: a volta que esta gravação já tinha gravado mantém o dela; volta nova continua depois do
 * maior número da sessão.
 * @param {object} o
 * @param {string} o.gravacao
 * @param {object} o.pacote     processarGravacao().pacote
 * @param {object} o.sessao     { id, time_id } da sessão do app
 * @param {object[]} o.existentes voltas já na sessão: { id, numero, inicio_at, tempos_por_parcial }
 * @param {object} [o.calc]     ondePerdeuDaSessao() da sessão — cada volta leva ondePerdeu + sessaoResumo
 */
export function linhasDeVoltas({ gravacao, pacote, sessao, existentes, calc }) {
  const minhas = [], outras = [];
  for (const e of existentes || []) {
    const tp = json(e.tempos_por_parcial);
    (tp && tp.fonte === 'volta-sozinha' && tp.gravacao === gravacao ? minhas : outras).push(e);
  }
  // volta que ESTA gravação já tinha gravado guarda o número dela (reprocessar não renumera); volta nova continua
  // depois do maior número da sessão inteira.
  const numeroDaMinha = new Map();
  for (const e of minhas) { const tp = json(e.tempos_por_parcial); if (tp && tp.n != null && Number(e.numero) > 0) numeroDaMinha.set(String(tp.n), Number(e.numero)); }
  let numero = [...outras, ...minhas].reduce((m, e) => Math.max(m, Number(e.numero) || 0), 0);
  const inserir = [];
  let jaGravadas = 0;
  for (const v of (pacote && pacote.voltas) || []) {
    const ini = num(v.inicioT);
    if (ini != null && outras.some(e => e.inicio_at && Math.abs(Date.parse(e.inicio_at) - ini) <= MESMA_VOLTA_MS)) { jaGravadas++; continue; }
    const motivo = motivoInvalida(v);
    inserir.push({
      time_id: sessao.time_id, sessao_id: sessao.id,
      numero: numeroDaMinha.has(String(v.n)) ? numeroDaMinha.get(String(v.n)) : ++numero,
      tempo_ms: Math.round(v.tempoS * 1000),
      valida: !motivo, motivo_invalidacao: motivo,
      inicio_at: ini != null ? new Date(ini).toISOString() : null,
      origem: 'painel-ao-vivo',   // volta REAL da linha de chegada (comentário da coluna, mig 0040) — o app conta só estas
      tempos_por_parcial: comOndePerdeu({ fonte: 'volta-sozinha', versao: VERSAO, gravacao, n: v.n, setoresS: v.setoresS,
        trechosS: v.trechos ? v.trechos.map(t => t.tempoS) : null }, calc),
    });
  }
  return { apagar: minhas.map(e => e.id), inserir, jaGravadas };
}

export default { VERSAO, diaDe, conferirPartes, amostrasDasPartes, escolherSessaoDoApp, processarGravacao,
  motivoInvalida, resumoDoDia, linhasDeVoltas, ondePerdeuDaSessao, reescreverDaSessao };
