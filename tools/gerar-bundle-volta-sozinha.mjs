// gerar-bundle-volta-sozinha.mjs — empacota a casa única do cálculo (web/command-box/cerebro/volta-sozinha.js e tudo
// que ela importa) num arquivo só para a Edge Function supabase/functions/volta-sozinha (a nuvem não enxerga web/).
// O cabeçalho carimba CADA fonte que o empacotador leu (lista tirada do metafile do esbuild, não digitada) com o
// sha256 dela: a catraca tests/node-smoke-volta-sozinha.mjs recalcula e REPROVA se alguma fonte mudou sem regerar.
//
// Uso: node tools/gerar-bundle-volta-sozinha.mjs        (npx esbuild@0.28.2)
import { execFileSync } from 'node:child_process';
import { readFileSync, writeFileSync, mkdtempSync, rmSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { tmpdir } from 'node:os';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const RAIZ = join(dirname(fileURLToPath(import.meta.url)), '..');
const ENTRADA = 'web/command-box/cerebro/volta-sozinha.js';
const SAIDA = 'supabase/functions/volta-sozinha/cerebro.bundle.mjs';
const ESBUILD = 'esbuild@0.28.2';

const tmp = mkdtempSync(join(tmpdir(), 'vs-bundle-'));
try {
  const corpoArq = join(tmp, 'corpo.mjs'), metaArq = join(tmp, 'meta.json');
  execFileSync('npx', ['--yes', ESBUILD, ENTRADA, '--bundle', '--format=esm', '--platform=neutral',
    '--legal-comments=none', `--outfile=${corpoArq}`, `--metafile=${metaArq}`, '--log-level=warning'],
  { cwd: RAIZ, stdio: ['ignore', 'inherit', 'inherit'] });
  const meta = JSON.parse(readFileSync(metaArq, 'utf8'));
  const fontes = Object.keys(meta.inputs).sort();
  if (!fontes.includes(ENTRADA)) throw new Error('metafile não traz a entrada ' + ENTRADA);
  const sha = p => createHash('sha256').update(readFileSync(join(RAIZ, p))).digest('hex');
  const cab = [
    '// GERADO por tools/gerar-bundle-volta-sozinha.mjs — NÃO EDITAR. Casa da conta: ' + ENTRADA,
    `// empacotador: ${ESBUILD} --bundle --format=esm --platform=neutral`,
    ...fontes.map(p => `// fonte: ${p} sha256=${sha(p)}`),
    '',
  ].join('\n');
  writeFileSync(join(RAIZ, SAIDA), cab + readFileSync(corpoArq, 'utf8'));
  console.log(`gravado ${SAIDA} (${fontes.length} fontes carimbadas)`);
} finally {
  rmSync(tmp, { recursive: true, force: true });
}
