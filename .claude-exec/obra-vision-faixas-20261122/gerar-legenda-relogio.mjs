// Gera _design-reference/legenda-relogio-vision.html — a LEGENDA de um reloginho da aba Vision (pedido do Flávio, 22/11 ~20h:
// «faz um desenho de um reloginho dele e me explica [...] o que significa cada limite ali [...] pega um completo e me explica o que é cada um»).
// Tudo nasce da FONTE: o desenho é o svgVision DE VERDADE (extraído da TV web), o pacote vem do cérebro (criarLeitorMotor + pacoteMotor,
// com a vigia de motor-faixas.js) e os números da tabela saem de FAIXAS_MOTOR / CONDICOES / CONJUNTOS_RISCO. Nada de número digitado aqui.
// Uso (da raiz do repositório): node .claude-exec/obra-vision-faixas-20261122/gerar-legenda-relogio.mjs
import { readFileSync, writeFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { criarLeitorMotor, pacoteMotor, CANAIS_MOTOR } from '../../web/command-box/cerebro/cerebro-tv-visoes.js';
import { FAIXAS_MOTOR, CONDICOES, VERSAO_FAIXAS, CONJUNTOS_RISCO, SEGURA_RISCO_MS } from '../../web/command-box/cerebro/motor-faixas.js';
import { nbr } from '../../web/command-box/cerebro/cerebro-tv-equipamentos.js';

const RAIZ = new URL('../../', import.meta.url);
const tv = readFileSync(new URL('_design-reference/mockup-command-box-vista-piloto.html', RAIZ), 'utf8');
const fnW = (h, nome) => { const i = h.indexOf('function ' + nome + '('); if (i < 0) throw new Error('sem ' + nome); let d = 0, j = h.indexOf('{', i); for (; j < h.length; j++) { if (h[j] === '{') d++; else if (h[j] === '}' && --d === 0) break; } return h.slice(i, j + 1); };
const corEstado = (tv.match(/var COR_ESTADO = \{[^}]*\};/) || [])[0];
if (!corEstado) throw new Error('COR_ESTADO não achado na TV web');
const svgVision = new Function(corEstado + fnW(tv, 'numBR') + fnW(tv, 'numMilBR') + fnW(tv, 'svgVision') + 'return svgVision;')();

// ── o pacote de verdade, por uma sessão de demonstração: água sobe, passa de 102 duas vezes (103 e 105), volta a 91; óleo cai a 2,3
function sessao(final) {
  const L = criarLeitorMotor();
  const agua = [85, 92, 98, 103, 104, 99, 97, 105, 101, 95, 93].concat(final.agua);
  const oleo = [4.8, 4.2, 3.0, 2.3, 3.4, 4.6, 5.0, 5.2, 5.4, 5.5, 5.6].concat(final.oleo);
  let t = 1_000_000;
  agua.forEach((a, i) => { L.amostra({ rpm: 5000, tpsPct: 40, waterTempC: a, oilPressBar: oleo[i], oilTempC: 100, source: 'DEMONSTRACAO' }, t); t += 1000; });
  return pacoteMotor(null, L.estado(), t - 1000 + 100);
}
const calmo = sessao({ agua: [91], oleo: [5.6] });
const quente = sessao({ agua: [105], oleo: [5.6] });
const canal = (P, k) => P.canais.find((c) => c.chave === k);
const A = canal(calmo, 'waterTempC'), O = canal(calmo, 'oilPressBar'), Q = canal(quente, 'waterTempC');
// as provas do próprio exemplo (fail-closed: se o cérebro mudar e o exemplo deixar de mostrar o que a legenda diz, não gera)
const exige = (ok, o) => { if (!ok) throw new Error('exemplo não bate: ' + JSON.stringify(o)); };
exige(calmo.vivo && A.estado === 'otima' && A.valor === 91 && A.extremo && A.extremo.valor === 105 && A.extremo.bateu && A.extremo.toques === 2 && !A.alerta && calmo.riscos.length === 0, A);
exige(O.extremo && O.extremo.valor === 2.3 && !O.extremo.bateu && O.faixa.limite.lado === 'inferior', O);
exige(quente.vivo && Q.estado === 'risco' && Q.alerta && Q.alerta.tipo === 'proprio', Q);

