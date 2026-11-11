(async () => {
  const esp = (ms) => new Promise((r) => setTimeout(r, ms));
  // DIA DE PISTA SINTÉTICO (só para medir e fotografar; nada disto mora na tela): as voltas válidas da gravação de 31/10
  // multiplicadas até N por curva pelo apoio da catraca, com a Frenagem REFEITA sobre a página multiplicada — o mesmo
  // caminho da seção «30 passagens» de tests/node-smoke-tv-curva-inteira.mjs.
  async function montarDenso(n) {
    if (window.__denso && window.__denso.n === n) return window.__denso;
    const B = '/web/command-box/';
    const [vis, gps, rep, idx, ft, fc, ci, tela, ap] = await Promise.all([
      import(B + 'cerebro/cerebro-tv-visoes.js'), import(B + 'cerebro/cerebro-gps-tv.js'), import(B + 'replay-tv.js'), import(B + 'cerebro/cerebro-replay.js'),
      import(B + 'cerebro/cerebro-frenagem-trecho.js'), import(B + 'cerebro/cerebro-frenagem-custo.js'), import(B + 'cerebro/cerebro-curva-inteira.js'), import(B + 'curva-inteira-tela.js'),
      import('/tests/apoio-ponto-ideal-sintetico.mjs')]);
    const resp = await fetch(B + 'fixtures/volta-sozinha-2026-10-31/sessao-2026-10-31T14-19-34-408.json.gz');
    const txt = await new Response(resp.body.pipeThrough(new DecompressionStream('gzip'))).text();
    const partes = JSON.parse(txt), linhas = [];
    for (const r of [...partes].sort((a, b) => a.parte - b.parte)) { if (!r || r.parte === 0) continue; const a = typeof r.amostras === 'string' ? JSON.parse(r.amostras) : r.amostras; if (Array.isArray(a)) linhas.push(...a); }
    const { pontos } = await rep.carregarSessaoReplay('sessao-2026-10-31T14-19-34-408', { baixarSessao: async () => linhas });
    const si = idx.indexarSessao(pontos, () => gps.criarCerebroGpsTv({ guardarVoltas: true, guardarPontos: true })).sessaoInteira;
    const casaF = vis.criarFrenagemDaSessao(), casaP = vis.criarPontoIdealDaSessao(casaF);
    casaP.ler(si.cerebro, si.snap); const FR = casaF.ler(si.cerebro, si.snap), pagina = casaF.pagina();
    const mult = ap.multiplicarParaTeste(pagina, FR, n), frM = ft.analisarFrenagemPorTrecho(mult.pagina), piM = fc.analisarPontoIdeal(mult.pagina, frM), Cm = ci.analisarCurvaInteira(mult.pagina, frM, piM);
    return (window.__denso = { n, Cm, piM, html: tela.htmlCurvaInteira });
  }
  const raizDe = () => document.querySelector('[data-pix="curva-inteira"]');
  for (let k = 0; k < 60 && !raizDe(); k++) await esp(500);
  const D = await montarDenso(30), i = __CURVA__, larg = __LARG__;
  raizDe().outerHTML = D.html(D.Cm, i, { ponto: D.piM });
  if (larg) document.documentElement.style.setProperty('--tv-larg', larg);
  await esp(600);
  const r = raizDe(), q = (s) => r.querySelectorAll(s).length;
  return JSON.stringify({ curva: D.Cm.trechos[i].nome, raiz: r.offsetWidth + 'x' + r.offsetHeight, pontosA: q('[data-ci-pa]'), nomesA: q('[data-ci-na]'), pontosB: q('[data-ci-pb]'), nomesB: q('[data-ci-nb]'), colunas: q('[data-ci-tvolta]') });
})()
