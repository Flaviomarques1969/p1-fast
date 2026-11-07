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
  entrada_line_gps: t.entrada_line_gps, saida_line_gps: t.saida_line_gps, apice_gps: t.apice_gps }));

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
