// ============================================================================
// VISÕES DA TV — casa ÚNICA das contas das visões da TV do box (Flávio, 07/11/2026 ~02h25:
// «coloque os botões ali do lado direito [...] clica no botão, a gente muda aqui [...] a visão que a gente está olhando»
// — visão geral, frenagem, saúde do motor, suspensão; «depois a gente conversa sobre isso»).
//
// Módulo PURO (docs/CONTRATO_DADOS.md §2): recebe o pacote do cérebro da TV (cerebro-gps-tv.js → snapshot) e devolve o
// pacote de cada visão pronto para DESENHAR. A TV do navegador (mockup ?tv=1) e o app da Apple TV (ios/p1fast-tv, pelo
// pacote gerado de tools/entrada-cerebro.js) usam ESTE arquivo — nenhuma tela refaz conta.
//
// Regra de honestidade (sem dado fictício): visão sem fonte diz o que falta e de onde viria; nada de número de exemplo.
//  - FRENAGEM: a MESMA conta da tela «Freadas» do app da Apple TV (ios/p1fast-tv/Sources/TelaFreadas.swift, até 07/11 pelo
//    tools/entrada-cerebro.js): página da volta → analisarFreadas, sobre os pontos que o cérebro aceitou (opção
//    guardarPontos). Refeita só quando fecha volta nova. Desde o erro 4 (07/11) a página sai do cérebro AO VIVO
//    (criarPaginaAoVivo: só os pontos novos, voltas do snapshot dele) — o mesmo pacote de montarPaginaVolta, sem
//    recriar o cérebro e repassar a sessão inteira a cada volta (que travava a tela 0,4–0,9 s ao fechar volta).
//  - MOTOR: a injeção do carro é FuelTech (FT450 hoje, FT470 depois); a leitura dela pelo notebook ainda não existe
//    (fila da arquitetura, item 10). O canal tem a entrada 'sample' (formato de web/cockpit/cloud-bridge.js stripSample,
//    herdado da injeção antiga): o que chegar por ela aparece aqui, contado; nada chegou = a visão diz isso.
//    O que já existe do motor pelo GPS/G: trocas de marcha PROVÁVEIS (troca-marcha-g.js, via snapshot.voltas[i].trocas).
//  - SUSPENSÃO: não há sensor de curso da suspensão. O que existe: pancadas do G vertical (gVert do notebook) por volta e
//    os lugares que se repetem, e «traseira saiu» pelo giro (traseira-giro.js) — tudo já contado no cerebro-gps-tv.js.
// ============================================================================

import { criarPaginaAoVivo } from './cerebro-pagina-volta.js';
import { analisarFreadas } from './cerebro-freadas.js';
import { analisarFrenagemPorTrecho } from './cerebro-frenagem-trecho.js';
import { analisarPontoIdeal } from './cerebro-frenagem-custo.js';
import { PANCADA_G } from './cerebro-gps-tv.js';
import { FREOU_NO_PONTO_M, freouForaDoPonto } from './cerebro-tv-blocos-gps.js';
import { ESCALAS, SEM_AMOSTRA_MS, nbr } from './cerebro-tv-equipamentos.js';
import { FAIXAS_MOTOR, CONDICOES, VERSAO_FAIXAS, estadoDoCanal, criarVigiaMotor } from './motor-faixas.js';
import { LIMITE_RPM, ESCALA_ENVELOPE, envelopeRpm, corDaReducao, pctNaTela, piorReducao, curvaDaReducao, criarLeitorCambio } from './cambio-reducoes.js';

/** As visões da TV, na ordem dos botões (coluna da direita). tecla = atalho no teclado da TV do navegador.
 *  comPiloto = a visão mostra à esquerda a coluna do piloto da Visão geral (vídeo com a força G, carrinho, pista com a freada só de
 *  agora) — a TV do navegador (classe tv-com-piloto) e o app da Apple TV (VisionComPiloto) leem ESTA marca, nenhuma lista à mão. */
export const VISOES = Object.freeze([
  Object.freeze({ id: 'geral', nome: 'Visão geral', tecla: '1' }),
  Object.freeze({ id: 'frenagem', nome: 'Frenagem', tecla: '2' }),
  // PONTO IDEAL (09/11 ~22h30, painel p1fast-frenagem-grafico-unico-2232): a aba que junta ponto × saída × tempo
  Object.freeze({ id: 'ponto', nome: 'Ponto ideal', tecla: '3' }),
  // 22/11 (Flávio: «a aba Vision, que é a visão dos dados da FuelTech 470 na tela»): o NOME na tela é «Vision»; id e tecla 4 ficam.
  // 22/11 ~18h3x (Flávio: «no nome da aba nova, você botou Vision, bota FT470, espaço, Vision»): o botão é «FT470 Vision».
  Object.freeze({ id: 'motor', nome: 'FT470 Vision', tecla: '4', comPiloto: true }),
  Object.freeze({ id: 'suspensao', nome: 'Suspensão', tecla: '5' }),
  // EQUIPAMENTOS (21/11/2026): o Celta em 3D com o status de cada equipamento — conta em cerebro-tv-equipamentos.js.
  // 22/11 (Flávio: «a aba equipamentos passa a chamar de telemetria»): o NOME na tela é «Telemetria»; id e tecla 6 ficam.
  Object.freeze({ id: 'equipamentos', nome: 'Telemetria', tecla: '6' }),
  // CÂMBIO (26/11/2026 ~21h38, Flávio: «vamos criar uma aba câmbio [...] mantenha o gráfico do lado esquerdo [...] em cima do vídeo
  // dele andando, e no resto da tela, no mesmo padrão, no mesmo tamanho [...] as informações do câmbio»): a coluna do piloto da
  // FT470 Vision + o câmbio (pacoteCambio abaixo; a conta da redução mora em cambio-reducoes.js). Última da fila, tecla 7.
  Object.freeze({ id: 'cambio', nome: 'Câmbio', tecla: '7', comPiloto: true }),
]);

/** id válido de visão (o que vier da URL ou do controle); qualquer outro = visão geral. */
export function visaoDe(id) {
  const v = VISOES.find((x) => x.id === id);
  return v ? v.id : 'geral';
}

