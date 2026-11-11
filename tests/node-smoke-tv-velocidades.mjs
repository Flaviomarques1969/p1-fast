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
import { velocidadesExtremas, entrouNoBox } from '../web/command-box/cerebro/velocidades-extremas.js';
import { gunzipSync } from 'node:zlib';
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
// 11/11 (Flávio 17h06/17h10, padrão Ponto): o Δ TRECHO saiu de cima da força G — o trecho já está informado ao lado
const semForcaNum = (src) => !/\{ NumerosForcaG\(k: k/.test(src) && src.includes('quadranteVelocidades(q)') && !src.includes('rotulo("Referência")');
t('Swift: sem o Δ TRECHO (NumerosForcaG) em cima da força G e quadranteVelocidades no lugar da Referência', semForcaNum(tela));
t('CONTROLE: a régua reprova se o bloco NumerosForcaG voltar', !semForcaNum(tela + '\nbloco(k, 414.9, 105, 250.9, 46) { NumerosForcaG(k: k, q: nil) }'));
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

// ── 6) 08/11 ~13h55: MÁX/MÍN já na 1ª volta, subindo conforme anda ──
{
  const curvas = [{ de: 0.10, ate: 0.20 }, { de: 0.50, ate: 0.60 }];
  const andou = [{ p: 0.02, kmh: 38 }, { p: 0.05, kmh: 120 }, { p: 0.15, kmh: 80 }, { p: 0.30, kmh: 150 }];
  const box = { p: 0.97, kmh: 0 };
  const noMeio = velocidadesExtremas({ emCurso: [...andou, box], curvas });
  t('em curso: máx = qualquer ponto; mín = só dentro de curva; nenhuma volta contada', noMeio.todas && noMeio.todas.max === 150 && noMeio.todas.min === 80 && noMeio.todas.nVoltas === 0, noMeio.todas);
  t('controle: o box a 0 km/h está no perfil e NÃO virou a mínima', noMeio.todas.min !== 0);
  const antesDaCurva = velocidadesExtremas({ emCurso: andou.slice(0, 2), curvas });
  t('antes da 1ª curva: máx anda e mín fica vazia (null, nunca 0)', antesDaCurva.todas.max === 120 && antesDaCurva.todas.min === null, antesDaCurva.todas);
  const sobe = [2, 3, 4].map(i => velocidadesExtremas({ emCurso: andou.slice(0, i), curvas }).todas.max);
  t('a máxima sobe conforme o carro anda', sobe[0] === 120 && sobe[2] === 150, sobe);
  const aquec = { n: 1, descarte: 'aquecimento', tempoS: 200, perfil: [...andou, box] };
  const fechou = velocidadesExtremas({ voltas: [aquec], emCurso: [{ p: 0.02, kmh: 40 }], curvas });
  t('aquecimento fechado não apaga o número (mesmo filtro: máx 150, mín 80)', fechou.todas && fechou.todas.max === 150 && fechou.todas.min === 80 && fechou.todas.nVoltas === 0, fechou.todas);
  const valida = { n: 2, descarte: null, tempoS: 100, perfil: [{ p: 0.15, kmh: 90 }, { p: 0.3, kmh: 140 }] };
  const depois = velocidadesExtremas({ voltas: [aquec, valida], curvas });
  t('com volta válida fechada o aquecimento sai da conta (controle: 150 e 80 eram dele)', depois.todas.max === 140 && depois.todas.min === 90 && depois.todas.nVoltas === 1, depois.todas);
  t('volta válida fecha igual com e sem curvas (sem volta em curso)', JSON.stringify(depois.todas) === JSON.stringify(velocidadesExtremas({ voltas: [aquec, valida] }).todas));
  const acima = velocidadesExtremas({ voltas: [aquec, valida], emCurso: [{ p: 0.3, kmh: 170 }, { p: 0.55, kmh: 60 }], curvas });
  t('depois da válida, a volta em curso ainda amplia a faixa sem contar volta', acima.todas.max === 170 && acima.todas.min === 60 && acima.todas.nVoltas === 1, acima.todas);
  t('controle: sem curvas nada muda (a conta antiga ignora a volta em curso)', velocidadesExtremas({ emCurso: andou }).todas === null);
  t('a melhor continua só de volta fechada', noMeio.melhor === null);

  // ida e volta pelo pacote, na gravação real: no meio da 1ª volta já há número
  const c2 = criarCerebroGpsTv({ guardarVoltas: true });
  for (const p of pts.slice(0, Math.floor(pts.length * 0.75))) c2.feedGps(p);   // 75%: a chegada já foi cruzada e a 1ª volta ainda não fechou
  const s2 = c2.snapshot();
  const q2 = casa.pacote(s2).quadro;
  const kms = (s2.perfilAtual || []).map(p => p.kmh).filter(k => typeof k === 'number');
  t('pacote (gravação real, sem volta fechada): quadro.velocidades.todas.max = o máximo do que já andou', s2.voltas.length === 0 && kms.length > 0 && q2.velocidades.todas
    && q2.velocidades.todas.max === r1(Math.max(...kms)) && q2.velocidades.todas.nVoltas === 0, [s2.voltas.length, q2.velocidades.todas]);
  t('pacote: posicao leva gl só com z (a luz do carro lê daqui)', ler('web/command-box/cerebro/cerebro-tv-blocos-gps.js').includes("gl: q.z === true && typeof q.gl === 'number' ? r2(q.gl) : null"));
  // saída do box até a 1ª chegada (31/10 14-19-34: 170 s andando antes da linha; a TV ficava em «—»)
  const c3 = criarCerebroGpsTv({ guardarVoltas: true });
  for (const p of pts.slice(0, Math.floor(pts.length * 0.5))) c3.feedGps(p);
  const s3 = c3.snapshot(), q3 = casa.pacote(s3).quadro;
  const kms3 = pts.slice(0, Math.floor(pts.length * 0.5)).map(p => p.kmh * 3.6);
  t('controle: em 50% da gravação real ainda não há volta em curso (é antes da 1ª chegada)', s3.perfilAtual === null && s3.voltas.length === 0);
  t('antes da 1ª chegada o número já anda: máx = a do trecho já percorrido', q3.velocidades.todas && q3.velocidades.todas.nVoltas === 0 && Math.abs(q3.velocidades.todas.max - Math.max(...kms3)) <= 3, [q3.velocidades.todas, Math.max(...kms3)]);
  const ant = [{ p: 0.05, kmh: 130 }, { p: 0.15, kmh: 70 }, { p: 0.3, kmh: 160 }, { p: 0.97, kmh: 0 }];
  const saindo = velocidadesExtremas({ antesDaLinha: ant, emCurso: [{ p: 0.02, kmh: 40 }], curvas });
  t('a 1ª chegada não apaga o que veio antes dela (máx 160, mín 70) e o box a 0 não entra', saindo.todas.max === 160 && saindo.todas.min === 70 && saindo.todas.nVoltas === 0, saindo.todas);
  const arranca = [{ p: 0.15, kmh: 15 }, { p: 0.16, kmh: 40 }, { p: 0.3, kmh: 120 }, { p: 0.55, kmh: 82 }];
  const arrancou = velocidadesExtremas({ antesDaLinha: arranca, curvas });
  t('arrancada do box dentro de curva (15 km/h) não vira a mínima; a curva depois de embalar vira (82)', arrancou.todas.min === 82, arrancou.todas);
  t('controle: só a arrancada, sem embalar: mínima vazia, nunca 15', velocidadesExtremas({ antesDaLinha: arranca.slice(0, 2), curvas }).todas.min === null);
  const comValida = velocidadesExtremas({ antesDaLinha: ant, voltas: [valida], curvas });
  t('controle: com volta válida o trecho antes da linha sai da conta', comValida.todas.max === 140 && comValida.todas.min === 90, comValida.todas);
  const tg = ler('ios/p1fast-tv/Sources/TelaGeral.swift');
  t('Swift: acelerando × freando no carro lê a fase e a força do cérebro; a luz no chão, sob as rodas, saiu (Flávio, 08/11)', /let gl: Double\?/.test(ler('ios/p1fast-tv/Sources/Cerebro.swift')) && tg.includes('LuzDoCarro(k: k, fase: faseAgora, forca: forcaAgora, chamaViva: pisca).camadaDoCarro') && !tg.includes('camadaDoAsfalto') && !tg.includes('Ellipse().fill(CorG.fase(p?.fase)'));
  t('Swift: fundo dourado/cinza na coluna inteira (camada atrás do título + linhas), não mais só na célula do título',
    tg.includes('.background(fundoColunas)') && !tg.includes('.background(fundoColuna(i))'));
  // 11/11 (padrão Ponto, mockup .aq-tab .f0–.f3; substitui o cinza/ouro de 09/11): sem faixas douradas nas colunas
  const semOuro = (src) => src.includes('return [Color(hex: 0xF5F0E0, 0.028), .clear, Color(hex: 0xF5F0E0, 0.028), Color.white.opacity(0.045)][i]')
    && !src.includes('Self.colunaOuro.contains(i) ? Cor.ouro.opacity(0.13)') && /\("entrada", "ENTRADA".*\("freadaM", "FREADA".*\("vmin", "VMin"/s.test(src);
  t('Swift: colunas do quadro sem faixas douradas (creme .028 · nada · creme .028 · branco .045)', semOuro(tg));
  t('CONTROLE: a régua reprova o ouro de 09/11 de volta', !semOuro(tg + '\nSelf.colunaOuro.contains(i) ? Cor.ouro.opacity(0.13) : Color.white.opacity(0.045)'));
  t('Swift: conserto do carro preservado (altura explícita e zIndex da faixa)', tg.includes('.frame(width: CarroTraseira.largura * k, height: CarroTraseira.altura * k)') && tg.includes('.zIndex(1)'));
}

// ── volta que terminou entrando no box sai inteira do máx/mín (painel p1fast-tv-coluna-3-decisoes-1651, item 2 = B), gravação real 31/10 ──
{
  const partes = JSON.parse(gunzipSync(readFileSync('web/command-box/fixtures/volta-sozinha-2026-10-31/sessao-2026-10-31T14-19-34-408.json.gz')).toString('utf8'));
  const linhas = partes.filter(r => r && r.parte !== 0).sort((a, b) => a.parte - b.parte)
    .flatMap(r => { const a = typeof r.amostras === 'string' ? JSON.parse(r.amostras) : r.amostras; return Array.isArray(a) ? a : []; });
  const cb = criarCerebroGpsTv({ guardarVoltas: true });
  for (const l of linhas.filter(x => x.Tipo === 'gps' && x.Dados).sort((a, b) => a.TWall - b.TWall)) {
    const d = l.Dados;
    cb.feedGps({ lat: d.lat, lng: d.lon ?? d.lng, kmh: d.kmh, fix: d.fix, accM: d.hacc, tWall: l.TWall, source: 'racebox', gLong: d.gLong, gLat: d.gLat, zeroOk: d.zeroOk === true });
  }
  const sb = cb.snapshot();
  const curvasReais = sb.trechos.lista.filter(tr => tr.tipo === 'curva');
  t('gravação 31/10: 4 voltas fechadas, nenhuma descartada (o cérebro não chegou a ver o carro parado)', sb.voltas.length === 4 && sb.voltas.every(v => !v.descarte), sb.voltas.map(v => v.descarte));
  t('gravação 31/10: só a V4 é a volta do box (V1, V2 e V3 não)', sb.voltas.map(v => entrouNoBox(v, curvasReais)).join() === 'false,false,false,true', sb.voltas.map(v => entrouNoBox(v, curvasReais)));
  const com = velocidadesExtremas({ voltas: sb.voltas, melhor: sb.melhorVolta, curvas: curvasReais });
  t('volta do box fora: TODAS = 164,3 / 79,9 em 3 voltas', com.todas.max === 164.3 && com.todas.min === 79.9 && com.todas.nVoltas === 3, com.todas);
  const sem = velocidadesExtremas({ voltas: sb.voltas, melhor: sb.melhorVolta });
  t('controle: sem as curvas a conta antiga ainda via 165 / 28,3 em 4 voltas (o teste enxerga a diferença)', sem.todas.max === 165 && sem.todas.min === 28.3 && sem.todas.nVoltas === 4, sem.todas);
  const so = velocidadesExtremas({ voltas: [sb.voltas[3]], curvas: curvasReais });
  t('só a volta do box na sessão: o número não some e a mínima nunca é a do box', so.todas && so.todas.nVoltas === 0 && so.todas.max > 100 && (so.todas.min === null || so.todas.min > 40), so.todas);
}

console.log(`\nRESULTADO: ${ok}/${ok + fail} ${fail ? 'REPROVADO' : 'APROVADO'}`);
process.exit(fail ? 1 : 0);
