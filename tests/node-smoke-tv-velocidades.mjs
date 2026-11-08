// node-smoke-tv-velocidades.mjs — CATRACA do pedido do Flávio de 07/11/2026 ~17h47 (TV do box):
//   1. Força G sem o texto «anéis 0,5 · 1 · 1,5 G» (os anéis ficam);
//   2. canto de cima à direita do vídeo, GRANDE: tempo da volta, Δ da melhor, km/h agora (os MESMOS números do quadro);
//   3. topo do quadro de curvas, no lugar da «Referência»: máx/mín de TODAS as voltas na regulagem atual do carro e da
//      MELHOR volta. Casa da conta: web/command-box/cerebro/velocidades-extremas.js; porta de leitura (só GET):
//      web/cockpit/historico-velocidades.js; função da nuvem: supabase/migrations/0059_regulagem_vigente_publica.sql.
// Régua independente: a máx/mín de cada volta é recontada aqui do perfil cru (s.voltas[].perfil[].kmh), sem faixaKmh.
// Cada regra tem um CONTROLE que tem de dar o resultado oposto. Offline (gravação real de 21/06 + fetch falso).
import { readFileSync } from 'node:fs';
import vm from 'node:vm';
import { criarCerebroGpsTv } from '../web/command-box/cerebro/cerebro-gps-tv.js';
import { criarCerebroTvBlocosGps } from '../web/command-box/cerebro/cerebro-tv-blocos-gps.js';
import { velocidadesExtremas } from '../web/command-box/cerebro/velocidades-extremas.js';
import { lerHistoricoVelocidades } from '../web/cockpit/historico-velocidades.js';
import { SUPABASE_URL, SUPABASE_ANON_KEY } from '../web/cockpit/supabase-config.js';

let ok = 0, fail = 0;
const t = (nome, cond, extra) => { if (cond) { ok++; console.log('  ok  ', nome); } else { fail++; console.log('  FALHA', nome, extra !== undefined ? JSON.stringify(extra) : ''); } };
const ler = (p) => readFileSync(new URL('../' + p, import.meta.url), 'utf8');
const r1 = (x) => Math.round(x * 10) / 10;

// régua: máx/mín do perfil cru
function faixaCrua(v) {
  const ks = (v.perfil || []).map(p => p.kmh).filter(k => typeof k === 'number');
  return ks.length ? { max: r1(Math.max(...ks)), min: r1(Math.min(...ks)) } : null;
}

// ── 1) a conta, sobre a gravação real de 21/06 ──
const fx = JSON.parse(ler('web/command-box/fixtures/replay-hoje-2026-06-21.json'));
const pts = fx.amostras.filter(a => a.tipo === 'gps').map(a => ({ ...a, lng: a.lon, kmh: a.kmh / 3.6, source: 'racebox' }));
const c = criarCerebroGpsTv({ guardarVoltas: true });
for (const p of pts) c.feedGps(p);
const s = c.snapshot();
const validas = s.voltas.filter(v => !v.descarte);
const fx_ = validas.map(faixaCrua).filter(Boolean);
const reguaTodas = { max: Math.max(...fx_.map(f => f.max)), min: Math.min(...fx_.map(f => f.min)) };
const melhorV = validas.reduce((m, v) => (m == null || v.tempoS < m.tempoS ? v : m), null);
t('gravação de 21/06: 2 voltas fechadas, 1 válida (a outra descartada) e a melhor = a do cérebro', s.voltas.length === 2 && validas.length === 1
  && melhorV && s.melhorVolta && s.melhorVolta.n === melhorV.n, [s.voltas.length, validas.length, s.melhorVolta]);
const descReal = s.voltas.find(v => v.descarte), fDesc = descReal && faixaCrua(descReal);
t('controle real: a volta descartada de 21/06 tem mínima diferente da válida (se entrasse, mudaria a conta)',
  fDesc && (fDesc.min !== reguaTodas.min || fDesc.max !== reguaTodas.max), [descReal && descReal.descarte, fDesc, reguaTodas]);

