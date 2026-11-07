// ═══════════════════════════════════════════════════════════
// Trava: o CELULAR SÓ TRANSMITE (sensor e GPS do celular desligados)
// ═══════════════════════════════════════════════════════════
// Decisão do Flávio 01/11/2026 (painel p1fast-proximo-passo-desempenho-1304):
//   "mantém os dados no máximo, mas só do RaceBox. não usamos os dados de
//    acelerômetro nem de GPS do celular. ele serve somente para transmitir."
//
// O que esta trava garante, lendo o código Swift como texto (a lista do que
// olhar sai da ÁRVORE de ios/p1fast-ios/Sources, não de nomes digitados aqui):
//   A. a chave única CapturaDoCelular existe e o plano vigente é soTransmite
//      (nada liga no stint, nada do sensor guardado sobe);
//   B. StintCaptureCoordinator.start consulta a chave ANTES de montar qualquer
//      peça Live* (gravador, Kalman, detector, envelope);
//   C. LiveTelemetryRecorder.start consulta a chave ANTES de ligar IMU/GPS — e
//      startImu/startGps só são chamados de dentro do start();
//   D. nenhuma tela/arquivo do app liga sensor por conta própria: chamada de
//      CoreMotion/CoreLocation só no LiveTelemetryRecorder (atrás da chave ou de
//      `running`) e no OrientationGate (exceção nomeada: lê a gravidade só para
//      girar a tela, não grava nem envia nada);
//   E. o app não chama TelemetryUploader direto: o envio passa pela chave
//      (CapturaDoCelular.subirSensorGuardado).
//
// CONTROLE (régua provada com dois lados): as mesmas regras rodam contra o
// código de ANTES da decisão (commit 2259ad023, via git show) e TÊM de
// reprovar em A, B, C e E. Se o controle passar, a régua está cega → REPROVA.
//
// Roda com: npm run smoke:celular-so-transmite   (e dentro de npm run smoke)

import { readFile, readdir, stat } from 'node:fs/promises';
import { execFileSync } from 'node:child_process';
import { join, relative, basename } from 'node:path';
import { fileURLToPath } from 'node:url';

const RAIZ = join(fileURLToPath(new URL('.', import.meta.url)), '..');
const APP = 'ios/p1fast-ios/Sources';
const CHAVE = 'ios/p1fast-core/Sources/P1FastCore/CapturaDoCelular.swift';
const COORD = `${APP}/Telemetry/StintCaptureCoordinator.swift`;
const REC = `${APP}/Telemetry/LiveTelemetryRecorder.swift`;
const SYNC = `${APP}/Sync/SyncCoordinator.swift`;
const COMMIT_ANTES = '2259ad023';

