// ═══════════════════════════════════════════════════════════
// CATRACA do canal (06/11/2026, item 1b da gestão da arquitetura) — nome errado NUNCA cai no AO VIVO
// ═══════════════════════════════════════════════════════════
// Achado do revisor do painel F5 (06/11): na linha única, ?canal=<nome fora da regra> ou usarCanal(<nome fora>)
// caía no AO VIVO (cockpit-bubi-live) — com o antigo nome de teste cb-dev-flavio, a página de DEV que publica
// (main-t3000 / simulador) mandaria dado de teste para a TV do box no ar. Regra dura de 18/06: publicar dev/replay
// no cockpit-bubi-live NÃO.
// Regra travada aqui:
//   - sem ?canal                      → AO VIVO (igual ao ar hoje);
//   - ?canal=cockpit-bubi-<nome>      → esse canal;
//   - ?canal=<qualquer outra coisa>   → RECUSA: não abre canal nenhum, status 'error', motivo visível;
//   - usarCanal(<nome fora da regra>) → RECUSA do mesmo jeito; usarCanal(<nome certo>) → esse canal.
// Porta travada aqui: a ponte web/cockpit/cloud-bridge.js (Vista Piloto, TV, main-t3000 — que publica).
// A outra porta que publica, a página web/teste-aparelhos (notebook), é do PACOTE 1a e tem a mesma falha
// (nome errado → AO VIVO): conserto guardado em .claude-exec/gestao-arquitetura-20261105/conserto-canal-pagina-notebook.diff,
// entra com o notebook (anotado no PLANO, item 1b F5, e na fila — item 6 nuvem segura).
// Cada regra tem controle (o caso que TEM de dar o oposto). A régua roda a ponte DE VERDADE (só a conexão é falsa).
// Roda com: node tests/node-smoke-canal-recusa.mjs [caminho-da-ponte]
//   (o argumento serve para o controle: a ponte de antes do conserto TEM de reprovar aqui)
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

let ok = 0, fail = 0;
function t(nome, cond, det = '') { if (cond) { ok++; console.log('  ok ', nome); } else { fail++; console.log('  FAIL', nome, det ? '— ' + det : ''); } }
const raiz = new URL('../', import.meta.url);
const PONTE = process.argv[2] ? resolve(process.argv[2]) : fileURLToPath(new URL('web/cockpit/cloud-bridge.js', raiz));   // .pathname deixava %20 na pasta «P1 Fast» (06/11)
async function secao(nome, fn) { try { await fn(); } catch (e) { t(`seção inteira: ${nome}`, false, String(e.message).split('\n')[0]); } }

// Carrega a ponte REAL com as importações trocadas por peças falsas (a nuvem não é tocada).
// Cada carga é um módulo novo: o canal é decidido ao carregar, pelo endereço da página.
const fonte = readFileSync(PONTE, 'utf8');
let carga = 0;
async function carregar(search, hostname = 'localhost') {
  const linhasImport = fonte.match(/^import [^\n]*;$/gm) || [];
  if (!linhasImport.some((l) => /supabase-js/.test(l))) throw new Error('a ponte não importa o supabase-js (fonte mudou?)');
  let src = fonte;
  for (const l of linhasImport) src = src.replace(l, '');
  const id = ++carga;
  const prologo = `
    const __r = globalThis.__canalRecusa[${id}];
    const createClient = () => ({ channel(nome) { __r.abertos.push(nome);
      const ch = { on() { return ch; }, subscribe(cb) { setTimeout(() => cb('SUBSCRIBED'), 0); return ch; },
                   unsubscribe() {}, send(m) { __r.enviados.push(nome + ':' + m.event); } };
      return ch; } });
    const SUPABASE_URL = 'https://falso.supabase.co', SUPABASE_ANON_KEY = 'falsa';
    const leituraPlausivel = () => ({ ok: true });
    const pontosDoGps = (p) => [p];
    const criarFiltroRepetidos = () => () => true;
  `;
  globalThis.__canalRecusa = globalThis.__canalRecusa || {};
  const reg = globalThis.__canalRecusa[id] = { abertos: [], enviados: [], avisos: [] };
  const avisoOriginal = console.warn;
  console.warn = (...a) => reg.avisos.push(a.join(' '));
  globalThis.location = { search, hostname };
  try {
    const mod = await import('data:text/javascript;charset=utf-8,' + encodeURIComponent(prologo + src));
    return { mod, reg };
  } finally { console.warn = avisoOriginal; delete globalThis.location; }
}
const amostra = { rpm: 3000, kmh: 80, ts: 1 };
// a ponte limita o envio a 5 Hz contando do relógio do processo: espera passar o 1º intervalo (senão o envio do
// controle seria barrado pelo limitador e o «não manda nada» da recusa passaria por cegueira)
while (performance.now() < 400) await new Promise((r) => setTimeout(r, 20));

await secao('1) ponte: endereço sem ?canal e com nome certo (controles: TÊM de conectar)', async () => {
  const a = await carregar('');
  const s = await a.mod.startCloudBridge();
  t('sem ?canal → abre o AO VIVO (igual ao ar)', s === 'online' && a.reg.abertos.join() === 'cockpit-bubi-live', `${s} ${a.reg.abertos}`);
  const b = await carregar('?canal=cockpit-bubi-dev-teste');
  const sb = await b.mod.startCloudBridge();
  t('?canal=cockpit-bubi-dev-teste → abre esse canal', sb === 'online' && b.reg.abertos.join() === 'cockpit-bubi-dev-teste', `${sb} ${b.reg.abertos}`);
  t('…e publica nele (controle do envio)', b.mod.publishSample(amostra) === true && b.reg.enviados.join() === 'cockpit-bubi-dev-teste:sample', b.reg.enviados.join());
});

