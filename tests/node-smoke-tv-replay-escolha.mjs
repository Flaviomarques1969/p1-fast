// node-smoke-tv-replay-escolha.mjs — CATRACA da pesquisa por data do replay da TV + comparação (pedido do Flávio,
// 08/11/2026: «clicando em ao vivo [...] janela com pesquisa por data onde a gente possa clicar em um stint, em uma
// volta, ou um trecho e fazer o replay [...] para stint ou volta sempre será uma volta para comparação [...] Se for um
// trecho, sempre será o mesmo tipo de trecho em alguma volta de algum stint»).
// Casas: web/command-box/cerebro/catalogo-replay.js (datas, stints, regras, endereço) e comparacao-replay.js (a volta
// escolhida vira a referência da TV); abrir no trecho/stint: cerebro-replay.js. Gravação REAL de 21/06; offline.
// Cada regra tem o controle que DEVE reprovar.
import { readFileSync } from 'node:fs';
import { criarCerebroGpsTv } from '../web/command-box/cerebro/cerebro-gps-tv.js';
import { criarCerebroTvBlocosGps } from '../web/command-box/cerebro/cerebro-tv-blocos-gps.js';
import { criarReplay, indexarSessao } from '../web/command-box/cerebro/cerebro-replay.js';
import { quandoDaSessao, sessoesPorData, stintsDaSessao, trechosDaVolta, tipoDaComparacao, comparacaoAceita, montarBusca, lerEscolha, rotuloDaVolta,
  melhorVoltaDoIndice, linhasDaComparacao, ajustarComparacao } from '../web/command-box/cerebro/catalogo-replay.js';
import { calendarioDoMes, mesesComSessao, fmtTempo, fmtDuracao, rotuloDoPrincipal } from '../web/command-box/replay-escolha.js';
import { voltaDaGravacao, aplicarComparacao, prepararComparacao, comComparacao } from '../web/command-box/cerebro/comparacao-replay.js';

let ok = 0, fail = 0;
const t = (nome, cond, extra) => { if (cond) { ok++; console.log('  ok ', nome); } else { fail++; console.log('  FAIL', nome, extra !== undefined ? JSON.stringify(extra) : ''); } };

// ── 1) data e hora de Brasília pelo nome da sessão (UTC−3) ──
{
  const a = quandoDaSessao('sessao-2026-10-31T14-19-05-123Z');
  t('data: 14h19 UTC de 31/10 = 31/10 11h19 em Brasília', a && a.dia === '2026-10-31' && a.diaRotulo === '31/10' && a.hora === '11h19', a);
  const b = quandoDaSessao('sessao-2026-11-01T02-10-00Z');
  t('data: 02h10 UTC de 01/11 = 31/10 23h10 (vira o dia para trás)', b && b.dia === '2026-10-31' && b.hora === '23h10', b);
  t('data: lixo de teste (RESUME-TEST…) não é sessão (controle)', quandoDaSessao('RESUME-TEST-2026-10-31') === null);
  t('data: gravação de DEV 21-06 = 21/06', quandoDaSessao('21-06') && quandoDaSessao('21-06').dia === '2026-06-21');
  t('rótulo: «V3 · 31/10 11h19»', rotuloDaVolta('sessao-2026-10-31T14-19-05Z', 3) === 'V3 · 31/10 11h19', rotuloDaVolta('sessao-2026-10-31T14-19-05Z', 3));
}