/** A visão mostra a coluna do piloto à esquerda? (a marca comPiloto do registro acima) */
export function visaoComPiloto(id) {
  const v = VISOES.find((x) => x.id === id);
  return !!(v && v.comPiloto);
}

/** Próxima/anterior na ordem dos botões (setas do teclado e do controle remoto), sem dar a volta. */
export function visaoVizinha(id, passo) {
  const i = VISOES.findIndex((x) => x.id === visaoDe(id));
  return VISOES[Math.max(0, Math.min(VISOES.length - 1, i + (passo > 0 ? 1 : -1)))].id;
}

const num = (v) => (typeof v === 'number' && Number.isFinite(v) ? v : null);
const xy = (p) => (p && p.x != null ? { x: p.x, y: p.y } : null);
const ponto = (p) => (p ? { m: num(p.m), x: num(p.x), y: num(p.y), kmh: num(p.kmh) } : null);
const r3 = (v) => Math.round(v * 1000) / 1000;
const r1 = (v) => Math.round(v * 10) / 10;

// ─────────────────────────────── FRENAGEM ───────────────────────────────

/** PacoteFreadas (cerebro-freadas.js) → recorte que a TV desenha: curva × volta, sem séries de gráfico nem trilha.
 *  (Morava em ios/p1fast-tv/tools/entrada-cerebro.js até 07/11; mudou para cá para a TV do navegador usar o MESMO.) */
export function freadasEnxuto(F) {
  return {
    ok: !!F.ok, motivo: F.motivo || null, temG: !!F.temG,
    noPontoM: FREOU_NO_PONTO_M,   // erro 10: a régua do «freou no ponto» que a tela escreve na legenda (a cor vem de foraDoPonto)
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
        foraDoPonto: freouForaDoPonto(num(p.vsRef && p.vsRef.freouM)),   // true = pinta (mais de noPontoM), false = no ponto, null = sem medida
      })),
    })),
  };
}

const SEM_VOLTA = Object.freeze({ ok: false, motivo: 'nenhuma volta fechada', temG: false, noPontoM: FREOU_NO_PONTO_M, ref: null, voltas: [], curvas: [] });

/**
 * Freadas da sessão até agora, refeitas só quando fecha volta nova, muda o descarte de alguma volta (o 'resfriamento'
 * chega depois, quando o carro para na volta seguinte ou a transmissão acaba), a transmissão acaba/volta, ou o
 * cérebro é outro (replay recria o cérebro). A página é montada com o MESMO fim de transmissão do snapshot
 * (snap.fresco / snap.parado.contada) — senão a parada em curso viraria descarte num lado e não no outro (07/11).
 * A última volta do snapshot entra na chave pela IDENTIDADE (erro 4, 07/11): snapshot de um quadro antes ou de outro
 * cérebro com o mesmo número de voltas não deixa o cache preso numa página velha.
 * @returns {{ ler(cerebro, snap): object, caminho(): object }}
 *   cerebro = criarCerebroGpsTv({ guardarVoltas: true, guardarPontos: true }); snap = cerebro.snapshot(...)
 */
export function criarFreadasDaSessao() {
  let pontosVistos = null, chaveVista = null, ultimaVista = null, cache = null;
  const pagina = criarPaginaAoVivo(), memo = new WeakMap();
  return {
    ler(cerebro, snap) {
      const pontos = cerebro && typeof cerebro.pontosAceitos === 'function' ? cerebro.pontosAceitos() : null;
      const voltas = snap && Array.isArray(snap.voltas) ? snap.voltas : [];
      const n = voltas.length;
      // a parada em curso já contou no cérebro da TV (transmissão acabou, ou parado > PARADA_S) = conta também na página
      const acabou = !!snap && (snap.fresco === false || !!(snap.parado && snap.parado.contada));
      const chave = n + '|' + voltas.map((v) => v.descarte || '').join(',') + '|' + (acabou ? 'fim' : 'vivo');
      const ultima = n ? voltas[n - 1] : null;
      if (cache && pontos === pontosVistos && chave === chaveVista && ultima === ultimaVista) return cache;
      pontosVistos = pontos; chaveVista = chave; ultimaVista = ultima;
      // sem a opção guardarPontos o cérebro devolve [] (nunca null): com volta fechada e nenhum ponto guardado, dizer o motivo
      if (!n) cache = SEM_VOLTA;
      else if (!pontos || !pontos.length) cache = { ...SEM_VOLTA, motivo: 'o cérebro não guarda os pontos (opção guardarPontos desligada)' };
      else cache = freadasEnxuto(analisarFreadas(pagina.ler(cerebro, { transmissaoAcabou: acabou }), { memo }));
      return cache;
    },
    /** Por onde saiu a última página das freadas (ao vivo, ou o caminho antigo e por quê) — régua e medição. */
    caminho() { return pagina.caminho(); },
  };
}

/**
 * FRENAGEM POR TRECHO (refeita do zero em 09/11/2026 com a comissão de frenagem — cerebro-frenagem-trecho.js): a MESMA
 * página ao vivo e a MESMA chave de refazer de criarFreadasDaSessao (só quando fecha volta, muda descarte ou a transmissão
 * acaba). A visão Frenagem da TV do navegador desenha ESTE pacote; o pacote antigo (criarFreadasDaSessao) continua para o
 * app da Apple TV até a tela dele ser refeita.
 * @returns {{ ler(cerebro, snap): object }}
 */
