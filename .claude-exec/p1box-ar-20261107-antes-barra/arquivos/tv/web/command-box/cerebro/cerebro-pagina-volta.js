// ============================================================================
// CÉREBRO DA PÁGINA DA VOLTA — item 6 da ordem do GPS aprovada pelo Flávio em 27/10/2026
// (painel p1fast-gps-funcoes-0850): "Celular: página da volta dentro do app e comparação
// entre duas voltas".
//
// Casa ÚNICA destas contas (docs/CONTRATO_DADOS.md §2). Módulo PURO: as linhas da gravação
// entram (o .jsonl do notebook, como a nuvem guarda em sessao_dumps), o PacoteVolta sai.
// Não fala com a nuvem, não toca DOM — a página do celular só desenha o pacote.
//
// De onde vem cada coisa:
//  - volta, setores e perfil ponto a ponto: a MESMA peça da TV (cerebro-gps-tv.js, opção
//    guardarVoltas) — corte de volta e setor existem num lugar só;
//  - G do carro: chaves gLong/gLat/zeroOk que o notebook grava (item 6) — aqui NÃO se refaz G;
//  - comparação: as duas voltas alinhadas pela FRAÇÃO DO TRAÇADO (mesmo ponto físico da pista),
//    não pelo tempo; diferença = tempo da volta B menos o da volta A no mesmo ponto;
//  - "onde ganhou e onde perdeu": pelos TRECHOS DA METODOLOGIA (curva de freada e reta entre elas,
//    painel p1fast-gps-setores-1228) que a peça da TV já mediu em cada volta — tempo e km/h vêm de lá,
//    aqui só se subtrai. Pista sem cadastro (ou volta sem os trechos) cai no corte antigo de 20 fatias.
// ============================================================================

import { criarCerebroGpsTv, SEM_DADO_MS } from './cerebro-gps-tv.js';
import { relogioDaGravacao, horaDaLinha, temCarimboDaGravacao } from './hora-do-gps.js';
import { M_POR_GRAU_LAT, mPorGrauLng } from '../../../src/domain/geo.js';
import { msParaKmh } from '../../../src/domain/velocidade.js';

/** Pontos da comparação ao longo da volta (0 = chegada, 1 = chegada de novo). */
export const PASSOS_COMPARACAO = 500;
/** "Onde ganhou e onde perdeu" SEM cadastro de trechos da pista: a volta dividida em fatias iguais. */
export const N_TRECHOS = 20;
/** Conferência da velocidade gravada: janelas de 1 s acima deste km/h (pela distância). */
export const KMH_MIN_CONFERIR = 15;
/** Razão km/h gravado ÷ km/h pela distância que denuncia o leitor antigo (m/s gravado como km/h ×3,6). */
export const RAZAO_LEITOR_ANTIGO = 3.6;

function r1(v) { return Math.round(v * 10) / 10; }
function r3(v) { return Math.round(v * 1000) / 1000; }
function distM(a, b) {
  const kLat = M_POR_GRAU_LAT, kLng = mPorGrauLng(a.lat);
  return Math.hypot((b.lat - a.lat) * kLat, (b.lng - a.lng) * kLng);
}
function num(v) { return typeof v === 'number' && Number.isFinite(v) ? v : null; }

/**
 * Linhas da gravação → pontos no formato do evento 'gps' do canal, em ordem, sem repetição.
 * Aceita: linha do .jsonl do notebook {Tipo:'gps', TWall, Dados:{lat, lon, kmh, fix, hacc, gLong, gLat, zeroOk}},
 * amostra do replay {tipo:'gps', tWall, lat, lon, kmh}, o próprio ponto do canal {lat, lng, kmh, tWall} e o ponto que
 * esta função devolve {lat, lng, t} (sem tWall, o instante é o t — a MESMA leitura do feedGps do cérebro da TV; antes
 * de 07/11 o ponto do replay, que só tem t, ficava de fora e a Frenagem do replay dizia «nenhuma volta fechada»).
 * Hora de cada ponto = relógio do PRÓPRIO GPS (hora-do-gps.js, item 3 de 06/11): gravação antiga lê a UTC do
 * quadro bruto (RawHex); a nova já grava nessa hora. rel = relogioDaGravacao(linhas), quando quem chama já tem.
 * O ponto só com t já está na hora do GPS (saiu desta função) e entra como está.
 */
