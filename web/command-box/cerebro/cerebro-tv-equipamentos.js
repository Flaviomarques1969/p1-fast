// ============================================================================
// EQUIPAMENTOS DO CARRO — casa ÚNICA do status de cada equipamento instalado no Celta (Flávio, 21/11/2026:
// «crie uma aba, seção mostrando o status dos equipamentos que temos instalados: sensor de suspensão, sensores da ft470,
// gps racebox, câmera, freio, acelerador do motor, mistura do motor, sensor de pressão e temperatura dos pneus, tanque de
// combustível, nano da fuel tech, rpm, posição do volante, posição do câmbio, acelerômetro do gps do race box»).
//
// Módulo PURO (docs/CONTRATO_DADOS.md §2): recebe o snapshot do cérebro da TV (cerebro-gps-tv.js), o estado do leitor
// das amostras do canal (criarLeitorEquipamentos, abaixo) e o estado do vídeo, e devolve o pacote pronto para DESENHAR
// (visão «Equipamentos» da TV, web/command-box/equipamentos-3d.js). Nenhuma tela refaz esta conta.
//
// Regra de honestidade (sem dado fictício): o status sai SÓ do que chegou de verdade nesta sessão.
//  - TRANSMITINDO  = chegou dado novo agora (GPS fresco; amostra do canal há menos de SEM_AMOSTRA_MS; câmera com quadro).
//  - SEM SINAL     = chegou nesta sessão e parou.
//  - AGUARDANDO    = o canal tem lugar para o dado, mas nada chegou nesta sessão (diz por quê).
//  - SEM LEITURA   = o equipamento está no carro, mas o canal da TV ainda não tem lugar para o dado dele (diz o que falta).
// Posições no desenho 3D (onde3d, em metros: x para a frente, y para cima, z para a direita do carro; origem no chão, no
// meio do entre-eixos) são APROXIMADAS — servem para apontar a peça no desenho, não são medida do carro.
// 22/11: câmera no alto do para-brisa do lado do piloto e RaceBox no arco da gaiola, pela pista do arrasto dele no Ajustar
// (21/11 ~00h15: os dois pontos do RaceBox foram para o teto atrás do piloto; a câmera, para o alto do para-brisa).
// 22/11 («adicione o notebook»): o notebook do cockpit é o 15º equipamento. Tudo do carro chega ao canal por ele
// (docs/ARQUITETURA_DEFINITIVA.md §1; o celular só transmite), então o status dele sai do que chega POR ele: ponto do
// RaceBox fresco ou amostra da FuelTech recente. O ponto no desenho fica na tela do piloto no painel (onde o corpo do
// notebook fica no carro não está registrado: leitura, ajustável no Ajustar).
// Catraca: tests/node-smoke-tv-equipamentos.mjs.
// ============================================================================

/** Amostra do canal mais velha que isto = o equipamento parou de mandar (o canal publica a 5 por segundo). */
export const SEM_AMOSTRA_MS = 3000;

/** Os quatro estados, na ordem da contagem do topo. cor = token da TV (o desenho escolhe o tom). */
export const ESTADOS = Object.freeze([
  Object.freeze({ id: 'ok', texto: 'TRANSMITINDO', cor: 'bom' }),
  Object.freeze({ id: 'parado', texto: 'SEM SINAL', cor: 'atencao' }),
  Object.freeze({ id: 'aguardando', texto: 'AGUARDANDO DADO', cor: 'fraco' }),
  Object.freeze({ id: 'fora', texto: 'SEM LEITURA NO SISTEMA', cor: 'apagado' }),
]);

/** Chaves das amostras do canal ('sample', web/cockpit/cloud-bridge.js stripSample) que algum equipamento usa. */
export const CHAVES_AMOSTRA = Object.freeze([
  'rpm', 'tpsPct', 'pedalAceleradorPct', 'pedalFreioPct', 'pressaoFreioBar', 'lambda',
  'waterTempC', 'airTempC', 'mapBar', 'batteryV',
]);

const TEXTO_SEM_FUELTECH = 'Nenhuma amostra da FuelTech chegou ao canal nesta sessão. A leitura da injeção pelo notebook ainda não está ligada (fila da arquitetura, item 10).';
const TEXTO_REPLAY_MOTOR = 'No replay a TV não ouve o canal do motor: o status vale para o ao vivo.';
const SEM_LUGAR = 'O canal da TV ainda não tem lugar para este dado.';

/** Os 15 equipamentos, na ordem em que o Flávio pediu (o notebook, pedido depois, no fim). fonte: gps | g | video |
 *  amostra | notebook | fora.
 *  medidas = o que se mostra quando transmite (chave da amostra ou do snapshot). onde3d = pontos no desenho (aproximados). */
