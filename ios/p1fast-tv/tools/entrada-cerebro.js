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

import { criarCerebroGpsTv, criarVigiaSessao, SENTIDO_BRASILIA } from '../../../web/command-box/cerebro/cerebro-gps-tv.js';
// TRECHO DOURADO (09/11/2026): o pedaço da pista do trecho que acabou de bater o recorde, para o mapa piscar em ouro
import { linhaDoTrecho } from '../../../web/command-box/cerebro/trecho-dourado.js';
import { criarSinalTv } from '../../../web/command-box/cerebro/cerebro-tv-sinal.js';
import { VISOES, criarFreadasDaSessao, criarFrenagemDaSessao, criarPontoIdealDaSessao, pontoIdealDoDia, fontesDoPontoDoDia, criarLeitorMotor, pacoteMotor, pacoteSuspensao,
  paginaDaSessao, pontoIdealDasPaginas, criarLeitorCambio, pacoteCambio }
  from '../../../web/command-box/cerebro/cerebro-tv-visoes.js';
// TELA ÚNICA DO PONTO IDEAL (11/11, Flávio: «na tv box está uma versão antiga totalmente desatualizada»): a visão Ponto ideal da
// TV do navegador virou a «Curva inteira» (commit 192b9f20f) — a MESMA conta, feita com a mesma página e a mesma Frenagem que
// geraram o pacote do Ponto ideal (mockup, htmlPontoIdeal: curvaInteiraDoPacote(pagina, FRci, P)).
import { curvaInteiraDoPacote, curvaComVolta } from '../../../web/command-box/cerebro/cerebro-curva-inteira.js';
// EQUIPAMENTOS (21/11/2026): status de cada equipamento instalado no Celta — a MESMA casa da TV do navegador
import { pacoteEquipamentos, criarLeitorEquipamentos } from '../../../web/command-box/cerebro/cerebro-tv-equipamentos.js';
import { arrumarPlacas } from '../../../web/command-box/placas-equipamentos.js';
// PLAY DA CURVA (11/11, Flávio ~11h27: «não é replay, é um play [...] 50 metros antes do ponto de entrada até 50 metros depois
// do ponto de saída»): a MESMA conta da TV do navegador (playDoTrecho), sobre a MESMA página e o MESMO pacote da Curva inteira
import { playDoTrecho } from '../../../web/command-box/cerebro/cerebro-curva-play.js';
import { pontosDoGps, criarFiltroRepetidos } from '../../../web/cockpit/gps-fonte-unica.js';
import { POLILINHA } from '../../../web/command-box/pista-cb-polyline.js';
import { criarCerebroTvBlocosGps, planoNoDia } from '../../../web/command-box/cerebro/cerebro-tv-blocos-gps.js';
import { quandoDaSessao } from '../../../web/command-box/cerebro/catalogo-replay.js';
import { desenhoDasFreadas } from '../../../web/command-box/cerebro/freadas-mapa.js';
import { barraDaFreada } from '../../../web/command-box/cerebro/barra-freada.js';
import { lerUltimoPlanoStint } from '../../../web/cockpit/treino-stint.js';
import { lerHistoricoVelocidades } from '../../../web/cockpit/historico-velocidades.js';
import { SUPABASE_URL, SUPABASE_ANON_KEY } from '../../../web/cockpit/supabase-config.js';
// VÍDEO na Apple TV (08/11/2026): o selo honesto do bloco do vídeo é o MESMO da TV do navegador (casa única video-tv.js);
// o app só mede quando chegou o último quadro e pergunta aqui o que escrever. A religação usa a mesma espera (3 s → 60 s).
import { estadoVideo, proximaEspera } from '../../../web/command-box/video-tv.js';
// REPLAY POR DATA na Apple TV (09/11/2026): a janela «REPLAY · ESCOLHER» e a barra do replay da TV do navegador, sem DOM
// (replay-do-app.js). Roda no MOTOR DE FUNDO do app (2º JSContext com este MESMO pacote): o motor da tela fica só no ao vivo.
import { criarArquivoReplay } from './replay-do-app.js';
import { criarPontoRecente } from '../../../web/command-box/cerebro/ponto-recente.js';
// BUSCA POR DATA e TODAS do Ponto ideal (11/11 ~23h): a MESMA peça da TV do navegador
import { criarPontoEscolhido, textoDaEscolha } from '../../../web/command-box/cerebro/ponto-escolhido.js';
// FRENAGEM, botão «todas as voltas» (item 8 do painel p1fast-frenagem-graficos-2105, 09/11): a MESMA peça da TV do navegador
import { criarOutrasSessoes, textoDasOutras } from '../../../web/command-box/cerebro/frenagem-outras-sessoes.js';
import { listarSessoes, baixarSessao } from '../../../web/cockpit/arquivo-sessoes.js';
import { carregarSessaoReplay } from '../../../web/command-box/replay-tv.js';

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

