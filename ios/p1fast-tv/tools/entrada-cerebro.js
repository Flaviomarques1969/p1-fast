// entrada-cerebro.js — porta de entrada do CÉREBRO DA TV para o app da Apple TV (JavaScriptCore).
//
// Por que existe (Flávio 02/11/2026): "precisamos de um aplicativo rodando lá, no Apple TV, não pode
// ser [...] página web". A Apple TV não tem navegador (o kit tvOS não traz WebKit), mas tem o motor de
// JavaScript. Então o app nativo desenha a tela e as CONTAS continuam sendo as da TV web, sem cópia:
// este arquivo só liga as MESMAS casas que a página da TV liga (mockup-command-box-vista-piloto.html):
//   - pontosDoGps + criarFiltroRepetidos  (web/cockpit/gps-fonte-unica.js — como a cloud-bridge.js)
//   - criarSinalTv                         (selo honesto: AO VIVO / ATRASADO / SEM SINAL …)
//   - criarCerebroGpsTv({guardarVoltas, guardarPontos})   (volta, tempos, trechos, rastro do mapa, pontos aceitos)
//   - cerebro-tv-visoes.js                 (VISÕES da TV, 07/11: frenagem, motor, suspensão — a MESMA casa da TV web)
//   - criarCerebroTvBlocosGps              (VISÃO GERAL, 07/11: quadro das curvas, faixa da volta, posição, nuvem e tempo
//                                           pela força G, coluna das voltas — o MESMO pacote que a TV do navegador pinta)
//   - lerUltimoPlanoStint                  (plano do stint do celular: a MESMA leitura da TV web; o Swift faz o GET)
//   - lerHistoricoVelocidades              (07/11: voltas gravadas na regulagem atual, para o máx/mín do quadro; idem)
// e expõe globalThis.P1TV para o Swift. Nenhuma regra de pista nasce aqui.
//
// O pacote Resources/cerebro-tv.js é GERADO a partir daqui por tools/empacotar-cerebro.mjs.
// Nunca editar o pacote à mão: a catraca tools/provar-cerebro.mjs reprova pacote fora de dia com a fonte.

import { criarCerebroGpsTv, criarVigiaSessao } from '../../../web/command-box/cerebro/cerebro-gps-tv.js';
import { criarSinalTv } from '../../../web/command-box/cerebro/cerebro-tv-sinal.js';
import { VISOES, criarFreadasDaSessao, criarLeitorMotor, pacoteMotor, pacoteSuspensao }
  from '../../../web/command-box/cerebro/cerebro-tv-visoes.js';
import { pontosDoGps, criarFiltroRepetidos } from '../../../web/cockpit/gps-fonte-unica.js';
import { POLILINHA } from '../../../web/command-box/pista-cb-polyline.js';
import { criarCerebroTvBlocosGps } from '../../../web/command-box/cerebro/cerebro-tv-blocos-gps.js';
import { desenhoDasFreadas } from '../../../web/command-box/cerebro/freadas-mapa.js';
import { barraDaFreada } from '../../../web/command-box/cerebro/barra-freada.js';
import { lerUltimoPlanoStint } from '../../../web/cockpit/treino-stint.js';
import { lerHistoricoVelocidades } from '../../../web/cockpit/historico-velocidades.js';
import { SUPABASE_URL, SUPABASE_ANON_KEY } from '../../../web/cockpit/supabase-config.js';
// VÍDEO na Apple TV (08/11/2026): o selo honesto do bloco do vídeo é o MESMO da TV do navegador (casa única video-tv.js);
// o app só mede quando chegou o último quadro e pergunta aqui o que escrever. A religação usa a mesma espera (3 s → 60 s).
import { estadoVideo, proximaEspera } from '../../../web/command-box/video-tv.js';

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

let cerebro = null, sinal = null, novo = null, freadasSessao = null, leitorMotor = null, blocos = null, vigia = null;
// VISÕES (07/11/2026): o cérebro guarda os pontos que aceitou (opção guardarPontos); a visão FRENAGEM refaz a comparação
// a cada volta fechada e MOTOR/SUSPENSÃO leem o pacote do cérebro — tudo por cerebro-tv-visoes.js, o MESMO módulo da TV
// do navegador. (Até 07/11 a lista de pontos e o recorte das freadas moravam aqui; mudaram para lá sem mudar a conta.)
function reiniciar() {
  cerebro = criarCerebroGpsTv({ guardarVoltas: true, guardarPontos: true });
  sinal = criarSinalTv();
  novo = criarFiltroRepetidos();
  freadasSessao = criarFreadasDaSessao();
  leitorMotor = criarLeitorMotor();
  // a casa dos blocos nasce junto com o cérebro, como novoCerebro() da TV do navegador (mockup ~8835)
  blocos = criarCerebroTvBlocosGps();
  vigia = criarVigiaSessao();
}

