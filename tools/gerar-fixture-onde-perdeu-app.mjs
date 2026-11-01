// gerar-fixture-onde-perdeu-app.mjs — fixture do APP para o "onde perdeu tempo" (31/10/2026, item 1 do plano, 2ª etapa).
// RÉGUA NASCE DA FONTE: as 5 voltas de 31/10 com o tempos_por_parcial EXATO que a nuvem grava (cérebro
// web/command-box/cerebro/volta-sozinha.js, versão volta-sozinha/2, rodado sobre as 3 gravações reais) + a régua da
// análise (numeros.json), copiada sem mexer. Nada digitado à mão. O smoke Swift (P1FastSmoke, ONDE-PERDEU-01 e
// PULLEX-18/19) lê este arquivo pelo lerRepo.
// O cérebro mora na branch da nuvem (claude/onde-perdeu-nuvem-20261031); por isso o caminho vem de fora:
//   P1_NUVEM=<worktree da branch da nuvem> node tools/gerar-fixture-onde-perdeu-app.mjs
// (sem P1_NUVEM: ../volta-sozinha ao lado desta worktree). Recusa gerar se o cérebro tiver mudança sem commit.
import { readFileSync, readdirSync, writeFileSync, mkdirSync, existsSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import { createHash } from 'node:crypto';
import { execFileSync } from 'node:child_process';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { dirname, join, resolve } from 'node:path';

const AQUI = dirname(fileURLToPath(import.meta.url));
const RAIZ = resolve(AQUI, '..');
const NUVEM = resolve(process.env.P1_NUVEM || join(RAIZ, '../volta-sozinha'));
const CEREBRO = join(NUVEM, 'web/command-box/cerebro/volta-sozinha.js');
const FIX = join(NUVEM, 'web/command-box/fixtures/volta-sozinha-2026-10-31');
const SAIDA = join(RAIZ, 'ios/p1fast-core/fixtures/onde-perdeu-2026-10-31.json');

const falha = m => { console.error('RECUSADO: ' + m); process.exit(1); };
if (!existsSync(CEREBRO)) falha(`cérebro não encontrado em ${CEREBRO}`);
const git = (...a) => execFileSync('git', ['-C', NUVEM, ...a], { encoding: 'utf8' }).trim();
const sujo = git('status', '--porcelain', '--', 'web/command-box/cerebro', 'web/command-box/fixtures/volta-sozinha-2026-10-31');
if (sujo) falha('cérebro/fixture da nuvem com mudança sem commit:\n' + sujo);
const commit = git('rev-parse', '--short=9', 'HEAD');
const branch = git('rev-parse', '--abbrev-ref', 'HEAD');

const C = await import(pathToFileURL(CEREBRO).href);
if (C.VERSAO !== 'volta-sozinha/2') falha(`versão do cérebro ${C.VERSAO} (esperava volta-sozinha/2)`);

const N = JSON.parse(readFileSync(join(FIX, 'numeros.json'), 'utf8'));
const arquivos = readdirSync(FIX).filter(f => f.endsWith('.json.gz')).sort();
if (arquivos.length !== 3) falha(`esperava 3 gravações, achei ${arquivos.length}`);
const res = arquivos.map(f => C.processarGravacao(f.slice(0, -'.json.gz'.length), JSON.parse(gunzipSync(readFileSync(join(FIX, f))).toString('utf8'))));
if (!res.every(r => r.status === 'pronta')) falha('gravação não processou: ' + res.map(r => r.status).join());

// Estado FINAL na nuvem depois de reprocessar as 3 gravações (todas na mesma sessão do app, como em 31/10): cada
// volta leva o "onde perdeu" da sessão inteira (a reescrita deixa as da manhã iguais a esta conta).
const calc = C.ondePerdeuDaSessao(res.map(r => r.pacote));
const sessao = { id: 'sessao-app', time_id: 'time-app' };
const hora = ms => new Intl.DateTimeFormat('pt-BR', { timeZone: 'America/Sao_Paulo', hour: '2-digit', minute: '2-digit', second: '2-digit' }).format(new Date(ms));
const existentes = [];
const voltas = [];
for (const r of res) {
  const l = C.linhasDeVoltas({ gravacao: r.gravacao, pacote: r.pacote, sessao, existentes, calc });
  for (const linha of l.inserir) {
    const rot = N.voltas.find(v => v[1] === hora(Date.parse(linha.inicio_at)));
    if (!rot) falha(`volta das ${hora(Date.parse(linha.inicio_at))} sem rótulo na análise`);
    const { time_id, sessao_id, ...resto } = linha;
    voltas.push({ rotulo: rot[0], ...resto });
    existentes.push({ id: 'x' + existentes.length, numero: linha.numero, inicio_at: linha.inicio_at, tempos_por_parcial: linha.tempos_por_parcial });
  }
}
if (voltas.length !== N.voltas.length) falha(`voltas ${voltas.length} × análise ${N.voltas.length}`);

const sha = createHash('sha256').update(readFileSync(CEREBRO)).digest('hex').slice(0, 16);
const saida = {
  _leia: 'GERADO por tools/gerar-fixture-onde-perdeu-app.mjs — não editar à mão. voltas[].tempos_por_parcial = o que a nuvem grava; regua = numeros.json da análise de 31/10.',
  cerebro: { versao: C.VERSAO, branch, commit, sha256: sha },
  regua: N,
  voltas,
};
mkdirSync(dirname(SAIDA), { recursive: true });
writeFileSync(SAIDA, JSON.stringify(saida, null, 1) + '\n');
console.log(`fixture gravada: ${SAIDA}`);
console.log(`  cérebro ${C.VERSAO} @ ${branch} ${commit} (sha ${sha}); ${voltas.length} voltas: ${voltas.map(v => v.rotulo + '=' + v.numero).join(' ')}`);
console.log(`  sessão: ideal ${calc.sessaoResumo.idealS} melhor ${calc.sessaoResumo.melhorS} ganho ${calc.sessaoResumo.ganhoIdealS}`);