export function criarFrenagemDaSessao() {
  let pontosVistos = null, chaveVista = null, ultimaVista = null, cache = null, paginaVista = null;
  const pagina = criarPaginaAoVivo();
  return {
    /** a página da volta usada no último pacote (a aba Ponto ideal reaproveita: não remonta a página) */
    pagina() { return paginaVista; },
    ler(cerebro, snap) {
      const pontos = cerebro && typeof cerebro.pontosAceitos === 'function' ? cerebro.pontosAceitos() : null;
      const voltas = snap && Array.isArray(snap.voltas) ? snap.voltas : [];
      const n = voltas.length;
      const acabou = !!snap && (snap.fresco === false || !!(snap.parado && snap.parado.contada));
      const chave = n + '|' + voltas.map((v) => v.descarte || '').join(',') + '|' + (acabou ? 'fim' : 'vivo');
      const ultima = n ? voltas[n - 1] : null;
      if (cache && pontos === pontosVistos && chave === chaveVista && ultima === ultimaVista) return cache;
      pontosVistos = pontos; chaveVista = chave; ultimaVista = ultima;
      if (!n) cache = { ok: false, motivo: 'nenhuma volta fechada', temG: false, ref: null, voltas: [], trechos: [] };
      else if (!pontos || !pontos.length) cache = { ok: false, motivo: 'o cérebro não guarda os pontos (opção guardarPontos desligada)', temG: false, ref: null, voltas: [], trechos: [] };
      else { paginaVista = pagina.ler(cerebro, { transmissaoAcabou: acabou }); cache = analisarFrenagemPorTrecho(paginaVista); }
      return cache;
    },
  };
}

/**
 * PONTO IDEAL (09/11/2026, painel p1fast-frenagem-grafico-unico-2232 — cerebro-frenagem-custo.js): custo da freada em
 * segundos (curva + reta até a pisada mais cedo da curva seguinte). Reaproveita a casa da Frenagem passada (MESMA página
 * e MESMO pacote; não remonta nada) ou cria a sua. Refaz só quando o pacote da Frenagem muda.
 * @returns {{ ler(cerebro, snap): object }}
 */
export function criarPontoIdealDaSessao(frenagemCasa) {
  const casa = frenagemCasa || criarFrenagemDaSessao();
  let frVisto = null, cache = null;
  return {
    ler(cerebro, snap) {
      const fr = casa.ler(cerebro, snap);
      if (cache && fr === frVisto) return cache;
      frVisto = fr;
      cache = analisarPontoIdeal(casa.pagina(), fr);
      return cache;
    },
  };
}

/**
 * PONTO IDEAL DO DIA (10/11 ~15h, painel p1fast-ponto-ideal-camadas-1456 item 3 = A: «juntar todas as sessões do último dia
 * de pista»): fora de dia de pista a aba abre no último DIA inteiro (cerebro/ponto-recente.js). Cada sessão vira a MESMA
 * página da volta da tela (criarPaginaAoVivo, sessão inteira, transmissão acabada); as páginas viram UMA: voltas em ordem de
 * hora, renumeradas V1…Vn no dia (`nNaSessao` e `sessaoDoDia` guardam a origem), a lista de curvas da sessão mais recente.
 * Sessão com outra lista de curvas (outra pista) fica de fora. Depois, a MESMA conta (Frenagem → Ponto ideal).
 * Aviso de regra: a tendência das MIN_TENDENCIA voltas passa a contar voltas de sessões diferentes do mesmo dia SÓ nesta
 * abertura fora de dia de pista (no ao vivo e no replay segue uma sessão).
 * juntarPaginasDoDia(paginas) → página única (+ dia { sessoes, voltas }) ou null sem volta fechada.
 */
export function juntarPaginasDoDia(paginas) {
  const comVolta = (paginas || []).map((pg, k) => ({ pg, k }))
    .filter(({ pg }) => pg && Array.isArray(pg.voltas) && pg.voltas.length && pg.trechos && Array.isArray(pg.trechos.lista));
  if (!comVolta.length) return null;
  const ultima = comVolta[comVolta.length - 1].pg, nomes = (pg) => pg.trechos.lista.map(t => t && t.nome).join('|');
  const mesmas = comVolta.filter(({ pg }) => nomes(pg) === nomes(ultima));
  let n = 0;
  const voltas = [];
  mesmas.forEach(({ pg }, j) => { for (const v of pg.voltas) voltas.push({ ...v, n: ++n, nNaSessao: v.n, sessaoDoDia: j + 1 }); });
  // dia.de = posição (na lista recebida) de cada sessão que entrou com volta — o selo conta só essas
  return { ...ultima, voltas, sessao: { ...(ultima.sessao || {}), temG: mesmas.some(({ pg }) => !!(pg.sessao && pg.sessao.temG)) },
    dia: { sessoes: mesmas.length, voltas: n, de: mesmas.map(({ k }) => k) } };
}
/**
 * @param {Array<{cerebro, snap}|null>} sessoes  sessões do dia em ordem de hora (null = não abriu: fica de fora)
 * @param {object}  [o]
 * @param {boolean} [o.guardarFontes]  guarda a página e a Frenagem do dia para fontesDoPontoDoDia (só a TV web pede: a tela única
 *                                     faz a Curva inteira em cima delas). Sem pedir — o caminho do app da Apple TV — nada fica na memória.
 * @returns {object} PacotePontoIdeal + dia { sessoes, voltas } — ou { ok:false, motivo }
 */
const fontesDoDia = new WeakMap();   // pacote do Ponto ideal do dia → { pagina, frenagem } que o geraram
export function pontoIdealDoDia(sessoes, { guardarFontes = false } = {}) {
  return pontoIdealDasPaginas((sessoes || []).map(paginaDaSessao), { guardarFontes });
}
/** A página da volta de UMA sessão gravada inteira (null = não abriu). Busca por data / TODAS (11/11, ponto-escolhido.js):
 *  cada sessão vira a página na hora e o cérebro dela pode ser solto — as páginas é que se juntam. */
