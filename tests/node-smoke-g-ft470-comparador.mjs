// node-smoke-g-ft470-comparador.mjs — CATRACA do comparador do G da FT470 × RaceBox (pedido do Flávio, 27/11/2026 ~19h45: «Então vamos
// também fazer em paralelo, nós já temos o da RaceBox, vamos fazer da FT e vamos entender como é que está a qualidade dos dados, como é que
// melhora para a gente»). Testes no carro: segunda 07/12/2026.
//
// A régua sai da FONTE: o movimento do carro é o G REAL do RaceBox de 31/10 (tools/simular-g-ft470.mjs) e a resposta de cada cenário
// (atraso, escala, sinal, eixos, taxa) é decidida pela simulação — o comparador não a vê. O formato do arquivo é travado por uma linha
// REAL do gravador C# (prova de ponta a ponta de 27/11: quadros 0x606 → Ft450CanLiveReader → SessionRecorder.GFt → FileSessionStore);
// o lado C# é travado por Ft470GParaleloTests (GP_09/GP_11). Controles: o que DEVE faltar (FT só ruído, sem FT, sem RaceBox, sobreposição
// curta) tem de REPROVAR; cópias sabotadas do comparador têm de reprovar nesta catraca.
import { readFileSync, writeFileSync, mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { pathToFileURL, fileURLToPath } from 'node:url';
import { spawnSync } from 'node:child_process';
import * as C from '../tools/comparar-g-ft470-racebox.mjs';
import { sessaoSimulada, emJsonl } from '../tools/simular-g-ft470.mjs';

let ok = 0, fail = 0;
const t = (nome, cond, extra) => { if (cond) { ok++; console.log('  ok ', nome); } else { fail++; console.log('  FAIL', nome, extra !== undefined ? JSON.stringify(extra) : ''); } };
const perto = (v, alvo, tol) => typeof v === 'number' && Math.abs(v - alvo) <= tol;
const TMP = mkdtempSync(join(tmpdir(), 'g-ft470-'));
const FERRAMENTA = fileURLToPath(new URL('../tools/comparar-g-ft470-racebox.mjs', import.meta.url));
const laudoDe = (op, mod = C) => mod.comparar(mod.lerRegistros(emJsonl(sessaoSimulada(op).registros)));

// ── 0. o formato do arquivo (linha REAL do gravador C#) ──
console.log('0. formato da gravação do notebook');
{
  const LINHA_REAL = '{"SessaoId":"sessao-2026-11-30T00-53-20-040","Seq":7,"Tipo":"gft","TWall":1796000000200,"TMono":1200,"Dados":{"n":20,"descartadas":0,"semHora":0,"l":[[-95,"606",17,-17,3,-2],[-90,"606",8,-14,3,-2],[-85,"606",8,-14,3,-2],[-80,"606",3,-11,3,-2],[-75,"606",3,-11,3,-2],[-70,"606",6,-15,4,-2],[-65,"606",6,-15,4,-2],[-60,"606",10,-12,3,-2],[-55,"606",10,-12,3,-2],[-50,"606",11,-12,2,-2],[-45,"606",11,-12,2,-2],[-40,"606",7,-14,4,-2],[-35,"606",7,-14,4,-2],[-30,"606",5,-5,3,-2],[-25,"606",5,-5,3,-2],[-20,"606",11,-13,3,-2],[-15,"606",11,-13,3,-2],[-10,"606",12,-7,3,-2],[-5,"606",12,-7,3,-2],[0,"606",7,-4,3,-2]]},"RawHex":null}';
  const GPS_REAL = '{"SessaoId":"sessao-2026-11-30T00-53-20-040","Seq":5,"Tipo":"gps","TWall":1796000000120,"TMono":1160,"Dados":{"lat":-15.7749389,"lon":-47.8991097,"kmh":128.7072,"fix":3,"gLong":0.041,"gLat":0.013,"zeroOk":true},"RawHex":null}';
  const regs = C.lerRegistros(GPS_REAL + '\n' + LINHA_REAL + '\n{"Tipo":"gft","TMo');   // última linha cortada (queda no meio da escrita)
  t('lê o .jsonl do gravador e ignora a linha cortada', regs.length === 2 && regs[1].Tipo === 'gft' && regs[1].TMono === 1200);
  const S = C.seriesDaGravacao(regs);
  const s = S.ft['606'];
  t('leitura na linha do tempo = TMono do lote + dt', s && s.t.length === 20 && s.t[0] === 1105 && s.t[19] === 1200, s && s.t.slice(0, 3));
  t('os 4 canais crus na ordem [long, lat, incF, incL]', s && s.long[0] === 17 && s.lat[0] === -17 && s.incF[5] === 4 && s.incL[19] === -2);
  t('base mono (os dois têm TMono) e RaceBox posto pela hora do fix', S.base === 'mono' && S.racebox.t[0] === 1160);
  const partes = JSON.stringify([{ parte: 0, total: 2, sessao_meta: {} }, { parte: 1, amostras: JSON.stringify([JSON.parse(GPS_REAL), JSON.parse(LINHA_REAL)]) }]);
  t('lê também o formato das partes do sessao_dumps', C.lerRegistros(partes).filter((r) => r.Tipo === 'gft').length === 1);
}

// ── 1. o caso de 07/12: broadcast legado com «Intervalo de envio» 0,005 s, sensor a 100/s, lateral montada invertida ──
console.log('1. FT «606» a 200 quadros/s, sensor a 100/s, atraso 60 ms, ×100, lateral invertida');
const L1 = laudoDe({});
const F1 = L1.fontes['606'];
{
  t('COMPARÁVEL', L1.veredito === 'COMPARÁVEL', L1.motivos);
  t('200 quadros por segundo', perto(F1.quadrosPorS, 200, 3), F1.quadrosPorS);
  t('mas só ~100 valores NOVOS por segundo (metade repete)', F1.novosPorS >= 95 && F1.novosPorS <= 101, F1.novosPorS);
  t('longitudinal do RaceBox ← longitudinal da FT, casa, mesmo sinal', F1.eixos.long.canalFt === 'long' && F1.eixos.long.veredito === 'casa' && F1.eixos.long.sinal === 'mesmo sinal');
  t('lateral do RaceBox ← lateral da FT, casa, INVERTIDO', F1.eixos.lat.canalFt === 'lat' && F1.eixos.lat.veredito === 'casa' && F1.eixos.lat.sinal === 'invertido');
  t('as inclinações não são escolhidas como G', !['incF', 'incL'].includes(F1.eixos.long.canalFt) && !['incF', 'incL'].includes(F1.eixos.lat.canalFt));
  t('escala medida ~100 unidades por G e bate com o Guia', perto(Math.abs(F1.eixos.long.unidadesPorG), 100, 3) && perto(Math.abs(F1.eixos.lat.unidadesPorG), 100, 3) && F1.eixos.long.bateComOGuia, [F1.eixos.long.unidadesPorG, F1.eixos.lat.unidadesPorG]);
  t('zero da caixa medido (6 e −4 unidades = 0,06 e 0,04 G)', perto(F1.eixos.long.zeroDaFtG, 0.06, 0.01) && perto(F1.eixos.lat.zeroDaFtG, 0.04, 0.01), [F1.eixos.long.zeroDaFtG, F1.eixos.lat.zeroDaFtG]);
  t('atraso 60 ms nos dois eixos (±10)', perto(F1.eixos.long.atrasoMs, 60, 10) && perto(F1.eixos.lat.atrasoMs, 60, 10), [F1.eixos.long.atrasoMs, F1.eixos.lat.atrasoMs]);
  t('diferença típica ≈ o ruído posto (0,03 G)', F1.eixos.long.concordanciaG < 0.045 && F1.eixos.lat.concordanciaG < 0.045, [F1.eixos.long.concordanciaG, F1.eixos.lat.concordanciaG]);
  t('tremida da FT maior que a do RaceBox (ruído de 0,03 G a mais)', F1.eixos.long.tremidaG > L1.racebox.tremidaG.long && F1.eixos.long.tremidaG < 0.06, [F1.eixos.long.tremidaG, L1.racebox.tremidaG.long]);
  t('frenagem mais forte e maior lateral iguais às do RaceBox (±0,05 G)', perto(F1.eixos.long.picosG.frenagem, L1.racebox.picosG.frenagem, 0.05) && perto(F1.eixos.lat.picosG.lateral, L1.racebox.picosG.lateral, 0.05));
  t('RaceBox a 25 por segundo', perto(L1.racebox.quadrosPorS, 25, 1));
  const txt = C.textoDoLaudo(L1);
  t('laudo em texto diz quadros, novos, invertido, ×100 e atraso', /200 quadros\/s · 100 valores novos\/s/.test(txt) && /invertido/.test(txt) && /bate com o ×100 do Guia/.test(txt) && /atraso 60 ms \(a FT mostra depois do RaceBox\)/.test(txt), txt);
}

// ── 2. o atraso medido é o atraso posto ──
console.log('2. atraso');
for (const a of [0, 150, -40]) {
  const L = laudoDe({ atrasoMs: a });
  const e = L.fontes['606']?.eixos;
  t(`atraso posto ${a} ms → medido ${e?.long.atrasoMs} / ${e?.lat.atrasoMs} (±10)`, perto(e?.long.atrasoMs, a, 10) && perto(e?.lat.atrasoMs, a, 10));
  if (a < 0) t('FT antes do RaceBox aparece como «ANTES» no texto', /a FT mostra ANTES do RaceBox/.test(C.textoDoLaudo(L)));
}

// ── 3. eixos trocados (caixa girada 90°) ──
console.log('3. eixos trocados');
{
  const L = laudoDe({ eixos: { long: ['lat', +1], lat: ['long', +1] } });
  const F = L.fontes['606'];
  t('longitudinal do RaceBox ← LATERAL da FT e vice-versa', F.eixos.long.canalFt === 'lat' && F.eixos.lat.canalFt === 'long' && F.eixos.long.veredito === 'casa');
  t('avisa «eixos TROCADOS»', F.eixosTrocados === true && /TROCADOS/.test(C.textoDoLaudo(L)));
  t('controle: no caso normal não avisa', F1.eixosTrocados === false && !/TROCADOS/.test(C.textoDoLaudo(L1)));
}

// ── 4. o que DEVE faltar: REPROVA com motivo, sem número inventado ──
console.log('4. controles que reprovam');
{
  const L = laudoDe({ soRuido: true });
  const F = L.fontes['606'];
  t('FT que não mede o carro (só ruído) → REPROVA', L.veredito === 'REPROVA' && L.motivos.some((m) => /nenhum canal da FT acompanha/.test(m)), L.motivos);
  t('… e não inventa atraso nem escala', F.eixos.long.veredito === 'não casa' && F.eixos.long.atrasoMs === undefined && F.eixos.long.unidadesPorG === undefined);
  const S = laudoDe({ semFt: true });
  t('sem leitura da FT → REPROVA «sem leitura da FT»', S.veredito === 'REPROVA' && S.motivos.some((m) => /sem leitura da FT/.test(m)));
  const soFt = C.comparar(C.lerRegistros(emJsonl(sessaoSimulada({}).registros.filter((r) => r.Tipo === 'gft'))));
  t('sem G do RaceBox → REPROVA «sem G do RaceBox»', soFt.veredito === 'REPROVA' && soFt.motivos.some((m) => /sem G do RaceBox/.test(m)));
  const curta = laudoDe({ segundos: 8 });
  t('sobreposição curta (8 s) → REPROVA com o motivo', curta.veredito === 'REPROVA' && curta.fontes['606'].motivos.some((m) => /sobreposição/.test(m)));
}

// ── 5. tempo real (só long/lat) e as duas fontes juntas ──
console.log('5. fonte «tr» e as duas juntas');
{
  const L = laudoDe({ fonte: 'tr', hzQuadros: 100 });
  const F = L.fontes.tr;
  t('só a fonte «tr»', Object.keys(L.fontes).join() === 'tr');
  t('100 quadros/s e ~100 novos/s', perto(F.quadrosPorS, 100, 3) && F.novosPorS >= 95 && F.novosPorS <= 101, [F.quadrosPorS, F.novosPorS]);
  t('casa, ×100, atraso 60', F.eixos.long.veredito === 'casa' && perto(Math.abs(F.eixos.lat.unidadesPorG), 100, 3) && perto(F.eixos.lat.atrasoMs, 60, 10));
  const A = laudoDe({ fonte: 'ambas' });
  t('as duas fontes julgadas em separado', A.fontes['606']?.eixos.long.veredito === 'casa' && A.fontes.tr?.eixos.long.veredito === 'casa' && perto(A.fontes.tr.quadrosPorS, 100, 3) && perto(A.fontes['606'].quadrosPorS, 200, 3));
}

// ── 6. chegada do RaceBox com tremor e rajada, e gravação sem TMono ──
console.log('6. linha do tempo');
{
  const L = laudoDe({ jitterBleMs: 30, rajadaBle: true });
  t('Bluetooth com tremor de 30 ms e rajadas de 2: atraso segue 60 (±15)', perto(L.fontes['606'].eixos.long.atrasoMs, 60, 15) && perto(L.fontes['606'].eixos.lat.atrasoMs, 60, 15), [L.fontes['606'].eixos.long.atrasoMs, L.fontes['606'].eixos.lat.atrasoMs]);
  const W = laudoDe({ comMono: false });
  t('sem TMono: base «wall» (hora do GPS)', W.base === 'wall');
  t('… e o atraso passa a incluir os 40 ms do Bluetooth (≈100)', perto(W.fontes['606'].eixos.long.atrasoMs, 100, 15), W.fontes['606'].eixos.long.atrasoMs);
}

// ── 7. escala diferente da do Guia ──
console.log('7. escala');
{
  const L = laudoDe({ escala: 1000 });
  const e = L.fontes['606'].eixos.long;
  t('×1000 na rede → mede ~1000 por G e diz que NÃO bate com o Guia', perto(Math.abs(e.unidadesPorG), 1000, 30) && e.bateComOGuia === false && /NÃO bate com o ×100 do Guia/.test(C.textoDoLaudo(L)), e.unidadesPorG);
}

// ── 8. linha de comando ──
console.log('8. linha de comando');
{
  const bom = join(TMP, 'sessao.jsonl'), sem = join(TMP, 'sem-ft.jsonl');
  writeFileSync(bom, emJsonl(sessaoSimulada({ segundos: 60 }).registros));
  writeFileSync(sem, emJsonl(sessaoSimulada({ segundos: 60, semFt: true }).registros));
  const r0 = spawnSync(process.execPath, [FERRAMENTA, bom], { encoding: 'utf8' });
  t('comparável → saída 0 e laudo no terminal', r0.status === 0 && /COMPARÁVEL/.test(r0.stdout), r0.stderr);
  const r1 = spawnSync(process.execPath, [FERRAMENTA, sem], { encoding: 'utf8' });
  t('sem FT → saída 1 e o motivo', r1.status === 1 && /sem leitura da FT/.test(r1.stdout));
  const rj = spawnSync(process.execPath, [FERRAMENTA, bom, '--json'], { encoding: 'utf8' });
  let j = null; try { j = JSON.parse(rj.stdout); } catch {}
  t('--json devolve o laudo inteiro', j && j.veredito === 'COMPARÁVEL' && j.fontes['606']);
  const r2 = spawnSync(process.execPath, [FERRAMENTA], { encoding: 'utf8' });
  t('sem arquivo → saída 2 (uso)', r2.status === 2);
  const fx = fileURLToPath(new URL('../web/command-box/fixtures/volta-sozinha-2026-10-31/sessao-2026-10-31T14-19-34-408.json.gz', import.meta.url));
  const r3 = spawnSync(process.execPath, [FERRAMENTA, fx], { encoding: 'utf8' });
  t('gravação REAL de 31/10 (.json.gz, sem FT) → lê o RaceBox e REPROVA por falta da FT', r3.status === 1 && /RaceBox: 21026 pontos/.test(r3.stdout) && /sem leitura da FT/.test(r3.stdout), r3.stdout.slice(0, 300));
}

// ── 9. cópias sabotadas do comparador têm de reprovar ──
console.log('9. sabotagens do comparador');
{
  const FONTE = readFileSync(FERRAMENTA, 'utf8');
  let nMut = 0;
  const mutante = async (de, para) => {
    if (!FONTE.includes(de)) throw new Error('sabotagem sem efeito: ' + de);
    const p = join(TMP, `mut-${++nMut}.mjs`);
    writeFileSync(p, FONTE.replace(de, para));
    return import(pathToFileURL(p).href);
  };
  const M1 = await mutante('return { atrasoMs: Math.round(kf * passo * 10) / 10,', 'return { atrasoMs: -Math.round(kf * passo * 10) / 10,');
  t('sabotagem: atraso com o sinal trocado → a régua do atraso reprova', !perto(laudoDe({}, M1).fontes['606'].eixos.long.atrasoMs, 60, 10));
  const M2 = await mutante('const novo = i === 0 || canais.some((c) => c[i] !== c[i - 1]);', 'const novo = true;');
  t('sabotagem: «novo» conta todo quadro → a régua dos 100 novos/s reprova', !(laudoDe({}, M2).fontes['606'].novosPorS <= 101));
  const M3 = await mutante('export const CASA_MIN = 0.7;', 'export const CASA_MIN = 0;');
  t('sabotagem: qualquer correlação «casa» → a FT só-ruído deixa de reprovar (a régua pega)', laudoDe({ soRuido: true }, M3).veredito !== 'REPROVA');
  const M4 = await mutante("const base = gps.length && gft.length && gps.every((r) => r.TMono != null) && gft.every((r) => r.TMono != null) ? 'mono' : 'wall';", "const base = 'wall';");
  t('sabotagem: ignora o relógio do notebook → o atraso vira o da hora do GPS (a régua pega)', !perto(laudoDe({}, M4).fontes['606'].eixos.long.atrasoMs, 60, 10));
}

rmSync(TMP, { recursive: true, force: true });
console.log(`\nRESULTADO: ${ok} ok, ${fail} falha${fail === 1 ? '' : 's'}`);
process.exit(fail ? 1 : 0);