// ── 2) pesquisa por data: só sessão de verdade, com gravação de pelo menos 2 min ──
{
  const min = 60 * 1000;
  const lista = [
    { sessaoId: 'sessao-2026-10-31T14-19-05Z', inicioT: 0, fimT: 14 * min, nGps: 21026 },
    { sessaoId: 'sessao-2026-10-31T12-00-00Z', inicioT: 0, fimT: 30 * min, nGps: 40000 },
    { sessaoId: 'sessao-2026-10-31T15-00-00Z', inicioT: 0, fimT: 1 * min, nGps: 900 },        // 1 min: fora
    { sessaoId: 'sessao-2026-10-28T13-00-00Z', inicioT: 0, fimT: 20 * min, nGps: 30000 },
    { sessaoId: 'UPLOAD-TESTE-1', inicioT: 0, fimT: 50 * min, nGps: 1 },                       // lixo: fora
    { sessaoId: 'sessao-2026-10-27T13-00-00Z', inicioT: null, fimT: null, nGps: null },         // sem duração: fora
  ];
  const d = sessoesPorData(lista);
  t('pesquisa: 2 dias (31/10 e 28/10), o mais novo primeiro', d.length === 2 && d[0].dia === '2026-10-31' && d[1].dia === '2026-10-28', d.map(x => x.dia));
  t('pesquisa: 31/10 com as 2 sessões longas, em ordem de hora (09h00, 11h19)', d[0].sessoes.map(s => s.hora).join(',') === '09h00,11h19', d[0].sessoes);
  t('pesquisa: sessão de 1 min fica fora (controle)', !d[0].sessoes.some(s => s.id.includes('T15-00')));
  t('pesquisa: duração em segundos (14 min = 840 s)', d[0].sessoes[1].duracaoS === 840, d[0].sessoes[1]);
  const comDev = sessoesPorData(lista, { incluirDev: true });
  t('pesquisa: com a gravação de DEV, 21/06 aparece', comDev.some(x => x.dia === '2026-06-21'));
}

// ── 3) stints = voltas entre paradas no box ──
{
  const V = (n, descarte) => ({ n, inicioT: n * 100, fimT: n * 100 + 100, tempoS: 100, descarte: descarte || null, trechos: [] });
  const dois = stintsDaSessao({ voltas: [V(1, 'aquecimento'), V(2), V(3), V(4, 'parada'), V(5, 'aquecimento'), V(6)] });
  t('stint: parada no meio = 2 stints (V1–V4 e V5–V6)', dois.length === 2 && dois[0].voltas.join() === '1,2,3,4' && dois[1].voltas.join() === '5,6', dois);
  t('stint: o 1º tem a parada, 2 válidas; começa e acaba nas voltas dele', dois[0].temParada && dois[0].validas === 2 && dois[0].inicioT === 100 && dois[0].fimT === 500);
  const um = stintsDaSessao({ voltas: [V(1, 'aquecimento'), V(2), V(3)] });
  t('stint: sem parada = 1 stint só (controle)', um.length === 1 && um[0].voltas.length === 3, um);
  const linha = stintsDaSessao({ voltas: [V(1, 'aquecimento'), V(2), V(3, 'resfriamento'), V(4, 'aquecimento'), V(5)] });
  t('stint: box na linha (resfriamento + aquecimento) também separa', linha.length === 2 && linha[1].voltas.join() === '4,5', linha);
  t('stint: sessão sem volta fechada = nenhum stint', stintsDaSessao({ voltas: [] }).length === 0);
}

// ── 4) regras da comparação (literal do pedido) ──
{
  const S = 'sessao-2026-10-31T14-19-05Z', O = 'sessao-2026-10-28T13-00-00Z';
  const pStint = { tipo: 'stint', sessao: S, stint: 1 }, pVolta = { tipo: 'volta', sessao: S, volta: 3 };
  const pTrecho = { tipo: 'trecho', sessao: S, volta: 3, trecho: 4, trechoNome: 'CURVA 2' };
  t('regra: stint compara com volta', tipoDaComparacao(pStint) === 'volta' && comparacaoAceita(pStint, { sessao: O, volta: 2 }).ok);
  t('regra: volta compara com volta de outro dia', comparacaoAceita(pVolta, { sessao: O, volta: 3 }).ok);
  t('regra: volta compara com outra volta do mesmo dia', comparacaoAceita(pVolta, { sessao: S, volta: 5 }).ok);
  t('regra: stint × um trecho é recusado (controle)', !comparacaoAceita(pStint, { sessao: O, volta: 2, trecho: 4 }).ok);
  t('regra: volta × ela mesma é recusada (controle)', !comparacaoAceita(pVolta, { sessao: S, volta: 3 }).ok);
  t('regra: trecho compara com o MESMO trecho em outra volta', tipoDaComparacao(pTrecho) === 'trecho' && comparacaoAceita(pTrecho, { sessao: O, volta: 7, trecho: 4, trechoNome: 'CURVA 2' }).ok);
  t('regra: trecho × outro trecho é recusado (controle)', !comparacaoAceita(pTrecho, { sessao: O, volta: 7, trecho: 6 }).ok);
  t('regra: trecho × volta inteira é recusado (controle)', !comparacaoAceita(pTrecho, { sessao: O, volta: 7 }).ok);
  t('regra: trecho × a mesma passagem é recusado (controle)', !comparacaoAceita(pTrecho, { sessao: S, volta: 3, trecho: 4 }).ok);
  t('regra: sem principal, nada compara (controle)', !comparacaoAceita(null, { sessao: O, volta: 1 }).ok);
}

