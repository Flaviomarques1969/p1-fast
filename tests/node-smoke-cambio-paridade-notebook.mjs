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

// ── 3. o SINAL na tela do piloto (painel p1fast-sinal-reducao-piloto-2232, item 1 = C: a MOLDURA da tela inteira PISCANDO na cor
//       da redução por 1,5 s): cores = as da TV do box, 1,5 s, fiação na tela do notebook, ordem das camadas ──
console.log('3. moldura na tela do piloto (notebook)');
{
  const ler = (rel) => readFileSync(new URL('../' + rel, import.meta.url), 'utf8');
  const MOLD = ler('windows/cockpit/P1Fast.Cockpit.Domain/MolduraReducao.cs');
  const TV = ler('_design-reference/mockup-command-box-vista-piloto.html');
  const XAML = ler('windows/cockpit/P1Fast.Cockpit.UI/MainWindow.xaml');
  const LIVE = ler('windows/cockpit/P1Fast.Cockpit.UI/MainWindow.Live.cs');
  const TELA = ler('windows/cockpit/P1Fast.Cockpit.UI/MainWindow.SinalReducao.cs');
  /** As cores da TV do box (COR_ENV da TV do navegador) e as da moldura (.cs), em '#RRGGBB'. */
  const coresTv = (h) => { const m = h.match(/var COR_ENV = \{ verde: '(#[0-9A-F]{6})', amarelo: '(#[0-9A-F]{6})', vermelho: '(#[0-9A-F]{6})' \};/i); return m ? m.slice(1).map((x) => x.toUpperCase()) : null; };
  const coresCs = (c) => ['Verde', 'Amarelo', 'Vermelho'].map((n) => { const m = c.match(new RegExp('CorReducao\\.' + n + ' => \\(0x([0-9A-F]{2}), 0x([0-9A-F]{2}), 0x([0-9A-F]{2})\\)', 'i'));
    return m ? ('#' + m[1] + m[2] + m[3]).toUpperCase() : null; });
  const tv = coresTv(TV), cs = coresCs(MOLD);
  t('cores da moldura = as da TV do box (verde, amarelo, vermelho)', tv && JSON.stringify(cs) === JSON.stringify(tv), { tv, cs });
  t('controle: TV com outro verde reprova', JSON.stringify(coresCs(MOLD)) !== JSON.stringify(coresTv(TV.replace(/verde: '#48C78E'/i, "verde: '#00FF00'"))));
  t('1,5 s (decisão dele) e pisca de 125 ms', /public const double DuracaoMs = 1500;/.test(MOLD) && /public const double MeioPeriodoMs = 125;/.test(MOLD));
  // camadas: a moldura por cima do lavado do freio/troca e por baixo da borda do modo crítico
  const ordem = (x) => { const a = x.indexOf('x:Name="BrakeWashRect"'), m = x.indexOf('x:Name="MolduraReducaoBorda"'), c = x.indexOf('x:Name="CriticoBorda"'); return a > 0 && m > a && c > m; };
  t('XAML: MolduraReducaoBorda entre o lavado do freio e a borda do modo crítico', ordem(XAML));
  const bloco = XAML.match(/<Border x:Name="MolduraReducaoBorda"[^>]*\/>/);
  const semEla = bloco ? XAML.replace(bloco[0], '') : XAML;
  // controle: a moldura colocada DEPOIS da borda do modo crítico (junto do texto dele, CriticoOverlay) tem de reprovar
  t('controle: moldura depois da borda do modo crítico reprova', !!bloco && !ordem(semEla.replace('<Grid x:Name="CriticoOverlay"', bloco[0] + '\n<Grid x:Name="CriticoOverlay"')));
  // fiação: cada amostra do motor passa pela conta na thread da tela; o km/h vem do GPS; sem marcha nada acende; nunca 0 de mentira
  const fiacao = (live) => /AtualizarSensores\(alerta\);\s*AlimentarSinalReducao\(s\);/.test(live) && /GuardarKmhParaReducao\(f\.Kmh\);/.test(live);
  t('fiação: amostra do motor → AlimentarSinalReducao; fix do GPS → GuardarKmhParaReducao', fiacao(LIVE));
  t('controle: sem a chamada no motor reprova', !fiacao(LIVE.replace('AlimentarSinalReducao(s);', '')));
  t('sem a marcha da central nada acende; km/h nunca vem da injeção (0 travaria a regra dos 20 km/h)',
    /if \(s\.Marcha is null\) return;/.test(TELA) && !/SpeedKmh/.test(TELA) && /_criticoAtivo/.test(TELA));
}

console.log(`\nRESULTADO: ${ok} ok, ${fail} falha${fail === 1 ? '' : 's'}`);
process.exit(fail ? 1 : 0);