// Chamadas que LIGAM sensor ou GPS do celular.
const SENSOR_RE = /\b(startDeviceMotionUpdates|startAccelerometerUpdates|startGyroUpdates|startMagnetometerUpdates|startUpdatingLocation|startMonitoringSignificantLocationChanges|startRelativeAltitudeUpdates|startAbsoluteAltitudeUpdates|requestLocation)\s*\(/;
// Exceção nomeada: gravidade só para girar a tela (não grava, não envia).
const EXCECAO_ORIENTACAO = `${APP}/App/OrientationGate.swift`;
const GUARDA = 'guard CapturaDoCelular.vigente.ligaSensorNoStint else';

// ── Fontes: disco (código atual) ou git show (controle) ──
const fonteDisco = {
  nome: 'código atual',
  async ler(p) { return readFile(join(RAIZ, p), 'utf8'); },
  async listar(dir) {
    const out = [];
    async function andar(d) {
      for (const e of await readdir(join(RAIZ, d), { withFileTypes: true })) {
        const p = `${d}/${e.name}`;
        if (e.isDirectory()) await andar(p);
        else if (e.name.endsWith('.swift')) out.push(p);
      }
    }
    await andar(dir);
    return out;
  },
};
function git(args) {
  return execFileSync('git', args, { cwd: RAIZ, encoding: 'utf8', maxBuffer: 64 * 1024 * 1024, stdio: ['ignore', 'pipe', 'ignore'] });
}
const fonteAntes = {
  nome: `código de antes (${COMMIT_ANTES})`,
  async ler(p) { return git(['show', `${COMMIT_ANTES}:${p}`]); },
  async listar(dir) {
    return git(['ls-tree', '-r', '--name-only', COMMIT_ANTES, '--', dir])
      .split('\n').filter((l) => l.endsWith('.swift'));
  },
};

// ── Utilitários de leitura do Swift ──
/** Linhas sem comentário de linha (// …) — comentário não liga sensor. */
function semComentario(txt) {
  return txt.split('\n').map((l) => {
    const i = l.indexOf('//');
    return i >= 0 ? l.slice(0, i) : l;
  }).join('\n');
}
/** Corpo de `func <nome>(` (do `{` de abertura até o `}` que fecha). */
function corpoDaFuncao(txt, nome) {
  const m = new RegExp(`func\\s+${nome}\\s*\\(`).exec(txt);
  if (!m) return null;
  let i = txt.indexOf('{', m.index);
  if (i < 0) return null;
  let prof = 0;
  for (let j = i; j < txt.length; j++) {
    if (txt[j] === '{') prof++;
    else if (txt[j] === '}') { prof--; if (prof === 0) return { inicio: i, texto: txt.slice(i, j + 1) }; }
  }
  return null;
}
function linhaDe(txt, idx) { return txt.slice(0, idx).split('\n').length; }

// ── As regras (cada uma devolve a lista de problemas; vazia = ok) ──
const REGRAS = {
  async 'A-chave-vigente-so-transmite'(f) {
    let txt;
    try { txt = semComentario(await f.ler(CHAVE)); } catch { return [`${CHAVE} não existe`]; }
    const p = [];
    if (!/static\s+let\s+vigente\s*:\s*Plano\s*=\s*soTransmite\b/.test(txt)) p.push('vigente não é soTransmite');
    const m = /static\s+let\s+soTransmite\s*=\s*Plano\(([^)]*)\)/.exec(txt);
    if (!m) p.push('soTransmite não encontrado');
    else {
      if (!/ligaSensorNoStint\s*:\s*false/.test(m[1])) p.push('soTransmite liga o sensor no stint');
      if (!/sobeSensorGuardado\s*:\s*false/.test(m[1])) p.push('soTransmite sobe o sensor guardado');
    }
    return p;
  },

  async 'B-stint-consulta-a-chave-antes-de-montar'(f) {
    const txt = semComentario(await f.ler(COORD));
    const c = corpoDaFuncao(txt, 'start');
    if (!c) return ['func start não encontrada no StintCaptureCoordinator'];
    const g = c.texto.indexOf(GUARDA);
    // Peças montadas: derivadas do próprio corpo (toda instância Live*(...)).
    const pecas = [...c.texto.matchAll(/\b(Live[A-Z]\w*)\s*\(/g)];
    const p = [];
    if (pecas.length === 0) p.push('nenhuma peça Live* encontrada no start (régua cega?)');
    if (!pecas.some((m) => m[1] === 'LiveTelemetryRecorder')) p.push('LiveTelemetryRecorder( não aparece no start (régua cega?)');
    if (g < 0) return [...p, 'start não consulta CapturaDoCelular antes de montar'];
    const fimDoGuard = c.texto.indexOf('}', g);
    if (!/\breturn\b/.test(c.texto.slice(g, fimDoGuard))) p.push('o guard da chave não retorna');
    for (const m of pecas) {
      if (m.index < g) p.push(`${m[1]}( montado ANTES da chave (linha ${linhaDe(txt, c.inicio + m.index)})`);
    }
    return p;
  },

  async 'C-gravador-consulta-a-chave-antes-de-ligar'(f) {
    const txt = semComentario(await f.ler(REC));
    const c = corpoDaFuncao(txt, 'start');
    if (!c) return ['func start não encontrada no LiveTelemetryRecorder'];
    const g = c.texto.indexOf(GUARDA);
    // O que o start liga: toda chamada start<Algo>( dentro do corpo.
    const ligar = [...c.texto.matchAll(/\b(start[A-Z]\w*)\s*\(/g)];
    const p = [];
    if (ligar.length === 0) p.push('start não chama startImu/startGps (régua cega?)');
    if (g < 0) return [...p, 'start não consulta CapturaDoCelular antes de ligar o sensor'];
    for (const m of ligar) {
      if (m.index < g) p.push(`${m[1]}( chamado ANTES da chave (linha ${linhaDe(txt, c.inicio + m.index)})`);
    }
    // startImu/startGps só podem ser chamados de dentro do start().
    for (const nome of new Set(ligar.map((m) => m[1]))) {
      const total = [...txt.matchAll(new RegExp(`\\b${nome}\\s*\\(`, 'g'))]
        .filter((m) => !/func\s+$/.test(txt.slice(Math.max(0, m.index - 8), m.index))).length;
      const dentro = ligar.filter((m) => m[1] === nome).length;
      if (total !== dentro) p.push(`${nome}( também é chamado fora do start()`);
    }
    return p;
  },

  async 'D-sensor-so-no-gravador-e-na-orientacao'(f) {
    const arquivos = await f.listar(APP);
    const p = [];
    if (arquivos.length < 10) p.push(`só ${arquivos.length} arquivos .swift em ${APP} (régua cega?)`);
    let achouNoGravador = false;
    for (const arq of arquivos) {
      const txt = semComentario(await f.ler(arq));
      const linhas = txt.split('\n');
      linhas.forEach((l, i) => {
        if (!SENSOR_RE.test(l)) return;
        if (arq === EXCECAO_ORIENTACAO) return;
        if (arq === REC) {
          achouNoGravador = true;
          // Dentro de startImu/startGps (só chamados do start, após a chave — regra C)
          // ou logo depois de uma checagem de `running`.
          const antes = txt.split('\n').slice(0, i + 1).join('\n');
          const ultimaFunc = [...antes.matchAll(/func\s+(\w+)/g)].pop();
          const nomeFunc = ultimaFunc ? ultimaFunc[1] : '';
          const perto = linhas.slice(Math.max(0, i - 4), i + 1).join('\n');
          if (['startImu', 'startGps'].includes(nomeFunc) || /\brunning\b/.test(perto)) return;
          p.push(`${arq}:${i + 1} liga sensor fora de startImu/startGps sem checar running`);
          return;
        }
        p.push(`${arq}:${i + 1} liga sensor/GPS do celular (${l.trim().slice(0, 60)})`);
      });
    }
    if (!achouNoGravador) p.push('nenhuma chamada de sensor no LiveTelemetryRecorder (régua cega?)');
    // A exceção nomeada não pode gravar nem enviar.
    try {
      const o = semComentario(await f.ler(EXCECAO_ORIENTACAO));
      if (/\b(DatabaseQueue|insert|Publisher|transport|Supabase|channel)\b/.test(o)) p.push('OrientationGate passou a gravar/enviar (perdeu a exceção)');
    } catch { /* sem OrientationGate = sem exceção */ }
    return p;
  },

  async 'E-envio-passa-pela-chave'(f) {
    const arquivos = await f.listar(APP);
    const p = [];
    for (const arq of arquivos) {
      const txt = semComentario(await f.ler(arq));
      txt.split('\n').forEach((l, i) => {
        if (/\bTelemetryUploader\s*\./.test(l)) p.push(`${arq}:${i + 1} chama TelemetryUploader direto`);
      });
    }
    let sync = '';
    try { sync = semComentario(await f.ler(SYNC)); } catch { p.push(`${SYNC} não existe`); }
    if (sync && !/CapturaDoCelular\.subirSensorGuardado\s*\(/.test(sync)) p.push('SyncCoordinator não envia pela chave CapturaDoCelular');
    return p;
  },
};

// ── Execução ──
let ok = 0, fail = 0;
async function rodar(fonte) {
  const r = {};
  for (const [nome, regra] of Object.entries(REGRAS)) {
    try { r[nome] = await regra(fonte); }
    catch (e) { r[nome] = [`erro ao ler: ${e.message.split('\n')[0]}`]; }
  }
  return r;
}

console.log('— Trava: celular só transmite —');
const atual = await rodar(fonteDisco);
for (const [nome, probs] of Object.entries(atual)) {
  if (probs.length === 0) { console.log('✓', nome); ok++; }
  else { console.log('✗', nome, '—', probs.join(' | ')); fail++; }
}

console.log(`— Controle: as mesmas regras no ${fonteAntes.nome} TÊM de reprovar em A, B, C e E —`);
let antes;
try { antes = await rodar(fonteAntes); }
catch (e) { antes = null; console.log('✗ controle — não consegui ler o commit de antes:', e.message.split('\n')[0]); fail++; }
if (antes) {
  for (const nome of Object.keys(REGRAS)) {
    const deveReprovar = !nome.startsWith('D-'); // D é igual antes e depois (o sensor já ficava só no gravador)
    const reprovou = antes[nome].length > 0;
    if (!deveReprovar) { console.log('·', nome, `(controle: ${reprovou ? 'reprova' : 'passa'} — não exigido)`); continue; }
    if (reprovou) { console.log('✓ controle', nome, 'reprova no código de antes —', antes[nome][0]); ok++; }
    else { console.log('✗ controle', nome, 'PASSOU no código de antes — régua cega'); fail++; }
  }
}

// Sabotagem: o código atual com UMA peça estragada de propósito — a regra
// correspondente TEM de reprovar (prova que A e D não são verde por cegueira).
const TELA_FALSA = `${APP}/Views/TelaFalsaQueLigaGps.swift`;
const SABOTAGENS = [
  {
    regra: 'A-chave-vigente-so-transmite',
    como: 'vigente = sensorLigado',
    fonte: { ...fonteDisco, async ler(p) {
      const t = await fonteDisco.ler(p);
      return p === CHAVE ? t.replace(/(static\s+let\s+vigente\s*:\s*Plano\s*=\s*)soTransmite/, '$1sensorLigado') : t;
    } },
  },
  {
    regra: 'D-sensor-so-no-gravador-e-na-orientacao',
    como: 'tela nova chamando startUpdatingLocation()',
    fonte: {
      ...fonteDisco,
      async listar(d) { return [...await fonteDisco.listar(d), TELA_FALSA]; },
      async ler(p) { return p === TELA_FALSA ? 'final class X { let l = CLLocationManager()\n func a() { l.startUpdatingLocation() } }' : fonteDisco.ler(p); },
    },
  },
];
console.log('— Sabotagem: código atual com uma peça estragada TEM de reprovar —');
for (const s of SABOTAGENS) {
  let probs;
  try { probs = await REGRAS[s.regra](s.fonte); } catch (e) { probs = [`erro: ${e.message}`]; }
  if (probs.length > 0) { console.log('✓ sabotagem', s.regra, `(${s.como}) reprova —`, probs[0]); ok++; }
  else { console.log('✗ sabotagem', s.regra, `(${s.como}) PASSOU — régua cega`); fail++; }
}

console.log(`\n${ok} ok, ${fail} falha`);
process.exit(fail ? 1 : 0);