export const EQUIPAMENTOS = Object.freeze([
  Object.freeze({
    id: 'suspensao', nome: 'Sensor de suspensão', curto: 'Suspensão', grupo: 'chassi', fonte: 'fora',
    onde: 'Nas quatro rodas, junto dos amortecedores',
    caminho: null, mostrador: 'semLeitura', desenho: 'suspensao', mostra: 'Curso de cada amortecedor',
    falta: SEM_LUGAR + ' Hoje a TV só vê as pancadas pelo acelerômetro do RaceBox (visão Suspensão).',
    onde3d: [[1.22, 0.56, -0.52], [1.22, 0.56, 0.52], [-1.22, 0.56, -0.52], [-1.22, 0.56, 0.52]],
  }),
  Object.freeze({
    id: 'ft470', nome: 'Sensores da FT470', curto: 'FT470', grupo: 'motor', fonte: 'amostra',
    chaves: ['waterTempC', 'airTempC', 'mapBar', 'batteryV'],
    medidas: [['waterTempC', 'Água', '°C', 0], ['airTempC', 'Ar', '°C', 0], ['mapBar', 'MAP', 'bar', 2], ['batteryV', 'Bateria', 'V', 1]],
    mostrador: 'barras',
    onde: 'Central FuelTech FT470 na cabine; sensores no motor',
    caminho: 'FT470 → rede CAN → notebook → canal ao vivo',
    onde3d: [[0.42, 0.62, 0.38]],
  }),
  Object.freeze({
    id: 'gps', nome: 'GPS RaceBox', curto: 'GPS', grupo: 'dados', fonte: 'gps', mostrador: 'velocidade',
    onde: 'RaceBox no arco da gaiola, atrás da cabeça do piloto',
    caminho: 'RaceBox → notebook → canal ao vivo',
    onde3d: [[-0.42, 1.31, -0.05]],
  }),
  Object.freeze({
    id: 'camera', nome: 'Câmera', curto: 'Câmera', grupo: 'dados', fonte: 'video', mostrador: 'video',
    onde: 'No alto do para-brisa, do lado do piloto, olhando para a frente',
    caminho: 'Câmera → notebook → sala de vídeo → TV',
    onde3d: [[0.21, 1.20, -0.25]],
  }),
  Object.freeze({
    id: 'freio', nome: 'Freio', curto: 'Freio', grupo: 'pilotagem', fonte: 'amostra',
    chaves: ['pressaoFreioBar', 'pedalFreioPct'],
    medidas: [['pressaoFreioBar', 'Pressão', 'bar', 1], ['pedalFreioPct', 'Pedal', '%', 0]],
    mostrador: 'barras',
    onde: 'Sensor de pressão do freio e pedal',
    caminho: 'Sensor → FuelTech → rede CAN → notebook',
    onde3d: [[0.98, 0.70, -0.42]],
  }),
  Object.freeze({
    id: 'acelerador', nome: 'Acelerador do motor', curto: 'Acelerador', grupo: 'pilotagem', fonte: 'amostra',
    chaves: ['tpsPct', 'pedalAceleradorPct'],
    medidas: [['tpsPct', 'Borboleta', '%', 0], ['pedalAceleradorPct', 'Pedal', '%', 0]],
    mostrador: 'barras',
    onde: 'Corpo de borboleta, na admissão do motor',
    caminho: 'Sensor da borboleta (TPS) → FuelTech → rede CAN',
    onde3d: [[1.30, 0.70, 0.12]],
  }),
  Object.freeze({
    id: 'mistura', nome: 'Mistura do motor', curto: 'Mistura', grupo: 'motor', fonte: 'amostra',
    chaves: ['lambda'],
    medidas: [['lambda', 'Lambda', '', 2]],
    mostrador: 'lambda',
    onde: 'Sonda banda larga no escapamento',
    caminho: 'Sonda → Nano → rede CAN → notebook',
    onde3d: [[1.02, 0.30, 0.18]],
  }),
  Object.freeze({
    id: 'pneus', nome: 'Pressão e temperatura dos pneus', curto: 'Pneus', grupo: 'chassi', fonte: 'fora',
    onde: 'Um sensor TPMS dentro de cada roda',
    caminho: 'Sensores Tiremagic → receptor → computador do carro',
    mostrador: 'semLeitura', desenho: 'pneus', mostra: 'Pressão e temperatura de cada pneu',
    falta: SEM_LUGAR + ' A leitura do receptor existe em desenvolvimento e falta a prova na bancada.',
    onde3d: [[1.22, 0.29, -0.70], [1.22, 0.29, 0.70], [-1.22, 0.29, -0.70], [-1.22, 0.29, 0.70]],
  }),
  Object.freeze({
    id: 'tanque', nome: 'Tanque de combustível', curto: 'Tanque', grupo: 'chassi', fonte: 'fora',
    onde: 'Atrás, no assoalho do porta-malas',
    caminho: null, mostrador: 'semLeitura', desenho: 'tanque', mostra: 'Nível do combustível',
    falta: SEM_LUGAR,
    onde3d: [[-1.38, 0.42, 0.0]],
  }),
  Object.freeze({
    id: 'nano', nome: 'Nano da FuelTech', curto: 'Nano', grupo: 'motor', fonte: 'amostra',
    chaves: ['lambda'],
    medidas: [['lambda', 'Lambda', '', 2]],
    mostrador: 'lambda',
    onde: 'Módulo WB-O2 Nano, ao lado da central',
    caminho: 'Nano → rede CAN → FT470 e notebook',
    onde3d: [[0.56, 0.48, 0.46]],
  }),
  Object.freeze({
    id: 'rpm', nome: 'RPM', curto: 'RPM', grupo: 'motor', fonte: 'amostra',
    chaves: ['rpm'],
    medidas: [['rpm', 'Rotação', 'rpm', 0]],
    mostrador: 'tacometro',
    onde: 'Sensor de rotação no motor',
    caminho: 'Sensor de rotação → FuelTech → rede CAN',
    onde3d: [[1.52, 0.42, -0.18]],
  }),
  Object.freeze({
    id: 'volante', nome: 'Posição do volante', curto: 'Volante', grupo: 'pilotagem', fonte: 'fora',
    onde: 'Régua linear na caixa de direção',
    caminho: 'Régua KTC → entrada da FT470 → rede CAN', mostrador: 'semLeitura', desenho: 'volante', mostra: 'Ângulo do volante',
    falta: SEM_LUGAR,
    onde3d: [[1.06, 0.42, 0.26]],
  }),
  Object.freeze({
    id: 'cambio', nome: 'Posição do câmbio', curto: 'Câmbio', grupo: 'pilotagem', fonte: 'fora',
    onde: 'Alavanca do câmbio, no meio da cabine',
    caminho: null, mostrador: 'semLeitura', desenho: 'cambio', mostra: 'Marcha engatada',
    falta: SEM_LUGAR + ' Hoje a TV só estima as trocas pelo GPS (visão Motor).',
    onde3d: [[0.18, 0.56, 0.0]],
  }),
  Object.freeze({
    id: 'acelerometro', nome: 'Acelerômetro do RaceBox', curto: 'Acelerômetro', grupo: 'dados', fonte: 'g', mostrador: 'forcaG',
    onde: 'Dentro do RaceBox, no arco da gaiola',
    caminho: 'RaceBox → notebook (força G) → canal ao vivo',
    onde3d: [[-0.42, 1.31, 0.05]],
  }),
  Object.freeze({
    id: 'notebook', nome: 'Notebook do cockpit', curto: 'Notebook', grupo: 'dados', fonte: 'notebook', mostrador: 'fontes',
    onde: 'Notebook Windows do cockpit, com a tela de 10,5" do piloto no painel',
    caminho: 'RaceBox, rede CAN e câmera → notebook → canal ao vivo e sala de vídeo',
    onde3d: [[0.465, 0.93, -0.22]],
  }),
]);