export function paginaDaSessao(si) {
  if (!si || !si.cerebro || !si.snap) return null;
  return criarPaginaAoVivo().ler(si.cerebro, { transmissaoAcabou: true });   // sessão gravada inteira: transmissão acabada
}
/** A MESMA conta de pontoIdealDoDia, a partir das páginas já montadas (em ordem de hora). */
export function pontoIdealDasPaginas(paginas, { guardarFontes = false } = {}) {
  const pg = juntarPaginasDoDia(paginas);
  if (!pg) return { ok: false, motivo: 'nenhuma volta fechada nas sessões do dia', trechos: [] };
  const fr = analisarFrenagemPorTrecho(pg), P = analisarPontoIdeal(pg, fr), R = { ...P, dia: pg.dia };
  if (guardarFontes) fontesDoDia.set(R, { pagina: pg, frenagem: fr });
  return R;
}
/**
 * De onde veio um pacote de pontoIdealDoDia: a página do dia (sessões juntas) e a Frenagem feita em cima dela.
 * Tela única do Ponto ideal (10/11 18h15): fora de dia de pista a Curva inteira é feita com ESTA página e ESTA Frenagem
 * (cerebro-curva-inteira.js) — a mesma conta do dia, sem remontar página nem refazer a Frenagem. O pacote em si não muda
 * (o que o app da Apple TV recebe é idêntico): a origem fica guardada do lado de fora, presa ao objeto do pacote.
 * @returns {{ pagina: object, frenagem: object } | null}  null = o pacote não nasceu de pontoIdealDoDia com guardarFontes (ou é cópia)
 */
export function fontesDoPontoDoDia(P) {
  return (P && typeof P === 'object' && fontesDoDia.get(P)) || null;
}

// ─────────────────────────────── MOTOR · VISION ───────────────────────────────
// 22/11/2026 (Flávio: «siga fazendo a implementação da aba Vision, que é a visão dos dados da FuelTech 470 na tela»): a visão
// «Motor» vira «Vision» — um mostrador de ponteiro por canal da central, no espírito dos painéis do app FuelTech Vision.
// Canais = os que o leitor da FuelTech já decodifica (ramo claude/ft450-fueltech-ftcan, FtcanDecoder.cs → T3000Sample), com
// os nomes do canal (docs/CONTRATO_DADOS.md, stripSample de web/cockpit/cloud-bridge.js). ESCALAS = as dos desenhos da
// Telemetria (cerebro-tv-equipamentos.js, fonte única): são o tamanho do desenho, NÃO limite do motor. As FAIXAS (ótima, atenção,
// risco), o LIMITE de cada canal e os CONJUNTOS de risco moram em motor-faixas.js (estudo de 22/11 ~19h, ordem do Flávio); o leitor
// passa cada amostra pela vigia dela e o pacoteMotor entrega tudo pronto — a tela só desenha e pisca.

/** Canais do motor que o canal ao vivo leva (evento 'sample'), na ordem dos mostradores da Vision. */
export const CANAIS_MOTOR = Object.freeze([
  Object.freeze({ chave: 'rpm', nome: 'Rotação', unidade: 'rpm', casas: 0, passo: 1000 }),
  Object.freeze({ chave: 'tpsPct', nome: 'Borboleta (TPS)', unidade: '%', casas: 0, passo: 10 }),
  Object.freeze({ chave: 'mapBar', nome: 'Pressão no coletor (MAP)', unidade: 'bar', casas: 2, passo: 0.25 }),
  Object.freeze({ chave: 'lambda', nome: 'Lambda (mistura)', unidade: '', casas: 2, passo: 0.1 }),
  Object.freeze({ chave: 'ignicaoAvancoDeg', nome: 'Avanço de ignição', unidade: '°', casas: 1, passo: 10 }),
  Object.freeze({ chave: 'injecaoDutyAPct', nome: 'Injeção (duty do banco A)', unidade: '%', casas: 0, passo: 10 }),
  Object.freeze({ chave: 'waterTempC', nome: 'Temperatura da água', unidade: '°C', casas: 0, passo: 20 }),
  Object.freeze({ chave: 'airTempC', nome: 'Temperatura do ar', unidade: '°C', casas: 0, passo: 10 }),
  Object.freeze({ chave: 'oilTempC', nome: 'Temperatura do óleo', unidade: '°C', casas: 0, passo: 25 }),
  Object.freeze({ chave: 'oilPressBar', nome: 'Pressão do óleo', unidade: 'bar', casas: 1, passo: 1 }),
  Object.freeze({ chave: 'fuelPressBar', nome: 'Pressão do combustível', unidade: 'bar', casas: 1, passo: 1 }),
  Object.freeze({ chave: 'batteryV', nome: 'Bateria', unidade: 'V', casas: 1, passo: 1 }),
]);
/** A marcha que a central informa: número grande no topo da Vision (não é ponteiro). */
export const CANAL_MARCHA = Object.freeze({ chave: 'marcha', nome: 'Marcha', unidade: '', casas: 0 });

/** O que a central FuelTech mede (guia FuelTech × P1 Fast de 04/11) e o canal ainda NÃO leva (o leitor não publica). */
export const MOTOR_SEM_LUGAR_NO_CANAL = Object.freeze([
  'lambda alvo e correção', 'tempo de injeção por bico', 'velocidade de cada roda',
]);

/** Leitor das amostras do motor que chegam pelo canal ('sample'). Só conta e guarda o último valor — conta nenhuma. */
/** Chaves da amostra que a vigia das faixas usa sem serem mostrador: G lateral (óleo no cárter) e pedal do freio (a freada corta o
 *  combustível — lambda «pobre» sem perigo, motor-faixas.js CONDICOES.carga). */
const EXTRAS_DA_VIGIA = Object.freeze(['accelYg', 'pedalFreioPct']);
export function criarLeitorMotor() {
  let n = 0, ultimaT = null, fonte = null;
  const lidos = CANAIS_MOTOR.concat([CANAL_MARCHA]);
  const canais = {};
  for (const c of lidos) canais[c.chave] = { n: 0, valor: null };
  let extras = {};
  const vigia = criarVigiaMotor();
  return {
    /** amostra = payload do evento 'sample' do canal; agoraMs = relógio da tela (o mesmo que vai no estado). */
    amostra(s, agoraMs) {
      if (!s || typeof s !== 'object') return false;
      let teve = false;
      for (const c of lidos) {
        const v = num(s[c.chave]);
        if (v != null) { canais[c.chave].n++; canais[c.chave].valor = v; teve = true; }
      }
      if (!teve) return false;
      n++; ultimaT = num(agoraMs); fonte = typeof s.source === 'string' ? s.source : null;
      // a vigia julga o instante: o último valor de cada canal + os extras desta amostra (G que não veio = sem G)
      extras = {};
      for (const k of EXTRAS_DA_VIGIA) extras[k] = num(s[k]);
      const valores = { ...extras };
      for (const c of lidos) valores[c.chave] = canais[c.chave].valor;
      vigia.avaliar(valores, ultimaT);
      return true;
    },
    estado() { return { n, ultimaT, fonte, canais: JSON.parse(JSON.stringify(canais)), vigia: vigia.estado() }; },
    reiniciar() { n = 0; ultimaT = null; fonte = null; extras = {}; vigia.reiniciar(); for (const k of Object.keys(canais)) canais[k] = { n: 0, valor: null }; },
  };
}

