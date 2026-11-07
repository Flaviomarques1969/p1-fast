// node-smoke-cockpit-curva-pela-linha.mjs — CATRACA de web/cockpit/curva-pela-linha.js (PISTA ÚNICA, 07/11/2026).
// Roda a gravação que o cockpit do notebook toca (web/cockpit/fixtures/volta-real-pista-24-05.json) pela peça nova e
// pela regra antiga da tela (entrou = 40 m do ápice, saiu = 60 m), e confere — lista de curvas lida da CASA, não à mão:
//  C1 toda curva da casa é percorrida (entrada → saída) pelo menos uma vez;
//  C2 em toda passagem o ponto mais perto do ápice fica ENTRE a entrada e a saída, a menos de 40 m do ápice;
//  C3 nenhuma passagem perdida: toda passagem da regra antiga cabe dentro de uma passagem nova da mesma curva;
//  C4 a entrada nova vem ANTES (ou junto) da antiga em toda passagem casada;
//  C7 passagem fechada pela rede de segurança (sem cruzar a saída) NÃO vale — é a saída do box;
//  C6 salto do GPS (> 100 m em < 1 s) não cruza linha; passo de corrida com relógio de 1 ms (armadilha) não é salto;
//  C5 as telas usam a peça: cockpit-volta-real.html (notebook) e cockpit-app.html (iPhone) importam passoCurva e não
//     têm mais a regra do raio; C8 a cópia do iPhone é idêntica à da web; C9 com o detector do iPhone as passagens
//     saem iguais às da web.
// Controles (resultado oposto obrigatório): curva com a linha de entrada fora da pista → C1 reprova; regra antiga
// reprova C4 contra ela mesma deslocada (entrada depois); sem o filtro de salto → C2 reprova (passagem falsa no box).
import { readFileSync } from 'node:fs';
import { CASA_PISTA } from '../tools/gerar-entradas-pista.mjs';
import { curvasDaCasa, passoCurva, ehSaltoGps } from '../web/cockpit/curva-pela-linha.js';

const RAIZ = new URL('../', import.meta.url).pathname;
let ok = 0, fail = 0;
const t = (nome, cond, extra) => { if (cond) { ok++; console.log('  ok ', nome); } else { fail++; console.log('  FAIL', nome, extra ?? ''); } };

function metros(a, b) {   // a MESMA conta da tela (cockpit-volta-real.html)
  const R = 6378137, r = Math.PI / 180;
  const la1 = a.lat * r, la2 = b.lat * r;
  const x = (b.lng - a.lng) * r * Math.cos((la1 + la2) / 2);
  const y = (la2 - la1);
  return Math.sqrt(x * x + y * y) * R;
}

const casa = JSON.parse(readFileSync(RAIZ + CASA_PISTA, 'utf8')).trechos;
const CURVAS = curvasDaCasa(casa);
const grav = JSON.parse(readFileSync(RAIZ + 'web/cockpit/fixtures/volta-real-pista-24-05.json', 'utf8'));
const pts = grav.pista.map(p => ({ t: p.t, lat: p.lat, lng: p.lon }));
t('fonte: casa com curvas e gravação com pontos', CURVAS.length > 0 && pts.length > 100, `${CURVAS.length} curvas, ${pts.length} pontos`);

/** Passagens pela peça nova. */
function passagensNovas(curvas, passo = passoCurva) {
  const out = []; let ativa = null, prev = null;
  for (let i = 0; i < pts.length; i++) {
    const pos = pts[i];
    const r = passo(ativa && ativa.c, prev, pos, curvas, metros);
    if (r.saiu) { ativa.fim = i; ativa.valida = r.valida; out.push(ativa); ativa = null; }
    if (r.entrou) ativa = { c: r.entrou, ini: i };
    prev = pos;
  }
  return out;
}
/** Passagens pela regra antiga da tela (40/60 m do ápice). */
function passagensAntigas(curvas, RAIO = 40, SAIR = 60) {
  const out = []; let ativa = null;
  for (let i = 0; i < pts.length; i++) {
    const pos = pts[i];
    if (!ativa) {
      let best = null, bd = Infinity;
      for (const c of curvas) { const d = metros(pos, c.apice); if (d < bd) { bd = d; best = c; } }
      if (best && bd <= RAIO) ativa = { c: best, ini: i };
    } else if (metros(pos, ativa.c.apice) > SAIR) { ativa.fim = i; out.push(ativa); ativa = null; }
  }
  return out;
}
const maisPerto = (p) => { let k = p.ini, d = Infinity; for (let i = p.ini; i <= p.fim; i++) { const x = metros(pts[i], p.c.apice); if (x < d) { d = x; k = i; } } return { k, d }; };