const num = (v) => (typeof v === 'number' && Number.isFinite(v) ? v : null);
const r1 = (v) => Math.round(v * 10) / 10;

/** Leitor das amostras 'sample' do canal. Só conta, guarda o último valor e a hora de cada chave — conta nenhuma. */
export function criarLeitorEquipamentos() {
  let n = 0;
  const chaves = {};
  const zerar = () => { n = 0; for (const k of CHAVES_AMOSTRA) chaves[k] = { n: 0, valor: null, t: null }; };
  zerar();
  return {
    /** s = payload do evento 'sample'; agoraMs = relógio da tela (o mesmo que vai no pacote). */
    amostra(s, agoraMs) {
      if (!s || typeof s !== 'object') return false;
      let teve = false;
      for (const k of CHAVES_AMOSTRA) {
        const v = num(s[k]);
        if (v != null) { const c = chaves[k]; c.n++; c.valor = v; c.t = num(agoraMs); teve = true; }
      }
      if (teve) n++;
      return teve;
    },
    estado() { return { n, chaves: JSON.parse(JSON.stringify(chaves)) }; },
    reiniciar: zerar,
  };
}

function estadoDasChaves(eq, amostras, agoraMs, replay) {
  const ch = (amostras && amostras.chaves) || {};
  let ultimaT = null, nTotal = 0;
  for (const k of eq.chaves) {
    const c = ch[k];
    if (c && c.n > 0) { nTotal += c.n; if (c.t != null && (ultimaT == null || c.t > ultimaT)) ultimaT = c.t; }
  }
  const valores = (eq.medidas || []).map(([k, rot, unidade, casas]) => {
    const c = ch[k];
    return { chave: k, rot, unidade, casas, valor: c && c.n > 0 ? c.valor : null };
  });
  if (!nTotal) {
    return { estado: 'aguardando', valores, haS: null, detalhe: replay ? TEXTO_REPLAY_MOTOR : TEXTO_SEM_FUELTECH };
  }
  const idade = ultimaT != null && num(agoraMs) != null ? agoraMs - ultimaT : null;
  if (idade != null && idade <= SEM_AMOSTRA_MS) return { estado: 'ok', valores, haS: r1(Math.max(0, idade) / 1000), detalhe: null };
  return { estado: 'parado', valores, haS: idade != null ? r1(idade / 1000) : null, detalhe: 'Mandou ' + nTotal + ' leitura' + (nTotal === 1 ? '' : 's') + ' nesta sessão e parou.' };
}