for (const nome of ['cb-dev-flavio', 'errado', 'cockpit-bubi-LIVE', 'cockpit-bubi-' + 'a'.repeat(41), '']) {
  await secao(`2) ponte: ?canal=${nome || '(vazio)'} → RECUSA`, async () => {
    const r = await carregar('?canal=' + nome);
    const s = await r.mod.startCloudBridge();
    t(`?canal=${nome || '(vazio)'}: não abre canal nenhum (nunca o AO VIVO)`, r.reg.abertos.length === 0, `abriu: ${r.reg.abertos}`);
    t(`?canal=${nome || '(vazio)'}: status 'error' com motivo visível`, s === 'error' && /recusad/i.test(String(r.mod.getStats().lastError)), `${s} / ${r.mod.getStats().lastError}`);
    t(`?canal=${nome || '(vazio)'}: publicar não manda nada`, r.mod.publishSample(amostra) === false && r.reg.enviados.length === 0, r.reg.enviados.join());
  });
}

await secao('3) ponte: usarCanal()', async () => {
  const r = await carregar('');
  const dev = r.mod.usarCanal('cb-dev-flavio');
  const s = await r.mod.startCloudBridge();
  t('usarCanal(cb-dev-flavio) → recusa e NÃO abre o AO VIVO', r.reg.abertos.length === 0 && s === 'error', `${s} abriu: ${r.reg.abertos}`);
  t('usarCanal(nome fora) devolve null (canal nenhum)', dev === null, String(dev));
  const c = await carregar('');
  const certo = c.mod.usarCanal('cockpit-bubi-dev-flavio');
  const sc = await c.mod.startCloudBridge();
  t('controle: usarCanal(cockpit-bubi-dev-flavio) → abre esse canal', certo === 'cockpit-bubi-dev-flavio' && sc === 'online' && c.reg.abertos.join() === 'cockpit-bubi-dev-flavio', `${certo} ${sc} ${c.reg.abertos}`);
  const d = await carregar('?canal=errado');
  const d2 = d.mod.usarCanal('cockpit-bubi-dev-teste');
  const sd = await d.mod.startCloudBridge();
  t('nome certo por código depois de endereço errado → usa o nome certo (escolha explícita)', d2 === 'cockpit-bubi-dev-teste' && sd === 'online' && d.reg.abertos.join() === 'cockpit-bubi-dev-teste', `${d2} ${sd} ${d.reg.abertos}`);
});

// 4) Recibo da TV (06/11, conserto (2) do revisor do item 3): a TV aberta em DEV sem ?canal OUVE o AO VIVO, mas o
//    recibo dela NÃO pode sair no canal de produção — só a TV do ar (p1box.vercel.app) publica recibo no AO VIVO.
const recibo = { versao: 1, tv: 'teste', tvMs: 1, atrasoMs: 300 };
await secao('4) recibo da TV: AO VIVO só da TV do ar', async () => {
  const a = await carregar('', 'localhost');
  const sa = await a.mod.startCloudBridge();
  t('localhost sem ?canal: OUVE o AO VIVO (abre o canal — ouvir pode)', sa === 'online' && a.reg.abertos.join() === 'cockpit-bubi-live', `${sa} ${a.reg.abertos}`);
  t('localhost sem ?canal: recibo NÃO sai no AO VIVO', a.mod.publishReciboTv(recibo) === false && a.reg.enviados.length === 0, a.reg.enviados.join());
  const st = a.mod.getStats();
  t('…conta a recusa e diz o motivo', st.recibosTvRecusados === 1 && st.recibosTv === 0 && /recibo da TV recusado/.test(String(st.lastError)), JSON.stringify(st));
  const v = await carregar('', 'p1box-git-main-flavio.vercel.app');
  await v.mod.startCloudBridge();
  t('prévia da Vercel (outro host) sem ?canal: recibo NÃO sai no AO VIVO', v.mod.publishReciboTv(recibo) === false && v.reg.enviados.length === 0, v.reg.enviados.join());
  const sem = await carregar('', '');
  await sem.mod.startCloudBridge();
  t('página sem host (arquivo/robô) sem ?canal: recibo NÃO sai no AO VIVO', sem.mod.publishReciboTv(recibo) === false && sem.reg.enviados.length === 0, sem.reg.enviados.join());
  const ar = await carregar('?tv=1', 'p1box.vercel.app');
  await ar.mod.startCloudBridge();
  t('CONTROLE: TV do ar (p1box.vercel.app) → recibo sai no AO VIVO', ar.mod.publishReciboTv(recibo) === true && ar.reg.enviados.join() === 'cockpit-bubi-live:recibo-tv', ar.reg.enviados.join());
  t('CONTROLE: …e conta como recibo enviado', ar.mod.getStats().recibosTv === 1 && ar.mod.getStats().recibosTvRecusados === 0, JSON.stringify(ar.mod.getStats()));
  const dev = await carregar('?tv=1&canal=cockpit-bubi-dev-teste', 'localhost');
  await dev.mod.startCloudBridge();
  t('CONTROLE: localhost no canal de teste → recibo sai no canal de teste', dev.mod.publishReciboTv(recibo) === true && dev.reg.enviados.join() === 'cockpit-bubi-dev-teste:recibo-tv', dev.reg.enviados.join());
  t('recibo vazio (null) não sai nem no canal de teste', dev.mod.publishReciboTv(null) === false && dev.reg.enviados.length === 1, dev.reg.enviados.join());
});

console.log(`\n${ok} ok, ${fail} falha`);
process.exit(fail ? 1 : 0);