export function pontosDaGravacao(linhas, rel = relogioDaGravacao(linhas)) {
  const out = [];
  for (const l of linhas || []) {
    if (!l || typeof l !== 'object') continue;
    const tipo = l.Tipo ?? l.tipo;
    if (tipo != null && tipo !== 'gps') continue;
    const d = l.Dados && typeof l.Dados === 'object' ? l.Dados : l;
    const lat = num(d.lat), lng = num(d.lng ?? d.lon), t = num(horaDaLinha(l, rel) ?? (d === l ? l.t : null));
    if (lat == null || lng == null || t == null) continue;
    out.push({
      lat, lng, t,
      kmh: num(d.kmh), fix: num(d.fix), hacc: num(d.hacc ?? d.accM),
      gLong: num(d.gLong), gLat: num(d.gLat), zeroOk: d.zeroOk === true,
      // erro 9 (07/11): pancada vertical e giro da traseira seguem para o replay (sem eles, Suspensão e traseira somem no
      // estudo de outro dia); gravação antiga sem os dois → null, e o cérebro diz «sem gVert» em vez de «pista lisa»
      gVert: num(d.gVert), giroZ: num(d.giroZ),
      source: typeof d.source === 'string' ? d.source : 'racebox',
    });
  }
  out.sort((a, b) => a.t - b.t);
  // linha repetida de verdade (bloco reenviado): mesmo instante, lugar e velocidade — mesmo que
  // outra linha do mesmo milissegundo tenha ficado no meio
  const vistos = new Set();
  return out.filter(p => {
    const k = p.t + '|' + p.lat + '|' + p.lng + '|' + p.kmh;
    if (vistos.has(k)) return false;
    vistos.add(k);
    return true;
  });
}

/**
 * Confere o km/h gravado contra a distância andada (janelas de 1 s, sem sobreposição).
 * Devolve a razão mediana e o fator a aplicar; o fator só muda quando a razão denuncia o
 * leitor antigo (3,6×, medido em 27/10 na gravação de 21/06) — qualquer outra divergência só avisa.
 */
export function conferirKmh(pontos) {
  const c = criarConferenciaKmh();
  for (const p of pontos) c.somar(p);
  return c.resultado();
}

/**
 * A MESMA conferência de conferirKmh, ponto a ponto (erro 4, 07/11: a tela de freadas da TV não refaz a sessão a cada
 * volta). Janelas de 1 s sem sobreposição, abertas no 1º ponto e fechadas no 1º ponto que passa de 1 s; a janela em
 * curso entra no resultado como entraria na conta da lista inteira (a última janela vai até o último ponto).
 * conferirKmh passa por aqui: as duas dão o mesmo número por construção.
 * @returns {{ somar(p: {t, lat, lng, kmh}): void, resultado(): object }}
 */
export function criarConferenciaKmh() {
  const razoes = [];
  let ini = null, ant = null, dist = 0, somaK = 0, nK = 0;
  function razaoAte(fim) {
    const dt = (fim.t - ini.t) / 1000;
    if (dt >= 0.8 && dt <= 1.5 && nK > 0) {
      const kmhDist = msParaKmh(dist / dt);
      if (kmhDist >= KMH_MIN_CONFERIR) return somaK / nK / kmhDist;
    }
    return null;
  }
  return {
    somar(p) {
      if (ini == null) { ini = p; ant = p; return; }
      dist += distM(ant, p);
      if (ant.kmh != null) { somaK += ant.kmh; nK++; }
      ant = p;
      if (p.t - ini.t >= 1000) {
        const r = razaoAte(p);
        if (r != null) razoes.push(r);
        ini = p; dist = 0; somaK = 0; nK = 0;
      }
    },
    resultado() {
      const todas = razoes.slice();
      if (ini != null && ant !== ini) { const r = razaoAte(ant); if (r != null) todas.push(r); }
      return conclusaoKmh(todas);
    },
  };
}

