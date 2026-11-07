// espera-bolinha-2.js — tempo até a bolinha da linha de posição aparecer, contado da CARGA da página (performance.now()
// começa na navegação), mais a versão do cérebro na aba (chave pontoAgora no snapshot) e o estado da volta naquela hora.
// Uso: chrome-dev.sh js "$(cat espera-bolinha-2.js)" "x=<aba>"  — rodar logo depois de abrir a aba.
new Promise(function(res){
  var iniS = performance.now() / 1000, vazios = {}, n = 0, primeiroFresco = null;
  var iv = setInterval(function(){
    var e = document.querySelector('.tv-posicao'), b = e && e.querySelector('[data-ps-bola]'), vz = e && e.querySelector('[data-ps-vazio]');
    var s = window.__tvGps && window.__tvGps.snapshot ? window.__tvGps.snapshot() : null;
    if(primeiroFresco == null && s && s.fresco) primeiroFresco = performance.now() / 1000;
    n++; var k = vz ? vz.textContent : '(sem elemento)'; vazios[k] = (vazios[k] || 0) + 1;
    if(b && b.style.display !== 'none'){
      clearInterval(iv);
      var leg = e.querySelector('[data-ps-leg]'), v = e.querySelector('[data-ps-v]');
      res(JSON.stringify({ medicaoComecouS: iniS.toFixed(1), bolinhaDesdeACargaS: (performance.now() / 1000).toFixed(1),
        jaEstavaNa1aLeitura: n === 1, canalFrescoDesdeACargaS: primeiroFresco == null ? null : primeiroFresco.toFixed(1),
        versaoNova: !!(s && 'pontoAgora' in s), voltaAtual: s && s.voltaAtual ? s.voltaAtual.n : null,
        voltasFechadas: s && s.voltas ? s.voltas.length : null, legenda: leg && leg.textContent, texto: v && v.textContent, textosAntes: vazios }));
    } else if(performance.now() / 1000 - iniS > 200){ clearInterval(iv); res(JSON.stringify({ erro: 'sem bolinha em 200 s', versaoNova: !!(s && 'pontoAgora' in s), textosAntes: vazios })); }
  }, 100);
})
