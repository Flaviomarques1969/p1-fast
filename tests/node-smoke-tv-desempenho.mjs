// App da Apple TV — DESEMPENHO (22/11, painel p1fast-desempenho-appletv-1241, pedido do Flávio: «navegação do TV Box na
// Apple TV muito lenta»). Catraca dos consertos A, C, D, E e F: se alguém desfizer um deles, a lentidão volta calada —
// esta régua reprova. Cada conserto tem um controle (a versão desfeita) que a régua TEM de reprovar.
// Medição antes × depois (na Apple TV, sem o gravador da Apple): .claude-exec/obra-desempenho-appletv-20261122/resumos/.
//   A  desenho sem botão fora da descrição para leitor de voz (78% da fila principal no replay ia em remontá-la)
//   C  placas da Telemetria pela conta própria (Projetor), não pelo projectPoint do SceneKit (que espera a trava do 3D)
//   D  cada visão só se refaz quando o dado DELA muda (.equatable() no roteador de visões)
//   E  arquivo da corrida (pré-carregar sessões) em prioridade baixa; quem espera resposta entra na frente
//   F  pista premium da Visão geral numa camada só dela, que não se redesenha a cada quadro do dado
import { readFileSync } from 'node:fs';

let ok = 0, falha = 0;
const t = (nome, cond, extra) => { if (cond) { ok++; console.log('  ok  ', nome); } else { falha++; console.log('  FALHA', nome, extra ?? ''); } };
const ler = (f) => readFileSync(new URL(`../ios/p1fast-tv/Sources/${f}`, import.meta.url), 'utf8');
const VISOES = ler('TelaVisoes.swift'), GERAL = ler('TelaGeral.swift'), EQUIP = ler('TelaEquipamentos.swift');
const FREN = ler('TelaFrenagem.swift'), PONTO = ler('TelaPontoIdeal.swift'), ARQ = ler('ArquivoReplay.swift');
const TELAS = { TelaFrenagem: FREN, TelaPontoIdeal: PONTO, TelaMotor: ler('TelaMotor.swift'), TelaSuspensao: ler('TelaSuspensao.swift'), TelaEquipamentos: EQUIP };