function conclusaoKmh(razoes) {
  if (razoes.length < 10) return { razao: null, janelas: razoes.length, fator: 1, aviso: null };
  razoes.sort((a, b) => a - b);
  const razao = r3(razoes[Math.floor(razoes.length / 2)]);
  if (Math.abs(razao - RAZAO_LEITOR_ANTIGO) < 0.3) {
    return { razao, janelas: razoes.length, fator: 1 / RAZAO_LEITOR_ANTIGO,
      aviso: 'A velocidade desta gravação veio 3,6× maior (leitor antigo do RaceBox) — corrigida pela distância andada.' };
  }
  if (Math.abs(razao - 1) > 0.15) {
    return { razao, janelas: razoes.length, fator: 1,
      aviso: 'A velocidade gravada não bate com a distância andada (razão ' + String(razao).replace('.', ',') + ') — conferir o aparelho.' };
  }
  return { razao, janelas: razoes.length, fator: 1, aviso: null };
}

// Perfil da volta pronto para interpolar: fração "desenrolada" (o 1º ponto pode cair logo antes
// da linha, ~0,999) e só crescente (projeção que volta um passo não desfaz o caminho andado).
function prepararPerfil(v) {
  const P = [0], T = [0], K = [], D = [0], X = [], Y = [];
  let pMax = 0;
  for (const s of v.perfil || []) {
    let p = s.p;
    if (s.t < 10 && p > 0.9) p -= 1;                              // ainda antes da linha, no começo
    if (s.t > v.tempoS - 10 && p < 0.1) p += 1;                   // já passou da linha, no fim
    if (p <= pMax || p >= 1) continue;
    pMax = p;
    P.push(p); T.push(s.t); D.push(s.d); K.push(s.kmh); X.push(s.x); Y.push(s.y);
  }
  P.push(1); T.push(v.tempoS); D.push(v.distM ?? (D[D.length - 1] || 0));
  K.unshift(K.length ? K[0] : null); K.push(K.length ? K[K.length - 1] : null);
  X.unshift(X.length ? X[0] : null); X.push(X.length ? X[X.length - 1] : null);
  Y.unshift(Y.length ? Y[0] : null); Y.push(Y.length ? Y[Y.length - 1] : null);
  return { P, T, K, D, X, Y };
}
function interp(P, Y, q) {
  if (q <= P[0]) return Y[0];
  if (q >= P[P.length - 1]) return Y[Y.length - 1];
  let lo = 0, hi = P.length - 1;
  while (hi - lo > 1) { const m = (lo + hi) >> 1; if (P[m] <= q) lo = m; else hi = m; }
  const a = Y[lo], b = Y[hi];
  if (a == null || b == null) return a ?? b;
  return a + (b - a) * (q - P[lo]) / (P[hi] - P[lo]);
}

/**
 * Gravação inteira → PacoteVolta (sessão + voltas com perfil). opts vai para o cérebro da TV
 * (marcoChegada, setoresFrac, sentido, projetar).
 */
