// node-smoke-freadas-mapa.mjs — CATRACA da freada desenhada na pista grande da TV do box (pedido do Flávio 07/11/2026
// ~15h30: onde pisou, a força, onde soltou e o trajeto real — «curva freando não é reta», «cuidado com o GPS»).
// Casa: web/command-box/cerebro/freadas-mapa.js, ligada no cerebro-gps-tv.js (snapshot.mapa.freadas).
// Parte 1: freadas sintéticas de resposta conhecida, cada regra com CONTROLE. Parte 2: gravação REAL de 31/10 (cópia
// compacta do git) — manhã com o zero do box (tem que achar as freadas) × tarde sem o zero (não pode desenhar nada).
import { readFileSync, readdirSync, existsSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import {
  criarFreadasDoMapa, desenhoDasFreadas, DESENHO_FREADA, FREIO_G, SOLTOU_G, PASSO_FREADA_M, JUNTAR_FREADA_M, BURACO_FREADA_MS,
} from '../web/command-box/cerebro/freadas-mapa.js';
import * as blocos from '../web/command-box/cerebro/cerebro-tv-blocos-gps.js';
import { criarCerebroGpsTv } from '../web/command-box/cerebro/cerebro-gps-tv.js';
import { amostrasDasPartes } from '../web/command-box/cerebro/volta-sozinha.js';
import { pontosDaGravacao } from '../web/command-box/cerebro/cerebro-pagina-volta.js';
import { distanciaPontos, M_POR_GRAU_LAT } from '../src/domain/geo.js';

let ok = 0, fail = 0;
const t = (nome, cond, extra) => { if (cond) { ok++; console.log('  ok ', nome); } else { fail++; console.log('  FAIL', nome, extra !== undefined ? JSON.stringify(extra) : ''); } };
const perto = (a, b, tol) => a != null && b != null && Math.abs(a - b) <= tol;

// ── pista sintética: 1 ponto por metro, 25 Hz; x = metros andados (reta) ou arco (curva); g(d) diz o G em cada metro ──
const LAT0 = -15.77, LNG0 = -47.9;
function rodar(gDe, { n = 400, curva = false, buracoEm = null, buracoMs = 1000, voltaEm = null, fora = null } = {}) {
  const f = criarFreadasDoMapa({ distM: distanciaPontos });
  let tMs = 0;
  for (let d = 0; d < n; d++) {
    tMs += 40;
    if (buracoEm != null && d === buracoEm) tMs += buracoMs;
    if (voltaEm != null && d === voltaEm) f.novaVolta();
    // curva: arco de raio 60 m a partir do metro 100 (x,y em metros; geo pelo mesmo deslocamento)
    let x = d, y = 0;
    if (curva && d >= 100) { const a = (d - 100) / 60; x = 100 + 60 * Math.sin(a); y = 60 - 60 * Math.cos(a); }
    const geo = { lat: LAT0 + y / M_POR_GRAU_LAT, lng: LNG0 + x / (M_POR_GRAU_LAT * Math.cos(LAT0 * Math.PI / 180)) };
    const semPos = fora != null && d >= fora[0] && d < fora[1];
    f.ponto({ t: tMs, x: semPos ? null : x, y: semPos ? null : y, kmh: 120 - d * 0.1, g: gDe(d), geo });
  }
  return f.snapshot();
}
const freada = (a, b, gF = -0.8) => (d) => (d >= a && d < b ? gF : 0);

// 1) uma freada de 100 m a 160 m, −0,8 G
{
  const s = rodar(freada(100, 160));
  const z = s.volta[0];
  t('freada conhecida: 1 zona', s.volta.length === 1, s.volta.length);
  t('freada conhecida: pisou no metro 100', z && z.ini.x === 100, z && z.ini);
  t('freada conhecida: soltou no metro 160 (1º ponto acima de −0,1 G)', z && z.fim && z.fim.x === 160, z && z.fim);
  t('freada conhecida: pico −0,8 G', z && z.picoG === -0.8, z && z.picoG);
  t('freada conhecida: trajeto a cada 2 m (31 pontos de 100 a 160)', z && z.pts.length === 31 && z.pts.every((p, i) => i === 0 || perto(p.x - z.pts[i - 1].x, PASSO_FREADA_M, 0.01)), z && z.pts.length);
  t('freada conhecida: o ponto de soltar entra com o G dele (0)', z && z.pts[z.pts.length - 1].g === 0);
  t('freada conhecida: km/h onde pisou e onde soltou', z && z.ini.kmh === 110 && z.fim.kmh === 104, z && [z.ini.kmh, z.fim.kmh]);
}
// 2) pisou = 2 pontos seguidos abaixo de −0,25 (régua do medirFrenagem); CONTROLE: 1 ponto só (ruído) não abre
t('CONTROLE pisou: 1 ponto isolado a −0,9 G não é freada', rodar(d => (d === 150 ? -0.9 : 0)).volta.length === 0);
t('pisou: 2 pontos seguidos a −0,3 G já são freada', rodar(d => (d === 150 || d === 151 ? -0.3 : 0)).volta.length === 1);
t('CONTROLE pisou: −0,2 G (acima da régua) não é freada', rodar(freada(100, 160, -0.2)).volta.length === 0);
// 3) soltar: entre −0,25 e −0,1 ainda é freada (modulando); acima de −0,1 soltou
{
  const s = rodar(d => (d >= 100 && d < 130 ? -0.8 : d >= 130 && d < 150 ? -0.15 : 0));
  t('modulando a −0,15 G segue na mesma freada (solta só acima de −0,1)', s.volta.length === 1 && s.volta[0].fim.x === 150, s.volta.map(z => z.fim));
}
// 4) alívio e volta a frear a menos de 15 m = a MESMA freada; CONTROLE: 30 m depois = duas
{
  const junta = rodar(d => (d >= 100 && d < 140 ? -0.8 : d >= 148 && d < 170 ? -0.6 : 0));
  t('junção: soltou 8 m e voltou a frear = 1 zona de 100 a 170', junta.volta.length === 1 && junta.volta[0].ini.x === 100 && junta.volta[0].fim.x === 170, junta.volta.map(z => [z.ini.x, z.fim && z.fim.x]));
  const duas = rodar(d => (d >= 100 && d < 140 ? -0.8 : d >= 170 && d < 200 ? -0.6 : 0));
  t('CONTROLE junção: voltou a frear 30 m depois = 2 zonas', duas.volta.length === 2, duas.volta.length);
  t('junção usa a régua de 15 m', JUNTAR_FREADA_M === 15);
}
// 5) G sem o zero do box (null) não desenha nada; CONTROLE: o mesmo trecho com G vale desenha
{
  const sem = rodar(d => (d >= 100 && d < 160 ? null : 0));
  t('sem o zero do box (G null) nenhuma freada', sem.volta.length === 0);
  const meio = rodar(d => (d >= 100 && d < 130 ? -0.8 : d >= 130 && d < 135 ? null : d >= 135 && d < 160 ? -0.8 : 0));
  t('G perdeu o zero no meio: a zona FECHA no último ponto bom (129) e não emenda por cima', meio.volta.length === 2 && meio.volta[0].fim.x === 129 && meio.volta[1].ini.x === 135, meio.volta.map(z => [z.ini.x, z.fim && z.fim.x]));
}
// 6) buraco no GPS no meio da freada: fecha antes do buraco; CONTROLE: buraco menor que a régua não corta
{
  const b = rodar(freada(100, 160), { buracoEm: 130, buracoMs: 1000 });
  t('buraco de 1 s no meio: 2 zonas, a 1ª fecha no 129', b.volta.length === 2 && b.volta[0].fim.x === 129, b.volta.map(z => [z.ini.x, z.fim && z.fim.x]));
  const c = rodar(freada(100, 160), { buracoEm: 130, buracoMs: BURACO_FREADA_MS - 100 });
  t('CONTROLE buraco: 0,4 s não corta a freada', c.volta.length === 1, c.volta.length);
  const f = rodar(freada(100, 160), { fora: [130, 133] });
  t('ponto fora da pista projetada no meio: fecha, não emenda por cima', f.volta.length === 2 && f.volta[0].fim.x === 129, f.volta.map(z => [z.ini.x, z.fim && z.fim.x]));
}
// 7) trajeto real: freando dentro da curva o desenho é o ARCO, não a reta entre pisou e soltou
{
  const s = rodar(freada(110, 170), { curva: true });
  const z = s.volta[0];
  const desvio = (p) => { // distância do ponto à corda ini→fim
    const ax = z.ini.x, ay = z.ini.y, bx = z.fim.x, by = z.fim.y;
    return Math.abs((bx - ax) * (ay - p.y) - (ax - p.x) * (by - ay)) / Math.hypot(bx - ax, by - ay);
  };
  const maior = Math.max(...z.pts.map(desvio));
  t('curva freando: o trajeto segue o arco (sai ≥ 5 m da reta entre pisou e soltou)', maior >= 5, Math.round(maior * 10) / 10);
  const reta = rodar(freada(110, 170)).volta[0];
  t('CONTROLE curva: na reta o trajeto não sai da linha', reta.pts.every(p => p.y === 0));
}
// 8) chegada no meio da freada: a última volta fecha a zona e a volta nova continua do mesmo ponto
{
  const s = rodar(freada(100, 160), { voltaEm: 130 });
  t('chegada no meio: a última volta tem a zona fechada no 129', s.ultima.length === 1 && s.ultima[0].fim && s.ultima[0].fim.x === 129, s.ultima.map(z => z.fim));
  t('chegada no meio: a volta nova continua do 129 até soltar no 160', s.volta.length === 1 && s.volta[0].ini.x === 129 && s.volta[0].fim.x === 160, s.volta.map(z => [z.ini.x, z.fim && z.fim.x]));
  const d = rodar(d => (d >= 100 && d < 120 ? -0.8 : d >= 128 && d < 150 ? -0.8 : 0), { voltaEm: 125 });
  t('CONTROLE chegada: a junção não atravessa a linha (freada da volta anterior não reabre)', d.ultima.length === 1 && d.volta.length === 1 && d.volta[0].ini.x === 128, [d.ultima.length, d.volta.map(z => z.ini.x)]);
}
// 9) zona em curso fica com fim null (a tela desenha até o carro)
t('freada em curso: fim null', (() => { const s = rodar(d => (d >= 380 ? -0.8 : 0)); return s.volta.length === 1 && s.volta[0].fim === null; })());
// 10) régua ÚNICA: o medirFrenagem lê as mesmas constantes
t('régua única: FREIO_G dos blocos = o da casa nova (−0,25)', blocos.FREIO_G === FREIO_G && FREIO_G === -0.25);
{
  const fonte = readFileSync(new URL('../web/command-box/cerebro/cerebro-tv-blocos-gps.js', import.meta.url), 'utf8');
  const corpo = fonte.slice(fonte.indexOf('export function medirFrenagem'), fonte.indexOf('export function serieDistancia'));
  t('régua única: medirFrenagem solta pelo SOLTOU_G (sem −0,1 escrito à mão)', corpo.includes('> SOLTOU_G') && !/-0\.1\b/.test(corpo) && SOLTOU_G === -0.1);
  t('CONTROLE régua única: o recorte do medirFrenagem não veio vazio', corpo.length > 500 && corpo.includes('picoFreioG'));
}
// 11) DESENHO único (TV do navegador e app da Apple TV leem o MESMO desenhoDasFreadas)
{
  const fraca = rodar(freada(100, 160, -0.26)), forte = rodar(freada(100, 160, -1.1));
  const df = desenhoDasFreadas(fraca), dF = desenhoDasFreadas(forte);
  const meio = (d) => d.linhas[Math.floor(d.linhas.length / 2)];
  t('desenho: freada fraca (−0,26 G) = faixa fina e laranja', meio(df)[4] <= DESENHO_FREADA.larguraDe + 0.2 && Math.abs(((meio(df)[5] >> 8) & 255) - ((DESENHO_FREADA.corDe >> 8) & 255)) <= 3, meio(df));
  t('desenho: freada forte (−1,1 G) = faixa grossa e vermelha', meio(dF)[4] === DESENHO_FREADA.larguraAte && meio(dF)[5] === DESENHO_FREADA.corAte, meio(dF));
  t('CONTROLE desenho: −0,6 G fica entre as duas', (() => { const m = meio(desenhoDasFreadas(rodar(freada(100, 160, -0.6)))); return m[4] > DESENHO_FREADA.larguraDe && m[4] < DESENHO_FREADA.larguraAte; })());
  t('desenho: traço vermelho onde pisou e branco onde soltou, atravessando a pista', dF.tracos.length === 2 && dF.tracos[0][5] === DESENHO_FREADA.tracoPisouCor
    && dF.tracos[1][5] === DESENHO_FREADA.tracoSoltouCor && dF.tracos[0][0] === 100 && dF.tracos[1][0] === 160 && Math.abs(dF.tracos[0][3] - dF.tracos[0][1]) === DESENHO_FREADA.tracoU, dF.tracos);
  t('desenho: freada em curso só tem o traço de onde pisou', desenhoDasFreadas(rodar(d => (d >= 380 ? -0.8 : 0))).tracos.length === 1);
  const comVoltas = rodar(freada(100, 160), { voltaEm: 200 });
  t('desenho: no modo TV só a volta em curso; com a última, ela vem apagada', desenhoDasFreadas(comVoltas).linhas.length === 0
    && desenhoDasFreadas(comVoltas, { comUltima: true }).linhas.every(l => l[6] === DESENHO_FREADA.opUltima));
  t('desenho: sem freadas no pacote = nada (não quebra)', desenhoDasFreadas(null).linhas.length === 0);
  const tvWeb = readFileSync(new URL('../_design-reference/mockup-command-box-vista-piloto.html', import.meta.url), 'utf8');
  const ponte = readFileSync(new URL('../ios/p1fast-tv/tools/entrada-cerebro.js', import.meta.url), 'utf8');
  const swift = readFileSync(new URL('../ios/p1fast-tv/Sources/TelaGeral.swift', import.meta.url), 'utf8');
  t('app = TV web: as duas telas pintam o desenhoDasFreadas (nenhuma refaz a conta)', /desenhoDasFreadas\(fr, \{ comUltima: !window\.__modoTv \}\)/.test(tvWeb)
    && /freadas: desenhoDasFreadas\(s\.mapa && s\.mapa\.freadas, \{ comUltima: false \}\)/.test(ponte) && /extra\.freadas/.test(swift));
  t('CONTROLE app = TV web: o recorte da TV web pinta s.mapa.freadas no laço do snapshot', tvWeb.includes('desenharFreadas(ui.freadas, s.mapa.freadas)'));
}
t('casa exige a distância do cérebro (sem distM = erro)', (() => { try { criarFreadasDoMapa({}); return false; } catch { return true; } })());

// ── Parte 2: gravação REAL de 31/10 pelo cérebro da TV ──
const AQUI = dirname(fileURLToPath(import.meta.url));
const FIX = join(AQUI, '../web/command-box/fixtures/volta-sozinha-2026-10-31');
const arqs = existsSync(FIX) ? readdirSync(FIX).filter(f => f.endsWith('.json.gz')).sort() : [];
t('gravações reais de 31/10 presentes (3)', arqs.length === 3, arqs.length);
const pontosDe = (f) => pontosDaGravacao(amostrasDasPartes(JSON.parse(gunzipSync(readFileSync(join(FIX, f))).toString('utf8'))));
function porVolta(pts, mexer = (p) => p) {
  const c = criarCerebroGpsTv({});
  const out = []; let n = 0;
  for (const p of pts) {
    c.feedGps(mexer({ ...p, tWall: p.t }));
    const s = c.snapshot();
    if (s.voltas.length !== n) { n = s.voltas.length; out.push({ n: s.voltas[n - 1].n, zonas: s.mapa.freadas.ultima }); }
  }
  return { voltas: out };
}
if (arqs.length === 3) {
  const manha = porVolta(pontosDe(arqs[1]));
  t('real manhã: 4 voltas fechadas', manha.voltas.length === 4, manha.voltas.length);
  const fortes = manha.voltas.map(v => v.zonas.filter(z => z.picoG <= -0.5).length);
  // a volta 4 é a de entrada no box (resfriamento): a 7ª freada vira a entrada do box, mais fraca (−0,38 G em 31/10)
  t('real manhã: as 7 freadas fortes (≤ −0,5 G) de Brasília nas voltas 1 a 3; a 4 (entrou no box) com 6', fortes.join() === '7,7,7,6', fortes);
  const todas = manha.voltas.flatMap(v => v.zonas);
  t('real manhã: toda zona da volta fechada tem onde soltou', todas.every(z => z.fim));
  t('real manhã: pico entre −1,2 e −0,25 G', todas.every(z => z.picoG <= FREIO_G && z.picoG >= -1.2), todas.map(z => z.picoG));
  const comp = todas.filter(z => z.picoG <= -0.5).map(z => z.pts.reduce((s, p, i) => (i ? s + Math.hypot(p.x - z.pts[i - 1].x, p.y - z.pts[i - 1].y) : 0), 0));
  t('real manhã: trajeto da freada forte com 20+ pontos (2 m entre eles)', todas.filter(z => z.picoG <= -0.5).every(z => z.pts.length >= 20), todas.map(z => z.pts.length));
  t('real manhã: trajeto no desenho tem comprimento (não é ponto)', comp.every(c => c > 20), comp.map(Math.round));
  const tarde = porVolta(pontosDe(arqs[2]));
  t('real tarde (sem o zero do box): nenhuma freada desenhada', tarde.voltas.length >= 1 && tarde.voltas.every(v => v.zonas.length === 0), tarde.voltas.map(v => v.zonas.length));
  // CONTROLE: a MESMA manhã com o zero do box tirado não desenha nada (o que barra a tarde é o zero, e a régua não é cega:
  // forçar o zero na tarde não serve de controle — sem o zero o G vem desalinhado e quase não passa de −0,25)
  const manhaSemZero = porVolta(pontosDe(arqs[1]), p => ({ ...p, zeroOk: false }));
  t('CONTROLE: a manhã sem o zero do box = nenhuma freada (o zero é que barra)', manhaSemZero.voltas.length === 4 && manhaSemZero.voltas.every(v => v.zonas.length === 0), manhaSemZero.voltas.map(v => v.zonas.length));
}

console.log(`\nRESULTADO: ${ok}/${ok + fail} — ${fail ? 'REPROVADO' : 'APROVADO'}`);
process.exit(fail ? 1 : 0);
