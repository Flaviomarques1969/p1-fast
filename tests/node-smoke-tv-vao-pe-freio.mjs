// node-smoke-tv-vao-pe-freio.mjs — CATRACA do VÃO PÉ → FREIO no palco «Formato da freada» do Ponto ideal (11/11/2026).
// Pedido do Flávio (~18h3x): «hachurada [...] entre tirar o pé do acelerador e pisar no freio [...] coloca a diferença de
// metros» — e ~19h: «afasta as placas de pé-freio para fora do tubo transparente».
// Conta: web/command-box/cerebro/cerebro-frenagem-trecho.js (linhaDoTempo → tempo.peFreioM) · desenho web:
// web/command-box/curva-inteira-tela.js (palcoFreada: data-ci-vao + placa .cif-vao) · app: CurvaInteira.swift (peFreioM) e
// TelaPontoIdeal.swift (faixa no Canvas + etiquetaVao/yPlacaVao) · pacote do app: ios/p1fast-tv/Resources/cerebro-tv.js.
// Gravação REAL de 31/10 11h19 pelo MESMO caminho da tela do replay. Offline.
// A RÉGUA SAI DA FONTE: os metros = PISOU dos marcos da Frenagem (passagem.marcos.pisou.m) − TIROU O PÉ da linha do tempo
// (tempo.marcos.tirouPe.m), refeitos aqui em toda passagem; a tela mostra o que o pacote manda.
// CONTROLES (a régua tem de REPROVAR): passagem sem tempo, vão zero e vão negativo não pintam faixa; placa dentro do tubo
// (left no meio) é acusada; pacote do app de antes (commit afcc1cd90) não tem peFreioM.
import { readFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { gunzipSync } from 'node:zlib';
import { criarFrenagemDaSessao, criarPontoIdealDaSessao } from '../web/command-box/cerebro/cerebro-tv-visoes.js';
import { criarCerebroGpsTv } from '../web/command-box/cerebro/cerebro-gps-tv.js';
import { carregarSessaoReplay } from '../web/command-box/replay-tv.js';
import { indexarSessao } from '../web/command-box/cerebro/cerebro-replay.js';
import { analisarCurvaInteira } from '../web/command-box/cerebro/cerebro-curva-inteira.js';
import { htmlCurvaInteira } from '../web/command-box/curva-inteira-tela.js';

let ok = 0, fail = 0;
const t = (nome, cond, extra) => { if (cond) { ok++; console.log('  ok ', nome); } else { fail++; console.log('  FAIL', nome, extra !== undefined ? JSON.stringify(extra) : ''); } };
const raiz = new URL('../', import.meta.url);
const ler = (p) => readFileSync(new URL(p, raiz), 'utf8');

// ── a gravação de 31/10 pelo caminho da tela do replay ──
const partes = JSON.parse(gunzipSync(readFileSync(new URL('web/command-box/fixtures/volta-sozinha-2026-10-31/sessao-2026-10-31T14-19-34-408.json.gz', raiz))).toString('utf8'));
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
const C = analisarCurvaInteira(pagina, FR, P);

console.log('1. a conta (cérebro) na gravação real');
const todas = C.trechos.flatMap(c => ((c.freada && c.freada.passagens) || []).map(p => ({ c, p })));
const comTempo = todas.filter(({ p }) => p.tempo && p.tempo.marcos && p.tempo.marcos.tirouPe && p.tempo.marcos.tirouPe.m != null && p.marcos && p.marcos.pisou && p.marcos.pisou.m != null);
t('a régua mede passagens de verdade (não é verde por cegueira)', comTempo.length >= 6, comTempo.length);
const div = comTempo.filter(({ p }) => Math.abs(p.tempo.peFreioM - (p.marcos.pisou.m - p.tempo.marcos.tirouPe.m)) > 0.051)
  .map(({ c, p }) => c.nome + ' V' + p.volta + ': ' + p.tempo.peFreioM);
t('metros PÉ → FREIO = PISOU − TIROU O PÉ em toda passagem (' + comTempo.length + ')', div.length === 0, div.slice(0, 5));
const c01 = C.trechos.find(c => c.nome === 'CURVA 01');
const vao = (v) => { const p = c01 && c01.freada.passagens.find(q => q.volta === v); return p && p.tempo ? p.tempo.peFreioM : undefined; };
t('Curva 01: V2 tirou 21,1 e pisou 35,2 → 14,1 m (o exemplo do pedido)', vao(2) === 14.1, vao(2));
t('Curva 01: V3 (melhor) 5,3 m · V1 11,9 m', vao(3) === 5.3 && vao(1) === 11.9, [vao(3), vao(1)]);
t('sem tempo na passagem: o pacote não inventa metros', todas.filter(({ p }) => !p.tempo).every(({ p }) => p.peFreioM == null));

console.log('2. a tela do navegador');
const iC01 = C.trechos.indexOf(c01);
const html = htmlCurvaInteira(C, iC01, {});
const faixas = [...html.matchAll(/data-ci-vao="(\w+)" data-ci-vao-m="([\d.]+)"/g)].map(m => [m[1], +m[2]]);
const placas = [...html.matchAll(/<span class="cif-vao( d)?" style="[^"]*left:([^;"]+)"[^>]*data-ci="vao-(\w+)"><b>(\d+)<i>m<\/i><\/b><small>PÉ → FREIO<\/small>/g)].map(m => ({ d: !!m[1], left: m[2], quem: m[3], n: +m[4] }));
t('duas faixas listradas (melhor e feita) com os metros do pacote', faixas.length === 2 && faixas.some(f => f[0] === 'melhor' && f[1] === 5.3), faixas);
const feita = faixas.find(f => f[0] === 'feita');
t('a placa escreve os metros arredondados de cada faixa («14 m»)', placas.length === 2 && placas.every(pl => { const f = faixas.find(x => x[0] === pl.quem); return f && pl.n === Math.round(f[1]); }), placas);
t('placa FORA do tubo: melhor encostada na parede esquerda (left 0, sai para a esquerda), feita na direita (left 100%)',
  placas.some(pl => pl.quem === 'melhor' && !pl.d && pl.left === '0') && placas.some(pl => pl.quem === 'feita' && pl.d && pl.left === '100%'), placas);
t('o estilo empurra a placa para fora: esquerda translate(-100% − 7px), direita +7px',
  /\.cif-vao\{position:absolute;transform:translate\(calc\(-100% - 7px\),-50%\)/.test(html) && html.includes('.cif-vao.d{transform:translate(7px,-50%)}'));
t('a feita de 14 m aparece quando a feita é a V2', !feita || feita[1] !== 14.1 || html.includes('14<i>m</i>'), feita);
// CONTROLES
const mexer = (fn) => { const D = structuredClone(C); for (const p of D.trechos[iC01].freada.passagens) fn(p); return htmlCurvaInteira(D, iC01, {}); };
t('CONTROLE: passagem sem tempo → sem faixa e sem placa', !/data-ci-vao=/.test(mexer(p => { p.tempo = null; })) && !mexer(p => { p.tempo = null; }).includes('cif-vao"'));
t('CONTROLE: vão zero → sem faixa', !/data-ci-vao=/.test(mexer(p => { if (p.tempo) p.tempo.peFreioM = 0; })));
t('CONTROLE: vão negativo → sem faixa', !/data-ci-vao=/.test(mexer(p => { if (p.tempo) p.tempo.peFreioM = -3; })));
const dentro = html.replace('left:0"', 'left:25%"');
t('CONTROLE da régua: placa no meio da metade do tubo (como era antes) é acusada', ![...dentro.matchAll(/<span class="cif-vao( d)?" style="[^"]*left:([^;"]+)"[^>]*data-ci="vao-melhor"/g)].some(m => m[2] === '0'));

console.log('3. o app da Apple TV');
const sw = ler('ios/p1fast-tv/Sources/CurvaInteira.swift'), tela = ler('ios/p1fast-tv/Sources/TelaPontoIdeal.swift');
t('CurvaInteira.swift decodifica peFreioM do tempo', /let peFreioM: Double\?/.test(sw));
t('TelaPontoIdeal: faixa listrada no Canvas a partir de peFreioM', /guard let tm = L\.p\.tempo\?\.marcos\.tirouPe\?\.m, let dm = L\.p\.tempo\?\.peFreioM, dm > 0 else \{ continue \}/.test(tela));
t('TelaPontoIdeal: placa «PÉ → FREIO» com identificador ponto-vao-<quem>', tela.includes('Text("PÉ → FREIO")') && tela.includes('accessibilityIdentifier("ponto-vao-" + L.quem)'));
t('TelaPontoIdeal: placa FORA do tubo (parede direita colW+tw+7 · esquerda colW−7) e desvia dos títulos (yPlacaVao)',
  tela.includes('.position(x: dir ? colW + tw + 7 * k : colW - 7 * k,') && /func yPlacaVao\(/.test(tela) && tela.includes('y: yPlacaVao('));
const pac = ler('ios/p1fast-tv/Resources/cerebro-tv.js');
t('o pacote do cérebro do app leva a conta (peFreioM)', pac.includes('peFreioM'));
// controle numa versão fixa e rastreada: o pacote do app no commit afcc1cd90 (11/11, véspera do vão) — a régua tem de achar a falta
let antes = '';
try { antes = execFileSync('git', ['show', 'afcc1cd90:ios/p1fast-tv/Resources/cerebro-tv.js'], { cwd: new URL('.', raiz), encoding: 'utf8', maxBuffer: 64 << 20 }); } catch {}
t('CONTROLE: o pacote de antes do vão (commit afcc1cd90) não tem peFreioM', antes.length > 100000 && !antes.includes('peFreioM'), antes.length);

console.log(`\n${ok} ok, ${fail} falha`);
process.exit(fail ? 1 : 0);
