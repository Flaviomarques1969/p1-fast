// node-smoke-tv-visoes.mjs — CATRACA das VISÕES da TV do box (Flávio, 07/11/2026 ~02h25: «coloque os botões ali do lado
// direito [...] clica no botão, a gente muda aqui [...] a visão que a gente está olhando» — visão geral, frenagem, saúde do
// motor, suspensão). Casa única das contas: web/command-box/cerebro/cerebro-tv-visoes.js (TV do navegador + app da Apple TV).
// Gravação REAL de 31/10 11h19, no formato que o notebook publica no canal (com gVert e giroZ); offline.
// A régua sai da FONTE, não do pacote: voltas e tempos = o cérebro da TV que recebeu os mesmos pontos; pancadas = contagem
// própria sobre os pontos que o cérebro aceitou; motor = amostras que a própria prova manda.
// Mutação: VISOES=<cópia do cerebro-tv-visoes.js> roda a prova contra outra versão (a cópia precisa ter os vizinhos ao lado —
// ex.: cópia de web/ no scratchpad). A seção 5 (página ao vivo, erro 4) lê cerebro-pagina-volta.js e cerebro-freadas.js da
// MESMA pasta da cópia; a régua dela (montarPaginaVolta → analisarFreadas da sessão inteira) é sempre a do repositório.
import { readFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import { pathToFileURL } from 'node:url';
const V = await import(process.env.VISOES ? pathToFileURL(process.env.VISOES).href : '../web/command-box/cerebro/cerebro-tv-visoes.js');
const { VISOES, visaoDe, visaoVizinha, freadasEnxuto, criarFreadasDaSessao, CANAIS_MOTOR, CANAL_MARCHA, MOTOR_SEM_LUGAR_NO_CANAL,
  criarLeitorMotor, pacoteMotor, pacoteSuspensao } = V;
import { ESCALAS, SEM_AMOSTRA_MS } from '../web/command-box/cerebro/cerebro-tv-equipamentos.js';
import { criarCerebroGpsTv, PANCADA_G, PARADO_KMH, SEM_DADO_MS } from '../web/command-box/cerebro/cerebro-gps-tv.js';
import { FREOU_NO_PONTO_M, freouForaDoPonto, motivosDaPerda } from '../web/command-box/cerebro/cerebro-tv-blocos-gps.js';
import { montarPaginaVolta } from '../web/command-box/cerebro/cerebro-pagina-volta.js';
import { analisarFreadas } from '../web/command-box/cerebro/cerebro-freadas.js';
import { pontosDaGravacao, KMH_MIN_CONFERIR, RAZAO_LEITOR_ANTIGO } from '../web/command-box/cerebro/cerebro-pagina-volta.js';
import { relogioDaGravacao, horaDaLinha } from '../web/command-box/cerebro/hora-do-gps.js';
const DIR_SOB_PROVA = process.env.VISOES ? new URL('.', pathToFileURL(process.env.VISOES)).href : new URL('../web/command-box/cerebro/', import.meta.url).href;
const PV = await import(DIR_SOB_PROVA + 'cerebro-pagina-volta.js');   // criarPaginaAoVivo, paginaDoSnapshot, conferirKmh sob prova
const FR = await import(DIR_SOB_PROVA + 'cerebro-freadas.js');        // analisarFreadas(pacote, { memo }) sob prova

let ok = 0, fail = 0;
const t = (nome, cond, extra) => { if (cond) { ok++; console.log('  ok ', nome); } else { fail++; console.log('  FAIL', nome, extra !== undefined ? JSON.stringify(extra) : ''); } };

// ── 1. botões: ordem, teclas, id da URL, setas ──
console.log('1. botões das visões');
// 09/11 ~22h30 (painel p1fast-frenagem-grafico-unico-2232): «Ponto ideal» entra logo depois da Frenagem, tecla 3
// 21/11/2026: «Equipamentos» (o Celta em 3D com o status de cada equipamento) entra por último, tecla 6
// 26/11/2026 ~21h38 (Flávio: «vamos criar uma aba câmbio»): «Câmbio» entra por último, tecla 7 (tests/node-smoke-tv-cambio.mjs)
t('7 visões na ordem geral · frenagem · ponto ideal · motor · suspensão · equipamentos · câmbio', VISOES.map(v => v.id).join(',') === 'geral,frenagem,ponto,motor,suspensao,equipamentos,cambio', VISOES.map(v => v.id));
t('teclas 1-7 na mesma ordem', VISOES.map(v => v.tecla).join('') === '1234567');
// 22/11 (Flávio: «a aba equipamentos passa a chamar de telemetria»): só o nome muda; id e tecla 6 ficam
// 22/11 (Flávio: «a aba Vision, que é a visão dos dados da FuelTech 470 na tela»): o botão do motor se chama «Vision»; id e tecla 4 ficam
// 22/11 ~18h3x (Flávio: «no nome da aba nova, você botou Vision, bota FT470, espaço, Vision»): o botão é «FT470 Vision»
t('nomes dos botões', VISOES.map(v => v.nome).join('|') === 'Visão geral|Frenagem|Ponto ideal|FT470 Vision|Suspensão|Telemetria|Câmbio', VISOES.map(v => v.nome));
t('lista congelada (tela não muda a ordem)', Object.isFrozen(VISOES) && VISOES.every(Object.isFrozen));
t('visaoDe: id válido passa', visaoDe('frenagem') === 'frenagem' && visaoDe('ponto') === 'ponto' && visaoDe('suspensao') === 'suspensao');
t('visaoDe: lixo, vazio, maiúscula → visão geral', visaoDe('xyz') === 'geral' && visaoDe(undefined) === 'geral' && visaoDe('') === 'geral' && visaoDe('Frenagem') === 'geral');
t('seta para baixo: geral → frenagem → ponto ideal → motor → suspensão', visaoVizinha('geral', 1) === 'frenagem' && visaoVizinha('frenagem', 1) === 'ponto' && visaoVizinha('ponto', 1) === 'motor' && visaoVizinha('motor', 1) === 'suspensao');
t('seta para cima: suspensão → motor', visaoVizinha('suspensao', -1) === 'motor');
t('seta para baixo: suspensão → equipamentos', visaoVizinha('suspensao', 1) === 'equipamentos');
t('seta para baixo: equipamentos → câmbio', visaoVizinha('equipamentos', 1) === 'cambio');
t('não dá a volta nas pontas', visaoVizinha('cambio', 1) === 'cambio' && visaoVizinha('geral', -1) === 'geral');
t('seta a partir de id inválido parte da visão geral', visaoVizinha('lixo', 1) === 'frenagem');

// ── a gravação de 31/10 no formato do canal (o mesmo do emissor de teste e do notebook: + gVert, giroZ) ──
const partes = JSON.parse(gunzipSync(readFileSync(new URL('../web/command-box/fixtures/volta-sozinha-2026-10-31/sessao-2026-10-31T14-19-34-408.json.gz', import.meta.url))).toString('utf8'));
const linhas = [];
for (const r of [...partes].sort((a, b) => a.parte - b.parte)) {
  if (!r || r.parte === 0) continue;
  const a = typeof r.amostras === 'string' ? JSON.parse(r.amostras) : r.amostras;
  if (Array.isArray(a)) linhas.push(...a);
}
const canal = linhas.filter(l => (l.Tipo ?? l.tipo) === 'gps' && l.Dados).map(l => ({
  lat: l.Dados.lat, lng: l.Dados.lon ?? l.Dados.lng, kmh: l.Dados.kmh, fix: l.Dados.fix, accM: l.Dados.hacc,
  tWall: l.TWall, source: 'racebox', gLong: l.Dados.gLong, gLat: l.Dados.gLat, zeroOk: l.Dados.zeroOk === true,
  ...(Number.isFinite(l.Dados.gVert) ? { gVert: l.Dados.gVert } : {}), ...(Number.isFinite(l.Dados.giroZ) ? { giroZ: l.Dados.giroZ } : {}),
})).filter(p => Number.isFinite(p.lat) && Number.isFinite(p.lng) && Number.isFinite(p.tWall)).sort((a, b) => a.tWall - b.tWall);
const semVert = canal.map(({ gVert, giroZ, ...resto }) => resto);

// ── 2. frenagem ──
console.log('2. frenagem (a mesma conta da tela Freadas do app: montarPaginaVolta → analisarFreadas)');
const c = criarCerebroGpsTv({ guardarVoltas: true, guardarPontos: true });
const F = criarFreadasDaSessao();
const aceitos = [];
let antesDaVolta = null, primeiraVolta = null, pacoteVolta1 = null;
const porFechamento = [];   // a cada volta fechada: freadas lidas na hora × voltas do cérebro naquele instante
let nVoltas = 0;
for (const p of canal) {
  if (!c.feedGps(p)) continue;
  aceitos.push(p);
  if (aceitos.length === 500) { const s = c.snapshot(p.tWall); antesDaVolta = { n: s.voltas.length, fr: F.ler(c, s) }; }
  const s = c.snapshot(p.tWall);
  if (s.voltas.length !== nVoltas) {
    nVoltas = s.voltas.length;
    const fr = F.ler(c, s);
    porFechamento.push({ n: nVoltas, fr, tempos: s.voltas.map(v => ({ n: v.n, tempoS: v.tempoS })) });
    if (nVoltas === 1) { primeiraVolta = fr; pacoteVolta1 = c.snapshot(p.tWall); }
  }
}
const sFim = c.snapshot(canal.at(-1).tWall);
const fr = F.ler(c, sFim);
t('pontos guardados = pontos que o cérebro aceitou', c.pontosAceitos().length === aceitos.length && aceitos.length > 10000, { guardados: c.pontosAceitos().length, aceitos: aceitos.length });
t('ponto guardado é o mesmo que entrou (sem cópia)', c.pontosAceitos()[0] === aceitos[0] && c.pontosAceitos().at(-1) === aceitos.at(-1));
t('antes da 1ª volta: «nenhuma volta fechada»', antesDaVolta && antesDaVolta.n === 0 && antesDaVolta.fr.ok === false && antesDaVolta.fr.motivo === 'nenhuma volta fechada', antesDaVolta && { n: antesDaVolta.n, motivo: antesDaVolta.fr.motivo });
t('a gravação fecha 4 voltas', sFim.voltas.length === 4, sFim.voltas.map(v => v.n + ':' + v.tempoS + (v.descarte ? '(' + v.descarte + ')' : '')));
t('freadas no fim: ok, com G', fr.ok === true && fr.temG === true, { ok: fr.ok, motivo: fr.motivo, temG: fr.temG });
// ao vivo (snap.fresco): a página é montada SEM fim de transmissão — a parada em curso ainda não conta (07/11)
t('mesma conta da tela Freadas (montarPaginaVolta → analisarFreadas), ao vivo', sFim.fresco === true && JSON.stringify(fr) === JSON.stringify(freadasEnxuto(analisarFreadas(montarPaginaVolta(c.pontosAceitos(), { transmissaoAcabou: false })))));
// régua de fora: as voltas da tela de frenagem batem com as do cérebro da TV (os dois recebem os mesmos pontos)
const temposTv = new Map(sFim.voltas.map(v => [v.n, v.tempoS]));
const difMax = Math.max(...fr.voltas.map(v => (temposTv.has(v.n) ? Math.abs(v.tempoS - temposTv.get(v.n)) : Infinity)));
t('voltas da frenagem = voltas da TV (mesmo nº e tempo ≤ 1 ms)', fr.voltas.length === sFim.voltas.length && difMax <= 0.001, { frenagem: fr.voltas.map(v => v.n + ':' + v.tempoS), tv: sFim.voltas.map(v => v.n + ':' + v.tempoS) });
const validas = fr.voltas.filter(v => v.valida);
const maisRapida = validas.reduce((a, v) => (a == null || v.tempoS < a.tempoS ? v : a), null);
t('referência = a volta válida mais rápida', fr.ref && maisRapida && fr.ref.n === maisRapida.n && fr.ref.tempoS === maisRapida.tempoS, { ref: fr.ref, maisRapida });
t('7 curvas, uma passagem por volta em cada', fr.curvas.length === 7 && fr.curvas.every(k => k.passagens.length === fr.voltas.length), fr.curvas.map(k => k.nome + ':' + k.passagens.length));
t('cada passagem que freou tem onde pisou e onde soltou', fr.curvas.every(k => k.passagens.every(p => !p.freou || (p.pisou && p.soltou && p.pisou.m != null && p.soltou.m != null))));
t('a cada volta fechada, a frenagem já mostra aquela volta', porFechamento.length === 4 && porFechamento.every(f => f.fr.voltas.length === f.n), porFechamento.map(f => f.n + '→' + f.fr.voltas.length));
// cache: refeita só quando fecha volta nova ou o cérebro é outro
t('cache: mesma volta = mesmo pacote (sem refazer)', F.ler(c, sFim) === fr && F.ler(c, c.snapshot()) === fr);
t('cache: volta nova = pacote novo', primeiraVolta && primeiraVolta !== fr && primeiraVolta.voltas.length === 1);
// fim da transmissão (depois das réguas do cache: o snapshot muda o cérebro c): o snapshot passa do SEM_DADO_MS com o carro parado → V4 vira resfriamento no cérebro E nas Freadas
const sAcabou = c.snapshot(canal.at(-1).tWall + SEM_DADO_MS + 1);
const frAcabou = F.ler(c, sAcabou);
const v4Tv = sAcabou.voltas.find(v => v.n === 4), v4Fr = frAcabou.voltas.find(v => v.n === 4), v4Vivo = fr.voltas.find(v => v.n === 4);
t('fim da transmissão: Freadas refeitas (pacote novo)', frAcabou !== fr && sAcabou.fresco === false);
t('fim da transmissão: V4 não vale nos dois (TV e Freadas); ao vivo valia', v4Tv && v4Tv.descarte === 'resfriamento' && v4Fr && v4Fr.valida === false && v4Vivo && v4Vivo.valida === true,
  { tv: v4Tv && v4Tv.descarte, freadas: v4Fr && v4Fr.valida, vivo: v4Vivo && v4Vivo.valida });
t('fim da transmissão: mesma conta da página da volta (padrão = gravação acabada)', JSON.stringify(frAcabou) === JSON.stringify(freadasEnxuto(analisarFreadas(montarPaginaVolta(c.pontosAceitos())))));
t('controle: a página ao vivo ≠ a página da gravação acabada', JSON.stringify(frAcabou) !== JSON.stringify(fr));
const c2 = criarCerebroGpsTv({ guardarVoltas: true, guardarPontos: true });
for (const p of canal) c2.feedGps(p);
const fr2 = F.ler(c2, c2.snapshot());
t('cache: cérebro novo (replay recria) = pacote novo, mesma conta', fr2 !== fr && JSON.stringify(fr2) === JSON.stringify(fr));
// sem a opção guardarPontos: diz o motivo (não conta sobre lista vazia)
const c3 = criarCerebroGpsTv({ guardarVoltas: true });
for (const p of canal) c3.feedGps(p);
const fr3 = criarFreadasDaSessao().ler(c3, c3.snapshot());
t('sem guardarPontos: o cérebro não guarda nada', c3.pontosAceitos().length === 0);
t('sem guardarPontos: frenagem diz o motivo', fr3.ok === false && /guardarPontos/.test(fr3.motivo || ''), { ok: fr3.ok, motivo: fr3.motivo, voltas: fr3.voltas.length });
t('sem cérebro: frenagem não quebra', criarFreadasDaSessao().ler(null, null).ok === false);

// ── 3. motor ──
console.log('3. motor (injeção FuelTech: nada chega ao canal hoje)');
const m0 = pacoteMotor(sFim, criarLeitorMotor().estado(), canal.at(-1).tWall);
t('sem amostra: sem fonte, 0 amostras', m0.temFonte === false && m0.amostras === 0 && m0.ultimaHaS === null);
t('sem amostra: diz que nada chegou e por quê', typeof m0.semFonteTexto === 'string' && /FuelTech/.test(m0.semFonteTexto) && /ainda não existe/.test(m0.semFonteTexto));
t('sem amostra: nenhum canal com número (nada fictício)', m0.canais.length === CANAIS_MOTOR.length && m0.canais.every(k => k.valor === null && k.n === 0));
t('o que a FuelTech mede e o canal ainda não leva: 3 itens (22/11: avanço, duty, óleo e combustível passaram a ir)', m0.semLugarNoCanal.length === 3 && m0.semLugarNoCanal.length === MOTOR_SEM_LUGAR_NO_CANAL.length, m0.semLugarNoCanal);
t('trocas prováveis: total = o do cérebro da TV', m0.trocas.provavel === true && m0.trocas.total === sFim.trocas.total && m0.trocas.total > 0, { motor: m0.trocas.total, tv: sFim.trocas.total });
t('trocas por volta = as do cérebro', m0.trocas.porVolta.length === sFim.voltas.length && m0.trocas.porVolta.every((v, i) => v.n === sFim.voltas[i].n && v.trocas === sFim.voltas[i].trocas), m0.trocas.porVolta.map(v => v.n + ':' + v.trocas));
t('soma das voltas ≤ total da sessão', m0.trocas.porVolta.reduce((a, v) => a + (v.trocas || 0), 0) <= m0.trocas.total);
const L = criarLeitorMotor();
const r1 = L.amostra({ rpm: 5200, tpsPct: 87, lambda: 0.86, source: 'fueltech' }, 1000);
const r2 = L.amostra({ foo: 1, source: 'x' }, 1100);
const r3 = L.amostra({ rpm: NaN }, 1200);
const r4 = L.amostra({ rpm: 5300, waterTempC: 92, source: 'fueltech' }, 2000);
const r5 = L.amostra(null, 2100);
const e = L.estado();
t('amostra com canal conta; sem canal, NaN e vazio não', r1 && !r2 && !r3 && r4 && !r5 && e.n === 2, { r1, r2, r3, r4, r5, n: e.n });
t('guarda o último valor de cada canal e quantas vezes veio', e.canais.rpm.n === 2 && e.canais.rpm.valor === 5300 && e.canais.tpsPct.valor === 87 && e.canais.waterTempC.valor === 92 && e.canais.mapBar.n === 0 && e.canais.mapBar.valor === null);
const m1 = pacoteMotor(sFim, e, 3500);
t('com amostra: tem fonte, idade da última = 1,5 s', m1.temFonte && m1.amostras === 2 && m1.ultimaHaS === 1.5 && m1.fonte === 'fueltech' && m1.semFonteTexto === null, { temFonte: m1.temFonte, haS: m1.ultimaHaS, fonte: m1.fonte });
t('com amostra: canal que não veio segue sem número', m1.canais.find(k => k.chave === 'mapBar').valor === null && m1.canais.find(k => k.chave === 'rpm').valor === 5300);
t('estado devolvido é cópia (tela não altera o leitor)', (() => { e.canais.rpm.valor = 1; return L.estado().canais.rpm.valor === 5300; })());
L.reiniciar();
t('reiniciar zera (replay novo)', L.estado().n === 0 && L.estado().canais.rpm.valor === null);

// ── 3b. aba VISION (22/11): mostrador de ponteiro por canal — escala = ESCALAS da Telemetria (fonte única), ponteiro pronto ──
console.log('3b. Vision (FuelTech FT470: mostradores, marcha, transmitindo × parou, contrato do canal)');
t('Vision: nome e central', m0.nome === 'Vision' && m0.injecao === 'FuelTech FT470' && VISOES.find(v => v.id === 'motor').tecla === '4');
t('Vision: 12 mostradores, nenhum repetido', CANAIS_MOTOR.length === 12 && new Set(CANAIS_MOTOR.map(c => c.chave)).size === 12);
t('escala de cada mostrador = ESCALAS da Telemetria (nenhuma escrita à mão na Vision)', m0.canais.every(c => ESCALAS[c.chave] && c.min === ESCALAS[c.chave][0] && c.max === ESCALAS[c.chave][1]),
  m0.canais.filter(c => !ESCALAS[c.chave]).map(c => c.chave));
t('passo das marcas divide a escala em 2 a 20 partes inteiras', m0.canais.every(c => { const n = (c.max - c.min) / c.passo; return n >= 2 && n <= 20 && Math.abs(n - Math.round(n)) < 1e-9; }),
  m0.canais.map(c => c.chave + ':' + (c.max - c.min) / c.passo));
t('sem amostra: nenhum ponteiro, marcha sem número, não está transmitindo', m0.canais.every(c => c.frac === null) && m0.marcha.valor === null && m0.marcha.n === 0 && m0.vivo === false);
const LV = criarLeitorMotor();
LV.amostra({ rpm: 6000, lambda: 0.85, ignicaoAvancoDeg: 28.5, oilPressBar: 4.2, fuelPressBar: 3.5, oilTempC: 105, injecaoDutyAPct: 78, marcha: 3, waterTempC: 200, mapBar: -1, source: 'ft470' }, 10000);
const mv = (ms) => pacoteMotor(null, LV.estado(), ms);
const cv = (P, k) => P.canais.find(c => c.chave === k);
const v1 = mv(10000 + SEM_AMOSTRA_MS - 100), v2 = mv(10000 + SEM_AMOSTRA_MS + 100);
t('canais novos da FuelTech são lidos e contados', cv(v1, 'ignicaoAvancoDeg').valor === 28.5 && cv(v1, 'oilPressBar').n === 1 && cv(v1, 'fuelPressBar').valor === 3.5
  && cv(v1, 'oilTempC').valor === 105 && cv(v1, 'injecaoDutyAPct').valor === 78);
t('ponteiro = posição na escala do desenho (rotação 6000 em 0–8000 = 0,75; lambda 0,85 em 0,7–1,3 = 0,25; avanço 28,5 em −10–50 = 0,642)',
  cv(v1, 'rpm').frac === 0.75 && cv(v1, 'lambda').frac === 0.25 && cv(v1, 'ignicaoAvancoDeg').frac === 0.642,
  { rpm: cv(v1, 'rpm').frac, lambda: cv(v1, 'lambda').frac, av: cv(v1, 'ignicaoAvancoDeg').frac });
t('fora da escala o ponteiro encosta na ponta e o NÚMERO fica o de verdade (água 200 °C → 1; MAP −1 → 0)',
  cv(v1, 'waterTempC').frac === 1 && cv(v1, 'waterTempC').valor === 200 && cv(v1, 'mapBar').frac === 0 && cv(v1, 'mapBar').valor === -1);
t('canal que não veio segue sem ponteiro (bateria)', cv(v1, 'batteryV').valor === null && cv(v1, 'batteryV').frac === null);
t('marcha da central lida à parte (número grande)', v1.marcha.valor === 3 && v1.marcha.n === 1);
t('transmitindo: última amostra há menos de SEM_AMOSTRA_MS (régua da Telemetria) — controle logo depois = parou',
  v1.vivo === true && v2.vivo === false && v2.temFonte === true && cv(v2, 'rpm').valor === 6000, { v1: v1.vivo, v2: v2.vivo, SEM_AMOSTRA_MS });
// contrato do canal: todo canal que a Vision lê precisa passar pela ponte (stripSample) — a lista sai da FONTE (CANAIS_MOTOR)
{
  const ponte = readFileSync(new URL('../web/cockpit/cloud-bridge.js', import.meta.url), 'utf8');
  const strip = ponte.slice(ponte.indexOf('function stripSample'), ponte.indexOf('function stripSample') + 4000);
  const leva = (k) => new RegExp('\\b' + k + ':\\s*s\\.' + k + '\\b').test(strip);
  const faltam = CANAIS_MOTOR.concat([CANAL_MARCHA]).map(c => c.chave).filter(k => !leva(k));
  t('ponte: stripSample leva todo canal que a Vision lê', faltam.length === 0, faltam);
  t('controle: canal inventado não aparece na ponte', !leva('canalQueNaoExiste'));
  const contrato = readFileSync(new URL('../docs/CONTRATO_DADOS.md', import.meta.url), 'utf8');
  const semDoc = CANAIS_MOTOR.concat([CANAL_MARCHA]).map(c => c.chave).filter(k => !contrato.includes('`' + k + '`'));
  t('contrato (docs/CONTRATO_DADOS.md) cita todo canal que a Vision lê', semDoc.length === 0, semDoc);
}
// desenho da Vision (22/11, fotos do simulador e do Chrome de prova): (a) as pontas da escala cabem INTEIRAS no quadro do mostrador
// — com a linha de base na borda, a cauda da vírgula era cortada e «0,7» aparecia «0.7» (o texto vinha certo: log do app);
// (b) a TV web desenha a Vision sem esperar o GPS, como o app (o dado da FuelTech vem pela amostra do motor);
// (c) pontas em letra de TV (≥ 13; 9 px sumia) e números com ponto de milhar (5.625 rpm), como o app. As contas saem da FONTE.
{
  const motorSw = readFileSync(new URL('../ios/p1fast-tv/Sources/TelaMotor.swift', import.meta.url), 'utf8');
  const tvWebV = readFileSync(new URL('../_design-reference/mockup-command-box-vista-piloto.html', import.meta.url), 'utf8');
  // app: R = (altura do Canvas − reserva) / 1,5; o rótulo começa em cy + R/2 + 6 = 1,5R + 12 e a linha de 13 pt ocupa ~1,2 × 13.
  // 22/11 (coluna do piloto): a altura do Canvas sai da largura do cartão (alturaDesenho, entre o piso e o teto do min/max) →
  // a régua confere as DUAS pontas dessa faixa
  const cabeApp = (sw) => {
    const usa = /Canvas \{ ctx, tam in desenhar\(ctx, tam\) \}\s*\.frame\(height: alturaDesenho\)/.test(sw);
    const fx = sw.match(/let alturaDesenho = min\((\d+), max\((\d+), /) || [];
    const Hs = [+fx[1], +fx[2]];
    const res = +((sw.match(/\(tam\.height - (\d+)\) \/ 1\.5\)/) || [])[1]);
    const fonte = +((sw.match(/Text\(verbatim: rotuloEscala\(c\.min\)\)\.font\(\.system\(size: (\d+)\)\)/) || [])[1]);
    // 22/11 19h3x (faixas): o anel de fora desceu o centro (cy = R + 16) e a reserva subiu (40) → as duas folgas saem da FONTE
    const cyOff = +((sw.match(/cy = R \+ (\d+)\b/) || [])[1]), yOff = +((sw.match(/let yPonta = cy \+ R \* 0\.5 \+ (\d+),/) || [])[1]);
    const fins = Hs.map((H) => ({ H, fim: 1.5 * ((H - res) / 1.5) + cyOff + yOff + 1.2 * fonte }));
    return { ok: usa && Hs.every((H) => H > 0) && res > 0 && fonte >= 13 && cyOff >= 0 && yOff >= 0
      && fins.every((f) => f.fim <= f.H), Hs, res, cyOff, yOff, fonte, fins };
  };
  const a1 = cabeApp(motorSw);
  t('app: a linha das pontas da escala cabe inteira no mostrador (com a descida da vírgula)', a1.ok, a1);
  t('controle: com a reserva de antes (24) a régua reprova', !cabeApp(motorSw.replace(/\(tam\.height - \d+\) \/ 1\.5\)/, '(tam.height - 24) / 1.5)')).ok);
  t('controle: centro descido (cy = R + 16) com a reserva de antes (30) reprova', !cabeApp(motorSw.replace(/\(tam\.height - \d+\) \/ 1\.5\)/, '(tam.height - 30) / 1.5)')).ok);
  // web: o svgVision DE VERDADE (extraído da página) desenha os 12 mostradores nas duas larguras — o cartão largo (170, sem a
  // coluna) e o da coluna do piloto (VISION_W_COM_PILOTO): a letra das pontas ≥ 13 (22/11: encolher o SVG inteiro levava a ~9 px,
  // a que sumia na TV), a linha inteira dentro do quadro (descida ~0,25 × letra) e o rótulo inteiro na largura (≈ 0,6 × letra por sinal)
  const fnW = (h, nome) => { const i = h.indexOf('function ' + nome + '('); let d = 0, j = h.indexOf('{', i); for (; j < h.length; j++) { if (h[j] === '{') d++; else if (h[j] === '}' && --d === 0) break; } return h.slice(i, j + 1); };
  const canaisReais = pacoteMotor(null, null, 0).canais.map((c) => ({ ...c, frac: 0.5 }));
  const cabeWeb = (h) => {
    const wCol = +((h.match(/var VISION_W_COM_PILOTO = (\d+);/) || [])[1]);
    // a tabela de cores do estado (faixas, 22/11) mora fora do svgVision: vai junto, lida da página; faltou = reprova (fail-closed)
    const corEstado = (h.match(/var COR_ESTADO = \{[^}]*\};/) || [''])[0];
    let svgV; try { svgV = new Function(corEstado + fnW(h, 'numBR') + fnW(h, 'numMilBR') + fnW(h, 'svgVision') + 'return svgVision;')(); } catch (e) { return { ok: false, erro: String(e) }; }
    const ruins = [];
    for (const W of [undefined, wCol]) for (const c of canaisReais) {
      let s; try { s = svgV(c, true, W); } catch (e) { return { ok: false, erro: String(e), canal: c.chave }; }
      const wq = +(s.match(/<svg width="([\d.]+)"/) || [])[1], alt = +(s.match(/ height="([\d.]+)"/) || [])[1];
      for (const m of s.matchAll(/<text x="([\d.-]+)" y="([\d.-]+)" text-anchor="middle" font-size="(\d+)"[^>]*>([^<]*)<\/text>/g)) {
        const x = +m[1], y = +m[2], f = +m[3], meia = 0.3 * f * m[4].length;
        if (!(f >= 13 && y + 0.25 * f <= alt && x - meia >= 0 && x + meia <= wq)) ruins.push({ W: wq, canal: c.chave, rot: m[4], x, y, f, alt });
      }
    }
    return { ok: wCol > 0 && wCol < 170 && ruins.length === 0, wCol, ruins: ruins.slice(0, 4) };
  };
  const w1 = cabeWeb(tvWebV);
  t('TV web: pontas da escala em letra de TV (≥ 13), inteiras no SVG, no cartão largo E no da coluna do piloto', w1.ok, w1);
  t('controle: sem a tabela de cores do estado a régua reprova (não quebra a catraca)', !cabeWeb(tvWebV.replace(/var COR_ESTADO = \{[^}]*\};/, '')).ok);
  t('controle: o quadro de antes da folga da vírgula (+ 14 em vez de + 23) reprova', !cabeWeb(tvWebV.replace('ALT = Math.round(cy + R / 2 + 23)', 'ALT = Math.round(cy + R / 2 + 14)')).ok);
  t('controle: letra 9 nas pontas reprova', !cabeWeb(tvWebV.replace(/(f1\(e0\[1\] \+ \d+\) \+ '" text-anchor="middle" font-size=")13/g, '$19')).ok);
  t('controle: raio sem a folga do rótulo (R = W/2 − 4) reprova no cartão estreito', !cabeWeb(tvWebV.replace('Math.round((W / 2 - 20) / 0.866)', 'Math.round(W / 2 - 4)')).ok);
  // 26/11 (Câmbio): a aba Câmbio também sai da amostra do motor, sem esperar o GPS — a linha dela fica entre as duas
  const semGps = (h) => /if\(visao === 'motor'\) html = htmlMotor\(snap\);\s*else if\(visao === 'cambio'\) html = htmlCambio\(snap\);[^\n]*\n\s*else if\(!snap && visao !== 'ponto'\)/.test(h);
  t('TV web: a Vision e o Câmbio desenham sem esperar o GPS (como o app)', semGps(tvWebV));
  t('controle: a ordem de antes (espera o GPS) reprova', !semGps(tvWebV.replace("if(visao === 'motor') html = htmlMotor(snap);", "if(false) html = htmlMotor(snap);")));
  // milhar: as funções da TV web rodadas de verdade (extraídas da página)
  const fn = (nome) => { const i = tvWebV.indexOf('function ' + nome + '('); let d = 0, j = tvWebV.indexOf('{', i); for (; j < tvWebV.length; j++) { if (tvWebV[j] === '{') d++; else if (tvWebV[j] === '}' && --d === 0) break; } return tvWebV.slice(i, j + 1); };
  const { numBR: nB, numMilBR: nM } = new Function(fn('numBR') + fn('numMilBR') + 'return { numBR, numMilBR };')();
  t('TV web: milhar como no app (4.467 · −1.234,5 · 0,88 · 8)', nM(4467, 0) === '4.467' && nM(-1234.5, 1) === '−1.234,5' && nM(0.88, 2) === '0,88' && nM(8, 0) === '8',
    [nM(4467, 0), nM(-1234.5, 1), nM(0.88, 2), nM(8, 0)]);
  t('controle: sem o milhar a rotação sai «4467»', nB(4467, 0) === '4467');
  t('TV web: valor e leituras da Vision usam o milhar', /numMilBR\(c\.valor, c\.casas\)/.test(tvWebV) && /numMilBR\(c\.n, 0\) \+ ' leituras'/.test(tvWebV));
}

// ── 3c. Vision com o PILOTO à esquerda (22/11 ~16h5x, Flávio: «coloca do lado esquerdo a imagem dele correndo [...] embaixo o
//    carrinho, embaixo a pista, do lado esquerdo, a marcação de frenagem, mas não precisa comparar ela com a anterior [...] mais
//    grossa, que é o dobro [...] e lembrando que lá no vídeo tem a força G»). As peças da coluna saem da FONTE: os blocos da Visão
//    geral que moram na coluna do vídeo (x de 157,6 até 157,6 + 512 na base 1468×761) — TelaGeral.swift no app, o CSS do arranjo
//    na TV web (menos o que o padrão Ponto esconde). A freada «só de agora» da web roda a função de verdade num canvas de mentira.
console.log('3c. Vision com o piloto à esquerda (coluna da Visão geral, freada só de agora)');
{
  const ler = (rel) => readFileSync(new URL('../' + rel, import.meta.url), 'utf8');
  const geralSw = ler('ios/p1fast-tv/Sources/TelaGeral.swift'), motorSw = ler('ios/p1fast-tv/Sources/TelaMotor.swift');
  const modeloSw = ler('ios/p1fast-tv/Sources/ModeloTV.swift'), visoesSw = ler('ios/p1fast-tv/Sources/TelaVisoes.swift');
  const web = ler('_design-reference/mockup-command-box-vista-piloto.html');
  // a coluna da Visão geral no app: bloco(k, x, y, w, h) { Peça( … } com x dentro da coluna do vídeo, do vídeo para baixo
  const vid = geralSw.match(/bloco\(k, ([\d.]+), ([\d.]+), (\d+), (\d+)\) \{ CaixaVideo\(/) || [];
  const X0 = +vid[1], Y0 = +vid[2], LARG = +vid[3];
  const pecasApp = [...geralSw.matchAll(/bloco\(k, ([\d.]+), ([\d.]+), [\d.]+, [\d.]+\) \{\s*(\w+)\(/g)]
    .filter((m) => +m[1] >= X0 && +m[1] < X0 + LARG && +m[2] >= Y0).map((m) => m[3]);   // y ≥ o vídeo: o vidro do tempo (cabeçalho) fica fora
  t('a coluna da Visão geral (app) achada na fonte: vídeo, nuvem G, carrinho, pista', ['CaixaVideo', 'NuvemForcaG', 'PosicaoNaPista', 'MapaGeral'].every((p) => pecasApp.includes(p))
    && !pecasApp.includes('QuadroCurvas') && !pecasApp.includes('GlassTempoG'), pecasApp);
  const corpoCol = (sw) => { const i = sw.indexOf('struct VisionComPiloto'); return i < 0 ? '' : sw.slice(i, sw.indexOf('\nextension View', i)); };
  const colunaApp = (sw) => { const c = corpoCol(sw); return pecasApp.length >= 4 && pecasApp.every((p) => c.includes(p + '(')) && /MapaGeral\([^)]*soAgora: true\)/.test(c); };
  t('app: a Vision tem TODAS as peças da coluna, com a pista na freada só de agora', colunaApp(motorSw));
  const mutarCol = (sw, de, para) => { const i = sw.indexOf('struct VisionComPiloto'), c = corpoCol(sw); return sw.slice(0, i) + c.replace(de, para) + sw.slice(i + c.length); };
  t('controle: sem a nuvem da força G na coluna a régua reprova', mutarCol(motorSw, 'NuvemForcaG(', 'Nada(') !== motorSw && !colunaApp(mutarCol(motorSw, 'NuvemForcaG(', 'Nada(')));
  t('controle: a pista comparando com a melhor (sem soAgora) reprova', !colunaApp(motorSw.replace('soAgora: true)', ')')));
  // mesmas medidas da Visão geral: largura 512, vídeo 288, carrinho 29; margem do canto = a da coluna
  const med = (n) => +((motorSw.match(new RegExp('static var ' + n + ': CGFloat \\{ ([\\d.]+) \\}')) || [])[1]);
  const carr = geralSw.match(/bloco\(k, [\d.]+, [\d.]+, (\d+), (\d+)\) \{\s*PosicaoNaPista\(/) || [];
  t('app: a coluna tem as medidas da Visão geral (largura, vídeo, carrinho)', med('largura') === LARG && med('alturaVideo') === +vid[4] && med('alturaCarrinho') === +carr[2],
    { largura: med('largura'), video: med('alturaVideo'), carrinho: med('alturaCarrinho'), geral: [LARG, +vid[4], +carr[2]] });
  t('app: a Vision usa a coluna (TelaVisoes) e os mostradores seguem .equatable()', /case "motor": TelaMotor\(motor: modelo\.motor\)\.equatable\(\)[^\n]*\.comColunaDoPiloto\(modelo\)/.test(visoesSw));
  // 26/11 (Câmbio, Flávio: «mantenha o gráfico do lado esquerdo [...] em cima do vídeo dele andando»): a aba Câmbio usa a MESMA
  //    coluna; quem diz que a visão tem coluna é a marca comPiloto do registro VISOES do cérebro (Vision e Câmbio), nunca nome no app
  t('app: o Câmbio usa a coluna (TelaVisoes) e segue .equatable()', /case "cambio": TelaCambio\(cambio: modelo\.cambio\)\.equatable\(\)[^\n]*\.comColunaDoPiloto\(modelo\)/.test(visoesSw));
  const cerebroSw = ler('ios/p1fast-tv/Sources/Cerebro.swift');
  const pelaMarca = (sw) => /var comColuna: Bool \{ visoes\.first\(where: \{ \$0\.id == visao \}\)\?\.comPiloto == true \}/.test(sw);
  t('app: «tem coluna» sai da marca comPiloto do registro do cérebro', pelaMarca(modeloSw) && /struct Visao: Decodable, Hashable \{[^}]*let comPiloto: Bool\?/.test(cerebroSw));
  t('controle: «tem coluna» por nome de visão escrito no app reprova', !pelaMarca(modeloSw.replace('?.comPiloto == true }', '?.id == "motor" }')));
  // o modelo calcula posição, blocos e mapa também nas visões com coluna (ao vivo e no replay) — sem isso a coluna fica parada
  const calcula = (sw) => /if visao == "geral" \|\| comColuna \{\s*(?:\/\/[^\n]*\n\s*)*let p = c\.posicao\(agoraMs: agora\)/.test(sw)
    && /if \(visao == "geral" \|\| comColuna\) && \(n % 5 == 0 \|\| n % 5 == 2 \|\| pedirVisaoJa\) \{ quais \+= \["blocos", "mapa"\] \}/.test(sw);
  t('app: o modelo calcula posição, blocos e mapa nas visões com coluna (ao vivo e replay)', calcula(modeloSw));
  t('controle: o modelo de antes (só na Visão geral) reprova', !calcula(modeloSw.replace('if visao == "geral" || comColuna {', 'if visao == "geral" {')));
  // freada só de agora no app: sem a faixa verde e sem a passagem da melhor; agora começa no 0; números sem o da melhor
  const soAgoraApp = (sw) => /let agoraX = soAgora \? 0 : melhorL \+ folga/.test(sw) && /if !soAgora \{\s*ctx\.fill\(Path\(roundedRect: CGRect\(x: melhorX/.test(sw)
    && /if !soAgora \{ passagem\(b\?\.melhor/.test(sw) && /if !soAgora \{ Text\(numero\(melhor\)\)/.test(sw)
    && /BarraFreadaView\(k: k, b: extra\?\.barraFreada, soAgora: soAgora\)/.test(sw) && /NumerosFreadaView\(k: k, b: extra\?\.barraFreada, soAgora: soAgora\)/.test(sw);
  t('app: barra e números da freada «só de agora» (sem a melhor, na largura toda)', soAgoraApp(geralSw));
  t('controle: a barra que ainda desenha a melhor reprova', !soAgoraApp(geralSw.replace('if !soAgora { passagem(b?.melhor', 'do { passagem(b?.melhor')));
  t('app: a Visão geral continua comparando com a melhor (o MapaGeral dela não pede soAgora)',
    /MapaGeral\(k: k, pista: modelo\.pista, quadro: modelo\.quadro, extra: modelo\.mapaExtra,\s*ouro: parado \? nil : modelo\.posicao\?\.ouro\)/.test(geralSw));

  // TV web: as peças da coluna = regras do arranjo com left dentro da coluna do vídeo, menos as que o padrão Ponto esconde
  const pecasWeb = [...web.matchAll(/(?:html\.modo-tv\.pv-arranjo )?(\[data-block-id="\w+"\]|\.[\w-]+)\{left:([\d.]+)px(?:!important)?;top:([\d.]+)px/g)]
    .filter((m) => +m[2] >= X0 && +m[2] < X0 + LARG && +m[3] >= Y0).map((m) => m[1])
    .filter((sel, i, a) => a.indexOf(sel) === i)
    .filter((sel) => !new RegExp('html\\.modo-tv\\.estudo-ponto (?:\\.stage )?' + sel.replace(/[.[\]"]/g, '\\$&') + '\\{display:none!important').test(web));
  t('TV web: a coluna da Visão geral achada no CSS (vídeo, nuvem G, carrinho, pista, barra e números da freada; sem o Δ que o padrão Ponto esconde)',
    ['[data-block-id="video"]', '.tv-nuvem', '.aq-pos', '[data-block-id="mapa"]', '.aq-freada', '.aq-fnum'].every((x) => pecasWeb.includes(x))
    && !pecasWeb.includes('.tv-forca-num') && !pecasWeb.includes('.tv-faixa'), pecasWeb);
  const bloco = (h) => { const i = h.indexOf('<style id="vision-piloto">'); return i < 0 ? '' : h.slice(i, h.indexOf('</style>', i)); };
  // 26/11 (Câmbio): a coluna vale para toda visão marcada comPiloto no registro (Vision e Câmbio) — classe tv-com-piloto
  const PFX = 'html.modo-tv.pv-arranjo.tv-fora-geral.tv-com-piloto ';
  const colunaWeb = (h) => {
    const b = bloco(h), m = b.match(/\{visibility:visible;translate:(-?[\d.]+)px (-?[\d.]+)px;\}/) || [];
    // só os seletores da regra que mostra (a da altura também cita a barra da freada)
    const regra = m.index == null ? [] : b.slice(Math.max(b.lastIndexOf('}', m.index), b.lastIndexOf('>', m.index)) + 1, m.index).split(',').map((x) => x.trim());
    const listadas = pecasWeb.every((sel) => regra.includes(PFX + sel));
    const mg = med('margem');
    return { ok: listadas && +m[1] === +(mg - X0).toFixed(1) && +m[2] === +(mg - Y0).toFixed(1), dx: m[1], dy: m[2], esperado: [mg - X0, mg - Y0] };
  };
  const cw = colunaWeb(web);
  t('TV web: na Vision as peças da coluna ficam à mostra, encostadas no canto (margem do app)', cw.ok, cw);
  t('controle: sem a barra da freada no bloco a régua reprova', !colunaWeb(web.replace(PFX + '.aq-freada,\n', '')).ok);
  // a pista ganha a altura que sobra, como no app: 761 − 2 × margem − (vídeo + 3,5 + carrinho + 3); a barra = pista − 12 (Visão geral: 331 → 319)
  const hMapa = 761 - 2 * med('margem') - (med('alturaVideo') + 3.5 + med('alturaCarrinho') + 3);
  const mMapa = +((bloco(web).match(/\[data-block-id="mapa"\]\{height:([\d.]+)px!important;\}/) || [])[1]);
  const mFreada = +((bloco(web).match(/\.aq-freada canvas\{height:([\d.]+)px;\}/) || [])[1]);
  t('TV web: pista com a altura que sobra (a do app) e a barra da freada acompanhando', mMapa === hMapa && mFreada === hMapa - 12, { mMapa, mFreada, hMapa });
  const liga = (h) => /raiz\.classList\.toggle\('tv-com-piloto', visaoComPiloto\(visao\)\);/.test(h) && /import \{[^}]*\bvisaoComPiloto\b[^}]*\}\s*from '\/web\/command-box\/cerebro\/cerebro-tv-visoes\.js'/.test(h);
  t('TV web: a classe da coluna liga e desliga pela marca comPiloto do registro (Vision e Câmbio)', liga(web));
  t('controle: sem a classe a coluna nunca aparece (régua reprova)', !liga(web.replace("raiz.classList.toggle('tv-com-piloto', visaoComPiloto(visao));", '')));
  t('controle: classe ligada por lista à mão (só a Vision) reprova', !liga(web.replace("raiz.classList.toggle('tv-com-piloto', visaoComPiloto(visao));", "raiz.classList.toggle('tv-com-piloto', visao === 'motor');")));

  // freada «só de agora» na web: a função de VERDADE (desenharFreada) num canvas de mentira que grava o que foi pintado
  const fnD = (h, nome) => { const i = h.indexOf('function ' + nome + '('); let d = 0, j = h.indexOf('{', i); for (; j < h.length; j++) { if (h[j] === '{') d++; else if (h[j] === '}' && --d === 0) break; } return h.slice(i, j + 1); };
  const rodarFreada = (h, naVision) => {
    const pint = [], html = {};
    const ctx = { fillStyle: '', strokeStyle: '', lineWidth: 1, globalAlpha: 1, _p: null,
      setTransform() {}, clearRect() {}, beginPath() { this._p = null; }, roundRect(x, y, w, hh) { this._p = { x, w }; }, rect(x, y, w, hh) { this._p = { x, w }; },
      fill() { pint.push({ tipo: 'caixa', cor: this.fillStyle, x: this._p.x, w: this._p.w }); }, stroke() {},
      fillRect(x, y, w, hh) { pint.push({ tipo: 'ret', cor: this.fillStyle, x, w }); } };
    const canvas = { width: 0, height: 0, getContext: () => ctx };
    const wrap = { offsetHeight: naVision ? 401.5 : 319, appendChild() {} };
    const doc = { createElement: () => canvas };
    const RAIZ = { classList: { contains: (c) => c === 'tv-com-piloto' && naVision } };
    const trilha = [{ a: 80, g: -1.2 }, { a: 60, g: -1.2 }, { a: 40, g: -0.6 }];
    const pass = { ok: true, freou: true, freando: false, trilha, pisouAntesM: 90, soltouAntesM: 30, distanciaM: 55, kmhPisou: 151 };
    const b = { escalaM: 300, curva: { nome: 'Curva 1' }, agora: pass, melhor: { ...pass, pisouAntesM: 70, distanciaM: 48, kmhPisou: 155 } };
    const f = new Function('barraDaFreada', 'el', 'escala', 'RAIZ', 'pinta', 'esc', 'document', 'window', 'var FR = null;\n' + fnD(h, 'desenharFreada') + '\nreturn desenharFreada;')(
      () => b, () => wrap, () => 1, RAIZ, (cls, x) => { html[cls] = x; }, (x) => String(x), doc, { devicePixelRatio: 1 });
    f({});
    const verde = pint.filter((p) => p.cor === 'rgba(134,201,162,.30)'), fundo = pint.filter((p) => p.cor === 'rgba(40,45,52,.85)');
    const freio = pint.filter((p) => p.cor === 'rgba(255,90,78,.95)');
    return { verde: verde.length, fundo: fundo.map((p) => [p.x, p.w]), freioMaior: Math.max(...freio.map((p) => p.w)), freioX: Math.min(...freio.map((p) => p.x)),
      alturaCanvas: canvas.height, melhorNoNumero: /aq-fm/.test(html['aq-fnum'] || ''), agoraNoNumero: /aq-fa">90</.test(html['aq-fnum'] || '') };
  };
  const rv = rodarFreada(web, true), rg = rodarFreada(web, false);
  t('TV web, Vision: barra SÓ de agora — sem a faixa verde, fundo na largura toda (0–48), freio cheio = 48 (o dobro), números sem a melhor',
    rv.verde === 0 && rv.fundo.length === 1 && rv.fundo[0][0] === 0 && rv.fundo[0][1] === 48 && rv.freioMaior === 48 && rv.freioX === 0 && !rv.melhorNoNumero && rv.agoraNoNumero, rv);
  t('TV web, Vision: a barra tem a altura da caixa (pista mais alta)', rv.alturaCanvas === Math.round(401.5), rv.alturaCanvas);
  t('controle: na Visão geral a mesma função ainda compara (faixa verde, freio cheio = metade, número da melhor)',
    rg.verde === 1 && rg.fundo.length === 1 && rg.fundo[0][0] > 20 && rg.freioMaior === 22.5 && rg.melhorNoNumero && rg.alturaCanvas === 319, rg);
  const rm = rodarFreada(web.replace("var soAgora = RAIZ.classList.contains('tv-com-piloto');", 'var soAgora = false;'), true);
  t('controle: a barra de antes (sem soAgora) reprova na Vision', !(rm.verde === 0 && rm.freioMaior === 48 && !rm.melhorNoNumero), rm);
}

// ── 4. suspensão ──
console.log('4. suspensão (sem sensor de curso: pancadas do G vertical e traseira pelo giro)');
const su = pacoteSuspensao(sFim);
let leit = 0, acima = 0;
for (const p of aceitos) if (typeof p.gVert === 'number' && p.kmh != null && p.kmh >= PARADO_KMH) { leit++; if (Math.abs(p.gVert) > PANCADA_G) acima++; }
const pctRegua = Math.round((1000 * acima) / leit) / 10;
t('diz que não há sensor de curso', su.temSensorCurso === false && /sensor de curso/.test(su.semSensorTexto));
t('com gVert no canal: temGVert', su.pancadas.temGVert === true);
t('limite da pancada = 0,15 G (o do cérebro)', su.pancadas.limiteG === PANCADA_G && PANCADA_G === 0.15);
t('leituras andando = contagem própria sobre os pontos aceitos', su.pancadas.leituras === leit && leit > 0, { pacote: su.pancadas.leituras, regua: leit });
t('% acima do limite = contagem própria', su.pancadas.pctAcima === pctRegua, { pacote: su.pancadas.pctAcima, regua: pctRegua });
// controle que DEVE falhar: a mesma régua com o limite errado (0,10 G) dá outro número — a régua enxerga a diferença
let acima10 = 0; for (const p of aceitos) if (typeof p.gVert === 'number' && p.kmh != null && p.kmh >= PARADO_KMH && Math.abs(p.gVert) > 0.10) acima10++;
t('controle: com o limite errado (0,10 G) a régua NÃO bate', Math.round((1000 * acima10) / leit) / 10 !== su.pancadas.pctAcima, { com010: Math.round((1000 * acima10) / leit) / 10, pacote: su.pancadas.pctAcima });
t('pancadas: total = o do cérebro', su.pancadas.total === sFim.pancadas.total && su.pancadas.total > 0, { pacote: su.pancadas.total, tv: sFim.pancadas.total });
t('pancadas por volta = as do cérebro', su.pancadas.porVolta.length === sFim.voltas.length && su.pancadas.porVolta.every((v, i) => v.n === sFim.voltas[i].n && v.pancadas === (sFim.voltas[i].pancadas || 0)), su.pancadas.porVolta.map(v => v.n + ':' + v.pancadas));
t('lugares repetidos: no máximo 8, cada um em 2+ voltas', su.pancadas.lugares.length > 0 && su.pancadas.lugares.length <= 8 && su.pancadas.lugares.every(l => l.voltas.length >= 2), su.pancadas.lugares.map(l => l.voltas.length));
const lugTv = sFim.pancadas.lugaresRepetidos || [];
// régua própria (07/11 03h1x): os 8 que se repetem em mais voltas e, no empate, de maior |G| — mostrados na ordem da pista
const chaveL = (l) => l.frac + '|' + l.n + '|' + l.maxG;
const regua8 = lugTv.slice().sort((a, b) => b.voltas.length - a.voltas.length || Math.abs(b.maxG) - Math.abs(a.maxG)).slice(0, 8);
const noPacote = su.pancadas.lugares.map(chaveL);
t('lugares = os 8 de mais voltas e maior pancada (régua própria)', su.pancadas.lugares.length === Math.min(8, lugTv.length) && regua8.every((l) => noPacote.includes(chaveL(l))), { pacote: noPacote, regua: regua8.map(chaveL) });
t('lugares na ordem da pista (fração crescente)', su.pancadas.lugares.every((l, i, a) => i === 0 || a[i - 1].frac <= l.frac), su.pancadas.lugares.map(l => l.frac));
t('lugaresTotal = quantos o cérebro achou', su.pancadas.lugaresTotal === lugTv.length && lugTv.length > 8, { pacote: su.pancadas.lugaresTotal, tv: lugTv.length });
// controle que DEVE dar diferente nesta gravação: a regra velha (8 primeiros da lista do cérebro) escolhe outros lugares
const velha8 = lugTv.slice(0, 8).map(chaveL);
t('controle: a regra velha (8 primeiros) escolhe outros lugares', velha8.some((k) => !noPacote.includes(k)), { velha: velha8 });
const distMed = (() => { const a = sFim.voltas.map(v => v.distM).filter(Number.isFinite).sort((p, q) => p - q); return a.length % 2 ? a[(a.length - 1) / 2] : (a[a.length / 2 - 1] + a[a.length / 2]) / 2; })();
t('lugar: metros = fração × volta mediana', su.pancadas.lugares.every(l => l.m === Math.round(l.frac * distMed)), { distMed, l: su.pancadas.lugares.map(l => [l.frac, l.m]) });
t('lugar: nome do trecho da pista', su.pancadas.lugares.every(l => typeof l.trecho === 'string' && l.trecho.length > 0), su.pancadas.lugares.map(l => l.trecho));
t('traseira: com giro no canal', su.traseira.temGiro === true && su.traseira.provavel === true);
t('traseira: total = o do cérebro', su.traseira.total === sFim.traseira.total, { pacote: su.traseira.total, tv: sFim.traseira.total });
// sem gVert/giroZ (canal velho, emissor antes de 07/11): a tela não diz «pista lisa»
const c4 = criarCerebroGpsTv({ guardarVoltas: true });
for (const p of semVert) c4.feedGps(p);
const su4 = pacoteSuspensao(c4.snapshot());
t('sem gVert no canal: temGVert falso, % nula, 0 pancadas', su4.pancadas.temGVert === false && su4.pancadas.pctAcima === null && su4.pancadas.leituras === 0 && su4.pancadas.total === 0, su4.pancadas);
t('sem giroZ no canal: temGiro falso', su4.traseira.temGiro === false);
t('pacote sem snapshot não quebra', pacoteSuspensao(null).pancadas.total === 0 && pacoteMotor(null, null, null).trocas.total === 0);

// ── 5. página da volta AO VIVO (erro 4, 07/11: a tela de freadas recriava o cérebro e repassava a sessão inteira a cada volta) ──
console.log('5. página ao vivo (criarPaginaAoVivo) = página da sessão inteira (montarPaginaVolta), em 4 gravações');
const json = (x) => JSON.stringify(x);
const tDe = (p) => (typeof p.tWall === 'number' ? p.tWall : p.t);
// régua de fora do km/h: o laço da conferência ANTES do erro 4 (lista inteira, janelas de 1 s sem sobreposição), copiado aqui
function conferirKmhLacoAntigo(pontos) {
  const dist = (a, b) => { const kLat = 110540, kLng = 111320 * Math.cos((a.lat * Math.PI) / 180); return Math.hypot((b.lat - a.lat) * kLat, (b.lng - a.lng) * kLng); };
  const r3 = (v) => Math.round(v * 1000) / 1000;
  const razoes = [];
  let i = 0;
  while (i < pontos.length - 1) {
    let j = i, d = 0, somaK = 0, nK = 0;
    while (j < pontos.length - 1 && pontos[j].t - pontos[i].t < 1000) { d += dist(pontos[j], pontos[j + 1]); if (pontos[j].kmh != null) { somaK += pontos[j].kmh; nK++; } j++; }
    const dt = (pontos[j].t - pontos[i].t) / 1000;
    if (dt >= 0.8 && dt <= 1.5 && nK > 0) { const kd = d / dt * 3.6; if (kd >= KMH_MIN_CONFERIR) razoes.push(somaK / nK / kd); }
    i = j > i ? j : i + 1;
  }
  if (razoes.length < 10) return { razao: null, janelas: razoes.length, fator: 1, aviso: null };
  razoes.sort((a, b) => a - b);
  const razao = r3(razoes[Math.floor(razoes.length / 2)]);
  if (Math.abs(razao - RAZAO_LEITOR_ANTIGO) < 0.3) return { razao, janelas: razoes.length, fator: 1 / RAZAO_LEITOR_ANTIGO, aviso: 'A velocidade desta gravação veio 3,6× maior (leitor antigo do RaceBox) — corrigida pela distância andada.' };
  if (Math.abs(razao - 1) > 0.15) return { razao, janelas: razoes.length, fator: 1, aviso: 'A velocidade gravada não bate com a distância andada (razão ' + String(razao).replace('.', ',') + ') — conferir o aparelho.' };
  return { razao, janelas: razoes.length, fator: 1, aviso: null };
}
// as 4 gravações: 31/10 no formato do canal; 31/10 e 21/06 como o replay da TV entrega (replay-tv.js: pontosDaGravacao + km/h
// corrigido; o ponto só tem t, sem tWall); 21/06 crua (km/h 3,6× do leitor antigo: a página corrige → caminho antigo)
const linhas21 = JSON.parse(readFileSync(new URL('../web/command-box/fixtures/replay-hoje-2026-06-21.json', import.meta.url), 'utf8')).amostras;
const comoReplay = (ls) => { const pts = pontosDaGravacao(ls); const k = conferirKmhLacoAntigo(pts); return k.fator === 1 ? pts : pts.map((q) => ({ ...q, kmh: q.kmh == null ? null : q.kmh * k.fator })); };
const GRAV = [
  { nome: '31/10 canal', pts: canal, aoVivo: true, cada: 4000 },
  { nome: '31/10 replay (só t)', pts: comoReplay(linhas), aoVivo: true, cada: Infinity },   // leitura no meio da volta: só na 1ª (custo)
  { nome: '21/06 replay (÷3,6)', pts: comoReplay(linhas21), aoVivo: true, cada: Infinity },
  { nome: '21/06 crua (×3,6)', pts: linhas21.filter((l) => l.tipo === 'gps'), aoVivo: false, motivo: /fator/, cada: Infinity, soFim: true },   // só prova o desvio
];
t('21/06 crua: a régua de fora vê o km/h 3,6× (fator ≠ 1)', conferirKmhLacoAntigo(pontosDaGravacao(GRAV[3].pts)).fator !== 1);
t('21/06 replay: km/h já corrigido (fator 1)', conferirKmhLacoAntigo(pontosDaGravacao(GRAV[2].pts)).fator === 1);
const agora = () => globalThis.performance.now();
function rodar(g) {
  const c = criarCerebroGpsTv({ guardarVoltas: true, guardarPontos: true });
  const P = PV.criarPaginaAoVivo(), memo = new WeakMap();          // como a TV: lida só quando fecha volta (e no fim)
  const Pm = PV.criarPaginaAoVivo(), memoM = new WeakMap();        // lida também no meio da volta (pontos novos aos pedaços)
  const r = { leituras: 0, iguais: 0, freIguais: 0, meioLeituras: 0, meioIguais: 0, msNova: 0, msAntiga: 0, caminhos: new Set(), dif: null, nVoltas: 0, entregues: [] };
  const comparar = (acabou, rotulo, soMeio) => {
    let t0 = agora();
    const antiga = montarPaginaVolta(c.pontosAceitos(), { transmissaoAcabou: acabou });
    const fa = json(analisarFreadas(antiga));
    const msA = agora() - t0;                                       // a conta antiga: sessão inteira + freadas do zero
    if (Number.isFinite(g.cada)) {
      const nm = Pm.ler(c, { transmissaoAcabou: acabou });
      r.meioLeituras++;
      if (json(nm) === json(antiga) && json(FR.analisarFreadas(nm, { memo: memoM })) === fa) r.meioIguais++; else if (!r.dif) r.dif = rotulo + ' (lida no meio)';
    }
    if (soMeio) return;
    t0 = agora();
    const nova = P.ler(c, { transmissaoAcabou: acabou });
    const fo = FR.analisarFreadas(nova, { memo }), fn = json(fo);
    r.msNova += agora() - t0;
    r.entregues.push({ fo, fn });
    r.msAntiga += msA;
    r.leituras++;
    const cam = P.caminho(); r.caminhos.add(cam.aoVivo ? 'ao vivo' : cam.motivo);
    if (json(nova) === json(antiga)) r.iguais++; else if (!r.dif) r.dif = rotulo + ' página';
    if (fn === fa) r.freIguais++; else if (!r.dif) r.dif = rotulo + ' freadas';
  };
  let desde = 0, aceitos = 0, ultT = null;
  for (const p of g.pts) {
    if (!c.feedGps(p)) continue;
    aceitos++; ultT = tDe(p);
    const s = c.snapshot(ultT);
    if (s.voltas.length !== r.nVoltas) { r.nVoltas = s.voltas.length; if (!g.soFim) comparar(false, 'volta ' + r.nVoltas); }
    else if (aceitos - desde >= g.cada) { desde = aceitos; comparar(false, 'ponto ' + aceitos, true); }
  }
  c.snapshot(ultT + SEM_DADO_MS + 1);     // a transmissão acabou: a parada em curso conta (erro 6)
  comparar(true, 'fim da transmissão');
  r.aceitos = aceitos; r.cerebro = c;
  return r;
}
const RES = GRAV.map((g) => ({ g, r: rodar(g) }));
for (const { g, r } of RES) {
  t(`${g.nome}: fecha volta (${r.nVoltas}) e lê a página ${g.soFim ? 'no fim' : 'a cada uma + no fim'}`, r.nVoltas >= 2 && r.leituras === (g.soFim ? 1 : r.nVoltas + 1), { voltas: r.nVoltas, leituras: r.leituras, aceitos: r.aceitos });
  t(`${g.nome}: página ao vivo = montarPaginaVolta da sessão inteira (${r.iguais}/${r.leituras})`, r.iguais === r.leituras, r.dif);
  t(`${g.nome}: freadas iguais (${r.freIguais}/${r.leituras})`, r.freIguais === r.leituras, r.dif);
  if (Number.isFinite(g.cada)) t(`${g.nome}: lida também no meio da volta, segue igual (${r.meioIguais}/${r.meioLeituras})`, r.meioLeituras > r.leituras && r.meioIguais === r.meioLeituras, r.dif);
  if (g.aoVivo) t(`${g.nome}: saiu pelo caminho AO VIVO em todas`, r.caminhos.size === 1 && r.caminhos.has('ao vivo'), [...r.caminhos]);
  else t(`${g.nome}: caminho antigo, e diz por quê`, !r.caminhos.has('ao vivo') && [...r.caminhos].every((m) => g.motivo.test(m || '')), [...r.caminhos]);
  // a passagem guardada sai em cópia: a leitura seguinte (outra referência) não reescreve o pacote que a tela já recebeu
  if (!g.soFim) t(`${g.nome}: pacote de freadas já entregue não muda nas leituras seguintes`, r.entregues.length >= 2 && r.entregues.every((e) => json(e.fo) === e.fn), r.entregues.map((e) => json(e.fo) === e.fn));
  t(`${g.nome}: conferência do km/h = laço antigo (régua de fora)`, json(PV.conferirKmh(pontosDaGravacao(r.cerebro.pontosAceitos()))) === json(conferirKmhLacoAntigo(pontosDaGravacao(r.cerebro.pontosAceitos()))));
}
{ // a MESMA página ao vivo lendo outro cérebro (replay recria o cérebro ao pular): recomeça do zero, não soma em cima do velho
  const P8 = PV.criarPaginaAoVivo(), cVelho = RES[1].r.cerebro, cNovo = RES[2].r.cerebro;
  P8.ler(cVelho, { transmissaoAcabou: true });
  const p8 = P8.ler(cNovo, { transmissaoAcabou: true });
  t('página ao vivo: cérebro trocado → recomeça do zero (= sessão inteira do novo)', P8.caminho().aoVivo === true && json(p8) === json(montarPaginaVolta(cNovo.pontosAceitos(), { transmissaoAcabou: true })), P8.caminho());
}
const r31 = RES[0].r;
const vezes = r31.msAntiga / Math.max(r31.msNova, 0.001);
console.log(`     tempo nas ${r31.leituras} leituras de 31/10 (canal): antiga ${Math.round(r31.msAntiga)} ms × nova ${Math.round(r31.msNova)} ms = ${vezes.toFixed(1)}×`);
t('31/10: a página ao vivo é ≥ 5× mais rápida que refazer a sessão (somado nas voltas)', vezes >= 5, { antigaMs: Math.round(r31.msAntiga), novaMs: Math.round(r31.msNova) });
t('replay 31/10: a frenagem do replay mostra as voltas (antes de 07/11: «nenhuma volta fechada»)', (() => { const c5 = RES[1].r.cerebro; const F5 = criarFreadasDaSessao(); const f = F5.ler(c5, c5.snapshot()); return f.ok === true && f.voltas.length === RES[1].r.nVoltas; })());
// controles: a régua enxerga erro de memória guardada e de leitura de ponto
{
  const c5 = RES[0].r.cerebro, snap5 = c5.snapshot(), antiga = montarPaginaVolta(c5.pontosAceitos());
  const v1 = snap5.voltas[0], v2 = snap5.voltas[1];
  const faixa = (v) => { let vMax = null, vMin = null; for (const q of v.perfil) { if (q.kmh == null) continue; if (vMax == null || q.kmh > vMax) vMax = q.kmh; if (vMin == null || q.kmh < vMin) vMin = q.kmh; } return { vMax, vMin }; };
  const mTroca = new WeakMap([[v1.perfil, faixa(v2)], [v2.perfil, faixa(v1)]]);
  const errada = PV.paginaDoSnapshot(snap5, antiga.sessao, mTroca);
  t('controle: faixa de km/h guardada trocada entre V1 e V2 → a régua NÃO bate', json(errada) !== json(antiga) && json(PV.paginaDoSnapshot(snap5, antiga.sessao, new WeakMap())) === json(antiga));
  const mP = new WeakMap(), certa = json(analisarFreadas(antiga));
  t('memo das passagens: 2ª leitura (do memo) = conta do zero', json(FR.analisarFreadas(antiga, { memo: mP })) === certa && json(FR.analisarFreadas(antiga, { memo: mP })) === certa);
  const a1 = antiga.voltas[0].perfil, a2 = antiga.voltas[1].perfil;   // o memo é do perfil do pacote (aqui: o cérebro que a página recriou)
  const g1 = mP.get(a1), g2 = mP.get(a2);
  mP.set(a1, g2); mP.set(a2, g1);
  t('memo das passagens trocado entre voltas → a guarda refaz (mesma conta)', g1 && g2 && json(FR.analisarFreadas(antiga, { memo: mP })) === certa);
  const mC = new WeakMap(); FR.analisarFreadas(antiga, { memo: mC });
  let adulteradas = 0;   // onde pisou (inicio.m) de cada passagem guardada da V1, 7 m mais longe
  for (const [, med] of mC.get(a1)) if (med.passagem && med.passagem.inicio) { med.passagem.inicio = { ...med.passagem.inicio, m: med.passagem.inicio.m + 7 }; adulteradas++; }
  t('controle: passagem guardada adulterada → a régua NÃO bate', adulteradas > 0 && json(FR.analisarFreadas(antiga, { memo: mC })) !== certa, { adulteradas });
}
// ponto que a página leria diferente do cérebro → caminho antigo (mesma página que a sessão inteira), dizendo o motivo
const caminhoCom = (mexer, opc = { guardarVoltas: true, guardarPontos: true }, conferirIgual = true) => {
  const c6 = criarCerebroGpsTv(opc);
  for (let i = 0; i < canal.length; i++) {   // até fechar a 1ª volta (o ponto mexido é o 3.001º)
    c6.feedGps(i === 3000 ? mexer({ ...canal[i] }) : canal[i]);
    if (i > 3000 && i % 50 === 0 && c6.snapshot().voltas.length >= 1) break;
  }
  const P6 = PV.criarPaginaAoVivo();
  const pag = P6.ler(c6, { transmissaoAcabou: false });
  return { cam: P6.caminho(), igual: !conferirIgual || json(pag) === json(montarPaginaVolta(c6.pontosAceitos(), { transmissaoAcabou: false })) };
};
const kNaN = caminhoCom((p) => { p.kmh = NaN; return p; });
t('kmh NaN aceito pelo cérebro → caminho antigo «kmh ou G não finito»', !kNaN.cam.aoVivo && /não finito/.test(kNaN.cam.motivo) && kNaN.igual, kNaN.cam);
const kAcc = caminhoCom((p) => { p.hacc = (p.accM ?? 1) + 0.5; return p; }, undefined, false);   // caminho antigo = montarPaginaVolta por construção
t('accM ≠ hacc → caminho antigo «precisão»', !kAcc.cam.aoVivo && /precisão/.test(kAcc.cam.motivo) && kAcc.igual, kAcc.cam);
const kSemV = caminhoCom((p) => p, { guardarPontos: true }, false);
t('cérebro sem guardarVoltas → caminho antigo «volta sem perfil»', !kSemV.cam.aoVivo && /perfil/.test(kSemV.cam.motivo) && kSemV.igual, kSemV.cam);
const kOk = caminhoCom((p) => p);
t('controle: o mesmo canal sem mexer → caminho ao vivo', kOk.cam.aoVivo === true && kOk.igual, kOk.cam);
// cache das Freadas: snapshot de OUTRO cérebro com o mesmo nº de voltas não prende a tela numa página velha
{
  const cA = criarCerebroGpsTv({ guardarVoltas: true, guardarPontos: true }), cB = criarCerebroGpsTv({ guardarVoltas: true, guardarPontos: true });
  const ateVoltas = (cx, n) => { for (const p of canal) { if (cx.snapshot().voltas.length >= n) break; cx.feedGps(p); } };
  ateVoltas(cA, 2); ateVoltas(cB, 1);
  const F7 = criarFreadasDaSessao();
  const f1 = F7.ler(cB, cA.snapshot());                 // quadro de transição (replay recriou o cérebro): snapshot ainda do velho
  ateVoltas(cB, 2);
  const f2 = F7.ler(cB, cB.snapshot());
  t('cache: snapshot do cérebro velho (mesmo nº de voltas) não prende a página', f1.voltas.length === 1 && f2.voltas.length === 2, { antes: f1.voltas.length, depois: f2.voltas.length });
}

// ── 6. replay leva pancada e giro (erro 9, 07/11: pontosDaGravacao largava gVert e giroZ → no replay de outro dia a
//       Suspensão dizia «sem G vertical» e a traseira sumia, com a gravação trazendo os dois) ──
console.log('6. replay (pontosDaGravacao) leva gVert e giroZ: a Suspensão do replay = a do canal');
{
  const doReplay = comoReplay(linhas);
  // chave = a do «linha repetida» de pontosDaGravacao (instante, lugar e km/h): a gravação tem 3 pares no mesmo instante e lugar
  const chaveP = (lat, lng, tt, kmh) => tt + '|' + lat + '|' + lng + '|' + kmh;
  const fin = (v) => (typeof v === 'number' && Number.isFinite(v) ? v : null);
  // 07/11 (junção do item 3, relógio do GPS): o replay lê cada linha na hora do PRÓPRIO GPS (horaDaLinha); a chave e o
  // canal desta comparação usam a MESMA hora — senão a régua mede a troca de relógio, não a passagem do gVert/giroZ
  const rel = relogioDaGravacao(linhas);
  const daLinha = new Map();
  for (const l of linhas) if ((l.Tipo ?? l.tipo) === 'gps' && l.Dados) daLinha.set(chaveP(l.Dados.lat, l.Dados.lon ?? l.Dados.lng, horaDaLinha(l, rel), fin(l.Dados.kmh)), l.Dados);
  const horaDe = new Map(linhas.filter(l => (l.Tipo ?? l.tipo) === 'gps' && l.Dados).map(l => [l, horaDaLinha(l, rel)]));
  const canalGps = linhas.filter(l => horaDe.has(l)).map(l => ({
    lat: l.Dados.lat, lng: l.Dados.lon ?? l.Dados.lng, kmh: l.Dados.kmh, fix: l.Dados.fix, accM: l.Dados.hacc,
    tWall: horaDe.get(l), source: 'racebox', gLong: l.Dados.gLong, gLat: l.Dados.gLat, zeroOk: l.Dados.zeroOk === true,
    ...(Number.isFinite(l.Dados.gVert) ? { gVert: l.Dados.gVert } : {}), ...(Number.isFinite(l.Dados.giroZ) ? { giroZ: l.Dados.giroZ } : {}),
  })).filter(p => Number.isFinite(p.lat) && Number.isFinite(p.lng) && Number.isFinite(p.tWall)).sort((a, b) => a.tWall - b.tWall);
  t('régua: a gravação de 31/10 tem a hora do GPS (senão esta seção mede o relógio antigo)', rel.fonte === 'gps' && rel.pontosComUtc > 10000, rel);
  let comVert = 0, comGiro = 0, diferentes = 0;
  for (const p of doReplay) {
    const d = daLinha.get(chaveP(p.lat, p.lng, p.t, p.kmh));
    if (!d || p.gVert !== fin(d.gVert) || p.giroZ !== fin(d.giroZ)) diferentes++;
    if (p.gVert != null) comVert++;
    if (p.giroZ != null) comGiro++;
  }
  t('replay 31/10: cada ponto chega com o MESMO gVert e giroZ da linha gravada', diferentes === 0 && comVert > 10000 && comGiro > 10000,
    { pontos: doReplay.length, comVert, comGiro, diferentes });
  const suDe = (pts) => { const cx = criarCerebroGpsTv({ guardarVoltas: true }); for (const p of pts) cx.feedGps(p); return pacoteSuspensao(cx.snapshot()); };
  const suCanal = suDe(canalGps), suReplay = suDe(doReplay);
  t('régua ligada: no canal há pancadas, lugares e giro', suCanal.pancadas.temGVert && suCanal.pancadas.total > 0
    && suCanal.pancadas.lugares.length > 0 && suCanal.traseira.temGiro, { total: suCanal.pancadas.total, lugares: suCanal.pancadas.lugares.length });
  t('replay 31/10: Suspensão (pancadas, lugares, traseira) = a do canal', json(suReplay) === json(suCanal),
    { replay: [suReplay.pancadas.total, suReplay.traseira.total], canal: [suCanal.pancadas.total, suCanal.traseira.total] });
  const suSem = suDe(doReplay.map(({ gVert, giroZ, ...resto }) => resto));
  t('controle: replay sem os 2 campos (a leitura antiga) → «sem gVert», sem giro, diferente do canal',
    suSem.pancadas.temGVert === false && suSem.traseira.temGiro === false && json(suSem) !== json(suCanal));
  const de21 = comoReplay(linhas21);
  t('21/06 (gravação sem os 2): gVert/giroZ null, sem número inventado', de21.length > 1000 && de21.every((p) => p.gVert === null && p.giroZ === null));
  const su21 = suDe(de21);
  t('21/06: Suspensão diz «sem gVert» (não «pista lisa») e sem giro', su21.pancadas.temGVert === false && su21.pancadas.total === 0 && su21.traseira.temGiro === false);
}

// ── 7. régua ÚNICA do «freou no ponto» (erro 10, 07/11: a tabela da Frenagem pintava a partir de 3 m e o motivo da perda dizia
//       «freou mais cedo» só acima de 5 m — duas réguas; 3 m é ruído a 25 Hz) ──
console.log('7. «freou no ponto» = 5 m, uma régua só (cérebro decide, as 2 telas só pintam)');
{
  t('a régua é 5 m', FREOU_NO_PONTO_M === 5);
  t('borda: 5 m = no ponto; 5,1 m (antes ou depois) = fora; sem medida = null', freouForaDoPonto(5) === false && freouForaDoPonto(-5) === false
    && freouForaDoPonto(5.1) === true && freouForaDoPonto(-5.1) === true && freouForaDoPonto(null) === null && freouForaDoPonto(NaN) === null);
  const fu = (m) => ({ ok: true, inicioFreadaM: m }), pas = { kmhMin: 100, kmhSaida: 100 };
  const temCedo = (cedo) => motivosDaPerda(pas, pas, fu(100 - cedo), fu(100)).some((x) => x.tipo === 'freada');
  t('motivo da perda: «freou mais cedo» só fora do ponto (5 não, 5,1 sim; pisar depois não é «mais cedo»)', !temCedo(5) && temCedo(5.1) && !temCedo(-8) && temCedo(12));
  const pac = criarFreadasDaSessao().ler(c, sFim);
  const ps = pac.curvas.flatMap((cv) => cv.passagens);
  const medidas = ps.filter((p) => p.vsRefM != null);
  t('pacote da Frenagem leva a régua (noPontoM = 5)', pac.noPontoM === 5);
  t('cada passagem: foraDoPonto = |× REF| > 5 m (null sem medida)', ps.length > 0 && ps.every((p) => p.foraDoPonto === (p.vsRefM == null ? null : Math.abs(p.vsRefM) > 5)),
    ps.filter((p) => p.foraDoPonto !== (p.vsRefM == null ? null : Math.abs(p.vsRefM) > 5)).slice(0, 3));
  const nFora = medidas.filter((p) => p.foraDoPonto).length, entre3e5 = medidas.filter((p) => Math.abs(p.vsRefM) >= 3 && Math.abs(p.vsRefM) <= 5).length;
  t('régua ligada (31/10): há passagem fora e no ponto; entre 3 e 5 m deixa de pintar', nFora > 0 && nFora < medidas.length && entre3e5 > 0,
    { medidas: medidas.length, fora: nFora, entre3e5 });
  // as 2 telas só pintam o que o pacote diz e escrevem a régua do pacote; a cópia de antes do erro 10 é o controle
  const fonte = (rel) => readFileSync(new URL('../' + rel, import.meta.url), 'utf8');
  const V10 = '.claude-exec/obra-plano-tvbox-app-20261106/_versoes/';
  // 09/11: a visão Frenagem foi refeita por trecho (cerebro-frenagem-trecho.js) e não tem mais a coluna × REF; a mesma regra
  // vale na tela nova: a pisada × melhor tempo e × melhor saída só pinta pelo foraDoPonto do pacote e escreve a régua do pacote
  // (t.igual.m = FREOU_NO_PONTO_M). Controles: a tela de antes do erro 10 e a de antes desta troca (3 m decidido na tela) reprovam.
  const telaWebOk = (h) => /frDifM\(p\.vsTempo\.pisouM, p\.vsTempo\.foraDoPonto, I\.m\)/.test(h) && /frDifM\(p\.vsSaida\.pisouM, p\.vsSaida\.foraDoPonto, I\.m\)/.test(h)
    && /if\(fora === false\)/.test(h) && !/function frDifM\(d, ruido\)/.test(h) && !/menos de 3 m/.test(h);
  const telaAppOk = (sw) => /p\.foraDoPonto == true \? corDif\(p\.vsRefM\.map \{ -\$0 \}\)/.test(sw) && /numBR\(f\.noPontoM\)/.test(sw)
    && !/neutro: 3\b/.test(sw) && !/menos de 3 m/.test(sw);
  const decodeOk = (sw) => /let foraDoPonto: Bool\?/.test(sw) && /let noPontoM: Double\?/.test(sw);
  t('TV do navegador: a coluna × REF pinta pelo foraDoPonto e a legenda diz a régua do pacote', telaWebOk(fonte('_design-reference/mockup-command-box-vista-piloto.html')));
  t('app: a coluna × REF pinta pelo foraDoPonto e a legenda diz a régua do pacote', telaAppOk(fonte('ios/p1fast-tv/Sources/TelaFreadas.swift')));
  t('app: o pacote decodificado traz foraDoPonto e noPontoM', decodeOk(fonte('ios/p1fast-tv/Sources/Cerebro.swift')));
  t('controle: a TV de antes da régua única na Frenagem por trecho (3 m na tela, 09/11) reprova', !telaWebOk(fonte('.claude-exec/obra-frenagem-trecho-20261109/_versoes/mockup-antes-regua5m-1109.html')));
  t('controle: as telas de antes do erro 10 (3 m) reprovam nas mesmas réguas', !telaWebOk(fonte(V10 + 'mockup-antes-erro10-1107.html'))
    && !telaAppOk(fonte(V10 + 'TelaFreadas-antes-erro10-1107.swift')) && !decodeOk(fonte(V10 + 'Cerebro-antes-erro10-1107.swift')));
}

// ── 3d. FAIXAS, LIMITE, PONTEIRINHO E RISCO POR CONJUNTO (Flávio, 22/11 ~19h1x: «coloca a faixa ótima dele e a faixa de risco [...]
//    o conjunto deles é que aponta para risco [...] piscar elegantemente [...] o fundo dele inteiro oscilando em vermelho» e «coloca o
//    limite dele [...] aquele ponteirinho que é quando ele bate no limite, fica marcadinho»). Casa única: motor-faixas.js. A régua
//    sai da FONTE: a lista de canais é CANAIS_MOTOR; os números de faixa saem da própria tabela FAIXAS_MOTOR (nenhum digitado aqui);
//    as telas são conferidas contra os CAMPOS que o pacote emite.
{
  const ler = (rel) => readFileSync(new URL('../' + rel, import.meta.url), 'utf8');
  const MF = await import(DIR_SOB_PROVA + 'motor-faixas.js').catch(() => null);
  t('motor-faixas.js existe ao lado do cérebro sob prova', !!MF);
  if (MF) {
    const { FAIXAS_MOTOR, CONJUNTOS_RISCO, estadoDoCanal, conjuntosAtivos, SEGURA_RISCO_MS, PRESSAO_OLEO_POR_MIL_RPM } = MF;
    // todo canal da Vision tem faixa+limite ou papel declarado (fonte = CANAIS_MOTOR); controle: chave inventada não tem
    const semCasa = CANAIS_MOTOR.filter((c) => { const f = FAIXAS_MOTOR[c.chave]; return !f || (!f.papel && !(f.otima && f.limite)); }).map((c) => c.chave);
    t('cada canal da Vision tem faixa ótima + limite ou um papel declarado', semCasa.length === 0, semCasa);
    t('controle: canal inventado não tem casa', !FAIXAS_MOTOR.canalInventado);
    // estado pelas pontas da PRÓPRIA tabela (meio da ótima / meio da atenção / além do limite)
    const meio = (f, esc) => ((f[0] == null ? esc[0] : f[0]) + (f[1] == null ? esc[1] : f[1])) / 2;
    const ctxOk = { tpsPct: 95, rpm: 6000, pedalFreioPct: 0 };
    const errados = [];
    for (const [k, f] of Object.entries(FAIXAS_MOTOR)) {
      if (!f.otima) continue;
      const esc = ESCALAS[k];
      if (estadoDoCanal(k, meio(f.otima, esc), ctxOk) !== 'otima') errados.push(k + ' ótima');
      if (estadoDoCanal(k, meio(f.atencao[0], esc), ctxOk) !== 'atencao') errados.push(k + ' atenção');
      const alem = f.limite.lado === 'superior' ? f.limite.valor + (esc[1] - esc[0]) * 0.01 : f.limite.valor - (esc[1] - esc[0]) * 0.01;
      if (estadoDoCanal(k, alem, ctxOk) !== 'risco') errados.push(k + ' risco');
    }
    t('estado de cada canal bate com a própria tabela (ótima, atenção, além do limite = risco)', errados.length === 0, errados);
    t('lambda pobre só é julgado com carga; na freada (corte de combustível) fica «fora»',
      estadoDoCanal('lambda', 0.96, ctxOk) === 'risco' && estadoDoCanal('lambda', 0.96, { tpsPct: 30 }) === 'fora'
      && estadoDoCanal('lambda', 1.18, { tpsPct: 80, pedalFreioPct: 40 }) === 'fora');
    // conjuntos: 2 sinais em atenção acendem; 1 sozinho não (o «dois, três ou quatro itens» dele)
    const det = { tpsPct: 95, rpm: 6000, lambda: FAIXAS_MOTOR.lambda.otima[1] + 0.005, ignicaoAvancoDeg: meio(FAIXAS_MOTOR.ignicaoAvancoDeg.atencao[0], ESCALAS.ignicaoAvancoDeg), airTempC: 30, waterTempC: 88 };
    t('conjunto: mistura pobre + avanço alto com carga = «Risco de detonação» (nenhum dos dois em risco sozinho)',
      conjuntosAtivos(det).some((c) => c.id === 'detonacao') && estadoDoCanal('lambda', det.lambda, det) !== 'risco' && estadoDoCanal('ignicaoAvancoDeg', det.ignicaoAvancoDeg, det) !== 'risco');
    t('controle: só a mistura pobre (1 sinal) não acende conjunto; sem carga também não',
      conjuntosAtivos({ ...det, ignicaoAvancoDeg: 28 }).length === 0 && conjuntosAtivos({ ...det, tpsPct: 30 }).length === 0);
    const lub = { rpm: 6000, oilTempC: meio(FAIXAS_MOTOR.oilTempC.atencao[0], ESCALAS.oilTempC), accelYg: 1.1, oilPressBar: 5, waterTempC: 88 };
    t('lubrificação exige a pressão do óleo baixa para o giro: óleo quente + curva forte com pressão boa NÃO acende; com a pressão baixa acende',
      !conjuntosAtivos(lub).some((c) => c.id === 'lubrificacao')
      && conjuntosAtivos({ ...lub, oilPressBar: 6 * PRESSAO_OLEO_POR_MIL_RPM - 0.4 }).some((c) => c.id === 'lubrificacao'));
    // pacote: alerta em TODOS os membros do conjunto; segura SEGURA_RISCO_MS; sem amostra fresca nada pisca
    const L = criarLeitorMotor(); let tt = 5000;
    const base = { rpm: 6000, tpsPct: 95, mapBar: 0.88, lambda: 0.85, ignicaoAvancoDeg: 28, injecaoDutyAPct: 70, waterTempC: 90, airTempC: 30, oilTempC: 105,
      oilPressBar: 5, fuelPressBar: 3.5, batteryV: 13.8, pedalFreioPct: 0 };
    for (let i = 0; i < 5; i++) L.amostra({ ...base }, tt += 200);
    const P0 = pacoteMotor(null, L.estado(), tt + 50);
    t('motor normal: nenhum alerta, faixa e limite em todo canal com faixa, papel na borboleta e no MAP',
      !P0.emRisco && P0.riscos.length === 0 && P0.canais.every((c) => !c.alerta)
      && P0.canais.filter((c) => FAIXAS_MOTOR[c.chave].otima).every((c) => c.faixa && c.faixa.limite.frac != null)
      && P0.canais.filter((c) => FAIXAS_MOTOR[c.chave].papel).every((c) => !c.faixa && !!c.papel));
    L.amostra({ ...base, ...det }, tt += 200);
    const P1 = pacoteMotor(null, L.estado(), tt + 50);
    const membrosDet = CONJUNTOS_RISCO.find((c) => c.id === 'detonacao').membros;
    t('conjunto aceso: TODOS os membros piscam (alerta «conjunto») e a faixa do topo nomeia o conjunto com os sinais',
      P1.riscos.length === 1 && P1.riscos[0].id === 'detonacao' && P1.riscos[0].sinais.length >= 2
      && membrosDet.every((k) => P1.canais.find((c) => c.chave === k).alerta?.tipo === 'conjunto')
      && P1.canais.filter((c) => !membrosDet.includes(c.chave)).every((c) => !c.alerta), P1.canais.filter((c) => c.alerta).map((c) => c.chave));
    t('o risco segura ' + SEGURA_RISCO_MS + ' ms depois de sumir (sem pisca-pisca a cada amostra) e apaga depois',
      pacoteMotor(null, L.estado(), tt + SEGURA_RISCO_MS - 100).riscos.length === 1 && (L.amostra({ ...base }, tt + SEGURA_RISCO_MS + 100),
        pacoteMotor(null, L.estado(), tt + SEGURA_RISCO_MS + 150).riscos.length === 0));
    t('controle: sem amostra fresca (parou de chegar) nada pisca', pacoteMotor(null, L.estado(), tt + SEM_AMOSTRA_MS + 5000).canais.every((c) => !c.alerta));
    // ponteirinho: o pior valor no lado do limite; toques contam ENTRADAS além do limite, não amostras
    const L2 = criarLeitorMotor(); let t2 = 1000; const lim = FAIXAS_MOTOR.rpm.limite.valor;
    for (const r of [6000, lim + 100, lim + 250, 6500, lim + 50, 6200]) L2.amostra({ ...base, rpm: r }, t2 += 200);
    const P2 = pacoteMotor(null, L2.estado(), t2 + 50), rp = P2.canais.find((c) => c.chave === 'rpm');
    t('ponteirinho do giro fica no máximo da sessão, vermelho (bateu) e conta 2 passagens além do limite (não 3 amostras)',
      rp.extremo && rp.extremo.valor === lim + 250 && rp.extremo.bateu === true && rp.extremo.toques === 2 && rp.extremo.rotulo === 'máx', rp.extremo);
    t('o pior da pressão do óleo é o MÍNIMO (limite inferior) e a marcha lenta não conta',
      (() => { const L3 = criarLeitorMotor(); L3.amostra({ ...base, rpm: 900, oilPressBar: 0.9 }, 100); L3.amostra({ ...base, oilPressBar: 3.1 }, 300);
        const e = pacoteMotor(null, L3.estado(), 350).canais.find((c) => c.chave === 'oilPressBar').extremo; return e && e.valor === 3.1 && e.rotulo === 'mín' && !e.bateu; })());
    t('controle: lambda da freada (corte) não vira o «máx» da mistura',
      (() => { const L4 = criarLeitorMotor(); L4.amostra({ ...base }, 100); L4.amostra({ ...base, tpsPct: 70, lambda: 1.18, pedalFreioPct: 50 }, 300);
        return pacoteMotor(null, L4.estado(), 350).canais.find((c) => c.chave === 'lambda').extremo.valor === base.lambda; })());
    // as 2 telas desenham os campos que o pacote emite (régua = as chaves do pacote); a versão de antes desta obra reprova
    const campos = ['faixa', 'extremo', 'alerta', 'estado', 'papel'].filter((k) => k in P1.canais[0]);
    const webOk = (h) => campos.every((k) => new RegExp('c\\.' + k + '\\b').test(h)) && /M\.riscos/.test(h) && /@keyframes tvvPulso/.test(h)
      && /animation-delay/.test(h) && /#FF4D4F/.test(h);
    const appOk = (sw) => campos.every((k) => new RegExp('c\\.' + k + '\\b').test(sw)) && /m\.riscos/.test(sw) && /struct PulsoVermelho/.test(sw)
      && /repeatForever\(autoreverses: true\)/.test(sw);
    const decOk = (sw) => campos.every((k) => new RegExp('let ' + k + ': ').test(sw)) && /let riscos: \[Risco\]/.test(sw);
    const VF = '.claude-exec/obra-vision-faixas-20261122/_versoes/';
    t('pacote emite os 5 campos novos por canal', campos.length === 5, campos);
    t('TV do navegador desenha faixa, limite, ponteirinho, alerta e pulso (fase pelo relógio)', webOk(ler('_design-reference/mockup-command-box-vista-piloto.html')));
    t('app desenha os mesmos campos e pulsa (Core Animation, vai e volta)', appOk(ler('ios/p1fast-tv/Sources/TelaMotor.swift')));
    t('app decodifica os campos novos', decOk(ler('ios/p1fast-tv/Sources/Cerebro.swift')));
    t('controle: as telas de antes desta obra reprovam nas mesmas réguas', !webOk(ler(VF + 'mockup-antes-faixas-1122.html'))
      && !appOk(ler(VF + 'TelaMotor-antes-faixas-1122.swift')) && !decOk(ler(VF + 'Cerebro-antes-faixas-1122.swift')));
  }
}

console.log(`\n${ok} ok, ${fail} falha${fail === 1 ? '' : 's'}`);
process.exit(fail ? 1 : 0);