// SESSÃO NOVA (erro 5, 07/11): a regra é do cérebro (criarVigiaSessao, cerebro-gps-tv.js — dia da pista diferente; buraco
// no mesmo dia não conta); aqui só a ação, a MESMA da TV do navegador: recomeçar o que é da sessão. Ficam o selo e o
// filtro de repetidos (são da conexão, não da sessão), o plano lido e o próprio vigia (guarda o dia que acabou de abrir).
function recomecarSessao() {
  cerebro = criarCerebroGpsTv({ guardarVoltas: true, guardarPontos: true });
  freadasSessao = criarFreadasDaSessao();
  leitorMotor = criarLeitorMotor();
  blocos = criarCerebroTvBlocosGps();
  // o plano do stint NÃO recomeça: a leitura (lerUltimoPlanoStint, a cada minuto) já diz «não é de hoje» pelo dia de Brasília
}

// PLANO DO STINT (Flávio 28/10: "plano do stint feito no celular aparecer na TV"): a MESMA porta de leitura da TV do
// navegador (lerUltimoPlanoStint, web/cockpit/treino-stint.js). undefined = ainda não leu; leitura que falhou (null)
// guarda o último lido — igual ao `if(r) planoLido = r` do mockup. O JavaScriptCore não tem fetch: a função recebe um
// fetchFn que pede o GET ao Swift (`pedir(id, url, cabecalhosJson)`) e devolve uma Promise que o Swift resolve depois
// por P1TV.respostaPlano(id, status, corpo). A consulta (tabela, filtro, dia de Brasília) continua só na fonte.
let planoLido;
// HISTÓRICO DAS VELOCIDADES (Flávio 07/11): lido junto com o plano, pelo mesmo `pedir`; falha guarda o último lido.
let historicoVel;
reiniciar();
const pedidosPlano = new Map();
let seqPlano = 0;
function lerPlano(carroId, pedir, agoraIso) {
  if (typeof pedir !== 'function') return Promise.resolve(false);
  const fetchFn = (url, opts) => new Promise((resolve) => {
    const id = ++seqPlano;
    pedidosPlano.set(id, resolve);
    pedir(id, url, JSON.stringify((opts && opts.headers) || {}));
  });
  return lerUltimoPlanoStint({ carroId, fetchFn, agoraIso: agoraIso || undefined })
    .then((r) => { if (r) planoLido = r; return !!r; });
}
// histórico das velocidades: a MESMA porta da TV do navegador (lerHistoricoVelocidades), pelo mesmo `pedir` e a mesma
// resposta (respostaPlano — os números de pedido são um só contador). true = leu; false = falhou (guarda o último).
function lerHistorico(carroId, pedir) {
  if (typeof pedir !== 'function') return Promise.resolve(false);
  const fetchFn = (url, opts) => new Promise((resolve) => {
    const id = ++seqPlano;
    pedidosPlano.set(id, resolve);
    pedir(id, url, JSON.stringify((opts && opts.headers) || {}));
  });
  return lerHistoricoVelocidades({ carroId, fetchFn }).then((h) => { if (h) historicoVel = h; return !!h; });
}
function respostaPlano(id, status, corpo) {
  const resolve = pedidosPlano.get(id);
  if (!resolve) return false;
  pedidosPlano.delete(id);
  const ok = typeof status === 'number' && status >= 200 && status < 300;
  resolve({ ok, status, json: () => Promise.resolve().then(() => JSON.parse(corpo)) });
  return true;
}

const num = (v) => (typeof v === 'number' && isFinite(v) ? v : null);

// ENQUADRAMENTO DO MAPA NO MODO TV (Flávio 06/11, mockup: svgMapa.setAttribute('viewBox', …) no bloco do modo TV): a
// pista JÁ girada cabe neste retângulo, no espaço do SVG do mapa. A catraca lê o número do mockup e reprova se sair dele.
export const VIEWBOX_TV = [-81.3, 168.05, 972.6, 594.6];