/** Faixa [de, até] (null = ponta da escala) → [fração de, fração até] na escala do desenho. */
function banda(b, esc) { return [fracEscala(b[0] == null ? esc[0] : b[0], esc), fracEscala(b[1] == null ? esc[1] : b[1], esc)]; }

/** Posição do ponteiro (0..1) dentro da escala do desenho; fora da escala encosta na ponta. */
function fracEscala(v, esc) {
  if (v == null || !esc) return null;
  const [a, b] = esc;
  return r3(Math.max(0, Math.min(1, (v - a) / (b - a))));
}

/** Pacote da visão MOTOR · VISION. snap = snapshot do cérebro; motor = criarLeitorMotor().estado() (ou null). */
export function pacoteMotor(snap, motor, agoraMs) {
  const m = motor || { n: 0, ultimaT: null, fonte: null, canais: {} };
  const haS = m.ultimaT != null && num(agoraMs) != null ? r3((agoraMs - m.ultimaT) / 1000) : null;
  const voltas = snap && Array.isArray(snap.voltas) ? snap.voltas : [];
  const km = m.canais[CANAL_MARCHA.chave] || { n: 0, valor: null };
  const vg = m.vigia || { valores: {}, extremos: {}, toques: {}, riscoAte: {}, conjuntos: [] };
  // TRANSMITINDO = a última amostra tem menos de SEM_AMOSTRA_MS (a mesma régua da Telemetria); parou = ponteiros apagados e
  // nada pisca (o risco é do instante — sem amostra fresca não há instante)
  const vivo = m.n > 0 && haS != null && haS * 1000 <= SEM_AMOSTRA_MS;
  // conjuntos de risco que ainda seguram neste instante (motor-faixas.js, SEGURA_RISCO_MS)
  const riscos = vivo ? vg.conjuntos.filter((r) => r.ate >= agoraMs)
    .map((r) => ({ id: r.id, nome: r.nome, sinais: r.sinais, membros: r.membros, desde: r.desde })) : [];
  return {
    nome: 'Vision',
    injecao: 'FuelTech FT470',
    temFonte: m.n > 0,
    vivo,
    amostras: m.n,
    fonte: m.fonte,
    ultimaHaS: haS,
    semFonteTexto: m.n > 0 ? null
      : 'Nenhuma amostra do motor chegou ao canal nesta sessão. A leitura da FuelTech pelo notebook ainda não existe (fila da arquitetura, item 10).',
    canais: CANAIS_MOTOR.map((c) => {
      const k = m.canais[c.chave] || { n: 0, valor: null };
      const esc = ESCALAS[c.chave];
      const valor = k.n ? k.valor : null;
      const fx = FAIXAS_MOTOR[c.chave] || null;
      const ext = vg.extremos[c.chave] || null, tq = vg.toques[c.chave] || null;
      const estado = valor == null ? null : estadoDoCanal(c.chave, valor, vg.valores);
      const lim = fx && fx.limite ? fx.limite : null;
      let alerta = null;
      if (vivo && valor != null && vg.riscoAte[c.chave] != null && vg.riscoAte[c.chave] >= agoraMs && lim) {
        alerta = { tipo: 'proprio', texto: (lim.lado === 'superior' ? 'acima do limite de ' : 'abaixo do limite de ') + nbr(lim.valor, c.casas) +
          (c.unidade ? ' ' + c.unidade : '') };
      } else if (vivo) {
        const conj = riscos.find((r) => r.membros.includes(c.chave));
        if (conj) alerta = { tipo: 'conjunto', texto: conj.nome };
      }
      return { chave: c.chave, nome: c.nome, unidade: c.unidade, casas: c.casas, valor, n: k.n,
        min: esc[0], max: esc[1], passo: c.passo, frac: fracEscala(valor, esc),
        // o estudo de 22/11 desenhado: frações da escala do desenho (0..1) — a tela não tem número de faixa nenhum
        faixa: fx && fx.otima ? {
          otima: banda(fx.otima, esc), atencao: fx.atencao.map((b) => banda(b, esc)), risco: fx.risco.map((b) => banda(b, esc)),
          limite: { valor: lim.valor, lado: lim.lado, frac: fracEscala(lim.valor, esc), texto: nbr(lim.valor, c.casas) },
          quando: fx.quando ? CONDICOES[fx.quando].texto : null,
        } : null,
        papel: fx && fx.papel ? fx.papel : null,
        estado,
        // o «ponteirinho» que fica marcado: o pior valor da sessão no lado do limite; bateu = passou do limite ao menos 1 vez
        extremo: ext && lim ? { valor: ext.valor, frac: fracEscala(ext.valor, esc), rotulo: lim.lado === 'superior' ? 'máx' : 'mín',
          texto: nbr(ext.valor, c.casas), bateu: !!(tq && tq.n > 0), toques: tq ? tq.n : 0 } : null,
        alerta,
      };
    }),
    riscos,
    emRisco: vivo && (riscos.length > 0 || Object.keys(vg.riscoAte).some((k) => vg.riscoAte[k] >= agoraMs)),
    faixasNota: VERSAO_FAIXAS,
    marcha: { valor: km.n ? km.valor : null, n: km.n },
    semLugarNoCanal: MOTOR_SEM_LUGAR_NO_CANAL.slice(),
    trocas: {
      provavel: true,
      total: snap && snap.trocas ? snap.trocas.total : 0,
      porVolta: voltas.map((v) => ({ n: v.n, tempoS: num(v.tempoS), descarte: v.descarte || null,
        trocas: typeof v.trocas === 'number' ? v.trocas : null, buracoMedioS: num(v.trocaBuracoMedioS) })),
      voltaAtual: snap && snap.trocas && Array.isArray(snap.trocas.volta) ? snap.trocas.volta.length : 0,
    },
  };
}

