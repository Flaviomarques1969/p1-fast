// node-smoke-proposta-desenho.mjs — catraca da PROPOSTA do desenho da pista (07/11/2026; tools/gerar-proposta-desenho-pista.mjs).
// Confere, para cada largura: (1) o caminho real do carro cabe no asfalto proposto (≤ meia largura do meio da pista);
// (2) cada ápice marcado pelo Flávio fica na BORDA (a meia largura do meio), do lado de dentro da curva;
// (3) a linha oficial NÃO mudou (POLILINHA e #track iguais ao commit; a proposta é só camada).
// Controles (têm de reprovar): proposta deslocada uma largura para o lado; a linha cinza de hoje no lugar da proposta.
import { readFileSync } from 'node:fs';
import { execSync } from 'node:child_process';
const R = process.cwd();
const { PROPOSTAS, CAMINHO_DO_CARRO, CURVAS } = await import(R + '/web/editor-pista/proposta-desenho.js');
const { POLILINHA } = await import(R + '/web/command-box/pista-cb-polyline.js');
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
const c1 = caminhoCabe(deslocada, 12), c2 = caminhoCabe(POLILINHA, 12);
t('controle: proposta deslocada 12 m REPROVA', !c1.cabe, `pior ${c1.pior.toFixed(1)}`);
t('controle: linha cinza de hoje REPROVA (carro fora do asfalto de 12 m)', !c2.cabe, `pior ${c2.pior.toFixed(1)}`);
// oficial intocada
for (const f of ['web/command-box/pista-cb-polyline.js', '_design-reference/mockup-command-box-vista-piloto.html', 'web/cockpit/pista-oficial-brasilia.js']) {
  let igual = false; try { execSync(`git diff --quiet HEAD -- "${f}"`); igual = true; } catch {}
  t('oficial intocada: ' + f, igual);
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
console.log(`linha cinza de hoje: carro chega a ${c2.pior.toFixed(1)} m dela (proposta 12 m: ${caminhoCabe(P12.pontos, 12).pior.toFixed(1)} m)`);
console.log(`${ok}/${ok + falha} ok`); process.exit(falha ? 1 : 0);
