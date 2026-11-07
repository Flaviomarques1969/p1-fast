// ============================================================================
// FREADAS NO MAPA — casa única do desenho da freada na pista grande da TV do box
// (pedido do Flávio, 07/11/2026 ~15h30: «na pista não está mostrando o desenho da frenagem, o trajeto da frenagem:
// a hora que ele freia, a intensidade, ao final, e o trajeto (curva freando não é reta) — com cuidado com o GPS»).
//
// Módulo PURO: o cérebro GPS da TV (cerebro-gps-tv.js) entrega CADA ponto que aceitou (não o rastro de 4 m), e esta
// casa devolve as zonas de freada da volta em curso e da última volta fechada. As telas (TV web e app da Apple TV)
// só desenham — largura e cor pela força, marca onde pisou e onde soltou.
//
// Régua (a MESMA do medirFrenagem de cerebro-tv-blocos-gps.js, que importa estas constantes daqui — uma régua só):
//  - PISOU: 2 pontos seguidos com G longitudinal abaixo de FREIO_G (−0,25 G); a zona começa no 1º dos dois;
//  - SOLTOU: 1º ponto com G acima de SOLTOU_G (−0,1 G); a zona termina nele;
//  - alívio e volta a frear a menos de JUNTAR_FREADA_M do fim (na mesma volta) = a MESMA freada (o piloto modula);
//  - cuidado com o GPS: só pontos que o cérebro já aceitou (RaceBox, fix 3D, precisão), na posição medida, SEM colar
//    na linha da pista (a curva freando aparece como o carro andou); buraco maior que BURACO_FREADA_MS, ponto fora da
//    pista projetada ou G sem o zero do box (zeroOk) FECHAM a zona no último ponto bom — nunca se emenda por cima do
//    buraco nem se desenha freada com G que não vale;
//  - trajeto: um ponto a cada PASSO_FREADA_M (2 m) com o G dele; o ponto de soltar entra sempre.
// Distância entre pontos: a função distM do cérebro (geo.js) — aqui não se escreve fórmula de distância.
// ============================================================================

export const FREIO_G = -0.25;          // abaixo disso (2 pontos seguidos) = freando
export const SOLTOU_G = -0.1;          // acima disso = tirou o pé do freio
export const PASSO_FREADA_M = 2;       // trajeto da freada: um ponto a cada 2 m (o rastro do mapa é a cada 4 m)
export const JUNTAR_FREADA_M = 15;     // voltou a frear até 15 m depois de soltar = a mesma freada
export const BURACO_FREADA_MS = 500;   // buraco maior que isso entre 2 pontos fecha a zona (a 25 Hz são 40 ms)
export const TETO_ZONAS_VOLTA = 40;
export const TETO_PONTOS_ZONA = 600;

const r1 = (x) => Math.round(x * 10) / 10;
const r2 = (x) => Math.round(x * 100) / 100;

/**
 * @param {{distM: function({lat:number,lng:number},{lat:number,lng:number}):number}} opts
 * @returns {{ponto: function, novaVolta: function, snapshot: function}}
 */
