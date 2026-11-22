// ============================================================================
// FAIXAS DO MOTOR — casa ÚNICA (docs/CONTRATO_DADOS.md) da faixa ótima, da faixa de atenção, da faixa de risco e do LIMITE de
// cada canal da FuelTech FT470, e dos CONJUNTOS que juntos põem o carro em risco. Aba VISION da TV (web e Apple TV).
//
// Pedido do Flávio, 22/11/2026 ~19h1x: «em cada relógio lá da telemetria coloca a faixa ótima dele e a faixa de risco. se algum
// elemento estiver apontando para risco, ou o conjunto deles é que aponta para risco, você vai piscar elegantemente [...] o fundo
// dele inteiro oscilando em vermelho, dele e do conjunto que ele tem a ver [...] se você tem dois ou três ou quatro itens que ficam
// numa condição, o carro começa a ficar em risco, isso é o estudo que você quer que você faça» e «para cada item, coloca o limite
// dele, às vezes é superior, às vezes é inferior [...] aquele ponteirinho que é quando ele bate no limite, fica marcadinho lá».
//
// O ESTUDO (22/11). Motor do carro = GM Família 2 2.2 16V aspirado, a ÁLCOOL, 4 TBIs, FuelTech FT470, Brasília ~1.100 m (memória
// do projeto, guia FuelTech × P1 Fast de 04/11). Números = REFERÊNCIA de mercado para esse tipo de motor, NÃO medidos neste motor:
// o preparador confirma ou ajusta AQUI (um lugar só; as telas não têm número de faixa nenhum).
//  - Rotação: faixa de força de um 2.2 16V de pista 4.500–6.800; acima de 7.200 = giro além do que o trem de válvulas aguenta.
//  - Lambda (álcool, pé no fundo): alvo 0,82–0,86 (guia 04/11), aceito até 0,88; pobre > 0,90–0,92 com carga = queima quente,
//    pistão em risco. Só vale COM CARGA: na freada há corte de combustível e a sonda lê «pobre» sem perigo (guia 04/11).
//  - Avanço de ignição com carga: 24–34° é o normal de álcool com compressão alta; > 38° com carga = batida de pino provável.
//  - Injeção (duty): até 80% folgado; > 85% = bico no limite (regra do bico, guia 04/11).
//  - Água: 80–96 °C; > 102 °C = perto de ferver no sistema pressurizado. Ar admitido: até 40 °C; > 50 °C = perda e detonação.
//  - Óleo: 90–115 °C; > 125 °C = óleo perde viscosidade. Pressão do óleo (motor girando > 2.500 rpm): 3,5–6,5 bar; < 1,5 bar =
//    bronzina em risco (limite INFERIOR). Pressão relativa: cerca de 0,6 bar a cada 1.000 rpm é o mínimo saudável.
//  - Combustível (regulador ~3,5 bar): 3,2–4,0; < 2,8 = bomba/regulador ou tanque derramando em curva (limite INFERIOR).
//  - Bateria (motor ligado, alternador carregando): 13,2–14,6 V; < 12,5 V = bico abre atrasado e faísca fraca (limite INFERIOR).
//  - Borboleta (TPS) e MAP não têm risco sozinhos: dizem a CARGA do motor e entram nos conjuntos.
// CONJUNTOS (o «dois, três ou quatro itens» dele): cada um junta sinais que, sozinhos, estão só em atenção (âmbar) — com 2 ou mais
// ao mesmo tempo, o conjunto inteiro fica em RISCO e todos os seus mostradores piscam: detonação, lubrificação, superaquecimento,
// falta de combustível e problema elétrico (os quatro últimos saem do guia de 04/11: «combustível balançando», «regra do bico»,
// «bateria < 12,5 V junto com lambda fora»).
//
// Módulo PURO: valores entram, estados saem. Não fala com rede, não desenha. A vigia guarda, por canal, o PIOR valor da sessão no
// lado do limite (o «ponteirinho» que fica marcado) e quantas vezes ele passou do limite; o risco SEGURA SEGURA_RISCO_MS depois de
// sumir (o fundo não pisca liga-desliga a cada amostra).
// ============================================================================

