// emissor-canal-teste.mjs — repete uma GRAVAÇÃO do canal ao vivo no canal de TESTE da Apple TV, no ritmo real.
// Uso: node emissor-canal-teste.mjs <msgs.jsonl | sessao-*.json.gz> [canal=cockpit-bubi-dev-appletv] [--uma-vez] [--so-converter]
// Cada linha do .jsonl = um payload 'gps' do canal (ponto + lote, formato de web/cockpit/cloud-bridge.js).
// O horário (tWall) é trocado por "agora" mantendo os intervalos originais; ao fim da gravação, recomeça (salvo --uma-vez).
// TRAVA: só publica em canal cockpit-bubi-dev-*. cockpit-bubi-live é PRODUÇÃO e é recusado.
// Recriado 05/11/2026 (o emissor-sabado.mjs de 02/11 morava num temporário apagado).
import { readFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const aqui = path.dirname(fileURLToPath(import.meta.url));
const raiz = path.resolve(aqui, '../..');
const [arq, canalArg, ...resto] = process.argv.slice(2);
const canal = canalArg && !canalArg.startsWith('--') ? canalArg : 'cockpit-bubi-dev-appletv';
const umaVez = process.argv.includes('--uma-vez');
if (!arq) { console.error('uso: node emissor-canal-teste.mjs <msgs.jsonl> [canal] [--uma-vez]'); process.exit(2); }
if (!/^cockpit-bubi-dev-[a-z0-9-]{1,36}$/.test(canal)) { console.error(`RECUSADO: canal "${canal}" não é de teste (só cockpit-bubi-dev-*)`); process.exit(3); }

const { SUPABASE_URL, SUPABASE_ANON_KEY } = await import(path.join(raiz, 'web/cockpit/supabase-config.js'));
// supabase-js: a worktree não tem node_modules; usa o da pasta principal do projeto.
const req = createRequire(path.join('/Users/imac/Projetos/P1 Fast', 'package.json'));
const { createClient } = req('@supabase/supabase-js');

// Aceita o .jsonl pronto OU a gravação da sessão (.json.gz, ex.: web/command-box/fixtures/volta-sozinha-2026-10-31/
// sessao-2026-10-31T14-19-34-408.json.gz), convertida aqui pela mesma regra do msgs.mjs da bancada de 04/11:
// pontos gps da RaceBox em ordem de tempo, em mensagens de 5 (último ponto + lote com os 4 anteriores).
function msgsDaSessao(gz) {
  const partes = JSON.parse(gunzipSync(readFileSync(gz)).toString('utf8'));
  const linhas = [];
  for (const r of [...partes].sort((a, b) => a.parte - b.parte)) { if (!r || r.parte === 0) continue;
    const a = typeof r.amostras === 'string' ? JSON.parse(r.amostras) : r.amostras; if (Array.isArray(a)) linhas.push(...a); }
  const canal = linhas.filter(l => (l.Tipo ?? l.tipo) === 'gps' && l.Dados).map(l => ({ lat: l.Dados.lat, lng: l.Dados.lon ?? l.Dados.lng,
    kmh: l.Dados.kmh, fix: l.Dados.fix, accM: l.Dados.hacc, tWall: l.TWall, source: 'racebox', gLong: l.Dados.gLong, gLat: l.Dados.gLat,
    zeroOk: l.Dados.zeroOk === true,
    // 07/11: + gVert e giroZ — o notebook publica as duas no canal (MainWindow.Live.cs, payload 'gps': ["gVert"], ["giroZ"]);
    // sem elas a TV de teste nunca mostrava pancada nem «traseira saiu», que a TV de verdade mostra
    ...(Number.isFinite(l.Dados.gVert) ? { gVert: l.Dados.gVert } : {}), ...(Number.isFinite(l.Dados.giroZ) ? { giroZ: l.Dados.giroZ } : {}) })).filter(p => Number.isFinite(p.lat) && Number.isFinite(p.tWall)).sort((a, b) => a.tWall - b.tWall);
  const out = []; for (let i = 0; i < canal.length; i += 5) { const bl = canal.slice(i, i + 5); out.push({ ...bl.at(-1), lote: bl.slice(0, -1) }); }
  return out;
}
const gravadas = arq.endsWith('.gz') ? msgsDaSessao(arq)
  : readFileSync(arq, 'utf8').split('\n').filter(Boolean).map(l => JSON.parse(l));
// 07/11 (erro 1 da TV): a gravação de 31/10 acaba 10,7 s depois de o carro parar no box, e a repetição emendava direto na
// saída do box — o cérebro da TV só marca o box com 20 s parado (PARADA_S), então a volta de entrada e a de saída do box
// passavam como válidas (fantasma e anel verde «−16,51 s» falsos). Na pista o carro fica no box e o RaceBox segue mandando:
// entre uma repetição e a outra o emissor manda o ÚLTIMO ponto, parado, por CAIXA_S (5 mensagens/s). --uma-vez não repete.
const CAIXA_S = 30;
function msgsDoBox(ult, s) {
  const out = [];
  for (let k = 1; k <= s * 5; k++) out.push({ ...ult, kmh: Math.min(ult.kmh ?? 0, 0.1), tWall: ult.tWall + k * 200, lote: [] });
  return out;
}
const msgs = umaVez || !gravadas.length ? gravadas : [...gravadas, ...msgsDoBox(gravadas.at(-1), CAIXA_S)];
// sai só depois de a escrita terminar (com process.exit logo em seguida, o cano recebia ~70 de 4 mil linhas — 07/11)
if (process.argv.includes('--so-converter')) { process.stdout.write(msgs.map(m => JSON.stringify(m)).join('\n') + '\n', () => process.exit(0)); await new Promise(() => {}); }
if (!msgs.length) { console.error('gravação vazia'); process.exit(4); }
const t0 = msgs[0].tWall, dur = (msgs.at(-1).tWall - t0) / 1000;
console.log(`gravação: ${msgs.length} mensagens, ${dur.toFixed(0)} s · canal ${canal}`);

const cli = createClient(SUPABASE_URL, SUPABASE_ANON_KEY, { auth: { persistSession: false } });
const ch = cli.channel(canal, { config: { broadcast: { ack: false, self: false } } });
await new Promise((ok, nok) => {
  const t = setTimeout(() => nok(new Error('não conectou em 15 s')), 15000);
  ch.subscribe(st => { if (st === 'SUBSCRIBED') { clearTimeout(t); ok(); } else if (st === 'CHANNEL_ERROR' || st === 'TIMED_OUT') { clearTimeout(t); nok(new Error(st)); } });
});
console.log('conectado', new Date().toLocaleTimeString('pt-BR'));

const espera = ms => new Promise(r => setTimeout(r, ms));
let rodada = 0, enviadas = 0, recusadas = 0;
do {
  rodada++;
  const base = Date.now();
  for (let i = 0; i < msgs.length; i++) {
    const m = msgs[i];
    const alvo = base + (m.tWall - t0);
    const falta = alvo - Date.now(); if (falta > 0) await espera(falta);
    const desloc = base - t0;
    const payload = { ...m, tWall: m.tWall + desloc, lote: (m.lote || []).map(p => ({ ...p, tWall: p.tWall + desloc })) };
    const r = await ch.send({ type: 'broadcast', event: 'gps', payload });
    if (r === 'ok') enviadas++; else recusadas++;
    if (i % 250 === 0) console.log(`${new Date().toLocaleTimeString('pt-BR')} rodada ${rodada}: ${((m.tWall - t0) / 1000).toFixed(0)} s de ${dur.toFixed(0)}, enviadas ${enviadas}, recusadas ${recusadas}`);
  }
  console.log(`fim da rodada ${rodada}: enviadas ${enviadas}, recusadas ${recusadas}`);
} while (!umaVez);
await cli.removeAllChannels(); process.exit(0);