// FASE DO G no rastro (07/11, Apple TV igual à TV do navegador): o navegador pinta cada ponto por corPonto(p) =
// p.fase ? COR[p.fase] : corKmh(p.kmh). A fase vem do cérebro (faseDe, cerebro-gps-tv.js); aqui só vira número
// para o Swift: 0 = sem fase (pinta pela velocidade), 1 = freio, 2 = acelerando, 3 = embalo.
const FASE_NUM = { freio: 1, acel: 2, embalo: 3 };
const xy = (p) => (p && typeof p.x === 'number' && typeof p.y === 'number' ? { x: p.x, y: p.y } : null);
const xys = (l) => (Array.isArray(l) ? l.map(xy).filter(Boolean) : []);

/** O que o MAPA da visão geral desenha por cima da pista e do rastro — o mesmo que desenharTrechosMapa, desenharTrocas e
 *  desenharTraseira da TV do navegador leem do snapshot: as curvas do cadastro (entrada, ápice, saída) com a do trecho
 *  em curso acesa, as trocas de marcha prováveis e onde a traseira saiu (só com giro no canal), volta em curso e última. */
function mapa(agoraMs) {
  const s = cerebro.snapshot(agoraMs);
  const at = s.voltaAtual;
  const lista = (s.trechos && s.trechos.lista) || [];
  const tr = s.trocas || {}, ts = s.traseira || {};
  return {
    trechoAtual: at && typeof at.trechoAtual === 'number' ? at.trechoAtual : null,
    curvas: lista.filter((t) => t.tipo === 'curva' && xy(t.entrada) && xy(t.saida))
      .map((t) => ({ i: t.i, nome: t.nome, entrada: xy(t.entrada), saida: xy(t.saida), apice: xy(t.apice),
        // curva com mais de um ápice (07/11): todos, para a tela desenhar uma cruz em cada
        apices: (Array.isArray(t.apices) && t.apices.length ? t.apices : [t.apice]).map(xy).filter(Boolean) })),
    trocas: { volta: xys(tr.volta), ultima: xys(tr.ultima) },
    // o navegador não desenha triângulo nenhum sem giro no canal (`!ts.temGiro → ''`): a mesma regra sai pronta daqui
    traseira: ts.temGiro ? { volta: xys(ts.volta), ultima: xys(ts.ultima) } : { volta: [], ultima: [] },
    // freada desenhada (07/11): o MESMO desenho da TV do navegador no modo TV (só a volta em curso), pronto para pintar
    freadas: desenhoDasFreadas(s.mapa && s.mapa.freadas, { comUltima: false }),
    // barra da freada à esquerda do mapa (07/11): curva em foco, pisou/soltou/intensidade e a melhor passagem — pronta
    barraFreada: barraDaFreada(s),
  };
}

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
    // 07/11 (erro 2): o Δ é da última volta VÁLIDA (contra a melhor válida); deltaN diz qual é — a tela mostra quando
    // a última fechada não vale (box)
    deltaN: s.ultimaValidaN != null ? s.ultimaValidaN : null,
    nVoltas: s.voltas.length,
    kmSessao: num(s.kmSessao),
    rastro: (s.mapa && s.mapa.volta || []).map((p) => [p.x, p.y, p.kmh == null ? -1 : p.kmh, FASE_NUM[p.fase] || 0]),
  };
}