export function montarPaginaVolta(linhas, opts = {}) {
  const crus = pontosDaGravacao(linhas);
  const kmh = conferirKmh(crus);
  const pontos = kmh.fator === 1 ? crus : crus.map(p => (p.kmh == null ? p : { ...p, kmh: p.kmh * kmh.fator }));
  // transmissaoAcabou (padrão true): a gravação acabada conta como fim da transmissão; quem monta a página de uma
  // sessão AINDA ao vivo (tela Freadas da TV, snap.fresco) passa false — senão a parada em curso viraria descarte
  // num lugar e não no outro. Fica fora do que vai para o cérebro.
  const { transmissaoAcabou = true, ...optsCerebro } = opts;
  const cerebro = criarCerebroGpsTv({ ...optsCerebro, guardarVoltas: true });
  let aceitos = 0, kmhMax = null, temG = false;
  for (const p of pontos) {
    if (cerebro.feedGps({ ...p, tWall: p.t })) {
      aceitos++;
      if (p.kmh != null && (kmhMax == null || p.kmh > kmhMax)) kmhMax = p.kmh;
      if (p.zeroOk && p.gLong != null) temG = true;
    }
  }
  // gravação acabada = transmissão acabou: o relógio passa do SEM_DADO_MS e conta a parada em curso (erro 6, 07/11)
  const ultT = crus.length ? crus[crus.length - 1].t : null;
  const snap = cerebro.snapshot(ultT == null ? null : (transmissaoAcabou ? ultT + SEM_DADO_MS + 1 : ultT));
  return paginaDoSnapshot(snap, {
    inicioT: crus.length ? crus[0].t : null, fimT: crus.length ? crus[crus.length - 1].t : null,
    duracaoS: crus.length ? r1((crus[crus.length - 1].t - crus[0].t) / 1000) : 0,
    nPontos: crus.length, nAceitos: aceitos, kmhMax: kmhMax != null ? r1(kmhMax) : null,
    temG, kmhRazao: kmh.razao, kmhFator: kmh.fator === 1 ? 1 : r3(kmh.fator), avisoKmh: kmh.aviso,
  });
}

/** Faixa de km/h de uma volta fechada pelo perfil (memo: o perfil de volta fechada nunca muda no cérebro). */
export function faixaKmh(perfil, memo) {
  const guardada = memo ? memo.get(perfil) : null;
  if (guardada) return guardada;
  let vMax = null, vMin = null;
  for (const s of perfil) {
    if (s.kmh == null) continue;
    if (vMax == null || s.kmh > vMax) vMax = s.kmh;
    if (vMin == null || s.kmh < vMin) vMin = s.kmh;
  }
  const f = { vMax, vMin };
  if (memo) memo.set(perfil, f);
  return f;
}

/**
 * Snapshot do cérebro da TV (com a opção guardarVoltas) + resumo da sessão → PacoteVolta. A conta de montarPaginaVolta
 * depois que a gravação passou pelo cérebro; separada (erro 4, 07/11) para a TV montar a página com o cérebro AO VIVO,
 * sem refazer a sessão inteira a cada volta. memo (WeakMap, opcional) guarda a faixa de km/h de cada perfil.
 */
export function paginaDoSnapshot(snap, sessao, memo) {
  const voltas = snap.voltas.map(v => {
    const { vMax, vMin } = faixaKmh(v.perfil, memo);
    // inicioT/fimT (carimbos da chegada) e descarte (aquecimento/resfriamento/parada, regra do cérebro da TV):
    // repassados para o consumidor da nuvem (volta-sozinha.js) gravar a volta com hora e validade — 31/10/2026
    return { n: v.n, inicioT: v.inicioT ?? null, fimT: v.fimT ?? null, descarte: v.descarte || null,
      tempoS: v.tempoS, setoresS: v.setoresS, distM: v.distM,
      kmhMax: vMax != null ? r1(vMax) : null, kmhMin: vMin != null ? r1(vMin) : null,
      picosG: v.picosG ? { freioMax: v.picosG.freioMax, acelMax: v.picosG.acelMax,
        latMax: v.picosG.latMax, combinadoMax: v.picosG.combinadoMax != null ? r3(v.picosG.combinadoMax) : null } : null,
      melhor: snap.melhorVolta != null && snap.melhorVolta.n === v.n,
      deltaMelhorS: snap.melhorVolta ? r3(v.tempoS - snap.melhorVolta.tempoS) : null,
      trechos: v.trechos || null, rastro: v.rastro, perfil: v.perfil };
  });
  return {
    sessao,
    nSetores: snap.nSetores,
    voltas,
    melhorVolta: snap.melhorVolta,
    melhoresSetores: snap.melhoresSetores,
    voltaIdealS: snap.voltaIdealS,
    trechos: snap.trechos,
  };
}

