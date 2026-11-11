// node-smoke-tv-cartao-volta.mjs — CATRACA do cartão da VOLTA e da faixa da pista da TV do box (pedido do Flávio,
// 11/11/2026 17h11, com o print do replay pausado: «não está passando nada na tela [...] mas a pista está rolando; quando
// for assim, para a pista também» · «onde está escrito volta 1, você coloca box» · «quando ele sai do box para entrar na
// pista [...] aquecimento com aquela chuva vermelha» · «quando ele sai para a última volta, conforme o planejamento do
// stint, você bota a chuva azul que é resfriando»). Vale no navegador e no app da Apple TV (ordem das 17h10).
// Casa da regra: cartaoDaVolta em web/command-box/cerebro/cerebro-tv-blocos-gps.js (pacote().cartaoVolta), com a marca
// s.saidaDoBox do cérebro do GPS. A TV web (mockup) e o app só pintam.
// Parte 1: casos montados, cada regra com CONTROLE. Parte 2: gravação REAL de 31/10 14h19 inteira, na ordem.
// Parte 3: a tela (mockup) lê o pacote e para o chão da faixa com o replay pausado.
import { readFileSync, existsSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import { cartaoDaVolta, planoDoStint, planoNoDia, criarCerebroTvBlocosGps } from '../web/command-box/cerebro/cerebro-tv-blocos-gps.js';
import { criarCerebroGpsTv, PARADO_KMH, SEM_DADO_MS } from '../web/command-box/cerebro/cerebro-gps-tv.js';
import { amostrasDasPartes } from '../web/command-box/cerebro/volta-sozinha.js';
import { pontosDaGravacao } from '../web/command-box/cerebro/cerebro-pagina-volta.js';

let ok = 0, fail = 0;
const t = (nome, cond, extra) => { if (cond) { ok++; console.log('  ok ', nome); } else { fail++; console.log('  FAIL', nome, extra !== undefined ? JSON.stringify(extra) : ''); } };
const AQUI = dirname(fileURLToPath(import.meta.url));

// ── Parte 1: casos montados ──
console.log('1. regra do cartão (casos montados)');
const PLANO5 = planoDoStint({ plano: { voltas: 5, paradas: [] }, dia: '2026-10-31', deHoje: true }, { feitas: 4 });
const PLANO_BOX3 = planoDoStint({ plano: { voltas: 8, paradas: [{ volta: 3 }] }, dia: '2026-10-31', deHoje: true }, { feitas: 2 });
const PLANO_OUTRO_DIA = planoDoStint({ plano: { voltas: 5, paradas: [] }, dia: '2026-10-30', deHoje: false }, { feitas: 4 });
const s = (o) => ({ fresco: true, agora: { kmh: 120 }, parado: null, saidaDoBox: false, voltaAtual: { n: 2 }, ...o });
t('carro andando no meio do stint: VOLTA com o número', JSON.stringify(cartaoDaVolta(s({}), PLANO5)) === '{"modo":"volta","n":2}');
t('parada CONTADA (no box): BOX', cartaoDaVolta(s({ parado: { s: 25, contada: true } }), PLANO5).modo === 'box');
t('CONTROLE: parado há pouco (ainda não contou): não é BOX', cartaoDaVolta(s({ parado: { s: 3, contada: false } }), PLANO5).modo === 'volta');
t('saiu do box (saidaDoBox): AQUECIMENTO', cartaoDaVolta(s({ saidaDoBox: true }), PLANO5).modo === 'aquecimento');
t('BOX vence AQUECIMENTO (parou de novo no box)', cartaoDaVolta(s({ saidaDoBox: true, parado: { contada: true } }), PLANO5).modo === 'box');
t('antes da 1ª linha, andando: AQUECIMENTO', cartaoDaVolta(s({ voltaAtual: null, agora: { kmh: 15 } }), PLANO5).modo === 'aquecimento');
t('antes da 1ª linha, parado: BOX', cartaoDaVolta(s({ voltaAtual: null, agora: { kmh: PARADO_KMH - 1 } }), PLANO5).modo === 'box');
t('CONTROLE: antes da 1ª linha SEM dado fresco: nem box nem aquecimento', cartaoDaVolta(s({ voltaAtual: null, fresco: false }), PLANO5).modo === 'volta');
t('última volta do plano (5 de 5, sem parada): RESFRIAMENTO', cartaoDaVolta(s({ voltaAtual: { n: 5 } }), PLANO5).modo === 'resfriamento');
t('CONTROLE: penúltima volta do plano: VOLTA', cartaoDaVolta(s({ voltaAtual: { n: 4 } }), PLANO5).modo === 'volta');
t('plano com box na volta 3: a volta 3 é a de RESFRIAMENTO', cartaoDaVolta(s({ voltaAtual: { n: 3 } }), PLANO_BOX3).modo === 'resfriamento');
t('CONTROLE: plano de OUTRO dia não dispara RESFRIAMENTO', cartaoDaVolta(s({ voltaAtual: { n: 5 } }), PLANO_OUTRO_DIA).modo === 'volta');
t('CONTROLE: sem plano nenhum não dispara RESFRIAMENTO', cartaoDaVolta(s({ voltaAtual: { n: 5 } }), { tem: false }).modo === 'volta');
t('sem cérebro: VOLTA sem número (a tela mostra —)', JSON.stringify(cartaoDaVolta(null, PLANO5)) === '{"modo":"volta","n":null}');

// ── Parte 2: gravação REAL de 31/10 14h19, inteira ──
console.log('2. gravação real de 31/10 14h19 (plano do dia: 5 voltas, sem parada)');
const ARQ = join(AQUI, '../web/command-box/fixtures/volta-sozinha-2026-10-31/sessao-2026-10-31T14-19-34-408.json.gz');
t('gravação presente', existsSync(ARQ));
if (existsSync(ARQ)) {
  const linhas = JSON.parse(gunzipSync(readFileSync(ARQ)).toString('utf8'));
  const c = criarCerebroGpsTv({ guardarVoltas: true });
  const blocos = criarCerebroTvBlocosGps();
  const lido = { plano: { voltas: 5, paradas: [] }, dia: '2026-10-31', deHoje: true };
  const seq = [];
  const anota = (cv) => { const r = cv.modo === 'volta' ? 'volta ' + cv.n : cv.modo; if (seq[seq.length - 1] !== r) seq.push(r); };
  let k = 0, ultimoT = null;
  for (const p of pontosDaGravacao(amostrasDasPartes(linhas))) {
    c.feedGps({ ...p, tWall: p.t }); ultimoT = p.t;
    if (++k % 25) continue;
    anota(blocos.pacote(c.snapshot(p.t), { plano: lido }).cartaoVolta);
  }
  // a transmissão acaba com o carro parado no box (erro 6 do cérebro do GPS): o relógio passa do último ponto
  anota(blocos.pacote(c.snapshot(ultimoT + SEM_DADO_MS + 1000), { plano: lido }).cartaoVolta);
  console.log('  sequência:', seq.join(' → '));
  t('começa em AQUECIMENTO (a gravação abre com o carro saindo do box)', seq[0] === 'aquecimento', seq);
  t('depois as voltas 1, 2, 3 e 4 na ordem', JSON.stringify(seq.slice(1, 5)) === '["volta 1","volta 2","volta 3","volta 4"]', seq);
  t('a 5ª (a última do plano) é RESFRIAMENTO', seq[5] === 'resfriamento', seq);
  t('e termina em BOX', seq[seq.length - 1] === 'box' && seq.length === 7, seq);
  // CONTROLE: o mesmo dia sem plano — a 5ª volta não vira resfriamento
  const c2 = criarCerebroGpsTv({ guardarVoltas: true }); const b2 = criarCerebroTvBlocosGps(); let viuResf = false; k = 0;
  for (const p of pontosDaGravacao(amostrasDasPartes(linhas))) {
    c2.feedGps({ ...p, tWall: p.t }); if (++k % 25) continue;
    if (b2.pacote(c2.snapshot(p.t), { plano: null }).cartaoVolta.modo === 'resfriamento') viuResf = true;
  }
  t('CONTROLE: sem plano gravado, nenhum RESFRIAMENTO no mesmo dia', viuResf === false);
}

// ── Parte 3: a tela ──
console.log('3. a TV web (mockup) lê o pacote e para o chão');
const M = readFileSync(join(AQUI, '../_design-reference/mockup-command-box-vista-piloto.html'), 'utf8');
t('o cartão pinta pelo pacote (bl.cartaoVolta)', /desenharVolta\(q, bl && bl\.cartaoVolta\)/.test(M));
t('as três palavras e a chuva existem no desenho', /'BOX'|>BOX</.test(M) && M.includes("'AQUECIMENTO'") && M.includes("'RESFRIAMENTO'") && M.includes('aq-chuva'));
t('aquecimento = chuva vermelha; resfriamento = chuva azul (palavras dele)',
  /\[data-modo="aquecimento"\]\{--chuva:#FF4A3D;\}/.test(M) && /\[data-modo="resfriamento"\]\{--chuva:#38BCFF;\}/.test(M));
t('replay pausado vira replayParado (aoPasso)', /window\.__tvGps\.replayParado = !e\.tocando/.test(M));
t('chão da faixa: replayParado zera o km/h do piso', /if\(t\.replayParado\) alvo = 0;/.test(M));
t('CONTROLE: a regra antiga (sem a trava) seguiria o último km/h', !/var alvo = vivo && typeof t\.kmh === 'number' \? Math\.max\(0, t\.kmh\) : 0; if\(alvo < 3\) alvo = 0;\n\s*var v = segK/.test(M));
t('replay usa o dia da GRAVAÇÃO como «hoje» do plano (planoNoDia + diaDaSessao)',
  /planoNoDia\(planoLido, window\.__tvGps\.diaDaSessao/.test(M) && /window\.__tvGps\.diaDaSessao\s*=/.test(M), null);
t('CONTROLE: o jeito antigo (agoraIso no lerUltimoPlanoStint) saiu', !/lerUltimoPlanoStint\(\{ carroId: CARRO_ID, agoraIso/.test(M));

// ── Parte 3b: planoNoDia (casa única do «hoje» do plano no replay) ──
console.log('3b. planoNoDia');
const LIDO = { plano: { voltas: 5, paradas: [] }, dia: '2026-10-31', deHoje: false };
t('mesmo dia da gravação: deHoje vira true', planoNoDia(LIDO, '2026-10-31').deHoje === true);
t('CONTROLE: gravação de outro dia: deHoje false', planoNoDia({ ...LIDO, deHoje: true }, '2026-11-01').deHoje === false);
t('CONTROLE: sem dia (ao vivo): devolve a leitura como veio', planoNoDia(LIDO, null) === LIDO);
t('sem plano: devolve como veio', planoNoDia(null, '2026-10-31') === null);

// ── Parte 4: o app da Apple TV (ordem das 17h10: vale no navegador E no app) ──
console.log('4. app da Apple TV');
const APP = join(AQUI, '../ios/p1fast-tv');
const SW_C = readFileSync(join(APP, 'Sources/Cerebro.swift'), 'utf8');
const SW_T = readFileSync(join(APP, 'Sources/TelaGeral.swift'), 'utf8');
const ENT = readFileSync(join(APP, 'tools/entrada-cerebro.js'), 'utf8');
const PAC = readFileSync(join(APP, 'Resources/cerebro-tv.js'), 'utf8');
t('Cerebro.swift decodifica cartaoVolta', /struct CartaoVolta: Decodable/.test(SW_C) && /decodeIfPresent\(CartaoVolta\.self, forKey: \.cartaoVolta\)/.test(SW_C));
t('TelaGeral pinta pelo modo do cérebro', /modelo\.blocos\?\.cartaoVolta\?\.modo/.test(SW_T));
t('TelaGeral tem BOX, AQUECIMENTO e RESFRIAMENTO', /"BOX"/.test(SW_T) && SW_T.includes('"AQUECIMENTO"') && SW_T.includes('"RESFRIAMENTO"'));
t('TelaGeral tem a chuva (ChuvaDoCartao)', /struct ChuvaDoCartao: View/.test(SW_T));
t('replay pausado zera o km/h da faixa no app', /let replayParado = modelo\.replay\?\.barra\?\.tocando == false/.test(SW_T) && /kmh: replayParado \? 0 :/.test(SW_T));
t('entrada-cerebro usa planoNoDia com o dia da gravação', /planoNoDia\(planoLido, dia\)/.test(ENT) && /quandoDaSessao\(/.test(ENT));
t('pacote cerebro-tv.js reempacotado contém cartaoDaVolta e planoNoDia', PAC.includes('function cartaoDaVolta(') && PAC.includes('function planoNoDia('));
const ANT = join(AQUI, '../_versoes/cerebro-tv.js.antes-cartao-20261111');
if (existsSync(ANT)) t('CONTROLE: o pacote de antes NÃO tinha cartaoDaVolta', !readFileSync(ANT, 'utf8').includes('function cartaoDaVolta('));

console.log(`\n${ok} ok, ${fail} falhas`);
process.exit(fail ? 1 : 0);