// ─────────────────────────────── CÂMBIO ───────────────────────────────
// 26/11/2026 ~21h38 (Flávio): a aba «Câmbio» — à esquerda a coluna do piloto (a mesma da FT470 Vision), no resto o câmbio: a marcha e
// a rotação de agora (o MESMO conta-giros da Vision, pintado com as faixas do envelope), cada redução no envelope dele — regra de
// 26/11 ~22h55: verde de 85% do limite até o limite, amarelo abaixo de 85%, vermelho acima do limite (conta em cambio-reducoes.js) —,
// as últimas reduções e, volta a volta, a marcha na mínima de cada curva NA COR da redução feita para aquela curva (a pior, se mais de
// uma) e a pior redução da volta. Sem a FT470 publicando: o aviso honesto, nenhum número de exemplo.

/** O leitor do câmbio da sessão (casa cambio-reducoes.js), aqui para a tela importar as visões de um lugar só. */
export { criarLeitorCambio };
/** Quantas reduções a tabela mostra (as mais novas) e quantas voltas a grade volta a volta. */
export const REDUCOES_NA_TELA = 8;
export const VOLTAS_NA_GRADE = 4;
/** Quantas reduções da sessão viram ponto na barra do envelope (as mais novas). */
export const PONTOS_NO_ENVELOPE = 60;

const ordinal = (g) => (num(g) == null ? '—' : Math.round(g) + 'ª');
/** A cor do envelope no vocabulário dos mostradores da Vision (ótima = verde, atenção = âmbar, risco = vermelho). */
const ESTADO_DO_ENVELOPE = Object.freeze({ verde: 'otima', amarelo: 'atencao', vermelho: 'risco' });
const CAMBIO_VAZIO = Object.freeze({ n: 0, nRpm: 0, nMarcha: 0, ultimaT: null, fonte: null, limite: LIMITE_RPM, marcha: null, marchaAgora: null,
  rpmAgora: null, cadenciaHz: null, medindo: null, reducoes: [], subidas: [], curvas: [] });

/**
 * Pacote da visão CÂMBIO. snap = snapshot do cérebro do GPS; cambio = criarLeitorCambio().estado(agoraMs); motor =
 * criarLeitorMotor().estado() (o conta-giros é o canal 'rpm' do pacoteMotor, o mesmo desenho da Vision).
 */