function estadoGps(snap, agoraMs, replay) {
  const a = snap && snap.agora;
  const valores = [
    { chave: 'kmh', rot: 'Velocidade', unidade: 'km/h', casas: 0, valor: a ? num(a.kmh) : null },
    { chave: 'kmSessao', rot: 'Na sessão', unidade: 'km', casas: 1, valor: snap ? num(snap.kmSessao) : null },
  ];
  if (!a) return { estado: 'aguardando', valores, haS: null, detalhe: 'Nenhum ponto do GPS chegou nesta sessão.' };
  if (snap.fresco) return { estado: 'ok', valores, haS: null, detalhe: null, tPonto: num(a.t) };
  const haS = !replay && num(agoraMs) != null && num(a.t) != null ? r1(Math.max(0, agoraMs - a.t) / 1000) : null;
  return { estado: 'parado', valores, haS, detalhe: 'O último ponto do GPS ficou para trás.' };
}

function estadoG(snap, agoraMs, replay) {
  const a = snap && snap.agora;
  const temG = !!a && num(a.gLong) != null && num(a.gLat) != null;
  const valores = [
    { chave: 'gLong', rot: 'Frente/trás', unidade: 'G', casas: 2, valor: temG ? a.gLong : null },
    { chave: 'gLat', rot: 'Lateral', unidade: 'G', casas: 2, valor: temG ? a.gLat : null },
    { chave: 'gVert', rot: 'Vertical', unidade: 'G', casas: 2, valor: a ? num(a.gVert) : null },
  ];
  if (!a) return { estado: 'aguardando', valores, haS: null, detalhe: 'Nenhum ponto do RaceBox chegou nesta sessão.', zeroOk: null };
  if (!temG) return { estado: 'aguardando', valores, haS: null, detalhe: 'Os pontos do GPS chegam sem a força G.', zeroOk: null };
  const zeroOk = a.zeroOk === true;
  const nota = zeroOk ? null : 'Zero da força G ainda não tirado no box.';
  if (snap.fresco) return { estado: 'ok', valores, haS: null, detalhe: nota, zeroOk, tPonto: num(a.t) };
  const haS = !replay && num(agoraMs) != null && num(a.t) != null ? r1(Math.max(0, agoraMs - a.t) / 1000) : null;
  return { estado: 'parado', valores, haS, detalhe: 'A força G parou junto com o GPS.', zeroOk };
}

/** NOTEBOOK (22/11): tudo do carro chega ao canal por ele — transmite se chegou ponto do RaceBox fresco OU amostra da
 *  FuelTech há até SEM_AMOSTRA_MS; chegou e parou = sem sinal (há quanto: o mais novo dos dois); nada = aguardando.
 *  No replay a TV não ouve o canal: vale só o ponto da gravação. Sem valores próprios (os do RaceBox e da FuelTech
 *  já aparecem nos equipamentos deles) e sem hora de ponto (o desenho não anda por ele). */
