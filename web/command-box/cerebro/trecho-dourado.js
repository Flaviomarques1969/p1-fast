// trecho-dourado.js — O TRECHO DOURADO do mapa da TV do box (pedido do Flávio, 09/11/2026: «quando ele fizer a passagem
// mais rápida do trecho, você bota numa abordagem super premium; quando ele concluir a passagem, você pisca em dourado,
// brilhante, aquele trecho por 7 segundos»).
//
// Duas peças, nenhuma tela refaz:
//   - recordeDoTrecho(s, janelaS): o trecho que a volta em curso ACABOU de fechar foi mais rápido que a melhor passagem dele
//     entre as voltas válidas (s.trechos.validas.melhoresS) e ainda está dentro da janela (segundos do relógio do dado,
//     desde que o trecho fechou). É a MESMA regra do «verde» do bloco de posição (o troféu da faixa, 4 s) — o verde passou
//     a sair daqui; o dourado do mapa usa a mesma regra com OURO_S.
//   - linhaDoTrecho(tr, fracChegada, sentido): o pedaço da linha central da pista (POLILINHA, a mesma que o mapa desenha)
//     entre o começo (tr.de) e o fim (tr.ate) do trecho — frações da volta do cérebro do GPS, contadas da chegada.
//
// Limite conhecido (o mesmo do verde): o último trecho da volta (reta da chegada) fecha junto com a volta; a volta em curso
// recomeça sem trechos e a passagem já entra na melhor válida — esse trecho não acende.
import { POLILINHA } from '../pista-cb-polyline.js';

/** segundos que o trecho fica dourado no mapa depois de fechado (relógio do dado: ao vivo = 7 s reais) */
export const OURO_S = 7;

const r1 = (x) => Math.round(x * 10) / 10;
const r3 = (x) => Math.round(x * 1000) / 1000;
const mod1 = (x) => ((x % 1) + 1) % 1;

/** s = snapshot do cerebro-gps-tv. Devolve { trecho (1..N), nome, ganhouS, desdeS } ou null. */
export function recordeDoTrecho(s, janelaS) {
  const va = s && s.voltaAtual;
  const feitos = va ? va.trechos : null;
  const melhores = s && s.trechos && s.trechos.validas ? s.trechos.validas.melhoresS : null;
  if (!feitos || !feitos.length || !melhores || va.decorridoS == null) return null;
  const j = feitos.length - 1, mj = melhores[j];
  const desdeS = va.decorridoS - feitos.reduce((a, x) => a + x.tempoS, 0);
  if (!(mj != null && feitos[j].tempoS < mj && desdeS >= 0 && desdeS <= janelaS)) return null;
  const lista = (s.trechos && s.trechos.lista) || [];
  return { trecho: j + 1, nome: lista[j] ? lista[j].nome : null, ganhouS: r3(mj - feitos[j].tempoS), desdeS: r1(desdeS) };
}

// comprimento acumulado da POLILINHA (a mesma conta de pista-cb-polyline.js)
const CUM = [0];
for (let i = 1; i < POLILINHA.length; i++) {
  CUM.push(CUM[i - 1] + Math.hypot(POLILINHA[i][0] - POLILINHA[i - 1][0], POLILINHA[i][1] - POLILINHA[i - 1][1]));
}
const TOTAL = CUM[CUM.length - 1] || 1;

/** ponto da POLILINHA na fração de arco f (0..1) */
function pontoEm(f) {
  const alvo = mod1(f) * TOTAL;
  let lo = 1, hi = CUM.length - 1;
  while (lo < hi) { const m = (lo + hi) >> 1; if (CUM[m] < alvo) lo = m + 1; else hi = m; }
  const a = POLILINHA[lo - 1], b = POLILINHA[lo], seg = CUM[lo] - CUM[lo - 1] || 1, t = (alvo - CUM[lo - 1]) / seg;
  return [r1(a[0] + (b[0] - a[0]) * t), r1(a[1] + (b[1] - a[1]) * t)];
}

/**
 * Pedaço da linha central da pista ocupado pelo trecho, do começo ao fim, no sentido da volta: [[x, y], …] no espaço do
 * mapa (o mesmo de POLILINHA / pista.pontos). Passo de ~3 unidades (um vértice da POLILINHA). null sem de/ate.
 */
export function linhaDoTrecho(tr, fracChegada, sentido = +1) {
  if (!tr || typeof tr.de !== 'number' || typeof tr.ate !== 'number' || typeof fracChegada !== 'number') return null;
  const vol = mod1(tr.ate - tr.de) || (tr.ate > tr.de ? 1 : 0);   // fração da volta que o trecho ocupa
  if (!(vol > 0)) return null;
  const passo = 3 / TOTAL;
  const n = Math.max(2, Math.ceil(vol / passo) + 1);
  const out = [];
  for (let k = 0; k < n; k++) {
    const p = tr.de + (vol * k) / (n - 1);
    out.push(pontoEm(fracChegada + sentido * p));
  }
  return out;
}