const soSessao = velocidadesExtremas({ voltas: s.voltas, melhor: melhorV });
t('sem histórico lido: base = sessão, todas = máx/mín das voltas válidas (régua do perfil cru)',
  soSessao.base === 'sessao' && soSessao.todas && soSessao.todas.max === reguaTodas.max && soSessao.todas.min === reguaTodas.min
  && soSessao.todas.nVoltas === validas.length, [soSessao, reguaTodas]);
const fm = faixaCrua(melhorV);
t('melhor = a melhor volta válida (nº N), máx/mín do perfil dela', soSessao.melhor && soSessao.melhor.n === melhorV.n
  && soSessao.melhor.max === fm.max && soSessao.melhor.min === fm.min, [soSessao.melhor, fm]);

// controle: volta descartada (aquecimento/box) com 999 e 1 km/h não entra; se entrasse, máx e mín mudariam
const lixo = { n: 99, tempoS: 1, descarte: 'aquecimento', perfil: [{ kmh: 999 }, { kmh: 1 }] };
const comLixo = velocidadesExtremas({ voltas: [...s.voltas, lixo], melhor: melhorV });
t('controle: volta descartada não entra no máx/mín', comLixo.todas.max === reguaTodas.max && comLixo.todas.min === reguaTodas.min);
const lixoValido = { ...lixo, descarte: null };
const furou = velocidadesExtremas({ voltas: [...s.voltas, lixoValido], melhor: melhorV });
t('controle: a mesma volta SEM descarte muda o máx/mín (régua ligada)', furou.todas.max === 999 && furou.todas.min === 1);

// histórico: regulagem conhecida → base 'regulagem'; volta gravada descartada não entra; a que vale amplia a faixa
const hist = { regulagem: { id: 'cfg', nome: 'Alinhamento 07/10', desde: '2026-10-07T20:05:00Z' },
  voltas: [{ kmhMax: 150.04, kmhMin: 20.0 }, { kmhMax: 400, kmhMin: 0.5, descarte: 'parada' }] };
const comHist = velocidadesExtremas({ voltas: s.voltas, melhor: melhorV, historico: hist });
t('com histórico da regulagem: base = regulagem, nome dela, a volta gravada válida entra',
  comHist.base === 'regulagem' && comHist.regulagem.nome === 'Alinhamento 07/10'
  && comHist.todas.max === r1(Math.max(150.04, reguaTodas.max)) && comHist.todas.min === r1(Math.min(20, reguaTodas.min))
  && comHist.todas.nVoltas === validas.length + 1, comHist);
t('controle: volta gravada com descarte (400/0,5) não entra', comHist.todas.max !== 400 && comHist.todas.min !== 0.5);
t('histórico lido sem regulagem (função ausente): base = carro', velocidadesExtremas({ voltas: s.voltas, historico: { regulagem: null, voltas: [] } }).base === 'carro');
t('a melhor NÃO vem do histórico (é a da sessão)', comHist.melhor.n === melhorV.n && comHist.melhor.max === fm.max);
t('nada fechado e nada lido: todas e melhor vazias', (() => { const z = velocidadesExtremas({}); return z.todas === null && z.melhor === null && z.base === 'sessao'; })());

// ida e volta pela peça que a tela lê: pacote().quadro.velocidades = a conta
const casa = criarCerebroTvBlocosGps();
const pq = casa.pacote(s, { historicoVel: hist });
t('pacote: quadro.velocidades = velocidadesExtremas(voltas, melhor da referência, histórico)',
  pq.quadro && JSON.stringify(pq.quadro.velocidades) === JSON.stringify(comHist), pq.quadro && pq.quadro.velocidades);
t('controle: pacote sem histórico → base sessão', casa.pacote(s).quadro.velocidades.base === 'sessao');