// ── 5) a escolha vira endereço e volta igual ──
{
  const S = 'sessao-2026-10-31T14-19-05Z', O = 'sessao-2026-10-28T13-00-00Z';
  const b = montarBusca('?tv=1&canal=cockpit-bubi-live', { tipo: 'trecho', sessao: S, volta: 3, trecho: 4 }, { sessao: O, volta: 7, trecho: 4 });
  const q = new URLSearchParams(b);
  t('endereço: mantém tv=1 e o canal', q.get('tv') === '1' && q.get('canal') === 'cockpit-bubi-live', b);
  t('endereço: replay-tv, volta, trecho e comparar', q.get('replay-tv') === S && q.get('volta') === '3' && q.get('trecho') === '4' && q.get('comparar') === O + ':7:4', b);
  const e = lerEscolha(b);
  t('endereço: ida e volta dá a mesma escolha', e.principal.tipo === 'trecho' && e.principal.volta === 3 && e.principal.trecho === 4 && e.comp && e.comp.volta === 7 && e.comp.trecho === 4, e);
  const bs = montarBusca('?tv=1&replay-tv=x&volta=2&trecho=1', { tipo: 'stint', sessao: S, stint: 2 }, { sessao: O, volta: 7 });
  const qs = new URLSearchParams(bs);
  t('endereço: trocar para stint tira volta/trecho antigos', qs.get('stint') === '2' && !qs.has('volta') && !qs.has('trecho') && qs.get('comparar') === O + ':7', bs);
  const ruim = montarBusca('?tv=1', { tipo: 'stint', sessao: S, stint: 1 }, { sessao: O, volta: 7, trecho: 4 });
  t('endereço: comparação fora da regra não entra (controle)', !new URLSearchParams(ruim).has('comparar'), ruim);
  t('endereço: comparar fora da regra na URL é ignorado (controle)', lerEscolha('?replay-tv=' + S + '&stint=1&comparar=' + O + ':7:4').comp === null);
  const vivo = montarBusca('?tv=1&canal=c&replay-tv=' + S + '&volta=3&video=nuvem&evento=e&dia=2026-10-31&comparar=' + O + ':7', null, null);
  t('endereço: voltar ao vivo tira tudo do replay e fica tv=1&canal', vivo === '?tv=1&canal=c', vivo);
}

// ── 6) gravação real de 21/06: abrir no trecho e no stint ──
const fx = JSON.parse(readFileSync(new URL('../web/command-box/fixtures/replay-hoje-2026-06-21.json', import.meta.url), 'utf8'));
const pts = fx.amostras.filter(a => a.tipo === 'gps').map(a => ({ ...a, kmh: a.kmh / 3.6 }));
const criar = () => criarCerebroGpsTv({ guardarVoltas: true });
const indice = indexarSessao(pts, criar);
{
  const st = stintsDaSessao(indice);
  t('21/06: 1 stint com as 2 voltas', st.length === 1 && st[0].voltas.join() === '1,2', st);
  const trs = trechosDaVolta(indice.voltas[1]);
  t('21/06: V2 tem 15 trechos com tempo', trs.length === 15 && trs.every(x => x.tempoS > 0), trs.length);
  const r = criarReplay({ pontos: pts, criarCerebro: criar, indice, volta: 2, trecho: 2 });
  const e = r.estado(), tr = indice.voltas[1].trechos[1];
  t('replay: &volta=2&trecho=2 abre no loop da CURVA 01 da V2', e.loop && e.loop.tipo === 'trecho' && e.loop.a === tr.inicioT && e.loop.b === tr.fimT && e.t === tr.inicioT, e.loop);
  const r2 = criarReplay({ pontos: pts, criarCerebro: criar, indice, stint: 1 });
  const e2 = r2.estado();
  t('replay: &stint=1 abre no loop do stint (V1 até o fim da V2)', e2.loop && e2.loop.tipo === 'stint' && e2.loop.a === indice.voltas[0].inicioT && e2.loop.b === indice.voltas[1].fimT, e2.loop);
  const r3 = criarReplay({ pontos: pts, criarCerebro: criar, indice, stint: 9 });
  t('replay: stint que não existe não liga loop (controle)', r3.estado().loop === null);
  const r4 = criarReplay({ pontos: pts, criarCerebro: criar, indice, volta: 2, trecho: 99 });
  t('replay: trecho que não existe cai no loop da volta (controle)', r4.estado().loop && r4.estado().loop.tipo === 'volta');
}