function estadoNotebook(snap, amostras, agoraMs, replay) {
  const a = snap && snap.agora;
  const agora = num(agoraMs);
  const nAm = !replay && amostras ? (num(amostras.n) || 0) : 0;
  let tAm = null;
  if (nAm > 0) {
    const ch = amostras.chaves || {};
    for (const k of CHAVES_AMOSTRA) { const c = ch[k]; if (c && c.n > 0 && num(c.t) != null && (tAm == null || c.t > tAm)) tAm = c.t; }
  }
  const gpsOk = !!a && !!snap.fresco;
  const amOk = nAm > 0 && tAm != null && agora != null && agora - tAm <= SEM_AMOSTRA_MS;
  const juntar = (ns) => (ns.length > 1 ? ns.slice(0, -1).join(', ') + ' e ' + ns[ns.length - 1] : ns[0]);
  // 22/11 (mostrador): cada fonte que passa por ele, com o seu estado e há quanto parou
  const idadeGps = a && !replay && agora != null && num(a.t) != null ? r1(Math.max(0, agora - a.t) / 1000) : null;
  const idadeAm = tAm != null && agora != null ? r1(Math.max(0, agora - tAm) / 1000) : null;
  const fonte = (nome, ok, chegou, haS, semNada) => ({ nome, estado: ok ? 'ok' : chegou ? 'parado' : 'aguardando',
    texto: ok ? 'chegando agora' : chegou ? 'parou' + (haS != null ? ' há ' + tempoCurto(haS) : '') : semNada });
  const fontes = [
    fonte('RaceBox (GPS e força G)', gpsOk, !!a, idadeGps, replay ? 'nada nesta gravação' : 'nada nesta sessão'),
    fonte('FuelTech (motor)', amOk, nAm > 0, idadeAm, replay ? 'a TV não ouve no replay' : 'nada nesta sessão'),
  ];
  if (gpsOk || amOk) {
    return { estado: 'ok', valores: [], haS: null, fontes, detalhe: 'Chegando agora: ' + juntar([gpsOk && 'ponto do RaceBox', amOk && 'amostra da FuelTech'].filter(Boolean)) + '.' };
  }
  if (!a && nAm === 0) {
    return { estado: 'aguardando', valores: [], haS: null, fontes, detalhe: replay ? 'Nenhum ponto do notebook nesta gravação.' : 'Nada chegou do notebook nesta sessão: nem ponto do RaceBox, nem amostra da FuelTech.' };
  }
  const idades = [];
  if (a && !replay && agora != null && num(a.t) != null) idades.push(agora - a.t);
  if (tAm != null && agora != null) idades.push(agora - tAm);
  const haS = idades.length ? r1(Math.max(0, Math.min(...idades)) / 1000) : null;
  return { estado: 'parado', valores: [], haS, fontes, detalhe: 'Mandou ' + juntar([a && 'ponto do RaceBox', nAm > 0 && 'amostra da FuelTech'].filter(Boolean)) + ' nesta sessão e parou.' };
}

/** video = { codigo, texto } do bloco de vídeo da TV (video-tv.js estadoVideo) ou, no replay, 'gravado' | 'sem-gravado'. */
function estadoVideo(video, replay) {
  const c = video && video.codigo;
  if (c === 'ao-vivo') return { estado: 'ok', valores: [], haS: null, detalhe: null };
  if (c === 'gravado') return { estado: 'ok', valores: [], haS: null, detalhe: 'Vídeo gravado tocando no replay.' };
  if (c === 'sem-video') return { estado: 'parado', valores: [], haS: null, detalhe: video.texto ? cap(video.texto) + '.' : 'A imagem parou.' };
  if (c === 'sem-gravado') return { estado: 'aguardando', valores: [], haS: null, detalhe: 'Esta gravação não tem vídeo.' };
  if (c === 'aguardando' || c === 'conectando' || c === 'sem-ponte') {
    return { estado: 'aguardando', valores: [], haS: null, detalhe: video.texto ? cap(video.texto) + '.' : 'Aguardando a câmera do carro.' };
  }
  return { estado: 'aguardando', valores: [], haS: null, detalhe: replay ? 'Sem vídeo neste replay.' : 'O vídeo ainda não ligou nesta tela.' };
}

function cap(t) {
  const s = String(t).toLowerCase();
  return s.charAt(0).toUpperCase() + s.slice(1);
}

// ── MOSTRADOR (22/11, Flávio: «quando clicar numa plaqueta, abre a janela com os dados que ela está coletando [...] que faça
// sentido para o ser humano: cliquei em tanque, mostra como está o tanque; cliquei no acelerômetro, mostra a força G») ──
// Cada equipamento declara o seu tipo (EQUIPAMENTOS[].mostrador) e o cérebro entrega o desenho pronto + UMA frase em
// português do que o dado quer dizer agora. A web (equipamentos-3d.js) e o app da Apple TV (TelaEquipamentos.swift) só
// DESENHAM. Regra de honestidade: a frase sai só do número que chegou; parou = «Última leitura: …»; o que o sistema não lê
// tem desenho VAZIO e diz que não lê — nada de ponteiro, nível ou marcha inventados.

/** Escalas dos DESENHOS (não são medida do carro nem limite do motor): onde o ponteiro ou a barra encosta no fim. Valor fora
 *  da escala encosta na ponta e o número mostra o valor de verdade. Conta-giros SEM faixa vermelha: o corte do motor do
 *  Celta não está registrado no sistema. */
export const ESCALAS = Object.freeze({
  gRaio: 1.5,
  kmh: Object.freeze([0, 200]),
  rpm: Object.freeze([0, 8000]),
  waterTempC: Object.freeze([0, 120]), airTempC: Object.freeze([0, 80]), mapBar: Object.freeze([0, 2.5]), batteryV: Object.freeze([10, 15]),
  pressaoFreioBar: Object.freeze([0, 100]), pedalFreioPct: Object.freeze([0, 100]),
  tpsPct: Object.freeze([0, 100]), pedalAceleradorPct: Object.freeze([0, 100]),
  lambda: Object.freeze([0.7, 1.3]),
  // 22/11 aba VISION (cerebro-tv-visoes.js): os canais da FuelTech que só a Vision desenha — também tamanho do desenho, não limite
  ignicaoAvancoDeg: Object.freeze([-10, 50]), injecaoDutyAPct: Object.freeze([0, 100]),
  oilTempC: Object.freeze([0, 150]), oilPressBar: Object.freeze([0, 10]), fuelPressBar: Object.freeze([0, 8]),
});
/** Força abaixo disto não entra na frase (mexida do sensor, não manobra). */
export const G_FRASE_MIN = 0.1;
export const TIPOS_MOSTRADOR = Object.freeze(['forcaG', 'velocidade', 'tacometro', 'barras', 'lambda', 'video', 'fontes', 'semLeitura']);