// ── geometria do desenho (a MESMA conta do svgVision para W = 170)
const W = 170, R = Math.min(60, Math.round((W / 2 - 20) / 0.866)), cx = W / 2, cy = R + 15, ALT = Math.round(cy + R / 2 + 23);
const pt = (fr, r) => { const a = (-120 + 240 * fr) * Math.PI / 180; return [cx + r * Math.sin(a), cy - r * Math.cos(a)]; };
const meio = (b) => (b[0] + b[1]) / 2;
const miolo = (s) => s.replace(/^<svg[^>]*>/, '').replace(/<\/svg>$/, '');
const f1 = (n) => Math.round(n * 10) / 10;
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const U = (c) => (c.unidade ? ' ' + c.unidade : '');

// ── as chamadas numeradas: âncora (no desenho) → bolinha do número (coluna da direita x = 236, da esquerda x = −62)
const fx = A.faixa;
const ex = A.extremo;
const e0 = pt(0, R);
const chamadas = [
  { n: 1, a: pt(meio(fx.otima), R + 6), l: [236, 10] },
  { n: 2, a: pt(meio(fx.atencao[0]), R + 6), l: [236, 40] },
  { n: 3, a: pt(meio(fx.risco[0]), R + 6), l: [236, 128] },
  { n: 4, a: pt(fx.limite.frac, R + 10), l: [236, 70] },
  { n: 5, a: pt(ex.frac, R + 16), l: [236, 99] },
  { n: 6, a: pt(0.35, R), l: [-62, 24] },
  { n: 7, a: pt(0.2, R + 6), l: [-62, 58], oco: true },
  { n: 8, a: [e0[0] - 9, e0[1] + 13], l: [-62, 112] },
  { n: 9, a: [W + 2, -20], l: [236, -20] },
  { n: 10, a: [cx - 30, 150], l: [-62, 152] },
  { n: 11, a: [cx + 52, 172], l: [236, 172] },
  { n: 12, a: [cx + 30, 187], l: [236, 199] },
];
const corDot = { otima: '#48C78E', normal: '#D4AF37', atencao: '#F0AA3C', risco: '#FF4D4F' };
function cartaoSvg(c, P, { comChamadas = false } = {}) {
  const val = c.valor == null ? '—' : nbr(c.valor, c.casas);
  const corVal = c.estado === 'risco' ? '#FF7A7C' : c.estado === 'atencao' ? '#F7C774' : '#F5F0E0';
  const e = c.extremo;
  const pe1 = e ? e.rotulo + ' ' + e.texto + (e.bateu ? ' · bateu ' + e.toques + '×' : '') : '—';
  const vb = comChamadas ? '-78 -46 330 258' : '-14 -36 198 240';
  let s = `<svg viewBox="${vb}" class="${comChamadas ? 'fig' : 'mini'}" role="img" aria-label="${esc(c.nome)}">`;
  s += `<defs><linearGradient id="gc${c.chave}${comChamadas ? 'x' : ''}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="rgba(20,25,38,.92)"/><stop offset="1" stop-color="rgba(9,11,19,.92)"/></linearGradient></defs>`;
  s += `<rect class="card${c.alerta ? ' pulsa' : ''}" x="-12" y="-34" width="194" height="236" rx="12" fill="url(#gc${c.chave}${comChamadas ? 'x' : ''})" stroke="rgba(245,240,224,.08)"/>`;
  s += `<text x="0" y="-16" font-size="9.5" letter-spacing="1.3" fill="rgba(245,240,224,.55)">${esc(c.nome.toUpperCase())}</text>`;
  s += `<circle cx="${W + 2}" cy="-20" r="3.5" fill="${corDot[c.estado] || 'rgba(245,240,224,.14)'}"/>`;
  s += `<g>${miolo(svgVision(c, P.vivo, W))}</g>`;
  s += `<text x="${cx}" y="158" text-anchor="middle" font-size="34" font-weight="200" fill="${corVal}">${esc(val)}<tspan font-size="14" dx="4" fill="rgba(245,240,224,.6)">${esc(c.unidade)}</tspan></text>`;
  s += `<text x="${cx}" y="176" text-anchor="middle" font-size="10.5" ${e && e.bateu ? 'fill="#FF6B6D" font-weight="600"' : 'fill="rgba(245,240,224,.45)"'}>${esc(pe1)}</text>`;
  s += `<text x="${cx}" y="190" text-anchor="middle" font-size="10.5" fill="rgba(245,240,224,.45)">limite ${esc(c.faixa.limite.texto)}</text>`;
  if (comChamadas) for (const k of chamadas) {
    const [ax, ay] = k.a, [lx, ly] = k.l, borda = lx > ax ? lx - 8 : lx + 8;
    s += `<line x1="${f1(ax)}" y1="${f1(ay)}" x2="${borda}" y2="${ly}" stroke="rgba(212,175,55,.55)" stroke-width=".7"/>`;
    s += k.oco ? `<circle cx="${f1(ax)}" cy="${f1(ay)}" r="2.6" fill="none" stroke="#D4AF37" stroke-width=".8" stroke-dasharray="1.2 1"/>`
      : `<circle cx="${f1(ax)}" cy="${f1(ay)}" r="1.7" fill="#D4AF37"/>`;
    s += `<circle cx="${lx}" cy="${ly}" r="8" fill="#0B0E17" stroke="#D4AF37" stroke-width=".9"/><text x="${lx}" y="${ly + 3.2}" text-anchor="middle" font-size="9" font-weight="600" fill="#E9C766">${k.n}</text>`;
  }
  return s + '</svg>';
}