export function pacoteCambio(snap, cambio, motor, agoraMs) {
  const c = cambio || CAMBIO_VAZIO;
  const L = num(c.limite) || LIMITE_RPM, env = envelopeRpm(L);
  const haS = c.ultimaT != null && num(agoraMs) != null ? r3((agoraMs - c.ultimaT) / 1000) : null;
  const vivo = c.n > 0 && haS != null && haS * 1000 <= SEM_AMOSTRA_MS;
  const M = pacoteMotor(snap, motor, agoraMs);
  // o conta-giros da Vision (mesmo canal, mesma escala, mesmo ponteirinho e alerta), com as FAIXAS e o ESTADO do envelope da redução
  // (pedido de 26/11 ~22h55: «adequa todos os painéis, os gráficos, rotação, envelope, curva a curva»)
  const rpmVision = M.canais.find((x) => x.chave === 'rpm') || null;
  const escR = rpmVision ? [rpmVision.min, rpmVision.max] : null;
  const rpm = rpmVision ? { ...rpmVision,
    faixa: { otima: banda([env.verdeDesde, env.vermelhoAcimaDe], escR), atencao: [banda([null, env.verdeDesde], escR)],
      risco: [banda([env.vermelhoAcimaDe, null], escR)],
      limite: rpmVision.faixa ? rpmVision.faixa.limite : { valor: L, lado: 'superior', frac: fracEscala(L, escR), texto: nbr(L, 0) }, quando: null },
    estado: rpmVision.valor == null ? null : ESTADO_DO_ENVELOPE[corDaReducao(rpmVision.valor, L)] || null } : null;
  const esc = [ESCALA_ENVELOPE[0] * L, ESCALA_ENVELOPE[1] * L];
  const voltasSnap = snap && Array.isArray(snap.voltas) ? snap.voltas : [];
  const atual = snap && snap.voltaAtual ? snap.voltaAtual : null;
  const tela = (r) => r ? {
    seq: r.seq, volta: r.volta, voltaTexto: r.volta == null ? '—' : 'V' + r.volta, trecho: r.trecho || null,
    de: r.de, para: r.para, marchaTexto: ordinal(r.de) + ' → ' + ordinal(r.para),
    kmh: r.kmh, kmhTexto: r.kmh == null ? '—' : nbr(r.kmh, 0),
    pico: r.pico, picoTexto: r.pico == null ? '—' : nbr(r.pico, 0),
    pct: r.pct, pctTexto: r.pico == null ? '—' : pctNaTela(r.pico, L) + '%', cor: r.cor, frac: fracEscala(r.pico, esc),
    haS: num(agoraMs) != null && r.t != null ? r1((agoraMs - r.t) / 1000) : null,
    // onde e o resumo prontos (as duas telas escrevem igual): antes da 1ª volta não há volta nem trecho — diz isso, sem «—» solto
    ondeTexto: r.volta == null ? 'antes da 1ª volta' : [r.trecho, 'V' + r.volta].filter(Boolean).join(' · '),
    resumo: [ordinal(r.de) + ' → ' + ordinal(r.para), r.volta == null ? 'antes da 1ª volta' : [r.trecho, 'V' + r.volta].filter(Boolean).join(' · '),
      r.kmh == null ? null : nbr(r.kmh, 0) + ' km/h'].filter(Boolean).join(' · '),
  } : null;
  const reds = c.reducoes;
  const comCor = reds.filter((r) => r.cor);
  const pior = piorReducao(comCor, L);
  const conta = (lista) => ({ total: lista.length, verde: lista.filter((r) => r.cor === 'verde').length,
    amarelo: lista.filter((r) => r.cor === 'amarelo').length, vermelho: lista.filter((r) => r.cor === 'vermelho').length });

  // VOLTA A VOLTA: as últimas voltas (fechadas + a em curso) que têm leitura do câmbio
  const nsComDado = new Set(reds.map((r) => r.volta).concat(c.curvas.map((x) => x.volta), c.subidas.map((x) => x.volta)).filter((v) => v != null));
  const todas = voltasSnap.map((v) => v.n).concat(atual && Number.isInteger(atual.n) ? [atual.n] : [])
    .filter((v, i, a) => a.indexOf(v) === i);
  const ns = (todas.length ? todas : [...nsComDado].sort((a, b) => a - b)).filter((v) => nsComDado.has(v)).slice(-VOLTAS_NA_GRADE);
  const lista = snap && snap.trechos && Array.isArray(snap.trechos.lista) ? snap.trechos.lista : [];
  const curvasDaPista = lista.map((tr, k) => ({ i: k + 1, nome: tr.nome, tipo: tr.tipo })).filter((tr) => tr.tipo === 'curva');
  // sem a lista da pista (snapshot sem trechos) as curvas saem das próprias leituras, na ordem da pista (i)
  const curvasLinhas = curvasDaPista.length ? curvasDaPista
    : [...new Map(c.curvas.map((x) => [x.i, { i: x.i, nome: x.nome }])).values()].sort((a, b) => a.i - b.i);
  // cada redução → a curva que ela serviu (a do trecho dela, ou a 1ª curva depois da reta onde freou — casa: curvaDaReducao)
  const curvaDe = new Map(reds.map((r) => [r.seq, curvaDaReducao(r, lista)]));
  const voltaAVolta = {
    voltas: ns.map((n) => {
      const vs = voltasSnap.find((v) => v.n === n) || null, rv = reds.filter((r) => r.volta === n), sv = c.subidas.filter((x) => x.volta === n && x.rpm != null);
      const pv = piorReducao(rv, L);
      return { n, emCurso: !vs && !!atual && atual.n === n, tempoS: vs ? num(vs.tempoS) : null, descarte: vs ? vs.descarte || null : null,
        ...conta(rv), pior: pv ? { picoTexto: nbr(pv.pico, 0), pctTexto: pctNaTela(pv.pico, L) + '%', cor: pv.cor } : null,
        subidas: c.subidas.filter((x) => x.volta === n).length,
        rpmSubida: sv.length ? Math.round(sv.reduce((s, x) => s + x.rpm, 0) / sv.length) : null };
    }),
    // célula = a marcha na mínima da curva naquela volta, NA COR da redução feita para ela (a pior, se mais de uma; sem redução = sem
    // cor — a curva foi feita sem reduzir). Redução sem leitura da mínima: a cor aparece mesmo assim, com «—» no lugar da marcha.
    curvas: curvasLinhas.map((tr) => ({ i: tr.i, nome: tr.nome,
      marchas: ns.map((n) => {
        const x = c.curvas.find((q) => q.volta === n && q.i === tr.i);
        const rc = reds.filter((r) => { const cv = curvaDe.get(r.seq); return cv && cv.volta === n && cv.i === tr.i; });
        const pc = piorReducao(rc, L);
        if (!x && !pc) return null;
        return { marcha: x ? x.marcha : null, kmh: x ? x.kmh : null, cor: pc ? pc.cor : null, reducoes: rc.length,
          pctTexto: pc ? pctNaTela(pc.pico, L) + '%' : null };
      }) })),
  };

  return {
    nome: 'Câmbio',
    injecao: 'FuelTech FT470',
    temFonte: c.n > 0,
    temMarcha: c.nMarcha > 0,
    vivo,
    amostras: c.n,
    fonte: c.fonte,
    ultimaHaS: haS,
    cadenciaHz: c.cadenciaHz,
    semFonteTexto: c.n > 0 ? null
      : 'Nenhuma amostra do motor chegou ao canal nesta sessão. A leitura da FuelTech pelo notebook ainda não existe (fila da arquitetura, item 10).',
    semMarchaTexto: c.n > 0 && c.nMarcha === 0 ? 'A central não mandou a marcha nesta sessão: sem a marcha a redução não é medida.' : null,
    // o limite da leitura: pelo canal chegam ~5 leituras por segundo (o notebook publica assim) — o pico pode ter sido maior
    cadenciaTexto: c.cadenciaHz == null ? null : 'pico lido em ' + nbr(c.cadenciaHz, 0) + ' leituras por segundo' +
      (c.cadenciaHz < 50 ? ' — o pico real pode ter sido maior' : ''),
    marcha: { valor: c.marchaAgora != null && c.marchaAgora >= 1 ? c.marchaAgora : null, neutro: c.marchaAgora === 0, n: c.nMarcha },
    rpm,
    // a barra na ordem da escala (amarelo · verde · vermelho); a legenda e os textos acham a faixa pela COR (porCor), nunca pela posição
    envelope: {
      limite: L, limiteTexto: nbr(L, 0), verdeDesde: env.verdeDesde, verdeDesdeTexto: nbr(env.verdeDesde, 0),
      escala: esc, escalaTexto: [nbr(esc[0], 0), nbr(esc[1], 0)], fracLimite: fracEscala(L, esc), fracVerde: fracEscala(env.verdeDesde, esc),
      faixas: [
        { cor: 'amarelo', de: 0, ate: fracEscala(env.verdeDesde, esc), texto: 'abaixo de ' + nbr(env.verdeDesde, 0) },
        { cor: 'verde', de: fracEscala(env.verdeDesde, esc), ate: fracEscala(env.vermelhoAcimaDe, esc), texto: nbr(env.verdeDesde, 0) + ' a ' + nbr(env.vermelhoAcimaDe, 0) },
        { cor: 'vermelho', de: fracEscala(env.vermelhoAcimaDe, esc), ate: 1, texto: 'acima de ' + nbr(env.vermelhoAcimaDe, 0) },
      ],
      porCor: { verde: nbr(env.verdeDesde, 0) + ' a ' + nbr(env.vermelhoAcimaDe, 0), amarelo: 'abaixo de ' + nbr(env.verdeDesde, 0),
        vermelho: 'acima de ' + nbr(env.vermelhoAcimaDe, 0) },
      regraTexto: 'verde de 85% do limite até o limite · amarelo abaixo de 85% · vermelho acima do limite',
      nota: 'limite de redução = rotação máxima do motor (' + VERSAO_FAIXAS + ')',
    },
    contagem: conta(reds),
    medindo: c.medindo ? { marchaTexto: ordinal(c.medindo.de) + ' → ' + ordinal(c.medindo.para) } : null,
    ultima: tela(reds.length ? reds[reds.length - 1] : null),
    pior: tela(pior),
    reducoes: reds.slice(-REDUCOES_NA_TELA).reverse().map(tela),
    pontos: comCor.slice(-PONTOS_NO_ENVELOPE).map((r, k, a) => ({ frac: fracEscala(r.pico, esc), cor: r.cor, ultima: k === a.length - 1 })),
    voltaAVolta,
  };
}