const todas = passagensNovas(CURVAS), antigas = passagensAntigas(CURVAS);
const novas = todas.filter(p => p.valida), pelaRede = todas.filter(p => !p.valida);
for (const c of CURVAS) {
  const n = novas.filter(p => p.c.id === c.id), a = antigas.filter(p => p.c.id === c.id);
  console.log(`     · ${c.nome}: ${n.length} passagens novas (${n.map(p => ((pts[p.fim].t - pts[p.ini].t) / 1000).toFixed(0) + 's').join(' ')}) · ${a.length} antigas`);
}
const semPassagem = (lista, curvas) => curvas.filter(c => !lista.some(p => p.c.id === c.id)).map(c => c.nome);
t('C1 toda curva da casa é percorrida (entrada → saída) pelo menos uma vez', semPassagem(novas, CURVAS).length === 0, semPassagem(novas, CURVAS).join(', '));
const ruinsC2 = (lista) => lista.filter(p => { const m = maisPerto(p); return !(m.d <= 40 && m.k > p.ini && m.k < p.fim); })
  .map(p => `${p.c.nome}@${p.ini}: ${maisPerto(p).d.toFixed(0)} m`);
const c2 = ruinsC2(novas);
t('C2 em toda passagem o ponto mais perto do ápice fica entre entrada e saída, a menos de 40 m', c2.length === 0, c2.join(' | '));
// C7 — passagem que fecha pela rede (sem cruzar a saída) não vale; na gravação são poucas e longe do ápice
const descR = pelaRede.map(p => `${p.c.nome}@${p.ini}: ${maisPerto(p).d.toFixed(0)} m do ápice`);
t(`C7 só ${pelaRede.length} de ${todas.length} passagens fecham pela rede, e nenhuma passa a menos de 40 m do ápice (não é curva perdida)`,
  pelaRede.length <= 2 && pelaRede.every(p => maisPerto(p).d > 40), descR.join(' | '));
t('controle: contando as da rede como válidas → C2 reprova', ruinsC2(todas).length > 0, ruinsC2(todas).join(' | '));
const abertasNoLigar = (lista) => lista.filter(p => p.ini < 5).map(p => `${p.c.nome}@${p.ini} (${((pts[p.fim].t - pts[p.ini].t) / 1000).toFixed(0)} s)`);
// C6 — os passos lidos da própria gravação, nada à mão
const passos = pts.slice(1).map((p, j) => ({ i: j + 1, d: metros(pts[j], p), dt: p.t - pts[j].t, salto: ehSaltoGps(pts[j], p, metros) }));
const saltos = passos.filter(x => x.salto);
t('C6 a gravação tem salto do GPS e todos são do ligar do receptor (5 primeiros pontos)', saltos.length > 0 && saltos.every(x => x.i < 5),
  saltos.map(x => `${x.i}:${x.d.toFixed(0)}m/${x.dt}ms`).join(' '));
t('C6 com o filtro, nenhuma curva abre nos pontos do ligar do receptor', abertasNoLigar(todas).length === 0, abertasNoLigar(todas).join(' | '));
const relogio1ms = passos.filter(x => x.i >= 5 && x.dt < 50 && x.d > 20);
t(`C6 os ${relogio1ms.length} passos de corrida com relógio < 50 ms (20–100 m) NÃO são salto`, relogio1ms.length > 0 && relogio1ms.every(x => !x.salto),
  relogio1ms.filter(x => x.salto).map(x => x.i).join(','));
const casadaEm = (lista, a) => lista.find(p => p.c.id === a.c.id && p.ini <= a.ini && p.fim >= a.ini);
const casada = (a) => casadaEm(novas, a);
const perdidas = antigas.filter(a => !casada(a)).map(a => `${a.c.nome}@${a.ini}`);
t(`C3 nenhuma passagem perdida: as ${antigas.length} da regra antiga cabem numa passagem nova da mesma curva`, perdidas.length === 0, perdidas.join(', '));
/** C4: quanto a entrada da lista adianta a antiga, por passagem casada (s). Todos ≥ 0 = aprova. */
const adiantamentos = (lista) => antigas.map(a => { const n = casadaEm(lista, a); return n ? (pts[a.ini].t - pts[n.ini].t) / 1000 : null; }).filter(x => x != null);
const adiant = adiantamentos(novas);
t('C4 a entrada nova vem antes (ou junto) da antiga em toda passagem casada', adiant.length > 0 && adiant.every(s => s >= 0), adiant.join(','));
console.log(`     · entrada nova antecipa a antiga em ${Math.min(...adiant).toFixed(0)}–${Math.max(...adiant).toFixed(0)} s (gravação a ~1 ponto/s)`);

