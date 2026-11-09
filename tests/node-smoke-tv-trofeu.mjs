// Catraca do TROFÉU do recorde do trecho na faixa de posição da Apple TV (Flávio, 09/11/2026):
//   «não precisa fazer ele ficar transparente, pode deixar ele normal [...] ao invés do carro acender, porque está feio,
//    aparece um troféu dourado, lá no lado esquerdo, quando ele bateu o recorde do trecho [...] um troféu premium, bonito,
//    girando, dourado».
// Lê a FONTE (ios/p1fast-tv/Sources/TelaGeral.swift e o cérebro) e cada regra tem um CONTROLE que reprova o jeito antigo.
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const raiz = join(dirname(fileURLToPath(import.meta.url)), '..');
const TELA = readFileSync(join(raiz, 'ios/p1fast-tv/Sources/TelaGeral.swift'), 'utf8');
const CEREBRO = readFileSync(join(raiz, 'web/command-box/cerebro/cerebro-tv-blocos-gps.js'), 'utf8');

let ok = 0, falha = 0;
const t = (nome, cond, info) => {
  if (cond) { ok++; console.log('  ok  ', nome); } else { falha++; console.log('  FALHA', nome, info ?? ''); }
};

// o pedaço da faixa: de «struct PosicaoNaPista» até a próxima struct de topo
const faixa = (src) => { const i = src.indexOf('struct PosicaoNaPista'); const j = src.indexOf('\nstruct ', i + 10); return i < 0 ? '' : src.slice(i, j < 0 ? undefined : j); };
// o ramo da FOTO do carro (entre «if let foto = CarroTraseira.foto» e o «} else {» da bolinha de reserva)
const ramoFoto = (src) => { const f = faixa(src); const i = f.indexOf('if let foto = CarroTraseira.foto'); const j = f.indexOf('} else {', i); return i < 0 || j < 0 ? '' : f.slice(i, j); };

// 1. carro fora do asfalto continua inteiro (sem transparência)
const semTransparencia = (src) => faixa(src).length > 0 && !/\.opacity\(c\.alem/.test(faixa(src));
t('o carro fora do asfalto não fica transparente', semTransparencia(TELA));
t('controle: a régua enxerga se a transparência voltar',
  !semTransparencia(TELA.replace('.geometryGroup()\n                        .position', '.opacity(c.alem == true ? 0.55 : 1)\n                        .geometryGroup()\n                        .position')));

// 2. o carro (foto) não acende mais em verde
const carroSemVerde = (src) => ramoFoto(src).length > 0 && !/CorG\.verde|verdeAceso/.test(ramoFoto(src));
t('a foto do carro não acende em verde no recorde', carroSemVerde(TELA));
t('controle: a régua enxerga se o brilho verde voltar ao carro',
  !carroSemVerde(TELA.replace('.shadow(color: .black.opacity(0.6), radius: 3 * k)', '.shadow(color: verdeAceso ? CorG.verde : .black.opacity(0.6), radius: 3 * k)')));

// 3. o troféu aparece no recorde do trecho (o verde do cérebro), só com o carro andando
const trofeuNoRecorde = (src) => /private var trofeuAceso: Bool \{ !parado && p\?\.verde != nil/.test(src)
  && /if trofeuAceso \{\s*TrofeuDourado\(k: k\)/.test(faixa(src));
t('o troféu aparece quando o trecho fecha melhor que a melhor passagem (verde do cérebro)', trofeuNoRecorde(TELA));
t('controle: a régua enxerga se o troféu deixar de depender do recorde',
  !trofeuNoRecorde(TELA.replace('p?.verde != nil && p?.carro', 'true && p?.carro')));

// 4. no lado ESQUERDO da faixa
const noCantoEsquerdo = (src) => /\.overlay\(alignment: \.topLeading\) \{\s*if trofeuAceso/.test(faixa(src));
t('o troféu fica no canto esquerdo da faixa', noCantoEsquerdo(TELA));
t('controle: a régua enxerga se o troféu for para a direita',
  !noCantoEsquerdo(TELA.replace('.overlay(alignment: .topLeading) {\n                if trofeuAceso', '.overlay(alignment: .topTrailing) {\n                if trofeuAceso')));
const num = (re) => { const m = TELA.match(re); return m ? Number(m[1]) : null; };
const lado = num(/struct TrofeuDourado[\s\S]*?static let lado: CGFloat = ([\d.]+)/);
const recuoX = num(/struct TrofeuDourado[\s\S]*?static let recuoX: CGFloat = ([\d.]+)/);
const blocoW = num(/bloco\(k, [\d.]+, ([\d.]+), [\d.]+, [\d.]+\) \{\s*PosicaoNaPista/);
t('o troféu cabe no terço esquerdo da faixa', lado != null && recuoX != null && blocoW != null && recuoX + lado * 1.25 <= blocoW / 3,
  { lado, recuoX, blocoW });

// 5. dourado e girando
const trofeu = (src) => { const i = src.indexOf('struct TrofeuDourado'); const j = src.indexOf('\nstruct ', i + 10); return i < 0 ? '' : src.slice(i, j); };
const gira = (src) => /TimelineView\(\.animation\)/.test(trofeu(src)) && /rotation3DEffect\(\.degrees\(a\), axis: \(x: 0, y: 1, z: 0\)/.test(trofeu(src));
t('o troféu gira em torno do próprio eixo (vertical)', gira(TELA));
t('controle: a régua enxerga um troféu parado', !gira(TELA.replace('rotation3DEffect(.degrees(a), axis: (x: 0, y: 1, z: 0)', 'rotation3DEffect(.degrees(0), axis: (x: 0, y: 1, z: 0)')));
const dourado = (src) => /Image\(systemName: "trophy\.fill"\)/.test(trofeu(src)) && /\.foregroundStyle\(Self\.ouro\)/.test(trofeu(src))
  && /static let ouro = LinearGradient/.test(trofeu(src));
t('o troféu é dourado (degradê de ouro)', dourado(TELA));
t('controle: a régua enxerga um troféu sem o ouro', !dourado(TELA.replace('.foregroundStyle(Self.ouro)', '.foregroundStyle(.white)')));

// 6. a duração vem do cérebro (o verde dura VERDE_S depois de fechar o trecho)
const verdeS = Number((CEREBRO.match(/export const VERDE_S = ([\d.]+)/) || [])[1]);
t('o recorde fica aceso pelo tempo do cérebro (VERDE_S = 4 s)', verdeS === 4, verdeS);

console.log(`\nTROFÉU: ${ok} ok, ${falha} falha`);
process.exit(falha ? 1 : 0);
