// node-smoke-tv-trecho-dourado.mjs — CATRACA do TRECHO DOURADO no mapa da Apple TV (Flávio, 09/11/2026):
//   «quando ele fizer a passagem mais rápida do trecho, você bota numa abordagem super premium; quando ele concluir a
//    passagem, você pisca em dourado, brilhante, aquele trecho por 7 segundos».
//
// A régua nasce da FONTE: as gravações reais de 31/10 (web/command-box/fixtures/volta-sozinha-2026-10-31) entram pelo canal
// no MESMO cérebro empacotado que o app roda (montado agora da fonte, contexto pelado como o JavaScriptCore); os trechos e
// a chegada saem do próprio cérebro; a entrada/saída de cada curva sai do cadastro único da pista. Nada de lista à mão.
// Cobra: (1) há recorde de trecho nas gravações (fail-closed); (2) cada recorde fica dourado 7 s do dado e o verde do
// troféu segue com 4 s; (3) o dourado é do trecho certo (o mesmo do verde) e traz a linha dele; (4) a linha de cada curva
// começa na entrada e termina na saída do cadastro, e os 15 trechos emendam um no outro e fecham a volta; (5) a tela pinta
// o dourado no mapa, abaixo do carro, com brilho que pisca, só com o dado andando. Cada regra tem CONTROLE que reprova.
import { readFileSync, readdirSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import { fileURLToPath } from 'node:url';
import vm from 'node:vm';
import { montarPacote } from '../ios/p1fast-tv/tools/empacotar-cerebro.mjs';
import { relogioDaGravacao, horaDaLinha } from '../web/command-box/cerebro/hora-do-gps.js';
import { criarCerebroGpsTv, SENTIDO_BRASILIA } from '../web/command-box/cerebro/cerebro-gps-tv.js';
import { linhaDoTrecho, recordeDoTrecho, OURO_S } from '../web/command-box/cerebro/trecho-dourado.js';
import { VERDE_S } from '../web/command-box/cerebro/cerebro-tv-blocos-gps.js';
import { fracDe } from '../web/command-box/pista-cb-polyline.js';

let ok = 0, falha = 0;
const t = (nome, cond, extra) => { if (cond) { ok++; console.log('  ok  ', nome); } else { falha++; console.log('  FALHA', nome, extra ?? ''); } };
const arq = (rel) => fileURLToPath(new URL(rel, import.meta.url));
const PASTA = arq('../web/command-box/fixtures/volta-sozinha-2026-10-31');
const TELA = readFileSync(arq('../ios/p1fast-tv/Sources/TelaGeral.swift'), 'utf8');
const MODELO = readFileSync(arq('../ios/p1fast-tv/Sources/Cerebro.swift'), 'utf8');
const ENTRADA = readFileSync(arq('../ios/p1fast-tv/tools/entrada-cerebro.js'), 'utf8');
const mod1 = (x) => ((x % 1) + 1) % 1;
const distF = (a, b) => { const d = Math.abs(mod1(a) - mod1(b)); return Math.min(d, 1 - d); };

// ── 0. o cérebro do app, montado AGORA da fonte ─────────────────────────────────────────────────────────────────────
const pacote = await montarPacote();
const ctx = vm.createContext({});
vm.runInContext('delete globalThis.console', ctx);
vm.runInContext(pacote.codigo, ctx, { filename: 'cerebro-tv.js' });
const P1TV = ctx.P1TV;

// ── 1. gravações reais de 31/10 pelo canal, posição lida a cada mensagem (≈ 200 ms) ────────────────────────────────
function canalDa(nome) {
  const partes = JSON.parse(gunzipSync(readFileSync(`${PASTA}/${nome}`)).toString('utf8'));
  const linhas = [];
  for (const r of [...partes].sort((a, b) => a.parte - b.parte)) {
    if (!r || r.parte === 0) continue;
    const a = typeof r.amostras === 'string' ? JSON.parse(r.amostras) : r.amostras;
    if (Array.isArray(a)) linhas.push(...a);
  }
  if (linhas.every((x) => x && Number.isFinite(x.Seq))) linhas.sort((a, b) => a.Seq - b.Seq);
  const rel = relogioDaGravacao(linhas);
  return linhas.filter((l) => (l.Tipo ?? l.tipo) === 'gps' && l.Dados).map((l) => ({
    lat: l.Dados.lat, lng: l.Dados.lon ?? l.Dados.lng, kmh: l.Dados.kmh, fix: l.Dados.fix, accM: l.Dados.hacc,
    tWall: horaDaLinha(l, rel), source: 'racebox', gLong: l.Dados.gLong, gLat: l.Dados.gLat, zeroOk: l.Dados.zeroOk === true,
  })).filter((p) => Number.isFinite(p.lat) && Number.isFinite(p.lng) && Number.isFinite(p.tWall)).sort((a, b) => a.tWall - b.tWall);
}
// acesos: um por recorde — { sessao, trecho, nome, ganhouS, ouroS (do 1º ao último instante dourado), verdeS, linha, mesmoTrecho }
const acesos = [];
for (const nome of readdirSync(PASTA).filter((n) => /^sessao-.*\.json\.gz$/.test(n)).sort()) {
  const pts = canalDa(nome);
  P1TV.reiniciar(); P1TV.conexao('online');
  let atual = null;
  for (let i = 0; i < pts.length; i += 5) {
    const bl = pts.slice(i, i + 5), topo = bl[bl.length - 1], agora = topo.tWall + 300;
    P1TV.gps(JSON.stringify({ ...topo, lote: bl.slice(0, -1) }), agora);
    const pos = JSON.parse(P1TV.posicao(agora));
    const o = pos && pos.ouro, v = pos && pos.verde;
    if (o && (!atual || atual.trecho !== o.trecho || o.desdeS < atual.ultimoDesde)) {
      atual = { sessao: nome.slice(18, 26), trecho: o.trecho, nome: o.nome, ganhouS: o.ganhouS, durS: o.durS, primeiro: o.desdeS,
        ultimoDesde: o.desdeS, verdeUltimo: null, linha: o.linha, mesmoTrecho: true };
      acesos.push(atual);
    }
    if (o && atual) {
      atual.ultimoDesde = o.desdeS;
      if (v) { atual.verdeUltimo = v.desdeS; if (v.trecho !== o.trecho) atual.mesmoTrecho = false; }
    }
    if (!o) atual = null;
  }
}
console.log(`  (medido) ${acesos.length} recordes de trecho nas gravações de 31/10: `
  + acesos.map((a) => `${a.sessao} ${a.nome} −${a.ganhouS}s dourado ${a.primeiro}→${a.ultimoDesde}s verde até ${a.verdeUltimo}s`).join(' | '));
t('há recorde de trecho nas gravações reais de 31/10 (a régua não roda no vazio)', acesos.length >= 2, acesos.length);
t('OURO_S = 7 s (pedido dele) e o verde do troféu segue 4 s', OURO_S === 7 && VERDE_S === 4, { OURO_S, VERDE_S });
t('cada recorde fica dourado ~7 s do dado (último instante dourado entre 6,5 e 7 s; começa em ≤ 0,5 s)',
  acesos.length > 0 && acesos.every((a) => a.ultimoDesde >= 6.5 && a.ultimoDesde <= 7 && a.primeiro <= 0.5 && a.durS === 7),
  acesos.map((a) => [a.primeiro, a.ultimoDesde, a.durS]));
t('o verde do troféu continua a apagar com 4 s (o dourado não mexeu nele)',
  acesos.length > 0 && acesos.every((a) => a.verdeUltimo != null && a.verdeUltimo <= 4 && a.verdeUltimo >= 3.5), acesos.map((a) => a.verdeUltimo));
t('o dourado é do MESMO trecho do recorde (verde) e diz quanto ganhou', acesos.every((a) => a.mesmoTrecho && a.ganhouS > 0 && a.nome));
t('o dourado traz a linha do trecho pronta (≥ 10 pontos)', acesos.every((a) => Array.isArray(a.linha) && a.linha.length >= 10),
  acesos.map((a) => a.linha && a.linha.length));

// controle: janela do dourado = a do verde → a régua dos 7 s TEM de reprovar
{
  const s0 = { voltaAtual: { decorridoS: 30, trechos: [{ tempoS: 10 }, { tempoS: 14.5 }] },
    trechos: { lista: [{ nome: 'A' }, { nome: 'B' }], validas: { melhoresS: [10.2, 15] } } };
  const aos = (d) => recordeDoTrecho({ ...s0, voltaAtual: { ...s0.voltaAtual, decorridoS: 24.5 + d } }, OURO_S);
  t('regra pura: recorde aceso em 0 s e em 7 s, apagado em 7,1 s', aos(0) && aos(7) && !aos(7.1) && aos(0).trecho === 2 && aos(0).ganhouS === 0.5);
  t('controle: com a janela do verde (4 s) o dourado apagaria antes dos 7 s', !recordeDoTrecho({ ...s0, voltaAtual: { ...s0.voltaAtual, decorridoS: 24.5 + 5 } }, VERDE_S));
  t('controle: passagem igual ou pior que a melhor não acende',
    !recordeDoTrecho({ ...s0, trechos: { ...s0.trechos, validas: { melhoresS: [10.2, 14.5] } } }, OURO_S));
}

// ── 2. a linha de cada trecho é o pedaço certo da pista ───────────────────────────────────────────────────────────────
{
  const c = criarCerebroGpsTv({});
  const lista = c.snapshot(Date.now()).trechos.lista, fc = c._fracChegada;
  const curvas = lista.filter((tr) => tr.tipo === 'curva' && tr.entrada && tr.saida);
  const casa = (fcUsada) => curvas.every((tr) => {
    const l = linhaDoTrecho(tr, fcUsada, SENTIDO_BRASILIA), a = l[0], b = l[l.length - 1];
    return distF(fracDe(a[0], a[1]), fracDe(tr.entrada.x, tr.entrada.y)) < 0.004 && distF(fracDe(b[0], b[1]), fracDe(tr.saida.x, tr.saida.y)) < 0.004;
  });
  t(`as ${curvas.length} curvas: a linha começa na ENTRADA e termina na SAÍDA do cadastro único (± 0,4% da volta)`, curvas.length === 7 && casa(fc));
  t('controle: chegada deslocada 3% → a linha cai fora das curvas', !casa(fc + 0.03));
  const linhas = lista.map((tr) => linhaDoTrecho(tr, fc, SENTIDO_BRASILIA));
  const emenda = linhas.every((l, i) => { const prox = linhas[(i + 1) % linhas.length]; const a = l[l.length - 1], b = prox[0]; return Math.hypot(a[0] - b[0], a[1] - b[1]) < 0.5; });
  t(`os ${lista.length} trechos emendam um no outro e fecham a volta`, lista.length === 15 && emenda);
  const total = linhas.reduce((s, l) => s + l.slice(1).reduce((a, p, k) => a + Math.hypot(p[0] - l[k][0], p[1] - l[k][1]), 0), 0);
  const COMP = readFileSync(arq('../web/command-box/pista-cb-polyline.js'), 'utf8');
  t('a soma das linhas dá a volta inteira da pista do mapa (± 1%)', total > 0 && /COMPRIMENTO/.test(COMP) && Math.abs(total / 3403.81 - 1) < 0.01, total.toFixed(1));
  t('controle: trecho sem de/ate → sem linha (nada a pintar)', linhaDoTrecho({ nome: 'x' }, fc) === null);
}

// ── 3. a porta do app entrega a linha nos dois caminhos (ao vivo e replay) ────────────────────────────────────────────
const portas = (src) => /posicao\(agoraMs\) \{ return JSON\.stringify\(posicaoDe\(cerebro, blocos,/.test(src)
  && /out\.posicao = posicaoDe\(f\.cerebro, f\.blocos, s\)/.test(src) && /linha: linhaDoTrecho\(tr, cer\._fracChegada, SENTIDO_BRASILIA\)/.test(src);
t('ao vivo e replay: a posição sai com a linha do trecho dourado (posicaoDe)', portas(ENTRADA));
t('controle: replay voltando para blocos.posicao → a régua reprova',
  !portas(ENTRADA.replace('out.posicao = posicaoDe(f.cerebro, f.blocos, s)', 'out.posicao = f.blocos.posicao(s)')));

// ── 4. a tela pinta (Swift) ───────────────────────────────────────────────────────────────────────────────────────────
const mapa = (src) => { const i = src.indexOf('struct MapaGeral'); const j = src.indexOf('\nstruct ', i + 10); return i < 0 ? '' : src.slice(i, j); };
const modeloOk = (src) => /struct Ouro: Decodable \{[\s\S]*?let linha: \[\[Double\]\]\?/.test(src) && /let ouro: Ouro\?/.test(src);
t('modelo da posição lê o ouro com a linha (Cerebro.swift)', modeloOk(MODELO));
t('controle: sem o campo ouro → a régua reprova', !modeloOk(MODELO.replace('let ouro: Ouro?', 'let ouroX: Ouro?')));
const passa = (src) => /MapaGeral\(k: k, pista: modelo\.pista, quadro: modelo\.quadro, extra: modelo\.mapaExtra,\s*ouro: parado \? nil : modelo\.posicao\?\.ouro\)/.test(src);
t('o mapa recebe o dourado só com o dado andando (parado = nada aceso)', passa(TELA));
t('controle: dourado aceso com o dado parado → a régua reprova',
  !passa(TELA.replace('ouro: parado ? nil : modelo.posicao?.ouro', 'ouro: modelo.posicao?.ouro')));
const camada = (src) => { const m = mapa(src); const o = m.indexOf('desenharOuro(ctx, tam'), c = m.indexOf('desenharCarro(ctx, tam'); return o > 0 && c > o; };
t('o dourado é camada própria ACIMA da pista e ABAIXO do carro', camada(TELA));
t('controle: dourado por cima do carro → a régua reprova', !camada(TELA.replace(
  /(\s*\/\/ TRECHO DOURADO \(09\/11, Flávio\): o trecho do recorde[\s\S]*?\.allowsHitTesting\(false\)\n\s*\})/, '').replace(
  'Canvas { ctx, tam in desenharCarro(ctx, tam, pista, x, y) }', 'Canvas { ctx, tam in desenharCarro(ctx, tam, pista, x, y) }; Canvas { ctx, tam in desenharOuro(ctx, tam, pista, linha, o, 0) }')));
const premium = (src) => { const i = src.indexOf('private func desenharOuro'); const f = i < 0 ? '' : src.slice(i, src.indexOf('static func envelopeOuro', i));
  // 09/11 ~14h3x (Flávio: «a linha do trecho toda não está piscando quando é recorde»): o trecho INTEIRO pisca junto —
  // uma camada só com a opacidade da piscada; nada desenhado fora dela, nada que pinte só um pedaço (trimmedPath) nem degradê
  const camadaUnica = /ctx\.drawLayer \{ tudo in\s*\n\s*tudo\.opacity = env \* \(0\.12 \+ 0\.88 \* pulso\)/.test(f);
  const foraDaCamada = (f.match(/\bctx\.(stroke|fill|drawLayer)\b/g) || []).length;   // só o drawLayer do «tudo»
  return /sin\(agora \* 2 \* \.pi \* 1\.6\)/.test(f) && /\.blur\(radius: 11 \* u\)/.test(f) && camadaUnica && foraDaCamada === 1
    && !/trimmedPath/.test(f) && !/linearGradient/.test(f) && /0xF5CE5A/.test(f) && /0xFFF4C2/.test(f) && /TimelineView\(\.animation\)/.test(mapa(src)); };
t('premium: o trecho INTEIRO pisca junto (1,6/s, uma camada só), halo, corpo de ouro de cor única e filete claro', premium(TELA));
t('controle: dourado sem piscar → a régua reprova', !premium(TELA.replace('sin(agora * 2 * .pi * 1.6)', 'sin(0)')));
t('controle: só o halo pulsando, o corpo aceso direto (o jeito antigo) → a régua reprova', !premium(TELA.replace(
  'tudo.opacity = env * (0.12 + 0.88 * pulso)', 'tudo.opacity = env')));
t('controle: reflexo pintando só um pedaço do trecho → a régua reprova', !premium(TELA.replace(
  "tudo.stroke(trecho, with: .color(Color(hex: 0xFFF4C2)), style: traco(3.2))",
  "tudo.stroke(trecho, with: .color(Color(hex: 0xFFF4C2)), style: traco(3.2))\n        ctx.stroke(trecho.trimmedPath(from: 0, to: 0.2), with: .color(.white), style: traco(9))")));
const env = (src) => /guard durS > 0, desdeS >= 0, desdeS <= durS else \{ return 0 \}/.test(src) && /o\.durS \?\? 7/.test(src);
t('o dourado dura o durS do cérebro (7 s) e se apaga no fim da janela', env(TELA));
t('controle: dourado sem fim → a régua reprova', !env(TELA.replace('desdeS <= durS else { return 0 }', 'true else { return 0 }')));

console.log(`\nTRECHO DOURADO: ${ok} ok, ${falha} falha`);
process.exit(falha ? 1 : 0);
