// node-smoke-tv-curva-play.mjs — CATRACA do PLAY da aba Ponto ideal (11/11/2026).
// Conta: web/command-box/cerebro/cerebro-curva-play.js · desenho: web/command-box/curva-play-tela.js · gancho: mockup da TV.
// Pedido do Flávio (11/11 ~11h27): botão único PLAY ↔ PAUSE, velocidade real, de 50 m antes da linha de entrada até 50 m
// depois da linha de saída da curva; parado = a tela inteira.
// 11/11: no fim o play RECOMEÇA tocando até ele apertar PAUSE; e a IMAGEM do palco não muda nada — só os anéis dos carros
// passam por cima e os números ficam na barra (seção 5; a prova pixel a pixel no navegador fica com a obra).
// 11/11 ~13h: colada no tubo, na altura de cada anel, a FORÇA DE FREADA em G do instante (melhor à esquerda, feita à
// direita), trocando a cada DÉCIMO de segundo (seção 6).
// Gravação REAL de 31/10 11h19 pelo MESMO caminho da tela do replay (carregarSessaoReplay → indexarSessao). Offline.
//
// A RÉGUA SAI DA FONTE, não do pacote sob prova:
//   · quais voltas tocam = as passagens que o «Formato da freada» desenha (pacote da Curva inteira, outro arquivo);
//   · linhas de entrada/saída = varredura LINEAR do perfil da volta pela pista única (pagina.trechos.lista[i].de/.ate);
//   · tempo, km/h e força de cada leitura = refeitos aqui do perfil (relógio do GPS da própria volta; mediana de 5 do −G);
//   · marcos = os metros da Frenagem (no pacote da Curva inteira) e o segundo refeito aqui.
// CONTROLES (a régua tem de REPROVAR): janela de 30 m; força crua sem mediana; relógio da melhor nas outras voltas;
//   saída no lugar da entrada; botão com HTML que muda com o estado (faria a TV repintar a aba a cada clique).
import { readFileSync, writeFileSync, unlinkSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import { criarFrenagemDaSessao, criarPontoIdealDaSessao } from '../web/command-box/cerebro/cerebro-tv-visoes.js';
import { criarCerebroGpsTv } from '../web/command-box/cerebro/cerebro-gps-tv.js';
import { carregarSessaoReplay } from '../web/command-box/replay-tv.js';
import { indexarSessao } from '../web/command-box/cerebro/cerebro-replay.js';
import { curvaInteiraDoPacote } from '../web/command-box/cerebro/cerebro-curva-inteira.js';
import * as PLAY from '../web/command-box/cerebro/cerebro-curva-play.js';
import { botaoPlay, alternarPlay, playAtivo, playTocando, segundoDoPlay, forcaNoDecimo } from '../web/command-box/curva-play-tela.js';

let ok = 0, fail = 0;
const t = (nome, cond, extra) => { if (cond) { ok++; console.log('  ok ', nome); } else { fail++; console.log('  FAIL', nome, extra !== undefined ? JSON.stringify(extra) : ''); } };

const DIR = new URL('../web/command-box/cerebro/', import.meta.url);
const fonteConta = readFileSync(new URL('cerebro-curva-play.js', DIR), 'utf8');
async function contaMutada(trocas) {
  let s = fonteConta;
  for (const [de, para] of trocas) { if (!s.includes(de)) throw new Error('mutação não achou: ' + de); s = s.replace(de, para); }
  const arq = new URL('.mut-curva-play-' + process.pid + '-' + Math.random().toString(36).slice(2) + '.js', DIR);
  writeFileSync(arq, s);
  try { return await import(arq.href); } finally { unlinkSync(arq); }
}

// ── a gravação de 31/10 pelo caminho da tela do replay ──
const partes = JSON.parse(gunzipSync(readFileSync(new URL('../web/command-box/fixtures/volta-sozinha-2026-10-31/sessao-2026-10-31T14-19-34-408.json.gz', import.meta.url))).toString('utf8'));
const linhas = [];
for (const r of [...partes].sort((a, b) => a.parte - b.parte)) {
  if (!r || r.parte === 0) continue;
  const a = typeof r.amostras === 'string' ? JSON.parse(r.amostras) : r.amostras;
  if (Array.isArray(a)) linhas.push(...a);
}
const { pontos } = await carregarSessaoReplay('sessao-2026-10-31T14-19-34-408', { baixarSessao: async () => linhas });
const si = indexarSessao(pontos, () => criarCerebroGpsTv({ guardarVoltas: true, guardarPontos: true })).sessaoInteira;
const casaF = criarFrenagemDaSessao(), casaP = criarPontoIdealDaSessao(casaF);
const P = casaP.ler(si.cerebro, si.snap), FR = casaF.ler(si.cerebro, si.snap), pagina = casaF.pagina();
const C = curvaInteiraDoPacote(pagina, FR, P);

// ── RÉGUA PRÓPRIA (varredura linear, sem busca binária, sem arredondar) ──
function em(perfil, d, campo) {
  for (let k = 1; k < perfil.length; k++) {
    const a = perfil[k - 1], b = perfil[k];
    if (d >= a.d && d <= b.d) { if (a[campo] == null || b[campo] == null) return null; return b.d > a.d ? a[campo] + (b[campo] - a[campo]) * (d - a.d) / (b.d - a.d) : a[campo]; }
  }
  return null;
}
const primeiro = (perfil, alvo, de = 0) => { for (let k = de; k < perfil.length; k++) if (perfil[k].p >= alvo) return k; return -1; };
const med = (xs) => { const a = xs.slice().sort((x, y) => x - y), k = a.length >> 1; return a.length % 2 ? a[k] : (a[k - 1] + a[k]) / 2; };
function forcaRegua(perfil, k) {
  const xs = [];
  for (let j = k - 2; j <= k + 2; j++) { const q = perfil[j]; if (q && q.gl != null && q.z !== false) xs.push(-q.gl); }
  return xs.length < 3 ? null : med(xs);
}
/** a régua de uma curva: janela, e por passagem a duração e as leituras de dentro */
function regua(tC) {
  const tr = pagina.trechos.lista[tC.i];
  const lin = (volta) => {
    const v = pagina.voltas.find((q) => q.n === volta); if (!v) return null;
    const iE = primeiro(v.perfil, tr.de); if (iE < 0) return null;
    const iS = primeiro(v.perfil, tr.ate, iE); if (iS < 0) return null;
    return { perfil: v.perfil, dEnt: v.perfil[iE].d, dSai: v.perfil[iS].d };
  };
  const ref = tC.freada.passagens.find((p) => p.ref);
  const LR = lin(ref.volta), saidaM = LR.dSai - LR.dEnt;
  let deM = -50, ateM = saidaM + 50;
  const Ls = tC.freada.passagens.map((p) => [p.volta, lin(p.volta)]).filter((x) => x[1]);
  for (const [, L] of Ls) { deM = Math.max(deM, L.perfil[0].d - L.dEnt); ateM = Math.min(ateM, L.perfil[L.perfil.length - 1].d - L.dEnt); }
  // a janela vai em décimos de metro, por DENTRO (começo para cima, fim para baixo) — o que a conta declara
  deM = Math.ceil(deM * 10 - 1e-9) / 10; ateM = Math.floor(ateM * 10 + 1e-9) / 10;
  const pass = Ls.map(([volta, L]) => {
    const t0 = em(L.perfil, L.dEnt + deM, 't'), t1 = em(L.perfil, L.dEnt + ateM, 't');
    const dentro = [];
    L.perfil.forEach((q, k) => { if (q.d > L.dEnt + deM && q.d < L.dEnt + ateM) dentro.push({ s: q.t - t0, m: q.d - L.dEnt, kmh: q.kmh, f: forcaRegua(L.perfil, k) }); });
    return { volta, dur: t1 - t0, dentro };
  });
  return { saidaM, deM, ateM, pass };
}

// ── 1. a conta nas curvas de 31/10 ──
console.log('\n1. janela, voltas e leituras do play × a régua (gravação 31/10)');
const okC = C.trechos.filter((x) => x.ok && x.freada);
t('31/10 tem curvas com a freada desenhada (a régua não está cega)', okC.length >= 5, okC.length);
function conferir(MOD, rot, so) {
  let ruins = [];
  for (const tC of okC) {
    const X = MOD.playDaCurva(pagina, tC), R = regua(tC);
    if (!X.ok) { ruins.push(tC.nome + ': ' + X.motivo); continue; }
    if (!so || so === 'janela') {
      if (Math.abs(X.deM - R.deM) > 0.051 || Math.abs(X.ateM - R.ateM) > 0.051) ruins.push(tC.nome + ' janela ' + X.deM + '..' + X.ateM + ' × ' + R.deM + '..' + R.ateM.toFixed(1));
      if (Math.abs(X.saidaM - R.saidaM) > 0.06) ruins.push(tC.nome + ' saída ' + X.saidaM + ' × ' + R.saidaM);
    }
    if (!so || so === 'voltas') {
      const vx = X.passagens.map((p) => p.volta).join(','), vr = tC.freada.passagens.map((p) => p.volta).join(',');
      if (vx !== vr) ruins.push(tC.nome + ' voltas ' + vx + ' × ' + vr);
    }
    for (const p of X.passagens) {
      const r = R.pass.find((q) => q.volta === p.volta); if (!r) { ruins.push(tC.nome + ' V' + p.volta + ' sem régua'); continue; }
      if (!so || so === 'tempo') {
        if (Math.abs(p.duracaoS - r.dur) > 0.002) ruins.push(tC.nome + ' V' + p.volta + ' duração ' + p.duracaoS + ' × ' + r.dur.toFixed(3));
        if (p.pts[0].s !== 0 || Math.abs(p.pts[p.pts.length - 1].s - r.dur) > 0.002) ruins.push(tC.nome + ' V' + p.volta + ' pontas do relógio');
        for (let k = 1; k < p.pts.length; k++) if (!(p.pts[k].s >= p.pts[k - 1].s && p.pts[k].m >= p.pts[k - 1].m)) { ruins.push(tC.nome + ' V' + p.volta + ' relógio/metro voltando em ' + k); break; }
      }
      const meio = p.pts.slice(1, -1);
      if (meio.length !== r.dentro.length) { ruins.push(tC.nome + ' V' + p.volta + ' leituras ' + meio.length + ' × ' + r.dentro.length); continue; }
      for (let k = 0; k < meio.length; k++) {
        const a = meio[k], b = r.dentro[k];
        if ((!so || so === 'tempo') && Math.abs(a.s - b.s) > 0.0006) { ruins.push(tC.nome + ' V' + p.volta + ' s[' + k + '] ' + a.s + ' × ' + b.s); break; }
        if ((!so || so === 'kmh') && b.kmh != null && Math.abs(a.kmh - b.kmh) > 0.051) { ruins.push(tC.nome + ' V' + p.volta + ' kmh[' + k + ']'); break; }
        if ((!so || so === 'forca') && ((a.f == null) !== (b.f == null) || (b.f != null && Math.abs(a.f - b.f) > 0.0006))) { ruins.push(tC.nome + ' V' + p.volta + ' f[' + k + '] ' + a.f + ' × ' + b.f); break; }
      }
      if (!so || so === 'marcos') {
        const fm = tC.freada.passagens.find((q) => q.volta === p.volta).marcos;
        for (const nome of ['pisou', 'soltou']) {
          const mk = p.marcos[nome], mf = fm[nome];
          if (!mk || mk.m !== mf.m) { ruins.push(tC.nome + ' V' + p.volta + ' ' + nome + ' metro'); continue; }
          const sR = em(pagina.voltas.find((v) => v.n === p.volta).perfil, R.pass.length && regDEnt(tC, p.volta) + mf.m, 't') - em(pagina.voltas.find((v) => v.n === p.volta).perfil, regDEnt(tC, p.volta) + R.deM, 't');
          if (Math.abs(mk.s - sR) > 0.011) ruins.push(tC.nome + ' V' + p.volta + ' ' + nome + ' segundo ' + mk.s + ' × ' + sR.toFixed(3));
          const aqui = MOD.ondeNoSegundo(p, mk.s);
          if (Math.abs(aqui.m - mf.m) > 1.5) ruins.push(tC.nome + ' V' + p.volta + ' onde no segundo do ' + nome + ' ' + aqui.m.toFixed(1) + ' × ' + mf.m);
        }
      }
    }
  }
  return ruins;
}
function regDEnt(tC, volta) { const tr = pagina.trechos.lista[tC.i], v = pagina.voltas.find((q) => q.n === volta); return v.perfil[primeiro(v.perfil, tr.de)].d; }
const ruins = conferir(PLAY, 'a conta');
t('janela −50 m da entrada → saída +50 m, voltas da freada, relógio, km/h, força (mediana de 5) e marcos = a régua, nas ' + okC.length + ' curvas', ruins.length === 0, ruins.slice(0, 5));
const X0 = PLAY.playDaCurva(pagina, okC[0]);
t('a janela começa 50 m antes da entrada (31/10, ' + okC[0].nome + ')', X0.deM === -50, X0.deM);
t('a melhor e a feita largam juntas: relógio 0 no começo da janela', X0.passagens.every((p) => p.pts[0].s === 0 && p.pts[0].m === X0.deM));
t('duração do play em tempo real: 8 a 20 s por curva (31/10)', okC.every((tC) => PLAY.playDaCurva(pagina, tC).passagens.every((p) => p.duracaoS > 8 && p.duracaoS < 20)));

console.log('\n2. CONTROLES da conta (a régua tem de reprovar)');
const M30 = await contaMutada([['export const ANTES_M = 50;', 'export const ANTES_M = 30;']]);
t('controle: janela de 30 m antes → REPROVA', conferir(M30, '', 'janela').length > 0);
const MCRUA = await contaMutada([['  if (xs.length < 3) return null;\n  xs.sort', '  if (xs.length < 3) return null;\n  if (perfil[k] && perfil[k].gl != null) return r3(-perfil[k].gl);\n  xs.sort']]);
t('controle: força crua (sem a mediana) → REPROVA', conferir(MCRUA, '', 'forca').length > 0);
const MREL = await contaMutada([['const x = passagemNaJanela(L, deM, ateM); if (!x) continue;', 'const x0 = passagemNaJanela(L, deM, ateM), xr = passagemNaJanela(LR, deM, ateM); if (!x0 || !xr) continue; const x = { duracaoS: xr.duracaoS, pts: x0.pts.map((q, k) => ({ ...q, s: xr.pts[Math.min(k, xr.pts.length - 1)].s })) };']]);
t('controle: relógio da melhor nas outras voltas → REPROVA', conferir(MREL, '', 'tempo').length > 0);
const MSAI = await contaMutada([['const iE = idxP(perfil, tr.de); if (iE < 0) return null;\n  const iS = idxP(perfil, tr.ate, iE);', 'const iE0 = idxP(perfil, tr.de); if (iE0 < 0) return null;\n  const iE = idxP(perfil, tr.ate, iE0); if (iE < 0) return null;\n  const iS = idxP(perfil, tr.ate + 0.03, iE);']]);
t('controle: entrada no lugar errado (a saída) → REPROVA', conferir(MSAI, '', 'janela').length > 0 || conferir(MSAI, '', 'marcos').length > 0);

// ── 3. o botão e o relógio ──
console.log('\n3. botão PLAY ↔ PAUSE');
const tC0 = okC[0], i0 = C.trechos.indexOf(tC0);
const h0 = botaoPlay(pagina, C, i0);
t('o botão existe para curva com freada', /data-cp-play/.test(h0) && /PLAY/.test(h0) && /PAUSE/.test(h0));
t('parado = tela inteira (play desligado ao abrir)', !playAtivo() && !playTocando());
alternarPlay(1000);
t('1º clique = toca', playTocando() && playAtivo());
const h1 = botaoPlay(pagina, C, i0);
t('HTML do botão NÃO muda com o estado (a TV não repinta a aba a cada clique)', h1 === h0);
alternarPlay(3500);
t('2º clique = pausa onde está (2,5 s guardados) e o botão volta a PLAY', !playTocando() && playAtivo());
alternarPlay(10000);
t('3º clique = continua dali (não volta ao começo)', playTocando());
const iFora = C.trechos.findIndex((x) => !x.ok);
if (iFora >= 0) t('curva sem pacote: sem botão e o play desliga', botaoPlay(pagina, C, iFora) === '' && !playAtivo());
else t('curva sem pacote: sem botão (montado: pacote nulo)', botaoPlay(pagina, null, 0) === '' && !playAtivo());
// controle: um botão que escreve o estado no HTML seria reprovado pela checagem de cima
const fonteTela = readFileSync(new URL('../web/command-box/curva-play-tela.js', import.meta.url), 'utf8');
const corpoBotao = fonteTela.slice(fonteTela.indexOf('export function botaoPlay'), fonteTela.indexOf('\n}\n', fonteTela.indexOf('export function botaoPlay')));
t('o HTML do botão não lê o estado (fonte da tela)', !/estado\.(tocando|decorridoS)/.test(corpoBotao));
t('controle: um botão que lesse estado.tocando seria pego', /estado\.(tocando|decorridoS)/.test(corpoBotao.replace("aria-label=\"Play\"", "aria-label=\"' + (estado.tocando ? 'Pause' : 'Play') + '\"")));
// VISÍVEL (Flávio 11/11, 1ª versão: «Não encontrei o play aqui na tela»): o estilo do botão tem de vencer o da barra
// (`.frx-trechos button{all:unset}`, especificidade 0,1,1) — seletor com a classe da barra + fundo dourado cheio
// (as linhas do estilo vêm em pedaços «"…" +\n "…"»: a régua junta os pedaços antes de ler a regra inteira)
const visivel = (src) => /\.frx-trechos button\[data-cp-play\]\{[^}]*background:linear-gradient/.test(src.replace(/"\s*\+\s*(\/\/[^\n]*\n\s*)*"/g, ''));
t('o botão PLAY é dourado cheio e vence o estilo da barra (não some como nome de curva)', visivel(fonteTela));
t('controle: o seletor antigo só de atributo ([data-cp-play]{...}) → REPROVA', !visivel(fonteTela.replace('".frx-trechos button[data-cp-play]{', '"[data-cp-play]{')));
t('a tela não refaz conta de pista: só importa a conta do play', !/perfil\b|\.gl\b|idxP|tr\.de|tr\.ate/.test(fonteTela.replace(/\/\/.*$/gm, '')));

// ── 4. o gancho na TV ──
// 11/11 ~23h (TROCA DE QUADROS): o PLAY foi COM o formato da freada para a aba Frenagem — ao lado das curvas, com a MESMA
// página (frenagem.pagina()) e o MESMO pacote (CIf) que desenham o formato ali (htmlFrenagemPecas); o Ponto ideal não tem
// mais o botão (apoio-ponto-tela-unica.mjs reprova botaoPlay na visão Ponto ideal).
console.log('\n4. gancho na aba Frenagem da TV (troca de quadros 11/11)');
const mock = readFileSync(new URL('../_design-reference/mockup-command-box-vista-piloto.html', import.meta.url), 'utf8');
const gancho = (src) => /import \{ botaoPlay \} from '\/web\/command-box\/curva-play-tela\.js';/.test(src) &&
  /\(iC >= 0 \? botaoPlay\(PGf, CIf, iC\) : botaoPlay\(null, null, 0\)\)/.test(src) && /htmlFrenagemPecas\(iC >= 0 \? CIf : null, iC, \{/.test(src)
  // 12/11 (stint de até 50 voltas): o pacote pode vir com a volta analisada dentro da freada (curvaComVolta) — é o mesmo CIf
  && /var PGf = frenagem\.pagina\(\), CIf = PGf && Pf && Pf\.ok \? (curvaComVolta\()?curvaInteiraDoPacote\(PGf, F, Pf\)(, sel\))? : null;/.test(src);
t('a TV põe o botão na Frenagem com a MESMA página e o MESMO pacote que o formato da freada desenha ali', gancho(mock));
t('controle: TV que passa outro pacote ao botão → REPROVA', !gancho(mock.replace('botaoPlay(PGf, CIf, iC)', 'botaoPlay(PGf, curvaInteiraDoPacote(PGf, F, Pf), iC)')));
const { telaUnicaDoPonto, plantarNaVisaoPonto } = await import('./apoio-ponto-tela-unica.mjs');
t('o Ponto ideal ficou sem o PLAY', telaUnicaDoPonto(mock).length === 0);
const comPlay = plantarNaVisaoPonto(mock, "      h += botaoPlay(PGci, CI, i);");
t('controle: o PLAY de volta no Ponto ideal → REPROVA', !!comPlay && telaUnicaDoPonto(comPlay).some(e => /PLAY/.test(e)));

// ── 5. o laço e o desenho no próprio palco (11/11 12h2x) ──
console.log('\n5. fim = recomeça tocando até o PAUSE · a imagem do palco não muda');
async function laco(mod) {
  mod.botaoPlay(pagina, null, 0); mod.botaoPlay(pagina, C, i0);
  mod.alternarPlay(0);
  const a = mod.segundoDoPlay(5000, 10), b = mod.segundoDoPlay(10900, 10), tocandoB = mod.playTocando(), c = mod.segundoDoPlay(12900, 10);
  mod.alternarPlay(13900); const d = mod.segundoDoPlay(30000, 10), pausado = !mod.playTocando();
  mod.botaoPlay(pagina, null, 0);
  return { a, b, tocandoB, c, d, pausado };
}
const L = await laco({ botaoPlay, alternarPlay, playTocando, segundoDoPlay });
t('anda no relógio real (5 s → 5 s)', Math.abs(L.a - 5) < 1e-9, L);
t('passou do fim + 0,8 s: RECOMEÇA do zero e continua tocando', L.b === 0 && L.tocandoB, L);
t('2 s depois de recomeçar = 2 s (laço de verdade, não parado no fim)', Math.abs(L.c - 2) < 1e-9, L);
t('PAUSE para o laço onde está (3 s), mesmo muito depois', Math.abs(L.d - 3) < 1e-9 && L.pausado, L);
const DIRT = new URL('../web/command-box/', import.meta.url);
async function telaMutada(de, para) {
  if (!fonteTela.includes(de)) throw new Error('mutação não achou: ' + de);
  const arq = new URL('.mut-curva-play-tela-' + process.pid + '.js', DIRT);
  writeFileSync(arq, fonteTela.replace(de, para));
  try { return await import(arq.href); } finally { unlinkSync(arq); }
}
const MFIM = await telaMutada('if (estado.tocando && agoraS(ms) >= fimS + FIM_SEGURA_S) estado.inicioMs = ms;', 'if (estado.tocando && agoraS(ms) >= fimS + FIM_SEGURA_S) { parar(); return 0; }');
const LF = await laco(MFIM);
t('controle: no fim voltar à tela inteira (parar) → REPROVA', !(LF.b === 0 && LF.tocandoB && Math.abs(LF.c - 2) < 1e-9), LF);
// a IMAGEM DO PALCO NÃO MUDA (11/11 13h, Flávio: «mantenha exatamente a mesma imagem [...] não pode ter mudança»): o play
// não tem desenho próprio (canvas), não recorta o sólido (clipPath), não esconde texto nem escala (cp-esc / visibility) —
// só põe o anel do carro no tubo (escala lida do próprio palco) e os números FLUTUAM na barra (absolutos: não empurram a
// tela; a prova pixel a pixel no navegador pegou 33 px de empurrão quando ocupavam lugar)
const semCodigo = (src) => src.replace(/(^|[^:])\/\/.*$/gm, '$1');   // comentário sim; o // de «http://» não
const naoMexe = (src) => { const c = semCodigo(src); return !/canvas|getContext/.test(c) && !/clipPath|cp-esc|visibility:hidden/.test(c) && /data-cp-carro/.test(c) && /data-ci-janela/.test(c) && /\[data-cp='numeros'\]\{position:absolute/.test(c); };
t('o play NÃO mexe na imagem do palco: só o anel do carro por cima e os números flutuando na barra', naoMexe(fonteTela));
t('controle: desenho próprio em canvas → REPROVA', !naoMexe(fonteTela.replace("function lerPapeis(box, X) {", "function lerPapeis(box, X) { document.createElement('canvas').getContext('2d');")));
t('controle: recortar o sólido (o sólido nascendo cortado) → REPROVA', !naoMexe(fonteTela.replace("function lerPapeis(box, X) {", "function lerPapeis(box, X) { document.createElementNS(null, 'clipPath');")));
t('controle: esconder o texto dos marcos → REPROVA', !naoMexe(fonteTela.replace("function lerPapeis(box, X) {", "function lerPapeis(box, X) { box.classList.add('cp-esc');")));
t('controle: números ocupando lugar na barra (empurram a tela) → REPROVA', !naoMexe(fonteTela.replace("[data-cp='numeros']{position:absolute;", "[data-cp='numeros']{")));

// ── 6. a força ao lado do anel, por décimo de segundo (11/11 ~13h) ──
console.log('\n6. força de freada (G) ao lado de cada anel, trocando a cada décimo de segundo');
// régua própria: varredura LINEAR dos pontos da passagem no começo do décimo (sem busca binária), G negativo = 0
function forcaDoDecimoRegua(p, s) {
  const d = Math.floor(Math.round(s * 1e6) / 1e5) / 10, pts = p.pts;
  if (d <= 0) return pts[0].f == null ? null : Math.max(0, pts[0].f);
  if (d >= p.duracaoS) { const z = pts[pts.length - 1]; return z.f == null ? null : Math.max(0, z.f); }
  for (let k = 1; k < pts.length; k++) {
    const a = pts[k - 1], b = pts[k];
    if (d >= a.s && d < b.s) {
      const fr = (d - a.s) / (b.s - a.s);
      const f = a.f == null || b.f == null ? (fr < 0.5 ? a.f : b.f) : a.f + (b.f - a.f) * fr;
      return f == null ? null : Math.max(0, f);
    }
  }
  return null;
}
function conferirForca(fn) {
  const ruins = []; let n = 0, comG = 0;
  for (const tC of okC) for (const p of PLAY.playDaCurva(pagina, tC).passagens) {
    for (let s = 0; s <= p.duracaoS + 0.3; s += 0.037) {
      const x = fn(p, s), r = forcaDoDecimoRegua(p, s); n++; if (r != null && r > 0.05) comG++;
      if ((x == null) !== (r == null) || (r != null && Math.abs(x - r) > 1e-6)) { ruins.push(tC.nome + ' V' + p.volta + ' s=' + s.toFixed(3) + ' ' + x + ' × ' + r); break; }
    }
  }
  return { ruins, n, comG };
}
const FD = conferirForca(forcaNoDecimo);
t('a força ao lado do anel = a do começo do décimo de segundo, nunca negativa (' + FD.n + ' instantes, ' + okC.length + ' curvas)', FD.ruins.length === 0 && FD.comG > 100, FD);
// dentro do mesmo décimo o número não muda; no décimo seguinte pode mudar
const pF = X0.passagens[0];
t('dentro do mesmo décimo o número fica parado (1,20 s = 1,29 s)', forcaNoDecimo(pF, 1.2) === forcaNoDecimo(pF, 1.29));
t('controle: força do instante exato (sem prender ao décimo) → REPROVA', conferirForca((p, s) => { const a = PLAY.ondeNoSegundo(p, s); return a.f == null ? null : Math.max(0, a.f); }).ruins.length > 0);
t('controle: força crua com sinal (G negativo aparecendo) → REPROVA', conferirForca((p, s) => PLAY.ondeNoSegundo(p, Math.floor(s * 10 + 1e-9) / 10).f).ruins.length > 0);
// na tela: um número por carro, ao lado do anel (melhor à esquerda, feita à direita), e o PAUSE/parado tira os dois
const temForca = (src) => { const c = semCodigo(src); return /data-cp-forca/.test(c) && /\.cp-forca\.e\{right:/.test(c) && /\.cp-forca\.d\{left:/.test(c) && /forcaNoDecimo\(P\.melhor, s\)\)/.test(c) && /forcaNoDecimo\(P\.feita, s\)\)/.test(c) && /querySelectorAll\('\[data-cp-carro\],\[data-cp-forca\],/.test(c); };
t('na tela: força da melhor à esquerda do tubo, da feita à direita, na altura do anel; parado tira as duas', temForca(fonteTela));
t('controle: parado deixando a força na tela → REPROVA', !temForca(fonteTela.replace("querySelectorAll('[data-cp-carro],[data-cp-forca],", "querySelectorAll('[data-cp-carro],")));
t('controle: força da feita do lado esquerdo → REPROVA', !temForca(fonteTela.replace('.cp-forca.d{left:', '.cp-forca.d{right:')));

// os números do instante na faixa LIVRE ACIMA DO TÍTULO (11/11 13h4x: ao lado do botão passavam da borda da TV de 1920 —
// a feita cortada, a diferença sumida — e cairiam por cima de «DIA … · sem carro na pista»; a medida na tela real fica
// com a obra): âncora = a linha do título, não o botão
const acimaDoTitulo = (src) => { const c = semCodigo(src); return c.includes(":has(> [data-pix='play']){position:relative}") && c.includes("[data-cp='numeros']{position:absolute;left:0;bottom:100%;") && !c.includes("[data-pix='play']{position:relative}"); };
t('números do instante acima do título, a partir da beirada dele (não ao lado do botão)', acimaDoTitulo(fonteTela));
t('controle: números ao lado do botão (left:100%, a regra antiga que vazava da tela) → REPROVA', !acimaDoTitulo(fonteTela.replace("[data-cp='numeros']{position:absolute;left:0;bottom:100%;", "[data-cp='numeros']{position:absolute;left:100%;top:50%;")));

console.log('\n' + (fail ? 'REPROVADO' : 'RESULTADO: APROVADO') + ' — ' + ok + ' ok, ' + fail + ' falha' + (fail === 1 ? '' : 's'));
process.exit(fail ? 1 : 0);
