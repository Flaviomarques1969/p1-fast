// aplicar-desenho-aprovado.mjs — leva o desenho que o Flávio FINALIZOU na tela web/editor-pista/desenho.html
// (web/editor-pista/desenho-aprovado.json: linha do meio, pontos x,y no espaço do mapa da TV) para a linha oficial da TV:
// o <path id="track"> do mockup (M + L ... Z, os pontos dele sem suavizar). Depois: node tools/gerar-polilinha-cb.mjs.
// Decisão: painel p1fast-desenho-pista-1727 (07/11/2026) — 1 = A (adotar em todas as telas da TV), 2 = 12 m.
// Não toca o cockpit do piloto (web/cockpit/pista-oficial-brasilia.js, «NÃO SUAVIZAR»).
import { readFileSync, writeFileSync, copyFileSync } from 'node:fs';
const MOCK = '_design-reference/mockup-command-box-vista-piloto.html';
const D = JSON.parse(readFileSync('web/editor-pista/desenho-aprovado.json', 'utf8'));
if (!Array.isArray(D.pontos) || D.pontos.length < 500) { console.error('desenho-aprovado.json sem pontos suficientes'); process.exit(1); }
const f = (v) => v.toFixed(2);
const d = 'M ' + f(D.pontos[0][0]) + ' ' + f(D.pontos[0][1]) + ' ' + D.pontos.slice(1).map((p) => 'L ' + f(p[0]) + ' ' + f(p[1])).join(' ') + ' Z';
const html = readFileSync(MOCK, 'utf8');
const re = /(<path[^>]*id="track"[^>]*\sd=")([^"]+)(")/;
if (!re.test(html)) { console.error('NAO achei o #track no mockup'); process.exit(1); }
if (process.argv.includes('--so-conferir')) { console.log('linha nova pronta:', D.pontos.length, 'pontos; largura escolhida', D.largura_m, 'm'); process.exit(0); }
const bak = `.claude-exec/obra-plano-tvbox-app-20261106/desenho-pista-20261107/mockup-command-box-vista-piloto.html.bak-antes-desenho-aprovado`;
copyFileSync(MOCK, bak);
writeFileSync(MOCK, html.replace(re, (_, a, _old, c) => a + d + c));
console.log('#track trocado pelo desenho aprovado:', D.pontos.length, 'pontos (salvo em ' + D.salvo_em + '); cópia antes:', bak);