/** Número em português: vírgula decimal, ponto de milhar, menos de verdade (−). */
export function nbr(v, casas = 0) {
  if (num(v) == null) return '—';
  const f = Math.pow(10, casas), a = Math.round(v * f) / f;
  const [i, d] = Math.abs(a).toFixed(casas).split('.');
  return (a < 0 ? '−' : '') + i.replace(/\B(?=(\d{3})+(?!\d))/g, '.') + (d ? ',' + d : '');
}
const r3 = (v) => Math.round(v * 1000) / 1000;
const maiusc1 = (t) => t.charAt(0).toUpperCase() + t.slice(1);
const fracDe = (v, e) => (num(v) == null ? null : r3(Math.max(0, Math.min(1, (v - e[0]) / (e[1] - e[0])))));
const valorDe = (r, k) => { const x = r.valores.find((q) => q.chave === k); return x ? x.valor : null; };

/** Frase das barras, por equipamento (o que o número quer dizer para quem olha). */
const FRASE_BARRAS = {
  ft470(r) {
    const nomes = { waterTempC: 'água do motor', airTempC: 'ar da admissão', mapBar: 'pressão no coletor', batteryV: 'bateria' };
    const ps = r.valores.filter((x) => x.valor != null).map((x) => nomes[x.chave] + ' ' + nbr(x.valor, x.casas) + ' ' + x.unidade);
    return ps.length ? maiusc1(ps.join(' · ')) + '.' : null;
  },
  freio(r) {
    const pedal = valorDe(r, 'pedalFreioPct'), bar = valorDe(r, 'pressaoFreioBar');
    if (pedal == null && bar == null) return null;
    const linha = bar != null ? nbr(bar, 1) + ' bar na linha do freio' : null;
    if (pedal != null) {
      if (Math.round(pedal) === 0) return 'Pé fora do freio' + (linha ? ' (' + linha + ')' : '') + '.';
      return 'Freando com o pedal a ' + nbr(pedal) + '%' + (linha ? ', ' + linha : '') + '.';
    }
    return Math.round(bar * 10) === 0 ? 'Sem pressão na linha do freio.' : 'Freando com ' + linha + '.';
  },
  acelerador(r) {
    const pedal = valorDe(r, 'pedalAceleradorPct'), tps = valorDe(r, 'tpsPct');
    const p = pedal != null ? pedal : tps;
    if (p == null) return null;
    const borb = tps != null ? 'borboleta ' + nbr(tps) + '% aberta' : null;
    const quem = pedal != null ? 'o pedal a ' + nbr(pedal) + '%' : 'a ' + borb;
    if (Math.round(p) === 0) return 'Pé fora do acelerador' + (pedal != null && borb ? ' (' + borb + ')' : '') + '.';
    if (Math.round(p) >= 100) return 'Acelerador no fundo' + (pedal != null && borb ? ' (' + borb + ')' : '') + '.';
    return 'Acelerando com ' + quem + (pedal != null && borb ? ', ' + borb : '') + '.';
  },
};

