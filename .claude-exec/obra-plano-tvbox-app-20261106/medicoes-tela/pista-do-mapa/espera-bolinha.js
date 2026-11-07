new Promise(function(res){
  var t0 = performance.now(), tCarroMapa = null, vazios = {}, n = 0;
  var iv = setInterval(function(){
    var e = document.querySelector('.tv-posicao'), b = e && e.querySelector('[data-ps-bola]'), vz = e && e.querySelector('[data-ps-vazio]');
    var s = window.__tvGps && window.__tvGps.snapshot ? window.__tvGps.snapshot() : null;
    var mapa = s && s.mapa && ((s.mapa.volta && s.mapa.volta.length) || 0);
    if(tCarroMapa == null && window.__tvGps && window.__tvGps.ativo && s && s.fresco) tCarroMapa = performance.now() - t0;
    n++; var k = vz ? vz.textContent : '(sem elemento)'; vazios[k] = (vazios[k] || 0) + 1;
    if(b && b.style.display !== 'none'){ clearInterval(iv); res(JSON.stringify({ bolinhaApareceuS: ((performance.now() - t0) / 1000).toFixed(1), canalComCarroFrescoS: tCarroMapa == null ? null : (tCarroMapa / 1000).toFixed(1), voltaAtual: s && s.voltaAtual && s.voltaAtual.n, textosAntes: vazios })); }
    else if(performance.now() - t0 > 200000){ clearInterval(iv); res(JSON.stringify({ erro: 'sem bolinha em 200 s', canalComCarroFrescoS: tCarroMapa == null ? null : (tCarroMapa / 1000).toFixed(1), textosAntes: vazios })); }
  }, 200);
})
