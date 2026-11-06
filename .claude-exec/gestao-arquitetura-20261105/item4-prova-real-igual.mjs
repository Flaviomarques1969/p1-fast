// PECA-DE-PROVA: chamado por provas-item-4.sh (item 4 da fila da arquitetura, 06/11/2026) — também roda sozinho.
// Critério de aceite 3 do item 4: «nada mais muda» — voltas, volta ideal, trechos, freada, trocas, traseira iguais
// aos de hoje. Passa as gravações de 31/10 pelas MESMAS três contas no código do REF e no da BASE e compara tudo,
// tirando só a chave `fase` (a cor do rastro, que é o que o item muda):
//   1) TV do box  — criarCerebroGpsTv: snapshot inteiro a cada volta que fecha e no fim da gravação;
//   2) página da volta — montarPaginaVolta (voltas, trechos, comparação);
//   3) nuvem — processarGravacao da volta-sozinha (pacote do dia: voltas, ideal, trechos).
// Controle: a mesma comparação SEM tirar a `fase` TEM de ver diferença na TV do box (senão o comparador está cego).
// Uso: node item4-prova-real-igual.mjs <raiz REF> <raiz BASE> <gravação.json>...
// Saída: uma linha por gravação e conta, «N ok, M falha» e «RESULTADO: …»; código 1 se falhar.
import { readFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
import path from 'node:path';

const [raizRef, raizBase, ...arqs] = process.argv.slice(2);
if (!raizRef || !raizBase || !arqs.length) { console.error('uso: node item4-prova-real-igual.mjs <raiz REF> <raiz BASE> <gravação.json>...'); process.exit(2); }
const carregar = async (raiz) => {
  const m = (f) => import(pathToFileURL(path.join(raiz, 'web/command-box/cerebro', f)).href);
  return { tv: await m('cerebro-gps-tv.js'), pv: await m('cerebro-pagina-volta.js'), vs: await m('volta-sozinha.js') };
};
const ref = await carregar(raizRef);
const base = await carregar(raizBase);

let ok = 0, falha = 0;
const item = (passou, txt) => { passou ? ok++ : falha++; console.log(`${passou ? 'ok   ' : 'FALHA'} ${txt}`); };

// tira a chave `fase` em qualquer profundidade (é a única coisa que o item muda)
const semFase = (v) => Array.isArray(v) ? v.map(semFase)
  : (v && typeof v === 'object' ? Object.fromEntries(Object.entries(v).filter(([k]) => k !== 'fase').map(([k, x]) => [k, semFase(x)])) : v);
// primeira diferença (caminho) entre dois valores JSON
function difer(a, b, cam = '$') {
  if (Object.is(a, b)) return null;
  if (typeof a !== typeof b || a === null || b === null || typeof a !== 'object') return `${cam}: ${JSON.stringify(a)?.slice(0, 60)} × ${JSON.stringify(b)?.slice(0, 60)}`;
  if (Array.isArray(a) !== Array.isArray(b)) return `${cam}: lista × objeto`;
  const ks = new Set([...Object.keys(a), ...Object.keys(b)]);
  if (Array.isArray(a) && a.length !== b.length) return `${cam}.length: ${a.length} × ${b.length}`;
  for (const k of ks) { const d = difer(a[k], b[k], `${cam}.${k}`); if (d) return d; }
  return null;
}
// conta quantas folhas `fase` diferem (controle)
function nFasesDif(a, b) {
  let n = 0;
  (function andar(x, y) {
    if (Array.isArray(x) && Array.isArray(y)) { for (let i = 0; i < Math.min(x.length, y.length); i++) andar(x[i], y[i]); return; }
    if (x && y && typeof x === 'object' && typeof y === 'object')
      for (const k of Object.keys(x)) { if (k === 'fase') { if (x[k] !== y[k]) n++; } else andar(x[k], y[k]); }
  })(a, b);
  return n;
}

const linhasDe = (arq) => JSON.parse(readFileSync(arq, 'utf8'));
function amostras(mod, partes) {
  const out = [];
  for (const p of partes) { if (p.parte === 0) continue; out.push(...(typeof p.amostras === 'string' ? JSON.parse(p.amostras) : p.amostras)); }
  return out.sort((x, y) => x.Seq - y.Seq);
}
// TV do box: fotos do snapshot a cada volta que fecha + no fim
function fotosTv(mod, pontos) {
  const c = mod.tv.criarCerebroGpsTv();
  const fotos = []; let nVoltas = -1;
  for (const p of pontos) {
    c.feedGps({ ...p, tWall: p.t });
    const s = c.snapshot(null);
    const n = Array.isArray(s.voltas) ? s.voltas.length : (s.voltas && s.voltas.n) ?? JSON.stringify(s.voltas ?? null).length;
    if (n !== nVoltas) { nVoltas = n; fotos.push(JSON.parse(JSON.stringify(s))); }
  }
  fotos.push(JSON.parse(JSON.stringify(c.snapshot(null))));
  return fotos;
}

let controleViu = 0, totVoltas = 0;   // gravação sem volta completa (11h11) vale; o TOTAL tem de ter volta (triagem 1)
for (const arq of arqs) {
  const nome = path.basename(arq);
  const partes = linhasDe(arq);
  const am = amostras(ref, partes);
  const pontos = ref.pv.pontosDaGravacao(am);

  // 1) TV do box
  const fr = fotosTv(ref, pontos), fb = fotosTv(base, pontos);
  const d1 = fr.length !== fb.length ? `fotos ${fr.length} × ${fb.length}` : difer(semFase(fr), semFase(fb));
  const nDif = fr.length === fb.length ? nFasesDif(fr, fb) : 0;
  controleViu += nDif;
  const final = fr[fr.length - 1];
  const nV = Array.isArray(final.voltas) ? final.voltas.length : '?';
  item(!d1, `${nome} TV do box: ${fr.length} fotos (a cada volta + fim, ${nV} voltas) iguais sem a fase${d1 ? ` — 1ª diferença ${d1}` : ''}`);

  // 2) página da volta
  const pr = ref.pv.montarPaginaVolta(am), pb = base.pv.montarPaginaVolta(am);
  const d2 = difer(semFase(pr), semFase(pb));
  totVoltas += Array.isArray(pr.voltas) ? pr.voltas.length : 0;
  item(!d2 && Array.isArray(pr.voltas),
    `${nome} página da volta: ${pr.voltas?.length ?? 0} voltas, trechos ${pr.trechos?.lista?.length ?? 0} — iguais sem a fase${d2 ? ` — 1ª diferença ${d2}` : ''}`);

  // 3) nuvem (volta-sozinha)
  const gr = ref.vs.processarGravacao(nome, partes), gb = base.vs.processarGravacao(nome, partes);
  const d3 = difer(semFase(gr), semFase(gb));
  item(!d3 && gr.status === 'pronta',
    `${nome} nuvem: status ${gr.status}, ${gr.pacote?.voltas?.length ?? 0} voltas, melhor ${gr.saida?.melhor?.tempoS ?? '—'} s, ideal ${gr.saida?.idealS ?? '—'} s — igual${d3 ? ` — 1ª diferença ${d3}` : ''}`);
}
item(totVoltas >= 3, `régua com dado: ${totVoltas} voltas completas nas ${arqs.length} gravações (piso 3)`);
item(controleViu > 0, `CONTROLE: com a fase, o comparador VÊ ${controleViu} pontos de rastro com cor diferente (não está cego)`);
console.log(`${ok} ok, ${falha} falha`);
console.log(falha === 0 ? 'RESULTADO: APROVADO' : 'RESULTADO: REPROVADO');
process.exit(falha === 0 ? 0 : 1);