export const VERSAO_FAIXAS = 'estudo 22/11/2026 · motor 2.2 16V aspirado a álcool · referência, o preparador confirma';
/** O risco continua aceso este tanto depois que a condição some (sem pisca-pisca a cada amostra). */
export const SEGURA_RISCO_MS = 2000;

/** Condições em que a faixa de um canal vale (fora delas o canal não é julgado: estado 'fora'). */
export const CONDICOES = Object.freeze({
  // sem pé no freio: na freada a central corta o combustível e a sonda lê «pobre» sem perigo (guia 04/11) — e a borboleta ainda está
  // fechando quando o corte começa (22/11, 327 alarmes falsos de lambda na gravação de 31/10 antes desta regra)
  carga: Object.freeze({ texto: 'com carga (borboleta a partir de 60%, sem freio)',
    vale: (v) => num(v.tpsPct) != null && v.tpsPct >= 60 && !(num(v.pedalFreioPct) != null && v.pedalFreioPct >= 5) }),
  girando: Object.freeze({ texto: 'motor acima de 2.500 rpm', vale: (v) => num(v.rpm) != null && v.rpm >= 2500 }),
  ligado: Object.freeze({ texto: 'motor ligado (acima de 1.200 rpm)', vale: (v) => num(v.rpm) != null && v.rpm >= 1200 }),
  giroAlto: Object.freeze({ texto: 'motor acima de 4.000 rpm', vale: (v) => num(v.rpm) != null && v.rpm >= 4000 }),
});

// faixa = [de, até]; null numa ponta = até a ponta da escala. limite.lado: 'superior' (passar para cima é risco) ou 'inferior'.
const F = (de, ate) => Object.freeze([de, ate]);
export const FAIXAS_MOTOR = Object.freeze({
  rpm: Object.freeze({ otima: F(4500, 6800), atencao: Object.freeze([F(6800, 7200)]), risco: Object.freeze([F(7200, null)]),
    limite: Object.freeze({ valor: 7200, lado: 'superior' }), quando: null }),
  tpsPct: Object.freeze({ papel: 'carga do motor · entra nos conjuntos' }),
  mapBar: Object.freeze({ papel: 'carga do motor · entra nos conjuntos' }),
  lambda: Object.freeze({ otima: F(0.82, 0.88), atencao: Object.freeze([F(0.88, 0.92), F(null, 0.78)]), risco: Object.freeze([F(0.92, null)]),
    limite: Object.freeze({ valor: 0.92, lado: 'superior' }), quando: 'carga' }),
  ignicaoAvancoDeg: Object.freeze({ otima: F(24, 34), atencao: Object.freeze([F(34, 38)]), risco: Object.freeze([F(38, null)]),
    limite: Object.freeze({ valor: 38, lado: 'superior' }), quando: 'carga' }),
  injecaoDutyAPct: Object.freeze({ otima: F(null, 80), atencao: Object.freeze([F(80, 85)]), risco: Object.freeze([F(85, null)]),
    limite: Object.freeze({ valor: 85, lado: 'superior' }), quando: null }),
  waterTempC: Object.freeze({ otima: F(80, 96), atencao: Object.freeze([F(96, 102)]), risco: Object.freeze([F(102, null)]),
    limite: Object.freeze({ valor: 102, lado: 'superior' }), quando: null }),
  airTempC: Object.freeze({ otima: F(null, 40), atencao: Object.freeze([F(40, 50)]), risco: Object.freeze([F(50, null)]),
    limite: Object.freeze({ valor: 50, lado: 'superior' }), quando: null }),
  oilTempC: Object.freeze({ otima: F(90, 115), atencao: Object.freeze([F(115, 125)]), risco: Object.freeze([F(125, null)]),
    limite: Object.freeze({ valor: 125, lado: 'superior' }), quando: null }),
  oilPressBar: Object.freeze({ otima: F(3.5, 6.5), atencao: Object.freeze([F(1.5, 2.5)]), risco: Object.freeze([F(null, 1.5)]),
    limite: Object.freeze({ valor: 1.5, lado: 'inferior' }), quando: 'girando' }),
  fuelPressBar: Object.freeze({ otima: F(3.2, 4.0), atencao: Object.freeze([F(2.8, 3.2)]), risco: Object.freeze([F(null, 2.8)]),
    limite: Object.freeze({ valor: 2.8, lado: 'inferior' }), quando: 'ligado' }),
  batteryV: Object.freeze({ otima: F(13.2, 14.6), atencao: Object.freeze([F(12.5, 13.2)]), risco: Object.freeze([F(null, 12.5), F(15.2, null)]),
    limite: Object.freeze({ valor: 12.5, lado: 'inferior' }), quando: 'ligado' }),
});

