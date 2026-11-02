// empacotar-cerebro.mjs — gera Resources/cerebro-tv.js (arquivo único, sem import) a partir da FONTE
// (tools/entrada-cerebro.js → web/command-box/cerebro/* e web/cockpit/*), para o JavaScriptCore do app
// da Apple TV. Rodar depois de qualquer mudança no cérebro da TV web:
//   cd ios/p1fast-tv/tools && npm install && node empacotar-cerebro.mjs
// O cabeçalho do pacote leva a impressão digital da fonte; tools/provar-cerebro.mjs confere que bate.
import { build } from 'esbuild';
import { createHash } from 'node:crypto';
import { readFileSync, writeFileSync } from 'node:fs';
import { dirname, join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';

const AQUI = dirname(fileURLToPath(import.meta.url));
const RAIZ = join(AQUI, '..', '..', '..');
const SAIDA = join(AQUI, '..', 'Resources', 'cerebro-tv.js');

/** Monta o pacote em memória e devolve { codigo, fontes, impressao }. Usado também pela catraca
 *  (que passa `plugins` só para o CONTROLE "fonte mudou e o pacote não foi refeito"). */
export async function montarPacote({ plugins = [] } = {}) {
  const r = await build({
    entryPoints: [join(AQUI, 'entrada-cerebro.js')],
    bundle: true, format: 'iife', platform: 'neutral', target: 'es2020', plugins,
    write: false, metafile: true, legalComments: 'none', charset: 'utf8',
    absWorkingDir: RAIZ, // caminhos das fontes relativos à raiz do repo: impressão igual de qualquer pasta
  });
  const fontes = Object.keys(r.metafile.inputs).sort();
  const h = createHash('sha256');
  for (const f of fontes) { h.update(f); h.update('\0'); h.update(readFileSync(join(RAIZ, f))); }
  const impressao = h.digest('hex').slice(0, 16);
  const cab = '// GERADO por ios/p1fast-tv/tools/empacotar-cerebro.mjs — NÃO EDITAR À MÃO.\n'
    + '// impressao-da-fonte: ' + impressao + '\n'
    + '// fontes (' + fontes.length + '): ' + fontes.join(', ') + '\n';
  return { codigo: cab + r.outputFiles[0].text, fontes, impressao };
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  const { codigo, fontes, impressao } = await montarPacote();
  writeFileSync(SAIDA, codigo);
  console.log('pacote gerado:', relative(RAIZ, SAIDA), '·', Math.round(codigo.length / 1024), 'KB ·', fontes.length, 'fontes · impressão', impressao);
}
