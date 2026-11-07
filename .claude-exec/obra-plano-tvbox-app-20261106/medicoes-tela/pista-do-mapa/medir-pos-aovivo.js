new Promise(function(res){
  var t0 = Date.now(), tIni = null, am = [], mud = 0, ult = null, n = 0, esc = 0, verdeVisto = 0, coresVistas = {}, incoer = 0, fantOculto = 0, fantN = 0, semBola = 0;
  var iv = setInterval(function(){
    var e = document.querySelector('.tv-posicao'), b = e && e.querySelector('[data-ps-bola]'), f = e && e.querySelector('[data-ps-fant]');
    var v = e && e.querySelector('[data-ps-v]'), vz = e && e.querySelector('[data-ps-vazio]'), lg = e && e.querySelector('[data-ps-leg]'), pi = e && e.querySelector('.ps-pista');
    var vis = b && b.style.display !== 'none';
    if(tIni == null){ var fv = f && f.style.display !== "none"; if(vis && fv) tIni = Date.now(); else if(Date.now() - t0 > 420000){ clearInterval(iv); res(JSON.stringify({ erro: 'fantasma não apareceu em 420 s', vazio: vz && vz.textContent })); } return; }
    n++;
    if(!vis){ semBola++; } else {
      var l = b.style.left; if(l !== ult){ mud++; ult = l; }
      var fr = (parseFloat(l) - 50) / 50, tx = v.textContent;
      var esperado = /no centro/.test(tx) ? 'c' : /esquerda/.test(tx) ? 'e' : 'd';
      if((esperado === 'e' && fr > 0) || (esperado === 'd' && fr < 0)) incoer++;
      coresVistas[b.style.background] = (coresVistas[b.style.background] || 0) + 1;
      if(b.classList.contains('ps-verde')) verdeVisto++;
      if(f.style.display !== 'none'){ fantN++; var W = pi.getBoundingClientRect().width; if(Math.abs(parseFloat(f.style.left) - parseFloat(l)) / 100 * W < 6) fantOculto++; }
    }
    if(n % 50 === 1) am.push({ t: Date.now() - tIni, bola: vis ? b.style.left : 'oculta', fant: f.style.display !== 'none' ? f.style.left : 'oculto', v: v.textContent, leg: lg.textContent, vazio: vz.style.display !== 'none' ? vz.textContent : '' });
    if(Date.now() - tIni > 30000){ clearInterval(iv);
      res(JSON.stringify({ esperouS: ((tIni - t0) / 1000).toFixed(1), leituras40ms: n, mudancasDaBolinhaPorS: (mud / 30).toFixed(1), semBola: semBola, ladoIncoerenteComTexto: incoer,
        cores: coresVistas, leiturasComAnelVerde: verdeVisto, fantasmaVisivelLeituras: fantN, fantasmaEscondidoAtrasDaBola: fantOculto,
        tvUltimaNoMapa: document.querySelectorAll('.tv-rastro .tv-ultima').length, amostras: am }));
    }
  }, 40);
})