export function criarFreadasDoMapa(opts = {}) {
  const distM = opts.distM;
  if (typeof distM !== 'function') throw new Error('criarFreadasDoMapa: falta distM (a conta de distância do cérebro)');

  let volta = [];        // zonas da volta em curso
  let ultima = [];       // zonas da última volta fechada
  let zona = null;       // zona em curso (está em `volta`, com fim null)
  let candidato = null;  // 1º ponto abaixo de FREIO_G esperando o 2º
  let anterior = null;   // último ponto bom (com posição e G que vale)
  let soltaGeo = null;   // onde a última zona desta volta terminou (para juntar alívio e volta)
  let zonaSolta = null;  // a zona que terminou ali
  let ultimoGeoZona = null;

  const pt = (p) => ({ x: r1(p.x), y: r1(p.y), g: r2(p.g) });
  const marca = (p) => ({ x: r1(p.x), y: r1(p.y), kmh: p.kmh != null ? Math.round(p.kmh) : null });

  function abrir(p) {
    if (volta.length >= TETO_ZONAS_VOLTA) return;
    zona = { ini: marca(p), fim: null, picoG: r2(p.g), pico: { x: r1(p.x), y: r1(p.y) }, pts: [pt(p)] };
    ultimoGeoZona = p.geo;
    volta.push(zona);
  }
  function somar(p, forcar) {
    if (p.g < zona.picoG) { zona.picoG = r2(p.g); zona.pico = { x: r1(p.x), y: r1(p.y) }; }
    if (zona.pts.length >= TETO_PONTOS_ZONA) return;
    if (forcar || distM(ultimoGeoZona, p.geo) >= PASSO_FREADA_M) { zona.pts.push(pt(p)); ultimoGeoZona = p.geo; }
  }
  function fechar(p) {
    if (!zona) return;
    const ult = zona.pts[zona.pts.length - 1];
    if (p && !(ult.x === r1(p.x) && ult.y === r1(p.y)) && zona.pts.length < TETO_PONTOS_ZONA) zona.pts.push(pt(p));
    zona.fim = p ? marca(p) : { x: ult.x, y: ult.y, kmh: null };
    soltaGeo = p ? p.geo : ultimoGeoZona;
    zonaSolta = zona;
    zona = null;
  }
  /** Quebra (buraco, fora da pista, G que não vale): fecha no último ponto bom, sem juntar por cima. */
  function quebrar() {
    if (zona) fechar(anterior);
    candidato = null; anterior = null; soltaGeo = null; zonaSolta = null;
  }

  /**
   * Cada ponto que o cérebro aceitou, na ordem.
   * @param {{t:number, x:number|null, y:number|null, kmh:number|null, g:number|null, geo:{lat:number,lng:number}}} p
   *   g = G longitudinal SÓ com o zero do box valendo (senão null); x/y null = fora da pista projetada.
   */
  function ponto(p) {
    if (!p || typeof p.t !== 'number') return;
    const bom = p.x != null && p.y != null && typeof p.g === 'number' && Number.isFinite(p.g) && p.geo;
    if (!bom || (anterior && p.t - anterior.t > BURACO_FREADA_MS)) {
      quebrar();
      if (!bom) return;
    }
    if (zona) {
      if (p.g > SOLTOU_G) fechar(p);
      else somar(p, false);
    } else if (p.g < FREIO_G) {
      if (candidato) {
        // voltou a frear perto de onde soltou (alívio no meio) = a mesma freada, reaberta
        if (zonaSolta && soltaGeo && volta.includes(zonaSolta) && distM(soltaGeo, candidato.geo) <= JUNTAR_FREADA_M) {
          zona = zonaSolta; zona.fim = null; zonaSolta = null;
          ultimoGeoZona = zona.pts.length ? soltaGeo : candidato.geo;
          somar(candidato, true);
        } else {
          abrir(candidato);
        }
        candidato = null;
        if (zona) somar(p, false);
      } else {
        candidato = p;
      }
    } else {
      candidato = null;
    }
    anterior = p;
  }

  /** Cruzou a chegada: a volta em curso vira a última; freada em curso continua na volta nova a partir do último ponto. */
  function novaVolta() {
    const continuar = zona && anterior ? anterior : null;
    if (zona) fechar(anterior);
    ultima = volta;
    volta = [];
    soltaGeo = null; zonaSolta = null; candidato = null;
    if (continuar) abrir(continuar);
  }

  /** {volta, ultima}: zonas {ini{x,y,kmh}, fim{x,y,kmh}|null (em curso), picoG, pico{x,y}, pts[{x,y,g}]}. */
  function snapshot() {
    return { volta, ultima };
  }

  return { ponto, novaVolta, snapshot };
}