// ── 2) a porta de leitura (só GET, chave pública) ──
const CARRO = '641a81e7-3192-4e68-8183-b8401f105574';
const resp = (status, corpo) => Promise.resolve({ ok: status >= 200 && status < 300, status, json: () => Promise.resolve(corpo) });
const linhaReg = [{ configuracao_id: 'cfg', nome: 'Alinhamento 07/10', desde: '2026-10-07T20:05:00+00:00' }];
const gravs = [{ gravacao: 'g1', inicio_at: '2026-10-31T13:00:00Z', voltas: [{ n: 1, tempoS: 160, kmhMax: 120.3, kmhMin: 30.1, descarte: 'aquecimento' }, { n: 2, tempoS: 155, kmhMax: 125, kmhMin: 33 }] }];
function fetchRoteiro(rpcStatus, rpcCorpo, vStatus = 200) {
  const urls = [];
  const f = (url, opts) => { urls.push({ url, h: opts.headers });
    return url.includes('/rpc/regulagem_vigente') ? resp(rpcStatus, rpcCorpo) : resp(vStatus, gravs); };
  return { f, urls };
}
{
  const { f, urls } = fetchRoteiro(200, linhaReg);
  const h = await lerHistoricoVelocidades({ carroId: CARRO, fetchFn: f });
  t('porta: 1º GET = rpc regulagem_vigente do carro, com a chave pública',
    urls[0].url === `${SUPABASE_URL}/rest/v1/rpc/regulagem_vigente?p_carro=${CARRO}` && urls[0].h.apikey === SUPABASE_ANON_KEY, urls[0]);
  t('porta: 2º GET = volta_sozinha do carro desde a regulagem (inicio_at=gte)', urls[1] && urls[1].url.includes(`volta_sozinha?carro_id=eq.${CARRO}`)
    && urls[1].url.includes('&inicio_at=gte.' + encodeURIComponent(linhaReg[0].desde)), urls[1]);
  t('porta: devolve regulagem e as voltas (descarte preservado para a conta)', h && h.regulagem.nome === 'Alinhamento 07/10'
    && h.voltas.length === 2 && h.voltas[0].descarte === 'aquecimento' && h.voltas[1].kmhMax === 125 && h.gravacoes === 1, h);
}
{
  const { f, urls } = fetchRoteiro(404, {});
  const h = await lerHistoricoVelocidades({ carroId: CARRO, fetchFn: f });
  t('porta: função ausente (404) → segue sem regulagem, sem filtro de data', h && h.regulagem === null && urls[1] && !urls[1].url.includes('inicio_at=gte'), urls[1]);
}
{
  const { f } = fetchRoteiro(500, {});
  t('controle: rpc 500 → null (a tela guarda o último lido)', (await lerHistoricoVelocidades({ carroId: CARRO, fetchFn: f })) === null);
  const g = fetchRoteiro(200, linhaReg, 500);
  t('controle: volta_sozinha 500 → null', (await lerHistoricoVelocidades({ carroId: CARRO, fetchFn: g.f })) === null);
  t('controle: sem carro → null', (await lerHistoricoVelocidades({ fetchFn: f })) === null);
}

// ── 3) a tela da TV do navegador (mockup) ──
const mk = ler('_design-reference/mockup-command-box-vista-piloto.html');
t('Força G: saiu o texto «anéis 0,5 · 1 · 1,5 G»', !mk.includes("anéis 0,5 · 1 · 1,5 G</text>"));
t('Força G: números da volta (tempo, Δ melhor, km/h) pintados do quadro do cérebro',
  /function desenharForcaNum\(q\)/.test(mk) && mk.includes("pinta('tv-forca-num'") && mk.includes('desenharForcaNum(window.__tvGps.blocos.quadro)')
  && mk.includes('v.decorridoS') && mk.includes('v.deltaAgoraS'));
t('quadro: o topo pinta qcVelocidades no lugar da «Referência»', mk.includes('+ qcVelocidades(q)') && !mk.includes("<span class=\"qc-rot\">Referência</span>"));
t('quadro: colunas TODAS | MELHOR, linhas MÁX | MÍN, subtítulo diz a base (regulagem / do carro / sessão)',
  mk.includes("'regulagem' : vl.base === 'carro' ? 'do carro' : 'sessão'") && mk.includes('data-qv="max"') && mk.includes('data-qv="min"')
  && mk.includes('<span class="qc-rot">Todas</span>') && mk.includes('<span class="qc-rot">Melhor</span>'));
t('mockup: histórico lido pela porta única e passado ao pacote', mk.includes("import('/web/cockpit/historico-velocidades.js')")
  && mk.includes('historicoVel: historicoVel'));