let cerebro = null, sinal = null, novo = null, freadasSessao = null, frenagemSessao = null, pontoSessao = null, leitorMotor = null, blocos = null, vigia = null;
// CÂMBIO (26/11/2026): o leitor das reduções ouve as MESMAS amostras do motor (cambio-reducoes.js); volta, trecho e km/h saem do
// último snapshot que o quadro já tirou (o mesmo papel do window.__tvGps.ultimo da TV do navegador) — nenhum snapshot a mais por amostra
let leitorCambio = null, ultimoSnap = null;
let leitorEq = null;   // EQUIPAMENTOS: amostras do canal que chegaram (o mesmo leitor da TV do navegador)
// PONTO IDEAL (09/11 ~22h30, painel p1fast-frenagem-grafico-unico-2232): a casa criarPontoIdealDaSessao reaproveita a MESMA
// casa da Frenagem (mesma página, mesmo pacote) — as duas portas nascem juntas, cada uma com a sua versão do contador único.
function casasDeFreada() {
  const fr = criarFrenagemDaSessao();
  return { frenagem: comVersao(fr), ponto: comVersaoECurva(criarPontoIdealDaSessao(fr), fr) };
}
/** A Curva inteira sobre a página e a Frenagem que geraram o pacote do Ponto ideal (null sem Frenagem ou sem página). */
const curvaDe = (pagina, FR, P) => (pagina && FR && P ? curvaInteiraDoPacote(pagina, FR, P) : null);
/** O PLAY de cada curva da Curva inteira (11/11): playDoTrecho(página, trecho) na ordem de C.trechos — a TV do navegador
 *  calcula o da curva escolhida na hora (botaoPlay); o app recebe todas juntas, com a mesma versão (null sem Curva inteira). */
const playDe = (pagina, C) => (pagina && C && Array.isArray(C.trechos) ? C.trechos.map((t) => playDoTrecho(pagina, t)) : null);