// C5 a tela usa a peça
const tela = readFileSync(RAIZ + 'web/cockpit/cockpit-volta-real.html', 'utf8');
t('C5 cockpit-volta-real.html importa passoCurva/curvasDaCasa de ./curva-pela-linha.js', /import\s*\{[^}]*passoCurva[^}]*\}\s*from\s*'\.\/curva-pela-linha\.js'/.test(tela) && tela.includes('curvasDaCasa('));
t('C5 cockpit-volta-real.html não decide mais a curva pelo raio do ápice (RAIO/SAIR)', !/const RAIO = 40, SAIR = 60;/.test(tela) && !/bd <= RAIO/.test(tela));
// C5 também no cockpit do iPhone (cockpit-app.html). O cockpit-app-replay.html é backup que nenhuma tela abre — fora.
const DIR_IOS = 'ios/p1fast-ios/Resources/Cockpit/';
const telaIos = readFileSync(RAIZ + DIR_IOS + 'cockpit-app.html', 'utf8');
t('C5 cockpit-app.html (iPhone) importa passoCurva/curvasDaCasa de ./curva-pela-linha.js', /import\s*\{[^}]*passoCurva[^}]*\}\s*from\s*'\.\/curva-pela-linha\.js'/.test(telaIos) && telaIos.includes('curvasDaCasa('));
t('C5 cockpit-app.html (iPhone) não decide mais a curva pelo raio do ápice (RAIO/SAIR)', !/const RAIO = 40, SAIR = 60;/.test(telaIos) && !/bd <= RAIO/.test(telaIos));

// C8 a cópia do iPhone é IDÊNTICA à da web (o app empacota a pasta Cockpit; não pode haver duas regras)
const { createHash } = await import('node:crypto');
const md5 = (p) => createHash('md5').update(readFileSync(RAIZ + p)).digest('hex');
t('C8 ios/…/Cockpit/curva-pela-linha.js tem o mesmo md5 de web/cockpit/curva-pela-linha.js',
  md5(DIR_IOS + 'curva-pela-linha.js') === md5('web/cockpit/curva-pela-linha.js'));

// C9 com o detector DO iPHONE (a cópia importa o trecho-detector.js da pasta dele, que difere do da web em kLat) e a casa
// que o app empacota, as passagens saem IGUAIS às da web na mesma gravação.
const ios = await import(new URL('../' + DIR_IOS + 'curva-pela-linha.js', import.meta.url).href);
const casaIos = JSON.parse(readFileSync(RAIZ + DIR_IOS + 'BARRAS-BRASILIA-FLAVIO-APROVADO-2026-05-27.json', 'utf8'));
const arrIos = Array.isArray(casaIos) ? casaIos : (casaIos.segments || casaIos.curvas || casaIos.barras || casaIos.trechos || Object.values(casaIos).find(Array.isArray));
const CURVAS_IOS = ios.curvasDaCasa(arrIos);
const assinatura = (lista) => lista.map(p => `${p.c.id}:${p.ini}-${p.fim}:${p.valida ? 'v' : 'r'}`).join(' ');
const todasIos = passagensNovas(CURVAS_IOS, ios.passoCurva);
t(`C9 passagens com o detector do iPhone = as da web (${todas.length} passagens)`, assinatura(todasIos) === assinatura(todas),
  `\n       web: ${assinatura(todas)}\n       ios: ${assinatura(todasIos)}`);
t('controle: lista do iPhone com 1 passagem a menos → C9 reprova', assinatura(todasIos.slice(1)) !== assinatura(todas));

// controles
const fora = CURVAS.map((c, i) => i ? c : { ...c, entrada: { a: { lat: c.entrada.a.lat + 0.02, lng: c.entrada.a.lng }, b: { lat: c.entrada.b.lat + 0.02, lng: c.entrada.b.lng } } });
t(`controle: ${CURVAS[0].nome} com a entrada fora da pista → C1 reprova`, semPassagem(passagensNovas(fora), fora).includes(CURVAS[0].nome));
// lista fabricada: cada passagem nova começando 2 pontos DEPOIS da antiga casada (e indo até o fim dela)
const atrasada = antigas.map(a => ({ c: a.c, ini: a.ini + 2, fim: (casada(a) || a).fim }));
const adAtrasada = antigas.map(a => { const n = atrasada.find(p => p.c.id === a.c.id && p.ini === a.ini + 2); return (pts[a.ini].t - pts[n.ini].t) / 1000; });
t('controle: entrada 2 pontos DEPOIS da antiga → C4 reprova', adAtrasada.length > 0 && !adAtrasada.every(s => s >= 0), adAtrasada.join(','));

// sem o filtro: a distância do passo prev→pos chega zerada à peça, o resto da conta segue igual
const semFiltro = (ativa, prev, pos, curvas, m) => passoCurva(ativa, prev, pos, curvas, (a, b) => (a === prev && b === pos ? 0 : m(a, b)));
const ligarSem = abertasNoLigar(passagensNovas(CURVAS, semFiltro));
t('controle: sem o filtro de salto → o salto do ligar abre curva no box (a tela acenderia o nome dela)', ligarSem.length > 0, ligarSem.join(' | '));
// régua de m/s (a que a ficha anotou às 13h01) descartaria passo de corrida → prova que a régua de distância é a certa
const reguaMs = relogio1ms.filter(x => x.dt <= 0 || x.d / (x.dt / 1000) > 100);
t('controle: régua de velocidade (> 100 m/s) descartaria passo de corrida de verdade', reguaMs.length > 0, `${reguaMs.length} passos`);

console.log(`\nPLACAR: ${ok}/${ok + fail}`);
if (fail) { console.log(`RESULTADO: REPROVADO (${fail} falha${fail > 1 ? 's' : ''})`); process.exit(1); }
console.log('RESULTADO: APROVADO');