t('controle: o mockup não refaz a conta (sem faixaKmh/Math.max de km/h na tela)', !/faixaKmh|velocidadesExtremas\(/.test(mk));

// ── 4) o app da Apple TV (Swift + pacote do cérebro) ──
const tela = ler('ios/p1fast-tv/Sources/TelaGeral.swift'), cer = ler('ios/p1fast-tv/Sources/Cerebro.swift');
t('Swift: saiu o texto dos anéis', !tela.includes('texto("anéis 0,5'));
t('Swift: NumerosForcaG no bloco atual da coluna central (414.9,105,250.9,46 — quadro 1468×761, 08/11) e quadranteVelocidades no lugar da Referência',
  tela.includes('bloco(k, 414.9, 105, 250.9, 46) { NumerosForcaG') && tela.includes('quadranteVelocidades(q)') && !tela.includes('rotulo("Referência")'));
t('Swift: decodifica quadro.velocidades (todas/base/regulagem/melhor) e chama lerHistorico pelo mesmo pedir',
  /let velocidades: Velocidades\?/.test(cer) && /let todas: Faixa\?; let base: String\?; let regulagem: Regulagem\?; let melhor: Faixa\?/.test(cer)
  && cer.includes('p1tv.invokeMethod("lerHistorico", withArguments: [carroId, funcao])'));

{
  const ctx = vm.createContext({});
  vm.runInContext('delete globalThis.console', ctx);
  vm.runInContext(ler('ios/p1fast-tv/Resources/cerebro-tv.js'), ctx, { filename: 'cerebro-tv.js' });
  const P = ctx.P1TV;
  const regua = await lerHistoricoVelocidades({ carroId: CARRO, fetchFn: fetchRoteiro(200, linhaReg).f });
  const pedidos = [];
  const espera = async () => { for (let i = 0; i < 30; i++) await new Promise(r => setImmediate(r)); };
  const leu = P.lerHistorico(CARRO, (id, url, cab) => pedidos.push({ id, url, cab: JSON.parse(cab) }));
  await espera();
  t('app: 1º pedido ao Swift = o MESMO endereço da TV web, com a chave pública',
    pedidos.length === 1 && pedidos[0].url === `${SUPABASE_URL}/rest/v1/rpc/regulagem_vigente?p_carro=${CARRO}` && pedidos[0].cab.apikey === SUPABASE_ANON_KEY, pedidos);
  P.respostaPlano(pedidos[0].id, 200, JSON.stringify(linhaReg));
  await espera();
  t('app: 2º pedido = volta_sozinha desde a regulagem', pedidos.length === 2 && pedidos[1].url.includes('&inicio_at=gte.'), pedidos[1]);
  P.respostaPlano(pedidos[1].id, 200, JSON.stringify(gravs));
  t('app: leitura termina e o histórico lido = o da porta chamada direto', (await leu) === true && P.historicoVel() === JSON.stringify(regua), P.historicoVel());
  const leu500 = P.lerHistorico(CARRO, (id, url, cab) => pedidos.push({ id, url }));
  await espera();
  P.respostaPlano(pedidos[2].id, 500, '{}');
  t('controle: app com 500 → falha e guarda o último histórico', (await leu500) === false && P.historicoVel() === JSON.stringify(regua));
  t('app: o pacote dos blocos recebe o histórico (entrada-cerebro)', ler('ios/p1fast-tv/tools/entrada-cerebro.js').includes('{ plano: planoLido, historicoVel }'));
}

// ── 5) a função da nuvem só devolve id/nome/desde, para anon ──
const mig = ler('supabase/migrations/0059_regulagem_vigente_publica.sql');
t('0059: security definer, search_path fixo, devolve só configuracao_id/nome/desde, execute para anon',
  /security definer/.test(mig) && /set search_path = public, pg_temp/.test(mig)
  && /returns table \(configuracao_id uuid, nome text, desde timestamptz\)/.test(mig) && /grant execute on function public\.regulagem_vigente\(uuid\) to anon/.test(mig)
  && /revoke all on function public\.regulagem_vigente\(uuid\) from public/.test(mig));
t('controle: 0059 não abre a tabela configuracoes (sem policy/grant na tabela)', !/create policy|grant select on/i.test(mig));

console.log(`\nRESULTADO: ${ok}/${ok + fail} ${fail ? 'REPROVADO' : 'APROVADO'}`);
process.exit(fail ? 1 : 0);
