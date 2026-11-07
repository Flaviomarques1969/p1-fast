// gerar-trechos-brasilia.mjs — copia os TRECHOS aprovados de Brasília (o MESMO arquivo que o cockpit do carro lê:
// _design-reference/BARRAS-BRASILIA-FLAVIO-APROVADO-2026-05-27.json, chave "trechos") para um módulo JS que a TV,
// a página da volta e a nuvem importam sem ler arquivo. Fonte única = o JSON aprovado; este módulo é cópia gerada,
// conferida pela catraca tests/node-smoke-trechos-volta.mjs (cópia diferente da fonte = reprova).
// Uso: node tools/gerar-trechos-brasilia.mjs
import { readFileSync, writeFileSync } from 'node:fs';

const FONTE = '_design-reference/BARRAS-BRASILIA-FLAVIO-APROVADO-2026-05-27.json';
const SAIDA = 'web/command-box/trechos-brasilia.js';

const j = JSON.parse(readFileSync(FONTE, 'utf8'));
if (!Array.isArray(j.trechos) || !j.trechos.length) { console.error('NAO achei a chave "trechos" em ' + FONTE); process.exit(1); }
const trechos = j.trechos.map(t => ({ id: t.id, ordem: t.ordem, nome: t.nome,
  entrada_line_gps: t.entrada_line_gps, saida_line_gps: t.saida_line_gps, apice_gps: t.apice_gps,
  // 07/11: curva pode ter mais de um ápice (marcados à mão no editor web/editor-pista/apices.html); só sai se a casa tiver
  ...(Array.isArray(t.apices_gps) && t.apices_gps.length ? { apices_gps: t.apices_gps } : {}) }));

const js = `// trechos-brasilia.js — GERADO por tools/gerar-trechos-brasilia.mjs. NÃO editar à mão.
// Fonte: ${FONTE} (o mesmo arquivo que o cockpit do carro lê). Catraca: tests/node-smoke-trechos-volta.mjs.
// "ordem" é a do cadastro, NÃO a da volta: a ordem da volta sai da posição no traçado (trechos-volta.js).
export const FONTE_TRECHOS_BRASILIA = ${JSON.stringify(FONTE)};
export const TRECHOS_BRASILIA = ${JSON.stringify(trechos, null, 1)};
`;
writeFileSync(SAIDA, js);
console.log(`${SAIDA}: ${trechos.length} trechos de ${FONTE}`);

// 2ª cópia gerada (PISTA ÚNICA, 07/11/2026): os ápices que o cockpit web usa de reserva (main-t3000.js, quando a melhor
// passagem ainda não calculou o ápice físico) e o mockup comparar-voltas. Antes eram ápices PRÓPRIOS (4 voltas de 27/05);
// agora saem do apice_gps da casa. Catraca: tests/node-smoke-pista-unica.mjs (GERADAS, peças "apice").
const SAIDA_APICES = 'web/cockpit/apices-semente-brasilia.js';
const apices = {};
for (const t of j.trechos) {
  if (!t.apice_gps || !Number.isFinite(t.apice_gps.lat) || !Number.isFinite(t.apice_gps.lng)) { console.error('NAO achei apice_gps de ' + t.nome + ' em ' + FONTE); process.exit(1); }
  apices[t.nome] = { lat: t.apice_gps.lat, lng: t.apice_gps.lng };
}
const jsApices = `// apices-semente-brasilia.js — GERADO por tools/gerar-trechos-brasilia.mjs. NÃO editar à mão.
// Fonte: ${FONTE} (apice_gps de cada curva — a casa única da pista).
// Reserva do cockpit web: sai de cena sozinho quando a melhor passagem calcular o ápice físico.
// Catraca: tests/node-smoke-pista-unica.mjs.
export const APICES_SEMENTE_BRASILIA = ${JSON.stringify(apices, null, 1)};
`;
writeFileSync(SAIDA_APICES, jsApices);
console.log(`${SAIDA_APICES}: ${Object.keys(apices).length} ápices de ${FONTE}`);

// 3ª e 4ª cópias geradas (PISTA ÚNICA, 5ª peça, 07/11/2026 — painel p1fast-semente-iphone-1359, decisão B): nome e ORDEM
// DA VOLTA das 8 curvas para o app do iPhone (SeedBrasilia.swift) e o seed web (seed-tracks.js). Antes cada um tinha a
// lista própria ("MERGULHO DA BRUXA" em 2º, nome antigo e lugar errado). Catraca: tests/node-smoke-curvas-da-casa.mjs
// e tests/node-smoke-pista-unica.mjs (GERADAS).
const { gerarCurvasDaCasa, SAIDA_CURVAS_JS, SAIDA_CURVAS_SWIFT } = await import('./curvas-da-casa.mjs');
const gc = gerarCurvasDaCasa(j, FONTE);
writeFileSync(SAIDA_CURVAS_JS, gc.js);
writeFileSync(SAIDA_CURVAS_SWIFT, gc.swift);
console.log(`${SAIDA_CURVAS_JS} + ${SAIDA_CURVAS_SWIFT}: ${gc.curvas.length} curvas na ordem da volta (${gc.curvas.map(c => c.nome).join(' → ')})`);
