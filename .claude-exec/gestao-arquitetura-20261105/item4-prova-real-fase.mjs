// PECA-DE-PROVA: chamado por provas-item-4.sh (item 4 da fila da arquitetura, 06/11/2026) — também roda sozinho.
// Prova REAL da parte A (acelerar × rolar): passa as gravações de 31/10 pelo cérebro da TV de uma cópia do código
// (argumento 1 = raiz da cópia) e compara a fase de CADA ponto do rastro do mapa com a regra antiga (só G, ±0,10).
// Régua da «velocidade subindo» = a mesma do item4-medir-acel-rolar.py (F1): derivada ±6 leituras da velocidade
// do GPS, dt 0,1–1,0 s, acima de 30 km/h; subindo > +0,01 G, caindo < −0,01 G.
// A regra antiga sai do código da BASE quando a cópia da BASE é passada (argumento 2); sem ela, fica só a contagem.
// Uso: node item4-prova-real-fase.mjs <raiz REF> <raiz BASE|-> <gravação.json>...
// Saída: uma linha JSON por gravação {arq, pontos, embaloSubindo, viraramAcel, pctVirou, freioIgual, freioDif,
//        mudaramFora, meioCentrado, acelCaindo, embaloSemQueda} e, no fim, «RESULTADO: …».
import { readFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
import path from 'node:path';

const [raizRef, raizBase, ...arqs] = process.argv.slice(2);
if (!raizRef || !arqs.length) { console.error('uso: node item4-prova-real-fase.mjs <raiz REF> <raiz BASE|-> <gravação.json>...'); process.exit(2); }
const G = 9.80665;
const carregarCerebro = async (raiz) => ({
  tv: await import(pathToFileURL(path.join(raiz, 'web/command-box/cerebro/cerebro-gps-tv.js')).href),
  pv: await import(pathToFileURL(path.join(raiz, 'web/command-box/cerebro/cerebro-pagina-volta.js')).href),
});
const ref = await carregarCerebro(raizRef);
const base = raizBase && raizBase !== '-' ? await carregarCerebro(raizBase) : null;

function linhasDe(arq) {
  const partes = JSON.parse(readFileSync(arq, 'utf8'));
  const out = [];
  for (const p of partes) {
    if (p.parte === 0) continue;
    const a = typeof p.amostras === 'string' ? JSON.parse(p.amostras) : p.amostras;
    out.push(...a);
  }
  out.sort((x, y) => x.Seq - y.Seq);
  return out;
}
// passa os pontos pelo cérebro e devolve, para cada ponto do rastro, o índice do ponto que o criou e o objeto
function rastroComIndice(mod, pontos) {
  const c = mod.tv.criarCerebroGpsTv();
  const lista = [];
  let arr = null, len = 0;
  pontos.forEach((p, i) => {
    c.feedGps({ ...p, tWall: p.t });
    const a = c.snapshot(null).mapa.volta;
    if (a !== arr) { arr = a; len = 0; }
    while (len < a.length) { lista.push({ i, q: a[len] }); len++; }
  });
  return lista;
}

let ruins = 0, comDado = 0; const semDado = [];
for (const arq of arqs) {
  const pontos = ref.pv.pontosDaGravacao(linhasDe(arq));
  const t = pontos.map(p => p.t / 1000), v = pontos.map(p => (p.kmh ?? 0) / 3.6);
  const W = 6;
  const tendencia = (i) => {
    if (i < W || i + W >= pontos.length) return null;
    const dt = t[i + W] - t[i - W];
    if (dt <= 0.1 || dt > 1.0 || v[i] * 3.6 < 30) return null;
    const a = (v[i + W] - v[i - W]) / dt / G;
    return a > 0.01 ? 'sobe' : (a < -0.01 ? 'cai' : 'estavel');
  };
  // Régua (4) do revisor (06/11): derivada CENTRADA ±0,5 s da velocidade do aparelho, calculada aqui direto dos pontos
  // da gravação (não pelo cérebro); dt real 0,9–1,5 s, senão null. Na faixa do meio do G (−0,10 < gLong < +0,10) o
  // ponto final do rastro tem de seguir essa derivada: «acel» com dv ≤ −1,05 km/h/s ou «embalo» com dv > −0,95 = erro
  // (folga de ±0,05 em torno do limite −1,0). Sem o acerto centrado (M3) a ponta provisória fica e esta régua pega.
  const dvCentrado = (i) => {
    const tc = pontos[i].t; let a = i, b = i;
    while (a > 0 && pontos[a].t > tc - 500) a--;
    while (b < pontos.length - 1 && pontos[b].t < tc + 500) b++;
    const dt = pontos[b].t - pontos[a].t;
    if (pontos[a].kmh == null || pontos[b].kmh == null || dt < 900 || dt > 1500) return null;
    return (pontos[b].kmh - pontos[a].kmh) / (dt / 1000);
  };
  const novo = rastroComIndice(ref, pontos);
  const antigo = base ? rastroComIndice(base, pontos) : null;
  const r = { arq: path.basename(arq), pontos: novo.length, comFase: 0, embaloSubindo: 0, viraramAcel: 0,
    freioIgual: 0, freioDif: 0, mesmoLugar: true, mudaramFora: 0, acelViraEmbalo: 0, acelViraEmbaloSubindo: 0,
    meioCentrado: 0, acelCaindo: 0, embaloSemQueda: 0, trocas: {} };
  novo.forEach(({ i, q }) => {
    const g = pontos[i].gLong;
    if (q.fase == null || !(g > -0.1 && g < 0.1)) return;
    const d = dvCentrado(i); if (d == null) return;
    r.meioCentrado++;
    if (q.fase === 'acel' && d <= -1.05) r.acelCaindo++;
    if (q.fase === 'embalo' && d > -0.95) r.embaloSemQueda++;
  });
  if (antigo && antigo.length !== novo.length) r.mesmoLugar = false;
  novo.forEach(({ i, q }, k) => {
    const velha = antigo ? antigo[k].q.fase : (q.fase == null ? null : ref.tv.faseDe(pontos[i].gLong));
    if (antigo && (antigo[k].i !== i || antigo[k].q.x !== q.x || antigo[k].q.y !== q.y)) r.mesmoLugar = false;
    if (q.fase == null && velha == null) return;
    r.comFase++;
    if (velha === 'freio' || q.fase === 'freio') { if (velha === q.fase) r.freioIgual++; else r.freioDif++; return; }
    const tend = tendencia(i);
    if (velha !== q.fase) { const k2 = `${velha}>${q.fase}:${tend}`; r.trocas[k2] = (r.trocas[k2] || 0) + 1; }
    if (velha === 'acel' && q.fase === 'embalo') { r.acelViraEmbalo++; if (tend === 'sobe') r.acelViraEmbaloSubindo++; }
    if (velha === 'embalo' && tend === 'sobe') { r.embaloSubindo++; if (q.fase === 'acel') r.viraramAcel++; }
    else if (velha !== q.fase && tend !== 'sobe' && tend !== 'cai') r.mudaramFora++;
  });
  r.pctVirou = r.embaloSubindo ? Math.round(1000 * r.viraramAcel / r.embaloSubindo) / 10 : null;
  console.log(JSON.stringify(r));
  // regressão: ponto que era aceleração com a velocidade SUBINDO não pode virar embalo
  if (r.embaloSubindo > 0) comDado++; else semDado.push(r.arq);
  if (r.comFase > 0 && (r.pctVirou == null || r.pctVirou < 90 || r.freioDif > 0 || !r.mesmoLugar || r.acelViraEmbaloSubindo > 0
    || r.acelCaindo > 0 || r.embaloSemQueda > 0)) ruins++;
  // a régua centrada também é fail-closed: gravação com cor e sem nenhum ponto na faixa do meio com derivada = régua cega
  if (r.comFase > 0 && r.embaloSubindo > 0 && r.meioCentrado === 0) ruins++;
}
// fail-closed: gravação sem nenhum «embalo com velocidade subindo» (ex.: a tarde de 31/10, sem zero = sem cor) não prova nada;
// ela é declarada à parte e o aceite exige pelo menos 2 gravações COM dado (triagem do verde, 06/11).
if (semDado.length) console.log(`sem dado (nenhum ponto «embalo com velocidade subindo» na regra antiga): ${semDado.join(', ')}`);
if (comDado < 2) ruins++;
console.log(`RESULTADO: ${ruins === 0 ? 'APROVADO' : 'REPROVADO'} (${comDado} gravação(ões) com dado de ${arqs.length}, ${ruins} ruim(ns); aceite = ≥ 90% do «embalo com velocidade subindo» vira aceleração, freio idêntico ponto a ponto, faixa do meio segue a derivada centrada)`);
process.exit(ruins === 0 ? 0 : 1);
