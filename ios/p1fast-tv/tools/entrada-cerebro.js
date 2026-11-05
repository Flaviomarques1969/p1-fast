// entrada-cerebro.js — porta de entrada do CÉREBRO DA TV para o app da Apple TV (JavaScriptCore).
//
// Por que existe (Flávio 02/11/2026): "precisamos de um aplicativo rodando lá, no Apple TV, não pode
// ser [...] página web". A Apple TV não tem navegador (o kit tvOS não traz WebKit), mas tem o motor de
// JavaScript. Então o app nativo desenha a tela e as CONTAS continuam sendo as da TV web, sem cópia:
// este arquivo só liga as MESMAS casas que a página da TV liga (mockup-command-box-vista-piloto.html):
//   - pontosDoGps + criarFiltroRepetidos  (web/cockpit/gps-fonte-unica.js — como a cloud-bridge.js)
//   - criarSinalTv                         (selo honesto: AO VIVO / ATRASADO / SEM SINAL …)
//   - criarCerebroGpsTv({guardarVoltas})   (volta, tempos, trechos, rastro do mapa)
// e expõe globalThis.P1TV para o Swift. Nenhuma regra de pista nasce aqui.
//
// O pacote Resources/cerebro-tv.js é GERADO a partir daqui por tools/empacotar-cerebro.mjs.
// Nunca editar o pacote à mão: a catraca tools/provar-cerebro.mjs reprova pacote fora de dia com a fonte.

import { criarCerebroGpsTv } from '../../../web/command-box/cerebro/cerebro-gps-tv.js';
import { criarSinalTv } from '../../../web/command-box/cerebro/cerebro-tv-sinal.js';
import { montarPaginaVolta } from '../../../web/command-box/cerebro/cerebro-pagina-volta.js';
import { analisarFreadas } from '../../../web/command-box/cerebro/cerebro-freadas.js';
import { pontosDoGps, criarFiltroRepetidos } from '../../../web/cockpit/gps-fonte-unica.js';
import { POLILINHA } from '../../../web/command-box/pista-cb-polyline.js';
import { SUPABASE_URL, SUPABASE_ANON_KEY } from '../../../web/cockpit/supabase-config.js';

// viewBox do traço da pista do Command Box (o mesmo da página: "130 110 580 660")
const VIEWBOX = [130, 110, 580, 660];

// Giro do "mapa atelier": a TV web (e todas as vistas do Command Box) desenha a pista, o rastro e o carro
// dentro do grupo .track-transformed, com
//   transform: rotate(-106deg) scale(1.140) translate(300px, -24px); transform-origin: 596.55px 580.11px
// Sem este giro a Apple TV mostraria a pista deitada de lado em relação à TV que a equipe conhece (achado 02/11).
// A catraca (tools/provar-cerebro.mjs) lê a regra CSS do mockup e REPROVA se estes números saírem dela.
export const GIRO_ATELIER = { graus: -106, escala: 1.14, tx: 300, ty: -24, origem: [596.55, 580.11] };

/** Matriz CSS (a, b, c, d, e, f) do giro: rotate·scale·translate, como o navegador compõe (sem a origem). */
export function matrizDoGiro(g) {
  const r = (g.graus * Math.PI) / 180, cs = Math.cos(r) * g.escala, sn = Math.sin(r) * g.escala;
  return [cs, sn, -sn, cs, cs * g.tx - sn * g.ty, sn * g.tx + cs * g.ty];
}

let cerebro = null, sinal = null, novo = null;
// FREADAS (obra 04/11/2026): os pontos que o cérebro aceitou ficam guardados; a cada volta fechada a aba «Freadas»
// refaz a comparação com o MESMO código da tela do computador (web/volta/freadas.html): montarPaginaVolta →
// analisarFreadas. Nada de conta nova aqui — só o recorte do que a TV desenha.
let aceitosGps = [], freadasCache = null, freadasVoltas = -1;
function reiniciar() {
  cerebro = criarCerebroGpsTv({ guardarVoltas: true });
  sinal = criarSinalTv();
  novo = criarFiltroRepetidos();
  aceitosGps = []; freadasCache = null; freadasVoltas = -1;
}
reiniciar();

const num = (v) => (typeof v === 'number' && isFinite(v) ? v : null);

/** O que a tela da Apple TV desenha agora (etapa 1). Tudo sai do pacote do cérebro e do selo. */
function quadro(agoraMs) {
  const s = cerebro.snapshot(agoraMs);
  const e = sinal.estado(agoraMs);
  const a = s.agora;
  const atual = s.voltaAtual;
  return {
    selo: { codigo: e.codigo, texto: e.texto, sats: num(e.sats) },
    fresco: !!s.fresco,
    carro: a && a.x != null ? { x: a.x, y: a.y, kmh: num(a.kmh) } : null,
    kmh: a ? num(a.kmh) : null,
    volta: atual ? { n: atual.n, decorridoS: num(atual.decorridoS) } : null,
    ultima: s.ultimaVolta ? { n: s.ultimaVolta.n, tempoS: num(s.ultimaVolta.tempoS) } : null,
    melhor: s.melhorVolta ? { n: s.melhorVolta.n, tempoS: num(s.melhorVolta.tempoS) } : null,
    deltaUltimaS: num(s.deltaUltimaS),
    nVoltas: s.voltas.length,
    kmSessao: num(s.kmSessao),
    rastro: (s.mapa && s.mapa.volta || []).map((p) => [p.x, p.y, p.kmh == null ? -1 : p.kmh]),
  };
}

