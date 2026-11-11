(async () => {
  const esp = (ms) => new Promise((r) => setTimeout(r, ms));
  // AUDITORIA 10/11 — folga entre os números vizinhos da faixa «Passagens» (px de desenho e px na tela), por proporção e curva.
  // Só mede; o dia de pista é o SINTÉTICO da catraca (multiplicarParaTeste), não mora na tela.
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
  const DA_PAGINA = document.documentElement.style.getPropertyValue('--tv-larg');   // a largura que a própria página calculou (janela larga)
  const LARG = { larga: DA_PAGINA, media: "1600px", tv: "1389px" }, PROPS = ["larga", "media", "tv"];
  const por = (prop) => document.documentElement.style.setProperty('--tv-larg', LARG[prop]);
  const rText = (el) => { const r = document.createRange(); r.selectNodeContents(el); return r.getBoundingClientRect(); };
  function medir() {
    const raiz = raizDe(), g = raiz.querySelector('[data-ci="tab-grade"]'); if (!g) return null;
    const escala = raiz.getBoundingClientRect().width / raiz.offsetWidth, o = { escala: +escala.toFixed(3), colunas: g.querySelectorAll('[data-ci-tvolta]').length, denso: g.classList.contains('denso'), letra: parseFloat(getComputedStyle(g).fontSize), linhas: {} };
    o.grade = +(g.getBoundingClientRect().width / escala).toFixed(1); o.rotulo = +(g.querySelector('.cif-tr').getBoundingClientRect().width / escala).toFixed(1);
    o.rotulos = [...g.querySelectorAll('.cif-tr')].map((x) => x.textContent).filter(Boolean).join(' · ');
    for (const q of ['tvolta', 'tfreou', 'tsaida', 'tcusto']) {
      const cs = [...g.querySelectorAll('[data-ci-' + q + ']')]; let min = Infinity, par = '', vaza = 0, larg = 0;
      cs.forEach((c, k) => { const t = rText(c), cr = c.getBoundingClientRect(); if (t.left < cr.left - 0.5 || t.right > cr.right + 0.5) vaza++; larg = Math.max(larg, t.width / Math.max(1, c.textContent.length));
        if (k + 1 < cs.length) { const f = rText(cs[k + 1]).left - t.right; if (f < min) { min = f; par = c.textContent + '|' + cs[k + 1].textContent; } } });
      o.linhas[q] = { folgaTela: +min.toFixed(2), folgaDesenho: +(min / escala).toFixed(2), par, vaza, letraLarg: +(larg / escala).toFixed(2), celula: +(cs[0].getBoundingClientRect().width / escala).toFixed(1) };
    }
    return o;
  }
  const saida = { janela: innerWidth + '×' + innerHeight, gravacao: [], denso: [], controles: [] };
  // 1) a tela como está (gravação de 31/10), nas 3 proporções
  for (const prop of PROPS) { por(prop); await esp(500); saida.gravacao.push(Object.assign({ prop }, medir())); }
  // 2) dia de pista sintético, 7 curvas × 3 proporções × os 3 jeitos dos botões «5 melhores» | «5 últimas» (10/11 ~22h:
  //    com um botão só a faixa cai para 5 a 7 colunas — até 6 com números cheios e a unidade no rótulo)
  const D = await montarDenso(30);
  const MODOS = [['os dois', { cinco: true, ultimas: true }], ['só 5 melhores', { cinco: true, ultimas: false }], ['só 5 últimas', { cinco: false, ultimas: true }]];
  for (const prop of PROPS) for (let i = 0; i < D.Cm.trechos.length; i++) for (const [nomeModo, modo] of MODOS) {
    raizDe().outerHTML = D.html(D.Cm, i, { ponto: D.piM, modo });
    por(prop);
    await esp(260); const m = medir(); saida.denso.push(Object.assign({ prop, curva: D.Cm.trechos[i].nome, modo: nomeModo }, m || { semFaixa: true }));
  }
  // 3) CONTROLES da régua (na TV, última curva, no jeito MAIS APERTADO «os dois» = 9 a 10 colunas): letra grande TEM de derrubar a folga;
  //    a gravação (3 colunas) TEM de ter folga larga. (10/11 22h40: com o laço dos 3 jeitos a última pintura virou «só 5 últimas», com
  //    folga de sobra, e o controle ficou cego — acusou False; por isso repinta em «os dois» antes de plantar.)
  raizDe().outerHTML = D.html(D.Cm, D.Cm.trechos.length - 1, { ponto: D.piM, modo: MODOS[0][1] }); por('tv'); await esp(260);
  { const g = raizDe().querySelector('[data-ci="tab-grade"]'); const antes = medir(); g.style.fontSize = '16px'; await esp(120); const com = medir(); g.style.fontSize = ''; await esp(120); const depois = medir();
    saida.controles.push({ nome: 'letra 16 px na faixa → folga some', antes: antes.linhas.tsaida.folgaDesenho, plantado: com.linhas.tsaida.folgaDesenho, vazaPlantado: com.linhas.tsaida.vaza, depois: depois.linhas.tsaida.folgaDesenho, acusou: com.linhas.tsaida.folgaDesenho < 1 || com.linhas.tsaida.vaza > 0 });
    const gv = saida.gravacao.find((x) => x.prop === 'tv'); saida.controles.push({ nome: 'gravação com 3 colunas → folga larga (não acusa)', folga: gv && gv.linhas.tsaida.folgaDesenho, naoAcusou: !!gv && gv.linhas.tsaida.folgaDesenho > 12 }); }
  por('larga'); saida.larguraDaPagina = DA_PAGINA;
  return JSON.stringify(saida);
})()
