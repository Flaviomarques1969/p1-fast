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
function reiniciar() {
  cerebro = criarCerebroGpsTv({ guardarVoltas: true });
  sinal = criarSinalTv();
  novo = criarFiltroRepetidos();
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
      if (cerebro.feedGps(p)) aceitos += 1;
    }
    return aceitos;
  },
  /** Quadro da tela em texto JSON (o Swift decodifica). */
  quadro(agoraMs) { return JSON.stringify(quadro(agoraMs)); },
  /** Endereço da nuvem e chave PÚBLICA (anon) — a mesma da TV web (web/cockpit/supabase-config.js), sem 2ª cópia. */
  nuvem() { return JSON.stringify({ url: SUPABASE_URL, chave: SUPABASE_ANON_KEY }); },
  /** Traçado da pista (pontos no espaço do viewBox) em texto JSON — o app desenha uma vez. */
  pista() { return JSON.stringify({ viewBox: VIEWBOX, pontos: POLILINHA }); },
};