// FRENAGEM POR TRECHO (refeita do zero 09/11/2026 com a comissão de frenagem): a MESMA casa da TV do navegador
// (criarFrenagemDaSessao, cerebro-tv-visoes.js → cerebro-frenagem-trecho.js). O pacote é grande (séries de velocidade e G
// por volta e por trecho: 168.646 bytes na gravação de 31/10), então a porta tem VERSÃO: muda quando a casa refaz a conta
// (objeto novo no cache dela) e o pacote só vai ao Swift quando a versão que ele já tem é outra.
// O CONTADOR é do MÓDULO, não da casa (conserto 09/11): sessão nova, reiniciar ou replay novo recriam a casa, e se a versão
// voltasse a 1 o Swift que já guardava a versão 1 da sessão antiga nunca receberia o pacote novo. Contador único = toda
// versão é inédita enquanto o app viver.
let versaoFrenagem = 0;
function comVersao(casa) {
  let visto = null, versao = 0;
  return {
    ler(cer, snap, versaoVista) {
      const p = casa.ler(cer, snap);
      if (p !== visto) { visto = p; versaoFrenagem += 1; versao = versaoFrenagem; }
      return versaoVista === versao ? { versao } : { versao, pacote: p };
    },
  };
}
// O Ponto ideal com a CURVA INTEIRA ao lado (11/11): mesma regra de versão (o contador único); a Curva inteira é refeita só
// quando o pacote do Ponto ideal muda, e vai junto com ele em `curva` — o pacote do Ponto ideal segue idêntico ao da casa.
// O PLAY (11/11) vai junto, feito sobre a MESMA página que gerou a Curva inteira.
function comVersaoECurva(casa, frCasa) {
  let visto = null, versao = 0, curva = null, play = null, pg = null;
  return {
    ler(cer, snap, versaoVista) {
      const p = casa.ler(cer, snap);
      if (p !== visto) {
        visto = p; versaoFrenagem += 1; versao = versaoFrenagem;
        pg = frCasa.pagina();
        curva = curvaDe(pg, frCasa.ler(cer, snap), p);
        play = playDe(pg, curva);
      }
      return versaoVista === versao ? { versao } : { versao, pacote: p, curva, play };
    },
    /** STINT LONGO (12/11, painel p1fast-50-voltas-0219): a Curva inteira desta versão com a VOLTA ANALISADA dentro da freada
     *  de cada curva (curvaComVolta, a MESMA da TV do navegador) e o PLAY dela. { versao, volta, mesma: true } quando a volta
     *  já está comparada (nada a trocar); { versao, volta, curva, play } quando entrou. */
    comVolta(volta) {
      if (!curva) return { versao, volta, mesma: true };
      const c2 = curvaComVolta(curva, volta);
      return c2 === curva ? { versao, volta, mesma: true } : { versao, volta, curva: c2, play: playDe(pg, c2) };
    },
  };
}
// VISÕES (07/11/2026): o cérebro guarda os pontos que aceitou (opção guardarPontos); a visão FRENAGEM refaz a comparação
// a cada volta fechada e MOTOR/SUSPENSÃO leem o pacote do cérebro — tudo por cerebro-tv-visoes.js, o MESMO módulo da TV
// do navegador. (Até 07/11 a lista de pontos e o recorte das freadas moravam aqui; mudaram para lá sem mudar a conta.)
function reiniciar() {
  cerebro = criarCerebroGpsTv({ guardarVoltas: true, guardarPontos: true });
  sinal = criarSinalTv();
  novo = criarFiltroRepetidos();
  freadasSessao = criarFreadasDaSessao();
  ({ frenagem: frenagemSessao, ponto: pontoSessao } = casasDeFreada());
  leitorMotor = criarLeitorMotor();
  leitorCambio = criarLeitorCambio(); ultimoSnap = null;
  leitorEq = criarLeitorEquipamentos();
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
  ({ frenagem: frenagemSessao, ponto: pontoSessao } = casasDeFreada());
  leitorMotor = criarLeitorMotor();
  leitorCambio = criarLeitorCambio(); ultimoSnap = null;
  leitorEq.reiniciar();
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
// fetch(url, {headers}) que pede o GET ao Swift: um número por pedido; a resposta volta por P1TV.respostaPlano (um contador
// só para plano, histórico e o arquivo do replay).
const fetchPeloSwift = (pedir) => (url, opts) => new Promise((resolve) => {
  const id = ++seqPlano;
  pedidosPlano.set(id, resolve);
  pedir(id, url, JSON.stringify((opts && opts.headers) || {}));
});
function lerPlano(carroId, pedir, agoraIso) {
  if (typeof pedir !== 'function') return Promise.resolve(false);
  const fetchFn = fetchPeloSwift(pedir);
  return lerUltimoPlanoStint({ carroId, fetchFn, agoraIso: agoraIso || undefined })
    .then((r) => { if (r) planoLido = r; return !!r; });
}
// histórico das velocidades: a MESMA porta da TV do navegador (lerHistoricoVelocidades), pelo mesmo `pedir` e a mesma
// resposta (respostaPlano — os números de pedido são um só contador). true = leu; false = falhou (guarda o último).
function lerHistorico(carroId, pedir) {
  if (typeof pedir !== 'function') return Promise.resolve(false);
  const fetchFn = fetchPeloSwift(pedir);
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
function mapa(agoraMs) { return mapaDe(cerebro.snapshot(agoraMs)); }
/** Posição na pista + (09/11) a linha do trecho dourado: com `ouro` (recorde do trecho há até OURO_S), o pedaço da linha
 *  central daquele trecho sai pronto (trecho-dourado.js) — a tela só pinta. */
function posicaoDe(cer, b, s) {
  const pos = b.posicao(s);
  if (pos && pos.ouro) {
    const tr = ((s.trechos && s.trechos.lista) || [])[pos.ouro.trecho - 1];
    pos.ouro = { ...pos.ouro, linha: linhaDoTrecho(tr, cer._fracChegada, SENTIDO_BRASILIA) };
  }
  return pos;
}
function mapaDe(s) {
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
  ultimoSnap = s;   // CÂMBIO: onde o carro está quando a próxima amostra do motor chegar
  const e = sinal.estado(agoraMs);
  return quadroDe(s, { codigo: e.codigo, texto: e.texto, sats: num(e.sats) });
}
/** O quadro sobre um snapshot pronto e um selo (ao vivo: o do sinal; replay: «REPLAY dd/mm · hhHmm»). */
function quadroDe(s, selo) {
  const a = s.agora;
  const atual = s.voltaAtual;
  return {
    selo,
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

// ── REPLAY (motor de fundo) ─────────────────────────────────────────────────────────────────────────────────────
// O cérebro do replay é o MESMO da TV do navegador (mockup ~9637: criarCerebroGpsTv({ guardarVoltas, guardarPontos })).
// Cada replay ganha a SUA casa dos blocos, das freadas e um leitor do motor vazio (a página do replay da web recarrega e
// nasce assim; o canal ao vivo não alimenta o replay). O plano do stint e o histórico de velocidades são os do vivo:
// o Swift repassa os do motor da tela por usarPlano (a web usa o mesmo plano no replay, mockup 9211).
const arquivo = criarArquivoReplay({ criarCerebro: () => criarCerebroGpsTv({ guardarVoltas: true, guardarPontos: true }), orcamentoMs: 60 });
let doReplay = null;   // { geracao, blocos, freadas, leitor }
function fonteDoReplay() {
  const rp = arquivo.atual();
  if (!rp) { doReplay = null; return null; }
  if (!doReplay || doReplay.geracao !== rp.geracao) {
    doReplay = { geracao: rp.geracao, blocos: criarCerebroTvBlocosGps(), freadas: criarFreadasDaSessao(),
      ...casasDeFreada(), leitor: criarLeitorMotor(), cambio: criarLeitorCambio() };
  }
  return { rp, cerebro: rp.replay.cerebro(), t: rp.replay.tCerebro(), ...doReplay };
}
const vistaJson = () => JSON.stringify(arquivo.vista());

// ── PONTO IDEAL FORA DE DIA DE PISTA (10/11, motor de fundo) ──────────────────────────────────────────────────────
// Sem conta ao vivo, a aba Ponto ideal abre no último DIA gravado que dá conta, com as sessões dele juntas (10/11 ~15h, painel
// p1fast-ponto-ideal-camadas-1456 item 3 = A; regra e procura: web/command-box/cerebro/ponto-recente.js e pontoIdealDoDia,
// as MESMAS peças da TV do navegador). Baixa e processa pelo cache da janela do replay, uma sessão por vez.
const pontoRecente = criarPontoRecente({
  dias: () => arquivo.dias(),
  sessaoInteira: (id) => arquivo.sessaoInteira(id),
  // guardarFontes (11/11): a Curva inteira do dia é feita com a MESMA página e a MESMA Frenagem do dia (fontesDoPontoDoDia),
  // como a TV do navegador — a tela única nasce delas
  pacoteDoDia: (sessoes) => pontoIdealDoDia(sessoes, { guardarFontes: true }),
});
// a Curva inteira do dia (e o PLAY de cada curva, 11/11), feitos uma vez por pacote do Ponto ideal do dia
// TROCA DE QUADROS (11/11 ~23h): os 2 gráficos de ponto vieram da Frenagem para o Ponto ideal — vai junto a Frenagem do DIA
// (a MESMA que gerou o pacote, fontesDoPontoDoDia) ENXUTA: sem as séries de velocidade e G de cada volta (o grosso do pacote),
// que só o gráfico grande da aba Frenagem desenha. Uma cache por pacote (o do último dia e o da escolha não brigam).
const frenagemEnxuta = (FR) => (FR && Array.isArray(FR.trechos) ? { ...FR, trechos: FR.trechos.map((t) => ({ ...t, series: [] })) } : null);
const curvasFeitas = new WeakMap();
function curvaDoDia(P) {
  if (!P) return { C: null, play: null, frenagem: null };
  let d = curvasFeitas.get(P);
  if (!d) {
    const FD = fontesDoPontoDoDia(P), C = FD ? curvaDe(FD.pagina, FD.frenagem, P) : null;
    d = { C, play: FD ? playDe(FD.pagina, C) : null, frenagem: FD ? frenagemEnxuta(FD.frenagem) : null };
    curvasFeitas.set(P, d);
  }
  return d;
}
// BUSCA POR DATA e TODAS (11/11 ~23h, Flávio: «uma pesquisa lá em cima por data [...] ou um botão todas»): a regra e a carga
// moram em ponto-escolhido.js; aqui só se liga o arquivo (lista e sessão inteira pelo cache da janela do replay).
const pontoEscolhido = criarPontoEscolhido({
  dias: () => arquivo.dias(),
  sessaoInteira: (id) => arquivo.sessaoInteira(id),
  paginaDe: paginaDaSessao,
  pacoteDasPaginas: (pgs) => pontoIdealDasPaginas(pgs, { guardarFontes: true }),
});

// ── FRENAGEM · TODAS AS VOLTAS (motor de fundo) ─────────────────────────────────────────────────────────────────────
// Igual à cola da TV do navegador (mockup, ligarOutras): só começa quando o botão é apertado; lista do arquivo (limite 60),
// as OUTRAS_SESSOES_MAX mais novas, uma por vez. O JavaScriptCore não tem setTimeout: a folga entre uma sessão e outra é
// uma promessa já resolvida (a fila do Swift respira de qualquer jeito a cada GET, que volta por respostaPlano).
let outrasFetch = null, outras = null;
const sessaoNaTela = () => { const rp = arquivo.atual(); return (rp && rp.principal && rp.principal.sessao) || null; };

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
  /** Visão FRENAGEM POR TRECHO (09/11): { versao, pacote? } em texto JSON — pacote = analisarFrenagemPorTrecho pela casa
   *  criarFrenagemDaSessao (a MESMA da TV do navegador); só vem quando a versão é diferente de `versaoVista`. */
  frenagem(agoraMs, versaoVista) { return JSON.stringify(frenagemSessao.ler(cerebro, cerebro.snapshot(agoraMs), versaoVista)); },
  /** Visão PONTO IDEAL (09/11): { versao, pacote?, curva?, play? } em texto JSON — pacote = analisarPontoIdeal pela casa
   *  criarPontoIdealDaSessao (a MESMA da TV do navegador); curva (11/11) = a Curva inteira da tela única
   *  (curvaInteiraDoPacote sobre a mesma página e a mesma Frenagem); play (11/11) = playDoTrecho de cada curva da Curva
   *  inteira, na mesma ordem; todos só vêm quando a versão é diferente de `versaoVista`. */
  ponto(agoraMs, versaoVista) { return JSON.stringify(pontoSessao.ler(cerebro, cerebro.snapshot(agoraMs), versaoVista)); },
  /** A Curva inteira (da última versão entregue pela porta `ponto` — a da sessão ao vivo, ou a do replay quando ele está
   *  ligado) com a VOLTA ANALISADA dentro da freada (12/11, stint de até 50 voltas): { versao, volta, mesma? , curva?, play? }. */
  curvaComVolta(volta) {
    const f = arquivo && arquivo.atual() ? fonteDoReplay() : null;
    return JSON.stringify((f ? f.ponto : pontoSessao).comVolta(Number(volta)));
  },
  /** As visões da TV na ordem dos botões (coluna da direita) — [{id, nome, tecla}] em texto JSON. */
  visoes() { return JSON.stringify(VISOES); },
  /** Mensagem 'sample' do canal (motor; payload em texto JSON). Só conta e guarda o último valor de cada canal. */
  amostra(payloadJson, agoraMs) {
    let s;
    try { s = JSON.parse(payloadJson); } catch { return false; }
    leitorEq.amostra(s, agoraMs);
    leitorCambio.amostra(s, agoraMs, ultimoSnap);
    return leitorMotor.amostra(s, agoraMs);
  },
  /** Visão MOTOR em texto JSON (pacoteMotor de cerebro-tv-visoes.js). */
  motor(agoraMs) { return JSON.stringify(pacoteMotor(cerebro.snapshot(agoraMs), leitorMotor.estado(), agoraMs)); },
  /** Visão CÂMBIO em texto JSON (pacoteCambio de cerebro-tv-visoes.js; a conta da redução em cambio-reducoes.js). */
  cambio(agoraMs) { return JSON.stringify(pacoteCambio(cerebro.snapshot(agoraMs), leitorCambio.estado(agoraMs), leitorMotor.estado(), agoraMs)); },
  /** Visão EQUIPAMENTOS em texto JSON (pacoteEquipamentos de cerebro-tv-equipamentos.js). videoJson = { codigo, texto }
   *  do selo do vídeo da Apple TV (estadoVideo de video-tv.js, a mesma casa da TV do navegador) ou "null". */
  equipamentos(agoraMs, videoJson) {
    let video = null; try { video = JSON.parse(videoJson || 'null'); } catch { video = null; }
    return JSON.stringify(pacoteEquipamentos({ snap: cerebro.snapshot(agoraMs), amostras: leitorEq.estado(), video, agoraMs, replay: false }));
  },
  /** PLACAS da visão EQUIPAMENTOS (22/11): onde cada placa fica na tela — a MESMA conta da TV do navegador
   *  (web/command-box/placas-equipamentos.js). entradaJson = { W, H, carro, evitar, itens, anterior, escala } em texto JSON;
   *  devolve { modo, placas, lados } em texto JSON ("null" se a entrada não for JSON). */
  arrumarPlacas(entradaJson) {
    let e; try { e = JSON.parse(entradaJson); } catch { return 'null'; }
    return JSON.stringify(arrumarPlacas(e || {}));
  },
  /** Visão SUSPENSÃO em texto JSON (pacoteSuspensao de cerebro-tv-visoes.js). */
  suspensao(agoraMs) { return JSON.stringify(pacoteSuspensao(cerebro.snapshot(agoraMs))); },
  /** VISÃO GERAL em texto JSON: o pacote dos blocos da TV do navegador (blocos.pacote(s, {plano}) — quadro das curvas,
   *  plano, faixa, posição, nuvem G, tempo pela força G, stint), sobre o MESMO snapshot que as outras portas leem. */
  blocos(agoraMs) { return JSON.stringify(blocos.pacote(cerebro.snapshot(agoraMs), { plano: planoLido, historicoVel })); },
  /** O que o mapa da visão geral desenha por cima do rastro (curvas, trocas, traseira) em texto JSON. */
  mapa(agoraMs) { return JSON.stringify(mapa(agoraMs)); },
  /** Só a posição na pista (barra de baixo do mapa) — o compasso rápido do carro, como blocos.posicao da TV web. */
  posicao(agoraMs) { return JSON.stringify(posicaoDe(cerebro, blocos, cerebro.snapshot(agoraMs))); },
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

  // ── REPLAY POR DATA (só o motor de FUNDO chama estas portas) ──────────────────────────────────────────────────
  /** Liga o GET do arquivo da nuvem pelo `pedir` do Swift (a resposta volta por respostaPlano). */
  arquivoLigar(pedir) {
    if (typeof pedir !== 'function') return false;
    arquivo.ligar(fetchPeloSwift(pedir));
    outrasFetch = fetchPeloSwift(pedir);
    return true;
  },
  /** FRENAGEM, botão «todas as voltas» apertado: começa a carga das outras sessões (uma vez). false = arquivo não ligado. */
  frenagemOutrasPedir() {
    if (!outrasFetch) return false;
    if (!outras) {
      const f = outrasFetch;
      outras = criarOutrasSessoes({
        listar: () => listarSessoes({ limite: 60, fetch: f }),
        carregar: (id) => carregarSessaoReplay(id, { fetchFn: f, baixarSessao: (sid) => baixarSessao(sid, { fetch: f }) }),
        criarCerebro: () => criarCerebroGpsTv({ guardarVoltas: true, guardarPontos: true }),
        folga: () => Promise.resolve(),
      });
    }
    return outras.pedir(sessaoNaTela());
  },
  /** Mapa de calor: { versao, texto?, porTrecho? } em JSON — texto e pontos só quando a versão é outra que `versaoVista`;
   *  "null" = botão nunca apertado. A sessão do replay que está na tela não entra no mapa. */
  frenagemOutras(versaoVista) {
    if (!outras) return 'null';
    outras.usarAtual(sessaoNaTela());
    const e = outras.estado();
    if (e.versao === versaoVista) return JSON.stringify({ versao: e.versao });
    return JSON.stringify({ versao: e.versao, texto: textoDasOutras(e), porTrecho: e.juntas.porTrecho });
  },
  /** Abre a janela «REPLAY · ESCOLHER» (com replay tocando, começa do que toca). Devolve a vista em JSON. */
  /** 09/11: no arranque do motor do arquivo, baixa e indexa as sessões do dia mais recente (a janela as abre na hora). */
  arquivoPreCarregar() { arquivo.preCarregar(); return true; },
  /** 10/11: Ponto ideal sem conta ao vivo — começa (ou refaz, passados 10 min) a procura da sessão gravada mais recente. */
  pontoRecentePedir() { pontoRecente.pedir(); return true; },
  /** { versao, fase, rotulo, sessao, motivo, pacote?, curva?, play? } em JSON — pacote (e a Curva inteira do dia e o PLAY de
   *  cada curva, 11/11) só quando a versão é outra que `versaoVista`. */
  pontoRecente(versaoVista) {
    const r = pontoRecente.ler(versaoVista == null || versaoVista < 0 ? null : versaoVista);
    if (!r.pacote) return JSON.stringify(r);
    const d = curvaDoDia(r.pacote);
    return JSON.stringify({ ...r, curva: d.C, play: d.play, frenagem: d.frenagem });
  },
  /** 11/11 ~23h: escolha da busca do Ponto ideal — 'dia:AAAA-MM-DD', 'todas' ou '' (só lê a lista de datas). */
  pontoEscolhaPedir(escolha) {
    const q = String(escolha || '');
    pontoEscolhido.pedirDatas();
    if (q) pontoEscolhido.pedir(q);
    return true;
  },
  /** { versao, escolha, fase, feitas, total, rotulo, motivo, datas, texto, pacote?, curva?, play?, frenagem? } em JSON — o
   *  pacote (com a Curva inteira, o PLAY e a Frenagem enxuta da escolha) só quando a versão é outra que `versaoVista`. */
  pontoEscolha(versaoVista) {
    const r = pontoEscolhido.ler(versaoVista == null || versaoVista < 0 ? null : versaoVista);
    const texto = textoDaEscolha(r);
    if (!r.pacote) return JSON.stringify({ ...r, texto });
    const d = curvaDoDia(r.pacote);
    return JSON.stringify({ ...r, texto, curva: d.C, play: d.play, frenagem: d.frenagem });
  },
  escolhaAbrir() { arquivo.abrir(); return vistaJson(); },
  /** Um clique da janela: a (mes|dia|sessao|stint|volta|trecho|sem-comp|comp-dia|comp-sessao|comp-volta), v texto,
   *  n número (volta, ou k do stint), i trecho. Devolve a vista em JSON. */
  escolhaAcao(a, v, n, i) { arquivo.acao(a, v == null ? null : String(v), n, i); return vistaJson(); },
  /** A vista agora ("null" = janela fechada); vista.versao muda a cada mudança (download e índice chegam sozinhos). */
  escolhaVista() { return vistaJson(); },
  escolhaFechar() { arquivo.fechar(); return true; },
  /** Botão «Replay»: monta o replay com o que está escolhido. → { ok, motivo, aviso } em JSON. */
  escolhaReplay() { return JSON.stringify(arquivo.iniciar()); },
  /** O replay tocando: { rotuloCurto, rotuloComp, principal, comp } em JSON, ou "null" (ao vivo). */
  replayAtual() {
    const rp = arquivo.atual();
    return rp ? JSON.stringify({ rotuloCurto: rp.rotuloCurto, rotuloComp: rp.rotuloComp, principal: rp.principal, comp: rp.comp, geracao: rp.geracao }) : 'null';
  },
  /** Um quadro do replay: avança dtMs e devolve, sobre UM snapshot, a barra e o que `quais` pedir
   *  ('quadro,posicao,blocos,mapa,freadas,frenagem=<versão>,ponto=<versão>,motor,cambio,suspensao' — os MESMOS formatos das portas do ao vivo).
   *  "null" = sem replay. */
  replayTique(dtMs, quais) {
    const r = arquivo.tique(dtMs);
    const f = r && fonteDoReplay();
    if (!r || !f || f.t == null) return 'null';
    const s = f.cerebro.snapshot(f.t);
    const q = String(quais || '').split(',');
    const out = { barra: r.barra, fim: !!r.estado.fim, tCerebro: f.t };
    // 09/11: cérebro alcançando um pulo para frente (próxima volta, +5 s, linha do tempo) = só a barra («preparando N%»);
    // a tela segura o último quadro (o Swift só troca o que veio) em vez de mostrar o carro correndo até o ponto.
    if (r.estado.reconstruindo != null) return JSON.stringify(out);
    if (q.includes('quadro')) out.quadro = quadroDe(s, { codigo: 'replay', texto: f.rp.rotuloCurto, sats: null });
    if (q.includes('posicao')) out.posicao = posicaoDe(f.cerebro, f.blocos, s);
    // 11/11: no replay o plano vale pelo dia da GRAVAÇÃO (planoNoDia, a mesma casa da TV do navegador) — RESFRIAMENTO no cartão
    if (q.includes('blocos')) {
      const dia = (quandoDaSessao(f.rp.principal && f.rp.principal.sessao) || {}).dia || null;
      out.blocos = f.blocos.pacote(s, { plano: planoNoDia(planoLido, dia), historicoVel });
    }
    if (q.includes('mapa')) out.mapa = mapaDe(s);
    if (q.includes('freadas')) out.freadas = f.freadas.ler(f.cerebro, s);
    // 'frenagem=<versão que o Swift já tem>' (09/11): a visão Frenagem por trecho, com o pacote só quando mudou
    const fr = q.find((x) => x === 'frenagem' || x.startsWith('frenagem='));
    // REPLAY = coisa passada (09/11, Flávio: «jogou na nuvem, processa e já deixa o dado disponível»): a frenagem lê a
    // SESSÃO INTEIRA já processada, na hora — nunca só as voltas que já fecharam no relógio do replay.
    if (fr) {
      const si = f.rp.replay.sessaoInteira ? f.rp.replay.sessaoInteira() : null;
      out.frenagem = f.frenagem.ler(si ? si.cerebro : f.cerebro, si ? si.snap : s, fr.includes('=') ? Number(fr.split('=')[1]) : null);
    }
    // 'ponto=<versão>' (09/11): a visão Ponto ideal, também da SESSÃO INTEIRA (coisa passada), pacote só quando mudou
    const pi = q.find((x) => x === 'ponto' || x.startsWith('ponto='));
    if (pi) {
      const si = f.rp.replay.sessaoInteira ? f.rp.replay.sessaoInteira() : null;
      out.ponto = f.ponto.ler(si ? si.cerebro : f.cerebro, si ? si.snap : s, pi.includes('=') ? Number(pi.split('=')[1]) : null);
    }
    if (q.includes('motor')) out.motor = pacoteMotor(s, f.leitor.estado(), f.t);
    // CÂMBIO no replay: como a Vision, o canal do motor não toca no replay — o pacote diz que não há amostra (nunca número inventado)
    if (q.includes('cambio')) out.cambio = pacoteCambio(s, f.cambio.estado(f.t), f.leitor.estado(), f.t);
    if (q.includes('suspensao')) out.suspensao = pacoteSuspensao(s);
    // EQUIPAMENTOS no replay: o status da gravação que está tocando (o canal do motor não toca no replay; vídeo gravado o
    // app da Apple TV não toca — a câmera diz «sem vídeo neste replay»), como a TV do navegador
    if (q.includes('equipamentos')) out.equipamentos = pacoteEquipamentos({ snap: s, amostras: null, video: null, agoraMs: f.t, replay: true });
    return JSON.stringify(out);
  },
  /** Botão da barra ou do controle (anterior, menos, tocar, mais, proxima, velocidade, vel-menos, vel-mais, loop-trecho,
   *  loop-volta, ab, alternar, remoto-menos, remoto-mais, mexeu). */
  replayComando(acao) { return arquivo.comando(String(acao)); },
  /** Marcas das voltas na linha do tempo do replay: [{ n, x, descarte }] em JSON. */
  replayMarcas() { return JSON.stringify(arquivo.marcas()); },
  /** Sair do replay (Ao vivo). */
  replaySair() { arquivo.sair(); doReplay = null; return true; },
  /** Plano do stint e histórico de velocidades lidos pelo motor da tela (texto JSON; "null" = não leu) — o replay usa os mesmos. */
  usarPlano(planoJson, historicoJson) {
    try { const p = JSON.parse(planoJson); if (p) planoLido = p; } catch { /* guarda o último */ }
    try { const h = JSON.parse(historicoJson); if (h) historicoVel = h; } catch { /* guarda o último */ }
    return true;
  },
};
