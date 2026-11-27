// node-smoke-cambio-paridade-notebook.mjs — CATRACA da paridade da conta da REDUÇÃO entre a casa da TV
// (web/command-box/cerebro/cambio-reducoes.js) e o port do notebook (windows/cockpit/P1Fast.Cockpit.Domain/ReducaoCambio.cs), que
// acende o sinal da redução no monitor do piloto (pedido do Flávio 26/11/2026; cores pela regra dele de 26/11 ~22h55: verde de 85%
// do limite até o limite, amarelo abaixo de 85%, vermelho acima do limite).
// O teste C# (ReducaoCambioParidadeTests) passa as MESMAS leituras pelas duas contas usando a fixture gerada da casa. Aqui, sem
// .NET, a catraca garante as duas pontas que o C# sozinho não vê:
//   1. a fixture gravada está EM DIA com a casa (a casa mudou e ninguém regravou = reprova, dizendo o comando);
//   2. cada constante do .cs (limite, frações do envelope, janela do pico, borboleta, queda, km/h mínimo, guardadas) é IGUAL ao
//      export da casa — a régua nasce da FONTE: a lista sai dos nomes da casa, e constante que a régua não acha no .cs = REPROVA.
// Controles: .cs com o verde em 80%, .cs sem uma constante e fixture com uma cor trocada TÊM de reprovar.
import { readFileSync } from 'node:fs';
import { gerar, lerFixture } from '../tools/gerar-paridade-cambio.mjs';

let ok = 0, fail = 0;
const t = (nome, cond, extra) => { if (cond) { ok++; console.log('  ok ', nome); } else { fail++; console.log('  FAIL', nome, extra !== undefined ? JSON.stringify(extra) : ''); } };

const CASA = await import(new URL('../web/command-box/cerebro/cambio-reducoes.js', import.meta.url).href);
const CS = readFileSync(new URL('../windows/cockpit/P1Fast.Cockpit.Domain/ReducaoCambio.cs', import.meta.url), 'utf8');

/** Constantes que o .cs TEM de ter, iguais à casa: [nome no C#, valor na casa, nome na casa]. Sai dos exports da casa. */
const PARES = [
  ['LimiteRpm', CASA.LIMITE_RPM, 'LIMITE_RPM'],
  ['VerdeDesde', CASA.ENVELOPE_REDUCAO.verdeDesde, 'ENVELOPE_REDUCAO.verdeDesde'],
  ['VermelhoAcimaDe', CASA.ENVELOPE_REDUCAO.vermelhoAcimaDe, 'ENVELOPE_REDUCAO.vermelhoAcimaDe'],
  ['JanelaPicoMs', CASA.JANELA_PICO_MS, 'JANELA_PICO_MS'],
  ['TpsRetomada', CASA.TPS_RETOMADA, 'TPS_RETOMADA'],
  ['QuedaRetomada', CASA.QUEDA_RETOMADA, 'QUEDA_RETOMADA'],
  ['KmhMinReducao', CASA.KMH_MIN_REDUCAO, 'KMH_MIN_REDUCAO'],
  ['MaxGuardadas', CASA.MAX_GUARDADAS, 'MAX_GUARDADAS'],
];

/** As divergências entre o texto do .cs e a casa (lista vazia = igual). Constante não achada = divergência (fail-closed). */
function divergencias(cs) {
  const d = [];
  for (const [nomeCs, valorCasa, nomeCasa] of PARES) {
    if (typeof valorCasa !== 'number' || !Number.isFinite(valorCasa)) { d.push(nomeCasa + ' não é número na casa'); continue; }
    const m = cs.match(new RegExp('public const (?:double|int) ' + nomeCs + ' = ([0-9.]+);'));
    if (!m) { d.push(nomeCs + ' não achada no .cs'); continue; }
    if (Number(m[1]) !== valorCasa) d.push(nomeCs + ' = ' + m[1] + ' no .cs × ' + nomeCasa + ' = ' + valorCasa + ' na casa');
  }
  return d;
}

console.log('1. constantes do notebook = as da casa da TV');
{
  const d = divergencias(CS);
  t('as ' + PARES.length + ' constantes do .cs batem com a casa', d.length === 0, d);
  t('controle: .cs com o verde começando em 80% reprova', divergencias(CS.replace('VerdeDesde = 0.85;', 'VerdeDesde = 0.80;')).length === 1);
  t('controle: .cs sem a constante do vermelho reprova (fail-closed)', divergencias(CS.replace('VermelhoAcimaDe = 1.0;', 'VermelhoAcimaDeX = 1.0;'))
    .some((x) => /VermelhoAcimaDe não achada/.test(x)));
  t('controle: casa com outro limite reprova', (() => { const o = PARES[0][1]; PARES[0][1] = o + 1; const r = divergencias(CS).length; PARES[0][1] = o; return r === 1; })());
}

console.log('2. fixture da paridade em dia com a casa');
{
  const novo = await gerar(), gravado = lerFixture();
  const igual = (a, b) => JSON.stringify(a.casos) === JSON.stringify(b.casos) && a.geradoDe.limite === b.geradoDe.limite;
  t('fixture gravada = a que a casa gera agora (senão: node tools/gerar-paridade-cambio.mjs e o teste C#)', igual(gravado, novo));
  t('a fixture tem a gravação a 100/s e a 5/s com as três cores', novo.casos[0].amostras.length > 20000 && novo.casos[1].reducoes.length >= 30
    && ['verde', 'amarelo', 'vermelho'].every((c) => novo.casos[1].reducoes.some((r) => r.cor === c)));
  // controle: uma cor trocada na fixture tem de aparecer como ATRÁS
  const estragado = JSON.parse(JSON.stringify(gravado));
  const r = estragado.casos[1].reducoes.find((x) => x.cor === 'amarelo');
  r.cor = 'verde';
  t('controle: fixture com uma cor trocada reprova', !igual(estragado, novo));
}

console.log(`\nRESULTADO: ${ok} ok, ${fail} falha${fail === 1 ? '' : 's'}`);
process.exit(fail ? 1 : 0);