// ── textos que citam número: todos lidos do pacote / da fonte
const faixaTxt = (b, c) => b[0] == null ? 'até ' + nbr(b[1], c.casas) + U(c) : b[1] == null ? 'acima de ' + nbr(b[0], c.casas) + U(c) : nbr(b[0], c.casas) + ' a ' + nbr(b[1], c.casas) + U(c);
const faixaTxtInf = (b, c) => b[0] == null ? 'abaixo de ' + nbr(b[1], c.casas) + U(c) : faixaTxt(b, c);
const cA = CANAIS_MOTOR.find((c) => c.chave === 'waterTempC');
const FA = FAIXAS_MOTOR.waterTempC;
const legenda = [
  [1, 'Anel verde', 'Faixa ótima', `Onde o motor deve trabalhar. Água: ${faixaTxt(FA.otima, cA)}.`],
  [2, 'Anel âmbar', 'Atenção', `Ainda não é perigo. Sozinho não pisca, mas junto com outro item em atenção acende um conjunto de risco. Água: ${faixaTxt(FA.atencao[0], cA)}.`],
  [3, 'Anel vermelho', 'Risco', `Dali para a frente o motor sofre. Água: ${faixaTxt(FA.risco[0], cA)}.`],
  [4, 'Risquinho vermelho', 'O limite', `A linha que não se deve passar. Passou: o cartão pisca vermelho e o aviso sobe no topo da tela. Água: ${nbr(FA.limite.valor, cA.casas)} °C.`],
  [5, 'Triângulo por fora', 'O pior valor da sessão (o «ponteirinho»)', `Fica parado onde o valor chegou mais perto do perigo, mesmo depois que tudo voltou ao normal. Branco: nunca passou do limite. Vermelho: já passou. Aqui: ${ex.texto} °C, vermelho.`],
  [6, 'Ponteiro e arco de dentro', 'O valor de agora', 'O arco enche até o ponteiro e muda de cor com o estado: ouro claro na faixa ótima, ouro fora dela, âmbar na atenção, vermelho no risco.'],
  [7, 'Trecho sem anel', 'Fora da ótima, sem perigo', `Exemplo: motor ainda frio (água ${faixaTxtInf([null, FA.otima[0]], cA)}). A bolinha fica dourada.`],
  [8, 'Marcas e pontas', 'A escala do desenho', `${nbr(A.min, 0)} a ${nbr(A.max, 0)} °C — a mesma escala da aba Telemetria.`],
  [9, 'Bolinha do canto', 'O estado de agora', 'Verde: ótima. Dourada: normal. Âmbar: atenção. Vermelha: risco. Apagada: sem leitura, ou fora da condição em que o item é julgado.'],
  [10, 'Número grande', 'O valor de agora', 'Fica âmbar na atenção e vermelho no risco.'],
  [11, `«${A.extremo.rotulo} ${A.extremo.texto} · bateu ${A.extremo.toques}×»`, 'O pior valor e quantas vezes passou do limite', 'Cada vez que cruza a linha conta 1 (não cada leitura). Fica vermelho depois que já bateu. Nos itens de limite por baixo aparece «mín».'],
  [12, `«limite ${A.faixa.limite.texto}»`, 'O número do risquinho', 'O mesmo valor da marca vermelha do item 4.'],
];

