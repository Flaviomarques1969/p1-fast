// node-smoke-proposta-desenho.mjs — catraca da PROPOSTA do desenho da pista (07/11/2026; tools/gerar-proposta-desenho-pista.mjs).
// Confere, para cada largura: (1) o caminho real do carro cabe no asfalto proposto (≤ meia largura do meio da pista);
// (2) cada ápice marcado pelo Flávio fica na BORDA (a meia largura do meio), do lado de dentro da curva;
// (3) ADOTADA (painel p1fast-desenho-pista-1727 = A, 12 m; finalizada por ele na tela às 17:50 de 07/11): a linha oficial da TV
//     (#track do mockup e POLILINHA) = web/editor-pista/desenho-aprovado.json, ponto a ponto; o cockpit do piloto continua intocado.
// Controles (têm de reprovar): proposta deslocada uma largura para o lado; a linha cinza de hoje no lugar da proposta.
import { readFileSync } from 'node:fs';
import { execSync } from 'node:child_process';
const R = process.cwd();
const { PROPOSTAS, CAMINHO_DO_CARRO, CURVAS } = await import(R + '/web/editor-pista/proposta-desenho.js');
const { POLILINHA } = await import(R + '/web/command-box/pista-cb-polyline.js');
// linha cinza ANTERIOR (a de antes da adoção), lida do commit em que ainda valia — controle de que a régua enxerga a diferença
const LINHA_ANTERIOR = (() => { const s = execSync('git show 9fae5224f:web/command-box/pista-cb-polyline.js').toString();
  return JSON.parse(/export const POLILINHA = (\[.*?\]);/s.exec(s)[1]); })();
