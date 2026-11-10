// ============================================================================
// COMPARAÇÃO DO REPLAY DA TV — obra 08/11/2026 (pedido do Flávio: replay de um stint, volta ou trecho «com
// comparação»; stint ou volta ⇒ comparar com UMA volta; trecho ⇒ o MESMO trecho em outra volta). Regras da escolha:
// catalogo-replay.js. Aqui: a conta.
//
// Módulo PURO. Como funciona: a TV inteira (faixa da volta, quadro de curvas, fantasma, coach, Δ da última) já compara
// tudo contra a REFERÊNCIA ÚNICA do cérebro do GPS (s.referencia / s.melhorVolta, 07/11 erro 2). No replay com
// comparação, a volta escolhida PASSA A SER a referência: aplicarComparacao troca, no pacote que a tela recebe,
// s.referencia (com o OBJETO da volta, porque ela pode ser de outra sessão e não estar em s.voltas), s.melhorVolta,
// s.deltaUltimaS, os melhores por trecho e o «onde mais perdeu». Nenhuma tela refaz conta: os blocos acham o objeto
// por ref.volta (cerebro-tv-blocos-gps.js referenciaDe) e o resto lê os mesmos campos de sempre.
//  - volta: todos os trechos passam a ser os daquela volta; ideal = soma dos trechos dela.
//  - trecho: só o trecho escolhido troca de referência; os outros ficam como estavam.
// A volta de comparação sai de UM cérebro igual ao da TV rodado na gravação dela (voltaDaGravacao).
// Catraca: tests/node-smoke-tv-replay-escolha.mjs.
// ============================================================================

import { SEM_DADO_MS } from './cerebro-gps-tv.js';

const r3 = x => Math.round(x * 1000) / 1000;
function tDe(p) { return typeof p.tWall === 'number' ? p.tWall : (typeof p.t === 'number' ? p.t : null); }

/** Gravação inteira por um cérebro novo → o objeto completo da volta n (perfil, trechos, setores) ou null. */
export function voltaDaGravacao(pontos, criarCerebro, n) {
  if (!pontos || !pontos.length) return null;
  const c = criarCerebro();
  for (const p of pontos) c.feedGps(p);
  const s = c.snapshot(tDe(pontos[pontos.length - 1]) + SEM_DADO_MS + 1);
  return ((s && s.voltas) || []).find(v => v.n === n) || null;
}

/**
 * Pacote do cérebro → o mesmo pacote com a comparação como referência. Não mexe no original.
 * @param {object} s     snapshot do cerebro-gps-tv (guardarVoltas: true)
 * @param {object} comp  { volta: <objeto da volta>, trecho: i (1…N, ou null = volta inteira), rotulo, mesmaSessao }
 */
export function aplicarComparacao(s, comp) {
  if (!s || !comp || !comp.volta) return s;
  const v = comp.volta, ref0 = s.referencia || {}, tr0 = s.trechos || {}, val0 = tr0.validas || {};
  const lista = tr0.lista || [];
  const externa = !comp.mesmaSessao;
  const marca = { tipo: comp.trecho != null ? 'trecho' : 'volta', n: v.n, rotulo: comp.rotulo || 'V' + v.n, externa };

  if (comp.trecho != null) {
    const i = comp.trecho - 1, tv = v.trechos && v.trechos[i];
    if (!tv || tv.tempoS == null) return s;
    const trechosRef = (ref0.trechos || lista.map(() => null)).slice();
    trechosRef[i] = { n: v.n, tempoS: tv.tempoS, volta: v, externa };
    const melhoresS = (tr0.melhoresS || lista.map(() => null)).slice(); melhoresS[i] = tv.tempoS;
    const perdas = perdasDaUltima(val0.ultimaTrechos, melhoresS, lista);
    marca.trecho = comp.trecho; marca.nome = lista[i] ? lista[i].nome : 'trecho ' + comp.trecho; marca.tempoS = tv.tempoS;
    return { ...s, comparacao: marca,
      referencia: { ...ref0, trechos: trechosRef, comparacao: marca },
      trechos: { ...tr0, melhoresS, perdasUltima: perdas, validas: { ...val0, melhoresS, perdasUltima: perdas } } };
  }

  const trechosRef = lista.map((_, i) => { const tv = v.trechos && v.trechos[i]; return tv && tv.tempoS != null ? { n: v.n, tempoS: tv.tempoS, volta: v, externa } : null; });
  const melhoresS = trechosRef.map(r => (r ? r.tempoS : null));
  const idealS = lista.length && melhoresS.every(x => x != null) ? r3(melhoresS.reduce((a, b) => a + b, 0)) : v.tempoS;
  const ultimaValida = s.ultimaValidaN != null ? (s.voltas || []).find(x => x.n === s.ultimaValidaN) : null;
  const perdas = perdasDaUltima(val0.ultimaTrechos, melhoresS, lista);
  marca.tempoS = v.tempoS;
  return { ...s, comparacao: marca,
    // volta de OUTRA sessão: n null na melhorVolta (o número não marca como «melhor» uma volta desta sessão)
    melhorVolta: { n: externa ? null : v.n, tempoS: v.tempoS, externa, rotulo: marca.rotulo },
    deltaUltimaS: ultimaValida ? r3(ultimaValida.tempoS - v.tempoS) : null,
    melhoresSetores: (v.setoresS || []).slice(),
    voltaIdealS: idealS,
    referencia: { ...ref0, n: v.n, tempoS: v.tempoS, nome: 'comparação · ' + marca.rotulo, idealS, idealComo: lista.length ? 'trechos' : null,
      trechos: trechosRef, volta: v, externa, comparacao: marca },
    trechos: { ...tr0, melhoresS, voltaIdealS: idealS, perdasUltima: perdas,
      validas: { ...val0, melhoresS, voltaIdealS: idealS, perdasUltima: perdas } } };
}

function perdasDaUltima(ultimaTrechos, melhoresS, lista) {
  if (!ultimaTrechos) return [];
  return ultimaTrechos.map((m, i) => ({ i: i + 1, nome: lista[i] ? lista[i].nome : 'trecho ' + (i + 1),
    difS: m && m.tempoS != null && melhoresS[i] != null ? r3(m.tempoS - melhoresS[i]) : null }))
    .filter(x => x.difS != null && x.difS > 0).sort((a, b) => b.difS - a.difS).slice(0, 3);
}

/**
 * Monta a comparação UMA vez (o objeto fica o mesmo em todo quadro, e os caches dos blocos funcionam). Volta de outra
 * sessão ganha chaveCache própria: os blocos guardam medidas pelo número da volta, e a V3 de outro dia não pode herdar
 * as medidas da V3 desta sessão.
 */
export function prepararComparacao({ volta, trecho = null, rotulo, sessao, mesmaSessao }) {
  if (!volta) return null;
  const v = mesmaSessao ? volta : { ...volta, chaveCache: 'comparacao:' + (sessao || '') + ':' + volta.n };
  return { volta: v, trecho: trecho != null ? trecho : null, rotulo: rotulo || 'V' + volta.n, sessao: sessao || null, mesmaSessao: !!mesmaSessao };
}

/** Cérebro que entrega o pacote já com a comparação (feedGps e o resto passam direto). */
export function comComparacao(cerebro, comp) {
  if (!comp || !comp.volta) return cerebro;
  return { ...cerebro, snapshot: (nowMs) => aplicarComparacao(cerebro.snapshot(nowMs), comp) };
}