/** Freadas da sessão até agora — refeitas só quando fecha volta nova (cache em cerebro-tv-visoes.js). */
function freadas(agoraMs) { return freadasSessao.ler(cerebro, cerebro.snapshot(agoraMs)); }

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
      if (vigia.ponto(p)) recomecarSessao();   // dia da pista novo: este ponto já entra na sessão nova
      sinal.chegou(p, agoraMs);
      if (cerebro.feedGps(p)) aceitos += 1;
    }
    return aceitos;
  },
  /** Sessão em curso (erro 5): { dia, recomecos } em texto JSON — dia da pista do último ponto e quantas vezes recomeçou. */
  sessao() { return JSON.stringify(vigia.estado()); },
  /** Freadas curva × volta em texto JSON (visão FRENAGEM; conta = cerebro-freadas.js, a mesma da TV do navegador). */
  freadas(agoraMs) { return JSON.stringify(freadas(agoraMs)); },
  /** As visões da TV na ordem dos botões (coluna da direita) — [{id, nome, tecla}] em texto JSON. */
  visoes() { return JSON.stringify(VISOES); },
  /** Mensagem 'sample' do canal (motor; payload em texto JSON). Só conta e guarda o último valor de cada canal. */
  amostra(payloadJson, agoraMs) {
    let s;
    try { s = JSON.parse(payloadJson); } catch { return false; }
    return leitorMotor.amostra(s, agoraMs);
  },
  /** Visão MOTOR em texto JSON (pacoteMotor de cerebro-tv-visoes.js). */
  motor(agoraMs) { return JSON.stringify(pacoteMotor(cerebro.snapshot(agoraMs), leitorMotor.estado(), agoraMs)); },
  /** Visão SUSPENSÃO em texto JSON (pacoteSuspensao de cerebro-tv-visoes.js). */
  suspensao(agoraMs) { return JSON.stringify(pacoteSuspensao(cerebro.snapshot(agoraMs))); },
  /** VISÃO GERAL em texto JSON: o pacote dos blocos da TV do navegador (blocos.pacote(s, {plano}) — quadro das curvas,
   *  plano, faixa, posição, nuvem G, tempo pela força G, stint), sobre o MESMO snapshot que as outras portas leem. */
  blocos(agoraMs) { return JSON.stringify(blocos.pacote(cerebro.snapshot(agoraMs), { plano: planoLido, historicoVel })); },
  /** O que o mapa da visão geral desenha por cima do rastro (curvas, trocas, traseira) em texto JSON. */
  mapa(agoraMs) { return JSON.stringify(mapa(agoraMs)); },
  /** Só a posição na pista (barra de baixo do mapa) — o compasso rápido do carro, como blocos.posicao da TV web. */
  posicao(agoraMs) { return JSON.stringify(blocos.posicao(cerebro.snapshot(agoraMs))); },
  /** Pede o último plano do stint do carro (Promise; o GET sai pelo `pedir` do Swift). */
  lerPlano,
  /** Resposta do GET pedido por lerPlano: status HTTP (0 = falhou a rede) e o corpo em texto. */
  respostaPlano,
  /** O plano lido agora, cru (undefined = ainda não leu) — para a prova e o rodapé. */
  planoLido() { return planoLido === undefined ? 'null' : JSON.stringify(planoLido); },
  /** Pede as voltas gravadas do carro na regulagem atual (Promise; os GETs saem pelo `pedir` do Swift). */
  lerHistorico,
  /** O histórico de velocidades lido agora (prova na bancada); "null" = ainda não leu. */
  historicoVel() { return historicoVel === undefined ? 'null' : JSON.stringify(historicoVel); },
  /** Quadro da tela em texto JSON (o Swift decodifica). */
  quadro(agoraMs) { return JSON.stringify(quadro(agoraMs)); },
  /** Endereço da nuvem e chave PÚBLICA (anon) — a mesma da TV web (web/cockpit/supabase-config.js), sem 2ª cópia. */
  nuvem() { return JSON.stringify({ url: SUPABASE_URL, chave: SUPABASE_ANON_KEY }); },
  /** Traçado da pista (pontos no espaço do viewBox) em texto JSON — o app desenha uma vez.
   *  viewBoxTv = o enquadramento do mapa no modo TV (x, y, largura, altura, no espaço JÁ girado; encaixe «meet»).
   *  giro = matriz CSS [a,b,c,d,e,f] + origem [x,y] do .track-transformed: ponto na tela =
   *  origem + [a c; b d]·(p − origem) + [e f]. Vale para pista, rastro e carro (como na TV web). */
  pista() {
    return JSON.stringify({ viewBox: VIEWBOX, pontos: POLILINHA, viewBoxTv: VIEWBOX_TV,
      giro: { matriz: matrizDoGiro(GIRO_ATELIER), origem: GIRO_ATELIER.origem } });
  },  /** Selo do bloco do vídeo (video-tv.js estadoVideo): fase 'conectando' | 'sem-ponte' | 'sala'; ultimoQuadroEm em ms
   *  do relógio do app (null = nunca teve imagem). Devolve { codigo, texto } em JSON. */
  video(fase, ultimoQuadroEm, agoraMs) {
    return JSON.stringify(estadoVideo({ fase, ultimoQuadroEm: ultimoQuadroEm == null ? null : ultimoQuadroEm, agora: agoraMs }));
  },
  /** Próxima espera da religação do vídeo (video-tv.js proximaEspera: dobra, de 3 s a 60 s). */
  esperaVideo(ms) { return proximaEspera(ms); },
};