const num = (v) => (typeof v === 'number' && Number.isFinite(v) ? v : null);
const dentro = (v, f) => (f[0] == null || v >= f[0]) && (f[1] == null || v < f[1]);
/** O canal está na condição em que a faixa dele vale? (sem condição = sempre) */
export function condicaoVale(chave, valores) {
  const fx = FAIXAS_MOTOR[chave];
  if (!fx || !fx.quando) return true;
  return CONDICOES[fx.quando].vale(valores || {});
}

/**
 * Estado de um canal: 'risco' | 'atencao' | 'otima' | 'normal' (fora da ótima, sem atenção) | 'fora' (condição não vale) |
 * null (sem leitura ou canal sem faixa).
 */
export function estadoDoCanal(chave, v, valores) {
  const fx = FAIXAS_MOTOR[chave];
  if (num(v) == null || !fx || !fx.otima) return null;
  if (!condicaoVale(chave, valores)) return 'fora';
  if (fx.risco.some((f) => dentro(v, f))) return 'risco';
  if (fx.atencao.some((f) => dentro(v, f))) return 'atencao';
  if (dentro(v, fx.otima)) return 'otima';
  return 'normal';
}
/** Atenção ou pior (o «item que sozinho não está em vermelho» que entra no conjunto). */
const pesado = (chave, v, valores) => { const e = estadoDoCanal(chave, v, valores); return e === 'atencao' || e === 'risco'; };