const finitoOuNada = v => typeof v !== 'number' || Number.isFinite(v);

/**
 * Ponto que o cérebro da TV ACEITOU e que pontosDaGravacao leria diferente do que o cérebro leu (null = igual).
 * Com todos iguais, a gravação refeita por montarPaginaVolta passa pelo cérebro novo exatamente como passou pelo
 * cérebro ao vivo — então as voltas do cérebro ao vivo SÃO as da página. (gVert e giroZ não entram nesta trava: a
 * leitura repassa os dois desde o erro 9, mas eles só mexem em pancadas e traseira, que a página não leva.)
 */
function motivoPontoFora(g) {
  if (!g || typeof g !== 'object') return 'ponto sem formato';
  const tipo = g.Tipo ?? g.tipo;
  if (tipo != null && tipo !== 'gps') return 'tipo ' + tipo;
  if (g.Dados && typeof g.Dados === 'object') return 'ponto com Dados (linha do .jsonl)';
  if (temCarimboDaGravacao(g)) return 'ponto com o carimbo da gravação (linha do .jsonl)';
  // instante: tWall; sem tWall, o t (feedGps do cérebro e pontosDaGravacao leem igual — ponto do replay só tem t)
  if (g.tWall != null ? num(g.tWall) == null : num(g.t) == null) return g.tWall != null ? 'tWall não é número' : 'sem tWall nem t';
  if (num(g.lat) == null) return 'lat não é número';
  if (!(num(g.lng) != null || (g.lng == null && num(g.lon) != null))) return 'lng/lon não é número';
  if (!finitoOuNada(g.kmh) || !finitoOuNada(g.gLong) || !finitoOuNada(g.gLat)) return 'kmh ou G não finito';
  const precCerebro = g.accM != null ? g.accM : g.hacc;
  const precPagina = num(g.hacc ?? g.accM);
  if (!(precCerebro == null ? precPagina == null : precCerebro === precPagina)) return 'precisão lida diferente (accM × hacc)';
  return null;
}

/**
 * Página da volta da sessão AO VIVO (erro 4, 07/11/2026: a tela de freadas da TV recriava o cérebro e passava a sessão
 * inteira por ele a cada volta fechada — montarPaginaVolta 408/618/929 ms na gravação de 31/10, 3 rodadas). Lê o
 * cérebro da TV que já está rodando (opções guardarVoltas + guardarPontos): só os pontos NOVOS desde a última leitura
 * entram no resumo da sessão; as voltas saem do snapshot do próprio cérebro (paginaDoSnapshot).
 * Dá o MESMO pacote de montarPaginaVolta(cerebro.pontosAceitos(), { transmissaoAcabou }) — régua em
 * tests/node-smoke-tv-visoes.mjs — e usa esse caminho antigo quando não dá para garantir:
 *  - algum ponto aceito que pontosDaGravacao leria diferente do cérebro (motivoPontoFora);
 *  - velocidade com fator ≠ 1 (leitor antigo ×3,6: a página corrige o km/h e refaz a sessão);
 *  - volta fechada sem perfil (cérebro sem guardarVoltas);
 *  - transmissão acabou com a parada ainda não contada no cérebro (snapshot de um quadro antes).
 * O snapshot é tirado no instante do último ponto aceito (sem efeito no cérebro: a parada só se marca com o relógio
 * passando do SEM_DADO_MS). Cérebro outro (replay recria) = recomeça do zero.
 * @returns {{ ler(cerebro, o?: { transmissaoAcabou?: boolean }): object, caminho(): { aoVivo: boolean, motivo: string|null } }}
 */
