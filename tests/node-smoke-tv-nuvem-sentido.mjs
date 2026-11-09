// node-smoke-tv-nuvem-sentido.mjs — CATRACA do círculo de G da Apple TV (Flávio 08/11, painel p1fast-acel-freio-1935):
// FREIO em cima, ACEL embaixo. A lista do que se confere sai do próprio NuvemForcaG (toda chamada p(... * kG, ... * kG)):
// ponto novo que entrar no círculo já é cobrado. Sem ponto nenhum = reprova. O lado esquerdo/direito não pode mudar.
import { readFileSync } from 'node:fs';

const FONTE = readFileSync(new URL('../ios/p1fast-tv/Sources/TelaGeral.swift', import.meta.url), 'utf8');

function julgar(src) {
  const erros = [];
  const ini = src.indexOf('struct NuvemForcaG: View');
  if (ini < 0) return ['struct NuvemForcaG não encontrada'];
  const fim = src.indexOf('\nstruct ', ini + 10);
  const corpo = src.slice(ini, fim < 0 ? undefined : fim);

  const pontos = [...corpo.matchAll(/\bp\(\s*(-?[\w.]+)\s*\*\s*kG\s*,\s*(-?[\w.]+)\s*\*\s*kG\s*\)/g)];
  if (pontos.length < 3) erros.push(`só ${pontos.length} ponto(s) do círculo achado(s); a tela desenha nuvem, fantasma e bolinha`);
  for (const [txt, x, y] of pontos) {
    if (!/^(\w+\.)?a$/.test(x)) erros.push(`${txt}: o horizontal deveria ser o G lateral (a), sem sinal`);
    if (!/^(\w+\.)?l$/.test(y)) erros.push(`${txt}: o vertical deveria ser o G longitudinal (l), sem sinal: acelerar desce, frear sobe`);
  }

  const rotulo = (nome) => {
    const m = corpo.match(new RegExp(`texto\\("${nome}",\\s*0,\\s*(-?[\\d.]+),\\s*[\\d.]+,\\s*CorG\\.(\\w+)`));
    return m ? { y: Number(m[1]), cor: m[2] } : null;
  };
  const freio = rotulo('FREIO'), acel = rotulo('ACEL');
  if (!freio) erros.push('rótulo FREIO não encontrado');
  else {
    if (!(freio.y < 0)) erros.push(`FREIO deveria ficar em cima (y ${freio.y})`);
    if (freio.cor !== 'freio') erros.push(`FREIO com a cor ${freio.cor}`);
  }
  if (!acel) erros.push('rótulo ACEL não encontrado');
  else {
    if (!(acel.y > 0)) erros.push(`ACEL deveria ficar embaixo (y ${acel.y})`);
    if (acel.cor !== 'acel') erros.push(`ACEL com a cor ${acel.cor}`);
  }
  return erros;
}

let ok = 0, falha = 0;
const t = (nome, cond, extra) => {
  if (cond) { ok++; console.log('  ok  ', nome); } else { falha++; console.log('  FALHA', nome, extra ?? ''); }
};

const real = julgar(FONTE);
t('tela atual: freio em cima, aceleração embaixo, lados intactos', real.length === 0, real.join(' | '));

// controles: cada defeito precisa ser ACUSADO; régua sempre verde não prova nada
const antigo = FONTE.replace(/p\((\s*[\w.]*a) \* kG, ([\w.]*l) \* kG\)/g, 'p($1 * kG, -$2 * kG)');
t('controle: nuvem, fantasma e bolinha com o sentido antigo são reprovados',
  antigo !== FONTE && julgar(antigo).filter((e) => e.includes('vertical')).length >= 3);
const umPonto = FONTE.replace('p(v.a * kG, v.l * kG)', 'p(v.a * kG, -v.l * kG)');
t('controle: só a bolinha no sentido antigo é reprovada', umPonto !== FONTE && julgar(umPonto).length === 1);
const rotulos = FONTE.replace('texto("FREIO", 0, -38.5', 'texto("FREIO", 0, 44.5').replace('texto("ACEL", 0, 44.5', 'texto("ACEL", 0, -38.5');
t('controle: rótulos na posição antiga são reprovados', rotulos !== FONTE && julgar(rotulos).length === 2);
const lado = FONTE.replace('p(a * kG, l * kG)', 'p(-a * kG, l * kG)');
t('controle: lado esquerdo/direito espelhado é reprovado', lado !== FONTE && julgar(lado).length === 1);
const semPontos = FONTE.replace(/\* kG, /g, '* kG2, ');
t('controle: círculo sem pontos reconhecidos é reprovado (não passa em branco)', semPontos !== FONTE && julgar(semPontos).length > 0);
t('controle: tela sem o círculo é reprovada', julgar(FONTE.replace('struct NuvemForcaG: View', 'struct OutraCoisa: View')).length > 0);

console.log(`NUVEM SENTIDO: ${ok} ok, ${falha} falha`);
process.exit(falha ? 1 : 0);