// ─────────────────────────────── SUSPENSÃO ───────────────────────────────

function mediana(xs) {
  const a = xs.filter((x) => x != null).slice().sort((p, q) => p - q);
  if (!a.length) return null;
  return a.length % 2 ? a[(a.length - 1) / 2] : (a[a.length / 2 - 1] + a[a.length / 2]) / 2;
}

/** Nome do trecho (curva ou reta) que contém a fração p da volta (trecho pode passar pela chegada). */
function trechoDe(lista, p) {
  if (!Array.isArray(lista)) return null;
  for (const t of lista) {
    const dentro = t.de <= t.ate ? p >= t.de && p < t.ate : p >= t.de || p < t.ate;
    if (dentro) return t.nome;
  }
  return null;
}

/** Quantos lugares repetidos a visão mostra (mapa + tabela). */
export const LUGARES_NA_TELA = 8;

/** Os lugares que a TV mostra: os que se repetem em MAIS voltas e, no empate, os de MAIOR pancada (|G|); depois na
 *  ordem da pista. (Até 07/11 03h1x eram os 8 primeiros da lista do cérebro — empate em voltas = ordem da pista —, e
 *  numa sessão com dezenas de lugares só o começo da volta aparecia.) A lista do cérebro não muda: a visão geral usa. */
export function lugaresDaTela(lugaresRepetidos) {
  const todos = Array.isArray(lugaresRepetidos) ? lugaresRepetidos : [];
  return todos.map((l, i) => ({ l, i }))
    .sort((a, b) => b.l.voltas.length - a.l.voltas.length
      || Math.abs(num(b.l.maxG) || 0) - Math.abs(num(a.l.maxG) || 0) || a.i - b.i)
    .slice(0, LUGARES_NA_TELA).map((o) => o.l)
    .sort((a, b) => a.frac - b.frac);
}

/** Pacote da visão SUSPENSÃO. snap = snapshot do cérebro da TV. */
export function pacoteSuspensao(snap) {
  const s = snap || {};
  const pc = s.pancadas || { temGVert: false, total: 0, volta: [], lugaresRepetidos: [] };
  const tr = s.traseira || { temGiro: false, sinalAprendido: false, total: 0, volta: [] };
  const voltas = Array.isArray(s.voltas) ? s.voltas : [];
  const distVolta = mediana(voltas.map((v) => num(v.distM)));   // só com a opção guardarVoltas
  const lista = s.trechos && s.trechos.lista;
  return {
    temSensorCurso: false,
    semSensorTexto: 'O carro não tem sensor de curso da suspensão. O que existe hoje sai do RaceBox: pancadas do G vertical e a traseira saindo pelo giro.',
    pancadas: {
      temGVert: !!pc.temGVert,
      limiteG: PANCADA_G,
      total: pc.total || 0,
      voltaAtual: Array.isArray(pc.volta) ? pc.volta.length : 0,
      // leituras do G vertical com o carro andando e quantas passam do limite (muita leitura acima = vibração do carro)
      leituras: pc.leituras || 0,
      pctAcima: pc.leituras ? Math.round((1000 * (pc.leiturasAcima || 0)) / pc.leituras) / 10 : null,
      porVolta: voltas.map((v) => ({ n: v.n, tempoS: num(v.tempoS), descarte: v.descarte || null,
        pancadas: typeof v.pancadas === 'number' ? v.pancadas : 0, maxG: num(v.pancadaMaxG) })),
      lugaresTotal: Array.isArray(pc.lugaresRepetidos) ? pc.lugaresRepetidos.length : 0,
      lugares: lugaresDaTela(pc.lugaresRepetidos).map((l) => ({
        frac: l.frac, m: distVolta != null ? Math.round(l.frac * distVolta) : null, trecho: trechoDe(lista, l.frac),
        voltas: l.voltas.slice(), n: l.n, maxG: num(l.maxG), x: num(l.x), y: num(l.y) })),
    },
    traseira: {
      provavel: true, aConferir: tr.aConferir !== false,
      temGiro: !!tr.temGiro, sinalAprendido: !!tr.sinalAprendido,
      total: tr.total || 0,
      voltaAtual: Array.isArray(tr.volta) ? tr.volta.length : 0,
      porVolta: voltas.map((v) => ({ n: v.n, traseira: typeof v.traseira === 'number' ? v.traseira : 0, maxDps: num(v.traseiraMaxDps) })),
    },
  };
}

export default { VISOES, visaoDe, visaoVizinha, visaoComPiloto, freadasEnxuto, criarFreadasDaSessao, criarPontoIdealDaSessao, juntarPaginasDoDia, pontoIdealDoDia, fontesDoPontoDoDia, CANAIS_MOTOR, CANAL_MARCHA, MOTOR_SEM_LUGAR_NO_CANAL,
  criarLeitorMotor, pacoteMotor, criarLeitorCambio, pacoteCambio, REDUCOES_NA_TELA, VOLTAS_NA_GRADE, PONTOS_NO_ENVELOPE, LUGARES_NA_TELA, lugaresDaTela, pacoteSuspensao };
