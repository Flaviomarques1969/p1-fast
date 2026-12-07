#!/usr/bin/env node
// PROVA — a luz do freio do cockpit web sobe UMA de cada vez (07/12/2026), igual ao notebook (SubidaDeUmaLuz,
// windows/cockpit/P1Fast.Cockpit.Domain/ContagemFreio.cs; casos copiados de AuditoriaNoite0612Tests.cs).
// Controle: MODULO=<outro arquivo> roda a mesma prova contra outra peça (uma peça sem limite TEM de reprovar).
import { readFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const raiz = join(dirname(fileURLToPath(import.meta.url)), '..');
const modulo = process.env.MODULO ? resolve(process.env.MODULO) : join(raiz, 'web/cockpit/subida-de-uma-luz.js');
const { criarSubidaDeUmaLuz, PASSO_MIN_MS } = await import(pathToFileURL(modulo).href);
let falhas = 0;
const ok = (cond, msg) => { console.log(`${cond ? 'ok  ' : 'FAIL'} ${msg}`); if (!cond) falhas++; };

// 1. os mesmos 10 passos do teste do notebook (AuditoriaNoite0612Tests, linhas 77-87)
{
  const s = criarSubidaDeUmaLuz();
  ok(s.limitar(5, false, 0).lit === 1, 'SU_01 pediu 5 de uma vez: mostra 1');
  ok(s.limitar(6, false, 100).lit === 1, 'SU_02 100 ms depois: ainda 1');
  ok(s.limitar(6, false, 200).lit === 2, 'SU_03 200 ms: a 2ª');
  ok(s.limitar(9, false, 400).lit === 3, 'SU_04 400 ms: a 3ª');
  ok(s.limitar(2, false, 450).lit === 2, 'SU_05 descer: na hora');
  const p = s.limitar(9, true, 460);
  ok(p.flash === true && p.lit === 9, 'SU_06 o pisca do ponto passa na hora, inteiro');
  ok(s.limitar(0, false, 500).lit === 0, 'SU_07 apagar: na hora');
  ok(s.limitar(4, false, 100).lit === 1, 'SU_08 relógio voltou (replay em loop): recomeça de 1');
}
// 2. pedido de 9 luzes de uma vez, GPS em 3 ritmos: cada subida é +1 e nunca antes de PASSO_MIN_MS
for (const passo of [40, 100, 400]) {
  const s = criarSubidaDeUmaLuz();
  let ant = 0, tAnt = -Infinity, bom = true;
  for (let t = 0; t <= 5000; t += passo) {
    const { lit } = s.limitar(9, false, t);
    if (lit > ant) { if (lit !== ant + 1 || (ant > 0 && t - tAnt < PASSO_MIN_MS)) bom = false; tAnt = t; }
    ant = lit;
  }
  ok(bom && ant === 9, `SU_09 GPS a cada ${passo} ms: sobe de 1 em 1, intervalo >= ${PASSO_MIN_MS} ms, chega a 9`);
}
// 3. a tela usa a peça: TODA luz do freio do cockpit web passa pelo limite (régua lida da fonte, não de lista)
{
  const html = readFileSync(process.env.COCKPIT_HTML ? resolve(process.env.COCKPIT_HTML) : join(raiz, 'web/cockpit/cockpit-volta-real.html'), 'utf8');
  ok(/import \{ criarSubidaDeUmaLuz \} from '\.\/subida-de-uma-luz\.js'/.test(html), 'SU_10 cockpit-volta-real importa a peça');
  const ini = html.indexOf('function atualizarFreio(');
  const corpo = html.slice(ini, html.indexOf('\n}\n', ini));
  const diretos = (corpo.match(/setBrakeFill\(/g) || []).length;
  ok(ini > 0 && diretos === 1 && /setBrakeFill\(subidaFreio\.limitar\(/.test(corpo),
    `SU_11 atualizarFreio só acende pela peça (setBrakeFill direto: ${diretos}, esperado 1 = o do limite)`);
  ok(/atualizarFreio\(pos, p\.t\)/.test(html), 'SU_12 o relógio é o do GPS (p.t, em ms)');
}
console.log(falhas ? `RESULTADO: REPROVADO (${falhas} falha(s))` : 'RESULTADO: APROVADO');
process.exit(falhas ? 1 : 0);
