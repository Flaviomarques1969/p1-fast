// node-smoke-volta-sozinha.mjs — CATRACA do item 1 do plano de 31/10/2026 (painel p1fast-ideias-positivas-1840):
// a volta é calculada sozinha na nuvem depois de cada saída.
// Casa da conta: web/command-box/cerebro/volta-sozinha.js. Offline, sem rede.
// RÉGUA DA FONTE: o esperado sai da análise de 31/10 (numeros.json) e das gravações reais (sessao_dumps) — nada
// digitado à mão. 07/11: numeros.json REGERADO na linha do desenho finalizado pelo Flávio (commit 27f1b057c) pelo
// mesmo roteiro da análise; conferido contra régua INDEPENDENTE (portões GPS, analise-linha-nova/medir-portoes.mjs da
// obra-plano-tvbox-app-20261106: erro somado 0,538 s → 0,368 s). Cópia da régua antiga: analise-linha-nova/numeros-fixture-antes.json.
// Padrão: a cópia compacta no git (web/command-box/fixtures/volta-sozinha-2026-10-31, gerada por
// tools/gerar-fixture-volta-sozinha.mjs, que só grava se o resultado for idêntico ao da gravação inteira).
// P1_VOLTAS_31_10=<pasta da análise> roda sobre as gravações inteiras. Sem nenhuma das duas a prova REPROVA.
// Cada regra tem um CONTROLE que tem de dar o resultado oposto.
import { readFileSync, existsSync, readdirSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import { createHash } from 'node:crypto';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import {
  conferirPartes, amostrasDasPartes, escolherSessaoDoApp, processarGravacao, resumoDoDia, linhasDeVoltas,
  diaDe, PISTA_BRASILIA_ID, VERSAO, ondePerdeuDaSessao, reescreverDaSessao, PERDAS_POR_VOLTA,
} from '../web/command-box/cerebro/volta-sozinha.js';
import { montarPaginaVolta } from '../web/command-box/cerebro/cerebro-pagina-volta.js';

let ok = 0, fail = 0;
const t = (nome, cond, extra) => { if (cond) { ok++; console.log('  ok ', nome); } else { fail++; console.log('  FAIL', nome, extra ?? ''); } };
const perto = (a, b, tol) => a != null && b != null && Math.abs(a - b) <= tol;

// gravações: P1_VOLTAS_31_10 (pasta da análise, gravações inteiras em fonte/*.json) ou a cópia compacta do git (*.json.gz)
const AQUI = dirname(fileURLToPath(import.meta.url));
const FIXTURE = join(AQUI, '../web/command-box/fixtures/volta-sozinha-2026-10-31');
const PASTA = process.env.P1_VOLTAS_31_10 || FIXTURE;
const DIR_GRAV = existsSync(join(PASTA, 'fonte')) ? join(PASTA, 'fonte') : PASTA;
const EXT = DIR_GRAV === PASTA ? '.json.gz' : '.json';
const arquivos = existsSync(DIR_GRAV) ? readdirSync(DIR_GRAV).filter(f => f.endsWith(EXT)).sort() : [];
if (!existsSync(join(PASTA, 'numeros.json')) || arquivos.length !== 3) {
  console.log(`  FAIL gravações reais de 31/10 não encontradas (${PASTA}: numeros.json + 3 gravações ${EXT}; achei ${arquivos.length})`);
  console.log('\nRESULTADO: 0/1 — REPROVADO');
  process.exit(1);
}
console.log(`  (gravações: ${EXT === '.json.gz' ? 'cópia compacta do git' : 'inteiras'} — ${DIR_GRAV})`);
const N = JSON.parse(readFileSync(join(PASTA, 'numeros.json'), 'utf8'));
const ler = f => { const b = readFileSync(join(DIR_GRAV, f)); return JSON.parse(EXT === '.json.gz' ? gunzipSync(b).toString('utf8') : b.toString('utf8')); };
// Item 3 (06/11, relógio do GPS): a análise de 31/10 (numeros.json) foi medida no relógio do NOTEBOOK (TWall). Para esta
// régua continuar valendo, as gravações entram aqui SEM o quadro bruto (RawHex) — a conta cai no TWall, como em 31/10.
// A hora do próprio GPS (que a conta usa quando o quadro existe) se prova em tests/node-smoke-hora-do-gps.mjs, contra a
// velocidade Doppler do GPS (régua que não depende de carimbo). Lá: trechos da análise erravam até 0,9 s; voltas ≤ 0,05 s.
const semQuadro = linhas => linhas.map(r => (Array.isArray(r.amostras) ? { ...r, amostras: r.amostras.map(a => { if (!a || !('RawHex' in a)) return a; const { RawHex, ...b } = a; return b; }) } : r));
const gravacoes = arquivos.map(f => ({ id: f.slice(0, -EXT.length), linhas: semQuadro(ler(f)) }));
t('CONTROLE item 3: as gravações TÊM o quadro bruto (senão esta régua não estaria tirando nada)',
  arquivos.some(f => ler(f).some(r => Array.isArray(r.amostras) && r.amostras.some(a => a && typeof a.RawHex === 'string'))));
// rótulo da análise (manha-N / tarde-N) → gravação + número da volta, pela HORA de início (numeros.json traz HH:MM:SS)
const hora = ms => new Intl.DateTimeFormat('pt-BR', { timeZone: 'America/Sao_Paulo', hour: '2-digit', minute: '2-digit', second: '2-digit' }).format(new Date(ms));

// ── 1) partes ──
const g2 = gravacoes[1];
const cp = conferirPartes(g2.linhas);
t('partes: gravação real completa (total = partes recebidas, parte 0 com metadados)', cp.completa && cp.recebidas === cp.total && cp.meta, JSON.stringify(cp).slice(0, 200));
t('CONTROLE partes: tirar a parte 7 = incompleta, falta a 7', (() => { const c = conferirPartes(g2.linhas.filter(r => r.parte !== 7)); return !c.completa && c.faltando.join() === '7'; })());
t('CONTROLE partes: sem a parte 0 = incompleta', !conferirPartes(g2.linhas.filter(r => r.parte !== 0)).completa);
t('CONTROLE partes: parte repetida não conta duas vezes', (() => { const c = conferirPartes([...g2.linhas, g2.linhas[3]]); return c.completa && c.recebidas === c.total; })());
t('partes: amostras na ordem do notebook (Seq crescente) e todas presentes',
  (() => { const a = amostrasDasPartes([...g2.linhas].reverse()); return a.length === cp.meta.n_amostras && a.every((x, i) => i === 0 || x.Seq > a[i - 1].Seq); })());

// ── 2) cada gravação = a MESMA conta da página da volta ──
const res = gravacoes.map(g => processarGravacao(g.id, g.linhas));
t('as 3 gravações processam (status pronta, versão carimbada)', res.every(r => r.status === 'pronta' && r.pacote.versao === VERSAO), res.map(r => r.status).join());
for (let k = 0; k < gravacoes.length; k++) {
  const pv = montarPaginaVolta(amostrasDasPartes(gravacoes[k].linhas));
  t(`gravação ${k + 1}: voltas e tempos IGUAIS aos da página da volta`, JSON.stringify(res[k].pacote.voltas.map(v => v.tempoS)) === JSON.stringify(pv.voltas.map(v => v.tempoS)));
}
const todas = res.flatMap(r => r.pacote.voltas.map(v => ({ g: r.gravacao, ...v })));
t('CONTROLE: a 1ª gravação (11h11, saiu e voltou) não fecha volta nenhuma', res[0].pacote.voltas.length === 0, res[0].pacote.voltas.length);
t('dia de pista em Brasília = 2026-10-31', res.every(r => r.dia === '2026-10-31' && r.pacote.dia === '2026-10-31'));

// tempos de cada volta = análise (numeros.json), casados pela hora de início
t(`voltas do dia = ${N.voltas.length} da análise`, todas.length === N.voltas.length, todas.length);
const porRotulo = {};
for (const [rotulo, hhmmss, tempo, , , box] of N.voltas) {
  const v = todas.find(x => hora(x.inicioT) === hhmmss);
  porRotulo[rotulo] = v;
  t(`${rotulo} (${hhmmss}): ${tempo} s`, v && perto(v.tempoS, tempo, 0.002), v ? v.tempoS : 'não achada');
  t(`${rotulo}: ${box ? 'TERMINOU no box' : 'não terminou no box'} (régua da análise)`, v && v.entradaBox === !!box, v && v.entradaBox);
}

// ── 3) resumo do dia ──
const dia = resumoDoDia(res.map(r => r.pacote));
const [melhorRot, , melhorT] = N.melhor;
t(`melhor volta do dia = ${melhorRot} ${melhorT}`, dia.melhor && dia.melhor.tempoS === melhorT && porRotulo[melhorRot] && dia.melhor.inicioT === porRotulo[melhorRot].inicioT, JSON.stringify(dia.melhor));
t(`volta ideal do dia = ${N.ideal} (sem os trechos da volta que entrou no box)`, perto(dia.idealS, N.ideal, 0.002), dia.idealS);
t(`ganho da ideal = ${N.ganhoIdeal}`, perto(dia.ganhoIdealS, N.ganhoIdeal, 0.002), dia.ganhoIdealS);
// Pista única de 07/11 (entrada 25 m antes da freada mais cedo): a régua da análise segue cortando a volta do box do
// "Reta → S" em diante (regra por LUGAR, em numeros.json); o cálculo corta pelos trechos do fim que fogem da mediana. Com a
// entrada nova só o trecho pelo box (o último) foge; os de antes dele são lentos e não entram na ideal de nenhum jeito.
// Régua: o corte do cálculo pega o trecho pelo box e nunca começa ANTES do corte da análise (lido do texto da regra).
const corteAnalise = (() => { const m = /sem os (\d+) últimos trechos/.exec(N.regra || ''); return m ? dia.melhorTrecho.length - Number(m[1]) : null; })();
t('trechos fora da ideal: a volta do box sai no trecho pelo box (o último) e nunca antes do corte da análise', corteAnalise != null
  && dia.foraDaIdeal.length === 1 && dia.foraDaIdeal[0].nomes.at(-1) === dia.melhorTrecho.at(-1).nome
  && dia.foraDaIdeal[0].deTrecho > corteAnalise, JSON.stringify({ corteAnalise, fora: dia.foraDaIdeal }));
for (const [nome, rot, tempo] of N.melhorTrecho) {
  const m = dia.melhorTrecho.find(x => x.nome === nome);
  t(`melhor ${nome}: ${tempo} (${rot})`, m && perto(m.tempoS, tempo, 0.002) && porRotulo[rot] && m.inicioT === porRotulo[rot].inicioT, m && (m.tempoS + ' ' + hora(m.inicioT)));
}
const top3 = N.perdasDaMelhor.filter(p => p[1] > 0).sort((a, b) => b[1] - a[1]).slice(0, 3);
t('onde a melhor perdeu = 3 maiores perdas da análise, na ordem', dia.perdasDaMelhor.length === 3
  && top3.every(([nome, dif], i) => dia.perdasDaMelhor[i].nome === nome && perto(dia.perdasDaMelhor[i].difS, dif, 0.002)),
  JSON.stringify(dia.perdasDaMelhor.map(p => [p.nome, p.difS])));
t('a volta do box não vale para a melhor (motivo "entrou no box")', dia.voltas.filter(v => v.motivo === 'entrou no box').length === 1 && dia.nValem === N.voltas.length - 1);
// Com a entrada de 27/05 a linha do "S" caía no meio da desaceleração da volta do box e dava um "S" falso de 8,403 s (a
// regra do box tirava; sem ela a ideal caía para 154,124). Com a entrada de 07/11 o falso recorde sumiu: sem a regra a ideal
// é a mesma.
// Desde 07/11 o cérebro da TV também marca a volta do box como 'resfriamento' (regra própria dele, o MESMO box; a função
// segue escrevendo «entrou no box», que vem primeiro). "Sem a regra do box" = sem as DUAS marcas: a volta conta inteira.
const semBox = pacs => pacs.map(p => ({ ...p, voltas: p.voltas.map(v => (v.entradaBox
  ? { ...v, entradaBox: false, descarte: v.descarte === 'resfriamento' ? null : v.descarte } : v)) }));
t('a volta do box também sai do cérebro da TV como resfriamento (as duas regras do box concordam)',
  res.flatMap(r => r.pacote.voltas).filter(v => v.entradaBox).every(v => v.descarte === 'resfriamento'),
  JSON.stringify(res.flatMap(r => r.pacote.voltas).filter(v => v.entradaBox).map(v => v.descarte)));
const semRegra = resumoDoDia(semBox(res.map(r => r.pacote)));
t('pista de 07/11: a volta do box não tem trecho falso mais rápido (sem a regra do box a ideal é a mesma)', semRegra.idealS != null && perto(semRegra.idealS, N.ideal, 0.002), semRegra.idealS);
// CONTROLE da régua do box (tem de morder): a volta do box com o trecho pelo box 1 s mais rápido que o melhor das outras
// (o atalho do box, 100 m mais curto) — com a regra a ideal fica a da análise; sem ela cai para o valor errado.
const comAtalho = res.map(r => r.pacote).map(p => ({ ...p, voltas: p.voltas.map(v => {
  if (!v.entradaBox) return v;
  const ult = v.trechos.length - 1;
  const melhorOutras = Math.min(...res.flatMap(r => r.pacote.voltas).filter(x => !x.entradaBox && x.trechos?.length === v.trechos.length).map(x => x.trechos[ult].tempoS));
  return { ...v, trechos: v.trechos.map((tr, i) => (i === ult ? { ...tr, tempoS: Math.round((melhorOutras - 1) * 1000) / 1000 } : tr)) };
}) }));
const atalhoComRegra = resumoDoDia(comAtalho), atalhoSemRegra = resumoDoDia(semBox(comAtalho));
t('CONTROLE: atalho do box 1 s mais rápido — com a regra a ideal fica a da análise, sem a regra sai errada (mais baixa)',
  perto(atalhoComRegra.idealS, N.ideal, 0.002) && atalhoSemRegra.idealS != null && atalhoSemRegra.idealS < N.ideal - 0.5,
  JSON.stringify([atalhoComRegra.idealS, atalhoSemRegra.idealS]));
// CONTROLE: volta do box sozinha (sem outras para comparar) sai inteira da ideal
const soBox = resumoDoDia([{ ...res[1].pacote, voltas: res[1].pacote.voltas.filter(v => v.entradaBox) }]);
t('CONTROLE: volta do box sem outras voltas para comparar = fora da ideal inteira (ideal vazia)', soBox.idealS == null && soBox.foraDaIdeal[0].deTrecho === 1);
// a saída da tarde sozinha: 1 volta, ideal = ela mesma
t('saída da tarde sozinha: 1 volta, melhor = ideal = 159,367', res[2].saida.nVoltas === 1 && res[2].saida.melhor.tempoS === 159.367 && perto(res[2].saida.idealS, 159.367, 0.002), JSON.stringify(res[2].saida.melhor));

// ── 4) sessão do app ──
const meta = res[1];
const TIME = 'c027a716-0000-4000-8000-000000000000', OUTRO = 'ffffffff-0000-4000-8000-000000000000';
const iso = ms => new Date(ms).toISOString();
const sApp = { id: 'sessao-app', time_id: TIME, carro_id: null, data_inicio: iso(meta.inicioMs - 23 * 60e3), data_fim: null };
const alvo = { inicioMs: meta.inicioMs, carroId: meta.carroId, timeId: TIME };
t('sessão do app sem carro, do time, aberta, 23 min antes = casa', escolherSessaoDoApp(alvo, [sApp])?.id === 'sessao-app');
t('CONTROLE sessão: de OUTRO time não casa', escolherSessaoDoApp(alvo, [{ ...sApp, time_id: OUTRO }]) == null);
t('CONTROLE sessão: de OUTRO carro não casa', escolherSessaoDoApp(alvo, [{ ...sApp, carro_id: 'outro-carro' }]) == null);
t('CONTROLE sessão: criada DEPOIS do início da gravação não casa', escolherSessaoDoApp(alvo, [{ ...sApp, data_inicio: iso(meta.inicioMs + 60e3) }]) == null);
t('CONTROLE sessão: de 13 h antes não casa', escolherSessaoDoApp(alvo, [{ ...sApp, data_inicio: iso(meta.inicioMs - 13 * 3600e3) }]) == null);
t('CONTROLE sessão: fechada antes da gravação não casa', escolherSessaoDoApp(alvo, [{ ...sApp, data_fim: iso(meta.inicioMs - 60e3) }]) == null);
t('sessão: com o MESMO carro ganha da sem carro', escolherSessaoDoApp(alvo, [sApp, { ...sApp, id: 'com-carro', carro_id: meta.carroId, data_inicio: iso(meta.inicioMs - 90 * 60e3) }])?.id === 'com-carro');

// ── 5) linhas da tabela voltas ──
const sessao = { id: 'sessao-app', time_id: TIME };
const l1 = linhasDeVoltas({ gravacao: res[1].gravacao, pacote: res[1].pacote, sessao, existentes: [] });
t('linhas: 4 voltas da manhã, números 1..4, origem painel-ao-vivo, tempo em ms', l1.inserir.length === 4 && l1.inserir.map(l => l.numero).join() === '1,2,3,4'
  && l1.inserir.every(l => l.origem === 'painel-ao-vivo' && l.time_id === TIME && l.sessao_id === 'sessao-app') && l1.inserir[2].tempo_ms === Math.round(porRotulo['manha-3'].tempoS * 1000));
t('linhas: volta do box = valida falso com motivo; as outras valem', l1.inserir.filter(l => !l.valida).length === 1 && l1.inserir[3].motivo_invalidacao === 'entrou no box');
t('linhas: início da volta em hora real (manhã-1 = ' + N.voltas[0][1] + ')', hora(Date.parse(l1.inserir[0].inicio_at)) === N.voltas[0][1]);
// idempotente: reprocessar a mesma gravação apaga as dela e regrava com os mesmos números
const ex1 = l1.inserir.map((l, i) => ({ id: 'v' + i, numero: l.numero, inicio_at: l.inicio_at, tempos_por_parcial: l.tempos_por_parcial }));
const l1b = linhasDeVoltas({ gravacao: res[1].gravacao, pacote: res[1].pacote, sessao, existentes: ex1 });
t('reprocessar: apaga as 4 dela e regrava 1..4 (não duplica)', l1b.apagar.length === 4 && l1b.inserir.map(l => l.numero).join() === '1,2,3,4');
const l3 = linhasDeVoltas({ gravacao: res[2].gravacao, pacote: res[2].pacote, sessao, existentes: ex1 });
t('a gravação da tarde continua a numeração (5) e não apaga as da manhã', l3.apagar.length === 0 && l3.inserir.length === 1 && l3.inserir[0].numero === 5);
// reprocessar a MANHÃ depois que a tarde já entrou: cada volta guarda o número que tinha (achado da prova local 31/10:
// antes virava 6..9 e a volta 1 sumia da sessão)
const ex3 = [...ex1, ...l3.inserir.map((l, i) => ({ id: 't' + i, numero: l.numero, inicio_at: l.inicio_at, tempos_por_parcial: l.tempos_por_parcial }))];
const l1c = linhasDeVoltas({ gravacao: res[1].gravacao, pacote: res[1].pacote, sessao, existentes: ex3 });
t('reprocessar a manhã depois da tarde: voltas seguem 1..4 (não viram 6..9)', l1c.inserir.map(l => l.numero).join() === '1,2,3,4' && l1c.apagar.length === 4);
// volta NOVA numa gravação reprocessada continua depois do maior número da sessão (não repete número de ninguém)
const ex3menos1 = ex3.filter(e => e.id !== 'v3');
const l1d = linhasDeVoltas({ gravacao: res[1].gravacao, pacote: res[1].pacote, sessao, existentes: ex3menos1 });
t('volta que não estava gravada entra com número novo (6), as outras mantêm 1..3', l1d.inserir.map(l => l.numero).join() === '1,2,3,6');
// CONTROLE: volta que o painel ao vivo já gravou (mesmo início, 1 s de diferença) não se duplica
const aoVivo = [{ id: 'ao-vivo', numero: 7, inicio_at: iso(porRotulo['tarde-1'].inicioT + 1000), tempos_por_parcial: null }];
const l3b = linhasDeVoltas({ gravacao: res[2].gravacao, pacote: res[2].pacote, sessao, existentes: aoVivo });
t('CONTROLE: volta que o painel ao vivo já gravou não entra de novo (e não é apagada)', l3b.inserir.length === 0 && l3b.jaGravadas === 1 && l3b.apagar.length === 0);

// ── 6) pista sem cadastro e gravação incompleta ──
const outraPista = g2.linhas.map(r => (r.parte === 0 ? { ...r, sessao_meta: { ...r.sessao_meta, track_id: 'outra-pista' } } : r));
t('CONTROLE: pista sem cadastro não calcula (status pista-sem-cadastro)', processarGravacao('x', outraPista).status === 'pista-sem-cadastro');
t('CONTROLE: gravação incompleta não calcula (status incompleta)', processarGravacao('x', g2.linhas.slice(0, 10)).status === 'incompleta');
t('pista de Brasília = a das gravações', meta.trackId === PISTA_BRASILIA_ID);
t('dia em Brasília: 23h30 de Brasília (02h30 UTC do dia seguinte) é o mesmo dia', diaDe(Date.parse('2026-11-01T02:30:00Z')) === '2026-10-31');

// ── 6b) ONDE PERDEU (volta-sozinha/2): ideal da SESSÃO do app e, em cada volta, os trechos onde ela perdeu ──
// Régua da fonte (numeros.json): a melhor volta perde para a ideal o que está em perdasDaMelhor; a volta da tarde perde
// por trecho (tarde − melhor) + (melhor − melhor trecho) = tardeMenosMelhorPorTrecho + perdasDaMelhor.
const chave = rot => porRotulo[rot] && (porRotulo[rot].g + '#' + porRotulo[rot].n);
const calc = ondePerdeuDaSessao(res.map(r => r.pacote));     // em 31/10 as 3 gravações caíram na mesma sessão do app
const sr = calc.sessaoResumo;
t(`sessão: ideal ${N.ideal}, melhor ${N.melhor[2]}, ganho ${N.ganhoIdeal} (= análise), versão carimbada`, perto(sr.idealS, N.ideal, 0.002)
  && sr.melhorS === N.melhor[2] && perto(sr.ganhoIdealS, N.ganhoIdeal, 0.002) && sr.versao === VERSAO && VERSAO === 'volta-sozinha/4', JSON.stringify(sr).slice(0, 200));
t('sessão: a melhor volta é a ' + N.melhor[0], sr.melhor && sr.melhor.gravacao + '#' + sr.melhor.n === chave(N.melhor[0]));
const top3Melhor = N.perdasDaMelhor.filter(p => p[1] > 0).sort((a, b) => b[1] - a[1]).slice(0, PERDAS_POR_VOLTA);
const confere = (perdas, regua) => perdas.length === regua.length && regua.every(([nome, dif], i) => perdas[i].nome === nome && perto(perdas[i].difS, dif, 0.002));
const opMelhor = calc.porVolta[chave(N.melhor[0])];
t(`melhor volta: onde perdeu = ${PERDAS_POR_VOLTA} maiores perdas da análise, na ordem, e marcada como melhor`, opMelhor && opMelhor.melhor === true
  && confere(opMelhor.perdas, top3Melhor) && perto(opMelhor.perdaS, N.ganhoIdeal, 0.002), JSON.stringify(opMelhor));
t('sessão: perdas da melhor no resumo = as da volta melhor', confere(sr.perdasDaMelhor, top3Melhor));
const reguaTarde = N.tardeMenosMelhorPorTrecho.map(([nome, d]) => [nome, Math.round((d + N.perdasDaMelhor.find(p => p[0] === nome)[1]) * 1000) / 1000])
  .filter(p => p[1] > 0).sort((a, b) => b[1] - a[1]).slice(0, PERDAS_POR_VOLTA);
const opTarde = calc.porVolta[chave('tarde-1')];
t('volta da tarde: onde perdeu = (tarde − melhor) + (melhor − melhor trecho) da análise, 3 maiores', opTarde && opTarde.melhor === false
  && confere(opTarde.perdas, reguaTarde), JSON.stringify(opTarde && opTarde.perdas.map(p => [p.nome, p.difS])) + ' × ' + JSON.stringify(reguaTarde));
const valemRot = N.voltas.filter(v => !v[5]);
t('cada volta que vale: perda total = tempo − ideal da sessão (análise)', valemRot.every(([rot, , tempo]) => perto(calc.porVolta[chave(rot)]?.perdaS, tempo - N.ideal, 0.003)),
  JSON.stringify(valemRot.map(([rot]) => [rot, calc.porVolta[chave(rot)]?.perdaS])));
t('só a melhor volta sai marcada como melhor', Object.values(calc.porVolta).filter(o => o && o.melhor).length === 1);
const rotBox = N.voltas.find(v => v[5])[0];
t(`CONTROLE: a volta que entrou no box (${rotBox}) não tem onde perdeu (não vale)`, chave(rotBox) in calc.porVolta && calc.porVolta[chave(rotBox)] === null);
t('perdas só positivas e no máximo ' + PERDAS_POR_VOLTA + ' por volta', Object.values(calc.porVolta).every(o => o === null || (o.perdas.length <= PERDAS_POR_VOLTA && o.perdas.every(p => p.difS > 0))));
// CONTROLE: a ideal é a da SESSÃO, não a do dia — sessão só com a tarde: ideal = a própria volta, nada perdido
const soTarde = ondePerdeuDaSessao([res[2].pacote]);
const opSo = soTarde.porVolta[chave('tarde-1')];
t('CONTROLE: sessão só com a saída da tarde = ideal 159,367, a volta não perdeu nada para ela mesma', perto(soTarde.sessaoResumo.idealS, 159.367, 0.002)
  && opSo && opSo.perdaS === 0 && opSo.perdas.length === 0 && opSo.melhor === true, JSON.stringify(opSo));
t('CONTROLE: sessão sem volta = ideal vazia, nenhuma perda', (() => { const c = ondePerdeuDaSessao([res[0].pacote]); return c.sessaoResumo.idealS == null && Object.keys(c.porVolta).length === 0; })());

// linhas com o "onde perdeu" e reescrita das outras gravações da sessão
const lM = linhasDeVoltas({ gravacao: res[1].gravacao, pacote: res[1].pacote, sessao, existentes: [], calc: ondePerdeuDaSessao([res[1].pacote]) });
const tpM3 = lM.inserir.find(l => l.tempos_por_parcial.n === porRotulo[N.melhor[0]].n).tempos_por_parcial;
t('linhas: cada volta leva onde perdeu + resumo da sessão (manhã sozinha: ideal da manhã)', lM.inserir.every(l => 'ondePerdeu' in l.tempos_por_parcial && l.tempos_por_parcial.sessaoResumo)
  && perto(tpM3.sessaoResumo.idealS, res[1].saida.idealS, 0.002), JSON.stringify(tpM3.sessaoResumo).slice(0, 160));
t('CONTROLE linhas: sem o cálculo da sessão, a volta sai como na /1 (sem onde perdeu)', l1.inserir.every(l => !('ondePerdeu' in l.tempos_por_parcial) && !('sessaoResumo' in l.tempos_por_parcial)));
const exM = lM.inserir.map((l, i) => ({ id: 'm' + i, sessao_id: 'sessao-app', numero: l.numero, inicio_at: l.inicio_at, tempos_por_parcial: l.tempos_por_parcial }));
const exOutraSessao = { id: 'outra', sessao_id: 'outra-sessao', numero: 1, inicio_at: null, tempos_por_parcial: { ...exM[0].tempos_por_parcial } };
const exAoVivo = { id: 'ao-vivo-x', sessao_id: 'sessao-app', numero: 9, inicio_at: null, tempos_por_parcial: null };
const lT = linhasDeVoltas({ gravacao: res[2].gravacao, pacote: res[2].pacote, sessao, existentes: exM, calc });
const exT = lT.inserir.map((l, i) => ({ id: 'tt' + i, sessao_id: 'sessao-app', numero: l.numero, inicio_at: l.inicio_at, tempos_por_parcial: l.tempos_por_parcial }));
const re = reescreverDaSessao({ calc, gravacao: res[2].gravacao, sessao, existentes: [...exM, exOutraSessao, exAoVivo, ...exT] });
t('chegou a tarde: as 4 voltas da manhã são reescritas com a ideal da sessão inteira (' + N.ideal + ')', re.length === 4 && re.map(x => x.id).join() === 'm0,m1,m2,m3'
  && re.every(x => perto(x.tempos_por_parcial.sessaoResumo.idealS, N.ideal, 0.002)), JSON.stringify(re.map(x => x.id)));
t('reescrita mantém fonte/gravação/n/tempos da volta e troca só o onde perdeu', re.every(x => { const a = exM.find(e => e.id === x.id).tempos_por_parcial, b = x.tempos_por_parcial;
  return b.fonte === a.fonte && b.gravacao === a.gravacao && b.n === a.n && JSON.stringify(b.trechosS) === JSON.stringify(a.trechosS) && b.versao === a.versao; }));
t('reescrita: a melhor da manhã ganha as perdas da análise', confere(re.find(x => x.tempos_por_parcial.n === porRotulo[N.melhor[0]].n).tempos_por_parcial.ondePerdeu.perdas, top3Melhor));
t('CONTROLE reescrita: volta de OUTRA sessão, volta do painel ao vivo e as da própria gravação ficam fora', !re.some(x => ['outra', 'ao-vivo-x'].includes(x.id) || x.id.startsWith('tt')));
// já reescrita (e com as chaves noutra ordem, como o jsonb devolve) = nada a fazer
const embaralha = o => (Array.isArray(o) ? o.map(embaralha) : o && typeof o === 'object' ? Object.fromEntries(Object.keys(o).reverse().map(k => [k, embaralha(o[k])])) : o);
const exM2 = exM.map(e => ({ ...e, tempos_por_parcial: embaralha(re.find(x => x.id === e.id).tempos_por_parcial) }));
t('CONTROLE reescrita: volta já em dia (chaves em outra ordem) não é reescrita de novo', reescreverDaSessao({ calc, gravacao: res[2].gravacao, sessao, existentes: exM2 }).length === 0);
t('CONTROLE reescrita: gravação fora do cálculo (pacote ausente) não é tocada', reescreverDaSessao({ calc: ondePerdeuDaSessao([res[2].pacote]), gravacao: res[2].gravacao, sessao, existentes: exM }).length === 0);

// ── 7) função da nuvem: o pacote do cálculo é a MESMA conta, e não fica velho ──
const RAIZ = join(AQUI, '..');
const BUNDLE = join(RAIZ, 'supabase/functions/volta-sozinha/cerebro.bundle.mjs');
const cab = existsSync(BUNDLE) ? readFileSync(BUNDLE, 'utf8').split('\n').filter(l => l.startsWith('// fonte: ')) : [];
const carimbos = cab.map(l => /^\/\/ fonte: (\S+) sha256=([0-9a-f]{64})$/.exec(l)).filter(Boolean);
t('pacote da função existe e carimba as fontes (a casa da conta entre elas)', carimbos.length >= 2 && carimbos.length === cab.length
  && carimbos.some(m => m[1] === 'web/command-box/cerebro/volta-sozinha.js'), cab.length);
const velhas = carimbos.filter(([, p, h]) => !existsSync(join(RAIZ, p)) || createHash('sha256').update(readFileSync(join(RAIZ, p))).digest('hex') !== h).map(m => m[1]);
t('pacote da função em dia com as fontes (senão: node tools/gerar-bundle-volta-sozinha.mjs)', carimbos.length > 0 && velhas.length === 0, velhas.join(', '));
// CONTROLE da régua do carimbo: uma fonte com 1 byte a mais tem de dar outro sha
t('CONTROLE carimbo: fonte alterada muda o sha', carimbos.length > 0 && createHash('sha256').update(readFileSync(join(RAIZ, carimbos[0][1])) + ' ').digest('hex') !== carimbos[0][2]);
const VSB = (await import(BUNDLE)).default;
t('pacote da função dá o MESMO resultado da casa da conta nas 3 gravações', gravacoes.every((g, k) => JSON.stringify(VSB.processarGravacao(g.id, g.linhas)) === JSON.stringify(res[k])));

// ── 8) encanamento da função (orquestra.mjs) com banco simulado: caminho feliz e os infelizes ──
const { criarOrquestra } = await import(join(RAIZ, 'supabase/functions/volta-sozinha/orquestra.mjs'));
function bancoFalso({ meu = true, candidatas, falharPartes = false, pacotesDoDia = [], g = g2, voltas = [], sessaoDasGravacoes } = {}) {
  const chamadas = [], gravados = [];
  const f = async (url, init) => {
    const nome = url.split('/rpc/')[1], args = JSON.parse(init.body);
    chamadas.push(nome);
    if (init.headers.Authorization !== 'Bearer chave-servico') return new Response('sem chave', { status: 401 });
    let corpo;
    if (nome === 'volta_sozinha_pendentes') corpo = [{ gravacao: g.id, partes: g.linhas.length }];
    else if (nome === 'volta_sozinha_reivindicar') corpo = meu;
    else if (nome === 'volta_sozinha_partes') { if (falharPartes) return new Response('{"message":"tempo esgotado"}', { status: 500 }); corpo = g.linhas; }
    else if (nome === 'volta_sozinha_contexto') corpo = { carro: { id: meta.carroId, time_id: TIME }, candidatas: candidatas ?? [sApp], voltas, pacotesDoDia,
      ...(sessaoDasGravacoes ? { sessaoDasGravacoes } : {}) };
    else if (nome === 'volta_sozinha_gravar') { gravados.push(args); corpo = { atualizadas: 0, inseridas: args.p_resultado.voltas.length, apagadas: 0 }; }
    else if (nome === 'volta_sozinha_falhou') { gravados.push({ falhou: args }); corpo = true; }
    else return new Response('rpc desconhecida ' + nome, { status: 404 });
    return new Response(JSON.stringify(corpo), { status: 200 });
  };
  return { f, chamadas, gravados };
}
{
  const b = bancoFalso();
  const r = await criarOrquestra({ rest: 'http://banco/rest/v1', chave: 'chave-servico', fetch: b.f }).processarPendentes();
  const gr = b.gravados[0] && b.gravados[0].p_resultado;
  t('função: pendente → reivindica → partes → contexto → grava (nessa ordem)', b.chamadas.join() === 'volta_sozinha_pendentes,volta_sozinha_reivindicar,volta_sozinha_partes,volta_sozinha_contexto,volta_sozinha_gravar', b.chamadas.join());
  t('função: grava 4 voltas na sessão do app, time REAL do carro, marcadas como desta gravação', gr && gr.status === 'pronta' && gr.sessao_app_id === 'sessao-app'
    && gr.voltas.length === 4 && gr.voltas.every(v => v.time_id === TIME && v.tempos_por_parcial.fonte === 'volta-sozinha' && v.tempos_por_parcial.gravacao === g2.id), gr && JSON.stringify({ s: gr.status, n: gr.voltas.length }));
  t('função: melhor e ideal da saída em ms (157,341 e a ideal da manhã)', gr && gr.melhor_ms === Math.round(N.melhor[2] * 1000) && gr.ideal_ms === Math.round(res[1].saida.idealS * 1000), gr && [gr.melhor_ms, gr.ideal_ms].join());
  t('função: resposta resume a gravação', r.pendentes === 1 && r.resultados[0].status === 'pronta' && r.resultados[0].voltas === 4, JSON.stringify(r).slice(0, 200));
}
{
  const b = bancoFalso({ pacotesDoDia: [res[2].pacote] });
  await criarOrquestra({ rest: 'http://banco/rest/v1', chave: 'chave-servico', fetch: b.f }).processarUma(g2.id);
  t('função: resumo do dia junta os pacotes já guardados do mesmo carro/dia (ideal do dia ' + N.ideal + ')', perto(b.gravados[0]?.p_resultado?.resumo_dia?.idealS, N.ideal, 0.002), b.gravados[0]?.p_resultado?.resumo_dia?.idealS);
}
{
  const b = bancoFalso({ meu: false });
  const r = await criarOrquestra({ rest: 'http://banco/rest/v1', chave: 'chave-servico', fetch: b.f }).processarUma(g2.id);
  t('CONTROLE função: gravação já com outra chamada = não baixa nem grava nada', r.status === 'ocupada' && b.chamadas.join() === 'volta_sozinha_reivindicar' && !b.gravados.length, b.chamadas.join());
}
{
  const b = bancoFalso({ candidatas: [] });
  await criarOrquestra({ rest: 'http://banco/rest/v1', chave: 'chave-servico', fetch: b.f }).processarUma(g2.id);
  const gr = b.gravados[0] && b.gravados[0].p_resultado;
  t('CONTROLE função: sem sessão do app = sem-sessao, calcula e guarda, NENHUMA volta', gr && gr.status === 'sem-sessao' && gr.voltas.length === 0 && gr.n_voltas === 4 && gr.sessao_app_id == null, gr && gr.status);
}
{
  const b = bancoFalso({ falharPartes: true });
  const r = await criarOrquestra({ rest: 'http://banco/rest/v1', chave: 'chave-servico', fetch: b.f }).processarUma(g2.id);
  t('CONTROLE função: banco falha no meio = status erro registrado (relógio tenta de novo), nada gravado', r.status === 'erro' && b.gravados.length === 1 && b.gravados[0].falhou
    && /tempo esgotado/.test(b.gravados[0].falhou.p_erro) && !b.chamadas.includes('volta_sozinha_gravar'), b.chamadas.join());
}
{
  const b = bancoFalso();
  const r = await criarOrquestra({ rest: 'http://banco/rest/v1', chave: 'chave-errada', fetch: b.f }).processarPendentes().catch(e => ({ erro: e.message }));
  t('CONTROLE função: sem a chave de serviço o banco recusa e a função não segue', /401/.test(r.erro || '') && b.chamadas.join() === 'volta_sozinha_pendentes', r.erro);
}

{
  // a tarde chega com a manhã já gravada na mesma sessão: as voltas dela levam a ideal da sessão e as da manhã são reescritas
  const gT = gravacoes[2];
  const b = bancoFalso({ g: gT, pacotesDoDia: [res[0].pacote, res[1].pacote], voltas: exM,
    sessaoDasGravacoes: { [res[0].gravacao]: 'sessao-app', [res[1].gravacao]: 'sessao-app' } });
  await criarOrquestra({ rest: 'http://banco/rest/v1', chave: 'chave-servico', fetch: b.f }).processarUma(gT.id);
  const gr = b.gravados[0] && b.gravados[0].p_resultado;
  t('função: a volta da tarde leva onde perdeu com a ideal da sessão (' + N.ideal + ')', gr && gr.voltas.length === 1 && perto(gr.voltas[0].tempos_por_parcial.sessaoResumo?.idealS, N.ideal, 0.002)
    && confere(gr.voltas[0].tempos_por_parcial.ondePerdeu.perdas, reguaTarde), gr && JSON.stringify(gr.voltas[0]?.tempos_por_parcial?.sessaoResumo).slice(0, 120));
  t('função: manda reescrever as 4 voltas da manhã (mesma sessão)', gr && gr.reescrever.length === 4 && gr.reescrever.every(x => exM.some(e => e.id === x.id)), gr && gr.reescrever.length);
}
{
  // CONTROLE: a gravação da manhã é de OUTRA sessão do app → não entra na ideal, nada a reescrever
  const gT = gravacoes[2];
  const b = bancoFalso({ g: gT, pacotesDoDia: [res[1].pacote], voltas: exM, sessaoDasGravacoes: { [res[1].gravacao]: 'outra-sessao' } });
  await criarOrquestra({ rest: 'http://banco/rest/v1', chave: 'chave-servico', fetch: b.f }).processarUma(gT.id);
  const gr = b.gravados[0] && b.gravados[0].p_resultado;
  t('CONTROLE função: gravação de outra sessão não entra na ideal (ideal = a tarde, 159,367) e nada é reescrito', gr && perto(gr.voltas[0]?.tempos_por_parcial?.sessaoResumo?.idealS, 159.367, 0.002)
    && gr.reescrever.length === 0, gr && JSON.stringify([gr.voltas[0]?.tempos_por_parcial?.sessaoResumo?.idealS, gr.reescrever.length]));
}
{
  // contexto sem a chave nova (banco ainda na 0055) = só esta gravação; nada quebra, nada é reescrito
  const gT = gravacoes[2];
  const b = bancoFalso({ g: gT, pacotesDoDia: [res[1].pacote], voltas: exM });
  const r = await criarOrquestra({ rest: 'http://banco/rest/v1', chave: 'chave-servico', fetch: b.f }).processarUma(gT.id);
  const gr = b.gravados[0] && b.gravados[0].p_resultado;
  t('CONTROLE função: banco ainda na 0055 (sem sessaoDasGravacoes) = ideal só da gravação, nada reescrito, nada quebra', r.status === 'pronta' && gr && gr.reescrever.length === 0
    && perto(gr.voltas[0]?.tempos_por_parcial?.sessaoResumo?.idealS, 159.367, 0.002), r.status);
}

// ── 9) migration 0055: o que a função chama existe nela, e nada fica aberto ao público ──
const MIG = join(RAIZ, 'supabase/migrations/0055_volta_sozinha.sql');
const sql = existsSync(MIG) ? readFileSync(MIG, 'utf8') : '';
const usadas = [...new Set([...readFileSync(join(RAIZ, 'supabase/functions/volta-sozinha/orquestra.mjs'), 'utf8').matchAll(/rpc\('(\w+)'/g)].map(m => m[1]))];
t('migration 0055 cria cada função que a nuvem chama (' + usadas.length + ')', usadas.length >= 6 && usadas.every(n => new RegExp(`create or replace function public\\.${n}\\(`).test(sql)), usadas.join());
t('migration 0055: cada uma fecha para o público e abre só para a chave de serviço', usadas.every(n => new RegExp(`revoke all on function public\\.${n}\\([^)]*\\) from public, anon, authenticated`).test(sql) && new RegExp(`grant execute on function public\\.${n}\\([^)]*\\) to service_role`).test(sql)));
t('CONTROLE migration: o disparo do relógio NÃO fica com a chave de serviço nem com o público', /revoke all on function public\.volta_sozinha_disparar\(text\) from public, anon, authenticated, service_role/.test(sql) && !/grant execute on function public\.volta_sozinha_disparar/.test(sql));
// definição VIGENTE de cada função = a da última migration que a cria (régua da fonte: a pasta de migrations inteira)
const MIGS = readdirSync(join(RAIZ, 'supabase/migrations')).filter(f => /^\d{4}_.*\.sql$/.test(f)).sort();
function vigente(nome, ate = MIGS[MIGS.length - 1]) {
  let def = null, onde = null;
  for (const f of MIGS) {
    if (f > ate) break;
    const txt = readFileSync(join(RAIZ, 'supabase/migrations', f), 'utf8');
    const i = txt.indexOf(`create or replace function public.${nome}(`);
    if (i < 0) continue;
    // corpo = do «as $$» até o PRIMEIRO «$$;» depois dele (06/11: o recorte antigo pulava esse e engolia a função
    // seguinte inteira — a régua achava campo no texto da vizinha). Sem os dois marcadores = vazio (reprova).
    const k = txt.indexOf(' as $$', i), j = k < 0 ? -1 : txt.indexOf('$$;', k + 6);
    def = j > 0 ? txt.slice(i, j + 3) : ''; onde = f;
  }
  return { def: def || '', onde };
}
const ORQ = readFileSync(join(RAIZ, 'supabase/functions/volta-sozinha/orquestra.mjs'), 'utf8');
const chavesResultado = [...(/const resultado = \{([\s\S]*?)\};/.exec(ORQ) || ['', ''])[1].matchAll(/(\w+):/g)].map(m => m[1]);
const lidasDoCtx = [...new Set([...ORQ.matchAll(/ctx\.(\w+)/g)].map(m => m[1]))];
const faltaNoGravar = (ate) => { const d = vigente('volta_sozinha_gravar', ate).def; return chavesResultado.filter(k => !new RegExp(`p_resultado->>?'${k}'`).test(d)); };
const faltaNoCtx = (ate) => { const d = vigente('volta_sozinha_contexto', ate).def; return lidasDoCtx.filter(k => !d.includes(`'${k}'`)); };
t(`gravar vigente (${vigente('volta_sozinha_gravar').onde}) lê cada campo que a função manda (${chavesResultado.length})`, chavesResultado.length >= 15 && faltaNoGravar().length === 0, faltaNoGravar().join());
t(`contexto vigente (${vigente('volta_sozinha_contexto').onde}) devolve cada campo que a função lê (${lidasDoCtx.length})`, lidasDoCtx.length >= 5 && faltaNoCtx().length === 0, faltaNoCtx().join());
t('CONTROLE régua: só com a 0055, falta reescrever no gravar e sessaoDasGravacoes no contexto', faltaNoGravar('0055_volta_sozinha.sql').join() === 'reescrever'
  && faltaNoCtx('0055_volta_sozinha.sql').join() === 'sessaoDasGravacoes', faltaNoGravar('0055_volta_sozinha.sql').join() + ' | ' + faltaNoCtx('0055_volta_sozinha.sql').join());
const sql56 = (() => { const f = MIGS.find(x => x.startsWith('0056_')); return f ? readFileSync(join(RAIZ, 'supabase/migrations', f), 'utf8') : ''; })();
t('migration 0056: reescrita só de volta desta função, da mesma sessão, de outra gravação, com fonte/gravação/n iguais', /vo\.sessao_id is distinct from v_sessao/.test(sql56)
  && /vo\.tempos_por_parcial->>'gravacao' = p_gravacao/.test(sql56) && /r\.tempos_por_parcial->>'n' is distinct from vo\.tempos_por_parcial->>'n'/.test(sql56)
  && /raise exception 'volta_sozinha: % volta\(s\) a reescrever/.test(sql56));
t('migration 0056: as 2 funções trocadas seguem fechadas ao público e abertas só à chave de serviço', ['volta_sozinha_contexto', 'volta_sozinha_gravar'].every(n =>
  new RegExp(`revoke all on function public\\.${n}\\([^)]*\\) from public, anon, authenticated`).test(sql56) && new RegExp(`grant execute on function public\\.${n}\\([^)]*\\) to service_role`).test(sql56)));
// apagar: a 0056 só pode carregar os MESMOS deletes da 0055 (o do gravar, das voltas que a própria gravação deixou de ter)
const deletes = txt => [...txt.replace(/^\s*--.*$/gm, '').matchAll(/delete from[^;]*;/gi)].map(m => m[0].replace(/\s+/g, ' ').trim());
const del55 = deletes(sql), del56 = deletes(sql56);
t('CONTROLE migration 0056: não cria tabela, não mexe no relógio, e não apaga nada que a 0055 já não apagava', sql56.length > 0
  && !/create table (?!temporary)|drop table (?!if exists pg_temp)|cron\./i.test(sql56.replace(/^\s*--.*$/gm, '')) && del56.length === 1 && del56.every(d => del55.includes(d)),
  JSON.stringify(del56.filter(d => !del55.includes(d))));

// ── 10) item 3 (mig 0057, 06/11): o banco escolhe sessão do app e dia pelo início na HORA DO GPS ──
// Achado 1 do revisor (revisor-item-3-20261106.md): a conta já corrigia o início pelo GPS, mas o contexto (0056) usava o
// t_ini_wall do meta (relógio do notebook) → notebook 5 d atrás = «sem-sessao» e resumo do dia de outro dia.
// Régua da FONTE: assinatura e regra lidas da migration vigente; argumentos lidos da orquestra.
const MIG56 = MIGS.find(x => x.startsWith('0056_')) || '';
t('CONTROLE régua: o recorte de cada função vigente para no fim DELA (uma criação só, termina em $$;)', ['volta_sozinha_contexto', 'volta_sozinha_gravar', 'volta_sozinha_partes']
  .every(n => [undefined, MIG56].every(ate => { const d = vigente(n, ate).def; return d.length > 200 && (d.match(/create or replace function/g) || []).length === 1 && d.endsWith('$$;'); })));
function assinatura(nome, ate) {
  const v = vigente(nome, ate), m = /^create or replace function public\.\w+\(([^)]*)\)/.exec(v.def);
  const ps = m ? m[1].split(',').map(s => s.trim()).filter(Boolean) : [];
  return { nomes: ps.map(p => p.split(/\s+/)[0]), tipos: ps.map(p => p.split(/\s+/)[1]).join(', '), onde: v.onde };
}
const chamadasOrq = [...ORQ.matchAll(/rpc\('(\w+)',\s*\{([^}]*)\}\)/g)].map(m => ({ nome: m[1], args: [...m[2].matchAll(/(?:^|,)\s*(\w+)\s*:/g)].map(x => x[1]) }));
const faltaArg = ate => chamadasOrq.flatMap(c => c.args.filter(a => !assinatura(c.nome, ate).nomes.includes(a)).map(a => `${c.nome}.${a}`));
t(`cada argumento que a função manda existe na assinatura vigente do banco (${chamadasOrq.length} chamadas)`, chamadasOrq.length >= 6 && faltaArg().length === 0, faltaArg().join());
t('CONTROLE régua: só até a 0056, falta p_inicio_ms no contexto (a régua distingue)', faltaArg(MIG56).join() === 'volta_sozinha_contexto.p_inicio_ms', faltaArg(MIG56).join());
const aCtx = assinatura('volta_sozinha_contexto'), aCtx56 = assinatura('volta_sozinha_contexto', MIG56);
const sqlCtx = aCtx.onde ? readFileSync(join(RAIZ, 'supabase/migrations', aCtx.onde), 'utf8') : '';
const semComent = s => s.replace(/^\s*--.*$/gm, '');
t(`migration ${aCtx.onde}: a assinatura velha do contexto (${aCtx56.tipos}) sai ANTES da nova (${aCtx.tipos}) nascer — com duas a API não sabe qual chamar`,
  aCtx.tipos === 'text, numeric' && aCtx56.tipos === 'text' && (() => { const s = semComent(sqlCtx); const i = s.indexOf(`drop function if exists public.volta_sozinha_contexto(${aCtx56.tipos});`);
    return i >= 0 && i < s.indexOf('create or replace function public.volta_sozinha_contexto('); })(), `${aCtx56.tipos} → ${aCtx.tipos}`);
t(`migration ${aCtx.onde}: o contexto novo fecha ao público e abre só à chave de serviço`,
  new RegExp(`revoke all on function public\\.volta_sozinha_contexto\\(${aCtx.tipos}\\) from public, anon, authenticated`).test(sqlCtx)
  && new RegExp(`grant execute on function public\\.volta_sozinha_contexto\\(${aCtx.tipos}\\) to service_role`).test(sqlCtx));
const corpoSql = d => semComent(d).replace(/\s+/g, ' ').trim();
const d56 = vigente('volta_sozinha_contexto', MIG56).def, dVig = vigente('volta_sozinha_contexto').def;
t('contexto vigente = o da 0056 com UMA troca só: o início que a conta mandou vence o t_ini_wall do meta (nulo = igual à 0056)',
  corpoSql(d56).replace('(p_gravacao text)', '(p_gravacao text, p_inicio_ms numeric default null)').replace('v_ms := coalesce(nullif(', 'v_ms := coalesce(p_inicio_ms, nullif(') === corpoSql(dVig));
t(`CONTROLE migration ${aCtx.onde}: não cria tabela, não apaga dado, não mexe no relógio nem em outra função`, sqlCtx.length > 0
  && !/create table|drop table|delete from|cron\.|update public\./i.test(semComent(sqlCtx))
  && (semComent(sqlCtx).match(/create or replace function public\.(\w+)/g) || []).join() === 'create or replace function public.volta_sozinha_contexto'
  && (semComent(sqlCtx).match(/drop function if exists public\.(\w+)/g) || []).join() === 'drop function if exists public.volta_sozinha_contexto');
{
  // banco simulado que segue a regra do contexto LIDA da migration (até `ate`): início = p_inicio_ms quando a regra o usa
  // e ele veio, senão o t_ini_wall do meta; candidata = sessão do app aberta até N h antes desse início (N lido do SQL).
  const ATRAS = (5 * 24 + 4) * 3600e3;          // 05/11: Windows 5 d 4 h atrás
  const atrasar = ls => ls.map(r => {
    if (r.parte === 0 && r.sessao_meta) { const m = { ...r.sessao_meta }; for (const k of ['t_ini_wall', 't_fim_wall', 'started_at']) if (typeof m[k] === 'number') m[k] -= ATRAS; return { ...r, sessao_meta: m }; }
    return Array.isArray(r.amostras) ? { ...r, amostras: r.amostras.map(a => (a && typeof a.TWall === 'number' ? { ...a, TWall: a.TWall - ATRAS } : a)) } : r;
  });
  const gM = gravacoes[1], comQuadro = ler(arquivos[1]);     // a manhã de 31/10 COM o quadro do GPS (RawHex), como chega da pista
  async function rodar(linhas, ate) {
    const def = vigente('volta_sozinha_contexto', ate).def;
    const usaInicio = /v_ms := coalesce\(p_inicio_ms,/.test(def);
    const horasJanela = Number((/between v_ini - interval '(\d+) hours' and v_ini/.exec(def) || [])[1]);
    const gravados = []; let diaDoBanco = null;
    const f = async (url, init) => {
      const nome = url.split('/rpc/')[1], args = JSON.parse(init.body);
      let corpo;
      if (nome === 'volta_sozinha_reivindicar') corpo = true;
      else if (nome === 'volta_sozinha_partes') corpo = linhas;
      else if (nome === 'volta_sozinha_contexto') {
        const m = linhas.find(r => r.parte === 0).sessao_meta;
        const vIni = usaInicio && args.p_inicio_ms != null ? Number(args.p_inicio_ms) : (m.t_ini_wall ?? m.started_at);
        const ini = Date.parse(sApp.data_inicio);
        diaDoBanco = diaDe(vIni);
        corpo = { carro: { id: m.carro_id, time_id: TIME }, candidatas: horasJanela > 0 && ini >= vIni - horasJanela * 3600e3 && ini <= vIni ? [sApp] : [],
          voltas: [], pacotesDoDia: [], sessaoDasGravacoes: {} };
      } else if (nome === 'volta_sozinha_gravar') { gravados.push(args.p_resultado); corpo = { inseridas: args.p_resultado.voltas.length }; }
      else return new Response('rpc desconhecida ' + nome, { status: 404 });
      return new Response(JSON.stringify(corpo), { status: 200 });
    };
    const r = await criarOrquestra({ rest: 'http://banco/rest/v1', chave: 'chave-servico', fetch: f }).processarUma(gM.id);
    return { r, gr: gravados[0] || {}, diaDoBanco, horasJanela };
  }
  const certo = await rodar(comQuadro);
  t('hora do GPS: notebook certo, gravação com quadro = pronta na sessão do app, dia 31/10', certo.gr.status === 'pronta' && certo.gr.sessao_app_id === 'sessao-app'
    && certo.gr.dia === '2026-10-31' && certo.diaDoBanco === '2026-10-31' && certo.horasJanela === 12, JSON.stringify([certo.gr.status, certo.gr.dia, certo.diaDoBanco, certo.horasJanela]));
  const atr = atrasar(comQuadro);
  t('CONTROLE: a cópia está mesmo 5 d 4 h atrás no relógio do notebook (meta = 26/10)', diaDe(atr.find(r => r.parte === 0).sessao_meta.t_ini_wall) === '2026-10-26');
  const vig = await rodar(atr);
  t('hora do GPS: notebook 5 d 4 h atrás = pronta na MESMA sessão do app, dia 31/10 no banco e na conta, início = o real (± 2 s)',
    vig.gr.status === 'pronta' && vig.gr.sessao_app_id === 'sessao-app' && vig.gr.dia === '2026-10-31' && vig.diaDoBanco === '2026-10-31'
    && Math.abs(Date.parse(vig.gr.inicio_at) - meta.inicioMs) < 2000 && vig.gr.voltas.length === 4, JSON.stringify([vig.gr.status, vig.gr.dia, vig.diaDoBanco, vig.gr.inicio_at]));
  const velho = await rodar(atr, MIG56);
  t('CONTROLE: com o contexto da 0056 (meta do notebook) a mesma cópia cai em sem-sessao, dia 26/10 no banco — o defeito que a 0057 tira',
    velho.gr.status === 'sem-sessao' && velho.diaDoBanco === '2026-10-26' && velho.gr.voltas.length === 0, JSON.stringify([velho.gr.status, velho.diaDoBanco]));
}

console.log(`\nRESULTADO: ${ok}/${ok + fail} — ${fail ? 'REPROVADO' : 'APROVADO'}`);
process.exit(fail ? 1 : 0);
