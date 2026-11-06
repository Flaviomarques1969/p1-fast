// gerar-fixture-volta-sozinha.mjs — gera a cópia COMPACTA (gzip) das 3 gravações reais de 31/10/2026 que a catraca
// tests/node-smoke-volta-sozinha.mjs usa, para a prova rodar fora deste Mac (as gravações inteiras ficam em .claude-exec,
// fora do git, 21 MB).
//
// FAIL-CLOSED: só grava se, para CADA gravação, o resultado do cálculo sobre a cópia compacta for IDÊNTICO (byte a byte do
// JSON) ao resultado sobre a gravação inteira — processarGravacao, montarPaginaVolta e resumoDoDia do dia. Campo que algum
// cérebro leia e a compactação tire faz o resultado mudar e o gerador recusa, dizendo qual gravação divergiu.
//
// Uso: node tools/gerar-fixture-volta-sozinha.mjs [pasta-da-análise]
//      (padrão: P1_VOLTAS_31_10 ou "/Users/imac/Projetos/P1 Fast/.claude-exec/voltas-bubi-20261031")
import { readFileSync, writeFileSync, readdirSync, mkdirSync, existsSync } from 'node:fs';
import { gzipSync } from 'node:zlib';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import { processarGravacao, amostrasDasPartes, resumoDoDia } from '../web/command-box/cerebro/volta-sozinha.js';
import { montarPaginaVolta } from '../web/command-box/cerebro/cerebro-pagina-volta.js';

const AQUI = dirname(fileURLToPath(import.meta.url));
const args = process.argv.slice(2);
const iTirar = args.indexOf('--tirar-tambem');
const TIRAR_TAMBEM = iTirar >= 0 ? args.splice(iTirar, 2)[1] : null;
const PASTA = args[0] || process.env.P1_VOLTAS_31_10 || '/Users/imac/Projetos/P1 Fast/.claude-exec/voltas-bubi-20261031';
const DESTINO = join(AQUI, '../web/command-box/fixtures/volta-sozinha-2026-10-31');

// O que SAI de cada amostra: nenhum cérebro lê (conferido por grep em 31/10) e a prova de igualdade abaixo confirma.
// SessaoId repete o nome da gravação; TMono = relógio do notebook (o cálculo usa TWall); numSV/heading/gy não entram
// na conta da volta.
// RawHex (o quadro binário do GPS) FICA, cortado nos RAWHEX_BYTES primeiros bytes: desde o item 3 (06/11) a conta lê
// dele a data/hora UTC do próprio GPS (cerebro/hora-do-gps.js: cabeçalho B5 62 + payload até o byte de confirmação de
// data/hora @22 = 29 bytes; até 06/11 03h eram 26, só até o nano @16..19 — com a regra do @22 o corte de 26 apagava a
// hora de todo quadro, e esta prova de igualdade RECUSOU). O resto do quadro já está decodificado em Dados. A prova de
// igualdade abaixo recusa se o corte mudar algo.
const SAI_DA_AMOSTRA = ['SessaoId', 'TMono'];
const RAWHEX_BYTES = 29;
const SAI_DOS_DADOS = ['numSV', 'heading', 'gy'];
// CONTROLE da régua: `--tirar-tambem kmh` tira um campo que o cálculo USA → o gerador TEM de recusar (e não grava nada).
if (TIRAR_TAMBEM) SAI_DOS_DADOS.push(TIRAR_TAMBEM);

function compactar(linhas) {
  return linhas.map(r => {
    const out = { ...r };
    if (Array.isArray(r.amostras)) {
      out.amostras = r.amostras.map(a => {
        const b = { ...a };
        for (const k of SAI_DA_AMOSTRA) delete b[k];
        if (typeof b.RawHex === 'string') b.RawHex = b.RawHex.slice(0, RAWHEX_BYTES * 2);
        if (a.Dados && typeof a.Dados === 'object') {
          b.Dados = { ...a.Dados };
          for (const k of SAI_DOS_DADOS) delete b.Dados[k];
        }
        return b;
      });
    }
    return out;
  });
}

if (!existsSync(join(PASTA, 'numeros.json'))) {
  console.error('RECUSADO: pasta da análise não encontrada (falta numeros.json):', PASTA);
  process.exit(1);
}
const arquivos = readdirSync(join(PASTA, 'fonte')).filter(f => f.endsWith('.json')).sort();
if (arquivos.length !== 3) {
  console.error('RECUSADO: esperava as 3 gravações de 31/10 em fonte/, achei', arquivos.length);
  process.exit(1);
}

const inteiras = [], compactas = [], saida = [];
let divergiu = 0;
for (const f of arquivos) {
  const id = f.replace(/\.json$/, '');
  const linhas = JSON.parse(readFileSync(join(PASTA, 'fonte', f), 'utf8'));
  const comp = compactar(linhas);
  const a = processarGravacao(id, linhas), b = processarGravacao(id, comp);
  const pa = montarPaginaVolta(amostrasDasPartes(linhas)), pb = montarPaginaVolta(amostrasDasPartes(comp));
  const iguais = JSON.stringify(a) === JSON.stringify(b) && JSON.stringify(pa) === JSON.stringify(pb);
  console.log(`${iguais ? 'igual   ' : 'DIVERGIU'} ${id}: ${a.pacote?.voltas?.length ?? 0} voltas · página da volta ${pa.voltas.length} voltas`);
  if (!iguais) divergiu++;
  inteiras.push(a.pacote); compactas.push(b.pacote);
  saida.push({ id, comp });
}
const diaIgual = JSON.stringify(resumoDoDia(inteiras)) === JSON.stringify(resumoDoDia(compactas));
console.log(`${diaIgual ? 'igual   ' : 'DIVERGIU'} resumo do dia (melhor, ideal, onde perdeu)`);
if (divergiu || !diaIgual) {
  console.error(`\nRECUSADO: a cópia compacta muda o resultado (${divergiu} gravação(ões)${diaIgual ? '' : ' + resumo do dia'}). Nada gravado.`);
  process.exit(1);
}

mkdirSync(DESTINO, { recursive: true });
let total = 0;
for (const { id, comp } of saida) {
  const gz = gzipSync(Buffer.from(JSON.stringify(comp)), { level: 9 });   // cabeçalho gzip sem data → mesmo byte sempre
  writeFileSync(join(DESTINO, `${id}.json.gz`), gz);
  total += gz.length;
  console.log(`gravado ${id}.json.gz  ${(gz.length / 1024).toFixed(0)} KB`);
}
writeFileSync(join(DESTINO, 'numeros.json'), readFileSync(join(PASTA, 'numeros.json')));
console.log(`gravado numeros.json (régua da análise de 31/10)\nTOTAL ${(total / 1024 / 1024).toFixed(2)} MB em ${DESTINO}`);