const cO = CANAIS_MOTOR.find((c) => c.chave === 'oilPressBar');
const inferiores = CANAIS_MOTOR.filter((c) => FAIXAS_MOTOR[c.chave] && FAIXAS_MOTOR[c.chave].limite && FAIXAS_MOTOR[c.chave].limite.lado === 'inferior');
const nomeCurto = (c) => c.nome.replace(/ \(.*\)$/, '');
const nomeDe = (k) => { const c = CANAIS_MOTOR.find((x) => x.chave === k); return c ? nomeCurto(c) : k; };
const porCondicao = {};
for (const c of CANAIS_MOTOR) { const f = FAIXAS_MOTOR[c.chave]; if (f && f.quando) (porCondicao[f.quando] = porCondicao[f.quando] || []).push(nomeCurto(c)); }
const juntar = (l) => l.length <= 1 ? l.join('') : l.slice(0, -1).join(', ') + ' e ' + l[l.length - 1];
const semFaixa = CANAIS_MOTOR.filter((c) => FAIXAS_MOTOR[c.chave] && FAIXAS_MOTOR[c.chave].papel).map(nomeCurto);
const quandoConj = (q) => q ? ' · só ' + CONDICOES[q].texto.replace(/^com carga.*/, 'com carga').replace(/^motor /, 'com o motor ') : '';

const linhasTabela = CANAIS_MOTOR.map((c) => {
  const f = FAIXAS_MOTOR[c.chave];
  if (!f || !f.otima) return `<tr class="sem"><td>${esc(c.nome)}</td><td colspan="5">sem faixa — ${esc(f && f.papel ? f.papel : 'não julgado')}</td></tr>`;
  const inf = f.limite.lado === 'inferior';
  const at = f.atencao.map((b) => faixaTxtInf(b, c)).join(' e ');  // faixa que começa na ponta = «abaixo de» (lambda rica < 0,78)
  const ri = f.risco.map((b) => faixaTxtInf(b, c)).join(' e ');
  return `<tr><td>${esc(c.nome)}</td><td class="v">${esc(faixaTxt(f.otima, c))}</td><td class="a">${esc(at)}</td><td class="r">${esc(ri)}</td>` +
    `<td>${esc(nbr(f.limite.valor, c.casas) + U(c))} <span class="lado">${inf ? 'por baixo' : 'por cima'}</span></td><td class="q">${esc(f.quando ? CONDICOES[f.quando].texto : 'sempre')}</td></tr>`;
}).join('');

const conjuntosHtml = CONJUNTOS_RISCO.map((k) => `<li><b>${esc(k.nome)}</b><span>${esc(juntar(k.sinais.map((x) => x.texto)))} — ${k.minimo} ou mais juntos${k.obrigatorio ? ', sempre com ' + esc(k.sinais.find((x) => x.chave === k.obrigatorio).texto) : ''}${esc(quandoConj(k.quando))}</span></li>`).join('');