// corpo de uma função: da assinatura até o primeiro «}» na mesma indentação dela
const corpo = (src, assinatura) => {
  const i = src.indexOf(assinatura); if (i < 0) return '';
  const ini = src.lastIndexOf('\n', i) + 1, ind = src.slice(ini, i).match(/^\s*/)[0];
  const j = src.indexOf(`\n${ind}}`, i); return j < 0 ? '' : src.slice(i, j);
};
// linha do roteador de visões para um case
const caso = (src, nome) => {
  const i = src.indexOf(`case "${nome}":`); if (i < 0) return '';
  const m = /\n\s*(case "|default:|\})/.exec(src.slice(i + 5)); return src.slice(i, m ? i + 5 + m.index : undefined);
};
const linhaDefault = (src) => (src.match(/\n\s*default: TelaGeral\(modelo: modelo\)[^\n]*/) || [''])[0];

// ── A · leitor de voz ─────────────────────────────────────────────────────────────────────────────────────────────────
const aTelasSemBotao = (src) => /case "motor": TelaMotor\([^\n]*\.accessibilityHidden\(true\)/.test(src)
  && /case "suspensao": TelaSuspensao\([^\n]*\.accessibilityHidden\(true\)/.test(src)
  && /\.accessibilityHidden\(true\)/.test(linhaDefault(src));
t('A: Motor, Suspensão e Visão geral (sem botão) saem inteiras da descrição para leitor de voz', aTelasSemBotao(VISOES));
t('A controle: Motor de volta na descrição → a régua reprova',
  !aTelasSemBotao(VISOES.replace(/(case "motor": TelaMotor\([^\n]*?)\.accessibilityHidden\(true\)/, '$1')));
const aComBotao = (src) => ['frenagem', 'ponto', 'equipamentos'].every((n) => {
  const c = caso(src, n); return c.length > 0 && !/\.accessibilityHidden\(true\)/.test(c); });
t('A: Frenagem, Ponto ideal e Telemetria (têm botões) NÃO somem inteiras — o foco do controle segue', aComBotao(VISOES));
t('A controle: Telemetria inteira escondida (o controle perderia os botões) → a régua reprova',
  !aComBotao(VISOES.replace('TelaEquipamentos(pacote: modelo.equipamentos).equatable()', 'TelaEquipamentos(pacote: modelo.equipamentos).equatable().accessibilityHidden(true)')));
const aDesenhos = (fr, po, eq) => [fr, po, eq].every((s) => (s.match(/\.accessibilityHidden\(true\)/g) || []).length >= 1)
  && /PalcoCelta\(diretor: d\)\.accessibilityHidden\(true\)/.test(eq);
t('A: dentro de Frenagem, Ponto ideal e Telemetria os desenhos saem da descrição (o 3D da Telemetria também)', aDesenhos(FREN, PONTO, EQUIP));
t('A controle: Frenagem sem nenhum desenho escondido → a régua reprova',
  !aDesenhos(FREN.replaceAll('.accessibilityHidden(true)', ''), PONTO, EQUIP));

// ── C · placas da Telemetria sem esperar o 3D ─────────────────────────────────────────────────────────────────────────
const prova = corpo(EQUIP, 'private func compararProjecao(');
const cSemProjectPoint = (src) => {
  const p = corpo(src, 'private func compararProjecao(');
  return /\nstruct Projetor \{/.test(src) && /let P = Projetor\(camera:/.test(src) && !/\.projectPoint\(/.test(src.replace(p, ''));
};
t('C: régua enxerga a prova -equip-prova (o único projectPoint permitido mora nela)', prova.length > 100 && /\.projectPoint\(/.test(prova));
t('C: as placas usam o Projetor; fora da prova não há projectPoint', cSemProjectPoint(EQUIP));
t('C controle: projectPoint de volta nas placas → a régua reprova',
  !cSemProjectPoint(EQUIP.replace('let P = Projetor(camera:', 'let _ = v.projectPoint(SCNVector3(0, 0, 0)); let P = Projetor(camera:')));

// ── D · cada visão só se refaz quando o dado dela muda ────────────────────────────────────────────────────────────────
const dRoteador = (src) => ['frenagem', 'ponto', 'motor', 'suspensao', 'equipamentos'].every((n) => /\.equatable\(\)/.test(caso(src, n)));
t('D: as 5 visões passam pelo .equatable() no roteador', dRoteador(VISOES));
t('D controle: Motor sem .equatable() → a régua reprova', !dRoteador(VISOES.replace('TelaMotor(motor: modelo.motor).equatable()', 'TelaMotor(motor: modelo.motor)')));
const dTipos = (telas) => Object.entries(telas).every(([nome, src]) => new RegExp(`(struct ${nome}: [^{]*Equatable|extension ${nome}: Equatable)`).test(src));
t('D: as 5 telas são comparáveis (Equatable)', dTipos(TELAS));
t('D controle: Frenagem sem Equatable → a régua reprova', !dTipos({ ...TELAS, TelaFrenagem: FREN.replace('extension TelaFrenagem: Equatable', 'extension TelaFrenagem') }));

// ── E · arquivo da corrida em prioridade baixa ────────────────────────────────────────────────────────────────────────
const eFila = (src) => /DispatchQueue\(label: "com\.flaviomarques\.p1fast-tv\.arquivo", qos: \.utility\)/.test(src)
  && /func naFrente\(.*\) \{ fila\.async\(qos: \.userInitiated, flags: \.enforceQoS/.test(src)
  && ['func tique(', 'func iniciar(', 'private func vista(', 'func frenagemOutras(versao', 'func pontoRecente(versao'].every((f) => /naFrente \{/.test(corpo(src, f)))
  && /fila\.async \{/.test(corpo(src, 'func erro('));
t('E: fila do arquivo em .utility; replay/escolha/ponto/frenagem entram na frente; erro() (a cada 2 s) fica atrás', eFila(ARQ));
t('E controle: fila de volta em .userInitiated → a régua reprova', !eFila(ARQ.replace('qos: .utility)', 'qos: .userInitiated)')));
t('E controle: tique sem entrar na frente (replay esperando o pré-carregamento) → a régua reprova',
  !eFila(ARQ.replace(/(func tique\([^\n]*\n\s*)naFrente \{/, '$1fila.async {')));
t('E controle: erro() entrando na frente (fila em prioridade alta o tempo todo) → a régua reprova',
  !eFila(ARQ.replace(/(func erro\([^\n]*\n(?:[^\n]*\n){0,3}?\s*)fila\.async \{/, '$1naFrente {')));

// ── F · pista premium numa camada só dela ─────────────────────────────────────────────────────────────────────────────
const fCamada = (src) => {
  const i = src.indexOf('struct PistaFixaGeral: View, Equatable {'); if (i < 0) return false;
  const bloco = src.slice(i, src.indexOf('\n}\n', i));
  const guardados = (bloco.match(/^\s{4}(let|var) \w+/gm) || []).filter((l) => !/var body/.test(l));
  // só dentro do MapaGeral: o arquivo tem outras telas com um «desenhar» de mesma assinatura (linha ~644)
  const mapa = corpo(src, 'struct MapaGeral: View {'), rastro = corpo(mapa, 'private func desenhar(_ ctx: GraphicsContext, _ tam: CGSize)');
  return guardados.length === 1 && /let pista: Pista$/m.test(bloco) && /MapaGeral\.desenharPistaFixa\(ctx, tam, pista\)/.test(bloco)
    && /PistaFixaGeral\(pista: pista\)\.equatable\(\)/.test(mapa)
    && /desenharMaquete\(/.test(corpo(mapa, 'static func desenharPistaFixa('))
    && /quadro\?\.rastro/.test(rastro) && !/desenharMaquete\(|addFilter\(\.blur/.test(rastro);
};
t('F: a pista premium é camada própria, comparável só pela pista, embaixo do rastro; o Canvas do rastro não tem borrão', fCamada(GERAL));
t('F controle: a camada recebendo o quadro (redesenharia a cada dado) → a régua reprova',
  !fCamada(GERAL.replace('struct PistaFixaGeral: View, Equatable {\n    let pista: Pista', 'struct PistaFixaGeral: View, Equatable {\n    let pista: Pista\n    let quadro: Quadro?')));
t('F controle: maquete de volta no Canvas do rastro → a régua reprova',
  !fCamada(GERAL.replace("let (u, p) = Self.projecao(pista, tam)\n", "let (u, p) = Self.projecao(pista, tam)\n        Self.desenharMaquete(ctx, Path(), pista, u, p, cima: .zero, baixo: .zero)\n")));
t('F controle: sem o .equatable() → a régua reprova',
  !fCamada(GERAL.replace('PistaFixaGeral(pista: pista).equatable()', 'PistaFixaGeral(pista: pista)')));

console.log(`\nDESEMPENHO APPLE TV (A·C·D·E·F): ${ok} ok, ${falha} falha`);
process.exit(falha ? 1 : 0);