function mostradorDe(eq, r, snap) {
  const tipo = eq.mostrador, vivo = r.estado === 'ok';
  // parou: o número no desenho é o último que chegou, e a frase diz isso
  const dizer = (f, semDado) => (f == null ? semDado : r.estado === 'parado' ? 'Última leitura: ' + f.charAt(0).toLowerCase() + f.slice(1) : f);
  const semDado = 'Nenhuma leitura chegou ainda.';
  if (tipo === 'forcaG') {
    const l = valorDe(r, 'gLong'), a = valorDe(r, 'gLat');
    if (l == null || a == null) return { tipo, vivo, frase: 'Sem força G para mostrar agora.', g: null };
    const ps = [];
    if (l <= -G_FRASE_MIN) ps.push('freando a ' + nbr(-l, 2) + ' G');
    else if (l >= G_FRASE_MIN) ps.push('acelerando a ' + nbr(l, 2) + ' G');
    if (a >= G_FRASE_MIN) ps.push('curva à direita a ' + nbr(a, 2) + ' G');
    else if (a <= -G_FRASE_MIN) ps.push('curva à esquerda a ' + nbr(-a, 2) + ' G');
    const f = ps.length ? maiusc1(ps.join(' e ')) + '.' : 'Quase sem força agora: ' + nbr(Math.hypot(l, a), 2) + ' G no total.';
    // máximos da volta em curso: só com o zero do box valendo (o cérebro da TV só soma assim)
    const pv = snap && snap.circuloG && snap.circuloG.picosVolta;
    const pm = [];
    if (r.zeroOk && pv) {
      if (num(pv.freioMax) != null) pm.push('freada ' + nbr(-pv.freioMax, 2) + ' G');
      if (num(pv.latMax) != null) pm.push('curva ' + nbr(Math.abs(pv.latMax), 2) + ' G');
      if (num(pv.acelMax) != null) pm.push('aceleração ' + nbr(pv.acelMax, 2) + ' G');
    }
    return { tipo, vivo, frase: dizer(f), g: { l: r3(l), a: r3(a), v: num(valorDe(r, 'gVert')) != null ? r3(valorDe(r, 'gVert')) : null,
      total: r3(Math.hypot(l, a)), zeroOk: !!r.zeroOk, raio: ESCALAS.gRaio,
      picos: pm.length ? 'Máximos desta volta: ' + pm.join(' · ') : null } };
  }
  if (tipo === 'velocidade') {
    const kmh = valorDe(r, 'kmh'), km = valorDe(r, 'kmSessao');
    const parado = vivo && snap && snap.parado;
    let f = null;
    if (kmh != null) {
      f = parado ? 'Carro parado' + (num(parado.s) != null && parado.s >= 1 ? ' há ' + tempoCurto(parado.s) : '') : 'Andando a ' + nbr(kmh) + ' km/h';
      if (km != null) f += ' · ' + nbr(km, 1) + ' km rodados nesta sessão';
      f += '.';
    }
    return { tipo, vivo, frase: dizer(f, semDado), ponteiro: { rot: 'Velocidade', valor: kmh, unidade: 'km/h', casas: 0,
      min: ESCALAS.kmh[0], max: ESCALAS.kmh[1], frac: fracDe(kmh, ESCALAS.kmh), passo: 20 } };
  }
  if (tipo === 'tacometro') {
    const rpm = valorDe(r, 'rpm');
    const f = rpm == null ? null : Math.round(rpm) === 0 ? 'Motor parado (0 rpm).' : 'Motor a ' + nbr(rpm) + ' rpm.';
    return { tipo, vivo, frase: dizer(f, semDado), ponteiro: { rot: 'Rotação', valor: rpm, unidade: 'rpm', casas: 0,
      min: ESCALAS.rpm[0], max: ESCALAS.rpm[1], frac: fracDe(rpm, ESCALAS.rpm), passo: 1000 } };
  }
  if (tipo === 'barras') {
    const barras = r.valores.map((x) => {
      const e = ESCALAS[x.chave];
      return { chave: x.chave, rot: x.rot, valor: x.valor, unidade: x.unidade, casas: x.casas, min: e[0], max: e[1], frac: fracDe(x.valor, e) };
    });
    const fr = FRASE_BARRAS[eq.id];
    return { tipo, vivo, frase: dizer(fr ? fr(r) : null, semDado), barras };
  }
  if (tipo === 'lambda') {
    const L = valorDe(r, 'lambda');
    const lado = L == null ? null : Math.round(L * 100) === 100 ? 'ponto' : L < 1 ? 'rica' : 'pobre';
    const f = L == null ? null
      : lado === 'ponto' ? 'Mistura no ponto ideal (λ ' + nbr(L, 2) + ').'
        : lado === 'rica' ? 'Mistura rica (λ ' + nbr(L, 2) + '): mais combustível que o ponto ideal, λ 1,00.'
          : 'Mistura pobre (λ ' + nbr(L, 2) + '): menos combustível que o ponto ideal, λ 1,00.';
    return { tipo, vivo, frase: dizer(f, semDado), lambda: { valor: L, min: ESCALAS.lambda[0], max: ESCALAS.lambda[1], ideal: 1,
      frac: fracDe(L, ESCALAS.lambda), fracIdeal: fracDe(1, ESCALAS.lambda), lado } };
  }
  if (tipo === 'video') {
    const f = r.estado === 'ok' ? (r.detalhe ? r.detalhe : 'Imagem da câmera chegando ao vivo.') : r.estado === 'parado' ? 'A imagem parou.' : 'Sem imagem agora.';
    return { tipo, vivo, frase: f, explica: r.estado === 'ok' };
  }
  if (tipo === 'fontes') {
    const f = vivo ? 'Ligado: os dados do carro estão chegando por ele.' : r.estado === 'parado' ? 'Parou de mandar os dados do carro.' : 'Não mandou nada ainda.';
    return { tipo, vivo, frase: f, fontes: (r.fontes || []).map((x) => ({ ...x })), explica: true };
  }
  // semLeitura: desenho vazio, dizendo o que ele mostraria e que o sistema ainda não lê
  return { tipo: 'semLeitura', vivo: false, desenho: eq.desenho || null, frase: (eq.mostra || eq.curto) + ': o sistema ainda não lê.' };
}

