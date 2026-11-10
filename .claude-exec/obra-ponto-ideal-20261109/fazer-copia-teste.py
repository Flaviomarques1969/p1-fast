# cópia TEMPORÁRIA da TV web com passagens sintéticas (só para foto; apagada depois). Uso: python3 fazer-copia-teste.py <N>
import sys
N=int(sys.argv[1]); src='_design-reference/mockup-command-box-vista-piloto.html'; dst='_design-reference/.teste-ponto-calor-TEMP.html'
s=open(src).read()
imp="  import { VISOES, visaoDe, visaoVizinha, criarFrenagemDaSessao, criarPontoIdealDaSessao,"
assert s.count(imp)==1
s=s.replace(imp,"  import { multiplicarParaTeste as __mult } from '../tests/apoio-ponto-ideal-sintetico.mjs';\n  import { analisarPontoIdeal as __anal } from '../web/command-box/cerebro/cerebro-frenagem-custo.js';\n"+
 "  const __teste = (fr) => ({ ler(c, snap){ const f = fr.ler(c, snap); if(this._f === f) return this._p; this._f = f; const m = __mult(fr.pagina(), f, %d); return (this._p = __anal(m.pagina, m.fr)); } });\n" % N + imp)
for a in ["ponto = criarPontoIdealDaSessao(frenagem), leitor","ponto = criarPontoIdealDaSessao(frenagem); leitor"]:
    assert s.count(a)==1; s=s.replace(a,a.replace("criarPontoIdealDaSessao(frenagem)","__teste(frenagem)"))
s=s.replace('<span class="tvv-tit">Ponto ideal de freada</span>','<span class="tvv-tit">Ponto ideal de freada</span><span style="color:#FF8A7A;font-weight:700">TESTE %d SINTÉTICAS</span>' % N,1)
open(dst,'w').write(s); print(dst)