const APROVADO = JSON.parse(readFileSync(R + '/web/editor-pista/desenho-aprovado.json', 'utf8'));
const { TRECHOS_BRASILIA } = await import(R + '/web/command-box/trechos-brasilia.js');
const { geoParaCommandBox: G } = await import(R + '/web/cockpit/pista-brasilia-commandbox.js');
const o = G(-15.775, -47.899), ax = G(-15.775, -47.898), ay = G(-15.774, -47.899);
const PXM = (Math.hypot(ax.x - o.x, ax.y - o.y) / 107.127 + Math.hypot(ay.x - o.x, ay.y - o.y) / 110.540) / 2;
let ok = 0, falha = 0; const t = (nome, cond, det = '') => { if (cond) ok++; else { falha++; console.log('FALHA ' + nome + ' ' + det); } };
function dist(p, linha) {  // menor distância (m) e lado (+ esquerda no sentido da linha)
  let mel = null; const n = linha.length;
  for (let i = 0; i < n; i++) { const a = linha[i], b = linha[(i + 1) % n], dx = b[0] - a[0], dy = b[1] - a[1], l2 = dx * dx + dy * dy || 1e-9;
    let u = ((p[0] - a[0]) * dx + (p[1] - a[1]) * dy) / l2; u = Math.max(0, Math.min(1, u));
    const qx = a[0] + u * dx, qy = a[1] + u * dy, dd = Math.hypot(p[0] - qx, p[1] - qy);
    if (!mel || dd < mel.d) { const l = Math.sqrt(l2); mel = { d: dd, lado: Math.sign((p[0] - qx) * dy / l + (p[1] - qy) * -dx / l) }; } }
  return { m: mel.d / PXM, lado: mel.lado };
}
const caminhoCabe = (linha, W) => { let pior = 0; for (const p of CAMINHO_DO_CARRO) pior = Math.max(pior, dist(p, linha).m); return { cabe: pior <= W / 2 + 0.3, pior }; };
const ladoDe = Object.fromEntries(CURVAS.map((c) => [c.nome, c.lado]));
t('4 larguras', PROPOSTAS.length === 4 && PROPOSTAS.map((p) => p.largura_m).join() === '10,12,14,16');
t('curvas = casa', CURVAS.length === TRECHOS_BRASILIA.length);
t('regra dele: CURVA 01 = DIREITA', ladoDe['CURVA 01'] === 'DIREITA');
t('regra dele: BRUXA = ESQUERDA', ladoDe['CURVA DA BRUXA'] === 'ESQUERDA');
for (const P of PROPOSTAS) {
  const W = P.largura_m, c = caminhoCabe(P.pontos, W);
  t(`W=${W} caminho do carro cabe no asfalto`, c.cabe, `pior ${c.pior.toFixed(2)} m`);
  for (const tr of TRECHOS_BRASILIA) for (const a of (tr.apices_gps?.length ? tr.apices_gps : [tr.apice_gps])) {
    const q = G(a.lat, a.lng), r = dist([q.x, q.y], P.pontos);
    const dentro = ladoDe[tr.nome] === 'DIREITA' ? r.lado < 0 : r.lado > 0;   // ápice à direita do meio numa curva à direita
    t(`W=${W} ${tr.nome}: ápice na borda de dentro`, Math.abs(r.m - W / 2) < 1.0 && dentro, `a ${r.m.toFixed(2)} m, lado ${r.lado}`);
  }
}
// controles
const P12 = PROPOSTAS.find((p) => p.largura_m === 12);
const deslocada = P12.pontos.map((p) => [p[0] + 12 * PXM, p[1]]);
const c1 = caminhoCabe(deslocada, 12), c2 = caminhoCabe(LINHA_ANTERIOR, 12);
t('controle: proposta deslocada 12 m REPROVA', !c1.cabe, `pior ${c1.pior.toFixed(1)}`);
t('controle: linha cinza anterior REPROVA (carro fora do asfalto de 12 m)', !c2.cabe, `pior ${c2.pior.toFixed(1)}`);
// oficial da TV = desenho aprovado (fonte: desenho-aprovado.json), ponto a ponto
{
  const igualPontos = (A, B, tol) => A.length === B.length && A.every((p, i) => Math.abs(p[0] - B[i][0]) <= tol && Math.abs(p[1] - B[i][1]) <= tol);
  t('aprovado: finalizado por ele, 12 m', APROVADO.largura_m === 12 && APROVADO.pontos.length > 500 && !!APROVADO.salvo_em, [APROVADO.largura_m, APROVADO.pontos.length]);
  t('aprovado: caminho do carro cabe no asfalto de 12 m', caminhoCabe(APROVADO.pontos, 12).cabe, caminhoCabe(APROVADO.pontos, 12).pior.toFixed(2));
  const HTML = readFileSync(R + '/_design-reference/mockup-command-box-vista-piloto.html', 'utf8');
  const D = /<path[^>]*id="track"[^>]*\sd="([^"]+)"/.exec(HTML)[1], toks = D.replace(/,/g, ' ').trim().split(/\s+/), TR = [];
  for (let i = 0; i < toks.length; ) { if (toks[i] === 'M' || toks[i] === 'L') { TR.push([+toks[i + 1], +toks[i + 2]]); i += 3; } else i++; }
  t('#track do mockup = desenho aprovado (só M/L, sem curva inventada)', !/ C /.test(D) && /Z\s*$/.test(D) && igualPontos(TR, APROVADO.pontos, 0.006), [TR.length, APROVADO.pontos.length]);
  const fecha = POLILINHA.length === APROVADO.pontos.length + 1 ? POLILINHA.slice(0, -1) : POLILINHA;
  t('POLILINHA do cérebro = desenho aprovado', igualPontos(fecha, APROVADO.pontos, 0.006), [POLILINHA.length, APROVADO.pontos.length]);
  t('controle: a linha anterior NÃO passa por desenho aprovado', !igualPontos(LINHA_ANTERIOR, APROVADO.pontos, 0.006));
  let cockpit = false; try { execSync('git diff --quiet 9fae5224f -- web/cockpit/pista-oficial-brasilia.js'); cockpit = true; } catch {}
  t('cockpit do piloto intocado: web/cockpit/pista-oficial-brasilia.js', cockpit);
}
// FINALIZAR NA TELA (Flávio 07/11 ~17h50): a validação do servidor aceita a proposta e recusa linha estranha/salto/fora do mapa
{
  const py = (pedido) => execSync(`python3 -c "import sys,json; sys.path.insert(0,'tools'); import importlib.util as u; s=u.spec_from_file_location('srv','tools/servidor-editor-apices.py'); m=u.module_from_spec(s); s.loader.exec_module(m)
try:
  m.validar_desenho(json.load(sys.stdin)); print('ACEITA')
except Exception as e: print('RECUSA', e)"`, { input: JSON.stringify(pedido) }).toString().trim();
  t('servidor: aceita a proposta de 12 m', py({ largura_m: 12, pontos: P12.pontos, ajustes: 0 }) === 'ACEITA');
  t('controle servidor: recusa linha com poucos pontos', py({ largura_m: 12, pontos: [[400, 400]] }).startsWith('RECUSA'));
  const salto = P12.pontos.map((p, i) => i === 300 ? [p[0] + 60, p[1]] : p);
  t('controle servidor: recusa salto na linha', py({ largura_m: 12, pontos: salto }).startsWith('RECUSA'));
  t('controle servidor: recusa largura absurda', py({ largura_m: 80, pontos: P12.pontos }).startsWith('RECUSA'));
  const tela = readFileSync('web/editor-pista/desenho.html', 'utf8');
  t('tela: botão Finalizar e salvar chama a rota do servidor', tela.includes('id="salvar"') && tela.includes("/api/salvar-desenho"));
  t('tela: reabre com a versão finalizada dele', tela.includes("fetch('desenho-aprovado.json'"));
}
console.log(`linha cinza anterior: carro chega a ${c2.pior.toFixed(1)} m dela (proposta 12 m: ${caminhoCabe(P12.pontos, 12).pior.toFixed(1)} m)`);
console.log(`${ok}/${ok + falha} ok`); process.exit(falha ? 1 : 0);
