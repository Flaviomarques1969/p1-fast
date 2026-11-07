// gerar-rastro-editor-apices.mjs — rastro REAL do carro para o editor de ápices (Flávio, 07/11/2026, painel
// p1fast-apice-certo-1613 = C: «ele marca à mão no editor, com o rastro real do carro por baixo; ponto totalmente livre,
// pode ter mais de um ápice na mesma curva»).
// Lê as gravações do RaceBox, projeta no MESMO espaço do mapa da TV (geoParaCommandBox, viewBox 130 110 580 660) e grava
// web/editor-pista/rastro-editor.js. Só pontos com o carro andando (> 20 km/h), um a cada ~1,5 m.
// Uso: node tools/gerar-rastro-editor-apices.mjs <gravacao.json.gz> [mais...]
import { writeFileSync } from 'node:fs';
import { basename } from 'node:path';
import { lerGravacao } from './gerar-entradas-pista.mjs';
import { geoParaCommandBox } from '../web/cockpit/pista-brasilia-commandbox.js';

const arqs = process.argv.slice(2);
if (!arqs.length) { console.error('uso: node tools/gerar-rastro-editor-apices.mjs <gravacao.json.gz> [...]'); process.exit(1); }
const R = 6371000, rad = Math.PI / 180;
const distM = (a, b) => Math.hypot((b.lat - a.lat) * rad * R, (b.lng - a.lng) * rad * R * Math.cos(a.lat * rad));
const saida = [];
for (const f of arqs) {
  const pts = lerGravacao(f);
  const trechos = []; let atual = [], ult = null;
  for (const p of pts) {
    if (!(p.kmh > 20)) { if (atual.length > 1) trechos.push(atual); atual = []; ult = null; continue; }
    if (ult && distM(ult, p) < 1.5) continue;
    if (ult && distM(ult, p) > 30) { if (atual.length > 1) trechos.push(atual); atual = []; }
    const xy = geoParaCommandBox(p.lat, p.lng);
    atual.push([Math.round(xy.x * 100) / 100, Math.round(xy.y * 100) / 100, Math.round(p.kmh)]);
    ult = p;
  }
  if (atual.length > 1) trechos.push(atual);
  const n = trechos.reduce((s, t) => s + t.length, 0);
  saida.push({ gravacao: basename(f), trechos });
  console.log(basename(f) + ': ' + pts.length + ' pontos de GPS → ' + n + ' no rastro, ' + trechos.length + ' pedaço(s)');
}
const cab = '// rastro-editor.js — GERADO por tools/gerar-rastro-editor-apices.mjs. NÃO editar à mão.\n'
  + '// Rastro real do carro (x, y no espaço do mapa da TV, km/h), por gravação: ' + saida.map(s => s.gravacao).join(', ') + '\n';
writeFileSync('web/editor-pista/rastro-editor.js', cab + 'export const RASTRO = ' + JSON.stringify(saida) + ';\n');
console.log('gravado web/editor-pista/rastro-editor.js');
