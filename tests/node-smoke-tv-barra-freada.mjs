// node-smoke-tv-barra-freada.mjs — CATRACA da barra da freada à esquerda do mapa da TV do box (app da Apple TV; pedido
// do Flávio 07/11/2026 ~18h: intensidade da freada, onde pisou e onde soltou, e a comparação com a MELHOR passagem da
// curva — metros do ápice, tamanho da freada, km/h ao pisar — só no mapa).
// Casa: web/command-box/cerebro/barra-freada.js, ligada em ios/p1fast-tv/tools/entrada-cerebro.js (mapa().barraFreada).
// Parte 1: casos sem dado (cada um com CONTROLE). Parte 2: gravação REAL de 31/10 pelo cérebro da TV — manhã com o zero
// do box (tem que achar freada, melhor passagem e diferença) × tarde sem o zero (CONTROLE: nenhuma freada).
// Parte 3: a porta do app (entrada-cerebro.js) entrega a barra no pacote do mapa.
import { readFileSync, readdirSync, existsSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import { barraDaFreada, ESCALA_BARRA_M } from '../web/command-box/cerebro/barra-freada.js';
import { FREIO_G } from '../web/command-box/cerebro/freadas-mapa.js';
import { criarCerebroGpsTv } from '../web/command-box/cerebro/cerebro-gps-tv.js';
import { amostrasDasPartes } from '../web/command-box/cerebro/volta-sozinha.js';
import { pontosDaGravacao } from '../web/command-box/cerebro/cerebro-pagina-volta.js';

let ok = 0, fail = 0;
const t = (nome, cond, extra) => { if (cond) { ok++; console.log('  ok ', nome); } else { fail++; console.log('  FAIL', nome, extra !== undefined ? JSON.stringify(extra) : ''); } };
const AQUI = dirname(fileURLToPath(import.meta.url));

// ── Parte 1: sem dado ──
{
  const b = barraDaFreada(null);
  t('sem cérebro: ok false, com motivo', b.ok === false && typeof b.motivo === 'string');
  t('sem cérebro: escala fixa de 300 m', b.escalaM === 300 && ESCALA_BARRA_M === 300);
  const semCurva = barraDaFreada({ trechos: { lista: [{ i: 1, tipo: 'reta', nome: 'R1' }] }, voltas: [] });
  t('pista sem curva cadastrada: ok false', semCurva.ok === false && /curva/.test(semCurva.motivo || ''), semCurva.motivo);
  const comCurva = barraDaFreada({ trechos: { lista: [{ i: 1, tipo: 'curva', nome: 'C1', de: 0, ate: 50, apice: { x: 0, y: 0 } }] }, voltas: [] });
  t('CONTROLE: com curva cadastrada e sem volta = ok true, curva em foco, sem melhor', comCurva.ok === true && comCurva.curva && comCurva.curva.nome === 'C1' && comCurva.melhor === null && !!comCurva.semMelhor, comCurva);
}

// ── Parte 2: gravação REAL de 31/10 ──
const FIX = join(AQUI, '../web/command-box/fixtures/volta-sozinha-2026-10-31');
const arqs = existsSync(FIX) ? readdirSync(FIX).filter((f) => f.endsWith('.json.gz')).sort() : [];
t('gravações reais de 31/10 presentes (3)', arqs.length === 3, arqs.length);
const pontosDe = (f) => pontosDaGravacao(amostrasDasPartes(JSON.parse(gunzipSync(readFileSync(join(FIX, f))).toString('utf8'))));

function rodar(arq) {
  const c = criarCerebroGpsTv({ guardarVoltas: true });
  const r = { amostras: 0, freou: 0, freando: 0, comMelhor: 0, comDif: 0, pisou: [], dist: [], kmh: [], trilhaMinG: 0,
    trilhaForaEscala: 0, curvas: new Set(), msPorBarra: 0, trilhas: [] };
  let k = 0, ms = 0;
  for (const p of pontosDe(arq)) {
    c.feedGps({ ...p, tWall: p.t }); k++;
    if (k % 25) continue;
    const t0 = performance.now();
    const b = barraDaFreada(c.snapshot());
    ms += performance.now() - t0;
    r.amostras++;
    if (!b.ok) continue;
    if (b.curva) r.curvas.add(b.curva.nome);
    const a = b.agora;
    if (a && a.ok && a.freou) {
      r.freou++;
      if (a.freando) r.freando++;
      if (a.pisouAntesM != null) r.pisou.push(a.pisouAntesM);
      if (a.distanciaM != null && !a.freando) r.dist.push(a.distanciaM);
      if (a.kmhPisou != null) r.kmh.push(a.kmhPisou);
      for (const q of a.trilha || []) { r.trilhaMinG = Math.min(r.trilhaMinG, q.g); if (q.a > b.escalaM) r.trilhaForaEscala++; }
      if (!a.freando && (a.trilha || []).length > 2) r.trilhas.push(a.trilha);
    }
    if (b.melhor && b.melhor.ok) r.comMelhor++;
    if (b.dif) r.comDif++;
  }
  r.msPorBarra = r.amostras ? ms / r.amostras : 0;
  return r;
}

if (arqs.length === 3) {
  const manha = rodar(arqs[1]);
  console.log('  manhã 31/10:', JSON.stringify({ amostras: manha.amostras, freou: manha.freou, freando: manha.freando,
    comMelhor: manha.comMelhor, comDif: manha.comDif, pisouMin: Math.min(...manha.pisou), pisouMax: Math.max(...manha.pisou),
    curvas: [...manha.curvas], msPorBarra: +manha.msPorBarra.toFixed(2) }));
  t('manhã (com o zero do box): acha freada', manha.freou > 0, manha.freou);
  t('manhã: pega o carro FREANDO ao vivo em algum momento', manha.freando > 0, manha.freando);
  t('manhã: melhor passagem aparece (depois da 1ª volta válida)', manha.comMelhor > 0, manha.comMelhor);
  t('manhã: diferença agora × melhor calculada', manha.comDif > 0, manha.comDif);
  t('manhã: pisou sempre entre 0 e 300 m antes do ápice (calibração 31/10: 114 a 277,5 m)',
    manha.pisou.length > 0 && manha.pisou.every((m) => m >= 0 && m <= ESCALA_BARRA_M), [Math.min(...manha.pisou), Math.max(...manha.pisou)]);
  t('manhã: tamanho da freada positivo e menor que a escala', manha.dist.length > 0 && manha.dist.every((m) => m > 0 && m <= ESCALA_BARRA_M), [Math.min(...manha.dist), Math.max(...manha.dist)]);
  t('manhã: km/h ao pisar plausível (40 a 200)', manha.kmh.length > 0 && manha.kmh.every((v) => v >= 40 && v <= 200), [Math.min(...manha.kmh), Math.max(...manha.kmh)]);
  t('manhã: a intensidade chega à régua de freio (≤ ' + FREIO_G + ' G)', manha.trilhaMinG <= FREIO_G, manha.trilhaMinG);
  t('manhã: nenhum pedaço da trilha acima do alto da barra', manha.trilhaForaEscala === 0, manha.trilhaForaEscala);
  t('manhã: mais de uma curva entra em foco ao longo da sessão', manha.curvas.size > 1, [...manha.curvas]);
  t('manhã: conta leve (< 5 ms por barra; a TV pede a cada quadro do mapa)', manha.msPorBarra < 5, manha.msPorBarra);
  // trail braking (07/11 ~18h5x): a LARGURA do vermelho = min(1, −G / gCheio) — gCheio lido do Swift (régua da fonte).
  // Na freada fechada de verdade a faixa tem de ENCHER e depois AFINAR (alívio do pedal) — senão o desenho não mostra nada.
  const gCheio = Number((readFileSync(join(AQUI, '../ios/p1fast-tv/Sources/TelaGeral.swift'), 'utf8').match(/static let gCheio: Double = ([\d.]+)/) || [])[1]);
  const largura = (g) => Math.min(1, Math.max(0, -g / gCheio));
  // forma de cada freada fechada: depois do pico, quantos pedaços ficam ENTRE 20% e 80% do pico = afinamento gradual
  // (trail braking). Só cair de cheio a zero no fim não conta — isso toda freada faz quando o pé sai.
  const forma = (l) => { const pico = Math.max(...l); const iPico = l.indexOf(pico);
    const meio = l.slice(iPico + 1).filter((x) => x > pico * 0.2 && x < pico * 0.8).length; return { pico, meio }; };
  const formas = manha.trilhas.map((tr) => forma(tr.map((q) => largura(q.g))));
  const cheias = formas.filter((f) => f.pico >= 0.6);
  const graduais = cheias.filter((f) => f.meio >= 2);
  console.log('  larguras (manhã):', JSON.stringify({ gCheio, freadasFechadas: formas.length, comPico60: cheias.length,
    afinamGradual: graduais.length }));
  t('gCheio lido do Swift (número)', gCheio > 0, gCheio);
  t('manhã: freadas fechadas com pico ≥ 60% da largura (a faixa enche)', cheias.length > 0, cheias.length);
  t('manhã: freadas cheias que AFINAM aos poucos depois do pico (≥ 2 pedaços entre 20% e 80%) aparecem',
    graduais.length > 0, [graduais.length, cheias.length]);
  // CONTROLE: o desenho de antes pintava a faixa INTEIRA (só a opacidade mudava) → largura constante → nada afina
  const antigas = manha.trilhas.map((tr) => forma(tr.map(() => 1)));
  t('CONTROLE: com a largura antiga (faixa inteira) nenhuma freada afina', antigas.every((f) => f.meio === 0), antigas.filter((f) => f.meio).length);

  const tarde = rodar(arqs[2]);
  console.log('  tarde 31/10:', JSON.stringify({ amostras: tarde.amostras, freou: tarde.freou, curvas: [...tarde.curvas] }));
  t('CONTROLE tarde (sem o zero do box): roda a sessão inteira', tarde.amostras > 100, tarde.amostras);
  t('CONTROLE tarde (sem o zero do box): nenhuma freada desenhada', tarde.freou === 0, tarde.freou);
}

// ── Parte 3: a porta do app entrega a barra no pacote do mapa ──
{
  const entrada = readFileSync(join(AQUI, '../ios/p1fast-tv/tools/entrada-cerebro.js'), 'utf8');
  t('entrada-cerebro.js importa barraDaFreada da casa única', /import \{ barraDaFreada \} from '\.\.\/\.\.\/\.\.\/web\/command-box\/cerebro\/barra-freada\.js'/.test(entrada));
  t('entrada-cerebro.js põe barraFreada no mapa()', /barraFreada: barraDaFreada\(s\)/.test(entrada));
  const swift = readFileSync(join(AQUI, '../ios/p1fast-tv/Sources/Cerebro.swift'), 'utf8');
  t('Cerebro.swift: MapaExtra lê barraFreada', /let barraFreada: BarraFreada\?/.test(swift));
  // os campos que o JS entrega e o Swift lê têm o MESMO nome (régua nasce da fonte: chaves do resultado real)
  const amostra = barraDaFreada({ trechos: { lista: [{ i: 1, tipo: 'curva', nome: 'C1', de: 0, ate: 50, apice: { x: 0, y: 0 } }] }, voltas: [] });
  const faltam = Object.keys(amostra).filter((ch) => !new RegExp('let ' + ch + '\\b').test(swift));
  t('Cerebro.swift: todo campo da barra existe no struct BarraFreada', faltam.length === 0, faltam);
  const tela = readFileSync(join(AQUI, '../ios/p1fast-tv/Sources/TelaGeral.swift'), 'utf8');
  t('TelaGeral.swift: o mapa desenha a barra (BarraFreadaView)', /BarraFreadaView\(/.test(tela));
}

// ── Parte 4: o desenho pedido em 07/11 ~18h5x (barra fixa, de baixo para cima, melhor verde, vermelho afinando, números
// grandes no vazio do mapa) e a margem de TV (bordas cortadas). Cada regra roda na tela ATUAL e na cópia de ANTES
// (_versoes/antes-barra-fixa-20261107): a de antes tem de reprovar todas — senão a régua está cega. ──
function regrasDoDesenho(geral, visoes) {
  const r = {};
  r.barraFixa = /static let larguraBarraFixa: CGFloat = \d+/.test(geral) && /MapaGeral\.larguraBarraFixa \* k/.test(geral)
    && !/barraEmAsfaltos/.test(geral);
  r.deBaixoParaCima = /return CGFloat\(\(c \+ BarraFreadaView\.depoisDoApiceM\) \/ total\) \* tam\.height/.test(geral);
  r.melhorVerde = /CorG\.melhor\.opacity\(0\.\d+\)\)\)/.test(geral) && /fundo: faixa da MELHOR em verde/.test(geral);
  r.vermelhoPelaLargura = /let lv = l \* forca/.test(geral) && /x: x \+ \(l - lv\) \/ 2/.test(geral)
    && /static func larguraDaForca/.test(geral);
  const nums = (geral.match(/struct NumerosFreadaView[\s\S]*?\n}\n/) || [''])[0];
  const tamanhos = [...nums.matchAll(/fg\((\d+(?:\.\d+)?), k/g)].map((m) => Number(m[1]));
  // 22/11 (Vision com o piloto à esquerda): o MapaGeral repassa o soAgora (a Visão geral segue com o padrão false = compara)
  r.numerosGrandes = /NumerosFreadaView\(k: k, b: extra\?\.barraFreada(?:, soAgora: soAgora)?\)/.test(geral) && tamanhos.length > 0
    && Math.max(...tamanhos) >= 15 && Math.min(...tamanhos) >= 7; // 08/11 ordem dele: números −30% (22 → 15,4); era >= 20
  r.margemDeTv = /static let margemLado: CGFloat = 0\.0\d+/.test(visoes) && /\.offset\(x: mx[,)]/.test(visoes)
    && /g0\.size\.width - 2 \* mx/.test(visoes);
  return r;
}
{
  const V = join(AQUI, '../.claude-exec/obra-plano-tvbox-app-20261106/_versoes/antes-barra-fixa-20261107');
  const geral = readFileSync(join(AQUI, '../ios/p1fast-tv/Sources/TelaGeral.swift'), 'utf8');
  const visoes = readFileSync(join(AQUI, '../ios/p1fast-tv/Sources/TelaVisoes.swift'), 'utf8');
  const agora = regrasDoDesenho(geral, visoes);
  for (const [nome, passou] of Object.entries(agora)) t('desenho 07/11: ' + nome, passou);
  if (existsSync(join(V, 'TelaGeral.swift')) && existsSync(join(V, 'TelaVisoes.swift'))) {
    const antes = regrasDoDesenho(readFileSync(join(V, 'TelaGeral.swift'), 'utf8'), readFileSync(join(V, 'TelaVisoes.swift'), 'utf8'));
    const cegas = Object.entries(antes).filter(([, passou]) => passou).map(([n]) => n);
    t('CONTROLE: a tela de ANTES reprova todas as regras do desenho', cegas.length === 0, cegas);
  }
}

console.log(`\nRESULTADO: ${ok} ok, ${fail} falha`);
process.exit(fail ? 1 : 0);
