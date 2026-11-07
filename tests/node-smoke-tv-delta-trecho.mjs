// node-smoke-tv-delta-trecho.mjs — CATRACA do número em cima da Força G da TV do box (pedido do Flávio, 07/11/2026
// ~18h5x: só o delta do trecho mostrado × a melhor passagem de TODOS os tempos daquele trecho na regulagem do carro).
// Casa: web/command-box/cerebro/delta-trecho-historico.js, ligada em cerebro-tv-blocos-gps.js (quadro.deltaTrecho), lida
// da nuvem por web/cockpit/historico-velocidades.js (pacotes) e desenhada pela Apple TV (NumerosForcaG) e pela TV web
// (desenharForcaNum).
// Parte 1: casos montados, cada regra com CONTROLE (o que deve entrar e o que deve ficar fora).
// Parte 2: gravações REAIS de 31/10 — o histórico da nuvem montado pela MESMA conta da nuvem (processarGravacao), o cérebro
// da TV rodando a manhã: o delta tem que sair, finito e plausível, e os nomes dos trechos da nuvem = os da TV.
// Parte 3: as portas (leitura da nuvem, pacote dos blocos, Swift e mockup) estão ligadas.
import { readFileSync, readdirSync, existsSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import { deltaDoTrecho, ultimaCurvaFechada } from '../web/command-box/cerebro/delta-trecho-historico.js';
import { criarCerebroGpsTv } from '../web/command-box/cerebro/cerebro-gps-tv.js';
import { criarCerebroTvBlocosGps } from '../web/command-box/cerebro/cerebro-tv-blocos-gps.js';
import { amostrasDasPartes, processarGravacao } from '../web/command-box/cerebro/volta-sozinha.js';
import { pontosDaGravacao } from '../web/command-box/cerebro/cerebro-pagina-volta.js';
import { lerHistoricoVelocidades } from '../web/cockpit/historico-velocidades.js';

let ok = 0, fail = 0;
const t = (nome, cond, extra) => { if (cond) { ok++; console.log('  ok ', nome); } else { fail++; console.log('  FAIL', nome, extra !== undefined ? JSON.stringify(extra) : ''); } };
const AQUI = dirname(fileURLToPath(import.meta.url));
const perto = (a, b) => a != null && b != null && Math.abs(a - b) < 1e-6;

// ── Parte 1: casos montados ──
const LISTA = [{ i: 1, tipo: 'reta', nome: 'R1' }, { i: 2, tipo: 'curva', nome: 'C1' }, { i: 3, tipo: 'reta', nome: 'R2' }];
const volta = (n, tC1, extra = {}) => ({ n, inicioT: n * 100000, tempoS: 60, trechosDesde: 0, trechosValem: 3,
  trechos: [{ tempoS: 20 }, { tempoS: tC1 }, { tempoS: 20 }], ...extra });
const snap = (voltas, atual = null) => ({ trechos: { lista: LISTA }, voltas, voltaAtual: atual });
const pacote = (nomes, voltas) => ({ gravacao: 'g', trechosNomes: nomes, voltas });
const vNuvem = (inicioT, tC1, extra = {}) => ({ n: 1, inicioT, tempoS: 60, descarte: null, entradaBox: false,
  trechos: [{ tempoS: 20 }, { tempoS: tC1 }, { tempoS: 20 }], ...extra });
const NOMES = ['R1', 'C1', 'R2'];
{
  t('sem cérebro: ok false com motivo', deltaDoTrecho(null).ok === false && !!deltaDoTrecho(null).motivo);
  t('pista sem curva: ok false', deltaDoTrecho({ trechos: { lista: [LISTA[0]] }, voltas: [] }).ok === false);
  const nada = deltaDoTrecho(snap([], { n: 1, trechos: [{ tempoS: 20 }] }));
  t('volta em curso só fechou a reta: nenhuma curva fechada ainda', nada.ok === false && /nenhuma curva/.test(nada.motivo), nada);

  const uma = deltaDoTrecho(snap([volta(1, 10)]));
  t('1ª passagem da curva (sem outra para comparar): ok false, mas diz o tempo e a curva',
    uma.ok === false && uma.curva && uma.curva.nome === 'C1' && uma.tempoS === 10, uma);

  const d = deltaDoTrecho(snap([volta(1, 10), volta(2, 10.4)]));
  t('2ª volta mais lenta: Δ = +0,4 contra a volta 1', d.ok && perto(d.deltaS, 0.4) && d.volta === 2 && d.melhorDe === 'sessao', d);
  const rec = deltaDoTrecho(snap([volta(1, 10), volta(2, 9.7)]));
  t('CONTROLE recorde: a passagem não conta contra ela mesma (Δ = −0,3, não 0)', rec.ok && perto(rec.deltaS, -0.3), rec);

  const emCurso = deltaDoTrecho(snap([volta(1, 10)], { n: 2, trechos: [{ tempoS: 20 }, { tempoS: 10.2 }] }));
  t('volta em curso que já saiu da curva: mostra a passagem DESTA volta', emCurso.ok && emCurso.volta === 2 && perto(emCurso.deltaS, 0.2), emCurso);
  const dentro = deltaDoTrecho(snap([volta(1, 10), volta(2, 10.5)], { n: 3, trechos: [{ tempoS: 20 }] }));
  t('CONTROLE: carro ainda dentro da curva = segue a última passagem fechada (volta 2)', dentro.ok && dentro.volta === 2 && perto(dentro.deltaS, 0.5), dentro);

  const inval = deltaDoTrecho(snap([volta(1, 9, { trechosValem: 0, descarte: 'aquecimento' }), volta(2, 10), volta(3, 10.1)]));
  t('volta que não vale (aquecimento) fica fora do melhor', inval.ok && perto(inval.deltaS, 0.1), inval);

  // histórico da nuvem
  const H = (vs, nomes = NOMES) => ({ regulagem: { nome: 'R', desde: 'x' }, voltas: [], pacotes: [pacote(nomes, vs)] });
  const s2 = snap([volta(1, 10), volta(2, 10.4)]);
  const h = deltaDoTrecho(s2, H([vNuvem(5, 9.5)]));
  t('histórico mais rápido que a sessão: melhor de todos os tempos = o da nuvem (Δ +0,9)', h.ok && perto(h.deltaS, 0.9) && h.melhorDe === 'historico' && h.base === 'regulagem', h);
  const outroNome = deltaDoTrecho(s2, H([vNuvem(5, 9.5)], ['R1', 'C9', 'R2']));
  t('CONTROLE: trecho casa pelo NOME — curva de outro nome na nuvem não entra', outroNome.ok && perto(outroNome.deltaS, 0.4) && outroNome.melhorDe === 'sessao', outroNome);
  const desc = deltaDoTrecho(s2, H([vNuvem(5, 9.5, { descarte: 'aquecimento' })]));
  t('volta descartada da nuvem não entra (regra da nuvem)', desc.ok && perto(desc.deltaS, 0.4), desc);
  const mesma = deltaDoTrecho(s2, H([vNuvem(200000 + 1500, 9.5)]));
  t('a própria passagem já gravada na nuvem (começou a < 2 s) não conta', mesma.ok && perto(mesma.deltaS, 0.4), mesma);
  const longe = deltaDoTrecho(s2, H([vNuvem(200000 + 3000, 9.5)]));
  t('CONTROLE: volta da nuvem que começou 3 s depois é outra e conta', longe.ok && perto(longe.deltaS, 0.9), longe);
  t('sem histórico lido: base = sessão', deltaDoTrecho(s2).base === 'sessao' && deltaDoTrecho(s2, { regulagem: null, pacotes: [] }).base === 'carro');
  const soNuvem = deltaDoTrecho(snap([volta(1, 10)]), H([vNuvem(5, 9.8)]));
  t('1ª passagem da sessão compara com a nuvem', soNuvem.ok && perto(soNuvem.deltaS, 0.2) && soNuvem.melhorDe === 'historico', soNuvem);
}

// ── Parte 2: gravações REAIS de 31/10 ──
const FIX = join(AQUI, '../web/command-box/fixtures/volta-sozinha-2026-10-31');
const arqs = existsSync(FIX) ? readdirSync(FIX).filter((f) => f.endsWith('.json.gz')).sort() : [];
t('gravações reais de 31/10 presentes (3)', arqs.length === 3, arqs.length);
if (arqs.length === 3) {
  const linhasDe = (f) => JSON.parse(gunzipSync(readFileSync(join(FIX, f))).toString('utf8'));
  // histórico = o que a nuvem gravou das OUTRAS gravações (mesma conta da nuvem)
  const pacotes = [arqs[0], arqs[2]].map((f) => processarGravacao(f, linhasDe(f))).filter((r) => r.status === 'pronta').map((r) => r.pacote);
  t('nuvem montada das outras gravações (2 pacotes prontos)', pacotes.length === 2, pacotes.length);
  const historico = { regulagem: { nome: 'teste', desde: '2026-10-01' }, voltas: [], pacotes };
  const c = criarCerebroGpsTv({ guardarVoltas: true });
  const blocos = criarCerebroTvBlocosGps();
  let k = 0, comDelta = 0, deHist = 0, maxAbs = 0, ultimo = null, curvas = new Set(), nomesIguais = null, viaBlocos = 0;
  for (const p of pontosDaGravacao(amostrasDasPartes(linhasDe(arqs[1])))) {
    c.feedGps({ ...p, tWall: p.t }); k++;
    if (k % 50) continue;
    const s = c.snapshot();
    if (nomesIguais == null && s.trechos && s.trechos.lista.length) {
      nomesIguais = JSON.stringify(s.trechos.lista.map((x) => x.nome)) === JSON.stringify(pacotes[0].trechosNomes);
    }
    const d = deltaDoTrecho(s, historico);
    if (d.ok) { comDelta++; if (d.melhorDe === 'historico') deHist++; maxAbs = Math.max(maxAbs, Math.abs(d.deltaS)); curvas.add(d.curva.nome); ultimo = d; }
    if (k % 500 === 0) { const b = blocos.pacote(s, { historicoVel: historico }); if (b.quadro && b.quadro.deltaTrecho && b.quadro.deltaTrecho.ok) viaBlocos++; }
  }
  console.log('  manhã 31/10:', JSON.stringify({ comDelta, deHist, maxAbs, curvas: [...curvas], ultimo }));
  t('nomes dos trechos da nuvem = os da TV (15, na mesma ordem)', nomesIguais === true && pacotes[0].trechosNomes.length === 15, pacotes[0].trechosNomes);
  t('manhã: o delta sai ao longo da sessão', comDelta > 0, comDelta);
  t('manhã: o melhor de todos os tempos vem da nuvem em parte do tempo', deHist > 0, deHist);
  t('manhã: delta plausível (|Δ| < 5 s numa curva)', maxAbs > 0 && maxAbs < 5, maxAbs);
  t('manhã: mais de uma curva aparece', curvas.size > 1, [...curvas]);
  t('pacote dos blocos entrega quadro.deltaTrecho (a porta que as duas TVs leem)', viaBlocos > 0, viaBlocos);
  const sem = deltaDoTrecho(c.snapshot(), null);
  t('CONTROLE: sem histórico, o mesmo fim de sessão compara só com a sessão', sem.base === 'sessao' && (sem.ok ? sem.melhorDe === 'sessao' : true), sem);
}

// ── Parte 3: portas ligadas ──
{
  const urls = [];
  const resp = (corpo, status = 200) => Promise.resolve({ ok: status < 300, status, json: () => Promise.resolve(corpo) });
  const h = await lerHistoricoVelocidades({ carroId: 'c1', url: 'https://x', anonKey: 'k', fetchFn: (u) => {
    urls.push(u);
    if (u.includes('regulagem_vigente')) return resp([{ configuracao_id: 'r', nome: 'R', desde: '2026-10-07' }]);
    return resp([{ gravacao: 'g1', trechosNomes: NOMES, voltas: [vNuvem(5, 9.5, { kmhMax: 150, kmhMin: 60, setoresS: [1] })] }]);
  } });
  t('leitura da nuvem pede os nomes dos trechos', urls.some((u) => u.includes('trechosNomes:pacote->trechosNomes')), urls);
  t('leitura da nuvem devolve pacotes com o tempo de cada trecho', h && h.pacotes && h.pacotes[0].trechosNomes.length === 3 && h.pacotes[0].voltas[0].trechos[1].tempoS === 9.5, h && h.pacotes);
  t('CONTROLE: a leitura antiga (voltas com máx/mín) continua igual', h && h.voltas[0].kmhMax === 150 && h.voltas[0].kmhMin === 60, h && h.voltas);
  const swift = readFileSync(join(AQUI, '../ios/p1fast-tv/Sources/Cerebro.swift'), 'utf8');
  t('Cerebro.swift: Curvas lê deltaTrecho', /let deltaTrecho: DeltaTrecho\?/.test(swift));
  const amostra = deltaDoTrecho({ trechos: { lista: LISTA }, voltas: [volta(1, 10), volta(2, 10.4)] });
  const bloco = (swift.match(/struct DeltaTrecho: Decodable \{[\s\S]*?\n {8}\}/) || [''])[0];
  const faltam = Object.keys(amostra).filter((ch) => !new RegExp('let ' + ch + '\\b').test(bloco));
  t('Cerebro.swift: todo campo do delta existe no struct DeltaTrecho', bloco && faltam.length === 0, faltam);
  const tela = readFileSync(join(AQUI, '../ios/p1fast-tv/Sources/TelaGeral.swift'), 'utf8');
  const numeros = (tela.match(/struct NumerosForcaG: View \{[\s\S]*?\n\}/) || [''])[0];
  t('Apple TV: NumerosForcaG desenha q.deltaTrecho', /deltaTrecho/.test(numeros), numeros.slice(0, 200));
  t('CONTROLE Apple TV: NumerosForcaG não mostra mais tempo da volta nem km/h', numeros && !/decorridoS|kmh/.test(numeros));
  const mock = readFileSync(join(AQUI, '../_design-reference/mockup-command-box-vista-piloto.html'), 'utf8');
  const fn = (mock.match(/function desenharForcaNum\(q\)\{[\s\S]*?\n {2}\}/) || [''])[0];
  t('TV web: desenharForcaNum desenha q.deltaTrecho', /deltaTrecho/.test(fn), fn.slice(0, 200));
  t('CONTROLE TV web: desenharForcaNum não mostra mais tempo da volta nem km/h', fn && !/decorridoS|q\.kmh/.test(fn));
}

console.log(`\nRESULTADO: ${ok} ok, ${fail} falha`);
process.exit(fail ? 1 : 0);