/** Os conjuntos de risco. sinais: cada um com o canal que ele acende (para a tela) e o teste sobre os valores do instante. */
export const CONJUNTOS_RISCO = Object.freeze([
  Object.freeze({ id: 'detonacao', nome: 'Risco de detonação', quando: 'carga', minimo: 2,
    membros: Object.freeze(['lambda', 'ignicaoAvancoDeg', 'airTempC', 'waterTempC', 'tpsPct', 'mapBar']),
    sinais: Object.freeze([
      { chave: 'lambda', texto: 'mistura pobre com carga', ativo: (v) => num(v.lambda) != null && v.lambda >= FAIXAS_MOTOR.lambda.otima[1] },
      { chave: 'ignicaoAvancoDeg', texto: 'avanço alto', ativo: (v) => pesado('ignicaoAvancoDeg', v.ignicaoAvancoDeg, v) },
      { chave: 'airTempC', texto: 'ar admitido quente', ativo: (v) => pesado('airTempC', v.airTempC, v) },
      { chave: 'waterTempC', texto: 'água quente', ativo: (v) => pesado('waterTempC', v.waterTempC, v) },
    ]) }),
  Object.freeze({ id: 'lubrificacao', nome: 'Risco de lubrificação', quando: 'giroAlto', minimo: 2, obrigatorio: 'oilPressBar',
    membros: Object.freeze(['oilPressBar', 'oilTempC', 'rpm']),
    sinais: Object.freeze([
      { chave: 'oilPressBar', texto: 'pressão do óleo baixa para o giro',
        ativo: (v) => num(v.oilPressBar) != null && num(v.rpm) != null && v.oilPressBar < (v.rpm / 1000) * PRESSAO_OLEO_POR_MIL_RPM },
      { chave: 'oilTempC', texto: 'óleo quente', ativo: (v) => pesado('oilTempC', v.oilTempC, v) },
      { chave: 'rpm', texto: 'curva forte (óleo corre no cárter)', ativo: (v) => num(v.accelYg) != null && Math.abs(v.accelYg) >= CURVA_FORTE_G },
      { chave: 'waterTempC', texto: 'água quente', ativo: (v) => pesado('waterTempC', v.waterTempC, v) },
    ]) }),
  Object.freeze({ id: 'superaquecimento', nome: 'Risco de superaquecimento', quando: 'ligado', minimo: 2,
    membros: Object.freeze(['waterTempC', 'oilTempC', 'airTempC']),
    sinais: Object.freeze([
      { chave: 'waterTempC', texto: 'água quente', ativo: (v) => pesado('waterTempC', v.waterTempC, v) },
      { chave: 'oilTempC', texto: 'óleo quente', ativo: (v) => pesado('oilTempC', v.oilTempC, v) },
      { chave: 'airTempC', texto: 'ar admitido quente', ativo: (v) => pesado('airTempC', v.airTempC, v) },
    ]) }),
  Object.freeze({ id: 'alimentacao', nome: 'Risco de faltar combustível', quando: 'carga', minimo: 2,
    membros: Object.freeze(['fuelPressBar', 'lambda', 'injecaoDutyAPct']),
    sinais: Object.freeze([
      { chave: 'fuelPressBar', texto: 'pressão do combustível caindo', ativo: (v) => pesado('fuelPressBar', v.fuelPressBar, v) },
      { chave: 'lambda', texto: 'mistura pobre com carga', ativo: (v) => num(v.lambda) != null && v.lambda >= FAIXAS_MOTOR.lambda.otima[1] },
      { chave: 'injecaoDutyAPct', texto: 'bico perto do limite', ativo: (v) => pesado('injecaoDutyAPct', v.injecaoDutyAPct, v) },
    ]) }),
  Object.freeze({ id: 'eletrica', nome: 'Risco elétrico', quando: 'ligado', minimo: 2,
    membros: Object.freeze(['batteryV', 'lambda']),
    sinais: Object.freeze([
      { chave: 'batteryV', texto: 'bateria baixa', ativo: (v) => pesado('batteryV', v.batteryV, v) },
      { chave: 'lambda', texto: 'mistura fora do alvo com carga', ativo: (v) => CONDICOES.carga.vale(v) && pesado('lambda', v.lambda, v) },
    ]) }),
]);
/** Pressão do óleo mínima saudável por 1.000 rpm (≈ 6.000 rpm → 3,6 bar). */
export const PRESSAO_OLEO_POR_MIL_RPM = 0.6;
/** G lateral a partir do qual a curva é «forte» para o óleo do cárter. */
export const CURVA_FORTE_G = 0.9;

/** Os conjuntos ativos agora: [{ id, nome, sinais: [{chave, texto}], membros }]. Só pelos valores do instante (sem segurar). */
export function conjuntosAtivos(valores) {
  const v = valores || {};
  const out = [];
  for (const c of CONJUNTOS_RISCO) {
    if (c.quando && !CONDICOES[c.quando].vale(v)) continue;
    const acesos = c.sinais.filter((s) => s.ativo(v));
    if (acesos.length < c.minimo) continue;
    if (c.obrigatorio && !acesos.some((s) => s.chave === c.obrigatorio)) continue;
    out.push({ id: c.id, nome: c.nome, sinais: acesos.map((s) => ({ chave: s.chave, texto: s.texto })), membros: c.membros.slice() });
  }
  return out;
}