// ── 7) comparação: a volta escolhida vira a referência da TV ──
{
  const c = criar(); for (const p of pts) c.feedGps(p);
  const s = c.snapshot(pts[pts.length - 1].tWall + 99999);
  t('base: sem comparação a referência é a melhor válida (V2)', s.referencia.n === 2 && s.melhorVolta.n === 2, s.melhorVolta);
  t('base: sem comparação o pacote é o mesmo objeto (controle)', aplicarComparacao(s, null) === s);
  // «outra sessão»: a V1 de 21/06 rodada num cérebro separado (é o que a TV faz com a gravação da comparação)
  const v1 = voltaDaGravacao(pts, criar, 1);
  t('comparação: a volta sai inteira do cérebro (perfil e 15 trechos)', v1 && v1.n === 1 && v1.perfil && v1.trechos.length === 15);
  t('comparação: volta que não existe = null (controle)', voltaDaGravacao(pts, criar, 99) === null);
  const comp = prepararComparacao({ volta: v1, rotulo: 'V1 · 21/06', sessao: 'outra', mesmaSessao: false });
  const sc = aplicarComparacao(s, comp);
  t('comparação: referência = a V1 de fora, com o objeto pronto', sc.referencia.n === 1 && sc.referencia.volta === comp.volta && sc.referencia.tempoS === v1.tempoS, sc.referencia.nome);
  t('comparação: melhorVolta sem número (não marca V1 desta sessão como melhor)', sc.melhorVolta.n === null && sc.melhorVolta.tempoS === v1.tempoS);
  t('comparação: Δ da última = V2 − V1', Math.abs(sc.deltaUltimaS - (s.voltas[1].tempoS - v1.tempoS)) < 0.002, sc.deltaUltimaS);
  t('comparação: melhores por trecho = os da V1', sc.trechos.melhoresS.every((x, i) => x === v1.trechos[i].tempoS));
  t('comparação: o pacote original não muda (controle)', s.referencia.n === 2 && s.trechos.melhoresS[0] !== undefined && s.referencia.volta === undefined);
  const b = criarCerebroTvBlocosGps();
  const p0 = criarCerebroTvBlocosGps().pacote(s), pc = b.pacote(sc);
  const ref0 = p0.quadro && p0.quadro.refVolta, refc = pc.quadro && pc.quadro.refVolta;
  t('blocos: quadro de curvas compara com a V1 (sem comparação: V2)', ref0 === 2 && refc === 1, { ref0, refc });
  t('blocos: faixa da volta usa a melhor = a V1', pc.faixa && pc.faixa.melhor && pc.faixa.melhor.n === 1 && pc.faixa.melhor.tempoS === v1.tempoS, pc.faixa && pc.faixa.melhor);
  // volta de outro dia com número que NÃO existe nesta sessão (V7): só acha pelo objeto (ref.volta) — sem a mudança dos
  // blocos, daVolta(7) = null e o quadro ficaria sem referência (este é o teste que pega a regressão)
  const v7 = { ...v1, n: 7 };
  const p7 = criarCerebroTvBlocosGps().pacote(aplicarComparacao(s, prepararComparacao({ volta: v7, rotulo: 'V7 · 28/10', sessao: 'outra', mesmaSessao: false })));
  t('blocos: volta V7 de outro dia vira a referência do quadro e da faixa', p7.quadro && p7.quadro.refVolta === 7 && p7.faixa && p7.faixa.melhor && p7.faixa.melhor.n === 7,
    { q: p7.quadro && p7.quadro.refVolta, f: p7.faixa && p7.faixa.melhor });
  const curvasComDelta = (p7.quadro && p7.quadro.curvas || []).filter(c => c.delta && c.delta.tempoS != null).length;
  t('blocos: com a V7 as curvas têm diferença (não viram «é a referência»)', curvasComDelta > 0 && !(p7.quadro.curvas || []).some(c => c.ehRef), curvasComDelta);
  // a V1 «de fora» tem o mesmo número da V1 desta sessão: o cache dos blocos não pode misturar
  t('blocos: chave própria para a volta de fora', comp.volta.chaveCache && comp.volta.chaveCache !== 1);
  // trecho: só o trecho escolhido troca
  const ct = prepararComparacao({ volta: v1, trecho: 2, rotulo: 'CURVA 01 · V1', sessao: 'outra', mesmaSessao: false });
  const st = aplicarComparacao(s, ct);
  t('trecho: o trecho 2 compara com a V1', st.referencia.trechos[1].volta === ct.volta && st.referencia.trechos[1].tempoS === v1.trechos[1].tempoS);
  t('trecho: os outros trechos ficam como estavam (controle)', st.referencia.trechos[0].n === s.referencia.trechos[0].n && st.referencia.trechos[0].volta === undefined && st.referencia.n === 2);
  // cérebro embrulhado: o que a TV recebe já vem comparado
  const cw = comComparacao(criar(), comp);
  for (const p of pts) cw.feedGps(p);
  const sw = cw.snapshot(pts[pts.length - 1].tWall + 99999);
  t('cérebro embrulhado: feedGps passa e o pacote sai comparado', sw.voltas.length === 2 && sw.referencia.n === 1 && sw.comparacao && sw.comparacao.rotulo === 'V1 · 21/06');
}

