// gravar-texturas-celta.mjs — grava as artes da pintura do Celta (PNG) para o app da Apple TV, tiradas do MESMO
// web/command-box/celta-3d.js da TV do navegador (texturasDaPintura). O desenho é de canvas, então quem pinta é o navegador:
//   1. abrir a TV do navegador (http://127.0.0.1:5207/...) num navegador e rodar nele:
//      import('/web/command-box/celta-3d.js').then(m => { const t = m.texturasDaPintura(document);
//        return JSON.stringify(Object.fromEntries(Object.entries(t).map(([k, c]) => [k, c.toDataURL('image/png')]))); })
//   2. salvar o texto devolvido num arquivo e rodar:  node ios/p1fast-tv/tools/gravar-texturas-celta.mjs <arquivo.json>
// Grava Resources/celta/{lado-direito,lado-esquerdo,traseira,tela}.png e texturas.json (impressão do celta-3d.js usado).
// A catraca tests/node-smoke-tv-equipamentos.mjs reprova textura gravada de outra versão do celta-3d.js.
import { readFileSync, writeFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
const AQUI = dirname(fileURLToPath(import.meta.url));
const RAIZ = join(AQUI, '..', '..', '..');
const SAIDA = join(AQUI, '..', 'Resources', 'celta');
let bruto = readFileSync(process.argv[2], 'utf8').trim();
let dados = JSON.parse(bruto);
if (typeof dados === 'string') dados = JSON.parse(dados);   // o robô de prova devolve o texto entre aspas
const NOMES = { ladoD: 'lado-direito.png', ladoE: 'lado-esquerdo.png', traseira: 'traseira.png', tela: 'tela.png' };
const gravadas = {};
for (const [k, arq] of Object.entries(NOMES)) {
  const url = dados[k];
  if (typeof url !== 'string' || !url.startsWith('data:image/png;base64,')) throw new Error('falta a arte ' + k);
  const png = Buffer.from(url.slice('data:image/png;base64,'.length), 'base64');
  writeFileSync(join(SAIDA, arq), png);
  gravadas[arq] = { bytes: png.length, sha256: createHash('sha256').update(png).digest('hex'), largura: png.readUInt32BE(16), altura: png.readUInt32BE(20) };
}
const fonte = 'web/command-box/celta-3d.js';
writeFileSync(join(SAIDA, 'texturas.json'), JSON.stringify({ fonte: { [fonte]: createHash('sha256').update(readFileSync(join(RAIZ, fonte))).digest('hex') }, texturas: gravadas }, null, 1) + '\n');
console.log('gravadas: ' + Object.entries(gravadas).map(([a, g]) => a + ' ' + g.largura + '×' + g.altura).join(', '));
