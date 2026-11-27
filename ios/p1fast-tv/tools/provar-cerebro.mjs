// provar-cerebro.mjs — CATRACA do cérebro do app da Apple TV (obra 02/11/2026, pedido do Flávio: app nativo na
// Apple TV do box, "não pode ser página web").
//   cd ios/p1fast-tv/tools && node provar-cerebro.mjs
// Prova, sem rede e sem navegador:
//   1. o pacote Resources/cerebro-tv.js está EM DIA com a fonte (o mesmo cérebro da TV web, sem cópia à mão);
//   2. ele roda num contexto JavaScript PELADO (sem window/document/setTimeout/console — como o JavaScriptCore
//      do app), alimentado com mensagens 'gps' no formato do Cockpit (topo + lote), e devolve volta/tempo/selo;
//   3. cada regra tem um CONTROLE que tem de dar o resultado oposto (régua ligada, não verde por cegueira).
// As voltas de teste andam sobre o DESENHO OFICIAL de Brasília (PONTOS_DESENHO), convertido de volta para GPS
// pela mesma amarração que a TV usa (geoParaDesenho, invertida numericamente) — nenhuma coordenada digitada aqui.
import { readFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import vm from 'node:vm';
import { montarPacote } from './empacotar-cerebro.mjs';
import { geoParaDesenho, PONTOS_DESENHO } from '../../../web/cockpit/pista-oficial-brasilia.js';
import { geoParaCommandBox } from '../../../web/cockpit/pista-brasilia-commandbox.js';
import { fracDe } from '../../../web/command-box/pista-cb-polyline.js';
import { MARCO_CHEGADA_BRASILIA } from '../../../web/command-box/cerebro/cerebro-gps-tv.js';
import { SUPABASE_URL, SUPABASE_ANON_KEY } from '../../../web/cockpit/supabase-config.js';
import { gunzipSync } from 'node:zlib';
import { montarPaginaVolta } from '../../../web/command-box/cerebro/cerebro-pagina-volta.js';
import { relogioDaGravacao, horaDaLinha } from '../../../web/command-box/cerebro/hora-do-gps.js';
import { analisarFreadas } from '../../../web/command-box/cerebro/cerebro-freadas.js';
import { criarCerebroGpsTv } from '../../../web/command-box/cerebro/cerebro-gps-tv.js';
import { VISOES, pacoteSuspensao, pacoteMotor, criarLeitorMotor, criarFrenagemDaSessao, criarPontoIdealDaSessao, pacoteCambio, criarLeitorCambio } from '../../../web/command-box/cerebro/cerebro-tv-visoes.js';
import { criarCerebroTvBlocosGps } from '../../../web/command-box/cerebro/cerebro-tv-blocos-gps.js';
import { curvaInteiraDoPacote } from '../../../web/command-box/cerebro/cerebro-curva-inteira.js';
import { playDoTrecho } from '../../../web/command-box/cerebro/cerebro-curva-play.js';
import { lerUltimoPlanoStint } from '../../../web/cockpit/treino-stint.js';

const AQUI = dirname(fileURLToPath(import.meta.url));
const PACOTE = join(AQUI, '..', 'Resources', 'cerebro-tv.js');

let ok = 0, fail = 0;
const t = (nome, cond, extra) => {
  if (cond) { ok++; console.log('  ok  ', nome); } else { fail++; console.log('  FALHA', nome, extra ?? ''); }
};
const perto = (a, b, tol) => typeof a === 'number' && Math.abs(a - b) <= tol;

// ── 1. Pacote em dia com a fonte ─────────────────────────────────────────────────────────────────────────────
const gravado = readFileSync(PACOTE, 'utf8');
const fonte = await montarPacote();
t('pacote gravado = pacote montado agora da fonte (rode empacotar-cerebro.mjs se falhar)', gravado === fonte.codigo,
  'impressão gravada ' + (gravado.match(/impressao-da-fonte: (\w+)/) || [])[1] + ' × fonte ' + fonte.impressao);
t('cabeçalho traz a impressão da fonte', gravado.includes('impressao-da-fonte: ' + fonte.impressao));
t('o pacote junta o cérebro da TV web (cerebro-gps-tv.js, cerebro-tv-sinal.js, gps-fonte-unica.js)',
  ['web/command-box/cerebro/cerebro-gps-tv.js', 'web/command-box/cerebro/cerebro-tv-sinal.js', 'web/cockpit/gps-fonte-unica.js']
    .every((f) => fonte.fontes.includes(f)), fonte.fontes.join(', '));
// controle: uma fonte do cérebro muda (só na memória) e o pacote não é refeito → a régua tem de REPROVAR
{
  const mexe = {
    name: 'controle-fonte-mudou',
    setup(b) {
      b.onLoad({ filter: /cerebro-gps-tv\.js$/ }, (a) => ({
        contents: readFileSync(a.path, 'utf8').replace('SEM_DADO_MS = 2500', 'SEM_DADO_MS = 2501'), loader: 'js',
      }));
    },
  };
  const outra = await montarPacote({ plugins: [mexe] });
  t('controle: fonte do cérebro mudou e o pacote ficou velho → REPROVA', outra.codigo !== gravado);
}

// ── 2. Contexto pelado (como o JavaScriptCore do app) ────────────────────────────────────────────────────────
function abrirCerebro(codigo = gravado) {
  const ctx = vm.createContext({});
  // o V8 do Node põe um `console` em todo contexto novo; o JavaScriptCore pelado do app não tem → tira antes
  vm.runInContext('delete globalThis.console', ctx);
  vm.runInContext(codigo, ctx, { filename: 'cerebro-tv.js' });
  return ctx;
}
const ctx = abrirCerebro();
t('contexto sem navegador: não existe window, document, setTimeout nem console',
  vm.runInContext('[typeof window, typeof document, typeof setTimeout, typeof console].join()', ctx) === 'undefined,undefined,undefined,undefined');
const P1TV = ctx.P1TV;
t('o pacote expõe P1TV com reiniciar/conexao/gps/quadro/pista/nuvem/freadas/frenagem/visoes/amostra/motor/suspensao/blocos/mapa/posicao/lerPlano/respostaPlano/planoLido/equipamentos',
  P1TV && ['reiniciar', 'conexao', 'gps', 'quadro', 'pista', 'nuvem', 'freadas', 'frenagem', 'ponto', 'visoes', 'amostra', 'motor', 'suspensao',
    'blocos', 'mapa', 'posicao', 'lerPlano', 'respostaPlano', 'planoLido', 'equipamentos']
    .every((k) => typeof P1TV[k] === 'function'));
{
  const n = JSON.parse(P1TV.nuvem());
  t('nuvem(): o MESMO endereço e a MESMA chave pública da TV web (supabase-config.js)', n.url === SUPABASE_URL && n.chave === SUPABASE_ANON_KEY);
  t('a chave é a pública (anon), nunca a de serviço', /"role":"anon"/.test(Buffer.from(n.chave.split('.')[1], 'base64').toString()));
}
// controle: um pacote quebrado não pode passar por bom
{
  let quebrou = false;
  try { abrirCerebro(gravado.replace('globalThis.P1TV', 'globalThis.P1TV_ERRADO')); quebrou = typeof abrirCerebro(gravado.replace('globalThis.P1TV', 'globalThis.P1TV_ERRADO')).P1TV !== 'object'; } catch { quebrou = true; }
  t('controle: pacote sem a porta P1TV → o app não acharia o cérebro', quebrou);
}

// pista(): o traçado que o app desenha
{
  const p = JSON.parse(P1TV.pista());
  t('pista(): viewBox do Command Box e traçado com centenas de pontos',
    JSON.stringify(p.viewBox) === '[130,110,580,660]' && Array.isArray(p.pontos) && p.pontos.length > 100, p.pontos && p.pontos.length);

  // giro do "mapa atelier": a régua nasce da FONTE — a regra CSS .track-transformed da página da TV web
  // (onde o rastro e o carro da TV são pendurados). Sem ele a Apple TV mostraria a pista de lado (02/11).
  const MOCKUP = join(AQUI, '..', '..', '..', '_design-reference', 'mockup-command-box-vista-piloto.html');
  const giroDoCss = (html) => {
    const m = html.match(/\.track-transformed\s*\{([^}]*)\}/);
    if (!m) return null;
    const tr = m[1].match(/transform:\s*rotate\(\s*(-?[\d.]+)deg\s*\)\s*scale\(\s*([\d.]+)\s*\)\s*translate\(\s*(-?[\d.]+)px\s*,\s*(-?[\d.]+)px\s*\)/);
    const or = m[1].match(/transform-origin:\s*(-?[\d.]+)px\s+(-?[\d.]+)px/);
    if (!tr || !or) return null;
    const [g, s, tx, ty] = tr.slice(1).map(Number), r = (g * Math.PI) / 180;
    const cs = Math.cos(r) * s, sn = Math.sin(r) * s;
    return { matriz: [cs, sn, -sn, cs, cs * tx - sn * ty, sn * tx + cs * ty], origem: or.slice(1).map(Number) };
  };
  const igual = (a, b) => !!a && !!b && a.matriz.length === 6 && b.matriz.length === 6
    && a.matriz.every((v, i) => Math.abs(v - b.matriz[i]) < 1e-6) && a.origem.every((v, i) => Math.abs(v - b.origem[i]) < 1e-6);
  const css = readFileSync(MOCKUP, 'utf8');
  const daFonte = giroDoCss(css);
  t('pista(): giro = o da regra .track-transformed da TV web (lido do mockup, não digitado aqui)',
    daFonte && p.giro && igual(p.giro, daFonte), JSON.stringify(p.giro));
  // controle: se a TV web mudar o giro (ex.: -90°), a régua tem de enxergar a diferença
  const outro = giroDoCss(css.replace(/(\.track-transformed\s*\{[^}]*rotate\()\s*-?[\d.]+deg/, '$1-90deg'));
  t('controle: giro da TV web mudado para -90° → reprova', outro && !igual(p.giro, outro));

  // enquadramento do mapa no MODO TV (07/11, «Apple TV igual à TV do navegador»): a régua é o viewBox que o bloco do
  // modo TV do mockup grava no SVG do mapa (svgMapa.setAttribute('viewBox', …)), lido do arquivo, não digitado aqui
  const vbTv = (html) => { const m = html.match(/svgMapa\.setAttribute\('viewBox',\s*'([-\d.\s]+)'\)/); return m ? m[1].trim().split(/\s+/).map(Number) : null; };
  const vbFonte = vbTv(css);
  t('pista(): enquadramento do mapa = o viewBox do modo TV da TV web (lido do mockup)',
    vbFonte && vbFonte.length === 4 && JSON.stringify(p.viewBoxTv) === JSON.stringify(vbFonte), JSON.stringify(p.viewBoxTv) + ' × ' + JSON.stringify(vbFonte));
  const vbOutro = vbTv(css.replace(/(svgMapa\.setAttribute\('viewBox',\s*')-81\.3/, '$1-90'));
  t('controle: viewBox do modo TV mudado no mockup → reprova', vbOutro && JSON.stringify(p.viewBoxTv) !== JSON.stringify(vbOutro));
}

// ── 3. Voltas sobre o desenho oficial, no formato do Cockpit ─────────────────────────────────────────────────
// inversa da amarração GPS→desenho (afim): resolvida a partir de 3 pontos da própria função da TV
const B = { lat: -15.775, lng: -47.899 }, D = 0.001;
const d0 = geoParaDesenho(B.lat, B.lng), dLat = geoParaDesenho(B.lat + D, B.lng), dLng = geoParaDesenho(B.lat, B.lng + D);
const a11 = (dLat.x - d0.x) / D, a12 = (dLng.x - d0.x) / D, a21 = (dLat.y - d0.y) / D, a22 = (dLng.y - d0.y) / D;
const det = a11 * a22 - a12 * a21;
const desenhoParaGeo = (x, y) => {
  const dx = x - d0.x, dy = y - d0.y;
  return { lat: B.lat + (a22 * dx - a12 * dy) / det, lng: B.lng + (-a21 * dx + a11 * dy) / det };
};
{
  const g = desenhoParaGeo(PONTOS_DESENHO[10][0], PONTOS_DESENHO[10][1]);
  const volta = geoParaDesenho(g.lat, g.lng);
  t('a inversa da amarração devolve o mesmo ponto do desenho (< 0,01 px)',
    Math.hypot(volta.x - PONTOS_DESENHO[10][0], volta.y - PONTOS_DESENHO[10][1]) < 0.01);
}
// traçado em GPS, no sentido da corrida (o cérebro conta a fração no sentido +1 do traço do Command Box)
let tracado = PONTOS_DESENHO.map(([x, y]) => desenhoParaGeo(x, y));
const fr = (g) => { const c = geoParaCommandBox(g.lat, g.lng); return fracDe(c.x, c.y); };
{
  let soma = 0;
  for (let i = 1; i < tracado.length; i++) { let df = fr(tracado[i]) - fr(tracado[i - 1]); df -= Math.round(df); soma += df; }
  if (soma < 0) tracado = tracado.slice().reverse();
}
const metros = (a, b) => Math.hypot((b.lat - a.lat) * 110540, (b.lng - a.lng) * 107127);
const acum = [0];
for (let i = 1; i <= tracado.length; i++) acum.push(acum[i - 1] + metros(tracado[i - 1], tracado[i % tracado.length]));
const PERIMETRO = acum[tracado.length];
function noTracado(s) { // posição a s metros do 1º ponto do traçado (dá voltas)
  s = ((s % PERIMETRO) + PERIMETRO) % PERIMETRO;
  let i = 1; while (acum[i] < s) i++;
  const a = tracado[i - 1], b = tracado[i % tracado.length], k = (s - acum[i - 1]) / (acum[i] - acum[i - 1]);
  return { lat: a.lat + (b.lat - a.lat) * k, lng: a.lng + (b.lng - a.lng) * k };
}
// onde a linha de chegada oficial (tabela marcos) cai no traçado, em metros desde o 1º ponto
const S_CHEGADA = (() => {
  const m = MARCO_CHEGADA_BRASILIA, alvo = { lat: (m.a_gps.lat + m.b_gps.lat) / 2, lng: (m.a_gps.lng + m.b_gps.lng) / 2 };
  let melhor = null;
  for (let s = 0; s < PERIMETRO; s += 0.5) { const d = metros(noTracado(s), alvo); if (!melhor || d < melhor.d) melhor = { s, d }; }
  return melhor;
})();
t('a linha de chegada oficial fica sobre o desenho oficial (< 25 m)', S_CHEGADA.d < 25, S_CHEGADA.d.toFixed(1) + ' m');
t('desenho oficial tem a extensão de Brasília (5.476 m ± 3%)', perto(PERIMETRO, 5476, 5476 * 0.03), Math.round(PERIMETRO) + ' m');

/** Anda `tempos` voltas (s) a 25 Hz e publica como o Cockpit: 1 mensagem a cada 200 ms (topo = mais novo + lote). */
function correr(P, tempos, { fonte = 'racebox', t0 = 1_800_000_000_000, atrasoMs = 300 } = {}) {
  const pts = [];
  let tw = t0; // sai do box 10% de volta antes da chegada: a 1ª passagem na linha abre a volta 1
  const saida = 10; // s até a linha
  const passo = (dur, metrosAndar, base) => {
    const n = Math.round(dur * 25);
    for (let i = 1; i <= n; i++) {
      tw += 40;
      const g = noTracado(base + metrosAndar * i / n);
      pts.push({ lat: g.lat, lng: g.lng, kmh: 3.6 * metrosAndar / dur, numSV: 18, fix: 3, accM: 0.5, tWall: tw, source: fonte });
    }
    return base + metrosAndar;
  };
  // cada volta começa e termina na linha de chegada: o tempo de cada uma é exatamente o pedido
  let s = passo(saida, PERIMETRO * 0.10, S_CHEGADA.s - PERIMETRO * 0.10);
  for (const dur of tempos) s = passo(dur, PERIMETRO, s);
  s = passo(4, PERIMETRO * 0.03, s);
  let aceitos = 0, ultimoAgora = 0;
  for (let i = 0; i < pts.length; i += 5) {
    const grupo = pts.slice(i, i + 5);
    const topo = { ...grupo[grupo.length - 1], lote: grupo.slice(0, -1) };
    ultimoAgora = topo.tWall + atrasoMs;
    aceitos += P.gps(JSON.stringify(topo), ultimoAgora);
  }
  return { aceitos, n: pts.length, fim: ultimoAgora, tw };
}

const TEMPOS = [100, 96, 98];
let rodada;
{
  P1TV.reiniciar(); P1TV.conexao('online');
  rodada = correr(P1TV, TEMPOS);
  const q = JSON.parse(P1TV.quadro(rodada.fim));
  t('o cérebro aceitou os pontos do RaceBox (lote desmontado)', rodada.aceitos > rodada.n * 0.95, rodada.aceitos + ' de ' + rodada.n);
  t('3 voltas fechadas sobre o traçado oficial (a de saída não conta)', q.nVoltas === 3, q.nVoltas);
  t('última volta ≈ 98 s (±0,5 s)', q.ultima && perto(q.ultima.tempoS, 98, 0.5), JSON.stringify(q.ultima));
  t('melhor volta = a 2ª (≈96 s)', q.melhor && q.melhor.n === 2 && perto(q.melhor.tempoS, 96, 0.5), JSON.stringify(q.melhor));
  t('Δ da última contra a melhor ≈ +2 s', perto(q.deltaUltimaS, 2, 0.6), q.deltaUltimaS);
  t('volta em curso = nº 4', q.volta && q.volta.n === 4, JSON.stringify(q.volta));
  t('selo AO VIVO com satélites', q.selo.codigo === 'ao-vivo' && q.selo.sats === 18, JSON.stringify(q.selo));
  t('carro dentro do quadro da pista, com velocidade', q.carro && q.carro.x > 130 && q.carro.x < 710 && q.carro.y > 110 && q.carro.y < 770 && q.kmh > 50,
    JSON.stringify(q.carro));
  t('rastro da volta em curso com pontos x/y/km/h/fase', Array.isArray(q.rastro) && q.rastro.length > 5
    && q.rastro.every((p) => p.length === 4 && [0, 1, 2, 3].includes(p[3])), q.rastro && q.rastro.length);
  t('controle: volta sem G no canal → rastro sem fase (0 = pinta pela velocidade)', q.rastro.every((p) => p[3] === 0));
  t('quilometragem da sessão ≈ 3,13 voltas (±10%)', perto(q.kmSessao, PERIMETRO * 3.13 / 1000, PERIMETRO * 3.13 / 1000 * 0.1), q.kmSessao);
  // controles do selo: sem chegar nada por 10 s → SEM SINAL; nuvem caiu → SEM CONEXÃO
  const q10 = JSON.parse(P1TV.quadro(rodada.fim + 10_000));
  t('controle: 10 s sem dado → selo SEM SINAL (nunca "ao vivo" parado)', q10.selo.codigo === 'sem-sinal', JSON.stringify(q10.selo));
  P1TV.conexao('error');
  const qe = JSON.parse(P1TV.quadro(rodada.fim + 500));
  t('controle: nuvem caiu → selo SEM CONEXÃO', qe.selo.codigo === 'sem-conexao', JSON.stringify(qe.selo));
}
// controle: a mesma mensagem de novo (reenvio do Cockpit depois de queda) → 0 pontos novos
{
  P1TV.reiniciar(); P1TV.conexao('online');
  const msg = JSON.stringify({ lat: tracado[5].lat, lng: tracado[5].lng, kmh: 80, fix: 3, numSV: 15, tWall: 1_800_000_000_000, source: 'racebox' });
  const a = P1TV.gps(msg, 1_800_000_000_300), b = P1TV.gps(msg, 1_800_000_000_500);
  t('controle: reenvio repetido do Cockpit é descartado (1 aceito, depois 0)', a === 1 && b === 0, a + '/' + b);
}
// controle: ponto do iPhone (fonte única = RaceBox, Flávio 27/10) → nada entra
{
  P1TV.reiniciar(); P1TV.conexao('online');
  const r = correr(P1TV, [100], { fonte: 'iphone-gps' });
  const q = JSON.parse(P1TV.quadro(r.fim));
  t('controle: pontos do iPhone são descartados (0 aceitos, 0 voltas, aguardando o carro)',
    r.aceitos === 0 && q.nVoltas === 0 && q.selo.codigo === 'aguardando', r.aceitos + ' · ' + q.nVoltas + ' · ' + q.selo.codigo);
}
// controle: mensagem que não é JSON não derruba o cérebro
t('controle: mensagem estragada → 0 pontos, sem exceção', P1TV.gps('{nao é json', 1) === 0);

// ── 4. Aba «Freadas» (obra 04/11/2026): gravação REAL de 31/10 11h19 entrando PELO CANAL ─────────────────────────
// A régua é a conta do computador (web/volta/freadas.html = montarPaginaVolta → analisarFreadas) feita DIRETO das
// linhas da gravação; o app recebe os MESMOS fixes como mensagens 'gps' do Cockpit (topo + lote, chaves do
// MainWindow.Live.cs) e tem de devolver o mesmo ponto de freada, distância, G e tempo, curva por curva e volta a volta.
{
  const ARQ = join(AQUI, '../../../web/command-box/fixtures/volta-sozinha-2026-10-31/sessao-2026-10-31T14-19-34-408.json.gz');
  const partes = JSON.parse(gunzipSync(readFileSync(ARQ)).toString('utf8'));
  // leitura do formato do arquivo {parte, amostras[]} (parte 0 = cabeçalho), como amostrasDasPartes de volta-sozinha.js
  const linhas = [];
  for (const r of [...partes].sort((a, b) => a.parte - b.parte)) {
    if (!r || r.parte === 0) continue;
    const a = typeof r.amostras === 'string' ? JSON.parse(r.amostras) : r.amostras;
    if (Array.isArray(a)) linhas.push(...a);
  }
  if (linhas.every((x) => x && Number.isFinite(x.Seq))) linhas.sort((a, b) => a.Seq - b.Seq);
  const direto = analisarFreadas(montarPaginaVolta(linhas));

  // os fixes no formato do canal ao vivo, em ordem de tempo, em lotes de 5 (≈ 200 ms a 25 Hz).
  // 07/11 (junção do item 3, relógio do GPS): desde o item 3 o notebook manda no canal a hora do PRÓPRIO GPS
  // (MainWindow.Live.cs: tWall = f.TWallMs, relógio corrigido) e a conta do computador também lê a hora do GPS
  // (horaDaLinha). O arquivo de 31/10 é da época antiga (TWall = escrita no disco do Windows): o canal simulado
  // leva a hora do GPS da linha, como o notebook de hoje mandaria.
  const rel = relogioDaGravacao(linhas);
  const canal = linhas.filter((l) => (l.Tipo ?? l.tipo) === 'gps' && l.Dados).map((l) => ({
    lat: l.Dados.lat, lng: l.Dados.lon ?? l.Dados.lng, kmh: l.Dados.kmh, fix: l.Dados.fix, accM: l.Dados.hacc,
    tWall: horaDaLinha(l, rel), source: 'racebox', gLong: l.Dados.gLong, gLat: l.Dados.gLat, zeroOk: l.Dados.zeroOk === true,
  })).filter((p) => Number.isFinite(p.lat) && Number.isFinite(p.lng) && Number.isFinite(p.tWall))
    .sort((a, b) => a.tWall - b.tWall);
  function alimentar(pts, mexe = (p) => p) {
    P1TV.reiniciar(); P1TV.conexao('online');
    let ultimo = 0, aceitos = 0;
    for (let i = 0; i < pts.length; i += 5) {
      const bl = pts.slice(i, i + 5).map(mexe), topo = bl[bl.length - 1];
      ultimo = topo.tWall;
      aceitos += P1TV.gps(JSON.stringify({ ...topo, lote: bl.slice(0, -1) }), ultimo + 300);
    }
    return { aceitos, fim: ultimo + 300 };
  }

  const vazio = (P1TV.reiniciar(), JSON.parse(P1TV.freadas(1)));
  t('controle: antes de fechar volta → «nenhuma volta fechada», sem curvas', !vazio.ok && vazio.curvas.length === 0, JSON.stringify(vazio).slice(0, 120));

  const r = alimentar(canal);
  const tv = JSON.parse(P1TV.freadas(r.fim));
  t('gravação de 31/10 entrou pelo canal (≥ 90% dos fixes aceitos)', r.aceitos >= canal.length * 0.9, r.aceitos + '/' + canal.length);
  t('régua ligada: a conta direta acha 4 voltas e 7 curvas com freada medida', direto.ok && direto.voltas.length === 4
    && direto.curvas.length === 7 && direto.curvas.every((c) => c.passagens.some((p) => p.freou)),
    direto.voltas.length + ' voltas · ' + direto.curvas.length + ' curvas');
  t('mesmas voltas e tempos que o computador', tv.ok && tv.voltas.length === direto.voltas.length
    && tv.voltas.every((v, i) => v.n === direto.voltas[i].n && perto(v.tempoS, direto.voltas[i].tempoS, 0.001)),
    JSON.stringify(tv.voltas.map((v) => v.tempoS)) + ' × ' + JSON.stringify(direto.voltas.map((v) => v.tempoS)));
  t('mesma volta de referência (a mais rápida válida)', tv.ref && direto.ref && tv.ref.n === direto.ref.n, JSON.stringify(tv.ref));
  let iguais = 0, total = 0; const dif = [];
  direto.curvas.forEach((c, ci) => c.passagens.forEach((p, pi) => {
    total++;
    const q = tv.curvas[ci] && tv.curvas[ci].nome === c.nome ? tv.curvas[ci].passagens[pi] : null;
    const ok = q && q.freou === p.freou && (!p.freou || (perto(q.pisou.m, p.inicio.m, 0.01) && perto(q.distM, p.distanciaFrenagemM, 0.01)
      && perto(q.picoG, p.picoG, 0.001) && perto(q.soltou.m, p.fim.m, 0.01))) && (p.tempoS == null || perto(q.tempoS, p.tempoS, 0.001));
    if (ok) iguais++; else dif.push(c.nome + ' V' + p.volta);
  }));
  t('freada curva × volta igual à do computador (onde pisou, onde soltou, distância, pico G, tempo)', iguais === total && total === 28,
    iguais + '/' + total + ' · ' + dif.slice(0, 4).join(', '));
  const comPonto = tv.curvas.every((c) => c.passagens.every((p) => !p.freou || (p.pisou.x != null && p.soltou.x != null)));
  t('cada freada traz o lugar no mapa (x,y de onde pisou e soltou)', comPonto);
  // controle: o recálculo só acontece quando fecha volta — a mesma chamada sem volta nova devolve o mesmo resultado
  t('pedir de novo sem volta nova devolve o mesmo resultado', P1TV.freadas(r.fim + 1000) === JSON.stringify(tv));
  // controle: G sem o zero do box (zeroOk false) → a freada NÃO pode sair medida (régua que vê o G de verdade)
  alimentar(canal, (p) => ({ ...p, zeroOk: false }));
  const semZero = JSON.parse(P1TV.freadas(r.fim));
  t('controle: sem o zero do box → nenhuma freada medida, com motivo', semZero.voltas.length === 4
    && semZero.curvas.every((c) => c.passagens.every((p) => !p.freou && !!p.motivo)),
    JSON.stringify(semZero.curvas[0] && semZero.curvas[0].passagens[0]));
  // controle: reiniciar zera a aba
  P1TV.reiniciar();
  t('controle: reiniciar zera as freadas', JSON.parse(P1TV.freadas(r.fim)).voltas.length === 0);

  // ── 5. VISÕES da TV (07/11/2026): lista dos botões, MOTOR e SUSPENSÃO pelo pacote = módulo da TV do navegador ──
  // Régua = cerebro-tv-visoes.js rodando DIRETO da fonte (fora do pacote), sobre um cérebro alimentado com os mesmos
  // pontos; o app tem de devolver o mesmo pacote. Os fixes agora levam gVert e giroZ, como o notebook publica
  // (MainWindow.Live.cs) e o emissor de teste manda.
  t('visões = as da TV do navegador, na ordem dos botões', P1TV.visoes() === JSON.stringify(VISOES)
    && JSON.parse(P1TV.visoes()).map((v) => v.id).join() === 'geral,frenagem,ponto,motor,suspensao,equipamentos,cambio', P1TV.visoes());
  // 26/11 (Câmbio): a marca da coluna do piloto chega ao app (o Swift decide a coluna por ela, não por lista à mão)
  t('visões: a marca comPiloto chega ao app (Vision e Câmbio)', JSON.parse(P1TV.visoes()).filter((v) => v.comPiloto).map((v) => v.id).join() === 'motor,cambio');
  const comG = linhas.filter((l) => (l.Tipo ?? l.tipo) === 'gps' && l.Dados).map((l) => ({
    lat: l.Dados.lat, lng: l.Dados.lon ?? l.Dados.lng, kmh: l.Dados.kmh, fix: l.Dados.fix, accM: l.Dados.hacc,
    tWall: l.TWall, source: 'racebox', gLong: l.Dados.gLong, gLat: l.Dados.gLat, zeroOk: l.Dados.zeroOk === true,
    ...(Number.isFinite(l.Dados.gVert) ? { gVert: l.Dados.gVert } : {}), ...(Number.isFinite(l.Dados.giroZ) ? { giroZ: l.Dados.giroZ } : {}),
  })).filter((p) => Number.isFinite(p.lat) && Number.isFinite(p.lng) && Number.isFinite(p.tWall))
    .sort((a, b) => a.tWall - b.tWall);
  t('régua ligada: a gravação de 31/10 traz G vertical e giro', comG.filter((p) => p.gVert != null).length > 10000
    && comG.filter((p) => p.giroZ != null).length > 10000, comG.filter((p) => p.gVert != null).length + ' com gVert');
  const rg = alimentar(comG);
  const direto5 = criarCerebroGpsTv({ guardarVoltas: true, guardarPontos: true });
  for (const p of comG) direto5.feedGps(p);
  const susp = JSON.parse(P1TV.suspensao(rg.fim));
  const suspDireto = pacoteSuspensao(direto5.snapshot(rg.fim));
  t('SUSPENSÃO: pacote do app = módulo da TV do navegador (pancadas, por volta, lugares, traseira)',
    JSON.stringify(susp) === JSON.stringify(suspDireto),
    susp.pancadas.total + ' × ' + suspDireto.pancadas.total + ' pancadas · ' + susp.pancadas.lugares.length + ' lugares');
  t('SUSPENSÃO: com G vertical, conta pancadas nas 4 voltas e mostra os lugares que se repetem',
    susp.pancadas.temGVert && susp.pancadas.total > 0 && susp.pancadas.porVolta.length === 4
      && susp.pancadas.porVolta.every((v) => v.pancadas > 0) && susp.pancadas.lugares.length > 0 && susp.traseira.temGiro,
    JSON.stringify(susp.pancadas.porVolta.map((v) => v.pancadas)));
  // FRENAGEM POR TRECHO (09/11/2026, aba refeita do zero com a comissão de frenagem): régua = a casa da TV do navegador
  // (criarFrenagemDaSessao) DIRETO da fonte sobre direto5; o app devolve {versao, pacote?} e o pacote só vem quando a versão
  // que o Swift já tem é outra (o pacote é grande: séries de velocidade e G por volta e por trecho).
  const frDireto = criarFrenagemDaSessao().ler(direto5, direto5.snapshot(rg.fim));
  const fr1 = JSON.parse(P1TV.frenagem(rg.fim, null));
  t('régua ligada: a casa da TV do navegador acha as 4 voltas e trechos de freada com G',
    frDireto.ok && frDireto.temG && frDireto.voltas.length === 4 && frDireto.trechos.length > 0,
    frDireto.ok + ' · ' + frDireto.voltas.length + ' voltas · ' + frDireto.trechos.length + ' trechos');
  t('FRENAGEM: pacote do app = casa da TV do navegador (trechos, voltas, séries, fases)',
    fr1.pacote && JSON.stringify(fr1.pacote) === JSON.stringify(frDireto),
    (fr1.pacote ? JSON.stringify(fr1.pacote).length : 'sem pacote') + ' × ' + JSON.stringify(frDireto).length + ' bytes');
  const fr2 = JSON.parse(P1TV.frenagem(rg.fim + 500, fr1.versao));
  t('FRENAGEM: nada mudou e o Swift já tem a versão → só a versão, sem pacote', fr2.versao === fr1.versao && fr2.pacote === undefined, JSON.stringify(fr2).slice(0, 80));
  const fr3 = JSON.parse(P1TV.frenagem(rg.fim + 500, fr1.versao - 1));
  t('controle: versão diferente da que o Swift tem → o pacote vem de novo', fr3.versao === fr1.versao && !!fr3.pacote
    && JSON.stringify(fr3.pacote) === JSON.stringify(frDireto));
  // controle: a régua enxerga diferença — um cérebro com só 3 voltas dá outro pacote
  const direto3 = criarCerebroGpsTv({ guardarVoltas: true, guardarPontos: true });
  const corte = comG.length - Math.floor(comG.length / 5);
  for (const p of comG.slice(0, corte)) direto3.feedGps(p);
  const fr3v = criarFrenagemDaSessao().ler(direto3, direto3.snapshot(comG[corte - 1].tWall + 300));
  t('controle: menos voltas → pacote diferente (régua não é verde por cegueira)', JSON.stringify(fr3v) !== JSON.stringify(fr1.pacote),
    fr3v.voltas.length + ' voltas');
  // PONTO IDEAL (09/11 ~22h30, painel p1fast-frenagem-grafico-unico-2232): régua = a casa da TV do navegador
  // (criarPontoIdealDaSessao sobre criarFrenagemDaSessao) DIRETO da fonte sobre direto5; mesma regra de versão da Frenagem.
  const piDireto = criarPontoIdealDaSessao(criarFrenagemDaSessao()).ler(direto5, direto5.snapshot(rg.fim));
  const pi1 = JSON.parse(P1TV.ponto(rg.fim, null));
  t('régua ligada: a casa da TV do navegador mede o custo em todas as curvas da Frenagem',
    piDireto.ok && piDireto.trechos.length === frDireto.trechos.length && piDireto.trechos.every((x) => x.melhor && x.melhor.totalS > 0),
    piDireto.ok + ' · ' + piDireto.trechos.length + ' curvas');
  t('PONTO IDEAL: pacote do app = casa da TV do navegador (custo, prioridade, tendência, mapa, compromisso)',
    pi1.pacote && JSON.stringify(pi1.pacote) === JSON.stringify(piDireto),
    (pi1.pacote ? JSON.stringify(pi1.pacote).length : 'sem pacote') + ' × ' + JSON.stringify(piDireto).length + ' bytes');
  const pi2 = JSON.parse(P1TV.ponto(rg.fim + 500, pi1.versao));
  t('PONTO IDEAL: nada mudou e o Swift já tem a versão → só a versão, sem pacote', pi2.versao === pi1.versao && pi2.pacote === undefined);
  t('controle: versão do ponto ≠ versão da frenagem (contador único, o Swift nunca confunde as duas)', pi1.versao !== fr1.versao);
  const pi3v = criarPontoIdealDaSessao(criarFrenagemDaSessao()).ler(direto3, direto3.snapshot(comG[corte - 1].tWall + 300));
  t('controle: menos voltas → pacote do ponto diferente', JSON.stringify(pi3v) !== JSON.stringify(pi1.pacote));
  // TELA ÚNICA (11/11): a resposta do ponto leva a CURVA INTEIRA = curvaInteiraDoPacote(página, Frenagem, Ponto ideal) da
  // fonte, como a TV do navegador monta (mockup, htmlPontoIdeal) — régua direto da fonte sobre direto5
  { const frC = criarFrenagemDaSessao(), snapC = direto5.snapshot(rg.fim), piC = criarPontoIdealDaSessao(frC).ler(direto5, snapC);
    const ciDireto = curvaInteiraDoPacote(frC.pagina(), frC.ler(direto5, snapC), piC);
    t('régua ligada: a Curva inteira da fonte tem curvas com a freada desenhável',
      ciDireto && ciDireto.ok && ciDireto.trechos.length === piDireto.trechos.length && ciDireto.trechos.some((x) => x.ok && x.freada),
      ciDireto && (ciDireto.ok + ' · ' + ciDireto.trechos.length + ' curvas'));
    t('CURVA INTEIRA: a do app = a da TV do navegador (mesma página, mesma Frenagem, mesmo Ponto ideal)',
      pi1.curva && JSON.stringify(pi1.curva) === JSON.stringify(ciDireto),
      (pi1.curva ? JSON.stringify(pi1.curva).length : 'sem curva') + ' × ' + JSON.stringify(ciDireto).length + ' bytes');
    t('CURVA INTEIRA: versão já vista → não vem de novo', pi2.curva === undefined);
    const frC3 = criarFrenagemDaSessao(), snap3 = direto3.snapshot(comG[corte - 1].tWall + 300);
    const FR3 = frC3.ler(direto3, snap3), ci3 = curvaInteiraDoPacote(frC3.pagina(), FR3, criarPontoIdealDaSessao(frC3).ler(direto3, snap3));
    t('controle: menos voltas → Curva inteira diferente', JSON.stringify(ci3) !== JSON.stringify(pi1.curva));
    // PLAY (11/11): a resposta do ponto leva o PLAY de cada curva = playDoTrecho(página, trecho) da fonte, sobre a MESMA página
    // e a MESMA Curva inteira (a TV do navegador passa as duas a botaoPlay) — régua direto da fonte, na ordem de C.trechos
    const playDireto = ciDireto ? ciDireto.trechos.map((x) => playDoTrecho(frC.pagina(), x)) : null;
    t('régua ligada: o PLAY da fonte tem curvas que tocam (janela e as passagens leitura a leitura)',
      playDireto && playDireto.some((x) => x.ok && x.passagens.length && x.passagens[0].pts.length > 10),
      playDireto && playDireto.map((x) => (x.ok ? x.passagens.length : x.motivo)).join(' · '));
    t('PLAY: o do app = o da TV do navegador (mesma página, mesma Curva inteira, curva por curva)',
      Array.isArray(pi1.play) && JSON.stringify(pi1.play) === JSON.stringify(playDireto),
      (pi1.play ? JSON.stringify(pi1.play).length : 'sem play') + ' × ' + JSON.stringify(playDireto).length + ' bytes');
    t('PLAY: versão já vista → não vem de novo', pi2.play === undefined);
    const play3 = ci3 ? ci3.trechos.map((x) => playDoTrecho(frC3.pagina(), x)) : null;
    t('controle: menos voltas → PLAY diferente', JSON.stringify(play3) !== JSON.stringify(pi1.play));
    // STINT LONGO (12/11, painel p1fast-50-voltas-0219): a porta curvaComVolta responde sobre a Curva inteira da versão entregue.
    // Esta sessão tem poucas voltas (todas já comparadas na freada) → «mesma»; a volta antiga ENTRANDO na freada com 50 voltas
    // é provada em tests/node-smoke-tv-frenagem-50-voltas.mjs (a mesma curvaComVolta que esta porta chama).
    const uV = ciDireto.trechos.find((x) => x.ok && x.freada).freada.passagens.slice(-1)[0].volta;
    const cv = JSON.parse(P1TV.curvaComVolta(uV));
    t('CURVA COM VOLTA: a porta existe e responde na versão do ponto; volta já comparada → «mesma» (nada a trocar)',
      cv.versao === pi1.versao && cv.volta === uV && cv.mesma === true && cv.curva === undefined, JSON.stringify(cv).slice(0, 100));
    const cvx = JSON.parse(P1TV.curvaComVolta(9999));
    t('controle: volta que não existe → «mesma», sem curva (a tela segue com a que tem)', cvx.mesma === true && cvx.curva === undefined); }
  const motor0 = JSON.parse(P1TV.motor(rg.fim));
  const motorDireto = pacoteMotor(direto5.snapshot(rg.fim), criarLeitorMotor().estado(), rg.fim);
  t('MOTOR sem amostra: pacote do app = módulo da TV do navegador, sem número nenhum nos canais',
    JSON.stringify(motor0) === JSON.stringify(motorDireto) && !motor0.temFonte && !!motor0.semFonteTexto
      && motor0.canais.every((c) => c.valor == null), motor0.amostras + ' amostras');
  t('MOTOR: trocas de marcha prováveis por volta (pelo G)', motor0.trocas.porVolta.length === 4 && motor0.trocas.total > 0,
    JSON.stringify(motor0.trocas.porVolta.map((v) => v.trocas)));
  t('MOTOR: amostra do canal entra e aparece no canal certo', P1TV.amostra(JSON.stringify({ source: 'fueltech', rpm: 6100, waterTempC: 91 }), rg.fim)
    === true && (() => { const m = JSON.parse(P1TV.motor(rg.fim + 1500)); const c = (k) => m.canais.find((x) => x.chave === k);
      return m.temFonte && m.amostras === 1 && m.fonte === 'fueltech' && c('rpm').valor === 6100 && c('waterTempC').valor === 91
        && c('lambda').valor == null && m.ultimaHaS === 1.5; })());
  t('controle: amostra sem canal do motor e amostra estragada não contam', P1TV.amostra('{"source":"x"}', 1) === false
    && P1TV.amostra('{nao é json', 1) === false && JSON.parse(P1TV.motor(rg.fim)).amostras === 1);
  // CÂMBIO (26/11): a porta do app = pacoteCambio da fonte (cerebro-tv-visoes.js + cambio-reducoes.js); a amostra que entrou acima
  // (rotação sem marcha) já está no leitor do câmbio do app → a régua passa a MESMA amostra num leitor direto
  { const lc = criarLeitorCambio(); lc.amostra({ source: 'fueltech', rpm: 6100, waterTempC: 91 }, rg.fim, null);
    const cb0 = JSON.parse(P1TV.cambio(rg.fim + 1500));
    const cbDireto = pacoteCambio(direto5.snapshot(rg.fim + 1500), lc.estado(rg.fim + 1500), (() => { const lm = criarLeitorMotor(); lm.amostra({ source: 'fueltech', rpm: 6100, waterTempC: 91 }, rg.fim); return lm.estado(); })(), rg.fim + 1500);
    t('CÂMBIO: pacote do app = módulo da TV do navegador (rotação sem marcha: o aviso, nenhuma redução)',
      JSON.stringify(cb0) === JSON.stringify(cbDireto) && cb0.temFonte && !cb0.temMarcha && !!cb0.semMarchaTexto && cb0.contagem.total === 0,
      JSON.stringify(cb0).length + ' × ' + JSON.stringify(cbDireto).length + ' bytes');
    P1TV.amostra(JSON.stringify({ source: 'fueltech', rpm: 6000, marcha: 4 }), rg.fim + 2000);
    P1TV.amostra(JSON.stringify({ source: 'fueltech', rpm: 6900, marcha: 3 }), rg.fim + 2200);
    const cb1 = JSON.parse(P1TV.cambio(rg.fim + 3200));
    // regra das cores de 26/11 ~22h55: verde de 85% do limite até o limite — 6.900 = 96% do limite de 7.200 é VERDE
    t('CÂMBIO: a redução que entra pelo canal sai pronta (4ª → 3ª, pico 6.900, verde = 96%)', cb1.contagem.total === 1 && cb1.ultima
      && cb1.ultima.marchaTexto === '4ª → 3ª' && cb1.ultima.picoTexto === '6.900' && cb1.ultima.cor === 'verde' && cb1.ultima.pctTexto === '96%', JSON.stringify(cb1.ultima));
    // e a barra do envelope que o app desenha sai pela regra nova: amarelo · verde · vermelho, achados pela cor
    t('CÂMBIO: envelope do app = amarelo abaixo de 6.120 · verde 6.120 a 7.200 · vermelho acima de 7.200', cb1.envelope.faixas.map((f) => f.cor).join(',') === 'amarelo,verde,vermelho'
      && cb1.envelope.porCor.verde === '6.120 a 7.200' && cb1.envelope.porCor.amarelo === 'abaixo de 6.120' && cb1.envelope.porCor.vermelho === 'acima de 7.200', JSON.stringify(cb1.envelope.porCor)); }
  // controle: sem gVert no canal → a SUSPENSÃO diz que não tem pancada (régua que vê o G vertical de verdade)
  alimentar(canal);
  const semG = JSON.parse(P1TV.suspensao(r.fim));
  t('controle: canal sem G vertical → suspensão sem pancada, com o aviso', !semG.pancadas.temGVert && semG.pancadas.total === 0
    && semG.pancadas.lugares.length === 0 && !semG.traseira.temGiro);
  P1TV.reiniciar();
  t('controle: reiniciar zera o motor', JSON.parse(P1TV.motor(1)).amostras === 0);
  t('controle: reiniciar zera o câmbio', JSON.parse(P1TV.cambio(1)).amostras === 0 && JSON.parse(P1TV.cambio(1)).contagem.total === 0);
  { const z = JSON.parse(P1TV.frenagem(1, null));
    t('controle: reiniciar zera a frenagem (versão nova, «nenhuma volta fechada»)', z.pacote && z.pacote.ok === false
      && z.pacote.voltas.length === 0 && z.pacote.motivo === 'nenhuma volta fechada', JSON.stringify(z).slice(0, 120));
    const zp = JSON.parse(P1TV.ponto(1, pi1.versao));
    t('controle: reiniciar zera o ponto ideal (pacote vem, sem curva, com o motivo)', zp.versao !== pi1.versao && zp.pacote
      && zp.pacote.ok === false && zp.pacote.trechos.length === 0 && zp.pacote.motivo === 'nenhuma volta fechada', JSON.stringify(zp).slice(0, 120));
    // conserto 09/11: o Swift ainda segura a versão da sessão ANTERIOR (fr1.versao) — depois de reiniciar o pacote novo
    // TEM de vir (antes do conserto a versão voltava a 1 e, se coincidisse, o Swift ficava com o pacote velho)
    P1TV.reiniciar();
    const zv = JSON.parse(P1TV.frenagem(1, fr1.versao));
    t('FRENAGEM: reiniciar com o Swift segurando a versão antiga → versão inédita e o pacote vem', zv.versao > fr1.versao
      && zv.versao !== z.versao && !!zv.pacote && zv.pacote.motivo === 'nenhuma volta fechada', JSON.stringify(zv).slice(0, 120));
    t('controle: versões só crescem (sessão nova nunca repete versão de sessão antiga)', zv.versao > z.versao && z.versao > fr1.versao,
      fr1.versao + ' → ' + z.versao + ' → ' + zv.versao); }

  // ── 6. VISÃO GERAL (07/11/2026, Flávio: «no apple tv tem de ser igual a esta tela» — a TV do navegador) ─────────────
  // Régua = o que a TV do navegador pinta: criarCerebroTvBlocosGps().pacote(snapshot, {plano}) (mockup ~8871), rodando
  // DIRETO da fonte sobre um cérebro alimentado com os mesmos pontos. O app é lido a cada mensagem (≈ 5 Hz, mais que os
  // 4 Hz do ModeloTV): a casa dele guarda conta de uma leitura para a outra e não pode desviar da casa nova da régua.
  P1TV.reiniciar(); P1TV.conexao('online');
  const direto6 = criarCerebroGpsTv({ guardarVoltas: true, guardarPontos: true });
  const pontos6 = [];
  let fim6 = 0, iguais6 = 0, conferidos6 = 0, primeiraDif = null, nMsg = 0, meio = null;
  const conferir = new Set([200, 700, 1300, 1900, 2500, 3100]);   // mensagens: no meio de voltas diferentes
  for (let i = 0; i < comG.length; i += 5) {
    const bl = comG.slice(i, i + 5), topo = bl[bl.length - 1];
    fim6 = topo.tWall + 300; nMsg++;
    P1TV.gps(JSON.stringify({ ...topo, lote: bl.slice(0, -1) }), fim6);
    for (const p of bl) direto6.feedGps(p);
    const doApp = P1TV.blocos(fim6);
    if (conferir.has(nMsg)) {
      conferidos6++;
      const daRegua = JSON.stringify(criarCerebroTvBlocosGps().pacote(direto6.snapshot(fim6), { plano: undefined }));
      if (doApp === daRegua) iguais6++; else if (!primeiraDif) primeiraDif = nMsg;
      // no meio de uma volta (msg 1300): o rastro da volta em curso, do app e do cérebro da régua, para a fase do G
      if (nMsg === 1300) meio = { q: JSON.parse(P1TV.quadro(fim6)), regua: JSON.parse(JSON.stringify(direto6.snapshot(fim6).mapa.volta)) };   // cópia: o array do cérebro é vivo
    }
  }
  const bApp = JSON.parse(P1TV.blocos(fim6));
  const bRegua = criarCerebroTvBlocosGps().pacote(direto6.snapshot(fim6), { plano: undefined });
  t('VISÃO GERAL: pacote dos blocos do app = o da TV do navegador no fim da gravação de 31/10',
    JSON.stringify(bApp) === JSON.stringify(bRegua), Object.keys(bApp).join(','));
  t('VISÃO GERAL: igual também no meio de voltas diferentes, com o app lido a cada mensagem',
    conferidos6 === conferir.size && iguais6 === conferidos6, iguais6 + '/' + conferidos6 + (primeiraDif ? ' · 1ª diferença na msg ' + primeiraDif : ''));
  t('régua ligada: o pacote traz quadro das 7 curvas, faixa, posição, nuvem G, tempo pela força G e as 4 voltas do stint',
    bApp.quadro && bApp.quadro.curvas.length === 7 && bApp.faixa && bApp.posicao && bApp.nuvemG && bApp.tempoG
      && bApp.stint.voltas.length === 4 && bApp.plano === null,
    JSON.stringify({ curvas: bApp.quadro && bApp.quadro.curvas.length, voltas: bApp.stint.voltas.length, plano: bApp.plano }));
  // NUVEM DE G (07/11): cada campo que o app lê da nuvem (struct NuvemG do Cerebro.swift, lida da FONTE) existe no pacote —
  // campo que não vem o Swift decodifica nil calado e a tela some sem erro
  {
    const sw = readFileSync(join(AQUI, '..', 'Sources', 'Cerebro.swift'), 'utf8');
    const corpo = (sw.match(/struct NuvemG: Decodable \{([\s\S]*?)\n    \}/) || [])[1] || '';
    const campos = [...corpo.replace(/struct \w+: Decodable \{[^}]*\}/g, '').matchAll(/let (\w+):/g)].map((m) => m[1]);
    const falta = campos.filter((c) => !(c in bApp.nuvemG));
    t('app: cada campo da NuvemG do Swift existe no pacote da nuvem (inclui fantasma, motivo e rótulo)',
      campos.length >= 8 && falta.length === 0 && ['ghost', 'semFantasma', 'rotulo'].every((c) => campos.includes(c)), JSON.stringify({ campos, falta }));
    const tela = readFileSync(join(AQUI, '..', 'Sources', 'TelaGeral.swift'), 'utf8');
    // TELA_GERAL=<arquivo> troca a tela lida (controle com a versão antiga); os comentários saem antes de procurar (só conta código)
    const telaLida = process.env.TELA_GERAL ? readFileSync(process.env.TELA_GERAL, 'utf8') : tela;
    const nf = ((telaLida.match(/struct NuvemForcaG: View \{[\s\S]*?\n\}/) || [''])[0]).replace(/\/\/[^\n]*/g, '');
    // Flávio 07/11 ~11h20: saem da nuvem o título «FORÇA G», o rótulo do trecho e a legenda do fantasma (igual à TV do navegador)
    const sobra = ['"FORÇA G"', 'rotulo', 'semFantasma', 'fantasma = ', 'sem fantasma', 'sem G do RaceBox'].filter((x) => nf.includes(x));
    t('app: a nuvem não desenha rastro, pinta o fantasma e NÃO escreve «FORÇA G», rótulo do trecho nem legenda do fantasma',
      nf.length > 500 && !/rastro/.test(nf) && /n\?\.ghost/.test(nf) && /"ACEL"/.test(nf) && /"FREIO"/.test(nf) && sobra.length === 0,
      JSON.stringify({ tamanho: nf.length, sobra }));
  }
  // controle: a mesma casa sobre um cérebro SEM voltas guardadas → outro pacote (a comparação enxerga diferença)
  const semVoltas = criarCerebroGpsTv({ guardarVoltas: false });
  for (const p of comG) semVoltas.feedGps(p);
  t('controle: cérebro sem voltas guardadas → pacote diferente do app',
    JSON.stringify(criarCerebroTvBlocosGps().pacote(semVoltas.snapshot(fim6), { plano: undefined })) !== JSON.stringify(bApp));
  t('posição: P1TV.posicao = o bloco posição do mesmo pacote', P1TV.posicao(fim6) === JSON.stringify(bApp.posicao));

  // rastro com a FASE do G: o navegador pinta corPonto(p) = p.fase ? COR[fase] : corKmh — o app recebe o número da fase
  const qG = meio.q, rastroRegua = meio.regua;   // no meio de uma volta (no fim da gravação o carro já está entrando no box)
  const FN = { freio: 1, acel: 2, embalo: 3 };
  t('rastro: fase de cada ponto = a do cérebro (1 freio · 2 acel · 3 embalo · 0 sem G)',
    qG.rastro.length === rastroRegua.length && qG.rastro.every((p, k) => p[3] === (FN[rastroRegua[k].fase] || 0)),
    qG.rastro.length + ' × ' + rastroRegua.length);
  t('régua ligada: com G e zero do box, o rastro tem freio, aceleração e embalo',
    [1, 2, 3].every((f) => qG.rastro.some((p) => p[3] === f)), JSON.stringify([1, 2, 3].map((f) => qG.rastro.filter((p) => p[3] === f).length)));

  // mapa: curvas (entrada, ápice, saída) com a do trecho em curso, trocas e traseira — o que o navegador põe na pista
  const mp = JSON.parse(P1TV.mapa(fim6)), sR = direto6.snapshot(fim6);
  const curvasR = sR.trechos.lista.filter((x) => x.tipo === 'curva');
  t('mapa: as 7 curvas do cadastro com entrada, ápice e saída (no espaço do desenho)',
    mp.curvas.length === 7 && mp.curvas.every((c, k) => c.i === curvasR[k].i && c.entrada.x === curvasR[k].entrada.x
      && c.saida.y === curvasR[k].saida.y && c.apice && c.apice.x === curvasR[k].apice.x), mp.curvas.length);
  // 07/11: a curva pode ter mais de um ápice (marcados à mão no editor) — o app recebe TODOS, na ordem do cérebro
  t('mapa: cada curva leva todos os ápices do cérebro (lista apices)',
    mp.curvas.every((c, k) => Array.isArray(c.apices) && c.apices.length >= 1
      && JSON.stringify(c.apices) === JSON.stringify(curvasR[k].apices.map((a) => ({ x: a.x, y: a.y })))), JSON.stringify(mp.curvas.map((c) => c.apices && c.apices.length)));
  t('mapa: trecho em curso = o do cérebro', mp.trechoAtual === sR.voltaAtual.trechoAtual, mp.trechoAtual);
  t('mapa: trocas da volta e da última = as do cérebro', JSON.stringify(mp.trocas.volta) === JSON.stringify(sR.trocas.volta.map((p) => ({ x: p.x, y: p.y })))
    && JSON.stringify(mp.trocas.ultima) === JSON.stringify(sR.trocas.ultima.map((p) => ({ x: p.x, y: p.y }))) && mp.trocas.ultima.length > 0,
    mp.trocas.volta.length + ' / ' + mp.trocas.ultima.length);
  t('mapa: com giro no canal, traseira = a do cérebro', sR.traseira.temGiro
    && JSON.stringify(mp.traseira.ultima) === JSON.stringify(sR.traseira.ultima.map((p) => ({ x: p.x, y: p.y }))),
    mp.traseira.volta.length + ' / ' + mp.traseira.ultima.length);
  // controle: canal sem giro → nenhum triângulo da traseira (o navegador também não desenha)
  alimentar(canal);
  const mpSem = JSON.parse(P1TV.mapa(r.fim));
  t('controle: canal sem giro → mapa sem traseira', mpSem.traseira.volta.length === 0 && mpSem.traseira.ultima.length === 0
    && mpSem.curvas.length === 7);

  // PLANO DO STINT: a MESMA leitura da TV do navegador (lerUltimoPlanoStint) — o Swift faz o GET pelo `pedir` e devolve
  // a resposta por respostaPlano. Régua: a função da fonte chamada direto com um fetch falso que dá a MESMA resposta.
  const CARRO = '641a81e7-3192-4e68-8183-b8401f105574';
  const corpoPlano = JSON.stringify([{ plano_stint: { proposito: 'treino', foco: 'frenagem', voltas: 12, paradas: [{ volta: 6, motivo: 'pneu' }], tipoPneu: 'slick' },
    created_at: '2026-11-07T11:00:00Z' }]);
  const agoraIso = '2026-11-07T12:00:00Z';
  const fetchFalso = (status, corpo) => () => Promise.resolve({ ok: status >= 200 && status < 300, status, json: () => Promise.resolve(JSON.parse(corpo)) });
  const reguaPlano = await lerUltimoPlanoStint({ carroId: CARRO, fetchFn: fetchFalso(200, corpoPlano), agoraIso });
  const pedidos = [];
  const pedir = (id, url, cab) => pedidos.push({ id, url, cab: JSON.parse(cab) });
  const leu = P1TV.lerPlano(CARRO, pedir, agoraIso);
  await Promise.resolve();
  t('plano: o app pede o MESMO endereço da TV do navegador, com a chave pública', pedidos.length === 1
    && pedidos[0].url === SUPABASE_URL + '/rest/v1/envelopes_seguranca_stint?carro_id=eq.' + CARRO + '&order=created_at.desc&limit=1'
    && pedidos[0].cab.apikey === SUPABASE_ANON_KEY, pedidos[0] && pedidos[0].url);
  t('plano: resposta 200 entregue → Promise resolve com plano lido', P1TV.respostaPlano(pedidos[0].id, 200, corpoPlano) === true && (await leu) === true);
  t('plano: o plano lido = o da leitura da fonte', P1TV.planoLido() === JSON.stringify(reguaPlano), P1TV.planoLido());
  const bPlano = JSON.parse(P1TV.blocos(r.fim));
  t('plano: o pacote dos blocos traz o plano de hoje (foco, 12 voltas, parada na 6)', bPlano.plano && bPlano.plano.tem && bPlano.plano.deHoje
    && bPlano.plano.voltas === 12 && bPlano.plano.paradas.length === 1, JSON.stringify(bPlano.plano));
  // controle: o servidor falha (500) → a leitura não troca o último plano lido (igual ao `if(r) planoLido = r` do mockup)
  const leu500 = P1TV.lerPlano(CARRO, pedir, agoraIso);
  await Promise.resolve();
  P1TV.respostaPlano(pedidos[1].id, 500, '{"erro":"x"}');
  t('controle: resposta 500 → leitura falha e guarda o último plano', (await leu500) === false && P1TV.planoLido() === JSON.stringify(reguaPlano));
  t('controle: resposta com id que ninguém pediu é ignorada', P1TV.respostaPlano(999, 200, corpoPlano) === false);
  P1TV.reiniciar();
}

// SESSÃO NOVA (erro 5, 07/11): a TV fica ligada; o 1º ponto de um DIA DA PISTA novo recomeça cérebro, blocos, freadas e
// motor; o plano lido segue (a leitura diz «não é de hoje») (regra criarVigiaSessao do cérebro). Buraco no MESMO dia (manhã → tarde) não recomeça: a TV mede contra
// a melhor volta DO DIA (decisão do Flávio 07/11). CONTROLE: o mesmo pacote com a regra desligada tem de reprovar.
{
  const corpoPlanoSessao = JSON.stringify([{ plano_stint: { proposito: 'treino', foco: 'frenagem', voltas: 12, paradas: [], tipoPneu: 'slick' },
    created_at: '2026-10-31T11:00:00Z' }]);
  async function cenarioSessao(P) {
    const o = {};
    P.reiniciar(); P.conexao('online');
    const manha = correr(P, [100, 96, 98], { t0: Date.parse('2026-10-31T09:00:00-03:00') });
    P.amostra(JSON.stringify({ rpm: 5200, tpsPct: 80 }), manha.fim);
    o.manha = JSON.parse(P.quadro(manha.fim));
    o.sessaoManha = JSON.parse(P.sessao ? P.sessao() : 'null');
    const tarde = correr(P, [101], { t0: Date.parse('2026-10-31T15:00:00-03:00') });   // 6 h depois, mesmo dia
    o.tarde = JSON.parse(P.quadro(tarde.fim));
    o.sessaoTarde = JSON.parse(P.sessao ? P.sessao() : 'null');
    const pedidos = [];
    const leu = P.lerPlano('641a81e7-3192-4e68-8183-b8401f105574', (id, url, cab) => pedidos.push({ id }), '2026-10-31T12:00:00Z');
    await Promise.resolve();
    P.respostaPlano(pedidos[0].id, 200, corpoPlanoSessao); await leu;
    o.planoAntes = P.planoLido();
    o.motorAntes = JSON.parse(P.motor(tarde.fim)).amostras;
    const amanha = correr(P, [103], { t0: Date.parse('2026-11-01T09:00:00-03:00') });  // dia seguinte, TV ligada
    o.amanha = JSON.parse(P.quadro(amanha.fim));
    o.sessaoAmanha = JSON.parse(P.sessao ? P.sessao() : 'null');
    o.freadasAmanha = JSON.parse(P.freadas(amanha.fim)).voltas.length;
    o.motorAmanha = JSON.parse(P.motor(amanha.fim)).amostras;
    o.planoAmanha = P.planoLido();
    P.reiniciar();
    return o;
  }
  const regra = (o) => ({
    manha3: o.manha.nVoltas === 3 && o.manha.melhor && perto(o.manha.melhor.tempoS, 96, 0.5),
    tardeGuardaMelhor: o.tarde.melhor && perto(o.tarde.melhor.tempoS, 96, 0.5) && o.tarde.nVoltas >= 4 && o.sessaoTarde && o.sessaoTarde.recomecos === 0,
    amanhaRecomeca: o.amanha.nVoltas === 1 && o.amanha.melhor && perto(o.amanha.melhor.tempoS, 103, 0.5) && o.amanha.melhor.n === 1,
    sessaoDiz: !!o.sessaoAmanha && o.sessaoAmanha.dia === '2026-11-01' && o.sessaoAmanha.recomecos === 1,
    freadasDoDia: o.freadasAmanha <= 1,
    motorZera: o.motorAntes > 0 && o.motorAmanha === 0,
    planoSegue: o.planoAntes !== 'null' && o.planoAmanha === o.planoAntes,
  });
  const o = await cenarioSessao(P1TV), r = regra(o);
  t('sessão: manhã de 31/10 com 3 voltas, melhor 96 s', r.manha3, JSON.stringify(o.manha.melhor) + ' · ' + o.manha.nVoltas);
  t('sessão: tarde do MESMO dia (6 h sem dado) não recomeça — a melhor da manhã (96 s) continua', r.tardeGuardaMelhor,
    JSON.stringify(o.tarde.melhor) + ' · ' + o.tarde.nVoltas + ' · ' + JSON.stringify(o.sessaoTarde));
  t('sessão: dia seguinte com a TV ligada → recomeça; 1 volta, melhor = a de hoje (103 s, V1), nunca a de ontem', r.amanhaRecomeca,
    JSON.stringify(o.amanha.melhor) + ' · ' + o.amanha.nVoltas);
  t('sessão: o app diz o dia da sessão (2026-11-01) e que recomeçou 1 vez', r.sessaoDiz, JSON.stringify(o.sessaoAmanha));
  t('sessão: as freadas recomeçam junto (só a volta de hoje)', r.freadasDoDia, o.freadasAmanha);
  t('sessão: o motor de ontem sai (0 amostras)', r.motorZera, o.motorAntes + ' → ' + o.motorAmanha);
  t('sessão: o plano lido segue (a leitura a cada minuto é que diz «não é de hoje»)', r.planoSegue, o.planoAntes.slice(0, 40) + ' → ' + o.planoAmanha);
  // CONTROLE: a mesma fonte com a regra desligada (vigia nunca diz «sessão nova») → o dia seguinte mede contra ontem
  const semRegra = await montarPacote({ plugins: [{
    name: 'controle-sem-sessao-nova',
    setup(b) {
      b.onLoad({ filter: /cerebro-gps-tv\.js$/ }, (a) => {
        const src = readFileSync(a.path, 'utf8'), alvo = 'const nova = dia != null && d !== dia;';
        if (!src.includes(alvo)) throw new Error('controle: a linha da regra mudou — atualize o controle');
        return { contents: src.replace(alvo, 'const nova = false;'), loader: 'js' };
      });
    },
  }] });
  const oC = await cenarioSessao(abrirCerebro(semRegra.codigo).P1TV), rC = regra(oC);
  t('controle: sem a regra, o dia seguinte guarda a melhor de ONTEM (96 s) → REPROVA', !rC.amanhaRecomeca && !rC.sessaoDiz
    && oC.amanha.melhor && perto(oC.amanha.melhor.tempoS, 96, 0.5), JSON.stringify(oC.amanha.melhor) + ' · ' + oC.amanha.nVoltas);
  t('controle: sem a regra, o motor de ontem fica → REPROVA', !rC.motorZera, oC.motorAmanha);
  t('controle: sem a regra, a manhã e a tarde ficam IGUAIS (a regra só age na troca de dia)', rC.manha3 && rC.tardeGuardaMelhor);
}

console.log(`\nRESULTADO: ${ok}/${ok + fail} ${fail ? 'REPROVADO' : 'APROVADO'}`);
process.exit(fail ? 1 : 0);