// ── 8) janela (replay-escolha.js): coluna «Comparar com», ajuste quando o principal muda, calendário ──
{
  const TR = (i, nome, a, b) => ({ i, nome, inicioT: a, fimT: b });
  const V = (n, tempoS, descarte, trs) => ({ n, inicioT: n * 1000, fimT: n * 1000 + tempoS * 1000, tempoS, descarte: descarte || null, trechos: trs });
  const trs = (x) => [TR(1, 'CURVA 01', 0, 8000 + x), TR(2, 'RETA OPOSTA', 8000 + x, 20000), TR(3, 'CURVA 03', 20000, 30000)];
  const ix = { voltas: [V(1, 80, 'aquecimento', trs(0)), V(2, 72.5, null, trs(500)), V(3, 71.9, null, trs(900)), V(4, 75, null, trs(-300)), V(5, 90, 'parada', [TR(1, 'CURVA 01', 0, 7000)])] };
  const S = 'sessao-2026-10-31T14-19-05Z', O = 'sessao-2026-10-28T13-00-00Z';
  t('janela: melhor volta válida = V3 (a V1 é aquecimento)', melhorVoltaDoIndice(ix) === 3, melhorVoltaDoIndice(ix));
  // principal volta ⇒ qualquer volta inteira; a própria volta é recusada
  const pv = { tipo: 'volta', sessao: S, volta: 2 };
  const lv = linhasDaComparacao(pv, S, ix);
  t('janela: volta ⇒ 5 linhas, a V2 (ela mesma) recusada', lv.length === 5 && !lv.find(l => l.n === 2).ok && lv.filter(l => l.ok).length === 4, lv.map(l => [l.n, l.ok]));
  t('janela: volta ⇒ «melhor» na V3 (válida mais rápida entre as aceitas)', lv.find(l => l.melhor) && lv.find(l => l.melhor).n === 3);
  t('janela: volta ⇒ a comparação vai sem trecho', lv.every(l => l.comp.trecho == null));
  const lo = linhasDaComparacao(pv, O, ix);
  t('janela: outra sessão ⇒ a V2 de lá vale (controle: só a mesma volta da mesma sessão é recusada)', lo.find(l => l.n === 2).ok);
  // principal trecho ⇒ o MESMO trecho, com o tempo do trecho; volta sem o trecho = recusada
  const pt = { tipo: 'trecho', sessao: S, volta: 2, trecho: 3, trechoNome: 'CURVA 03' };
  const lt = linhasDaComparacao(pt, S, ix);
  t('janela: trecho ⇒ cada linha traz o trecho 3 (CURVA 03) daquela volta', lt.filter(l => l.trecho).every(l => l.trecho.i === 3 && l.trecho.nome === 'CURVA 03' && l.comp.trecho === 3));
  t('janela: trecho ⇒ a V5 (sem CURVA 03) recusada; a V2 (a mesma passagem) recusada', !lt.find(l => l.n === 5).ok && !lt.find(l => l.n === 2).ok, lt.map(l => [l.n, l.ok, l.motivo]));
  const pt1 = { tipo: 'trecho', sessao: S, volta: 2, trecho: 1, trechoNome: 'CURVA 01' };
  const lt1 = linhasDaComparacao(pt1, S, ix), mel = lt1.find(l => l.melhor);
  t('janela: trecho ⇒ «melhor» pelo tempo do TRECHO (CURVA 01 mais rápida em volta válida = V4), não da volta', mel && mel.n === 4, mel && [mel.n, mel.trecho]);
  t('janela: sem principal ⇒ nada aceito (controle)', linhasDaComparacao(null, S, ix).every(l => !l.ok));
  // ajuste: principal muda de tipo e a comparação segue a regra
  const cv = { sessao: O, volta: 4, trecho: null };
  const a1 = ajustarComparacao(pt, cv, ix);
  t('ajuste: volta → trecho põe o MESMO trecho na volta da comparação', a1 && a1.volta === 4 && a1.trecho === 3 && a1.trechoNome === 'CURVA 03', a1);
  const a2 = ajustarComparacao({ tipo: 'stint', sessao: S, stint: 1 }, { sessao: O, volta: 4, trecho: 3, trechoNome: 'CURVA 03' }, ix);
  t('ajuste: trecho → stint tira o trecho (volta inteira)', a2 && a2.volta === 4 && a2.trecho == null, a2);
  t('ajuste: trecho numa volta que não o tem = sem comparação', ajustarComparacao(pt, { sessao: O, volta: 5, trecho: null }, ix) === null);
  t('ajuste: virou a mesma volta = sem comparação', ajustarComparacao({ tipo: 'volta', sessao: O, volta: 4 }, cv, ix) === null);
  t('ajuste: sem comparação continua sem (controle)', ajustarComparacao(pv, null, ix) === null);
  // ida e volta pela peça que julga: a linha escolhida vira endereço e o endereço lido devolve a mesma escolha
  const lin = lt.find(l => l.n === 4), b = montarBusca('?tv=1', pt, lin.comp), e = lerEscolha(b);
  t('ida e volta: linha da janela → endereço → mesma escolha', /comparar=sessao-2026-10-31T14-19-05Z%3A4%3A3|comparar=sessao-2026-10-31T14-19-05Z:4:3/.test(b) && e.comp && e.comp.volta === 4 && e.comp.trecho === 3 && e.principal.trecho === 3, b);
  // calendário: outubro de 2026 começa na quinta; dias com sessão marcados
  const dias = sessoesPorData([{ sessaoId: S, inicioT: 0, fimT: 600000 }, { sessaoId: O, inicioT: 0, fimT: 600000 }, { sessaoId: 'sessao-2026-06-26T13-00-00Z', inicioT: 0, fimT: 600000 }]);
  const cal = calendarioDoMes('2026-10', dias);
  t('calendário: «outubro de 2026», 1º de outubro numa quinta', cal.rotulo === 'outubro de 2026' && cal.semanas[0][4] && cal.semanas[0][4].n === 1 && cal.semanas[0][3] === null, cal.semanas[0]);
  const marcados = cal.semanas.flat().filter(c => c && c.qtd).map(c => c.n);
  t('calendário: só 28 e 31 têm sessão em outubro', marcados.join() === '28,31', marcados);
  t('calendário: semanas cheias de 7 casas (31 dias)', cal.semanas.every(w => w.length === 7) && cal.semanas.flat().filter(Boolean).length === 31);
  t('calendário: meses com sessão = out e jun, o mais novo primeiro', mesesComSessao(dias).join() === '2026-10,2026-06', mesesComSessao(dias));
  t('formato: 72,345 s = «1:12,345»; 8,234 s com 2 casas = «8,23 s»; 14 min', fmtTempo(72.345) === '1:12,345' && fmtTempo(8.234, 2) === '8,23 s' && fmtDuracao(840) === '14 min', [fmtTempo(72.345), fmtTempo(8.234, 2)]);
  t('rótulo do principal: stint / volta / trecho', rotuloDoPrincipal({ tipo: 'stint', sessao: S, stint: 2 }) === 'Stint 2 · 31/10 11h19'
    && rotuloDoPrincipal(pv) === 'V2 · 31/10 11h19' && rotuloDoPrincipal(pt) === 'CURVA 03 · V2 · 31/10 11h19', [rotuloDoPrincipal(pt)]);
}

console.log(`\nnode-smoke-tv-replay-escolha: ${ok} ok, ${fail} falha`);
process.exit(fail ? 1 : 0);