/** Passou do limite (no lado dele)? */
export function passouDoLimite(chave, v) {
  const fx = FAIXAS_MOTOR[chave];
  if (!fx || !fx.limite || num(v) == null) return false;
  return fx.limite.lado === 'superior' ? v >= fx.limite.valor : v <= fx.limite.valor;
}

/**
 * VIGIA da sessão: a cada amostra (valores = o último valor de cada canal, já juntado pelo leitor), guarda
 *  - o pior valor do canal no lado do limite, só quando a condição da faixa vale (o «ponteirinho» que fica marcado);
 *  - quantas vezes o canal PASSOU do limite (entrada, não amostra) e quando foi a última;
 *  - até quando o risco de cada canal e de cada conjunto segura aceso (SEGURA_RISCO_MS).
 */
export function criarVigiaMotor({ seguraMs = SEGURA_RISCO_MS } = {}) {
  let extremos = {}, toques = {}, riscoAte = {}, conjAte = {}, ultimo = null;
  return {
    avaliar(valores, agoraMs) {
      const t = num(agoraMs);
      if (!valores || t == null) return;
      ultimo = { valores: { ...valores }, t };
      for (const [chave, fx] of Object.entries(FAIXAS_MOTOR)) {
        const v = num(valores[chave]);
        if (v == null || !fx.limite) continue;
        if (!condicaoVale(chave, valores)) { if (toques[chave]) toques[chave].fora = true; continue; }
        const e = extremos[chave];
        const pior = fx.limite.lado === 'superior' ? (e == null || v > e.valor) : (e == null || v < e.valor);
        if (pior) extremos[chave] = { valor: v, t };
        const tq = toques[chave] || (toques[chave] = { n: 0, alem: false, ultimoT: null, fora: false });
        const alem = passouDoLimite(chave, v);
        if (alem && (!tq.alem || tq.fora)) { tq.n++; tq.ultimoT = t; }
        if (alem) tq.ultimoT = t;
        tq.alem = alem; tq.fora = false;
        if (estadoDoCanal(chave, v, valores) === 'risco') riscoAte[chave] = t + seguraMs;
      }
      for (const c of conjuntosAtivos(valores)) {
        const antes = conjAte[c.id];
        conjAte[c.id] = { ate: t + seguraMs, desde: antes && antes.ate >= t ? antes.desde : t, conj: c };
      }
    },
    /** Estado cru: os prazos («ate») do risco de cada canal e de cada conjunto — quem compara com o relógio é o pacote da tela. */
    estado() {
      const conjuntos = Object.values(conjAte).map((c) => ({ ...c.conj, desde: c.desde, ate: c.ate }))
        .sort((a, b) => CONJUNTOS_RISCO.findIndex((x) => x.id === a.id) - CONJUNTOS_RISCO.findIndex((x) => x.id === b.id));
      return {
        valores: ultimo ? { ...ultimo.valores } : {},
        extremos: JSON.parse(JSON.stringify(extremos)),
        toques: Object.fromEntries(Object.entries(toques).map(([k, q]) => [k, { n: q.n, ultimoT: q.ultimoT }])),
        riscoAte: { ...riscoAte }, conjuntos,
      };
    },
    reiniciar() { extremos = {}; toques = {}; riscoAte = {}; conjAte = {}; ultimo = null; },
  };
}

export default { VERSAO_FAIXAS, SEGURA_RISCO_MS, CONDICOES, FAIXAS_MOTOR, CONJUNTOS_RISCO, PRESSAO_OLEO_POR_MIL_RPM, CURVA_FORTE_G,
  condicaoVale, estadoDoCanal, conjuntosAtivos, passouDoLimite, criarVigiaMotor };
