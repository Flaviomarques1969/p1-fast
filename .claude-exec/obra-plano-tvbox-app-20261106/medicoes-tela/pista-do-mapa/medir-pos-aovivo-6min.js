new Promise(function(res){
  var t0 = Date.now(), tIni = null, n = 0, mud = 0, ult = null, semBola = 0, incoer = 0, cores = {}, verde = 0, porFant = {}, legendas = {}, am = [], W = null, D = null;
  var iv = setInterval(function(){
    var e = document.querySelector('.tv-posicao'), b = e && e.querySelector('[data-ps-bola]'), f = e && e.querySelector('[data-ps-fant]');
    var v = e && e.querySelector('[data-ps-v]'), lg = e && e.querySelector('[data-ps-leg]'), pi = e && e.querySelector('.ps-pista');
    var vis = b && b.style.display !== 'none';
    if(tIni == null){ if(vis) tIni = Date.now(); else if(Date.now() - t0 > 240000){ clearInterval(iv); res(JSON.stringify({ erro: 'carro não apareceu em 240 s' })); } return; }
    n++; if(W == null && pi){ W = pi.getBoundingClientRect().width; D = b.getBoundingClientRect().width; }
    var L = lg.textContent; legendas[L.replace(/\(v\d+\)/, '(vN)').replace(/a v\d+/, 'a vN')] = (legendas[L.replace(/\(v\d+\)/, '(vN)').replace(/a v\d+/, 'a vN')] || 0) + 1;
    if(!vis){ semBola++; } else {
      var l = b.style.left; if(l !== ult){ mud++; ult = l; }
      var fr = (parseFloat(l) - 50) / 50, tx = v.textContent, esp = /no centro/.test(tx) ? 'c' : /esquerda/.test(tx) ? 'e' : 'd';
      if((esp === 'e' && fr > 0) || (esp === 'd' && fr < 0)) incoer++;
      cores[b.style.background] = (cores[b.style.background] || 0) + 1;
      if(b.classList.contains('ps-verde')) verde++;
      var m = /\(v(\d+)\)/.exec(L), k = m ? 'v' + m[1] : 'sem';
      var o = porFant[k] || (porFant[k] = { leituras: 0, escondido: 0, dPx: [] });
      o.leituras++;
      if(m && f.style.display !== 'none'){ var d = Math.abs(parseFloat(f.style.left) - parseFloat(l)) / 100 * pi.getBoundingClientRect().width; o.dPx.push(d); if(d < 6) o.escondido++; }
    }
    if(n % 250 === 1) am.push({ t: Date.now() - tIni, bola: vis ? b.style.left : 'oculta', fant: f.style.display !== 'none' ? f.style.left : 'oculto', v: v.textContent, leg: L });
    if(Date.now() - tIni > 360000){ clearInterval(iv);
      for(var k2 in porFant){ var a = porFant[k2].dPx.sort(function(p, q){ return p - q; }); porFant[k2].dPxMediana = a.length ? +a[a.length >> 1].toFixed(1) : null; porFant[k2].dPxP10 = a.length ? +a[Math.floor(a.length * .1)].toFixed(1) : null; delete porFant[k2].dPx; }
      var s = window.__tvGps.snapshot();
      res(JSON.stringify({ esperouS: ((tIni - t0) / 1000).toFixed(1), leituras40ms: n, mudancasPorS: (mud / 360).toFixed(1), semBola: semBola, ladoIncoerente: incoer, cores: cores, leiturasComAnelVerde: verde,
        larguraPilulaPx: W, bolinhaPx: D, porFantasma: porFant, legendas: legendas, tvUltimaNoMapa: document.querySelectorAll('.tv-rastro .tv-ultima').length,
        voltasDoCerebro: (s.voltas || []).map(function(w){ return { n: w.n, t: w.tempoS, desc: w.descarte || null }; }), amostras: am }));
    }
  }, 40);
})