export function criarPaginaAoVivo() {
  const memo = new WeakMap();
  let vistos = null, lidos = 0, conf = null, kmhMax = null, temG = false, iniT = null, fimT = null, fora = null;
  let caminho = { aoVivo: false, motivo: 'nenhuma leitura' };
  function zerar(aceitos) {
    vistos = aceitos; lidos = 0; conf = criarConferenciaKmh();
    kmhMax = null; temG = false; iniT = null; fimT = null; fora = null;
  }
  return {
    ler(cerebro, o = {}) {
      const { transmissaoAcabou = true } = o;
      const aceitos = cerebro && typeof cerebro.pontosAceitos === 'function' ? cerebro.pontosAceitos() : [];
      if (aceitos !== vistos || aceitos.length < lidos) zerar(aceitos);
      const antigo = motivo => {
        caminho = { aoVivo: false, motivo };
        return montarPaginaVolta(aceitos, { transmissaoAcabou });
      };
      for (; lidos < aceitos.length && !fora; lidos++) {
        const g = aceitos[lidos];
        const m = motivoPontoFora(g);
        if (m) { fora = m + ' (ponto ' + (lidos + 1) + ')'; break; }
        const kmh = num(g.kmh), tg = g.tWall != null ? g.tWall : g.t;
        conf.somar({ t: tg, lat: g.lat, lng: g.lng != null ? g.lng : g.lon, kmh });
        if (kmh != null && (kmhMax == null || kmh > kmhMax)) kmhMax = kmh;
        if (g.zeroOk === true && num(g.gLong) != null) temG = true;
        if (iniT == null) iniT = tg;
        fimT = tg;
      }
      if (fora) return antigo(fora);
      if (!aceitos.length) return antigo('nenhum ponto aceito');
      const kmh = conf.resultado();
      if (kmh.fator !== 1) return antigo('velocidade corrigida pela distância (fator ' + r3(kmh.fator) + ')');
      const snap = cerebro.snapshot(fimT);
      if (!snap.agora || snap.agora.t !== fimT) return antigo('snapshot não está no último ponto aceito');
      if (snap.voltas.some(v => !Array.isArray(v.perfil))) return antigo('volta sem perfil (cérebro sem guardarVoltas)');
      if (transmissaoAcabou && snap.parado && !snap.parado.contada) return antigo('transmissão acabou com parada não contada');
      caminho = { aoVivo: true, motivo: null };
      return paginaDoSnapshot(snap, {
        inicioT: iniT, fimT, duracaoS: r1((fimT - iniT) / 1000),
        nPontos: aceitos.length, nAceitos: aceitos.length, kmhMax: kmhMax != null ? r1(kmhMax) : null,
        temG, kmhRazao: kmh.razao, kmhFator: 1, avisoKmh: kmh.aviso,
      }, memo);
    },
    /** Por onde saiu a última página (régua e medição): ao vivo, ou o caminho antigo e por quê. */
    caminho() { return { ...caminho }; },
  };
}

/**
 * Compara a volta B com a volta A no mesmo ponto da pista.
 * deltaS > 0 = B chegou ali DEPOIS (mais lenta); < 0 = B na frente.
 * @param {object} [o]
 * @param {object[]} [o.trechos]  lista de trechos da pista (pacote.trechos.lista); com ela e com v.trechos nas
 *   duas voltas, "onde ganhou e onde perdeu" é por trecho da metodologia; sem ela, 20 fatias iguais.
 * @param {number} [o.passos]     pontos da curva da diferença
 */