/**
 * Pacote da visão EQUIPAMENTOS.
 * @param {object} e
 * @param {object|null} e.snap     snapshot do cérebro da TV (window.__tvGps.ultimo) ou null
 * @param {object|null} e.amostras criarLeitorEquipamentos().estado() ou null
 * @param {object|null} e.video    { codigo, texto } do vídeo da TV
 * @param {number|null} e.agoraMs  relógio da tela (o mesmo das amostras)
 * @param {boolean}     e.replay   a TV está tocando uma gravação
 */
export function pacoteEquipamentos({ snap = null, amostras = null, video = null, agoraMs = null, replay = false } = {}) {
  const itens = EQUIPAMENTOS.map((eq) => {
    let r;
    if (eq.fonte === 'gps') r = estadoGps(snap, agoraMs, replay);
    else if (eq.fonte === 'g') r = estadoG(snap, agoraMs, replay);
    else if (eq.fonte === 'video') r = estadoVideo(video, replay);
    else if (eq.fonte === 'amostra') r = estadoDasChaves(eq, amostras, agoraMs, replay);
    else if (eq.fonte === 'notebook') r = estadoNotebook(snap, amostras, agoraMs, replay);
    else r = { estado: 'fora', valores: [], haS: null, detalhe: eq.falta || SEM_LUGAR };
    const est = ESTADOS.find((x) => x.id === r.estado);
    return {
      id: eq.id, nome: eq.nome, curto: eq.curto, grupo: eq.grupo, onde: eq.onde, caminho: eq.caminho,
      estado: r.estado, estadoTexto: est.texto + (r.estado === 'parado' && r.haS != null ? ' HÁ ' + tempoCurto(r.haS) : ''),
      cor: est.cor, haS: r.haS, valores: r.valores, detalhe: r.detalhe,
      mostrador: mostradorDe(eq, r, snap),   // 22/11: o desenho e a frase do que o dado quer dizer (cartão do equipamento)
      tPonto: r.tPonto != null ? r.tPonto : null,   // hora do último ponto (só GPS e força G transmitindo): andou = o carro anda no desenho
      onde3d: eq.onde3d.map((p) => p.slice()),
    };
  });
  const contagem = {};
  for (const e of ESTADOS) contagem[e.id] = itens.filter((i) => i.estado === e.id).length;
  return { replay: !!replay, total: itens.length, contagem, itens, ordem: ordemAtencao(itens), resumo: resumoDe(itens, contagem, replay) };
}

/** O que pede o olhar primeiro (Flávio 21/11: «melhore [...] a inteligência»): quem PAROU vem antes, depois quem transmite,
 *  quem aguarda e quem o sistema ainda não lê; dentro de cada grupo, a ordem em que ele pediu. Devolve os ids. */
export const ORDEM_ATENCAO = Object.freeze(['parado', 'ok', 'aguardando', 'fora']);
function ordemAtencao(itens) {
  return ORDEM_ATENCAO.flatMap((e) => itens.filter((i) => i.estado === e).map((i) => i.id));
}

/** Uma frase do que importa agora (só do estado que chegou): quem parou; senão, quantos transmitem e quem falta. */
function resumoDe(itens, c, replay) {
  const nomes = (est) => itens.filter((i) => i.estado === est).map((i) => i.curto);
  const lista = (ns) => (ns.length <= 4 ? (ns.length > 1 ? ns.slice(0, -1).join(', ') + ' e ' + ns[ns.length - 1] : ns[0]) : ns.length + ' equipamentos');
  const lidos = itens.length - c.fora;
  if (c.parado > 0) {
    const ns = nomes('parado');
    return { nivel: 'atencao', texto: 'Atenção: ' + lista(ns) + (ns.length === 1 ? ' parou' : ' pararam') + ' de transmitir.' };
  }
  if (c.ok > 0 && c.ok === lidos) return { nivel: 'bom', texto: 'Tudo o que o sistema lê está transmitindo (' + c.ok + ' de ' + lidos + ').' };
  if (c.ok > 0) return { nivel: 'bom', texto: c.ok + ' de ' + lidos + ' transmitindo · aguardando: ' + lista(nomes('aguardando')) + '.' };
  return { nivel: 'fraco', texto: replay ? 'Nada transmitindo neste trecho da gravação.' : 'Nada transmitindo agora: nenhum dado do carro chegou nesta sessão.' };
}

function tempoCurto(s) {
  if (s < 60) return Math.round(s) + ' s';
  if (s < 3600) return Math.round(s / 60) + ' min';
  return Math.round(s / 3600) + ' h';
}

export default { SEM_AMOSTRA_MS, ESTADOS, ORDEM_ATENCAO, CHAVES_AMOSTRA, EQUIPAMENTOS, ESCALAS, G_FRASE_MIN, TIPOS_MOSTRADOR, nbr, criarLeitorEquipamentos, pacoteEquipamentos };
