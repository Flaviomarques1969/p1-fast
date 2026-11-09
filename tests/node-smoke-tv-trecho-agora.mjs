// Catraca — quadro das curvas do app da Apple TV (TelaGeral.swift · LinhaCurva / linhaPerda)
// Pedido do Flávio (09/11/2026): o trecho onde o carro está passando NÃO leva o texto «passando agora»; a linha fica com
// fundo PRETO SÓLIDO (letras nas cores de sempre) e a barrinha amarela do lado continua. O título «Melhor oportunidade de
// melhorar» fica, em AZUL — o mesmo da linha da aceleração (CorG.acel).
// Lê a FONTE (o .swift que vai para a TV). Controles: uma cópia com o texto antigo e o degradê antigo DEVE reprovar.
// Uso: node tests/node-smoke-tv-trecho-agora.mjs   ·   TRECHO_AGORA_FONTE=<cópia.swift> para testar outra cópia
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const raiz = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const fonte = process.env.TRECHO_AGORA_FONTE || path.join(raiz, 'ios/p1fast-tv/Sources/TelaGeral.swift');
const src = readFileSync(fonte, 'utf8');

function corpo(txt, inicio) {
  const i = txt.indexOf(inicio);
  if (i < 0) return null;
  let p = txt.indexOf('{', i), n = 0;
  for (let j = p; j < txt.length; j++) {
    if (txt[j] === '{') n++;
    else if (txt[j] === '}' && --n === 0) return txt.slice(i, j + 1);
  }
  return null;
}

function julgar(s) {
  const r = [];
  const linha = corpo(s, 'struct LinhaCurva');
  r.push(['LinhaCurva existe', !!linha]);
  if (!linha) return r;
  const sub = corpo(linha, 'private var sub: Text');
  const brilho = corpo(linha, 'private func brilho');
  const perda = corpo(s, 'private func linhaPerda');
  r.push(['sub/brilho/linhaPerda achados', !!(sub && brilho && perda)]);
  if (!(sub && brilho && perda)) return r;
  const semCom = (t) => t.split('\n').filter((l) => !l.trim().startsWith('//') && !l.trim().startsWith('///')).join('\n');
  r.push(['sem texto «passando agora» no quadro', !/"passando agora/.test(semCom(linha))]);
  const ramoAgora = semCom(brilho).match(/if agora \{([\s\S]*?)\}/);
  r.push(['trecho de agora = fundo preto sólido', !!ramoAgora && /fill\(Color\.black\)/.test(ramoAgora[1]) && !/Gradient/.test(ramoAgora[1])]);
  r.push(['sem degradê dourado no trecho de agora', !/CorG\.agora/.test(semCom(brilho))]);
  r.push(['barrinha amarela do lado continua', /agora \? CorG\.agora/.test(semCom(linha)) && /if let barra/.test(linha)]);
  r.push(['letras sem cor nova (nome segue CorG.texto)', /foregroundColor\(c\.estado == "aguardando" \? CorG\.aguardando : CorG\.texto\)/.test(linha)]);
  r.push(['título «Melhor oportunidade de melhorar» presente', /Text\("Melhor oportunidade de melhorar"\)/.test(perda)]);
  r.push(['título em azul da aceleração (CorG.acel)', /Text\("Melhor oportunidade de melhorar"\)[^\n]*foregroundColor\(CorG\.acel\)/.test(perda)]);
  return r;
}

let ok = 0, falha = 0;
for (const [nome, passou] of julgar(src)) { console.log((passou ? 'ok   ' : 'FALHA ') + nome); passou ? ok++ : falha++; }

// controles: o código ANTIGO (texto + degradê + título vermelho) TEM de reprovar — régua que nunca reprova está cega
const antigo = src
  .replace(/if c\.estado == "agora" \{\n(\s*)s = ""/, 'if c.estado == "agora" {\n$1s = "passando agora" + (c.aoVivo == true ? " · ao vivo" : "")')
  .replace(/if agora \{\n(\s*)Rectangle\(\)\.fill\(Color\.black\)\n(\s*)\} else if c\.maisPerdeu == true \{\n(\s*)let cor = CorG\.perdeu, f = 0\.7/,
    'if agora || c.maisPerdeu == true {\n$3let cor = agora ? CorG.agora : CorG.perdeu, f = agora ? 1.0 : 0.7')
  .replace(/(Text\("Melhor oportunidade de melhorar"\)[^\n]*)foregroundColor\(CorG\.acel\)/, '$1foregroundColor(CorG.perdeu)');
const reprovasAntigo = julgar(antigo).filter(([, p]) => !p).map(([n]) => n);
const esperado = ['sem texto «passando agora» no quadro', 'trecho de agora = fundo preto sólido', 'sem degradê dourado no trecho de agora', 'título em azul da aceleração (CorG.acel)'];
for (const n of esperado) {
  const pegou = reprovasAntigo.includes(n);
  console.log((pegou ? 'ok   ' : 'FALHA ') + 'controle (código antigo reprova): ' + n);
  pegou ? ok++ : falha++;
}
console.log(`\nRESULTADO: ${ok} ok, ${falha} falha`);
process.exit(falha ? 1 : 0);