export function compararVoltas(va, vb, o = {}) {
  if (!va || !vb || !va.perfil || !vb.perfil) return null;
  const passos = (typeof o === 'number' ? o : o.passos) || PASSOS_COMPARACAO;
  const lista = (o && Array.isArray(o.trechos)) ? o.trechos : [];
  const A = prepararPerfil(va), B = prepararPerfil(vb);
  const distRef = va.distM || A.D[A.D.length - 1] || 0;
  const serie = [];
  for (let i = 0; i <= passos; i++) {
    const q = i / passos;
    const tA = interp(A.P, A.T, q), tB = interp(B.P, B.T, q);
    const kA = interp(A.P, A.K, q), kB = interp(B.P, B.K, q);
    serie.push({ q: r3(q), m: Math.round(q * distRef), deltaS: r3(tB - tA),
      kmhA: kA != null ? r1(kA) : null, kmhB: kB != null ? r1(kB) : null });
  }
  const deltaEm = q => interp(B.P, B.T, q) - interp(A.P, A.T, q);
  const trechos = [];
  const porTrechos = lista.length > 0 && Array.isArray(va.trechos) && Array.isArray(vb.trechos)
    && va.trechos.length === lista.length && vb.trechos.length === lista.length;
  if (porTrechos) {
    lista.forEach((tr, j) => {
      const a = va.trechos[j], b = vb.trechos[j];
      const qm = (tr.de + tr.ate) / 2;
      const ponto = tr.apice || { x: interp(A.P, A.X, qm), y: interp(A.P, A.Y, qm) };
      trechos.push({ i: tr.i, nome: tr.nome, tipo: tr.tipo, de: tr.de, ate: tr.ate,
        mDe: Math.round(tr.de * distRef), mAte: Math.round(tr.ate * distRef),
        tempoA: a.tempoS, tempoB: b.tempoS, difS: r3(b.tempoS - a.tempoS),
        kmhMinA: a.kmhMin, kmhMinB: b.kmhMin, kmhEntradaA: a.kmhEntrada, kmhEntradaB: b.kmhEntrada,
        kmhSaidaA: a.kmhSaida, kmhSaidaB: b.kmhSaida,
        x: ponto.x != null ? r1(ponto.x) : null, y: ponto.y != null ? r1(ponto.y) : null });
    });
  }
  for (let j = 0; !porTrechos && j < N_TRECHOS; j++) {
    const q0 = j / N_TRECHOS, q1 = (j + 1) / N_TRECHOS, qm = (q0 + q1) / 2;
    trechos.push({ i: j + 1, de: r3(q0), ate: r3(q1), mDe: Math.round(q0 * distRef), mAte: Math.round(q1 * distRef),
      difS: r3(deltaEm(q1) - deltaEm(q0)),
      x: interp(A.P, A.X, qm) != null ? r1(interp(A.P, A.X, qm)) : null,
      y: interp(A.P, A.Y, qm) != null ? r1(interp(A.P, A.Y, qm)) : null });
  }
  const perdeu = trechos.filter(t => t.difS > 0).sort((a, b) => b.difS - a.difS).slice(0, 3);
  const ganhou = trechos.filter(t => t.difS < 0).sort((a, b) => a.difS - b.difS).slice(0, 3);
  let setores = null;
  if (va.setoresS && vb.setoresS && va.setoresS.length === vb.setoresS.length) {
    setores = va.setoresS.map((a, i) => ({ s: i + 1, a, b: vb.setoresS[i], difS: r3(vb.setoresS[i] - a) }));
  }
  return { a: va.n, b: vb.n, tempoA: va.tempoS, tempoB: vb.tempoS, deltaFinalS: r3(vb.tempoS - va.tempoS),
    distRefM: Math.round(distRef), serie, porTrechos, trechos, perdeu, ganhou, setores };
}

export default { pontosDaGravacao, conferirKmh, criarConferenciaKmh, montarPaginaVolta, paginaDoSnapshot, criarPaginaAoVivo, compararVoltas };