let commit = '';
try { commit = execFileSync('git', ['log', '-1', '--format=%h', '--', 'web/command-box/cerebro/motor-faixas.js', '_design-reference/mockup-command-box-vista-piloto.html'], { cwd: new URL('.', RAIZ).pathname }).toString().trim(); } catch { commit = '?'; }
const agora = new Date().toLocaleString('pt-BR', { timeZone: 'America/Sao_Paulo', day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit' });

const html = `<!doctype html>
<html lang="pt-BR"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Vision — como ler o reloginho</title>
<style>
  :root{--ouro:#D4AF37;--ouro2:#E9C766;--txt:#F5F0E0;--fraco:rgba(245,240,224,.55);--linha:rgba(245,240,224,.08);--verde:#48C78E;--ambar:#F0AA3C;--verm:#FF4D4F;}
  *{box-sizing:border-box;margin:0;padding:0}
  body{background:#06080E;color:var(--txt);font:15px/1.5 -apple-system,BlinkMacSystemFont,"SF Pro Text","Helvetica Neue",Arial,sans-serif;padding:36px 44px 48px}
  svg text{font-family:-apple-system,BlinkMacSystemFont,"SF Pro Text","Helvetica Neue",Arial,sans-serif}
  header{display:flex;align-items:baseline;gap:22px;border-bottom:1px solid var(--linha);padding-bottom:16px;margin-bottom:26px}
  h1{font-size:15px;letter-spacing:.32em;color:var(--ouro);font-weight:600}
  header p{color:var(--fraco);font-size:14px}
  .topo{display:grid;grid-template-columns:minmax(0,1.3fr) minmax(0,1fr);gap:40px;align-items:start}
  .topo>div:first-child{position:sticky;top:20px}
  .fig{width:100%;height:auto;display:block}
  .quadro{border:1px solid var(--linha);border-radius:16px;background:radial-gradient(ellipse at 40% 35%,rgba(212,175,55,.05),transparent 60%),#090C14;padding:18px 10px}
  .exemplo{color:var(--fraco);font-size:13px;margin-top:10px;padding:0 8px}
  ol.leg{list-style:none;display:grid;gap:2px}
  ol.leg li{display:grid;grid-template-columns:30px minmax(0,1fr);gap:12px;padding:9px 0;border-bottom:1px solid var(--linha)}
  ol.leg li:last-child{border-bottom:0}
  .num{width:24px;height:24px;border-radius:50%;border:1px solid var(--ouro);color:var(--ouro2);font-size:12px;font-weight:600;display:flex;align-items:center;justify-content:center;margin-top:1px}
  .peca{font-size:12px;letter-spacing:.1em;text-transform:uppercase;color:var(--fraco)}
  .sig{font-weight:600;font-size:15.5px;margin:1px 0 2px}
  .exp{color:rgba(245,240,224,.78);font-size:14px}
  .c1 .sig{color:var(--verde)} .c2 .sig{color:var(--ambar)} .c3 .sig,.c4 .sig{color:#FF7A7C} .c5 .sig{color:#FF8A8C}
  .tres{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:22px;margin-top:34px}
  .bloco{border:1px solid var(--linha);border-radius:14px;background:#090C14;padding:20px 22px}
  .bloco h2{font-size:12.5px;letter-spacing:.22em;text-transform:uppercase;color:var(--ouro);font-weight:600;margin-bottom:12px}
  .bloco p,.bloco li{color:rgba(245,240,224,.8);font-size:14px}
  .bloco ul{list-style:none;display:grid;gap:7px;margin-top:8px}
  .bloco ul li{padding-left:14px;position:relative}
  .bloco ul li::before{content:"";position:absolute;left:0;top:10px;width:6px;height:1px;background:var(--ouro)}
  .bloco ul.conj li span{display:block;color:var(--fraco);font-size:13px}
  .bloco ul.conj li b{color:#FF9A9C;font-weight:600}
  .lado-a-lado{display:grid;grid-template-columns:150px minmax(0,1fr);gap:16px;align-items:start}
  .mini{width:150px;height:auto;display:block}
  @keyframes pulso{from{fill-opacity:1;stroke:rgba(255,77,79,.28)}to{fill-opacity:.25;stroke:rgba(255,92,94,.9)}}
  .pulsando{border-radius:12px;animation:fundo 1.6s ease-in-out infinite alternate}
  @keyframes fundo{from{background:transparent;box-shadow:0 0 0 rgba(255,77,79,0)}to{background:rgba(122,18,24,.55);box-shadow:0 0 22px rgba(255,77,79,.35)}}
  .pulsando rect.card{animation:pulso 1.6s ease-in-out infinite alternate}
  .aviso{display:flex;align-items:center;gap:9px;border:1px solid rgba(255,92,94,.6);border-radius:8px;padding:6px 11px;margin-bottom:10px;font-size:12.5px;color:#FFE3E3;background:rgba(110,16,22,.6)}
  .aviso i{width:8px;height:8px;border-radius:50%;background:var(--verm);box-shadow:0 0 10px rgba(255,77,79,.95);flex:none}
  .aviso b{color:#FF8A8C;letter-spacing:.08em;text-transform:uppercase;font-size:11.5px}
  h2.tab{font-size:12.5px;letter-spacing:.22em;text-transform:uppercase;color:var(--ouro);font-weight:600;margin:38px 0 12px}
  table{width:100%;border-collapse:collapse;font-size:14px}
  th{text-align:left;font-size:11.5px;letter-spacing:.14em;text-transform:uppercase;color:var(--fraco);font-weight:500;padding:8px 12px;border-bottom:1px solid rgba(212,175,55,.35)}
  td{padding:9px 12px;border-bottom:1px solid var(--linha);color:rgba(245,240,224,.85)}
  td.v{color:#7FD9AE} td.a{color:#F7C774} td.r{color:#FF8A8C} td.q{color:var(--fraco);font-size:13px}
  tr.sem td{color:var(--fraco);font-style:italic}
  .lado{font-size:11.5px;color:var(--fraco);margin-left:4px}
  footer{margin-top:22px;color:rgba(245,240,224,.4);font-size:12.5px;border-top:1px solid var(--linha);padding-top:12px}
</style></head><body>
<header><h1>VISION</h1><p>Como ler um reloginho — o exemplo é a Temperatura da água, desenhada pela mesma função da TV</p></header>
<section class="topo">
  <div><div class="quadro">${cartaoSvg(A, calmo, { comChamadas: true })}</div>
    <p class="exemplo">Valores de demonstração: a água está agora em ${nbr(A.valor, 0)} °C; nesta sessão ela já chegou a ${ex.texto} °C e passou do limite ${ex.toques} vezes. A Apple TV desenha o mesmo relógio.</p></div>
  <ol class="leg">${legenda.map(([n, peca, sig, exp]) => `<li class="c${n}"><div class="num">${n}</div><div><div class="peca">${esc(peca)}</div><div class="sig">${esc(sig)}</div><div class="exp">${esc(exp)}</div></div></li>`).join('')}</ol>
</section>
<section class="tres">
  <div class="bloco"><h2>Quando o limite é por baixo</h2>
    <div class="lado-a-lado">${cartaoSvg(O, calmo)}<div><p>Na ${esc(nomeCurto(cO).toLowerCase())} o perigo é <b>faltar</b>: o vermelho fica no começo da escala e o risquinho em ${esc(O.faixa.limite.texto)} bar.</p>
      <p style="margin-top:8px">O triângulo marca o <b>menor</b> valor da sessão (${esc(O.extremo.texto)} bar). Está branco: chegou perto, mas nunca passou do limite.</p></div></div>
    <ul><li>Limite por baixo: ${esc(juntar(inferiores.map((c) => nomeCurto(c).toLowerCase() + ' ' + nbr(FAIXAS_MOTOR[c.chave].limite.valor, c.casas) + U(c))))}.</li></ul></div>
  <div class="bloco"><h2>Quando o cartão pisca vermelho</h2>
    <div class="lado-a-lado"><div class="pulsando">${cartaoSvg(Q, quente)}</div><div>
      <div class="aviso"><i></i><b>${esc(Q.nome)}</b>${esc(Q.alerta.texto)}</div>
      <p>Dois motivos fazem o cartão pulsar:</p>
      <ul><li><b>O próprio item passou do limite</b> — o aviso do topo diz qual e de quanto.</li>
      <li><b>O item faz parte de um conjunto em risco</b> — todos os relógios do conjunto piscam, mesmo os que sozinhos estão bem.</li></ul>
      <p style="margin-top:8px;color:var(--fraco);font-size:13px">O vermelho segura ${nbr(SEGURA_RISCO_MS / 1000, 0)} s depois que passa, para não piscar a cada tirada de pé.</p></div></div>
    <ul class="conj">${conjuntosHtml}</ul></div>
  <div class="bloco"><h2>Quando o relógio não julga</h2>
    <p>Alguns relógios só valem numa condição. Fora dela, a bolinha apaga e nada conta para o pior valor:</p>
    <ul>${Object.entries(porCondicao).map(([q, l]) => `<li><b>${esc(juntar(l))}</b>: só ${esc(CONDICOES[q].texto.replace(/^motor /, 'com o motor '))}.</li>`).join('')}
      <li><b>${esc(juntar(semFaixa))}</b> não têm faixa: dizem a carga do motor e entram nos conjuntos.</li></ul>
    <p style="margin-top:10px;color:var(--fraco);font-size:13px">Por que a lambda só vale com carga: na freada a central corta o combustível e a sonda lê «pobre» sem haver perigo.</p></div>
</section>
<h2 class="tab">Os números de cada relógio</h2>
<table><tr><th>Item</th><th>Ótima</th><th>Atenção</th><th>Risco</th><th>Limite</th><th>Julgado quando</th></tr>${linhasTabela}</table>
<footer>Números: ${esc(VERSAO_FAIXAS)} — referência de mercado para este tipo de motor, não medidos no seu; o preparador confirma ou ajusta num lugar só (motor-faixas.js) e todas as telas mudam juntas. Desenho: função svgVision da TV web; pacote: cérebro da TV (criarLeitorMotor + pacoteMotor). Gerado em ${esc(agora)} sobre o commit ${esc(commit)}.</footer>
</body></html>
`;
writeFileSync(new URL('_design-reference/legenda-relogio-vision.html', RAIZ), html);
console.log('ok', html.length, 'bytes · água', A.valor, 'máx', ex.texto, 'bateu', ex.toques, '· óleo mín', O.extremo.texto, '· commit', commit);
