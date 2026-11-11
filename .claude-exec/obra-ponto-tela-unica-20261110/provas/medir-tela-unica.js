(async () => {
  // Medição da tela «Curva inteira» (prova interna, não vai para o repositório): 7 curvas × cada feita × 2 proporções.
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
  for (let k = 0; k < 60 && !(raizDe() && raizDe().querySelector('[data-ci="freada"]')); k++) await esp(500);
  if (!raizDe()) return { erro: 'a Curva inteira não nasceu na página' };
  const R = (el) => el.getBoundingClientRect();
  const nomeDe = (el) => String(el.getAttribute('data-ci') || el.getAttribute('data-ci-marco') || el.getAttribute('data-ci-num') || el.getAttribute('class') || el.tagName);
  const rTexto = (el) => { const g = document.createRange(); g.selectNodeContents(el); return g.getBoundingClientRect(); };

  function medir() {
    const raiz = raizDe(), o = { cortado: [], fora: [], encav: [], palco: [], entrada: [], nan: [], sobre: [], colado: [], transb: [], rotulo: [], semFeita: [], semMelhor: [], modoErrado: [], vendo: null, botoesTopo: null, feitaPecas: null, letra: {}, quadros: {}, nomes: {}, ideal: null, folgaMin: null, entFolga: null, nTextos: 0, nMarcos: 0 };
    if (!raiz) { o.erro = 'sem raiz'; return o; }
    const fr = raiz.querySelector('[data-ci="freada"]');
    o.larg = fr ? Math.round(R(fr).width) : null;
    o.css = fr ? fr.offsetWidth + '×' + fr.offsetHeight : null;
    o.escala = raiz.offsetWidth ? +(R(raiz).width / raiz.offsetWidth).toFixed(3) : null;
    o.titulo = fr && fr.querySelector('.cif-tit b') ? fr.querySelector('.cif-tit b').textContent : '';
    o.feita = fr ? fr.getAttribute('data-ci-feita-volta') : '';
    const txt = raiz.innerText || '';
    for (const ruim of ['NaN', 'undefined', 'null', 'Infinity']) if (txt.includes(ruim)) o.nan.push(ruim);
    const itens = [];
    for (const el of raiz.querySelectorAll('*')) {
      if (el.tagName === 'STYLE' || el.closest('svg')) continue;
      if (![...el.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim())) continue;
      const cs = getComputedStyle(el);
      if (cs.display === 'none' || cs.visibility === 'hidden') continue;
      o.nTextos++;
      { const cxl = el.closest('.cif'), kx = cxl ? cxl.getAttribute('data-ci') : '-', fz = parseFloat(cs.fontSize); if (!(o.letra[kx] <= fz)) o.letra[kx] = fz; }
      const rot = nomeDe(el) + ' «' + el.textContent.trim().slice(0, 36) + '»';
      const esconde = cs.overflowX !== 'visible' || cs.overflowY !== 'visible';
      if (!esconde && /^(block|flex|grid|list-item|flow-root)$/.test(cs.display) && el.clientWidth > 0 && el.scrollWidth > el.clientWidth + 1) o.transb.push(nomeDe(el) + ' «' + el.textContent.trim().slice(0, 30) + '» ' + el.scrollWidth + '>' + el.clientWidth);
      if (esconde && (el.scrollWidth > el.clientWidth + 1 || el.scrollHeight > el.clientHeight + 1)) o.cortado.push(rot + ' ' + el.scrollWidth + '>' + el.clientWidth + ' · ' + el.scrollHeight + '>' + el.clientHeight);
      let q = rTexto(el);
      // elemento em bloco: vale a CAIXA DA LINHA dele (a área da fonte passa da linha quando a entrelinha é menor que 1,2 — não é tinta)
      if (esconde || /^(block|flex|grid|list-item|flow-root)$/.test(cs.display)) { const re = R(el); q = { left: Math.max(q.left, re.left), right: Math.min(q.right, re.right), top: Math.max(q.top, re.top), bottom: Math.min(q.bottom, re.bottom) }; }
      if (q.right - q.left < 1 || q.bottom - q.top < 1) continue;
      const cx = el.closest('.cif');
      if (cx) {
        const rc = R(cx);
        if (q.left < rc.left - 0.5 || q.right > rc.right + 0.5 || q.top < rc.top - 0.5 || q.bottom > rc.bottom + 0.5) {
          o.fora.push(rot + ' sai da caixa ' + cx.getAttribute('data-ci') + ': ' + [q.left - rc.left, rc.right - q.right, q.top - rc.top, rc.bottom - q.bottom].map((v) => v.toFixed(0)).join(' '));
        }
      }
      itens.push({ el, q, rot });
    }
    // dois textos de elementos diferentes (nenhum dentro do outro) não podem ocupar o mesmo lugar
    for (let a = 0; a < itens.length; a++) for (let b = a + 1; b < itens.length; b++) {
      const A = itens[a], B = itens[b];
      if (A.el.contains(B.el) || B.el.contains(A.el)) continue;
      const w = Math.min(A.q.right, B.q.right) - Math.max(A.q.left, B.q.left), h = Math.min(A.q.bottom, B.q.bottom) - Math.max(A.q.top, B.q.top);
      if (w > 1.5 && h > 1.5) o.sobre.push(A.rot + ' × ' + B.rot + ' ' + w.toFixed(0) + '×' + h.toFixed(0));
    }
    for (const br of raiz.querySelectorAll('br')) {
      if (getComputedStyle(br).display !== 'none') continue;
      const a = br.previousSibling, b = br.nextSibling, ta = a ? a.textContent : '', tb = b ? b.textContent : '';
      if (ta && tb && !/\s$/.test(ta) && !/^\s/.test(tb)) o.colado.push('«' + ta.slice(-14) + '|' + tb.slice(0, 14) + '»');
    }
    for (const q of raiz.querySelectorAll('.cif-pl-q')) {
      const rq = R(q), qn = q.getAttribute('data-ci'), pts = [...q.querySelectorAll('.cif-pp')].map((e) => ({ v: e.getAttribute('data-ci-pa') || e.getAttribute('data-ci-pb'), r: R(e) }));
      for (const nm of q.querySelectorAll('.cif-pv')) {
        const r = R(nm), v = nm.getAttribute('data-ci-na') || nm.getAttribute('data-ci-nb');
        if (r.left < rq.left - 1 || r.right > rq.right + 1 || r.top < rq.top - 1 || r.bottom > rq.bottom + 1) o.rotulo.push('nome V' + v + ' sai do quadro ' + qn);
        for (const pt of pts) { if (pt.v === v) continue; const w = Math.min(r.right, pt.r.right) - Math.max(r.left, pt.r.left), h = Math.min(r.bottom, pt.r.bottom) - Math.max(r.top, pt.r.top); if (w > 2 && h > 2) o.rotulo.push('nome V' + v + ' em cima do ponto V' + pt.v + ' em ' + qn + ' ' + w.toFixed(0) + '×' + h.toFixed(0)); }
      }
    }
    for (const q of raiz.querySelectorAll('.cif-pl-q')) {
      const rq = R(q), qn = q.getAttribute('data-ci'), pps = [...q.querySelectorAll('.cif-pp')], pvs = [...q.querySelectorAll('.cif-pv')];
      const vDe = (e) => e.getAttribute('data-ci-pa') || e.getAttribute('data-ci-pb') || e.getAttribute('data-ci-na') || e.getAttribute('data-ci-nb');
      // TEXTO FIXO do quadro (selo do canto, «+0,1 s» das linhas de custo igual, nome da linha do ideal): nenhum ponto de volta por baixo, e dentro do quadro
      for (const fx of q.querySelectorAll('.cif-canto, .cif-iso, .cif-idl')) {
        if (getComputedStyle(fx).display === 'none') continue;
        const r = R(fx), nf = String(fx.className).split(' ')[0] + ' «' + fx.textContent.trim().slice(0, 24) + '»';
        if (r.left < rq.left - 1 || r.right > rq.right + 1 || r.top < rq.top - 1 || r.bottom > rq.bottom + 1) o.rotulo.push('texto fixo ' + nf + ' sai do quadro ' + qn);
        for (const pp of pps) { const pr = R(pp), w = Math.min(r.right, pr.right) - Math.max(r.left, pr.left), h = Math.min(r.bottom, pr.bottom) - Math.max(r.top, pr.top); if (w > 2 && h > 2) o.rotulo.push('ponto V' + vDe(pp) + ' por baixo do texto fixo ' + nf + ' em ' + qn + ' ' + w.toFixed(0) + '×' + h.toFixed(0)); }
      }
      // a melhor e a feita nunca ficam sem nome
      for (const pp of pps) { const papel = pp.getAttribute('data-ci-papel'); if ((papel === 'melhor' || papel === 'feita') && !pvs.some((n) => vDe(n) === vDe(pp))) o.rotulo.push('a ' + papel + ' (V' + vDe(pp) + ') ficou sem nome em ' + qn); }
      o.nomes[qn] = pvs.length + '/' + pps.length;
      const idl = q.querySelector('[data-ci-ideal-lugar]'); if (idl) o.ideal = idl.getAttribute('data-ci-ideal-lugar');
    }
    // a FEITA do sólido aparece SEMPRE nas 3 peças: UM ponto laranja em cada gráfico e UMA coluna laranja na faixa, da MESMA volta
    if (o.feita && raiz.querySelector('[data-ci="pisada"]')) {
      const pa = [...raiz.querySelectorAll('[data-ci="a-quadro"] .cif-pp.feita')], pb = [...raiz.querySelectorAll('[data-ci="b-quadro"] .cif-pp.feita')], pt = [...raiz.querySelectorAll('[data-ci="pisada-tab"] .cif-tv.feita')];
      o.feitaPecas = pa.length + '/' + pb.length + '/' + pt.length;
      for (const [onde, l, at] of [['gráfico A', pa, 'data-ci-pa'], ['gráfico B', pb, 'data-ci-pb'], ['faixa', pt, 'data-ci-tvolta']]) {
        if (l.length !== 1) o.semFeita.push('a feita V' + o.feita + ' tem ' + l.length + ' ' + (onde === 'faixa' ? 'coluna(s) laranja' : 'ponto(s) laranja') + ' em ' + onde);
        else if (l[0].getAttribute(at) !== o.feita) o.semFeita.push('a laranja de ' + onde + ' é a V' + l[0].getAttribute(at) + ', não a feita V' + o.feita);
        else { const r = R(l[0]), cx = R(l[0].closest('.cif-pl-q') || l[0].closest('.cif')); if (r.width < 2 || r.height < 2 || r.right < cx.left || r.left > cx.right || r.bottom < cx.top || r.top > cx.bottom) o.semFeita.push('a feita V' + o.feita + ' não se vê em ' + onde); }
      }
    }
    // OS BOTÕES «5 melhores» | «5 últimas» (10/11 ~21h45): a coluna do meio mostra o jeito dos botões; a MELHOR (verde) está
    // nas 3 peças em qualquer jeito (em «só 5 últimas» como referência); toda volta de um gráfico tem coluna na faixa
    const meio = raiz.querySelector('[data-ci="pisada"]');
    if (meio) {
      o.vendo = meio.getAttribute('data-ci-vendo');
      const bt = [...document.querySelectorAll('[data-ci-modo]')];
      o.botoesTopo = bt.map((b) => b.getAttribute('data-ci-modo') + '=' + b.getAttribute('aria-pressed')).join(' ');
      if (bt.length) {
        const lig = bt.filter((b) => b.getAttribute('aria-pressed') === 'true').map((b) => b.getAttribute('data-ci-modo')).join('+');
        if (!lig) o.modoErrado.push('os dois botões desligados');
        else if (lig !== o.vendo) o.modoErrado.push('botões ligados «' + lig + '» mas a coluna mostra «' + o.vendo + '»');
        if (bt.some((b) => b.classList.contains('sel') !== (b.getAttribute('aria-pressed') === 'true'))) o.modoErrado.push('botão com a cor de ligado diferente do estado');
      }
      const vs = (sel, at) => [...raiz.querySelectorAll(sel)].map((e) => e.getAttribute(at));
      const tab = vs('[data-ci="pisada-tab"] [data-ci-tvolta]', 'data-ci-tvolta');
      for (const [onde, sel, at] of [['gráfico A', '[data-ci="a-quadro"] .cif-pp.melhor', 'data-ci-pa'], ['gráfico B', '[data-ci="b-quadro"] .cif-pp.melhor', 'data-ci-pb'], ['faixa', '[data-ci="pisada-tab"] .cif-tv.melhor', 'data-ci-tvolta']]) {
        const l = raiz.querySelectorAll(sel); if (l.length !== 1) o.semMelhor.push('a melhor tem ' + l.length + ' marca(s) verde(s) em ' + onde);
        else { const r = R(l[0]); if (r.width < 2 || r.height < 2) o.semMelhor.push('a melhor não se vê em ' + onde); }
      }
      const melhorTab = raiz.querySelector('[data-ci="pisada-tab"] .cif-tv.melhor');
      if (o.vendo === 'ultimas' && melhorTab && tab[0] !== melhorTab.getAttribute('data-ci-tvolta')) o.semMelhor.push('em «só 5 últimas» a melhor não é a 1ª coluna da faixa');
      for (const [onde, at] of [['gráfico A', 'data-ci-pa'], ['gráfico B', 'data-ci-pb']]) for (const v of vs('[' + at + ']', at)) if (!tab.includes(v)) o.semMelhor.push('a V' + v + ' do ' + onde + ' não tem coluna na faixa');
    }
    for (const q of ['a-quadro', 'b-quadro']) { const e = raiz.querySelector('[data-ci="' + q + '"]'); if (e) o.quadros[q] = e.offsetWidth + '×' + e.offsetHeight; }
    for (const c of raiz.querySelectorAll('.cif')) {
      const r = R(c), g = R(raiz);
      if (r.left < -0.5 || r.top < -0.5 || r.right > innerWidth + 0.5 || r.bottom > innerHeight + 0.5 || r.right > g.right + 0.5 || r.bottom > g.bottom + 0.5) o.fora.push('caixa ' + c.getAttribute('data-ci') + ' fora da grade ou da janela');
    }
    const palco = raiz.querySelector('.cif-palco');
    if (palco) {
      const rp = R(palco), trilho = R(palco.querySelector('.cif-trilho'));
      for (const lado of ['e', 'd']) {
        const ms = [...palco.querySelectorAll('.cif-col.' + lado + ' .cif-m')].map((m) => ({ n: m.getAttribute('data-ci-marco'), r: R(m) })).sort((x, y) => x.r.top - y.r.top);
        o.nMarcos += ms.length;
        ms.forEach((a, k) => {
          if (a.r.top < rp.top - 0.5 || a.r.bottom > rp.bottom + 0.5) o.palco.push(a.n + ' sai do palco: ' + (a.r.top - rp.top).toFixed(0) + ' ' + (rp.bottom - a.r.bottom).toFixed(0));
          if (lado === 'e' ? a.r.right > trilho.left + 0.5 : a.r.left < trilho.right - 0.5) o.palco.push(a.n + ' entra no tubo');
          if (k) {
            const folga = a.r.top - ms[k - 1].r.bottom;
            if (o.folgaMin == null || folga < o.folgaMin) o.folgaMin = +folga.toFixed(1);
            if (folga < 0) o.encav.push(ms[k - 1].n + ' × ' + a.n + ' ' + folga.toFixed(1));
          }
        });
      }
      const jan = (palco.getAttribute('data-ci-janela') || '').split(' ').map(Number), ent = palco.querySelector('.cif-ent'), tubo = palco.querySelector('.cif-tubo');
      if (jan[0] <= 0 && jan[1] >= 0) {
        if (!ent) o.entrada.push('falta o nome ENTRADA');
        else {
          const q = rTexto(ent), rt = R(tubo), prox = palco.nextElementSibling ? R(palco.nextElementSibling).top : rp.bottom;
          o.entFolga = [+(q.top - rt.bottom).toFixed(1), +(prox - q.bottom).toFixed(1)];
          if (q.top < rt.bottom - 0.5) o.entrada.push('ENTRADA entra no tubo: ' + (q.top - rt.bottom).toFixed(1));
          if (q.bottom > prox + 0.5) o.entrada.push('ENTRADA invade o bloco de baixo: ' + (prox - q.bottom).toFixed(1));
        }
      }
    }
    return o;
  }
  const ruins = (o) => o.cortado.length + o.fora.length + o.encav.length + o.palco.length + o.entrada.length + o.nan.length + o.sobre.length + o.colado.length + o.transb.length + o.rotulo.length + o.semFeita.length + o.semMelhor.length + o.modoErrado.length + (o.erro ? 1 : 0);
  const clicar = async (sel) => { const el = raizDe() && raizDe().querySelector(sel); if (!el) return false; el.click(); await esp(650); return true; };
  const MODOS = [{ cinco: true, ultimas: true }, { cinco: true, ultimas: false }, { cinco: false, ultimas: true }];
  const nomeModo = (m) => (m.cinco && m.ultimas ? 'os dois' : m.cinco ? 'só 5 melhores' : 'só 5 últimas');
  const ligado = (q) => { const b = document.querySelector('[data-ci-modo="' + q + '"]'); return b ? b.getAttribute('aria-pressed') === 'true' : null; };
  const irModo = async (m) => {
    for (const q of ['cinco', 'ultimas']) if (m[q] && ligado(q) === false) { document.querySelector('[data-ci-modo="' + q + '"]').click(); await esp(650); }
    for (const q of ['cinco', 'ultimas']) if (!m[q] && ligado(q) === true) { document.querySelector('[data-ci-modo="' + q + '"]').click(); await esp(650); }
    return ligado('cinco') === m.cinco && ligado('ultimas') === m.ultimas;
  };

  const LARG = { larga: null, media: "1600px", tv: "1389px" }, PROPS = ["larga", "media", "tv"], saida = { leituras: [], controles: [], janela: innerWidth + '×' + innerHeight };
  for (const prop of PROPS) {
    if (LARG[prop]) document.documentElement.style.setProperty('--tv-larg', LARG[prop]);
    await esp(900);
    const curvas = [...raizDe().querySelectorAll('[data-ci-rol-curva]')].map((el) => el.getAttribute('data-ci-rol-curva'));
    for (const c of curvas) for (const modo of MODOS) {
      if (!(await clicar('[data-ci-rol-curva="' + c + '"]'))) { saida.leituras.push({ prop, curva: c, modo: nomeModo(modo), erro: 'curva não clicável' }); continue; }
      const chegou = await irModo(modo);
      const feitas = [...raizDe().querySelectorAll('[data-ci-feita]')].map((b) => b.getAttribute('data-ci-feita'));
      for (const f of (feitas.length ? feitas : [null])) {
        if (f != null) await clicar('[data-ci-feita="' + f + '"]');
        if (LARG[prop]) document.documentElement.style.setProperty('--tv-larg', LARG[prop]);
        const o = medir();
        if (!chegou) o.modoErrado.push('o clique não levou os botões a «' + nomeModo(modo) + '»');
        saida.leituras.push({ prop, curva: c, modo: nomeModo(modo), vendo: o.vendo, botoesTopo: o.botoesTopo, faixa: [...raizDe().querySelectorAll('[data-ci-tvolta]')].map((x) => x.textContent).join(','), feitaPedida: f, feita: o.feita, titulo: o.titulo, larg: o.larg, css: o.css, escala: o.escala, nTextos: o.nTextos, nMarcos: o.nMarcos, folgaMin: o.folgaMin, entFolga: o.entFolga, ruins: ruins(o),
          achados: ruins(o) ? { cortado: o.cortado, fora: o.fora, encav: o.encav, palco: o.palco, entrada: o.entrada, nan: o.nan, sobre: o.sobre.slice(0, 20), colado: o.colado, transb: o.transb, rotulo: o.rotulo, semFeita: o.semFeita, semMelhor: o.semMelhor, modoErrado: o.modoErrado, erro: o.erro } : undefined, feitaPecas: o.feitaPecas, letra: o.letra, quadros: o.quadros, nomes: o.nomes, ideal: o.ideal, caixas: [...raizDe().querySelectorAll('.cif')].map((c) => c.getAttribute('data-ci') + ' ' + c.offsetWidth + '×' + c.offsetHeight).join(' · ') });
      }
    }
    saida.cliqueUnico = saida.cliqueUnico || [];
    { // o único ligado não desliga: de «só 5 melhores», clicar «5 melhores» deixa como está
      await irModo(MODOS[1]); document.querySelector('[data-ci-modo="cinco"]').click(); await esp(650);
      saida.cliqueUnico.push({ prop, de: 'só 5 melhores', clicou: '5 melhores', ficou: (raizDe().querySelector('[data-ci="pisada"]') || { getAttribute: () => null }).getAttribute('data-ci-vendo'), botoes: [...document.querySelectorAll('[data-ci-modo]')].map((b) => b.getAttribute('aria-pressed')).join(' ') });
      await irModo(MODOS[2]); document.querySelector('[data-ci-modo="ultimas"]').click(); await esp(650);
      saida.cliqueUnico.push({ prop, de: 'só 5 últimas', clicou: '5 últimas', ficou: (raizDe().querySelector('[data-ci="pisada"]') || { getAttribute: () => null }).getAttribute('data-ci-vendo'), botoes: [...document.querySelectorAll('[data-ci-modo]')].map((b) => b.getAttribute('aria-pressed')).join(' ') });
      await irModo(MODOS[0]);
    }
    // CONTROLES (a régua tem de REPROVAR quando o defeito existe): um defeito plantado por vez, na tela desta proporção
    const repinta = async () => { const sel = raizDe().querySelector('.cif-rol-l.sel'); if (sel) { sel.click(); await esp(650); } if (LARG[prop]) document.documentElement.style.setProperty('--tv-larg', LARG[prop]); };
    const planta = [
      ['marco com letra gigante → encavalado', 'encav', () => { const b = raizDe().querySelector('.cif-col.e .cif-m b'); b.style.fontSize = '150px'; }],
      ['marco com letra gigante → sai do palco', 'palco', () => { const b = raizDe().querySelector('.cif-col.d .cif-m b'); b.style.fontSize = '400px'; }],
      ['nome da curva espremido → cortado', 'cortado', () => { const b = raizDe().querySelector('.cif-foco>b'); b.style.width = '14px'; b.style.display = 'block'; }],
      ['título empurrado para fora → fora da caixa', 'fora', () => { raizDe().querySelector('[data-ci="freada"] .cif-tit').style.marginLeft = '-400px'; }],
      ['NaN no texto → nan', 'nan', () => { raizDe().querySelector('.cif-sub').textContent = 'típico de NaN passagens'; }],
      ['ENTRADA puxada para dentro do tubo → entrada', 'entrada', () => { const e = raizDe().querySelector('.cif-ent'); e.style.top = '70%'; }],
      ['espaço tirado antes do <br> escondido → colado', 'colado', () => { const br = raizDe().querySelector('.cif-res .cif-rot br'); br.style.display = 'none'; br.previousSibling.textContent = br.previousSibling.textContent.replace(/\s+$/, ''); }],
      ['par de números com letra grande → transborda a célula', 'transb', () => { raizDe().querySelector('.cif-n em').style.fontSize = '60px'; }],
      ['nome de volta levado para cima do ponto de outra → rotulo', 'rotulo', () => { const q = raizDe().querySelector('[data-ci="a-quadro"]'), ps = [...q.querySelectorAll('.cif-pp')], alvo = ps[0], nm = [...q.querySelectorAll('.cif-pv')].find((e) => e.getAttribute('data-ci-na') !== alvo.getAttribute('data-ci-pa')); nm.style.left = alvo.style.left; nm.style.top = alvo.style.top; nm.style.setProperty('--dx', '0px'); nm.style.setProperty('--dy', '0px'); }],
      ['nome de volta jogado para fora do quadro → rotulo', 'rotulo', () => { raizDe().querySelector('[data-ci="b-quadro"] .cif-pv').style.setProperty('--dx', '-900px'); }],
      ['selo MELHOR levado para cima de um ponto → rotulo (ponto × texto fixo)', 'rotulo', () => { const q = raizDe().querySelector('[data-ci="b-quadro"]'), alvo = q.querySelector('.cif-pp'), c = q.querySelector('.cif-canto'); c.style.right = 'auto'; c.style.left = alvo.style.left; c.style.top = alvo.style.top; c.style.transform = 'translate(-50%,-50%)'; }],
      ['nome da melhor apagado → rotulo (melhor sem nome)', 'rotulo', () => { const q = raizDe().querySelector('[data-ci="a-quadro"]'); q.querySelector('.cif-pv.melhor').remove(); }],
      ['ponto da feita apagado do gráfico B → semFeita', 'semFeita', () => { raizDe().querySelector('[data-ci="b-quadro"] .cif-pp.feita').remove(); }],
      ['ponto da melhor apagado do gráfico B → semMelhor', 'semMelhor', () => { raizDe().querySelector('[data-ci="b-quadro"] .cif-pp.melhor').remove(); }],
      ['coluna da melhor tirada da faixa → semMelhor (o ponto dela fica sem coluna)', 'semMelhor', () => { raizDe().querySelector('[data-ci="pisada-tab"] .cif-tv.melhor').remove(); }],
      ['coluna diz mostrar só as últimas com os dois botões ligados → modoErrado', 'modoErrado', () => { raizDe().querySelector('[data-ci="pisada"]').setAttribute('data-ci-vendo', 'ultimas'); }],
      ['coluna da feita sem a marca da feita na faixa → semFeita', 'semFeita', () => { raizDe().querySelector('[data-ci="pisada-tab"] .cif-tv.feita').classList.remove('feita'); }],
      ['ponto laranja do gráfico A trocado para outra volta → semFeita', 'semFeita', () => { raizDe().querySelector('[data-ci="a-quadro"] .cif-pp.feita').setAttribute('data-ci-pa', '999'); }],
      ['valor da rolagem em cima do nome → sobreposto', 'sobre', () => { const v = raizDe().querySelector('.cif-rol-v'); const esc = R(raizDe()).width / raizDe().offsetWidth; v.style.transform = 'translateX(-' + Math.round((R(v).left - R(raizDe().querySelector('.cif-rol-n')).left) / esc) + 'px)'; }],
    ];
    for (const [nome, campo, fazer] of planta) {
      await repinta();
      const antes = medir();
      let acusou = 0, erro = null;
      try { fazer(); await esp(120); acusou = medir()[campo].length; } catch (e) { erro = String(e); }
      await repinta();
      saida.controles.push({ prop, nome, limpaAntes: antes[campo].length === 0, acusou, depois: medir()[campo].length, erro });
    }
    // TELA ÚNICA 10/11: dia de pista = 5 voltas comparadas → 5 botões da FEITA (plantados: a gravação de 31/10 só tem 2)
    await repinta();
    const plantar5 = () => { const d = raizDe().querySelector('.cif-lado.d'), base = d.querySelector('.cif-v'); for (let k = 0; k < 5; k++) { let b = d.querySelectorAll('.cif-v')[k]; if (!b) { b = base.cloneNode(true); b.classList.remove('sel'); d.appendChild(b); } b.textContent = 'V' + (26 + k); } return d; };
    const cx = () => { const d = raizDe().querySelector('.cif-lado.d'), c = R(d.closest('.cif')), bs = [...d.querySelectorAll('.cif-v')].map(R); return { botoes: bs.length, foraDaCaixa: bs.filter((r) => r.right > c.right - 1 || r.bottom > c.bottom).length, linhas: [...new Set(bs.map((r) => Math.round(r.top)))].length }; };
    plantar5(); await esp(150);
    const o5 = medir();
    saida.feita5 = saida.feita5 || [];
    saida.feita5.push(Object.assign({ prop, ruins: ruins(o5), achados: ruins(o5) ? { cortado: o5.cortado, fora: o5.fora, encav: o5.encav, palco: o5.palco, entrada: o5.entrada, sobre: o5.sobre.slice(0, 8), transb: o5.transb } : undefined, folgaMin: o5.folgaMin, entFolga: o5.entFolga, css: o5.css }, cx()));
    // controle: a regra ANTIGA (uma linha só, sem quebra) com os mesmos 5 botões → tem de acusar botão fora da caixa
    const dV = raizDe().querySelector('.cif-lado.d'); dV.style.whiteSpace = 'nowrap'; for (const b of dV.querySelectorAll('.cif-v')) b.style.minWidth = '150px'; await esp(150);
    const oV = medir();
    saida.feita5.push(Object.assign({ prop, controle: 'botões largos numa linha só', ruins: ruins(oV), fora: oV.fora.length }, cx()));
    await repinta();
    const LONGA = 'acelerar mais cheio: saída 12,5 km/h abaixo (mínima igual)';   // a frase mais comprida que lerAcao escreve (cerebro-curva-inteira.js), com 2 algarismos antes da vírgula
    for (const pl of raizDe().querySelectorAll('[data-ci="foco-leitura"]')) pl.textContent = LONGA;
    await esp(200);
    const oL = medir();
    saida.leitura3 = saida.leitura3 || [];
    saida.leitura3.push({ prop, ruins: ruins(oL), linhas: [...raizDe().querySelectorAll('[data-ci="foco-leitura"]')].map((e) => Math.round(e.offsetHeight / parseFloat(getComputedStyle(e).lineHeight))), rolagem: raizDe().querySelector('[data-ci="rolagem"]').offsetHeight,
      achados: ruins(oL) ? { cortado: oL.cortado, fora: oL.fora, sobre: oL.sobre.slice(0, 8), transb: oL.transb } : undefined });
    await repinta();
    // DIA DE PISTA (30 passagens por curva): 10 voltas nos dois gráficos e na faixa, 5 botões da FEITA de verdade
    try {
      const D = await montarDenso(30); saida.denso = saida.denso || [];
      const pintar = async (i, f, modo) => { raizDe().outerHTML = D.html(D.Cm, i, { ponto: D.piM, feita: f == null ? undefined : f, modo }); if (LARG[prop]) document.documentElement.style.setProperty('--tv-larg', LARG[prop]); await esp(220); };
      for (let i = 0; i < D.Cm.trechos.length; i++) for (const modo of MODOS) {
        await pintar(i, null, modo);
        const fs = [...raizDe().querySelectorAll('.cif-lado.d [data-ci-feita]')].map((b) => Number(b.getAttribute('data-ci-feita')));
        for (const f of (fs.length ? fs : [null])) {
          if (f != null) await pintar(i, f, modo);
          const o = medir(), q = (sel) => raizDe().querySelectorAll(sel).length;
          // aqui a tela é desenhada direto com o jeito pedido (os botões da página não mudam): a coluna tem de mostrar ESSE jeito
          { const pedido = (modo.cinco ? 'cinco' : '') + (modo.cinco && modo.ultimas ? '+' : '') + (modo.ultimas ? 'ultimas' : ''); o.modoErrado = o.vendo === pedido ? [] : ['a coluna mostra «' + o.vendo + '» com «' + nomeModo(modo) + '» pedido à tela']; }
          saida.denso.push({ prop, curva: o.titulo, modo: nomeModo(modo), vendo: o.vendo, feita: o.feita, botoes: fs.length, linhasBotoes: [...new Set([...raizDe().querySelectorAll('.cif-lado.d .cif-v')].map((b) => Math.round(R(b).top)))].length, pontosA: q('[data-ci-pa]'), pontosB: q('[data-ci-pb]'), colunas: q('[data-ci-tvolta]'), denso: q('.cif-tg.denso'),
            css: o.css, folgaMin: o.folgaMin, ruins: ruins(o), letra: o.letra, quadros: o.quadros, nomes: o.nomes, ideal: o.ideal, nomesA: q('[data-ci-na]'), nomesB: q('[data-ci-nb]'),
            achados: ruins(o) ? { cortado: o.cortado, fora: o.fora, encav: o.encav, palco: o.palco, entrada: o.entrada, nan: o.nan, sobre: o.sobre.slice(0, 12), colado: o.colado, transb: o.transb, rotulo: o.rotulo.slice(0, 12), semFeita: o.semFeita, semMelhor: o.semMelhor, modoErrado: o.modoErrado, erro: o.erro } : undefined, feitaPecas: o.feitaPecas, feitaPedida: f });
        }
      }
    } catch (e) { saida.densoErro = String(e && e.stack || e); }
    await repinta();
  }
  return saida;
})()
