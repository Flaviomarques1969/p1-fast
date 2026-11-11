(async () => {
  // AUDITORIA (só leitura): a tela que o navegador mostra × a mesma tela refeita por fora da página, pelo caminho da catraca
  // (gravação 31/10 baixada de novo → replay → sessão inteira → casas novas da Frenagem e do Ponto ideal → Curva inteira → desenho).
  const esp = (ms) => new Promise((r) => setTimeout(r, ms));
  const raizDe = () => document.querySelector('[data-pix="curva-inteira"]');
  for (let k = 0; k < 60 && !(raizDe() && raizDe().querySelector('[data-ci="freada"]')); k++) await esp(500);
  if (!raizDe()) return JSON.stringify({ erro: 'a Curva inteira não nasceu' });
  const B = '/web/command-box/';
  const [vis, gps, rep, idx, ci, tela] = await Promise.all([import(B + 'cerebro/cerebro-tv-visoes.js'), import(B + 'cerebro/cerebro-gps-tv.js'), import(B + 'replay-tv.js'), import(B + 'cerebro/cerebro-replay.js'),
    import(B + 'cerebro/cerebro-curva-inteira.js'), import(B + 'curva-inteira-tela.js')]);
  const resp = await fetch(B + 'fixtures/volta-sozinha-2026-10-31/sessao-2026-10-31T14-19-34-408.json.gz');
  const txt = await new Response(resp.body.pipeThrough(new DecompressionStream('gzip'))).text();
  const partes = JSON.parse(txt), linhas = [];
  for (const r of [...partes].sort((a, b) => a.parte - b.parte)) { if (!r || r.parte === 0) continue; const a = typeof r.amostras === 'string' ? JSON.parse(r.amostras) : r.amostras; if (Array.isArray(a)) linhas.push(...a); }
  const { pontos } = await rep.carregarSessaoReplay('sessao-2026-10-31T14-19-34-408', { baixarSessao: async () => linhas });
  const si = idx.indexarSessao(pontos, () => gps.criarCerebroGpsTv({ guardarVoltas: true, guardarPontos: true })).sessaoInteira;
  const casaF = vis.criarFrenagemDaSessao(), casaP = vis.criarPontoIdealDaSessao(casaF);
  const P = casaP.ler(si.cerebro, si.snap), FR = casaF.ler(si.cerebro, si.snap), pagina = casaF.pagina();
  const C = ci.curvaInteiraDoPacote(pagina, FR, P);
  const visao = raizDe().closest('.tv-visao') || document.body;
  const saida = { visao: { camadas: visao.querySelectorAll('[data-pi-modo]').length, mapa: visao.querySelectorAll('.pix-mapa,[data-pix="mapa"]').length, botaoCurvaInteira: visao.querySelectorAll('[data-pi-curva],.curva-botao').length,
      telas: visao.querySelectorAll('[data-pix="curva-inteira"]').length, colunas: raizDe().getAttribute('data-ci-colunas'), caixas: [...raizDe().querySelectorAll('.cif')].map((c) => c.getAttribute('data-ci')).join(' · '),
      enderecoTemCurva: /[?&]curva=/.test(location.search) }, curvas: [] };
  const norm = (h) => { const t = document.createElement('template'); t.innerHTML = h; return t.content.firstElementChild.outerHTML; };
  for (let i = 0; i < C.trechos.length; i++) {
    const linha = raizDe().querySelector('[data-ci-rol-curva][data-curva="' + i + '"]');
    if (!linha) { saida.curvas.push({ i, erro: 'linha da curva não achada' }); continue; }
    linha.click(); await esp(700);
    const viva = raizDe().outerHTML, feita = raizDe().querySelector('[data-ci="freada"]').getAttribute('data-ci-feita-volta');
    const refeita = norm(tela.htmlCurvaInteira(C, i, { ponto: P }));
    let dif = -1; if (viva !== refeita) { const n = Math.min(viva.length, refeita.length); for (dif = 0; dif < n && viva[dif] === refeita[dif]; dif++); }
    saida.curvas.push({ i, nome: C.trechos[i].nome, ok: C.trechos[i].ok, feita, igual: viva === refeita, tamViva: viva.length, tamRefeita: refeita.length,
      primeiraDiferenca: dif < 0 ? null : { em: dif, viva: viva.slice(Math.max(0, dif - 60), dif + 90), refeita: refeita.slice(Math.max(0, dif - 60), dif + 90) } });
  }
  return JSON.stringify(saida);
})()