const xy = (p) => (p && p.x != null ? { x: p.x, y: p.y } : null);
const ponto = (p) => (p ? { m: num(p.m), x: num(p.x), y: num(p.y), kmh: num(p.kmh) } : null);

/** PacoteFreadas → o que a aba «Freadas» da Apple TV desenha (sem séries de gráfico nem trilha: curva × volta). */
function freadasEnxuto(F) {
  return {
    ok: !!F.ok, motivo: F.motivo || null, temG: !!F.temG,
    ref: F.ref ? { n: F.ref.n, tempoS: num(F.ref.tempoS) } : null,
    voltas: (F.voltas || []).map((v) => ({ n: v.n, tempoS: num(v.tempoS), valida: !!v.valida,
      deltaMelhorS: num(v.deltaMelhorS), somaCurvasS: num(v.somaCurvasS) })),
    curvas: (F.curvas || []).map((c) => ({
      nome: c.nome, entrada: xy(c.entrada), apice: xy(c.apice), saida: xy(c.saida),
      faixaM: num(c.consistencia && c.consistencia.faixaM),
      passagens: c.passagens.map((p) => ({
        volta: p.volta, ok: !!p.ok, motivo: p.motivo || null, freou: !!p.freou,
        pisou: ponto(p.inicio), soltou: ponto(p.fim), minima: ponto(p.minima),
        distM: num(p.distanciaFrenagemM), perdeuKmh: num(p.perdeuKmh), picoG: num(p.picoG), gMedio: num(p.gMedio),
        tempoS: num(p.tempoS), deltaS: num(p.deltaS), vsRefM: num(p.vsRef && p.vsRef.freouM),
      })),
    })),
  };
}

/** Freadas da sessão até agora — refeitas só quando fecha volta nova (cache por número de voltas). */
function freadas(agoraMs) {
  const n = cerebro.snapshot(agoraMs).voltas.length;
  if (freadasCache == null || n !== freadasVoltas) {
    freadasVoltas = n;
    freadasCache = n ? freadasEnxuto(analisarFreadas(montarPaginaVolta(aceitosGps)))
      : { ok: false, motivo: 'nenhuma volta fechada', temG: false, ref: null, voltas: [], curvas: [] };
  }
  return freadasCache;
}

globalThis.P1TV = {
  reiniciar,
  /** Estado da conexão com o canal: 'connecting' | 'online' | 'error' | 'off' (o selo usa). */
  conexao(s) { sinal.conexao(s); },
  /** Mensagem 'gps' do canal (payload em texto JSON, com ou sem `lote`). Devolve quantos pontos o cérebro aceitou. */
  gps(payloadJson, agoraMs) {
    let payload;
    try { payload = JSON.parse(payloadJson); } catch { return 0; }
    let aceitos = 0;
    for (const p of pontosDoGps(payload)) {
      if (!novo(p)) continue;              // reenvio do Cockpit depois de queda (mesma regra da cloud-bridge)
      sinal.chegou(p, agoraMs);
      if (cerebro.feedGps(p)) { aceitos += 1; aceitosGps.push(p); }
    }
    return aceitos;
  },
  /** Freadas curva × volta em texto JSON (aba «Freadas»; mesma conta de web/volta/freadas.html). */
  freadas(agoraMs) { return JSON.stringify(freadas(agoraMs)); },
  /** Quadro da tela em texto JSON (o Swift decodifica). */
  quadro(agoraMs) { return JSON.stringify(quadro(agoraMs)); },
  /** Endereço da nuvem e chave PÚBLICA (anon) — a mesma da TV web (web/cockpit/supabase-config.js), sem 2ª cópia. */
  nuvem() { return JSON.stringify({ url: SUPABASE_URL, chave: SUPABASE_ANON_KEY }); },
  /** Traçado da pista (pontos no espaço do viewBox) em texto JSON — o app desenha uma vez.
   *  giro = matriz CSS [a,b,c,d,e,f] + origem [x,y] do .track-transformed: ponto na tela =
   *  origem + [a c; b d]·(p − origem) + [e f]. Vale para pista, rastro e carro (como na TV web). */
  pista() {
    return JSON.stringify({ viewBox: VIEWBOX, pontos: POLILINHA,
      giro: { matriz: matrizDoGiro(GIRO_ATELIER), origem: GIRO_ATELIER.origem } });
  },
};
