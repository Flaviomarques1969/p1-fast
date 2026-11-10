// ============================================================================
// apoio-ponto-ideal-sintetico.mjs — passagens SINTÉTICAS para PROVAR a aba «Ponto ideal» cheia (Flávio 10/11 ~00h: «quando
// nós tivermos 30 voltas, 40, 50, 100 voltas, vai virar uma bagunça esse gráfico» → mapa de calor + 5 melhores).
// PECA-DE-PROVA: chamado por tests/node-smoke-tv-ponto-ideal.mjs (e por cópias TEMPORÁRIAS da tela, só para foto).
//
// Não existe sessão gravada com 30+ passagens por curva. A regra dura da casa proíbe tela com dado fictício
// (docs/CONTRATO_DADOS.md), então isto NÃO mora em web/ e nenhuma tela do produto o importa: só a catraca e a cópia de
// foto. Multiplica as voltas VÁLIDAS da página até N por curva, cada cópia com variação: o relógio ganha ondas lentas
// (±0,08 s; curva e reta variam separado), a velocidade ±2 km/h e a pisada ±8 m.
// Determinístico (mesma semente → mesmas passagens), para a foto e a catraca repetirem.
// ============================================================================

export const TESTE_MAX = 200;

function sorteador(semente) {
  let s = semente >>> 0 || 1;
  return () => { s = (Math.imul(s, 1664525) + 1013904223) >>> 0; return s / 4294967296; };
}

/**
 * @param {object} pagina  PacoteVolta (voltas com perfil)
 * @param {object} fr      PacoteFrenagem da mesma página
 * @param {number} n       passagens por curva no total (as reais entram; as cópias completam)
 * @returns {{pagina, fr}} cópias — a página e o pacote originais não mudam
 */
export function multiplicarParaTeste(pagina, fr, n) {
  const alvo = Math.min(TESTE_MAX, Math.max(0, Math.floor(n) || 0));
  if (!alvo || !pagina || !Array.isArray(pagina.voltas) || !fr || !fr.ok) return { pagina, fr };
  const validas = new Set();
  for (const tf of fr.trechos) for (const p of tf.passagens) if (p.valida) validas.add(p.volta);
  const base = pagina.voltas.filter(v => validas.has(v.n) && Array.isArray(v.perfil) && v.perfil.length > 2);
  if (!base.length) return { pagina, fr };
  const rnd = sorteador(20261110);
  const maiorN = Math.max(...pagina.voltas.map(v => v.n));
  const novas = [], copiaDe = new Map();
  for (let k = 0; validas.size + novas.length < alvo; k++) {
    const v = base[k % base.length], nN = maiorN + novas.length + 1;
    const fT = [0, 1, 2].map(() => ({ a: (rnd() - 0.5) * 0.16, l: 120 + rnd() * 260, f: rnd() * 6.283 }));
    const fK = { a: (rnd() - 0.5) * 4, l: 150 + rnd() * 300, f: rnd() * 6.283 };
    const t0 = v.perfil[0].t;
    const perfil = v.perfil.map(q => {
      let dt = 0; for (const o of fT) dt += o.a * (Math.sin(q.d / o.l + o.f) - Math.sin(o.f));
      return { ...q, t: q.t == null ? q.t : t0 + (q.t - t0) + dt, kmh: q.kmh == null ? q.kmh : q.kmh + fK.a * Math.sin(q.d / fK.l + fK.f) };
    });
    novas.push({ ...v, n: nN, perfil });
    copiaDe.set(nN, { de: v.n, dm: () => (rnd() - 0.5) * 16, dk: (rnd() - 0.5) * 4 });
  }
  const trechos = fr.trechos.map(tf => {
    const extra = [];
    for (const [nN, c] of copiaDe) {
      const src = tf.passagens.find(p => p.volta === c.de);
      if (!src) continue;
      extra.push({ ...src, volta: nN,
        pisou: src.pisou ? { ...src.pisou, m: Math.round((src.pisou.m + c.dm()) * 10) / 10 } : src.pisou,
        kmhSaida: typeof src.kmhSaida === 'number' ? Math.round((src.kmhSaida + c.dk) * 10) / 10 : src.kmhSaida });
    }
    return { ...tf, passagens: tf.passagens.concat(extra) };
  });
  return { pagina: { ...pagina, voltas: pagina.voltas.concat(novas) }, fr: { ...fr, trechos } };
}

export default { multiplicarParaTeste, TESTE_MAX };