// ── DESENHO (um só, para a TV do navegador e o app da Apple TV — «app = TV web», 07/11) ──
// Sem texto e sem bolinha na pista (Flávio 07/11 08h09: «textos […], bolinhas brancas e os círculos estão poluindo a
// pista»): a FORÇA vai na própria faixa — mais grossa e mais vermelha quanto mais forte — e um TRAÇO atravessado na
// pista marca onde pisou (vermelho) e onde soltou (branco). A faixa fica por cima do rastro (traço 6) e dentro do
// asfalto (traço 22). Unidades = as do traçado do Command Box.
export const DESENHO_FREADA = {
  gDe: 0.25, gAte: 1.0,            // |G| da faixa mais fina/laranja até a mais grossa/vermelha
  larguraDe: 6.5, larguraAte: 14,
  corDe: 0xFF8A3D, corAte: 0xFF1E1E,
  tracoU: 26, tracoPisouCor: 0xFF1E1E, tracoSoltouCor: 0xFFFFFF, tracoLargura: 3,
  opVolta: 0.95, opUltima: 0.3, escalaUltima: 0.6,
};
function misturar(c1, c2, f) {
  const p = (c, s) => (c >> s) & 0xFF;
  const m = (s) => Math.round(p(c1, s) + (p(c2, s) - p(c1, s)) * f);
  return (m(16) << 16) | (m(8) << 8) | m(0);
}
/** Traço perpendicular ao trajeto em (x,y), na direção (dx,dy). */
function traco(x, y, dx, dy, meio) {
  const n = Math.hypot(dx, dy);
  if (!(n > 0)) return null;
  const px = -dy / n * meio, py = dx / n * meio;
  return [r1(x - px), r1(y - py), r1(x + px), r1(y + py)];
}
/** Direção do trajeto a partir do ponto i, olhando para frente (passo>0) ou para trás, até 4 u de distância. */
function direcao(pts, i, passo) {
  for (let j = i + passo; j >= 0 && j < pts.length; j += passo) {
    const dx = (pts[j].x - pts[i].x) * passo, dy = (pts[j].y - pts[i].y) * passo;
    if (Math.hypot(dx, dy) >= 4) return [dx, dy];
  }
  const j = passo > 0 ? pts.length - 1 : 0;
  return [(pts[j].x - pts[i].x) * passo, (pts[j].y - pts[i].y) * passo];
}

/**
 * O que a tela desenha das freadas do snapshot (mapa.freadas). comUltima: desenhar a última volta apagada (a TV do
 * navegador fora do modo TV, igual à linha da última volta do rastro; no modo TV e no app, só a volta em curso).
 * @returns {{linhas: number[][], tracos: number[][]}} cada item [x1, y1, x2, y2, largura, cor 0xRRGGBB, opacidade]
 */
export function desenhoDasFreadas(freadas, { comUltima = false } = {}) {
  const D = DESENHO_FREADA;
  const linhas = [], tracos = [];
  if (!freadas) return { linhas, tracos };
  const grupos = [[freadas.volta || [], D.opVolta, 1]];
  if (comUltima) grupos.unshift([freadas.ultima || [], D.opUltima, D.escalaUltima]);
  for (const [zonas, op, esc] of grupos) {
    for (const z of zonas) {
      const pts = z.pts || [];
      for (let i = 1; i < pts.length; i++) {
        const g = (pts[i - 1].g + pts[i].g) / 2;
        const f = Math.min(1, Math.max(0, (Math.abs(Math.min(0, g)) - D.gDe) / (D.gAte - D.gDe)));
        linhas.push([pts[i - 1].x, pts[i - 1].y, pts[i].x, pts[i].y,
          r1((D.larguraDe + (D.larguraAte - D.larguraDe) * f) * esc), misturar(D.corDe, D.corAte, f), op]);
      }
      if (pts.length >= 2) {
        const [ax, ay] = direcao(pts, 0, 1);
        const ti = traco(pts[0].x, pts[0].y, ax, ay, D.tracoU / 2 * esc);
        if (ti) tracos.push([...ti, r1(D.tracoLargura * esc), D.tracoPisouCor, op]);
        if (z.fim) {
          const k = pts.length - 1, [bx, by] = direcao(pts, k, -1);
          const tf = traco(pts[k].x, pts[k].y, bx, by, D.tracoU / 2 * esc);
          if (tf) tracos.push([...tf, r1(D.tracoLargura * esc), D.tracoSoltouCor, op]);
        }
      }
    }
  }
  return { linhas, tracos };
}
